// Crossing the water. Captain Finch's page, where you choose to sail, and the page you look at while the boat is under way and one land is taken down and the other put up behind it.
//   await G.ui.travel() -> the id of the place to sail to, or null to stay. It offers every harbour the boat knows (ports() in place.js); travel(['isle', 'vitrine']) or travel('isle') offers only those, and with a name the answer is true or false
//   const page = G.ui.sail({ from, to, title, sub });  page.progress(0..1, line)  await page.done()
// Both show the same small chart of the coast, inked with the pens of the big ones. The isle lies in the west, Tapersea in the north once anybody has spoken of it, and in the middle of the sea, once you have sailed for it, the Long Storm; an upright page is turned, as the big ones are.
import { h, clear, every, calm, clamp } from './dom.js';
import { icon } from './icons.js';
import { view } from '../core/view.js';
import { CAST, NAMES, SHORES } from './lore.js';
import { hereIn, ports } from './place.js';
import { regionOf } from '../region.js';
import { CHARTS } from './charts.js';
import './chart-vitrine.js';
import { CANDLE, TALLHOUSE, WILLOW } from './chart-tapersea-pics.js';
import { FIRSTLIGHT, ISLET } from './chart-eye-pics.js';
import { PILLAR, PINE, SNOWROOF } from './chart-rime-pics.js';
import { lerp, vnoise } from '../world/util.js';
import { FOAM, INK, LIGHTHOUSE, PENCIL, RED, SEA, SLATE, cottage, make, nib, press, rose, sight, tooth, trace } from './chart-ink.js';
import { HOUSE, LENS, SHIP } from './chart-sands-ink.js';

