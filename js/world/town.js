// Lowbell: crooked cottages, square, harbour front, jetty, bell-yard and the town gate.
import { note } from '../core/doors.js';
import * as THREE from 'three';
import { toon, addOutline, mergeColored, xf } from '../core/toon.js';
import { geo, rng, lerp, patch, thin, fadingInk, LIMEWASH, COURSED, FLAGS } from './util.js';
import { HOUSES, STALLS, JETTY, GATE, SQUARE, BELLYARD } from './layout.js';
import { SLATES, WOOD, DARKWOOD, GREYWOOD, STONE, STONE2, BRASS, IRON, lie, barrel, crate, coil, buoy, pot, lobsterpot, lamp, hangLamp, fence, tree, bush, boat, rock, ivy } from './kitbash.js';

function windowAt(kit, f, x, y, z, ry, w, h, trim, shutter, box) {
  const g = f.sub(x, y, z, ry); g.on(kit.pane).box(0xffffff, w, h, 0.05, 0, 0, 0.03);
  for (const k of [-1, 1]) { g.box(trim, w + 0.24, 0.11, 0.14, 0, k * (h / 2 + 0.03), 0.05); g.box(trim, 0.11, h, 0.12, k * (w / 2 + 0.03), 0, 0.05, 0, 0, 0, { ink: false }); if (shutter) g.box(shutter, w * 0.46, h + 0.06, 0.07, k * (w * 0.75 + 0.12), 0, 0.05, 0, 0, k * 0.03); }
  g.box(trim, 0.05, h, 0.09, 0, 0, 0.04, 0, 0, 0, { ink: false }); g.box(trim, w, 0.05, 0.09, 0, h * 0.08, 0.04, 0, 0, 0, { ink: false });
  if (box) { g.box(WOOD, w + 0.2, 0.2, 0.26, 0, -h / 2 - 0.16, 0.18); for (let i = 0; i < 5; i++) g.add(geo.octa(), i % 2 ? 0xf29ab4 : 0xd9688a, (i / 4 - 0.5) * w, -h / 2 + 0.02 + (i % 2) * 0.06, 0.2, 0, i, 0, 0.12, 0.13, 0.12, { ink: false }); g.box(0x5f8a3e, w + 0.1, 0.12, 0.2, 0, -h / 2 - 0.04, 0.19, 0, 0, 0, { ink: false }); }
}

