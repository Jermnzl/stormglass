// Battle arithmetic with no side effects: stats in play, move details, damage and estimates. Used by the engine and the AI.

import { MOVES, TELLING, OATH, DARK_MARK, avgHits } from '../data/moves.js';
import { OMENS } from '../data/omens.js';
import { TRAITS } from '../data/traits.js';
import { ITEMS } from '../data/items.js';
import { STATUS, WEATHER, DIM } from '../data/conditions.js';
import { effectiveness } from '../data/aspects.js';

/** Small seeded generator (mulberry32). */
export function makeRng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const CRIT = { steps: [0.05, 0.14, 0.3, 0.5], power: 1.5 };
export const SAME_ASPECT = 1.3;
export const STAGE_CAP = 5;
/** Ink in the eyes: the share of blows that still land. A wicker wall: the share of a blow that comes through. */
export const INK = 0.72, WALL = 0.2;
/** After a figure of eight: the share of blows aimed at the user that still land. */
export const SLIP = 0.8;
/** By spore light: the share of its misses the user still makes. */
export const SIGHT = 0.4;
export const DAMAGE_TAKEN = { story: 0.8, normal: 1, hard: 1.06 };
/** A wild omen fights for itself, not for an oath: it hits softer and gives sooner. */
export const WILD = { bite: 0.55, give: 1.15 };

/** How often the satchel may be opened in a sworn fight (never counted in the wild). Omens win battles, not purses. */
export const SATCHEL = { story: 6, normal: 4, hard: 4 };

export const active = (side) => side.party[side.active];
export const aspectsOf = (mon) => OMENS[mon.id].aspects;
export const hasTrait = (mon, id) => mon.trait === id || TRAITS[mon.trait].like === id;
export const traitN = (mon) => TRAITS[mon.trait].n;
const STEP = 0.4;
export const stageMul = (n) => (n >= 0 ? 1 + STEP * n : 1 / (1 - STEP * n));
/** The charm in effect: a lifted one stops working, a stolen one works for the thief. */
export const charmOf = (side) => {
  const id = side.vol.stolen || (side.lost.includes(active(side).uid) ? null : active(side).charm);
  return id ? { id, n: ITEMS[id]?.n || {} } : null;
};
const charmN = (side, id) => { const c = charmOf(side); return c?.id === id ? c.n : null; };
export { charmN };

/** Oathlit just now: the omen you began with, for as long as it lasts. */
export const sworn = (side) => side.oath?.turns > 0 && active(side).uid === side.oath.uid;
/** A stat as it stands this moment. floorAtZero ignores drops, capAtZero ignores rises (crits use both). */
export function statNow(side, stat, { floorAtZero = false, capAtZero = false } = {}) {
  const mon = active(side);
  let n = side.amber ? 0 : side.stages[stat] || 0; // in an amber hour nothing that was raised or lowered counts
  if (floorAtZero) n = Math.max(0, n);
  if (capAtZero) n = Math.min(0, n);
  let v = mon.stats[stat] * stageMul(n);
  const st = STATUS[mon.status];
  if (st?.[stat] && !(stat === 'pace' && charmN(side, 'kitestring'))) v *= st[stat];
  if (stat === 'pace') { const c = charmOf(side); if (c?.n.pace) v *= c.n.pace; }
  const t = side.telling;
  if (t?.mode === 'bright' && (stat === 'might' || stat === 'focus')) v *= TELLING.bright.offence;
  if (t?.mode === 'dark' && (stat === 'guard' || stat === 'ward')) v *= TELLING.dark.defence;
  if (sworn(side)) v *= stat === 'pace' ? OATH.pace : stat === 'might' || stat === 'focus' ? OATH.hit : 1;
  return Math.max(1, v);
}

/** What a move really is right now: a pending Legend Strike takes over any damaging move. foe: whoever it is aimed at, for a move that chooses its aspect by that. */
export function liveMove(side, moveId, telling = null, foe = null) {
  const mon = active(side); let base = MOVES[moveId];
  if (base.effects.parts && foe) base = { ...base, aspect: aspectsOf(mon).reduce((a, x) => (effOn(foe, x) > effOn(foe, a) ? x : a)) };
  const mode = telling || (side.telling?.strike ? side.telling.mode : null);
  if (!mode || base.cls === 's' || base.effects.charge || Object.values(OATH.strike).includes(moveId)) return { ...base, id: moveId, legend: null, ...eyes(side) };
  const aspect = aspectsOf(mon)[0], dark = mode === 'dark';
  return {
    ...MOVES.legendstrike, id: 'legendstrike', from: moveId, legend: mode, aspect, priority: base.priority,
    cls: mon.stats.might > mon.stats.focus ? 'p' : 'e', power: TELLING[mode].strike,
    effects: dark ? { status: { id: DARK_MARK[aspect], chance: 1 } } : {}, ...eyes(side),
  };
}
/** How well the user sees: ink in its eyes, somebody else's glasses on its nose, or mushrooms to see by. */
const eyes = (side) => ({ aim: side.vol.inked ? INK : 1, miss: (charmN(side, 'spareglasses')?.miss ?? 1) * (side.vol.sight ? SIGHT : 1) });

