// Code-drawn textures shared by every effect: one tileable noise map and one atlas of inked particle shapes.
import * as THREE from 'three';

export function makeRng(seed = 7) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/** R cloudy fbm, G distance to the nearest cell wall (cracks), B streaks along v, A fine grain. R, B and A are histogram-flattened, so "n > .7" covers 30 %. */
export function noiseTexture(size = 128) {
  const rng = makeRng(91), S = size, N = S * S;
  const lattice = (n) => { const g = new Float32Array(n * n); for (let i = 0; i < g.length; i++) g[i] = rng(); return g; };
  const val = (g, nx, ny, x, y) => {
    const fx = x * nx, fy = y * ny, x0 = Math.floor(fx), y0 = Math.floor(fy); let u = fx - x0, v = fy - y0; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
    const at = (a, b) => g[(b % ny) * nx + (a % nx)];
    return (at(x0, y0) * (1 - u) + at(x0 + 1, y0) * u) * (1 - v) + (at(x0, y0 + 1) * (1 - u) + at(x0 + 1, y0 + 1) * u) * v;
  };
  const g4 = lattice(4), g8 = lattice(8), g16 = lattice(16), g32 = lattice(32), s1 = lattice(24), s2 = lattice(32);
  const R = new Float32Array(N), G = new Float32Array(N), B = new Float32Array(N), A = new Float32Array(N);
  const C = 7, pts = []; for (let j = 0; j < C; j++) for (let i = 0; i < C; i++) pts.push([(i + .15 + rng() * .7) / C, (j + .15 + rng() * .7) / C]);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const i = y * S + x, u = x / S, v = y / S;
    R[i] = val(g4, 4, 4, u, v) * .5 + val(g8, 8, 8, u, v) * .28 + val(g16, 16, 16, u, v) * .15 + val(g32, 32, 32, u, v) * .07;
    B[i] = val(s1, 24, 3, u, v) * .65 + val(s2, 32, 6, u, v) * .35;
    A[i] = val(g32, 32, 32, u, v) * .7 + val(g16, 16, 16, u, v) * .3;
    let a = 9, b = 9;
    for (const [px, py] of pts) { let dx = Math.abs(px - u), dy = Math.abs(py - v); if (dx > .5) dx = 1 - dx; if (dy > .5) dy = 1 - dy; const d = Math.hypot(dx, dy); if (d < a) { b = a; a = d; } else if (d < b) b = d; }
    G[i] = Math.min(1, (b - a) * C * 1.1);
  }
  // flatten into copies: sorting reads the original values while ranks are written back afterwards
  for (const ch of [R, B, A]) { const src = ch.slice(), idx = Array.from(src.keys()).sort((p, q) => src[p] - src[q]); idx.forEach((k, r) => { ch[k] = r / (N - 1); }); }
  const data = new Uint8Array(N * 4);
  for (let i = 0; i < N; i++) { data[i * 4] = R[i] * 255; data[i * 4 + 1] = G[i] * 255; data[i * 4 + 2] = B[i] * 255; data[i * 4 + 3] = A[i] * 255; }
  const t = new THREE.DataTexture(data, S, S, THREE.RGBAFormat);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true;
  return t;
}

export const SHAPE = { spark: 0, petal: 1, shard: 2, ember: 3, drop: 4, feather: 5, splat: 6, puff: 7, soft: 8, ring: 9, flower: 10, rock: 11, streak: 12, bubble: 13,
  runeA: 14, runeB: 15, runeC: 16, runeD: 17, salt: 18, page: 19, cloth: 20, arc: 21, sliver: 22, doze: 23, mote: 24, rivet: 25, tooth: 26, scratch: 27, leaf: 28, thorn: 29, curl: 30, knot: 31 };
export const RUNES = [14, 15, 16, 17];
export const COLS = 8, ROWS = 4;

