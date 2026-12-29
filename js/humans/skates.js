// The Rime: steel blades strapped under whatever boots people came in, and a sledge to sit on.
//
//   rig.setSkates(true | false)   blades on or off. While they are on, idle, walk and run all become one clip, 'skate', that makes itself out of how the root moves:
//                                 standing, wobbling off, long pushes, gliding on two feet, carving, stopping sideways. jump, fall, talk and the rest stay as they are, on blades.
//     rig.lean    -1 right .. 1 left, the way the turn goes; null or 0: read off the turning of the root (the default on skates)
//     rig.push    0..1 how hard the skater pushes; undefined: read off the speed (pushes while it is not falling, else glides)
//     rig.brake   0..1 the sideways stop; undefined: read off the speed
//     rig.rush    0..1 (of 11 metres a second) overrules the measured speed;  rig.wobble 0..1 more wobble than the low speed gives (ice giving way)
//     rig.strokes counts the pushes (a scrape each);  rig.blade('L' | 'R', out) world point where that blade cuts the ice, or null while it is in the air
//   rig.setSledge(true | false)   idle, walk, run -> 'sledge'; jump, fall, glide -> 'sledgeair'. rig.lean, slope, climb and rush as on a slipboard (slipboard.js). The root is on the snow.
import * as THREE from 'three';
import { wave } from '../creatures/rig.js';
import { V, sm, lerp, Sculpt } from './kit.js';

const PI2 = Math.PI * 2, S = Math.sin, C = Math.cos, pos = (x) => Math.max(0, x), clamp = (x, a, b) => Math.min(b, Math.max(a, x)), LR = ['L', 'R'], SIDE = { L: 1, R: -1 }, X1 = V(1, 0, 0), Y1 = V(0, 1, 0), Z1 = V(0, 0, 1), rot = () => new THREE.Quaternion();
/** How far a blade lifts its boot off the ice. */
export const BLADE = 0.058;
/** Strap, wood under the boot, steel. */
const PAIRS = { hero: [0x8a4a2c, 0xd8ab6c, 0xdfe8ee], juno: [0xd23c34, 0xe6c48c, 0xdfe8ee], sunniva: [0xf08a34, 0xf4ecda, 0xf2c75c], rest: [0x6b4a34, 0xc99a5e, 0xd4dee6] };
export function layBlades(rig) {
  const sc = new Sculpt(rig), d = rig.d, [strap, wood, steel] = PAIRS[rig.id] || PAIRS.rest, g = new THREE.Group();
  for (const q of LR) {
    const F = rig.sole?.[q] || { len: 0.25, x: () => SIDE[q] * d.hipX * 1.045, half: () => 0.044, top: () => 0.06 }, w = 'blade' + q, z = (u) => -0.06 + (u + 1) / 2 * F.len, m = -BLADE + 0.0125; rig.joint(w, 'foot' + q, F.x(0), 0.006, z(0)); const P = (u, y) => V(F.x(u * 0.6), y, z(u));
    // a plank as long as the boot, two posts, one long blade that curls up in front of the toes
    sc.grid(4, 10, (i, j) => { const a = j / 10 * PI2, u = C(a) * 0.93, e = Math.sign(S(a)) * F.half(u) * [0, 0.9, 0.9, 0][i]; return V(F.x(u) + e, i < 2 ? 0.004 : -0.013, z(i % 3 ? u : 0)); }, { col: wood, w });
    for (const u of [-0.6, 0.42]) sc.tube([P(u, -0.008), P(u, m)], [[0.0075, 0.02], [0.0055, 0.0135]], { n: 6, cap: [0, 0], col: steel, w });
    const Q = [[-1.04, 0.006], [-0.96, 0], [-0.2, 0], [0.55, 0], [0.92, 0.002], [1.2, 0.014], [1.37, 0.044], [1.36, 0.078], [1.2, 0.09], [1.1, 0.074]]; sc.tube(Q.map(([u, y]) => P(u, m + y)), Q.map(([u], i) => [i < 5 ? 0.0125 : lerp(0.0115, 0.0065, (i - 4) / 5), 0.0044]), { n: 4, front: X1, col: steel, w, cap: [0.4, 0.6] });
    // straps over the instep and the toes, a buckle outside
    for (const u of [-0.12, 0.44]) { const n = 7; sc.tube(Array.from({ length: n }, (_, i) => { const a = (i / (n - 1) - 0.5) * Math.PI, h = F.top(u); return V(F.x(u) + Math.sign(S(a)) * Math.pow(Math.abs(S(a)), 0.72) * (F.half(u) + 0.0035), (i % (n - 1) ? 0.018 : 0) + (h - 0.014) * Math.pow(pos(C(a)), 0.72), z(u)); }), Array(n).fill([0.0035, 0.0105]), { n: 4, front: Z1, col: strap, w, cap: [0, 0], ink: false }); }
  }
  rig.root.add(g); sc.build(g, { sphere: new THREE.Sphere(V(0, 0.2, 0), 1.2) }); g.visible = false; return g;
}

