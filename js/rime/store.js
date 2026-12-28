// The Cold Store: three halls sawn out of the ice inside Old Nod, with ten thousand jars in them, the room where the goods come in, a tunnel for the sledge and the guard room. The rooms are HALLS and DOORS in js/rime/layout.js; here they get walls, vaults, shelves and lamps.
// buildStore(kit) hands over: kit.inStore(p); kit.gates { hall2, hall3, backdoor, wayout }; blocks, plates, hatch, bell and setDone of each floor on world.slides (js/rime/floors.js); kit.fur (js/rime/fur.js)
//   kit.show: 'rung', 'rhyme', 'nine' true|false   the rung on its hook, Granny Tunn's jar on its little table, Thorold's on shelf nine          'boom' true   they are blasting: every jar rattles, dust comes down from the vault
//   points.rungAt, rhymeJar, thoroldJar, bookAt   the things themselves, to look at (where to stand is rungHook, jarRhyme, shelfNine, orderBook)
import * as THREE from 'three';
import { HALLS, DOORS, SLIDES, STORE as Y, FUR, PLACES, inStore } from './layout.js';
import { rng, lerp, clamp, nearFade } from '../world/util.js';
import { Hall, Lines, geo, coldMaterial, light, sheet, lay, thing, BLOCKS, WOOD, BEHIND, DUST, METAL, RIME, STEP, RISE } from './cold.js';
import { createJars, jar, glow } from './jars.js';
import { buildFloor } from './floors.js';
import { buildFur } from './fur.js';
import { createSigns } from './boards.js';

const PI = Math.PI, NO = { ink: false }, ICE = 0x6fb4dc, ICE2 = 0x9ad2ee, OAK = 0x8a5a34, OAK2 = 0x6a4228, PLANK = 0xa8703e, BRASS = 0xe0a63c, IRON = 0x3a4352, SAW = 0xb8935f, SNOW = 0xdcebf8, ROPE = 0xb99a68, MUSTARD = 0xd79a28;
const W = { paint: WOOD }, M = { paint: METAL }, WN = { paint: WOOD, ink: false }, MN = { paint: METAL, ink: false }, DEEP = 0.62, room = (id) => HALLS.find((h) => h.id === id), DOOR_H = 2.9;

/** The vault over a hall: an ellipse from wall to wall, along x or z, whichever is longer. */
function vaultOf(h) { const w = h.x1 - h.x0, d = h.z1 - h.z0, alongX = w >= d, half = (alongX ? d : w) / 2, mid = alongX ? (h.z0 + h.z1) / 2 : (h.x0 + h.x1) / 2, rise = Math.min(4.6, half * 0.5); return { alongX, half, mid, rise, at: (v) => Y + h.h + rise * Math.sqrt(Math.max(0, 1 - ((v - mid) / half) ** 2)), top: Y + h.h + rise }; }
/** Which stretches of a wall are wall, and which are ways through. side: 'n' 's' 'w' 'e'. */
function openings(h, side) {
  const ns = side === 'n' || side === 's', v = { n: h.z0, s: h.z1, w: h.x0, e: h.x1 }[side], out = [];
  for (const d of DOORS) { const [a0, a1, b0, b1] = ns ? [d.x0, d.x1, d.z0, d.z1] : [d.z0, d.z1, d.x0, d.x1], lo = ns ? h.x0 : h.z0, hi = ns ? h.x1 : h.z1; if (b0 < v + 0.3 && b1 > v - 0.3 && a1 > lo && a0 < hi && a1 - a0 < 5) out.push([a0, a1, d]); }
  return out.sort((p, q) => p[0] - q[0]);
}