/** A great petalled mane that is already facing this aspect. It cannot turn while the petals are lined up for the noon, or closed for a dark telling. */
export const facing = (def, aspect) => hasTrait(active(def), 'twelvepetals') && def.vol.facing === aspect && !def.vol.charging && def.telling?.mode !== 'dark';
/** Effectiveness of an aspect on whatever is standing there, dark telling and turning petals included. */
export function effOn(def, aspect, dark = def.telling?.mode === 'dark') {
  const e = effectiveness(aspect, aspectsOf(active(def)));
  return dark && e > 1 ? 0.5 : facing(def, aspect) ? e * traitN(active(def)).same : e;
}

/** A mirror trait's first blow lands on the reflection. */
export const fooled = (def) => hasTrait(active(def), 'wrongone') && !def.vol.seen;
export const walled = (def, mv) => !!def.vol.wall && !def.vol.bubble && !mv.effects.pierce;
export const sealed = (def) => !!charmN(def, 'waxseal') && !def.once[`${active(def).uid}:waxseal`];
/** Return to Sender: an energy blow goes back, all of it. */
export const posted = (def, mv) => !!def.vol.post && mv.cls === 'e' && !mv.effects.pierce;
/** The share of a move's first blow that arrives: a reflection, a wall or a wax seal may take the rest, and a bubble takes all of it. */
export const firstBlow = (def, mv) => def.vol.bubble ? 0 : (fooled(def) ? traitN(active(def)).cut : 1) * (walled(def, mv) ? WALL : 1) * (sealed(def) ? ITEMS.waxseal.n.cut : 1);
/** How a peal shares its power out: all of it small, and then the great bell. */
export const peal = (n) => Array.from({ length: n }, (_, i) => (i < n - 1 ? 1 : n + 1) / (2 * n));

