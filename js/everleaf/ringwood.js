// The Ringwood: three halls, one over the other, sawn out of the living heart of the Eldest, with shelves cut into its wall and thousands of goodbyes on them; the stairs between them; the company's door in the bark. The jar room on top is js/everleaf/jarroom.js.
// buildRingwood(kit) hands over: kit.ringwood (all below); kit.inTree(p); kit.treeShut: you are in there, nothing outside can be seen (js/everleaf/index.js hides the land); kit.gates { eldest, ring2, ring3, jarroom, crown }
//   kit.rings [{ id, at, opens, draw }] for world.rings (js/core/rings.js turns them): draw = { set(f, angle), cap(c, turned), light(f, k), beam(metres), open(k) }, angles as in layout.js
//   kit.show 'jar9' true|false   Clemency's own jar on its stand          points jar9At, bookAt   the things themselves, to look at
import * as THREE from 'three';
import { HALLS, HALLSTAIR as S, RINGS, DOORS, PLACES, ELDEST, NIL, inTree } from './layout.js';
import { rng, lerp, clamp, nearFade } from '../world/util.js';
import { lay, thing } from '../rime/cold.js';
import { createJars, jar } from '../rime/jars.js';
import { createSigns } from '../rime/boards.js';
import { pieces } from '../core/rings.js';
import { BARK, HULL } from './kit.js';
import { sign } from './parts.js';
import { oakMaterial, cutInk, skin, round, Hall, LIVING, SAWN, BEHIND, YEARS, METAL, GOLD, STEP, RISE, SHELF, MID } from './oak.js';

const TAU = Math.PI * 2, NO = { ink: false }, W = { paint: SAWN }, WN = { paint: SAWN, ink: false }, M = { paint: METAL }, MN = { paint: METAL, ink: false }, G = { paint: GOLD, ink: false }, BRASS = 0xe0a63c, DARK = 0x4a2a22, ROPE = 0xc0a070, IRON = 0x3a3440, BAY = TAU / 12, ROWS = 11;
export const BASE = 0.55, TOP = BASE + ROWS * RISE;
/** living wood, ribs, floor, planks of each hall: honey, cherry, walnut; the jar room is ash. And what is written over the shelves, bay by bay, from the west outward. */
export const TONE = { ring1: [0xb0703c, 0x9a5a34, 0xd29a58, 0xa8703e], ring2: [0x9a4a36, 0x7e3a34, 0xc47850, 0x96502e], ring3: [0x6c4a62, 0x54384e, 0xa87c74, 0x7a4e40], jarroom: [0xa87a3c, 0x8a5c30, 0xd0a862, 0x9a6a38] };
const SAYS = { ring1: ['SEE YOU', 'MIND HOW YOU GO', 'SAFE HOME', 'TA-RA', 'BYE FOR NOW', 'WRITE TO US'], ring2: ['ON THE QUAY', 'FIRST DAY OF SCHOOL', 'AT THE GATE', 'LAST DAY OF SUMMER', 'MOVING HOUSE', 'TO A DOG'], ring3: ['ONLY WAVED', 'A HAND ON A SHOULDER', 'NEVER SAID', 'FROM A WINDOW', 'TOO LATE', 'NOT YET'] }, ORDER = [6, 5, 7, 4, 8, 3];
/** What the jars of a hall mostly shine like: amber; coral; dusk, for the ones nobody said; gold. */
const TINT = { ring1: 0xffb23e, ring2: 0xff8058, ring3: 0x8a9cff, jarroom: 0xffcf6a };
/** The colours of the rings, from outside in. A capstan wears the colours of those it turns. */
const RINGHUE = [0, 0x2fb8a6, 0xe8604a, 0xf4c648, 0x8f7ad8];

const { at, wall, back, floor, ceiling } = round(MID);
/** How high the stair is at angle a, over the floor it starts from; null beside it. */
const UP = 14.7, stairY = (a) => (a < S.a0 || a > S.a1 ? null : ((a - S.a0) / (S.a1 - S.a0)) * UP), wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
/** The way something on the wall at angle a looks: at the middle. */
const inward = (a) => Math.atan2(-Math.cos(a), -Math.sin(a));

