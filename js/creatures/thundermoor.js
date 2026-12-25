// Thundermoor: Gorrumble grown until things grow on it. A ram the size of a cottage with a patch of real moor on its back, heather and standing stone and all,
// and a low black cloud of its own that rains on nobody else. Horns like sea cliffs. The lamb's ring is carved in the stone now.
import { Kit, Rig, THREE, STORM, wave, bump, ramp01, clamp, lerp, puff, xf, lathe, ball, tube, tuft, rings, crisp, disc2, ring2, strip2, frame, decal, fade, earLeaf, hoofShape } from './drumlin.js';
import { glow } from '../core/toon.js';
import { pace, recentre } from './gait.js';

const C = { ...STORM, wool: 0x4a7093, wool2: 0x82a9c6, tip: 0xcfe3ee, deep: 0x2c4663, peat: 0x3b2b2a, peat2: 0x5d4236, moss: 0x5c7a35, moss2: 0x8fa342, straw: 0xe0c463, heath: 0x7d3f86, heath2: 0xc2609f, heath3: 0xf4a6cf, slate: 0x55677c, slate2: 0x8496a8, slate3: 0xc3cfd8, slate4: 0x3a4a5f, rust: 0xb08a5c, stone: 0x99a1a6, stone2: 0xd2d6d0, stone3: 0x67717e, lichen: 0xe8b13e, black: 0x1c2133, cloud: 0x2b334c, cloud2: 0x566281, cloud3: 0xc3cde0 };
const V = (x, y, z) => new THREE.Vector3(x, y, z), TAU = Math.PI * 2, LR = ['L', 'R'], sg = (s) => (s === 'L' ? 1 : -1), S2 = (s) => (s > 0 ? 'L' : 'R');
const rnd = (n) => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); }; // the same moor every time

// the great body as one surface: [z, middle, half width, up, down] from rump to throat
const HULL = [[-1.26, 1.06, 0.2, 0.2, 0.2], [-1.12, 1.07, 0.5, 0.42, 0.4], [-0.72, 1.1, 0.73, 0.56, 0.5], [-0.2, 1.12, 0.8, 0.66, 0.54], [0.3, 1.15, 0.8, 0.8, 0.57], [0.66, 1.15, 0.7, 0.72, 0.54], [0.96, 1.14, 0.5, 0.48, 0.42]];
const at = (z) => { let i = 0; while (i < HULL.length - 2 && z > HULL[i + 1][0]) i++; const a = HULL[i], b = HULL[i + 1], k = clamp((z - a[0]) / (b[0] - a[0])), s = k * k * (3 - 2 * k) * 0.5 + k * 0.5; return a.map((v, j) => lerp(v, b[j], s)); };
/** Height of the back over (x, z). */
const back = (x, z) => { const [, m, w, u] = at(z), q = clamp(Math.abs(x) / w); return m + u * Math.sqrt(1 - q * q * 0.98); };
/** A horn split like slate: long beds laid one on another round the curl, each broken off a little further on than the one above, the longest running out to a point.
 *  beds: [from, to (heights across the horn, in radii), half width, how far along it reaches, segments, colour of its edge, colour of its face]. Returns [geometry, colour] pairs. */
function slates(path, middle, radii, beds) {
  const curve = new THREE.CatmullRomCurve3(path.map((p) => V(...p)), false, 'centripetal'), M = V(...middle), R = (u) => { const q = u * (radii.length - 1), i = Math.min(radii.length - 2, q | 0); return lerp(radii[i], radii[i + 1], q - i); };
  return beds.map(([n0, n1, w, to, seg, edge, face], l) => {
    const pos = [], put = (a, b, c, o) => { const nn = V().crossVectors(b.clone().sub(a), c.clone().sub(a)), out = a.clone().add(b).add(c).divideScalar(3).sub(o); for (const q of nn.dot(out) > 0 ? [a, b, c] : [a, c, b]) pos.push(q.x, q.y, q.z); }, quad = (a, b, c, d, o) => { put(a, b, c, o); put(a, c, d, o); }; let was = null, mid0 = null;
    for (let j = 0; j <= seg; j++) {
      const u = (j / seg) * to, p = curve.getPointAt(u), T = curve.getTangentAt(u), N = p.clone().sub(M); N.addScaledVector(T, -N.dot(T)).normalize(); const B = V().crossVectors(T, N), r = R(u), tip = to > 0.99 && j === seg ? 0.06 : 1, cut = j === seg && tip === 1 ? 0.3 : 0;
      const c = (n, q, back) => p.clone().addScaledVector(N, n * r * tip).addScaledVector(B, q * r * tip * (1 + 0.2 * (rnd(l * 11 + j * 3 + (q > 0 ? 1.7 : 0)) - 0.5))).addScaledVector(T, -back * r), k = [c(n0, -w, 0), c(n1, -w * 0.94, cut), c(n1, w * 0.94, cut * 0.4), c(n0, w, 0)], mid = p.clone().addScaledVector(N, (n0 + n1) / 2 * r);
      if (was) { const o = mid.clone().add(mid0).multiplyScalar(0.5); quad(was[0], was[1], k[1], k[0], o); quad(was[1], was[2], k[2], k[1], o); quad(was[2], was[3], k[3], k[2], o); if (!l) quad(was[3], was[0], k[0], k[3], o); } if (j === seg && tip === 1) quad(...k, mid0); was = k; mid0 = mid;
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); const m = l ? 6 : 8; const slab = [face, new THREE.Color(face).lerp(new THREE.Color(C.slate3), 0.32).getHex(), new THREE.Color(face).lerp(new THREE.Color(C.slate), 0.4).getHex()]; return [crisp(g, 48), (x, y, z, a, t) => (t >= seg * m ? C.slate3 : t % m > 1 && t % m < 4 ? slab[Math.floor(rnd(Math.floor(t / m) + l * 5) * 3)] : edge)];
  });
}
/** Fleece hanging in one ragged tier round the back, lock by lock. Carries along = down the lock, across = 0 in the parting, 1 on the swell. locks: [angle from straight behind, height of its tip]; point: how sharp the tips are. */
function tier(locks, top, plan, { cols = 4, rows = [0, 0.4, 0.78, 1], out = [0, 0.09, 0.13, 0.07], point = 0.2 } = {}) {
  const pos = [], al = [], ac = [], idx = [], W = (locks.length - 1) * cols + 1;
  rows.forEach((v, j) => { for (let i = 0; i < W; i++) { const f = Math.min(locks.length - 2, Math.floor(i / cols)), k = i / cols - f, b = Math.sin(k * Math.PI), tip = locks[f][1], a = lerp(locks[f][0], locks[f + 1][0], k) + 0.06 * v * (rnd(f * 3.7) - 0.3), p = plan(a, 1 + out[j] * (0.25 + 0.75 * b), lerp(top, tip + point * (1 - b) ** 1.3, v)); pos.push(p.x, p.y, p.z); al.push(v); ac.push(b); if (i && j) { const q = pos.length / 3 - 1; idx.push(q - W - 1, q - W, q - 1, q - W, q, q - 1); } } });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('along', new THREE.Float32BufferAttribute(al, 1)); g.setAttribute('across', new THREE.Float32BufferAttribute(ac, 1)); g.setIndex(idx); g.computeVertexNormals(); return g;
}

