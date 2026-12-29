// The Downwater on paper, in three sheets, one over the other: o.storey 0 the Holds under the wreck, 1 the bed of the sea, 2 overhead (the bells of Plumb, the upper streets of Sunk Cost, the coral tables). Lines of equal depth, as on any sea chart; currents are ribbons, and the arrows on them say which way.
// What lies underneath a sheet shows through it, pale: so you know what you would sink to. Grey and blue until the light has been over it (o.glow), and in colour ever after. The Holds are drawn as a ship sawn open, because that is how you see them.
// Drawn from the plan (js/downwater/layout.js), with the pens of the isle's chart (chart-ink.js).
import * as PLAN from '../downwater/layout.js';
import { clamp, lerp, smooth, vnoise } from '../world/util.js';
import { INK, PAPER, PENCIL, grow, lay, make, nib, onPage, press, rgb, rose, tooth, trace } from './chart-ink.js';
import { contour, ease } from './chart-land.js';
import { SHIP as BOAT } from './chart-sands-ink.js';
import { planks } from './chart-tapersea-ink.js';
import { BELLPIC, BLINK, CAGE, CLAMPIC, CORAL, CORALS, GARDENLAMP, HULLHOUSE, KELPPIC, LIFTS, LINER, POTPIC, REDHILL, RIBPIC, SHOPPIC } from './chart-downwater-pics.js';

const TAU = Math.PI * 2, BOARD = '#d9ad72', ROCK = '#8c9aa0', STEEL = '#4f6374', LAMP = '#ffcf6a', FLOW = '#7fdcdc', FLOWINK = '#0f5a6b', LEVELS = [10, 6, 0, -8, -16, -24, -31];
/** Which sheet a height belongs to. */
export const storeyAt = (y = 0) => (y < -46 ? 0 : y > 9 ? 2 : 1);
const paint = (n) => '#' + n.toString(16).padStart(6, '0'), spread = (B, i, s) => [B.minX + (((i + 1) * 0.7548776662 + s * 0.317) % 1) * (B.maxX - B.minX), B.minZ + (((i + 1) * 0.5698402910 + s * 0.731) % 1) * (B.maxZ - B.minZ)];
/** A rounded way through the points of a current, [x, y, z] every metre or two. */
function flow({ pts: p }) { const o = [], at = (i) => p[clamp(i, 0, p.length - 1)]; for (let i = 0; i < p.length - 1; i++) { const [a, b, c, d] = [at(i - 1), p[i], p[i + 1], at(i + 2)], n = Math.max(2, Math.round(Math.hypot(c[0] - b[0], c[2] - b[2]) / 1.5)); for (let q = 0; q < n; q++) { const t = q / n; o.push(b.map((v, j) => 0.5 * (2 * v + (c[j] - a[j]) * t + (2 * a[j] - 5 * v + 4 * c[j] - d[j]) * t * t + (3 * v - a[j] - 3 * c[j] + d[j]) * t * t * t))); } } o.push(p.at(-1)); return o; }

/* ---------------------------------------------------------------- the survey */
const known = new WeakMap();
export function survey(world) {
  const had = known.get(world); if (had) return had;
  const L = PLAN, B = L.BOUNDS, f0 = world.field?.h && world.field.nx === L.GRID.nx ? world.field : L.buildField(), { W, H, x0, z0, cell } = f0, shore = new Float32Array(W * H), h = Float32Array.from(f0.h), f = { ...f0, h, shore }, last = Math.ceil((-141 - z0) / cell); for (let k = 0; k < last * W; k++) h[k] = h[last * W + (k % W)];      // the far wall of the Trench is not on the chart: nobody has seen it
  for (let j = 0, k = 0; j < H; j++) for (let i = 0; i < W; i++, k++) shore[k] = Math.max(L.trenchIn(x0 + i * cell, z0 + j * cell), L.cutIn(x0 + i * cell, z0 + j * cell));      // the Trench is what the sea is on other charts: metres into it
  const take = (a, x, z) => { const u = clamp((x - x0) / cell, 0, W - 1.001), v = clamp((z - z0) / cell, 0, H - 1.001), i = u | 0, j = v | 0, k = j * W + i, s = u - i, t = v - j; return (a[k] * (1 - s) + a[k + 1] * s) * (1 - t) + (a[k + W] * (1 - s) + a[k + W + 1] * s) * t; };
  const deep = LEVELS.map((y) => [y, contour(f.h, y, f).map((c) => ease(c, 4))]), firm = (x, z) => L.trenchIn(x, z) < -2 && L.cutIn(x, z) < -2, clear = (x, z) => firm(x, z) && L.KEEP.every(([a, b, r]) => Math.hypot(a - x, b - z) > r);
  const coral = [], tufts = [], kelp = []; for (let i = 0; i < 700 && coral.length < 230; i++) { const [x, z] = spread(B, i, 1); if (clear(x, z) && take(f.h, x, z) < 11 && L.KELP.every(([a, b, r]) => Math.hypot(a - x, b - z) > r)) coral.push({ x, z, i: coral.length }); }
  for (const [x, z, r] of L.TALL) for (let i = 0; i < 7; i++) { const a = i * 2.4, q = r * Math.sqrt((i + 0.5) / 7); tufts.push({ x: x + Math.cos(a) * q, z: z + Math.sin(a) * q, s: i % 3 }); }
  for (const [x, z, r, n] of L.KELP) for (let i = 0; i < n; i++) { const a = i * 2.4 + x, q = r * Math.sqrt((i + 0.5) / n); kelp.push({ x: x + Math.cos(a) * q, z: z + Math.sin(a) * q, i, s: i % 3 }); }
  const depths = []; for (let i = 0; i < 150; i++) { const [x, z] = spread(B, i, 4), y = take(f.h, x, z); if (clear(x, z) || y < -20) depths.push({ x, z, n: Math.round((L.SURFACE - y) / 1.83), room: y < -20 ? 14 : 9, ghost: y > -20 }); }   // in fathoms, down from the surface
  const land = { f, at: take, h: (x, z) => take(f.h, x, z), deep, flows: L.CURRENTS.map((c) => ({ ...c, way: flow(c) })), coral, tufts, kelp, depths, washes: {}, B, layout: L, area: (x, z) => L.ZONES.find((q) => q.contains(x, z))?.id, inCave: () => false, cave: [], wet: (x, z) => L.trenchIn(x, z) > 1 }; known.set(world, land); return land;
}

