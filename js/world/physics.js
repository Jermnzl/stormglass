// Collision: height grid, sea cave layer, and simple solids in a coarse cell grid. Allocation free per call.
import * as isle from './layout.js';
import { clamp, lerp } from './util.js';

const STEP = 0.5, TALL = 1.6, STEEP = 1.25, DEEP = -0.8;
/** place: which land this is, for its bounds and its cave (js/world/layout.js, or the Vitrine's). place.levelAt(x, z): how high the water stands there, for lands where that is not 0 (Tapersea's fen).
 *  place.terrainAt(x, z): a land that knows its own ground better than the grid does; place.hollow(x, z, y, top): true where that ground is far overhead and there is nothing under it but air (the islands of the Eye). */
export function createPhysics(field, place = isle) {
  const { BOUNDS, caveSdf, caveFloor, caveHead, CAVE_TOP, levelAt = () => 0, terrainAt, hollow } = place, { x0, z0, cell, nx, nz, W, h, wade } = field, CS = 4, GX = Math.ceil((nx * cell) / CS), GZ = Math.ceil((nz * cell) / CS);
  const cells = Array.from({ length: GX * GZ }, () => []), solids = [], cams = [];
  const res = { ground: 0, onGround: false, water: false, depth: 0, steep: false, surface: null };
  let inCave = false, lastY = 0;

  function terrain(x, z) {
    if (terrainAt) return terrainAt(x, z);
    const fx = clamp((x - x0) / cell, 0, nx - 0.001), fz = clamp((z - z0) / cell, 0, nz - 0.001), i = fx | 0, j = fz | 0, u = fx - i, v = fz - j, k = j * W + i;
    const a = h[k], b = h[k + 1], c = h[k + W], d = h[k + W + 1];
    // split each quad along its flatter diagonal, exactly as the mesh does
    if (Math.abs(a - d) < Math.abs(b - c)) return u > v ? a + (b - a) * u + (d - b) * v : a + (d - c) * u + (c - a) * v;
    return u + v < 1 ? a + (b - a) * u + (c - a) * v : d + (c - d) * (1 - u) + (b - d) * (1 - v);
  }
  const wadeAt = (x, z) => { const fx = clamp((x - x0) / cell, 0, nx - 0.001), fz = clamp((z - z0) / cell, 0, nz - 0.001), i = fx | 0, j = fz | 0, u = fx - i, v = fz - j, k = j * W + i; return lerp(lerp(wade[k], wade[k + 1], u), lerp(wade[k + W], wade[k + W + 1], u), v); };
  /** Ground as felt at height y: the cave floor when you are underneath the headland. */
  function layer(x, z, y) { const t = terrain(x, z); if (hollow) return y < t - 0.5 && hollow(x, z, y, t) ? -99 : t; if (y < CAVE_TOP && x > 36 && x < 87 && z > -31 && z < 9 && caveSdf(x, z) < 0) return Math.min(t, caveFloor(x, z)); return t; }

  function insert(c, rad) {
    if (c.ghost) { cams.push(c); c.rad = rad; c.on = true; return c; }
    solids.push(c); if (c.cam) cams.push(c); c.rad = rad; c.on = true;
    const e = rad + 0.6, i0 = clamp(Math.floor((c.x - e - x0) / CS), 0, GX - 1), i1 = clamp(Math.floor((c.x + e - x0) / CS), 0, GX - 1), j0 = clamp(Math.floor((c.z - e - z0) / CS), 0, GZ - 1), j1 = clamp(Math.floor((c.z + e - z0) / CS), 0, GZ - 1);
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) cells[j * GX + i].push(c);
    return c;
  }
  /** Oriented box. y1b slopes the top along local z; roof adds a gable whose ridge runs along local x. cam blocks the camera; ghost blocks only the camera (overhangs you can walk under). sharp: nobody can stand on it (a fence, a row of spikes). */
  function box({ x, z, hx, hz, ry = 0, y0 = -20, y1, y1b, roof = 0, cam = false, ghost = false, sharp = false, surface = 'stone' }) {
    return insert({ box: true, ghost, sharp, x, z, hx, hz, c: Math.cos(ry), s: Math.sin(ry), y0, y1, y1b: y1b ?? y1, roof, cam, surface }, Math.hypot(hx, hz));
  }
  function cyl({ x, z, r, y0 = -20, y1, cam = false, surface = 'stone' }) { return insert({ box: false, x, z, r, y0, y1, y1b: y1, roof: 0, cam, surface }, r); }
  const topAt = (c, lz) => (c.y1b === c.y1 ? c.y1 : lerp(c.y1, c.y1b, clamp((lz + c.hz) / (2 * c.hz)))) + (c.roof ? c.roof * (1 - Math.min(1, Math.abs(lz) / c.hz)) : 0);
  const listAt = (x, z) => cells[clamp(((z - z0) / CS) | 0, 0, GZ - 1) * GX + clamp(((x - x0) / CS) | 0, 0, GX - 1)];

  function pushSolids(pos, r, velY) {
    const list = listAt(pos.x, pos.z); let hit = false;
    for (let i = 0; i < list.length; i++) {
      const c = list[i]; if (!c.on) continue;
      const dx = pos.x - c.x, dz = pos.z - c.z;
      if (c.box) {
        const lx = dx * c.c - dz * c.s, lz = dx * c.s + dz * c.c, px = c.hx + r - Math.abs(lx), pz = c.hz + r - Math.abs(lz);
        if (px <= 0 || pz <= 0 || pos.y >= topAt(c, lz) - STEP || pos.y + TALL <= c.y0) continue;
        if (c.y0 - pos.y > 0.9) { if (velY > 0) pos.y = Math.min(pos.y, c.y0 - TALL); continue; } // bumped head on a deck above
        if (px < pz) { const s = lx < 0 ? -px : px; pos.x += s * c.c; pos.z -= s * c.s; } else { const s = lz < 0 ? -pz : pz; pos.x += s * c.s; pos.z += s * c.c; }
        hit = true;
      } else {
        const d2 = dx * dx + dz * dz, R = c.r + r;
        if (d2 >= R * R || pos.y >= c.y1 - STEP || pos.y + TALL <= c.y0) continue;
        if (c.y0 - pos.y > 0.9) { if (velY > 0) pos.y = Math.min(pos.y, c.y0 - TALL); continue; }
        const d = Math.sqrt(d2) || 1e-3, s = (R - d) / d; pos.x += dx * s; pos.z += dz * s; hit = true;
      }
    }
    return hit;
  }
  /** Highest solid top you could stand on at (x,z) from height y, or -Infinity. */
  let topHit = null;
  function deck(x, z, y, m = 0.18) {
    const list = listAt(x, z); let best = -Infinity; topHit = null;
    for (let i = 0; i < list.length; i++) {
      const c = list[i]; if (!c.on || c.sharp) continue;
      const dx = x - c.x, dz = z - c.z; let t;
      if (c.box) { const lx = dx * c.c - dz * c.s, lz = dx * c.s + dz * c.c; if (Math.abs(lx) > c.hx + m || Math.abs(lz) > c.hz + m) continue; t = topAt(c, lz); } else { if (dx * dx + dz * dz > (c.r + m) ** 2) continue; t = c.y1; }
      if (t <= y + STEP + 0.02 && t > best) { best = t; topHit = c; }
    }
    return best;
  }

  function pushSlope(pos, r) {
    let moved = 0;
    for (let it = 0; it < 3; it++) {
      const feet = Math.max(pos.y, layer(pos.x, pos.z, pos.y)); let ax = 0, az = 0;
      for (let k = 0; k < 8; k++) {
        const a = k * 0.7853982, cx = Math.cos(a), cz = Math.sin(a);
        if (layer(pos.x + cx * r, pos.z + cz * r, feet) - feet <= STEP) continue;
        const half = layer(pos.x + cx * r * 0.5, pos.z + cz * r * 0.5, feet) - feet > STEP * 0.6 ? 0.55 : 0.28; ax -= cx * r * half; az -= cz * r * half;
      }
      const l = Math.hypot(ax, az); if (l < 1e-4) break;
      const s = Math.min(l, 0.2) / l; pos.x += ax * s; pos.z += az * s; moved += l * s;
    }
    return moved;
  }

  function resolve(pos, r = 0.4, velY = 0) {
    pos.x = clamp(pos.x, BOUNDS.minX, BOUNDS.maxX); pos.z = clamp(pos.z, BOUNDS.minZ, BOUNDS.maxZ);
    for (let i = 0; i < 3 && pushSolids(pos, r, velY); i++);
    let floor = layer(pos.x, pos.z, pos.y), dk = deck(pos.x, pos.z, pos.y), slid = 0;
    if (dk < floor || pos.y < dk - 0.02) { slid = pushSlope(pos, r); if (slid) { pushSolids(pos, r, velY); floor = layer(pos.x, pos.z, pos.y); dk = deck(pos.x, pos.z, pos.y); } } else pushSlope(pos, r);
    // wading stops at waist depth; past that the sea takes you
    const sea = levelAt(pos.x, pos.z); let deep = floor < sea + DEEP && dk < sea + DEEP;
    if (deep && pos.y < floor + 0.4) {
      const w = wadeAt(pos.x, pos.z);
      if (w > 0 && w < 1.2) { const e = 0.6, gx = wadeAt(pos.x + e, pos.z) - wadeAt(pos.x - e, pos.z), gz = wadeAt(pos.x, pos.z + e) - wadeAt(pos.x, pos.z - e), l = Math.hypot(gx, gz) || 1, m = Math.min(w + 0.02, 0.3); pos.x -= (gx / l) * m; pos.z -= (gz / l) * m; floor = layer(pos.x, pos.z, pos.y); deep = floor < sea + DEEP - 0.12; }
    }
    let g = Math.max(floor, dk), steep = false;
    if (dk <= floor) {
      const e = 0.3, y = Math.max(pos.y, floor), sx = (layer(pos.x + e, pos.z, y) - layer(pos.x - e, pos.z, y)) / (2 * e), sz = (layer(pos.x, pos.z + e, y) - layer(pos.x, pos.z - e, y)) / (2 * e), s2 = sx * sx + sz * sz;
      steep = s2 > STEEP * STEEP && slid > 0.02;
      if (steep && pos.y <= g + 0.05 && pos.y + TALL > floor) { const l = Math.sqrt(s2), m = 0.05; pos.x -= (sx / l) * m; pos.z -= (sz / l) * m; g = Math.max(layer(pos.x, pos.z, pos.y), dk); }
    }
    if (deep) g = Math.max(sea - 0.55, dk);
    // hug the ground when walking down slopes and steps, but never cut a real fall short
    const near = velY <= 0 && velY > -1.5 ? 0.34 : 0.02; let on = false;
    if (pos.y <= g + (velY <= 0 ? near : 0)) { pos.y = Math.max(g, velY <= 0 ? g : pos.y); on = !steep; }
    if (pos.y < g) pos.y = g;
    res.ground = g; res.onGround = on; res.water = deep && pos.y <= sea - 0.5; res.depth = Math.max(0, sea - floor); res.steep = steep; res.surface = dk > floor && topHit ? topHit.surface : null;
    return res;
  }

  /** Distance the camera may travel from `from` towards `to`. */
  function raycastCamera(from, to) {
    const dx = to.x - from.x, dy = to.y - from.y, dz = to.z - from.z, len = Math.hypot(dx, dy, dz); if (len < 1e-3) return 0;
    let best = len; const ux = dx / len, uy = dy / len, uz = dz / len;
    const under = from.y < CAVE_TOP && caveSdf(from.x, from.z) < 0 && terrain(from.x, from.z) > from.y;
    for (let t = 0.3; t < len + 0.3; t += 0.35) {
      const d = Math.min(t, len), x = from.x + ux * d, y = from.y + uy * d, z = from.z + uz * d; let bad;
      if (under) { const s = caveSdf(x, z), t0 = terrain(x, z); if (t0 < y - 0.25) bad = false; else if (s > -0.15) bad = true; else { const f = caveFloor(x, z); bad = y < Math.max(f, 0) + 0.22 || y > f + caveHead(x, z, s) - 0.35; } } else bad = y < Math.max(layer(x, z, y), levelAt(x, z) + 0.05) + 0.22;
      if (bad) { best = Math.max(0.3, d - 0.4); break; }
    }
    for (let i = 0; i < cams.length; i++) {
      const c = cams[i]; if (!c.on) continue;
      const ox = from.x - c.x, oz = from.z - c.z; if (Math.hypot(ox, oz) > c.rad + best + 0.5) continue;
      const topY = Math.max(c.y1, c.y1b) + c.roof * 0.7; let t0 = 0, t1 = best + 0.4; // a little past the lens as well, so that it keeps its distance from what is behind it
      if (Math.abs(uy) > 1e-5) { const a = (c.y0 - from.y) / uy, b = (topY - from.y) / uy; t0 = Math.max(t0, Math.min(a, b)); t1 = Math.min(t1, Math.max(a, b)); } else if (from.y < c.y0 || from.y > topY) continue;
      if (t0 >= t1) continue;
      if (c.box) {
        const lx = ox * c.c - oz * c.s, lz = ox * c.s + oz * c.c, vx = ux * c.c - uz * c.s, vz = ux * c.s + uz * c.c;
        if (Math.abs(vx) > 1e-5) { const a = (-c.hx - lx) / vx, b = (c.hx - lx) / vx; t0 = Math.max(t0, Math.min(a, b)); t1 = Math.min(t1, Math.max(a, b)); } else if (Math.abs(lx) > c.hx) continue;
        if (Math.abs(vz) > 1e-5) { const a = (-c.hz - lz) / vz, b = (c.hz - lz) / vz; t0 = Math.max(t0, Math.min(a, b)); t1 = Math.min(t1, Math.max(a, b)); } else if (Math.abs(lz) > c.hz) continue;
      } else {
        const A = ux * ux + uz * uz, B = ox * ux + oz * uz, D = B * B - A * (ox * ox + oz * oz - c.r * c.r); if (D <= 0 || A < 1e-6) continue;
        const q = Math.sqrt(D); t0 = Math.max(t0, (-B - q) / A); t1 = Math.min(t1, (-B + q) / A);
      }
      if (t0 < t1 && t0 > 0.05) best = Math.min(best, Math.max(0.15, t0 - 0.35));
    }
    return best;
  }

  /** Can `to` not be seen from `from`, for the ground or a house? Rather a yes too few than one too many: roofs count for a third, and a wall marked `clear` (there is a window in it) not at all. */
  function hides(from, to) {
    const dx = to.x - from.x, dy = to.y - from.y, dz = to.z - from.z, len = Math.hypot(dx, dy, dz); if (len < 2) return false; const ux = dx / len, uy = dy / len, uz = dz / len;
    for (let i = 0; i < cams.length; i++) {
      const c = cams[i]; if (!c.on || c.ghost || c.clear) continue; const ox = from.x - c.x, oz = from.z - c.z, s = -(ox * ux + oz * uz), u2 = ux * ux + uz * uz; if (s < -c.rad || s > len + c.rad || ox * ox + oz * oz - (u2 > 1e-6 ? s * s / u2 : 0) > c.rad * c.rad) continue;
      const topY = Math.min(c.y1, c.y1b) + c.roof * 0.3; let t0 = 0, t1 = len; if (Math.abs(uy) > 1e-5) { const a = (c.y0 - from.y) / uy, b = (topY - from.y) / uy; t0 = Math.max(t0, Math.min(a, b)); t1 = Math.min(t1, Math.max(a, b)); } else if (from.y < c.y0 || from.y > topY) continue;
      if (c.box) for (const [l, v, h] of [[ox * c.c - oz * c.s, ux * c.c - uz * c.s, c.hx], [ox * c.s + oz * c.c, ux * c.s + uz * c.c, c.hz]]) { if (Math.abs(v) > 1e-5) { const a = (-h - l) / v, b = (h - l) / v; t0 = Math.max(t0, Math.min(a, b)); t1 = Math.min(t1, Math.max(a, b)); } else if (Math.abs(l) > h) t1 = -1; }
      else { const B = ox * ux + oz * uz, D = B * B - u2 * (ox * ox + oz * oz - c.r * c.r); if (D <= 0 || u2 < 1e-6) continue; const q = Math.sqrt(D); t0 = Math.max(t0, (-B - q) / u2); t1 = Math.min(t1, (-B + q) / u2); }
      if (t0 > 0.05 && t1 - t0 > 0.1) return true;
    }
    for (let t = 1; t < len - 1; t += 1) { const y = from.y + uy * t; if (y < layer(from.x + ux * t, from.z + uz * t, y) - 0.2) return true; } return false;
  }

  /** True when a circle of radius r at (x,z) is dry, level (within tol of y) and free of solids. */
  function open(x, z, y, r, tol) {
    if (x < BOUNDS.minX + 2 || x > BOUNDS.maxX - 2 || z < BOUNDS.minZ + 2 || z > BOUNDS.maxZ - 2) return false;
    for (let k = 0; k < 9; k++) { const a = k * 0.7853982, q = k === 8 ? 0 : r, t = layer(x + Math.cos(a) * q, z + Math.sin(a) * q, y + 1); if (Math.abs(t - y) > tol || t < levelAt(x, z) + 0.05) return false; }
    for (const c of listAt(x, z)) {
      if (!c.on || c.y0 > y + 5 || Math.max(c.y1, c.y1b) < y + 0.25) continue;
      const dx = x - c.x, dz = z - c.z;
      if (c.box ? Math.abs(dx * c.c - dz * c.s) < c.hx + r && Math.abs(dx * c.s + dz * c.c) < c.hz + r : Math.hypot(dx, dz) < c.r + r) return false;
    }
    return true;
  }
  return {
    terrain, layer, box, cyl, solids, resolve, raycastCamera, hides, open, deck, get topHit() { return topHit; },
    heightAt: (x, z) => (inCave && caveSdf(x, z) < 0 ? caveFloor(x, z) : terrain(x, z)),
    /** Called once a frame with the player so (x,z)-only queries know which layer you are on. */
    track(p) { lastY = p.y; inCave = p.y < CAVE_TOP && caveSdf(p.x, p.z) < 0 && terrain(p.x, p.z) > p.y + 1.2; return inCave; },
    get inCave() { return inCave; }, get lastY() { return lastY; },
  };
}
