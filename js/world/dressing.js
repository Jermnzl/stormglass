// Set dressing: things that guide the eye or finish a corner. Only the thin sea marks are solid, and nothing here rolls the island's dice, so no path or point can move.
import * as THREE from 'three';
import { geo, rng, lerp, LEAF } from './util.js';
import { BELLYARD, CAUSEWAY, GATE, JETTY, WRECK } from './layout.js';
import { WOOD, DARKWOOD, GREYWOOD, BRASS, barrel, buoy, coil, crate, ivy, lie, lobsterpot, pot } from './kitbash.js';

const RED = 0xc8402f, CREAM = 0xf1eadb, TEAL = 0x2c6a74, THRIFT = 0xd9688a, GORSE = 0xf4c93a;
let bellCut = null;
/** Lowbell's own mark, a bell with a wave under it, cut flat for banners. */
function emblem() {
  if (bellCut) return bellCut; const s = new THREE.Shape([[-0.5, 0], [-0.36, 0.14], [-0.3, 0.62], [-0.12, 0.88], [0.12, 0.88], [0.3, 0.62], [0.36, 0.14], [0.5, 0]].map(([x, y]) => new THREE.Vector2(x, y)));
  const w = new THREE.Shape([[-0.5, -0.2], [-0.25, -0.1], [0, -0.2], [0.25, -0.1], [0.5, -0.2], [0.5, -0.32], [0.25, -0.22], [0, -0.32], [-0.25, -0.22], [-0.5, -0.32]].map(([x, y]) => new THREE.Vector2(x, y)));
  bellCut = new THREE.ShapeGeometry([s, w], 1).toNonIndexed(); bellCut.deleteAttribute('uv'); return bellCut;
}

