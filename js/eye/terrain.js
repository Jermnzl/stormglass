// The ground of the Eye: the tops of the islands with a clean edge, and the rock that hangs down under them. Painted per pixel: one material for the tops, one for the undersides, two draw calls for all of it (plus the shadow).
// The outline is cut out of the grid where `rim` is 0, so what you see ends exactly where your feet do (js/eye/place.js).
import * as THREE from 'three';
import { toon, groundRamp } from '../core/toon.js';
import { patch, clamp, lerp, smooth, vnoise } from '../world/util.js';
import { createFoliage } from '../world/foliage.js';
import { ISLANDS } from './layout.js';

export const lit = (hex) => { const c = new THREE.Color(hex); return `vec3(${c.r.toFixed(4)},${c.g.toFixed(4)},${c.b.toFixed(4)})`; };
/** What an island's ground is like: 0 pale meadow, 1 fused glass and black sand, 2 leaf litter of pages, 3 old paving with grass in the joints, 4 harbour stone, 5 beach with salt on it. */
export const KIND = { wreck: 5, hush: 0, saucer: 5, thimble: 5, fleet: 4, strikes: 1, paperwood: 2, foot: 3, lamp: 3, farthing: 1, postscript: 2, comma: 2, lullaby: 3 };
/** Pale gold grass of a place where it is always early evening. */
export const GRASS_GLSL = `vec3 grassTone(float a, float b){ vec3 c = mix(${lit(0x8aa584)}, ${lit(0xb4bf86)}, smoothstep(.34, .54, a * .65 + b * .35)); c = mix(c, ${lit(0xdccf92)}, smoothstep(.50, .72, a * .45 + b * .55)); return mix(c, ${lit(0x8f9cae)}, smoothstep(.44, .30, a) * .45); }`;

/** What grows where: grass thick on the meadows, in tufts on stone and sand, hardly any in the glass. */
function growth(f) {
  const n = f.W * f.H, lawn = (f.lawn = new Float32Array(n)), flower = (f.flower = new Float32Array(n)), HOW = [0.95, 0.10, 0.22, 0.5, 0.45, 0.42]; for (let k = 0; k < n; k++) { if (f.rim[k] > 0 || f.who[k] < 0) continue; const x = f.x0 + (k % f.W) * f.cell, z = f.z0 + Math.floor(k / f.W) * f.cell, kind = KIND[ISLANDS[f.who[k]].id] ?? 0, free = (1 - f.path[k] / 255) * (1 - f.keep[k] / 255 * 0.85) * smooth(0.2, 1.3, -f.rim[k]); lawn[k] = free * HOW[kind] * (kind ? smooth(0.42, 0.62, vnoise(x * 0.13 + 7, z * 0.13)) * 1.5 : 1); flower[k] = kind === 1 ? 0 : free * smooth(0.5, 0.72, vnoise(x * 0.16 + 31, z * 0.16)) * (kind ? 0.5 : 0.9); }
}
/** Pale grass with silk heads, and small stars: white, gold and violet. */
export const createGrass = (G, U, f) => createFoliage(G, U, f, {
  id: 'eye', tone: GRASS_GLSL,
  col: [`vCol = mix(gt * .86, mix(gt * 1.14, ${lit(0xf7eec4)}, .18 + .25 * smoothstep(.45, .7, gust)), aT);`,
    `vec3 lo = ${lit(0x7f9a8c)}, hi = mix(${lit(0xc4c890)}, ${lit(0xeadba4)}, aOff.w); vCol = aC > .5 ? mix(${lit(0xfff6e4)}, ${lit(0xd9ccf2)}, step(.6, aOff.z / max(dens, .2))) : mix(lo, hi, aT * (.75 + .35 * smoothstep(.45, .7, gust)));`,
    `vec3 pk = mix(${lit(0xfff8ea)}, ${lit(0xf4c95a)}, step(.6, aOff.w)); pk = mix(pk, ${lit(0xb79ae8)}, step(.68, aOff.z / max(dens, .2))); vCol = aC > .5 ? mix(pk, pk * 1.12, step(1.5, aC)) : gt * .85;`],
});

