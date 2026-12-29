// The storm kite: a gull of silk on brass ribs, flown on a short bar with a person under it. js/core/kite.js does the flying, player.js turns the root; this is what you see of it.
//
//   rig.setKite(true)     the kite opens over them and they hang under it, whatever clip is asked for; the root (feet) flies, faces its yaw and may pitch and roll
//   rig.setKite(false)    it folds up and is gone: the clip asked for last goes on from there
// How fast, how steep and which way it turns is read off the way the root moves, so a story can fly somebody along a line and need not say more.
// Whoever has one arm (Isk) flies on one hand: that is how good she is.
import * as THREE from 'three';
import { wave } from '../creatures/rig.js';
import { V, sm, lerp, Sculpt } from './kit.js';
import { PAL } from '../core/toon.js';

const S = Math.sin, C = Math.cos, clamp = (x, a, b) => Math.min(b, Math.max(a, x)), SIDES = [['L', 1], ['R', -1]], SPAN = 1.78, BEND = 0.4 /* the wing's elbow */, TAIL = 5;
/** Silk above, stripe, silk below, the edges, ribbons. */
const SILK = { hero: [0xf2a52e, 0xfff0c8, 0xf7cf7c, 0x23606c, 0x3fb3ac], isk: [0xe8902a, 0xf6e2f4, 0xf3bd72, 0x54387e, 0x8f72d2], juno: [0xcf4a3c, 0xfbe9d2, 0xee9a80, 0x26385a, 0xf0b440] };
/** The middle of the bar, in the bind pose: as far up and ahead as their arms go when they lie on the wind. */
const barAt = (d) => { const back = d.shY - d.hipY, arm = (d.up + d.fo) * 0.9 + 0.06; return [d.hipY + 0.1 + back * 0.8 + arm * 0.76, back * 0.6 + arm * 0.62 - 0.2]; };

