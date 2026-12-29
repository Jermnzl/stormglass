// The small vocabulary of the Everleaf: shingled roofs, boards laid round a tree, rails of bent branches, washing, lanterns on strings, moss lamps. Whatever the Eye has already (planks, doors, windows, crates, chairs, cloth) is handed on.
import * as THREE from 'three';
import { geo, rng, lerp, clamp, smooth, vnoise } from '../world/util.js';
import { PI, NO, BRASS, IRON, ROPE, CREAM, once, drum, tris, sheet, planks, door, win, sky, port, chair, crate, barrel, bottle, sail, drape, hang } from '../eye/parts.js';
import { write } from '../eye/letters.js';
import { HULL, DRIFT, BARK, SHINGLE, LEAF, LUMEN, MUSH, SAIL, GOLD, MOSS } from './kit.js';
export { PI, NO, BRASS, IRON, ROPE, CREAM, once, drum, tris, sheet, planks, door, win, sky, port, chair, crate, barrel, bottle, sail, drape, hang, write, geo, rng, lerp, clamp, smooth, vnoise, THREE };

/** Paint out of the tin, wood new and old, bark, leaves, light. */
export const RED = 0xd8604a, YELLOW = 0xe0a83c, TEAL = 0x3f8f8a, PLUM = 0x7a5aa8, GREEN = 0x5a9a4e, ORANGE = 0xe08a44, ROSE = 0xc8587e, BLUE = 0x3f7fa6, PAINTS = [RED, YELLOW, TEAL, PLUM, GREEN, ORANGE, ROSE, BLUE],
  WOOD = 0xb0824e, WOOD2 = 0x8a5f3c, WOOD3 = 0xcfa066, NEW = 0xe8c184, LOG = 0x7a563c, RIND = 0x6e4c3a, ROOFS = [0x9a5038, 0x4f7a70, 0x8a6a3a, 0x6a5078, 0xb06a3c], LEAFS = [0x2f7f4c, 0x4c9f4a, 0x7dbb4e], LAMP = 0xffc46a, LAMPS = [0xffb45a, 0xffd07a, 0xff9a5c, 0xffe0a0], TWINE = 0xc8a870;
const col = new THREE.Color(), white = new THREE.Color(0xffffff);
export const dark = (c, k = 0.72) => col.set(c).multiplyScalar(k).getHex(), light = (c, k = 0.3) => col.set(c).lerp(white, k).getHex();
const W = { paint: DRIFT }, H = { paint: HULL }, B = { paint: BARK }, thinW = { paint: DRIFT, ink: false };
/** One flat face, 1 by 1, looking along +z. */
export const plate = () => once('plate', () => new THREE.PlaneGeometry(1, 1));
/** A slice of a ring lying flat, from angle -da/2 to da/2 about its middle (x = cos, z = sin), r0..r1, its top at 0, th thick. n: how many bends. */
export const slice = (r0, r1, da, th = 0.12, n = 1) => once(`slice${r0.toFixed(3)}_${r1.toFixed(3)}_${da.toFixed(4)}_${th}_${n}`, () => {
  const P = [], at = (r, i, y) => { const a = da * (i / n - 0.5); return [Math.cos(a) * r, y, Math.sin(a) * r]; }, quad = (a, b, c, d) => P.push(...a, ...b, ...c, ...a, ...c, ...d);
  for (let i = 0; i < n; i++) { const j = i + 1; quad(at(r0, i, 0), at(r0, j, 0), at(r1, j, 0), at(r1, i, 0)); quad(at(r0, i, -th), at(r1, i, -th), at(r1, j, -th), at(r0, j, -th)); quad(at(r1, i, 0), at(r1, j, 0), at(r1, j, -th), at(r1, i, -th)); quad(at(r0, j, 0), at(r0, i, 0), at(r0, i, -th), at(r0, j, -th)); }
  quad(at(r0, 0, 0), at(r1, 0, 0), at(r1, 0, -th), at(r0, 0, -th)); quad(at(r1, n, 0), at(r0, n, 0), at(r0, n, -th), at(r1, n, -th)); return tris(P);
});

