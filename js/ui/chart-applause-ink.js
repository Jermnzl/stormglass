// Mount Applause on paper, in two sheets: o.storey 1 the mountain from above, ring in ring (sand, the Long Round, First Place and the Laurels, the Rim, the Bowl) with seats between them; 0 the Trophy Room under it, five halls and the rivers of lava between them.
// Drawn from the plan (js/applause/layout.js), with the pens of the isle's chart (chart-ink.js).
import * as L from '../applause/layout.js';
import { clamp, lerp, smooth, vnoise } from '../world/util.js';
import { INK, PAPER, PENCIL, grow, lay, make, onPage, press, rgb, rose, tooth, trace } from './chart-ink.js';
import { planks } from './chart-tapersea-ink.js';
import { SHIP as BOAT } from './chart-sands-ink.js';

const TAU = Math.PI * 2, RAD = Math.PI / 180, GOLD = '#ffcf50', LAVA = '#ff8a3a', CRUST = '#7a6a86', SEATS = '#6f6288';
export const storeyAt = (y) => (y < -20 ? 0 : 1);
/** The Trophy Room is drawn twice as large as the mountain, with its middle in the middle of the page. */ export const roomy = (x, z) => [x * 2, (z - 31) * 2];
/* ---------------------------------------------------------------- the survey */
const known = new WeakMap(), CELL = 2;
export function survey(world) {
  const had = known.get(world); if (had) return had;
  const B = L.BOUNDS, x0 = B.minX - 10, z0 = B.minZ - 10, W = Math.ceil((B.maxX - B.minX + 20) / CELL) + 1, H = Math.ceil((B.maxZ - B.minZ + 20) / CELL) + 1, h = new Float32Array(W * H), shore = new Float32Array(W * H), f = { W, H, x0, z0, cell: CELL, h, shore };
  for (let j = 0, k = 0; j < H; j++) for (let i = 0; i < W; i++, k++) { const x = x0 + i * CELL, z = z0 + j * CELL, r = Math.hypot(x, z), d = Math.atan2(x, z) / RAD; h[k] = L.terrainAt(x, z); shore[k] = r + L.shore(d) - 164.6; }
  const take = (a, x, z) => { const u = clamp((x - x0) / CELL, 0, W - 1.001), v = clamp((z - z0) / CELL, 0, H - 1.001), i = u | 0, j = v | 0, k = j * W + i, s = u - i, t = v - j; return (a[k] * (1 - s) + a[k + 1] * s) * (1 - t) + (a[k + W] * (1 - s) + a[k + W + 1] * s) * t; };
  const depths = []; for (let i = 0; i < 90; i++) { const x = B.minX + (((i + 1) * 0.7548776662) % 1) * (B.maxX - B.minX), z = B.minZ + (((i + 1) * 0.5698402910) % 1) * (B.maxZ - B.minZ), s = take(shore, x, z); if (s > 6) depths.push({ x, z, n: 7 + Math.round(vnoise(x * 0.05, z * 0.05) * 16), room: s }); }
  const land = { f, at: take, h: (x, z) => take(h, x, z), depths, washes: {}, B, layout: L, area: (x, z) => L.ZONES.find((q) => q.contains(x, z, take(h, x, z)))?.id, inCave: () => false, cave: [], wet: (x, z) => take(shore, x, z) > 1 }; known.set(world, land); return land;
}

