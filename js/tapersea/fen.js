// What stands and grows in the Low Reeds: reeds with brown heads, sedge on the banks, willows with their hair in the water, sunken weirs of wattle, old fence posts, culverts in the dyke.
import * as THREE from 'three';
import { toon } from '../core/toon.js';
import { createFoliage } from '../world/foliage.js';
import { geo, LEAF, patch, rng, lerp, clamp } from '../world/util.js';
import { SEDGE_GLSL, lit } from './terrain.js';
import { WILLOWS, WEIRS, CULVERTS, WATER, DYKE, NORTHWALL, KEEP, offDeep, waterAt, MUDWAYS } from './layout.js';

const BARK = 0x4a4038, BARK2 = 0x5c5246, WATTLE = 0x6e5c46, WATTLE2 = 0x57493a, POST = 0x40382f, NO = { ink: false };

/** Near plants: a window of tufts round the lens (js/world/foliage.js). Reeds take the place of the isle's tall grass. */
export function createReeds(G, U, F) {
  const tall = F.tall.slice(); for (let i = 0; i < tall.length; i++) tall[i] = Math.max(tall[i], F.reed[i] * 0.85);
  return createFoliage(G, U, { ...F, tall }, {
    id: 'fen', tone: SEDGE_GLSL,
    col: [
      `vCol = mix(gt * .82, mix(gt * 1.18, ${lit(0xc2cc9c)}, .14 + .30 * smoothstep(.45, .7, gust)), aT);`,
      `vec3 lo = ${lit(0x3a5044)}, hi = mix(${lit(0x7e9a72)}, ${lit(0xb4b584)}, aOff.w); vCol = aC > .5 ? mix(${lit(0x5a3828)}, ${lit(0x7c5238)}, aOff.z) : mix(lo, hi, aT * (.72 + .40 * smoothstep(.45, .7, gust)));`,
      `vec3 pk = mix(${lit(0xf2d45c)}, ${lit(0xf6ecd0)}, step(.55, aOff.w)); vCol = aC > .5 ? mix(pk, pk * 1.12, step(1.5, aC)) : gt * .8;`,
    ],
    shapes({ blade, octa, rng }) {
      const r = rng(21), short = [], reeds = [], star = [];
      for (let i = 0; i < 5; i++) short.push(blade(r, 0.34, 0.045, 0.46, 0.26));
      for (let i = 0; i < 9; i++) { const b = blade(r, 0.46, 0.055, 1.95, 0.42); reeds.push(b); if (i < 4) { const [x, y, z] = b.p.slice(6), w = 0.048; for (const [ax, az] of [[w, 0], [0, w]]) reeds.push({ p: [x - ax, y - 0.34, z - az, x + ax, y - 0.34, z + az, x + ax, y + 0.02, z + az], t: [0.8, 0.8, 0.95], c: 1 }, { p: [x - ax, y - 0.34, z - az, x + ax, y + 0.02, z + az, x - ax, y + 0.02, z - az], t: [0.8, 0.95, 0.95], c: 1 }); } }
      for (let i = 0; i < 3; i++) { const b = blade(r, 0.3, 0.02, 0.3, 0.1); star.push(b); const [x, y, z] = b.p.slice(6); star.push(...octa(x, y, z, 0.075 + r() * 0.03, 0.5, i % 2 ? 1 : 2)); }
      return [short, reeds, star];
    },
  });
}