export function layKite(rig) {
  const { d } = rig, [By, Bz] = barAt(d), top = By + 0.86, mid = Bz - 0.1, [silk, pale, under, edge, ribbon] = SILK[rig.id] || SILK.hero, br = PAL.brass, dk = 0x9a6a24; rig.joint('kite', 'body', 0, By, Bz);
  /** The sail: u -1..1 from tip to tip, v 0 the leading edge .. 1 the trailing one. Up to the elbow, down to the tip; forward, then swept back. */
  const P = (u, v, off = 0) => { const a = Math.abs(u), o = Math.max(0, (a - BEND) / (1 - BEND)), y = 0.3 * S(Math.min(1, a / BEND) * Math.PI / 2) - 0.36 * o ** 1.5, z = 0.34 + 0.2 * sm(0, BEND, a) - 0.72 * o ** 1.6, chord = lerp(0.84, 0.1, a ** 1.5) * (1 - 0.1 * Math.abs(S(a * Math.PI * 3.5))); return V(u * SPAN, top + y + 0.075 * S(v * Math.PI) * (1 - o) - 0.05 * v + off, mid + z - v * chord); };
  for (const [q, s] of SIDES) { const e = P(s * BEND, 0.3); rig.joint('kw' + q, 'kite', s * 0.1, top, mid); rig.joint('kw' + q + '2', 'kw' + q, e.x, e.y, e.z); let p = 'kite'; for (let i = 0; i < TAIL; i++) { rig.joint('kt' + q + i, p, s * (0.32 + 0.09 * i), top - 0.1 - 0.05 * i, mid - 1.08 - 0.46 * i); p = 'kt' + q + i; } }
  const sc = new Sculpt(rig), N = 20, M = 4, nv = 2 * (M + 1), w = (p) => { const a = Math.abs(p.x) / SPAN, q = p.x > 0 ? 'L' : 'R', k1 = sm(0.03, 0.2, a), k2 = sm(BEND - 0.06, BEND + 0.12, a); return [['kite', 1 - k1], ['kw' + q, k1 * (1 - k2)], ['kw' + q + '2', k1 * k2]]; };
  sc.grid(N + 1, nv, (i, j) => { const u = (i / N) * 2 - 1, up = j <= M, v = (up ? j : nv - 1 - j) / M; return P(u, v, up ? 0.007 : -0.007); }, { w, noInk: (i, j) => j > M && j < nv - 1, out: (i, j) => V(0, j <= M ? 1 : -1, 0),
    col: (i, j) => { const a = Math.abs(((i + 0.5) / N) * 2 - 1); if (j === M || j === nv - 1) return edge; const v = j < M ? j : nv - 2 - j; if (a > 0.86) return edge; if (j > M) return v === 1 && a > 0.12 ? pale : under; return v === 0 ? edge : v === 2 && a > 0.1 ? pale : silk; } });
  // a swallow's tail, and the ribbons on it: one knot for every road of wind she has flown, Isk says
  for (const [q, s] of SIDES) {
    const F = (t, x) => V(s * lerp(0.03 + 0.1 * x, 0.14 + 0.3 * x, t), top - 0.02 - 0.09 * t, mid - lerp(0.42, 1.0 + 0.14 * x, t)); for (const o of [0.006, -0.006]) sc.grid(4, 3, (i, j) => F(i / 3, j / 2).add(V(0, o, 0)), { closed: false, w: 'kite', col: (i) => (i === 2 ? edge : o > 0 ? silk : under), out: () => V(0, o, 0), ink: o > 0 });
    const n = TAIL * 2, R = (i, x) => { const t = i / n; return V(s * (0.32 + 0.09 * t * TAIL) + x * 0.036 * (1 - 0.35 * t), top - 0.1 - 0.05 * t * TAIL + 0.012 * S(i * 2), mid - 1.08 - 0.46 * t * TAIL); }; sc.grid(n + 1, 2, (i, j) => R(i, j * 2 - 1), { closed: false, ink: false, col: (i) => (i % 4 < 2 ? ribbon : pale), w: (p, i) => { const k = Math.min(TAIL - 1, Math.floor(i / 2)), f = i / 2 - k; return [['kt' + q + k, 1 - f * 0.5], ['kt' + q + Math.min(TAIL - 1, k + 1), f * 0.5]]; }, out: () => V(0, 1, 0) });
    sc.grid(n + 1, 2, (i, j) => R(i, j * 2 - 1).add(V(0, -0.003, 0)), { closed: false, ink: false, col: (i) => (i % 4 < 2 ? ribbon : pale), w: (p, i) => 'kt' + q + Math.min(TAIL - 1, Math.floor(i / 2)), out: () => V(0, -1, 0) });
    for (let i = 1; i < TAIL; i++) { const c = R(i * 2, 0), col = [silk, edge, br, ribbon][(i + (s > 0 ? 0 : 2)) % 4]; for (const e of [-1, 1]) sc.tube([c, V(c.x + e * 0.045, c.y + 0.012, c.z + 0.01), V(c.x + e * 0.1, c.y - 0.004, c.z - 0.012)], [0.012, 0.034, 0.02], { n: 4, col, w: 'kt' + q + i, sq: 1 }); }
  }
  // brass: the keel, the leading edge, the ribs
  sc.tube([V(0, top - 0.02, mid + 0.42), V(0, top - 0.025, mid + 0.1), V(0, top - 0.035, mid - 0.46), V(0, top - 0.08, mid - 0.86)], [0.012, 0.018, 0.016, 0.008], { n: 5, col: br, w: 'kite', cap: [1, 1] });
  for (const [, s] of SIDES) { sc.tube([0, 0.14, 0.28, BEND, 0.55, 0.72, 0.88, 1].map((a) => P(s * a, 0.01)), [0.017, 0.017, 0.016, 0.018, 0.014, 0.012, 0.009, 0.005], { n: 5, col: (i) => (i === 3 ? dk : br), w }); for (const a of [0.2, BEND, 0.62, 0.82]) sc.tube([0.02, 0.35, 0.7, 0.98].map((v) => P(s * a, v, 0.012)), [0.01, 0.01, 0.008, 0.005], { n: 3, col: br, w, ink: false }); }
  // the storm's own mark: a thread of glass that has not stopped shining, over and under each wing
  for (const [, s] of SIDES) for (const o of [0.016, -0.016]) { const z = [[0.1, 0.3], [0.24, 0.62], [0.31, 0.4], [0.5, 0.7], [0.56, 0.44], [0.8, 0.62]]; for (let i = 1; i < z.length; i++) { const a = P(z[i - 1][0] * s, z[i - 1][1], o), b = P(z[i][0] * s, z[i][1], o), k = V().copy(b).sub(a).normalize(), x = V(-k.z, 0, k.x).multiplyScalar(0.02 * (1.1 - i * 0.14)); sc.grid(2, 2, (p, q) => V().copy(p ? b : a).addScaledVector(x, q ? 1 : -1), { closed: false, layer: 'glow', ink: false, w, col: PAL.glass }); } }
  // the bar, four lines, and the strap from it to the breastbone
  const X = (x, y = 0) => V(x, By + y, Bz); sc.tube([X(-0.33), X(-0.3), X(0.3), X(0.33)], [0.012, 0.015, 0.015, 0.012], { n: 6, col: 0x6b3f28, w: 'kite', front: V(0, 1, 0) }); for (const [, s] of SIDES) sc.tube([X(s * 0.29), X(s * 0.33), X(s * 0.36)], [0.02, 0.024, 0.014], { n: 6, col: br, w: 'kite', front: V(0, 1, 0), cap: [1, 1] });
  for (const [, s] of SIDES) for (const [x, u, v] of [[0.32, BEND, 0.12], [0.32, BEND, 0.86], [0.1, 0.07, 0.1]]) { const a = X(s * x), b = P(s * u, v, -0.015); sc.tube([a, b], [0.0055, 0.0045], { n: 3, col: 0x3a3440, w: (p, i) => (i ? w(p) : 'kite'), cap: [0, 0], ink: false }); }
  { const y = lerp(d.hipY, d.neckY, 0.62), z = rig.girth(y, 0) + 0.01; for (const s of [-1, 1]) sc.tube([V(s * 0.03, y, z), X(s * 0.05)], [0.009, 0.007], { n: 4, col: 0x5a3626, w: (p, i) => (i ? 'kite' : 'chest'), cap: [0, 0], ink: false }); }
  const g = new THREE.Group(); rig.root.add(g); sc.build(g, { sphere: new THREE.Sphere(V(0, top - 0.3, mid - 0.6), 3.2) }); g.visible = false; return g;
}

