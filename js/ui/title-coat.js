// The storm coat of the title picture: the hero's own coat grown down to the calves, cut from the same cloth, with the same dark hem and pale line. It starts under the belt, lies over the
// short skirt and hides it, and the wind has it: pressed against the legs on one side, lifting in soft folds on the other. A few hundred points, worked out afresh each frame.
//
//   const coat = makeCoat(human, 'A' | 'B')      hangs on the hips; every other motion of the body carries it along
//   coat.update(dt, wind, k)                     wind: -1..1, + blows toward the wearer's left; k: how hard, 0 to about 1.3
//   coat.dispose()
import * as THREE from 'three';
import { toon, castMaterial, outlineMaterial } from '../core/toon.js';

const CLOTH = 0x34526b, HEM = 0x22384c, LINE = 0xdff3ee, LINING = 0x86aab0, INK = 0x131d28, TAU = Math.PI * 2, D = Math.PI / 180;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t, sm = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
// Rows down the cloth. Where a colour starts, the drawn rows come in pairs, so the border stays crisp.
const V = [0, 0.055, 0.12, 0.2, 0.28, 0.36, 0.44, 0.52, 0.6, 0.68, 0.76, 0.83, 0.885, 0.908, 0.955, 1], BAND = [12, 13], M = V.length, THICK = 0.009;

