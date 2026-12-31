// Tapersea: how its people stand, and how anybody falls asleep. Laid over the clips of person.js in the same way as manners.js.
//
// Clips everybody has:  yawn (one shot, 3 s)   sleep (on their feet: nods, catches it, nods, gone)   sleeplean (back against a wall 0.3 m behind the root)
//                       sleepsit (on the ground, back against something)   cell (awake on the floor, one knee up)   chair (on a seat 0.42 m high)
// Clips of one person:  registrar tea (pours, then holds the cup out to you)   blott drop (the papers go everywhere, he gathers them up; one shot, 5.2 s)
//                       hollis sleep (takes seven seconds to lose)
import * as THREE from 'three';
import { wave, ramp01, bump } from '../creatures/rig.js';
import { V, sm, lerp, at, Sculpt } from './kit.js';
import { PAL, toon } from '../core/toon.js';

const LR = ['L', 'R'], SIDE = { L: 1, R: -1 }, UP = V(0, 1, 0), PI2 = Math.PI * 2, S = Math.sin, C = Math.cos, pos = (x) => Math.max(0, x), clamp = (x, a, b) => Math.min(b, Math.max(a, x)), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _p = V(), _v = V(), _e = new THREE.Euler();
// Which hands go on holding what they hold when their owner has dropped off, and which hand is free to go before a yawn.
const KEEP = { clasp: 'LR', cane: 'LR', heavy: 'L', still: 'L', well: 'R', seated: 'LR', taper: 'R', desk: 'LR', drowse: 'R', load: 'LR', stamp: 'L', duty: 'LR', punt: 'LR', worn: 'LR', knots: 'LR', string: 'R', statue: 'LR', undone: 'LR', oven: 'LR', pole: 'R', toffee: 'L', rocker: 'LR', doorman: 'LR', jolly: 'L', signhere: 'L', huddle: 'LR', lamps: 'R', case: 'R', porter: 'LR' };
const FREE = { hip: 'L', cane: 'L', well: 'L', seated: 'L2', captain: 'L', flourish: 'L', notes: '', mend: '', load: '', taper: 'L', drowse: 'L', punt: '', worn: 'L', ledger: '', string: 'L', statue: '', knots: 'R', aloft: 'R', pole: 'L', rocker: 'L2', glider: 'L', prentice: 'R', hatter: 'R', lamps: 'L', case: 'L', oiler: 'L' };

