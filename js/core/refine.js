// Finishing pass for every omen and person, run once after its model is assembled:
//  1. rounds off curved surfaces and rims that still show straight polygon edges (hard edges stay hard, faces round the eyes stay put),
//  2. paints soft shade into creases and a light edge along ridges, 3. tints the ink line with the colour it borders, 4. gives metal and glass a shine.
import * as THREE from 'three';
import { castMaterial, PAL } from './toon.js';

const Q = 8e3, HUGE = 1e9;
/** Pairs and triples of whole numbers to small ones, handed out 0, 1, 2.. in order of first asking. This file asks a million times per model, which is too often for a Map. */
class Tally {
  constructor(guess = 512) { let n = 1024; while (n < guess * 2) n *= 2; this.n = 0; this.x = new Int32Array(n / 2 + 1); this.y = new Int32Array(n / 2 + 1); this.z = new Int32Array(n / 2 + 1); this._size(n); }
  _size(n) { this.slot = new Int32Array(n).fill(-1); this.mask = n - 1; for (let i = 0; i < this.n; i++) this.slot[this._find(this.x[i], this.y[i], this.z[i])] = i; }
  _find(x, y, z) { let h = Math.imul(x, 0x9e3779b1) ^ Math.imul(y, 0x85ebca6b) ^ Math.imul(z, 0xc2b2ae35); h ^= h >>> 15; const { slot, mask } = this; for (h &= mask; ; h = (h + 1) & mask) { const i = slot[h]; if (i < 0 || (this.x[i] === x && this.y[i] === y && this.z[i] === z)) return h; } }
  /** Its number, or -1. */
  has(x, y, z = 0) { return this.slot[this._find(x, y, z)]; }
  /** Its number, new if need be. */
  of(x, y, z = 0) {
    let h = this._find(x, y, z); if (this.slot[h] >= 0) return this.slot[h]; const i = this.n++;
    if (i >= this.x.length - 1) { for (const k of ['x', 'y', 'z']) { const a = new Int32Array(this.x.length * 2); a.set(this[k]); this[k + '_'] = a; } for (const k of ['x', 'y', 'z']) this[k] = this[k + '_']; this.x[i] = x; this.y[i] = y; this.z[i] = z; this._size(this.slot.length * 2); return i; }
    this.x[i] = x; this.y[i] = y; this.z[i] = z; this.slot[h] = i; return i;
  }
}
/** Points that share a position share a number, across every mesh of one model. Kept on the mesh; points added later are numbered when next asked. */
const ident = (weld, d) => { const P = d.at.position.a, n = P.length / 3, had = d.K?.length || 0; if (had === n) return d.K; const K = new Int32Array(n); if (had) K.set(d.K); for (let i = had; i < n; i++) K[i] = weld.of(Math.round(P[i * 3] * Q) | 0, Math.round(P[i * 3 + 1] * Q) | 0, Math.round(P[i * 3 + 2] * Q) | 0); return (d.K = K); };
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const read = (g) => {
  const at = {}; for (const [k, v] of Object.entries(g.attributes)) at[k] = { a: new Float64Array(v.array), n: v.itemSize, T: v.array.constructor };
  const c = g.attributes.position.count; let ix; if (g.index) ix = new Uint32Array(g.index.array); else { ix = new Uint32Array(c); for (let i = 0; i < c; i++) ix[i] = i; } return { at, ix };
};
const write = (d, sphere) => {
  const g = new THREE.BufferGeometry(); for (const [k, v] of Object.entries(d.at)) g.setAttribute(k, new THREE.BufferAttribute(v.a.constructor === v.T ? v.a : new v.T(v.a), v.n));
  const n = d.at.position.a.length / 3; g.setIndex(new THREE.BufferAttribute(new (n > 65535 ? Uint32Array : Uint16Array)(d.ix), 1)); g.boundingSphere = sphere?.clone() || null; return g;
};

