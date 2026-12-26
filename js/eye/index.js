// The Eye of the Long Storm: puts the pictures on the land. js/eye/place.js holds what is true of it (heights, collision, points, zones, gates), the builders' files what stands on it, and sky, clouds, terrain, winds and effects the rest.
// Same interface as js/world/index.js, plus what CONTRACT4.md section G adds:
//   winds, updrafts, cloud, walls, offEdge   what js/core/kite.js flies on          singers   js/core/singers.js          courses { hkite, isk }   js/core/race.js
//   setGate(id, open, now)   'fleet' 'lightning' 'paperwood' 'bridge' 'firstlight'
//   setCalm(k, now)   0..1: the storm wall lies down and the stars come out          setBeacon(on)   First Light          setStorm(k, now)   0..1: the wall falls inwards and the cloud comes up to the Saltmother's waist
//   setLamps(n)   how many of the eight lamps on the horizon burn (0..8); points.lamps[i] is where          setAnne('wreck' | 'lamp' | null)   where the Patient Anne lies, solid; her picture is the story's or the builders' (kit.setAnne)
import * as THREE from 'three';
import * as layout from './layout.js';
import { noiseTexture, clamp } from '../world/util.js';
import { toon, mergeColored, xf } from '../core/toon.js';
import { createAtmos } from '../world/atmos.js';
import { createPlace } from './place.js';
import { createTerrain, fieldTexture } from './terrain.js';

const { CLOUD } = layout, late = (f, name) => f().catch((e) => { if (!new RegExp(`(failed to fetch|error loading|importing a module|cannot find module).*(${name})?`, 'i').test(e.message)) console.error('js/eye/' + name, e); return null; });
/** The builders' part; boxes stand in for it until it is there. */
const [K, B] = [await late(() => import('./kit.js'), 'kit.js'), await late(() => import('./build.js'), 'build.js')];

