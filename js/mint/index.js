// The Mint: puts the pictures on the land. js/mint/place.js holds what is true of it (heights, collision, points, zones, gates, yellow ways), kit.js what it is built of, sky.js air and sea, certainly.js, works.js, garden.js, office.js, under.js the places, movers.js whatever moves, line.js the ring train; town.js (town8) everything that hangs underneath.
// Same interface as js/world/index.js, plus CONTRACT8.md section F:
//   strips js/core/boots.js          line js/core/ride.js          courses { mroofs, mdrain }          halls js/core/halls.js draws those it does not find here          within(pos?) 'halfwayRoom' | 'office' | 'garden' | 'pages' | 'halls' | 'lift' | null          washed: where swimmers are fished out
//   setPenny('up' | 'falling' | 'gone')          setLine(0..1) how hurried the train is          setHead(on) the train with her own face          lift { k, y, set(k) }, setLift(k)          setWindow(i, open) 0..4 the sills, 'cat' the big one in the Winter Garden          setCollar(i, on)          setLamp(i, on)          setQueue(k) the ropes round the fountain
//   setGate(id, open, now)   plughole halfway counting pages office wintergarden line doors          gateOpen(id)          show(id, value, at)
//   Nothing of this is remembered here: the story sets it again when a journey goes on
import * as THREE from 'three';
import { createPlace } from './place.js';
import { createKit, buildWays, C } from './kit.js';
import { createSky } from './sky.js';
import { createLine } from './line.js';
import { createMovers } from './movers.js';
import { buildLand } from './certainly.js';
import { hallStrips } from '../core/halls.js';
import { HALLS, LINE, STRIPS, DECK, LAMPS } from './layout.js';
export { ZONES } from './layout.js';