/** Rope, runners, seat. */
const SLEDS = { hero: [0x2f8f8c, 0xe2b878, 0xd8a03c], juno: [0xd23c34, 0xe9c890, 0xf4ecda], rest: [0xb8452f, 0xd8ab6c, 0xc9a878] }, SEAT = 0.205, WIDE = 0.2, NOSE = 0.6;
export function laySledge(rig) {
  rig.joint('sled', 'body', 0, 0, 0); for (const q of LR) rig.joint('rein' + q, 'body', SIDE[q] * 0.2, 0.5, 0.1); const sc = new Sculpt(rig), g = new THREE.Group(), [paint, wood, rope] = SLEDS[rig.id] || SLEDS.rest, w = 'sled';
  for (const s of [-1, 1]) {
    const x = s * WIDE, R = [[-0.52, 0.03], [-0.47, 0.014], [-0.1, 0.012], [0.28, 0.012], [0.44, 0.03], [0.56, 0.1], [0.61, 0.2], [0.56, 0.285], [0.47, 0.29]]; sc.tube(R.map(([z, y]) => V(x, y, z)), R.map((_, i) => [i > 6 ? 0.012 : 0.0145, 0.017]), { n: 6, front: X1, col: (i, j) => paint, w, cap: [0.5, 0.8] });
    for (const z of [-0.36, -0.03, 0.27]) sc.tube([V(x, 0.02, z), V(x * 0.93, SEAT - 0.03, z)], [0.013, 0.0155], { n: 5, col: wood, w, cap: [0, 0] }); sc.tube([V(x * 0.95, SEAT - 0.03, -0.5), V(x * 0.95, SEAT - 0.03, 0.36), V(x, 0.235, 0.585)], [0.014, 0.014, 0.012], { n: 5, col: wood, w, cap: [0.5, 0.5] });
    { const n = 9, a = V(x * 0.96, 0.27, 0.55), b = V(x, 0.5, 0.1); sc.tube(Array.from({ length: n }, (_, i) => V().lerpVectors(a, b, i / (n - 1)).add(V(0, -0.05 * S(Math.PI * i / (n - 1)), 0))), Array(n).fill(0.0075), { n: 4, col: rope, cap: [0, 0], w: (p, i) => [[w, 1 - i / (n - 1)], ['rein' + (s > 0 ? 'L' : 'R'), i / (n - 1)]] }); }
  }
  for (const z of [-0.36, -0.03, 0.27]) sc.tube([V(-WIDE, SEAT - 0.03, z), V(WIDE, SEAT - 0.03, z)], [0.013, 0.013], { n: 5, col: wood, w, cap: [0.5, 0.5] }); sc.tube([V(-WIDE - 0.02, 0.29, 0.5), V(0, 0.29, 0.5), V(WIDE + 0.02, 0.29, 0.5)], [0.016, 0.017, 0.016], { n: 6, col: paint, w, cap: [0.6, 0.6] });
  for (const [k, x] of [-0.135, -0.045, 0.045, 0.135].entries()) { const L = k % 3 ? 0.4 : 0.36, X = 0.039; sc.grid(4, 4, (i, j) => V(x + [-1, 1, 1, -1][j] * X * (i % 3 ? 1 : 0.9), SEAT - 0.02 + (j < 2 ? 0 : 0.02) - (i % 3 ? 0 : 0.002), [-0.52, -0.5, L - 0.02, L][i]), { col: k % 3 ? wood : paint, w }); for (const [z, s] of [[-0.52, -1], [L, 1]]) sc.grid(2, 2, (i, j) => V(x + (j ? 1 : -1) * X * 0.9, SEAT - 0.02 + (i ? 0.018 : 0.002), z), { closed: false, col: wood, w, ink: false, out: () => V(0, 0, s) }); }
  rig.tick((_t, _dt, { bones: b, sledgeK: k }) => { if (k > 0) for (const n of ['cbL', 'cbR', 'skB']) if (b[n]) { b[n].rotation.x = lerp(b[n].rotation.x, 1.32, k); b[n + '2'].rotation.x *= 1 - k; } }); // the back of a coat or a skirt lies on the seat behind; asked for late, so it has the last word
  rig.root.add(g); sc.build(g, { sphere: new THREE.Sphere(V(0, 0.3, 0), 1.3) }); g.visible = false; return g;
}

