// Things you find: legend stones, stormglass shards, chests. Story decides their state; the world draws them.
import * as THREE from 'three';
import { toon, addOutline, mergeColored, xf } from '../core/toon.js';
import { geo } from './util.js';
import { BRASS, IRON } from './kitbash.js';

export function createProps(kit, points) {
  const { phys, solid, glow } = kit, chestPts = [...points.chests, points.cloakChest], D = new THREE.Object3D(), H = new THREE.Matrix4(), T = new THREE.Matrix4();
  // chests: instanced bases and lids, so opening one is just a new lid matrix
  const box = (c, w, h, d, x, y, z) => ({ geo: geo.box(), color: c, matrix: xf(x, y, z, 0, 0, 0, w, h, d) }), mt = toon(0xffffff, { vertexColors: true, rim: 0.8 });
  const baseG = mergeColored([box(0x7a5038, 1.1, 0.5, 0.7, 0, 0.25, 0), box(0x2e201a, 0.96, 0.02, 0.56, 0, 0.496, 0), ...[-0.42, 0.42].map((x) => box(IRON, 0.12, 0.49, 0.76, x, 0.245, 0)) /* up to the rim, not across the opening */, box(BRASS, 1.18, 0.07, 0.79, 0, 0.05, 0), box(BRASS, 0.24, 0.2, 0.06, 0, 0.42, 0.37)]);
  const lidG = mergeColored([{ geo: new THREE.CylinderGeometry(0.36, 0.36, 1.12, 10, 1, false, 0, Math.PI), color: 0x8a5c40, matrix: xf(0, 0, 0.35, 0, 0, Math.PI / 2, 1, 1, 0.98) }, ...[-0.42, 0.42].map((x) => ({ geo: new THREE.CylinderGeometry(0.39, 0.39, 0.13, 10, 1, false, 0, Math.PI), color: IRON, matrix: xf(x, 0, 0.35, 0, 0, Math.PI / 2) })), box(BRASS, 1.16, 0.07, 0.76, 0, 0.03, 0.35), box(0x4a3428, 0.96, 0.02, 0.56, 0, -0.012, 0.35) /* lining */]);
  const n = chestPts.length, bases = new THREE.InstancedMesh(baseG, mt, n), lids = new THREE.InstancedMesh(lidG, mt, n), open = new Float32Array(n), want = new Float32Array(n); bases.name = 'chests'; lids.name = 'chest_lids';
  const rest = chestPts.map((p) => { const a = p.ry || 0, c = Math.cos(a), s = Math.sin(a), at = (x, z) => kit.y(p.x + x * c + z * s, p.z - x * s + z * c), out = new THREE.Euler(0, a, 0, 'YXZ'); if (Math.abs(kit.y(p.x, p.z) - p.y) > 0.05) return out; /* on a deck or in the cave */ out.x = -Math.atan((at(0, 0.36) - at(0, -0.36)) / 0.72); out.z = Math.atan((at(0.54, 0) - at(-0.54, 0)) / 1.08); return out; }); // they lie as their ground lies
  const place = (i) => { D.position.copy(chestPts[i]); D.rotation.copy(rest[i]); D.scale.setScalar(1); D.updateMatrix(); };
  const setLid = (i) => { place(i); H.makeRotationX(-open[i] * 1.9); T.makeTranslation(0, 0.53, -0.35); lids.setMatrixAt(i, H.premultiply(T).premultiply(D.matrix)); lids.instanceMatrix.needsUpdate = true; };
  chestPts.forEach((p, i) => { place(i); bases.setMatrixAt(i, D.matrix); setLid(i); phys.box({ x: p.x, z: p.z, hx: 0.56, hz: 0.37, ry: p.ry || 0, y0: p.y - 0.5, y1: p.y + 0.8, surface: 'wood' }); });
  for (const m of [bases, lids]) { m.castShadow = true; m.frustumCulled = false; addOutline(m); m.children[0].frustumCulled = false; kit.group.add(m); }
  // shards: spinning stormglass splinters
  const sg = mergeColored([{ geo: geo.octa(), color: 0x7ff0dc, matrix: xf(0, 0, 0, 0, 0, 0.12, 0.17, 0.42, 0.13) }, { geo: geo.octa(), color: 0xd8fff6, matrix: xf(0.13, -0.1, 0.02, 0, 0, -0.35, 0.08, 0.24, 0.07) }, { geo: geo.octa(), color: 0x4fc8c0, matrix: xf(-0.12, -0.14, 0.03, 0, 0, 0.5, 0.07, 0.2, 0.07) }]);
  const shards = new THREE.InstancedMesh(sg, toon(0xffffff, { vertexColors: true, rim: 1.6, emissive: 0x2a8f86, emissiveIntensity: 0.9 }), points.shards.length), show = points.shards.map(() => 1); shards.name = 'shards'; shards.frustumCulled = false; addOutline(shards); shards.children[0].frustumCulled = false; kit.group.add(shards);
  const shardHalo = points.shards.map((p) => { const h = { p, c: 0x7ff0dc, s: 1.5 }; kit.halos.push(h); return h; });
  // legend stones: leaning slab carved with the count, eleven tall waves in a fan and a small twelfth beneath; runes are their own mesh so they can dim or go blank
  const runes = [], waves = []; for (let i = 0; i < 11; i++) { const a = (i / 10 - 0.5) * 3.3, h = 0.2 + 0.05 * ((i * 5) % 4) / 3; for (const [r, l, w, k] of [[0.2 + h * 0.5, h, 0.05, 0], [0.2 + h + 0.03, 0.09, 0.042, 0.75]]) waves.push([Math.sin(a + k * 0.09) * r, Math.cos(a + k * 0.09) * r, -a - k, w, l]); } waves.push([-0.055, 0.0, -1.1, 0.035, 0.11], [0.035, 0.012, -1.95, 0.035, 0.1]);
  points.stones.forEach((p, i) => {
    const f = solid.frame(p.x, p.y, p.z, p.ry, -0.06, i % 2 ? 0.05 : -0.04), S = i === 4 ? 1.25 : 1; f.rock(0x5f7078, 'slab', i, 1.75 * S, 2.7 * S, 0.62, 0, 1.15 * S, 0, 0, 0, 0, { top: 0x7f9458, ao: 0.35 }); f.box(0x44545c, 1.12 * S, 1.75 * S, 0.06, 0, 1.28 * S, 0.31, 0, 0, 0, { ink: false }); f.rock(0x7d8786, 'slab', (i + 2) % 6, 2.5 * S, 0.5, 1.3, 0, 0.05, 0.1, 0, 0.2, 0); for (let k = 0; k < 4; k++) f.rock(0x8a928e, 'boulder', k, 0.5, 0.36, 0.45, Math.cos(k * 1.7 + 0.5) * 1.35, 0.1, Math.sin(k * 1.7 + 0.5) * 0.9);
    const parts = waves.map(([x, y, a, w, l]) => ({ geo: geo.box(), color: 0xffffff, matrix: xf(x * S, (1.52 + y) * S, 0.355, 0, 0, a, w * S, l * S, 0.02) })); for (let k = 0; k < 12; k++) parts.push({ geo: geo.box(), color: 0xffffff, matrix: xf((((k % 4) - 1.5) * 0.22) * S, (1 - Math.floor(k / 4) * 0.2) * S, 0.355, 0, 0, ((k * 7) % 5) * 0.4 - 0.8, 0.035 * S, 0.13 * S, 0.02) });
    const m = new THREE.Mesh(mergeColored(parts), new THREE.MeshBasicMaterial({ color: 0x7ff0dc, toneMapped: false })); m.matrixAutoUpdate = false; m.matrix.copy(f.m); m.matrixWorldNeedsUpdate = true; m.name = 'rune' + i; kit.group.add(m); const halo = { p: f.point(0, 1.4 * S, 0.5), c: 0x7ff0dc, s: 1.6 }; kit.halos.push(halo); runes.push({ m, halo, p, state: 'idle', k: 0.5 });
    phys.box({ x: p.x, z: p.z, hx: 0.8 * S, hz: 0.32, ry: p.ry, y0: p.y - 1, y1: p.y + 2.3 * S, cam: true });
  });
  const base = new THREE.Color(0x7ff0dc), dead = new THREE.Color(0x3c4c54), ember = new THREE.Color(0xff5a3c), LV = { idle: 0.55, read: 0.95, blank: 0 };
  const closer = (pts, p, r) => { for (const q of pts) if (Math.abs(q.x - p.x) < r && Math.abs(q.z - p.z) < r) return true; return false; }; let shown = true;
  kit.tickers.push((dt, t, dark, player, camera) => {
    const at = camera.position; // small things: drawn, inked and shaded only as far off as you could tell
    bases.visible = lids.visible = shown && closer(chestPts, at, 60); bases.children[0].visible = lids.children[0].visible = closer(chestPts, at, 26); bases.castShadow = lids.castShadow = closer(chestPts, player, 18); shards.visible = shown && closer(points.shards, at, 75); shards.children[0].visible = closer(points.shards, at, 26);
    for (let i = 0; i < n; i++) if (open[i] !== want[i]) { const d = want[i] - open[i], s = dt * 1.8; open[i] = Math.abs(d) < s ? want[i] : open[i] + Math.sign(d) * s; setLid(i); }
    for (let i = 0; i < show.length; i++) { const p = points.shards[i]; D.position.set(p.x, p.y + Math.sin(t * 1.7 + i) * 0.12, p.z); D.rotation.set(0, t * 1.4 + i, 0.12); D.scale.setScalar(show[i] ? 1 : 0); D.updateMatrix(); shards.setMatrixAt(i, D.matrix); shardHalo[i].s = show[i] ? 1.3 + Math.sin(t * 2.4 + i) * 0.25 : 0; } shards.instanceMatrix.needsUpdate = true;
    for (const q of runes) { q.m.visible = Math.abs(q.p.x - at.x) < 55 && Math.abs(q.p.z - at.z) < 55; const pulse = q.state === 'blank' ? 0 : Math.sin(t * 1.6 + q.m.id) * 0.12; q.k += (LV[q.state] - q.k) * (1 - Math.exp(-dt * 0.9)); const k = q.k + pulse * q.k; q.m.material.color.copy(dead).lerp(base, Math.min(1, k)); if (q.state === 'blank' && q.k > 0.03) q.m.material.color.lerp(ember, q.k); q.halo.s = 1.9 * k; }
  });
  return {
    setChest(i, isOpen, now) { const k = i === 'cloak' ? n - 1 : i; if (!(k in want)) return; want[k] = isOpen ? 1 : 0; if (now) { open[k] = want[k]; setLid(k); } },
    setShard(i, visible) { if (i in show) show[i] = visible ? 1 : 0; },
    /** 'idle' glows softly, 'read' glows brightly, 'blank' burns out and stays dark */
    setStone(i, state) { if (runes[i] && state in LV) runes[i].state = state; },
    setCollectiblesVisible(v) { shown = v; },
  };
}
