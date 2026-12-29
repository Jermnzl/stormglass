// The Everleaf: puts the pictures on the land. js/everleaf/place.js holds what is true of it (heights, collision, points, zones, gates, vines, caps), the builders' files what stands on it; sky.js (hours, mist, and the shader every part of the wood shares), trees.js, leaves.js, ground.js, air.js, swing.js (vines and caps), never.js the rest.
// Same interface as js/world/index.js, plus what CONTRACT6.md section F adds:
//   vines, perches, caps   js/core/vines.js          rings   js/core/rings.js          courses { fswing, fcaps, fseed }   js/core/race.js          singers   js/core/singers.js
//   setGate(id, open, now)   'longswing' 'eldest' 'ring2' 'ring3' 'jarroom' 'crown' 'basket' 'bridge'          gateOpen(id)
//   setAutumn(k, now)   0 green .. 1 gold: leaves, light, floor, how many are in the air and how much sky there is. It spreads from points.leafEnd outwards, and follows k at most a third of the way in a second (now: at once); .autumn is how far it is
//   setNever('coiled' | 'up' | 'gone', now)   Neverwing round the Eldest, js/everleaf/never.js: its head comes up out of the leaves before the crown in about six seconds; never.rig is the thing itself, to act with; never.rung what it leaves          setClimb(k | null)   its face on the way up behind you, k along layout.climbAt          setMoon(k)   how much of the moon is black
//   Nothing of this is remembered here: the story sets it again when a journey goes on
//   setStep(n)   how many steps Bram has added at the foot          setBasket(k, now)   0 on the ground .. 1 by the street          within(pos?)   'ringwood' | 'burr' | null: what roof is over you          gold   the twenty golden leaves (meshes, by number); props.setLeaf(i, on)
import * as THREE from 'three';
import * as layout from './layout.js';
import { noiseTexture, clamp } from '../world/util.js';
import { toon, addOutline } from '../core/toon.js';
import { slab } from '../creatures/drumlin.js';
import { createPlace } from './place.js';
import { createEffects } from '../world/effects.js';
import { createKit, FINE } from './kit.js';
import { createHerd } from './flock.js';
import { createCaps, createVines } from './swing.js';
import { createCourses } from './courses.js';
import { createSky } from './sky.js';
import { createTrees, widely } from './trees.js';
import { createLeaves } from './leaves.js';
import { createGround } from './ground.js';
import { createAir } from './air.js';
import { createNever } from './never.js';

const B = await import('./build.js');      // the builders' part, which loads its own

