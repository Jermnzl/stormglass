// The Downwater as data: where the sand lies, what stands on it, what hangs over it, where the water goes. No pictures here. x east, z south, y up, metres. ry is the way to face (0 = south, 1.57 = east, 3.14 = north). See CONTRACT7.md section G.
// The sand lies at y 2..8, the surface is SURFACE m up and is only looked at. South: the landing, west of the Tables' hull, so that you look past it at the far light. West: Plumb under the Rafter. Middle: the Tables (the try-out, one piece, moved by SHIFT). East, over the Cut: Sunk Cost. North-west: the Deep Garden; north: the kelp woods, the Brink and the Trench. North-east, over a bend of the Trench: Pot Ground.
// Three shores: home (landing, Plumb, Tables, garden, Brink) | Sunk Cost | Pot Ground. Between them the Cut (y -16) and the Trench (y -34), over which fast water runs like a curtain until 'longcurrent' (the Cut) and 'brink' (the Trench) open: nobody gets past it, not swimming either. Fall in later, and bubbles lift you out on either side.
//
// WHAT THE STORY FINDS HERE (world.points.<name>; people in points.npc.<name>; everything below exists)
//   dland     ropeFoot (you come down the rope here), landing, pip, lookout (from here the light is best seen), lift, liftWheel (two handles), hearLight (Pip's seat and notebook)          dplumb   square, kettleUnder (jump, and you are in), kettleRoom, bucket (the twentieth), stove, bed (yours; the mitten comes up through the hole, points.kettleHole), clam, sparksPost
//   dcurrent  downStop (the Down Line begins; it goes past everything and ends at upStop, a porch away from Haddow)          dhaddow   haddowBell, arena, arenaFoe, haddowChain (where he stands with it), junoChain, heroChain, shackle (Pip comes up here)
//   dsunk     gangway (the Long Current lets you go here), yard, shop, teaSelf, ticketSelf, board (the wage board), junoBoard, office, officeDoor          dballast   pumpDoor, pumproom, pump (the saddle), pump2, pump3, needle
//   dwreck    hatch, hold1, hold2, hold3 (where you come in), tarrow (Ivo with the jar), strongroom          dflorin   strongroom, strongFoe, lastDoor
//   dmany     gardenGate, garden (whoever talks to her), hill (she herself: HILL), plimGarden, pipGarden, haddowGarden          dlurelorn   lastTop (the last current begins), brink, brinkFoe (its head over the edge)          dhelp   potEdge (Juno with the chain), potCam, haul[0..19] (a row on one rope, away from the edge), wynRun[0..3] (she comes in leaps), rung
//   dbreakfast  jars (in the yard), freeClam[0..11] (twelve people round the clam), potground, wynUnder, wynRoom, wynTable, wynSeat, junoSeat          dend   lift, liftWheel, queue[0..7]          every dusk after it: garden
//   side quests   leaks[0..2] three neighbours, clamPal (`boot`), sparkLamps[0..2] and SPARKS wires, pots[0..6], dline, dtables, signals[0..2] and signalLamp (`code`), rota[0..5], letters[0..4], desk[0..1] (`florin`: from, to)          always   stones[0..4] mittens, shards[0..11], chests[0..7], wheels[0..2] (chests 5, 6, 7 are behind them)
// GATES (world.setGate(id, open)): 'longcurrent' the curtain over the Cut goes, the Long Current and the Home Line run | 'pumproom' its door | 'hold1' the hatch | 'hold2' 'hold3' 'strongroom' where hold 1, 2, 3 let you go on | 'garden' the net over the hollow | 'brink' the curtain over the Trench | 'lift' the cage
// CURRENTS and BUBBLES: the rules are in the head of js/core/deep.js. `need` is a flag. Currents: dline, long, slide (always); longcurrent, homeline (dhaddow); last (dmany, the ride of `dlurelorn`); potline, potback (dlurelorn).
// Who does what: js/downwater/solids.js makes everything in this file solid, tagged 'land', 'plumb' or 'cost'; what nobody has drawn yet is shown as plain boxes. land7 draws ground, Rafter, Tables, chasms, kelp, coral, ribs, Deep Garden, currents, bubbles, curtains, Lurelorn's light, the Anne's keel, ANCHORCHAIN.
//   plumb7 draws PLUMB (eleven bells, porches, NETS, chains up to hangAt), KETTLE and WYN inside and outside, HULLS, CLAM, SPARKS, LIFT, pots on Pot Ground, chests, shards, mittens, WHEELS. cost7 draws SHIP, SHOP, PUMP, OFFICE, BOARD, HATCH and what is inside the HOLDS. engine7: HOLDS says where each of them has its room; courses dline, dtables, dchase are at the end of this file.
import { clamp, lerp, smooth, vnoise } from '../world/util.js';
import * as FOES from '../data/foes.js';

const TAU = Math.PI * 2, r1 = (v) => Math.round(v * 100) / 100, FOE = FOES.DOWNWATER || {};
export const BOUNDS = { minX: -130, maxX: 132, minZ: -150, maxZ: 110 };
export const GRID = { x0: -140, z0: -160, cell: 4, nx: 70, nz: 70 };
export const FLOOR = 2, SURFACE = 60, BLACK = -34, CUTFLOOR = -16;               // the sand; the top of the sea; the bottom of the Trench; the bottom of the Cut
export const caveSdf = () => 9, caveFloor = () => 0, caveHead = () => 0, CAVE_TOP = -1e9, levelAt = () => -199;
/** Under the sea bed lie the Holds: down there the sand is far overhead. */
export const hollow = (x, z, y) => y < -46;

/* ------------------------------------------------------------------ the Tables: the try-out, moved as one piece */
export const SHIFT = [-14, 0, 10];
const mv = ([x, y, z, ...r]) => [r1(x + SHIFT[0]), y + SHIFT[1], r1(z + SHIFT[2]), ...r];
/** Flat on top: [x, y, z, radius, kind]: 0 rock, 1 and 2 coral. The first is the terrace. */
export const ROCKS = [[0, 7, 0, 6.4, 0], [1.2, 8.6, 13.4, 2.9, 1], [-1.6, 10.8, 23.6, 2.7, 2], [1.4, 13, 33.6, 2.7, 1], [46.5, 13.5, 21.5, 3.4, 2], [23.5, 5.2, 21, 2.4, 1], [22.5, 4.6, 45, 2.6, 2], [-12, 5.4, 12, 2.3, 1], [12.5, 4.8, 6, 1.9, 2]].map(mv);
/** A roof you can walk along. */
export const HULL = { x: 2 + SHIFT[0], z: 53 + SHIFT[2], y: 14.6, size: 3.2, half: 11.8, ry: 0.25 };
/** Three empty bells on chains: [x, y, z, size, colour, trim]; y the boards round the rim, where you stand. FAR_BELLS only to look at. */
export const BELLS = [[36, 16.4, 6.5, 1.5, 0xc85a3c, 0xd8a23c], [24, 18.8, -5.5, 1.35, 0xe0a23c, 0x8a4a2a], [9.5, 21, -15, 1.5, 0x3f8f8a, 0xffd884]].map(mv);
export const FAR_BELLS = [[52, 27, -14, 1.3, 0x7a5aa8, 0xffd884], [-20, 26, -10, 1.2, 0x4a7fb0, 0xffd884], [-17, 24, 44, 1.2, 0xd8706a, 0xffe2a8], [40, 29, 46, 1.4, 0x3f8f8a, 0xffd884], [18, 31, 24, 1.1, 0xe0a23c, 0x8a4a2a]].map(mv);
export const TOWER = { x: -13.5 + SHIFT[0], z: -13 + SHIFT[2], r: 2.6, top: 25 };
export const PEARLS = [[1.2, 11, 7.6], [0, 12.8, 18.6], [0, 15.2, 28.8], [0.4, 17.4, 38.6], [2.6, 16.4, 54], ['long', 0.2, 0.9], ['long', 0.36, -1.1], ['long', 0.5, 1.1], ['long', 0.64, -0.9], ['long', 0.8, 1], [36, 18.2, 10], [30.2, 21.2, 0.6], [17, 23.6, -10.4], [9.5, 23, -11.4], ['slide', 0.22, -1], ['slide', 0.45, 1], ['slide', 0.72, -1], [46.5, 15.4, 21.5], [23.5, 7, 21], [-12, 7.2, 12]].map((p) => (typeof p[0] === 'string' ? p : mv(p)));