export function buildRingwood(kit) {
  const { U } = kit, group = new THREE.Group(), r = rng(66), signs = createSigns(2048), halls = {}, hung = new Hall('lamps', null), T = { kit, U, group, r, signs, halls, hung, tick: [], halos: [], movers: [], gold: { value: 0 } }; group.name = 'ringwood'; group.visible = false; kit.group.add(group); kit.gates ||= {}; kit.spots ||= {}; kit.rings = []; kit.ringwood = T; U.uFull ||= { value: 1 };
  T.block = (x, z, hx, hz, y, h, ry = 0) => kit.phys?.box?.({ x, z, hx, hz, ry, y0: y - 1, y1: y + h, surface: 'wood' }); T.drum = (x, z, q, y, h) => kit.phys?.cyl?.({ x, z, r: q, y0: y - 1, y1: y + h, surface: 'wood' });
  T.lamp = (H, x, y, z, o) => lamp(T, H, x, y, z, o); T.crate = (H, a, q, s, ry, c = H.tone[3], y = 0) => { const [x, , z] = at(a, q, 0), g = H.f.sub(x, H.y + y, z, ry); if (!y) T.block(x, z, s / 2, s / 2, H.y, s * 0.8, ry); g.box(c, s, s * 0.8, s, 0, s * 0.4, 0, 0, 0, 0, W); for (const e of [0.06, 0.74]) g.box(DARK, s * 1.03, s * 0.09, s * 1.03, 0, s * e, 0, 0, 0, 0, WN); };

  HALLS.forEach((h, i) => { const H = (halls[h.id] = new Hall(h.id, null)); Object.assign(H, { y: h.y, tone: TONE[h.id], jars: [], no: i, room: h }); });
  HALLS.slice(0, 3).forEach((h, i) => {
    const H = halls[h.id], f = H.f, Y = h.y, PLANK = H.tone[3]; shell(T, H, { hole: i > 0, roof: h.h, up: true, door: i ? null : DOORS[0] });
    // twelve bays between twelve ribs, and shelves in every one: from the floor, and where the stair climbs, above it and below it
    for (let b = 0; b < 12; b++) shelves(T, H, b, { says: SAYS[h.id][ORDER.indexOf(b)], doorway: !i && b === 3 && DOORS[0] });
    stair(T, H); sluice(T, H, ['ring2', 'ring3', 'jarroom'][i]);
    for (let b = 0; b < 12; b++) { const a = (b + 0.5) * BAY, on = stairY(wrap(a)), low = on !== null && on < 4, [x, y, z] = at(a, 11.7, Y + 3.3 + (low ? on : 0)); lamp(T, H, x, y, z, { arm: a, k: on === null ? 1 : 0.85 }); }
    for (let q = 0; q < 5; q++) { const [x, y, z] = at(q * 1.2566 + 0.3, 4.6, Y + 7.4 + (q % 2) * 0.7); lamp(T, H, x, y, z, { top: Y + h.h, k: 1.25, s: 1.5 }); }
    turning(T, H, RINGS.at[i]);
    // what stands about: crates of empties, a ladder against the shelves
    T.crate(H, 2.2 + i * 0.1, 11.4, 0.9, 0.4); T.crate(H, 2.2 + i * 0.1, 11.4, 0.62, 0.9, 0xb98a50, 0.72); T.crate(H, 2.31 + i * 0.1, 11.2, 0.7, 1.2); if (i !== 1) T.crate(H, -2.14, 11.3, 0.95, 0.2);
    { const a = 3.88 - 0.3 * i, w = 0.26, foot = 11.15, y1 = 5.6; for (const s of [-1, 1]) f.beam(PLANK, ...at(a + (s * w) / 11.5, foot, Y), ...at(a + (s * w) / 12.4, 12.32, Y + y1), 0.08, W); for (let e = 1; e < 14; e++) f.box(PLANK, 0.05, 0.045, w * 2, ...at(a, lerp(foot, 12.32, e / 14), Y + (y1 * e) / 14), 0, -a, 0, WN); }
  });
  door(T);
  // hall two: Clemency's own first goodbye, on a small stand by itself. Hall three: the order book
  { const p = PLACES.jar9, H = halls.ring2, x = p.x + Math.sin(p.ry) * 0.95, z = p.z + Math.cos(p.ry) * 0.95, g = H.f.sub(x, H.y, z); T.drum(x, z, 0.3, H.y, 1.4); g.cyl(0x8a5a34, 0.32, 0.06, 0, 0.98, 0, 0, 0, 0, { ...W, n: 14 }); g.cyl(DARK, 0.07, 0.95, 0, 0.5, 0, 0, 0, 0, W); g.cyl(DARK, 0.26, 0.08, 0, 0.04, 0, 0, 0, 0, { ...W, n: 10 }); g.cyl(0x35615c, 0.35, 0.03, 0, 1.02, 0, 0, 0, 0, { n: 14 });
    const j = jar(U, 0xffd27a); j.group.position.set(x, H.y + 1.035, z); j.group.scale.setScalar(1.6); T.movers.push([H, j.group]); kit.on?.('jar9', (on) => { j.group.visible = !!on; }); T.tick.push((dt, t) => j.update(t)); H.lamps.push({ x, y: H.y + 1.9, z, k: 0.6 }); kit.spots.jar9At = new THREE.Vector3(x, H.y + 1.3, z); }
  { const H = halls.ring3, p = PLACES.orderBook, x = p.x + Math.sin(p.ry) * 1.1, z = p.z + Math.cos(p.ry) * 1.1, Y = H.y, ry = p.ry + Math.PI, g = H.f.sub(x, Y, z, ry); T.drum(x, z, 0.6, Y, 1.3); g.box(DARK, 1.4, 0.14, 0.8, 0, 0.07, 0, 0, 0, 0, W); g.box(0x8a5a34, 0.28, 0.95, 0.28, 0, 0.6, 0, 0, 0, 0, W); g.box(0x8a5a34, 1.5, 0.08, 1, 0, 1.12, 0, 0.42, 0, 0, W); g.box(0x7c2f34, 1.42, 0.1, 0.92, 0, 1.2, 0, 0.42, 0, 0); g.box(0xf2e6c4, 1.3, 0.09, 0.84, 0, 1.25, 0, 0.42, 0, 0, NO); signs.page(x, Y + 1.31, z, ry, 0.42, 1.28, 0.82, bought); H.lamps.push({ x, y: Y + 2.9, z, k: 0.8 }); kit.spots.bookAt = new THREE.Vector3(x, Y + 1.3, z); }
}

/** A brass lantern on a rope from `top`, or on an arm out of the wall at angle `arm`. All of them are one mesh that thins away before the lens. */
function lamp(T, H, x, y, z, { top, arm, k = 1, s = 1 } = {}) {
  H.lamps.push({ x, y: y - 0.2, z, k }); const b = T.hung.f, f = b.sub(x, y, z, 0, 0, 0, s); f.cone(BRASS, 0.3, 0.2, 0, 0.34, 0, 0, 0, 0, { ...MN, n: 8 }); for (const q of [0.23, -0.25]) f.cyl(BRASS, 0.24, 0.05, 0, q, 0, 0, 0, 0, { ...MN, n: 8 }); for (let i = 0; i < 4; i++) f.box(BRASS, 0.03, 0.46, 0.03, Math.cos(i * 1.571 + 0.78) * 0.2, 0, Math.sin(i * 1.571 + 0.78) * 0.2, 0, 0, 0, MN);
  if (top) b.beam(ROPE, x, y + 0.42 * s, z, x, top, z, 0.04, WN); if (arm !== undefined) { const [ax, , az] = at(arm, 12.5, 0); b.beam(IRON, x, y + 0.5 * s, z, ax, y + 0.5 * s, az, 0.06, MN); b.beam(IRON, x, y + 0.5 * s, z, ax, y - 0.4, az, 0.04, MN); } T.halos.push([x, y, z, s * (0.7 + 0.3 * k)]);
}

