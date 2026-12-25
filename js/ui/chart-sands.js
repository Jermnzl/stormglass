// The Vitrine surveyed: dunes by their crests and contours, rock by its cliffs, the lightning's glass, and the bay that used to be here, worked back out of the old land around it.
// Nothing here draws (chart-sands-ink.js does). Everything is in world metres and is worked out once, from the field the ground was built from (world.field) and the plan (world.layout).
import { clamp, lerp, smooth, vnoise } from '../world/util.js';
import * as PLOTS from '../vitrine/plots.js';
import { contour, ease, footpaths, round } from './chart-land.js';

/** Metres from every point of the grid to the nearest one where test(k) holds (exact: Felzenszwalb and Huttenlocher). */
function away({ W, H, cell }, test) {
  const d = new Float32Array(W * H), n = Math.max(W, H), f = new Float32Array(n), v = new Int32Array(n), z = new Float32Array(n + 1); for (let i = 0; i < d.length; i++) d[i] = test(i) ? 0 : 1e6;
  const pass = (m, at, step) => {
    for (let q = 0; q < m; q++) f[q] = d[at + q * step]; let k = 0; v[0] = 0; z[0] = -1e9; z[1] = 1e9;
    for (let q = 1; q < m; q++) { let s; do { const r = v[k]; s = (f[q] + q * q - f[r] - r * r) / (2 * q - 2 * r); } while (s <= z[k] && --k > -1); k++; v[k] = q; z[k] = s; z[k + 1] = 1e9; }
    k = 0; for (let q = 0; q < m; q++) { while (z[k + 1] < q) k++; d[at + q * step] = (q - v[k]) ** 2 + f[v[k]]; }
  };
  for (let x = 0; x < W; x++) pass(H, x, W); for (let y = 0; y < H; y++) pass(W, y * W, 1); for (let i = 0; i < d.length; i++) d[i] = Math.sqrt(d[i]) * cell; return d;
}
/** Soften a layer: `times` passes of a small blur. */
function blur(a, { W, H }, times) {
  let s = Float32Array.from(a); const t = new Float32Array(a.length);
  for (let q = 0; q < times; q++) {
    for (let j = 0, k = 0; j < H; j++) for (let i = 0; i < W; i++, k++) t[k] = (s[i ? k - 1 : k] + 2 * s[k] + s[i < W - 1 ? k + 1 : k]) / 4;
    for (let j = 0, k = 0; j < H; j++) for (let i = 0; i < W; i++, k++) s[k] = (t[j ? k - W : k] + 2 * t[k] + t[j < H - 1 ? k + W : k]) / 4;
  }
  return s;
}

/** For a land that only tells how high it is: soundings every metre and a half, the sea wherever low water reaches in from the west, and rock wherever the ground falls faster than sand can lie. */
function sound(world, L) {
  const B = L.BOUNDS, cell = 1.5, x0 = B.minX - 28, z0 = B.minZ - 28, W = Math.round((B.maxX - B.minX + 58) / cell) + 1, H = Math.round((B.maxZ - B.minZ + 56) / cell) + 1, n = W * H, f = { x0, z0, cell, W, H, h: new Float32Array(n), rock: new Uint8Array(n), town: new Uint8Array(n), cobble: new Uint8Array(n), dirt: new Uint8Array(n), shore: new Float32Array(n) };
  for (let i = 0; i < n; i++) { const x = x0 + (i % W) * cell, z = z0 + Math.floor(i / W) * cell, y = world.heightAt(x, z), t = Math.hypot(x - L.SQUARE.x, z - L.SQUARE.z); f.h[i] = Number.isFinite(y) ? y : -6; f.town[i] = 255 * (1 - smooth(22, 28, t)); f.cobble[i] = 255 * (1 - smooth(L.SQUARE.r, L.SQUARE.r + 2, t)); }
  const wet = new Uint8Array(n), todo = []; for (let j = 0; j < H; j++) if (f.h[j * W] < 0.04) { wet[j * W] = 1; todo.push(j * W); }
  while (todo.length) { const k = todo.pop(), i = k % W; for (const q of [i ? k - 1 : -1, i < W - 1 ? k + 1 : -1, k - W, k + W]) if (q >= 0 && q < n && !wet[q] && f.h[q] < 0.04) { wet[q] = 1; todo.push(q); } }
  const out = away(f, (k) => !wet[k]), inland = away(f, (k) => wet[k]); for (let i = 0; i < n; i++) f.shore[i] = wet[i] ? out[i] - cell / 2 : cell / 2 - inland[i];
  const steep = (k) => { let lo = 99, hi = -99; for (const t of [0, 3, -3, 3 * W, -3 * W, 2 * W + 2, 2 * W - 2, -2 * W + 2, -2 * W - 2]) { const y = f.h[k + t]; if (y < lo) lo = y; if (y > hi) hi = y; } return hi - lo > 7; };
  const high = (k) => f.h[k] > 11, edge = new Uint8Array(n); for (let k = W; k < n - W; k++) if (high(k) && !(high(k - 1) && high(k + 1) && high(k - W) && high(k + W))) edge[k] = steep(k) ? 1 : 2;
  const cliff = away(f, (k) => edge[k] === 1), gentle = away(f, (k) => edge[k] === 2); for (let k = 0; k < n; k++) f.rock[k] = high(k) && cliff[k] < 60 && cliff[k] <= gentle[k] ? 255 : 0;   // sand heaped against a cliff belongs to whichever edge is nearer
  return f;
}

