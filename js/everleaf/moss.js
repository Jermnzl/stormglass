// The Moss Ring: two stumps on which two people sat for nine years, a ring of small mushrooms and stones round them, and the one sunbeam that finds its way down (at night it is the moon). One draw call for the beam and its light on the ground, one for the dust in it.
import * as THREE from 'three';
import { MOSS } from './layout.js';
import { BARK, DRIFT, MUSH, LEAF } from './kit.js';
import { PI, LOG, WOOD3, LEAFS, once, bush, dark, rng } from './parts.js';

const TAU = PI * 2, WN = { paint: DRIFT, ink: false, ao: 0 }, GREENS = [0x6f9a3c, 0x86b048, 0x5a8a3a];
/** The trunk's foot: q metres wide, its roots spread. */
const foot = (q, v) => once(`u6foot${q}_${v}`, () => { const n = 22, g = new THREE.CylinderGeometry(1, 1, 1, n, 4, true), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getX(i), p.getZ(i)), t = 1 - Math.floor(i / (n + 1)) / 4, y = t * 0.62, r = q * (1 + 0.03 * Math.sin(a * 5 + v)) + 0.55 * Math.exp(-y * 5) * Math.max(0, Math.cos(a * 2.5 + v)) ** 2; p.setXYZ(i, Math.sin(a) * r, y - 0.08, Math.cos(a) * r); } g.computeVertexNormals(); const k = g.toNonIndexed(); k.deleteAttribute('uv'); return k; });

function beam(kit) {
  const { U } = kit, X = MOSS.x, Z = MOSS.z, Y = kit.y(X, Z), LX = 5, LZ = -3.5, H = 27, R = 3.3, n = 26, P = [], K = [], N = [], I = [];
  // three walls of air, one inside the other: k = 0 at the ground .. 1 up in the leaves; then what lies on the moss, k = 2 + how far out
  for (const w of [1, 0.66, 0.34]) { const o = P.length / 3; for (let i = 0; i <= n; i++) { const a = (i / n) * TAU, c = Math.cos(a), s = Math.sin(a); for (const k of [0, 1]) { const r = R * w * (1 - 0.42 * k); P.push(X + c * r + LX * k, Y - 0.25 * (1 - k) + H * k, Z + s * r + LZ * k); N.push(c, 0, s); K.push(k); } if (i < n) I.push(o + i * 2, o + i * 2 + 1, o + i * 2 + 2, o + i * 2 + 1, o + i * 2 + 3, o + i * 2 + 2); } }
  { const o = P.length / 3, rows = 5, q = R * 1.25; for (let j = 0; j <= rows; j++) for (let i = 0; i <= n; i++) { const a = (i / n) * TAU, r = (j / rows) * q, x = X + Math.cos(a) * r, z = Z + Math.sin(a) * r; P.push(x, kit.y(x, z) + 0.07, z); N.push(0, 1, 0); K.push(2 + j / rows); if (j < rows && i < n) { const b = o + j * (n + 1) + i; I.push(b, b + 1, b + n + 1, b + 1, b + n + 2, b + n + 1); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('aK', new THREE.Float32BufferAttribute(K, 1)); g.setIndex(I); g.computeBoundingSphere();
  const uniforms = { uTime: U.uTime, uDay: U.uDay, uAutumn: U.uAutumn, uFogNF: U.uFogNF }, COLOUR = 'vec3 sun_(float d, float a) { return mix(vec3(.38, .52, .95) * .62, mix(vec3(1., .88, .50), vec3(1., .74, .30), a), smoothstep(.12, .6, d)); }', add = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneMinusDstColorFactor, blendDst: THREE.OneFactor, toneMapped: false, uniforms };
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ ...add, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
    vertexShader: 'attribute float aK; varying float vK, vD, vA; varying vec3 vN, vV; void main() { vec4 p = modelViewMatrix * vec4(position, 1.); vK = aK; vD = -p.z; vA = atan(normal.z, normal.x); vN = normalize(normalMatrix * normal); vV = normalize(-p.xyz); gl_Position = projectionMatrix * p; }',
    fragmentShader: `uniform float uTime, uDay, uAutumn; uniform vec2 uFogNF; varying float vK, vD, vA; varying vec3 vN, vV; ${COLOUR}
      void main() { float a; if (vK > 1.5) { float r = vK - 2.; a = .30 * pow(1. - smoothstep(.25, 1., r), 1.4) * (.94 + .06 * sin(uTime * .7)); }
        else { float e = abs(dot(normalize(vN), normalize(vV))), s = .78 + .22 * sin(vA * 7. + uTime * .13) * sin(vA * 3. - uTime * .09 + 1.); a = .08 * pow(e, 1.7) * s * smoothstep(1., .55, vK) * (.25 + .75 * smoothstep(0., .14, vK)) * smoothstep(1.2, 5., vD); }
        gl_FragColor = vec4(sun_(uDay, uAutumn) * a * (1. - .8 * smoothstep(uFogNF.x, uFogNF.y, vD)), 1.);
        #include <colorspace_fragment>
      }` })); m.name = 'sunbeam'; m.renderOrder = 5; kit.outdoors.add(m);
  const r = rng(4), D = [], S = []; for (let i = 0; i < 64; i++) { const k = r() ** 1.4 * 0.5, a = r() * TAU, q = Math.sqrt(r()) * R * 0.85 * (1 - 0.42 * k); D.push(X + Math.cos(a) * q + LX * k, Y + H * k + 0.3, Z + Math.sin(a) * q + LZ * k); S.push(r()); }
  const d = new THREE.BufferGeometry(); d.setAttribute('position', new THREE.Float32BufferAttribute(D, 3)); d.setAttribute('aS', new THREE.Float32BufferAttribute(S, 1)); const dust = new THREE.Points(d, new THREE.ShaderMaterial({ ...add,
    vertexShader: 'attribute float aS; varying float vK; uniform float uTime; void main() { vec3 q = position + vec3(sin(uTime * (.2 + aS * .2) + aS * 40.) * .5, sin(uTime * (.13 + aS * .1) + aS * 70.) * .6, cos(uTime * (.17 + aS * .2) + aS * 50.) * .5); vec4 p = viewMatrix * vec4(q, 1.); vK = (.45 + .55 * sin(uTime * (.6 + aS) + aS * 90.)) * smoothstep(46., 22., -p.z) * smoothstep(1., 3., -p.z); gl_Position = projectionMatrix * p; gl_PointSize = projectionMatrix[1][1] * (14. + 26. * aS) / max(1., -p.z); }',
    fragmentShader: `uniform float uDay, uAutumn; varying float vK; ${COLOUR} void main() { float l = length(gl_PointCoord - .5) * 2.; gl_FragColor = vec4(sun_(uDay, uAutumn) * vK * .75 * smoothstep(1., .1, l), 1.);
      #include <colorspace_fragment>
    }` })); dust.name = 'sundust'; dust.renderOrder = 6; kit.outdoors.add(dust);
}

