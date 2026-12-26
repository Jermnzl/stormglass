// Tapersea on paper: a town plan seen a little from the south, the way a proud city has itself drawn, and round it the fen, at whichever height the water stands today. What the other height would show is only dotted in.
// Surveyed from the plan (world.layout) and the field the ground was built from (world.field); drawn with the pens of the isle's chart (chart-ink.js). Land and lines turn with the chart, walls always stand up the page.
import { clamp, lerp, smooth, vnoise } from '../world/util.js';
import { BRASS, DARK, FOAM, INK, PAPER, PENCIL, RED, SEA, STONE, WIND, grow, lay, make, nib, onPage, press, rgb, rose, tooth, trace } from './chart-ink.js';
import { contour, ease, round } from './chart-land.js';
import { SHIP } from './chart-sands-ink.js';
import { CANDLE as CANDLEPIC, CHAPEL as CHAPELPIC, DRAIN as DRAINPIC, DRIP, LINE, SHADE, SLUICE, WARM, WATERGATE, WAX, WAXCLOCK, WILLOW } from './chart-tapersea-pics.js';

const QUAY = '#e9ddc4', LANE = '#f6ecd4', BRICKS = ['#8a3f45', '#a2574a', '#6d4a52', '#7b5a4c', '#94504a'], SLATES = ['#46556d', '#54506a', '#3f5464', '#4d5b74'], GREY = '#a7adb2', REED = '#6f8f58', MUD = '#d6cfa8', PLANK = '#c2a57d';

/* ---------------------------------------------------------------- the survey */
const spread = (B, i, s) => [B.minX + (((i + 1) * 0.7548776662 + s * 0.317) % 1) * (B.maxX - B.minX), B.minZ + (((i + 1) * 0.5698402910 + s * 0.731) % 1) * (B.maxZ - B.minZ)], known = new WeakMap();
export function survey(world) {
  const had = known.get(world); if (had) return had;
  const L = world.layout, B = L.BOUNDS, f = world.field?.h ? world.field : L.buildField(), { W, H, x0, z0, cell } = f, n = W * H, D = L.DYKE.z, cx = (i) => x0 + (i % W) * cell, cz = (i) => z0 + Math.floor(i / W) * cell;
  const at = (a, x, z) => { const u = clamp((x - x0) / cell, 0, W - 1.001), v = clamp((z - z0) / cell, 0, H - 1.001), i = u | 0, j = v | 0, k = j * W + i, s = u - i, t = v - j; return (a[k] * (1 - s) + a[k + 1] * s) * (1 - t) + (a[k + W] * (1 - s) + a[k + W + 1] * s) * t; };
  const h = (x, z) => at(f.h, x, z), node = (x, z) => clamp(Math.round((z - z0) / cell), 0, H - 1) * W + clamp(Math.round((x - x0) / cell), 0, W - 1);
  const levels = [L.WATER.low, L.WATER.high], tidy = (list) => list.filter((c) => c.p.length > 7).map((c) => round(ease(c, 2)));
  // the fen's two shores: where the ground comes out of the water when it is low, and when it is high. South of the dyke the sea does not move, and there the city's own quays are the shore
  const fen = levels.map((y) => { const a = new Float32Array(n); for (let k = 0; k < n; k++) a[k] = cz(k) < D - 0.5 ? f.h[k] - y : 1; return tidy(contour(a, 0, f)).filter((c) => c.p.some(([x, z]) => x > B.minX && x < B.maxX && z > B.minZ)); });
  const wax = new Float32Array(n); for (let k = 0; k < n; k++) wax[k] = f.wax[k] > 20 && Math.hypot(cx(k) - L.CANDLE.x, cz(k) - L.CANDLE.z) < 34 ? f.h[k] : -3; const mound = [0, 7, 14, 21].map((y) => tidy(contour(wax, y, f)));
  const reeds = [], sedge = [], swell = [], depths = [], keep = (x, z) => (L.KEEP || []).some(([a, b, r]) => (a - x) ** 2 + (b - z) ** 2 < r * r);
  const wide = { minX: B.minX - 22, maxX: B.maxX + 22, minZ: B.minZ - 18, maxZ: D };
  for (let i = 0; i < 6000; i++) { const [x, z] = spread(wide, i, 1), k = node(x, z); if (z < D - 3 && (f.reed?.[k] ?? 0) > 0.42) reeds.push({ x, z, s: i % 3 }); }
  for (let i = 0; i < 3200; i++) { const [x, z] = spread(wide, i, 3), k = node(x, z); if (z < D - 3 && f.h[k] > levels[0] && !keep(x, z)) sedge.push({ x, z, s: i % 3, y: f.h[k] }); }
  const sea = { minX: B.minX - 60, maxX: B.maxX + 60, minZ: D + 4, maxZ: B.maxZ + 70 }, room = (x, z) => { let d = L.offCity(x, z); d = Math.min(d, Math.hypot(x - L.CANDLE.x, z - L.CANDLE.z) - 27, z - D - 3); return d; };
  for (let i = 0; i < 700; i++) { const [x, z] = spread(sea, i, 2); if (room(x, z) > 7) swell.push({ x, z, s: i % 3 }); }
  for (let i = 0; i < 260; i++) { const [x, z] = spread(sea, i, 5), d = room(x, z); if (d > 9) depths.push({ x, z, n: Math.round(3 + Math.min(24, d * 0.45) + (i % 5)), room: d }); }
  const zones = L.ZONES, deep = (x, z) => (z < D ? L.offDeep(x, z) < -1 : room(x, z) > 1);
  const land = { f, at, h, levels, fen, mound, reeds, sedge, swell, depths, washes: {}, B, layout: L, area: (x, z) => zones.find((q) => q.contains(x, z))?.id, inCave: () => false, cave: [], wet: deep };
  known.set(world, land); return land;
}