/* ------------------------------------------------------------------ the Cut and the Trench */
const along = (pts, k) => { let i = 1; while (i < pts.length - 1 && k > pts[i][0]) i++; const [a, u] = pts[i - 1], [b, v] = pts[i]; return lerp(u, v, clamp((k - a) / (b - a))); };
/** The middle of what divides home from the east, x at z: the arm of the Trench north of z -14, the Cut south of it; and half as wide as this. */
export const divideX = (z) => along([[-150, 48], [-95, 46], [-70, 44], [-40, 46], [-14, 50], [10, 52], [35, 51], [60, 53], [85, 50], [125, 48]], z);
export const divideHalf = (z) => along([[-95, 10], [-40, 9], [-14, 7], [10, 6], [125, 6]], z);
/** The arm that runs east between Pot Ground and Sunk Cost: z at x, half as wide as EASTHALF. */
export const eastZ = (x) => along([[44, -14], [72, -17], [98, -15], [140, -19]], x);
export const EASTHALF = 7;
/** Where the Trench begins: z at x. */
export const lipZ = (x) => along([[-140, -80], [-100, -86], [-70, -89], [-40, -89], [-12, -86], [6, -82], [20, -80], [34, -82], [58, -78], [90, -76], [140, -70]], x) + 1.4 * Math.sin(x * 0.23) * smooth(8, 26, Math.abs(x - 20));
/** How many metres you are inside: the Trench, its arms, the Cut (less than 0: on firm ground). */
export const trenchIn = (x, z) => Math.max(lipZ(x) - z, z < -14 ? divideHalf(z) - Math.abs(x - divideX(z)) : -99, x > 44 ? EASTHALF - Math.abs(z - eastZ(x)) : -99);
export const cutIn = (x, z) => (z >= -14 ? divideHalf(z) - Math.abs(x - divideX(z)) : -99);
/** 'home' | 'cost' | 'pots': which shore this is, or the nearest. */
export const shore = (x, z) => (x < divideX(z) ? 'home' : z > eastZ(x) ? 'cost' : 'pots');

/* ------------------------------------------------------------------ Plumb */
/** The Rafter, a natural arch: [x, y, z, half as wide, half as thick] along its middle. Its feet are solid (RAFTERFEET [x, z, r, up to]); the rest is out of reach. */
export const RAFTER = [[-119, -3, 55, 8, 7], [-115, 12, 53, 7.5, 6.5], [-106, 27, 49, 8, 5.5], [-93, 38, 45, 10, 4.6], [-78, 43, 41, 12, 4], [-63, 41, 37, 11, 4], [-53, 33, 32, 8.5, 4.6], [-48, 18, 25, 6.5, 5.5], [-46, -3, 20, 6.5, 6]];
export const RAFTERFEET = [[-118, 54.5, 8, 10], [-114, 52.6, 7.4, 19], [-46.4, 21, 6.2, 9], [-48, 25, 6, 21]];
/** How high a chain from (x, z) goes: to the underside of the Rafter, or to a float on the surface where there is no rock overhead. */
export function hangAt(x, z) { let best = null; for (let i = 1; i < RAFTER.length; i++) { const a = RAFTER[i - 1], b = RAFTER[i], ex = b[0] - a[0], ez = b[2] - a[2], t = clamp(((x - a[0]) * ex + (z - a[2]) * ez) / (ex * ex + ez * ez)), q = a.map((v, j) => lerp(v, b[j], t)), d = Math.hypot(x - q[0], z - q[2]) / q[3]; if (d < 0.97 && q[1] > 20) { const y = q[1] - q[4] * Math.sqrt(1 - d * d) * 0.92; if (best === null || y < best) best = y; } } return best ?? SURFACE; }
/** How far the boards round a bell reach, for its size. */
export const porchR = (s) => 1.62 * s + 1.9;
/** The eleven bells: y the boards round the rim, where you stand; s their size (as BELLS), r the boards. Those with `room` are hollow, and dry inside; you come up through the floor. */
export const PLUMB = [
  { id: 'kettle', name: 'The Dry Kettle', x: -78, y: 5.9, z: 40, s: 4.2, col: 0xd86a4a, trim: 0xffd054, room: true },
  { id: 'wash', x: -62, y: 8.2, z: 47, s: 1.4, col: 0x4a8f7a, trim: 0xffd884 }, { id: 'lamp', x: -54, y: 10.8, z: 38, s: 1.35, col: 0xf0b43c, trim: 0xb8582e }, { id: 'sparks', x: -64, y: 13.4, z: 29.5, s: 1.45, col: 0x5a86b8, trim: 0xffd884 }, { id: 'choir', x: -76, y: 16, z: 29.5, s: 1.3, col: 0xe08a6a, trim: 0xffe2a8 },
  { id: 'post', x: -89, y: 18.6, z: 36, s: 1.4, col: 0x8a5a9a, trim: 0xffd054 }, { id: 'crow', x: -98, y: 21.4, z: 45, s: 1.3, col: 0x3f8f8a, trim: 0xffd884 }, { id: 'next', name: 'the bell next door: he holds its chain', x: -86, y: 24.4, z: 51, s: 1.25, col: 0xd8706a, trim: 0xffe2a8 }, { id: 'haddow', name: 'Haddow’s bell', x: -72, y: 28, z: 45, s: 1.6, r: 8, col: 0x3f6f9a, trim: 0xd8a23c },
  { id: 'upstop', name: 'where the Down Line ends', x: -56, y: 25, z: 41, s: 1.05, r: 4, col: 0xe0a23c, trim: 0x8a4a2a }, { id: 'west', x: -104, y: 11.6, z: 49, s: 1.3, col: 0x6a9a5a, trim: 0xffd884 },
].map((b) => ({ ...b, r: b.r ?? porchR(b.s) }));
export const bellOf = (id) => PLUMB.find((b) => b.id === id);
/** A bell you can go into: r the wall inside, h the ceiling over the floor y, hole the way in (in the middle), low enough to jump up through from the sand as well; bubbles lift you in, and let you sink out again (js/core/deep.js). Water stands in the hole up to y - 0.25; above that it is dry. The boards round it are its porch. */
export const KETTLE = { id: 'kettleRoom', x: -78, y: 5.9, z: 40, r: 5.7, h: 5.2, hole: 1.5 };
/** Haddow's bell stands at the back of its porch, so that there is room to fight: the bell itself, its porch is PLUMB's. */
export const HADDOW = { x: -74.4, y: 28, z: 40.8, s: 1.6 };
/** The chain he holds: from the top of the bell next door to his hands. */
export const HADCHAIN = [[-86, 28.2, 51], [-81.4, 30.4, 49.4], [-77.8, 29.3, 48.2]];
/** Nets you can walk on, from boards to boards: [bell, bell, wide]. */
export const NETS = [['wash', 'lamp', 2], ['sparks', 'choir', 2], ['post', 'crow', 2]].map(([p, q, w]) => { const A = bellOf(p), B = bellOf(q), dx = B.x - A.x, dz = B.z - A.z, l = Math.hypot(dx, dz), u = dx / l, v = dz / l; return { from: p, to: q, a: [r1(A.x + u * (A.r - 0.3)), A.y, r1(A.z + v * (A.r - 0.3))], b: [r1(B.x - u * (B.r - 0.3)), B.y, r1(B.z - v * (B.r - 0.3))], w }; });
/** Hulls turned over for roofs, round the square: x, z, size, ry (their length runs along local x), of what. Solid as HULL is, times size / 3.2. */
export const HULLS = [{ x: -58, z: 62, size: 1.5, ry: 0.5, col: 0xb85a3a, of: 'rope and string' }, { x: -73, z: 66, size: 1.6, ry: 0.05, col: 0x4a8a8a, of: 'the net menders' }, { x: -47, z: 50, size: 1.4, ry: 1.75, col: 0xc88a3a, of: 'boots, singles' }, { x: -97, z: 64, size: 1.5, ry: -0.5, col: 0x8a5a8a, of: 'the school, one pupil' }];
/** The keel of an upturned hull, y. */
export const hullY = (h) => sand(h.x, h.z) + 5.2 * h.size;
export const CLAM = { x: -84, z: 58, r: 1.7 };
/** Jonty Sparks' three lamps and six wires: posts [x, z], and the box where the wires start. */
export const SPARKS = { box: [-57.4, 54.4], lamps: [[-66.4, 54.6], [-60.4, 40.6], [-52.6, 44.4]] };
/** A brass cage at the foot of the rope, and a wheel with two handles that lets it up. */
export const LIFT = { x: -41.5, z: 91, r: 1.7, wheel: [-37.6, 92.4], top: 58 };
export const ROPE = { x: -27.4, z: 95.6 };
/** The Patient Anne from below: her keel on the surface, over the landing. */
export const ANNE = { x: -32, z: 96, y: SURFACE, ry: 1.35 };

