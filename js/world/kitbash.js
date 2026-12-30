// Reusable small props. Each takes a Frame (local space) or the kit plus a world position.
import * as THREE from 'three';
import { geo, rng, lerp, strike, LEAF, WOODGRAIN, Shy } from './util.js';

export const SLATES = [0x3f5468, 0x4b6278, 0x364a5c, 0x587084], WOOD = 0x7a5c42, DARKWOOD = 0x4d3a2e, GREYWOOD = 0x8c7f70, STONE = 0x8f958f, STONE2 = 0xa8a897, ROPE = 0xcbb083, BRASS = 0xd8a03c, IRON = 0x4a545c;

export function barrel(f, x, y, z, s = 1, c = WOOD) { f.cyl(c, 0.34 * s, 0.45 * s, x, y + 0.23 * s, z, Math.PI, 0, 0, { n: 9, taper: 0.8 }); f.cyl(c, 0.34 * s, 0.45 * s, x, y + 0.67 * s, z, 0, 0, 0, { n: 9, taper: 0.8 }); f.cyl(IRON, 0.36 * s, 0.09 * s, x, y + 0.45 * s, z, 0, 0, 0, { n: 9, ink: false }); f.cyl(DARKWOOD, 0.25 * s, 0.03, x, y + 0.9 * s, z, 0, 0, 0, { n: 9, ink: false }); }
/** How much higher the ground is at a frame's local point than at the frame's own foot: loose things beside a wall or a quay stand on that. */
export function lie(kit, f, x, z) { const p = f.point(x, 0, z); return kit.y(p.x, p.z) - p.y; }
export function crate(f, x, y, z, s = 0.8, ry = 0, c = 0x9a7a54) { f.box(c, s, s, s, x, y + s / 2, z, 0, ry); const g = f.sub(x, y + s / 2, z, ry); for (const k of [-1, 1]) { g.box(DARKWOOD, s * 1.04, s * 0.14, s * 1.04, 0, k * s * 0.42, 0, 0, 0, 0, { ink: false }); } }
export function coil(f, x, y, z, s = 0.4) { for (let i = 0; i < 3; i++) f.add(geo.ring(10, 0.22), ROPE, x + i * 0.02, y + 0.06 + i * 0.1, z, Math.PI / 2, i, 0, s * (1 - i * 0.08), s * (1 - i * 0.08), s * 0.6, { ink: i === 0 }); }
export function buoy(f, x, y, z, c = 0xd8a03c, s = 0.24) { f.ball(c, s, s * 1.15, s, x, y, z); f.cyl(0xf1eadb, s * 1.01, s * 0.4, x, y, z, 0, 0, 0, { n: 8, ink: false }); }
export function pot(f, x, y, z, s = 0.3, bloom = 0xd9688a) { f.cyl(0xb5654a, s, s * 1.1, x, y + s * 0.55, z, Math.PI, 0, 0, { taper: 0.75 }); f.ball(0x5f8a3e, s * 1.15, s * 0.8, s * 1.15, x, y + s * 1.45, z, { d: 1 }); for (let i = 0; i < 4; i++) { const a = i * 1.7 + x; f.add(geo.octa(), bloom, x + Math.cos(a) * s * 0.75, y + s * (1.7 + (i % 2) * 0.35), z + Math.sin(a) * s * 0.75, 0, a, 0, s * 0.34, s * 0.3, s * 0.34, { ink: false }); } }
export function lobsterpot(f, x, y, z, ry = 0) { const g = f.sub(x, y, z, ry); g.box(DARKWOOD, 0.9, 0.08, 0.55, 0, 0.05, 0); for (const k of [-0.4, 0, 0.4]) g.add(geo.ring(8, 0.07), WOOD, k, 0.08, 0, 0, Math.PI / 2, 0, 0.27, 0.42, 0.6, { ink: false }); for (const a of [0.25, 0.75, 1.3, 1.85, 2.4, 2.9]) g.beam(0x9fb0a0, -0.42, 0.08 + Math.sin(a) * 0.42, Math.cos(a) * 0.27, 0.42, 0.08 + Math.sin(a) * 0.42, Math.cos(a) * 0.27, 0.03, { ink: false }); }