export function dress(kit) {
  const { solid, cloth, lines } = kit, r = rng(2024), at = (x, z) => solid.frame(x, kit.y(x, z), z);

  /** Low cushion of flowers. */
  const cushion = (x, z, s, c = THRIFT) => { const f = solid.frame(x, kit.y(x, z), z, r() * 6, 0, 0, s); for (let k = 0; k < 4; k++) { const b = k * 2.1 + r(), d = k ? 0.42 + r() * 0.12 : 0, X = Math.cos(b) * d, Z = Math.sin(b) * d, w = k ? 0.5 + r() * 0.2 : 0.8, h = lie(kit, f, X, Z) / s; f.add(geo.leaf(k, 1), k % 2 ? 0x5a7a4c : 0x64824e, X, h + 0.02, Z, 0, b, 0, w, w * 0.62, w, { top: 0x88a05c, ao: 0.35, paint: LEAF, ink: false }); for (let i = 0; i < (k ? 3 : 5); i++) { const a = i * (k ? 2.1 : 1.26) + r(), q = (0.08 + r() * 0.2) * w; f.add(geo.octa(), (i + k) % 3 ? c : 0xfff0e4, X + Math.cos(a) * q, h + 0.02 + w * 0.33 - q * 0.25, Z + Math.sin(a) * q, 0, a, 0, 0.075, 0.06, 0.075, { ink: false }); } } kit.marks.push([x, z, 0.42 * s, 0.45, 0.35]); };
  /** Sea mark: the red and white of the light, on driftwood, so the way there can be read from one to the next. */
  const mark = (x, z, lean, flag = RED) => { kit.phys.cyl({ x, z, r: 0.12, y0: kit.y(x, z) - 1, y1: kit.y(x, z) + 2.8, surface: 'wood' }); const y = kit.y(x, z), f = solid.frame(x, y, z, lean, 0.05, 0.05), H = 2.9; f.cyl(GREYWOOD, 0.1, H + 0.5, 0, H / 2 - 0.25, 0, 0, 0, 0, { n: 6, taper: 0.8 }); f.cyl(CREAM, 0.112, 0.42, 0, H - 0.55, 0, 0, 0, 0, { n: 6, ink: false }); f.cyl(RED, 0.116, 0.4, 0, H - 0.95, 0, 0, 0, 0, { n: 6, ink: false }); f.ball(BRASS, 0.13, 0.13, 0.13, 0, H + 0.02, 0, { d: 0 }); f.on(cloth).add(geo.wedge(), flag, 0.08, H - 0.42, 0, 0, 0, -Math.PI / 2, 0.36, 0.72, 0.02, { ink: false, sway: (a, b) => b * 0.22 }); kit.marks.push([x, z, 0.12, 0.55, 0.4]); };
  /** A gannet at rest: white, straw-headed, ink at the wing tips. */
  const bird = (x, y, z, ry, s = 1) => { const f = solid.frame(x, y, z, ry, 0, 0, s), O = { ink: false, d: 0, ao: 0.25 }; f.ball(0xf6f3ea, 0.12, 0.13, 0.2, 0, 0.16, 0, O); f.ball(0xecd39a, 0.075, 0.09, 0.085, 0, 0.36, 0.13, O); f.cone(0x9fb0b8, 0.03, 0.13, 0, 0.35, 0.25, Math.PI / 2, 0, 0, { n: 4, ink: false }); f.box(0x27313b, 0.17, 0.04, 0.16, 0, 0.17, -0.24, 0.25, 0, 0, { ink: false }); };

  // the gate, seen from the square: banners with the town's mark, creeper on the towers, a notice board, a flower bed and somebody's handcart load
  { const gx = GATE.x, f = solid.frame(gx, kit.y(gx, GATE.z), GATE.z), c = f.on(cloth), sway = (x, y) => 0.053 * (1.13 - y * 0.62); for (const z of [-1.75, 1.75]) for (const s of [-1, 1]) { const x = -0.95 + s * 0.075; c.add(emblem(), BRASS, x, 3.72, z, 0, s * Math.PI / 2, 0, 0.62, 0.62, 1, { ink: false, ao: 0, sway }); c.box(BRASS, 0.02, 0.09, 0.9, x, 3.06, z, 0, 0, 0, { ink: false, sway: () => 0.09 }); c.box(BRASS, 0.02, 0.06, 0.9, x, 4.74, z, 0, 0, 0, { ink: false, sway: () => 0.02 }); }
    ivy(solid.frame(gx, kit.y(gx, 9.6), 10.3), -1.62, 5.4, -0.5, 1.15, 2); ivy(solid.frame(gx, kit.y(gx, 18.3), 18.3), -1.66, 3.1, 0.55, 1.2, 5); ivy(solid.frame(gx, kit.y(gx, 18.3), 18.3), 1.66, 4.6, -0.4, 1.1, 7);
    const b = solid.frame(gx - 1.05, kit.y(gx - 1.05, 22.4), 22.4, -Math.PI / 2); for (const k of [-0.85, 0.85]) b.box(DARKWOOD, 0.13, 2.2, 0.13, k, 1, 0); b.box(0x8a6a4a, 1.7, 1.05, 0.08, 0, 1.5, 0); b.box(DARKWOOD, 2, 0.12, 0.34, 0, 2.12, 0.05, 0.25); for (const [px, py, w, h, c2, a] of [[-0.5, 1.6, 0.42, 0.55, CREAM, 0.05], [0.02, 1.42, 0.36, 0.42, 0xe6d9b4, -0.08], [0.48, 1.62, 0.46, 0.6, CREAM, 0.03], [0.05, 1.82, 0.3, 0.22, 0xe6b9a6, 0.02]]) b.box(c2, w, h, 0.02, px, py, 0.055, 0, 0, a, { ink: false });
    for (const [x, z, s, c2] of [[-59, 6.6, 1, THRIFT], [-59.1, 5.4, 0.8, GORSE], [-59, 4.3, 1.05, THRIFT], [-58.8, 24.3, 0.95, THRIFT], [-58.9, 25.4, 0.8, 0xfff0e4], [-59.1, 20.5, 0.85, GORSE], [-55.8, 9, 0.9, THRIFT], [-55.6, 20.2, 1, THRIFT]]) cushion(x, z, s, c2);
    const g = solid.frame(-59, kit.y(-59, 8.1), 8.1, 1.5); crate(g, 0, 0, 0, 0.62, 0.2); coil(g, 0.75, 0, 0.05, 0.3); }

  // sea marks from the gate to the light
  for (const [x, z, a, c] of [[-44.1, 26.6, 0.6], [-25.2, 37.6, 1.9, CREAM], [-7.4, 48, 0.4], [2.2, 40.6, 2.4, CREAM], [18.4, 39.2, 1.2], [38.4, 36.6, 0.2, CREAM], [57.8, 31.4, 1.1], [58.8, 11.6, 2.2, CREAM], [46.9, -4.6, 0.5], [50.8, -19.6, 1.4, CREAM], [65.2, -21.4, 0.8], [99.6, -15.2, 0.4, CREAM]]) mark(x, z, a, c || RED);
  // thrift where the ways bend and on the lips of the cliffs
  for (const [x, z, s, c] of [[-51.4, 17.4, 0.9], [-49.8, 11.6, 0.8, GORSE], [-33.4, 29.2, 0.8], [47.8, 31.2, 0.9, GORSE], [62.9, 16.8, 0.9], [53.4, 3.2, 1], [52.8, 4.6, 0.7, 0xfff0e4], [47.4, -11.6, 0.9, GORSE], [51.2, -25.8, 0.9], [67.4, -26.8, 0.9], [68.9, -19.4, 0.8, 0xfff0e4], [63.6, -20.6, 0.7, GORSE], [-22.2, 3.6, 0.9], [-30, -1.4, 0.8, 0xfff0e4], [97.4, -16.2, 0.9], [117.2, -14.6, 0.9], [119.4, 2.2, 0.9], [-106.6, -14.6, 0.9], [-98.8, -13.2, 0.8, GORSE]]) cushion(x, z, s, c || THRIFT);

  // birds: jetty posts, the wreck, causeway stones, the arch, sea rocks
  { const j = JETTY; bird(j.x - 4, j.y + 0.62, j.z1 - 4.6, 2.2); bird(j.x + 1.6, 0.8, j.z0 + 14, 1.1); const dx = CAUSEWAY.d[0] - CAUSEWAY.a[0], dz = CAUSEWAY.d[1] - CAUSEWAY.a[1], yaw = Math.atan2(dx, dz), f = solid.frame(CAUSEWAY.a[0] - 0.6, CAUSEWAY.ya - 0.05, CAUSEWAY.a[1] - 0.2, yaw), p = f.point(2.7, 3.2, 0); bird(p.x, p.y, p.z, 2.6, 1.1);
    const wy = kit.y(WRECK.x, WRECK.z), w = solid.frame(WRECK.x, wy, WRECK.z, WRECK.ry); for (const [a, b, c, q] of [[-4.58, 5.48, -9.9, 1], [4.58, 5.48, -2.2, -1.2], [4.58, 5.48, -3.1, -0.7], [2, 6.95, -16.6, 0.3]]) { const v = w.point(a, b, c); bird(v.x, v.y, v.z, WRECK.ry + q); }
    for (const [x, y, z, q] of [[-17.4, 9.35, 46.2, 0.4], [-18.6, 9.3, 43.4, 1.4], [-18.1, 9.35, 44.1, 0.9], [-104, 9.7, -9, 0]]) if (z > 0) bird(x, y - 0.12, z, q); }

  // Oda's corner of the bell-yard: a bench of unfinished bells, and the harbour's odds and ends along the quay wall
  { const { x, z } = BELLYARD, f = solid.frame(x + 7.4, kit.y(x + 7.4, z + 5.2), z + 5.2, -0.9); f.box(WOOD, 1.7, 0.09, 0.55, 0, 0.62, 0); for (const k of [-0.7, 0.7]) f.box(DARKWOOD, 0.1, 0.62, 0.46, k, 0.3, 0); for (const [k, s, c] of [[-0.5, 0.36, BRASS], [0.02, 0.28, 0x7fa08a], [0.5, 0.42, 0xb98a3c]]) f.add(geo.bell(), c, k, 0.66, 0, 0, k, 0, s, s, s, { ink: false }); kit.marks.push([x + 7.4, z + 5.2, 0.7, 0.5, 0.45]); }
  for (const [x, z, k] of [[-104.6, 43.1, 0], [-83.6, 43.1, 1], [-79.4, 43, 2], [-68.4, 43, 0]]) { const f = solid.frame(x, kit.quay.y(x, z), z), lie = 0; if (k === 0) { lobsterpot(f, 0, 0, 0, 0.1); buoy(f, 0.75, lie + 0.2, 0, TEAL, 0.2); } else if (k === 1) { coil(f, 0, 0, 0, 0.42); buoy(f, 0.8, lie + 0.22, 0.05, RED); } else { barrel(f, 0, 0, 0, 0.8); pot(f, 0.7, lie, 0, 0.22, GORSE); } kit.marks.push([x, z, 0.5, 0.5, 0.4]); }
  // a line of signal flags from the mast to the bow, all colours, so the wreck reads from the arch
  { const wy = kit.y(WRECK.x, WRECK.z), w = solid.frame(WRECK.x, wy, WRECK.z, WRECK.ry), a = w.point(0.8, 15.6, -5.8), b = w.point(-4.5, 7.4, 1.2), p = new THREE.Vector3(), ry = Math.atan2(b.x - a.x, b.z - a.z) - Math.PI / 2, f = cloth.frame(0, 0, 0); lines.rope(a, b, 0.7, 12, 0x2a2420); for (let i = 0; i < 8; i++) { const t = (i + 0.7) / 8.6; p.lerpVectors(a, b, t); p.y -= 0.7 * 4 * t * (1 - t) + 0.3; f.box([RED, CREAM, TEAL, BRASS, THRIFT][i % 5], 0.52, 0.42, 0.02, p.x, p.y, p.z, 0, ry, lerp(0.06, -0.06, r()), { ink: false, sway: (x, y) => (y < 0 ? 0.1 : 0.03) }); } }
}
