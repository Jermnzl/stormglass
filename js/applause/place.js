// Mount Applause without its pictures: heights, collision, named points, zones, gates, places to fight, and what the Trophy Room does. js/applause/index.js puts the pictures on it; tests/applause_land.test.mjs runs on this alone.
import * as THREE from 'three';
import * as layout from './layout.js';
import { createPhysics } from '../world/physics.js';
const { P, BOUNDS, RIM, BOWL, TOWN, ROOM, LOCK, HALLS9, RIVERS, SHAFT, HOUSES, HUTS, BARN, TABLE, PLACES, NPCS, ABOUT, BENCH, FIGHTS, ZONES, LAP, along, way, terrainAt } = layout, RAD = Math.PI / 180, CELL = 1.5;
/** The winner's steps, [x, z, half wide, half deep, top], and the flight up to the bowl behind them. */
export const PODIUM = [[0, -20, 2.1, 2.3, 3], [-4.3, -20, 2.1, 2.3, 2], [4.3, -20, 2.1, 2.3, 1.2]], STAIRS = [[0, -15.2, 1.7, 2.6, 0, 3], [0, -24.1, 1.7, 2, 3, 5]], DISH = { x: 0, z: -32.4, r: 3.6, y: BOWL + 5 };
export const STATUE = { x: P(16, 73)[0], z: P(16, 73)[1], ry: PLACES.statue.ry + Math.PI, r: 1.5 }, GATE9 = { a0: -24, a1: -41, r: 43.2 }, HEAP = [2, 45, 2.7], KIOSKS = [[-8.6, 83.4], [4, 83.6], [41, 83.6], [63, 83.6]], WALLS9 = 9;