/** Damage of one hit before the random roll. mv comes from liveMove. */
export function hitDamage(state, att, def, mv, { crit = false, telling = null } = {}) {
  const a = active(att), d = active(def), eff = effOn(def, mv.aspect);
  if (!mv.power || eff === 0) return { dmg: 0, eff };
  const phys = mv.cls === 'p';
  const fx = mv.effects, strength = fx.borrow ? Math.max(statNow(def, 'might', { floorAtZero: crit }), statNow(def, 'focus', { floorAtZero: crit })) : null;
  let A = strength ?? statNow(att, fx.stand ? 'guard' : phys ? 'might' : 'focus', { floorAtZero: crit });
  const D = statNow(def, phys ? 'guard' : 'ward', { capAtZero: crit || fx.pierce });
  if (telling === 'bright' && !att.telling && !fx.borrow) A *= TELLING.bright.offence;
  let x = mv.power * (0.125 + 0.0125 * a.level) * (A / D);
  if (aspectsOf(a).includes(mv.aspect)) x *= SAME_ASPECT;
  x *= eff;
  if (sworn(def)) x *= OATH.takes;
  const w = WEATHER[state.weather?.id];
  if (w) x *= (w.boost[mv.aspect] || 1) * (w.cut[mv.aspect] || 1);
  if ((telling || att.telling?.mode) === 'bright' && mv.aspect === aspectsOf(a)[0]) x *= TELLING.bright.main;
  if (mv.aspect === aspectsOf(a)[0] && charmN(att, 'aspectpin')) x *= ITEMS.aspectpin.n.main;
  if (eff > 1 && charmN(def, 'hagstone')) x *= ITEMS.hagstone.n.soft;
  if (eff > 1 && charmN(att, 'burninglens')) x *= ITEMS.burninglens.n.strong;
  if (charmN(att, 'leadsinker')) x *= ITEMS.leadsinker.n.hit;
  if (eff < 1 && charmN(att, 'holedpenny')) x *= ITEMS.holedpenny.n.weak;
  if (charmN(att, 'overtimeslip')) x *= ITEMS.overtimeslip.n.hit;
  if (fx.pent) x *= 1 + fx.pent.step * Math.min(fx.pent.max, att.vol.out || 0);
  if (fx.again && att.vol.tune?.id === mv.id) x *= 1 + fx.again.step * Math.min(fx.again.max, att.vol.tune.n);
  if (fx.dark && (state.night || DIM.includes(state.weather?.id))) x *= 1 + fx.dark;
  if (fx.weight) x *= 1 + fx.weight * Math.min(1, Math.max(0, statNow(def, 'pace') / statNow(att, 'pace') - 1));
  if (fx.metal && aspectsOf(d).includes('iron')) x *= 1 + fx.metal;
  if (fx.owed) x *= 1 + fx.owed.step * Math.min(fx.owed.max, att.owed?.[a.uid] || 0);
  if (fx.mourn) x *= 1 + fx.mourn * att.party.filter((m) => m.hp <= 0).length;
  if (fx.rush) x *= 1 + fx.rush * Math.min(1, Math.max(0, statNow(att, 'pace') / statNow(def, 'pace') - 1));
  // attacker's trait
  const n = traitN(a), hpFrac = d.hp / d.stats.vigor;
  if (hasTrait(a, 'tautskin') && mv.aspect === 'storm') x *= 1 + n.boost * (att.vol.charge || 0);
  if (hasTrait(a, 'kettleshoulders') && (mv.aspect === 'storm' || mv.aspect === 'stone')) x *= 1 + n.boost * (att.vol.charge || 0);
  if (hasTrait(a, 'caughtlightning') && (mv.aspect === 'storm' || mv.aspect === 'glass')) x *= 1 + n.boost * (att.vol.charge || 0);
  if (hasTrait(a, 'bankedfire') && mv.aspect === 'ember') x *= 1 + n.step * Math.min(n.max, att.vol.out || 0);
  if (hasTrait(a, 'toomanyteeth') && hpFrac < n.at) x *= 1 + n.boost;
  if (hasTrait(a, 'allweathers') && w) x *= 1 + n.boost;
  { const c = charmN(att, 'hummingshell'); if (c && att.vol.tune?.id === (mv.from || mv.id)) x *= 1 + c.step * Math.min(c.max, att.vol.tune.n); }
  if (hasTrait(a, 'threewicks')) x *= 1 - n.soft * (att.vol.dark || 0);
  if (hasTrait(a, 'nobrakes') && !att.vol.begun) x *= 1 + n.boost;
  if (hasTrait(a, 'bellows') && (att.vol.out || 0) % 2) x *= 1 + n.boost;
  if (tuned(att, mv)) x *= 1 + n.boost;
  if (late(att, def)) x *= 1 + n.boost;
  { const c = charmN(att, 'barnacle'); if (c && a.hp < a.stats.vigor * c.at) x *= c.boost; }
  if (hasTrait(a, 'lanternheart')) x *= 1 + n.step * Math.min(n.max, att.party.filter((m) => m.hp <= 0).length);
  // defender's trait
  const k = traitN(d);
  if (hasTrait(d, 'givingcloth') && eff > 1) x *= k.cut;
  if (hasTrait(d, 'caughtlightning') && mv.aspect === 'storm') x *= k.cut;
  if (hasTrait(d, 'holdfast') && phys) x *= k.cut;
  if (snuffed(def, mv)) x *= k.cut;
  if (hasTrait(d, 'onlybones') && eff < 1) x *= k.cut;
  if (hasTrait(d, 'coatoflights') && !phys) x *= k.cut;
  if (hasTrait(d, 'slowsand') && statNow(att, 'pace') > statNow(def, 'pace')) x *= k.cut;
  if (hasTrait(d, 'fullofholes') && phys) x *= k.cut;
  if (charmN(def, 'teacosy')) x *= ITEMS.teacosy.n.soft;
  if (!phys && charmN(def, 'goodbrolly')) x *= ITEMS.goodbrolly.n.soft;
  if (charmN(def, 'mossyhat')) x *= 1 - ITEMS.mossyhat.n.step * Math.min(ITEMS.mossyhat.n.max, def.vol.out || 0);
  if (def.vol.justCame && charmN(def, 'vinehook')) x *= ITEMS.vinehook.n.soft;
  if (crit) x *= CRIT.power;
  if (def.id === 'mine') x *= DAMAGE_TAKEN[state.difficulty] * (state.kind === 'wild' ? WILD.bite : 1);
  else if (state.kind === 'wild') x *= WILD.give;
  if (state.tempo) x *= state.tempo[def.id === 'mine' ? 1 : 0];
  if (mv.halved) x *= 0.5;
  if (hasTrait(d, 'thickplinth')) x = Math.min(x, k.cap * d.stats.vigor);
  return { dmg: Math.max(1, x), eff };
}