/* ---------------------------------------------------------------- washes: thin colour laid under the ink */
const SEA = ['#9fd8d0', '#bfe8de', '#86c8c4'], ROCK = ['#4a3c5c', '#564768', '#3c3050'];
/** Every ring has its colour: [from how far out, tone]. */
const tone = (r, d, h) => (r < 31.4 ? '#f8dc9c' : r < 43.6 ? '#b8a6c0' : r < 50.4 ? '#e8d4cc' : r < 63.6 ? '#b8a6c0' : r < 86.4 ? (d > -46 && d < 86 ? '#fbe8bc' : '#b4d08e') : r < 100.4 ? '#b8a6c0' : r < 118 ? '#eec08a' : r < 127 ? '#b8a6c0' : h < 0.4 ? '#a99cb4' : '#c9bccb');
export function washes(land, a = 0, o) {
  const s = o?.storey ?? 1; if (land.washes[s]) return land.washes[s]; const { f } = land, { W, H } = f, c0 = make(W, H), g = c0.getContext('2d'), im = g.createImageData(W, H), [base, lit, dim] = (s ? SEA : ROCK).map(rgb), cache = {}, of = (c) => (cache[c] ||= rgb(c));
  for (let i = 0; i < W * H; i++) { const x = f.x0 + (i % W) * CELL, z = f.z0 + ((i / W) | 0) * CELL, r = Math.hypot(x, z), d = Math.atan2(x, z) / RAD, n1 = vnoise(x * 0.043 + z * 0.021, z * 0.043 - x * 0.021 + 9), n2 = vnoise(x * 0.13 + 5, z * 0.13), wet = !s || f.shore[i] > 0, road = s && !wet ? L.roadAt(x, z) : null, c = [...(wet ? base : of(road && road.away < road.w + 0.4 ? '#f6d9a0' : tone(r, d, f.h[i])))], to = n1 > 0.5 ? (wet ? lit : [255, 250, 232]) : wet ? dim : [150, 120, 140], t = clamp(Math.abs(n1 - 0.5) * 2.2, 0, 0.8) * (wet ? 1 : 0.3); for (let q = 0; q < 3; q++) c[q] = (c[q] + (to[q] - c[q]) * t) * (1.02 - n2 * 0.06); if (s && f.shore[i] > 0 && f.shore[i] < 7) for (let q = 0; q < 3; q++) c[q] = lerp(c[q], of('#e2f6ec')[q], 0.6 * (1 - f.shore[i] / 7)); im.data.set([...c, 255], i * 4); }
  g.putImageData(im, 0, 0); return (land.washes[s] = c0);
}

/* ---------------------------------------------------------------- the pieces. w: how much heavier for the corner chart */
const done = (g, fill, lw, ink) => { if (fill) { g.fillStyle = fill; g.fill(); } if (lw) { g.strokeStyle = ink || INK; g.lineWidth = lw; g.stroke(); } };
const round = (g, V, x, z, r, fill, lw = 1.2, ink = INK) => { const [X, Y] = V.at(x, z); g.beginPath(); g.arc(X, Y, Math.max(1.1, r * V.k), 0, 7); done(g, fill, lw, ink); };
const shape = (g, V, p, fill, lw, ink, closed = true) => { g.beginPath(); trace(g, p.map((q) => V.at(q[0], q[1])), closed); done(g, fill, lw, ink); };
const quad = (g, V, x0, z0, x1, z1, fill, lw = 1.2, ink = INK) => shape(g, V, [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], fill, lw, ink), turned = (g, V, x, z, a, b, ry, fill, lw = 1.2) => { const c = Math.cos(ry), s = Math.sin(ry); shape(g, V, [[-a, -b], [a, -b], [a, b], [-a, b]].map(([u, v]) => [x + u * c + v * s, z - u * s + v * c]), fill, lw); };
/** Part of a ring, in degrees round the mountain: from the south towards the east. */
const arc = (g, V, r, a0 = 0, a1 = 360) => { const n = Math.max(6, Math.ceil(Math.abs(a1 - a0) / 5)); g.moveTo(...V.at(...L.P(a0, r))); for (let i = 1; i <= n; i++) g.lineTo(...V.at(...L.P(lerp(a0, a1, i / n), r))); };
const ROOFS = ['#d8573a', '#2f9a98', '#c89c50', '#a8568a', '#e0843c'];

