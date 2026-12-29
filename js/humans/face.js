// Anime faces: a painted atlas (eyes, brows, mouths) on a decal that hugs the head, swapped by UV for blinks, talk and moods.
import * as THREE from 'three';
import { toon, veil } from '../core/toon.js';
import { V, table } from './kit.js';

const HEAD = table([ // y (chin 0, crown 1): half width, front z, back z
  [0, 0.035, 0.335, 0.24], [0.04, 0.115, 0.362, 0.13], [0.11, 0.2, 0.376, 0], [0.2, 0.288, 0.383, -0.14], [0.3, 0.352, 0.386, -0.27], [0.42, 0.39, 0.39, -0.37],
  [0.55, 0.402, 0.392, -0.425], [0.68, 0.39, 0.378, -0.43], [0.8, 0.345, 0.328, -0.39], [0.9, 0.262, 0.236, -0.3], [0.97, 0.145, 0.115, -0.18], [1, 0.012, -0.02, -0.045],
]);

/** What a face has when you see it from the side: chin, the dip under the lip, two lips, the dip under the nose, the bridge between the eyes. y, and how far in front of HEAD it lies. In between it runs straight, as the rows of headShape() do. */
export const SIDE_ON = [[0, -0.034], [0.022, -0.008], [0.062, 0.006], [0.098, -0.008], [0.118, 0.002], [0.134, -0.007], [0.154, 0.004], [0.192, -0.006], [0.235, 0.004], [0.3, -0.006], [0.37, -0.022], [0.46, -0.004], [0.56, 0]];
const sideOn = (y) => { let i = 1; while (i < SIDE_ON.length - 1 && y > SIDE_ON[i][0]) i++; const [a, p] = SIDE_ON[i - 1], [b, q] = SIDE_ON[i]; return p + (q - p) * Math.min(1, Math.max(0, (y - a) / (b - a))); };

/** Head surface in root space. o: { y (chin height), z, hd (head height), fw (width factor), jaw (extra jaw width) } */
export class Head {
  constructor({ y, z = 0, hd, fw = 1, jaw = 0 }) { Object.assign(this, { y, z, hd, fw, jaw }); this.c = V(0, y + 0.5 * hd, z - 0.02 * hd); }
  row(y) { const [w, f, b] = HEAD(Math.min(1, Math.max(0, y))), j = 1 + this.jaw * Math.exp(-(((y - 0.13) / 0.12) ** 2)); return [w * this.fw * j, f, b]; }
  /** a: azimuth radians (0 = front, + = person's left), y: 0..1 */
  surf(a, y) {
    const [w, f0, b] = this.row(y), c = Math.cos(a), f = c > 0 ? f0 + sideOn(y) * c ** 6 : f0, m = (f + b) / 2 + (f - b) * 0.06, z = c > 0 ? m + (f - m) * Math.pow(c, 0.8) : m + (m - b) * c;
    return V(w * Math.sin(a) * this.hd, this.y + y * this.hd, this.z + z * this.hd);
  }
  /** Scalp space for hair: like surf but falls straight below the cheeks instead of following the jaw. off is in head heights. */
  hair(a, y, off = 0) {
    const p = this.surf(a, Math.max(y, 0.44)); p.y = this.y + y * this.hd;
    const n = V(Math.sin(a), 0, Math.cos(a)); if (y > 0.6) { n.copy(p).sub(this.c).normalize(); }
    return p.addScaledVector(n, off * this.hd);
  }
  /** Like hair(), but hugging the nape and the back of the jaw: for hair combed up or tied back. */
  skull(a, y, off = 0) { if (y > 0.44) return this.hair(a, y, off); return this.surf(a, y).addScaledVector(V(Math.sin(a), -0.35 * (1 - y / 0.44), Math.cos(a)).normalize(), off * this.hd); }
  /** The scalp straight out from the middle of the head along the unit vector `u`, lifted by off head heights. */
  scalp(u, off = 0) {
    let lo = 0, hi = this.hd; const p = V();
    for (let k = 0; k < 14; k++) {
      const r = (lo + hi) / 2; p.copy(this.c).addScaledVector(u, r); const y = (p.y - this.y) / this.hd, [w, f, b] = this.row(y), s = p.x / this.hd / w, c = Math.sqrt(Math.max(0, 1 - s * s)), m = (f + b) / 2 + (f - b) * 0.06, z = (p.z - this.z) / this.hd;
      if (y > 0 && y < 1 && Math.abs(s) < 1 && z < m + (f - m) * c ** 0.8 && z > m - (m - b) * c) lo = r; else hi = r;
    }
    return p.copy(this.c).addScaledVector(u, lo + off * this.hd);
  }
  /** Point on the front of the face at planar (x, y) in head heights, lifted by off metres. */
  front(x, y, off = 0) {
    const [w] = this.row(y), a = Math.asin(Math.max(-0.98, Math.min(0.98, x / w))), p = this.surf(a, y);
    p.x = x * this.hd; return p.addScaledVector(V(Math.sin(a) * 0.7, 0, Math.cos(a)).normalize(), off);
  }
  /** Shading normal that keeps faces clean: one smooth ball. */
  ball = (p, n) => { const k = 1 / this.hd; const z = (p.z - this.c.z) * k; n.set(p.x * k * 0.92, (p.y - this.c.y) * k * 0.42 + 0.1, z * 1.05 + 0.16 * Math.max(0, z)).normalize(); };
}

