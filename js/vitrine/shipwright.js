// Ships as shapes. Every house, wreck, tower and boat in the Vitrine is cut from the same lines, so the town reads as a fleet.
// A Hull is drawn right way up: keel along z at y = 0, bow to +z. s runs from the stern (0) to the stem (1), t from the keel (0) to the rail (1).
import * as THREE from 'three';
import { geo, rng, lerp, clamp, smooth, COURSED } from '../world/util.js';

export const SAND = 0xe6b68f, BRASS = 0xd8a03c, IRON = 0x4a545c, TAR = 0x3f3430, OAK = 0x7a5c42, DARK = 0x4a382e, PALE = 0xb79d7c, GREY = 0x9c8d7a, ROPE = 0xcbb083, CREAM = 0xf1e6cf, STONE = 0xd2b79c, STONE2 = 0xe2c9aa;
/** Stormglass as it comes out of the Kiln. */
export const GLASS = [0x7ff0dc, 0xffb35c, 0xf07a94, 0x9d8cf2, 0xa8e06a, 0x5fc0ff, 0xffe08a];

export class Hull {
  constructor({ L = 12, B = 5, D = 3.6, stern = 0.74, bow = 1.9, full = 2.5, vee = 0.75, sheer = 0.13, rake = 0.13, keel = 0.3, tumble = 0.05 } = {}) { Object.assign(this, { L, B, D, stern, bow, full, vee, sheer, rake, keel, tumble }); }
  plan(s) { return s < 0.36 ? lerp(this.stern, 1, Math.sin((s / 0.36) * 1.5708)) : s < 0.55 ? 1 : Math.sqrt(Math.max(0, 1 - Math.pow((s - 0.55) / 0.45, this.bow + 0.6))); }
  half(s, t) { const v = this.vee * smooth(0.55, 1, s) + 0.3 * smooth(0.28, 0, s); return this.B * 0.5 * this.plan(s) * lerp(Math.sqrt(Math.max(0, 1 - Math.pow(1 - t, this.full))), Math.pow(t, 0.85), v) * (1 - this.tumble * smooth(0.72, 1, t)); }
  low(s) { return this.D * (this.keel * smooth(0.76, 1, s) ** 2 + 0.1 * smooth(0.14, 0, s)); }
  high(s) { return this.D * (1 + this.sheer * (s > 0.45 ? ((s - 0.45) / 0.55) ** 2 : 0.6 * ((0.45 - s) / 0.45) ** 2)); }
  y(s, t) { return lerp(this.low(s), this.high(s), t); }
  z(s, t) { return (s - 0.5) * this.L + this.rake * this.L * Math.pow(t, 1.2) * smooth(0.6, 1, s) ** 1.5; }
  /** A point on the skin, `off` metres outside it. side -1 or 1. */
  at(s, t, side = 1, off = 0) {
    const x = this.half(s, t), y = this.y(s, t); if (!off) return [side * x, y, this.z(s, t)];
    const e = 0.02, a = clamp(t - e), b = clamp(t + e), dx = this.half(s, b) - this.half(s, a), dy = this.y(s, b) - this.y(s, a), l = Math.hypot(dx, dy) || 1; return [side * (x + (dy / l) * off), y - (dx / l) * off, this.z(s, t)];
  }
  /** Which way the skin faces there. */
  normal(s, t, side = 1) {
    const e = 0.015, p = (a, b) => this.at(clamp(a), clamp(b), side), a = p(s - e, t), b = p(s + e, t), c = p(s, Math.max(0.01, t - e)), d = p(s, Math.min(1, t + e)), u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [d[0] - c[0], d[1] - c[1], d[2] - c[2]], n = [v[1] * u[2] - v[2] * u[1], v[2] * u[0] - v[0] * u[2], v[0] * u[1] - v[1] * u[0]], l = Math.hypot(...n) || 1, k = n[0] * side < 0 ? -1 : 1; return [(n[0] / l) * k, (n[1] / l) * k, (n[2] / l) * k];
  }
}

const buffer = (pos, nor, col) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); if (col) g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); return g; };
/** Planked skin between stations a and b, strakes from t0 to t1. paint(j, i, s, r): a plank's colour as a hex. down: 'keel' or 'rail', the edge that ends up nearer the ground, where each plank stands proud of the next.
 *  inside: colour of the inner face, or none. torn: how ragged the ends are, [at a, at b]; holes: chance that a plank is missing. */
