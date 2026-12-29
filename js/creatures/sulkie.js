// Sulkie: a tiny seal pup hiding in a dead elder's pelt. Also hosts the small sculpting kit that gorselope, cairnling,
// fulgrub, anchorite, nettlewick and halcyr share (skinned bodies: one cel mesh + one ink hull, however many bones).
import * as THREE from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { toon, glow, outlineMaterial, PAL } from '../core/toon.js';
import { Rig, wave, ease, bump, ramp01 } from './rig.js';

/* ------------------------------------------------ sculpting kit ------------------------------------------------ */
const V3 = THREE.Vector3, TAU = Math.PI * 2;
export const v3 = (a) => (a.isVector3 ? a : new V3(a[0], a[1], a[2]));
/** Damped wobble that starts at `a` (0..1 of a clip): the follow-through after a hit or landing. */
export const settle = (k, a, freq = 3, damp = 7) => (k <= a ? 0 : Math.exp(-damp * (k - a)) * Math.sin(TAU * freq * (k - a)));
/** Samples an array profile (or number / function) at u, smoothly. */
const sample = (r, u) => {
  if (typeof r === 'number') return r;
  if (typeof r === 'function') return r(u);
  const x = u * (r.length - 1), i = Math.min(r.length - 2, Math.floor(x));
  return r[i] + (r[i + 1] - r[i]) * ease(x - i);
};
/** Welds, drops collapsed faces, points the winding outward and smooths normals. */
function weld(pos, idx, eps = 1e-5, open = false) {
  let g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos instanceof Float32Array ? pos : new Float32Array(pos), 3));
  g.setIndex(idx); g = mergeVertices(g, eps);
  const id = g.index.array, p = g.attributes.position.array, keep = [], src = []; let vol = 0;
  for (let i = 0; i < id.length; i += 3) {
    const a = id[i], b = id[i + 1], c = id[i + 2]; if (a === b || b === c || a === c) continue;
    keep.push(a, b, c); src.push(i / 3);
    const A = a * 3, B = b * 3, C = c * 3;
    vol += p[A] * (p[B + 1] * p[C + 2] - p[B + 2] * p[C + 1]) - p[A + 1] * (p[B] * p[C + 2] - p[B + 2] * p[C]) + p[A + 2] * (p[B] * p[C + 1] - p[B + 1] * p[C]);
  }
  if (!open && vol < 0) for (let i = 0; i < keep.length; i += 3) { const t = keep[i]; keep[i] = keep[i + 1]; keep[i + 1] = t; }
  g.setIndex(keep); g.computeVertexNormals(); g.src = src; return g;
}
export const solid = (geo, eps) => weld(geo.attributes.position.array.slice(), geo.index ? Array.from(geo.index.array) : Array.from({ length: geo.attributes.position.count }, (_, i) => i), eps);
const gridIndex = (nu, nv, off = 0) => {
  const id = []; for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = off + i * (nv + 1) + j, b = a + nv + 1; id.push(a, b, a + 1, b, b + 1, a + 1); } return id;
};
/** Ellipsoid, optionally bent by f(vec in local metres, unit dir). geo.surf(dir, lift) finds a point on it for decals. */
export function blob(c, r, { w = 16, h = 11, f, rot } = {}) {
  c = v3(c); r = typeof r === 'number' ? new V3(r, r, r) : v3(r);
  const q = rot && new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)), n = new V3();
  const surf = (d, lift = 0) => {
    const p = new V3(d.x * r.x, d.y * r.y, d.z * r.z); f?.(p, d);
    if (lift) p.addScaledVector(n.set(d.x / r.x, d.y / r.y, d.z / r.z).normalize(), lift);
    if (q) p.applyQuaternion(q); return p.add(c);
  };
  const pos = [], d = new V3();
  for (let i = 0; i <= h; i++) for (let j = 0; j <= w; j++) {
    const th = (i / h) * Math.PI, ph = (j / w) * TAU; d.set(Math.sin(th) * Math.sin(ph), Math.cos(th), Math.sin(th) * Math.cos(ph)); surf(d).toArray(pos, pos.length);
  }
  const g = weld(pos, gridIndex(h, w)); Object.assign(g, { surf, c, r, q }); return g;
}
/** Local frame on a blob: returns at(a, b, lift) -> Vector3, a metres right (+x when facing front), b metres up. */
export function facing(b, az, el) {
  const d0 = new V3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
  const p0 = b.surf(d0).sub(b.c); if (b.q) p0.applyQuaternion(b.q.clone().invert());
  const n = new V3(d0.x / b.r.x, d0.y / b.r.y, d0.z / b.r.z).normalize(), right = new V3(0, 1, 0).cross(n).normalize(), up = n.clone().cross(right), q = new V3();
  const at = (a, y, lift = 0) => { q.copy(p0).addScaledVector(right, a).addScaledVector(up, y); q.set(q.x / b.r.x, q.y / b.r.y, q.z / b.r.z).normalize(); return b.surf(q, lift); };
  at.origin = at(0, 0); at.rot = [-el, az, 0]; return at;
}
/** Flat local frame at a point: same signature as facing(). */
export function plane(o, rx = 0, ry = 0, rz = 0) {
  o = v3(o); const e = new THREE.Euler(rx, ry, rz, 'YXZ'), at = (a, b, lift = 0) => new V3(a, b, lift).applyEuler(e).add(o); at.origin = o.clone(); return at;
}
/** Surface decal: ellipse (or polar shape(theta)->[x,y]) laid over a frame. o: { x, y, roll, lift, seg, rings, shape, dome:[h,rx,ry], hole: 0..1 leaves a ring } */
export function patch(at, rx, ry, { x = 0, y = 0, roll = 0, lift = 0.0015, seg = 16, rings = 1, shape, dome, hole = 0 } = {}) {
  const pos = [], id = [], cr = Math.cos(roll), sr = Math.sin(roll), n0 = hole ? 0 : 1;
  const put = (a, b) => { const X = x + a * cr - b * sr, Y = y + a * sr + b * cr, d = dome ? dome[0] * Math.max(0, 1 - (X / dome[1]) ** 2 - (Y / dome[2]) ** 2) : 0; at(X, Y, lift + d).toArray(pos, pos.length); };
  if (!hole) put(0, 0);
  for (let i = n0; i <= rings; i++) for (let j = 0; j < seg; j++) {
    const t = (j / seg) * TAU, s = shape ? shape(t) : [Math.cos(t), Math.sin(t)], q = hole + (1 - hole) * i / rings; put(s[0] * rx * q, s[1] * ry * q);
  }
  if (!hole) for (let j = 0; j < seg; j++) id.push(0, 1 + j, 1 + (j + 1) % seg);
  for (let i = 0; i < rings - n0; i++) for (let j = 0; j < seg; j++) { const a = n0 + i * seg, b = a + seg, k = (j + 1) % seg; id.push(a + j, b + j, b + k, a + j, b + k, a + k); }
  return weld(pos, id, 1e-6, true);
}
/** Surface decal: ribbon through 2D points. width: number | profile. */
export function stroke(at, pts, width, { lift = 0.002, seg = 0, dome } = {}) {
  const c = new THREE.SplineCurve(pts.map((p) => new THREE.Vector2(p[0], p[1]))), n = seg || pts.length * 3, pos = [], T = new THREE.Vector2(), P = new THREE.Vector2();
  for (let i = 0; i <= n; i++) {
    const u = i / n; c.getPoint(u, P); c.getTangent(u, T); const w = sample(width, u) / 2;
    for (const s of [-1, 1]) { const X = P.x - T.y * w * s, Y = P.y + T.x * w * s, d = dome ? dome[0] * Math.max(0, 1 - (X / dome[1]) ** 2 - (Y / dome[2]) ** 2) : 0; at(X, Y, lift + d).toArray(pos, pos.length); }
  }
  const id = []; for (let i = 0; i < n; i++) { const a = i * 2; id.push(a, a + 2, a + 1, a + 2, a + 3, a + 1); }
  return weld(pos, id, 1e-7, true);
}
/** Limb: closed tube along a spline. r: number | profile | fn(u). flat: squash along `up` (0..1 number or profile). */
export function tube(pts, r, { seg = 10, sides = 8, up = [0, 0, 1], flat = 1, round = true, straight = false, twist = 0 } = {}) {
  pts = pts.map(v3); const c = straight ? null : new THREE.CatmullRomCurve3(pts, false, 'centripetal'), pos = [], rings = [];
  const P = (u) => { if (c) return c.getPoint(u); const x = u * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(x)); return pts[i].clone().lerp(pts[i + 1], x - i); };
  const T = (u) => (c ? c.getTangent(u) : P(Math.min(1, u + 0.01)).sub(P(Math.max(0, u - 0.01))).normalize());
  const us = []; for (let i = 0; i <= seg; i++) us.push([i / seg, 0, 1]);
  if (round) { us.unshift([0, -1, 0], [0, -0.75, 0.66]); us.push([1, 0.75, 0.66], [1, 1, 0]); } else { us.unshift([0, 0, 0]); us.push([1, 0, 0]); }
  const U = v3(up); let last = null;
  for (const [u, off, k] of us) {
    const t = T(u), p = P(u); let x = new V3().crossVectors(U, t); if (x.lengthSq() < 1e-4) x = last ? last.clone().addScaledVector(t, -last.dot(t)) : new V3(1, 0, 0).cross(t).lengthSq() > 1e-3 ? new V3(1, 0, 0).addScaledVector(t, -t.x) : new V3(0, 1, 0);
    x.normalize(); if (last && x.dot(last) < 0) x.negate(); last = x.clone(); const y = new V3().crossVectors(t, x), rr = sample(r, u), fl = sample(flat, u); p.addScaledVector(t, off * rr * Math.min(1, fl + 0.3));
    for (let j = 0; j <= sides; j++) { const a = (j / sides) * TAU + twist * u; p.clone().addScaledVector(x, Math.cos(a) * rr * k).addScaledVector(y, Math.sin(a) * rr * k * fl).toArray(pos, pos.length); }
    rings.push(u);
  }
  const g = weld(pos, gridIndex(rings.length - 1, sides)); g.at = P; return g;
}
/** Turned shape: profile [[r,y],...] bottom to top, smoothed to n rings when n > 0. warp(vec, angle) optional. */
export function lathe(prof, seg = 14, { n = 0, warp } = {}) {
  let p = prof.map((a) => new THREE.Vector2(a[0], a[1])); if (n) p = new THREE.SplineCurve(p).getPoints(n).map((q) => (q.x = Math.max(0, q.x), q));
  const pos = [], v = new V3();
  for (const q of p) for (let j = 0; j <= seg; j++) { const a = (j / seg) * TAU; v.set(Math.sin(a) * q.x, q.y, Math.cos(a) * q.x); warp?.(v, a); v.toArray(pos, pos.length); }
  return weld(pos, gridIndex(p.length - 1, seg));
}
/** Thin closed leaf/petal/feather: fn(u 0..1, v -1..1) -> Vector3 mid-surface, thickness fades to the rim. */
export function sheet(fn, thick = 0.01, nu = 8, nv = 4) {
  const pos = [], e = 0.02;
  for (const s of [1, -1]) for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) {
    const u = i / nu, v = (j / nv) * 2 - 1, p = fn(u, v).clone(), uu = Math.min(1 - e, Math.max(e, u)), vv = Math.min(1 - e, Math.max(-1 + e, v));
    const du = fn(uu + e, vv).clone().sub(fn(uu - e, vv)), dv = fn(uu, vv + e).clone().sub(fn(uu, vv - e)), n = dv.cross(du).normalize();
    p.addScaledVector(n, s * thick * (j === 0 || j === nv || i === 0 || i === nu ? 0 : 1)).toArray(pos, pos.length);
  }
  const off = (nu + 1) * (nv + 1), b = gridIndex(nu, nv, off); for (let i = 0; i < b.length; i += 3) { const t = b[i]; b[i] = b[i + 1]; b[i + 1] = t; }
  const g = weld(pos, gridIndex(nu, nv).concat(b), 1e-6); return g;
}
/** Extruded outline with a soft bevel, centred on z. */
export function slab(pts, depth, bevel = 0.004) {
  const s = pts.isShape ? pts : new THREE.Shape(pts.map((p) => new THREE.Vector2(p[0], p[1])));
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 1, curveSegments: 6 }); g.translate(0, 0, -depth / 2); return solid(g, 1e-5);
}
/** Colour function that follows the modelling grid: fn(row along the length, column across). cols = w / sides / nv. rows wraps sheets. */
export const cells = (cols, fn, rows = 1e9) => (x, y, z, src) => { const q = Math.floor(src / 2); return fn(Math.floor(q / cols) % rows, q % cols); };
/** Colour that slides through stops [[k, hex], ...] as k = f(x, y, z) grows. Paint it with smooth: true. */
export const fade = (f, stops) => { const S = stops.map(([k, c]) => [k, new THREE.Color(c)]), o = new THREE.Color(); return (x, y, z) => { const k = f(x, y, z); let i = 0; while (i < S.length - 2 && k > S[i + 1][0]) i++; const [a, A] = S[i], [b, B] = S[i + 1]; return o.copy(A).lerp(B, Math.min(1, Math.max(0, (k - a) / (b - a || 1)))); }; };
/** Matrix shorthand: position, euler, scale. */
export const at = (p = [0, 0, 0], r = [0, 0, 0], s = 1) => new THREE.Matrix4().compose(v3(p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), typeof s === 'number' ? new V3(s, s, s) : v3(s));
const FLIP = new THREE.Matrix4().makeScale(-1, 1, 1);
const other = (n) => n.replace(/L(\d*)$/, 'R$1');
/** Left-side parts (+x, bones ending in L) plus their mirror images. */
export const mirror = (parts) => parts.concat(parts.map((p) => ({ ...p, bone: p.bone && other(p.bone), chain: p.chain && p.chain.map(other), matrix: FLIP.clone().multiply(p.matrix || new THREE.Matrix4()) })));

