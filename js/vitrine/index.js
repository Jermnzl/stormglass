// The Vitrine: assembles land, sky, sea, plants, buildings and collision behind the same interface as js/world/index.js, plus what CONTRACT2.md section G adds.
import * as THREE from 'three';
import * as layout from './layout.js';
import { noiseTexture, clamp, smooth } from '../world/util.js';
import { createPhysics } from '../world/physics.js';
import { fieldTexture } from '../world/terrain.js';
import { createSky } from './sky.js';
import { createTerrain, paintMap, skyTextures, webTexture } from './terrain.js';
import { createSea, createTide, createMirage } from './water.js';
import { createPlants } from './plants.js';
import { createEffects } from './effects.js';
import { createParasols } from './parasols.js';
import { createKit } from './kit.js';
import { buildWilds } from './wilds.js';
import { standIns } from './standins.js';
import { buildHarbour } from './harbour.js';
import { buildTown } from './town.js';
import { buildKiln } from './kiln.js';
import { buildTower } from './tower.js';
import { createProps } from './props.js';
import { dress } from './dressing.js';

const { BOUNDS, PLACES, STONES, SHARDS, CHESTS, NPCS, UPDRAFTS, ZONES, TALL, ARENA, MESA, LAMP, HOOPS, GATES } = layout, SEAGLASS = 0x6ff0cc;

