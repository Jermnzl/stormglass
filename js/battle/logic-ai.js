// How the other side thinks. Skills: 'loose' (story, most wild omens), 'steady' (normal), 'keen' (hard: looks a turn ahead).

import { MOVES } from '../data/moves.js';
import { ITEMS } from '../data/items.js';
import { STATUS, WEATHER } from '../data/conditions.js';
import { BOSSES } from '../data/foes.js';
import { active, aspectsOf, charmN, estimate, usableSlots, statNow, statusBlocked, accuracy, hasTrait } from './logic-rules.js';

const living = (side) => side.party.map((m, i) => i).filter((i) => i !== side.active && side.party[i].hp > 0);

/** The side as it would be with another omen in front. */
export function asIf(side, index) {
  return { ...side, active: index, stages: {}, vol: { out: 0 }, telling: null };
}

/** Best expected hit from one side on the other: {avg, land, slot, eff, priority}. */
export function bestHit(state, att, def) {
  let best = { avg: 0, land: 0, slot: -1, eff: 1, priority: 0 };
  for (const i of usableSlots(att)) {
    const e = estimate(state, att, def, active(att).moves[i].id);
    if (e.avg > best.avg) best = { avg: e.avg, land: e.land, slot: i, eff: e.eff, priority: e.mv.priority };
  }
  return best;
}

/** Worth of a status move, in the same rough points as "percent of the foe's vigor". */
function supportWorth(state, me, foe, mv, incoming) {
  const mon = active(me), it = active(foe), hp = mon.hp / mon.stats.vigor, fx = mv.effects;
  let v = 0;
  if (fx.heal) v += hp < 0.62 ? Math.min(fx.heal, 1 - hp) * 100 * (incoming / mon.stats.vigor < fx.heal ? 1.15 : 0.35) : 0;
  if (fx.status && !statusBlocked(state, foe, fx.status.id) && it.hp / it.stats.vigor > 0.3) v += (fx.status.id === 'drowse' ? 46 : 34) * accuracy(state, mv);
  if (fx.self) {
    const room = Object.keys(fx.self).reduce((n, s) => n + ((me.stages[s] || 0) < 2 ? fx.self[s] : 0), 0);
    const quick = fx.self.pace && statNow(me, 'pace') < statNow(foe, 'pace') ? 6 : 0;
    if (hp > 0.6) v += room * 11 + quick;
  }
  if (fx.snare) return v + ropeWorth(state, me, foe, mv);
  if (hasTrait(it, 'hearslies') && hp < 0.8) v -= 14; // it will be hit harder for this
  if (mv.target === 'foe' && fx.foe && !hasTrait(it, 'holdfast')) v += Object.keys(fx.foe).every((s) => (foe.stages[s] || 0) > -1) ? (fx.lock ? 14 : 24) : 0;
  if (fx.hazard && !foe.hazard && living(foe).length > 1) v += 26;
  if (fx.weather && state.weather?.id !== fx.weather && aspectsOf(mon).some((a) => WEATHER[fx.weather].boost[a])) v += 16;
  if (fx.lock && foe.vol.last && !foe.vol.lock && MOVES[foe.vol.last].cls !== 's') v += 20;
  if (fx.bench) v += 14 * fx.bench * 6 * living(me).filter((i) => me.party[i].hp < me.party[i].stats.vigor * 0.9).length / 3;
  if (fx.rewind) { const gain = ((me.vol.past?.at(-1) ?? mon.hp) - mon.hp) / mon.stats.vigor; v += gain > 0.25 ? gain * 110 : 0; }
  if (fx.yawn) v += foe.vol.yawn || statusBlocked(state, foe, 'drowse') || it.hp / it.stats.vigor < 0.4 ? 0 : living(foe).length && foe.id === 'mine' ? 26 : 36;
  if (fx.sew) v = foe.vol.sewn ? 0 : v * 0.7 + 7 * it.moves.filter((s) => MOVES[s.id].cls === 's').length;
  if (fx.wall && !me.vol.wall) v += Math.min(0.5, incoming / mon.stats.vigor) * 60;
  if (fx.slip && !me.vol.slip) v += 8;
  if (fx.bubble) v += me.vol.wrapped || me.vol.bubble ? 0 : foe.vol.charging ? 90 : 6 + Math.min(0.5, incoming / mon.stats.vigor) * 50;
  if (fx.warm && !me.warm) v += hp < 0.85 ? 24 : 8;
  if (fx.lend && living(me).length) v += 9 * Object.values(me.stages).reduce((n, x) => n + Math.max(0, x), 0) * (hp < 0.6 ? 1.3 : 0.6);
  if (fx.loan) v += hasTrait(it, 'holdfast') ? 0 : 20 * Object.values(foe.stages).reduce((n, x) => n + Math.max(0, x), 0);
  if (fx.lead && !me.vol.lead) v += statNow(me, 'pace') < statNow(foe, 'pace') ? 14 : 3;
  if (fx.post && !me.vol.post && !me.vol.sent) { const b = bestHit(state, foe, me); if (b.slot >= 0 && MOVES[it.moves[b.slot].id].cls === 'e') v += 8 + Math.min(0.5, incoming / mon.stats.vigor) * 60; }
  if (fx.sight && !me.vol.sight) v += 6;
  if (fx.amber && !state.amber) { const sum = (s) => Object.values(s.stages).reduce((n, x) => n + x, 0), sore = (m) => (STATUS[m.status]?.tick ? 10 : 0); v += Math.max(-20, 11 * (sum(foe) - sum(me)) + sore(mon) - sore(it)); }
  if (fx.shield) v += me.vol.shielded ? 0 : foe.vol.charging ? 90 : 9;
  if (fx.veil && !me.vol.veil) v += 8;
  return v;
}

