// The ground of the Eye: the tops of the islands with a clean edge, and the rock that hangs down under them. Painted per pixel: one material for the tops, one for the undersides, two draw calls for all of it (plus the shadow).
// The outline is cut out of the grid where `rim` is 0, so what you see ends exactly where your feet do (js/eye/place.js).
import * as THREE from 'three';
import { toon, groundRamp } from '../core/toon.js';
import { patch, clamp, lerp, vnoise } from '../world/util.js';
import { ISLANDS, islandAt } from './layout.js';

export const lit = (hex) => { const c = new THREE.Color(hex); return `vec3(${c.r.toFixed(4)},${c.g.toFixed(4)},${c.b.toFixed(4)})`; };
/** What an island's ground is like: 0 pale meadow, 1 fused glass and black sand, 2 leaf litter of pages, 3 old paving with grass in the joints, 4 harbour stone. */
export const KIND = { wreck: 0, hush: 0, fleet: 4, strikes: 1, paperwood: 2, foot: 3, lamp: 3, farthing: 1, postscript: 2, comma: 2, lullaby: 3 };
/** Pale gold grass of a place where it is always early evening. */
export const GRASS_GLSL = `vec3 grassTone(float a, float b){ vec3 c = mix(${lit(0x7f9a86)}, ${lit(0xb6bd8c)}, smoothstep(.36, .52, a * .65 + b * .35)); c = mix(c, ${lit(0xe2d29c)}, smoothstep(.50, .68, a * .45 + b * .55)); return mix(c, ${lit(0x9a92b8)}, smoothstep(.46, .30, a) * .55); }`;

/** For whoever needs the ground in a shader: R height, G metres inside the edge, B path, A tall grass. */
export function fieldTexture(f) {
  const n = f.W * f.H, d = new Uint16Array(n * 4), half = THREE.DataUtils.toHalfFloat; for (let i = 0; i < n; i++) { d[i * 4] = half(f.h[i]); d[i * 4 + 1] = half(clamp(-f.rim[i], -60, 60)); d[i * 4 + 2] = half(f.path[i] / 255); d[i * 4 + 3] = half(f.tall[i]); }
  const t = new THREE.DataTexture(d, f.W, f.H, THREE.RGBAFormat, THREE.HalfFloatType); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
}

/** Cuts the grid along rim = 0. Returns { top, under } as plain arrays, and the outline as pairs of points. */
export function cut(f) {
  const { W, nx, nz, cell, x0, z0, h, rim, under, who } = f, T = { P: [], A: [], I: [] }, B = { P: [], A: [], I: [] }, seen = new Map(), line = [];
  const put = (key, x, z, y, u, k, inn) => { let i = seen.get(key); if (i !== undefined) return i; i = T.P.length / 3; seen.set(key, i); const kind = KIND[ISLANDS[who[k]].id] ?? 0, p = f.path[k] / 255; T.P.push(x, y, z); T.A.push(p, f.tall[k], kind / 8, clamp(inn / 6)); B.P.push(x, u, z); B.A.push(clamp((y - u) / 30), kind / 8, clamp(inn / 6), 0); return i; };
  const at = (k) => put(k, x0 + (k % W) * cell, z0 + Math.floor(k / W) * cell, h[k], under[k], k, -rim[k]);
  /** Where the edge crosses from a corner on the island to one off it. */
  const cross = (a, b) => { if (rim[a] > 0) [a, b] = [b, a]; const t = rim[a] / (rim[a] - rim[b]), xa = x0 + (a % W) * cell, za = z0 + Math.floor(a / W) * cell, xb = x0 + (b % W) * cell, zb = z0 + Math.floor(b / W) * cell, y = lerp(h[a], h[b], t); return put(`${a}|${b}`, lerp(xa, xb, t), lerp(za, zb, t), y, y - 1.1 - vnoise(xa * 0.6, za * 0.6) * 1.1, a, 0); };
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const k = j * W + i, c = [k, k + W, k + W + 1, k + 1], on = c.map((q) => rim[q] <= 0); if (!on.some(Boolean)) continue; const poly = [], edge = [];      // counter-clockwise seen from above
    if (on.every(Boolean)) { const [a, b, d, e] = c.map(at), flat = Math.abs(h[c[0]] - h[c[2]]) < Math.abs(h[c[3]] - h[c[1]]); if (flat) T.I.push(a, b, d, a, d, e); else T.I.push(a, b, e, e, b, d); continue; }
    for (let q = 0; q < 4; q++) { const a = c[q], b = c[(q + 1) % 4]; if (on[q]) poly.push(at(a)); if (on[q] !== on[(q + 1) % 4]) { const x = cross(a, b); poly.push(x); edge.push([x, on[q]]); } }
    for (let q = 2; q < poly.length; q++) T.I.push(poly[0], poly[q - 1], poly[q]); for (let q = 0; q < edge.length; q++) { const [a, out] = edge[q], [b] = edge[(q + 1) % edge.length]; if (out && edge.length > 1) line.push([a, b]); }
  }
  B.I = []; for (let i = 0; i < T.I.length; i += 3) B.I.push(T.I[i], T.I[i + 2], T.I[i + 1]); return { top: T, under: B, line };
}