/* ------------------------------------------------------------------ Sunk Cost */
/** The Grand Dutiful, broken in two; the halves lie side by side, both broken ends look west at whoever arrives. Boxes x0..x1, z0..z1 (outside of the hull). Three streets one over the other: decks, their floors (the top one is under the open sea). Towards the yard they are open like a doll's house, towards the sea there is the hull (thick `wall`). Under the first street: the bilge, solid. */
export const DECKS = [5.2, 10.8, 16.4];
export const SHIP = { stern: { x0: 68, x1: 114, z0: 6, z1: 22, open: 1 }, bow: { x0: 68, x1: 114, z0: 50, z1: 66, open: -1 }, wall: 0.6, decks: DECKS, slab: 0.45, keel: 2.4 };
/** Ramps, all 2.6 wide: from [x, y, z] to [x, y, z]. The first two are the gangways up from the yard; the others lead from street to street along the hull. */
export const RAMPS = [{ id: 'gangway', a: [70, 3, 27], b: [77, 5.2, 21.6], of: 'stern' }, { id: 'gangway2', a: [70, 3, 45], b: [77, 5.2, 50.4], of: 'bow' }, { id: 'stern1', a: [79, 5.2, 8.2], b: [91, 10.8, 8.2], of: 'stern' }, { id: 'stern2', a: [80, 10.8, 8.2], b: [69.4, 16.4, 8.2], of: 'stern' }, { id: 'bow1', a: [79, 5.2, 63.8], b: [91, 10.8, 63.8], of: 'bow' }, { id: 'bow2', a: [80, 10.8, 63.8], b: [69.4, 16.4, 63.8], of: 'bow' }];
/** Holes in the floors over the ramps: deck 1 or 2, x0..x1, z0..z1. */
export const HOLES = [{ of: 'stern', deck: 1, x0: 82, x1: 91, z0: 6.6, z1: 9.6 }, { of: 'stern', deck: 2, x0: 69.4, x1: 77.2, z0: 6.6, z1: 9.6 }, { of: 'bow', deck: 1, x0: 82, x1: 91, z0: 62.4, z1: 65.4 }, { of: 'bow', deck: 2, x0: 69.4, x1: 77.2, z0: 62.4, z1: 65.4 }];
/** Her masts, with lamps: x, z, from the top street up to y; nest [y, r], boards to stand on. */
export const MASTS = [{ x: 76, z: 14, y: 42, nest: [27, 2.4] }, { x: 98, z: 58, y: 38, nest: [21.6, 2.4] }];
/** HELP YOURSELF, in letters of light over a shop front at the far end of the yard; front: it looks west, at the gangway. Solid but for the open front (a counter in it). */
export const SHOP = { x: 108, z: 36, w: 16, d: 9, h: 7, front: -1.5708, sign: [103, 13, 36] };
export const YARD = { x0: 62, x1: 103, z0: 22, z1: 50, y: 3 };
/** The pump room, dry, a real room on the first street of the bow half; door [x, z, wide, high], gate 'pumproom'. */
export const PUMP = { id: 'pumproom', x0: 94, x1: 111, z0: 51.4, z1: 65.2, y: 5.2, h: 5.1, door: [94, 57, 2.4, 3], pump: [105, 59] };
/** Miss Florin's office on the top street of the stern half, dry. */
export const OFFICE = { id: 'office', x0: 100, x1: 112, z0: 7.6, z1: 20.4, y: 16.4, h: 4.4, door: [100, 14, 2.2, 2.9] };
export const BOARD = { x: 82, z: 23.4, w: 4.4, y: 3, ry: 0 };                            // the wage board, on legs before the stern half; it looks south
export const HATCH = { x: 88, z: 15.5, y: 5.2, r: 1.5 };                             // in the first street of the stern half: a round lid, gate 'hold1'
/** Where each Hold lies, far below everything: `at` the middle of its floor, w (x), d (z), h how much room there is. js/downwater/holds.js measures from `at`. Everything down there is the Holds' own business: solids, water, dryAt. */
export const HOLDS = { hold1: { at: [70, -90, 40], w: 56, d: 40, h: 30 }, hold2: { at: [0, -90, 40], w: 64, d: 44, h: 30 }, hold3: { at: [-74, -90, 40], w: 64, d: 48, h: 34 }, strongroom: { at: [0, -90, -60], w: 26, d: 22, h: 12 } };

/* ------------------------------------------------------------------ the Deep Garden, the Brink, Pot Ground */
/** A hollow with forty dead lamps on posts, hedges of sea fans round it, and her in the middle: HILL, as solid as a hill until world.setHill(false). gate [x, z] the way in, from the south; until 'garden' opens a net lies over all of it. */
export const GARDEN = { x: -40, z: -57, r: 24, deep: 1.7, rim: 2.4, gate: [-33, -33.8] };
export const HILL = { x: -40, z: -60, r: 6, h: 8 };
export const LAMPPOSTS = (() => { const out = []; for (const [n, r, o] of [[8, 10.5, 0.5], [13, 15, 0.5], [19, 20, 0.12]]) for (let i = 0; i < n; i++) { const a = (i + o) / n * TAU, x = GARDEN.x + Math.sin(a) * r, z = GARDEN.z + Math.cos(a) * r; out.push([r1(x), r1(z)]); } return out; })();
/** Hedges of sea fans: pieces of rings round the garden: [r, from, to, high], angles as sin x, cos z (0 = south). Solid. */
export const HEDGES = [[12.8, 0.5, 1.5, 3], [12.8, 2.0, 3.0, 3], [12.8, -2.9, -1.9, 3], [12.8, -1.4, -0.3, 3], [17.6, 0.7, 2.1, 3.6], [17.6, 2.5, 3.9, 3.6], [17.6, -2.0, -0.5, 3.6]];
export const BRINK = { x: 20, z: -72, r: 8 };
export const POTS = { x: 68, z: -46, y: 8 };
/** Wyn's bell on Pot Ground: a room as KETTLE. It hangs from the stump of a mast that leans over it (mast: foot and top). */
export const WYN = { id: 'wynRoom', x: 78, y: 11.2, z: -48, s: 2.9, r: 3.9, h: 4, hole: 1.25, col: 0xd86a4a, trim: 0xffe2a8, mast: [[85, 7.6, -54], [78, 22.4, -48]] };
/** A row of lobster pots: seventy, where plumb7 likes; these are solid stacks [x, z, r, h]. */
export const POTSTACKS = [[62, -36, 1.4, 2.2], [70, -34, 1.7, 2.8], [88, -40, 1.6, 2.4], [90, -56, 1.5, 2.6], [59, -42, 1.2, 1.8]];
/** Ribs of ships: [x, z, ry (the way its keel lies), how many, half as wide, high, apart]. */
export const RIBS = [[14.5, -40, 1.75, 7, 6.4, 13, 4.2], [-100, -8, 0.5, 8, 6, 11, 4], [-92, -58, -0.9, 6, 5.4, 9, 3.8], [36, 96, 1.5, 5, 5, 8, 3.8], [106, 88, 1.2, 6, 6, 10, 4]];
/** Where the ribs of one of them stand in the sand: [x, z, r]. */
export const ribFeet = ([x, z, ry, n, half, , apart]) => Array.from({ length: n }, (_, i) => { const k = (i - (n - 1) / 2) * apart, w = half * (1 - 0.09 * Math.abs(i - (n - 1) / 2)); return [-1, 1].map((s) => [r1(x + Math.sin(ry) * k + Math.cos(ry) * w * s), r1(z + Math.cos(ry) * k - Math.sin(ry) * w * s), 0.42]); }).flat();
/** Lurelorn's light: [x, y, z] of the lamp. far: from the first minute; near: `dlurelorn`; brink: over the arena; free: afterwards, round and round for good. Its mouth is 15 m under the lamp. */
export const LURE = { far: [26, 27, -262], near: [24, 14, -142], brink: [20, 17, -92], free: [30, 34, -190] };
/** The chain of its anchor, as thick as Juno, wound round everything: lines through its middle, [x, y, z]. The one over Pot Ground is the one they pull. */
export const ANCHORCHAIN = [
  [[34, -14, -150], [46, -6, -112], [56, 6.5, -80], [62, 8.6, -66], [72, 8.7, -58], [84, 9, -61], [96, 9, -50], [104, 10, -38], [110, 4, -24], [112, -6, -15], [113, 4, -4], [117, 12, 6], [116, 17.4, 14]],
  [[14, -20, -150], [-8, -10, -112], [-24, 2, -88], [-14, 3.4, -78], [-6, 3, -60], [-14, 3, -40], [-32, 3.4, -20], [-48, 3, -4], [-56, 3, 12], [-52.6, 8, 21], [-47, 11, 17.4], [-40.4, 13, 22], [-44, 15, 29.5], [-53, 17, 28]],
];

