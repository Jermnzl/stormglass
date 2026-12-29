// The wire-hook: how a message gets across Tapersea. A brass crook that rides on the wire, a short bar under it, two hands, and the rest of you hanging below.
//
//   rig.setHook(true, speed)   hang; call it every frame with the speed along the wire (m/s), or leave the speed out and it is read off the way the root moves
//   rig.setHook(false)         let go: the clip asked for last (fall, glide, idle) goes on from there
//   rig.hookY                  the wire runs this far above the root (feet), so root.y = wire.y - rig.hookY; the root faces along the wire
//   rig.lean                   -1 right .. 1 left, the way the turn goes, if the yaw of the root does not tell;  rig.brake 0..1 (optional): feet forward, knees up
// Gathering speed trails the legs, braking swings them forward, a bend in the wire throws them out: a pendulum about the crook does all of it.
import * as THREE from 'three';
import { wave } from '../creatures/rig.js';
import { V, sm, Sculpt } from './kit.js';
import { PAL } from '../core/toon.js';

const S = Math.sin, C = Math.cos, clamp = (x, a, b) => Math.min(b, Math.max(a, x)), LR = ['L', 'R'], SIDE = { L: 1, R: -1 }, WIDE = 0.15, DROP = 0.155; // half the bar; how far it hangs under the wire
/** Height of the wire over the root. */
export const hookHeight = (d) => d.shY + 0.03 + (d.up + d.fo) * 0.975 + 0.055 * d.hand + DROP;

/** The hook itself, wound so that the wire runs through the crook front to back. place(x, y, z): from the wire down. Also hung from a belt. */
export function buildHook(sc, place, w, { bar = WIDE, grip = 0x6b3f28 } = {}) {
  const br = PAL.brass, dk = 0x9a6a24, P = (a, r = 0.034) => place(S(a) * r, -0.028 + C(a) * r, 0), n = 7, arc = Array.from({ length: n }, (_, i) => P(-2.0 + i / (n - 1) * 3.9));
  sc.tube([...arc.slice(0, -1), place(0.026, -0.052, 0), place(0.006, -0.076, 0), place(0, -0.1, 0), place(0, -DROP + 0.012, 0)], [0.006, 0.0105, 0.0115, 0.012, 0.012, 0.0115, 0.011, 0.011, 0.0125, 0.0125], { n: 6, col: br, w, cap: [1, 0], front: place(0, 0, 1).sub(place(0, 0, 0)) });
  const X = (x) => place(x, -DROP, 0), up = place(0, 1, 0).sub(place(0, 0, 0)); sc.tube([X(-0.03), X(-0.026), X(0.026), X(0.03)], [0.012, 0.021, 0.021, 0.012], { n: 7, col: dk, w, front: up, cap: [0, 0] });
  for (const s of [-1, 1]) sc.tube([X(s * 0.028), X(s * bar * 0.5), X(s * bar), X(s * (bar + 0.004)), X(s * (bar + 0.018))], [0.0125, 0.0135, 0.0125, 0.0185, 0.0165], { n: 6, col: (i) => (i > 2 ? br : grip), w, front: up, cap: [0, 0.4] });
}
export function layHook(rig) {
  const y = rig.hookY; rig.joint('hook', 'body', 0, y, 0); const sc = new Sculpt(rig), g = new THREE.Group(); buildHook(sc, (x, v, z) => V(x, y + v, z), 'hook'); rig.root.add(g); sc.build(g, { sphere: new THREE.Sphere(V(0, y - 0.6, 0), 1.6) }); g.visible = false; return g;
}