export function skin(h, { a = 0, b = 1, N = 14, P = 10, t0 = 0, t1 = 1, lap = 0.045, down = 'keel', paint = () => OAK, inside = null, torn = [0, 0], holes = 0, seed = 1, thick = 0.13 } = {}) {
  const r = rng(seed), pos = [], nor = [], col = [], C = new THREE.Color(), I = new THREE.Color(), put = (p, n, c, k = 1) => { pos.push(p[0], p[1], p[2]); nor.push(n[0], n[1], n[2]); col.push(c.r * k, c.g * k, c.b * k); };
  const quad = (p, n, c, flip, k) => { for (const i of flip ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3]) put(p[i], n[i], c, k[i]); }, K1 = [1, 1, 1, 1];
  for (const side of [-1, 1]) for (let j = 0; j < P; j++) {
    const u0 = lerp(t0, t1, j / P), u1 = lerp(t0, t1, (j + 1) / P), o0 = down === 'keel' ? lap : 0, o1 = down === 'keel' ? 0 : lap, A = a + torn[0] * r(), Z = b - torn[1] * r();
    for (let i = 0; i < N; i++) {
      const s0 = lerp(A, Z, i / N), s1 = lerp(A, Z, (i + 1) / N), v = r(); if (holes && j > 0 && j < P - 1 && r() < holes) continue; C.set(paint(j, i, (s0 + s1) / 2, r, side)); const k = 0.94 + v * 0.1, lo = [0.9 * k, k, k, 0.9 * k], hi = [k, 0.9 * k, 0.9 * k, k];
      const P4 = [h.at(s0, u0, side, o0), h.at(s0, u1, side, o1), h.at(s1, u1, side, o1), h.at(s1, u0, side, o0)], N4 = [h.normal(s0, u0, side), h.normal(s0, u1, side), h.normal(s1, u1, side), h.normal(s1, u0, side)]; quad(P4, N4, C, side < 0, down === 'keel' ? lo : hi);
      const e = down === 'keel' ? 0 : 1, n1 = h.normal(s0, e ? u1 : u0, side), dn = down === 'keel' ? 1 : -1, lip = [n1[1] * -side * dn, n1[0] * side * dn, 0].map((q) => -q); // the lip under each plank
      if (e ? j < P - 1 || true : j > 0 || true) { const q0 = e ? u1 : u0, L4 = [h.at(s0, q0, side, lap), h.at(s0, q0, side, -0.01), h.at(s1, q0, side, -0.01), h.at(s1, q0, side, lap)], N1 = [lip, lip, lip, lip]; quad(L4, N1, C, e ? side < 0 : side > 0, [0.72, 0.72, 0.72, 0.72]); }
      if (inside !== null) { I.set(inside); const m = 0.9 + ((i * 7 + j * 5) % 5) * 0.05; const inn = (s, u) => { const p = h.at(s, u, side, -thick); if (p[0] * side < 0) p[0] = 0; return p; }; /* where she is thinner than her lining it stops in the middle, or it came out on the other side */ quad([inn(s0, u0), inn(s0, u1), inn(s1, u1), inn(s1, u0)], N4.map((n) => [-n[0], -n[1], -n[2]]), I, side > 0, [m, m, m, m]); }
    }
  }
  return buffer(pos, nor, col);
}
/** The inner face of a strip of skin between stations a and b: what you see looking up under a roof that hangs out over a front. Without it you look through her planks from behind. */
export function lining(h, a, b, P = 6, off = -0.05) { const pos = [], nor = []; for (const q of [-1, 1]) for (let j = 0; j < P; j++) { const A = h.at(a, j / P, q, off), B = h.at(a, (j + 1) / P, q, off), C = h.at(b, (j + 1) / P, q, off), D = h.at(b, j / P, q, off), n = h.normal((a + b) / 2, (j + 0.5) / P, q).map((v) => -v); for (const p of q > 0 ? [A, C, B, A, D, C] : [A, B, C, A, C, D]) { pos.push(...p); nor.push(...n); } } return buffer(pos, nor); }
/** The rail or the cut edge as a run of points: every beam drawn along a hull follows one of these. */
export const along = (h, a, b, t, side, n, off = 0) => Array.from({ length: n + 1 }, (_, i) => h.at(lerp(a, b, i / n), t, side, off));
export const across = (h, s, n, off = 0) => Array.from({ length: n * 2 + 1 }, (_, i) => { const u = i / n - 1; return h.at(s, Math.max(0.0001, u * u * 0.35 + Math.abs(u) * 0.65), u < 0 ? -1 : 1, off); });
/** Short beams end to end along a run of points, each running on a little into the next. One flat colour from end to end: where two of them share a face it must not matter which one the card draws. */
export function run(f, color, pts, t, o = {}) { o = { ao: 0, ...o }; for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], e = o.lap ?? 0.06, d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d) || 1, k = e / l; f.beam(color, a[0] - d[0] * k, a[1] - d[1] * k, a[2] - d[2] * k, b[0] + d[0] * k, b[1] + d[1] * k, b[2] + d[2] * k, t, o); } }

