// The Rime: puts the pictures on the land. js/rime/place.js holds what is true of it (heights, collision, ice, points, zones, gates), the builders' files what stands on it, and sky, terrain, water, hill, snow and effects the rest.
// Same interface as js/world/index.js, plus what CONTRACT5.md section G adds:
//   ice(x, z)   'blue' | 'white' | 'grey' | null          slick(x, z)   how well a sledge runs, 0..1          courses { rrink, rrun, rflight }   js/core/race.js          slides   js/core/slides.js          singers   js/core/singers.js
//   setGate(id, open, now)   'icewall' 'backdoor' 'hall2' 'hall3' 'lift' 'wayout' 'kitchen'
//   setHill('asleep' | 'up', now)   Old Nod in bed, or a great warm hollow where it lay          setSlide(k)   0..1, how near the snow is that comes down behind the sledge (0: none), or { t, k }: t 0..1 where along the run its front is
//   setWindows(k, now)   0..1, one window after another, both towns (js/rime/kit.js)          setMoon(k, now)   0..1 how much of the moon is black          setFirs(n)   how many of the five beacon trees burn (kit.setFirs)          setLift(k)   0 below .. 1 at the ears
//   show(id, value, now)   things of the story: hatch, sleigh, jars, snowman, frost on the pane (js/rime/town.js)
//   within(pos?)   'store' | 'kitchen' | null: what roof is over you
import * as THREE from 'three';
import * as layout from './layout.js';
import { noiseTexture, clamp } from '../world/util.js';
import { paintMap } from '../world/terrain.js';
import { createEffects } from '../world/effects.js';
import { createPlace } from './place.js';
import { createKit, FINE } from './kit.js';
import { createSky } from './sky.js';
import { createTerrain, fieldTexture } from './terrain.js';
import { createWater } from './water.js';
import { createHill, furnish } from './hill.js';
import { createSnow, createFerns } from './snow.js';

const B = await import('./build.js');      // the builders' part, which loads its own

