// The Eye on paper: islands in the air, seen a little from the south, so that the rock hanging under each one shows. Round each island lie rings, one for every eight metres it hangs over the sea of cloud: the more rings, the higher you have to fly.
// The roads of wind are arrows. Round everything stands the storm, black and full of lightning, until she sleeps. Drawn from the plan (world.layout) and the field the ground was built from (world.field), with the pens of the isle's chart (chart-ink.js).
import { clamp, lerp, smooth, vnoise } from '../world/util.js';
import { curve } from '../core/kite.js';
import { BRASS, FOAM, INK, PAPER, PENCIL, RED, SEA, STONE, WIND, grow, lay, make, nib, onPage, press, rgb, rose, tooth, trace } from './chart-ink.js';
import { contour, ease, round } from './chart-land.js';
import { planks } from './chart-tapersea-ink.js';
import { BOLTTREE, FIRSTLIGHT, GLASS, HUSHHUT, PAPERTREE, PERCH, RING, WRECKED } from './chart-eye-pics.js';

const WALL = '#3a4663', AIR = '#1c7f88', ROCKY = '#6d7494', DEEPROCK = '#4a5072', UP = 0.36, STEP = 8;
const TOP = { wreck: '#d9cfa8', hush: '#c6d59b', fleet: '#cfd3b0', strikes: '#9fa8b8', paperwood: '#efe6cb', foot: '#cdd0cc', lamp: '#dcd6c8' };

