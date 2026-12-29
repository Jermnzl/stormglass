// Tapersea without its pictures: heights, collision, named points, zones, water levels, gates, places to fight. js/tapersea/index.js puts the pictures on it; the route test runs on this alone.
import * as THREE from 'three';
import * as layout from './layout.js';
import { createPhysics } from '../world/physics.js';
import { buildSolids } from './solids.js';
import { clamp, lerp } from '../world/util.js';

const { BOUNDS, PLACES, STONES, SHARDS, CHESTS, NPCS, UPDRAFTS, ZONES, TALL, WHEELS, WIRES, RINGS, RACE, FIGHTS, DYKE, WATER, FIRM } = layout;

export function createPlace() {
  const field = layout.buildField(), fen = { k: 0, want: 0, y: WATER.low }, low = field.h, n = low.length;
  { // how far it is out of the fen's deep water, at either level; the live one is what the feet ask
    const { W, H, cell } = field, rel = new Float32Array(n), d = (over) => { for (let i = 0; i < n; i++) rel[i] = low[i] - (field.fen[i] ? over : -0.8); const a = layout.reach(rel, W, H, (v) => v > 0); for (let i = 0; i < n; i++) a[i] = Math.max(0, a[i] - 0.5) * cell; return a; }; fen.dry = [d(WATER.low - 0.8), d(WATER.high - 0.8)]; field.wade = fen.dry[0].slice(); }
  const levelAt = (x, z) => (z < DYKE.z ? fen.y : 0), phys = createPhysics(field, { ...layout, levelAt }), solids = buildSolids(phys), player = new THREE.Vector3(0, -99, 0);

  // ---- named points
  const put = (x, z, ry = 0, y) => { const v = new THREE.Vector3(x, y ?? phys.terrain(x, z), z); v.ry = ry; return v; };
  /** On whatever low thing lies there to be stood on: a stage, a boardwalk, a step. */
  const stand = (x, z, ry, y) => { if (y !== undefined && y !== null) return put(x, z, ry, y); const g = Math.max(phys.terrain(x, z), z > DYKE.z && layout.offCity(x, z) < 0 ? layout.STREET : -99); return put(x, z, ry, Math.max(g, phys.deck(x, z, g + 1.6))); };
  const points = {}; for (const [k, p] of Object.entries(PLACES)) points[k] = stand(p.x, p.z, p.ry, p.y);
  points.stones = STONES.map(([x, z, ry]) => stand(x, z, ry)); points.shards = SHARDS.map(([x, z, y]) => { const v = stand(x, z, 0, y); v.y += 0.9; return v; }); points.chests = CHESTS.map(([x, z, ry, y]) => stand(x, z, ry, y));
  points.npc = {}; for (const [k, p] of Object.entries(NPCS)) points.npc[k] = stand(p.x, p.z, p.ry, p.y); points.rings = RINGS.map(([x, y, z, ry]) => put(x, z, ry, y)); points.gates = RACE.gates.map(([x, y, z, ry]) => put(x, z, ry, y));
  const wheels = WHEELS.map((w) => ({ id: w.id, x: w.x, z: w.z, ry: w.ry, raft: w.raft, model: null, base: phys.terrain(w.x, w.z), get y() { return w.raft ? solids.decks[w.raft].y : this.base; } })), rides = wheels.filter((w) => w.raft);

  /** The water of the fen, k 0 low .. 1 high, at once. */
  function setLevel(k) { const was = fen.k; fen.k = clamp(k); fen.y = lerp(WATER.low, WATER.high, fen.k); if ((was < 0.5) !== (fen.k < 0.5) || k === fen.want) field.wade.set(fen.dry[fen.k < 0.5 ? 0 : 1]); solids.setWater(fen.k); for (const w of rides) points[w.id].y = w.y; }
  setLevel(0);

  const zones = ZONES.map((z) => ({ id: z.id, name: z.name, spawns: z.spawns, contains: (x, q, y) => z.contains(x, q, y ?? (Math.abs(x - player.x) + Math.abs(q - player.z) < 4 ? player.y : 0)) }));

  // ---- places to fight: level, dry, room for two and for the lens
  const out = (x, y, z, ry) => { const v = new THREE.Vector3(x, y, z); v.ry = ry; return v; }, eyeA = new THREE.Vector3(), eyeB = new THREE.Vector3(), LEVEL = [[-12, 44], [22, 48], [-47, 24], [10, 69], [5.4, -13], [-45, -34], [57, -60], [22, 20], [-20, 13.4]];
  function battleSpot(x, z) {
    const py = Math.abs(x - player.x) + Math.abs(z - player.z) < 5 ? player.y : phys.terrain(x, z);
    for (const f of FIGHTS) if (f.at(x, z, py)) { const [ax, ay, az] = f.mine, [bx, by, bz] = f.foe, a = Math.atan2(bx - ax, bz - az); return { mine: out(ax, ay, az, a), foe: out(bx, by, bz, a + Math.PI), center: out((ax + bx) / 2, (ay + by) / 2, (az + bz) / 2, 0) }; }
    const base = phys.terrain(x, z); let best = null, bs = Infinity;
    for (const [tol, reach] of [[0.4, 14], [0.7, 26], [0.7, 60]]) {
      for (let d = 0; d <= reach && bs > d; d += 2) for (let k = 0, m = d ? Math.ceil(d * 1.6) + 3 : 1; k < m; k++) {
        const a = (k / m) * 6.2832 + d, cx = x + Math.cos(a) * d, cz = z + Math.sin(a) * d, cy = phys.terrain(cx, cz); if (Math.abs(cy - base) > 4 && reach < 60) continue; if (cx < BOUNDS.minX + 10 || cx > BOUNDS.maxX - 8 || Math.abs(cz) > BOUNDS.maxZ - 8 || !phys.open(cx, cz, cy, 1.6, tol)) continue;
        for (let o = 0; o < 8; o++) {
          const w = o * 0.7854, ux = Math.sin(w), uz = Math.cos(w); let ok = true; for (const s of [-3.5, 3.5, -1.8, 1.8]) if (!phys.open(cx + ux * s, cz + uz * s, cy, Math.abs(s) > 3 ? 1.5 : 1.1, tol)) { ok = false; break; } if (!ok) continue;
          const eye = (q, b) => { eyeA.set(cx, cy + 1.2, cz); eyeB.set(cx - ux * b + uz * q, cy + 2.6, cz - uz * b - ux * q); return phys.raycastCamera(eyeA, eyeB) > 0.92 * eyeA.distanceTo(eyeB); }, shoulder = eye(-4.6, 8) && eye(-6.5, 4) ? 0 : 7, sc = d + shoulder + (eye(4.6, 8) ? 0 : 0.5); if (sc < bs) { bs = sc; best = [cx, cz, ux, uz, w]; }
        }
      }
      if (best) break;
    }
    if (!best) { const p = LEVEL.slice().sort((a, b) => Math.hypot(a[0] - x, a[1] - z) - Math.hypot(b[0] - x, b[1] - z))[0]; best = [p[0], p[1], 1, 0, Math.PI / 2]; }
    const [cx, cz, ux, uz, w] = best, at = (s) => { const X = cx + ux * s, Z = cz + uz * s, g = phys.terrain(X, Z); return Math.max(g, phys.deck(X, Z, g + 0.2)); };
    return { mine: out(cx - ux * 3.5, at(-3.5), cz - uz * 3.5, w), foe: out(cx + ux * 3.5, at(3.5), cz + uz * 3.5, w + Math.PI), center: out(cx, at(0), cz, 0) };
  }
  const cellAt = (x, z) => clamp(Math.round((z - field.z0) / field.cell), 1, field.nz - 1) * field.W + clamp(Math.round((x - field.x0) / field.cell), 1, field.nx - 1);
  /** Footsteps. Uses the height the player is at to tell a boardwalk from the mud below it. */
  function surfaceAt(x, z) { const y = Math.abs(x - player.x) + Math.abs(z - player.z) < 3 ? player.y : 60, g = phys.terrain(x, z), d = phys.deck(x, z, y + 0.1); const candle = Math.hypot(x - layout.CANDLE.x, z - layout.CANDLE.z) < 27, i = cellAt(x, z); if (d > g - 0.02 && phys.topHit) { const s = phys.topHit.surface; return s !== 'stone' ? s : candle ? 'wax' : d > 6.4 ? 'slate' : s; }      // up here it is roofs, and the Candle is what candles are made of
    return field.wax[i] > 100 ? 'wax' : field.stone[i] > 100 ? 'stone' : g > 1.6 ? 'grass' : 'sand'; }
  return {
    layout, field, phys, solids, fen, player, points, zones, wheels, wires: WIRES.map((w) => ({ ...w })), rings: points.rings, race: { ...RACE, gates: points.gates }, updrafts: UPDRAFTS.map((u) => ({ ...u })), tallGrass: TALL.map(([x, z, r]) => ({ x, z, r })), firm: FIRM,
    bounds: { ...BOUNDS }, heightAt: phys.heightAt, resolve: phys.resolve, raycastCamera: phys.raycastCamera, battleSpot, surfaceAt, slick: () => 0, levelAt, zoneAt: (x, z, y) => zones.find((q) => q.contains(x, z, y)) || null, setLevel,
  };
}