export function evening(k) {
  const { r, st, d, size, belt, thigh, POSE, SAY, THROW, add, arm, hand, stand, glance, habit, ebb, rest, on, hang, clear, clasped, place, breathe, posture, stance, carry, qh, J, F, E } = k, up = (t) => lerp(d.hipY, d.neckY, t), T = () => r.time, talk = () => r.cur.name === 'talk';
  const eyes = (v) => { if (r.face) r.face.lid = Math.max(r.face.lid, v); };
  Object.assign(POSE, {
    /** Ottoline: straight as her own candle. The pole feels the floor ahead of her; what she turns to you is an ear. */
    taper(b, t, w) {
      const e = ebb(11), hark = habit(13, 4.5, 2), a = (1 - r.lookW) * r.awake * w; stand(b, w, -0.3 + 0.12 * ebb(26), { sway: 0.018, roll: 0.025, apart: 1.05, ahead: [-0.015, 0.03], toes: [0.2, 0.24], heel: 0 }); add(b.chest, -0.04 * w); add(b.neck, 0, 0.13 * e * a); add(b.head, 0.05 * a, 0.26 * e * a, -0.12 * e * a); add(b.head, 0.03 * hark * w, 0.22 * hark * a, -0.1 * hark * a);
      const y = 1.06 * size + 0.02 * wave(T(), 0.23); rest('R', w, 'body', [d.shX + 0.07 * size, y, 0.25 * size], [0.75, -0.6, -0.4], [-0.4, -0.02, 0.92], [0.05, 0.98, -0.2]); r.hold.R.self = true; hand(b, w, 'R', 0.8, 0.55);
      rest('L', w, 'hips', on('L', belt - 0.015 * size, 0.7, 0.02), [0.95, 0.05, -0.6], [-0.4, -0.88, 0.25], [-0.8, 0.25, 0.4]); hand(b, w, 'L', 0.3, 0.2);
      if (!talk() && hark > 0) { rest('L2', w * hark, 'chest', [d.shX + 0.13 * size, up(0.84), 0.39 * size], [0.7, -0.85, -0.1], [0.1, 0.94, 0.32], [-0.95, 0.1, 0.1], 0.05); const c = 0.08 + 0.05 * wave(T(), 0.6); for (const [n, x] of [['curl', c], ['point', c * 0.5]]) { const o = b[n + 'L'].rotation; o.z += (-x * 2.05 - o.z) * hark * w; } } // a palm held up to the warmth, to know where the flame is
    },
    /** The Registrar: hands folded, heels together, as if somebody had just finished drawing her. */
    desk(b, t, w) {
      const nod = habit(15, 3.2, 3); stand(b, w, 0.12 * ebb(31), { sway: 0.012, roll: 0.015, apart: 0.7, toes: [0.3, 0.3], heel: 0 }); glance(b, w, 0.35); add(b.chest, -0.025 * w); add(b.head, (0.035 + 0.05 * nod) * w, 0, (0.045 + 0.05 * nod) * w); const y = belt - 0.055 * size, z = r.girth(y, 0);
      rest('L', w, 'hips', [0.022, y, z + 0.036], [1, -0.35, 0.1], [-0.8, -0.6, 0.04], [0.06, 0.7, 0.55]); rest('R', w, 'hips', [0.024, y + 0.014, z + 0.036 + 0.044 * d.hand], [1, -0.35, 0.1], [-0.8, -0.6, -0.03], [0.06, 0.7, 0.55]); hand(b, w, 'L', 0.16); hand(b, w, 'R', 0.2, 0.14);
    },
    /** Hollis: all his weight on the pole. About every nine seconds sleep has him for half of one, and he takes himself back. */
    drowse(b, t, w) {
      const x = (T() + 3) % 9.2, a = r.awake, n = sm(0.2, 1.7, x) * (1 - sm(2.2, 2.34, x)) * a, start = bump(clamp((x - 2.2) / 0.9, 0, 1), 0, 0.2, 1) * a; r.slack = 0.45 * n; stand(b, w, -0.5 + 0.2 * ebb(23) - 0.3 * n, { sway: 0.045, roll: 0.06, turn: -0.1, tip: 0.03, apart: 1.2, ahead: [0.1, -0.02], toes: [0.36, 0.22], heel: 0.06 }); glance(b, w, 0.6 * (1 - n)); eyes(n * 1.15);
      add(b.spine, 0.07 * n * w); add(b.chest, (0.1 * n - 0.08 * start) * w, 0, -0.05 * n * w); add(b.neck, 0.16 * n * w); add(b.head, (0.03 + 0.42 * n - 0.16 * start) * w, 0.12 * start * w, (-0.05 - 0.12 * n) * w); for (const q of LR) b['sh' + q].position.y += (0.024 * start - 0.014 * n) * size * w;
      rest('R', w, 'body', [d.shX * 0.86, (1.2 - 0.03 * n) * size, 0.27 * size], [0.85, -0.35, -0.3], [-0.55, 0.1, 0.83], [0, 1, 0]); r.hold.R.self = true; hand(b, w, 'R', 0.86, 0.8); hang(b, w, 'L', 0.03 * ebb(17) - 0.25 * start, 0.3 + 0.35 * start, 0.02 + 0.12 * start, 0.28 - 0.2 * start);
    },
    /** Dorrit: tray at the shoulder, kettle at the knee, something under the arm, and one foot already on its way. */
    load(b, t, w) {
      const go = pos(ebb(9, 1)), tap = go * pos(S(T() * PI2 * 2.1)) * r.awake, k0 = 0.6 * ebb(7.5); stand(b, w, k0, { sway: 0.034, roll: 0.055, turn: 0.05 * ebb(6), back: -0.01, apart: 1.25, ahead: [0.03, 0.02], toes: [0.36, 0.36], heel: 0.05, lift: [-0.43 * tap * pos(-k0), -0.43 * tap * pos(k0)] }); glance(b, w, 1.2); add(b.chest, -0.03 * w); add(b.head, 0, -0.04 * w, -0.04 * ebb(6.7) * w);
      rest('L', w, 'chest', [d.shX + 0.115 * size, d.shY - 0.05 * size, 0.17 * size], [0.55, -0.9, -0.15], [0.3, 0.02, 0.95], [0.95, 0, -0.3], 0.07); r.hold.L.self = true; hand(b, w, 'L', -0.04, -0.06, 0, 0.1);
      hang(b, w, 'R', -0.06 + 0.02 * ebb(7.5), 0.34, 0.05, 0.92);
    },
    /** Jory: up on their toes, a thumb by the hook, eyes on the wires; the goggles never sit right. */
    perch(b, t, w) {
      const g = talk() ? 0 : habit(8.4, 2.4, 1), sky = habit(12.5, 3.2, 6) * (1 - r.lookW), hop = pos(wave(T(), 0.8)) * (1 - g), k0 = 0.8 * ebb(6.2); stand(b, w, k0, { sway: 0.044, roll: 0.085, turn: 0.13 * ebb(9.3), apart: 1.35, ahead: [-0.03, 0.1], toes: [0.3, 0.34], heel: 0.34, lift: [0.09 * hop * pos(k0), 0.09 * hop * pos(-k0)] }); glance(b, w, 1.5); add(b.chest, -0.05 * w, 0, 0.03 * k0 * w); add(b.head, (-0.05 - 0.26 * sky + 0.08 * g) * w, 0.2 * sky * w, 0.05 * ebb(5.1) * w);
      const c = r.abs.spare; rest('L', w, 'hips', c ? [Math.abs(c.x) + 0.012, c.y + 0.03, c.z + 0.02] : on('L', belt, 1, 0.02), [0.95, 0.1, -0.6], [-0.35, -0.82, 0.4], [-0.6, 0.5, 0.6]); hand(b, w, 'L', 0.62, 0.5);
      hang(b, w * (1 - g), 'R', 0.05 * ebb(4.3), 0.4 + 0.12 * ebb(3.9), 0.03, 0.26); if (g > 0) { arm(b, w * g, 'R', -0.7, 0.5, 1.9); rest('R', w * sm(0.25, 1, g), 'head', [0.12, d.chin + 0.76 * d.hd + 0.006 * wave(T(), 2.6), d.headZ + 0.36 * d.hd], [0.9, -0.5, -0.05], [-0.42, 0.84, -0.34], [-0.55, -0.5, -0.66], 0.05); r.hold.R.self = true; hand(b, w * g, 'R', 0.42, 0.3); }
    },
    /** Blott: a week of paper against his chest, knees together, and a finger for the bridge of his glasses. */
    stamp(b, t, w) {
      const g = talk() ? 0 : habit(7.8, 1.9, 2), start = habit(16, 1.1, 9), k0 = 0.3 * ebb(8); stand(b, w, k0, { sway: 0.02, roll: 0.03, turn: 0.06 * ebb(5.4), apart: 0.92, ahead: [0.02, 0], toes: [-0.02, 0.06], heel: 0.1, lift: [0.12 * start, 0.12 * start] }); glance(b, w, 1.5); add(b.chest, (0.05 - 0.05 * start) * w); add(b.head, 0.04 * w, 0.1 * start * w, 0.05 * ebb(6.6) * w); for (const q of LR) b['sh' + q].position.y += (0.012 + 0.012 * start) * size * w;
      const y = up(0.5), z = r.girth(y, 0.15) + 0.075; rest('L', w, 'chest', [0.035, y, z], [0.85, -0.65, -0.1], [-0.78, 0.55, 0.12], [0.5, 0.78, 0.1], 0.06); r.hold.L.self = true; hand(b, w, 'L', 0.12, 0.08);
      rest('R', w, 'hips', on('R', belt - 0.05 * size, 1.2, 0.05), [0.95, 0.1, -0.5], [-0.12, -0.86, 0.46], [-0.4, 0.4, 0.8]); hand(b, w, 'R', 0.4 + 0.08 * wave(T(), 1.9) * pos(ebb(5)), 0.24);
      if (g > 0) { rest('R2', w * g, 'head', [0.012, d.chin + (0.36 + 0.03 * S(g * 3)) * d.hd, d.headZ + 0.48 * d.hd], [0.8, -0.75, -0.05], [-0.42, 0.88, -0.2], [0.3, 0.3, -0.9], 0.105); for (const [n, x] of [['curl', 0.86], ['point', 0.06]]) { const o = b[n + 'R'].rotation; o.z += (x * 2.05 - o.z) * g * w; } add(b.head, 0.05 * g * w); }
    },
    /** Marnie: as the handbook has it. Feet apart, hands behind her, chin level, eyes left, eyes right. */
    duty(b, t, w) {
      const rock = pos(wave(T(), 0.13)) ** 4 * r.awake, e = ebb(7), busy = talk() ? 1 - ramp01(t, 0, 0.45) : r.was === 'talk' || r.fresh ? ramp01(t, 0.2, 0.75) : 1; stand(b, w, 0.1 * ebb(25), { sway: 0.014, roll: 0.012, back: -0.008, apart: 1.75, toes: [0.34, 0.34], heel: 0, lift: [0.2 * rock, 0.2 * rock] }); add(b.chest, -0.055 * w); add(b.neck, 0, 0.1 * e * (1 - r.lookW) * r.awake * w); add(b.head, 0.01 * w, 0.2 * e * (1 - r.lookW) * r.awake * w);
      clasped(b, w, busy, belt - 0.01);
    },
    /** Silas: he and the pole hold each other up. */
    punt(b, t, w) {
      const k0 = 0.7 + 0.12 * ebb(29), y = 0.98 * size + 0.006 * ebb(29); stand(b, w, k0, { sway: 0.05, roll: 0.06, turn: -0.16, tip: 0.04, apart: 1.0, ahead: [-0.05, 0.12], aside: [0.02, 0.06], toes: [0.22, 0.36], heel: 0.3 }); glance(b, w, 0.5); add(b.chest, 0.03 * w); add(b.head, 0.03 * w, -0.08 * w, 0.07 * w);
      rest('R', w, 'body', [0.17 * size, y, 0.27 * size], [0.9, -0.4, -0.35], [-0.6, 0.02, 0.8], [0.05, 1, 0]); rest('L', w, 'body', [-0.15 * size, y + 0.15, 0.285 * size], [0.75, -0.6, 0.15], [-0.85, 0.1, 0.42], [0.1, 0.96, 0.1]); r.hold.R.self = r.hold.L.self = true; hand(b, w, 'R', 0.86); hand(b, w, 'L', 0.84);
    },
    /** A clerk with a ledger: writes a line, looks at nothing, writes a line. */
    ledger(b, t, w) {
      const blank = habit(11, 4.2, 1), jot = 1 - blank, c = T() * PI2 * 1.5, s = jot * S(c) * (0.6 + 0.4 * S(c * 0.31)); stand(b, w, 0.35 * ebb(18), { sway: 0.022, roll: 0.035, apart: 1.05, toes: [0.24, 0.24], heel: 0.04 }); glance(b, w, 0.4); eyes(0.35 * blank); add(b.head, (0.2 * jot * (1 - 0.8 * r.lookW) - 0.05 * blank) * w, -0.04 * w, 0.05 * blank * w); const y = up(0.42), z = r.girth(y, 0) + 0.13 * size;
      rest('L', w, 'chest', [0.05, y, z], [0.8, -0.75, -0.2], [-0.95, 0.03, 0.28], [0, 0.45, 0.88], 0.05); hand(b, w, 'L', 0.16, 0.1); rest('R', w, 'chest', [0.015 + 0.014 * s, y + lerp(0.13, 0.068, jot), z + 0.02], [0.85, -0.7, -0.15], [-0.6, lerp(0.2, -0.45, jot), 0.66], [-0.5, 0.75, -0.35], 0.05); hand(b, w, 'R', 0.62, 0.46);
    },
    /** Caldis out of his cell: one hand has hold of the other arm, where the glass is, as if it might leave. */
    worn(b, t, w) {
      const k0 = -0.35 + 0.12 * ebb(25), f = 0.24 + 0.06 * wave(T(), 0.17); stand(b, w, k0, { sway: 0.024, roll: 0.035, turn: 0.1, tip: 0.03, apart: 0.9, ahead: [0.02, -0.01], toes: [0.1, 0.2], heel: 0.04 }); glance(b, w, 0.4); add(b.spine, 0.05 * w); add(b.chest, 0.06 * w, 0.05 * w); add(b.head, 0.09 * w, 0.05 * w, -0.06 * w); for (const q of LR) b['sh' + q].position.y += 0.01 * size * w;
arm(b, w, 'R', -0.2, clear() + 0.02, 0.92, -0.42, 0.1); hand(b, w, 'R', f, f * 0.6, 0.05, 0.05); const a = r.abs.foreR, h = r.abs.handR; rest('L', w, 'foreR', [lerp(a.x, h.x, 0.3) + 0.004, lerp(a.y, h.y, 0.3), a.z + 0.052], [0.9, -0.7, 0.35], [-0.72, 0.62, -0.1], [0.62, 0.66, 0.2], 0.06); r.hold.L.self = true; hand(b, w, 'L', 0.42, 0.36);
    },
  });
  Object.assign(SAY, { taper: ['L', 0.12, 0.45, 0.31, [0.3, 0.2, 0.93], [0.7, 0.62, -0.3], 0.1, 0.6], desk: ['R', 0.06, 0.36, 0.26, [0.3, 0.24, 0.92], [0.85, 0.35, -0.3], 0.14, 0.4], drowse: ['L', 0.12, 0.3, 0.3, [0.34, 0.02, 0.94], [0.85, 0.45, -0.25], 0.18, 0.6], load: ['R', 0.12, 0.2, 0.24, [0.2, -0.3, 0.9], [-0.2, 0.9, 0.3], 0.92, 0.7], perch: ['R', 0.16, 0.62, 0.28, [0.45, 0.5, 0.74], [-0.4, 0.8, -0.35], 0.05, 1.9], stamp: ['R', 0.1, 0.55, 0.27, [0.25, 0.6, 0.75], [-0.6, 0.65, -0.35], 0.3, 1.3], duty: ['R', 0.12, 0.42, 0.33, [0.1, 0.05, 0.99], [-0.35, 0.93, 0], 0.5, 0.7], punt: ['L', -0.02, 0.3, 0.32, [0.1, 0.1, 0.98], [0.7, 0.6, -0.2], 0.24, 0.4], ledger: ['R', 0.08, 0.5, 0.28, [0.2, 0.5, 0.82], [-0.6, 0.65, -0.35], 0.6, 0.7], worn: ['R', 0.06, 0.12, 0.27, [0.2, 0.0, 0.97], [0.85, 0.42, -0.2], 0.16, 0.35] });
  if (st.kind === 'load') THROW.tray = [[0, 0.1, 1], [-0.3, 0.95, 0], 0.92, 0.92, 0.7, 0.2];
  if (st.kind === 'taper') { const was = r.anims.walk; r.clip('walk', (b, t, c, w) => { was(b, t, c, w); rest('R', w, 'body', [d.shX * 0.8 + 0.04 * C(c * PI2), 0.98 * size, 0.33 * size], [0.7, -0.5, -0.5], [-0.35, -0.2, 0.92], [0.05, 0.95, 0.3]); r.hold.R.self = true; hand(b, w, 'R', 0.8, 0.5); add(b.head, 0.06 * w, 0, 0); }); }

  if (st.kind === 'load') for (const n of ['walk', 'run']) { const was = r.anims[n]; r.clip(n, (b, t, c, w) => { was(b, t, c, w); rest('L', w, 'chest', [d.shX + 0.11 * size, d.shY - 0.04 * size, 0.17 * size], [0.55, -0.9, -0.15], [0.3, 0.02, 0.95], [0.95, 0, -0.3], 0.07); r.hold.L.self = true; for (const f of ['curl', 'point']) b[f + 'L'].rotation.z += (0.1 - b[f + 'L'].rotation.z) * w; const o = b.armR.rotation; o.x *= 0.45; b.foreR.rotation.x += (-0.35 - b.foreR.rotation.x) * w; }); }

  // ---- tired
  const keep = KEEP[st.kind] || '', free = FREE[st.kind] ?? (st.kind === 'heavy' || st.kind === 'ready' ? 'R' : 'R');
  /** Let the hands that hold nothing fall. */
  const loose = (b, w, u) => { for (const q of LR) { const h = r.hold[q]; if (keep.includes(q) || h.w <= 0) continue; if (h.self) arm(b, w * u, q, 0.07, clear(), 0.3, -0.12, -0.35); h.w *= 1 - u; } r.hold.L2.w *= 1 - u; r.hold.R2.w *= 1 - u; };
  const droop = (b, t, w, u, s = 1) => { const br = wave(r.time, 0.17); add(b.spine, (0.08 * u + 0.012 * br * u) * w); add(b.chest, (0.13 * u - 0.03 * br * u) * w, 0, 0.03 * s * u * w); b.chest.scale.z += 0.03 * br * u * w; add(b.neck, 0.2 * u * w, 0, 0.05 * s * u * w); add(b.head, (0.4 * u - 0.02 * br * u) * w, 0.1 * s * u * w, 0.16 * s * u * w); for (const q of LR) b['sh' + q].position.y += (0.006 * br - 0.016) * size * u * w; };
  const off = (u) => { r.awake = 1 - u; eyes(u * 1.3); };
  r.durs.yawn = 3; r.clip('yawn', (b, t, c, w) => {
    const a = ramp01(c, 0.04, 0.4) * (1 - ramp01(c, 0.68, 0.92)), wide = ramp01(c, 0.16, 0.38) * (1 - ramp01(c, 0.6, 0.72)), h = ramp01(c, 0.12, 0.32) * (1 - ramp01(c, 0.7, 0.92)), shake = bump(c, 0.74, 0.84, 0.98) * S(t * 21); r.awake = 1 - a; eyes(a * 1.5 + (c > 0.7 && c < 0.94 ? 0.5 : 0)); stance(b, t, w); if (r.face) r.face.gape = wide;
    add(b.spine, -0.05 * a * w); add(b.chest, -0.11 * a * w); add(b.neck, -0.06 * a * w); add(b.head, -0.2 * a * w, 0.05 * shake * w + (free ? 0 : 0.28 * a * w), 0.05 * a * w); for (const q of LR) b['sh' + q].position.y += 0.022 * size * a * w; b.chest.scale.z += 0.05 * a * w;
    if (free && h > 0) { const q = free[0]; rest(q + '2', w * h, 'head', [0.012, d.chin - 0.03, d.headZ + 0.39 * d.hd + 0.058], [0.75, -0.9, 0.05], [-0.9, 0.42, 0.08], [0.4, 0.9, 0.05], 0.07); const s = SIDE[q]; for (const [n, x] of [['curl', 0.16], ['point', 0.1]]) { const o = b[n + q].rotation; o.z += (-s * x * 2.05 - o.z) * h * w; } }
  });
  // ---- small things people do while somebody tells you so (js/story/gestures.js), laid over standing or sitting: up, and held until the next line
  const one = free === 'L' ? 'L' : 'R', both = !keep, curlTo = (b, q, w, x) => { for (const n of ['curl', 'point']) { const o = b[n + q].rotation; o.z += (-SIDE[q] * x * 2.05 - o.z) * w; } }, small = {
    /** A sleeve across the eyes, twice, and down again for a breath. */
    wipe(b, t, w) {
      const k = t % 3.4, up = sm(0.05, 0.5, k) * (1 - sm(2.3, 2.9, k)), rub = S((k - 0.5) * 5.4) * sm(0.45, 0.6, k) * (1 - sm(2.1, 2.3, k)), s = SIDE[one]; eyes(up * 1.5);
      add(b.chest, 0.07 * up * w); add(b.neck, 0.1 * up * w); add(b.head, 0.2 * up * w, -s * (0.1 + 0.09 * rub) * up * w, -s * 0.06 * rub * up * w); b['sh' + one].position.y += 0.02 * size * up * w;
      if (up > 0) { rest(one + '2', w * up, 'head', [-0.075 + 0.045 * rub, d.chin + 0.36 * d.hd, d.headZ + 0.47 * d.hd + 0.075], [0.95, -0.3, 0.3], [-0.98, 0.1, -0.12], [0.1, 0.95, 0.25], 0.045); curlTo(b, one, up * w, 0.65); }
    },
    /** A small piece of paper, held low in both hands and read from side to side. */
    read(b, t, w) {
      const u = sm(0.05, 0.6, t), line = (t * 0.55) % 1; add(b.chest, 0.06 * u * w); add(b.neck, 0.12 * u * w); add(b.head, 0.26 * u * w, (0.09 - 0.18 * line) * u * w); if (!both) return;
      for (const q of LR) { rest(q + '2', w * u, 'body', [0.055 * size, (0.69 + 0.004 * wave(r.time, 0.2)) * d.H, 0.2 * d.H], [0.9, -0.5, -0.25], [-0.5, 0.5, 0.7], [0.15, 0.6, -0.78], 0.04); curlTo(b, q, u * w, 0.42); }
    },
    /** The same with a letter in them (r.sheet, below): read, or only held while they talk. `reach`: out of the inside of a coat first. */
    letter(b, t, w) { small.read(b, t, w); if (!both) { rest(one + '2', w * sm(0.05, 0.6, t), 'body', [0.05 * size, 0.7 * d.H, 0.23 * d.H], [0.8, -0.6, -0.2], [-0.45, 0.4, 0.8], [0.4, 0.8, -0.4], 0.03); curlTo(b, one, sm(0.05, 0.6, t) * w, 0.35); } },
    holding(b, t, w) { paperHands(b, w, sm(0.05, 0.6, t)); add(b.head, 0.06 * w); },
    reach(b, t, w) {
      const u = sm(1.1, 1.8, t), c = sm(0.05, 0.5, t) * (1 - u); add(b.head, (0.2 * c + 0.1 * u) * w, 0.12 * c * w); if (!both) return;
      if (u > 0) paperHands(b, w, u); else rest('R2', w * c, 'body', [-0.03 * size, 0.76 * d.H, 0.115 * d.H + 0.01 * S(t * 9)], [0.95, -0.35, 0.1], [-0.9, 0.2, 0.1], [0.1, 0.9, 0.3], 0.04); curlTo(b, 'R', Math.max(u, c) * w, 0.42);
    },
    /** An arm held out, and one finger: over there. */
    point(b, t, w) { const u = sm(0.05, 0.45, t), q = both ? 'R' : one; if (!free && keep) return; rest(q + '2', w * u, 'body', [d.shX * 1.5, 0.84 * d.H, 0.34 * d.H], [0.8, -0.6, -0.1], [0.12, 0.1, 1], [-0.5, 0.85, 0], 0.02); const o = b['curl' + q].rotation; o.z += (-SIDE[q] * 2.05 - o.z) * u * w; b['point' + q].rotation.z *= 1 - u * w; },
    /** On her own forearm, with a stub of pencil. */
    write(b, t, w) {
      const u = sm(0.05, 0.6, t), k = S(t * 15) * 0.012 * size, on1 = ((t * 0.4) % 1) * 0.09 * size; add(b.chest, 0.08 * u * w); add(b.neck, 0.14 * u * w); add(b.head, 0.3 * u * w, 0.12 * u * w); if (!both) return;
      rest('L2', w * u, 'body', [-0.07 * size, 0.665 * d.H, 0.185 * d.H], [0.95, -0.15, -0.1], [-0.98, 0.05, 0.15], [0.1, 0.35, 0.93], 0.04); curlTo(b, 'L', u * w, 0.7); rest('R2', w * u, 'body', [-0.02 * size - on1, 0.7 * d.H + k, 0.2 * d.H], [0.85, 0.1, 0.1], [-0.55, -0.62, 0.35], [-0.2, 0.55, 0.6], 0.05); curlTo(b, 'R', u * w, 0.6);
    },
    /** Something held out to you on an open hand. */
    /** Both hands up beside the head: antlers, or paws. */
    antlers(b, t, w) { const u = sm(0.05, 0.4, t); if (!both) return; for (const q of ['L', 'R']) { rest(q + '2', w * u, 'body', [0.14 * d.H, (0.95 + 0.008 * S(t * 7)) * d.H, 0.05 * d.H], [0.9, -0.3, 0.1], [0.25, 1, 0], [0, 0, 1], 0.02); curlTo(b, q, u * w, 0.12); } add(b.chest, 0.1 * u * w); },
    give(b, t, w) { const u = sm(0.05, 0.55, t); add(b.chest, 0.05 * u * w); add(b.head, 0.06 * u * w); if (!free && keep) return; rest(one + '2', w * u, 'body', [0.075 * size, (0.7 + 0.004 * wave(r.time, 0.22)) * d.H, 0.3 * d.H], [0.55, -0.85, -0.1], [-0.12, 0.14, 0.98], [0.97, 0.2, 0.05], 0.03); curlTo(b, one, u * w, 0.16); },
    /** All the way down, and up again. */
    bow(b, t, w) { const u = sm(0.1, 0.7, t) * (1 - sm(1.7, 2.5, t)); add(b.spine, 0.5 * u * w); add(b.chest, 0.32 * u * w); add(b.head, 0.16 * u * w); if (free) rest(one + '2', w * u, 'body', [-0.02 * size, 0.6 * d.H, 0.15 * d.H], [0.9, -0.3, 0], [-0.95, 0.1, 0.1], [0.1, 0.95, 0.2], 0.045); },
    shake(b, t, w) { const k = t % 4.2, u = sm(0.1, 0.3, k) * (1 - sm(1.5, 1.9, k)); add(b.neck, 0, 0.1 * S(k * 8.4) * u * w); add(b.head, 0.06 * u * w, 0.24 * S(k * 8.4) * u * w); },
  };
  const paperHands = (b, w, u) => { if (both) for (const q of LR) { rest(q + '2', w * u, 'body', [0.055 * size, 0.66 * d.H, 0.2 * d.H], [0.9, -0.5, -0.25], [-0.5, 0.5, 0.7], [0.15, 0.6, -0.78], 0.04); curlTo(b, q, u * w, 0.42); } };
  // what is in the hands: r.held (js/story/gestures.js, 'give:envelope'), or the letter itself, between both hands or in one, its face to the face over it
  { const made = {}, a = V(), e = V(), e2 = V(), e3 = V(), LIE = new THREE.Matrix4(), LEAN = new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), 0.45), paint = (c) => toon(c, { side: THREE.DoubleSide, emissive: c, emissiveIntensity: 0.3 }), box = (c, w, h, z, m = new THREE.Group()) => { m.add(new THREE.Mesh(new THREE.BoxGeometry(w, h, z), paint(c))); return m; }, wood = (y, r0, r1, h, m) => { const q = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, 10), paint(0x8a5a3a)); q.position.y = y; m.add(q); }, MAKE = {
    letter() { const g = new THREE.PlaneGeometry(0.17, 0.23, 1, 4), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, (Math.floor(i / 2) % 2) * 0.012); g.computeVertexNormals(); return new THREE.Mesh(g, paint(0xf4efe2)); },
    envelope() { const m = box(0x9aa3ad, 0.22, 0.145, 0.012), s = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.026, 0.012, 12).rotateX(Math.PI / 2), paint(0xb8403a)); s.position.z = 0.01; m.add(s); return m; }, ticket: () => box(0xf4e6bd, 0.15, 0.08, 0.006),
    stamp() { const m = box(0x3a3038, 0.09, 0.03, 0.07); wood(0.06, 0.014, 0.02, 0.1, m); wood(0.12, 0.026, 0.022, 0.04, m); return m; },
  };
  r.after.push((n) => {
    const read = /letter$|holding$|reach$/.test(n), k = read ? r.held || 'letter' : /give$|point$/.test(n) ? r.held : null; for (const q in made) made[q].visible = q === k; if (!k || !MAKE[k]) return; const m = (made[k] ||= r.root.add(MAKE[k]()) && r.root.children.at(-1)), pair = read && both, on = /reach$/.test(n) ? sm(1.05, 1.4, r.cur.t) : sm(0.1, 0.4, r.cur.t), q = /point$/.test(n) && both ? 'R' : one;
    r.root.updateWorldMatrix(true, false); r.bones['hand' + (pair ? 'L' : q)].getWorldPosition(a); if (pair) { r.bones.handR.getWorldPosition(e); a.add(e).multiplyScalar(0.5); } r.bones.head.getWorldPosition(e); e.y -= 0.16; m.position.copy(r.root.worldToLocal(a)); m.scale.setScalar(on || 0.001);
    if (read) { m.position.y += 0.09 * size; m.position.z += 0.045 * size; m.lookAt(e); } else if (k === 'stamp') { const s = SIDE[q], B = r.bones.body; carry(r.bones['hand' + q], B, a.set(-s * 0.034, -0.05, -0.1).multiplyScalar(d.hand), _q); m.position.copy(a.applyQuaternion(B.quaternion).add(B.position)); m.quaternion.setFromEuler(E.set(Math.PI / 2, 0, 0)).premultiply(_q).premultiply(B.quaternion); } else { // its lower edge in the palm, under the thumb, the rest of it leaning up towards whoever is to have it
      const s = SIDE[q], half = k === 'ticket' ? 0.04 : 0.0725, B = r.bones.body; carry(r.bones['hand' + q], B, a.set(-s * (0.02 * d.hand + 0.43 * half), -0.04 * d.hand - 0.9 * half, 0), _q); a.applyQuaternion(B.quaternion).add(B.position); m.position.copy(a);
      m.quaternion.setFromRotationMatrix(LIE.makeBasis(e.set(0, 0, -s), e2.set(0, -1, 0), e3.set(-s, 0, 0))).multiply(LEAN).premultiply(_q).premultiply(B.quaternion); r.bones['thumb' + q].rotation.y -= s * 0.5 * on;
    }
  }); }
  for (const [n, f] of Object.entries(small)) for (const [pre, under] of [['', 'idle'], ['sit', 'sit'], ['chair', 'chair']]) r.clip(pre + n, (b, t, c, w) => { r.anims[under](b, t, c, w); f(b, t, w); }, Infinity);
  r.clip('sleep', (b, t, _k, w) => { const n = 0.55 * sm(0.3, 1.3, t) - 0.42 * sm(1.42, 1.62, t) + 0.87 * sm(2.1, 3.7, t), u = sm(2.1, 4.2, t); off(Math.max(u, sm(0.3, 1.3, t) * (1 - sm(1.42, 1.6, t)) * 0.8)); r.slack = 0.9 * u; stance(b, t, w); loose(b, w, u); droop(b, t, w, n); });
  /** Hips over a floor or a seat at height y, back to z; feet: for each leg [ahead, aside, sole up]. */
  const seatOn = (b, w, y, z, tip, feet, rise) => { qh.setFromEuler(E.set(tip, 0, 0)); b.hips.position.y += (y - d.hipY) * w; b.hips.position.z += z * w; add(b.hips, tip * w); for (const [i, q] of LR.entries()) { const s = SIDE[q], [a, o, heel = 0] = feet[i]; J.set(s * d.hipX, -0.03, 0).applyQuaternion(qh); J.y += y + 0.03; J.z += z; place(b, w, q, J, F.set(s * d.hipX * o, d.ankY * (heel < 0 ? 0.72 : 1) + 0.002, a * size), s * (0.12 + 0.1 * (o - 1)), heel, rise); } };
  const lap = (q, b, w, y = 0.5) => { rest(q, w, 'leg' + q, [d.hipX - 0.012, lerp(d.kneeY, d.hipY, y), Math.max(0.09 * size, r.girth(lerp(d.kneeY, d.hipY, y), 0, d.hipX * (q === 'L' ? 1 : -1), /^leg/)) + 0.022], [0.95, -0.1, -0.4], [-0.3, -0.93, 0.12], [-0.93, 0.25, 0.2], 0.05); r.hold[q].self = true; hand(b, w, q, 0.26, 0.2); };
  r.clip('sleeplean', (b, t, _k, w) => {
    const u = sm(0.2, 2.4, t); off(u); breathe(b, r.time, w); stand(b, w, 0.3, { sway: 0.03, roll: 0.05, turn: 0.05, tip: -0.13, back: 0.17, apart: 1.3, ahead: [0.17, 0.25], toes: [0.22, 0.4], heel: 0, dip: 0.012 }); add(b.spine, -0.02 * w); add(b.chest, 0.05 * w); droop(b, t, w, u * 0.92, -1);
    for (const q of LR) if (keep.includes(q) && !['clasp', 'desk', 'duty', 'undone', 'knots'].includes(st.kind)) hang(b, w, q, -0.1, 0.4, 0.03, 0.85); else if (q === 'L') { arm(b, w, q, 0.07, clear(), 0.3, -0.12, -0.35); rest(q, w, 'hips', on(q, belt + 0.01, 0.12, 0.022), [0.95, -0.2, -0.1], [-0.92, -0.32, 0.05], [0, 0.75, 0.5]); hand(b, w, q, 0.24, 0.18); } else hang(b, w, q, 0.06, 0.18, 0.02, 0.2);
  });
  r.clip('sleepsit', (b, t, _k, w) => { const u = sm(0.2, 2, t); off(u); breathe(b, r.time, w); seatOn(b, w, 0.105 * size, -0.06 * size, -0.3, [[0.68, 1.5, -0.7], [0.4, 1.9]], 3); add(b.spine, 0.2 * w); add(b.chest, 0.14 * w); droop(b, t, w, u, 1); for (const q of LR) arm(b, w, q, -0.3, 0.3, 0.5, 0); lap('L', b, w, 0.62); lap('R', b, w, 0.7); });
  r.clip('cell', (b, t, _k, w) => {
    const g = ebb(16), look = habit(14, 5, 3) * (1 - r.lookW); breathe(b, r.time, w, 1.3); seatOn(b, w, 0.105 * size, -0.05 * size, -0.2, [[0.27, 1.25], [0.72, 1.35, -0.75]], 4); add(b.spine, 0.1 * w, 0, 0.02 * g * w); add(b.chest, 0.08 * w, 0.06 * w); add(b.neck, -0.02 * w); add(b.head, (0.1 - 0.3 * look) * w, (0.12 * g + 0.16 * look) * w, (0.06 + 0.05 * g) * w);
    for (const q of LR) arm(b, w, q, -0.5, 0.35, 0.5, 0); rest('L', w, 'legL', [d.hipX - 0.005, d.kneeY - 0.045 * size, 0.035 * size], [0.95, 0.1, -0.3], [-0.2, -0.55, -0.8], [-0.95, 0.25, 0.05], 0.05); r.hold.L.self = true; hand(b, w, 'L', 0.24 + 0.05 * wave(r.time, 0.13), 0.14); lap('R', b, w, 0.72);
  });
  /** On one knee before a keyhole, both hands at it. */
  r.clip('kneel', (b, t, _k, w) => { const f = S(t * 13) * sm(-0.2, 0.5, S(t * 1.7)), y = d.hipY - d.kneeY + 0.06 * size; breathe(b, r.time, w); seatOn(b, w, y, -0.02 * size, 0.06, [[0.42, 1.2], [-0.4, 1, 0.9]], 0); add(b.spine, 0.1 * w, -0.06 * w); add(b.chest, 0.08 * w); add(b.neck, 0.08 * w); add(b.head, 0.08 * w, 0.1 * f * w, 0.1 * w); for (const q of LR) { arm(b, w, q, -0.7, 0.2, 1.1, 0); rest(q + '2', w, 'body', [q === 'R' ? 0.012 * size : 0.03 * size, y + 0.33 * size + (q === 'R' ? 0.012 * f : 0), 0.34 * size], [0.8, -0.6, -0.2], [-0.35, 0.12, 0.92], [0.15, 0.95, 0.2], 0.03); } hand(b, w, 'R', 0.7, 0.4); hand(b, w, 'L', 0.55, 0.45); }, Infinity);
  /** A door handle: a hand to it, and down. */
  r.clip('turn', (b, t, c, w) => { const u = sm(0.05, 0.55, t), k = sm(0.6, 1, t), out = sm(1.6, 2.4, t); r.anims.idle(b, t, c, w); add(b.chest, 0.05 * u * w, -0.1 * u * w); add(b.head, 0.14 * u * (1 - out) * w); rest('R2', w * u, 'body', [0.3, 1.24 - 0.13 * k, 0.42 - 0.05 * out], [0.7, -0.75, -0.1], [-0.3, -0.12 - 0.25 * k, 0.93], [-0.75, 0.6, 0.2], 0.035); hand(b, u * w, 'R', 0.78, 0.7); }, Infinity);
  r.clip('chair', (b, t, _k, w) => { const g = ebb(13); posture(b, w); breathe(b, r.time, w); seatOn(b, w, 0.42 + 0.085 * size, -0.06 * size, -0.05, [[0.34, 1.25], [0.31, 1.3]], 1.8); add(b.spine, (0.05 + (st.slump || 0)) * w); add(b.chest, 0.03 * w); glance(b, w, 0.9); add(b.head, 0, 0, 0.03 * g * w); for (const q of LR) { arm(b, w, q, -0.4, 0.3, 0.7, 0); lap(q, b, w, 0.42); } });
  if (st.seat) { const sat = (b, t, w) => POSE.seated(b, t, w); for (const n of ['sleep', 'sleeplean', 'sleepsit']) r.clip(n, (b, t, _k, w) => { const u = sm(0.3, 2.4, t); off(u); breathe(b, r.time, w); sat(b, t, w); droop(b, t, w, u); }); for (const n of ['cell', 'chair']) r.clip(n, (b, t, _k, w) => { breathe(b, r.time, w); sat(b, t, w); }); }

  // ---- Hollis goes out like a candle: three times nearly, and then all of him
  if (st.kind === 'drowse') r.clip('sleep', (b, t, _k, w) => {
    const n = 0.4 * sm(0.2, 1.2, t) - 0.34 * sm(1.3, 1.46, t) + 0.6 * sm(2.1, 3.3, t) - 0.4 * sm(3.4, 3.62, t) + 0.74 * sm(4.4, 6.4, t), u = sm(4.4, 7.2, t), two = sm(2.2, 3.2, t); off(Math.min(1, n * 1.3)); r.awake = 0; r.slack = 0.35 * n + 1.1 * u; stance(b, t, w); droop(b, t, w, n, -1); add(b.hips, 0.05 * u * w, 0, -0.05 * u * w);
    r.hold.R.at.y -= 0.05 * u * size; arm(b, w * two, 'L', -0.4, 0.2, 0.9, 0); rest('L', w * two, 'body', [-d.shX * 0.8, (1.33 - 0.06 * u) * size, 0.285 * size], [0.7, -0.75, 0.1], [-0.85, 0.1, 0.45], [0.1, 0.96, 0.1]); r.hold.L.self = true; hand(b, w * two, 'L', 0.55);
  });
  if (st.kind === 'desk' || st.kind === 'undone') tea(k);
  if (st.kind === 'stamp') papers(k);
}

