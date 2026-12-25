// Kitelet: a paper kite somebody drew a face on. The string goes up instead of down, and there is nobody at the other end, though now and then
// there is a tug on it. The drawing changes when the paper is turned away: it never does it while you are looking.
// Also home of the paper kit (kite shells, drawn faces, bows, tassels, thread) that kitewyrm shares.
import * as THREE from 'three';
import { glow } from '../core/toon.js';
import { Rig, wave, bump, ramp01, ease } from './rig.js';
import { Sculpt, tube, sheet, patch, stroke, blob, mirror, settle, solid, stand, skim, touch, within, boltGeometry } from './sulkie.js';

const TAU = Math.PI * 2, V = (x, y, z) => new THREE.Vector3(x, y, z), clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, k) => a + (b - a) * k;
export const PAPER = { cream: 0xfff3da, back: 0xfff0cc, coral: 0xf2604c, rose: 0xf0769a, gold: 0xffc94a, sun: 0xffe08a, sky: 0x86c8ee, deep: 0x4a86cc, lilac: 0xb79af0, ink: 0x2b2140, bamboo: 0xd99f4e, thread: 0xe8503c, white: 0xffffff };
const C = PAPER;

/* ------- paper ------- */
/** A kite: paper bowed over two canes that cross at c. X, T, B: how far it goes sideways, up and down; H: how far the middle stands forward.
 *  geo.on(x, y, lift) is the point of the front at (x, y) from the crossing; geo.behind(x, y, lift) the same on the back, x still to its left. */
