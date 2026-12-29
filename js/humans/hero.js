// What the hero wears for the road, over the coat of cast.js: a bag on a strap, two coat tails, seams and pockets, and the locks of hair the wind may have. Colours and face are cast.js's.
import * as THREE from 'three';
import { V, sm, lerp, D } from './kit.js';
import { shade } from './body.js';
const TAU = Math.PI * 2, LEATHER = 0x7a4a26, FLAP = 0x9a6233, SIDES = [['L', 1], ['R', -1]], UP = V(0, 1, 0);

/** A lock that hangs from two springy bones. path: four spots of [azimuth, y, off] in head space, root to tip. */
export function strand(b, name, path, o, move = {}) {
  const at = (p) => b.head.hair(p[0] * D, p[1], p[2]).toArray(); b.lock(path, { n: 7, ...o, chain: b.r.chain(name, 'head', [at(path[1]), at(path[2])], { amt: 0.42, lift: 0.5, sway: 0.9, ph: path[0][0], ...move }) });
}

/** Two tails from the belt to the hollow of the knee, over the back of the skirt. Each hangs on the flap that goes with its leg, so a heel lifts it and never comes through it. */
export function tails(b, { top, to, r0, r1, col, trim, pipe, lining }) {
  for (const [q, s] of SIDES) {
    const y = (t) => lerp(top, to, t), rad = (t) => { const e = Math.pow(t, 0.8), over = 0.016 * Math.sin(Math.PI * Math.min(1, t * 1.7 + 0.12)); /* the skirt swells below the belt */ return [lerp(r0[0], r1[0], e) + over, lerp(r0[1], r1[1], e) + over, 0]; }, names = b.r.chain('tail' + q, 'cb' + q, [0.22, 0.6].map((t) => [s * 0.07, y(t), -rad(t)[1]]), { amt: 0.34, lift: 0.5, sway: 0.8, ph: s, side: s * 0.12 });
    const out = (t) => lerp(2.18, 2.5, t), span = (t) => (s > 0 ? [out(t), Math.PI + 0.06] : [Math.PI - 0.02, TAU - out(t)]); // the left one laps over the right
    b.s.shell({ ts: [0, 0.2, 0.42, 0.64, 0.82, 0.87, 1], n: 4, th: 0.01, border: [0.12, 0.13], r: (t) => { const p = rad(t); return s > 0 ? [p[0] + 0.012, p[1] + 0.012, 0] : p; }, span, y: (t, a) => y(t) - 0.075 * t * t * sm(2.4, 3.1, Math.PI - Math.abs(a - Math.PI)),
      w: (p, t) => { const k = Math.min(0.999, t) * 2.4, f = sm(0.1, 0.9, k % 1); return k < 1 ? [['cb' + q, 1 - f], [names[0], f]] : [[names[0], 1 - (k < 2 ? f : 1)], [names[1], k < 2 ? f : 1]]; },
      col: (t, a, inner, edge) => (inner ? lining : t > 0.87 || (edge && t > 0.05) ? trim : t > 0.82 ? pipe : col) });
  }
  let up = 0; b.r.tick((_t, dt, r) => { up += ((/^(chair|sit)/.test(r.cur.name) ? 1 : 0) - up) * Math.min(1, (dt || 0) * 8); const k = 1 - Math.max(0.6 * up, 0.8 * (r.cloakK || 0)); for (const [q] of SIDES) r.bones['tail' + q + '0'].scale.set(1, k, k); }); // gathered up under somebody who sits, and under the cloak
}

/** The bag on the small of the back, a blanket rolled up on it, and its strap over the left shoulder. It bounces a little, and lies flat while there is a cloak over it or a wall behind it. */
export function bag(b, over, { roll, stripe, metal }) {
  const d = b.d, y = b.y(0.44), h = b.spot([184, y], over), N = V(h.n.x, 0, h.n.z).normalize(), X = V().crossVectors(UP, N), W = 0.098, HH = 0.074, T = 0.078; b.r.chain('bag', 'spine', [[h.p.x, y + 0.1, h.p.z]], { amt: 0.1, lift: 0.22, sway: 0.5 });
  b.pouch([184, y], [W, HH, T], { over, col: LEATHER, flap: FLAP, bone: 'bag0' }); const P = (x, v, z) => V().copy(h.p).addScaledVector(N, T * 0.4 + z).addScaledVector(X, x).add(V(0, v, 0)), w = 'bag0';
  for (const s of [-1, 1]) { // two straps over the flap, each with a buckle, and a pocket on either side
    const x = s * W * 0.52; b.s.tube([P(x, HH * 1.02, T * 0.1), P(x, HH * 0.86, T * 0.7), P(x, HH * 0.1, T * 0.735), P(x, -HH * 0.52, T * 0.62)], [[0.0045, 0.0105], [0.0045, 0.0105], [0.0045, 0.0105], [0.0045, 0.0095]], { n: 4, col: 0x5a3218, w, front: N, cap: [0, 0] });
    const c = P(x, -HH * 0.06, T * 0.74 + 0.004); b.s.prim(new THREE.BoxGeometry(0.03, 0.022, 0.008), { m: new THREE.Matrix4().makeBasis(X, UP, N).setPosition(c), col: metal, w, ink: false });
    const m = P(s * (W + 0.012), -HH * 0.34, 0); b.s.prim(new THREE.SphereGeometry(1, 7, 5), { m: new THREE.Matrix4().makeBasis(X, UP, N).scale(V(0.026, 0.04, 0.034)).setPosition(m), col: FLAP, w });
  }
  const R = 0.034, yr = HH + R * 0.86, zr = T * 0.12, L = W * 1.24, xs = [-1, -0.8, -0.56, -0.28, 0, 0.28, 0.56, 0.8, 1]; b.s.tube(xs.map((x) => P(x * L, yr, zr)), xs.map((x, i) => R * (i % 2 ? 1.02 : 0.97)), { n: 8, cap: [0.12, 0.12], w, front: UP, col: (i) => (i < 0 || i > 7 ? 0xc9a878 : i % 2 ? stripe : roll) });
  for (const s of [-1, 1]) b.s.lathe(P(s * W * 0.52, yr, zr), X, UP, [[-0.0085, R * 0.9], [-0.007, R * 1.13], [0.007, R * 1.13], [0.0085, R * 0.9]], { n: 8, col: 0x5a3218, w });
  b.strap([[176, b.y(0.62)], [156, b.y(0.78)], [120, b.y(0.93)], [78, b.y(0.985)], [48, b.y(0.9)], [26, b.y(0.74)], [-4, b.y(0.585)], [-38, b.y(0.475)], [-78, b.y(0.42)], [-124, b.y(0.41)], [-160, b.y(0.42)]], { over, w: 0.0125, th: 0.0075, lift: 0.006, n: 26, col: LEATHER });
  b.stud([-24, b.y(0.515)], 0.0125, metal, { over, lift: 0.0125, ink: false });
  b.r.tick((_t, _dt, r) => { const flat = Math.max(r.cloakK || 0, r.kiteK || 0, /lean|sleepsit|cell/.test(r.cur.name) ? 1 : 0); r.bones.bag0.scale.z = 1 - 0.72 * flat; });
}