/* ---------------------------------------------------------------- the survey */
const known = new WeakMap(), spread = (B, i, s) => [B.minX + (((i + 1) * 0.7548776662 + s * 0.317) % 1) * (B.maxX - B.minX), B.minZ + (((i + 1) * 0.5698402910 + s * 0.731) % 1) * (B.maxZ - B.minZ)];
/** How far every point lies from anything to stand on: the islands, and the ships and the Bridge between them, which are nobody's ground but have to be walked before they are inked. */
function firm(L, f) {
  const a = Float32Array.from(f.rim), near = (x0, x1, z0, z1, d) => { for (let j = Math.max(0, Math.floor((z0 - 9 - f.z0) / f.cell)); j <= Math.min(f.H - 1, Math.ceil((z1 + 9 - f.z0) / f.cell)); j++) for (let i = Math.max(0, Math.floor((x0 - 9 - f.x0) / f.cell)); i <= Math.min(f.W - 1, Math.ceil((x1 + 9 - f.x0) / f.cell)); i++) { const k = j * f.W + i; a[k] = Math.min(a[k], d(f.x0 + i * f.cell, f.z0 + j * f.cell)); } };
  for (const b of [...L.BRIDGE.parts.map((q) => [q.a[0], q.a[2], q.b[0], q.b[2], L.BRIDGE.w / 2]), ...L.SHIPS.map((s) => { const u = Math.sin(s.ry) * (s.l - s.w) / 2, v = Math.cos(s.ry) * (s.l - s.w) / 2; return [s.x - u, s.z - v, s.x + u, s.z + v, s.w / 2]; })]) { const [x0, z0, x1, z1, r] = b, ex = x1 - x0, ez = z1 - z0; near(Math.min(x0, x1), Math.max(x0, x1), Math.min(z0, z1), Math.max(z0, z1), (x, z) => { const t = clamp(((x - x0) * ex + (z - z0) * ez) / (ex * ex + ez * ez), 0, 1); return Math.hypot(x - x0 - ex * t, z - z0 - ez * t) - r; }); }
  return a;
}
export function survey(world) {
  const had = known.get(world); if (had) return had; const L = world.layout, B = L.BOUNDS, f0 = world.field?.rim ? world.field : L.buildField(), f = { ...f0, shore: firm(L, f0) }, { W, H, x0, z0, cell } = f;
  const at = (a, x, z) => { const u = clamp((x - x0) / cell, 0, W - 1.001), v = clamp((z - z0) / cell, 0, H - 1.001), i = u | 0, j = v | 0, k = j * W + i, s = u - i, t = v - j; return (a[k] * (1 - s) + a[k + 1] * s) * (1 - t) + (a[k + W] * (1 - s) + a[k + W + 1] * s) * t; }, h = (x, z) => at(f.h, x, z);
  // each island by itself: how far every point round it lies off its edge, so that its rings can be drawn at any distance
  const isles = L.ISLANDS.map((I) => {
    const c = 1.2, r = 26, X0 = Math.min(...I.lobes.map((l) => l[0] - l[2])) - r, X1 = Math.max(...I.lobes.map((l) => l[0] + l[2])) + r, Z0 = Math.min(...I.lobes.map((l) => l[1] - l[2])) - r, Z1 = Math.max(...I.lobes.map((l) => l[1] + l[2])) + r, g = { x0: X0, z0: Z0, cell: c, W: Math.ceil((X1 - X0) / c), H: Math.ceil((Z1 - Z0) / c) }, a = new Float32Array(g.W * g.H); for (let k = 0; k < a.length; k++) a[k] = -L.offIsland(I, X0 + (k % g.W) * c, Z0 + Math.floor(k / g.W) * c);
    const lines = (d) => contour(a, -d, g).filter((q) => q.closed && q.p.length > 8).map((q) => round(ease(q, 2)).p), kept = new Map(), mid = I.lobes.reduce((s, l) => [s[0] + l[0] / I.lobes.length, s[1] + l[1] / I.lobes.length], [0, 0]);
    return { I, mid, edge: lines(0), tiers: Math.max(1, Math.round(I.y / STEP)), /** The outline d metres further out, in pieces: where a neighbour is nearer, that is the neighbour's air. */ ring(d) { const q = Math.round(d * 4) / 4; let out = kept.get(q); if (!out) { out = []; for (const p of lines(q)) { let run = []; for (const v of [...p, p[0]]) { if (at(f.rim, ...v) > q - 0.9 || q < 1.5) run.push(v); else { if (run.length > 5) out.push(run); run = []; } } if (run.length > 5) out.push(run); } kept.set(q, out); } return out; } };
  }).sort((p, q) => p.I.y - q.I.y);
  const puffs = []; for (let i = 0; i < 420; i++) { const [x, z] = spread({ minX: B.minX - 60, maxX: B.maxX + 60, minZ: B.minZ - 40, maxZ: B.maxZ + 40 }, i, 2); puffs.push({ x, z, s: i % 3 }); }
  const tufts = []; for (let i = 0; i < 1500; i++) { const [x, z] = spread(B, i, 1), k = clamp(Math.round((z - z0) / cell), 0, H - 1) * W + clamp(Math.round((x - x0) / cell), 0, W - 1); if (f.rim[k] < -1.4 && !f.keep?.[k] && !(f.path?.[k] > 40)) tufts.push({ x, z, s: i % 3 }); }
  // how high each hangs, as the soundings on a sea chart say how deep: a number beside its rings, on the side with the most air
  const depths = isles.map((S) => { let best = null; for (let a = 0; a < 6.28; a += 0.3) { let d = 4; while (d < 60 && L.offIsland(S.I, S.mid[0] + Math.cos(a) * d, S.mid[1] + Math.sin(a) * d) < S.tiers * 1.5 + 5) d += 1; const x = S.mid[0] + Math.cos(a) * d, z = S.mid[1] + Math.sin(a) * d, room = at(f.rim, x, z) - (L.offEdge(x, z) > -8 ? 30 : 0) - Math.abs(Math.sin(a)) * 3; if (!best || room > best.room) best = { x, z, room, n: `${S.I.y} m` }; } return { ...best, room: 99 }; }).reverse();
  // a point of the storm wall, looking out from the middle at angle a, d metres behind the line where it turns a flyer round
  const mx = (B.minX + B.maxX) / 2, mz = (B.minZ + B.maxZ) / 2, rimAt = (a, d) => { let lo = 0, hi = 320; for (let i = 0; i < 13; i++) { const m = (lo + hi) / 2; if (L.offEdge(mx + Math.cos(a) * m, mz + Math.sin(a) * m) < d) lo = m; else hi = m; } return [mx + Math.cos(a) * lo, mz + Math.sin(a) * lo]; };
  const zones = L.ZONES, land = { rimAt, f, at, h, isles, depths, puffs, tufts, washes: {}, B, layout: L, roads: L.WINDS.map((w) => ({ ...w, line: curve(w.pts, 3) })), area: (x, z) => zones.find((q) => q.contains(x, z))?.id, inCave: () => false, cave: [], wet: (x, z) => at(f.rim, x, z) > 1, wall: (x, z) => 1 + L.offEdge(x, z) / 118 }; known.set(world, land); return land;
}

