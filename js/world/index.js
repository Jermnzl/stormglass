// Gannet's Rest: assembles terrain, sea, sky, plants, buildings and collision behind the interface in CONTRACT.md section 6.
import * as THREE from 'three';
import { toon } from '../core/toon.js';
import * as layout from './layout.js';
import { BOUNDS, PLACES, STONES, SHARDS, CHESTS, NPCS, UPDRAFTS, ZONES, TALL, ARENA, JETTY, CAUSEWAY, buildField, caveSdf, caveFloor } from './layout.js';
import { Batch, Lines, noiseTexture, patch, clamp, fadingInk, nearFade, thin } from './util.js';
import { lit as ink } from './terrain.js';
import { createPhysics } from './physics.js';
import { createAtmos } from './atmos.js';
import { createTerrain, fieldTexture, paintMap, ROCK_GLSL } from './terrain.js';
import { createWater } from './water.js';
import { createFoliage } from './foliage.js';
import { createEffects } from './effects.js';
import { buildTown } from './town.js';
import { buildWreck } from './wreck.js';
import { buildHeadland } from './headland.js';
import { buildLight } from './lighthouse.js';
import { buildWilds } from './rocks.js';
import { createProps } from './props.js';
import { dress } from './dressing.js';

export function createWorld(G) {
  const group = new THREE.Group(); group.name = 'world';
  const field = buildField(), phys = createPhysics(field), nT = noiseTexture(), fT = fieldTexture(field);
  const U = {
    uNoise: { value: nT }, uField: { value: fT }, uRect: { value: new THREE.Vector4(field.x0 - field.cell / 2, field.z0 - field.cell / 2, 1 / (field.W * field.cell), 1 / (field.H * field.cell)) },
    uTime: { value: 0 }, uDay: { value: 1 }, uGust: { value: 1 }, uPlayer: { value: new THREE.Vector3(0, -99, 0) }, uSunDir: { value: new THREE.Vector3(0, 1, 0) }, uSunCol: { value: new THREE.Color() },
    uFogColor: { value: new THREE.Color() }, uFogNF: { value: new THREE.Vector2(50, 600) }, uSea: { value: new THREE.Color(1, 1, 1) }, uSkyTint: { value: new THREE.Color() }, uCave: { value: 0 }, uPaint: { value: null }, uWet: { value: 0 },
  };
  const atmos = createAtmos(G, U, group), terrain = createTerrain(G, U, field), sea = createWater(U), plants = createFoliage(G, U, field);
  group.add(terrain, sea, plants.group);

  // kit shared by the builders: solid parts, swaying cloth and leaves, window glass, always-on glow, ropes, colliders
  const solidWith = (key, extra) => patch(toon(0xffffff, { vertexColors: true, rim: 0.55 }), key, (s) => {
    for (const k of ['uNoise', 'uField', 'uRect']) s.uniforms[k] = U[k];
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP, vNw; varying float vG; uniform sampler2D uField; uniform vec4 uRect;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvP = position; vNw = normal; vG = position.y - textureLod(uField, (position.xz - uRect.xy) * uRect.zw, 0.).r;'); // vG: height above the ground
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vP, vNw; varying float vG; uniform sampler2D uNoise; ${ROCK_GLSL}`).replace('#include <color_fragment>', `#include <color_fragment>
      ${extra} vec3 an = abs(vNw), q = diffuseColor.rgb; float vd = length(vViewPosition), wu = an.x > an.z ? vP.z : vP.x; vec4 b = texture2D(uNoise, (an.y > .7 ? vP.xz : vec2(wu, vP.y)) * .10);
      if (vColor.a < .4) { vec4 a = texture2D(uNoise, vP.xz * .02 + vP.y * .013); vec3 r = ledges(vP.y * .46 + a.r * 1.7 + b.g * .45, vd * .0011); q *= mix(r * 3.3, vec3(1.08), smoothstep(.55, .9, vNw.y) * .8); q *= mix(vec3(1.), vec3(.68, .72, .80), smoothstep(.63, .67, b.r)); }
      else if (vColor.a < .6) { vec4 c = texture2D(uNoise, vec2(wu, vP.y * 1.4) * .03); float t = b.g * .6 + c.r * .4; q *= mix(vec3(1.05, 1.04, 1.01), vec3(.88, .87, .85), smoothstep(.44, .60, t));
        if (t > .665) { vec2 k = vec2(wu * 2.4, vP.y * 4.2); k.x += .5 * mod(floor(k.y), 2.); vec2 f = abs(fract(k) - .5); q = mix(${ink(0xa49b8c)}, ${ink(0x7a746b)}, smoothstep(.38, .44, max(f.x, f.y))) * (.92 + .16 * fract(sin(dot(floor(k), vec2(12.9, 78.2))) * 43758.5)); q *= .80 + .20 * smoothstep(.665, .685, t); }
        q = mix(q, q * vec3(.80, .82, .74), smoothstep(1.15, .1, vG + (b.r - .5) * 1.3)); } // rising damp
      else if (vColor.a < .75) { vec2 k = vec2(wu * 1.15, vP.y * 2.1) + (b.rg - .5) * .30; float row = floor(k.y); k.x += fract(sin(row * 17.3) * 43.7) * 5.; vec2 id = vec2(floor(k.x), row), fr = fract(k) - .5, ab = abs(fr); float r = fract(sin(dot(id, vec2(12.9898, 78.233))) * 43758.5453), pw = vd * .0024, near = smoothstep(46., 16., vd), e = max(ab.x + .02, ab.y - .02) + .22 * min(ab.x, ab.y);
        q *= mix(1., .88 + .24 * r, .35 + .65 * near); q = mix(q, q * vec3(1.05, 1., .92), step(.7, fract(r * 31.))); q *= 1. + near * (.10 * smoothstep(.18, .40, fr.y) - .10 * smoothstep(.18, .40, -fr.y)); q = mix(q, q * vec3(.62, .64, .68), near * smoothstep(.44 - pw, .50 + pw, e));
        q = mix(q, ${ink(0x7d8f62)}, (smoothstep(.56, .64, b.r + .10 * smoothstep(1.2, .0, vG)) * .55)); }
      else if (vColor.a < .84) { vec2 k = vP.xz * vec2(.52, .60) + (b.rg - .5) * .16; float row = floor(k.y); k.x += .5 * mod(row, 2.); vec2 id = vec2(floor(k.x), row), ab = abs(fract(k) - .5); float r = fract(sin(dot(id, vec2(12.9898, 78.233))) * 43758.5453), pw = vd * .0012;
        q *= .93 + .11 * r + .10 * smoothstep(.36, .64, b.g); q *= mix(vec3(1.), vec3(.70, .74, .78), smoothstep(34., 12., vd) * smoothstep(.482 - pw, .494 + pw, max(ab.x, ab.y))); }
      else if (vColor.a < .95) { vec4 l = texture2D(uNoise, vec2(wu * 1.1, vP.y * 1.3 + vP.x * .3) * .22); q *= mix(vec3(.74, .82, .84), vec3(1.14, 1.12, .96), smoothstep(.40, .56, l.g * .6 + l.a * .15 + .25 * (vNw.y * .5 + .5)));
        float near = smoothstep(44., 12., vd), up = vNw.y * .5 + .5; vec4 e = texture2D(uNoise, (an.y > .62 ? vP.xz : vec2(wu, vP.y)) * vec2(.62, .74) + l.rg * .05); // single leaves, close to: lit ones toward the sky, gaps lower down
        q *= mix(vec3(1.), vec3(1.20, 1.17, 1.02), near * smoothstep(.53, .56, e.g * .8 + e.a * .12 + up * .10)); q *= mix(vec3(1.), vec3(.70, .78, .84), near * smoothstep(.60, .63, e.b * .85 + (1. - up) * .20)); }
      else if (vColor.a < .985) { vec4 g = texture2D(uNoise, vec2(wu * .035, vP.y * .62 + vP.x * .05)); float near = smoothstep(40., 8., vd); q *= .95 + .09 * smoothstep(.40, .60, b.g); q *= mix(vec3(1.), vec3(.76, .78, .82), near * smoothstep(.575, .60, g.g)); q *= mix(vec3(1.), vec3(1.10, 1.09, 1.05), near * smoothstep(.56, .59, g.b)); }
      else q *= .93 + .13 * smoothstep(.36, .64, b.g);
      q *= mix(vec3(.60, .64, .76), vec3(1.), smoothstep(-.10, .62, vG + (b.g - .5) * .3)); // everything that stands on the ground gathers a little shade at its foot
      if (vP.y < 1.1 && vG > -.2 && vG - vP.y > -.35) q *= mix(vec3(.62, .74, .74), vec3(1.), smoothstep(.25, .55, vP.y + (b.r - .5) * .25)); // and whatever stands in the sea wears a tide line
      diffuseColor.rgb = q;`);
  }), solidMat = solidWith('solid', ''), thinMat = solidWith('solidnear', nearFade());
  const clothMat = patch(toon(0xffffff, { vertexColors: true, rim: 0.3, side: THREE.DoubleSide }), 'cloth', (s) => {
    Object.assign(s.uniforms, { uTime: U.uTime, uGust: U.uGust });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aSway; uniform float uTime, uGust;')
      .replace('#include <begin_vertex>', 'vec3 transformed = position; { float ph = uTime * 2.6 + position.x * .9 + position.z * .7 + position.y * .8; transformed += aSway * vec3(.55 * sin(ph) + .35 * uGust, .18 * sin(ph * 1.7), .45 * cos(ph * .8)) * (.6 + .4 * uGust); }');
    thin(s); // a flag against the lens thins away instead of hiding the street
  });
  const paneMat = new THREE.MeshBasicMaterial({ vertexColors: true }), glowMat = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false });
  const kit = {
    G, U, phys, field, solid: new Batch({ cell: 46 }), /* the few tall things you brush past: these thin away against the lens */ thin: new Batch({ cell: Infinity }), cloth: new Batch({ cell: Infinity, sway: true }), pane: new Batch({ cell: Infinity }), glow: new Batch({ cell: Infinity }), lines: new Lines(),
    lamps: [], halos: [], group, gates: {}, tickers: [], smoke: [], spots: {}, marks: [], /* what draws in before the lens */ shy: [], y: (x, z) => phys.terrain(x, z), v: (x, y, z) => new THREE.Vector3(x, y, z),
  };
  buildTown(kit); buildWreck(kit); buildHeadland(kit); buildLight(kit); buildWilds(kit);

  // ---- named points ----
  const put = (x, z, ry = 0, y) => { const v = new THREE.Vector3(x, y ?? phys.terrain(x, z), z); v.ry = ry; return v; };
  const top = (x, z, ry) => put(x, z, ry, Math.max(phys.terrain(x, z), phys.deck(x, z, 60)));
  const points = {}; for (const [k, p] of Object.entries(PLACES)) points[k] = put(p.x, p.z, p.ry);
  points.seaCave.y = caveFloor(points.seaCave.x, points.seaCave.z);
  points.stones = STONES.map(([x, z, ry], i) => put(x, z, ry, i === 3 ? caveFloor(x, z) : undefined));
  points.shards = SHARDS.map(([x, z, how]) => { const v = how === 'nest' ? kit.spots.nest.clone() : how === 'cave' ? put(x, z, 0, caveFloor(x, z)) : how ? top(x, z) : put(x, z); v.y += 0.9; v.ry = 0; return v; });
  points.chests = CHESTS.map(([x, z, ry, how]) => (how === 'castle' ? kit.spots.castle : how === 'cave' ? put(x, z, ry, caveFloor(x, z)) : put(x, z, ry)));
  points.cloakChest = kit.spots.cloak; points.saltlightDoor = kit.spots.lightDoor;
  points.npc = {}; for (const [k, p] of Object.entries(NPCS)) points.npc[k] = k === 'fisher' ? top(p.x, p.z, p.ry) : put(p.x, p.z, p.ry);
  const props = createProps(kit, points); dress(kit); U.uPaint.value = paintMap(field, phys, kit.marks);

  // ---- bake the static parts ----
  const chunks = kit.solid.build(solidMat); for (const c of kit.thin.build(thinMat)) { c.layer = 'mid'; if (c.hull) c.hull.material = fadingInk(c.hull.material); chunks.push(c); } for (const c of chunks) { group.add(c.mesh); if (c.hull) group.add(c.hull); }
  const flags = kit.cloth.build(clothMat, { ink: 0, receive: false }); for (const c of flags) group.add(c.mesh);
  for (const c of kit.pane.build(paneMat, { ink: 0, cast: false, receive: false })) group.add(c.mesh);
  for (const c of kit.glow.build(glowMat, { ink: 0, cast: false, receive: false })) group.add(c.mesh);
  group.add(kit.lines.build());
  const fx = createEffects(G, U, kit, UPDRAFTS); group.add(fx.group);

  // ---- zones ----
  const player = new THREE.Vector3(points.spawn.x, points.spawn.y, points.spawn.z);
  const zones = ZONES.map((z) => ({ id: z.id, name: z.name, spawns: z.spawns, contains: z.cave ? (x, zz) => phys.inCave && caveSdf(x, zz) < 0 : z.high ? (x, zz) => phys.terrain(x, zz) > 6.5 && !(phys.inCave && caveSdf(x, zz) < 0) : z.contains }));

  // ---- battle spots ----
  const out = (x, z, y, ry) => { const v = new THREE.Vector3(x, y, z); v.ry = ry; return v; };
  const eyeA = new THREE.Vector3(), eyeB = new THREE.Vector3();
  function battleSpot(x, z) {
    if (Math.hypot(x - ARENA.x, z - ARENA.z) < 16 || x > 97) return { mine: out(ARENA.x - 3.5, ARENA.z, 13.4, Math.PI / 2), foe: out(ARENA.x + 3.5, ARENA.z, 13.4, -Math.PI / 2), center: out(ARENA.x, ARENA.z, 13.4, 0) };
    const under = phys.inCave && caveSdf(x, z) < 1, base = under ? caveFloor(x, z) : phys.terrain(x, z); let best = null, bs = Infinity;
    for (const [tol, reach] of [[0.45, 16], [0.8, 26], [0.8, 60]]) {
      for (let d = 0; d <= reach && bs > d; d += 2) for (let k = 0, n = d ? Math.ceil(d * 1.6) + 3 : 1; k < n; k++) {
        const a = (k / n) * 6.2832 + d, cx = x + Math.cos(a) * d, cz = z + Math.sin(a) * d, cy = phys.layer(cx, cz, base + 1);
        if (Math.abs(cy - base) > 5 || !phys.open(cx, cz, cy, 1.8, tol)) continue;
        for (let o = 0; o < 8; o++) {
          const w = o * 0.7854, ux = Math.sin(w), uz = Math.cos(w); let ok = true;
          for (const s of [-3.5, 3.5, -1.8, 1.8]) if (!phys.open(cx + ux * s, cz + uz * s, cy, Math.abs(s) > 3 ? 1.9 : 1.2, tol)) { ok = false; break; }
          if (!ok || Math.abs(phys.layer(cx + ux * 3.5, cz + uz * 3.5, cy + 1) - phys.layer(cx - ux * 3.5, cz - uz * 3.5, cy + 1)) > 0.9) continue;
          const eye = (k, b) => { eyeA.set(cx, cy + 1.2, cz); eyeB.set(cx - ux * b + uz * k, cy + 2.6, cz - uz * b - ux * k); return phys.raycastCamera(eyeA, eyeB) > 0.92 * eyeA.distanceTo(eyeB); }, stand = eye(-4.6, 8) && eye(-6.5, 4) ? 0 : 7; // the command shot stands on this shoulder, so that your omen is left of the menu
          const room = (phys.open(cx - ux * 8, cz - uz * 8, cy, 1, 1.5) ? 0 : 1.5) + stand + (eye(4.6, 8) ? 0 : 0.5), sc = d + room; if (sc < bs) { bs = sc; best = [cx, cz, cy, ux, uz, w]; }
        }
      }
      if (best) break;
    }
    if (!best) { const p = [[-34, 44], [44, 46], [-44, -22], [10, -22], [SHR.x, SHR.z + 1]].sort((a, b) => Math.hypot(a[0] - x, a[1] - z) - Math.hypot(b[0] - x, b[1] - z))[0]; best = [p[0], p[1], phys.terrain(p[0], p[1]), 1, 0, Math.PI / 2]; }
    const [cx, cz, cy, ux, uz, w] = best, at = (s) => phys.layer(cx + ux * s, cz + uz * s, cy + 1);
    return { mine: out(cx - ux * 3.5, cz - uz * 3.5, at(-3.5), w), foe: out(cx + ux * 3.5, cz + uz * 3.5, at(3.5), w + Math.PI), center: out(cx, cz, cy, 0) };
  }

  /** Footsteps. Uses the height the player is at to tell a jetty from the sea bed below it. */
  function surfaceAt(x, z) {
    const y = Math.abs(x - player.x) + Math.abs(z - player.z) < 3 ? player.y : 60, g = phys.layer(x, z, y), d = phys.deck(x, z, y + 0.1);
    if (d > g - 0.02 && phys.topHit) return phys.topHit.surface;
    if (g < phys.terrain(x, z) - 0.5) return 'stone';
    const f = field, i = clamp(Math.round((z - f.z0) / f.cell), 1, f.nz - 1) * f.W + clamp(Math.round((x - f.x0) / f.cell), 1, f.nx - 1);
    if (f.cobble[i] > 120 || Math.max(Math.abs(f.h[i + 1] - f.h[i - 1]), Math.abs(f.h[i + f.W] - f.h[i - f.W])) > 2.6) return 'stone';
    return f.grass[i] > 125 && f.dirt[i] < 150 ? 'grass' : 'sand';
  }

  // metres each size of part is drawn to, inked to and casts shadows to
  const REACH = {
    low: { main: [1e4, 22, 0], mid: [40, 14, 0], detail: [16, 7, 0], ground: 0 }, med: { main: [1e4, 34, 40], mid: [52, 22, 22], detail: [22, 11, 0], ground: 70 }, high: { main: [1e4, 95, 60], mid: [130, 60, 45], detail: [56, 30, 24], ground: 160 },
  }; let level = G.quality in REACH ? G.quality : 'med', reach = REACH[level]; const groundInk = terrain.children.filter((m) => m.name === 'ground_ink');
  function setQuality(q) { if (!(q in REACH)) return; level = q; reach = REACH[q]; atmos.setQuality(q); plants.setQuality(q); fx.setQuality(q); }
  const cs = new THREE.Vector3(), warm = new THREE.Color(0x4a6a72), night = new THREE.Color(0xffc56a); let lit = false;
  const world = {
    group, layout, bounds: { ...BOUNDS }, points, zones, updrafts: UPDRAFTS.map((u) => ({ ...u })), tallGrass: TALL.map(([x, z, r]) => ({ x, z, r })), props,
    heightAt: phys.heightAt, resolve: phys.resolve, raycastCamera: phys.raycastCamera, battleSpot, surfaceAt,
    zoneAt: (x, z) => zones.find((q) => q.contains(x, z)) || null, get inCave() { return phys.inCave; }, get beaconLit() { return lit; }, /** 0 at noon, 1 at night. */ get dark() { return atmos.dark; },
    setTime(h) { atmos.setTime(h); }, setWeather(id, instant) { atmos.setWeather(id || 'clear', instant); },
    /** Live detail switch: shadows, draw distances and plant counts. Nothing is rebuilt. */
    setQuality, get quality() { return level; },
    setBeacon(on) { lit = !!on; kit.setBeacon(lit); },
    setGate(id, open) { kit.gates[id]?.set(!!open); },
    update(dt, camera, p) {
      U.uTime.value += dt; if (p) { player.copy(p); U.uPlayer.value.copy(p); }
      const inCave = phys.track(player), hold = kit.inHold(player); U.uCave.value = inCave ? 1 : 0; atmos.setIndoor(inCave ? 0.94 : hold ? 0.55 : 0); atmos.update(dt, camera, player);
      cs.copy(camera.position); for (const s of kit.shy) s.update(cs); plants.update(camera, player); sea.position.set(Math.round(cs.x), Math.sin(U.uTime.value * 0.55) * 0.05, Math.round(cs.z));
      for (const c of chunks) { const d = c.center.distanceTo(cs) - c.radius * 0.7, [solidTo, inkTo, castTo] = reach[c.layer]; c.mesh.visible = d < solidTo; if (c.hull) c.hull.visible = d < inkTo; c.mesh.castShadow = c.center.distanceTo(player) - c.radius * 0.7 < castTo * 0.6; }
      for (const c of flags) c.mesh.castShadow = player.x < 46; // the washing and the sails throw shade worth having, one pennant by the light does not
      for (const m of groundInk) { const b = m.geometry.boundingSphere; m.visible = b.center.distanceTo(cs) - b.radius < reach.ground; }
      const dark = atmos.dark; paneMat.color.copy(warm).lerp(night, clamp(dark * 1.6 - 0.25)); 
      for (const t of kit.tickers) t(dt, U.uTime.value, dark, player, camera);
      fx.update(dt, camera, player, atmos, inCave, lit);
    },
    dispose() { group.traverse((o) => { o.geometry?.dispose(); if (o.material && !o.userData.isOutline) o.material.dispose(); }); nT.dispose(); fT.dispose(); U.uPaint.value.dispose(); group.removeFromParent(); G.scene.fog = null; },
  };
  const SHR = PLACES.shrine; setQuality(level); atmos.setTime(12); atmos.setWeather('clear', true); world.setBeacon(false);
  return world;
}