const EYES = ['open', 'half', 'closed', 'happy', 'fierce', 'sad', 'wide', 'smug'], BROWS = ['calm', 'angry', 'sad', 'raised'];
const MOUTHS = ['smile', 'flat', 'talkA', 'talkO', 'grin', 'frown', 'smirk', 'grit'];
const W = 1024, CW = 512, EH = 204, BH = 64, MW = 128, MH = 80;
const E = { x0: -0.34, x1: 0.34, y0: 0.228, y1: 0.499 }, B = { x0: -0.34, x1: 0.34, y0: 0.49, y1: 0.575 }, M = { x0: -0.085, x1: 0.085, y0: 0.082, y1: 0.188 };

/** Expression = [eyes, brows, mouth] */
export const EXPR = {
  neutral: ['open', 'calm', 'flat'], happy: ['open', 'raised', 'smile'], joy: ['happy', 'raised', 'grin'], angry: ['fierce', 'angry', 'frown'], fierce: ['fierce', 'angry', 'grin'],
  sad: ['sad', 'sad', 'frown'], shock: ['wide', 'raised', 'talkO'], smug: ['smug', 'raised', 'smirk'], pain: ['closed', 'sad', 'grit'], asleep: ['closed', 'calm', 'flat'], effort: ['fierce', 'angry', 'grit'],
  merry: ['open', 'raised', 'grin'], dry: ['smug', 'calm', 'smirk'], laugh: ['happy', 'calm', 'grin'], yawn: ['closed', 'raised', 'talkO'], weary: ['half', 'sad', 'flat'],
};