/** Atlas channels: R coverage, G highlight, B ink line. Shapes are drawn pointing up so stretched particles fly nose first. */
export function atlasTexture(cell = 128) {
  const cv = document.createElement('canvas'); cv.width = COLS * cell; cv.height = ROWS * cell;
  const x = cv.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, cv.width, cv.height); x.lineJoin = x.lineCap = 'round';
  const draw = (i, fn) => { x.save(); x.beginPath(); x.rect((i % COLS) * cell, Math.floor(i / COLS) * cell, cell, cell); x.clip(); x.translate((i % COLS + .5) * cell, (Math.floor(i / COLS) + .5) * cell); x.scale(cell / 100, cell / 100); fn(); x.restore(); };
  const op = (m) => { x.globalCompositeOperation = m; };
  // shape = red body with a magenta contour (coverage + ink); hi / hiLine add the highlight channel on top
  const shape = (path, line = 6) => { x.beginPath(); path(); x.fillStyle = '#f00'; x.fill(); if (line) { x.strokeStyle = '#f0f'; x.lineWidth = line; x.stroke(); } };
  const hi = (path) => { op('lighter'); x.beginPath(); path(); x.fillStyle = '#0f0'; x.fill(); op('source-over'); };
  const hiLine = (path, w) => { op('lighter'); x.beginPath(); path(); x.strokeStyle = '#0f0'; x.lineWidth = w; x.stroke(); op('source-over'); };
  const star = (n, R, r, ph = 0) => () => { for (let i = 0; i <= n * 2; i++) { const a = ph + i * Math.PI / n, q = i % 2 ? r : R; x[i ? 'lineTo' : 'moveTo'](Math.sin(a) * q, -Math.cos(a) * q); } x.closePath(); };
  const poly = (p) => () => { p.forEach(([a, b], i) => x[i ? 'lineTo' : 'moveTo'](a, b)); x.closePath(); };
  const S = SHAPE;
  const four = (R, r, w) => () => { x.moveTo(0, -R); x.quadraticCurveTo(w, -w, r, 0); x.quadraticCurveTo(w, w, 0, R); x.quadraticCurveTo(-w, w, -r, 0); x.quadraticCurveTo(-w, -w, 0, -R); };
  draw(S.spark, () => { shape(four(45, 25, 4), 0); hi(four(30, 13, 2.4)); });
  draw(S.petal, () => { shape(() => { x.moveTo(0, 40); x.bezierCurveTo(-34, 14, -30, -30, -8, -40); x.lineTo(0, -28); x.lineTo(8, -40); x.bezierCurveTo(30, -30, 34, 14, 0, 40); }); hi(() => { x.moveTo(-3, 26); x.bezierCurveTo(-22, 8, -20, -18, -10, -28); x.bezierCurveTo(-10, -10, -8, 8, -3, 26); }); });
  draw(S.shard, () => { shape(poly([[-4, -44], [14, -16], [17, 18], [2, 43], [-15, 14], [-12, -18]])); hi(poly([[-3, -36], [3, -14], [1, 32], [-10, 12], [-8, -16]])); });
  draw(S.ember, () => { shape(poly([[2, -36], [18, -6], [12, 24], [-6, 34], [-19, 8], [-9, -12]]), 0); hi(poly([[1, -18], [9, -2], [5, 14], [-4, 18], [-9, 4], [-5, -7]])); });
  draw(S.drop, () => { shape(() => { x.moveTo(0, 44); x.bezierCurveTo(-7, 14, -23, 2, -23, -16); x.arc(0, -16, 23, Math.PI, 0); x.bezierCurveTo(23, 2, 7, 14, 0, 44); }); hi(() => x.ellipse(-9, -20, 6, 10, .3, 0, 7)); });
  draw(S.feather, () => { shape(() => { x.moveTo(1, 45); x.lineTo(-2, 26); x.bezierCurveTo(-22, 14, -20, -24, 4, -44); x.bezierCurveTo(20, -22, 20, -4, 14, 4); x.lineTo(8, 4); x.lineTo(13, 10); x.bezierCurveTo(12, 18, 8, 24, 3, 27); x.closePath(); }, 5); hiLine(() => { x.moveTo(1, 38); x.quadraticCurveTo(-3, 0, 4, -34); }, 3.5); });
  draw(S.splat, () => {
    shape(() => { const n = 9; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, b = a + Math.PI / n, R = 28 + (i * 37 % 14); if (!i) x.moveTo(Math.cos(a - Math.PI / n) * 15, Math.sin(a - Math.PI / n) * 15); x.quadraticCurveTo(Math.cos(a) * R * 1.35, Math.sin(a) * R * 1.35, Math.cos(b) * 15, Math.sin(b) * 15); } x.closePath(); }, 4);
    for (const [a, b, c] of [[-36, -30, 5], [38, 24, 6], [30, -36, 4], [-36, 30, 4]]) shape(() => x.arc(a, b, c, 0, 7), 2); hi(() => x.ellipse(-6, -7, 7, 4, -.6, 0, 7)); });
  draw(S.puff, () => {
    const c = [[0, 6, 26], [-20, 8, 17], [21, 6, 17], [-9, -14, 20], [13, -12, 18], [0, 20, 18]];
    for (const [col, e] of [['#f0f', 3], ['#f00', -2]]) { x.fillStyle = col; for (const [a, b, r] of c) { x.beginPath(); x.arc(a, b, r + e, 0, 7); x.fill(); } }
    x.fillStyle = 'rgb(255,150,0)'; for (const [a, b, r] of [[-11, -18, 13], [11, -17, 10], [-22, 2, 8]]) { x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); } });
  draw(S.soft, () => { const g = x.createRadialGradient(0, 0, 0, 0, 0, 46); g.addColorStop(0, 'rgb(255,255,0)'); g.addColorStop(.16, 'rgb(235,120,0)'); g.addColorStop(.34, 'rgb(130,0,0)'); g.addColorStop(.7, 'rgb(32,0,0)'); g.addColorStop(1, 'rgb(0,0,0)'); x.fillStyle = g; x.fillRect(-48, -48, 96, 96); });
  draw(S.ring, () => { x.strokeStyle = '#f00'; x.lineWidth = 8; x.beginPath(); x.arc(0, 0, 36, 0, 7); x.stroke(); hiLine(() => x.arc(0, 0, 36, 0, 7), 3); });
  draw(S.flower, () => { for (let i = 0; i < 5; i++) { x.save(); x.rotate(i * Math.PI * .4); shape(() => x.ellipse(0, -23, 13, 19, 0, 0, 7), 4); hi(() => x.ellipse(-3, -27, 4, 9, 0, 0, 7)); x.restore(); } x.fillStyle = '#f0f'; x.beginPath(); x.arc(0, 0, 8, 0, 7); x.fill(); });
  draw(S.rock, () => { shape(poly([[-8, -36], [20, -30], [36, -2], [24, 28], [-10, 34], [-34, 12], [-30, -18]])); hi(poly([[-8, -28], [14, -24], [4, -4], [-20, 2], [-24, -14]])); });
  draw(S.streak, () => { const g = x.createLinearGradient(0, -48, 0, 48); g.addColorStop(0, '#f00'); g.addColorStop(.7, '#f00'); g.addColorStop(1, '#000'); x.fillStyle = g; x.beginPath(); x.moveTo(0, -46); x.quadraticCurveTo(9, -26, 0, 46); x.quadraticCurveTo(-9, -26, 0, -46); x.fill(); hiLine(() => { x.moveTo(0, -36); x.lineTo(0, 0); }, 3); });
  draw(S.bubble, () => { x.fillStyle = 'rgb(60,0,0)'; x.beginPath(); x.arc(0, 0, 34, 0, 7); x.fill(); x.strokeStyle = '#f00'; x.lineWidth = 5; x.stroke(); hiLine(() => x.arc(0, 0, 25, 3.5, 4.6), 6); hi(() => x.arc(14, 15, 4, 0, 7)); });
  // our own letterforms (a bell, a tide mark, a beacon, a knot) drawn as brush strokes
  const rune = (i, f) => draw(i, () => { x.strokeStyle = '#f00'; x.lineWidth = 10; x.beginPath(); f(); x.stroke(); hiLine(f, 4); });
  rune(S.runeA, () => { x.moveTo(-20, 22); x.quadraticCurveTo(-18, -34, 0, -36); x.quadraticCurveTo(18, -34, 20, 22); x.moveTo(-30, 22); x.lineTo(30, 22); x.moveTo(0, 6); x.lineTo(0, 38); });
  rune(S.runeB, () => { x.moveTo(-30, -14); x.quadraticCurveTo(-14, -34, 0, -14); x.quadraticCurveTo(14, 6, 30, -14); x.moveTo(-24, 34); x.lineTo(4, 2); x.moveTo(12, 34); x.lineTo(24, 16); });
  rune(S.runeC, () => { x.moveTo(-17, 36); x.lineTo(-6, -8); x.lineTo(6, -8); x.lineTo(17, 36); x.moveTo(-27, -16); x.quadraticCurveTo(0, -46, 27, -16); x.moveTo(-30, 14); x.lineTo(-19, 14); x.moveTo(19, 14); x.lineTo(30, 14); });
  rune(S.runeD, () => { x.moveTo(-28, -28); x.lineTo(22, 28); x.moveTo(26, -30); x.quadraticCurveTo(-30, 0, -20, 34); x.moveTo(6, -36); x.lineTo(30, -10); });
  draw(S.salt, () => { shape(poly([[0, -34], [29, -17], [29, 17], [0, 34], [-29, 17], [-29, -17]])); hi(poly([[0, -27], [23, -14], [0, 0], [-23, -14]])); });
  draw(S.page, () => { shape(poly([[-26, -36], [30, -30], [24, 36], [-30, 30]]), 5); x.strokeStyle = '#f0f'; x.lineWidth = 3; for (let i = 0; i < 5; i++) { x.beginPath(); x.moveTo(-17, -20 + i * 11); x.lineTo(10 + (i * 7 % 9), -16 + i * 11); x.stroke(); } });
  draw(S.cloth, () => { shape(poly([[-30, -24], [-6, -30], [24, -34], [30, -6], [16, 6], [26, 28], [-4, 22], [-24, 34], [-18, 6]]), 5); hi(poly([[-24, -20], [-4, -25], [2, 0], [-14, 6]])); });
  draw(S.arc, () => { x.strokeStyle = '#f00'; x.lineWidth = 9; x.beginPath(); x.arc(0, 26, 46, -2.2, -.94); x.stroke(); x.lineWidth = 6; x.beginPath(); x.arc(0, 26, 28, -2.1, -1.04); x.stroke(); hiLine(() => x.arc(0, 26, 46, -2.1, -1.04), 4); });
  draw(S.sliver, () => { shape(() => { x.moveTo(-40, 14); x.quadraticCurveTo(0, -46, 40, 14); x.quadraticCurveTo(0, -18, -40, 14); }, 0); hi(() => { x.moveTo(-26, 0); x.quadraticCurveTo(0, -36, 26, 0); x.quadraticCurveTo(0, -24, -26, 0); }); });
  draw(S.doze, () => { const spiral = (a0, a1) => () => { for (let a = a0; a < a1; a += .2) x.lineTo(Math.cos(a) * a * 2.7, Math.sin(a) * a * 2.7); }; x.strokeStyle = '#f00'; x.lineWidth = 9; x.beginPath(); spiral(0, 12)(); x.stroke(); hiLine(spiral(6, 11), 3); });
  draw(S.mote, () => { shape(star(4, 34, 15, Math.PI / 4), 0); shape(star(4, 24, 13), 0); hi(() => x.arc(0, 0, 12, 0, 7)); });
  draw(S.rivet, () => { shape(() => x.arc(0, 0, 30, 0, 7)); hi(() => x.ellipse(-9, -10, 11, 8, -.7, 0, 7)); });
  draw(S.tooth, () => { shape(() => { x.moveTo(-22, -30); x.quadraticCurveTo(0, -40, 22, -30); x.quadraticCurveTo(18, 10, 0, 42); x.quadraticCurveTo(-18, 10, -22, -30); }); hi(() => { x.moveTo(-14, -26); x.quadraticCurveTo(-4, -30, 0, -28); x.quadraticCurveTo(-2, 0, -2, 20); x.quadraticCurveTo(-12, 0, -14, -26); }); });
  draw(S.scratch, () => { shape(() => { x.moveTo(-10, -46); x.quadraticCurveTo(14, 0, 4, 46); x.quadraticCurveTo(2, 0, -10, -46); }, 0); });
  draw(S.leaf, () => { shape(() => { x.moveTo(0, -42); x.quadraticCurveTo(22, -8, 0, 40); x.quadraticCurveTo(-22, -8, 0, -42); }); hiLine(() => { x.moveTo(0, -30); x.lineTo(0, 24); }, 3); });
  draw(S.thorn, () => { shape(() => { x.moveTo(6, -44); x.quadraticCurveTo(14, 8, 18, 36); x.lineTo(-16, 36); x.quadraticCurveTo(-8, -4, 6, -44); }); hi(() => { x.moveTo(3, -26); x.quadraticCurveTo(0, 6, -2, 30); x.lineTo(-10, 30); x.quadraticCurveTo(-6, 0, 3, -26); }); });
  draw(S.curl, () => { const f = () => { x.moveTo(-42, 22); x.bezierCurveTo(-6, 22, 34, 14, 30, -12); x.bezierCurveTo(26, -34, -2, -28, 4, -10); }; x.strokeStyle = '#f00'; x.lineWidth = 8; x.beginPath(); f(); x.stroke(); hiLine(f, 3); });
  draw(S.knot, () => { shape(star(3, 40, 14), 5); hi(() => x.arc(0, 0, 8, 0, 7)); });
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.NoColorSpace; t.flipY = false; t.generateMipmaps = true;
  t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter;
  return t;
}
