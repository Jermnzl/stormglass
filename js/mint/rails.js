// Where Loose Change has a railing: round every floor, along every plank, open where something leads on. No pictures here: js/mint/under.js draws it, js/mint/solids.js makes it solid with the same list. Open to a net, too: from there you climb back.
//   rails() -> [[[x, y, z], ...], ...]     lines along the floor, a hand's breadth inside its edge; 1.05 m high
import { FLOORS, PLANKS, TANKS, STRIPS, NETS } from './layout.js';
const { hypot, ceil, max, min, abs, sin, cos, PI } = Math, IN = 0.16;
const AREAS = [...FLOORS.map((f) => (f.length === 5 ? { id: f[0], x: f[1], z: f[2], r: f[3], y: f[4] } : { id: f[0], x: f[1], z: f[2], a: f[3], b: f[4], y: f[5] })), ...TANKS.map(([id, x, z, , y, r]) => ({ id: 'tank:' + id, x, z, r, y }))];
const inArea = (q, x, y, z, m) => abs(q.y - y) < 0.6 && (q.r ? hypot(x - q.x, z - q.z) < q.r + m : abs(x - q.x) < q.a + m && abs(z - q.z) < q.b + m);
const onPlank = ([ax, ay, az, bx, by, bz, w], x, y, z) => { const dx = bx - ax, dz = bz - az, l = hypot(dx, dz), t = ((x - ax) * dx + (z - az) * dz) / l, s = abs((x - ax) * dz - (z - az) * dx) / l; return s < w / 2 + 0.1 && t > -1.2 && t < l + 1.2 && abs(ay + (by - ay) * max(0, min(1, t / l)) - y) < 1.2; };
/** A yellow way that lies on this floor here, and room for you on it. */
const onWay = (x, y, z) => STRIPS.some((s) => s.pts.some((p, i) => { const q = s.pts[i + 1]; if (!q || p[4] < 0.7 || abs(p[1] - y) > 1.5) return false; const dx = q[0] - p[0], dz = q[2] - p[2], l = dx * dx + dz * dz || 1, t = max(0, min(1, ((x - p[0]) * dx + (z - p[2]) * dz) / l)); return hypot(x - p[0] - dx * t, z - p[2] - dz * t) < 1.35; }));
export function rails() {
  const out = [], run = (pts, open) => { let cur = null; for (const p of pts) if (open(p)) cur = null; else if (cur) cur.push(p); else out.push(cur = [p]); };
  for (const q of AREAS) {
    const pts = [], n = q.r ? ceil(2 * PI * q.r / 0.7) : 0; if (q.r) for (let i = 0; i <= n; i++) { const t = i / n * 2 * PI; pts.push([q.x + sin(t) * (q.r - IN), q.y, q.z + cos(t) * (q.r - IN)]); }
    else { const c = [[-1, -1], [1, -1], [1, 1], [-1, 1], [-1, -1]].map(([s, t]) => [q.x + s * (q.a - IN), q.z + t * (q.b - IN)]); for (let k = 0; k < 4; k++) { const [x0, z0] = c[k], [x1, z1] = c[k + 1], m = ceil(hypot(x1 - x0, z1 - z0) / 0.7); for (let i = k ? 1 : 0; i <= m; i++) pts.push([x0 + (x1 - x0) * i / m, q.y, z0 + (z1 - z0) * i / m]); } }
    run(pts, ([x, y, z]) => AREAS.some((o) => o !== q && inArea(o, x, y, z, 0.1)) || PLANKS.some((p) => onPlank(p, x, y, z)) || onWay(x, y, z) || NETS.some(([X, Zn, a, b, Y]) => abs(Y - y) < 1.2 && abs(x - X) < a && abs(z - Zn) < b + 0.8) || (q.id === 'arenaNay' && z < 23.9 && x > 25 && x < 35) || (q.id === 'bertie' && z < -26.6));      // before Nay's door his house is the wall; Bertie's room has walls of its own
  }
  for (const [ax, ay, az, bx, by, bz, w] of PLANKS) { const dx = bx - ax, dy = by - ay, dz = bz - az, l = hypot(dx, dz), n = ceil(l / 0.7), ux = dx / l, uz = dz / l; for (const s of [1, -1]) run(Array.from({ length: n + 1 }, (_, i) => { const k = i / n; return [ax + dx * k + uz * s * (w / 2 - 0.08), ay + dy * k, az + dz * k - ux * s * (w / 2 - 0.08)]; }), ([x, y, z]) => AREAS.some((o) => abs(o.y - y) < 1 && inArea({ ...o, y }, x, y, z, 0)) || onWay(x, y, z) || hypot(x, z) < 16.7); }
  // only the bends of a straight run are needed
  return out.filter((r) => r.length > 2).map((r) => r.filter((p, i) => { const a = r[i - 1], b = r[i + 1]; return !a || !b || abs((p[0] - a[0]) * (b[2] - p[2]) - (p[2] - a[2]) * (b[0] - p[0])) > 1e-4; }).map((p) => p.map((v) => Math.round(v * 100) / 100)));
}
