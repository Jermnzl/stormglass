// The ground of Tapersea: wet setts and slabs in the city, mud, sedge and grass in the fen, stone on the dyke. Painted per pixel, one material. The Long Candle's rock wears the builders' skin and is not drawn here, nor is anything that always lies under water.
import * as THREE from 'three';
import { toon, groundRamp } from '../core/toon.js';
import { patch, clamp } from '../world/util.js';
import { FAR, GRID, CANDLE, WATER, DYKE, heightAt, is } from './layout.js';

export const lit = (hex) => { const c = new THREE.Color(hex); return `vec3(${c.r.toFixed(4)},${c.g.toFixed(4)},${c.b.toFixed(4)})`; };
/** Sedge and fen grass: silver green, straw where it is old. */
export const SEDGE_GLSL = `vec3 grassTone(float a, float b){ vec3 c = mix(${lit(0x4f6c56)}, ${lit(0x6f8a62)}, smoothstep(.36, .52, a * .65 + b * .35)); c = mix(c, ${lit(0x9aab7c)}, smoothstep(.52, .68, a * .45 + b * .55)); return mix(c, ${lit(0x8a8458)}, smoothstep(.44, .28, a) * .6); }`;
/** Rings of rain on whatever holds water. xz in metres; gives a tilt (xy) and how bright the ring is (z). */
export const RINGS_GLSL = `
  vec3 rings(vec2 p, float t, float k){ vec3 o = vec3(0.); for (int i = 0; i < 2; i++) { float f = float(i); vec2 q = p * (1.15 + f * .7) + f * 7.3, id = floor(q), u = fract(q) - .5; vec3 h = fract(sin(vec3(dot(id, vec2(127.1, 311.7)), dot(id, vec2(269.5, 183.3)), dot(id, vec2(419.2, 371.9)))) * 43758.5453); float s = t * (.9 + .3 * f) + h.z, n = floor(s), a = s - n; vec3 g = fract(h * (n * 7.13 + 3.1) * 13.7); if (g.z > k) continue;
      u -= (g.xy - .5) * .5; float l = length(u), r = a * .40, w = smoothstep(.055, .0, abs(l - r)) * (1. - a) * (1. - a); o.xy += u / (l + .02) * w * sign(l - r + .01); o.z += w; } return o; }`;

/** Packs what the shaders need: R height, G metres out of deep water at low level, B bank grass, A reeds (+) or flowers (-). */
export function fieldTexture(f) {
  const n = f.W * f.H, d = new Uint16Array(n * 4), half = THREE.DataUtils.toHalfFloat; for (let i = 0; i < n; i++) { d[i * 4] = half(f.h[i]); d[i * 4 + 1] = half(clamp(f.shore[i], -60, 60)); d[i * 4 + 2] = half(f.lawn[i]); d[i * 4 + 3] = half(f.tall[i] > 0.02 ? f.tall[i] : -f.flower[i]); }
  const t = new THREE.DataTexture(d, f.W, f.H, THREE.RGBAFormat, THREE.HalfFloatType); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
}

