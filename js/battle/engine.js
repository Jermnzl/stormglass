// Pure battle logic. No DOM, no three.js, no timers. See CONTRACT.md section 6 for the event list.
// `mine.party` and `mine.bag` are changed in place (hp, uses, xp, levels, evolution, spent items), so the caller just saves them.
// The foe's party is copied first and never touched.

import { MOVES, TELLING, OATH } from '../data/moves.js';
import { ITEMS, CHIME_IDS } from '../data/items.js';
import { TRAITS } from '../data/traits.js';
import { STATUS, WEATHER, WEATHER_TURNS, HAZARDS } from '../data/conditions.js';
import { ASPECTS, NOTHING, effectiveness } from '../data/aspects.js';
import { OMENS, displayName, gainXp, canEvolve, evolveMon, statsOf, xpYield, xpProgress } from '../data/omens.js';
import { BOSSES, GATHER } from '../data/foes.js';
import {
  makeRng, active, aspectsOf, hasTrait, traitN, charmOf, charmN, statNow, liveMove, effOn, hitDamage, accuracy, critStep, tuned, posted,
  usableSlots, statusBlocked, sworn, estimate, fooled, walled, sealed, firstBlow, snuffed, late, facing, peal, reckoned, CRIT, STAGE_CAP, SATCHEL,
} from './logic-rules.js';
import { think, thinkBoss, pickNext } from './logic-ai.js';

/** What holds somebody other than kite string. Bog Down and Snowed In hold both sides at once: says [in the wild, in a sworn fight]. A burr holds one. */
const HOLDS = {
  bogdown: { stuff: 'mud', stuck: 'up to its knees in the bog', free: (n) => `${n} gets its feet out of the bog.`, says: ['The ground has gone soft. Everybody is in it up to the knees.', 'The ground has gone soft. Nobody can be switched out until it sets.'] },
  snowedin: { stuff: 'snow', stuck: 'up to its shoulders in snow', free: (n) => `${n} digs itself out of the snow.`, says: ['Snow up to the shoulders. Nobody is going anywhere.', 'Snow up to the shoulders. Nobody can be switched out until somebody digs.'] },
  lockstep: { stuff: 'pull', stuck: 'stuck fast to the ground', free: (n) => `The ground lets go of ${n}.`, says: ['The ground is one big magnet. Nobody is going anywhere.', 'The ground is one big magnet. Nobody can be switched out until it lets go.'] },
  hookandhug: { stuck: 'being hugged by a burr', free: (n) => `The burr lets go of ${n}, and waves.`, slips: (n) => `The burr finds nothing on ${n} to hold on to.` },
};
/** What is sent now and arrives later: the event it arrives as, what is said when it goes, and what is said when it comes. */
const SENT = {
  slowquake: { as: 'quakewave', off: 'The ground carries it away. It will come up under {side} at the end of the next turn.', on: 'The ground lifts under {x}. Here is the wave!', wait: 'The last wave has not come up yet.' },
  oldfaithful: { as: 'geyser', off: 'Nothing happens. The ground under {side} hums a little. At the end of the next turn it goes off.', on: 'Every eight minutes, and here it is! The spring goes up under {x}.', wait: 'The last one has not gone off yet.' },
  deadletter: { as: 'delivered', off: 'Nothing happens. It is in the post, and will reach {side} two turns from now.', on: 'The post is here, and {x} has to sign for it!', wait: 'The last letter has not arrived yet.' },
  ninth: { as: 'ninth', on: 'Now she would like to. {x} did not see it coming.', wait: 'She has not made up her mind about the last one yet.' },
};
const LATER = { turns: 2, off: '{x} looks at {side}, and washes a paw. She did hear.' }; // Because I Like: on its way, but in her own time
/** Housewarming: the share of its vigor that whoever stands there mends each turn. */
const WARM = 0.1;
/** Return to Sender: the most of its own vigor that a blow can cost whoever sent it. */
const BACK = 0.4;
const ROOM = 0.1;
const SKILL = { story: 'loose', normal: 'steady', hard: 'keen' };
/** How much of all its vigor one blow may cost an omen of yours: nobody healthy goes down in one, and what it is made of has to show. Named foes strike with up to twice their might, and without this a weak hit fells you as surely as a strong one. On hard, anything goes. */
const ONE_BLOW = { story: 0.55, normal: 0.85 }, GREAT_BLOW = { story: 0.7, normal: 0.85 }, plainly = (eff) => (eff > 1 ? 1 : eff === 1 ? 0.6 : 0.32);      // the second: from a boss