export function cottage(kit, H, n) {
  const r = rng(n * 77 + 9), y = kit.y(H.x, H.z), { w, d, h } = H, rh = d * 0.56 + r() * 0.35, f = kit.solid.frame(H.x, y, H.z, H.ry, 0, (r() - 0.5) * 0.05), dig = Math.max(0, ...[-1, 1].flatMap((a) => [-1, 1].map((b) => -0.5 - lie(kit, f, a * (w / 2 + 0.2), b * (d / 2 + 0.2))))); // how much deeper the footing goes where the ground falls away
  f.box(STONE2, w + 0.28, 1.5 + dig, d + 0.28, 0, -0.25 - dig / 2, 0, 0, 0, 0, { paint: COURSED }); for (let i = 0; i < 7; i++) { r(); r(); }
  const over = H.two ? 0.32 : 0, mid = H.two ? h * 0.52 : h;
  f.box(H.wall, w, mid + 0.02, d, 0, mid / 2, 0, 0, 0, 0, { ao: 0.22, paint: LIMEWASH, ink: false }); // the posts carry the line: a wall's own would draw one across the gable
  if (H.two) { f.box(H.wall, w + over * 2, h - mid, d + over * 2, 0, (h + mid) / 2, 0, 0, 0, 0, { ao: 0.12, paint: LIMEWASH, ink: false }); for (let i = 0; i <= 5; i++) f.box(H.trim, 0.2, 0.24, d + over * 2 + 0.16, lerp(-w / 2, w / 2, i / 5), mid - 0.06, 0); }
  const hw = w / 2 + over, hd = d / 2 + over;
  for (const a of [-1, 1]) for (const b of [-1, 1]) f.box(H.trim, 0.22, h - (H.two ? mid : 0), 0.22, a * hw, (h + (H.two ? mid : 0)) / 2, b * hd);
  for (const b of [-1, 1]) { f.box(H.trim, w + over * 2, 0.2, 0.12, 0, h - 0.06, b * hd, 0, 0, 0, { ink: false }); if (H.two) for (const a of [-1, 1]) b < 0 ? f.beam(H.trim, a * 0.3 * w - 0.5, mid + 0.1, b * (hd + 0.02), a * 0.3 * w + 0.5, h - 0.15, b * (hd + 0.02), 0.12, { ink: false }) : f.beam(H.trim, a * (hw - 0.05), mid + 0.75, hd + 0.02, a * (hw - 0.6), h - 0.12, hd + 0.02, 0.12, { ink: false }); } // clear of the windows in front
  // gables and sagging slate roof
  f.add(geo.wedge(), H.wall, 0, h, 0, 0, Math.PI / 2, 0, hd * 2, rh, hw * 2, { ao: 0.05, paint: LIMEWASH, ink: false });
  const eave = hd + 0.6, drop = 0.3, sl = Math.atan2(rh + drop, eave), len = Math.hypot(rh + drop, eave), N = 5;
  for (const s of [-1, 1]) for (let i = 0; i < N; i++) {
    const t = (i + 0.5) / N, cy = h + rh + 0.1 - (rh + drop) * t + (i === N - 1 ? 0.05 : 0) - Math.sin(t * Math.PI) * 0.1, cz = s * eave * t, hv = Math.floor(w / 1.5), off = r() * 0.5;
    f.box(SLATES[(i + n) % 4], hw * 2 + 0.95 + (r() - 0.5) * 0.22, 0.13, (len / N) * 1.22, 0, cy, cz, s * (sl - 0.07), 0, (r() - 0.5) * 0.02);
    for (let k = 0; k < hv; k++) if (r() < 0.6) f.box(SLATES[Math.floor(r() * 4)], 0.55 + r() * 0.35, 0.1, len / N, (k - hv / 2 + 0.5) * 1.35 + off, cy + 0.07, cz, s * (sl - 0.05), 0, 0, { ink: false });
  }
  for (let i = 0; i < 4; i++) f.box(SLATES[1], (hw * 2 + 1) / 4 + 0.08, 0.24, 0.42, (i - 1.5) * ((hw * 2 + 1) / 4), h + rh + 0.14 - Math.sin(((i + 0.5) / 4) * Math.PI) * 0.12, 0, 0, 0, (i - 1.5) * 0.03);
  for (const a of [-1, 1]) for (const s of [-1, 1]) f.beam(H.trim, a * (hw + 0.36), h - drop + 0.02, s * eave, a * (hw + 0.36), h + rh + 0.06, 0, 0.16);
  // chimney
  if (!H.shed) { const cx = (n % 2 ? 1 : -1) * (hw - 0.8), cz = 0.5; f.box(STONE2, 0.95, rh + 1.5, 0.85, cx, h + (rh + 1.5) / 2 - 0.1, cz, 0, 0, 0.03, { paint: COURSED }); f.box(STONE2, 1.15, 0.2, 1.05, cx, h + rh + 1.38, cz); for (const k of [-0.2, 0.22]) f.cyl(0xb5654a, 0.17, 0.5, cx + k, h + rh + 1.65, cz, 0, 0, 0, { taper: 0.8, n: 7 }); kit.smoke.push(f.point(cx, h + rh + 1.9, cz)); }
  // front
  const dx = H.shed ? 0 : (n % 3 - 1) * w * 0.2, fz = d / 2;
  if (H.shed) { f.box(DARKWOOD, 3.1, 2.7, 0.1, 0, 1.4, fz + 0.02); for (const k of [-1, 1]) f.sub(k * 1.62, 1.4, fz + 0.1, k * 1.9).box(H.door, 1.6, 2.7, 0.12, -k * 0.8, 0, 0); }
  else {
    note(f, dx, 0.1, fz, { w: 1.08, h: 2.05, c: H.door, front: 0.27 }); f.box(H.trim, 1.4, 2.34, 0.16, dx, 1.24, fz + 0.03); f.box(H.door, 1.08, 2.05, 0.12, dx, 1.12, fz + 0.1); for (const k of [-0.27, 0.27]) f.box(H.trim, 0.04, 1.9, 0.02, dx + k, 1.12, fz + 0.17, 0, 0, 0, { ink: false }); f.ball(BRASS, 0.07, 0.07, 0.07, dx + 0.38, 1.1, fz + 0.2, { d: 0 }); f.box(STONE2, 1.8, 0.22, 0.9, dx, 0.02, fz + 0.5);
    f.box(SLATES[2], 1.9, 0.12, 1, dx, 2.62, fz + 0.5, 0.35); for (const k of [-0.7, 0.7]) f.beam(H.trim, dx + k, 2.1, fz + 0.06, dx + k, 2.52, fz + 0.72, 0.09); hangLamp(kit, f, dx + 0.98, 2.15, fz + 0.4);
  }
  const W = (x, yy, z, ry, sh, bx) => windowAt(kit, f, x, yy, z, ry, 0.95, 1, H.trim, sh ? H.door : 0, bx);
  if (!H.shed) for (const x of [-w * 0.32, w * 0.32]) if (Math.abs(x - dx) > 1.6) W(x, 1.62, fz, 0, true, true);
  if (H.two) for (const x of [-w * 0.3, 0, w * 0.3]) W(x, mid + (h - mid) * 0.52, hd, 0, x !== 0, x === 0);
  for (const s of [-1, 1]) { W(s * (H.two ? w / 2 : hw), 1.65, s * d * 0.14, s * Math.PI / 2, false, false); const a = f.sub(s * (hw + 0.01), h + rh * 0.42, 0, s * Math.PI / 2); a.on(kit.pane).cyl(0xffffff, 0.34, 0.05, 0, 0, 0.02, Math.PI / 2, 0, 0, { n: 10 }); a.add(geo.ring(10, 0.16), H.trim, 0, 0, 0.04, 0, 0, 0, 0.38, 0.38, 0.5); a.box(H.trim, 0.05, 0.7, 0.04, 0, 0, 0.06, 0, 0, 0, { ink: false }); }
  W(0, 1.7, -d / 2, Math.PI, false, false);
  // clutter by the wall, each thing on the ground where it stands
  const on = (x, z) => lie(kit, f, x, z);
  if (r() < 0.8) barrel(f, hw - 0.4, on(hw - 0.4, fz + 0.62), fz + 0.62, 0.9); pot(f, dx - 1.15, on(dx - 1.15, fz + 0.55), fz + 0.55, 0.26, n % 2 ? 0xd9688a : 0xf4c93a); if (n % 2) { crate(f, -hw + 0.4, on(-hw + 0.4, fz + 0.7), fz + 0.7, 0.7, 0.3); buoy(f, -hw + 0.35, 1.6, fz + 0.19, n % 4 === 1 ? 0xc8402f : 0xd8a03c); buoy(f, -hw + 0.7, 1.3, fz + 0.16, 0x2c6a74, 0.2); } else for (let i = 0; i < 3; i++) lobsterpot(f, -hw - 0.75, on(-hw - 0.75, -0.4) + i * 0.5, -0.4 + (i % 2) * 0.1, Math.PI / 2 + i * 0.1);
  kit.phys.box({ x: H.x, z: H.z, hx: hw + 0.08, hz: hd + 0.08, ry: H.ry, y0: y - 2, y1: y + h, roof: rh, cam: true }); kit.phys.box({ x: H.x, z: H.z, hx: hw + 0.5, hz: eave, ry: H.ry, y0: y + h - drop - 0.2, y1: y + h - drop + 0.1, roof: rh + drop, ghost: true }); // the eaves, for the camera only
  return { f, y, rh, dx };
}

