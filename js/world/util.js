// Shared helpers for the world: seeded random, noise, polygon distance, static geometry batching.
import * as THREE from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { outlineMaterial } from '../core/toon.js';

export function rng(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };

const hash = (x, y) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
/** Smooth value noise 0..1. */
export function vnoise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  return lerp(lerp(hash(xi, yi), hash(xi + 1, yi), u), lerp(hash(xi, yi + 1), hash(xi + 1, yi + 1), u), v);
}
/** Signed distance to a closed polygon [[x,z],...]: negative inside. */
export function polyDist(poly, x, z) {
  let d = Infinity, inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const ax = poly[i][0], az = poly[i][1], ex = poly[j][0] - ax, ez = poly[j][1] - az, wx = x - ax, wz = z - az;
    const t = clamp((wx * ex + wz * ez) / (ex * ex + ez * ez)), dx = wx - ex * t, dz = wz - ez * t, dd = dx * dx + dz * dz;
    if (dd < d) d = dd;
    if ((az > z) !== (poly[j][1] > z) && x < ex * (z - az) / ez + ax) inside = !inside;
  }
  d = Math.sqrt(d);
  return inside ? -d : d;
}

/** 256px tileable noise. R soft fbm, G finer fbm, B puffy cells, A fine grain. */
export function noiseTexture() {
  const N = 256, data = new Uint8Array(N * N * 4);
  const tile = (x, y, p, s) => {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const h = (a, b) => hash((a % p) + s * 57, (b % p) + s * 131);
    return lerp(lerp(h(xi, yi), h(xi + 1, yi), u), lerp(h(xi, yi + 1), h(xi + 1, yi + 1), u), v);
  };
  const fbm = (x, y, p, s, o) => { let a = 0.5, r = 0, n = 0; for (let i = 0; i < o; i++) { r += a * tile(x * p, y * p, p, s + i); n += a; a *= 0.5; p *= 2; } return r / n; };
  const cells = (p, s) => {
    const c = []; for (let j = 0; j < p; j++) for (let i = 0; i < p; i++) c.push([(i + hash(i + s, j) * 0.9) / p, (j + hash(i, j + s * 3) * 0.9) / p]);
    return (x, y) => {
      let d = 9; const ci = Math.floor(x * p), cj = Math.floor(y * p);
      for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) {
        const q = c[((cj + b + p) % p) * p + ((ci + a + p) % p)]; let dx = Math.abs(q[0] - x), dy = Math.abs(q[1] - y);
        if (dx > 0.5) dx = 1 - dx; if (dy > 0.5) dy = 1 - dy; d = Math.min(d, dx * dx + dy * dy);
      }
      return 1 - Math.min(1, Math.sqrt(d) * p);
    };
  };
  const c1 = cells(8, 3), c2 = cells(16, 11);
  for (let j = 0, k = 0; j < N; j++) for (let i = 0; i < N; i++, k += 4) {
    const x = i / N, y = j / N, r = fbm(x, y, 4, 1, 4), g = fbm(x, y, 8, 9, 4);
    data[k] = clamp((r - 0.5) * 1.7 + 0.5) * 255; data[k + 1] = clamp((g - 0.5) * 1.7 + 0.5) * 255;
    data[k + 2] = clamp(c1(x, y) * 0.7 + c2(x, y) * 0.3) * 255; data[k + 3] = tile(x * 64, y * 64, 64, 21) * 255;
  }
  const t = new THREE.DataTexture(data, N, N, THREE.RGBAFormat);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.needsUpdate = true;
  return t;
}

/** Wrap a material's onBeforeCompile so extra shader edits run after the toon ones. */
export function patch(mat, key, fn) {
  const prev = mat.onBeforeCompile, k0 = mat.customProgramCacheKey?.() ?? '';
  mat.onBeforeCompile = (s, r) => { prev?.call(mat, s, r); fn(s); };
  mat.customProgramCacheKey = () => k0 + key;
  return mat;
}