/** Another attack than the last one: an oak full of horns likes that. */
export const tuned = (att, mv) => hasTrait(active(att), 'changeoftune') && !!att.vol.tune && att.vol.tune.id !== (mv.from || mv.id);
/** Somebody extremely polite, against somebody quicker. */
export const late = (att, def) => hasTrait(active(att), 'afteryou') && statNow(att, 'pace') < statNow(def, 'pace');
/** It puts lights out: ember and dawn. */
export const snuffed = (def, mv) => hasTrait(active(def), 'lightsout') && (mv.aspect === 'ember' || mv.aspect === 'dawn');

/** def is the side it is aimed at, if that matters. */
export function accuracy(state, mv, def = null) {
  if (mv.acc == null || (mv.id === 'skybreaker' && state.weather?.id === 'squall')) return 1;
  const w = WEATHER[state.weather?.id];
  const p = (mv.acc / 100) * (w?.blur && !w.boost[mv.aspect] ? w.blur : 1) * (def && hasTrait(active(def), 'falselight') ? traitN(active(def)).dodge : 1) * (def?.vol.slip ? SLIP : 1) * (mv.aim ?? 1);
  return (mv.miss ?? 1) < 1 ? 1 - (1 - p) * mv.miss : p;
}

export function critStep(att, mv) {
  return Math.min(CRIT.steps.length - 1, (mv.effects.crit || 0) + (charmN(att, 'coffinnail') ? ITEMS.coffinnail.n.crit : 0));
}

/** Expected damage of a move, misses, hits and crits averaged in. */
export function estimate(state, att, def, moveId, telling = null) {
  const mv = liveMove(att, moveId, telling, def);
  const acc = accuracy(state, mv, mv.target === 'foe' ? def : null);
  if (mv.cls === 's') return { avg: 0, land: 0, eff: 1, acc, mv };
  const { dmg, eff } = hitDamage(state, att, def, mv, { telling });
  const glazed = active(def).status === 'vitrify' ? CRIT.power : 1 + CRIT.steps[critStep(att, mv)] * (CRIT.power - 1);
  let land = dmg * reckoned(def, mv, avgHits(mv)) * 0.94 * glazed;
  if (hasTrait(active(att), 'secondthoughts') && mv.effects.charge === undefined) return { avg: land * (1 - (1 - acc) ** 2), land, eff, acc: 1 - (1 - acc) ** 2, mv };
  return { avg: land * acc, land, eff, acc, mv };
}
/** n blows of a move, counted in blows: the one that hits a reflection or a wall counts for less. */
export function reckoned(def, mv, n) {
  if (posted(def, mv)) return 0;
  return n - (1 - firstBlow(def, mv)) * (mv.effects.peal ? peal(mv.effects.peal)[0] : 1);
}

/** Which slots can be used: has uses left, is not locked by Hollow Name, is not a support move while the mouth is sewn shut, is not a second rubbing out or a second lot of spare parts, and is not a second wave while the first is still on its way. Whoever has signed for its last move has no other choice, as long as it can still use that one. */
export function usableSlots(side) {
  const mon = active(side); if (sworn(side)) { const all = mon.moves.map((s, i) => i).filter((i) => mon.moves[i].uses > 0 && !(side.wave && MOVES[mon.moves[i].id].effects.wave)); if (all.length) return all; }
  const list = mon.moves.map((s, i) => i).filter((i) => mon.moves[i].uses > 0 && side.vol.lock?.id !== mon.moves[i].id && !(side.vol.sewn && MOVES[mon.moves[i].id].cls === 's') && !(MOVES[mon.moves[i].id].effects.rewind && side.once[`${mon.uid}:rewind`]) && !(MOVES[mon.moves[i].id].effects.spare && side.vol.spare) && !(side.wave && MOVES[mon.moves[i].id].effects.wave));
  const signed = side.vol.only && list.filter((i) => mon.moves[i].id === side.vol.only.id);
  return signed?.length ? signed : list;
}

const GREAT = ['crownofrods', 'twelvepetals', 'threewicks', 'nobodysname', 'fastasleep', 'neverfull', 'threeshort', 'neverbeenlate', 'neverlost'];
export function statusBlocked(state, side, id) {
  const mon = active(side);
  if (mon.hp <= 0) return 'gone';
  if (sworn(side)) return 'sworn';
  if (mon.status) return 'busy';
  if (STATUS[id].immune.some((a) => aspectsOf(mon).includes(a))) return 'immune';
  if (GREAT.includes(mon.trait) && (id === 'drowse' || id === 'vitrify')) return 'immune';
  if (hasTrait(mon, 'lightsout') && id === 'scorch') return 'immune';
  if (hasTrait(mon, 'rainorshine') && ['drowse', 'vitrify', 'jolt'].includes(id)) return 'immune';
  return null;
}
