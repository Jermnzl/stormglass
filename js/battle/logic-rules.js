// Battle arithmetic with no side effects: stats in play, move details, damage and estimates. Used by the engine and the AI.

import { MOVES, TELLING, DARK_MARK, avgHits } from '../data/moves.js';
import { OMENS } from '../data/omens.js';
import { TRAITS } from '../data/traits.js';
import { ITEMS } from '../data/items.js';
import { STATUS, WEATHER } from '../data/conditions.js';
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
export const DAMAGE_TAKEN = { story: 0.8, normal: 1, hard: 1.06 };
/** A wild omen fights for itself, not for an oath: it hits softer and gives sooner. */
export const WILD = { bite: 0.55, give: 1.15 };

/** How often the satchel may be opened in a sworn fight (never counted in the wild). Omens win battles, not purses. */
export const SATCHEL = { story: 6, normal: 4, hard: 4 };

export const active = (side) => side.party[side.active];
export const aspectsOf = (mon) => OMENS[mon.id].aspects;
export const hasTrait = (mon, id) => mon.trait === id;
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

/** A stat as it stands this moment. floorAtZero ignores drops, capAtZero ignores rises (crits use both). */
export function statNow(side, stat, { floorAtZero = false, capAtZero = false } = {}) {
  const mon = active(side);
  let n = side.stages[stat] || 0;
  if (floorAtZero) n = Math.max(0, n);
  if (capAtZero) n = Math.min(0, n);
  let v = mon.stats[stat] * stageMul(n);
  const st = STATUS[mon.status];
  if (st?.[stat] && !(stat === 'pace' && charmN(side, 'kitestring'))) v *= st[stat];
  if (stat === 'pace') { const c = charmOf(side); if (c?.n.pace) v *= c.n.pace; }
  const t = side.telling;
  if (t?.mode === 'bright' && (stat === 'might' || stat === 'focus')) v *= TELLING.bright.offence;
  if (t?.mode === 'dark' && (stat === 'guard' || stat === 'ward')) v *= TELLING.dark.defence;
  return Math.max(1, v);
}

/** What a move really is right now: a pending Legend Strike takes over any damaging move. */
export function liveMove(side, moveId, telling = null) {
  const base = MOVES[moveId], mon = active(side);
  const mode = telling || (side.telling?.strike ? side.telling.mode : null);
  if (!mode || base.cls === 's' || base.effects.charge) return { ...base, id: moveId, legend: null };
  const aspect = aspectsOf(mon)[0], dark = mode === 'dark';
  return {
    ...MOVES.legendstrike, id: 'legendstrike', from: moveId, legend: mode, aspect, priority: base.priority,
    cls: mon.stats.might > mon.stats.focus ? 'p' : 'e', power: TELLING[mode].strike,
    effects: dark ? { status: { id: DARK_MARK[aspect], chance: 1 } } : {},
  };
}

/** A great petalled mane that is already facing this aspect. It cannot turn while the petals are lined up for the noon, or closed for a dark telling. */
export const facing = (def, aspect) => hasTrait(active(def), 'twelvepetals') && def.vol.facing === aspect && !def.vol.charging && def.telling?.mode !== 'dark';
/** Effectiveness of an aspect on whatever is standing there, dark telling and turning petals included. */
export function effOn(def, aspect, dark = def.telling?.mode === 'dark') {
  const e = effectiveness(aspect, aspectsOf(active(def)));
  return dark && e > 1 ? 0.5 : facing(def, aspect) ? e * traitN(active(def)).same : e;
}

/** A mirror trait's first blow lands on the reflection. */
export const fooled = (def) => hasTrait(active(def), 'wrongone') && !def.vol.seen;
/** How a peal shares its power out: all of it small, and then the great bell. */
export const peal = (n) => Array.from({ length: n }, (_, i) => (i < n - 1 ? 1 : n + 1) / (2 * n));