/** Seams, pockets on the skirt, tabs on the shoulders, patches at the elbows. over: the coat's body; skirt, arms: theirs. */
export function tailoring(b, { over, skirt, arms, coat, dk, metal }) {
  const line = (path, o = {}) => b.strap(path, { over, w: 0.0026, th: 0.0036, n: path.length * 2, col: dk, ink: false, ...o }), lit = shade(coat, 1.28);
  for (const s of [1, -1]) {
    line([[s * 66, b.y(0.37)], [s * 62, b.y(0.56)], [s * 58, b.y(0.78)]]); line([[s * 128, b.y(0.37)], [s * 132, b.y(0.52)], [s * 126, b.y(0.66)]]);
    b.panel(3, 4, (u, v) => [s * lerp(40, 74, s > 0 ? u : 1 - u), lerp(b.y(0.075), b.y(0.165), v) + (v < 0.4 ? 0.012 * Math.abs(u - 0.5) * 2 : 0)], { over: skirt, th: 0.0075, col: lit }); b.stud([s * 57, b.y(0.1)], 0.0095, metal, { over: skirt, lift: 0.007, ink: false });
    const q = s > 0 ? 'L' : 'R', Y = b.d.shY; b.strap([[s * 0.1, Y + 0.1, -0.008], [s * 0.15, Y + 0.095, -0.008], [s * 0.21, Y + 0.075, -0.008]], { over: [over[0], arms[1]], w: 0.0165, th: 0.006, n: 5, col: dk }); b.stud([s * 0.198, Y + 0.08, -0.008], 0.0095, metal, { over: [over[0], arms[1]], lift: 0.006, ink: false });
    { const a0 = b.r.abs['arm' + q], u = b.dir[q], X = V().crossVectors(u, V(0, 0, 1)), R = [0.055, 0.0538, 0.0548, 0.0522, 0.051], T = [-0.05, -0.04, -0.003, 0.035, 0.045], A = [-0.95, -0.8, -0.4, 0, 0.4, 0.8, 0.95]; b.s.grid(5, 7, (i, j) => { const rim = i % 4 === 0 || j % 6 === 0, a = A[j] * (i === 1 || i === 3 ? 0.8 : 1); return V().copy(a0).addScaledVector(u, b.d.up + T[i]).addScaledVector(V().copy(X).multiplyScalar(Math.sin(a)).add(V(0, 0, -Math.cos(a))), R[i] + (rim ? -0.004 : 0.006)); }, { closed: false, col: FLAP, w: b.wArm(q), out: (i, j) => V().copy(X).multiplyScalar(Math.sin(A[j])).add(V(0, 0, -Math.cos(A[j]))) }); }
  }
}

/** What a boot has besides leather: a seam up the back, laces or a second strap, buckles, a stitched line round the ankle. */
export function bootwork(b, over, { h, lace, metal, dark }) {
  for (const [q, s] of SIDES) {
    const o = { over: over[q], axis: [s * b.d.hipX * 1.045, -0.01] }, y = b.d.ankY + 0.03, line = (path, w = 0.0032) => b.strap(path, { ...o, w, th: 0.0045, n: path.length * 2, col: dark, ink: false });
    line([[180, 0.075], [180, (h + 0.07) / 2], [180, h - 0.05]], 0.0055); for (const a of [96, -96]) line([[a, y + 0.022], [a * 0.98, (y + h) / 2], [a * 0.97, h - 0.05]]);
    b.plate([s * 54, y + 0.006], [0.026, 0.024, 0.007], metal, { ...o, lift: 0.0075, ink: false });
    if (lace) for (let i = 0; i < 3; i++) for (const k of [1, -1]) b.strap([[-40 * k, y + 0.022 + i * 0.026], [0, y + 0.037 + i * 0.026], [40 * k, y + 0.05 + i * 0.026]], { ...o, w: 0.0042, th: 0.0062, n: 5, col: lace, ink: false });
    else { const Y = lerp(y, h, 0.52); b.belt((a) => Y + 0.008 * Math.cos(a), { ...o, w: 0.0095, th: 0.008, n: 9, col: dark }); b.plate([s * 54, Y + 0.005], [0.026, 0.024, 0.007], metal, { ...o, lift: 0.0075, ink: false }); }
  }
}
