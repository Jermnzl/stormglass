// Modelling kit for people: lofts, shells, hair locks and props gathered into ONE skinned cel mesh plus one ink hull.
import * as THREE from 'three';
import { toon, glow, outlineMaterial, veil } from '../core/toon.js';

export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
export const lerp = (a, b, t) => a + (b - a) * t;
export const D = Math.PI / 180;

/** Smooth interpolation through table rows [x, v1, v2...]. */
export function table(rows) {
  const n = rows.length;
  const slope = (i, c) => { const a = rows[Math.max(0, i - 1)], b = rows[Math.min(n - 1, i + 1)]; return (b[c] - a[c]) / ((b[0] - a[0]) || 1); };
  return (x) => {
    let i = 0; while (i < n - 2 && x > rows[i + 1][0]) i++;
    const a = rows[i], b = rows[i + 1], h = b[0] - a[0], t = Math.min(1, Math.max(0, (x - a[0]) / h)), t2 = t * t, t3 = t2 * t, out = [];
    for (let c = 1; c < a.length; c++) out.push((2 * t3 - 3 * t2 + 1) * a[c] + (t3 - 2 * t2 + t) * h * slope(i, c) + (3 * t2 - 2 * t3) * b[c] + (t3 - t2) * h * slope(i + 1, c));
    return out;
  };
}

const layer = () => ({ p: [], n: [], h: [], c: [], si: [], sw: [], idx: [], ink: [] });
const _a = V(), _b = V(), _c = V(), _n = V(), _col = new THREE.Color();

// The skinned twin of the shared ink material: same shader edit, but offsets along the posed normal.
const inkMats = new Map();
function skinInk(width) {
  if (inkMats.has(width)) return inkMats.get(width);
  const base = outlineMaterial(width), m = new THREE.MeshBasicMaterial({ color: base.color, side: THREE.BackSide });
  m.onBeforeCompile = (s, r) => {
    base.onBeforeCompile(s, r);
    s.vertexShader = s.vertexShader.replace('vec3 oN = normal;', '#ifdef USE_SKINNING\n vec3 oN = objectNormal;\n#else\n vec3 oN = normal;\n#endif');
  };
  m.customProgramCacheKey = () => 'ink-skin';
  inkMats.set(width, veil(m)); return m;
}