/* ---------------------------------------------------------------- washes: thin colour laid under the ink */
const TONES = {
  holds: { base: '#3c5263', lit: '#4b6577', dim: '#2f4252', deep: '#22323f', black: '#22323f' },
  bed: { base: '#c3d6cd', lit: '#dfeadb', dim: '#9fbcbb', deep: '#4a7488', black: '#1a2f40', green: '#8fb3a5' }, bedglow: { base: '#f3dfb0', lit: '#fbf0cf', dim: '#e3c08c', deep: '#4f9fae', black: '#1f4a63', green: '#a9cf86' },
  over: { base: '#c4e0e4', lit: '#e0f1f0', dim: '#a0c8d1', deep: '#84b0be', black: '#64919f', green: '#a5cbc8' }, overglow: { base: '#c9ebe4', lit: '#eef9ef', dim: '#a0d9d8', deep: '#7cc0cc', black: '#5a9fb6', green: '#aedcb4' },
}, tone = (s, glow) => TONES[!s ? 'holds' : (s === 1 ? 'bed' : 'over') + (glow ? 'glow' : '')];
export function washes(land, a = 0, o) {
  const s = o?.storey ?? 1, glow = !!o?.glow, key = [s, glow].join(); if (land.washes[key]) return land.washes[key]; const { f } = land, { W, H } = f, c0 = make(W, H), g = c0.getContext('2d'), im = g.createImageData(W, H), mix = (c, p, t) => { for (let q = 0; q < 3; q++) c[q] += (p[q] - c[q]) * t; };
  const P = Object.fromEntries(Object.entries(tone(s, glow)).map(([k, v]) => [k, rgb(v)])), PINK = rgb('#f4b3a2');
  for (let i = 0; i < W * H; i++) {
    const x = f.x0 + (i % W) * f.cell, z = f.z0 + ((i / W) | 0) * f.cell, y = f.h[i], n1 = vnoise(x * 0.043 + z * 0.021, z * 0.043 - x * 0.021 + 9), n2 = vnoise(x * 0.13 + 5, z * 0.13), v = 1 - (n1 * 0.6 + n2 * 0.4 - 0.5) * 0.08, c = [...P.base]; mix(c, P.lit, clamp((n1 - 0.5) * 1.7 + smooth(5, 12, y) * 0.6, 0, 0.85)); mix(c, P.dim, clamp((0.5 - n1) * 1.7 + smooth(3, 0, y) * 0.5, 0, 0.75));
    if (s) { let k = 0; for (const [a, b, r] of PLAN.KELP) k = Math.max(k, 1.35 - Math.hypot(a - x, b - z) / r); mix(c, P.green, clamp(k, 0, 1) * 0.8); if (glow && s === 1) mix(c, PINK, clamp((n2 - 0.55) * 3, 0, 0.6)); mix(c, P.deep, smooth(1, -10, y)); mix(c, P.black, smooth(-9, -28, y)); }
    im.data.set([c[0] * v, c[1] * v, c[2] * v, 255], i * 4);
  }
  g.putImageData(im, 0, 0); return (land.washes[key] = c0);
}