export function buildStore(kit) {
  const { U, phys } = kit, mat = coldMaterial(U), group = new THREE.Group(), lines = new Lines(), signs = createSigns(), halos = [], r = rng(41), halls = {}, tick = []; group.name = 'store'; group.visible = false; kit.group.add(group); kit.gates ||= {}; kit.slides = {};
  const store = { U, kit, mat, group, lines, signs, halos, halls, tick, r }, hung = new Hall('lamps', null);

  /** A brass lamp on a rope from the vault: a cap, a cage and a chimney of light. They are a mesh of their own, which thins away before the lens: it flies between them while you slide. */
  function lamp(H, x, y, z, top, k = 1) { H.lamps.push({ x, y: y - 0.3, z, k }); const f = hung.f.sub(x, y, z); f.cone(BRASS, 0.42, 0.26, 0, 0.2, 0, 0, 0, 0, { ...MN, n: 10 }); f.cyl(BRASS, 0.07, 0.16, 0, 0.38, 0, 0, 0, 0, MN); f.cyl(BRASS, 0.17, 0.08, 0, -0.36, 0, 0, 0, 0, { ...MN, n: 10 }); f.add(geo.ring(8, 0.22), BRASS, 0, 0.5, 0, 0, 0, 0, 0.07, 0.07, 0.07, MN); for (let i = 0; i < 4; i++) f.box(BRASS, 0.03, 0.5, 0.03, Math.cos(i * 1.571 + 0.78) * 0.19, -0.1, Math.sin(i * 1.571 + 0.78) * 0.19, 0, 0, 0, MN); if (top) f.beam(ROPE, 0, 0.5, 0, 0, top - y, 0, 0.035, WN); halos.push([x, y - 0.12, z, 0.9 * k, 0]); }
  /** Boxes, a barrel, a sack. */
  /** Something you can walk into. */
  const block = (x, z, hx, hz, h) => phys?.box?.({ x, z, hx, hz, y0: Y - 1, y1: Y + h, surface: 'wood' }), drum = (x, z, r, h) => phys?.cyl?.({ x, z, r, y0: Y - 1, y1: Y + h, surface: 'wood' });
  const crate = (f, x, y, z, s, ry = 0, c = PLANK) => { const g = f.sub(x, y, z, ry); if (y === Y) block(x, z, s / 2, s / 2, s * 0.8); g.box(c, s, s * 0.8, s, 0, s * 0.4, 0, 0, 0, 0, W); for (const q of [0.06, 0.74]) g.box(OAK2, s * 1.03, s * 0.09, s * 1.03, 0, s * q, 0, 0, 0, 0, WN); for (const a of [-1, 1]) for (const b of [-1, 1]) g.box(OAK2, s * 0.1, s * 0.8, s * 0.1, a * s * 0.47, s * 0.4, b * s * 0.47, 0, 0, 0, WN); return g; };
  const barrel = (f, x, z, c = 0x9a5a34, y = Y) => { const g = f.sub(x, y, z, r() * 6); drum(x, z, 0.36, 0.84); g.cyl(c, 0.36, 0.42, 0, 0.21, 0, PI, 0, 0, { ...W, n: 10, taper: 0.84 }); g.cyl(c, 0.36, 0.42, 0, 0.63, 0, 0, 0, 0, { ...W, n: 10, taper: 0.84 }); for (const q of [0.12, 0.42, 0.72]) g.cyl(IRON, q === 0.42 ? 0.375 : 0.345, 0.06, 0, q, 0, 0, 0, 0, { ...MN, n: 10 }); return g; };
  const sack = (f, x, z, c = 0xc8b48c) => { const g = f.sub(x, Y, z, r() * 6); g.ball(c, 0.34, 0.36, 0.3, 0, 0.3, 0, { paint: 1 }); g.ball(c, 0.12, 0.1, 0.12, 0, 0.68, 0, { paint: 1, ink: false }); };
  Object.assign(store, { lamp, crate, barrel, sack, block, drum });

  for (const h of HALLS) {
    const H = (halls[h.id] = new Hall(h.id, new THREE.Box3(new THREE.Vector3(h.x0 - 3, Y - 1, h.z0 - 3), new THREE.Vector3(h.x1 + 3, Y + h.h + 5, h.z1 + 3)))), f = H.f, V = vaultOf(h), big = h.id.startsWith('hall'), low = !big, jars = (H.jars = []), slide = SLIDES.find((s) => s.id === h.id); H.vault = V; H.room = h;
    const wall = (side) => {      // one wall: ice from door to door, what is over the doors, and shelves before it
      const ns = side === 'n' || side === 's', v = { n: h.z0, s: h.z1, w: h.x0, e: h.x1 }[side], into = side === 'n' || side === 'w' ? 1 : -1, lo = ns ? h.x0 : h.z0, hi = ns ? h.x1 : h.z1, holes = openings(h, side), flip = side === 'n' || side === 'e'; let from = lo; const runs = [], back = ns && h.id === 'hall3' ? 1.4 : 0;
      const put = (a, b, y0, y1, depth = 0) => { const p = (u, y) => (ns ? [u, y, v - into * depth] : [v - into * depth, y, u]), n = Math.max(1, Math.round((b - a) / 1.6)), m = Math.max(1, Math.round((y1 - y0) / 1.4)); lay(f, flip ? sheet(p(a, y0), ns ? [b - a, 0, 0] : [0, 0, b - a], [0, y1 - y0, 0], n, m) : sheet(p(b, y0), ns ? [a - b, 0, 0] : [0, 0, a - b], [0, y1 - y0, 0], n, m), ICE, BLOCKS); };
      const furry = h.id === 'hall3' && side === 'w'; for (const [a, b] of [...holes, [hi, hi]]) { if (a > from + 0.05) { put(from, a, Y, Y + h.h, furry ? 1.3 : 0); runs.push([from, a]); } if (b > a) put(a, b, Y + DOOR_H, Y + h.h); from = Math.max(from, b); }
      if (back) put(lo - back, lo, Y, Y + h.h); const along = V.alongX ? ns : !ns; if (!along) { const n = 10, a0 = lo, a1 = hi; for (let i = 0; i < n; i++) { const a = lerp(a0, a1, i / n), b = lerp(a0, a1, (i + 1) / n), ya = V.at(a), yb = V.at(b), off = furry ? v - into * 1.3 : v, P = (u, y) => (ns ? [u, y, off] : [off, y, u]), g = new THREE.BufferGeometry(), s = Y + h.h, q = flip ? [P(a, s), P(b, s), P(b, yb), P(a, s), P(b, yb), P(a, ya)] : [P(b, s), P(a, s), P(a, ya), P(b, s), P(a, ya), P(b, yb)]; g.setAttribute('position', new THREE.Float32BufferAttribute(q.flat(), 3)); g.computeVertexNormals(); lay(f, g, ICE, BLOCKS); } }
      return runs.map(([a, b]) => ({ a, b, v, ns, into, side }));
    };
    const runs = { n: wall('n'), s: wall('s'), w: wall('w'), e: wall('e') };
    // the vault, in flat courses, and ribs of paler ice under it
    { const N = big ? 9 : 6, [q0, p1] = V.alongX ? [h.x0, h.x1] : [h.z0, h.z1], p0 = q0 - (h.id === 'hall3' ? 1.4 : 0), n = Math.max(2, Math.round((p1 - p0) / 1.8)); for (let i = 0; i < N; i++) { const a = -Math.cos((i / N) * PI) * V.half + V.mid, b = -Math.cos(((i + 1) / N) * PI) * V.half + V.mid, ya = V.at(a), yb = V.at(b); lay(f, V.alongX ? sheet([p0, ya, a], [p1 - p0, 0, 0], [0, yb - ya, b - a], n, 2) : sheet([a, ya, p1], [0, 0, p0 - p1], [b - a, yb - ya, 0], n, 2), ICE, BLOCKS); }
      const ribs = big ? Math.round((p1 - p0) / 5.4) : 1; for (let q = big ? 0 : 1; q <= (big ? ribs : 0); q++) { const p = lerp(p0 + 0.3, p1 - 0.3, q / ribs); for (let i = 0; i < N; i++) { const a = -Math.cos((i / N) * PI) * V.half + V.mid, b = -Math.cos(((i + 1) / N) * PI) * V.half + V.mid, ya = V.at(a) - 0.12, yb = V.at(b) - 0.12; if (V.alongX) f.beam(ICE2, p, ya, a, p, yb, b, 0.62, { t2: 0.42, paint: BLOCKS, ao: 0 }); else f.beam(ICE2, a, ya, p, b, yb, p, 0.42, { t2: 0.62, paint: BLOCKS, ao: 0 }); }
        for (const s of [-1, 1]) { const e = V.mid + s * (V.half - 0.1); if (V.alongX) f.box(ICE2, 0.62, h.h, 0.5, p, Y + h.h / 2, e, 0, 0, 0, { paint: BLOCKS, ao: 0 }); else f.box(ICE2, 0.5, h.h, 0.62, e, Y + h.h / 2, p, 0, 0, 0, { paint: BLOCKS, ao: 0 }); } } H.ribs = ribs; }
    // the floor: sawdust everywhere but on the polished ice
    if (!slide) lay(f, sheet([h.x0, Y + 0.012, h.z1], [h.x1 - h.x0, 0, 0], [0, 0, h.z0 - h.z1], Math.round((h.x1 - h.x0) / 1.5), Math.round((h.z1 - h.z0) / 1.5)), h.id === 'tunnel' ? 0x5a90b8 : SAW, h.id === 'tunnel' ? BLOCKS : DUST);
    else { const x0 = slide.at[0], x1 = x0 + slide.cols * slide.cell; for (const [a, b] of [[h.x0, x0], [x1, h.x1]]) lay(f, sheet([a, Y + 0.015, h.z1], [b - a, 0, 0], [0, 0, h.z0 - h.z1], Math.max(2, Math.round((b - a) / 1.4)), Math.round((h.z1 - h.z0) / 1.4)), SAW, DUST); }
    // shelves: oak, up to where the vault begins, with a jar every STEP
    if (big) for (const side of ['n', 's', 'w', 'e']) for (const q of runs[side]) {
      if (h.id === 'hall3' && side === 'w') continue; const ends = q.ns ? 0.36 : 0.12, a = q.a + ends, b = q.b - ends, len = b - a; if (len < 1) continue; const depth = q.ns && slide ? 1 : DEEP, D = q.v + q.into * depth, midv = q.v + (q.into * depth) / 2, rows = Math.floor((h.h - 0.2) / RISE), box = (c, wide, high, deep, u, y, o) => (q.ns ? f.box(c, wide, high, deep, u, y, midv, 0, 0, 0, o) : f.box(c, deep, high, wide, midv, y, u, 0, 0, 0, o));
      const p = (u, y) => (q.ns ? [u, y, q.v + q.into * 0.1] : [q.v + q.into * 0.1, y, u]), flip = side === 'n' || side === 'e', cut = Math.max(1, Math.round(len / 2.2)), hi = Y + rows * RISE + 0.24; lay(f, flip ? sheet(p(a, Y), q.ns ? [len, 0, 0] : [0, 0, len], [0, hi - Y, 0], cut, 5) : sheet(p(b, Y), q.ns ? [-len, 0, 0] : [0, 0, -len], [0, hi - Y, 0], cut, 5), 0x2c2434, BEHIND);
      for (let k = 0; k <= cut; k++) box(OAK, 0.13, hi - Y, depth, a + (len * k) / cut, (Y + hi) / 2, k % 2 ? WN : W); for (let j = 0; j <= rows; j++) for (let k = 0; k < cut; k++) box(j % 3 === 2 ? 0x9a683c : OAK, len / cut + 0.02, 0.06, depth + 0.04, a + (len * (k + 0.5)) / cut, Y + 0.15 + j * RISE, j === rows ? W : WN);
      for (let j = 0; j < rows; j++) for (let u = Math.ceil((a + 0.1) / STEP - 0.5); (u + 0.5) * STEP < b - 0.1; u++) { const s = r(); if (s < 0.05) continue; const at = (u + 0.5) * STEP + (r() - 0.5) * 0.07, dv = D - q.into * (0.18 + r() * 0.1); jars.push(q.ns ? [at, Y + 0.18 + j * RISE, dv, 0.95 + r() * 0.3, r(), r() < 0.05 ? 1 : 0] : [dv, Y + 0.18 + j * RISE, at, 0.95 + r() * 0.3, r(), r() < 0.05 ? 1 : 0]); }
      phys?.box?.(q.ns ? { x: (a + b) / 2, z: midv, hx: len / 2, hz: depth / 2, y0: Y - 2, y1: hi, cam: true, surface: 'wood' } : { x: midv, z: (a + b) / 2, hx: depth / 2, hz: len / 2, y0: Y - 2, y1: hi, cam: true, surface: 'wood' });
      if (len > 5) { const u = lerp(a, b, 0.3 + r() * 0.4), out = q.v + q.into * (depth + 0.75), inn = q.v + q.into * (depth + 0.06), y1 = Math.min(hi - 0.3, Y + 5.6); if (q.ns ? !slide : true) for (const s of [-0.24, 0.24]) { if (q.ns) f.beam(PLANK, u + s, Y, out, u + s, y1, inn, 0.07, W); else f.beam(PLANK, out, Y, u + s, inn, y1, u + s, 0.07, W); if (s > 0) for (let i = 1; i < 14; i++) { const t = i / 14, o = lerp(out, inn, t), yy = lerp(Y, y1, t); if (q.ns) f.box(OAK, 0.48, 0.04, 0.05, u, yy, o, 0, 0, 0, WN); else f.box(OAK, 0.05, 0.04, 0.48, o, yy, u, 0, 0, 0, WN); } } }
    }
    // lamps, in two rows under the ribs
    if (big) { const [p0, p1] = [h.x0, h.x1], nx = H.ribs, y = Y + (h.id === 'hall1' ? 4.7 : 5.2); for (let i = 0; i < nx; i++) for (const s of h.id === 'hall3' ? [-0.62, 0, 0.62] : [-0.5, 0.5]) { const x = lerp(p0, p1, (i + 0.5) / nx), z = V.mid + s * V.half; lamp(H, x, y + (r() - 0.5) * 0.3, z, V.at(z), 1.15); } }
    if (slide) { const q = (kit.slides[slide.id] = buildFloor(store, H, slide)), e = kit.place?.slides?.find((s) => s.id === slide.id); if (e) Object.assign(e, q); }
  }
  ways(store); goods(store); tunnel(store); guard(store); last(store);

  for (const id in halls) { const H = halls[id]; H.bake(mat); if (H.jars.length) { const j = createJars(U, H.jars, Y); H.group.add(j.mesh); if (H.slide) H.group.add(j.mirror); H.count = H.jars.length; } group.add(H.group); }
  hung.lamps = [{ x: 0, y: 0, z: 0, k: 0 }]; group.add(hung.bake(coldMaterial(U, { key: 'hung', more: 'outc += q * vec3(.9, .5, .2) * .5; ' + nearFade('6.', '3.4') }))); { const m = lines.build(); m.name = 'store_ropes'; group.add(m); const s = signs.build(U); if (s) group.add(s); }
  group.add(lampGlow(U, halos));
  // blasting: the jars rattle and the vault lets go of a little frost
  U.uBoom ||= { value: 0 }; { const n = 260, P = new Float32Array(n * 3), V = Array.from({ length: n }, () => [r() - 0.5, r(), r() - 0.5, 0.8 + r()]), g = new THREE.BufferGeometry(), m = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xcfe8f8, size: 0.07, transparent: true, opacity: 0.8, depthWrite: false })); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); m.frustumCulled = false; m.visible = false; m.name = 'frost'; group.add(m); let age = 9; const o = new THREE.Vector3();
    kit.on?.('boom', (on) => { if (!on) return; age = 0; o.copy(U.uPlayer.value); m.visible = true; }); tick.push((dt) => { if (age > 5) { m.visible = false; U.uBoom.value = 0; return; } age += dt; U.uBoom.value = Math.exp(-age * 1.7); V.forEach(([a, b, c, v], i) => { P[i * 3] = o.x + a * 22; P[i * 3 + 1] = Math.max(Y + 0.02, Y + 10 + b * 4 - v * 3.2 * age - age * age); P[i * 3 + 2] = o.z + c * 18; }); g.attributes.position.needsUpdate = true; m.material.opacity = 0.8 * clamp((5 - age) / 1.5); }); }
  const inside = (kit.inStore = (p) => inStore(p.x, p.z, p.y)), ajar = [['backdoor', 45, -75], ['wayout', 54, -75]], eye = new THREE.Vector3(), exits = DOORS.filter((d) => d.out).map((d) => new THREE.Box3(new THREE.Vector3(d.x0, Y, d.z1 - 5), new THREE.Vector3(d.x1, Y + 3.4, d.z1))), F = new THREE.Frustum(), VP = new THREE.Matrix4(); kit.store = store;
  /** Can the lens, in here, look out of a door that stands open? Only from the two rooms behind them, and only towards them. */
  const looksOut = (cam) => { if (eye.x < 40.5) return false; F.setFromProjectionMatrix(VP.multiplyMatrices(cam.projectionMatrix, VP.copy(cam.matrixWorld).invert())); return exits.some((b, i) => kit.gates[ajar[i][0]].open && F.intersectsBox(b)); };
  kit.tickers.push((dt, t, dark, p, cam) => {
    cam.getWorldPosition(eye); const mine = inside(p) && !kit.place?.state.up, lens = inside(eye) && !kit.place?.state.up, peep = !kit.place?.state.up && ajar.some(([id, x, z]) => kit.gates[id].open && Math.hypot(eye.x - x, eye.z - z) < 17) && (!lens || looksOut(cam)), on = (group.visible = mine || lens || peep); store.shut = mine && lens && !peep; if (kit.outdoors) kit.outdoors.visible = !(mine && lens) || peep; if (!on) return;
    // the shelves whisper, the wall breathes (js/audio/rime.js)
    if (mine) { const sound = kit.G.audio, h = HALLS.find((q) => p.x > q.x0 && p.x < q.x1 && p.z > q.z0 && p.z < q.z1), deep = h?.id.startsWith('hall') ? clamp(1.15 - Math.min(p.z - h.z0, h.z1 - p.z, p.x - h.x0, h.id === 'hall3' ? 99 : h.x1 - p.x) / 7, 0.25) : 0, fur = clamp(1 - (p.x - FUR.x) / 26) * (h?.id === 'hall3'); if (deep) sound?.loop?.('whispers', { near: deep }); if (fur) sound?.loop?.('hillbreath', { near: fur, up: 0 }); }
    for (const id in halls) halls[id].group.visible = halls[id].box.distanceToPoint(eye) < (lens ? 12 : { storeRoom: 22, guardRoom: 31 }[id] || 8); /* from outside only the room behind the door, for as long as one can look in */ for (const g of tick) g(dt, t, p, eye);
  });
  return store;
}

