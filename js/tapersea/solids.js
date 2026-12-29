// Everything in layout.js that can be stood on, walked into or shut, as collision. No pictures here: the builders draw on exactly these shapes.
import * as L from './layout.js';
import { clamp, lerp } from '../world/util.js';

const { STREET, WATER, BLOCKS, BRIDGES, LANDING, ANNE, NORTHWALL, GATEHOUSE, EASTGATE, CAUSEWAY, PLOTS, EXCHANGE, OFFICE, DRAIN, CHAPEL, CANDLE, ARENA, LINKS, PERCHES, TOPS, WIRES, BOARDWALKS, BARGES, WEIRS, SQUARE, WILLOWS, WHEELS, candleStair } = L;
/** Height of a bridge's paving, t 0..1 along it. */
export const hump = (b, t) => STREET + (b.top - STREET) * Math.sin(Math.PI * clamp((t - 0.04) / 0.92)) ** 0.8;

/** phys: createPhysics(). Returns { gates: {id: {set(open, now)}}, setWater(k), decks: { bargeId: {x, z, ry, y} } }: where each floating thing lies just now, for whoever draws it. */
export function buildSolids(phys) {
  /** Something long that slopes from a to b: a and b are [x, z], ya and yb the heights of its top there. */
  const ramp = (a, b, ya, yb, w, more = {}) => { const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz), e = more.over || 0; return phys.box({ x: (a[0] + b[0]) / 2, z: (a[1] + b[1]) / 2, hx: w / 2, hz: l / 2 + e, ry: Math.atan2(dx, dz), y0: Math.min(ya, yb) - 0.3, y1: ya, y1b: yb, ...more }); };
  const span = (x0, x1, z0, z1, y0, y1, more) => phys.box({ x: (x0 + x1) / 2, z: (z0 + z1) / 2, hx: (x1 - x0) / 2, hz: (z1 - z0) / 2, y0, y1, ...more });
  /** A thin wall beside a line, `off` metres to its right, `high` over it. */
  const rail = (a, b, ya, yb, off, high, thick = 0.24) => { const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz), nx = -dz / l * off, nz = dx / l * off; ramp([a[0] + nx, a[1] + nz], [b[0] + nx, b[1] + nz], ya + high, yb + high, thick, { y0: Math.min(ya, yb) - 1 }); };

  // ---- quays: a rim of stone along every block, because the land's own grid is too coarse for a clean edge
  for (const b of BLOCKS) { const p = b.pts, n = p.length; let area = 0; for (let i = 0; i < n; i++) { const [ax, az] = p[i], [bx, bz] = p[(i + 1) % n]; area += ax * bz - bx * az; } const s = area > 0 ? 1 : -1; for (let i = 0; i < n; i++) { const [ax, az] = p[i], [bx, bz] = p[(i + 1) % n], l = Math.hypot(bx - ax, bz - az), nx = -(bz - az) / l * s * 1.2, nz = (bx - ax) / l * s * 1.2; ramp([ax + nx, az + nz], [bx + nx, bz + nz], STREET, STREET, 2.4, { y0: -7 }); } }
  for (const b of BRIDGES) { const n = 8, at = (t) => [lerp(b.a[0], b.b[0], t), lerp(b.a[1], b.b[1], t)]; for (let i = 0; i < n; i++) { const t0 = i / n, t1 = (i + 1) / n, y0 = hump(b, t0), y1 = hump(b, t1); ramp(at(t0), at(t1), y0, y1, b.w, { y0: 1.2, over: 0.02 }); if (i > 0 && i < n - 1) for (const s of [-1, 1]) rail(at(t0), at(t1), y0, y1, s * (b.w / 2 - 0.12), 0.9); } }
  // ---- Eelgate Stairs and the boat beside them
  phys.box({ x: LANDING.x, z: LANDING.z, hx: LANDING.w / 2, hz: LANDING.d / 2, y0: -7, y1: LANDING.y }); { const s = LANDING.stair; ramp([s.x, s.z0], [s.x, s.z1], STREET, LANDING.y, s.w, { y0: -7 }); }
  phys.box({ x: ANNE.x, z: ANNE.z, hx: 2.7, hz: 8.6, ry: ANNE.ry, y0: -4, y1: 1.7, cam: true, surface: 'wood' });
  phys.cyl({ x: SQUARE.clock.x, z: SQUARE.clock.z, r: SQUARE.clock.r, y1: STREET + SQUARE.clock.h, cam: true });
  // ---- houses
  for (const p of PLOTS) { const turn = p.ridge === 'z'; phys.box({ x: p.x, z: p.z, hx: (turn ? p.d : p.w) / 2, hz: (turn ? p.w : p.d) / 2, ry: turn ? Math.PI / 2 : 0, y0: -7, y1: p.eave, roof: p.roof, cam: true }); phys.box({ x: p.x, z: p.z, hx: p.w / 2 + 0.6, hz: p.d / 2 + 0.6, y0: STREET + 2.7, y1: p.eave - 0.4, ghost: true, cam: true }); /* bays and eaves: the lens keeps out of them, you walk under */ }
  { const e = EXCHANGE, t = e.tower, k = e.landing; phys.box({ x: e.x, z: e.z, hx: e.w / 2, hz: e.d / 2, y1: e.terrace, cam: true }); phys.box({ x: t.x, z: t.z, hx: t.w / 2, hz: t.d / 2, y1: t.y, cam: true }); phys.box({ x: k.x, z: k.z, hx: k.w / 2, hz: k.d / 2, y0: k.y - 0.4, y1: k.y, surface: 'wood' }); }
  for (const k of LINKS) ramp([k.a[0], k.a[2]], [k.b[0], k.b[2]], k.a[1], k.b[1], k.w, { y0: k.a[1] <= STREET ? 0 : Math.min(k.a[1], k.b[1]) - 0.25, surface: 'wood', over: 0.1 });
  for (const p of PERCHES) phys.box({ x: p.x, z: p.z, hx: p.w / 2, hz: p.d / 2, y0: p.on, y1: p.y, surface: 'wood' });
  for (const p of TOPS) phys.box({ x: p.x, z: p.z, hx: p.w / 2, hz: p.d / 2, y0: p.y - 0.35, y1: p.y, surface: 'wood' });
  // ---- the Office: four walls, a floor on the first storey, a roof with a hole in it, a stair through the hole
  { const o = OFFICE, x0 = o.x - o.w / 2, x1 = o.x + o.w / 2, z0 = o.z - o.d / 2, z1 = o.z + o.d / 2, t = o.wall, k = o.skylight, hx0 = k.x - k.w / 2, hx1 = k.x + k.w / 2, hz0 = k.z - k.d / 2, hz1 = k.z + k.d / 2, W = { cam: true };
    span(x0, x0 + t, z0, z1, -7, o.top, W); { const q = o.window, a = q.z - q.w / 2, b = q.z + q.w / 2; span(x1 - t, x1, z0, a, -7, o.top, W); span(x1 - t, x1, b, z1, -7, o.top, W); span(x1 - t, x1, a, b, q.y + q.h, o.top, W); span(x1 - 2.8, x1 - 2.4, a - 0.4, b + 0.4, -7, o.floor - 0.6, W); } /* the lens may look in at Blott's window */ span(x0, x1, z0, z0 + t, -7, o.top, W); span(x0, x1, z1 - t, z1, -7, o.top, W); span(x0, x1, z0, z1, o.floor - 0.6, o.floor, { cam: true, surface: 'wood' });
    span(x0, hx0, z0, z1, o.ceiling, o.top, W); span(hx1, x1, z0, z1, o.ceiling, o.top, W); span(hx0, hx1, z0, hz0, o.ceiling, o.top, W); span(hx0, hx1, hz1, z1, o.ceiling, o.top, W);
    { const q = o.window; span(x1 - t, x1 + q.out, q.z - q.w / 2, q.z + q.w / 2, -1, q.y + 1.12, W); span(x1 - t, x1 + q.out, q.z - q.w / 2, q.z + q.w / 2, q.y + 1.12, q.y + q.h); }
    const a = o.arch; span(x0, a.x - a.w / 2, a.z - 0.35, a.z + 0.35, o.floor, o.ceiling, W); span(a.x + a.w / 2, x1, a.z - 0.35, a.z + 0.35, o.floor, o.ceiling, W); span(a.x - a.w / 2, a.x + a.w / 2, a.z - 0.35, a.z + 0.35, o.floor + a.h, o.ceiling, W);
    ramp([o.stair.a[0], o.stair.a[2]], [o.stair.b[0], o.stair.b[2]], o.stair.a[1], o.stair.b[1], o.stair.w, { y0: o.floor, surface: 'wood', over: 0.1 }); }
  // ---- the north wall with its gatehouse, the Eastgate, the causeway
  { const w = NORTHWALL, g = GATEHOUSE, gx0 = g.x - g.w / 2, gx1 = g.x + g.w / 2, gz0 = g.z - g.d / 2, gz1 = g.z + g.d / 2, C = { cam: true }; span(w.x0, gx0, w.z0, w.z1, -7, w.y, C); span(gx1, w.x1, w.z0, w.z1, -7, w.y, C); span(gx0, g.foot[0], gz0, gz1, -7, g.y, C); span(g.foot[1], gx1, gz0, gz1, -7, g.y, C); span(g.foot[0], g.foot[1], gz0, gz1, g.arch, g.y, C); span(w.x0, gx0, w.z0, w.z0 + 0.4, w.y, w.y + 0.9); span(gx1, w.x1, w.z0, w.z0 + 0.4, w.y, w.y + 0.9); span(gx0, g.gap[0], gz0, gz0 + 0.4, g.y, g.y + 0.9); span(g.gap[1], gx1, gz0, gz0 + 0.4, g.y, g.y + 0.9); }
  { const g = EASTGATE, x0 = g.x - g.w / 2, x1 = g.x + g.w / 2, z0 = g.z - g.d / 2, z1 = g.z + g.d / 2, C = { cam: true }; span(x0, x1, z0, g.foot[0], -7, g.y, C); span(x0, x1, g.foot[1], z1, -7, g.y, C); span(x0, x1, g.foot[0], g.foot[1], g.arch, g.y, C); }
  { const c = CAUSEWAY; for (let i = 1; i < c.pts.length; i++) { const a = c.pts[i - 1], b = c.pts[i]; ramp(a, b, c.y, c.y, c.hw * 2, { y0: -7, over: 0.4 }); for (const s of [-1, 1]) rail(a, b, c.y, c.y, s * (c.hw - 0.15), 0.8, 0.3); } }
  // ---- the Long Candle
  { const s = CANDLE.stair, n = s.steps; for (let i = 0; i < n; i++) { const p = candleStair(i / n), q = candleStair((i + 1) / n), a = [p[0], p[1]], b = [q[0], q[1]]; ramp(a, b, p[2], q[2], s.hw * 2, { y0: p[2] - 3, over: 0.35 }); if (i > 0) rail(a, b, p[2], q[2], s.hw - 0.12, 0.75, 0.35); const w = (p[3] + q[3]) / 2, r = (p[4] + q[4]) / 2 - s.hw - 0.8; phys.box({ x: CANDLE.x + Math.cos(w) * r, z: CANDLE.z + Math.sin(w) * r, hx: 1, hz: (r + 1) * (p[3] - q[3]) * 0.54, ry: -w, y0: p[2] - 1, y1: Math.min(CANDLE.y, q[2] + 5), cam: true }); } // the wax beside the stair: the lens stays out of it
    phys.cyl({ x: ARENA.x, z: ARENA.z, r: ARENA.r, y0: 18, y1: ARENA.y }); const [ex, ez] = candleStair(1), way = Math.atan2(ez - ARENA.z, ex - ARENA.x); for (let i = 0; i < 28; i++) { const a = (i + 0.5) / 28 * Math.PI * 2, x = ARENA.x + Math.cos(a) * ARENA.r, z = ARENA.z + Math.sin(a) * ARENA.r; if (Math.abs(Math.atan2(Math.sin(a - way), Math.cos(a - way))) < 0.27 || ARENA.gaps.some((q) => Math.abs(a - q) < 0.24) || Math.hypot(x - CANDLE.core.x, z - CANDLE.core.z) < 5.4) continue; phys.box({ x, z, hx: 0.25, hz: 1.1, ry: -a, y0: 20, y1: ARENA.y + 0.9 }); }
    phys.cyl({ x: CANDLE.core.x, z: CANDLE.core.z, r: CANDLE.core.r, y0: 10, y1: CANDLE.core.y, cam: true }); phys.cyl({ x: CANDLE.foot.x, z: CANDLE.foot.z, r: CANDLE.foot.r - 0.6, y0: -7, y1: CANDLE.foot.y }); }
  // ---- the Drain: a ring of brick with a door in it, a roof, a stair round the outside
  { const d = DRAIN, R = d.r + d.wall / 2, n = 28, half = Math.asin(d.door.w / 2 / R), gap = (a) => Math.abs(Math.atan2(Math.sin(a - d.door.a), Math.cos(a - d.door.a))) < half; const step = Math.PI * 2 / n;
    for (let i = 0; i < n; i++) { const a = d.door.a + half + (i + 0.5) / n * (Math.PI * 2 - half * 2), w = (Math.PI * 2 - half * 2) / n; if (gap(a)) continue; phys.box({ x: d.x + Math.cos(a) * R, z: d.z + Math.sin(a) * R, hx: d.wall / 2, hz: R * Math.tan(w / 2) + 0.06, ry: -a, y0: -3, y1: d.top, cam: true }); }
    phys.box({ x: d.x + Math.cos(d.door.a) * R, z: d.z + Math.sin(d.door.a) * R, hx: d.wall / 2, hz: d.door.w / 2, ry: -d.door.a, y0: d.floor + d.door.h, y1: d.top, cam: true });
    phys.cyl({ x: d.x, z: d.z, r: d.r + d.wall, y0: d.top - 0.6, y1: d.top, cam: true }); phys.cyl({ x: d.x, z: d.z, r: 5, y0: d.top, y1: d.top + d.dome, cam: true }); phys.cyl({ x: d.x, z: d.z, r: d.r + 0.2, y0: -3, y1: d.floor });
    const s = d.stair, m = 9, at = (t) => { const a = lerp(s.from, s.to, t); return [d.x + Math.cos(a) * s.r, d.z + Math.sin(a) * s.r]; }; for (let i = 0; i < m; i++) { const y0 = lerp(d.floor, d.top, Math.min(1, i / (m - 1))), y1 = lerp(d.floor, d.top, Math.min(1, (i + 1) / (m - 1))); ramp(at(i / m), at((i + 1) / m), y0, y1, s.w, { y0: 0, over: 0.2 }); } void step; }
  // ---- the drowned chapel
  { const c = CHAPEL, x0 = c.x - c.w / 2, x1 = c.x + c.w / 2, z0 = c.z - c.d / 2, z1 = c.z + c.d / 2, t = 0.7, top = c.floor + c.wall, C = { cam: true }; span(x0, x0 + t, z0, z1, -4, top, C); span(x1 - t, x1, z0, z1, -4, top, C); span(x0, x1, z0, z0 + t, -4, top, C); span(x0, c.x - c.door.w / 2, z1 - t, z1, -4, top, C); span(c.x + c.door.w / 2, x1, z1 - t, z1, -4, top, C); span(c.x - c.door.w / 2, c.x + c.door.w / 2, z1 - t, z1, c.floor + c.door.h, top, C); phys.cyl({ x: c.tower.x, z: c.tower.z, r: c.tower.r, y0: -4, y1: c.tower.y, cam: true }); }
  // ---- the fen: boards on posts, weirs, willows, the stands of the wheels
  for (const b of BOARDWALKS) for (let i = 1; i < b.pts.length; i++) ramp(b.pts[i - 1], b.pts[i], b.y, b.y, b.w, { y0: b.y - 0.35, over: 0.25, surface: 'wood' });
  const weirs = []; for (const q of WEIRS) for (let i = 1; i < q.pts.length; i++) weirs.push([ramp(q.pts[i - 1], q.pts[i], q.y, q.y, 0.3, { y0: -5, over: 0.2, sharp: true }), q.y]);
  for (const [x, z, s] of WILLOWS) phys.cyl({ x, z, r: 0.5 * s, y0: -4, y1: phys.terrain(x, z) + 4 });
  const stands = {}; for (const w of WHEELS) { const g = phys.terrain(w.x, w.z); stands[w.id] = phys.cyl({ x: w.x, z: w.z, r: 0.6, y0: w.raft ? 0 : g - 1, y1: g + 2.3 }); }

  // ---- what floats: a box each, registered wide enough for both of its berths, then moved about inside that
  const afloat = BARGES.map((b) => { const [lx, lz, la] = b.low, [hx, hz, ha] = b.high, mx = (lx + hx) / 2, mz = (lz + hz) / 2, c = phys.box({ x: mx, z: mz, hx: Math.abs(lx - hx) / 2 + b.w, hz: Math.abs(lz - hz) / 2 + b.w, y0: 0, y1: 0, surface: 'wood' }); c.hx = b.w / 2; c.hz = b.d / 2; c.rad = Math.hypot(c.hx, c.hz); return { b, c, at: { x: lx, z: lz, ry: la, y: 0 }, lx, lz, la, hx, hz, ha }; }), decks = Object.fromEntries(afloat.map((f) => [f.b.id, f.at]));
  function setWater(k) {
    const e = k * k * (3 - 2 * k), y = lerp(WATER.low, WATER.high, k) + 0.35;
    for (const f of afloat) { const { at, c } = f; at.x = lerp(f.lx, f.hx, e); at.z = lerp(f.lz, f.hz, e); at.ry = lerp(f.la, f.ha, e); at.y = y; c.x = at.x; c.z = at.z; c.c = Math.cos(at.ry); c.s = Math.sin(at.ry); c.y1 = c.y1b = y; c.y0 = y - 1; }
    for (const [c, top] of weirs) c.y1 = c.y1b = k > 0.5 ? -1 : top;      // under water they are nobody's footpath
    for (const w of WHEELS) if (w.raft) { stands[w.id].y0 = decks[w.raft].y - 0.5; stands[w.id].y1 = stands[w.id].y1b = decks[w.raft].y + 2.3; }
  }

  // ---- gates, and what keeps you from gliding past them while they are shut
  const g = GATEHOUSE, e = EASTGATE, k = OFFICE.skylight, d = DRAIN, RR = d.r + d.wall / 2;
  const doors = {
    skylight: [span(k.x - k.w / 2 - 0.1, k.x + k.w / 2 + 0.1, k.z - k.d / 2 - 0.1, k.z + k.d / 2 + 0.1, k.y - 0.4, k.y + 0.05, { cam: true })],
    reedgate: [span(g.foot[0], g.foot[1], -9.9, -9.4, -1, g.arch, { cam: true })],
    drain: [phys.box({ x: d.x + Math.cos(d.door.a) * RR, z: d.z + Math.sin(d.door.a) * RR, hx: 0.25, hz: d.door.w / 2, ry: -d.door.a, y0: 0, y1: d.floor + d.door.h, cam: true }), span(L.BOUNDS.minX - 4, L.BOUNDS.maxX + 4, -10.7, -10.2, 7.1, 90), span(L.BOUNDS.minX - 4, NORTHWALL.x0, -10.7, -10.2, 4.7, 7.1), span(NORTHWALL.x1, L.BOUNDS.maxX + 4, -10.7, -10.2, 4.7, 7.1), span(L.BOUNDS.minX - 4, NORTHWALL.x0, -7.6, -5.8, -4, 90), span(NORTHWALL.x1, L.BOUNDS.maxX + 4, -7.6, -5.8, -4, 90), span(NORTHWALL.x0 - 0.6, NORTHWALL.x0 - 0.1, -10.7, -6.5, 7.1, 90), span(NORTHWALL.x1 + 0.1, NORTHWALL.x1 + 0.6, -10.7, -6.5, 7.1, 90)],      // until Cal is free the only way into the fen is through the gate, not over the wall
    causeway: [span(e.x + 1.6, e.x + 2.1, e.foot[0], e.foot[1], -1, e.arch, { cam: true }), phys.cyl({ x: CANDLE.x, z: CANDLE.z, r: 26, y0: -6, y1: 90 })],
  };
  const gates = { officeDoor: { open: false, set() {} } }; for (const [id, list] of Object.entries(doors)) gates[id] = { open: false, set(open) { this.open = !!open; for (const c of list) c.on = !open; } };
  // ---- something to hold you on every stair and plank over the roofs, wherever there is nothing beside it. Open where you can step across to a roof, and where a wire goes over. roofs.js draws a rail on each.
  const guards = [], HIGH = 0.95, ropes = WIRES.flatMap((w) => Array.from({ length: 81 }, (_, i) => { const t = i / 80; return [lerp(w.a[0], w.b[0], t), lerp(w.a[1], w.b[1], t) - w.sag * 4 * t * (1 - t), lerp(w.a[2], w.b[2], t)]; }));
  const edge = (a, b, nx, nz, kind) => { const l = Math.hypot(b[0] - a[0], b[2] - a[2]), n = Math.max(1, Math.round(l / 0.6)), at = (t) => [0, 1, 2].map((k) => lerp(a[k], b[k], t)); let run = null; for (let i = 0; i < n; i++) { const p = at(i / n), q = at((i + 1) / n), [x, y, z] = at((i + 0.5) / n), floor = Math.min(...(kind === 'top' ? [[x, y, z]] : [p, [x, y, z], q]).map((c) => phys.deck(c[0] + nx * 0.5, c[2] + nz * 0.5, c[1] + 0.6, 0)));
    const h = Math.min(HIGH, ...ropes.filter((r) => Math.hypot(r[0] - x, r[2] - z) < 0.9 && r[1] > y).map((r) => r[1] - 2.3 - y)); /* feet of somebody on a wire */ if (floor > y - 0.65 || h < 0.56) { run = null; continue; } ramp([p[0] + nx * 0.12, p[2] + nz * 0.12], [q[0] + nx * 0.12, q[2] + nz * 0.12], p[1] + h, q[1] + h, 0.12, { y0: Math.min(p[1], q[1]) - 0.1, over: 0.04, sharp: true }); if (run && Math.abs(run.h - h) < 0.15) { run.b = q; run.h = Math.min(run.h, h); } else guards.push(run = { a: p, b: q, nx, nz, kind, h }); } };
  const made = []; for (const k of LINKS) { const dx = k.b[0] - k.a[0], dz = k.b[2] - k.a[2], l = Math.hypot(dx, dz), nx = -dz / l, nz = dx / l; for (const s of [-1, 1]) { const o = (p) => [p[0] + nx * s * k.w / 2, p[1], p[2] + nz * s * k.w / 2]; made.push([o(k.a), o(k.b), nx * s, nz * s, k.kind]); } }
  for (const p of [...PERCHES, ...TOPS]) { const x0 = p.x - p.w / 2, x1 = p.x + p.w / 2, z0 = p.z - p.d / 2, z1 = p.z + p.d / 2, y = p.y; made.push([[x0, y, z0], [x1, y, z0], 0, -1, 'top'], [[x0, y, z1], [x1, y, z1], 0, 1, 'top'], [[x0, y, z0], [x0, y, z1], -1, 0, 'top'], [[x1, y, z0], [x1, y, z1], 1, 0, 'top']); }
  for (const m of made) edge(...m);
  setWater(0); return { gates, setWater, decks, guards };
}