/* ---------------------------------------------------------------- washes: thin colour laid under the ink */
export function washes(land, a, state) {
  const high = +!!(state?.high ?? land.now?.high), key = Math.round(a * 100) + (high ? 'h' : 'l'); if (land.washes[key]) return land.washes[key];
  const { f, at, layout: L, levels } = land, { W, H } = f, y = levels[high], c0 = make(W, H), g = c0.getContext('2d'), im = g.createImageData(W, H), D = L.DYKE.z, cs = Math.cos(a), sn = Math.sin(a), lx = -0.6 * cs - 0.8 * sn, lz = 0.6 * sn - 0.8 * cs;
  const C = { open: rgb('#e4f3ef'), s1: rgb('#cdebe5'), s2: rgb('#a6dcd6'), s3: rgb('#83cbc6'), fen1: rgb('#bfe0d2'), fen2: rgb('#8fcdc4'), fen3: rgb('#6fb9b8'), mud: rgb(MUD), mud2: rgb('#c4c096'), grass: rgb('#bccf97'), grass2: rgb('#d3dcb0'), wax: rgb(WAX), dusk: rgb('#8d7f8f'), sun: rgb('#fffbe6'), stone: rgb('#cfc8b8') }, mix = (o, p, t) => { for (let q = 0; q < 3; q++) o[q] += (p[q] - o[q]) * t; };
  for (let i = 0; i < W * H; i++) {
    const x = f.x0 + (i % W) * f.cell, z = f.z0 + Math.floor(i / W) * f.cell, n1 = vnoise(x * 0.043 + z * 0.021, z * 0.043 - x * 0.021 + 9), n2 = vnoise(x * 0.15 + z * 0.1 + 5, z * 0.15 - x * 0.1), c = [...C.open], h = f.h[i];
    if (z > D) {
      const d = Math.max(0, f.shore[i]) + (n1 - 0.5) * 7 + (n2 - 0.5) * 1.5; mix(c, C.s1, 1 - smooth(13, 25, d)); mix(c, C.s2, 1 - smooth(5, 14, d)); mix(c, C.s3, 1 - smooth(1, 6, d));
      if (f.wax[i] > 30 && h > -0.6) { const e = 1.5, fall = ((at(f.h, x + e, z) - at(f.h, x - e, z)) * lx + (at(f.h, x, z + e) - at(f.h, x, z - e)) * lz) / (2 * e); mix(c, C.wax, smooth(-0.6, 0.6, h)); mix(c, C.dusk, clamp(fall * 0.3, 0, 0.32) * smooth(0, 1, h)); mix(c, C.sun, clamp(-fall * 0.3, 0, 0.4) * smooth(0, 1, h)); } else if (f.stone[i] > 60) mix(c, C.stone, f.stone[i] / 255);
    } else {
      const d = h - y; if (d < 0) { mix(c, C.fen1, 0.9); mix(c, C.fen2, smooth(0.25, 1.5, -d + (n2 - 0.5) * 0.5)); mix(c, C.fen3, smooth(1.4, 3.2, -d) * 0.9); }
      else { mix(c, C.mud, 1); mix(c, C.mud2, smooth(0.45, 0.6, n1 * 0.6 + n2 * 0.4)); mix(c, C.grass, smooth(0.35, 0.7, (f.reed?.[i] || 0) + (n2 - 0.5) * 0.3) * 0.75); mix(c, C.grass, smooth(1.3, 2, h)); mix(c, C.grass2, smooth(1.6, 2.2, h) * smooth(0.45, 0.6, n1) * 0.7); mix(c, C.mud2, (1 - smooth(0, 0.35, d)) * 0.8); }
      const out = Math.max(land.B.minX - x, x - land.B.maxX, land.B.minZ - z, 0) + (n2 - 0.5) * 9; mix(c, C.open, smooth(5, 26, out)); }
    mix(c, C.open, 1 - smooth(1, 24, Math.min(x - f.x0, f.x0 + W * f.cell - x, z - f.z0, f.z0 + H * f.cell - z) + (n2 - 0.5) * 6));                       // the survey stops somewhere; the paper does not show where
    const v = 1 - (n1 * 0.6 + n2 * 0.4 - 0.5) * 0.06; im.data.set([c[0] * v, c[1] * v, c[2] * v, 255], i * 4);
  }
  g.putImageData(im, 0, 0); return (land.washes[key] = { all: c0 });
}