export function createBattle({ mine, foe, kind = 'wild', difficulty = 'normal', weather = null, night = false, seed } = {}) {
  const rng = makeRng(seed ?? Math.floor(Math.random() * 2 ** 32));
  const chance = (p) => rng() < p;
  const between = (a, z) => a + Math.floor(rng() * (z - a + 1));

  const makeSide = (id, src, party) => ({
    id, name: src.name || (id === 'mine' ? 'You' : null), party, bag: src.bag || {}, active: 0,
    stages: {}, vol: { out: 0 }, telling: null, tellingUsed: false,
    tellings: src.tellings || (id === 'mine' ? ['bright', 'dark'] : src.telling ? [src.telling] : []),
    oath: id === 'mine' && src.oath ? { uid: src.oath.uid, vow: src.oath.vow, fill: OATH.fill.start, used: false, turns: 0, strike: false } : null, // js/data/moves.js: OATH
    hazard: null, once: {}, lost: [], boss: null, opened: 0, wave: null, // wave: a Slowquake this side has sent, still under the ground
  });
  const few = Math.min(2, Math.max(0, (foe.crew || 5) - mine.party.length));
  const state = {
    kind, difficulty, night, turn: 0, weather: null, mustSwitch: false, fleeTries: 0, salt: 0, loot: [], caught: null, facing: [],
    // [on them, on you]: how much harder than usual blows land in this fight. It is meant for five a side (six from Tapersea on: foe.crew): whoever walks in with fewer is given a little more room, up to two short
    tempo: foe.tempo ? [foe.tempo[0] * (1 + ROOM * few), foe.tempo[1] * (1 - ROOM * few)] : null,
    amber: null, // an amber hour: { turns }. Both sides carry the mark as well, for statNow
    mine: makeSide('mine', mine, mine.party),
    foe: makeSide('foe', { ...foe, bag: { ...(foe.bag || {}) } }, JSON.parse(JSON.stringify(foe.party))),
  };
  if (mine.oath && kind !== 'wild') state.tempo = [(state.tempo?.[0] ?? 1) * OATH.firm, state.tempo?.[1] ?? 1];
  if (!mine.bag) mine.bag = state.mine.bag;
  const packed = { ...mine.bag }; // what the satchel held going in
  for (const m of mine.party) if (!m.stats) m.stats = statsOf(m);
  state.mine.active = Math.max(0, mine.party.findIndex((m) => m.hp > 0));
  // the wild omen met on the island is made before the battle: whatever makeWild found for it to carry is put in its keeping here
  if (kind === 'wild' && foe.find && !state.foe.party[0].charm) state.foe.party[0].charm = foe.find;
  if (kind === 'boss') state.foe.boss = { phase: 1, sinceFall: 1, sincePhase: 0 };
  const skill = ['loose', 'steady', 'keen'].includes(foe.ai) ? foe.ai : kind === 'wild' ? (difficulty === 'hard' ? 'steady' : 'loose') : SKILL[difficulty];

  const sky = foe.lasting && WEATHER[weather] ? weather : null; // what the place itself is like: it comes back when anything called up has blown over
  let events = [], result = null, started = false;

  /* ---------- telling the player ---------- */
  const emit = (t, data) => { events.push({ t, ...data }); };
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const say = (text, extra) => emit('say', { text: cap(text), ...extra });
  const other = (side) => (side.id === 'mine' ? state.foe : state.mine);
  /** A boss battle may begin with lesser omens. Everything that makes a boss a boss belongs to the great one alone, and only while it is out. */
  const great = (mon) => (kind === 'boss' && mon.hpScale ? BOSSES[mon.id] : null) || null;
  const bossOf = (side) => (side.boss && great(active(side)) ? side.boss : null);
  const nameAt = (side, i = side.active) => {
    const one = OMENS[side.party[i].id].one, n = one ? displayName(side.party[i]).replace(/^The /, 'the ') : displayName(side.party[i]);
    if (side.id === 'mine' || one) return n;
    return kind === 'wild' ? `the wild ${n}` : great(side.party[i]) || !side.name ? n : `${side.name}'s ${n}`;
  };
  const fill = (text, side) => text.replaceAll('{x}', nameAt(side)).replaceAll('{side}', side.id === 'mine' ? 'your side' : 'the far side');
  // some traits act every turn: say so once per visit to the field, then let the numbers speak
  const traitOnce = (side) => { if (!side.vol.shown) { side.vol.shown = true; traitActs(side); } };
  const traitActs = (side) => { const mon = active(side); emit('trait', { side: side.id, trait: mon.trait, text: cap(fill(TRAITS[mon.trait].text, side)) }); };
  const snap = (mon) => ({ id: mon.id, name: displayName(mon), level: mon.level, hp: mon.hp, max: mon.stats.vigor, status: mon.status, xp: xpProgress(mon), ...(mon.rare && { rare: true }) });
  const up = (side) => active(side).hp > 0;
  const bench = (side) => side.party.map((m, i) => i).filter((i) => i !== side.active && side.party[i].hp > 0);
  const once = (side, key) => { const k = `${active(side).uid}:${key}`; if (side.once[k]) return false; side.once[k] = true; return true; };

  /* ---------- small changes ---------- */
  function hurt(side, amount, info = {}) {
    const mon = active(side);
    const amt = Math.min(side.vol.cling || sworn(side) ? mon.hp - 1 : mon.hp, Math.max(0, Math.round(amount)));
    mon.hp -= amt;
    emit('damage', { side: side.id, amount: amt, hp: mon.hp, max: mon.stats.vigor, eff: info.eff ?? 1, crit: !!info.crit, source: info.source || 'move' });
    if ((info.source || 'move') !== 'move' && mon.uid === side.oath?.uid) bond(side, OATH.fill.hurt * amt / mon.stats.vigor);
    return amt;
  }
  // Halcyr's extra vigor does not count towards what a status or the weather takes, and only partly towards a foe's trait: bells carry
  function chip(side, frac, source) {
    const mon = active(side), big = mon.hpScale || 1; if (sworn(side)) return 0;
    return hurt(side, bossSafe(side, Math.max(1, mon.stats.vigor * frac / (source === 'trait' ? Math.sqrt(big) : big))), { source });
  }
  /** Where the first part of a boss battle ends: half its vigor, or the very last of it for one that stands up a second time. */
  const line = (side) => (great(active(side)).rise ? 1 : Math.ceil(active(side).stats.vigor / 2));
  // chip damage never carries a boss over its half-way line by itself
  function bossSafe(side, amount) {
    if (bossOf(side)?.phase !== 1) return amount;
    return Math.min(amount, Math.max(0, active(side).hp - line(side) - 1));
  }
  function mend(side, amount) {
    const mon = active(side), amt = Math.min(mon.stats.vigor - mon.hp, Math.max(0, Math.round(amount)));
    if (amt <= 0 || mon.hp <= 0) return 0;
    mon.hp += amt;
    emit('heal', { side: side.id, amount: amt, hp: mon.hp, max: mon.stats.vigor });
    return amt;
  }
  function setStatus(side, id, { quiet = false } = {}) {
    const mon = active(side), block = statusBlocked(state, side, id);
    if (block) {
      if (!quiet && block === 'immune' && ['fastasleep', 'rainorshine', 'neverfull', 'threeshort', 'neverbeenlate', 'neverlost'].some((id) => hasTrait(mon, id))) traitActs(side);
      else if (!quiet) say(block === 'busy' ? `${nameAt(side)} is already ${STATUS[mon.status].name.toLowerCase()}.` : `It has no hold on ${nameAt(side)}.`);
      return false;
    }
    if (charmN(side, 'saltpouch') && once(side, 'saltpouch')) { say(`${nameAt(side)}'s Salt Pouch bursts, and nothing takes hold.`); return false; }
    mon.status = id;
    mon.statusTurns = STATUS[id].turns ? between(...STATUS[id].turns) : STATUS[id].max || 0;
    side.vol.age = 0;
    emit('status', { side: side.id, status: id });
    say(fill(STATUS[id].on, side));
    return true;
  }
  function clearStatus(side, text) {
    const mon = active(side);
    if (!mon.status) return;
    const was = mon.status;
    mon.status = null; mon.statusTurns = 0;
    emit('status', { side: side.id, status: null });
    say(text || fill(STATUS[was].off, side));
  }
  /** Nobody else can push this one down. */
  const firm = (side) => { if (sworn(side)) say(`Nothing can push ${nameAt(side)} back now.`); else if (hasTrait(active(side), 'holdfast')) traitActs(side); else if (charmN(side, 'magnetsole')) say(`${nameAt(side)}'s Magnet Sole holds. It stands where it stands.`); else return false; return true; };
  function shift(side, changes, fromFoe = false) {
    const mon = active(side), rose = [], fell = [];
    if (mon.hp <= 0) return;
    if (fromFoe && Object.values(changes).some((n) => n < 0) && firm(side)) return;
    if (fromFoe && changes.pace < 0 && charmN(side, 'kitestring')) {
      say(`${nameAt(side)}'s Kite String pulls it clear.`);
      changes = { ...changes, pace: 0 }; if (Object.values(changes).every((n) => !n)) return;
    }
    for (const [stat, want] of Object.entries(changes)) {
      if (!want) continue;
      const now = side.stages[stat] || 0, next = Math.max(-STAGE_CAP, Math.min(STAGE_CAP, now + want));
      if (next === now) continue;
      side.stages[stat] = next;
      emit('stage', { side: side.id, stat, delta: next - now });
      (want > 0 ? rose : fell).push([stat, Math.abs(next - now) > 1]);
    }
    const list = (a) => (a.length > 1 ? `${a.slice(0, -1).join(', ')} and ${a.at(-1)}` : a[0]);
    // what moved a long way is named first, and only that is said to be sharp
    const tell = (a, one, many) => {
      const say1 = (q) => `${list(q.map(([stat]) => stat))} ${q.length > 1 ? many : one}`, far = a.filter(([, big]) => big), bit = a.filter(([, big]) => !big);
      say(`${nameAt(side)}'s ${[far.length && `${say1(far)} sharply`, bit.length && say1(bit)].filter(Boolean).join(', and its ')}.`);
    };
    if (rose.length) tell(rose, 'rises', 'rise');
    if (fell.length) tell(fell, 'drops', 'drop');
    if (!rose.length && !fell.length) say(`${nameAt(side)} cannot be pushed any further.`);
  }
  function setWeather(id, turns = WEATHER_TURNS) {
    if (state.weather?.id === id) { state.weather.turns = Math.max(state.weather.turns, turns); return; }
    state.weather = id ? { id, turns } : null;
    emit('weather', { id: id || null });
    if (id) say(WEATHER[id].on);
  }
  function endTelling(side, spent) {
    if (!side.telling) return;
    side.telling = null;
    emit('telling', { side: side.id, mode: null });
    if (spent && up(side)) { say(`The telling ends. ${cap(nameAt(side))} is spent.`); shift(side, { pace: -1 }); }
  }

  /** Kite string: tied by whoever stands opposite, and it falls away when they go. A bog holds both sides, and lets go of one when the other is gone. */
  function untie(side, text) {
    const was = side.vol.snare; if (!was) return;
    side.vol.snare = null;
    emit('snare', { side: side.id, on: false, ...(was.by && { by: was.by }) });
    if (text && up(side)) say(was.by ? cap(HOLDS[was.by].free(nameAt(side))) : text);
  }
  const slack = (side) => untie(side, `The string round ${nameAt(side)} falls slack.`);
  /** by: the move that does the holding, if it was not string. */
  function tie(side, turns, by) {
    if (sworn(side)) { say(`It has no hold on ${nameAt(side)}.`); return; }
    if (charmN(side, 'kitestring')) { say(!by ? `The knot slips off ${nameAt(side)}.` : HOLDS[by].slips?.(nameAt(side)) || `${nameAt(side)}'s Kite String holds it up out of the ${HOLDS[by].stuff}.`); return; }
    if (!side.vol.snare) emit('snare', { side: side.id, on: true, ...(by && { by }) });
    side.vol.snare = { turns, ...(by && { by }) };
    if (!by || HOLDS[by].slips) say(`${cap(nameAt(side))} is ${by ? HOLDS[by].stuck : 'tied down'}${kind === 'wild' && side.id === 'foe' ? '' : ', and cannot be switched out'}.`);
  }
  /** Ink in the eyes, soot off the moon, or dust off a moth. */
  function ink(side, turns, grime = 'ink') {
    if (!up(side) || sworn(side)) return;
    const was = side.vol.inked; side.vol.inked = Math.max(was || 0, turns);
    if (!was) { side.vol.grime = grime; emit('ink', { side: side.id, on: true, ...(grime === 'dust' && { dust: true }) }); say(`There is ${side.vol.grime} in ${nameAt(side)}'s eyes. It will miss more often.`); }
  }

  /* ---------- the oath ---------- */
  /** The bond: it fills for as long as the one you began with is there to feel it. */
  function bond(side, more) {
    const o = side.oath, mon = o && side.party.find((m) => m.uid === o.uid); if (!mon || o.used || o.fill >= 1 || more <= 0 || mon.hp <= 0) return;
    o.fill = Math.min(1, o.fill + more); emit('bond', { side: side.id, fill: o.fill }); if (o.fill >= 1) say(`You can feel ${displayName(mon)}'s heart, right through the ground. The oath is ready.`);
  }
  /** Whatever anybody has done to it falls off. */
  function shakeOff(side) {
    const v = side.vol, mon = active(side); if (mon.status) { mon.status = null; mon.statusTurns = 0; emit('status', { side: side.id, status: null }); } untie(side);
    if (v.inked) { v.inked = 0; emit('ink', { side: side.id, on: false }); } if (v.sewn) { v.sewn = 0; emit('sewn', { side: side.id, on: false }); } if (v.yawn) { v.yawn = 0; emit('yawn', { side: side.id, on: false }); } if (v.only) { v.only = null; emit('signed', { side: side.id, on: false }); } v.signing = v.shut = false; v.lock = null;
    for (const [stat, n] of Object.entries(side.stages)) if (n < 0) { side.stages[stat] = 0; emit('stage', { side: side.id, stat, delta: -n }); }
  }
  /** It does not cost a turn. It is one. */
  function keepOath(side) {
    const o = side.oath, mon = active(side); o.used = true; o.turns = OATH.turns; o.strike = true; side.vol.charging = null; say(`You say it again, out loud: ${o.vow}`); emit('oath', { side: side.id, on: true, omen: mon.id, vow: o.vow }); shakeOff(side);
    say(`${nameAt(side)} never forgot. It is Oathlit!`); mend(side, mon.stats.vigor * OATH.mend);
  }
  function endOath(side, quiet) { const o = side.oath; if (!o?.turns) return; o.turns = 0; o.strike = false; emit('oath', { side: side.id, on: false }); if (!quiet && up(side)) say(`The light goes back into the words. ${cap(nameAt(side))} is itself again.`); }
  /** The move in a slot, or 'oath': the one that it only has while the light lasts. */
  const slotOf = (side, slot) => (slot === 'oath' ? (side.oath?.strike && sworn(side) ? { id: OATH.strike[active(side).id], uses: 1 } : undefined) : active(side).moves[slot]);

  /* ---------- coming and going ---------- */
  function sendOut(side, index) {
    side.active = index; side.stages = {}; side.vol = { out: 0, justCame: true };
    const mon = active(side);
    if (mon.status === 'saltrot') mon.statusTurns = 0;
    if (side.id === 'foe') state.facing = up(state.mine) ? [state.mine.active] : [];
    else if (!state.facing.includes(index)) state.facing.push(index);
    say(side.id === 'mine' ? `${nameAt(side)} answers the oath!`
      : kind === 'wild' ? `${nameAt(side)} turns to face you.`
        : great(mon) ? fill(great(mon).enter, side) : `${side.name || 'The far side'} calls ${displayName(mon)}!`);
    emit('send', { side: side.id, index, omen: mon.id, mon: snap(mon), ...(great(mon) && { boss: true }), ...(great(mon)?.rise && { part: 1 }) });
    if (mon.rare && kind === 'wild' && side.id === 'foe') say('Look at its colours! It’s stormlit.');
    side.here = true;
    if (hasTrait(mon, 'crownofrods')) { traitActs(side); setWeather('squall'); }
    if (side.hazard && hasTrait(mon, 'wipesitsfeet')) { traitActs(side); side.hazard = null; emit('hazard', { side: side.id, id: null }); }
    if (side.hazard && !charmN(side, 'kitestring')) {
      const h = HAZARDS[side.hazard], e = Math.min(2, effectiveness('glass', aspectsOf(mon)));
      say(fill(h.hurt, side));
      hurt(side, Math.max(1, mon.stats.vigor * h.cut * Math.max(0.5, e)), { source: 'hazard', eff: e });
      fall(side);
    }
    if (side.knot && up(side)) { const { up: gift, leaf } = side.knot; side.knot = null; say(leaf ? `${nameAt(side)} finds a pressed leaf where the last one stood, and remembers.` : `${nameAt(side)} finds the blue knot, and remembers.`); shift(side, gift); }
    if (side.gift && up(side)) { const { gift } = side; side.gift = null; say(`${nameAt(side)} takes the hand that is held out.`); shift(side, gift); }
    if (up(side) && hasTrait(mon, 'firmhandshake') && other(side).here && up(other(side))) { traitActs(side); shift(other(side), { guard: traitN(mon).by }, true); }
    if (up(side) && hasTrait(mon, 'whoisthere')) { traitActs(side); shift(side, { [['might', 'guard', 'focus', 'ward', 'pace'][Math.floor(rng() * 5)]]: traitN(mon).by }); }
  }
  function swap(side, index) { stepBack(side); sendOut(side, index); }
  function stepBack(side) {
    endTelling(side, false); endOath(side, true);
    untie(side); slack(other(side));
    say(side.id === 'mine' ? `${nameAt(side)}, step back.` : `${side.name || 'The far side'} calls ${displayName(active(side))} back.`);
    leaveKnot(side);
    const mon = active(side), n = charmN(side, 'sparemitten'); if (n && mon.hp > 0) { mon.hp = Math.min(mon.stats.vigor, mon.hp + Math.round(mon.stats.vigor * n.heal)); mon.status = null; mon.statusTurns = 0; say(`Somebody has knitted ${nameAt(side)} a mitten. It feels better.`); }
    emit('recall', { side: side.id });
  }
  function leaveKnot(side) { const mon = active(side); if (hasTrait(mon, 'onemoreknot') && bench(side).length) { traitActs(side); side.knot = traitN(mon); } }
  /** Handles a faint if there is one to handle. */
  function fall(side) {
    const mon = active(side);
    if (mon.hp > 0 || side.vol.down) return;
    side.vol.down = true;
    mon.status = null; mon.statusTurns = 0;
    if (side.telling) endTelling(side, false);
    endOath(side, true); untie(side); bond(side, OATH.fill.fall);
    emit('faint', { side: side.id });
    say(great(mon) ? fill(great(mon).fall, side) : `${nameAt(side)} falls.`);
    leaveKnot(side);
    if (!side.knot && charmN(side, 'pressedleaf') && bench(side).length) side.knot = { ...ITEMS.pressedleaf.n, leaf: true };
    const by = other(side); slack(by);
    if (up(by) && hasTrait(active(by), 'deeppockets') && active(by).hp < active(by).stats.vigor) { traitActs(by); mend(by, active(by).stats.vigor * traitN(active(by)).heal); }
    if (up(by) && hasTrait(active(by), 'warmthings')) { // whoever is coldest, on the bench or off it
      const i = by.party.map((m, k) => k).filter((k) => by.party[k].hp > 0).reduce((a, k) => (by.party[k].hp / by.party[k].stats.vigor < by.party[a].hp / by.party[a].stats.vigor ? k : a)), m = by.party[i], more = m.stats.vigor * traitN(active(by)).heal;
      if (m.hp < m.stats.vigor) { traitActs(by); if (i === by.active) mend(by, more); else m.hp = Math.min(m.stats.vigor, m.hp + Math.round(more)); }
    }
    if (side.id === 'foe') payXp(mon);
  }
  /** Those that stood in front learn most. The bench learns a little over half, and the fallen a share of that, so nobody is left far behind. */
  function payXp(beaten, part = 1) {
    state.mine.party.forEach((mon, index) => {
      const down = mon.hp <= 0, share = (state.facing.includes(index) ? 1 : 0.55) * (down ? 0.6 : 1) * part;
      const behind = foe.par ? Math.min(3, Math.max(0, foe.par + 1 - mon.level)) : 0; // whoever hurried here learns faster, so that nobody meets the Lioness too young
      const amount = Math.max(1, Math.round(xpYield(beaten, mon, { duel: kind !== 'wild' }) * share * (1 + 0.3 * behind)));
      const levels = gainXp(mon, amount);
      if (down) { // no level-up show for something lying on its side: just the news
        emit('xp', { index, amount, progress: xpProgress(mon) });
        for (const l of levels) { say(`${displayName(mon)} reaches level ${l.level}, flat on its back.`); for (const x of l.learned) sayLearnt(mon, x); }
        return;
      }
      const progress = xpProgress(mon), max = mon.stats.vigor;
      if (!levels.length) { emit('xp', { index, amount, progress }); return; }
      levels.forEach((l, i) => {
        const [first, ...rest] = l.learned;
        emit('xp', { index, amount: i ? 0 : amount, progress, level: l.level, hp: mon.hp, max, ...learnt(first) });
        say(`${displayName(mon)} reaches level ${l.level}!`);
        sayLearnt(mon, first);
        for (const x of rest) { emit('xp', { index, amount: 0, progress, ...learnt(x) }); sayLearnt(mon, x); }
      });
    });
  }
  const learnt = (x) => (x ? { learned: x.move, slot: x.slot, replaced: x.replaced } : {});
  function sayLearnt(mon, x) {
    if (!x) return;
    const n = displayName(mon), mv = MOVES[x.move].name;
    say(x.replaced ? `${n} learns ${mv}, and sets ${MOVES[x.replaced].name} aside.` : x.slot < 0 ? `${n} learns ${mv}. It is written in the Ledger for later.` : `${n} learns ${mv}!`);
  }

  /* ---------- moves ---------- */
  function canAct(side, moveId) {
    const mon = active(side), st = STATUS[mon.status];
    if (!st || sworn(side)) return true;
    if (mon.status === 'drowse' || mon.status === 'vitrify') {
      if (MOVES[moveId]?.effects.cureSelf?.includes(mon.status)) return true;
      const free = mon.statusTurns <= 0 || (st.thaw && chance(st.thaw));
      if (free) { clearStatus(side); return true; }
      mon.statusTurns--;
      say(fill(st.stop, side));
      return false;
    }
    if (mon.status === 'jolt' && chance(st.skip)) { say(fill(st.stop, side)); return false; }
    if (mon.status === 'daze') {
      if (mon.statusTurns-- <= 0) { clearStatus(side); return true; }
      if (chance(st.misfire)) {
        say(fill(st.stop, side));
        const x = 34 * (0.125 + 0.0125 * mon.level) * (statNow(side, 'might') / statNow(side, 'guard'));
        hurt(side, bossSafe(side, x), { source: 'misfire' });
        fall(side);
        return false;
      }
    }
    return true;
  }

  function useMove(side, slotIndex) {
    const foeSide = other(side), mon = active(side), it = active(foeSide);
    const oath = slotIndex === 'oath', desperate = !oath && !usableSlots(side).length;
    const entry = slotOf(side, slotIndex), moveId = desperate ? 'ram' : entry.id;
    const charging = side.vol.charging;
    if (!charging && !canAct(side, moveId)) return;
    if (!charging && !desperate && side.vol.sewn && MOVES[moveId].cls === 's') { say(`${nameAt(side)} opens its mouth, and the thread holds.`); return; } // it was sewn up while it was making up its mind
    let mv = liveMove(side, moveId, null, foeSide);
    if (desperate) mv = { ...MOVES.ram, id: 'ram', aspect: null, legend: null };

    if (mv.effects.charge && !charging) {
      entry.uses--;
      side.vol.charging = { id: moveId, taken: 0 };
      flames(side, 0);
      GATHER[moveId].says.forEach((t, i) => say(fill(t, side), i ? undefined : { charge: moveId }));
      return;
    }
    if (charging) {
      side.vol.charging = null;
      if (bossOf(side)) side.boss.sinceFall = 0;
      if (charging.broken) mv.halved = true;
    } else if (oath) side.oath.strike = false; else if (!desperate) entry.uses--;
    if (!oath) side.vol.last = moveId;

    if (desperate) say(`${nameAt(side)} has nothing left, and throws itself forward!`);
    else if (mv.legend) {
      side.telling.strike = false;
      say(mv.legend === 'bright' ? `${nameAt(side)} does what the legend promised. Legend Strike!` : `${nameAt(side)} does what the legend left out. Legend Strike!`);
    } else say(`${nameAt(side)} uses ${mv.name}!`);

    const selfMove = mv.target === 'self', target = selfMove ? side : foeSide;
    const base = { side: side.id, move: mv.id, target: target.id, aspect: mv.aspect || 'fang' };
    if (mv.legend) { base.mode = mv.legend; base.from = moveId; }
    if (mv.halved) base.halved = true;
    let roll = selfMove ? 0 : rng();
    if (roll >= accuracy(state, mv, selfMove ? null : foeSide) && hasTrait(mon, 'secondthoughts')) { traitActs(side); roll = rng(); }
    if (roll >= accuracy(state, mv, selfMove ? null : foeSide)) {
      emit('move', { ...base, miss: true });
      if (roll < accuracy(state, mv) && foeSide.vol.slip) say(`${nameAt(foeSide)} glides out of the way.`);
      else if (roll < accuracy(state, mv)) traitActs(foeSide); // it would have landed, but for the lantern
      else say(side.vol.inked ? `It cannot see for ${side.vol.grime || 'ink'}, and misses ${nameAt(foeSide)}.` : `It misses ${nameAt(foeSide)}.`);
      return;
    }
    if (mv.cls === 's') { emit('move', base); support(side, foeSide, mv); caughtOut(foeSide); return; }
    if (mv.effects.wave) {
      emit('move', base);
      side.wave = { turns: mv.effects.wave + 1, mv, from: { ...side, stages: { ...side.stages }, vol: { ...side.vol }, telling: side.telling && { ...side.telling } } };
      say(fill(SENT[mv.id].off, foeSide));
      return;
    }

    const eff = desperate ? 1 : effOn(foeSide, mv.aspect);
    if (eff === 0) {
      emit('move', base);
      const why = aspectsOf(it).map((d) => NOTHING[mv.aspect]?.[d]).find(Boolean);
      say(`It does nothing to ${nameAt(foeSide)}. ${why || ''}`.trim());
      return;
    }
    if (mv.effects.likes && !side.wave) { // now, next turn, or both
      const r = rng();
      if (r >= 1 / 3) side.wave = { turns: LATER.turns, mv, from: { ...side, stages: { ...side.stages }, vol: { ...side.vol }, telling: side.telling && { ...side.telling } } };
      if (r >= 1 / 3 && r < 2 / 3) { emit('move', { ...base, hits: 0, later: true }); say(fill(LATER.off.replace('{side}', nameAt(foeSide)), side)); return; }
    }
    strike(side, foeSide, mv, base, eff);
    if (!desperate) side.vol.tune = { id: moveId, n: side.vol.tune?.id === moveId ? side.vol.tune.n + 1 : 1 }; // for the Humming Shell: how many times running
    if (mv.effects.ache && up(side)) { // it cannot put itself out, but it never gets away with it either
      hurt(side, bossSafe(side, Math.min(mon.hp - 1, mon.stats.vigor * mv.effects.ache)), { source: 'recoil' });
      say(mv.id === 'bringdown' ? `Some of it lands on ${nameAt(side)} as well.` : `That hurt ${nameAt(side)} too. It does not make a sound.`);
    }
    { const n = mv.power && charmN(side, 'overtimeslip'); if (n && up(side) && mon.hp > 1) { hurt(side, bossSafe(side, Math.min(mon.hp - 1, mon.stats.vigor * n.cost)), { source: 'recoil' }); if (!side.vol.overtime) { side.vol.overtime = true; say(`${nameAt(side)} is working late, and it shows.`); } } }
    if (desperate && up(side)) { hurt(side, bossSafe(side, mon.stats.vigor / 5), { source: 'recoil' }); say(`${nameAt(side)} is hurt by its own charge.`); }
    fall(foeSide);
    fall(side);
  }

  /** far: whoever sent this blow is not standing there any more, so nothing can come back to them. */
  function strike(side, foeSide, mv, base, eff, far = false) {
    const mon = active(side), it = active(foeSide), max = it.stats.vigor;
    if (mv.effects.cling && !far && !side.vol.clung) { side.vol.cling = true; side.vol.clung = 2; }
    if (posted(foeSide, mv)) { // every energy blow has a sender
      const own = hitDamage(state, side, foeSide, mv).dmg * (mv.effects.hits ? (mv.effects.hits[0] + mv.effects.hits[1]) / 2 : 1);
      emit('move', { ...base, hits: 0, back: true }); foeSide.vol.post = false; emit('post', { side: foeSide.id, on: false });
      say(far ? 'Not at this address. There is nobody left to send it back to.' : `Not at this address. It goes back to ${nameAt(side)}!`);
      if (!far) hurt(side, bossSafe(side, Math.min(own, mon.stats.vigor * BACK)), { source: 'post' });
      return;
    }
    const does = mv.effects, shield = mv.effects.pierce ? null : foeSide.vol.shield, ready = facing(foeSide, mv.aspect), slow = hasTrait(it, 'slowsand') && statNow(side, 'pace') > statNow(foeSide, 'pace');
    const plain = hitDamage(state, side, foeSide, mv).dmg, sharp = hitDamage(state, side, foeSide, mv, { crit: true }).dmg;
    // the lowest this blow may take it: a boss's half-way line, or the Last Wick
    let floor = 0, floorBy = null;
    if (bossOf(foeSide)?.phase === 1) { floor = line(foeSide); floorBy = 'phase'; }
    else if (foeSide.vol.cling) { floor = 1; floorBy = 'cling'; }
    else if (charmN(foeSide, 'lastwick') && it.hp >= max * ITEMS.lastwick.n.at && it.hp > 1 && !foeSide.once[`${it.uid}:lastwick`]) { floor = 1; floorBy = 'wick'; }
    else if (hasTrait(it, 'notjustyet') && it.hp >= max * traitN(it).at && it.hp > 1 && !foeSide.once[`${it.uid}:notjustyet`]) { floor = 1; floorBy = 'yet'; }

    const bells = mv.effects.peal ? peal(mv.effects.peal) : null, want = bells ? bells.length : mv.effects.hits ? between(...mv.effects.hits) : 1, blows = [], bubble = foeSide.vol.bubble, fake = !bubble && fooled(foeSide), wall = walled(foeSide, mv), wax = !bubble && sealed(foeSide), first = firstBlow(foeSide, mv);
    { const most = foeSide.id === 'mine' && (kind === 'boss' ? GREAT_BLOW : ONE_BLOW)[difficulty], keep = most ? it.hp - Math.ceil(max * most * plainly(eff)) : 0; if (keep > floor) { floor = keep; floorBy = 'mercy'; } }
    if (sworn(foeSide) && floor < 1) { floor = 1; floorBy = 'oath'; }
    let hp = it.hp, blocked = 0, floored = false;
    if (bubble && want < 2) { emit('move', { ...base, hits: 0 }); burst(foeSide); return; }
    for (let i = bubble ? 1 : 0; i < want && hp > 0 && !floored; i++) {
      const crit = (i === 0 && it.status === 'vitrify') || chance(CRIT.steps[critStep(side, mv)]);
      const full = (crit ? sharp : plain) * (0.88 + rng() * 0.12) * (bells ? bells[i] : 1) * (i === 0 ? first : 1);      // a bubble has taken the first one whole
      let amt = Math.max(1, Math.round(shield ? full * shield.keep : full));
      if (shield) blocked += full * shield.back;
      if (floorBy === 'phase' ? hp - amt <= floor : hp - amt < floor) { amt = hp - floor; floored = true; }
      hp -= amt;
      blows.push({ amt, crit });
    }
    emit('move', { ...base, hits: blows.length });
    let dealt = 0;
    if (blows.length) (foeSide.owed ||= {})[it.uid] = (foeSide.owed[it.uid] || 0) + 1; // for Pay Back: it keeps a list
    blows.forEach((h) => { dealt += hurt(foeSide, h.amt, { eff, crit: h.crit }); });
    if (bubble) burst(foeSide);

    if (blows.some((h) => h.crit)) say('Clean through the guard!');
    if (eff > 1) say(eff > 2 ? 'A very strong hit!' : 'A strong hit!');
    else if (eff < 1) say('Only a weak hit.');
    if (blows.length > 1) say(`It lands ${blows.length} times.`);
    if (hasTrait(it, 'givingcloth') && eff > 1 && up(foeSide)) traitOnce(foeSide);
    if (fake) { foeSide.vol.seen = true; traitActs(foeSide); }
    if (wall) { foeSide.vol.wall = false; emit('wall', { side: foeSide.id, on: false }); say(`The wall takes most of it, and falls to pieces.`); }
    if (wax) { once(foeSide, 'waxseal'); say(`The Wax Seal cracks. ${cap(nameAt(foeSide))} takes less than half.`); }
    if (snuffed(foeSide, mv) && up(foeSide)) traitOnce(foeSide);
    if (up(foeSide) && (hasTrait(it, 'onlybones') && eff < 1 || hasTrait(it, 'coatoflights') && mv.cls === 'e' || hasTrait(it, 'fullofholes') && mv.cls === 'p' || hasTrait(it, 'thickplinth') && blows.some((h) => h.amt >= Math.floor(traitN(it).cap * max * 0.88)))) traitOnce(foeSide);
    if (hasTrait(mon, 'allweathers') && state.weather && !far) traitOnce(side);
    if (slow && up(foeSide)) traitOnce(foeSide);
    if (!far && late(side, foeSide)) traitOnce(side);
    if (!far && tuned(side, mv)) traitOnce(side);
    if (!far && (hasTrait(mon, 'nobrakes') && !side.vol.begun || hasTrait(mon, 'bellows') && (side.vol.out || 0) % 2 || hasTrait(mon, 'lanternheart') && side.party.some((m) => m.hp <= 0))) traitOnce(side);
    side.vol.begun = true;
    if (ready) say(`The petals were already facing the ${ASPECTS[mv.aspect].name.toLowerCase()}. It does half.`);
    if (!far && hasTrait(mon, 'toomanyteeth') && (it.hp + dealt) / max < traitN(mon).at) traitOnce(side); // nobody smiles who has already left
    if (floored && floorBy === 'wick') { once(foeSide, 'lastwick'); say(`${nameAt(foeSide)}'s Last Wick gutters, and does not go out.`); }
    if (floored && floorBy === 'cling') say(`${cap(nameAt(foeSide))} holds on. Nothing can make it fall just now.`);
    if (floored && floorBy === 'oath') say(`${cap(nameAt(foeSide))} gave its word. It does not fall.`);
    if (floored && floorBy === 'yet') { once(foeSide, 'notjustyet'); traitActs(foeSide); }
    if (shield && blocked >= 1) {
      say(far ? `${nameAt(foeSide)}'s mirror turns some of it aside.` : `${nameAt(foeSide)}'s mirror throws some of it back!`);
      if (!far) hurt(side, bossSafe(side, blocked), { source: 'shield' });
    }

    // spend what the attacker had stored up
    const main = aspectsOf(mon);
    if (side.vol.charge && ['tautskin', 'kettleshoulders', 'caughtlightning'].includes(mon.trait) && main.includes(mv.aspect)) side.vol.charge = 0;

    if (it.status === 'vitrify' && up(foeSide)) clearStatus(foeSide, `The glaze on ${nameAt(foeSide)} shatters!`);
    const c = foeSide.vol.charging;
    if (c) {
      c.taken += dealt;
      if (!c.broken && up(foeSide) && c.taken >= max * GATHER[c.id].at) { c.broken = true; say(fill(GATHER[c.id].crack, foeSide), { charge: c.id, broken: true }); }
    }

    if (hasTrait(it, 'sewntoyou') && dealt && !far && up(side) && up(foeSide)) { traitOnce(foeSide); hurt(side, bossSafe(side, dealt * traitN(it).back), { source: 'trait' }); }

    // taking something back
    let back = (mv.effects.drain || 0) * dealt;
    if (side.telling?.mode === 'dark') back += TELLING.dark.drain * dealt;
    if (charmN(side, 'eeltooth')) back += ITEMS.eeltooth.n.drain * dealt;
    if (back >= 1 && !far && up(side) && mend(side, back)) say(`${nameAt(side)} takes some of it back.`);

    if (up(foeSide)) {
      const fx = mv.effects;
      if (fx.status && !shield && chance(fx.status.chance)) setStatus(foeSide, fx.status.id, { quiet: fx.status.chance < 1 });
      if (fx.foe && chance(fx.foeChance ?? 1)) shift(foeSide, fx.foe, true);
      if (fx.blot && !shield && chance(fx.blotChance ?? 1)) ink(foeSide, fx.blot + 1, fx.dust ? 'dust' : fx.soot ? 'soot' : 'ink');
      if (fx.snare && !shield && !foeSide.vol.snare) tie(foeSide, fx.snare + 1, mv.id);
      if (fx.plainly && Object.values(foeSide.stages).some((n) => n > 0)) { say(`${nameAt(foeSide)} hears its own name, and is only itself again.`); shift(foeSide, Object.fromEntries(Object.entries(foeSide.stages).filter(([, n]) => n > 0).map(([k, n]) => [k, -n]))); }
      if (fx.push && !shield) { const [stat, n] = Object.entries(foeSide.stages).reduce((x, y) => (y[1] > x[1] ? y : x), [null, 0]); if (stat) { say('She looks straight at it, and pushes it off the edge.'); shift(foeSide, { [stat]: -n }, true); } }
      if (fx.sign && !shield && !foeSide.vol.signed) foeSide.vol.signing = true; // the same: when the turn is over
      if (fx.shut && !shield) foeSide.vol.shut = true; // what it does last this turn: seen to when the turn is over
      if (fx.snuff && foeSide.telling) { say('The snuffer comes down on the story, and the story goes out.'); endTelling(foeSide, true); }
    }
    if (does.party && !far && up(side)) { mend(side, mon.stats.vigor * does.party); for (const i of bench(side)) { const m = side.party[i]; m.hp = Math.min(m.stats.vigor, m.hp + Math.round(m.stats.vigor * does.party)); } say(`It is warm for a moment, and everybody on ${side.id === 'mine' ? 'your side' : 'the far side'} mends a little.`); }
    if (does.lead && !far) side.vol.lead = 2;
    if (does.pat && !far && up(side) && mend(side, mon.stats.vigor * does.pat)) say(`The last mitten pats ${nameAt(side)} on the head.`);
    if (does.self && !far && up(side) && chance(does.selfChance ?? 1)) shift(side, does.self);
    if (mv.effects.weather) setWeather(mv.effects.weather);
    if (mv.effects.clears && state.weather && state.weather.id !== sky && state.weather.turns < 90) { say(WEATHER[state.weather.id].off); setWeather(sky, sky ? 99 : 0); }
    if (mv.effects.settles) settle();
    if (mv.effects.hazard && !foeSide.hazard && bench(foeSide).length) lay(foeSide, mv.effects.hazard);
    if (mv.effects.steal && chance(mv.effects.steal)) lift(side, foeSide);
    if (mv.effects.sweep && side.hazard) { say(fill(HAZARDS[side.hazard].off, side)); side.hazard = null; emit('hazard', { side: side.id, id: null }); }
    if (dealt) { bond(foeSide, active(foeSide).uid === foeSide.oath?.uid ? OATH.fill.hurt * dealt / max : 0); if (!far && mon.uid === side.oath?.uid) bond(side, OATH.fill.blow * (eff > 1 ? 2 : 1)); }
    struck(foeSide, side, mv, eff);
    if (floored && floorBy === 'phase') secondWind(foeSide);
  }

  function burst(side) { side.vol.bubble = false; emit('bubble', { side: side.id, on: false }); say(`Pop. That was only the bubble round ${nameAt(side)}.`); }
  /** The first leaf touches the ground, and so does everything else. */
  function settle() {
    const both = [state.mine, state.foe]; if (!both.some((s) => s.hazard || Object.values(s.stages).some(Boolean))) return;
    say('It touches the ground, and everything is as it was before.');
    for (const s of both) {
      if (up(s)) for (const [stat, n] of Object.entries(s.stages)) if (n) emit('stage', { side: s.id, stat, delta: -n });
      s.stages = {}; if (s.hazard) { s.hazard = null; emit('hazard', { side: s.id, id: null }); }
    }
  }
  function lay(side, id) { side.hazard = id; emit('hazard', { side: side.id, id }); say(fill(HAZARDS[id].on, side)); }
  /** Traits that answer being hit. */
  function struck(side, by, mv, eff) {
    const mon = active(side), n = traitN(mon), alive = up(side);
    if (alive && mv.aspect && hasTrait(mon, 'twelvepetals') && !side.vol.charging && side.vol.facing !== mv.aspect) {
      const first = !side.vol.facing; side.vol.facing = mv.aspect;
      if (first) traitActs(side); else say(`The petals turn to face the ${ASPECTS[mv.aspect].name.toLowerCase()}.`);
    }
    const store = () => { const was = side.vol.charge || 0; side.vol.charge = Math.min(n.max, was + 1); if (side.vol.charge > was) traitActs(side); };
    if (alive && hasTrait(mon, 'tautskin')) store();
    if (alive && hasTrait(mon, 'kettleshoulders')) store();
    if (alive && hasTrait(mon, 'caughtlightning') && mv.aspect === 'storm') store();
    if (alive && hasTrait(mon, 'threewicks') && eff > 1 && !side.vol.charging && (side.vol.dark || 0) < n.max) { traitActs(side); flames(side, (side.vol.dark || 0) + 1); }
    if (alive && hasTrait(mon, 'fullbasin') && by === other(side) && (side.vol.basin = ((side.vol.basin || 0) + 1) % n.every) === 0 && up(by)) { traitActs(side); chip(by, n.cut, 'trait'); }
    if (alive && hasTrait(mon, 'beateniron') && mv.cls === 'p' && (side.stages.guard || 0) < n.max) { traitActs(side); shift(side, { guard: 1 }); }
    if (mv.contact && up(by)) {
      if (hasTrait(mon, 'moltenball') && !statusBlocked(state, by, 'scorch') && chance(n.chance)) { traitActs(side); setStatus(by, 'scorch'); }
      if (hasTrait(mon, 'drownedclapper') && !statusBlocked(state, by, 'daze') && chance(n.chance)) { traitActs(side); setStatus(by, 'daze'); }
      if (hasTrait(mon, 'thornmane')) { traitActs(side); chip(by, n.cut, 'trait'); }
      if (hasTrait(mon, 'wetink') && !(by.vol.inked > 1)) { traitActs(side); ink(by, n.turns + 1, n.soot ? 'soot' : 'ink'); }
      if (hasTrait(mon, 'bogkeeps') && (by.stages.pace || 0) > -n.max) { traitActs(side); shift(by, { pace: -1 }, true); }
      if (side.vol.veil && !statusBlocked(state, by, 'jolt') && chance(0.4)) { say(`The veil around ${nameAt(side)} snaps!`); setStatus(by, 'jolt'); }
    }
    if (alive && mon.hp < mon.stats.vigor / 2) {
      if (hasTrait(mon, 'furnaceheart') && once(side, 'trait')) { traitActs(side); shift(side, { might: 1, focus: 1 }); }
      if (hasTrait(mon, 'pilotlight') && mon.hp < mon.stats.vigor * n.at && once(side, 'trait')) { traitActs(side); shift(side, n.up); }
      if (hasTrait(mon, 'restack') && once(side, 'trait')) { traitActs(side); mend(side, mon.stats.vigor * n.heal); }
      if (hasTrait(mon, 'cannothold') && up(other(side)) && once(side, 'trait')) { traitActs(side); chip(other(side), n.cut, 'trait'); } // on whoever is standing there: the one that sent a Slowquake may have left
      if (hasTrait(mon, 'sanctuary') && once(side, 'trait')) { traitActs(side); mend(side, mon.stats.vigor * n.heal); for (const i of bench(side)) { const m = side.party[i]; m.hp = Math.min(m.stats.vigor, m.hp + Math.round(m.stats.vigor * n.heal)); } }
    }
    turnOver(side);
  }
  /** How many of a wax stag's three flames are out. The scene is told, so that they can be seen to go out and come back. */
  function flames(side, dark) {
    if (!hasTrait(active(side), 'threewicks') || (side.vol.dark || 0) === dark) return;
    side.vol.dark = dark;
    emit('flames', { side: side.id, lit: traitN(active(side)).max - dark });
  }
  /** The Pocket Hourglass. */
  function turnOver(side) {
    const mon = active(side), n = charmN(side, 'pocketglass');
    if (n && up(side) && mon.hp < mon.stats.vigor * n.at && once(side, 'pocketglass')) { say(`${nameAt(side)}'s Pocket Hourglass turns itself over.`); mend(side, mon.stats.vigor * n.heal); }
  }
  /** A harkhare on the far side hears a support move for what it is. */
  function caughtOut(side) {
    if (up(side) && hasTrait(active(side), 'hearslies')) { traitActs(side); shift(side, { might: traitN(active(side)).might }); }
  }

  /** Slowquakes coming up. Whoever is standing there takes it, whatever has become of the one that sent it. */
  function waves() {
    for (const side of [state.mine, state.foe]) {
      const w = side.wave, foeSide = other(side);
      if (!w || --w.turns > 0) continue;
      side.wave = null; w.from.amber = side.amber;
      if (!up(foeSide)) continue;
      const eff = effOn(foeSide, w.mv.aspect), here = active(side) === active(w.from) && up(side);
      say(fill(SENT[w.mv.id].on, foeSide));
      const base = { side: side.id, move: SENT[w.mv.id].as, from: w.mv.id, target: foeSide.id, aspect: w.mv.aspect };
      if (eff === 0) { emit('move', base); say(`It does nothing to ${nameAt(foeSide)}. ${aspectsOf(active(foeSide)).map((d) => NOTHING[w.mv.aspect]?.[d]).find(Boolean) || ''}`.trim()); continue; }
      strike(here ? side : w.from, foeSide, w.mv, base, eff, !here);
      fall(foeSide); fall(side);
    }
  }

  function lift(side, foeSide) {
    const got = charmOf(foeSide), mon = active(side);
    if (got) {
      if (foeSide.vol.stolen) foeSide.vol.stolen = null; else foeSide.lost.push(active(foeSide).uid);
      say(`${nameAt(side)} comes away with ${nameAt(foeSide)}'s ${ITEMS[got.id].name}!`);
      if (kind === 'wild' && side.id === 'mine') { state.loot.push(got.id); mine.bag[got.id] = (mine.bag[got.id] || 0) + 1; active(foeSide).charm = null; } else if (!mon.charm) side.vol.stolen = got.id;
    } else if (side.id === 'mine') {
      const found = between(3, 5 + active(foeSide).level);
      state.salt += found;
      say(`${nameAt(side)} turns up ${found} salt!`);
    }
  }

  function support(side, foeSide, mv) {
    const fx = mv.effects, mon = active(side);
    let did = false;
    if (fx.cureSelf?.includes(mon.status)) { clearStatus(side); did = true; }
    if (fx.spare) side.vol.spare = true;
    if (fx.heal) {
      const f = fx.heal * (mv.id === 'mendlight' && state.weather?.id === 'glare' ? 1.4 : 1);
      if (mend(side, mon.stats.vigor * f)) say(`${nameAt(side)} is mended.`); else say(`${nameAt(side)} is already whole.`);
      did = true;
    }
    if (fx.weather) { if (state.weather?.id === fx.weather) say('The water is already as high as it goes.'); setWeather(fx.weather); did = true; }
    if (fx.loan) {
      const got = Object.fromEntries(Object.entries(foeSide.stages).filter(([, n]) => n > 0));
      if (!Object.keys(got).length) say(`${cap(nameAt(foeSide))} has raised nothing that could be borrowed.`);
      else if (!firm(foeSide)) { say(`${nameAt(side)} borrows all of that, and puts it on.`); emit('loan', { side: side.id, stats: got }); shift(foeSide, Object.fromEntries(Object.entries(got).map(([k, n]) => [k, -n])), false); shift(side, got); }
      did = true;
    }
    if (fx.self) { shift(side, fx.self); did = true; }
    if (fx.lead) { side.vol.lead = fx.lead + 1; say(`Everybody stands back. For three turns ${nameAt(side)} usually goes first.`); did = true; }
    if (fx.post) {
      if (side.vol.sent) say('The post has only just gone. Nothing happens.');
      else { side.vol.post = true; side.vol.sent = 2; emit('post', { side: side.id, on: true }); say(`${nameAt(side)} is not at home. The next energy blow goes back to whoever sent it.`); }
      did = true;
    }
    if (fx.bench) {
      const waiting = bench(side).map((i) => side.party[i]).filter((m) => m.hp < m.stats.vigor); for (const m of waiting) m.hp = Math.min(m.stats.vigor, m.hp + Math.round(m.stats.vigor * fx.bench));
      if (waiting.length) say(side.id === 'mine' ? 'Everybody who is waiting sees the light, and mends a little.' : 'The ones who are waiting on the far side mend a little.'); did = true;
    }
    if (fx.rewind) { // side.vol.past: the vigor it had at the start of this turn, of the last one, and of the one before
      const then = side.vol.past?.at(-1) ?? mon.hp; once(side, 'rewind');
      if (then > mon.hp) { mend(side, then - mon.hp); say(`The last two turns are rubbed out. ${cap(nameAt(side))} is as it was.`); } else say('It rubs out the last two turns, and they were better than this one. Nothing changes.');
      did = true;
    }
    if (fx.sight) { side.vol.sight = fx.sight + 1; say(`${nameAt(side)} sees much better by that light.`); did = true; }
    if (fx.amber) {
      if (state.amber) say('Everything is standing still already.');
      else { state.amber = { turns: fx.amber + 1 }; state.mine.amber = state.foe.amber = true; emit('amber', { on: true, turns: fx.amber }); say('Everything stands still in honey light. Whatever was raised or lowered does not count now, and no status hurts.'); }
      did = true;
    }
    if (fx.bubble) {
      if (side.vol.wrapped) say('There is no breath left for another bubble yet. Nothing happens.');
      else { side.vol.bubble = true; side.vol.wrapped = 2; emit('bubble', { side: side.id, on: true }); say(`A bubble closes round ${nameAt(side)}. The next blow will only burst it.`); }
      did = true;
    }
    if (fx.warm) {
      const was = side.warm; side.warm = { turns: fx.warm }; if (!was) emit('warm', { side: side.id, on: true, turns: fx.warm });
      say(`The windows light up. For three turns, whoever stands on ${side.id === 'mine' ? 'your side' : 'the far side'} mends a little.`); did = true;
    }
    if (fx.lend) {
      if (!bench(side).length) say('There is nobody left to lend a hand to.');
      else { side.vol.lend = true; side.gift = Object.fromEntries(Object.entries(side.stages).filter(([, n]) => n > 0)); if (!Object.keys(side.gift).length) side.gift = null; say(`${nameAt(side)} holds out a hand behind its back. It goes back when the turn is over.`); }
      did = true;
    }
    if (fx.show) { const knows = active(foeSide).moves.map((s) => s.id), names = knows.map((k) => MOVES[k].name); emit('heard', { side: foeSide.id, moves: knows }); say(`${nameAt(foeSide)} knows ${names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)}` : names[0]}.`); did = true; }
    if (fx.slip) { side.vol.slip = fx.slip + 1; say(`${nameAt(side)} is hard to hit now.`); did = true; }
    if (fx.veil) { side.vol.veil = fx.veil; say(`Static crawls around ${nameAt(side)}.`); did = true; }
    if (fx.shield) {
      if (side.vol.shielded) say('The mirror has not healed over yet. Nothing happens.');
      else { side.vol.shield = fx.shield; say(`${nameAt(side)} turns to mirror.`); }
      did = true;
    }
    if (fx.status) { setStatus(foeSide, fx.status.id); did = true; }
    if (fx.foe) { shift(foeSide, fx.foe, true); did = true; }
    if (fx.snare) {
      tie(foeSide, fx.snare + 1, fx.both && mv.id);
      if (fx.both) { tie(side, fx.snare + 1, mv.id); say(HOLDS[mv.id].says[kind === 'wild' ? 0 : 1]); }
      did = true;
    }
    if (fx.wall) {
      if (side.vol.wall) say('There is a wall there already.');
      else { side.vol.wall = true; emit('wall', { side: side.id, on: true }); say(`A wall stands in front of ${nameAt(side)}. It will take most of the next blow.`); }
      did = true;
    }
    if (fx.yawn) {
      if (foeSide.vol.yawn || statusBlocked(state, foeSide, 'drowse')) say(`${nameAt(foeSide)} does not care what time it is.`);
      else { foeSide.vol.yawn = fx.yawn + 1; emit('yawn', { side: foeSide.id, on: true }); say(`The curfew bell rings for ${nameAt(foeSide)}. At the end of the next turn it will fall asleep.`); }
      did = true;
    }
    if (fx.sew) {
      if (foeSide.vol.sewn) say(`${nameAt(foeSide)} is sewn shut already.`);
      else { foeSide.vol.sewn = fx.sew + 1; emit('sewn', { side: foeSide.id, on: true }); say(`${nameAt(foeSide)} is sewn shut. No support moves for three turns.`); }
      did = true;
    }
    if (fx.hazard) {
      if (foeSide.hazard) say('There is no bare ground left to grow it in.');
      else lay(foeSide, fx.hazard);
      did = true;
    }
    if (fx.lock) {
      const last = foeSide.vol.last;
      if (!last || foeSide.vol.lock || bossOf(foeSide)) say('There is no word there to strike out.');
      else { foeSide.vol.lock = { id: last, turns: fx.lock }; say(`${nameAt(foeSide)} can no longer remember ${MOVES[last].name}!`); }
      did = true;
    }
    if (!did) say('Nothing happens.');
  }

  /* ---------- the great ones ---------- */
  function secondWind(side) {
    const b = side.boss, mon = active(side), g = great(mon);
    b.phase = 2; b.sincePhase = 0; b.sinceFall = 0;
    side.vol.charging = null;
    if (mon.status) clearStatus(side);
    flames(side, 0);
    if (g.rise) { riseAgain(side, g); return; }
    say(fill(g.phase, side), { phase: 2 });
    setWeather(...g.weather);
  }

  /** A boss in two parts gets up again with all of its vigor, other moves and another name, and you may tell a legend once more. To the scene it is somebody new coming out: `send` with part: 2. */
  function riseAgain(side, g) {
    const mon = active(side);
    say(fill(g.phase, side), { phase: 2, part: 2 });
    Object.assign(mon, { name: g.rise.name, hp: mon.stats.vigor, moves: g.rise.moves.map((id) => ({ id, uses: MOVES[id].uses })) });
    side.stages = {}; side.vol = { out: 0, justCame: true };
    setWeather(...g.weather);
    say(fill(g.rise.enter, side));
    emit('send', { side: side.id, index: side.active, omen: mon.id, mon: snap(mon), boss: true, part: 2 });
    const me = state.mine; if (me.tellingUsed) { me.tellingUsed = false; say(g.rise.again); }      // even while the first one still runs: she has to be able to hear you
  }

  /* ---------- tellings ---------- */
  function tell(side, mode) {
    side.tellingUsed = true;
    side.telling = { mode, turns: TELLING.turns + (charmN(side, 'candleend')?.turns || 0), strike: true };
    active(side).tellingSeen = { ...(active(side).tellingSeen || {}), [mode]: true };
    const n = nameAt(side), who = side.id === 'mine' ? 'You tell' : side.name && kind !== 'wild' ? `${side.name} tells` : 'Something tells';
    say(mode === 'bright' ? `${who} the legend the way it was first sung. ${cap(n)} stands taller.` : `${who} the part of the legend people leave out. ${cap(n)} remembers it.`);
    emit('telling', { side: side.id, mode });
    const it = other(side); if (up(it) && hasTrait(active(it), 'nobodysname') && bossOf(it)?.phase !== 1) { traitActs(it); shift(it, traitN(active(it)).down); }
  }

  /* ---------- items and chimes ---------- */
  function itemProblem(side, id, index) {
    const it = ITEMS[id], mon = side.party[index];
    if (!it || !(side.bag[id] > 0)) return 'There is none of that left.';
    if (side.id === 'mine' && kind !== 'wild' && side.opened >= SATCHEL[difficulty]) return `The satchel has been opened ${side.opened} times. In a sworn fight that is all anybody gets.`;
    if (it.kind === 'chime') return 'A chime has to be rung, not handed over.';
    if (it.kind === 'charm') return 'Charms are for before a battle, not during one.';
    if (!mon) return 'There is nobody there to give it to.';
    if (it.kind === 'wake') return mon.hp > 0 ? `${displayName(mon)} is already awake.` : null;
    if (mon.hp <= 0) return `${displayName(mon)} needs a Wake Bell first.`;
    if (it.kind === 'uses') return mon.moves.some((s) => s.uses < MOVES[s.id].uses) ? null : `${displayName(mon)} is not tired.`;
    const cures = mon.status && (it.cure === 'all' || it.cure?.includes(mon.status));
    return (it.heal && mon.hp < mon.stats.vigor) || cures ? null : 'It would do nothing.';
  }
  function useItem(side, id, index) {
    const it = ITEMS[id], mon = side.party[index], front = index === side.active, n = nameAt(side, index);
    if (--side.bag[id] <= 0) delete side.bag[id];
    side.opened++;
    say(side.id === 'mine' ? `You use ${it.name} on ${n}.` : `${side.name || 'The far side'} uses ${it.name} on ${displayName(mon)}.`);
    if (it.kind === 'wake') { mon.hp = Math.max(1, Math.round(mon.stats.vigor * it.heal)); mon.status = null; say(`${n} opens its eyes.`); return; }
    if (it.kind === 'uses') { for (const s of mon.moves) s.uses = Math.min(MOVES[s.id].uses, s.uses + Math.ceil(MOVES[s.id].uses / (it.full ? 1 : 2))); say(`${n} looks ready to go again.`); return; }
    if (it.heal) {
      const heal = mon.hpScale ? it.heal * 1.5 : it.heal;
      if (front) mend(side, heal); else mon.hp = Math.min(mon.stats.vigor, mon.hp + Math.round(heal));
    }
    if (mon.status && (it.cure === 'all' || it.cure?.includes(mon.status))) {
      if (front) clearStatus(side); else { say(fill(STATUS[mon.status].off, side).replace(nameAt(side), n)); mon.status = null; mon.statusTurns = 0; }
    }
  }
  /** Chance that the omen answers, for a ring of this quality. */
  function chimeOdds(quality, chimeId) {
    const mon = active(state.foe), rate = OMENS[mon.id].catch, missing = 1 - mon.hp / mon.stats.vigor;
    const st = mon.status === 'drowse' || mon.status === 'vitrify' ? 1.5 : mon.status ? 1.25 : 1;
    const q = Math.min(1, Math.max(0, Number(quality) || 0));
    const p = rate * (0.35 + 1.05 * missing) * st * (0.6 + 0.8 * q) * ITEMS[chimeId].ring * { story: 1.25, normal: 1, hard: 0.85 }[difficulty] + (q > 0.94 ? 0.06 : 0);
    return rate ? Math.min(0.97, p) : 0;
  }
  const heldChime = (id) => (id && mine.bag[id] > 0 ? id : CHIME_IDS.find((k) => mine.bag[k] > 0));
  function ringChime(quality, wanted) {
    const id = heldChime(wanted), odds = chimeOdds(quality, id), mon = active(state.foe);
    if (--mine.bag[id] <= 0) delete mine.bag[id];
    say(`You ring the ${ITEMS[id].name}.`);
    const caught = chance(odds);
    let rings = 3;
    if (!caught) for (rings = 0; rings < 2 && chance(Math.sqrt(odds) * 0.9); rings++);
    emit('chime', { rings, caught, chime: id });
    if (!caught) { say(['It does not even turn its head.', 'It listens for a moment, then shakes the sound off.', 'It very nearly answered.'][rings]); return; }
    say(`${displayName(mon)} answers. The oath holds.`);
    state.caught = mon;
    payXp(mon);
    finish('caught');
  }

  /* ---------- the end ---------- */
  function finish(res) {
    if (result) return;
    result = res; endOath(state.mine, true);
    let salt = 0;
    const last = active(state.foe);
    if (res === 'win') {
      salt = (kind === 'wild' ? between(1, 3) + last.level : foe.salt ?? 20 + last.level * 12) + state.salt;
      if (kind === 'duel') say(`${state.foe.name || 'The far side'} has no omens left standing.`);
      if (salt) say(`You gather ${salt} salt.`);
    } else if (res === 'caught') salt = state.salt;
    else if (res === 'loss') {
      say(`${kind === 'wild' ? nameAt(state.foe) : state.foe.name || 'The far side'} is still standing. You are not.`);
      // a hard loss still teaches something, in step with how close it was: nobody can be walled in for good
      const close = up(state.foe) ? 1 - last.hp / last.stats.vigor : 0;
      if (kind !== 'wild' && close > 0.1) { say('They will not fall for the same blow twice.'); payXp(last, close * 0.6); }
      // and it costs nothing from the satchel: a second try is never poorer than the first
      if (kind !== 'wild' && Object.keys(packed).some((k) => mine.bag[k] !== packed[k])) {
        Object.assign(mine.bag, packed);
        say('Somebody has put what you used back in your satchel. Nobody owns up to it.');
      }
    }
    if (res === 'win' && !up(state.mine) && !bench(state.mine).length) {
      active(state.mine).hp = 1; // both sides fell at once: yours gets up again, so you never walk away with nobody on their feet
      say(`${nameAt(state.mine)} gets one foot under itself, and stands.`);
    }
    for (const mon of state.mine.party) {
      if (['drowse', 'vitrify', 'daze'].includes(mon.status)) { mon.status = null; }
      mon.statusTurns = 0;
    }
    if (res === 'win' || res === 'caught') {
      state.mine.party.forEach((mon, index) => {
        if (!canEvolve(mon)) return;
        const before = displayName(mon);
        say(`${before} is changing. The old story is not big enough for it any more.`);
        const e = evolveMon(mon);
        emit('evolve', { index, from: e.from, to: e.to });
        say(`${before} has become ${mon.name ? `a ${OMENS[mon.id].name}` : displayName(mon)}!`);
        for (const x of e.learned) { emit('xp', { index, amount: 0, progress: xpProgress(mon), ...learnt(x) }); sayLearnt(mon, x); }
      });
    }
    if (state.caught) { const c = state.caught; if (!['drowse', 'vitrify', 'daze'].includes(c.status)) c.statusTurns = 0; else { c.status = null; c.statusTurns = 0; } }
    state.gain = salt; // the caller banks this
    emit('end', { result: res, salt });
  }
  /** Looks for the end of the battle. The player wins a tie. */
  function settled() {
    if (result) return true;
    if (state.foe.party.every((m) => m.hp <= 0)) { finish('win'); return true; }
    if (state.mine.party.every((m) => m.hp <= 0)) { finish('loss'); return true; }
    return false;
  }

  /* ---------- a turn ---------- */
  const forced = (side) => (side.vol.charging ? { type: 'move', slot: active(side).moves.findIndex((s) => s.id === side.vol.charging.id) } : null);
  const quickness = (side) => statNow(side, 'pace') + (side.id === 'mine' ? 0.01 : 0);

  function runTurn(act, reply) {
    state.turn++;
    const plan = [[state.mine, act], [state.foe, reply]];
    for (const s of [state.mine, state.foe]) { s.vol.shield = null; s.vol.past = [active(s).hp, ...(s.vol.past || [])].slice(0, 3); }
    if (act.type === 'flee' && tryFlee()) return;
    for (const [side, a] of plan) if (a.type === 'switch') swap(side, a.index);
    for (const [side, a] of plan) if (a.type === 'item') useItem(side, a.id, a.index);
    if (act.type === 'chime') { ringChime(act.quality, act.id); if (result) return; }
    const movers = plan.filter(([, a]) => a.type === 'move');
    movers.sort((x, y) => quickness(y[0]) - quickness(x[0]));
    for (const [side, a] of movers) if (a.telling && !side.tellingUsed && side.tellings.includes(a.telling) && up(side)) tell(side, a.telling);
    const order = movers.map(([side, a]) => ({ side, a, pr: a.slot === 'oath' || usableSlots(side).length || side.vol.charging ? liveMove(side, slotOf(side, a.slot).id).priority + (sworn(side) ? 99 : 0) + (charmN(side, 'oddskate') && !side.vol.moved ? ITEMS.oddskate.n.first : 0) + (side.vol.lead ? 1 : 0) + (MOVES[slotOf(side, a.slot).id].cls === 's' && charmN(side, 'unusedwhistle')?.first || 0) : 0, q: quickness(side), r: rng() }));
    order.sort((x, y) => y.pr - x.pr || y.q - x.q || y.r - x.r);
    for (const { side, a } of order) {
      if (!up(side) || !up(other(side)) || result) continue;
      useMove(side, a.slot); side.vol.moved = true;
    }
    if (!settled()) endOfTurn();
  }
  function tryFlee() {
    state.fleeTries++;
    const p = statNow(state.mine, 'pace') >= statNow(state.foe, 'pace') ? 0.95 : 0.45 + 0.2 * state.fleeTries;
    if (chance(p)) { say('You back away, one slow step at a time, and then you run.'); finish('fled'); return true; }
    say('There is no gap to run through!');
    return false;
  }

  function endOfTurn() {
    const w = state.weather;
    if (w && w.turns < 90 && --w.turns <= 0) { say(WEATHER[w.id].off); setWeather(sky, sky ? 99 : 0); }
    const sides = [state.mine, state.foe].sort((a, z) => quickness(z) - quickness(a));
    for (const side of sides) {
      if (!up(side)) continue;
      const mon = active(side), v = side.vol, wx = WEATHER[state.weather?.id];
      if (wx?.chip && !aspectsOf(mon).some((a) => wx.safe.includes(a)) && !charmN(side, 'kitestring')) { say(fill(wx.hurt, side)); chip(side, wx.chip, 'weather'); }
      if (up(side) && STATUS[mon.status]?.tick && !state.amber) {
        const st = STATUS[mon.status];
        if (st.grow) mon.statusTurns = Math.min(st.cap, (mon.statusTurns || 0) + 1);
        say(fill(st.hurt, side));
        chip(side, st.tick * (st.grow ? mon.statusTurns : 1), 'status');
      }
      if (up(side) && hasTrait(mon, 'votivelight')) {
        if (mon.hp < mon.stats.vigor) { traitOnce(side); mend(side, mon.stats.vigor * traitN(mon).heal); }
        if (mon.status && chance(traitN(mon).cure)) clearStatus(side);
      }
      if (up(side) && hasTrait(mon, 'ownweather') && mon.hp < mon.stats.vigor) { traitOnce(side); mend(side, mon.stats.vigor * (state.weather?.id === 'squall' ? traitN(mon).squall : traitN(mon).heal)); }
      if (up(side) && hasTrait(mon, 'greentwig') && mon.hp < mon.stats.vigor * traitN(mon).at) { traitOnce(side); mend(side, mon.stats.vigor * traitN(mon).heal); }
      turnOver(side);
      if (up(side) && charmN(side, 'tidecord') && mend(side, mon.stats.vigor * ITEMS.tidecord.n.mend)) say(`${nameAt(side)}'s Tide Cord tightens, and it mends a little.`);
      if (up(side) && mon.status && traitN(mon).fade && ++v.age >= traitN(mon).fade) clearStatus(side);
      if (up(side) && side.warm) { mend(side, mon.stats.vigor * WARM); if (--side.warm.turns <= 0) { side.warm = null; emit('warm', { side: side.id, on: false }); say('One after another, the windows go dark.'); } }
      fall(side);
      if (!up(side)) continue;
      v.out = (v.out || 0) + 1;
      if (hasTrait(mon, 'alwaystugging') && (side.stages.pace || 0) < traitN(mon).max) { traitOnce(side); shift(side, { pace: 1 }); }
      if (v.snare && --v.snare.turns <= 0) untie(side, `${nameAt(side)} works itself loose from the string.`);
      if (hasTrait(mon, 'bankedfire') && v.out === traitN(mon).max) traitActs(side);
      if (hasTrait(mon, 'threebells') && v.out % traitN(mon).every === 0 && up(other(side))) { traitActs(side); chip(other(side), traitN(mon).cut, 'trait'); fall(other(side)); }
      if (v.veil && --v.veil <= 0) v.veil = 0;
      if (v.inked && --v.inked <= 0) { emit('ink', { side: side.id, on: false }); say(`${nameAt(side)} blinks the last of the ${v.grime || 'ink'} away.`); }
      if (v.slip) v.slip--;
      if (v.sight && --v.sight <= 0) say(`The spore light round ${nameAt(side)} goes out.`);
      if (v.sewn && --v.sewn <= 0) { emit('sewn', { side: side.id, on: false }); say(`The thread round ${nameAt(side)} comes undone.`); }
      if (v.yawn && --v.yawn <= 0) { emit('yawn', { side: side.id, on: false }); if (!statusBlocked(state, side, 'drowse')) setStatus(side, 'drowse'); }
      if (v.lead) v.lead--;
      if (v.clung) v.clung--;
      if (v.wrapped) v.wrapped--;
      if (v.sent) v.sent--;
      if (v.only) { v.only = null; emit('signed', { side: side.id, on: false }); }
      if (v.signing) {
        v.signing = false;
        if (v.last && !v.charging && !bossOf(side) && usableSlots(side).some((i) => mon.moves[i].id === v.last)) { v.only = { id: v.last }; v.signed = 2; emit('signed', { side: side.id, on: true }); say(`${cap(nameAt(side))} has signed for ${MOVES[v.last].name}. Next turn it can do nothing else.`); }
      }
      if (v.signed) v.signed--;
      if (v.shut) { v.shut = false; if (v.last && !v.lock && !bossOf(side) && !v.charging) { v.lock = { id: v.last, turns: 2 }; say(`The shell is shut on ${MOVES[v.last].name}. ${cap(nameAt(side))} cannot use it next turn.`); } }
      if (v.lock && --v.lock.turns <= 0) { say(`${nameAt(side)} remembers ${MOVES[v.lock.id].name}.`); v.lock = null; }
      v.shielded = !!v.shield; v.shield = null; v.justCame = false;
      if (side.telling && --side.telling.turns <= 0) endTelling(side, true);
      if (sworn(side)) { shakeOff(side); if (--side.oath.turns <= 0) { side.oath.turns = 1; endOath(side); } } else if (side.oath && mon.uid === side.oath.uid) bond(side, OATH.fill.turn);
      if (bossOf(side)) { side.boss.sinceFall++; side.boss.sincePhase++; }
    }
    waves();
    state.mine.vol.cling = state.foe.vol.cling = false;
    if (state.amber && --state.amber.turns <= 0) { state.amber = null; state.mine.amber = state.foe.amber = false; emit('amber', { on: false }); say('The honey light runs out, and time goes on.'); }
    replace();
  }

  /** Refill empty places: the far side answers at once, the player is asked. Whoever has lent a hand goes back first. */
  function replace() {
    for (const side of [state.foe, state.mine]) if (side.vol.lend && up(side) && !settled()) {
      side.vol.lend = false; if (!bench(side).length) continue;
      stepBack(side);
      if (side.id === 'foe') sendOut(side, pickNext(state, side, state.mine, rng, skill)); else { state.mustSwitch = true; emit('needSwitch', { side: 'mine', lend: true }); }
    }
    while (!settled() && !up(state.foe)) sendOut(state.foe, pickNext(state, state.foe, state.mine, rng, skill));
    if (result) return;
    if (!up(state.mine) && !state.mustSwitch) { state.mustSwitch = true; emit('needSwitch', { side: 'mine' }); }
  }

  function foePlan() {
    const side = state.foe, f = forced(side);
    if (f) return f;
    return bossOf(side) ? thinkBoss(state, side, state.mine, skill, rng) : think(state, side, state.mine, skill, rng);
  }

  /** Why an action cannot be taken, or null if it can. */
  function problem(a) {
    const side = state.mine, mon = active(side);
    if (!a || typeof a !== 'object') return 'Nobody understood that.';
    if (a.type === 'switch') {
      const m = side.party[a.index];
      if (!m) return 'There is nobody there.';
      if (m.hp <= 0) return `${displayName(m)} cannot stand.`;
      if (a.index === side.active) return `${displayName(m)} is already out there.`;
      if (side.vol.snare && up(side)) return side.vol.snare.by ? `${displayName(mon)} is ${HOLDS[side.vol.snare.by].stuck}. It cannot be switched out yet.` : `${displayName(mon)} is tied down with kite string. It cannot be switched out yet.`;
      return null;
    }
    if (state.mustSwitch) return 'Somebody has to step forward first.';
    if (a.type === 'oath') { const o = side.oath; return !o || mon.uid !== o.uid ? 'You have not known this one long enough.' : o.used ? 'That much light only comes once a battle.' : o.fill < 1 ? 'The bond is not full yet.' : null; }
    if (a.type === 'move') {
      const s = slotOf(side, a.slot), ok = usableSlots(side);
      if (!s) return 'There is no such move.'; if (a.slot === 'oath') return null;
      if (ok.length && !ok.includes(a.slot)) return s.uses <= 0 ? `${MOVES[s.id].name} has no uses left.` : side.vol.lock?.id === s.id ? `${displayName(mon)} cannot remember ${MOVES[s.id].name}.` : side.vol.sewn && MOVES[s.id].cls === 's' ? `${displayName(mon)} is sewn shut. It can only attack.` : MOVES[s.id].effects.spare && side.vol.spare ? 'There are no parts left. It only works once each time it comes out.' : side.vol.only && s.id !== side.vol.only.id ? `${displayName(mon)} has signed for ${MOVES[side.vol.only.id].name}. This turn it can do nothing else.` : MOVES[s.id].effects.rewind ? 'The page is worn through. It only works once a battle.' : SENT[side.wave?.mv.id]?.wait || 'Not now.';
      if (a.telling && side.tellingUsed) return 'A legend can only be told once a battle.';
      if (a.telling && !side.tellings.includes(a.telling)) return 'You do not know that version of the story.';
      return null;
    }
    if (a.type === 'item') return itemProblem(side, a.id, a.index ?? side.active);
    if (a.type === 'chime') return kind !== 'wild' ? 'That omen has already sworn an oath.' : heldChime(a.id) ? null : 'There are no chimes left.';
    if (a.type === 'flee') return kind === 'wild' ? null : kind === 'boss' ? 'There is nowhere to run to.' : 'You gave your word you would fight.';
    return 'Nobody understood that.';
  }

  /** Everything the player may do. An array of actions, with summary fields for menus hung on it. */
  function legal() {
    const side = state.mine, list = [];
    const ok = (a) => !problem(a) && list.push(a) > 0;
    if (!result) {
      active(side).moves.forEach((s, slot) => ok({ type: 'move', slot }));
      side.party.forEach((m, index) => ok({ type: 'switch', index }));
      for (const id of Object.keys(side.bag)) side.party.forEach((m, index) => ok({ type: 'item', id, index }));
      ok({ type: 'chime', quality: 0.5 });
      ok({ type: 'flee' });
    }
    const of = (t) => list.filter((a) => a.type === t);
    list.moves = of('move').map((a) => a.slot);
    list.switches = of('switch').map((a) => a.index);
    list.items = [...new Set(of('item').map((a) => a.id))];
    list.chime = of('chime').length > 0;
    list.flee = of('flee').length > 0;
    list.tellings = result || state.mustSwitch || side.tellingUsed ? [] : [...side.tellings];
    list.oath = !result && side.oath && !state.mustSwitch && active(side).uid === side.oath.uid && (!side.oath.used || side.oath.turns) ? { fill: side.oath.fill, ready: !problem({ type: 'oath' }), turns: side.oath.turns, strike: side.oath.strike } : null;
    list.mustSwitch = state.mustSwitch;
    return list;
  }

  /** What a move button should show: {move, aspect, eff, min, max, acc, usable, why, legend}. Damage is in vigor. */
  function preview(slot, telling = null) {
    const s = slotOf(state.mine, slot);
    if (!s) return null;
    const e = estimate(state, state.mine, state.foe, s.id, telling), one = e.mv.cls === 's' ? 0 : hitDamage(state, state.mine, state.foe, e.mv, { telling }).dmg;
    const [lo, hi] = e.mv.effects.hits || [1, 1], why = problem({ type: 'move', slot }), n = (k) => reckoned(state.foe, e.mv, k);
    return { move: s.id, aspect: e.mv.aspect, cls: e.mv.cls, eff: e.eff, min: Math.round(one * 0.88 * n(lo)), max: Math.round(one * n(hi)), acc: Math.round(e.acc * 100), uses: s.uses, maxUses: MOVES[s.id].uses, usable: !why, why, legend: e.mv.legend };
  }

  const batch = (fn) => { events = []; fn(); const out = events; events = []; return out; };

  return {
    state,
    legal,
    preview,
    problem,
    chimeOdds: (quality = 0.6, id) => (kind === 'wild' && heldChime(id) ? chimeOdds(quality, heldChime(id)) : 0),
    mon: (side) => active(state[side]),
    start: () => batch(() => {
      if (started) return;
      started = true;
      if (foe.intro) say(foe.intro);
      if (weather && WEATHER[weather]) setWeather(weather, 99);
      sendOut(state.foe, Math.max(0, state.foe.party.findIndex((m) => m.hp > 0)));
      sendOut(state.mine, state.mine.active);
      settled();
    }),
    choose: (action) => batch(() => {
      if (result) return;
      if (!started) throw new Error('call start() before choose()');
      const why = problem(action);
      if (why) { say(why, { refused: true }); return; }
      if (state.mustSwitch) {
        state.mustSwitch = false;
        sendOut(state.mine, action.index);
        replace();
        return;
      }
      if (action.type === 'oath') { keepOath(state.mine); return; }
      const act = action.type === 'item' ? { ...action, index: action.index ?? state.mine.active } : action;
      runTurn(act, foePlan());
    }),
    get over() { return !!result; },
    get result() { return result; },
  };
}
