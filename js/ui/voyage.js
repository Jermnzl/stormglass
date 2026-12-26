// Crossing the water. Captain Finch's page, where you choose to sail, and the page you look at while the boat is under way and one land is taken down and the other put up behind it.
//   await G.ui.travel('isle' | 'vitrine') -> true to sail, false to stay      const page = G.ui.sail({ from, to, title, sub });  page.progress(0..1, line)  await page.done()
// Both show the same small chart of the coast, inked with the pens of the big ones. The isle lies in the west; an upright page is turned, as the big ones are.
import { h, clear, every, calm, clamp } from './dom.js';
import { icon } from './icons.js';
import { view } from '../core/view.js';
import { CAST, NAMES } from './lore.js';
import { isle } from './chart-isle.js';
import { vitrine } from './chart-vitrine.js';
import { lerp, vnoise } from '../world/util.js';
import { FOAM, INK, LIGHTHOUSE, PENCIL, RED, SEA, SLATE, cottage, make, nib, press, rose, sight, tooth, trace } from './chart-ink.js';
import { HOUSE, LENS, SHIP } from './chart-sands-ink.js';

// a country of its own, a couple of hundred steps wide: x east, z south
const ISLE = [[-126, 6], [-120, -16], [-108, -30], [-90, -42], [-64, -46], [-38, -48], [-12, -50], [14, -46], [40, -46], [58, -42], [66, -32], [73, -27], [80, -16], [81, 12], [78, 26], [72, 40], [60, 52], [42, 60], [22, 65], [0, 64], [-18, 66], [-34, 64], [-46, 59], [-56, 50], [-64, 45], [-78, 44], [-102, 44], [-112, 48], [-116, 58], [-126, 60], [-132, 46], [-131, 24]].map(([x, z]) => [-128 + x * 0.33, 4 + z * 0.33]);   // the shore of js/world/layout.js, a third of its size
const STACK = [[0, -7], [6, -4], [7, 2], [2, 7], [-4, 5], [-6, -2]].map(([x, z]) => [-90 + x, 2 + z]), MAIN = [[78, -140], [70, -96], [82, -78], [74, -58], [80, -40], [71, -22], [77, -4], [70, 10], [78, 26], [73, 46], [84, 62], [76, 84], [82, 140], [260, 140], [260, -140]];
const COURSE = [[-154, 22], [-150, 44], [-104, 58], [-50, 44], [-6, 12], [30, -6], [58, 2], [69, 6]];                      // from Lowbell's jetty, round the south of the isle, to Far Landing
const DEPTHS = [[-60, -58, 34], [-20, -40, 41], [12, -66, 38], [40, 58, 27], [-36, 78, 44], [-172, -56, 22], [-70, 84, 31], [14, 70, 46], [48, -44, 19], [-184, 6, 28], [-24, 104, 52], [30, 100, 33], [-90, -84, 29], [40, -98, 24], [-150, 96, 26]];
/** A point of the course and the way the bow points there, t from 0 to 1. */
const along = (() => { const pts = []; for (let i = 0; i < COURSE.length - 1; i++) { const P = [COURSE[Math.max(0, i - 1)], COURSE[i], COURSE[i + 1], COURSE[Math.min(COURSE.length - 1, i + 2)]]; for (let q = 0; q < 14; q++) { const t = q / 14, a = t * t, b = a * t; pts.push([0, 1].map((c) => 0.5 * (2 * P[1][c] + (P[2][c] - P[0][c]) * t + (2 * P[0][c] - 5 * P[1][c] + 4 * P[2][c] - P[3][c]) * a + (3 * P[1][c] - P[0][c] - 3 * P[2][c] + P[3][c]) * b))); } } pts.push(COURSE.at(-1)); const len = [0]; for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); return { pts, at(t) { const l = clamp(t, 0, 1) * len.at(-1); let i = 1; while (i < len.length - 1 && len[i] < l) i++; const k = (l - len[i - 1]) / (len[i] - len[i - 1] || 1), a = pts[i - 1], b = pts[i]; return [lerp(a[0], b[0], k), lerp(a[1], b[1], k), b[0] - a[0], b[1] - a[1]]; } }; })();
const shaky = (p, n = 3, by = 2.2) => { const o = []; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], m = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / n)); for (let q = 0; q < m; q++) { const x = lerp(a[0], b[0], q / m), z = lerp(a[1], b[1], q / m); o.push([x + (vnoise(x * 0.18, z * 0.18) - 0.5) * by * 2, z + (vnoise(x * 0.18 + 40, z * 0.18) - 0.5) * by * 2]); } } return o; };