export function build({ quality } = {}) {
  const rig = new Rig({ id: 'thundermoor', height: 2.6, radius: 1.12, durs: { idle: 4.4, walk: 1.26, run: 0.84, attack: 1.15, energy: 1.6, hurt: 0.6, faint: 2, happy: 1.6, appear: 1.5, sleep: 4 } }), K = new Kit(rig, quality), n = (x) => K.n(x);
  K.joint('trunk', 'body', 0, 1.0, -0.6); K.joint('drum', 'trunk', 0, 0.92, 0.6, 1.36); K.joint('skin', 'drum', 0, 0.98, 0.97, 1.36); K.joint('neck', 'trunk', 0, 1.24, 0.78); K.joint('head', 'neck', 0, 1.34, 1.1); K.joint('beard1', 'head', 0, 1.06, 1.5); K.joint('beard2', 'beard1', 0, 0.86, 1.52);
  K.joint('moor', 'trunk', 0, 1.7, -0.3); K.joint('stone', 'moor', 0.02, 1.86, 0.1, 0.1, 0.1, -0.08); K.joint('cloud', 'trunk', 0, 2.45, -0.72); K.joint('cloudB', 'cloud', 0.1, 2.45, -1.0);
  for (const s of [1, -1]) {
    const S = S2(s);
    K.joint('f' + S, 'trunk', s * 0.55, 1.06, 0.42); K.joint('k' + S, 'f' + S, s * 0.63, 0.54, 0.6); K.joint('pf' + S, 'body', s * 0.64, 0.15, 0.5); K.reach('f' + S, 'k' + S, 'pf' + S, [0, 0, 1]);
    K.joint('h' + S, 'trunk', s * 0.4, 0.98, -0.74); K.joint('c' + S, 'h' + S, s * 0.47, 0.43, -1.0); K.joint('ph' + S, 'body', s * 0.48, 0.14, -0.86); K.reach('h' + S, 'c' + S, 'ph' + S, [0, 0, -1]);
    K.joint('kettle' + S, 'trunk', s * 0.79, 1.26, 0.28, 0.05, -s * 0.2, -s * 1.22); K.joint('ear' + S, 'head', s * 0.29, 1.34, 1.1); K.joint('wool' + S, 'trunk', s * 0.72, 1.3, -0.4);
  }
  K.joint('boltA', 'stone', 0.04, 2.66, 0.18); K.joint('boltB', 'stone', 0.04, 2.66, 0.18); K.joint('boltC', 'cloud', 0, 2.3, -0.72); K.joint('bow', 'moor', 0, 1.5, -0.4, 0, 0.55, 0);
  for (const i of [0, 1]) { K.joint('bird' + i, 'moor', 0, 1.7, -0.3); for (const s of [1, -1]) K.joint('wing' + i + S2(s), 'bird' + i, s * 0.03, 1.73, -0.3); }
  K.joint('rump', 'trunk', 0, 1.2, -1.1); K.joint('tail1', 'trunk', 0, 1.16, -1.2); K.joint('tail2', 'tail1', 0, 0.98, -1.42);

  // ---- the hill of a body
  const seg = n(12), hullRing = ([z, m, w, u, d]) => Array.from({ length: seg }, (_, i) => { const a = (i / seg) * TAU, c = Math.cos(a), s = Math.sin(a); return V(s * w, m + c * (c > 0 ? u : d), z); });
  K.put('trunk', rings(HULL.filter((_, i) => i !== 1).map(hullRing), V(0, 1.06, -1.33), V(0, 1.14, 1.08)), null, { ink: false, soft: (x, y) => hide(y) });

  // turf: one sod, domed over the back, heather in flower across the top of it, its ragged edge hanging down past the shoulders
  const A = n(24), edge = Array.from({ length: A }, (_, i) => 1 + 0.24 * (rnd(i * 3 + 1) - 0.5) + (i % 2 ? -0.04 : 0.04)), sod = (i, r, dy) => {
    const a = (i / A) * TAU, q = r * edge[i], x = Math.sin(a) * q * 0.78, z = -0.28 + Math.cos(a) * q * 0.96, w = at(z)[2], X = clamp(x, -w * 0.84, w * 0.84), e = clamp(r * 4 - 3); return V(X * (1.03 + 0.2 * e), back(X, z) + dy - 0.06 * e - 0.7 * Math.max(0, q - 0.97), z - (z < -0.8 ? 0.09 * e : 0));
  };
  const lay = (r, dy) => Array.from({ length: A }, (_, i) => sod(i, r, dy + (r < 0.95 ? 0.06 * (rnd(i * 7 + r * 31) - 0.5) : 0))), bloom = (x, z) => Math.sin(x * 5.1 + 1.3) + Math.sin(z * 4.3 - 0.6 + x * 2.2);
  K.put('moor', rings([lay(0.36, 0.12), lay(0.72, 0.12), lay(1, 0.09), lay(0.97, -0.05), lay(0.8, -0.05)].reverse(), null, V(0, back(0, -0.3) + 0.12, -0.3)), null, { soft: (x, y, z, a) => { const c = turf(a), f = clamp(bloom(x, z) * 0.9 + 0.75) * clamp((a - 0.6) * 6); return c.lerp(flower(clamp(0.5 + 0.35 * bloom(z, x))), f); } });
  const stalk = (p, d, l, r, col) => { // one sprig: six triangles
    const D = V(...d).normalize(), U = V(0, 0, 1).cross(D).normalize(), W = V().crossVectors(D, U), P = V(...p), m = P.clone().addScaledVector(D, l * 0.42), pos = [], al = [], ix = [0, 1, 2, 0, 2, 3, 0, 3, 1, 4, 2, 1, 4, 3, 2, 4, 1, 3]; for (const [q, k] of [[P, 0], ...[0, 1, 2].map((i) => [m.clone().addScaledVector(U, Math.cos(i * 2.09) * r).addScaledVector(W, Math.sin(i * 2.09) * r), 0.42]), [P.clone().addScaledVector(D, l), 1]]) { pos.push(q.x, q.y, q.z); al.push(k); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('along', new THREE.Float32BufferAttribute(al, 1)); g.setIndex(ix); g.computeVertexNormals(); K.put('moor', g, null, { ink: false, soft: (x, y, z, u) => col(u) });
  };
  for (const [x, z, k, i] of [[0.5, 0.26, 8, 1], [-0.46, 0.3, 7, 2], [0.56, -0.36, 7, 3], [-0.56, -0.26, 8, 4], [0.24, -0.9, 7, 5], [-0.32, -0.86, 7, 6], [0.02, -0.52, 5, 7]]) for (let j = 0; j < k; j++) {
    const q = j * 2.4 + i, d = 0.045 * Math.sqrt(j + 0.3) * 1.6, px = x + Math.sin(q) * d, pz = z + Math.cos(q) * d; stalk([px, back(px, pz) + 0.07, pz], [Math.sin(q) * d * 2.4 + 0.1 * Math.sign(x), 1, Math.cos(q) * d * 2.4 - 0.2], 0.27 + 0.13 * rnd(i * 7 + j), 0.045, spike);
  }
  for (const [x, z, l] of [[0.26, 0.1, 0.36], [-0.16, -0.24, 0.38], [-0.02, -1.0, 0.34], [0.36, -0.6, 0.32]]) for (const q of [-1.2, -0.4, 0.4, 1.2]) stalk([x + q * 0.02, back(x, z) + 0.07, z], [q * 0.4 + 0.15, 1, 0.12 * q - 0.25], l * (1 - 0.18 * Math.abs(q)), 0.022, blade);

  // ---- the standing stone, with the ring cut in it
  const menhir = crisp(rings([[-0.1, 0.2, 0.15], [0.26, 0.21, 0.15], [0.54, 0.19, 0.135], [0.74, 0.12, 0.1]].map(([y, w, d], j) => Array.from({ length: 7 }, (_, i) => { const a = (i / 7) * TAU + 0.2; return V(Math.sin(a) * w * (1 + 0.12 * (rnd(i + j * 9) - 0.5)), y + 0.05 * (rnd(i * 5 + j) - 0.5) * (j ? 1 : 0), Math.cos(a) * d * (1 + 0.12 * (rnd(i * 2 + j * 5) - 0.5))); })), null, V(0.04, 0.84, 0)), 26);
  K.put('stone', menhir, (x, y, z, a, t) => (y > 0.77 ? C.stone2 : t % 14 < 3 ? C.stone3 : C.stone), { local: true, soft: (x, y, z, a, b, c) => c.lerp(mossy, clamp(0.45 - y * 2.2)) });
  for (const [yaw, y] of [[0.1, 0.44], [Math.PI + 0.1, 0.44]]) { const M = frame(yaw, 0.05, [0, y, 0]); for (const s of [1, -1]) { const p = []; for (let j = 0; j <= 7; j++) { const a = 0.95 + j * 0.36; p.push([Math.cos(a) * 0.092 * s + s * 0.003, Math.sin(a) * 0.105 * s + s * 0.012]); } K.put('stone', decal(menhir, M, strip2(p, [0.01, 0.026, 0.028, 0.026, 0.01], 8), { lift: 0.007 }), 0xffffff, { local: true, layer: 'rune' }); } }

  // ---- fleece: heavy locks in three tiers, combed down by a hundred years of its own rain
  const wool = fade(0.42, C.deep, 0.85, C.wool, 1.5, C.wool2), dark = new THREE.Color(0x1a2b41), pale = new THREE.Color(C.tip), round = (a, out, y) => { const c = Math.cos(a), q = Math.sin(a); return V(Math.sign(q) * Math.abs(q) ** 0.8 * 0.8 * out, y, -0.28 - c * 0.92 * out); };
  const fur = (g, lift, lo) => K.put('trunk', g, null, { skin: (x, y, z, u) => { const w = clamp(1.7 - y * 1.05) * 0.85, r = clamp((-z - 0.75) / 0.35); return [['trunk', 1 - w], ['rump', w * r], ['wool' + S2(x), w * (1 - r)]].filter((q) => q[1] > 0.002).sort((q, p) => p[1] - q[1]); }, soft: (x, y, z, u, v) => wool(y + lift).lerp(pale, 0.42 * v * clamp((u - 0.45) * 2.4)).lerp(dark, lo * (1 - v) ** 1.6 * clamp(u * 3)) });
  const locks = (k, w, lo, hi, seed) => Array.from({ length: k + 1 }, (_, i) => [-w + (2 * w * (i + (i && i < k ? 0.42 * (rnd(i * 3 + seed) - 0.5) : 0))) / k, lerp(lo, hi, rnd(i * 5 + seed))]);
  fur(tier(locks(7, 1.82, 0.42, 0.58, 1), 1.1, round, { out: [0, 0.12, 0.17, 0.11], point: 0.3 }), 0, 0.7); fur(tier(locks(8, 1.8, 0.76, 0.92, 4), 1.32, round, { out: [0, 0.14, 0.22, 0.16], point: 0.24 }), 0.08, 0.65); fur(tier(locks(7, 1.76, 1.02, 1.16, 9), 1.45, round, { rows: [0, 0.6, 1], out: [-0.26, 0.1, 0.16], point: 0.2 }), 0.12, 0.6);

  // ---- the chest drum, scarred and mended, still keeping time
  const drumK = 1.42, L = 9, swell = (x, y, z) => { const k = clamp(1 - Math.hypot(x, z) / 0.31), w = k * k * (3 - 2 * k); return [['skin', w], ['drum', 1 - w]]; }, onSkin = { at: K.M.skin.clone().invert().multiply(K.M.drum).multiply(xf(0, 0, 0, 0, 0, 0, drumK)), local: true, ink: false, skin: swell }, F = frame(0, Math.PI / 2), onDrum = { at: xf(0, 0, 0, 0, 0, 0, drumK), local: true };
  K.put('drum', lathe([[0, -0.2], [0.3, -0.16], [0.34, 0.02], [0.33, 0.2], [0.31, 0.24]], n(14)), null, { ...onDrum, ink: false, soft: (x, y) => shell(y) });
  const skin = lathe([[0.335, 0.13], [0.352, 0.2], [0.335, 0.265], [0.2, 0.294], [0, 0.3]], L * 2, (v, a, j) => { if (j === 0) v.y += Math.round((a / Math.PI) * L) % 2 ? 0.06 : -0.03; }), mark = (art, col, l = 0.007) => K.put('skin', decal(skin, F, art, { lift: l }), col, onSkin);
  K.put('skin', skin, null, { ...onSkin, soft: (x, y, z) => vellum(Math.hypot(x, z)) });
  for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU + 0.17, c = Math.cos(a), s = Math.sin(a), t = 0.03; mark({ verts: [[c * 0.275, s * 0.275, 0.5], [c * 0.21 - s * t, s * 0.21 + c * t, 0.5], [c * 0.21 + s * t, s * 0.21 - c * t, 0.5]], tris: [[0, 1, 2]] }, C.wool); }
  mark(ring2(0.142, 0.142, 0.86, 1.14, n(16)), C.deep); // the ring is whole again, held together with gold
  mark(strip2([[-0.12, 0.22], [-0.03, 0.075], [-0.05, 0.015], [0.045, -0.02], [0.02, -0.085], [0.11, -0.215]], [0.004, 0.026, 0.03, 0.03, 0.026, 0.004], 10, true), C.gold, 0.011);
  const hoop = (y, r, w, k = 14, sides = 4) => tube(Array.from({ length: 8 }, (_, i) => [Math.sin((i / 8) * TAU) * r, y, Math.cos((i / 8) * TAU) * r]), w, { seg: n(k), sides, closed: true });
  K.put('drum', hoop(0.23, 0.352, 0.028, 12), C.gold, onDrum);

  // ---- shoulder drums: sunk to the rim in a well of slate
  const lid = lathe([[0.335, 0.0], [0.3, 0.05], [0, 0.075]], n(12)), well = crisp(lathe([[0.4, -0.16], [0.48, -0.03], [0.45, 0.07], [0.35, 0.045]], 9, (v, a, j) => { const k = 1 + 0.12 * (rnd(j * 4 + a * 7) - 0.5); v.x *= k; v.z *= k; v.y += 0.05 * (rnd(a * 5 + j) - 0.5); }), 14);
  for (const s of [1, -1]) {
    const k = 'kettle' + S2(s), o = { local: true };
    K.put(k, well, (x, y, z, a, t) => (y > 0.045 ? C.slate3 : [C.slate, C.slate2, C.slate4][t % 3]), o); K.put(k, lid, null, { ...o, ink: false, soft: (x, y, z) => vellum(Math.hypot(x, z)) }); K.put(k, hoop(0.045, 0.335, 0.03, 12), C.gold, { ...o, ink: false });
  }

  // ---- legs: pillars in shaggy cuffs, knees of slate, hooves worn like doorsteps
  const shank = (x, y) => limb(y), cuff = lathe([[0.18, 0.56], [0.235, 0.34], [0.275, 0.17]], 9, (v, a, j) => { if (j === 2) { const k = Math.round((a / TAU) * 9) % 2; v.y += k ? 0.1 : -0.04; v.x *= k ? 0.92 : 1.04; v.z *= k ? 0.92 : 1.04; } }), hoof = crisp(hoofShape(0.255, 0.24, 8), 30), step = (x, y) => (y < 0.085 ? C.slate4 : y < 0.18 ? C.slate3 : C.slate2);
  for (const s of [1, -1]) {
    const S = S2(s);
    K.put('f' + S, tube([[s * 0.5, 1.26, 0.36], [s * 0.6, 0.88, 0.46], [s * 0.63, 0.5, 0.6]], [0.3, 0.27, 0.19], { seg: 3, sides: n(8) }), null, { soft: shank }); K.put('k' + S, tube([[s * 0.63, 0.62, 0.59], [s * 0.64, 0.38, 0.55], [s * 0.64, 0.15, 0.5]], [0.185, 0.165, 0.16], { seg: 2, sides: n(8) }), null, { ink: false, soft: shank });
    K.put('k' + S, cuff, null, { at: xf(s * 0.64, 0, 0.505), chain: ['k' + S, 'pf' + S], soft: (x, y) => feather(y) }); K.put('pf' + S, hoof, step, { at: xf(s * 0.64, 0, 0.51) });
    K.put('k' + S, crisp(ball(0.165, 0.17, 0.09, 6, 4)), (x, y, z, a, t) => (t % 4 ? C.slate2 : C.slate3), { at: xf(s * 0.633, 0.56, 0.75, -0.12) });
    K.put('h' + S, tube([[s * 0.36, 1.16, -0.7], [s * 0.46, 0.8, -0.8], [s * 0.47, 0.43, -1.0]], [0.33, 0.27, 0.15], { seg: 3, sides: n(8) }), null, { soft: shank }); K.put('c' + S, tube([[s * 0.47, 0.5, -1.0], [s * 0.475, 0.32, -0.94], [s * 0.48, 0.14, -0.87]], [0.15, 0.135, 0.145], { seg: 2, sides: n(8) }), null, { ink: false, soft: shank });
    K.put('c' + S, cuff, null, { at: xf(s * 0.48, 0, -0.87, 0, 0, 0, 0.9), chain: ['c' + S, 'ph' + S], soft: (x, y) => feather(y) }); K.put('ph' + S, hoof, step, { at: xf(s * 0.48, 0, -0.86, 0, 0, 0, 0.9) });
  }

  // ---- head: carried low, under a brow like an overhang
  const H = xf(0, 1.27, 1.32, 0.2, 0, 0, 1.66), head = ball(0.2, 0.2, 0.26, n(13), n(9), (v) => {
    const f = clamp(v.z / 0.26); v.x *= 1 - 0.3 * f; v.y -= 0.07 * f; if (v.z > 0.05) v.z += 0.05 * puff((v.y + 0.09) ** 2, 0.1); if (v.y < -0.02 && f > 0) v.x *= 1.14; if (v.y > 0.08) v.y = 0.08 + (v.y - 0.08) * 0.6;
  });
  K.put('neck', tube([[0, 1.2, 0.6], [0, 1.28, 0.9], [0, 1.26, 1.2]], [0.48, 0.42, 0.3], { seg: 3, sides: n(9) }), null, { ink: false, soft: (x, y) => wool(y - 0.3) });
  K.put('head', head, null, { at: H, soft: (x, y) => mask(y) });
  const muz = ball(0.132, 0.096, 0.108, n(12), 7, (v) => { if (v.y > 0) v.x *= 1 - 2 * v.y; }); muz.translate(0, -0.105, 0.232); K.put('head', muz, null, { at: H, soft: (x, y) => cream(y) });
  for (const s of [1, -1]) K.put('head', decal(muz, frame(0, 0), disc2(0.025, 0.015, { cx: s * 0.044, cy: -0.062, rot: s * 0.5, seg: 8, rows: 1 }), { lift: 0.006 }), C.dark, { at: H, ink: false });
  K.mouth({ at: H, target: muz, look: frame(0, -0.3), y: -0.04, w: 0.084, h: 0.072, line: C.dark, inside: 0x5c1a28, tongue: 0xd96a66, fang: 0.03, lift: 0.006, calm: [[-0.085, 0.004], [-0.043, -0.012], [0, 0.004], [0.043, -0.012], [0.085, 0.004]], thick: 0.12 });
  K.eyes({ at: H, target: head, yaw: 0.62, pitch: 0.05, y: 0.02, rx: 0.066, ry: 0.066, tilt: 0.12, iris: 0xf0a01c, iris2: 0xffe27a, iris0: 0x86400e, pw: 0.42, ph: 0.34, lid: [0.42, 0.34], line: C.skin, lash: 0x0f1924, brow: { bare: true } });
  for (const s of [1, -1]) K.put('brow' + S2(s), crisp(tube([[s * 0.02, 0.07, 0.215], [s * 0.1, 0.116, 0.19], [s * 0.2, 0.135, 0.07]], [0.026, 0.044, 0.02], { seg: 3, sides: 5 }), 30), (x, y, z, a, t) => (t % 3 ? C.slate2 : C.slate3), { at: H });
  // horns: a sea cliff to each side, curling round to a clean point
  const BEDS = [[-0.62, -0.22, 0.62, 0.88, 7, C.slate4, C.slate4], [-0.22, 0.2, 0.96, 1, 10, C.slate2, C.slate2], [0.2, 0.32, 0.8, 0.69, 6, C.rust, C.rust], [0.32, 0.68, 1.04, 0.72, 7, C.slate, C.slate2], [0.68, 1, 0.76, 0.44, 5, C.slate2, C.slate3]];
  for (const s of [1, -1]) {
    const path = [[s * 0.06, 1.5, 1.2], [s * 0.38, 1.82, 1.0], [s * 0.76, 1.83, 0.9], [s * 1.02, 1.54, 0.95], [s * 1.07, 1.17, 1.18], [s * 0.96, 0.94, 1.48], [s * 0.9, 1.0, 1.8], [s * 1.04, 1.32, 2.0]];
    for (const [i, [g, c]] of slates(path, [s * 0.52, 1.28, 1.36], [0.23, 0.275, 0.275, 0.25, 0.215, 0.175, 0.12, 0.04], BEDS).entries()) K.put('head', g, c, { ink: i !== 2 });
    earLeaf(K, 'ear' + S2(s), [s * 0.29, 1.32, 1.14], [s, -0.62, 0.3], 0.31, 0.105, [0, 0.3, 1], C.face, C.peach, 3);
  }
  for (const [x, dx, l] of [[0, 0, 0.32], [0.14, 0.5, 0.27], [-0.14, -0.5, 0.27]]) K.put('head', tuft([x, 1.57, 1.3], [dx, 0.05, 1], l, 0.12, [0, -0.75, 0], { sides: 5, seg: 3, blunt: true }), null, { soft: (x, y, z, a) => wool(0.85 + a * 0.35) });
  // a beard plaited with drum cord
  K.put('beard1', tube([[0, 1.1, 1.52], [0, 0.94, 1.58], [0, 0.78, 1.57], [0, 0.64, 1.53]], (u) => 0.088 * (1 - 0.35 * u) * (Math.round(u * 8) % 2 ? 1.12 : 0.8), { seg: 8, sides: 5 }), null, { chain: ['beard1', 'beard2'], soft: (x, y, z, a) => wool(1.2 - a * 0.35) });
  K.put('beard2', ball(0.062, 0.04, 0.062, 7, 4), C.gold, { at: xf(0, 0.66, 1.535) }); K.put('beard2', tuft([0, 0.65, 1.535], [0, -1, 0], 0.17, 0.058, [0, 0, 0.1], { sides: 5, seg: 3 }), C.wool2);
  // rope tail
  K.put('tail1', tube([[0, 1.24, -1.14], [0, 1.22, -1.36], [0, 1.02, -1.5], [0, 0.78, -1.52]], 0.052, { seg: 7, sides: 5 }), (x, y, z, a) => (Math.floor(a * 7) % 2 ? C.gold : 0xffdb6b), { chain: ['tail1', 'tail2'] });
  K.put('tail2', ball(0.088, 0.076, 0.088, 6, 4), C.gold, { at: xf(0, 0.75, -1.52) }); for (let i = 0; i < 3; i++) { const a = i * 2.09; K.put('tail2', tuft([0, 0.73, -1.52], [Math.cos(a) * 0.35, -1, Math.sin(a) * 0.35], 0.24, 0.055, [0, 0, 0], { sides: 4, seg: 2 }), 0xffdb6b, { ink: i < 1 }); }

  // ---- weather: flat-bottomed, bad-tempered, all its own
  const puffs = (bone, x, y, z, a, b, c, ws = 7, hs = 4) => K.put(bone, ball(a, b, c, n(ws), hs, (v) => { if (v.y < 0) v.y *= 0.25; }), null, { at: xf(x, y, z), soft: (px, py) => gloomy(py / b) });
  puffs('cloud', 0.0, 2.42, -0.74, 0.38, 0.42, 0.38, 9, 5); puffs('cloud', 0.4, 2.4, -0.66, 0.29, 0.28, 0.3); puffs('cloud', -0.38, 2.41, -0.68, 0.3, 0.31, 0.31); puffs('cloudB', 0.2, 2.41, -1.1, 0.3, 0.3, 0.27); puffs('cloudB', -0.24, 2.39, -1.1, 0.27, 0.23, 0.25); puffs('cloud', 0.06, 2.39, -0.4, 0.27, 0.22, 0.22);

  const wet = { uRainT: { value: 0 }, uWet: { value: 1 } }; { // rain that falls on nobody else: thin streaks, moved along in the shader
    const N = quality === 'low' ? 20 : 34, rp = [], rf = [], ri = []; for (let i = 0; i < N; i++) { const a = i * 2.4, d = Math.sqrt((i + 0.5) / N), x = Math.sin(a) * d * 0.58, z = -0.74 + Math.cos(a) * d * 0.52, h = 0.12 + 0.08 * rnd(i), w = 0.009, y0 = 2.37; for (const [dx, dz] of [[1, 0], [0, 1]]) { const b = rp.length / 3; for (const [q, k] of [[-1, 0], [1, 0], [0, 1]]) { rp.push(x + q * dx * w, y0 - 2.45 - h + k * h, z + 0.72 + q * dz * w); rf.push(rnd(i * 7 + 3), y0 - h - back(x, z) - 0.04, rnd(i * 13 + 5)); } ri.push(b, b + 1, b + 2); } }
    const g = new THREE.BufferGeometry(), m = glow(0xbfe3ff, { transparent: true, opacity: 0.8, side: THREE.DoubleSide, forceSinglePass: true, depthWrite: false }); g.setAttribute('position', new THREE.Float32BufferAttribute(rp, 3)); g.setAttribute('aDrop', new THREE.Float32BufferAttribute(rf, 3)); g.setIndex(ri);
    m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, wet); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aDrop; uniform float uRainT, uWet;').replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed.y -= fract(aDrop.x + uRainT * (0.9 + 0.3 * aDrop.x)) * aDrop.y; transformed *= step(aDrop.z, uWet);'); }; m.customProgramCacheKey = () => 'moor-rain';
    const rain = new THREE.Mesh(g, m); rain.frustumCulled = false; rig.bones.cloud.add(rain);
  }
  const jag = (bone, pts, w = 0.034) => K.put(bone, tube(pts, [w, w * 1.05, w * 0.8, 0.004], { seg: 4, sides: 3, cap: 0 }), 0xffe35c, { local: true, layer: 'spark' });
  jag('boltA', [[0, 0, 0], [0.13, 0.2, 0.03], [-0.03, 0.28, -0.02], [0.1, 0.6, 0]]); jag('boltB', [[0, 0, 0], [-0.12, 0.16, -0.04], [0.06, 0.3, 0.02], [-0.09, 0.62, 0.03]]); jag('boltC', [[-0.3, 0.04, 0.44], [-0.02, -0.03, 0.4], [0.06, 0.09, 0.46], [0.42, 0.03, 0.36]], 0.028); jag('boltC', [[0.3, 0.02, -0.5], [0.04, 0.09, -0.62], [-0.02, -0.02, -0.6], [-0.4, 0.05, -0.56]], 0.028);
  { // it is not always in a temper: the bow comes out when it is pleased
    const bands = [0xe8688f, 0xffc95c, 0x9cc65a, 0x5cc8d0, 0x8d74cc], pos = [], col = []; const c = new THREE.Color(), n1 = n(12); bands.forEach((h, j) => { c.set(h); for (let i = 0; i < n1; i++) { const q = [[i, 0], [i + 1, 0], [i + 1, 1], [i, 0], [i + 1, 1], [i, 1]]; for (const [k, r] of q) { const a = (k / n1) * Math.PI, R = 1.42 - (j + r) * 0.066; pos.push(Math.cos(a) * R, Math.sin(a) * R * 0.92, 0); col.push(c.r, c.g, c.b); } } });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); var bow = new THREE.Mesh(g, glow(0xffffff, { vertexColors: true, transparent: true, opacity: 0, side: THREE.DoubleSide, forceSinglePass: true, depthWrite: false })); bow.visible = false; rig.bones.bow.add(bow);
  }
  // two peewits that have lived up there since it was small
  for (const i of [0, 1]) {
    const P = [[0, 0.01, 0.12], [0, 0.045, 0.02], [0.036, 0.004, 0.02], [0, -0.034, 0.02], [-0.036, 0.004, 0.02], [0, 0.02, -0.14]], g = new THREE.BufferGeometry().setFromPoints(P.map((p) => V(...p))); g.setIndex([0, 2, 1, 0, 3, 2, 0, 4, 3, 0, 1, 4, 5, 1, 2, 5, 2, 3, 5, 3, 4, 5, 4, 1]); g.computeVertexNormals();
    K.put('bird' + i, g, (x, y) => (y > 0.012 ? 0x24404a : 0xffffff), { local: true, ink: false });
    for (const s of [1, -1]) { const w = new THREE.BufferGeometry().setFromPoints([[0, 0, 0.055], [0, 0, -0.06], [0.13 * s, 0, 0.03], [0.24 * s, 0, -0.07]].map((p) => V(...p))); w.setIndex([0, 1, 2, 2, 1, 3, 0, 2, 1, 2, 3, 1]); w.computeVertexNormals(); K.put('wing' + i + S2(s), w, (x) => (Math.abs(x) > 0.1 ? 0x24404a : 0xf6f2e6), { local: true, ink: false }); }
  }

  rig.anchor('mouth', 'head', 0, -0.14, 0.62); rig.anchor('chest', 'skin', 0, 0.05, 0); rig.anchor('head', 'head', 0, 0.55, 0.1); rig.anchor('feet', 'body', 0, 0, 0); K.floor(['trunk', 'drum', 'skin', 'head', 'tail2', 'woolL', 'woolR', 'rump']);

  // ---- clips: a hillside with opinions. The hooves hold the ground; everything it carries arrives a moment late
  let storm = 0, wetness = 1, hue = 0, stir = 0; // asked for afresh every frame: lightning, rain, rainbow, frightened birds
  const boom = (b, x, w = 1) => { for (const s of LR) b['kettle' + s].scale.y += 0.35 * x * w; b.skin.position.y += 0.09 * x * w; b.moor.position.y += 0.02 * Math.max(0, x) * w; };
  const shaggy = (b, x, z, w = 1) => { for (const s of LR) { b['wool' + s].rotation.z += sg(s) * z * w; b['wool' + s].rotation.x += x * w; } b.rump.rotation.x += (x + z * 0.6) * w; };
  rig.clip('idle', (b, t, k, w) => { // breathes like weather; then a drop lands on its nose, it looks up at the cloud, and shakes itself
    const s = Math.sin(k * TAU), c = Math.sin(k * TAU - 0.9), up = bump(k, 0.52, 0.61, 0.72), sh = bump(k, 0.68, 0.76, 0.9), q = Math.sin((k - 0.68) * 95) * sh;
    b.trunk.position.y += w * (0.018 * s - 0.016); b.trunk.scale.x += w * 0.01 * s; b.neck.rotation.x += w * (0.035 * c - 0.2 * up + 0.05 * sh); b.neck.rotation.z += w * 0.02 * Math.sin(k * TAU * 2); b.head.rotation.x += w * (0.03 * c - 0.16 * up + 0.08 * sh); b.head.rotation.y += w * (0.12 * Math.sin(k * TAU) * (1 - up) * (1 - sh) + 0.12 * up); b.head.rotation.z += w * (0.1 * up + 0.15 * q);
    shaggy(b, 0, 0.03 + 0.025 * c + 0.05 * q, w); b.moor.scale.y += w * 0.012 * c; b.beard1.rotation.z += w * 0.5 * q; for (const o of LR) b['ear' + o].rotation.z += w * sg(o) * (0.6 * bump(k, 0.49, 0.52, 0.58) + 0.6 * q * sg(o)); b.tail1.rotation.z += w * 0.2 * Math.sin(k * TAU * 2 - 1); stir = Math.max(stir, w * (sh > 0.4 ? 1 : 0));
  });
  const feet = [['phL', 0], ['pfL', 0.24], ['phR', 0.5], ['pfR', 0.74]];
  rig.clip('walk', (b, t, k, w) => { // four slow beats, the whole hill rolling from side to side
    const q = k * TAU; K.stride(w, k, feet, { len: 0.75, lift: 0.17, duty: 0.66, pitch: 0.5, toe: 0.31, heel: 0.24 }); b.trunk.position.y += w * (-0.05 + 0.022 * Math.cos(q * 2 - 0.6)); b.trunk.rotation.z += w * 0.045 * Math.sin(q + 0.6); b.trunk.rotation.y += w * 0.03 * Math.sin(q + 1.2); b.trunk.rotation.x += w * 0.018 * Math.sin(q * 2); b.neck.rotation.x += w * (0.04 + 0.07 * Math.sin(q * 2 + 0.4)); b.head.rotation.x -= w * 0.03 * Math.sin(q * 2); b.head.rotation.z -= w * 0.03 * Math.sin(q);
    shaggy(b, 0.03 * Math.sin(q * 2 - 1), 0.05 + 0.05 * Math.sin(q * 2 - 1.4), w); b.moor.rotation.z -= w * 0.02 * Math.sin(q - 0.3); b.stone.rotation.z -= w * 0.03 * Math.sin(q - 0.7); b.tail1.rotation.z += w * 0.3 * Math.sin(q - 0.5); boom(b, 0.12 * (Math.max(0, Math.sin(q * 2 + 1.2)) ** 4), w);
  });
  rig.clip('run', (b, t, k, w) => { // a landslide with horns
    const q = k * TAU, air = 0.5 - 0.5 * Math.cos(2 * q - 1.9); K.stride(w, k, [['phL', 0], ['phR', 0.1], ['pfL', 0.48], ['pfR', 0.6]], { len: 1.05, lift: 0.28, duty: 0.32, pitch: 0.8, toe: 0.31, heel: 0.24 }); b.body.position.y += w * (0.01 + 0.07 * air); b.trunk.position.y -= w * (0.11 - 0.04 * air); b.trunk.rotation.x += w * (0.05 - 0.11 * Math.cos(q - 1.0)); b.neck.rotation.x += w * (0.24 + 0.1 * Math.cos(q - 1.3)); b.head.rotation.x += w * 0.05;
    shaggy(b, 0.24 + 0.1 * Math.cos(q - 1.6), 0.08 + 0.08 * Math.cos(2 * q - 2.4), w); b.stone.rotation.x += w * 0.05 * Math.cos(2 * q - 2.2); b.tail1.rotation.x -= w * 0.7; boom(b, 0.4 * (1 - air) ** 3, w); storm = Math.max(storm, w * 0.35); stir = Math.max(stir, w);
  });
  rig.clip('attack', (b, t, k, w) => { // leans back until the ground creaks, then throws the hill
    const a = ramp01(k, 0, 0.26) * (1 - ramp01(k, 0.33, 0.43)), d = bump(k, 0.33, 0.5, 0.98), hit = bump(k, 0.47, 0.53, 0.76), fly = bump(k, 0.32, 0.42, 0.52), hook = bump(k, 0.49, 0.6, 0.85), rg = Math.sin(k * 80);
    b.trunk.position.z -= w * 0.27 * a; b.trunk.position.y -= w * (0.12 * a + 0.16 * hit); b.body.position.z += w * 1.15 * d; b.body.position.y += w * (0.12 * fly); b.trunk.rotation.x += w * (-0.1 * a - 0.07 * fly + 0.14 * hit); b.neck.rotation.x += w * (-0.34 * a + 0.42 * d - 0.42 * hook); b.neck.position.z += w * 0.12 * d; b.head.rotation.x += w * (-0.12 * a + 0.34 * d - 0.4 * hook); b.head.rotation.z += w * 0.06 * hook;
    b.body.scale.y += w * (0.02 * fly - 0.045 * hit); b.body.scale.z += w * (0.05 * fly - 0.05 * hit); shaggy(b, -0.12 * a + 0.35 * fly - 0.3 * hit, 0.06 * a + 0.2 * hit, w); b.stone.rotation.x += w * (0.05 * a - 0.12 * fly + 0.16 * hit + 0.03 * rg * hit); boom(b, 1.3 * hit * (1 + 0.5 * rg), w); storm = Math.max(storm, w * (0.5 * a + hit)); stir = Math.max(stir, w * (k > 0.2 ? 1 : 0));
    LR.forEach((s, i) => { b['pf' + s].position.y += w * 0.3 * bump(k, 0.29 + i * 0.03, 0.39, 0.5); b['pf' + s].position.z += w * (0.3 * fly + 0.16 * hit); b['pf' + s].rotation.x -= w * 0.45 * fly; b['ph' + s].position.z -= w * 0.27 * fly; b['ph' + s].position.y += w * 0.1 * bump(k, 0.36, 0.44, 0.54); b['ph' + s].rotation.x += w * 0.6 * fly; });
    const r = bump(k, 0.06, 0.15, 0.25); b.pfR.position.y += w * 0.12 * r; b.pfR.position.z -= w * 0.16 * r; b.pfR.rotation.x += w * 0.5 * r;
  });
  rig.clip('energy', (b, t, k, w) => { // calls its cloud. The cloud comes, swells, and strikes the stone; then one hoof comes down and every drum on it answers
    const pre = bump(k, 0, 0.12, 0.28), call = ramp01(k, 0.14, 0.36) * (1 - ramp01(k, 0.56, 0.63)), zap = bump(k, 0.4, 0.46, 0.62), slam = bump(k, 0.6, 0.65, 0.9), sh = Math.sin(k * 120), lift = ramp01(k, 0.22, 0.4) * (1 - ramp01(k, 0.57, 0.625));
    b.trunk.rotation.x += w * (0.05 * pre - 0.2 * call + 0.09 * slam); b.trunk.position.y += w * (-0.1 * pre + 0.05 * call - 0.17 * slam); b.trunk.position.z += w * (-0.07 * call + 0.05 * slam); b.trunk.position.x += w * 0.012 * sh * zap; b.neck.rotation.x += w * (0.14 * pre - 0.36 * call + 0.3 * slam); b.head.rotation.x += w * (0.1 * pre - 0.34 * call + 0.1 * slam); b.head.rotation.z += w * 0.03 * sh * zap;
    b.cloud.position.y += w * (0.34 * call - 0.14 * zap - 0.06 * slam); b.cloud.position.z += w * 0.58 * call; b.cloud.scale.addScalar(w * (0.3 * call - 0.12 * slam)); b.cloud.position.x += w * 0.02 * sh * call; b.cloudB.scale.addScalar(w * 0.2 * call); b.stone.scale.y += w * 0.05 * zap; b.stone.rotation.z += w * 0.02 * sh * zap;
    boom(b, 0.5 * zap * sh + 1.9 * slam * (1 + 0.5 * sh), w); shaggy(b, -0.1 * call, 0.08 * zap * (1 + sh) + 0.26 * slam, w); storm = Math.max(storm, w * Math.max(0.7 * call * ramp01(k, 0.26, 0.4), 1.5 * zap, 0.8 * slam)); stir = Math.max(stir, w); wetness = Math.max(wetness, 1);
    b.pfR.position.y += w * 0.44 * lift; b.pfR.position.z += w * (0.16 * lift + 0.08 * slam); b.pfR.rotation.x += w * 0.7 * lift; b.pfL.position.x += w * 0.05 * lift;
  });
  rig.clip('hurt', (b, t, k, w) => { const r = bump(k, 0, 0.18, 1), s = Math.sin(k * 26) * (1 - k); b.trunk.position.z -= w * 0.2 * r; b.trunk.position.y -= w * 0.07 * r; b.trunk.rotation.x -= w * 0.08 * r; b.trunk.rotation.z += w * 0.045 * s; b.neck.rotation.x -= w * 0.18 * r; b.neck.rotation.y += w * 0.2 * r; b.head.rotation.z += w * (0.12 * s + 0.1 * r); b.stone.rotation.z += w * 0.16 * s; b.moor.rotation.z += w * 0.05 * s; b.cloud.scale.y -= w * 0.25 * r; b.cloud.scale.x += w * 0.12 * r; b.pfL.position.y += w * 0.16 * bump(k, 0.02, 0.18, 0.42); b.pfL.position.z -= w * 0.18 * r; b.body.position.z -= w * 0.1 * r; shaggy(b, -0.25 * r, 0.12 * s, w); storm = Math.max(storm, w * 0.8 * r); stir = Math.max(stir, w); });
  rig.clip('faint', (b, t, k, w) => { // sways, goes down at the front, then the whole hill settles; the rain comes on hard and stops
    const wob = Math.sin(k * 20) * bump(k, 0, 0.1, 0.3), a = ramp01(k, 0.12, 0.34), c = ramp01(k, 0.44, 0.68), b1 = bump(k, 0.33, 0.38, 0.5), bo = bump(k, 0.67, 0.72, 0.86);
    b.trunk.rotation.z += w * (0.05 * wob + 0.08 * c); b.trunk.rotation.x += w * (0.24 * a - 0.2 * c - 0.03 * b1); b.trunk.position.y += w * (-0.04 * a - 0.4 * c + 0.03 * bo); b.neck.rotation.x += w * (0.1 * a + 0.1 * c - 0.08 * b1); b.neck.position.y -= w * 0.12 * c; b.neck.rotation.z += w * (0.1 * wob + 0.07 * c); b.head.rotation.x += w * (0.05 * a - 0.04 * c); b.head.rotation.y += w * 0.26 * c; K.rest = Math.max(K.rest, w * c);
    b.stone.rotation.z += w * (0.1 * wob + 0.2 * c + 0.05 * bo); b.cloud.position.y -= w * 0.24 * c; b.cloud.scale.y -= w * 0.45 * c; b.cloud.scale.x += w * 0.12 * c; b.cloud.position.z -= w * 0.1 * c; shaggy(b, 0, 0.3 * c + 0.12 * bo + 0.06 * b1, w); b.tail1.rotation.x -= w * 0.4 * c; boom(b, 0.8 * (b1 + bo), w); wetness = Math.min(wetness, 1 - w * ramp01(k, 0.55, 0.85)); stir = Math.max(stir, w * (k < 0.7 ? 1 : 0));
    LR.forEach((s) => { const o = sg(s); b['pf' + s].position.z += w * (0.08 * a + 0.34 * c); b['pf' + s].position.x += w * o * (0.04 * a + 0.12 * c); b['pf' + s].rotation.y += w * o * 0.35 * c; b['ph' + s].position.z -= w * 0.14 * c; b['ph' + s].position.x += w * o * 0.16 * c; b['ph' + s].rotation.y += w * o * 0.35 * c; });
  });
  rig.clip('happy', (b, t, k, w) => { // a parade ground stamp, left, right, left, and the sun comes out on its own back
    const on = ramp01(k, 0, 0.1) * (1 - ramp01(k, 0.86, 1)), q = k * TAU * 2, s = Math.sin(q); b.neck.rotation.x += w * (-0.18 * on + 0.1 * Math.sin(q * 2) * on); b.neck.rotation.z += w * 0.1 * s * on; b.head.rotation.z += w * 0.05 * s * on; b.trunk.position.y += w * (0.05 * Math.abs(s) - 0.02) * on; b.trunk.rotation.x -= w * 0.035 * on; b.trunk.rotation.z += w * 0.045 * s * on; b.stone.rotation.z -= w * 0.07 * Math.sin(q - 0.5) * on; b.moor.scale.y += w * 0.05 * Math.sin(q * 2 - 1) * on; shaggy(b, 0, (0.06 + 0.08 * Math.sin(q * 2 - 1.2)) * on, w); b.tail1.rotation.z += w * 0.6 * Math.sin(q * 2) * on; boom(b, 1.1 * Math.max(0, Math.sin(q * 2 + 2.4)) ** 3 * on, w);
    b.cloud.position.z -= w * 0.12 * on; b.cloud.position.y += w * 0.08 * Math.abs(s) * on; b.cloud.scale.addScalar(-w * 0.16 * on); hue = Math.max(hue, w * ramp01(k, 0.08, 0.34) * (1 - ramp01(k, 0.84, 1))); wetness = Math.min(wetness, 1 - 0.6 * w * on); stir = Math.max(stir, w * (k < 0.8 ? 1 : 0));
    for (const [z, o] of [['L', 0], ['R', Math.PI]]) { const u = Math.max(0, Math.sin(q + o)) * on; b['pf' + z].position.y += w * 0.34 * u; b['pf' + z].position.z += w * 0.16 * u; b['pf' + z].rotation.x += w * 0.6 * u; }
  });
  const down = (b, w) => { b.trunk.position.y -= w * 0.43; b.neck.position.y -= w * 0.1; for (const q of LR) { const o = sg(q); b['pf' + q].position.z += w * 0.4; b['pf' + q].position.x += w * o * 0.05; b['pf' + q].rotation.y += w * o * 0.12; b['ph' + q].position.z -= w * 0.1; b['ph' + q].position.x += w * o * 0.14; b['ph' + q].rotation.y += w * o * 0.35; } b.tail1.rotation.x -= w * 0.5; };
  rig.clip('appear', (b, t, k, w) => { // only a hill with a stone on it; then the hill stands up
    const s = ramp01(k, 0, 0.16), up = ramp01(k, 0.3, 0.62), h = 1 - up, heave = bump(k, 0.26, 0.5, 0.72), shk = bump(k, 0.6, 0.7, 0.92), q = Math.sin(k * 70) * shk; b.body.scale.addScalar(-1 + s); b.body.scale.x += 0.05 * bump(k, 0.1, 0.18, 0.32); b.body.scale.y -= 0.05 * bump(k, 0.1, 0.18, 0.32); down(b, h); b.neck.rotation.x += 0.32 * h - 0.26 * bump(k, 0.44, 0.62, 0.9); b.head.rotation.x += 0.1 * h - 0.1 * shk; b.head.rotation.z += 0.13 * q; b.trunk.rotation.x += 0.09 * heave * (k < 0.5 ? 1 : 0.4); b.trunk.rotation.z += 0.03 * Math.sin(k * 34) * heave;
    b.cloud.scale.addScalar(-1 + 0.35 * s + 0.65 * ramp01(k, 0.2, 0.6)); b.cloud.position.y -= 0.2 * h; shaggy(b, 0, 0.3 * h + 0.08 * q + 0.08, 1); boom(b, 1.5 * bump(k, 0.62, 0.68, 0.9)); storm = Math.max(storm, 1.4 * bump(k, 0.52, 0.6, 0.8)); wetness = Math.min(wetness, ramp01(k, 0.5, 0.9)); stir = Math.max(stir, k > 0.24 ? 1 : 0); b.beard1.rotation.z += 0.4 * q;
  });
  rig.clip('sleep', (b, t, k, w) => { // from a little way off you would walk straight past it
    const s = Math.sin(k * TAU); K.rest = Math.max(K.rest, w); down(b, w); b.trunk.scale.y += w * 0.016 * s; b.neck.rotation.x += w * (0.2 + 0.015 * s); b.head.rotation.x += w * 0.08; b.head.rotation.z += w * 0.06; shaggy(b, 0, 0.3 + 0.03 * s, w); b.cloud.position.y += w * (-0.2 + 0.03 * s); b.cloud.scale.y += w * (-0.14 + 0.03 * s); b.cloud.scale.x += w * 0.06; wetness = Math.min(wetness, 1 - w);
  });

  // ---- the weather, the drums and the birds keep their own time
  const COLD = new THREE.Color(0x46525f), HOT = new THREE.Color(1.5, 1.12, 0.38), fly = [0, 0], still = [[0.055, 1.02, 0.4], [0.5, -0.02, -0.42]]; let volt = 0, wetNow = 1, hueNow = 0, scare = 0;
  rig.tick((t, dt, r) => {
    const b = r.bones, a = r.cur.name, slow = a === 'sleep' ? 0.5 : 1, h = (t * 0.6) % 1, p = (bump(h, 0, 0.05, 0.18) + 0.6 * bump(h, 0.2, 0.26, 0.4)) * slow, e = Math.min(1, dt * 14); b.skin.position.y += 0.035 * p; for (const s of LR) b['kettle' + s].scale.y += 0.09 * bump(h, 0.02, 0.08, 0.3) * slow;
    b.cloud.position.x += 0.07 * wave(t, 0.07); b.cloud.position.y += 0.03 * wave(t, 0.19); b.cloud.rotation.y += 0.12 * wave(t, 0.05); b.cloudB.position.y += 0.02 * wave(t, 0.23, 1); b.cloudB.scale.addScalar(0.03 * wave(t, 0.17)); b.tail1.rotation.z += 0.12 * wave(t, 0.35); b.beard2.rotation.z += 0.08 * wave(t, 0.4); b.moor.rotation.z += 0.004 * wave(t, 0.3);
    volt += (storm - volt) * e; const idle = (t * 0.23) % 1, tick = idle < 0.025 || (idle > 0.045 && idle < 0.075) ? 0.5 : 0, v = Math.max(volt, a === 'faint' || a === 'sleep' ? 0 : tick), z = Math.floor(t * 22), on = v > 0.12 && rnd(z) < 0.35 + 0.5 * v; K.mats.spark.visible = on; K.mats.spark.color.setScalar(0.85 + 0.5 * rnd(z + 9));
    const strike = on && volt > 0.55; b.boltA.scale.setScalar(strike && z % 2 ? 1 : 1e-4); b.boltB.scale.setScalar(strike && !(z % 2) ? 1 : 1e-4); if (strike) { b.boltA.rotation.y += z * 2.1; b.boltB.rotation.y += z * 1.3; } b.boltC.scale.setScalar(on ? 0.8 + 0.4 * rnd(z + 4) : 1e-4); b.boltC.rotation.y += rnd(z + 2) * 6;
    K.mats.rune.color.copy(COLD).lerp(HOT, clamp(0.16 * p + (strike ? 1.1 : 0.85 * volt) + 0.6 * r._tell * (r.telling === 'dark' ? 0.4 : 1)));
    wetNow += (wetness - wetNow) * Math.min(1, dt * 5); wet.uWet.value = wetNow; wet.uRainT.value += dt * (1.7 + 0.9 * volt); hueNow += (hue - hueNow) * Math.min(1, dt * 9); bow.visible = hueNow > 0.02; bow.material.opacity = 0.72 * hueNow; b.bow.scale.set(0.5 + 0.5 * hueNow, Math.max(0.01, hueNow), 1);
    scare = stir > 0.5 ? 1.6 : Math.max(0, scare - dt); for (const i of [0, 1]) {
      fly[i] = clamp(fly[i] + (scare > 0.25 * i ? dt * 2.6 : -dt * 0.9)); const f = fly[i] * fly[i] * (3 - 2 * fly[i]), g = t * (1.7 + 0.3 * i) + i * 2.9, B = b['bird' + i], R = 0.92 + 0.2 * i, S = still[i], y0 = 1.0 + 0.16 * Math.sin(g * 1.7) + 0.2 * i; B.position.set(lerp(S[0], Math.sin(g) * R, f), lerp(S[1], y0, f) + 0.15 * Math.sin(f * Math.PI), lerp(S[2], Math.cos(g) * R, f)); if (i) B.position.y += 0.02 * (1 - f) * Math.abs(wave(t, 0.8));
      const yaw = i ? -0.7 : 0.8 + 0.5 * clamp(wave(t, 0.11) * 40, -1, 1), dy = g + 1.57 - yaw; B.rotation.set(0, yaw + (dy - Math.round(dy / TAU) * TAU) * f, -0.45 * f); const beat = Math.sin(t * 21 + i * 2); for (const s of [1, -1]) { const W = b['wing' + i + S2(s)]; W.rotation.set(0, s * lerp(1.15, 0, f), s * lerp(-0.35, 0.15 + 0.75 * beat, f)); W.scale.setScalar(lerp(0.72, 1, f)); }
    }
    storm = 0; wetness = 1; hue = 0; stir = 0;
  });
  K.lag((b) => (b.body.position.y + b.trunk.position.y) * 1.2 + b.trunk.rotation.x * 0.6, (b, d) => { b.beard1.rotation.x -= d * 0.7; b.beard2.rotation.x -= d * 0.8; b.tail1.rotation.x += d * 0.6; b.tail2.rotation.x += d * 0.6; for (const s of LR) { b['ear' + s].rotation.z += sg(s) * d * 0.7; b['wool' + s].rotation.z -= sg(s) * clamp(d * 0.5, -0.16, 0.16); } b.rump.rotation.x -= clamp(d * 0.4, -0.14, 0.14); }, 60, 6);
  K.lag((b) => b.body.position.z + b.trunk.position.z * 0.6, (b, d) => { b.cloud.position.z += clamp(d * 0.75, -0.8, 0.5); b.cloud.rotation.x -= clamp(d * 0.35, -0.25, 0.25); b.cloudB.position.z += clamp(d * 0.25, -0.3, 0.2); }, 26, 5.5); // the cloud is always late, and always catches up
  pace(rig, { walk: 0.9, run: 3.9 });
  recentre(K, -0.2); K.finish({ ink: 2.8 }); K.mats.spark.transparent = true; // drawn after the body, and not counted when the camera measures it
  const m = new THREE.Matrix4(); rig.tick(() => { // when the head comes down, the beard lies along the ground ahead of it instead of going through
    const b = rig.bones, e = K.seat(b.beard1, rig.root, m).elements, g = Math.hypot(e[4], e[5], e[6]) || 1, now = Math.atan2(-e[6] / g, e[5] / g), need = Math.acos(clamp((e[13] - 0.05) / (0.62 * g))), more = Math.max(0, need - now); b.beard1.rotation.x -= more * 0.8; b.beard2.rotation.x -= more * 0.45;
  });
  return rig;
}
const mossy = new THREE.Color(C.moss), hide = fade(0.6, 0x18263a, 1.1, C.deep, 1.6, C.wool), turf = fade(0, C.peat, 0.25, C.peat, 0.46, C.peat2, 0.52, C.moss, 0.7, C.moss2, 1, C.moss), heather = fade(-0.2, 0x4a5a34, 0.15, C.heath, 0.6, C.heath2, 1.15, C.heath3), blade = fade(0, C.moss, 0.5, C.moss2, 1, C.straw), spike = fade(0, 0x55632f, 0.42, C.heath2, 1, C.heath3), flower = fade(0, C.heath, 0.5, C.heath2, 1, 0xdf8abb),
  shell = fade(-0.18, C.wood2, 0, C.wood, 0.2, 0xa85c34), vellum = fade(0, 0xeed3a0, 0.1, 0xf4e0b6, 0.2, C.skin, 0.3, C.skin, 0.35, 0xe6cd9b), limb = fade(0.1, C.dark, 0.9, C.face, 1.25, C.face2), feather = fade(0.16, 0xffffff, 0.28, C.tip, 0.38, C.wool2, 0.56, C.face), mask = fade(-0.16, C.face2, -0.04, C.face, 0.1, 0x223449), cream = fade(-0.2, 0xe0c797, -0.12, C.skin, -0.02, 0xfff7e4), gloomy = fade(-0.25, C.black, 0.16, C.cloud, 0.62, C.cloud2, 1, C.cloud3);