/** Points of a sequence that stays evenly spread however many of them you take, so a closer look simply takes more. */
const spread = (B, i, s) => [B.minX + (((i + 1) * 0.7548776662 + s * 0.317) % 1) * (B.maxX - B.minX), B.minZ + (((i + 1) * 0.5698402910 + s * 0.731) % 1) * (B.maxZ - B.minZ)];
/** The same line with a point every metre and a half or so. */
function dense(p) { const o = [p[0]]; for (let i = 1; i < p.length; i++) { const [a, b] = p[i - 1], [c, d] = p[i], n = Math.max(1, Math.round(Math.hypot(c - a, d - b) / 1.5)); for (let k = 1; k <= n; k++) o.push([lerp(a, c, k / n), lerp(b, d, k / n)]); } return o; }

const known = new WeakMap();
export function survey(world) {
  const kept = known.get(world); if (kept) return kept;
  const L = { ...PLOTS, ...world.layout }, B = L.BOUNDS, f = world.field?.h && world.field.rock ? world.field : sound(world, L), { W, H, x0, z0, cell } = f, n = W * H, cx = (i) => x0 + (i % W) * cell, cz = (i) => z0 + Math.floor(i / W) * cell;
  const near = (x, z, m) => x > B.minX - m && x < B.maxX + m && z > B.minZ - m && z < B.maxZ + m;
  const node = (x, z) => clamp(Math.round((z - z0) / cell), 0, H - 1) * W + clamp(Math.round((x - x0) / cell), 0, W - 1);
  /** Any layer of the ground, smoothly between its grid points. */
  const at = (a, x, z) => { const u = clamp((x - x0) / cell, 0, W - 1.001), v = clamp((z - z0) / cell, 0, H - 1.001), i = u | 0, j = v | 0, k = j * W + i, s = u - i, t = v - j; return (a[k] * (1 - s) + a[k + 1] * s) * (1 - t) + (a[k + W] * (1 - s) + a[k + W + 1] * s) * t; };
  const h = (x, z) => at(f.h, x, z), slope = new Float32Array(n); for (let j = 1; j < H - 1; j++) for (let i = 1, k = j * W + 1; i < W - 1; i++, k++) slope[k] = Math.hypot(f.h[k + 1] - f.h[k - 1], f.h[k + W] - f.h[k - W]) / (2 * cell);
  const rock = blur(f.rock, f, 1); for (let k = 0; k < n; k++) rock[k] /= 255;

  const line = Float32Array.from(f.shore, (d) => -d), coast = contour(line, 0, f).filter((c) => c.p.length > 12).map((c) => round(ease(c, 2)));

  /* ---- the bay as it was: rock, the town on its quay, and a shore all round that the sand has since gone over ---- */
  const wander = (t, s) => 13 + (vnoise(t * 0.034, s) - 0.35) * 21 + (vnoise(t * 0.11, s + 7) - 0.5) * 6, old = new Uint8Array(n);
  for (let k = 0; k < n; k++) { const x = cx(k), z = cz(k); old[k] = f.rock[k] > 128 || f.town[k] > 128 || (x > B.minX - 8 + 14 * vnoise(z * 0.07, 5) && (z < B.minZ - wander(x, 3) + smooth(-70, -128, x) * 16 || z > B.maxZ + wander(x, 21) - smooth(-70, -128, x) * 20)) || x > B.maxX + wander(z, 40) * 0.8 ? 1 : 0; }
  const bay = away(f, (k) => old[k]), firm = away(f, (k) => !old[k]), stand = new Float32Array(n); for (let k = 0; k < n; k++) stand[k] = old[k] ? firm[k] : -bay[k]; const strand = blur(stand, f, 3), ghost = contour(strand, 0, f).filter((c) => c.p.length > 14).map((c) => round(ease(c, 3)));

  /* ---- cliffs: round the edge of the rock, noting which way it falls and how far; where sand has drifted up against it there is none ---- */
  const cliffs = [];
  for (const c of contour(rock, 0.5, f)) {
    const q = ease(c, 2).p, full = c.closed ? [...q, q[0]] : q; let run = null, left = 0; const end = () => { if (run?.length > 9) cliffs.push(run); run = null; };
    for (let i = 1; i < full.length; i++) {
      const [ax, az] = full[i - 1], [bx, bz] = full[i], l = Math.hypot(bx - ax, bz - az); let d = left;
      for (; d < l; d += 0.5) {
        const x = lerp(ax, bx, d / l), z = lerp(az, bz, d / l); let gx = 0, gz = 0; for (const e of [1.5, 3]) { gx += at(rock, x + e, z) - at(rock, x - e, z); gz += at(rock, x, z + e) - at(rock, x, z - e); } const s = Math.hypot(gx, gz); if (s < 0.05) { end(); continue; }
        const ux = gx / s, uz = gz / s; let up = 0, down = 0, top = h(x, z), foot = top; for (let e = 0.7; e < 7; e += 0.7) { const y = h(x + ux * e, z + uz * e); if (y > top + 0.3) { top = y; up = e; } } for (let e = 0.7; e < 8; e += 0.7) { const y = h(x - ux * e, z - uz * e); if (y < foot - 0.3) { foot = y; down = e; } else if (e - down > 2.2) break; }
        if (top - foot > 3.4 && near(x, z, 11)) (run ||= []).push({ x: x + ux * up * 0.7, z: z + uz * up * 0.7, nx: -ux, nz: -uz, up: 1, down: clamp(up * 0.7 + down, 2, 7), drop: top - foot, sea: false, low: false }); else end();
      }
      left = d - l;
    }
    end();
  }
  for (const run of cliffs) for (let k = 0; k < 5; k++) for (let i = 1; i < run.length - 1; i++) { const a = run[i - 1], b = run[i], c = run[i + 1]; let x = a.nx + 2 * b.nx + c.nx, z = a.nz + 2 * b.nz + c.nz; const l = Math.hypot(x, z) || 1; b.nx = x / l; b.nz = z / l; b.x = (a.x + 2 * b.x + c.x) / 4; b.z = (a.z + 2 * b.z + c.z) / 4; b.down = (a.down + 2 * b.down + c.down) / 4; }

  /* ---- dunes: contours every three metres, and the crests of the plan, each moved onto the highest ground beside it ---- */
  const soft = blur(f.h, f, 3), sandy = (p) => near(p[0], p[1], 7) && at(rock, p[0], p[1]) < 0.3 && at(f.shore, p[0], p[1]) < -4 && at(f.town, p[0], p[1]) < 60;
  const folds = [6, 9, 12, 15, 18, 21, 24, 27, 30].map((y) => ({ y, lines: contour(soft, y, f).map((c) => ease(c, 2)).flatMap((c) => { const bits = []; let run = []; for (const p of c.closed ? [...c.p, c.p[0]] : c.p) if (sandy(p)) run.push(p); else { if (run.length > 7) bits.push(run); run = []; } if (run.length > 7) bits.push(run); return bits; }) }));   // cut where the sand stops
  const crests = (L.RIDGES || []).map((r) => {
    const p = ease({ p: dense(r.pts), closed: false }, 9).p, o = p.map(([x, z], i) => {
      const a = p[Math.max(0, i - 2)], b = p[Math.min(p.length - 1, i + 2)], w = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; let nx = -(b[1] - a[1]) / w, nz = (b[0] - a[0]) / w; if (nx * r.lee[0] + nz * r.lee[1] < 0) { nx = -nx; nz = -nz; } let best = 0, y = h(x, z); for (let e = -5; e <= 5; e++) { const v = h(x + nx * e, z + nz * e); if (v > y + 0.02) { y = v; best = e; } } return { x: x + nx * best, z: z + nz * best, nx, nz, y };
    });
    for (let k = 0; k < 3; k++) for (let i = 1; i < o.length - 1; i++) { o[i].x = (o[i - 1].x + 2 * o[i].x + o[i + 1].x) / 4; o[i].z = (o[i - 1].z + 2 * o[i].z + o[i + 1].z) / 4; }
    for (const c of o) { let d = 0, y = c.y; while (d < 16) { const v = h(c.x + c.nx * (d + 1), c.z + c.nz * (d + 1)); if (v > y - 0.22) break; y = v; d += 1; } c.down = d; c.drop = c.y - y; } return o.filter((c) => near(c.x, c.z, 9));
  }).filter((o) => o.length > 8);

  /* ---- glass, paving, tracks and tall grass ---- */
  const glass = glazing(f, L), streets = contour(Float32Array.from(f.cobble), 118, f).filter((c) => c.closed && c.p.length > 9).map((c) => round(ease(c, 2))), tracks = footpaths(f), glazed = f.glassAt || ((x, z) => { let d = 9; for (const g of glass.lines) for (const p of g.p) d = Math.min(d, Math.hypot(p[0] - x, p[1] - z) - g.w / 2); return d; });
  const reeds = []; for (let i = 0; i < 90; i++) for (const [x, z, r] of L.TALL || []) { if (i > r * r * 1.5) continue; const a = ((i * 0.5698402910 + x * 0.13) % 1) * Math.PI * 2, q = r * 0.95 * Math.sqrt((i * 0.7548776662 + 0.3) % 1), px = x + Math.cos(a) * q, pz = z + Math.sin(a) * q; if (!f.tall || f.tall[node(px, pz)] > 0.3) reeds.push({ x: px, z: pz, s: i % 3 }); }

  /* ---- what lies about ---- */
  const busy = [[L.POOL, L.POOL.r + 2], ...L.STONES.map(([x, z]) => [{ x, z }, 4]), ...L.CHESTS.map(([x, z]) => [{ x, z }, 4])], free = (x, z) => f.town[node(x, z)] < 90 && f.cobble[node(x, z)] < 60 && f.dirt[node(x, z)] < 60 && !busy.some(([b, r]) => (b.x - x) ** 2 + (b.z - z) ** 2 < r * r) && glazed(x, z) > 1.2;
  const wide = { minX: B.minX - 20, maxX: B.maxX + 20, minZ: B.minZ - 20, maxZ: B.maxZ + 20 }, ripples = [], cracks = [], sand = [], scree = [], depths = [], swell = [], setts = [], bed = (k) => (f.bed ? f.bed[k] > 128 : cx(k) < L.SLIPWAY.x);
  for (let i = 0; i < 5200; i++) { const [x, z] = spread(wide, i, 1), k = node(x, z), s = slope[k]; if (rock[k] < 0.2 && f.shore[k] < -5 && s < 0.4 && !bed(k) && free(x, z)) ripples.push({ x, z, s: i % 3 }); }
  for (let i = 0; i < 3200; i++) { const [x, z] = spread(wide, i, 4), k = node(x, z); if (rock[k] < 0.2 && f.shore[k] < -7 && bed(k) && slope[k] < 0.22 && free(x, z)) cracks.push({ x, z, s: i % 4 }); }
  for (let i = 0; i < 20000; i++) { const [x, z] = spread(wide, i, 2), k = node(x, z); if (rock[k] < 0.3 && f.shore[k] < -1 && f.cobble[k] < 60 && glazed(x, z) > 0.6 && ((i * 0.618) % 1) < 0.1 + smooth(0.2, 0.6, slope[k]) * 0.4 + Math.exp(f.shore[k] / 7)) sand.push({ x, z }); }
  for (let i = 0; i < 5000; i++) { const [x, z] = spread(wide, i, 3), k = node(x, z); if (rock[k] > 0.9 && slope[k] < 0.7 && near(x, z, 7) && Math.hypot(x - L.ARENA.x, z - L.ARENA.z) > L.ARENA.r + 1 && Math.hypot(x - L.LAMP.x, z - L.LAMP.z) > 7) scree.push({ x, z, s: i % 4 }); }
  for (let i = 0; i < 26000 && setts.length < 2600; i++) { const [x, z] = spread({ minX: L.SQUARE.x - 34, maxX: L.SQUARE.x + 34, minZ: L.SQUARE.z - 34, maxZ: L.SQUARE.z + 34 }, i, 6); if (f.cobble[node(x, z)] > 200) setts.push({ x, z, s: i % 3 }); }
  for (let i = 0; i < 700; i++) { const x = B.minX - 90 + ((i * 0.75488) % 1) * 130, z = B.minZ - 120 + ((i * 0.56984 + 0.37) % 1) * (B.maxZ - B.minZ + 240), d = x < x0 ? 60 : at(f.shore, x, z); if (d > 10) swell.push({ x, z, s: i % 3 }); }
  // soundings: the ones in what is left of the sea, and the ones an older hand took all over the bay, back when it had water in it
  for (let i = 0; i < 900; i++) { const [x, z] = spread({ minX: B.minX - 70, maxX: B.maxX, minZ: B.minZ, maxZ: B.maxZ }, i, 5), d = x < x0 ? 60 : at(f.shore, x, z), m = x < x0 ? 80 : at(bay, x, z); if (d > 9) depths.push({ x, z, n: Math.round(2 + Math.min(22, d * 0.4) + (i % 4)), room: d }); else if (d < -8 && m > 6) depths.push({ x, z, n: Math.round(1 + Math.min(14, m * 0.26) + ((i * 7) % 5) * 0.8), room: m, ghost: true }); }

  const zones = L.ZONES, area = (x, z) => zones.find((q) => q.contains(x, z))?.id;
  const land = { f, at, h, area, inCave: () => false, cave: [], /** water now, or once */ wet: (x, z) => at(f.shore, x, z) > 1 || at(bay, x, z) > 1, coast, cliffs, folds, crests, ghost, bay, strand, old, rock, slope, glass, tracks, streets, setts, reeds, ripples, cracks, sand, scree, depths, swell, rings: new Map(), olds: new Map(), washes: {}, B, layout: L,
    /** A line of still water `d` metres out from the shore that is, and from the shore that was. */
    ring(d) { return this._line(this.rings, f.shore, d, 8); }, was(d) { return this._line(this.olds, strand, -d, 14); },
    _line(map, a, d, least) { const k = Math.round(d * 4) / 4; let r = map.get(k); if (!r) map.set(k, (r = contour(a, k, f).filter((c) => c.p.length > least).map((c) => ease(c, 2)))); return r; } };
  known.set(world, land); return land;
}

