// Everything in layout.js that can be stood on, walked into or shut, as collision. No pictures here: the builders draw on exactly these shapes. Every solid carries `tag`: 'land' (land7 draws it), 'plumb' (plumb7), 'cost' (cost7), so that whatever is not drawn yet can be shown as plain boxes.
import * as L from './layout.js';
import { lerp } from '../world/util.js';

const { ROCKS, HULL, BELLS, TOWER, RAFTERFEET, PLUMB, KETTLE, HADDOW, NETS, HULLS, CLAM, SPARKS, LIFT, SHIP, DECKS, RAMPS, HOLES, MASTS, SHOP, PUMP, OFFICE, BOARD, HATCH, HOLDS, GARDEN, HILL, LAMPPOSTS, HEDGES, WYN, POTSTACKS, RIBS, WHEELS, porchR, hullY, ribFeet, sand } = L;
const TAU = Math.PI * 2;
/** phys: createPhysics(). Returns { gates: { id: { open, list, set(open) } }, hill }. */
export function buildSolids(phys) {
  let tag = 'land'; const W = { surface: 'wood' }, box = (o) => { const c = phys.box(o); c.tag = tag; return c; }, cyl = (o) => { const c = phys.cyl(o); c.tag = tag; return c; }, gate = {};
  const wall = (x0, x1, z0, z1, y0, y1, more) => box({ x: (x0 + x1) / 2, z: (z0 + z1) / 2, hx: Math.abs(x1 - x0) / 2, hz: Math.abs(z1 - z0) / 2, y0, y1, cam: true, ...W, ...more });
  /** Something long that slopes from a to b, [x, y, z] its top there. */
  const ramp = (a, b, w, more) => { const dx = b[0] - a[0], dz = b[2] - a[2], l = Math.hypot(dx, dz); return box({ x: (a[0] + b[0]) / 2, z: (a[2] + b[2]) / 2, hx: w / 2, hz: l / 2, ry: Math.atan2(dx, dz), y0: Math.min(a[1], b[1]) - 0.35, y1: a[1], y1b: b[1], ...W, ...more }); };
  /** A piece of a ring round (x, z), angles as sin x, cos z. */
  const arc = (x, z, r0, r1, p, q, y0, y1, more) => { const n = Math.max(3, Math.ceil((q - p) * r1 / 1.6)), half = (q - p) / n / 2; for (let i = 0; i < n; i++) { const a = p + (i + 0.5) * half * 2, r = (r0 + r1) / 2; box({ x: x + Math.sin(a) * r, z: z + Math.cos(a) * r, hx: Math.tan(half) * r1, hz: (r1 - r0) / 2, ry: a, y0, y1, ...W, ...more }); } };
  const hull = (q) => { const k = q.size / 3.2, ry = q.ry + Math.PI / 2, o = { x: q.x, z: q.z, ry, cam: true, ...W }; box({ ...o, hx: HULL.half * k, hz: 3.3 * k, y0: q.y - 5 * k, y1: q.y - 1.3 * k, roof: 1.3 * k }); box({ ...o, hx: HULL.half * k, hz: 5.9 * k, y0: q.y - 10.2 * k, y1: q.y - 5 * k }); box({ ...o, hx: 9 * k, hz: 3.7 * k, y0: -5, y1: q.y - 9 * k }); };
  const bell = (x, y, z, s, r = porchR(s)) => { cyl({ x, z, r, y0: y - 0.35, y1: y, ...W }); cyl({ x, z, r: 1.45 * s, y0: y - 0.3, y1: y + 2.7 * s, ...W }); };
  /** A bell you go into through the floor. */
  const room = (B, s, r) => { arc(B.x, B.z, B.hole, r, 0, TAU, B.y - 0.4, B.y); arc(B.x, B.z, B.r, B.r + 0.45, 0, TAU, B.y - 0.3, B.y + B.h, { cam: true }); cyl({ x: B.x, z: B.z, r: B.r + 0.3, y0: B.y + B.h, y1: B.y + 1.9 * s, cam: true, ...W }); };

  // ---- the Tables, exactly as they were
  for (const [x, y, z, r, k] of ROCKS) { cyl({ x, z, r, y0: k ? y - 0.9 : -5, y1: y, cam: !k, surface: k ? 'stone' : 'sand' }); if (k) cyl({ x, z, r: r * 0.42, y0: -5, y1: y - 0.8 }); }
  for (const [x, y, z, s] of BELLS) bell(x, y, z, s); cyl({ x: TOWER.x, z: TOWER.z, r: TOWER.r, y1: TOWER.top, cam: true }); hull(HULL);
  for (const [x, z, r, y] of RAFTERFEET) cyl({ x, z, r, y0: -8, y1: y, cam: true }); for (const [x, z, r] of RIBS.flatMap(ribFeet)) cyl({ x, z, r, y0: -8, y1: sand(x, z) + 3.4, ...W });
  for (const [x, z] of LAMPPOSTS) cyl({ x, z, r: 0.16, y0: -9, y1: sand(x, z) + 3.4 }); for (const [r, a, b, h] of HEDGES) arc(GARDEN.x, GARDEN.z, r - 0.35, r + 0.35, a, b, -9, sand(GARDEN.x + Math.sin((a + b) / 2) * r, GARDEN.z + Math.cos((a + b) / 2) * r) + h, { surface: 'stone' }); const hill = cyl({ x: HILL.x, z: HILL.z, r: HILL.r, y0: -9, y1: sand(HILL.x, HILL.z) + HILL.h, cam: true, surface: 'sand' });

  // ---- Plumb, and Wyn's bell
  tag = 'plumb'; for (const b of PLUMB) if (b.id === 'haddow') { cyl({ x: b.x, z: b.z, r: b.r, y0: b.y - 0.35, y1: b.y, cam: true, ...W }); cyl({ x: HADDOW.x, z: HADDOW.z, r: 1.45 * HADDOW.s, y0: b.y - 0.3, y1: b.y + 2.7 * HADDOW.s, ...W }); } else if (b.room) room(KETTLE, b.s, b.r); else bell(b.x, b.y, b.z, b.s, b.r);
  for (const n of NETS) ramp(n.a, n.b, n.w); for (const h of HULLS) hull({ ...h, y: hullY(h) }); cyl({ x: CLAM.x, z: CLAM.z, r: CLAM.r, y0: -5, y1: sand(CLAM.x, CLAM.z) + 1.5, surface: 'stone' }); for (const [x, z] of [SPARKS.box, ...SPARKS.lamps]) cyl({ x, z, r: 0.2, y0: -5, y1: sand(x, z) + 4, ...W }); cyl({ x: LIFT.x, z: LIFT.z, r: LIFT.r, y0: -5, y1: sand(LIFT.x, LIFT.z) + 0.3, ...W }); cyl({ x: LIFT.wheel[0], z: LIFT.wheel[1], r: 0.5, y0: -5, y1: sand(...LIFT.wheel) + 1.2, ...W });
  room(WYN, WYN.s, 1.62 * WYN.s + 1.2); cyl({ x: WYN.mast[0][0], z: WYN.mast[0][2], r: 0.7, y0: -5, y1: 13, ...W }); for (const [x, z, r, h] of POTSTACKS) cyl({ x, z, r, y0: -5, y1: sand(x, z) + h, ...W }); for (const w of WHEELS) cyl({ x: w.x, z: w.z, r: 0.45, y0: -5, y1: sand(w.x, w.z) + 1.2, ...W });

  // ---- Sunk Cost: two halves, three streets each
  tag = 'cost'; const t = SHIP.wall, D3 = DECKS[2]; for (const id of ['stern', 'bow']) { const s = SHIP[id]; wall(s.x0, s.x1, s.z0, s.z1, -3, DECKS[0]);
    for (const d of [1, 2]) { const h = HOLES.find((q) => q.of === id && q.deck === d), y = DECKS[d], f = (a, b, c, e) => wall(a, b, c, e, y - SHIP.slab, y); f(s.x0, h.x0, s.z0, s.z1); f(h.x1, s.x1, s.z0, s.z1); f(h.x0, h.x1, s.z0, h.z0); f(h.x0, h.x1, h.z1, s.z1); }
    const out = s.open > 0 ? [s.z0, s.z0 + t] : [s.z1 - t, s.z1]; wall(s.x0, s.x1, ...out, 2, D3 + 1.1); wall(s.x1 - t, s.x1, s.z0, s.z1, 2, D3 + 1.1); }
  for (const r of RAMPS) ramp(r.a, r.b, 2.6); for (const m of MASTS) { cyl({ x: m.x, z: m.z, r: 0.5, y0: D3, y1: m.y, ...W }); cyl({ x: m.x, z: m.z, r: m.nest[1], y0: m.nest[0] - 0.35, y1: m.nest[0], ...W }); }
  { const x0 = SHOP.x - SHOP.d / 2, x1 = SHOP.x + SHOP.d / 2, z0 = SHOP.z - SHOP.w / 2, z1 = SHOP.z + SHOP.w / 2, y = L.YARD.y + SHOP.h; wall(x1 - 0.4, x1, z0, z1, -2, y); wall(x0, x1, z0, z0 + 0.4, -2, y); wall(x0, x1, z1 - 0.4, z1, -2, y); wall(x0, x1, z0, z1, y - 0.4, y); wall(x0 + 0.6, x0 + 1.5, z0 + 3, z1 - 3, -2, L.YARD.y + 1.1, { cam: false }); }
  /** A room with one door in its west wall. */
  const cabin = (R, id) => { const [dx, dz, dw, dh] = R.door, y1 = R.y + R.h, y0 = R.y - 0.3; wall(dx, dx + 0.35, R.z0 - 0.3, dz - dw / 2, y0, y1); wall(dx, dx + 0.35, dz + dw / 2, R.z1 + 0.3, y0, y1); wall(dx, dx + 0.35, dz - dw / 2, dz + dw / 2, R.y + dh, y1); wall(dx, R.x1, R.z0 - 0.3, R.z0, y0, y1); wall(dx, R.x1, R.z1, R.z1 + 0.3, y0, y1); if (id) gate[id] = [wall(dx, dx + 0.35, dz - dw / 2, dz + dw / 2, y0, R.y + dh)]; };
  cabin(PUMP, 'pumproom'); cabin(OFFICE); wall(OFFICE.x1, OFFICE.x1 + 0.3, OFFICE.z0 - 0.3, OFFICE.z1 + 0.3, D3 - 0.3, D3 + OFFICE.h); wall(OFFICE.x0, OFFICE.x1 + 0.3, OFFICE.z0 - 0.3, OFFICE.z1 + 0.3, D3 + OFFICE.h, D3 + OFFICE.h + 0.4); cyl({ x: PUMP.pump[0] + 1.4, z: PUMP.pump[1], r: 0.9, y0: 5, y1: PUMP.y + 2.4, ...W });
  wall(BOARD.x - BOARD.w / 2, BOARD.x + BOARD.w / 2, BOARD.z - 0.15, BOARD.z + 0.15, 2, 6.4, { cam: false }); gate.hold1 = [cyl({ x: HATCH.x, z: HATCH.z, r: HATCH.r, y0: 5, y1: HATCH.y + 0.3, ...W })];
  // the Holds: a floor and four walls each; everything else in there is engine7's and cost7's
  tag = 'hold'; for (const h of Object.values(HOLDS)) { const [x, y, z] = h.at, a = h.w / 2, b = h.d / 2, y1 = y + h.h; wall(x - a, x + a, z - b, z + b, y - 1, y); wall(x - a - 1, x - a, z - b, z + b, y, y1); wall(x + a, x + a + 1, z - b, z + b, y, y1); wall(x - a, x + a, z - b - 1, z - b, y, y1); wall(x - a, x + a, z + b, z + b + 1, y, y1); }

  const gates = {}; for (const id of ['longcurrent', 'pumproom', 'hold1', 'hold2', 'hold3', 'strongroom', 'garden', 'brink', 'lift']) gates[id] = { open: false, list: gate[id] || [], set(v) { this.open = !!v; for (const c of this.list) c.on = !v; } };
  return { gates, hill };
}
