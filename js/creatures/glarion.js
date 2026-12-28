// Glarion, boss of chapter two: the lion that swallowed the noon.
import * as THREE from 'three';
import { glow } from '../core/toon.js';
import { Rig, wave, bump, ramp01, ease } from './rig.js';
import { Sculpt, blob, tube, sheet, plane, patch, stroke, mirror, settle, solid, halo, stand, stepping, stride, skim, touch, within, at } from './sulkie.js';

const C = { night: 0x1a1630, side: 0x2d2c52, sky: 0x4f8f9c, pale: 0xbfe9e6, ember: 0xb04a22, coal: 0x5b2030, bone: 0xffe3ae, gold: 0xffc04a, white: 0xfffbe8, nose: 0x54202c };
const TAU = Math.PI * 2, V = (x, y, z) => new THREE.Vector3(x, y, z), clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, k) => a + (b - a) * k;
const rnd = (n) => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };

/* ------- knapped glass: closed shapes through rings of points, one flat reflection to a facet ------- */
function loft(R, a, b) {
  const n = R[0].length, pos = [], id = []; for (const r of R) for (const p of r) pos.push(p.x, p.y, p.z);
  for (let i = 0; i < R.length - 1; i++) for (let j = 0; j < n; j++) { const p = i * n + j, q = i * n + (j + 1) % n, s = p + n, t = q + n; if (rnd(i * 31 + j * 7.3 + n) > 0.5) id.push(p, s, q, s, t, q); else id.push(p, s, t, p, t, q); }
  for (const [e, i] of [[a, 0], [b, R.length - 1]]) if (e) { const c = pos.length / 3; pos.push(...e); for (let j = 0; j < n; j++) { const p = i * n + j, q = i * n + (j + 1) % n; if (i) id.push(c, q, p); else id.push(c, p, q); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(id); return solid(g, 1e-5);
}
/** Limb through [x, y, z, across, along] stations with a jittered section, so no two facets are the same size. */
function limb(S, sides, seed, { rough = 0.07, up = [0, 0, 1], a = 0.5, b = 0.5 } = {}) {
  const P = S.map((s) => V(s[0], s[1], s[2])), U = V(...up), R = P.map((p, i) => {
    const t = P[Math.min(P.length - 1, i + 1)].clone().sub(P[Math.max(0, i - 1)]).normalize(), x = V().crossVectors(U, t).normalize(), y = V().crossVectors(t, x), [, , , rx, ry = rx] = S[i];
    return Array.from({ length: sides }, (_, j) => { const w = ((j + 0.5 * (i % 2)) / sides) * TAU, k = 1 + (rnd(seed + i * 17 + j * 5) - 0.5) * 2 * rough; return p.clone().addScaledVector(x, Math.cos(w) * rx * k).addScaledVector(y, Math.sin(w) * ry * k); });
  });
  const end = (i, j, k) => (k ? P[i].clone().addScaledVector(P[i].clone().sub(P[j]).normalize(), Math.min(S[i][3], S[i][4] ?? S[i][3]) * k).toArray() : null);
  const g = loft(R, end(0, 1, a), end(P.length - 1, P.length - 2, b)); g.R = R; return g;
}
/** A splinter: base point, direction, length, half width, half thickness, and which way its flat side looks. */
function shard(p, d, len, w, th, face = [0, 0, 1], bend = 0) {
  p = V(...p); d = V(...d).normalize(); const n = V(...face); n.addScaledVector(d, -n.dot(d)).normalize(); const s = V().crossVectors(d, n), at1 = (u, a, b) => p.clone().addScaledVector(d, len * u).addScaledVector(s, a * w).addScaledVector(n, b * th + bend * len * u * u);
  return loft([[at1(0, -0.7, 0), at1(0, 0, 0.8), at1(0, 0.7, 0), at1(0, 0, -0.8)], [at1(0.32, -1, 0), at1(0.36, 0.12, 1), at1(0.3, 0.92, 0), at1(0.34, 0, -1)]], at1(-0.12, 0, 0).toArray(), at1(1, 0.1, 0).toArray());
}
const HEART = V(0, 2.95, 0.2), GOLD = new THREE.Color(0xffa23c);
/** Colours for a shape of dark glass: the sky lies on its upper planes, night in its sides, and near the heart the fire shows through. */
function glassy(geo, { warm = 1, seed = 0, M } = {}) {
  const id = geo.index.array, P = geo.attributes.position.array, N = new Map(), a = V(), b = V(), c = V(), o = new THREE.Color(), q = new THREE.Color(), n = V(), p = V(), h = V();
  for (let t = 0; t < id.length; t += 3) { a.fromArray(P, id[t] * 3); b.fromArray(P, id[t + 1] * 3).sub(a); c.fromArray(P, id[t + 2] * 3).sub(a); n.crossVectors(b, c).normalize(); if (M) n.transformDirection(M); N.set(geo.src ? geo.src[t / 3] : t / 3, n.clone()); }
  return (x, y, z, src) => {
    const nn = N.get(src) || n, r = rnd(src * 1.7 + seed), up = clamp((nn.y - 0.05) / 0.75); p.set(x, y, z); if (M) p.applyMatrix4(M); h.subVectors(HEART, p); const d = h.length(); h.divideScalar(d || 1);
    const near = clamp(1 - (d - 0.8) / 2.1), lit = near ** 1.6 * clamp((nn.dot(h) + 0.12) / 0.8) * warm; // the light inside falls on whatever turns towards it
    o.set(C.night).lerp(q.set(C.side), 0.3 + 0.5 * r).lerp(q.set(C.sky), up * (0.6 + 0.16 * r)); o.lerp(q.set(C.coal), clamp(near * 1.6 - 0.75) * 0.7 * warm * (1 - 0.7 * up)); o.lerp(q.set(C.ember).lerp(GOLD, clamp(lit * 1.5 - 0.45)), clamp(lit * 1.7)); if (r > 0.965) o.lerp(q.set(C.pale), 0.4); return o;
  };
}

/** Where a ray from o along d first meets a pile of shapes: { p, n }, or null. */
function cast(geos, o, d) {
  let best = null, far = 1e9; const a = V(), b = V(), c = V(), n = V(), h = V(), e = V();
  for (const g of geos) { const P = g.attributes.position.array, id = g.index.array; for (let t = 0; t < id.length; t += 3) {
    a.fromArray(P, id[t] * 3); b.fromArray(P, id[t + 1] * 3).sub(a); c.fromArray(P, id[t + 2] * 3).sub(a); h.crossVectors(d, c); const det = b.dot(h); if (det < 1e-9) continue; e.subVectors(o, a); const u = e.dot(h) / det; if (u < 0 || u > 1) continue; n.crossVectors(e, b); const v = d.dot(n) / det; if (v < 0 || u + v > 1) continue; const k = c.dot(n) / det; if (k > 0 && k < far) { far = k; best = { p: o.clone().addScaledVector(d, k), n: V().crossVectors(b, c).normalize() }; } } }
  return best;
}
/** The corner of station i of a limb that looks most towards `dir`: [point, outward normal]. */
const corner = (R, i, dir) => { const r = R[i], c = r.reduce((m, p) => m.add(p), V()).divideScalar(r.length), d = V(...dir); let b = null, m = -1e9; for (const p of r) { const k = p.clone().sub(c).normalize().dot(d); if (k > m) { m = k; b = p; } } return [b.clone(), b.clone().sub(c).normalize()]; };

/* ------- things made of light: skinned meshes with attributes of their own ------- */
const kept = new Map();
/** make(put): put(bone, points, triangles, { name: [[...] per point] }). Built once per quality, shared by every copy. */
function light(s, key, make, mat) {
  let g = kept.get(key);
  if (!g) {
    const A = { position: [], normal: [], skinIndex: [], skinWeight: [] }, S = { position: 3, normal: 3, skinIndex: 4, skinWeight: 4 }, id = []; s._skeleton();
    make((bone, pts, tris, more = {}) => {
      const base = A.position.length / 3, W = Array.isArray(bone) ? s._weights({ chain: bone }) : ((b) => () => b)([s.names.indexOf(bone), 0, 1, 0]);
      pts.forEach((p, i) => { p = Array.isArray(p) ? V(...p) : p; const w = W(p); A.position.push(p.x, p.y, p.z); A.skinIndex.push(w[0], w[1], 0, 0); A.skinWeight.push(w[2], w[3], 0, 0); const n = more.normal?.[i] || [0, 0, 1]; A.normal.push(n.x ?? n[0], n.y ?? n[1], n.z ?? n[2]); for (const k in more) if (k !== 'normal') { const v = [].concat(more[k][i]); (A[k] ||= []).push(...v); S[k] = v.length; } });
      for (const t of tris) id.push(base + t[0], base + t[1], base + t[2]);
    });
    g = new THREE.BufferGeometry(); for (const k in A) g.setAttribute(k, k === 'skinIndex' ? new THREE.Uint16BufferAttribute(A[k], 4) : new THREE.Float32BufferAttribute(A[k], S[k])); g.setIndex(id); kept.set(key, g);
  }
  return s._add(g, mat);
}
/** Unlit material whose colour is worked out by a few lines of shader; U must hold uFlash, so that hits whiten the light too. vert may move `transformed`, frag must set `outgoingLight` (and may set diffuseColor.a). */
function shine(name, U, vary, vert, frag, opts) {
  const m = glow(0xffffff, opts);
  m.onBeforeCompile = (q) => { Object.assign(q.uniforms, U); q.vertexShader = q.vertexShader.replace('#include <common>', '#include <common>\n' + vary.replace(/@(\w+) (\w+)/g, 'attribute $1 $2; varying $1 v_$2')).replace('#include <begin_vertex>', '#include <begin_vertex>\n' + vary.replace(/[^@]*@(\w+) (\w+);[^@]*/g, 'v_$2 = $2; ') + vert).replace('#include <fog_vertex>', '#include <fog_vertex>\n' + (vary.includes('vV') ? 'vV = -mvPosition.xyz;' : '')); q.fragmentShader = q.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec4 uFlash;\n' + vary.replace(/attribute [^;]+;/g, '').replace(/@(\w+) (\w+)/g, 'varying $1 v_$2')).replace('#include <opaque_fragment>', frag + '\noutgoingLight = mix(outgoingLight, uFlash.rgb, uFlash.a);\n#include <opaque_fragment>'); };
  m.customProgramCacheKey = () => 'glarion-' + name; return m;
}
/** Clock angles of the twelve petals: noon at the top, five hours down one side and six down the other, with a gap under the chin. Closed (k = 1) the gap shuts. */
const hour = (i, arc, shut) => (i === 0 ? 0 : i < 6 ? -i / 5 * arc : (i - 5) / 6 * (arc + (Math.PI - arc) * shut));
// RHO: how far from the middle of the neck a petal is rooted. Inside the ruff: they grow out of him, one over the next, and do not hang in the air round his head
const REACH = (i) => (i === 0 ? 2.05 : 1.72 + 0.16 * Math.cos(hour(i, ARC, 0))), BROAD = (i) => (i === 0 ? 0.62 : 0.64), ARC = 2.5, RHO = 0.6;
const leafy = (v) => Math.pow(Math.sin(Math.PI * Math.pow(v, 0.88)), 0.8); // outline of a petal, root to tip

/* ------- where things are ------- */
const DROP = [0.72, 0.3, 0.52, 0.22, 0.44, 0.6, 0.38, 0.17, 0.56, 0.27, 0.48, 0.34], LIE = [[0.35, 3.9], [-1.4, 3.2], [-2.0, 2.2], [-2.25, 1.1], [-1.95, 0.1], [-1.8, -0.9], [1.5, 3.3], [2.05, 2.5], [2.3, 1.5], [2.0, 0.6], [2.25, -0.3], [1.75, -1.2]]; // when each petal lets go, and where it comes to rest
const PARTS = {}; // shapes the cracks run over, kept from the one time they are built
const HEAD = [0, 3.86, 1.72], HS = 1.12, onHead = (x, y, z) => [HEAD[0] + x * HS, HEAD[1] + y * HS, HEAD[2] + z * HS], HM = at(HEAD, [0, 0, 0], HS);
const lerpAt = (Z, A, z) => { let i = 0; while (i < Z.length - 2 && z < Z[i + 1]) i++; return mix(A[i], A[i + 1], ease(clamp((z - Z[i]) / (Z[i + 1] - Z[i])))); };
const BZ = [1.3, 0.85, 0.3, -0.35, -0.95, -1.5], TOP = [3.66, 3.98, 4.0, 3.78, 3.5, 3.36], BOT = [2.45, 2.0, 1.84, 1.92, 2.3, 2.56], WID = [0.5, 0.84, 0.92, 0.86, 0.62, 0.46];
/** The barrel of the chest: height z along it, angle a from the spine (0) to the breastbone (PI), out by `lift`. */
const barrel = (z, a, lift = 0) => { const t = lerpAt(BZ, TOP, z), b = lerpAt(BZ, BOT, z), w = lerpAt(BZ, WID, z), s = Math.sin(a), c = Math.cos(a); return V((w + lift) * Math.sign(s) * Math.abs(s) ** 0.86, (t + b) / 2 + ((t - b) / 2 + lift) * Math.sign(c) * Math.abs(c) ** 0.9, z); };

export function build({ quality = 'med' } = {}) {
  const rig = new Rig({ id: 'glarion', height: 5.4, radius: 2.6, durs: { idle: 4, walk: 1.7, run: 0.86, attack: 1.3, energy: 1.9, hurt: 0.75, faint: 3, happy: 2, appear: 2.5, sleep: 5 } }), s = new Sculpt(rig, quality);
  s.joint('hips', 'body', [0, 3.05, -2.1]).joint('loin', 'hips', [0, 3.2, -1.1]).joint('chest', 'loin', [0, 3.1, 0.25]).joint('fire', 'chest', HEART.toArray());
  s.joint('neck', 'chest', [0, 3.68, 0.95]).joint('head', 'neck', onHead(0, 0, -0.35)).joint('jaw', 'head', onHead(0, -0.36, 0.1));
  s.pair('earL', 'head', onHead(0.45, 0.46, -0.08)).pair('browL', 'head', onHead(0.36, 0.38, 0.55));
  s.pair('bladeL', 'chest', [0.6, 3.6, 0.45]).pair('foreL', 'bladeL', [0.82, 3.05, 0.6]).pair('foreL2', 'foreL', [0.95, 1.95, 0.24]).pair('foreL3', 'foreL2', [0.95, 0.5, 0.68]);
  s.pair('hindL', 'hips', [0.55, 2.95, -2.15]).pair('hindL2', 'hindL', [0.8, 1.96, -1.74]).pair('hindL3', 'hindL2', [0.76, 1.08, -2.72]).pair('hindL4', 'hindL3', [0.76, 0.32, -2.4]);
  const TAIL = s.chain('tail', 'hips', [[0, 3.14, -2.62], [0, 2.7, -3.15], [0, 2.2, -3.6], [0, 1.95, -4.15], [0, 2.25, -4.7]]);

  const MC = [0, 3.98, 1.36]; s.joint('mane', 'neck', MC); for (let i = 0; i < 12; i++) s.joint('petal' + i, 'mane', [MC[0] + Math.sin(hour(i, ARC, 0)) * RHO, MC[1] + Math.cos(hour(i, ARC, 0)) * RHO, MC[2]]);
  const EYE = [0.352, 0.185, 0.605], eF = [1, -1].map((q) => plane(onHead(EYE[0] * q, EYE[1], EYE[2]), -0.26, 0.42 * q, 0)); s.pair('eyeL', 'head', eF[0](0, 0, 0)).pair('pupL', 'eyeL', eF[0](0, 0, 0)).pair('lidL', 'head', eF[0](0, 0.235, 0));
  s.joint('maw', 'head', onHead(0, -0.42, 0.55));

  const body = s.skin(() => {
    const P = [], add = (geo, bone, o = {}) => { P.push({ geo, color: o.color ?? glassy(geo, { seed: P.length * 13, M: o.matrix, ...o.tone }), bone, flat: true, ...o }); };
    const both = (list) => P.push(...mirror(list.map(([geo, bone, o = {}], i) => ({ geo, color: o.color ?? glassy(geo, { seed: 100 + i * 17, M: o.matrix, ...o.tone }), bone, flat: true, ...o }))));
    // back: a saddle of thick glass, broken off along its lower edge
    add(PARTS.back = sheet((u, v) => barrel(1.12 - 2.25 * u, v * (1.12 + 0.12 * Math.sin(u * 23) + 0.1 * Math.sin(u * 9 + v)), 0.02 + 0.05 * (1 - Math.abs(v))), 0.09, 8, 6), 'chest', { chain: ['loin', 'chest'] });
    // breastbone
    add(limb([[0, 2.98, 1.34, 0.06], [0, 2.5, 1.36, 0.13, 0.1], [0, 2.08, 1.08, 0.17, 0.11], [0, 1.86, 0.5, 0.17, 0.1], [0, 1.88, -0.15, 0.13, 0.09], [0, 2.26, -0.98, 0.07]], 6, 5, { up: [1, 0, 0] }), 'chest', { chain: ['loin', 'chest'] });
    // ribs
    for (const q of [1, -1]) for (let i = 0; i < 6; i++) { const z = 1.12 - 0.38 * i, back = -0.18; add(tube(Array.from({ length: 6 }, (_, k) => { const u = k / 5, a = 0.95 + 1.95 * u; return barrel(z + back * Math.sin(u * Math.PI) + 0.12 * u, a * q, 0.03); }), (u) => 0.085 * (0.75 + 0.5 * Math.sin(u * Math.PI)), { seg: 6, sides: 4, flat: 0.75, up: [0, 0, 1], round: false }), 'chest', { chain: ['loin', 'chest'] }); }
    // loins and haunches
    add(PARTS.loin = limb([[0, 3.05, -0.75, 0.5, 0.36], [0, 3.0, -1.25, 0.42, 0.36], [0, 2.95, -1.8, 0.55, 0.46], [0, 2.98, -2.35, 0.56, 0.44], [0, 3.02, -2.66, 0.3, 0.28]], 9, 21, { up: [0, 1, 0], a: 0.2, b: 0.4 }), 'hips', { chain: ['loin', 'hips'] });
    // neck
    add(PARTS.neck = limb([[0, 3.45, 0.7, 0.62, 0.6], [0, 3.66, 1.08, 0.54, 0.56], [0, 3.82, 1.42, 0.48, 0.5]], 9, 31, { up: [0, 1, 0] }), 'neck', { chain: ['chest', 'neck'] });
    // forequarters
    both([
      [PARTS.shoulder = limb([[0.5, 3.92, 0.32, 0.22, 0.34], [0.84, 3.6, 0.5, 0.3, 0.5], [0.98, 3.1, 0.58, 0.32, 0.52], [1.0, 2.5, 0.44, 0.27, 0.4], [0.96, 1.95, 0.26, 0.2, 0.27]], 8, 41, { b: 0.3 }), 'foreL', { chain: ['bladeL', 'foreL'] }],
      [PARTS.forearm = limb([[0.95, 2.1, 0.22, 0.2, 0.26], [0.97, 1.65, 0.36, 0.24, 0.28], [0.96, 1.1, 0.52, 0.18, 0.2], [0.95, 0.55, 0.68, 0.17, 0.18]], 7, 47), 'foreL2'],
      [shard([0.98, 2.0, 0.1], [0.25, 0.35, -1], 0.5, 0.13, 0.06, [1, 0, 0]), 'foreL2'],
      [PARTS.thigh = limb([[0.48, 3.1, -2.16, 0.32, 0.5], [0.68, 2.6, -2.02, 0.34, 0.6], [0.78, 2.08, -1.85, 0.25, 0.42], [0.79, 1.6, -2.15, 0.16, 0.24], [0.76, 1.08, -2.7, 0.12, 0.15]], 8, 53, { b: 0.3 }), 'hindL', { chain: ['hips', 'hindL', 'hindL2', 'hindL3'] }],
      [limb([[0.76, 1.16, -2.74, 0.12, 0.15], [0.76, 0.72, -2.58, 0.11, 0.12], [0.76, 0.34, -2.4, 0.14, 0.14]], 6, 59), 'hindL3'],
      [shard([0.77, 1.12, -2.72], [0.2, 0.6, -1], 0.42, 0.1, 0.05, [1, 0, 0]), 'hindL3'],
      ...[['foreL3', 0.95, 0.68, 1.12], ['hindL4', 0.76, -2.4, 0.92]].flatMap(([b, x, z, k]) => [
        [limb([[x, 0.5 * k, z, 0.19 * k, 0.18 * k], [x, 0.3 * k, z + 0.24 * k, 0.32 * k, 0.2 * k], [x, 0.18 * k, z + 0.5 * k, 0.34 * k, 0.15 * k]], 7, 61, { up: [0, 1, 0] }), b],
        ...[-0.27, -0.09, 0.09, 0.27].flatMap((dx, i) => { const X = x + dx * k, o = Math.abs(dx) > 0.2 ? -0.07 : 0; return [
          [limb([[X, 0.24 * k, z + (0.44 + o) * k, 0.1 * k, 0.12 * k], [X + dx * 0.15 * k, 0.2 * k, z + (0.68 + o) * k, 0.115 * k, 0.13 * k], [X + dx * 0.22 * k, 0.1 * k, z + (0.84 + o) * k, 0.08 * k, 0.085 * k]], 5, 67 + i, { up: [0, 1, 0], rough: 0.03 }), b],
          [shard([X + dx * 0.22 * k, 0.12 * k, z + (0.86 + o) * k], [dx * 0.5, -0.32, 1], 0.27 * k, 0.05 * k, 0.05 * k, [1, 0, 0]), b, { color: C.gold }]]; })]),
    ]);
    // tail
    add(PARTS.tail = limb([[0, 3.1, -2.5, 0.17], [0, 2.7, -3.15, 0.13], [0, 2.2, -3.6, 0.1], [0, 1.95, -4.15, 0.08], [0, 2.25, -4.7, 0.07]], 6, 71, { up: [1, 0, 0] }), 'tail1', { chain: TAIL });
    for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU; add(shard([Math.cos(a) * 0.05, 2.27 + Math.sin(a) * 0.05, -4.7], [Math.cos(a) * 0.35, 0.75 + Math.sin(a) * 0.3, -0.7], 0.6, 0.11, 0.05, [Math.cos(a), Math.sin(a), 0]), 'tail5'); }

    // the ruff the petals grow out of: two rows of the same dark glass, swept back
    for (const [n, r, l, w, z, back] of [[13, 0.44, 0.92, 0.2, 0.06, 0.75], [12, 0.4, 0.78, 0.2, 0.2, 0.3]]) for (let i = 0; i < n; i++) { const a = ((i + 0.5) / n - 0.5) * 5.5, S = Math.sin(a), K = Math.cos(a); add(shard([MC[0] + S * r, MC[1] + K * r, MC[2] + z], [S, K, -back], l * (0.88 + 0.24 * rnd(i * 5.1 + n)), w, 0.07, [0, 0, 1]), 'mane'); }

    // the head, station by station from the nape to the nose: few planes, each one meant
    const ring = ([z, ...h]) => { const r = h.map(([x, y]) => V(x, y, z)); return r.concat(h.slice(1, -1).reverse().map(([x, y]) => V(-x, y, z))); }, HO = { matrix: HM };
    const H = [[-0.6, [0, 0.36], [0.2, 0.32], [0.36, 0.12], [0.38, -0.1], [0.3, -0.3], [0.14, -0.4], [0, -0.4]], [-0.2, [0, 0.58], [0.26, 0.55], [0.54, 0.28], [0.62, -0.05], [0.52, -0.34], [0.26, -0.47], [0, -0.48]],
      [0.25, [0, 0.55], [0.24, 0.56], [0.56, 0.34], [0.7, -0.02], [0.58, -0.34], [0.32, -0.44], [0, -0.44]], [0.5, [0, 0.4], [0.16, 0.43], [0.5, 0.34], [0.66, -0.05], [0.56, -0.32], [0.36, -0.42], [0, -0.42]], [0.64, [0, 0.28], [0.15, 0.3], [0.34, 0.1], [0.56, -0.1], [0.5, -0.32], [0.36, -0.42], [0, -0.42]],
      [0.94, [0, 0.11], [0.17, 0.13], [0.27, 0], [0.37, -0.14], [0.4, -0.3], [0.32, -0.42], [0, -0.42]], [1.2, [0, -0.03], [0.17, -0.01], [0.25, -0.1], [0.32, -0.2], [0.33, -0.33], [0.24, -0.42], [0, -0.4]], [1.3, [0, -0.1], [0.13, -0.09], [0.19, -0.16], [0.24, -0.24], [0.22, -0.33], [0.15, -0.39], [0, -0.37]]];
    add(PARTS.skull = loft(H.map(ring), [0, 0, -0.66], [0, -0.24, 1.32]), 'head', HO);
    const J = [[0.02, [0, -0.44], [0.36, -0.44], [0.42, -0.54], [0.28, -0.66], [0, -0.68]], [0.55, [0, -0.47], [0.32, -0.46], [0.35, -0.57], [0.24, -0.7], [0, -0.72]], [1.0, [0, -0.47], [0.21, -0.46], [0.25, -0.56], [0.19, -0.72], [0, -0.74]], [1.2, [0, -0.47], [0.13, -0.46], [0.17, -0.56], [0.13, -0.72], [0, -0.74]]];
    add(loft(J.map(ring), [0, -0.54, -0.05], [0, -0.6, 1.25]), 'jaw', HO);
    add(loft([[V(-0.19, 0.02, 1.22), V(0.19, 0.02, 1.22), V(0.08, -0.22, 1.28), V(-0.08, -0.22, 1.28)], [V(-0.15, -0.02, 1.39), V(0.15, -0.02, 1.39), V(0.04, -0.2, 1.42), V(-0.04, -0.2, 1.42)]], [0, -0.1, 1.2], [0, -0.09, 1.43]), 'head', { matrix: HM, color: C.nose });
    both([
      [PARTS.lip = limb([[0.17, -0.24, 0.98, 0.1, 0.12], [0.2, -0.26, 1.16, 0.18, 0.17], [0.16, -0.26, 1.33, 0.15, 0.13]], 7, 91, { up: [0, 1, 0], rough: 0.03, a: 0.3, b: 0.35 }), 'head', HO], // the two halves of the lip
      [limb([[0.08, 0.34, 0.64, 0.05, 0.06], [0.3, 0.42, 0.6, 0.08, 0.1], [0.54, 0.36, 0.4, 0.06, 0.08]], 5, 95, { up: [0, 1, 0], a: 0.8, b: 2.4, rough: 0.03 }), 'browL', HO],
      [sheet((u, v) => eF[0](v * (0.2 + 0.075 * u), 0.235 - (0.17 - 0.05 * v * v) * u - 0.035 * v, 0.04 + 0.05 * Math.sin(u * 2.2) * (1 - 0.6 * v * v)), 0.012, 3, 4), 'lidL', { color: 0x2f5a68 }],
      ...[[[0.54, 0.1, -0.12], [0.5, -0.12, -0.9], 0.52, 0.15], [[0.6, -0.1, 0.02], [0.72, -0.5, -0.62], 0.7, 0.17], [[0.55, -0.32, 0.12], [0.45, -0.95, -0.36], 0.66, 0.16]].map(([p, d, l, w]) => [shard(p, d, l, w, 0.06, [0.4, 0.5, 1]), 'head', HO]),
      [shard([0.23, -0.32, 1.2], [0.1, -1, -0.02], 0.36, 0.06, 0.06, [0, 0, 1]), 'head', { matrix: HM, color: C.bone }],
      [shard([0.14, -0.52, 1.13], [0.12, 1, 0.12], 0.26, 0.045, 0.045, [0, 0, 1]), 'jaw', { matrix: HM, color: C.bone }],
      [shard([0.1, -0.7, 0.92], [0.12, -0.8, 0.1], 0.3, 0.08, 0.05, [0, 0, 1]), 'jaw', HO],
    ]);
    add(shard([0, -0.7, 1.1], [0, -0.85, 0.25], 0.4, 0.1, 0.06, [0, 0, 1]), 'jaw', HO);
    for (const q of [1, -1]) add(sheet((u, v) => { const cut = q < 0 ? 0.52 + 0.16 * Math.sin(v * 5 + 1) + 0.1 * v : 1, U = Math.min(u, cut), w = 0.23 * Math.pow(Math.sin(Math.PI * (0.16 + 0.74 * U)), 0.7) * (u > 0.97 && q > 0 ? 0.5 : 1); return V(q * (0.46 + 0.3 * U + v * w * 0.6), 0.36 + 0.34 * U - v * w * 0.75, -0.02 - 0.16 * U - 0.12 * (1 - v * v) * Math.sin(U * 2.9)); }, 0.035, 4, 4), q > 0 ? 'earL' : 'earR', HO); // one ear has been broken for a long time
    for (const [bone, y0, dir, z0, z1, x0, x1, n, h] of [['head', -0.4, -1, 0.42, 1.12, 0.4, 0.27, 6, 0.13], ['jaw', -0.49, 1, 0.5, 1.02, 0.31, 0.2, 5, 0.1]]) both(Array.from({ length: n }, (_, i) => { const u = (i + 0.5) / n, z = mix(z0, z1, u), x = mix(x0, x1, u), w = (z1 - z0) / n * 0.52; return [loft([[V(x, y0, z - w), V(x + 0.03, y0, z), V(x, y0, z + w), V(x - 0.03, y0, z)]], [x, y0 - dir * 0.02, z], [x, y0 + dir * h * (0.75 + 0.4 * rnd(i * 3 + n)), z + 0.02]), bone, { matrix: HM, color: C.bone }]; }));
    return P;
  }, { ink: 3, own: true });

  // the noon he swallowed, seen through his ribs, between his teeth and in the end of his tail
  const T = { value: 0 }, uFlash = { value: new THREE.Vector4(0, 0, 0, 0) }, col = (...h) => h.map((x) => new THREE.Color(x)), UF = { uT: T, uFlash, uHeat: { value: 1 }, uDark: { value: 0 }, uOut: { value: 0 } };
  const fire = light(s, 'fire' + quality, (put) => {
    const lay = (g, bone, kind) => { const P = g.attributes.position, N = g.attributes.normal, id = g.index.array, pts = [], nor = [], tri = []; for (let i = 0; i < P.count; i++) { pts.push(V().fromBufferAttribute(P, i)); nor.push(V().fromBufferAttribute(N, i)); } for (let i = 0; i < id.length; i += 3) tri.push([id[i], id[i + 1], id[i + 2]]); put(bone, pts, tri, { normal: nor, aKind: pts.map(() => kind) }); };
    lay(blob(HEART, [0.74, 0.88, 1.08], { w: 14, h: 10 }), 'fire', 0); lay(blob(onHead(0, -0.45, 0.6), [0.3, 0.1, 0.58], { w: 10, h: 6 }), 'maw', 1);
    lay(blob([0, 2.62, -5.02], [0.13, 0.32, 0.15], { w: 8, h: 7, rot: [-0.75, 0, 0], f: (v, d) => { if (d.y > 0) { v.x *= 1 - 0.75 * d.y; v.z *= 1 - 0.75 * d.y; v.y *= 1.5; } } }), 'tail5', 2);
  }, shine('fire', UF, '@float aKind; varying vec3 vN, vV, vQ; uniform float uT, uHeat, uDark, uOut;', 'vN = normalMatrix * objectNormal; vQ = position;', `
    float e = max(dot(normalize(vN), normalize(vV)), 0.0), w = sin(vQ.y * 6.0 - uT * 4.6 + sin(vQ.z * 5.0 + uT * 1.7) * 1.3 + vQ.x * 4.0) * 0.5 + sin(vQ.y * 11.0 - uT * 7.9 + vQ.z * 8.0 + vQ.x * 9.0) * 0.35;
    float q = e * 0.92 + w * 0.24 - 0.12 + 0.34 * (uHeat - 1.0) + step(0.5, v_aKind) * 0.45; vec3 c = mix(vec3(1.0, 0.33, 0.05), vec3(1.0, 0.62, 0.14), smoothstep(0.24, 0.28, q)); c = mix(c, vec3(1.0, 0.86, 0.47), smoothstep(0.42, 0.46, q)); c = mix(c, vec3(1.0, 0.97, 0.86), smoothstep(0.62, 0.66, q));
    vec3 d = mix(vec3(0.006, 0.003, 0.014), vec3(0.34, 0.2, 0.95), smoothstep(0.6, 0.5, e + w * 0.05)); d = mix(d, vec3(0.93, 0.9, 1.0), smoothstep(0.45, 0.38, e + w * 0.05)); c = mix(c, mix(d, vec3(0.8, 0.74, 1.0), step(0.5, v_aKind)), uDark);
    outgoingLight = mix(c, vec3(0.09, 0.02, 0.03) + vec3(0.5, 0.1, 0.02) * smoothstep(0.5, 0.9, e + w * 0.3), uOut);`));
  // cracks: they start at the ribs and run out along the edges of the facets
  const UV = { uT: T, uFlash, uReach: { value: 2 }, uGlow: { value: 1 }, uDark: { value: 0 }, uWide: { value: 1 }, uWave: { value: -1 }, uWaveK: { value: 0 } };
  const veins = light(s, 'veins' + quality, (put) => {
    const run = (bone, pts, w0, w1, M, near) => { // a jagged ribbon with a ridge down the middle; every span breaks once on its way
      const L = []; pts.forEach(([p, n], i) => { p = p.clone(); n = n.clone(); if (M) { p.applyMatrix4(M); n.transformDirection(M); } if (i) { const [a, an] = L.at(-1), t = p.clone().sub(a), side = V().crossVectors(n, t).normalize(), j = (rnd(p.x * 9 + p.y * 7 + i) - 0.5) * 0.34 * t.length(); L.push([a.clone().lerp(p, 0.42 + 0.2 * rnd(i + p.z)).addScaledVector(side, j), an.clone().lerp(n, 0.5).normalize()]); } L.push([p, n]); });
      const out = [], nor = [], at1 = [], tri = [], m = L.length - 1; L.forEach(([p, n], i) => { const t = L[Math.min(m, i + 1)][0].clone().sub(L[Math.max(0, i - 1)][0]).normalize(), side = V().crossVectors(n, t).normalize(), w = mix(w0, w1, i / m) * (0.8 + 0.4 * rnd(i * 3.1 + p.y)) * (i === m ? 0.15 : 1), far = near ?? p.distanceTo(HEART) / 4.4; for (const q of [-1, 0, 1]) { out.push(p.clone().addScaledVector(n, 0.014 + (q ? 0 : 0.012)).addScaledVector(side, q * w)); nor.push(side.clone().multiplyScalar(q)); at1.push([q, far]); } });
      for (let i = 0; i < m; i++) for (const q of [0, 1]) { const a = i * 3 + q, b = a + 3; tri.push([a, a + 1, b], [a + 1, b + 1, b]); } put(bone, out, tri, { normal: nor, aVein: at1 });
    };
    const flip = new THREE.Matrix4().makeScale(-1, 1, 1), pair = (bone, pts, w0, w1, both = true) => { run(bone, pts, w0, w1); if (both) run(Array.isArray(bone) ? bone.map((b) => b.replace(/L(\d*)$/, 'R$1')) : bone.replace(/L(\d*)$/, 'R$1'), pts, w0, w1, flip); };
    const go = (part, ...steps) => steps.map(([i, ...d]) => corner(PARTS[part].R, i, d));
    pair(['bladeL', 'foreL'], go('shoulder', [2, 0.35, -0.2, -1], [2, 1, 0, -0.4], [3, 1, 0, 0.1], [4, 0.9, 0, 0.7]), 0.06, 0.03); pair(['bladeL', 'foreL'], go('shoulder', [2, 1, 0, -0.4], [1, 1, 0.3, 0.2], [1, 0.5, 0.4, 1], [0, 0.1, 0.8, 0.6]), 0.045, 0.012, false); pair(['bladeL', 'foreL'], go('shoulder', [3, -0.4, 0, 1], [2, 0.2, 0, 1], [1, 0.6, 0.2, 1]), 0.05, 0.012);
    pair('foreL2', go('forearm', [0, 0.6, 0, 1], [1, 0.1, 0, 1], [2, 0.7, 0, 0.8], [3, 0.3, 0, 1]), 0.045, 0.014); pair('foreL2', go('forearm', [1, 0.1, 0, 1], [1, -0.9, 0, 0.4], [2, -0.8, 0, 0.6]), 0.035, 0.01, false);
    pair(['hips', 'hindL', 'hindL2', 'hindL3'], go('thigh', [1, -0.2, 0.2, 1], [1, 0.8, 0.2, 0.7], [2, 0.9, 0, 0.3], [3, 0.8, 0, 0.6]), 0.055, 0.02); pair(['hips', 'hindL', 'hindL2', 'hindL3'], go('thigh', [1, 0.8, 0.2, 0.7], [1, 1, 0.3, -0.4], [0, 0.6, 0.6, -0.6]), 0.04, 0.01); run(['loin', 'hips'], go('loin', [0, 0.5, 1, 0], [1, 0.1, 1, 0], [2, 0.5, 1, 0], [3, -0.2, 1, 0]), 0.05, 0.012);
    run(TAIL, go('tail', [0, 0.4, 1, 0], [1, -0.3, 1, 0], [2, 0.4, 0.6, 0], [3, -0.4, 1, 0.3], [4, 0, 1, 0]), 0.03, 0.02);
    // over the back plate, up from its broken edge
    const node = (i, j) => { const f = (a, b) => barrel(1.12 - 2.25 * a, b * (1.12 + 0.12 * Math.sin(a * 23) + 0.1 * Math.sin(a * 9 + b)), 0.02 + 0.05 * (1 - Math.abs(b))), u = i / 8, v = j / 6 * 2 - 1, p = f(u, v), n = V().crossVectors(f(u, v + 0.05).sub(f(u, v - 0.05)), f(u + 0.05, v).sub(f(u - 0.05, v))).normalize(); if (n.y < 0) n.negate(); return [p.addScaledVector(n, j % 6 ? 0.09 : 0), n]; };
    for (const L of [[[2, 6], [3, 5], [3, 4], [2, 3]], [[5, 6], [5, 5], [6, 4], [6, 3], [7, 2]], [[2, 0], [2, 1], [3, 2], [3, 3]], [[6, 0], [5, 1], [5, 2], [4, 3]], [[4, 6], [4, 5], [5, 4]]]) run(['loin', 'chest'], L.map(([i, j]) => node(i, j)), 0.055, 0.012);
    // throat, brow and cheeks; and from each eye a track down to the lip, where the light has been running for a long time
    run(['chest', 'neck'], go('neck', [0, 0.7, -0.7, 0], [1, 0.3, -1, 0], [2, 0.6, -0.8, 0]), 0.055, 0.03); run(['chest', 'neck'], go('neck', [0, -0.7, -0.7, 0], [1, -0.7, -0.6, 0], [2, -0.2, -1, 0]), 0.055, 0.03);
    const face = [PARTS.skull, PARTS.lip, PARTS.lip.clone().applyMatrix4(flip)]; { const id = face[2].index.array; for (let i = 0; i < id.length; i += 3) { const q = id[i]; id[i] = id[i + 1]; id[i + 1] = q; } }
    const front = (...P) => P.map(([x, y]) => cast(face, V(x, y, 4), V(0, 0, -1))).filter(Boolean).map((h) => [h.p, h.n]), top = (...P) => P.map(([x, z]) => cast(face, V(x, 4, z), V(0, -1, 0))).filter(Boolean).map((h) => [h.p, h.n]);
    for (const q of [1, -1]) run('head', front([0.165 * q, 0.13], [0.2 * q, 0.07], [0.24 * q, 0.015], [0.265 * q, -0.05], [0.3 * q, -0.13], [0.315 * q, -0.22]), 0.045, 0.026, HM, 0.08);
    run('head', top([-0.05, -0.35], [0.1, -0.1], [0.02, 0.12], [0.14, 0.34], [0.05, 0.46]), 0.03, 0.01, HM); run('head', top([0.1, -0.1], [0.3, -0.02], [0.42, 0.14]), 0.022, 0.008, HM); run('head', front([-0.5, -0.02], [-0.44, -0.12], [-0.47, -0.22], [-0.4, -0.3]), 0.026, 0.008, HM);
  }, shine('vein', UV, '@vec2 aVein; uniform float uT, uReach, uGlow, uDark, uWide, uWave, uWaveK;', 'transformed += normal * (uWide - 1.0) * 0.035;', `
    float a = abs(v_aVein.x), on = 1.0 - smoothstep(uReach - 0.12, uReach, v_aVein.y), b = (0.9 + 0.1 * sin(uT * 2.2 - v_aVein.y * 9.0)) * uGlow + uWaveK * exp(-pow((v_aVein.y - uWave) * 7.0, 2.0));
    vec3 c = mix(vec3(1.0, 0.95, 0.72), vec3(1.0, 0.5, 0.09), smoothstep(0.28, 0.5, a)); c = mix(c, mix(vec3(0.95, 0.92, 1.0), vec3(0.42, 0.24, 1.0), smoothstep(0.25, 0.5, a)), uDark);
    outgoingLight = mix(vec3(0.035, 0.014, 0.03), c * b, on);`, { side: THREE.DoubleSide }));
  // the mane: twelve great lenses, cut in rings like the lamp of a lighthouse. Noon, at the top, is only a rim: he swallowed the rest of it
  const UB = { value: 0 }, UP = { uFlash, uBurn: { value: 0 }, uDark: { value: 0 }, uT: T, uLife: { value: new Array(12).fill(1) }, uLens: { value: col(0xffeab0, 0xffb73a, 0xe58420, 0xe8892a, 0x9c3a1e, 0x220e1e, 0xfff6d8) }, uHot: { value: col(0xffffff, 0xfff0a0, 0xffc23a, 0xff6a1c) } };
  const petals = light(s, 'petals' + quality, (put) => {
    const N = 18, turn = new THREE.Matrix4(), nm = new THREE.Matrix3();
    for (let i = 0; i < 12; i++) {
      const L = REACH(i), W = BROAD(i), T = 0.12, th = hour(i, ARC, 0), o = s.pos['petal' + i], pts = [], nor = [], lens = [], tri = []; turn.makeRotationZ(-th).setPosition(...o); nm.setFromMatrix4(turn);
      const rim = Array.from({ length: N }, (_, k) => { const v = k <= N / 2 ? k / (N / 2) : (N - k) / (N / 2); return [(k <= N / 2 ? 1 : -1) * W * (v % 1 ? leafy(v) : 0), L * v, v]; }), mid = [0, L * 0.54, 0.54];
      const add = (r, k, side) => { const e = rim[k], x = mix(mid[0], e[0], r), y = mix(mid[1], e[1], r), dx = e[0] - mid[0], dy = e[1] - mid[1], l = Math.hypot(dx, dy) || 1, g = 2 * T * r / l * 0.9; pts.push(V(x, y, side * T * (1 - r * r)).applyMatrix4(turn)); nor.push(V(dx / l * g, dy / l * g, side).normalize().applyMatrix3(nm)); lens.push([r, y / L, x / W, i]); return pts.length - 1; };
      for (const side of [1, -1]) { const f = (a, b, c) => tri.push(side > 0 ? [a, b, c] : [a, c, b]);
        if (i) { const c = add(0, 0, side), R = [0.55, 1].map((r) => rim.map((_, k) => add(r, k, side))); for (let k = 0; k < N; k++) { const n = (k + 1) % N; f(c, R[0][n], R[0][k]); f(R[0][k], R[0][n], R[1][n]); f(R[0][k], R[1][n], R[1][k]); } }
        else { const R = [rim.map((_, k) => add(0.66 + 0.2 * rnd(k * 3.7 + 1), k, side)), rim.map((_, k) => add(1, k, side))]; for (let k = 0; k < N; k++) { const n = (k + 1) % N; f(R[0][k], R[0][n], R[1][n]); f(R[0][k], R[1][n], R[1][k]); } if (side < 0) for (let k = 0; k < N; k++) { const n = (k + 1) % N; tri.push([k, R[0][k], R[0][n]], [k, R[0][n], n]); } } }
      const ax = V(0, 0, 1).applyMatrix3(nm); put('petal' + i, pts, tri, { normal: nor, aLens: lens, aFace: pts.map(() => [ax.x, ax.y, ax.z]) });
    }
  }, shine('petal', UP, '@vec4 aLens; attribute vec3 aFace; varying vec3 vN, vF; varying float vLife; uniform float uLife[12]; uniform float uBurn, uDark, uT; uniform vec3 uLens[7]; uniform vec3 uHot[4];', 'vN = normalMatrix * objectNormal; vF = normalMatrix * (skinMatrix * vec4(aFace, 0.0)).xyz; vLife = uLife[int(aLens.w + 0.5)];', `
    float r = v_aLens.x, up = v_aLens.y, f = fwidth(r) * 1.1, k = up + 0.22 * abs(v_aLens.z), fl = sin(uT * 9.0 + v_aLens.w * 2.1 + up * 7.0) * 0.5 + sin(uT * 14.7 + v_aLens.w * 5.3) * 0.5;
    vec3 n = normalize(vN), F = normalize(vF); if (!gl_FrontFacing) { n = -n; F = -F; }
    float d = dot(n - F, vec3(-0.72, 0.69, 0.0)) / max(r, 0.12), i0 = smoothstep(0.36 - f, 0.36 + f, r), i1 = smoothstep(0.66 - f, 0.66 + f, r), s = d * mix(mix(0.6, -1.0, i0), 1.0, i1);
    vec3 c = mix(uLens[1], uLens[0], smoothstep(0.1, 0.13, s)); c = mix(c, uLens[2], smoothstep(-0.1, -0.13, s)); vec3 o = mix(uLens[3], uLens[1], smoothstep(0.16, 0.19, s)); o = mix(o, uLens[4], smoothstep(-0.1, -0.13, s)); c = mix(c, o, i1);
    c = mix(c, uLens[4], 0.34 * smoothstep(0.76 - f, 0.76 + f, k) + 0.34 * smoothstep(0.93 - f, 0.93 + f, k)); c = mix(c, uLens[0], 0.55 * (1.0 - smoothstep(0.3 - f, 0.3 + f, k))); c = mix(c, uLens[6], 0.8 * (1.0 - smoothstep(0.17 - f, 0.17 + f, k))); c += uLens[0] * 0.35 * (1.0 - smoothstep(0.0, f * 2.0 + 0.012, min(abs(r - 0.36), abs(r - 0.66))));
    c = mix(c, uLens[6], smoothstep(0.966, 0.976, dot(n, normalize(vec3(-0.42, 0.5, 0.76)))) * step(r, 0.9));
    float q = 0.55 * k + 0.45 * r - 0.1 - 0.06 * fl; vec3 h = mix(uHot[0], uHot[1], smoothstep(0.34, 0.4, q)); h = mix(h, uHot[2], smoothstep(0.62, 0.68, q)); h = mix(h, uHot[3], smoothstep(0.8, 0.88, q)); h = mix(h, uHot[2], 0.75 * (1.0 - smoothstep(0.0, f * 2.0 + 0.014, min(abs(r - 0.36), abs(r - 0.66)))));
    c = mix(c, h, uBurn); c *= mix(vec3(0.16, 0.12, 0.24), vec3(1.0), vLife);
    c = mix(c, vec3(0.006, 0.003, 0.014) + vec3(0.045, 0.02, 0.13) * smoothstep(0.1, 0.14, s), uDark);
    c = mix(c, mix(uLens[5], vec3(0.45, 0.34, 0.95), uDark), smoothstep(1.0 - 2.6 * fwidth(r) - 0.035, 1.0 - 1.2 * fwidth(r) - 0.03, r) * (1.0 - 0.75 * uBurn)); outgoingLight = c;`, { side: THREE.DoubleSide }));

  // when the true version is told the petals close, and what is left of him is the light round the edge
  const UC = { uT: T, uFlash, uDark: UP.uDark }, corona = light(s, 'corona' + quality, (put) => { const N = 18, R = 5.2, pts = [V(MC[0], MC[1], MC[2] - 0.2)], at1 = [[0, 0]], tri = []; for (let i = 0; i < N; i++) { const a = (i / N) * TAU; pts.push(V(MC[0] + Math.sin(a) * R, MC[1] + Math.cos(a) * R, MC[2] - 0.2)); at1.push([Math.sin(a) * R, Math.cos(a) * R]); tri.push([0, 1 + (i + 1) % N, 1 + i]); } put('mane', pts, tri, { aDisc: at1 }); }, shine('corona', UC, '@vec2 aDisc; uniform float uT, uDark;', '', `
    float r = length(v_aDisc) / 2.02, a = atan(v_aDisc.x, v_aDisc.y), f = fwidth(r) * 1.5, s1 = 0.5 + 0.5 * sin(a * 7.0 + sin(a * 3.0 + uT * 0.23) * 1.6 + uT * 0.11), s2 = 0.5 + 0.5 * sin(a * 19.0 - sin(a * 5.0 - uT * 0.31) * 2.0), ray = pow(s1, 3.0) * 0.75 + pow(s2, 4.0) * 0.35;
    float g = exp(-(r - 1.0) * (6.4 - 4.6 * ray)) * step(1.0 - f, r), ring = (1.0 - smoothstep(0.03, 0.075, r - 1.0)) * smoothstep(1.0 - f, 1.0, r);
    vec3 c = mix(vec3(0.24, 0.1, 0.8), vec3(0.72, 0.62, 1.0), smoothstep(0.25, 0.7, g)); c = mix(c, vec3(1.0), max(ring, smoothstep(0.8, 0.92, g)));
    float disc = 1.0 - smoothstep(1.0 - f, 1.0, r); outgoingLight = mix(c, vec3(0.004, 0.002, 0.01), disc); diffuseColor.a = max(disc, clamp(smoothstep(0.06, 0.75, g) + ring, 0.0, 1.0)) * smoothstep(0.35, 1.0, uDark);`, { side: THREE.DoubleSide, transparent: true, depthWrite: false }));
  corona.visible = false;
  // and when the hero's version is told they burn: tongues off every tip, along his back and from the end of his tail
  const flames = light(s, 'flames' + quality, (put) => {
    const tongue = (bone, o, d, face, len, w, seed) => { const D = V(...d).normalize(), S = V().crossVectors(D, V(...face)).normalize(), pts = [], a = [], tri = [], nor = [], K = 6; for (let i = 0; i <= K; i++) { const h = i / K, b = w * Math.pow(Math.sin(Math.PI * (0.16 + 0.84 * h)), 0.8) * (1 - 0.35 * h); for (const q of [-1, 1]) { pts.push(V(...o).addScaledVector(D, len * h).addScaledVector(S, q * b)); a.push([q, h, seed, len]); nor.push(S.toArray()); } if (i) { const k = i * 2; tri.push([k - 2, k - 1, k], [k - 1, k + 1, k]); } } put(bone, pts, tri, { normal: nor, aFlame: a, aRoot: pts.map(() => o) }); };
    for (let i = 0; i < 12; i++) { const th = hour(i, ARC, 0), o = s.pos['petal' + i], L = REACH(i), u = (l, x = 0, z = 0) => [o[0] + Math.sin(th) * l + Math.cos(th) * x, o[1] + Math.cos(th) * l - Math.sin(th) * x, o[2] + z]; tongue('petal' + i, u(L * (i ? 0.62 : 0.02), 0, -0.03), [Math.sin(th), Math.cos(th), 0], [0, 0, 1], i ? 1.25 : 1.9, i ? 0.3 : 0.36, i * 1.7); if (i) for (const q of [1, -1]) tongue('petal' + i, u(L * 0.42, q * 0.2, -0.05), [Math.sin(th + q * 0.42), Math.cos(th + q * 0.42), 0], [0, 0, 1], 0.95, 0.19, i * 2.3 + q); }
    [[0.5, 0.35], [-0.05, -0.4], [-0.5, 0.3], [0.15, 0.05], [-0.85, -0.15]].forEach(([z, x], i) => { for (const f of [[1, 0, 0.3], [0.2, 0, 1]]) tongue('chest', [x, lerpAt(BZ, TOP, z) - 0.12, z], [x * 0.3, 1, -0.75], f, 1.0 - 0.1 * i, 0.24, i * 3.1); }); for (const f of [[1, 0, 0], [0, 0.6, 1]]) tongue('tail5', [0, 2.5, -4.9], [0, 0.85, -0.6], f, 0.95, 0.2, 5);
  }, shine('flame', { uT: T, uFlash, uBurn: UB }, '@vec4 aFlame; attribute vec3 aRoot; uniform float uT, uBurn;', 'float fh = aFlame.y, ft = uT * 7.0 + aFlame.z * 3.0; transformed += normal * (sin(ft - fh * 5.0) * 0.2 + sin(ft * 1.7 - fh * 8.0) * 0.1) * fh * fh * aFlame.w; transformed = mix(aRoot, transformed, uBurn * (0.78 + 0.22 * sin(ft * 0.63)));', `
    float q = v_aFlame.y * 1.05 + abs(v_aFlame.x) * 0.42; vec3 c = mix(vec3(1.0, 0.97, 0.84), vec3(1.0, 0.82, 0.34), smoothstep(0.38, 0.42, q)); c = mix(c, vec3(1.0, 0.5, 0.08), smoothstep(0.68, 0.72, q)); outgoingLight = mix(c, vec3(0.92, 0.2, 0.03), smoothstep(1.0, 1.04, q));`, { side: THREE.DoubleSide }));
  // sparks that never quite stop rising
  const UE = { uT: T, uFlash, uMuch: { value: 0.4 }, uDark: UP.uDark }, sparks = light(s, 'sparks' + quality, (put) => { const N = quality === 'low' ? 16 : 34; for (let i = 0; i < N; i++) { const a = rnd(i * 3.3) * TAU, R = 0.6 + 1.5 * rnd(i * 5.1), c = [Math.sin(a) * R, 1.6 + 2.2 * rnd(i * 7.7), Math.cos(a) * R * 1.3 - 0.3]; put('body', [c, c, c], [[0, 1, 2]], { aSpark: [0, 1, 2].map((k) => [Math.sin(k * 2.094), Math.cos(k * 2.094), rnd(i * 1.9), i / N]) }); } }, shine('spark', UE, '@vec4 aSpark; uniform float uT, uMuch; uniform float uDark;', 'float sk = fract(aSpark.z + uT * (0.16 + 0.12 * aSpark.z)), sz = 0.075 * sin(3.1416 * sk) * step(aSpark.w, uMuch); transformed += vec3(sin(uT * 1.3 + aSpark.z * 40.0) * 0.35, sk * 3.4, cos(uT * 1.1 + aSpark.z * 30.0) * 0.3) + vec3(aSpark.x, aSpark.y, aSpark.x * 0.5) * sz;', 'outgoingLight = mix(vec3(1.0, 0.72, 0.26), vec3(0.6, 0.45, 1.0), uDark);', { side: THREE.DoubleSide })); sparks.frustumCulled = false;

  // eyes: a burning ring round a dark sun, under a tired lid
  const UY = { uFlash, uBurn: UP.uBurn, uDark: UP.uDark, uDim: { value: 0 } }, eyes = light(s, 'eyes' + quality, (put) => [1, -1].forEach((q) => {
    const f = eF[q > 0 ? 0 : 1], L = q > 0 ? 'L' : 'R', rx = 0.225, ry = 0.15, cut = (t) => { const x = Math.cos(t), y = Math.sin(t), k = x * q; return [x, mix(-0.34, 0.16, (k + 1) / 2) * (1 - Math.abs(y) * 0.5) + y * (y > 0 ? 0.92 - 0.16 * k : 0.66 + 0.1 * k)]; }, big = (t) => { const [x, y] = cut(t); return [x * 1.24, y * 1.24 + (y > 0 ? 0.1 : 0)]; };
    const lay = (bone, kind, geo) => { const P = geo.attributes.position, pts = [], tri = [], id = geo.index.array, up = f(0, 1, 0).sub(f.origin), a = []; for (let i = 0; i < P.count; i++) { const p = V().fromBufferAttribute(P, i); pts.push(p); a.push([kind, p.clone().sub(f.origin).dot(up) / ry]); } for (let i = 0; i < id.length; i += 3) tri.push([id[i], id[i + 1], id[i + 2]]); put(bone + L, pts, tri, { aEye: a }); };
    lay('eye', 0, patch(f, rx, ry, { lift: 0.0, seg: 20, shape: big })); lay('eye', 1, patch(f, rx, ry, { lift: 0.012, seg: 20, rings: 2, shape: cut })); lay('pup', 2, patch(f, 0.09, 0.104, { lift: 0.02, seg: 18, y: -0.012 })); lay('pup', 3, patch(f, 0.066, 0.08, { lift: 0.026, seg: 16, y: -0.012 }));
    { const g = plane(onHead(0.075 * q, -0.115, 1.425), 0.08, 0.3 * q, 0), geo = patch(g, 0.05, 0.022, { lift: 0.02, seg: 8, roll: -0.7 * q }), P = geo.attributes.position, id = geo.index.array, pts = [], tri = []; for (let i = 0; i < P.count; i++) pts.push(V().fromBufferAttribute(P, i)); for (let i = 0; i < id.length; i += 3) tri.push([id[i], id[i + 1], id[i + 2]]); put('head', pts, tri, { aEye: pts.map(() => [0, 0]) }); } // nostrils
  }), shine('eye', UY, '@vec2 aEye; uniform float uBurn, uDark, uDim;', '', `
    float k = v_aEye.x; vec3 iris = mix(vec3(1.0, 0.92, 0.5), vec3(1.0, 0.36, 0.03), smoothstep(-0.5, 0.55, v_aEye.y)), ink = vec3(0.007, 0.003, 0.013), hot = vec3(1.0, 0.98, 0.88);
    iris = mix(mix(iris, mix(hot, vec3(1.0, 0.8, 0.3), smoothstep(0.1, 0.8, v_aEye.y)), uBurn), vec3(0.03, 0.015, 0.075), uDark); vec3 ring = mix(hot, vec3(0.9, 0.86, 1.0), uDark), pup = mix(ink, hot, uBurn);
    vec3 c = k < 0.5 ? ink : k < 1.5 ? iris : k < 2.5 ? ring : pup; outgoingLight = mix(c, ink + vec3(0.12, 0.02, 0.01) * step(0.5, k) * step(k, 1.5), uDim);`));

  const hHeart = halo(rig, 'fire', 0xffc46a, 4.6, 0.4), hMouth = halo(rig, 'maw', 0xffe0a0, 1.6, 0); hHeart.position.set(0, -0.1, 0.5); hMouth.position.set(0, 0, 0.75);
  rig.anchor('mouth', 'head', 0, -0.52, 1.75); rig.anchor('chest', 'fire', 0, -0.1, 1.0); rig.anchor('head', 'head', 0, 1.1, 0.3); rig.anchor('feet', 'body');

  /* ------- how he holds himself ------- */
  const rest = (n, x = 0, y = 0, z = 0) => { const r = rig.rest.get(rig.bones[n]).r; r.x += x; r.y += y; r.z += z; }; rest('chest', 0.03); rest('neck', 0.2); rest('head', 0.1); rest('jaw', 0.09); rest('browL', 0, 0, -0.2); rest('browR', 0, 0, 0.2); rest('lidL', 0, 0, -0.16); rest('lidR', 0, 0, 0.16);
  const each = (fn) => { fn(1, 'L'); fn(-1, 'R'); }, LR = ['L', 'R'], N12 = Array.from({ length: 12 }, (_, i) => i);
  // what a clip may ask of the light and the mane, summed up afresh every frame
  const ask = { heat: 0, out: 0, gut: 0, shut: 0, rho: 0, tilt: 0, z: 0, arc: 0, spin: 0, shiver: 0, funnel: 0, line: 0, bud: 0, beam: 0, at: 0, wave: 0, turn: 0, draw: 0, flare: 0 }, fallen = new Float32Array(12);
  const pulse = (at, k) => { if (k > ask.beam) { ask.beam = k; ask.at = at; } }; // a wave of light: 0 at the ribs, 1 at the claws
  const brow = (b, a, y = 0) => each((q, L) => { b['brow' + L].rotation.z += q * a; b['brow' + L].position.y += y; b['lid' + L].rotation.z += q * a * 0.8; b['lid' + L].position.y += y * 0.6; }); // + angry, - sorry
  const lids = (b, a) => each((q, L) => { b['lid' + L].scale.y += a * 1.32; }), SIDE = eF.map((f) => f(1, 0, 0).sub(f.origin)), RISE = eF.map((f) => f(0, 1, 0).sub(f.origin)), look = (b, x, y) => each((q, L) => { const i = q > 0 ? 0 : 1; b['pup' + L].position.addScaledVector(SIDE[i], x * 0.065).addScaledVector(RISE[i], y * 0.035); });
  const ears = (b, x, z = 0) => each((q, L) => { b['ear' + L].rotation.x -= x; b['ear' + L].rotation.z -= q * z; }), tail = (b, x, y, ph = 0, ax = 0, ay = 0) => TAIL.forEach((n, i) => { b[n].rotation.x += x * (i ? 1 : 0.7) + ax * Math.sin(ph - i * 0.75); b[n].rotation.y += y * (i ? 1 : 0.5) + ay * Math.sin(ph * 0.5 - i * 0.8); });

  /* ------- legs: shoulder, elbow, wrist; hip, knee, hock and paw. Paws belong to the ground until a clip lifts them ------- */
  const _m = new THREE.Matrix4(), _w = new THREE.Matrix4(), _q = new THREE.Quaternion(), _qw = new THREE.Quaternion(), Q1 = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), Q3 = new THREE.Quaternion(), Q4 = new THREE.Quaternion(), iq = new THREE.Quaternion(), H = V(), D = V(), K = V(), F = V(), n1 = V(), pole = V(), _x = V(), _y = V(), _z = V(), B1 = new THREE.Matrix4(), X = V(1, 0, 0), Y = V(0, 1, 0), Z = V(0, 0, 1);
  const basis = (y, z, out) => { _y.copy(y); _z.copy(z).addScaledVector(_y, -z.dot(_y)).normalize(); return out.makeBasis(_x.crossVectors(_y, _z), _y, _z); };
  const LEGS = [['foreL', [0, -0.5, -1]], ['foreR', [0, -0.5, -1]], ['hindL', [0, -0.3, 1]], ['hindR', [0, -0.3, 1]]].map(([n, way], i) => { // way: where the elbow or knee points
    way = V(...way).normalize();
    const J = [n, n + 2, n + 3, n + 4].filter((j) => s.pos[j]).map((j) => V(...s.pos[j])), u = J[1].clone().sub(J[0]), w = J[2].clone().sub(J[1]), far = J.at(-1).clone(); far.y -= 0.028;
    return { n, i, way, B: [n, n + 2, n + 3, n + 4].map((j) => rig.bones[j]), J, far, L1: u.length(), L2: w.length(), f1: basis(u.clone().normalize(), way, new THREE.Matrix4()).transpose(), f2: basis(w.clone().normalize(), way, new THREE.Matrix4()).transpose(), up: J[3] ? J[2].clone().sub(J[3]) : null, span: J[0].distanceTo(far), toe: J[3] ? 0.82 : 1.0, d: V(), rx: 0 };
  }), leg = Object.fromEntries(LEGS.map((l) => [l.n, l])); let loose = 0;
  const paw = (n, x, y, z, pitch = 0) => { const l = leg[n]; l.d.x += x; l.d.y += y; l.d.z += z; l.rx += pitch; };
  const legs = () => {
    within(rig, rig.body, _w, _qw); const free = Math.min(1, loose);
    for (const l of LEGS) {
      const [a, b, c, d] = l.B; within(rig, a.parent, _m, _q); const k = Math.hypot(_m.elements[4], _m.elements[5], _m.elements[6]) || 1, L1 = l.L1 * k, L2 = l.L2 * k; iq.copy(_q).invert(); H.copy(a.position).applyMatrix4(_m);
      D.copy(l.far); if (free) D.lerp(F.copy(l.far).applyMatrix4(_w), free); D.add(l.d); D.y = Math.max(D.y, l.far.y * k) + Math.max(0, l.toe * Math.sin(l.rx)) * k;
      Q4.setFromAxisAngle(X, l.rx); if (free) Q4.multiply(Q3.identity().slerp(_qw, free)); Q3.copy(Q4); F.copy(D);
      if (l.up) { const low = clamp((1 - H.distanceTo(D) / (l.span * k)) * 2.1), lean = -1.12 * ease(low); Q3.setFromAxisAngle(X, lean + l.rx * 0.6); if (free) Q3.multiply(Q1.identity().slerp(_qw, free)); F.add(K.copy(l.up).multiplyScalar(k).applyQuaternion(Q3)); }
      n1.subVectors(F, H); let r = n1.length(); n1.divideScalar(r || 1); r = clamp(r, Math.abs(L1 - L2) + 1e-3, (L1 + L2) * 0.9995); pole.copy(l.way).applyQuaternion(_q); pole.addScaledVector(n1, -pole.dot(n1)).normalize();
      const e = (L1 * L1 - L2 * L2 + r * r) / (2 * r), h = Math.sqrt(Math.max(0, L1 * L1 - e * e)); K.copy(H).addScaledVector(n1, e).addScaledVector(pole, h); F.copy(H).addScaledVector(n1, r);
      Q1.setFromRotationMatrix(basis(H.subVectors(K, H).normalize(), pole, B1).multiply(l.f1)); Q2.setFromRotationMatrix(basis(H.subVectors(F, K).normalize(), pole, B1).multiply(l.f2));
      a.quaternion.multiplyQuaternions(iq, Q1); b.quaternion.copy(Q1).invert().multiply(Q2); c.quaternion.copy(Q2).invert().multiply(d ? Q3 : Q4); if (d) d.quaternion.copy(Q3).invert().multiply(Q4); l.d.set(0, 0, 0); l.rx = 0;
    } loose = 0;
  };
  /** Four paws on one timetable; v is the speed the ground goes by, so a planted paw stays planted. */
  const gait = (k, w, dur, v, duty, lift, ph) => LEGS.forEach((l, i) => { const [z, y, u] = stride(k + ph[i], duty, v * dur * duty, lift); paw(l.n, 0, w * y, w * z, w * (u ? 0.95 * Math.sin(Math.PI * Math.min(1, u * 1.25)) * (1 - u) : 0)); if (i < 2) { const p = ((k + ph[i]) % 1 + 1) % 1, press = p < duty ? Math.sin(Math.PI * p / duty) : -0.5 * Math.sin(Math.PI * (p - duty) / (1 - duty)); rig.bones['blade' + LR[i]].position.y += w * 0.09 * press; rig.bones['blade' + LR[i]].position.z += w * 0.05 * Math.cos(TAU * p); } });

  /* ------- clips ------- */
  const gaze = (t, every, n) => { const g = Math.floor(t / every), e = ramp01(t / every - g, 0, 0.32), f = (i) => rnd(i * 3.1 + n) * 2 - 1; return f(g - 1) + (f(g) - f(g - 1)) * e; }, on = (k, a, b, c, d) => ramp01(k, a, b) * (1 - ramp01(k, c, d));
  rig.clip('idle', (b, t, k, w) => { // breathes as though it hurts. Every so often it does: the noon turns over inside him and he shuts his eyes until it has passed
    const p = (t / 4) * TAU, br = Math.sin(p), s = (t + 4) % 9.6, pang = on(s, 0, 0.28, 1.0, 2.3), sh = Math.sin(t * 41) * pang, calm = 1 - pang, gy = gaze(t, 3.7, 1) * calm, gx = gaze(t, 3.7, 7) * calm, sway = Math.sin(t * 0.43), c = (t + 1.4) % 7.4;
    b.chest.scale.x += w * (0.02 * br - 0.03 * pang); b.chest.scale.y += w * 0.012 * br; b.fire.scale.addScalar(w * (0.05 * br + 0.14 * pang)); b.hips.position.x += w * 0.07 * sway; b.hips.position.y += w * (0.018 * br - 0.12 * pang); b.hips.rotation.x += w * 0.045 * pang; b.loin.rotation.z -= w * 0.02 * sway; b.chest.rotation.x += w * (0.014 * br + 0.05 * pang); b.bladeL.position.y += w * (0.03 * sway + 0.06 * pang); b.bladeR.position.y += w * (-0.03 * sway + 0.06 * pang);
    b.neck.rotation.x += w * (0.03 * Math.sin(p - 0.6) + 0.05 * gx + 0.2 * pang); b.neck.rotation.y += w * 0.13 * gy; b.head.rotation.x += w * (0.025 * Math.sin(p - 1.1) + 0.05 * gx + 0.12 * pang); b.head.rotation.y += w * (0.2 * gy + 0.012 * sh); b.head.rotation.z += w * (0.03 * gy + 0.05 * pang); look(b, w * gy, w * -gx); b.jaw.rotation.x += w * (0.03 * br - 0.075 * pang);
    lids(b, w * (0.1 + 0.05 * br + 0.8 * pang)); brow(b, w * -0.2 * pang, w * 0.02 * pang); ears(b, w * (0.4 * pang + 0.3 * bump((t % 5.3) / 5.3, 0.4, 0.42, 0.46)), 0); tail(b, w * 0.03 * pang, 0, p, w * 0.05, w * 0.13); pulse(s / 1.1, w * 0.9 * pang); ask.heat += w * (0.12 * br + 0.75 * pang); ask.shiver += w * pang; ask.rho -= w * 0.1 * pang; ask.tilt -= w * 0.16 * pang;
    ask.spin += w * calm * (0.26 * on(c, 0, 0.5, 1.7, 2.1) + 0.014 * Math.sin(t * 33) * on(c, 0.4, 0.6, 1.6, 1.75) - 0.09 * bump(c, 1.95, 2.2, 2.7)); // the whole dial strains towards one o'clock, trembles, and falls back to noon
  });
  rig.clip('walk', (b, t, k, w) => { // prowls: shoulder blades rolling, head hung level, never in a hurry
    const p = k * TAU; gait(k, w, 1.7, 1.15, 0.63, 0.34, [0.75, 0.25, 0, 0.5]); b.hips.position.y += w * (-0.07 + 0.035 * Math.cos(p * 2 - 0.5)); b.hips.position.x += w * 0.07 * Math.sin(p + 0.5); b.hips.rotation.z += w * 0.035 * Math.sin(p + 0.3); b.hips.rotation.y += w * 0.05 * Math.sin(p + 1.2); b.loin.rotation.y -= w * 0.09 * Math.sin(p + 1.0); b.chest.rotation.y += w * 0.05 * Math.sin(p + 0.8); b.chest.rotation.z -= w * 0.03 * Math.sin(p + 0.3); b.chest.rotation.x += w * (0.03 + 0.018 * Math.sin(p * 2));
    b.neck.rotation.x += w * (0.14 + 0.03 * Math.sin(p * 2 + 0.8)); b.neck.rotation.y -= w * 0.05 * Math.sin(p + 0.4); b.head.rotation.x -= w * (0.1 + 0.035 * Math.sin(p * 2 + 0.5)); b.head.rotation.y += w * 0.04 * Math.sin(p); b.head.rotation.z += w * 0.025 * Math.sin(p); lids(b, w * 0.05); brow(b, w * 0.12); ears(b, w * 0.25); tail(b, w * -0.05, 0, (t / 1.7) * TAU, w * 0.03, w * 0.2); ask.tilt += w * (0.12 + 0.06 * Math.sin(p * 2 - 0.6)); ask.heat += w * 0.1 * Math.sin(p * 2);
  });
  rig.clip('run', (b, t, k, w) => { // a weight coming down a hill: hind paws throw it, fore paws catch it
    const p = k * TAU; gait(k, w, 0.86, 4.2, 0.27, 0.62, [0.5, 0.4, 0, 0.91]); b.body.position.y += w * (0.1 + 0.17 * Math.cos((k - 0.42) * 2 * TAU)); b.hips.rotation.x -= w * 0.13 * Math.cos((k - 0.2) * TAU); b.hips.position.y -= w * 0.16; b.loin.rotation.x += w * 0.16 * Math.cos((k - 0.92) * TAU); b.chest.rotation.x += w * 0.1 * Math.cos((k - 0.92) * TAU);
    b.neck.rotation.x += w * (0.02 + 0.12 * Math.cos((k - 0.3) * TAU)); b.head.rotation.x -= w * (0.12 + 0.08 * Math.cos((k - 0.35) * TAU)); b.jaw.rotation.x += w * (0.12 + 0.06 * Math.sin(p)); brow(b, w * 0.42); ears(b, w * 0.7); tail(b, w * 0.1, 0, p, w * 0.12, 0); ask.tilt -= w * (0.42 + 0.14 * Math.sin(p)); ask.rho -= w * 0.08; ask.heat += w * 0.35; pulse((k * 1.4) % 1.2, w * 0.35);
  });
  rig.clip('attack', (b, t, k, w) => { // sinks back on its haunches, then the right paw comes over with the whole lion behind it
    const wind = on(k, 0, 0.24, 0.31, 0.41), up = on(k, 0.12, 0.3, 0.36, 0.445), hit = on(k, 0.33, 0.445, 0.62, 0.97), hold = on(k, 0.4, 0.45, 0.6, 0.78), leap = bump(k, 0.3, 0.38, 0.45), back = bump(k, 0.66, 0.78, 0.92), r = settle(k, 0.45, 2.8, 6), sh = Math.sin(t * 46) * 0.016 * wind;
    b.body.position.z += w * (-0.55 * wind + 1.5 * hit); b.body.position.y += w * (0.32 * leap); b.body.position.x += w * sh; b.hips.position.y -= w * (0.62 * wind + 0.18 * hold); b.hips.rotation.x += w * (-0.1 * wind + 0.13 * hit + 0.03 * r); b.loin.rotation.y += w * (-0.14 * wind + 0.2 * hit); b.chest.rotation.y += w * (-0.16 * wind + 0.2 * hit); b.chest.rotation.z += w * (0.07 * up - 0.1 * hit); b.chest.rotation.x += w * (-0.05 * wind + 0.06 * r);
    b.neck.rotation.x += w * (-0.28 * wind + 0.16 * hit + 0.05 * r); b.neck.rotation.y += w * (0.2 * wind - 0.2 * hit); b.head.rotation.x += w * (0.18 * wind - 0.22 * hit + 0.06 * r); b.head.rotation.z += w * (0.1 * wind - 0.16 * hit); b.jaw.rotation.x += w * (0.12 * wind + 0.62 * on(k, 0.34, 0.42, 0.56, 0.7)); brow(b, w * 0.55 * Math.max(wind, hit), -w * 0.02 * Math.max(wind, hit)); lids(b, w * 0.12 * wind); ears(b, w * 0.8 * Math.max(wind, hit)); tail(b, w * (-0.16 * wind + 0.12 * hit), w * 0.1 * r, t * 9, 0, w * 0.18 * wind);
    const s = ramp01(k, 0.33, 0.445); paw('foreR', w * (-0.55 * up * (1 - s) + 0.62 * s * hit), w * (2.5 * up + 0.3 * back), w * (0.35 * up + 1.75 * hit), w * (0.75 * up - 0.1 * hold)); b.bladeR.position.y += w * 0.28 * up; b.bladeR.position.z += w * (0.12 * up + 0.22 * hit);
    paw('foreL', w * 0.12 * hit, w * (0.3 * bump(k, 0.3, 0.36, 0.43) + 0.22 * bump(k, 0.72, 0.84, 0.96)), w * (-0.12 * wind + 1.25 * on(k, 0.3, 0.42, 0.7, 0.96)), 0); paw('hindL', 0, w * (0.4 * bump(k, 0.36, 0.43, 0.51) + 0.22 * bump(k, 0.64, 0.75, 0.86)), w * 1.25 * on(k, 0.36, 0.5, 0.64, 0.86), w * 0.5 * bump(k, 0.34, 0.41, 0.5)); paw('hindR', 0, w * (0.4 * bump(k, 0.34, 0.41, 0.49) + 0.22 * bump(k, 0.74, 0.86, 0.98)), w * 1.35 * on(k, 0.34, 0.48, 0.74, 0.98), w * 0.5 * bump(k, 0.32, 0.39, 0.48));
    ask.tilt += w * (-0.55 * wind + 0.62 * hit); ask.rho += w * (-0.12 * wind + 0.16 * hit); ask.shiver += w * (0.4 * wind + 0.5 * bump(k, 0.44, 0.47, 0.6)); ask.heat += w * (0.4 * wind + 0.9 * hold); pulse(k < 0.4 ? 1.2 - 1.2 * (k / 0.36) : (k - 0.43) / 0.16, w * Math.max(0.7 * wind, hold));
  });
  rig.clip('energy', (b, t, k, w) => { // the petals swing round his mouth and turn all the light there is inwards; then he lets some of it go
    const wind = on(k, 0, 0.34, 0.42, 0.475), cast = on(k, 0.43, 0.485, 0.7, 0.98), r = settle(k, 0.48, 2.6, 5), sh = Math.sin(t * 58) * (0.014 * on(k, 0.12, 0.36, 0.42, 0.47) + 0.02 * cast);
    b.body.position.x += w * sh; b.body.position.z += w * (0.1 * wind - 0.4 * cast); b.hips.position.y -= w * (0.12 * wind + 0.34 * cast); b.hips.rotation.x += w * (-0.09 * wind + 0.07 * cast + 0.02 * r); b.chest.rotation.x += w * (-0.09 * wind + 0.05 * cast); b.chest.scale.x += w * (0.07 * wind - 0.03 * cast); b.chest.scale.y += w * (0.04 * wind); b.fire.scale.addScalar(w * (0.2 * wind - 0.08 * cast));
    b.neck.rotation.x += w * (-0.34 * wind + 0.06 * cast); b.neck.position.z += w * (-0.12 * wind + 0.2 * cast); b.head.rotation.x += w * (0.02 * wind - 0.16 * cast + 0.04 * r); b.jaw.rotation.x += w * (0.24 * on(k, 0.1, 0.4, 0.42, 0.5) + 0.7 * cast + 0.02 * Math.sin(t * 50) * cast); brow(b, w * (0.1 * wind + 0.5 * cast), w * 0.01 * wind); lids(b, w * (0.42 * wind - 0.1 * cast)); ears(b, w * (0.3 * wind + 0.8 * cast)); tail(b, w * (-0.1 * wind + 0.08 * cast), 0, t * 10, w * 0.03 * wind);
    each((q, L) => { paw('fore' + L, w * q * 0.26 * on(k, 0.4, 0.5, 0.8, 0.98), w * 0.12 * bump(k, 0.4, 0.45, 0.5), w * 0.3 * on(k, 0.4, 0.5, 0.8, 0.98)); b['blade' + L].position.y += w * (0.06 * wind + 0.14 * cast); paw('hind' + L, w * q * 0.14 * cast, 0, w * -0.2 * cast); });
    ask.funnel = Math.max(ask.funnel, w * wind); ask.rho += w * (0.4 * cast + 0.1 * r); ask.tilt += w * 0.5 * cast; ask.shiver += w * (0.25 * wind + 0.8 * cast); ask.draw = Math.max(ask.draw, w * wind); ask.flare = Math.max(ask.flare, w * Math.max(0.3 * wind, cast)); ask.heat += w * (1.1 * wind + 1.5 * cast); pulse(1.2 - 1.2 * ((k * 5) % 1), w * 0.8 * wind); pulse((k - 0.44) / 0.13, w * cast);
  });
  rig.clip('roar', (b, t, k, w) => { // draws himself in, then tells the whole sky
    const wind = on(k, 0, 0.2, 0.26, 0.34), roar = on(k, 0.26, 0.36, 0.78, 0.98), tr = Math.sin(t * 47) * roar, sw = Math.sin((k - 0.3) * 8) * roar; b.hips.position.y -= w * (0.3 * wind + 0.2 * roar); b.hips.rotation.x += w * (0.1 * wind - 0.13 * roar); b.chest.rotation.x += w * (0.1 * wind - 0.1 * roar); b.chest.scale.x += w * (0.05 * roar + 0.006 * tr); b.neck.rotation.x += w * (0.3 * wind - 0.4 * roar); b.neck.rotation.y += w * 0.12 * sw; b.head.rotation.x += w * (0.25 * wind - 0.22 * roar + 0.012 * tr); b.head.rotation.y += w * 0.12 * sw; b.jaw.rotation.x += w * (0.78 * roar + 0.03 * tr); brow(b, w * (-0.1 * wind + 0.2 * roar), w * 0.02 * roar); lids(b, w * (0.7 * wind + 0.25 * roar)); ears(b, w * 0.7 * roar); tail(b, w * -0.12 * roar, 0, t * 8, w * 0.03 * roar);
    each((q, L) => { paw('fore' + L, w * q * 0.2 * roar, w * 0.1 * bump(k, 0.24, 0.3, 0.36), w * 0.2 * roar); b['blade' + L].position.y += w * 0.12 * roar; }); ask.rho += w * (-0.2 * wind + 0.38 * roar); ask.tilt += w * (-0.3 * wind + 0.45 * roar); ask.shiver += w * roar; ask.flare = Math.max(ask.flare, w * 0.6 * roar); ask.heat += w * 1.3 * roar; pulse((((k - 0.28) / 0.16) % 1) * 1.3, w * 0.8 * roar);
  }, 2.2);
  rig.clip('noon', (b, t, k, w) => { // Swallow the Noon: the lenses file out in front of him in one line, and he drags the beam from one side of the world to the other
    const wind = on(k, 0, 0.3, 0.4, 0.46), row = on(k, 0.08, 0.36, 0.8, 0.93), cast = on(k, 0.42, 0.47, 0.8, 0.92), aim = ramp01(k, 0.46, 0.8) * 2 - 1, sh = Math.sin(t * 60) * 0.016 * Math.max(wind * 0.6, cast); b.body.position.x += w * sh; b.body.position.z -= w * 0.35 * cast; b.hips.position.y -= w * (0.1 * wind + 0.4 * cast); b.hips.rotation.x += w * (-0.1 * wind + 0.08 * cast); b.chest.rotation.x += w * (-0.1 * wind + 0.04 * cast); b.chest.scale.x += w * 0.08 * wind; b.fire.scale.addScalar(w * (0.24 * wind - 0.1 * cast)); b.neck.rotation.x += w * (-0.36 * wind + 0.02 * cast); b.neck.rotation.y += w * 0.2 * aim * cast; b.head.rotation.x += w * (0.05 * wind - 0.1 * cast); b.head.rotation.y += w * 0.34 * aim * cast; b.jaw.rotation.x += w * (0.3 * wind + 0.74 * cast); brow(b, w * (-0.12 * wind + 0.45 * cast)); lids(b, w * 0.5 * wind); ears(b, w * 0.8 * cast); each((q, L) => { paw('fore' + L, w * q * 0.28 * cast, 0, w * 0.35 * cast); paw('hind' + L, w * q * 0.16 * cast, 0, w * -0.2 * cast); b['blade' + L].position.y += w * 0.14 * cast; });
    ask.line = Math.max(ask.line, w * row); ask.draw = Math.max(ask.draw, w * wind); ask.heat += w * (1.2 * wind + 1.7 * cast); ask.flare = Math.max(ask.flare, w * cast); ask.shiver += w * 0.4 * cast; pulse(1.2 - 1.2 * ((k * 7) % 1), w * 0.8 * wind); pulse((((k - 0.42) / 0.1) % 1) * 1.2, w * 0.7 * cast);
  }, 3.4);
  rig.clip('hurt', (b, t, k, w) => { const h = bump(k, 0, 0.15, 1), r = settle(k, 0.05, 2.8, 4.5); b.body.position.z -= w * 0.42 * h; b.hips.position.y -= w * 0.2 * h; b.hips.rotation.x -= w * 0.05 * h; b.chest.rotation.z += w * (0.08 * h + 0.05 * r); b.neck.rotation.x -= w * 0.12 * h; b.neck.rotation.y += w * (0.34 * h + 0.1 * r); b.head.rotation.x += w * 0.22 * h; b.head.rotation.y += w * 0.22 * h; b.head.rotation.z += w * (0.16 * h + 0.2 * r); b.jaw.rotation.x += w * (0.3 * bump(k, 0, 0.12, 0.5) - 0.06 * h); lids(b, w * 1.0 * bump(k, 0, 0.1, 0.85)); brow(b, w * -0.22 * h, w * 0.02 * h); ears(b, w * 0.8 * h); tail(b, w * 0.12 * h, w * 0.14 * r); paw('foreL', w * 0.15 * h, w * 0.3 * bump(k, 0.04, 0.2, 0.4), w * -0.3 * h); paw('hindR', 0, w * 0.16 * bump(k, 0.1, 0.24, 0.42), w * -0.3 * h);
    ask.rho += w * 0.32 * h; ask.tilt -= w * 0.55 * h; ask.shiver += w * 1.6 * h; ask.gut = Math.max(ask.gut, w * h * Math.abs(Math.sin(t * 34))); ask.heat += w * 0.4 * h; });
  rig.clip('faint', (b, t, k, w) => { // his knees go, then his haunches, and he lays his head down like something very heavy. The petals let go one by one; noon is the last
    const stag = bump(k, 0, 0.1, 0.26), a = ramp01(k, 0.12, 0.3), c = ramp01(k, 0.28, 0.46), lay = ramp01(k, 0.42, 0.6), r = settle(k, 0.47, 2.4, 7), r2 = settle(k, 0.6, 2.4, 9), sw = Math.sin(k * 40) * stag;
    b.hips.position.y -= w * (0.2 * a * (1 - c) + 1.62 * c - 0.05 * r); b.hips.rotation.x += w * (0.34 * a * (1 - c) + 0.02 * c); b.body.rotation.z += w * (0.05 * sw + 0.11 * lay); b.chest.rotation.x += w * (0.08 * a * (1 - c)); b.loin.rotation.y += w * 0.14 * lay; b.chest.scale.y -= w * 0.04 * lay; rig.lie += w * c;
    b.neck.rotation.x += w * (0.18 * a + 0.72 * lay + 0.05 * r2); b.neck.position.y -= w * 0.3 * lay; b.neck.position.z += w * 0.12 * lay; b.head.rotation.x += w * (0.1 * a - 0.98 * lay); b.head.rotation.y += w * (0.12 * sw + 0.12 * lay); b.head.rotation.z += w * (0.1 * sw + 0.2 * lay); b.jaw.rotation.x += w * (0.16 * stag + 0.03 * lay - 0.05); lids(b, w * (0.3 * a + 0.75 * ramp01(k, 0.46, 0.66))); brow(b, w * -0.14 * a, w * 0.012 * a); ears(b, w * 0.55 * a, w * 0.35 * lay); tail(b, w * -0.05 * c, w * 0.16 * lay);
    each((q, L) => { paw('fore' + L, w * q * (0.1 * a + 0.16 * c), w * 0.1 * bump(k, 0.14, 0.2, 0.28), w * (0.55 * a + 0.85 * c), 0); paw('hind' + L, w * q * 0.32 * c, 0, w * 0.75 * c, 0); b['blade' + L].position.y += w * 0.16 * c; });
    for (const i of N12) fallen[i] = Math.max(fallen[i], w * clamp((k - DROP[i]) / 0.17)); ask.gut = Math.max(ask.gut, w * (1 - ramp01(k, 0.5, 0.7)) * Math.max(0, Math.sin(t * 29)) * 0.8); ask.out = Math.max(ask.out, w * ramp01(k, 0.4, 0.88)); ask.shiver += w * stag;
  });
  rig.clip('happy', (b, t, k, w) => { // for a moment it does not hurt: he lifts his face to the light and the petals open one after another
    const e = on(k, 0, 0.2, 0.82, 1), sh = bump(k, 0.56, 0.68, 0.86), p = k * TAU, q1 = Math.sin(t * 27) * sh; b.hips.position.y -= w * 0.16 * e; b.hips.rotation.x -= w * 0.13 * e; b.chest.rotation.x -= w * 0.09 * e; b.chest.scale.x += w * 0.04 * e; b.neck.rotation.x -= w * (0.42 * e - 0.1 * sh); b.head.rotation.x -= w * (0.3 * e - 0.2 * sh); b.head.rotation.z += w * (0.06 * Math.sin(p * 1.5) * e + 0.2 * q1); b.head.rotation.y += w * 0.12 * q1; b.neck.rotation.z += w * 0.06 * q1; b.jaw.rotation.x += w * (0.2 * e + 0.16 * bump(k, 0.2, 0.36, 0.56)); lids(b, w * 1.0 * on(k, 0.06, 0.2, 0.84, 0.95)); brow(b, w * -0.06 * e, w * 0.045 * e); ears(b, w * (-0.2 * e + 0.4 * Math.abs(q1))); tail(b, w * -0.1 * e, 0, t * 4.4, w * 0.04 * e, w * 0.24 * e); each((q, L) => { paw('fore' + L, w * q * 0.08 * e, 0, w * 0.22 * e); b['blade' + L].position.y += w * 0.05 * e; });
    ask.wave = Math.max(ask.wave, w * e); ask.turn = k * 2.2; ask.rho += w * 0.2 * e; ask.tilt += w * 0.3 * e; ask.shiver += w * 0.7 * sh; ask.heat += w * 0.7 * e; ask.flare = Math.max(ask.flare, w * 0.4 * e); pulse((k * 2.4) % 1.2, w * 0.55 * e);
  });
  rig.clip('appear', (b, t, k, w) => { // comes down off the tower in one bound; the petals are still arriving when he raises his head
    const u = clamp(k / 0.32), q = 1 - u, air = 1 - ramp01(k, 0.29, 0.34), land = bump(k, 0.31, 0.38, 0.6), r = settle(k, 0.36, 2.2, 6), cry = on(k, 0.52, 0.62, 0.84, 0.97), tr = Math.sin(t * 47) * cry; b.body.position.z -= w * 6.4 * q; b.body.position.y += w * (5.6 * q * (0.55 + 0.45 * q) + 1.5 * Math.sin(Math.PI * u) * (u < 1 ? 1 : 0)); loose += w * air; b.body.rotation.x += w * (0.34 * Math.sin(Math.PI * Math.min(1, u * 1.1)) * air);
    b.hips.position.y -= w * (0.75 * land + 0.1 * cry); b.hips.rotation.x += w * (0.1 * land - 0.13 * cry + 0.03 * r); b.chest.rotation.x += w * (0.12 * land - 0.1 * cry); b.loin.rotation.x -= w * 0.12 * air; b.neck.rotation.x += w * (-0.25 * air + 0.34 * land - 0.36 * cry); b.head.rotation.x += w * (0.1 * air + 0.16 * land - 0.2 * cry + 0.012 * tr); b.jaw.rotation.x += w * (0.3 * air + 0.8 * cry + 0.03 * tr); b.head.rotation.y += w * 0.14 * Math.sin((k - 0.5) * 9) * cry; brow(b, w * (0.4 * air + 0.35 * land + 0.2 * cry)); lids(b, w * (0.3 * land + 0.2 * cry)); ears(b, w * (0.7 * air + 0.6 * cry)); tail(b, w * (-0.1 * air + 0.1 * r), 0, t * 8, w * 0.03 * cry);
    each((q2, L) => { paw('fore' + L, w * q2 * 0.14 * land, w * (0.25 * air), w * (0.85 * air + 0.16 * land), w * -0.4 * air); paw('hind' + L, w * q2 * 0.1 * land, w * 0.1 * air, w * -0.75 * air, w * 0.8 * air); b['blade' + L].position.y += w * (0.2 * land + 0.1 * cry); });
    ask.z -= w * 1.6 * air; ask.tilt += w * (-0.75 * air + 0.45 * cry); ask.rho += w * (-0.25 * air + 0.34 * cry); ask.shiver += w * (0.6 * land + cry); ask.heat += w * (0.7 * air + 0.8 * land + 1.2 * cry); ask.flare = Math.max(ask.flare, w * Math.max(0.5 * air, 0.6 * cry)); pulse((k - 0.31) / 0.14, w * land); pulse((((k - 0.52) / 0.13) % 1) * 1.3, w * 0.8 * cry);
  });
  rig.clip('sleep', (b, t, k, w) => { // lies like a stone lion with his chin on his paws. It is the only time the light is low
    const br = Math.sin((t / 5) * TAU); rig.lie += w; b.hips.position.y -= w * 1.62; b.hips.rotation.x += w * 0.02; b.chest.scale.x += w * 0.022 * br; b.chest.scale.y += w * 0.012 * br; b.loin.rotation.y += w * 0.1; b.neck.rotation.x += w * (0.86 + 0.015 * br); b.neck.position.y -= w * 0.26; b.neck.position.z += w * 0.12; b.head.rotation.x -= w * 0.98; b.head.rotation.z += w * 0.07; b.jaw.rotation.x -= w * 0.07; lids(b, w * 1.05); brow(b, w * -0.05); ears(b, w * 0.3, w * 0.2); TAIL.forEach((n, i) => { b[n].rotation.y += w * (0.34 + 0.02 * br); b[n].rotation.x += w * (i ? -0.04 : 0.1); });
    each((q, L) => { paw('fore' + L, w * q * -0.12, 0, w * 1.45); paw('hind' + L, w * q * 0.3, 0, w * 0.75); b['blade' + L].position.y += w * 0.16; }); ask.bud = Math.max(ask.bud, w); ask.out = Math.max(ask.out, w * (0.5 - 0.1 * br));
  });

  /* ------- everything that is worked out after the clips have had their say ------- */
  stand(s, touch(body, ['chest', 'loin', 'hips', 'neck', 'head', 'jaw'], 14), true); rig.tick(legs); skim(s, TAIL, [0, 2.75, -5.2], [0.2, 0.18, 0.16, 0.14, 0.14]);
  // the mane moves as one mind, but every petal has its own weight: each is on a spring of its own, in the creature's space and not the neck's
  const mm = new THREE.Matrix4(), mi = new THREE.Matrix4(), mh = new THREE.Matrix4(), qm = new THREE.Quaternion(), qh = new THREE.Quaternion(), qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), qc = new THREE.Quaternion(), pa = V(), pb = V(), da = V(), db = V(), PET = N12.map((i) => ({ b: rig.bones['petal' + i], L: REACH(i), p: null, v: V(), q: new THREE.Quaternion(), flat: new THREE.Quaternion().setFromAxisAngle(Y, rnd(i * 7.7) * TAU).multiply(qb.setFromAxisAngle(X, -Math.PI / 2)) }));
  let bk = 0, dk = 0, heat = 0, out = 0, gut = 0, flare = 0, draw = 0;
  const dial = (dt, t) => {
    within(rig, rig.bones.mane, mm, qm); mi.copy(mm).invert(); within(rig, rig.bones.head, mh, qh); const h = Math.min(dt, 0.05), fn = ease(clamp(ask.funnel)), bud = ask.bud, sv = ask.shiver, arc = ARC + 0.1 * bk + 0.118 * Math.max(dk, bud) + ask.arc, rho0 = RHO + 0.24 * bk - 0.52 * dk + ask.rho - 0.42 * bud, tilt0 = -0.6 + 0.4 * bk + 0.3 * dk + ask.tilt - 0.85 * bud;
    PET.forEach((o, i) => {
      const calm = 1 - dk, a = hour(i, arc, Math.max(dk, bud)) + ask.spin + 0.05 * bk * wave(t, 0.4, i), ripple = ask.wave * Math.sin(ask.turn * TAU - i * 0.55), rho = rho0 + 0.035 * calm * wave(t, 0.21, i * 1.9) + 0.1 * ripple - (i ? 0 : 0.18 * dk), tilt = tilt0 + 0.07 * calm * wave(t, 0.17, i * 2.3) + sv * 0.2 * Math.sin(t * 31 + i * 2.1) + 0.4 * ripple, roll = 0.17 * calm * wave(t, 0.13, i * 1.3) + 0.2 * dk + sv * 0.26 * Math.sin(t * 27 + i * 3.7);
      pa.set(Math.sin(a) * Math.max(0.12, rho), Math.cos(a) * Math.max(0.12, rho), 0.1 * bk + ask.z + (i % 2 ? -0.08 : 0.05) * calm).applyMatrix4(mm); qa.setFromAxisAngle(Z, -a).multiply(qb.setFromAxisAngle(X, tilt)).multiply(qb.setFromAxisAngle(Y, roll)).premultiply(qm);
      if (fn > 0) { const c = i * TAU / 12 + 0.8 * fn; pb.set(Math.sin(c) * 0.2, Math.cos(c) * 0.2 - 0.26, 2.12 + 0.012 * i).applyMatrix4(mh); pa.lerp(pb, fn); qa.slerp(qc.setFromAxisAngle(Z, -c).multiply(qb.setFromAxisAngle(X, 0.2 + sv * 0.1 * Math.sin(t * 37 + i))).multiply(qb.setFromAxisAngle(Y, 0.3)).premultiply(qh), fn); } // roots together, the twelve of them make one great burning glass before his mouth
      const li = ease(clamp(ask.line * 1.7 - (11 - i) * 0.055)); if (li > 0) { const j = i * 0.52; pb.set(-Math.sin(j) * o.L * 0.5, -0.52 - Math.cos(j) * o.L * 0.5, 2.15 + (11 - i) * 0.27).applyMatrix4(mh); pa.lerp(pb, li); qa.slerp(qb.setFromAxisAngle(Z, -j).premultiply(qh), li); }
      if (!o.p) { o.p = pa.clone(); o.q.copy(qa); } const keen = 1 + 0.4 * fn; for (let n = 0; n < 3; n++) { o.v.addScaledVector(o.v, -Math.min(1, 38 * keen * h / 3)).addScaledVector(da.subVectors(pa, o.p), 800 * h / 3); o.p.addScaledVector(o.v, h / 3); } o.q.slerp(qa, 1 - Math.exp(-18 * keen * h));
      pa.copy(o.p); qa.copy(o.q); const f = fallen[i];
      if (f > 0) { const [x, z] = LIE[i], u = f * f; pa.set(mix(pa.x, x, ease(f)), mix(pa.y, 0.11, u) + 0.14 * Math.abs(settle(f, 0.8, 5, 9)), mix(pa.z, z, ease(f))); qa.slerp(o.flat, ease(f)).multiply(qb.setFromAxisAngle(Y, Math.sin(f * 9) * (1 - f) * 0.9)); }
      else { if (pa.y < 0.12) pa.y = 0.12; da.set(0, 1, 0).applyQuaternion(qa); const low = (0.08 - pa.y) / o.L; if (da.y < low) { const flat = Math.hypot(da.x, da.z) || 1e-3, up = clamp(low, -0.98, 0.98), g = Math.sqrt(1 - up * up) / flat; qa.premultiply(qb.setFromUnitVectors(da, db.set(da.x * g, up, da.z * g).normalize())); } } // no petal goes through the floor: it lies along it
      o.b.scale.setScalar(1 + 0.16 * dk); o.b.position.copy(pa).applyMatrix4(mi); o.b.quaternion.copy(qa).premultiply(qb.copy(qm).invert()); UP.uLife.value[i] = 1 - 0.94 * ramp01(f, 0.6, 1);
    });
  };
  const tint = new THREE.Color(), BASE = new THREE.Color(0x3a0f05), SUN = new THREE.Color(0x641800), ECL = new THREE.Color(0x2a1470), seed = Math.random() * 5;
  rig.tick((t, dt, r) => {
    const B = r.bones, x = (t + seed) % 5.2, shut = x < 0.2 ? Math.sin((x / 0.2) * Math.PI) : 0, e = (v, to, rate) => v + (to - v) * Math.min(1, dt * rate); T.value = t % 3600;
    bk = e(bk, r.telling === 'bright' ? 1 : 0, 3.4); dk = e(dk, r.telling === 'dark' ? 1 : 0, 3); heat = e(heat, ask.heat, 10); out = e(out, ask.out, 12); gut = ask.gut; flare = e(flare, ask.flare, 14); draw = e(draw, ask.draw, 10); if (bk < 0.002) bk = 0; if (dk < 0.002) dk = 0;
    // told bright he stands up to it; told dark he curls round it
    B.neck.rotation.x += -0.2 * bk + 0.14 * dk; B.head.rotation.x += -0.05 * bk + 0.05 * dk; B.chest.rotation.x += -0.04 * bk + 0.03 * dk; each((q, L) => { B['brow' + L].rotation.z += q * (0.3 * bk + 0.05 * dk); B['blade' + L].position.y += 0.1 * dk; const l = B['lid' + L]; l.scale.y = clamp(l.scale.y + 1.32 * shut - 0.22 * bk - 0.42 * dk, 0.5, 2.3); B['pup' + L].scale.setScalar(Math.max(0.05, 1 + 0.55 * dk - 0.12 * Math.min(1, heat))); });
    dial(dt, t);
    const g = 1 - 0.6 * gut, open = Math.max(0, B.jaw.rotation.x - 0.09); B.maw.scale.y += open * 4.2; B.maw.scale.z += open * 0.2; B.maw.position.y -= open * 0.42;
    UP.uBurn.value = clamp(Math.max(bk, flare * (1 - dk))); UP.uDark.value = dk; UB.value = bk; UF.uHeat.value = (1 + 0.3 * bk + 0.5 * heat) * g; UF.uDark.value = dk; UF.uOut.value = clamp(out); UV.uDark.value = dk; UV.uGlow.value = (1 + 0.3 * bk + 0.3 * Math.max(0, heat)) * g; UV.uReach.value = Math.min(mix(1.5, 0.62, dk), mix(1.5, 0.36, draw), mix(1.5, 0.1, out)); UV.uWide.value = 1 + 0.9 * bk + 0.4 * clamp(heat) - 0.25 * dk; UV.uWave.value = ask.at; UV.uWaveK.value = ask.beam * (1 - out); UY.uDim.value = clamp(out * 1.05 - 0.05); UE.uMuch.value = (0.34 + 0.66 * bk + 0.4 * clamp(heat)) * (1 - 0.85 * out);
    const fl = r._flash / (r._flashLen || 1); uFlash.value.set(r._flashColor.r, r._flashColor.g, r._flashColor.b, clamp(fl * 0.85)); const M = body.material; if (fl > 0) { M.emissive.copy(r._flashColor); M.emissiveIntensity = fl; } else { M.emissive.copy(tint.copy(BASE).lerp(SUN, bk).lerp(ECL, dk)); M.emissiveIntensity = (0.35 + 0.25 * Math.max(0, heat) + 0.06 * bk - 0.1 * dk) * g * (1 - out); } M.color.setRGB(1, 1, 1).multiplyScalar(1 - 0.1 * bk - 0.62 * dk - 0.3 * out);
    corona.visible = dk > 0.01; flames.visible = bk > 0.01; hHeart.material.color.set(dk > 0.5 ? 0x8a6cff : 0xffc46a); hHeart.material.opacity = (0.17 + 0.05 * bk + 0.12 * clamp(heat) - 0.04 * dk) * g * (1 - out); hHeart.scale.setScalar(4.2 + 1.2 * clamp(heat) + 0.6 * bk); hMouth.material.opacity = clamp(open * 1.5) * 0.36 * (1 - out); hMouth.scale.setScalar(1.3 + 1.7 * clamp(open * 1.3));
    for (const n in ask) ask[n] = 0; fallen.fill(0);
  });
  return rig;
}