/** Decal normals that all lean the same way, a little skyward: an eye is lit as one thing and never cut in half by a shadow edge. */
function facet(geo, frame, up = 0.55) {
  const o = frame(0, 0, 0), n = frame(0, 0, 0.01).sub(o).normalize(), u = frame(0, 0.002, 0).sub(o).normalize(); n.addScaledVector(u, up).normalize(); const N = geo.attributes.normal; for (let i = 0; i < N.count; i++) N.setXYZ(i, n.x, n.y, n.z); return geo;
}
/** Big anime eye laid on a frame. ix, iy aim the iris; highlights always sit upper-left. Layers are rings, so none can show through another.
 *  lash thickens the upper lid; low is the light pooled in the bottom of the iris; ring is the dark edge of it. */
export function eye(frame, bone, o) {
  const { rx, ry, dome = rx * 0.35, ink = 0x141019, white, iris, low, pupil = ink, ring, shine = 0xffffff, ix = 0, iy = 0, is = white ? 0.78 : 1, ps = 0.5, shape, rim = rx * 0.14, lash = 0.5, seg = 18, glint = 1, shade = white ? 0xc9d3e4 : 0 } = o;
  const D = [dome, rx * 1.02, ry * 1.02], out = []; let lift = rx * 0.02; const sh = shape || ((t) => [Math.cos(t), Math.sin(t)]), c0 = frame(0, 0, 0), up = frame(0, ry * 0.1, 0).sub(c0).normalize(), cy = iy * ry, cx = ix * rx;
  const height = (x, y, z) => ((x - c0.x) * up.x + (y - c0.y) * up.y + (z - c0.z) * up.z) / ry; // -1 at the bottom of the eye, 1 at the top
  const add = (a, b, color, e = {}, paint = {}) => { lift += rx * 0.03; out.push({ geo: facet(patch(frame, a, b, { lift, dome: D, seg, rings: 1, ...e }), frame), color, bone, ink: false, ...paint }); };
  const lid = (t) => { const [x, y] = sh(t), k = 1 + lash * Math.max(0, y); return [(x * rx + Math.sign(x) * Math.abs(x) * rim * k) / rx, (y * ry + y * rim * k) / ry]; };
  add(rx, ry, ink, { shape: lid, hole: 0.8, dome: [dome, rx * 1.18, ry * 1.18] });
  if (white) add(rx, ry, fade(height, [[-0.2, white], [0.55, white], [0.8, shade]]), { shape: sh, hole: 0.34, rings: 2 }, { smooth: true });
  const I = rx * is, J = ry * is, own = white ? undefined : sh, dark = new THREE.Color(ring ?? iris).multiplyScalar(ring ? 1 : 0.5);
  if (white) add(I, J, dark, { x: cx, y: cy, hole: 0.7 });
  add(white ? I * 0.88 : I, white ? J * 0.88 : J, low ? fade(height, [[cy / ry - is * 0.8, low], [cy / ry - is * 0.3, low], [cy / ry + is * 0.05, iris], [cy / ry + is * 0.85, dark.clone()]]) : iris, { x: cx, y: cy, shape: own, hole: ps ? ps * 0.78 : 0, rings: 2 }, { smooth: true });
  if (ps) add(I * ps * (o.slit || 1), J * ps, pupil, { x: cx, y: cy + J * 0.06 });
  if (glint) {
    add(rx * 0.3 * glint, ry * 0.26 * glint, shine, { x: cx - I * 0.34, y: cy + J * 0.4, roll: 0.5, seg: 12 });
    add(rx * 0.15 * glint, ry * 0.12 * glint, shine, { x: cx + I * 0.34, y: cy - J * 0.36, seg: 8 }); add(rx * 0.07 * glint, ry * 0.07 * glint, shine, { x: cx + I * 0.04, y: cy + J * 0.62, seg: 6 });
  }
  return out;
}
/** The line a shut eye makes (bone shutL / shutR: smiling as drawn, asleep when turned over) and a pained squint (bone winceL / winceR). side 1 = left (+x). */
export function lidLines(frame, side, rx, ry, { color = 0x141019, lift = rx * 0.32, w = rx * 0.24 } = {}) {
  const L = side > 0 ? 'L' : 'R', S = (pts, wd, seg) => facet(stroke(frame, pts.map(([x, y]) => [x * rx, y * ry]), wd, { lift, seg }), frame);
  return [{ geo: S([[-1, -0.28], [-0.55, 0.16], [0, 0.32], [0.55, 0.16], [1, -0.28]], [w * 0.3, w, w * 1.1, w, w * 0.3], 12), color, bone: 'shut' + L, ink: false },
    { geo: S([[-0.75 * side, 0.5], [0.42 * side, 0.02]], [w * 0.4, w, w], 3), color, bone: 'wince' + L, ink: false }, { geo: S([[-0.75 * side, -0.46], [0.42 * side, 0.02]], [w * 0.4, w, w], 3), color, bone: 'wince' + L, ink: false }];
}