export function createWorld(G) {
  const group = new THREE.Group(); group.name = 'world';
  const field = layout.buildField(), phys = createPhysics(field, layout), nT = noiseTexture(), fT = fieldTexture(field);
  const U = {
    uNoise: { value: nT }, uField: { value: fT }, uRect: { value: new THREE.Vector4(field.x0 - field.cell / 2, field.z0 - field.cell / 2, 1 / (field.W * field.cell), 1 / (field.H * field.cell)) },
    uTime: { value: 0 }, uDay: { value: 1 }, uGust: { value: 1 }, uPlayer: { value: new THREE.Vector3(0, -99, 0) }, uSunDir: { value: new THREE.Vector3(0, 1, 0) }, uSunCol: { value: new THREE.Color() },
    uFogColor: { value: new THREE.Color() }, uFogNF: { value: new THREE.Vector2(50, 600) }, uSea: { value: new THREE.Color(1, 1, 1) }, uSkyTint: { value: new THREE.Color() }, uCave: { value: 0 }, uPaint: { value: null }, uWet: { value: 0 },
    // the Vitrine's own: broken plates, where the paint lies, the land's skyline and which way the light comes from, how low the sun is, dust, heat, the glow in the glass, the tide, the coin of light under the lens
    uWeb: { value: webTexture() }, uPaintRect: { value: new THREE.Vector4(field.x0, field.z0, 1 / (field.nx * field.cell), 1 / (field.nz * field.cell)) }, uHz0: { value: null }, uHz1: { value: null }, uHw0: { value: new THREE.Vector4() }, uHw1: { value: new THREE.Vector4() }, uSunTan: { value: 1 }, uSunLit: { value: 1 },
    uLow: { value: 0 }, uDust: { value: 0 }, uHeat: { value: 0 }, uGlow: { value: 0 }, uGlass: { value: new THREE.Color(SEAGLASS) }, uZenith: { value: new THREE.Color() }, uTide: { value: 0 }, uFocus: { value: new THREE.Vector4(0, 0, 1.5, 0) },
  };
  const atmos = createSky(G, U, group), terrain = createTerrain(G, U, field), sea = createSea(U), tide = createTide(U), mirage = createMirage(U, (x, z) => phys.terrain(x, z)), plants = createPlants(G, U, field);
  group.add(terrain, sea, tide, mirage.group, plants.group);
  const { kit, bake, windows } = createKit(G, U, phys, field, group, layout);
  for (const build of [buildHarbour, buildTown, buildKiln, buildTower]) build(kit);
  standIns(kit); buildWilds(kit);

  // ---- named points ----
  const put = (x, z, ry = 0, y) => { const v = new THREE.Vector3(x, y ?? phys.terrain(x, z), z); v.ry = ry; return v; }, S = kit.spots;
  /** On whatever low thing lies there to be stood on: a jetty, a floor, a step. */
  const stand = (x, z, ry) => { const g = phys.terrain(x, z); return put(x, z, ry, Math.max(g, phys.deck(x, z, g + 0.9))); };
  const spot = (name, x, z, ry) => { const v = S[name] ? S[name].clone() : stand(x, z, ry); v.ry = S[name]?.ry ?? ry ?? 0; return v; };
  const points = {}; for (const [k, p] of Object.entries(PLACES)) points[k] = stand(p.x, p.z, p.ry);
  for (const [k, from] of [['kilnDoor', 'kilnDoor'], ['kilnHall', 'hall'], ['glassDoor', 'glassDoor'], ['stairFoot', 'stairFoot']]) if (S[from]) points[k] = spot(from, 0, 0);   // where they built it, not where it was planned
  for (const k in S) if (!points[k]) points[k] = spot(k, 0, 0);   // whatever the builders have named is a point too
  points.stones = STONES.map(([x, z, ry]) => put(x, z, ry));
  points.shards = SHARDS.map(([x, z, how]) => { const v = spot(how + 'Shard', x, z, 0); v.y += 0.9; v.ry = 0; return v; });
  points.chests = CHESTS.map(([x, z, ry, how]) => spot(how + 'Chest', x, z, ry));
  points.npc = {}; for (const [k, p] of Object.entries(NPCS)) points.npc[k] = S[k] ? spot(k, 0, 0) : stand(p.x, p.z, p.ry);
  points.hoops = HOOPS.map(([x, z, ry]) => put(x, z, ry)); points.gates = GATES.map(([x, z, ry]) => put(x, z, ry));
  const props = createProps(kit, points); dress(kit); U.uPaint.value = paintMap(field, phys, kit.marks); [U.uHz0.value, U.uHz1.value] = skyTextures(field, phys.solids);

  // ---- while a gate is shut nobody glides past it either: high over the breakwater, and in the hot air round the Burning Glass ----
  const seals = { slipway: [phys.box({ x: -47, z: -3, hx: 0.5, hz: 31, y0: 9.4, y1: 70 })], stair: [phys.cyl({ x: MESA.x, z: MESA.z, r: 22.4, y0: 11.6, y1: 80 })] };
  const { chunks, flags, shards } = bake(), fx = createEffects(G, U, kit, UPDRAFTS), parasols = createParasols(G, U, field, atmos, group); group.add(fx.group);

  const player = new THREE.Vector3().copy(points.spawn), zones = ZONES.map((z) => ({ id: z.id, name: z.name, spawns: z.spawns, contains: z.contains }));

  // ---- battle spots: level, dry, open sand with room for the lens ----
  const out = (x, z, y, ry) => { const v = new THREE.Vector3(x, y, z); v.ry = ry; return v; }, eyeA = new THREE.Vector3(), eyeB = new THREE.Vector3(), LEVEL = [[-24, -6], [22, 72], [73, 8], [-66, 36], [-88, 44], [62, 50], [28, -14]];
  /** The biggest step or swell between the two who fight, against a straight line from one to the other: what stands behind it is hidden up to the knees. */
  const ledge = (cx, cz, cy, ux, uz) => { const a = phys.terrain(cx - ux * 3.5, cz - uz * 3.5), b = phys.terrain(cx + ux * 3.5, cz + uz * 3.5); let top = 0; for (const s of [-2.6, -1.7, -0.8, 0, 0.8, 1.7, 2.6]) top = Math.max(top, Math.abs((s ? phys.terrain(cx + ux * s, cz + uz * s) : cy) - a - (b - a) * (s / 7 + 0.5))); return top; };
  function battleSpot(x, z) {
    if (Math.hypot(x - ARENA.x, z - ARENA.z) < 15 || (x > 88 && Math.hypot(x - MESA.x, z - MESA.z) < 18 && player.y > 15)) { const y = points.arena.y; return { mine: out(ARENA.x - 3.5, ARENA.z, y, Math.PI / 2), foe: out(ARENA.x + 3.5, ARENA.z, y, -Math.PI / 2), center: out(ARENA.x, ARENA.z, y, 0) }; }
    if (S.hallMine && S.hallFoe && kit.inHold?.(eyeA.set(x, Math.abs(x - player.x) + Math.abs(z - player.z) < 4 ? player.y : phys.terrain(x, z), z))) { const m = spot('hallMine', 0, 0), f = spot('hallFoe', 0, 0), a = Math.atan2(f.x - m.x, f.z - m.z); m.ry = a; f.ry = a + Math.PI; return { mine: m, foe: f, center: out((m.x + f.x) / 2, (m.z + f.z) / 2, (m.y + f.y) / 2, 0) }; }
    const base = phys.terrain(x, z); let best = null, bs = Infinity;
    for (const [tol, reach] of [[0.45, 16], [0.8, 26], [0.8, 60]]) {
      for (let d = 0; d <= reach && bs > d; d += 2) for (let k = 0, n = d ? Math.ceil(d * 1.6) + 3 : 1; k < n; k++) {
        const a = (k / n) * 6.2832 + d, cx = x + Math.cos(a) * d, cz = z + Math.sin(a) * d, cy = phys.terrain(cx, cz); if (Math.abs(cy - base) > 7 || cx < BOUNDS.minX + 12 || cx > BOUNDS.maxX - 8 || Math.abs(cz) > BOUNDS.maxZ - 8 || !phys.open(cx, cz, cy, 1.8, tol)) continue;
        for (let o = 0; o < 8; o++) {
          const w = o * 0.7854, ux = Math.sin(w), uz = Math.cos(w); let ok = true;
          for (const s of [-3.5, 3.5, -1.8, 1.8]) if (!phys.open(cx + ux * s, cz + uz * s, cy, Math.abs(s) > 3 ? 1.9 : 1.2, tol)) { ok = false; break; }
          if (!ok || Math.abs(phys.terrain(cx + ux * 3.5, cz + uz * 3.5) - phys.terrain(cx - ux * 3.5, cz - uz * 3.5)) > 0.9) continue;
          const step = ledge(cx, cz, cy, ux, uz); if (step > 0.24 && reach < 60) continue;
          const eye = (k, b) => { eyeA.set(cx, cy + 1.2, cz); eyeB.set(cx - ux * b + uz * k, cy + 2.6, cz - uz * b - ux * k); return phys.raycastCamera(eyeA, eyeB) > 0.92 * eyeA.distanceTo(eyeB); }, shoulder = eye(-4.6, 8) && eye(-6.5, 4) ? 0 : 7; // the command shot stands on this shoulder, so that your omen is left of the menu
          const sc = d + (phys.open(cx - ux * 8, cz - uz * 8, cy, 1, 1.5) ? 0 : 1.5) + shoulder + (eye(4.6, 8) ? 0 : 0.5) + 30 * Math.max(0, step - 0.15); if (sc < bs) { bs = sc; best = [cx, cz, cy, ux, uz, w]; }
        }
      }
      if (best) break;
    }
    if (!best) { const p = LEVEL.slice().sort((a, b) => Math.hypot(a[0] - x, a[1] - z) - Math.hypot(b[0] - x, b[1] - z))[0]; best = [p[0], p[1], phys.terrain(p[0], p[1]), 1, 0, Math.PI / 2]; }
    const [cx, cz, cy, ux, uz, w] = best, at = (s) => phys.terrain(cx + ux * s, cz + uz * s);
    return { mine: out(cx - ux * 3.5, cz - uz * 3.5, at(-3.5), w), foe: out(cx + ux * 3.5, cz + uz * 3.5, at(3.5), w + Math.PI), center: out(cx, cz, cy, 0) };
  }

  const cellAt = (x, z) => clamp(Math.round((z - field.z0) / field.cell), 1, field.nz - 1) * field.W + clamp(Math.round((x - field.x0) / field.cell), 1, field.nx - 1);
  /** Footsteps. Uses the height the player is at to tell a jetty from the sea bed below it. */
  function surfaceAt(x, z) {
    const y = Math.abs(x - player.x) + Math.abs(z - player.z) < 3 ? player.y : 60, g = phys.terrain(x, z), d = phys.deck(x, z, y + 0.1); if (d > g - 0.02 && phys.topHit) return phys.topHit.surface;
    const i = cellAt(x, z); return field.cobble[i] > 120 || field.rock[i] > 120 || field.glassAt(x, z) < 0 ? 'stone' : 'sand';
  }
  /** How well a board runs here, 0..1: glass best, dunes well, the old sea bed slowly, stone, town, water and floors not at all. */
  function slick(x, z) {
    const y = Math.abs(x - player.x) + Math.abs(z - player.z) < 3 ? player.y : null, g = phys.terrain(x, z); if ((y !== null && y > g + 0.12 && phys.deck(x, z, y + 0.1) > g + 0.08) || kit.inHold?.(eyeA.set(x, g + 0.2, z))) return 0;
    const u = clamp((x - field.x0) / field.cell, 0, field.nx - 0.001), v = clamp((z - field.z0) / field.cell, 0, field.nz - 0.001), i = u | 0, j = v | 0, p = u - i, q = v - j, k = j * field.W + i, s = field.slip, sand = ((s[k] * (1 - p) + s[k + 1] * p) * (1 - q) + (s[k + field.W] * (1 - p) + s[k + field.W + 1] * p) * q) / 255; if (sand < 0.02) return 0;
    const e = field.glassAt(x, z); return e > 0.5 ? sand : sand + (1 - sand) * clamp(0.5 - e) * clamp(sand * 6);
  }

  /** What is too small to see from here is not drawn, part by part (Sieve in js/world/util.js): a part has to be `part` metres across for every metre it is away; its ink and its shadow go sooner. */
  const FINE = {
    low: { main: { part: 0.009, line: 0.02, inked: 45, cast: 9, round: 0 }, mid: { part: 0.012, line: 0.026, inked: 30, cast: 9, round: 0 }, detail: { part: 0.018, line: 0.036, inked: 16, cast: 9, round: 0, upto: 26 } },
    med: { main: { part: 0.0055, line: 0.036, inked: 34, cast: 0.4, round: 27 }, mid: { part: 0.0075, line: 0.03, inked: 27, cast: 0.45, round: 17 }, detail: { part: 0.0105, line: 0.034, inked: 17, cast: 9, round: 0, upto: 44 } },
    high: { main: { part: 0.003, line: 0.006, inked: 160, cast: 0.15, round: 44 }, mid: { part: 0.0035, line: 0.008, inked: 90, cast: 0.15, round: 44 }, detail: { part: 0.005, line: 0.012, inked: 60, cast: 0.15, round: 40 } },
  };
  let fine = FINE.med, turn = 0; const last = new THREE.Vector3(1e9, 0, 0), way = new THREE.Vector3(), way0 = new THREE.Vector3(), sun = { x: 1, z: 0, long: 0 }, sieved = [...chunks, ...shards, ...kit.sieved], far = { part: 0.0035, line: 1, inked: 0, cast: 9, round: 0 }, pane = { ...far, part: 0.0075 };
  /** Look again at whichever chunks were last looked at from too far away or from another side: three a frame, all of them if the lens has jumped. */
  function sift(camera, me) {
    const eye = camera.position; camera.getWorldDirection(way); let left = last.distanceToSquared(eye) > 100 || way0.dot(way) < 0.8 ? 99 : 3; last.copy(eye); way0.copy(way); const n = sieved.length, S0 = atmos.dir, flat = Math.hypot(S0.x, S0.z) || 1; sun.x = S0.x / flat; sun.z = S0.z / flat; sun.long = Math.min(48, (7 * flat) / Math.max(0.06, Math.abs(S0.y)));      // the lower it stands, the further off the things whose shadow reaches you
    for (let i = 0; i < n && left; i++) { const c = sieved[(turn + i) % n]; if (!c.mesh.visible && !c.mesh.castShadow) continue; const cast = c.mesh.castShadow, key = level + cast; if (!c.sieve.stale(eye, way, key, apart(c, eye))) continue; const f = c.layer === 'far' ? far : c.layer === 'pane' ? pane : fine[c.layer] || fine.main; c.sieve.sift(camera, me, sun, key, cast ? f : { ...f, round: 0 }); if (!--left) turn = (turn + i + 1) % n; }
    for (const c of sieved) { if (!c.sieve.seen && !(c.mesh.castShadow && c.sieve.shade[1])) c.mesh.visible = false; if (c.hull && !c.sieve.inked) c.hull.visible = false; }      // nothing of it left to draw: an empty call costs as much as a full one
  }
  const REACH = { low: { main: [1e4, 22, 0], mid: [40, 14, 0], detail: [16, 7, 0], ground: 0, fine: 14 }, med: { main: [1e4, 16, 12], mid: [40, 12, 4], detail: [13, 6, 0], ground: 70, fine: 34 }, high: { main: [1e4, 95, 60], mid: [130, 60, 45], detail: [56, 30, 24], ground: 160, fine: 110 } };
  let level = G.quality in REACH ? G.quality : 'med', reach = REACH[level], lit = false; const groundInk = terrain.children.filter((m) => m.name === 'ground_ink' || m.name === 'ground_brow'), grounds = terrain.children.filter((m) => m.userData.lite), fours = terrain.children.filter((m) => m.userData.four), cs = new THREE.Vector3(), glassWant = new THREE.Color(SEAGLASS), lens = new THREE.Vector3();
  /** Where the sun, gathered by the lens on the mesa, meets the ground. */
  function focus() { const S0 = atmos.sunDir, y0 = (kit.spots.lamp?.y ?? MESA.y + 28), f = U.uFocus.value; f.w = 0; if (S0.y < 0.12 || atmos.day <= 0) return; for (let t = 6; t < 260; t += 1.2) { lens.set(LAMP.x - S0.x * t, y0 - S0.y * t, LAMP.z - S0.z * t); if (lens.y > phys.terrain(lens.x, lens.z)) continue; if (Math.hypot(lens.x - LAMP.x, lens.z - LAMP.z) > 7) { f.set(lens.x, lens.z, 1.3 + t * 0.006, 1.5 * atmos.day * (1 - atmos.w.squall) * (1 - atmos.w.fog) * clamp((S0.y - 0.12) * 6)); } return; } }
  /** Metres along the ground from p to the nearest side of a chunk. */
  const apart = (c, p) => { const b = (c.box ||= new THREE.Box3().setFromBufferAttribute(c.mesh.geometry.attributes.position)); return Math.hypot(Math.max(b.min.x - p.x, 0, p.x - b.max.x), Math.max(b.min.z - p.z, 0, p.z - b.max.z)); };
  function setQuality(q) { if (!(q in REACH)) return; level = q; reach = REACH[q]; fine = FINE[q]; atmos.setQuality(q); plants.setQuality(q); fx.setQuality(q); }
  const drafts = UPDRAFTS.map((u) => ({ ...u }));
  const world = {
    group, layout, field, bounds: { ...BOUNDS }, points, zones, updrafts: drafts, tallGrass: TALL.map(([x, z, r]) => ({ x, z, r })), props,
    heightAt: phys.heightAt, resolve: phys.resolve, raycastCamera: phys.raycastCamera, battleSpot, surfaceAt, slick, glassAt: field.glassAt,
    zoneAt: (x, z) => zones.find((q) => q.contains(x, z)) || null, inCave: false, get beaconLit() { return lit; }, /** 0 at noon, 1 at night. */ get dark() { return atmos.dark; },
    mirrors: kit.mirrors, sources: kit.sources, eyes: kit.eyes, blocks: kit.blocks, hoops: kit.hoops, race: kit.race, gates: kit.gates,
    setTime(h) { atmos.setTime(h); }, setWeather(id, instant) { atmos.setWeather(id || 'clear', instant); }, setQuality, get quality() { return level; },
    setBeacon(on) { lit = !!on; kit.setBeacon?.(lit); }, /** After the telling the light in all the glass of the desert takes the lamp's colour. null: sea-glass green again. */
    setLampColour(hex) { glassWant.set(hex ?? SEAGLASS); kit.setLampColour?.(hex ?? null); },
    /** 'slipway' (town to dunes), 'kiln' (its door), 'book' (the cage in the hall), 'stair' (up to the Burning Glass). */
    setGate(id, open, now) { kit.gates[id]?.set(!!open, now); for (const c of seals[id] || []) c.on = !open; if (id === 'slipway') fx.gates.y = open ? 0 : 1; if (id === 'stair') fx.gates.z = open ? 0 : 1; },
    /** The pool that is only there round noon. k 0..1 holds it so; null gives it back to the sun. */
    setMirage(k) { kit.mirage.held = k ?? null; },
    /** The last morning: 0 dry, 1 a hand's breadth of sea in the harbour. */
    setTide(k) { U.uTide.value = clamp(k); kit.setTide?.(clamp(k)); },
    update(dt, camera, p) {
      U.uTime.value += dt; if (p) { player.copy(p); U.uPlayer.value.copy(p); }
      const hold = kit.inHold?.(player); atmos.setIndoor(hold ? 0.55 : 0); atmos.update(dt, camera, player); U.uZenith.value.copy(atmos.cur.top); U.uGlass.value.lerp(glassWant, 1 - Math.exp(-dt * 0.8)); focus();
      cs.copy(camera.position); for (const s of kit.shy) s.update(cs); plants.update(camera, player); sea.position.y = Math.sin(U.uTime.value * 0.55) * 0.05 + U.uTide.value * 0.42; tide.visible = U.uTide.value > 0.01; tide.position.y = 1.32 + 0.40 * U.uTide.value + Math.sin(U.uTime.value * 0.8) * 0.006;
      { const h = atmos.hour, want = kit.mirage.held ?? smooth(10.7, 11.2, h) * (1 - smooth(14.8, 15.2, h)) * (1 - atmos.w.squall) * (1 - atmos.w.fog), d = want - kit.mirage.value, s = dt / 1.8; kit.mirage.value = Math.abs(d) < s ? want : kit.mirage.value + Math.sign(d) * s; mirage.set(kit.mirage.value); }
      for (const c of chunks) { const d = apart(c, cs) / (c.layer === 'detail' && c.box.min.x > -40 ? 1.7 : 1) /* the town is crowded, the dunes are not */, [solidTo, inkTo, castTo] = reach[c.layer]; c.mesh.visible = d < solidTo; if (c.hull) c.hull.visible = d < inkTo; c.mesh.castShadow = apart(c, player) < castTo * 0.6; }
      for (const c of flags) c.mesh.castShadow = player.x < -40;
      const fight = !!G.battles?.active && level !== 'high', about = fight ? Math.min(20, reach.fine) : reach.fine, inkTo = fight ? 40 : reach.ground;      // in a fight you look at the two of them: the sand is drawn plainly a little sooner
      for (const m of grounds) { const b = m.geometry.boundingBox, dx = Math.max(b.min.x - cs.x, 0, cs.x - b.max.x), dz = Math.max(b.min.z - cs.z, 0, cs.z - b.max.z), close = dx * dx + dz * dz < about * about; m.visible = close; m.userData.lite.visible = !close; }
      for (const m of fours) { m.visible = m.userData.four.every((g) => !g.visible); if (m.visible) for (const g of m.userData.four) g.userData.lite.visible = false; }
      for (const c of shards) { const d = c.center.distanceTo(cs) - c.radius; c.hull.visible = d < reach.ground * 0.7; c.mesh.castShadow = c.center.distanceTo(player) - c.radius < 16 && level !== 'low'; }
      for (const m of groundInk) { const b = m.geometry.boundingBox; m.visible = Math.hypot(Math.max(b.min.x - cs.x, 0, cs.x - b.max.x), Math.max(b.min.z - cs.z, 0, cs.z - b.max.z)) < inkTo; }
      const dark = atmos.dark; windows(dark); for (const t of kit.tickers) t(dt, U.uTime.value, dark, player, camera);
      fx.update(dt, camera, player, atmos); parasols.update();
      // in the hall of the Kiln the town, the plants and the sea are behind three brick walls
      for (const c of shards) c.mesh.visible = true; for (const c of kit.sieved) if (c.layer === 'far') c.mesh.visible = true;
      if (kit.inHold?.(cs) && cs.y > 0) { plants.group.visible = false; sea.visible = false; for (const c of chunks) if (c.box?.max.x < -40 || c.center.x < -40) { c.mesh.visible = false; if (c.hull) c.hull.visible = false; } for (const c of shards) if (c.center.x < -40) c.mesh.visible = c.hull.visible = false; } else plants.group.visible = sea.visible = true;
      sift(camera, player);
    },
    dispose() { group.traverse((o) => { o.geometry?.dispose(); if (o.material && !o.userData.isOutline) o.material.dispose(); }); for (const k of ['uNoise', 'uField', 'uWeb', 'uPaint', 'uHz0', 'uHz1']) U[k].value?.dispose(); group.removeFromParent(); G.scene.fog = null; },
  };
  setQuality(level); atmos.setTime(12); atmos.setWeather('clear', true); world.setBeacon(false); for (const id of ['slipway', 'kiln', 'stair']) world.setGate(id, false, true);
  return world;
}