/* ---------------------------------------------------------------- washes */
export function washes(land, a, state) {
  const calm = !!state?.told, key = calm ? 'c' : 's'; if (land.washes[key]) return land.washes[key]; const { f, layout: L } = land, { W, H } = f, c0 = make(W, H), g = c0.getContext('2d'), im = g.createImageData(W, H), c1 = make(W, H), g1 = c1.getContext('2d'), air = g1.createImageData(W, H), who = L.ISLANDS.map((I) => rgb(TOP[I.id] || '#c3cfa4')), mix = (o, p, t) => { for (let q = 0; q < 3; q++) o[q] += (p[q] - o[q]) * t; };
  const C = { gold: rgb('#fdf3d9'), pale: rgb('#ece6f3'), violet: rgb('#c9c6e2'), wall: rgb(calm ? '#dfe9ee' : WALL), storm: rgb(calm ? '#c4d8e2' : '#59658a'), path: rgb('#f4ead0'), tall: rgb('#a9b97c'), dark: rgb('#7d8370') };
  for (let i = 0; i < W * H; i++) {
    const x = f.x0 + (i % W) * f.cell, z = f.z0 + Math.floor(i / W) * f.cell, n1 = vnoise(x * 0.043 + z * 0.021, z * 0.043 - x * 0.021 + 9), n2 = vnoise(x * 0.15 + z * 0.1 + 5, z * 0.15 - x * 0.1), c = [...C.gold], v = 1 - (n1 * 0.6 + n2 * 0.4 - 0.5) * 0.06, e = land.wall(x, z) + (n1 - 0.5) * 0.16 + (n2 - 0.5) * 0.04; mix(c, C.pale, smooth(0.25, 0.7, e)); mix(c, C.violet, smooth(0.62, 0.93, e)); mix(c, C.storm, smooth(0.9, 1.02, e)); mix(c, C.wall, smooth(1, 1.16, e)); air.data.set([c[0] * v, c[1] * v, c[2] * v, 255], i * 4);
    if (f.who[i] >= 0 && f.rim[i] < 3) { c.splice(0, 3, ...who[f.who[i]]); mix(c, C.tall, (f.tall[i] || 0) * 0.7); mix(c, C.path, (f.path[i] / 255) * 0.9); mix(c, C.dark, clamp((n1 - 0.55) * 1.2, 0, 0.3)); const up = clamp((f.h[i] - L.ISLANDS[f.who[i]].y) * 0.06, -0.1, 0.3); mix(c, up > 0 ? C.gold : C.dark, Math.abs(up)); }
    im.data.set([c[0] * v, c[1] * v, c[2] * v, 255], i * 4);
  }
  g.putImageData(im, 0, 0); g1.putImageData(air, 0, 0); return (land.washes[key] = { all: c0, air: c1, beyond: calm ? '#dfe9ee' : WALL });
}