/** Far belts of reed: seven hundred ragged clumps in one call, so that the fen has a grain all the way out to the fog. */
export function createBelts(U, F) {
  const r = rng(33), P = [], T = [], base = []; for (let i = 0; i < 11; i++) { const a = i * 0.9 + r() * 0.5, q = 0.25 + r() * 1.05, x = Math.cos(a) * q, z = Math.sin(a) * q, w = 0.13 + r() * 0.08, h = 1.5 + r() * 0.9, f = r() * 3.14, lx = (r() - 0.5) * 0.5, lz = (r() - 0.5) * 0.5; P.push(x - Math.cos(f) * w, -0.4, z - Math.sin(f) * w, x + Math.cos(f) * w, -0.4, z + Math.sin(f) * w, x + lx, h, z + lz); T.push(0, 0, 1); }
  const { nx, nz, cell, x0, z0, W, h, reed } = F; for (let j = 0; j < nz; j++) for (let a = 0; a < nx; a++) { const i = j * W + a; if (reed[i] < 0.3 || r() > 0.26 * reed[i]) continue; const x = x0 + (a + r()) * cell, z = z0 + (j + r()) * cell; if (KEEP.some(([kx, kz, kr]) => (x - kx) ** 2 + (z - kz) ** 2 < (kr + 1.4) ** 2)) continue; base.push(x, h[i], z, r()); }
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(new Array(P.length / 3).fill([0, 1, 0]).flat(), 3)); g.setAttribute('aT', new THREE.Float32BufferAttribute(T, 1)); g.setAttribute('aB', new THREE.InstancedBufferAttribute(new Float32Array(base), 4)); g.instanceCount = base.length / 4;
  const m = new THREE.Mesh(g, patch(toon(0xffffff, { rim: 0, side: THREE.DoubleSide }), 't-belt', (s) => {
    Object.assign(s.uniforms, { uTime: U.uTime, uGust: U.uGust }); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aT; attribute vec4 aB; varying vec3 vCol; uniform float uTime, uGust;').replace('#include <begin_vertex>', `float an = aB.w * 40., k = .8 + .5 * fract(aB.w * 7.), ca = cos(an), sa = sin(an); vec3 q = position * vec3(1., k, 1.); q.xz = mat2(ca, sa, -sa, ca) * q.xz; q.x += aT * uGust * (.12 * sin(uTime * 1.7 + aB.x * .3 + aB.z * .2) + .16); vec3 transformed = aB.xyz + q * smoothstep(16., 26., distance(aB.xz, cameraPosition.xz)); vCol = mix(${lit(0x3f5446)}, mix(${lit(0x7c946c)}, ${lit(0xaeb084)}, fract(aB.w * 13.)), aT);`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vCol;').replace('#include <color_fragment>', 'diffuseColor.rgb = vCol;').replace('#include <normal_fragment_begin>', 'float faceDirection = 1.0; vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;');
  })); m.frustumCulled = false; m.matrixAutoUpdate = false; m.name = 'belts'; return m;
}