/** Street lamp. Lights itself at night through the pane batch, a halo and the roaming point light. */
export function lamp(kit, x, z, ry = 0, h = 3, y = kit.y(x, z)) {
  const f = kit.solid.frame(x, y, z, ry, 0, 0.03); f.cyl(IRON, 0.16, 0.35, 0, 0.17, 0, 0, 0, 0, { n: 6 }); f.cyl(IRON, 0.065, h, 0, h / 2, 0, 0, 0, 0, { n: 6 }); f.beam(IRON, 0, h - 0.1, 0, 0.62, h + 0.12, 0, 0.07); f.beam(IRON, 0, h - 0.7, 0, 0.42, h, 0, 0.05, { ink: false });
  f.cone(SLATES[2], 0.3, 0.26, 0.62, h - 0.02, 0, 0, 0.78, 0, { n: 4 }); f.box(IRON, 0.3, 0.05, 0.3, 0.62, h - 0.56, 0); f.on(kit.pane).box(0xffffff, 0.23, 0.38, 0.23, 0.62, h - 0.34, 0);
  const p = f.point(0.62, h - 0.34, 0); kit.lamps.push(p); kit.halos.push({ p, c: 0xffb45a, s: 2.3, night: true }); kit.phys.cyl({ x, z, r: 0.14, y0: y - 1, y1: y + h, surface: 'stone' });
}
/** A hanging lamp. arm: the [x, z] on the wall its iron arm reaches out from; leave it out where a beam or an eave is right above. */
export function hangLamp(kit, f, x, y, z, arm) { f.box(IRON, 0.05, 0.28, 0.05, x, y + 0.3, z, 0, 0, 0, { ink: false }); if (arm) f.beam(IRON, arm[0], y + 0.46, arm[1], x + (x - arm[0]) * 0.12, y + 0.42, z + (z - arm[1]) * 0.12, 0.06, { ink: false }); f.cone(IRON, 0.2, 0.16, x, y + 0.2, z, 0, 0.78, 0, { n: 4 }); f.on(kit.pane).box(0xffffff, 0.2, 0.26, 0.2, x, y, z); const p = f.point(x, y, z); kit.lamps.push(p); kit.halos.push({ p, c: 0xffb45a, s: 1.5, night: true }); }