/** The chart, w by h page pixels: canvas, and draw(t) to put the ship at t of the way there. lit: is each lamp burning. */
export function coast(w, h, { back = false, isleLit = true, glassLit = true } = {}) {
  const dpr = Math.min(2.5, devicePixelRatio || 1), up = h > w * 0.92, k = up ? Math.min(w / 190, h / 330) : Math.min(w / 330, h / 176), V = sight({ k, cx: up ? -19 : -30, cz: up ? 8 : 6, w, h, a: up ? -Math.PI / 2 : 0 }), P = (p) => p.map(([x, z]) => V.at(x, z)), base = make(w * dpr, h * dpr), g = base.getContext('2d'); g.scale(dpr, dpr); g.lineJoin = g.lineCap = 'round';
  g.fillStyle = '#e4f3ef'; g.fillRect(0, 0, w, h); const lands = [P(shaky(ISLE)), P(shaky(STACK)), P(shaky(MAIN, 5, 3))];
  { const [x, y] = V.at(-14, up ? -62 : -46); g.beginPath(); for (let i = 0; i < 32; i++) { const a = (i * Math.PI) / 16 + V.a; g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 2000, y + Math.sin(a) * 2000); } g.strokeStyle = SEA; g.lineWidth = 0.7; g.globalAlpha = 0.13; g.stroke(); g.globalAlpha = 1; }
  for (const [r, c] of [[24, '#cdebe5'], [15, '#aadfd7'], [7, '#86d0c8']]) for (const l of lands) { g.beginPath(); trace(g, l, true); g.strokeStyle = c; g.lineWidth = r * 2 * k * 0.55; g.stroke(); }
  for (const [r, al, dash] of [[3.2, 0.6], [6.500, 0.4, [22, 4, 40, 5]], [10.500, 0.25, [14, 7, 26, 9]]]) for (const l of lands) { const c = make(w * dpr, h * dpr), q = c.getContext('2d'); q.scale(dpr, dpr); q.lineJoin = 'round'; q.beginPath(); trace(q, l, true); q.strokeStyle = '#1f7f88'; q.lineWidth = r * 2 * k * 0.8 + 1; q.setLineDash(dash || []); q.stroke(); q.setLineDash([]); q.globalCompositeOperation = 'destination-out'; q.lineWidth = r * 2 * k * 0.8 - 1; q.stroke(); q.fill(); g.globalAlpha = al; g.drawImage(c, 0, 0, w, h); g.globalAlpha = 1; c.width = c.height = 1; }
  const fill = (l, c) => { g.beginPath(); trace(g, l, true); g.fillStyle = c; g.fill(); }, inside = (l, fn) => { g.save(); g.beginPath(); trace(g, l, true); g.clip(); fn(); g.restore(); };
  fill(lands[0], '#cfd9a4'); fill(lands[1], '#cfd9a4'); fill(lands[2], '#f2d3a8'); for (const l of [lands[0], lands[1]]) inside(l, () => { g.beginPath(); trace(g, l, true); g.strokeStyle = '#f2e2b9'; g.lineWidth = 9 * k * 0.7; g.stroke(); });
  inside(lands[2], () => { // dunes, and the glass that lightning left
    g.strokeStyle = '#e4b48e'; g.lineWidth = 12 * k; g.beginPath(); for (const l of [[[104, -90], [126, -70], [120, -44]], [[100, 40], [124, 54], [130, 84]]]) trace(g, P(l)); g.globalAlpha = 0.6; g.stroke(); g.globalAlpha = 1;
    for (const l of [[[92, -84], [106, -74], [122, -76]], [[92, -62], [106, -56], [124, -60]], [[90, 42], [104, 48], [122, 42]], [[96, 70], [112, 74], [128, 66]], [[128, -18], [138, -10], [152, -14]], [[124, 20], [140, 26], [152, 20]]]) { const p = P(shaky(l, 3, 0.6).slice(0, -8)); g.fillStyle = '#7a4a3a'; nib(g, p, false, (nx, ny, i) => 0.3 + 0.6 * Math.sin((i / p.length) * Math.PI)); }
    for (const l of [[[84, -46], [94, -38], [102, -46], [114, -36], [126, -40]], [[94, -38], [98, -26], [110, -20]]]) for (const [c, q] of [['#1b5f60', 2.8 * k + 1.8], ['#86dccb', 2.8 * k]]) { g.beginPath(); trace(g, P(l)); g.strokeStyle = c; g.lineWidth = q; g.stroke(); } });
  g.fillStyle = INK; for (const l of lands) nib(g, l, true, (nx, ny, i) => 0.75 + 0.6 * Math.max(0, nx * 0.6 + ny * 0.8) + 0.25 * vnoise(i * 0.17, 1)); { const s = (x, z, c, r) => { const [X, Y] = V.at(x, z); g.beginPath(); g.moveTo(X, Y); g.lineTo(...V.at(x + c, z + r)); g.strokeStyle = INK; g.lineWidth = 3 * k * 0.8 + 1.6; g.stroke(); g.strokeStyle = '#c2a57d'; g.lineWidth = 3 * k * 0.8 - 0.6; g.stroke(); }; s(-156, 18, 0, 9); s(76, 7, -9, 0); }
  const u = clamp(k * 0.62, 0.55, 1.05), at = (x, z, parts, s, more) => { const [X, Y] = V.at(x, z); press(g, parts, X, Y, s * u, more); }, hut = (wall, door) => ({ wall, door });
  for (const [x, z, i] of [[-161, 6, 0], [-150, 2, 1], [-157, 13, 2]]) at(x, z, cottage(hut([0xf1eadb, 0xe6b9a6, 0x9fc1bd][i], [0xc8402f, 0x24384a, 0xd8a03c][i]), i), 1.25, { flip: i === 1 }); at(-89, 5, LIGHTHOUSE(isleLit), 1.15);
  for (const [x, z, b] of [[90, 17, { paint: 0xa84a36, band: 0xf1e6cf, door: 0x2c6a74 }], [85, 5, { paint: 0x3f7f86, band: 0xf1e6cf, door: 0xc8402f, kind: 'sawn' }], [95, 27, { paint: 0xe8dcc0, band: 0xb5553c, door: 0x5f7d3a }]]) at(x, z, HOUSE(b, Math.round(x)), 1.25); at(up ? 103 : 117, up ? -14 : 12, LENS(glassLit), 1.25);
  const [rx, ry] = V.at(-14, up ? -62 : -46), rr = clamp(Math.min(w, h) * 0.1, 18, 32), keep = [[rx - rr * 1.7, ry - rr * 1.7, rx + rr * 1.7, ry + rr * 1.7]]; g.textAlign = 'center'; g.lineJoin = 'round';
  const name = (t, x, z, dy) => { g.font = '700 21px "Grenze Gotisch", serif'; const [X, Y] = V.at(x, z), half = g.measureText(t).width / 2, q = clamp(X, half + 13, w - half - 13), y = clamp(Y + dy, 30, h - 15); keep.push([q - half - 6, y - 22, q + half + 6, y + 10]); g.strokeStyle = '#f3f8f2'; for (const [al, l] of [[0.55, 8], [1, 5.5]]) { g.globalAlpha = al; g.lineWidth = l; g.strokeText(t, q, y); } g.globalAlpha = 1; g.fillStyle = INK; g.fillText(t, q, y); };
  if (up) { name(NAMES.isle, -126, -74, 6); name(NAMES.vitrine, 94, 62, 4); } else { name(NAMES.isle, -128, 36, 10); name(NAMES.vitrine, 112, 52, 8); }
  g.font = 'italic 500 15px "Alegreya Sans", sans-serif'; g.fillStyle = '#3c8089'; for (const [x, z, n] of DEPTHS) { const [X, Y] = V.at(x, z); if (X > 20 && Y > 24 && X < w - 20 && Y < h - 16 && !keep.some((b) => X > b[0] - 10 && X < b[2] + 10 && Y > b[1] - 2 && Y < b[3] + 14)) g.fillText(n, X, Y); }
  rose(g, rx, ry, rr, V.a, false); tooth(g, w, h);
  { const b = 4.5, step = 11; g.fillStyle = FOAM; for (const r of [[0, 0, w, b + 2], [0, h - b - 2, w, b + 2], [0, 0, b + 2, h], [w - b - 2, 0, b + 2, h]]) g.fillRect(...r); g.fillStyle = SLATE; for (let x = b + 2; x < w - b; x += step * 2) for (const y of [1, h - b - 1]) g.fillRect(x, y, Math.min(step, w - b - 2 - x), b); for (let y = b + 2; y < h - b; y += step * 2) for (const x of [1, w - b - 1]) g.fillRect(x, y, b, Math.min(step, h - b - 2 - y)); g.strokeStyle = INK; g.lineWidth = 1.2; g.strokeRect(b + 2, b + 2, w - 2 * b - 4, h - 2 * b - 4); }
  const canvas = make(w * dpr, h * dpr), q = canvas.getContext('2d'), way = P(along.pts), n = way.length;
  function draw(t, bob = 0) {
    const T = back ? 1 - t : t; q.setTransform(dpr, 0, 0, dpr, 0, 0); q.drawImage(base, 0, 0, w, h); q.lineCap = 'round'; const cut = Math.round(T * (n - 1)), done = back ? way.slice(cut) : way.slice(0, cut + 1), left = back ? way.slice(0, cut + 1) : way.slice(cut);
    for (const [p, c, l, d] of [[left, PENCIL, 1.800, [0.1, 7]], [done, RED, 2.200, [7, 5]]]) if (p.length > 1) { q.beginPath(); trace(q, p); q.strokeStyle = c; q.lineWidth = l; q.setLineDash(d); q.stroke(); } q.setLineDash([]);
    const [x, z, dx, dz] = along.at(T), [X, Y] = V.at(x, z), [ex] = V.dir(back ? -dx : dx, back ? -dz : dz); press(q, SHIP, X, Y + 2 + Math.sin(bob * 2.1) * 1.2, 1.5 * u, { flip: ex < (up ? -0.35 : -0.1), tilt: Math.sin(bob * 1.6) * 0.05 });
  }
  return { canvas, draw, free() { base.width = base.height = 1; } };
}

