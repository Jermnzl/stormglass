// Drumlin: a stocky ram-kid whose chest is a rope-laced drumskin.
// Also home of the modelling kit (Kit + shape helpers) that gorrumble, tollkin, knellhulk, stokit, hearthgar and gullrag import.
import * as THREE from 'three';
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
import { toon, glow, outlineMaterial, PAL, xf } from '../core/toon.js';
import { Rig, wave, ease, bump, ramp01 } from './rig.js';
import { Stuffs } from './stuff.js';
export { THREE, Rig, wave, ease, bump, ramp01, xf, PAL };

const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, k) => a + (b - a) * k;
/** Soft round falloff used to push vertices about. */
export const puff = (d2, s) => Math.exp(-d2 / (s * s));
/** Painted gradient from stops (u0, hex0, u1, hex1, ...). Use inside Kit.put's `soft`. */
export function fade(...stops) {
  const u = [], c = [], out = new THREE.Color(); for (let i = 0; i < stops.length; i += 2) { u.push(stops[i]); c.push(new THREE.Color(stops[i + 1])); }
  return (x) => { if (x <= u[0]) return out.copy(c[0]); for (let i = 1; i < u.length; i++) if (x <= u[i]) return out.copy(c[i - 1]).lerp(c[i], (x - u[i - 1]) / (u[i] - u[i - 1])); return out.copy(c.at(-1)); };
}
/** One foot's place in its stride at phase p: [z in strides (+.5 front, -.5 back), height 0..1, toe pitch]. On the ground it travels back at one steady speed, so it never skates. */
export function tread(p, duty) {
  p -= Math.floor(p); if (p < duty) return [0.5 - p / duty, 0, 0]; const u = (p - duty) / (1 - duty), m = -(1 - duty) / duty * 0.8, u2 = u * u, u3 = u2 * u;
  return [-0.5 * (2 * u3 - 3 * u2 + 1) + m * (u3 - 2 * u2 + u) + 0.5 * (3 * u2 - 2 * u3) + m * (u3 - u2), Math.sin(Math.PI * u ** 0.85), Math.sin(u * 6.2832) * (u < 0.5 ? 1 : 0.45)];
}

// ---------- shapes ----------
/** Surface through closed rings of points; capA/capB are optional end points. Seamless, smooth normals, carries `along` 0..1. */
export function rings(rs, capA, capB) {
  const n = rs[0].length, pos = [], al = [], idx = [];
  rs.forEach((r, j) => r.forEach((p) => { pos.push(p.x, p.y, p.z); al.push(j / (rs.length - 1)); }));
  for (let j = 0; j < rs.length - 1; j++) for (let i = 0; i < n; i++) {
    const a = j * n + i, b = j * n + (i + 1) % n, c = a + n, d = b + n;
    idx.push(a, b, c, b, d, c);
  }
  const cap = (p, j, flip) => {
    const c = pos.length / 3; pos.push(p.x, p.y, p.z); al.push(j ? 1 : 0);
    for (let i = 0; i < n; i++) { const a = j * n + i, b = j * n + (i + 1) % n; flip ? idx.push(c, b, a) : idx.push(c, a, b); }
  };
  if (capA) cap(capA, 0, true);
  if (capB) cap(capB, rs.length - 1, false);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('along', new THREE.Float32BufferAttribute(al, 1));
  g.setIndex(idx); g.computeVertexNormals(); return g;
}
/** Turned shape around y from [[radius, y], ...] bottom to top. push(v, angle, j) may bend each vertex. */
export function lathe(pts, seg = 14, push) {
  const P = pts.map((p) => [...p]); let a = null, b = null;
  if (P[0][0] < 1e-4) a = V(0, P.shift()[1], 0);
  if (P.at(-1)[0] < 1e-4) b = V(0, P.pop()[1], 0);
  const rs = P.map(([r, y], j) => Array.from({ length: seg }, (_, i) => {
    const t = (i / seg) * Math.PI * 2, v = V(Math.sin(t) * r, y, Math.cos(t) * r); push?.(v, t, j); return v;
  }));
  if (a) push?.(a, 0, -1); if (b) push?.(b, 0, P.length);
  return rings(rs, a, b);
}
/** Ellipsoid whose vertices can be pushed into character shapes. */
export function ball(rx, ry = rx, rz = rx, ws = 12, hs = 8, push) {
  const pts = []; for (let j = 0; j <= hs; j++) { const p = (j / hs) * Math.PI; pts.push([j % hs ? Math.sin(p) : 0, -Math.cos(p)]); }
  return lathe(pts, ws, (v) => { v.set(v.x * rx, v.y * ry, v.z * rz); push?.(v); });
}
/** Same, but with the poles at nose and nape, so meridians run front to back (stripes, snouts). */
export function noseBall(rx, ry, rz, ws = 16, hs = 9, push) { const g = ball(1, 1, 1, ws, hs, (v) => { v.set(v.x * rx, -v.z * ry, v.y * rz); push?.(v); }); return g; }
/** Cauliflower mass: the outer skin of several overlapping ellipsoids [x,y,z,rx,ry,rz] seen from a shared centre, as one cheap mesh. */
export function cluster(c, lobes, ws = 18, hs = 12) {
  return ball(1, 1, 1, ws, hs, (v) => {
    v.normalize(); let best = 0.05;
    for (const [x, y, z, a, b = a, d = a] of lobes) {
      const ox = (c[0] - x) / a, oy = (c[1] - y) / b, oz = (c[2] - z) / d, dx = v.x / a, dy = v.y / b, dz = v.z / d, A = dx * dx + dy * dy + dz * dz, B = ox * dx + oy * dy + oz * dz, D = B * B - A * (ox * ox + oy * oy + oz * oz - 1);
      if (D > 0) best = Math.max(best, (-B + Math.sqrt(D)) / A);
    }
    v.multiplyScalar(best); v.x += c[0]; v.y += c[1]; v.z += c[2];
  });
}
const at1 = (r, u) => { if (typeof r === 'function') return r(u); if (!Array.isArray(r)) return r; const s = u * (r.length - 1), i = Math.min(r.length - 2, s | 0); return lerp(r[i], r[i + 1], s - i); };
/** Tapering tube along a smooth curve. radii: number | array | fn(u). sx/sy flatten the section; up steers its roll. */
export function tube(pts, radii, { seg = 8, sides = 7, up, sx = 1, sy = 1, section, twist = 0, closed = false, cap = 0.5 } = {}) {
  const curve = new THREE.CatmullRomCurve3(pts.map((p) => V(...p)), closed, 'centripetal');
  const rs = [], N = V(), B = V(), Tp = V(); let first = null, last = null;
  for (let j = 0; j <= seg; j++) {
    const u = j / seg, p = curve.getPointAt(u), T = curve.getTangentAt(u);
    if (j === 0) { const h = up ? V(...up) : Math.abs(T.y) < 0.9 ? V(0, 1, 0) : V(0, 0, 1); N.copy(h).addScaledVector(T, -h.dot(T)).normalize(); }
    else if (up) { const h = V(...up); if (Math.abs(h.dot(T)) < 0.98) N.copy(h).addScaledVector(T, -h.dot(T)).normalize(); }
    else { N.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(Tp, T)); N.addScaledVector(T, -N.dot(T)).normalize(); }
    Tp.copy(T); B.crossVectors(T, N);
    const r = Math.max(at1(radii, u), 1e-4), kx = at1(sx, u), ky = at1(sy, u);
    rs.push(Array.from({ length: sides }, (_, i) => {
      const a = (i / sides) * Math.PI * 2 + twist * u, m = r * (section ? section(a, u) : 1);
      return p.clone().addScaledVector(N, Math.cos(a) * m * ky).addScaledVector(B, Math.sin(a) * m * kx);
    }));
    if (j === 0) first = p.clone().addScaledVector(T, -r * cap);
    if (j === seg) last = p.clone().addScaledVector(T, r * cap);
  }
  if (!closed) return rings(rs, first, last); const g = rings(rs), n = g.attributes.normal, e = seg * sides, a = V(), b = V(); // a hoop meets itself without a crease
  if (!twist) for (let i = 0; i < sides; i++) { a.fromBufferAttribute(n, i).add(b.fromBufferAttribute(n, e + i)).normalize(); n.setXYZ(i, a.x, a.y, a.z); n.setXYZ(e + i, a.x, a.y, a.z); } return g;
}
/** Pointed lock of wool, fur or cloth: starts inside the body, swells, then curls to a tip. dir, curl are vectors. */
export function tuft(p, dir, len, r, curl = [0, -0.4, 0], { seg = 4, sides = 5, flat = 0.8, blunt = false } = {}) {
  const d = V(...dir).normalize(), c = V(...curl), P = V(...p), q = (u) => P.clone().addScaledVector(d, len * u).addScaledVector(c, len * u * u).toArray();
  if (blunt) return tube([q(-0.12), q(0.3), q(0.68), q(1)], (u) => r * (u < 0.4 ? 0.8 + 0.5 * u : Math.sqrt(Math.max(1e-4, 1 - ((u - 0.4) / 0.6) ** 2.4))), { seg, sides, sy: flat, cap: 0.3 }); // a fat woolly lobe
  return tube([q(-0.15), q(0.3), q(0.68), q(1)], (u) => r * (u < 0.45 ? 0.72 + 0.28 * Math.sin((u / 0.45) * 1.5708) : Math.max(0.001, Math.cos(((u - 0.45) / 0.55) * 1.57)) ** 0.8), { seg, sides, sy: flat });
}
/** Flat plate from an outline [[x,y],...], extruded along z with a bevel. bend(v) can curve it. */
export function slab(outline, depth, bevel = 0.1, { crease = 35, bend, steps = 1 } = {}) {
  const s = new THREE.Shape(outline.map(([x, y]) => new THREE.Vector2(x, y)));
  const g = new THREE.ExtrudeGeometry(s, { depth, steps, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 1, curveSegments: 4 });
  g.translate(0, 0, -depth / 2); g.deleteAttribute('uv');
  if (bend) { const p = g.attributes.position, v = V(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); bend(v); p.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals(); }
  return toCreasedNormals(g, (crease * Math.PI) / 180);
}
export const block = (w, h, d, b = 0.01, bend) => slab([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], d - 2 * b, b, { bend });
/** Re-light a shape with hard edges. */
export const crisp = (g, deg = 35) => toCreasedNormals(g, (deg * Math.PI) / 180);
/** Thin double-sided cloth from fn(u,v)->[x,y,z]; carries along=u, across=v for skinning. */
export function sheet(fn, nu, nv, thick = 0.004) {
  const w = nu + 1, h = nv + 1, P = [], pos = [], al = [], ac = [], idx = [];
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P.push(V(...fn(i / nu, j / nv)));
  const g0 = new THREE.BufferGeometry().setFromPoints(P), ix = [];
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * w + i; ix.push(a, a + 1, a + w, a + 1, a + w + 1, a + w); }
  g0.setIndex(ix); g0.computeVertexNormals(); const N = g0.attributes.normal;
  const push = (i, s) => { const p = P[i]; pos.push(p.x + N.getX(i) * s, p.y + N.getY(i) * s, p.z + N.getZ(i) * s); al.push((i % w) / nu); ac.push(((i / w) | 0) / nv); return pos.length / 3 - 1; };
  for (let i = 0; i < P.length; i++) push(i, thick / 2);
  for (let i = 0; i < P.length; i++) push(i, -thick / 2);
  const m = P.length; for (let i = 0; i < ix.length; i += 3) idx.push(ix[i], ix[i + 1], ix[i + 2], ix[i] + m, ix[i + 2] + m, ix[i + 1] + m);
  const rim = []; for (let i = 0; i < nu; i++) rim.push(i); for (let j = 0; j < nv; j++) rim.push(j * w + nu); for (let i = nu; i > 0; i--) rim.push(nv * w + i); for (let j = nv; j > 0; j--) rim.push(j * w);
  rim.forEach((a, k) => { const b = rim[(k + 1) % rim.length], q = [push(a, thick / 2), push(b, thick / 2), push(a, -thick / 2), push(b, -thick / 2)]; idx.push(q[0], q[2], q[1], q[1], q[2], q[3]); });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('along', new THREE.Float32BufferAttribute(al, 1)); g.setAttribute('across', new THREE.Float32BufferAttribute(ac, 1));
  g.setIndex(idx); g.computeVertexNormals(); return g;
}

