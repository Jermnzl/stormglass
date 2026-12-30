// The Mint on paper, in three sheets: o.storey 2 the penny from above, with its streets, the high road over them and the ring line round it all; 1 the wall of the hole, unrolled and laid flat, north in the middle, as if you stood in the hole and turned round once;
// 0 what hangs underneath, Loose Change, with the sea, the legs and the jetty. Yellow ways are yellow, and have arrows on them, so that they can be told without the colour.
// Drawn from the plan (js/mint/layout.js), with the pens of the isle's chart (chart-ink.js).
import * as L from '../mint/layout.js';
import { clamp, lerp, smooth, vnoise } from '../world/util.js';
import { INK, PAPER, PENCIL, grow, lay, make, onPage, press, rgb, rose, tooth, trace } from './chart-ink.js';
import { planks } from './chart-tapersea-ink.js';
import { SHIP as BOAT } from './chart-sands-ink.js';
import { GLASSPIC, HANGPIC, HATPIC, HOUSEPIC, LAMPPIC, NOPIC, PAINTS, TOWERPIC, TRAINPIC } from './chart-mint-pics.js';

const TAU = Math.PI * 2, RAD = Math.PI / 180, BOARD = '#d9ad72', IRON = '#5fa58c', PLATE = '#a9dcc2', BRASSY = '#e8b04a', YELLOW = '#ffc93c', LAMP = '#ffcf6a';
/** Which sheet a place belongs to: over the penny, in the hole through it, or under it. The Counting House lies apart, and counts as the house whose door leads to it. */
export const sheet = (p) => { const y = p.y ?? L.DECK; return y > 56 || y < -46 ? 2 : (Math.hypot(p.x, p.z) < L.HOLE + 1.5 && y > 20) || (Math.abs(p.x) < 6.5 && p.z < -16 && p.z > -28.5 && y > 40) ? 1 : 0; };
export const storeyAt = (y, p) => p?.s ?? sheet(p || { x: 99, y, z: 0 });
/** The wall of the hole, laid flat: [x, z] on the page of the angle a (degrees from the south towards the east) and the height y. */
export const WALL = { across: 0.62, up: 3.8, mid: 41, top: L.DECK, foot: 20 };
export const wall = (a, y) => [(180 - a) * WALL.across, (WALL.mid - y) * WALL.up], angle = (x, z) => ((Math.atan2(x, z) / RAD) + 360) % 360;

/* ---------------------------------------------------------------- the survey */
const known = new WeakMap(), CELL = 2;
export function survey(world) {
  const had = known.get(world); if (had) return had;
  const B = L.BOUNDS, x0 = B.minX - 10, z0 = B.minZ - 10, W = Math.ceil((B.maxX - B.minX + 20) / CELL) + 1, H = Math.ceil((B.maxZ - B.minZ + 20) / CELL) + 1, h = new Float32Array(W * H), shore = new Float32Array(W * H), f = { W, H, x0, z0, cell: CELL, h, shore };
  const quay = (x, z) => Math.min(...L.QUAYS.map(([a, b, c, d]) => Math.hypot(Math.max(a - x, 0, x - b), Math.max(c - z, 0, z - d))));
  for (let j = 0, k = 0; j < H; j++) for (let i = 0; i < W; i++, k++) { const x = x0 + i * CELL, z = z0 + j * CELL, r = Math.hypot(x, z); h[k] = r < L.RING.r + 4 ? L.DECK : quay(x, z) < 1 ? L.JETTY : -5; shore[k] = Math.min(r - L.RING.r - 4, quay(x, z)); }
  const take = (a, x, z) => { const u = clamp((x - x0) / CELL, 0, W - 1.001), v = clamp((z - z0) / CELL, 0, H - 1.001), i = u | 0, j = v | 0, k = j * W + i, s = u - i, t = v - j; return (a[k] * (1 - s) + a[k + 1] * s) * (1 - t) + (a[k + W] * (1 - s) + a[k + W + 1] * s) * t; };
  const depths = []; for (let i = 0; i < 90; i++) { const x = B.minX + (((i + 1) * 0.7548776662) % 1) * (B.maxX - B.minX), z = B.minZ + (((i + 1) * 0.5698402910) % 1) * (B.maxZ - B.minZ), s = take(shore, x, z); if (s > 7) depths.push({ x, z, n: 9 + Math.round(vnoise(x * 0.05, z * 0.05) * 14), room: s }); }
  const land = { f, at: take, h: (x, z) => take(h, x, z), depths, washes: {}, B, layout: L, area: (x, z) => L.ZONES.find((q) => q.contains(x, z, take(h, x, z)))?.id, inCave: () => false, cave: [], wet: (x, z) => take(shore, x, z) > 1 }; known.set(world, land); return land;
}

