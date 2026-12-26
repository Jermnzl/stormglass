// Everything in layout.js that can be stood on, walked into or shut, as collision. No pictures here: the builders draw on exactly these shapes.
import * as L from './layout.js';
import { clamp, lerp } from '../world/util.js';

const { HOUSES, STALL, SPANS, BRIDGE, SHIPS, HARBOUR, BOLTS, CAGE, BLACKTREES, GLASS, PLINTH, PAPERTREES, HEDGE, LAMP, ANNE, ANNE2, SQUARE, SINGERS, fromShip, aboard } = L;
/** Half the width of a ship's deck, `along` metres from its middle: full as far as 0.3 of the length, then it runs to a point. */
export const beam = (s, along) => (s.w / 2) * (along > s.l * 0.28 ? Math.sqrt(Math.max(0, 1 - ((along - s.l * 0.28) / (s.l * 0.24)) ** 2)) : along < -s.l * 0.42 ? 0.86 : 1);
/** Height of the stern castle's roof, for whoever stands on it. */
export const cabinTop = (s) => s.deck + s.cabin.h + 0.25;

/** phys: createPhysics(). Returns { gates: { id: { open, set(open) } }, anne: { wreck, lamp } (lists of solids of the ship at either berth) }. */
export function buildSolids(phys) {
  /** Something long that slopes from a to b: a and b are [x, z], ya and yb the heights of its top there. */
  const ramp = (a, b, ya, yb, w, more = {}) => { const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz), e = more.over || 0; return phys.box({ x: (a[0] + b[0]) / 2, z: (a[1] + b[1]) / 2, hx: w / 2, hz: l / 2 + e, ry: Math.atan2(dx, dz), y0: Math.min(ya, yb) - 0.3, y1: ya, y1b: yb, ...more }); };
  const rail = (a, b, ya, yb, off, high, thick = 0.16, y0 = -0.4) => { const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1, nx = -dz / l * off, nz = dx / l * off; return ramp([a[0] + nx, a[1] + nz], [b[0] + nx, b[1] + nz], ya + high, yb + high, thick, { y0: Math.min(ya, yb) + y0, surface: 'wood' }); };
  const g = (x, z) => phys.terrain(x, z);

  // ---- Hush
  for (const h of HOUSES) { const y = g(h.x, h.z); if (h.round) phys.cyl({ x: h.x, z: h.z, r: Math.min(h.w, h.d) / 2, y0: y - 1, y1: y + h.h + h.roof * 0.6, cam: true }); phys.box({ x: h.x, z: h.z, hx: h.w / 2 * (h.round ? 0.94 : 1), hz: h.d / 2 * (h.round ? 0.94 : 1), ry: h.front, y0: y - 1, y1: y + h.h, roof: h.roof, cam: true }); }
  phys.box({ x: STALL.x, z: STALL.z, hx: STALL.w / 2, hz: STALL.d / 2, ry: STALL.ry, y0: 7, y1: g(STALL.x, STALL.z) + 0.95, surface: 'wood' }); phys.cyl({ x: SQUARE.pole.x, z: SQUARE.pole.z, r: SQUARE.pole.r, y0: 7, y1: 8 + SQUARE.pole.h, cam: true });
  // ---- planks, keels, gangways, the bridge
  for (const s of SPANS) for (let i = 1; i < s.pts.length; i++) { const a = s.pts[i - 1], b = s.pts[i], A = [a[0], a[2]], B = [b[0], b[2]]; ramp(A, B, a[1], b[1], s.w, { over: 0.15, surface: s.kind === 'stair' ? 'stone' : 'wood', ...(s.kind === 'stair' && { y0: 22, cam: true }) }); if (s.rail && Math.abs(a[1] - b[1]) > 0.05) for (const k of [-1, 1]) rail(A, B, a[1], b[1], k * (s.w / 2 + 0.02), 0.95); }
  for (const p of BRIDGE.parts) ramp([p.a[0], p.a[2]], [p.b[0], p.b[2]], p.a[1], p.b[1], p.loose ? BRIDGE.w * 0.72 : BRIDGE.w, { y0: Math.min(p.a[1], p.b[1]) - BRIDGE.thick, over: p.loose ? 0 : 0.1 });
  // ---- the fleet: decks in slices, so that the bow is a bow; bulwarks with a gap wherever a gangway comes in
  const box = HARBOUR; phys.box({ x: (box.x0 + box.x1) / 2, z: (box.z0 + box.z1) / 2, hx: (box.x1 - box.x0) / 2, hz: (box.z1 - box.z0) / 2, y0: 20, y1: box.y, cam: true });
  for (const s of SHIPS) {
    const at = (a, b) => fromShip(s, a, b), n = 7, bow = s.l * 0.28, y = s.deck, W = { surface: 'wood', y0: y - 4.2 };
    { const [x, z] = at((bow - s.l / 2) / 2, 0); phys.box({ x, z, hx: s.w / 2, hz: (bow + s.l / 2) / 2, ry: s.ry, y1: y, ...W }); }
    for (let i = 0; i < n; i++) { const a0 = lerp(bow, s.l * 0.5, i / n), a1 = lerp(bow, s.l * 0.5, (i + 1) / n), [x, z] = at((a0 + a1) / 2, 0); phys.box({ x, z, hx: Math.max(0.3, beam(s, (a0 + a1) / 2)), hz: (a1 - a0) / 2 + 0.03, ry: s.ry, y1: y, ...W }); }
    const clear = (a, b) => { const [x, z] = at(a, b); return !SPANS.some((q) => q.kind === 'gangway' && L.lineDist(q.pts.map((e) => [e[0], e[2]]), x, z) < q.w / 2 + 0.55 && q.pts.some((e) => Math.abs(e[1] - y) < 0.6)); }, side = [];
    for (let a = -s.l / 2; a < s.l * 0.49; a += 1) side.push(a); side.push(s.l * 0.505); for (const k of [-1, 1]) for (let i = 1; i < side.length; i++) { const a = side[i - 1], b = side[i], p = [a, k * (beam(s, a) - 0.1)], q = [b, k * (beam(s, b) - 0.1)]; if (clear((a + b) / 2, (p[1] + q[1]) / 2)) rail(at(...p), at(...q), y, y, 0, 0.8); }
    if (clear(-s.l / 2, 0)) rail(at(-s.l / 2 + 0.1, -s.w / 2 * 0.9), at(-s.l / 2 + 0.1, s.w / 2 * 0.9), y, y, 0, 0.8);
    for (const [a, h] of s.masts) { const [x, z] = at(a, 0); phys.cyl({ x, z, r: 0.34, y0: y - 1, y1: y + h, surface: 'wood' }); }
    if (s.cabin) { const c = s.cabin, w = s.w / 2 - 0.35, C = { y0: y - 0.5, y1: y + c.h, cam: true, surface: 'wood' }, wall = (a0, b0, a1, b1, m = {}) => { const [x, z] = at((a0 + a1) / 2, (b0 + b1) / 2); return phys.box({ x, z, hx: Math.abs(b1 - b0) / 2 + 0.12, hz: Math.abs(a1 - a0) / 2 + 0.12, ry: s.ry, ...C, ...m }); };
      wall(c.from + 0.1, -w, c.to, -w); wall(c.from + 0.1, w, c.to, w); wall(c.from + 0.1, -w, c.from + 0.1, w); wall(c.to, -w, c.to, -c.door / 2 - 0.12); wall(c.to, w, c.to, c.door / 2 + 0.12); wall(c.to, -c.door / 2, c.to, c.door / 2, { y0: y + 2.3 }); wall(c.from + 0.1, -w, c.to, w, { y0: y + c.h, y1: cabinTop(s) }); }
  }
  // ---- the Standing Lightning, the Paper Wood
  for (const [x, z, r] of BOLTS) phys.cyl({ x, z, r, y0: 26, y1: g(x, z) + 16 }); for (const [x, z, s] of BLACKTREES) phys.cyl({ x, z, r: 0.42 * s, y0: 26, y1: g(x, z) + 6 * s, surface: 'wood' }); for (const [x, z, s] of GLASS) phys.cyl({ x, z, r: 0.72 * s, y0: 26, y1: g(x, z) + 1.5 * s });
  phys.cyl({ x: PLINTH.x, z: PLINTH.z, r: PLINTH.r, y0: 26, y1: g(PLINTH.x, PLINTH.z) + PLINTH.h }); for (const [x, z, s] of PAPERTREES) phys.cyl({ x, z, r: 0.42 * s, y0: 32, y1: g(x, z) + 9 * s, surface: 'wood' });
  for (const s of SINGERS) for (const q of s.stones) phys.cyl({ x: q.x, z: q.z, r: 0.5, y0: (q.y ?? g(q.x, q.z)) - 0.5, y1: (q.y ?? g(q.x, q.z)) + 1.7 });
  // ---- First Light: a ring of stone with a door in it, a ceiling, and a great deal of tower on top
  const l = LAMP, R = l.r - l.wall / 2, half = Math.asin(l.door.w / 2 / R), n = 36; for (let i = 0; i < n; i++) { const w = (Math.PI * 2 - half * 2) / n, a = l.door.a + half + (i + 0.5) * w; phys.box({ x: l.x + Math.cos(a) * R, z: l.z + Math.sin(a) * R, hx: l.wall / 2, hz: R * Math.tan(w / 2) + 0.08, ry: -a, y0: 48, y1: l.ceiling, cam: true }); }
  const lintel = (y0, y1, more) => phys.box({ x: l.x + Math.cos(l.door.a) * R, z: l.z + Math.sin(l.door.a) * R, hx: l.wall / 2, hz: l.door.w / 2 + 0.05, ry: -l.door.a, y0, y1, cam: true, ...more }); lintel(l.floor + l.door.h, l.ceiling);
  phys.cyl({ x: l.x, z: l.z, r: l.r, y0: l.ceiling, y1: l.ceiling + 6, cam: true }); phys.cyl({ x: l.x, z: l.z, r: l.r * 0.72, y0: l.ceiling + 6, y1: l.top, cam: true });
  phys.cyl({ x: l.flame.x, z: l.flame.z, r: l.flame.r, y0: 51, y1: l.flame.y }); phys.box({ x: l.desk.x, z: l.desk.z, hx: l.desk.w / 2, hz: l.desk.d / 2, ry: l.desk.ry, y0: 51, y1: l.floor + 0.85, surface: 'wood' }); phys.cyl({ x: l.tea.x, z: l.tea.z, r: l.tea.r, y0: 51, y1: l.floor + 0.7, surface: 'wood' });
  phys.box({ x: l.book.x, z: l.book.z, hx: 0.5, hz: 0.35, ry: l.book.ry, y0: 51, y1: l.floor + 1.1, surface: 'wood' });
  // ---- the Patient Anne, at either end of her last voyage
  const berth = (b) => [phys.box({ x: b.x, z: b.z, hx: 1.9, hz: 6, ry: b.ry, y0: b.y - 2, y1: b.y + 1.5, surface: 'wood' })], anne = { wreck: berth(ANNE), lamp: berth(ANNE2) }; anne.wreck.push(ramp([-16, 94.6], [-19.4, 95], 4, ANNE.y + 1.5, 1.5, { over: 0.2, surface: 'wood' })); anne.lamp.push(ramp([73.4, -54.2], [72.9, -60.4], ANNE2.y + 1.5, LAMP.floor + 0.02, 1.6, { over: 0.2, surface: 'wood' })); for (const k in anne) for (const c of anne[k]) c.on = false;

  // ---- gates
  const s = SHIPS.find((q) => q.id === 'nobody'), c = s.cabin, [dx, dz] = fromShip(s, c.to, 0);
  const doors = {
    fleet: [phys.box({ x: dx, z: dz, hx: c.door / 2, hz: 0.14, ry: s.ry, y0: s.deck, y1: s.deck + 2.3, cam: true })],
    lightning: [phys.cyl({ x: CAGE.x, z: CAGE.z, r: CAGE.r, y0: 26, y1: 44 })], paperwood: [phys.cyl({ x: HEDGE.x, z: HEDGE.z, r: HEDGE.r, y0: 32, y1: 40 })],
    /* the storm round First Light pushes back whoever comes from outside: js/eye/place.js */ bridge: [], firstlight: [lintel(50, l.floor + l.door.h)],
  };
  const gates = {}; for (const [id, list] of Object.entries(doors)) gates[id] = { open: false, list, set(open) { this.open = !!open; for (const q of list) q.on = !open; } };
  return { gates, anne };
}
void clamp;