/** Thins a thing away as it nears the lens: whole at `from` metres, gone at `to` (both may be GLSL), in an even four by four weave. Costs early depth tests, so only small swinging things use it. */
export const nearFade = (from = '3.', to = '1.6') => `{ float nz = 1. / gl_FragCoord.w, nf = ${from}, nt = ${to}; if (nz < nf) { vec2 nc = mod(floor(gl_FragCoord.xy), 4.), nh = floor(nc * .5); if (fract(nc.x * .5 + nc.y * nc.y * .75) + .25 * fract(nh.x * .5 + nh.y * nh.y * .75) + .03 > (nz - nt) / (nf - nt)) discard; } }\n`;
/** Adds that fade to a shader. Instanced things more than a metre across, such as the bell in the gate, start sooner: they would fill an upright phone. */
export function thin(s, inst, more = 0) {
  if (inst) s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vBig;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvBig = step(1., length(instanceMatrix[0].xyz));');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + (inst ? 'varying float vBig;' : '')).replace('#include <color_fragment>', '#include <color_fragment>\n' + (inst ? nearFade(`${(3 + more).toFixed(1)} + 3.4 * vBig`, `${(1.6 + more).toFixed(1)} + 1.8 * vBig`) : nearFade((3 + more).toFixed(1), (1.6 + more).toFixed(1))));
}
const landInks = new Map();
/** The ink line for whatever stands in a land. It leaves off a step before the lens: a lens that has got inside a thing then looks out through it, for faces that turn away are not drawn, instead of at the dark lining of its outline. */
function landInk(width) {
  if (landInks.has(width)) return landInks.get(width); const base = outlineMaterial(width), m = base.clone(); m.onBeforeCompile = (s, r) => { base.onBeforeCompile(s, r); s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n if (gl_FragCoord.w > .8) discard;'); };
  m.customProgramCacheKey = () => 'ink-land'; landInks.set(width, m); return m;
}
/** The same ink line, fading a good step before what it surrounds: its far side lies deeper, and would show through the weave as black dots. */
export function fadingInk(mat, inst) { const m = mat.clone(), k = mat.customProgramCacheKey; m.onBeforeCompile = (s, r) => { mat.onBeforeCompile(s, r); thin(s, inst, 1.6); }; m.customProgramCacheKey = () => k.call(mat) + '-near' + (inst ? 'i' : ''); return m; }

// ---- primitive library (unit sized, shared) ----
const lib = new Map();
const cached = (k, f) => { if (!lib.has(k)) lib.set(k, f()); return lib.get(k); };
export const geo = {
  box: () => cached('box', () => new THREE.BoxGeometry(1, 1, 1)),
  cyl: (n = 8, top = 1) => cached('cyl' + n + '_' + top, () => new THREE.CylinderGeometry(top, 1, 1, n, 1)),
  cone: (n = 8) => cached('cone' + n, () => new THREE.ConeGeometry(1, 1, n, 1)),
  ball: (d = 1) => cached('ball' + d, () => new THREE.IcosahedronGeometry(1, d)),
  octa: () => cached('octa', () => new THREE.OctahedronGeometry(1, 0)),
  ring: (n = 12, t = 0.1) => cached('ring' + n + '_' + t, () => new THREE.TorusGeometry(1, t, 5, n)),
  /** gable prism: 1x1 base at y=0, ridge along z at y=1 */
  wedge: () => cached('wedge', () => {
    const s = new THREE.Shape([new THREE.Vector2(-0.5, 0), new THREE.Vector2(0.5, 0), new THREE.Vector2(0, 1)]);
    const g = new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false }); g.translate(0, 0, -0.5); return g;
  }),
  /** bell with its mouth at y=0 and crown at y=1 */
  bell: () => cached('bell', () => new THREE.LatheGeometry([[0, 0.06], [0.44, 0.02], [0.52, 0], [0.5, 0.08], [0.4, 0.22], [0.34, 0.5], [0.3, 0.76], [0.18, 0.92], [0, 0.96]].map(([a, b]) => new THREE.Vector2(a, b)), 12)),
  /** Chiselled rock. 'slab' is boxy, 'boulder' round, 'spire' tall. v picks a shape. */
  rock: (kind = 'slab', v = 0) => cached('rock' + kind + v, () => {
    const r = rng(v * 97 + kind.length * 13 + 5), round = kind === 'boulder', tall = kind === 'spire';
    let g = round ? new THREE.IcosahedronGeometry(0.5, 1) : new THREE.BoxGeometry(1, 1, 1, 2, tall ? 3 : 2, 2);
    g.deleteAttribute('uv'); g.deleteAttribute('normal'); g = mergeVertices(g, 1e-4);
    const p = g.attributes.position, q = round ? 0.13 : 0.16;
    for (let i = 0; i < p.count; i++) {
      let x = p.getX(i), z = p.getZ(i); const y = p.getY(i), ty = y + 0.5;
      if (!round) {
        const l = Math.hypot(x, z), m = Math.max(Math.abs(x), Math.abs(z)); if (l > 0) { const s = lerp(1, m / l, 0.45); x *= s; z *= s; }
        const tap = tall ? 1 - 0.62 * ty * ty : 1 - 0.2 * ty; x *= tap; z *= tap;
      }
      p.setXYZ(i, x + (r() - 0.5) * q, y + (r() - 0.5) * q * (tall ? 0.5 : 0.9), z + (r() - 0.5) * q);
    }
    g = g.toNonIndexed(); g.computeVertexNormals(); return g;
  }),
  /** A clump of leaves: round, with some twenty lobes pushing out of it, a metre across. n is how finely it is cut. */
  leaf: (v = 0, n = 2) => cached('leaf' + v + '_' + n, () => {
    const r = rng(v * 71 + 9), g = mergeVertices(new THREE.IcosahedronGeometry(1, n).deleteAttribute('uv').deleteAttribute('normal'), 1e-4), p = g.attributes.position, d = new THREE.Vector3();
    const lobes = Array.from({ length: 22 }, (_, i) => { const y = 1 - ((i + 0.5) / 22) * 1.75, a = i * 2.4 + r() * 0.7, q = Math.sqrt(1 - y * y); return [Math.cos(a) * q, y, Math.sin(a) * q, 0.75 + r() * 0.25]; });
    for (let i = 0; i < p.count; i++) { d.fromBufferAttribute(p, i).normalize(); let b = 0; for (const [x, y, z, h] of lobes) { const c = d.x * x + d.y * y + d.z * z; if (c > 0.86) b = Math.max(b, h * Math.sqrt(1 - ((1 - c) / 0.14) ** 2)); } d.multiplyScalar(0.40 + 0.15 * b); p.setXYZ(i, d.x, Math.max(d.y, -0.34), d.z); }
    g.computeVertexNormals(); return g;
  }),
};

const Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), S = new THREE.Vector3(), N3 = new THREE.Matrix3(), C = new THREE.Color();
export function mat(out, x, y, z, rx, ry, rz, sx, sy, sz) { return out.compose(P.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz, 'YXZ')), S.set(sx, sy, sz)); }

const srcCache = new WeakMap();
function source(g) {
  let s = srcCache.get(g);
  if (s) return s;
  const flat = g.index ? g.toNonIndexed() : g;
  if (!flat.attributes.normal) flat.computeVertexNormals();
  let h = new THREE.BufferGeometry(); h.setAttribute('position', g.attributes.position.clone()); if (g.index) h.setIndex(g.index.clone());
  h = mergeVertices(h, 1e-3); h.computeVertexNormals(); flat.computeBoundingBox();
  const bb = flat.boundingBox;
  s = { pos: flat.attributes.position.array, nor: flat.attributes.normal.array, col: flat.attributes.color?.array, hp: h.attributes.position.array, hn: h.attributes.normal.array, hi: h.index.array, y0: bb.min.y, yh: Math.max(1e-4, bb.max.y - bb.min.y), size: Math.max(bb.max.x - bb.min.x, bb.max.y - bb.min.y, bb.max.z - bb.min.z) };
  srcCache.set(g, s);
  return s;
}

class Bucket { constructor(layer) { this.parts = []; this.layer = layer; this.pos = []; this.nor = []; this.col = []; this.paint = []; this.sway = []; this.hp = []; this.hn = []; this.hi = []; } }
const L = new THREE.Matrix4(), W = new THREE.Matrix4();