/** Light round the flames, and the flames themselves: one draw call, two with their reflection under the polished floors. */
function lampGlow(U, list) {
  const q = new THREE.PlaneGeometry(1, 1), g = new THREE.InstancedBufferGeometry(); g.index = q.index; g.setAttribute('position', q.attributes.position); const all = [...list, ...list.filter((l) => SLIDES.some((s) => l[0] > s.at[0] && l[0] < s.at[0] + s.cols * s.cell)).map(([x, y, z, s]) => [x, 2 * Y - y, z, s, 1])]; g.setAttribute('aAt', new THREE.InstancedBufferAttribute(new Float32Array(all.flatMap((l) => l.slice(0, 3))), 3)); g.setAttribute('aS', new THREE.InstancedBufferAttribute(new Float32Array(all.flatMap((l) => [l[3], l[4]])), 2)); g.instanceCount = all.length;
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uTime: U.uTime }, vertexShader: 'attribute vec3 aAt; attribute vec2 aS; uniform float uTime; varying vec2 vQ; varying float vK, vM; void main() { vQ = position.xy; vM = aS.y; vK = .92 + .08 * sin(uTime * 7. + aAt.x * 3.) * sin(uTime * 3.1 + aAt.z); vec4 mv = viewMatrix * vec4(aAt, 1.); mv.xy += position.xy * 3.4 * aS.x; vK *= smoothstep(3.4, 6., -mv.z); mv.z += .3; gl_Position = projectionMatrix * mv; }', fragmentShader: 'varying vec2 vQ; varying float vK, vM; void main() { float d = length(vQ) * 2., e = length(vQ * vec2(1.6, 1.)) * 3.4; float mir = step(.5, vM) * step(vM, 1.5); vec3 c = vec3(1., .56, .20) * (.30 * pow(max(0., 1. - d), 2.2) + .045 * smoothstep(.62, .56, d)) + mix(vec3(1., .86, .55) * 1.2, vec3(1., .6, .25), mir * .6) * smoothstep(.26, .20, e); gl_FragColor = vec4(c * vK * mix(1., .55, mir), 1.);\n#include <colorspace_fragment>\n}' })); m.frustumCulled = false; m.renderOrder = 6; m.name = 'store_lamps'; return m;
}

