// The Reedgate and the gate to the causeway: iron grilles that go up into the arch over them.
import * as THREE from 'three';
import { Batch } from '../world/util.js';
import { toon } from '../core/toon.js';
import { IRON, BRASS } from './house.js';
import { GATEHOUSE, EASTGATE, STREET } from './layout.js';

const NO = { ink: false };
function portcullis(kit, id, x, y, z, ry, w, h, up) {
  const B = new Batch({ cell: Infinity }), f = B.frame(0, 0, 0), n = Math.round(w / 0.42), m = Math.round(h / 0.62); for (let i = 0; i <= n; i++) { const X = -w / 2 + (i * w) / n; f.box(IRON, 0.1, h, 0.1, X, h / 2, 0, 0, 0, 0, { ink: i % 2 === 0 }); f.cone(IRON, 0.08, 0.26, X, -0.1, 0, Math.PI, 0, 0, { n: 5, ink: false }); } for (let j = 1; j <= m; j++) { const Y = (j * h) / m - 0.2; f.box(IRON, w, 0.09, 0.08, 0, Y, 0.05, 0, 0, 0, NO); if (j % 2) for (let i = 1; i < n; i += 2) f.ball(BRASS, 0.06, 0.06, 0.05, -w / 2 + (i * w) / n, Y, 0.1, NO); }
  const [c] = B.build(toon(0xffffff, { vertexColors: true, rim: 0.9 }), { ink: 2 }), g = new THREE.Group(); for (const o of [c.mesh, c.hull]) { o.matrixAutoUpdate = true; g.add(o); } g.name = 'gate_' + id; g.position.set(x, y, z); g.rotation.y = ry; kit.outdoors.add(g); let want = 0, k = 0; const pose = () => { const e = k * k * (3 - 2 * k); g.position.y = y + up * e; };
  kit.gates[id] = { get open() { return want > 0; }, set(o, now) { want = o ? 1 : 0; if (now) { k = want; pose(); } } }; kit.tickers.push((dt, t, dark, p, cam) => { const d = Math.hypot(cam.position.x - x, cam.position.z - z); g.visible = d < 100; c.hull.visible = d < 34; if (k === want) return; k = want > k ? Math.min(1, k + dt * 0.42) : Math.max(0, k - dt * 0.7); pose(); });
}
export function buildGates(kit) {
  const G = GATEHOUSE, E = EASTGATE; portcullis(kit, 'reedgate', (G.foot[0] + G.foot[1]) / 2, STREET + 0.05, -9.65, 0, G.foot[1] - G.foot[0] - 0.1, G.arch - STREET + 0.05, G.arch - STREET - 0.1); portcullis(kit, 'causeway', E.x + 1.85, STREET + 0.05, (E.foot[0] + E.foot[1]) / 2, Math.PI / 2, E.foot[1] - E.foot[0] - 0.1, E.arch - STREET + 0.05, E.arch - STREET - 0.1); kit.gates.officeDoor = { open: false, set() {} };
}