const C = (h) => new THREE.Color(h), GREENS = [0x1f5f4a, 0x2f7f4c, 0x4c9f4a, 0x7dbb4e, 0xb2dc5e].map(C);
/** For whoever needs the ground in a shader: R height, G metres from the river's bank inland. */
function fieldTexture(f) { const n = f.W * f.H, d = new Uint16Array(n * 4), half = THREE.DataUtils.toHalfFloat; for (let i = 0; i < n; i++) { d[i * 4] = half(f.h[i]); d[i * 4 + 1] = half(layout.bankAt(f.x0 + (i % f.W) * f.cell) - f.z0 - Math.floor(i / f.W) * f.cell); } const t = new THREE.DataTexture(d, f.W, f.H, THREE.RGBAFormat, THREE.HalfFloatType); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t; }
export function createWorld(G) {
  const group = new THREE.Group(); group.name = 'world'; const place = createPlace(), { field, phys, solids, points, player, singers } = place, low = G.quality === 'low';
  const U = { uNoise: { value: noiseTexture() }, uFight: { value: new THREE.Vector4() }, uField: { value: fieldTexture(field) }, uRect: { value: new THREE.Vector4(field.x0 - field.cell / 2, field.z0 - field.cell / 2, 1 / (field.W * field.cell), 1 / (field.H * field.cell)) }, uCave: { value: 0 }, uTime: { value: 0 }, uDay: { value: 1 }, uGust: { value: 0.4 }, uPlayer: { value: new THREE.Vector3(0, -99, 0) }, uSunDir: { value: new THREE.Vector3(0, 1, 0) }, uSunCol: { value: new THREE.Color() }, uFogColor: { value: new THREE.Color() }, uFogNF: { value: new THREE.Vector2(50, 600) }, uSea: { value: new THREE.Color(1, 1, 1) }, uSkyTint: { value: new THREE.Color() }, uWet: { value: 0 }, uAutumn: { value: 0 } };
  const atmos = createSky(G, U, group), land = new THREE.Group(); land.name = 'land'; group.add(land);          // land: all that cannot be seen from inside the Eldest
  /** For js/world/effects.js: the same sky; it does not rain in here, it drips. */
  const { kit, bake } = createKit(G, U, phys, field, group, layout); Object.assign(kit, { solids, place }); B.buildAll(kit); for (const k in kit.spots) points[k] ??= kit.spots[k]; const built = B.createProps?.(kit, points); const { chunks } = bake(), fx = createEffects(G, U, kit, []); group.add(fx.group); fx.group.getObjectByName('gulls').visible = false;
  const trees = createTrees(G, U, place), leaves = createLeaves(G, U, place, trees.limbs);
  const caps = createCaps(place, land, low), vines = createVines(place, land, GREENS, low), herd = createHerd([...caps.flocks, ...leaves.flocks]), courses = createCourses(G, place.courses, group);
  const ground = createGround(G, U, place, leaves.spots), sky = createAir(G, U, place, [...caps.glows.map(([x, y, z, s, c]) => [x, y, z, s * 0.62, c]), ...leaves.spots.map((s) => [s.x, s.y + s.r * 0.35, s.z, s.r * 2.2, s.c])]); const never = createNever(G, U, points); land.add(trees.wood.mesh, never.group, ...trees.gates, leaves.group, ground.group, sky.group);
  const LEAF = [[0, -0.62], [0.05, -0.36], [0.22, -0.22], [0.36, 0.02], [0.3, 0.12], [0.36, 0.26], [0.2, 0.4], [0.1, 0.58], [0, 0.78], [-0.1, 0.58], [-0.2, 0.4], [-0.36, 0.26], [-0.3, 0.12], [-0.36, 0.02], [-0.22, -0.22], [-0.05, -0.36]], lg = slab(LEAF, 0.06, 0.02), lm = toon(0xffc53a, { emissive: 0xd98a1c, emissiveIntensity: 0.7 }), gold = points.leaves.map((p) => { const m = new THREE.Mesh(lg, lm); m.position.copy(p); addOutline(m, 2); m.visible = false; group.add(m); return m; });

  let level = G.quality || 'med', autumn = 0, step = 0, turning = 0; const want = { basket: 0 }, now = { basket: 0 }, none = () => {};
  const props = { setShard: none, setChest: none, setStone: none, setCollectiblesVisible: none, setLeaf(i, on) { if (gold[i]) gold[i].visible = !!on; }, ...built }; if (built?.setLeaf) for (const m of gold) m.removeFromParent();
  for (const s of singers) { const q = kit.singers.find((k) => k.id === s.id); s.stones.forEach((t, i) => { const m = q?.stones?.[i]; if (m) { t.model = m.model; t.shine = m.shine; } }); }
  /** The builders' part: what is too small to see from here is not drawn, part by part (Sieve in js/world/util.js; how small, by layer, is FINE in kit.js). REACH: how far each layer is drawn, inked and casts shadows, in metres. */
  const REACH = { low: { main: [1e4, 22, 0], mid: [60, 14, 0], detail: [20, 7, 0] }, med: { main: [96, 34, 12], mid: [90, 18, 6], detail: [24, 9, 0] }, high: { main: [1e4, 50, 30], mid: [130, 30, 20], detail: [56, 24, 16] } }, sieved = chunks.filter((c) => c.sieve), last = new THREE.Vector3(1e9, 0, 0), way = new THREE.Vector3(), way0 = new THREE.Vector3(), sun = { x: 1, z: 0, long: 0 }; let turn = 0;
  const apart = (c, p) => { const b = (c.box ||= new THREE.Box3().setFromBufferAttribute(c.mesh.geometry.attributes.position)); return b.distanceToPoint(p); };
  function sift(camera, me) {
    const reach = REACH[level] || REACH.med, fine = FINE[level] || FINE.med, e = camera.position, high = level === 'high'; for (const c of chunks) { const d = apart(c, e), [solidTo, inkTo, castTo] = reach[c.layer] || reach.main; c.mesh.visible = d < Math.min(solidTo, U.uFogNF.value.y + 2); if (c.hull) c.hull.visible = d < inkTo; c.mesh.castShadow = apart(c, me) < castTo * 0.6; }
    camera.getWorldDirection(way); let left = last.distanceToSquared(e) > 100 || way0.dot(way) < 0.8 ? 99 : 3; last.copy(e); way0.copy(way); const n = sieved.length, haze = 0.0066, S0 = U.uSunDir.value, flat = Math.hypot(S0.x, S0.z) || 1; sun.x = S0.x / flat; sun.z = S0.z / flat; sun.long = Math.min(48, (7 * flat) / Math.max(0.06, Math.abs(S0.y)));
    for (let i = 0; i < n && left; i++) { const c = sieved[(turn + i) % n]; if (!c.mesh.visible && !c.mesh.castShadow) continue; const cast = c.mesh.castShadow, k = level + cast; if (!c.sieve.stale(e, way, k, apart(c, e))) continue; const f = { ...(fine[c.layer] || fine.main) }; f.haze = (f.haze ?? 0.0033) + haze; if (!cast) f.round = 0; c.sieve.sift(camera, me, sun, k, f); if (!--left) turn = (turn + i + 1) % n; }
    for (const c of sieved) { if (!c.sieve.seen && !(c.mesh.castShadow && c.sieve.shade[1])) c.mesh.visible = false; if (c.hull && !c.sieve.inked) c.hull.visible = false; }
  }
  /** Autumn as it is. setAutumn says where it is to go: it follows at most a third of the way in a second, so that it never jumps. */
  function shed(k) { autumn = k; U.uAutumn.value = k; atmos.setAutumn(k); }
  const world = {
    group, layout, region: 'everleaf', field, solids: phys.solids, bounds: place.bounds, points, zones: place.zones, updrafts: [], tallGrass: place.tallGrass, singers, props, firm: place.firm, courses: place.courses, vines: place.vines, perches: place.perches, caps: place.caps, rings: kit.rings?.length ? kit.rings : place.rings, sieves: new Map(sieved.map((c) => [c.mesh, c.sieve])), gates: solids.gates, gold, inCave: false, beaconLit: false,
    heightAt: place.heightAt, resolve: place.resolve, raycastCamera: place.raycastCamera, hides: place.hides, battleSpot: place.battleSpot, surfaceAt: place.surfaceAt, within: place.within, zoneAt: place.zoneAt, /** 0 at noon, 1 at night. */ get dark() { return atmos.dark; }, get quality() { return level; },
    setTime(h) { atmos.setTime(h); }, setWeather(id, instant) { atmos.setWeather(id || 'clear', instant); }, setQuality(q) { level = q; atmos.setQuality(q); fx.setQuality(q); herd.stale = true; },
    setGate(id, open, now) { solids.gates[id]?.set(open); kit.gates[id]?.set?.(!!open, now); if (id === 'longswing') for (const g of trees.gates) { g.userData.want = open ? 1 : 0; if (now) g.userData.k = g.userData.want; } }, gateOpen: (id) => !!solids.gates[id]?.open,
    setAutumn(k, at) { turning = clamp(+k || 0); if (at) shed(turning); }, get autumn() { return autumn; }, setMoon(k) { U.uMoonK.value = clamp(+k); },
    /** Before a battle: everything round the spot goes into the lists of what is drawn, so that js/battle/scene-sight.js knows it all, also what no picture shows just now; ferns lie down there while it lasts. */
    unveil(c) { U.uFight.value.set(c.x, c.y, c.z, 1); const all = { intersectsBox: () => true, intersectsSphere: () => true }; trees.wood.pack(all, c, 1, 40); for (const k of herd.flocks) if (k.mesh.name !== 'ferns') k.pack(all, c, 22); herd.stale = true; },
    setNever(how, at) { never.set(how, at); herd.stale = true; }, /** { state, rig, rung }: js/everleaf/never.js */ never, setClimb(k) { never.climb(k); }, setStep(n) { step = n; kit.show('step', n); }, get step() { return step; }, setBasket(k, at) { want.basket = clamp(+k); if (at) { place.setBasket((now.basket = want.basket)); kit.setBasket?.(now.basket); } }, get basket() { return now.basket; }, setBeacon: none, setLampColour: none, /** Things of the story the builders made (js/everleaf/town.js, under.js). */ get things() { return kit.things; }, show(id, value, at) { kit.show(id, value, at); },
    update(dt, camera, p) {
      U.uTime.value += dt; const t = U.uTime.value; if (p) { player.copy(p); U.uPlayer.value.copy(p); } const roof = place.within(camera.position) || place.within(); atmos.setIndoor(roof === 'tent' ? 0.3 : roof ? 0.7 : 0); atmos.update(dt, camera, player); if (now.basket !== want.basket) { const d = want.basket - now.basket; now.basket = Math.abs(d) <= dt / 6 ? want.basket : now.basket + Math.sign(d) * dt / 6; place.setBasket(now.basket); kit.setBasket?.(now.basket); }
      if (U.uFight.value.w > 0 && !G.battles?.active && (U.uFight.value.w -= dt) < 0) U.uFight.value.w = 0; for (const f of kit.tickers) f(dt, t, atmos.dark, player, camera); land.visible = !kit.treeShut; if (autumn !== turning) { const d = turning - autumn; shed(Math.abs(d) <= dt / 3 ? turning : autumn + Math.sign(d) * dt / 3); } sky.look(autumn, !!kit.treeShut || !!place.within(camera.position));
      for (const g of trees.gates) { const u = g.userData, d = (u.want ?? 0) - (u.k ??= 0); if (d) u.k = Math.abs(d) <= dt / 1.6 ? u.want : u.k + Math.sign(d) * dt / 1.6; g.visible = u.k < 0.99 && g.position.distanceTo(camera.position) < 70; g.scale.y = Math.max(0.01, 1 - u.k); } fx.update(dt, camera, player, atmos, false); if (!kit.treeShut) sift(camera, player);
      if (caps.update(dt)) herd.stale = true; courses.update(dt); leaves.look(camera); const most = (herd.most = U.uFogNF.value.y + 2); { const inn = place.within(camera.position) === 'ringwood', e = trees.wood.pieces.find((q) => q.hollow); if (e && e.bare !== inn) { e.bare = inn; herd.stale = true; } } /* seen from inside, the ink round the trunk was a black wall before the shelves */ if (herd.look(camera)) { const f = widely(camera), k = level === 'low' ? 0.7 : level === 'high' ? 1.5 : camera.position.y > 40 ? 0.75 : 1; trees.wood.pack(f, camera.position, k, most); ground.ground.pack(f, camera.position, k, most); never.pack(f, camera.position, k, most); } never.update(dt, t); vines.update(G.player?.vines?.list, camera, G.state?.flags, G.battles?.active ? player : null); for (let i = 0; i < gold.length; i++) { const m = gold[i]; if (!m.visible) continue; m.rotation.y = t * 1.6 + i; m.position.y = points.leaves[i].y + Math.sin(t * 1.8 + i) * 0.16; }
    },
    dispose() { group.traverse((o) => { o.geometry?.dispose(); if (o.material && !o.userData.isOutline) for (const m of [o.material].flat()) { m.map?.dispose(); m.dispose(); } }); for (const off of kit.leave || []) off(); for (const k of ['uNoise', 'uField', 'uGlow', 'uPaint', 'uLeaves']) U[k].value?.dispose?.(); group.removeFromParent(); G.scene.fog = null; },
  };
  world.setQuality(level); atmos.setTime(10); atmos.setWeather('clear', true); for (const id in solids.gates) world.setGate(id, false, true); return world;
}