function stall(kit, x, z, ry, c1, c2, goods) {
  const y = kit.y(x, z), f = kit.solid.frame(x, y, z, ry); for (const a of [-1.35, 1.35]) { f.box(WOOD, 0.12, 2.35, 0.12, a, 1.17, 0.8); f.box(WOOD, 0.12, 2.85, 0.12, a, 1.4, -0.8); }
  f.box(0x9a7a54, 2.7, 0.12, 1, 0, 0.98, 0.35); f.box(WOOD, 2.6, 0.95, 0.08, 0, 0.5, 0.8); const cl = f.on(kit.cloth);
  for (let i = 0; i < 8; i++) { const k = -1.4 + i * 0.4; cl.box(i % 2 ? c1 : c2, 0.4, 0.05, 2.1, k, 2.62, 0.1, 0.26, 0, 0, { sway: (px, py, pz) => (pz > 0.3 ? 0.03 : 0.0) }); cl.box(i % 2 ? c1 : c2, 0.4, 0.3, 0.04, k, 2.2, 1.13, 0, 0, 0, { sway: (px, py) => (py < 0 ? 0.07 : 0.02) }); }
  goods(f); kit.phys.box({ x, z, hx: 1.45, hz: 0.95, ry, y0: y - 1, y1: y + 2.4, cam: false, surface: 'wood' });
}

function bunting(kit, a, b, n) {
  kit.lines.rope(a, b, 0.55, 14, 0x4a3c2c); const cols = [0xc8402f, 0xf1eadb, 0x2c6a74, 0xd8a03c, 0xd9688a], ry = Math.atan2(b.x - a.x, b.z - a.z) - Math.PI / 2, p = new THREE.Vector3(), f = kit.cloth.frame(0, 0, 0);
  for (let i = 0; i < n; i++) { const t = (i + 0.5) / n; p.lerpVectors(a, b, t); p.y -= 0.55 * 4 * t * (1 - t); f.add(geo.wedge(), cols[i % 5], p.x, p.y, p.z, Math.PI, ry, 0, 0.42, 0.5, 0.02, { ink: false, sway: (x, y) => y * 0.16 }); }
}

