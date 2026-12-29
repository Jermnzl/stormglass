// The Eye of the Long Storm: puts the pictures on the land. js/eye/place.js holds what is true of it (heights, collision, points, zones, gates), the builders' files what stands on it, and sky, clouds, terrain, winds and effects the rest.
// Same interface as js/world/index.js, plus what CONTRACT4.md section G adds:
//   winds, updrafts, cloud, walls, offEdge   what js/core/kite.js flies on          singers   js/core/singers.js          courses { hkite, isk }   js/core/race.js
//   setGate(id, open, now)   'fleet' 'lightning' 'paperwood' 'bridge' 'firstlight'
//   setCalm(k, now)   0..1: the storm wall lies down and the stars come out          setBeacon(on)   First Light          setStorm(k, now)   0..1: the wall falls inwards and the cloud comes up to the Saltmother's waist
//   setPage(i, on)   the three pieces of your page          bridgeLamps(on, now)          setFace(k, now)   the storm looks at you, out of the north west
//   setFarLamps(n)   how many of the eight lamps on the horizon burn (0..8); points.lamps[i] is where          setAnne('wreck' | 'lamp' | null)   where the Patient Anne lies, solid; her picture is the story's or the builders' (kit.setAnne)
import * as THREE from 'three';
import * as layout from './layout.js';
import { noiseTexture, clamp } from '../world/util.js';
import { toon, mergeColored, xf } from '../core/toon.js';
import { paintMap } from '../world/terrain.js';
import { createEffects } from '../world/effects.js';
import { createSky } from './sky.js';
import { createClouds } from './clouds.js';
import { createWinds } from './winds.js';
import { createFarLamps } from './lamps.js';
import { createRush } from './rush.js';
import { createPlace } from './place.js';
import { createTerrain, createGrass, fieldTexture } from './terrain.js';

const { CLOUD } = layout, late = (f, name) => f().catch((e) => { if (!new RegExp(`(failed to fetch|error loading|importing a module|cannot find module).*(${name})?`, 'i').test(e.message)) console.error('js/eye/' + name, e); return null; });
/** The builders' part; boxes stand in for it until it is there. */
const [K, B] = [await late(() => import('./kit.js'), 'kit.js'), await late(() => import('./build.js'), 'build.js')];