/** The Registrar's tea. Pot and cup are made the first time she is asked; the pot is hers, the cup is for you. */
function tea(k) {
  const { r, d, size, add, hand, rest, stance, carry, belt } = k; let set = null;
  const make = () => {
    const y = 1, por = 0xf1f0ee, band = 0x8d929f, dk = 0x6c7280, am = 0xb86a24; r.joint('pot', 'body', 0, y, 0.5); r.joint('cup', 'body', 0.4, y, 0.5); r.joint('pour', 'body', 0.2, y, 0.5); const sc = new Sculpt(r), P = (x, v, z = 0) => V(x, y + v, 0.5 + z);
    // the pot: the bone is where the fingers go round the handle, the spout points to her left
    sc.lathe(P(0.085, -0.055), V(0, 1, 0), V(0, 0, 1), [[0, 1e-4], [0, 0.034], [0.012, 0.05], [0.04, 0.062], [0.068, 0.054], [0.086, 0.034], [0.09, 0.036], [0.1, 0.022], [0.106, 1e-4]], { n: 11, w: 'pot', col: (i) => (i === 3 ? band : i === 5 ? dk : por) }); sc.prim(new THREE.SphereGeometry(0.0095, 6, 4), { m: at(0.085, y + 0.058, 0.5), col: PAL.brass, w: 'pot' });
    sc.tube([P(0.135, -0.03), P(0.165, -0.008), P(0.182, 0.026), P(0.196, 0.034)], [0.016, 0.0115, 0.0085, 0.0075], { n: 6, col: (i) => (i > 2 ? dk : por), w: 'pot', cap: [0, 0] }); sc.tube([P(0.034, 0.02), P(0.01, 0.026), P(-0.002, 0.004), P(0.008, -0.026), P(0.032, -0.03)], Array(5).fill(0.0062), { n: 5, col: dk, w: 'pot', cap: [0, 0] });
    const c = (rows, col) => sc.lathe(P(0.4, 0), V(0, 1, 0), V(0, 0, 1), rows, { n: 11, w: 'cup', col }); c([[0.006, 1e-4], [0.0, 0.03], [0.004, 0.05], [0.012, 0.062], [0.009, 0.05], [0.007, 1e-4]], (i) => (i === 2 ? band : por)); c([[0.008, 1e-4], [0.008, 0.018], [0.016, 0.028], [0.046, 0.04], [0.045, 0.036], [0.036, 0.034], [0.036, 1e-4]], (i) => (i > 4 ? am : i === 2 ? por : i === 3 ? band : por)); sc.tube([P(0.436, 0.04), P(0.458, 0.036), P(0.456, 0.02), P(0.432, 0.02)], Array(4).fill(0.0042), { n: 4, col: por, w: 'cup', cap: [0, 0] });
    sc.tube([P(0.2, 0), P(0.2, -0.5), P(0.2, -1)], [0.0045, 0.0035, 0.0042], { n: 5, col: am, w: 'pour', cap: [0, 0], ink: false }); const g = new THREE.Group(); r.root.add(g); sc.build(g, { sphere: new THREE.Sphere(V(0, 1, 0.2), 1) }); return g;
  };
  const was = r.play; r.play = function (name, o) { if (name === 'tea' && !set) set = r._late(make); return was.call(this, name, o); };
  r.durs.tea = Infinity; let tilt = 0, flow = 0;
  r.clip('tea', (b, t, _k, w) => {
    const u = sm(0, 0.9, t), p = sm(1.0, 1.5, t) * (1 - sm(3.0, 3.5, t)), done = sm(3.3, 4.3, t); stance(b, t, w); tilt = 0.72 * p; flow = sm(1.35, 1.5, t) * (1 - sm(3.02, 3.14, t)); add(b.head, (0.2 * u * (1 - done)) * w, 0.1 * u * (1 - done) * w, (0.05 * done) * w); add(b.chest, 0.03 * u * w);
    const y = belt + 0.05 * size; rest('L2', w * u, 'body', [lerp(0.07, 0.05, done), y + 0.1 * done * size, lerp(0.3, 0.44, done) * size], [0.75, -0.8, -0.2], [-0.5, 0.02, 0.86], [0.86, 0, 0.5], 0.06); rest('R2', w * u, 'body', [lerp(0.1, d.shX + 0.12, done), lerp(y + (0.2 + 0.05 * p) * size, belt - 0.13 * size, done), lerp(0.33, 0.16, done) * size], [0.85, -0.55, -0.1], [lerp(-0.3, 0, done), lerp(0, -0.5, done), 0.95], [0.02, 1, lerp(0.05, 0.4, done)], 0.066);
    for (const [q, s, c] of [['L', 1, 0.05], ['R', -1, 0.9]]) for (const n of ['curl', 'point']) { const o = b[n + q].rotation; o.z += (-s * c * 2.05 - o.z) * u * w; }
  });
  r.after.push((n) => {
    if (!set) return; const b = r.bones, on = n === 'tea' && r.cur.t > 0.12, s = on ? sm(0.12, 0.4, r.cur.t) : 0; set.visible = on; if (!on) return;
    carry(b.handR, b.body, _p.set(0.012, -0.066 * d.hand, 0.018), _q); b.pot.position.copy(_p); b.pot.quaternion.setFromEuler(_e.set(0, 0, -tilt)); b.pot.scale.setScalar(s); carry(b.handL, b.body, _v.set(-0.032 * d.hand, -0.066 * d.hand, 0), _q); b.cup.position.copy(_v); b.cup.quaternion.identity(); b.cup.scale.setScalar(s);
    const tip = V(0.198, 0.032, 0).applyEuler(b.pot.rotation).add(_p); b.pour.position.copy(tip); b.pour.scale.set(flow || 1e-3, Math.max(0.001, flow * (tip.y - _v.y - 0.03)), flow || 1e-3);
  });
}