/** The same surface from further off: points that share a box `cell` metres wide (and more or less a colour: C) become one, and whatever that leaves without a surface goes. ix, P: the list of corners and where the points are. Returns a shorter list. */
function rough(ix, P, cell, C = null) {
  const T = new Tally(ix.length >> 2), n = P.length / 3, to = new Int32Array(n).fill(-1), first = [], out = [], q = (v) => Math.round(v / cell) + 512, own = (i) => { if (to[i] >= 0) return to[i]; const k = T.of(q(P[i * 3]) * 1024 + q(P[i * 3 + 1]), q(P[i * 3 + 2]), C ? Math.round(C[i * 3] * 5) * 36 + Math.round(C[i * 3 + 1] * 5) * 6 + Math.round(C[i * 3 + 2] * 5) : 0); return (to[i] = first[k] ??= i); };
  for (let i = 0; i < ix.length; i += 3) { const a = own(ix[i]), b = own(ix[i + 1]), c = own(ix[i + 2]); if (a !== b && b !== c && a !== c) out.push(a, b, c); } return out;
}
/** A geometry as seen from afar: same buffers, shorter list. */
export function afar(g, cell) {
  const { position: p, color: c } = g.attributes, all = g.index.array, ix = rough(all.subarray(0, Math.min(all.length, g.drawRange.count)), p.array, cell, c?.itemSize === 3 ? c.array : null), n = new THREE.BufferGeometry(); for (const k in g.attributes) n.setAttribute(k, g.attributes[k]); n.setIndex(new THREE.BufferAttribute(new all.constructor(ix), 1)); n.boundingSphere = g.boundingSphere; return n;
}
/** What a finished model throws on the ground is the shadow of the plain shape it was rounded from, with everything smaller than a hand left out: a quarter of the triangles, and nobody can tell. Those triangles lie behind the rounded ones in the same list. */
export function shaded(g, plain) {
  const n = g.index.count; if (plain.length >= n) return g; const T = g.index.array.constructor, all = new T(n + plain.length); all.set(g.index.array); all.set(plain, n); g.setIndex(new THREE.BufferAttribute(all, 1)); g.setDrawRange(0, n); g.userData.shade = [n, plain.length]; return g;
}
function byShade(r, o, c, sc, g) { const s = g.userData.shade; if (s) g.setDrawRange(s[0], s[1]); }
function byLight(r, o, c, sc, g) { const s = g.userData.shade; if (s) g.setDrawRange(0, s[0]); }
/** Which edges deserve a midpoint, and exactly where it goes. Shared by the surface and its ink hull so they never part. */
function plan(d, h, near, map, fine, weld, coarse = 1) {
  const P = d.at.position.a, N = d.at.normal.a, K = ident(weld, d), ix = d.ix, E = new Tally(ix.length), cap = ix.length, ea = new Int32Array(cap), eb = new Int32Array(cap), count = new Uint16Array(cap), hard = new Uint8Array(cap);
  const dot = (i, j) => N[i * 3] * N[j * 3] + N[i * 3 + 1] * N[j * 3 + 1] + N[i * 3 + 2] * N[j * 3 + 2];
  for (let t = 0; t < ix.length; t += 3) for (let k = 0; k < 3; k++) {
    let a = ix[t + k], b = ix[t + (k + 1) % 3]; if (K[a] === K[b]) continue; if (K[a] > K[b]) { const q = a; a = b; b = q; } const m = E.n, e = E.of(K[a], K[b]);
    if (e === m) { ea[e] = a; eb[e] = b; count[e] = 1; } else { count[e]++; if (dot(ea[e], a) < .985 || dot(eb[e], b) < .985) hard[e] = 1; }
  }
  const many = weld.n, rims = new Uint16Array(many), rim0 = new Int32Array(many), rim1 = new Int32Array(many), push = (k, v) => { const c = rims[k]++; if (c === 0) rim0[k] = v; else if (c === 1) rim1[k] = v; };
  for (let e = 0; e < E.n; e++) if (hard[e] || count[e] !== 2) { hard[e] = 1; push(K[ea[e]], eb[e]); push(K[eb[e]], ea[e]); }
  const min = h * (fine ? .016 : .03) * coarse, bend = Math.cos(fine ? .16 : .24), A = [0, 0, 0], B = [0, 0, 0], x = [0, 0, 0], y = [0, 0, 0], off = [0, 0, 0];
  const tangent = (v, from, to, out) => { // direction of a rim curve through v, pointing from -> to; false at a corner
    const kv = K[v]; if (rims[kv] !== 2) return false; const l0 = rim0[kv], l1 = rim1[kv], o = K[l0] === K[from === v ? to : from] ? l1 : l0, p = from === v ? o : from, q = from === v ? to : o; let u = 0, w = 0, c = 0;
    for (let i = 0; i < 3; i++) { x[i] = P[v * 3 + i] - P[p * 3 + i]; y[i] = P[q * 3 + i] - P[v * 3 + i]; u += x[i] * x[i]; w += y[i] * y[i]; } u = Math.sqrt(u) || 1; w = Math.sqrt(w) || 1; for (let i = 0; i < 3; i++) c += x[i] * y[i] / u / w;
    if (c < .62) return false; let s = 0; for (let i = 0; i < 3; i++) { out[i] = x[i] / u + y[i] / w; s += out[i] ** 2; } s = Math.sqrt(s); for (let i = 0; i < 3; i++) out[i] /= s; return c;
  };
  for (let e = 0; e < E.n; e++) {
    const ia = ea[e], ib = eb[e], a = ia * 3, b = ib * 3, dx = P[b] - P[a], dy = P[b + 1] - P[a + 1], dz = P[b + 2] - P[a + 2], len = Math.hypot(dx, dy, dz); if (len < min) continue; const m0 = (P[a] + P[b]) / 2, m1 = (P[a + 1] + P[b + 1]) / 2, m2 = (P[a + 2] + P[b + 2]) / 2;
    if (near(m0, m1, m2)) continue; off[0] = off[1] = off[2] = 0;
    if (hard[e]) {
      const ca = tangent(ia, ia, ib, A), cb = tangent(ib, ia, ib, B); if (ca === false || cb === false || Math.min(ca, cb) > bend) continue; for (let i = 0; i < 3; i++) off[i] = (A[i] - B[i]) * len / 8;
    } else {
      if (dot(ia, ib) > bend) continue; const da = dx * N[a] + dy * N[a + 1] + dz * N[a + 2], db = -(dx * N[b] + dy * N[b + 1] + dz * N[b + 2]); for (let i = 0; i < 3; i++) off[i] = -(da * N[a + i] + db * N[b + i]) / 8;
    }
    const s = Math.hypot(off[0], off[1], off[2]), lim = len * .16, q = s > lim ? lim / s : 1, at = map.of(K[ia], K[ib]) * 3; map.p[at] = m0 + off[0] * q; map.p[at + 1] = m1 + off[1] * q; map.p[at + 2] = m2 + off[2] * q;
  }
}
function split(d, map, weld) {
  const K = ident(weld, d), ix = d.ix, n0 = K.length, made = new Tally(map.n * 2), from = [], out = []; // from: where on the plan each new point lies
  const mid = (a, b) => { const p = K[a] < K[b] ? map.has(K[a], K[b]) : map.has(K[b], K[a]); if (p < 0) return -1; const m = made.n, v = a < b ? made.of(a, b) : made.of(b, a); if (v === m) from.push(p, a, b); return n0 + v; };
  for (let t = 0; t < ix.length; t += 3) {
    let a = ix[t], b = ix[t + 1], c = ix[t + 2], x = mid(a, b), y = mid(b, c), z = mid(c, a); const k = (x >= 0) + (y >= 0) + (z >= 0);
    if (!k) out.push(a, b, c); else if (k === 3) out.push(a, x, z, x, b, y, z, y, c, x, y, z);
    else { while (k === 1 ? x < 0 : z >= 0) { const q = a, r = x; a = b; b = c; c = q; x = y; y = z; z = r; } if (k === 1) out.push(a, x, c, x, b, c); else out.push(a, x, c, x, y, c, x, b, y); }
  }
  d.ix = new Uint32Array(out); const more = made.n; if (!more) return;
  for (const k of Object.keys(d.at)) {
    const { a: s0, n } = d.at[k], s = new Float64Array((n0 + more) * n); s.set(s0); d.at[k].a = s; if (k === 'skinWeight') continue;
    if (k === 'skinIndex') { // the four heaviest bones of the two ends
      const I = s, W0 = d.at.skinWeight.a, W = W0.length === s.length ? W0 : new Float64Array(s.length); if (W !== W0) W.set(W0); const bone = new Int32Array(8), heft = new Float64Array(8);
      for (let v = 0; v < more; v++) { let c = 0; for (const q of [from[v * 3 + 1], from[v * 3 + 2]]) for (let i = 0; i < 4; i++) { const w = W[q * 4 + i]; if (!(w > 0)) continue; const id = I[q * 4 + i]; let j = 0; while (j < c && bone[j] !== id) j++; if (j === c) { bone[c] = id; heft[c++] = 0 + w; } else heft[j] += w; } for (let i = 1; i < c; i++) { const w = heft[i], id = bone[i]; let j = i - 1; while (j >= 0 && heft[j] < w) { heft[j + 1] = heft[j]; bone[j + 1] = bone[j]; j--; } heft[j + 1] = w; bone[j + 1] = id; } c = Math.min(c, 4); let t = 0; for (let i = 0; i < c; i++) t += heft[i]; t = t || 1; const o = (n0 + v) * 4; for (let i = 0; i < 4; i++) { I[o + i] = i < c ? bone[i] : 0; W[o + i] = i < c ? heft[i] / t : 0; } }
      d.at.skinWeight.a = W; continue;
    }
    for (let v = 0; v < more; v++) { const o = (n0 + v) * n, p = from[v * 3] * 3, a = from[v * 3 + 1] * n, b = from[v * 3 + 2] * n; if (k === 'position') { s[o] = map.p[p]; s[o + 1] = map.p[p + 1]; s[o + 2] = map.p[p + 2]; continue; } for (let i = 0; i < n; i++) s[o + i] = (s[a + i] + s[b + i]) / 2; if (k === 'normal') { const l = Math.hypot(s[o], s[o + 1], s[o + 2]) || 1; for (let i = 0; i < 3; i++) s[o + i] /= l; } }
  }
}

