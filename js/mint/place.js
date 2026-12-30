// The Mint without its pictures: heights, collision, named points, zones, gates, yellow ways, places to fight. js/mint/index.js puts the pictures on it; tests/mint_land.test.mjs runs on this alone.
import * as THREE from 'three';
import * as layout from './layout.js';
import { createPhysics } from '../world/physics.js';
import { buildSolids } from './solids.js';

const { BOUNDS, DECK, UNDER, RIM, LIFT, PLACES, NPCS, FIGHTS, FIRM, ZONES, HALFWAY, OFFICE, PAGES, GARDEN, STRIPS } = layout, GRID = { x0: -128, z0: -128, cell: 4, nx: 64, nz: 66 };
export function createPlace() {
  const field = (() => { const { x0, z0, cell, nx, nz } = GRID, W = nx + 1, H = nz + 1, h = new Float32Array(W * H), wade = new Float32Array(W * H); for (let j = 0, k = 0; j < H; j++) for (let i = 0; i < W; i++, k++) h[k] = layout.terrainAt(x0 + i * cell, z0 + j * cell); return { ...GRID, W, H, h, wade }; })();
  let below = false; const phys = createPhysics(field, { ...layout, levelAt: () => (below ? -199 : 0) }), solids = buildSolids(phys), player = new THREE.Vector3(0, -99, 0), { gates } = solids, under = (y) => y < UNDER + 0.2;
  const resolve = (pos, r = 0.4, velY = 0) => { below = pos.y < -46; return phys.resolve(pos, r, velY); }, raycastCamera = (a, b) => { below = a.y < -46; return phys.raycastCamera(a, b); };
  /** Whatever broad thing there is at about your height, so that what lives there stands on it; on the deck, the deck. */
  const heightAt = (x, z) => { const t = phys.terrain(x, z), y = player.y; if (y < -98 || (y > DECK - 1 && y < DECK + 4)) return t; const d = phys.deck(x, z, y + 1.5, 0); if (d > -98 && phys.topHit.rad > 3.4 && Math.abs(d - y) < 2.5) return d; return y < -46 ? y : under(y) && Math.hypot(x, z) < RIM ? -9 : t; };

  // ---- named points
  const put = (x, z, ry = 0, y) => { const v = new THREE.Vector3(x, y ?? phys.terrain(x, z), z); v.ry = ry; return v; }, all = (o) => Object.fromEntries(Object.entries(o).map(([k, p]) => [k, put(p.x, p.z, p.ry, p.y)])), four = (l) => l.map(([x, y, z, ry]) => put(x, z, ry, y ?? undefined)), flat = (l) => l.map(([x, z, ry, y]) => put(x, z, ry, y ?? undefined));
  const lamps = layout.OYLERLAMPS.map(([id, k, side]) => { const [x, y, z, ux, uy, uz, tx, tz] = layout.onWay(id, k, side, 0), v = put(x, z, Math.atan2(tx, tz), y); v.up = new THREE.Vector3(ux, uy, uz).normalize(); return v; });
  const points = {
    ...all(PLACES), npc: all(NPCS), stones: flat(layout.STONES), chests: flat(layout.CHESTS), shards: layout.SHARDS.map(([x, z, y]) => { const v = put(x, z, 0, y ?? undefined); v.y += 0.9; return v; }), doors: layout.DOORS.map((d) => put(d.x + Math.sin(d.ry) * 2.3, d.z + Math.cos(d.ry) * 2.3, d.ry + Math.PI, d.y)), crowd: four(layout.CROWD), loosecrowd: four(layout.LOOSECROWD), platform: four(layout.PLATFORM), queue: four(layout.QUEUE),
    hatsJobs: four(layout.HATJOBS), pianoFolk: four(layout.PIANOFOLK), thimbles: four(layout.THIMBLES), hats: four(layout.HATROW), windowsills: four(layout.WINDOWSILLS), wait: layout.WAIT.map(([x, z, ry]) => put(x, z, ry)), catPath: layout.CATPATH.map(([x, y, z]) => put(x, z, 0, y)), lamps,
  };
  /** Where you are, for a question asked without a height: your own if it is about where you stand. */
  const mine = (x, z, y) => y ?? (Math.abs(x - player.x) + Math.abs(z - player.z) < 4 && player.y > -98 ? player.y : undefined), zones = ZONES.map((z) => ({ ...z, contains: (x, q, y) => z.contains(x, q, mine(x, q, y)) }));

  // ---- places to fight: level, room for two and for the lens
  const out = (x, y, z, ry) => { const v = new THREE.Vector3(x, y, z); v.ry = ry; return v; }, eyeA = new THREE.Vector3(), eyeB = new THREE.Vector3(), pair = (f) => { const [ax, y, az] = f.mine, [bx, yb, bz] = f.foe, a = Math.atan2(bx - ax, bz - az); return { mine: out(ax, y, az, a), foe: out(bx, yb, bz, a + Math.PI), center: out((ax + bx) / 2, (y + yb) / 2, (az + bz) / 2, 0), far: f.far }; };
  function battleSpot(x, z, wild) {
    const py = mine(x, z) ?? phys.terrain(x, z); for (const f of FIGHTS) if (f.at(x, z, py) && !(wild && f.far)) return pair(f);
    if (py > DECK - 1 && py < DECK + 6 && Math.hypot(x, z) < RIM) for (const reach of [14, 26, 44]) { let best = null, bs = Infinity; for (let d = 0; d <= reach && bs > d; d += 2) for (let k = 0, m = d ? Math.ceil(d * 1.6) + 3 : 1; k < m; k++) {
      const a = (k / m) * 6.2832 + d, cx = x + Math.cos(a) * d, cz = z + Math.sin(a) * d; if (!phys.open(cx, cz, DECK, 1.6, 0.4)) continue;
      for (let o = 0; o < 8; o++) { const w = o * 0.7854, ux = Math.sin(w), uz = Math.cos(w); let ok = true; for (const s of [-3.8, 3.8, -1.9, 1.9]) if (!phys.open(cx + ux * s, cz + uz * s, DECK, Math.abs(s) > 3 ? 2 : 1.2, 0.4)) { ok = false; break; } if (!ok) continue; const eye = (q, b) => { eyeA.set(cx, DECK + 1.2, cz); eyeB.set(cx - ux * b + uz * q, DECK + 2.6, cz - uz * b - ux * q); return phys.raycastCamera(eyeA, eyeB) > 0.92 * eyeA.distanceTo(eyeB); }, sc = d + (eye(-4.6, 8) && eye(-6.5, 4) ? 0 : 7) + (eye(4.6, 8) ? 0 : 0.5); if (sc < bs) { bs = sc; best = { mine: [cx - ux * 3.8, DECK, cz - uz * 3.8], foe: [cx + ux * 3.8, DECK, cz + uz * 3.8] }; } }
    } if (best) return pair(best); }
    const near = FIGHTS.filter((f) => !f.far).map((f) => [f, Math.hypot(f.mine[0] - x, f.mine[2] - z) + Math.abs(f.mine[1] - py) * 4]).sort((a, b) => a[1] - b[1])[0][0]; return pair(near);      // a ledge, a gangway: the nearest place on this storey that has the room
  }
  const surfaceAt = (x, z) => { const y = Math.abs(x - player.x) + Math.abs(z - player.z) < 3 ? player.y : 90, d = phys.deck(x, z, y + 0.1); return d > -98 && (d > phys.terrain(x, z) - 0.02 || under(y)) ? phys.topHit?.surface || 'metal' : 'metal'; };
  const inRoom = (R, p) => p.x > R.x0 && p.x < R.x1 && p.z > R.z0 && p.z < R.z1 && p.y > R.y - 0.6 && p.y < R.y + R.h, course = (c) => ({ ...c, start: { ...c.start, y: c.start.y ?? DECK }, line: c.line.map(([x, y, z, ry, r]) => ({ x, y, z, ry, r, set() {} })), shelves: c.shelves.map((s) => (Array.isArray(s) ? { x: s[0], y: s[1], z: s[2], ry: s[3] } : s)) });
  return {
    layout, field, phys, solids, player, points, zones, singers: [], firm: FIRM, washed: 'landing', bounds: { ...BOUNDS }, tallGrass: [], heightAt, resolve, raycastCamera, hides: phys.hides, battleSpot, surfaceAt, zoneAt: (x, z, y) => zones.find((q) => q.contains(x, z, y)) || null, strips: STRIPS, courses: { mroofs: course(layout.MROOFS), mdrain: course(layout.MDRAIN) },
    /** Which room you are in: 'halfwayRoom' | 'office' | 'garden' | 'pages' | 'halls' | 'lift' | null. */
    within: (p = player) => (p.y < -46 ? (Math.hypot(p.x - PAGES.at[0], p.z - PAGES.at[2]) < 30 ? 'pages' : 'halls') : inRoom(HALFWAY.room, p) ? 'halfwayRoom' : inRoom(OFFICE, p) ? 'office' : inRoom({ ...GARDEN, y: DECK, h: 9 }, p) ? 'garden' : Math.hypot(p.x - LIFT.x, p.z - LIFT.z) < LIFT.r + 0.2 ? 'lift' : null),
  };
}