/* ---------------------------------------------------------------- the pieces. w: how much heavier for the corner chart, faint: seen through the sheet above it */
const pts = (V, p) => p.map((q) => V.at(q[0], q.length > 2 ? q[2] : q[1])), line = (g, V, p, closed) => { g.beginPath(); trace(g, pts(V, p), closed); g.stroke(); }, circle = (n, X, Z, r, a0 = 0, a1 = TAU) => Array.from({ length: n + 1 }, (_, i) => { const a = lerp(a0, a1, i / n); return [X + Math.sin(a) * r, Z + Math.cos(a) * r]; });
const done = (g, fill, lw, ink) => { if (fill) { g.fillStyle = fill; g.fill(); } if (lw) { g.strokeStyle = ink; g.lineWidth = lw; g.stroke(); } };
const round = (g, V, x, z, r, fill, lw = 1.2, ink = INK) => { const [X, Y] = V.at(x, z); g.beginPath(); g.arc(X, Y, Math.max(1.2, r * V.k), 0, 7); done(g, fill, lw, ink); }, quad = (g, V, x0, z0, x1, z1, fill, lw = 1.2, ink = INK) => { g.beginPath(); trace(g, [V.at(x0, z0), V.at(x1, z0), V.at(x1, z1), V.at(x0, z1)], true); done(g, fill, lw, ink); };
/** The lines of depth: fine and close together where it goes down. */
function depths(g, V, land, o, w = 1, faint) { g.lineCap = g.lineJoin = 'round'; for (const [y, cs] of land.deep) { const deep = y < 1; g.strokeStyle = deep ? '#0f3a4e' : o.glow ? '#a9773c' : '#4f7f88'; g.globalAlpha = faint ? 0.25 : deep ? 0.75 : 0.5; g.lineWidth = (y === 0 ? 1.8 : 0.95) * w; g.setLineDash(deep ? [] : [5 * w, 4 * w]); for (const c of cs) if (c.p.length > 9) line(g, V, c.p, c.closed); } g.setLineDash([]); g.globalAlpha = 1; }
/** The currents that run by now: a ribbon with arrows on this sheet, and a dotted line where it is on the other one. */
function currents(g, V, land, o, w = 1) {
  const s = o.storey ?? 1; g.lineCap = 'round'; g.lineJoin = 'round'; const way = (q) => { g.beginPath(); trace(g, q); g.stroke(); };
  for (const c of land.flows) {
    if (c.need && !o.runs?.(c.need)) continue; const p = pts(V, c.way), mine = c.way.map((q) => storeyAt(q[1]) === s), r = clamp(c.r * V.k * 1.7, 5 * w, 50), runs = []; for (let i = 0, a = 0; i <= p.length; i++) if (i === p.length || mine[i] !== mine[a]) { if (i - a > 1) runs.push([mine[a], p.slice(a, i + 1)]); a = i; }
    g.setLineDash([1.5 * w, 4.5 * w]); g.strokeStyle = FLOWINK; g.globalAlpha = 0.45; g.lineWidth = 1.7 * w; for (const [on, q] of runs) if (!on) way(q); g.setLineDash([]); g.globalAlpha = 1;
    for (const [ink, more, al] of [[FLOWINK, 2 * w, 1], ['#f3fffd', 0, 1], [FLOW, 0, 0.75]]) { g.strokeStyle = ink; g.lineWidth = r + more; g.globalAlpha = al; for (const [on, q] of runs) if (on) way(q); } g.globalAlpha = 1;
    const e = clamp(r * 0.36, 1.9 * w, 9), gap = Math.max(e * 3.4, 11 * w); let far = gap * 0.6; g.beginPath(); for (let i = 1; i < p.length; i++) { const dx = p[i][0] - p[i - 1][0], dy = p[i][1] - p[i - 1][1], l = Math.hypot(dx, dy) || 1; if ((far += l) < gap || !mine[i]) continue; far = 0; const u = dx / l, v = dy / l, [x, y] = p[i]; g.moveTo(x - u * e * 0.5 - v * e, y - v * e * 0.5 + u * e); g.lineTo(x + u * e * 0.6, y + v * e * 0.6); g.lineTo(x - u * e * 0.5 + v * e, y - v * e * 0.5 - u * e); } g.strokeStyle = FLOWINK; g.lineWidth = clamp(r * 0.14, 1.3 * w, 3); g.stroke();
  }
}
/** Columns of bubbles. */
const bubbles = (g, V, land, w = 1) => { for (const [x, z, r] of land.layout.BUBBLES) { if (land.layout.trenchIn(x, z) > 2 && V.k < 2.4 && w === 1) continue; for (const [a, b, q] of [[-0.45, 0.35, 0.42], [0.42, 0.1, 0.5], [-0.1, -0.5, 0.34]]) round(g, V, x + a * r, z + b * r, Math.max(q * r, 1.5 / V.k * w), '#e9fbfa', 1.1 * w, '#1c7f88'); } };
/** The Rafter: rock overhead, as wide as it is. */
function rafter(g, V, L, w = 1, faint) {
  const R = L.RAFTER.flatMap((q, i, A) => (i ? [1 / 3, 2 / 3, 1].map((t) => [0, 2, 3].map((j) => lerp(A[i - 1][j], q[j], t))) : [[q[0], q[2], q[3]]])), page = pts(V, ease({ p: R.map((q) => [q[0], q[1]]), closed: false }, 3).p);
  if (faint) { g.fillStyle = '#5d7480'; g.globalAlpha = 0.16; nib(g, page, false, (nx, ny, i) => R[i][2] * V.k); g.globalAlpha = 1; }
  else { const e = (i) => R[i][2] * V.k * (1 + (vnoise(i * 1.3, 3) - 0.5) * 0.22); for (const [c, m] of [[INK, 1.4 * w], [ROCK, 0]]) { g.fillStyle = c; nib(g, page, false, (nx, ny, i) => e(i) + m); } g.strokeStyle = '#5b6b74'; g.lineWidth = 0.9 * w; for (const q of [-0.6, -0.15, 0.4, 0.72]) { g.beginPath(); for (let i = 1; i < page.length - 1; i++) { const a = page[i - 1], b = page[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, d = e(i) * (q + (vnoise(i * 0.9, q * 9) - 0.5) * 0.3); g[i > 1 && (i + ((q * 10) | 0)) % 5 ? 'lineTo' : 'moveTo'](page[i][0] - ((b[1] - a[1]) / l) * d, page[i][1] + ((b[0] - a[0]) / l) * d); } g.stroke(); } }
  for (const [x, z, r] of L.RAFTERFEET) round(g, V, x, z, r, faint ? '#76868d' : ROCK, 1.35 * w);
}
/** A flat top to stand on, coral or rock: a frilled edge, and a ring inside. */
function table(g, V, [x, , z, r, kind], o, w = 1, faint) { const [X, Y] = V.at(x, z), R = r * V.k, n = 18, c = kind ? (o.glow ? ['#ef8f7a', '#f2b04c'] : ['#9fb2b6', '#b2bcae'])[kind - 1] : ROCK; if (!onPage(V, [X, Y], R + 4)) return; const edge = (q) => { g.beginPath(); for (let i = 0; i < n; i++) { const a = (i / n) * TAU, b = ((i + 0.5) / n) * TAU, d = ((i + 1) / n) * TAU, e = R * q; if (!i) g.moveTo(X + Math.cos(a) * e, Y + Math.sin(a) * e); g.quadraticCurveTo(X + Math.cos(b) * e * 1.2, Y + Math.sin(b) * e * 1.2, X + Math.cos(d) * e, Y + Math.sin(d) * e); } g.closePath(); }; if (faint) g.globalAlpha = 0.4; edge(0.95); done(g, c, 1.25 * w, INK); edge(0.62); done(g, null, 0.9 * w, '#ffffff99'); g.globalAlpha = 1; }
/** A hull from above, keel up: a half as long, b half as wide. */
function keel(g, V, x, z, a, b, ry, c, w = 1, faint) { const cs = Math.cos(ry), sn = Math.sin(ry), at = (u, v) => V.at(x + u * cs + v * sn, z - u * sn + v * cs), side = (s) => [0, 0.15, 0.4, 0.7, 0.9, 1].map((t) => at((t * 2 - 1) * a, s * b * [0.55, 0.85, 1, 0.9, 0.5, 0.05][[0, 0.15, 0.4, 0.7, 0.9, 1].indexOf(t)])); if (faint) g.globalAlpha = 0.35; g.lineJoin = 'round'; g.beginPath(); trace(g, [...side(1), ...side(-1).reverse()], true); done(g, c, 1.3 * w, INK); g.beginPath(); trace(g, [at(-a, 0), at(a, 0)]); g.lineWidth = 1.7 * w; g.stroke(); g.lineWidth = 0.6 * w; g.beginPath(); for (const s of [-0.5, 0.5]) { g.moveTo(...at(-a * 0.9, b * s * 0.8)); g.lineTo(...at(a * 0.75, b * s * 0.8)); } g.stroke(); g.globalAlpha = 1; }
const ribs = (g, V, L, w = 1) => { for (const [x, z, ry, n, half, , apart] of L.RIBS) { const u = [Math.cos(ry), -Math.sin(ry)], v = [Math.sin(ry), Math.cos(ry)], P = (a, b) => V.at(x + u[0] * a + v[0] * b, z + u[1] * a + v[1] * b), l = ((n - 1) * apart) / 2; g.lineCap = 'round'; for (const [c, m] of [[INK, 2 * w], ['#a58a68', 0]]) { g.strokeStyle = c; g.lineWidth = Math.max(1.6 * w, 0.6 * V.k) + m; g.beginPath(); g.moveTo(...P(-l - 1, 0)); g.lineTo(...P(l + 1, 0)); for (let i = 0; i < n; i++) { const a = i * apart - l; g.moveTo(...P(a - 0.8, -half)); g.quadraticCurveTo(...P(a + 1, -half * 0.4), ...P(a, 0)); g.quadraticCurveTo(...P(a + 1, half * 0.4), ...P(a - 0.8, half)); } g.stroke(); } } };
/** A bell from above: boards round the rim, and the dome in gores of two colours. */
function bell(g, V, b, w = 1, dome = b.s * 1.35, at = b) {
  const [X, Y] = V.at(b.x, b.z), R = Math.max(3 * w, b.r * V.k), [x, y] = V.at(at.x, at.z), r = Math.max(2 * w, dome * V.k), n = Math.max(3, Math.round((R * 2) / (3.8 * w))); if (!onPage(V, [X, Y], R + 6)) return;
  g.beginPath(); g.arc(X, Y, R, 0, 7); g.fillStyle = BOARD; g.fill(); g.save(); g.clip(); g.beginPath(); for (let i = -n; i <= n; i++) { g.moveTo(X + (i / n) * R, Y - R); g.lineTo(X + (i / n) * R, Y + R); } done(g, null, 0.6 * w, '#8a5f3a'); g.restore(); g.beginPath(); g.arc(X, Y, R, 0, 7); done(g, null, 1.5 * w, INK);
  for (let i = 0; i < 8; i++) { g.beginPath(); g.moveTo(x, y); g.arc(x, y, r, (i / 8) * TAU, ((i + 1) / 8) * TAU); g.closePath(); g.fillStyle = paint(i % 2 ? b.trim : b.col); g.fill(); } g.beginPath(); g.arc(x, y, r, 0, 7); done(g, null, 1.3 * w, INK); g.beginPath(); g.arc(x, y, Math.max(0.9, r * 0.2), 0, 7); g.fillStyle = INK; g.fill();
}
/** One half of the Grand Dutiful from above, street by street: the broken end is in the west. */
function half(g, V, S, bow, floor, w = 1) {
  const { x0, x1, z0, z1 } = S, m = (z0 + z1) / 2, n = 9, torn = Array.from({ length: n + 1 }, (_, i) => [x0 + (i % 2 ? 1.6 : -0.8), lerp(z1, z0, i / n)]), end = bow ? [[x1 - 4, z0], [x1 + 4, z0 + 4], [x1 + 11, m], [x1 + 4, z1 - 4], [x1 - 4, z1]] : [[x1 - 1, z0], [x1 + 3, z0 + 2.5], [x1 + 4.5, m], [x1 + 3, z1 - 2.5], [x1 - 1, z1]]; g.lineJoin = 'round';
  g.beginPath(); trace(g, pts(V, [...torn, ...end]), true); done(g, STEEL, 1.9 * w, INK); quad(g, V, x0 + 1.5, z0 + 0.9, x1 - 0.8, z1 - 0.9, floor, 0.9 * w); g.beginPath(); for (let z = z0 + 2.4; z < z1 - 1; z += V.k > 3 ? 1.4 : 2.8) { g.moveTo(...V.at(x0 + 1.5, z)); g.lineTo(...V.at(x1 - 0.8, z)); } done(g, null, 0.7 * w, '#16202b44');
}
const ramp = (g, V, r, w = 1) => planks(g, V, [r.a[0], r.a[2]], [r.b[0], r.b[2]], 2.6, '#efcf8f', 3 * w);

/* ---------------------------------------------------------------- the sheets */
function bed(g, V, land, o, w = 1, faint = false) {
  const L = land.layout, { k } = V; depths(g, V, land, o, w, faint); if (faint) { for (const h of L.HULLS) keel(g, V, h.x, h.z, h.size * 3.7, h.size * 1.7, h.ry, '#7d929b', w, true); return; }
  rafter(g, V, L, w, true); ribs(g, V, L, w); for (const q of L.ROCKS) table(g, V, q, o, w, q[1] > 9); keel(g, V, L.HULL.x, L.HULL.z, L.HULL.half, 5.2, L.HULL.ry, '#8a6748', w, true); round(g, V, L.TOWER.x, L.TOWER.z, L.TOWER.r + 1, ROCK, 1.3 * w);
  { const G = L.GARDEN; g.strokeStyle = o.glow ? '#8f6a3c' : '#4f7f88'; g.lineWidth = 1.1 * w; line(g, V, circle(48, G.x, G.z, G.r), true); g.lineCap = 'round'; for (const [c, m] of [[INK, 2 * w], [o.glow ? '#d8608f' : '#8b86a8', 0]]) for (const [r, a, b] of L.HEDGES) { g.strokeStyle = c; g.lineWidth = Math.max(2 * w, 1.5 * k) + m; line(g, V, circle(14, G.x, G.z, r, a, b)); } for (const [x, z] of L.LAMPPOSTS) round(g, V, x, z, 0.55, o.warm ? LAMP : '#63757e', 0.8 * w); round(g, V, L.HILL.x, L.HILL.z, L.HILL.r, o.warm ? '#c8503f' : '#8d6a6a', 1.4 * w); }
  { const Y = L.YARD, S = L.SHIP, P = L.PUMP, s = L.SHOP, b = L.BOARD; quad(g, V, Y.x0, Y.z0, Y.x1, Y.z1, o.glow ? '#ead6b0' : '#cdd6cf', w, '#7d8f94'); half(g, V, S.stern, false, '#c99a62', w); half(g, V, S.bow, true, '#c99a62', w); for (const r of L.RAMPS) if (r.a[1] < 6) ramp(g, V, r, w); quad(g, V, P.x0, P.z0, P.x1, P.z1, '#f3dfa8', 1.4 * w); round(g, V, ...P.pump, 2.2, '#c86a3c', 1.2 * w); round(g, V, ...P.pump, 0.8, '#ffd884', 0.9 * w); quad(g, V, s.x - s.d / 2, s.z - s.w / 2, s.x + s.d / 2, s.z + s.w / 2, '#c86a4a', 1.4 * w); quad(g, V, b.x - 2.2, b.z - 0.5, b.x + 2.2, b.z + 0.5, '#e9c057', w); round(g, V, L.HATCH.x, L.HATCH.z, L.HATCH.r + 0.4, o.holds ? '#16202b' : '#8a5a3a', 1.3 * w); }
  for (const h of L.HULLS) keel(g, V, h.x, h.z, h.size * 3.7, h.size * 1.7, h.ry, paint(h.col), w); bell(g, V, L.bellOf('kettle'), w, 5.2); round(g, V, L.CLAM.x, L.CLAM.z, L.CLAM.r, '#a9b8c6', 1.3 * w); for (const [x, z] of L.SPARKS.lamps) round(g, V, x, z, 0.7, LAMP, w);
  round(g, V, L.LIFT.x, L.LIFT.z, L.LIFT.r + 0.4, '#e9b23f', 1.4 * w); round(g, V, L.ROPE.x, L.ROPE.z, 0.6, '#efe3cd', 1.2 * w); for (const [x, z, r] of L.POTSTACKS) round(g, V, x, z, r, '#c79a5c', w); for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 3 + 11 * Math.sqrt(i / 26); round(g, V, L.POTS.x + 4 + Math.cos(a) * r, L.POTS.z + Math.sin(a) * r * 0.8, 0.6, '#c79a5c', 0.8 * w); } bell(g, V, { ...L.WYN, r: L.WYN.r + 1.2 }, w, 3.6);
  currents(g, V, land, o, w); bubbles(g, V, land, w);
}
function overhead(g, V, land, o, w = 1) {
  const L = land.layout; bed(g, V, land, o, w, true); rafter(g, V, L, w); keel(g, V, L.ANNE.x, L.ANNE.z, 9, 3.4, L.ANNE.ry, '#7a4a3a', w, true); currents(g, V, land, o, w);
  for (const q of L.ROCKS) if (q[1] > 9) table(g, V, q, o, w); keel(g, V, L.HULL.x, L.HULL.z, L.HULL.half, 5.2, L.HULL.ry, '#a57a50', w); for (const [x, , z, s, col, trim] of L.BELLS) bell(g, V, { x, z, s, r: L.porchR(s), col, trim }, w); round(g, V, L.TOWER.x, L.TOWER.z, L.TOWER.r, ROCK, 1.3 * w);
  for (const n of L.NETS) planks(g, V, [n.a[0], n.a[2]], [n.b[0], n.b[2]], n.w, '#d8c39a', 3 * w); g.setLineDash([3 * w, 2 * w]); g.strokeStyle = INK; g.lineWidth = 1.8 * w; line(g, V, [L.HADCHAIN[0], L.HADCHAIN.at(-1)]); g.setLineDash([]); for (const b of [...L.PLUMB].sort((p, q) => p.y - q.y)) bell(g, V, b, w, b.room ? 5.2 : undefined, b.id === 'haddow' ? L.HADDOW : b);
  half(g, V, L.SHIP.stern, false, '#e2c08a', w); half(g, V, L.SHIP.bow, true, '#e2c08a', w); for (const r of L.RAMPS) if (r.a[1] > 6) ramp(g, V, r, w); const O = L.OFFICE; quad(g, V, O.x0, O.z0, O.x1, O.z1, '#f3dfa8', 1.4 * w); for (const m of L.MASTS) { round(g, V, m.x, m.z, m.nest[1], BOARD, 1.3 * w); round(g, V, m.x, m.z, 0.6, '#5e4430', w); } bubbles(g, V, land, w);
}
/** What a room is full of: blue with waves, or sand-yellow with dots, so that it can be read without the colours. */
const fills = {}; function filling(g, wet, w = 1) {
  const s = Math.round(12 * w), key = wet + '/' + s; if (!fills[key]) { const c = (fills[key] = make(s, s)), x = c.getContext('2d'); x.scale(s / 12, s / 12); x.fillStyle = wet ? '#4f9fc4' : '#f3dfa8'; x.fillRect(0, 0, 12, 12); x.beginPath(); if (wet) { for (const y of [3, 9]) { x.moveTo(-1, y); x.bezierCurveTo(1.5, y - 2.6, 3.5, y - 2.6, 6, y); x.bezierCurveTo(8.5, y + 2.6, 10.5, y + 2.6, 13, y); } x.strokeStyle = '#dff7ff'; x.lineWidth = 1.5; x.stroke(); } else { for (const [a, b] of [[3, 3], [9, 9]]) { x.moveTo(a + 1.15, b); x.arc(a, b, 1.15, 0, 7); } x.fillStyle = '#b98a4a'; x.fill(); } } return g.createPattern(fills[key], 'repeat');
}
/** Each wheel has its colour and its line, so that its pipes can be told apart without the colours. */
const HUES = ['#d8503a', '#147f92', '#b07a10', '#7a4aa8'], DASH = [[], [6, 4], [1.5, 4], [9, 3, 1.5, 3]];
/** The Holds, sawn open: across is across, and up the page is up. o.plan: plan() in chart-downwater.js */
function holds(g, V, land, o, w = 1) {
  const box = (q, fill, lw, ink) => quad(g, V, q.x0, q.z0, q.x1, q.z1, fill, lw, ink); g.lineJoin = g.lineCap = 'round'; for (const H of o.plan || []) {
    if (!H.open) { g.globalAlpha = 0.7; g.setLineDash([5 * w, 5 * w]); box(H, null, 1.4 * w, '#9fb6c2'); g.setLineDash([]); g.globalAlpha = 1; continue; }
    for (const r of H.rooms) box(r, null, 5 * w, '#16202b'); for (const r of H.rooms) { box(r, filling(g, r.wet, w), 1.2 * w); if (!r.lamp) continue; const x = (r.x0 + r.x1) / 2; if (!r.wet) round(g, V, x, r.z0 + 6, 5.2, '#fff3c0', 0); round(g, V, x, r.z0 + 6, 2.4, r.wet ? '#5b7480' : LAMP, 1.3 * w); }
    for (const q of H.solid || []) box(q, '#2b3a48', 0); for (const q of H.ledges || []) box(q, BOARD, 1.1 * w); for (const q of H.crates || []) box(q, '#a9713f', 1.3 * w);
    for (const q of H.wheels || []) { g.strokeStyle = HUES[q.hue % 4]; g.lineWidth = 2.2 * w; g.setLineDash(DASH[q.hue % 4].map((v) => v * w)); for (const p of q.pipes) line(g, V, p); g.setLineDash([]); }
    for (const d of H.doors || []) { box(d, d.open ? '#bff0c0' : '#c8402f', 1.3 * w); if (!d.open) { g.beginPath(); g.moveTo(...V.at(d.x0, d.z0)); g.lineTo(...V.at(d.x1, d.z1)); done(g, null, 1.1 * w, INK); } } for (const q of H.wheels || []) { round(g, V, q.x, q.z, 3.2, '#f3e2b4', 2.6 * w, HUES[q.hue % 4]); round(g, V, q.x, q.z, 0.9, INK, 0); }
  }
}
const SHEETS = [holds, bed, overhead];