// ---------- flat art projected on to curved surfaces (eyes, mouths, markings) ----------
/** Filled blob; shape(angle) scales the radius, clip(v) may move points (eyelid lines). */
export function disc2(rx, ry = rx, { seg = 14, cx = 0, cy = 0, rot = 0, shape, clip, rows = 2 } = {}) {
  const verts = [[cx, cy, 0]], tris = [], c = Math.cos(rot), s = Math.sin(rot);
  for (let j = 1; j <= rows; j++) for (let i = 0; i < seg; i++) {
    const a = (i / seg) * Math.PI * 2, m = (j / rows) * (shape ? shape(a) : 1), x = Math.cos(a) * rx * m, y = Math.sin(a) * ry * m;
    verts.push([cx + x * c - y * s, cy + x * s + y * c, j / rows]);
  }
  for (let i = 0; i < seg; i++) { const k = (i + 1) % seg; tris.push([0, 1 + i, 1 + k]); for (let j = 0; j < rows - 1; j++) { const a = 1 + j * seg; tris.push([a + i, a + seg + i, a + seg + k], [a + i, a + seg + k, a + k]); } }
  if (clip) verts.forEach(clip);
  return { verts, tris };
}
/** Band between two outlines; inner and outer are radius factors or fn(angle). */
export function ring2(rx, ry, inner, outer, seg = 18) {
  const verts = [], tris = [];
  for (let i = 0; i < seg; i++) { const a = (i / seg) * Math.PI * 2, k = ((i + 1) % seg) * 2; for (const f of [inner, outer]) { const m = typeof f === 'function' ? f(a) : f; verts.push([Math.cos(a) * rx * m, Math.sin(a) * ry * m, 1]); } tris.push([i * 2, i * 2 + 1, k + 1], [i * 2, k + 1, k]); }
  return { verts, tris };
}
/** Shape between a lower and an upper curve, fn(u) -> y with u = 0..1 across x0..x1 (mouths, eyelids). mid adds a row between them (triangles come in fours per column: lower pair, upper pair). */
export function lens2(x0, x1, low, high, seg = 8, mid = null) {
  const verts = [], tris = [], m = mid ? 3 : 2; for (let i = 0; i <= seg; i++) { const u = i / seg, x = lerp(x0, x1, u), a = low(u), b = Math.max(a, high(u)); verts.push([x, a, 0.8]); if (mid) verts.push([x, clamp(mid(u), a, b), 0.8]); verts.push([x, b, 0.8]); if (i) for (let j = 0; j < m - 1; j++) { const k = i * m + j; tris.push([k - m, k, k + 1], [k - m, k + 1, k - m + 1]); } }
  return { verts, tris };
}
/** Brush stroke through 2D points; w = width number | array | fn(u). */
export function strip2(pts, w, seg = 8, straight = false) {
  const c = new THREE.CatmullRomCurve3(pts.map(([x, y]) => V(x, y, 0)), false, straight ? 'catmullrom' : 'centripetal', straight ? 0 : 0.5), verts = [], tris = [];
  for (let i = 0; i <= seg; i++) {
    const u = i / seg, p = c.getPoint(u), t = c.getTangent(u), r = at1(w, u) / 2;
    verts.push([p.x - t.y * r, p.y + t.x * r, 0.5], [p.x + t.y * r, p.y - t.x * r, 0.5]);
    if (i) { const a = i * 2; tris.push([a - 2, a - 1, a], [a - 1, a + 1, a]); }
  }
  return { verts, tris };
}
/** Facing frame at origin o looking out along yaw/pitch (radians). */
export function frame(yaw = 0, pitch = 0, o = [0, 0, 0]) { return new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(-pitch, yaw, 0, 'YXZ')).setPosition(...o); }
function surfaceOf(target, M) {
  const inv = M.clone().invert(), nm = new THREE.Matrix3().getNormalMatrix(inv), tris = [];
  for (const src of [].concat(target)) {
    const g = src.index ? src.toNonIndexed() : src, p = g.attributes.position, n = g.attributes.normal;
    for (let i = 0; i < p.count; i += 3) tris.push([0, 1, 2].map((k) => ({ p: V().fromBufferAttribute(p, i + k).applyMatrix4(inv), n: V().fromBufferAttribute(n, i + k).applyMatrix3(nm) })));
  }
  const hit = (x, y) => {
    let best = null;
    for (const [a, b, c] of tris) {
      const d = (b.p.y - c.p.y) * (a.p.x - c.p.x) + (c.p.x - b.p.x) * (a.p.y - c.p.y); if (Math.abs(d) < 1e-12) continue;
      const u = ((b.p.y - c.p.y) * (x - c.p.x) + (c.p.x - b.p.x) * (y - c.p.y)) / d, v = ((c.p.y - a.p.y) * (x - c.p.x) + (a.p.x - c.p.x) * (y - c.p.y)) / d, w = 1 - u - v;
      if (u < -1e-5 || v < -1e-5 || w < -1e-5) continue;
      const z = u * a.p.z + v * b.p.z + w * c.p.z; if (!best || z > best.z) best = { z, n: V().addScaledVector(a.n, u).addScaledVector(b.n, v).addScaledVector(c.n, w).normalize() };
    }
    return best;
  };
  return (x, y) => { for (let k = 1; k > 0.1; k -= 0.06) { const h = hit(x * k, y * k); if (h) return h; } return { z: 0, n: V(0, 0, 1) }; };
}
/** Lay flat art on target geometry seen from frame M. side=-1 mirrors x. */
export function decal(target, M, art, { lift = 0.003, bulge = 0, side = 1, surf } = {}) {
  const S = surf || surfaceOf(target, M), pos = [], nor = [], idx = [], nm = new THREE.Matrix3().getNormalMatrix(M), v = V();
  for (const [x0, y, r] of art.verts) { const x = x0 * side, h = S(x, y); v.set(x, y, h.z + lift + bulge * (1 - r * r)).applyMatrix4(M); pos.push(v.x, v.y, v.z); v.copy(h.n).applyMatrix3(nm).normalize(); nor.push(v.x, v.y, v.z); }
  for (const [a, b, c] of art.tris) { const A = art.verts[a], B = art.verts[b], C = art.verts[c], cr = ((B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0])) * side; cr >= 0 ? idx.push(a, b, c) : idx.push(a, c, b); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx);
  g.setAttribute('along', new THREE.Float32BufferAttribute(art.verts.map((q) => q[3] ?? 0), 1)); g.setAttribute('across', new THREE.Float32BufferAttribute(art.verts.map((q) => q[4] ?? q[2]), 1)); return g; // height and distance from the middle, for soft colour
}