/** Willows: trunk and boughs with ink from the kit, and one mesh for all their hanging hair. */
function willows(kit, U) {
  const r = rng(71), P = [], N = [], C = [], S = [], c = new THREE.Color(), hues = [0x6f8a60, 0x86a070, 0x5a7658, 0xa0ae7c].map((h) => new THREE.Color(h));
  /** One hanging strand, ragged at the end: from a point on the crown outward and down. */
  const strand = (x, y, z, ox, oz, len, w, floor) => { const n = 3, side = [-oz, ox], tone = hues[Math.floor(r() * 4)], q = []; for (let i = 0; i <= n; i++) { const t = i / n, out = Math.sin(Math.min(1, t * 1.5) * Math.PI / 2) * 0.75, X = x + ox * out, Z = z + oz * out, Y = Math.max(floor, y - len * t * t * 0.55 - len * t * 0.45), W = w * (1 - t * 0.55) * (i === n ? 0 : 1); q.push([X - side[0] * W, Y, Z - side[1] * W, X + side[0] * W, Y, Z + side[1] * W, t]); }
    for (let i = 1; i <= n; i++) { const a = q[i - 1], b = q[i]; for (const [v, t] of [[a.slice(0, 3), a[6]], [a.slice(3, 6), a[6]], [b.slice(0, 3), b[6]], ...(i < n ? [[a.slice(3, 6), a[6]], [b.slice(3, 6), b[6]], [b.slice(0, 3), b[6]]] : [])]) { P.push(...v); N.push(ox * 0.6, 0.75, oz * 0.6); c.copy(tone).multiplyScalar(0.62 + 0.5 * (1 - t)); C.push(c.r, c.g, c.b); S.push(t); } } };
  for (const [x, z, s] of WILLOWS) {
    const y = kit.y(x, z), f = kit.solid.frame(x, y - 0.3, z, r() * 6.28, 0, 0, s), lean = (r() - 0.5) * 0.7, tops = []; let p = [0, 0, 0], w = 0.46; for (let i = 1; i <= 4; i++) { const q = [lean * i * i * 0.09, i * 0.95, (r() - 0.5) * 0.3]; f.beam(i % 2 ? BARK : BARK2, ...p, ...q, w, { round: true, taper: 0.86 }); p = q; w *= 0.86; } for (let i = 0; i < 4; i++) f.beam(BARK, 0, 0.7, 0, Math.cos(i * 1.7) * 0.8, 0.05, Math.sin(i * 1.7) * 0.8, 0.22, { round: true, taper: 0.4, ink: i % 2 === 0 });
    for (let i = 0; i < 6; i++) { const a = i * 1.05 + r() * 0.5, l = 1.3 + r() * 0.8, q = [p[0] + Math.cos(a) * l, p[1] + 0.9 + r() * 0.9, p[2] + Math.sin(a) * l]; f.beam(i % 2 ? BARK2 : BARK, ...p, ...q, 0.17, { round: true, taper: 0.45, ink: i % 2 === 0 }); tops.push(q); } tops.push([p[0], p[1] + 1.7, p[2]]);
    const floor = Math.max(y, waterAt(x, z, 0)) + 0.5, W = f.point(0, 0, 0); void W; for (const [k, t] of tops.entries()) { const q = f.point(...t), last = k === tops.length - 1, n = last ? 26 : 19; if (k % 2 === 0) f.add(geo.leaf(k % 5, 1), hues[k % 4], t[0], t[1] - 0.1, t[2], 0, k * 1.3, 0, last ? 2.2 : 1.7, last ? 1.5 : 1.2, last ? 2.2 : 1.7, { paint: LEAF, ink: false, ao: 0.3 }); for (let i = 0; i < n; i++) { const a = (i / n) * 6.283 + r() * 0.4, d = (last ? 2.1 : 1.7) * s * (0.55 + r() * 0.5); strand(q.x + Math.cos(a) * d * 0.12, q.y + (last ? 0.75 : 0.55) * s, q.z + Math.sin(a) * d * 0.12, Math.cos(a) * d, Math.sin(a) * d, (2.1 + r() * 2.3) * s, 0.075 * s + r() * 0.05, floor + r() * 0.5); } }
    kit.marks.push([x, z, 0.8 * s, 0.6, 1.6]);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setAttribute('aSway', new THREE.Float32BufferAttribute(S, 1)); g.computeBoundingSphere();
  const m = new THREE.Mesh(g, patch(toon(0xffffff, { vertexColors: true, rim: 0.5, side: THREE.DoubleSide }), 't-willow', (s) => {
    Object.assign(s.uniforms, { uTime: U.uTime, uGust: U.uGust }); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aSway; uniform float uTime, uGust; varying float vNear;').replace('#include <begin_vertex>', 'vec3 transformed = position; { float ph = uTime * 1.3 + position.x * .35 + position.z * .3; transformed += aSway * aSway * uGust * vec3(.30 + .24 * sin(ph), .05 * sin(ph * 1.6), .20 * cos(ph * .8)); vNear = distance(cameraPosition, transformed); }');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vNear;').replace('#include <color_fragment>', '#include <color_fragment>\n{ vec2 nc = mod(floor(gl_FragCoord.xy), 4.), nh = floor(nc * .5); if (fract(nc.x * .5 + nc.y * nc.y * .75) + .25 * fract(nh.x * .5 + nh.y * nh.y * .75) + .03 > (vNear - 1.4) / 2.4) discard; }').replace('#include <normal_fragment_begin>', 'float faceDirection = 1.0; vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;');      // what hangs in front of the lens opens
  })); m.name = 'willows'; m.castShadow = false; m.receiveShadow = false; m.frustumCulled = false; m.matrixAutoUpdate = false; return m;
}

/** Wattle weirs, drowned fences and culverts, into the kit's own chunks. Returns the willows' hair. */
export function buildFen(kit, U) {
  const r = rng(14), y = kit.y;
  for (const w of WEIRS) for (let i = 1; i < w.pts.length; i++) { const a = w.pts[i - 1], b = w.pts[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / 2.1)), ry = Math.atan2(b[0] - a[0], b[1] - a[1]); if (Math.min(a[1], b[1]) < -108 || Math.max(a[0], b[0]) > 134) continue;
    for (let k = 0; k < n; k++) { const t = (k + 0.5) / n, x = lerp(a[0], b[0], t), z = lerp(a[1], b[1], t), f = kit.solid.frame(x, 0, z, ry), s = l / n, sag = (r() - 0.5) * 0.12; f.cyl(POST, 0.1, 3.4, 0, 0.35 + r() * 0.35, -s / 2, (r() - 0.5) * 0.12, 0, (r() - 0.5) * 0.12, { n: 6 }); for (let q = 0; q < 6; q++) f.box(q % 2 ? WATTLE : WATTLE2, 0.12, 0.30, s + 0.06, q % 2 ? 0.05 : -0.05, -0.62 + q * 0.38 + sag, 0, (r() - 0.5) * 0.04, 0, 0, { ink: q === 5, ao: 0 }); } }
  // drowned fences: three rails that go nowhere any more
  for (const [x0, z0, x1, z1] of [[-62, -40, -84, -30], [-88, -62, -104, -72], [2, -58, 14, -70], [72, -44, 92, -52], [96, -74, 82, -88], [-28, -20, -40, -14], [54, -16, 70, -13]]) { const l = Math.hypot(x1 - x0, z1 - z0), n = Math.round(l / 2.6), ry = Math.atan2(x1 - x0, z1 - z0); let was = null; for (let i = 0; i <= n; i++) { const x = lerp(x0, x1, i / n), z = lerp(z0, z1, i / n), g = y(x, z); if (g < -1.2 || offDeep(x, z) < 0) { was = null; continue; } const f = kit.solid.frame(x, g, z, ry, (r() - 0.5) * 0.3, (r() - 0.5) * 0.3), h = 1.3 + r() * 0.5; f.box(POST, 0.15, h + 0.5, 0.15, 0, h / 2 - 0.25, 0); if (was && r() < 0.7) for (const q of r() < 0.5 ? [0.55, 1.05] : [0.9]) { const A = kit.solid.frame(0, 0, 0); A.beam(BARK2, was[0], was[1] + q, was[2], x, g + q - r() * 0.2, z, 0.09, NO); } was = [x, g, z]; } }
  // duckboards over the mud, half of them sunk
  for (const w of MUDWAYS) for (let i = 1; i < w.length; i++) { const [ax, az] = w[i - 1], [bx, bz] = w[i], l = Math.hypot(bx - ax, bz - az), n = Math.round(l / 1.15), ry = Math.atan2(bx - ax, bz - az); for (let k = 0; k < n; k++) { if (r() < 0.16) continue; const t = (k + 0.5) / n, x = lerp(ax, bx, t) + (r() - 0.5) * 0.3, z = lerp(az, bz, t) + (r() - 0.5) * 0.3; kit.solid.frame(x, y(x, z) + 0.03 + r() * 0.05, z, ry + (r() - 0.5) * 0.3, (r() - 0.5) * 0.1, (r() - 0.5) * 0.14).box(k % 3 ? 0x6a5c4a : 0x7c6c54, 1.15 + r() * 0.35, 0.08, 0.36 + r() * 0.16, 0, 0, 0, 0, 0, 0, { ink: true }); } }
  // culverts in the dyke: an arch of old stone on either side
  for (const [x, z] of CULVERTS) for (const s of [-1, 1]) { const f = kit.solid.frame(x, 0, DYKE.z + s * 2.1, s < 0 ? Math.PI : 0); f.box(0x5c5a68, 3.4, 5.2, 0.8, 0, 1.6, 0.1, 0, 0, 0, { paint: 0.7 }); f.box(0x787686, 3.8, 0.34, 1.0, 0, 4.3, 0.1); f.cyl(0x14181c, 0.95, 0.3, 0, 1.2, 0.42, Math.PI / 2, 0, 0, { n: 14, ink: false }); f.box(0x2f2a28, 2.0, 0.16, 0.3, 0, 2.5, 0.6); void z; }
  // the dyke's coping, so that its edge against the sky is a straight one
  for (const [x0, x1] of [[-150, NORTHWALL.x0 - 0.4], [NORTHWALL.x1 + 0.4, 150]]) { const n = Math.round((x1 - x0) / 5.4); for (let i = 0; i < n; i++) { const x = lerp(x0, x1, (i + 0.5) / n), f = kit.solid.frame(x, DYKE.y, DYKE.z); f.box(i % 3 ? 0x62606e : 0x565464, (x1 - x0) / n - 0.05, 0.5, 4.1, 0, 0.02 + (i % 2) * 0.04, 0, 0, 0, 0, { paint: 0.7, ink: true, ao: 0.1 }); } }
  return willows(kit, U);
}
void clamp; void WATER;
