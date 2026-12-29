// Vines and caps, as the player knows them from the try-out: one mesh for all vines, laid afresh every frame for those in sight; the caps in a few instanced draws, each squashed as it was landed on. js/core/vines.js holds the rules.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { toon, outlineMaterial } from '../core/toon.js';
import { clamp, lerp, thin, fadingInk } from '../world/util.js';
import { tube, ball, lathe } from '../creatures/drumlin.js';
import { Flock } from './flock.js';
import { ELDEST } from './layout.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), C = (h) => new THREE.Color(h), TAU = Math.PI * 2;
/** A colour for every corner: fn(x, y, z) -> Color, or a number. */
export const paint = (g, fn) => { g = g.index ? g.toNonIndexed() : g; const p = g.attributes.position, a = new Float32Array(p.count * 3); for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k); for (let i = 0; i < p.count; i++) { const c = typeof fn === 'function' ? fn(p.getX(i), p.getY(i), p.getZ(i)) : C(fn); a.set([c.r, c.g, c.b], i * 3); } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; };
export const bare = (list) => mergeGeometries(list.map((g) => paint(g, 0xffffff)));
/** The round end of a stem, ten metres tall, would be a spike through its mushroom. */ const blunt = (g) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) > 1) p.setY(i, 1); return g; };
const CAPC = [0x3a9fb4, 0xd0567a, 0xe09a3c, 0x7a5ac0].map(C);

export function createCaps(place, group, low) {
  const { caps, phys } = place, m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), up = V(0, 1, 0), at = V(), size = V(), far = 130, ink = low ? 0 : 2.4;
  const top = paint(lathe([[0.93, -0.27], [1.02, -0.21], [0.98, -0.1], [0.8, -0.02], [0.5, 0], [0, 0.01]], 22), (x, y, z) => C(0xffffff).lerp(C(0xc8c8d4), clamp((Math.hypot(x, z) - 0.7) * 2))), dots = paint(bare(Array.from({ length: 9 }, (_, k) => { const a = k * 2.4, d = 0.16 + 0.085 * k, s = 0.07 + 0.032 * (k % 3); return ball(s, 0.018, s, 7, 4).translate(Math.sin(a) * d, -Math.max(0, d - 0.75) * 0.3, Math.cos(a) * d); })), 0xfff8e4);
  const under = paint(bare([lathe([[0, -0.25], [0.8, -0.285], [0.95, -0.265]], 18), ...Array.from({ length: 14 }, (_, i) => new THREE.BoxGeometry(0.02, 0.05, 0.62).translate(0, -0.29, 0.56).rotateY(i * 0.449))]), (x, y, z) => C(0xfff0d0).lerp(C(0x9ff0dc), clamp(1 - Math.hypot(x, z)) * 0.6));
  const stem = paint(blunt(tube([[0, -0.05, 0], [0.04, 0.5, 0], [0, 1, 0]], (u) => lerp(0.34, 0.24, u) + 0.16 * Math.exp(-u * 14), { seg: 8, sides: 10 })), (x, y) => C(0x3a7a80).lerp(C(0xeafbe6), clamp(y))), bracket = paint(ball(1.05, 0.34, 0.8, 12, 7).translate(0, -0.42, 0), (x, y) => C(0x8a6a50).lerp(C(0xe8d2a8), clamp((y + 0.8) * 1.4)));
  const T = [], U = [], S = [], B = []; caps.forEach((c, i) => { const h = (c.h = c.y - phys.terrain(c.x, c.z)), wall = c.y > 3 && Math.hypot(c.x - ELDEST.x, c.z - ELDEST.z) < 30, it = (more) => ({ m: new THREE.Matrix4(), x: c.x, y: c.y, z: c.z, r: c.r * 1.2, ...more }); c.top = it({ c: CAPC[c.roof ? (i * 5) % 4 : c.goal ? 2 : i % 4] }); c.under = it(); c.foot = wall ? it({ wall }) : it({ y: c.y - h / 2, r: c.r + h / 2 }); T.push(c.top); U.push(c.under); (wall ? B : S).push(c.foot); });
  const mat = toon(0xffffff, { vertexColors: true }), flocks = [new Flock(top, mat, T, { far, ink, cast: true, name: 'caps' }), new Flock(under, mat, U, { far: 90, name: 'gills' }), new Flock(dots, mat, U, { far: 60, name: 'dots' }), new Flock(stem, mat, S, { far, ink, cast: true, name: 'stems' }), new Flock(bracket, mat, B, { far, ink, name: 'brackets' })]; for (const f of flocks) group.add(f.mesh);
  const set = (c) => { const k = clamp(c.k, -0.5, 0.62), s = 1 - k * 0.42, w = c.r * (1 + k * 0.13), th = clamp(c.r, 1.8, 3.3), dy = -k * Math.min(0.9, c.h * 0.2); m4.compose(at.set(c.x, c.y + dy, c.z), q.identity(), size.set(w, th * s, w)); c.top.m.copy(m4); c.under.m.copy(m4); if (c.foot.wall) c.foot.m.compose(at.set(c.x, c.y - 0.25, c.z), q.setFromAxisAngle(up, Math.atan2(c.x - ELDEST.x, c.z - ELDEST.z)), size.set(w * 0.8, w, w * 0.8)); else c.foot.m.compose(at.set(c.x, c.y - c.h, c.z), q.setFromAxisAngle(up, c.x), size.set(w, c.h + dy - 0.24 * th, w)); };
  caps.forEach(set);
  return { flocks, /** Soft light under each: [x, y, z, size, colour]. */ glows: caps.map((c) => [c.x, c.y - 0.9, c.z, c.r * 2.6, c.goal && !c.roof ? 0xffc870 : 0x9ff5e0]),
    /** True while one of them still wobbles: then the flocks have to be packed again. */ update(dt) { let live = false; dt = Math.min(dt, 0.04); for (const c of caps) { if (c.push) { c.kv += c.push * 7; c.push = 0; } if (!c.k && !c.kv) continue; c.kv += (-c.k * 170 - c.kv * 9) * dt; c.k = clamp(c.k + c.kv * dt, -0.5, 0.62); if (Math.abs(c.k) + Math.abs(c.kv) < 0.004) c.k = c.kv = 0; set(c); live = true; } return live; } };
}