/** Wall, floor, ceiling and the twelve ribs of a hall. up: another hall lies over it, and its stair comes out there. */
export function shell(T, H, { hole, roof, up, r0 = 8, bend = 9, door = null }) {
  const { r } = T, f = H.f, Y = H.y, [WALL, RIB, FLOOR] = H.tone, L = (g, c, paint) => lay(f, g, c, paint), h0 = S.a1 - S.hole, over = Y + TOP + 0.1;
  if (!hole) L(floor(r0, 12.5, 0, TAU, Y + 0.01, 72, 4), FLOOR, YEARS);      // a gallery of end grain, and in it the hole the last stair comes up through
  else { L(floor(r0, S.ri, 0, TAU, Y + 0.01, 72, Math.max(2, Math.round((S.ri - r0) / 1.4))), FLOOR, YEARS); L(floor(S.ri, 12.5, S.a1, h0 + TAU, Y + 0.01, 60, 2), FLOOR, YEARS); L(back(S.ri, h0, S.a1, Y - 1.3, Y + 0.01, 10, 1), RIB, SAWN); L(skin((u, v) => at(h0, lerp(12.4, S.ri, u), Y - 1.3 + v * 1.3), 2, 1), RIB, SAWN); L(skin((u, v) => at(S.a1, lerp(S.ri, 12.4, u), Y - 1.3 + v * 1.3), 2, 1), RIB, SAWN); }
  { const q = door ? door.w / 2 / 12.4 : 0, a = door ? Math.atan2(door.z - MID[1], door.x - MID[0]) : 0, b = a + q, c = a - q + TAU; L(wall(12.4, b, c, Y, Y + BASE, 72, 1), RIB, LIVING); L(floor(12.38, 12.95, b, c, Y + BASE, 72, 1), RIB, SAWN); } L(wall(12.4, 0, TAU, over, Y + roof + (up ? 1.4 : 0), 72, 5), WALL, LIVING); L(ceiling(12.38, 12.95, 0, TAU, over, 72, 1), RIB, SAWN);
  if (up) { L(ceiling(0, S.ri, 0, TAU, Y + roof, 48, 5), RIB, YEARS); L(ceiling(S.ri, 12.5, S.a1, h0 + TAU, Y + roof, 44, 1), RIB, YEARS); }
  for (let b = 0; b < 12; b++) { // the ribs: roots at the foot, and they bend together under the roof
    const a = (b + 0.5) * BAY, tilt = (r() - 0.5) * 0.03, wob = r() * 9, thin = up && stairY(wrap(a)) !== null, hi = roof - 0.2, path = (v) => { const q = (v - 0.7) / 0.3; return v < 0.7 ? [12.42, (v / 0.7) * bend] : [lerp(12.42, 3.4, 1 - Math.cos(q * 1.5708)), bend + Math.sin(q * 1.5708) * (hi - bend)]; };
    f.add(skin((u, v) => { const [q, y] = path(clamp(v)), k = 1 - clamp(v), w = 0.34 + 0.5 * k ** 9 + 0.12 * k, d = 0.3 + (thin ? 0 : 0.34) * k ** 9, ph = (u - 0.5) * Math.PI, bump = 1 + 0.14 * Math.sin(ph * 5 + y * 0.6 + wob) + 0.05 * Math.sin(y * 2.1 + wob), e = (clamp((v - 0.7) / 0.3)) * 1.5708, out = d * Math.cos(ph) * bump, side = w * Math.sin(ph) * bump, p = at(a + tilt * Math.sin(y * 0.3), q - out * Math.cos(e), Y + y - 0.02 - out * Math.sin(e)); return [p[0] - Math.sin(a) * side, p[1], p[2] + Math.cos(a) * side]; }, 7, 18), RIB, 0, 0, 0, 0, 0, 0, 1, 1, 1, { ao: 0, paint: LIVING });
  }
  f.sub(MID[0], Y + roof, MID[1]).cyl(RIB, 3.5, 0.5, 0, -0.2, 0, Math.PI, 0, 0, { n: 24, taper: 0.7, paint: YEARS, ao: 0 });
}

/** One bay of shelves, its jars, and the word over them. crowd: how many of the places are taken. doorway: there is a way through in the middle of it. */
export function shelves(T, H, b, { says, doorway, crowd = 0.94 } = {}) {
  const { r } = T, f = H.f, Y = H.y, [, RIB, , PLANK] = H.tone, a = b * BAY, half = BAY / 2 - 0.02, L = (g, c, paint) => lay(f, g, c, paint), door = doorway ? 1.95 / 12.4 : 0;
  const free = (q, y) => { const on = H.no < 3 ? stairY(wrap(q)) : null; return on === null || y > on + 0.55 || y + RISE < on - 0.5; };
  for (const [p, q, y] of doorway ? [[-BAY / 2, -doorway.w / 25.9, BASE], [doorway.w / 25.9, BAY / 2, BASE], [-doorway.w / 25.9, doorway.w / 25.9, doorway.h]] : [[-BAY / 2, BAY / 2, BASE]]) L(wall(12.95, a + p, a + q, Y + y, Y + TOP + 0.1, 5, 6), TINT[H.room.id], BEHIND);      // through a door one sees what is behind it, not more jars
  for (let j = 0; j < ROWS; j++) {
    const y = Y + BASE + 0.02 + j * RISE, gap = door && j < 6; for (const [p, q] of gap ? [[a - half, a - door], [a + door, a + half]] : [[a - half, a + half]]) { const n = Math.max(1, Math.round((q - p) / 0.13)); if (j) { L(wall(12.4, p, q, y - 0.06, y, n, 1), j % 3 === 2 ? 0xc08a50 : PLANK, SAWN); L(ceiling(12.4, 12.95, p, q, y - 0.06, n, 1), DARK, SAWN); } L(floor(12.4, 12.95, p, q, y, n, 1), PLANK, SAWN); }
    for (let u = Math.ceil(((a - half) * SHELF) / STEP + 0.05); (u + 0.5) * STEP < (a + half) * SHELF - 0.12; u++) { const q = ((u + 0.5) * STEP) / SHELF, s = r(); if (s > crowd || !free(q, j * RISE + BASE) || (gap && Math.abs(q - a) < door + 0.02)) continue; const [x, , z] = at(q + (r() - 0.5) * 0.006, SHELF + (r() - 0.5) * 0.14, 0); H.jars.push([x, y, z, 1.02 + r() * 0.34, r(), r() < 0.05 ? 1 : 0]); }
  }
  for (const s of [-1, 1]) if (!door) { const q = a + (s * half) / 3, [x, , z] = at(q, 12.66, 0); f.box(PLANK, 0.52, TOP - BASE, 0.07, x, Y + (TOP + BASE) / 2, z, 0, -q, 0, WN); }
  if (says) { const [x, , z] = at(a, 12.34, 0); T.signs.add(says, x, doorway ? Y + doorway.h + 0.32 : Y + BASE + 3 * RISE - 0.02, z, inward(a), Math.min(3.6, 0.7 + says.length * 0.17), 0.36, 'wood'); }
}

