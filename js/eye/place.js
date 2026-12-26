// The Eye without its pictures: heights, collision, named points, zones, gates, places to fight. js/eye/index.js puts the pictures on it; the route test (tests/eye_route.mjs) runs on this alone.
// The land's height is ABYSS (-60) where there is no land. Under an island there is only air: you can fly there. Whoever falls ends in the sea of cloud at CLOUD, and the wind brings them back (js/core/player.js).
import * as THREE from 'three';
import * as layout from './layout.js';
import { createPhysics } from '../world/physics.js';
import { buildSolids } from './solids.js';
import { clamp, lerp } from '../world/util.js';

const { BOUNDS, CLOUD, ABYSS, PLACES, CIRCLE, STONES, SHARDS, CHESTS, NPCS, FALLS, WINDS, ZONES, TALL, RINGS, RACE, LEDGES, ISLANDS, SINGERS, FIGHTS, FIRM, VEIL, SHIPS, aboard } = layout, HEAD = 1.7;

export function createPlace() {
  const field = layout.buildField(), { x0, z0, cell, nx, nz, W, h, rim, under } = field, mix = (a, k, u, v) => (a[k] * (1 - u) + a[k + 1] * u) * (1 - v) + (a[k + W] * (1 - u) + a[k + W + 1] * u) * v, spot = { k: 0, u: 0, v: 0 };
  const find = (x, z) => { const fx = clamp((x - x0) / cell, 0, nx - 0.001), fz = clamp((z - z0) / cell, 0, nz - 0.001), i = fx | 0, j = fz | 0; spot.k = j * W + i; spot.u = fx - i; spot.v = fz - j; return spot; };
  /** The ground itself: exactly as the picture has it, and it ends where the picture ends. */
  const terrainAt = (x, z) => { const { k, u, v } = find(x, z); if (rim[k] > 3 || mix(rim, k, u, v) > 0) return ABYSS; const a = h[k], b = h[k + 1], c = h[k + W], d = h[k + W + 1]; if (Math.abs(a - d) < Math.abs(b - c)) return u > v ? a + (b - a) * u + (d - b) * v : a + (d - c) * u + (c - a) * v; return u + v < 1 ? a + (b - a) * u + (c - a) * v : d + (c - d) * (1 - u) + (b - d) * (1 - v); };
  const bellyAt = (x, z) => { const { k, u, v } = find(x, z); return mix(under, k, u, v); }, hollow = (x, z, y, top) => y < (top + bellyAt(x, z)) / 2;
  const phys = createPhysics(field, { ...layout, levelAt: () => CLOUD, terrainAt, hollow }), solids = buildSolids(phys), player = new THREE.Vector3(0, -99, 0);

  /** Like the ground anywhere else, but an island may also be over your head. */
  function resolve(pos, r = 0.4, velY = 0) {
    if (!solids.gates.bridge.open) { const dx = pos.x - VEIL.x, dz = pos.z - VEIL.z, d = Math.hypot(dx, dz), q = VEIL.r + r; if (d < q && d > q - 5) { pos.x = VEIL.x + (dx / d) * q; pos.z = VEIL.z + (dz / d) * q; } }
    const t = terrainAt(pos.x, pos.z); if (t > ABYSS && hollow(pos.x, pos.z, pos.y, t)) { const b = bellyAt(pos.x, pos.z) - HEAD; if (pos.y > b) pos.y = b; } return phys.resolve(pos, r, velY);
  }

  // ---- named points
  const put = (x, z, ry = 0, y) => { const v = new THREE.Vector3(x, y ?? Math.max(CLOUD, phys.terrain(x, z)), z); v.ry = ry; return v; };
  /** On whatever low thing lies there to be stood on. */
  const stand = (x, z, ry, y) => { if (y !== undefined && y !== null) return put(x, z, ry, y); const t = phys.terrain(x, z); return put(x, z, ry, Math.max(t, phys.deck(x, z, t + 0.6))); };
  const points = {}; for (const [k, p] of Object.entries(PLACES)) points[k] = stand(p.x, p.z, p.ry, p.y); points.circle = CIRCLE.map((p) => stand(p.x, p.z, p.ry)); points.pages = ['fleetPage', 'lightningPage', 'paperPage'].map((k) => points[k]);
  points.stones = STONES.map(([x, z, ry, y]) => stand(x, z, ry, y)); points.shards = SHARDS.map(([x, z, y]) => { const v = stand(x, z, 0, y); v.y += 0.9; return v; }); points.chests = CHESTS.map(([x, z, ry, y]) => stand(x, z, ry, y));
  points.npc = {}; for (const [k, p] of Object.entries(NPCS)) points.npc[k] = stand(p.x, p.z, p.ry, p.y); points.crowd = layout.CROWD.map(([x, z, ry]) => stand(x, z, ry));
  points.rings = RINGS.map(([x, y, z, ry]) => put(x, z, ry, y)); points.gates = RACE.gates.map(([x, y, z, ry]) => put(x, z, ry, y)); points.lamps = layout.LAMPS.map((l) => put(l.x, l.z, Math.atan2(-l.x, -l.z), l.y));
  points.ledges = {}; for (const [k, [x, z, ry]] of Object.entries(LEDGES)) points.ledges[k] = stand(x, z, ry, k === 'pages' ? SHIPS.find((s) => s.id === 'marigold').deck : null); points.islets = {}; for (const i of ISLANDS) if (i.islet) points.islets[i.id] = stand(i.lobes[0][0], i.lobes[0][1], 0);
  const singers = SINGERS.map((s) => ({ ...s, stones: s.stones.map((q) => ({ ...q, y: q.y ?? phys.terrain(q.x, q.z), model: null })) }));
  /** The storm that stands round First Light: a flyer is turned away before he runs into it (js/core/kite.js). */
  const walls = [{ ...VEIL, get on() { return !solids.gates.bridge.open; } }];

  const state = { /** The cloud stands high and she stands in it. */ storm: 0 };
  const zones = ZONES.map((z) => ({ id: z.id, name: z.name, spawns: z.spawns, contains: (x, q, y) => z.contains(x, q, y ?? (Math.abs(x - player.x) + Math.abs(q - player.z) < 4 && player.y > -90 ? player.y : undefined)) }));

  // ---- places to fight: level, room for two and for the lens
  const out = (x, y, z, ry) => { const v = new THREE.Vector3(x, y, z); v.ry = ry; return v; }, eyeA = new THREE.Vector3(), eyeB = new THREE.Vector3(), LEVEL = [[1, 90], [-4, 51.4], [-84, 11], [78, 26], [-40, -48], [10, -31]];
  function battleSpot(x, z) {
    const py = Math.abs(x - player.x) + Math.abs(z - player.z) < 5 ? player.y : Math.max(CLOUD, phys.terrain(x, z));
    for (const f of FIGHTS) if (f.at(x, z, py, state.storm > 0.5)) { const [ax, ay, az] = f.mine, [bx, by, bz] = f.foe, a = Math.atan2(bx - ax, bz - az); return { mine: out(ax, ay, az, a), foe: out(bx, by, bz, a + Math.PI), center: out((ax + bx) / 2, Math.max(ay, by), (az + bz) / 2, 0) }; }
    const base = phys.terrain(x, z); let best = null, bs = Infinity;
    if (base > ABYSS) for (const [tol, reach] of [[0.4, 12], [0.7, 24], [1, 34]]) {
      for (let d = 0; d <= reach && bs > d; d += 2) for (let k = 0, m = d ? Math.ceil(d * 1.6) + 3 : 1; k < m; k++) {
        const a = (k / m) * 6.2832 + d, cx = x + Math.cos(a) * d, cz = z + Math.sin(a) * d, cy = phys.terrain(cx, cz); if (Math.abs(cy - base) > 5 || !phys.open(cx, cz, cy, 1.6, tol)) continue;
        for (let o = 0; o < 8; o++) {
          const w = o * 0.7854, ux = Math.sin(w), uz = Math.cos(w); let ok = true; for (const s of [-3.5, 3.5, -1.8, 1.8]) if (!phys.open(cx + ux * s, cz + uz * s, cy, Math.abs(s) > 3 ? 1.2 : 1, tol)) { ok = false; break; } if (!ok) continue;
          const eye = (q, b) => { eyeA.set(cx, cy + 1.2, cz); eyeB.set(cx - ux * b + uz * q, cy + 2.6, cz - uz * b - ux * q); return phys.raycastCamera(eyeA, eyeB) > 0.92 * eyeA.distanceTo(eyeB); }, sc = d + (eye(-4.6, 8) && eye(-6.5, 4) ? 0 : 7) + (eye(4.6, 8) ? 0 : 0.5); if (sc < bs) { bs = sc; best = [cx, cz, ux, uz, w]; }
        }
      }
      if (best) break;
    }
    if (!best) { const p = LEVEL.slice().sort((a, b) => Math.hypot(a[0] - x, a[1] - z) - Math.hypot(b[0] - x, b[1] - z))[0]; best = [p[0], p[1], 1, 0, Math.PI / 2]; }
    const [cx, cz, ux, uz, w] = best, at = (s) => { const X = cx + ux * s, Z = cz + uz * s, t = phys.terrain(X, Z); return Math.max(t, phys.deck(X, Z, t + 0.2)); };
    return { mine: out(cx - ux * 3.5, at(-3.5), cz - uz * 3.5, w), foe: out(cx + ux * 3.5, at(3.5), cz + uz * 3.5, w + Math.PI), center: out(cx, at(0), cz, 0) };
  }
  /** Footsteps. */
  function surfaceAt(x, z) { const y = Math.abs(x - player.x) + Math.abs(z - player.z) < 3 ? player.y : 90, t = phys.terrain(x, z), d = phys.deck(x, z, y + 0.1); if (d > t - 0.02 && phys.topHit) return phys.topHit.surface; const { k, u, v } = find(x, z), i = k + Math.round(u) + Math.round(v) * W, id = ISLANDS[field.who[i]]?.id; return field.path[i] > 120 || id === 'strikes' || id === 'foot' || id === 'lamp' ? 'stone' : 'grass'; }
  const line = (list) => list.map((p) => ({ x: p.x, y: p.y, z: p.z, ry: p.ry, r: 2.4, set() {} })), from = (v) => ({ x: v.x, y: v.y, z: v.z, ry: v.ry });
  return {
    layout, field, phys, solids, player, points, zones, state, singers, walls, bellyAt, cloud: CLOUD, offEdge: layout.offEdge, edge: layout.EDGE, winds: WINDS.map((w) => ({ ...w })), updrafts: FALLS.map((f) => ({ id: f.id, x: f.x, z: f.z, r: f.r, top: f.top, y: CLOUD })), tallGrass: TALL.map(([x, z, r]) => ({ x, z, r })), firm: FIRM,
    rings: points.rings, courses: { hkite: { kind: 'kite', start: from(points.kiteStart), line: line(points.rings) }, isk: { kind: 'kite', start: from(points.raceStart), line: line(points.gates), par: RACE.par, /* the roads of wind hold their breath: they would only throw you back */ still: true } },
    bounds: { ...BOUNDS }, heightAt: phys.heightAt, resolve, raycastCamera: phys.raycastCamera, battleSpot, surfaceAt, slick: () => 0, zoneAt: (x, z, y) => zones.find((q) => q.contains(x, z, y)) || null, aboard,
    setAnne(where) { for (const k in solids.anne) for (const c of solids.anne[k]) c.on = k === where; },
  };
}
void lerp;