export function createPlace() {
  const nx = Math.ceil((BOUNDS.maxX - BOUNDS.minX) / CELL), W = nx + 1, field = { x0: BOUNDS.minX, z0: BOUNDS.minZ, cell: CELL, nx, nz: nx, W, H: W, h: new Float32Array(W * W), wade: new Float32Array(W * W) };
  for (let j = 0; j < W; j++) for (let i = 0; i < W; i++) { const x = BOUNDS.minX + i * CELL, z = BOUNDS.minZ + j * CELL, k = j * W + i; field.h[k] = terrainAt(x, z); field.wade[k] = Math.max(0, Math.hypot(x, z) - 168); }
  let below = false; const phys = createPhysics(field, { ...layout, terrainAt: undefined, levelAt: (x, z) => (below ? -199 : layout.levelAt(x, z)) }), player = new THREE.Vector3(0, -99, 0), at = phys.terrain, gates = {}, mark = (part, c) => { c.part = part; return c; };
  const box = (part, o) => mark(part, phys.box({ surface: 'stone', ...o })), cyl = (part, o) => mark(part, phys.cyl({ surface: 'stone', ...o })), polar = (a, r) => { const [x, z] = P(a, r); return { x, z, ry: a * RAD }; };
  const arc = (part, r, thick, a0, a1, y0, y1, step = 3, more) => { const n = Math.max(1, Math.ceil(Math.abs(a1 - a0) * RAD * r / step)), half = Math.abs(a1 - a0) * RAD / n / 2, l = []; for (let i = 0; i < n; i++) { const a = a0 + (i + 0.5) * (a1 - a0) / n, q = polar(a, r); l.push(box(part, { ...q, hx: Math.tan(half) * r + 0.05, hz: thick / 2, y0: typeof y0 === 'function' ? y0(q) : y0, y1: typeof y1 === 'function' ? y1(q) : y1, ...more })); } return l; };
  const gate = (id, list) => { gates[id] = { open: false, list, set(open) { this.open = !!open; for (const c of list) c.on = !open; } }; return list; };

  // ---- houses, huts, the barn
  for (const [a, r, hx, hz, h] of HOUSES) box('houses', { ...polar(a, r), hx, hz, y0: TOWN - 3, y1: TOWN + h, cam: true });
  for (const [a, r, hx, hz, h] of HUTS) { const q = polar(a, r); box('huts', { ...q, hx, hz, y0: -2, y1: at(...P(a, r + hz)) + h, cam: true, surface: 'wood' }); }
  { const [a, r, hx, hz, h] = BARN, q = polar(a, r), y = at(q.x, q.z); box('barn', { ...q, hx, hz, y0: -2, y1: y + h, cam: true, surface: 'wood' }); }
  // ---- First Place: its rail towards the sea, the statue, four stalls
  arc('rail', 86.2, 0.3, -30, 90, TOWN - 2, TOWN + 1.05, 3, { sharp: true }); cyl('statue', { x: STATUE.x, z: STATUE.z, r: STATUE.r, y0: TOWN - 1, y1: TOWN + 6 }); for (const [a, r] of KIOSKS) box('kiosks', { ...polar(a, r), hx: 1.5, hz: 0.8, y0: TOWN - 1, y1: TOWN + 2.6 });
  // ---- Also Ran: the long table and its benches, the kitchen's counter
  { const { a0, a1, r } = TABLE, n = 5; for (let i = 0; i < n; i++) { const a = a0 + (i + 0.5) * (a1 - a0) / n, q = polar(a, r), y = at(q.x, q.z), hx = Math.abs(a1 - a0) * RAD * r / n / 2; box('table', { ...q, hx, hz: 0.55, y0: 0, y1: y + 0.82, surface: 'wood' }); for (const s of [1, -1]) { const b = polar(a, r + s * 1.05); box('table', { ...b, hx, hz: 0.2, y0: 0, y1: y + 0.45, surface: 'wood', sharp: true }); } } }
  // ---- the rim: nobody climbs down into the Bowl but through the gate; the heap that everybody walks round
  arc('unseen', GATE9.r, 0.5, GATE9.a0, 360 + GATE9.a1, BOWL, RIM + 6, 3, { sharp: true }); gate('gate', arc('unseen', GATE9.r, 0.5, GATE9.a1, GATE9.a0, BOWL, RIM + 6, 3, { sharp: true })); for (const a of [GATE9.a0, GATE9.a1]) cyl('gate', { ...polar(a, GATE9.r), r: 1, y0: BOWL, y1: RIM + 8 });
  const heap = cyl('heap', { ...polar(HEAP[0], HEAP[1]), r: HEAP[2], y0: RIM - 6, y1: RIM + 2.4 }); gates.heap = { open: false, list: [heap], set(open) { heap.on = !open; } };
  // ---- the Bowl: the winner's steps, the stairs, the dish, a wall round the sand with a way in
  for (const [x, z, hx, hz, h] of PODIUM) box('podium', { x, z, hx, hz, y0: BOWL - 1, y1: BOWL + h }); for (const [x, z, hx, hz, a, b] of STAIRS) box('podium', { x, z, hx, hz, y0: BOWL - 1, y1: BOWL + b, y1b: BOWL + a }); box('podium', { x: 0, z: -27.4, hx: 2.6, hz: 1.4, y0: BOWL - 1, y1: BOWL + 5 }); cyl('dish', { x: DISH.x, z: DISH.z, r: DISH.r, y0: BOWL - 1, y1: DISH.y + 1.3, sharp: true });
  for (const b of BENCH) box('bench', { x: b.x - Math.sin(b.ry) * 0.5, z: b.z - Math.cos(b.ry) * 0.5, ry: b.ry, hx: 1.2, hz: 0.3, y0: BOWL - 1, y1: BOWL + 0.48, sharp: true });

  /* ---------------------------------------------------------------- the Trophy Room */
  const next9 = (i) => HALLS9[i + 1], floors = [], wall = (x0, x1, z0, z1, y0, y1, more) => box('room', { x: (x0 + x1) / 2, z: (z0 + z1) / 2, hx: Math.abs(x1 - x0) / 2, hz: Math.abs(z1 - z0) / 2, y0, y1, cam: true, ...more }), floor = (x0, x1, z0, z1, y) => { floors.push([x0, x1, z0, z1, y]); return wall(x0, x1, z0, z1, y - 1.5, y, { cam: false }); }, T = 1.2, D = 2.6 /* half a doorway */;
  const rivers = {}; for (const [id, q] of Object.entries(RIVERS)) { const crust = wall(-q.w, q.w, q.z - q.h, q.z + q.h, ROOM - 1.5, ROOM, { cam: false }), air = [1, -1].map((s) => wall(-q.w, q.w, q.z + s * q.h - 0.2, q.z + s * q.h + 0.2, ROOM - 2, ROOM + 5, { cam: false, part: 'unseen' })); rivers[id] = { ...q, crust, air, state: 'lava' }; }
  HALLS9.forEach((h, i) => {
    const [x0, x1] = h.x, [z0, z1] = h.z, y = h.y, top = ROOM + LOCK + WALLS9, cuts = Object.values(RIVERS).filter((r) => r.z > z0 && r.z < z1).map((r) => [r.z - r.h, r.z + r.h]).sort((a, b) => b[0] - a[0]);
    if (h.id === 'stair') { floor(x0, x1, SHAFT.z + SHAFT.r, z1, ROOM); floor(x0, x1, z0, SHAFT.z - SHAFT.r, ROOM + LOCK); for (const s of [1, -1]) wall(s * SHAFT.r, s * x1, SHAFT.z - SHAFT.r, SHAFT.z + SHAFT.r, ROOM - 2, top); wall(-SHAFT.r, SHAFT.r, SHAFT.z - SHAFT.r - 0.6, SHAFT.z - SHAFT.r, ROOM - 6, ROOM + LOCK, { cam: false }); } else { let z = z1; for (const [a, b] of cuts) { floor(x0, x1, b, z, y); z = a; } floor(x0, x1, z0, z, y); }
    wall(x0 - T, x0, z0 - T, z1 + T, ROOM - 2, top); wall(x1, x1 + T, z0 - T, z1 + T, ROOM - 2, top); for (const [z, open] of [[z1, i > 0], [z0, i < HALLS9.length - 1]]) { const o = z === z1 ? [z, z + T] : [z - T, z]; if (!open) wall(x0, x1, ...o, ROOM - 2, top); else { wall(x0, -D, ...o, ROOM - 2, top); wall(D, x1, ...o, ROOM - 2, top); wall(-D, D, ...o, (z === z0 && next9(i) ? next9(i).y : y) + 5, top); } }
    const next = HALLS9[i + 1]; if (next) { const y2 = i === 3 ? ROOM + LOCK : ROOM; floor(-D, D, next.z[1], z0, y2); for (const s of [1, -1]) wall(s * D, s * (D + T), next.z[1] + T, z0 - T, ROOM - 2, y2 + 6); }
  });
  /** What floats in the shaft: its floor is where you stand; the two sides that open. */
  const raft = cyl('unseen', { x: SHAFT.x, z: SHAFT.z, r: SHAFT.r, y0: ROOM - 4, y1: ROOM - 0.4 }), south = wall(-SHAFT.r, SHAFT.r, SHAFT.z + SHAFT.r - 0.3, SHAFT.z + SHAFT.r, ROOM - 2, ROOM + 5, { cam: false }), north = wall(-SHAFT.r, SHAFT.r, SHAFT.z - SHAFT.r, SHAFT.z - SHAFT.r + 0.3, ROOM + LOCK - 1, ROOM + LOCK + 5, { cam: false }); south.part = north.part = 'unseen';
  const room = {
    rivers, floors, k: 0, /** 'lava' it runs, 'empty' a trench, 'hard' a floor. */
    setRiver(id, state) { const r = rivers[id]; r.state = state; r.crust.on = state === 'hard'; for (const c of r.air) c.on = state !== 'hard'; room.onRiver?.(id, state); },
    /** How high the lava in the shaft stands, 0..1. Nobody walks in there: you ride. */ setLock(k) { room.k = k; raft.y1 = raft.y1b = ROOM - 0.4 + LOCK * k; room.onLock?.(k); },
  }; for (const id in rivers) room.setRiver(id, id === 'b' ? 'empty' : 'lava'); room.setLock(0);
  gate('race', []);

  /* ---------------------------------------------------------------- named points */
  const put = (p) => { const v = new THREE.Vector3(p.x, p.y ?? at(p.x, p.z), p.z); v.ry = p.ry || 0; return v; }, all = (o) => Object.fromEntries(Object.entries(o).map(([k, p]) => [k, put(p)])), four = (l) => l.map(([x, z, ry, y]) => put({ x, z, ry, y: y ?? undefined }));
  const points = {
    ...all(PLACES), spawn: put(PLACES.landing), npc: all(NPCS), about: all(ABOUT), bench: Object.fromEntries(BENCH.map((b) => [b.id, put(b)])), stones: four(layout.STONES), chests: four(layout.CHESTS), shards: layout.SHARDS.map(([x, z, y]) => { const v = put({ x, z, y: y ?? undefined }); v.y += 0.9; return v; }),
    valves: four(layout.VALVES), blossoms: four(layout.BLOSSOMS), shots: four(layout.SHOTS), levers: all(Object.fromEntries(Object.entries(layout.LEVERS).map(([k, p]) => [k, { ...p, y: ROOM }]))), wayout: put(layout.WAYOUT), townsfolk: layout.TOWNSFOLK.map(([a, r, o]) => put({ ...polar(a, r), ry: a * RAD + o })), ranfolk: layout.RANFOLK.map(([a, r, o]) => put({ ...polar(a, r), ry: a * RAD + o })), diners: layout.DINERS.map(([a, s]) => { const v = put({ ...polar(a, TABLE.r + s * 1.05), ry: a * RAD + (s > 0 ? Math.PI : 0) }); return v; }), bathers: layout.BATHERS.map(([a, r]) => put({ ...polar(a, r), ry: a * RAD + a })),
  };
  /* ---------------------------------------------------------------- places to fight: level, room for two and for the lens */
  const mine = (x, z, y) => y ?? (Math.abs(x - player.x) + Math.abs(z - player.z) < 4 && player.y > -98 ? player.y : at(x, z)), pair = (a, b, more) => { const ry = Math.atan2(b.x - a.x, b.z - a.z), A = put({ ...a, ry }), B = put({ ...b, ry: ry + Math.PI }); return { mine: A, foe: B, center: put({ x: (a.x + b.x) / 2, z: (a.z + b.z) / 2, y: (A.y + B.y) / 2 }), ...more }; }, eyeA = new THREE.Vector3(), eyeB = new THREE.Vector3();
  function battleSpot(x, z, wild) {
    const y = mine(x, z); if (y < -20) { const h = HALLS9.reduce((a, b) => (Math.abs((b.z[0] + b.z[1]) / 2 - z) < Math.abs((a.z[0] + a.z[1]) / 2 - z) ? b : a)), q = { cups: [104, ROOM], first: [82.6, ROOM], fork: [47.6, ROOM], stair: z > 0 ? [9, ROOM] : [-9.4, ROOM + LOCK], top: [-33, ROOM + LOCK] }[h.id]; return pair({ x: -3.8, z: q[0], y: q[1] }, { x: 3.8, z: q[0], y: q[1] }); }
    for (const f of FIGHTS) if (f.mine && f.at(x, z, y)) return pair({ x: f.mine[0], z: f.mine[2] }, { x: f.foe[0], z: f.foe[2] });
    for (const reach of [12, 24, 40]) { let best = null, bs = 1e9; for (let d = 0; d <= reach && bs > d; d += 2) for (let k = 0, m = d ? Math.ceil(d * 1.5) + 3 : 1; k < m; k++) {
      const a = (k / m) * 6.2832 + d, cx = x + Math.cos(a) * d, cz = z + Math.sin(a) * d, cy = at(cx, cz); if (Math.abs(cy - y) > 6 || !phys.open(cx, cz, cy, 1.6, 0.7)) continue;
      for (let o = 0; o < 8; o++) { const w = o * 0.7854, ux = Math.sin(w), uz = Math.cos(w); let ok = true; for (const s of [-3.8, 3.8, -1.9, 1.9]) if (!phys.open(cx + ux * s, cz + uz * s, cy, Math.abs(s) > 3 ? 1.8 : 1.2, 0.9)) { ok = false; break; } if (!ok) continue; const eye = (q, b) => { eyeA.set(cx, cy + 1.4, cz); eyeB.set(cx - ux * b + uz * q, cy + 2.8, cz - uz * b - ux * q); return phys.raycastCamera(eyeA, eyeB) > 0.92 * eyeA.distanceTo(eyeB); }, sc = d + (eye(-4.6, 8) && eye(-6.5, 4) ? 0 : 7) + (eye(4.6, 8) ? 0 : 0.5); if (sc < bs) { bs = sc; best = [{ x: cx - ux * 3.8, z: cz - uz * 3.8 }, { x: cx + ux * 3.8, z: cz + uz * 3.8 }]; } }
    } if (best) return pair(...best); }
    const near = FIGHTS.filter((f) => f.mine).sort((a, b) => Math.hypot(a.mine[0] - x, a.mine[2] - z) - Math.hypot(b.mine[0] - x, b.mine[2] - z))[0]; return pair({ x: near.mine[0], z: near.mine[2] }, { x: near.foe[0], z: near.foe[2] });
  }
  /* ---------------------------------------------------------------- the race: once round the mountain, on whoever carries you */
  const line = layout.RACEMARKS.map((d) => { const p = way(d); return { x: p.x, y: at(p.x, p.z) + 1.4, z: p.z, ry: along(d), r: LAP.wide - 0.6, set() {} }; }), course = { id: 'klap', kind: 'mount', par: 52, start: { ...way(LAP.from), y: at(way(LAP.from).x, way(LAP.from).z), ry: along(LAP.from) }, line, shelves: [] };
  const zones = ZONES.map((z) => ({ ...z, contains: (x, q, y) => z.contains(x, q, mine(x, q, y)) }));
  return {
    layout, field, phys, solids: phys.solids, gates, room, player, points, zones, at, bounds: { ...BOUNDS }, firm: layout.FIRM, washed: 'landing', courses: { klap: course }, resolve: (pos, r = 0.4, velY = 0) => { below = pos.y < -20; return phys.resolve(pos, r, velY); }, raycastCamera: (a, b) => { below = a.y < -20; return phys.raycastCamera(a, b); }, hides: phys.hides, battleSpot,
    heightAt: (x, z) => { const y = mine(x, z); if (y > -20) return at(x, z); const d = phys.deck(x, z, y + 1.5, 0); return d > -98 ? d : y; },
    surfaceAt: (x, z) => { if (player.y < -20) return 'stone'; const d = phys.deck(x, z, player.y + 0.1); if (d > at(x, z) - 0.02) return phys.topHit?.surface || 'stone'; const r = Math.hypot(x, z); return r > 127 || r < 33 ? 'sand' : r > 100 && r < 118 ? 'dirt' : 'stone'; },
    zoneAt: (x, z, y) => zones.find((q) => q.contains(x, z, y)) || null, /** 'room' under the mountain, otherwise null. */ within: (p = player) => (p.y < -20 && p.y > -90 ? 'room' : null),
  };
}