/** String is worth tying when it lets you go first, when a dive is waiting for it, or when whoever is caught in it would sooner leave. */
function ropeWorth(state, me, foe, mv) {
  const it = active(foe), mon = active(me); if (charmN(foe, 'kitestring') || foe.vol.snare || it.hp / it.stats.vigor < 0.45) return 0;
  const mine = statNow(me, 'pace'), theirs = statNow(foe, 'pace'), slowed = hasTrait(it, 'holdfast') || (foe.stages.pace || 0) <= -2 ? theirs : theirs / 1.8;
  let v = 6 + (theirs >= mine && slowed < mine ? 14 : 0);
  const dive = mon.moves.find((s) => s.uses > 0 && MOVES[s.id].effects.rush);
  if (dive) { const k = (p) => 1 + MOVES[dive.id].effects.rush * Math.min(1, Math.max(0, mine / p - 1)), hit = estimate(state, me, foe, dive.id).avg; if (hit > 0) v += (hit * (k(slowed) / k(theirs) - 1) * Math.min(3, it.hp / hit)) / it.stats.vigor * 100; }
  if (living(foe).length && bestHit(state, me, foe).eff > 1) v += 14;
  if (mv.effects.weather && state.weather?.id !== mv.effects.weather && aspectsOf(mon).some((a) => WEATHER[mv.effects.weather].boost[a])) v += 14;
  return v * accuracy(state, mv, foe);
}