/* ---------------------------------------------------------------- the pieces */
const pts = (V, p) => p.map((q) => V.at(q[0], q[1])), stroke = (g, list, closed) => { g.beginPath(); for (const p of list) trace(g, p, closed); g.stroke(); };
/** Under the lid of an island, straight down the page whichever way the chart lies: rock, in knuckles and points, longest in the middle. */
function under(g, V, { I, edge }, soft) {
  const { k } = V, deep = (3 + I.deep) * UP * k * 0.95; for (const p of edge) {
    const q = pts(V, p); if (!q.some((v) => onPage(V, v, deep + 20))) continue; let x0 = Infinity, x1 = -Infinity; for (const [x] of q) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); } const n = Math.max(6, Math.round((x1 - x0) / Math.max(2.2, k * 1.4))), low = Array(n + 1).fill(-Infinity);
    for (let i = 0; i < q.length; i++) { const [ax, ay] = q[i], [bx, by] = q[(i + 1) % q.length]; for (let u = Math.ceil(((Math.min(ax, bx) - x0) / (x1 - x0)) * n); u <= Math.floor(((Math.max(ax, bx) - x0) / (x1 - x0)) * n); u++) { const X = x0 + (u / n) * (x1 - x0), t = Math.abs(bx - ax) < 1e-6 ? 0 : (X - ax) / (bx - ax); low[u] = Math.max(low[u], lerp(ay, by, clamp(t, 0, 1))); } }
    const top = low.map((y, i) => [x0 + (i / n) * (x1 - x0), Number.isFinite(y) ? y : q[0][1]]), foot = top.map(([x, y], i) => { const u = i / n, w = Math.pow(Math.sin(u * Math.PI), 0.62), v = vnoise(I.y * 3 + (i * 37) / Math.max(12, n), 5); return [x, y + deep * w * (0.42 + 0.95 * v * v + (i % 3 === 1 ? 0.13 : 0))]; });
    g.beginPath(); trace(g, [...top, ...foot.slice().reverse()], true); g.fillStyle = soft ? PAPER : ROCKY; g.fill(); if (soft) { g.strokeStyle = PENCIL; g.lineWidth = 0.9; stroke(g, [foot]); continue; }
    g.save(); g.clip(); g.fillStyle = DEEPROCK; g.beginPath(); trace(g, [...top.map(([x, y]) => [x + (x1 - x0) * 0.16, y + deep * 0.34]), [x1 + 9, 1e4], [x0 - 9 + (x1 - x0) * 0.3, 1e4]], true); g.globalAlpha = 0.6; g.fill(); g.globalAlpha = 1; g.beginPath(); for (let i = 1; i < n; i++) { const [x, y] = top[i], y1 = lerp(y, foot[i][1], 0.35 + 0.5 * vnoise(i * 3.1, I.y)); if (i % 2 || k > 2.4) { g.moveTo(x, y + 1); g.lineTo(x - 0.6, y1); } } g.strokeStyle = '#2b3150'; g.lineWidth = 0.7; g.globalAlpha = 0.65; g.stroke(); g.restore(); g.globalAlpha = 1;
    g.fillStyle = INK; nib(g, foot, false, (nx, ny, i) => 0.55 + 0.35 * vnoise(i * 0.4, 1));
  }
}
function island(g, V, land, S, o) {
  const { k } = V, gap = clamp(k * 1.5, 2.9, 7) / k; g.lineJoin = g.lineCap = 'round';
  g.strokeStyle = '#6c6fa8'; for (let i = S.tiers; i > 0; i--) { g.globalAlpha = lerp(0.85, 0.35, i / 8); g.lineWidth = i === S.tiers ? 1.150 : 0.85; stroke(g, S.ring(i * gap + 0.5).map((p) => pts(V, p))); } g.globalAlpha = 1;
  under(g, V, S); g.save(); g.beginPath(); for (const p of S.edge) trace(g, pts(V, p), true); g.clip(); lay(g, V, washes(land, V.a, o).all, land.f); g.restore();
  g.fillStyle = INK; for (const p of S.edge) nib(g, pts(V, p), true, (nx, ny, i) => (0.6 + 0.55 * Math.max(0, nx * 0.3 + ny * 0.9) + 0.2 * vnoise(i * 0.17, 1)) * clamp(k / 1.7, 0.85, 1.5));
}
function sky(g, V, land, o) {
  const { k } = V, w = washes(land, V.a, o), rim = land.rimAt, calm = o.told; g.fillStyle = w.beyond; g.fillRect(0, 0, V.w, V.h); lay(g, V, w.air, land.f); g.lineCap = g.lineJoin = 'round';
  g.strokeStyle = '#8f8fc0'; g.lineWidth = 0.95; g.globalAlpha = 0.6; g.beginPath(); const t = clamp(grow(k, 1), 0.9, 1.8); for (const q of land.puffs) { const e = land.wall(q.x, q.z); if (e > 0.92 || land.at(land.f.rim, q.x, q.z) < 15) continue; const [x, y] = V.at(q.x, q.z); if (!onPage(V, [x, y])) continue; const r = (3 + q.s) * t; g.moveTo(x - r * 1.7, y); g.quadraticCurveTo(x - r * 1.6, y - r * 0.9, x - r * 0.7, y - r * 0.7); g.quadraticCurveTo(x - r * 0.1, y - r * 1.5, x + r * 0.7, y - r * 0.75); g.quadraticCurveTo(x + r * 1.7, y - r * 0.8, x + r * 1.7, y); } g.stroke(); g.globalAlpha = 1;
  // the wall: long strokes that all lean the same way round, and lightning standing in it like trees
  const seg = 46; for (let lane = 0; lane < 5; lane++) for (let s = 0; s < seg; s++) { const a0 = ((s + (lane % 2) * 0.5 + vnoise(s, lane) * 0.5) / seg) * 6.2832, len = 0.13 + 0.13 * vnoise(s * 3, lane * 7), R = 0.985 + lane * 0.075, p = []; for (let i = 0; i <= 9; i++) { const u = i / 9, a = a0 + u * len, r = R + 0.055 * u + 0.012 * Math.sin(u * 5 + s); p.push(V.at(...rim(a, (r - 1) * 118))); } if (!p.some((q) => onPage(V, q))) continue; g.fillStyle = calm ? '#8fb2c4' : ['#1d2438', '#1d2438', '#8c97ba'][(s + lane) % 3]; nib(g, p, false, (nx, ny, i) => (calm ? 0.45 : 0.4 + (1.300 + lane * 0.25) * Math.sin((i / 9) * Math.PI)) * clamp(k / 1.4, 0.8, 1.600)); }
  if (!calm) for (let i = 0; i < 17; i++) { const a = (i / 17) * 6.2832 + 0.18, r = 1.075 + 0.05 * (i % 3), [x, y] = V.at(...rim(a, (r - 1) * 118)), s = clamp(k, 0.9, 2) * (1 + (i % 2) * 0.35); if (onPage(V, [x, y])) press(g, [['M1.500-12-2.300-4.700H.3L-2.200 2.500M.3-4.700 3-1.800', null, 1.700, '#ffe9a8']], x, y, s); }
}
/** Roads of wind: two thin lines and a row of arrowheads between them. One that does not blow yet is only dots. */
function winds(g, V, land, o, bold = 0) {
  if (!o.wires) return; const { k } = V, blows = new Set(o.wires.map((w) => w.id)); g.lineCap = g.lineJoin = 'round'; for (const r of land.roads) {
    const p = pts(V, r.line.map((q) => [q[0], q[2]])), on = blows.has(r.id), wide = bold ? 3.4 * bold : clamp(r.r * k * 0.62, 2.2, 7), side = (s) => p.map((q, i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [q[0] - ((b[1] - a[1]) / l) * s, q[1] + ((b[0] - a[0]) / l) * s]; });
    if (!on) { g.beginPath(); trace(g, p); g.strokeStyle = '#7f86b8'; g.lineWidth = bold ? 2 * bold : 1.500; g.setLineDash([0.1, 5]); g.stroke(); g.setLineDash([]); continue; }
    g.beginPath(); trace(g, p); g.strokeStyle = '#eafcf6'; g.lineWidth = wide * 2 + 1.500; g.globalAlpha = 0.72; g.stroke(); g.globalAlpha = 1; g.strokeStyle = AIR; g.lineWidth = bold ? 1.700 * bold : 1; stroke(g, [side(wide), side(-wide)]);
    let run = 0, next = 9; const every = bold ? 34 * bold : 15 + 5 * clamp(k, 0.8, 2.4), e = bold ? 6 * bold : clamp(wide * 1.350, 3.6, 7.5); g.beginPath(); for (let i = 1; i < p.length; i++) { const [ax, ay] = p[i - 1], [bx, by] = p[i], l = Math.hypot(bx - ax, by - ay); while (run + l > next) { const t = (next - run) / l, x = lerp(ax, bx, t), y = lerp(ay, by, t), u = (bx - ax) / l, v = (by - ay) / l; g.moveTo(x + u * e, y + v * e); g.lineTo(x - u * e * 0.7 - v * e * 0.85, y - v * e * 0.7 + u * e * 0.85); g.lineTo(x - u * e * 0.1, y - v * e * 0.1); g.lineTo(x - u * e * 0.7 + v * e * 0.85, y - v * e * 0.7 - u * e * 0.85); g.closePath(); next += every; } run += l; } g.fillStyle = AIR; g.fill();
  }
}
/** A ship as you would see it from a mast: the shape of her deck, its boards, and her masts and sails standing up from it. */
export const hull = (s, V) => { const c = Math.cos(s.ry), q = Math.sin(s.ry), at = (a, b) => V.at(s.x + q * a + c * b, s.z + c * a - q * b), l = s.l / 2, w = s.w / 2; return [at(l + 1.6, 0), at(l * 0.72, w * 0.8), at(l * 0.3, w), at(-l * 0.7, w), at(-l, w * 0.72), at(-l, -w * 0.72), at(-l * 0.7, -w), at(l * 0.3, -w), at(l * 0.72, -w * 0.8)]; };
function ship(g, V, s, i, bold = 1) {
  const p = hull(s, V), { k } = V, drop = bold > 1 ? 0 : clamp(k * 2, 2.4, 9), c = ['#6d5340', '#4f6374', '#7a4a3a', '#8a7048', '#5a4a68'][i % 5]; g.lineJoin = 'round'; if (drop) { g.beginPath(); trace(g, [...p.map(([x, y]) => [x, y + drop])], true); g.fillStyle = c; g.fill(); g.strokeStyle = INK; g.lineWidth = 1.150; g.stroke(); g.beginPath(); for (const j of p.keys()) { const a = p[j], b = p[(j + 1) % p.length]; g.moveTo(...a); g.lineTo(...b); g.lineTo(b[0], b[1] + drop); g.lineTo(a[0], a[1] + drop); g.closePath(); } g.fill(); }
  g.beginPath(); trace(g, p, true); g.fillStyle = '#cfae7f'; g.fill(); g.strokeStyle = INK; g.lineWidth = 1.150 * bold; g.stroke(); if (bold > 1) return; const cs = Math.cos(s.ry), sn = Math.sin(s.ry); if (k > 1.5) { g.save(); g.beginPath(); trace(g, p, true); g.clip(); g.beginPath(); for (let b = -s.w / 2; b < s.w / 2; b += 1.300) { g.moveTo(...V.at(s.x - sn * s.l + cs * b, s.z - cs * s.l - sn * b)); g.lineTo(...V.at(s.x + sn * s.l + cs * b, s.z + cs * s.l - sn * b)); } g.strokeStyle = '#6a4f36'; g.lineWidth = 0.6; g.globalAlpha = 0.7; g.stroke(); g.restore(); }
  for (const [a] of s.masts) { const [x, y] = V.at(s.x + sn * a, s.z + cs * a), u = grow(k, 1.050); press(g, [['M0 0V-15', null, 1.400, '#4d3a2e'], ['M-4.200-4.500C-2.800-6.500-2.800-9.500-3.700-12H3.700C4.900-9.500 4.800-6.500 3.600-4.500Z', ['#efe8d6', '#e6d2b8', '#d9e2dd', '#f1dcc4', '#dcd6e8'][i % 5], 0.95], ['M-3.200-8.300H4.200', null, 0.55, '#16202b88'], ['M0-15 2.800-14.200 0-13.300Z', RED, 0.6]], x, y, u); }
}
/** The Bridge of Names, stone by stone. */
function bridge(g, V, L, bold) { for (const b of L.BRIDGE.parts) planks(g, V, [b.a[0], b.a[2]], [b.b[0], b.b[2]], b.loose ? L.BRIDGE.w * 0.62 : L.BRIDGE.w, b.loose ? '#b9bed0' : '#d3cfc4', bold ? 7 : 4); }
/** The storm that stands round the Bridge and First Light, until its stones have been sung to. */
function veil(g, V, L, o) { if (o.open) return; const E = L.VEIL, k = V.k; for (let s = 0; s < 44; s++) { const a0 = s * 0.571 + vnoise(s, 3), r0 = E.r * (0.8 + 0.28 * vnoise(s * 2, 9)), len = 0.35 + 0.3 * vnoise(s, 5), p = []; for (let i = 0; i <= 10; i++) { const u = i / 10, a = a0 + u * len; p.push(V.at(E.x + Math.cos(a) * (r0 + u * 3), E.z + Math.sin(a) * (r0 + u * 3))); } g.fillStyle = s % 3 ? '#39456a' : '#8c97ba'; g.globalAlpha = 0.75; nib(g, p, false, (nx, ny, i) => (0.3 + 1.400 * Math.sin((i / 10) * Math.PI)) * clamp(k / 1.3, 0.8, 1.6)); } g.globalAlpha = 1; }