export function createVoyage(kit) {
  const { G, root, nav, pics } = kit, lamps = () => { const f = G.state?.flags || {}; return { isleLit: !!f.forgot, glassLit: !(f.vharrow && !f.vtell) }; };
  /** What is still to be found over there, so that going back is worth thinking about. */
  const left = (to) => { const R = to === 'isle' ? isle : vitrine, st = to === 'isle' ? G.state : G.state.two || {}; return ['stone', 'shard', 'chest'].map((k) => [R.finds[k], (st[k + 's'] || []).length]).map(([F, n]) => h('li' + (n >= F.of ? '.all' : ''), h('b', `${n} of ${F.of}`), ` ${F.many}`)); };
  function travel(to) {
    return new Promise((ok) => {
      const new_ = to === 'vitrine' && !G.state.flags?.vland, name = to === 'isle' ? 'Gannet’s Rest' : 'the Vitrine', end = (v) => { kit.sfx(v ? 'ui_ok' : 'ui_back'); watch.disconnect(); alive = false; shut(); el.remove(); chart?.free(); ok(v); }; let chart = null, alive = true, w = 0, H = 0, bob = 0;
      const box = h('div.seaway', { role: 'img', 'aria-label': 'A small chart of the coast: Gannet’s Rest in the west, the Vitrine in the east, and the way between them.' }), go = h('button.btn.cut.go', { onclick: () => end(true) }, h('span', { svg: icon('ship') }), to === 'isle' ? 'Sail home' : 'Set sail'), stay = h('button.btn.cut', { onclick: () => end(false) }, 'Stay here');
      const el = h('div.pickmon.voyage', { role: 'dialog', 'aria-label': 'Captain Finch' }, h('div.in.cut.ruled', h('header', pics.person('finch'), h('div', h('h2', CAST.finch?.name || 'Captain Finch'), h('p', to === 'isle' ? 'It’s two days by sea. I’ll bring you back here whenever you like.' : new_ ? 'It’s two days by sea. I’ll bring you home again whenever you like.' : 'Back to the Vitrine? The wind’s good, and there’s plenty of cheese.'))), box,
        h('div.side', new_ ? null : [h('h4.grp', `Found so far ${to === 'isle' ? 'on Gannet’s Rest' : 'in the Vitrine'}`), h('ul.tally', left(to))], h('div.acts', go, stay))));
      const fit = () => { const a = box.clientWidth, b = box.clientHeight; if (a < 40 || b < 40 || (Math.abs(a - w) < 2 && Math.abs(b - H) < 2)) return; w = a; H = b; chart?.free(); chart = coast(w, H, { back: to === 'isle', ...lamps() }); clear(box, chart.canvas); chart.draw(0.02); }, watch = new ResizeObserver(fit); root.insertBefore(el, root.lastChild); watch.observe(box); fit(); document.fonts?.load('700 21px "Grenze Gotisch"').then(() => { if (alive) { w = 0; fit(); } }).catch(() => {});
      const shut = nav.open({ el, back: () => end(false), first: () => go, pad: (n) => { if (n === 'start') { end(false); return true; } return false; } }); if (!calm()) every((dt) => { if (!alive) return false; bob += dt; chart?.draw(0.02 + 0.012 * Math.sin(bob * 0.7), bob); return true; });
    });
  }
  /** Stands on a black screen and leaves a black screen behind. The ship is as far along as the work is. */
  function sail({ from, to, title, sub }) {
    const line = h('p.line', { role: 'status' }, '\u00a0'), box = h('div.seaway', { 'aria-hidden': true }), el = h('div.sailing2', h('div.words', h('h2', title), h('p', sub)), box, line); let chart = null, k = 0, seen = 0, bob = 0, alive = true, w = 0, H = 0;
    root.append(el); const fit = () => { const a = box.clientWidth, b = box.clientHeight; if (a < 40 || b < 40 || (Math.abs(a - w) < 2 && Math.abs(b - H) < 2)) return; w = a; H = b; chart?.free(); chart = coast(w, H, { back: to === 'isle', ...lamps() }); clear(box, chart.canvas); chart.draw(seen); }, watch = new ResizeObserver(fit); watch.observe(box); fit(); document.fonts?.load('700 21px "Grenze Gotisch"').then(() => { if (alive) { w = 0; fit(); } }).catch(() => {});
    every((dt) => { if (!alive) return false; bob += dt; seen += (k - seen) * Math.min(1, dt * 1.6); chart?.draw(calm() ? k : seen, calm() ? 0 : bob); return true; });
    return { el, progress(v, text) { k = Math.max(k, clamp(v, 0, 1)); if (text) clear(line, text); /* the thread is busy between two reports, so catch up now */ seen = Math.max(seen, k * 0.92); chart?.draw(seen, bob); }, /* at once: until main.js has it back there is nobody on the new shore for its loop to look after */ async done() { alive = false; watch.disconnect(); el.remove(); chart?.free(); } };
  }
  return { travel, sail };
}