export function kite(c, X, T, B, H, { seg = 28, p = 1.13, bow = 0.5, thick = 0.02, rows = [0.5, 0.85, 1] } = {}) {
  const norm = (x, y) => ((Math.abs(x) / X) ** p + (Math.abs(y) / (y > 0 ? T : B)) ** p) ** (1 / p), z = (x, y) => H * (1 - Math.min(1.1, norm(x, y)) ** 1.8) - bow * x * x, rim = (t) => { const a = Math.sin(t), b = Math.cos(t), r = 1 / norm(a, b); return [a * r, b * r]; };
  const on = (x, y, l = 0) => V(c[0] + x, c[1] + y, c[2] + z(x, y) + l), behind = (x, y, l = 0) => V(c[0] + x, c[1] + y, c[2] + z(x, y) - thick * Math.max(0, 1 - norm(x, y) ** 6) - l);
  const pos = [], id = [], put = (v) => { pos.push(v.x, v.y, v.z); return pos.length / 3 - 1; }, rings = [];
  for (const [f, back] of [[on, 0], [behind, 1]]) { const m = put(f(0, 0)); let last = null; for (const r of rows) { const now = []; for (let j = 0; j < seg; j++) { const [x, y] = rim((j / seg) * TAU); now.push(put(f(x * r, y * r))); } for (let j = 0; j < seg; j++) { const n = (j + 1) % seg, t = last ? [[last[j], now[n], now[j]], [last[j], last[n], now[n]]] : [[m, now[n], now[j]]]; for (const [a, b, d] of t) back ? id.push(a, d, b) : id.push(a, b, d); } last = now; } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(id); const out = solid(g, 1e-6); const half = seg * (2 * rows.length - 1), edge = seg * (2 * rows.length - 3); // the outermost ring is the hem, folded over to the back
  Object.assign(out, { on, behind, rim, norm, c, hemmed: (front, trim, back, fold) => (x, y, zz, src) => (src < half ? (src < edge ? front : trim) : src < half + edge ? back : fold) }); return out;
}
/** Paper stuck on paper: a polygon laid over the front (or back) of a kite. */
export function cut(on, pts, lift = 0.003, steps = 2) {
  if (pts.reduce((m, a, i) => { const b = pts[(i + 1) % pts.length]; return m + a[0] * b[1] - b[0] * a[1]; }, 0) < 0) pts = [...pts].reverse(); // the printed side is always up
  const pos = [], id = [], c = pts.reduce((m, q) => [m[0] + q[0] / pts.length, m[1] + q[1] / pts.length], [0, 0]), ring = []; pts.forEach((a, i) => { const b = pts[(i + 1) % pts.length]; for (let k = 0; k < steps; k++) ring.push([mix(a[0], b[0], k / steps), mix(a[1], b[1], k / steps)]); });
  pos.push(...on(c[0], c[1], lift).toArray()); for (const k of [0.55, 1]) for (const q of ring) pos.push(...on(mix(c[0], q[0], k), mix(c[1], q[1], k), lift).toArray());
  const n = ring.length; for (let i = 0; i < n; i++) { const j = (i + 1) % n; id.push(0, 1 + i, 1 + j, 1 + i, 1 + n + i, 1 + n + j, 1 + i, 1 + n + j, 1 + j); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(id); g.computeVertexNormals(); return g;
}
/* ------- the drawings. Brush and ink, two colours of crayon; s is the size of the face ------- */
export const FACES = ['calm', 'sly', 'joy', 'fierce', 'hurt', 'asleep', 'shock', 'puff', 'blow', 'eye'];
/** elder: no rouge, no lashes and no small brows: a grown one brings brows and a moustache of its own. */
export function drawing(name, at, s, bone, elder = false) {
  const P = [], dot = (x, y, rx, ry, color, lift = 0.003, o = {}) => P.push({ geo: patch(at, rx * s, ry * s, { x: x * s, y: y * s, lift, seg: 14, ...o }), color, bone, ink: false }), line = (pts, w, color = C.ink, lift = 0.0042, seg = 0) => P.push({ geo: stroke(at, pts.map(([x, y]) => [x * s, y * s]), [].concat(w).map((q) => q * s), { lift, seg: seg || pts.length * 2 + 2 }), color, bone, ink: false });
  const two = (f) => { f(1); f(-1); }, cheeks = (y = -0.2, r = 0.13, x = 0.62) => !elder && two((q) => { dot(x * q, y, r, r * 0.8, C.rose, 0.0032); line([[(x - 0.05) * q, y - 0.05], [(x + 0.01) * q, y + 0.05]], [0.02, 0.026, 0.01], C.coral, 0.0046, 2); line([[(x + 0.03) * q, y - 0.05], [(x + 0.09) * q, y + 0.05]], [0.02, 0.026, 0.01], C.coral, 0.0046, 2); });
  const big = (q, x = 0.34, y = elder ? 0.11 : 0.06, rx = elder ? 0.16 : 0.17, ry = elder ? 0.215 : 0.24) => { dot(x * q, y, rx, ry, C.ink, 0.0036); dot(x * q, y - ry * 0.52, rx * 0.66, ry * 0.3, C.coral, 0.0046); dot(x * q - rx * 0.28, y + ry * 0.34, rx * 0.4, ry * 0.3, C.white, 0.0056, { seg: 10 }); dot(x * q + rx * 0.36, y - ry * 0.12, rx * 0.17, ry * 0.13, C.white, 0.0056, { seg: 7 }); }, lash = (q, x = 0.34, y = 0.06) => !elder && line([[(x + 0.1) * q, y + 0.2], [(x + 0.2) * q, y + 0.27], [(x + 0.28) * q, y + 0.27]], [0.06, 0.045, 0.01]);
  const halfMoon = (t) => [Math.cos(t), Math.sin(t) > 0 ? Math.sin(t) * 0.12 : Math.sin(t)], grin = (t) => [Math.cos(t), Math.sin(t) > 0 ? 0.16 * Math.sin(t) + 0.1 * Math.cos(t) ** 2 : Math.sin(t)];
  if (name === 'calm') { two((q) => { big(q); lash(q); if (!elder) line([[(0.24) * q, 0.4], [0.36 * q, 0.44], [0.48 * q, 0.41]], [0.02, 0.05, 0.02]); }); cheeks(); line([[-0.13, -0.2], [-0.06, -0.27], [0.03, -0.27], [0.11, -0.19]], [0.03, 0.05, 0.05, 0.02]); }
  if (name === 'sly') { two((q) => { dot(0.34 * q, 0.13, 0.21, 0.22, C.white, 0.0034, { shape: halfMoon }); dot(0.34 * q + 0.07, 0.115, 0.1, 0.15, C.ink, 0.0044, { shape: halfMoon }); line([[0.1 * q, 0.16], [0.34 * q, 0.165], [0.58 * q, 0.2]], [0.04, 0.075, 0.03], C.ink, 0.005); line([[0.14 * q, 0.1], [0.2 * q, -0.03], [0.34 * q, -0.085], [0.48 * q, -0.03], [0.55 * q, 0.1]], [0.01, 0.028, 0.034, 0.028, 0.01]); line([[0.16 * q, q > 0 ? 0.36 : 0.42], [0.34 * q, q > 0 ? 0.46 : 0.42], [0.54 * q, q > 0 ? 0.42 : 0.36]], [0.03, 0.06, 0.015]); }); cheeks(-0.22, 0.1); line([[-0.16, -0.26], [0.02, -0.29], [0.18, -0.24], [0.29, -0.13]], [0.02, 0.05, 0.055, 0.015]); dot(0.1, -0.31, 0.035, 0.05, C.white, 0.005, { seg: 3, roll: -1.57 }); }
  if (name === 'joy') { two((q) => line([[0.16 * q, 0.02], [0.24 * q, 0.15], [0.35 * q, 0.19], [0.46 * q, 0.15], [0.54 * q, 0.02]], [0.03, 0.08, 0.09, 0.08, 0.03])); cheeks(-0.12, 0.15); dot(0, -0.17, 0.2, 0.2, C.ink, 0.0038, { shape: grin }); dot(0, -0.27, 0.12, 0.085, C.coral, 0.005); }
  if (name === 'fierce') { two((q) => { const wedge = (t) => { const x = Math.cos(t), y = Math.sin(t); return [x, Math.min(y, -0.05 + 0.6 * x * q)]; }; dot(0.35 * q, 0.1, 0.23, 0.21, C.white, 0.0034, { shape: wedge, seg: 18 }); dot(0.31 * q, 0.03, 0.075, 0.1, C.ink, 0.0045); line([[0.1 * q, 0.02], [0.3 * q, 0.13], [0.62 * q, 0.3]], [0.05, 0.1, 0.02], C.ink, 0.0052); line([[0.14 * q, -0.02], [0.26 * q, -0.115], [0.42 * q, -0.1], [0.56 * q, 0.06]], [0.01, 0.03, 0.03, 0.01]); }); const z = [[-0.3, -0.17], [-0.2, -0.28], [-0.1, -0.17], [0, -0.28], [0.1, -0.17], [0.2, -0.28], [0.3, -0.17]]; for (let i = 0; i < 6; i++) line([z[i], z[i + 1]], [0.04, 0.055, 0.04], C.ink, 0.0044, 1); two((q) => line([[0.6 * q, -0.1], [0.72 * q, -0.16]], [0.04, 0.02], C.coral)); }
  if (name === 'hurt') { two((q) => { line([[0.5 * q, 0.22], [0.2 * q, 0.08]], [0.03, 0.07, 0.06], C.ink, 0.0042, 2); line([[0.5 * q, -0.06], [0.2 * q, 0.08]], [0.03, 0.07, 0.06], C.ink, 0.0042, 2); }); cheeks(-0.24, 0.09); line([[-0.2, -0.28], [-0.12, -0.2], [-0.03, -0.29], [0.06, -0.2], [0.14, -0.29], [0.21, -0.21]], [0.02, 0.05, 0.05, 0.05, 0.05, 0.02], C.ink, 0.0042, 14); }
  if (name === 'asleep') { two((q) => { line([[0.15 * q, 0.1], [0.25 * q, -0.01], [0.35 * q, -0.045], [0.45 * q, -0.01], [0.55 * q, 0.1]], [0.03, 0.065, 0.075, 0.065, 0.03]); line([[0.48 * q, 0.0], [0.56 * q, -0.07]], [0.04, 0.01], C.ink, 0.0044, 1); }); cheeks(-0.19, 0.11); dot(0.02, -0.25, 0.05, 0.045, C.ink, 0.004, { seg: 10 }); dot(0.02, -0.255, 0.028, 0.024, C.coral, 0.005, { seg: 8 }); }
  if (name === 'shock') { two((q) => { dot(0.33 * q, 0.1, 0.21, 0.23, C.ink, 0.0034, { hole: 0.84, seg: 18 }); dot(0.33 * q, 0.1, 0.178, 0.196, C.white, 0.0034, { seg: 16 }); dot(0.33 * q, 0.1, 0.05, 0.058, C.ink, 0.0046, { seg: 10 }); line([[0.2 * q, 0.42], [0.34 * q, 0.49], [0.47 * q, 0.45]], [0.02, 0.05, 0.02]); }); dot(0, -0.26, 0.07, 0.11, C.ink, 0.004); }
  if (name === 'puff' || name === 'blow') { const o = name === 'blow'; two((q) => { line(o ? [[0.14 * q, 0.1], [0.32 * q, 0.2], [0.56 * q, 0.19]] : [[0.16 * q, 0.06], [0.3 * q, 0.15], [0.44 * q, 0.15], [0.56 * q, 0.06]], [0.03, 0.08, 0.075, 0.02]); dot(0.5 * q, -0.17, o ? 0.14 : 0.22, o ? 0.12 : 0.2, C.rose, 0.0032); if (!o) line([[0.36 * q, -0.32], [0.55 * q, -0.4], [0.7 * q, -0.26]], [0.01, 0.035, 0.01], C.coral, 0.0044); line([[0.12 * q, 0.34], [0.3 * q, 0.38], [0.5 * q, 0.33]], [0.02, 0.06, 0.02]); }); dot(0, -0.22, o ? 0.12 : 0.045, o ? 0.15 : 0.04, C.ink, 0.004); if (o) dot(0, -0.24, 0.065, 0.085, C.coral, 0.005); }
  if (name === 'eye') { // the one it hopes you did not see
    const lens = (t) => { const x = Math.cos(t), y = Math.sin(t); return [x, y * (1 - 0.72 * x * x)]; }; dot(0, 0.03, 0.62, 0.38, C.ink, 0.0034, { shape: lens, hole: 0.86, seg: 26 }); dot(0, 0.03, 0.55, 0.33, C.white, 0.0034, { shape: lens, seg: 26 }); dot(0, 0.03, 0.27, 0.27, C.deep, 0.0044, { seg: 20 }); dot(0, 0.03, 0.27, 0.27, C.ink, 0.0048, { hole: 0.86, seg: 20 }); dot(0, 0.03, 0.12, 0.12, C.ink, 0.0054, { seg: 14 }); dot(-0.09, 0.13, 0.06, 0.05, C.white, 0.0062, { seg: 8 });
    for (let i = 0; i < 7; i++) { const a = 0.55 + i * 0.34, x = Math.cos(a), y = Math.sin(a); line([[x * 0.56, 0.05 + y * 0.36], [x * 0.68, 0.05 + y * 0.5]], [0.05, 0.012], C.ink, 0.0042, 1); }
  }
  return P;
}
/** A paper bow: two folded loops and a knot, square to `along`. */
export function bow(p, size, color, bone, tilt = 0, dark = null) {
  const c = Math.cos(tilt), q = Math.sin(tilt), P = V(...p), one = (sd) => sheet((u, v) => { const x = sd * size * u, y = v * size * (0.1 + 0.46 * Math.sin(Math.min(1, u * 1.1) * 1.9)), z = size * 0.22 * Math.sin(u * Math.PI) * (1 - Math.abs(v)); return P.clone().add(V(x * c - y * q, x * q + y * c, z)); }, size * 0.05, 3, 2);
  return [1, -1].map((sd) => ({ geo: one(sd), color: dark === null ? color : (x, y, z, src) => ((Math.floor(src / 2) % 2 ? dark : color)), bone })).concat({ geo: blob(p, [size * 0.17, size * 0.2, size * 0.17], { w: 6, h: 4 }), color: dark ?? color, bone });
}
/** Strips of paper on a knot. */
export function tassel(p, len, r, colors, bones, n = 5) {
  const out = [{ geo: blob([p[0], p[1], p[2]], [r * 0.75, r * 0.85, r * 0.75], { w: 7, h: 5 }), color: colors[0], bone: bones[0] }]; for (let i = 0; i < n; i++) { const a = (i / n) * TAU + 0.4, dx = Math.cos(a), dz = Math.sin(a), wid = r * 0.52, L = len * (0.86 + 0.24 * Math.sin(i * 2.3)); out.push({ geo: sheet((u, v) => V(p[0] + dx * r * (0.4 + 0.75 * Math.sin(u * 1.7)) - dz * v * wid, p[1] - r * 0.4 - L * u, p[2] + dz * r * (0.4 + 0.75 * Math.sin(u * 1.7)) + dx * v * wid), r * 0.09, 3, 2), color: colors[1 + (i % (colors.length - 1))], chain: bones.length > 1 ? bones : undefined, bone: bones[0] }); } return out;
}
/** Thread: N strands of K points in one unlit mesh that is laid out anew every frame. alpha(n, i) fades it. put(n, i, vec, w), done(). */
export function thread(rig, N, K, color, alpha) {
  const g = boltGeometry(N, K), c = new THREE.Color(color), a = new Float32Array(N * K * 12); for (let n = 0; n < N; n++) for (let i = 0; i < K; i++) for (let q = 0; q < 3; q++) a.set([c.r, c.g, c.b, alpha(n, i / (K - 1))], (n * K + i) * 12 + q * 4); g.setAttribute('color', new THREE.BufferAttribute(a, 4));
  const m = new THREE.Mesh(g, glow(0xffffff, { vertexColors: true, transparent: true, side: THREE.DoubleSide, forceSinglePass: true, depthWrite: false })); m.frustumCulled = false; rig.root.add(m); m.lay = (n, i, p, w) => g.put(n, i, p.x, p.y, p.z, w); m.done = g.done; return m;
}
/** Shows one drawing of a set. The paper flips edge-on for a moment to change, unless it happens to be facing away already. Returns want(name, weight). */
export function sketchbook(rig, names, sheetBone, bones = (n) => 'face_' + n) {
  let now = names[0], next = names[0], turn = 0, ask = null, best = 0, quiet = false; const book = { want(n, w = 1) { if (w >= best) { best = w; ask = n; } }, hide() { quiet = true; }, get now() { return now; } };
  rig.tick((t, dt) => { if (ask && ask !== next) { next = ask; if (quiet) { now = next; turn = 0; } else turn = Math.max(turn, 1); } if (turn > 0) { const was = turn; turn = Math.max(0, turn - dt * 7.5); if (was > 0.5 && turn <= 0.5) now = next; rig.bones[sheetBone].scale.x *= Math.max(0.06, Math.abs(turn * 2 - 1)); } if (quiet && now !== next) now = next; for (const n of names) rig.bones[bones(n)].scale.setScalar(n === now ? 1 : 0.0001); ask = null; best = 0; quiet = false; });
  return book;
}

/* ------- kitelet ------- */
export function build({ quality = 'med' } = {}) {
  const rig = new Rig({ id: 'kitelet', height: 0.72, radius: 0.3, durs: { idle: 2.8, walk: 0.9, run: 0.6, attack: 0.85, energy: 1.15, hurt: 0.55, faint: 1.7, happy: 1.4, appear: 1.35, sleep: 3.6 } }), s = new Sculpt(rig, quality);
  const O = [0, 0.44, 0]; s.joint('float', 'body', O).joint('paper', 'float', O).joint('ear', 'paper', [0, 0.6, 0.006]);
  for (const n of FACES) s.joint('face_' + n, 'paper', O);
  s.pair('tasL1', 'paper', [0.236, 0.44, -0.022]).pair('tasL2', 'tasL1', [0.24, 0.375, -0.022]);
  const TAIL = s.chain('tail', 'float', [[0, 0.148, -0.004], [0, 0.085, -0.055], [0, 0.05, -0.13], [0, 0.055, -0.215], [0, 0.095, -0.295]]);
  const K = kite(O, 0.235, 0.185, 0.295, 0.05), at = K.on;

  const body = s.skin(() => {
    const P = [], add = (geo, color, bone = 'paper', o) => P.push({ geo, color, bone, ...o }), flat = { ink: false };
    P.push({ geo: K, color: K.hemmed(C.cream, C.coral, C.back, 0xc9503c), bone: 'paper' });
    // the picture: morning. A blue corner of sky with gulls in it, the sun coming up out of the sea, and a red hem with twelve waves on it, one of them small
    const seaTop = (x) => -0.142 + 0.009 * Math.cos(x * 62), CAP = [[0, 0.17], [0.092, 0.09], [0.062, 0.102], [0.034, 0.094], [0, 0.106], [-0.034, 0.094], [-0.062, 0.102], [-0.092, 0.09]];
    add(cut(at, CAP, 0.0022), C.sky, 'paper', flat); add(patch(at, 0.05, 0.05, { y: -0.142, lift: 0.0024, seg: 18, shape: (t) => [Math.cos(t), Math.max(0, Math.sin(t))] }), C.gold, 'paper', flat); add(patch(at, 0.03, 0.03, { y: -0.142, lift: 0.0032, seg: 14, shape: (t) => [Math.cos(t), Math.max(0, Math.sin(t))] }), C.sun, 'paper', flat);
    add(cut(at, [[0, -0.268], ...[-0.1, -0.07, -0.04, 0, 0.04, 0.07, 0.1].map((x) => [x, seaTop(x)])], 0.0038), C.deep, 'paper', flat); for (const [y, w] of [[-0.172, 0.052], [-0.198, 0.032]]) add(stroke(at, [[-w, y], [-w * 0.5, y + 0.007], [0, y - 0.002], [w * 0.5, y + 0.007], [w, y]], [0.002, 0.006, 0.006, 0.006, 0.002], { lift: 0.0052, seg: 10 }), C.sky, 'paper', flat);
    for (const [x, y, k] of [[-0.03, 0.124, 1], [0.026, 0.136, 0.8]]) add(stroke(at, [[x - 0.02 * k, y - 0.002], [x - 0.008 * k, y + 0.007], [x, y], [x + 0.008 * k, y + 0.007], [x + 0.02 * k, y - 0.002]], [0.001, 0.0058, 0.004, 0.0058, 0.001], { lift: 0.0036, seg: 8 }), C.white, 'paper', flat);
    for (let i = 0; i < 12; i++) { const t0 = ((i + 0.5) / 12) * TAU, z = i === 7 ? 0.5 : 1, f = (d, r) => { const [x, y] = K.rim(t0 + d * z); return [x * r, y * r]; }; add(stroke(at, [f(-0.115, 0.895), f(0, 0.895 + 0.075 * z), f(0.115, 0.895)], [0.0015, 0.0095 * z, 0.0015], { lift: 0.0045, seg: 6 }), C.cream, 'paper', flat); }
    // one corner was folded over once and has never lain flat since
    add(sheet((u, v) => V(-0.012 * u + v * 0.052 * (1 - u) - 0.05 * u * u, 0.598 + 0.088 * u - 0.05 * u * u, 0.004 + 0.042 * u * u), 0.004, 4, 2), (x, y, z, src) => (src < 16 ? C.coral : C.sky), 'ear');
    // canes behind, lashed where they cross, with a patch somebody took trouble over
    add(tube([[0, 0.672, -0.034], [0, 0.46, -0.006], [0, 0.16, -0.034]], 0.0072, { seg: 6, sides: 5 }), C.bamboo); add(tube([[-0.262, 0.44, -0.062], [-0.12, 0.44, -0.016], [0, 0.44, -0.006], [0.12, 0.44, -0.016], [0.262, 0.44, -0.062]], 0.0072, { seg: 8, sides: 5 }), C.bamboo);
    for (const a of [0.7, -0.7]) add(tube([[-0.017 * Math.cos(a), 0.44 - 0.017 * Math.sin(a), -0.017], [0.017 * Math.cos(a), 0.44 + 0.017 * Math.sin(a), -0.017]], 0.006, { seg: 1, sides: 4 }), C.thread, 'paper', flat);
    const bk = (x, y, l) => K.behind(-x, y, l); add(cut(bk, CAP, 0.0018), 0xb4def2, 'paper', flat); add(cut(bk, [[0, -0.262], ...[-0.098, -0.068, -0.036, 0, 0.036, 0.068, 0.098].map((x) => [x, seaTop(x)])], 0.0018), 0x8fbfe6, 'paper', flat); add(patch(bk, 0.046, 0.046, { y: -0.14, lift: 0.0018, seg: 14, shape: (t) => [Math.cos(t), Math.max(0, Math.sin(t))] }), 0xffdc86, 'paper', flat); // the morning on the front shows through the paper
    add(cut(bk, [[0.045, -0.05], [0.12, -0.04], [0.112, -0.115], [0.04, -0.12]], 0.003), C.lilac, 'paper', flat); for (const [x, y, r] of [[0.082, -0.032, 0], [0.12, -0.075, 1], [0.076, -0.121, 0], [0.036, -0.085, 1]]) for (const d of [-0.018, 0.018]) add(stroke(bk, r ? [[x - 0.01, y + d], [x + 0.01, y + d]] : [[x + d, y - 0.01], [x + d, y + 0.01]], 0.005, { lift: 0.005, seg: 1 }), C.ink, 'paper', flat);
    for (let i = 0; i < 3; i++) add(stroke(bk, [[-0.13, 0.012 - i * 0.028], [-0.1, 0.018 - i * 0.028], [-0.075, 0.01 - i * 0.028], [-0.04 - 0.02 * (i % 2), 0.016 - i * 0.028]], [0.002, 0.005, 0.005, 0.002], { lift: 0.003, seg: 6 }), 0xb58a5a, 'paper', flat); // a name, or it was once
    for (const n of FACES) P.push(...drawing(n, (x, y, l) => at(x, y - 0.006, l + 0.0008), 0.2, 'face_' + n));
    for (const [sd, L] of [[1, 'L'], [-1, 'R']]) P.push(...tassel([0.247 * sd, 0.418, -0.03], 0.075, 0.021, [C.gold, C.coral, C.rose, C.gold], ['tas' + L + '1', 'tas' + L + '2'], 5));
    // the tail: string, and a bow for every windy day
    P.push({ geo: tube([[0, 0.155, -0.004], [0, 0.085, -0.055], [0, 0.05, -0.13], [0, 0.055, -0.215], [0, 0.095, -0.295], [0, 0.15, -0.35]], 0.0045, { seg: 12, sides: 4 }), color: C.thread, chain: TAIL });
    [['tail2', [0, 0.1, -0.04], 0.062, C.gold, 0xe8a32a, 0.12], ['tail3', [0, 0.056, -0.112], 0.056, C.sky, C.deep, -0.15], ['tail4', [0, 0.05, -0.19], 0.05, C.rose, C.coral, 0.12], ['tail5', [0, 0.08, -0.268], 0.045, C.cream, C.gold, -0.12], ['tail5', [0, 0.148, -0.348], 0.05, C.coral, 0xc23c34, 0.1]].forEach(([b, p, z, c, d, r]) => P.push(...bow(p, z, c, b, r, d)));
    return P;
  }, { ink: 2.1 });

  // the thread: over the paper from corner to corner like the wire on a picture, and from the middle of that straight up into nothing
  const N = 12, line = thread(rig, 3, N, C.thread, (n, u) => (n < 2 ? 1 : 1 - ease(clamp((u - 0.35) / 0.65)))), mA = new THREE.Matrix4(), qA = new THREE.Quaternion(), pL = V(), pR = V(), ring = V(), top = V(), tmp = V(), vel = V(); let ringAt = null, twang = 0, tug = 0, slack = 0, gone = 0, high = 0;
  const anchorTop = V(0.1, 4.6, -0.75);
  rig.anchor('mouth', 'paper', 0, -0.05, 0.08); rig.anchor('chest', 'paper', 0, 0, 0.06); rig.anchor('head', 'paper', 0, 0.3, 0); rig.anchor('feet', 'body');
  const book = sketchbook(rig, FACES, 'paper');

  /* ------- motion ------- */
  const each = (fn) => { fn(1, 'L'); fn(-1, 'R'); }, on = (k, a, b, c, d) => ramp01(k, a, b) * (1 - ramp01(k, c, d)), once = (k, a, b, n = 1) => { const u = ramp01(k, a, b); return u < 1 ? TAU * n * u : 0; };
  const tail = (b, x, y, ph, ax = 0, ay = 0) => TAIL.forEach((n, i) => { const g = 0.5 + 0.2 * i; b[n].rotation.x += x * (i ? 1 : 0.6) + ax * g * Math.sin(ph - i * 0.9); b[n].rotation.y += y * g + ay * g * Math.sin(ph - i * 0.85 + 1); }), hands = (b, out, x = 0, ph = 0, amp = 0) => each((q, L) => { b['tas' + L + '1'].rotation.z += q * (out + amp * Math.sin(ph)); b['tas' + L + '2'].rotation.z += q * (out * 0.35 + amp * 0.8 * Math.sin(ph - 0.9)); b['tas' + L + '1'].rotation.x += x; b['tas' + L + '2'].rotation.x += x * 0.6; });
  const puffed = (b, a) => { b.paper.scale.z += a * 2.2; b.paper.scale.x -= a * 0.12; b.paper.scale.y -= a * 0.08; };
  const DIARY = ['calm', 'sly', 'calm', 'joy', 'eye', 'calm', 'shock', 'sly', 'asleep', 'calm', 'puff'];
  rig.clip('idle', (b, t, k, w) => { // leans on its string, first one way and then the other. Sometimes it turns its back on you, and comes round with a different face. Sometimes something pulls
    const p = (t / 2.8) * TAU, day = 7.6, n = Math.floor((t + 1.2) / day), q = (t + 1.2) % day, spin = ramp01(q, 0, 0.75), pull = on(q, 4.1, 4.2, 4.35, 5.1), jerk = Math.exp(-Math.max(0, q - 4.15) * 5) * Math.sin(Math.max(0, q - 4.15) * 21) * (q > 4.15 ? 1 : 0), lean = Math.sin(p);
    b.float.position.x += w * 0.045 * lean; b.float.position.y += w * (0.035 + 0.018 * Math.sin(p * 2 + 0.6) + 0.1 * pull + 0.03 * jerk); b.float.position.z += w * 0.02 * Math.sin(p * 0.5); b.float.rotation.z -= w * (0.2 * lean + 0.12 * jerk); b.float.rotation.x += w * (-0.1 + 0.05 * Math.sin(p * 2) - 0.16 * pull); b.float.rotation.y += w * (0.22 * Math.sin(p * 0.5 + 0.4) + (spin < 1 ? TAU * spin : 0)); b.paper.scale.z += w * 0.12 * Math.sin(p * 2 + 1); b.paper.rotation.y += w * 0.05 * Math.sin(t * 9.3) * 0.5;
    tail(b, w * 0.05 * pull, 0, p * 1.5, w * 0.1, w * 0.3); hands(b, w * (0.1 + 0.5 * pull), 0, p * 2, w * 0.16); b.ear.rotation.x += w * (0.12 * Math.sin(p * 2 - 1) - 0.5 * pull); tug = Math.max(tug, w * (0.5 + 0.5 * Math.abs(lean) + pull)); twang = Math.max(twang, w * (0.25 * Math.abs(lean) + Math.abs(jerk)));
    const mine = rig.telling === 'dark' ? 'eye' : pull > 0.3 ? 'shock' : DIARY[(spin > 0.5 ? n : n + DIARY.length - 1) % DIARY.length]; if (spin > 0.3 && spin < 0.7) book.hide(); book.want(mine, w);
  });
  const drift = (lean, hz, amp, face) => (b, t, k, w) => { const p = t * hz * TAU; b.float.rotation.x += w * lean; b.float.position.y += w * (0.05 + 0.03 * Math.sin(p * 2)); b.float.position.x += w * 0.04 * Math.sin(p); b.float.rotation.z -= w * (0.16 * Math.sin(p) * amp); b.float.rotation.y += w * 0.12 * Math.sin(p + 0.8); tail(b, w * -lean * 0.3, 0, p * 2, w * 0.14, w * 0.3 * amp); hands(b, w * 0.2, w * lean * 1.2, p * 2, w * 0.2); b.ear.rotation.x -= w * lean * 1.1; tug = Math.max(tug, w); twang = Math.max(twang, w * 0.4); if (face) book.want(face, w * 0.9); else book.want('calm', w * 0.9); };
  rig.clip('walk', drift(0.32, 1.1, 1, null)); rig.clip('run', drift(0.78, 1.7, 1.2, 'joy'));
  rig.clip('attack', (b, t, k, w) => { // hauled up by the string, over in a loop, and down on you like a slammed book
    const wind = on(k, 0, 0.22, 0.28, 0.4), dive = on(k, 0.32, 0.53, 0.6, 0.94), r = settle(k, 0.55, 3.4, 7), u = clamp((k - 0.24) / 0.3), loop = u > 0 && u < 1 ? Math.sin(u * Math.PI) : 0; b.float.position.y += w * (0.04 + 0.26 * wind + 0.34 * loop - 0.06 * dive); b.float.position.z += w * (-0.24 * wind - 0.12 * Math.sin(u * TAU) * (u < 1 ? 1 : 0) + 0.52 * dive); b.float.rotation.x += w * (-0.35 * wind - once(k, 0.25, 0.53) + 0.7 * dive + 0.16 * r); b.float.rotation.z += w * 0.12 * r; b.paper.scale.x += w * (0.12 * bump(k, 0.5, 0.56, 0.7)); b.paper.scale.y -= w * 0.16 * bump(k, 0.5, 0.55, 0.68); tail(b, w * (0.25 * wind - 0.3 * dive + 0.2 * r), 0, k * 20, w * 0.12, 0); hands(b, w * (0.9 * wind + 1.1 * dive), w * -0.5 * dive); b.ear.rotation.x += w * (0.7 * dive + 0.5 * r); tug = Math.max(tug, w); twang = Math.max(twang, w * Math.max(wind, 1 - clamp((k - 0.5) * 3))); book.want('fierce', w * 2);
  });
  rig.clip('energy', (b, t, k, w) => { // takes a breath until every seam creaks, spins it up, and lets go
    const wind = on(k, 0, 0.36, 0.5, 0.58), cast = on(k, 0.5, 0.6, 0.76, 0.98), r = settle(k, 0.6, 3, 6), sh = Math.sin(t * 66) * bump(k, 0.14, 0.46, 0.56); b.float.position.y += w * (0.04 + 0.05 * wind + 0.03 * cast); b.float.position.z += w * (-0.08 * wind - 0.12 * cast); b.float.position.x += w * 0.004 * sh; b.float.rotation.x += w * (-0.34 * wind + 0.2 * cast + 0.1 * r); b.float.rotation.y += w * once(k, 0.2, 0.52, 2); puffed(b, w * (0.55 * wind - 0.32 * cast)); b.paper.scale.x += w * 0.1 * cast; tail(b, w * (0.24 * wind - 0.16 * cast), 0, t * 24, w * 0.05 + w * 0.2 * cast, w * 0.5 * wind); hands(b, w * (0.3 * wind + 1.3 * cast), 0, t * 30, w * 0.2 * cast); b.ear.rotation.x += w * (0.4 * wind - 0.9 * cast + 0.3 * r); tug = Math.max(tug, w); twang = Math.max(twang, w * 0.5 * cast); if (k > 0.24 && k < 0.5) book.hide(); book.want(k < 0.53 ? 'puff' : 'blow', w * 2);
  });
  rig.clip('hurt', (b, t, k, w) => { const h = bump(k, 0, 0.16, 1), r = settle(k, 0.05, 3.6, 4.5); b.float.position.z -= w * 0.18 * h; b.float.position.y += w * (0.03 + 0.04 * r); b.float.rotation.x -= w * 0.5 * h; b.float.rotation.z += w * 0.5 * r; b.float.rotation.y += w * 0.3 * r; b.paper.scale.x -= w * 0.24 * h; b.paper.scale.z += w * 0.9 * h; b.paper.rotation.z += w * 0.12 * h; tail(b, w * 0.25 * h, w * 0.3 * r, 0); hands(b, w * 0.9 * h, w * 0.4 * h); b.ear.rotation.x -= w * 0.8 * h; twang = Math.max(twang, w * 1.4 * h); tug = Math.max(tug, w * 0.6); book.want('hurt', w * 2); });
  rig.clip('faint', (b, t, k, w) => { // whoever was holding the string lets go of it. It comes down the way paper does, one long swing after another
    const let_ = ramp01(k, 0.05, 0.3), dn = ramp01(k, 0.14, 0.78), sw = Math.sin((k - 0.12) * TAU * 1.9) * on(k, 0.12, 0.26, 0.6, 0.78), lay = ramp01(k, 0.62, 0.8), r = settle(k, 0.8, 3, 9); gone = Math.max(gone, w * let_); rig.lie += w * ramp01(k, 0.7, 0.8); b.float.position.y -= w * (0.36 * dn - 0.03 * Math.abs(sw)); b.float.position.x += w * 0.24 * sw; b.float.position.z -= w * 0.05 * lay; b.float.rotation.z += w * (0.7 * sw * (1 - lay) + 0.35 * lay); b.float.rotation.x += w * (-0.5 * dn * (1 - lay) - 1.5 * lay + 0.08 * r); b.float.rotation.y += w * 0.4 * sw; b.paper.scale.z -= w * 0.4 * lay; tail(b, w * (0.16 * (1 - lay) * dn - 0.02 * lay), w * 0.3 * lay, k * 12, w * 0.16 * (1 - lay), w * 0.3 * (1 - lay)); hands(b, w * (0.7 * dn - 0.4 * lay), w * 0.7 * lay); b.ear.rotation.x += w * (0.4 * dn); slack = Math.max(slack, w); book.want(k < 0.16 ? 'shock' : k < 0.72 ? 'hurt' : 'asleep', w * 2);
  });
  rig.clip('happy', (b, t, k, w) => { // writes a loop in the air with its own tail and claps
    const e = on(k, 0, 0.1, 0.9, 1), a = k * TAU * 1.5, clap = Math.sin(t * 24); b.float.position.x += w * e * 0.17 * Math.sin(a); b.float.position.y += w * (0.04 + e * (0.12 + 0.1 * Math.cos(a * 2))); b.float.rotation.z += w * (-0.4 * Math.cos(a) * e + once(k, 0.34, 0.66)); b.float.rotation.x += w * -0.12 * e; tail(b, w * 0.05 * e, 0, a * 3, w * 0.24 * e, w * 0.4 * e); hands(b, w * e * (0.9 + 0.45 * clap), 0); b.ear.rotation.x += w * 0.3 * Math.sin(a * 4) * e; puffed(b, w * 0.08 * Math.sin(a * 4) * e); tug = Math.max(tug, w * 0.6); twang = Math.max(twang, w * 0.6 * e); book.want('joy', w * 2);
  });
  rig.clip('appear', (b, t, k, w) => { // let down out of the sky much too fast, and caught an inch from the ground
    const u = clamp(k / 0.36), fall = (1 - u) ** 1.4, catch_ = bump(k, 0.34, 0.42, 0.56), up = settle(k, 0.4, 2.3, 4.6), spin = ramp01(k, 0, 0.4); b.float.position.y += w * (0.04 + 3.4 * fall - 0.17 * catch_ + 0.16 * Math.max(0, up)); high = Math.max(high, w * fall); b.float.rotation.y += w * (spin < 1 ? TAU * 3 * spin : 0); b.float.rotation.x += w * (0.5 * (1 - ramp01(k, 0.3, 0.44)) - 0.4 * catch_); b.paper.scale.y += w * (0.12 * (fall > 0 ? 1 : 0) * (1 - ramp01(k, 0.3, 0.4)) - 0.22 * catch_ + 0.1 * up); b.paper.scale.x += w * 0.14 * catch_; tail(b, w * (-0.55 * (1 - ramp01(k, 0.3, 0.5)) + 0.3 * up), 0, k * 20, w * 0.15 * (1 - ramp01(k, 0.5, 0.8)), 0); hands(b, w * (1.9 * (1 - ramp01(k, 0.32, 0.5)) + 0.5 * up)); b.ear.rotation.x += w * (0.9 * (1 - ramp01(k, 0.3, 0.42)) - 0.8 * up); tug = Math.max(tug, w); twang = Math.max(twang, w * 2 * catch_ + w * Math.abs(up)); book.want(k < 0.62 ? 'shock' : 'joy', w * 2);
  });
  rig.clip('sleep', (b, t, k, w) => { // hung up for the night: slack paper, tail in a heap, somebody still minding the string
    const p = (t / 3.6) * TAU, br = Math.sin(p); b.float.position.y += w * (-0.035 + 0.008 * br); b.float.rotation.z += w * (0.2 + 0.07 * Math.sin(p * 0.5)); b.float.rotation.x += w * 0.24; b.float.position.x += w * 0.02 * Math.sin(p * 0.5); puffed(b, w * (0.02 + 0.07 * br)); tail(b, w * 0.1, w * 0.45, 0); hands(b, w * -0.05); b.ear.rotation.x += w * (0.7 + 0.08 * br); tug = Math.max(tug, w * 0.35); slack = Math.max(slack, w * 0.4); book.want('asleep', w * 2);
  });
  rig.tick((t, dt, r) => { r.bones.tail1.position.y += (1 - r.bones.paper.scale.y) * 0.29; }); // the tail hangs from the corner, however the paper is squashed
  stand(s, touch(body, ['paper', 'tasL2', 'tasR2', 'ear'], 14), true); skim(s, TAIL, [0, 0.15, -0.35], [0.066, 0.064, 0.062, 0.066, 0.078]);
  let bk = 0; const seedT = Math.random() * 7;
  rig.tick((t, dt, r) => {
    const B = r.bones, h = Math.min(dt, 0.05); B.paper.rotation.z += 0.012 * Math.sin(t * 17.3) * (1 - 0.7 * gone); each((q, L) => { B['tas' + L + '2'].rotation.z += q * 0.1 * wave(t, 1.3, q); B['tas' + L + '1'].rotation.z -= B.float.rotation.z * 0.6; }); // paper is never quite still
    // the wire hangs from both ends of the cane; the ring in the middle of it is always being pulled straight up
    pL.set(0.24, 0.0, -0.03).applyMatrix4(within(rig, B.paper, mA, qA)); pR.set(-0.24, 0.0, -0.03).applyMatrix4(mA); tmp.set(0, 0.19, 0.03).applyMatrix4(mA); const midY = Math.max(pL.y, pR.y, tmp.y); ring.set(mix((pL.x + pR.x) / 2, anchorTop.x, 0.04), midY + mix(0.14, 0.05, slack), mix((pL.z + pR.z) / 2 + 0.01, anchorTop.z, 0.03)); if (gone > 0.02) ring.lerp(tmp.set(0.1, 0.31, 0.012).applyMatrix4(mA), clamp(gone * 1.4)); // let go, it falls beside its head
    if (!ringAt) ringAt = ring.clone(); vel.multiplyScalar(Math.exp(-9 * h)); for (let i = 0; i < 2; i++) { vel.addScaledVector(tmp.subVectors(ring, ringAt), 260 * h / 2); ringAt.addScaledVector(vel, h / 2); } if (ringAt.distanceTo(ring) > 0.12) ringAt.lerp(ring, 0.5); ringAt.y = Math.max(ringAt.y, gone > 0.02 ? 0.012 : midY + 0.012);
    for (const [n, a] of [[0, pL], [1, pR]]) for (let i = 0; i < N; i++) { const u = i / (N - 1); tmp.lerpVectors(a, ringAt, u); tmp.y = Math.max(0.006, tmp.y - (0.02 + 0.05 * slack) * Math.sin(u * Math.PI)); line.lay(n, i, tmp, 0.0032); }
    top.copy(anchorTop); top.x += 0.35 * wave(t, 0.11, seedT) + (ringAt.x) * 0.3; top.y += high * 3.4 + gone * 0.0; const lift = gone * gone * 5; for (let i = 0; i < N; i++) { const u = i / (N - 1), e = Math.sin(u * Math.PI); tmp.lerpVectors(ringAt, top, u ** 1.25); tmp.x += e * (0.05 * wave(t, 0.4, u * 5) + 0.055 * twang * Math.sin(t * 62) * Math.cos(u * 6)) + e * 0.12 * gone * Math.sin(u * 14 + t * 6); tmp.z += e * (0.05 * wave(t, 0.33, u * 4 + 1) + 0.035 * twang * Math.cos(t * 55)); tmp.y += lift; line.lay(2, i, tmp, 0.0032 * (1 - clamp(gone * 1.05))); } line.done(); line.material.opacity = 1;
    twang = tug = slack = gone = high = 0;
  });
  return rig;
}
