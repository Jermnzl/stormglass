// The Everleaf without its pictures: heights, collision, named points, zones, gates, vines, perches, caps, places to fight. js/everleaf/index.js puts the pictures on it; tests/everleaf_route.mjs runs on this alone.
import * as THREE from 'three';
import * as layout from './layout.js';
import { createPhysics } from '../world/physics.js';
import { buildSolids } from './solids.js';
import { clamp, lerp } from '../world/util.js';

const { BOUNDS, PLACES, NPCS, STONES, SHARDS, CHESTS, CROWD, UNDERCROWD, GUESTS, OWNERS, MARKS, LEAVES, ZONES, TALL, FIGHTS, FIRM, HALLS, PERCHES, CAPS, CAPINFO, VINELIST, BASKET, SINGERS, SEED, SWINGRUN, CAPSRUN, CLIMBRUN, climbK, climbAt, inTree, inBurr, beyond, wallAt } = layout;

export function createPlace() {
  const field = layout.buildField(), phys = createPhysics(field, layout), solids = buildSolids(phys), player = new THREE.Vector3(0, -99, 0);
  /** 'ringwood', 'burr', 'tent' or null: outdoors. */
  const inTent = (x, z, y) => { const T = layout.TENT, s = Math.sin(T.front), c = Math.cos(T.front), a = x - T.x, b = z - T.z; return y < 4 && Math.abs(a * c - b * s) < T.w / 2 && Math.abs(a * s + b * c) < T.d / 2; };
  const within = (p = player) => (inTree(p.x, p.z, p.y) ? 'ringwood' : inBurr(p.x, p.z, p.y) ? 'burr' : inTent(p.x, p.z, p.y) ? 'tent' : null), hallOf = (y) => { let h = HALLS[0]; for (const q of HALLS) if (y > q.y - 1) h = q; return h; };
  /** The ground; while you are up on something, whatever broad thing there is at about your height, so that what lives there stands on it. */
  const heightAt = (x, z) => { const t = phys.terrain(x, z); if (player.y < 9) return t; if (within() === 'ringwood' && inTree(x, z, player.y)) return hallOf(player.y).y; const d = phys.deck(x, z, player.y + 4, 0); return d > 9 && phys.topHit.surface === 'wood' && phys.topHit.r > 4.5 ? d : t; };

  /** Until the great root lets you through nobody gets past it, and nobody sails over it on a cloak from up in the branches either. */
  function resolve(pos, r = 0.4, velY = 0) { if (!solids.gates.longswing.open) { const w = wallAt(pos.x, pos.z), d = w.d + r; if (d > 0 && d < 7) { pos.x -= w.nx * d; pos.z -= w.nz * d; } } return phys.resolve(pos, r, velY); }

  /** From inside the Eldest the lens may stand outside the wall: under6's wall goes away on its side. */
  const through = (f) => (from, to) => { if (!inTree(from.x, from.z, from.y)) return f(from, to); const was = solids.shell.map((c) => c.on); for (const c of solids.shell) c.on = false; const v = f(from, to); solids.shell.forEach((c, i) => { c.on = was[i]; }); return v; }, raycastCamera = through(phys.raycastCamera), hides = through(phys.hides);

  // ---- named points
  const put = (x, z, ry = 0, y) => { const v = new THREE.Vector3(x, y ?? phys.terrain(x, z), z); v.ry = ry; return v; };
  /** On whatever low thing lies there to be stood on. */
  const stand = (x, z, ry, y) => { if (y !== undefined && y !== null) return put(x, z, ry, y); const t = phys.terrain(x, z); return put(x, z, ry, Math.max(t, phys.deck(x, z, t + 0.1))); }, all = (o) => Object.fromEntries(Object.entries(o).map(([k, p]) => [k, stand(p.x, p.z, p.ry, p.y)])), four = (l) => l.map(([x, y, z, ry]) => stand(x, z, ry, y)), flat = (l) => l.map(([x, z, ry, y]) => stand(x, z, ry, y));
  const points = { ...all(PLACES), npc: all(NPCS), stones: flat(STONES), chests: flat(CHESTS), shards: SHARDS.map(([x, z, y]) => { const v = stand(x, z, 0, y); v.y += 0.9; return v; }), crowd: four(CROWD), undercrowd: flat(UNDERCROWD), guests: four(GUESTS), owners: four(OWNERS), marks: MARKS.map((p) => stand(p.x, p.z, p.ry, p.y)), leaves: LEAVES.map(([x, y, z]) => put(x, z, 0, y)) };
  const singers = SINGERS.map((s) => ({ ...s, stones: s.stones.map((q) => ({ ...q, y: q.y ?? phys.terrain(q.x, q.z), model: null })) }));
  /** Where you are, for a question asked without a height: your own if it is about where you stand. */
  const mine = (x, z, y) => y ?? (Math.abs(x - player.x) + Math.abs(z - player.z) < 4 && player.y > -90 ? player.y : undefined), zones = ZONES.map((z) => ({ ...z, contains: (x, q, y) => z.contains(x, q, mine(x, q, y)) }));

  // ---- places to fight: level, room for two and for the lens
  const out = (x, y, z, ry) => { const v = new THREE.Vector3(x, y, z); v.ry = ry; return v; }, eyeA = new THREE.Vector3(), eyeB = new THREE.Vector3(), LEVEL = [[-20, 82], [-44, 54], [-6, 36], [-60, 18], [62, 61], [-24, -21], [-80, -28], [50, -40], [24, -50], [84, 0]];
  function battleSpot(x, z) {
    const py = mine(x, z) ?? phys.terrain(x, z), home = beyond(x, z) < 0;
    for (const f of FIGHTS) if (f.at(x, z, py)) { const [ax, ay, az] = f.mine, [bx, by, bz] = f.foe, a = Math.atan2(bx - ax, bz - az), ya = ay ?? phys.terrain(ax, az), yb = by ?? phys.terrain(bx, bz); return { mine: out(ax, ya, az, a), foe: out(bx, yb, bz, a + Math.PI), center: out((ax + bx) / 2, (ya + yb) / 2, (az + bz) / 2, 0), /* how far off a lens may stand before there are trees between */ far: f.far }; }
    const base = phys.terrain(x, z); let best = null, bs = Infinity;
    for (const [tol, reach] of [[0.4, 14], [0.75, 24], [1.05, 40]]) {
      for (let d = 0; d <= reach && bs > d; d += 2) for (let k = 0, m = d ? Math.ceil(d * 1.6) + 3 : 1; k < m; k++) {
        const a = (k / m) * 6.2832 + d, cx = x + Math.cos(a) * d, cz = z + Math.sin(a) * d, cy = phys.terrain(cx, cz); if ((Math.abs(cy - base) > 5 && reach < 40) || !phys.open(cx, cz, cy, 1.6, tol) || beyond(cx, cz) < 0 !== home) continue;
        for (let o = 0; o < 8; o++) {
          const w = o * 0.7854, ux = Math.sin(w), uz = Math.cos(w); let ok = true; for (const s of [-3.5, 3.5, -1.8, 1.8]) if (!phys.open(cx + ux * s, cz + uz * s, cy, Math.abs(s) > 3 ? 1.3 : 1, tol)) { ok = false; break; } if (!ok) continue;
          const eye = (q, b) => { eyeA.set(cx, cy + 1.2, cz); eyeB.set(cx - ux * b + uz * q, cy + 2.6, cz - uz * b - ux * q); return raycastCamera(eyeA, eyeB) > 0.92 * eyeA.distanceTo(eyeB); }, sc = d + (eye(-4.6, 8) && eye(-6.5, 4) ? 0 : 7) + (eye(4.6, 8) ? 0 : 0.5); if (sc < bs) { bs = sc; best = [cx, cz, ux, uz, w]; }
        }
      }
      if (best) break;
    }
    if (!best) { const p = LEVEL.filter((q) => beyond(q[0], q[1]) < 0 === home).sort((a, b) => Math.hypot(a[0] - x, a[1] - z) - Math.hypot(b[0] - x, b[1] - z))[0]; best = [p[0], p[1], 1, 0, Math.PI / 2]; }
    const [cx, cz, ux, uz, w] = best, at = (s) => { const X = cx + ux * s, Z = cz + uz * s, t = phys.terrain(X, Z); return Math.max(t, phys.deck(X, Z, t + 0.2)); };
    return { mine: out(cx - ux * 3.5, at(-3.5), cz - uz * 3.5, w), foe: out(cx + ux * 3.5, at(3.5), cz + uz * 3.5, w + Math.PI), center: out(cx, at(0), cz, 0) };
  }
  /** Footsteps: 'wood', 'cap', 'grass' (moss). */
  function surfaceAt(x, z) { const y = Math.abs(x - player.x) + Math.abs(z - player.z) < 3 ? player.y : 90, t = phys.terrain(x, z), d = phys.deck(x, z, y + 0.1); return d > t - 0.02 && d > -50 && phys.topHit ? phys.topHit.surface : 'grass'; }
  const course = (C) => ({ kind: C.kind, start: { ...C.start }, line: C.line.map(([x, y, z, ry, r]) => ({ x, y, z, ry, r, set() {} })), par: C.par, land: C.land, shelves: C.shelves, length: C.length });
  return {
    layout, field, phys, solids, player, points, zones, singers, firm: FIRM, within, tallGrass: TALL.map(([x, z, r]) => ({ x, z, r })), bounds: { ...BOUNDS }, heightAt, resolve, raycastCamera, hides, battleSpot, surfaceAt, zoneAt: (x, z, y) => zones.find((q) => q.contains(x, z, y)) || null,
    vines: VINELIST.map((v) => ({ ...v })), perches: PERCHES.map((p) => ({ ...p })), caps: CAPS.map(([x, y, z, r, up, to], i) => ({ x, y, z, r, up, to, ...CAPINFO[i], push: 0, k: 0, kv: 0 })), courses: { fswing: course(SWINGRUN), fcaps: course(CAPSRUN), fseed: course(SEED), fclimb: { ...course(CLIMBRUN), along: (p) => climbK(p.x, p.y, p.z), way: climbAt } },
    /** Where the turning floors lie: js/core/rings.js. */ rings: layout.RINGS.at.map((r) => ({ id: r.id, at: r.at, opens: r.opens, r0: layout.RINGS.r0, r1: layout.RINGS.r1 })),
    /** The basket: 0 on the ground, 1 up by the street. */ setBasket(k) { solids.basket.set(lerp(BASKET.y0, BASKET.y1, clamp(+k))); },
  };
}