/* ---------------------------------------------------------------- the pieces */
const pts = (V, p) => p.map(([x, z]) => V.at(x, z)), stroke = (g, list, closed) => { g.beginPath(); for (const p of list) trace(g, p, closed); g.stroke(); };
const UP = 0.36;                                                                         // how much of a wall's height you see: metres up the page to each metre of it
/** A box on the page: the four corners of something square on the plan, however the chart is turned. */
const boxOf = (V, x, z, w, d) => { const a = V.at(x - w / 2, z - d / 2), b = V.at(x + w / 2, z + d / 2); return [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1])]; };
/** Something with walls: the front of it, then its roof on top. ridge: 'x' or 'z' for a gable, nothing for a flat one. */
function block(g, V, b, { wall, roof, lit = true, base = 0 }) {
  const { k } = V, up = b.y * UP * k, lo = base * UP * k, [x0, y0, x1, y1] = boxOf(V, b.x, b.z, b.w, b.d), w = x1 - x0, t = clamp(k * 0.55, 0.8, 1.5), line = () => { g.strokeStyle = INK; g.lineWidth = t; g.stroke(); }; g.lineJoin = 'round';
  g.beginPath(); g.rect(x0, y1 - up, w, up - lo); g.fillStyle = wall; g.fill(); g.beginPath(); g.rect(x0 + w * 0.62, y1 - up, w * 0.38, up - lo); g.fillStyle = SHADE; g.fill();
  { // windows, by the storey
    const n = Math.max(1, Math.round((b.y - base) / 3.4)), m = Math.max(2, Math.round((w / k) / 2.6)), s = clamp(k * 0.8, 1.2, 5); g.fillStyle = lit ? WARM : '#2f3a50'; g.beginPath(); for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) if ((i * 3 + j * 5 + Math.round(b.x)) % 7) g.rect(x0 + ((j + 0.5) / m) * w - s / 2, y1 - lo - ((i + 0.62) / n) * (up - lo) - s * 0.6, s, s * 1.2); if (up - lo > n * s * 1.5) g.fill(); }
  g.beginPath(); g.rect(x0, y1 - up, w, up - lo); line();
  g.beginPath(); g.rect(x0 - k * 0.3, y0 - up - k * 0.2, w + k * 0.6, y1 - y0 + k * 0.4); g.fillStyle = roof; g.fill(); line(); const X0 = x0 - k * 0.3, X1 = x1 + k * 0.3, Y0 = y0 - up - k * 0.2, Y1 = y1 - up + k * 0.2;
  if (b.roof) { const lies = (b.ridge === 'x') === (Math.abs(V.c) > 0.5), mx = (X0 + X1) / 2, my = Y0 + (Y1 - Y0) * 0.42; g.beginPath(); if (lies) g.rect(X0, my, X1 - X0, Y1 - my); else g.rect(mx, Y0, X1 - mx, Y1 - Y0); g.fillStyle = SHADE; g.fill(); g.beginPath(); if (lies) { g.moveTo(X0, my); g.lineTo(X1, my); } else { g.moveTo(mx, Y0); g.lineTo(mx, Y1); } line();
    if (k > 1.9) { g.beginPath(); const q = Math.max(2.6, k * 0.8); if (lies) for (let y = my + q; y < Y1 - 1; y += q) { g.moveTo(X0 + 1, y); g.lineTo(X1 - 1, y); } else for (let x = mx + q; x < X1 - 1; x += q) { g.moveTo(x, Y0 + 1); g.lineTo(x, Y1 - 1); } g.strokeStyle = LINE; g.lineWidth = 0.6; g.stroke(); } }
  else { const e = clamp(k * 0.55, 1.3, 5); g.beginPath(); g.rect(X0 + e, Y0 + e, X1 - X0 - 2 * e, Y1 - Y0 - 2 * e); g.fillStyle = '#ffffff1f'; g.fill(); g.strokeStyle = LINE; g.lineWidth = 0.7; g.stroke(); }
  return [(X0 + X1) / 2, (Y0 + Y1) / 2, X0, Y0, X1, Y1];
}
/** Every chimney smokes a little, day and night. */
function chimney(g, x, y, s) { g.beginPath(); g.rect(x - s * 0.42, y - s * 1.5, s * 0.84, s * 1.6); g.fillStyle = '#6a5a5e'; g.fill(); g.strokeStyle = INK; g.lineWidth = clamp(s * 0.3, 0.7, 1.2); g.stroke(); }

