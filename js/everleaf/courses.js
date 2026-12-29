// The rings of the Everleaf's courses (js/core/race.js): hoops wound of vine that hang in the air while a course is on, and are not there otherwise. The next one is lit; over a mushroom they lie flat, and up the Eldest only the next branch has one.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { toon, addOutline } from '../core/toon.js';
import { paint } from './swing.js';

const TO = { idle: [0.16, 0.12, 0.03], next: [1, 0.72, 0.2], done: [0.1, 0.34, 0.12], missed: [0.6, 0.08, 0.04] };
export function createCourses(G, courses, group) {
  const n = Math.max(...Object.values(courses).map((c) => c.line.length)), leaf = (i) => { const a = i / 11 * Math.PI * 2, g = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 0.055, 0.1, 0.03, 0, 0.24, 0, 0, 0, 0, 0, 0.24, 0, -0.055, 0.1, 0.03], 3)); g.computeVertexNormals(); return paint(g.rotateZ(i % 2 ? 0.9 : 2.3).translate(1, 0, 0).rotateZ(a), [0x7dbb4e, 0xb2dc5e, 0x4c9f4a][i % 3]); };
  const strand = (ph, hue) => { const pts = Array.from({ length: 40 }, (_, i) => { const a = i / 40 * Math.PI * 2, r = 1 + 0.03 * Math.cos(a * 9 + ph); return new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r, 0.03 * Math.sin(a * 9 + ph)); }); return paint(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 72, 0.024, 5, true), hue); };
  const body = new THREE.InstancedMesh(mergeGeometries([strand(0, 0x4c8f46), strand(Math.PI, 0x8a6048), ...Array.from({ length: 11 }, (_, i) => leaf(i))]), toon(0xffffff, { vertexColors: true, side: THREE.DoubleSide }), n), glow = new THREE.InstancedMesh(mergeGeometries([new THREE.TorusGeometry(0.93, 0.03, 5, 48), new THREE.TorusGeometry(0.93, 0.085, 5, 48)]), new THREE.MeshBasicMaterial({ toneMapped: false, transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, depthWrite: false }), n);
  addOutline(body, 1.6); body.name = 'courses'; for (const m of [body, body.children[0], glow]) if (m) m.frustumCulled = false; group.add(body, glow); body.visible = glow.visible = false;
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), S = new THREE.Vector3(), c = new THREE.Color(), now = Array.from({ length: n }, () => [0, 0, 0]); let was = null, t = 0;
  for (const C of Object.values(courses)) for (const g of C.line) { g.state = 'idle'; g.set = (s) => { g.state = s; }; }
  for (let i = 0; i < n; i++) glow.setColorAt(i, c.setRGB(0, 0, 0));
  return { update(dt) {
    const id = G.race?.on, C = id && courses[id]; body.visible = glow.visible = !!C; if (!C) { was = null; return; } t += dt; if (was !== id) { was = id; for (const a of now) a.fill(0); } body.count = glow.count = C.line.length; if (body.children[0]) body.children[0].count = C.line.length;
    const down = C.kind === 'glide' && C.land && G.race.next >= C.line.length ? { x: C.land[0], y: C.land[1] + 0.1, z: C.land[2], r: C.land[3], state: 'next', size: 1 } : null;      // through the last one: here is where it would like to lie
    C.line.forEach((q, i) => { const g = down && !i ? down : q, next = g.state === 'next', flat = g === down || C.kind === 'cap' || C.kind === 'climb', gone = C.kind === 'climb' ? !next : g.state === 'done', k = 1 - Math.exp(-dt * 6), pulse = next ? 0.8 + 0.2 * Math.sin(t * 4) : 1, a = now[i], b = TO[g.state] || TO.idle; for (let q = 0; q < 3; q++) a[q] += (b[q] * pulse - a[q]) * k; glow.setColorAt(i, c.setRGB(...a));
      g.size = (g.size ?? 1) + ((gone ? 0 : 1) - (g.size ?? 1)) * k; const s = Math.max(0.001, g.size * g.r * (flat ? 0.8 : 1) * (next ? 1 + 0.03 * Math.sin(t * 4) : 1)); M.compose(P.set(g.x, g.y + (flat ? 0.5 + 0.12 * Math.sin(t * 2 + i) : 0), g.z), Q.setFromEuler(E.set(flat ? Math.PI / 2 : 0, flat ? 0 : g.ry, flat ? t * 0.4 : 0)), S.set(s, s, s)); body.setMatrixAt(i, M); glow.setMatrixAt(i, M); });
    glow.instanceColor.needsUpdate = body.instanceMatrix.needsUpdate = glow.instanceMatrix.needsUpdate = true;
  } };
}