export function skating(k) {
  const { r, st, d, size, thigh, shin, leg0, add, arm, hand, rest, breathe, glance, hang, clear, twoBone, aim, track, carry, on, ebb } = k, steady = st.steady || 0;
  const M = { at: V(), seen: false, t: 0, v: 0, a: 0, yaw: null, w: 0, lean: 0, go: 0, halt: 0, stop: 0, ph: 0, vy: 0, slope: 0 }, qh = rot(), qf = rot(), ql = rot(), q1 = rot(), J = V(), F = V(), up = V(), out = V(), dir = V(), E = new THREE.Euler(), ease = (x, to, rate, dt) => x + (to - x) * (1 - Math.exp(-rate * dt));
  r.strokes = 0; const down = { L: 1, R: 1 }, _b = V();
  r.blade = (q, to = V()) => { const b = r.bones['blade' + q]; if (!b || !r.skateOn || r.cur.name !== 'skate' || !down[q]) return null; r.root.updateWorldMatrix(true, true); return b.localToWorld(to.set(0, -BLADE - 0.006, 0)); };
  /** Speed, its change and the turning, read off the root since last time. */
  const sense = () => {
    const p = r.root.position, yaw = r.root.rotation.y, dt = clamp(r.wasDt, 1e-3, 0.1); if (!M.seen || r.time - M.t > 0.3) { M.v = r.rush === undefined ? 0 : r.rush * 11; M.a = M.w = M.lean = M.go = M.halt = M.stop = M.vy = M.slope = 0; M.yaw = null; M.at.copy(p); }
    const x = p.x - M.at.x, z = p.z - M.at.z, far = Math.hypot(x, z), was = M.v; M.v = ease(M.v, r.rush === undefined ? (far < 2 ? far / dt : M.v) : r.rush * 11, 9, dt); M.vy = r.climb ?? ease(M.vy, clamp((p.y - M.at.y) / dt, -20, 20), 7, dt); M.a = ease(M.a, clamp((M.v - was) / dt, -20, 20), 6, dt);
    let dy = M.yaw === null ? 0 : yaw - M.yaw; dy = Math.atan2(S(dy), C(dy)); M.yaw = yaw; M.w = ease(M.w, clamp(dy / dt, -5, 5), 7, dt); M.at.copy(p); M.seen = true; M.t = r.time; r.stream = clamp(M.v / 13, 0, 0.85); return dt;
  };
  /** One leg from its hip joint to a blade standing at (x, z), `y` over the ice; yaw: toes out to the left +, roll: the boot tilts over to the right +, heel: toes down. */
  const plant = (b, w, q, x, y, z, yaw, roll, heel, hx, hy, hz, low = BLADE, knee = 0) => {
    const s = SIDE[q]; J.set(s * d.hipX, -0.03, 0).applyQuaternion(qh); J.x += hx; J.y += hy; J.z += hz; qf.setFromAxisAngle(Y1, yaw).multiply(q1.setFromAxisAngle(Z1, roll)).multiply(q1.setFromAxisAngle(X1, heel)); F.set(0, d.ankY + low, 0).applyQuaternion(qf); F.x += x; F.y += y - low + 0.15 * pos(S(heel)); F.z += z + 0.15 * (1 - C(heel)); up.set(S(yaw * 0.7) + knee, 0.1, C(yaw * 0.7));
    const bend = twoBone(J, F, thigh, shin, up, out, dir); aim(ql, out, dir); E.setFromQuaternion(q1.copy(qh).invert().multiply(ql)); add(b['leg' + q], E.x * w, E.y * w, E.z * w); add(b['shin' + q], bend * w); ql.multiply(q1.setFromAxisAngle(X1, bend)); E.setFromQuaternion(ql.invert().multiply(qf)); add(b['foot' + q], E.x * w, E.y * w, E.z * w);
  };
  const hips = (b, w, x, y, z, tip, turn, roll) => { qh.setFromAxisAngle(Z1, roll).multiply(q1.setFromAxisAngle(Y1, turn)).multiply(q1.setFromAxisAngle(X1, tip)); b.hips.position.x += x * w; b.hips.position.y += (y - d.hipY - 0.03) * w; b.hips.position.z += z * w; E.setFromQuaternion(qh); add(b.hips, E.x * w, E.y * w, E.z * w); };

  // One foot through a whole stride: set down under the body, carry it, lean off it, push out and back until the leg is long, then a low loop behind and home.
  const T = [0, 0.16, 0.34, 0.48, 0.6, 0.7, 0.79, 0.9, 1], OUT = [0.03, 0.05, 0.088, 0.15, 0.275, 0.375, 0.375, 0.2, 0.03], AHEAD = [0.085, 0.07, 0.03, -0.01, -0.07, -0.155, -0.29, -0.21, 0.085], UP = [0, 0, 0, 0, 0, 0, 0.055, 0.06, 0], TOE = [0.03, 0.05, 0.07, 0.15, 0.42, 0.56, 0.5, 0.24, 0.03], EDGE = [-0.02, -0.05, -0.02, 0.08, 0.28, 0.42, 0.28, 0.07, -0.02], HEEL = [0, 0, 0, 0, 0.02, 0.14, 0.5, 0.36, 0];
  r.clip('skate', (b, t, _k, w) => {
    const dt = sense(), v = M.v, go = clamp(v / 9, 0, 1), roll = sm(0.25, 1.1, v), told = !!r.lean; // how fast, and whether at all
    M.halt = ease(M.halt, (r.brake ?? (M.a < -5.5 ? 1 : 0)) * sm(0.5, 2, v), 14, dt); const K = M.stop = ease(M.stop, M.halt, 14, dt); /* twice over, so that it starts softly */ M.lean = ease(M.lean, told ? clamp(r.lean, -1, 1) * 0.62 * sm(0.5, 4, v) : clamp(Math.atan(v * M.w / 9.8) * 0.85, -0.62, 0.62), 7, dt);
    const th = M.lean * (1 - K), A = clamp(Math.abs(th) / 0.62, 0, 1), L = Math.sign(th), carve = sm(0.3, 0.75, A) * (1 - K); const want = (r.push ?? (M.a > -0.7 ? 1 : 0)) * roll * (1 - carve) * (1 - K); if (M.go < 0.02 && want > 0.05) M.ph = 0; // the right foot pushes first
    M.go = ease(M.go, want, want > M.go ? 5 : 3, dt); const e = M.go, was = M.ph; M.ph = (M.ph + dt / lerp(1.35, 2.15, go)) % 1; if (e > 0.25 && (Math.floor(was * 2 + 0.98) !== Math.floor(M.ph * 2 + 0.98) || was > M.ph)) r.strokes++;
    const ph = M.ph * PI2, side = C(ph - 0.3 * PI2) * e, W = Math.max((1 - steady) * roll * (1 - sm(1.7, 3.4, v)) * (1 - K), r.wobble || 0), w1 = wave(r.time, 1.15) * 0.7 + wave(r.time, 1.9, 1) * 0.3, w2 = wave(r.time, 0.93, 2) * 0.7 + wave(r.time, 2.2) * 0.3; // side: weight over the left foot 1 .. right foot -1
    // hips: low when fast, sinking a little into every push; out over the standing foot; inside the turn
    const high = lerp(0.965, 0.865, go) - 0.03 * e * (0.5 + 0.5 * C(2 * ph - 2.5)) - 0.1 * carve - 0.17 * K - 0.045 * W - 0.1 * r.thud, H = d.ankY + high * leg0 * C(th * 0.9), hx = (0.088 * side + 0.014 * (1 - e) * ebb(9) * (1 - roll)) * size + S(th) * (H - 0.05) + 0.03 * W * w1, hz = (0.045 - 0.035 * go - 0.02 * e + 0.02 * W * w2) * size - 0.2 * K * size, tip = 0.05 + 0.13 * go + 0.05 * e + 0.04 * carve - 0.1 * K + 0.12 * r.thud, turn = -0.1 * C(ph - 0.7 * PI2) * e + 0.2 * th - 1.12 * K, lift = 0.045 * side - 0.5 * th; breathe(b, r.time, w);
    hips(b, w, hx, H + 0.03, hz, tip, turn, lift - 0.1 * W * w1);
    for (const q of LR) {
      const s = SIDE[q], f = (M.ph + (s > 0 ? 0 : 0.5)) % 1, z0 = 0.02 * s * ebb(11, 2) * (1 - roll) - 0.012, inner = s * L > 0 ? 1 : -1, sl = (AHEAD[0] - AHEAD[7]) / 0.1, tk = (Y, m = 0) => track(T, Y, f, m, m);
      let x = s * (0.105 + 0.03 * W), z = z0 + 0.05 * s * roll, y = 0, yaw = s * lerp(0.24, 0.04, roll), edge = s * (0.13 * W + 0.05 * W * w2), heel = 0; // gliding on both feet, the left a little in front
      if (e > 0.001) { x = lerp(x, s * tk(OUT, 0.15) * size, e); z = lerp(z, (tk(AHEAD, -0.1) - 0.02) * size, e); y = pos(tk(UP)) * size * e; yaw = lerp(yaw, s * tk(TOE, 0.1), e); edge = lerp(edge, s * tk(EDGE), e); heel = pos(tk(HEEL)) * e; }
      if (carve > 0) { x = lerp(x, s * 0.135 * size, carve); z = lerp(z, (0.15 * inner - 0.02) * size, carve); yaw = lerp(yaw, 0.12 * L, carve); y *= 1 - carve; heel *= 1 - carve; } edge -= th * (0.85 + 0.1 * inner);
      if (K > 0) { x = lerp(x, 0.02 * size, K); z = lerp(z, (s > 0 ? 0.19 : -0.17) * size, K); yaw = lerp(yaw, s > 0 ? -1.2 : -1.32, K); edge = lerp(edge, 0.36, K); y *= 1 - K; heel *= 1 - K; }
      down[q] = y < 0.003 && heel < 0.2 ? 1 : 0; plant(b, w, q, x, y, z, yaw, edge, heel, hx, H + 0.03, hz, BLADE, -0.35 * s * W);
    }
    // the back stays long; the shoulders go with the glide, the head stays quiet and looks where we are going
    const sw = C(ph - 0.69 * PI2) * e, lag = C(ph - 0.77 * PI2) * e, cc = C(ph - 0.8 * PI2) * e, look = 1 - 0.7 * r.lookW; add(b.spine, (0.05 + 0.04 * go + 0.02 * carve + 0.06 * K + 0.07 * W * w2 + 0.1 * r.thud) * w, (-0.1 * sw + 0.18 * K + 0.12 * th) * w, (0.03 * cc + 0.2 * th + 0.1 * W * w1) * w); add(b.chest, (0.03 + 0.03 * go) * w, (-0.15 * sw + 0.26 * K + 0.16 * th) * w, (0.02 * cc + 0.12 * th + 0.05 * W * w2 - 0.06 * K) * w);
    add(b.neck, (-0.04 - 0.06 * go) * w, (0.12 * sw + 0.26 * K + 0.1 * th) * look * w, 0.08 * th * w); add(b.head, (-0.06 - 0.12 * go - 0.03 * e + 0.08 * W) * w, (0.2 * sw + 0.34 * K + 0.16 * th) * look * w, (0.02 * cc + 0.12 * th - 0.05 * W * w1) * w); if (go < 0.15) glance(b, w * (1 - go / 0.15));
    for (const q of LR) {
      const s = SIDE[q], m = s > 0 ? 1 : -1, a = m * sw, l = m * lag, fw = pos(a), bk = pos(-a), inside = carve * (s * L > 0 ? 1 : 0), outside = carve * (s * L > 0 ? 0 : 1), slow = (1 - roll) * (1 - W), o = clear();
      // loose and long: forward and across on the side that pushes, back and a little out on the other
      const x = 0.05 + 0.12 * go * (1 - e) - 0.6 * fw + 0.6 * bk + 0.12 * inside - 0.42 * outside + (s > 0 ? -0.55 : 0.1) * K - 0.45 * W + 0.4 * W * m * w2, wide = o + 0.05 * roll + 0.11 * go * (1 - 0.6 * e) + 0.16 * bk + 0.22 * inside + 0.55 * outside + (s > 0 ? 0.62 : 0.5) * K + (0.78 + 0.4 * w1 * m) * W, bend = 0.3 + 0.1 * roll + 0.34 * pos(l) - 0.08 * bk + 0.1 * outside + 0.3 * K + 0.25 * W + 0.3 * r.thud;
      arm(b, w, q, x, wide, bend, -0.12 * slow - 0.42 * fw * (1 - 0.5 * W), -0.3); hand(b, w, q, lerp(0.34, 0.08, Math.max(W, K)), lerp(0.24, 0.02, Math.max(W, K)), 0.06 * l, 0.06 + 0.14 * bk + 0.2 * W);
    }
    add(b.coat, 0.1 * go * w, 0, -0.2 * th * w);
  });

  // Sitting well back, heels braced on the bar, a rein in each hand; the whole body goes into the bend.
  const reach = Math.min(0.4, -0.2 * size + leg0 * 0.8), back = reach - leg0 * 0.8, board = (b, w, air) => {
    const dt = sense(), lie = M.lean = ease(M.lean, clamp(r.lean || 0, -1, 1), 8, dt), go = r.rush ?? clamp(M.v / 13, 0, 1), s0 = r.slope ?? (air ? clamp(M.vy * 0.06, -0.4, 0.3) : M.v > 0.8 ? Math.atan2(M.vy, M.v) : 0); M.slope = ease(M.slope, clamp(s0, -0.7, 0.7), air ? 5 : 12, dt);
    const jolt = air ? 0 : wave(r.time, 5.3) * 0.004 * go, roll = -0.15 * lie, qs = b.sled.quaternion.setFromEuler(E.set(-M.slope, 0, roll)); b.sled.position.set(0, Math.abs(S(roll)) * WIDE + jolt, 0); // the inside runner stays in the snow
    const T2 = -0.16 - 0.1 * go + 0.34 * r.thud + 0.1 * air, y = SEAT + (0.105 + 0.05 * air - 0.02 * r.thud) * size, fx = 0.105; qh.copy(qs).multiply(q1.setFromAxisAngle(Z1, -0.2 * lie)).multiply(q1.setFromAxisAngle(X1, T2)); J.set(0.045 * lie * size, y, back).applyQuaternion(qs).add(b.sled.position); const hx = J.x, hy = J.y, hz = J.z;
    b.hips.position.x += hx * w; b.hips.position.y += (hy - d.hipY - 0.03) * w; b.hips.position.z += hz * w; E.setFromQuaternion(qh); add(b.hips, E.x * w, E.y * w, E.z * w);
    for (const q of LR) {
      const s = SIDE[q]; J.set(s * d.hipX, -0.03, 0).applyQuaternion(qh); J.x += hx; J.y += hy; J.z += hz; F.set(s * fx * lerp(1, 1.12, air), SEAT + d.ankY * 0.92 + 0.05 * air * size, reach).applyQuaternion(qs).add(b.sled.position); up.set(s * (0.16 + 0.3 * pos(s * lie)), 1, 0.3).applyQuaternion(qs);
      const bend = twoBone(J, F, thigh, shin, up, out, dir); aim(ql, out, dir); E.setFromQuaternion(qf.copy(qh).invert().multiply(ql)); add(b['leg' + q], E.x * w, E.y * w, E.z * w); add(b['shin' + q], bend * w); ql.multiply(q1.setFromAxisAngle(X1, bend)); qf.copy(qs).multiply(q1.setFromAxisAngle(Y1, s * 0.16)).multiply(q1.setFromAxisAngle(X1, -0.42)); E.setFromQuaternion(ql.invert().multiply(qf)); add(b['foot' + q], E.x * w, E.y * w, E.z * w);
    }
    breathe(b, r.time, w); add(b.spine, (0.12 + 0.05 * go + 0.1 * r.thud - 0.1 * air) * w, 0.1 * lie * w, -0.22 * lie * w); add(b.chest, (0.08 + 0.04 * go - 0.08 * air) * w, 0.12 * lie * w, -0.16 * lie * w); add(b.neck, (-0.02 + 0.06 * go) * w, 0.1 * lie * w, 0.1 * lie * w); add(b.head, (-0.08 + 0.06 * go - 0.14 * air + M.slope * 0.5) * w, 0.2 * lie * w, 0.22 * lie * w);
    for (const q of LR) { const s = SIDE[q], I = s * lie, y1 = SEAT + (0.33 + 0.05 * pos(I) - 0.05 * pos(-I) + 0.14 * air) * size + 0.004 * jolt; arm(b, w, q, -0.5, 0.25, 0.7); rest(q, w, 'sled', [0.215 * size + 0.05 * pos(I), y1, back + (0.3 - 0.15 * pos(I) + 0.1 * pos(-I)) * size], [0.85, -0.35, -0.55], [-0.35, -0.3, 0.88], [-0.25, 0.92, 0.25], 0.05); r.hold[q].self = true; r.hold[q].out = 0.03; hand(b, w, q, 0.95, 0.9); }
  };
  r.clip('sledge', (b, t, _k, w) => { if (b.sled) board(b, w, 0); }, Infinity); r.clip('sledgeair', (b, t, _k, w) => { if (b.sled) board(b, w, sm(0, 0.16, t)); }, Infinity);
  // the ropes end in the fists
  const _q = rot(); r.after.push(() => { const b = r.bones; if (!b.sled || !r.sledge.visible) return; for (const q of LR) carry(b['hand' + q], b.body, b['rein' + q].position.set(-SIDE[q] * 0.012, -0.066 * d.hand, 0.012), _q); });
}