/** Between the rooms: short passages, a frame of oak round each, and doors that go up into the ice. */
function ways(S) {
  const { halls, kit, mat } = S, outer = (draw) => { const B = new kit.Plain(), g = new THREE.Group(); draw(B.frame(0, 0, 0)); g.add(...B.bake()); return g; };      // outer: in the light of the day
  for (const d of DOORS) {
    const X = d.id.startsWith('to hall'), H = { backdoor: 'storeRoom', 'to hall1': 'storeRoom', 'to hall2': 'hall1', 'to hall3': 'hall2', 'to the tunnel': 'hall3', 'to the guard': 'guardRoom', wayout: 'guardRoom' }[d.id], f = halls[H].f, h = DOOR_H, out = d.id === 'backdoor' || d.id === 'wayout';
    const a0 = X ? d.x0 : d.z0, a1 = X ? d.x1 : d.z1, b0 = X ? d.z0 : d.x0, b1 = X ? d.z1 : d.x1, P = (a, y, b) => (X ? [a, y, b] : [b, y, a]), v = (da, dy, db) => (X ? [da, dy, db] : [db, dy, da]), n = Math.max(1, Math.round((a1 - a0) / 1.5)), L = a1 - a0, w = b1 - b0;
    // floor, two walls, ceiling; each facing in
    lay(f, X ? sheet(P(a0, Y + 0.03, b1), v(L, 0, 0), v(0, 0, -w), n, 2) : sheet(P(a1, Y + 0.03, b0), v(0, 0, w), v(-L, 0, 0), 2, n), SAW, DUST);
    lay(f, X ? sheet(P(a0, Y, b0), v(L, 0, 0), [0, h, 0], n, 2) : sheet(P(a1, Y, b0), v(-L, 0, 0), [0, h, 0], n, 2), ICE, BLOCKS); lay(f, X ? sheet(P(a1, Y, b1), v(-L, 0, 0), [0, h, 0], n, 2) : sheet(P(a0, Y, b1), v(L, 0, 0), [0, h, 0], n, 2), ICE, BLOCKS); lay(f, X ? sheet(P(a0, Y + h, b0), v(L, 0, 0), v(0, 0, w), n, 1) : sheet(P(a0, Y + h, b1), v(L, 0, 0), v(0, 0, -w), n, 1), ICE, BLOCKS);
    for (const e of out ? [a0 + 0.2] : [a0 + 0.1, a1 - 0.1]) for (const s of [0, 1]) { const b = s ? b1 - 0.12 : b0 + 0.12; f.box(OAK, X ? 0.4 : 0.26, h, X ? 0.26 : 0.4, ...P(e, Y + h / 2, b), 0, 0, 0, W); { const [x, , z] = P(e, 0, b); kit.phys?.box?.({ x, z, hx: X ? 0.3 : 0.17, hz: X ? 0.17 : 0.3, y0: Y - 1, y1: Y + h, cam: true, surface: 'wood' }); } if (!s) f.box(OAK, X ? 0.46 : w + 0.3, 0.34, X ? w + 0.3 : 0.46, ...P(e, Y + h - 0.1, (b0 + b1) / 2), 0, 0, 0, W); }
    kit.phys?.box?.({ x: (d.x0 + d.x1) / 2, z: (d.z0 + d.z1) / 2, hx: (d.x1 - d.x0) / 2 + (X ? 0.4 : 1), hz: (d.z1 - d.z0) / 2 + (X ? 1 : 0.4), y0: Y + h - 0.3, y1: Y + 12, cam: true, ghost: true });      // the lens stays under the lintel
    if (!out) { const [x, y, z] = P((a0 + a1) / 2, Y + 2.5, (b0 + b1) / 2); halls[H].lamps.push({ x, y, z, k: 0.5 }); }      // light, but no lamp: it would hang before the lens
    if (d.gate) {      // a door of planks with brass bands and a round hole in it, like the penny's. It goes up
      const along = X ? d.at[0] : d.at[1], g = (out && kit.Plain ? outer : (draw) => thing(mat, draw, 0.55))((m) => { const q = X ? m.sub(0, 0, 0, PI / 2) : m; for (let i = 0; i < 6; i++) q.box(i % 2 ? PLANK : 0x96622f, w / 6 - 0.02, h, 0.16, -w / 2 + (w * (i + 0.5)) / 6, h / 2, 0, 0, 0, 0, W); for (const y of [0.45, h - 0.45]) q.box(BRASS, w, 0.2, 0.22, 0, y, 0, 0, 0, 0, M); q.add(geo.ring(20, 0.16), BRASS, 0, h * 0.54, 0, 0, 0, 0, 0.5, 0.5, 0.9, M); q.cyl(0x20283a, 0.4, 0.2, 0, h * 0.54, 0, PI / 2, 0, 0, { ink: false, n: 18 }); q.cyl(BRASS, 0.2, 0.24, 0, h * 0.54, 0, PI / 2, 0, 0, { ...M, n: 16 }); for (const s of [-1, 1]) q.add(geo.ring(10, 0.2), IRON, s * w * 0.32, 1.1, 0.14, 0, 0, 0, 0.13, 0.13, 0.13, M); }); g.position.set(...P(along, Y, (b0 + b1) / 2)); g.name = 'gate_' + d.gate; (out ? kit.hill || kit.group : S.group).add(g);
      let want = 0, k = 0; kit.gates[d.gate] = { get open() { return want > 0; }, set(o, now) { want = o ? 1 : 0; if (now) { k = want; g.position.y = Y + k * (h - 0.25); } } }; (out ? kit.tickers : S.tick).push((dt) => { if (k === want) return; k = clamp(k + Math.sign(want - k) * dt / 1.4); g.position.y = Y + k * k * (3 - 2 * k) * (h - 0.25); }); 
    }
  }
}