export function makeCoat(h, look = 'A') {
  // the short coat underneath, as js/humans/cast.js cuts it: where it starts and ends, how wide it is there
  const N = h.quality === 'high' ? 18 : 13 /* columns to a side */, B = look === 'B', d = h.d, top = lerp(d.hipY, d.neckY, 0.34), end = B ? 0.58 : 0.69, r0 = [0.122, 0.102], r1 = B ? [0.203, 0.222] : [0.19, 0.18], S1 = top - end, L = top - (B ? 0.3 : 0.27), hips = h.abs.hips.y;
  const under = (s, k) => { const t = s / S1, e = Math.pow(Math.min(1, t), 0.8); return lerp(r0[k], r1[k], e) + 0.012 * Math.sin(Math.min(1, t * 2.2) * Math.PI) + 0.005 + (B ? 0.04 : 0.018) * Math.min(1, t * 1.6) + Math.max(0, s - S1) * 0.1; };
  const J = []; V.forEach((_, i) => { J.push(i); if (BAND.includes(i)) J.push(i); }); const Q = J.length, n = 2 * N * (Q + M), hn = 2 * N * 2 * M; // drawn: outside with its colour borders, then the lining
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3), idx = [], hp = new Float32Array(hn * 3), hnor = new Float32Array(hn * 3), hix = [], c = new THREE.Color();
  // columns: closer together at the edges, for the bound front and the vent
  const U = Array.from({ length: N }, (_, j) => (j === 0 ? 0 : j === N - 1 ? 1 : 0.045 + (j - 1) / (N - 3) * 0.91)), front = (v) => lerp(48, 62, v) * D, az = (side, j, v) => side * lerp(front(v), Math.PI + 0.07, U[j]);
  const fold = (a, v) => Math.cos(a * 8.5 + 0.7 + 0.5 * Math.sin(v * 2.4)), out = (side, i, j) => (side > 0 ? 0 : 1) * N * Q + i * N + j, inn = (side, i, j) => 2 * N * Q + (side > 0 ? 0 : 1) * N * M + i * N + j, hul = (side, lay, i, j) => ((side > 0 ? 0 : 2) + lay) * N * M + i * N + j;
  const quad = (list, a, b, e, f, way) => (way > 0 ? list.push(a, e, b, b, e, f) : list.push(a, b, e, b, f, e));   // a b over e f
  for (const side of [1, -1]) {
    for (let q = 0; q < Q; q++) for (let j = 0; j < N; j++) {
      const v = V[J[q]], a = az(side, j, v), band = q > BAND[1] + 1 ? HEM : q > BAND[0] && q <= BAND[1] + 1 ? LINE : CLOTH, edge = U[j] < 0.05 || (U[j] > 0.95 && v > 0.4);
      c.set(edge && band !== LINE ? HEM : band); const deep = 0.5 - 0.5 * fold(a, v), k = (1 - 0.3 * deep * deep * sm(0.08, 0.6, v)) * lerp(0.8, 1.02, sm(0, 0.1, v)); col.set([c.r * k, c.g * k, c.b * lerp(1, k, 0.85)], out(side, q, j) * 3);
      if (q < Q - 1 && j < N - 1 && J[q] !== J[q + 1]) quad(idx, out(side, q, j), out(side, q, j + 1), out(side, q + 1, j), out(side, q + 1, j + 1), side);
    }
    for (let i = 0; i < M; i++) for (let j = 0; j < N; j++) { c.set(LINING); const k = lerp(0.62, 1, sm(0, 0.8, V[i])); col.set([c.r * k, c.g * k, c.b * k], inn(side, i, j) * 3); if (i < M - 1 && j < N - 1) { quad(idx, inn(side, i, j), inn(side, i, j + 1), inn(side, i + 1, j), inn(side, i + 1, j + 1), -side); for (const lay of [0, 1]) quad(hix, hul(side, lay, i, j), hul(side, lay, i, j + 1), hul(side, lay, i + 1, j), hul(side, lay, i + 1, j + 1), lay ? -side : side); } }
    // the ink's own hull is closed round the hem and both edges
    const rim = []; for (let i = 0; i < M; i++) rim.push([i, 0]); for (let j = 1; j < N; j++) rim.push([M - 1, j]); for (let i = M - 2; i >= 0; i--) rim.push([i, N - 1]); for (let k = 0; k < rim.length - 1; k++) quad(hix, hul(side, 0, ...rim[k]), hul(side, 0, ...rim[k + 1]), hul(side, 1, ...rim[k]), hul(side, 1, ...rim[k + 1]), -side);
  }
  const live = (a) => new THREE.BufferAttribute(a, 3).setUsage(THREE.DynamicDrawUsage), g = new THREE.BufferGeometry(), gh = new THREE.BufferGeometry(); g.setAttribute('position', live(pos)); g.setAttribute('normal', live(nor)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('shine', new THREE.BufferAttribute(new Float32Array(n), 1)); g.setIndex(idx); gh.setAttribute('position', live(hp)); gh.setAttribute('normal', live(hnor)); gh.setIndex(hix);
  const cloth = new THREE.Mesh(g, castMaterial(toon(0xffffff, { vertexColors: true }))), line = new THREE.Mesh(gh, outlineMaterial(2, INK)), o = new THREE.Group(); cloth.castShadow = true; line.userData.isOutline = true; o.add(cloth, line); o.name = 'coat'; o.position.y = -hips; for (const m of o.children) m.frustumCulled = false; h.bones.hips.add(o);

  // what never changes about each point: where round the body, how far down the cloth, how loose
  const CUT = {}; for (const side of [1, -1]) CUT[side] = V.flatMap((v, i) => U.map((u, j) => {
    const a = az(side, j, v), sa = Math.sin(a), ca = Math.cos(a), near = Math.exp(-(((Math.PI - Math.abs(a)) / 0.9) ** 2)), corner = u < 0.5 ? 1 - sm(0, 0.2, u) : sm(0.82, 1, u) * 0.6, len = L * (0.9 + 0.1 * Math.max(0, -ca)) * (1 - 0.045 * corner), s = v * len, wind = (lee) => 0.04 + 0.96 * sm(-0.95, 0.8, lee);
    return { v, a, sa, ca, s, ds: i ? (v - V[i - 1]) * len : 0, r0: under(s, 0), r1: under(s, 1), lee: wind(sa), luff: wind(-sa), vent: near * sm(0.34, 0.95, v), loose: sm(0.08, 1, v) * (0.55 + 0.75 * v), rip: Math.pow(v, 1.6), pleat: (0.006 + 0.026 * v) * sm(0.04, 0.5, v) * (fold(a, v) - 0.2), over: side > 0 ? 0.008 * near : 0, end: sm(0.5, 1, v) };
  }));
  const P = new Float32Array(M * N * 3), Nn = new Float32Array(M * N * 3), lag = new Float32Array(M), knee = [new THREE.Vector3(), new THREE.Vector3()], ank = [new THREE.Vector3(), new THREE.Vector3()], hip = [new THREE.Vector3(), new THREE.Vector3()], q1 = new THREE.Quaternion(), e1 = new THREE.Vector3(); let t = 0, first = true, wd = 0;
  /** Out of a leg the cloth has blown against: round it, never through it. */
  const clear = (p, y, w) => { for (let q = 0; q < 2; q++) { const A = hip[q], K = knee[q], E = ank[q], low = y < K.y, f = low ? clamp((K.y - y) / Math.max(0.05, K.y - E.y)) : clamp((A.y - y) / Math.max(0.05, A.y - K.y)), x = low ? lerp(K.x, E.x, f) : lerp(A.x, K.x, f), z = low ? lerp(K.z, E.z, f) : lerp(A.z, K.z, f), R = y < h.boot ? 0.112 : lerp(0.092, 0.078, clamp((A.y - y) / 0.3)), dx = p[0] - x, dz = p[1] - z, l = Math.hypot(dx, dz); if (l < R) { const s = R / (l || 1); p[0] = x + (l ? dx * s : 0); p[1] = z + (l ? dz * s : -R); } } };
  h.boot = B ? 0.38 : 0.32;
  function update(dt, wind = 0, k = 0) {
    t += dt; wd = first ? wind : wd + (wind - wd) * Math.min(1, dt * 6); for (let i = 0; i < M; i++) lag[i] = first || !i ? k : lag[i] + (lag[i - 1] - lag[i]) * Math.min(1, dt * 26); first = false;     // a gust runs down the cloth
    for (const [q, s] of [[0, 'L'], [1, 'R']]) { const l = h.bones['leg' + s], sh = h.bones['shin' + s], f = h.bones['foot' + s]; hip[q].copy(l.position); knee[q].copy(sh.position).applyQuaternion(l.quaternion).add(l.position); ank[q].copy(f.position).applyQuaternion(q1.copy(l.quaternion).multiply(sh.quaternion)).add(knee[q]); for (const v of [hip[q], knee[q], ank[q]]) v.y += hips; }
    const way = Math.sign(wd) || 1, W = Math.abs(wd), p = [0, 0];
    for (const side of [1, -1]) {
      const C = CUT[side];
      for (let j = 0; j < N; j++) {
        let y = top - 0.004, bx = 0, bz = 0, px = 0, pz = 0;
        for (let i = 0; i < M; i++) {
          const c = C[i * N + j], { v, a, s, ds, r0: ux, r1: uz } = c, kk = lag[i], give = (way > 0 ? c.lee : c.luff) + (side * way > 0 ? 0.34 : -0.42) * c.vent, tilt = 1.12 * (1 - Math.exp(-1.5 * kk * W * Math.max(0, give) * c.loose)), rip = kk * c.rip * (0.35 + 0.65 * W);
          const w1 = Math.sin(v * 7.2 - t * 6.6 + a * 1.7 * way), w2 = Math.sin(v * 12.5 - t * 10.9 + a * 3.3 * way + 1), lift = Math.max(s < S1 ? 0 : -0.03, c.pleat * (1 - 0.35 * tilt) + (0.034 * w1 + 0.013 * w2) * rip * (0.3 + 0.7 * Math.max(0, give)) + c.over), away = Math.sin(tilt) * ds;
          bx += away * way; bz -= away * 0.2; p[0] = c.sa * (ux + lift) + bx; p[1] = c.ca * (uz + lift) + bz;
          if (i) { if (s > S1 * 0.7) clear(p, y - ds * 0.8); if (s < S1 * 1.12) { const e = Math.hypot(p[0] / ux, p[1] / uz); if (e < 1) { p[0] /= e; p[1] /= e; } } const dx = p[0] - px, dz = p[1] - pz, far = Math.hypot(dx, dz), most = ds * 0.93; if (far > most && s > S1) { p[0] = px + dx * most / far; p[1] = pz + dz * most / far; } y -= Math.sqrt(Math.max((ds * 0.36) ** 2, ds * ds - Math.min(far, most) ** 2)) - 0.08 * w2 * rip * ds * c.end; }
          px = p[0]; pz = p[1]; const o3 = (i * N + j) * 3; P[o3] = px; P[o3 + 1] = y; P[o3 + 2] = pz;
        }
      }
      for (let i = 0; i < M; i++) for (let j = 0; j < N; j++) {
        const a = (i * N + Math.max(0, j - 1)) * 3, b = (i * N + Math.min(N - 1, j + 1)) * 3, u = (Math.max(0, i - 1) * N + j) * 3, w = (Math.min(M - 1, i + 1) * N + j) * 3, ax = P[b] - P[a], ay = P[b + 1] - P[a + 1], az2 = P[b + 2] - P[a + 2], cx = P[w] - P[u], cy = P[w + 1] - P[u + 1], cz = P[w + 2] - P[u + 2]; let x = cy * az2 - cz * ay, y = cz * ax - cx * az2, z = cx * ay - cy * ax; const l = side / (Math.hypot(x, y, z) || 1), o3 = (i * N + j) * 3; Nn[o3] = x * l; Nn[o3 + 1] = y * l; Nn[o3 + 2] = z * l;
      }
      for (let q = 0; q < Q; q++) for (let j = 0; j < N; j++) { const f = (J[q] * N + j) * 3, e = out(side, q, j) * 3; for (let m = 0; m < 3; m++) { pos[e + m] = P[f + m]; nor[e + m] = Nn[f + m]; } }
      for (let i = 0; i < M; i++) for (let j = 0; j < N; j++) {
        const f = (i * N + j) * 3, e = inn(side, i, j) * 3, a = hul(side, 0, i, j) * 3, b = hul(side, 1, i, j) * 3, th = i ? THICK : 0.002; e1.set(0, 0, 0); if (i === M - 1) { const u = ((i - 1) * N + j) * 3; e1.set(P[f] - P[u], P[f + 1] - P[u + 1], P[f + 2] - P[u + 2]).normalize(); } if (j === 0 || j === N - 1) { const u = (i * N + (j ? j - 1 : 1)) * 3; _.set(P[f] - P[u], P[f + 1] - P[u + 1], P[f + 2] - P[u + 2]).normalize(); e1.add(_); }
        for (let m = 0; m < 3; m++) { const nn = Nn[f + m], x = m === 0 ? e1.x : m === 1 ? e1.y : e1.z, r = i === M - 1 || j === 0 || j === N - 1; pos[e + m] = hp[b + m] = P[f + m] - nn * th; nor[e + m] = -nn; hp[a + m] = P[f + m]; hnor[a + m] = r ? x + nn * 0.35 : nn; hnor[b + m] = r ? x - nn * 0.35 : -nn; }
      }
    }
    for (const q of [g, gh]) q.attributes.position.needsUpdate = q.attributes.normal.needsUpdate = true;
  }
  if (h._clear !== undefined && !h.roomy) { h.roomy = true; h._clear += 0.115; }   // a hanging arm keeps clear of the wider cloth
  update(0, 0, 0); first = true;
  return { o, cloth, update, dispose() { o.removeFromParent(); g.dispose(); gh.dispose(); cloth.material.dispose(); } };
}
const _ = new THREE.Vector3();
