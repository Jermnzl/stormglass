// A street full of people for the price of a few: everybody who looks the same shares one set of bones, and is drawn as many times as there are places for them.
// They stand, sit, wave, walk and breathe like anybody else; nobody can be talked to (that is what an actor of js/core/props.js is for).
//
//   await loadHumans([...HUMAN_IDS_2, ...HUMAN_IDS_6])
//   const c = createCrowd([{ id, look, x, y, z, ry, clip, size, helm }...], { quality })     clip: any clip of theirs ('idle'); size: 0.94 to 1.06 or so, or everybody is exactly as tall; helm: true under water
//   scene.add(c.group); c.update(dt, camera)      once a picture
//   c.folk[i]                    the entry you gave: change x, y, z, ry, on (false: not there) whenever you like      c.play(clip, (entry) => true)      what they do from now on      c.dispose()
// GUESTS, SHOPPERS: bodies that go together, sixteen of each, no two alike: GUESTS[i % 16] is [id, look].
import * as THREE from 'three';
import { makeHuman } from './index.js';
import { afar } from '../core/refine.js';

/** Who has come to Stay for one night: her own four, and people from everywhere the ship has been. */
export const GUESTS = [['stayer', 'A'], ['stayer', 'B'], ['stayer', 'C'], ['stayer', 'D'], ['wayfarer', 'A'], ['drover', 'B'], ['pupil', 'B'], ['stayer', 'B'], ['drover', 'A'], ['wayfarer', 'C'], ['stayer', 'A'], ['pupil', 'C'], ['wayfarer', 'B'], ['stayer', 'D'], ['drover', 'C'], ['stayer', 'C']];
export const SHOPPERS = [['underer', 'A'], ['underer', 'B'], ['underer', 'C'], ['underer', 'D'], ['drover', 'C'], ['wayfarer', 'B'], ['underer', 'D'], ['stayer', 'B'], ['underer', 'A'], ['drover', 'A'], ['wayfarer', 'C'], ['underer', 'C'], ['pupil', 'A'], ['underer', 'B'], ['stayer', 'A'], ['drover', 'B']];

/** And for the bottom of the sea: Plumb and Sunk Cost (helm: true for whoever stands outside a bell or a deck). */
export const PLUMBERS = [['plumber', 'A'], ['plumber', 'B'], ['plumber', 'C'], ['plumber', 'D'], ['drover', 'A'], ['wayfarer', 'C'], ['plumber', 'B'], ['pupil', 'B'], ['plumber', 'A'], ['drover', 'C'], ['plumber', 'D'], ['wayfarer', 'A'], ['plumber', 'C'], ['stayer', 'A'], ['drover', 'B'], ['plumber', 'B']];
export const COSTERS = [['coster', 'A'], ['coster', 'B'], ['coster', 'C'], ['coster', 'D'], ['wayfarer', 'B'], ['stayer', 'B'], ['coster', 'C'], ['drover', 'B'], ['coster', 'A'], ['stayer', 'D'], ['coster', 'B'], ['underer', 'D'], ['coster', 'D'], ['wayfarer', 'C'], ['coster', 'C'], ['pupil', 'C']];
/** And for the Mint: the platform, the queue and the two hundred chairs of Certainly; and Loose Change, right way up or not. */
export const CERTAINLY = [['certain', 'A'], ['certain', 'B'], ['certain', 'C'], ['certain', 'D'], ['buyer', 'A'], ['certain', 'B'], ['stayer', 'B'], ['certain', 'C'], ['certain', 'D'], ['wayfarer', 'C'], ['certain', 'A'], ['buyer', 'B'], ['certain', 'B'], ['stayer', 'D'], ['certain', 'C'], ['certain', 'D']];
export const CHANGERS = [['changer', 'A'], ['changer', 'B'], ['changer', 'C'], ['changer', 'D'], ['drover', 'A'], ['changer', 'B'], ['underer', 'B'], ['changer', 'C'], ['changer', 'D'], ['wayfarer', 'B'], ['changer', 'A'], ['underer', 'D'], ['changer', 'C'], ['drover', 'C'], ['changer', 'B'], ['changer', 'D']];