/* ------------------------------------------------------------------ water that carries you */
const turn = (n, a0, a1, ra, rb, y0, y1) => Array.from({ length: n }, (_, i) => { const k = i / (n - 1), a = a0 + (a1 - a0) * k, r = ra + (rb - ra) * k; return [r1(TOWER.x + Math.sin(a) * r), r1(y0 + (y1 - y0) * k), r1(TOWER.z + Math.cos(a) * r)]; });
/** The way each flows, through the middle of the body. */
export const CURRENTS = [
  { id: 'long', r: 2.3, speed: 14, pts: [[4.9, 16.6, 62.8], [8, 16.6, 69], [16.5, 14, 74], [27, 9, 71], [33.5, 5.8, 61], [30.5, 5.4, 50], [33, 7.4, 39.5], [44, 9.6, 36], [54, 11.6, 29], [54.5, 14.4, 18], [47, 17.4, 11.2], [40, 18.8, 8.2]].map(mv) },
  { id: 'slide', r: 2.2, speed: 13.5, pts: [...[[4.6, 22.6, -17], [0.5, 23, -19.6], [-4, 22.9, -21.4]].map(mv), ...turn(15, 2.55, 2.55 + 9.4, 9.6, 7.4, 22, 9.4), mv([-4.6, 8.8, -4.2])] },
  // past everything, and home to the top of Plumb: the kelp woods, the ribs, the edge of the Trench, over its own beginning
  { id: 'dline', r: 2.4, speed: 14.5, pts: [[-38, 4.4, 41], [-36.6, 4.6, 34], [-36, 6.4, 22], [-38.6, 8.6, 8], [-41.4, 9.4, -5], [-37, 8.8, -18], [-24, 8, -28], [-8, 7.6, -35], [6, 7.8, -38.2], [20, 8.2, -41.4], [30, 9.6, -50], [30, 11, -62], [20, 11.6, -70], [6, 11, -72], [-6, 11, -64], [-10.6, 12, -50], [-15, 14.4, -36], [-28, 17, -25], [-44, 19.2, -16], [-56, 21.4, -4], [-60, 23.6, 9], [-59.6, 25.4, 21], [-57, 26.8, 32]] },
  { id: 'longcurrent', r: 2.6, speed: 16, need: 'dhaddow', pts: [[-65.4, 29.4, 50.6], [-58, 30, 56], [-46, 30, 62], [-30, 28.4, 65.6], [-12, 25.6, 67], [8, 22, 65.6], [24, 18.6, 62], [38, 14.8, 55.6], [50, 11, 46.6], [58, 7.4, 39.6], [65, 4.8, 36]] },
  { id: 'homeline', r: 2.4, speed: 15, need: 'dhaddow', pts: [[63, 4.4, 47], [57, 6.4, 58], [50, 9, 71], [38, 9.4, 83], [20, 8.6, 93], [2, 9.4, 97], [-14, 11.8, 99.4], [-30, 13.2, 99.8], [-45, 12.6, 96], [-53, 10, 85], [-46.6, 7, 72], [-47.6, 4.7, 62], [-51.6, 4, 56.4]] },
  { id: 'last', r: 2.8, speed: 13, need: 'dmany', pts: [[-28, 4.6, -71], [-29, 7.2, -79], [-34, 6.4, -87], [-45, -3, -96], [-60, -10, -106], [-66, -17, -122], [-50, -22, -136], [-24, -24, -140], [0, -22, -130], [14, -19, -116], [32, -18, -108], [52, -17, -112], [66, -13, -104], [62, -7, -93], [46, -1, -88], [32, 3.6, -86], [23, 5.4, -80], [20, 5, -74]] },
  { id: 'potline', r: 2.4, speed: 13, need: 'dlurelorn', pts: [[23, 4.6, -61], [31, 5.4, -56.6], [41, 9.4, -53], [52, 12.4, -50], [60, 11, -47], [66, 9.6, -45]] },
  { id: 'potback', r: 2.4, speed: 13, need: 'dlurelorn', pts: [[62, 9.4, -31], [60, 11, -24], [61, 11, -12], [62, 8.4, 2], [62, 5.4, 16], [64, 4.4, 28]] },
];
export const currentOf = (id) => CURRENTS.find((c) => c.id === id);
/** Columns that lift you: [x, z, radius, bottom, top, up]. Wherever you can fall there is one near. */
export const BUBBLES = [
  ...[[9.6, 14, 2, 1, 11, 7.5], [-7, 37, 2.1, 1, 17, 8.5], [13.5, 52, 2.1, 1, 17, 8.5], [45, 1.5, 2.2, 1, 19.5, 9], [15.5, -8, 2.1, 1, 21.5, 9.5], [40.5, 26, 2, 1, 16, 8.5]].map(([x, z, ...q]) => [r1(x + SHIFT[0]), z + SHIFT[2], ...q]),
  // Plumb: to the second bells, to the post bell, to Haddow; and up through the floors of the kettle and of Wyn's bell
  [-67.6, 38, 2, 2, 15.6, 8.5], [-87.6, 44.6, 2, 2, 20.6, 9.5], [-79.6, 55.4, 2.2, 2, 29.4, 10.5], [KETTLE.x, KETTLE.z, 1.5, 2, KETTLE.y + 0.6, 7], [WYN.x, WYN.z, 1.3, 6, WYN.y + 0.6, 7],
  // Sunk Cost: up past the three streets
  [86, 31, 2.1, 2, 17.6, 9], [78, 47, 1.9, 2, 17.6, 9], [64.6, 14, 2, 2, 27.4, 9.5],
  // the kelp woods, the garden's rim
  [2, -46, 2, 1, 14, 8], [-72, -40, 2, 1, 13, 8],
  // out of the Cut, on both sides; [z, side]
  ...[[2, -1], [24, 1], [42, -1], [66, 1], [88, -1]].map(([z, q]) => [r1(divideX(z) + q * (divideHalf(z) - 4.7)), z, 2.2, CUTFLOOR - 1, 7.4, 11]),
  // out of the Trench: along home's side, round the Brink, both sides of its arms; [x] under the lip, [z, side], [x, side]
  ...[-112, -84, -56, -26, 2, 20, 66, 96].map((x) => [x, r1(lipZ(x) - 5.8), 2.4, BLACK - 1, x > 50 ? 11.6 : 7.6, 13]), ...[[-74, -1], [-50, -1], [-27, -1], [-58, 1], [-32, 1]].map(([z, q]) => [r1(divideX(z) + q * (divideHalf(z) - 5.8)), z, 2.4, BLACK - 1, q > 0 ? 11.6 : 7.8, 13]), ...[[70, -1], [100, -1], [68, 1], [98, 1]].map(([x, q]) => [x, r1(eastZ(x) + q * (EASTHALF - 5.7)), 2.3, BLACK - 1, q < 0 ? 11.6 : 7.6, 13]),
];

