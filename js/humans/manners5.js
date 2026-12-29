// The Rime: how its people carry themselves, and what anybody does in the cold. Laid over person.js in the same way as manners.js and its fellows.
//
// Clips everybody has, held until the next one is asked for (every one of them also as 'sit...' and 'chair...', like the gestures of manners3.js):
//   jar         the jar in both hands, looked at           listen      the jar held to an ear: the head goes over to it, the eyes shut
//   shiver      arms round themselves, teeth going         warm        palms to a stove 0.5 m in front of the root, now and then rubbed together
//   openwindow  both hands to a window 0.5 m in front of the root, at breast height: latch, push, hold.  rig.opened 0..1 says how far the push has got (from 1.0 s to 1.9 s)
//   holddoor    a door held open with the left hand, the right one saying after you         skyward     looking straight up, a hand to the crick in the neck
// One shot:  knock (2.4 s: three knocks at 0.55, 0.9 and 1.25 s on something 0.5 m in front of the root, then an ear to it)
// rig.setJar(true | false, hue)   a jar to carry about: both hands hold it in idle, talk, walk, run and on skates. jar and listen bring one by themselves.
import * as THREE from 'three';
import { wave, ramp01 } from '../creatures/rig.js';
import { V, sm, lerp, Sculpt } from './kit.js';
import { buildJar } from './jar.js';

const PI2 = Math.PI * 2, S = Math.sin, C = Math.cos, pos = (x) => Math.max(0, x), LR = ['L', 'R'], SIDE = { L: 1, R: -1 }, _q = new THREE.Quaternion(), _a = V(), _b = V(), _e = new THREE.Euler();
/** Whose hands are never both free, and which one is. */
export const ONE = { pole: 'L', toffee: 'R', jolly: 'R', signhere: 'R', cane: 'L', taper: 'L', drowse: 'L', load: 'R', punt: 'L', worn: 'L', string: 'L', well: 'L', stamp: 'R', still: 'R', heavy: 'R', statue: '', lamps: 'L', case: 'L' };