const pipe = (n, top) => once(`pipe${n}_${top}`, () => new THREE.CylinderGeometry(top, 1, 1, n, 1, true));
/** A beam without its two ends, where these are stuck in something: half the triangles. n: sides (3 for a thin rope). There are thousands of them in the rails. */
export function rod(f, c, ax, ay, az, bx, by, bz, t, { n = 6, taper = 1, ...o } = {}) { const dx = bx - ax, dy = by - ay, dz = bz - az, l = Math.hypot(dx, dy, dz); return f.add(pipe(n, taper), c, (ax + bx) / 2, (ay + by) / 2, (az + bz) / 2, Math.acos(clamp(dy / l, -1, 1)), Math.atan2(dx, dz), 0, t, l, t, o); }

/* ------------------------------------------------------------------ floors in the air */
/** Boards side by side (they run along the frame's x) on a round deck, sawn off at its rim, none quite like the next. The top at 0. skip(x, z): no board there. */
export function roundBoards(f, r, { step = 0.46, c = [WOOD, WOOD3, WOOD2, WOOD], seed = 1, th = 0.12 } = {}) {
  const q = rng(seed * 31 + 7), n = Math.round((2 * r) / step), s = (2 * r) / n; for (let i = 0; i < n; i++) { const z = -r + (i + 0.5) * s, h = Math.sqrt(Math.max(0.2, r * r - (Math.abs(z) - s * 0.3) ** 2)); f.box(c[Math.floor(q() * c.length)], h * 2 + q() * 0.22, th, s - 0.025, (q() - 0.5) * 0.12, -th / 2 - q() * 0.012, z, 0, 0, 0, { ...W, ao: 0, ink: i % 2 === 0 || h < r * 0.5 }); }
}
/** What carries a round deck, seen from below: beams across under the boards, a hoop round the rim, and forks from the tree at (tx, tz) of the frame, tr thick. ways: where the forks go, angles (x = cos, z = sin). */
export function underDeck(f, r, { tx = 0, tz = 0, tr = 3, forks = 7, drop = 4.4, seed = 1, cross = 5, hoop = true } = {}) {
  const q = rng(seed * 17 + 3); for (let i = 0; i < cross; i++) { const x = lerp(-r, r, (i + 0.5) / cross), h = Math.sqrt(r * r - x * x) - 0.15; f.box(i % 2 ? WOOD2 : LOG, 0.2, 0.26, h * 2, x, -0.25, 0, 0, 0, 0, W); }
  if (hoop) { const n = Math.max(14, Math.round(r * 2.4)), da = (PI * 2) / n; for (let i = 0; i < n; i++) f.add(slice(r - 0.1, r + 0.06, da, 0.2), i % 3 ? LOG : WOOD2, 0, -0.1, 0, 0, -i * da, 0, 1, 1, 1, { ...W, ink: i % 2 === 0 }); }
  for (let i = 0; i < forks; i++) { const a = (i / forks) * PI * 2 + 0.3 + (q() - 0.5) * 0.3, dx = Math.cos(a), dz = Math.sin(a), ex = dx * r * 0.74, ez = dz * r * 0.74, away = Math.hypot(ex - tx, ez - tz); if (away < tr + 0.6) continue; const ux = (ex - tx) / away, uz = (ez - tz) / away, y = -Math.min(drop, 1.4 + away * 0.62), mx = tx + ux * (tr + (away - tr) * 0.45), mz = tz + uz * (tr + (away - tr) * 0.45), my = y * 0.42 - 0.35; rod(f, RIND, tx + ux * tr * 0.75, y - 0.3, tz + uz * tr * 0.75, mx, my, mz, 0.24, { taper: 0.8, ...B }); f.beam(RIND, mx, my, mz, ex, -0.38, ez, 0.19, { round: true, taper: 0.72, ...B }); f.beam(RIND, mx, my, mz, lerp(mx, ex, 0.5) - uz * away * 0.16, -0.36, lerp(mz, ez, 0.5) + ux * away * 0.16, 0.14, { round: true, taper: 0.7, ...B }); }
}
/** A rail over exactly these pieces [{ a, b }] of the plan, 1.05 high: posts of bent branch, a hand rail worn smooth, two ropes. c: the knobs. lamps: every so many posts carry one (0: none). bite: the number of a piece that somebody has had a mouthful of. */
export function rail(kit, list, { seed = 1, c = PAINTS, lamps = 0, off = 0, h = 1.05, bite = -1 } = {}) {
  const q = rng(seed * 13 + 5); let last = null, k = 0; for (const { a, b } of list) {
    const f = kit.slim.frame(a[0], a[1], a[2]), dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], post = (x, y, z, i) => { const l = (q() - 0.5) * 0.1, tall = lamps && i % lamps === off; rod(f, i % 2 ? LOG : WOOD2, x, y - 0.42, z, x + l, y + (tall ? 2.3 : h + 0.1), z + l * 0.6, 0.075, { taper: 0.8, ...W }); if (tall) { f.beam(WOOD2, x + l, y + 2.22, z + l * 0.6, x + l + 0.02, y + 2.42, z + l * 0.6, 0.05, { round: true, ...thinW }); const p = f.point(x + l, y + 2.2, z + l * 0.6); kit.lanterns.add(p.clone(), 0.9, LAMPS[i % 4]); p.y -= 0.4; kit.lamps.push(p); } else f.ball(c[i % c.length], 0.105, 0.1, 0.105, x + l, y + h + 0.15, z + l * 0.6, { d: 1, ink: false, paint: HULL }); };
    if (!last || Math.hypot(last[0] - a[0], last[2] - a[2]) > 0.05) post(0, 0, 0, k++); post(dx, dy, dz, k++); last = b;
    if (list[bite]?.b !== b) rod(f, WOOD3, 0, h, 0, dx, dy + h, dz, 0.055, W); else { const m = (u, up = 0) => [dx * u, dy * u + h + up, dz * u]; for (const [u, v, e] of [[0, 0.18, 0.02], [1, 0.38, -0.02]]) { rod(f, WOOD3, ...m(u), ...m(v), 0.055, W); for (const [up, l] of [[0.03, 1], [-0.028, 2]]) f.beam(NEW, ...m(v - e * 0.4), ...m(v + e * l, up), 0.04, { round: true, taper: 0.25, ...thinW }); } }
    for (const y of [0.36, 0.7]) rod(f, TWINE, 0, y + 0.03, 0, dx, dy + y - 0.03, dz, 0.022, { n: 3, ...thinW }); }
}

