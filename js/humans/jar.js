// What Honest Penny & Co. keep their stories in.
import * as THREE from 'three';
import { V, lerp } from './kit.js';
import { shade } from './body.js';
import { PAL } from '../core/toon.js';

const TAU = Math.PI * 2, BR = PAL.brass;
/** A glass jar with a story in it: warm light below, cork and wax above, a label with a price. put(x, y, z): from the middle of the jar. */
export function buildJar(sc, put, w, hue, k = 1) {
  const n = 12, o = put(0, 0, 0), up = put(0, 1, 0).sub(o), f = put(0, 0, 1).sub(o), c = new THREE.Color(hue), pale = c.clone().lerp(new THREE.Color(0xffffff), 0.62).getHex(), glass = 0xcfe8ea;
  const R = [[-0.074, 0.03], [-0.076, 0.044], [-0.068, 0.05], [0.004, 0.051], [0.04, 0.049], [0.058, 0.038], [0.064, 0.033]]; sc.lathe(o, up, f, [[-0.0765, 1e-4], ...R].map((r) => r.map((v) => v * k)), { n, col: (i, j) => (i > 4 ? glass : i === 4 ? pale : i < 2 ? shade(hue, 0.8) : j % 6 === 1 ? 0xffffff : hue), w }); // the light fills it to the shoulder
  sc.lathe(o, up, f, [[0.062, 0.035], [0.064, 0.041], [0.08, 0.041], [0.082, 0.034], [0.092, 0.031], [0.096, 1e-4]].map((r) => r.map((v) => v * k)), { n, col: (i) => (i < 3 ? BR : 0xb98a5a), w });
  sc.grid(3, 9, (i, j) => { const a = lerp(-0.2, TAU - 0.2, j / 8), r = 0.0525 * k; return put(Math.sin(a) * r, [-0.056, -0.02, 0.012][i] * k, Math.cos(a) * r); }, { closed: false, layer: 'glow', ink: false, w, col: (i, j) => (j % 4 === 3 ? pale : hue), out: (i, j) => null });
  sc.grid(2, 5, (i, j) => { const a = lerp(-0.62, 0.62, j / 4), r = 0.0545 * k; return put(Math.sin(a) * r, (i ? 0.026 : -0.032) * k, Math.cos(a) * r); }, { closed: false, w, ink: false, col: 0xfdf4dc, out: (i, j) => f }); sc.lathe(put(0, 0.004 * k, 0.055 * k), f, up, [[0, 0.0125 * k], [0.0012, 0.0125 * k], [0.0014, 0.0045 * k]], { n: 9, col: 0xc8402f, w, ink: false });
}
