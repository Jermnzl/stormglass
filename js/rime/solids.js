// Everything in layout.js that can be stood on, walked into or shut, as collision. No pictures here: the builders draw on exactly these shapes.
import * as L from './layout.js';
import { lerp } from '../world/util.js';

const { HOUSES, HATCHES, KITCHEN, VERANDA, SQUARE, WALL, FENCE, LAMPPOSTS, SHIPS, CHIMNEYS, STAIR, FIRS, PINES, CLAWS, PLOTS, TOWN, SCOPE, LIFT, HALLS, DOORS, STORE, DOWN, HEAD, SINGERS, fromShip } = L;
/** Half the width of a ship's deck, `along` metres from its middle: full as far as 0.28 of the length, then it runs to a point. */
export const beam = (s, along) => (s.w / 2) * (along > s.l * 0.28 ? Math.sqrt(Math.max(0, 1 - ((along - s.l * 0.28) / (s.l * 0.24)) ** 2)) : along < -s.l * 0.42 ? 0.86 : 1);
/** A house's chimney: [x, z, y of its foot (inside the roof), y of the pot]. */
export function chimneyOf(h) { const c = Math.cos(h.front), s = Math.sin(h.front), a = h.w * 0.3, y = h.y + h.h + h.roof; return [h.x + c * a, h.z - s * a, y - 0.7, y + (h.buried ? 1.5 : 1.2)]; }
/** The floor of a house in Tenpenny: the level of the street before its door. The streets are steep, so its walls go down further than that on one side. */
/** The snow before a house of Tenpenny, dx metres along its front from the middle. */
export const beforeOf = (p, dx) => L.heightAt(p.x + Math.cos(p.front) * dx + Math.sin(p.front) * (p.d / 2 + 0.6), p.z - Math.sin(p.front) * dx + Math.cos(p.front) * (p.d / 2 + 0.6));
/** Where its door is, along the front: on a slope at the upper end, and the floor is level with the snow there. So neither door nor window is ever half in the ground. */
export const doorOf = (p) => { const q = p.w * 0.26, a = beforeOf(p, q) - beforeOf(p, -q); return (Math.abs(a) > 0.4 ? Math.sign(a) : L.PLOTS.indexOf(p) % 2 ? -1 : 1) * q; };
export const floorOf = (p) => (p.id === 'scope' ? L.HIGH : p.id === 'shed' || p.id === 'branch' ? beforeOf(p, 0) : beforeOf(p, doorOf(p)));
/** A plank from the ice up to a deck: [[x, z, y], [x, z, y]]. */
export const plankOf = (s) => { const [a, k] = s.plank, p = fromShip(s, a, k * (s.w / 2 + 5)), q = fromShip(s, a, k * (s.w / 2 - 0.15)); return [[p[0], p[1], L.ICE], [q[0], q[1], s.deck]]; };

