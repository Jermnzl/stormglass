// Which ground is the island proper: all that can be walked to from the town, the shore, the cliff top or the light without getting wet.
// The sea carries a swimmer back to it, never to a rock in the surf, and a journey saved on such a rock goes on from the nearest firm ground.
// The sea lies at height 0, and what counts as dry stands at least DRY above it; where the water comes and goes (layout.waterAt, the fen of Tapersea), above its highest.
// Where you get about by wire, on the wind or on the yellow way (world.wires, world.winds, world.strips), any roof or floor clear of the water will do: there is always a way on from it, if only a jump into the street.
import * as THREE from 'three';
import { REGIONS } from '../region.js';

const DRY = 0.25, STEP = 1.1;
/** firm: names of points that are certainly part of it (js/region.js). */
export function createLand(world, firm = REGIONS.isle.firm) {
  const { caveSdf, caveFloor, CAVE_TOP = -1e9, waterAt } = world.layout || {}, high = waterAt ? (x, z) => Math.max(0, waterAt(x, z, 1)) : () => 0, airy = !!(world.wires || world.winds || world.vines || world.strips);
  const { minX, maxX, minZ, maxZ } = world.bounds, nx = Math.floor(maxX - minX) + 1, nz = Math.floor(maxZ - minZ) + 1, h = new Float32Array(nx * nz), on = new Uint8Array(nx * nz), todo = [];
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) h[j * nx + i] = world.heightAt(minX + i, minZ + j);
  // a cliff face is level from side to side, so ask how steep the ground is, not only how high the next cell stands
  const flat = (c) => { const i = c % nx, l = h[i > 0 ? c - 1 : c], r = h[i < nx - 1 ? c + 1 : c], u = h[c >= nx ? c - nx : c], d = h[c < h.length - nx ? c + nx : c]; return (l - r) ** 2 + (u - d) ** 2 < 4 * 1.25 * 1.25; };
  const at = (x, z) => { const i = Math.round(x - minX), j = Math.round(z - minZ); return i < 0 || j < 0 || i >= nx || j >= nz ? -1 : j * nx + i; };
  const wet = new Float32Array(nx * nz); if (waterAt) for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) wet[j * nx + i] = high(minX + i, minZ + j);
  for (const s of firm) { const p = world.points[s], c = p ? at(p.x, p.z) : -1; if (c >= 0 && h[c] > wet[c] + DRY && !on[c]) { on[c] = 1; todo.push(c); } }
  while (todo.length) { const c = todo.pop(), i = c % nx; for (const d of [i > 0 ? c - 1 : -1, i < nx - 1 ? c + 1 : -1, c - nx, c + nx]) if (d >= 0 && d < on.length && !on[d] && h[d] > wet[d] + DRY && Math.abs(h[d] - h[c]) <= STEP && flat(d)) { on[d] = 1; todo.push(d); } }

  const v = new THREE.Vector3(), firmly = (x, z) => { const k = world.ice?.(x, z); return k !== 'white' && k !== 'grey' && has(x, z); };
  /** On the island proper, with your feet on its earth or on the paving and boards laid over it. */
  const has = (x, z, y) => { const c = at(x, z); if (caveSdf && y < CAVE_TOP && caveSdf(x, z) < 0 && Math.abs(y - caveFloor(x, z)) < 0.9) return y > -0.4; /* the cave opens on the beach */ if (world.deep && y !== undefined) return true; /* the bottom of the sea: wherever you can fall there are bubbles */ if (airy && (y > high(x, z) + 0.4 || y < -40 /* rooms that are built apart, far under everything */)) return true; if (y !== undefined && world.within?.({ x, y, z })) return true;      /* a room under a hill: the ground there is far overhead */ return c >= 0 && on[c] === 1 && (y === undefined || Math.abs(y - world.heightAt(x, z)) < 0.9); };
  return {
    has,
    /** Is there a dry way from here to the island proper, on foot, by hopping or by dropping down onto it? Feels its way out in short steps. */
    linked(p, most = 1600) {
      const S = 0.6, seen = new Set(), dry = [[0, 0, p.y]], wet = []; let c = 0, d = 0;   // over boards and rocks first, wading only when those lead nowhere
      if (has(p.x, p.z, p.y)) return true;
      for (let n = 0; n < most && (c < dry.length || d < wet.length); n++) {
        const [a, b, y] = c < dry.length ? dry[c++] : wet[d++]; if (has(p.x + a * S, p.z + b * S, y)) return true;
        for (let k = 0; k < 9; k++) {
          const i = a + (k % 3) - 1, j = b + ((k / 3) | 0) - 1; if (k === 4) continue; const x = p.x + i * S, z = p.z + j * S; v.set(x, y + 0.35, z);
          const r = world.resolve(v, 0.3, -1); if (Math.abs(v.x - x) + Math.abs(v.z - z) > 0.12) continue;
          if (r.ground < y - 2.2) { if (!r.water && has(x, z, r.ground)) return true; continue; } if (r.water || r.ground < -0.85 || r.ground - y > 1.3) continue; const id = i + ',' + j + ',' + Math.round(r.ground * 0.8); if (seen.has(id)) continue; seen.add(id); (r.ground > 0 ? dry : wet).push([i, j, r.ground]);
        }
      }
      return false;
    },
    /** The nearest open piece of firm ground, well away from any edge, and from ice that does not bear. */
    near(x, z) {
      for (let d = 0; d < 120; d += 1) for (let k = 0, n = d ? Math.ceil(d * 3) + 3 : 1; k < n; k++) {
        const a = (k / n) * Math.PI * 2, px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d; let ok = firmly(px, pz); for (let q = 0; ok && q < 8; q++) ok = firmly(px + Math.cos(q * 0.7854) * 3, pz + Math.sin(q * 0.7854) * 3); if (!ok) continue;
        const y = world.heightAt(px, pz); v.set(px, y + 0.1, pz); const r = world.resolve(v, 0.5, -1); if (Math.abs(v.x - px) + Math.abs(v.z - pz) < 0.02 && Math.abs(r.ground - y) < 0.4) return { x: px, y: r.ground, z: pz };
      }
      const s = world.points.spawn; return { x: s.x, y: s.y, z: s.z };
    },
  };
}
