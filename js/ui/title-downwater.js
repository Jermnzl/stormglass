// The picture behind the title for a journey that rests in the Downwater: the sea from below. Somebody in a helmet and a small legend stand on a ledge over Plumb, its bells hang there with their windows lit under the Rafter, and a very long way off, in the black, a light: three short, three long, three short.
// Once somebody has said it (`dhelp`) the bottom of the sea has colours, and the light turns, slow and steady, as a lighthouse does.
// Same people, same storm coat as the isle's (js/ui/title-scene.js); the water, the bells and the light are the land's own. Only the ledge is ours.
import * as THREE from 'three';
import { createScene } from './title-scene.js';
import { toon, addOutline } from '../core/toon.js';
import { rich } from '../core/rich.js';
import { LURE, sand } from '../downwater/layout.js';

/** South-west of Plumb, over the roof of the school: from here the light stands clear between the Rafter’s foot and the Dry Kettle, and the fish that go round by the school keep their distance. */
const X = -108, Z = 92, TOP = sand(X, Z) + 4.6, far = Math.hypot(LURE.far[0] - X, LURE.far[2] - Z), ux = (LURE.far[0] - X) / far, uz = (LURE.far[2] - Z) / far;
const wob = (a, b) => 0.5 * Math.sin(a * 3 + b) + 0.3 * Math.sin(a * 7 - b * 2) + 0.2 * Math.sin(a * 13 + b * 5);
/** A ledge that juts out over the sand: flat on top, frilled with weed and coral round the lip, and worn away underneath. */
function ledge(w, group, glow) {
  const rows = [[2.2, -5.2], [1.8, -3.6], [1.7, -2.2], [2.5, -1.1], [3.15, -0.5], [3.3, -0.16], [3.12, 0], [1.9, 0.03], [0.9, 0.02], [0, 0.03]], n = 44, P = [], C = [], c = new THREE.Color(), at = (j, i) => { const [r, y] = rows[j], a = (i / n) * Math.PI * 2, f = r * (1 + 0.09 * wob(a, j * 0.7) * (j > 6 ? 0.4 : 1)); return [Math.sin(a) * f, y + (j < 6 ? 0.12 * wob(a * 2, j) : 0), Math.cos(a) * f]; };
  const tone = (y, a) => { if (y > -0.2) return c.set(glow ? 0xf0d9a0 : 0xa9bcb4).lerp(new THREE.Color(glow ? 0xe88f7a : 0x7d9a9c), 0.35 + 0.35 * wob(a * 2, 1)); return c.set(glow ? 0x8a6f8f : 0x4a6478).lerp(new THREE.Color(glow ? 0xd8a07a : 0x7f98a4), Math.max(0, Math.min(1, 0.4 + y * 0.12 + 0.4 * wob(a, y)))); };
  for (let j = 0; j < rows.length - 1; j++) for (let i = 0; i < n; i++) { const q = [at(j, i), at(j, i + 1), at(j + 1, i + 1), at(j + 1, i)]; for (const k of [0, 1, 2, 0, 2, 3]) { P.push(...q[k]); tone(q[k][1], ((i + (k === 1 || k === 2)) / n) * Math.PI * 2); C.push(c.r, c.g, c.b); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.computeVertexNormals(); const stone = rich(toon(0xffffff, { vertexColors: true }), 'stone', { scale: 1.2 }), out = [];
  /* feet are set on the triangles as they are drawn, so they stand where they are in the world */ g.translate(X + ux * 0.2, TOP, Z + uz * 0.2); const m = new THREE.Mesh(g, stone); m.castShadow = m.receiveShadow = true; group.add(m); out.push(m);
  // coral and weed along the lip, none of it where they stand or in front of the light
  const COL = glow ? [0xef5f6a, 0xf2a13c, 0xb45ad0, 0xffd05a] : [0x7f97a6, 0x93a6a0, 0x7a88a8, 0x9fb0a6], twig = (list, x, y, z, a, tilt, l, r, k) => { const o = new THREE.Object3D(); o.position.set(x, y, z); o.rotation.set(Math.sin(a) * tilt, 0, Math.cos(a) * tilt); o.updateMatrix(); const c = new THREE.CapsuleGeometry(r, l, 4, 9); c.translate(0, l / 2, 0); c.applyMatrix4(o.matrix); list.push(c); if (!k) return; const e = new THREE.Vector3(0, l, 0).applyMatrix4(o.matrix); for (const s of [0, 2.1, 4.2]) twig(list, e.x, e.y, e.z, a + s, tilt + 0.55, l * 0.72, r * 0.74, k - 1); };
  for (const [i, a] of [2.2, 2.75, 3.6, 4.3, 1.35, 5.1].entries()) { const list = [], yaw = Math.atan2(ux, uz) + a, x = X + Math.sin(yaw) * 2.7, z = Z + Math.cos(yaw) * 2.7; twig(list, x, TOP - 0.12, z, i, 0.12, 0.26 + 0.05 * (i % 3), 0.06, 2); const pos = list.flatMap((q) => [...q.toNonIndexed().attributes.position.array]), nor = list.flatMap((q) => [...q.toNonIndexed().attributes.normal.array]), q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); q.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); const k = addOutline(new THREE.Mesh(q, rich(toon(COL[i % 4]), 'skin', { scale: 5 })), 1.4); group.add(k); }
  return out;
}
const set = (glow) => ({
  at: { x: X + ux * 1.1, z: Z + uz * 1.1, ux, uz }, high: TOP + 0.4, firm: TOP, room: 5.2, tower: [LURE.far[0], LURE.far[2]], heart: LURE.far[1], tip: LURE.far[1] + 34, hour: glow ? 15 : 19.2, own: false, sea: false, bird: false, spray: glow ? 0xfff0c0 : 0xbfeaf0, mate: 'limplet', helm: true, stones: (w, group) => ledge(w, group, glow), lamp: () => null, calm: () => true, sound: () => 'bells',
  dress(w) { w.setGlow?.(+glow, true); w.setLure?.(glow ? 'free' : 'far', true); }, undress(w) { w.setGlow?.(0, true); w.setLure?.('far', true); },
});
const DARK = set(false), LIT = set(true);
export const createTitleScene = (G, tools) => createScene(G, tools, (f) => (f.dhelp ? LIT : DARK));