/** The open stair along the east wall: treads out of the wall, a rail on the side of the hall, and one round the hole it comes up through. */
function stair(T, H) {
  const f = H.f, Y = H.y, [, RIB, , PLANK] = H.tone, n = 80, A = (k) => lerp(S.a0, S.a1, k), yy = (k) => Y + k * UP, L = (g, c, paint) => lay(f, g, c, paint);
  for (let i = 0; i < n; i++) { const a = A((i + 0.5) / n), y = yy((i + 1) / n), [x, , z] = at(a, 11.22, 0); f.box(i % 3 ? PLANK : 0xb98450, 2.34, 0.1, 0.46, x, y - 0.05, z, 0, -a, 0, WN); f.box(DARK, 2.3, 0.14, 0.05, x + Math.sin(a) * 0.2, y - 0.16, z - Math.cos(a) * 0.2, 0, -a, 0, WN); }
  L(skin((u, v) => at(A(u), 10.04, yy(u) - 0.42 + v * 0.44), 40, 1), RIB, SAWN); L(skin((u, v) => at(A(1 - u), lerp(10.04, 12.4, v), yy(1 - u) - 0.42), 40, 1), RIB, SAWN);
  for (let b = -3; b < 3; b++) { const a = (b + 0.5) * BAY, k = (a - S.a0) / (S.a1 - S.a0); if (k > 0.12 && k < 0.99) f.beam(RIB, ...at(a, 12.3, yy(k) - 1.9), ...at(a, 10.5, yy(k) - 0.42), 0.2, { paint: SAWN }); }
  const m = 27; for (let i = 0; i <= m; i++) { const k = i / m, [x, , z] = at(A(k), 10.08, 0), big = i % 9 === 0; f.box(big ? BRASS : PLANK, big ? 0.11 : 0.07, big ? 1.12 : 0.95, big ? 0.11 : 0.07, x, yy(k) + (big ? 0.56 : 0.48), z, 0, -A(k), 0, big ? M : WN); if (i < m) { const q = (i + 1) / m; f.beam(RIB, ...at(A(k), 10.08, yy(k) + 0.98), ...at(A(q), 10.08, yy(q) + 0.98), 0.09, W); f.beam(PLANK, ...at(A(k), 10.08, yy(k) + 0.5), ...at(A(q), 10.08, yy(q) + 0.5), 0.05, WN); } }
  const N = T.halls[HALLS[H.no + 1].id], g = N.f, h0 = S.a1 - S.hole, y = N.y, pts = [...Array.from({ length: 7 }, (_, i) => at(lerp(S.a1 - 0.02, h0, i / 6), 9.96, y)), at(h0 - 0.004, 11.2, y), at(h0 - 0.004, 12.34, y)]; pts.forEach((p, i) => { g.box(BRASS, 0.09, 1.08, 0.09, p[0], y + 0.54, p[2], 0, 0, 0, MN); const q = pts[i + 1]; if (q) for (const d of [1.02, 0.52]) g.beam(N.tone[1], p[0], y + d, p[2], q[0], y + d, q[2], d > 1 ? 0.09 : 0.05, d > 1 ? W : WN); });
}

/** A grating of brass at the foot of a stair. It goes up between two posts. */
function sluice(T, H, id) {
  const Y = H.y, a = S.a0 - 0.02, p = at(a, 11.2, Y), g = H.f.sub(...p, -a), w = 2.36; for (const s of [-1, 1]) { g.box(DARK, 0.2, 5, 0.24, s * (w / 2 - 0.02), 2.5, 0, 0, 0, 0, W); g.box(BRASS, 0.24, 0.12, 0.28, s * (w / 2 - 0.02), 5.02, 0, 0, 0, 0, M); } g.box(DARK, w + 0.3, 0.26, 0.3, 0, 5.2, 0, 0, 0, 0, W); g.box(DARK, w, 0.08, 0.34, 0, 0.03, 0, 0, 0, 0, WN);
  const go = { value: 0.2 }, m = thing(oakMaterial(T.U, { local: true, go }), (q) => { for (let i = 0; i < 7; i++) q.cyl(BRASS, 0.035, 2.3, -0.9 + i * 0.3, 1.2, 0, 0, 0, 0, { ...M, n: 6 }); for (const y of [0.16, 1.2, 2.3]) q.box(BRASS, w - 0.24, 0.1, 0.1, 0, y, 0, 0, 0, 0, M); q.add(new THREE.TorusGeometry(0.42, 0.07, 5, 20), BRASS, 0, 1.2, 0, 0, 0, 0, 1, 1, 1, M); q.cyl(0xffc24a, 0.34, 0.06, 0, 1.2, 0, Math.PI / 2, 0, 0, { ...G, n: 20 }); }, 0.6); m.position.set(...p); m.rotation.y = -a; m.name = 'gate_' + id; T.movers.push([H, m]);
  slide(T, id, (k) => { m.position.y = Y + k * 2.5; go.value = 0.2 + 0.8 * k; });
}
/** A gate that slides or swings: pose(k), 0 shut .. 1 open. */
export function slide(T, id, pose, time = 1.3) { let want = 0, k = 0; const e = () => k * k * (3 - 2 * k); pose(0); T.kit.gates[id] = { get open() { return want > 0; }, set(o, now) { want = o ? 1 : 0; if (now) { k = want; pose(e()); } } }; T.kit.tickers.push((dt) => { if (k === want) return; k = clamp(k + (Math.sign(want - k) * dt) / time); pose(e()); }); }

/** A flat shape on the floor from corners [angle, r], whichever way round they come. */
const inlay = (y, ...tris) => { const P = tris.flatMap((t) => { const q = t.map(([a, r]) => [Math.cos(a) * r, y, Math.sin(a) * r]), [p0, p1, p2] = q, up = (p1[2] - p0[2]) * (p2[0] - p0[0]) - (p1[0] - p0[0]) * (p2[2] - p0[2]); return (up > 0 ? q : [p0, p2, p1]).flat(); }), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); return g; };

