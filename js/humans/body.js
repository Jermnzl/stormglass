// Garments, hair and anatomy built on the kit. Every helper only adds coloured, weighted surfaces to one Sculpt.
import * as THREE from 'three';
import { V, sm, lerp, D, Sculpt, at, table } from './kit.js';
import { Head, Face, SIDE_ON } from './face.js';
import { flapped } from './iron.js';

const SIDES = [['L', 1], ['R', -1]], TAU = Math.PI * 2, UP = V(0, 1, 0);
/** Darker (k < 1, a touch cooler or warmer) or lighter (k > 1) version of a colour, keeping it as rich as it was. */
export const shade = (hex, k) => { const c = new THREE.Color(hex), h = {}; c.getHSL(h); c.setHSL(k < 1 ? (h.h + (h.h > 0.1 && h.h < 0.66 ? 0.02 : -0.015) + 1) % 1 : h.h, Math.min(1, h.s * (k < 1 ? 1.08 : 1)), Math.min(0.97, h.l * k)); return c.getHex(); };
const SOLE = table([[-1, 0.9], [-0.35, 0.84], [0.3, 1.04], [0.7, 1.06], [1, 1]]), INSTEP = table([[0, 0.8], [0.12, 1], [0.32, 1.1], [0.5, 0.88], [0.68, 0.72], [0.85, 0.66], [1, 0.42]]);