function drawEyes(g, f, state, s) { // g is scaled so 1 unit = one head height; y up
  const e = f.eye, open = { open: 1, half: 0.5, fierce: 0.8, sad: 0.8, wide: 1.1, smug: 0.62 }[state], ink = f.lash || '#1b1520';
  for (const sd of [-1, 1]) {
    const w = e.w, h = e.h, cy = e.cy ?? 0.362, cx = e.cx ?? 0.178, X = (u) => sd * (cx + (u - 0.5) * w), tilt = e.tilt || 0;
    const yi = cy - h * 0.12 - tilt * 0.4, yo = cy + h * 0.02 + tilt, top = cy + h * 0.5 * (open ?? 1) + (open < 1 ? -h * 0.02 : 0), bot = cy - h * 0.48;
    g.lineCap = g.lineJoin = 'round'; g.strokeStyle = g.fillStyle = ink;
    if (state === 'closed' || state === 'happy') {
      const d = state === 'happy' ? 1 : -1, y = state === 'happy' ? cy - h * 0.18 : cy - h * 0.12, L = f.lashW || 0.02;
      g.beginPath(); g.moveTo(X(0.02), y); g.quadraticCurveTo(X(0.5), y + d * h * 0.62, X(1.02), y + (d < 0 ? 0.012 : 0)); g.quadraticCurveTo(X(0.5), y + d * h * 0.62 + (d > 0 ? L * 1.9 : -L * 1.5), X(0.02), y); g.closePath();
      g.lineWidth = 0.006; g.stroke(); g.fill();
      if (d < 0 && f.lashes) for (const u of [0.72, 0.88, 1.0]) { g.lineWidth = 0.008; g.beginPath(); g.moveTo(X(u), y - h * 0.2 * (1.05 - u)); g.lineTo(X(u + 0.1), y - h * 0.12 - 0.012); g.stroke(); }
    } else {
      const inner = state === 'fierce' ? -h * 0.2 : state === 'sad' ? h * 0.1 : 0, outer = state === 'sad' ? -h * 0.24 : state === 'fierce' ? h * 0.05 : 0;
      const round = e.round ?? 1.12, t1 = cy + (top - cy) * round * 1.22 + inner, t2 = cy + (top - cy) * round * 1.16 + outer + tilt * 0.6;
      const lid = (dy = 0) => { g.moveTo(X(0), yi + dy * 0.2); g.bezierCurveTo(X(0.1), t1 + dy, X(0.7), t2 + dy, X(1), yo + dy * 0.6 + outer * 0.3); };
      g.save(); g.beginPath(); lid(); g.bezierCurveTo(X(0.93), bot - h * 0.06, X(0.3), bot - h * 0.06, X(0), yi); g.closePath(); g.fillStyle = f.white || '#fbfdfb'; g.fill(); g.clip();
      // iris: tall, dark crown, bright foot
      const iw = e.iw * 0.5, ih = e.ih * 0.5 * (state === 'wide' ? 0.8 : 1), ix = sd * (cx - 0.006), iy = cy - h * 0.0 + (state === 'smug' ? h * 0.05 : 0), k = state === 'wide' ? 0.8 : 1;
      const grd = g.createLinearGradient(0, iy + ih, 0, iy - ih); f.iris.forEach((c, i) => grd.addColorStop([0.05, 0.5, 0.95][i], c));
      g.fillStyle = f.iris[0]; g.beginPath(); g.ellipse(ix, iy, iw * k, ih, 0, 0, 7); g.fill();
      g.fillStyle = grd; g.beginPath(); g.ellipse(ix, iy - 0.002, iw * k * 0.86, ih * 0.9, 0, 0, 7); g.fill();
      g.fillStyle = f.pupil || '#120f18'; g.beginPath(); g.ellipse(ix, iy + ih * 0.08, iw * k * (f.slit ? 0.2 : 0.42), ih * 0.46, 0, 0, 7); g.fill();
      if (f.shard) { g.strokeStyle = '#e9fffb'; g.lineWidth = 0.005; for (const [a, b] of [[-0.8, -0.3], [0.1, -0.75], [0.75, -0.25]]) { g.beginPath(); g.moveTo(ix, iy); g.lineTo(ix + a * iw, iy + b * ih); g.stroke(); } }
      g.fillStyle = f.iris[2]; g.globalAlpha = 0.85; g.beginPath(); g.ellipse(ix, iy - ih * 0.56, iw * k * 0.5, ih * 0.2, 0, 0, 7); g.fill(); g.globalAlpha = 1;
      g.fillStyle = 'rgba(40,40,80,.30)'; g.beginPath(); lid(); g.lineTo(X(1), yo - h * 0.02); g.bezierCurveTo(X(0.7), t2 - h * 0.24, X(0.1), t1 - h * 0.24, X(0), yi - h * 0.05); g.closePath(); g.fill();
      if (!f.dull) { g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(ix - iw * 0.36, iy + ih * 0.42, iw * 0.36, ih * 0.27, 0.35, 0, 7); g.fill(); }
      g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(ix + iw * 0.42, iy - ih * 0.4, iw * 0.16, ih * 0.12, 0, 0, 7); g.fill();
      g.restore();
      // upper lash: thick, tapering inward, winged outward
      const L = f.lashW || 0.02, wing = f.wing ?? 0.03; g.fillStyle = ink; g.beginPath(); lid();
      g.lineTo(X(1) + sd * wing, yo + outer * 0.3 + wing * (f.wingUp ?? 0.55)); g.bezierCurveTo(X(0.78), t2 + L * 1.5, X(0.12), t1 + L * 1.35, X(0) - sd * 0.004, yi); g.closePath(); g.fill();
      if (f.lashes) { g.strokeStyle = ink; g.lineWidth = 0.008; for (const [u, q] of [[0.96, 0.03], [0.86, 0.034]]) { g.beginPath(); g.moveTo(X(u), yo + h * (1 - u) * 1.5); g.lineTo(X(u) + sd * q, yo + h * (1 - u) * 1.5 + q * 0.75); g.stroke(); } }
      // lower lash and fold
      g.strokeStyle = ink; g.lineWidth = 0.007; g.beginPath(); g.moveTo(X(1), yo + outer * 0.3); g.quadraticCurveTo(X(0.86), bot + h * 0.02, X(0.5), bot - 0.002); g.stroke();
      g.strokeStyle = f.crease || 'rgba(120,60,50,.65)'; g.lineWidth = 0.006; g.beginPath(); g.moveTo(X(0.2), cy + (top - cy) * 1.02 + inner * 0.7 + 0.03); g.quadraticCurveTo(X(0.62), Math.max(t1, t2) * 0.5 + top * 0.5 + 0.02, X(1.02), yo + outer * 0.4 + 0.034); g.stroke();
      if (f.liner) { g.strokeStyle = f.liner; g.lineWidth = 0.013; g.beginPath(); g.moveTo(X(1.02), yo - 0.006); g.quadraticCurveTo(X(0.9), bot - 0.004, X(0.55), bot - 0.013); g.stroke(); }
      if (f.bags) { g.strokeStyle = f.crease; g.lineWidth = 0.007; g.beginPath(); g.moveTo(X(0.1), bot - 0.012); g.quadraticCurveTo(X(0.5), bot - 0.045, X(0.95), bot - 0.006); g.stroke(); }
    }
    if (f.wrinkles) { g.strokeStyle = f.crease; g.lineWidth = 0.006; for (const q of [-0.03, 0, 0.03]) { g.beginPath(); g.moveTo(X(1.12), cy + q * 0.5 - 0.02); g.lineTo(X(1.3), cy + q * 1.5 - 0.02); g.stroke(); } }
    if (f.blush) { g.save(); g.translate(sd * 0.235, 0.262); g.scale(1, 0.5); const r = g.createRadialGradient(0, 0, 0, 0, 0, 0.075); r.addColorStop(0, f.blush); r.addColorStop(0.55, f.blush); r.addColorStop(1, f.blush.replace(/[\d.]+\)$/, '0)')); g.fillStyle = r; g.beginPath(); g.arc(0, 0, 0.075, 0, 7); g.fill(); g.restore(); }
    if (f.freckles) { g.fillStyle = f.freckles; for (const [x, y] of [[0.13, 0.268], [0.165, 0.25], [0.2, 0.272], [0.235, 0.252], [0.1, 0.25]]) { g.beginPath(); g.arc(sd * x, y, 0.006, 0, 7); g.fill(); } }
  }
  f.mark?.(g);
  g.strokeStyle = f.noseCol || 'rgba(130,60,50,.8)'; g.lineWidth = 0.008; g.beginPath(); g.moveTo(-0.012, 0.243); g.quadraticCurveTo(0.004, 0.234, 0.014, 0.246); g.stroke();
}
function drawBrows(g, f, state) {
  const b = f.brow || {}, th = b.th || 0.02, len = b.w || 0.2, y0 = 0.535 + (b.y || 0); g.fillStyle = b.col || f.lash || '#222';
  const [dy, inn, out, arch] = { calm: [0, 0, 0, 0.018], angry: [-0.012, -0.022, 0.014, 0.004], sad: [0, 0.02, -0.02, 0.006], raised: [0.014, 0, 0, 0.024] }[state];
  for (const sd of [-1, 1]) {
    const cx = 0.178, X = (u) => sd * (cx + (u - 0.5) * len), y = y0 + dy + (sd > 0 && b.quirk && state !== 'angry' ? b.quirk : 0), t = b.tilt || 0; // quirk: the left one always sits a little higher
    g.beginPath(); g.moveTo(X(0), y + inn - th * 0.45); g.quadraticCurveTo(X(0.55), y + arch - th * 0.5 + t * 0.5, X(1.02), y + out + t); g.quadraticCurveTo(X(0.55), y + arch + th * 0.75 + t * 0.5, X(0.0), y + inn + th * 0.55); g.closePath(); g.fill();
  }
}
function drawMouth(g, f, state) {
  const ink = f.lipInk || '#6b2a30', y = 0.137, w = (f.mouthW || 0.055) * 1.16; g.strokeStyle = ink; g.lineCap = g.lineJoin = 'round'; g.lineWidth = f.mouthL || 0.0105;
  const line = (...q) => { g.beginPath(); g.moveTo(q[0], q[1]); g.quadraticCurveTo(q[2], q[3], q[4], q[5]); g.stroke(); };
  const cave = (path, teeth) => { g.fillStyle = '#7a2230'; g.beginPath(); path(); g.closePath(); g.fill(); g.save(); g.clip(); g.fillStyle = '#e0777c'; g.beginPath(); g.ellipse(0, y - 0.04, w * 0.6, 0.022, 0, 0, 7); g.fill(); if (teeth) { g.fillStyle = '#fff'; g.fillRect(-0.1, y + teeth, 0.2, 0.06); } g.restore(); g.beginPath(); path(); g.closePath(); g.stroke(); };
  if (state === 'smile') line(-w, y + 0.008, 0, y - 0.024, w, y + 0.008);
  else if (state === 'flat') line(-w * 0.78, y + 0.002, 0, y - 0.009, w * 0.78, y + 0.002);
  else if (state === 'frown') line(-w * 0.75, y - 0.012, 0, y + 0.018, w * 0.75, y - 0.012);
  else if (state === 'smirk') line(-w * 0.7, y - 0.006, w * 0.3, y - 0.02, w * 1.05, y + 0.018);
  else if (state === 'talkA') cave(() => { g.moveTo(-w * 0.7, y + 0.01); g.quadraticCurveTo(0, y + 0.018, w * 0.7, y + 0.01); g.quadraticCurveTo(0, y - 0.052, -w * 0.7, y + 0.01); }, 0.006);
  else if (state === 'talkO') cave(() => { g.ellipse(0, y - 0.004, w * 0.46, 0.03, 0, 0, 7); });
  else if (state === 'grin') { cave(() => { g.moveTo(-w * 1.15, y + 0.018); g.quadraticCurveTo(0, y + 0.004, w * 1.15, y + 0.018); g.quadraticCurveTo(w * 0.7, y - 0.05, 0, y - 0.05); g.quadraticCurveTo(-w * 0.7, y - 0.05, -w * 1.15, y + 0.018); }, -0.008); if (f.gap) { g.fillStyle = '#7a2230'; g.fillRect(-0.007, y - 0.008, 0.014, 0.02); } } else if (state === 'grit') {
    g.fillStyle = '#fff'; g.beginPath(); g.roundRect(-w * 0.85, y - 0.016, w * 1.7, 0.032, 0.012); g.fill(); g.stroke(); g.lineWidth = 0.005; g.beginPath(); g.moveTo(-w * 0.85, y); g.lineTo(w * 0.85, y); for (const x of [-0.5, 0, 0.5]) { g.moveTo(w * x, y - 0.014); g.lineTo(w * x, y + 0.014); } g.stroke();
  }
  if (f.lines) { g.strokeStyle = f.crease; g.lineWidth = 0.006; for (const s of [-1, 1]) line(s * 0.062, y + 0.045, s * 0.08, y + 0.02, s * 0.074, y - 0.01); }
}