/** Damage of one hit before the random roll. mv comes from liveMove. */
export function hitDamage(state, att, def, mv, { crit = false, telling = null } = {}) {
  const a = active(att), d = active(def), eff = effOn(def, mv.aspect);
  if (!mv.power || eff === 0) return { dmg: 0, eff };
  const phys = mv.cls === 'p';
  const fx = mv.effects, strength = fx.borrow ? Math.max(statNow(def, 'might', { floorAtZero: crit }), statNow(def, 'focus', { floorAtZero: crit })) : null;
  let A = strength ?? statNow(att, phys ? 'might' : 'focus', { floorAtZero: crit });
  const D = statNow(def, phys ? 'guard' : 'ward', { capAtZero: crit || fx.pierce });
  if (telling === 'bright' && !att.telling && !fx.borrow) A *= TELLING.bright.offence;
  let x = mv.power * (0.125 + 0.0125 * a.level) * (A / D);
  if (aspectsOf(a).includes(mv.aspect)) x *= SAME_ASPECT;
  x *= eff;
  const w = WEATHER[state.weather?.id];
  if (w) x *= (w.boost[mv.aspect] || 1) * (w.cut[mv.aspect] || 1);
  if ((telling || att.telling?.mode) === 'bright' && mv.aspect === aspectsOf(a)[0]) x *= TELLING.bright.main;
  if (mv.aspect === aspectsOf(a)[0] && charmN(att, 'aspectpin')) x *= ITEMS.aspectpin.n.main;
  if (eff > 1 && charmN(def, 'hagstone')) x *= ITEMS.hagstone.n.soft;
  if (eff > 1 && charmN(att, 'burninglens')) x *= ITEMS.burninglens.n.strong;
  if (charmN(att, 'leadsinker')) x *= ITEMS.leadsinker.n.hit;
  if (fx.rush) x *= 1 + fx.rush * Math.min(1, Math.max(0, statNow(att, 'pace') / statNow(def, 'pace') - 1));
  // attacker's trait
  const n = traitN(a), hpFrac = d.hp / d.stats.vigor;
  if (hasTrait(a, 'tautskin') && mv.aspect === 'storm') x *= 1 + n.boost * (att.vol.charge || 0);
  if (hasTrait(a, 'kettleshoulders') && (mv.aspect === 'storm' || mv.aspect === 'stone')) x *= 1 + n.boost * (att.vol.charge || 0);
  if (hasTrait(a, 'caughtlightning') && (mv.aspect === 'storm' || mv.aspect === 'glass')) x *= 1 + n.boost * (att.vol.charge || 0);
  if (hasTrait(a, 'bankedfire') && mv.aspect === 'ember') x *= 1 + n.step * Math.min(n.max, att.vol.out || 0);
  if (hasTrait(a, 'toomanyteeth') && hpFrac < n.at) x *= 1 + n.boost;
  // defender's trait
  const k = traitN(d);
  if (hasTrait(d, 'givingcloth') && eff > 1) x *= k.cut;
  if (hasTrait(d, 'caughtlightning') && mv.aspect === 'storm') x *= k.cut;
  if (hasTrait(d, 'holdfast') && phys) x *= k.cut;
  if (hasTrait(d, 'slowsand') && statNow(att, 'pace') > statNow(def, 'pace')) x *= k.cut;
  if (crit) x *= CRIT.power;
  if (def.id === 'mine') x *= DAMAGE_TAKEN[state.difficulty] * (state.kind === 'wild' ? WILD.bite : 1);
  else if (state.kind === 'wild') x *= WILD.give;
  if (state.tempo) x *= state.tempo[def.id === 'mine' ? 1 : 0];
  if (mv.halved) x *= 0.5;
  return { dmg: Math.max(1, x), eff };
}

/** def is the side it is aimed at, if that matters. */
export function accuracy(state, mv, def = null) {
  if (mv.acc == null || (mv.id === 'skybreaker' && state.weather?.id === 'squall')) return 1;
  const w = WEATHER[state.weather?.id];
  return (mv.acc / 100) * (w?.blur && !w.boost[mv.aspect] ? w.blur : 1) * (def && hasTrait(active(def), 'falselight') ? traitN(active(def)).dodge : 1);
}

export function critStep(att, mv) {
  return Math.min(CRIT.steps.length - 1, (mv.effects.crit || 0) + (charmN(att, 'coffinnail') ? ITEMS.coffinnail.n.crit : 0));
}

/** Expected damage of a move, misses, hits and crits averaged in. */
export function estimate(state, att, def, moveId, telling = null) {
  const mv = liveMove(att, moveId, telling);
  const acc = accuracy(state, mv, mv.target === 'foe' ? def : null);
  if (mv.cls === 's') return { avg: 0, land: 0, eff: 1, acc, mv };
  const { dmg, eff } = hitDamage(state, att, def, mv, { telling });
  const sealed = active(def).status === 'vitrify' ? CRIT.power : 1 + CRIT.steps[critStep(att, mv)] * (CRIT.power - 1);
  const land = dmg * reckoned(def, mv, avgHits(mv)) * 0.94 * sealed;
  return { avg: land * acc, land, eff, acc, mv };
}
/** n blows of a move, counted in blows: the one that hits a reflection counts for less. */
export function reckoned(def, mv, n) {
  return fooled(def) ? n - (1 - traitN(active(def)).cut) * (mv.effects.peal ? peal(mv.effects.peal)[0] : 1) : n;
}

/** Which slots can be used: has uses left, is not locked by Hollow Name, and is not a second wave while the first is still on its way. */
export function usableSlots(side) {
  const mon = active(side);
  return mon.moves.map((s, i) => i).filter((i) => mon.moves[i].uses > 0 && side.vol.lock?.id !== mon.moves[i].id && !(side.wave && MOVES[mon.moves[i].id].effects.wave));
}

export function statusBlocked(state, side, id) {
  const mon = active(side);
  if (mon.hp <= 0) return 'gone';
  if (mon.status) return 'busy';
  if (STATUS[id].immune.some((a) => aspectsOf(mon).includes(a))) return 'immune';
  if ((hasTrait(mon, 'crownofrods') || hasTrait(mon, 'twelvepetals')) && (id === 'drowse' || id === 'vitrify')) return 'immune';
  return null;
}