/** Post-and-rope fence along world points. */
export function fence(kit, pts, { gap = 2.6, h = 1, rope = true, c = GREYWOOD } = {}) {
  let last = null; const r = rng(Math.round(pts[0][0] * 7 + pts[0][1]));
  for (let i = 0; i < pts.length - 1; i++) { const [ax, az] = pts[i], [bx, bz] = pts[i + 1], n = Math.max(1, Math.round(Math.hypot(bx - ax, bz - az) / gap)); for (let k = i ? 1 : 0; k <= n; k++) { const x = lerp(ax, bx, k / n), z = lerp(az, bz, k / n), y = kit.y(x, z), f = kit.solid.frame(x, y, z, r() * 3, (r() - 0.5) * 0.16, (r() - 0.5) * 0.16); f.cyl(c, 0.085, h + 0.5, 0, h / 2 - 0.2, 0, 0, 0, 0, { n: 5, taper: 0.8 }); const t = f.point(0, h - 0.1, 0), m = f.point(0, h * 0.5, 0); if (last && rope) { kit.lines.rope(last[0], t, 0.16, 6, 0x4a3c2c); kit.lines.rope(last[1], m, 0.14, 6, 0x4a3c2c); } last = [t, m]; } }
}
/** Wind-bent tree: lean points the canopy away from the sea wind. */
export function tree(kit, x, z, s = 1, seed = 1, c = 0x66844c) {
  const r = rng(seed * 31 + 7), y = kit.y(x, z) - 0.15, f = kit.solid.frame(x, y, z, r() * 0.6 - 0.3, 0, 0, s); let px = 0, py = 0, pz = 0;
  let shy = null; for (let i = 0; i < 4; i++) { if (i === 1) shy = kit.solid.watch(); /* all but the stump */ const nx = px + 0.22 + i * 0.2 + r() * 0.15, ny = py + 1 - i * 0.12, nz = pz + (r() - 0.5) * 0.4; const g = 0.34 - i * 0.06; f.beam(0x6a5142, px, py, pz, nx + (nx - px) * 0.05, ny + (ny - py) * 0.05, nz + (nz - pz) * 0.05, g, { round: true, taper: +((g - 0.066) / g).toFixed(3) }); if (i > 1) f.beam(0x6a5142, px, py, pz, px + (r() - 0.3) * 1.6, py + 0.9, pz + (r() - 0.5) * 2, 0.15, { round: true, ink: false, taper: 0.6 }); px = nx; py = ny; pz = nz; }
  const blob = [[0, 0.1, 0, 1.5, 0.95], [1.2, 0.35, 0.5, 1.15, 0.8], [-0.9, -0.1, -0.5, 1, 0.7], [0.5, 0.75, -0.6, 1.05, 0.7], [1.9, 0, -0.3, 0.8, 0.5]];
  for (const [a, b, d, w, h] of blob) f.add(geo.leaf(Math.floor(r() * 4), 3), c, px + a, py + b, pz + d, r(), r() * 6, 0, w * 2, h * 2, w * 1.9, { top: 0x93aa60, ao: 0.35, paint: LEAF });
  kit.phys.cyl({ x, z, r: 0.3 * s, y0: y - 1, y1: y + 4 * s, surface: 'wood' }); kit.solid.unwatch(); kit.shy.push(new Shy(shy, f.point(px + 0.35, py + 0.25, pz), 2.05 * s, { flat: 0.62 }));
}
export function bush(kit, x, z, s = 1, seed = 1, bloom = 0xf4c93a, solid = true) {
  const r = rng(seed * 53 + 3), y = kit.y(x, z), f = kit.solid.frame(x, y, z, r() * 6, 0, 0, s), n = 2 + (seed % 2), leaves = kit.solid.watch();
  for (let i = 0; i < n; i++) { const a = i * 2.3 + r(), q = i ? 0.6 : 0; f.add(geo.leaf(Math.floor(r() * 4), 2), i % 2 ? 0x587648 : 0x64824e, Math.cos(a) * q, 0.38 - i * 0.05, Math.sin(a) * q, r(), r() * 6, 0, 1.5 - i * 0.2, 1.25 - i * 0.18, 1.45 - i * 0.2, { top: 0x88a05c, ao: 0.4, paint: LEAF }); }
  kit.solid.unwatch(); const c = f.point(0, 0.3, 0), o = new THREE.Vector3(), d = new THREE.Vector3();
  if (bloom) for (let i = 0; i < 12; i++) { // each flower sits where a line from outside toward the heart of the bush meets a leaf
    const a = r() * 6.28, e = 0.25 + r() * 1.1, X = Math.cos(a) * Math.cos(e) * 1.7, Y = Math.sin(e) * 1.7, Z = Math.sin(a) * Math.cos(e) * 1.7; r(); f.point(X, 0.3 + Y, Z, o); d.subVectors(c, o).normalize(); const t = strike(leaves, o, d), k = t === null ? 0.45 : 1 - (t / s - 0.03) / 1.7;
    f.add(geo.octa(), bloom, X * k, 0.3 + Y * k, Z * k, a, e, 0, 0.12, 0.09, 0.12, { ink: false });
  }
  if (solid) kit.phys.cyl({ x, z, r: 0.62 * s, y0: y - 1, y1: y + 0.95 * s, surface: 'grass' }); else kit.marks.push([x, z, 0.55 * s]);
}
/** Creeper on a wall: f is the wall's frame, x the face it clings to, h the height it spills from. A ragged mat along the top and strands of uneven length below. */
export function ivy(f, x, h, z, s = 1, seed = 1) {
  const r = rng(seed * 19 + 3), side = Math.sign(x), leaf = (dy, dz, w, tall, k) => f.add(geo.leaf(k % 5, 1), k % 2 ? 0x5a7a4c : 0x67854f, x + side * 0.03, h + dy * s, z + dz * s, r() * 6, 0, 0, 0.26 + r() * 0.12, tall * s, w * s, { top: 0x8ca460, ao: 0.3, paint: LEAF, ink: false });
  for (let i = 0; i < 4; i++) leaf(0.02 - r() * 0.16, (i - 1.5) * 0.44, 0.62 + r() * 0.2, 0.5, seed + i);
  for (let i = 0; i < 5; i++) { const n = 1 + Math.floor(r() * r() * 5), dz = (i - 2) * 0.36 + (r() - 0.5) * 0.2; for (let k = 0; k < n; k++) { const w = (0.56 - k * 0.075) * (0.85 + r() * 0.3); leaf(-0.36 - k * 0.36, dz + (r() - 0.5) * 0.16, w, w * 1.1, seed + i + k); } }
}
/** Boulder or slab with collider. */
export function rock(kit, x, z, w, h, d, { kind = 'slab', v = 0, ry = 0, rx = 0, rz = 0, y, sink = 0.2, c = 0x868a88, top, solid = true, cam = false } = {}) {
  const by = y ?? kit.y(x, z) - h * sink, f = kit.solid.frame(x, by, z, ry, rx, rz); f.rock(c, kind, v, w, h, d, 0, h / 2, 0, 0, 0, 0, { top, ao: 0.3 });
  if (!solid) kit.marks.push([x, z, (w + d) / 4.4]); else { if (kind === 'slab' && Math.max(w, d) / Math.min(w, d) > 1.25) kit.phys.box({ x, z, hx: w * 0.42, hz: d * 0.42, ry, y0: by - 1, y1: by + h * 0.96, cam }); else kit.phys.cyl({ x, z, r: ((w + d) / 4) * (kind === 'spire' ? 0.8 : 0.88), y0: by - 1, y1: by + h * 0.94, cam }); if (cam) kit.phys.box({ x, z, hx: w * 0.55, hz: d * 0.55, ry, y0: by - 1, y1: by + h, ghost: true }); } // drawn a little wider than it stands
}
/** Small open boat, bow to +z: painted planking outside, bare wood inside, the gunwale a band of the trim colour along the very rim. */
export function boatGeometry(paint = 0x2c6a74, trim = 0xf1eadb, L = 4, B = 1.5, D = 0.7) {
  // u runs from the rim (0) to the keel (1) down one side and up the other: four planks a side, the bow lifted and the keel swept up to meet it
  const S = 9, R = 8, out = [], col = [], P = new THREE.Color(paint), T = new THREE.Color(trim), I = new THREE.Color(0x8f7355), H = new THREE.Color(paint).lerp(new THREE.Color(0x3a322c), 0.55), planks = [P, P.clone().multiplyScalar(0.86), P, H], ring = (i, inner) => { const t = i / (S - 1), w = Math.pow(Math.sin(Math.min(1, 0.32 + t * 0.95) * Math.PI * 0.5 + (t > 0.72 ? (t - 0.72) * 5.6 : 0)), 0.9), r = []; for (let j = 0; j <= R; j++) { const c = 1 - (j / R) * 2, u = 1 - Math.abs(c), x = 1 - Math.pow(u, 2.1), y = 1 - Math.pow(u, 0.9) * (inner ? 0.84 : 1); r.push([Math.sign(c) * B * 0.5 * Math.max(0, w) * x * (inner ? 0.86 : 1), D * (y + 0.5 * t * t * t * (0.5 + 0.5 * y) + 0.1 * (1 - t) ** 3 * y + (1 - y) * 0.55 * Math.max(0, t - 0.7) / 0.3 * (t - 0.7) / 0.3), (t - 0.5) * L * (inner ? 0.95 : 1)]); } return r; };
  const tri = (c, ...v) => { for (const q of v) { out.push(...q); col.push(c.r, c.g, c.b); } }, quad = (k, a, b, c, d) => { tri(k, a, c, b); tri(k, a, d, c); };
  for (let i = 0; i < S - 1; i++) { const a = ring(i), b = ring(i + 1), p = ring(i, 1), q = ring(i + 1, 1); for (let j = 0; j < R; j++) { quad(planks[Math.min(j, R - 1 - j)], a[j], a[j + 1], b[j + 1], b[j]); quad(I, p[j + 1], p[j], q[j], q[j + 1]); } quad(T, p[0], a[0], b[0], q[0]); quad(T, a[R], p[R], q[R], b[R]); }
  const s0 = ring(0), s1 = ring(0, 1); for (let j = 1; j < R; j++) { tri(P, s0[0], s0[j], s0[j + 1]); tri(I, s1[0], s1[j + 1], s1[j]); } quad(T, s0[0], s1[0], s1[R], s0[R]);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(out, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); return g;
}
/** A tree the sea has had: a bent trunk, thick at the root, with the stubs of its roots and branches. L long, lying along z. */
export function driftwood(f, L, r, c = 0xb7a58c) {
  const w = 0.34 + r() * 0.08, k = (r() - 0.5) * 0.5, at = (t) => [Math.sin(t * 3 + 0.4) * k, 0.02 + t * 0.06 + Math.sin(t * 3.1) * 0.12, (t - 0.5) * L], O = { round: true, paint: WOODGRAIN };
  for (let i = 0; i < 4; i++) { const a = at(i / 4), b = at((i + 1.06) / 4), u = w * (1 - i * 0.17); f.beam(i % 2 ? 0xb09d84 : c, ...a, ...b, u, { ...O, taper: i === 3 ? 0.45 : 1 - 0.17 / (1 - i * 0.17) }); }
  const e = at(0); for (let i = 0; i < 4; i++) { const a = i * 1.45 + 0.5 + r() * 0.5; f.beam(0xa38f78, e[0], e[1], e[2] + 0.12, e[0] + Math.cos(a) * (0.36 + r() * 0.2), e[1] + Math.abs(Math.sin(a)) * 0.5, e[2] - 0.22 - r() * 0.25, w * 0.46, { ...O, taper: 0.3, ink: i % 2 === 0 }); }
  for (let i = 0; i < 2 + (L > 3); i++) { const t = 0.38 + i * 0.22, b = at(t), s = i % 2 ? -1 : 1, q = 0.45 + r() * 0.5; f.beam(0xa89680, ...b, b[0] + s * q * 0.75, b[1] + q * 0.7, b[2] + q * 0.6, w * 0.4, { ...O, taper: 0.35 }); }
}
export function boat(f, c = 0x2c6a74, trim = 0xf1eadb, s = 1) {
  const g = f.sub(0, 0, 0, 0, 0, 0, s); g.add(boatGeometry(c, trim), c, 0, 0, 0, 0, 0, 0, 1, 1, 1, { ao: 0.3, paint: WOODGRAIN });
  for (const [z, w] of [[-1, 0.9], [0.1, 1.12], [1, 1.08]]) g.box(0xa98862, w, 0.07, 0.3, 0, 0.5, z); g.beam(0xb9966a, 0.25, 0.62, -1.4, 0.4, 0.68, 1.3, 0.06, { ink: false });
}