const TOWN = await import('./town.js').catch((e) => { if (!/town\.js|fetch|find/i.test(String(e))) console.error(e); return null; });      // town8's part
export function createWorld(G) {
  const group = new THREE.Group(), place = createPlace(), { phys, solids, points, player } = place; group.name = 'world'; const sky = createSky(G, group), kit = createKit(G, group); kit.solids = solids; kit.phys = phys; kit.place = place; kit.sky = sky;
  const HERE = new Set([...(TOWN?.HERE || []), 'unseen']); buildLand(kit, HERE); TOWN?.buildTown?.(kit);
  // what nobody has drawn yet, as plain boxes
  for (const c of phys.solids) if (c.part && !HERE.has(c.part)) { const h = Math.max(c.y1, c.y1b) - c.y0, g = c.box ? new THREE.BoxGeometry(c.hx * 2, h, c.hz * 2) : new THREE.CylinderGeometry(c.r, c.r, h, 18), p = g.attributes.position; if (c.box && c.y1b !== c.y1) for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) p.setY(i, (p.getZ(i) > 0 ? c.y1b : c.y1) - c.y0 - h / 2); const col = C(c.tag === 'town' ? 0xc9a27a : 0x9cc9b8).offsetHSL(((c.part || '').length * 0.13) % 1 * 0.4, 0, ((c.x * 7 + c.z * 13) % 10) / 90); kit.put(g, col, kit.M(c.x, c.y0 + h / 2, c.z, 0, c.box ? Math.atan2(c.s, c.c) : 0), 'plain'); }
  for (const k in kit.points) points[k] ??= kit.points[k]; const built = TOWN?.createProps?.(kit, points) || null, ways = buildWays(kit, STRIPS); const movers = createMovers(G, kit, sky, ways), train = createLine(G, kit, LINE); kit.bake();
  const none = () => {}, props = { setShard: none, setChest: none, setStone: none, setCollectiblesVisible: none, ...built }, line = { ...LINE, draw: (M, o) => train.draw(M, o) }; let level = G.quality || 'med', haste = 0;
  const lampAt = [...LAMPS.map(([x, z]) => [x, DECK + 3.4, z]), ...(kit.lampSpots || [])];
  const world = {
    group, layout: place.layout, region: 'mint', field: place.field, phys, solids: phys.solids, bounds: place.bounds, points, zones: place.zones, updrafts: [], tallGrass: [], singers: [], props, firm: place.firm, washed: place.washed, courses: place.courses, /** js/core/halls.js adds its own. */ strips: [...STRIPS], line, halls: kit.halls || [], gates: solids.gates, pennies: movers.pennies, inCave: false, beaconLit: false, kit,
    heightAt: place.heightAt, resolve: place.resolve, raycastCamera: place.raycastCamera, hides: place.hides, battleSpot: (x, z, wild) => { if (G.player) player.copy(G.player.pos); /* on which storey, this very moment */ return place.battleSpot(x, z, wild); }, surfaceAt: place.surfaceAt, within: place.within, zoneAt: place.zoneAt, get dark() { return sky.dark; }, get quality() { return level; },
    setTime(h) { sky.setTime(h); kit.dark(sky.dark); }, setWeather(id, now) { sky.setWeather(id || 'clear', now); }, setQuality(q) { level = q; sky.setQuality(q); },
    setGate(id, open, now) { solids.gates[id]?.set(open); kit.shows['gate:' + id]?.(!!open, now); }, gateOpen: (id) => !!solids.gates[id]?.open,
    setPenny: movers.setPenny, get penny() { return movers.penny; }, setLine(k) { haste = +k || 0; train.setHaste(haste); }, setHead: train.setHead, get head() { return train.head; }, lift: movers.lift, setLift: movers.lift.set,
    setWindow(i, open, now) { if (i === 'cat') solids.gates.cat.set(open); kit.shows['window:' + i]?.(!!open, now); props.setWindow?.(i, open); }, setCollar(i, on) { (props.setCollar || props.setStone)?.(i, on); }, setLamp(i, on) { props.setLamp?.(i, on); kit.shows['lamp:' + i]?.(on); }, setQueue(k) { kit.shows.queue?.(+k || 0); }, setThimble(i, there) { props.setThimble?.(i, there); }, setBeacon: none, setLampColour: none, show(id, value, at) { (kit.shows[id] || TOWN?.show)?.(value, at); },
    update(dt, camera, p) {
      if (p) player.copy(p); const e = camera.position, room = place.within(e); sky.setIndoor(e.y < -46 ? 0.8 : room === 'office' || room === 'halfwayRoom' ? 0.5 : 0); sky.update(dt, camera, player); const t = sky.U.uTime.value, dark = sky.dark, seen = kit.sift(e, level); kit.dark(Math.max(dark, e.y < -46 ? 0.6 : 0)); sky.dome.visible = sky.sea.visible = !seen.apart; train.group.visible = !seen.apart;
      for (const f of kit.ticks) f(dt, t, dark, player, camera); movers.update(dt, t, seen, camera, train, haste);
      // one lamp really shines: the nearest
      if (sky.atmos.lamp.visible) { let b = null, m = 400; for (const l of lampAt) { const d = (l[0] - player.x) ** 2 + (l[1] - player.y) ** 2 * 3 + (l[2] - player.z) ** 2; if (d < m) { m = d; b = l; } } const L = sky.atmos.lamp; if (b) L.position.set(...b); L.intensity = b ? 7 * Math.max(dark, seen.apart ? 1 : 0) * (1 - m / 400) : 0; }
    },
    dispose() { group.traverse((o) => { if (o.name !== 'millipaid') o.geometry?.dispose(); if (o.material && !o.userData.isOutline) for (const m of [o.material].flat()) { m.map?.dispose(); m.emissiveMap?.dispose(); m.dispose(); } }); for (const f of kit.leaves) f(); movers.dispose(); train.dispose(); sky.dispose(); group.removeFromParent(); },
  };
  world.setQuality(level); world.setTime(10); world.setWeather('clear', true); for (const id in solids.gates) world.setGate(id, false, true); world.setLift(0); G.scene.background = null; return world;
}