function moveScore(state, me, foe, slot, keen, incoming, telling = null) {
  const mon = active(me), it = active(foe), e = estimate(state, me, foe, mon.moves[slot].id, telling), mv = e.mv;
  if (mv.cls === 's') {
    let v = supportWorth(state, me, foe, mv, incoming.avg);
    if (keen && incoming.land >= mon.hp && !mv.effects.shield) v *= 0.25;
    return v;
  }
  if (e.eff === 0) return -5;
  const fx = mv.effects, late = !!fx.wave, kills = !late && e.land * 0.93 >= it.hp;
  let v = Math.min(e.avg, it.hp) / it.stats.vigor * 100;
  if (kills) v += 45 * e.acc;
  // a wave is a promise: worth most while there is still a fight for it to arrive in, or as a last word from somebody about to fall
  if (late) v *= it.hp / it.stats.vigor < 0.3 * fx.wave && !living(foe).length ? 0.35 : incoming.land >= mon.hp ? 1.2 : fx.wave > 1 ? 0.8 : 0.96;
  if (fx.weather && state.weather?.id !== fx.weather && !kills) v += 7;
  if (fx.status && !kills && !statusBlocked(state, foe, fx.status.id)) v += 16 * fx.status.chance;
  if (fx.snuff && foe.telling) v += 22;
  if (fx.snare && !kills && !foe.vol.snare && living(foe).length) v += 7;
  if (fx.settles) v += 5 * Object.values(foe.stages).reduce((n, x) => n + x, 0) - 5 * Object.values(me.stages).reduce((n, x) => n + x, 0);
  if (fx.plainly && !kills) v += 9 * Object.values(foe.stages).reduce((n, x) => n + Math.max(0, x), 0);
  if (fx.hazard && !foe.hazard && living(foe).length > 1) v += 10;
  if (fx.blot && !kills && !foe.vol.inked) v += 9;
  if (foe.vol.bubble) v += 8; // somebody has to burst it
  if ((fx.shut || fx.sign && !foe.vol.signed) && !kills && foe.vol.last) v += 6;
  if (fx.push && !kills) v += 9 * Math.max(0, ...Object.values(foe.stages));
  if (fx.lead && !kills && statNow(me, 'pace') < statNow(foe, 'pace')) v += 7;
  if (fx.cling && !me.vol.clung && !kills && incoming.land >= mon.hp) v += 30;
  if (fx.pat) v += Math.min(1 - mon.hp / mon.stats.vigor, fx.pat) * 40;
  if (fx.party) v += Math.min(1 - mon.hp / mon.stats.vigor, 0.2) * 40;
  if (fx.drain) v += Math.min(1 - mon.hp / mon.stats.vigor, 0.2) * 40;
  if (keen) {
    const first = mv.priority > incoming.priority || (mv.priority === incoming.priority && statNow(me, 'pace') > statNow(foe, 'pace'));
    if (kills && first) v += 25;
    else if (!first && incoming.land * 0.93 >= mon.hp) v *= 0.4;
  }
  return v;
}

/** Which omen to send when one has fallen (or to swap to). Weighs what it deals against what it takes. */
export function pickNext(state, me, foe, rng, skill) {
  const bench = living(me);
  if (!bench.length) return -1;
  if (skill === 'loose') return bench[0];
  let best = bench[0], top = -Infinity;
  for (const i of bench) {
    const as = asIf(me, i), out = bestHit(state, as, foe), inn = bestHit(state, foe, as);
    let v = Math.min(1, out.avg / active(foe).hp) * 100 - Math.min(1, inn.avg / me.party[i].hp) * 70;
    if (me.party[i].ace && bench.length > 1) v -= 1000;
    if (v > top) { top = v; best = i; }
  }
  return best;
}

function wantsTelling(state, me, foe, slot, skill, incoming, rng) {
  if (me.tellingUsed || !me.tellings.length || active(me).hp <= 0) return null;
  const mon = active(me), mode = me.tellings[0], id = mon.moves[slot].id, last = living(me).length === 0;
  const hp = mon.hp / mon.stats.vigor, isHit = MOVES[id].cls !== 's';
  if (skill === 'loose') return last && isHit && rng() < 0.35 ? mode : null;
  if (!last && !mon.ace) return null;
  if (skill === 'steady') return isHit && hp > 0.3 && rng() < 0.6 ? mode : null;
  // keen: when it turns this hit into a knock-out, or when there is a proper stretch of the fight left to use it on
  const plain = estimate(state, me, foe, id), told = estimate(state, me, foe, id, mode), it = active(foe);
  if (isHit && plain.land * 0.93 < it.hp && told.land * 0.93 >= it.hp && living(foe).length) return mode;
  return isHit && hp > 0.45 && incoming.land < mon.hp && it.hp / it.stats.vigor > 0.5 ? mode : null;
}

