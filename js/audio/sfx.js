// Sound effects: id -> (k) => void. k has the clock (t), the pitch factor (p), which one of a row it is (n) and short helpers already routed to the output.
import { hz } from './synth.js';
import { CRIES } from './cries.js';
import { GOAT } from './loops.js';
import { SFX3, GAIN3, ALIAS3 } from './tapersea.js';
import { SFX4, GAIN4, ALIAS4 } from './eye.js';
import { SFX5, GAIN5, ALIAS5 } from './rime.js';
import { SFX6, GAIN6, ALIAS6 } from './everleaf.js';
import { SFX7, GAIN7, ALIAS7 } from './downwater.js';
import { SFX8, GAIN8, ALIAS8 } from './mint.js';
import { SFX9, GAIN9, ALIAS9 } from './applause.js';
import { rnd as R } from './synth.js';
/** The rungs hoops and gates climb: E, and the notes of the tune you are riding to. */
const LADDER = [71, 73, 76, 78, 80, 83, 85, 88, 90, 92];
/** Helper pack bound to one output node, start time and pitch factor. */
export function pack(e, o, t, p = 1, n = 0) {
  const st = 12 * Math.log2(p), k = {
    e, o, t, p, n, end: 0, // end: when the last voice asked for so far will have died away
    till(s) { if (s > k.end) k.end = s; },
    tone: (d, q) => { k.till(d + (q.dur ?? 0.3)); return e.tone(o, t + d, { ...q, f: q.f && q.f * p, f2: q.f2 && q.f2 * p, pts: q.pts && q.pts.map(([x, y]) => [x, y * p]) }); },
    noise: (d, q) => { k.till(d + (q.dur ?? 0.3)); return e.noise(o, t + d, { ...q, f: (q.f || 1000) * p, f2: q.f2 && q.f2 * p, f3: q.f3 && q.f3 * p }); },
    bell: (d, m, v = 1, kind = 'brass') => { const len = kind === 'glass' ? 2.4 : kind === 'wax' ? 0.9 : 3.2; k.till(d + len * 1.1); return e.bell(o, t + d, m + st, v, { kind, len }); },
    pluck: (d, m, v = 1, b = 0.6) => { k.till(d + 2.4); return e.pluck(o, t + d, m + st, v, { bright: b }); },
    hammer: (d, m, v = 1) => { k.till(d + 1.8); return e.hammer(o, t + d, m + st, v); },
    plank: (d, m, v = 1) => { k.till(d + 1.1); return e.plank(o, t + d, m + st, v); },
    goat: (d, m, v, cut = 6000) => { const c = e.ctx, l = c.createBiquadFilter(); l.type = 'lowpass'; l.frequency.value = cut; l.connect(o); k.till(d + 1.6); e.shot(e.buf(...GOAT), l, t + d, { rate: Math.pow(2, (m + st - 74) / 12), vol: v }); },
    drum: (d, c, v = 1, r = 1) => { k.till(d + (c === 'C' ? 1.6 : c === 'V' ? 2.7 : 0.95) / (r * p)); return e.drum(o, t + d, c, v, r * p); },
    crackle: (d, n, span, v = 0.2, f0 = 1800, f1 = 6000) => { k.till(d + span + 0.03); for (let i = 0; i < n; i++) e.noise(o, t + d + R(0, span), { dur: R(0.04, 0.1), vol: v * R(0.3, 0.75), f: R(f0, f1) * 0.7 * p, q: 1.6, a: 0.012 }); /* rounded: a dry tick of a hundredth of a second sounds like a broken loudspeaker on a phone */ },
    shatter: (d, n, span, v = 0.2, f0 = 2200, f1 = 7000) => { k.till(d + span + 0.3); for (let i = 0; i < n; i++) { const q = Math.pow(Math.random(), 1.6) * span; e.tone(o, t + d + q, { f: R(f0, f1) * p, dur: R(0.06, 0.3), vol: v * R(0.3, 1) * (1 - q / span * 0.6), a: 0.001 }); } },
  };
  return k;
}