/* ---------------------------------------------------------------- washes: thin colour laid under the ink */
const TONES = [['#8fc6cc', '#a9d8d8', '#78b2bd'], ['#35566a', '#3d6076', '#2c4a5c'], ['#a5d9d6', '#c3e8e2', '#8fcbcc']];
export function washes(land, a = 0, o) {
  const s = o?.storey ?? 2; if (land.washes[s]) return land.washes[s]; const { f } = land, { W, H } = f, c0 = make(W, H), g = c0.getContext('2d'), im = g.createImageData(W, H), [base, lit, dim] = TONES[s].map(rgb);
  for (let i = 0; i < W * H; i++) { const x = f.x0 + (i % W) * CELL, z = f.z0 + ((i / W) | 0) * CELL, n1 = vnoise(x * 0.043 + z * 0.021, z * 0.043 - x * 0.021 + 9), n2 = vnoise(x * 0.13 + 5, z * 0.13), c = [...base], to = n1 > 0.5 ? lit : dim, t = clamp(Math.abs(n1 - 0.5) * 2.2, 0, 0.8); for (let q = 0; q < 3; q++) c[q] = (c[q] + (to[q] - c[q]) * t) * (1.02 - n2 * 0.05); im.data.set([...c, 255], i * 4); }
  g.putImageData(im, 0, 0); return (land.washes[s] = c0);
}

/* ---------------------------------------------------------------- the pieces. w: how much heavier for the corner chart */
const done = (g, fill, lw, ink) => { if (fill) { g.fillStyle = fill; g.fill(); } if (lw) { g.strokeStyle = ink || INK; g.lineWidth = lw; g.stroke(); } };
const round = (g, V, x, z, r, fill, lw = 1.2, ink = INK) => { const [X, Y] = V.at(x, z); g.beginPath(); g.arc(X, Y, Math.max(1.1, r * V.k), 0, 7); done(g, fill, lw, ink); };
const shape = (g, V, p, fill, lw, ink, closed = true) => { g.beginPath(); trace(g, p.map((q) => V.at(q[0], q[1])), closed); done(g, fill, lw, ink); };
const quad = (g, V, x0, z0, x1, z1, fill, lw = 1.2, ink = INK) => shape(g, V, [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], fill, lw, ink), turned = (g, V, x, z, a, b, ry, fill, lw = 1.2) => { const c = Math.cos(ry), s = Math.sin(ry); shape(g, V, [[-a, -b], [a, -b], [a, b], [-a, b]].map(([u, v]) => [x + u * c + v * s, z - u * s + v * c]), fill, lw); };
const cross = (g, V, x0, z0, x1, z1, lw, ink) => { g.beginPath(); g.moveTo(...V.at(x0, z0)); g.lineTo(...V.at(x1, z1)); g.moveTo(...V.at(x1, z0)); g.lineTo(...V.at(x0, z1)); done(g, null, lw, ink); };
/** A yellow way: a ribbon with arrows on it. p: points on the page. held: the boots will not take you there yet. */
function ribbon(g, p, r, w, { held, both } = {}) {
  if (p.length < 2) return; g.lineJoin = 'round'; g.lineCap = 'butt'; const go = () => { g.beginPath(); trace(g, p); g.stroke(); }; if (held) { g.setLineDash([4 * w, 4 * w]); g.strokeStyle = '#8a6a1c'; g.lineWidth = 1.8 * w; go(); g.setLineDash([]); return; }
  for (const [c, m] of [[INK, 2.1 * w], [YELLOW, 0]]) { g.strokeStyle = c; g.lineWidth = r + m; go(); } const e = clamp(r * 0.34, 1.7 * w, 7), gap = Math.max(e * 4, 13 * w); let far = gap * 0.5; g.beginPath(); for (let i = 1; i < p.length; i++) { const [ax, ay] = p[i - 1], dx = p[i][0] - ax, dy = p[i][1] - ay, l = Math.hypot(dx, dy); if (l < 1e-3) continue; const u = dx / l, v = dy / l; for (let q = gap - far; q <= l; q += gap) { const x = ax + u * q, y = ay + v * q; g.moveTo(x - u * e * 0.6 - v * e, y - v * e * 0.6 + u * e); g.lineTo(x + u * e * 0.5, y + v * e * 0.5); g.lineTo(x - u * e * 0.6 + v * e, y - v * e * 0.6 - u * e); } far = (far + l) % gap; }
  g.lineCap = 'round'; g.strokeStyle = '#5a3f0c'; g.lineWidth = clamp(r * 0.16, 1.2 * w, 2.6); g.stroke(); void both;
}
const HERE = [['under1', 'under2'], ['plug1', 'plug2', 'plugup'], ['yard', 'pipe', 'stack', 'gas', 'tower']], strips = (s) => HERE[s].map((id) => L.stripOf(id)).filter(Boolean), wide = (V, w) => clamp(2.3 * V.k, 4.2 * w, 30);
const ways = (g, V, s, o, w) => { for (const S of strips(s)) ribbon(g, S.pts.map((p) => V.at(p[0], p[2])), wide(V, w), w, { held: S.need && !o.runs?.(S.need) }); };