const HSV = (r, g, b) => { const M = Math.max(r, g, b), d = M - Math.min(r, g, b); return [d ? ((M === r ? ((g - b) / d + 6) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60) : 0, M ? d / M : 0, M]; };
const SHINE = { // which colours on which model are polished
  brass: ([h, s, v]) => (h > 28 && h < 54 && s > .55 && v > .5 ? .8 : 0), iron: ([, s, v]) => (s < .45 && v > .18 && v < .72 ? .6 : 0), glass: ([h, , v]) => (h > 150 && h < 210 && v > .3 ? 1 : 0), shell: ([h, s]) => ((h < 22 || h > 345) && s > .45 ? .45 : 0),
};
const POLISHED = { drumlin: ['brass'], gorrumble: ['brass'], tollkin: ['brass', 'shell', 'glass'], knellhulk: ['brass', 'shell'], stokit: ['iron', 'brass'], hearthgar: ['iron', 'brass'], anchorite: ['iron', 'brass'], fulgrub: ['glass', 'brass'], halcyr: ['glass', 'brass'], cairnling: ['iron'], douterel: ['brass'], curfewl: ['brass'], blotwink: ['brass'], redactyl: ['brass'], sedgeotter: ['brass'], wickerwhelm: ['brass'], acornet: ['brass'], oakestra: ['brass'], posthaste: ['iron', 'brass'], sluicetoad: ['iron', 'brass'], peatwyrm: ['iron', 'brass'], maro: ['brass'], hero: ['brass'], juno: ['brass'], caldis: ['brass', 'glass'], sable: ['brass'], salvor: ['brass'], oda: ['brass'] };

/** Little boxes of space, ticked where there is something. */
function crowd(list, cell) {
  let x0 = HUGE, y0 = HUGE, z0 = HUGE, x1 = -HUGE, y1 = -HUGE, z1 = -HUGE; const at = (v) => (v / cell + 512) | 0;
  for (const d of list) { const P = d.at.position.a; for (let i = 0; i < P.length; i += 3) { const x = at(P[i]), y = at(P[i + 1]), z = at(P[i + 2]); if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; if (z < z0) z0 = z; if (z > z1) z1 = z; } }
  const X = x1 - x0 + 1, Y = y1 - y0 + 1, Z = z1 - z0 + 1, G = new Uint8Array(Math.max(0, X * Y * Z));
  return { tick(x, y, z) { G[(at(z) - z0) * X * Y + (at(y) - y0) * X + at(x) - x0] = 1; }, has(x, y, z) { const i = at(x) - x0, j = at(y) - y0, k = at(z) - z0; return i >= 0 && j >= 0 && k >= 0 && i < X && j < Y && k < Z && G[k * X * Y + j * X + i] === 1; } };
}
function paint(list, h, id, weld) {
  const cell = h * .045, taken = crowd(list, cell);
  for (const d of list) { const P = d.at.position.a; for (let t = 0; t < d.ix.length; t += 3) { const a = d.ix[t] * 3, b = d.ix[t + 1] * 3, c = d.ix[t + 2] * 3; taken.tick(P[a], P[a + 1], P[a + 2]); taken.tick((P[a] + P[b] + P[c]) / 3, (P[a + 1] + P[b + 1] + P[c + 1]) / 3, (P[a + 2] + P[b + 2] + P[c + 2]) / 3); } }
  const rays = new Float64Array(27); for (let i = 0; i < 9; i++) { const y = 1 - (i + .5) / 9 * .95, r = Math.sqrt(1 - y * y), f = i * 2.4; rays[i * 3] = Math.cos(f) * r; rays[i * 3 + 1] = y; rays[i * 3 + 2] = Math.sin(f) * r; }
  const kinds = POLISHED[id] || [], col = new THREE.Color(), e = { r: 0, g: 0, b: 0 }; for (const d of list) if (d.at.color) ident(weld, d); const all = weld.n, known = new Uint8Array(all), tint = new Float64Array(all * 3);
  for (const d of list) {
    if (!d.at.color) continue; const P = d.at.position.a, N = d.at.normal.a, C = d.at.color.a, n = P.length / 3, K = ident(weld, d), out = new Float32Array(n * 3), sh = new Float32Array(n);
    const seen = new Float64Array(all), count = new Float64Array(all), nX = new Float64Array(all), nY = new Float64Array(all), nZ = new Float64Array(all), shade = new Float64Array(all), sum = new Float64Array(all), near = new Float64Array(all);
    for (let i = 0; i < n; i++) { // how much of the sky each point can see past the rest of the body
      const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], nx = N[i * 3], ny = N[i * 3 + 1], nz = N[i * 3 + 2]; let hit = 0; const s = Math.abs(ny) < .9 ? 0 : 1, tx = s ? 0 : nz, ty = s ? nz : 0, tz = s ? -ny : -nx, l = Math.hypot(tx, ty, tz) || 1, ax = tx / l, ay = ty / l, az = tz / l, bx = ny * az - nz * ay, by = nz * ax - nx * az, bz = nx * ay - ny * ax;
      for (let q = 0; q < 27; q += 3) { const u = rays[q], v = rays[q + 1], w = rays[q + 2], dx = ax * u + nx * v + bx * w, dy = ay * u + ny * v + by * w, dz = az * u + nz * v + bz * w; if (taken.has(x + dx * cell * 2.1, y + dy * cell * 2.1, z + dz * cell * 2.1)) hit += 1; else if (taken.has(x + dx * cell * 3.4, y + dy * cell * 3.4, z + dz * cell * 3.4)) hit += .6; }
      const kk = K[i]; seen[kk] += hit / 9; count[kk]++; nX[kk] += nx; nY[kk] += ny; nZ[kk] += nz;
    }
    for (let i = 0; i < all; i++) if (count[i]) shade[i] = seen[i] / count[i]; // spread the shade over neighbouring points so pale fur stays clean
    for (let r = 0; r < 3; r++) { sum.fill(0); near.fill(0); for (let t = 0; t < d.ix.length; t += 3) { const a = K[d.ix[t]], b = K[d.ix[t + 1]], c = K[d.ix[t + 2]], m = (shade[a] + shade[b] + shade[c]) / 3; sum[a] += m; near[a]++; sum[b] += m; near[b]++; sum[c] += m; near[c]++; } for (let i = 0; i < all; i++) if (near[i]) shade[i] = shade[i] * .35 + sum[i] / near[i] * .65; }
    let lr = NaN, lg = NaN, lb = NaN, shine = 0;
    for (let i = 0; i < n; i++) {
      const kk = K[i], ridge = 1 - Math.hypot(nX[kk], nY[kk], nZ[kk]) / count[kk], ao = clamp((shade[kk] - .06) * 1.35), y = clamp(P[i * 3 + 1] / h); let r = C[i * 3], g = C[i * 3 + 1], b = C[i * 3 + 2];
      if (kinds.length && (r !== lr || g !== lg || b !== lb)) { lr = r; lg = g; lb = b; col.setRGB(r, g, b); col.getRGB(e, THREE.SRGBColorSpace); const hs = HSV(e.r, e.g, e.b); shine = 0; for (const k of kinds) shine = Math.max(shine, SHINE[k](hs)); }
      const lift = (.93 + .12 * y) * (1 + .3 * clamp(ridge * 2.2) * (1 - ao)); r *= lift * (1 - .50 * ao); g *= lift * (1 - .47 * ao); b *= lift * (1 - .33 * ao);
      out[i * 3] = r; out[i * 3 + 1] = g; out[i * 3 + 2] = b; sh[i] = shine; if (!known[kk]) { known[kk] = 1; tint[kk * 3] = C[i * 3]; tint[kk * 3 + 1] = C[i * 3 + 1]; tint[kk * 3 + 2] = C[i * 3 + 2]; }
    }
    d.at.color = { a: out, n: 3, T: Float32Array }; d.at.shine = { a: sh, n: 1, T: Float32Array };
  }
  return { known, tint };
}