/** The rings of one hall, as js/core/rings.js says they are cut: each a floor of its own, with its fences (which can sink), its colour, and golden arrows where one gets through. */
function turning(T, H, { id, at: M0, opens }) {
  const { U } = T, spec = pieces(id), F = spec.floors, root = new THREE.Group(), own = [], [, RIB, FLOOR] = H.tone, o = round([0, 0]), LIT = 0.66, box = (m, g, c, more) => m.add(g, c, 0, 0, 0, 0, 0, 0, 1, 1, 1, { paint: SAWN, ink: false, ...more }); root.position.set(...M0); root.name = 'rings_' + id; T.movers.push([H, root]);
  lay(H.f, floor(0, 8.05, 0, TAU, H.y - 0.07, 32, 1), 0x1c1016, YEARS); lay(H.f, floor(7.97, 8.16, 0, TAU, H.y + 0.02, 64, 1), BRASS, METAL);
  F.forEach((q, f) => {
    if (!f) return; const go = { value: 0.12 }, mat = oakMaterial(U, { local: true, go }), g = new THREE.Group(), hue = RINGHUE[f] || 0xf0e2b8, inn = q.r0 ? q.r0 + 0.035 : 0, out = q.r1 - 0.035, mid = f === F.length - 1, tone = new THREE.Color(FLOOR).lerp(new THREE.Color(f % 2 ? 0x8a4a30 : 0xf0c890), 0.24).getHex();
    g.add(thing(mat, (m) => {
      const L = (x, c, p) => lay(m, x, c, p); L(o.floor(inn, out, 0, TAU, 0.012, 64, Math.max(1, Math.round(out - inn))), mid ? 0xd8a24a : tone, mid ? METAL : YEARS); L(o.back(out, 0, TAU, -0.08, 0.012, 64, 1), DARK, SAWN); if (q.r0) L(o.wall(inn, 0, TAU, -0.08, 0.012, 48, 1), DARK, SAWN);
      if (mid) L(inlay(0.024, ...Array.from({ length: 8 }, (_, i) => { const a = (i * TAU) / 8; return [[a + 0.4, 0.42], [a, i % 2 ? 0.8 : 1.35], [a - 0.4, 0.42]]; })), 0xffd070, GOLD); else for (const [a, b] of [[inn + 0.1, inn + 0.22], [out - 0.42, out - 0.3]]) L(o.floor(a, b, 0, TAU, 0.022, 56, 1), hue, 1);
      for (const w of q.gaps) { const wide = Math.min(w.half * 0.62, 0.8 / w.r), tris = []; for (const e of [0.52, 0.86]) for (const s of [-1, 1]) { const tip = [w.a, w.r - e], tail = [w.a + s * wide, w.r - e - 0.3]; tris.push([tip, [w.a, w.r - e - 0.17], tail], [[w.a, w.r - e - 0.17], [w.a + s * wide, w.r - e - 0.47], tail]); } L(inlay(0.026, ...tris), 0xffc850, GOLD); L(o.floor(w.r - 0.17, w.r - 0.05, w.a - w.half * 0.86, w.a + w.half * 0.86, 0.026, 8, 1), 0xffc850, GOLD); }
    }, LIT, { ink: 0, cast: false }));
    const cap = new THREE.Color(hue).lerp(new THREE.Color(0xe8c890), 0.3).getHex(), walls = q.walls.length ? thing(mat, (m) => { for (const w of q.walls) {
      if (w.kind === 'spoke') { const l = w.r1 - w.r0 - 0.3, [x, , z] = o.at(w.a, (w.r0 + w.r1) / 2 - 0.06, 0); m.box(RIB, l, 0.86, 0.18, x, 0.43, z, 0, -w.a, 0, { ...W, ao: 0.35 }); m.box(cap, l, 0.1, 0.26, x, 0.86, z, 0, -w.a, 0, W); continue; }
      const a0 = w.a - w.half, a1 = w.a + w.half, n = Math.max(2, Math.round(w.half * 20)), r1 = w.r - 0.05, r2 = w.r - 0.23, side = { ao: 0.35 }; box(m, o.wall(r2, a0, a1, 0, 0.82, n, 1), RIB, side); box(m, o.back(r1, a0, a1, 0, 0.82, n, 1), RIB, side); box(m, o.floor(r2 - 0.04, r1 + 0.04, a0, a1, 0.91, n, 1), cap); box(m, o.wall(r2 - 0.04, a0, a1, 0.8, 0.91, n, 1), cap); box(m, o.back(r1 + 0.04, a0, a1, 0.8, 0.91, n, 1), cap);
    } for (const w of q.gaps) for (const a of [w.a - w.half, w.a + w.half]) { const [x, , z] = o.at(a, w.r - 0.14, 0); m.cyl(BRASS, 0.13, 0.98, x, 0.49, z, 0, 0, 0, { ...M, n: 8 }); m.ball(0xffc850, 0.18, 0.18, 0.18, x, 1.1, z, { paint: GOLD }); } }, LIT) : null; if (walls) g.add(walls); root.add(g); own[f] = { g, walls, go };
  });
  const plain = oakMaterial(U, { local: true, go: { value: 1 } }), caps = spec.capstans.map((c) => {
    const holder = new THREE.Group(), stand = thing(plain, (m) => { m.cyl(DARK, 0.32, 0.1, 0, 0.05, 0, 0, 0, 0, { ...W, n: 12 }); m.cyl(BRASS, 0.22, 0.6, 0, 0.36, 0, 0, 0, 0, { ...M, n: 12, taper: 0.8 }); c.turns.forEach((f, i) => m.cyl(RINGHUE[f] || 0xf0e2b8, 0.27 - i * 0.015, 0.14, 0, 0.2 + i * 0.18, 0, 0, 0, 0, { n: 14, ao: 0 })); }, 0.72);
    const head = thing(plain, (m) => { m.cyl(BRASS, 0.2, 0.24, 0, 0.78, 0, 0, 0, 0, { ...M, n: 12 }); m.ball(BRASS, 0.16, 0.13, 0.16, 0, 0.93, 0, M); for (let i = 0; i < 4; i++) { const a = i * 1.5708, x = Math.cos(a), z = Math.sin(a); m.beam(0xc89050, x * 0.15, 0.8, z * 0.15, x * 0.56, 0.86, z * 0.56, 0.075, { ...W, round: true }); m.ball(BRASS, 0.07, 0.07, 0.07, x * 0.57, 0.86, z * 0.57, M); } }, 0.8);
    holder.add(stand, head); holder.position.set(c.x, 0, c.z); (c.on ? own[c.on].g : root).add(holder); return head;
  });
  // hall three: a lamp in the middle, and the eye in the north wall that wants its light
  let ray = null, eye = null; if (Number.isFinite(spec.lamp)) {
    const a = spec.lamp, l = thing(plain, (m) => { m.cyl(DARK, 0.5, 0.1, 0, 0.05, 0, 0, 0, 0, { ...W, n: 12 }); m.cyl(BRASS, 0.16, 0.6, 0, 0.36, 0, 0, 0, 0, { ...M, n: 10 }); m.cyl(BRASS, 0.34, 0.62, 0, 0.94, 0, 0, 0, 0, { ...M, n: 12 }); m.cone(BRASS, 0.42, 0.3, 0, 1.4, 0, 0, 0, 0, { ...M, n: 12 }); m.cyl(0xffe0a0, 0.26, 0.12, 0.34, 0.94, 0, 0, 0, -Math.PI / 2, { ...G, n: 16 }); m.add(new THREE.TorusGeometry(0.27, 0.05, 5, 18), BRASS, 0.38, 0.94, 0, 0, Math.PI / 2, 0, 1, 1, 1, M); }, 0.9); l.rotation.y = -a; root.add(l);
    ray = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { uTime: U.uTime, uL: { value: 1 } }, vertexShader: 'uniform float uL; varying vec2 vQ; void main() { vQ = vec2(position.x + .5, position.y * 2.); vec3 a = (modelMatrix * vec4(.4, .94, 0., 1.)).xyz, d = normalize(mat3(modelMatrix) * vec3(1., 0., 0.)), p = a + d * vQ.x * uL, s = normalize(cross(d, cameraPosition - p)); gl_Position = projectionMatrix * viewMatrix * vec4(p + s * position.y * (.8 + .5 * vQ.x * uL / 11.), 1.); }', fragmentShader: 'varying vec2 vQ; uniform float uTime, uL; void main() { float e = 1. - abs(vQ.y); vec3 c = vec3(1., .72, .28) * (.50 * e * e + .55 * smoothstep(.55, 1., e)) * (.92 + .08 * sin(uTime * 3. - vQ.x * uL * 2.)); gl_FragColor = vec4(c * smoothstep(1., .96, vQ.x), 1.);\n#include <colorspace_fragment>\n}' })); ray.rotation.y = -a; ray.frustumCulled = false; ray.renderOrder = 6; ray.name = 'ray'; root.add(ray);
    const go = { value: 0.1 }, e = thing(oakMaterial(U, { local: true, go }), (m) => { m.add(new THREE.TorusGeometry(0.62, 0.12, 6, 24), BRASS, 0, 0, 0.05, 0, 0, 0, 1, 1, 1, M); m.ball(0xffb03a, 0.56, 0.56, 0.24, 0, 0, 0, { ...G, d: 2 }); }, 0.7); e.position.set(Math.cos(a) * 12.32, 1.3, Math.sin(a) * 12.32); e.rotation.y = inward(a); root.add(e); eye = go;
  }
  T.kit.rings.push({ id, at: M0, opens, draw: { set(f, a) { if (own[f]) own[f].g.rotation.y = -a; }, cap(c, a) { if (caps[c]) caps[c].rotation.y = -a; }, light(f, k) { if (own[f]) own[f].go.value = 0.12 + 0.95 * k; }, beam(m) { if (!ray) return; ray.material.uniforms.uL.value = Math.max(0.05, m - 0.4); eye.value = m > 10 ? 1.1 : 0.1; }, open(k) { for (const q of own) if (q?.walls) { q.walls.position.y = -1.18 * k; q.walls.visible = k < 0.995; } } } });
}