export function createTerrain(G, U, f) {
  const group = new THREE.Group(), { W, H, nx, nz, cell, x0, z0, h } = f; group.name = 'terrain';
  const mat = patch(toon(0xffffff, { rim: 0, gradientMap: groundRamp() }), 't-ground', (s) => {
    for (const k of ['uNoise', 'uTime', 'uPaint', 'uPaintRect', 'uSkyTint', 'uFogColor', 'uWet', 'uRain', 'uLight', 'uFen', 'uZenith']) s.uniforms[k] = U[k];
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aW; varying vec4 vW; varying vec3 vP, vNw;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW = aW; vP = position; vNw = normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec4 vW; varying vec3 vP, vNw; uniform sampler2D uNoise, uPaint; uniform vec4 uPaintRect; uniform float uTime, uWet, uRain, uLight, uFen; uniform vec3 uSkyTint, uFogColor, uZenith; ${SEDGE_GLSL} ${RINGS_GLSL}`)
      .replace('#include <color_fragment>', `
        vec2 P = vP.xz; float vd = length(vViewPosition), near = 1. - smoothstep(14., 40., vd); vec4 nA = texture2D(uNoise, P * .013), nB = texture2D(uNoise, P * .06), nC = texture2D(uNoise, P * vec2(.21, .26)), pt = texture2D(uPaint, (P - uPaintRect.xy) * uPaintRect.zw); vec3 V = normalize(cameraPosition - vP), col, tilt = vec3(0.); float film = 0., stone = smoothstep(.35, .65, vW.x);
        if (stone > .01) { // setts in the streets, slabs in the lanes: every joint holds water, every hollow a puddle
          float street = smoothstep(.35, .55, pt.b + (nC.g - .5) * .3); vec2 sc = mix(vec2(.92, 1.15), vec2(2.7, 3.5), street > .5 ? 1. : 0.), q = P * sc + (nB.rg - .5) * .5; float row = floor(q.y); q.x += .5 * mod(row, 2.) + .3 * fract(sin(row * 12.7) * 43.); vec2 id = vec2(floor(q.x), row), fr = fract(q) - .5, ab = abs(fr); float r = fract(sin(dot(id, vec2(12.9898, 78.233))) * 43758.5453), r2 = fract(r * 57.3), pw = vd * mix(.0016, .0044, street), edge = max(ab.x * mix(1., .93, street), ab.y) + mix(0., .16, street) * min(ab.x, ab.y);
          col = mix(${lit(0x565766)}, ${lit(0x777684)}, r); col = mix(col, ${lit(0x6d5e66)}, step(.78, r2)); col = mix(col, ${lit(0x46505c)}, step(r2, .16)); col *= .86 + .26 * smoothstep(.35, .65, nA.g * .4 + nB.g * .6); float lean = dot(fr, vec2(-.6, -.8)); col *= 1. + near * (.16 * smoothstep(.12, .42, lean) - .16 * smoothstep(.12, .42, -lean));
          float joint = smoothstep(.43 - pw, .485 + pw, edge) * (1. - .8 * smoothstep(20., 60., vd)); col = mix(col, ${lit(0x23232e)}, joint * .85); col = mix(col, ${lit(0x3c4a3a)}, joint * smoothstep(.54, .64, nB.r) * .6);
          float pud = smoothstep(.545, .60, nB.g * .55 + nA.r * .45 + (nC.r - .5) * .10) * (.35 + .65 * uWet); film = max(pud, uWet * (.34 + .30 * r * near) * (1. - joint * .5)); col = mix(col, col * .52, max(pud * .9, uWet * .34)); if (vd < 26.) tilt = rings(P, uTime, uRain) * max(pud, .30) * (1. - smoothstep(12., 26., vd));
          col += vec3(1., .52, .20) * uLight * .030 * (.6 + .8 * r); }                                      // lamplight, thinly, over everything
        if (stone < .99) { // mud with a skin on it, sedge over that, water standing in the hollows
          float tear = (nB.g - .5) * .6 + (nC.g - .5) * .5, up = vP.y - uFen, wet = smoothstep(.75, .06, up + tear * .3); vec3 mud = mix(${lit(0x5c5444)}, ${lit(0x453f3a)}, smoothstep(.42, .60, nB.r * .6 + nC.b * .4)); mud = mix(mud, ${lit(0x6c6a4c)}, smoothstep(.55, .70, nA.g * .5 + nC.g * .5) * .7); mud *= 1. - .22 * near * smoothstep(.10, .03, abs(nC.g - .5)); mud = mix(mud, mud * .55, wet);
          float bank = vW.y + tear * .9, g = smoothstep(.40, .52, bank); vec3 gc = grassTone(nA.r, nB.g) * (.86 + .24 * smoothstep(.35, .65, nC.r)); mud = mix(mud, mud * vec3(.62, .60, .70), smoothstep(.30, .42, bank) * (1. - g)); vec3 fen = mix(mud, gc, g); fen = mix(fen, ${lit(0x7d8468)} * (.8 + .4 * nC.r), smoothstep(.50, .62, vW.z + tear * .7) * (1. - g) * .75);
          float tide = smoothstep(.10, .02, abs(up - .10 + tear * .10)); fen = mix(fen, ${lit(0x2c2c2a)}, tide * .55); film = mix(max(wet * .75, uWet * .22 * (1. - g)), film, stone); col = mix(fen, col, stone); }
        col *= mix(vec3(1.), vec3(.34, .36, .52), pt.r * .9);
        { vec3 n = normalize(vec3(tilt.x * .7 + (nC.r - .5) * .10, 1., tilt.y * .7 + (nC.g - .5) * .10)), R = reflect(-V, n); float F = pow(1. - max(dot(V, n), 0.), 2.6); vec3 sky = mix(uFogColor, mix(uSkyTint, uZenith, smoothstep(.2, .8, R.y)), smoothstep(.0, .3, R.y)); totalEmissiveRadiance += sky * film * (.06 + .72 * F) + vec3(1., .55, .24) * uLight * film * F * .16 + (sky * .5 + .08) * tilt.z * .5 * stone; col *= 1. - film * .5 * F; }
        diffuseColor.rgb = col;`);
  });
  const nor = new Float32Array(W * H * 3); for (let j = 0, i = 0; j < H; j++) for (let a = 0; a < W; a++, i++) { const l = h[a ? i - 1 : i], r = h[a < nx ? i + 1 : i], u = h[j ? i - W : i], d = h[j < nz ? i + W : i], X = (l - r) / (2 * cell), Z = (u - d) / (2 * cell), q = 1 / Math.hypot(X, 1, Z); nor.set([X * q, q, Z * q], i * 3); }
  const under = WATER.low - 0.7, wax = (i) => Math.hypot(x0 + (i % W) * cell - CANDLE.x, z0 + Math.floor(i / W) * cell - CANDLE.z) < CANDLE.r + 1.2, CX = 6, CZ = 6, qx = nx / CX, qz = nz / CZ; let tris = 0;
  for (let cz = 0; cz < CZ; cz++) for (let cx = 0; cx < CX; cx++) {
    const map = new Map(), P = [], N = [], A = [], I = [], vert = (i) => { let k = map.get(i); if (k === undefined) { k = P.length / 3; map.set(i, k); P.push(x0 + (i % W) * cell, h[i] - (wax(i) ? 0.8 : 0) /* the last of it under the wax goes down, or a corner comes up through the floor at the foot of the stair */, z0 + Math.floor(i / W) * cell); N.push(nor[i * 3], nor[i * 3 + 1], nor[i * 3 + 2]); A.push(f.stone[i], clamp(f.lawn[i] * 1.2) * 255, clamp(f.reed[i]) * 255, 0); } return k; };
    const tri = (a, b, c) => { const sea = f.fen[a] && f.fen[b] && f.fen[c] ? under : -0.5; if (Math.max(h[a], h[b], h[c]) < sea || (wax(a) && wax(b) && wax(c))) return; I.push(vert(a), vert(b), vert(c)); tris++; };
    for (let j = Math.floor(cz * qz); j < Math.floor((cz + 1) * qz); j++) for (let a = Math.floor(cx * qx); a < Math.floor((cx + 1) * qx); a++) { const i = j * W + a, b = i + 1, d = i + W, e = d + 1; if (Math.abs(h[i] - h[e]) < Math.abs(h[b] - h[d])) { tri(i, d, e); tri(i, e, b); } else { tri(i, d, b); tri(b, d, e); } }
    if (I.length) add(P, N, A, I, 'ground_' + cz + cx);
  }
  { // the fen goes on to the edge of the world, in big steps
    const { x0: X, z0: Z, cell: C, n } = FAR, gx1 = GRID.x0 + GRID.nx * GRID.cell, P = [], N = [], A = [], I = [], id = new Int32Array((n + 1) * (n + 1)).fill(-1), Y = (a, j) => heightAt(X + a * C, Z + j * C), vert = (a, j) => { const k = j * (n + 1) + a; if (id[k] >= 0) return id[k]; const y = Y(a, j), st = is.stone; id[k] = P.length / 3; const dx = (Y(a - 1, j) - Y(a + 1, j)) / (2 * C), dz = (Y(a, j - 1) - Y(a, j + 1)) / (2 * C), q = 1 / Math.hypot(dx, 1, dz); P.push(X + a * C, y, Z + j * C); N.push(dx * q, q, dz * q); A.push(st * 255, y > 1.7 ? 255 : 0, y > 0 && y < 1.4 ? 150 : 0, 0); return id[k]; };
    for (let j = 0; j < n; j++) for (let a = 0; a < n; a++) { const x = X + a * C, z = Z + j * C; if (z >= DYKE.z + 3 || (x >= GRID.x0 - 0.1 && x + C <= gx1 + 0.1 && z >= GRID.z0 - 0.1)) continue; if (Math.max(Y(a, j), Y(a + 1, j), Y(a, j + 1), Y(a + 1, j + 1)) < under) continue; const p = vert(a, j), q = vert(a + 1, j), r = vert(a, j + 1), s = vert(a + 1, j + 1); I.push(p, r, q, q, r, s); }
    add(P, N, A, I, 'ground_far');
  }
  function add(P, N, A, I, name) {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('aW', new THREE.BufferAttribute(new Uint8Array(A), 4, true)); g.setIndex(I); g.computeBoundingSphere(); const m = new THREE.Mesh(g, mat); m.name = name; m.receiveShadow = true; m.matrixAutoUpdate = false; group.add(m);
  }
  group.userData.tris = tris; return group;
}
