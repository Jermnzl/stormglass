// The Marguerite Dray: a merchant barque broken in two on the Wrackline. You walk into the hold through the break.
import * as THREE from 'three';
import { geo, rng, lerp, clamp, WOODGRAIN } from './util.js';
import { WRECK } from './layout.js';
import { WOOD, DARKWOOD, GREYWOOD, BRASS, IRON, barrel, crate, coil, hangLamp, buoy } from './kitbash.js';

const L = 34, B = 4.7, KEEL = -1.5, DECK = 4.5, RAIL = 5.5, S0 = -17; // local metres, z = S0 + s * L
const beam = (s) => (s < 0.2 ? lerp(0.74, 1, Math.sin((s / 0.2) * 1.571)) : s < 0.6 ? 1 : Math.sqrt(Math.max(0, 1 - ((s - 0.6) / 0.4) ** 2.2)));
const keel = (s) => KEEL + (s < 0.14 ? (0.14 - s) * 14 : 0) + (s > 0.78 ? ((s - 0.78) / 0.22) ** 2 * 4.6 : 0);
const rail = (s) => RAIL + (s > 0.7 ? ((s - 0.7) / 0.3) ** 2 * 1.9 : 0) + (s < 0.36 ? 2.4 : 0);
const halfAt = (s, y) => { const t = clamp((y - keel(s)) / (DECK + 0.6 - keel(s))); return beam(s) * B * Math.sqrt(1 - (1 - t) ** 2.7); };