export function createWorld(G) {
  const group = new THREE.Group(); group.name = 'world'; const place = createPlace(), { field, phys, solids, points, player, singers } = place, nT = noiseTexture(), fT = fieldTexture(field), tickers = [];
  const U = {
    uNoise: { value: nT }, uField: { value: fT }, uRect: { value: new THREE.Vector4(field.x0 - field.cell / 2, field.z0 - field.cell / 2, 1 / (field.W * field.cell), 1 / (field.H * field.cell)) }, uPaint: { value: null }, uPaintRect: { value: new THREE.Vector4(field.x0, field.z0, 1 / (field.nx * field.cell), 1 / (field.nz * field.cell)) },
    uTime: { value: 0 }, uDay: { value: 1 }, uGust: { value: 0.4 }, uPlayer: { value: new THREE.Vector3(0, -99, 0) }, uSunDir: { value: new THREE.Vector3(0, 1, 0) }, uSunCol: { value: new THREE.Color() }, uFogColor: { value: new THREE.Color() }, uFogNF: { value: new THREE.Vector2(50, 600) }, uSea: { value: new THREE.Color(1, 1, 1) }, uSkyTint: { value: new THREE.Color() }, uCave: { value: 0 }, uWet: { value: 0 },
    uLight: { value: 0 }, uAwake: { value: 1 }, uNight: { value: 0 }, uZenith: { value: new THREE.Color() }, uFlash: { value: 0 }, uCalm: { value: 0 }, uStorm: { value: 0 },
  };
  const atmos = createAtmos(G, U, group), terrain = createTerrain(G, U, field); group.add(terrain);
  const real = K && B?.buildAll ? K.createKit(G, U, phys, field, group, layout) : null, kit = real?.kit || { gates: {}, tickers: [], singers: [] }; let props = null, baked = null;
  if (real) { kit.solids = solids; B.buildAll(kit); for (const k in kit.spots) points[k] ??= kit.spots[k]; props = B.createProps(kit, points); B.dress?.(kit); baked = real.bake(); } else props = plain();

  /** Everything solid as a plain box or drum. */
  function plain() {
    const parts = [], shut = new Map(), mesh = (list, name) => { const m = new THREE.Mesh(mergeColored(list), toon(0xffffff, { vertexColors: true })); m.name = name; m.castShadow = m.receiveShadow = true; group.add(m); return m; };
    const draw = (c, color) => { const h = Math.min(40, c.y1 - c.y0) || 0.2; return { geo: c.box ? new THREE.BoxGeometry(c.hx * 2, h, c.hz * 2) : new THREE.CylinderGeometry(c.r, c.r, h, 14), color, matrix: xf(c.x, Math.max(c.y1, c.y1b) - h / 2, c.z, c.box && c.y1b !== c.y1 ? Math.atan2(c.y1 - c.y1b, 2 * c.hz) : 0, c.box ? Math.atan2(c.s, c.c) : 0, 0) }; };
    const gated = new Set(); for (const [id, g] of Object.entries(solids.gates)) { const l = phys.solids.filter((c) => g.list?.includes(c)); for (const c of l) gated.add(c); if (l.length) shut.set(id, mesh(l.map((c) => draw(c, 0x6a5a9a)), 'gate_' + id)); } for (const k in solids.anne) for (const c of solids.anne[k]) gated.add(c);
    const HUE = [0xb99a78, 0xa98a94, 0xcbb79a, 0x8fa39c, 0xd8c6a4]; phys.solids.forEach((c, i) => { if (!gated.has(c)) parts.push(draw(c, HUE[i % 5])); }); mesh(parts, 'solids'); for (const [id, m] of shut) kit.gates[id] = { set(open) { m.visible = !open; } };
    const one = (geo, color, at, up, more) => { const m = new THREE.Mesh(geo, toon(color, more)); m.position.set(at.x, at.y + up, at.z); m.rotation.y = at.ry || 0; m.castShadow = true; group.add(m); return m; }, shards = points.shards.map((p) => one(new THREE.OctahedronGeometry(0.3).scale(0.6, 1.4, 0.5), 0x7ff0dc, p, 0, { emissive: 0x2a8f86 })), chests = points.chests.map((p) => one(new THREE.BoxGeometry(1, 0.7, 0.7), 0x9a6a44, p, 0.35)), stones = points.stones.map((p) => one(new THREE.BoxGeometry(1, 0.2, 0.8), 0xd8c49a, p, 0.1, { emissive: 0x33190c }));
    kit.tickers.push((dt, t) => { for (const s of shards) s.rotation.y = t * 1.4; }); kit.singers = singers.map((s) => ({ id: s.id, stones: s.stones.map((q) => { const m = one(new THREE.CapsuleGeometry(0.45, 0.9, 4, 10), [0xe07a5a, 0xe2b65e, 0x82c890, 0x6d9cd6, 0xb37fd6][q.note], q, 0.85, { emissive: 0xffffff, emissiveIntensity: 0 }); return { model: m, shine(v) { m.material.emissiveIntensity = v * 0.8; } }; }) }));
    return { setShard(i, v) { if (shards[i]) shards[i].visible = !!v; }, setChest(i, v) { if (chests[i]) chests[i].rotation.x = v ? -1.2 : 0; }, setStone(i, s) { stones[i]?.material.emissive.setHex({ read: 0xa85a20, blank: 0 }[s] ?? 0x33190c); }, setCollectiblesVisible(v) { for (const s of shards) s.scale.setScalar(v ? 1 : 0); } };
  }
  for (const s of singers) { const q = kit.singers?.find?.((k) => k.id === s.id); s.stones.forEach((t, i) => { const m = q?.stones?.[i]; if (m) { t.model = m.model; t.shine = m.shine; } }); }

  // ---- the plain wind, cloud and rings
  const cloud = new THREE.Mesh(new THREE.CircleGeometry(900, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xd9d4e6 })); cloud.position.y = CLOUD; cloud.name = 'cloudsea'; group.add(cloud);
  const air = new THREE.Mesh(mergeColored([...place.updrafts.map((u) => ({ geo: new THREE.CylinderGeometry(u.r, u.r, u.top - CLOUD, 14, 1, true), color: 0xcfeaff, matrix: xf(u.x, (u.top + CLOUD) / 2, u.z) })), ...place.winds.map((w) => ({ geo: new THREE.TubeGeometry(new THREE.CatmullRomCurve3(w.pts.map((p) => new THREE.Vector3(...p))), 40, w.r * 0.8, 10), color: 0xfff0c0, matrix: xf() }))]), new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false })); air.name = 'air'; group.add(air);
  const HOOP = { idle: 0x9a8a74, next: 0x7ff0dc, done: 0xd8a03c, missed: 0x6a5a6a }; for (const id in place.courses) for (const g of place.courses[id].line) { const m = new THREE.Mesh(new THREE.TorusGeometry(g.r, 0.12, 8, 30), new THREE.MeshBasicMaterial({ color: HOOP.idle })); m.position.set(g.x, g.y, g.z); m.rotation.y = g.ry; m.visible = id === 'hkite'; group.add(m); g.set = (s) => { m.visible = s !== 'idle' || id === 'hkite'; m.material.color.setHex(HOOP[s] ?? HOOP.idle); }; }

  let level = G.quality || 'med', beacon = false; const want = { calm: 0, storm: 0 }, now = { calm: 0, storm: 0 };
  const world = {
    group, layout, field, solids: phys.solids, bounds: place.bounds, points, zones: place.zones, updrafts: place.updrafts, tallGrass: place.tallGrass, props, firm: place.firm, winds: place.winds, cloud: CLOUD, walls: place.walls, offEdge: place.offEdge, singers, courses: place.courses, rings: points.rings, lamps: layout.LAMPS,
    heightAt: place.heightAt, resolve: place.resolve, raycastCamera: place.raycastCamera, battleSpot: place.battleSpot, surfaceAt: place.surfaceAt, slick: place.slick, zoneAt: place.zoneAt, gates: solids.gates, inCave: false, get beaconLit() { return beacon; }, /** 0 at noon, 1 at night. */ get dark() { return atmos.dark; }, get quality() { return level; },
    setTime(h) { atmos.setTime(h); }, setWeather(id, instant) { atmos.setWeather(id || 'clear', instant); }, setQuality(q) { level = q; atmos.setQuality(q); },
    setGate(id, open, at) { solids.gates[id]?.set(!!open); kit.gates[id]?.set?.(!!open, at); },
    setCalm(k, at) { want.calm = clamp(+k); if (at) now.calm = want.calm; }, get calm() { return now.calm; }, setStorm(k, at) { want.storm = clamp(+k); place.state.storm = want.storm; if (at) now.storm = want.storm; }, get storm() { return now.storm; },
    setBeacon(on) { beacon = !!on; kit.setBeacon?.(beacon); }, setLampColour(hex) { kit.setLampColour?.(hex ?? null); }, setLamps() {}, setAnne(where, at) { place.setAnne(where); kit.setAnne?.(where, at); },
    update(dt, camera, p) { U.uTime.value += dt; if (p) { player.copy(p); U.uPlayer.value.copy(p); } for (const k in want) now[k] += (want[k] - now[k]) * (1 - Math.exp(-0.8 * dt)); U.uCalm.value = now.calm; U.uStorm.value = now.storm; atmos.update(dt, camera, player); for (const t of kit.tickers) t(dt, U.uTime.value, atmos.dark, player, camera); for (const t of tickers) t(dt); if (baked) for (const c of baked.chunks) c.mesh.visible = true; },
    dispose() { group.traverse((o) => { o.geometry?.dispose(); if (o.material && !o.userData.isOutline) for (const m of [o.material].flat()) m.dispose(); }); for (const k of ['uNoise', 'uField', 'uPaint']) U[k].value?.dispose?.(); group.removeFromParent(); G.scene.fog = null; },
  };
  world.setQuality(level); atmos.setTime(17); atmos.setWeather('clear', true); for (const id in solids.gates) world.setGate(id, false, true); return world;
}
