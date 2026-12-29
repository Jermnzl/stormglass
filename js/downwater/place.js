// The Downwater without its pictures: heights, collision, named points, zones, gates, currents, bubbles, dry rooms, places to fight. js/downwater/index.js puts the pictures on it; tests/downwater_route.mjs runs on this alone.
import * as THREE from 'three';
import * as layout from './layout.js';
import { createPhysics } from '../world/physics.js';
import { buildSolids } from './solids.js';

const { BOUNDS, PLACES, NPCS, FIGHTS, FIRM, ZONES, TALL, GARDEN, EASTHALF, divideX, divideHalf, eastZ, lipZ, shore, trenchIn, cutIn, dryIn } = layout;

export function createPlace() {
  const field = layout.buildField(), phys = createPhysics(field, layout), solids = buildSolids(phys), player = new THREE.Vector3(0, -99, 0), { gates } = solids;
  /** The ground; while you are up on something, whatever broad thing there is at about your height, so that what lives there stands on it. */
  const heightAt = (x, z) => { const t = phys.terrain(x, z); if (player.y < 4.6 && player.y > -46) return t; const d = phys.deck(x, z, player.y + 1.5, 0); return d > -98 && phys.topHit.surface === 'wood' && phys.topHit.rad > 3.4 && Math.abs(d - player.y) < 2.5 ? d : player.y < -46 ? player.y : t; };

  /** Until the gates open, the water over the Cut and over the Trench pushes back whoever swims into it, and a net lies over the garden. Whoever rides a current is nobody's business. */
  function resolve(pos, r = 0.4, velY = 0) {
    if (pos.y > -46 && !player.rides) {
      if (!gates.garden.open) { const dx = pos.x - GARDEN.x, dz = pos.z - GARDEN.z, d = Math.hypot(dx, dz) || 1, R = GARDEN.r + 0.5 + r; if (d < R) { pos.x = GARDEN.x + dx / d * R; pos.z = GARDEN.z + dz / d * R; } }
      const X = divideX(pos.z), half = divideHalf(pos.z), east = pos.x > X - half; if (!gates.longcurrent.open || (!gates.brink.open && pos.z < -14)) { const w = X - half + 0.6 - r; if (pos.x > w && pos.x < X) pos.x = w; }
      if (!gates.brink.open) { if (east && pos.z > eastZ(pos.x) - 1) pos.z = Math.max(pos.z, eastZ(pos.x) + EASTHALF - 0.6 + r); else if (!east) pos.z = Math.max(pos.z, lipZ(pos.x) - 0.6 + r); }
    }
    return phys.resolve(pos, r, velY);
  }

  // ---- named points
  const put = (x, z, ry = 0, y) => { const v = new THREE.Vector3(x, y ?? phys.terrain(x, z), z); v.ry = ry; return v; };
  /** On whatever low thing lies there to be stood on. */
  const stand = (x, z, ry, y) => { if (y !== undefined && y !== null) return put(x, z, ry, y); const t = phys.terrain(x, z); return put(x, z, ry, Math.max(t, phys.deck(x, z, t + 0.1))); }, all = (o) => Object.fromEntries(Object.entries(o).map(([k, p]) => [k, stand(p.x, p.z, p.ry, p.y)])), four = (l) => l.map(([x, y, z, ry]) => stand(x, z, ry, y)), flat = (l) => l.map(([x, z, ry, y]) => stand(x, z, ry, y));
  const points = {
    ...all(PLACES), npc: all(NPCS), stones: flat(layout.STONES), chests: flat(layout.CHESTS), shards: layout.SHARDS.map(([x, z, y]) => { const v = stand(x, z, 0, y); v.y += 0.9; return v; }), crowd: four(layout.CROWD), costcrowd: four(layout.COSTCROWD), wheels: layout.WHEELS.map((w) => stand(w.x + Math.sin(w.ry) * 1.1, w.z + Math.cos(w.ry) * 1.1, w.ry + Math.PI)),
    leaks: four(layout.LEAKS), rota: four(layout.ROTA), letters: four(layout.LETTERS), signals: four(layout.SIGNALS), pots: four(layout.POTLIST), haul: four(layout.HAUL), queue: four(layout.QUEUE), freeClam: four(layout.FREECLAM), wynRun: four(layout.WYNRUN), desk: four(layout.DESK), sparkLamps: layout.SPARKS.lamps.map(([x, z]) => stand(x + 0.9, z + 0.9, -2.36)),
  };
  /** Where you are, for a question asked without a height: your own if it is about where you stand. */
  const mine = (x, z, y) => y ?? (Math.abs(x - player.x) + Math.abs(z - player.z) < 4 && player.y > -98 ? player.y : undefined), zones = ZONES.map((z) => ({ ...z, contains: (x, q, y) => z.contains(x, q, mine(x, q, y)) }));

  // ---- places to fight: level, room for two and for the lens
  const out = (x, y, z, ry) => { const v = new THREE.Vector3(x, y, z); v.ry = ry; return v; }, eyeA = new THREE.Vector3(), eyeB = new THREE.Vector3(), firm = (x, z) => trenchIn(x, z) < -1 && cutIn(x, z) < -1, LEVEL = { home: [[-30, 26], [-60, 6], [8, 20], [6, -28], [-20, 88]], cost: [[84, 36]], pots: [[68, -44]] };
  /** wild: anybody but the boss, who alone may hang out over the Trench. */ function battleSpot(x, z, wild) {
    const py = mine(x, z) ?? phys.terrain(x, z), home = shore(x, z);
    for (const f of FIGHTS) if (f.at(x, z, py) && !(wild && f.far)) { const [ax, ay, az] = f.mine, [bx, by, bz] = f.foe, a = Math.atan2(bx - ax, bz - az), ya = ay ?? phys.terrain(ax, az), yb = by ?? phys.terrain(bx, bz); return { mine: out(ax, ya, az, a), foe: out(bx, yb, bz, a + Math.PI), center: out((ax + bx) / 2, (ya + yb) / 2, (az + bz) / 2, 0), far: f.far }; }
    const base = phys.terrain(x, z); let best = null, bs = Infinity;
    for (const [tol, reach] of [[0.4, 14], [0.75, 24], [1.05, 40]]) {
      for (let d = 0; d <= reach && bs > d; d += 2) for (let k = 0, m = d ? Math.ceil(d * 1.6) + 3 : 1; k < m; k++) {
        const a = (k / m) * 6.2832 + d, cx = x + Math.cos(a) * d, cz = z + Math.sin(a) * d, cy = phys.terrain(cx, cz); if ((Math.abs(cy - base) > 5 && reach < 40) || !phys.open(cx, cz, cy, 1.6, tol) || shore(cx, cz) !== home || !firm(cx, cz)) continue;
        for (let o = 0; o < 8; o++) {
          const w = o * 0.7854, ux = Math.sin(w), uz = Math.cos(w); let ok = true; for (const s of [-3.5, 3.5, -1.8, 1.8]) if (!phys.open(cx + ux * s, cz + uz * s, cy, Math.abs(s) > 3 ? 1.3 : 1, tol)) { ok = false; break; } if (!ok) continue;
          const eye = (q, b) => { eyeA.set(cx, cy + 1.2, cz); eyeB.set(cx - ux * b + uz * q, cy + 2.6, cz - uz * b - ux * q); return phys.raycastCamera(eyeA, eyeB) > 0.92 * eyeA.distanceTo(eyeB); }, sc = d + (eye(-4.6, 8) && eye(-6.5, 4) ? 0 : 7) + (eye(4.6, 8) ? 0 : 0.5); if (sc < bs) { bs = sc; best = [cx, cz, ux, uz, w]; }
        }
      }
      if (best) break;
    }
    if (!best) { const p = LEVEL[home].sort((a, b) => Math.hypot(a[0] - x, a[1] - z) - Math.hypot(b[0] - x, b[1] - z))[0]; best = [p[0], p[1], 1, 0, Math.PI / 2]; }
    const [cx, cz, ux, uz, w] = best, at = (s) => { const X = cx + ux * s, Z = cz + uz * s, t = phys.terrain(X, Z); return Math.max(t, phys.deck(X, Z, t + 0.2)); };
    return { mine: out(cx - ux * 3.5, at(-3.5), cz - uz * 3.5, w), foe: out(cx + ux * 3.5, at(3.5), cz + uz * 3.5, w + Math.PI), center: out(cx, at(0), cz, 0) };
  }
  /** Footsteps: 'wood', 'stone', 'sand'. */
  function surfaceAt(x, z) { const y = Math.abs(x - player.x) + Math.abs(z - player.z) < 3 ? player.y : 90, t = phys.terrain(x, z), d = phys.deck(x, z, y + 0.1); return d > t - 0.02 && d > -98 && phys.topHit ? phys.topHit.surface : 'sand'; }
  const course = (C) => ({ ...C, start: { ...C.start, y: C.start.y ?? phys.terrain(C.start.x, C.start.z) }, line: C.line.map(([x, y, z, ry, r]) => ({ x, y, z, ry, r, set() {} })), shelves: C.shelves?.map(([x, y, z]) => ({ x, y, z, ry: 0 })) });
  return {
    layout, field, phys, solids, player, points, zones, singers: [], firm: FIRM, within: (p = player) => (p.y < -46 ? 'holds' : dryIn(p.x, p.y, p.z)), tallGrass: TALL.map(([x, z, r]) => ({ x, z, r })), bounds: { ...BOUNDS }, heightAt, resolve, raycastCamera: phys.raycastCamera, hides: phys.hides, battleSpot, surfaceAt, zoneAt: (x, z, y) => zones.find((q) => q.contains(x, z, y)) || null,
    deep: true, dryAt: (x, y, z) => !!dryIn(x, y, z), currents: layout.CURRENTS, bubbles: layout.BUBBLES.map(([x, z, r, y0, top, up]) => ({ x, z, r, y0, top, up })), courses: { dline: course(layout.DLINE), dtables: course(layout.DTABLES), dchase: course(layout.DCHASE) },
    /** She lies in the garden like a hill, or she does not. */ setHill(on) { solids.hill.on = !!on; },
  };
}