// a country of its own, a couple of hundred steps wide: x east, z south
const ISLE = [[-126, 6], [-120, -16], [-108, -30], [-90, -42], [-64, -46], [-38, -48], [-12, -50], [14, -46], [40, -46], [58, -42], [66, -32], [73, -27], [80, -16], [81, 12], [78, 26], [72, 40], [60, 52], [42, 60], [22, 65], [0, 64], [-18, 66], [-34, 64], [-46, 59], [-56, 50], [-64, 45], [-78, 44], [-102, 44], [-112, 48], [-116, 58], [-126, 60], [-132, 46], [-131, 24]].map(([x, z]) => [-128 + x * 0.33, 4 + z * 0.33]);   // the shore of js/world/layout.js, a third of its size
const STACK = [[0, -7], [6, -4], [7, 2], [2, 7], [-4, 5], [-6, -2]].map(([x, z]) => [-90 + x, 2 + z]), MAIN = [[78, -140], [70, -96], [82, -78], [74, -58], [80, -40], [71, -22], [77, -4], [70, 10], [78, 26], [73, 46], [84, 62], [76, 84], [82, 140], [260, 140], [260, -140]];
/** The north: a wide fen running down into the Sound, with the city at the foot of it. One coast with the desert, so the two are one shape. */
const NORTH = [[-74, -300], [-70, -184], [-61, -166], [-66, -150], [-55, -134], [-44, -127], [-36, -115], [-24, -109], [-10, -105], [6, -107], [16, -114], [25, -122], [36, -124], [46, -134], [58, -131], [66, -120]];
/** Every crossing, from the harbour named first to the other. */
const COURSES = {
  'isle vitrine': [[-154, 22], [-150, 44], [-104, 58], [-50, 44], [-6, 12], [30, -6], [58, 2], [69, 6]],                      // from Lowbell's jetty, round the south of the isle, to Far Landing
  'isle tapersea': [[-154, 22], [-167, 30], [-179, 10], [-175, -20], [-148, -44], [-108, -56], [-66, -66], [-32, -82], [-10, -101]],
  'vitrine tapersea': [[69, 6], [56, 2], [44, -18], [38, -46], [24, -70], [6, -84], [-6, -101]],
  'isle eye': [[-154, 22], [-150, 44], [-116, 55], [-84, 42], [-66, 16], [-52, -4], [-40, -14]], 'vitrine eye': [[69, 6], [54, 10], [32, 6], [10, 2], [-6, -8], [-20, -15]], 'isle rime': [[-154, 22], [-167, 30], [-181, 12], [-181, -24], [-172, -58], [-158, -82], [-146, -96]], 'vitrine rime': [[69, 6], [56, 2], [46, -22], [26, -56], [-6, -78], [-46, -80], [-92, -80], [-126, -88], [-143, -97]], 'tapersea rime': [[-10, -101], [-14, -90], [-42, -84], [-86, -82], [-122, -87], [-143, -97]], 'eye rime': [[-38, -28], [-58, -38], [-88, -56], [-118, -76], [-143, -97]],
  'tapersea eye': [[-10, -101], [-12, -86], [-20, -68], [-20, -50], [-27, -36], [-29, -26]],
};
/** The north-west, since the tides stopped: ice, from the edge of the chart inwards. */
const FLOE = [[-330, -330], [-79, -330], [-80, -186], [-88, -168], [-82, -150], [-94, -134], [-104, -122], [-118, -116], [-130, -105], [-147, -101], [-160, -107], [-176, -101], [-196, -106], [-230, -98], [-330, -104]];
/** The middle of the sea, which every course has always gone round: the Long Storm. */
const STORM = [-30, -16, 21];
/** Black cloud wound round a still place with something shining in it; once she has gone to sleep, only a pale ring, and a lamp. */
function storm(g, V, k, calmed) {
  const [cx, cz, R] = STORM, [X, Y] = V.at(cx, cz), r = R * k; g.save(); g.translate(X, Y); g.lineCap = 'round';
  { const q = g.createRadialGradient(0, 0, r * 0.3, 0, 0, r * 1.35); q.addColorStop(0, '#fdf1d2'); q.addColorStop(0.32, calmed ? '#f3efe0' : '#cdbfe0'); q.addColorStop(0.5, calmed ? '#cfe6e0' : '#2f3c56'); q.addColorStop(0.8, calmed ? '#cdebe5' : '#46607a'); q.addColorStop(1, '#cdebe500'); g.fillStyle = q; g.beginPath(); g.arc(0, 0, r * 1.35, 0, 7); g.fill(); }
  for (let a = 0; a < 5; a++) { const p = []; for (let i = 0; i <= 26; i++) { const t = i / 26, w = a * 1.2566 + t * 2.7, q = r * (0.52 + t * 0.78) + (vnoise(a * 9 + t * 8, 3) - 0.5) * r * 0.1; p.push([Math.cos(w) * q, Math.sin(w) * q * 0.94]); } g.fillStyle = calmed ? '#7fb4b8' : INK; nib(g, p, false, (nx, ny, i) => (calmed ? 0.5 : 0.7 + 2.6 * Math.sin((i / 27) * Math.PI)) * clamp(k, 0.7, 1.4)); }
  if (!calmed) { g.strokeStyle = '#ffe9a8'; g.lineWidth = 1.500; g.lineJoin = 'round'; g.beginPath(); for (const a of [0.5, 2.3, 4.1, 5.4]) { const u = Math.cos(a) * r * 0.86, v = Math.sin(a) * r * 0.8, e = r * 0.075; g.moveTo(u + e, v - e * 2.6); g.lineTo(u - e * 0.7, v - e * 0.2); g.lineTo(u + e * 0.8, v); g.lineTo(u - e * 0.8, v + e * 2.7); } g.stroke(); }
  g.restore(); const u = clamp(k * 0.62, 0.55, 1.05); for (const [x, z, s, flip] of [[-5, 4, 0.8, false], [5.5, 6, 0.65, true]]) press(g, ISLET, X + x * k, Y + z * k, s * u, { flip }); press(g, FIRSTLIGHT(true, calmed), X + 1.500 * k, Y + 1.500 * k, 0.85 * u);
}
const DEPTHS = [[-60, -58, 34], [-20, -40, 41], [12, -66, 38], [40, 58, 27], [-36, 78, 44], [-172, -56, 22], [-70, 84, 31], [14, 70, 46], [48, -44, 19], [-184, 6, 28], [-24, 104, 52], [30, 100, 33], [-90, -84, 29], [40, -98, 24], [-150, 96, 26]];
/** A point of the course and the way the bow points there, t from 0 to 1. */
const lines = new Map(), along = (way) => { if (lines.has(way)) return lines.get(way); const COURSE = COURSES[way], pts = []; for (let i = 0; i < COURSE.length - 1; i++) { const P = [COURSE[Math.max(0, i - 1)], COURSE[i], COURSE[i + 1], COURSE[Math.min(COURSE.length - 1, i + 2)]]; for (let q = 0; q < 14; q++) { const t = q / 14, a = t * t, b = a * t; pts.push([0, 1].map((c) => 0.5 * (2 * P[1][c] + (P[2][c] - P[0][c]) * t + (2 * P[0][c] - 5 * P[1][c] + 4 * P[2][c] - P[3][c]) * a + (3 * P[1][c] - P[0][c] - 3 * P[2][c] + P[3][c]) * b))); } } pts.push(COURSE.at(-1)); const len = [0]; for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); const line = { pts, at(t) { const l = clamp(t, 0, 1) * len.at(-1); let i = 1; while (i < len.length - 1 && len[i] < l) i++; const k = (l - len[i - 1]) / (len[i] - len[i - 1] || 1), a = pts[i - 1], b = pts[i]; return [lerp(a[0], b[0], k), lerp(a[1], b[1], k), b[0] - a[0], b[1] - a[1]]; } }; lines.set(way, line); return line; };
/** The crossing between two harbours: the line of it, and whether it is sailed the other way round. */
const crossing = (from, to) => { const way = COURSES[`${from} ${to}`] ? `${from} ${to}` : COURSES[`${to} ${from}`] ? `${to} ${from}` : 'isle vitrine'; return { line: along(way), back: way.startsWith(to) }; };
const shaky = (p, n = 3, by = 2.2) => { const o = []; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], m = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / n)); for (let q = 0; q < m; q++) { const x = lerp(a[0], b[0], q / m), z = lerp(a[1], b[1], q / m); o.push([x + (vnoise(x * 0.18, z * 0.18) - 0.5) * by * 2, z + (vnoise(x * 0.18 + 40, z * 0.18) - 0.5) * by * 2]); } } return o; };