/* ------------------------------------------------------------------ the shape of the land */
/** Hills of sand and rock: [x, z, up, r]. */
export const HILLS = [[4, 44, -1.2, 12], [26, 44, 1.6, 10], [-6, -22, 3, 11], [32, -28, 4.5, 10], [-66, -12, 4, 14], [-84, -30, 5, 13], [-112, 18, 6, 15], [-118, -40, 7, 17], [-100, 88, 5, 16], [-60, 90, 3.4, 14], [20, 104, 5, 14], [-44, 104, 4, 12], [100, -36, 5, 14], [112, 96, 6, 18], [78, 96, 3, 14], [-6, -58, 2.4, 9], [118, 36, 5, 10], [-76, -66, 3, 10]];
/** Level places: [x, z, r, soft, y]. */
const FLAT = [[-32, 91, 9, 8, 5], [KETTLE.x, KETTLE.z, 10, 8, 2.6], [-66, 50, 13, 9, 2.6], [-86, 58, 6, 6, 2.6], [-38, 40, 4, 6, 2.8], [82, 36, 34, 8, 3], [92, 14, 27, 5, 3], [92, 58, 27, 5, 3], [BRINK.x, BRINK.z, 9, 7, 3.6], [POTS.x + 6, POTS.z, 17, 12, POTS.y], [GARDEN.gate[0], GARDEN.gate[1] + 5, 4, 5, 2.6]];
/** Metres into the rock that closes the land in on the west, the south and the east (more than 0). */
const edgeAt = (x, z) => Math.max(-122 - x + (vnoise(z * 0.06, 1) - 0.5) * 9, x - 123 + (vnoise(z * 0.06, 9) - 0.5) * 8, z - 104 + (vnoise(x * 0.06, 5) - 0.5) * 7);
/** The sand without the Trench and the Cut. */
export function bedAt(x, z) {
  const X = x - SHIFT[0], Z = z - SHIFT[2]; let h = FLOOR + 0.35 * Math.sin(X * 0.16 + Z * 0.05) + 0.3 * Math.sin(Z * 0.19 - X * 0.07);
  for (const [a, b, up, r] of HILLS) { const q = ((x - a) ** 2 + (z - b) ** 2) / (r * r); if (q < 7) h += up * Math.exp(-q); }
  for (const [a, b, r, soft, y] of FLAT) { const d = Math.hypot(x - a, z - b); if (d < r + soft) h = lerp(y, h, smooth(r, r + soft, d)); }
  { const d = Math.hypot(x - GARDEN.x, z - GARDEN.z); if (d < GARDEN.r + 16) h = Math.max(0.6, h - GARDEN.deep * (1 - smooth(9, GARDEN.r + 3, d))) + GARDEN.rim * Math.exp(-(((d - GARDEN.r - 2) / 5) ** 2)); /* never under 0.6: what lies lower counts as water for js/core/land.js */ }
  const e = edgeAt(x, z); if (e > -9) h += 13 * smooth(-9, 6, e) + Math.max(0, e - 6) * 0.5;
  { const d = Math.hypot(x - LIFT.wheel[0], z - LIFT.wheel[1]); if (d < 9) h = lerp(5, h, smooth(2.6, 9, d)); } /* two people turn it, one on either side: level sand for both */ return h;
}
/** The sand. */
export function sand(x, z) {
  let h = bedAt(x, z); const t = trenchIn(x, z), c = cutIn(x, z);
  if (t > 0) h = lerp(h, BLACK + 1.2 * Math.sin(x * 0.11) * Math.sin(z * 0.09), smooth(0, 5.6, t)); else if (c > 0) h = lerp(h, CUTFLOOR + 0.6 * Math.sin(z * 0.2), smooth(0, 4.6, c));
  return h;
}
/** The same, for whoever stands on it (js/world/physics.js). */
export const terrainAt = sand;
export function buildField() { const { x0, z0, cell, nx, nz } = GRID, W = nx + 1, H = nz + 1, h = new Float32Array(W * H), wade = new Float32Array(W * H); for (let j = 0, k = 0; j < H; j++) for (let i = 0; i < W; i++, k++) h[k] = sand(x0 + i * cell, z0 + j * cell); return { ...GRID, W, H, h, wade }; }

/* ------------------------------------------------------------------ where it is dry */
const inBell = (B) => (x, y, z) => y > B.y - 0.25 && y < B.y + B.h + 1.5 && (x - B.x) ** 2 + (z - B.z) ** 2 < (B.r + 0.25) ** 2, inRoom = (R) => (x, y, z) => x > R.x0 && x < R.x1 && z > R.z0 && z < R.z1 && y > R.y - 0.5 && y < R.y + R.h;
export const DRY = [{ id: 'kettleRoom', at: inBell(KETTLE) }, { id: 'wynRoom', at: inBell(WYN) }, { id: 'pumproom', at: inRoom(PUMP) }, { id: 'office', at: inRoom(OFFICE) }, { id: 'strongroom', at: (x, y, z) => { const { at: [a, b, c], w, d, h } = HOLDS.strongroom; return Math.abs(x - a) < w / 2 && Math.abs(z - c) < d / 2 && y > b - 0.5 && y < b + h; } }];
/** Which room with air in it this is, or null. The Holds answer for themselves. */
export const dryIn = (x, y, z) => { for (const d of DRY) if (d.at(x, y, z)) return d.id; return null; };

