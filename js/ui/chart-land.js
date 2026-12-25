// The chart-maker's survey: the island's own height grid and ground paint turned into lines a pen can follow.
// Nothing here draws. Everything is in world metres (x east, z south) and is worked out once per island.
// The first half (contour, ease, round, trails) knows nothing of any particular place: chart-sands.js surveys the Vitrine with the same tools.
import { GRID, BOUNDS, HOUSES, TALL, SEAROCKS, SHRINE, ARENA, LIGHT, BELLYARD, SQUARE, GATE, WRECK, ARCH, ZONES, caveSdf, buildField } from '../world/layout.js';
import { clamp, lerp, smooth, vnoise } from '../world/util.js';

/* ---------------------------------------------------------------- the ground */
const half = (v) => { const e = (v >> 10) & 31, m = v & 1023; return (v & 32768 ? -1 : 1) * (e ? 2 ** (e - 15) * (1 + m / 1024) : m * 2 ** -24); };
/** The grid the ground was built from, read back out of what the sea and the ground were painted with. */
function readBack(world) {
  const img = world.group.getObjectByName('sea').material.uniforms.uField.value.image, d = img.data, W = GRID.nx + 1, H = GRID.nz + 1, n = W * H;
  if (img.width !== W || img.height !== H || !(d instanceof Uint16Array)) return null;
  const f = { ...GRID, W, H }; let painted = 0; for (const k of ['h', 'shore', 'lawn', 'tall', 'flower']) f[k] = new Float32Array(n); for (const k of ['grass', 'dirt', 'cobble']) f[k] = new Uint8Array(n);
  for (let i = 0; i < n; i++) { const t = half(d[i * 4 + 3]); f.h[i] = half(d[i * 4]); f.shore[i] = half(d[i * 4 + 1]); f.lawn[i] = half(d[i * 4 + 2]); f.tall[i] = Math.max(0, t); f.flower[i] = Math.max(0, -t); }
  world.group.traverse((m) => {
    if (!/^ground_\d/.test(m.name)) return; const p = m.geometry.attributes.position.array, w = m.geometry.attributes.aW.array;
    for (let v = 0; v * 3 < p.length; v++) { const i = Math.round((p[v * 3 + 2] - f.z0) / f.cell) * W + Math.round((p[v * 3] - f.x0) / f.cell); f.grass[i] = w[v * 4 + 1]; f.dirt[i] = w[v * 4 + 2]; f.cobble[i] = w[v * 4 + 3]; painted++; }
  });
  // trust it only if it still says what the ground says: land inland, sea offshore, the same heights as underfoot
  let odd = 0, asked = 0; for (let i = 0; i < n; i += 97, asked++) { const y = f.h[i], off = world.heightAt ? Math.abs(y - world.heightAt(f.x0 + (i % W) * f.cell, f.z0 + Math.floor(i / W) * f.cell)) : 0; if (!(off < 0.4) || (y > 0.7 && f.shore[i] > 0.7) || (y < -0.7 && f.shore[i] < -0.7) || !(f.lawn[i] >= 0 && f.lawn[i] <= 1.01)) odd++; }
  return painted > 5000 && odd < asked * 0.03 ? f : null;
}
/** Working the ground out again takes a phone the best part of a second, so ask the world first. */
function groundOf(world) {
  if (world?.field?.h) return world.field;
  try { const f = readBack(world); if (f) return f; } catch { /* painted some other way now: start from the plans */ }
  return buildField();
}