/** Pick an action for `me` against `foe`. */
export function think(state, me, foe, skill, rng) {
  const mon = active(me), slots = usableSlots(me), keen = skill === 'keen';
  if (!slots.length) return { type: 'move', slot: 0 };
  const incoming = bestHit(state, foe, me);

  if (skill !== 'loose' && me.id === 'foe') {
    const heal = Object.keys(me.bag).find((k) => me.bag[k] > 0 && ITEMS[k]?.kind === 'heal');
    const hp = mon.hp / mon.stats.vigor;
    const mends = heal ? Math.min(ITEMS[heal].heal, mon.stats.vigor - mon.hp) : 0;
    if (heal && hp < (keen ? 0.45 : 0.32) && (!keen || mends > incoming.avg * 1.1) && rng() < (keen ? 0.95 : 0.6)) return { type: 'item', id: heal, index: me.active };
  }

  const scored = slots.map((slot) => ({ slot, v: moveScore(state, me, foe, slot, keen, incoming) }));
  let pick;
  if (skill === 'loose') {
    // mostly instinct: any move will do, though it leans towards ones that work
    const weights = scored.map((s) => 14 + Math.max(0, Math.min(60, s.v)));
    let r = rng() * weights.reduce((a, x) => a + x, 0), i = 0;
    while (i < weights.length - 1 && (r -= weights[i]) > 0) i++;
    pick = scored[i];
  } else {
    const jitter = keen ? 0.05 : 0.32;
    for (const s of scored) s.v *= 1 - jitter / 2 + rng() * jitter;
    pick = scored.reduce((a, s) => (s.v > a.v ? s : a));
  }

  if (keen && state.kind !== 'wild' && !me.vol.justCame && !me.vol.snare && !me.telling) {
    const bench = living(me).filter((i) => !me.party[i].ace);
    const losing = incoming.avg / mon.hp > 0.55 && pick.v < 45;
    if (bench.length && (losing || pick.v < 12)) {
      let best = -1, top = pick.v - Math.min(1, incoming.avg / mon.hp) * 45 + 28;
      for (const i of bench) {
        const as = asIf(me, i), out = bestHit(state, as, foe), inn = bestHit(state, foe, as);
        const v = Math.min(1, out.avg / active(foe).hp) * 90 - (inn.avg / me.party[i].hp) * 75;
        if (v > top && inn.avg < me.party[i].hp * 0.5) { top = v; best = i; }
      }
      if (best >= 0) return { type: 'switch', index: best };
    }
  }
  const action = { type: 'move', slot: pick.slot };
  const mode = wantsTelling(state, me, foe, pick.slot, skill, incoming, rng);
  if (mode) action.telling = mode;
  return action;
}

/** How a great one fights. Predictable on purpose: a player who watches can plan round the charge. */
export function thinkBoss(state, me, foe, skill, rng) {
  const mon = active(me), slots = usableSlots(me), b = me.boss;
  const big = BOSSES[mon.id], fall = mon.moves.findIndex((x) => x.id === big.signature);
  if (b.phase === 2 && !me.tellingUsed && me.tellings.length && b.sincePhase >= 1) {
    const slot = pickHit(state, me, foe, slots, skill, rng);
    return { type: 'move', slot, telling: me.tellings[0] };
  }
  const every = big.every[b.phase - 1];
  if (fall >= 0 && slots.includes(fall) && !me.telling && b.sinceFall >= every - 1) return { type: 'move', slot: fall };
  return { type: 'move', slot: pickHit(state, me, foe, slots, skill, rng) };
}
function pickHit(state, me, foe, slots, skill, rng) {
  const jitter = { loose: 1.2, steady: 0.5, keen: 0.15 }[skill];
  const none = { avg: 0, land: 0, priority: 0 };
  const list = slots.filter((s) => !MOVES[active(me).moves[s].id].effects.charge);
  if (!list.length) return slots[0] ?? 0;
  return list.map((slot) => ({ slot, v: moveScore(state, me, foe, slot, false, none) * (1 - jitter / 2 + rng() * jitter) })).reduce((a, s) => (s.v > a.v ? s : a)).slot;
}
