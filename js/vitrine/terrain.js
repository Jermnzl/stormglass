// The ground of the Vitrine: dunes, old sea bed, rock and glass on one height grid, and the same land in big steps out to the horizon.
import * as THREE from 'three';
import { toon, outlineMaterial } from '../core/toon.js';
import { patch, clamp, lerp, rng } from '../world/util.js';
import { FAR, GRID, LANES, LAMP, ground, is } from './layout.js';
import { BEARINGS } from './sky.js';

export const lit = (hex) => { const c = new THREE.Color(hex); return `vec3(${c.r.toFixed(4)},${c.g.toFixed(4)},${c.b.toFixed(4)})`; };
/** Banded rock: rose, ochre and cream in uneven beds, each with a lit lip, a face and a line of shade under it. y: height bent by noise, w: how much of it one pixel covers. */
export const ROCK_GLSL = `
  vec3 ledges(float y, float w){ float n = floor(y), b = fract(y), k = fract(sin(n * 12.7) * 43.7), k2 = fract(sin(n * 7.31 + 2.) * 57.3), t = b < .52 ? b / .52 : b < .84 ? (b - .52) / .32 : (b - .84) / .16;
    vec3 c = mix(${lit(0xc78673)}, ${lit(0xdfa387)}, smoothstep(.52 - w, .52 + w, b)); c = mix(c, ${lit(0xf4d3ae)}, smoothstep(.84 - w, .84 + w, b)); c = mix(c, c * vec3(.96, .80, .92), step(.62, k2) * .8); c = mix(c, ${lit(0xf5dcc2)}, step(.84, k) * .60); c *= mix(vec3(.90, .92, 1.0), vec3(1.06, 1.02, .96), k);
    float f = smoothstep(.5, .08, w); return c * (1. + f * (.16 * smoothstep(.72, .98, t) - .22 * smoothstep(.24, .0, t))); }`;

/** What only the finished land knows, painted at 25 cm: R soft shade where things stand and cliffs meet the ground, G how far the glass's edge is (128 on it), B paving, A distance to a trodden way (4 m = 1). */
export function paintMap(f, phys, marks) {
  const { px: glass, w, h, S } = f.glass, x0 = f.x0, z0 = f.z0, px = new Uint8Array(w * h * 4), Wg = f.W, ao = new Float32Array(f.h.length), DIR = [[1, 0], [0, 1], [-1, 0], [0, -1], [1, 1], [-1, 1], [-1, -1], [1, -1]];
  for (let j = 0, i = 0; j < f.H; j++) for (let a = 0; a < Wg; a++, i++) { if (f.h[i] < -2) continue; let o = 0; for (const [dx, dz] of DIR) { let top = 0; for (const k of [1, 2, 4]) { const x = a + dx * k, z = j + dz * k; if (x < 0 || z < 0 || x >= Wg || z >= f.H) break; const t = (f.h[z * Wg + x] - f.h[i]) / (k * f.cell * (dx && dz ? 1.414 : 1)); if (t > top) top = t; } o += top / Math.sqrt(1 + top * top); } ao[i] = clamp((o / 8 - 0.17) * 1.35, 0, 0.7); }
  for (let i = 0, k = 1; i < glass.length; i++, k += 4) { px[k] = glass[i]; px[k + 2] = 255; } const Q = Math.round(f.cell / S);
  for (let j = 0; j < f.nz; j++) for (let a = 0; a < f.nx; a++) { const k = j * Wg + a, k2 = k + Wg, c = f.cobble; if (!(ao[k] || ao[k + 1] || ao[k2] || ao[k2 + 1] || c[k] || c[k + 1] || c[k2] || c[k2 + 1])) continue;
    for (let y = 0; y < Q; y++) { const q = (y + 0.5) / Q, L = ao[k] * (1 - q) + ao[k2] * q, R = ao[k + 1] * (1 - q) + ao[k2 + 1] * q, Lc = c[k] * (1 - q) + c[k2] * q, Rc = c[k + 1] * (1 - q) + c[k2 + 1] * q; for (let x = 0, i = ((j * Q + y) * w + a * Q) * 4; x < Q; x++, i += 4) { const p = (x + 0.5) / Q; px[i] = (L + (R - L) * p) * 255; px[i + 2] = Lc + (Rc - Lc) * p; } } }
  const box = (x, z, r, fn) => { const a0 = Math.max(0, ((x - r - x0) / S) | 0), a1 = Math.min(w - 1, ((x + r - x0) / S) | 0), b0 = Math.max(0, ((z - r - z0) / S) | 0), b1 = Math.min(h - 1, ((z + r - z0) / S) | 0); for (let j = b0; j <= b1; j++) for (let a = a0; a <= a1; a++) fn(x0 + (a + 0.5) * S - x, z0 + (j + 0.5) * S - z, (j * w + a) * 4); };
  const stand = (x, z, hx, hz, c, s, k, r) => box(x, z, Math.hypot(hx, hz) + r, (dx, dz, i) => { const d = hz ? Math.hypot(Math.max(0, Math.abs(dx * c - dz * s) - hx), Math.max(0, Math.abs(dx * s + dz * c) - hz)) : Math.max(0, Math.hypot(dx, dz) - hx); if (d >= r) return; const t = 1 - d / r, v = t * t * k * 255; if (v > px[i]) px[i] = v; });
  for (const c of phys.solids) { const y = phys.terrain(c.x, c.z), tall = Math.max(c.y1, c.y1b) + (c.roof || 0) - y; if (c.clear || c.y0 > y + 0.7 || tall < 0.25) continue; stand(c.x, c.z, c.box ? c.hx : c.r, c.box ? c.hz : 0, c.c, c.s, clamp(0.45 + tall * 0.1, 0, 0.8), clamp(0.3 + tall * 0.22, 0.35, 1.5)); }
  for (const [x, z, r, k = 0.55, sp = 0.5] of marks) stand(x, z, r, 0, 1, 0, k, sp);
  for (const { pts } of LANES.filter((t) => t.paint === 'dirt')) for (let q = 0; q < pts.length - 1; q++) { const [ax, az] = pts[q], [bx, bz] = pts[q + 1], ex = bx - ax, ez = bz - az, l2 = ex * ex + ez * ez, mx = (ax + bx) / 2, mz = (az + bz) / 2; box(mx, mz, Math.sqrt(l2) / 2 + 4, (dx, dz, i) => { const x = mx + dx - ax, z = mz + dz - az, t = clamp((x * ex + z * ez) / l2), d = Math.hypot(x - ex * t, z - ez * t) * 63.75; if (d < px[i + 3]) px[i + 3] = d; }); }
  const t = new THREE.DataTexture(px, w, h, THREE.RGBAFormat); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
}