/* ---------------------------------------------------------------- lines */
// where each kind of cell lets a line in and out, high ground on its left: corners tl 1, tr 2, br 4, bl 8; edges top 0, right 1, bottom 2, left 3
const TURNS = [[], [[3, 0]], [[0, 1]], [[3, 1]], [[1, 2]], [[3, 0], [1, 2]], [[0, 2]], [[3, 2]], [[2, 3]], [[2, 0]], [[0, 1], [2, 3]], [[2, 1]], [[1, 3]], [[1, 0]], [[0, 3]], []];
/** Every line where a grid of numbers crosses `level`: [{ p: [[x, z], ...], closed }]. */
export function contour(a, level, { W, H, x0, z0, cell }) {
  const next = new Map(), fed = new Set(), out = [];
  for (let j = 0; j < H - 1; j++) for (let i = 0, k = j * W; i < W - 1; i++, k++) {
    const n = (a[k] > level ? 1 : 0) | (a[k + 1] > level ? 2 : 0) | (a[k + W + 1] > level ? 4 : 0) | (a[k + W] > level ? 8 : 0); if (!n || n === 15) continue;
    const e = [2 * k, 2 * k + 3, 2 * (k + W), 2 * k + 1]; for (const [s, t] of TURNS[n]) { next.set(e[s], e[t]); fed.add(e[t]); }
  }
  const at = (e) => { const i = e >> 1, down = e & 1, q = down ? i + W : i + 1, t = (level - a[i]) / (a[q] - a[i]); return [x0 + ((i % W) + (down ? 0 : t)) * cell, z0 + (Math.floor(i / W) + (down ? t : 0)) * cell]; };
  const walk = (s) => { const p = []; let e = s; while (next.has(e)) { p.push(at(e)); const q = next.get(e); next.delete(e); e = q; } if (e !== s) p.push(at(e)); if (p.length > 3) out.push({ p, closed: e === s }); };
  for (const e of [...next.keys()]) if (!fed.has(e)) walk(e);
  for (const e of [...next.keys()]) if (next.has(e)) walk(e);
  return out;
}
/** Take the grid's stairs out of a line. */
export function ease({ p, closed }, times = 1) {
  const n = p.length; for (let k = 0; k < times; k++) p = p.map((q, i) => { if (!closed && (!i || i === n - 1)) return q; const a = p[(i + n - 1) % n], b = p[(i + 1) % n]; return [(a[0] + 2 * q[0] + b[0]) / 4, (a[1] + 2 * q[1] + b[1]) / 4]; });
  return { p, closed };
}
/** Corners cut once: twice the points, no kinks. */
export function round({ p, closed }) {
  const o = [], n = p.length; if (!closed) o.push(p[0]);
  for (let i = 0; i < (closed ? n : n - 1); i++) { const a = p[i], b = p[(i + 1) % n]; o.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]); }
  if (!closed) o.push(p[n - 1]); return { p: o, closed };
}
export const length = (p) => { let l = 0; for (let i = 1; i < p.length; i++) l += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return l; };