/* ------------------------------------------------------------------ roofs */
/** A shingled gable, its ridge along x. y: the eaves; rh: how high; ov: over front and back, end: over the gables. From below: boards and rafters. */
export function roof(f, { w, d, y, rh, c = ROOFS[0], trim = CREAM, ov = 0.5, end = 0.42, seed = 1 } = {}) {
  const hz = d / 2, sl = Math.atan2(rh, hz), len = Math.hypot(hz + ov, rh + (ov * rh) / hz), X = w / 2 + end; void seed;
  for (const s of [0, PI]) { const g = f.sub(0, y + rh, 0, s, sl); g.box(c, X * 2, 0.11, len, 0, 0.06, len / 2, 0, 0, 0, { paint: SHINGLE, ao: 0 }); g.box(WOOD2, X * 2 - 0.1, 0.05, len - 0.08, 0, -0.03, len / 2, 0, 0, 0, thinW); g.box(dark(c, 0.8), X * 2 + 0.02, 0.09, 0.16, 0, 0.13, len - 0.06, 0, 0, 0, { paint: DRIFT, ink: false }); for (const k of [-1, 1]) g.box(trim, 0.09, 0.22, len + 0.05, k * (X + (s ? 0.016 : 0.01)), 0, len / 2, 0, 0, 0, H); const n = Math.max(2, Math.round(w / 1.1)); for (let i = 0; i <= n; i++) g.box(LOG, 0.09, 0.12, len - 0.1, lerp(-X + 0.2, X - 0.2, i / n), -0.1, len / 2, 0, 0, 0, thinW); }
  f.box(dark(trim, 0.86), X * 2 + 0.16, 0.14, 0.2, 0, y + rh + 0.13, 0, 0, 0, 0, H); return { sl, X, top: (z) => y + rh - (Math.abs(z) * rh) / hz };
}
/** A pointed roof with n sides over something r wide, h high, hanging over by ov; a knob on top. */
export function hat(f, y, r, h, { n = 8, c = ROOFS[0], ov = 0.4, knob = BRASS, ry = PI / 8 } = {}) { const R = r + ov, H1 = h * (R / r); f.add(drum(n, 0.02), c, 0, y + h - H1 / 2, 0, 0, ry, 0, R, H1, R, { paint: SHINGLE, ao: 0 }); f.cyl(WOOD2, R * 0.97, 0.06, 0, y + h - H1 - 0.02, 0, 0, ry, 0, { n, ...thinW }); if (knob) { f.ball(knob, 0.13, 0.13, 0.13, 0, y + h + 0.1, 0, { paint: GOLD }); f.cone(knob, 0.05, 0.3, 0, y + h + 0.36, 0, 0, 0, 0, { n: 6, paint: GOLD, ink: false }); } }
/** Eaves and roof for the lens only, over a hut of the plan: solids.js knows the walls. */
export function eaves(kit, h, ov = 0.6, end = 0.5) { const drop = (ov * h.roof) / (h.d / 2); kit.phys.box({ x: h.x, z: h.z, hx: h.w / 2 + end, hz: h.d / 2 + ov, ry: h.front, y0: h.y + h.h - drop - 0.2, y1: h.y + h.h - drop + 0.5, roof: h.roof + drop, ghost: true }); }

