// The way round things. Everybody who walks in this world by himself asks here first, so that nobody goes through a wall, a shut door, a table or another person.
//   way(world, from, to, { r, folk }) -> [{ x, y, z }, ...] ending in `to`, as few turns as there can be; null if there is no way on foot (then the caller knows what to do: a ladder, a hatch)
//   open(world, a, b, { r, folk }) -> can one go straight there?      free(world, p, { r, folk }) -> could somebody stand there? the height of the ground, or NaN
//   sidestep(at, goal, folk, dt)   two who meet on the way make room for each other
//   folk: [{ x, y, z }] people who stand in the way, each as wide as a person
import * as THREE from 'three';

const v = new THREE.Vector3(), CELL = 0.42, WIDE = 0.55, RISE = 0.34, MOST = 1500, EIGHT = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
export function free(world, p, { r = 0.26, folk = [] } = {}) {
  for (const q of folk) if (Math.abs((q.y ?? p.y) - p.y) < 1.3 && Math.hypot(q.x - p.x, q.z - p.z) < WIDE) return NaN;
  v.set(p.x, p.y + 0.3, p.z); const g = world.resolve(v, r, -1); return g.water || Math.abs(v.x - p.x) + Math.abs(v.z - p.z) > 0.05 ? NaN : g.ground;
}
export function open(world, a, b, o) {
  const dx = b.x - a.x, dz = b.z - a.z, n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.25)); let y = a.y;
  for (let i = 1; i <= n; i++) { const g = free(world, { x: a.x + dx * i / n, y, z: a.z + dz * i / n }, o); if (!(Math.abs(g - y) < RISE)) return false; y = g; } return Math.abs(y - (b.y ?? y)) < 1.2;
}
export function way(world, from, to, o = {}) {
  if (!world?.resolve) return null; const a = { x: from.x, y: from.y, z: from.z }, b = { x: to.x, y: to.y ?? from.y, z: to.z }, far = Math.hypot(b.x - a.x, b.z - a.z); if (far < 0.3 || open(world, a, b, o)) return [to];
  // the squares he stands and ends on may be tight against something: they count as free
  const reach = far * 0.7 + 7, mx = (a.x + b.x) / 2, mz = (a.z + b.z) / 2, key = (i, j) => i * 4096 + j, seen = new Map(), heap = []; const h = (i, j) => Math.hypot(a.x + i * CELL - b.x, a.z + j * CELL - b.z);
  const push = (n) => { let i = heap.push(n) - 1; while (i) { const p = (i - 1) >> 1; if (heap[p].f <= n.f) break; heap[i] = heap[p]; i = p; } heap[i] = n; }, pop = () => { const top = heap[0], n = heap.pop(); if (heap.length) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1].f < heap[c].f) c++; if (heap[c].f >= n.f) break; heap[i] = heap[c]; i = c; } heap[i] = n; } return top; };
  const first = { i: 0, j: 0, y: a.y, g: 0, f: h(0, 0), up: null }; seen.set(key(0, 0), first); push(first); let end = null, asked = 0;
  while (heap.length && asked < MOST) {
    const n = pop(); if (n.shut) continue; n.shut = true; if (h(n.i, n.j) < CELL * 0.8 && Math.abs(n.y - b.y) < 1.2) { end = n; break; }
    for (const [di, dj] of EIGHT) {
      const i = n.i + di, j = n.j + dj, k = key(i, j), g = n.g + (di && dj ? 1.414 : 1) * CELL, was = seen.get(k); if (was && (was.shut || was.g <= g)) continue; const x = a.x + i * CELL, z = a.z + j * CELL; if (Math.hypot(x - mx, z - mz) > reach) continue;
      let y = was ? was.y : free(world, { x, y: n.y, z }, o); if (!was) asked++; if (y !== y && h(i, j) < CELL * 1.5) y = n.y; if (!(Math.abs(y - n.y) < RISE)) { if (!was) seen.set(k, { shut: true, g: 0, y }); continue; }
      const m = { i, j, y, g, f: g + h(i, j), up: n }; seen.set(k, m); push(m);
    }
  }
  if (!end) return null; const pts = []; for (let n = end; n; n = n.up) pts.unshift({ x: a.x + n.i * CELL, y: n.y, z: a.z + n.j * CELL }); pts[pts.length - 1] = to; pts[0] = a;
  const out = []; let i = 0; while (i < pts.length - 1) { let j = Math.min(pts.length - 1, i + 24); while (j > i + 1 && !open(world, pts[i], { y: undefined, ...pts[j] }, o)) j--; out.push(pts[j]); i = j; }
  let len = 0, p = a; for (const q of out) { len += Math.hypot(q.x - p.x, q.z - p.z); p = q; } out.len = len; return out;
}
const ROOM = 0.5;
export function sidestep(at, goal, folk, dt) {
  for (const o of folk) { const dx = at.x - o.x, dz = at.z - o.z, d = Math.hypot(dx, dz); if (d >= ROOM || Math.abs((o.y ?? at.y) - at.y) > 1.2 || Math.hypot(goal.x - o.x, goal.z - o.z) < ROOM) continue;
    const gx = goal.x - at.x, gz = goal.z - at.z, l = Math.hypot(gx, gz) || 1, s = dx * gz - dz * gx >= 0 ? 1 : -1, k = (ROOM - d) * Math.min(1, dt * 14); at.x += (gz / l) * s * k + (d > 1e-3 ? dx / d : 0) * k * 0.5; at.z += (-gx / l) * s * k + (d > 1e-3 ? dz / d : 0) * k * 0.5; }
}