/** Peel a mask of cells down to its middle line (Zhang and Suen's thinning), follow it from end to end, and splice what belongs together. Lines of [x, z]. */
export function trails(m, { W, H, x0, z0, cell }, reach = 10) {
  const gone = []; let busy = true;
  while (busy) {
    busy = false;
    for (let s = 0; s < 2; s++) {
      gone.length = 0;
      for (let j = 1; j < H - 1; j++) for (let i = 1, k = j * W + 1; i < W - 1; i++, k++) {
        if (!m[k]) continue; const q = [m[k - W], m[k - W + 1], m[k + 1], m[k + W + 1], m[k + W], m[k + W - 1], m[k - 1], m[k - W - 1]]; let b = 0, c = 0; for (let t = 0; t < 8; t++) { b += q[t]; if (!q[t] && q[(t + 1) % 8]) c++; }
        if (b < 2 || b > 6 || c !== 1) continue; if (s ? q[0] * q[2] * q[6] || q[0] * q[4] * q[6] : q[0] * q[2] * q[4] || q[2] * q[4] * q[6]) continue; gone.push(k);
      }
      for (const k of gone) m[k] = 0; busy ||= gone.length > 0;
    }
  }
  // slanting paths come out as stairs: drop every step whose neighbours already touch
  for (let k = W; k < m.length - W; k++) {
    if (!m[k]) continue; const q = [m[k - W], m[k - W + 1], m[k + 1], m[k + W + 1], m[k + W], m[k + W - 1], m[k - 1], m[k - W - 1]]; let b = 0, runs = 0; for (let t = 0; t < 8; t++) b += q[t]; if (b < 2) continue;
    for (let t = 1; t < 8; t += 2) q[t] ||= q[t - 1] & q[(t + 1) % 8]; for (let t = 0; t < 8; t++) if (!q[t] && q[(t + 1) % 8]) runs++; if (runs === 1) m[k] = 0;
  }
  const near = (k) => [k - W, k + 1, k + W, k - 1, k - W + 1, k + W + 1, k + W - 1, k - W - 1].filter((q) => m[q]), used = new Set(), out = [];
  for (let k = 0; k < m.length; k++) {
    if (!m[k]) continue; const n0 = near(k); if (n0.length === 2) continue;
    for (const n of n0) {
      if (used.has(k * 1e6 + n)) continue; const p = [k, n]; let prev = k, cur = n;
      for (let g = 0; g < 900; g++) { const c = near(cur); if (c.length !== 2) break; const go = c[0] === prev ? c[1] : c[0]; prev = cur; cur = go; p.push(cur); }
      used.add(k * 1e6 + n); used.add(cur * 1e6 + prev); if (p.length > 2) out.push(p.map((q) => [x0 + (q % W) * cell, z0 + Math.floor(q / W) * cell]));
    }
  }
  // the peeling leaves the paths in bits: splice ends that lie close together and point at each other
  const tail = (p) => { const a = p.at(-1), b = p[Math.max(0, p.length - 4)], l = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1; return [a, (a[0] - b[0]) / l, (a[1] - b[1]) / l]; };
  for (;;) {
    let best = null, cost = reach;
    for (let i = 0; i < out.length; i++) for (let j = i + 1; j < out.length; j++) for (const [r, s] of [[0, 0], [0, 1], [1, 0], [1, 1]]) {
      const [a, ax, az] = tail(r ? [...out[i]].reverse() : out[i]), [b, bx, bz] = tail(s ? [...out[j]].reverse() : out[j]), dx = b[0] - a[0], dz = b[1] - a[1], d = Math.hypot(dx, dz), turn = ax * bx + az * bz;   // -1: they point straight at each other
      const c = d + (turn + 1) * 9 + (d > 2 ? (2 - (ax * dx + az * dz) / d + (bx * dx + bz * dz) / d) * 2.4 : 0); if (c < cost) { cost = c; best = [i, j, r, s]; }
    }
    if (!best) break; const [i, j, r, s] = best, a = r ? out[i].reverse() : out[i], b = s ? out[j] : out[j].reverse(); out[i] = a.concat(b); out.splice(j, 1);
  }
  return out;
}
/** The footpaths: the middle of the painted dirt. */
export function footpaths(f) {
  const { W, H, x0, z0, cell } = f, m = new Uint8Array(W * H);
  for (let j = 1; j < H - 1; j++) for (let i = 1, k = j * W + 1; i < W - 1; i++, k++) if (f.dirt[k] > 26) for (const q of [k, k - 1, k + 1, k - W, k + W, k - W - 1, k - W + 1, k + W - 1, k + W + 1]) m[q] = 1;   // a cell fatter all round, to close the gaps the torn edges leave
  const paths = trails(m, f).filter((p) => length(p) > 7).map((p) => ease({ p, closed: false }, 6));
  for (const { p } of paths) for (const end of [0, 1]) {              // an end that stops just short of another path, or of the cobbles, reaches it
    const e = end ? p.at(-1) : p[0]; let hit = null, bd = 7.5; const see = (x, z) => { const d = Math.hypot(x - e[0], z - e[1]); if (d < bd) { bd = d; hit = [x, z]; } };
    for (const q of paths) if (q.p !== p) for (const [x, z] of q.p) see(x, z);
    for (let k = 0; k < m.length; k++) if (f.cobble[k] > 140) see(x0 + (k % W) * cell, z0 + Math.floor(k / W) * cell);
    if (hit) { if (end) p.push(hit); else p.unshift(hit); }
  }
  return paths;
}

