// On the back of an omen, without a saddle: knees round it, a fistful of mane in each hand.
//   rig.setMount({ y, z, w, lean, go, beat, pitch, dig })   ride; call it every frame. The root stays on the ground under the omen.
//       y, z: where the back is, up and forwards of the root (metres), w: half as wide as it is between the knees
//       lean -1 right .. 1 left, go 0..1 of a full gallop, beat 0..1 where in its stride the omen is, pitch: how far its nose is up (radians), dig 0..1 pulling up
//   rig.setMount(null)         off: the clip asked for last goes on from there. idle, walk and run all become 'saddle', jump and fall 'saddleair'
import * as THREE from 'three';
import { V, sm, lerp } from './kit.js';
const S = Math.sin, C = Math.cos, PI2 = Math.PI * 2, LR = ['L', 'R'], SIDE = { L: 1, R: -1 }, X1 = V(1, 0, 0), Y1 = V(0, 1, 0), clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), rot = () => new THREE.Quaternion();
export const SADDLED = { idle: 'saddle', walk: 'saddle', run: 'saddle', jump: 'saddleair', fall: 'saddleair', glide: 'saddleair' };
export function mounting({ r, d, thigh, shin, leg0, size, add, arm, hand, breathe, rest, twoBone, aim, qh, J, F, E }) {
  const M = r.seat = { y: 0.9, z: 0, w: 0.3, lean: 0, go: 0, beat: 0, pitch: 0, dig: 0 }, L = { lean: 0, go: 0, pitch: 0, dig: 0 }, up = V(), dir = V(), out = V(), ql = rot(), qf = rot(), qs = rot(), q1 = rot();
  const pose = (b, w, air) => {
    const dt = Math.min(0.05, r.wasDt || 0.016), k = 1 - Math.exp(-9 * dt); for (const n in L) L[n] += ((M[n] || 0) - L[n]) * k; const go = L.go, lean = L.lean, a = M.beat * PI2;
    // up out of the saddle with every bound, and folded forward over the neck the faster it goes
    const rise = (0.02 + go * (0.035 + 0.045 * S(a + 0.6)) + 0.10 * air) * size, back = L.dig * 0.08 * size, tip = 0.10 + 0.34 * go + 0.10 * air - 0.42 * L.dig + 0.05 * go * S(a); qs.setFromEuler(E.set(-L.pitch, 0, -0.10 * lean)); qh.copy(qs).multiply(q1.setFromAxisAngle(X1, tip * 0.55)); J.set(0, M.y + 0.10 * size + rise, M.z - back); const hx = 0.03 * lean, hy = J.y, hz = J.z;
    b.hips.position.x += hx * w; b.hips.position.y += (hy - d.hipY) * w; b.hips.position.z += hz * w; E.setFromQuaternion(qh); add(b.hips, E.x * w, E.y * w, E.z * w);
    for (const q of LR) {
      const s = SIDE[q]; J.set(s * d.hipX, -0.03, 0).applyQuaternion(qh); J.x += hx; J.y += hy; J.z += hz; // knees out and forward, heels down and back
      F.set(s * (M.w + 0.05), -leg0 * (0.70 - 0.10 * air) - rise, (0.02 - 0.17 * go - 0.06 * air + 0.24 * L.dig + 0.02 * go * S(a + 1)) * size).applyQuaternion(qs); F.y += M.y + 0.10 * size + rise; F.z += M.z; up.set(s * 1.05, 0.55, 0.95).applyQuaternion(qs);
      const bend = twoBone(J, F, thigh, shin, up, out, dir); aim(ql, out, dir); E.setFromQuaternion(qf.copy(qh).invert().multiply(ql)); add(b['leg' + q], E.x * w, E.y * w, E.z * w); add(b['shin' + q], bend * w); ql.multiply(q1.setFromAxisAngle(X1, bend)); qf.copy(qs).multiply(q1.setFromAxisAngle(Y1, s * 0.34)).multiply(q1.setFromAxisAngle(X1, -0.16 + 0.30 * go)); E.setFromQuaternion(ql.invert().multiply(qf)); add(b['foot' + q], E.x * w, E.y * w, E.z * w);
    }
    breathe(b, r.time, w); add(b.spine, tip * 0.45 * w, 0.06 * lean * w, -0.05 * lean * w); add(b.chest, tip * 0.35 * w, 0.08 * lean * w, -0.04 * lean * w); add(b.neck, -tip * 0.75 * w, 0.10 * lean * w); add(b.head, (-0.10 - tip * 0.95 - L.pitch * 0.4 - 0.05 * go * S(a)) * w, 0.24 * lean * w, 0.06 * lean * w);
    for (const q of LR) { const s = SIDE[q]; arm(b, w, q, -0.7, 0.2, 0.7); qf.copy(qs); out.set(0.085 * size * s, (0.20 + 0.05 * go * S(a + 1.2)) * size, (0.33 + 0.10 * go) * size).applyQuaternion(qf); rest(q, w, 'body', [Math.abs(out.x), M.y + 0.06 * size + out.y, M.z + out.z], [0.8, -0.5, -0.45], [-0.25, -0.45, 0.85], [-0.4, 0.85, 0.35], 0.05); r.hold[q].self = true; hand(b, w, q, 0.92, 0.88); }
  };
  r.clip('saddle', (b, t, _k, w) => pose(b, w, 0), Infinity); r.clip('saddleair', (b, t, _k, w) => pose(b, w, sm(0, 0.18, t)), Infinity);
}