/** Everything that stands up, from the back of the page to the front. */
function standing(V, land, o) {
  const L = land.layout, { k } = V, list = [], pic = (x, z, parts, unit, more = {}) => { const [X, Y] = V.at(x, z), ok = o.ok(x, z); if ((ok || more.far) && onPage(V, [X, Y], 110)) list.push([Y, (g) => press(g, parts, X, Y, unit, { ...more, soft: !ok })]); };
  for (const [i, h] of L.HOUSES.entries()) { pic(h.x, h.z + 1, HUSHHUT(h.id === 'nan' ? 0 : h.round ? 2 : 1), grow(k, h.id === 'nan' ? 1.500 : 1.180), { flip: i % 2 > 0 }); }
  { const N = L.HOUSES.find((h) => h.id === 'nan'); if (N && o.flag) pic(N.x, N.z + 1.1, [['M0-8.500V-17', null, 1.300, INK], ['M.2-17H7.600V-10.800H.2Z', '#1a7f55', 0.9], ['M3.100-16H4.900V-14.800H6.200V-13H4.900V-11.800H3.100V-13H1.800V-14.800H3.100Z', '#fff', 0]], grow(k, 1.500)); }      // the green flag over Nan's roof: whoever is hurt goes there
  if (k > 1.300) for (const [x, z, s] of L.BLACKTREES) pic(x, z, BOLTTREE, grow(k, 0.72) * s); else for (const [x, z, s] of L.BLACKTREES.filter((_, i) => i % 2)) pic(x, z, BOLTTREE, grow(k, 0.95) * s); for (const [x, z, s] of L.GLASS.filter((_, i) => k > 1.600 || i % 3 === 0)) pic(x, z, GLASS, grow(k, 0.7) * s);
  for (const [i, [x, z, s]] of L.PAPERTREES.entries()) if (k > 1.300 || i % 2 === 0) pic(x, z, PAPERTREE, grow(k, k > 1.300 ? 0.85 : 1.1) * s, { flip: i % 3 === 1 });
  pic(L.PERCH.x, L.PERCH.z + 1, PERCH, grow(k, 1.150), { far: true }); pic(3, 95, WRECKED, grow(k, 1.250), { far: true }); if (o.home) { const [x, z] = [L.ANNE.x, L.ANNE.z]; ship0(list, V, { ...L.ANNE, l: 19, w: 5.6, deck: 4, masts: [[3, 9], [-4, 8]] }, x, z); }
  for (const S of L.SINGERS) pic(S.x, S.z + 1, RING(o.sung?.includes(S.id)), grow(k, 1.050)); for (const [i, s] of L.SHIPS.entries()) { const [, Y] = V.at(s.x, s.z), ok = o.ok(s.x, s.z); if (ok) list.push([Y - 2, (g) => ship(g, V, s, i)]); }
  if (o.wires) for (const u of L.FALLS) pic(u.x, u.z, UPFALL, grow(k, u.id === 'great' ? 1.500 : 0.95), { far: true });
  pic(L.LAMP.x, L.LAMP.z + 5, FIRSTLIGHT(o.lit, o.told), grow(k, 1.300, 0.9), { far: true }); return list.sort((a, b) => a[0] - b[0]);
}
const ship0 = (list, V, s, x, z) => { const [, Y] = V.at(x, z); list.push([Y, (g) => ship(g, V, s, 1)]); };
/** Water that falls up, and lifts whoever flies into it. */
export const UPFALL = [['M-2.700 2C-3.200-2-3-6-2-9M2.700 2C3.200-2 3-6 2-9', null, 3, '#f4fffb'], ['M-2.700 2C-3.200-2-3-6-2-9M2.700 2C3.200-2 3-6 2-9M0 2V-7', null, 1.150, '#1c7f88'], ['M0-14.500 4.200-8.500 1.500-9.200V-7H-1.500V-9.200L-4.200-8.500Z', '#4fc0c4', 0.9]];