export function hooking(k) {
  const { r, st, d, size, add, leg, hand, rest, breathe } = k, M = { v: 0, a: 0, yaw: null, w: 0, x: 0, xv: 0, z: 0, zv: 0, l: 0, lv: 0, at: V(), t: -9 }, G = 9.8, E = new THREE.Euler(), Q = new THREE.Quaternion(), P = V(), H = r.hookY, lazy = st.kind === 'perch'; // whoever does this all day crosses their ankles
  /** One step of a damped swing toward where it would hang by itself. */
  const swing = (x, v, to, stiff, damp, dt) => { v += ((to - x) * stiff - v * damp) * dt; return [x + v * dt, v]; };
  const sense = () => {
    const p = r.root.position, yaw = r.root.rotation.y, dt = clamp(r.wasDt, 1e-3, 0.05); if (r.time - M.t > 0.3) { M.v = r.hookSpeed ?? 0; M.a = M.w = 0; M.yaw = null; M.x = 0.16; M.xv = -0.7; M.z = M.zv = M.l = M.lv = 0; M.at.copy(p); } // just caught it: the body goes on, then swings back
    const v = r.hookSpeed ?? Math.min(20, M.at.distanceTo(p) / dt), e = 1 - Math.exp(-9 * dt), was = M.v; M.v += (v - M.v) * e; M.a += (clamp((M.v - was) / dt, -14, 14) - M.a) * e; let dy = M.yaw === null ? 0 : yaw - M.yaw; dy = Math.atan2(S(dy), C(dy)); M.yaw = yaw; M.w += (clamp(dy / dt, -5, 5) - M.w) * e; M.at.copy(p); M.t = r.time;
    const back = 0.05 + 0.036 * M.v + Math.atan(M.a / G) * 0.75 - 0.4 * (r.brake || 0), out = -Math.atan(M.v * M.w / G) * 0.8 - 0.4 * clamp(r.lean || 0, -1, 1), n = Math.max(1, Math.ceil(dt / 0.012)); for (let i = 0; i < n; i++) { [M.x, M.xv] = swing(M.x, M.xv, clamp(back, -0.55, 0.85), 9.5, 2.3, dt / n); [M.z, M.zv] = swing(M.z, M.zv, clamp(out, -0.75, 0.75), 9.5, 2.0, dt / n); [M.l, M.lv] = swing(M.l, M.lv, M.x * 0.7 + M.xv * 0.16, 30, 6.5, dt / n); } // the legs come after the body
    r.stream = clamp(M.v / 12, 0, 1.1); // hair and cloth stream with it
  };
  r.clip('hook', (b, t, _k, w) => {
    if (!b.hook) return; sense(); const go = clamp(M.v / 10, 0, 1), f = wave(r.time, 0.43) * (1 - 0.5 * go), g = wave(r.time, 0.31, 1), x = M.x + 0.022 * f, z = M.z + 0.025 * g, tuck = clamp(-M.x * 1.6 - M.xv * 0.12, 0, 1), l = M.l;
    Q.setFromEuler(E.set(x, 0.05 * g, z)); add(b.body, x * w, 0.05 * g * w, z * w); P.set(0, H, 0).applyQuaternion(Q); b.body.position.x -= P.x * w; b.body.position.y += (H - P.y) * w; b.body.position.z -= P.z * w; // everything turns about the crook
    for (const q of LR) b['sh' + q].position.y += 0.034 * size * w; breathe(b, r.time, w); add(b.hips, 0.06 * l * w - 0.16 * tuck * w, 0.05 * S(r.time * 1.3) * w, 0.3 * M.zv * 0.12 * w); add(b.spine, (-0.05 - 0.06 * go + 0.1 * tuck) * w); add(b.chest, (-0.08 - 0.06 * go) * w); add(b.neck, -0.35 * x * w); add(b.head, (-0.55 * x + 0.04) * w, 0.1 * g * (1 - go) * w, -z * 0.5 * w);
    // legs: the front one a little bent, the back one more, both trailing; braking or swinging forward tucks the knees
    const kick = 0.09 * wave(r.time), side = clamp(M.zv * 0.12, -0.25, 0.25);
    if (lazy) { leg(b, w, 'L', 0.03 + 0.5 * l - 0.75 * tuck + kick * 0.4, 0.28 + 0.35 * go + 0.7 * tuck, 0.75, -0.055 + side, -0.1); leg(b, w, 'R', 0.12 + 0.5 * l - 0.7 * tuck + kick * 0.4, 0.42 + 0.4 * go + 0.7 * tuck, 0.8, -0.075 - side, -0.1); }
    else { leg(b, w, 'L', -0.1 + 0.5 * l - 0.85 * tuck + kick, 0.42 + 0.3 * go + 0.9 * tuck - kick, 0.6, 0.04 + side); leg(b, w, 'R', 0.12 + 0.6 * l - 0.55 * tuck - kick, 0.55 + 0.55 * go + 0.7 * tuck + kick, 0.75, 0.04 - side); }
    for (const q of LR) { if (r.bare) rest(q, w, 'hook', [0.046, H - DROP + (q === 'L' ? 0.085 : -0.06), -0.03], [0.85, -0.25, 0.45], [-0.15, 0.18, 1], [-0.2, 1, -0.1], 0.05); /* one above the other round a vine */ else rest(q, w, 'hook', [0.092, H - DROP, 0.02], [0.85, -0.25, 0.45], [0.04, 1, 0.14], [-1, 0.04, 0], 0.05); r.hold[q].self = true; r.hold[q].out = 0.034; hand(b, w, q, 0.95); }
  });
}