/* ------------------------------------------------------------------ cloth */
const shape = (id, pts) => once('wash' + id, () => { const g = new THREE.ShapeGeometry(new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)))).toNonIndexed(); g.deleteAttribute('uv'); return g; }), both = (P) => [...P, ...P.slice().reverse().map(([x, y]) => [-x, y])];
/** What hangs on a line, its top at 0 (metres): sheet, shirt, johns, sock, towel, nightcap. */
export const WASH = {
  sheet: () => once('washsheet', () => { const P = [], n = 5, m = 4, at = (i, j) => [(i / n - 0.5) * 1.5, -j / m * 1.25 - 0.06 * Math.sin(i / n * PI) * (1 - j / m), 0.06 * Math.sin(i * 2.1) * j / m]; for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) P.push(...at(i, j), ...at(i, j + 1), ...at(i + 1, j + 1), ...at(i, j), ...at(i + 1, j + 1), ...at(i + 1, j)); return tris(P); }),
  shirt: () => shape('shirt', both([[-0.12, 0], [-0.36, -0.04], [-0.66, -0.42], [-0.5, -0.56], [-0.32, -0.32], [-0.34, -0.95]])), johns: () => shape('johns', both([[-0.27, 0], [-0.3, -0.5], [-0.26, -1.15], [-0.08, -1.15], [-0.03, -0.45]])), sock: () => shape('sock', [[-0.07, 0], [-0.07, -0.3], [-0.06, -0.42], [0.14, -0.46], [0.18, -0.36], [0.07, -0.29], [0.07, 0]]), towel: () => shape('towel', [[-0.25, 0], [-0.26, -0.85], [0.26, -0.83], [0.25, 0]]), nightcap: () => shape('nightcap', [[-0.17, 0], [0.02, -0.55], [0.17, 0]]),
};
const CLOTHS = [0xf4e9ce, 0xe8a48a, 0x9dc0d6, 0xf0c860, 0xc8dca4, 0xd8a8cc, 0xf2f0e4, 0xe07a5a];
/** One thing in the cloth batch that sways from its top edge. */
export function cloth(kit, m, g, c, sway = 1) { kit.cloth.push(kit.cloth.bucket(m.elements[12], m.elements[14], 'mid'), g, c, m, { ink: false, ao: 0.1, sway: (x, y) => Math.max(0, -y) * sway }); }
/** A line of washing between two points (THREE.Vector3). kinds: names out of WASH, in turn. */
export function washing(kit, a, b, { n = 0, seed = 1, sag = 0.35, kinds = ['sheet', 'shirt', 'sock', 'johns', 'towel', 'shirt', 'sock', 'nightcap'], c = CLOTHS } = {}) {
  const r = rng(seed * 23 + 1), L = a.distanceTo(b), ry = Math.atan2(-(b.z - a.z), b.x - a.x), M = new THREE.Matrix4(), at = (t) => { const p = a.clone().lerp(b, t); p.y -= sag * 4 * t * (1 - t); return p; }; kit.lines.rope(a, b, sag, 9, 0xb89a6a); n ||= Math.floor(L / 1.15); let k = Math.floor(r() * kinds.length);
  for (let i = 0; i < n; i++) { const kind = kinds[k++ % kinds.length], p = at((i + 0.5 + (r() - 0.5) * 0.3) / n), s = 0.92 + r() * 0.2; if (kind === 'sock') for (const o of [-0.16, 0.16]) cloth(kit, M.makeRotationY(ry).setPosition(p.x + Math.cos(ry) * o, p.y, p.z - Math.sin(ry) * o), WASH.sock(), c[(i + seed) % c.length], 1); else cloth(kit, M.makeRotationY(ry).scale(new THREE.Vector3(s, s, s)).setPosition(p), WASH[kind](), c[Math.floor(r() * c.length)], kind === 'sheet' ? 0.7 : 0.9); }
}
/** Little flags on a string. */
export function bunting(kit, a, b, { sag = 0.5, seed = 1, step = 0.62, c = PAINTS } = {}) { const L = a.distanceTo(b), n = Math.max(3, Math.round(L / step)), ry = Math.atan2(-(b.z - a.z), b.x - a.x), M = new THREE.Matrix4(); kit.lines.rope(a, b, sag, 10, 0xb89a6a); for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, p = a.clone().lerp(b, t); p.y -= sag * 4 * t * (1 - t); cloth(kit, M.makeRotationY(ry).setPosition(p), once('pennant', () => tris([-0.15, 0, 0, 0, -0.36, 0, 0.15, 0, 0])), c[(i + seed) % c.length], 0.6); } }
/** Lanterns on a rope between two points; every `lit`th throws light. */
export function string(kit, a, b, { n = 4, sag = 0.6, s = 0.7, lit = 2, c = LAMPS, wide = 5 } = {}) { kit.lines.rope(a, b, sag, 10, 0x6a5038); for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, p = a.clone().lerp(b, t); p.y -= sag * 4 * t * (1 - t); kit.lanterns.add(p, s, c[i % c.length]); if (lit && i % lit === 0) kit.lamps.push(Object.assign(p.clone().setY(p.y - 0.4 * s), { wide })); } }