const V3 = () => new THREE.Vector3(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(0, 0, 0, 'YXZ'), P = V3(), Z = V3(), eye = V3(), ahead = V3();
export function createCrowd(folk, { quality = 'med' } = {}) {
  const group = new THREE.Group(), troops = new Map(), n = folk.length, at = folk.map(() => new THREE.Matrix4()), far = new Float32Array(n), high = quality === 'high', NEAR = high ? 11 : 6, FAR = high ? 40 : 12; group.name = 'crowd';
  /** All who look the same and do the same. Three versions: with ink and a face, without ink, and a coat with a head on it. */
  function troop(id, look, clip, size, helm) {
    const r = makeHuman(id, { look, quality: 'low' }), list = []; if (helm) r.setHelm(true); r.play(clip); for (let i = 0; i < 40 + (troops.size * 17) % 60; i++) r.update(0.05); r.root.updateMatrixWorld(true);
    r.root.traverse((o) => { if (!o.isMesh || !o.visible) return; const ink = o.material.side === THREE.BackSide, body = o.isSkinnedMesh && !ink && (o.castShadow || o.userData.helm /* nobody takes it off because you are far away */); for (const k of ink ? [0] : body ? [0, 1, 2] : [0, 1]) {
      const m = new THREE.InstancedMesh(k === 2 ? afar(o.geometry, 0.1) : k && body ? afar(o.geometry, high ? 0.045 : 0.06) : o.geometry, o.material, size); m.frustumCulled = false; m.renderOrder = o.renderOrder; m.count = 0; m.k = k; m.of = o; m.own = m.geometry !== o.geometry;
      if (o.isSkinnedMesh) Object.assign(m, { isSkinnedMesh: true, bindMode: 'attached', skeleton: o.skeleton, bindMatrix: o.bindMatrix, bindMatrixInverse: new THREE.Matrix4() }); group.add(m); list.push(m); } });
    return { id, look, r, clip, list, who: [], late: 0 };
  }
  const drop = (g) => { for (const m of g.list) { if (m.own) m.geometry.dispose(); m.dispose(); m.removeFromParent(); } g.r.dispose(); };
  function sort() {
    for (const g of troops.values()) g.who.length = 0; const want = new Map(); folk.forEach((f, i) => { const key = `${f.id}:${f.look || 'A'}:${f.clip || 'idle'}${f.helm ? ':helm' : ''}`; (want.get(key) || want.set(key, []).get(key)).push(i); });
    for (const [key, who] of want) { let g = troops.get(key); if (g && g.list[0].instanceMatrix.count < who.length) { drop(g); troops.delete(key); g = null; } if (!g) { const f = folk[who[0]]; troops.set(key, (g = troop(f.id, f.look || 'A', f.clip || 'idle', who.length, f.helm))); } g.who = who; }
    for (const [key, g] of troops) if (!g.who.length) { drop(g); troops.delete(key); }
  }
  sort();
  // what throws their shadows: a bell with a ball on it, drawn into the shadows and nowhere else
  const G = new THREE.LatheGeometry([[0.24, 0.05], [0.26, 0.2], [0.17, 0.85], [0.18, 1.25], [0.07, 1.34], [0.17, 1.46], [0.17, 1.6], [0.001, 1.72]].map(([x, y]) => new THREE.Vector2(x, y)), 7), shade = new THREE.InstancedMesh(G, new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }), n); shade.frustumCulled = false; shade.castShadow = true; shade.visible = quality !== 'low'; group.add(shade);
  return {
    group, folk, get kinds() { return troops.size; },
    play(clip, who = () => true) { for (const f of folk) if (who(f)) f.clip = clip; sort(); },
    update(dt, cam) {
      if (!group.visible) return; let wide = 0, s = 0; if (cam) { eye.setFromMatrixPosition(cam.matrixWorld); ahead.set(0, 0, -1).transformDirection(cam.matrixWorld); wide = Math.cos(Math.atan(Math.tan((cam.fov || 50) * Math.PI / 360) * Math.hypot(1, cam.aspect || 1))); }
      for (const g of troops.values()) {
        const parts = [[], [], []]; let near = 1e9; g.late += dt;
        for (const i of g.who) { const f = folk[i]; if (f.on === false) continue; const k = f.size || 1; at[i].compose(P.set(f.x, f.y || 0, f.z), Q.setFromEuler(E.set(0, f.ry || 0, 0)), Z.setScalar(k)); shade.setMatrixAt(s++, at[i]); P.y += 0.8; P.sub(eye); const d = (far[i] = P.length()); if (cam && P.dot(ahead) < wide * d - 1.4) continue; near = Math.min(near, d); parts[d < NEAR ? 0 : d < FAR ? 1 : 2].push(i); }
        for (const m of g.list) m.count = parts[m.k].length; if (near > 1e8) { g.late = Math.min(g.late, 0.5); continue; } // nobody is looking: they need not breathe
        if (g.late > (near > FAR ? 0.1 : near > NEAR ? 0.045 : 0)) { for (let left = g.late; left > 0; left -= 0.1) g.r.update(Math.min(0.1, left)); g.late = 0; g.r.root.updateMatrixWorld(true); }
        for (const m of g.list) if (m.count) { parts[m.k].forEach((i, k) => m.setMatrixAt(k, m.isSkinnedMesh ? at[i] : M.multiplyMatrices(at[i], m.of.matrixWorld))); m.instanceMatrix.needsUpdate = true; }
      }
      shade.count = s; shade.instanceMatrix.needsUpdate = true;
    },
    dispose() { for (const g of troops.values()) drop(g); troops.clear(); G.dispose(); shade.material.dispose(); shade.dispose(); group.removeFromParent(); },
  };
}