/** 256 px tile of broken plates. R how far the nearest crack of the salt pan is, B a tone for each plate; G the same for shattered glass, A its tone. */
export function webTexture() {
  const N = 256, px = new Uint8Array(N * N * 4), sheet = (p, seed, wild, o, reach) => { const r = rng(seed), c = Array.from({ length: p * p }, () => [r(), r(), r()]);
    for (let j = 0, k = 0; j < N; j++) for (let i = 0; i < N; i++, k += 4) { const x = (i / N) * p, y = (j / N) * p, X = Math.floor(x), Y = Math.floor(y); let a = 9, b = 9, ax = 0, ay = 0, bx = 0, by = 0, t = 0;
      for (let v = -2; v < 3; v++) for (let u = -2; u < 3; u++) { const q = c[((Y + v + p) % p) * p + ((X + u + p) % p)], dx = X + u + 0.5 + (q[0] - 0.5) * wild - x, dy = Y + v + 0.5 + (q[1] - 0.5) * wild - y, d = dx * dx + dy * dy; if (d < a) { b = a; bx = ax; by = ay; a = d; ax = dx; ay = dy; t = q[2]; } else if (d < b) { b = d; bx = dx; by = dy; } }
      const ex = bx - ax, ey = by - ay, l = Math.hypot(ex, ey) || 1, e = ((ax + bx) * ex + (ay + by) * ey) / (2 * l); px[k + o] = clamp(e / reach) * 255; px[k + o + 2] = t * 255; } };
  sheet(12, 5, 0.86, 0, 0.42); sheet(7, 9, 1.15, 1, 0.42);
  const t = new THREE.DataTexture(px, N, N, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
}

/** How high the land stands against the sky seen from every point of a grid, looking toward `az` (0 east, 90 degrees south): the tangent of that angle.
 *  Walks each line once from the sunny end, keeping only the crests that later points can still see, so it is exact and costs next to nothing. */
export function skyline(h, W, H, cell, az) {
  const dx = Math.cos(az), dz = Math.sin(az), wide = Math.abs(dx) >= Math.abs(dz), n = wide ? W : H, m = wide ? H : W, lead = wide ? dx : dz, k = (wide ? dz / dx : dx / dz) * Math.sign(lead), rise = cell * Math.hypot(1, k), get = wide ? (i, j) => h[j * W + i] : (i, j) => h[i * W + j], out = new Float32Array(W * H);
  const r0 = Math.floor(Math.min(0, -k * (n - 1))) - 1, r1 = Math.ceil(Math.max(m - 1, m - 1 - k * (n - 1))) + 1, T = new Float32Array((r1 - r0 + 1) * n), sx = new Float32Array(n), sy = new Float32Array(n);
  for (let r = r0, q = 0; r <= r1; r++, q += n) { let top = 0; // s runs toward the sun
    for (let s = n - 1; s >= 0; s--) { const j = r + k * s; if (j < 0 || j > m - 1) continue; const i = lead > 0 ? s : n - 1 - s, a = Math.floor(j), f = j - a, y = a + 1 < m ? get(i, a) * (1 - f) + get(i, a + 1) * f : get(i, a), x = s * rise;
      while (top > 1 && (sy[top - 1] - y) * (sx[top - 2] - x) <= (sy[top - 2] - y) * (sx[top - 1] - x)) top--; T[q + s] = top ? Math.max(0, (sy[top - 1] - y) / (sx[top - 1] - x)) : 0; sx[top] = x; sy[top++] = y; } }
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const s = lead > 0 ? i : n - 1 - i, r = j - k * s - r0, a = Math.floor(r), f = r - a, v = T[a * n + s] * (1 - f) + T[(a + 1) * n + s] * f; out[wide ? j * W + i : i * W + j] = v; }
  return out;
}
/** The eight skylines packed two by four into textures anything on this land can ask. */
export function skyTextures(f, solids = []) {
  const { W, H, cell, x0, z0 } = f, h = Float32Array.from(f.h, (v) => Math.max(v, 0)), half = THREE.DataUtils.toHalfFloat, A = new Uint16Array(W * H * 4), B = new Uint16Array(W * H * 4);
  for (const c of solids) { const top = Math.max(c.y1, c.y1b) + (c.roof || 0) * 0.6, r = c.box ? Math.min(c.hx, c.hz) : c.r; if (c.ghost || c.clear || r < 1.5 || top > 90) continue; for (let j = Math.ceil((c.z - c.rad - z0) / cell); j <= (c.z + c.rad - z0) / cell; j++) for (let i = Math.ceil((c.x - c.rad - x0) / cell); i <= (c.x + c.rad - x0) / cell; i++) { const dx = x0 + i * cell - c.x, dz = z0 + j * cell - c.z, k = j * W + i; if (k < 0 || k >= h.length || top < f.h[k] + 3.5) continue; if (c.box ? Math.abs(dx * c.c - dz * c.s) < c.hx - 0.4 && Math.abs(dx * c.s + dz * c.c) < c.hz - 0.4 : Math.hypot(dx, dz) < c.r - 0.4) h[k] = Math.max(h[k], top); } }
  // a wall set down on a grid of a metre and a half throws a shade with teeth; what the walls add is rubbed smooth, the crests of the dunes stay as sharp as they are
  const bare = Float32Array.from(f.h, (v) => Math.max(v, 0)), rub = (t, t0) => { const d = t.map((v, i) => v - t0[i]), e = new Float32Array(d.length); for (let pass = 0; pass < 2; pass++) { for (let j = 1; j < H - 1; j++) for (let a = 1, i = j * W + 1; a < W - 1; a++, i++) e[i] = d[i] || d[i - 1] || d[i + 1] || d[i - W] || d[i + W] ? (4 * d[i] + 2 * (d[i - 1] + d[i + 1] + d[i - W] + d[i + W]) + d[i - W - 1] + d[i - W + 1] + d[i + W - 1] + d[i + W + 1]) / 16 : 0; d.set(e); } for (let i = 0; i < t.length; i++) t[i] = t0[i] + d[i]; return t; };
  BEARINGS.forEach((az, d) => { const t = rub(skyline(h, W, H, cell, az), skyline(bare, W, H, cell, az)), P = d < 4 ? A : B; for (let i = 0; i < t.length; i++) P[i * 4 + (d % 4)] = half(t[i]); });
  return [A, B].map((d) => { const t = new THREE.DataTexture(d, W, H, THREE.RGBAFormat, THREE.HalfFloatType); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t; });
}

