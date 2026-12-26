// Pages: the leaves of the Paper Wood, and whatever else was written down and lost. One instanced card for all of them, each creased down the middle, trembling on its twig as if somebody were reading it.
import * as THREE from 'three';
import { toon } from '../core/toon.js';
import { patch } from '../world/util.js';

/** add(matrix, tint, sway): the matrix turns, sizes (metres high) and places it; it hangs from its upper edge. */
export function createPages(U) {
  const list = []; let mesh = null, M = null, C = null, S = null, at = null; const eye = new THREE.Vector3(1e9, 0, 0), look = new THREE.Vector3(), way = new THREE.Vector3(), col = new THREE.Color();
  let mat = null; /** The paper itself, for whoever flies a few pages of their own. */ const paper = () => {
    if (mat) return mat;
    return (mat = patch(toon(0xffffff, { rim: 0.2, side: THREE.DoubleSide }), 'e-page', (s) => {
      Object.assign(s.uniforms, { uTime: U.uTime, uDay: U.uDay });
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aS; uniform float uTime; varying vec3 vQ;')
        .replace('#include <begin_vertex>', 'vec3 transformed = position; vQ = vec3(position.xy, fract(instanceMatrix[3].x * 3.71 + instanceMatrix[3].z * 7.13)); { float ph = uTime * (1.1 + vQ.z) + vQ.z * 40. + instanceMatrix[3].x * .3, d = -position.y; transformed.z += d * (.22 * sin(ph) + .06 * sin(ph * 4.3)) * aS; transformed.x += d * .10 * cos(ph * .7) * aS; transformed *= smoothstep(1.2, 2.8, distance(cameraPosition, instanceMatrix[3].xyz)); }');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vQ; uniform float uTime, uDay;').replace('#include <color_fragment>', `#include <color_fragment>
  { float vd = 1. / gl_FragCoord.w, y = -vQ.y * 13., row = floor(y), f = fract(y), w = fract(sin(row * 91.7 + vQ.z * 57.) * 43.7), x = vQ.x + .36, len = .60 * (row > 10. ? .4 : .8 + .2 * w), wd = step(.22, fract(sin(floor(x * (13. + 9. * w)) * 12.9 + row * 78.2 + vQ.z * 31.) * 43758.5)), ink = step(1., row) * step(row, 11.) * step(.30, f) * step(f, .58) * step(.07, x) * step(x, len + .07) * wd; diffuseColor.rgb *= 1. - .06 * step(0., vQ.x); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.16, .13, .24), ink * .72 * smoothstep(17., 6., vd)); diffuseColor.rgb *= 1. - .07 * smoothstep(6., 17., vd); totalEmissiveRadiance += diffuseColor.rgb * .20 * (.35 + uDay); }`);
    }));
  };
  return {
    list, material: paper, add(m, c = 0xf6ecd2, sway = 1) { list.push([m.clone(), c, sway]); }, get mesh() { return mesh; },
    build(kit) {
      const n = list.length; if (!n) return; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-0.36, 0, 0.05, 0, 0, 0, 0.36, 0, 0.05, -0.36, -1, 0.10, 0, -1, 0.02, 0.36, -1, 0.10], 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute([0.14, 0, 1, 0, 0, 1, -0.14, 0, 1, 0.14, 0, 1, 0, 0, 1, -0.14, 0, 1], 3)); g.setIndex([0, 3, 4, 0, 4, 1, 1, 4, 5, 1, 5, 2]);
      M = new Float32Array(n * 16); C = new Float32Array(n * 3); S = new Float32Array(n); at = new Float32Array(n * 4); list.forEach(([m, c, s], i) => { m.toArray(M, i * 16); col.set(c); C.set([col.r, col.g, col.b], i * 3); S[i] = s; at.set([m.elements[12], m.elements[13], m.elements[14], Math.hypot(m.elements[4], m.elements[5], m.elements[6])], i * 4); });
      mesh = new THREE.InstancedMesh(g, paper(), n); mesh.instanceMatrix.array.set(M); mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(C), 3); g.setAttribute('aS', new THREE.InstancedBufferAttribute(new Float32Array(S), 1)); mesh.name = 'pages'; mesh.frustumCulled = false; mesh.matrixAutoUpdate = false; mesh.castShadow = false; kit.outdoors.add(mesh);
    },
    /** Only those in front of the lens; further off only every second or fourth, a little larger, so that a tree keeps its head. */
    update(cam) {
      if (!mesh) return; const E = cam.position, L = cam.getWorldDirection(way); if (eye.distanceToSquared(E) < 6 && look.dot(L) > 0.96) return; eye.copy(E); look.copy(L); const p = cam.projectionMatrix.elements, c = Math.cos(Math.min(1.5, Math.atan(Math.hypot(1 / p[0], 1 / p[5])) + 0.34)), I = mesh.instanceMatrix.array, K = mesh.instanceColor.array, A = mesh.geometry.attributes.aS; let k = 0;
      for (let i = 0, n = S.length; i < n; i++) { const x = at[i * 4] - E.x, y = at[i * 4 + 1] - E.y, z = at[i * 4 + 2] - E.z, d = Math.hypot(x, y, z); if (d > 170 || (d > 6 && x * L.x + y * L.y + z * L.z < d * c)) continue; const step = d < 26 ? 1 : d < 55 ? 2 : 4; if (i % step) continue; I.set(M.subarray(i * 16, i * 16 + 16), k * 16); if (step > 1) { const s = step === 2 ? 1.36 : 1.8; for (let q = 0; q < 11; q++) if (q % 4 < 3) I[k * 16 + q] *= s; } K.set(C.subarray(i * 3, i * 3 + 3), k * 3); A.array[k++] = S[i]; }
      mesh.count = k; mesh.visible = k > 0; for (const a of [mesh.instanceMatrix, mesh.instanceColor, A]) { a.clearUpdateRanges(); a.addUpdateRange(0, k * a.itemSize); a.needsUpdate = true; }
    },
  };
}