/** phys: createPhysics(). Returns { gates: { id: { open, set(open) } }, hill: solids that go when Old Nod gets up, lift: { y, set(y) } }. */
export function buildSolids(phys) {
  /** Something long that slopes from a to b: a and b are [x, z], ya and yb the heights of its top there. */
  const ramp = (a, b, ya, yb, w, more = {}) => { const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz), e = more.over || 0; return phys.box({ x: (a[0] + b[0]) / 2, z: (a[1] + b[1]) / 2, hx: w / 2, hz: l / 2 + e, ry: Math.atan2(dx, dz), y0: Math.min(ya, yb) - 0.3, y1: ya, y1b: yb, ...more }); };
  const g = (x, z) => phys.terrain(x, z), W = { surface: 'wood' }, hill = [], gate = {};

  // ---- Muffle
  for (const h of HOUSES) { if (h.id !== 'tansy') phys.box({ x: h.x, z: h.z, hx: h.w / 2, hz: h.d / 2, ry: h.front, y0: h.y - 1, y1: h.y + h.h, roof: h.roof, cam: true, ...W }); const [x, z, y0, y1] = chimneyOf(h); phys.cyl({ x, z, r: 0.42, y0, y1 }); }
  for (const [x, z, ry] of HATCHES) phys.box({ x, z, hx: 0.7, hz: 0.6, ry, y0: g(x, z) - 0.5, y1: g(x, z) + 0.3, ...W });
  { // Tansy's kitchen, a room; her roof over it
    const k = KITCHEN, t = k.wall, y0 = k.y - 1, y1 = k.y + k.h, C = { y0, y1, cam: true, ...W }, wall = (x0, x1, z0, z1, more) => phys.box({ x: (x0 + x1) / 2, z: (z0 + z1) / 2, hx: (x1 - x0) / 2, hz: (z1 - z0) / 2, ...C, ...more }), [dz, dw, dh] = k.door;
    wall(k.x0, k.x0 + t, k.z0, k.z1); wall(k.x0, k.x1, k.z0, k.z0 + t); wall(k.x0, k.x1, k.z1 - t, k.z1); for (const c of [wall(k.x1 - t, k.x1, k.z0, dz - dw / 2), wall(k.x1 - t, k.x1, dz + dw / 2, k.z1), wall(k.x1 - t, k.x1, dz - dw / 2, dz + dw / 2, { y0: k.y + dh })]) c.clear = true; /* one looks out of the window, and in */
    phys.box({ x: (k.x0 + k.x1) / 2, z: (k.z0 + k.z1) / 2, hx: (k.z1 - k.z0) / 2, hz: (k.x1 - k.x0) / 2, ry: Math.PI / 2, y0: y1, y1: y1 + 0.25, roof: 2.3, cam: true, ...W });
    phys.cyl({ x: k.table.x, z: k.table.z, r: k.table.r, y0, y1: k.y + 0.78, ...W }); phys.box({ x: k.bed.x, z: k.bed.z, hx: k.bed.w / 2, hz: k.bed.l / 2, y0, y1: k.y + 0.6, ...W }); phys.box({ x: k.range.x, z: k.range.z, hx: k.range.w / 2, hz: k.range.d / 2, y0, y1: k.y + 0.95 });
    gate.kitchen = [wall(k.x1 - t, k.x1, dz - dw / 2, dz + dw / 2, { y1: k.y + dh })];
  }
  phys.box({ x: VERANDA.x, z: VERANDA.z, hx: VERANDA.d / 2, hz: VERANDA.w / 2, y0: DOWN - 1, y1: VERANDA.y, ...W }); for (const k of [-1, 1]) phys.cyl({ x: VERANDA.x - VERANDA.d / 2 + 0.15, z: VERANDA.z + k * (VERANDA.w / 2 - 0.15), r: 0.12, y0: DOWN, y1: DOWN + 2.6, ...W });
  phys.cyl({ x: SQUARE.stove.x, z: SQUARE.stove.z, r: SQUARE.stove.r, y0: DOWN - 1, y1: DOWN + SQUARE.stove.h, cam: true }); for (const [x, z] of LAMPPOSTS) phys.cyl({ x, z, r: 0.14, y0: g(x, z) - 1, y1: g(x, z) + 3.1, ...W });
  { // the wall of ice, its gate, and the fence over the hill
    const q = WALL.gate, half = q.w / 2, I = { y0: -3, cam: true, surface: 'ice' }; for (let i = 1; i < WALL.pts.length; i++) { const [ax, az, ay] = WALL.pts[i - 1], [bx, bz, by] = WALL.pts[i]; if (q.z > az && q.z < bz) { const y = lerp(ay, by, (q.z - az) / (bz - az)); ramp([ax, az], [q.x, q.z - half], ay, y, WALL.thick, I); ramp([q.x, q.z + half], [bx, bz], y, by, WALL.thick, { ...I, over: 0.2 }); ramp([q.x, q.z - half], [q.x, q.z + half], y + 0.7, y + 0.7, WALL.thick, { ...I, y0: L.ICE + q.h }); gate.icewall = [phys.box({ x: q.x, z: q.z, hx: 0.3, hz: half, ...I, y1: L.ICE + q.h })]; } else ramp([ax, az], [bx, bz], ay, by, WALL.thick, { ...I, over: 0.35 }); }
    const f = FENCE, n = Math.round((f.z0 - f.z1) / 2); for (let i = 0; i < n; i++) { const z = f.z0 - (i + 0.5) * 2, bar = z > f.gap[0] && z < f.gap[1], ya = g(f.x, z - 1), yb = g(f.x, z + 1), b = phys.box({ x: f.x, z, hx: 0.14, hz: 1.02, y0: Math.min(ya, yb) - 1, y1: ya + f.h, y1b: yb + f.h, sharp: true, ...W }); hill.push(b); if (bar) gate.icewall.push(b); }
  }
  // ---- the Long White: ships with a bulwark, open where a plank comes up
  for (const s of SHIPS) {
    const at = (a, b) => fromShip(s, a, b), n = 7, bow = s.l * 0.28, y = s.deck, D = { ...W, y0: -1 }; { const [x, z] = at((bow - s.l / 2) / 2, 0); phys.box({ x, z, hx: s.w / 2, hz: (bow + s.l / 2) / 2, ry: s.ry, y1: y, cam: true, ...D }); }
    for (let i = 0; i < n; i++) { const a0 = lerp(bow, s.l * 0.5, i / n), a1 = lerp(bow, s.l * 0.5, (i + 1) / n), [x, z] = at((a0 + a1) / 2, 0); phys.box({ x, z, hx: Math.max(0.3, beam(s, (a0 + a1) / 2)), hz: (a1 - a0) / 2 + 0.03, ry: s.ry, y1: y, cam: true, ...D }); }
    const side = []; for (let a = -s.l / 2; a < s.l * 0.49; a += 1) side.push(a); side.push(s.l * 0.505); const rail = (p, q) => ramp(at(...p), at(...q), y + 0.8, y + 0.8, 0.16, { ...W, y0: y - 0.4 });
    for (const k of [-1, 1]) for (let i = 1; i < side.length; i++) { const a = side[i - 1], b = side[i]; if (s.plank && s.plank[1] === k && Math.abs((a + b) / 2 - s.plank[0]) < 1.3) continue; rail([a, k * (beam(s, a) - 0.1)], [b, k * (beam(s, b) - 0.1)]); } rail([-s.l / 2 + 0.1, -s.w * 0.43], [-s.l / 2 + 0.1, s.w * 0.43]);
    for (const [a, h] of s.masts) { const [x, z] = at(a, 0); phys.cyl({ x, z, r: 0.32, y0: y - 1, y1: y + h, ...W }); }
    if (s.plank) { const [p, q] = plankOf(s); ramp(p, q, p[2], q[2], 1.7, { ...W, over: 0.25, y0: -1 }); }
  }
  for (const c of CHIMNEYS) phys.cyl({ x: c.x, z: c.z, r: c.r, y0: g(c.x, c.z) - 1, y1: g(c.x, c.z) + c.h }); for (const [x, z] of FIRS) { phys.cyl({ x, z, r: 0.5, y0: 0, y1: g(x, z) + 7, ...W }); for (const [r, a, b] of [[1.7, 1.6, 4], [1, 4, 6.6]]) phys.box({ x, z, hx: r, hz: r, y0: g(x, z) + a, y1: g(x, z) + b, cam: true, ghost: true }); } /* the lens stays out of the branches */
  { // the horn, its stair, the rail, and the floor half-way
    const s = STAIR, da = (s.a1 - s.a0) / s.steps, wedge = (a, ri, ro, hz, y0, y1, more) => phys.box({ x: s.x + Math.cos(a) * (ri + ro) / 2, z: s.z + Math.sin(a) * (ri + ro) / 2, hx: (ro - ri) / 2, hz, ry: -a, y0, y1, surface: 'stone', ...more }); phys.cyl({ x: s.x, z: s.z, r: s.horn, y0: -1, y1: s.tip, cam: true });
    for (let i = 0; i < s.steps; i++) { const a = s.a0 + (i + 0.5) * da, y = lerp(s.y0, s.y1, (i + 0.5) / s.steps); wedge(a, s.ri - 0.1, s.ro, Math.abs(da) * s.ro / 2 + 0.03, i < 3 ? 0 : y - 0.3, y); if (i > 0) wedge(a, s.ro - 0.04, s.ro + 0.1, Math.abs(da) * s.ro / 2 + 0.04, y - 0.3, y + 1, { sharp: true, ...W }); }
    const h = s.hut, n = 14, db = (h.a1 - h.a0) / n; for (let i = 0; i < n; i++) { const a = h.a0 + (i + 0.5) * db; wedge(a, s.ri - 0.1, h.r, Math.abs(db) * h.r / 2 + 0.03, h.y - 0.3, h.y, W); wedge(a, h.r - 0.12, h.r + 0.04, Math.abs(db) * h.r / 2 + 0.04, h.y - 0.3, h.y + 1, { sharp: true, ...W }); }
    const end = (a, ri) => wedge(a, ri, h.r, 0.07, h.y - 0.3, h.y + 1, { sharp: true, ...W }); end(h.a1, s.ri - 0.1); end(h.a0, s.ro + 0.06); const c = h.cabin; phys.box({ x: s.x + Math.cos(c.a) * c.r, z: s.z + Math.sin(c.a) * c.r, hx: c.d / 2, hz: c.w / 2, ry: -c.a, y0: h.y - 0.2, y1: h.y + c.h, roof: 0.6, ...W });
  }
  // ---- the hill: trees, claws
  for (const [x, z, s] of PINES) { const c = phys.cyl({ x, z, r: 0.4 * s, y0: g(x, z) - 1, y1: g(x, z) + 6 * s, ...W }); if (L.nodAt(x, z) > 1) hill.push(c); } for (const c of CLAWS) hill.push(phys.cyl({ x: c.x, z: c.z, r: c.r, y0: 0, y1: g(c.x, c.z) + c.h, cam: true }));
  // ---- Tenpenny
  for (const p of PLOTS) phys.box({ x: p.x, z: p.z, hx: p.w / 2, hz: p.d / 2, ry: p.front, y0: 2, y1: floorOf(p) + p.h, roof: p.roof, cam: true, ...W }); /* columns, awnings and boards stand out from the fronts: the lens keeps clear of them too */ for (const p of PLOTS) if (p.id !== 'scope') { const o = p.d / 2 + 0.32; phys.box({ x: p.x + Math.sin(p.front) * o, z: p.z + Math.cos(p.front) * o, hx: p.w / 2 + 0.3, hz: 0.42, ry: p.front, y0: floorOf(p) - 1, y1: floorOf(p) + p.h + 1, cam: true, ghost: true }); }
  { const f = TOWN.fountain, y = g(f.x, f.z); phys.cyl({ x: f.x, z: f.z, r: f.r, y0: y - 1, y1: y + 0.75, cam: true }); phys.cyl({ x: f.x, z: f.z, r: 0.7, y0: y, y1: y + 3.4 }); }
  { // Orrin's stair: a rail wherever there is a drop, a landing at the top, and a parapet round the roof
    const s = SCOPE, { a, b, w } = s.stair, l = s.landing, h = PLOTS.find((p) => p.id === 'scope'), y = s.y, R = { ...W, y0: y - 0.4 }, rail = (x0, z0, x1, z1) => ramp([x0, z0], [x1, z1], y + 0.95, y + 0.95, 0.14, R); ramp([a[0], a[2]], [b[0], b[2]], a[1], b[1], w, { ...W, y0: 6, over: 0.1, cam: true }); phys.box({ x: l.x, z: l.z, hx: l.w / 2, hz: l.d / 2, y0: 6, y1: y, cam: true, ...W });
    for (const [z, x1] of [[a[2] - w / 2 - 0.05, b[0]], [a[2] + w / 2 + 0.05, h.x + h.w / 2]]) { const top = (x) => lerp(b[1], a[1], (x - b[0]) / (a[0] - b[0])); ramp([a[0], z], [x1, z], a[1] + 1, top(x1) + 1, 0.12, { ...W, y0: 6 }); }
    const x0 = h.x - h.w / 2, x1 = h.x + h.w / 2, z0 = h.z - h.d / 2, z1 = h.z + h.d / 2, lx0 = l.x - l.w / 2, lx1 = l.x + l.w / 2, lz = l.z - l.d / 2; rail(lx0, lz, b[0] + 0.1, lz); rail(lx0, lz, lx0, z0); if (lx0 > x0) rail(x0, z0, lx0, z0); rail(lx1, z0, x1, z0); rail(x1, z0, x1, z1); rail(x0, z1, x1, z1); rail(x0, z0, x0, z1); phys.cyl({ x: s.glass.x, z: s.glass.z, r: 0.45, y0: y - 0.2, y1: y + 1.3, ...W });
  }
  // ---- the lift: a cage with a door below, and a gangway from its top on to the head
  const lift = { y: LIFT.y0 }; {
    const q = LIFT, h = q.w / 2, B = { ...W }, z0 = q.z - h, z1 = q.z + h, side = (x, z, hx, hz, y0, y1, more) => { const b = phys.box({ x, z, hx, hz, y0, y1, ...B, ...more }); hill.push(b); return b; };
    const floor = side(q.x, q.z, h, h, q.y0 - 0.5, q.y0 + 0.02); lift.set = (y) => { lift.y = y; floor.y1 = floor.y1b = y + 0.02; floor.y0 = y - 0.3; }; for (const k of [-1, 1]) side(q.x + k * (h + 0.08), q.z, 0.1, h + 0.15, 5, q.y1 + 1.1); side(q.x, z0 - 0.08, h, 0.1, 5, q.y1 - 0.4); side(q.x, z1 + 0.08, h, 0.1, q.y0 + 2.7, q.y1 + 1.1); gate.lift = [side(q.x, z1 + 0.08, h, 0.1, 5, q.y0 + 2.7)];
    const b = q.bridge; side(b.x, (b.z0 + b.z1) / 2, b.w / 2, (b.z0 - b.z1) / 2 + 0.2, HEAD - 0.4, HEAD + 0.02); for (const k of [-1, 1]) side(b.x + k * (b.w / 2 + 0.05), (b.z0 + b.z1) / 2 + 0.6, 0.08, (b.z0 - b.z1) / 2 - 0.6, HEAD - 0.4, HEAD + 1);
  }
  for (const s of SINGERS) for (const q of s.stones) phys.cyl({ x: q.x, z: q.z, r: 0.45, y0: g(q.x, q.z) - 0.5, y1: g(q.x, q.z) + 1.7 });
  // ---- the Cold Store: floors, and a wall wherever one room does not lead into the next. Thick, and outside the rooms: nobody slides through
  const rooms = [...HALLS, ...DOORS], inside = (x, z) => rooms.some((r) => x > r.x0 && x < r.x1 && z > r.z0 && z < r.z1);
  for (const r of rooms) {
    phys.box({ x: (r.x0 + r.x1) / 2, z: (r.z0 + r.z1) / 2, hx: (r.x1 - r.x0) / 2 + 1.1, hz: (r.z1 - r.z0) / 2 + (r.out ? 0 : 1.1), y0: STORE - 2, y1: STORE, surface: r.id === 'tunnel' ? 'ice' : 'wood' });
    const h = r.h || 3.4, T = 1.1, side = (from, to, at, ...n) => { for (const over of h > 3.5 ? [false, true] : [false]) { let a = null; for (let u = from; u < to + 0.255; u += 0.25) { const shut = u <= to && inside(...at(Math.min(u + 0.125, to - 0.01), 0.3)) === over; /* the wall, and then what is over its doors */ if (shut && a === null) a = u; if (!shut && a !== null) { const m = (a + Math.min(u, to)) / 2, l = (Math.min(u, to) - a) / 2, [x, z] = at(m, T / 2); phys.box({ x, z, hx: n[0] ? T / 2 : l + 0.02, hz: n[0] ? l + 0.02 : T / 2, y0: over ? STORE + 3.4 : STORE - 1, y1: STORE + h, cam: true, surface: 'ice' }); a = null; } } } };
    side(r.z0, r.z1, (u, o) => [r.x0 - o, u], true); side(r.z0, r.z1, (u, o) => [r.x1 + o, u], true); side(r.x0, r.x1, (u, o) => [u, r.z0 - o]); if (!r.out) side(r.x0, r.x1, (u, o) => [u, r.z1 + o]);
    if (r.ry || r.id === 'to hall1') for (const x of [r.x0 + 0.5, r.x1 - 0.5]) phys.box({ x, z: (r.z0 + r.z1) / 2, hx: 0.4, hz: (r.z1 - r.z0) / 2, y0: STORE + 2.35, y1: STORE + 3.4, ghost: true, cam: true }); /* the lens would slip through under the top of an inner door and look out of the painted wall: here it stops, and only comes with you once you are through */
    if (r.out) { phys.box({ x: (r.x0 + r.x1) / 2, z: r.z1 - 2.25, hx: (r.x1 - r.x0) / 2 + 1.1, hz: 2.25, y0: STORE + 3.4, y1: STORE + 3.9, surface: 'wood' }); phys.box({ x: (r.x0 + r.x1) / 2, z: r.z1 - 4.4, hx: (r.x1 - r.x0) / 2 + 1.1, hz: 0.4, y0: STORE + 3.4, y1: STORE + 12 }); } /* the roof of the porch, and the hillside over its door: nobody drops in from above */
    if (r.gate) gate[r.gate] = [phys.box({ x: r.at[0], z: r.at[1], hx: (r.ry ? r.z1 - r.z0 : r.x1 - r.x0) / 2, hz: 0.2, ry: r.ry, y0: STORE - 1, y1: STORE + 3.4, cam: true, ...W })];
  }
  const gates = {}; for (const [id, list] of Object.entries(gate)) gates[id] = { open: false, list, set(open) { this.open = !!open; for (const c of list) c.on = !open; } };
  return { gates, hill, lift };
}