export const SFX = {
  // ---- interface: small wooden and brass things on a harbour desk
  tap: (k) => { k.drum(0, 'R', 0.4, 1.5); k.pluck(0, 81, 0.28, 0.4); },
  back: (k) => { k.drum(0, 'R', 0.35, 1.1); k.pluck(0, 74, 0.26, 0.4); k.pluck(0.055, 69, 0.24, 0.4); },
  open: (k) => { k.noise(0, { dur: 0.2, f: 900, f2: 3400, vol: 0.07, q: 0.8, a: 0.05 }); [69, 74, 81].forEach((m, i) => k.pluck(0.03 + i * 0.045, m, 0.3, 0.5)); },
  close: (k) => { k.noise(0, { dur: 0.16, f: 2800, f2: 800, vol: 0.07, q: 0.8, a: 0.02 }); [76, 69].forEach((m, i) => k.pluck(0.02 + i * 0.05, m, 0.28, 0.4)); k.drum(0.12, 'R', 0.25, 0.8); },
  ui_move: (k) => { k.drum(0, 'R', 0.22, 1.8); k.pluck(0, 86, 0.14, 0.4); },
  ui_ok: (k) => { k.drum(0, 'R', 0.35, 1.3); k.pluck(0, 74, 0.3, 0.6); k.pluck(0.05, 81, 0.3, 0.6); },
  ui_tick: (k) => k.drum(0, 'R', 0.3, 2),
  save: (k) => { for (let i = 0; i < 5; i++) k.noise(i * 0.07, { dur: 0.06, f: R(2600, 3800), vol: 0.1, q: 2.2, a: 0.012 }); k.drum(0.42, 'S', 0.35, 1.1); k.bell(0.44, 81, 0.25, 'glass'); },
  voice: (k) => { k.tone(0, { f: R(205, 235), f2: R(180, 200), dur: 0.075, type: 'triangle', vol: 0.3, a: 0.008 }); k.tone(0, { f: R(620, 760), dur: 0.05, vol: 0.05, a: 0.006 }); },
  strike: (k) => { k.noise(0, { dur: 0.22, f: 1500, f2: 4200, vol: 0.24, q: 1.8, a: 0.015, trem: [52, 0.7] }); k.tone(0.17, { f: 118, f2: 44, dur: 0.24, vol: 0.5 }); k.bell(0.18, 57, 0.3); },
  coin: (k) => { k.bell(0, 93, 0.3); k.bell(0.07, 98, 0.26); k.shatter(0.02, 5, 0.18, 0.05, 3400, 6000); },
  text: (k) => k.tone(0, { f: R(300, 330), f2: 260, dur: 0.045, type: 'triangle', vol: 0.09 }),
  error: (k) => { k.drum(0, 'R', 0.5, 0.7); k.pluck(0, 57, 0.4, 0.3); k.pluck(0.09, 56, 0.4, 0.3); },
  salt: (k) => { k.shatter(0, 7, 0.22, 0.05, 3200, 6200); k.noise(0, { dur: 0.2, type: 'highpass', f: 5200, vol: 0.05, trem: [38, 0.9] }); },
  // ---- things about the isle
  knock: (k) => [0, 0.17, 0.32].forEach((d, i) => { k.tone(d, { f: 165 + i * 12, f2: 92, dur: 0.13, vol: 0.4 }); k.drum(d, 'R', 0.4, 0.6); }),
  gate: (k) => { for (let i = 0; i < 9; i++) k.drum(i * 0.075, 'A', R(0.1, 0.2), R(1.3, 1.9)); k.tone(0.05, { pts: [[0, 118], [0.35, 172], [0.8, 96]], dur: 0.85, type: 'sawtooth', lp: 1000, vol: 0.14, trem: [27, 0.9, 'square'] }); k.drum(0.86, 'K', 0.9, 1.1); k.drum(0.86, 'S', 0.7, 0.6); },
  lever: (k) => { k.drum(0, 'A', 0.35, 1.25); k.tone(0.06, { pts: [[0, 210], [0.3, 140]], dur: 0.36, type: 'sawtooth', lp: 1100, vol: 0.13, trem: [34, 0.9, 'square'] }); k.drum(0.42, 'A', 0.6, 0.6); k.drum(0.42, 'K', 0.8, 1.2); },
  stone: (k) => { k.noise(0, { dur: 0.7, type: 'lowpass', f: 300, f2: 620, vol: 0.5, a: 0.15, trem: [21, 0.7] }); k.tone(0, { f: 98, f2: 92, dur: 1.3, vol: 0.14, a: 0.3 }); [62, 65, 69].forEach((m, i) => k.bell(0.35 + i * 0.16, m, 0.32)); },
  bell: (k) => { k.bell(0, 67, 0.85); k.bell(0, 55, 0.5); k.drum(0, 'A', 0.1, 1.2); },
  bells: (k) => { [[0, 50], [0.42, 57], [0.8, 53], [1.24, 62], [1.6, 50]].forEach(([d, m]) => { k.bell(d, m, 0.7); k.bell(d, m - 12, 0.35); }); },
  wave: (k) => { k.noise(0, { dur: 2, type: 'lowpass', f: 180, f2: 1900, f3: 260, vol: 0.75, a: 0.75 }); k.noise(0.7, { dur: 1.5, type: 'highpass', f: 2600, vol: 0.1, a: 0.3 }); k.tone(0.55, { f: 72, f2: 34, dur: 0.9, vol: 0.4, a: 0.12 }); },
  halcyr: (k) => { [0, 0.55, 1.05].forEach((d, i) => { k.noise(d, { dur: 0.5, type: 'lowpass', f: 220, f2: 1100, f3: 160, vol: 0.7 + i * 0.12, a: 0.16 }); k.tone(d + 0.08, { f: 88, f2: 38, dur: 0.36, vol: 0.4, a: 0.05 }); }); k.shatter(0.2, 18, 1.5, 0.06); k.noise(0, { dur: 1.9, f: 900, f2: 3600, vol: 0.1, q: 4, a: 1.2 }); },
  // ---- the body in the world
  hoof: (k) => { k.tone(0, { f: R(92, 112), f2: 46, dur: 0.12, vol: 0.34, a: 0.004 }); k.noise(0, { dur: 0.09, type: 'lowpass', f: R(420, 560), f2: 200, vol: 0.26, a: 0.006 }); k.noise(0.02, { dur: 0.1, f: R(900, 1300), f2: 500, vol: 0.06, q: 0.7, a: 0.014 }); },
  hoof_land: (k) => { k.tone(0, { f: 98, f2: 36, dur: 0.26, vol: 0.55, a: 0.004 }); k.noise(0, { dur: 0.22, type: 'lowpass', f: 520, f2: 160, vol: 0.4, a: 0.008 }); k.tone(0.09, { f: 88, f2: 40, dur: 0.16, vol: 0.28, a: 0.004 }); },
  step_sand: (k) => { k.noise(0, { dur: 0.13, f: R(700, 900), f2: 380, vol: 0.17, q: 0.6, a: 0.012 }); k.noise(0.03, { dur: 0.09, type: 'highpass', f: 3600, vol: 0.03, a: 0.02 }); },
  step_wood: (k) => { k.noise(0, { dur: 0.11 * R(0.9, 1.12), type: 'lowpass', f: R(840, 1060), f2: 300, vol: R(0.37, 0.45), a: 0.01, q: 0.5 }); k.tone(0, { f: R(117, 131), f2: 80, dur: 0.08, vol: 0.12, a: 0.006 }); k.noise(0.004, { dur: 0.085, f: R(360, 420), q: 2.5, vol: 0.3, a: 0.01 }); },   // soft soles, his choice: no drumstick's tick, nothing that rings
  step_grass: (k) => { k.noise(0, { dur: 0.12, f: R(2200, 3000), f2: 1500, vol: 0.09, q: 0.7, a: 0.015, trem: [46, 0.7] }); k.tone(0, { f: 92, f2: 60, dur: 0.07, vol: 0.12 }); },
  step_stone: (k) => { k.noise(0, { dur: 0.085 * R(0.9, 1.12), type: 'lowpass', f: R(1320, 1680), f2: 420, vol: R(0.264, 0.324), a: 0.007, q: 0.5 }); k.tone(0, { f: R(118, 132), f2: 80, dur: 0.055, vol: 0.08, a: 0.006 }); k.noise(0.02, { dur: 0.06, f: R(1980, 2620), f2: 1700, vol: R(0.035, 0.055), a: 0.014, q: 0.6 }); },
  step_water: (k) => { k.noise(0, { dur: 0.2, f: 900, f2: 500, vol: 0.14, q: 0.8, a: 0.02 }); k.tone(0.03, { f: R(420, 520), f2: 900, dur: 0.07, vol: 0.06 }); },
  jump: (k) => { k.noise(0, { dur: 0.2, f: 500, f2: 1700, vol: 0.12, q: 0.9, a: 0.02 }); k.tone(0, { f: 190, f2: 380, dur: 0.14, vol: 0.12, type: 'triangle' }); },
  land: (k) => { k.tone(0, { f: 130, f2: 52, dur: 0.16, vol: 0.42 }); k.noise(0, { dur: 0.14, f: 620, f2: 260, vol: 0.2, q: 0.6 }); },
  glide: (k) => { k.noise(0, { dur: 0.16, type: 'lowpass', f: 700, f2: 240, vol: 0.5, a: 0.006 }); k.noise(0.05, { dur: 0.7, f: 420, f2: 1500, f3: 700, vol: 0.16, q: 1.1, a: 0.12 }); k.tone(0, { f: 105, f2: 60, dur: 0.18, vol: 0.3 }); },
  shard: (k) => { [86, 93, 98, 105].forEach((m, i) => k.bell(i * 0.06, m - 5, 0.42 - i * 0.05, 'glass')); k.shatter(0.02, 6, 0.35, 0.035, 4200, 7800); },
  chest: (k) => { k.tone(0, { pts: [[0, 190], [0.18, 260], [0.3, 170]], dur: 0.36, type: 'sawtooth', lp: 900, vol: 0.1, trem: [31, 0.8, 'square'] }); k.drum(0.34, 'S', 0.5, 0.8); [62, 69, 74, 77, 81].forEach((m, i) => k.pluck(0.42 + i * 0.07, m, 0.55, 0.7)); k.bell(0.78, 86, 0.35, 'glass'); },
  // ---- catching: stormglass bell. play chime_ring with pitch 1, 1.122, 1.26 for the first, second and third ring
  chime_throw: (k) => { k.noise(0, { dur: 0.28, f: 800, f2: 2600, f3: 1200, vol: 0.12, q: 1.4, a: 0.05 }); k.bell(0.04, 79, 0.2, 'glass'); },
  chime_ring: (k) => { k.bell(0, 74, 0.75, 'glass'); k.bell(0, 62, 0.45); k.bell(0.004, 86, 0.18, 'glass'); k.tone(0, { f: 1175, dur: 1.1, vol: 0.04, trem: [6, 0.8] }); },
  chime_dull: (k) => { k.bell(0, 61, 0.32); k.drum(0, 'R', 0.45, 0.7); k.tone(0, { f: 290, f2: 262, dur: 0.22, type: 'triangle', vol: 0.12 }); },
  // between the rings: the omen is wound in, the glass strains, the seal closes, and the one that got away comes down with a thump
  chime_wind: (k) => { k.noise(0, { dur: 0.55, f: 500, f2: 3200, f3: 1800, vol: 0.13, q: 2.2, a: 0.12 }); [74, 77, 81, 86].forEach((n, i) => k.bell(0.08 + i * 0.09, n, 0.1, 'glass')); },
  chime_crack: (k) => { [0, 0.13, 0.22, 0.3, 0.36].forEach((t, i) => k.noise(t, { dur: 0.03, type: 'highpass', f: 2600 + i * 500, vol: 0.12 + i * 0.03 })); k.tone(0, { f: 1500, f2: 2300, dur: 0.42, vol: 0.03, trem: [31, 0.9] }); },
  chime_seal: (k) => { k.noise(0, { dur: 0.3, f: 900, f2: 2600, vol: 0.09, q: 3, a: 0.18 }); k.bell(0.28, 57, 0.3); },
  chime_land: (k) => { k.drum(0, 'R', 0.5, 0.55); k.noise(0, { dur: 0.16, f: 260, f2: 120, vol: 0.2, q: 0.8 }); },
  chime_fail: (k) => { k.shatter(0, 14, 0.4, 0.09); k.noise(0, { dur: 0.25, type: 'highpass', f: 3500, vol: 0.18 }); k.pluck(0.1, 58, 0.4, 0.4); k.pluck(0.22, 53, 0.4, 0.4); },
  catch: (k) => { k.bell(0, 62, 0.6); k.bell(0, 74, 0.6, 'glass'); [74, 81, 79, 86, 90].forEach((m, i) => { k.bell(0.18 + i * 0.11, m, 0.42, 'glass'); k.pluck(0.18 + i * 0.11, m - 12, 0.5, 0.7); }); k.noise(0.1, { dur: 0.9, type: 'highpass', f: 5000, vol: 0.03, a: 0.3 }); },
  // ---- battle
  encounter: (k) => { k.drum(0, 'K', 1); k.drum(0.13, 'K', 0.8, 1.2); k.drum(0.26, 'K', 1, 0.85); k.noise(0, { dur: 0.75, f: 300, f2: 2600, vol: 0.22, q: 1.2, a: 0.5 }); k.tone(0, { pts: [[0, 146], [0.6, 233]], dur: 0.8, type: 'sawtooth', lp: 1300, vol: 0.12, a: 0.3 }); },
  send: (k) => { k.bell(0, 74, 0.4, 'glass'); k.noise(0, { dur: 0.4, f: 2600, f2: 500, vol: 0.18, q: 0.9, a: 0.03 }); k.drum(0.3, 'K', 0.7); },
  recall: (k) => { k.noise(0, { dur: 0.35, f: 500, f2: 3000, vol: 0.14, q: 1, a: 0.1 }); k.bell(0.26, 81, 0.35, 'glass'); },
  hit: (k) => { k.tone(0, { f: 170, f2: 55, dur: 0.17, vol: 0.6 }); k.noise(0, { dur: 0.12, f: 1500, f2: 500, vol: 0.42, q: 0.6, a: 0.001 }); },
  crit: (k) => { SFX.hit(k); k.drum(0.02, 'A', 0.7, 1.15); k.noise(0, { dur: 0.35, type: 'highpass', f: 2600, vol: 0.2, a: 0.001 }); k.tone(0.03, { f: 110, f2: 34, dur: 0.4, vol: 0.55 }); },
  weak: (k) => { k.tone(0, { f: 230, f2: 150, dur: 0.12, vol: 0.28, type: 'triangle' }); k.noise(0, { dur: 0.08, type: 'lowpass', f: 700, vol: 0.25 }); k.pluck(0.04, 50, 0.25, 0.2); },
  strong: (k) => { SFX.hit(k); k.noise(0, { dur: 0.45, f: 2600, f2: 260, vol: 0.4, q: 0.7, a: 0.001 }); k.tone(0.01, { f: 92, f2: 30, dur: 0.5, vol: 0.65 }); [62, 69].forEach((m) => k.bell(0.03, m, 0.4)); },
  miss: (k) => k.noise(0, { dur: 0.24, f: 700, f2: 2600, f3: 900, vol: 0.13, q: 1.6, a: 0.05 }),
  buff: (k) => { [62, 67, 74].forEach((m, i) => k.pluck(i * 0.07, m, 0.5, 0.7)); k.tone(0, { f: 293, f2: 587, dur: 0.4, vol: 0.08, type: 'triangle', a: 0.05 }); },
  debuff: (k) => { [65, 62, 56].forEach((m, i) => k.pluck(i * 0.08, m, 0.5, 0.35)); k.tone(0, { f: 392, f2: 185, dur: 0.45, vol: 0.08, type: 'triangle', a: 0.05 }); },
  heal: (k) => { [74, 78, 81, 86].forEach((m, i) => k.bell(i * 0.08, m, 0.3, 'glass')); k.noise(0, { dur: 0.8, type: 'highpass', f: 5200, vol: 0.022, a: 0.3 }); },
  status: (k) => { k.tone(0, { f: 220, f2: 207, dur: 0.5, type: 'sawtooth', lp: 800, vol: 0.12, trem: [14, 0.9] }); k.bell(0.02, 61, 0.3); },
  faint: (k) => { k.tone(0, { pts: [[0, 392], [0.25, 330], [0.6, 196], [1, 82]], dur: 1.05, type: 'triangle', vol: 0.26, trem: [8, 0.5] }); k.noise(0.45, { dur: 0.6, type: 'lowpass', f: 700, f2: 120, vol: 0.3, a: 0.1 }); k.drum(0.62, 'K', 0.8, 0.8); k.bell(0.65, 50, 0.4); },
  level: (k) => { [62, 66, 69, 74, 78].forEach((m, i) => { k.pluck(i * 0.075, m, 0.6, 0.8); k.bell(i * 0.075, m + 12, 0.2, 'glass'); }); k.drum(0.3, 'H', 0.5); k.bell(0.42, 81, 0.35); },
  xp: (k) => k.tone(0, { f: 520, f2: 1040, dur: 0.5, type: 'triangle', vol: 0.06, a: 0.03 }),
  evolve: (k) => { k.tone(0, { pts: [[0, 73], [1.6, 147]], dur: 2, type: 'sawtooth', lp: 260, lp2: 2600, vol: 0.2, a: 0.6, hold: 1.5 }); for (let i = 0; i < 14; i++) k.bell(0.2 + 1.5 * Math.sqrt(i / 14), 62 + [0, 3, 5, 7, 10, 12, 15, 17, 19, 22, 24, 27, 29, 31][i], 0.12 + i * 0.012, 'glass'); k.noise(0.2, { dur: 1.6, f: 300, f2: 5200, vol: 0.18, q: 1.4, a: 1.4 }); k.drum(1.8, 'K', 1); k.drum(1.8, 'C', 0.5); [50, 57, 62, 66, 69, 74].forEach((m) => k.bell(1.8, m, 0.42)); },
  // ---- tellings: the hero's version, and the true one
  telling_bright: (k) => { [62, 66, 69, 74, 78, 81, 86].forEach((m, i) => { k.pluck(i * 0.05, m, 0.6, 0.85); k.bell(0.12 + i * 0.05, m, 0.26, 'glass'); }); k.tone(0, { f: 146.8, f2: 293.6, dur: 1.4, type: 'sawtooth', lp: 500, lp2: 3400, vol: 0.12, a: 0.3 }); k.drum(0.45, 'K', 0.9); k.drum(0.45, 'C', 0.42); [62, 69, 74, 78].forEach((m) => k.bell(0.45, m, 0.4)); },
  telling_dark: (k) => { k.tone(0, { f: 73.4, f2: 69.3, dur: 2, type: 'sawtooth', lp: 900, lp2: 180, vol: 0.28, a: 0.25, trem: [7, 0.5] }); k.tone(0, { f: 77.8, f2: 73.4, dur: 2, type: 'sawtooth', lp: 700, lp2: 160, vol: 0.2, a: 0.25 }); [50, 56, 61, 63].forEach((m, i) => k.bell(0.1 + i * 0.17, m, 0.42)); k.noise(0, { dur: 1.5, f: 240, f2: 900, f3: 180, vol: 0.28, q: 3, a: 0.5 }); k.drum(0.62, 'K', 1, 0.7); k.drum(0.92, 'K', 0.8, 0.62); },
  legendstrike: (k) => { SFX.strong(k); k.drum(0, 'C', 0.7); [38, 50, 57, 62, 69].forEach((m) => k.bell(0.05, m, 0.5)); k.shatter(0.05, 14, 0.7, 0.08); },
  // ---- sky and story
  thunder: (k) => { k.noise(0, { dur: 0.18, type: 'highpass', f: 1500, vol: 0.5, a: 0.001 }); k.noise(0.03, { dur: 2.8, type: 'lowpass', f: 900, f2: 70, vol: 0.95, a: 0.02, trem: [R(5, 8), 0.6] }); k.noise(0.35, { dur: 2.2, type: 'lowpass', f: 260, f2: 60, vol: 0.8, a: 0.2, trem: [3.1, 0.7] }); k.tone(0.02, { f: 62, f2: 28, dur: 1.8, vol: 0.5 }); },
  /** The same, over the horizon: only what is left of it. */
  thunder_far: (k) => { k.noise(0, { dur: 3.6, type: 'lowpass', f: 110, f2: 230, f3: 60, vol: 0.5, a: 0.9, trem: [R(2.2, 3.4), 0.7] }); k.noise(1.2, { dur: 2.6, type: 'lowpass', f: 190, f2: 60, vol: 0.3, a: 0.5, trem: [4.1, 0.6] }); },
  splash: (k) => { k.noise(0, { dur: 0.5, f: 2200, f2: 420, vol: 0.45, q: 0.5, a: 0.004 }); k.noise(0.08, { dur: 0.7, type: 'highpass', f: 3200, vol: 0.09, a: 0.08 }); for (let i = 0; i < 6; i++) k.tone(R(0.05, 0.45), { f: R(380, 900), f2: R(900, 1700), dur: R(0.04, 0.09), vol: 0.09 }); k.tone(0, { f: 120, f2: 48, dur: 0.22, vol: 0.4 }); },
  beacon: (k) => { k.noise(0, { dur: 1.4, type: 'lowpass', f: 180, f2: 2400, vol: 0.4, a: 1.1 }); k.tone(0, { f: 73.4, f2: 146.8, dur: 1.5, type: 'sawtooth', lp: 200, lp2: 1800, vol: 0.2, a: 1 }); k.drum(1.3, 'K', 1, 0.7); k.drum(1.3, 'C', 0.55); [38, 50, 57, 62, 66, 69, 74, 81].forEach((m, i) => k.bell(1.3 + i * 0.012, m, 0.42)); k.tone(1.3, { f: 293.7, dur: 2.6, vol: 0.12, type: 'triangle', a: 0.05, trem: [4.5, 0.4] }); k.noise(1.35, { dur: 2, f: 500, f2: 260, vol: 0.18, q: 0.6, a: 0.1, trem: [9, 0.5] }); },
  erase: (k) => { [81, 74, 76, 69].forEach((m, i) => k.bell(i * 0.2, m, 0.4 - i * 0.09, 'glass')); k.noise(0.1, { dur: 1.7, f: 5200, f2: 260, vol: 0.2, q: 2.6, a: 1.2 }); k.tone(0.2, { f: 440, f2: 41, dur: 1.65, vol: 0.2, type: 'triangle', a: 0.4 }); k.tone(1.88, { f: 41, dur: 0.09, vol: 0.5 }); k.tone(2.3, { f: 2637, dur: 1.6, vol: 0.012, a: 0.4 }); },
  // ---- twelve aspects: cast (the reach) and hit (the arrival)
  cast_storm: (k) => { k.crackle(0, 16, 0.42, 0.26); k.tone(0, { f: 1900, f2: 130, dur: 0.4, type: 'sawtooth', lp: 4200, vol: 0.1, trem: [61, 0.9, 'square'] }); k.noise(0, { dur: 0.45, f: 700, f2: 4800, vol: 0.12, q: 2, a: 0.3 }); },
  hit_storm: (k) => { k.noise(0, { dur: 0.09, type: 'highpass', f: 1800, vol: 0.6, a: 0.001 }); k.noise(0.015, { dur: 0.75, type: 'lowpass', f: 1500, f2: 90, vol: 0.7, trem: [17, 0.6] }); k.tone(0, { f: 115, f2: 36, dur: 0.4, vol: 0.5 }); k.crackle(0.05, 9, 0.35, 0.16); },
  cast_tide: (k) => { k.noise(0, { dur: 0.6, type: 'lowpass', f: 320, f2: 2200, f3: 700, vol: 0.34, a: 0.15 }); for (let i = 0; i < 5; i++) k.tone(0.06 + i * 0.08, { f: R(300, 520), f2: R(700, 1100), dur: 0.09, vol: 0.12 }); },
  hit_tide: (k) => { SFX.splash(k); k.tone(0, { f: 150, f2: 50, dur: 0.25, vol: 0.4 }); },
  cast_ember: (k) => { k.noise(0, { dur: 0.55, f: 260, f2: 1500, vol: 0.4, q: 0.7, a: 0.25, trem: [23, 0.5] }); k.crackle(0.1, 11, 0.4, 0.16, 900, 3400); },
  hit_ember: (k) => { k.noise(0, { dur: 0.7, type: 'lowpass', f: 1700, f2: 160, vol: 0.62, a: 0.004, trem: [15, 0.4] }); k.tone(0, { f: 105, f2: 38, dur: 0.38, vol: 0.55 }); k.crackle(0.08, 12, 0.5, 0.18, 1000, 4200); },
  cast_bloom: (k) => { k.noise(0, { dur: 0.5, f: 3400, f2: 1700, vol: 0.12, q: 0.8, a: 0.1, trem: [28, 0.9] }); [67, 71, 74, 78].forEach((m, i) => k.pluck(i * 0.07, m, 0.5, 0.45)); k.tone(0, { pts: [[0, 180], [0.4, 320]], dur: 0.5, type: 'triangle', vol: 0.08, trem: [19, 0.7] }); },
  hit_bloom: (k) => { for (let i = 0; i < 5; i++) k.noise(i * 0.035, { dur: 0.09, f: R(2400, 4200), f2: 1200, vol: 0.28, q: 1.4, a: 0.001 }); k.pluck(0, 47, 0.8, 0.5); k.pluck(0.04, 54, 0.6, 0.5); k.tone(0, { f: 140, f2: 60, dur: 0.16, vol: 0.35 }); },
  cast_stone: (k) => { k.noise(0, { dur: 0.6, type: 'lowpass', f: 130, f2: 420, vol: 0.8, a: 0.3, trem: [13, 0.8] }); [0.08, 0.22, 0.34].forEach((d, i) => { k.drum(d, 'R', 0.5, 0.62 + i * 0.1); k.tone(d, { f: 480 + i * 90, f2: 380, dur: 0.05, vol: 0.14 }); }); },
  hit_stone: (k) => { k.tone(0, { f: 98, f2: 32, dur: 0.42, vol: 0.8 }); k.noise(0, { dur: 0.28, type: 'lowpass', f: 1200, f2: 240, vol: 0.6, a: 0.001 }); for (let i = 0; i < 6; i++) k.drum(R(0.08, 0.42), 'R', R(0.15, 0.4), R(0.6, 1.2)); },
  cast_gale: (k) => { k.noise(0, { dur: 0.65, f: 420, f2: 2100, f3: 620, vol: 0.42, q: 3.2, a: 0.18 }); k.noise(0.05, { dur: 0.55, f: 1100, f2: 3600, f3: 1500, vol: 0.14, q: 5, a: 0.2 }); },
  hit_gale: (k) => { [0, 0.07, 0.15].forEach((d, i) => k.noise(d, { dur: 0.16, f: 3400 - i * 500, f2: 700, vol: 0.38, q: 1.5, a: 0.004 })); k.tone(0.02, { f: 190, f2: 80, dur: 0.16, vol: 0.32 }); },
  cast_glass: (k) => { [86, 91, 95, 98, 103].forEach((m, i) => k.bell(i * 0.05, m - 7, 0.3, 'glass')); k.tone(0, { f: 1320, f2: 2640, dur: 0.5, vol: 0.05, a: 0.2, trem: [22, 0.6] }); },
  hit_glass: (k) => { k.noise(0, { dur: 0.3, type: 'highpass', f: 3800, vol: 0.34, a: 0.001 }); k.shatter(0, 24, 0.55, 0.13, 1900, 7600); k.tone(0, { f: 160, f2: 70, dur: 0.12, vol: 0.32 }); k.bell(0, 81, 0.35, 'glass'); },
  cast_iron: (k) => { for (let i = 0; i < 7; i++) { k.drum(i * 0.055, 'A', 0.16 + 0.03 * i, R(1.5, 2.1)); k.noise(i * 0.055, { dur: 0.03, f: R(2600, 3800), vol: 0.1, q: 4 }); } k.tone(0.05, { f: 82, f2: 123, dur: 0.45, type: 'sawtooth', lp: 600, vol: 0.12, a: 0.2 }); },
  hit_iron: (k) => { k.drum(0, 'A', 0.95, 0.62); k.drum(0.008, 'A', 0.5, 0.93); k.tone(0, { f: 120, f2: 42, dur: 0.32, vol: 0.62 }); k.noise(0, { dur: 0.07, f: 2600, vol: 0.4, q: 0.8, a: 0.001 }); },
  cast_gloom: (k) => { k.tone(0, { f: 92, f2: 61, dur: 0.75, type: 'sawtooth', lp: 260, lp2: 900, vol: 0.26, a: 0.35 }); k.tone(0, { f: 97, f2: 58, dur: 0.75, type: 'sawtooth', lp: 260, lp2: 700, vol: 0.2, a: 0.35 }); k.noise(0, { dur: 0.75, f: 260, f2: 620, vol: 0.26, q: 6, a: 0.5 }); },
  hit_gloom: (k) => { k.tone(0, { pts: [[0, 260], [0.12, 74], [0.5, 46]], dur: 0.6, type: 'triangle', vol: 0.55, trem: [11, 0.6] }); k.noise(0, { dur: 0.5, type: 'lowpass', f: 620, f2: 110, vol: 0.45, a: 0.01 }); k.bell(0.02, 51, 0.3); k.bell(0.02, 57, 0.22); },
  cast_dawn: (k) => { [74, 78, 81, 86].forEach((m, i) => k.bell(i * 0.075, m, 0.28, 'glass')); k.tone(0, { f: 587, f2: 880, dur: 0.6, type: 'triangle', vol: 0.09, a: 0.3 }); k.noise(0, { dur: 0.6, type: 'highpass', f: 4800, vol: 0.05, a: 0.4 }); },
  hit_dawn: (k) => { [69, 74, 78, 86].forEach((m) => k.bell(0, m, 0.32)); k.noise(0, { dur: 0.5, f: 5200, f2: 1500, vol: 0.2, q: 0.7, a: 0.002 }); k.tone(0, { f: 220, f2: 110, dur: 0.24, vol: 0.34 }); },
  cast_echo: (k) => { [0, 0.13, 0.26, 0.39].forEach((d, i) => { k.tone(d, { f: 466, f2: 440, dur: 0.24, vol: 0.18 * Math.pow(0.68, i), a: 0.012 }); k.bell(d, 70, 0.26 * Math.pow(0.68, i)); }); },
  hit_echo: (k) => { [0, 0.1, 0.2, 0.3, 0.4].forEach((d, i) => { const g = Math.pow(0.62, i); k.tone(d, { f: 330, f2: 165, dur: 0.16, vol: 0.42 * g, type: 'triangle' }); k.noise(d, { dur: 0.05, f: 1700, vol: 0.28 * g, q: 1.6, a: 0.001 }); }); k.bell(0, 58, 0.45); },
  cast_fang: (k) => { k.tone(0, { pts: [[0, 95], [0.18, 140], [0.42, 82]], dur: 0.46, type: 'sawtooth', lp: 1300, lp2: 500, vol: 0.32, a: 0.03, fm: { f: 33, d: 42 } }); k.noise(0, { dur: 0.42, f: 720, vol: 0.16, q: 1.4, a: 0.06, trem: [33, 0.8] }); },
  hit_fang: (k) => { k.drum(0, 'R', 0.9, 1.3); k.drum(0.045, 'R', 0.8, 1.05); k.noise(0.04, { dur: 0.15, f: 2300, f2: 700, vol: 0.4, q: 0.9, a: 0.001 }); k.tone(0.04, { f: 165, f2: 52, dur: 0.2, vol: 0.6 }); },
  // ================================================================ the Vitrine
  // ---- the slipboard: waxed timber on glass. The ride itself is audio.loop('board')
  board_on: (k) => { k.drum(0, 'W', 0.7, 0.8); k.noise(0.02, { dur: 0.22, f: 900, f2: 2600, vol: 0.2, q: 0.8, a: 0.03 }); k.drum(0.14, 'O', 0.5, 1.3); [64, 71, 76].forEach((m, i) => k.pluck(0.12 + i * 0.05, m, 0.42, 0.6)); },
  board_off: (k) => { k.noise(0, { dur: 0.26, f: 2200, f2: 480, vol: 0.2, q: 0.7, a: 0.01 }); k.drum(0.16, 'W', 0.7, 0.7); k.drum(0.24, 'W', 0.4, 0.9); k.pluck(0.18, 64, 0.32, 0.4); },
  hop: (k) => { k.drum(0, 'W', 0.6, 0.95); k.tone(0, { f: 150, f2: 330, dur: 0.15, vol: 0.24, type: 'triangle' }); k.noise(0, { dur: 0.3, f: 700, f2: 2900, f3: 1500, vol: 0.24, q: 0.9, a: 0.012 }); },
  board_land: (k) => { k.drum(0, 'O', 0.95, 0.92); k.tone(0, { f: 120, f2: 50, dur: 0.16, vol: 0.34 }); k.noise(0, { dur: 0.42, f: 3000, f2: 620, vol: 0.34, q: 0.5, a: 0.003 }); k.bell(0.01, 64, 0.16, 'glass'); k.crackle(0.03, 4, 0.2, 0.06, 2600, 6000); },
  board_bail: (k) => { k.noise(0, { dur: 0.5, f: 2400, f2: 380, vol: 0.32, q: 0.5, a: 0.01, trem: [19, 0.6] }); [0.05, 0.19, 0.31, 0.4].forEach((d, i) => k.drum(d, i % 2 ? 'W' : 'O', 0.75 - i * 0.14, 1.05 - i * 0.09)); [71, 67, 62].forEach((m, i) => k.pluck(0.1 + i * 0.1, m, 0.34, 0.35)); },
  /** Down clean, after a real flight. */
  board_clean: (k) => { [71, 76, 83].forEach((m, i) => { k.plank(i * 0.06, m, 0.7 - i * 0.08); k.bell(i * 0.06, m + 12, 0.2, 'glass'); }); k.noise(0, { dur: 0.35, f: 1500, f2: 5200, vol: 0.1, q: 1.2, a: 0.08 }); },
  carve: (k) => { k.noise(0, { dur: 0.45, f: 1700, f2: 4200, f3: 1500, vol: 0.24, q: 0.7, a: 0.06 }); k.noise(0.04, { dur: 0.4, type: 'highpass', f: 4600, vol: 0.06, a: 0.08 }); },
  // ---- hoops and the race. n climbs a scale, so a clean run plays a tune
  hoop: (k) => { const m = LADDER[Math.min(k.n, LADDER.length - 1)]; k.bell(0, m, 0.5, 'glass'); k.bell(0.05, m + 7, 0.34, 'glass'); k.plank(0, m, 0.6); k.noise(0, { dur: 0.3, f: 1100, f2: 3600, vol: 0.13, q: 1.2, a: 0.05 }); },
  hoop_miss: (k) => { k.drum(0, 'W', 0.5, 0.7); k.pluck(0, 59, 0.36, 0.3); k.pluck(0.1, 58, 0.36, 0.3); },
  hoops_done: (k) => { [64, 68, 71, 76, 80, 83].forEach((m, i) => { k.plank(i * 0.075, m, 0.75); k.bell(i * 0.075, m, 0.24, 'glass'); }); k.drum(0.45, 'O', 0.8); [64, 71, 76, 80].forEach((m) => k.bell(0.45, m, 0.34)); },
  race_tick: (k) => { k.drum(0, 'W', 0.9, 1); k.plank(0, 71, 0.9); },
  race_go: (k) => { k.drum(0, 'O', 1); k.drum(0, 'S', 0.5, 1.2); [64, 71, 76, 83].forEach((m) => { k.plank(0, m, 0.6); k.bell(0, m, 0.26); }); k.noise(0.02, { dur: 0.45, f: 700, f2: 3400, vol: 0.18, q: 1, a: 0.1 }); },
  race_gate: (k) => { const m = LADDER[Math.min(k.n, LADDER.length - 1)]; k.plank(0, m, 0.95); k.bell(0, m + 12, 0.3, 'glass'); k.drum(0, 'O', 0.45, 1.4); k.noise(0, { dur: 0.22, type: 'lowpass', f: 900, f2: 400, vol: 0.2, a: 0.01, trem: [24, 0.8] }); },
  race_finish: (k) => { [[0, 71], [0.11, 76], [0.22, 80], [0.33, 83], [0.55, 81], [0.66, 83], [0.77, 88]].forEach(([d, m]) => { k.plank(d, m, 0.9); k.pluck(d, m - 12, 0.45, 0.8); }); [0, 0.33, 0.77].forEach((d) => k.drum(d, 'O', 0.9)); k.drum(0.77, 'C', 0.35); [64, 68, 71, 76].forEach((m) => k.bell(0.77, m, 0.36)); },
  race_best: (k) => { SFX.race_finish(k); [83, 88, 92, 95, 100].forEach((m, i) => k.bell(1.02 + i * 0.09, m, 0.26, 'glass')); k.noise(0.9, { dur: 1, type: 'highpass', f: 5200, vol: 0.026, a: 0.3 }); },
  race_late: (k) => { [[0, 71], [0.16, 67], [0.34, 64], [0.56, 59]].forEach(([d, m]) => k.pluck(d, m, 0.5, 0.35)); k.drum(0.56, 'O', 0.6, 0.85); },
  // ---- mirrors and light
  mirror: (k) => { for (let i = 0; i < 5; i++) k.drum(0.02 + i * 0.075, 'A', R(0.07, 0.13), R(1.9, 2.3)); k.tone(0, { pts: [[0, 168], [0.2, 214], [0.42, 150]], dur: 0.44, type: 'sawtooth', lp: 900, vol: 0.07, a: 0.04, trem: [33, 0.85, 'square'] }); k.noise(0, { dur: 0.42, f: 420, f2: 760, vol: 0.1, q: 1.4, a: 0.05 }); k.drum(0.42, 'W', 0.7, 0.62); k.drum(0.42, 'A', 0.24, 1.2); k.bell(0.43, 85, 0.12, 'glass'); },
  beam: (k) => { const m = [73, 80, 85, 88, 92][Math.min(k.n, 4)]; k.tone(0, { f: 0.5 * hz(m), f2: hz(m), dur: 0.16, vol: 0.07, a: 0.03 }); k.bell(0.09, m, 0.32, 'glass'); k.noise(0, { dur: 0.3, f: 2600, f2: 6400, vol: 0.05, q: 1.4, a: 0.08 }); },
  beam_lock: (k) => { [61, 68, 73, 76, 80, 85].forEach((m, i) => { k.bell(i * 0.07, m, 0.36, i > 1 ? 'glass' : 'brass'); }); for (const [f, v] of [[277.2, 0.07], [415.3, 0.05], [554.4, 0.045], [659.3, 0.03]]) k.tone(0.1, { f, dur: 1.7, vol: v, a: 0.5, hold: 0.8 }); k.drum(0.46, 'A', 0.3, 0.8); k.drum(0.46, 'O', 0.7, 0.9); k.noise(0, { dur: 0.7, f: 900, f2: 5200, vol: 0.09, q: 1.2, a: 0.45 }); },
  // ---- the Kiln
  crate: (k) => { k.tone(0, { pts: [[0, 540], [0.1, 760], [0.2, 610]], dur: 0.22, type: 'sawtooth', lp: 2300, vol: 0.09, a: 0.02, trem: [47, 0.85, 'square'] }); k.drum(0.2, 'S', 0.75, 1.25); k.drum(0.21, 'W', 0.9, 0.8); k.noise(0.2, { dur: 0.1, f: 1900, vol: 0.34, q: 0.8, a: 0.001 }); k.drum(0.46, 'O', 0.7, 1.15); k.drum(0.53, 'W', 0.4, 0.7); k.noise(0.22, { dur: 0.6, type: 'lowpass', f: 900, f2: 240, vol: 0.2, a: 0.05 }); for (let i = 0; i < 7; i++) k.drum(0.62 + i * (0.075 - i * 0.004), 'R', 0.2 - i * 0.02, 1.7 + i * 0.08); [83, 88].forEach((m, i) => k.bell(0.72 + i * 0.1, m, 0.2, 'glass')); },
  crate_rattle: (k) => { [0, 0.09, 0.15, 0.29, 0.34].forEach((d, i) => k.drum(d + R(0, 0.02), 'W', R(0.3, 0.55), R(0.62, 0.85))); k.noise(0.05, { dur: 0.35, f: 1500, vol: 0.07, q: 1.4, a: 0.03, trem: [26, 0.9] }); k.tone(0.2, { pts: [[0, 390], [0.07, 610], [0.2, 420]], dur: 0.24, type: 'triangle', vol: 0.07, a: 0.02, trem: [15, 0.5] }); },
  /** Whoever sends them: three wicks, struck out of one lump of wax. */
  wicks: (k) => { [0, 0.3, 0.6].forEach((d, i) => { k.bell(d, 61, 0.5); k.noise(d, { dur: 0.14, f: 2100, f2: 3400, vol: 0.09, q: 1.6, a: 0.01 }); k.tone(d, { f: 69.3, dur: 0.5 + i * 0.5, vol: 0.16, a: 0.02 }); }); k.bell(0.62, 55, 0.4); },
  // ---- weather and the caravan
  dust: (k) => { k.noise(0, { dur: 3.2, type: 'lowpass', f: 130, f2: 1100, f3: 170, vol: 0.85, a: 1.3 }); k.noise(0.3, { dur: 2.8, f: 420, f2: 900, f3: 380, vol: 0.36, q: 3, a: 1.1 }); k.noise(0.8, { dur: 2.2, type: 'highpass', f: 3800, vol: 0.1, a: 0.7, trem: [6.5, 0.5] }); k.crackle(1, 16, 1.5, 0.09, 2600, 7000); k.tone(0.4, { f: 55, f2: 41, dur: 2.2, vol: 0.3, a: 0.8 }); },
  gust: (k) => { k.noise(0, { dur: 1.4, f: 300, f2: 820, f3: 280, vol: 0.4, q: 1.6, a: 0.5 }); k.noise(0.2, { dur: 1.1, type: 'highpass', f: 4000, vol: 0.05, a: 0.4 }); },
  /** Bells lost in the wind: a few, not together, and then one fewer. */
  caravan_far: (k) => { [[0, 74], [0.38, 69], [0.92, 74], [1.3, 67], [1.86, 74], [2.24, 69], [2.9, 74]].forEach(([d, m], i) => k.goat(d + R(0, 0.05), m, 0.2 - i * 0.018, 900)); k.noise(0, { dur: 3.4, f: 380, f2: 620, f3: 340, vol: 0.12, q: 2, a: 1 }); },
  /** And all of them, at the gate. */
  caravan_near: (k) => { for (let i = 0; i < 26; i++) { const d = i * 0.125 + R(0, 0.06); k.goat(d, [62, 67, 69, 71, 74, 76, 79, 81][i % 8], R(0.34, 0.6) * Math.min(1, 0.4 + d * 0.5), 7000); } for (let i = 0; i < 8; i++) k.drum(i * 0.41 + R(0, 0.05), i % 2 ? 'Z' : 'O', 0.3, 0.55); k.bell(1.7, 62, 0.4); k.bell(2.5, 69, 0.4); },
  // ---- the Burning Glass. It fails for want of a story, and is given one
  lamp_fail: (k) => { k.noise(0, { dur: 1.3, type: 'lowpass', f: 700, f2: 260, vol: 0.5, a: 0.05, trem: [11, 0.8] }); k.noise(1.1, { dur: 1.1, type: 'lowpass', f: 520, f2: 150, vol: 0.4, a: 0.05, trem: [6, 0.95] }); for (const [f, v] of [[146.8, 0.2], [220, 0.12], [370, 0.05]]) k.tone(0, { pts: [[0, f], [0.9, f * 0.97], [1.7, f * 0.62], [2.7, f * 0.3]], dur: 2.8, vol: v, type: 'triangle', a: 0.1, hold: 0.9 }); [0.7, 1.25, 1.62, 1.86, 2.4].forEach((d, i) => k.tone(d, { f: 4300 - i * 560, dur: 0.07, vol: 0.05, a: 0.001 })); k.tone(1.5, { pts: [[0, 74], [0.5, 96], [1, 58]], dur: 1.05, type: 'sawtooth', lp: 420, vol: 0.16, a: 0.2, trem: [21, 0.85, 'square'] }); k.noise(2.62, { dur: 0.5, f: 1500, f2: 260, vol: 0.12, q: 0.8, a: 0.02 }); k.drum(2.74, 'K', 0.7, 0.62); },
  lamp_catch: (k) => { // the first line of the song, one thread at a time, then the twelfth note and what comes with it
    [69, 74, 72, 71, 67, 64, 65, 67, 69, 72, 69].forEach((m, i) => { const d = 2.5 * (1 - Math.pow(1 - i / 11, 1.55)); k.bell(d, m + 12, 0.17 + i * 0.012, 'glass'); }); k.noise(0, { dur: 0.8, type: 'lowpass', f: 300, f2: 900, vol: 0.2, a: 0.5, trem: [9, 0.6] }); k.noise(0.8, { dur: 1.9, f: 500, f2: 4200, vol: 0.1, q: 1.3, a: 1.6 }); k.tone(0.4, { f: 73.4, f2: 146.8, dur: 2.3, type: 'triangle', vol: 0.16, a: 1.6 });
    const t = 2.62; [38, 50, 57, 62, 66, 69, 74].forEach((m, i) => k.bell(t + i * 0.016, m, 0.4)); [86, 90, 93].forEach((m, i) => k.bell(t + 0.12 + i * 0.13, m, 0.24, 'glass')); k.drum(t, 'K', 0.75, 0.7); for (const [f, v] of [[146.8, 0.12], [220, 0.09], [370, 0.06], [587.3, 0.05]]) k.tone(t, { f, dur: 4.4, vol: v, a: 0.7, hold: 1.8, trem: [0.9, 0.2] }); k.noise(t, { dur: 4.2, type: 'lowpass', f: 220, f2: 1500, f3: 200, vol: 0.5, a: 1.5 }); k.noise(t + 0.9, { dur: 3, type: 'highpass', f: 3000, vol: 0.05, a: 1.1 });
  },
  /** One line of light, writing. n: which of the five. Between them the first four have the eleven notes of the song; the fifth is quiet, because something is about to be said. */
  thread: (k) => { const at = [[69, 74, 72], [71, 67, 64], [65, 67, 69, 72], [69], []][Math.min(k.n, 4)], gap = [0.42, 0.42, 0.21, 0.3, 0][Math.min(k.n, 4)]; at.forEach((m, i) => { const d = 0.12 + i * gap; k.bell(d, m + 12, 0.42, 'glass'); k.tone(d, { f: hz(m), dur: 1.5, vol: 0.07, a: 0.05, type: 'triangle' }); }); k.noise(0, { dur: 1.9, f: 2600, f2: 6800, vol: 0.05, q: 2.4, a: 0.7, trem: [17, 0.5] }); if (!at.length) k.noise(0.2, { dur: 2.2, type: 'lowpass', f: 240, f2: 620, vol: 0.16, a: 1.7 }); },
  /** The lamp holds its breath, */
  lamp_lead: (k) => { k.noise(0, { dur: 3.6, type: 'lowpass', f: 180, f2: 760, vol: 0.3, a: 3, hold: 3.1, trem: [6.5, 0.4] }); k.noise(0.6, { dur: 2.9, f: 420, f2: 4400, vol: 0.09, q: 1.5, a: 2.6 }); k.tone(0.3, { f: 73.4, f2: 146.8, dur: 3.3, type: 'triangle', vol: 0.15, a: 2.7, hold: 2.9 }); k.tone(0.3, { f: 110, f2: 220, dur: 3.3, vol: 0.09, a: 2.7, hold: 2.9 }); },
  /** and catches: the twelfth note, the one that brings you home, */
  lamp_light: (k) => { [38, 50, 57, 62, 66, 69, 74].forEach((m, i) => k.bell(i * 0.016, m, 0.42)); [74, 86, 90, 93].forEach((m, i) => k.bell(i * 0.12, m, 0.3 - i * 0.03, 'glass')); k.drum(0, 'K', 0.8, 0.7); k.noise(0, { dur: 1.2, type: 'lowpass', f: 2600, f2: 240, vol: 0.4, a: 0.01 }); for (const [f, v] of [[146.8, 0.12], [220, 0.09], [370, 0.06], [587.3, 0.06]]) k.tone(0, { f, dur: 4.2, vol: v, a: 0.5, hold: 1.6, trem: [0.9, 0.2] }); },
  /** and the words go out over the sand. */
  lamp_wave: (k) => { k.drum(0, 'V', 0.8, 0.72); k.noise(0.1, { dur: 4.4, type: 'lowpass', f: 200, f2: 1700, f3: 180, vol: 0.5, a: 1.6 }); k.noise(1.2, { dur: 3, type: 'highpass', f: 2800, vol: 0.05, a: 1 }); [62, 69, 74, 78, 81, 86].forEach((m, i) => k.bell(0.3 + i * 0.34, m, 0.2, i % 2 ? 'glass' : 'brass')); },
  // ---- the hare's ears, and the lion a long way off
  ping: (k) => { k.drum(0, 'R', 0.16, 2.2); for (const [f, v] of [[1318.5, 0.2], [1323.6, 0.16], [2637, 0.04], [8240, 0.012]]) k.tone(0.002, { f, dur: f > 8000 ? 0.25 : 1.3, vol: v, a: 0.003 }); },
  lion: (k) => { for (const [d, v, cut] of [[0, 0.5, 620], [0.62, 0.2, 420], [1.18, 0.09, 320]]) { k.tone(d, { pts: [[0, 78], [0.25, 132], [0.7, 112], [1.7, 48]], dur: 1.8, type: 'sawtooth', lp: cut, lp2: cut * 0.5, vol: v, a: 0.18, trem: [21, 0.55], fm: { f: 37, d: 22, d2: 6 } }); k.noise(d, { dur: 1.7, type: 'lowpass', f: cut * 0.8, f2: 110, vol: v * 0.9, a: 0.25, trem: [13, 0.5] }); } },
  // ---- small things about Drydock
  windbell: (k) => { for (let i = 0; i < 4; i++) k.bell(i * R(0.09, 0.22), [81, 83, 85, 88, 90][Math.floor(R(0, 5))], R(0.14, 0.3), i % 2 ? 'brass' : 'glass'); },
  hoist: (k) => { for (let i = 0; i < 7; i++) k.drum(i * 0.1, 'W', 0.26, 1.2 + (i % 2) * 0.12); k.tone(0, { pts: [[0, 190], [0.35, 240], [0.7, 200]], dur: 0.72, type: 'sawtooth', lp: 800, vol: 0.05, trem: [30, 0.85, 'square'] }); k.noise(0.78, { dur: 0.35, f: 900, f2: 420, vol: 0.2, q: 0.7, a: 0.01 }); [0, 0.1, 0.24].forEach((d) => k.tone(0.8 + d, { f: R(380, 520), f2: R(800, 1100), dur: 0.08, vol: 0.1 })); },
  paper: (k) => { k.noise(0, { dur: 0.14, f: 3600, f2: 5200, vol: 0.13, q: 0.8, a: 0.02, trem: [55, 0.7] }); k.noise(0.11, { dur: 0.09, f: 2800, vol: 0.1, q: 1, a: 0.004 }); k.drum(0.2, 'R', 0.14, 1.9); },
  /** Your own hand, writing the page back in. */
  ink: (k) => { for (let i = 0; i < 9; i++) k.noise(i * 0.13 + R(0, 0.03), { dur: R(0.06, 0.12), f: R(2400, 3700), f2: R(2600, 4200), vol: 0.12, q: 2, a: 0.015 }); [69, 74].forEach((m, i) => k.bell(1.15 + i * 0.22, m + 12, 0.26, 'glass')); k.bell(1.37, 62, 0.22); },
  sail: (k) => { k.noise(0, { dur: 0.5, type: 'lowpass', f: 240, f2: 1100, f3: 300, vol: 0.55, a: 0.2 }); k.drum(0.34, 'O', 0.5, 0.7); k.noise(0.5, { dur: 1.9, type: 'lowpass', f: 300, f2: 700, f3: 240, vol: 0.4, a: 0.7 }); k.tone(0.5, { pts: [[0, 92], [0.4, 128], [0.9, 88]], dur: 1, type: 'sawtooth', lp: 700, vol: 0.08, a: 0.2, trem: [23, 0.9, 'square'] }); [0.9, 1.2].forEach((d) => { k.bell(d, 74, 0.5); k.bell(d, 62, 0.25); }); },
  /** A hand's breadth of sea: it comes in, thinks about it, and stays. */
  tide_in: (k) => { k.drum(0, 'V', 0.9, 1.05); k.noise(1.1, { dur: 1.6, f: 900, f2: 520, vol: 0.12, q: 0.7, a: 0.5 }); for (let i = 0; i < 5; i++) k.tone(1 + i * R(0.16, 0.3), { f: R(420, 640), f2: R(800, 1200), dur: R(0.05, 0.1), vol: 0.07 }); k.tone(1.5, { pts: [[0, 88], [0.4, 124], [0.9, 92]], dur: 0.95, type: 'sawtooth', lp: 700, vol: 0.08, a: 0.2, trem: [22, 0.9, 'square'] }); k.bell(1.9, 62, 0.3); },
  mirage: (k) => { for (const [f, v] of [[587.3, 0.05], [880, 0.04], [1318.5, 0.025]]) for (const x of [0.996, 1.004]) k.tone(0, { f: f * x, dur: 2.6, vol: v, a: 0.9, hold: 1.3, trem: [R(3, 5), 0.5] }); [86, 90, 93, 97].forEach((m, i) => k.bell(0.4 + i * 0.3, m, 0.16, 'glass')); k.drum(0.5, 'V', 0.3, 1.5); },
  bark: (k) => CRIES.biscuit(k),
  whine: (k) => { k.tone(0, { pts: [[0, 820], [0.12, 1180], [0.34, 1010], [0.5, 760]], dur: 0.54, vol: 0.13, a: 0.05, trem: [9, 0.3] }); k.tone(0, { pts: [[0, 1640], [0.12, 2360], [0.34, 2020], [0.5, 1520]], dur: 0.5, vol: 0.03, a: 0.05 }); },
  pant: (k) => [0, 0.17, 0.34, 0.51].forEach((d, i) => k.noise(d, { dur: 0.13, f: i % 2 ? 1500 : 1150, f2: i % 2 ? 1100 : 1500, vol: 0.12, q: 1, a: 0.04 })),
  // ---- what people do in a scene, in any chapter
  whistle: (k) => { k.tone(0, { pts: [[0, 1180], [0.08, 1700], [0.2, 1680]], dur: 0.24, vol: 0.08, a: 0.03, hold: 0.15 }); k.tone(0.3, { pts: [[0, 1700], [0.1, 2060], [0.34, 1240]], dur: 0.42, vol: 0.09, a: 0.03, hold: 0.3 }); k.noise(0, { dur: 0.68, f: 1800, f2: 1500, vol: 0.03, q: 3, a: 0.05 }); },
  /** Cloth: a hand on a sleeve, or somebody sitting down all at once. */
  thump: (k) => { k.tone(0, { f: 128, f2: 60, dur: 0.14, vol: 0.34 }); k.noise(0, { dur: 0.15, type: 'lowpass', f: 760, f2: 240, vol: 0.3, a: 0.003 }); k.drum(0, 'M', 0.4, 1.2); },
  /** The same, on an upside-down bucket. */
  bucket: (k) => { SFX.thump(k); for (const [f, v] of [[438, 0.14], [671, 0.1], [1130, 0.06], [1846, 0.03]]) k.tone(0.01, { f, dur: 0.32, vol: v, a: 0.001 }); k.drum(0.01, 'O', 0.4, 1.4); k.drum(0.19, 'A', 0.1, 0.7); },
  /** Out of the reeds, all of them, at a run. */
  crashing: (k) => { for (let i = 0; i < 9; i++) k.noise(i * 0.085 + R(0, 0.03), { dur: R(0.09, 0.16), f: R(1600, 3400), f2: R(900, 1700), vol: 0.1 + 0.022 * i, q: 0.8, a: 0.008, trem: [R(28, 44), 0.6] }); [0.16, 0.42, 0.68, 0.86].forEach((d) => { k.noise(d, { dur: 0.16, type: 'lowpass', f: 460, f2: 900, vol: 0.26, a: 0.02 }); k.tone(d + 0.05, { f: R(230, 290), f2: R(480, 620), dur: 0.07, vol: 0.08 }); }); },
  /** Old ship's timber, taking its time. */
  hull: (k) => { for (const [d, f, s] of [[0, 84, 0.95], [1.15, 72, 0.7]]) { k.tone(d, { pts: [[0, f], [s * 0.35, f * 1.36], [s * 0.7, f * 1.14], [s, f * 1.5]], dur: s, type: 'sawtooth', lp: 760, vol: 0.24, a: 0.1, trem: [R(17, 23), 0.92, 'square'] }); k.noise(d, { dur: s, f: 420, f2: 560, vol: 0.06, q: 3, a: 0.2, trem: [19, 0.8] }); } k.drum(0.98, 'O', 0.2, 0.8); k.drum(0.99, 'W', 0.2, 0.6); },
  /** A boot against it. */
  kick: (k) => [0, 0.42].forEach((d, i) => { k.drum(d, 'O', 0.9 - i * 0.15, 0.92 + i * 0.05); k.drum(d, 'W', 0.6, 0.62); k.tone(d, { f: 150, f2: 78, dur: 0.12, vol: 0.24 }); }),
  /** Two small bottles in a bag, a spoon put straight. */
  clink: (k) => { [[0, 2637, 0.1], [0.002, 4180, 0.04], [0.09, 2960, 0.07], [0.092, 4700, 0.025]].forEach(([d, f, v]) => k.tone(d, { f, dur: 0.2, vol: v, a: 0.001 })); },
  /** A table, a box, a chest: put down, and it stays there. */
  setdown: (k) => { k.drum(0, 'O', 0.5, 1.15); k.drum(0, 'W', 0.6, 0.7); k.drum(0.07, 'W', 0.45, 0.82); k.noise(0, { dur: 0.08, type: 'lowpass', f: 700, f2: 260, vol: 0.2 }); },
  /** Everybody claps. */
  clap: (k) => { [9.3, 11.8, 13.4].forEach((r, i) => k.noise(i * 0.07, { dur: 2.3 - i * 0.2, f: 1250 + i * 260, vol: 0.13, q: 0.9, a: 0.15, hold: 1.2, trem: [r, 0.95, 'square'] })); for (let i = 0; i < 44; i++) { const u = i / 44; k.noise(2.3 * u + R(0, 0.05), { dur: R(0.012, 0.024), f: R(950, 2300), vol: R(0.12, 0.34) * Math.min(1, u * 7) * (1 - u * u * 0.85), q: 1.1, a: 0.001 }); } },
  /** A match: the box, and then the flame. */
  match: (k) => { k.noise(0, { dur: 0.17, f: 3000, f2: 5200, vol: 0.3, q: 1.4, a: 0.02, trem: [64, 0.7] }); k.noise(0.16, { dur: 1.1, type: 'lowpass', f: 420, f2: 1900, f3: 460, vol: 0.42, a: 0.05, trem: [13, 0.4] }); k.crackle(0.2, 7, 0.5, 0.12, 1400, 4200); },
  /** Something put into your hand, to keep. */
  gift: (k) => { k.drum(0, 'M', 0.3, 1.3); k.noise(0, { dur: 0.12, f: 2100, f2: 3000, vol: 0.05, q: 0.9, a: 0.02 }); k.pluck(0.05, 74, 0.34, 0.6); k.pluck(0.14, 81, 0.38, 0.6); },
  /** Whatever it was, it lets go of you. */
  status_off: (k) => { k.noise(0, { dur: 0.28, f: 900, f2: 3200, vol: 0.08, q: 1, a: 0.08 }); k.pluck(0.04, 69, 0.36, 0.6); k.pluck(0.12, 76, 0.4, 0.7); },
  step_glass: (k) => { k.tone(0, { f: R(1900, 2500), dur: 0.09, vol: 0.05, a: 0.001 }); k.tone(0, { f: R(3300, 4300), dur: 0.05, vol: 0.03, a: 0.001 }); k.drum(0, 'W', 0.2, R(1.3, 1.6)); k.noise(0, { dur: 0.06, f: 3000, vol: 0.05, q: 1.2 }); },
  /** The Everleaf: a hand on a vine (a creak and a rustle), letting go of it, and a mushroom as big as a room. */
  vine_on: (k) => { k.tone(0, { pts: [[0, 150], [0.09, 210], [0.2, 128]], dur: 0.24, type: 'sawtooth', lp: 720, vol: 0.12, a: 0.02, trem: [38, 0.6] }); k.noise(0, { dur: 0.22, f: R(2600, 3400), f2: 1500, vol: 0.13, q: 0.7, a: 0.01, trem: [30, 0.6] }); k.drum(0, 'R', 0.25, R(0.7, 0.85)); },
  vine_off: (k) => { k.noise(0, { dur: 0.34, f: 900, f2: 2900, vol: 0.13, q: 0.8, a: 0.07 }); k.noise(0.02, { dur: 0.16, f: 3400, f2: 2200, vol: 0.06, q: 0.7, trem: [34, 0.7] }); },
  cap: (k) => { const f = R(118, 132); k.tone(0, { pts: [[0, f * 1.5], [0.07, f * 0.8], [0.3, f * 2.5]], dur: 0.42, vol: 0.34, a: 0.004 }); k.tone(0.03, { pts: [[0, f * 3], [0.24, f * 5]], dur: 0.26, vol: 0.06, a: 0.02 }); k.noise(0, { dur: 0.12, type: 'lowpass', f: 620, f2: 260, vol: 0.2 }); },
  step_brass: (k) => { k.drum(0, 'A', 0.12, R(0.75, 0.9)); k.tone(0, { f: R(180, 215), f2: 120, dur: 0.09, vol: 0.2 }); },
  /** The lion breathes the noon in; there is a moment of evening; then he gives it back. */
  noonswallow: (k) => { k.tone(0, { pts: [[0, 784], [0.7, 760], [1.15, 90]], dur: 1.2, vol: 0.2, a: 0.02, hold: 0.8 }); k.noise(0, { dur: 1.15, f: 4200, f2: 900, f3: 110, vol: 0.4, q: 1.1, a: 0.7 }); k.tone(0.2, { f: 98, f2: 41, dur: 1, type: 'sawtooth', lp: 500, vol: 0.2, a: 0.5 }); const t = 1.36; k.drum(t, 'K', 1, 0.6); k.drum(t, 'C', 0.6); k.noise(t, { dur: 1.7, type: 'lowpass', f: 3400, f2: 200, vol: 0.7, a: 0.01, trem: [19, 0.35] }); for (const [f, v] of [[196, 0.16], [392, 0.12], [784, 0.14], [1568, 0.06]]) k.tone(t, { f, f2: f * 0.985, dur: 1.6, type: 'sawtooth', lp: 5200, lp2: 700, vol: v, a: 0.012 }); [60, 67, 72, 79].forEach((m) => k.bell(t, m, 0.4)); k.shatter(t + 0.05, 14, 1, 0.07); },
};
Object.assign(SFX, SFX3, SFX4, SFX5, SFX6, SFX7, SFX8, SFX9);
/** Loudness trim so quiet noise-based sounds sit above the sea and the music. */
const GAIN = { text: 2.6, tap: 1.5, back: 1.5, open: 1.5, salt: 1.6, step_sand: 6, step_wood: 3.56, step_grass: 6.5, step_stone: 4, step_water: 4.5, ui_move: 1.4, ui_ok: 1.3, ui_tick: 1.6, save: 1.4, close: 1.5, jump: 3, land: 1.5, glide: 1.7, miss: 4.5, xp: 1.6, hit: 1.8, crit: 1.4, weak: 1.8, strong: 1.4, splash: 1.7, status: 1.5, thunder: 1.2, evolve: 0.85, cast_storm: 2.6, cast_gale: 2.2, cast_ember: 1.9, cast_tide: 1.6, cast_bloom: 1.7, hit_fang: 0.9, hit_gale: 1.7, step_glass: 3.8, step_brass: 1.6, vine_on: 2.5, vine_off: 2.6, chime_throw: 1.4, chime_land: 1.6, thump: 1.4, crashing: 1.6, kick: 0.75, clink: 1.5, setdown: 0.8, clap: 1.6, match: 1.8, gift: 1.8, status_off: 1.4, board_bail: 0.8, hoops_done: 0.7, race_finish: 0.85, race_best: 0.88, lamp_wave: 0.85, tide_in: 0.65, whine: 1.6, pant: 1.7, ...GAIN3, ...GAIN4, ...GAIN5, ...GAIN6, ...GAIN7, ...GAIN8, ...GAIN9 };
export const gain = (id) => GAIN[id] ?? (/^(cast|hit)_/.test(id) ? 1.3 : 1);
/** Names other teams may use loosely. */
export const ALIAS = { ui_tap: 'tap', ui_back: 'back', ui_open: 'open', ui_text: 'text', step: 'step_sand', chime: 'chime_ring', ring: 'chime_ring', 'telling-bright': 'telling_bright', 'telling-dark': 'telling_dark', levelup: 'level', heartbeat: 'land', battle: 'encounter',
  board_hop: 'hop', board_jump: 'hop', board_crash: 'board_bail', board_bump: 'board_bail', bail: 'board_bail', tumble: 'board_bail', board_start: 'board_on', board_stop: 'board_off', hoop_done: 'hoops_done', race_start: 'race_go', race_count: 'race_tick', race_end: 'race_finish', race_win: 'race_finish', race_record: 'race_best', race_lost: 'race_late', race_fail: 'race_late', race_over: 'race_late',
  mirror_turn: 'mirror', beam_on: 'beam', beam_hit: 'beam', beam_open: 'beam_lock', eye: 'beam_lock', eye_open: 'beam_lock', crate_open: 'crate', dust_storm: 'dust', storm_dust: 'dust', caravan: 'caravan_far', caravan_in: 'caravan_near', caravan_bells: 'caravan_far', lampout: 'lamp_fail', lamp_out: 'lamp_fail', lampcatch: 'lamp_catch', lamp_story: 'lamp_catch', step_metal: 'step_brass', page: 'paper', note: 'paper', write: 'ink', tide: 'tide_in', wind_bell: 'windbell', noon: 'noonswallow', ui_close: 'close', legend_strike: 'legendstrike', ...ALIAS3, ...ALIAS4, ...ALIAS5, ...ALIAS6, ...ALIAS7, ...ALIAS8, ...ALIAS9 };
/** Published id for a request: exact, alias, or the nearest family member; undefined when we have nothing. */
export const resolveId = (id) => (SFX[id] ? id : ALIAS[id] || (/^step_/.test(id) ? 'step_sand' : /^cast_/.test(id) ? 'cast_gale' : /^hit_/.test(id) ? 'hit' : undefined));
export const SFX_IDS = Object.keys(SFX);
/** Every name that makes a sound, for whoever asks first (story: `ids.sfx.includes('lampout')`). */
export const SFX_NAMES = [...SFX_IDS, ...Object.keys(ALIAS)];