export function buildTown(kit) {
  const { phys, solid, cloth, glow } = kit, r = rng(42), v = kit.v; kit.bells = [];
  HOUSES.forEach((H, n) => cottage(kit, H, n));
  { const H = HOUSES[0], f = solid.frame(H.x, kit.y(H.x, H.z), H.z, H.ry); f.beam(IRON, 3.4, 3.55, 3.7, 3.4, 3.55, 5.2, 0.08); for (const k of [4.25, 4.95]) f.box(IRON, 0.05, 0.2, 0.05, 3.4, 3.45, k, 0, 0, 0, { ink: false }); f.box(0x33434a, 0.1, 1, 1, 3.4, 2.9, 4.6); f.add(geo.bell(), BRASS, 3.4, 2.58, 4.6, 0, 0, 0, 0.32, 0.6, 0.6, { ink: false }); } // the inn sign: a bell

  // square: waymarker on a stepped plinth
  { const { x, z } = SQUARE, y = kit.y(x, z), f = solid.frame(x, y, z); f.cyl(STONE2, 1.9, 0.3, 0, 0.12, 0, 0, 0, 0, { n: 10 }); f.cyl(STONE, 1.35, 0.35, 0, 0.42, 0, 0, 0, 0, { n: 10 }); f.cyl(DARKWOOD, 0.14, 5.4, 0, 3.2, 0, 0, 0, 0.02, { n: 6 });
    for (const [h, a, c] of [[5.0, 1.55, 0xf1eadb], [4.55, 2.7, 0x9fc1bd], [4.12, -2.6, 0xe6b9a6]]) /* boards hang above the camera's height, never across it */ { const g = f.sub(0, h, 0, a - Math.PI / 2); g.box(c, 1.5, 0.34, 0.08, 0.75, 0, 0.1, 0, 0, 0.04); g.add(geo.wedge(), c, 1.5, 0.03, 0.1, 0, 0, -Math.PI / 2 + 0.04, 0.34, 0.26, 0.08); for (let i = 0; i < 4; i++) g.box(0x4a3a30, 0.18, 0.05, 0.02, 0.3 + i * 0.28, 0.01, 0.15, 0, 0, 0, { ink: false }); }
    f.beam(DARKWOOD, 0, 5.75, 0, 0.8, 5.75, 0, 0.1); kit.bells.push([f.point(0.7, 5.7, 0), 0.34]); phys.cyl({ x, z, r: 1.9, y0: y - 1, y1: y + 0.27 }); phys.cyl({ x, z, r: 1.35, y0: y - 1, y1: y + 0.6 }); phys.cyl({ x, z, r: 0.2, y0: y, y1: y + 4.5 }); }
  bunting(kit, v(-91, 9.7, 5.2), v(-86, 9.6, 16), 11); bunting(kit, v(-86, 9.6, 16), v(-73.6, 9.4, 22.6), 13); bunting(kit, v(-86, 9.6, 16), v(-96.6, 9.2, 21.8), 11); bunting(kit, v(-86, 9.6, 16), v(-72, 9.4, 5.4), 13);

  // harbour front
  stall(kit, ...STALLS[0], 0xc8402f, 0xf4ecd8, (f) => { for (let i = 0; i < 5; i++) f.ball(i % 2 ? 0x9fb8c4 : 0x7c9aa8, 0.32, 0.09, 0.12, -0.9 + i * 0.45, 1.12, 0.35 + (i % 2) * 0.2, { d: 1, ry: 0.4 }); crate(f, 1.8, 0, 0.3, 0.75, 0.2); barrel(f, -1.85, 0, 0.2); });
  stall(kit, ...STALLS[1], 0x2c6a74, 0xf4ecd8, (f) => { for (let i = 0; i < 6; i++) f.ball([0x7ff0dc, 0x2f8fc4, 0xd8a03c][i % 3], 0.17, 0.17, 0.17, -0.95 + i * 0.38, 1.2, 0.4 - (i % 2) * 0.25); for (let i = 0; i < 3; i++) buoy(f, -0.8 + i * 0.8, 1.87, 1.02, [0x7ff0dc, 0xc8402f, 0x2f8fc4][i], 0.17); });
  stall(kit, ...STALLS[2], 0xd8a03c, 0x7d3f4a, (f) => { for (let i = 0; i < 7; i++) f.ball([0xc8402f, 0x7bab3a, 0xe8902c][i % 3], 0.16, 0.15, 0.16, -1 + i * 0.33, 1.15, 0.35 + ((i * 7) % 3) * 0.13, { d: 1 }); crate(f, -1.9, 0, 0.5, 0.7, 0.5); });
  for (let x = -110; x <= -65; x += 2.35) { if (Math.abs(x - JETTY.x) < 1.3) continue; const z = 44.4 + Math.sin(x * 0.7) * 0.15; const f = solid.frame(x, 0, z, (r() - 0.5) * 0.06); r(); f.box(0xa6a697, 2.36, 3.6, 1.7, 0, 0.25 + r() * 0.05, 0, 0, 0, 0, { paint: COURSED }); if (r() < 0.32) { f.cyl(IRON, 0.17, 0.55, 0, 2.3, 0.35, 0, 0, 0, { n: 7 }); f.cyl(IRON, 0.25, 0.12, 0, 2.55, 0.35, 0, 0, 0, { n: 7 }); } }
  // the ground stops short of the quay wall: flagstones bridge the gap, and whatever stands along the quay stands on them
  const quay = { ...kit, y: (x, z) => (z > 41.7 && z < 43.7 && x > -111.2 && x < -63.8 ? Math.max(2.03, kit.y(x, z)) : kit.y(x, z)) }; kit.quay = quay;
  for (let x = -110; x <= -65; x += 1.6) { if (Math.abs(x - JETTY.x) < 2.42) continue; solid.frame(x, 0, 42.7).box(Math.round(x / 1.6) % 2 ? 0x9d9e92 : 0xa9a898, 1.58, 2.6, 1.95, 0, 0.73, 0, 0, 0, 0, { paint: FLAGS, ink: false }); }
  for (const [a, b] of [[-111.2, JETTY.x - 1.5], [JETTY.x + 1.5, -63.8]]) phys.box({ x: (a + b) / 2, z: 42.7, hx: (b - a) / 2, hz: 1, y0: -3, y1: 2.03 });
  for (const [a, b] of [[-111.2, JETTY.x - 1.5], [JETTY.x + 1.5, -63.8]]) phys.box({ x: (a + b) / 2, z: 44.4, hx: (b - a) / 2, hz: 0.85, y0: -8, y1: 2.07 });
  for (const [x, z, k] of [[-108, 42.4, 0], [-101.5, 42.6, 1], [-95.3, 42.2, 2], [-73.5, 42.3, 1], [-69.5, 41.6, 0], [-86, 36, 2]]) { const f = solid.frame(x, quay.y(x, z), z, r() * 3), on = (a, b) => lie(quay, f, a, b); if (k === 0) { barrel(f, 0, 0, 0); barrel(f, 0.75, on(0.75, 0.1), 0.1, 0.9); crate(f, 0.3, on(0.3, 0.9), 0.9); } else if (k === 1) { lobsterpot(f, 0, 0, 0); lobsterpot(f, 0.1, on(0.1, 0.62), 0.62, 0.1); lobsterpot(f, 0.05, 0.5 + Math.max(0, on(0.1, 0.62)), 0.3, 0.2); coil(f, 1.05, on(1.05, 0.2), 0.2); } else { crate(f, 0, 0, 0, 0.9); crate(f, 0.95, on(0.95, 0.1), 0.1, 0.7, 0.4); crate(f, 0.2, 0.9, 0.05, 0.6, 0.7); buoy(f, 1, 0.94 + on(0.95, 0.1), 0.1); } phys.cyl({ x: x + 0.2, z: z + 0.2, r: 0.75, y0: 0, y1: quay.y(x, z) + 0.9, surface: 'wood' }); }
  for (const [x, z, ry] of [[-104, 41.6, 0.15], [-66.5, 34.5, 1.2]]) { const y = kit.y(x, z), f = solid.frame(x, y, z, ry); for (const k of [-1.7, 1.7]) f.beam(GREYWOOD, k, -0.2, 0, k, 2.3, 0, 0.12); f.beam(GREYWOOD, -1.9, 2.2, 0, 1.9, 2.2, 0, 0.1); const o = f.point(-1.65, 2.15, 0.05), a = f.point(1.65, 2.15, 0.05).sub(o), b = f.point(-1.65, 0.3, 0.35).sub(o); kit.lines.net(o, a, b, 13, 8, 0.22, 0x2f4a48); for (let i = 0; i < 4; i++) buoy(f, -1.3 + i * 0.85, 2 - (i % 2) * 0.2, 0.12, i % 2 ? 0xd8a03c : 0xc8402f, 0.12); phys.box({ x, z, hx: 1.8, hz: 0.12, ry, y0: y - 1, y1: y + 2.2, surface: 'wood' }); }

  // jetty with a wide end
  { const { x, z0, z1, hw, y } = JETTY, f = solid.frame(x, y, (z0 + z1) / 2), h = (z1 - z0) / 2; for (let z = -h; z < h; z += 0.62) f.box(r() < 0.5 ? GREYWOOD : 0x9c8d7a, hw * 2 + (r() - 0.5) * 0.3, 0.12, 0.56, (r() - 0.5) * 0.08, -0.06, z + 0.3, 0, (r() - 0.5) * 0.04, 0, { ink: r() < 0.6 });
    for (let k = -4; k < 4.01; k += 0.62) f.box(r() < 0.5 ? GREYWOOD : 0x9c8d7a, 0.56, 0.12, 5, k, -0.05, h - 2.4, 0, (r() - 0.5) * 0.03, 0, { ink: r() < 0.6 }); for (const k of [-1.2, 1.2]) f.box(DARKWOOD, 0.2, 0.22, h * 2, k, -0.24, 0);
    let pl = null, pr = null; for (let z = -h + 2; z <= h - 4; z += 4) { for (const s of [-1, 1]) { f.cyl(DARKWOOD, 0.17, 5.6, s * hw, -2, z, 0, 0, (r() - 0.5) * 0.05, { n: 6 }); const t = f.point(s * hw, 0.72, z); if (s < 0) { if (pl) kit.lines.rope(pl, t, 0.25, 7); pl = t; } else { if (pr) kit.lines.rope(pr, t, 0.25, 7); pr = t; } } }
    for (const a of [-4, 4]) for (const b of [h - 4.6, h - 0.2]) f.cyl(DARKWOOD, 0.2, 9, a, -3.3, b, 0, 0, 0, { n: 6 }); barrel(f, 3.3, 0, h - 0.9); crate(f, 2.6, 0, h - 0.9, 0.7, 0.3); coil(f, -3.2, 0, h - 1); lobsterpot(f, -3.2, 0, h - 3.6); lobsterpot(f, -3.1, 0.5, h - 3.5, 0.3);
    phys.box({ x, z: (z0 + z1) / 2, hx: hw + 0.1, hz: h, y0: y - 0.3, y1: y, surface: 'wood' }); phys.box({ x, z: z1 - 2.4, hx: 4.3, hz: 2.5, y0: y - 0.3, y1: y, surface: 'wood' }); phys.cyl({ x: x + 3, z: z1 - 0.9, r: 0.7, y0: y, y1: y + 0.9, surface: 'wood' }); lamp(kit, x - 3.6, z1 - 0.6, 0, 2.6, y); lamp(kit, x + 1.34, z0 + 8, Math.PI, 2.4, y - 0.03); }

  // town wall and gate
  const gx = GATE.x, wall = (ax, az, bx, bz, h = 3.7) => { const L = Math.hypot(bx - ax, bz - az), n = Math.round(L / 2.6), ry = Math.atan2(bx - ax, bz - az); for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, x = lerp(ax, bx, t), z = lerp(az, bz, t), y = kit.y(x, z), f = solid.frame(x, y, z, ry + (r() - 0.5) * 0.05); r(); f.box(0xa09f92, 1.15, h + 2, L / n + 0.06, 0, h / 2 - 1, 0, 0, 0, 0, { ao: 0.12, paint: COURSED }); f.box(0xb4b2a2, 1.45, 0.32, L / n + 0.1, 0, h + 0.1, 0, 0, 0, (r() - 0.5) * 0.04, { paint: COURSED }); for (let k = 0; k < 9; k++) r(); if (r() < 0.5) { const s = r() < 0.5 ? -1 : 1; r(); ivy(f, s * 0.6, h + 0.12, (r() - 0.5) * 1.2, 0.9 + (i % 3) * 0.2, i); } phys.box({ x, z, hx: 0.68, hz: L / n / 2 + 0.05, ry, y0: y - 3, y1: y + h + 0.25, cam: true }); } };
  wall(gx - 1.4, -13.5, gx, 10.6); wall(gx, 17.4, gx + 0.4, 46);
  for (let i = 0; i < 9; i++) rock(kit, gx + 0.6 + i * 0.35, 47 + i * 2.1, 3 + r(), 3.4 + Math.max(0, -kit.y(gx, 47 + i * 2.1)) + r() * 0.6, 3 + r(), { v: i % 6, ry: r() * 3, sink: 0.05, c: 0x7c8486, cam: true });
  const gy = kit.y(gx, GATE.z); for (const s of [-1, 1]) { const z = GATE.z + s * 4, f = solid.frame(gx, gy, z); f.cyl(0xa09f92, 1.75, 7.2, 0, 2.6, 0, 0, 0, 0, { n: 12, taper: 0.88, paint: COURSED }); f.cyl(0xb4b2a2, 1.78, 0.35, 0, 6.2, 0, 0, 0, 0, { n: 12 }); f.cone(SLATES[0], 2.15, 2.5, 0, 7.6, 0, 0, 0, 0.04, { n: 12 }); f.ball(BRASS, 0.18, 0.18, 0.18, 0.05, 8.95, 0); for (const k of [-1, 1]) f.on(kit.pane).box(0xffffff, 0.06, 0.8, 0.3, k * 1.62, 4.2, 0); phys.cyl({ x: gx, z, r: 1.75, y0: gy - 3, y1: gy + 8, cam: true }); hangLamp(kit, f, -1.95, 2.7, -s * 0.8, [-1.39, -s * 0.57]); hangLamp(kit, f, 1.95, 2.7, -s * 0.8, [1.39, -s * 0.57]); }
  { const f = solid.frame(gx, gy, GATE.z); f.box(DARKWOOD, 0.9, 0.55, 5.2, 0, 4.75, 0); f.box(SLATES[1], 1.9, 0.16, 5, -0.55, 5.35, 0, 0, 0, 0.5); f.box(SLATES[2], 1.9, 0.16, 5, 0.55, 5.35, 0, 0, 0, -0.5); kit.bells.push([f.point(0, 4.5, 0), 0.75]); f.on(cloth).box(0x2c6a74, 0.04, 1.9, 0.9, -0.95, 3.9, -1.75, 0, 0, 0, { sway: (x, y) => (y < 0 ? 0.1 : 0) }); f.on(cloth).box(0x2c6a74, 0.04, 1.9, 0.9, -0.95, 3.9, 1.75, 0, 0, 0, { sway: (x, y) => (y < 0 ? 0.1 : 0) }); for (const z of [-2.12, -1.38, 1.38, 2.12]) kit.lines.seg(f.point(-0.95, 4.84, z), f.point(-0.95, 5.12, z), 0x2a2420);
    const doors = [], bar = phys.box({ x: gx, z: GATE.z, hx: 0.3, hz: GATE.w / 2, y0: gy - 3, y1: gy + 4.4, cam: true }), mt = toon(0xffffff, { vertexColors: true, rim: 0.5 }), parts = []; for (let i = 0; i < 4; i++) parts.push({ geo: geo.box(), color: i % 2 ? 0x6b4f3a : 0x7a5c42, matrix: xf(0, 1.85, 0.29 + i * 0.58, 0, 0, 0, 0.16, 3.7 + (i % 2) * 0.12, 0.57) }); for (const y of [0.7, 2.9]) parts.push({ geo: geo.box(), color: IRON, matrix: xf(0, y, 1.15, 0, 0, 0, 0.24, 0.16, 2.2) }); parts.push({ geo: geo.ring(10, 0.18), color: BRASS, matrix: xf(-0.16, 1.7, 2, 0, Math.PI / 2, 0, 0.2) });
    const g = mergeColored(parts); for (const s of [1, -1]) { const m = addOutline(new THREE.Mesh(g, mt)); m.position.set(gx, gy, GATE.z - s * 2.36); m.rotation.y = s > 0 ? 0 : Math.PI; m.castShadow = true; m.name = 'gate'; m.userData.s = s; kit.group.add(m); doors.push(m); }
    bar.clear = true; let want = 0, k = 0; kit.gates.town = { set(o) { want = o ? 1 : 0; bar.on = !o; } }; kit.tickers.push((dt, t, dark, p, cam) => { if (k !== want) { k = want > k ? Math.min(1, k + dt * 0.55) : Math.max(0, k - dt * 0.8); const e = k * k * (3 - 2 * k); for (const d of doors) d.rotation.y = (d.userData.s > 0 ? 0 : Math.PI) + d.userData.s * e * 1.75; } for (const d of doors) { d.castShadow = Math.abs(p.x - gx) < 24; d.children[0].visible = Math.abs(cam.position.x - gx) < 40; } }); }

  // bell-yard: frames of hanging bells, a leaning tower, forge and Oda's locker
  { const { x, z } = BELLYARD, y = kit.y(x, z);
    for (const [ox, oz, ry, L, n] of [[-3.6, 3.4, 0.7, 3.6, 3], [4.6, 2.2, -0.9, 3.4, 3], [1.5, -5.6, 0.1, 4.6, 4]]) { const f = solid.frame(x + ox, y, z + oz, ry), H = 2.9; for (const k of [-L / 2, L / 2]) { f.beam(DARKWOOD, k, -0.2, 0.8, k, H, 0, 0.17); f.beam(DARKWOOD, k, -0.2, -0.8, k, H, 0, 0.17); } f.beam(WOOD, -L / 2 - 0.3, H, 0, L / 2 + 0.3, H, 0, 0.2); for (let i = 0; i < n; i++) { const s = [0.42, 0.62, 0.5, 0.34][(i + Math.round(L)) % 4]; kit.bells.push([f.point(lerp(-L / 2 + 0.55, L / 2 - 0.55, i / (n - 1)), H - 0.1, 0), s, ry]); } for (const k of [-L / 2, L / 2]) { const p = f.point(k, 0, 0); phys.cyl({ x: p.x, z: p.z, r: 0.4, y0: y - 1, y1: y + 2.8, surface: 'wood' }); } }
    const tx = -97.2, tz = -17, ty = kit.y(tx, tz), f = solid.frame(tx, ty, tz, 0.35, 0, 0.055); f.box(0xa09f92, 3.9, 6.4, 3.9, 0, 2.2, 0, 0, 0, 0, { ao: 0.12, paint: COURSED }); for (let i = 0; i < 28; i++) r(); f.box(STONE2, 4.3, 0.4, 4.3, 0, 5.5, 0); f.box(0x2c6a74, 1.1, 2.1, 0.12, 0, 1, 1.98); f.box(DARKWOOD, 1.4, 0.2, 0.2, 0, 2.15, 1.98);
    for (const a of [-1, 1]) for (const b of [-1, 1]) f.beam(DARKWOOD, a * 1.75, 5.6, b * 1.75, a * 1.55, 10.2, b * 1.55, 0.3); for (let s = 0; s < 4; s++) { const g = f.sub(0, 0, 0, s * Math.PI / 2); g.beam(DARKWOOD, -1.6, 6, 1.68, 1.6, 7, 1.68, 0.14); g.beam(WOOD, -1.8, 10, 1.6, 1.8, 10, 1.6, 0.24); g.beam(WOOD, -1.7, 6.6, 1.72, 1.7, 6.6, 1.72, 0.16); }
    f.add(geo.cone(4), SLATES[0], 0, 11.3, 0, 0, Math.PI / 4, 0, 3.4, 2.3, 3.4); f.add(geo.cone(4), SLATES[1], 0, 13.2, 0, 0, Math.PI / 4, 0.03, 1.9, 3.6, 1.9); f.ball(BRASS, 0.28, 0.28, 0.28, -0.05, 15.1, 0); f.beam(IRON, -0.05, 15.2, 0, -0.05, 16.4, 0, 0.07); f.box(BRASS, 1, 0.4, 0.05, 0.2, 16, 0); kit.bells.push([f.point(0, 9.7, 0), 2.1, 0.35]); phys.box({ x: tx, z: tz, hx: 2.05, hz: 2.05, ry: 0.35, y0: ty - 2, y1: ty + 5.7, cam: true }); phys.box({ x: tx, z: tz, hx: 2, hz: 2, ry: 0.35, y0: ty + 10, y1: ty + 13 });
    // forge
    { const g = solid.frame(-111, y, -5.2, 2.2); g.box(STONE2, 1.9, 1, 1.4, 0, 0.45, 0, 0, 0, 0, { paint: COURSED }); g.box(STONE2, 2.1, 0.16, 1.6, 0, 1, 0); g.box(0x2a2624, 1.2, 0.14, 0.8, 0, 1.08, 0); g.on(glow).add(geo.rock('boulder', 1), 0xff8a3c, 0, 1.14, 0, 0, 0, 0, 0.9, 0.24, 0.6, { ink: false, ao: 0 }); g.box(STONE2, 1.4, 2.6, 0.5, 0, 2.2, -0.7, 0, 0, 0, { ao: 0.1, paint: COURSED }); g.add(geo.cyl(6), WOOD, 1.9, 0.35, 0.4, 0, 0, 0, 0.32, 0.7, 0.32); g.box(IRON, 0.75, 0.22, 0.3, 1.9, 0.82, 0.4); g.cone(IRON, 0.13, 0.4, 2.4, 0.84, 0.4, 0, 0, -Math.PI / 2, { n: 6 }); const p = g.point(0, 1.5, 0); kit.halos.push({ p, c: 0xff7a30, s: 1.9 }); kit.lamps.push(p); kit.smoke.push(g.point(0, 3.5, -0.7)); phys.box({ x: -111, z: -5.2, hx: 1.1, hz: 0.9, ry: 2.2, y0: y - 1, y1: y + 2.6 }); }
    // the wreck's locker, with three chimes waiting on its lid
    { const p = { x: -106.6, z: -10.5 }, g = solid.frame(p.x, y, p.z, 0.5); g.box(DARKWOOD, 1.9, 0.75, 1, 0, 0.42, 0); g.box(0x6b4f3a, 2, 0.3, 1.1, 0, 0.92, 0); for (const k of [-0.7, 0, 0.7]) { g.box(IRON, 0.14, 1.12, 1.14, k, 0.52, 0); g.cyl(BRASS, 0.19, 0.06, k, 1.1, 0.1, 0, 0, 0, { n: 8 }); g.on(glow).add(geo.bell(), [0xf4d03f, 0x5fc4e8, 0xff8a4c][Math.round(k / 0.7) + 1], k, 1.14, 0.1, 0, 0, 0, 0.3, 0.32, 0.3, { ink: false, ao: 0.3 }); kit.halos.push({ p: g.point(k, 1.3, 0.1), c: [0xf4d03f, 0x5fc4e8, 0xff8a4c][Math.round(k / 0.7) + 1], s: 0.8 }); } g.ball(BRASS, 0.12, 0.14, 0.06, 0, 0.72, 0.56); phys.box({ x: p.x, z: p.z, hx: 1.02, hz: 0.58, ry: 0.5, y0: y - 1, y1: y + 1.1, surface: 'wood' }); }
    for (const [ox, oz, s] of [[-5.4, 0.6, 0.55], [6.6, -3, 0.8], [-1.6, 6.6, 0.45]]) solid.frame(x + ox, y, z + oz, ox, 0.15, 0.2).add(geo.bell(), 0x5f8f7e, 0, -0.05, 0, 0, 0, 0, s * 1.6, s * 1.7, s * 1.6);
    fence(kit, [[-112.5, -0.5], [-108, 1.4], [-105.5, 1.2]]); fence(kit, [[-100.4, 0.6], [-95.6, -1.8], [-94.4, -4.6]]); fence(kit, [[-93.8, -10.6], [-93.9, -16]]); }
  for (const [x, z, a] of [[-80.5, 9.6, 2.4], [-93, 25.5, 0.3], [-79.5, 23, -2], [-94.6, 36.4, 0.4], [-71, 37.6, 2.6], [-65, 11.4, 1.6], [-97.4, 2.6, -0.6], [-82, -4.6, 1.4], [-99.4, -4.4, 2.6]]) lamp(kit, x, z, a);

  // laundry, trees, hedges, boats
  { const a = v(-108.4, kit.y(-108, 12) + 2.9, 11.5), b = v(-101.5, kit.y(-101, 15) + 3, 14.8); kit.lines.rope(a, b, 0.35, 10, 0x4a3c2c); const f = cloth.frame(0, 0, 0), ry = Math.atan2(b.x - a.x, b.z - a.z) - Math.PI / 2; [0xf1eadb, 0x9fc1bd, 0xd9688a, 0xf1eadb, 0xd8a03c].forEach((c, i) => { const t = 0.15 + i * 0.175; f.box(c, 0.75, 0.9 + (i % 2) * 0.3, 0.03, lerp(a.x, b.x, t), lerp(a.y, b.y, t) - 0.75 - (i % 2) * 0.12, lerp(a.z, b.z, t), 0, ry, 0, { sway: (x, y) => (y < 0 ? 0.2 : 0.02) }); }); }
  [[-119, 1, 1.15], [-107, 25, 0.95], [-80, -18.5, 1.1], [-66, 19.8, 0.85], [-65.5, -3, 0.9], [-121, 21, 1.2], [-79.5, -1.8, 0.8], [-120, 38, 1]].forEach(([x, z, s], i) => tree(kit, x, z, s, i + 1));
  [[-104.5, 15.5], [-95.5, 14.6], [-92.8, -8.8], [-85, -9.2], [-70.4, -8], [-79, -7.8], [-66.2, 0.6], [-74.8, 1.6], [-104.4, 28.5], [-76.2, 29.8], [-118.6, 28], [-62, 27], [-61.4, 21], [-116, 15.5]].forEach(([x, z], i) => bush(kit, x, z, 0.75 + (i % 3) * 0.18, i, i % 3 ? 0xd9688a : 0xf4c93a));
  for (const [x, z, ry, c] of [[-122.4, 46, 0.7, 0x2c6a74], [-125.4, 43, 1.1, 0xc8402f]]) { const y = kit.y(x, z); boat(solid.frame(x, y + 0.02, z, ry, 0, 0.18), c); phys.box({ x, z, hx: 0.75, hz: 1.9, ry, y0: y - 1, y1: y + 0.75, surface: 'wood' }); }
  // floating boats
  { const mk = (build) => { const b = new (kit.solid.constructor)({ cell: Infinity }); build(b.frame(0, 0, 0)); const m = b.build(toon(0xffffff, { vertexColors: true, rim: 0.55 }))[0]; const g = new THREE.Group(); g.add(m.mesh, m.hull); for (const o of g.children) o.matrixAutoUpdate = true; g.name = 'boat'; kit.group.add(g); return g; };
    const skiff = mk((f) => boat(f, 0xd8a03c)); skiff.position.set(-86.4, -0.12, 58); skiff.rotation.y = 0.12; kit.lines.rope(v(-88.3, 1.3, 57), v(-86.6, 0.7, 59.6), 0.2, 6);
    const smack = mk((f) => { boat(f, 0x24384a, 0xc8402f, 2.1); f.box(0xf1eadb, 1.7, 1.7, 1.9, 0, 1.9, -1.9); f.box(0xc8402f, 2, 0.16, 2.3, 0, 2.8, -1.9, 0.05); f.box(0x5fa8b4, 1.72, 0.5, 1.5, 0, 2.2, -1.9, 0, 0, 0, { ink: false }); f.cyl(WOOD, 0.1, 6, 0, 3.8, 0.4, 0, 0, 0, { n: 6 }); f.beam(WOOD, 0, 3.12, 0.45, 0, 3.55, -3.7, 0.09); f.box(0xb5553c, 0.2, 0.3, 3.3, 0, 3.55, -1.7, 0.104); barrel(f, 0.3, 0.6, 2, 0.8); buoy(f, 1.55, 1.3, 0.2); buoy(f, 1.55, 1.3, 1.3, 0xf1eadb); buoy(f, -1.55, 1.3, 0.2); });
    smack.position.set(-96.6, -0.3, 60); smack.rotation.y = 3.05; kit.tickers.push((dt, t) => { skiff.position.y = -0.12 + Math.sin(t * 1.3) * 0.07; skiff.rotation.z = Math.sin(t * 1.1) * 0.06; smack.position.y = -0.3 + Math.sin(t * 0.9 + 1) * 0.09; smack.rotation.z = Math.sin(t * 0.8) * 0.045; smack.rotation.x = Math.sin(t * 0.67) * 0.025; }); }

  // swinging bells, one draw call plus ink
  const n = kit.bells.length, bm = new THREE.InstancedMesh(mergeColored([{ geo: geo.bell(), color: 0xffffff, matrix: xf(0, -1.02, 0) }, { geo: geo.cyl(6), color: 0x9a8a70, matrix: xf(0, 0, 0, 0, 0, 0, 0.09, 0.22, 0.09) }, { geo: geo.ball(0), color: 0x5a4a38, matrix: xf(0, -1.04, 0, 0, 0, 0, 0.1) }]), patch(toon(0xffffff, { vertexColors: true, rim: 1 }), 'neari', (s) => thin(s, true)), n), D = new THREE.Object3D(), tints = [BRASS, 0xc08a38, 0x7fa08a, 0xe0b055];
  const metal = kit.bells.map((b, i) => new THREE.Color(b[1] > 1.5 ? 0x9aa07a : tints[i % 4])); metal.forEach((c, i) => bm.setColorAt(i, c)); bm.castShadow = true; bm.name = 'bells'; bm.frustumCulled = false; addOutline(bm); bm.children[0].frustumCulled = false; bm.children[0].material = fadingInk(bm.children[0].material, true); kit.group.add(bm);
  // only the bells in front of the lens are handed over; the rest keep swinging unseen
  const fwd = new THREE.Vector3(), place = (t, cam) => { const g = kit.U.uGust.value, e = cam?.position, wide = cam ? Math.tan((cam.fov * Math.PI) / 360) * cam.aspect : 0; let k = 0; if (cam) { cam.getWorldDirection(fwd).setY(0).normalize(); } for (let i = 0; i < n; i++) { const [p, s, ry = 0] = kit.bells[i]; if (cam) { const x = p.x - e.x, z = p.z - e.z, d = x * fwd.x + z * fwd.z; if (d < -3 || d > 75 || Math.abs(x * fwd.z - z * fwd.x) > d * wide + 5) continue; }
    D.position.copy(p); D.scale.setScalar(s * 1.5); D.rotation.set(0, ry, 0, 'YXZ'); D.rotation.x = Math.sin((t * 1.7) / Math.sqrt(s + 0.3) + i * 1.3) * 0.09 * g * (s > 1.5 ? 0.35 : 1); D.updateMatrix(); bm.setMatrixAt(k, D.matrix); bm.setColorAt(k++, metal[i]); } bm.count = bm.children[0].count = k; bm.instanceMatrix.needsUpdate = bm.instanceColor.needsUpdate = true; return k; };
  place(0); bm.computeBoundingSphere(); kit.tickers.push((dt, t, dark, p, cam) => { bm.visible = Math.min(p.x, cam.position.x) < -20 && place(t, cam) > 0; });
}