/** The mountain from above. */
function top(g, V, land, o, w = 1) {
  const { k } = V; g.lineJoin = 'round'; g.lineCap = 'butt';
  { g.beginPath(); for (let d = 0; d <= 360; d += 3) { const p = V.at(...L.P(d, 164.6 - L.shore(d))); d ? g.lineTo(...p) : g.moveTo(...p); } g.closePath(); done(g, null, 1.7 * w); }
  for (const [r0, r1, n] of L.STANDS) { g.beginPath(); for (let i = 1; i < n; i += k > 2.4 ? 1 : 2) arc(g, V, lerp(r0, r1, i / n)); done(g, null, 0.8 * w, SEATS); for (const r of [r0, r1]) { g.beginPath(); arc(g, V, r); done(g, null, 1.5 * w); } }
  for (const q of L.ROADS) { const p = Array.from({ length: 25 }, (_, i) => { const m = L.onRoad(q, i / 24); return V.at(...L.P(m.a, m.r)); }); g.lineCap = 'round'; for (const [c, e] of [[INK, 2 * q.w * k + 2.4 * w], ['#f6d9a0', 2 * q.w * k]]) { g.beginPath(); trace(g, p); g.strokeStyle = c; g.lineWidth = Math.max(e, (c === INK ? 5 : 2.6) * w); g.stroke(); } }
  g.setLineDash([5 * w, 5 * w]); g.beginPath(); for (let d = 0; d <= 360; d += 4) { const p = L.way(d); d ? g.lineTo(...V.at(p.x, p.z)) : g.moveTo(...V.at(p.x, p.z)); } done(g, null, 1.4 * w, '#a8683a'); g.setLineDash([]);
  for (const [a, r, q] of L.POOLS) round(g, V, ...L.P(a, r), q, '#4fc4c0', 1.3 * w); for (const q of L.VENTS) { round(g, V, q.x, q.z, q.r, '#e8f8f4', 1.1 * w); round(g, V, q.x, q.z, q.r * 0.45, '#4fc4c0', 0); }
  for (const { deg } of L.HEDGES) { const a = V.at(...L.P(deg, 104)), b = V.at(...L.P(deg, 115)); g.lineCap = 'round'; for (const [c, e] of [[INK, 4.2], ['#7fae4a', 2.2]]) { g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.strokeStyle = c; g.lineWidth = Math.max(e * w, (e === 4.2 ? 1.6 : 1) * k); g.stroke(); } }
  { const n = 10; for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) { const r = 104 + i * 1.15, d = 60 + j * 0.62; shape(g, V, [L.P(d, r), L.P(d + 0.62, r), L.P(d + 0.62, r + 1.15), L.P(d, r + 1.15)], (i + j) % 2 ? INK : '#fff8e4', 0); } }
  for (const [i, q] of L.HOUSES.entries()) { const [x, z] = L.P(q[0], q[1]); turned(g, V, x, z, q[2], q[3], q[0] * RAD, q[5] === 'crown' ? GOLD : ROOFS[i % 5], 1.4 * w); } for (const [i, q] of L.HUTS.entries()) { const [x, z] = L.P(q[0], q[1]); turned(g, V, x, z, q[2], q[3], q[0] * RAD, i % 2 ? '#e8d0a4' : '#c98a5a', 1.4 * w); } { const [a, r, b, c] = L.BARN, [x, z] = L.P(a, r); turned(g, V, x, z, b, c, a * RAD, '#c8443a', 1.5 * w); }
  { const T = L.TABLE; g.lineCap = 'round'; for (const [c, e] of [[INK, 2.4], ['#e2b878', 1.5]]) { g.beginPath(); arc(g, V, T.r, T.a0, T.a1); g.strokeStyle = c; g.lineWidth = Math.max(e * k, (c === INK ? 4 : 2) * w); g.stroke(); } }
  { const [X, Y] = V.at(0, 0); g.beginPath(); g.arc(X, Y, 31 * k, 0, 7); done(g, null, 1.8 * w); for (const [x, z, e, c] of [[0, -19.4, 3, GOLD], [-4.4, -19.4, 2, '#d4dce6'], [4.4, -19.4, 2, '#d8965a']]) quad(g, V, x - 2.1, z - e * 0.8, x + 2.1, z + e * 0.8, c, 1.2 * w); round(g, V, 0, -29, 3.6, '#fff0d0', 1.4 * w); round(g, V, 0, -29, 2.3, o.lit ? '#ffe28a' : '#5a4a58', w); for (const b of L.BENCH) round(g, V, b.x, b.z, 0.9, '#c98a5a', 0.8 * w); }
  { const [x, z] = L.P(-32, 45); turned(g, V, x, z, 5, 1, -32 * RAD, o.bowl ? '#9fd8a8' : '#c4263a', 1.5 * w); if (!o.dog) { const q = L.P(2, 46); round(g, V, ...q, 4.4, '#5c5068', 1.4 * w); } } { const [x, z] = L.P(180, 100); turned(g, V, x, z, 3.4, 1.2, Math.PI, o.room ? '#ffcf6a' : '#3c3048', 1.4 * w); }
  planks(g, V, [2, 153], [2, 170], 3, '#d9ad72', 3 * w);
}
/** The Trophy Room: floors in the dark, and what runs between them. */
function below(g, page, land, o, w = 1) {
  const V = { k: page.k * 2, at: (x, z) => page.at(...roomy(x, z)) }, { k } = V; g.lineJoin = 'round'; for (const h of L.HALLS9) quad(g, V, h.x[0], h.z[0], h.x[1], h.z[1], h.id === 'top' ? '#e8c890' : '#c8b2b4', 1.8 * w); const H = Object.fromEntries(L.HALLS9.map((h) => [h.id, h])); for (const [a, b] of [['cups', 'first'], ['first', 'fork'], ['fork', 'stair'], ['stair', 'top']]) quad(g, V, -2.6, H[b].z[1], 2.6, H[a].z[0], '#b09aa4', 1.2 * w);
  for (const h of L.HALLS9) { g.beginPath(); for (let z = h.z[0] + 4; z < h.z[1]; z += 4) { g.moveTo(...V.at(h.x[0], z)); g.lineTo(...V.at(h.x[1], z)); } done(g, null, 0.6 * w, '#8a727e88'); }
  for (const id of ['a', 'b', 'c']) { const R = L.RIVERS[id], s = o.rivers?.[id] || (id === 'b' ? 'empty' : 'lava'); quad(g, V, -R.w, R.z - R.h, R.w, R.z + R.h, s === 'lava' ? LAVA : s === 'hard' ? CRUST : '#4a3c5c', 1.5 * w); g.beginPath(); for (let x = -R.w + 1; x < R.w - 2; x += 3.4) for (const q of [-0.45, 0.35]) { const [X, Y] = V.at(x + (q > 0 ? 1.4 : 0), R.z + q * R.h); g.moveTo(X, Y); if (s === 'lava') g.quadraticCurveTo(X + 0.9 * k, Y - 0.9 * k, X + 1.8 * k, Y); else { g.lineTo(X + 0.8 * k, Y + 0.5 * k); g.lineTo(X + 1.7 * k, Y - 0.2 * k); } } done(g, null, 0.9 * w, s === 'lava' ? '#fff0a8' : '#3c3050'); }
  round(g, V, L.SHAFT.x, L.SHAFT.z, L.SHAFT.r, LAVA, 1.6 * w); round(g, V, L.SHAFT.x, L.SHAFT.z, L.SHAFT.r * 0.55, '#6a5a78', 1.1 * w); for (const [id, q] of Object.entries(L.LEVERS)) round(g, V, q.x, q.z, 0.9, id.startsWith('chain') ? '#7cc7d8' : GOLD, 1.1 * w);
  round(g, V, 5.6, -45.4, 4.6, '#e8b04a', 1.4 * w); for (const [x, z] of [[-12, -46], [-9.4, -47], [-12.4, -43], [-10, -44]]) quad(g, V, x - 1, z - 1, x + 1, z + 1, '#c98a4a', w); round(g, V, L.WAYOUT.x, L.WAYOUT.z, 1.6, '#fff0c0', 1.2 * w);
}
const SHEETS = [below, top];