export class Sculpt {
  constructor(rig) { this.rig = rig; this.names = []; this.lay = { toon: layer(), glow: layer() }; }
  _bone(name) {
    let i = this.names.indexOf(name);
    if (i < 0) { if (!this.rig.bones[name]) throw new Error('no bone ' + name); i = this.names.push(name) - 1; }
    return i;
  }
  /** Raw surface: verts[{p,n,w}], tris[[a,b,c,color]]. Colour borders are split so fields stay crisp. */
  _emit(verts, tris, { ink = true, layer: ln = 'toon' }) {
    const L = this.lay[ln], weld = new Map(), key = (p) => `${Math.round(p.x * 2e4)},${Math.round(p.y * 2e4)},${Math.round(p.z * 2e4)}`;
    if (ink) for (const v of verts) { const k = key(v.p); (weld.get(k) || weld.set(k, V()).get(k)).add(v.n); v.k = k; }
    const map = new Map();
    const vert = (i, col) => {
      const id = i + '_' + col; let o = map.get(id); if (o !== undefined) return o;
      const v = verts[i]; o = L.p.length / 3; map.set(id, o);
      L.p.push(v.p.x, v.p.y, v.p.z); L.n.push(v.n.x, v.n.y, v.n.z);
      if (ink) { _n.copy(weld.get(v.k)).normalize(); if (!_n.lengthSq()) _n.copy(v.n); L.h.push(_n.x, _n.y, _n.z); } else L.h.push(0, 0, 0);
      _col.set(col); L.c.push(_col.r, _col.g, _col.b);
      const w = (typeof v.w === 'string' ? [[v.w, 1]] : v.w).filter((q) => q[1] > 0.004).sort((x, y) => y[1] - x[1]).slice(0, 4);
      const sum = w.reduce((s, q) => s + q[1], 0);
      for (let q = 0; q < 4; q++) { L.si.push(w[q] ? this._bone(w[q][0]) : 0); L.sw.push(w[q] ? w[q][1] / sum : 0); }
      return o;
    };
    for (const [a, b, c, col, skip] of tris) { const t = [vert(a, col), vert(b, col), vert(c, col)]; if (skip !== 2) L.idx.push(...t); if (ink && (!skip || skip === 2)) L.ink.push(...t); }
  }
  /** How much surface exists so far. Two marks bracket a garment, so that straps and studs can be laid on it with probe(). */
  mark() { return this.lay.toon.idx.length; }
  /** First outward-facing surface met from `o` along the unit vector `d`, among the triangles between two marks: { p, n, w } with the skin weights of that very spot. */
  probe(o, d, [from, to] = [0, this.mark()]) {
    const { p: P, n: N, idx: I, si, sw } = this.lay.toon; let best = Infinity, hit = null;
    for (let t = from; t < to; t += 3) {
      const a = I[t] * 3, b = I[t + 1] * 3, c = I[t + 2] * 3, ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2];
      const px = d.y * vz - d.z * vy, py = d.z * vx - d.x * vz, pz = d.x * vy - d.y * vx, det = ux * px + uy * py + uz * pz; if (det < 1e-12) continue;
      const sx = o.x - P[a], sy = o.y - P[a + 1], sz = o.z - P[a + 2], u = (sx * px + sy * py + sz * pz) / det; if (u < -1e-6 || u > 1 + 1e-6) continue;
      const qx = sy * uz - sz * uy, qy = sz * ux - sx * uz, qz = sx * uy - sy * ux, v = (d.x * qx + d.y * qy + d.z * qz) / det; if (v < -1e-6 || u + v > 1 + 1e-6) continue;
      const k = (vx * qx + vy * qy + vz * qz) / det; if (k > 0 && k < best) { best = k; hit = [a, b, c, 1 - u - v, u, v]; }
    }
    if (!hit) return null; const n = V(), w = new Map();
    for (let q = 0; q < 3; q++) { const i = hit[q], f = Math.max(0, hit[q + 3]), v = i / 3 * 4; n.x += N[i] * f; n.y += N[i + 1] * f; n.z += N[i + 2] * f; for (let e = 0; e < 4; e++) if (sw[v + e] > 0) w.set(this.names[si[v + e]], (w.get(this.names[si[v + e]]) || 0) + sw[v + e] * f); }
    return { p: V().copy(o).addScaledVector(d, best), n: n.normalize(), w: [...w] };
  }
  /** nu rows x nv columns of points. col: hex | (i,j)->hex | null for a hole. w: bone | (p,i,j)->[[bone,weight]]. nrm(p,n,i,j) may bend shading normals.
   *  noInk(i,j): no outline there. hull(i,j): outline only, for undersides nobody sees. rim: colour of a hem joining the outer half of the columns to the inner half.
   *  Faces turn away from the middle of the piece (open: true turns them in); for open or folded pieces out(i,j) says which way is outside. */
  grid(nu, nv, P, o = {}) {
    const { closed = true, col = 0xffffff, w = 'head', nrm, open = false, noInk, hull, rim, out } = o;
    const verts = [], tris = [], mid = V();
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const p = P(i, j); mid.add(p); verts.push({ p, n: V(), w: typeof w === 'function' ? w(p, i, j) : w }); }
    mid.divideScalar(verts.length);
    const cols = closed ? nv : nv - 1; let vol = 0;
    const tri = (a, b, c, q, skip) => {
      _a.copy(verts[a].p); _b.copy(verts[b].p); _c.copy(verts[c].p);
      _n.copy(_b).sub(_a).cross(V().copy(_c).sub(_a)); if (_n.lengthSq() < 1e-13) return;
      vol += _a.sub(mid).dot(_n); for (const k of [a, b, c]) verts[k].n.add(_n); tris.push([a, b, c, q, skip]);
    };
    for (let i = 0; i < nu - 1; i++) for (let j = 0; j < cols; j++) {
      const a = i * nv + j, b = i * nv + (j + 1) % nv, c = a + nv, d = b + nv, q = typeof col === 'function' ? col(i, j) : col;
      if (q === null) continue;
      const k = hull?.(i, j) ? 2 : noInk?.(i, j) ? 1 : 0; tri(a, b, d, q, k); tri(a, d, c, q, k);
    }
    if (rim !== undefined) for (let j = 0, e = (nu - 1) * nv; j < nv / 2 - 1; j++) { const a = e + j, c = e + nv - 1 - j, q = typeof rim === 'function' ? rim(j) : rim; tri(a, a + 1, c - 1, q, 0); tri(a, c - 1, c, q, 0); }
    if (out) { vol = 0; verts.forEach((v, k) => { const d = out((k / nv) | 0, k % nv); if (d) vol += v.n.dot(d); }); }
    if (vol < 0 !== open) { for (const t of tris) [t[1], t[2]] = [t[2], t[1]]; for (const v of verts) v.n.negate(); }
    verts.forEach((v, k) => { v.n.normalize(); if (nrm) nrm(v.p, v.n, (k / nv) | 0, k % nv); });
    this._emit(verts, tris, o); return this;
  }
  /** Tube along points. rad: per point number | [rx,rz]. Ends close to a point (capped). front = direction of azimuth 0. */
  tube(pts, rad, o = {}) {
    const { n = 8, front = V(0, 0, 1), sq = 1, cap = [1, 1], capLen = 0.35 } = o, P = pts.map((p) => (Array.isArray(p) ? V(...p) : p)), R = rad.map((r) => (Array.isArray(r) ? r : [r, r])), m = P.length;
    const T = P.map((_, i) => V().copy(P[Math.min(m - 1, i + 1)]).sub(P[Math.max(0, i - 1)]).normalize());
    const rows = P.map((c, i) => ({ c, r: R[i], T: T[i], src: i }));
    if (cap[0]) rows.unshift({ c: V().copy(P[0]).addScaledVector(T[0], -capLen * Math.min(...R[0]) * cap[0]), r: [0, 0], T: T[0], src: 0 });
    if (cap[1]) rows.push({ c: V().copy(P[m - 1]).addScaledVector(T[m - 1], capLen * Math.min(...R[m - 1]) * cap[1]), r: [0, 0], T: T[m - 1], src: m - 1 });
    for (const r of rows) { r.f = V().copy(front).addScaledVector(r.T, -front.dot(r.T)).normalize(); r.s = V().crossVectors(r.T, r.f); }
    const pw = (x) => Math.sign(x) * Math.pow(Math.abs(x), sq), { col, w } = o;
    return this.grid(rows.length, n, (i, j) => {
      const q = rows[i], a = j / n * Math.PI * 2;
      return V().copy(q.c).addScaledVector(q.s, q.r[0] * pw(Math.sin(a))).addScaledVector(q.f, q.r[1] * pw(Math.cos(a)));
    }, { ...o, col: typeof col === 'function' ? (i, j) => col(rows[Math.min(i + (cap[0] ? 0 : 0), rows.length - 1)].src, j, i) : col, w: typeof w === 'function' ? (p, i, j) => w(p, rows[i].src, j) : w });
  }
  /** Stack of horizontal ovals [y, rx, rz, cz, cx]; azimuth 0 faces +Z and grows toward the person's left (+X). Rows may double back to make a lip. */
  stack(rows, o = {}) {
    const { n = 14, sq = 1, cap = [0, 0] } = o, R = rows.map((r) => [...r]);
    if (cap[0]) R.unshift([R[0][0], 0, 0, R[0][3], R[0][4]]);
    if (cap[1]) R.push([R[R.length - 1][0], 0, 0, R[R.length - 1][3], R[R.length - 1][4]]);
    const pw = (x) => Math.sign(x) * Math.pow(Math.abs(x), sq);
    return this.grid(R.length, n, (i, j) => { const a = j / n * Math.PI * 2, r = R[i]; return V((r[4] || 0) + r[1] * pw(Math.sin(a)), r[0], (r[3] || 0) + r[2] * pw(Math.cos(a))); }, o);
  }
  /** The same along any straight axis: rows [distance from `o`, rx, rz] toward the unit vector `d`; azimuth 0 faces `f`. */
  lathe(o, d, f, rows, opt = {}) {
    const { n = 8 } = opt, s = V().crossVectors(d, f).normalize(), g = V().crossVectors(s, d);
    return this.grid(rows.length, n, (i, j) => { const a = j / n * Math.PI * 2, r = rows[i]; return V().copy(o).addScaledVector(d, r[0]).addScaledVector(s, r[1] * Math.sin(a)).addScaledVector(g, (r[2] ?? r[1]) * Math.cos(a)); }, opt);
  }
  /** Wrapped cloth, two sided, with a real hem. r(t,a)->[rx,rz,cz], y(t,a)->height, t 0 (top) .. 1 (hem).
   *  span(t)->[from,to] azimuths; or gap(t)->half opening (radians) around azimuth `at`. border: how much of the width (across, down) the first and last column and the last row take, for bound edges; ts: the rows' own t values, where the shape needs them. */
  shell({ ts, rows = ts?.length || 6, n = 16, r, y, gap = () => 0.2, at = 0, span, th = 0.012, col, w, ink, sq = 1, wob, border, hem = true }) {
    const nv = 2 * (n + 1), pw = (x) => Math.sign(x) * Math.pow(Math.abs(x), sq), [bx, by] = border || [0, 0], range = span || ((t) => { const g = gap(t); return [at + g, at + Math.PI * 2 - g]; });
    const T = (i) => (ts ? ts[i] : by ? (i === rows - 1 ? 1 : i / (rows - 2) * (1 - by)) : i / (rows - 1)), Q = (k) => (bx ? (k <= 0 ? 0 : k >= n ? 1 : bx + (k - 1) / (n - 2) * (1 - 2 * bx)) : k / n);
    const az = (t, j) => { const [a, b] = range(t); return a + (b - a) * Q(j <= n ? j : nv - 1 - j); };
    return this.grid(rows, nv, (i, j) => {
      const t = T(i), a = az(t, j), q = r(t, a), k = (j <= n ? 0 : th * Math.min(1, 0.25 + t * 6)) - (wob ? wob(t, a) : 0);
      return V((q[0] - k) * pw(Math.sin(a)), y(t, a), (q[2] || 0) + (q[1] - k) * pw(Math.cos(a)));
    }, {
      ink, noInk: (i, j) => j > n && j < nv - 1, rim: hem ? (typeof col === 'function' ? (j) => col(1, az(1, j + 0.5), false, true) : col) : undefined,
      col: typeof col === 'function' ? (i, j) => { const inner = j > n && j < nv - 1, t = (T(i) + T(i + 1)) / 2, c = Math.min(j, nv - 2 - j); return col(t, az(t, inner ? j : j + 0.5), inner, c <= 0 || c === n - 1 || j === n || j === nv - 1 || i === rows - 2); } : col,
      w: typeof w === 'function' ? (p, i, j) => { const t = T(i); return w(p, t, az(t, j)); } : w,
    });
  }
  /** Any three.js primitive, posed by matrix `m`. */
  prim(geo, { m, col = 0xffffff, w = 'head', ...o } = {}) {
    const g = geo.index ? geo : geo, pos = g.attributes.position, nor = g.attributes.normal, verts = [], tris = [], nm = new THREE.Matrix3();
    if (m) nm.getNormalMatrix(m);
    for (let i = 0; i < pos.count; i++) {
      const p = V().fromBufferAttribute(pos, i), n = V().fromBufferAttribute(nor, i); if (m) { p.applyMatrix4(m); n.applyMatrix3(nm).normalize(); }
      verts.push({ p, n, w: typeof w === 'function' ? w(p) : w });
    }
    const id = g.index ? g.index.array : [...Array(pos.count).keys()];
    for (let i = 0; i < id.length; i += 3) tris.push([id[i], id[i + 1], id[i + 2], typeof col === 'function' ? col(V().copy(verts[id[i]].p).add(verts[id[i + 1]].p).add(verts[id[i + 2]].p).divideScalar(3)) : col]);
    geo.dispose(); this._emit(verts, tris, o); return this;
  }
  /** Bake into skinned meshes under `parent`. Returns [body, ink, glow?]. */
  build(parent, { width = 2, sphere = new THREE.Sphere(V(0, 0.9, 0), 1.6), ink = true } = {}) {
    this.rig.root.updateMatrixWorld(true);
    const inv = this.rig.root.matrixWorld.clone().invert(), out = [];
    this._bone('body');
    const sk = new THREE.Skeleton(this.names.map((n) => this.rig.bones[n]), this.names.map((n) => inv.clone().multiply(this.rig.bones[n].matrixWorld).invert()));
    this.skeleton = sk;
    const mk = (L, idx, nor, mat, shared) => {
      const g = new THREE.BufferGeometry(), f = (a, s, T = Float32Array) => new THREE.BufferAttribute(new T(a), s);
      if (shared) for (const k of ['position', 'skinIndex', 'skinWeight']) g.setAttribute(k, shared.attributes[k]);
      else { g.setAttribute('position', f(L.p, 3)); g.setAttribute('color', f(L.c, 3)); g.setAttribute('skinIndex', f(L.si, 4, Uint8Array)); g.setAttribute('skinWeight', f(L.sw, 4)); }
      g.setAttribute('normal', f(nor, 3)); g.setIndex(new THREE.BufferAttribute(new Uint16Array(idx), 1));
      const m = new THREE.SkinnedMesh(g, mat); m.boundingSphere = sphere.clone(); parent.add(m); m.bind(sk, new THREE.Matrix4()); out.push(m); return m;
    };
    const T = this.lay.toon, G = this.lay.glow;
    if (T.idx.length) {
      const mat = veil(toon(0xffffff, { vertexColors: true })); this.rig.mats.push(mat);
      const b = mk(T, T.idx, T.n, mat); b.castShadow = true;
      if (ink && T.ink.length) { const o = mk(T, T.ink, T.h, skinInk(width), b.geometry); o.userData.isOutline = true; o.renderOrder = 0; }
    }
    if (G.idx.length) mk(G, G.idx, G.n, veil(glow(0xffffff, { vertexColors: true, side: THREE.DoubleSide })));
    this.tris = (T.idx.length + T.ink.length + G.idx.length) / 3;
    this.lay = null; return out;
  }
}

/** Matrix helper: position, euler (radians), scale. */
export const at = (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) =>
  new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V(sx, sy, sz));