export function createWorld(G) {
  const group = new THREE.Group(); group.name = 'world'; const place = createPlace(), { field, phys, solids, points, player, singers } = place, nT = noiseTexture(); let fT = fieldTexture(field);
  const U = {
    uNoise: { value: nT }, uField: { value: fT }, uRect: { value: new THREE.Vector4(field.x0 - field.cell / 2, field.z0 - field.cell / 2, 1 / (field.W * field.cell), 1 / (field.H * field.cell)) }, uPaint: { value: null }, uPaintRect: { value: new THREE.Vector4(field.x0, field.z0, 1 / (field.nx * field.cell), 1 / (field.nz * field.cell)) },
    uTime: { value: 0 }, uDay: { value: 1 }, uGust: { value: 0.4 }, uPlayer: { value: new THREE.Vector3(0, -99, 0) }, uSunDir: { value: new THREE.Vector3(0, 1, 0) }, uSunCol: { value: new THREE.Color() }, uFogColor: { value: new THREE.Color() }, uFogNF: { value: new THREE.Vector2(50, 600) }, uSea: { value: new THREE.Color(1, 1, 1) }, uSkyTint: { value: new THREE.Color() }, uCave: { value: 0 }, uWet: { value: 0 },
    uLight: { value: 0 }, uAwake: { value: 1 }, uNight: { value: 0 }, uZenith: { value: new THREE.Color() }, uFlash: { value: 0 }, uMoonK: { value: 0.12 }, uHillUp: { value: 0 }, uWindows: { value: 0 }, uGlow: { value: null }, uGlowRect: { value: new THREE.Vector4(0, 0, 1, 1) },
  };
  const atmos = createSky(G, U, group), terrain = createTerrain(G, U, field), water = createWater(G, U), hill = createHill(G, U), snow = createSnow(G, U, place), ferns = createFerns(G, U, field); group.add(terrain.group, water.group, hill.group, snow.group, ferns.group);
  /** For js/world/effects.js: the same sky, but what comes down here is never rain. */
  const dry = Object.create(atmos, { w: { value: { squall: 0, get fog() { return atmos.w.fog; }, get glassfall() { return atmos.w.glassfall; } } } });
  const { kit, bake } = createKit(G, U, phys, field, group, layout); Object.assign(kit, { solids, place }); furnish(kit); B.buildAll(kit); for (const k in kit.spots) points[k] ??= kit.spots[k]; const props = B.createProps(kit, points); B.dress?.(kit); const baked = bake();

  for (const s of singers) { const q = kit.singers?.find?.((k) => k.id === s.id); s.stones.forEach((t, i) => { const m = q?.stones?.[i]; if (m) { t.model = m.model; t.shine = m.shine; } }); }
  if (kit.figure) place.courses.rrink.line = kit.figure; if (kit.race) place.courses.rrun.line = kit.race;          // the lamps on the rink and the flags on the hill, as the builders made them
  U.uPaint.value = paintMap({ ...field, cobble: field.path }, phys, kit.marks || []); kit.halos ||= []; kit.smoke ||= []; kit.lamps ||= []; const fx = createEffects(G, U, kit, []); group.add(fx.group); fx.group.getObjectByName('gulls').visible = false;

  /** What is too small to see from here is not drawn, part by part (Sieve in js/world/util.js; how small, by layer, is FINE in kit.js). REACH: how far each layer is drawn, inked and casts shadows, in metres. */
  const REACH = { low: { main: [1e4, 22, 0], mid: [60, 14, 0], detail: [20, 7, 0] }, med: { main: [1e4, 40, 12], mid: [90, 20, 6], detail: [24, 9, 0] }, high: { main: [1e4, 110, 60], mid: [170, 70, 45], detail: [64, 34, 24] } }, far_ = { part: 0.0035, line: 1, inked: 0, cast: 9, round: 0 };
  const chunks = baked?.chunks || [], sieved = [...chunks, ...(kit.sieved || [])].filter((c) => c.sieve), last = new THREE.Vector3(1e9, 0, 0), way = new THREE.Vector3(), way0 = new THREE.Vector3(), sun = { x: 1, z: 0, long: 0 }; let turn = 0;
  const apart = (c, p) => { const b = (c.box ||= new THREE.Box3().setFromBufferAttribute(c.mesh.geometry.attributes.position)); return Math.hypot(Math.max(b.min.x - p.x, 0, p.x - b.max.x), Math.max(b.min.y - p.y, 0, p.y - b.max.y), Math.max(b.min.z - p.z, 0, p.z - b.max.z)); };
  /** Tansy's kitchen has one window and one door, both to the square: is either of them in the picture? If not, there is no world outside. */
  const K = layout.KITCHEN, panes = [[K.window.z, K.window.w, K.window.sill, K.window.top, null], [K.door[0], K.door[1], 0, K.door[2], 'kitchen']].map(([z, w, a, b, gate]) => ({ gate, box: new THREE.Box3(new THREE.Vector3(K.x1 - 0.5, K.y + a, z - w / 2), new THREE.Vector3(K.x1, K.y + b, z + w / 2)) })), F = new THREE.Frustum(), VP = new THREE.Matrix4();
  const peeks = (cam) => { cam.updateMatrixWorld(); F.setFromProjectionMatrix(VP.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); return panes.some((q) => (!q.gate || solids.gates[q.gate].open) && F.intersectsBox(q.box)); };
  /** From in there: what is in the room, and what shows in the window or the open door. The lens may move half a metre before this is asked again. */
  const inView = (e) => { const ex = e.x, ey = e.y, ez = e.z, open = panes.filter((q) => !q.gate || solids.gates[q.gate].open).map((q) => q.box); return (x, y, z, r) => { if (x - r < K.x1 + 0.3 && x + r > K.x0 - 0.5 && z + r > K.z0 - 0.5 && z - r < K.z1 + 0.5 && y - r < K.y + K.h + 0.8) return true; const t = (K.x1 - 0.2 - ex) / (Math.max(x, K.x1 + 0.5) - ex), m = Math.max(0, t) * r + 0.7, Z = ez + (z - ez) * t, Y = ey + (y - ey) * t; for (const { min, max } of open) if (Z > min.z - m && Z < max.z + m && Y > min.y - m && Y < max.y + m) return true; return false; }; };
  /** Look again at whichever chunks were last looked at from too far away or from another side: three a frame, all of them if the lens has jumped. */
  function sift(camera, me) {
    const reach = REACH[level] || REACH.med, fine = FINE[level] || FINE.med || {}, e = camera.position, high = level === 'high'; /* under a roof one only sees what is before the door; down in the hollow round the stove, of all that lies beyond the wall only masts and hills look over the rim */ const den = place.within(e), seen = den === 'kitchen' ? (peeks(camera) ? 46 : 2) : den && !high ? 70 : 1e4, sunk = !high && e.y < 7.6 && Math.hypot(e.x - layout.SQUARE.x, e.z - layout.SQUARE.z) < 14; for (const c of chunks) { const d = apart(c, e), [solidTo, inkTo, castTo] = reach[c.layer] || reach.main; c.mesh.visible = d < Math.min(solidTo, seen); if (c.hull) c.hull.visible = d < inkTo; c.mesh.castShadow = apart(c, me) < castTo * 0.6; } if (!sieved.length) return;
    const eye = camera.position; camera.getWorldDirection(way); let left = last.distanceToSquared(eye) > 100 || way0.dot(way) < 0.8 ? 99 : 3; last.copy(eye); way0.copy(way); const n = sieved.length, only = den === 'kitchen' ? inView(e) : null, here = only ? [e.x, e.y, e.z].map((v) => Math.round(v * 2)).join() + solids.gates.kitchen.open : '', haze = high ? 0 : 0.005 * atmos.dark, S0 = U.uSunDir.value, flat = Math.hypot(S0.x, S0.z) || 1; sun.x = S0.x / flat; sun.z = S0.z / flat; sun.long = Math.min(48, (7 * flat) / Math.max(0.06, Math.abs(S0.y)));
    for (let i = 0; i < n && left; i++) { const c = sieved[(turn + i) % n]; if (!c.mesh.visible && !c.mesh.castShadow) continue; const cast = c.mesh.castShadow, low = sunk && c.box?.min.x > -37 && c.layer !== 'far', k = level + cast + low + here; if (!c.sieve.stale(eye, way, k, apart(c, eye))) continue; let f = c.layer === 'far' ? far_ : fine[c.layer] || fine.main; if (low) f = { ...f, part: f.part * 2.6 }; if (only || haze) f = { ...f, only, haze: (f.haze ?? 0.0033) + haze }; c.sieve.sift(camera, me, sun, k, cast ? f : { ...f, round: 0 }); if (!--left) turn = (turn + i + 1) % n; }
    for (const c of sieved) { if (!c.sieve.seen && !(c.mesh.castShadow && c.sieve.shade[1])) c.mesh.visible = false; if (c.hull && !c.sieve.inked) c.hull.visible = false; }
  }

  let chill = 0, level = G.quality || 'med'; const want = { moon: 0.12, lift: 0 }, now = { ...want };
  const world = {
    group, layout, field, solids: phys.solids, bounds: place.bounds, points, zones: place.zones, updrafts: [], tallGrass: place.tallGrass, props, firm: place.firm, singers, courses: place.courses, rings: points.rings, slides: place.slides, lift: solids.lift, sieves: new Map(sieved.map((c) => [c.mesh, c.sieve])),
    /** a and b are not in the same room: story/teller.js. */ apart: (a, b) => !!a && !!b && place.within(a) !== place.within(b),
    heightAt: place.heightAt, resolve: place.resolve, raycastCamera: place.raycastCamera, hides: place.hides, battleSpot: place.battleSpot, surfaceAt: place.surfaceAt, slick: place.slick, ice: place.ice, within: place.within, zoneAt: place.zoneAt, gates: solids.gates, inCave: false, beaconLit: false, /** 0 at noon, 1 at night. */ get dark() { return atmos.dark; }, get quality() { return level; },
    setTime(h) { atmos.setTime(h); }, setWeather(id, instant) { atmos.setWeather(id || 'clear', instant); }, setQuality(q) { level = q; atmos.setQuality(q); fx.setQuality(q); snow.setQuality(q); hill.setQuality(q); ferns.setQuality(q); },
    /** Things the story may move itself: snowman, hand, jars (js/rime/town.js). */ get things() { return kit.things || {}; },
    setGate(id, open, at) { solids.gates[id]?.set(!!open); kit.gates[id]?.set?.(!!open, at); },
    setHill(how, at) { const up = how === 'up' || how === true; if (up === place.state.up) return; place.setHill(up); U.uHillUp.value = up ? 1 : 0; terrain.rebuild(); hill.setHill(up); fT.dispose(); U.uField.value = fT = fieldTexture(field); kit.setHill?.(up, at); }, get hill() { return place.state.up ? 'up' : 'asleep'; },
    /** How near the snow is behind the sledge, 0..1; 0 or null: none. */ setSlide(k) { snow.setSlide(k ?? 0); }, /** Metres along the sledge run at (x, z). */ alongRun: snow.along, setMoon(k, at) { want.moon = clamp(+k); if (at) now.moon = want.moon; }, get moon() { return now.moon; }, setWindows(k, at) { kit.setWindows(k, at); }, /** Everybody has put the light out: a window is dark until its turn comes. */ setFear(on) { kit.U.uFear.value = on ? 1 : 0; }, /** How cold it has got in Tansy's kitchen, 0..1. */ setChill(k) { chill = clamp(+k); }, get windows() { return U.uWindows.value; }, /** How far setWindows has to go for the window nearest to there to stand open. */ windowTurn(x, z) { let k = 0.06, m = 1e9; for (const w of kit.windows.list) { const d = Math.hypot(w.p.x - x, w.p.z - z); if (d < m) { m = d; k = w.turn; } } return k + 0.03; }, windowList: () => kit.windows.list, setFirs(n, at) { kit.setFirs?.(n, at); }, /** Things of the story, there or not: the list is in the head of js/rime/town.js. */ show(id, value, at) { kit.show?.(id, value, at); }, setLift(k, at) { want.lift = clamp(+k); if (at) { now.lift = want.lift; place.setLift(now.lift); kit.setLift?.(now.lift); } }, get lifted() { return now.lift; }, sledge: true,
    setBeacon() {}, setLampColour() {},
    update(dt, camera, p) {
      U.uTime.value += dt; if (p) { player.copy(p); U.uPlayer.value.copy(p); } now.moon += (want.moon - now.moon) * (1 - Math.exp(-0.8 * dt)); U.uMoonK.value = now.moon; if (now.lift !== want.lift) { const d = want.lift - now.lift; now.lift = Math.abs(d) <= dt / 7 ? want.lift : now.lift + Math.sign(d) * dt / 7; place.setLift(now.lift); kit.setLift?.(now.lift); }
      const roof = place.within(); atmos.setIndoor(roof ? 0.7 : 0, roof === 'store' ? 1 : chill); snow.update(dt, camera, player, atmos, !!roof); atmos.update(dt, camera, player); hill.update(camera, atmos); ferns.group.visible = roof !== 'store'; if (roof !== 'store') ferns.update(camera, player); fx.update(dt, camera, player, dry, !!roof); for (const t of kit.tickers) t(dt, U.uTime.value, atmos.dark, player, camera); for (const s of kit.shy || []) s.update(camera.position); sift(camera, player); terrain.look(camera.position, place.within(camera.position) === 'kitchen' ? 46 : 1e4); { const shut = roof === 'store' ? !!kit.store?.shut : place.within(camera.position) === 'kitchen' && !peeks(camera); for (const g of [terrain.group, water.group, hill.group]) g.visible = !shut; } if (baked) for (const c of baked.flags || []) { c.mesh.castShadow = false; c.mesh.visible = level === 'high' || c.mesh.geometry.attributes.position.count < 6000 || apart(c, camera.position) < 85; /* all Muffle's washing: from over there it is a dot each */ }
    },
    dispose() { for (const off of kit.leave || []) off?.(); group.traverse((o) => { o.geometry?.dispose(); for (const g of o.userData.grounds || []) g.dispose(); if (o.material && !o.userData.isOutline) for (const m of [o.material].flat()) { m.map?.dispose(); m.dispose(); } }); for (const k of ['uNoise', 'uField', 'uPaint', 'uIce', 'uGlow']) U[k].value?.dispose?.(); group.removeFromParent(); G.scene.fog = null; },
  };
  world.setQuality(level); atmos.setTime(17); atmos.setWeather('clear', true); for (const id in solids.gates) world.setGate(id, id === 'kitchen', true); return world;
}