let flat = null;
/** All of the light or none of it: who stands in the sun is worked out by the shaders below, not by a ramp. */
export const flatRamp = () => { if (!flat) { flat = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1, THREE.RGBAFormat); flat.needsUpdate = true; } return flat; };
/** Puts `gSun` (0..1, set by the material) in front of the sun and the moon, so that every kind of shade comes out in the same colour. */
export const sunGate = () => THREE.ShaderChunk.lights_fragment_begin.replace('getDirectionalLightInfo( directionalLight, directLight );', 'getDirectionalLightInfo( directionalLight, directLight ); directLight.color *= gSun;');
export const HAZE_GLSL = `
  float cut(float x, float e){ return clamp((x - e) / max(fwidth(x) * 1.6, .004) + .5, 0., 1.); } // a brush edge: one soft pixel wide, near or far
  float pen(float d, float w){ return clamp((w - d) / max(fwidth(d) * 1.3, .002) + .5, 0., 1.); } // a drawn line where d is less than w`;

const normals = (h, W, H, cell) => { const nor = new Float32Array(W * H * 3); for (let j = 0, i = 0; j < H; j++) for (let a = 0; a < W; a++, i++) { const l = h[a ? i - 1 : i], r = h[a < W - 1 ? i + 1 : i], u = h[j ? i - W : i], d = h[j < H - 1 ? i + W : i], x = (l - r) / (2 * cell), z = (u - d) / (2 * cell), q = 1 / Math.hypot(x, 1, z); nor[i * 3] = x * q; nor[i * 3 + 1] = q; nor[i * 3 + 2] = z * q; } return nor; };
/** How sharply the ground folds over at each point: 1 along the brink of a dune. */
const brinks = (h, W, H, cell) => { const c = new Uint8Array(W * H); for (let j = 1; j < H - 1; j++) for (let a = 1, i = j * W + 1; a < W - 1; a++, i++) c[i] = 255 * clamp(((h[i] * 4 - h[i - 1] - h[i + 1] - h[i - W] - h[i + W]) / (cell * cell) - 0.05) / 0.26); return c; };

/** The same ground in as few triangles as its shape allows. Two by two cells become a fan round their middle; an edge is split in two only where its midpoint stands more than `eps` off the straight line,
 *  or where keep(i) says so. Both neighbours ask the same question about the edge they share, so nothing ever gapes. put(a, b, c) takes the corners. */
function sparse(h, W, a0, a1, b0, b1, eps, keep, put) {
  const split = (p, m, q) => keep(m) || Math.abs(h[m] - (h[p] + h[q]) / 2) > eps;
  for (let j = b0; j < b1; j += 2) for (let a = a0; a < a1; a += 2) {
    const o = j * W + a, c = o + W + 1, ring = []; for (const [p, m, q] of [[o, o + W, o + 2 * W], [o + 2 * W, o + 2 * W + 1, o + 2 * W + 2], [o + 2 * W + 2, o + W + 2, o + 2], [o + 2, o + 1, o]]) { ring.push(p); if (split(p, m, q)) ring.push(m); }
    if (ring.length === 4 && Math.abs(h[c] - (h[o] + h[o + 2 * W + 2]) / 2) < eps && Math.abs(h[c] - (h[o + 2] + h[o + 2 * W]) / 2) < eps) { put(ring[0], ring[1], ring[2]); put(ring[0], ring[2], ring[3]); } else for (let i = 0; i < ring.length; i++) put(c, ring[i], ring[(i + 1) % ring.length]);
  }
}