/* ------------------------------------------------------------------ names */
const H = bellOf('haddow'), at3 = (o, k = 0) => ({ x: o.at[0], z: o.at[2] + o.d / 2 - 3 + k, y: o.at[1], ry: 3.14 }), D1 = DECKS[0], D3 = DECKS[2], K = KETTLE, Wy = WYN;
/** Named places. y only where it is not the ground. ry is the way to face. */
export const PLACES = {
  ropeFoot: { x: ROPE.x - 1, z: 93.4, ry: 3.5 }, landing: { x: -32, z: 89, ry: 3.0 }, lookout: { x: -30.6, z: 82, ry: 2.98 }, hearLight: { x: -24.6, z: 87.4, ry: 2.98 }, lift: { x: LIFT.x + 2.6, z: LIFT.z - 1.4, ry: -1.1 }, liftWheel: { x: LIFT.wheel[0] + 0.9, z: LIFT.wheel[1] - 1, ry: -0.7 },
  square: { x: -66, z: 50, ry: 3.14 }, kettleUnder: { x: K.x + 2.4, z: K.z + 2, ry: -2.2 }, kettleHole: { x: K.x, z: K.z, y: K.y - 0.3, ry: 0 }, kettleRoom: { x: K.x + 2, z: K.z + 2.6, y: K.y, ry: -2.6 }, kettle: { x: K.x + 2, z: K.z + 2.6, y: K.y, ry: -2.6 }, bucket: { x: K.x - 2.6, z: K.z - 1.6, y: K.y, ry: 0.9 }, stove: { x: K.x - 1, z: K.z - 4.2, y: K.y, ry: 0 }, bed: { x: K.x + 3.6, z: K.z - 2.4, y: K.y, ry: -1 },
  clam: { x: CLAM.x + 2.6, z: CLAM.z + 1.4, ry: -1.9 }, sparksPost: { x: -58.8, z: 53, ry: 0.8 }, haddowBell: { x: H.x + 4.6, z: H.z + 3, y: H.y, ry: -2 }, arena: { x: -75.6, z: 48.6, y: H.y, ry: 1.57 }, arenaFoe: { x: -68.2, z: 48.6, y: H.y, ry: -1.57 }, haddowChain: { x: -77.6, z: 48.2, y: H.y, ry: 1.2 }, junoChain: { x: -78, z: 46.6, y: H.y, ry: 1.4 }, heroChain: { x: -76.4, z: 49.6, y: H.y, ry: 2.2 }, shackle: { x: -66.4, z: 47.6, y: H.y, ry: -1.6 },
  downStop: { x: -40.6, z: 43.6, ry: 2.5 }, upStop: { x: -56.8, z: 38.4, y: 25, ry: -1.9 }, tables: { x: -14, z: 11, y: 7, ry: 0 }, hullTop: { x: -11.4, z: 64, y: 14.6, ry: 1.2 }, kelpwood: { x: 14, z: -24, ry: 3.14 }, wreckRibs: { x: -98, z: -2, ry: -2.6 },
  gangway: { x: 66, z: 36, ry: 1.57 }, yard: { x: 84, z: 38, ry: 1.57 }, shop: { x: 100.4, z: 36, ry: 1.57 }, teaSelf: { x: 97, z: 45.4, ry: 0.6 }, ticketSelf: { x: 72, z: 32.6, ry: 1.7 }, board: { x: BOARD.x, z: BOARD.z + 2.2, ry: 3.14 }, junoBoard: { x: BOARD.x + 0.8, z: BOARD.z + 1, ry: 0.2 }, officeDoor: { x: 97.4, z: 14, y: D3, ry: 1.57 }, office: { x: 103, z: 14, y: D3, ry: 1.57 }, florinDesk: { x: 106.6, z: 14, y: D3, ry: 1.57 },
  pumpDoor: { x: 91, z: 57, y: D1, ry: 1.57 }, pumproom: { x: 97, z: 57, y: D1, ry: 1.57 }, pump: { x: PUMP.pump[0], z: PUMP.pump[1], y: D1, ry: -1.57 }, pump2: { x: 102.4, z: 61.6, y: D1, ry: 1.9 }, pump3: { x: 102.4, z: 55.8, y: D1, ry: 1.3 }, needle: { x: 109, z: 54.4, y: D1, ry: 2 }, hatch: { x: 85.4, z: 15.5, y: D1, ry: 1.57 },
  hold1: at3(HOLDS.hold1), hold2: at3(HOLDS.hold2), hold3: at3(HOLDS.hold3), strongroom: at3(HOLDS.strongroom), strongFoe: { x: 0, z: -63, y: -90, ry: 0 }, lastDoor: { x: 0, z: -69, y: -90, ry: 0 }, tarrow: { x: -8.6, z: -53.4, y: -90, ry: -1.57 },
  gardenGate: { x: GARDEN.gate[0], z: GARDEN.gate[1] + 4, ry: -2.86 }, garden: { x: -39.4, z: -49.4, ry: 3.1 }, hill: { x: HILL.x, z: HILL.z, ry: 0 }, plimGarden: { x: -43.4, z: -49, ry: 2.7 }, pipGarden: { x: -35.6, z: -49.6, ry: -2.8 }, haddowGarden: { x: -46.6, z: -51, ry: 2.3 }, junoGarden: { x: -36.8, z: -46.8, ry: -2.9 },
  lastTop: { x: -28, z: -68, ry: 3.1 }, brink: { x: 20, z: -72.6, ry: 3.14 }, brinkFoe: { x: 20, z: -87, y: 2, ry: 0 }, potground: { x: 68, z: -46, ry: 1.3 }, wynUnder: { x: Wy.x - 2.6, z: Wy.z + 2.4, ry: 2.3 }, wynHole: { x: Wy.x, z: Wy.z, y: Wy.y - 0.3, ry: 0 }, wynRoom: { x: Wy.x - 1.6, z: Wy.z + 2.2, y: Wy.y, ry: 2.2 }, wynTable: { x: Wy.x + 0.2, z: Wy.z - 2.6, y: Wy.y, ry: 0 }, wynSeat: { x: Wy.x + 1.25, z: Wy.z - 2.6, y: Wy.y, ry: -1.57 }, junoSeat: { x: Wy.x - 0.85, z: Wy.z - 2.6, y: Wy.y, ry: 1.57 },
  potEdge: { x: 61, z: -67, ry: -2.8 }, potCam: { x: 55.6, z: -61, ry: 2.4 }, rung: { x: 66, z: -62.4, ry: -2.4 }, jars: { x: 88, z: 40, ry: -1.2 }, clamPal: { x: -103, z: 40, ry: 1.2 }, signalLamp: { x: 6, z: -76, ry: 3.14 },
};
PLACES.spawn = PLACES.landing; PLACES.plumb = PLACES.square; PLACES.sunkcost = PLACES.gangway; PLACES.wynBell = PLACES.wynUnder; PLACES.haddow = PLACES.haddowBell; PLACES.pip = { x: -26.6, z: 86, ry: -2.4 };
/** Where people are found when no scene has moved them. */
export const NPCS = {
  finch: { x: -35.4, z: 91.4, ry: 1.9 }, juno: { x: -29.2, z: 91.6, ry: -2.6 }, ivo: { x: -35, z: 86.4, ry: 2.2 }, pip: PLACES.pip, plimsoll: PLACES.bucket, crabb: { x: CLAM.x, z: CLAM.z + 1.9, ry: 0.4 }, haddow: PLACES.haddowChain, sparks: { x: -56.4, z: 53.2, ry: -0.9 }, blott: { x: -64.6, z: 45.2, y: 8.2, ry: 1.2 }, fathom: { x: 2.4, z: -73, ry: 2.9 }, pipLine: { x: -37.6, z: 45.8, ry: 2.9 },
  florin: { x: 109.4, z: 14, y: D3, ry: -1.57 }, ballast: PLACES.pump, wyn: PLACES.wynSeat, wynOut: { x: 72, z: -51, ry: -2 }, buyer1: { x: 78.6, z: 33.4, ry: -1.2 }, buyer2: { x: 80, z: 16.6, y: D1, ry: 0.9 }, junoCost: PLACES.junoBoard, junoPots: PLACES.potEdge, plimGarden: PLACES.plimGarden,
};
/** Where other people stand about: [x, y or null for the ground, z, ry]. */
export const CROWD = [[-70.6, null, 53.4, 0.6], [-68.4, null, 54.8, -2.6], [-61, null, 48.4, -1.2], [-72, null, 47.2, 1.9], [-55.2, null, 57.6, 2.6], [-51.8, null, 53.6, -0.6], [-80.4, null, 61.4, 2.2], [-90.4, null, 60.2, 1.4], [-59.4, 8.2, 49.2, 0.6], [-51.2, 10.8, 39.6, 0.9], [-66.8, 13.4, 28, -2.4], [-78.8, 16, 28.4, -2.6], [-91.8, 18.6, 35, -1.8], [-100.4, 21.4, 46.8, -1.2], [-106.6, 11.6, 50.4, -1], [-88.6, 24.4, 52.4, -0.8], [-75.4, 5.9, 43.6, 2.8], [-81.6, 5.9, 41.4, 1.2]];
export const COSTCROWD = [[75, null, 38.6, 1.2], [77, null, 40, -2.2], [90.6, null, 33.4, 2.4], [92.6, null, 41.8, -0.6], [97.6, null, 31, 1.9], [80.4, null, 44.6, 0.4], [74.6, D1, 18.6, 0.4], [92.6, D1, 18.8, 0.2], [99.4, D1, 12, -1.4], [76.4, 10.8, 18.4, 0.6], [88.8, 10.8, 19, -0.2], [104, 10.8, 17.6, -0.4], [75.6, D1, 53.6, 2.8], [86, D1, 54, 3], [80, 10.8, 53.8, 2.6], [98.6, 10.8, 54.2, 3.2], [82.6, D3, 17.4, 0.2], [90, D3, 54.4, 3]];
/** `leaks`: three neighbours who each have what the others need; `rota`: six people of Sunk Cost with a free Tuesday; `letters`; `signals`: where Pip's three messages are read; `pots`: Wyn's seven, with somebody in each. All [x, y or null, z, ry] */
export const LEAKS = [[-60, 8.2, 44.4, 2.6], [-61.6, 13.4, 31.6, 0.7], [-101.6, 11.6, 51, 0.5]], ROTA = [[72.6, null, 41.6, -1], [84.6, D1, 18.4, 0.3], [97, 10.8, 18.2, 0.5], [78.4, D3, 17.8, 0.8], [83.4, 10.8, 54.6, 2.9], [73.4, D3, 55, 2.2]], LETTERS = [[-34, null, 70, 0.4], [28, null, 4, 1.2], [-102, null, 74, -0.8], [12, null, -54, 2.2], [96, null, 80, 0.6]], SIGNALS = [[-29.4, null, 81, 3], [6, null, -76, 3.1], [-96, null, -78, 2.9]];
export const POTLIST = [[8, null, 22, 0.6], [-44, null, -8, 1.4], [30, null, -12, -0.8], [-4, null, 104, 2.4], [-88, null, 78, 0.2], [66, null, 82, 1.9], [9.8, 4.6, 56, 0]];
/** Points that are certainly firm ground (js/region.js, `firm`). */
export const FIRM = ['landing', 'square', 'downStop', 'kelpwood', 'gangway', 'gardenGate', 'brink', 'potground'];
/** Manyhands' five lost mittens: 1 on the Tables' last bell, 2 behind the kettle under the Rafter, 3 in the ribs in the kelp wood, 4 up in Sunk Cost's crow's nest, 5 on the bottom of the Cut. [x, z, ry, y] */
export const STONES = [[-5.6, -8.2, 0.4, 21], [-90.6, 49, 1.2, null], [22, -43, -1.4, null], [77.4, 15.2, 1, 27], [52.4, 20, -1.6, null]];
/** Bits of stormglass: [x, z, y]; y null = on the ground. */
export const SHARDS = [[-112, 78, null], [-54, 80, null], [7.6, 54.2, 4.6], [32.5, 31.5, 13.5], [-98, 42.2, 21.4], [38, -34, null], [-70, -30, null], [-112, -14, null], [111, 58, 16.4], [70, 74, null], [-14, -52, null], [96, -30, null]];
/** Chests: [x, z, ry, y]. The last three stand in cages behind a two-handed wheel. */
export const CHESTS = [[-27.4, -3.2, 0.8, 25], [-106, 47, -0.35, 11.6], [36, -16, -0.8, null], [-110, -66, 0.6, null], [98.8, 59.6, -2.2, 21.6], [-24, 72, 2.5, null], [-84, -14, 1.2, null], [74, 68.6, 2.6, null]];
export const WHEELS = [{ chest: 5, x: -27.4, z: 71, ry: 1.2 }, { chest: 6, x: -80.6, z: -13, ry: -1.2 }, { chest: 7, x: 77.4, z: 69.4, ry: -1.4 }];
/** Rows and rings of people for the great scenes. */
const row = (n, x, z, dx, dz, side) => Array.from({ length: n }, (_, i) => [r1(x + dx * i + (i % 2 ? side : -side) * -dz), null, r1(z + dz * i + (i % 2 ? side : -side) * dx), r1(Math.atan2(-dx, -dz))]);
export const HAUL = row(20, 63, -64.6, 0.86, 1.02, 0.34), QUEUE = row(8, -35, 97, 1.15, -0.5, 0.2), FREECLAM = Array.from({ length: 12 }, (_, i) => { const a = -2.6 + i * 0.44; return [r1(CLAM.x + Math.sin(a) * 3.3), null, r1(CLAM.z + Math.cos(a) * 3.3), r1(a + Math.PI)]; }), WYNRUN = [[75, null, -51, -2.4], [71, null, -55.6, -2.4], [67, null, -60, -2.5], [63.6, null, -63, -2.6]], DESK = [[106.6, D3, 14, 1.57], [103.6, D3, 18.4, 3.1]];

