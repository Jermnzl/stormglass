// What stands on Old Nod, and what gives it away if you look twice: pines, a wet boulder on which nobody has ever seen snow lie, two long ledges with icicles under them, a little steam. (The fence is town5's, the ten pillars mine5's.)
// And the heaps of broken ice on the Long White. setHill(true): all of it goes, and in the hollow lie the hundred things it has been lying on.
import * as THREE from 'three';
import { toon } from '../core/toon.js';
import { Batch, rng, lerp } from '../world/util.js';
import { ICE as SAWN, LEAF, SNOW, WHITE } from './kit.js';
import { sledge } from './parts.js';
import { PINES, FACE, RIDGES, heightAt, nodAt, hollowAt, offTown, offIce } from './layout.js';

/** Trees and ice, into the builders' batches (js/rime/kit.js), so that they cost no draw calls of their own. */
export function furnish(kit) {
  const y = kit.y, r = rng(21), q = rng(5); // the pines are plain ones: there are forty of them, and you see them all from everywhere
  for (const [x, z, s] of PINES) { const f = (nodAt(x, z) > 1 ? kit.nod : kit.solid).frame(x, y(x, z) - 0.2, z, q() * 6.28, (q() - 0.5) * 0.07, (q() - 0.5) * 0.07, s); f.cyl(0x5a4650, 0.24, 1.6, 0, 0.8, 0, 0, 0, 0, { n: 6 }); for (let i = 0; i < 4; i++) { const w = 1.8 - i * 0.38, h = 2 - i * 0.2, at = 1.1 + i * 1.18, t = (q() - 0.5) * 0.12; f.cone(i % 2 ? 0x33596a : 0x2c4d60, w, h, 0, at + h / 2, 0, t, i * 0.7, t, { n: 7, ao: 0.3, paint: LEAF }); f.cone(WHITE, w * 0.84, h * 0.66, 0.05, at + h * 0.74, 0.05, t, i * 0.7 + 0.4, t, { n: 6, ink: false, ao: 0.1, paint: SNOW }); } }
  // plates of ice, stood on end by whatever pushed
  const plate = (x, z, s, ry) => { const h = (1.5 + r() * 1.1) * s, w = (1 + r() * 1.1) * s; kit.solid.frame(x, y(x, z) - 0.35 * h, z, ry + (r() - 0.5) * 0.9, 0.35 + r() * 0.65, (r() - 0.5) * 0.6).box([0x7fc0dc, 0x9ed6ea, 0x68a8cc, 0xbfe6f2][Math.floor(r() * 4)], w, h * 1.5, 0.24 + r() * 0.22, 0, h * 0.55, 0, 0, 0, 0, { top: WHITE, ao: 0.35, paint: SAWN }); };
  for (const q of RIDGES) for (let i = 1; i < q.pts.length; i++) { const [ax, az] = q.pts[i - 1], [bx, bz] = q.pts[i], l = Math.hypot(bx - ax, bz - az), ry = Math.atan2(bx - ax, bz - az) + Math.PI / 2; for (let d = 0.4; d < l; d += 0.75) { const o = (r() - 0.5) * q.hw * 1.5, t = d / l; plate(lerp(ax, bx, t) + (bz - az) / l * o, lerp(az, bz, t) - (bx - ax) / l * o, 0.6 + 0.18 * q.h * r(), ry + (r() > 0.5 ? Math.PI : 0)); } }
  for (let z = -70; z < 98; z += 1.5) { const x = 122.6 + r() * 3; if (offIce(x, z) < -1.5) plate(x, z, 0.7 + r() ** 2 * 1.2, Math.PI * 1.5); }
}