// ---------- kit: collects parts, skins them all to the rig's bones, draws lit + ink + unlit layers in one call each ----------
const inks = new Map();
function skinInk(width) { // toon.js ink, but pushing along the skinned normal
  if (!inks.has(width)) {
    const base = outlineMaterial(width), m = new THREE.MeshBasicMaterial({ color: PAL.ink, side: THREE.BackSide });
    m.onBeforeCompile = (s) => { base.onBeforeCompile(s); s.vertexShader = s.vertexShader.replace('vec3 oN = normal;', 'vec3 oN = objectNormal;'); };
    m.customProgramCacheKey = () => 'ink-skin'; inks.set(width, m);
  }
  return inks.get(width);
}
const I4 = () => new THREE.Matrix4();
export class Kit {
  constructor(rig, quality) { this.rig = rig; this.fine = quality === 'high'; /* say what things are made of (put's `of`); the big ones do so on med as well */ this.q = quality === 'low' ? 0.72 : 1; this.parts = []; this.lits = []; this.M = { body: I4() }; this.up = {}; this.mats = {}; this.eyeSets = []; this.mouths = []; this.legs = []; this.points = null; this.rest = 0; this.shoutAt = { attack: [0.3, 0.74], energy: [0.3, 0.86] }; }
  /** Segment count scaled by quality. */
  n(x) { return Math.max(4, Math.round(x * this.q)); }
  /** Bone placed in ROOT space (metres from the feet), so modelling never needs relative sums. */
  joint(name, parent, x, y, z, rx = 0, ry = 0, rz = 0) { return this.boneAt(name, parent, xf(x, y, z, rx, ry, rz)); }
  boneAt(name, parent, M) {
    this.M[name] = M.clone(); this.up[name] = parent; const p = V(), q = new THREE.Quaternion(), s = V(); this.M[parent].clone().invert().multiply(M).decompose(p, q, s);
    const e = new THREE.Euler().setFromQuaternion(q); return this.rig.bone(name, parent, p.x, p.y, p.z, e.x, e.y, e.z);
  }
  /** Add a part. Geometry is in root space unless local (then bone space) or at (matrix) is given.
   *  color: hex | fn(x,y,z,along,triangle) judged per triangle (sheets alternate front, back). soft: fn(x,y,z,along,across,base) -> colour judged per point, for painted gradients (see fade); base is the colour given above, free to be tinted.
   *  of: what it is made of, 'hide' or ['hide', { scale }] (js/creatures/stuff.js); only when kit.fine. All of it stays one mesh and one draw call.
   *  chain: bones blended by `along`. skin: fn(x,y,z,along,across)->[[bone,weight]]. layer: 'lit' | 'flat' | any name = its own unlit material in kit.mats[name]. */
  put(bone, geo, color, { at, local, chain, skin, soft, of, layer = 'lit', ink = layer === 'lit' } = {}) { this.parts.push({ bone, geo, color, at, local, chain, skin, soft, of: this.fine && layer === 'lit' ? of : null, layer, ink }); return geo; }
  /** Big anime eyes + expressions on a head surface. Mirrored to both sides unless sides is given.
   *  iris0/iris/iris2 paint the iris from its shaded top to its lit foot. lid: fixed sloping lid [height, slope]. fierce: { color, y, slope } a lid that comes down when it fights. gaze: how far the eyes wander. stare: 'L' or 'R', an eye that cannot wince.
   *  brow: { y, w, slope, color } a painted brow, or { bare: true } for just the bones (browL, browR), to hang solid ones on. */
  eyes({ bone = 'head', at = this.M[bone], target, yaw = 0.45, pitch = 0, x = 0, y = 0, rx = 0.03, ry = 0.04, bulge = 0, lift = 0.003, tilt = 0,
    lash = PAL.ink, white = 0xffffff, shade, iris = 0xe0a020, iris2, iris0, pupil = 0x141a22, pw = 0.42, ph = 0.5, iw = 0.84, ih = 0.92, look = -0.05, lid, fierce, gaze = 0.1, flick = 0.1, line = PAL.ink, brow, sides = [1, -1], hi = 1, key = '', shape, layer = 'flat', open = true, stare = '' }) {
    const set = { names: [], brow: !!brow, fierce: !!fierce, open, stare, gaze: gaze * rx, seed: this.eyeSets.length * 0.37 }; this.eyeSets.push(set); const mix = (a, b, k) => new THREE.Color(a).lerp(new THREE.Color(b), k).getHex(), n = (q) => this.n(q);
    shade ??= mix(white, 0x5a7296, 0.42); iris0 ??= mix(iris, pupil ?? 0x141a22, 0.62); iris2 ??= mix(iris, 0xffffff, 0.35);
    const whites = fade(0, white, 0.6, white, 0.8, shade), glass = fade(0, mix(iris2, 0xffffff, 0.15), 0.3, iris2, 0.55, iris, 1, iris0), rim = new THREE.Color(iris0);
    for (const s of sides) {
      const S = key + (s > 0 ? 'L' : 'R'), F = frame(yaw * s, pitch), surf = surfaceOf(target, F), c = surf(x * s, y);
      const E = at.clone().multiply(F).multiply(I4().makeTranslation(x * s, y, c.z)), top = E.clone().multiply(I4().makeTranslation(0, ry * 1.1, 0));
      for (const k of ['eye', 'shut', 'joy', 'pain']) this.boneAt(k + S, bone, E); this.boneAt('iris' + S, 'eye' + S, E); set.names.push(S);
      if (brow) this.boneAt('brow' + S, bone, E); if (fierce) this.boneAt('lid' + S, bone, top);
      const lay = (b, art, col, h, soft, box = [0, ry], o) => { // eye-space art -> tilted, offset on to the head; each point remembers its height and its distance from the middle for soft colour
        art.verts.forEach((v) => { const a = v[0], d = v[1]; v[3] = clamp(((d - box[0]) / box[1] + 1) / 2); v[4] = v[2]; v[0] = x + a * Math.cos(tilt) - d * Math.sin(tilt); v[1] = y + a * Math.sin(tilt) + d * Math.cos(tilt); });
        this.put(b + S, decal(target, F, art, { lift: lift + h * rx * 0.05, bulge, side: s, surf }), col, { at, layer, soft: soft && ((px, py, pz, u, r) => soft(u, r)), ...o });
      };
      const cut = (v, e) => { const m = (lid[0] + e + lid[1] * (v[0] / rx)) * ry; if (v[1] > m) v[1] = m; }, clip = lid && ((v) => cut(v, 0)), d = (w, h, o = {}) => disc2(rx * w, ry * h, { seg: n(o.seg || 20), clip: o.noclip ? null : clip, shape: o.shape || shape, ...o });
      if (open) {
        const m = (a) => (shape ? shape(a) : 1), wing = (a) => flick * Math.max(0, 1 - Math.abs(a - 0.5) / 0.42);
        if (lash !== null) { const r = ring2(rx, ry, (a) => 0.94 * m(a), (a) => m(a) * (1.07 + 0.15 * Math.max(0, Math.sin(a)) ** 1.4 + wing(a)), n(20)); if (lid) r.verts.forEach((v, i) => cut(v, i % 2 ? 0.24 : -0.02)); lay('eye', r, lash, 0.6); }
        lay('eye', d(1, 1), white, 1, whites); const cx = look * rx * 2, cy = -ry * 0.03;
        lay('iris', d(iw, ih, { cx, cy, seg: 18 }), iris, 2, (u, r) => { const q = glass(u); return r > 0.9 ? q.lerp(rim, 0.25 + 0.5 * u) : q; }, [cy, ry * ih]);
        if (pupil !== null) lay('iris', d(pw, ph, { cx, cy: ry * 0.03, seg: 14, rows: 1 }), pupil, 3.4);
        if (hi) { // same screen side on both eyes, so the pair looks lit by one light
          lay('iris', d(0.3, 0.27, { cx: rx * (0.25 * s + look), cy: ry * 0.36, seg: 10, rows: 1, shape: () => 1 }), 0xffffff, 5);
          lay('iris', d(0.14, 0.12, { cx: rx * (-0.28 * s + look), cy: -ry * 0.42, seg: 8, rows: 1, shape: () => 1 }), 0xffffff, 5);
        }
        if (fierce) { // a lid in the colour of the face, inked along its edge; it hangs from the top of the eye
          const { color, slope = 0.34, y: fy = 0.36 } = fierce, low = (u) => { const q = lerp(-1.2, 1.2, u); return Math.max(-Math.sqrt(Math.max(0, 1 - (q / 1.2) ** 2)) * 1.1, Math.min(fy + slope * q, 1.12)) * ry; }, high = (u) => (Math.sqrt(Math.max(0, 1 - (lerp(-1.2, 1.2, u) / 1.22) ** 2)) * 1.3) * ry;
          lay('lid', lens2(-1.2 * rx, 1.2 * rx, low, high, 9), color, 7.5, null, undefined, { layer: 'lit', ink: false }); lay('lid', lens2(-1.16 * rx, 1.16 * rx, (u) => low(u) - ry * 0.02, (u) => low(u) + ry * 0.17, 8), lash ?? line, 8.5);
        }
      }
      const w = Math.min(rx, ry), arc = (k) => [[-rx * 0.95, -k * ry * 0.18], [0, k * ry * 0.34], [rx * 0.95, -k * ry * 0.18]];
      lay('shut', strip2(arc(-1), [w * 0.12, w * 0.3, w * 0.3, w * 0.12], n(7)), line, 3);
      lay('joy', strip2(arc(1.6), [w * 0.18, w * 0.4, w * 0.4, w * 0.18], n(8)), line, 3);
      lay('pain', strip2([[rx * 0.85, ry * 0.5], [-rx * 0.55, 0], [rx * 0.85, -ry * 0.5]], w * 0.3, 6, true), line, 3);
      if (brow && !brow.bare) lay('brow', strip2([[-rx * 1.0, brow.y * ry - (brow.slope || 0) * rx], [0, (brow.y + 0.08) * ry], [rx * 1.05, brow.y * ry + (brow.slope || 0) * rx]], [brow.w * rx * 0.6, brow.w * rx, brow.w * rx * 0.35], 5), brow.color, 8);
    }
    return set;
  }
  /** A mouth with moods: a calm line, a laughing smile, a shout for attacks and a wince. w, h: half width and drop of the open mouth; line, rim (open mouth's edge), inside, tongue: colours; fang: tooth length (0 = none). */
  mouth({ bone = 'head', at = this.M[bone], target, look = frame(0, -0.1), x = 0, y = 0, w = 0.03, h = 0.026, calm, thick = 0.13, line = PAL.ink, rim = line, inside = 0x5b1a2a, tongue = 0xf0807a, fang = 0, tooth = 0xfff6e4, layer = 'flat', lift = 0.003 }) {
    const surf = surfaceOf(target, look), c = surf(x, y), E = at.clone().multiply(look).multiply(I4().makeTranslation(x, y, c.z)); for (const k of ['mCalm', 'mJoy', 'mShout', 'mOw']) this.boneAt(k, bone, E); this.mouths.push({ h });
    const lay = (b, art, col, q = 0) => { art.verts.forEach((v) => { v[0] += x; v[1] += y; }); this.put(b, decal(target, look, art, { lift: lift * (1 + q * 0.6), surf }), col, { at, layer }); }, t = w * thick, arch = (u) => Math.sin(u * Math.PI), bow = (u, p = 0.55) => Math.max(0, 1 - Math.abs(u * 2 - 1) ** (1 / p)) ** p;
    lay('mCalm', strip2(calm || [[-w * 0.8, h * 0.16], [-w * 0.4, -h * 0.2], [0, h * 0.12], [w * 0.4, -h * 0.2], [w * 0.8, h * 0.16]], [t * 0.7, t * 1.3, t * 1.3, t * 0.7], 8), line);
    const hole = (b, W, top, low, tg) => { const f = tg ? 1 : 0, lo = (u) => low(u) - t * (0.4 + arch(u)), hi = (u) => top(u) + t * (0.4 + arch(u)); lay(b, lens2(-W - t, W + t, lo, hi, f ? 8 : 6, f && ((u) => (lo(u) + hi(u)) / 2)), rim); lay(b, lens2(-W, W, low, top, f ? 8 : 6, f && ((u) => (u > 0.15 && u < 0.85 ? lerp(low(0.5), top(0.5), tg) - (1 - arch(u)) * h * 0.55 : low(u)))), tg ? (px, py, pz, al, i) => (i % 4 < 2 ? tongue : inside) : inside, 1.4); };
    const top = (u) => h * 0.2 * (u * 2 - 1) ** 2; hole('mJoy', w, top, (u) => top(u) - h * bow(u), 0.42);
    const roof = (u) => h * 0.5 * arch(u) ** 0.7; hole('mShout', w * 0.95, roof, (u) => roof(u) - h * 1.75 * bow(u, 0.42), 0.36); if (fang) for (const s of [1, -1]) lay('mShout', { verts: [[s * w * 0.72, roof(0.86) - t * 0.3, 1], [s * w * 0.36, roof(0.68) - t * 0.3, 1], [s * w * 0.52, roof(0.7) - fang, 1]], tris: [[0, 1, 2]] }, tooth, 3);
    const ow = (u) => -h * 0.55 + h * 0.75 * arch(u) ** 0.7; hole('mOw', w * 0.62, ow, () => -h * 0.55, 0);
  }
  /** Follow-through: a spring chases read(b); apply(b, lag) receives how far it trails (overshoots by itself). */
  lag(read, apply, stiff = 90, damp = 9) {
    let x = null, v = 0; const b = this.rig.bones;
    this.rig.tick((t, dt) => { const s = read(b, t); if (x === null) x = s; let h = Math.min(dt, 0.05); const n = Math.max(1, Math.ceil(h / 0.012)); h /= n; for (let i = 0; i < n; i++) { v += ((s - x) * stiff - v * damp) * h; x += v * h; } apply(b, clamp(x - s, -1.2, 1.2)); });
  }
  /** Where a bone sits relative to one of its ancestors right now, after this frame's clips. */
  seat(b, top = this.rig.root, out = I4()) { if (b === top) return out.identity(); b.updateMatrix(); out.copy(b.matrix); for (let p = b.parent; p && p !== top; p = p.parent) { p.updateMatrix(); out.premultiply(p.matrix); } return out; }
  /** A jointed leg that always ends at its foot bone (a child of 'body'), whatever the body above it does. pole: which way the knee points, in root space. Clips move the foot, never the leg. */
  reach(thigh, shin, foot, pole = [0, 0, 1]) {
    const b = this.rig.bones, U = this.M[this.up[thigh]].clone().invert(), at = (n) => V().setFromMatrixPosition(this.M[n]).applyMatrix4(U), h = at(thigh), k = at(shin), f = at(foot), u1 = k.clone().sub(h), u2 = f.clone().sub(k), q0 = b[thigh].quaternion.clone(), qs = b[shin].quaternion.clone();
    this.legs.push({ hip: b[thigh], shin: b[shin], foot: b[foot], up: b[this.up[thigh]], a: u1.length(), c: u2.length(), d1: u1.normalize(), d2: u2.normalize(), q0, q1: q0.clone().multiply(qs), pole: V(...pole) });
  }
  /** A stubby leg skinned from hip to foot: the hip turns to follow the foot, the flesh between them stretches. */
  hose(hip, foot, k = 0.85) { const b = this.rig.bones, U = this.M[this.up[hip]].clone().invert(), at = (n) => V().setFromMatrixPosition(this.M[n]).applyMatrix4(U); this.legs.push({ hip: b[hip], foot: b[foot], up: b[this.up[hip]], d1: at(foot).sub(at(hip)).normalize(), q0: b[hip].quaternion.clone(), k }); }
  /** Coming to a halt, the feet do not skate home: they stay where they stood and step into place one after another. */
  _halt(dt) {
    const now = this.rig.cur.name, was = this._was; if (now !== was) { this._was = now; this._stop = now === 'idle' && (was === 'walk' || was === 'run') ? 0 : null; if (this._stop === 0) for (const l of this.legs) l.from = l.last.clone(); }
    if (this._stop !== null) { this._stop += dt; this.legs.forEach((l, i) => { const k = clamp((this._stop - (i % 4) * 0.07) / 0.2), p = l.foot.position; if (k >= 1) return; const down = l.from.y * Math.max(0, 1 - this._stop * 9), y = p.y; p.lerpVectors(l.from, p, k * k * (3 - 2 * k)); p.y = y * k + down + Math.sin(k * Math.PI) * this.rig.height * 0.05; }); if (this._stop > 0.5) this._stop = null; }
    for (const l of this.legs) (l.last ??= V()).copy(l.foot.position);
  }
  _legs() {
    const body = this.rig.body, m = this._m ??= I4(), t = this._t ??= V(), n = this._n ??= V(), p = this._p ??= V(), q = this._q ??= new THREE.Quaternion(), r = this._r ??= new THREE.Quaternion();
    for (const l of this.legs) {
      t.copy(l.foot.position).applyMatrix4(this.seat(l.up, body, m).invert()).sub(l.hip.position); if (l.shin) p.copy(l.pole).transformDirection(m); const d = Math.max(1e-4, t.length()); n.copy(t).divideScalar(d);
      if (!l.shin) { q.setFromUnitVectors(l.d1, n); r.identity().slerp(q, l.k); l.hip.quaternion.copy(l.q0).premultiply(r); continue; }
      const g = l.hip.scale.x, A = l.a * g, B = l.c * g, full = A + B, soft = full * 0.07, near = full - soft, D = Math.max(Math.abs(A - B) * 1.02 + 1e-4, d > near ? near + soft * (1 - Math.exp((near - d) / soft)) : d), s = d > near ? d / D : 1, x = clamp((A * A - B * B + D * D) / (2 * D), -A, A), y = Math.sqrt(Math.max(0, A * A - x * x));
      p.addScaledVector(n, -p.dot(n)).normalize(); const kx = p.multiplyScalar(y).addScaledVector(n, x); // the knee; it never snaps straight, the last few per cent are stretch
      q.setFromUnitVectors(l.d1, n.copy(kx).normalize()); l.hip.quaternion.copy(l.q0).premultiply(q); l.hip.scale.multiplyScalar(s);
      n.copy(t).divideScalar(s).sub(kx).normalize(); r.setFromUnitVectors(l.d2, n).multiply(l.q1); l.shin.quaternion.copy(l.hip.quaternion).invert().multiply(r);
    }
  }
  /** Walk or run cycle for [[footBone, phase], ...]. len: metres a foot travels while planted (pace x duty x cycle time = no skating); toe, heel: sole length from the foot bone, so tips never dig in. */
  stride(w, k, feet, { len, lift, duty = 0.5, pitch = 0.5, toe = 0, heel = 0 }) {
    for (const [f, ph] of feet) { const [z, y, r] = tread(k + ph, duty), b = this.rig.bones[f], a = r * pitch; b.position.z += w * z * len; b.position.y += w * (y * lift + Math.max(0, toe * Math.sin(a), -heel * Math.sin(a))); b.rotation.x += w * a; }
  }
  /** These bones' flesh may never sink into the ground. `lifter` (the part above the feet, or 'body' for things that roll over whole) is raised whenever it would;
   *  a clip may set kit.rest (0..1) to let it down until something touches. The points that can touch are found on the finished mesh. */
  floor(bones, lifter = 'trunk', during = {}, rolling = []) { this.lifter = this.rig.bones[lifter]; this.points = [...bones, ...rolling]; this.during = during; this.rolling = rolling; } // during: { clip: lifter }; rolling: bones that only count while 'body' is the lifter (feet)
  _touch(d, names) { // for each bone: its outermost points in 26 directions, in bone space
    const at = new Map(), v = V(); for (let i = 0; i < d.p.length / 3; i++) { let k = 0; for (let j = 1; j < 4; j++) if (d.sw[i * 4 + j] > d.sw[i * 4 + k]) k = j; const n = names[d.si[i * 4 + k]]; if (this.points.includes(n)) (at.get(n) || at.set(n, []).get(n)).push(v.set(d.p[i * 3], d.p[i * 3 + 1], d.p[i * 3 + 2]).clone()); }
    this.points = [...at].map(([n, l]) => { const out = new Set(); for (let x = -1; x < 2; x++) for (let y = -1; y < 2; y++) for (let z = -1; z < 2; z++) if (x || y || z) { let b = null, m = -1e9; for (const q of l) { const s = q.x * x + q.y * y + q.z * z; if (s > m) { m = s; b = q; } } out.add(b); } const I = this.M[n].clone().invert(); return { b: this.rig.bones[n], roll: this.rolling.includes(n), p: [...out].map((q) => q.clone().applyMatrix4(I)) }; });
  }
  _floor() {
    let low = 9; const m = this._m ??= I4(), v = this._t ??= V(), L = this.rig.bones[this.during[this.rig.cur.name]] || this.lifter; for (const c of this.points) { if (c.roll && L !== this.rig.body) continue; const e = this.seat(c.b, this.rig.root, m).elements; for (const q of c.p) low = Math.min(low, e[1] * q.x + e[5] * q.y + e[9] * q.z + e[13]); }
    const up = low < 0 ? -low : -low * clamp(this.rest); this.rest = 0; if (Math.abs(up) < 1e-6) return; if (L === this.rig.body) { L.position.y += up; return; }
    this.seat(L.parent, this.rig.root, m).setPosition(0, 0, 0).invert(); L.position.add(v.set(0, up, 0).applyMatrix4(m));
  }
  /** Skin and upload everything, then drive the expressions. */
  finish({ ink = 2.2, rim = 1 } = {}) {
    const { rig, parts } = this, names = Object.keys(rig.bones), id = Object.fromEntries(names.map((n, i) => [n, i]));
    rig.root.updateMatrixWorld(true);
    const skeleton = new THREE.Skeleton(names.map((n) => rig.bones[n])), layers = {}, hull = { p: [], n: [], si: [], sw: [], ix: [] }, v = V(), c = new THREE.Color(), base = new THREE.Color(), stuffs = parts.some((P) => P.of) ? new Stuffs() : null, o = V();
    for (const P of parts) {
      const g = P.geo.index ? P.geo.toNonIndexed() : P.geo, M = P.local ? this.M[P.bone].clone() : I4(); if (P.at) M.multiply(P.at);
      const NM = new THREE.Matrix3().getNormalMatrix(M), flip = M.determinant() < 0, A = g.attributes, L = (layers[P.layer] ??= { p: [], n: [], c: [], si: [], sw: [], ...(stuffs && P.layer === 'lit' && { own: [], two: [] }) }), S = P.of && stuffs.of(P.of), weld = new Map(), remap = [];
      for (let i = 0; i < A.position.count; i += 3) {
        let hex = P.color;
        if (typeof hex === 'function') { let x = 0, y = 0, z = 0, a = 0; for (let k = 0; k < 3; k++) { x += A.position.getX(i + k) / 3; y += A.position.getY(i + k) / 3; z += A.position.getZ(i + k) / 3; a += (A.along?.getX(i + k) || 0) / 3; } hex = hex(x, y, z, a, i / 3); }
        c.set(hex ?? 0xffffff); base.copy(c);
        for (const k of flip ? [0, 2, 1] : [0, 1, 2]) {
          v.fromBufferAttribute(A.position, i + k); let w = null; const al = A.along?.getX(i + k) || 0, ac = A.across?.getX(i + k) || 0; if (P.soft) c.copy(P.soft(v.x, v.y, v.z, al, ac, c.copy(base)));
          if (P.skin) w = P.skin(v.x, v.y, v.z, al, ac);
          else if (P.chain) { const m = P.chain.length, s = clamp(al * m - 0.5, 0, m - 1), j = Math.min(m - 1, s | 0), f = s - j; w = f > 0 && j < m - 1 ? [[P.chain[j], 1 - f], [P.chain[j + 1], f]] : [[P.chain[j], 1]]; }
          const si = [0, 0, 0, 0], sw = [0, 0, 0, 0]; if (w) { let t = 0; w.slice(0, 4).forEach(([n, q], j) => { si[j] = id[n]; sw[j] = q; t += q; }); for (let j = 0; j < 4; j++) sw[j] /= t || 1; } else { si[0] = id[P.bone]; sw[0] = 1; }
          if (S) { o.copy(v); if (S.from) o.applyMatrix4(S.from); L.own.push(o.x * S.scale, o.y * S.scale, o.z * S.scale, S.n); L.two.push(...(S.field ? [...S.field(v.x, v.y, v.z, al, ac), 0, 1] : S.two)); } else if (L.own) { L.own.push(0, 0, 0, 0); L.two.push(1, 1, 1, -1); }
          v.applyMatrix4(M); L.p.push(v.x, v.y, v.z); L.c.push(c.r, c.g, c.b); L.si.push(...si); L.sw.push(...sw);
          if (P.ink) { const key = `${Math.round(v.x * 4e3)},${Math.round(v.y * 4e3)},${Math.round(v.z * 4e3)}`; let h = weld.get(key); if (h === undefined) { h = hull.p.length / 3; weld.set(key, h); hull.p.push(v.x, v.y, v.z); hull.si.push(...si); hull.sw.push(...sw); } remap.push(h); }
          v.fromBufferAttribute(A.normal, i + k).applyMatrix3(NM).normalize(); L.n.push(v.x, v.y, v.z);
        }
      }
      for (let i = 0; i < remap.length; i += 3) { const [x, y, z] = [remap[i], remap[i + 1], remap[i + 2]]; if (x !== y && y !== z && x !== z) hull.ix.push(x, y, z); }
    }
    const make = (d, mat) => {
      const g = new THREE.BufferGeometry(), F = THREE.Float32BufferAttribute;
      g.setAttribute('position', new F(d.p, 3)); if (d.ix) { g.setIndex(d.ix); g.computeVertexNormals(); } else g.setAttribute('normal', new F(d.n, 3));
      if (d.c) g.setAttribute('color', new F(d.c, 3)); if (d.own) { g.setAttribute('own', new F(d.own, 4)); g.setAttribute('two', new F(d.two, 4)); }
      g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(d.si, 4)); g.setAttribute('skinWeight', new F(d.sw, 4));
      const m = new THREE.SkinnedMesh(g, mat); m.bind(skeleton, I4()); m.boundingSphere = g.boundingSphere = new THREE.Sphere(V(0, rig.height * 0.5, 0), Math.max(rig.height, rig.radius) * 2); rig.root.add(m); return m;
    };
    if (this.points) this._touch(layers.lit, names);
    for (const [k, d] of Object.entries(layers)) {
      if (k === 'lit') { const mat = toon(0xffffff, { vertexColors: true, rim }); if (d.own) stuffs.teach(mat); rig.mats.push(mat); const m = make(d, mat); m.castShadow = true; m.name = rig.id; this.lits.push(this.lit = m); }
      else { this.mats[k] = glow(0xffffff, { vertexColors: true }); make(d, this.mats[k]).name = k; }
    }
    if (hull.p.length) make(hull, skinInk(ink)).userData.isOutline = true;
    const old = rig.dispose.bind(rig); rig.dispose = () => { skeleton.dispose(); old(); };
    if (this.eyeSets.length || this.mouths.length) rig.tick((t, dt, r) => this.face(t, r));
    if (this.points) rig.tick(() => this._floor()); if (this.legs.length) rig.tick((t, dt) => { this._halt(dt); this._legs(); }); // last: nothing may sink, then the legs reach for their feet
    return rig;
  }
  /** Eyes, lids, brows and mouth follow the clip that is playing. */
  face(t, r) {
    const a = r.cur.name, k = clamp(r.cur.t / (r.durs[a] || 1)), b = r.bones, fight = a === 'attack' || a === 'energy';
    let m = 'eye'; if (a === 'happy' && k < 0.92) m = 'joy'; else if (a === 'sleep') m = r.cur.w > 0.5 ? 'shut' : 'eye'; else if (a === 'hurt' && k < 0.8) m = 'pain'; else if (a === 'faint') m = k < 0.35 ? 'pain' : 'shut'; else if (a === 'appear') m = k < 0.45 ? 'shut' : 'eye'; if (r.asleep) m = 'shut'; /* a story may say so: rig.asleep */
    const angry = fight ? ramp01(k, 0, 0.12) * (1 - ramp01(k, 0.84, 0.99)) : 0;
    for (const s of this.eyeSets) {
      const ph = (t + s.seed) % 4.3, bl = ph < 0.13 ? 1 - Math.sin((ph / 0.13) * Math.PI) * 0.92 : ph > 0.26 && ph < 0.37 && ((t / 4.3) | 0) % 3 === 0 ? 0.15 : 1;
      const g = t / 1.7 + s.seed, i = Math.floor(g), rnd = (q) => { const f = Math.sin(q * 127.1 + 11.7) * 43758.5; return f - Math.floor(f); }, spot = (q) => (rnd(q + 0.3) < 0.45 ? [0, 0] : [rnd(q) * 2 - 1, rnd(q + 0.6) - 0.5]), e = Math.min(1, (g - i) * 14), A = spot(i - 1), B = spot(i), calm = a === 'idle' || a === 'walk' ? r.cur.w * s.gaze : 0;
      for (const n of s.names) {
        const mood = m === 'pain' && a !== 'faint' && n === s.stare ? 'eye' : m; for (const e2 of ['eye', 'shut', 'joy', 'pain']) b[e2 + n].scale.setScalar(e2 === mood ? 1 : 1e-4);
        b['iris' + n].position.x += calm * lerp(A[0], B[0], e); b['iris' + n].position.y += calm * lerp(A[1], B[1], e);
        if (m === 'eye') b['eye' + n].scale.y = bl * (s.fierce ? 1 : 1 - 0.18 * angry);
        if (s.fierce) { const f = m === 'eye' ? angry : 0; f > 0.03 ? b['lid' + n].scale.set(1, f, 1) : b['lid' + n].scale.setScalar(1e-4); }
        if (s.brow) { const o = b['brow' + n], sd = n.endsWith('L') ? 1 : -1; o.rotation.z += sd * (0.42 * angry); o.position.y -= angry * r.height * 0.018; if (m !== 'eye') o.position.y += r.height * (m === 'joy' ? 0.013 : 0.006); if (m === 'joy') o.rotation.z -= sd * 0.22; }
      }
    }
    if (this.mouths.length) {
      const S = this.shoutAt[a]; let q = 'mCalm', y = 1; if (m === 'joy') { q = 'mJoy'; y = 0.8 + 0.2 * Math.abs(Math.sin(t * 11)); } else if (m === 'pain') q = 'mOw'; else if (S && k > S[0] && k < S[1]) { q = 'mShout'; y = clamp(Math.min(k - S[0], S[1] - k) * 18, 0.3, 1) * (0.94 + 0.06 * Math.sin(t * 47)); }
      for (const e of ['mCalm', 'mJoy', 'mShout', 'mOw']) { const o = b[e].scale; o.setScalar(e === q ? 1 : 1e-4); if (e === q) o.y = y; }
    }
  }
}