/** The city's own list of things that stand up, from the back of the page to the front. */
function standing(V, land, o) {
  const L = land.layout, { k } = V, list = [], foot = (x, z, w = 0, d = 0) => boxOf(V, x, z, w, d)[3], put = (x, z, w, d, draw, far) => { const ok = o.ok(x, z); if (ok || far) list.push([foot(x, z, w, d), (g) => draw(g, !ok), V.at(x, z)]); }, asleep = o.told;
  for (const [i, p] of L.PLOTS.entries()) put(p.x, p.z, p.w, p.d, (g) => {
    const inn = p.id === 'inn', [X, , x0, y0, x1] = block(g, V, { ...p, y: p.eave }, { wall: inn ? '#b4604c' : BRICKS[(i * 7) % 5], roof: inn ? '#3d4a68' : SLATES[(i * 5) % 4], lit: !asleep }); if (k > 1.1 && !inn) chimney(g, i % 2 ? x0 + k : x1 - k, y0 + k * 1.2, k * 0.85); if (inn) { const s = clamp(k * 1.5, 3, 9), y = foot(p.x, p.z, p.w, p.d) - s * 0.9; g.beginPath(); g.ellipse(X, y, s, s * 0.55, 0, 0, 7); g.fillStyle = '#f8f2e6'; g.fill(); g.strokeStyle = INK; g.lineWidth = 1; g.stroke(); g.beginPath(); g.arc(X, y, s * 0.32, 0, 7); g.fillStyle = asleep ? '#24304a' : '#2aa79a'; g.fill(); } });
  { const E = L.EXCHANGE, T = E.tower; put(E.x, E.z, E.w, E.d, (g) => { block(g, V, { x: E.x, z: E.z, w: E.w, d: E.d, y: E.terrace }, { wall: '#6d4a52', roof: '#4a4f66', lit: !asleep }); const [X, Y] = block(g, V, { x: T.x, z: T.z, w: T.w, d: T.d, y: T.y }, { wall: '#7d5560', roof: '#3d4a60', lit: !asleep, base: E.terrace }), s = clamp(k * 1.25, 1.500, 5); press(g, [['M0 0V-8M-3.600-6.600H3.600M-2.400-4.400H2.400', null, 1.3, DARK], ['M0-8 3-7.400 0-6.400Z', BRASS, 0.5]], X, Y, s); }); }
  { const O = L.OFFICE; put(O.x, O.z, O.w, O.d, (g) => { const [X, Y, x0, y0, x1, y1] = block(g, V, { ...O, y: O.top }, { wall: GREY, roof: '#5a6478', lit: !asleep }), s = clamp(k * 0.75, 1.1, 3.2), nx = 5, nz = 8, turned = Math.abs(V.c) < 0.5; for (let i = 0; i < nz; i++) for (let j = 0; j < nx; j++) { const u = (j + 0.5) / nx, v = (i + 0.5) / nz, a = turned ? v : u, b = turned ? u : v; chimney(g, lerp(x0, x1, a), lerp(y0, y1, b) + s * 0.8, s); }
    const r = clamp(k * 3, 5, 15); g.beginPath(); g.rect(X - r, Y - r * 0.75, r * 2, r * 1.5); g.fillStyle = '#eef0e6'; g.fill(); g.strokeStyle = INK; g.lineWidth = 1; g.stroke(); press(g, [['M-3.300 2.800V-.6M0 2.800V-1.400M3.300 2.800V-.6', null, 2.2, '#7a5a4a'], ['M-3.300-1.200C-4.400-2.600-3.600-3.400-3.300-4.300-2.900-3.400-2.200-2.600-3.300-1.200ZM0-2C-1.100-3.400-.3-4.200 0-5.100.4-4.200 1.100-3.400 0-2ZM3.300-1.200C2.200-2.600 3-3.400 3.300-4.300 3.700-3.400 4.400-2.600 3.300-1.200Z', RED, 0]], X, Y + r * 0.12, r / 6.6); }); }   // the stamp of the Office, painted on its own roof
  { const W = L.NORTHWALL, G = L.GATEHOUSE, E = L.EASTGATE, zc = (W.z0 + W.z1) / 2; for (const [a, b] of [[W.x0, G.x - G.w / 2], [G.x + G.w / 2, W.x1]]) for (let x = a, n = Math.max(1, Math.round((b - a) / 9)), i = 0; i < n; i++) { const w = (b - a) / n, m = x + (i + 0.5) * w; put(m, zc, w, W.z1 - W.z0, (g) => block(g, V, { x: m, z: zc, w: w + 0.2, d: W.z1 - W.z0, y: W.y * 0.7 }, { wall: '#9a948c', roof: '#c8c2b4', lit: false })); }
    put(G.x, G.z, G.w, G.d, (g) => press(g, WATERGATE(o.fen), ...V.at(G.x, G.z + (V.s ? 0 : 3)), grow(k, 1.2, 0.9)), true); put(E.x, E.z, E.w, E.d, (g) => press(g, WATERGATE(o.open), ...V.at(E.x, E.z + (V.s ? 0 : 3)), grow(k, 1, 0.9)), true); }
  const pic = (x, z, parts, unit, more) => put(x, z, 0, 0, (g, soft) => press(g, parts, ...V.at(x, z), unit, { ...more, soft }), more?.far), Q = L.SQUARE.clock;
  pic(Q.x, Q.z + 1, WAXCLOCK, grow(k, 1.05)); pic(L.ANNE.x, L.ANNE.z + 1, SHIP, grow(k, 1.35, 0.86), { far: true }); pic(L.CHAPEL.x, L.CHAPEL.z + 5, CHAPELPIC(o.high), grow(k, 1.35)); pic(L.DRAIN.x, L.DRAIN.z + 5, DRAINPIC, grow(k, 1.3, 0.9), { far: true });
  for (const w of L.WHEELS) pic(w.x, w.z + 0.6, SLUICE(o.high), grow(k, 1.15)); for (const [x, z, s] of L.WILLOWS) pic(x, z, WILLOW, grow(k, 1.05) * s); if (o.wind && k > 1.6) for (const u of o.wind) pic(u.x, u.z, WIND, grow(k, 1.05));
  put(L.CANDLE.core.x, L.CANDLE.core.z, 0, 0, (g, soft) => press(g, CANDLEPIC(o.lit && !soft, o.told), ...V.at(L.CANDLE.core.x, L.CANDLE.core.z + 2), grow(k, 1.2, 0.9), { soft }), true);
  return list.sort((a, b) => a[0] - b[0]);
}
/** The ropes over the roofs. They are drawn where they hang, a little up the page, like everything else that is high. */
function wires(g, V, o) {
  const list = (o.wires || []).filter((q) => o.ok(q.a[0], q.a[2]) && o.ok(q.b[0], q.b[2])); if (!list.length) return; const { k } = V, at = (p) => { const [X, Y] = V.at(p[0], p[2]); return [X, Y - (p[1] - 2.4) * UP * k]; }; g.lineCap = 'round'; for (const [c, w] of [['#f3f0e2', clamp(k * 0.9, 2.2, 3.6)], ['#1c2636', clamp(k * 0.42, 1, 1.700)]]) { g.beginPath(); for (const q of list) { const a = at(q.a), b = at(q.b); g.moveTo(...a); g.quadraticCurveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + (q.sag * 1.3 + 0.8) * UP * k * 2, ...b); } g.strokeStyle = c; g.globalAlpha = c === '#1c2636' ? 1 : 0.55; g.lineWidth = w; g.stroke(); g.globalAlpha = 1; }
  const r = clamp(k * 0.75, 1.500, 3.4); for (const q of list) for (const [p, both] of [[q.a, true], [q.b, q.both]]) { const [X, Y] = at(p); g.beginPath(); g.arc(X, Y, r, 0, 7); g.fillStyle = both ? BRASS : '#f3f0e2'; g.fill(); g.strokeStyle = INK; g.lineWidth = 1; g.stroke(); }     // brass: the end you hook on at
}
const quads = (V, x0, z0, x1, z1, w) => { const l = Math.hypot(x1 - x0, z1 - z0) || 1, nx = (-(z1 - z0) / l) * w / 2, nz = ((x1 - x0) / l) * w / 2; return [V.at(x0 + nx, z0 + nz), V.at(x1 + nx, z1 + nz), V.at(x1 - nx, z1 - nz), V.at(x0 - nx, z0 - nz)]; };
/** Planks from one point to the next, drawn board by board. */
export function planks(g, V, a, b, w, c = PLANK, least = 2.6) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), wide = Math.max(w, least / V.k), n = Math.max(2, Math.round((l * V.k) / 3.2)), q = quads(V, a[0], a[1], b[0], b[1], wide); g.lineJoin = 'round'; g.beginPath(); trace(g, q, true); g.fillStyle = c; g.fill(); g.strokeStyle = INK; g.lineWidth = 0.95; g.stroke();
  g.beginPath(); for (let i = 1; i < n; i++) { const t = i / n; g.moveTo(lerp(q[0][0], q[1][0], t), lerp(q[0][1], q[1][1], t)); g.lineTo(lerp(q[3][0], q[2][0], t), lerp(q[3][1], q[2][1], t)); } g.lineWidth = 0.55; g.globalAlpha = 0.6; g.stroke(); g.globalAlpha = 1;
}
/** Barges, wherever this water has put them. */
function barges(g, V, L, high, bold = 1) {
  for (const b of L.BARGES) { const [x, z, ry] = high ? b.high : b.low, cs = Math.cos(ry), sn = Math.sin(ry), at = (u, v) => V.at(x + u * cs + v * sn, z - u * sn + v * cs), w = b.w / 2, d = b.d / 2, raft = b.kind === 'raft'; g.beginPath(); trace(g, raft ? [at(-w, -d), at(w, -d), at(w, d), at(-w, d)] : [at(-w, 0), at(-w * 0.7, -d), at(w * 0.7, -d), at(w, 0), at(w * 0.7, d), at(-w * 0.7, d)], true); g.fillStyle = raft ? PLANK : b.kind === 'punt' ? '#7d6a50' : b.kind === 'peatboat' ? '#5f6f4a' : '#8a4a3a'; g.fill(); g.strokeStyle = INK; g.lineWidth = 1.05 * bold; g.stroke(); if (!raft) { g.beginPath(); trace(g, [at(-w * 0.55, -d * 0.45), at(w * 0.55, -d * 0.45), at(w * 0.55, d * 0.45), at(-w * 0.55, d * 0.45)], true); g.fillStyle = '#d9c49a'; g.fill(); g.lineWidth = 0.6 * bold; g.stroke(); } }
}
/** Marks too many to press one by one, so each kind goes down in a single stroke. */
function growth(g, V, land, o) {
  const { k } = V, lean = (k / 1.9) ** 1.6, t = clamp(grow(k, 1), 0.85, 2.2), y = land.levels[+o.high], page = (q) => { const p = V.at(q.x, q.z); return onPage(V, p, 8) && o.ok(q.x, q.z) ? p : null; }; g.lineCap = g.lineJoin = 'round';
  // sedge: the little three-stroke mark every chart has for a marsh, dry ground only
  g.beginPath(); for (const q of land.sedge.slice(0, Math.min(land.sedge.length, Math.round(420 * lean)))) { if (q.y < y + 0.12) continue; const p = page(q); if (!p) continue; const r = 2 * t; g.moveTo(p[0] - r * 1.5, p[1] + 0.5); g.lineTo(p[0] + r * 1.5, p[1] + 0.5); g.moveTo(p[0], p[1]); g.lineTo(p[0], p[1] - r); g.moveTo(p[0] - r * 0.7, p[1]); g.lineTo(p[0] - r * 1.1, p[1] - r * 0.75); g.moveTo(p[0] + r * 0.7, p[1]); g.lineTo(p[0] + r * 1.1, p[1] - r * 0.75); } g.strokeStyle = '#7d8a5a'; g.lineWidth = 0.85 * Math.sqrt(t); g.globalAlpha = 0.85; g.stroke(); g.globalAlpha = 1;
  const stems = land.reeds.slice(0, Math.min(land.reeds.length, Math.round(900 * lean))).map((q) => [page(q), q.s]).filter((q) => q[0]).sort((a, b) => a[0][1] - b[0][1]);
  for (const [c, a, b, w] of [['#5f7f50', 0, 5, 1], ['#93a96b', 0, 3.4, 1], ['#7a4f3a', 4.4, 6.4, 1.6]]) { g.beginPath(); for (const [p, s] of stems) { const e = (0.5 + s * 0.55) * (c === '#93a96b' ? -1.4 : 1); if (c === '#7a4f3a' && s === 1) continue; g.moveTo(p[0] + e * t * (a / 6.4), p[1] - a * t); g.lineTo(p[0] + e * t * (b / 5), p[1] - b * t); } g.strokeStyle = c; g.lineWidth = w * Math.sqrt(t); g.stroke(); }
}
function openWater(g, V, land, o) {
  const lean = (V.k / 1.9) ** 2, [rx, ry] = V.at(...o.rose); g.lineCap = 'round'; g.beginPath(); for (let i = 0; i < 32; i++) { const a = (i * Math.PI) / 16 + V.a; g.moveTo(rx, ry); g.lineTo(rx + Math.cos(a) * 4000, ry + Math.sin(a) * 4000); } g.strokeStyle = SEA; g.lineWidth = 0.7; g.globalAlpha = 0.13; g.stroke();
  const t = clamp(grow(V.k, 1), 0.9, 1.7); g.beginPath(); for (const q of land.swell.slice(0, Math.min(land.swell.length, 300 * lean))) { const [x, y] = V.at(q.x, q.z); if (!onPage(V, [x, y])) continue; for (const u of q.s ? [0] : [0, 1]) { const a = x + u * 9 * t, b = y + u * 3 * t; g.moveTo(a - 5 * t, b); g.quadraticCurveTo(a - 2.6 * t, b - 3 * t, a, b); g.quadraticCurveTo(a + 2.2 * t, b - 2.6 * t, a + 4.6 * t, b - 0.3 * t); } } g.strokeStyle = '#2f8e96'; g.lineWidth = 1; g.globalAlpha = 0.5; g.stroke(); g.globalAlpha = 1;
}
/** The stone the city stands on: quays with clean edges, their steps in shadow, and the streets people really use. */
function quays(g, V, land, bold = 1) {
  const L = land.layout, { k } = V; g.lineJoin = 'round';
  g.beginPath(); for (const b of L.BLOCKS) trace(g, b.pts.map(([x, z]) => { const [X, Y] = V.at(x, z); return [X, Y + clamp(k * 0.8, 1.500, 5)]; }), true); g.fillStyle = '#8f8a86'; g.fill(); g.strokeStyle = INK; g.lineWidth = 1.3 * bold; g.stroke();     // the face of the quay, seen over the water
  g.beginPath(); for (const b of L.BLOCKS) trace(g, pts(V, b.pts), true); g.fillStyle = QUAY; g.fill(); g.lineWidth = clamp(k * 0.8, 1.2, 2) * bold; g.stroke();
  g.save(); g.beginPath(); for (const b of L.BLOCKS) trace(g, pts(V, b.pts), true); g.clip(); g.lineCap = 'round'; for (const l of L.LANES) { g.beginPath(); trace(g, pts(V, l.pts)); g.strokeStyle = LANE; g.lineWidth = Math.max(3, l.hw * 2 * k); g.stroke(); } const S = L.SQUARE, [X, Y] = V.at(S.x, S.z); g.beginPath(); g.arc(X, Y, S.r * k, 0, 7); g.fillStyle = LANE; g.fill();
  if (bold === 1) { g.strokeStyle = '#b9a987'; g.lineWidth = 0.8; for (const r of [S.r, S.r * 0.72, S.r * 0.44]) { g.beginPath(); g.arc(X, Y, r * k, 0, 7); g.globalAlpha = 0.7; g.stroke(); } g.beginPath(); for (let i = 0; i < 24; i++) { const a = (i / 24) * 6.283, r = i % 2 ? 0.72 : 0.44; g.moveTo(X + Math.cos(a) * S.r * k * r, Y + Math.sin(a) * S.r * k * r); g.lineTo(X + Math.cos(a) * S.r * k, Y + Math.sin(a) * S.r * k); } g.stroke(); g.globalAlpha = 1; } g.restore();
}
function bridges(g, V, L) {
  for (const b of L.BRIDGES) planks(g, V, b.a, b.b, b.w, '#d9cdb4', 3.4); { const D = L.LANDING, S = D.stair; planks(g, V, [D.x, D.z - D.d / 2], [D.x, D.z + D.d / 2], D.w); planks(g, V, [S.x, S.z0], [S.x, S.z1], S.w, '#d9cdb4'); }
}
/** The way out to the Candle: whole once its gate is open, only pegged out before. */
function causeway(g, V, L, open) {
  const C = L.CAUSEWAY, p = pts(V, C.pts); g.lineCap = 'butt'; g.lineJoin = 'round'; const w = Math.max(4, C.hw * 2 * V.k); if (open) { for (const [c, q] of [[INK, w + 2.2], [QUAY, w]]) { g.beginPath(); trace(g, p); g.strokeStyle = c; g.lineWidth = q; g.stroke(); } } else { g.beginPath(); trace(g, p); g.strokeStyle = PENCIL; g.lineWidth = w; g.setLineDash([2, 3]); g.globalAlpha = 0.5; g.stroke(); g.setLineDash([]); g.globalAlpha = 1; }
}
/** The dyke that holds the fen off the sea: a broken-toothed line of short strokes on both sides. */
function dyke(g, V, L) {
  const D = L.DYKE, W = L.NORTHWALL, B = L.BOUNDS, step = Math.max(1.6, 3.4 / V.k); g.lineCap = 'round'; for (const [a, b] of [[B.minX - 60, W.x0], [W.x1, B.maxX + 60]]) { g.beginPath(); for (let x = a; x < b; x += step) for (const s of [-1, 1]) { const r = D.hw + 0.6 + vnoise(x, s) * 1.4; g.moveTo(...V.at(x, D.z + s * 0.7)); g.lineTo(...V.at(x + s * 0.3, D.z + s * r)); } g.strokeStyle = '#7d7466'; g.lineWidth = 0.8; g.stroke(); g.beginPath(); g.moveTo(...V.at(a, D.z)); g.lineTo(...V.at(b, D.z)); g.strokeStyle = INK; g.lineWidth = 1.6; g.stroke(); }
}
/** The mountain of wax from above: what has run down it, the stair going round, and the floor where Keepers fight. */
function candle(g, V, land) {
  const L = land.layout, C = L.CANDLE, A = L.ARENA, { k } = V; g.lineJoin = g.lineCap = 'round'; g.strokeStyle = '#b9a274'; g.lineWidth = 0.9; for (const m of land.mound.slice(1)) stroke(g, m.map((c) => pts(V, c.p)), true);
  g.beginPath(); for (let i = 0; i < 40; i++) { const a = i * 0.157 + 0.1, r = C.r * (0.62 + vnoise(i * 3, 2) * 0.3), q = r + 2 + vnoise(i * 5, 7) * 4; g.moveTo(...V.at(C.x + Math.cos(a) * r, C.z + Math.sin(a) * r)); g.lineTo(...V.at(C.x + Math.cos(a) * q, C.z + Math.sin(a) * q)); } g.strokeStyle = '#a58f63'; g.lineWidth = 0.8; g.stroke();
  const way = Array.from({ length: 49 }, (_, i) => L.candleStair(i / 48)), w = Math.max(2.8, C.stair.hw * 1.6 * k); for (const [c, q] of [[INK, w + 1.8], ['#fff6df', w]]) { g.beginPath(); trace(g, way.map((p) => V.at(p[0], p[1]))); g.strokeStyle = c; g.lineWidth = q; g.stroke(); }
  if (k > 1.2) { g.beginPath(); for (let i = 1; i < 48; i++) { const [x, z, , a] = way[i], e = C.stair.hw * 0.7; g.moveTo(...V.at(x - Math.cos(a) * e, z - Math.sin(a) * e)); g.lineTo(...V.at(x + Math.cos(a) * e, z + Math.sin(a) * e)); } g.strokeStyle = INK; g.lineWidth = 0.6; g.globalAlpha = 0.7; g.stroke(); g.globalAlpha = 1; }
  const [X, Y] = V.at(A.x, A.z), R = A.r * k; g.beginPath(); g.arc(X, Y, R, 0, 7); g.fillStyle = '#fbf1d8'; g.fill(); g.strokeStyle = INK; g.lineWidth = 1.3; g.stroke(); for (const [r, c] of [[0.72, '#d8a03c'], [0.5, '#f8f2e6'], [0.28, '#8f6cc6']]) { g.beginPath(); g.arc(X, Y, R * r, 0, 7); g.fillStyle = c; g.fill(); g.lineWidth = 0.8; g.stroke(); }     // three rings: gold, white, violet
  g.fillStyle = INK; for (const c of land.mound[0]) nib(g, pts(V, c.p), c.closed, (nx, ny, i) => 0.7 + 0.6 * Math.max(0, nx * 0.6 + ny * 0.8) + 0.25 * vnoise(i * 0.2, 3));
}
function shores(g, V, land, high) {
  const { k } = V, now = land.fen[+high], other = land.fen[+!high]; g.lineJoin = g.lineCap = 'round';
  g.strokeStyle = '#3c8089'; g.lineWidth = 1; g.setLineDash([0.5, 4]); g.globalAlpha = 0.75; stroke(g, other.map((c) => pts(V, c.p))); g.setLineDash([]);
  g.globalAlpha = 0.5; g.strokeStyle = '#1f7f88'; g.lineWidth = 0.9; g.setLineDash([16, 5, 30, 6]); stroke(g, now.filter((c) => c.p.length > 30).map((c) => { const p = pts(V, c.p); return p.map((q, i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [q[0] + ((b[1] - a[1]) / l) * -3.4, q[1] + ((b[0] - a[0]) / l) * 3.4]; }); })); g.setLineDash([]); g.globalAlpha = 1;
  g.fillStyle = INK; for (const c of now) { const p = pts(V, c.p); if (p.some((q) => onPage(V, q, 60))) nib(g, p, c.closed, (nx, ny, i) => (0.5 + 0.45 * Math.max(0, nx * 0.6 + ny * 0.8) + 0.2 * vnoise(i * 0.17, 1)) * clamp(k / 1.6, 0.9, 1.5)); }
}