export function createHill(G, U) {
  const group = new THREE.Group(), asleep = new THREE.Group(), lost = new THREE.Group(), chunks = []; group.name = 'hill'; group.add(asleep, lost); lost.visible = false; const mat = toon(0xffffff, { vertexColors: true, rim: 0.5 });
  const bake = (B, to, name) => { for (const c of B.build(mat)) { c.mesh.name = name; to.add(c.mesh); if (c.hull) to.add(c.hull); chunks.push(c); } };
  { // the face. It looks like rock. It is meant to
    const B = new Batch({ cell: Infinity }), q = FACE.nose, f = B.frame(q.x, q.y, q.z + 0.5), up = (x, h) => { let z = -72; while (z > -100 && heightAt(x, z) < h) z -= 0.25; return z; }, dark = 0x33303f, r = rng(3);
    f.ball(dark, 2.6, 1.6, 1.9, 0, 0, 0, { d: 2 }); f.ball(0x4c495c, 1.6, 0.7, 1.2, -0.2, 1.05, 0.7, { ink: false }); f.ball(dark, 1.5, 1.2, 1.2, 1.5, -0.5, 0.9, { d: 2 }); f.ball(dark, 1.3, 1, 1.2, -1.6, -0.4, 0.8, { d: 2 });
    for (const [x, h, s] of [[49.6, 21, 1.1], [71.4, 15.4, 1.5], [83.6, 25.6, 1.2], [38, 30, 1]]) { const f = B.frame(x, h, up(x, h) - 0.95 * s, x * 0, 0.1, 0.2); f.ball(0x55506a, s * 1.3, s * 0.9, s * 1.15, 0, 0, 0, { d: 1 }); f.ball(0x4c4860, s * 0.8, s * 0.6, s * 0.9, s * 0.95, -s * 0.35, 0.1, { d: 1 }); f.ball(WHITE, s * 1.05, s * 0.4, s * 0.8, 0, s * 0.62, 0, { d: 1, ink: false }); } /* boulders are nothing special here; only one has no snow on it */
    for (const e of [...FACE.eyes, { x: 41, y: 24, w: 4, up: 1 }, { x: 57, y: 35.5, w: 3.6, up: 1 }, { x: 78, y: 22, w: 5, up: 1 }, { x: 87, y: 31, w: 5.6, up: 1 }, { x: 46, y: 34.4, w: 3, up: 1 }]) { const N = 6, P = Array.from({ length: N + 1 }, (_, i) => { const t = i / N * 2 - 1, x = e.x + t * e.w * 0.72, h = e.y + (e.up ? t * 0.9 + Math.sin(t * 5 + e.x) * 0.45 : -(1 - t * t) * 1.5 + Math.sin(t * 7 + e.x) * 0.22); return [x, h, up(x, h) + 0.35]; }), g = B.frame(0, 0, 0); for (let i = 0; i < N; i++) { const [ax, ay, az] = P[i], [bx, by, bz] = P[i + 1]; if (!e.up) g.beam(0x5e566c, ax, ay, az, bx, by, bz, 0.7 + 0.35 * r(), { round: true, ink: false }); g.beam(WHITE, ax, ay + 0.62, az - 0.1, bx, by + 0.5, bz - 0.1, 0.75, { round: true, ink: false }); for (let k = 0; k < 3; k++) { if (r() < 0.25 + (e.up ? 0.25 : 0)) continue; const t = (k + r()) / 3, l = 0.7 + r() * 1.7; g.cone(0xa8dcf0, 0.17, l, lerp(ax, bx, t), lerp(ay, by, t) - 0.4 - l / 2, lerp(az, bz, t) + 0.45, Math.PI, 0, 0, { n: 5, ink: false }); } } }
    bake(B, asleep, 'face');
  }
  // its breath: out for three seconds, and then for a long time nothing
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('aI', new THREE.InstancedBufferAttribute(Float32Array.from({ length: 18 }, (_, i) => i / 18), 1)); g.instanceCount = 18; const breath = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false, uniforms: { uTime: U.uTime, uC: { value: new THREE.Color() } }, vertexShader: `attribute float aI; varying vec2 vQ; varying float vA; uniform float uTime; void main(){ float side = mod(floor(aI * 18. + .5), 2.) * 2. - 1., t = mod(uTime, 9.) - aI * 2.6, k = clamp(t / 4.2, 0., 1.); vQ = position.xy; vA = smoothstep(.0, .12, k) * smoothstep(1., .35, k); vec3 p = vec3(${FACE.nose.x.toFixed(2)} + side * (1.35 + k * 1.6), ${(FACE.nose.y - 0.4).toFixed(2)} - k * 1.2 + k * k * 4.2, ${(FACE.nose.z + 2.5).toFixed(2)} + k * 3.4); vec4 v = viewMatrix * vec4(p, 1.); v.xy += position.xy * (.35 + k * 1.7); gl_Position = projectionMatrix * v; }`, fragmentShader: `varying vec2 vQ; varying float vA; uniform vec3 uC; void main(){ float a = smoothstep(1., .35, length(vQ)) * vA * .42; if (a < .01) discard; gl_FragColor = vec4(uC, a);
    #include <colorspace_fragment>
    }` })); breath.frustumCulled = false; breath.name = 'breath'; asleep.add(breath);
  { // a hundred lost things
    const r = rng(100), B = new Batch({ cell: 80 }), hue = [0xd8483a, 0x3f8fb0, 0xe2a63c, 0x4f9a68, 0x7a5aa8, 0xc0508a, 0xf0e6d6], WOOD = 0x7a5a4a, K = [
      (f, c) => { f.cyl(c, 0.16, 0.42, 0, 0.21, 0); f.box(c, 0.24, 0.16, 0.42, 0, 0.09, 0.12); }, (f, c) => { f.cone(c, 0.62, 0.34, 0, 0.5, 0); f.beam(0x5a4650, 0, 0, 0, 0, 0.95, 0, 0.05); }, (f, c) => { f.cyl(c, 0.42, 0.06, 0, 0.04, 0); f.cyl(c, 0.22, 0.34, 0, 0.2, 0); }, (f, c) => { f.box(c, 0.5, 0.08, 0.5, 0, 0.5, 0); f.box(c, 0.5, 0.6, 0.07, 0, 0.82, -0.22); for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) f.box(WOOD, 0.07, 0.5, 0.07, a * 0.2, 0.25, b * 0.2); },
      (f, c) => { f.cyl(0x8a6248, 0.36, 0.9, 0, 0.36, 0, Math.PI / 2, 0, 0); f.cyl(c, 0.38, 0.1, 0, 0.36, 0.2, Math.PI / 2, 0, 0, { ink: false }); }, (f, c) => sledge(f, 0, 0, 0, 0, 0, c), (f, c) => { f.box(0xd9b46a, 0.3, 0.36, 0.3, 0, 0.2, 0); f.cone(c, 0.26, 0.2, 0, 0.48, 0, 0, 0, 0, { n: 4 }); }, (f, c) => f.ball(c, 0.34, 0.34, 0.34, 0, 0.3, 0), (f, c) => { f.beam(WOOD, 0, 0, 0, 0, 1.7, 0, 0.09); f.box(c, 0.95, 0.26, 0.06, 0.25, 1.45, 0.05); }, (f, c) => { f.box(c, 0.7, 0.42, 0.42, 0, 0.21, 0); f.box(0x5a4650, 0.24, 0.05, 0.08, 0, 0.45, 0); },
    ]; for (let i = 0, t = 0; i < 100 && t < 4000; t++) { const x = -108 + r() * 206, z = -30 - r() * 84; if (nodAt(x, z) < 12 || offTown(x, z) < 6 || hollowAt(x, z) > 3.4) continue; K[i % K.length](B.frame(x, hollowAt(x, z) - 0.05, z, r() * 6.28, (r() - 0.5) * 0.7, (r() - 0.5) * 0.7, 0.9 + r() * 0.9), hue[Math.floor(r() * hue.length)]); i++; } bake(B, lost, 'lost');
  }
  const reach = { low: [0, 0], med: [38, 0] /* the sun stands in the south: what its face throws falls on itself */, high: [120, 50] }; let level = 'med'; const v = new THREE.Vector3();
  return {
    group, setQuality(q) { level = q; }, setHill(up) { asleep.visible = !up; lost.visible = up; },
    update(camera, A) { const [ink, cast] = reach[level] || reach.med; for (const c of chunks) { const d = Math.max(0, v.copy(c.center).distanceTo(camera.position) - c.radius); if (c.hull) c.hull.visible = d < ink; c.mesh.castShadow = d < cast; } breath.material.uniforms.uC.value.copy(A.cur.cl).multiplyScalar(0.5 + 0.5 * A.day); },
  };
}
