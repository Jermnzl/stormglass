// Tapersea: puts the pictures on the land. js/tapersea/place.js holds what is true of it (heights, collision, points, zones, water), the builders' files what stands on it, sky, terrain, water, reeds and effects the rest.
// Same interface as js/world/index.js, plus what CONTRACT3.md section G adds: layout, wires, wheels, courses { whook, jory }, waterAt(x, z), setWater(k), setShadows(bool), setLampColour(hex | null), setGreyBoat(bool). Gates: officeDoor (never opens), skylight, reedgate, drain, causeway.
import * as THREE from 'three';
import * as layout from './layout.js';
import { noiseTexture, clamp } from '../world/util.js';
import { paintMap } from '../world/terrain.js';
import { createEffects } from './effects.js';
import { createReeds, createBelts, buildFen } from './fen.js';
import { createPlace } from './place.js';
import { createSky } from './sky.js';
import { createTerrain, fieldTexture } from './terrain.js';
import { createWater } from './water.js';
import { createKit, FINE as SMALL } from './kit.js';
import { buildAll, createProps, dress } from './build.js';

const { RINGS, RACE, UPDRAFTS, PLACES } = layout;

export function createWorld(G) {
  const group = new THREE.Group(); group.name = 'world';
  const place = createPlace(), { field, phys, solids, points, player } = place, nT = noiseTexture(), fT = fieldTexture(field);
  const U = {
    uNoise: { value: nT }, uField: { value: fT }, uRect: { value: new THREE.Vector4(field.x0 - field.cell / 2, field.z0 - field.cell / 2, 1 / (field.W * field.cell), 1 / (field.H * field.cell)) },
    uTime: { value: 0 }, uDay: { value: 1 }, uGust: { value: 1 }, uPlayer: { value: new THREE.Vector3(0, -99, 0) }, uSunDir: { value: new THREE.Vector3(0, 1, 0) }, uSunCol: { value: new THREE.Color() }, uFogColor: { value: new THREE.Color() }, uFogNF: { value: new THREE.Vector2(50, 600) }, uSea: { value: new THREE.Color(1, 1, 1) }, uSkyTint: { value: new THREE.Color() }, uCave: { value: 0 }, uPaint: { value: null }, uWet: { value: 0 },
    uLight: { value: 0 }, uAwake: { value: 1 }, uFen: { value: layout.WATER.low }, uRain: { value: 0.34 }, uNight: { value: 0 }, uZenith: { value: new THREE.Color() }, uPaintRect: { value: new THREE.Vector4(field.x0, field.z0, 1 / (field.nx * field.cell), 1 / (field.nz * field.cell)) },
    // the Tapersea's own: how brightly the lamps burn, whether the city is still up, how high the fen stands, how hard it rains, how late it is, the top of the sky, where the painted shade lies
  };
  const atmos = createSky(G, U, group), terrain = createTerrain(G, U, field), reeds = createReeds(G, U, field), belts = createBelts(U, field); group.add(terrain, reeds.group, belts);
  const { kit, bake, windows } = createKit(G, U, phys, field, group, layout); kit.decks = solids.decks; kit.guards = solids.guards; buildAll(kit); const hair = buildFen(kit, U); group.add(hair);
  for (const k in kit.spots) if (k !== 'tea' || !points.tea) points[k] = kit.spots[k];      // where things were really built, not where the first plan had them; the tea table is the story's own and stands where it is staged
  const props = createProps(kit, points); dress(kit); const { chunks, flags } = bake(), fx = createEffects(G, U, kit, UPDRAFTS, kit.y), water = createWater(G, U, phys.solids, phys.terrain); group.add(fx.group, water.group); U.uPaint.value = paintMap(field, phys, kit.marks);
  water.shine([...kit.halos.filter((h) => h.s > 0.8).map((h) => ({ p: h.p, c: h.c, s: Math.min(1.2, h.s * 0.3) })), ...(kit.lanterns?.list || []).map((l) => ({ p: l.p, c: l.c ?? 0xffa040, s: 0.5 })), ...(kit.windows?.list || []).map((w) => ({ p: w.p, c: 0xffa850, s: 0.24 + w.w * 0.22 })), ...layout.MARSHLIGHTS.map(([x, z]) => ({ p: new THREE.Vector3(x, Math.max(phys.terrain(x, z), layout.WATER.low) + 1.1, z), c: 0x3a86ff, s: 0.7, fen: true }))]);
  // the wheels are the builders' models; where they stand and what they do is ours
  for (const w of place.wheels) { const m = kit.wheels.find((q) => q.id === w.id); if (m) { w.model = m.model; w.rim = m.rim; w.turn = (a) => m.turn?.(a); } }
  const afar = []; group.traverse((o) => { if (/^(eelboat|peatboat|raft|ground_far|ground_[01]\d)$/.test(o.name)) afar.push(o); });      // from down in the streets the wall hides the fen
  const line = (list, from) => list?.length ? list : from.map(([x, y, z, ry]) => ({ x, y, z, ry, r: 1.4, set() {} })), startOf = (name) => { const p = points[name]; return { x: p.x, y: p.y, z: p.z, ry: p.ry }; };
  const courses = { whook: { kind: 'wire', start: { ...startOf('loftTop'), x: -39.4, z: 46.6 }, line: line(kit.hoops, RINGS) }, jory: { kind: 'wire', start: { ...startOf('exchange'), x: 3, z: 8.6 }, line: line(kit.race, RACE.gates), par: RACE.secs } };

  /** On a PC a little less than the builders asked for: with everything drawn the landing alone cost 360 thousand triangles. */
  const FINE = { ...SMALL, high: { main: { part: 0.0042, line: 0.010, inked: 110, cast: 0.3, round: 32 }, mid: { part: 0.0055, line: 0.013, inked: 60, cast: 0.3, round: 28 }, detail: { part: 0.0075, line: 0.018, inked: 36, cast: 0.3, round: 18 } } };
  /** What is too small to see from here is not drawn, part by part (Sieve in js/world/util.js; how small, by layer, is FINE in kit.js). Here: how far each layer is drawn, inked and casts shadows, in metres. */
  const REACH = { low: { main: [1e4, 22, 0], mid: [40, 14, 0], detail: [16, 7, 0] }, med: { main: [1e4, 16, 12], mid: [40, 12, 4], detail: [13, 6, 0] }, high: { main: [1e4, 95, 60], mid: [130, 60, 45], detail: [56, 30, 24] } };
  let level = G.quality in REACH ? G.quality : 'med', reach = REACH[level], fine = FINE[level], turn = 0, lit = false, told = false;
  const last = new THREE.Vector3(1e9, 0, 0), way = new THREE.Vector3(), way0 = new THREE.Vector3(), cs = new THREE.Vector3(), sun = { x: 1, z: 0, long: 0 }, sieved = [...chunks, ...kit.sieved].filter((c) => c.sieve), far = { part: 0.0035, line: 1, inked: 0, cast: 9, round: 0 };
  const apart = (c, p) => { const b = (c.box ||= new THREE.Box3().setFromBufferAttribute(c.mesh.geometry.attributes.position)); return Math.hypot(Math.max(b.min.x - p.x, 0, p.x - b.max.x), Math.max(b.min.z - p.z, 0, p.z - b.max.z)); };
  /** Look again at whichever chunks were last looked at from too far away or from another side: three a frame, all of them if the lens has jumped. */
  function sift(camera, me) {
    const eye = camera.position; camera.getWorldDirection(way); let left = last.distanceToSquared(eye) > 100 || way0.dot(way) < 0.8 ? 99 : 3; last.copy(eye); way0.copy(way); const n = sieved.length, S0 = U.uSunDir.value, flat = Math.hypot(S0.x, S0.z) || 1; sun.x = S0.x / flat; sun.z = S0.z / flat; sun.long = Math.min(48, (7 * flat) / Math.max(0.06, Math.abs(S0.y)));
    for (let i = 0; i < n && left; i++) { const c = sieved[(turn + i) % n]; if (!c.mesh.visible && !c.mesh.castShadow) continue; const cast = c.mesh.castShadow, key = level + cast; if (!c.sieve.stale(eye, way, key, apart(c, eye))) continue; const f = c.layer === 'far' ? far : fine[c.layer] || fine.main; c.sieve.sift(camera, me, sun, key, cast ? f : { ...f, round: 0 }); if (!--left) turn = (turn + i + 1) % n; }
    for (const c of sieved) { if (!c.sieve.seen && !(c.mesh.castShadow && c.sieve.shade[1])) c.mesh.visible = false; if (c.hull && !c.sieve.inked) c.hull.visible = false; }
  }
  function setQuality(q) { if (!(q in REACH)) return; level = q; reach = REACH[q]; fine = FINE[q]; atmos.setQuality(q); water.setQuality(q); fx.setQuality(q); reeds.setQuality(q); }

  /** Everybody is up until the telling, and nobody that night. Once the story is over they live like other people: some windows of an evening, a few lamps at any hour. */
  function awake(now) { const h = atmos.hour; kit.setAwake?.(!told ? 1 : !G.state.flags?.wend ? 0 : h > 16.5 || h < 1.5 ? 0.35 : 0.12, now); }
  const world = {
    group, layout, field, solids: phys.solids, bounds: place.bounds, points, zones: place.zones, updrafts: place.updrafts, tallGrass: place.tallGrass, props, firm: place.firm,
    heightAt: place.heightAt, resolve: place.resolve, raycastCamera: place.raycastCamera, battleSpot: place.battleSpot, surfaceAt: place.surfaceAt, slick: place.slick, zoneAt: place.zoneAt, waterAt: place.levelAt, decks: solids.decks,
    wires: kit.wires?.length ? kit.wires : place.wires, wheels: place.wheels, courses, rings: points.rings, race: place.race, hoops: kit.hoops, frames: kit.frames, gates: solids.gates, inCave: false, get beaconLit() { return lit; }, /** 0 at noon, 1 at night. */ get dark() { return atmos.dark; },
    setTime(h) { atmos.setTime(h); }, setWeather(id, instant) { atmos.setWeather(id || 'clear', instant); }, setQuality, get quality() { return level; },
    setBeacon(on) { lit = !!on; kit.setBeacon?.(lit); }, setLampColour(hex) { kit.setLampColour?.(hex ?? null); },
    /** 'skylight' (into the Office), 'reedgate' (into the fen), 'drain' (its door, and the way over the wall), 'causeway' (to the Long Candle). 'officeDoor' never opens. */
    setGate(id, open, now) { solids.gates[id]?.set(!!open, now); kit.gates[id]?.set?.(!!open, now); },
    /** The water of the fen, 0 low .. 1 high. js/core/sluices.js calls this every frame while a wheel turns. */
    setWater(k) { place.setLevel(k); U.uFen.value = place.fen.y; water.setLevel(place.fen.y); kit.setWater?.(place.fen.k); }, get water() { return place.fen.k; },
    /** After the telling: the shadows are back, everybody sleeps, the windows go out, the rain has stopped and there are stars. */
    setShadows(on, now, secs) { told = !!on; awake(now); atmos.setTold?.(told, now, secs); fx.setTold?.(told); },
    /** A small grey boat, rowing out from the Long Candle towards the open sea. */
    setGreyBoat(on) { fx.setGreyBoat?.(on); },
    update(dt, camera, p) {
      U.uTime.value += dt; if (p) { player.copy(p); U.uPlayer.value.copy(p); } cs.copy(camera.position);
      const inside = kit.roomOf?.(cs, player), hold = inside && kit.inHold(player); atmos.setIndoor(hold ? 0.55 : 0); atmos.update(dt, camera, player); U.uZenith.value.copy(atmos.cur.top); for (const s of kit.shy) s.update(cs); water.update(dt);
      for (const c of chunks) { const d = apart(c, cs), [solidTo, inkTo, castTo] = reach[c.layer] || reach.main; c.mesh.visible = d < solidTo; if (c.hull) c.hull.visible = d < inkTo; c.mesh.castShadow = apart(c, player) < castTo * 0.6; }
      for (const c of flags) c.mesh.castShadow = false; windows(atmos.dark); awake(); for (const o of afar) o.visible = true; for (const t of kit.tickers) t(dt, U.uTime.value, atmos.dark, player, camera); fx.update(dt, camera, player, atmos, !!inside); const open = inside !== 'office', green = open && (cs.z < -6 || cs.y > 9 || (cs.z < 12 && Math.abs(cs.x - 4) < 9) || cs.x > 50); terrain.visible = water.group.visible = open; reeds.group.visible = green && cs.z < 30; if (reeds.group.visible) reeds.update(camera, player); belts.visible = hair.visible = green; for (const o of afar) if (!green) o.visible = false; sift(camera, player);
    },
    dispose() { group.traverse((o) => { o.geometry?.dispose(); if (o.material && !o.userData.isOutline) o.material.dispose(); }); for (const k of ['uNoise', 'uField', 'uPaint']) U[k].value?.dispose?.(); water.dispose(); group.removeFromParent(); G.scene.fog = null; },
  };
  setQuality(level); atmos.setTime(19); atmos.setWeather('clear', true); world.setBeacon(true); world.setWater(0); for (const id of ['skylight', 'reedgate', 'drain', 'causeway']) world.setGate(id, false, true);
  return world;
}
void clamp; void PLACES;