/** A frame that sits on the skin of an upturned hull: +z straight out of her side, +y up it. g: the hull's own frame. */
export function onSkin(g, h, s, t, side, off = 0.02) { const p = h.at(s, t, side, off), n = h.normal(s, t, side); return g.sub(p[0], p[1], p[2], Math.atan2(n[0], n[2]), -Math.asin(clamp(n[1], -1, 1)), Math.PI); }

/** A wall that follows an outline [[x, z]...] from y0 up to y1, outside faces only. Colours: one hex. y0 may be a function of z, such as `under`. */
export function rampart(pts, y0, y1, closed = true) {
  const pos = [], nor = [], n = pts.length, Y = (p) => (typeof y0 === 'function' ? y0(p[1]) : y0); for (let i = 0; i < (closed ? n : n - 1); i++) { const a = pts[i], b = pts[(i + 1) % n], ex = b[0] - a[0], ez = b[1] - a[1], l = Math.hypot(ex, ez) || 1, q = [ez / l, 0, -ex / l], A = [a[0], Y(a), a[1]], B = [b[0], Y(b), b[1]], C = [b[0], y1, b[1]], D = [a[0], y1, a[1]]; for (const p of [A, C, B, A, D, C]) { pos.push(...p); nor.push(...q); } } return buffer(pos, nor);
}
/** How far up into an upturned hull the wall under her goes: a hand's breadth past the eave all the way along. Her rail sweeps down toward the bow, and a wall cut off level came out through the planks there. */
export const under = (h, d = 0.3) => (z) => { let a = 0, b = 1; for (let i = 0; i < 18; i++) { const m = (a + b) / 2; if (h.z(m, 1) < z) a = m; else b = m; } return h.high(a) - d; };
/** Flat sheet of cut glass: a round window of coloured panes between leads. kind picks the pattern. Faces +z, one metre across the radius. Returns [{ g, c }] so that each pane is its own colour. */
export function rosette(kind, pick) {
  const out = [], tri = (pts, c) => { const pos = [], nor = []; for (let i = 2; i < pts.length; i++) for (const p of [pts[0], pts[i - 1], pts[i]]) { pos.push(p[0], p[1], 0); nor.push(0, 0, 1); } out.push({ g: buffer(pos, nor), c }); }, P = (a, q) => [Math.cos(a) * q, Math.sin(a) * q], arc = (a0, a1, q, n) => Array.from({ length: n + 1 }, (_, i) => P(lerp(a0, a1, i / n), q)), T = Math.PI * 2;
  if (kind === 0) { tri(arc(0, T, 0.3, 10).slice(0, 10), pick(0)); for (let i = 0; i < 6; i++) { const a = (i / 6) * T + 0.5, g = 0.05; tri([...arc(a + g, a + T / 6 - g, 0.95, 3), ...arc(a + g * 1.8, a + T / 6 - g * 1.8, 0.4, 2).reverse()], pick(1 + (i % 2))); } }
  else if (kind === 1) for (let i = 0; i < 4; i++) { const a = i * T / 4 + T / 8; tri([P(a + T / 8, 0.09), ...arc(a + 0.06, a + T / 4 - 0.06, 0.94, 4)], pick(i % 3)); }
  else if (kind === 2) { const Y = [-1, -0.42, 0.02, 0.44, 1]; for (let k = 0; k < 4; k++) { const y0 = Y[k] + 0.035, y1 = Y[k + 1] - 0.035, w = (y) => Math.sqrt(Math.max(0, 0.9 - y * y)); const pts = []; for (let i = 0; i <= 4; i++) { const y = lerp(y0, y1, i / 4); pts.push([w(y), y]); } for (let i = 4; i >= 0; i--) { const y = lerp(y0, y1, i / 4); pts.push([-w(y), y]); } tri(pts, pick(k % 3)); } }
  else { tri(arc(0, T, 0.44, 10).slice(0, 10), pick(0)); for (let i = 0; i < 8; i++) { const a = (i / 8) * T; tri([...arc(a + 0.05, a + T / 8 - 0.05, 0.95, 2), ...arc(a + 0.09, a + T / 8 - 0.09, 0.54, 1).reverse()], pick(1 + (i % 3 === 0 ? 1 : 0))); } }
  return out;
}
const ROSE = new Map();
/** A porthole on a frame's local +z face: brass ring, bolts, coloured glass. r in metres. */
export function porthole(kit, f, x, y, z, r, { ry = 0, rx = 0, rz = 0, kind = 1, c = [0, 1, 2], ring = BRASS, bolts = 6, ink = true } = {}) {
  const g = f.sub(x, y, z, ry, rx, rz), key = kind + '|' + c.join(); let R = ROSE.get(key); if (!R) ROSE.set(key, (R = rosette(kind, (i) => GLASS[c[i % c.length]])));
  g.cyl(0x2b2a30, r * 0.98, 0.03, 0, 0, 0.012, Math.PI / 2, 0, 0, { n: r > 0.4 ? 12 : 9, ink: false }); const s = g.on(kit.stain || kit.pane); for (const q of R) s.add(q.g, q.c, 0, 0, 0.04, 0, 0, 0, r, r, 1, { ink: false, ao: 0 });
  g.add(geo.ring(r > 0.4 ? 12 : 9, 0.15), ring, 0, 0, 0.035, 0, 0, 0, r, r, r * 0.9, { ink: ink && r > 0.3, ao: 0.05 }); if (bolts && r > 0.3) for (let i = 0; i < bolts; i++) { const a = (i / bolts) * 6.283 + 0.3; g.add(geo.octa(), 0xf0c877, Math.cos(a) * r, Math.sin(a) * r, 0.035 + r * 0.13, 0, 0, 0, 0.04, 0.04, 0.03, { ink: false }); }
  return g;
}
/** Boards filling a hull's cross-section at station s, cut to its curve: the front of a house that was sawn out of a ship. It stands on height `base` at depth z, ridge at the top, facing +z (or -z with back). */
export function bulkhead(f, h, s, base, z, colors, { n = 8, seed = 1, inset = 0.14, back = false } = {}) {
  const r = rng(seed), H = h.high(s) - h.low(s), half = (y) => Math.max(0.03, h.half(s, clamp(1 - y / H)) - inset), sheet = (y0, y1, off, c) => { const R = []; for (let i = 0; i <= 3; i++) { const y = lerp(y0, y1, i / 3); R.push([half(y), base + y]); } const P = [...R, ...R.slice().reverse().map(([x, y]) => [-x, y])], pos = [], nor = []; for (let i = 2; i < P.length; i++) for (const p of back ? [P[0], P[i], P[i - 1]] : [P[0], P[i - 1], P[i]]) { pos.push(p[0], p[1], z + off); nor.push(0, 0, back ? -1 : 1); } f.add(buffer(pos, nor), c, 0, 0, 0, 0, 0, 0, 1, 1, 1, { ink: false, ao: 0 }); }, k = back ? -1 : 1, T = H * 0.992;
  for (let i = 0; i < 4; i++) sheet((i / 4) * T, ((i + 1) / 4) * T, 0, 0x4a3c34); for (let i = 0; i < n; i++) { const a = (i / n) * T, b = ((i + 1) / n) * T; sheet(a + 0.012, b - 0.012, k * (0.01 + r() * 0.01), colors[(i + (r() < 0.25 ? 1 : 0)) % colors.length]); }
}
/** The outline of a hull's rail seen from above, `inn` metres inside it: [x, z] up the right side from station a to b and back down the left. */
export function outline(h, a, b, n, inn = 0) { const L = []; for (let i = 0; i <= n; i++) { const s = lerp(a, b, i / n); L.push([Math.max(0.03, h.half(s, 1) - inn), h.z(s, 1) - inn * 0.7 * smooth(0.8, 1, s)]); } return [...L, ...[...L].reverse().map(([x, z]) => [-x, z])].filter((p, i, A) => !i || Math.hypot(p[0] - A[i - 1][0], p[1] - A[i - 1][1]) > 0.08); }