/** The chart, w by h page pixels: canvas, draw(t) to put the ship at t of the way there, and course(from, to) to bend the way to another harbour. lit: is each lamp burning. north: has anybody spoken of Tapersea yet? */
export function coast(w, h, { from = 'isle', to = 'vitrine', isleLit = true, glassLit = true, candle = 'lit', eye = [from, to].includes('eye') ? 'storm' : null, frozen = [from, to].includes('rime'), north = !!eye || frozen || [from, to].includes('tapersea') } = {}) {
  const dpr = Math.min(2.5, devicePixelRatio || 1), up = h > w * 0.92, k = up ? Math.min(w / (north ? 246 : 190), h / 330) : Math.min(w / 330, h / (north ? 236 : 176)), V = sight({ k, cx: up ? -19 : -30, cz: north ? (up ? -30 : -46) : up ? 8 : 6, w, h, a: up ? -Math.PI / 2 : 0 }), RX = north ? (up ? -34 : frozen ? 110 : -152) : -14, RZ = north ? (up ? 62 : frozen ? -122 : -116) : up ? -62 : -46, P = (p) => p.map(([x, z]) => V.at(x, z)), base = make(w * dpr, h * dpr), g = base.getContext('2d'); g.scale(dpr, dpr); g.lineJoin = g.lineCap = 'round';
  g.fillStyle = '#e4f3ef'; g.fillRect(0, 0, w, h); const lands = [P(shaky(ISLE)), P(shaky(STACK)), P(shaky(north ? [...NORTH, ...MAIN.slice(1), [260, -300]] : MAIN, 5, 3)), ...(frozen ? [P(shaky(FLOE, 5, 4))] : [])];
  { const [x, y] = V.at(RX, RZ); g.beginPath(); for (let i = 0; i < 32; i++) { const a = (i * Math.PI) / 16 + V.a; g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 2000, y + Math.sin(a) * 2000); } g.strokeStyle = SEA; g.lineWidth = 0.7; g.globalAlpha = 0.13; g.stroke(); g.globalAlpha = 1; }
  for (const [r, c] of [[24, '#cdebe5'], [15, '#aadfd7'], [7, '#86d0c8']]) for (const l of lands) { g.beginPath(); trace(g, l, true); g.strokeStyle = c; g.lineWidth = r * 2 * k * 0.55; g.stroke(); }
  for (const [r, al, dash] of [[3.2, 0.6], [6.500, 0.4, [22, 4, 40, 5]], [10.500, 0.25, [14, 7, 26, 9]]]) for (const l of lands) { const c = make(w * dpr, h * dpr), q = c.getContext('2d'); q.scale(dpr, dpr); q.lineJoin = 'round'; q.beginPath(); trace(q, l, true); q.strokeStyle = '#1f7f88'; q.lineWidth = r * 2 * k * 0.8 + 1; q.setLineDash(dash || []); q.stroke(); q.setLineDash([]); q.globalCompositeOperation = 'destination-out'; q.lineWidth = r * 2 * k * 0.8 - 1; q.stroke(); q.fill(); g.globalAlpha = al; g.drawImage(c, 0, 0, w, h); g.globalAlpha = 1; c.width = c.height = 1; }
  const fill = (l, c) => { g.beginPath(); trace(g, l, true); g.fillStyle = c; g.fill(); }, inside = (l, fn) => { g.save(); g.beginPath(); trace(g, l, true); g.clip(); fn(); g.restore(); };
  fill(lands[0], '#cfd9a4'); fill(lands[1], '#cfd9a4'); fill(lands[2], '#f2d3a8'); if (frozen) fill(lands[3], '#eaf4f7'); for (const l of [lands[0], lands[1]]) inside(l, () => { g.beginPath(); trace(g, l, true); g.strokeStyle = '#f2e2b9'; g.lineWidth = 9 * k * 0.7; g.stroke(); });
  if (north) inside(lands[2], () => { // the fen: wet green, darker toward the sea, and the water standing about in it
    const [x0, y0] = V.at(0, -128), [x1, y1] = V.at(up ? 0 : 14, -84), q = g.createLinearGradient(x0, y0, x1, y1); q.addColorStop(0, '#bcd0a0'); q.addColorStop(0.55, '#bcd0a0'); q.addColorStop(1, '#bcd0a000'); g.fillStyle = q; g.fillRect(0, 0, w, h);
    g.fillStyle = '#9fd0c4'; for (const [x, z, a, b] of [[-46, -158, 10, 4], [-22, -140, 13, 4], [8, -152, 12, 5], [32, -144, 9, 3], [-6, -174, 14, 5], [54, -160, 10, 4], [-54, -182, 9, 4]]) { g.beginPath(); trace(g, P(shaky(Array.from({ length: 10 }, (_, i) => [x + Math.cos(i * 0.628) * a, z + Math.sin(i * 0.628) * b]), 3, 1.6)), true); g.fill(); g.strokeStyle = '#3c8089'; g.lineWidth = 0.9; g.stroke(); }
    g.strokeStyle = '#6f8f58'; g.lineWidth = 1; g.beginPath(); for (let i = 0; i < 90; i++) { const [x, y] = V.at(-66 + ((i * 0.7548776662) % 1) * 138, -190 + ((i * 0.5698402910) % 1) * 74), r = 2.2 + (i % 3) * 0.5; g.moveTo(x - r, y); g.lineTo(x - r * 1.3, y - r * 1.6); g.moveTo(x, y); g.lineTo(x, y - r * 2); g.moveTo(x + r, y); g.lineTo(x + r * 1.3, y - r * 1.5); } g.stroke();
  });
  inside(lands[2], () => { // dunes, and the glass that lightning left
    g.strokeStyle = '#e4b48e'; g.lineWidth = 12 * k; g.beginPath(); for (const l of [[[104, -90], [126, -70], [120, -44]], [[100, 40], [124, 54], [130, 84]]]) trace(g, P(l)); g.globalAlpha = 0.6; g.stroke(); g.globalAlpha = 1;
    for (const l of [[[92, -84], [106, -74], [122, -76]], [[92, -62], [106, -56], [124, -60]], [[90, 42], [104, 48], [122, 42]], [[96, 70], [112, 74], [128, 66]], [[128, -18], [138, -10], [152, -14]], [[124, 20], [140, 26], [152, 20]]]) { const p = P(shaky(l, 3, 0.6).slice(0, -8)); g.fillStyle = '#7a4a3a'; nib(g, p, false, (nx, ny, i) => 0.3 + 0.6 * Math.sin((i / p.length) * Math.PI)); }
    for (const l of [[[84, -46], [94, -38], [102, -46], [114, -36], [126, -40]], [[94, -38], [98, -26], [110, -20]]]) for (const [c, q] of [['#1b5f60', 2.8 * k + 1.8], ['#86dccb', 2.8 * k]]) { g.beginPath(); trace(g, P(l)); g.strokeStyle = c; g.lineWidth = q; g.stroke(); } });
  g.fillStyle = INK; for (const l of lands) nib(g, l, true, (nx, ny, i) => 0.75 + 0.6 * Math.max(0, nx * 0.6 + ny * 0.8) + 0.25 * vnoise(i * 0.17, 1)); { const s = (x, z, c, r) => { const [X, Y] = V.at(x, z); g.beginPath(); g.moveTo(X, Y); g.lineTo(...V.at(x + c, z + r)); g.strokeStyle = INK; g.lineWidth = 3 * k * 0.8 + 1.6; g.stroke(); g.strokeStyle = '#c2a57d'; g.lineWidth = 3 * k * 0.8 - 0.6; g.stroke(); }; s(-156, 18, 0, 9); s(76, 7, -9, 0); if (north) s(-9, -106, 0, 7); }
  /** The Rime: hairlines all over it, a long white hill at the back, and three chimneys with their smoke going straight up. */
  function rime() {
    inside(lands[3], () => { g.strokeStyle = '#8fb0c2'; g.lineWidth = 0.9; g.beginPath(); for (let i = 0; i < 90; i++) { const [x, y] = V.at(-86 - ((i * 0.7548776662) % 1) * 130, -98 - ((i * 0.5698402910) % 1) * 90), a = i * 2.4, r = (3 + (i % 3)) * clamp(k, 0.7, 1.400); for (const q of [0, 2.1, 4.3]) { g.moveTo(x, y); g.lineTo(x + Math.cos(a + q) * r, y + Math.sin(a + q) * r); } } g.stroke();
      const [X, Y] = V.at(up ? -121 : -140, up ? -127 : -131), s = k * (up ? 0.52 : 1.050), back = [[-46, 9], [-44, -3], [-34, -13], [-16, -18], [4, -18], [17, -21], [20, -26], [25, -26], [27, -21], [31, -21], [33, -26], [38, -25], [41, -17], [47, -6], [48, 9]].map(([x, y]) => [X + x * s, Y + y * s]); g.beginPath(); g.moveTo(...back[0]); for (let i = 1; i < back.length; i++) { const a = back[i - 1], b = back[i]; g.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); } g.lineTo(...back.at(-1)); g.strokeStyle = INK; g.lineWidth = 1.300; g.stroke(); g.fillStyle = '#fbfcfa'; g.fill(); g.clip();
      g.beginPath(); for (let i = 0; i < 150; i++) { const x = X + (((i * 0.7548776662) % 1) * 96 - 47) * s, y = Y + (((i * 0.5698402910) % 1) * 36 - 26) * s; g.moveTo(x, y); g.quadraticCurveTo(x + 0.7 * s, y + 1.700 * s, x + (i % 2 ? 0.4 : -0.6) * s, y + 3.300 * s); } g.strokeStyle = '#8aa3bd'; g.lineWidth = 0.9; g.stroke(); });
    const o = up ? [[-150, -138], [-143, -127], [-152, -116], [-137, -144]] : [[-156, -109], [-143, -113], [-129, -116], [-169, -112]]; at(...o[3], PINE, 1.150); for (const [i, c] of [0xd8483a, 0xe2a63c, 0x3f8fb0].entries()) at(...o[i], SNOWROOF(c, i === 1), 1.700); for (const i of [0, 1, 2]) at(up ? -127 : -110 + i * 4.500, up ? -116 + i * 4 : -124 + (i % 2), PILLAR, up ? 0.5 : 0.62);
  }
  const u = clamp(k * 0.62, 0.55, 1.05), at = (x, z, parts, s, more) => { const [X, Y] = V.at(x, z); press(g, parts, X, Y, s * u, more); }, hut = (wall, door) => ({ wall, door });
  for (const [x, z, i] of [[-161, 6, 0], [-150, 2, 1], [-157, 13, 2]]) at(x, z, cottage(hut([0xf1eadb, 0xe6b9a6, 0x9fc1bd][i], [0xc8402f, 0x24384a, 0xd8a03c][i]), i), 1.25, { flip: i === 1 }); at(-89, 5, LIGHTHOUSE(isleLit), 1.15);
  for (const [x, z, b] of [[90, 17, { paint: 0xa84a36, band: 0xf1e6cf, door: 0x2c6a74 }], [85, 5, { paint: 0x3f7f86, band: 0xf1e6cf, door: 0xc8402f, kind: 'sawn' }], [95, 27, { paint: 0xe8dcc0, band: 0xb5553c, door: 0x5f7d3a }]]) at(x, z, HOUSE(b, Math.round(x)), 1.25); at(up ? 103 : 117, up ? -14 : 12, LENS(glassLit), 1.25);
  if (north) { for (const [x, z] of [[-40, -138], [-28, -128], [34, -134], [22, -146]]) at(x, z, WILLOW, 1.1); for (const [x, z, i] of [[-20, -118, 1], [-3, -121, 3], [6, -118, 0], [-13, -122, 2], [-26, -114, 4], [-15, -113, 0], [2, -112, 1], [-6, -115, 5]]) at(x, z, TALLHOUSE(i, candle !== 'told'), 1.2, { flip: i % 2 > 0 }); at(up ? 26 : 24, up ? -103 : -101, CANDLE(candle !== 'out', candle === 'told'), 0.95); }
  if (eye) storm(g, V, k, eye === 'calm'); if (frozen) rime();
  const [rx, ry] = V.at(RX, RZ), rr = clamp(Math.min(w, h) * 0.1, 18, 32), keep = [[rx - rr * 1.7, ry - rr * 1.7, rx + rr * 1.7, ry + rr * 1.7]]; g.textAlign = 'center'; g.lineJoin = 'round';
  const name = (t, x, z, dy) => { g.font = '700 21px "Grenze Gotisch", serif'; const [X, Y] = V.at(x, z), half = g.measureText(t).width / 2, q = clamp(X, half + 13, w - half - 13), y = clamp(Y + dy, 30, h - 15); keep.push([q - half - 6, y - 22, q + half + 6, y + 10]); g.strokeStyle = '#f3f8f2'; for (const [al, l] of [[0.55, 8], [1, 5.5]]) { g.globalAlpha = al; g.lineWidth = l; g.strokeText(t, q, y); } g.globalAlpha = 1; g.fillStyle = INK; g.fillText(t, q, y); };
  if (up) { name(NAMES.isle, -126, north ? 80 : -74, 6); name(NAMES.vitrine, 94, 62, 4); } else { name(NAMES.isle, -128, 36, 10); name(NAMES.vitrine, 112, 52, 8); } if (north) name(NAMES.tapersea, up ? -4 : -10, up ? -162 : -141, 0); if (frozen) name(NAMES.rime, up ? -164 : -140, up ? -128 : -170, up ? 8 : 6); if (eye) { name(NAMES.eye, STORM[0], STORM[1], up ? -STORM[2] * k * 1.2 - 8 : STORM[2] * k + 22); const [X, Y] = V.at(STORM[0], STORM[1]), r = STORM[2] * k * 1.25; keep.push([X - r, Y - r, X + r, Y + r]); }
  g.font = 'italic 500 15px "Alegreya Sans", sans-serif'; g.fillStyle = '#3c8089'; for (const [x, z, n] of DEPTHS) { const [X, Y] = V.at(x, z); if (X > 20 && Y > 24 && X < w - 20 && Y < h - 16 && !keep.some((b) => X > b[0] - 10 && X < b[2] + 10 && Y > b[1] - 2 && Y < b[3] + 14)) g.fillText(n, X, Y); }
  rose(g, rx, ry, rr, V.a, false); tooth(g, w, h);
  { const b = 4.5, step = 11; g.fillStyle = FOAM; for (const r of [[0, 0, w, b + 2], [0, h - b - 2, w, b + 2], [0, 0, b + 2, h], [w - b - 2, 0, b + 2, h]]) g.fillRect(...r); g.fillStyle = SLATE; for (let x = b + 2; x < w - b; x += step * 2) for (const y of [1, h - b - 1]) g.fillRect(x, y, Math.min(step, w - b - 2 - x), b); for (let y = b + 2; y < h - b; y += step * 2) for (const x of [1, w - b - 1]) g.fillRect(x, y, b, Math.min(step, h - b - 2 - y)); g.strokeStyle = INK; g.lineWidth = 1.2; g.strokeRect(b + 2, b + 2, w - 2 * b - 4, h - 2 * b - 4); }
  const canvas = make(w * dpr, h * dpr), q = canvas.getContext('2d'); let { line, back } = crossing(from, to), way = P(line.pts), n = way.length;
  function draw(t, bob = 0) {
    const T = back ? 1 - t : t; q.setTransform(dpr, 0, 0, dpr, 0, 0); q.drawImage(base, 0, 0, w, h); q.lineCap = 'round'; const cut = Math.round(T * (n - 1)), done = back ? way.slice(cut) : way.slice(0, cut + 1), left = back ? way.slice(0, cut + 1) : way.slice(cut);
    for (const [p, c, l, d] of [[left, PENCIL, 1.800, [0.1, 7]], [done, RED, 2.200, [7, 5]]]) if (p.length > 1) { q.beginPath(); trace(q, p); q.strokeStyle = c; q.lineWidth = l; q.setLineDash(d); q.stroke(); } q.setLineDash([]);
    const [x, z, dx, dz] = line.at(T), [X, Y] = V.at(x, z), [ex] = V.dir(back ? -dx : dx, back ? -dz : dz); press(q, SHIP, X, Y + 2 + Math.sin(bob * 2.1) * 1.2, 1.5 * u, { flip: ex < (up ? -0.35 : -0.1), tilt: Math.sin(bob * 1.6) * 0.05 });
  }
  return { canvas, draw, course(a, b) { ({ line, back } = crossing(a, b)); way = P(line.pts); n = way.length; }, free() { base.width = base.height = 1; } };
}

