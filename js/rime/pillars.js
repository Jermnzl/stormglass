// Ten smooth grey pillars, five round each end of the town. The town is named after them. Nobody can explain them, because nobody has ever dug: a little way down they have fur.
// kit.show('claws', k, now)   0 as they have always stood .. 0.6 lifted right out of the ground, all ten at once .. 1 they stretch and curl, one finger after another. About 1.5 s for each half. They go with the hill (kit.setHill).
import * as THREE from 'three';
import { CLAWS } from './layout.js';
import { toon, outline } from '../core/toon.js';
import { clamp, lerp, smooth, rng } from '../world/util.js';
import { drift } from './parts.js';

const UP = 4.9;      // how far they come out
/** Nine metres from the ground to the tip and six more under it, bent outwards along z: the claw itself, and the fur it grows out of, which nobody sees until it is lifted. */
function clawGeometry() {
  const rings = 9, sides = 11, P = [], C = [], I = [], geo = (P, C, I) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.scale(1, 9, 1); g.computeVertexNormals(); return g; }, grey = new THREE.Color(0x76828f), pale = new THREE.Color(0xc9d2da), fur = new THREE.Color(0x4d4350), tuft = new THREE.Color(0x96838a), c = new THREE.Color(), r = rng(3);
  const thick = (y) => (y < 0 ? 1.22 - y * 0.03 : 1.22 * (1 - 0.42 * Math.pow(y, 2)) * Math.sqrt(Math.max(0, 1 - Math.pow(Math.max(0, (y - 0.9) / 0.1), 2) * 0.96))), bend = (y) => 0.72 * Math.pow(Math.max(0, y + 0.35), 2) - 0.18;
  for (let j = 0; j <= rings; j++) { const y = j > rings - 4 ? 1 - 0.1 * (1 - Math.sin(((j - rings + 4) / 4) * 1.5708)) : lerp(-0.62, 0.9, j / (rings - 4)), q = j === rings ? 0 : thick(y); for (let i = 0; i < sides; i++) { const a = (i / sides) * Math.PI * 2, ridge = 1 + 0.05 * Math.cos(a * 2) - 0.07 * Math.exp(-(((a - Math.PI * 1.5) / 0.3) ** 2)); P.push(Math.cos(a) * q * ridge * 0.94, y, bend(y) + Math.sin(a) * q * ridge * 1.04); c.copy(grey).lerp(pale, smooth(0.15, 1, y) * 0.75 + 0.18 * Math.max(0, Math.sin(a))).multiplyScalar(0.9 + 0.1 * Math.sin(y * 24 + Math.sin(a * 2) * 0.6)); C.push(c.r, c.g, c.b); } }
  for (let j = 0; j < rings; j++) for (let i = 0; i < sides; i++) { const a = j * sides + i, b = j * sides + ((i + 1) % sides); I.push(a, a + sides, b, b, a + sides, b + sides); }
  // where it grows out of the toe: three rows of thick locks, dark at the root
  const claw = geo(P, C, I); P.length = C.length = I.length = 0;
  for (let row = 0; row < 3; row++) for (let i = 0; i < 13; i++) { const a = ((i + row * 0.5) / 13) * Math.PI * 2, y0 = -0.66 + row * 0.055, R = 1.75 - row * 0.12, l = 0.17 + r() * 0.06, ca = Math.cos(a), sa = Math.sin(a), z0 = bend(-0.5), k = P.length / 3, w = 0.44; for (const [t, side, out] of [[0, -1, 0], [0, 1, 0], [0.55, -0.85, 0.16], [0.55, 0.85, 0.16], [1, 0, -0.34], [0.3, 0, 0.32]]) { P.push(ca * (R + out) - sa * side * w, y0 + l * t, z0 + sa * (R + out) + ca * side * w); c.copy(fur).lerp(tuft, t * 0.9); C.push(c.r, c.g, c.b); } for (const [x, y, z] of [[0, 5, 1], [0, 2, 5], [1, 5, 3], [2, 4, 5], [5, 4, 3]]) I.push(k + x, k + y, k + z); }
  return [claw, geo(P, C, I)];
}
export function buildClaws(kit) {
  const [claw, toe] = clawGeometry(), m = new THREE.InstancedMesh(claw, toon(0xffffff, { vertexColors: true, rim: 0.8 }), CLAWS.length), M = new THREE.Matrix4(), E = new THREE.Euler(0, 0, 0, 'YXZ'), Q = new THREE.Quaternion(), at = new THREE.Vector3(), S = new THREE.Vector3(), feet = CLAWS.map((c) => kit.y(c.x, c.z)); m.name = 'claws'; m.castShadow = m.receiveShadow = true; m.frustumCulled = false; const ink = outline(m, 2.4); ink.frustumCulled = false; m.add(ink);
  const fur = new THREE.InstancedMesh(toe, toon(0xffffff, { vertexColors: true, side: THREE.DoubleSide }), CLAWS.length); fur.instanceMatrix = m.instanceMatrix; fur.frustumCulled = false; fur.visible = false; fur.name = 'claw_fur'; m.add(fur);
  let k = 0, want = 0; const pose = (t) => { const u = Math.min(1, k / 0.6), e = u * u * (3 - 2 * u), live = smooth(0.62, 0.9, k); CLAWS.forEach((c, i) => { const finger = i % 5, wave = Math.sin(t * 1.9 - finger * 0.55), curl = live * (0.20 * wave - 0.10), shiver = Math.sin(t * 31 + i) * 0.012 * smooth(0, 0.06, k) * (1 - live); at.set(c.x, feet[i] + e * UP + live * 0.35 * wave, c.z); Q.setFromEuler(E.set(-0.02 + curl + shiver, Math.PI / 2 - c.a, shiver)); S.set(c.r / 1.25, c.h / 9, c.r / 1.25); m.setMatrixAt(i, M.compose(at, Q, S)); }); m.instanceMatrix.needsUpdate = true; fur.visible = k > 0; };
  pose(0); kit.hill.add(m); kit.on('claws', (v, now) => { want = clamp(+v); if (now) { k = want; pose(0); } });
  kit.tickers.push((dt, t, dark, me, cam) => { const d = Math.max(0, Math.hypot(cam.position.x - 66, cam.position.z + 48) - 30); m.visible = d < 170; ink.visible = d < 45; m.castShadow = d < 25; if (!k && !want) return;      // from afar: no ink, no shadow
    const v = (k < 0.6 || want < 0.6 ? 0.4 : 0.27) * dt; k = want > k ? Math.min(want, k + v) : Math.max(want, k - v); pose(t); });
  CLAWS.forEach((c, i) => { const f = kit.nod.frame(c.x, feet[i], c.z, i * 1.3); drift(f, 0, 0, 0, 4.2, 0.55, 4.0, 0, true); drift(f, 1.2, 0, 0.4, 1.9, 0.5, 1.6); });      // snow heaped round the foot of each
}