/** The room where the goods come in: a counter, scales, coats, and the sledge everything comes on. */
function goods(S) {
  const { halls, crate, barrel, sack, signs } = S, H = halls.storeRoom, f = H.f, h = H.room; S.lamp(H, 45, Y + 3.7, -83, H.vault.top, 1.2);
  { const c = f.sub(42.6, Y, -80.6); c.box(PLANK, 0.8, 1.0, 2.2, 0, 0.5, 0, 0, 0, 0, W); c.box(OAK2, 0.96, 0.1, 2.36, 0, 1.03, 0, 0, 0, 0, W); c.box(0xf0e2bc, 0.4, 0.05, 0.56, 0.05, 1.1, 0.4, 0, 0.2, 0, NO); c.cyl(BRASS, 0.12, 0.05, 0, 1.11, -0.5, 0, 0, 0, M); c.cyl(BRASS, 0.03, 0.42, 0, 1.3, -0.5, 0, 0, 0, MN); c.box(BRASS, 0.05, 0.04, 0.6, 0, 1.5, -0.5, 0.12, 0, 0, MN); for (const s of [-1, 1]) c.cyl(BRASS, 0.13, 0.03, 0, 1.24 - s * 0.03, -0.5 + s * 0.28, 0, 0, 0, M); }
  sledge(f.sub(46.9, Y, -85.4, PI / 2), S, true); S.block(46.9, -85.4, 1.4, 0.65, 1.2); S.block(42.6, -80.6, 0.5, 1.2, 1.1); for (const [x, z] of [[48.2, -84.4], [47.7, -83.9]]) sack(f, x, z); crate(f, 41.7, Y, -86.4, 0.9, 0.1); crate(f, 41.7, Y + 0.72, -86.4, 0.66, 0.4, 0x9a6a3a); barrel(f, 48.4, -81.6); barrel(f, 48.3, -79.8);
  for (let i = 0; i < 4; i++) { const g = f.sub(48.78, Y + 1.75, -83.1 + i * 0.5, -PI / 2); g.box(BRASS, 0.05, 0.05, 0.12, 0, 0.12, 0.05, 0, 0, 0, MN); if (i !== 2) { g.cyl(MUSTARD, 0.27, 0.95, 0, -0.42, 0.13, 0, 0, 0, { n: 8, taper: 0.62 }); for (const s of [-1, 1]) g.beam(MUSTARD, s * 0.17, 0, 0.13, s * 0.27, -0.58, 0.17, 0.11, {}); for (let k = 0; k < 3; k++) g.ball(BRASS, 0.025, 0.025, 0.025, 0, -0.2 - k * 0.2, 0.36, MN); g.cyl(0x2e2a33, 0.17, 0.03, 0, 0.14, 0.12, 0, 0, 0, { n: 12 }); g.add(geo.ring(12, 0.62), 0x2e2a33, 0, 0.23, 0.12, 0, 0, 0, 0.09, 0.09, 0.16, {}); } }
  signs.add('GOODS IN', 45, Y + DOOR_H + 0.5, h.z1 - 0.06, PI, 1.9, 0.42); signs.add('NO LISTENING', 41.06, Y + 2.1, -82, PI / 2, 1.5, 0.36, 'red');
}
/** The goods sledge: runners shod with brass, crates of jars under a net. */
function sledge(g, S, full) {
  for (const s of [-1, 1]) { g.box(OAK, 0.1, 0.14, 2.5, s * 0.52, 0.12, 0, 0, 0, 0, W); g.box(BRASS, 0.12, 0.04, 2.6, s * 0.52, 0.03, 0, 0, 0, 0, MN); g.beam(OAK, s * 0.52, 0.12, 1.25, s * 0.52, 0.62, 1.62, 0.1, W); for (const z of [-0.8, 0, 0.8]) g.box(OAK, 0.08, 0.26, 0.1, s * 0.5, 0.3, z, 0, 0, 0, WN); } g.box(PLANK, 1.24, 0.08, 2.3, 0, 0.44, 0, 0, 0, 0, W); g.beam(OAK, -0.52, 0.6, 1.6, 0.52, 0.6, 1.6, 0.09, W);
  if (full) { S.crate(g, -0.1, 0.48, -0.6, 0.9, 0.06); S.crate(g, 0.12, 0.48, 0.42, 0.82, -0.12, 0x9a6a3a); S.crate(g, 0, 1.2, -0.5, 0.6, 0.3); }
}