/* ---------------------------------------------------------------- the whole chart */
function ground(g, V, land, o) {
  const L = land.layout; g.fillStyle = '#e4f3ef'; g.fillRect(0, 0, V.w, V.h); lay(g, V, washes(land, V.a, o).all, land.f); openWater(g, V, land, o); g.lineJoin = g.lineCap = 'round';
  g.strokeStyle = '#1f7f88'; for (const [d, al, dash] of [[4, 0.55], [9, 0.36, [26, 4, 60, 5]], [16, 0.22, [18, 7, 34, 9]]]) { g.globalAlpha = al; g.lineWidth = 1; g.setLineDash(dash || []); for (const b of [L.BLOCKS]) stroke(g, b.map((q) => pts(V, swollen(q.pts, d / V.k))), true); g.setLineDash([]); } g.globalAlpha = 1;
  shores(g, V, land, o.high); dyke(g, V, L); growth(g, V, land, o); for (const b of L.BOARDWALKS) for (let i = 1; i < b.pts.length; i++) planks(g, V, b.pts[i - 1], b.pts[i], b.w); barges(g, V, L, o.high); causeway(g, V, L, o.open); candle(g, V, land); quays(g, V, land); bridges(g, V, L);
  if (V.k > 2.4) { g.beginPath(); for (const [x, z] of L.CROWD || []) { const [X, Y] = V.at(x, z); if (o.ok(x, z)) { g.moveTo(X + 1.3, Y); g.arc(X, Y, 1.3, 0, 7); } } g.fillStyle = '#5b5560'; g.fill(); }
}
/** A shape grown outward by d metres, for the lines of still water round it. */
const swollen = (p, d) => { const n = p.length, area = p.reduce((s, a, i) => { const b = p[(i + 1) % n]; return s + a[0] * b[1] - b[0] * a[1]; }, 0), way = area > 0 ? 1 : -1; return p.map((q, i) => { const a = p[(i + n - 1) % n], b = p[(i + 1) % n], u = [q[0] - a[0], q[1] - a[1]], v = [b[0] - q[0], b[1] - q[1]], lu = Math.hypot(...u) || 1, lv = Math.hypot(...v) || 1; return [q[0] + (u[1] / lu + v[1] / lv) * d * 0.7 * way, q[1] - (u[0] / lu + v[0] / lv) * d * 0.7 * way]; }); };
/** Before you have walked it: the quays and nothing on them, the mound, and a fen that is only a word. */
function pencil(g, V, land) {
  const L = land.layout; g.strokeStyle = g.fillStyle = PENCIL; g.lineJoin = 'round'; g.lineWidth = 1; for (const [d, al] of [[0, 0.9], [2.2, 0.35]]) { g.globalAlpha = al; stroke(g, L.BLOCKS.map((b) => pts(V, swollen(b.pts, d / V.k))), true); } g.globalAlpha = 0.5; stroke(g, land.fen[1].map((c) => pts(V, c.p))); g.globalAlpha = 1;
  for (const c of land.mound[0]) { const p = pts(V, c.p); nib(g, p, c.closed, (nx, ny, i) => 0.6 + 0.4 * vnoise(i * 0.2, 4)); } g.setLineDash([5, 4]); for (const c of L.CHANNELS) { g.beginPath(); trace(g, pts(V, c.pts)); g.globalAlpha = 0.35; g.stroke(); } g.setLineDash([]); g.globalAlpha = 1;
}
/** Paper for everything that has not been walked, but not over the open sea. */
function blank(land) {
  if (land.blank) return land.blank; const { W, H, z0, cell, shore } = land.f, c = make(W, H), x = c.getContext('2d'), im = x.createImageData(W, H), [r, g, b] = rgb(PAPER), D = land.layout.DYKE.z;
  for (let i = 0; i < W * H; i++) im.data.set([r, g, b, 250 * (z0 + Math.floor(i / W) * cell < D ? 1 : 1 - smooth(4, 13, shore[i]))], i * 4); x.putImageData(im, 0, 0); return (land.blank = c);
}
/** Ink the part of the world V looks at onto a fresh canvas, dpr pixels to the page's own.
 *  o: { ok(x, z), walked, rose: [x, z], roseSize, high: is the water up, wires: [those that hang], fen, open: the two gates, lit, told, wind } */