export function createTerrain(G, U, f) {
  const group = new THREE.Group(); group.name = 'terrain'; const { top, under, line } = cut(f);
  const share = (s) => { for (const k of ['uNoise', 'uTime', 'uPaint', 'uPaintRect', 'uSkyTint', 'uFogColor', 'uDay', 'uFlash', 'uZenith']) s.uniforms[k] = U[k]; };
  const topMat = patch(toon(0xffffff, { rim: 0, gradientMap: groundRamp() }), 'e-ground', (s) => {
    share(s); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aW; varying vec4 vW; varying vec3 vP, vNw;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW = aW; vP = position; vNw = normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec4 vW; varying vec3 vP, vNw; uniform sampler2D uNoise, uPaint; uniform vec4 uPaintRect; uniform float uTime, uDay, uFlash; uniform vec3 uSkyTint, uFogColor, uZenith; ${GRASS_GLSL}`)
      .replace('#include <color_fragment>', TOP);
  });
  const underMat = patch(toon(0xffffff, { rim: 0.6 }), 'e-under', (s) => {
    share(s); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aW; varying vec4 vW; varying vec3 vP, vNw;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW = aW; vP = position; vNw = normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vW; varying vec3 vP, vNw; uniform sampler2D uNoise; uniform float uTime, uDay, uFlash; uniform vec3 uSkyTint, uFogColor;').replace('#include <color_fragment>', UNDER);
  });
  const add = (P, A, I, mat, name, N) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aW', new THREE.Float32BufferAttribute(A, 4)); g.setIndex(I); if (N) g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); else g.computeVertexNormals(); g.computeBoundingSphere(); const m = new THREE.Mesh(g, mat); m.name = name; m.receiveShadow = true; m.matrixAutoUpdate = false; group.add(m); return m; };
  add(top.P, top.A, top.I, topMat, 'ground_0');
  { // the lip: a band of broken rock from the edge of the grass down to where the underside begins
    const n = top.P.length / 3, P = under.P.slice(), A = under.A.slice(), I = under.I.slice(); for (const [a, b] of line) { const i = P.length / 3; for (const k of [a, b]) P.push(top.P[k * 3], top.P[k * 3 + 1], top.P[k * 3 + 2]); for (const k of [a, b]) P.push(under.P[k * 3], under.P[k * 3 + 1], under.P[k * 3 + 2]); for (let q = 0; q < 4; q++) A.push(q < 2 ? 0 : 0.05, under.A[a * 4 + 1], 0, 1); I.push(i, i + 1, i + 2, i + 1, i + 3, i + 2); } void n; add(P, A, I, underMat, 'under');
  }
  group.userData.tris = (top.I.length + under.I.length) / 3; group.userData.outline = line.map(([a, b]) => [top.P.slice(a * 3, a * 3 + 3), top.P.slice(b * 3, b * 3 + 3)]); return group;
}
const TOP = `
  { vec4 a = texture2D(uNoise, vP.xz * .02), b = texture2D(uNoise, vP.xz * .09); float k = vW.z * 8.; vec3 c = grassTone(a.r, b.g); c = mix(c, ${lit(0x5a5470)}, step(.5, k) * step(k, 1.5)); c = mix(c, ${lit(0xefe4cc)}, step(1.5, k) * step(k, 2.5) * .7); c = mix(c, ${lit(0xbcb4b8)}, step(2.5, k) * .7); c = mix(c, ${lit(0xe6d3b4)}, vW.x * .8); diffuseColor.rgb = c; }`;
const UNDER = `
  { vec4 a = texture2D(uNoise, vec2(vP.x + vP.z, vP.y * 2.) * .03); diffuseColor.rgb = mix(${lit(0x8f7f9c)}, ${lit(0xc4a9a4)}, smoothstep(.4, .6, a.r)) * (1. - .4 * vW.x); }`;
void islandAt;