const cache = new Map();
function atlas(key, f, scale) {
  let c = cache.get(key); if (c) { c.n++; return c.tex; }
  const cv = document.createElement('canvas'); cv.width = cv.height = Math.round(W * scale); const g = cv.getContext('2d');
  const cell = (px, py, pw, ph, R, fn) => { g.save(); g.scale(scale, scale); g.beginPath(); g.rect(px + 1, py + 1, pw - 2, ph - 2); g.clip(); g.translate(px, py + ph); g.scale(pw / (R.x1 - R.x0), -ph / (R.y1 - R.y0)); g.translate(-R.x0, -R.y0); fn(); g.restore(); };
  EYES.forEach((s, i) => cell((i % 2) * CW, (i >> 1) * EH, CW, EH, E, () => drawEyes(g, f, s)));
  BROWS.forEach((s, i) => cell((i % 2) * CW, 4 * EH + (i >> 1) * BH, CW, BH, B, () => drawBrows(g, f, s)));
  MOUTHS.forEach((s, i) => cell(i * MW, 4 * EH + 2 * BH, MW, MH, M, () => drawMouth(g, f, s)));
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  cache.set(key, c = { tex, n: 1 }); return tex;
}

/** The living face. set(expr), talk(bool), update(dt). */
export class Face {
  constructor(rig, head, f, key, quality) {
    this.f = f; this.key = key; this.base = f.rest || 'neutral'; this.expr = null; this.talking = false; this.lid = 0; /* how far the eyes have fallen shut, 0..1 */ this.gape = 0; /* and how far the mouth is open for a yawn */ this.t = Math.random() * 4; this.blinkAt = this.t + 1 + Math.random() * 3; this.mt = 0; this.shown = [];
    const tex = atlas(key, f, { low: 0.5, med: 0.75, high: 1 }[quality] || 0.75), pos = [], nor = [], uv = [], idx = [], inv = rig.bones.head; this.uvSpan = [];
    rig.root.updateMatrixWorld(true); const m = new THREE.Matrix4().copy(inv.matrixWorld).invert().multiply(rig.root.matrixWorld);
    const patch = (R, nx, ny, off) => {
      const s = pos.length / 3; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const p = head.front(R.x0 + (R.x1 - R.x0) * i / nx, R.y0 + (R.y1 - R.y0) * j / ny, off).applyMatrix4(m); pos.push(p.x, p.y, p.z); nor.push(0, 0.35, 0.94); uv.push(0, 0); }
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = s + j * (nx + 1) + i, c = a + nx + 1; idx.push(a, a + 1, c + 1, a, c + 1, c); }
      this.uvSpan.push([s, nx, ny]);
    };
    patch(E, 14, 4, 0.0022); patch(B, 12, 2, 0.003); patch(M, 4, 3, 0.0022);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', this.uv = new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
    const mat = toon(0xffffff, { map: tex, transparent: true, depthWrite: false, rim: 0, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.08 });
    mat.customProgramCacheKey = () => 'toon-face'; veil(mat, 0);
    this.mesh = new THREE.Mesh(g, mat); this.mesh.renderOrder = 1; rig.bones.head.add(this.mesh); this._apply();
  }
  /** near: how much of the cell is shown; less than 1 brings the picture closer (a yawn is a wide open "o"). */
  _cell(k, x, y, w, h, near = 1) {
    const id = x * 2000 + y + near * 0.5; if (this.shown[k] === id) return; this.shown[k] = id; if (near < 1) { x += w * (1 - near) / 2; y += h * (1 - near) * 0.52; w *= near; h *= near; }
    const [s, nx, ny] = this.uvSpan[k]; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) this.uv.setXY(s + j * (nx + 1) + i, (x + 1.5 + (w - 3) * i / nx) / W, 1 - (y + h - 1.5 - (h - 3) * j / ny) / W);
    this.uv.needsUpdate = true;
  }
  _apply(blink, mouth) {
    const [e, b, m] = EXPR[this.expr] || EXPR[this.clipExpr] || EXPR[this.base] || EXPR.neutral, i = EYES.indexOf(this.f.blind && e !== 'happy' ? 'closed' : blink && !['closed', 'happy'].includes(e) ? blink : e === 'open' && this.f.restEye ? this.f.restEye : e), j = BROWS.indexOf(b), q = MOUTHS.indexOf(mouth || m);
    this._cell(0, (i % 2) * CW, (i >> 1) * EH, CW, EH); this._cell(1, (j % 2) * CW, 4 * EH + (j >> 1) * BH, CW, BH); this._cell(2, q * MW, 4 * EH + 2 * BH, MW, MH, this.gape > 0.2 && MOUTHS[q] === 'talkO' ? 1 - 0.12 * Math.round(Math.min(1, this.gape) * 4) : 1);
  }
  update(dt) {
    this.t += dt; let blink = null; const d = this.t - this.blinkAt;
    if (d > 0) { if (d < 0.05 || (d > 0.11 && d < 0.16)) blink = 'half'; else if (d <= 0.11) blink = 'closed'; else this.blinkAt = this.t + (Math.random() < 0.18 ? 0.1 : 2 + Math.random() * 3.6); }
    if (this.lid > 0.72) blink = 'closed'; else if (this.lid > 0.3) blink ||= 'half'; let mouth = this.gape > 0.2 ? 'talkO' : null; if (this.talking && !mouth && this.lid < 0.6) { this.mt += dt; mouth = ['talkA', 'smile', 'talkO', 'talkA', 'flat', 'talkO', 'talkA', 'flat', 'smile'][Math.floor(this.mt * 8.5) % 9]; }
    this._apply(blink, mouth);
  }
  dispose() { const c = cache.get(this.key); if (c && --c.n <= 0) { c.tex.dispose(); cache.delete(this.key); } }
}
