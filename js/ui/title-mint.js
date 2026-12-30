// The picture behind the title for a journey that rests in the Mint: somebody in a storm coat and a small legend on the Post Office's roof, near where the first yellow way comes out, all of Certainly below them in the evening, and at the other end of it Head Office with the great iron penny on top.
// Once somebody has pushed that off (`mno`) it is a clear morning, and there is only sky up there.
// Same people, same storm coat as the isle's (js/ui/title-scene.js); the city is the land's own. Only the round iron lid that they stand on is ours.
import * as THREE from 'three';
import { createScene } from './title-scene.js';
import { toon, addOutline } from '../core/toon.js';
import { rich } from '../core/rich.js';
import { PENNY, POST } from '../mint/layout.js';

const X = POST.x1 - 4.4, Z = POST.z0 + 7.4, TOP = POST.y1 + 3.4, far = Math.hypot(PENNY.x - X, PENNY.z - Z), ux = (PENNY.x - X) / far, uz = (PENNY.z - Z) / far;
/** The lid of an air shaft on the Post Office: enamel, a brass rim with rivets, and a brass band half way down. */
function lid(w, group) {
  const turned = (rows, colour, kind, line) => { const g = new THREE.LatheGeometry(rows.map(([r, y]) => new THREE.Vector2(r, y)), 56).toNonIndexed(); g.computeVertexNormals(); g.translate(X, TOP, Z); const m = new THREE.Mesh(g, rich(toon(colour), kind, { scale: 1 })); m.castShadow = m.receiveShadow = true; group.add(line ? addOutline(m, line) : m); return m; };
  turned([[2.5, -3.7], [2.5, -0.62], [2.62, -0.5]], 0x8fcdb0, 'enamel', 2); for (const y of [-1.9, -3.3]) turned([[2.5, y - 0.14], [2.6, y - 0.11], [2.6, y + 0.11], [2.5, y + 0.14]], 0xd8a03c, 'brass');
  const rim = turned([[2.6, -0.52], [3.05, -0.44], [3.16, -0.24], [3.08, -0.03], [2.78, 0.004]], 0xe0a540, 'brass', 2), top = turned([[2.8, 0], [1.5, 0.012], [0, 0.012]], 0xf3ead2, 'enamel');
  const nails = new THREE.InstancedMesh(new THREE.SphereGeometry(0.07, 8, 5), toon(0xf0c468), 26), M = new THREE.Matrix4(); for (let i = 0; i < 26; i++) { const a = (i / 26) * Math.PI * 2; nails.setMatrixAt(i, M.makeScale(1, 0.55, 1).setPosition(X + Math.sin(a) * 2.93, TOP - 0.01, Z + Math.cos(a) * 2.93)); } group.add(nails); return [top, rim];
}
const set = (gone) => ({
  at: { x: X, z: Z, ux, uz }, high: TOP + 0.4, firm: TOP, room: 5.2, stones: lid, tower: [PENNY.x, PENNY.z], heart: gone ? 130 : PENNY.y, tip: gone ? 134 : PENNY.y + PENNY.r, hour: gone ? 9.4 : 18.3, own: false, sea: false, bird: false, spray: 0xffffff, mate: 'chuffin', lamp: () => null, calm: () => true, sound: () => 'bells',
  dress(w) { w.setPenny?.(gone ? 'gone' : 'up'); }, undress(w) { w.setPenny?.('up'); },
});
const TURNING = set(false), STILL = set(true);
export const createTitleScene = (G, tools) => createScene(G, tools, (f) => (f.mno ? STILL : TURNING));