/** What Captain Finch says about each crossing: the first time, and ever after. */
const SAYS = {
  isle: ['It’s two days by sea. I’ll bring you back here whenever you like.'],
  vitrine: ['It’s two days by sea. I’ll bring you home again whenever you like.', 'Back to the Vitrine? The wind’s good, and there’s plenty of cheese.'],
  tapersea: ['It’s three days north, and it’ll be raining when we get there. I’ll bring you home whenever you like.', 'Back to Tapersea? Bring a coat. The wind’s good, and there’s soup.'],
  eye: ['Nobody has ever sailed there on purpose. Hold on to something.', 'Back to the Eye? It’s asleep. We’ll go in quietly, and there’s soup.'],
  rime: ['The sea stops before we get there, so we’ll stop as well. Put on everything you own.', 'Back to the Rime? Mind the grey bits. I’ve still got one hat, and there’s soup.'],
};

export function createVoyage(kit) {
  const { G, root, nav, pics } = kit, flags = () => G.state?.flags || {}, lamps = () => { const f = flags(); return { isleLit: !!f.forgot, glassLit: !(f.vharrow && !f.vtell), candle: f.wtell ? 'told' : f.wboss ? 'out' : 'lit', north: !!(f.wsail || regionOf(G.state) === 'tapersea'), eye: f.htell ? 'calm' : f.hsail || regionOf(G.state) === 'eye' ? 'storm' : null, frozen: !!f.rsail || regionOf(G.state) === 'rime' }; };
  /** What this particular page has to show, whatever the journey knew before. */
  const seen4 = (ids) => { const l = lamps(); return { ...l, frozen: l.frozen || ids.includes('rime'), north: l.north || l.frozen || ids.some((id) => ['tapersea', 'eye', 'rime'].includes(id)), eye: l.eye || (ids.includes('eye') ? 'storm' : null) }; };
  /** What is still to be found over there, so that going back is worth thinking about. */
  const COUNTS = { isle: 'stones', vitrine: 'windows', tapersea: 'plaques', eye: 'songs', rime: 'panes' }, left = (to) => { const st = hereIn(G, to) || {}, R = CHARTS[to]; return ['stone', 'shard', 'chest'].map((k, i) => { const of = R?.finds[k].of || [5, 12, 8][i], n = (st[k + 's'] || []).length; return h('li' + (n >= of ? '.all' : ''), h('b', `${n} of ${of}`), ` ${i ? k + 's' : COUNTS[to]}`); }); };
  function travel(where) {
    const one = typeof where === 'string', known = ports(G), list = (one ? [where] : where || known.map((p) => p.id)).map((id) => known.find((p) => p.id === id) || { id, name: NAMES[id], fresh: false }); if (!list.length) return Promise.resolve(one ? false : null);
    return new Promise((ok) => {
      const here = regionOf(G.state), been = (id) => !!hereIn(G, id) && (id !== 'vitrine' || !!flags().vland), end = (v) => { kit.sfx(v ? 'ui_ok' : 'ui_back'); watch.disconnect(); alive = false; shut(); el.remove(); chart?.free(); ok(one ? v : v ? to : null); }; let to = (list.find((p) => p.fresh) || list.at(-1)).id, chart = null, alive = true, w = 0, H = 0, bob = 0;
      const box = h('div.seaway', { role: 'img', 'aria-label': 'A small chart of the coast, and the way across.' }), go = h('button.btn.cut.go', { onclick: () => end(true) }), stay = h('button.btn.cut', { onclick: () => end(false) }, 'Stay here'), says = h('p'), found = h('div.found');
      const picks = list.length > 1 && h('div.ports', { role: 'radiogroup', 'aria-label': 'Where to?' }, list.map((p) => h('button.opt.cut', { role: 'radio', 'data-id': p.id, onclick: () => { kit.sfx('ui_move'); choose(p.id); } }, p.name.replace(/^The /, 'The ')))), more = () => !been(to) ? null : [h('h4.grp', `Found so far ${SHORES[to].in}`), h('ul.tally', left(to))];
      const choose = (id) => { to = id; clear(says, SAYS[to][been(to) ? SAYS[to].length - 1 : 0]); clear(go, h('span', { svg: icon('ship') }), to === 'isle' ? 'Sail home' : 'Set sail'); clear(found, more()); found.hidden = !found.firstChild; if (picks) for (const b of picks.children) b.setAttribute('aria-checked', String(b.dataset.id === to)); chart?.course(here, to); chart?.draw(0.02, bob); }; choose(to);
      const el = h('div.pickmon.voyage' + (picks ? '.many' : ''), { role: 'dialog', 'aria-label': 'Captain Finch' }, h('div.in.cut.ruled', h('header', pics.person('finch'), h('div', h('h2', CAST.finch?.name || 'Captain Finch'), says)), box, h('div.side', picks, found, h('div.acts', go, stay))));
      const fit = () => { const a = box.clientWidth, b = box.clientHeight; if (a < 40 || b < 40 || (Math.abs(a - w) < 2 && Math.abs(b - H) < 2)) return; w = a; H = b; chart?.free(); chart = coast(w, H, { from: here, to, ...seen4(list.map((p) => p.id)) }); clear(box, chart.canvas); chart.draw(0.02); }, watch = new ResizeObserver(fit); root.insertBefore(el, root.lastChild); watch.observe(box); fit(); document.fonts?.load('700 21px "Grenze Gotisch"').then(() => { if (alive) { w = 0; fit(); } }).catch(() => {});
      const shut = nav.open({ el, back: () => end(false), first: () => picks ? picks.querySelector('[aria-checked=true]') : go, pad: (n) => { if (n === 'start') { end(false); return true; } return false; } }); if (!calm()) every((dt) => { if (!alive) return false; bob += dt; chart?.draw(0.02 + 0.012 * Math.sin(bob * 0.7), bob); return true; });
    });
  }
  /** Stands on a black screen and leaves a black screen behind. The ship is as far along as the work is. */
  function sail({ from, to, title, sub }) {
    const line = h('p.line', { role: 'status' }, '\u00a0'), box = h('div.seaway', { 'aria-hidden': true }), el = h('div.sailing2', h('div.words', h('h2', title), h('p', sub)), box, line); let chart = null, k = 0, seen = 0, bob = 0, alive = true, w = 0, H = 0;
    root.append(el); const fit = () => { const a = box.clientWidth, b = box.clientHeight; if (a < 40 || b < 40 || (Math.abs(a - w) < 2 && Math.abs(b - H) < 2)) return; w = a; H = b; chart?.free(); chart = coast(w, H, { from: from || regionOf(G.state), to, ...seen4([from, to]) }); clear(box, chart.canvas); chart.draw(seen); }, watch = new ResizeObserver(fit); watch.observe(box); fit(); document.fonts?.load('700 21px "Grenze Gotisch"').then(() => { if (alive) { w = 0; fit(); } }).catch(() => {});
    every((dt) => { if (!alive) return false; bob += dt; seen += (k - seen) * Math.min(1, dt * 1.6); chart?.draw(calm() ? k : seen, calm() ? 0 : bob); return true; });
    return { el, progress(v, text) { k = Math.max(k, clamp(v, 0, 1)); if (text) clear(line, text); /* the thread is busy between two reports, so catch up now */ seen = Math.max(seen, k * 0.92); chart?.draw(seen, bob); }, /* at once: until main.js has it back there is nobody on the new shore for its loop to look after */ async done() { alive = false; watch.disconnect(); el.remove(); chart?.free(); } };
  }
  return { travel, sail };
}