/** From the last hall right through the hill to the guard room: a street of ice for the sledge, props, a string of lamps. */
function tunnel(S) {
  const { halls, crate } = S, H = halls.tunnel, h = H.room, f = H.f, z = (h.z0 + h.z1) / 2;
  for (let x = h.x0 + 4, i = 0; x < h.x1 - 2; x += 6.4, i++) { for (const s of [-1, 1]) f.box(OAK, 0.26, h.h, 0.26, x, Y + h.h / 2, z + s * 1.86, 0, 0, 0, W); f.box(OAK, 0.3, 0.3, 4, x, Y + h.h - 0.05, z, 0, 0, 0, W); S.lamp(H, x + 0.5, Y + h.h - 0.75, z + (i % 2 ? 1.3 : -1.3), Y + h.h, 0.8); }
  crate(f, 10, Y, z - 1.5, 0.8, 0.2); crate(f, -20, Y, z + 1.5, 0.8, 0.1); crate(f, -19.8, Y + 0.64, z + 1.5, 0.6, 0.5); crate(f, 30, Y, z + 1.5, 0.9, 0.2);
}

/** The guard room: a bench, a stove nobody has lit, eleven bowler hats, every one with a hole right through it. */
function guard(S) {
  const { halls, signs, barrel } = S, H = halls.guardRoom, h = H.room, f = H.f; for (const [x, z] of [[55, -96.6], [59.4, -92]]) S.lamp(H, x, Y + 3.7, z, H.vault.at(H.vault.alongX ? z : x), 1.15);
  const g = f.sub(h.x1 - 0.3, Y, -94, -PI / 2); g.box(PLANK, 5.6, 0.14, 0.3, 0, 1.9, 0.1, 0, 0, 0, W); for (let i = 0; i < 11; i++) { const x = -2.5 + i * 0.5, k = g.sub(x, 1.98, 0.14, (i * 7) % 5 * 0.1); if (i === 7) continue; k.cyl(0x2e2a33, 0.17, 0.025, 0, 0.01, 0, 0, 0, 0, { n: 12 }); k.add(geo.ring(12, 0.62), 0x2e2a33, 0, 0.1, 0, 0, 0, 0, 0.09, 0.09, 0.16, {}); k.add(geo.ring(12, 0.2), MUSTARD, 0, 0.1, 0.03, 0, 0, 0, 0.058, 0.058, 0.1, NO); }
  f.box(PLANK, 0.5, 0.1, 2.6, 62.4, Y + 0.5, -97.2, 0, 0, 0, W); for (const q of [-1, 1]) f.box(OAK, 0.4, 0.48, 0.1, 62.4, Y + 0.24, -97.2 + q * 1.1, 0, 0, 0, WN); S.block(62.4, -97.2, 0.3, 1.3, 0.5); S.drum(61.8, -89.6, 0.46, 1.2); const s = f.sub(61.8, Y, -89.6); s.cyl(IRON, 0.42, 0.9, 0, 0.62, 0, 0, 0, 0, { ...M, n: 12 }); s.cyl(IRON, 0.5, 0.08, 0, 1.1, 0, 0, 0, 0, { ...M, n: 12 }); s.cyl(IRON, 0.11, 3.6, 0, 2.9, -0.1, 0, 0, 0, MN); s.box(0x1a1d28, 0.34, 0.26, 0.06, 0, 0.6, 0.41, 0, 0, 0, NO); for (let i = 0; i < 3; i++) s.box(IRON, 0.08, 0.2, 0.08, Math.cos(i * 2.1) * 0.3, 0.1, Math.sin(i * 2.1) * 0.3, 0, 0, 0, NO);
  signs.add('WAY OUT', 53.5, Y + DOOR_H + 0.5, h.z1 - 0.06, PI, 1.7, 0.42); signs.add('PLEASE BE POLITE', h.x0 + 0.06, Y + 2.2, -93, PI / 2, 2, 0.36, 'red'); barrel(f, 51.8, -89.2);
}