/* ------------------------------------------------------------------ places to fight: where the two stand */
const near = (cx, cz, r, y0 = -9, y1 = 99) => (x, z, y = 0) => (x - cx) ** 2 + (z - cz) ** 2 < r * r && y > y0 && y < y1, inBox = (R, y0, y1) => (x, z, y = 0) => x > R.x0 && x < R.x1 && z > R.z0 && z < R.z1 && y > y0 && y < y1;
export const FIGHTS = [
  { id: 'haddow', at: near(H.x, H.z, H.r + 2, H.y - 3, H.y + 9), mine: [-75.6, H.y, 48.6], foe: [-68.2, H.y, 48.6] }, { id: 'pumproom', at: inBox(PUMP, 4, 10.5), mine: [96.4, D1, 57.6], foe: [103.4, D1, 58.6] }, { id: 'office', at: inBox(OFFICE, 15, 21), mine: [103.7, D3, 17.1], foe: [103.7, D3, 10.4] }, { id: 'strongroom', at: near(0, -60, 16, -99, -60), mine: [0, -90, -55], foe: [0, -90, -62.6] },
  { id: 'brink', at: near(BRINK.x, BRINK.z, 12), mine: [20, null, -74], foe: [20, 2, -87], far: 16 }, { id: 'yard', at: inBox(YARD, 0, 5), mine: [78.6, null, 37], foe: [86, null, 37] }, { id: 'board', at: near(BOARD.x, BOARD.z, 5, 0, 5), mine: [76.8, null, 28.4], foe: [84, null, 28.4] }, { id: 'square', at: near(-66, 50, 7, 0, 7), mine: [-69.8, null, 50.6], foe: [-62.6, null, 50.6] }, { id: 'landing', at: near(-32, 90, 9), mine: [-35.4, null, 86.6], foe: [-28.2, null, 86.6] },
  { id: 'potground', at: near(68, -46, 14), mine: [65, null, -44], foe: [72.2, null, -43.4] }, { id: 'garden', at: near(GARDEN.x, GARDEN.z, 14), mine: [-43.6, null, -46.6], foe: [-36.4, null, -46.6] }, { id: 'terrace', at: near(-14, 10, 7.5, 5, 14), mine: [-17.6, 7, 10], foe: [-10.4, 7, 10] },
  { id: 'stern', at: inBox(SHIP.stern, 4, 10), mine: [72.6, D1, 16], foe: [79.8, D1, 16] }, { id: 'bow', at: inBox(SHIP.bow, 4, 10), mine: [72.6, D1, 56], foe: [79.8, D1, 56] }, { id: 'stern2', at: inBox(SHIP.stern, 10, 16), mine: [96, 10.8, 16], foe: [103.2, 10.8, 16] }, { id: 'bow2', at: inBox(SHIP.bow, 10, 16), mine: [94, 10.8, 57], foe: [101.2, 10.8, 57] }, { id: 'stern3', at: inBox(SHIP.stern, 16, 24), mine: [82, D3, 15], foe: [89.2, D3, 15] }, { id: 'bow3', at: inBox(SHIP.bow, 16, 24), mine: [82, D3, 57], foe: [89.2, D3, 57] },
];