/** Blott's papers: six of them are loose, and know it. */
function papers(k) {
  const { r, d, size, add, arm, hand, rest, stand, stance, posture, breathe, carry } = k, N = 6, fly = Array.from({ length: N }, (_, i) => ({ p: V(), v: V(), out: false, back: 0, a: i * 2.4, q: new THREE.Quaternion() })), flat = new THREE.Quaternion();
  r.durs.drop = 5.2; r.clip('drop', (b, t, c, w) => {
    const jump = bump(t / 0.7, 0, 0.35, 1), grab = sm(0.25, 0.5, t) * (1 - sm(1.35, 1.7, t)), low = sm(1.7, 2.3, t) * (1 - sm(4.0, 4.7, t)), sag = bump(t / 3, 0.4, 0.55, 0.75), hug = sm(4.1, 4.7, t); posture(b, w); breathe(b, r.time, w); stand(b, w, 0.2 * S(t * 7) * grab, { sway: 0.05, roll: 0.05, tip: 0.05 + 0.42 * low, dip: (0.02 * jump + 0.4 * low) * size, back: 0.1 * low * size, apart: 1.25, ahead: [0.06 + 0.12 * low, -0.06 * low], toes: [0.2, 0.25], heel: 0, lift: [0, 0.7 * low + 0.3 * jump] });
    add(b.spine, (-0.1 * jump + 0.1 * grab + 0.08 * sag + 0.34 * low) * w, 0.16 * S(t * 9) * grab * w); add(b.chest, (-0.08 * jump + 0.16 * low) * w); add(b.head, (0.22 * grab + 0.3 * sag + 0.05 * low - 0.1 * jump) * w, 0.24 * S(t * 9 + 0.6) * grab * w + 0.2 * S(t * 2.4) * low * w); for (const q of LR) { b['sh' + q].position.y += (0.03 * jump - 0.02 * sag) * size * w; arm(b, w, q, -0.3, 0.3, 0.9, 0); }
    const f = S(t * 11), g = C(t * 11), sw = S(t * 4.2); // snatching at the air, then sweeping the floor
    rest('L', w * Math.max(grab, low, hug), 'body', [lerp(lerp(0.2 + 0.08 * g, 0.14, low), 0.035, hug), lerp(lerp(1.15 + 0.14 * f, 0.55, low), d.neckY - 0.17, hug) * (hug ? 1 : size), lerp(lerp(0.36, 0.34, low), r.girth(d.neckY - 0.2, 0.15) + 0.09, hug)], [0.85, -0.6, -0.1], [lerp(-0.4, -0.78, hug), lerp(lerp(0.5, -0.1, low), 0.55, hug), lerp(0.7, 0.12, hug)], [0.5, 0.78, 0.1]); rest('R', w * Math.max(grab, low), 'body', [lerp(0.22 - 0.08 * g, 0.12 + 0.2 * sw, low), lerp(1.15 - 0.14 * f, 0.075, low) * size, lerp(0.36, 0.5, low) * size], [0.85, 0.1, -0.5], [lerp(-0.2, -0.3, low), lerp(0.5, -0.62, low), 0.75], [-0.7, 0.5, 0.4]); hand(b, w, 'L', 0.2); hand(b, w, 'R', lerp(0.25 + 0.4 * (f > 0 ? 1 : 0), 0.3, low));
  });
  r.after.push((n, dt) => {
    const b = r.bones, on = n === 'drop', t = r.cur.t, s = Math.min(dt, 0.04); if (!b.sheet0) return; flat.setFromUnitVectors(r.sheetN, UP); carry(b.stack.parent, b.body, _p.copy(b.stack.position), _q); _q.multiply(b.stack.quaternion);
    for (const [i, f] of fly.entries()) {
      const o = b['sheet' + i], go = 0.12 + i * 0.075, home = 2.55 + i * 0.24; if (on && t >= go && t < go + 0.3 && !f.out && t < home) { f.out = true; f.back = 0; f.p.copy(_p).add(b.body.position); f.v.set(S(f.a) * 0.9, 1.9 + 0.35 * C(f.a * 3), 0.75 + 0.55 * C(f.a)); f.q.copy(_q); } // body bone and root lie on top of each other here, all but the height
      if (f.out && (!on || t > home)) { f.back = Math.min(1, f.back + dt * 3.4); if (f.back >= 1) f.out = false; }
      if (!f.out) { o.position.copy(_p).add(_v.set((i % 3 - 1) * 0.006, (i % 2) * 0.007, 0.0).applyQuaternion(_q)); o.quaternion.copy(_q); continue; }
      const y0 = 0.014 + i * 0.002; if (f.p.y > y0) { f.v.multiplyScalar(Math.exp(-2.6 * s)); f.v.y -= 3.1 * s; f.p.addScaledVector(f.v, s); f.p.x += S(t * 5 + f.a) * 0.55 * s; f.p.z += C(t * 4.3 + f.a * 2) * 0.3 * s; if (f.p.y < y0) f.p.y = y0; f.q.slerp(_q2.setFromEuler(_e.set(0.6 * S(t * 5 + f.a), f.a, 0.5 * C(t * 4 + f.a), 'YXZ')).multiply(flat), 1 - Math.exp(-5 * s)); } else f.q.slerp(_q2.setFromEuler(_e.set(0, f.a, 0)).multiply(flat), 1 - Math.exp(-14 * s));
      const e = sm(0, 1, f.back); o.position.copy(f.p).sub(b.body.position).lerp(_p, e); o.quaternion.copy(f.q).slerp(_q, e);
    }
  });
}