export function chartSheet(V, dpr, land, o) {
  const c = make(V.w * dpr, V.h * dpr), g = c.getContext('2d'); g.scale(dpr, dpr); ground(g, V, land, o);
  if (o.walked) { const over = make(V.w * dpr, V.h * dpr), q = over.getContext('2d'); q.scale(dpr, dpr); lay(q, V, blank(land), land.f); pencil(q, V, land); q.globalCompositeOperation = 'destination-out'; lay(q, V, o.walked, land.f); g.drawImage(over, 0, 0, V.w, V.h); over.width = over.height = 1; }
  for (const [, draw, p] of standing(V, land, o)) if (onPage(V, p, 120)) draw(g); wires(g, V, o); rose(g, ...V.at(...o.rose), o.roseSize, V.a, false, true); tooth(g, V.w, V.h); return c;
}

/** The corner chart's own copy: straight down from above, because it turns under the player, and bolder, because it is read at the size of a coin. North up, k pixels to the metre. */
export function coinSheet(V, land, o = {}) {
  const c = make(V.w, V.h), g = c.getContext('2d'), L = land.layout, { k } = V, u = k / 2.6, box = (x, z, w, d, fill, line = 2) => { const [X0, Y0, X1, Y1] = boxOf(V, x, z, w, d); g.beginPath(); g.rect(X0, Y0, X1 - X0, Y1 - Y0); g.fillStyle = fill; g.fill(); g.strokeStyle = INK; g.lineWidth = line * u; g.stroke(); return [X0, Y0, X1, Y1]; }, dot = (x, z, r, fill, w = 1.8) => { const [X, Y] = V.at(x, z); g.beginPath(); g.arc(X, Y, r * k, 0, 7); g.fillStyle = fill; g.fill(); if (w) { g.strokeStyle = INK; g.lineWidth = w * u; g.stroke(); } };
  g.fillStyle = '#e4f3ef'; g.fillRect(0, 0, V.w, V.h); lay(g, V, washes(land, 0, o).all, land.f); g.lineJoin = g.lineCap = 'round'; const now = land.fen[+!!o.high]; g.strokeStyle = INK; g.lineWidth = 2.6 * u; stroke(g, now.map((q) => pts(V, q.p)));
  g.strokeStyle = REED; g.lineWidth = 1.6 * u; g.beginPath(); for (const q of land.reeds.slice(0, 1500)) { const [x, y] = V.at(q.x, q.z); g.moveTo(x, y + 2 * u); g.lineTo(x + (q.s - 1) * u, y - 2.4 * u); } g.stroke();
  dyke(g, V, L); for (const b of L.BOARDWALKS) for (let i = 1; i < b.pts.length; i++) planks(g, V, b.pts[i - 1], b.pts[i], Math.max(2.2, b.w)); barges(g, V, L, o.high, 1.7 * u); causeway(g, V, L, true); quays(g, V, land, 2 * u); for (const b of L.BRIDGES) planks(g, V, b.a, b.b, b.w, '#d9cdb4'); { const D = L.LANDING; planks(g, V, [D.x, D.z - D.d / 2 - 3], [D.x, D.z + D.d / 2], D.w * 0.7); }
  for (const [i, p] of L.PLOTS.entries()) { const [X0, Y0, X1, Y1] = box(p.x, p.z, p.w, p.d, p.id === 'inn' ? '#b4604c' : SLATES[(i * 5) % 4]); if (p.roof) { g.beginPath(); if (p.ridge === 'x') g.rect(X0, (Y0 + Y1) / 2, X1 - X0, (Y1 - Y0) / 2); else g.rect((X0 + X1) / 2, Y0, (X1 - X0) / 2, Y1 - Y0); g.fillStyle = '#7d8ba3'; g.fill(); g.lineWidth = 1.5 * u; g.stroke(); } else { g.beginPath(); g.rect(X0 + 2.6 * u, Y0 + 2.6 * u, X1 - X0 - 5.2 * u, Y1 - Y0 - 5.2 * u); g.fillStyle = '#7d8ba3'; g.fill(); } }
  { const E = L.EXCHANGE, T = E.tower, O = L.OFFICE, W = L.NORTHWALL, G = L.GATEHOUSE, Q = L.EASTGATE; box((W.x0 + W.x1) / 2, (W.z0 + W.z1) / 2, W.x1 - W.x0, W.z1 - W.z0, '#c8c2b4'); box(G.x, G.z, G.w, G.d, '#7b4450'); box(Q.x, Q.z, Q.w, Q.d, '#7b4450'); box(E.x, E.z, E.w, E.d, '#7d5560'); box(T.x, T.z, T.w, T.d, BRASS); box(O.x, O.z, O.w, O.d, '#8b929c'); for (let i = 0; i < 10; i++) dot(O.x - 7.5 + (i % 2) * 15, O.z - 15 + Math.floor(i / 2) * 7.5, 1, '#5a4a4e', 1.2); }
  if (o.wires) for (const [col, w] of [['#fffbe6', 4.6], ['#c8402f', 2.4]]) { g.beginPath(); for (const q of o.wires) { g.moveTo(...V.at(q.a[0], q.a[2])); g.lineTo(...V.at(q.b[0], q.b[2])); } g.strokeStyle = col; g.lineWidth = w * u; g.stroke(); } if (o.wires) for (const q of o.wires) { dot(q.a[0], q.a[2], 0.95, BRASS, 1.4); if (q.both) dot(q.b[0], q.b[2], 0.95, BRASS, 1.4); }
  dot(L.SQUARE.x, L.SQUARE.z, 2.2, WAX); dot(L.SQUARE.x, L.SQUARE.z, 0.9, '#f8f2e6', 1); { const C = L.CHAPEL, T = C.tower; box(C.x, C.z, C.w, C.d, o.high ? '#6fb9b8' : '#93a09c'); dot(T.x, T.z, T.r, STONE); const D = L.DRAIN; dot(D.x, D.z, D.r + 0.5, '#8d4a48'); dot(D.x, D.z, D.r * 0.6, '#5a6478', 1.4); } for (const w of L.WHEELS) { dot(w.x, w.z, 2, '#f8f2e6'); dot(w.x, w.z, 1.3, RED, 1.4); }
  for (const [x, z, s] of L.WILLOWS) dot(x, z, 1.700 * s, '#94ab74', 1.4); { const { x, z } = L.ANNE, at = (a, b) => V.at(x + b * 1.0, z + a); g.beginPath(); trace(g, [at(0, -8), at(-2.4, -4), at(-2.6, 5), at(0, 6.500), at(2.6, 5), at(2.4, -4)].map((p) => p), true); g.fillStyle = '#2b4a63'; g.fill(); g.strokeStyle = INK; g.lineWidth = 2 * u; g.stroke(); dot(x - 3, z, 0.8, FOAM, 1.2); dot(x + 2.6, z, 0.8, FOAM, 1.2); }
  candle(g, V, land); { const C = L.CANDLE.core; dot(C.x, C.z, C.r + 1.4, WAX, 2.2); dot(C.x, C.z, 2.7, DRIP, 1.2); dot(C.x, C.z, 1.7, !o.lit ? '#6a5a5e' : o.told ? '#8f6cc6' : '#ff9d3c', 1.2); } return c;
}