/** The rails round the penny, and the four platforms. */
function rails(g, V, w = 1) {
  const R = L.RING, [X, Y] = V.at(0, 0), r = R.r * V.k, n = 150; g.lineCap = 'butt'; g.beginPath(); for (let i = 0; i < n; i++) { const a = (i / n) * TAU, c = Math.cos(a), s = Math.sin(a), e = Math.max(2.3 * w, 1.9 * V.k); g.moveTo(X + c * (r - e), Y + s * (r - e)); g.lineTo(X + c * (r + e), Y + s * (r + e)); } done(g, null, clamp(0.9 * V.k, 1.3 * w, 3.4), '#8a5f3a'); for (const d of [-0.85, 0.85]) { g.beginPath(); g.arc(X, Y, r + Math.max(1.2 * w, Math.abs(d) * V.k) * Math.sign(d), 0, 7); done(g, null, 1.5 * w, INK); }
  for (const s of L.STOPS) { const [x, z] = L.polar(s.a, 92.4); turned(g, V, x, z, 9, 3.4, s.a * RAD, '#f7ecd2', 1.4 * w); }
}
/** The penny from above. */
function top(g, V, land, o, w = 1) {
  const { k } = V, [X, Y] = V.at(0, 0); g.lineJoin = 'round'; rails(g, V, w); g.beginPath(); g.arc(X, Y, L.RIM * k, 0, 7); g.moveTo(X + L.HOLE * k, Y); g.arc(X, Y, L.HOLE * k, 0, 7, true); done(g, PLATE, 2 * w);
  { g.save(); g.clip('evenodd'); g.beginPath(); for (let i = 0; i < 24; i++) { const a = (i / 24) * TAU; g.moveTo(X + Math.cos(a) * 24 * k, Y + Math.sin(a) * 24 * k); g.lineTo(X + Math.cos(a) * 88 * k, Y + Math.sin(a) * 88 * k); } for (const r of [40, 56, 72]) { g.moveTo(X + r * k, Y); g.arc(X, Y, r * k, 0, 7); } done(g, null, 0.8 * w, '#5fa58c99'); g.restore(); }
  { g.beginPath(); g.arc(X, Y, L.HOLE * k, 0, 7); done(g, '#24506a', 1.8 * w); for (const [q, c] of [[0.74, '#1c4056'], [0.46, '#163246']]) { g.beginPath(); g.arc(X, Y, L.HOLE * q * k, 0, 7); done(g, c, 0.8 * w, '#0f2434'); } g.setLineDash([2 * w, 2.5 * w]); g.beginPath(); g.arc(X, Y, L.RAIL.r * k, 0, 7); done(g, null, 1.5 * w, '#8a5a1c'); g.setLineDash([]); }
  { const S = L.SQUARE, F = L.FOUNTAIN; round(g, V, S.x, S.z, S.r, '#f3ead2', 1.1 * w); g.setLineDash([1.6 * w, 2.4 * w]); round(g, V, F.x, F.z, 7.4, null, 1.6 * w, '#c8527a'); g.setLineDash([]); round(g, V, F.x, F.z, F.r, '#7cc7d8', 1.2 * w); round(g, V, F.x, F.z, 1.3, BRASSY, w); }
  for (const q of L.HOUSES) turned(g, V, q[0], q[1], q[2], q[3], q[7] || 0, q[4] === L.ROOF ? '#f7ecd2' : PAINTS[q[5]], 1.3 * w); { const P = L.POST, A = L.ARCADE; quad(g, V, P.x0, P.z0, P.x1, P.z1, '#ef9a86', 1.5 * w); quad(g, V, A.x0, A.z0, A.x1, A.z1, '#9fcbe0', 1.5 * w); }
  { const P = L.PIPE, y = P.r; quad(g, V, P.x1, P.z - y, P.x0, P.z + y, '#c98a4a', 1.4 * w); for (const [x] of [[P.x0], [P.x1]]) quad(g, V, x - 0.8, P.z - y - 0.8, x + 0.8, P.z + y + 0.8, BRASSY, 1.1 * w); round(g, V, L.STACK.x, L.STACK.z, L.STACK.r, '#c8553c', 1.5 * w); round(g, V, L.STACK.x, L.STACK.z, L.STACK.r * 0.55, '#33302c', w); const S = L.SHOP; quad(g, V, S.x0, S.z0, S.x1, S.z1, '#d87a94', 1.5 * w); }
  { const W = L.WORKS, G = L.GAS, C = L.CRANE; quad(g, V, W.x0, W.z0, W.x1, W.z1, '#8694a3', 1.5 * w); g.beginPath(); for (let x = W.x0 + 4; x < W.x1; x += 4) { g.moveTo(...V.at(x, W.z0)); g.lineTo(...V.at(x, W.z1)); } done(g, null, 0.9 * w, '#4a5866'); round(g, V, G.x, G.z, G.r, '#9fb0bb', 1.5 * w); round(g, V, G.x, G.z, G.r * 0.6, null, 0.9 * w, '#4a5866'); for (const [x, z] of L.PRESSES) { quad(g, V, x - 2, z - 2, x + 2, z + 2, '#8694a3', 1.2 * w); cross(g, V, x - 2, z - 2, x + 2, z + 2, 0.8 * w, '#4a5866'); } const b = L.BELT; quad(g, V, b[0], b[2], b[1], b[3], '#4a4a52', 0.8 * w); g.lineCap = 'round'; g.beginPath(); g.moveTo(...V.at(C.x + 4, C.z - 3)); g.lineTo(...V.at(C.x - 19, C.z + 12)); done(g, null, 2.8 * w); g.beginPath(); g.moveTo(...V.at(C.x + 4, C.z - 3)); g.lineTo(...V.at(C.x - 19, C.z + 12)); done(g, null, 1.2 * w, YELLOW); round(g, V, C.x, C.z, 1.6, BRASSY, 1.1 * w); for (const [x, , z, ry] of L.PIANOS) turned(g, V, x, z, 1, 0.8, ry, '#33302c', 0.6 * w); }
  { const G = L.GARDEN, c = G.cushion; quad(g, V, G.x0, G.z0, G.x1, G.z1, '#d8f2f4', 1.6 * w, '#1f6a72'); g.beginPath(); for (let x = G.x0 + 5; x < G.x1; x += 5) { g.moveTo(...V.at(x, G.z0)); g.lineTo(...V.at(x, G.z1)); } g.moveTo(...V.at(G.x0, 0)); g.lineTo(...V.at(G.x1, 0)); done(g, null, 0.7 * w, '#3f7f86'); round(g, V, c.x, c.z, c.r, '#c8443a', 1.3 * w); round(g, V, G.band.x, G.band.z, G.band.r, '#ffe2a0', w); }
  { const T = L.TOWER, P = L.PENNY; for (const [a, b] of T.wings) quad(g, V, a, T.wz[0], b, T.wz[1], '#8fcdb0', 1.3 * w); quad(g, V, T.x0, T.z0, T.x1, T.z1, '#c3e8d4', 1.7 * w); if (!o.gone) { round(g, V, P.x, P.z, P.r, BRASSY, 1.5 * w); round(g, V, P.x, P.z, P.r * 0.66, null, 0.9 * w, '#8a5a1c'); } }
  g.setLineDash([5 * w, 4 * w]); shape(g, V, L.WIRE.map((p) => [p[0], p[2]]), null, 0.9 * w, '#16202b88'); g.setLineDash([]); for (const [a, b, c, d] of L.GANGWAYS) planks(g, V, [a, b], [c, d], 2.4, '#f0d9a8', 2.6 * w);
  round(g, V, L.LIFT.x, L.LIFT.z, L.LIFT.r + 0.6, BRASSY, 1.4 * w); ways(g, V, 2, o, w);
}
/** What hangs from it: boards between houses whose roofs point at the sea. Before anybody has fallen through, only the sea and what stands in it. */
function under(g, V, land, o, w = 1) {
  const { k } = V, [X, Y] = V.at(0, 0); g.lineJoin = g.lineCap = 'round'; g.beginPath(); g.arc(X, Y, L.RIM * k, 0, 7); done(g, '#16303f2e', 0); g.setLineDash([7 * w, 5 * w]); g.beginPath(); g.arc(X, Y, L.RIM * k, 0, 7); done(g, null, 1.5 * w, '#2f6a68'); g.setLineDash([]);
  for (const [x, z, r] of L.LEGS) { round(g, V, x, z, r + 1.6, '#e9fbfa', 0); round(g, V, x, z, r, IRON, 1.5 * w); } for (const [a, b, c, d] of L.QUAYS) { const long = d - c > b - a; planks(g, V, long ? [(a + b) / 2, c] : [a, (c + d) / 2], long ? [(a + b) / 2, d] : [b, (c + d) / 2], long ? b - a : d - c, BOARD, 3 * w); } round(g, V, L.LIFT.x, L.LIFT.z, L.LIFT.r + 0.8, BRASSY, 1.5 * w); const F = L.LIFTHOUSE; quad(g, V, F.x - F.hx, F.z - F.hz, F.x + F.hx, F.z + F.hz, PAINTS[4], 1.2 * w);
  if (!o.below) return; g.beginPath(); g.arc(X, Y, (L.HOLE + 1.6) * k, 0, 7); done(g, '#bfe3d0', 1.6 * w); g.beginPath(); g.arc(X, Y, L.HOLE * k, 0, 7); done(g, '#5fa9b4', w);
  for (const [x, z, a, b, y] of L.NETS) { quad(g, V, x - a, z - b, x + a, z + b, '#f3ead299', w, '#8a5f3a'); cross(g, V, x - a, z - b, x + a, z + b, 0.8 * w, '#8a5f3a'); void y; } for (const p of L.PLANKS) planks(g, V, [p[0], p[2]], [p[3], p[5]], p[6], BOARD, 2.8 * w);
  for (const [id, x, z, r, y, rw] of L.TANKS) { void id; void y; round(g, V, x, z, rw, BOARD, 1.3 * w); round(g, V, x, z, r, '#8694a3', 1.5 * w); round(g, V, x, z, r * 0.5, '#4f9fc4', 0.9 * w); }
  for (const q of L.FLOORS) { if (q.length < 6) round(g, V, q[1], q[2], q[3], '#efd9a8', 1.5 * w); else if (q[0] === 'bignet') { quad(g, V, q[1] - q[3], q[2] - q[4], q[1] + q[3], q[2] + q[4], '#f3ead2', 1.3 * w); g.beginPath(); for (let e = -q[3]; e <= q[3]; e += 2.5) { g.moveTo(...V.at(q[1] + e, q[2] - q[4])); g.lineTo(...V.at(q[1] + e, q[2] + q[4])); } for (let e = -q[4]; e <= q[4]; e += 2.5) { g.moveTo(...V.at(q[1] - q[3], q[2] + e)); g.lineTo(...V.at(q[1] + q[3], q[2] + e)); } done(g, null, 0.7 * w, '#8a5f3a'); } else quad(g, V, q[1] - q[3], q[2] - q[4], q[1] + q[3], q[2] + q[4], '#e2c08a', 1.4 * w); }
  for (const [x, z, a, b, , col] of L.HUNG) { quad(g, V, x - a, z - b, x + a, z + b, PAINTS[col], 1.3 * w); cross(g, V, x - a, z - b, x + a, z + b, 0.8 * w, '#16202b66'); } { const N = L.NAY, B = L.BERTIE, C = L.CHANDELIER; quad(g, V, N.x0, N.z0, N.x1, N.z1, '#4f6aa8', 1.8 * w); quad(g, V, N.x0 + 2, N.z1 - 1.8, N.x1 - 2, N.z1, '#f7fffc', w); quad(g, V, B.x0, B.z0, B.x1, B.z1, '#ffe2a0', 1.4 * w); round(g, V, C.x, C.z, 2.2, LAMP, 1.3 * w); for (let i = 0; i < 8; i++) round(g, V, C.x + Math.cos(i * 0.785) * 7, C.z + Math.sin(i * 0.785) * 7, 0.5, '#c8a06a', 0.6 * w); }
  ways(g, V, 0, o, w); for (const q of L.OYLERLAMPS) { const [x, , z] = L.onWay(q[0], q[1], q[2]); round(g, V, x, z, 0.9, LAMP, w); }
}
/** The wall of the hole, laid flat. */
function hole(g, V, land, o, w = 1) {
  const at = (a, y) => wall(a, y), box = (a0, y0, a1, y1, fill, lw = 1.2 * w, ink) => { const [x0, z0] = at(a1, y1), [x1, z1] = at(a0, y0); quad(g, V, x0, z0, x1, z1, fill, lw, ink); }, { k } = V; g.lineJoin = 'round'; g.lineCap = 'round';
  box(0, 57, 360, 60, PLATE, 0); box(0, WALL.foot, 360, 57, '#e6efe2', 0); g.beginPath(); for (let y = 24; y < 57; y += 4) { g.moveTo(...V.at(...at(360, y))); g.lineTo(...V.at(...at(0, y))); } for (let a = 0; a <= 360; a += 22.5) { g.moveTo(...V.at(...at(a, WALL.foot))); g.lineTo(...V.at(...at(a, 57))); } done(g, null, 0.7 * w, '#8fb8a4');
  for (const a of [40, 118, 262, 318]) { const [x, y0] = V.at(...at(a, 57)), y1 = V.at(...at(a, WALL.foot))[1]; g.beginPath(); for (const d of [-1.6, 0, 1.6]) { g.moveTo(x + d * k, y0); g.lineTo(x + d * k, y1); } done(g, null, 1.6 * w, '#7cc7d8'); }      // water running down
  for (const y of L.RINGS) for (let a = 7.5; a < 360; a += 15) round(g, V, ...at(a, y), 0.62, LAMP, 0.8 * w);
  { const W = L.WALK, H = L.HALFWAY; box(W.a0, W.y - 0.9, W.a1, W.y, BOARD, 1.3 * w); box(W.out[0], W.y, W.out[1], W.outTop, '#24506a', 1.3 * w); box(172, H.y, 188, H.y + 5, '#ef9a86', 1.4 * w); box(177.4, H.y, 182.6, H.y + 3.4, '#33302c', w); for (const a of [174.8, 185.2]) box(a - 1.2, H.y + 1.6, a + 1.2, H.y + 3.4, LAMP, 0.9 * w); { const [x0, z] = at(190, H.y + 5), [x1] = at(170, H.y); shape(g, V, [[x0, z], [(x0 + x1) / 2, z - 7], [x1, z]], '#e8944a', 1.3 * w); } box(H.a0, H.y - 1, H.a1, H.y, BOARD, 1.4 * w); }
  { g.save(); const [x0, y0] = V.at(...at(360, 60.4)), [x1, y1] = V.at(...at(0, WALL.foot)); g.beginPath(); g.rect(x0, y0, x1 - x0, y1 - y0); g.clip(); for (const S of strips(1)) { let was = null; const p = S.pts.map((q) => { let a = angle(q[0], q[2]); if (was != null) a += Math.round((was - a) / 360) * 360; was = a; return [a, q[1] >= 57 && Math.hypot(q[0], q[2]) > L.HOLE + 0.6 ? 60 : q[1]]; }), held = S.need && !o.runs?.(S.need); for (let n = -2; n <= 2; n++) { const q = p.map(([a, y]) => V.at(...at(a + n * 360, y))); if (q.some((e) => e[0] > x0 - 20 && e[0] < x1 + 20)) ribbon(g, q, wide(V, w) * 0.86, w, { held }); } } g.restore(); }
  box(0, 57.4, 360, 60, null, 1.2 * w, '#3f7f6c'); box(0, WALL.foot, 360, 60, null, 2 * w); for (const [a, b] of L.RAIL.gates) box((a + 360) % 360, 58.4, (b + 360) % 360 || 360, 60, BRASSY, w);
}
const SHEETS = [under, hole, top];