/** For whoever needs the ground in a shader: R height, G metres inside the edge, B grass, A tall grass (+) or flowers (-). */
export function fieldTexture(f) {
  growth(f); const n = f.W * f.H, d = new Uint16Array(n * 4), half = THREE.DataUtils.toHalfFloat; for (let i = 0; i < n; i++) { d[i * 4] = half(f.h[i]); d[i * 4 + 1] = half(clamp(-f.rim[i], -60, 60)); d[i * 4 + 2] = half(f.lawn[i]); d[i * 4 + 3] = half(f.tall[i] > 0.02 ? f.tall[i] : -f.flower[i]); }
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
      varying vec4 vW; varying vec3 vP, vNw; uniform sampler2D uNoise, uPaint; uniform vec4 uPaintRect; uniform float uTime, uDay, uFlash; uniform vec3 uSkyTint, uFogColor, uZenith; ${GRASS_GLSL} ${STONES}`)
      .replace('#include <color_fragment>', TOP);
  });
  const underMat = patch(toon(0xffffff, { rim: 0.6 }), 'e-under', (s) => {
    share(s); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aW; varying vec4 vW; varying vec3 vP, vNw;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW = aW; vP = position; vNw = normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vW; varying vec3 vP, vNw; uniform sampler2D uNoise; uniform float uTime, uDay, uFlash; uniform vec3 uSkyTint, uFogColor;').replace('#include <color_fragment>', UNDER);
  });
  const add = (P, A, I, mat, name, N) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aW', new THREE.Float32BufferAttribute(A, 4)); g.setIndex(I); if (N) g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); else g.computeVertexNormals(); g.computeBoundingSphere(); const m = new THREE.Mesh(g, mat); m.name = name; m.receiveShadow = true; m.matrixAutoUpdate = false; group.add(m); return m; };
  add(top.P, top.A, top.I, topMat, 'ground_0');
  { // the lip: a band of broken rock from the edge of the grass down to where the underside begins
    const n = top.P.length / 3, P = under.P.slice(), A = under.A.slice(), I = under.I.slice(); for (const [a, b] of line) { const i = P.length / 3; for (const k of [a, b]) P.push(top.P[k * 3], top.P[k * 3 + 1], top.P[k * 3 + 2]); for (const k of [a, b]) P.push(under.P[k * 3], under.P[k * 3 + 1], under.P[k * 3 + 2]); for (let q = 0; q < 4; q++) A.push(q < 2 ? 0 : 0.05, under.A[a * 4 + 1], 0, 1); I.push(i, i + 2, i + 1, i + 1, i + 2, i + 3); /* facing out */ } void n; add(P, A, I, underMat, 'under');
  }
  group.userData.tris = (top.I.length + under.I.length) / 3; group.userData.outline = line.map(([a, b]) => [top.P.slice(a * 3, a * 3 + 3), top.P.slice(b * 3, b * 3 + 3)]); return group;
}

/** Cut stones, k 0..1 how regular. Returns colour factor, joint, chance. */
const STONES = `vec3 slabs(vec2 p, vec2 size, float wob, vec2 n, float vd){ vec2 q = p * size + (n - .5) * wob; float row = floor(q.y); q.x += .5 * mod(row, 2.) + .35 * fract(sin(row * 12.7) * 43.); vec2 id = vec2(floor(q.x), row), f = fract(q) - .5, ab = abs(f); float r = fract(sin(dot(id, vec2(12.9898, 78.233))) * 43758.5453), pw = vd * .0022, e = max(ab.x, ab.y) + .30 * min(ab.x, ab.y); return vec3(.84 + .28 * r + dot(f, vec2(-.10, -.14)), smoothstep(.47 - pw, .545 + pw, e), r); }`;
const TOP = `
  { vec2 P = vP.xz; float vd = length(vViewPosition), near = 1. - smoothstep(16., 46., vd), k = floor(vW.z * 8. + .5); vec4 nA = texture2D(uNoise, P * .013), nB = texture2D(uNoise, P * .061), nC = texture2D(uNoise, P * vec2(.21, .26)), pt = texture2D(uPaint, (P - uPaintRect.xy) * uPaintRect.zw); vec3 c, grass = grassTone(nA.r, nB.g) * (.90 + .20 * smoothstep(.36, .64, nC.r)); float path = smoothstep(.34, .60, max(pt.b, vW.x * .9) + (nC.g - .5) * .45), glow = 0.;
    grass = mix(grass, grass * vec3(.70, .78, .92), smoothstep(.35, .60, vW.y + (nC.g - .5) * .5) * .55); { vec2 q = P * 2.3, id = floor(q), f = fract(q) - .5; float r = fract(sin(dot(id, vec2(127.1, 311.7))) * 43758.5); vec2 o = (vec2(fract(r * 7.), fract(r * 13.)) - .5) * .6; float fl = step(.90 - .10 * smoothstep(.5, .7, nA.g), r) * smoothstep(.13, .07, length(f - o)) * near * (1. - path); grass = mix(grass, mix(vec3(1., .98, .92), mix(${lit(0xf2c14e)}, ${lit(0xb49be0)}, step(.5, fract(r * 31.))), step(.5, fract(r * 17.))), fl); }
    if (k < .5) { c = grass; vec3 st = slabs(P, vec2(1.02, 1.18), .34, nB.rg, vd), stone = mix(${lit(0xd9c7b4)}, ${lit(0xb7a9bc)}, step(.62, st.z)) * st.x; stone = mix(stone, grass * .86, st.y * .9); c = mix(c, stone, path); }
    else if (k < 1.5) { c = mix(${lit(0x5b5370)}, ${lit(0x7a6c86)}, smoothstep(.40, .60, nB.g * .6 + nC.r * .4)); c = mix(c, ${lit(0xa99a8e)}, smoothstep(.56, .66, nA.g * .5 + nB.r * .5) * .6); c = mix(c, grass * vec3(.80, .86, .98), smoothstep(.66, .74, nA.r * .55 + nB.b * .45) * .7); float v = abs(nB.r - .5 + (nC.r - .5) * .16), w = abs(nA.b - .52 + (nB.g - .5) * .10); float vein = smoothstep(.030, .008, v) * smoothstep(.45, .60, nA.g + .06), pool = smoothstep(.60, .64, nB.b * .6 + nA.g * .4); c = mix(c, ${lit(0x3f8f96)}, pool * .85); c = mix(c, ${lit(0x9ff0e4)}, vein * .9 + pool * smoothstep(.02, .0, w) * .5); glow = vein * .55 + pool * .22; c = mix(c, ${lit(0xc8b6a8)} * (.86 + .24 * nC.r), path * .75); vec3 V = normalize(cameraPosition - vP); float F = pow(1. - max(V.y, 0.), 3.); totalEmissiveRadiance += mix(uFogColor, uSkyTint, .5) * pool * (.12 + .55 * F); }
    else if (k < 2.5) { c = mix(${lit(0x4b5478)}, ${lit(0x6d7a8c)}, smoothstep(.42, .60, nB.g)); c = mix(c, grass * .9, smoothstep(.56, .66, nA.g * .6 + nC.b * .4) * .6); // under the trees the ground is pages, three deep
      for (int i = 0; i < 3; i++) { float f = float(i); vec2 q = P * (1.35 + .22 * f) + f * 3.7, id = floor(q), u = fract(q) - .5; float r = fract(sin(dot(id + f * 7., vec2(12.9898, 78.233))) * 43758.5453), a = r * 6.283, cs = cos(a), sn = sin(a); u -= (vec2(fract(r * 7.), fract(r * 13.)) - .5) * .34; u = vec2(u.x * cs - u.y * sn, u.x * sn + u.y * cs); vec2 ab = abs(u) - vec2(.24, .33); float inn = smoothstep(.012 + vd * .0012, .0, max(ab.x, ab.y)) * step(.30 + .10 * f - .22 * smoothstep(.40, .60, nA.r), r) * (1. - .75 * path); float ln = step(.5, fract(u.y * 13.)) * step(abs(u.x), .17) * smoothstep(.27, .24, abs(u.y)) * near; vec3 pg = mix(${lit(0xf6ecd2)}, ${lit(0xdcc7a2)}, fract(r * 5.)) * (.88 + .12 * f * .5 + dot(u, vec2(-.18, -.22))); pg = mix(pg, ${lit(0x5a5274)}, ln * .45); c = mix(c, c * .62, inn == 0. ? smoothstep(.06, .0, max(ab.x, ab.y)) * .7 * step(.30 + .10 * f, r) * (1. - path) : 0.); c = mix(c, pg, inn); }
      vec3 dirt = mix(${lit(0xbfb09c)}, ${lit(0xe9dcc0)}, smoothstep(.40, .60, nC.r * .5 + nB.g * .5)); c = mix(c, dirt, path * .85); }
    else if (k < 3.5) { vec3 st = slabs(P, vec2(.58, .70), .20, nB.rg, vd), stone = mix(${lit(0xd3c9c6)}, ${lit(0xaaa2ba)}, step(.6, st.z)); stone = mix(stone, ${lit(0xe6d9bf)}, step(st.z, .16)) * st.x; stone *= .90 + .18 * smoothstep(.38, .62, nC.g); stone = mix(stone, ${lit(0x8f9c86)}, smoothstep(.58, .70, nB.b) * .40); float worn = smoothstep(.50, .60, nA.g * .55 + nB.r * .45 - path * .30 + .02), j = st.y * (1. - .4 * path); c = mix(stone, grass * .92, max(worn, j * .85)); c = mix(c, c * .72, st.y * (1. - worn) * .35 * near); }
    else if (k < 4.5) { vec3 st = slabs(P, vec2(1.9, 2.5), .16, nB.rg, vd); c = mix(${lit(0xa9a2b4)}, ${lit(0xc9bbb4)}, step(.55, st.z)) * st.x; c = mix(c, ${lit(0x6f6a80)}, st.y * .65 * near); c = mix(c, grass * .92, smoothstep(.54, .62, nA.r * .5 + nB.b * .5)); }
    else { c = mix(${lit(0xe9d8b6)}, ${lit(0xd4bfa8)}, smoothstep(.40, .60, nB.g * .6 + nC.r * .4)); c = mix(c, ${lit(0xfbf4e6)}, smoothstep(.58, .68, nA.g * .5 + nB.b * .5) * .8); float rip = abs(fract((P.x * .8 + P.y * .5) * 1.1 + nB.r * 2.2) - .5); c *= 1. - .10 * near * smoothstep(.10, .02, rip); c = mix(c, grass, smoothstep(.54, .62, nA.r * .6 + nB.g * .4) * .85); }
    float rimK = smoothstep(.20, .02, vW.w + (nC.g - .5) * .22); c = mix(c, mix(${lit(0xb09a96)}, ${lit(0x84748e)}, nB.g), rimK * .8); // bare earth along the edge
    c *= mix(vec3(1.), vec3(.50, .46, .66), pt.r * .85); totalEmissiveRadiance += c * glow * (.35 + 1.6 * uFlash) * vec3(.7, .95, 1.); diffuseColor.rgb = c; }`;
const UNDER = `
  { vec3 an = abs(normalize(vNw)); float vd = length(vViewPosition), wu = an.x > an.z ? vP.z : vP.x; vec4 a = texture2D(uNoise, vec2(wu * .035, vP.y * .055)), b = texture2D(uNoise, vec2(wu * .11 + a.r * .2, vP.y * .16)); float s = vP.y * .42 + a.r * 2.6 + b.g * .5, f = fract(s), r = fract(sin(floor(s) * 12.7) * 43.7);
    vec3 c = mix(${lit(0xb59aa6)}, ${lit(0x8d7ba6)}, r); c = mix(c, ${lit(0xd9b9a4)}, step(.78, fract(r * 7.))); c *= .84 + .24 * smoothstep(.1, .9, f); c = mix(c, c * .62, smoothstep(.10, .02, f) * .8); c *= .90 + .20 * smoothstep(.40, .60, b.r); c = mix(c, ${lit(0x5f5686)}, vW.x * .55);
    float moss = smoothstep(.10 + .16 * b.g, .02, vW.x) * smoothstep(.42, .56, b.r * .5 + a.g * .5 + .06); c = mix(c, ${lit(0x8fa27e)}, moss * .55 * smoothstep(.016, .05, vW.x)); c = mix(c, ${lit(0x7a6a62)}, smoothstep(.040, .0, vW.x) * .6);
    float hang = .006 + .034 * texture2D(uNoise, vec2(wu * .55, .3)).g + .016 * texture2D(uNoise, vec2(wu * 1.9, .7)).r - .010; c = mix(c, c * .66, smoothstep(hang + .010, hang, vW.x) * .8); c = mix(c, mix(${lit(0xa3b07c)}, ${lit(0x7c9076)}, clamp(vW.x * 34. + b.g * .5 - .2, 0., 1.)), smoothstep(hang + .0015, hang - .0015, vW.x) * step(.5, abs(vW.y * 8. - 1.)) * (1. - .55 * step(4.5, vW.y * 8.))); // grass hangs over the edge in tongues, but not on the glass
    diffuseColor.rgb = c; totalEmissiveRadiance += c * (.10 * uDay) * vec3(1., .94, .98) + c * uFlash * .25; }`;