const inks = new Map();
function skinInk(width, color) {
  const key = width + '_' + color; if (inks.has(key)) return inks.get(key);
  const base = outlineMaterial(width, color), m = base.clone();
  m.onBeforeCompile = (s, r) => { base.onBeforeCompile(s, r); s.vertexShader = s.vertexShader.replace('vec3 oN = normal;', 'vec3 oN = objectNormal;'); };
  m.customProgramCacheKey = () => 'ink-skin'; inks.set(key, m); return m;
}
const cache = new Map();

/** Places joints in model space and turns part lists into skinned meshes. */
export class Sculpt {
  constructor(rig, quality = 'med') { this.rig = rig; this.pos = { body: [0, 0, 0] }; this.key = rig.id + quality; this.n = 0; }
  /** Bone at an absolute model-space point. Only leaf bones may carry a rest rotation. */
  joint(name, parent, p, r = [0, 0, 0]) { p = v3(p).toArray(); const q = this.pos[parent]; this.pos[name] = p; this.rig.bone(name, parent, p[0] - q[0], p[1] - q[1], p[2] - q[2], ...r); return this; }
  /** L and R joints. The name ends in L (or L1, L2...). */
  pair(name, parent, p, r = [0, 0, 0]) { p = v3(p).toArray(); this.joint(name, parent, p, r); return this.joint(other(name), other(parent), [-p[0], p[1], p[2]], [r[0], -r[1], -r[2]]); }
  /** Chain of joints: name1, name2 ... */
  chain(name, parent, pts, both = false) { const out = []; pts.forEach((p, i) => { this[both ? 'pair' : 'joint'](name + (i + 1), i ? name + i : parent, p); out.push(name + (i + 1)); }); return out; }
  _skeleton() {
    if (!this.skel) {
      const { rig } = this; rig.root.updateMatrixWorld(true); this.names = Object.keys(rig.bones); this.skel = new THREE.Skeleton(this.names.map((n) => rig.bones[n]));
      const kill = rig.dispose; rig.dispose = () => { this.skel.dispose(); kill.call(rig); };
    }
    return this.skel;
  }
  _weights(part) {
    if (!part.chain) { const b = this.names.indexOf(part.bone || 'body'); if (b < 0) throw new Error(this.rig.id + ': no bone ' + part.bone); return () => [b, 0, 1, 0]; }
    const ids = part.chain.map((n) => this.names.indexOf(n)), J = part.chain.map((n) => v3(this.pos[n])), n = J.length, ab = new V3(), ap = new V3();
    return (p) => {
      let best = 1e9, s = 0;
      for (let i = 0; i < n - 1; i++) {
        ab.subVectors(J[i + 1], J[i]); const L = ab.lengthSq(); let u = ap.subVectors(p, J[i]).dot(ab) / L; u = Math.max(0, i === n - 2 ? Math.min(2, u) : Math.min(1, u));
        const d = ap.addScaledVector(ab, -u).lengthSq(); if (d < best) { best = d; s = i + u; }
      }
      const x = Math.min(n - 1, Math.max(0, s - 0.5)), i = Math.min(n - 2, Math.floor(x)), f = ease(x - i); return [ids[i], ids[i + 1], 1 - f, f];
    };
  }
  _gather(parts) {
    const mk = () => ({ p: [], n: [], c: [], si: [], sw: [], id: [] }), body = mk(), hull = mk(), v = new V3(), n = new V3(), col = new THREE.Color(), nm = new THREE.Matrix3();
    for (const part of parts) {
      const g = part.geo, M = part.matrix, P = g.attributes.position, N = g.attributes.normal, ix = g.index.array, swap = !!(M && M.determinant() < 0) !== !!part.flip, W = this._weights(part);
      if (M) nm.getNormalMatrix(M);
      const vs = []; for (let i = 0; i < P.count; i++) {
        v.fromBufferAttribute(P, i); n.fromBufferAttribute(N, i); const raw = v.clone(); if (M) { v.applyMatrix4(M); n.applyMatrix3(nm).normalize(); }
        vs.push({ p: v.toArray(), n: n.toArray(), w: W(v), raw });
      }
      const put = (o, a, nn, c) => { o.p.push(...a.p); o.n.push(...(nn || a.n)); if (c) o.c.push(c.r, c.g, c.b); o.si.push(a.w[0], a.w[1], 0, 0); o.sw.push(a.w[2], a.w[3], 0, 0); };
      const tris = (o, base) => { for (let i = 0; i < ix.length; i += 3) o.id.push(base + ix[i], base + ix[i + (swap ? 2 : 1)], base + ix[i + (swap ? 1 : 2)]); };
      const fn = typeof part.color === 'function', base = body.p.length / 3;
      if (part.smooth || (!fn && !part.flat)) { for (const a of vs) { col.set(fn ? part.color(a.raw.x, a.raw.y, a.raw.z) : part.color); put(body, a, part.flip ? a.n.map((q) => -q) : null, col); } tris(body, base); }
      else for (let i = 0; i < ix.length; i += 3) {
        const a = vs[ix[i]], b = vs[ix[i + (swap ? 2 : 1)]], c = vs[ix[i + (swap ? 1 : 2)]]; let nn = null;
        if (part.flat) nn = new V3().subVectors(v3(b.p), v3(a.p)).cross(new V3().subVectors(v3(c.p), v3(a.p))).normalize().toArray();
        col.set(fn ? part.color((a.raw.x + b.raw.x + c.raw.x) / 3, (a.raw.y + b.raw.y + c.raw.y) / 3, (a.raw.z + b.raw.z + c.raw.z) / 3, g.src ? g.src[i / 3] : i / 3) : part.color);
        for (const q of [a, b, c]) { body.id.push(body.p.length / 3); put(body, q, nn, col); }
      }
      if (part.ink !== false) { const h = hull.p.length / 3; for (const a of vs) put(hull, a); tris(hull, h); }
    }
    const geo = (o) => {
      if (!o.p.length) return null; const g = new THREE.BufferGeometry(), F = (a, s) => new THREE.BufferAttribute(new Float32Array(a), s);
      g.setAttribute('position', F(o.p, 3)); g.setAttribute('normal', F(o.n, 3)); if (o.c.length) g.setAttribute('color', F(o.c, 3));
      g.setAttribute('skinIndex', new THREE.BufferAttribute(new Uint16Array(o.si), 4)); g.setAttribute('skinWeight', F(o.sw, 4)); g.setIndex(o.id); return g;
    };
    return [geo(body), geo(hull)];
  }
  _add(geo, mat) {
    const { rig } = this, m = new THREE.SkinnedMesh(geo, mat), h = rig.height; m.boundingSphere = new THREE.Sphere(new V3(0, h / 2, 0), Math.max(h, rig.radius * 1.4) * 1.3);
    rig.root.add(m); m.bind(this._skeleton(), new THREE.Matrix4()); return m;
  }
  /** make: () => parts. part: { geo, color hex|fn(x,y,z), bone | chain:[...], matrix?, flat?, smooth?, ink? }. opts: { ink, inkColor, unlit, own, ...material } */
  skin(make, { ink = 2.2, inkColor = PAL.ink, unlit = false, own = false, fresh = false, ...opts } = {}) {
    this._skeleton(); const key = this.key + this.n++; let gs = !fresh && cache.get(key);
    if (!gs) { gs = this._gather(make()); if (!fresh) cache.set(key, gs); }
    const mat = unlit ? glow(0xffffff, { vertexColors: true, ...opts }) : toon(0xffffff, { vertexColors: true, ...opts });
    if (!unlit && !own) this.rig.mats.push(mat);
    const m = this._add(gs[0], mat); m.castShadow = !unlit && !opts.transparent;
    if (ink && gs[1]) { m.hull = this._add(gs[1], skinInk(ink, inkColor)); m.hull.userData.isOutline = true; }
    return m;
  }
}
/** N jagged bolts of K points in one dynamic mesh geometry. put(n, i, x, y, z, width) then done(). */
export function boltGeometry(N, K) {
  const g = new THREE.BufferGeometry(), pos = new Float32Array(N * K * 9), id = [], a = new THREE.BufferAttribute(pos, 3); a.setUsage(THREE.DynamicDrawUsage);
  for (let n = 0; n < N; n++) for (let i = 0; i < K - 1; i++) for (let q = 0; q < 3; q++) { const s = (n * K + i) * 3, e = s + 3, r = (q + 1) % 3; id.push(s + q, e + q, s + r, e + q, e + r, s + r); }
  g.setAttribute('position', a); g.setIndex(id);
  g.put = (n, i, x, y, z, w) => { const o = (n * K + i) * 9; pos[o] = x + w; pos[o + 1] = y; pos[o + 2] = z + w * 0.4; pos[o + 3] = x - w * 0.6; pos[o + 4] = y + w * 0.8; pos[o + 5] = z - w * 0.5; pos[o + 6] = x - w * 0.6; pos[o + 7] = y - w * 0.8; pos[o + 8] = z - w * 0.5; };
  g.done = () => { a.needsUpdate = true; }; return g;
}
let haloTex = null;
/** Soft additive glow that always faces the camera (one draw call). */
export function halo(rig, bone, color, size, opacity = 0.5) {
  if (!haloTex) {
    const n = 32, d = new Uint8Array(n * n * 4); for (let i = 0; i < n * n; i++) { const r = Math.hypot((i % n) - 15.5, Math.floor(i / n) - 15.5) / 15.5, a = Math.max(0, 1 - r) ** 2.6 * 255; d.set([a, a, a, 255], i * 4); }
    haloTex = new THREE.DataTexture(d, n, n, THREE.RGBAFormat); haloTex.minFilter = haloTex.magFilter = THREE.LinearFilter; haloTex.needsUpdate = true;
  }
  const m = new THREE.SpriteMaterial({ map: haloTex, color, opacity, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, toneMapped: false, fog: false }), sp = new THREE.Sprite(m); sp.scale.setScalar(size); rig.bones[bone].add(sp);
  // it fades towards the ground: cut off by it, a light had a straight lower edge
  const foot = { value: 0 }; m.onBeforeCompile = (s) => { s.uniforms.uFoot = foot; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vHigh; uniform float uFoot;').replace('gl_Position = projectionMatrix * mvPosition;', 'gl_Position = projectionMatrix * mvPosition; vHigh = dot(viewMatrix[1].xyz, mvPosition.xyz - viewMatrix[3].xyz) - uFoot;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vHigh;').replace('#include <alphatest_fragment>', '#include <alphatest_fragment>\ndiffuseColor.a *= smoothstep(.02, .5, vHigh);'); }; m.customProgramCacheKey = () => 'halo'; sp.onBeforeRender = () => { foot.value = rig.root.matrixWorld.elements[13]; };
  const kill = rig.dispose; rig.dispose = () => { m.dispose(); kill.call(rig); }; return sp;
}
/** Natural blinking for eye bones: squashes scale.y now and then, never below a thin line. */
export function blinker(rig, names, every = 3.4) {
  const seed = Math.random() * every;
  rig.tick((t) => {
    const x = (t + seed) % every, s = x < 0.16 ? 1 - Math.sin((x / 0.16) * Math.PI) : (x > 0.3 && x < 0.42 && (t / every | 0) % 3 === 0) ? 0.1 : 1;
    for (const n of names) { const b = rig.bones[n]; b.scale.y = Math.max(0.07, b.scale.y * s); }
  });
}
/** Makes an unlit material pulse along the model: brightness follows a travelling wave. Returns the uniforms. */
export function travel(mat, { axis = [0, 1, 0], freq = 3, speed = 1, low = 0.5, high = 1.6, abs = false } = {}) {
  const u = { uT: { value: 0 }, uAx: { value: v3(axis).clone().multiplyScalar(freq) }, uLo: { value: low }, uHi: { value: high }, uSp: { value: speed } };
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vTr; uniform vec3 uAx;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvTr = dot(' + (abs ? 'abs(position)' : 'position') + ', uAx);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vTr; uniform float uT; uniform float uLo; uniform float uHi; uniform float uSp;')
      .replace('#include <opaque_fragment>', 'float trv = fract(vTr - uT * uSp); outgoingLight *= mix(uLo, uHi, smoothstep(0.55, 0.95, trv) * (1.0 - smoothstep(0.96, 1.0, trv)));\n#include <opaque_fragment>');
  };
  mat.customProgramCacheKey = () => 'travel' + abs; return u;
}

