// The Eye: how the people of Hush carry themselves. Laid over person.js in the same way as manners.js and manners3.js.
// Clips of one person:  edric statue (not a breath, eyes shut: his plinth pose. Play idle and he wakes, slowly, like everything he does)
import * as THREE from 'three';
import { wave, ramp01 } from '../creatures/rig.js';
import { V, sm, lerp } from './kit.js';

const PI2 = Math.PI * 2, S = Math.sin, C = Math.cos, pos = (x) => Math.max(0, x), clamp = (x, a, b) => Math.min(b, Math.max(a, x)), _q = new THREE.Quaternion(), _a = V(), _b = V(), _m = new THREE.Matrix4();

export function stillness(k) {
  const { r, st, d, size, belt, POSE, SAY, add, arm, hand, stand, glance, habit, ebb, rest, on, hang, carry } = k, up = (t) => lerp(d.hipY, d.neckY, t), T = () => r.time, talk = () => r.cur.name === 'talk';
  /** Fingers of one hand set outright, over whatever the pose underneath gave them. */
  const fist = (b, w, q, c, p = c) => { const s = q === 'L' ? 1 : -1; for (const [n, x] of [['curl', c], ['point', p]]) { const o = b[n + q].rotation; o.z += (-s * x * 2.05 - o.z) * w; } };
  Object.assign(POSE, {
    /** Nan: upright as a peg, and her fingers never done. She is not making the knots, she is reading them. */
    knots(b, t, w) {
      const see = habit(12, 3.6, 2), c = T() * PI2 * 0.7, a = (1 - see) * r.awake; stand(b, w, 0.25 * ebb(21), { sway: 0.012, roll: 0.02, apart: 1.0, toes: [0.26, 0.26], heel: 0 }); glance(b, w, 0.8); add(b.chest, -0.02 * w); add(b.head, (0.13 * a * (1 - 0.8 * r.lookW) - 0.05 * see) * w, 0.03 * w, 0.06 * see * w);
      const K = r.abs.knot || { x: 0, y: up(0.7), z: r.girth(up(0.7), 0) + 0.03 }, y = K.y - 0.055, z = K.z + 0.034; rest('L', w, 'chest', [0.044, y + 0.006 * S(c) * a, z], [0.9, -0.6, 0.05], [-0.8, 0.5, 0.3], [0.1, 0.5, 0.85], 0.075); hand(b, w, 'L', 0.52, 0.34 + 0.08 * S(c * 1.3) * a);
      rest('R', w, 'chest', [0.034 + 0.012 * C(c) * a, y + 0.022 + 0.014 * S(c) * a, z + 0.018], [0.9, -0.6, 0.05], [-0.78, 0.56, 0.24], [0.1, 0.42, 0.9], 0.08); hand(b, w, 'R', 0.5, 0.3 + 0.12 * S(c * 1.3 + 1) * a);
    },
    /** Peggy: quite still, one hand laid over the other; and when she tells you something she counts it off. */
    count(b, t, w) {
      const g = talk() ? 0 : habit(10.5, 5.2, 3), x = (T() * 0.9) % 4, go = sm(0.7, 1, x % 1), n = x < 3 ? Math.floor(x) + go : 3 * (1 - go), tick = pos(S(T() * 0.9 * PI2)) ** 3; stand(b, w, 0.35 * ebb(16), { sway: 0.022, roll: 0.035, turn: 0.03, apart: 1.05, ahead: [0.02, 0], toes: [0.2, 0.26], heel: 0.05 }); glance(b, w, 0.9); add(b.head, (-0.1 * g + 0.03 * tick * g) * w, 0.12 * g * w, (0.04 + 0.05 * g) * w);
      const y = belt - 0.06 * size, z = r.girth(y, 0) + 0.036; rest('R', w * (1 - g), 'hips', [0.02, y, z], [0.95, -0.4, 0], [-0.8, -0.6, 0.03], [0.1, 0.55, 0.8]); rest('L', w * (1 - g), 'hips', [0.018, y + 0.012, z + 0.044 * d.hand], [0.95, -0.4, 0.05], [-0.8, -0.6, -0.03], [0, 0.72, 0.5]); hand(b, w, 'R', 0.14); hand(b, w, 'L', 0.2, 0.14);
      if (g > 0) { const Y = up(0.62), Z = r.girth(Y, 0) + 0.15; rest('L2', w * g, 'chest', [0.09, Y, Z], [0.8, -0.8, -0.1], [-0.35, 0.72, 0.6], [0.75, 0.1, 0.62], 0.05); rest('R2', w * g, 'chest', [-0.055 + 0.012 * n, Y + 0.052 - 0.012 * n - 0.018 * tick, Z + 0.05 - 0.01 * n], [0.85, -0.7, 0], [-0.86, -0.18, 0.05], [0, 0.6, 0.8], 0.13); fist(b, w * g, 'L', 0.04, 0.02); fist(b, w * g, 'R', 0.85, 0.05); }
    },
    /** Isk: leaning on a wind that is not blowing, hand on her hip, finding it all very funny. */
    aloft(b, t, w) {
      const see = talk() ? 0 : habit(12.5, 3.8, 2) * (1 - 0.8 * r.lookW), ha = habit(19, 1.9, 8), j = pos(S(T() * PI2 * 4)) * ha; stand(b, w, 0.6 + 0.2 * ebb(15), { sway: 0.05, roll: 0.075, turn: -0.12, tip: -0.07, back: -0.03, apart: 1.35, ahead: [-0.02, 0.13], toes: [0.24, 0.44], heel: 0.08 }); glance(b, w, 1.1); add(b.chest, (-0.06 - 0.07 * ha + 0.03 * j) * w); add(b.head, (-0.04 - 0.16 * ha + 0.05 * j - 0.06 * see) * w, -0.05 * w, -0.06 * w); for (const q of ['shL', 'shR']) b[q].position.y += 0.016 * size * j * w;
      arm(b, w, 'L', 0.1 + 0.05 * wave(T(), 0.21), 0.24, 0.1); rest('R', w * (1 - see), 'hips', on('R', belt - 0.015 * size, 1.3, 0.018), [0.9, 0.1, -0.55], [-0.2, -0.6, 0.78], [-0.05, 0.8, 0.55]); hand(b, w, 'R', lerp(0.9, 0.08, see), lerp(0.9, 0.04, see));
      if (see > 0) { rest('R2', w * see, 'head', [0.05, d.chin + 0.74 * d.hd, d.headZ + 0.5 * d.hd], [0.95, -0.25, 0.1], [-0.97, 0.12, 0.1], [0, -0.1, -1], 0.02); fist(b, w * see, 'R', 0.06, 0.03); }
    },
    /** Edric: hands on the standard. When he moves at all he grinds round a little and stops, like a door that has not been opened in years. */
    statue(b, t, w) {
      const x = T() / 3.3, g = Math.floor(x) + sm(0, 0.16, x % 1), a = r.awake; stand(b, w, 0.12 * S(g * 1.7) * a, { sway: 0.02, roll: 0.02, apart: 1.35, ahead: [0.05, -0.02], toes: [0.3, 0.3], heel: 0 }); add(b.spine, 0, 0.03 * S(g * 2.3) * a * w); add(b.neck, 0, 0.07 * S(g * 2.3) * a * (1 - r.lookW) * w); add(b.head, (0.05 + 0.03 * S(g * 3.1) * a) * w, 0.16 * S(g * 2.3) * a * (1 - r.lookW) * w, 0.03 * S(g * 1.3) * a * w);
      const y = 1.02 * size, z = 0.32 * size; rest('R', w, 'body', [0.02, y, z], [0.85, -0.5, -0.25], [-0.66, -0.1, 0.72], [0.05, 1, 0.1]); rest('L', w, 'body', [0.012, y - 0.125 * d.hand, z + 0.004], [0.85, -0.5, -0.25], [-0.68, -0.1, 0.7], [0.05, 1, 0.1]); r.hold.R.self = r.hold.L.self = true; hand(b, w, 'R', 0.78, 0.7); hand(b, w, 'L', 0.8, 0.72);
    },
    /** Tam: up and down on his toes, the string in one fist, and every so often a look round to see that the boat is still there. */
    string(b, t, w) {
      const back = habit(7.5, 2, 1) * (1 - r.lookW), bob = pos(wave(T(), 0.5)); stand(b, w, 0.4 * ebb(5.5), { sway: 0.024, roll: 0.04, turn: 0.07 * wave(T(), 0.19), apart: 1.15, ahead: [0, 0.02], toes: [0.12, 0.2], heel: 0.05, lift: [0.24 * bob, 0.24 * bob] }); glance(b, w, 1.2); add(b.chest, -0.02 * w, -0.22 * back * w); add(b.neck, 0, -0.2 * back * w); add(b.head, (0.02 + 0.2 * back) * w, -0.32 * back * w, 0.05 * ebb(4.3) * w);
      arm(b, w, 'R', 0.3 - 0.12 * back * pos(S(T() * 9)), k.clear() + 0.06, 0.55, 0.1, 0.2); hand(b, w, 'R', 0.92); rest('L', w, 'chest', [0.035, up(0.56), r.girth(up(0.56), 0.2) + 0.03], [0.9, -0.6, 0], [-0.8, 0.45, 0.2], [0.2, 0.6, 0.8], 0.06); hand(b, w, 'L', 0.55, 0.45);
    },
    /** The Registrar with her gloves off: she keeps finding her own hands. */
    undone(b, t, w) {
      const hair = talk() ? 0 : habit(13, 3.4, 4), look = habit(9, 4, 8) * (1 - r.lookW); POSE.desk(b, t, w); add(b.spine, 0.03 * w); add(b.chest, 0.04 * w); add(b.neck, 0.05 * w); add(b.head, (0.05 + 0.24 * look) * w, 0.1 * hair * w, 0.06 * hair * w);
      if (hair > 0) { rest('R2', w * hair, 'head', [0.105, d.chin - 0.01, d.headZ + 0.07], [0.8, -0.8, 0], [-0.1, 0.96, -0.2], [-0.6, -0.1, -0.75], 0.07); fist(b, w * hair, 'R', 0.4, 0.3); }
    },
  });
  Object.assign(SAY, { knots: ['R', 0.09, 0.5, 0.26, [0.3, 0.3, 0.9], [0.8, 0.5, -0.35], 0.14, 0.8], count: ['R', 0.09, 0.56, 0.28, [0.2, 0.55, 0.8], [-0.6, 0.65, -0.35], 0.3, 1.1], aloft: ['R', 0.24, 0.62, 0.26, [0.72, 0.42, 0.55], [0.45, 0.6, -0.65], 0.04, 1.7], statue: ['L', 0.1, 0.2, 0.36, [0.2, 0.0, 0.97], [0.86, 0.42, -0.2], 0.2, 0.3], string: ['L', 0.1, 0.56, 0.24, [0.3, 0.6, 0.72], [0.6, 0.6, -0.4], 0.04, 1.4], undone: ['R', 0.06, 0.3, 0.26, [0.25, 0.1, 0.95], [0.85, 0.4, -0.3], 0.18, 0.4] });
  if (st.kind === 'statue') r.clip('statue', (b, _t, _k, w) => { r.awake = 0; if (r.face) r.face.lid = 1; POSE.statue(b, 0, w); add(b.neck, 0.05 * w); add(b.head, 0.09 * w); });

  /** Tam's boat comes along behind on its string, over the ground as it lies at his feet. */
  if (st.kind === 'string') { const at = V(), L = 0.74; let yaw = 0, ph = 0, seen = false; r.after.push((_n, dt) => {
    const b = r.bones; if (!b.boat) return; r.root.updateWorldMatrix(true, false); carry(b.handR, b.body, _a.set(0.01, -0.066 * d.hand, 0.01), _q); b.strA.position.copy(_a); _b.copy(_a).add(b.body.position).applyMatrix4(r.root.matrixWorld); const e = r.root.matrixWorld.elements, gy = e[13], face = Math.atan2(e[8], e[10]);
    if (!seen || Math.hypot(at.x - _b.x, at.z - _b.z) > 3) { at.set(_b.x - S(face - 0.35) * L * 0.92, gy, _b.z - C(face - 0.35) * L * 0.92); yaw = face - 0.35; seen = true; }
    const dx = _b.x - at.x, dz = _b.z - at.z, D = Math.hypot(dx, dz); let v = 0; if (D > L) { v = (D - L) / Math.max(dt, 1e-3); at.x += dx / D * (D - L); at.z += dz / D * (D - L); const to = Math.atan2(dx, dz); yaw += Math.atan2(S(to - yaw), C(to - yaw)) * (1 - Math.exp(-9 * dt)); } at.y += (gy - at.y) * (1 - Math.exp(-14 * dt)); ph += dt * Math.min(9, v * 7); const go = clamp(v / 1.4, 0, 1);
    b.boat.position.copy(at).applyMatrix4(_m.copy(r.root.matrixWorld).invert()).sub(b.body.position); b.boat.rotation.set(0.07 * S(ph) * go, yaw - face, 0.06 * S(ph * 0.7) * go); b.strB.position.set(0, 0.06, 0.13).applyEuler(b.boat.rotation).add(b.boat.position);
  }); }
}