/** The far end of the last hall: the order book, the rung on its hook, shelf nine, and what they are blasting at. */
function last(S) {
  const { halls, kit, mat, U, signs, crate, barrel, r } = S, H = halls.hall3, f = H.f, spots = (kit.spots ||= {}), at = (p, y, ry = 0) => Object.assign(new THREE.Vector3(p.x, y, p.z), { ry });
  // the order book, on a stand of its own, under its own lamp
  { const p = PLACES.orderBook, d = 1.15, x = p.x + Math.sin(p.ry) * d, z = p.z + Math.cos(p.ry) * d, g = f.sub(x, Y, z, p.ry + PI); S.drum(x, z, 0.6, 1.3); g.box(OAK2, 1.5, 0.16, 0.9, 0, 0.08, 0, 0, 0, 0, W); g.box(OAK, 0.3, 0.95, 0.3, 0, 0.6, 0, 0, 0, 0, W); g.box(OAK, 1.5, 0.08, 1.0, 0, 1.12, 0, 0.42, 0, 0, W); g.box(0x7c2f34, 1.42, 0.1, 0.92, 0, 1.2, 0, 0.42, 0, 0); g.box(0xf2e6c4, 1.3, 0.09, 0.84, 0, 1.25, 0, 0.42, 0, 0, NO); spots.bookAt = at({ x, z }, Y + 1.3, p.ry); signs.page(x, Y + 1.31, z, p.ry + PI, 0.42, 1.28, 0.82); S.lamp(H, x, Y + 3.1, z - 0.3, H.vault.at(z), 0.9); }
  // shelf nine
  { const p = PLACES.shelfNine; signs.add('9', p.x, Y + 2.75, H.room.z1 - 1.06, PI, 0.62, 0.62); for (let i = 0; i < 6; i++) if (i !== 2) signs.add(String([7, 8, 9, 10, 11, 12][i]), -48.6 + i * 1.8 - 0.0, Y + 2.75, H.room.z1 - 1.06, PI, 0.5, 0.5); const j = jar(U, 0xffb03a); j.group.position.set(p.x, Y + 0.19 + 2 * RISE, H.room.z1 - 0.84); j.group.scale.setScalar(1.5); H.jars = H.jars.filter(([x, y, z]) => !(Math.abs(x - p.x) < 0.42 && z > H.room.z1 - 1.2 && y > Y + 1 && y < Y + 1.8)); S.group.add(j.group); kit.on?.('nine', (on) => { j.group.visible = !!on; }); S.tick.push((dt, t) => j.update(t)); spots.thoroldJar = at(j.group.position, Y + 1.6); }
  // the ice rhyme: a small table of its own, a cloth, a ribbon round the jar
  { const p = PLACES.jarRhyme, x = p.x + Math.sin(p.ry) * 1, z = p.z + Math.cos(p.ry) * 1, g = f.sub(x, Y, z); S.drum(x, z, 0.32, 1.4); g.cyl(OAK, 0.34, 0.06, 0, 0.98, 0, 0, 0, 0, { ...W, n: 14 }); g.cyl(OAK2, 0.07, 0.95, 0, 0.5, 0, 0, 0, 0, W); g.cyl(OAK2, 0.28, 0.08, 0, 0.04, 0, 0, 0, 0, { ...W, n: 10 }); g.cyl(0x9c3a44, 0.36, 0.03, 0, 1.02, 0, 0, 0, 0, { n: 14 }); const j = jar(U, 0x8fe6ff); j.group.position.set(x, Y + 1.035, z); j.group.scale.setScalar(1.6); S.group.add(j.group); kit.on?.('rhyme', (on) => { j.group.visible = !!on; }); S.tick.push((dt, t) => j.update(t + 2)); spots.rhymeJar = at({ x, z }, Y + 1.3); H.lamps.push({ x, y: Y + 1.9, z, k: 0.5 }); }
  // the first rung of the Moon Ladder: a plain thing, worn hollow in the middle by one pair of boots, and it shines a little
  { const p = PLACES.rungHook, x = p.x + Math.sin(p.ry) * 1.1, z = p.z + Math.cos(p.ry) * 1.1, top = H.vault.at(z), y = Y + 2.15; f.beam(ROPE, x, y + 0.75, z, x, top, z, 0.05, WN); f.cyl(IRON, 0.05, 0.3, x, y + 0.62, z, 0, 0, 0, MN); f.add(geo.ring(12, 0.2), IRON, x, y + 0.34, z, 0, p.ry, 0, 0.17, 0.17, 0.2, M);
    const g = thing(new THREE.MeshToonMaterial({ vertexColors: true, emissive: 0x8fa8d8, emissiveIntensity: 0.35 }), (m) => { for (let i = 0; i < 7; i++) { const a = (i - 3) / 3.5, q = 0.075 - 0.02 * Math.exp(-a * a * 9); m.cyl([0xe8eefc, 0xd6e0f6][i % 2], q, 0.19, a * 0.66 + 0.0, -0.012 * Math.exp(-a * a * 9), 0, 0, 0, PI / 2, { n: 8, ink: true }); } for (const s of [-1, 1]) m.cyl(0xb7c4e4, 0.055, 0.14, s * 0.72, 0, 0, 0, 0, PI / 2, { n: 6 }); m.box(0xf0e2bc, 0.22, 0.13, 0.012, 0.36, -0.24, 0, 0, 0, 0.12); m.beam(ROPE, 0.32, 0.08, 0, 0.34, -0.18, 0, 0.012, NO); }); g.position.set(x, y + 0.12, z); g.rotation.y = p.ry; S.group.add(g); kit.on?.('rung', (on) => { g.visible = !!on; }); S.tick.push((dt, t) => { g.rotation.z = 0.05 * Math.sin(t * 0.8); g.rotation.y = p.ry + 0.25 * Math.sin(t * 0.33); }); spots.rungAt = at({ x, z }, y + 0.1); g.add(glow(0x9fc4ff, 1.6)); }
  // blasting: barrels, rubble, a drill, and the warning that nobody read
  for (const [x, z, s] of [[-47.4, -78.8, 1], [-46.6, -78.2, 0.8], [-48.6, -94.6, 1.1], [-47.2, -95.8, 0.8], [-49, -77.6, 1.2], [-48.8, -80.2, 0.6]]) f.rock(ICE2, 'slab', (x * -3) | 0, 0.9 * s, 0.7 * s, 0.8 * s, x, Y + 0.24 * s, z, r() * 0.4, r() * 6, r() * 0.4, { paint: BLOCKS }); barrel(f, -43.8, -96.5, 0xb0402f); barrel(f, -44.6, -96.5, 0xb0402f); barrel(f, -44.2, -95.8, 0xb0402f); signs.add('BLASTING DAILY', -45.4, Y + 2.1, -96.94, 0, 2.1, 0.46, 'red');
  kit.fur = buildFur(S, H, FUR); void light; void RIME; void SNOW;
}