/* ------------------------------------- standing, stepping, trailing, pulling faces ------------------------------------- */
const _q = new THREE.Quaternion(), _p = new V3(), _a = new V3(), _b = new V3();
/** Matrix and rotation of a bone in the creature's own space, whatever the world has done with its root. */
export const within = (rig, bone, m, q) => { m.identity(); q.identity(); for (let o = bone; o && o !== rig.root; o = o.parent) { o.updateMatrix(); m.premultiply(o.matrix); q.premultiply(o.quaternion); } return m; };
/** Picks the outermost points of a finished skin as probes for stand(): the vertices of the named bones that stick out furthest,
 *  below and to the sides, or all round for a body that ends up on its back (whole). */
export function touch(mesh, names, n = 20, whole = false) {
  const geo = mesh.geometry, tag = names.join() + n + whole, kept = touched.get(geo) || touched.set(geo, new Map()).get(geo); if (kept.has(tag)) return kept.get(tag); // worked out once per model
  const P = geo.attributes.position.array, I = geo.attributes.skinIndex.array, W = geo.attributes.skinWeight.array, D = [], out = [], by = new Map(names.map((q) => [mesh.skeleton.bones.findIndex((b) => b.name === q), [q, []]]));
  for (let i = 0; i < P.length / 3; i++) { const k = W[i * 4 + 1] > W[i * 4] ? 1 : 0; if (W[i * 4 + k] >= 0.6) by.get(I[i * 4 + k])?.[1].push(i); }
  for (let k = 0; k < n; k++) { const y = whole ? 1 - 2 * (k + 0.5) / n : 0.35 - 1.35 * (k + 0.5) / n, r = Math.sqrt(1 - y * y), a = k * 2.39996; D.push([Math.cos(a) * r, y, Math.sin(a) * r]); } for (let k = -6; k <= 6; k++) { const a = k * Math.PI / 12; D.push([Math.sin(a), -Math.cos(a), 0], [0, -Math.cos(a), Math.sin(a)]); }
  for (const [name, list] of by.values()) { const hit = new Set(); for (const [x, y, z] of D) { let far = -1e9, at = -1; for (const i of list) { const d = P[i * 3] * x + P[i * 3 + 1] * y + P[i * 3 + 2] * z; if (d > far) { far = d; at = i; } } if (at >= 0) hit.add(at); } for (const i of hit) out.push([name, P[i * 3], P[i * 3 + 1], P[i * 3 + 2]]); }
  kept.set(tag, out); return out;
}
const touched = new WeakMap();
/** Keeps a creature on the floor. probes: [bone, x, y, z] in model space, the points that may touch. None may sink, and the lowest rests on the
 *  ground unless a clip lifts off with rig.air += w. Put it before stepping() and skim(). With hang = true (creatures that stand on stepping()
 *  legs) it only ever pushes up, until a clip lies down with rig.lie += w. */
export function stand(s, probes, hang = false) {
  const { rig } = s, by = new Map(), m = new THREE.Matrix4(), q = new THREE.Quaternion(); for (const [n, x, y, z] of probes) (by.get(n) || by.set(n, []).get(n)).push(new V3(x, y, z).sub(v3(s.pos[n]))); rig.air = rig.lie = 0;
  rig.tick(() => { let low = 1e9; for (const [n, l] of by) { within(rig, rig.bones[n], m, q); for (const o of l) low = Math.min(low, _p.copy(o).applyMatrix4(m).y); } rig.body.position.y -= low < 0 ? low : low * (hang ? Math.min(1, rig.lie) : Math.max(0, 1 - rig.air)); rig.air = rig.lie = 0; });
}
/** Two-bone legs with a hoof. legs: [{ up, low, toe, bend: 1 knee forward | -1 back }], bone names of the left side only: the right is mirrored.
 *  Feet stay put in the creature's own space while the body moves above them. Clips shift them with rig.step(name, x, y, z, pitch),
 *  let them hang from the body with rig.loose += w, or give the legs back to plain rotations with rig.fold += w. */
export function stepping(s, legs) {
  const { rig } = s, all = legs.flatMap((l) => [l, { ...l, up: other(l.up), low: other(l.low), toe: other(l.toe) }]).map((l) => {
    const H = v3(s.pos[l.up]), K = v3(s.pos[l.low]), A = v3(s.pos[l.toe]), u = K.clone().sub(H), w = A.clone().sub(K); return { ...l, H, K, A, u: rig.bones[l.up], l: rig.bones[l.low], t: rig.bones[l.toe], L1: u.length(), L2: w.length(), f1: frameOf(u.normalize(), l.bend), f2: frameOf(w.normalize(), l.bend), dx: 0, dy: 0, dz: 0, rx: 0 };
  });
  const by = new Map(all.map((l) => [l.up, l])), m = new THREE.Matrix4(), q = new THREE.Quaternion(), iq = new THREE.Quaternion(), Q1 = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), H = new V3(), F = new V3(), n = new V3(), pole = new V3(), K = new V3(), B = new THREE.Matrix4(), hang = new V3(), whole = new THREE.Matrix4(); rig.loose = rig.fold = 0;
  rig.step = (name, x, y, z, pitch = 0) => { const l = by.get(name); l.dx += x; l.dy += y; l.dz += z; l.rx += pitch; };
  rig.tick(() => {
    const loose = Math.min(1, rig.loose), ik = 1 - Math.min(1, rig.fold); within(rig, rig.body, whole, q);
    for (const l of all) {
      if (ik > 0.001) {
        within(rig, l.u.parent, m, q); const k = Math.hypot(m.elements[4], m.elements[5], m.elements[6]) || 1, L1 = l.L1 * k, L2 = l.L2 * k; iq.copy(q).invert(); H.copy(l.u.position).applyMatrix4(m);
        F.copy(l.A); if (loose) F.lerp(hang.copy(F).applyMatrix4(whole), loose); F.x += l.dx; F.y += l.dy; F.z += l.dz; F.y = Math.max(F.y, l.A.y * k); n.subVectors(F, H); let d = n.length(); n.divideScalar(d || 1); d = Math.min(d, (L1 + L2) * 0.9995); d = Math.max(d, Math.abs(L1 - L2) + 1e-4); F.copy(H).addScaledVector(n, d);
        pole.set(0, 0, l.bend).applyQuaternion(q); pole.addScaledVector(n, -pole.dot(n)).normalize(); const a = (L1 * L1 - L2 * L2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, L1 * L1 - a * a)); K.copy(H).addScaledVector(n, a).addScaledVector(pole, h);
        turn(l.f1, _a.subVectors(K, H).normalize(), pole, Q1, B); turn(l.f2, _b.subVectors(F, K).normalize(), pole, Q2, B);
        l.u.quaternion.slerp(_q.multiplyQuaternions(iq, Q1), ik); l.l.quaternion.slerp(_q.copy(Q1).invert().multiply(Q2), ik); l.t.quaternion.slerp(_q.setFromAxisAngle(X, l.rx).premultiply(Q2.invert()), ik);
      }
      l.dx = l.dy = l.dz = l.rx = 0;
    }
    rig.loose = rig.fold = 0;
  });
}
const X = new V3(1, 0, 0), frameOf = (y, bend) => { const z = new V3(0, 0, bend); z.addScaledVector(y, -z.dot(y)).normalize(); return new THREE.Matrix4().makeBasis(new V3().crossVectors(y, z), y, z).transpose(); };
/** Rotation that carries a limb from its rest frame onto direction y, knee side towards pole. */
const turn = (rest, y, pole, out, B) => { _p.copy(pole).addScaledVector(y, -pole.dot(y)).normalize(); B.makeBasis(new V3().crossVectors(y, _p), y, _p).multiply(rest); return out.setFromRotationMatrix(B); };
/** One foot of a gait. k 0..1; on the ground for `duty` of it, sliding back exactly as fast as the body travels, then swung forward. Returns [z, y, u of the swing]. */
export const stride = (k, duty, len, lift) => { k -= Math.floor(k); if (k < duty) return [len * (0.5 - k / duty), 0, 0]; const u = (k - duty) / (1 - duty); return [len * (ease(u) - 0.5), lift * Math.sin(Math.PI * Math.min(1, u * 1.08)), u]; };
/** Tails, trains and ribbons lie along the ground instead of passing through it: every joint keeps its own direction until the floor turns it.
 *  names: bones root to tip; end: model-space tip; clear: height kept, one number or one per bone. */