/** Shade sail between three or four points in the world: hemmed, roped at the corners, patched where it tore. */
export function shadeSail(kit, P, color, { sag = 0.7, stripe = null, patch = null, seed = 1, n = 7 } = {}) {
  const f = kit.shade.frame(0, 0, 0), pos = [], col = [], A = new THREE.Color(color), S = new THREE.Color(stripe ?? color), H = new THREE.Color(color).multiplyScalar(0.72), Q = patch ? new THREE.Color(patch) : null, r = rng(seed), quad = P.length === 4, ph = [Math.floor(1 + r() * (n - 3)), Math.floor(1 + r() * (n - 3))], sw = [];
  const at = (u, v) => { const o = new THREE.Vector3(); if (quad) { o.set(0, 0, 0).addScaledVector(P[0], (1 - u) * (1 - v)).addScaledVector(P[1], u * (1 - v)).addScaledVector(P[2], u * v).addScaledVector(P[3], (1 - u) * v); const mid = 16 * u * (1 - u) * v * (1 - v), cx = (P[0].x + P[2].x) / 2, cz = (P[0].z + P[2].z) / 2, pull = 0.10 * (4 * u * (1 - u) * (1 - 4 * v * (1 - v)) + 4 * v * (1 - v) * (1 - 4 * u * (1 - u))); o.x += (cx - o.x) * pull; o.z += (cz - o.z) * pull; o.y -= sag * mid; return [o, mid]; } const w = 1 - u - v, mid = 27 * u * v * w, e = 4 * Math.max(u * v, v * w, u * w) * (1 - mid) * 0.16; o.addScaledVector(P[0], w).addScaledVector(P[1], u).addScaledVector(P[2], v); const cx = (P[0].x + P[1].x + P[2].x) / 3, cz = (P[0].z + P[1].z + P[2].z) / 3; o.x += (cx - o.x) * e; o.z += (cz - o.z) * e; o.y -= sag * mid; return [o, mid]; };
  const tri = (a, b, c, k) => { for (const [q, m] of [a, b, c]) { pos.push(q.x, q.y, q.z); col.push(k.r, k.g, k.b); sw.push(m); } };
  for (let i = 0; i < n; i++) for (let j = 0; j < (quad ? n : n - i); j++) { const u = i / n, v = j / n, d = 1 / n, edge = quad ? !i || !j || i === n - 1 || j === n - 1 : !i || !j || i + j >= n - 1, k = Q && i === ph[0] && j === ph[1] ? Q : edge ? H : stripe !== null && (quad ? i : i + j) % 2 ? S : A, a = at(u, v), b = at(u + d, v), c = at(u, v + d); tri(a, c, b, k); if (quad || i + j < n - 1) { const e = at(u + d, v + d); tri(b, c, e, k); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); { const N = g.attributes.normal; for (let i = 0; i < N.count; i++) if (N.getY(i) < 0) N.setXYZ(i, -N.getX(i), -N.getY(i), -N.getZ(i)); }
  const key = new Map(); for (let i = 0; i < sw.length; i++) key.set(pos.slice(i * 3, i * 3 + 3).map((q) => q.toFixed(3)).join(), sw[i]); f.add(g, color, 0, 0, 0, 0, 0, 0, 1, 1, 1, { ink: false, ao: 0, sway: (x, y, z) => key.get([x, y, z].map((q) => q.toFixed(3)).join()) ?? 0 });
  for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; if (quad) { const pt = (u, v) => at(u, v)[0], E = [[(t) => pt(t, 0)], [(t) => pt(1, t)], [(t) => pt(1 - t, 1)], [(t) => pt(0, 1 - t)]][i][0]; let o = E(0); for (let k = 1; k <= 8; k++) { const q = E(k / 8); kit.lines.seg(o, q, 0x5a4a38); o = q; } } else { const E = [(t) => at(t, 0)[0], (t) => at(1 - t, t)[0], (t) => at(0, 1 - t)[0]][i]; let o = E(0); for (let k = 1; k <= 8; k++) { const q = E(k / 8); kit.lines.seg(o, q, 0x5a4a38); o = q; } } }
}
/** A mast stood in the ground to hang things from. Returns its head. */
export function pole(kit, x, z, h, { c = OAK, r = 0.13, cap = BRASS, lean = 0, ry = 0, y = kit.y(x, z) } = {}) { const f = (kit.slim || kit.solid).frame(x, y, z, ry, 0, lean); f.cyl(c, r, h + 0.6, 0, h / 2 - 0.3, 0, 0, 0, 0, { n: 7, taper: 0.72 }); f.cyl(IRON, r * 1.25, 0.16, 0, 0.5, 0, 0, 0, 0, { n: 7, ink: false }); f.cyl(IRON, r * 0.95, 0.12, 0, h - 0.4, 0, 0, 0, 0, { n: 7, ink: false }); f.ball(cap, r * 0.95, r * 0.95, r * 0.95, 0, h + 0.04, 0, { d: 1 }); kit.phys.cyl({ x, z, r: r + 0.06, y0: y - 1, y1: y + h, surface: 'wood' }); return f.point(0, h - 0.3, 0); }
/** Wind-bells on a rope from a to b. */
export function bellrope(kit, a, b, n, { sag = 0.8, s = 0.4, seed = 1 } = {}) { const r = rng(seed * 7 + 3), p = new THREE.Vector3(), ry = Math.atan2(b.x - a.x, b.z - a.z); kit.lines.rope(a, b, sag, 14, 0x4a3c2c); for (let i = 0; i < n; i++) { const t = (i + 0.5) / n; p.lerpVectors(a, b, t); p.y -= sag * 4 * t * (1 - t) + 0.02; kit.bells.push([p.clone(), s * (0.75 + r() * 0.5), ry]); } }
/** A ship's lantern on a davit: the street lamps of Drydock. */
export function davit(kit, x, z, ry = 0, { h = 3.1, y = kit.y(x, z), c = 0, lit = true } = {}) {
  const f = (kit.slim || kit.solid).frame(x, y, z, ry); f.cyl(IRON, 0.17, 0.32, 0, 0.14, 0, 0, 0, 0, { n: 7 }); f.cyl(IRON, 0.07, h - 0.5, 0, (h - 0.5) / 2, 0, 0, 0, 0, { n: 6 }); let p = [0, h - 0.56, 0]; for (const q of [[0, h - 0.18, 0.06], [0, h + 0.06, 0.3], [0, h + 0.1, 0.62], [0, h - 0.04, 0.86]]) { f.beam(IRON, ...p, ...q, 0.1, { round: true }); p = q; } f.box(IRON, 0.03, 0.2, 0.03, 0, h - 0.14, 0.84, 0, 0, 0, { ink: false });
  const g = f.sub(0, h - 0.56, 0.84); g.cone(BRASS, 0.24, 0.2, 0, 0.34, 0, 0, 0, 0, { n: 8 }); g.cyl(BRASS, 0.2, 0.06, 0, 0.24, 0, 0, 0, 0, { n: 8, ink: false }); g.cyl(BRASS, 0.2, 0.08, 0, -0.2, 0, 0, 0, 0, { n: 8 }); g.on(kit.pane).cyl(0xffffff, 0.15, 0.42, 0, 0.02, 0, 0, 0, 0, { n: 8 }); for (let i = 0; i < 4; i++) { const a = i * 1.5708 + 0.785; g.box(IRON, 0.03, 0.42, 0.03, Math.cos(a) * 0.17, 0.02, Math.sin(a) * 0.17, 0, 0, 0, { ink: false }); } g.on(kit.stain).add(geo.ring(8, 0.2), GLASS[c], 0, 0.02, 0, Math.PI / 2, 0, 0, 0.165, 0.165, 0.2, { ink: false, ao: 0 });
  const o = g.point(0, 0, 0); if (lit) kit.lamps.push(o); kit.halos.push({ p: o, c: 0xffb45a, s: 2.2, night: true }); kit.phys.cyl({ x, z, r: 0.15, y0: y - 1, y1: y + h, surface: 'stone' });
}