/** What the kite itself does, over the clip: k 0 folded .. 1 open. Called by the rig every frame it is to be seen. */
export function trimKite(rig, k) {
  const b = rig.bones, t = rig.time, o = 1 - Math.pow(1 - k, 3) * (1 - 2 * k * (1 - k)), F = rig.sail || (rig.sail = { load: 0, w: 0, v: 9 }), fold = (1 - o) * 1.35, q = clamp(F.v / 14, 0.3, 1.4), beat = 0.03 * wave(t, 0.8) + 0.012 * q * wave(t, 4.7); b.kite.scale.setScalar(Math.max(0.02, 0.25 + 0.75 * o));
  for (const [n, s] of SIDES) {
    b['kw' + n].rotation.y += s * fold; b['kw' + n].rotation.z += s * (0.05 * F.load + beat) - 0.06 * F.w; b['kw' + n + '2'].rotation.y += s * fold * 0.7; b['kw' + n + '2'].rotation.z += s * (0.1 * F.load + 1.6 * beat + 0.03 * wave(t, 1.3, s)) - 0.1 * F.w;
    for (let i = 0; i < TAIL; i++) { const r = b['kt' + n + i].rotation, ph = t * (5 + 4 * q) - i * 1.15 + s; r.y += (0.1 + 0.05 * i) * S(ph) * (0.7 + 0.3 * q) - 0.12 * F.w; r.x += (0.06 + 0.03 * i) * C(ph * 0.83 + s) - 0.05 * F.load + 0.07 * clamp(1.1 - q, 0, 1); }
  }
}