export class Body {
  constructor(rig, skin) {
    this.r = rig; this.d = rig.d; this.s = new Sculpt(rig); this.skin = skin; const d = this.d, hq = rig.quality !== 'low';
    this.hq = hq; this.head = new Head({ y: d.chin, z: d.headZ, hd: d.hd, fw: d.fw || 1, jaw: d.jaw || 0 });
    this.wTorso = (p) => { const a = sm(d.waistY - 0.05, d.waistY + 0.05, p.y), b = sm(d.chestY - 0.06, d.chestY + 0.05, p.y), c = sm(d.neckY - 0.012, d.neckY + 0.03, p.y), e = sm(d.chin - 0.012, d.chin + 0.03, p.y); return [['hips', 1 - a], ['spine', a * (1 - b)], ['chest', b * (1 - c)], ['neck', c * (1 - e)], ['head', e]]; };
    const an = d.arm * D; this.dir = { L: V(Math.sin(an), -Math.cos(an), 0), R: V(-Math.sin(an), -Math.cos(an), 0) };
    this.wArm = (q) => (p) => { const s = V().copy(p).sub(rig.abs['arm' + q]).dot(this.dir[q]), a = sm(-0.05, 0.04, s), b = sm(d.up - 0.045, d.up + 0.04, s), c = sm(d.up + d.fo - 0.012, d.up + d.fo + 0.016, s), e = 1 - Math.abs(2 * b - 1); return [['sh' + q, 1 - a], ['arm' + q, a * Math.max(0, 1 - 2 * b)], ['elb' + q, a * e], ['fore' + q, Math.max(0, 2 * b - 1) * (1 - c)], ['hand' + q, c]]; };
    this.wLeg = (q) => (p) => { const a = sm(d.hipY + 0.06, d.hipY - 0.07, p.y), b = sm(d.kneeY + 0.055, d.kneeY - 0.045, p.y), c = sm(d.ankY + 0.035, d.ankY - 0.01, p.y); return [['hips', 1 - a], ['leg' + q, a * (1 - b)], ['shin' + q, b * (1 - c)], ['foot' + q, c]]; };
  }
  /** Skin weights for a coat skirt. Each half has a hinged flap of bone before and behind that lifts with its own thigh and hangs from the knee, so striding legs lift the cloth instead of coming through it. Under the glider the back lies flat.
   *  own: +1/-1 for the left/right half of a vented back, 0 for a coat in one piece. */
  wCoat(own = 0) {
    const { d, r } = this; if (!r.bones.cfL) {
      for (const [q, s] of SIDES) for (const [n, z] of [['cf', 1], ['cb', -1]]) { r.joint(n + q, 'hips', s * d.hipX, d.hipY, 0); r.joint(n + q + '2', n + q, s * d.hipX, d.kneeY, 0.06 * z); }
      r.tick((_t, _dt, { bones: b, cloakK = 0, deepK = 0, time }) => { const z = 1 - 0.92 * cloakK, wet = deepK * (1 + 0.25 * Math.sin(time * 1.3)); for (const [q] of SIDES) { const L = b['leg' + q].rotation, T = L.x, K = T + b['shin' + q].rotation.x, f = Math.max(-2.7, Math.min(T, 0)), g = Math.max(-0.7, Math.min(K, 0)), h = z * Math.min(0.95, Math.max(K, 0) * 0.75), a = Math.max(z * Math.min(0.9, Math.max(T, 0)), h * 0.35), F = b['cf' + q], B = b['cb' + q]; F.rotation.x = f - 0.07 * wet; F.rotation.z = B.rotation.z = L.z; if (wet) { F.rotation.z += (q === 'L' ? 0.07 : -0.07) * wet; B.rotation.z += (q === 'L' ? 0.08 : -0.08) * wet; } b['cf' + q + '2'].rotation.x = Math.max(g, f * 0.35) - f; B.rotation.x = a - 0.34 * cloakK + 0.2 * wet; b['cb' + q + '2'].rotation.x = h - a; } if (!r.bones.skF) flapped(r, b); });
    }
    return (p, t, a) => {
      const sn = Math.sin(a), f = sm(-0.4, 0.4, Math.cos(a)), u = sm(d.hipY + 0.1, d.hipY - 0.1, p.y), v = sm(d.kneeY + 0.08, d.kneeY - 0.08, p.y), c = 0.2 * sm(0, 0.6, t), L = lerp(0.5 + 0.5 * Math.max(-1, Math.min(1, sn * 2)), own || (f > 0.5 ? Math.sign(sn) : 0) ? ((own || sn) > 0 ? 1 : 0) : 0.5 + 0.5 * Math.max(-1, Math.min(1, sn * 2)), own && f < 0.5 ? sm(0.1, 0.4, t) : 1), w = [['hips', 1 - u], ['coat', u * c]];
      for (const [q] of SIDES) { const k = u * (1 - c) * (q === 'L' ? L : 1 - L); w.push(['cf' + q, k * f * (1 - v)], ['cf' + q + '2', k * f * v], ['cb' + q, k * (1 - f) * (1 - v)], ['cb' + q + '2', k * (1 - f) * v]); } return w;
    };
  }
  /** Skin weights for a long dress. Two hinged flaps of bone, before and behind, follow whichever leg pushes furthest, so knees and heels stay inside; below the knee the cloth hangs. */
  wDress() {
    const { d, r } = this; if (!r.bones.skF) {
      for (const [n, z] of [['skF', 1], ['skB', -1]]) { r.joint(n, 'hips', 0, d.hipY, 0); r.joint(n + '2', n, 0, d.kneeY, 0.07 * z); }
      r.tick((_t, _dt, { bones: b, deepK = 0, time }) => { const wet = deepK * (1 + 0.25 * Math.sin(time * 1.3)), L = b.legL.rotation.x, R = b.legR.rotation.x, l = L + b.shinL.rotation.x, q = R + b.shinR.rotation.x, f = Math.max(-2.7, Math.min(L, R, 0)), g = Math.max(-0.8, Math.min(L < R ? l : q, 0)), a = Math.min(0.9, Math.max(L, R, 0)), h = Math.min(1, Math.max(l, q, 0) * 0.85); b.skF.rotation.x = f; b.skF2.rotation.x = Math.max(g, f * 0.3) - f; b.skF2.position.y -= 0.38 * Math.max(0, -f - 2.1); /* sitting: room for the knees */ b.skB.rotation.x = Math.max(a, h * 0.45); b.skB2.rotation.x = h - b.skB.rotation.x; if (wet) { b.skF.rotation.x -= 0.07 * wet; b.skB.rotation.x += 0.1 * wet; b.skF.scale.x = b.skB.scale.x = 1 + 0.1 * wet; } flapped(r, b); });
    }
    return (p, t, a) => { const f = sm(-0.4, 0.4, Math.cos(a)), u = sm(d.hipY + 0.09, d.hipY - 0.1, p.y), v = sm(d.kneeY + 0.08, d.kneeY - 0.08, p.y), c = 0.16 * sm(0, 0.6, t); return [['hips', 1 - u], ['coat', u * c], ['skF', u * (1 - c) * f * (1 - v)], ['skF2', u * (1 - c) * f * v], ['skB', u * (1 - c) * (1 - f) * (1 - v)], ['skB2', u * (1 - c) * (1 - f) * v]]; };
  }
  y(t) { return lerp(this.d.hipY, this.d.neckY, t); }
  /** Run fn and return the stretch of surface it added, so that strap(), stud(), belt() and panel() can lie on it. */
  part(fn) { const a = this.s.mark(); fn(); return [a, this.s.mark()]; }
  /** Where a line from outside meets a garment. q: [azimuth deg, y] straight in toward the axis, or a rough [x, y, z] aimed at the middle of the chest. */
  spot(q, over, [ax, az] = [0, 0]) {
    if (q.length === 2) { const a = q[0] * D, d = V(-Math.sin(a), 0, -Math.cos(a)); return this.s.probe(V(ax, q[1], az).addScaledVector(d, -0.7), d, over); }
    const p = V(...q), c = V(p.x * 0.4, Math.min(p.y, this.d.shY - 0.05), -0.005), d = V().copy(c).sub(p).normalize(); return this.s.probe(V().copy(c).addScaledVector(d, -0.7), d, over);
  }
  // ------------------------------------------------------------ things that lie on cloth and move exactly as it moves
  /** Band of leather, cloth or braid along a path of spots. w: half width, th: thickness. */
  strap(path, { over, axis, w = 0.014, th = 0.007, n = path.length * 2, col, lift = 0, ink, taper } = {}) {
    const cv = new THREE.CatmullRomCurve3(path.map((q) => (q.length === 2 ? V(q[0], q[1] * 100, 0) : V(...q))), false, 'centripetal'), rows = [];
    for (let i = 0; i < n; i++) { const g = cv.getPoint(i / (n - 1)), h = this.spot(path[0].length === 2 ? [g.x, g.y / 100] : [g.x, g.y, g.z], over, axis); if (h) rows.push(h); }
    if (rows.length < 2) return this; const m = rows.length;
    rows.forEach((h, i) => { h.T = V().copy(rows[Math.min(m - 1, i + 1)].p).sub(rows[Math.max(0, i - 1)].p).normalize(); }); rows.forEach((h) => { h.N = V().copy(h.n).addScaledVector(h.T, -h.n.dot(h.T)).normalize(); h.S = V().crossVectors(h.T, h.N); });
    const R = [rows[0], ...rows, rows[m - 1]], X = [-1, -0.8, 0.8, 1];
    this.s.grid(m + 2, 4, (i, j) => { const h = R[i], up = i && i <= m && (j === 1 || j === 2), k = taper ? taper(Math.min(m - 1, Math.max(0, i - 1)) / (m - 1)) : 1; return V().copy(h.p).addScaledVector(h.S, X[j] * w * k).addScaledVector(h.N, up ? lift + th : lift - 0.003); }, { closed: false, out: (i, j) => (j === 1 || j === 2 ? R[i].n : null), col: typeof col === 'function' ? (i) => col(i) : col, w: (p, i) => R[i].w, ink }); return this;
  }
  /** Belt or band all the way round at height y (number or (azimuth) => height). twist > 0 slants the colours like rope. */
  belt(y, { over, axis, w = 0.018, th = 0.008, n = 16, col, twist = 0, ink, round = 0.82 } = {}) {
    const Y = typeof y === 'function' ? y : () => y, X = [1, round, -round, -1], H = [-0.003, th, th, -0.003], hits = X.map((x, i) => Array.from({ length: n }, (_, j) => { const a = (j + twist * i) / n * 360; return this.spot([a, Y(a * D) + x * w], over, axis); }));
    this.s.grid(4, n, (i, j) => { const h = hits[i][j] || hits[1][j] || hits[2][j]; return V().copy(h.p).addScaledVector(h.n, H[i]); }, { col, ink, out: (i, j) => (i === 1 || i === 2 ? (hits[i][j] || hits[1][j] || hits[2][j]).n : null), w: (p, i, j) => (hits[i][j] || hits[1][j] || hits[2][j]).w }); return this;
  }
  /** Button, rivet or gem: a low dome sitting flat on the surface. r: radius or [across, up]. */
  stud(q, r, col, { over, axis, flat = 0.6, a = 7, b = 2, lift = -0.001, ink = true, layer } = {}) {
    const h = this.spot(q, over, axis); if (!h) return this; const [rx, ry] = Array.isArray(r) ? r : [r, r];
    const X = V().crossVectors(UP, h.n).normalize(), Z = V().crossVectors(X, h.n), m = new THREE.Matrix4().makeBasis(X, h.n, Z).scale(V(rx, Math.min(rx, ry) * flat, ry)).setPosition(h.p.addScaledVector(h.n, lift));
    this.s.prim(new THREE.SphereGeometry(1, a, b, 0, TAU, 0, Math.PI / 2), { m, col, w: h.w, ink, layer }); return this;
  }
  /** Buckle or plate: a flat box lying on the surface. size: [width, height, thickness] */
  plate(q, [w, h, t], col, { over, axis, w: bone, ink = true, lift = 0, turn = 0 } = {}) {
    const p = this.spot(q, over, axis); if (!p) return this; const X = V().crossVectors(UP, p.n).normalize(), Y = V().crossVectors(p.n, X);
    this.s.prim(new THREE.BoxGeometry(w, h, t), { m: new THREE.Matrix4().makeBasis(X, Y, p.n).multiply(at(0, 0, 0, 0, 0, turn)).setPosition(p.p.addScaledVector(p.n, lift + t * 0.3)), col, w: bone || p.w, ink }); return this;
  }
  /** Pocket, flap, patch or bib that hugs what is under it. nu rows, nv columns; guide(u, v): u across, v up, both 0..1 -> spot. Its rim is tucked in, so it gets a clean ink edge.
   *  th: thickness, a number or (u, v)->number; col: hex or (row, column, edge)->hex; bind: share of the size taken by the first and last row and column, for a bound edge. */
  panel(nu, nv, guide, { over, axis, th = 0.0095, col, ink, w, bind = 0 } = {}) {
    const c = (i, n) => { i = Math.min(n - 1, Math.max(0, i - 1)); return !bind ? i / (n - 1) : i === 0 ? 0 : i === n - 1 ? 1 : bind + (i - 1) / (n - 3 || 1) * (1 - 2 * bind); }, H = []; for (let i = 0; i < nu + 2; i++) for (let j = 0; j < nv + 2; j++) H.push(this.spot(guide(c(j, nv), c(i, nu)), over, axis));
    if (H.some((h) => !h)) return this; const M = nv + 2, up = H.map((_, k) => { const i = (k / M) | 0, j = k % M; return i && j && i <= nu && j <= nv ? (typeof th === 'function' ? th(c(j, nv), c(i, nu)) : th) : -0.003; });
    // flat facets cut corners over a round body: feel the garment between the points and stand clear of it
    for (let i = 1; i < nu; i++) for (let j = 1; j < nv; j++) for (const [x, y] of [[0.5, 0.5], [0.5, 0], [0, 0.5], [0.5, 1], [1, 0.5]]) {
      const Q = [i * M + j, i * M + j + 1, (i + 1) * M + j, (i + 1) * M + j + 1], W = [(1 - x) * (1 - y), x * (1 - y), (1 - x) * y, x * y], h = this.spot(guide(lerp(c(j, nv), c(j + 1, nv), x), lerp(c(i, nu), c(i + 1, nu), y)), over, axis); if (!h) continue;
      const m = V(); let t = 0; Q.forEach((q, k) => { m.addScaledVector(V().copy(H[q].p).addScaledVector(H[q].n, up[q]), W[k]); t += up[q] * W[k]; }); const miss = Math.min(0.012, t - 0.0015 - m.sub(h.p).dot(h.n)); if (miss > 0) Q.forEach((q, k) => { if (W[k]) up[q] += miss; });
    }
    this.s.grid(nu + 2, nv + 2, (i, j) => { const k = i * M + j; return V().copy(H[k].p).addScaledVector(H[k].n, up[k]); }, { closed: false, out: (i, j) => H[i * (nv + 2) + j].n, col: typeof col === 'function' ? (i, j) => { const e = bind ? 1 : 0; return col(i - 1, j - 1, i <= e || j <= e || i >= nu - e || j >= nv - e); } : col, w: w ? (p) => w(p) : (p, i, j) => H[i * (nv + 2) + j].w, ink }); return this;
  }
  /** Belt pouch with a flap, standing off the surface at a spot. size: [half width, half height, depth] */
  pouch(q, [w, h, t], { over, axis, col, flap = shade(col, 1.3), metal, drop = 0, bone } = {}) {
    const p = this.spot(q, over, axis); if (!p) return this; if (bone) p.w = bone; const N = V(p.n.x, 0, p.n.z).normalize(), X = V().crossVectors(UP, N), c = V().copy(p.p).addScaledVector(N, t * 0.4), sg = (x, e) => Math.sign(x) * Math.pow(Math.abs(x), e); c.y -= drop;
    const P = (x, y, z) => V().copy(c).addScaledVector(X, x).addScaledVector(N, z).add(V(0, y, 0)), R = [[-1, 0, 0], [-1, 0.78, 0.7], [-0.84, 1, 1], [0.1, 1, 1.05], [0.9, 0.96, 0.9]];
    this.s.grid(R.length, 8, (i, j) => { const a = (j + 0.5) / 8 * TAU; return P(sg(Math.sin(a), 0.6) * w * R[i][1], h * R[i][0], sg(Math.cos(a), 0.6) * t / 2 * R[i][2]); }, { col, w: p.w });
    const F = [[1.0, -0.45], [1.1, 0.1], [0.98, 0.62], [0.35, 0.66], [-0.12, 0.6], [-0.14, 0.5]]; this.s.grid(F.length, 4, (i, j) => { const x = [-1, -0.75, 0.75, 1][j], e = i > 3 && (j === 1 || j === 2) ? -0.16 : 0, k = j === 0 || j === 3 ? 0.03 : 0; return P(x * w * 1.07, h * (F[i][0] + e) - k * h, t * F[i][1] - (j === 0 || j === 3 ? t * 0.1 : 0)); }, { closed: false, col: flap, w: p.w, out: (i) => (i < 2 ? UP : N) });
    if (metal) { const e = P(0, -0.1 * h, t * 0.66); this.s.prim(new THREE.SphereGeometry(1, 6, 3), { m: at(e.x, e.y, e.z, 0, Math.atan2(N.x, N.z), 0, 0.0085, 0.0085, 0.005), col: metal, w: p.w, ink: false }); }
    return this;
  }
  /** Hood lying down on the back: a soft bowl with its lining showing, tapering round the neck to the collar. bone: a springy bone it flaps on. */
  hood({ col, lining, rim = lining, r = 0.088, size = 1, y = this.d.neckY, z = -0.014, bone, span = 2.05 }) {
    const L = [[-0.002, -0.012], [0.03, 0.03], [0.058, 0.08], [0.08, 0.06], [0.1, -0.004], [0.094, -0.068], [0.04, -0.106]], nu = this.hq ? 12 : 9;
    this.s.grid(nu, L.length, (i, j) => { const f = lerp(-span, span, i / (nu - 1)), e = Math.pow(Math.max(0, Math.cos(f * Math.PI / 2 / (span + 0.12))), 0.85), peak = Math.exp(-((f / 0.5) ** 2)), [q, h] = L[j], a = Math.PI + f, R = r + (lerp(-0.006 + 0.006 * Math.sin(j), q, e) + (j === 4 || j === 5 ? 0.012 * peak : 0)) * size; return V(Math.sin(a) * R * 1.08, y + (lerp(-0.012 + 0.006 * Math.cos(j), h, e) - (j > 3 ? 0.026 * peak : 0)) * size, z + Math.cos(a) * R); },
      { noInk: (i, j) => j < 2 || j === L.length - 1, col: (i, j) => (j < 2 ? lining : j === 2 ? rim : col), w: (p, i) => { const e = Math.pow(Math.max(0, Math.cos(lerp(-span, span, i / (nu - 1)) * Math.PI / 2 / span)), 1.2); return bone ? [['chest', 1 - 0.85 * e], [bone, 0.85 * e]] : 'chest'; } }); return this;
  }
  /** Second layer worn over a garment, all the way round, with a shaped top edge: overalls, a corselet, a hip wrap. az: azimuths in degrees (closer together where the edge turns), top(a) and bottom(a): heights. bind: width of the bound top edge. */
  layer(az, { over, bottom, top, rows = 6, th = 0.009, col, trim, bind = 0.015 }) {
    const H = Array.from({ length: rows + 1 }, (_, i) => az.map((a) => { const t = top(a), b = bottom(a); return this.spot([a, i >= rows - 1 ? t : i === rows - 2 ? t - bind : lerp(b, t - bind, i / (rows - 2))], over); }));
    this.s.grid(rows + 1, az.length, (i, j) => V().copy(H[i][j].p).addScaledVector(H[i][j].n, i === rows ? -0.003 : th), { out: (i, j) => H[i][j].n, w: (p, i, j) => H[i][j].w, col: (i) => (i >= rows - 2 ? trim : col) }); return this;
  }
  // ------------------------------------------------------------ body
  /** rows [t, rx, rz, cz]; t 0 = hip joint, 1 = neck base */
  torso(rows, o = {}) { this.s.stack(rows.map(([t, a, b, c]) => [this.y(t), a, b, c || 0]), { n: 12, w: this.wTorso, sq: 0.92, cap: [0, 1], ...o }); return this; }
  neck(r = 0.046, col = shade(this.skin, 0.82)) { const d = this.d; this.s.tube([[0, d.neckY - 0.045, -0.018], [0, d.neckY + 0.02, d.headZ * 0.3 - 0.012], [0, d.chin + 0.05, d.headZ - 0.014], [0, d.chin + 0.1, d.headZ - 0.026]], [r * 1.25, r, r, r * 1.06], { n: 10, w: this.wTorso, col, cap: [0, 0], ink: false }); return this; }
  /** brow: height where the shadow of the hair starts (1 = none), a number or a function of azimuth in degrees; bare: model the back of the skull too (no hair cap over it) */
  headShape({ nose = 0.03, ears = true, brow = 0.66, stubble, earY = 0.4, bare = false } = {}) {
    const h = this.head, ys = [...SIDE_ON.map((q) => q[0]), 0.63, 0.72, 0.87], tip = ys.indexOf(0.235) + 1, n = this.hq ? 18 : 14, skin = this.skin, dk = shade(skin, 0.88), B = typeof brow === 'function' ? brow : () => brow;
    const st = stubble ? (i, j) => ys[i + 1] <= 0.2 && Math.cos((j + 0.5) / n * TAU) > -0.2 : () => false;
    this.s.grid(ys.length + 1, n, (i, j) => { const a = j / n * TAU, p = h.surf(a, i ? ys[i - 1] : 0); if (!i) { p.x = 0; p.z = h.z + 0.27 * h.hd; } if (j === 0 && i === tip) { p.z += nose * 1.3 * h.hd; } if (j === 0 && i === tip + 1) p.z += nose * 0.45 * h.hd; return p; }, { w: 'head', nrm: h.ball, noInk: (i, j) => i > tip + 2 || Math.cos((j + 0.5) / n * TAU) < -0.4, col: (i, j) => { if (i && st(i - 1, j)) return stubble; let a = (j + 0.5) / n * 360; if (a > 180) a -= 360; if (!bare && i > tip + 1 && Math.abs(a) > 115) return null; return i && (ys[i - 1] + ys[Math.min(ys.length - 1, i)]) / 2 >= B(a) ? dk : skin; } });
    if (ears) for (const [, s] of SIDES) this.ear(s, earY); return this;
  }
  /** Outer shell, dark hollow and lobe. */
  ear(s, y = 0.4, k = 1) {
    const h = this.head, p = h.surf(s * 90 * D, y), e = h.hd * k, m = at(p.x - s * 0.003, p.y, p.z - 0.008, -0.14, s * -0.42, s * -0.1);
    this.s.grid(4, 8, (i, j) => { const a = j / 8 * TAU, r = [1, 1.06, 0.72, 0.5][i], x = [0, 0.032, 0.044, 0.02][i] * e, lobe = Math.cos(a) < 0 ? 0.86 : 1; return V(s * x, Math.cos(a) * 0.108 * e * r, Math.sin(a) * 0.068 * e * r * lobe * (Math.cos(a) < 0 ? 0.8 : 1)).applyMatrix4(m); }, { col: (i) => (i === 2 ? shade(this.skin, 0.72) : this.skin), w: 'head', noInk: (i) => i > 1 });
    this.s.grid(2, 8, (i, j) => { const a = j / 8 * TAU, r = i ? 0 : 0.5; return V(s * 0.02 * e, Math.cos(a) * 0.108 * e * r, Math.sin(a) * 0.068 * e * r).applyMatrix4(m); }, { col: shade(this.skin, 0.72), w: 'head', ink: false, out: () => V(s, 0, 0.4) }); return this;
  }
  /** Palm, thumb and four fingers with a natural bend, so the same hand reads open, relaxed and as a fist. The knuckles sit on the curl/point pivots.
   *  wrist: how far it reaches up the sleeve, unless a bare forearm is there already; tips(length): colour of a finger, or a function of how far along it, for ink and burns. */
  hand(q, { col = this.skin, glove = false, cuff, size = 1.06, wrist = this.bare?.[q] ? 0.02 : 0.06, tips } = {}) {
    const s = q === 'L' ? 1 : -1, r = this.r, d = this.d, k = d.hand * size, h = r.abs['hand' + q], u = this.dir[q], ca = Math.cos(d.arm * D), sa = Math.sin(d.arm * D), P = (a, z = 0, x = 0) => V().copy(h).addScaledVector(u, a * k).add(V(-s * x * ca * k, -x * sa * k, z * k)), g = k * (glove ? 1.1 : 1), H = 'hand' + q, kn = 0.074 / size;
    this.s.tube([P(-wrist), P(0.004, 0.001), P(0.034, 0.001), P(kn - 0.006, 0, 0.001)], [[0.017 * g, 0.021 * g], [0.0175 * g, 0.026 * g], [0.019 * g, 0.035 * g], [0.0155 * g, 0.0365 * g]], { n: 8, col, w: (p, i) => (i ? H : this.bare?.[q] ? [[H, 0.6], ['fore' + q, 0.4]] : 'fore' + q), cap: [0, 1], capLen: 0.6 });
    for (const [z, l, b] of [[0.0262, 0.058, 'point'], [0.0088, 0.066, 'curl'], [-0.0088, 0.061, 'curl'], [-0.0258, 0.049, 'curl']]) { const e = kn - 0.008; const m = 0.105 / size - e, j = (x) => P(e + x, z * 1.03, 0.0005); this.s.tube([P(e, z, -0.002), j(m - 0.009), j(m + 0.008), P(e + l, z * 1.01, 0.012)], [[0.0112 * g, 0.0106 * g], [0.0106 * g, 0.0101 * g], [0.0099 * g, 0.0096 * g], [0.0074 * g, 0.0076 * g]], { n: 5, col: tips ? tips(l) : col, w: (p, i) => [b + q, b + q, b + q + '2', b + q + '2'][i], cap: [0.8, 1], capLen: 0.8 }); }
    this.s.tube([P(0.004, 0.018, 0.002), P(0.036, 0.041, 0.01), P(0.073, 0.0435, 0.024)], [0.0142 * g, 0.0128 * g, 0.008 * g], { n: 5, col, w: (p, i) => (i ? 'thumb' + q : [[H, 0.6], ['thumb' + q, 0.4]]), cap: [0, 1], capLen: 0.8 });
    if (cuff) this.s.lathe(h, u, V(0, 0, 1), [[-0.052 * k, 0.028 * k], [-0.056 * k, 0.034 * k], [-0.03 * k, 0.034 * k], [-0.004 * k, 0.031 * k], [0, 0.024 * k]], { n: 8, col: cuff, w: 'fore' + q }); return this;
  }
  hands(o) { this.hand('L', o); this.hand('R', o); return this; }
  /** Bare forearm from `from` (metres down the arm) to the wrist. */
  forearm(q, { from = this.d.up * 0.9, r = [0.04, 0.042, 0.024], col = this.skin } = {}) { (this.bare ||= {})[q] = true; const d = this.d, a = this.r.abs['arm' + q], u = this.dir[q], P = (x) => V().copy(a).addScaledVector(u, x), L = d.up + d.fo; this.s.tube([P(from), P(Math.max(from + 0.02, d.up)), P(d.up + d.fo * 0.32), P(L - d.fo * 0.22), P(L - 0.004)], [r[0], r[0], r[1], lerp(r[1], r[2], 0.7), r[2]], { n: this.hq ? 8 : 6, col, w: this.wArm(q), cap: [0, 0] }); return this; }
  /** r: [shoulder, upper, elbow, fore, cuff] radii; end: how far down the forearm (0..1.1). Ends in a turned-back cuff, or a plain hem with a dark inside. */
  sleeve(q, { r = [0.062, 0.058, 0.05, 0.046, 0.05], end = 0.98, col, cuff, cuffLen = 0.16, inset = 0.05, lift = 0.008, n = 8, band, lining, puff = 1.02, fat = 1.2 } = {}) {
    const s = q === 'L' ? 1 : -1, d = this.d, a = this.r.abs['arm' + q], u = this.dir[q], P = (x) => V().copy(a).addScaledVector(u, x), L = d.up + d.fo, e = end * L, c0 = e - (cuff ? cuffLen * d.fo : 0), in_ = lining ?? shade(cuff || col, 0.42);
    const rows = [[0.002, r[0] * 0.985], [0.05, r[0] * puff], [d.up * 0.55, r[1]]]; const elbow = c0 > d.up * 1.12; if (elbow) { rows.push([d.up - 0.04, r[2] * 1.03], [d.up - 0.003, r[2] * 1.05], [d.up + 0.035, r[2]]); if (c0 > d.up + d.fo * 0.7) rows.push([lerp(d.up, L, 0.45), r[3]]); }
    const pts = [V(a.x - s * inset, a.y + lift, a.z), ...rows.map(([x]) => P(x)), P(c0)], rad = [r[0] * 0.9, ...rows.map((x) => x[1]), r[4]], m = pts.length; if (!cuff) { pts.push(P(c0 + 0.001)); rad.push(r[4] * 0.8); }
    this.s.tube(pts, rad, { n: this.hq ? n : 6, w: this.wArm(q), cap: [0.4, cuff ? 0 : -0.8], col: (i) => (!cuff && i >= m ? in_ : band ? band(elbow && i > 4 ? i - 1 : i) : col) });
    if (cuff) this.s.lathe(a, u, V(0, 0, 1), [[c0 + 0.004, r[4] * 0.9], [c0 - 0.002, r[4] * (fat - 0.02)], [e - 0.004, r[4] * (fat + 0.02)], [e + 0.003, r[4] * (fat - 0.12)], [e - 0.02, r[4] * (fat - 0.26)], [e - 0.024, 0]], { n: this.hq ? n + 1 : 6, noInk: (i) => i > 2, col: (i) => (i > 2 ? in_ : typeof cuff === 'function' ? cuff(i) : cuff), w: (p) => this.wArm(q)(p).map(([n, v]) => [n === 'hand' + q ? 'fore' + q : n, v]) }); // a cuff stays with the forearm, however the wrist bends
    return this;
  }
  sleeves(o) { this.sleeve('L', o); this.sleeve('R', o); return this; }
  /** Trousers in one piece: seat, crotch and both legs, so nothing steps or gaps at the hip.
   *  top: waist [y, rx, rz, cz]; hip: [rx, rz, cz] at the widest; r: [thigh, knee, calf, end]; to: lowest point; low from height lowAt down; hem: open end with a dark inside; under: worn under a coat; lean: fewer facets, where little of them shows; stripe(column, row, leg): colours running down the leg. */
  trousers({ top, hip, r = [0.078, 0.056, 0.053, 0.045], to = 0.2, col, low, lowAt = 0, rise = 0.084, hem = false, seam, under = false, lean = false, stripe }) {
    const d = this.d, no = this.hq ? (lean ? 5 : 6) : 4, ni = this.hq && !lean ? 4 : 3, n = no + ni, hy = d.hipY - 0.01, yc = d.hipY - rise, [ty, ...T] = top, [hx, hz, hc = 0] = hip, wt = this.wTorso, bz = table([[d.ankY, -0.008], [lerp(d.ankY, d.kneeY, 0.55), -0.012], [d.kneeY - 0.03, 0.002], [d.kneeY + 0.05, 0.01], [d.hipY, 0]]);
    const rows = [[ty, 0, ...T], [lerp(ty, hy, 0.5), 0, lerp(T[0], hx, 0.62), lerp(T[1], hz, 0.62), lerp(T[2] || 0, hc, 0.6)], [hy, 0, hx, hz, hc], [yc + 0.006, 0, hx, hz * 0.99, hc]], leg = [[yc - 0.034, 0.55, r[0] * 1.02], [yc - 0.085, 1, r[0]], [d.kneeY + 0.075, 1, lerp(r[1], r[0], 0.22)], [d.kneeY + 0.02, 1, r[1]], [d.kneeY - 0.045, 1, r[1] * 0.98], [lerp(d.kneeY, d.ankY, 0.5), 1, r[2]]].filter((q, i, l) => q[0] > to + 0.025 && (!i || q[0] < l[i - 1][0] - 0.02)), C = rows.length - 1;
    leg.push([to, 1, to > d.kneeY ? r[1] : r[3]]); if (hem) leg.push([to + 0.001, 1, (to > d.kneeY ? r[1] : r[3]) - 0.011], [to + 0.03, 1, (to > d.kneeY ? r[1] : r[3]) - 0.013]); const all = [...rows, ...leg], M = all.length;
    for (const [q, s] of SIDES) {
      const wl = this.wLeg(q), o = q === 'L' ? 'R' : 'L';
      this.s.grid(M, n, (i, j) => {
        const [y, f] = all[i], th = j <= no ? Math.PI * j / no : Math.PI * (1 + (j - no) / ni), sn = Math.sin(th), cs = Math.cos(th), A = rows[Math.min(i, C)], p = V(sn > 0 ? s * A[2] * Math.pow(sn, 0.92) : 0, y, (A[4] || 0) + A[3] * cs); if (!f) { if (i === C && sn < 0) p.y += 0.012 * sn; return p; }
        const R = all[i][2], x = s * d.hipX * (1 + (1 - y / d.hipY) * 0.05); return p.lerp(V(x + s * R * sn, y, bz(y)[0] + R * 1.04 * cs), f);
      }, {
        nrm: (p, m) => { if (Math.abs(p.x) < 1e-6) { m.x = 0; m.normalize(); } }, noInk: (i) => (hem && i >= M - 2) || (under && i < C),
        col: (i, j) => (i < C && j >= no ? null : hem && i >= M - 2 ? shade(col, 0.4) : low && (all[i][0] + all[i + 1][0]) / 2 < lowAt ? low : stripe ? stripe(j, i, q) : seam && j === (no >> 1) - 1 && i > 0 ? seam : col),
        w: (p, i) => { const f = all[i][1], b = wl(p), up = b[0][1], g = f >= 1 ? 1 : lerp(sm(-0.04, 0.04, p.x * s), 1, sm(0, 0.6, f)), a = b[1][1], t = wt(p); return [['hips', up * t[0][1]], ['spine', up * (1 - t[0][1])], ['leg' + q, a * g], ['leg' + o, a * (1 - g)], b[2], b[3]]; },
      });
    } return this;
  }
  /** Rubber, leather or felt boot: shaft with an open top, rounded foot, welted sole with a heel. h: shaft top (m); r: [top, mid, ankle]; len: foot length.
   *  cuff: colour of a rolled or folded top; toe: colour of a toe cap; lace, strap: colour of laces or an ankle strap (with a stud of colour `metal`); lean: fewer facets, for small or half-hidden shoes. */
  boot(q, { h = 0.3, r = [0.066, 0.056, 0.047], col, sole = 0x1b1a22, cuff, fold, len = 0.262, wide = 0.047, toe, lace, strap, metal, tall = 0.078, shin = 1, lean = false } = {}) {
    const s = q === 'L' ? 1 : -1, d = this.d, x = s * d.hipX * 1.045, W = this.wLeg(q), hq = this.hq && !lean, F = 'foot' + q, z0 = -0.06, zc = z0 + len / 2, in_ = shade(col, 0.4), cz = -0.01, low = Math.min(d.ankY, h - 0.045); // a shoe that ends at the ankle
    const half = (u) => wide * Math.pow(Math.max(0, 1 - Math.abs(u) ** 2.7), 0.52) * SOLE(u)[0], cx = (u) => x + s * 0.009 * (u + 1); (this.r.sole ||= {})[q] = { len, x: cx, half, top: (u) => tall * INSTEP((u + 1) / 2)[0] }; // for whatever is strapped under it
    const lip = [[h - 0.034, 0], [h - 0.03, 0.8], [h + 0.002, 0.88]], shaft = this.part(() => this.s.stack([...(cuff ? [[h - 0.02, r[0], r[0] * 1.03, cz, x]] : [...lip.map(([y, k]) => [y, k * r[0], k * r[0], cz, x]), [h, r[0], r[0] * 1.03, cz, x]]), [lerp(h, low, 0.45), r[1] * shin, r[1] * 1.08 * shin, cz - 0.004, x], [low + 0.028, r[2], r[2] * 1.06, cz + 0.002, x], [0.045, r[2] * 1.02, r[2] * 1.12, cz + 0.006, x]], { n: hq ? 9 : 7, w: W, noInk: (i) => !cuff && i < 2, col: (i) => (!cuff && i < 3 ? (i < 2 ? in_ : shade(col, 0.8)) : col) }));
    if (cuff) this.s.stack((fold ? [[h - 0.022, 0], [h - 0.004, r[0] * 0.86], [h + 0.009, r[0] * 1.02], [h - 0.012, r[0] * 1.15], [h - fold, r[0] * 1.24], [h - fold - 0.004, r[0] * 1.06]] : [[h - 0.022, 0], [h - 0.004, r[0] * 0.84], [h + 0.014, r[0] * 1.02], [h + 0.004, r[0] * 1.2], [h - 0.03, r[0] * 1.24], [h - 0.044, r[0] * 1.04]]).map(([y, k]) => [y, k, k * 1.03, cz, x]), { n: hq ? 9 : 6, w: W, col: (i) => (i < 1 ? shade(cuff, 0.4) : cuff), noInk: (i) => i < 2 });
    // foot
    const Z = [0, 0.07, 0.26, 0.44, 0.64, 0.82, 0.95, 1], nv = hq ? 7 : 5;
    this.s.grid(Z.length, nv, (i, j) => { const u = Z[i] * 2 - 1, a = (j / (nv - 1) - 0.5) * Math.PI, top = tall * INSTEP(Z[i])[0], sn = Math.sin(a); return V(cx(u) + Math.sign(sn) * Math.pow(Math.abs(sn), 0.72) * half(u) * 0.97, 0.018 + (top - 0.018) * Math.pow(Math.max(0, Math.cos(a)), 0.72), zc + u * len / 2 * 0.985); }, { closed: false, w: F, col: (i) => (toe && i >= 4 ? toe : col) });
    // sole: welt, heel block, raised arch, a little toe spring
    const m = hq ? 12 : 8, K = [0.9, 1.05, 1.03, 0], under = (z) => (z < 0.3 ? 0 : z < 0.48 ? 0.009 : z > 0.9 ? 0.006 : 0);
    this.s.grid(4, m, (i, j) => { const a = (j + 0.5) / m * TAU, u = Math.cos(a), z = (u + 1) / 2; return V(cx(u) + Math.sign(Math.sin(a)) * half(u * 0.995) * K[i], i < 2 ? 0.0215 : under(z), zc + u * len / 2 * (i === 3 ? 0.97 : 1.012)); }, { w: F, noInk: (i) => i === 0, col: (i) => (i === 2 ? shade(sole, 0.8) : sole) });
    const ax = { over: shaft, axis: [x, cz] }; if (lace) for (let i = 0; i < 4; i++) { const y = lerp(d.ankY + 0.035, h - 0.035, i / 3); this.strap([[-50, y - 0.004], [0, y + 0.006], [50, y - 0.004]], { ...ax, w: 0.006, th: 0.009, n: 5, col: lace, ink: false }); }
    if (strap) { const y = d.ankY + 0.03; this.belt((a) => y + 0.012 * Math.cos(a), { ...ax, w: 0.0095, th: 0.008, n: hq ? 9 : 7, col: strap }); this.stud([s * 74, y + 0.004], 0.0125, metal, { over: shaft, axis: [x, cz], lift: 0.007, ink: false }); }
    return this;
  }
  boots(o) { this.boot('L', o); this.boot('R', o); return this; }
  /** Plain stocking for under a long skirt. */
  stockings(col, r = 0.038, top = this.d.hipY - 0.12) { const d = this.d; for (const [q, s] of SIDES) { const x = s * d.hipX * 1.03; this.s.tube([[x, top, 0], [x, d.kneeY, 0.004], [x, lerp(d.kneeY, d.ankY, 0.5), -0.008], [x, d.ankY, -0.008]], [r * 1.3, r * 1.1, r * 1.05, r * 0.9], { n: 6, col, w: this.wLeg(q), cap: [0, 0] }); } return this; }
  /** Coat skirt or dress from waist to hem. r0, r1: [rx, rz] at waist and hem; gap: half opening in radians (0 = closed all round, for dresses).
   *  trim: bound edges; pipe: a line of this colour above the hem; vent: opens at the back, each half following its own leg; fold: depth of `folds` soft pleats, none within `calm` degrees of the front (for aprons); split: colour of the edges of the vent, where the trim would draw a stripe down the back. */
  skirt({ from, to, r0, r1, col, trim, pipe, lining, gap = 0.16, gap1 = gap * 2.2, rows = 6, n = 16, hem, belly = 0.06, col2, cz = 0, cz1 = cz, sq, vent = false, border = [0.035, 0.07], th = 0.011, fold = 0, folds = 7, calm = 0, split }) {
    const y0 = from ?? this.d.waistY, R = (t) => { const e = Math.pow(t, 0.8), b = belly * Math.sin(Math.min(1, t * 2.2) * Math.PI) * 0.2; return [lerp(r0[0], r1[0], e) + b, lerp(r0[1], r1[1], e) + b, lerp(cz, cz1, t)]; }, Y = (t, a) => lerp(y0, to, t) + (hem ? hem(a, t) * t * t : 0), in_ = lining ?? shade(col, 0.6), wob = fold ? (t, a) => fold * sm(0.05, 1, t) * Math.sin(a * folds) * (calm ? sm(Math.cos(calm * 0.7 * D), Math.cos(calm * D), Math.cos(a)) : 1) : undefined;
    if (!gap) { // closed: down the outside, round the hem, a little way up the inside
      const T = [...Array.from({ length: rows }, (_, i) => (trim ? (i === rows - 1 ? 1 : i / (rows - 2) * (1 - border[1])) : i / (rows - 1))), 1, 0.7], w = this.wDress(); this.s.grid(rows + 2, n, (i, j) => { const t = T[i], a = j / n * TAU, r = R(t), o = (wob?.(t, a) || 0) - (i >= rows ? th : 0), x = (v) => Math.sign(v) * Math.pow(Math.abs(v), sq || 1); return V((r[0] + o) * x(Math.sin(a)), Y(t, a), r[2] + (r[1] + o) * x(Math.cos(a))); }, { noInk: (i) => i >= rows, w: (p, i, j) => w(p, T[i], j / n * TAU), col: (i, j) => (i >= rows ? in_ : i === rows - 1 || (trim && i === rows - 2) ? trim ?? (col2 ? col2(1, 0) : col) : col2 ? col2((T[i] + T[i + 1]) / 2, (j + 0.5) / n * TAU) : col) }); return this;
    }
    const g = (t) => lerp(gap, gap1, t), ts = pipe && [...Array.from({ length: rows - 1 }, (_, i) => i / (rows - 2) * 0.83), 0.865, 1], base = { ts, rows: ts ? ts.length : rows, sq, th, wob, r: R, y: Y, border: trim ? border : undefined, col: (t, a, inner, edge) => (inner ? in_ : pipe && !edge && t > 0.835 ? pipe : trim && edge && t > 0.04 ? (split && t < 0.93 && Math.abs(a - Math.PI) < 0.5 ? split : trim) : col2 ? col2(t, a) : col) };
    if (!vent) this.s.shell({ ...base, n, gap: g, w: this.wCoat() }); else for (const s of [1, -1]) this.s.shell({ ...base, n: n / 2, border: trim ? [border[0] * 2, border[1]] : undefined, r: (t, a) => { const r = R(t), o = s > 0 ? 0.007 * sm(2.6, 3.1, a) : 0; return [r[0] + o, r[1] + o, r[2]]; }, span: (t) => (s > 0 ? [g(t), Math.PI + 0.06] : [Math.PI - 0.06, TAU - g(t)]), w: this.wCoat(s) }); return this;
  }
  /** Standing or folded collar around the neck */
  collar({ y0 = this.d.neckY - 0.03, y1 = this.d.neckY + 0.05, r0 = [0.085, 0.078], r1 = [0.082, 0.082], col, lining, trim, gap = 0.35, gap1 = gap, z = -0.012, flare = 0, n = 12, w = this.wTorso, rows = 4, hem, th = 0.012, at: az = 0 } = {}) {
    this.s.shell({ rows, n, th, at: az, gap: (t) => lerp(gap, gap1, t), border: trim ? [0.05, 0.2] : undefined, r: (t) => [lerp(r0[0], r1[0], t) + flare * t * t, lerp(r0[1], r1[1], t) + flare * t * t, z], y: (t, a) => lerp(y0, y1, t) + (hem ? hem(a) * t : 0), w: (p) => w(p).map(([b, q]) => [b === 'head' ? 'neck' : b, q]), col: (t, a, inner, edge) => (inner ? lining ?? shade(col, 0.6) : trim && edge ? trim : col) }); return this;
  }
  box(x, y, z, sx, sy, sz, col, w, rx = 0, ry = 0, rz = 0, o = {}) { this.s.prim(new THREE.BoxGeometry(sx, sy, sz), { m: at(x, y, z, rx, ry, rz), col, w, ...o }); return this; }
  ball(x, y, z, r, col, w, o = {}) { const q = Array.isArray(r) ? r : [r, r, r]; this.s.prim(new THREE.SphereGeometry(1, o.a || 7, o.b || 5), { m: at(x, y, z, o.rx || 0, o.ry || 0, o.rz || 0, ...q), col, w, ...o }); return this; }
  ring(x, y, z, r, t, col, w, o = {}) { this.s.prim(new THREE.TorusGeometry(r, t, o.a || 4, o.b || 14), { m: at(x, y, z, o.rx ?? Math.PI / 2, o.ry || 0, o.rz || 0, 1, o.sy || 1, o.sz || 1), col, w, ...o }); return this; }
  /** small hand-cast bell hanging from (x,y,z) */
  bell(x, y, z, k, col, w, dark = shade(col, 0.45)) { this.s.lathe(V(x, y, z), V(0, -1, 0), V(0, 0, 1), [[0, 1e-5], [0.05, 0.4], [0.4, 0.55], [0.8, 0.68], [1.15, 1], [0.95, 0.6]].map((r) => r.map((v) => v * k)), { n: 8, col: (i) => (i > 3 ? dark : col), w }); this.ball(x, y - k * 1.18, z, k * 0.24, dark, w, { a: 5, b: 3, ink: false }); this.ring(x, y + k * 0.1, z, k * 0.16, k * 0.06, col, w, { rx: 0, a: 3, b: 7, ink: false }); return this; }
  // ------------------------------------------------------------ hair
  /** Skull cap down to line(a): height in head units. comb: depth of soft furrows, combs: how many round the head; tight: hugs the nape. */
  cap({ line, off = 0.05, edge = 0.012, col, dark = shade(col, 0.8), n = 18, rows = 6, w = 'head', top = 0.012, comb = 0, combs = n / 2, ink, tight = false }) {
    const h = this.head, m = this.hq ? n : 12; this.s.grid(rows, m, (i, j) => { const a = j / m * TAU, v = i / (rows - 1), y = lerp(1, line(a > Math.PI ? a - TAU : a), Math.pow(v, 0.85)); return h[tight ? 'skull' : 'hair'](a, y, lerp(off, edge, v * v) + (v < 0.1 ? top : 0) + comb * (0.5 + 0.5 * Math.cos(a * combs)) * Math.sin(Math.PI * Math.min(1, v * 1.2))); }, { w, ink, open: false, col: (i) => (i >= rows - 2 ? dark : col), nrm: (p, n2) => { n2.lerp(V().copy(p).sub(h.c).normalize(), 0.75).normalize(); } }); return this;
  }
  /** Hair combed back in tresses from the hairline to where it is gathered: one smooth surface with fine furrows. from, to: f (-1 her right .. 1 her left) -> [azimuth deg, y]; swell(f): how full it stands half-way. */
  combed({ from, to, n = 14, vs = [0, 0.03, 0.12, 0.25, 0.42, 0.61, 0.81, 1], off = 0.045, swell = () => 0.04, col, lo = shade(col, 0.88), hi = 0, up = 1, w = 'head' }) {
    const h = this.head, dir = ([a, y]) => h.hair(a * D, y).sub(h.c).normalize(); if (!this.hq) n = 10;
    const R = Array.from({ length: n * 2 }, (_, j) => { const e = ((j >> 1) + (j & 1 ? 0.8 : 0)) / (n - 0.2) * 2 - 1, f = Math.sign(e) * Math.abs(e) ** 1.45, H = dir(from(f)), T = dir(to(f)); return { f, H, T, M: V().copy(H).add(T).addScaledVector(V(0, 1, -0.25), up * (1 - f * f)).normalize() }; });
    this.s.grid(vs.length, n * 2, (i, j) => { const { f, H, T, M } = R[j], t = vs[i], u = V().addScaledVector(H, (1 - t) ** 2).addScaledVector(M, 2.4 * t * (1 - t)).addScaledVector(T, t * t).normalize(); return h.scalp(u, i ? off + swell(f) * Math.sin(Math.PI * Math.min(1, t + 0.1)) : 0); }, { closed: false, w, out: (i, j) => R[j].M, col: (i, j) => (j & 1 ? lo : hi && i === 2 && Math.abs(R[j].f) < 0.8 ? hi : col), nrm: (p, m) => m.lerp(V().copy(p).sub(h.c).normalize(), 0.55).normalize() }); return this;
  }
  /** Curved, tapering lock of hair that wraps the skull. pts: [azimuth deg, y, off] in head space, or Vector3 for free locks.
   *  w: half width, th: body, seg: facets across; hi: colour of the light band (between the heights ringY, or hiAt along the lock), drawn as a lens; loose: seen from inside too; bow: how much it wraps round the head; up: extra height, to stand above its neighbours; tight: hugs the nape; keen: its ink runs out to a point instead of a square end. */
  lock(pts, { w = 0.04, th = 0.016, n = 6, seg = 3, col, hi, hiAt = [0.3, 0.44], tip, tipAt = 0.72, bone = 'head', chain, start = 0.6, peak = 0.32, end = 0, round = 0.7, dark = shade(col, 0.72), out, ringY = [0.84, 0.765], ink, loose = !!chain, bow, up = 0, tight = false, keen = false } = {}) {
    const h = this.head, head = Array.isArray(pts[0]), P = pts.map((p) => (Array.isArray(p) ? h[tight ? 'skull' : 'hair'](p[0] * D, p[1], p[2] + up) : p)), cv = new THREE.CatmullRomCurve3(P, false, 'centripetal'), wrap = (bow ?? (head ? 1 : 0)) / (0.9 * h.hd);
    if (!this.hq) { n = Math.max(4, n - 2); seg = 2; } const ts = Array.from({ length: n }, (_, i) => i / (n - 1)); let lens = [-1, -1];
    if (hi && ringY && head) { let a, z; for (let q = 0; q <= 40; q++) { const y = (cv.getPoint(q / 40).y - h.y) / h.hd; if (a === undefined && y < ringY[0] && q) a = q / 40; if (z === undefined && y < ringY[1]) z = q / 40; } if (a !== undefined && z > a + 0.02 && z < 0.8) hiAt = [a, z]; }
    const put = (v, not) => { let b = 1; for (let i = 1; i < n - 1; i++) if ((i !== not && Math.abs(ts[i] - v) < Math.abs(ts[b] - v)) || b === not) b = i; ts[b] = v; return b; };
    if (tip) put(tipAt, -1); if (hi && n > 4) { const k = put(hiAt[0], -1); put(hiAt[1], k); } ts.sort((x, y) => x - y); if (hi && n > 4) lens = [ts.indexOf(hiAt[0]), ts.indexOf(hiAt[1])];
    const frame = (t) => { const c = cv.getPoint(t), T = cv.getTangent(t), N = V(c.x, (c.y - h.c.y) * (c.y > h.c.y ? 1 : 0.1), c.z - h.c.z).normalize(); if (out) N.lerp(out, 0.7).normalize(); N.addScaledVector(T, -N.dot(T)).normalize(); return { c, N, S: V().crossVectors(T, N), f: Math.max(0.004, t < peak ? lerp(start, 1, sm(0, peak, t)) : lerp(1, end, Math.pow((t - peak) / (1 - peak), 1.5))) }; };
    const rows = ts.map((t) => ({ ...frame(t), t })), X = seg === 2 ? [-1, 0, 1] : seg === 3 ? [-1, -0.5, 0.5, 1] : [-1, -0.58, 0, 0.58, 1], Hh = seg === 2 ? [0, 1, 0] : seg === 3 ? [0, 0.92, 0.92, 0] : [0, 0.76, 1, 0.76, 0];
    const tm = (hiAt[0] + hiAt[1]) / 2, bent = lens.map((i, k) => (i > 0 ? X.map((x) => frame(Math.max(0.01, Math.min(0.99, tm + (k ? 1 : -1) * (hiAt[1] - hiAt[0]) * 0.62 * (1 - Math.abs(x) ** 1.7))))) : null));
    const wF = chain ? (p, i) => { const t = rows[i].t * chain.length, k = Math.min(chain.length - 1, Math.floor(t)), f = sm(0.2, 0.8, t - k); return k ? [[chain[k - 1], 1 - f], [chain[k], f]] : [[bone, 1 - f], [chain[0], f]]; } : bone === 'head' && head ? (p, i) => { const f = rows[i].t ** 2; return [['head', 1 - f], ['mane', f]]; } : bone; // the tips hang from `mane`: iron.js
    const crown = head && pts[0][1] > 0.9; // locks start open at the crown: ink there would show from above as a dark hole in the hair
    this.s.grid(n, X.length, (i, j) => { const e = i > 0 ? lens.indexOf(i) : -1, q = e >= 0 ? bent[e][j] : rows[i], b = w * q.f * X[j]; return V().copy(q.c).addScaledVector(q.S, b).addScaledVector(q.N, Hh[j] * th * Math.min(1, q.f * 1.4) - b * b * wrap); }, {
      w: wF, hull: loose ? undefined : (i, j) => j === X.length - 1 && !(crown && !i), noInk: crown ? (i) => !i : undefined, ink, col: (i, j) => { const t = (rows[i].t + rows[i + 1].t) / 2; if (j === X.length - 1) return dark; if (tip && t > tipAt) return tip; if (hi && t > hiAt[0] && t < hiAt[1]) return hi; return col; },
      nrm: (p, m, i) => { m.lerp(V().copy(p).sub(h.c).normalize(), round).normalize(); if (keen && i === n - 1) m.lerp(cv.getTangent(1), 0.85).normalize(); } }); return this;
  }
  /** One loc or cornrow laid over the skull from the hairline [azimuth deg, y] to where the hair is tied [azimuth deg, y]. */
  row(from, to, { r = 0.016, n = 6, col, off = 0.03, ends = 0.06 } = {}) {
    const h = this.head, A = h.hair(from[0] * D, from[1], 0).sub(h.c), B = h.hair(to[0] * D, to[1], 0).sub(h.c), la = A.length(), lb = B.length(), ang = A.angleTo(B), P = [], R = []; A.normalize(); B.normalize();
    const size = (v) => h.hd / Math.sqrt((v.x / (0.402 * h.fw)) ** 2 + (v.y / 0.5) ** 2 + (v.z / (v.z > 0 ? 0.405 : 0.42)) ** 2);
    for (let i = 0; i < n; i++) { const t = i / (n - 1), v = V().addScaledVector(A, Math.sin((1 - t) * ang) / Math.sin(ang)).addScaledVector(B, Math.sin(t * ang) / Math.sin(ang)).normalize(), k = i === 0 ? la : i === n - 1 ? lb : size(v); P.push(V().copy(h.c).addScaledVector(v, k + (i === 0 ? off * 0.2 : lerp(off, ends, t)) * h.hd)); R.push(r * (i % 2 ? 1.06 : 0.92) * (i === 0 ? 0.8 : 1)); }
    this.s.tube(P, R, { n: 5, col, w: 'head', cap: [1, 0], front: V(1, 0, 0.01), nrm: (p, m) => m.lerp(V().copy(p).sub(h.c).normalize(), 0.35).normalize() }); return this;
  }
  /** Plait along a curve: overlapping lobes leaning in from left and right. out(p): which way the plait faces. */
  plait(cv, { r = 0.034, n = 11, col, from = 0, to = 1, taper = 0.35, w, out }) {
    const L = (to - from) * cv.getLength() / n * 2.1;
    for (let i = 0; i < n; i++) {
      const t = lerp(from, to, (i + 0.5) / n), c = cv.getPoint(t), T = cv.getTangent(t), F = out(c), sd = i % 2 ? 1 : -1; F.addScaledVector(T, -F.dot(T)).normalize(); const S = V().crossVectors(T, F), R = r * (1 - taper * t);
      const A = V().copy(T).addScaledVector(S, -sd * 0.55).normalize(), B = V().crossVectors(A, F).normalize(); // each lobe leans in toward the middle
      this.s.grid(4, 6, (k, j) => { const v = [0, 0.3, 0.68, 1][k], a = j / 6 * TAU, f = [0.25, 1, 0.92, 0.06][k]; return V().copy(c).addScaledVector(S, sd * R * 0.4).addScaledVector(A, (v - 0.5) * L).addScaledVector(B, Math.cos(a) * R * 0.7 * f).addScaledVector(F, Math.sin(a) * R * 0.78 * f); }, { col: i % 2 ? col : shade(col, 1.1), w });
    } return this;
  }
  /** Finish: skinned meshes plus the painted face. */
  done(face, key) { const m = this.s.build(this.r.root, { sphere: new THREE.Sphere(V(0, this.d.H * 0.52, 0), this.d.H * 0.95) }); this.r.meshes = m; this.r.tris = this.s.tris; if (face) this.r.face = new Face(this.r, this.head, face, key, this.r.quality); return this.r; }
}
