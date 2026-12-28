// The Rime without its pictures: heights, collision, ice, named points, zones, gates, places to fight. js/rime/index.js puts the pictures on it; the route test (tests/rime_route.mjs) runs on this alone.
import * as THREE from 'three';
import * as layout from './layout.js';
import { createPhysics } from '../world/physics.js';
import { buildSolids } from './solids.js';
import { clamp, lerp } from '../world/util.js';

const { BOUNDS, SEA, STORE, PLACES, STONES, SHARDS, CHESTS, NPCS, ZONES, TALL, FIGHTS, FIRM, HALLS, DOORS, HOLES, FIGURE, RACE, SLIDES, SINGERS, CHIMNEYS, FIRS, HATCHES, QUEUE, KNOCKS, CROWD, TENCROWD, LIFT, wallX } = layout;
/** The maps of the sliding floors (engine5's), once they are there: { hall1: [strings], ... } */
const MAPS = await import('./halls.js').then((m) => m.MAPS || {}, () => ({}));

export function createPlace() {
  const field = layout.buildField(), { x0, z0, cell, nx, nz, W } = field, rooms = [...HALLS, ...DOORS], state = { /** Old Nod is up and about. */ up: false }, asleep = field.h, mix = (a, k, u, v) => (a[k] * (1 - u) + a[k + 1] * u) * (1 - v) + (a[k + W] * (1 - u) + a[k + W + 1] * u) * v, spot = { k: 0, u: 0, v: 0 };
  const find = (x, z) => { const fx = clamp((x - x0) / cell, 0, nx - 0.001), fz = clamp((z - z0) / cell, 0, nz - 0.001), i = fx | 0, j = fz | 0; spot.k = j * W + i; spot.u = fx - i; spot.v = fz - j; return spot; };
  /** The ground exactly as the picture has it: each square split along its flatter diagonal, and the holes for the kitchen and the store's two doors. */
  const terrainAt = (x, z) => { for (const q of HOLES) if (x > q.x0 && x < q.x1 && z > q.z0 && z < q.z1 && !(state.up && q.y === STORE)) return q.y; const { k, u, v } = find(x, z), h = field.h, a = h[k], b = h[k + 1], c = h[k + W], d = h[k + W + 1]; if (Math.abs(a - d) < Math.abs(b - c)) return u > v ? a + (b - a) * u + (d - b) * v : a + (d - c) * u + (c - a) * v; return u + v < 1 ? a + (b - a) * u + (c - a) * v : d + (c - d) * (1 - u) + (b - d) * (1 - v); };
  const roomAt = (x, z, m = 0) => { for (const r of rooms) if (x > r.x0 - m && x < r.x1 + m && z > r.z0 - m && z < r.z1 + m) return r; return null; };
  /** In the Cold Store the hill is far overhead, and what you stand on is the floor. m: a metre into the walls as well, or whoever is squeezed into one by a crate comes out on top of the hill. */
  const hollow = (x, z, y, _, m = 1) => { if (state.up || y < STORE - 1.5 || y > STORE + 9) return false; const r = roomAt(x, z, m); return !!r && y < STORE + (r.h || 3.4); };
  const phys = createPhysics(field, { ...layout, caveSdf: () => 9, levelAt: () => SEA, terrainAt, hollow }), solids = buildSolids(phys), player = new THREE.Vector3(0, -99, 0);
  /** 'store', 'kitchen' or null: outdoors. */
  const within = (p = player) => (hollow(p.x, p.z, p.y + 0.4, 0, 0) ? 'store' : layout.inKitchen(p.x, p.z, p.y) ? 'kitchen' : null);
  const heightAt = (x, z) => (within() === 'store' && roomAt(x, z) ? STORE : phys.terrain(x, z));

  /** Until the gate is open nobody gets past the wall, and nobody sails over it on a cloak from up the hill either. */
  function resolve(pos, r = 0.4, velY = 0) { if (!solids.gates.icewall.open && !hollow(pos.x, pos.z, pos.y, 0, 0)) { const w = wallX(pos.z) - 0.15 - r; if (pos.x > w && pos.x < w + 5) pos.x = w; } return phys.resolve(pos, r, velY); }

  // ---- named points
  const put = (x, z, ry = 0, y) => { const v = new THREE.Vector3(x, y ?? phys.terrain(x, z), z); v.ry = ry; return v; };
  /** On whatever low thing lies there to be stood on. */
  const stand = (x, z, ry, y) => { if (y !== undefined && y !== null) return put(x, z, ry, y); const t = phys.terrain(x, z); return put(x, z, ry, Math.max(t, phys.deck(x, z, t + 0.1))); };
  const points = {}; for (const [k, p] of Object.entries(PLACES)) points[k] = stand(p.x, p.z, p.ry, p.y); points.npc = {}; for (const [k, p] of Object.entries(NPCS)) points.npc[k] = stand(p.x, p.z, p.ry, p.y);
  points.stones = STONES.map(([x, z, ry, y]) => stand(x, z, ry, y)); points.shards = SHARDS.map(([x, z, y]) => { const v = stand(x, z, 0, y); v.y += 0.9; return v; }); points.chests = CHESTS.map(([x, z, ry, y]) => stand(x, z, ry, y));
  points.queue = QUEUE.map((p) => stand(p.x, p.z, p.ry)); points.knockRound = KNOCKS.map((p) => stand(p.x, p.z, p.ry)); points.hatches = HATCHES.map(([x, z, ry]) => stand(x + Math.sin(ry) * 1.5, z + Math.cos(ry) * 1.5, ry + Math.PI)); points.chimney = CHIMNEYS.map((c) => stand(c.stand[0], c.stand[1], Math.atan2(c.x - c.stand[0], c.z - c.stand[1]))); points.firs = FIRS.map(([x, z]) => stand(x - 1.9, z, 1.57));
  points.crowd = CROWD.map(([x, z, ry]) => stand(x, z, ry)); points.tencrowd = TENCROWD.map(([x, z, ry]) => stand(x, z, ry)); points.slideEnd = SLIDES.map((s) => put(s.at[0] - 1.6, s.at[2] + (s.to[1] + 0.5) * s.cell, -1.57, STORE)); points.gates = RACE.gates.map(([x, y, z, ry]) => put(x, z, ry)); points.rings = FIGURE.gates.map(([x, y, z, ry]) => put(x, z, ry, y));
  const singers = SINGERS.map((s) => ({ ...s, stones: s.stones.map((q) => ({ ...q, y: q.y ?? phys.terrain(q.x, q.z), model: null })) }));
  /** Where you are, for a question asked without a height: your own if it is about where you stand. */
  const mine = (x, z, y) => y ?? (Math.abs(x - player.x) + Math.abs(z - player.z) < 4 && player.y > -90 ? player.y : undefined), zones = ZONES.map((z) => ({ id: z.id, name: z.name, spawns: z.spawns, contains: (x, q, y) => z.contains(x, q, mine(x, q, y)) }));

  // ---- the ice, asked of the same grid as the picture
  function ice(x, z) { if (within() === 'store') return roomAt(x, z)?.id === 'tunnel' ? 'blue' : null; if (x < BOUNDS.minX || x > BOUNDS.maxX) return null; const { k, u, v } = find(x, z); if (mix(field.sea, k, u, v) > -0.3 || mix(field.snow, k, u, v) > 0) return null; return mix(field.grey, k, u, v) > 0 ? 'grey' : mix(field.blue, k, u, v) > 0 ? 'blue' : 'white'; }
  /** How well a sledge runs, 0..1: down the hill, best of all in the run; nowhere in the streets or on the flat. */
  function slick(x, z) { if (state.up || within()) return 0; const { k, u, v } = find(x, z), nod = mix(field.nod, k, u, v) / 255, run = 1 - clamp((layout.runDist(x, z) - 6) / 5); if (Math.max(nod, run) < 0.05 || mix(field.snow, k, u, v) < 0.4 || layout.offTown(x, z) < 0.6) return 0; return clamp(Math.max(nod * 0.88, run * 0.97)); }

  // ---- places to fight: level, room for two and for the lens
  const out = (x, y, z, ry) => { const v = new THREE.Vector3(x, y, z); v.ry = ry; return v; }, eyeA = new THREE.Vector3(), eyeB = new THREE.Vector3(), LEVEL = [[-64, 60.6], [-62, 26], [-72, 92], [-68, -6], [-20, 0], [40, 26], [66, -45], [62, -96], [-90, 62], [-46, 56], [66, 68], [87, 4], [66, -73.6]];
  function battleSpot(x, z) {
    const py = mine(x, z) ?? phys.terrain(x, z);
    for (const f of FIGHTS) if (f.at(x, z, py) && !(state.up && f.mine[1] >= STORE)) { const [ax, ay, az] = f.mine, [bx, by, bz] = f.foe, a = Math.atan2(bx - ax, bz - az), ya = ay ?? phys.terrain(ax, az), yb = by ?? phys.terrain(bx, bz); return { mine: out(ax, ya, az, a), foe: out(bx, yb, bz, a + Math.PI), center: out((ax + bx) / 2, (ya + yb) / 2, (az + bz) / 2, 0) }; }
    const base = phys.terrain(x, z); let best = null, bs = Infinity;
    for (const [tol, reach] of [[0.4, 14], [0.75, 24], [1.05, 40]]) {
      for (let d = 0; d <= reach && bs > d; d += 2) for (let k = 0, m = d ? Math.ceil(d * 1.6) + 3 : 1; k < m; k++) {
        const a = (k / m) * 6.2832 + d, cx = x + Math.cos(a) * d, cz = z + Math.sin(a) * d, cy = phys.terrain(cx, cz); if ((Math.abs(cy - base) > 5 && reach < 40) || !phys.open(cx, cz, cy, 1.6, tol)) continue; if (!solids.gates.icewall.open && (cx > wallX(cz) - 6) !== (x > wallX(z))) continue; const under = ice(cx, cz); if (under === 'grey') continue;
        for (let o = 0; o < 8; o++) {
          const w = o * 0.7854, ux = Math.sin(w), uz = Math.cos(w); let ok = true; for (const s of [-3.5, 3.5, -1.8, 1.8]) if (!phys.open(cx + ux * s, cz + uz * s, cy, Math.abs(s) > 3 ? 1.3 : 1, tol) || ice(cx + ux * s, cz + uz * s) === 'grey') { ok = false; break; } if (!ok) continue;
          const eye = (q, b) => { eyeA.set(cx, cy + 1.2, cz); eyeB.set(cx - ux * b + uz * q, cy + 2.6, cz - uz * b - ux * q); return phys.raycastCamera(eyeA, eyeB) > 0.92 * eyeA.distanceTo(eyeB); }, sc = d + (under === 'white' ? 3 : 0) + (eye(-4.6, 8) && eye(-6.5, 4) ? 0 : 7) + (eye(4.6, 8) ? 0 : 0.5); if (sc < bs) { bs = sc; best = [cx, cz, ux, uz, w]; }
        }
      }
      if (best) break;
    }
    if (!best) { const west = x < wallX(z), p = LEVEL.filter((q) => (q[0] < wallX(q[1])) === west).sort((a, b) => Math.hypot(a[0] - x, a[1] - z) - Math.hypot(b[0] - x, b[1] - z))[0]; best = [p[0], p[1], 1, 0, Math.PI / 2]; }
    const [cx, cz, ux, uz, w] = best, at = (s) => { const X = cx + ux * s, Z = cz + uz * s, t = phys.terrain(X, Z); return Math.max(t, phys.deck(X, Z, t + 0.2)); };
    return { mine: out(cx - ux * 3.5, at(-3.5), cz - uz * 3.5, w), foe: out(cx + ux * 3.5, at(3.5), cz + uz * 3.5, w + Math.PI), center: out(cx, at(0), cz, 0) };
  }
  /** Footsteps: 'ice', 'snow', 'wood', 'stone'. */
  function surfaceAt(x, z) { const y = Math.abs(x - player.x) + Math.abs(z - player.z) < 3 ? player.y : 90, t = phys.terrain(x, z), d = phys.deck(x, z, y + 0.1); if (d > t - 0.02 && d > -50 && phys.topHit) return phys.topHit.surface; return ice(x, z) ? 'ice' : 'snow'; }
  const from = (v) => ({ x: v.x, y: v.y, z: v.z, ry: v.ry }), line = (list, w) => list.map((p) => ({ x: p.x, y: p.y, z: p.z, ry: p.ry, w, r: w / 2, set() {} })), start = ([x, z, ry]) => from(put(x, z, ry));
  return {
    layout, field, phys, solids, player, points, zones, state, singers, firm: FIRM, within, ice, slick, wallX, tallGrass: TALL.map(([x, z, r]) => ({ x, z, r })), slides: SLIDES.map((s) => ({ ...s, map: MAPS[s.id] || null })), bounds: { ...BOUNDS }, heightAt, resolve, raycastCamera: phys.raycastCamera, hides: phys.hides, battleSpot, surfaceAt, zoneAt: (x, z, y) => zones.find((q) => q.contains(x, z, y)) || null, rings: points.rings,
    /** Sunniva's figure on skates; the run down the hill against the clock; and the same run with the whole hillside behind you, which has no gates to miss. */
    courses: { rrink: { kind: 'skate', start: start(FIGURE.start), line: line(points.rings, FIGURE.w), par: FIGURE.par }, rrun: { kind: 'sledge', start: start(RACE.start), line: line(points.gates, RACE.w), par: RACE.par }, rflight: { kind: 'sledge', start: start(RACE.start), line: line(points.gates, 30) } },
    /** Out of bed or in it. Everything on its back goes with it, and the store inside it shuts. */
    setHill(up) { up = up === true || up === 'up'; state.up = up; field.h = up ? field.h2 : asleep; const open = new Set(Object.values(solids.gates).filter((q) => q.open).flatMap((q) => q.list)); for (const c of solids.hill) c.on = !up && !open.has(c); points.nodBed.y = phys.terrain(points.nodBed.x, points.nodBed.z); },
    /** The lift: 0 at the foot of the cliff, 1 up by the ears. */
    setLift(k) { solids.lift.set(lerp(LIFT.y0, LIFT.y1, clamp(+k))); },
  };
}