/** Everything that stands up, from the back of the page to the front. */
function standing(V, land, o) {
  const L = land.layout, { k } = V, s = o.storey ?? 1, list = [], pic = (x, z, parts, unit, far) => { const [X, Y] = V.at(x, z); if ((far || o.ok(x, z)) && onPage(V, [X, Y], 110)) list.push([Y, (g) => press(g, parts, X, Y, unit)]); };
  if (!s) return list;
  if (s === 1) {
    for (const q of land.coral) if (q.i % 3 === 0 || k > 2.6) pic(q.x, q.z, CORAL(q.i, o.glow), grow(k, 0.62)); for (const q of land.kelp) if (!q.s || k > 3) pic(q.x, q.z, KELPPIC(o.glow, q.i), grow(k, 0.62)); if (k < 3) for (const [x, z] of L.RIBS) pic(x, z + 2, RIBPIC, grow(k, 0.95));
    for (const h of L.HULLS) pic(h.x, h.z + 2, HULLHOUSE(h.col), grow(k, 0.8)); { const b = L.bellOf('kettle'); pic(b.x, b.z + 3, BELLPIC(b.col, b.trim, k > 3), grow(k, 1.15)); } pic(L.CLAM.x, L.CLAM.z + 1, CLAMPIC, grow(k, 0.75)); pic(L.SHOP.x - 3, L.SHOP.z + 3, SHOPPIC, grow(k, 0.9)); pic(L.LIFT.x, L.LIFT.z + 2, CAGE, grow(k, 0.85));
    { const S = L.SHIP; pic(S.stern.x0 + 22, S.stern.z0 + 9, LINER(false), grow(k, 1.3, 0.5)); pic(S.bow.x0 + 14, S.bow.z1 - 4, LINER(true), grow(k, 1.3, 0.5)); } pic(L.HILL.x, L.HILL.z + 5, REDHILL(o.warm), grow(k, 1)); if (k > 2.4) for (const [x, z] of L.LAMPPOSTS) pic(x, z, GARDENLAMP(o.warm), grow(k, 0.55)); for (const [i, [x, z]] of L.POTSTACKS.entries()) if (i % 2 === 0 || k > 2.6) pic(x, z + 1, POTPIC, grow(k, 0.8), true);
  } else { for (const b of L.PLUMB) if (k > 2.6 || b.room || ['haddow', 'upstop', 'post'].includes(b.id)) { const q = b.id === 'haddow' ? L.HADDOW : b; pic(q.x, q.z + 1, BELLPIC(b.col, b.trim, k > 3), grow(k, b.room ? 1.15 : 0.72)); } pic(L.ANNE.x, L.ANNE.z + 4, BOAT, grow(k, 1.05), true); }
  { const b = L.WYN; pic(b.x, b.z + 2, BELLPIC(b.col, b.trim, true), grow(k, 1.05), true); } pic(26, -108, BLINK(o.glow), grow(k, 2.3), true); if (k > 2.2) for (const [x, z] of L.BUBBLES) if (L.trenchIn(x, z) < 2 || k > 4) pic(x, z + 1, LIFTS, grow(k, 0.5));
  return list.sort((a, b) => a[0] - b[0]);
}