// ---------- drumlin ----------
export const STORM = { wool: 0x527c9f, wool2: 0x8fb5cf, tip: 0xd6e7f1, deep: 0x38587a, dark: 0x1f3247, face: 0x2c4159, face2: 0x48657f, skin: 0xfaeed2, tan: 0xe2c08a, gold: 0xf7c52e, horn: 0xf1d3a0, horn2: 0xc39a68, wood: 0x8f4a2b, wood2: 0x63301f, peach: 0xf0a08a };
const C = STORM;
const S2 = (s) => (s > 0 ? 'L' : 'R');
/** Split hoof with a notch at the toe. */
export const hoofShape = (r, h, seg) => lathe([[0, 0], [r * 0.94, 0], [r, h * 0.3], [r * 0.76, h * 0.92], [0, h]], seg, (v) => { if (v.z > 0) v.z *= 1.22; if (Math.abs(v.x) < r * 0.1 && v.z > r * 0.5) v.z -= r * 0.34; });
/** Airbrushed cheek: warm in the middle, the colour of the face at its edge. */
export const blush = (K, bone, target, M, rx, ry, warm, skin, o) => { const f = fade(0, warm, 0.35, warm, 1, skin); K.put(bone, decal(target, M, disc2(rx, ry, { seg: 12 }), { lift: rx * 0.2 }), null, { ...o, ink: false, soft: (x, y, z, a, r) => f(r) }); };
/** Drooping leaf-shaped ear: outer colour behind, skin colour inside. */
export function earLeaf(K, bone, p, d, len, w, face, outer, inner, seg = 5) {
  const P = V(...p), D = V(...d).normalize(), N = V(...face); N.addScaledVector(D, -N.dot(D)).normalize(); const q = (u, k) => P.clone().addScaledVector(D, len * u).addScaledVector(N, k * len).toArray();
  K.put(bone, tube([q(0, 0), q(0.35, 0.05), q(0.7, 0.02), q(1, -0.08)], [w * 0.42, w * 0.96, w, w * 0.62, w * 0.04], { seg, sides: 6, sy: 0.34, up: N.toArray() }), (x, y, z, a) => (a > 0.1 && a < 0.9 && V(x, y, z).sub(P).dot(N) > len * 0.04 ? inner : outer));
}