export function skim(s, names, end, clear = 0.02) {
  const { rig } = s, B = names.map((n) => rig.bones[n]), T = names.map((n, i) => (i < names.length - 1 ? B[i + 1].position : v3(end).clone().sub(v3(s.pos[n])))), D = names.map(() => new V3()), m = new THREE.Matrix4(), q = new THREE.Quaternion(), o = new V3(), e = new V3(), c = (i) => (typeof clear === 'number' ? clear : clear[i]);
  rig.tick(() => {
    let low = false; for (let i = 0; i < B.length; i++) { within(rig, B[i], m, q); o.setFromMatrixPosition(m); e.copy(T[i]).applyMatrix4(m); if (e.y < c(i)) low = true; D[i].subVectors(e, o); } if (!low) return;
    for (let i = 0; i < B.length; i++) {
      within(rig, B[i], m, q); o.setFromMatrixPosition(m); e.copy(T[i]).applyMatrix4(m); _a.subVectors(e, o); const L = _a.length() || 1; _a.divideScalar(L); _b.copy(D[i]).divideScalar(L);
      const need = (c(i) - o.y) / L; if (_b.y < need) { const up = Math.min(0.97, need), flat = Math.hypot(_b.x, _b.z), r = Math.sqrt(1 - up * up); if (flat > 1e-3) _b.set(_b.x / flat * r, up, _b.z / flat * r); else _b.set(0, up, -r); }
      _q.setFromUnitVectors(_a, _b.normalize()); q.multiply(iq0.copy(B[i].quaternion).invert()); B[i].quaternion.premultiply(iq0.copy(q).invert().multiply(_q).multiply(q)); // turned in its parent's space
    }
  });
}
const iq0 = new THREE.Quaternion();
/** Blinking, drawn shut eyes and moods. Needs bones eyeL/R plus shutL/R and winceL/R from lidLines(); brows are optional.
 *  Clips narrow the eyes with lids(b, amount) as before and colour the closed ones with rig.joy += w or rig.ow += w. */
export function faces(rig, { every = 3.4, shut = 0.26 } = {}) {
  const seed = Math.random() * every, B = rig.bones; rig.joy = rig.ow = 0;
  rig.tick((t) => {
    const x = (t + seed) % every, s = x < 0.15 ? 1 - Math.sin((x / 0.15) * Math.PI) : (x > 0.28 && x < 0.38 && (t / every | 0) % 3 === 0) ? 0.1 : 1;
    for (const L of ['L', 'R']) { const e = B['eye' + L], a = B['shut' + L], c = B['wince' + L]; e.scale.y *= s; const off = e.scale.y < shut, w = off && rig.ow > 0.45; if (off) e.scale.setScalar(0.001); a.scale.setScalar(off && !w ? 1 : 0.001); c.scale.setScalar(w ? 1 : 0.001); if (rig.joy <= 0.45) a.rotation.z += Math.PI; }
    rig.joy = rig.ow = 0;
  });
}
/** Bones for a face made with eye() and lidLines(): eye, shut, wince and brow on both sides. at: frame origin of each eye. */
export function faceBones(s, parent, frameL, frameR, az, brow = null) {
  for (const [L, f, q] of [['L', frameL, 1], ['R', frameR, -1]]) { const r = [0, az * q, 0]; for (const n of ['eye', 'shut', 'wince']) s.joint(n + L, parent, f.origin, r); if (brow) s.joint('brow' + L, parent, f(brow[0] * q, brow[1], brow[2] || 0), r); }
}

/* --------------------------------------------------- sulkie ---------------------------------------------------- */
const C = { pup: 0xe9eef4, belly: 0xfff8ea, hood: 0x54459c, dapple: 0x8d7dd2, deep: 0x2b2156, lining: 0xd9668a, rope: 0xe6ac3e, gum: 0x4a0f2e, pink: 0xe88aa0, tooth: 0xfffaf0, nose: 0x1c1626, thread: 0xf0ddb0 };
// the pelt hangs as one piece from crown to hem: radius and height from the top down
const PELT_R = [0, 0.078, 0.138, 0.176, 0.194, 0.196, 0.184, 0.176, 0.186, 0.212, 0.246, 0.14, 0], PELT_Y = [0.474, 0.463, 0.432, 0.386, 0.33, 0.274, 0.222, 0.172, 0.122, 0.072, 0.03, 0.016, 0.016];