const FLAG = (c) => [['M-0.700 0V-15H0.700V0Z', '#fff4dc', 1], ['M0.700-14.500 9-12 0.700-8.500Z', c, 1.1]], TREE = [['M-0.900 0V-4H0.900V0Z', '#8a5a3a', 1], ['M0-13C5-13 6-8 5-5 3-2-3-2-5-5-6-8-5-13 0-13Z', '#6f9a44', 1.2], ['M-2-9H-1.900M2-7H2.100M0-5H0.100', '#ffd83c', 0, '#ffd83c']];
/** Everything that stands up, from the back of the page to the front. */
function standing(V, land, o) {
  const { k } = V, s = o.storey ?? 1, list = [], pic = (x, z, parts, unit, far) => { const [X, Y] = V.at(x, z); if ((far || o.ok(x, z)) && onPage(V, [X, Y], 110)) list.push([Y, (g) => press(g, parts, X, Y, unit)]); }; if (!s) return list;
  for (let i = 0; i < 26; i++) { const d = 92 + i * 8.7, r = 67 + (i * 7) % 17; if (k > 2 || i % 2 === 0) pic(...L.P(d, r), TREE, grow(k, 0.9)); } for (let i = 0; i < 12; i++) pic(...L.P(i * 30 + 15, 118), FLAG(['#c4263a', '#2f9a98', '#ffd23a'][i % 3]), grow(k, 0.9)); pic(L.PLACES.anne.x, L.PLACES.anne.z - 2, BOAT, grow(k, 1.05), true); return list.sort((a, b) => a[0] - b[0]);
}
/** What is on the programme that everybody is given with their first cup: the rings. */
function pencil(g, V, o) { if (!(o.storey ?? 1)) return; g.strokeStyle = PENCIL; g.lineWidth = 1; g.globalAlpha = 0.85; for (const r of [31, 44, 50, 64, 86, 100, 118, 127]) { g.beginPath(); arc(g, V, r); g.stroke(); } g.globalAlpha = 1; }
/** A wide page shows more than was surveyed: the sea goes on. */
const past = (g, V, img, f) => { const [x0, y0] = V.at(f.x0, f.z0), [x1, y1] = V.at(f.x0 + (f.W - 1) * f.cell, f.z0 + (f.H - 1) * f.cell), w = V.w; if (x0 > 0) g.drawImage(img, 0, 0, 1, f.H, 0, y0, x0 + 1, y1 - y0); if (x1 < w) g.drawImage(img, f.W - 1, 0, 1, f.H, x1 - 1, y0, w - x1 + 1, y1 - y0); if (y0 > 0) g.drawImage(img, 0, 0, f.W, 1, x0, 0, x1 - x0, y0 + 1); if (y1 < V.h) g.drawImage(img, 0, f.H - 1, f.W, 1, x0, y1 - 1, x1 - x0, V.h - y1 + 1); };
function blank(land) { if (land.blank) return land.blank; const { W, H, shore } = land.f, c = make(W, H), x = c.getContext('2d'), im = x.createImageData(W, H), P = rgb(PAPER), D = rgb('#d4ebe4'); for (let i = 0; i < W * H; i++) { const t = smooth(-2, 8, shore[i]); im.data.set([0, 1, 2].map((q) => lerp(P[q], D[q], t)).concat(255), i * 4); } x.putImageData(im, 0, 0); return (land.blank = c); }
/** o: { storey 0..1, ok(x, z), walked, rose, roseSize, rivers: how each of them is, bowl: the gate is open, room: so is the grille, dog: the heap has got up, lit } */
export function chartSheet(V, dpr, land, o) {
  const c = make(V.w * dpr, V.h * dpr), g = c.getContext('2d'), s = o.storey ?? 1; g.scale(dpr, dpr); g.fillStyle = s ? SEA[2] : ROCK[2]; g.fillRect(0, 0, V.w, V.h); lay(g, V, washes(land, 0, o), land.f); past(g, V, washes(land, 0, o), land.f); SHEETS[s](g, V, land, o);
  if (o.walked) { const over = make(V.w * dpr, V.h * dpr), q = over.getContext('2d'); q.scale(dpr, dpr); q.fillStyle = PAPER; q.fillRect(0, 0, V.w, V.h); lay(q, V, blank(land), land.f); past(q, V, blank(land), land.f); pencil(q, V, o); q.globalCompositeOperation = 'destination-out'; lay(q, V, o.walked, land.f); past(q, V, o.walked, land.f); g.drawImage(over, 0, 0, V.w, V.h); over.width = over.height = 1; }
  for (const [, draw] of standing(V, land, o)) draw(g); { const [x, y] = V.at(...o.rose), r = o.roseSize; g.beginPath(); g.arc(x, y, r * 1.18, 0, 7); g.fillStyle = '#eef5f2'; g.globalAlpha = 0.94; g.fill(); g.globalAlpha = 1; rose(g, x, y, r, V.a, false, true); } tooth(g, V.w, V.h); return c;
}
/** The corner chart's own copy: straight down from above, because it turns under the player, and bolder, because it is read at the size of a coin. */
export function coinSheet(V, land, o = {}) { const c = make(V.w, V.h), g = c.getContext('2d'), s = o.storey ?? 1; g.fillStyle = s ? SEA[2] : ROCK[2]; g.fillRect(0, 0, V.w, V.h); lay(g, V, washes(land, 0, o), land.f); SHEETS[s](g, V, land, o, 1.6 * (V.k / 2.6)); return c; }
void TAU;