/** Paint ids carried in colour alpha: the solid material paints those parts as ledged rock, limewash, coursed stone, flagstones, leaves or planking. */
export const STRATA = 0.25, LIMEWASH = 0.5, COURSED = 0.7, FLAGS = 0.8, LEAF = 0.875, WOODGRAIN = 0.97;
/** How far along the ray from p, unit direction d, the parts in a watch() list lie; null if it misses. Seats small things on lumpy ones while the world is built. */
export function strike(parts, p, d) {
  let best = Infinity; for (const { b, p0, p1 } of parts) for (let i = p0, A = b.pos; i < p1; i += 9) {
    const x = A[i], y = A[i + 1], z = A[i + 2], ax = A[i + 3] - x, ay = A[i + 4] - y, az = A[i + 5] - z, bx = A[i + 6] - x, by = A[i + 7] - y, bz = A[i + 8] - z, hx = d.y * bz - d.z * by, hy = d.z * bx - d.x * bz, hz = d.x * by - d.y * bx, q = ax * hx + ay * hy + az * hz; if (Math.abs(q) < 1e-9) continue;
    const sx = p.x - x, sy = p.y - y, sz = p.z - z, u = (sx * hx + sy * hy + sz * hz) / q; if (u < 0 || u > 1) continue; const kx = sy * az - sz * ay, ky = sz * ax - sx * az, kz = sx * ay - sy * ax, v = (d.x * kx + d.y * ky + d.z * kz) / q; if (v < 0 || u + v > 1) continue; const t = (bx * kx + by * ky + bz * kz) / q; if (t > 0 && t < best) best = t;
  } return best < Infinity ? best : null;
}
/** How big a part looks from far off: the middle ground between its longest side and its next, in metres. A plank is not as big as it is long, and a mast is more than it is thick. */
function extent(s, e) { let l = [0, 1, 2].map((k) => { let a = Infinity, b = -Infinity; for (let i = 0; i < s.hp.length; i += 3) { const v = e[k] * s.hp[i] + e[k + 4] * s.hp[i + 1] + e[k + 8] * s.hp[i + 2]; if (v < a) a = v; if (v > b) b = v; } return b - a; }).sort((a, b) => b - a); return Math.sqrt(l[0] * l[1]); }
const AWAY = 0.61, TURN = Math.cos(0.33);
/** A sieved mesh holds hundreds of parts but only draws those worth drawing from where the lens is: not the ones too small to see from there, nor the ones well behind it. The list of
 *  corners is written anew every few metres you go and every twenty degrees you turn, a few meshes a frame; parts are kept until they are 35 degrees outside the picture, so none is ever missed. */