export function buildMoss(kit) {
  const r = rng(24), spot = (x, z, ry = 0) => kit.solid.frame(x, kit.y(x, z), z, ry);
  MOSS.stumps.forEach(([x, z, q], i) => {
    const f = spot(x, z, i ? -PI / 2 : PI / 2); /* +z looks at the other one */ f.add(foot(q, i * 2), LOG, 0, 0, 0, 0, 0, 0, 1, 1, 1, { paint: BARK, ao: 0.35 }); f.cyl(WOOD3, q, 0.05, 0, 0.525, 0, 0, 0, 0, { n: 16, ...WN }); for (const [k, c, n] of [[0.8, dark(WOOD3, 0.8)], [0.72, WOOD3], [0.5, dark(WOOD3, 0.8)], [0.44, WOOD3], [0.2, dark(WOOD3, 0.8)]].map((e, i) => [...e, i])) f.cyl(c, q * k, 0.006, 0.05, 0.552 + n * 0.005, -0.03, 0, 0, 0, { n: 16, ...WN });
    // moss over everything but where somebody has sat for nine years
    for (let k = 0; k < 15; k++) { const a = k * 0.42 + r() * 0.2, u = q * (0.72 + r() * 0.3), front = Math.cos(a) > 0.75; f.ball(GREENS[k % 3], 0.15 + r() * 0.1, 0.05 + r() * 0.03, 0.14 + r() * 0.08, Math.sin(a) * u, front ? 0.545 : 0.56, Math.cos(a) * u * (front ? 1.05 : 1), { d: 1, ry: a, paint: MUSH, ink: false }); }
    for (let k = 0; k < 7; k++) { const a = 1.2 + k * 0.62, h = 0.24 + r() * 0.22; for (const t of [-0.35, 0, 0.35]) f.cone(GREENS[(k + 1) % 3], 0.025, h, Math.sin(a) * q * 1.22 + t * 0.12, h * 0.45, Math.cos(a) * q * 1.22, t * 0.8, a, t, { n: 4, ink: false, paint: LEAF }); } bush(f, Math.sin(2.4 + i) * q * 1.1, 0.16, Math.cos(2.4 + i) * q * 1.1, 0.34, { c: LEAFS[i], v: i, n: 1 });
  });
  // the ring: mushrooms no higher than your knee and stones with moss on them, open to north and south
  const caps = [0xf2e4c0, 0xe8b88a, 0xd9705a]; for (let i = 0; i < 46; i++) { const a = (i / 46) * TAU + (r() - 0.5) * 0.06; if (Math.abs(Math.cos(a)) < 0.2) continue; const u = MOSS.r + (r() - 0.5) * 0.7, x = MOSS.x + Math.cos(a) * u, z = MOSS.z + Math.sin(a) * u, f = spot(x, z, r() * 6); if (i % 6 === 2) { const s = 0.3 + r() * 0.2; f.ball(0x8d958c, s, s * 0.62, s * 0.85, 0, s * 0.2, 0, { d: 1 }); f.ball(GREENS[i % 3], s * 0.8, s * 0.2, s * 0.7, 0.02, s * 0.72, 0, { d: 1, ink: false, paint: MUSH }); continue; }
    for (let k = 0; k < 2 + (i % 2); k++) { const h = (0.2 + r() * 0.26) * (k ? 0.65 : 1), px = k ? Math.cos(k * 2.4) * 0.24 : 0, pz = k ? Math.sin(k * 2.4) * 0.24 : 0; f.cyl(0xf4eeda, h * 0.13, h, px, h / 2, pz, 0, 0, 0, { n: 6, taper: 0.75, ink: false, paint: MUSH }); f.add(once('u6dome', () => new THREE.SphereGeometry(1, 9, 4, 0, TAU, 0, PI / 2)), caps[i % 3], px, h * 0.82, pz, 0.1, 0, 0.14, h * 0.6, h * 0.46, h * 0.6, { paint: MUSH, ink: k === 0 }); f.cyl(0xe6d8b8, h * 0.58, 0.02, px, h * 0.82, pz, 0.1, 0, 0.14, { n: 9, ink: false, paint: MUSH }); } }
  beam(kit);
}