export function winter(k) {
  const { r, st, d, size, belt, POSE, SAY, add, arm, hand, stand, glance, habit, ebb, rest, on, hang, carry, place, breathe, qh, J, F, E } = k, up = (t) => lerp(d.hipY, d.neckY, t), T = () => r.time, talk = () => r.cur.name === 'talk';
  const fist = (b, w, q, c, p = c) => { const s = SIDE[q]; for (const [n, x] of [['curl', c], ['point', p]]) { const o = b[n + q].rotation; o.z += (-s * x * 2.05 - o.z) * w; } };
  Object.assign(POSE, {
    /** Tansy: gloves on her hips, elbows out. Shakes her head first and nods straight afterwards, whether anybody has asked or not. */
    oven(b, t, w) {
      const c = habit(12, 3.4, 3) * (1 - r.lookW * 0.6), x = ((T() + 3) % 12) / 3.4, no = c * sm(0, 0.1, x) * (1 - sm(0.45, 0.55, x)), yes = c * sm(0.5, 0.6, x); stand(b, w, 0.5 * ebb(15), { sway: 0.026, roll: 0.05, apart: 1.25, toes: [0.32, 0.32], heel: 0.04 }); glance(b, w, 0.9); add(b.chest, -0.03 * w); add(b.head, (0.02 + 0.13 * yes * S(T() * 9)) * w, 0.2 * no * S(T() * 8.5) * w, 0.05 * w);
      for (const q of LR) { rest(q, w, 'hips', on(q, belt - 0.035 * size, 1.42, 0.03), [0.95, 0.1, -0.35], [-0.42, -0.42, 0.62], [-0.05, 0.85, 0.5], 0.075); hand(b, w, q, 0.34, 0.2); }
    },
    /** Odd: one mitten on the pole, up and down on his toes, and every so often a look at the top end to see whether it is still there. */
    pole(b, t, w) {
      const see = talk() ? 0 : habit(9.5, 2.6, 2) * (1 - r.lookW), bob = pos(wave(T(), 0.55)) * (1 - see); stand(b, w, 0.35 * ebb(6), { sway: 0.026, roll: 0.045, turn: 0.08 * wave(T(), 0.17), apart: 1.3, ahead: [0.03, -0.02], toes: [0.2, 0.26], heel: 0.05, lift: [0.22 * bob, 0.22 * bob] }); glance(b, w, 1.2); add(b.chest, (-0.02 - 0.1 * see) * w); add(b.neck, -0.16 * see * w); add(b.head, (0.02 - 0.36 * see) * w, -0.22 * see * w, 0.06 * ebb(5) * w);
      rest('R', w, 'body', [d.shX + 0.19 * size, 0.7, 0.15 * size], [0.8, -0.5, -0.4], [-0.45, 0.02, 0.88], [0.05, 1, 0]); r.hold.R.self = true; hand(b, w, 'R', 0.74); hang(b, w, 'L', 0.06 * wave(T(), 0.33), 0.42, 0.04, 0.36);
    },
    /** Sunniva: never quite still. Round on one hip, round on the other, chin up; and now and then a medal gets a rub. */
    glider(b, t, w) {
      const g = talk() ? 0 : habit(10, 3, 2), k0 = 0.9 * ebb(4.6), e = wave(T(), 0.217); stand(b, w, k0, { sway: 0.055, roll: 0.1, turn: 0.2 * e, apart: 1.3, ahead: [0.05, 0.03], toes: [0.36, 0.36], heel: 0.36, lift: [0.1 * pos(wave(T(), 0.9)) * pos(-k0), 0.1 * pos(wave(T(), 0.9)) * pos(k0)] }); glance(b, w, 1.2); add(b.chest, -0.06 * w, 0.06 * e * w, 0.03 * k0 * w); add(b.head, (-0.05 + 0.2 * g) * w, (-0.08 * e + 0.14 * g) * w, (-0.05 + 0.05 * ebb(4.6, 1)) * w);
      rest('R', w, 'hips', on('R', belt - 0.01 * size, 1.35, 0.016), [0.9, 0.1, -0.55], [-0.2, -0.6, 0.78], [-0.05, 0.8, 0.55]); hand(b, w, 'R', 0.86); hang(b, w, 'L', 0.09 * e, 0.42 + 0.1 * e, 0.06, 0.3); if (g > 0) { const y = up(0.72); rest('L2', w * g, 'chest', [0.055 * size, y + 0.01 * S(T() * 13), r.girth(y, 0.35) + 0.05], [0.85, -0.7, 0], [-0.85, 0.4, 0.12], [0.2, 0.75, 0.55], 0.06); fist(b, w * g, 'L', 0.55, 0.3); }
    },
    /** Miss Pound: the bag at the ready. A dip into it, and there, that one is yours. */
    toffee(b, t, w) {
      const g = talk() ? 0 : habit(10, 5.2, 4), x = ((T() + 4) % 10) / 5.2, dip = g * sm(0.02, 0.16, x) * (1 - sm(0.3, 0.44, x)), out = g * sm(0.32, 0.5, x); r.toffee = Math.max(r.toffee || 0, out); stand(b, w, 0.35 * ebb(17), { sway: 0.022, roll: 0.035, turn: 0.04, apart: 0.95, ahead: [0.03, 0], toes: [0.2, 0.28], heel: 0.06 }); glance(b, w, 0.8); add(b.chest, (-0.02 + 0.04 * out) * w); add(b.head, (0.02 + 0.16 * dip) * w, 0.12 * dip * w, (0.07 - 0.03 * out) * w);
      const Y = belt + 0.1 * size, Z = r.girth(Y, 0.5) + 0.08 * size; rest('L', w, 'chest', [0.13 * size, Y, Z], [0.9, -0.5, -0.25], [-0.55, 0.05, 0.8], [0.05, 1, 0], 0.03); r.hold.L.self = true; hand(b, w, 'L', 0.52, 0.42); hang(b, w, 'R', 0.02 * ebb(9), 0.36, 0.02);
      const m = Math.max(dip, out), L = (x, y) => lerp(x, y, out); if (m > 0) { rest('R2', w * m, 'chest', [L(-0.075, 0.1) * size, L(Y + 0.095, 0.7 * d.H), L(Z + 0.015, 0.37 * size)], [L(0.9, 0.7), L(-0.2, -0.8), L(0.1, -0.1)], [L(-0.6, -0.12), L(-0.78, 0.1), L(0.15, 0.98)], [L(-0.35, 0.95), L(0.4, 0.25), L(0.8, 0.05)], 0.035); fist(b, w * m, 'R', L(0.35, 0.18), L(0.25, 0.1)); }
    },
    /** Granny Tunn: the chair goes, and she goes with it. */
    rocker(b, t, w) {
      const root = r.root, yaw = root.rotation.y, Y = st.seat, y0 = Y + 0.085 * size, R = 1.15, a = r.awake, go = 0.35 + 0.65 * sm(-0.4, 0.4, wave(T(), 0.043)), f = (0.075 * S(T() * PI2 * 0.36) * go * lerp(0.4, 1, a) + 0.05) * w; if (r.rocking === undefined) r.tick((_t, _dt, { bones: b, rocking }) => { if (rocking) { b.skB.rotation.x = 1.25; b.skB.scale.y = 0.4; b.skB2.scale.setScalar(0.02); } r.rocking = false; }); r.rocking = true; // the back of her gown lies on the seat
      if (r.satYaw === undefined || r.satAt.distanceToSquared(root.position) > 0.25) { r.satYaw = yaw; (r.satAt ??= V()).copy(root.position); } let off = Math.atan2(S(yaw - r.satYaw), C(yaw - r.satYaw)); if (Math.abs(off) > 0.95) { r.satYaw += off - Math.sign(off) * 0.95; off = Math.sign(off) * 0.95; } // she turns her head to you, not the chair, for as long as a head will turn
      add(b.body, -f, -off * w, 0); b.body.rotation.order = 'YXZ'; b.body.position.y += R * f * f / 2; add(b.spine, 0, off * 0.22 * w); add(b.chest, 0, off * 0.3 * w); add(b.neck, 0, off * 0.2 * w); add(b.head, f * 0.7, off * 0.28 * w, 0);
      qh.setFromEuler(E.set(-0.14, 0, 0)); b.hips.position.y += (y0 - d.hipY) * w; b.hips.position.z -= 0.1 * size * w; add(b.hips, -0.14 * w); add(b.spine, 0.1 * w); add(b.chest, 0.06 * w); add(b.neck, 0.02 * w); for (const [i, q] of LR.entries()) { const s = SIDE[q]; J.set(s * d.hipX, -0.03, 0).applyQuaternion(qh); J.y += y0 + 0.03; J.z -= 0.1 * size; place(b, w, q, J, F.set(s * d.hipX * 1.3, d.ankY + 0.1, 0.32 * size), s * 0.12, 0, 2.4); }
      glance(b, w, 0.9); const drum = habit(11, 2.6, 5) * (1 - 0.5 * r.lookW); rest('L', w, 'seat', [0.06, 0.66, 0.13], [0.9, 0.1, -0.35], [-0.78, -0.1, 0.55], [0.1, 0.55, 0.8], 0.035); rest('R', w, 'seat', [0.235, 0.625, -0.01], [0.95, 0.05, -0.3], [-0.05, -0.12, 0.98], [-0.95, 0.15, 0.2], 0.03); r.hold.L.self = r.hold.R.self = true; hand(b, w, 'L', 0.2, 0.14); hand(b, w, 'R', 0.3 + 0.16 * drum * S(T() * 15), 0.2 + 0.16 * drum * S(T() * 15 + 1.4));
    },
    /** Thorold: heels together, one white glove on the other, bent a little at the top so that he can hear people. */
    doorman(b, t, w) {
      const e = ebb(13), sigh = pos(S(T() * PI2 / 21 + 1)) ** 14; stand(b, w, 0.14 * ebb(27), { sway: 0.016, roll: 0.014, apart: 0.95, toes: [0.36, 0.36], heel: 0 }); glance(b, w, 0.6); add(b.spine, 0.03 * w); add(b.chest, (0.05 - 0.07 * sigh) * w); add(b.neck, 0.1 * w); add(b.head, (0.08 + 0.05 * sigh) * w, 0.05 * e * (1 - r.lookW) * w, 0.05 * w); for (const q of LR) b['sh' + q].position.y += 0.02 * size * sigh * w;
      const y = belt - 0.06 * size, z = r.girth(y, 0); rest('L', w, 'hips', [0.03, y, z + 0.036], [1, -0.3, 0.2], [-0.8, -0.6, 0.05], [0.06, 0.66, 0.6]); rest('R', w, 'hips', [0.026, y + 0.018, z + 0.036 + 0.046 * d.hand], [1, -0.3, 0.2], [-0.8, -0.6, -0.03], [0.06, 0.66, 0.6]); hand(b, w, 'L', 0.18); hand(b, w, 'R', 0.24, 0.16);
    },
    /** Orrin: the head stays where the sky is. When the crick bites he puts a hand to it, and goes on looking. */
    gaze(b, t, w) {
      const g = talk() ? 0 : habit(11, 4.4, 2); stand(b, w, 0.4 * ebb(22), { sway: 0.026, roll: 0.035, tip: -0.05, back: -0.02, apart: 1.15, ahead: [0.05, -0.03], toes: [0.2, 0.3], heel: 0.06 }); aloft(b, w * lerp(0.35, 1, r.awake), g); hang(b, w, 'L', 0.02 * ebb(12), 0.3, 0.02); hang(b, w, 'R', 0, 0.32); nape(b, w * g);
    },
    /** A buyer with a jar: back on his heels, pleased with it. A pat on the lid now and then. */
    jolly(b, t, w) {
      const g = talk() ? 0 : habit(9.5, 2.8, 2), rock = pos(wave(T(), 0.3)); stand(b, w, 0.3 * ebb(14), { sway: 0.02, roll: 0.03, tip: -0.04, back: -0.015, apart: 1.3, toes: [0.36, 0.36], heel: 0, lift: [0.12 * rock, 0.12 * rock] }); glance(b, w); add(b.chest, -0.05 * w); add(b.head, 0.14 * g * w, 0.24 * g * w, 0.05 * w);
      const y = belt + 0.07 * size, x = r.girth(y, 1.1) + 0.115; rest('L', w, 'chest', [x * 0.9, y, 0.16 * size], [0.9, -0.3, -0.6], [-0.34, 0.06, 0.94], [0.02, 1, 0.02], 0.02); r.hold.L.self = true; hand(b, w, 'L', 0.42, 0.34); hang(b, w, 'R', 0.03 * ebb(8), 0.34, 0.02); if (g > 0) { rest('R2', w * g, 'chest', [-x * 0.76, y + 0.11 + 0.02 * pos(S(T() * 9)), 0.21 * size], [0.9, -0.3, 0.2], [-0.95, -0.1, 0.12], [0.1, 0.1, 0.95], 0.03); fist(b, w * g, 'R', 0.12, 0.08); }
    },
    /** A buyer with a contract: on her toes, and this line here. */
    signhere(b, t, w) {
      const g = talk() ? 0.5 : habit(8, 3.4, 1), tap = pos(S(T() * 10)) * g, y = belt + 0.12 * size, z = r.girth(y, 0.2) + 0.12 * size; stand(b, w, 0.5 * ebb(9), { sway: 0.028, roll: 0.045, apart: 1.1, ahead: [0, 0.05], toes: [0.2, 0.3], heel: 0.14 }); glance(b, w, 0.9); add(b.chest, 0.03 * w); add(b.head, (0.02 + 0.14 * g * (1 - r.lookW)) * w, 0.06 * g * w, -0.05 * w);
      rest('L', w, 'chest', [0.1 * size, y, z], [0.85, -0.7, -0.15], [-0.62, 0.12, 0.75], [0.62, 0.42, 0.55], 0.03); r.hold.L.self = true; hand(b, w, 'L', 0.2, 0.12); hang(b, w, 'R', 0.03 * ebb(7), 0.36, 0.02); if (!talk() && g > 0) { rest('R2', w * g, 'chest', [0.02 * size, y + 0.085 + 0.018 * tap, z + 0.045 * size], [0.9, -0.3, -0.1], [-0.72, -0.5, 0.35], [-0.2, 0.75, 0.5], 0.05); fist(b, w * g, 'R', 0.9, 0.04); }
    },
    /** Somebody very small in a great deal of wool: both mittens under the chin, from one foot to the other. */
    huddle(b, t, w) {
      const k0 = 0.8 * ebb(3.8), j = 0.004 * size * S(T() * 60) * habit(7, 1.6, 1); stand(b, w, k0, { sway: 0.03, roll: 0.05, apart: 1.1, toes: [0.24, 0.24], heel: 0.2 }); glance(b, w, 0.8); add(b.chest, 0.05 * w); add(b.neck, 0.06 * w); add(b.head, 0.02 * w, 0, 0.04 * ebb(9) * w); const y = up(0.62) + j, z = r.girth(up(0.62), 0) + 0.05; rest('L', w, 'chest', [0.024, y, z], [0.9, -0.75, 0.1], [-0.75, 0.6, 0.15], [0.1, 0.5, 0.8], 0.06); rest('R', w, 'chest', [0.024, y - 0.012, z + 0.05 * d.hand], [0.9, -0.75, 0.1], [-0.75, 0.6, 0.1], [0.1, 0.5, 0.8], 0.06); hand(b, w, 'L', 0.4); hand(b, w, 'R', 0.46);
    },
  });
  if (st.kind === 'rocker') { POSE.seated = POSE.rocker; }
  if (st.kind === 'pole') r.after.push((n) => { if (r.bones.cane) r.bones.cane.scale.setScalar(/^(sit|chair|sleep|sledge|cell|openwindow)/.test(n) ? 0.001 : 1); }); // nobody sits down with three metres of ash: it is by the door. And in the pond he is hanging on to it (openwindow: both arms up), so it lies across the hole (js/story/props5.js)
  if (st.up) { r.lookAt = (v) => { r.lookTarget = v ? (r.lookTarget || V()).copy(v).setY(v.y + 30) : null; }; } // he turns to whoever speaks, and goes on looking up
  if (st.kind === 'rocker') r.clip('command', (b, t, c, w) => { const m = ramp01(c, 0.14, 0.32), jolt = S(t * 46) * m * (1 - ramp01(c, 0.32, 0.6)); breathe(b, r.time, w); POSE.rocker(b, t, w); add(b.spine, (-0.06 + 0.2 * m) * w, 0.1 * m * w); add(b.chest, 0.06 * m * w, 0.12 * m * w); add(b.head, (-0.12 * m + 0.012 * jolt) * w, -0.16 * m * w); const u = w * ramp01(c, 0, 0.3); const Y = d.shY - d.hipY + st.seat + 0.02; rest('R2', u, 'body', [0.1, lerp(Y + 0.08, Y - 0.02, m), lerp(0.14, 0.44, m)], [0.7, -0.8, -0.1], [0, lerp(0.8, 0.06, m), 1], [-0.45, 0.88, 0], 0.03); fist(b, u, 'R', 0.95, lerp(0.7, 0, m)); });
  Object.assign(SAY, { oven: ['R', 0.16, 0.46, 0.3, [0.35, 0.3, 0.88], [0.7, 0.6, -0.3], 0.14, 1.5], pole: ['L', 0.13, 0.62, 0.27, [0.35, 0.6, 0.7], [0.65, 0.6, -0.4], 0.04, 1.7], glider: ['L', 0.2, 0.6, 0.3, [0.62, 0.4, 0.66], [0.5, 0.6, -0.6], 0.05, 1.7], toffee: ['R', 0.12, 0.4, 0.31, [0.35, 0.14, 0.92], [0.9, 0.4, -0.2], 0.1, 0.9], rocker: ['R', 0.05, 0.62, 0.3, [0.05, 0.85, 0.5], [-0.9, 0.05, 0.2], 0.92, 1.1],
    doorman: ['R', 0.06, 0.26, 0.36, [0.25, 0.05, 0.96], [0.88, 0.42, -0.2], 0.12, 0.5], gaze: ['L', 0.12, 0.98, 0.3, [0.2, 0.94, 0.3], [-0.8, 0.1, -0.5], 0.3, 1.1], jolly: ['R', 0.2, 0.52, 0.3, [0.6, 0.3, 0.74], [0.6, 0.6, -0.5], 0.06, 1.5], signhere: ['R', 0.12, 0.56, 0.3, [0.2, 0.5, 0.82], [-0.5, 0.7, -0.35], 0.6, 1.2], huddle: ['L', 0.08, 0.5, 0.24, [0.3, 0.5, 0.8], [0.7, 0.5, -0.4], 0.2, 0.8] });

  // ---- anybody
  const one = ONE[st.kind] ?? 'R', both = !(st.kind in ONE) && !(st.kind === 'aloft');
  /** Face to the sky, the back of the neck folded; every so often it bites. */
  const aloft = (b, w, g = 0) => { const bite = habit(7.3, 0.9, 3), tw = wave(T(), 0.06); add(b.spine, -0.05 * w); add(b.chest, -0.1 * w, 0.05 * tw * w); add(b.neck, -0.2 * w, 0.08 * tw * (1 - r.lookW) * w); add(b.head, (-0.26 + 0.14 * bite) * w, 0.14 * tw * (1 - r.lookW) * w, (0.07 + 0.16 * bite - 0.05 * g) * w); };
  /** Up to the head from wherever the hand was: it lets go first, the elbow leads, and only then does the hand look for its spot. Gives back how far that has got. */
  const raise = (b, w, q, u, x, out, bend) => { const h = r.hold[q]; h.w *= 1 - sm(0, 0.45, u); arm(b, w * u * (1 - h.w), q, x, out, bend); return sm(0.4, 1, u); };
  const nape = (b, w) => { if (w < 0.002) return; const q = one === 'L' ? 'L' : 'R', c = T() * PI2 * 0.8, v = raise(b, 1, q, w, -0.55, 1.15, 1.7); rest(q + '2', v, 'neck', [0.045 + 0.012 * S(c), d.neckY + 0.045 * size + 0.01 * C(c), -0.075 * size - 0.012], [0.85, 0.5, 0.35], [-0.72, 0.5, -0.45], [-0.1, -0.85, -0.4], 0.075); fist(b, v, q, 0.22, 0.14); };
  const jarHands = (b, w) => { const y = belt + (st.seat ? 0.24 : 0.1) * size, z = r.girth(y, 0) + 0.095 * size; if (both) for (const q of LR) { rest(q + '2', w, 'chest', [0.056, y + (q === 'L' ? -0.02 : 0.004), z], [0.85, -0.75, -0.15], [-0.22, 0.04, 0.95], [0.08, 0.95, 0.12], 0.02); fist(b, w, q, 0.36, 0.28); } else if (one) { rest(one + '2', w, 'chest', [0.115 * size, y, z - 0.01], [0.8, -0.8, -0.2], [-0.4, 0.05, 0.9], [0.05, 0.98, 0.1], 0.02); fist(b, w, one, 0.4, 0.32); } };
  const shut = (v) => { if (r.face) r.face.lid = Math.max(r.face.lid, v); };
  const act = {
    jar(b, t, w) { const u = sm(0.05, 0.6, t); r.jarW = u; jarHands(b, w * u); add(b.chest, 0.04 * u * w); add(b.neck, 0.12 * u * w); add(b.head, 0.24 * u * w, 0, 0.05 * u * w); },
    listen(b, t, w) {
      const q = one || 'R', s = SIDE[q], u = sm(0.1, 0.85, t); r.jarW = Math.max(0.01, sm(0, 0.35, t)); r.jarEar = u * w; if (!one) return; add(b.spine, 0, 0, -s * 0.05 * u * w); add(b.neck, 0, 0, -s * 0.12 * u * w); add(b.head, 0.05 * u * w, s * -0.12 * u * w, -s * (0.17 + 0.02 * wave(T(), 0.23)) * u * w); shut(u * 0.9);
      const v = raise(b, w, q, u, -0.75, 0.6, 1.9); rest(q + '2', w * v, 'head', [0.405 * d.hd * (d.fw || 1) + 0.118, d.chin + 0.36 * d.hd, d.headZ + 0.015], [0.8, -0.85, 0.2], [-0.05, 0.86, 0.5], [-0.1, 0.5, -0.86], 0.02); fist(b, w * v, q, 0.3, 0.24); if (both) { const o = q === 'R' ? 'L' : 'R', y = belt + 0.04 * size; rest(o + '2', w * u, 'chest', [-0.01, y, r.girth(y, 0) + 0.035], [0.95, -0.4, 0.1], [-0.95, 0.15, 0.05], [0.05, 0.8, 0.5]); fist(b, w * u, o, 0.2, 0.14); }
    },
    shiver(b, t, w) {
      const u = sm(0.05, 0.6, t), burst = (0.45 + 0.55 * sm(-0.2, 0.5, wave(T(), 0.31))) * u, j = S(T() * 71) * 0.6 + S(T() * 53 + 1) * 0.4; b.hips.position.x += 0.0025 * size * j * burst * w; b.hips.position.y -= 0.0; add(b.spine, 0.1 * u * w); add(b.chest, 0.14 * u * w, 0.014 * j * burst * w, 0.01 * j * burst * w); add(b.neck, 0.08 * u * w); add(b.head, (0.05 + 0.012 * j * burst) * u * w, 0.03 * S(T() * 61) * burst * w, 0.0); for (const q of LR) { b['sh' + q].position.y += (0.026 * u + 0.002 * j * burst) * size * w; b['sh' + q].position.z += 0.01 * u * w; } if (r.face) r.face.talking = burst > 0.8;
      if (!both) { if (one) { const y = up(0.6); rest(one + '2', w * u, 'chest', [-0.06 * size, y, r.girth(y, 0.2) + 0.045], [0.9, -0.6, 0.2], [-0.95, 0.25, 0], [0.05, 0.85, 0.5]); fist(b, w * u, one, 0.3, 0.22); } return; }
      for (const q of LR) { const y = up(0.66) + (q === 'L' ? 0.045 : -0.03) * size, x = -d.shX * 0.9; rest(q + '2', w * u, 'chest', [x, y, d.shX * 0.35 + r.sleeve() + (q === 'L' ? 0.05 : 0.012) * size], [0.6, -0.95, q === 'L' ? 0.5 : 0.25], [-0.8, 0.42, -0.42], [0.1, 0.8, 0.6], 0.05); fist(b, w * u, q, 0.34, 0.26); }
    },
    warm(b, t, w) {
      const u = sm(0.05, 0.7, t), c = (t % 6.2) / 6.2, rub = sm(0.62, 0.68, c) * (1 - sm(0.93, 1, c)), k0 = S(T() * PI2 * 2.6) * rub, turn = 0.5 + 0.5 * S(t * 1.3); add(b.spine, 0.1 * u * w); add(b.chest, 0.08 * u * w); add(b.neck, 0.04 * u * w); add(b.head, (0.06 + 0.06 * rub) * u * w, 0.05 * wave(T(), 0.11) * u * w, 0.05 * u * w); for (const q of LR) b['sh' + q].position.y += 0.014 * u * size * w;
      for (const q of both ? LR : one ? [one] : []) { const s = q === 'L' ? 1 : -1; rest(q + '2', w * u, 'body', [lerp(0.1, 0.012, rub) * size, (up(0.5) / size + 0.012 * wave(T(), 0.4, s) + 0.018 * s * k0) * size, lerp(0.4, 0.33, rub) * size + 0.02 * s * k0], [0.75, -0.8, -0.15], [lerp(0.05, -0.1, rub), lerp(0.86, 0.6, rub), lerp(0.42 + 0.2 * turn, 0.8, rub)], [lerp(-0.95, -0.1, rub), lerp(0.1, 0.8, rub), lerp(0.0, -0.6, rub)], lerp(0.02, 0.045, rub)); fist(b, w * u, q, lerp(0.05, 0.12, rub), 0.03); }
    },
    openwindow(b, t, w) {
      const u = sm(0.05, 0.55, t), latch = sm(0.55, 0.7, t) * (1 - sm(0.85, 1.0, t)), push = r.opened = sm(1.0, 1.9, t), cold = sm(1.7, 2.2, t); add(b.hips, 0.05 * push * w); add(b.spine, (0.04 + 0.1 * push - 0.05 * cold) * u * w); add(b.chest, (0.03 + 0.05 * push) * u * w); add(b.head, (-0.05 + 0.03 * cold) * u * w, 0.16 * cold * w, 0.1 * cold * w); if (r.face) shut(0.45 * cold); r.blow = Math.max(r.blow, 0); 
      const y = up(0.86), z = (0.4 + 0.12 * push) * size; for (const q of both ? LR : one ? [one] : []) { const s = q === 'L' ? 1 : -1, lift = q === (both ? 'R' : one) ? latch : 0; rest(q + '2', w * u, 'body', [lerp(0.045, 0.1, push) * size, y + 0.05 * lift * size, z], [0.8, -0.75, -0.2], [lerp(-0.15, 0.0, push), 0.9, 0.36], [-0.95 + 0.5 * lift, 0.05 + 0.5 * lift, 0.1], 0.02); fist(b, w * u, q, lerp(0.42, 0.06, push), lerp(0.3, 0.03, push)); }
    },
    holddoor(b, t, w) {
      const u = sm(0.05, 0.6, t), c = (t % 6) / 6, please = u * (0.55 + 0.45 * sm(0.05, 0.2, c) * (1 - sm(0.6, 0.8, c))); add(b.hips, 0.03 * please * w); add(b.spine, 0.08 * please * w, -0.06 * u * w); add(b.chest, 0.07 * please * w, -0.08 * u * w); add(b.neck, 0.04 * u * w); add(b.head, 0.09 * please * w, 0.1 * u * w, -0.07 * please * w);
      if (both) { rest('L2', w * u, 'body', [d.shX + 0.4 * size, d.shY - 0.06 * size, 0.1 * size], [0.3, -0.85, -0.5], [0.28, 0.72, -0.05], [-0.1, 0.05, -1], 0.03); fist(b, w * u, 'L', 0.08, 0.04); } const q = both ? 'R' : one; if (q) { rest(q + '2', w * u, 'body', [d.shX + lerp(0.02, 0.18, please) * size, belt + lerp(0.12, 0.06, please) * size, lerp(0.3, 0.27, please) * size], [0.6, -0.75, -0.5], [lerp(0.1, 0.72, please), -0.02, 0.8], [0.85, 0.45, -0.5], 0.03); fist(b, w * u, q, 0.12, 0.06); }
    },
    skyward(b, t, w) { const u = sm(0.05, 0.8, t); if (!st.up) aloft(b, w * u); nape(b, w * sm(0.4, 1.1, t)); },
  };
  for (const [n, f] of Object.entries(act)) for (const [pre, under] of [['', 'idle'], ['sit', 'sit'], ['chair', 'chair']]) r.clip(pre + n, (b, t, c, w) => { r.anims[under](b, t, c, w); f(b, t, w); }, Infinity);
  r.durs.knock = 2.4; r.clip('knock', (b, t, c, w) => {
    r.anims.idle(b, t, c, w); const q = one || 'R', s = SIDE[q], u = sm(0.05, 0.4, t) * (1 - sm(1.95, 2.35, t)), hit = [0.55, 0.9, 1.25].reduce((m, x) => Math.max(m, 1 - Math.min(1, Math.abs(t - x) / 0.13)), 0), ear = sm(1.35, 1.7, t) * (1 - sm(2.0, 2.35, t)); if (!one) return; add(b.spine, 0.06 * u * w); add(b.chest, 0.05 * u * w, s * -0.05 * u * w); add(b.neck, 0, s * -0.16 * ear * w); add(b.head, 0.02 * u * w, s * -0.34 * ear * w, s * -0.12 * ear * w);
    rest(q + '2', w * u, 'body', [0.07 * size, d.chin + 0.02 * size, lerp(0.33, 0.43, sm(0, 1, hit)) * size - 0.05 * ear * size], [0.75, -0.85, -0.1], [-0.08, 0.4 - 0.34 * hit, 0.92], [-0.7, 0.62, -0.2], 0.03); fist(b, w * u, q, 0.95, 0.9);
  });

  // ---- the jar
  r.setJar = (is, hue) => { r.jarOn = !!is; if (hue !== undefined && hue !== r.jarHue) { r.jarHue = hue; if (r.jar) { r.jar.removeFromParent(); r.jar = null; } } }; r.jarHue = 0xffb45a;
  for (const n of ['idle', 'talk', 'walk', 'run', 'skate', 'sit', 'chair']) { const was = r.anims[n]; if (was) r.clip(n, (b, t, c, w) => { was(b, t, c, w); if (r.jarOn && r.cur.name === n) { r.jarW = 1; jarHands(b, w); } }, r.durs[n]); }
  r.after.push(() => {
    const on1 = r.jarW || 0, ear = r.jarEar || 0; r.jarW = r.jarEar = 0; if (on1 > 0 && !r.jar) r.jar = r._late((g) => { if (!r.bones.jar) r.joint('jar', 'body', 0, 1, 0.3); const sc = new Sculpt(r), m = new THREE.Group(); buildJar(sc, (x, y, z) => V(x, 1 + y, 0.3 + z), 'jar', r.jarHue); r.root.add(m); sc.build(m, { sphere: new THREE.Sphere(V(0, 1, 0.2), 1) }); return m; }); if (!r.jar) return; r.jar.visible = on1 > 0; if (!on1) return; const b = r.bones, q = one || 'R', s = SIDE[q];
    const palm = (h, o) => carry(b['hand' + h], b.body, o.set(-SIDE[h] * 0.054, -0.062 * d.hand, 0.004), _q); palm(q, _a); if (both && ear < 1) { palm(q === 'R' ? 'L' : 'R', _b); _a.lerp(_b.add(_a).multiplyScalar(0.5), 1 - ear); } b.jar.position.copy(_a); b.jar.scale.setScalar(Math.max(0.01, on1)); b.jar.quaternion.setFromEuler(_e.set(0.06 * (1 - ear), 0, -s * 0.2 * ear)).premultiply(_q.setFromEuler(_e.set(-b.body.rotation.x, 0, -b.body.rotation.z)));
  });
}
