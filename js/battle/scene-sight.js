// What can the camera actually see? Physics only knows about things you bump into, so at the start of a battle the drawn scenery round the
// spot is marked into a small voxel grid (once, behind the fade). Sight lines are then cheap marches through that grid.
import * as THREE from 'three';

const CELL = .3, N = 96, M = 40, p = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()], sphere = new THREE.Sphere(), one = new THREE.Matrix4();
export class Sight {
  constructor() { this.grid = new Uint8Array(N * N * M); this.on = false; this.people = []; this.x0 = this.y0 = this.z0 = 0; }
  /** root: world group. ground(x, z) -> floor height; anything lower than knee height is ignored. land(x, z): the open ground itself, for the swells and dunes a sight line may run into. */
  build(root, c, ground, land = null) {
    this.grid.fill(0); this.on = false; const top = land?.(c.x, c.z); this.land = top < c.y + 1 ? land : null; /* not in a cave, where the land is overhead */ if (!root) return; this.x0 = c.x - N * CELL / 2; this.z0 = c.z - N * CELL / 2; this.y0 = c.y - .5; const R = N * CELL * .7; root.updateWorldMatrix(true, true); let left = 260000;
    const all = [], size = (o) => ((!o.geometry.userData.sieved && o.geometry.index) || o.geometry.attributes.position).count; root.traverse((o) => { if (o.isMesh && o.geometry?.attributes.position) all.push(o); }); all.sort((a, b) => size(a) - size(b));   // small things first: a mirror on its stand must be in the grid before a hall full of shelves has used up the allowance
    for (const o of all) for (let nth = 0, many = o.isInstancedMesh ? o.count : 1; nth < many; nth++) {   // mirrors, bells and hoops come as one mesh drawn many times
      if (!o.isMesh || o.isSkinnedMesh || o.userData.isOutline || left <= 0) break; const m = Array.isArray(o.material) ? o.material[0] : o.material, g = o.geometry, at = g?.attributes.position; if (!at || !m || m.transparent || m.side === THREE.BackSide || m.isShaderMaterial || m.colorWrite === false) break;
      if (!g.boundingSphere) g.computeBoundingSphere(); if (o.isInstancedMesh) { o.getMatrixAt(nth, one); one.premultiply(o.matrixWorld); } else one.copy(o.matrixWorld); sphere.copy(g.boundingSphere).applyMatrix4(one); if (o.isInstancedMesh && sphere.radius < .2) continue; if (sphere.center.distanceTo(c) > sphere.radius + R) continue; const ix = g.userData.sieved ? null : g.index /* its list only holds what was last in the picture */, n = ix ? ix.count : at.count, e = one;
      for (let i = 0; i + 2 < n && left > 0; i += 3) {
        let near = false; for (let k = 0; k < 3; k++) { p[k].fromBufferAttribute(at, ix ? ix.getX(i + k) : i + k).applyMatrix4(e); if (Math.abs(p[k].x - c.x) < R && Math.abs(p[k].z - c.z) < R) near = true; } if (!near) continue;
        const steps = Math.min(48, Math.ceil(Math.max(p[0].distanceTo(p[1]), p[0].distanceTo(p[2]), p[1].distanceTo(p[2])) / (CELL * .8))); left -= steps;
        for (let a = 0; a <= steps; a++) for (let b = 0; a + b <= steps; b++) { const u = a / steps, v = b / steps, w = 1 - u - v, x = p[0].x * w + p[1].x * u + p[2].x * v, y = p[0].y * w + p[1].y * u + p[2].y * v, z = p[0].z * w + p[1].z * u + p[2].z * v, j = this.at(x, y, z); if (j >= 0 && !this.grid[j] && y > ground(x, z) + .38) this.grid[j] = 1; }
      }
    } this.on = true;
  }
  at(x, y, z) { const i = Math.floor((x - this.x0) / CELL), j = Math.floor((y - this.y0) / CELL), k = Math.floor((z - this.z0) / CELL); return i < 0 || j < 0 || k < 0 || i >= N || j >= M || k >= N ? -1 : (j * N + k) * N + i; }
  solid(x, y, z) { const j = this.at(x, y, z); return j >= 0 && !!this.grid[j]; }
  /** True when nothing drawn, and nobody standing about, lies between the two points. skip = metres ignored at the start. */
  clear(ax, ay, az, b, skip = .5) {
    const dx = b.x - ax, dy = b.y - ay, dz = b.z - az, L = Math.hypot(dx, dy, dz); if (L < skip) return true;
    if (this.on) for (let t = skip; t < L; t += CELL * .6) { const k = t / L, j = this.at(ax + dx * k, ay + dy * k, az + dz * k); if (j >= 0 && this.grid[j]) return false; }
    if (this.land) for (let t = skip; t < L; t += .45) { const k = t / L, y = ay + dy * k; if (this.land(ax + dx * k, az + dz * k) > y + .03) return false; }
    const h2 = dx * dx + dz * dz; for (const q of this.people) { if (!q) continue; const o = q.root.position, t = h2 > 1e-4 ? ((o.x - ax) * dx + (o.z - az) * dz) / h2 : 0; if (t < .04 || t > .98) continue; const x = ax + dx * t - o.x, z = az + dz * t - o.z, y = ay + dy * t; if (x * x + z * z < .12 && y > o.y - .1 && y < o.y + 1.9) return false; } return true;
  }
  /** Is there breathing room round the camera itself? */
  room(c) { if (this.on) for (let a = 0; a < 8; a++) { const j = this.at(c.x + Math.cos(a * .785) * .45, c.y, c.z + Math.sin(a * .785) * .45); if (j >= 0 && this.grid[j]) return false; } for (const q of this.people) if (q && Math.hypot(q.root.position.x - c.x, q.root.position.z - c.z) < .8 && c.y < q.root.position.y + 2) return false; return true; }
}