const inks = new Map(), done = new Map(), INK = new THREE.Color(PAL.ink);
function tinted(mat) {
  let m = inks.get(mat); if (m) return m; m = mat.clone(); m.color.set(0xffffff); m.vertexColors = true; m.onBeforeCompile = mat.onBeforeCompile; const k = mat.customProgramCacheKey; m.customProgramCacheKey = () => k.call(mat) + '-tint'; inks.set(mat, m); return m;
}
/** Finish a rig in place. `name` must be unique per look; results are kept, so later copies cost nothing.
 *  rig.coarse: 2 leaves alone every edge up to twice as long as usual, for a big body made of very many small pieces. lite: paint and tint only, for crowds and creatures seen from afar. */
export function polish(rig, name, quality = 'med', lite = false) {
  const lit = [], hull = [], art = []; rig.root.updateMatrixWorld(true);
  rig.root.traverse((o) => { if (!o.isMesh) return; if (o.isSkinnedMesh && o.userData.isOutline) hull.push(o); else if (o.isSkinnedMesh && o.material.isMeshToonMaterial && !o.material.transparent && o.geometry.attributes.color?.itemSize === 3) lit.push(o); else if (o.material.isMeshBasicMaterial || !o.isSkinnedMesh) art.push(o); });
  if (!lit.length) return rig; const tag = name + ':' + quality + (lite ? ':lite' : ''), id = name.split(':')[0]; let set = done.get(tag);
  if (!set) {
    const weld = new Tally(1 << 14), h = rig.height || 1.7, L = lit.map((m) => read(m.geometry)), H = hull.map((m) => read(m.geometry)), first = L.map((d) => d.ix);
    if (quality !== 'low' && !lite) {
      const c = h * .022, spots = new Tally(1 << 14), bases = new Tally(4096), cell = (x) => (x / c + 512) | 0, v = new THREE.Vector3(), inv = rig.root.matrixWorld.clone().invert();
      for (const m of art) { const p = m.geometry.attributes.position; if (!p || p.usage !== THREE.StaticDrawUsage) continue; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); if (!m.isSkinnedMesh) v.applyMatrix4(m.matrixWorld).applyMatrix4(inv); const had = bases.n; if (bases.of(cell(v.x), cell(v.y), cell(v.z)) !== had) continue; for (let q = 0; q < 27; q++) spots.of(cell(v.x + (q % 3 - 1) * c), cell(v.y + (((q / 3) | 0) % 3 - 1) * c), cell(v.z + (((q / 9) | 0) - 1) * c)); } }
      const near = (x, y, z) => spots.has(cell(x), cell(y), cell(z)) >= 0, map = new Tally(1 << 13); map.p = new Float64Array(3 * L.reduce((n, d) => n + d.ix.length, 0));
      for (const d of L) plan(d, h, near, map, quality === 'high', weld, rig.coarse); if (map.n) for (const d of [...L, ...H]) split(d, map, weld);
    }
    const tint = paint(L, h, id, weld);
    for (const d of H) { const K = ident(weld, d), n = K.length, a = new Float32Array(n * 3), ink = [INK.r, INK.g, INK.b]; for (let i = 0; i < n; i++) { const t = K[i], own = tint.known[t]; for (let k = 0; k < 3; k++) a[i * 3 + k] = own ? ink[k] * .55 + tint.tint[t * 3 + k] * .12 : ink[k]; } d.at.color = { a, n: 3, T: Float32Array }; }
    set = { lit: L.map((d, i) => shaded(write(d, lit[i].geometry.boundingSphere), rough(first[i], d.at.position.a, h * .03))), hull: H.map((d, i) => write(d, hull[i].geometry.boundingSphere)) }; done.set(tag, set);
  }
  lit.forEach((m, i) => { m.geometry = set.lit[i]; m.onBeforeShadow = byShade; m.onAfterShadow = byLight; castMaterial(m.material); }); hull.forEach((m, i) => { m.geometry = set.hull[i]; m.material = tinted(m.material); });
  return rig;
}
/** Forget the finished models of everybody but these: they are made again when they next turn up. */
export function forgetOthers(ids) { for (const tag of done.keys()) if (!ids.includes(tag.split(':')[0])) done.delete(tag); }
