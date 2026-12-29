// Many of one thing: leaves in bunches, ferns, mushrooms, caps. One instanced draw for each shape, and only those that are in the picture (and not too far off) go into it: the graphics card never hears of the rest.
import * as THREE from 'three';
import { outline } from '../core/toon.js';

const F = new THREE.Frustum(), VP = new THREE.Matrix4(), S = new THREE.Sphere(), P2 = new THREE.Matrix4(), WHITE = new THREE.Color(1, 1, 1);
/** items: [{ m: Matrix4, x, y, z, r (how far it reaches), c?: Color, off? }]. near, far: metres between which it is drawn (two flocks of the same items, a fine one and a plain one, share the way); ink: pixels; inkFar: only the nearest have a line round them. */
export class Flock {
  constructor(geo, mat, items, { near = 0, far = 1e4, ink = 0, inkFar = 30, cast = false, receive = false, name = '' } = {}) {
    this.items = items; this.near = near; this.far = far; this.inkFar = inkFar; const n = Math.max(1, items.length), m = (this.mesh = new THREE.InstancedMesh(geo, mat, n)); m.name = name; m.castShadow = cast; m.receiveShadow = receive; m.frustumCulled = false; m.count = 0; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    if (items.some((i) => i.c)) m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 3).fill(1), 3).setUsage(THREE.DynamicDrawUsage); if (cast && ink) { let all = 0; m.onBeforeShadow = () => { all = m.count; m.count = this.hull.count; }; m.onAfterShadow = () => { m.count = all; }; }          // only the near ones, which come first, throw a shadow
    if (ink) { this.hull = outline(m, ink); this.hull.frustumCulled = false; this.hull.count = 0; m.add(this.hull); }
  }
  /** Which are in the picture; the near ones first, so that those with ink are at the front of the row. */
  pack(f, eye, far = this.far) {
    const m = this.mesh, M = m.instanceMatrix.array, C = m.instanceColor?.array, I = this.items, ink = this.hull ? this.inkFar ** 2 : -1, from = this.near ** 2; let n = 0, k = 0;
    for (let pass = ink > 0 ? 0 : 1; pass < 2; pass++) { for (let i = 0; i < I.length; i++) { const t = I[i], d = (t.x - eye.x) ** 2 + (t.y - eye.y) ** 2 + (t.z - eye.z) ** 2, w = far + t.r; if (d > w * w || d < from || (d < ink) !== (pass === 0) || t.off) continue; S.center.set(t.x, t.y, t.z); S.radius = t.r; if (!f.intersectsSphere(S)) continue; t.m.toArray(M, n * 16); if (C) { const c = t.c || WHITE; C[n * 3] = c.r; C[n * 3 + 1] = c.g; C[n * 3 + 2] = c.b; } n++; } if (!pass) k = n; }
    m.count = n; m.visible = n > 0; m.instanceMatrix.clearUpdateRanges(); m.instanceMatrix.addUpdateRange(0, n * 16); m.instanceMatrix.needsUpdate = true; if (C) { m.instanceColor.clearUpdateRanges(); m.instanceColor.addUpdateRange(0, n * 3); m.instanceColor.needsUpdate = true; } if (this.hull) { this.hull.count = k; this.hull.visible = k > 0; }
  }
}
/** The picture with a little more all round it, so that nothing is missing while the lens turns until the next look. */
export function widely(camera, more = 1.16) { camera.updateMatrixWorld(); P2.copy(camera.projectionMatrix); P2.elements[0] /= more; P2.elements[5] /= more; return F.setFromProjectionMatrix(VP.multiplyMatrices(P2, camera.matrixWorldInverse)); }
/** Packs a list of flocks whenever the lens has moved or turned enough to matter; look() says whether it did. */
export function createHerd(flocks) {
  const last = new THREE.Vector3(1e9, 0, 0), way = new THREE.Vector3(), way0 = new THREE.Vector3(); let fov = 0;
  return { flocks, reach: 1, /** metres beyond which there is only mist */ most: 1e4, stale: true, look(camera) { camera.getWorldDirection(way); if (!this.stale && last.distanceToSquared(camera.position) < 0.5 && way0.dot(way) > 0.9992 && fov === camera.projectionMatrix.elements[5]) return false; this.stale = false; last.copy(camera.position); way0.copy(way); fov = camera.projectionMatrix.elements[5]; const f = widely(camera); for (const k of flocks) k.pack(f, camera.position, Math.min(this.most, k.far * this.reach)); return true; } };
}
