// Everything in layout.js that can be stood on, walked into or shut, as collision. No pictures here: the builders draw on exactly these shapes. Every solid carries `tag`: 'land' (land6 draws it), 'stay' (town6), 'under' (under6), so that whatever is not drawn yet can be shown as plain boxes.
import * as L from './layout.js';
import { lerp } from '../world/util.js';

const { STREET, STAIR, BASKET, DECKS, DECKINFO, HOUSE, HUTS, BRIDGES, NEARLYBRIDGE, TREES, ELDEST, WALL, ARCHES, ROOTS, ARCHROOTS, TENT, STALLS, UNDERHOUSES, LAMPPOSTS, MOSS, HALLS, HALLSTAIR, DOORS, GREATJAR, CAPS, CAPINFO, CLIMBSHELVES, RAILS, JETTY, SINGERS, FLOOR } = L;
const TAU = Math.PI * 2;
/** The roots a trunk stands on: [{ a: which way, l: how far out from the bark, w: how wide, h: how high at the bark }]. The picture grows them, too. */
export function lobesOf(t) {
  const out = [], n = t.id === 'eldest' ? 11 : t.id === 'stay' ? 8 : 5 + (Math.abs(Math.round(t.x * 7 + t.z)) % 3), turn = (t.x * 0.37 + t.z * 0.11) % TAU;
  for (let i = 0; i < n; i++) { const a = turn + (i + 0.28 * Math.sin(i * 2.7 + t.x)) / n * TAU, off = (b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b))), k = 0.8 + 0.4 * Math.abs(Math.sin(i * 1.9 + t.z)); if (t.id === 'stay' && off(0) < 1.15) continue; if (t.id === 'eldest' && off(Math.PI / 2) < 0.34) continue; out.push(t.id === 'eldest' ? { a, l: 5.4 * k, w: 2.6, h: 4.4 * k } : t.id === 'stay' ? { a, l: 3.6 * k, w: 2, h: 2.4 * k } : { a, l: t.r * 0.85 * k, w: t.r * 0.42, h: t.r * 0.8 * k }); }
  return out;
}
/** phys: createPhysics(). Returns { gates: { id: { open, list, set(open) } }, basket: { y, set(y) }, shell: the bark of the Eldest }. */
export function buildSolids(phys) {
  let tag = 'land'; const shell = []; const box = (o) => { const c = phys.box(o); c.tag = tag; return c; }, cyl = (o) => { const c = phys.cyl(o); c.tag = tag; return c; }, W = { surface: 'wood' }, g = (x, z) => phys.terrain(x, z), gate = {};
  /** Something long that slopes from a to b: a and b are [x, z], ya and yb the heights of its top there. */
  const ramp = (a, b, ya, yb, w, { over = 0, ...more } = {}) => { const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz), u = (yb - ya) / (l || 1) * over; return box({ x: (a[0] + b[0]) / 2, z: (a[1] + b[1]) / 2, hx: w / 2, hz: l / 2 + over, ry: Math.atan2(dx, dz), y0: Math.min(ya, yb) - 0.35, y1: ya - u, y1b: yb + u, ...W, ...more }); };
  /** A piece of a ring round (X, Z): from angle p to q, ya and yb its top at either. */
  const arc = (X, Z, r0, r1, p, q, ya, yb, more) => { if (q < p) [p, q, ya, yb] = [q, p, yb, ya]; const n = Math.max(1, Math.ceil((q - p) / 0.16)), out = []; for (let i = 0; i < n; i++) { const a = lerp(p, q, (i + 0.5) / n), u = lerp(ya, yb, i / n), v = lerp(ya, yb, (i + 1) / n), hz = (q - p) / n * r1 / 2; out.push(box({ x: X + Math.cos(a) * (r0 + r1) / 2, z: Z + Math.sin(a) * (r0 + r1) / 2, hx: (r1 - r0) / 2, hz: hz + 0.02, ry: -a, y0: Math.min(u, v) - 0.4, y1: u, y1b: v, ...W, ...more })); } return out; };
  const rail = (a, b, h = 1.15) => ramp([a[0], a[2]], [b[0], b[2]], a[1] + h, b[1] + h, 0.16, { y0: Math.min(a[1], b[1]) - 0.3, over: 0.04, sharp: true });

  // ---- trunks, their roots, and the roots that lie about
  for (const t of [...TREES, { id: 'eldest', ...ELDEST }]) { const y = g(t.x, t.z); if (t.id !== 'eldest') cyl({ x: t.x, z: t.z, r: t.r, y0: -5, y1: 62, cam: true, ...W }); for (const { a, l, w, h } of lobesOf(t)) { const c = Math.cos(a), s = Math.sin(a), p = t.r - 0.6, q = t.r + l; ramp([t.x + c * p, t.z + s * p], [t.x + c * q, t.z + s * q], y + h, g(t.x + c * q, t.z + s * q) + 0.12, w, { y0: -2 }); } }
  for (const p of ROOTS) for (let i = 1; i < p.length; i++) { const [ax, az, ar] = p[i - 1], [bx, bz, br] = p[i]; ramp([ax, az], [bx, bz], g(ax, az) + ar * 0.78, g(bx, bz) + br * 0.78, (ar + br) * 0.78, { over: 0.25, y0: -2 }); }
  { // the great root, with an arch where it has not quite grown together
    const w = WALL.hw * 2 - 0.5; gate.longswing = []; for (let i = 1; i < WALL.pts.length; i++) {
      const a = WALL.pts[i - 1], b = WALL.pts[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]), at = (k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)], along = (q) => ((q.x - a[0]) * (b[0] - a[0]) + (q.z - a[1]) * (b[1] - a[1])) / (l * l), arch = ARCHES.find((q) => { const t = along(q), [x, z] = at(t); return t > 0 && t < 1 && Math.hypot(q.x - x, q.z - z) < 2; }), S = { y0: -3, cam: true };
      if (!arch) { ramp(a, b, WALL.h, WALL.h, w, { ...S, over: 1 }); continue; } const t = along(arch), e = arch.w / 2 / l; ramp(a, at(t - e), WALL.h, WALL.h, w, S); ramp(at(t + e), b, WALL.h, WALL.h, w, S); ramp(at(t - e), at(t + e), WALL.h, WALL.h, w, { ...S, y0: FLOOR + arch.h }); gate.longswing.push(ramp(at(t - e), at(t + e), FLOOR + arch.h, FLOOR + arch.h, 0.5, { y0: -1, cam: true }));
    }
  }
  // ---- everything round you stand on up there, the climb, caps
  DECKS.forEach(([x, y, z, r], i) => { tag = DECKINFO[i].of === 'town6' ? 'stay' : 'land'; cyl({ x, z, r, y0: y - 0.5, y1: y, cam: true, ...W }); }); tag = 'land'; for (const [x, y, z, r] of CLIMBSHELVES) cyl({ x, z, r, y0: y - 0.5, y1: y, cam: true, ...W });
  CAPS.forEach(([x, y, z, r], i) => { cyl({ x, z, r, y0: y - 0.8, y1: y, cam: CAPINFO[i].roof, surface: 'cap' }); if (y > 3 && Math.hypot(x - ELDEST.x, z - ELDEST.z) > 30) cyl({ x, z, r: r * 0.24, y0: -1, y1: y - 0.6, cam: true, ...W }); });
  box({ x: ELDEST.x, z: -86, hx: 1.6, hz: 1.9, y0: 45.4, y1: 46, ...W });          // the sill of the crown's door

  // ---- Stay
  tag = 'stay'; { const s = STREET, h = s.hole; arc(s.x, s.z, h.r1, s.r1, 0, TAU, s.y, s.y, { cam: true }); arc(s.x, s.z, s.r0 - 0.3, h.r1 + 0.02, h.a1, h.a0 + TAU, s.y, s.y, { cam: true }); }
  for (const [p, q, u, v] of STAIR.flights) arc(STAIR.x, STAIR.z, STAIR.ri - 0.2, STAIR.ro, p, q, u, v);
  for (const r of RAILS) rail(r.a, r.b);
  for (const b of BRIDGES) ramp([b.a[0], b.a[2]], [b.b[0], b.b[2]], b.a[1], b.b[1], b.w, { over: 0.35 });
  { const b = NEARLYBRIDGE, p = b.a.map((v, i) => lerp(v, b.b[i], b.gap)), xz = (q) => [q[0], q[2]], dx = b.b[0] - b.a[0], dz = b.b[2] - b.a[2], l = Math.hypot(dx, dz), side = (q, s) => [q[0] + dz / l * s, q[1], q[2] - dx / l * s], s = b.w / 2 + 0.02; ramp(xz(b.a), xz(p), b.a[1], p[1], b.w);
    gate.bridge = [ramp(xz(p), xz(b.b), p[1], b.b[1], b.w, { over: 0.2 }), rail(side(p, s), side(b.b, s)), rail(side(p, -s), side(b.b, -s))]; gate.longswing.push(rail(side(b.a, s), side(b.a, -s), 1.3));
    const d = L.deckOf('nearly'), a = Math.atan2(22.9 - d.z, 38.4 - d.x), q = (o) => [d.x + Math.cos(a + o) * (d.r - 0.1), d.y, d.z + Math.sin(a + o) * (d.r - 0.1)]; gate.longswing.push(rail(q(-0.42), q(0), 1.3), rail(q(0), q(0.42), 1.3)); }
  { // Auntie Burr's, a room with a door and two windows on the square; a roof over it
    const h = HOUSE, t = h.wall, x0 = h.x - h.w / 2, x1 = h.x + h.w / 2, z0 = h.z - h.d / 2, z1 = h.z + h.d / 2, C = { y0: h.y - 0.4, y1: h.y + h.h, cam: true, ...W }, wall = (a, b, c, d, more) => box({ x: (a + b) / 2, z: (c + d) / 2, hx: (b - a) / 2, hz: (d - c) / 2, ...C, ...more }), [dx, dw, , dh] = h.door;
    wall(x0, x0 + t, z0, z1); wall(x1 - t, x1, z0, z1); wall(x0, x1, z0, z0 + t); for (const c of [wall(x0, dx - dw / 2, z1 - t, z1), wall(dx + dw / 2, x1, z1 - t, z1), wall(dx - dw / 2, dx + dw / 2, z1 - t, z1, { y0: h.y + dh })]) c.clear = true;
    box({ x: h.x, z: h.z, hx: h.w / 2 + 0.3, hz: h.d / 2 + 0.3, y0: h.y + h.h, y1: h.y + h.h + 0.25, roof: h.roof, cam: true, ...W });
  }
  for (const h of HUTS) box({ x: h.x, z: h.z, hx: h.w / 2, hz: h.d / 2, ry: h.front, y0: h.y - 0.4, y1: h.y + h.h, roof: h.roof, cam: true, ...W });
  // root arches over your head: nobody touches them, but the lens keeps out of them
  for (const l of ARCHROOTS) for (let i = 1; i < l.length; i++) for (let k = 0, n = Math.ceil(Math.hypot(l[i][0] - l[i - 1][0], l[i][2] - l[i - 1][2]) / 1.4); k < n; k++) { const [x, y, z, r] = l[i].map((v, q) => lerp(l[i - 1][q], v, (k + 0.5) / n)); box({ x, z, hx: r * 0.86, hz: r * 0.86, ry: Math.atan2(l[i][0] - l[i - 1][0], l[i][2] - l[i - 1][2]), y0: y - r, y1: y + r * 1.15, ghost: true }); }
  const basket = { y: BASKET.y0 }; { const q = BASKET, c = cyl({ x: q.x, z: q.z, r: q.r, y0: q.y0 - 0.3, y1: q.y0, ...W }); basket.set = (y) => { basket.y = y; c.y1 = c.y1b = y; c.y0 = y - 0.3; }; for (const k of [-1, 1]) box({ x: q.x, z: q.z + k * q.r, hx: q.r, hz: 0.08, y0: 23.7, y1: 25.1, sharp: true, ...W }); ramp([-48.7, q.z], [q.x - q.r + 0.2, q.z], 24, 24, 2.2, { over: 0.1 }); gate.basket = [box({ x: -48.6, z: q.z, hx: 0.08, hz: 1.7, y0: 23.7, y1: 25.2, sharp: true, ...W })]; }
  { const q = JETTY; box({ x: (q.x0 + q.x1) / 2, z: (q.z0 + q.z1) / 2, hx: (q.x1 - q.x0) / 2, hz: (q.z1 - q.z0) / 2, y0: q.y - 0.4, y1: q.y, cam: true, ...W }); }
  for (const s of SINGERS) for (const q of s.stones) cyl({ x: q.x, z: q.z, r: 0.4, y0: g(q.x, q.z) - 0.5, y1: g(q.x, q.z) + 1.5 });

  // ---- Underleaf and the Moss Ring
  tag = 'under'; for (const [x, z, r] of MOSS.stumps) cyl({ x, z, r, y0: 0, y1: g(x, z) + 0.55, ...W }); for (const [x, z] of LAMPPOSTS) cyl({ x, z, r: 0.12, y0: 0, y1: g(x, z) + 3, ...W });
  for (const s of STALLS) box({ x: s.x, z: s.z, hx: s.w / 2, hz: s.d / 2, ry: s.front, y0: 0, y1: g(s.x, s.z) + 1.05, ...W }); for (const h of UNDERHOUSES) cyl({ x: h.x, z: h.z, r: h.r, y0: 0, y1: g(h.x, h.z) + h.h, cam: true, ...W });
  { const t = TENT, c = Math.cos(t.front), s = Math.sin(t.front), y = g(t.x, t.z), at = (u, v) => [t.x + c * u + s * v, t.z - s * u + c * v], w = t.w / 2, d = t.d / 2, wall = (p, q) => { ramp(at(...p), at(...q), y + t.h, y + t.h, 0.16, { y0: 0, cam: true, over: 0.08 }).clear = true; }; wall([-w, -d], [w, -d]); wall([-w, -d], [-w, d]); wall([w, -d], [w, d]); wall([-w, d], [-t.open / 2, d]); wall([t.open / 2, d], [w, d]); }

  { // ---- the Eldest: a shell with two doors in it, three halls and the jar room one over the other, and an open stair along the east wall
    const { x, z, r, r1, top } = ELDEST, n0 = phys.solids.length, H = HALLSTAIR, [e, c] = DOORS, [he, hc] = DOORS.map((d) => d.w / 2 / 12.8), S = { cam: true, ...W }, s = Math.PI / 2, piece = (a, h, y0, y1) => arc(x, z, r1, r, a - h, a + h, y1, y1, { ...S, y0 }); tag = 'land';
    arc(x, z, r1, r, -s + hc, s - he, top, top, { ...S, y0: -4 }); arc(x, z, r1, r, s + he, TAU - s - hc, top, top, { ...S, y0: -4 }); piece(s, he, e.y + e.h, top); piece(-s, hc, -4, c.y); piece(-s, hc, c.y + c.h, top); tag = 'under'; gate.eldest = piece(s, he, -4, e.y + e.h); gate.crown = piece(-s, hc, c.y, c.y + c.h); shell.push(...phys.solids.slice(n0));
    const at = (a, q, y) => [x + Math.cos(a) * q, y, z + Math.sin(a) * q], opens = ['ring2', 'ring3', 'jarroom'];
    HALLS.forEach((h, i) => {
      const y1 = h.y + 0.02, F = { ...S, y0: h.y - (i ? 0.6 : 4) }, p = H.a1 - H.hole; cyl({ x, z, r: H.ri, y0: i ? h.y - 1 : -4, y1, ...S }); arc(x, z, H.ri - 0.1, r1 + 0.2, i ? H.a1 : 0, i ? p + TAU : TAU, y1, y1, F);
      if (i) { for (let k = 0; k < 5; k++) rail(at(lerp(p, H.a1, k / 5), H.ri - 0.08, h.y), at(lerp(p, H.a1, (k + 1) / 5), H.ri - 0.08, h.y)); rail(at(p, H.ri - 0.08, h.y), at(p, H.ro, h.y)); } if (i > 2) return;
      const up = HALLS[i + 1].y, n = 20, y = (k) => lerp(h.y, up, k / n); arc(x, z, H.ri, r1 + 0.1, H.a0, H.a1, h.y + 0.05, up + 0.02); for (let k = 0; y(k) < up - 0.4; k++) rail(at(lerp(H.a0, H.a1, k / n), H.ri + 0.06, y(k)), at(lerp(H.a0, H.a1, (k + 1) / n), H.ri + 0.06, y(k + 1)));
      const a = at(H.a0, H.ri - 0.1, 0), b = at(H.a0, r1, 0); gate[opens[i]] = [ramp([a[0], a[2]], [b[0], b[2]], h.y + 3.4, h.y + 3.4, 0.3, { y0: h.y - 0.3, cam: true })];
    });
    const j = GREATJAR; cyl({ x: j.x, z: j.z, r: j.r, y0: j.y - 0.2, y1: j.y + j.h, cam: true }).clear = true;
  }
  /** An open gate is gone, but for the last four metres of the Nearly Bridge: those are only there once it is open. */
  const gates = {}; for (const [id, list] of Object.entries(gate)) { const there = id === 'bridge'; gates[id] = { open: false, list, set(open) { this.open = !!open; for (const c of list) c.on = there === !!open; } }; gates[id].set(false); }
  return { gates, basket, shell };
}