/* ------------------------------------------------------------------ who lives where */
/** Who and how strong: js/data/foes.js, DOWNWATER. The first that contains you is where you are; y: undefined asks for the ground. */
export const ZONES = [
  { id: 'holds', name: 'The Holds', contains: (x, z, y = 0) => y < -46, spawns: FOE.holds || [] },
  { id: 'trench', name: 'The Trench', contains: (x, z, y = 0) => y < -4 && trenchIn(x, z) > 0 || trenchIn(x, z) > 1 || (shore(x, z) === 'home' && x > -14 && z < -64), spawns: FOE.trench || [] },
  { id: 'potground', name: 'Pot Ground', contains: (x, z) => shore(x, z) === 'pots', spawns: FOE.potground || [] },
  { id: 'sunkcost', name: 'Sunk Cost', contains: (x, z) => shore(x, z) === 'cost', spawns: FOE.sunkcost || [] },
  { id: 'garden', name: 'The Deep Garden', contains: near(GARDEN.x, GARDEN.z, GARDEN.r + 6), spawns: FOE.garden || [] },
  { id: 'landing', name: 'The Landing', contains: (x, z) => z > 80 && x > -62, spawns: FOE.landing || [] },
  { id: 'plumb', name: 'Plumb', contains: (x, z) => x < -34 && z > 6, spawns: FOE.plumb || [] },
  { id: 'tables', name: 'The Tables', contains: (x, z) => z > -16 && x > -36, spawns: FOE.tables || [] },
  { id: 'kelpwood', name: 'The Kelp Woods', contains: () => true, spawns: FOE.kelpwood || [] },
];
/** Sea grass up to the waist, where omens hide: x, z, r. */
export const TALL = [
  [-20, 80, 3], [-6, 100, 3], [8, 90, 3], [-49, 91, 3], [-44, 74, 3], [-86, 72, 3], [-108, 66, 3], [-104, 30, 3], [-92, 22, 3], [-62, 16, 3], [-34, 56, 2.8], [-2, 40, 3], [10, 34, 3], [18, 20, 3], [30, 60, 3], [28, 14, 3], [0, 0, 3], [-20, 34, 2.8], [34, 70, 3], [10, 74, 3],
  [4, -20, 3], [20, -22, 3], [30, -40, 3], [6, -50, 3], [22, -54, 3], [-4, -40, 3], [30.6, -58, 2.8], [-60, -24, 3], [-74, -18, 3], [-96, -20, 3], [-86, -46, 3], [-108, -52, 3], [-78, -74, 3], [-104, -72, 3], [-30, -10, 3], [10, -68, 2.8], [28, -74, 2.6], [0, -78, 2.6],
  [-34, -44, 2.4], [-52, -54, 2.6], [-28, -62, 2.4], [-44, -74, 2.6], [64, -28, 2.6], [86, -30, 2.8], [96, -44, 3], [92, -66, 3], [72, -70, 2.8], [66, 76, 3], [84, 78, 3], [100, 74, 3], [64, 2, 2.6], [84, -2, 3], [104, 0, 3], [118, 24, 2.6],
];
/** Woods of kelp, as high as towers: [x, z, r, how many, how high]. */
export const KELP = [[14, -30, 13, 26, 22], [32, -44, 8, 14, 19], [4, -58, 9, 14, 17], [33, -58, 5, 8, 14], [-6, -10, 6, 9, 14], [18, 24, 6, 9, 13], [40, 14, 5, 7, 12], [-34, 62, 5, 7, 12], [36, 74, 7, 10, 15], [-4, 100, 8, 10, 14], [-92, 12, 9, 14, 17], [-80, -8, 8, 12, 18], [-108, -30, 9, 14, 20], [-98, -76, 9, 12, 16], [-70, -62, 6, 9, 15], [-116, 36, 7, 9, 16], [-88, 88, 9, 13, 17], [-58, 98, 7, 9, 13], [66, 88, 8, 10, 16], [96, 94, 9, 12, 17], [84, -8, 6, 7, 12], [96, -66, 7, 9, 13], [-60, -34, 6, 8, 14]];
/** Where nothing wild may stand and nothing may grow: x, z, radius. */
export const KEEP = [...[...CHESTS, ...STONES].filter((q) => q[3] === null).map(([x, z]) => [x, z, 2]), ...SHARDS.filter((q) => q[2] === null).map(([x, z]) => [x, z, 2]), ...[...LEAKS, ...ROTA, ...LETTERS, ...SIGNALS, ...POTLIST].filter((q) => q[1] === null).map(([x, , z]) => [x, z, 1.8]), ...Object.values(PLACES).filter((p) => p.y === undefined).map((p) => [p.x, p.z, 2.6]), ...ROCKS.map((q) => [q[0], q[2], q[3] * 1.3]), ...RAFTERFEET.map(([x, z, r]) => [x, z, r + 1.5]), ...HULLS.map((q) => [q.x, q.z, q.size * 4.6]), [HULL.x, HULL.z, 12], [TOWER.x, TOWER.z, 5], [KETTLE.x, KETTLE.z, 9], [-66, 50, 11], [CLAM.x, CLAM.z, 5], [-32, 90, 9], [-30, 78, 4], [LIFT.x, LIFT.z, 4], ...BUBBLES.map(([x, z, r]) => [x, z, r + 0.8]), [83, 36, 20], [92, 14, 14], [104, 14, 13], [78, 14, 12], [92, 58, 14], [104, 58, 13], [78, 58, 12], [HILL.x, HILL.z, 9], [BRINK.x, BRINK.z, 8], [BRINK.x, BRINK.z + 9, 6], [WYN.x, WYN.z, 6], [68, -46, 6], [62, -65, 6], ...WHEELS.map((q) => [q.x, q.z, 2]), ...POTSTACKS.map(([x, z, r]) => [x, z, r + 1])];

/* ------------------------------------------------------------------ courses (js/core/race.js): lines of rings, [x, y, z, ry, r] */
const line = (pts, r) => pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)]; return [...p, r1(Math.atan2(b[0] - a[0], b[2] - a[2])), r]; });
/** The Down Line against the clock: rings on this side and that of the current; steering through them is the race, forward is faster. k along its points, side in metres to the right. */
const onLine = (id, l) => { const P = currentOf(id).pts; return l.map(([k, side]) => { const i = Math.min(P.length - 2, Math.floor(k)), t = k - i, p = P[i].map((v, j) => lerp(v, P[i + 1][j], t)), dx = P[i + 1][0] - P[i][0], dz = P[i + 1][2] - P[i][2], l = Math.hypot(dx, dz) || 1; return [r1(p[0] - dz / l * side), r1(p[1]), r1(p[2] + dx / l * side)]; }); };
export const DLINE = { id: 'dline', kind: 'stream', current: 'dline', par: 21, start: { x: -40.6, z: 44.6, ry: 2.5 }, line: line(onLine('dline', [[2, 1.4], [4, -1.4], [6, 1.4], [8, -1.4], [10, 1.4], [12, -1.4], [14, 1.4], [16, -1.4], [18, 1.4], [20, -1.4], [21.6, 0]]), 1) };
/** Across the coral tables without touching the bottom: from the terrace over the three tables, the hull, the long current, the three bells, and down the slide. */
export const DTABLES = { id: 'dtables', kind: 'leap', par: 58, floor: 3.6, start: { x: -14, y: 7, z: 12.6, ry: 0 }, line: line([[-12.8, 10.6, 23.4], [-15.6, 12.8, 33.6], [-12.6, 15, 43.6], [-11.4, 16.6, 62], [2.5, 14.4, 84], [16.5, 6, 60], [40, 12, 39], [22, 18.4, 16.5], [10, 20.8, 4.5], [-4.5, 23, -5], [-27.5, 16.4, 6], [-14, 9, 10]], 2.8), shelves: [[-14, 7, 12.6], [-12.8, 8.6, 23.4], [-15.6, 10.8, 33.6], [-12.6, 13, 43.6], [-11.4, 14.6, 63.4], [-11.4, 14.6, 63.4], [-11.4, 14.6, 63.4], [-11.4, 14.6, 63.4], [22, 16.4, 13.4], [10, 18.8, 1.4], [-4.5, 21, -8.2], [-4.5, 21, -8.2]] };
/** Down the last current into the Trench: `sweeps`, where the light goes across (k 0..1 along it), and what comes at you: [k, side, size]. Hit means slower, never back. */
export const DCHASE = { id: 'dchase', kind: 'stream', current: 'last', start: { x: -28, z: -68, ry: 3.1 }, sweeps: [0.16, 0.34, 0.5, 0.66, 0.82], rocks: [[0.2, 1.2, 1.2], [0.26, -1.4, 1.1], [0.31, 0.2, 1], [0.39, -1.2, 1.3], [0.45, 1.3, 1.1], [0.54, 0, 1.2], [0.6, 1.4, 1.1], [0.64, -1.3, 1.2], [0.71, 0.9, 1], [0.77, -0.8, 1.2], [0.86, 1.2, 1]], line: line([[20, 5.2, -74]], 4) };