/* ------------------------------------------------------------------ odds and ends */
/** A bunch of leaves, s metres across; turns with the autumn. */
export function bush(f, x, y, z, s = 0.8, { c = LEAFS[1], v = 0, flat = 0.9, ink = true, n = 1 } = {}) { f.add(geo.leaf(v % 4, n), c, x, y, z, 0, v * 1.7, 0, s, s * flat, s, { paint: LEAF, ao: 0.35, ink }); }
/** A box of flowers and leaves on a wall that faces +z, w wide. */
export function flowers(f, x, y, z, w = 1, { c = WOOD2, seed = 1 } = {}) { const r = rng(seed * 7 + 3); f.box(c, w, 0.2, 0.22, x, y, z + 0.11, 0, 0, 0, H); const n = Math.round(w / 0.26); for (let i = 0; i < n; i++) { const X = x + lerp(-w / 2 + 0.12, w / 2 - 0.12, i / Math.max(1, n - 1)); bush(f, X, y + 0.17, z + 0.12, 0.3 + r() * 0.1, { c: LEAFS[i % 3], v: i, ink: false, n: 1 }); f.ball([ROSE, YELLOW, CREAM, ORANGE][Math.floor(r() * 4)], 0.055, 0.055, 0.055, X + (r() - 0.5) * 0.14, y + 0.3 + r() * 0.08, z + 0.2, { d: 0, ink: false }); } }
/** A small mushroom that glows, h high; its light with it. */
export function shroom(kit, f, x, y, z, h = 0.5, { c = 0x7fe0d0, seed = 1, light: on = true } = {}) { const r = h * 0.55; f.cyl(0xe8f0dc, h * 0.12, h, x, y + h / 2, z, 0, 0, 0, { n: 6, taper: 0.7, paint: MUSH }); f.add(once('shroom', () => new THREE.SphereGeometry(1, 10, 5, 0, PI * 2, 0, PI / 2)), c, x, y + h * 0.82, z, 0, seed, 0.12, r, h * 0.42, r, { paint: LUMEN }); f.cyl(light(c, 0.55), r * 0.96, 0.02, x, y + h * 0.82, z, 0, 0, 0.12, { n: 10, paint: LUMEN, ink: false }); if (on) kit.flames.add(f.point(x, y + h * 0.8, z), h * 2.4, c, false); }
/** A painted board with words on it, hanging on two threads or nailed up (hang: 0). The words fit. */
export function sign(f, text, x, y, z, w, h, { c = CREAM, ink = 0x4a3026, ry = 0, hang: up = 0, lines = 1 } = {}) { const g = f.sub(x, y, z, ry), t = lines > 1 ? text.split('|') : [text]; g.box(c, w, h, 0.06, 0, 0, 0, 0, 0, 0, H); if (up) for (const s of [-1, 1]) g.beam(IRON, s * w * 0.4, h / 2, 0, s * w * 0.4, h / 2 + up, 0, 0.025, NO); t.forEach((l, i) => write(g, l, 0, (t.length / 2 - i - 0.5) * (h * 0.86) / t.length, 0.035, (h * 0.52) / t.length, ink, { fit: w * 0.88 })); return g; }
/** A bucket or a basket on a rope that goes up `rope` metres. */
export function bucket(f, x, y, z, s = 1, rope = 2, c = WOOD) { f.cyl(c, 0.17 * s, 0.32 * s, x, y, z, PI, 0, 0, { n: 9, taper: 0.8, ...W }); f.beam(TWINE, x, y + 0.14 * s, z, x, y + rope, z, 0.025, NO); f.cyl(dark(c), 0.15 * s, 0.02, x, y + 0.155 * s, z, 0, 0, 0, { n: 9, ...NO }); }
/** A rope ladder rolled down from (x, y, z), `l` long. */
export function ladder(f, x, y, z, l = 2.4, ry = 0) { const g = f.sub(x, y, z, ry); for (const s of [-1, 1]) g.beam(TWINE, s * 0.2, 0, 0, s * 0.2, -l, 0, 0.028, NO); for (let i = 1; i * 0.34 < l; i++) g.beam(WOOD, -0.24, -i * 0.34, 0, 0.24, -i * 0.34, 0, 0.05, NO); }
void SAIL; void MOSS; void bottle;