export function kiting(k) {
  const { r, d, size, add, arm, leg, hand, rest, breathe } = k, [By, Bz] = barAt(d), M = { x: 0, xv: 0, z: 0, zv: 0, l: 0, lv: 0, v: 9, a: 0, up: 0, w: 0, yaw: null, at: V(), t: -9 }, Q = new THREE.Quaternion(), E = new THREE.Euler(), P = V(), one = r.id === 'isk';
  const swing = (x, v, to, stiff, damp, dt) => { v += ((to - x) * stiff - v * damp) * dt; return [x + v * dt, v]; };
  const sense = () => {
    const p = r.root.position, yaw = r.root.rotation.y, dt = clamp(r.wasDt, 1e-3, 0.05); if (r.time - M.t > 0.3) { M.v = 9; M.a = M.up = M.w = 0; M.yaw = null; M.x = -0.5; M.xv = 1.2; M.z = M.zv = 0; M.l = -0.5; M.lv = 0; M.at.copy(p); } // it has just caught the wind: the arms take the pull, the legs swing on ahead
    const go = P.subVectors(p, M.at), far = go.length() < 3; if (far) { const v = go.length() / dt, e = 1 - Math.exp(-7 * dt), was = M.v; M.v += (Math.min(30, v) - M.v) * e; M.a += (clamp((M.v - was) / dt, -12, 12) - M.a) * e; M.up += (clamp(go.y / dt, -16, 14) - M.up) * e; } M.at.copy(p); M.t = r.time;
    let dy = M.yaw === null ? 0 : yaw - M.yaw; dy = Math.atan2(S(dy), C(dy)); M.yaw = yaw; M.w += (clamp(dy / dt, -2.4, 2.4) - M.w) * (1 - Math.exp(-8 * dt));
    const dive = clamp(-M.up / 9, 0, 1), rise = clamp(M.up / 8, 0, 1), n = Math.max(1, Math.ceil(dt / 0.012)); for (let i = 0; i < n; i++) { [M.x, M.xv] = swing(M.x, M.xv, 0.3 * dive - 0.34 * rise + clamp(M.a * 0.02, -0.2, 0.25), 14, 3.4, dt / n); [M.z, M.zv] = swing(M.z, M.zv, clamp(-M.w * 0.2, -0.4, 0.4), 13, 3, dt / n); [M.l, M.lv] = swing(M.l, M.lv, M.x * 0.8 + M.xv * 0.14, 32, 6.5, dt / n); }
    r.stream = clamp(M.v / 13, 0.3, 1.15); const F = r.sail || (r.sail = {}); F.load = clamp((F.load || 0) + (clamp(rise * 1.2 + Math.abs(M.w) * 0.4 - dive * 0.5, -0.5, 1.4) - (F.load || 0)) * 0.12, -0.5, 1.4); F.w = M.w; F.v = M.v; return { dive, rise };
  };
  r.clip('kite', (b, t, _k, w) => {
    if (!b.kite) return; const { dive, rise } = sense(), f = wave(r.time, 0.42), g = wave(r.time, 0.29, 1), x = M.x * 0.5 + 0.015 * f, z = M.z + 0.03 * g, l = M.l;
    Q.setFromEuler(E.set(x, 0.04 * g, z)); add(b.body, x * w, 0.04 * g * w, z * w); P.set(0, By, Bz).applyQuaternion(Q); b.body.position.x -= P.x * w; b.body.position.y += (By - P.y + 0.025 * f) * w; b.body.position.z += (Bz - P.z) * w; // everything turns about the bar
    add(b.kite, (-x * 0.9 - 0.05 + 0.1 * dive + 0.26 * rise) * w, 0, (-z * 0.9 - 0.16 * M.w) * w); // the sail leads, the body follows
    const lie = 0.72 + 0.5 * dive - 0.38 * rise + 0.02 * f; b.hips.position.y += 0.1 * w; b.hips.position.z -= 0.2 * w; breathe(b, r.time, w); add(b.hips, lie * w, 0.05 * M.zv * w); add(b.spine, (-0.1 + 0.06 * dive) * w); add(b.chest, (-0.12 - 0.04 * dive) * w); add(b.neck, (-0.24 - 0.12 * dive + 0.1 * rise) * w); add(b.head, (-0.3 - 0.16 * dive + 0.16 * rise - 0.02 * f) * w, clamp(M.w * 0.22, -0.4, 0.4) * w, -z * 0.4 * w);
    const kick = 0.07 * wave(r.time, 0.7), side = clamp(M.zv * 0.1, -0.2, 0.2), tuck = clamp(-l * 1.1, 0, 0.9); // legs: long behind in a dive, swung forward and bent when the wind lifts
    leg(b, w, 'L', 0.16 + 0.3 * l - 0.5 * tuck + kick, 0.22 + 0.5 * tuck - 0.1 * dive - kick, 0.8, 0.03 + side); leg(b, w, 'R', -0.06 + 0.34 * l - 0.35 * tuck - kick, 0.72 + 0.35 * tuck - 0.5 * dive + kick, 0.85, 0.03 - side);
    for (const q of ['L', 'R']) { if (one && q === 'L') { arm(b, w, q, 0.5 + 0.1 * f, 0.3, 0.2); continue; } arm(b, w, q, -2.2, 0.5, 0.4); b['sh' + q].position.y += 0.022 * size * w; rest(q, w, 'kite', [one ? 0.03 : 0.17, By, Bz], [0.85, -0.45, -0.1], [0.02, 0.72, 0.69], [-1, 0.03, 0], 0.05); r.hold[q].self = true; r.hold[q].out = 0.034; hand(b, w, q, 0.95); }
  });
}