/** A way through the bark at one of DOORS; out: 1 it leads south, -1 north. */
export function passage(T, H, d, out) {
  const L = (g, c, p) => lay(H.f, g, c, p), X = d.x, Y = d.y, w = d.w, h = d.h, a = ELDEST.z + out * 12.3, b = ELDEST.z + out * (ELDEST.r + (out < 0 ? 0.45 : 0.1)) /* up there as far as the boards of the crown */, side = (x, s) => skin((u, v) => [X + x, Y + v * h, s * out > 0 ? lerp(b, a, u) : lerp(a, b, u)], 1, 3), flat = (y, s) => skin((u, v) => [X + (s * out * (u - 0.5)) * w, y, lerp(a, b, v)], 2, 1);
  L(side(-w / 2, 1), H.tone[1], LIVING); L(side(w / 2, -1), H.tone[1], LIVING); L(flat(Y + h, 1), H.tone[1], SAWN); L(flat(Y + 0.02, -1), H.tone[2], YEARS);
}
/** Its two leaves of mustard planks, with the penny's round hole between them. Hinged at the jambs. */
passage.leaves = ({ kit }, d, out, name) => [1, -1].map((s) => {
  const B = new kit.Plain(), g = new THREE.Group(), m = B.frame(0, 0, 0), q = d.w / 2, h = d.h, half = (dir) => new THREE.CircleGeometry(0.46, 10, dir > 0 ? Math.PI / 2 : -Math.PI / 2, Math.PI); for (let i = 0; i < 4; i++) m.box(i % 2 ? 0xd79a28 : 0xc98a20, q / 4 - 0.015, h, 0.14, (-s * (q * (i + 0.5))) / 4, h / 2, 0); for (const y of [0.4, h - 0.4]) m.box(BRASS, q * 0.96, 0.18, 0.2, -s * q * 0.5, y, 0);
  for (const z of [-0.06, 0.06]) m.add(new THREE.TorusGeometry(0.52, 0.08, 5, 12, Math.PI), BRASS, -s * q, h * 0.5, z, 0, 0, (-s * Math.PI) / 2, 1, 1, 1); m.add(half(-s), 0x20182a, -s * q, h * 0.5, 0.085, 0, 0, 0, 1, 1, 1, NO); m.add(half(s), 0x20182a, -s * q, h * 0.5, -0.085, 0, Math.PI, 0, 1, 1, 1, NO); for (const z of [-0.14, 0.14]) m.cyl(IRON, 0.05, 0.5, -s * (q - 0.75), h * 0.5, z);
  g.add(...B.bake()); g.position.set(d.x + s * q, d.y, ELDEST.z + out * (ELDEST.r - 0.35)); g.name = name; kit.group.add(g); return g;
});
/** The company's own door in the bark, and round it a frame that nobody has carved: the bark has grown so. */
function door(T) {
  const { kit } = T, d = DOORS[0], X = d.x, Z = ELDEST.z + ELDEST.r, Y = d.y, w = d.w, h = d.h, OAK = 0x6a4430, swell = (x, y) => Math.sin(y * 1.9 + x) * 0.09; passage(T, T.halls.ring1, d, 1);
  const f = kit.solid.frame(X, Y, Z), B = { round: true, paint: BARK }; for (const s of [-1, 1]) for (let i = 0; i < 6; i++) f.beam(OAK, s * (w / 2 + 0.3) + swell(s, i), (i * h) / 6 - 0.1, 0.12, s * (w / 2 + 0.3) + swell(s, i + 1), ((i + 1) * h) / 6 + 0.05, 0.12, 0.62 - i * 0.03, B); for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI, b = ((i + 1) / 6) * Math.PI, R = w / 2 + 0.3; f.beam(OAK, Math.cos(a) * R, h + Math.sin(a) * 1.15, 0.12, Math.cos(b) * R, h + Math.sin(b) * 1.15, 0.12, 0.5, B); }
  f.box(0xc98f22, w + 0.1, 0.96, 0.16, 0, h + 0.46, 0.02, 0, 0, 0, { paint: HULL }); sign(f, 'GOODBYES BOUGHT|IN BULK', 0, h + 1.12, 0.92, 3.1, 0.9, { lines: 2 }); for (const s of [-1, 1]) f.beam(IRON, s * 1.3, h + 1.5, 0.2, s * 1.3, h + 1.5, 0.95, 0.07); f.box(0x8a5a3a, 2.2, 0.05, 1.1, 0, 0.03, 1.5);
  for (const s of [-1, 1]) { f.beam(IRON, s * 2.5, 3.2, -0.3, s * 2.5, 3.2, 0.9, 0.08); f.beam(IRON, s * 2.5, 2.5, -0.3, s * 2.5, 3.2, 0.7, 0.06); const p = f.point(s * 2.5, 3.16, 0.9); kit.lanterns.add(p, 1.2, 0xffc060); kit.lamps.push(Object.assign(p.clone(), { wide: 8 })); }
  const two = (T.outer = passage.leaves(T, d, 1, 'gate_eldest')); slide(T, 'eldest', (k) => { two[0].rotation.y = k * 1.9; two[1].rotation.y = -k * 1.9; }, 1.8);
}