export function build({ quality } = {}) {
  const rig = new Rig({ id: 'drumlin', height: 0.6, radius: 0.24, durs: { idle: 3.2, walk: 0.5, run: 0.4, faint: 1.3 } }), K = new Kit(rig, quality), n = (x) => K.n(x);
  // bones: the trunk pivots at the hips so it can rear up and beat its own chest; feet belong to the ground, not to the legs
  K.joint('trunk', 'body', 0, 0.19, -0.1); K.joint('drum', 'trunk', 0, 0.225, 0.02, 1.27); K.joint('skin', 'drum', 0, 0.26, 0.135, 1.27);
  K.joint('head', 'trunk', 0, 0.375, 0.06);
  for (const s of [1, -1]) { const S = S2(s); K.joint('f' + S, 'trunk', s * 0.1, 0.19, 0.045); K.joint('h' + S, 'trunk', s * 0.088, 0.18, -0.115); K.joint('pf' + S, 'body', s * 0.106, 0, 0.07); K.joint('ph' + S, 'body', s * 0.098, 0, -0.112); K.hose('f' + S, 'pf' + S); K.hose('h' + S, 'ph' + S); K.joint('ear' + S, 'head', s * 0.104, 0.43, 0.05); }
  K.joint('tail1', 'trunk', 0, 0.27, -0.215); K.joint('tail2', 'tail1', 0, 0.325, -0.27); K.joint('tail3', 'tail2', 0, 0.33, -0.335);

  // drum: a turned wooden shell (its own y axis points out of the chest), laced with yellow cord
  const L = 10, TAU = Math.PI * 2;
  K.put('drum', lathe([[0, -0.14], [0.1, -0.135], [0.132, -0.06], [0.14, 0.02], [0.136, 0.095], [0.128, 0.112]], n(16)), null, { local: true, soft: (x, y) => shell(y) });
  const zig = []; for (let i = 0; i < L * 2; i++) { const a = (i / (L * 2)) * TAU, r = i % 2 ? 0.1395 : 0.1465; zig.push([Math.sin(a) * r, i % 2 ? -0.056 : 0.08, Math.cos(a) * r]); }
  K.put('drum', tube(zig, 0.0085, { seg: L * 2, sides: 4, closed: true }), C.gold, { local: true });
  const ring = (y, r, w, sides = 4) => tube(Array.from({ length: 8 }, (_, i) => [Math.sin((i / 8) * TAU) * r, y, Math.cos((i / 8) * TAU) * r]), w, { seg: n(18), sides, closed: true });
  K.put('drum', ring(0.102, 0.147, 0.0125), C.gold, { local: true });
  // the skin is nailed at the rim and only swells in the middle, on the heartbeat
  const swell = (x, y, z) => { const k = clamp(1 - Math.hypot(x, z) / 0.13), w = k * k * (3 - 2 * k); return [['skin', w], ['drum', 1 - w]]; }, onSkin = { at: K.M.skin.clone().invert().multiply(K.M.drum), local: true, ink: false, skin: swell };
  const skin = lathe([[0.137, 0.056], [0.146, 0.088], [0.143, 0.116], [0.126, 0.128], [0.07, 0.134], [0, 0.136]], L * 2, (v, a, j) => { if (j === 0) v.y += (Math.round((a / Math.PI) * L) % 2 ? 0.024 : -0.012); });
  K.put('skin', skin, null, { ...onSkin, soft: (x, y, z) => hide(Math.hypot(x, z)) });
  const F = xf(0, 0, 0, -Math.PI / 2), mark = (art, col, l) => K.put('skin', decal(skin, F, art, { lift: l }), col, onSkin);
  for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU, c = Math.cos(a), s = Math.sin(a), t = 0.0125; mark({ verts: [[c * 0.114, s * 0.114, 0.5], [c * 0.084 - s * t, s * 0.084 + c * t, 0.5], [c * 0.084 + s * t, s * 0.084 - c * t, 0.5]], tris: [[0, 1, 2]] }, C.wool, 0.0035); }
  { const band = ring2(0.058, 0.058, (a) => 0.86 + 0.05 * Math.sin(a * 3 + 1), (a) => 1.08 + 0.05 * Math.sin(a * 2), n(18)); mark(band, C.deep, 0.0035); } // a whole ring; when it is grown the ring has cracked

  // fleece: pale where the sky falls on it, slate below; three rows of fat locks lapped like slates
  const fleece = fade(0.13, C.deep, 0.24, C.wool, 0.33, C.wool2, 0.41, C.tip), pale = new THREE.Color(C.tip), tuftLit = (base) => (x, y, z, a) => base(x, y, z).lerp(pale, 0.7 * clamp((a - 0.45) / 0.55) ** 1.5);
  K.put('trunk', ball(0.138, 0.126, 0.138, n(10), n(7)), null, { at: xf(0, 0.25, -0.085), ink: false, soft: (x, y) => fleece(y + 0.21) });
  const lock = (p, d, len, r, curl, { bone = 'trunk', sides = 6, base = (x, y) => fleece(y) } = {}) => K.put(bone, tuft(p, d, len, r, curl, { sides, blunt: true, flat: 0.86 }), null, { soft: tuftLit(base) });
  for (const [el, list, len, r] of [[0.92, [0, 0.95, -0.95, 1.95, -1.95], 0.1, 0.057], [0.2, [0.46, -0.46, 1.32, -1.32], 0.106, 0.061], [-0.42, [0, 0.86, -0.86], 0.094, 0.057]]) for (const a of list) {
    const x = Math.sin(a) * Math.cos(el), y = Math.sin(el), z = -Math.cos(a) * Math.cos(el); const q = el > 0.5 ? 0.09 : 0.108; lock([x * q, 0.256 + y * 0.1, -0.082 + z * q], [x, y * 0.7 + 0.12, z], len, r, [x * 0.1, -0.62, z * 0.1]);
  }

  K.put('trunk', ball(0.092, 0.05, 0.075, 8, 4), null, { at: xf(0, 0.345, -0.03), ink: false, soft: (x, y) => fleece(0.36 + y) }); // wool under the nape, so no gap shows when it nods

  // legs: woolly shorts, dark shins, gold split hooves
  for (const s of [1, -1]) {
    const S = S2(s), shin = (x, y) => leg(y);
    K.put('f' + S, tube([[s * 0.1, 0.205, 0.045], [s * 0.107, 0.12, 0.058], [s * 0.106, 0.035, 0.068]], [0.046, 0.037, 0.033], { seg: 4, sides: n(8) }), null, { chain: ['f' + S, 'pf' + S], soft: shin });
    K.put('h' + S, tube([[s * 0.088, 0.2, -0.11], [s * 0.1, 0.115, -0.122], [s * 0.098, 0.035, -0.112]], [0.058, 0.043, 0.034], { seg: 4, sides: n(8) }), null, { chain: ['h' + S, 'ph' + S], soft: shin });
    for (const [f, x, z] of [['pf', 0.106, 0.074], ['ph', 0.098, -0.11]]) K.put(f + S, hoofShape(0.044, 0.056, 8), null, { at: xf(s * x, 0, z, 0, s * 0.12), soft: (a, y, b) => (Math.abs(a) < 0.005 && b > 0 ? notch(0) : horny(y)) });
    lock([s * 0.094, 0.215, -0.122], [s * 0.3, -1, -0.08], 0.1, 0.073, [0, 0.1, 0], { bone: 'h' + S }); lock([s * 0.105, 0.215, 0.043], [s * 0.35, -1, 0.1], 0.082, 0.06, [0, 0.1, 0], { bone: 'f' + S });
  }

  // head
  const H = xf(0, 0.437, 0.1, 0.06, 0, 0, 1.15), head = ball(0.114, 0.1, 0.105, n(16), n(10), (v) => {
    const m = v.z > 0 ? puff(v.x * v.x * 0.8 + (v.y + 0.04) ** 2, 0.052) : 0; v.z += 0.012 * m;
    if (v.y < 0) v.x *= 1 + 0.12 * Math.sin(clamp(-v.y / 0.1) * Math.PI); if (v.y > 0.02) v.x *= 1 - 0.8 * (v.y - 0.02);
  });
  K.put('head', head, null, { at: H, soft: (x, y) => mask(y) });
  const low = frame(0, -0.42);
  const muz = ball(0.053, 0.037, 0.043, n(14), 8, (v) => { if (v.y > 0) { v.x *= 1 - 5 * v.y; v.z += 0.2 * v.y; } v.y += 0.6 * Math.abs(v.x) * (v.z > 0 ? 0.25 : 0); });
  muz.translate(0, -0.047, 0.094); K.put('head', muz, null, { at: H, soft: (x, y) => cream(y) });
  K.put('head', ball(0.0175, 0.0115, 0.0105, 8, 5, (v) => { v.x *= 1 + 18 * v.y; }), C.dark, { at: H.clone().multiply(xf(0, -0.021, 0.135)), ink: false }); K.put('head', ball(0.0045, 0.0025, 0.002, 5, 3), 0xffffff, { at: H.clone().multiply(xf(0.004, -0.0135, 0.1435)), layer: 'flat' });
  K.mouth({ at: H, target: muz, look: low, y: -0.0125, w: 0.029, h: 0.027, line: C.dark, inside: 0x6a2030, tongue: 0xf2857c, fang: 0 });
  for (const s of [1, -1]) blush(K, 'head', head, frame(s * 0.87, -0.35), 0.026, 0.017, 0xcf7a6c, C.face2, { at: H }); // warm cheeks
  K.eyes({ at: H, target: head, yaw: 0.52, pitch: 0.03, y: 0.011, rx: 0.0375, ry: 0.0455, iris: 0xeb9c1a, iris2: 0xffdf6e, iris0: 0x7c3f10, pw: 0.46, ph: 0.42, line: C.skin, lash: 0x142030, fierce: { color: C.face, y: 0.34, slope: 0.4 } });
  // wool cap, fringe and a nape that hangs over the collar
  const HP = (x, y, z) => V(x, y, z).applyMatrix4(H).toArray(), cap = (x, y, z) => crown(z);
  K.put('head', ball(0.106, 0.076, 0.1, n(12), 7), null, { at: H.clone().multiply(xf(0, 0.054, -0.032, -0.24)), soft: (x, y, z) => crown(0.1 + z) });
  for (const [x, y, z, dx, dy, dz, l, r] of [[0, 0.096, 0.05, 0.05, 0.25, 1, 0.09, 0.037], [0.044, 0.094, 0.043, 0.5, 0.2, 0.9, 0.08, 0.034], [-0.044, 0.094, 0.043, -0.5, 0.2, 0.9, 0.08, 0.034], [0.018, 0.1, -0.005, 0.3, 1, -0.1, 0.082, 0.041], [-0.03, 0.095, -0.03, -0.4, 1, -0.35, 0.075, 0.038], [0, 0.045, -0.092, 0, 0.25, -1, 0.1, 0.048], [0.058, 0.03, -0.078, 0.6, 0.1, -0.9, 0.088, 0.042], [-0.058, 0.03, -0.078, -0.6, 0.1, -0.9, 0.088, 0.042]])
    lock(HP(x, y, z), [dx, dy, dz], l, r, [0, -0.6, 0], { bone: 'head', sides: 5, base: cap });
  for (const s of [1, -1]) {
    // horns: one tight coil that finishes in a turned drumstick tip, brass collar and all
    const pts = []; for (let i = 0; i <= 12; i++) { const u = i / 12, a = 2.0 - u * 6.4, r = lerp(0.052, 0.03, u); pts.push(HP(s * (0.064 + 0.09 * u ** 0.8), 0.062 + Math.sin(a) * r, -0.012 + Math.cos(a) * r)); }
    K.put('head', tube(pts, (u) => lerp(0.0295, 0.0145, u ** 0.9), { seg: n(15), sides: 6 }), (x, y, z, a) => (Math.floor(a * n(15)) % 3 === 2 ? C.horn2 : C.horn));
    const e = V(...pts.at(-1)), out = e.clone().sub(V(...pts.at(-2))).setX(s * 0.02).normalize(), stick = new THREE.Matrix4().compose(e, new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), out), V(1, 1, 1));
    K.put('head', lathe([[0, -0.004], [0.019, 0], [0.019, 0.011], [0.011, 0.016], [0.0215, 0.036], [0.0175, 0.055], [0, 0.068]], n(8)), (x, y, z, a) => (a < 0.3 ? C.gold : C.wood), { at: stick });
    earLeaf(K, 'ear' + S2(s), HP(s * 0.093, -0.006, -0.03), [s, -0.42, 0.1], 0.1, 0.036, [s * 0.25, 0.35, 1], C.face, C.peach);
  }
  // rope tail with a frayed knot: the loose end of the lacing
  K.put('tail1', tube([[0, 0.265, -0.2], [0, 0.315, -0.25], [0, 0.345, -0.3], [0, 0.315, -0.345]], 0.0135, { seg: 9, sides: 5 }), (x, y, z, a) => (Math.floor(a * 9) % 2 ? C.gold : 0xffdb6b), { chain: ['tail1', 'tail2', 'tail3'] });
  K.put('tail3', ball(0.025, 0.021, 0.025, 7, 4), C.gold, { at: xf(0, 0.318, -0.345) });
  for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU + 0.7; K.put('tail3', tuft([0, 0.31, -0.347], [Math.cos(a) * 0.5, -1, Math.sin(a) * 0.5 - 0.35], 0.066, 0.0145, [0, 0.1, 0], { sides: 4, seg: 3 }), 0xffdb6b); }

  rig.anchor('mouth', 'head', 0, 0.02, 0.2); rig.anchor('chest', 'skin', 0, 0.02, 0); rig.anchor('head', 'head', 0, 0.2, 0.02); rig.anchor('feet', 'body', 0, 0, 0);
  K.floor(['drum', 'skin', 'head', 'trunk', 'tail3']);

  // ---- clips. pf*, ph* are the feet; everything above them is free to lean and squash without a hoof moving
  const LR = ['L', 'R'], sg = (s) => (s === 'L' ? 1 : -1), BEAT = 1.25, beat = (o = 0) => { const p = (rig.time * BEAT + o) % 1; return bump(p, 0, 0.1, 0.42); }; // everything it does keeps time with its heart
  rig.clip('idle', (b, t, k, w) => { // a drummer waiting for its cue: nods along, taps a hoof, flicks an ear on the off-beat
    const s = Math.sin(k * TAU), bar = ((rig.time * BEAT) / 4) % 1, tap = bar > 0.5 ? beat() : 0, q = beat(); b.trunk.scale.y += w * (0.016 * s + 0.012 * q); b.trunk.position.y -= w * 0.004 * q; b.head.position.y += w * 0.004 * Math.sin(k * TAU - 0.6);
    b.head.rotation.x += w * (0.075 * q - 0.02); b.head.rotation.z += w * 0.09 * Math.sin(t * 0.9); b.head.rotation.y += w * 0.16 * Math.sin(t * 0.55); b.pfR.position.y += w * 0.022 * (tap ? Math.sin(Math.PI * clamp(((rig.time * BEAT) % 1) / 0.42)) : 0); b.pfR.rotation.x -= w * 0.35 * tap; b.trunk.rotation.z += w * 0.02 * tap;
    b.earL.rotation.z += w * 0.5 * bump(bar, 0.36, 0.4, 0.5); b.earR.rotation.z -= w * 0.5 * bump(bar, 0.86, 0.9, 1); b.tail1.rotation.y += w * 0.35 * Math.sin(rig.time * BEAT * Math.PI);
  });
  const trot = [['pfL', 0], ['phR', 0.06], ['pfR', 0.5], ['phL', 0.56]];
  rig.clip('walk', (b, t, k, w) => { // brisk trot, chin up
    const q = k * TAU; K.stride(w, k, trot, { len: 0.236, lift: 0.045, duty: 0.52, pitch: 0.6, toe: 0.055, heel: 0.04 }); b.trunk.position.y += w * (0.004 + 0.011 * Math.cos(q * 2 - 0.9)); b.trunk.rotation.z += w * 0.06 * Math.sin(q + 0.4); b.trunk.rotation.x += w * (0.03 + 0.03 * Math.sin(q * 2)); b.head.rotation.x += w * 0.09 * Math.sin(q * 2 - 0.9); b.head.rotation.z -= w * 0.05 * Math.sin(q); b.tail1.rotation.y += w * 0.4 * Math.sin(q);
  });
  rig.clip('run', (b, t, k, w) => { // spring lamb: hind feet push, front feet catch, air between
    const q = k * TAU; K.stride(w, k, [['phL', 0], ['phR', 0.07], ['pfL', 0.5], ['pfR', 0.58]], { len: 0.33, lift: 0.085, duty: 0.24, pitch: 1.0, toe: 0.055, heel: 0.04 }); const air = 0.5 - 0.5 * Math.cos(2 * q - 1.7);
    b.body.position.y += w * (0.012 + 0.052 * air); b.trunk.rotation.x += w * (0.06 - 0.2 * Math.cos(q - 0.9)); b.trunk.position.y -= w * 0.012 * (1 - air); b.head.rotation.x += w * (-0.04 + 0.2 * Math.cos(q - 1.3)); b.head.position.z += w * 0.012; b.tail1.rotation.x -= w * 0.5; for (const s of LR) b['ear' + s].rotation.y += w * sg(s) * 0.55;
  });
  rig.clip('attack', (b, t, k, w) => { // sinks back on its haunches, drops the horns, bowls forward, rebounds
    const a = ramp01(k, 0, 0.2) * (1 - ramp01(k, 0.28, 0.38)), d = bump(k, 0.29, 0.47, 0.95), fly = bump(k, 0.28, 0.39, 0.5), hit = bump(k, 0.45, 0.52, 0.72), back = Math.sin(clamp((k - 0.62) / 0.3) * Math.PI);
    b.trunk.position.z -= w * 0.075 * a; b.trunk.position.y -= w * (0.035 * a + 0.02 * hit); b.trunk.rotation.x += w * (-0.12 * a + 0.3 * d - 0.05 * back); b.head.rotation.x += w * (-0.32 * a + 0.78 * d - 0.22 * hit); b.head.position.z += w * 0.02 * d;
    b.body.position.z += w * 0.38 * d; b.body.position.y += w * (0.075 * fly + 0.035 * back); b.body.scale.z += w * (0.12 * fly - 0.14 * hit); b.body.scale.y += w * (-0.05 * fly - 0.08 * hit + 0.04 * back); b.body.scale.x += w * 0.07 * hit;
    for (const s of LR) { const i = s === 'L' ? 0 : 0.03; b['pf' + s].position.z += w * (0.12 * fly + 0.05 * hit); b['pf' + s].position.y += w * 0.06 * bump(k, 0.26 + i, 0.37, 0.49); b['pf' + s].rotation.x -= w * 0.7 * fly; b['ph' + s].position.z -= w * (0.12 * fly + 0.02 * hit); b['ph' + s].position.y += w * 0.03 * bump(k, 0.33, 0.42, 0.54 + i); b['ph' + s].rotation.x += w * 0.9 * fly; b['ear' + s].rotation.y += w * sg(s) * 0.7 * d; }
    b.pfR.position.z -= w * 0.045 * bump(k, 0.05, 0.13, 0.21); b.pfR.position.y += w * 0.02 * bump(k, 0.05, 0.13, 0.21); b.skin.position.y += w * 0.03 * hit;
  });
  rig.clip('energy', (b, t, k, w) => { // rears up and rolls a thunder-beat on its own chest, last blow with both hooves
    const up = ramp01(k, 0.06, 0.2) * (1 - ramp01(k, 0.86, 0.98)), c = bump(k, 0, 0.07, 0.17), roll = clamp((k - 0.2) / 0.5) * (k < 0.7 ? 1 : 0), ph = k * 46, l = Math.max(0, Math.sin(ph)) * (roll ? 1 : 0), r = Math.max(0, -Math.sin(ph)) * (roll ? 1 : 0), lift = bump(k, 0.67, 0.74, 0.8), boom = bump(k, 0.77, 0.81, 0.97);
    b.body.scale.y += w * (-0.12 * c + 0.04 * up - 0.05 * boom); b.trunk.rotation.x += w * (0.14 * c - 0.62 * up - 0.12 * lift + 0.1 * boom); b.trunk.position.y += w * (0.022 * up - 0.03 * c); b.trunk.position.z += w * 0.01 * up; b.trunk.rotation.z += w * 0.05 * (l - r); b.head.rotation.x += w * (0.36 * up - 0.45 * lift + 0.06 * boom); b.head.rotation.z += w * 0.12 * (r - l);
    const tapY = 0.372, tapZ = 0.04; for (const [s, q] of [['L', l], ['R', r]]) { const o = sg(s), away = 0.055 * (1 - q) * roll + 0.02 * (1 - roll) + 0.055 * lift - 0.02 * boom, round = bump(k, 0.03, 0.11, 0.21) + bump(k, 0.85, 0.92, 0.99); b['pf' + s].position.y += w * up * (tapY + away * 0.8); b['pf' + s].position.z += w * up * (tapZ + away * 0.62); b['pf' + s].position.x += w * o * (0.075 * round - up * (0.04 - 0.06 * lift)); b['pf' + s].position.z += w * 0.05 * round; b['pf' + s].rotation.x += w * up * 0.55; b['pf' + s].rotation.z -= w * o * up * (1.05 + 0.15 * lift); b['ph' + s].position.x += w * o * 0.012 * up; b['ear' + s].rotation.z += w * o * 0.4 * (lift + 0.3 * up); }
    b.skin.position.y += w * (-0.02 * (l + r) * up + 0.045 * boom); b.body.position.y += w * 0.012 * lift;
  });
  rig.clip('hurt', (b, t, k, w) => { // knocked back on to its hind legs, one hoof off the ground
    const r = bump(k, 0, 0.18, 1), s = Math.sin(k * 26) * (1 - k); b.body.position.z -= w * 0.09 * r; b.trunk.position.z -= w * 0.03 * r; b.trunk.rotation.x -= w * 0.26 * r; b.trunk.rotation.z += w * 0.07 * s; b.head.rotation.x -= w * 0.28 * r; b.head.rotation.z += w * 0.16 * s; b.body.scale.y -= w * 0.09 * bump(k, 0, 0.1, 0.34);
    b.pfL.position.y += w * 0.05 * r; b.pfL.position.z += w * 0.05 * r; b.pfL.rotation.x -= w * 0.5 * r; b.pfR.position.z += w * 0.035 * r; for (const q of LR) b['ear' + q].rotation.z += w * sg(q) * (0.5 * r + 0.3 * s);
  });
  rig.clip('faint', (b, t, k, w) => { // sways, front knees go, chin hits the ground, then the rump follows it down
    const sway = Math.sin(k * 24) * bump(k, 0, 0.14, 0.36), a = ramp01(k, 0.24, 0.42), c = ramp01(k, 0.54, 0.7), bo = bump(k, 0.42, 0.48, 0.58), b2 = bump(k, 0.7, 0.76, 0.86);
    b.trunk.rotation.z += w * (0.12 * sway + 0.05 * c); b.trunk.rotation.x += w * (0.46 * a - 0.34 * c + 0.05 * bo); b.trunk.position.y += w * (0.025 * a - 0.115 * c + 0.012 * b2); b.trunk.position.z += w * 0.04 * a; b.head.rotation.z += w * (0.2 * sway + 0.2 * c); b.head.rotation.x += w * (0.12 * a - 0.3 * bo - 0.02 * c); b.head.position.y -= w * (0.03 * a + 0.035 * c); b.body.scale.y -= w * 0.07 * b2;
    for (const s of LR) { const o = sg(s); b['pf' + s].position.z += w * (0.07 * a + 0.03 * c); b['pf' + s].position.x += w * o * (0.06 * a + 0.035 * c); b['pf' + s].rotation.y += w * o * 0.5 * a; b['ph' + s].position.z -= w * 0.09 * c; b['ph' + s].position.x += w * o * 0.075 * c; b['ph' + s].rotation.y += w * o * 0.7 * c; b['ear' + s].rotation.z -= w * o * 0.45 * a; } b.tail1.rotation.x += w * (0.5 * a - 0.75 * c); K.rest = Math.max(K.rest, w * c);
  });
  rig.clip('happy', (b, t, k, w) => { // two springy hops with a kick, landing on the beat
    const u = (k * 2) % 1, on = 1 - ramp01(k, 0.88, 1), h = Math.sin(clamp((u - 0.18) / 0.62) * Math.PI) * on, sq = (bump(u, 0, 0.09, 0.22) + bump(u, 0.78, 0.86, 1)) * on, tw = Math.sin(k * TAU * 2);
    b.body.position.y += w * 0.15 * h; b.body.scale.y += w * (0.07 * h - 0.17 * sq); b.body.scale.x += w * 0.08 * sq; b.body.scale.z += w * 0.08 * sq; b.trunk.rotation.x -= w * 0.16 * h; b.body.rotation.y += w * 0.4 * tw * on; b.head.rotation.z += w * 0.24 * tw * on; b.head.rotation.x -= w * 0.12 * h; b.skin.position.y += w * 0.03 * sq; b.tail1.rotation.y += w * 0.9 * Math.sin(k * TAU * 5) * on;
    for (const s of LR) { b['pf' + s].position.z += w * 0.05 * h; b['pf' + s].position.y += w * 0.05 * h; b['pf' + s].rotation.x -= w * 0.8 * h; b['ph' + s].position.z -= w * 0.06 * h; b['ph' + s].rotation.x += w * 0.8 * h; b['ph' + s].position.y += w * 0.04 * h; b['ear' + s].rotation.z += w * sg(s) * 0.7 * h; }
  });
  rig.clip('appear', (b, t, k, w) => { const s = ramp01(k, 0, 0.35), o = bump(k, 0.3, 0.45, 0.6), q = bump(k, 0.56, 0.66, 0.86); b.body.scale.x += -1 + s - 0.08 * o + 0.12 * q; b.body.scale.z += -1 + s - 0.08 * o + 0.12 * q; b.body.scale.y += -1 + s + 0.2 * o - 0.18 * q; b.body.position.y += 0.16 * o; b.body.rotation.y += (1 - ramp01(k, 0, 0.5)) * 3; b.skin.position.y += 0.05 * q; b.head.rotation.x += 0.25 * q - 0.2 * bump(k, 0.7, 0.8, 1); for (const z of LR) { b['pf' + z].position.y += 0.04 * o; b['ph' + z].position.y += 0.03 * o; b['pf' + z].rotation.x -= 0.6 * o; b['ear' + z].rotation.z += sg(z) * 0.6 * o; } });
  rig.clip('sleep', (b, t, k, w) => { // folds its legs under and rests its chin on the drum
    const s = Math.sin(k * TAU); b.trunk.position.y += w * (-0.088 + 0.003 * s); b.trunk.rotation.x += w * 0.05; b.trunk.scale.y += w * 0.03 * s; b.head.position.y += w * -0.05; b.head.position.z += w * 0.035; b.head.rotation.x += w * (0.26 + 0.03 * s); b.head.rotation.z += w * 0.2; b.skin.position.y += w * 0.012 * s; K.rest = Math.max(K.rest, w);
    for (const q of LR) { const o = sg(q); b['pf' + q].position.z += w * 0.075; b['pf' + q].position.x += w * o * 0.03; b['pf' + q].rotation.y += w * o * 0.25; b['ph' + q].position.z += w * 0.07; b['ph' + q].position.x += w * o * 0.055; b['ph' + q].rotation.y += w * o * 0.35; b['ear' + q].rotation.z -= w * o * 0.35; } b.tail1.rotation.x -= w * 0.45;
  });
  // life: heartbeat in the drumskin; ears and tail trail behind the body
  rig.tick((t, dt, r) => { const b = r.bones, h = (t * BEAT) % 1, slow = r.cur.name === 'sleep' ? 0.5 : 1, p = bump(h, 0, 0.06, 0.2) + 0.6 * bump(h, 0.22, 0.28, 0.44); b.skin.position.y += 0.014 * p * slow; b.tail2.rotation.x += 0.12 * wave(t, 0.7); b.tail1.rotation.y += 0.1 * wave(t, 0.45); });
  K.lag((b) => b.head.rotation.x + b.trunk.rotation.x * 0.6 + b.body.position.y * 5, (b, d) => { for (const s of LR) b['ear' + s].rotation.z += sg(s) * (d * 0.9 + 0.04 * wave(rig.time, 0.4)); });
  K.lag((b) => b.trunk.rotation.x + b.body.position.y * 6 + b.body.position.z * 1.5, (b, d) => { b.tail1.rotation.x += d * 0.7; b.tail2.rotation.x += d * 0.8; b.tail3.rotation.x += d * 0.8; }, 60, 6);
  return K.finish();
}
const shell = fade(-0.13, C.wood2, -0.02, C.wood, 0.1, 0xa85c34), hide = fade(0, 0xf0d6a4, 0.03, 0xf4dfb4, 0.075, C.skin, 0.125, C.skin, 0.146, 0xe9d2a2), leg = fade(0.03, C.dark, 0.15, C.face), horny = fade(0, 0xd99a17, 0.02, C.gold, 0.05, 0xffdc6a), notch = fade(0, 0x9c6612), mask = fade(-0.09, C.face2, -0.02, C.face, 0.07, 0x223449), cream = fade(-0.085, 0xe9d3a8, -0.05, C.skin, -0.02, 0xfff7e4), crown = fade(-0.03, C.wool2, 0.06, 0xa6c7db, 0.14, 0xbfd8e8);