/* ---------------------------------------------------------------- the whole chart */
function growth(g, V, land, o) { const { k } = V, t = clamp(grow(k, 1), 0.85, 2); g.beginPath(); for (const q of land.tufts.slice(0, Math.round(land.tufts.length * clamp((k / 2.4) ** 1.5, 0.3, 1)))) { if (!o.ok(q.x, q.z)) continue; const p = V.at(q.x, q.z); if (!onPage(V, p, 6)) continue; g.moveTo(p[0] - 1.300 * t, p[1]); g.lineTo(p[0] - 1.900 * t, p[1] - 2.200 * t); g.moveTo(p[0], p[1]); g.lineTo(p[0] + (q.s - 1) * 0.5 * t, p[1] - 3 * t); g.moveTo(p[0] + 1.300 * t, p[1]); g.lineTo(p[0] + 2 * t, p[1] - 2 * t); } g.strokeStyle = '#5f6f4c'; g.lineWidth = 0.75 * Math.sqrt(t); g.lineCap = 'round'; g.globalAlpha = 0.7; g.stroke(); g.globalAlpha = 1; }
function ground(g, V, land, o) {
  const L = land.layout; for (const S of land.isles) { if (S.I.id === 'lamp') bridge(g, V, L); island(g, V, land, S, o); } growth(g, V, land, o);
  { const A = L.ARENA, [X, Y] = V.at(A.x, A.z), P = L.POND, [x, y] = V.at(P.x, P.z), Q = L.SQUARE, [u, v] = V.at(Q.x, Q.z); g.strokeStyle = INK; g.lineWidth = 1; for (const [a, b, r, c] of [[X, Y, A.r, '#f0ead9'], [X, Y, A.r * 0.62, '#c9c2dd'], [X, Y, A.r * 0.3, '#ffe2a0'], [x, y, P.r, '#8fd0cc'], [u, v, Q.r * 0.8, '#f4ead0']]) { g.beginPath(); g.arc(a, b, r * V.k, 0, 7); g.fillStyle = c; g.fill(); g.stroke(); } }
  { const Hb = L.HARBOUR, w = Hb.z1 - Hb.z0; planks(g, V, [Hb.x0, (Hb.z0 + Hb.z1) / 2], [Hb.x1, (Hb.z0 + Hb.z1) / 2], w, '#b9b3a8', 4); } for (const s of L.SPANS) for (let i = 1; i < s.pts.length; i++) planks(g, V, [s.pts[i - 1][0], s.pts[i - 1][2]], [s.pts[i][0], s.pts[i][2]], s.w);
}
/** What you can see from anywhere: how the islands hang. In pencil until you have stood on them. */
function pencil(g, V, land) { const L = land.layout; for (const S of land.isles) { under(g, V, S, true); g.beginPath(); for (const p of S.edge) trace(g, pts(V, p), true); g.fillStyle = PAPER; g.fill(); g.strokeStyle = PENCIL; g.lineWidth = 1.150; g.setLineDash([5, 3]); g.stroke(); g.setLineDash([]); } g.strokeStyle = PENCIL; g.lineWidth = 1; for (const s of L.SHIPS) stroke(g, [hull(s, V)], true); }
/** o: { ok(x, z), walked, rose, roseSize, told: she sleeps, open: no storm round the Bridge, lit, wires: the roads that blow (null: no kite yet), sung: rings that have their tune back, flag: show Nan's flag, because she herself carries another mark, home: the Anne lies at the Wreck } */
export function chartSheet(V, dpr, land, o) {
  const c = make(V.w * dpr, V.h * dpr), g = c.getContext('2d'), over = o.walked && make(V.w * dpr, V.h * dpr); g.scale(dpr, dpr); sky(g, V, land, o); if (over) pencil(g, V, land);
  { const q = over ? over.getContext('2d') : g; if (over) q.scale(dpr, dpr); ground(q, V, land, o); if (over) { q.globalCompositeOperation = 'destination-in'; lay(q, V, inverse(land, o.walked), land.f); g.drawImage(over, 0, 0, V.w, V.h); over.width = over.height = 1; } }
  winds(g, V, land, o); veil(g, V, land.layout, o); for (const [, draw] of standing(V, land, o)) draw(g);
  { const [x, y] = V.at(...o.rose), r = o.roseSize; g.beginPath(); g.arc(x, y, r * 1.180, 0, 7); g.fillStyle = '#eef0f6'; g.globalAlpha = o.told ? 0.6 : 0.92; g.fill(); g.globalAlpha = 1; rose(g, x, y, r, V.a, false, true); } tooth(g, V.w, V.h); return c;
}
/** chart.js hands over a sheet that hides what has not been walked; here the ground is laid on only where it has. The rock below an island and the rings round it belong to it, so the edge is let out a little. */
function inverse(land, hidden) { const c = make(hidden.width, hidden.height), g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = 'destination-in'; for (const [x, y] of [[0, 0], [4, 0], [-4, 0], [0, 4], [0, -4], [3, 3], [-3, 3], [3, -3], [-3, -3]]) { if (!x && !y) { g.drawImage(hidden, 0, 0); g.globalCompositeOperation = 'lighter'; } else g.drawImage(hidden, x, y); } return c; }