/** Everything into its meshes, and what is drawn when. */
export function bakeRingwood(kit) {
  const { U, group, halls, signs, tick, halos, gold, hung, movers, outer = [] } = kit.ringwood, mid = MID.map((v) => v.toFixed(1)).join();
  for (const id in halls) {
    const H = halls[id]; H.bake(oakMaterial(U, { floor: H.y + BASE, gold: H.no === 3 ? gold : { value: 0 } })); for (const m of H.group.children) if (m.userData.isOutline) m.material = cutInk(m.material, U); group.add(H.group);
    if (H.jars.length) { const m = createJars(U, H.jars, H.y).mesh, k = m.material; k.uniforms.uFull = U.uFull; k.uniforms.uTint = { value: new THREE.Color(TINT[id]) }; k.fragmentShader = 'uniform float uFull; uniform vec3 uTint; ' + k.fragmentShader.replace('precision highp float;', '').replace('vec3 hue = jarHue(fract(s * 7.13)), c;', 'vec3 hue = mix(jarHue(fract(s * 7.13)), uTint * (.8 + .4 * fract(s * 9.7)), .72 * step(.24, fract(s * 3.1))), c;').replace('mix(vec3(.018, .040, .085), vec3(.045, .09, .16),', 'mix(uTint * .04, uTint * .15,').replace('vec3(.20, .30, .40) + hue * .25', 'uTint * .30 + vec3(.10) + hue * .25').replace('float full = 1. - vJ.z;', 'float full = (1. - vJ.z) * step(fract(vJ.y * 5.3) + .002, uFull);'); k.vertexShader = k.vertexShader.replace(/\}\s*$/, `vec2 cq = aAt.xz - vec2(${mid}); if (length(cq) > 11.5 && dot(cq, cameraPosition.xz - aAt.xz) > 0.) gl_Position = vec4(2., 2., 2., 1.); }`); H.group.add(m); }
  }
  for (const [H, g] of movers) H.group.add(g);
  const lamps = hung.bake(oakMaterial(U, { key: 'oak-hung', more: 'outc += q * vec3(.9, .5, .2) * .45; ' + nearFade('5.', '2.8') })); for (const m of lamps.children) if (m.userData.isOutline) m.visible = false; group.add(lamps);
  const s = signs.build(U, (t) => cutInk(new THREE.MeshBasicMaterial({ map: t, color: 0xc8b0a4 }), U)); if (s) group.add(s); group.add(glows(U, halos));
  // round it all, the dark: what the lens sees past the edge of a hall when it stands behind the wall
  const dusk = new THREE.Mesh(new THREE.SphereGeometry(60, 16, 10), new THREE.MeshBasicMaterial({ color: 0x120a10, side: THREE.BackSide, fog: false })); dusk.position.set(MID[0], 34, MID[1]); dusk.name = 'ringwood_dark'; group.add(dusk);
  // and under the edge of the floor, where oak.js cuts it off (11.5): from behind the wall nobody looks into the hall below
  const skirt = new THREE.Mesh(new THREE.CylinderGeometry(11.5, 11.5, 14, 72, 1, true).translate(0, -6.99, 0), new THREE.MeshBasicMaterial({ color: 0x120a10, fog: false })); skirt.position.set(MID[0], 0, MID[1]); skirt.name = 'ringwood_skirt'; group.add(skirt);
  // the floor goes on a little way past that edge, into the dark: on an upright phone the lower third of the picture was black
  const apron = new THREE.Mesh(new THREE.RingGeometry(11.45, 18, 72, 1).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ fog: false, toneMapped: false, uniforms: { uNoise: U.uNoise, uTone: { value: new THREE.Color() } }, vertexShader: 'varying vec3 vP; void main() { vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: `uniform sampler2D uNoise; uniform vec3 uTone; varying vec3 vP; void main() { float r = length(vP.xz), a = atan(vP.z, vP.x), n = texture2D(uNoise, vec2(a * .8, r * .07)).g, y = abs(fract(r * 2.6 + n * 2.2) - .5) * 2.; vec3 c = uTone * (.50 + .16 * smoothstep(.0, .8, y) - .20 * smoothstep(.12, .03, y)); gl_FragColor = vec4(mix(vec3(.0062, .0033, .0054), c, pow(clamp(1. - (r - 11.45) / 5.2, 0., 1.), 1.7)), 1.);\n#include <colorspace_fragment>\n}` })); let under = null; apron.name = 'ringwood_apron'; group.add(apron); const spill = (H) => { const c = apron.material.uniforms.uTone.value.set(H.tone[2]); c.setRGB(c.r * 1.3, c.g * 0.86, c.b * 0.62) /* the light of the lamps */; apron.position.set(MID[0], H.y - 0.02, MID[1]); };
  const inside = (kit.inTree = (p) => inTree(p.x, p.z, p.y) && p.y > NIL - 1), eye = new THREE.Vector3(), F = new THREE.Frustum(), VP = new THREE.Matrix4(), ways = DOORS.map((d) => ({ id: d.id, y: d.y, box: new THREE.Box3(new THREE.Vector3(d.x - d.w / 2, d.y, d.z - 0.8), new THREE.Vector3(d.x + d.w / 2, d.y + d.h, d.z + 0.8)) })), hole = at(S.a1 - S.hole / 2, 11.2, 0);
  kit.tickers.push((dt, t, dark, p, cam) => {
    cam.getWorldPosition(eye); const R = Math.hypot(eye.x - MID[0], eye.z - MID[1]), mine = inside(p), lens = R < 12.6 && eye.y > NIL - 1 && eye.y < 63; F.setFromProjectionMatrix(VP.multiplyMatrices(cam.projectionMatrix, VP.copy(cam.matrixWorld).invert()));
    const through = ways.some((w) => kit.gates[w.id]?.open && Math.abs(eye.y - w.y - 2) < 9 && w.box.distanceToPoint(eye) < 45 /* less, and the open door showed the wood behind the tree */ && F.intersectsBox(w.box)), on = (group.visible = mine || lens || through); dusk.visible = kit.treeShut = mine && !(lens && through); if (kit.outdoors) kit.outdoors.visible = !kit.treeShut; for (const g of outer) g.visible = !kit.treeShut || (lens && eye.y < 9); if (!on) return;
    // the hall you are in; the one the stair leads to, or comes from, only when you can see into it
    const y = mine ? p.y + 1.4 : eye.y, near = Math.hypot(p.x - hole[0], p.z - hole[2]) < 8; for (const id in halls) { const H = halls[id], top = H.no < 3 ? H.y + UP : 99; H.group.visible = (y >= H.y - 0.3 && y < top) || (mine && H.no < 3 && near && y >= top && y < top + 5) || (mine && y < H.y && y > H.y - 6.5); }
    skirt.visible = mine && !lens; apron.visible = skirt.visible; let now = halls.ring1; if (mine) for (const id in halls) if (y >= halls[id].y - 0.3) { skirt.position.y = halls[id].y; now = halls[id]; } if (now !== under) spill((under = now));
    for (const g of tick) g(dt, t, p, eye, mine ? y : -99);
  });
}
/** The flames in the lanterns and the light round them: one draw call. They lie well before the glass, so that nothing flickers. */
function glows(U, list) {
  const q = new THREE.PlaneGeometry(1, 1), g = new THREE.InstancedBufferGeometry(); g.index = q.index; g.setAttribute('position', q.attributes.position); g.setAttribute('aAt', new THREE.InstancedBufferAttribute(new Float32Array(list.flat()), 4)); g.instanceCount = list.length;
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uTime: U.uTime }, vertexShader: `attribute vec4 aAt; uniform float uTime; varying vec2 vQ; varying float vK; void main() { vQ = position.xy; vK = .93 + .07 * sin(uTime * 5. + aAt.x * 3.) * sin(uTime * 2.3 + aAt.z); vec4 mv = viewMatrix * vec4(aAt.xyz, 1.); vec2 c = aAt.xz - vec2(${MID.map((v) => v.toFixed(1))}); if (length(c) > 11.5 && dot(c, cameraPosition.xz - aAt.xz) > 0.) vK = 0.; vK *= smoothstep(2.8, 5.2, -mv.z); mv.xyz *= 1. - min(.45 * aAt.w / length(mv.xyz), .4); /* nearer, but along the line you look: else it stands beside its lantern */ mv.xy += position.xy * 3.2 * aAt.w; gl_Position = projectionMatrix * mv; }`, fragmentShader: 'varying vec2 vQ; varying float vK; void main() { float d = length(vQ) * 2., e = length(vQ * vec2(1.5, 1.)) * 3.3; vec3 c = vec3(1., .56, .20) * (.27 * pow(max(0., 1. - d), 2.2) + .04 * smoothstep(.62, .56, d)) + vec3(1., .86, .55) * 1.2 * smoothstep(.24, .19, e); gl_FragColor = vec4(c * vK, 1.);\n#include <colorspace_fragment>\n}' })); m.frustumCulled = false; m.renderOrder = 6; m.name = 'ringwood_lamps'; return m;
}