/* ---------------------------------------------------------------- the whole chart */
/** Sea grass, too much of it to press one by one. */
function growth(g, V, land, o) { const { k } = V, t = clamp(grow(k, 1), 0.85, 2); g.lineCap = 'round'; g.beginPath(); for (const q of land.tufts) { if (!o.ok(q.x, q.z) || (k < 1.5 && q.s)) continue; const [x, y] = V.at(q.x, q.z); if (!onPage(V, [x, y], 8)) continue; for (const e of [-1.5, 0, 1.5]) { g.moveTo(x + e * t, y); g.quadraticCurveTo(x + (e + 0.8) * t, y - 1.8 * t, x + (e - 0.3) * t, y - 3.7 * t); } } done(g, null, Math.sqrt(t), o.glow ? '#4f8f3c' : '#4f8580'); }
/** What you know before you have been there: how deep it is, where the great things lie, and Pot Ground, with a light in its window, over there. */
function pencil(g, V, land, o) {
  const L = land.layout, s = o.storey ?? 1; g.strokeStyle = PENCIL; g.lineWidth = 1; g.lineJoin = 'round'; if (!s) { g.setLineDash([4, 5]); for (const H of o.plan || []) quad(g, V, H.x0, H.z0, H.x1, H.z1, null, 1, PENCIL); g.setLineDash([]); return; }
  g.globalAlpha = 0.8; for (const [y, cs] of land.deep) if (y === 0 || y === -16 || y === 6) { g.setLineDash(y > 0 ? [3, 4] : []); for (const c of cs) if (c.p.length > 9) line(g, V, c.p, c.closed); } g.setLineDash([]);
  for (const S of [L.SHIP.stern, L.SHIP.bow]) quad(g, V, S.x0, S.z0, S.x1, S.z1, null, 1, PENCIL); line(g, V, circle(40, L.GARDEN.x, L.GARDEN.z, L.GARDEN.r), true); line(g, V, circle(26, L.WYN.x, L.WYN.z, L.WYN.r + 1.2), true); for (const [x, z, r] of L.POTSTACKS) line(g, V, circle(14, x, z, r), true); if (s === 2) for (const b of L.PLUMB) line(g, V, circle(18, b.x, b.z, b.r), true); g.globalAlpha = 1;
}
/** A wide page shows more than was surveyed: the edge of the sheet goes on. It is never turned. */
const past = (g, V, img, f) => { const [x0, y0] = V.at(f.x0, f.z0), [x1, y1] = V.at(f.x0 + (f.W - 1) * f.cell, f.z0 + (f.H - 1) * f.cell), w = V.w; if (x0 > 0) g.drawImage(img, 0, 0, 1, f.H, 0, y0, x0 + 1, y1 - y0); if (x1 < w) g.drawImage(img, f.W - 1, 0, 1, f.H, x1 - 1, y0, w - x1 + 1, y1 - y0); if (y0 > 0) g.drawImage(img, 0, 0, f.W, 1, x0, 0, x1 - x0, y0 + 1); if (y1 < V.h) g.drawImage(img, 0, f.H - 1, f.W, 1, x0, y1 - 1, x1 - x0, V.h - y1 + 1); };
function blank(land) { if (land.blank) return land.blank; const { W, H, h } = land.f, c = make(W, H), x = c.getContext('2d'), im = x.createImageData(W, H), P = rgb(PAPER), D = rgb('#a9c2cc'); for (let i = 0; i < W * H; i++) { const t = smooth(-2, -26, h[i]); im.data.set([0, 1, 2].map((q) => lerp(P[q], D[q], t)).concat(255), i * 4); } x.putImageData(im, 0, 0); return (land.blank = c); }
/** o: { storey 0..2, ok(x, z), walked, rose, roseSize, glow: the light has been over it, warm: she knows who she is, holds: the hatch is open, runs(flag): does that current run yet, plan: the Holds as they stand } */
export function chartSheet(V, dpr, land, o) {
  const c = make(V.w * dpr, V.h * dpr), g = c.getContext('2d'), s = o.storey ?? 1; g.scale(dpr, dpr); g.fillStyle = tone(s, o.glow).dim; g.fillRect(0, 0, V.w, V.h); lay(g, V, washes(land, V.a, o), land.f); past(g, V, washes(land, V.a, o), land.f); if (s === 1) growth(g, V, land, o); SHEETS[s](g, V, land, o);
  if (o.walked) { const over = make(V.w * dpr, V.h * dpr), q = over.getContext('2d'); q.scale(dpr, dpr); q.fillStyle = PAPER; q.fillRect(0, 0, V.w, V.h); if (s) { lay(q, V, blank(land), land.f); past(q, V, blank(land), land.f); } pencil(q, V, land, o); q.globalCompositeOperation = 'destination-out'; lay(q, V, o.walked, land.f); past(q, V, o.walked, land.f); g.drawImage(over, 0, 0, V.w, V.h); over.width = over.height = 1; }
  for (const [, draw] of standing(V, land, o)) draw(g); if (s) { const [x, y] = V.at(...o.rose), r = o.roseSize; g.beginPath(); g.arc(x, y, r * 1.18, 0, 7); g.fillStyle = '#eef5f2'; g.globalAlpha = 0.94; g.fill(); g.globalAlpha = 1; rose(g, x, y, r, V.a, false, true); } tooth(g, V.w, V.h); return c;
}

/** The corner chart's own copy: straight down from above, because it turns under the player, and bolder, because it is read at the size of a coin. */
export function coinSheet(V, land, o = {}) {
  const c = make(V.w, V.h), g = c.getContext('2d'), u = V.k / 2.6, s = o.storey ?? 1; g.fillStyle = tone(s, o.glow).dim; g.fillRect(0, 0, V.w, V.h); lay(g, V, washes(land, 0, o), land.f);
  if (s === 1) { for (const q of land.tufts) round(g, V, q.x, q.z, 0.5, o.glow ? '#4f8f3c' : '#4f8580', 0); for (const q of land.kelp) round(g, V, q.x, q.z, 0.95, o.glow ? '#5f9f4a' : '#4f7f78', u); for (const q of land.coral) round(g, V, q.x, q.z, 0.8, CORALS(o.glow)[q.i % 5], u); } SHEETS[s](g, V, land, o, 1.6 * u); return c;
}