function groundMaterial(U, far) {
  const mat = patch(toon(0xffffff, { rim: 0, gradientMap: flatRamp() }), far ? 'far dunes' : 'dunes', (s) => {
    for (const k of ['uNoise', 'uWeb', 'uPaint', 'uPaintRect', 'uRect', 'uHz0', 'uHz1', 'uHw0', 'uHw1', 'uSunTan', 'uSunLit', 'uSunDir', 'uSunCol', 'uTime', 'uDay', 'uLow', 'uDust', 'uGlow', 'uHeat', 'uGust', 'uSkyTint', 'uZenith', 'uFogColor', 'uGlass', 'uTide', 'uFocus']) s.uniforms[k] = U[k];
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      attribute vec4 aW; ${far ? 'attribute vec4 aH0, aH1;' : 'uniform sampler2D uHz0, uHz1; uniform vec4 uRect;'} uniform vec4 uHw0, uHw1; uniform sampler2D uNoise; uniform float uTime, uHeat; varying vec4 vW; varying vec3 vP, vNw; varying vec2 vSky;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vW = aW; vP = position; vNw = normal; ${far ? 'vSky.x = dot(aH0, uHw0) + dot(aH1, uHw1);' : 'vec2 huv = (position.xz - uRect.xy) * uRect.zw; vSky.x = dot(textureLod(uHz0, huv, 0.), uHw0) + dot(textureLod(uHz1, huv, 0.), uHw1);'}
        vSky.y = textureLod(uNoise, position.xz * .0046 + .5 + uTime * vec2(.0026, -.0009), 0.).r;
        float away = distance(position.xz, cameraPosition.xz); transformed.y += uHeat * smoothstep(70., 260., away) * sin(uTime * 4.6 + position.x * .31 + position.z * .23) * .0016 * away; // the far ground swims in the heat`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec4 vW; varying vec3 vP, vNw; varying vec2 vSky; uniform sampler2D uNoise, uWeb, uPaint; uniform float uTime, uSunTan, uSunLit, uDay, uLow, uDust, uGlow, uHeat, uGust, uTide; uniform vec4 uPaintRect, uFocus; uniform vec3 uSunDir, uSunCol, uSkyTint, uZenith, uFogColor, uGlass; float gSun = 1.;
      float hash1(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); } ${HAZE_GLSL} ${ROCK_GLSL}`)
      .replace('#include <color_fragment>', `
        vec2 P = vP.xz; float vd = length(vViewPosition), fine = 1. - smoothstep(8., 26., vd), some = 1. - smoothstep(35., 110., vd); vec3 n0 = normalize(vNw), V = normalize(cameraPosition - vP); float upw = n0.y;
        vec4 nA = texture2D(uNoise, P * .011), nB = texture2D(uNoise, P * .057), nC = texture2D(uNoise, vec2(P.x * .94 - P.y * .34, P.y * .94 + P.x * .34) * vec2(.12, .34)), pt = ${far ? 'vec4(0., 1., 0., 1.)' : 'texture2D(uPaint, (P - uPaintRect.xy) * uPaintRect.zw)'};
        float tear = (nB.g - .5) * .55 + (nC.g - .5) * .45, along = P.x * .94 - P.y * .34, lee = smoothstep(.90, .84, upw), bed = vW.x * smoothstep(6.9, 5.0, vP.y + (nB.g - .5) * 2.4); /* a dune on the old sea bed is still a dune: that is how it rides, too (slip in layout.js) */
        // sand: cream on the crests, apricot below, rose where it slid; combed by the wind on the long sides
        vec3 col = mix(${lit(0xf9d0a8)}, ${lit(0xefb291)}, smoothstep(.40, .60, nA.g * .55 + nB.r * .25 + nC.r * .20)); col = mix(col, ${lit(0xfbddc0)}, smoothstep(.56, .68, nA.r * .55 + nC.g * .45) * .6); col = mix(col, ${lit(0xe89c8a)}, clamp(lee * .55 + smoothstep(9., 4., vP.y) * .28 * smoothstep(.35, .6, nA.b + nB.r - .5), 0., .8));
        float rs = dot(vec2(.94, -.34), uSunDir.xz) > 0. ? 1. : -1., warp = (nB.r - .5) * 24. + 5. * sin(P.x * .083 + 1.7 * sin(P.y * .061)) + 4.5 * sin(P.y * .097 + 1.9 * sin(P.x * .047 + 2.)) + 2. * sin((P.x + P.y) * .21), sway = 3.6 * sin(P.y * .071 + 1.5 * sin(P.x * .083 + 1.)) + 2.6 * sin(P.x * .12 + 2. * sin(P.y * .053)), r1 = sin(along * 10.6 + P.y * .9 + warp) * rs, r2 = sin(along * 1.45 + P.y * .16 + sway + (nB.g - .5) * 4.) * rs, comb = (1. - lee) * (1. - .75 * bed);
        col *= 1. + fine * comb * (.075 * smoothstep(.35, .95, r1) - .11 * smoothstep(-.25, -.9, r1)) + some * comb * (.040 * smoothstep(.55, .95, r2) - .055 * smoothstep(-.62, -.96, r2));
        if (lee > .01) { vec2 dn = n0.xz * n0.xz; float ew = smoothstep(.32, .68, dn.x / max(dn.x + dn.y, 1e-5)); /* which way it falls: the runs are drawn along x on one kind of slope, along z on the other. Never along the slope's own heading, or they close into rings */
          vec4 sl = mix(texture2D(uNoise, vec2(P.x * .19, vP.y * .035)), texture2D(uNoise, vec2(P.y * .19 + .5, vP.y * .035)), ew); col *= 1. + lee * (.07 * smoothstep(.52, .60, sl.g) - .09 * smoothstep(.46, .38, sl.g));
          if (fine > .02) { vec4 s2 = mix(texture2D(uNoise, vec2(P.x * .61, vP.y * .09)), texture2D(uNoise, vec2(P.y * .61 + .5, vP.y * .09)), ew); col *= 1. + lee * fine * (.05 * smoothstep(.53, .58, s2.g) - .06 * smoothstep(.45, .40, s2.g)); } } // tongues where the lee let go, and the fine runs between them
        // the old sea bed: pale silt in cracked plates, salt along the cracks, shell and pebble
        if (bed > .01) { vec4 wb = texture2D(uWeb, P * .052 + (nB.rg - .5) * .03); float plate = smoothstep(.36, .60, nA.b * .55 + nB.g * .45), crack = smoothstep(.16 + vd * .004, .05, wb.r) * plate * smoothstep(60., 18., vd); vec3 b = mix(${lit(0xd9c4b6)}, ${lit(0xc4aaa4)}, smoothstep(.38, .60, nA.g * .6 + nB.r * .4)); b *= .95 + .11 * wb.b * plate; b = mix(b, ${lit(0xf3e8dc)}, smoothstep(.55, .68, nA.r * .5 + nB.b * .5) * .55); b = mix(b, b * vec3(.66, .58, .62), crack); b = mix(b, ${lit(0xfaf1e6)}, smoothstep(.30, .16, wb.r) * (1. - crack) * plate * some * .35);
          if (fine > .01) { vec2 q = P * 2.2, id = floor(q); float h = hash1(id), r = .06 + .13 * fract(h * 71.); vec2 o = fract(q) - .5 - (vec2(h, fract(h * 17.)) - .5) * .6; float l = length(o * vec2(1., 1.3)), on = step(.80, fract(h * 43.)) * fine; b *= 1. - .28 * on * smoothstep(r + .07, r, length(o * vec2(1., 1.3) - vec2(.02, .05))); b = mix(b, mix(mix(${lit(0xf6e6da)}, ${lit(0xd99a92)}, step(.7, fract(h * 91.))), ${lit(0x9a8f94)}, step(.82, fract(h * 29.))), on * smoothstep(r, r - .03, l)); }
          col = mix(col, b, smoothstep(.15, .85, bed + tear * .5)); }
        // the water's edge, and the harbour on the morning the sea comes back
        float wl = vP.y - uTide * .45 + (nB.r - .5) * .36 + (nC.r - .5) * .14, damp = smoothstep(.72, .46, wl), wet = smoothstep(.42, .18, wl), pool = uTide * smoothstep(1.95, 1.78, vP.y + (nB.r - .5) * .1) * step(1.2, vP.y) * step(P.x, -76.); damp = max(damp, pool); wet = max(wet, pool);
        col = mix(col, ${lit(0xb08e80)}, damp * .8); col = mix(col, ${lit(0x86706e)}, wet * .8); col = mix(col, ${lit(0xfff4e6)}, smoothstep(.030, .012, abs(wl - .68)) * .5 * step(.4, nB.g)); col = mix(col, ${lit(0x6f9c94)}, smoothstep(-.02, -.7, vP.y));
        // trodden ways and the town's worn earth
        float road = pt.a * 4. + (nB.r - .5) * .6, worn = max(smoothstep(1.5, .5, road), vW.w * .5 * smoothstep(.42, .62, nB.g * .6 + nC.r * .4)); col = mix(col, ${lit(0xc7a08a)}, worn * .55); col = mix(col, ${lit(0xf0d4b4)}, smoothstep(.7, .2, road) * .45);
        // ballast stones: every one came here in the belly of a ship. A chip of glass here and there
        if (pt.b > .02) { vec2 sc = vec2(1.62, 2.0), q = P * sc + (nB.rg - .5) * .9; float row = floor(q.y); q.x += .5 * mod(row, 2.) + fract(sin(row * 12.7) * 43.) * .4; vec2 id = vec2(floor(q.x), row), fr = fract(q) - .5, ab; float r = hash1(id), r2 = fract(r * 57.3), pw = vd * .0024; ab = abs(fr + (vec2(r2, fract(r * 91.7)) - .5) * .10 + (nC.rg - .5) * .16) * (vec2(.94, .90) + .18 * vec2(fract(r * 23.1), r2));
          float laid = texture2D(uPaint, (P - fr / sc - uPaintRect.xy) * uPaintRect.zw).b, on = step(.40 + .34 * (r2 - .5), laid), edge = sqrt(sqrt(ab.x * ab.x * ab.x * ab.x + ab.y * ab.y * ab.y * ab.y)), stone = on * (1. - smoothstep(.405 - pw, .445 + pw, edge)), dist = smoothstep(10., 38., vd);
          vec3 cc = mix(${lit(0xb7a59c)}, ${lit(0xd2bfae)}, r); cc = mix(cc, ${lit(0xc49a86)}, step(.72, r2) * .8); cc = mix(cc, ${lit(0x8fd8c4)}, step(.955, fract(r * 131.))); cc *= .92 + .18 * smoothstep(.35, .65, nA.g * .4 + nB.g * .6); float lean = dot(fr, vec2(-.55, -.83)); cc *= 1. + fine * (.12 * smoothstep(.14, .40, lean) - .15 * smoothstep(.14, .40, -lean));
          vec3 paved = mix(col * .74, cc, stone); paved = mix(paved, mix(col, ${lit(0xbfaca0)}, pt.b) * (.95 + .10 * r), dist * .8); paved = mix(paved, col, smoothstep(.58, .70, nB.r) * .55); col = mix(col, paved, max(stone, smoothstep(.22, .42, pt.b + tear * .45))); }
        // rock: where the ground stands up, and bare on top of the heads and the massif, half buried in blown sand
        float drift = smoothstep(.44, .56, nB.r * .5 + nA.g * .3 + nC.r * .2), top = vW.y * smoothstep(.80, .90, upw), rk0 = max(smoothstep(.80, .72, upw + tear * .12) * smoothstep(.02, .16, vW.y), top * (1. - drift)), rk = smoothstep(.41, .59, rk0 + ((nC.r - .5) * .9 + (nB.b - .5) * .5) * smoothstep(0., .25, rk0) * smoothstep(1., .75, rk0)); // the edge between sand and rock is torn, never a blur, however near you stand
        vec3 nW = n0; col = mix(col, col * vec3(.72, .62, .70), smoothstep(.0, .6, rk0) * .8); if (rk > .004) { float turn = n0.x * n0.z, side = (vP.x - vP.z * sign(turn)) * .75, far = clamp(log2(vd * .03), 0., 6.); vec4 ck = mix(textureLod(uNoise, vec2((vP.x + vP.z) * .04125, vP.y * .030 + nA.g * .3), far), textureLod(uNoise, vec2((vP.x - vP.z) * .04125, vP.y * .030 + nA.g * .3), far), smoothstep(-.07, .07, turn)), fl = textureLod(uNoise, vec2(side * .021 + .3, vP.y * .010), far);
          float y = vP.y * .33 + nA.r * 1.5 + .42 * sin(vP.y * .83 + nA.g * 5.) + (nB.g - .5) * .30 + (ck.g - .5) * .35; vec3 rc = ledges(y, vd * .0009); rc *= mix(vec3(1.), vec3(.84, .74, .84), smoothstep(.58, .66, ck.r)); rc = mix(rc, rc * vec3(1.10, 1.04, .98), smoothstep(.44, .36, ck.b)); rc *= 1. - fine * .16 * smoothstep(.055, .02, abs(nC.g - .5)); rc = mix(rc, mix(${lit(0xdca68c)}, ${lit(0xf0c8a6)}, smoothstep(.4, .6, nB.g)), top * .85);
          nW = normalize(n0 + normalize(vec3(-n0.z, .001, n0.x)) * ((fl.r - .5) * 3.2 + (ck.r - .5) * 1.1) * (1. - top)); // the wall bulges and hollows, whatever the grid under it says
          float dr = textureLod(uNoise, vec2(side * .36, .71), 0.).g - .625 - max(16. - vP.y, 0.) * .0085 - smoothstep(.56, .46, textureLod(uNoise, vec2(side * .055, .37), 0.).g) * .2, hang = smoothstep(.0, .010, dr) * (1. - top) * smoothstep(.6, .45, upw) * smoothstep(.015, .07, abs(turn)); rc = mix(rc, mix(${lit(0x58bfa8)}, ${lit(0xc8f6e2)}, smoothstep(.030, .045, dr)), hang * .85); // a little glass ran over the edge while it was hot
          col = mix(col, rc, rk); }
        col *= mix(vec3(1.), vec3(.52, .44, .60), pt.r);
        // who stands in the sun: slopes turned from it, everything behind something higher, and what a cloud is passing over
        vec3 nE = normalize(vec3(n0.x * 1.5, n0.y, n0.z * 1.5)); float q = dot(nE, uSunDir) / max(uSunDir.y, .14) + (nB.g - .5) * .10 + r2 * .02 * some, face = .68 * smoothstep(.36, .42, q) + .32 * smoothstep(.70, .77, q), rq = dot(nW, uSunDir), rf = .55 * smoothstep(-.02, .05, rq) + .45 * smoothstep(.26, .36, rq); face = mix(face, rf, rk * (1. - top));
        float veil = cut(uSunTan - vSky.x + (nB.g - .5) * .035 * uSunTan, 0.), cloud = 1. - .52 * smoothstep(.655, .675, vSky.y) * uDay; gSun = face * veil * cloud; float litK = gSun * uSunLit;
        col = mix(col, col * vec3(1., .90, 1.02), 1. - litK); col = mix(col, ${lit(0xfff0cf)}, smoothstep(.25, .9, vW.z) * (1. - rk) * (.30 + .45 * litK)); // a brink catches light from both sides
        // the lens on the mesa gathers the sun into one bright coin and drags it across the land all day
        float coin = length((P - uFocus.xy) * vec2(1., 1.)); if (coin < 7.) { float ring = smoothstep(uFocus.z * 1.5, uFocus.z * .7, coin) * .5 + smoothstep(uFocus.z * .55, uFocus.z * .40, coin) + smoothstep(.22, .0, abs(coin - uFocus.z * 1.15)) * .5; totalEmissiveRadiance += uSunCol * ring * uFocus.w; }
        // glass
        float wetK = wet * smoothstep(-.12, .02, vP.y) * (1. - rk), F = pow(1. - clamp(dot(V, n0), 0., 1.), 3.);
        ${far ? '' : `float e = (pt.g * 255. - 128.) / 42. + (nB.g - .5) * .46 + (nC.r - .5) * .20;
        if (e < .7) { vec4 nD = texture2D(uNoise, vec2(along * .13, (P.y * .94 + P.x * .34) * .47) + .19); // the wind's own hand, close to: sand lies on the glass in combed streaks and eats into its edge
          e += (nD.g - .5) * .62 * some; float into = -e, sift = nB.r * .42 + mix(nB.g, nC.g, some) * .36 + nD.r * .22 + .13 * smoothstep(1.1, .0, into) - .08 * smoothstep(.6, 2.4, into), heap = cut(sift, .575), veil2 = smoothstep(.485, .580, sift) * (.30 + .45 * smoothstep(.40, .62, nD.b)), gm = clamp(into / max(fwidth(e) * 1.6, .05) + .5, 0., 1.) * (1. - heap) * (1. - rk);
          col = mix(col, col * vec3(.66, .50, .54), smoothstep(.55, .0, e) * (1. - gm) * (1. - .8 * heap) * (.45 + .55 * smoothstep(.36, .60, nD.g)) * .85); // sand scorched round it
          if (some > .02 && e > .0) { vec2 q = P * 4.6 + nD.rg * .8, id = floor(q); float h = hash1(id); vec2 o = fract(q) - .5 - (vec2(h, fract(h * 17.)) - .5) * .5; float r = .10 + .20 * fract(h * 71.), chip = step(.66 + .5 * e, fract(h * 43.)) * smoothstep(r, r - .06, abs(o.x) + abs(o.y) * 1.4) * some; col = mix(col, mix(${lit(0x6fd0b4)}, ${lit(0xdcfff2)}, step(.0, o.x + o.y)), chip * .9); } // crumbs of it lie about
          if (gm > .004) { float deep = smoothstep(.0, 1.3, into), look = smoothstep(.05, .45, V.y); vec4 wb = texture2D(uWeb, P * .041 + (nB.rg - .5) * .006); vec2 par = V.xz / max(V.y, .40), tilt = (vec2(wb.a, fract(wb.a * 7.31)) - .5) * smoothstep(.03, .30, wb.g); vec3 gN = normalize(vec3(n0.x, n0.y * 1.3, n0.z) + vec3(tilt.x, 0., tilt.y) * .17 * deep);
            vec4 d2 = texture2D(uWeb, (P - par * .50) * .066 + .37), d3 = texture2D(uNoise, (P - par * .9) * .047); float crack = smoothstep(.060, .026, wb.g) * some * smoothstep(.45, .58, nA.r * .5 + nB.g * .5), under = pen(d2.g, .035) * some * look, sunk = into + (d3.g - .5) * 2.0 * look + (nB.b - .5) * .5, wq = .05 + vd * .012;
            // four sheets of colour, one under the other, each with its own shore: mint where it is thin, a blue you cannot see the bottom of in the middle
            vec3 g = mix(${lit(0xb4eed8)}, ${lit(0x66cfb4)}, smoothstep(.16 - wq, .16 + wq, sunk)); g = mix(g, ${lit(0x35ab9d)}, smoothstep(.62 - wq, .62 + wq, sunk) * .95); g = mix(g, ${lit(0x187a80)}, smoothstep(1.20 - wq, 1.20 + wq, sunk) * .90); g = mix(g, ${lit(0x0d4c63)}, smoothstep(1.90 - wq, 1.90 + wq, sunk) * .85);
            g *= .90 + .20 * smoothstep(.35, .65, d3.r); g *= mix(1., .86 + .30 * d2.a, deep * look); g = mix(g, ${lit(0xc8fbe6)}, under * .24 * smoothstep(.3, 1.2, sunk));
            float bolt = smoothstep(.030, .006, abs(texture2D(uNoise, P * .031 + .21).g - .5 + (nC.g - .5) * .06)) * deep * (.4 + .6 * step(.45, wb.a)); g = mix(g, ${lit(0xeafff6)}, bolt * .45 * look); // the lightning itself, still in there
            vec3 R = reflect(-V, gN); float up = max(R.y, 0.), Fg = .06 + .80 * pow(1. - clamp(dot(V, gN), 0., 1.), 3.6); vec3 sky = mix(uFogColor, uSkyTint, smoothstep(.0, .26, up)); sky = mix(sky, uZenith, smoothstep(.28, .85, up));
            // streaks: bright things far off, lying in the glass the way lamps lie in a wet street. They keep their bearing as you walk, and every plate throws them a little aside
            float bear = atan(V.z, V.x) * 1.2732395 + tilt.x * .22, s1 = textureLod(uNoise, vec2(bear, .13 + vd * .006), 0.).g, s2 = textureLod(uNoise, vec2(bear * 3.375, .61 + vd * .011), .6).r, /* 8 and 27 times round: the noise has to meet itself where the angle starts again */ shine = (.65 * smoothstep(.54, .64, s1) + smoothstep(.585, .66, s2)) * look * (1. - smoothstep(30., 70., vd)) * smoothstep(.05, .7, into);
            float spec = pow(max(dot(R, uSunDir), 0.), 160.) * 3. + pow(max(dot(R, uSunDir), 0.), 14.) * .22, lip = cut(into, .02) * (1. - cut(into, .05 + .16 * smoothstep(.40, .66, nD.r))) * smoothstep(.40, .50, nD.b * .5 + nB.g * .5), film = veil2 * (1. - .35 * deep);
            col = mix(col, g * (1. - Fg * .8), gm * (1. - film)); col = mix(col, ${lit(0xeafff6)}, gm * max(lip * .85, crack * .50) * (1. - film * .7)); vec3 glint = sky * (Fg * .95 + shine * .36) + uSunCol * spec * veil * uSunLit; totalEmissiveRadiance += gm * glint * (1. - film * .8);
            float beat = .82 + .18 * sin(uTime * .7 + nA.r * 22. - dot(P, vec2(.05, .03))); totalEmissiveRadiance += gm * (1. - film * .6) * uGlass * uGlow * beat * (.045 + .11 * deep + .60 * bolt + .20 * lip + .16 * under + .22 * crack); gSun = mix(gSun, max(gSun, .35), gm); }
          else if (uGlow > .01) totalEmissiveRadiance += uGlass * uGlow * .035 * smoothstep(.5, .0, e); }`}
        totalEmissiveRadiance += mix(uFogColor, uSkyTint, .5) * wetK * (.05 + .60 * F); col *= 1. - wetK * .45 * F;
        // grains of glass in the sand wink as you pass
        if (fine > .01) { vec2 g = P * 17., id = floor(g); float h = hash1(id), w = hash1(id + floor(dot(V.xz, vec2(9., 7.)) + h * 9.)); totalEmissiveRadiance += (uSunCol * litK + uGlass * uGlow * .5) * step(.9945, h) * step(.62, w) * smoothstep(.42, .10, length(fract(g) - .5)) * smoothstep(17., 5., vd) * (1. - rk) * .9; }
        // sand runs along the ground when it blows
        if (uDust > .01) { float run = texture2D(uNoise, vec2(along * .035 - uTime * .55, (P.y * .94 + P.x * .34) * .20)).r; col = mix(col, ${lit(0xf3c9a0)}, smoothstep(.50, .66, run) * uDust * .55); }
        // heat: far off and low down, the sky lies on the ground like water
        float mir = uHeat * smoothstep(48., 150., vd) * smoothstep(.135, .03, V.y) * step(.0, V.y) * (1. - rk) * smoothstep(.90, .97, upw); if (mir > .01) { float s1 = texture2D(uNoise, vec2(gl_FragCoord.x * .00052 + nA.r * .06, V.y * 5.2 + uTime * .010)).r * .62 + texture2D(uNoise, vec2(gl_FragCoord.x * .0021, V.y * 15. - uTime * .021)).g * .38; float m = smoothstep(.505, .545, s1) * mir * .80; totalEmissiveRadiance = mix(totalEmissiveRadiance, mix(uFogColor, uSkyTint, .45) * .86, m); col *= 1. - m; }
        diffuseColor.rgb = col;`)
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n vec3 fN = normalize(cross(dFdx(vViewPosition), dFdy(vViewPosition))); normal = normalize(mix(normal, fN, rk * .15));')
      .replace('#include <lights_fragment_begin>', sunGate());
  });
  return mat;
}

export function createTerrain(G, U, f) {
  const group = new THREE.Group(), { W, H, nx, nz, cell, x0, z0, h } = f, mat = groundMaterial(U, false), distant = groundMaterial(U, true); group.name = 'terrain';
  const nor = normals(h, W, H, cell), brink = brinks(h, W, H, cell), CX = 8, CZ = 8, qx = nx / CX, qz = nz / CZ, inks = new Map(), brows = new Map(); let tris = 0;
  for (let cz = 0; cz < CZ; cz++) for (let cx = 0; cx < CX; cx++) {
    const remap = new Map(), pos = [], nr = [], wt = [], idx = [], ink = [], brow = [];
    const vert = (i) => { let k = remap.get(i); if (k === undefined) { k = pos.length / 3; remap.set(i, k); pos.push(x0 + (i % W) * cell, h[i], z0 + Math.floor(i / W) * cell); nr.push(nor[i * 3], nor[i * 3 + 1], nor[i * 3 + 2]); wt.push(f.bed[i], f.rock[i], f.rock[i] > 40 ? 0 : brink[i], f.town[i]); } return k; };
    const tri = (a, b, c) => { if (Math.max(h[a], h[b], h[c]) < -3) return; const A = vert(a), B = vert(b), D = vert(c); idx.push(A, B, D); if (Math.min(nor[a * 3 + 1], nor[b * 3 + 1], nor[c * 3 + 1]) < 0.6) ink.push(A, B, D); else if (Math.max(brink[a], brink[b], brink[c]) > 36 && Math.min(h[a], h[b], h[c]) > 5) brow.push(A, B, D); };
    for (let j = cz * qz; j < (cz + 1) * qz; j++) for (let a = cx * qx; a < (cx + 1) * qx; a++) { const i = j * W + a, b = i + 1, c = i + W, d = c + 1; if (Math.abs(h[i] - h[d]) < Math.abs(h[b] - h[c])) { tri(i, d, b); tri(i, c, d); } else { tri(i, c, b); tri(b, c, d); } }
    if (!idx.length) continue;
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nr, 3)); g.setAttribute('aW', new THREE.Uint8BufferAttribute(wt, 4, true)); g.setIndex(idx); g.computeBoundingSphere(); g.computeBoundingBox(); tris += idx.length / 3;
    const m = new THREE.Mesh(g, mat); m.receiveShadow = true; m.matrixAutoUpdate = false; m.name = `ground_${cx}_${cz}`; group.add(m);
    { const lite = []; sparse(h, W, cx * qx, (cx + 1) * qx, cz * qz, (cz + 1) * qz, 0.13, (i) => { const a = i % W, j = (i / W) | 0; return a % qx === 0 || j % qz === 0; }, (a, b, c) => { if (Math.max(h[a], h[b], h[c]) < -3) return; lite.push(vert(a), vert(b), vert(c)); }); if (pos.length === g.attributes.position.count * 3) { const o = new THREE.BufferGeometry(); for (const k of ['position', 'normal', 'aW']) o.setAttribute(k, g.attributes[k]); o.setIndex(lite); o.boundingSphere = g.boundingSphere; o.boundingBox = g.boundingBox; const f2 = new THREE.Mesh(o, mat); f2.receiveShadow = true; f2.matrixAutoUpdate = false; f2.visible = false; f2.name = `lite_${cx}_${cz}`; m.userData.lite = f2; group.add(f2); if (o) { const bare = []; sparse(h, W, cx * qx, (cx + 1) * qx, cz * qz, (cz + 1) * qz, 0.34, (i) => { const a = i % W, j = (i / W) | 0; return a % (qx * 2) === 0 || j % (qz * 2) === 0; }, (a, b, c) => { if (Math.max(h[a], h[b], h[c]) < -3) return; bare.push(vert(a), vert(b), vert(c)); }); f2.userData.bare = bare; } } }   // the same chunk for when it is far away
    for (const [list, ix] of [[inks, ink], [brows, brow]]) if (ix.length) { const o = new THREE.BufferGeometry(); o.setAttribute('position', g.attributes.position); o.setAttribute('normal', g.attributes.normal); o.setIndex(ix); const k = `${cx >> 2}_${cz >> 2}`; if (!list.has(k)) list.set(k, []); list.get(k).push(o); }
  }
  // Fewer calls: the drawn lines of sixteen chunks in one mesh, and four far-away chunks in one for when all four are far
  const together = (list, mat, name) => { const P = [], M = [], Q = [], I = []; for (const g of list) { const map = new Map(), p = g.attributes.position.array, n = g.attributes.normal.array, w = g.attributes.aW?.array; for (const i of g.index.array) { let k = map.get(i); if (k === undefined) { k = P.length / 3; map.set(i, k); P.push(p[i * 3], p[i * 3 + 1], p[i * 3 + 2]); M.push(n[i * 3], n[i * 3 + 1], n[i * 3 + 2]); if (w) Q.push(w[i * 4], w[i * 4 + 1], w[i * 4 + 2], w[i * 4 + 3]); } I.push(k); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(M, 3)); if (Q.length) g.setAttribute('aW', new THREE.Uint8BufferAttribute(Q, 4, true)); g.setIndex(I); g.computeBoundingSphere(); g.computeBoundingBox(); const m = new THREE.Mesh(g, mat); m.matrixAutoUpdate = false; m.name = name; group.add(m); return m; };
  { const lites = new Map(); for (const m of group.children) if (m.userData.lite) lites.set(m.name.slice(7), m); for (let cz = 0; cz < CZ; cz += 2) for (let cx = 0; cx < CX; cx += 2) { const four = [[0, 0], [1, 0], [0, 1], [1, 1]].map(([a, b]) => lites.get(`${cx + a}_${cz + b}`)).filter(Boolean); if (four.length < 2) continue; const q = together(four.map((m) => { const l = m.userData.lite, o = new THREE.BufferGeometry(); for (const k of ['position', 'normal', 'aW']) o.setAttribute(k, l.geometry.attributes[k]); o.setIndex(l.userData.bare); l.userData.bare = null; return o; }), mat, `lite4_${cx}_${cz}`); q.receiveShadow = true; q.visible = false; q.userData.four = four; } }
  for (const [name, list] of [['ground_ink', inks], ['ground_brow', brows]]) for (const [k, g] of list) if (g.length) together(g, name === 'ground_ink' ? outlineMaterial(2) : outlineMaterial(1.5, 0x6e3a40), name);
  // the far land, with a hole where the near land lies
  { const n = FAR.n, F = n + 1, fh = new Float32Array(F * F), wt = new Uint8Array(F * F * 4), pos = new Float32Array(F * F * 3); for (let j = 0, i = 0; j < F; j++) for (let a = 0; a < F; a++, i++) { const x = FAR.x0 + a * FAR.cell, z = FAR.z0 + j * FAR.cell; fh[i] = ground(x, z); wt[i * 4] = is.bed * 255; pos.set([x, fh[i], z], i * 3); }
    const nr = normals(fh, F, F, FAR.cell), sea = fh.map((v) => Math.max(v, 0)), hz = [new Float32Array(F * F * 4), new Float32Array(F * F * 4)]; BEARINGS.forEach((az, d) => { const t = skyline(sea, F, F, FAR.cell, az); for (let i = 0; i < t.length; i++) hz[d >> 2][i * 4 + (d & 3)] = t[i]; }); for (let j = 1; j < F - 1; j++) for (let a = 1, i = j * F + 1; a < F - 1; a++, i++) wt[i * 4 + 2] = 255 * clamp(((fh[i] * 4 - fh[i - 1] - fh[i + 1] - fh[i - F] - fh[i + F]) / 144 - 0.012) / 0.05);
    const a0 = (GRID.x0 - FAR.x0) / FAR.cell, a1 = a0 + (nx * cell) / FAR.cell, b0 = (GRID.z0 - FAR.z0) / FAR.cell, b1 = b0 + (nz * cell) / FAR.cell, at = { position: new THREE.BufferAttribute(pos, 3), normal: new THREE.BufferAttribute(nr, 3), aW: new THREE.BufferAttribute(wt, 4, true), aH0: new THREE.BufferAttribute(hz[0], 4), aH1: new THREE.BufferAttribute(hz[1], 4) };
    for (const [A0, A1] of [[0, 46], [46, 90]]) { const idx = [], hole = (a, j) => a >= a0 && a < a1 && j >= b0 && j < b1, put = (a, b, c) => { if (Math.max(fh[a], fh[b], fh[c]) > -3) idx.push(a, b, c); }; for (let j = 0; j < 90; j += 2) for (let a = A0; a < A1; a += 2) { if (hole(a, j) && hole(a + 1, j + 1)) continue; sparse(fh, F, a, a + 2, j, j + 2, 0.7, (i) => { const u = i % F, v = (i / F) | 0; return u >= a0 && u <= a1 && v >= b0 && v <= b1; }, put); } if (!idx.length) continue; const g = new THREE.BufferGeometry(); for (const k in at) g.setAttribute(k, at[k]); g.setIndex(idx); const bb = new THREE.Box3(), v = new THREE.Vector3(); for (const i of idx) bb.expandByPoint(v.fromArray(pos, i * 3)); g.boundingBox = bb; g.boundingSphere = bb.getBoundingSphere(new THREE.Sphere()); const m = new THREE.Mesh(g, distant); m.matrixAutoUpdate = false; m.name = `far_${A0}`; group.add(m); tris += idx.length / 3; } }
  group.userData.tris = tris; return group;
}
