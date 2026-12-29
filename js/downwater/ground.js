// The sand, and the rock where it breaks off: one mesh in pieces, its points pulled on to the very edge and the very foot of the Trench and the Cut, so that both are clean lines and not stairs.
import * as THREE from 'three';
import * as layout from './layout.js';
import { toon, groundRamp } from '../core/toon.js';
import { clamp, lerp, smooth, vnoise, patch } from '../world/util.js';
import { LAMPLIGHT } from './kit.js';

const C = (h) => new THREE.Color(h), { sand, trenchIn, cutIn, GARDEN } = layout;
const SAND = C(0xe8cc96), SAND2 = C(0xcaa878), GRAVEL = C(0xa89c94), ROCK = C(0x6f76a4), ROCK2 = C(0x474c80), PALE = C(0xbdb8b4), RUST = C(0xc89a72), WEED = C(0x7f9a6a), DARK = C(0x2a2c58);
export function createGround(sea, low) {
  const X0 = -158, X1 = 158, Z0 = -170, Z1 = 134, cell = low ? 4.2 : 3.2, nx = Math.ceil((X1 - X0) / cell), nz = Math.ceil((Z1 - Z0) / cell), W = nx + 1, n = W * (nz + 1), P = new Float32Array(n * 3), K = new Float32Array(n * 3);
  const inside = (x, z) => { const t = trenchIn(x, z), c = cutIn(x, z); return t > -9 || c > -9 ? (t > c ? [t, 5.6] : [c, 4.6]) : [-9, 5.6]; };
  for (let j = 0, k = 0; j <= nz; j++) for (let i = 0; i <= nx; i++, k++) {
    let x = X0 + i * cell, z = Z0 + j * cell; const [d, foot] = inside(x, z); for (const c of [0.02, foot]) if (Math.abs(d - c) < cell * 0.52) { const e = 0.4, gx = (inside(x + e, z)[0] - inside(x - e, z)[0]) / (2 * e), gz = (inside(x, z + e)[0] - inside(x, z - e)[0]) / (2 * e), g2 = gx * gx + gz * gz; if (g2 > 0.2) { const m = (c - d) / g2; if (Math.hypot(gx * m, gz * m) < cell * 0.56) { x += gx * m; z += gz * m; } } break; }
    P.set([x, Math.min(sand(x, z), 42), z], k * 3);
  }
  const idx = []; for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * W + i, b = a + 1, c = a + W, d = c + 1, y = (q) => P[q * 3 + 1]; if (Math.abs(y(a) - y(d)) < Math.abs(y(b) - y(c))) idx.push(a, c, d, a, d, b); else idx.push(a, c, b, b, c, d); }
  const all = new THREE.BufferGeometry(); all.setAttribute('position', new THREE.BufferAttribute(P, 3)); all.setIndex(idx); all.computeVertexNormals(); const N = all.attributes.normal.array, c = new THREE.Color(), near = (x, z, X, Z, r) => smooth(r, r * 0.55, Math.hypot(x - X, z - Z));
  for (let k = 0; k < n; k++) {
    const x = P[k * 3], y = P[k * 3 + 1], z = P[k * 3 + 2], up = N[k * 3 + 1], a = vnoise(x * 0.055, z * 0.055 + 9), b = vnoise(x * 0.17 + 3, z * 0.17); c.copy(SAND).lerp(SAND2, clamp(a * 1.5 - 0.3)).lerp(GRAVEL, smooth(0.62, 0.86, b) * 0.55).lerp(WEED, smooth(0.66, 0.9, vnoise(x * 0.09 + 40, z * 0.09)) * 0.4);
    c.lerp(PALE, near(x, z, GARDEN.x, GARDEN.z, 34) * 0.55).lerp(RUST, near(x, z, 90, 36, 48) * 0.35); const steep = smooth(0.86, 0.66, up); if (steep) c.lerp(b > 0.5 ? ROCK : ROCK2, steep * 0.94); c.lerp(DARK, smooth(-4, -22, y) * 0.7); K.set([c.r, c.g, c.b], k * 3);
  }
  const mat = sea.wet(toon(0xffffff, { vertexColors: true, gradientMap: groundRamp(), rim: 0 }), { still: true });
  if (!low) patch(mat, 'sand7', (s) => { s.uniforms.uNoise = sea.U.uNoise; const lamps = !!sea.U.uLampMap?.value; if (lamps) for (const k of ['uLampMap', 'uLampRect', 'uLight']) s.uniforms[k] = sea.U[k]; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uNoise;' + (lamps ? LAMPLIGHT : '')).replace('#include <color_fragment>', `#include <color_fragment>
    { float n7 = length(vViewPosition), f7 = 1. - smoothstep(9., 36., n7); vec4 a7 = texture2D(uNoise, vSea.xz * .021), b7 = texture2D(uNoise, vSea.xz * .19), s7 = texture2D(uNoise, vSea.xz * .83); float up7 = smoothstep(.6, .9, normalize(vNormal).y * viewMatrix[1].y + dot(normalize(vNormal).xz, viewMatrix[1].xz));
      float rp = sin(vSea.z * 4.6 + 2.4 * sin(vSea.x * .55 + a7.r * 5.) + a7.g * 9. + b7.r * 2.); diffuseColor.rgb *= mix(1., (.955 + .085 * rp * f7) * (.93 + .16 * b7.g), up7); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1., .92, .8), smoothstep(.72, .77, s7.b) * .30 * f7 * up7); diffuseColor.rgb *= 1. - .16 * smoothstep(.70, .76, s7.g) * f7 * up7;
      vec3 st = vec3(vSea.x * .16, vSea.y * .55, vSea.z * .16); float r7 = texture2D(uNoise, vec2(st.x + st.z, st.y * .7)).r; diffuseColor.rgb *= mix(mix(.74, 1.16, smoothstep(.34, .64, r7)), 1., up7);
      float g7 = uGlow7.w * smoothstep(0., 30., uGlow7.z - distance(vSea.xz, uGlow7.xy)); if (g7 > 0.) { vec4 h7 = texture2D(uNoise, vSea.xz * .0085 + .4); vec3 k7 = mix(vec3(.96, .42, .56), vec3(.24, .74, .72), smoothstep(.38, .6, h7.r)); k7 = mix(k7, vec3(.62, .40, .92), smoothstep(.52, .66, h7.g)); diffuseColor.rgb = mix(diffuseColor.rgb, k7, g7 * smoothstep(.44, .72, a7.b + (b7.r - .5) * .7) * .27 * max(up7, .45)); } ${lamps ? 'totalEmissiveRadiance += lamplight(vSea) * diffuseColor.rgb * .62;' : ''} }`); });
  const group = new THREE.Group(); group.name = 'ground'; const size = low ? 12 : 16; for (let J = 0; J < nz; J += size) for (let I = 0; I < nx; I += size) {
    const map = new Map(), p = [], q = [], cc = [], ix = []; for (let j = J; j < Math.min(nz, J + size); j++) for (let i = I; i < Math.min(nx, I + size); i++) for (let t = 0; t < 6; t++) { const v = idx[(j * nx + i) * 6 + t]; let m = map.get(v); if (m === undefined) { m = map.size; map.set(v, m); p.push(P[v * 3], P[v * 3 + 1], P[v * 3 + 2]); q.push(N[v * 3], N[v * 3 + 1], N[v * 3 + 2]); cc.push(K[v * 3], K[v * 3 + 1], K[v * 3 + 2]); } ix.push(m); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(q, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(cc, 3)); g.setIndex(ix); g.computeBoundingSphere(); g.computeBoundingBox(); const m = new THREE.Mesh(g, mat); m.receiveShadow = true; m.name = 'sand'; group.add(m);
  }
  return { group, /** Only what the haze lets through. */ look(eye, far) { for (const m of group.children) m.visible = m.geometry.boundingBox.distanceToPoint(eye) < far; } };
}
