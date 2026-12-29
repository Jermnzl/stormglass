// Painted boards and written pages for the company and its town: every word on one sheet of canvas, every board one mesh. add(text, x, y, z, ry, width, height, style): (x, y, z) the middle of its face.
// styles: 'wood' cream on oak, 'red' cream on red, 'gold' dark on gold, 'mustard' brown on mustard, 'old' nearly gone
import * as THREE from 'three';
import { toon } from '../core/toon.js';

const STYLE = { wood: ['#5a3a22', '#f3e4bf', '#8a5c34'], red: ['#8c2f2a', '#fbeccb', '#c8604a'], gold: ['#e6b04a', '#4a2a12', '#fbe08a'], mustard: ['#c98f22', '#3a2212', '#eec05a'], old: ['#6a4c34', '#8f6e4c', '#5a3e28'] };
export function createSigns(N = 1024) {
  const list = [];
  return {
    list, add(text, x, y, z, ry, w, h, style = 'wood') { list.push({ text, x, y, z, ry, w, h, style, rx: 0 }); },
    /** The order book, open where it matters: lies on a slope rx. draw(c, [x, y, w, h]): what is written in it. */ page(x, y, z, ry, rx, w, h, draw = page) { list.push({ text: '', page: draw, x, y, z, ry, rx, w, h, style: 'wood' }); },
    build(U, material) {
      if (!list.length || typeof document === 'undefined') return null; const cv = document.createElement('canvas'); cv.width = cv.height = N; /* N: the sheet, in pixels a side */ const c = cv.getContext('2d'), P = [], UV = [], ix = []; let x = 0, y = 0, row = 0; const seen = new Map(), q = new THREE.Quaternion(), v = new THREE.Vector3(), E = new THREE.Euler();
      for (const s of list) {
        const key = s.text + s.style + s.page + (s.w / s.h).toFixed(1); let a = seen.get(key);
        if (!a) { const ph = s.page ? 330 : s.w / s.h < 1.4 ? 96 : 72, pw = Math.min(N - 4, Math.round((ph * s.w) / s.h)); if (x + pw + 4 > N) { x = 0; y += row + 4; row = 0; } a = [x + 1, y + 1, pw, ph]; x += pw + 4; row = Math.max(row, ph); seen.set(key, a); (s.page || board)(c, a, s); }
        const i = P.length / 3, [ax, ay, w, h] = a; q.setFromEuler(E.set(s.rx - (s.page ? Math.PI / 2 : 0), s.ry, 0, 'YXZ')); for (const [u, t] of [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]]) { v.set(u * s.w, t * s.h, 0.012).applyQuaternion(q); P.push(s.x + v.x, s.y + v.y, s.z + v.z); UV.push((ax + (u + 0.5) * w) / N, 1 - (ay + (0.5 - t) * h) / N); } ix.push(i, i + 1, i + 2, i, i + 2, i + 3);
      }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2)); g.setIndex(ix); g.computeVertexNormals(); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter;
      const m = new THREE.Mesh(g, material?.(t) || new THREE.MeshBasicMaterial({ map: t, color: 0xb9b2c4 })); m.name = 'boards'; m.matrixAutoUpdate = false; void toon; return m;
    },
  };
}
function board(c, [x, y, w, h], s) { const [bg, fg, edge] = STYLE[s.style]; c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.fillStyle = bg; c.fillRect(x, y, w, h); c.globalAlpha = 0.13; c.fillStyle = '#000'; for (let i = 0; i < 7; i++) c.fillRect(x, y + (h * (i + 0.5)) / 7 + ((i * 37) % 5), w, 1.6); c.globalAlpha = 1; c.strokeStyle = edge; c.lineWidth = h * 0.07; c.strokeRect(x + h * 0.06, y + h * 0.06, w - h * 0.12, h - h * 0.12); let f = h * 0.6; c.font = `800 ${f}px Georgia, serif`; const k = Math.min(1, (w * 0.86) / c.measureText(s.text).width); f *= k; c.font = `800 ${f}px Georgia, serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = fg; c.fillText(s.text, x + w / 2, y + h * 0.54); c.restore(); }
function page(c, [x, y, w, h]) {
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.fillStyle = '#f2e6c6'; c.fillRect(x, y, w, h); c.fillStyle = '#d9c79c'; c.fillRect(x + w / 2 - 3, y, 6, h); c.globalAlpha = 0.18; for (let i = 0; i < 16; i++) { c.fillStyle = '#5a7aa0'; c.fillRect(x + 14, y + 34 + (i * h) / 17, w - 28, 1.2); } c.globalAlpha = 1; c.fillStyle = '#3a2418'; c.textBaseline = 'alphabetic';
  const L = x + 22, R = x + w / 2 + 18, k = h / 330; c.font = `700 ${22 * k}px Georgia, serif`; c.fillText('Order Book', L, y + 28 * k); c.font = `italic ${15 * k}px Georgia, serif`; ['One rhyme, about ice', 'One recipe (soup)', 'Every battle he won', 'One goat, how it got its name', 'A summer, 9 weeks', 'The end of a tune', 'Why the door is blue', 'Two weddings, one cake', 'What Mother said', 'One smell of rain'].forEach((t, i) => { c.fillText(t, L, y + (58 + i * 26) * k); c.fillText(`${[40, 5, 900, 12, 80, 6, 3, 55, 70, 2][i]} s.`, x + w / 2 - 52 * k, y + (58 + i * 26) * k); });
  c.font = `700 ${19 * k}px Georgia, serif`; c.fillText('Bought:', R, y + 62 * k); c.font = `700 ${23 * k}px Georgia, serif`; c.fillText('one ladder,', R, y + 98 * k); c.fillText('for the moon.', R, y + 128 * k); c.fillText('In six pieces.', R, y + 158 * k); c.strokeStyle = '#3a2418'; c.lineWidth = 2.4 * k; for (let i = 0; i < 6; i++) { const a = R + (8 + i * 38) * k, b = y + 252 * k; c.beginPath(); c.moveTo(a, b - 34 * k); c.lineTo(a, b + 34 * k); c.moveTo(a + 26 * k, b - 34 * k); c.lineTo(a + 26 * k, b + 34 * k); c.moveTo(a, b); c.lineTo(a + 26 * k, b); c.stroke(); } c.strokeStyle = '#a8322a'; c.lineWidth = 3 * k; c.beginPath(); c.ellipse(R + 82 * k, y + 116 * k, 104 * k, 66 * k, -0.06, 0, 7); c.stroke(); c.restore();
}