export class Sieve {
  constructor(b, g, hull) {
    const n = b.parts.length, lo = [0, 0, 0], hi = [0, 0, 0], P = b.pos, all = (k) => { const I = new (k > 65535 ? Uint32Array : Uint16Array)(k); for (let i = 0; i < k; i++) I[i] = i; return I; }, list = (len, from) => { const q = new THREE.BufferAttribute(new from.constructor(len), 1).setUsage(THREE.DynamicDrawUsage); q.array.set(from); return q; };
    this.n = n; this.dull = b.parts.map((p) => !p[5]); this.at = new Float32Array(n * 5); this.cut = new Uint32Array(n * 4); b.parts.forEach(([p0, p1, h0, h1, size], i) => { lo.fill(Infinity); hi.fill(-Infinity); for (let k = p0; k < p1; k++) { const v = P[k], q = k % 3; if (v < lo[q]) lo[q] = v; if (v > hi[q]) hi[q] = v; } for (let q = 0; q < 3; q++) this.at[i * 5 + q] = (lo[q] + hi[q]) / 2; this.at[i * 5 + 3] = size; this.at[i * 5 + 4] = Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2; this.cut.set([p0 / 3, p1 / 3, h0, h1], i * 4); });
    this.id = all(P.length / 3); this.g = g; this.ix = list(this.id.length * 2, this.id); g.setIndex(this.ix); g.userData.sieved = true; this.seen = this.id.length; this.inked = 1; this.shade = [0, this.seen]; g.setDrawRange(0, this.seen);
    if (hull) { this.h = hull.geometry; this.hid = this.h.index.array; this.hix = list(this.hid.length, this.hid); this.h.setIndex(this.hix); } this.eye = null; this.look = new THREE.Vector3(); this.key = -1;
  }
  /** Is it time to look again? look: the way the lens points; far: metres from it to the nearest part of the mesh. */
  stale(eye, look, key, far) { return !this.eye || key !== this.key || this.look.dot(look) < TURN || this.eye.distanceToSquared(eye) > Math.max(2.2, far * 0.1) ** 2; }
  /** part, line: how many metres across something must be for each metre it is away, to be drawn and to be inked. upto, inked: nothing at all, and no ink, beyond so many metres. haze: how much stricter that gets with every metre. only(x, y, z, r): may a ball there be seen at all?
   *  cast: smallest thing whose shadow counts; round: shadows only this far round `me`, and sun.long metres further on the side the light comes from (sun: { x, z, long }, x and z a unit long). */
  sift(camera, me, sun, key, { part, line, inked, cast, round, upto = 1e9, haze = 0.0033, only = null }) {
    const { n, at, cut, id, ix, hid, hix } = this, I = ix.array, eye = (this.eye ||= new THREE.Vector3()).copy(camera.position), look = camera.getWorldDirection(this.look), m = camera.projectionMatrix.elements, wide = Math.min(1.55, Math.atan(Math.hypot(1 / m[0], 1 / m[5])) + AWAY), cw = Math.cos(wide), sw = Math.sin(wide); let k = 0, h = 0; this.key = key;
    for (let i = 0; i < n; i++) {
      const q = i * 5, x = at[q] - eye.x, y = at[q + 1] - eye.y, z = at[q + 2] - eye.z, s = at[q + 3], r = at[q + 4], l = Math.sqrt(x * x + y * y + z * z), d = l - s * 0.5; if (s < d * part * (1 + d * haze) || d > upto || (only && !only(at[q], at[q + 1], at[q + 2], r))) continue;
      if (l > r) { const f = x * look.x + y * look.y + z * look.z; if (Math.sqrt(Math.max(0, l * l - f * f)) * cw - f * sw > r) continue; }
      const c = i * 4, a = cut[c], b = cut[c + 1]; I.set(id.subarray(a, b), k); k += b - a; if (hix && d < inked && s >= d * line) { const u = cut[c + 2], e = cut[c + 3]; if (e > u) { hix.array.set(hid.subarray(u, e), h); h += e - u; } }
    }
    this.seen = k; let w = k; if (round > 0) for (let i = 0; i < n; i++) { const q = i * 5, s = at[q + 3]; if (s < cast || this.dull[i]) continue; const dx = at[q] - me.x, dz = at[q + 2] - me.z, to = Math.min(sun.long, Math.max(0, dx * sun.x + dz * sun.z)); if (Math.hypot(dx - sun.x * to, dz - sun.z * to) - s > round) continue; const a = cut[i * 4], b = cut[i * 4 + 1]; I.set(id.subarray(a, b), w); w += b - a; } this.shade = [k, w - k]; this.inked = h;
    ix.clearUpdateRanges(); ix.addUpdateRange(0, w); ix.needsUpdate = true; this.g.setDrawRange(0, k); if (hix) { hix.clearUpdateRanges(); hix.addUpdateRange(0, h); hix.needsUpdate = true; this.h.setDrawRange(0, h); }
  }
}
/** Collects many small parts into a few big vertex-coloured meshes, one per map cell, with matching ink hulls. */
export class Batch {
  /** sieved: every part can be left out by itself, see Sieve */ constructor({ cell = 38, sway = false, sieved = false } = {}) { this.sieved = sieved; this.cell = cell; this.swayOn = sway; this.map = new Map(); this.tris = 0; this.seen = null; this.told = []; }
  /** From here until unwatch(), remembers where in the big meshes each new part lies. Returns that list, for a Shy. */
  watch() { return (this.seen = []); }
  unwatch() { this.seen = null; }
  bucket(x, z, layer = 'main') {
    const k = this.cell === Infinity ? layer : `${Math.floor(x / this.cell)}_${Math.floor(z / this.cell)}_${layer}`;
    let b = this.map.get(k); if (!b) this.map.set(k, (b = new Bucket(layer))); return b;
  }
  /** opts: ink (default true), layer, top (colour for upward faces), ao (0..1 darkening to the base), sway number or fn(x,y,z), cast (false: throws no shadow, in a sieved batch) */
  push(b, g, color, m, o) { const e = this.seen && { b, p0: b.pos.length, h0: b.hp.length }; this.put(b, g, color, m, o); if (e) { e.p1 = b.pos.length; e.h1 = b.hp.length; this.seen.push(e); this.told.push(e); } }
  put(b, g, color, m, { ink = true, top, ao = 0.18, sway = 0, paint = 1, cast = true } = {}) {
    const s = source(g), e = m.elements, n = N3.getNormalMatrix(m).elements, flip = m.determinant() < 0, part = this.sieved ? [b.pos.length, 0, b.hi.length, 0, 0, cast] : null;
    if (part) { b.parts.push(part); part[1] = part[0] + s.pos.length; part[3] = part[2] + (ink ? s.hi.length : 0); part[4] = extent(s, e); }
    C.set(color); const r = C.r, gr = C.g, bl = C.b; let tr = 0, tg = 0, tb = 0; if (top !== undefined) { C.set(top); tr = C.r; tg = C.g; tb = C.b; }
    for (let i = 0; i < s.pos.length; i += 9) for (let q = 0; q < 3; q++) {
      const v = i + (flip ? 2 - q : q) * 3, x = s.pos[v], y = s.pos[v + 1], z = s.pos[v + 2], nx = s.nor[v], ny = s.nor[v + 1], nz = s.nor[v + 2];
      b.pos.push(e[0] * x + e[4] * y + e[8] * z + e[12], e[1] * x + e[5] * y + e[9] * z + e[13], e[2] * x + e[6] * y + e[10] * z + e[14]);
      const a = n[0] * nx + n[3] * ny + n[6] * nz, c = n[1] * nx + n[4] * ny + n[7] * nz, d = n[2] * nx + n[5] * ny + n[8] * nz, l = 1 / (Math.hypot(a, c, d) || 1);
      b.nor.push(a * l, c * l, d * l);
      const f = 1 - ao * (1 - (y - s.y0) / s.yh);
      if (s.col) b.col.push(s.col[v] * f, s.col[v + 1] * f, s.col[v + 2] * f); else if (top !== undefined && c * l > 0.62) b.col.push(tr, tg, tb); else b.col.push(r * f, gr * f, bl * f);
      b.paint.push(paint);
      if (this.swayOn) b.sway.push(typeof sway === 'function' ? sway(x, y, z) : sway);
    }
    if (!ink) return;
    const o = b.hp.length / 3;
    for (let v = 0; v < s.hp.length; v += 3) {
      const x = s.hp[v], y = s.hp[v + 1], z = s.hp[v + 2], nx = s.hn[v], ny = s.hn[v + 1], nz = s.hn[v + 2];
      b.hp.push(e[0] * x + e[4] * y + e[8] * z + e[12], e[1] * x + e[5] * y + e[9] * z + e[13], e[2] * x + e[6] * y + e[10] * z + e[14]);
      const a = n[0] * nx + n[3] * ny + n[6] * nz, c = n[1] * nx + n[4] * ny + n[7] * nz, d = n[2] * nx + n[5] * ny + n[8] * nz, l = 1 / (Math.hypot(a, c, d) || 1);
      b.hn.push(a * l, c * l, d * l);
    }
    for (let i = 0; i < s.hi.length; i += 3) b.hi.push(o + s.hi[i], o + s.hi[i + (flip ? 2 : 1)], o + s.hi[i + (flip ? 1 : 2)]);
  }
  /** A local frame: every part added through it lands in one chunk. */
  frame(x, y, z, ry = 0, rx = 0, rz = 0, s = 1) { return new Frame(this, mat(new THREE.Matrix4(), x, y, z, rx, ry, rz, s, s, s), x, z); }
  build(material, { ink = 2.2, cast = true, receive = true } = {}) {
    const out = [];
    for (const [k, b] of this.map) {
      if (!b.pos.length) continue;
      const g = new THREE.BufferGeometry(), n = b.col.length / 3, c = new Uint16Array(n * 4);
      g.setAttribute('position', new THREE.Float32BufferAttribute(b.pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(b.nor, 3));
      for (let i = 0; i < n; i++) { for (let q = 0; q < 3; q++) c[i * 4 + q] = clamp(b.col[i * 3 + q]) * 65535; c[i * 4 + 3] = b.paint[i] * 65535; }
      g.setAttribute('color', new THREE.BufferAttribute(c, 4, true));
      if (this.swayOn) g.setAttribute('aSway', new THREE.Float32BufferAttribute(b.sway, 1));
      g.computeBoundingSphere();
      const mesh = new THREE.Mesh(g, material); mesh.name = 'static_' + k; mesh.castShadow = cast; mesh.receiveShadow = receive; mesh.matrixAutoUpdate = false;
      let hull = null;
      if (b.hi.length && ink) {
        const h = new THREE.BufferGeometry(), I = b.hp.length / 3 > 65535 ? THREE.Uint32BufferAttribute : THREE.Uint16BufferAttribute;
        h.setAttribute('position', new THREE.Float32BufferAttribute(b.hp, 3)); h.setAttribute('normal', new THREE.Float32BufferAttribute(b.hn, 3)); h.setIndex(new I(b.hi, 1)); h.boundingSphere = g.boundingSphere;
        hull = new THREE.Mesh(h, landInk(ink)); hull.name = 'ink_' + k; hull.matrixAutoUpdate = false; hull.userData.isOutline = true;
      }
      this.tris += n / 3; b.made = [g.attributes.position, hull?.geometry.attributes.position]; const sieve = this.sieved ? new Sieve(b, g, hull) : null; if (sieve) { mesh.onBeforeShadow = () => g.setDrawRange(...sieve.shade); mesh.onAfterShadow = () => g.setDrawRange(0, sieve.seen); }
      out.push({ mesh, hull, sieve, layer: b.layer, center: g.boundingSphere.center, radius: g.boundingSphere.radius });
    }
    for (const e of this.told) { [e.pos, e.hull] = e.b.made; e.b = null; } this.told = []; this.map.clear();
    return out;
  }
}

/** Something the lens may pass through, a treetop or a standing stone. From inside, all you would see is its black ink, so it draws in toward its middle as the lens comes and spreads again behind it.
 *  parts from Batch.watch(); c the middle; r half its width; flat: its height as a share of that; tall: a pillar, which only grows thin. Costs nothing until the lens is there, then rewrites its own stretch of the buffers. */
export class Shy {
  constructor(parts, c, r, { flat = 1, tall = false } = {}) { Object.assign(this, { parts, c, r, flat, tall, k: 1 }); }
  update(lens) {
    const { c, r, tall } = this, dx = lens.x - c.x, dz = lens.z - c.z; if (dx * dx + dz * dz > r * r * 4 && this.k === 1) return; const dy = (lens.y - c.y) / this.flat, d = Math.sqrt(dx * dx + dz * dz + (tall ? Math.max(0, Math.abs(dy) - r) ** 2 : dy * dy)) / r, k = smooth(1.05, 1.8, d); if (Math.abs(k - this.k) < (k === 1 || k === 0 ? 1e-6 : 0.01)) return; this.k = k;
    for (const e of this.parts) for (const [at, a, b, key] of [[e.pos, e.p0, e.p1, 'p'], [e.hull, e.h0, e.h1, 'h']]) {
      if (!at || a === b) continue; const src = (e[key] ||= at.array.slice(a, b)), out = at.array, sink = k < 0.02 ? 400 : 0; for (let i = 0; i < src.length; i += 3) { out[a + i] = c.x + (src[i] - c.x) * k; out[a + i + 1] = (tall ? src[i + 1] : c.y + (src[i + 1] - c.y) * k) - sink; out[a + i + 2] = c.z + (src[i + 2] - c.z) * k; } at.addUpdateRange(a, b - a); at.needsUpdate = true;
    }
  }
}
export class Frame {
  constructor(batch, matrix, cx, cz) { this.batch = batch; this.m = matrix; this.cx = cx; this.cz = cz; }
  sub(x, y, z, ry = 0, rx = 0, rz = 0, s = 1) { return new Frame(this.batch, this.m.clone().multiply(mat(new THREE.Matrix4(), x, y, z, rx, ry, rz, s, s, s)), this.cx, this.cz); }
  on(batch) { return new Frame(batch, this.m, this.cx, this.cz); }
  add(g, color, x, y, z, rx, ry, rz, sx, sy, sz, o) {
    W.multiplyMatrices(this.m, mat(L, x, y, z, rx, ry, rz, sx, sy, sz));
    // small parts go to a layer that is only drawn near the camera
    const s = source(g).size * W.getMaxScaleOnAxis(), layer = this.batch.cell === Infinity || s >= 2.7 ? 'main' : s < 1.05 ? 'detail' : 'mid';
    this.batch.push(this.batch.bucket(this.cx, this.cz, layer), g, color, W, o); return this;
  }
  box(c, w, h, d, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, o) { return this.add(geo.box(), c, x, y, z, rx, ry, rz, w, h, d, o); }
  cyl(c, r, h, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, o) { return this.add(geo.cyl(o?.n || 8, o?.taper ?? 1), c, x, y, z, rx, ry, rz, r, h, r, o); }
  cone(c, r, h, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, o) { return this.add(geo.cone(o?.n || 8), c, x, y, z, rx, ry, rz, r, h, r, o); }
  ball(c, sx, sy, sz, x = 0, y = 0, z = 0, o) { return this.add(geo.ball(o?.d ?? 1), c, x, y, z, 0, o?.ry || 0, 0, sx, sy, sz, o); }
  rock(c, kind, v, w, h, d, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, o) { return this.add(geo.rock(kind, v), c, x, y, z, rx, ry, rz, w, h, d, Math.max(w, h, d) > 1.7 ? { paint: STRATA, ...o } : o); }
  /** Beam between two local points. opts.round uses a cylinder, opts.taper thins it toward the second point. */
  beam(c, ax, ay, az, bx, by, bz, t = 0.12, o) {
    const dx = bx - ax, dy = by - ay, dz = bz - az, l = Math.hypot(dx, dy, dz);
    return this.add(o?.round ? geo.cyl(6, o.taper ?? 1) : geo.box(), c, (ax + bx) / 2, (ay + by) / 2, (az + bz) / 2, Math.acos(clamp(dy / l, -1, 1)), Math.atan2(dx, dz), 0, t, l, o?.t2 || t, o);
  }
  point(x, y, z, out = new THREE.Vector3()) { return out.set(x, y, z).applyMatrix4(this.m); }
}

/** Thin ink lines for ropes, nets and rigging: one LineSegments for the whole world. */
export class Lines {
  constructor() { this.p = []; this.c = []; }
  seg(a, b, color = 0x2a2420) { C.set(color); this.p.push(a.x, a.y, a.z, b.x, b.y, b.z); this.c.push(C.r, C.g, C.b, C.r, C.g, C.b); }
  rope(a, b, sag = 0.4, n = 8, color) { const u = a.clone(), v = new THREE.Vector3(); for (let i = 1; i <= n; i++) { const t = i / n; v.lerpVectors(a, b, t); v.y -= sag * 4 * t * (1 - t); this.seg(u, v, color); u.copy(v); } }
  /** Net hung from corner o along edge vectors ux and uy. */
  net(o, ux, uy, nu, nv, sag = 0.2, color = 0x3a4a44) {
    const at = (i, j) => { const a = i / nu, b = j / nv; return new THREE.Vector3(o.x + ux.x * a + uy.x * b, o.y + ux.y * a + uy.y * b - sag * 4 * a * (1 - a) * (1 - b * 0.4), o.z + ux.z * a + uy.z * b); };
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { this.seg(at(i, j), at(i + 1, j + 1), color); this.seg(at(i + 1, j), at(i, j + 1), color); if (!j) this.seg(at(i, 0), at(i + 1, 0), color); if (j === nv - 1) this.seg(at(i, nv), at(i + 1, nv), color); }
  }
  build() {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    const m = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ vertexColors: true })); m.matrixAutoUpdate = false; m.name = 'ropes'; return m;
  }
}