export function createWorld(G) {
  const group = new THREE.Group(); group.name = 'world'; const place = createPlace(), { field, phys, solids, points, player, singers } = place, nT = noiseTexture(), fT = fieldTexture(field);
  const U = {
    uNoise: { value: nT }, uField: { value: fT }, uRect: { value: new THREE.Vector4(field.x0 - field.cell / 2, field.z0 - field.cell / 2, 1 / (field.W * field.cell), 1 / (field.H * field.cell)) }, uPaint: { value: null }, uPaintRect: { value: new THREE.Vector4(field.x0, field.z0, 1 / (field.nx * field.cell), 1 / (field.nz * field.cell)) },
    uTime: { value: 0 }, uDay: { value: 1 }, uGust: { value: 0.4 }, uPlayer: { value: new THREE.Vector3(0, -99, 0) }, uSunDir: { value: new THREE.Vector3(0, 1, 0) }, uSunCol: { value: new THREE.Color() }, uFogColor: { value: new THREE.Color() }, uFogNF: { value: new THREE.Vector2(50, 600) }, uSea: { value: new THREE.Color(1, 1, 1) }, uSkyTint: { value: new THREE.Color() }, uCave: { value: 0 }, uWet: { value: 0 },
    uLight: { value: 0 }, uAwake: { value: 1 }, uNight: { value: 0 }, uZenith: { value: new THREE.Color() }, uFlash: { value: 0 }, uCalm: { value: 0 }, uStorm: { value: 0 }, uSeaLit: { value: new THREE.Color() }, uSeaShade: { value: new THREE.Color() }, uWallLit: { value: null }, uWallShade: { value: null },
  };
  const atmos = createSky(G, U, group); U.uWallLit.value = atmos.cur.cl; U.uWallShade.value = atmos.cur.cs; const clouds = createClouds(G, U), winds = createWinds(G, U, place), far = createFarLamps(G, U), grass = createGrass(G, U, field), rush = createRush(G, U), terrain = createTerrain(G, U, field); group.add(terrain, grass.group, clouds.group, winds.group, far.mesh, rush.group);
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

  if (kit.hoops) place.courses.hkite.line = kit.hoops; if (kit.race) place.courses.isk.line = kit.race;      // Isk's rings, as the builders made them
  U.uPaint.value = paintMap({ ...field, cobble: field.path }, phys, kit.marks || []); kit.halos ||= []; kit.smoke ||= []; kit.lamps ||= []; const fx = createEffects(G, U, kit, []); group.add(fx.group); fx.group.getObjectByName('gulls').visible = false;      // no birds in here: nothing finds its way in


  /** What is too small to see from here is not drawn, part by part (Sieve in js/world/util.js; how small, by layer, is FINE in kit.js). REACH: how far each layer is drawn, inked and casts shadows, in metres. */
  const REACH = { low: { main: [1e4, 22, 0], mid: [60, 14, 0], detail: [20, 7, 0] }, med: { main: [1e4, 40, 12], mid: [90, 20, 6], detail: [24, 9, 0] }, high: { main: [1e4, 110, 60], mid: [170, 70, 45], detail: [64, 34, 24] } }, FINE = K?.FINE || {}, far_ = { part: 0.0035, line: 1, inked: 0, cast: 9, round: 0 };
  const chunks = baked?.chunks || [], sieved = [...chunks, ...(kit.sieved || [])].filter((c) => c.sieve), last = new THREE.Vector3(1e9, 0, 0), way = new THREE.Vector3(), way0 = new THREE.Vector3(), sun = { x: 1, z: 0, long: 0 }; let turn = 0;
  const apart = (c, p) => { const b = (c.box ||= new THREE.Box3().setFromBufferAttribute(c.mesh.geometry.attributes.position)); return Math.hypot(Math.max(b.min.x - p.x, 0, p.x - b.max.x), Math.max(b.min.y - p.y, 0, p.y - b.max.y), Math.max(b.min.z - p.z, 0, p.z - b.max.z)); };
  /** Look again at whichever chunks were last looked at from too far away or from another side: three a frame, all of them if the lens has jumped. */
  function sift(camera, me) {
    const reach = REACH[level] || REACH.med, fine = FINE[level] || FINE.med || {}; for (const c of chunks) { const d = apart(c, camera.position), [solidTo, inkTo, castTo] = reach[c.layer] || reach.main; c.mesh.visible = d < solidTo; if (c.hull) c.hull.visible = d < inkTo; c.mesh.castShadow = apart(c, me) < castTo * 0.6; } if (!sieved.length) return;
    const eye = camera.position; camera.getWorldDirection(way); let left = last.distanceToSquared(eye) > 100 || way0.dot(way) < 0.8 ? 99 : 3; last.copy(eye); way0.copy(way); const n = sieved.length, S0 = U.uSunDir.value, flat = Math.hypot(S0.x, S0.z) || 1; sun.x = S0.x / flat; sun.z = S0.z / flat; sun.long = Math.min(48, (7 * flat) / Math.max(0.06, Math.abs(S0.y)));
    for (let i = 0; i < n && left; i++) { const c = sieved[(turn + i) % n]; if (!c.mesh.visible && !c.mesh.castShadow) continue; const cast = c.mesh.castShadow, k = level + cast; if (!c.sieve.stale(eye, way, k, apart(c, eye))) continue; const f = c.layer === 'far' ? far_ : fine[c.layer] || fine.main; c.sieve.sift(camera, me, sun, k, cast ? f : { ...f, round: 0 }); if (!--left) turn = (turn + i + 1) % n; }
    for (const c of sieved) { if (!c.sieve.seen && !(c.mesh.castShadow && c.sieve.shade[1])) c.mesh.visible = false; if (c.hull && !c.sieve.inked) c.hull.visible = false; }
  }

  let level = G.quality || 'med', beacon = false; const want = { calm: 0, storm: 0 }, now = { calm: 0, storm: 0 };
  const world = {
    group, layout, field, solids: phys.solids, bounds: place.bounds, points, zones: place.zones, updrafts: place.updrafts, tallGrass: place.tallGrass, props, firm: place.firm, winds: place.winds, cloud: CLOUD, walls: place.walls, offEdge: place.offEdge, singers, courses: place.courses, rings: points.rings, lamps: layout.LAMPS,
    heightAt: place.heightAt, resolve: place.resolve, raycastCamera: place.raycastCamera, battleSpot: place.battleSpot, surfaceAt: place.surfaceAt, slick: place.slick, zoneAt: place.zoneAt, gates: solids.gates, inCave: false, get beaconLit() { return beacon; }, /** 0 at noon, 1 at night. */ get dark() { return atmos.dark; }, get quality() { return level; },
    setTime(h) { atmos.setTime(h); }, setWeather(id, instant) { atmos.setWeather(id || 'clear', instant); }, setQuality(q) { level = q; atmos.setQuality(q); clouds.setQuality(q); winds.setQuality(q); grass.setQuality(q); fx.setQuality(q); },
    setGate(id, open, at) { solids.gates[id]?.set(!!open); kit.gates[id]?.set?.(!!open, at); if (id === 'bridge') clouds.setVeil(!open, at); },
    /** The storm looks at you (0..1), out of the north west. */ setFace(k, at) { atmos.setFace(k, at); },
    setCalm(k, at) { want.calm = clamp(+k); if (at) now.calm = want.calm; }, get calm() { return now.calm; }, setStorm(k, at) { want.storm = clamp(+k); place.state.storm = want.storm; if (at) now.storm = want.storm; }, get storm() { return now.storm; },
    anneAway: () => kit.anneAway?.() || null, setBeacon(on) { beacon = !!on; kit.setBeacon?.(beacon); }, setLampColour(hex) { kit.setLampColour?.(hex ?? null); }, /** The eight lamps of the coast on the horizon: how many burn. */ setFarLamps(n, at) { far.set(n, at); }, /** The pieces of your page, 0..2: is it still there? */ setPage(i, on) { kit.setPage?.(i, !!on); }, /** The dead lamps on the Bridge of Names come on. */ bridgeLamps(on, at) { kit.bridgeLamps?.(!!on, at); }, setAnne(where, at) { place.setAnne(where); kit.setAnne?.(where, at); },
    update(dt, camera, p) { U.uTime.value += dt; if (p) { player.copy(p); U.uPlayer.value.copy(p); } for (const k in want) now[k] += (want[k] - now[k]) * (1 - Math.exp(-0.8 * dt)); U.uCalm.value = now.calm; U.uStorm.value = now.storm; const inside = Math.hypot(camera.position.x - layout.LAMP.x, camera.position.z - layout.LAMP.z) < layout.LAMP.r && camera.position.y > 50 && camera.position.y < 63; atmos.setIndoor(inside ? 0.6 : 0); atmos.update(dt, camera, player); clouds.update(dt); far.update(dt); rush.update(dt); winds.update(dt); grass.group.visible = !inside; if (!inside) grass.update(camera, player); fx.update(dt, camera, player, atmos, inside); for (const t of kit.tickers) t(dt, U.uTime.value, atmos.dark, player, camera); for (const s of kit.shy || []) s.update(camera.position); sift(camera, player); if (baked) for (const c of baked.flags) c.mesh.castShadow = false; },
    dispose() { group.traverse((o) => { o.geometry?.dispose(); if (o.material && !o.userData.isOutline) for (const m of [o.material].flat()) m.dispose(); }); for (const k of ['uNoise', 'uField', 'uPaint']) U[k].value?.dispose?.(); group.removeFromParent(); clouds.dispose(); winds.dispose(); G.scene.fog = null; }, winds_: winds,
  };
  world.setQuality(level); atmos.setTime(17); atmos.setWeather('clear', true); for (const id in solids.gates) world.setGate(id, false, true); return world;
}