/* ---------------------------------------------------------------- the survey */
/** Points of a sequence that stays evenly spread however many of them you take, so a closer look simply takes more. */
const spread = (i, s) => [BOUNDS.minX + (((i + 1) * 0.7548776662 + s * 0.317) % 1) * (BOUNDS.maxX - BOUNDS.minX), BOUNDS.minZ + (((i + 1) * 0.5698402910 + s * 0.731) % 1) * (BOUNDS.maxZ - BOUNDS.minZ)];
const known = new WeakMap(); let plain = null;
export function survey(world) {
  const kept = world?.group ? known.get(world) : plain; if (kept) return kept;
  const f = groundOf(world), { W, H, x0, z0, cell } = f, n = W * H;
  const node = (x, z) => clamp(Math.round((z - z0) / cell), 0, H - 1) * W + clamp(Math.round((x - x0) / cell), 0, W - 1);
  /** Any layer of the ground, smoothly between its grid points. */
  const at = (a, x, z) => { const u = clamp((x - x0) / cell, 0, W - 1.001), v = clamp((z - z0) / cell, 0, H - 1.001), i = u | 0, j = v | 0, k = j * W + i, s = u - i, t = v - j; return (a[k] * (1 - s) + a[k + 1] * s) * (1 - t) + (a[k + W] * (1 - s) + a[k + W + 1] * s) * t; };
  const h = (x, z) => at(f.h, x, z), grad = (x, z, e = 1.4) => [(h(x + e, z) - h(x - e, z)) / (2 * e), (h(x, z + e) - h(x, z - e)) / (2 * e)];

  const coast = contour(f.h, 0.04, f).filter((c) => c.closed && c.p.length > 5).map((c) => round(ease(c)));
  for (const c of coast) { let a = 0; for (let i = 0, n = c.p.length; i < n; i++) { const p = c.p[i], q = c.p[(i + 1) % n]; a += p[0] * q[1] - q[0] * p[1]; } c.rock = a < 0 && a > -90; }   // a sea rock: a scrap of land small enough to be hidden under the picture of it
  for (const c of coast) c.sheer = c.p.map(([x, z]) => smooth(0.9, 2, Math.hypot(...grad(x, z))));   // where a cliff goes straight down into the water the shore itself is only a thin line
  // rings of quiet water: distance from the shore, but only out at sea (the pool in the cave has a shore too)
  const sea = new Float32Array(n); for (let i = 0; i < n; i++) sea[i] = f.h[i] < 0.6 || f.shore[i] < 0 ? f.shore[i] : -1;
  const shoal = contour(f.h, -0.86, f).filter((c) => c.closed && c.p.length > 12).map((c) => round(ease(c, 2)));

  // cliffs: follow a height that only cliffs cross, and wherever the ground is steep there note which way it falls and how far
  const cliffs = [];
  for (const [level, brow] of [[8.3, 99], [19.8, 99], [5.2, 8.4]]) for (const c of contour(f.h, level, f)) {              // the third picks up the low ends that never reach the first
    const line = ease(c, 1).p, full = c.closed ? [...line, line[0]] : line; let run = null, left = 0;
    for (let i = 1; i < full.length; i++) {
      const [ax, az] = full[i - 1], [bx, bz] = full[i], l = Math.hypot(bx - ax, bz - az); let d = left;
      for (; d < l; d += 0.5) {
        const x = lerp(ax, bx, d / l), z = lerp(az, bz, d / l), [gx, gz] = grad(x, z), s = Math.hypot(gx, gz); let up = 0, down = 0, top = h(x, z), foot = top;
        if (s > 0.85) { const ux = gx / s, uz = gz / s; while (up < 5) { const q = h(x + ux * (up + 0.7), z + uz * (up + 0.7)); if (q < top + 0.3) break; top = q; up += 0.7; } while (down < 6 && foot > 0) { const q = h(x - ux * (down + 0.7), z - uz * (down + 0.7)); if (q > foot - 0.3) break; foot = q; down += 0.7; }
          if (top - foot > 2.6 && top < brow) { (run ||= []).push({ x, z, nx: -ux, nz: -uz, up, down, drop: top - Math.max(0, foot), sea: foot < 0.4 }); continue; } }
        if (run?.length > 5) cliffs.push(run); run = null;
      }
      left = d - l;
    }
    if (run?.length > 5) cliffs.push(run);
    if (brow < 99) for (const q of cliffs) q.low ??= true; else for (const q of cliffs) q.low ??= false;
  }
  for (const run of cliffs) for (let k = 0; k < 3; k++) for (let i = 1; i < run.length - 1; i++) { const a = run[i - 1], b = run[i], c = run[i + 1]; let x = a.nx + 2 * b.nx + c.nx, z = a.nz + 2 * b.nz + c.nz; const l = Math.hypot(x, z) || 1; b.nx = x / l; b.nz = z / l; b.down = (a.down + 2 * b.down + c.down) / 4; }

  const cobble = Float32Array.from(f.cobble), streets = contour(cobble, 118, f).filter((c) => c.closed && c.p.length > 9).map((c) => round(ease(c, 2)));
  const tracks = footpaths(f);

  /* ---- what grows and lies about ---- */
  const busy = [[SHRINE, 12], [ARENA, 11.5], [LIGHT, 8], [BELLYARD, 11], [SQUARE, 10], [GATE, 6], [ARCH, 6], [{ x: -97.2, z: -17 }, 4], ...HOUSES.map((b) => [b, 7])], hull = (x, z) => Math.abs(x - WRECK.x + 3) < 21 && Math.abs(z - WRECK.z) < 6;
  const free = (x, z, m = 0) => !busy.some(([b, r]) => (b.x - x) ** 2 + (b.z - z) ** 2 < (r + m) ** 2) && !hull(x, z) && Math.max(f.dirt[node(x, z)], f.cobble[node(x, z)]) < 36;
  const steep = (x, z) => Math.hypot(...grad(x, z)) > 0.55, put = (list, x, z, more) => list.push({ x, z, ...more });
  const tufts = [], sand = [], thrift = [], gorse = [], stones = [], reeds = [], swell = [], depths = [], setts = [];
  for (let i = 0; i < 5200; i++) { const [x, z] = spread(i, 1), k = node(x, z); if (f.lawn[k] > 0.7 && f.tall[k] < 0.15 && free(x, z) && !steep(x, z)) put(tufts, x, z, { s: i % 3 }); }
  for (let i = 0; i < 30000; i++) { const [x, z] = spread(i, 2), k = node(x, z), y = h(x, z); if (y > 0.12 && y < 3 && f.grass[k] < 110 && f.cobble[k] < 60 && !hull(x, z) && ((i * 0.618) % 1) < 0.24 + Math.exp(f.shore[k] / 7)) put(sand, x, z); }
  for (let i = 0; i < 26000; i++) { const [x, z] = spread(i, 6), k = node(x, z); if (f.cobble[k] > 200 && Math.hypot(x - ARENA.x, z - ARENA.z) > 12) put(setts, x, z, { s: i % 3 }); }
  for (let i = 0; i < 9000; i++) { const [x, z] = spread(i, 3), k = node(x, z); if (f.flower[k] > 0.3 && free(x, z) && !steep(x, z)) put(thrift, x, z, { s: i % 5 }); }
  for (let i = 0; i < 1500 && gorse.length < 64; i++) { const [x, z] = spread(i, 4), k = node(x, z); if (f.lawn[k] > 0.7 && f.h[k] > 7 && f.tall[k] < 0.1 && vnoise(x * 0.06 + 11, z * 0.06) > 0.47 && free(x, z, 1) && !steep(x, z) && !gorse.some((q) => Math.hypot(q.x - x, q.z - z) < 8)) put(gorse, x, z, { s: i % 4 }); }
  for (let i = 0; i < 900 && stones.length < 26; i++) { const [x, z] = spread(i, 5), y = h(x, z); if (y > -0.2 && y < 2.8 && x > -54 && f.grass[node(x, z)] < 90 && free(x, z, 1) && !steep(x, z) && !stones.some((q) => Math.hypot(q.x - x, q.z - z) < 9)) put(stones, x, z, { s: i % 4, r: 0.9 + (i % 5) * 0.16 }); }
  for (const [x, z, r] of SEAROCKS) put(stones, x, z, { s: Math.abs(Math.round(x)) % 4, r: r * 0.86, sea: true });
  for (let i = 0; i < 110; i++) for (const [x, z, r] of TALL) { if (i > r * r * 1.5) continue; const a = ((i * 0.5698402910 + x * 0.13) % 1) * Math.PI * 2, q = r * 0.95 * Math.sqrt((i * 0.7548776662 + 0.3) % 1), px = x + Math.cos(a) * q, pz = z + Math.sin(a) * q; if (f.tall[node(px, pz)] > 0.3) put(reeds, px, pz, { s: i % 3 }); }   // patch by patch in turn, so that any number of stems covers them all evenly
  const far = (x, z) => (x < x0 || z < z0 || x > x0 + W * cell || z > z0 + H * cell ? 60 : at(f.shore, x, z));
  for (let i = 0; i < 700; i++) { const x = -260 + ((i * 0.75488) % 1) * 520, z = -210 + ((i * 0.56984 + 0.37) % 1) * 420, d = far(x, z); if (d > 15) put(swell, x, z, { s: i % 3 }); }
  for (let i = 0; i < 420; i++) { const x = -260 + ((i * 0.75488 + 0.21) % 1) * 520, z = -210 + ((i * 0.56984 + 0.6) % 1) * 420, d = far(x, z); if (d > 12) put(depths, x, z, { n: Math.round(Math.max(1, -h(x, z)) * 0.55 + Math.min(26, d * 0.32) + (i % 4)) }); }

  // how the high ground lies, for the older hand's pencil
  const folds = [4.4, 12.9, 14.1, 15.3, 16.5, 17.7].flatMap((y) => contour(f.h, y, f)).filter((c) => c.p.length > 24).map((c) => ease(c, 8));

  // the cave runs under the headland, so it gets a line of its own
  const under = new Float32Array(n).fill(-9); for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const x = x0 + i * cell, z = z0 + j * cell; if (x > 34 && x < 88 && z > -32 && z < 10) under[j * W + i] = -caveSdf(x, z); }
  const cave = contour(under, 0, f).filter((c) => c.closed && c.p.length > 12).map((c) => ease(c, 2));
  /** Which named area a spot on the surface belongs to. */
  const area = (x, z) => ZONES.find((q) => !q.cave && (q.high ? h(x, z) > 6.5 : q.contains(x, z)))?.id;
  const inCave = (p) => caveSdf(p.x, p.z) < 0.5 && p.y != null && p.y < h(p.x, p.z) - 2.5;

  const land = { f, at, h, area, inCave, coast, sea, shoal, cliffs, streets, tracks, tufts, sand, thrift, gorse, stones, reeds, swell, depths, setts, folds, cave, rings: new Map(), washes: {},
    /** A line of still water `d` metres out from the shore. */
    ring(d) { const k = Math.round(d * 4) / 4; let r = this.rings.get(k); if (!r) this.rings.set(k, (r = contour(sea, k, f).filter((c) => c.closed && c.p.length > 8).map((c) => ease(c, 2)))); return r; } };
  if (world?.group) known.set(world, land); else plain = land; return land;
}
