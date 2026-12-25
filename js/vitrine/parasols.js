// The land throws its long shadows by sums (terrain.js), not through the sun's shadow map, so the map knows nothing of them. Whoever stands in one gets a parasol that only the sun can see:
// a disc between them and the light, no wider than the shade they stand in. Then a hero in Echo Cut is as cool as the rock behind him.
import * as THREE from 'three';
import { clamp } from '../world/util.js';

const MAX = 14, half = THREE.DataUtils.fromHalfFloat;
export function createParasols(G, U, field, atmos, group) {
  const mesh = new THREE.InstancedMesh(new THREE.CircleGeometry(1, 12), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: THREE.DoubleSide }), MAX), D = new THREE.Object3D(), { W, H, cell, x0, z0, nx, nz } = field;
  mesh.name = 'parasols'; mesh.castShadow = true; mesh.frustumCulled = false; mesh.count = 0; group.add(mesh);
  /** How far above the land's skyline the light stands at grid point k. Below 0: in shadow. */
  const over = (k) => { const a = U.uHz0.value.image.data, b = U.uHz1.value.image.data, p = U.uHw0.value, q = U.uHw1.value; let t = 0; k *= 4; if (p.x) t += p.x * half(a[k]); if (p.y) t += p.y * half(a[k + 1]); if (p.z) t += p.z * half(a[k + 2]); if (p.w) t += p.w * half(a[k + 3]); if (q.x) t += q.x * half(b[k]); if (q.y) t += q.y * half(b[k + 1]); if (q.z) t += q.z * half(b[k + 2]); if (q.w) t += q.w * half(b[k + 3]); return U.uSunTan.value - t; };
  /** Metres into the land's shadow at (x, z), or less than 0 out in the light. */
  function depth(x, z) { const u = clamp((x - x0) / cell, 0, nx - 0.001), v = clamp((z - z0) / cell, 0, nz - 0.001), i = u | 0, j = v | 0, p = u - i, q = v - j, k = j * W + i, a = over(k), b = over(k + 1), c = over(k + W), d = over(k + W + 1), s = (a * (1 - p) + b * p) * (1 - q) + (c * (1 - p) + d * p) * q, g = Math.hypot((b + d - a - c) / (2 * cell), (c + d - a - b) / (2 * cell)); return -s / Math.max(g, 0.02); }
  let n = 0; const put = (rig) => { const o = rig?.root; if (!o?.visible || n >= MAX) return; const p = o.position, d = depth(p.x, p.z); if (d < 0.15) return; const h = (rig.height || 1.6) * o.scale.x, r = Math.min(Math.max(h * 0.75, (rig.radius || 0.4) * 1.5) + 0.2, d + 0.5); D.position.copy(p).addScaledVector(atmos.dir, 1.4 + h * 0.8); D.position.y += h * 0.5; D.lookAt(D.position.x + atmos.dir.x, D.position.y + atmos.dir.y, D.position.z + atmos.dir.z); D.scale.setScalar(r); D.updateMatrix(); mesh.setMatrixAt(n++, D.matrix); };
  return { depth, update() {
    n = 0; if (atmos.sun.castShadow && atmos.sun.intensity > 0.02) { if (G.battles?.active) { const m = G.battles.models; put(m?.mine); put(m?.foe); } else if (G.wilds) for (const w of G.wilds.list) put(w.model); put(G.player?.human); if (G.props?.live) for (const q of G.props.live.values()) if (q.actor) put(q.actor); }
    mesh.count = n; mesh.visible = n > 0; if (n) mesh.instanceMatrix.needsUpdate = true;
  } };
}