/** Everything that stands up, from the back of the page to the front. */
function standing(V, land, o) {
  const { k } = V, s = o.storey ?? 2, list = [], pic = (x, z, parts, unit, far) => { const [X, Y] = V.at(x, z); if ((far || o.ok(x, z)) && onPage(V, [X, Y], 110)) list.push([Y, (g) => press(g, parts, X, Y, unit)]); };
  if (s === 2) { for (const [i, q] of L.HOUSES.entries()) if (q[4] !== L.ROOF && (k > 2.4 || i % 2 === 0)) pic(q[0], q[1] + q[3] * 0.6, HOUSEPIC(q[5], q[6]), grow(k, 1.1)); pic(0, L.TOWER.z1 - 3, TOWERPIC(o.gone), grow(k, 1.9), true); pic((L.GARDEN.x0 + L.GARDEN.x1) / 2, L.GARDEN.z1 - 3, GLASSPIC, grow(k, 1.7)); pic(L.SHOP.x0 + 6, L.SHOP.z1 - 2, HATPIC, grow(k, 1.6)); for (const a of [31, 211]) pic(...L.polar(a, 101), TRAINPIC, grow(k, 1.6), true); }
  else if (!s) { pic(L.PLACES.anne.x, L.PLACES.anne.z + 3, BOAT, grow(k, 1.05), true); if (o.below) { for (const [i, q] of L.HUNG.entries()) if (k > 2.4 || i % 3 === 0) pic(q[0], q[1] + q[3], HANGPIC(q[5], q[6]), grow(k, 1), true); pic(L.CHANDELIER.x, L.CHANDELIER.z + 2, LAMPPIC, grow(k, 1.5), true); pic((L.NAY.x0 + L.NAY.x1) / 2, L.NAY.z1 + 3, NOPIC, grow(k, 1.3), true); } }
  return list.sort((a, b) => a[0] - b[0]);
}
/** What is on the map that everybody is given with the soap: the rim, the rails, the hole, the great houses. */
function pencil(g, V, o) {
  const [X, Y] = V.at(0, 0), ring = (r) => { g.beginPath(); g.arc(X, Y, r * V.k, 0, 7); g.stroke(); }; if ((o.storey ?? 2) !== 2) return; g.strokeStyle = PENCIL; g.lineWidth = 1; g.globalAlpha = 0.85; for (const r of [L.RIM, L.HOLE, L.RING.r - 1, L.RING.r + 1]) ring(r); const T = L.TOWER, G = L.GARDEN, W = L.WORKS, P = L.POST; for (const q of [[T.x0, T.z0, T.x1, T.z1], [G.x0, G.z0, G.x1, G.z1], [W.x0, W.z0, W.x1, W.z1], [P.x0, P.z0, P.x1, P.z1]]) quad(g, V, ...q, null, 1, PENCIL); g.setLineDash([3, 4]); for (const q of L.HOUSES) turned(g, V, q[0], q[1], q[2], q[3], q[7] || 0, null, 0.8); g.setLineDash([]); g.globalAlpha = 1;
}
/** A wide page shows more than was surveyed: the sea goes on. */
const past = (g, V, img, f) => { const [x0, y0] = V.at(f.x0, f.z0), [x1, y1] = V.at(f.x0 + (f.W - 1) * f.cell, f.z0 + (f.H - 1) * f.cell), w = V.w; if (x0 > 0) g.drawImage(img, 0, 0, 1, f.H, 0, y0, x0 + 1, y1 - y0); if (x1 < w) g.drawImage(img, f.W - 1, 0, 1, f.H, x1 - 1, y0, w - x1 + 1, y1 - y0); if (y0 > 0) g.drawImage(img, 0, 0, f.W, 1, x0, 0, x1 - x0, y0 + 1); if (y1 < V.h) g.drawImage(img, 0, f.H - 1, f.W, 1, x0, y1 - 1, x1 - x0, V.h - y1 + 1); };
function blank(land) { if (land.blank) return land.blank; const { W, H, shore } = land.f, c = make(W, H), x = c.getContext('2d'), im = x.createImageData(W, H), P = rgb(PAPER), D = rgb('#cfe6e4'); for (let i = 0; i < W * H; i++) { const t = smooth(-2, 8, shore[i]); im.data.set([0, 1, 2].map((q) => lerp(P[q], D[q], t)).concat(255), i * 4); } x.putImageData(im, 0, 0); return (land.blank = c); }
/** o: { storey 0..2, ok(x, z), walked, rose, roseSize, gone: nobody has a penny up there any more, below: somebody has fallen through, runs(flag): do the boots go there yet } */
export function chartSheet(V, dpr, land, o) {
  const c = make(V.w * dpr, V.h * dpr), g = c.getContext('2d'), s = o.storey ?? 2; g.scale(dpr, dpr); g.fillStyle = TONES[s][2]; g.fillRect(0, 0, V.w, V.h); lay(g, V, washes(land, 0, o), land.f); past(g, V, washes(land, 0, o), land.f); SHEETS[s](g, V, land, o);
  if (o.walked) { const over = make(V.w * dpr, V.h * dpr), q = over.getContext('2d'); q.scale(dpr, dpr); q.fillStyle = PAPER; q.fillRect(0, 0, V.w, V.h); lay(q, V, blank(land), land.f); past(q, V, blank(land), land.f); pencil(q, V, o); q.globalCompositeOperation = 'destination-out'; lay(q, V, o.walked, land.f); past(q, V, o.walked, land.f); g.drawImage(over, 0, 0, V.w, V.h); over.width = over.height = 1; }
  for (const [, draw] of standing(V, land, o)) draw(g); if (s === 1) quarters(g, V); else { const [x, y] = V.at(...o.rose), r = o.roseSize; g.beginPath(); g.arc(x, y, r * 1.18, 0, 7); g.fillStyle = '#eef5f2'; g.globalAlpha = 0.94; g.fill(); g.globalAlpha = 1; rose(g, x, y, r, V.a, false, true); } tooth(g, V.w, V.h); return c;
}
/** There is no compass on a wall: which way you look is written along its top. */
function quarters(g, V, size = clamp(V.k * 9, 12, 17)) { g.font = `800 ${size}px "Alegreya Sans", sans-serif`; g.textAlign = 'center'; g.lineJoin = 'round'; for (const [t, a] of [['South', 352], ['West', 270], ['North', 180], ['East', 90], ['South', 8]]) { const [x, y] = V.at(...wall(a, 60)); for (const [c, l] of [['#eef5f2', 5], [INK, 0]]) { g.strokeStyle = c; g.lineWidth = l; if (l) g.strokeText(t, x, y - 7); } g.fillStyle = INK; g.fillText(t, x, y - 7); } }

/** The corner chart's own copy: straight down from above, because it turns under the player, and bolder, because it is read at the size of a coin. */
export function coinSheet(V, land, o = {}) { const c = make(V.w, V.h), g = c.getContext('2d'), s = o.storey ?? 2; g.fillStyle = TONES[s][2]; g.fillRect(0, 0, V.w, V.h); lay(g, V, washes(land, 0, o), land.f); SHEETS[s](g, V, land, o, 1.6 * (V.k / 2.6)); return c; }