/** Where lightning ran. The ground keeps a fine map of it, and its edge is a set of closed shapes. Without one, the plan's own lines, as wide as it says. */
function glazing(f, L) {
  const m = f.glass; if (m?.px) {
    const W = m.w >> 1, H = m.h >> 1, a = new Float32Array(W * H), g = { W, H, x0: f.x0 + m.S, z0: f.z0 + m.S, cell: m.S * 2 }; for (let j = 0, k = 0; j < H; j++) for (let i = 0; i < W; i++, k++) { const q = j * 2 * m.w + i * 2; a[k] = 128 - (m.px[q] + m.px[q + 1] + m.px[q + m.w] + m.px[q + m.w + 1]) / 4; }
    const area = (p) => { let s = 0; for (let i = 0; i < p.length; i++) { const u = p[i], v = p[(i + 1) % p.length]; s += u[0] * v[1] - v[0] * u[1]; } return Math.abs(s) / 2; };
    return { lines: [], shapes: contour(a, 0, g).filter((c) => c.closed && area(c.p) > 3).map((c) => { const p = c.p.filter((_, i) => !(i % 4)); return p.length > 5 ? p : c.p; }) };   // a quarter of the points: glass breaks in straight lines
  }
  return { shapes: [], lines: (L.GLASS || []).map((g) => { const p = g.pts || g; return { p: ease({ p: dense(p), closed: false }, 3).p, w: 2 * (p.reduce((s, q) => s + (q[2] || 1.4), 0) / p.length) }; }) };
}