const SEG = 14, SD = 5, NV = (SEG + 1) * SD, LV = 15, PER = NV + LV * 6;
/** greens: five colours, dark to bright. */
export function createVines(place, group, greens, low) {
  const vines = place.vines, n0 = vines.length, vg = new THREE.BufferGeometry(), f32 = () => new THREE.BufferAttribute(new Float32Array(n0 * PER * 3), 3).setUsage(THREE.DynamicDrawUsage), pos = f32(), nor = f32(), col = f32(), vp = pos.array, vn = nor.array, one = [];
  for (let s = 0; s < SEG; s++) for (let k = 0; k < SD; k++) { const a = s * SD + k, b = s * SD + (k + 1) % SD; one.push(a, b, a + SD, b, b + SD, a + SD); } for (let l = 0; l < LV * 6; l++) one.push(NV + l); const ix = new Uint32Array(n0 * one.length);
  vines.forEach((v, i) => { for (let j = 0; j < PER; j++) { const s = Math.floor(j / SD), c = j < NV ? C(s % 4 === 0 ? 0x9ccc58 : 0x5aa04a) : greens[2 + (Math.floor((j - NV) / 6) + i) % 3]; col.setXYZ(i * PER + j, c.r, c.g, c.b); } });
  vg.setAttribute('position', pos); vg.setAttribute('normal', nor); vg.setAttribute('color', col); vg.setIndex(new THREE.BufferAttribute(ix, 1).setUsage(THREE.DynamicDrawUsage)); const rope = new THREE.Mesh(vg, toon(0xffffff, { vertexColors: true, side: THREE.DoubleSide })); { const m = rope.material, was = m.onBeforeCompile, k = m.customProgramCacheKey; m.onBeforeCompile = (s, r) => { was.call(m, s, r); thin(s, false, 1); }; m.customProgramCacheKey = () => k.call(m) + '-near'; } /* a vine right before the lens was a green wall */ rope.frustumCulled = false; rope.name = 'vines'; group.add(rope);
  if (!low) { const o = new THREE.Mesh(vg, fadingInk(outlineMaterial(0.9, 0x1c3a2c))); o.userData.isOutline = true; o.frustumCulled = false; rope.add(o); }      // the same corners, so that the line moves with the vine
  const P = V(), Q = V(), D = V(), X = V(), Y = V(), N = V(), pts = Array.from({ length: SEG + 1 }, () => V()), W3 = (w, a) => { vp[w] = a.x; vp[w + 1] = a.y; vp[w + 2] = a.z; };
  function lay(i, st) {
    const v = vines[i], u = st?.u || [0, -1, 0], lag = st?.lag || [0, 0], g = st?.grip || 0, len = v.len, o = i * PER, bx = lag[0] - u[0], bz = lag[1] - u[2];
    for (let s = 0; s <= SEG; s++) { const d = s / SEG * len, k = g ? Math.min(1, d / g) : d / len, bow = (g ? 0.5 : 0.8) * k * (1 - k) * (g || len) * 0.9; P.set(v.a[0] + u[0] * Math.min(d, g || len) + bx * bow, v.a[1] + u[1] * Math.min(d, g || len), v.a[2] + u[2] * Math.min(d, g || len) + bz * bow); if (g && d > g) { const e = d - g, w = Math.min(1, e / 2.5), hx = lerp(u[0], lag[0] * 0.5, w), hz = lerp(u[2], lag[1] * 0.5, w); P.x += hx * e; P.z += hz * e; P.y -= Math.sqrt(Math.max(0.1, 1 - hx * hx - hz * hz)) * e; } pts[s].copy(P); }
    for (let s = 0; s <= SEG; s++) { D.subVectors(pts[Math.min(SEG, s + 1)], pts[Math.max(0, s - 1)]).normalize(); X.set(1, 0, 0.01).cross(D).normalize(); Y.crossVectors(D, X); const r = lerp(0.115, 0.06, (s / SEG) ** 2); for (let k = 0; k < SD; k++) { const a = k / SD * TAU, w = (o + s * SD + k) * 3; N.copy(X).multiplyScalar(Math.cos(a)).addScaledVector(Y, Math.sin(a)); vn[w] = N.x; vn[w + 1] = N.y; vn[w + 2] = N.z; vp[w] = pts[s].x + N.x * r; vp[w + 1] = pts[s].y + N.y * r; vp[w + 2] = pts[s].z + N.z * r; } }
    for (let l = 0; l < LV; l++) {
      const f = (l + 0.6) / LV, s = Math.min(SEG - 1, Math.floor(f * SEG)), a = l * 2.4 + i, end = l >= LV - 3, big = end ? 0.85 : 0.5, q = (o + NV + l * 6) * 3; if (end) P.copy(pts[SEG]); else P.lerpVectors(pts[s], pts[s + 1], f * SEG - s); if (g && Math.abs(f * len - g) < 0.7) { /* where your hands are */ for (let j = 0; j < 6; j++) W3(q + j * 3, P); continue; }
      D.set(Math.sin(a), end ? -1.1 : -0.55, Math.cos(a)).normalize(); X.set(Math.cos(a), 0, -Math.sin(a)); N.crossVectors(X, D).normalize(); Q.copy(P).addScaledVector(D, big); Y.copy(P).addScaledVector(D, big * 0.45); W3(q, P); W3(q + 9, P); W3(q + 6, Q); W3(q + 12, Q); X.multiplyScalar(big * 0.3); W3(q + 3, D.copy(Y).add(X)); W3(q + 15, D.copy(Y).sub(X)); for (let j = 0; j < 6; j++) { const w = q + j * 3; vn[w] = N.x; vn[w + 1] = N.y; vn[w + 2] = N.z; }
    }
  }
  return { mesh: rope,
    /** list: G.player.vines.list. Only what is near and before the lens is laid and drawn; one whose flag has not come yet is not there. fight: where a battle is, or null: round it they are drawn aside, or one hangs before the lens. */
    update(list, camera, flags = {}, fight = null) { const e = camera.position; let n = 0; camera.getWorldDirection(Q); const dx = Q.x, dy = Q.y, dz = Q.z; for (let i = 0; i < n0; i++) { const v = vines[i], ax = v.a[0] - e.x, ay = v.a[1] - v.len / 2 - e.y, az = v.a[2] - e.z, d = Math.hypot(ax, ay, az); if (d > 85 || (d > 16 && ax * dx + ay * dy + az * dz < d * 0.25) || (v.need && !flags[v.need]) || (fight && Math.hypot(v.a[0] - fight.x, v.a[2] - fight.z) < 17)) continue; lay(i, list?.[i]?.v === v ? list[i] : null); for (let k = 0; k < one.length; k++) ix[n + k] = one[k] + i * PER; n += one.length; } vg.setDrawRange(0, n); rope.visible = n > 0; vg.index.needsUpdate = pos.needsUpdate = nor.needsUpdate = true; } };
}