export function build({ quality = 'med' } = {}) {
  const rig = new Rig({ id: 'sulkie', height: 0.52, radius: 0.32, durs: { walk: 0.56, run: 0.42, attack: 0.8, energy: 1.15 } }), s = new Sculpt(rig, quality);
  s.joint('torso', 'body', [0, 0.05, 0]).joint('head', 'torso', [0, 0.19, 0.01]).joint('brim', 'head', [0, 0.41, 0.03]).joint('brim2', 'brim', [0, 0.43, 0.13]);
  s.pair('flipL', 'torso', [0.1, 0.15, 0.1]).pair('slvL1', 'torso', [0.15, 0.22, -0.01]).pair('slvL2', 'slvL1', [0.235, 0.11, 0.0]);
  s.joint('train1', 'torso', [0, 0.07, -0.18]).joint('train2', 'train1', [0, 0.035, -0.29]);

  const head = blob([0, 0.262, 0.055], [0.152, 0.132, 0.138], { w: 18, h: 11, f: (p, d) => { const c = Math.max(0, -d.y) * (1 - Math.abs(d.y)); p.x *= 1 + c * 0.35; p.z *= 1 + c * 0.12; } });
  const eyeL = facing(head, 0.5, 0.06), eyeR = facing(head, -0.5, 0.06), mouthAt = facing(head, 0, -0.34), noseAt = facing(head, 0, -0.1);
  faceBones(s, 'head', eyeL, eyeR, 0.5, [0.004, 0.084]);
  s.joint('mouth', 'head', mouthAt.origin).joint('grin', 'head', [0, 0.196, 0.19]).joint('jaw', 'grin', [0, 0.154, 0.19]).pair('padL', 'head', [0.055, 0.198, 0.166]);

  const body = s.skin(() => {
    const P = [], add = (geo, color, bone, o) => P.push({ geo, color, bone, ...o });
    // the pup itself
    add(blob([0, 0.125, 0.03], [0.142, 0.128, 0.142], { w: 16, h: 10, f: (p) => { p.y = Math.max(p.y, -0.122); } }), (x, y, z) => (z > 0.09 && Math.abs(x) < 0.105 ? C.belly : C.pup), 'torso');
    add(head, C.pup, 'head');
    P.push(...mirror([
      { geo: blob([0.055, 0.198, 0.166], [0.063, 0.043, 0.044], { w: 12, h: 8 }), color: C.belly, bone: 'padL', ink: false }, // whisker pads
      { geo: tube([[0.09, 0.155, 0.105], [0.135, 0.105, 0.16], [0.15, 0.05, 0.195]], [0.034, 0.047, 0.036], { seg: 5, sides: 8, flat: 0.42, up: [0.3, 0.6, 1] }), color: C.pup, bone: 'flipL' },
      { geo: patch(facing(head, 0.92, -0.3), 0.023, 0.015, { lift: 0.003, seg: 10 }), color: 0xf09ab4, bone: 'head', ink: false },
      { geo: tube([[0.068, 0.2, 0.2], [0.12, 0.197, 0.215], [0.158, 0.184, 0.205]], [0.0036, 0.003, 0.001], { seg: 4, sides: 3 }), color: C.deep, bone: 'padL', ink: false },
      { geo: tube([[0.066, 0.187, 0.2], [0.11, 0.174, 0.213], [0.142, 0.152, 0.203]], [0.0036, 0.003, 0.001], { seg: 4, sides: 3 }), color: C.deep, bone: 'padL', ink: false },
    ]));
    add(patch(noseAt, 0.026, 0.019, { lift: 0.012, seg: 14, rings: 2, dome: [0.008, 0.027, 0.02], shape: (t) => [Math.cos(t) * (1 + 0.25 * Math.sin(t)), Math.sin(t)] }), C.nose, 'head', { ink: false });
    add(patch(noseAt, 0.008, 0.005, { x: -0.008, y: 0.007, lift: 0.022, seg: 8 }), 0xffffff, 'head', { ink: false });
    for (const [sd, f, L] of [[1, eyeL, 'L'], [-1, eyeR, 'R']]) {
      P.push(...eye(f, 'eye' + L, { rx: 0.048, ry: 0.057, iris: 0x2a2458, low: 0x49cfd6, pupil: 0x0d0a1c, ps: 0.6, rim: 0.0055, dome: 0.012, glint: 1.15 }), ...lidLines(f, sd, 0.05, 0.052, { color: C.nose, w: 0.011 }));
      P.push({ geo: stroke(f, [[-0.026, 0.078], [-0.004, 0.09], [0.022, 0.084]].map(([x, y]) => [x * sd, y]), [0.004, 0.015, 0.005], { lift: 0.011, seg: 6 }), color: C.deep, bone: 'brow' + L, ink: false }); // worried brow
    }
    add(blob([0, 0.155, 0.13], [0.08, 0.038, 0.054], { w: 12, h: 6 }), C.belly, 'head', { ink: false }); // chin
    // small sulking mouth
    add(stroke(mouthAt, [[-0.03, -0.022], [-0.015, -0.008], [0, -0.014], [0.015, -0.008], [0.03, -0.022]], [0.003, 0.006, 0.006, 0.003], { lift: 0.03, seg: 10 }), C.nose, 'mouth', { ink: false });
    // and the other mouth: a neat crescent, shrink-wrapped to muzzle and chin, full of a crab-eater seal's three-pointed teeth
    const WD = 0.093, SOLID = [[0, 0.262, 0.055, 0.158, 0.134, 0.139], [0.055, 0.213, 0.166, 0.064, 0.038, 0.045], [-0.055, 0.213, 0.166, 0.064, 0.038, 0.045], [0, 0.155, 0.13, 0.084, 0.04, 0.057]], M = { chain: ['grin', 'jaw'], ink: false };
    const on = (x, y, l = 0) => { let z = 0.06; for (const [cx, cy, cz, rx, ry, rz] of SOLID) { const k = 1 - ((x - cx) / rx) ** 2 - ((y - cy) / ry) ** 2; if (k > 0) z = Math.max(z, cz + rz * Math.sqrt(k)); } return new V3(x, y, z + 0.004 + l); };
    const up = (x) => 0.183 + 0.034 * (x / WD) ** 2, low = (x) => 0.217 - 0.094 * Math.pow(Math.max(0, 1 - (x / WD) ** 2), 0.7), flat = (g) => { const N = g.attributes.normal; for (let i = 0; i < N.count; i++) N.setXYZ(i, 0, 0.45, 0.893); return g; };
    const strip = (y0, y1, l, k = 1, n = 16) => { const pos = [], id = []; for (let i = 0; i <= n; i++) { const x = WD * k * Math.sin((i / n - 0.5) * Math.PI); for (const j of [0, 1, 2]) on(x, y0(x) + (y1(x) - y0(x)) * j / 2, l).toArray(pos, pos.length); } for (let i = 0; i < n; i++) for (const j of [0, 1]) { const a = i * 3 + j; id.push(a, a + 3, a + 1, a + 3, a + 4, a + 1); } return flat(weld(pos, id, 1e-7, true)); };
    P.push({ geo: strip((x) => up(x) - 0.002, (x) => up(x) + 0.0035, 0.0018, 1.03), color: C.nose, ...M }, { geo: strip((x) => low(x) - 0.0045, (x) => low(x) + 0.002, 0.0018, 1.03), color: C.nose, ...M }, { geo: strip(low, up, 0.002), color: C.gum, ...M }); // lip lines, then the dark inside
    P.push({ geo: flat(patch((a, b, l) => on(a, 0.14 + b, l), 0.036, 0.018, { lift: 0.0035, seg: 12, shape: (t) => [Math.cos(t), Math.max(-0.62, Math.sin(t))] }), 0), color: C.pink, ...M }); // tongue
    const teeth = (list, l, color) => { const pos = [], id = []; for (const [x, y, w, h] of list) { const a = pos.length / 3; for (const [u, v] of [[-1.02, 0], [-0.7, 0.62], [-0.48, 0.5], [0, 1], [0.48, 0.5], [0.7, 0.62], [1.02, 0]]) on(x + u * w, y + v * h, l).toArray(pos, pos.length); for (let i = 1; i < 6; i++) id.push(...(h < 0 ? [a, a + i, a + i + 1] : [a, a + i + 1, a + i])); } P.push({ geo: flat(weld(pos, id, 1e-7, true)), color, ...M }); };
    const row = (n, span, h, lower) => Array.from({ length: n }, (_, i) => { const x = span * ((i + 0.5) / n * 2 - 1), gap = up(x) - low(x), H = Math.min(gap * 0.5, h * (1 - 0.45 * (x / WD) ** 2)); return lower ? [x, low(x) + 0.001, span / n, H] : [x, up(x) - 0.001, span / n, -H]; });
    teeth(row(10, 0.076, 0.022).map(([x, y, w, h]) => [x, y - 0.004, w, h]), 0.0034, 0xb99aa4); teeth(row(11, 0.086, 0.021), 0.0062, C.tooth); teeth(row(10, 0.078, 0.018, true), 0.0055, C.tooth); // the dim row is a second one behind, because of course there is

    // the borrowed pelt, hung on him in one piece: dark down the spine, dappled either side, mended by somebody in a hurry
    const pelt = blob([0, 0.24, -0.035], [0.2, 0.23, 0.2], { w: 22, h: 12, f: (p, d) => { const k = Math.acos(Math.min(1, Math.max(-1, d.y))) / Math.PI, a = Math.atan2(d.x, d.z), low = Math.max(0, k - 0.62) / 0.38, front = Math.max(0, Math.cos(a)), fold = low * Math.cos(a * 7); const R = sample(PELT_R, k) * (1 + 0.11 * fold); p.set(Math.sin(a) * R * (1 - 0.1 * front * low), sample(PELT_Y, k) - 0.24 - 0.012 * fold * (k < 0.86 ? 1 : 0), Math.cos(a) * R * (1 - (0.4 + 0.12 * low) * front)); if (p.z < 0) p.z *= 1.05; } });
    P.push({ geo: pelt, color: cells(22, (r) => (r > 8 ? C.dapple : C.hood)), chain: ['torso', 'head'] });
    const rim = []; for (let i = 0; i < 20; i++) { const a = -Math.PI / 2 + (i / 18) * TAU; rim.push([Math.cos(a) * (0.164 + 0.012 * Math.max(0, -Math.sin(a))), 0.268 + Math.sin(a) * 0.138, 0.088 - 0.03 * Math.abs(Math.cos(a)) + 0.03 * Math.sin(a)]); }
    add(tube(rim, 0.0215, { seg: 22, sides: 6, up: [0, 0, 1], round: false }), C.lining, 'head');
    // hollow-eyed elder snout flopping over the brow
    P.push({ geo: tube([[0, 0.395, -0.05], [0, 0.44, 0.05], [0, 0.428, 0.14], [0, 0.385, 0.205]], [0.1, 0.09, 0.062, 0.048], { seg: 9, sides: 10, up: [0, 1, 0], flat: 0.72 }), color: C.hood, chain: ['brim', 'brim2'] });
    P.push({ geo: blob([0, 0.392, 0.246], [0.026, 0.018, 0.016], { w: 10, h: 6 }), color: C.nose, bone: 'brim2' });
    P.push(...mirror([
      { geo: blob([0.024, 0.366, 0.222], [0.032, 0.024, 0.03], { w: 9, h: 6 }), color: C.dapple, bone: 'brim2' },
      { geo: tube([[0.04, 0.368, 0.225], [0.1, 0.374, 0.23], [0.152, 0.352, 0.21]], [0.005, 0.004, 0.0015], { seg: 5, sides: 4 }), color: 0xd9d0f4, bone: 'brim2', ink: false },
      { geo: tube([[0.038, 0.36, 0.23], [0.085, 0.354, 0.24], [0.13, 0.33, 0.226]], [0.005, 0.004, 0.0015], { seg: 5, sides: 4 }), color: 0xd9d0f4, bone: 'brim2', ink: false },
      { geo: tube([[0.14, 0.235, -0.02], [0.215, 0.15, 0.0], [0.262, 0.07, 0.03], [0.3, 0.03, 0.085]], [0.045, 0.05, 0.062, 0.05], { seg: 9, sides: 8, up: [0.5, 0.4, 1], flat: 0.34 }), color: cells(8, (r) => (r > 8 ? C.dapple : C.hood)), chain: ['slvL1', 'slvL2'] },
      ...[[0.262, 0.095, 0.272, 0.135], [0.296, 0.09, 0.312, 0.135], [0.326, 0.07, 0.35, 0.108]].map(([x, z, X, Z]) => ({ geo: tube([[x, 0.046, z], [X, 0.021, Z]], [0.013, 0.005], { seg: 1, sides: 5 }), color: C.deep, bone: 'slvL2' })),
      { geo: tube([[0.012, 0.04, -0.29], [0.07, 0.036, -0.35], [0.13, 0.036, -0.385]], [0.03, 0.046, 0.03], { seg: 5, sides: 7, up: [0, 1, 0], flat: 0.32 }), color: C.dapple, bone: 'train2' },
      ...[[2.35, 0.62, 0.034, 0.028, 0.4], [2.2, 0.12, 0.032, 0.038, 0.2], [1.62, 0.4, 0.022, 0.026, 0], [2.5, -0.3, 0.028, 0.034, 0], [1.75, -0.12, 0.02, 0.026, 0]].map(([az, el, a, b, r]) => ({ geo: patch(facing(pelt, az, el), a, b, { roll: r, seg: 10, lift: 0.0035 }), color: C.dapple, chain: ['torso', 'head'], ink: false })),
    ]));
    P.push({ geo: tube([[0, 0.1, -0.14], [0, 0.052, -0.22], [0, 0.036, -0.31]], [0.1, 0.075, 0.04], { seg: 5, sides: 8, up: [0, 1, 0], flat: 0.45 }), color: C.hood, chain: ['train1', 'train2'] });
    const back = (y) => { let lo = 0.12, hi = 0.86; for (let i = 0; i < 18; i++) { const k = (lo + hi) / 2; if (sample(PELT_Y, k) > y) lo = k; else hi = k; } return lo; }, spine = (x, y, l) => { const k = back(y), R = sample(PELT_R, k); return new V3(x, y, -0.035 - Math.sqrt(Math.max(0, R * R - x * x)) * 1.05 - l); }, seam = { chain: ['torso', 'head'], ink: false };
    P.push({ geo: stroke((a, b, l) => spine(-a, b, l), [[0, 0.462], [0, 0.4], [0, 0.33], [0, 0.26], [0, 0.19], [0, 0.12], [0, 0.066]], [0.03, 0.085, 0.066, 0.098, 0.07, 0.104, 0.06], { lift: 0.0095, seg: 18 }), color: C.deep, ...seam });
    for (let i = 0; i < 8; i++) { const y = 0.405 - i * 0.046, t = i % 2 ? 1 : -1; P.push({ geo: stroke((a, b, l) => spine(-a, b, l), [[-0.026, y - 0.009 * t], [0, y], [0.026, y + 0.009 * t]], [0.006, 0.01, 0.006], { lift: 0.0135, seg: 3 }), color: C.thread, ...seam }); }
    // rope and driftwood toggle at the throat
    add(tube([[-0.13, 0.178, 0.09], [-0.06, 0.137, 0.185], [0, 0.128, 0.198], [0.06, 0.137, 0.185], [0.13, 0.178, 0.09]], 0.009, { seg: 8, sides: 5 }), C.rope, 'torso');
    add(tube([[-0.024, 0.118, 0.208], [0.024, 0.128, 0.208]], [0.011, 0.014, 0.011], { seg: 2, sides: 6 }), C.belly, 'torso');
    return P;
  }, { ink: 2.2 });

  // the elder's empty eyes: black, until something looks back out of them
  const sockets = s.skin(() => mirror([{ geo: blob([0.069, 0.452, 0.075], [0.028, 0.016, 0.036], { w: 10, h: 6, rot: [0.3, 0.45, -0.8] }), color: 0xffffff, bone: 'brim' }]), { ink: 0, unlit: true });
  const dark = new THREE.Color(0x120d1e), lit = new THREE.Color(0xb58cff); let haunt = 0;

  rig.anchor('mouth', 'head', 0, 0.01, 0.2); rig.anchor('chest', 'torso', 0, 0.09, 0.19); rig.anchor('head', 'head', 0, 0.3, 0); rig.anchor('feet', 'body');

  const show = (b, w) => { const g = b.grin.scale; g.set(Math.max(0.001, g.x * ramp01(w, 0, 0.7)), Math.max(0.001, g.y * (0.12 + 0.88 * ramp01(w, 0.25, 1))), Math.max(0.001, ramp01(w, 0, 0.2))); b.mouth.scale.setScalar(w > 0.08 ? 0.001 : 1); for (const L of ['padL', 'padR']) { b[L].position.y += 0.015 * w; b[L].scale.y -= 0.12 * w; } };
  let grin = 0;
  const lids = (b, amt) => { b.eyeL.scale.y -= amt; b.eyeR.scale.y -= amt; };
  const brows = (b, tilt, y = 0) => { b.browL.rotation.z += tilt; b.browR.rotation.z -= tilt; b.browL.position.y += y; b.browR.position.y += y; }; // + is cross, - is sorry
  const each = (fn) => { fn(1, 'L'); fn(-1, 'R'); };
  const sway = (b, t, w, a = 1) => {
    b.brim2.rotation.x += w * a * 0.12 * wave(t, 0.42, -1.2); b.brim2.rotation.z += w * a * 0.05 * wave(t, 0.42, 0.4);
    for (const [sd, L] of [[1, 'L'], [-1, 'R']]) { b['slv' + L + '1'].rotation.z += w * a * sd * 0.05 * wave(t, 0.42, -0.6); b['slv' + L + '2'].rotation.z += w * a * sd * 0.09 * wave(t, 0.42, -1.4); }
    b.train2.rotation.y += w * a * 0.12 * wave(t, 0.42);
  };
  rig.clip('idle', (b, t, k, w) => { // breathes, sighs, looks up to see whether anybody has noticed
    const s1 = wave(t, 1 / 2.4), peek = Math.max(0, Math.sin(t * 0.47 - 0.6)) ** 6, sniff = Math.max(0, Math.sin(t * 0.47 - 1.4)) ** 14 * Math.sin(t * 22); b.torso.scale.y += w * 0.028 * s1; b.torso.scale.x -= w * 0.013 * s1; b.torso.scale.z -= w * 0.013 * s1;
    b.head.position.y += w * (0.006 * wave(t, 1 / 2.4, -0.5) + 0.004 * sniff); b.head.rotation.z += w * (0.05 * wave(t, 1 / 4.8) + 0.13 * peek); b.head.rotation.x += w * (0.05 + 0.03 * wave(t, 1 / 2.4, -0.9) - 0.2 * peek); b.brim.rotation.x -= w * 0.12 * peek; brows(b, w * (-0.12 - 0.22 * peek), w * 0.005 * peek); b.padL.scale.y += w * 0.05 * sniff; b.padR.scale.y += w * 0.05 * sniff;
    b.flipL.rotation.z += w * 0.12 * Math.max(0, wave(t, 1 / 2.4)); b.flipR.rotation.z -= w * 0.12 * Math.max(0, wave(t, 1 / 2.4)); sway(b, t, w);
  });
  // galumphs like the seal he is: gather, throw the chest forward, flop, and lie still while the ground goes by
  const flop = (amp, len) => (b, t, k, w) => {
    const up = k < 0.52 ? Math.sin((k / 0.52) * Math.PI) : 0, z = k < 0.52 ? -0.5 + ramp01(k, 0, 0.52) : 0.5 - (k - 0.52) / 0.48, land = bump(k, 0.48, 0.58, 0.86), gather = bump(k, 0.74, 0.96, 1.0001) + bump(k, -0.04, 0, 0.12), p = k * TAU;
    rig.air += w * up; b.body.position.z += w * len * z; b.body.position.y += w * up * 0.06 * amp; b.torso.rotation.x += w * amp * (-0.24 * bump(k, 0, 0.16, 0.36) + 0.2 * bump(k, 0.3, 0.5, 0.72)); b.torso.scale.y += w * amp * (0.1 * up - 0.15 * land - 0.06 * gather); b.torso.scale.x += w * amp * 0.07 * land; b.torso.scale.z += w * amp * (0.09 * land - 0.03 * up); b.head.rotation.x += w * amp * (0.12 * bump(k, 0, 0.16, 0.36) - 0.2 * bump(k, 0.36, 0.56, 0.86));
    each((sd, L) => { b['flip' + L].rotation.x += w * amp * (-1.0 * bump(k, 0.02, 0.24, 0.5) + 0.3 * land); b['flip' + L].rotation.z += w * sd * 0.35 * up; b['slv' + L + '1'].rotation.z += w * sd * amp * (0.42 * bump(k, 0.06, 0.34, 0.66)); b['slv' + L + '2'].rotation.z += w * sd * amp * 0.5 * bump(k, 0.16, 0.44, 0.78); b['slv' + L + '1'].rotation.x += w * 0.25 * amp * Math.sin(p - 0.5); });
    b.brim.rotation.x += w * amp * (-0.12 * up + 0.14 * land); b.brim2.rotation.x += w * amp * 0.36 * Math.sin(p - 2.4); b.train1.rotation.x += w * amp * 0.22 * Math.sin(p - 1.4); b.train2.rotation.x += w * amp * 0.3 * Math.sin(p - 2.2); lids(b, w * 0.2 * land); brows(b, w * 0.1 * up);
  };
  rig.clip('walk', flop(0.85, 0.25)); rig.clip('run', flop(1.3, 0.36));
  rig.clip('attack', (b, t, k, w) => { // looks harmless, looks harmless, BITE
    const wind = bump(k, 0, 0.28, 0.42), hit = bump(k, 0.35, 0.47, 0.88), snap = bump(k, 0.36, 0.44, 0.52) + 0.7 * bump(k, 0.54, 0.6, 0.67), after = settle(k, 0.6, 3.2, 8), air = bump(k, 0.31, 0.42, 0.56);
    rig.air += w * air; b.body.position.z += w * (-0.1 * wind + 0.34 * hit); b.body.position.y += w * 0.1 * air; b.torso.scale.y += w * (-0.22 * wind + 0.15 * hit + 0.1 * after); b.torso.scale.x += w * (0.11 * wind - 0.05 * hit); b.torso.scale.z += w * (0.11 * wind + 0.06 * hit);
    b.torso.rotation.x += w * (-0.24 * wind + 0.3 * hit); b.head.rotation.x += w * (0.27 * wind - 0.32 * hit + 0.2 * after); b.head.rotation.z += w * 0.16 * Math.sin(t * 38) * bump(k, 0.52, 0.62, 0.78); b.head.scale.addScalar(w * 0.15 * hit); lids(b, w * 0.34 * wind); brows(b, w * 0.55 * Math.max(wind, hit), -w * 0.012 * Math.max(wind, hit));
    grin = Math.max(grin, w * ramp01(k, 0.12, 0.3) * (1 - ramp01(k, 0.84, 0.98))); b.jaw.position.y -= w * 0.04 * snap; b.jaw.position.z += w * 0.02 * snap; b.grin.scale.x += w * 0.08 * hit;
    b.brim.rotation.x -= w * (0.5 * hit); b.brim2.rotation.x -= w * (0.35 * hit - 0.5 * after); each((sd, L) => { b['slv' + L + '1'].rotation.z += w * sd * (1.0 * hit - 0.25 * wind); b['slv' + L + '2'].rotation.z += w * sd * (0.8 * hit + 0.5 * after); b['flip' + L].rotation.x -= w * 0.9 * hit; }); b.train1.rotation.x += w * 0.3 * hit;
  });
  rig.clip('energy', (b, t, k, w) => { // folds into the pelt; the elder's eyes open and do the rest
    const tuck = bump(k, 0, 0.32, 0.54), rise = bump(k, 0.4, 0.56, 0.95), r = settle(k, 0.6), sh = Math.sin(t * 46) * 0.008 * bump(k, 0.12, 0.4, 0.6);
    b.torso.scale.y += w * (-0.26 * tuck + 0.18 * rise); b.torso.scale.x += w * (0.1 * tuck - 0.04 * rise); b.head.position.y += w * (-0.06 * tuck + 0.02 * rise); b.head.rotation.x += w * (0.42 * tuck - 0.3 * rise); b.body.position.x += w * sh; rig.air += w * rise; b.body.position.y += w * 0.05 * rise;
    b.brim.rotation.x += w * (0.55 * tuck - 0.75 * rise); b.brim.scale.addScalar(w * 0.24 * rise); b.brim2.rotation.x += w * (0.2 * tuck - 0.45 * rise + 0.3 * r); brows(b, w * -0.3 * rise);
    each((sd, L) => { b['slv' + L + '1'].rotation.z += w * sd * (-0.3 * tuck + 1.75 * rise); b['slv' + L + '2'].rotation.z += w * sd * (-0.2 * tuck + 0.7 * rise + 0.4 * r); b['flip' + L].rotation.z += w * sd * 0.6 * rise; });
    lids(b, w * tuck); haunt = Math.max(haunt, w * Math.max(0.6 * tuck, rise)); b.train1.rotation.x += w * 0.6 * rise;
  });
  rig.clip('hurt', (b, t, k, w) => {
    const h = bump(k, 0, 0.18, 1), r = settle(k, 0.1, 3.5, 5); b.body.position.z -= w * 0.12 * h; b.torso.rotation.x -= w * (0.3 * h + 0.12 * r); b.head.rotation.x += w * 0.28 * h; b.head.rotation.z += w * 0.25 * r; b.torso.scale.y -= w * 0.16 * h; lids(b, w * 1.1 * bump(k, 0, 0.1, 0.72)); rig.ow += w * h * 1.4; brows(b, w * -0.5 * h, w * 0.006 * h); b.brim.rotation.x += w * 0.3 * h; b.brim2.rotation.x -= w * 0.8 * r;
    each((sd, L) => { b['slv' + L + '1'].rotation.z += w * sd * 0.8 * h; b['slv' + L + '2'].rotation.z += w * sd * (0.4 * h + 0.4 * r); b['flip' + L].rotation.x -= w * 0.5 * h; });
  });
  rig.clip('faint', (b, t, k, w) => { // the pup wilts; the empty hood falls over it like a tent
    const sag = ramp01(k, 0, 0.35), down = ramp01(k, 0.3, 0.72), b2 = settle(k, 0.7, 3, 8); b.torso.rotation.z += w * (-0.12 * bump(k, 0, 0.2, 0.45)); b.torso.scale.y -= w * (0.12 * sag + 0.42 * down - 0.08 * b2); b.torso.scale.x += w * 0.2 * down; b.torso.scale.z += w * 0.16 * down;
    b.head.position.y -= w * 0.065 * down; b.head.position.z += w * 0.05 * down; b.head.rotation.x += w * (0.2 * sag + 0.32 * down); b.head.rotation.z += w * 0.24 * down; b.brim.rotation.x += w * 0.34 * down; b.brim2.rotation.x += w * (0.55 * down + 0.3 * b2); lids(b, w * sag); brows(b, w * -0.4 * sag); each((sd, L) => { b['slv' + L + '1'].rotation.z += w * sd * 0.35 * down; b['slv' + L + '2'].rotation.z += w * sd * 0.2 * down; b['flip' + L].rotation.z += w * sd * 0.5 * down; });
  });
  rig.clip('happy', (b, t, k, w) => { // hops, flaps, forgets to hide the teeth
    const env = ramp01(k, 0, 0.12) * (1 - ramp01(k, 0.88, 1)), hop = Math.abs(Math.sin(k * Math.PI * 3)), sq = Math.max(0, 1 - hop * 3.2); rig.air += w * env * hop; b.body.position.y += w * env * 0.1 * hop; b.torso.scale.y += w * env * (0.1 * hop - 0.12 * sq); b.torso.scale.x += w * env * (0.07 * sq - 0.04 * hop); b.torso.scale.z += w * env * 0.05 * sq; b.body.rotation.y += w * 0.3 * env * Math.sin(k * Math.PI * 3); b.head.rotation.z += w * env * 0.16 * Math.sin(k * Math.PI * 6); b.head.rotation.x -= w * env * 0.12;
    grin = Math.max(grin, w * ramp01(k, 0.12, 0.24) * (1 - ramp01(k, 0.86, 0.97))); b.jaw.position.y -= w * env * 0.012 * hop; lids(b, w * 0.95 * bump(k, 0.36, 0.42, 0.66)); rig.joy += w * env; brows(b, w * env * -0.25, w * env * 0.008);
    each((sd, L) => { b['flip' + L].rotation.x -= w * env * (0.8 + 0.5 * Math.sin(t * 24)); b['flip' + L].rotation.z += w * sd * env * 0.25; b['slv' + L + '1'].rotation.z += w * sd * env * 0.8 * hop; b['slv' + L + '2'].rotation.z += w * sd * env * 0.7 * Math.sin(k * Math.PI * 6 - 0.8); }); b.brim2.rotation.x -= w * env * 0.4 * Math.sin(k * Math.PI * 6 - 0.6); b.brim.rotation.x -= w * env * 0.12;
  });
  rig.clip('appear', (b, t, k, w) => { // an empty pelt inflates, then the pup pops its face out
    const g = ramp01(k, 0, 0.45), o = settle(k, 0.42, 2.6, 6), q = 1 - g, air = bump(k, 0.25, 0.45, 0.62); rig.air += w * air; b.body.scale.addScalar(-w * 0.7 * q); b.torso.scale.y += w * (-0.5 * q + 0.24 * o); b.torso.scale.x += w * (0.25 * q - 0.12 * o); b.body.position.y += w * 0.12 * air; b.head.rotation.x += w * (0.6 * (1 - ramp01(k, 0.4, 0.62)) - 0.15 * o); b.brim.rotation.x += w * (0.5 * (1 - ramp01(k, 0.42, 0.6)) - 0.3 * o); lids(b, w * (1 - ramp01(k, 0.55, 0.66))); brows(b, w * -0.3 * bump(k, 0.6, 0.72, 1), w * 0.008 * bump(k, 0.6, 0.72, 1)); each((sd, L) => { b['slv' + L + '1'].rotation.z += w * sd * 0.7 * air; b['slv' + L + '2'].rotation.z += w * sd * 0.5 * o; });
  });
  rig.clip('sleep', (b, t, k, w) => {
    const br = wave(t, 1 / 3); b.torso.scale.y += w * (-0.24 + 0.035 * br); b.torso.scale.x += w * (0.09 - 0.012 * br); b.torso.scale.z += w * 0.07; b.head.position.y -= w * 0.025; b.head.rotation.x += w * (0.24 + 0.03 * br); b.head.rotation.z += w * 0.2; b.brim.rotation.x += w * 0.2; b.brim2.rotation.x += w * (0.3 + 0.08 * wave(t, 1 / 3, -1)); lids(b, w); brows(b, w * -0.15); b.slvL1.rotation.z += w * 0.2; b.slvR1.rotation.z -= w * 0.2;
  });
  stand(s, touch(body, ['torso', 'head', 'padL', 'padR'], 14)); skim(s, ['train1', 'train2'], [0, 0.036, -0.38], [0.036, 0.03]);
  for (const [sd, L] of [[1, 'L'], [-1, 'R']]) { skim(s, ['slv' + L + '1', 'slv' + L + '2'], [0.3 * sd, 0.03, 0.09], [0.06, 0.028]); skim(s, ['flip' + L], [0.152 * sd, 0.03, 0.2], 0.03); }
  faces(rig, { every: 3.8 });
  rig.tick((t, dt, r) => {
    show(r.bones, Math.min(1, grin)); grin = 0;
    sockets.material.color.copy(dark).lerp(lit, Math.min(1, Math.max(haunt, r.telling === 'dark' ? 0.7 + 0.3 * wave(t, 0.8) : 0))); haunt = 0;
  });
  return rig;
}