/** Planked shell between stations a and b. ragged tears the ends; holes drops random planks. */
function hull(a, b, { raggedA = 0, raggedB = 0, holes = 0, seed = 1 }) {
  const r = rng(seed), N = Math.round((b - a) * 26), P = 9, pos = [], col = [], C = new THREE.Color(), cols = [0x5c4636, 0x6d5340, 0x4f3c30, 0x755b45].map((h) => new THREE.Color(h)), inside = [0x5e4a3a, 0x6d5745].map((h) => new THREE.Color(h));
  const at = (s, j, side, inn) => { const y0 = keel(s), t = j / P, y = lerp(y0, rail(s), t * t * 0.35 + t * 0.65); return [side * Math.max(0, halfAt(s, y) - (inn ? 0.2 : 0)), y, S0 + s * L]; };
  const quad = (p, q, u, v, c, flip) => { const l = flip ? [p, u, q, p, v, u] : [p, q, u, p, u, v]; for (const k of l) { pos.push(...k); col.push(c.r, c.g, c.b); } };
  for (const side of [-1, 1]) for (let j = 0; j < P; j++) {
    const ta = a + (raggedA ? raggedA * r() : 0), tb = b - (raggedB ? raggedB * r() : 0), c = C.copy(cols[(j * 3 + (side > 0 ? 1 : 0)) % 4]); if (j === P - 1) c.set(0x2c6a74); else if (j === P - 3) c.set(0xc9b48c); else if (j === 0) c.set(0x3f5f5a);
    for (let i = 0; i < N; i++) {
      const s = lerp(ta, tb, i / N), e = lerp(ta, tb, (i + 1) / N); if (j > 1 && j < P - 1 && r() < holes) continue;
      const cc = cols[0].clone().copy(c).multiplyScalar(0.9 + ((i * 7 + j * 3) % 5) * 0.045);
      quad(at(s, j, side), at(s, j + 1, side), at(e, j + 1, side), at(e, j, side), cc, side < 0); quad(at(s, j, side, 1), at(s, j + 1, side, 1), at(e, j + 1, side, 1), at(e, j, side, 1), inside[(j + i) % 2], side > 0);
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); return g;
}
function sail(w, h, seed, stripe) { // ragged hanging sheet, top edge on y=0
  const r = rng(seed), nx = 7, ny = 6, pos = [], col = [], a = new THREE.Color(0xe9dfc4), b = new THREE.Color(stripe), cut = Array.from({ length: nx }, () => ny - Math.floor(r() * 3.2)), p = (i, j) => [(i / nx - 0.5) * w * (1 - (j / ny) * 0.08), (-j / ny) * h + (j === ny ? r() * 0.3 : 0), Math.sin((i / nx) * 3.1) * 0.8 * (j / ny) + Math.sin(i * 1.9 + j) * 0.1];
  for (let i = 0; i < nx; i++) for (let j = 0; j < cut[i]; j++) { if (j > 1 && r() < 0.08) continue; const last = j === cut[i] - 1, q = [p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1)], c = j === 2 ? b : a; if (last) { q[2] = p(i + 0.5, j + 1); pos.push(...q[0], ...q[2], ...q[1]); for (let k = 0; k < 3; k++) col.push(c.r, c.g, c.b); } else { pos.push(...q[0], ...q[2], ...q[1], ...q[0], ...q[3], ...q[2]); for (let k = 0; k < 6; k++) col.push(c.r, c.g, c.b); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); return g;
}

export function buildWreck(kit) {
  const { phys, solid, cloth, glow } = kit, r = rng(77), y = kit.y(WRECK.x, WRECK.z), { x: X, z: Z, ry } = WRECK, f = solid.frame(X, y, Z, ry), c = Math.cos(ry), s = Math.sin(ry);
  const w = (lx, lz) => [X + lx * c + lz * s, Z - lx * s + lz * c], box = (lx, lz, hx, hz, y0, y1, o = {}) => { const [x, z] = w(lx, lz); return phys.box({ x, z, hx, hz, ry: ry + (o.ry || 0), y0: y + y0, y1: y + y1, y1b: o.y1b === undefined ? undefined : y + o.y1b, cam: o.cam, surface: 'wood' }); };
  const FL = 0.32;

  // stern half: hull, deck, hold
  f.add(hull(0, 0.555, { raggedB: 0.07, holes: 0.035, seed: 5 }), 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, { ao: 0.12, paint: WOODGRAIN });
  { const T = 8, sh = []; for (let j = 0; j < T; j++) { const y0 = lerp(keel(0) + 0.4, rail(0), j / T), y1 = lerp(keel(0) + 0.4, rail(0), (j + 1) / T), m = (y0 + y1) / 2; f.box([0x5c4636, 0x6d5340, 0x4f3c30][j % 3], halfAt(0, Math.min(m, DECK)) * 2 + 0.1, y1 - y0 + 0.02, 0.22 + (j % 2) * 0.03 /* lapped, or their edges flicker */, 0, m, S0 + 0.06, 0, 0, 0, { ink: j % 2 === 0, paint: WOODGRAIN }); } // transom
    for (const k of [-2.1, -0.7, 0.7, 2.1]) { f.on(kit.pane).box(0xffffff, 0.95, 1.25, 0.06, k, 5.7, S0 - 0.07); f.box(0xd8a03c, 1.15, 0.12, 0.16, k, 6.4, S0 - 0.08); f.box(0xd8a03c, 1.15, 0.12, 0.16, k, 5.02, S0 - 0.08); f.box(0xd8a03c, 0.07, 1.3, 0.1, k, 5.7, S0 - 0.09, 0, 0, 0, { ink: false }); } f.box(0xc9b48c, 6.9, 0.3, 0.34, 0, 4.7, S0 - 0.05); f.box(0x2c6a74, 6.4, 0.7, 0.2, 0, 7.2, S0 - 0.05); f.ball(BRASS, 0.4, 0.4, 0.16, 0, 7.2, S0 - 0.16); for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.283; f.ball(0xf1eadb, 0.26, 0.14, 0.07, Math.cos(a) * 0.62, 7.2 + Math.sin(a) * 0.62, S0 - 0.14, { d: 0 }); } }
  const castle = -10.8; // the poop deck ends here
  for (let z = castle; z < 1.6; z += 0.5) { const st = (z - S0) / L, hw = halfAt(st, DECK) - 0.12; let a = -hw, b = hw; if (z > 0.2) { a += r() * 3; b -= r() * 3.4; } if (z > -4.6 && z < -2.2) { f.box(GREYWOOD, 2.9, 0.16, 0.46, -hw + 1.45, DECK - 0.08, z + 0.25, 0, 0, 0, { ink: false }); f.box(GREYWOOD, 2.9, 0.16, 0.46, hw - 1.45, DECK - 0.08, z + 0.25, 0, 0, 0, { ink: false }); } else f.box(r() < 0.5 ? GREYWOOD : 0x99897a, b - a, 0.16, 0.46, (a + b) / 2, DECK - 0.08, z + 0.25, 0, (r() - 0.5) * 0.015, 0, { ink: r() < 0.4 }); }
  for (const k of [-0.9, -0.3, 0.3, 0.9]) f.box(DARKWOOD, 0.12, 0.12, 2.5, k * 1.35, DECK - 0.04, -3.4); for (const k of [-1, 1]) { f.box(DARKWOOD, 0.2, 0.36, 2.9, k * 1.62, DECK + 0.05, -3.4); f.box(DARKWOOD, 3.4, 0.36, 0.2, 0, DECK + 0.05, -3.4 + k * 1.35); }
  const PD = DECK + 2.35; for (let z = S0 + 0.3; z < castle; z += 0.56) { const hw = halfAt((z - S0) / L, DECK) - 0.1; f.box(r() < 0.5 ? GREYWOOD : 0x99897a, hw * 2, 0.16, 0.52, 0, PD - 0.08, z + 0.26, 0, 0, 0, { ink: r() < 0.4 }); }
  { const hw = halfAt(0.18, DECK) - 0.15; f.box(0x5c4636, hw * 2, 2.3, 0.18, 0, DECK + 1.1, castle, 0, 0, 0); f.box(0x2c6a74, 1.05, 1.9, 0.1, -1.7, DECK + 0.95, castle + 0.12); f.box(0xc9b48c, 1.3, 0.14, 0.16, -1.7, DECK + 1.98, castle + 0.14); f.on(kit.pane).box(0xffffff, 0.7, 0.7, 0.06, 0.1, DECK + 1.3, castle + 0.1); f.box(0xc9b48c, 0.9, 0.12, 0.14, 0.1, DECK + 1.72, castle + 0.12); f.box(0xc9b48c, 0.9, 0.12, 0.14, 0.1, DECK + 0.9, castle + 0.12);
    for (let i = 0; i < 6; i++) f.box(WOOD, 1.5, 0.12, 0.5, 2.6, DECK + 0.32 + i * 0.4, castle + 3 - i * 0.5); for (const k of [-0.75, 0.75]) f.beam(DARKWOOD, 2.6 + k, DECK + 0.1, castle + 3.3, 2.6 + k, PD, castle + 0.2, 0.14); hangLamp(kit, f, -0.75, DECK + 1.9, castle + 0.4, [-0.75, castle]);
    f.cyl(DARKWOOD, 0.09, 1.1, 0, PD + 0.5, -13.4, 0, 0, 0, { n: 6 }); f.add(geo.ring(10, 0.09), WOOD, 0, PD + 1, -13.28, 0, 0, 0, 0.62, 0.62, 0.62); for (let i = 0; i < 4; i++) f.box(WOOD, 0.07, 1.65, 0.07, 0, PD + 1, -13.28, 0, 0, (i * Math.PI) / 4, { ink: false }); }
  for (let i = 0; i <= 9; i++) { const st = 0.02 + i * 0.054, z = S0 + st * L; for (const side of [-1, 1]) for (let k = 0; k < 5; k++) { const y0 = lerp(keel(st) + 0.5, DECK - 0.1, k / 5), y1 = lerp(keel(st) + 0.5, DECK - 0.1, (k + 1) / 5); f.beam(0x6a5240, side * (halfAt(st, y0) - 0.3), y0, z, side * (halfAt(st, y1) - 0.3), y1, z, 0.2, { ink: i % 3 === 0 }); } if (z > castle) f.box(0x6a5240, halfAt(st, DECK) * 2 - 0.5, 0.26, 0.22, 0, DECK - 0.3, z, 0, 0, 0, { ink: false }); }
  for (let z = S0 + 1; z < 1.4; z += 0.6) f.box(r() < 0.5 ? 0x6b5443 : 0x5b4738, 6.3, 0.14, 0.55, (r() - 0.5) * 0.2, FL - 0.07 - Math.max(0, z) * 0.12, z + 0.3, 0, (r() - 0.5) * 0.03, 0, { ink: r() < 0.35 });
  box(0, -7.6, 3.4, 9, -1, FL); box(-3.75, -7.4, 0.5, 9, -3, DECK, { cam: true }); box(3.75, -7.4, 0.5, 9, -3, DECK, { cam: true }); box(0, -15.9, 4, 0.5, -3, DECK + 2.3, { cam: true });
  box(0, -4.9, 4.45, 6.1, DECK - 0.3, DECK); box(0, -13.9, 3.9, 3.1, DECK - 0.3, PD, { cam: true }); box(2.6, castle + 1.6, 0.85, 1.7, DECK, PD, { y1b: DECK + 0.1 });
  for (const side of [-1, 1]) { if (side > 0) box(4.45, -4.9, 0.15, 6, DECK, RAIL); else { box(-4.45, -9.6, 0.15, 1.1, DECK, RAIL); box(-4.45, -2, 0.15, 3.1, DECK, RAIL); } box(side * 3.75, -14, 0.15, 2.9, PD, PD + 0.8); }
  // gangway: a fallen yard lashed with planks, up the landward side
  { const a = [-6.6, 3.6, -0.15], b = [-5.7, -5.4, DECK], len = Math.hypot(b[0] - a[0], b[1] - a[1]), yaw = Math.atan2(b[0] - a[0], b[1] - a[1]), n = 17; for (let i = 0; i < n; i++) { const t = (i + 0.5) / n; f.box(i % 3 ? 0x9c8a72 : 0x86745f, 1.9 + (r() - 0.5) * 0.3, 0.12, 0.5, lerp(a[0], b[0], t), lerp(a[2], b[2], t) - 0.05, lerp(a[1], b[1], t), Math.atan2(b[2] - a[2], len), yaw, (r() - 0.5) * 0.03, { ink: i % 2 === 0 }); } for (const k of [-0.8, 0.8]) f.beam(WOOD, a[0] + k, a[2] - 0.2, a[1], b[0] + k, b[2] - 0.2, b[1], 0.26, { round: true });
    box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0.98, len / 2, -3, a[2], { ry: yaw, y1b: b[2] }); f.box(0x9c8a72, 2.2, 0.16, 2.6, -5.7, DECK - 0.08, -6.6); for (const [k, q] of [[-6.6, -5.6], [-6.6, -7.7]]) f.cyl(DARKWOOD, 0.16, DECK + 1.6, k, DECK / 2, q, 0, 0, 0, { n: 6 }); box(-5.6, -6.6, 1.25, 1.35, DECK - 0.4, DECK); }
  // cargo: the ship was carrying bells
  for (const [bx, bz, sc, tilt] of [[-2, -3.4, 1.5, 0.12], [2.1, -5.4, 1.15, -0.2], [2.3, -1.4, 0.8, 1.3], [-2.4, -8.6, 0.9, 0.1]]) { f.add(geo.bell(), r() < 0.5 ? 0x7fa08a : 0xb98a3c, bx, FL - 0.04 + (tilt > 1 ? 0.35 : 0), bz, tilt, r() * 6, 0, sc, sc * 1.05, sc); const [x, z] = w(bx, bz); phys.cyl({ x, z, r: sc * 0.5, y0: y, y1: y + FL + sc * (tilt > 1 ? 0.7 : 1), surface: 'wood' }); }
  crate(f, 2.4, FL, -8.4, 0.95, 0.2); crate(f, 2.5, FL, -9.6, 0.8, -0.3); crate(f, 2.4, FL + 0.95, -8.5, 0.6, 0.6); barrel(f, -2.5, FL, -10.6); barrel(f, -1.8, FL, -11.2, 0.9); barrel(f, 2.4, FL, -11.6); coil(f, 1.2, FL, -13.8, 0.45); buoy(f, -2.9, 2.6, -6.2); { const [x, z] = w(2.45, -9); phys.box({ x, z, hx: 0.5, hz: 1.2, ry, y0: y, y1: y + FL + 0.95, surface: 'wood' }); const [x2, z2] = w(-2.2, -10.9); phys.cyl({ x: x2, z: z2, r: 0.75, y0: y, y1: y + FL + 0.9, surface: 'wood' }); }
  hangLamp(kit, f, 0.4, 3.05, -6.2); for (const [x, y0, z] of [[0.4, 3.48, -6.2], [-2.9, 2.84, -6.2]]) kit.lines.seg(f.point(x, y0, z), f.point(x, DECK - 0.17, z), 0x2a2420); { const p = f.point(0.4, 3.05, -6.2); kit.lamps.push(p); kit.halos.push({ p, c: 0xffb45a, s: 1.9 }); f.on(glow).box(0xffd080, 0.22, 0.28, 0.22, 0.4, 3.05, -6.2, 0, 0, 0, { ink: false }); }
  kit.shaft = { p: f.point(0, 2.4, -12.4), s: 2.3, h: 4.6 };
  for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.283 + r(), q = 1.1 + r() * 1.5; f.on(glow).add(geo.octa(), i % 3 ? 0x7ff0dc : 0xc8fff4, Math.cos(a) * q, FL + 0.12, -12.8 + Math.sin(a) * q * 0.8, r(), r(), r(), 0.09, 0.26, 0.09, { ink: false, ao: 0 }); }
  const spot = (lx, ly, lz, face) => { const v = f.point(lx, ly, lz); v.ry = ry + face; return v; };
  kit.spots.cloak = spot(0, FL, -13, 0); kit.spots.castle = spot(-1.6, PD, -14.6, 0.5);

  // masts, torn sails, rigging
  const lean = 0.055, H = 17.5, mz = -6.2, mx = (h) => -Math.sin(lean) * h * -1; f.cyl(WOOD, 0.38, H - DECK, mx((H + DECK) / 2), (H + DECK) / 2, mz, 0, 0, -lean, { n: 8, taper: 0.6 }); f.box(DARKWOOD, 1.2, 0.3, 1.2, mx(DECK), DECK + 0.12, mz); const NY = 14.2, nx = mx(NY); f.cyl(DARKWOOD, 1.35, 0.22, nx, NY - 0.11, mz, 0, 0, -lean, { n: 10 }); f.add(geo.ring(10, 0.05), DARKWOOD, nx + 0.03, NY + 0.75, mz, Math.PI / 2, 0, 0, 1.3, 1.3, 1.3); for (let i = 0; i < 10; i++) { const a = (i / 10) * 6.283; f.box(DARKWOOD, 0.09, 0.8, 0.09, nx + Math.cos(a) * 1.28, NY + 0.36, mz + Math.sin(a) * 1.28, 0, 0, 0, { ink: false }); }
  { const [x, z] = w(nx, mz), [x0, z0] = w(mx(6), mz); phys.cyl({ x, z, r: 1.4, y0: y + NY - 0.3, y1: y + NY, surface: 'wood' }); phys.cyl({ x: x0, z: z0, r: 0.45, y0: y + DECK - 0.2, y1: y + NY - 0.3, surface: 'wood' }); kit.spots.nest = new THREE.Vector3(x + 0.75, y + NY, z); }
  f.beam(WOOD, -4.6, 11.4, mz + 0.45, 5.6, 12.2, mz + 0.45, 0.24, { round: true }); f.on(cloth).add(sail(8.6, 6, 3, 0xb5553c), 0, mx(12), 11.7, mz + 0.62, 0, 0, 0.08, 1, 1, 1, { sway: (x, yy) => Math.min(0.5, -yy * 0.09), ao: 0 });
  f.box(0x2c6a74, 0.05, 0.9, 2, mx(H) + 0.1, H - 0.7, mz + 1.1, 0, 0, 0, { ink: false }); f.beam(WOOD, 0, PD - 2, -13.8, 0.6, 12.6, -14.6, 0.44, { round: true }); f.beam(WOOD, -2.6, 9.4, -14.2, 3, 10, -14.3, 0.18, { round: true }); f.on(cloth).add(sail(4.6, 3.2, 8, 0x2c6a74), 0, 0.3, 9.6, -14, 0, 0, 0.1, 1, 1, 1, { sway: (x, yy) => Math.min(0.4, -yy * 0.12), ao: 0 });
  const top = f.point(mx(16), 16, mz); for (const k of [-1, 1]) { for (const q of [-9.4, -8.2, -3.8, -2.6]) kit.lines.seg(top, f.point(k * 4.5, RAIL, q), 0x2a2420); for (let i = 1; i < 6; i++) kit.lines.seg(f.point(k * lerp(4.5, 0.6, i / 7), lerp(RAIL, 16, i / 7), lerp(-9.4, mz, i / 7)), f.point(k * lerp(4.5, 0.6, i / 7), lerp(RAIL, 16, i / 7), lerp(-2.6, mz, i / 7)), 0x2a2420); } kit.lines.rope(top, f.point(0.6, 12.4, -14.6), 0.8, 8, 0x2a2420); kit.lines.rope(top, f.point(1, 0.3, 9), 1.8, 14, 0x2a2420);

  // the gap: bare ribs and a trail of planks
  for (const [z, hgt, off] of [[3.4, 0.95, 0.1], [5.3, 0.7, -0.15], [7.2, 0.85, 0.2], [9, 0.55, 0]]) for (const side of [-1, 1]) { const st = (z - S0) / L, n = Math.max(2, Math.round(6 * hgt * (side > 0 ? 1 : 0.7))); let p = null; for (let k = 0; k <= n; k++) { const yy = lerp(-0.6, DECK + 0.5, k / 6), q = [side * (halfAt(st, yy) - 0.1) + off, yy, z]; if (p) f.beam(0x55433a, ...p, ...q, 0.3 - k * 0.018); p = q; } const [x, zz] = w(side * halfAt(st, 0.4) + off, z); phys.cyl({ x, z: zz, r: 0.3, y0: y - 1, y1: y + n * 0.8, surface: 'wood' }); }
  for (let i = 0; i < 13; i++) { const lx = (r() - 0.5) * 11, lz = 2.5 + r() * 9; if (Math.abs(lx) < 1.2 && lz < 5) continue; const [x, z] = w(lx, lz); solid.frame(x, kit.y(x, z) + 0.04, z, r() * 6, (r() - 0.5) * 0.1).box(r() < 0.5 ? GREYWOOD : WOOD, 0.34, 0.1, 1.4 + r() * 1.6, 0, 0, 0); }

  // bow half, rolled on her side, figurehead to the west
  { const [bx, bz] = w(1.2, 17.2), by = kit.y(bx, bz), g = solid.frame(bx, by + 0.7, bz, ry - 0.22, -0.1, 0.5).sub(0, 0, -(S0 + 0.8 * L)); g.add(hull(0.63, 1, { raggedA: 0.09, holes: 0.05, seed: 12 }), 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, { ao: 0.15 });
    for (let i = 0; i < 9; i++) { const st = 0.66 + i * 0.032, hw = halfAt(st, DECK) - 0.1; if (r() < 0.8) g.box(GREYWOOD, hw * 2, 0.14, 0.95, 0, DECK - 0.1, S0 + st * L, 0, 0, 0, { ink: i % 2 === 0 }); } for (let i = 0; i < 5; i++) { const st = 0.67 + i * 0.055; for (const side of [-1, 1]) for (let k = 0; k < 4; k++) { const y0 = lerp(keel(st) + 0.4, DECK, k / 4), y1 = lerp(keel(st) + 0.4, DECK, (k + 1) / 4); g.beam(0x6a5240, side * (halfAt(st, y0) - 0.3), y0, S0 + st * L, side * (halfAt(st, y1) - 0.3), y1, S0 + st * L, 0.2, { ink: false }); } }
    const tip = S0 + L; g.beam(WOOD, 0, 6.2, tip - 3, 0, 9.4, tip + 5, 0.4, { round: true }); g.beam(DARKWOOD, 0, 2.6, tip - 0.6, 0, 7.6, tip + 0.1, 0.42);
    const q = g.sub(0, 5.9, tip + 0.55, 0, 0.3); q.cone(0xd8a03c, 0.62, 1.9, 0, -0.6, 0, 0, 0, 0, { n: 9 }); q.ball(0xd8a03c, 0.34, 0.5, 0.28, 0, 0.35, 0); q.ball(0xe9b85c, 0.27, 0.32, 0.27, 0, 1.02, 0.05); q.ball(0xb5553c, 0.36, 0.42, 0.34, 0, 1.12, -0.12); for (const k of [-1, 1]) q.beam(0xd8a03c, k * 0.3, 0.55, 0, k * 0.12, 0.3, 0.62, 0.14); q.ball(0xffd98a, 0.17, 0.17, 0.1, 0, 0.4, 0.71); for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.283; q.ball(0xfff6e4, 0.17, 0.08, 0.05, Math.cos(a) * 0.3, 0.4 + Math.sin(a) * 0.3, 0.7, { d: 0 }); }
    for (let i = 0; i < 9; i++) g.ball(0x6d8a78, 0.2 + r() * 0.25, 0.16, 0.2, -halfAt(0.8, 0.5) * (0.9 + r() * 0.1), r() * 2.4 - 0.2, S0 + (0.68 + r() * 0.2) * L, { d: 0 }); // barnacle patches
    const F = (lx, lz, hx, hz, a, h, y0) => { const yw = ry - 0.22, cc = Math.cos(yw), ss = Math.sin(yw); phys.box({ x: bx + lx * cc + lz * ss, z: bz - lx * ss + lz * cc, hx, hz, ry: yw + a, y0: by + (y0 ?? -2), y1: by + h, cam: true, ghost: y0 !== undefined, surface: 'wood' }); }; F(-4.8, -0.6, 0.7, 5, 0.1, 7, 0.9); /* the bow's overhang, for the camera only */ F(-4, -1, 0.7, 4.4, 0.16, 4.2); F(1.6, 0.2, 0.8, 3.8, -0.2, 3.2); F(-1.2, 4.6, 2, 1.6, 0, 5.5); }
  kit.inHold = (p) => { const dx = p.x - X, dz = p.z - Z, lx = dx * c - dz * s, lz = dx * s + dz * c; return Math.abs(lx) < 3.9 && lz > -16 && lz < 0.5 && p.y < y + DECK - 0.5; };
}