/** What the order book says in hall three. */
function bought(c, [x, y, w, h]) {
  const k = h / 330, L = x + 22, R = x + w / 2 + 18, say = (t, X, Y, f) => { c.font = f; c.fillText(t, X, y + Y * k); }, it = `italic ${15 * k}px Georgia, serif`, big = (n) => `700 ${n * k}px Georgia, serif`; c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.fillStyle = '#f2e6c6'; c.fillRect(x, y, w, h); c.fillStyle = '#d9c79c'; c.fillRect(x + w / 2 - 3, y, 6, h); c.globalAlpha = 0.18; c.fillStyle = '#5a7aa0'; for (let i = 0; i < 16; i++) c.fillRect(x + 14, y + 34 + (i * h) / 17, w - 28, 1.2); c.globalAlpha = 1; c.fillStyle = '#3a2418'; c.textBaseline = 'alphabetic'; c.textAlign = 'left';
  say('Order Book', L, 28, big(22)); ['See you, 412 of them', 'Mind how you go', 'Safe home (hoarse)', 'One from a window', 'A hand on a shoulder', 'Ta-ra, sung', 'One, never said', 'Cheerio, from a boat', 'To a dog', 'The last word'].forEach((t, i) => { say(t, L, 58 + i * 26, it); say('200 s.', x + w / 2 - 58 * k, 58 + i * 26, it); });
  say('Bought of the Everleaf:', R, 62, big(17)); say('one autumn,', R, 104, big(25)); say('complete.', R, 136, big(25)); c.strokeStyle = '#a8322a'; c.lineWidth = 3 * k; c.beginPath(); c.ellipse(R + 78 * k, y + 112 * k, 100 * k, 56 * k, -0.06, 0, 7); c.stroke();
  c.translate(R + 80 * k, y + 238 * k); c.rotate(-0.4); c.fillStyle = '#c8802a'; c.beginPath(); c.moveTo(0, -52 * k); for (const [a, b, d, e] of [[34, -34, 30, 0], [24, 30, 0, 46], [-24, 30, -30, 0], [-34, -34, 0, -52]]) c.quadraticCurveTo(a * k, b * k, d * k, e * k); c.fill(); c.strokeStyle = '#7a4a1a'; c.lineWidth = 2 * k; c.beginPath(); c.moveTo(0, -46 * k); c.lineTo(0, 62 * k); c.stroke(); c.restore();      // and a leaf, pressed
}