/** The corner chart's own copy: straight down from above, because it turns under the player, and bolder. */
export function coinSheet(V, land, o = {}) {
  const c = make(V.w, V.h), g = c.getContext('2d'), L = land.layout, { k } = V, u = k / 2.6, w = washes(land, 0, o), dot = (x, z, r, fill, lw = 1.800) => { const [X, Y] = V.at(x, z); g.beginPath(); g.arc(X, Y, r * k, 0, 7); g.fillStyle = fill; g.fill(); if (lw) { g.strokeStyle = INK; g.lineWidth = lw * u; g.stroke(); } };
  g.fillStyle = w.beyond; g.fillRect(0, 0, V.w, V.h); lay(g, V, w.air, land.f); g.lineJoin = g.lineCap = 'round'; for (const S of land.isles) { g.strokeStyle = '#6c6fa8'; g.lineWidth = 1.700 * u; for (let i = 1; i <= S.tiers; i++) { g.globalAlpha = lerp(0.9, 0.4, i / 8); stroke(g, S.ring(i * 1.750 + 0.75).map((p) => pts(V, p))); } g.globalAlpha = 1; }
  winds(g, V, land, o, u); for (const S of land.isles) { if (S.I.id === 'lamp') bridge(g, V, L, true); g.beginPath(); for (const p of S.edge) trace(g, pts(V, p), true); g.strokeStyle = '#4a5072'; g.lineWidth = 7 * u; g.stroke(); g.save(); g.clip(); lay(g, V, w.all, land.f); g.restore(); g.strokeStyle = INK; g.lineWidth = 2.800 * u; g.stroke(); }
  planks(g, V, [L.HARBOUR.x0, (L.HARBOUR.z0 + L.HARBOUR.z1) / 2], [L.HARBOUR.x1, (L.HARBOUR.z0 + L.HARBOUR.z1) / 2], L.HARBOUR.z1 - L.HARBOUR.z0, '#b9b3a8'); for (const [i, s] of L.SHIPS.entries()) ship(g, V, s, i, 1.900 * u); for (const s of L.SPANS) for (let i = 1; i < s.pts.length; i++) planks(g, V, [s.pts[i - 1][0], s.pts[i - 1][2]], [s.pts[i][0], s.pts[i][2]], Math.max(2.4, s.w));
  for (const h of L.HOUSES) dot(h.x, h.z, Math.min(h.w, h.d) / 2 + 0.2, h.id === 'nan' ? '#1a7f55' : '#3f7f86'); dot(L.POND.x, L.POND.z, L.POND.r, '#7cc3c0', 1.500); dot(L.SQUARE.x, L.SQUARE.z, 1.500, BRASS); for (const [x, z, s] of L.BLACKTREES) dot(x, z, 1.050 * s, '#2a2d44', 0); for (const [x, z, s] of L.PAPERTREES) dot(x, z, 1.500 * s, '#fbf7ea', 1.300); for (const S of L.SINGERS) for (const q of S.stones) dot(q.x, q.z, 0.85, o.sung?.includes(S.id) ? '#7ff0dc' : '#aab0cc', 1.300);
  dot(L.ARENA.x, L.ARENA.z, L.ARENA.r, '#f0ead9'); dot(L.ARENA.x, L.ARENA.z, L.ARENA.r * 0.4, '#ffe2a0', 1.300); dot(L.LAMP.x, L.LAMP.z, L.LAMP.r, '#d9d2c4', 2.600); dot(L.LAMP.x, L.LAMP.z, L.LAMP.r * 0.45, o.lit ? '#ffc861' : '#8f8fa6'); if (o.wires) for (const q of L.FALLS) { dot(q.x, q.z, q.r, '#d5f6ef', 1.500); const [x, y] = V.at(q.x, q.z); g.beginPath(); trace(g, [[x, y - 7 * u], [x + 5 * u, y + 4 * u], [x - 5 * u, y + 4 * u]], true); g.fillStyle = AIR; g.fill(); }
  return c;
}
