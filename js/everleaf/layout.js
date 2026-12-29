// The Everleaf as data: where the ground lies, what stands on it, what hangs over it. No pictures here. x east, z south, y up, metres. ry is the way to face (0 = south, 1.57 = east, 3.14 = north). See CONTRACT6.md section G.
// Three storeys: the floor (y 0..3), the branches (Stay 21..28, the Long Swing 16..20), the crown (46). South to north: the Tea River, Stay (west) and the Long Swing (middle), one great root right across from the river to the west edge (WALL),
// and behind it Underleaf (east), the Moss Ring, the deep wood (north-west) and the Eldest (north). Until gate 'longswing' opens nobody gets past the root, not through the air either.
//
// WHAT THE STORY FINDS HERE (world.points.<name>; people in points.npc.<name>; everything below exists)
//   fland    landing, gangplank, anne (her deck), jetty (where one says goodbye), stairFoot, ivoStep (he sits on it)          fstay   stairTop, square (before the guest house), burrDoor, burrHouse (inside), burrTable, ivoBed (his chest under it), bramShop, lookout, basketFoot, basketTop
//   fvine    practice (deck; the practice vine hangs before it), firstCap (what you fall on), swing1..swing4 (the four branches of the try-out)          fwilda   nearly (Wilda's arena), bridgeHead, bridgeGap (the last board), farhead (the other side), wayDown (the hatch in the rail: the ropes to Underleaf)
//   funder   market, mabStall, tent (Farthing's, outside), tentIn, jokes (the buyer), lamps (Juno waits here), marketGate          fmoss   moss, arena, arenaFoe (the two stumps), mosswellHome (his front door, in Underleaf's west end), coat
//   fring    bark (before the company's door), barkIn = ring1, ring2, ring3 (where you come into each hall), stair1..stair3 (the foot of the stair that leads out of it: gates ring2, ring3, jarroom), jar9 (Clemency's own), orderBook          ffar   jarroom, greatJar, farthingTop
//   ffirst   crown, twig (where she sits: the leaf hangs under it), crownIvo, crownBram, crownFront (whoever talks to her)          fnever   climbFoot, crown, crownFoe (it, in the battle), headTop, rung (pressed into the bark)          ffall   LEAFPATH (the way the first leaf takes), leafEnd
//   fbye     burrDoor, street, jetty          side quests   guests[0..3], owners[0..4], marks[0..4] (on the stair), SEED (three places), SINGERS 'song', nettie = moss, LEAVES (twenty golden ones), scissors = nearly          always   stones[0..4], shards[0..11], chests[0..7]
// GATES (world.setGate(id, open)): 'longswing' two arches under the great root (ARCHES), the hatch in Nearly's rail and the rope across the Nearly Bridge | 'eldest' the company's door | 'ring2' 'ring3' 'jarroom' the foot of the stair out of hall 1, 2, 3 | 'crown' from the jar room out on the platform | 'basket' it goes | 'bridge' the last four metres of the Nearly Bridge are there
// VINES may have `need`: a flag. CAPS: goal = a leap may bend towards it; to = the number of the perch it always throws you to; roof = a mushroom of Underleaf, you can stand under it.
// Who does what: js/everleaf/solids.js makes everything in this file solid (decks, bridges, rails, stair, huts, roots, trunks, the shell and floors of the Eldest). land6 draws trunks, boughs, roots, ground, river, every vine and cap, Neverwing on the tree, the crown and the bare decks of the Long Swing (DECKS), nearly and the climb.
//   town6 draws Stay: STREET, STAIR, HOUSE, HUTS, BRIDGES, NEARLYBRIDGE, BASKET, all RAILS, the boards of the decks that say `of: 'town6'`, JETTY and the Patient Anne. under6 draws HALLS (inside of the Eldest from r 12.4 inwards: floors, stairs, gallery, jars), the company's door, MOSS's stumps, TENT, STALLS, UNDERHOUSES. engine6 turns RINGS. Builders draw on exactly these shapes and add solids only for things that are not in here.
import { clamp, lerp, smooth, vnoise } from '../world/util.js';
import { EVERLEAF } from '../data/foes.js';

const TAU = Math.PI * 2, r1 = (v) => Math.round(v * 100) / 100;
export const BOUNDS = { minX: -128, maxX: 126, minZ: -118, maxZ: 108 };
export const GRID = { x0: -150, z0: -141, cell: 3, nx: 100, nz: 88 };
export const SEA = 0, FLOOR = 1.2, NIL = 2;                                       // the river; the floor of the wood; the ground round the Eldest
export const caveSdf = () => 9, caveFloor = () => 0, caveHead = () => 0, CAVE_TOP = -1e9;

/* ------------------------------------------------------------------ Stay */
/** The trunk Stay hangs round, its street, and the hole in the street the stair comes up through (from angle to angle; x = X + cos a, z = Z + sin a), which leaves a way round it on the outside. */
export const STAY = { x: -62, z: 40, r: 7 };
export const STREET = { x: -62, z: 40, y: 24, r0: 7, r1: 13.5, hole: { a0: 2.51, a1: 4.2, r0: 7, r1: 10.75 } };
/** Bram's stair: three flights round the trunk with a landing between them, ri..ro from the trunk to the rail. It goes round against the clock (angles get smaller). flights: [angle, angle, y, y]. */
export const STAIR = (() => { const y0 = FLOOR, y1 = 24, a0 = 0.55, a1 = 2.51 - TAU * 2, rest = 0.4, turn = (a0 - a1 - 2 * rest) / 3, up = (y1 - y0) / 3, flights = []; let a = a0, y = y0; for (let i = 0; i < 3; i++) { flights.push([a, a - turn, y, y + up]); a -= turn; y += up; if (i < 2) { flights.push([a, a - rest, y, y]); a -= rest; } } return { x: STAY.x, z: STAY.z, ri: 7, ro: 10.6, a0, a1, y0, y1, steps: 114, flights }; })();
/** A spot on the stair: k 0 at the foot .. 1 at the top, r from the middle of the trunk. [x, y, z, ry looking up it] */
export function stairAt(k, r = 8.9) { const S = STAIR, a = lerp(S.a0, S.a1, k); let y = S.y0; for (const [p, q, u, v] of S.flights) if (a <= p + 1e-6 && a >= q - 1e-6) { y = lerp(u, v, (p - a) / (p - q)); break; } return [S.x + Math.cos(a) * r, y, S.z + Math.sin(a) * r, Math.atan2(Math.sin(a), -Math.cos(a))]; }
/** Up and down beside the street, once you are allowed: a round basket on a rope. y0..y1 its floor. */
export const BASKET = { x: -46.7, z: 40, r: 1.3, y0: FLOOR + 0.2, y1: 24 };

/** The Long Swing: the clearing of the try-out, moved as one piece (SHIFT). Its four branches, ten vines and ten caps lie to each other exactly as the player knows them. */
export const SHIFT = [-22, 5, 8];
const mv = ([x, y, z, ...r]) => [x + SHIFT[0], y + SHIFT[1], z + SHIFT[2], ...r];
/** Where you can stand up there: [x, y, z, r], y the boards. The first four are the try-out's; ids and who draws the boards in DECKINFO. */
export const DECKS = [
  ...[[0, 11, 0, 6.2], [0, 12.5, 47, 5.6], [45, 15, 61, 5.8], [21, 14, 17, 5.2]].map(mv),
  [-72, 24.5, 10, 11], [-93, 27.5, 26, 6], [-76.5, 22, 69, 6.5], [-62, 28, 71, 5], [-49, 21.5, 4, 5.4],
  [34, 18, 14, 7], [70, 17.6, 22, 4.6], [24, 46, -95.6, 10],
];
export const DECKINFO = [{ id: 'swing1' }, { id: 'swing2' }, { id: 'swing3' }, { id: 'swing4' }, { id: 'burr', of: 'town6' }, { id: 'wash', of: 'town6' }, { id: 'bram', of: 'town6' }, { id: 'lookout', of: 'town6' }, { id: 'practice', of: 'town6' }, { id: 'nearly' }, { id: 'farhead' }, { id: 'crown' }];
export const deckOf = (id) => { const i = DECKINFO.findIndex((d) => d.id === id), [x, y, z, r] = DECKS[i]; return { x, y, z, r }; };
/** Auntie Burr's, The Just One More Night, at the north end of its deck with its back to the tree. A real room inside (walls 0.35 inside this). front 0: the door looks south, on the square. door, windows: [x, wide, sill, top] in the south wall. */
export const HOUSE = { id: 'burrHouse', x: -72, z: 5.2, y: 24.5, w: 11, d: 6.8, h: 3.4, roof: 3, front: 0, wall: 0.35, door: [-72, 1.6, 0, 2.3], windows: [[-75.4, 1.5, 0.9, 2.1], [-68.6, 1.5, 0.9, 2.1]] };
/** Houses like bird boxes. x, z the middle, y their floor, w along the front, d deep, h to the eaves; front: the way the door looks. Solid. More of them hang on the trunks where nobody walks (BOXES). */
const onStreet = (id, a, w, d, h, roof, paint, of) => ({ id, x: r1(STAY.x + Math.cos(a) * (STAY.r + d / 2 - 0.2)), z: r1(STAY.z + Math.sin(a) * (STAY.r + d / 2 - 0.2)), y: 24, w, d, h, roof, front: Math.atan2(Math.cos(a), Math.sin(a)), paint, of });
export const HUTS = [
  { id: 'bramShop', x: -79.6, z: 70.6, y: 22, w: 4.6, d: 3.4, h: 2.7, roof: 1.6, front: 1.9, paint: 0xd99a4e, of: 'Bram’s: planks, pencils, one stair rail too many' },
  onStreet('tea', -0.62, 3.6, 2.7, 2.6, 1.5, 0xd8604a, 'tea, and another one'), onStreet('kettle', 0.42, 3.4, 2.6, 2.5, 1.4, 0x3f8f8a, 'kettles mended'), onStreet('post', 1.42, 3.2, 2.5, 2.5, 1.5, 0xe0a83c, 'letters nobody has finished'), onStreet('choir', 2.12, 3, 2.5, 2.5, 1.4, 0x7a5aa8, 'the Evening Song'), onStreet('north', -1.32, 3.2, 2.6, 2.5, 1.4, 0x5a9a4e, 'the wedding party'),
  { id: 'washer', x: -96, z: 24.6, y: 27.5, w: 3.4, d: 3, h: 2.5, roof: 1.5, front: 1.35, paint: 0xe8c48a, of: 'washing' }, { id: 'keeper', x: -63, z: 73.2, y: 28, w: 2.6, d: 2.2, h: 2.4, roof: 1.3, front: 3.0, paint: 0x3f7fa6, of: 'a telescope nobody has looked away from' },
];
/** Little houses on trunks, out of reach: [x, y, z, ry, size, paint]. Nobody stands on them: no solids. */
export const BOXES = [[-62, 29.6, 47.4, 0, 1.2, 0xe0a83c], [-54.8, 31.5, 38, 1.8, 1, 0xd8604a], [-67.6, 30.4, 34.6, -2.4, 1.1, 0x3f8f8a], [-69.4, 34, 41, -1.6, 1, 0x7a5aa8], [-57, 36, 45.4, 0.7, 0.9, 0x5a9a4e], [-67.2, 28.8, -3, 1.4, 1, 0xd8604a], [-76.8, 31, -3.4, -1.5, 1.1, 0xe0a83c], [-65.2, 25, 75.2, 1.3, 0.9, 0x3f8f8a], [-72.9, 27.5, 75.4, -1.2, 1, 0xd8604a], [-94.4, 32.4, 23.6, 1.5, 0.9, 0x5a9a4e], [-19.4, 23, 6.4, 1.6, 0.9, 0xe0a83c], [-22, 25, 54.8, 3.1, 0.9, 0x3f8f8a], [23, 27, 70, -1.6, 0.9, 0x7a5aa8], [34.6, 24.6, 7.7, 0, 0.9, 0xd8604a]];

/** Rope bridges with rails, boards from rim to rim: a, b [x, y, z] (on the rims), w wide. Straight as far as your feet know; the picture may hang a hand lower in the middle. */
const span = (id, p, q, w = 2.2) => { const D = (d) => (d === 'street' ? { x: STREET.x, y: STREET.y, z: STREET.z, r: STREET.r1 } : deckOf(d)), A = D(p), B = D(q), dx = B.x - A.x, dz = B.z - A.z, l = Math.hypot(dx, dz), ux = dx / l, uz = dz / l; return { id, from: p, to: q, a: [A.x + ux * (A.r - 0.25), A.y, A.z + uz * (A.r - 0.25)], b: [B.x - ux * (B.r - 0.25), B.y, B.z - uz * (B.r - 0.25)], w }; };
export const BRIDGES = [span('b1', 'street', 'burr', 2.6), span('b2', 'burr', 'practice'), span('b3', 'burr', 'wash'), span('b4', 'street', 'wash'), span('b5', 'street', 'bram', 2.4), span('b6', 'street', 'lookout')];
/** The finest rope bridge in the world. It stops at `gap` (0..1 along it); the last four metres are gate 'bridge'. */
export const NEARLYBRIDGE = { ...span('nearly', 'nearly', 'farhead', 2.4), gap: 0.845 };

/** Trunks: x, z, r, how high they are solid. As wide as houses. Those with `of` carry a deck. */
export const TREES = [
  { id: 'stay', x: -62, z: 40, r: 7, of: 'street' }, { id: 'burr', x: -72, z: -4.5, r: 4.4, of: 'burr' }, { id: 'prac', x: -53, z: -1.5, r: 3.2, of: 'practice' }, { id: 'bram', x: -69, z: 74.5, r: 3.8, of: 'bram' }, { id: 'wash', x: -98, z: 23, r: 3.6, of: 'wash' },
  { x: -22, z: 6.4, r: 2.6, of: 'swing1' }, { x: -22, z: 57.4, r: 2.4, of: 'swing2' }, { x: 25.6, z: 70.5, r: 2.5, of: 'swing3' }, { x: 1, z: 26.6, r: 2.3, of: 'swing4' }, { x: 34.5, z: 4.6, r: 3, of: 'nearly' }, { x: 73.4, z: 24.6, r: 2.9, of: 'farhead' },
  // the try-out's other trunks, but for three that stood in the way
  { x: -36, z: 32, r: 3.4 }, { x: 2.6, z: 44.6, r: 2.8 }, { x: -30, z: 65.6, r: 3.2 }, { x: 2, z: 84, r: 3.4 }, { x: 14, z: 32, r: 3.2 }, { x: 36, z: 47.4, r: 3.4 }, { x: 18, z: 8, r: 3.4 }, { x: 40, z: 84, r: 3.2 },
  // home side, west and south
  { x: -113, z: 50, r: 4 }, { x: -104, z: 78, r: 3.6 }, { x: -114, z: 6, r: 3.8 }, { x: -46, z: 85, r: 2.8 }, { x: -88, z: 50, r: 3 },
  // round the Moss Ring, the deep wood
  { x: -40, z: -29, r: 3.4 }, { x: -31, z: -41, r: 3 }, { x: -7, z: -17, r: 2.8 }, { x: -9, z: -36, r: 3.4 }, { x: -68, z: -38, r: 4 }, { x: -96, z: -34, r: 3.6 }, { x: -58, z: -70, r: 4.2 }, { x: -92, z: -76, r: 4.4 }, { x: -36, z: -92, r: 3.8 }, { x: -114, z: -56, r: 3.4 }, { x: -22, z: -64, r: 3.2 }, { x: -72, z: -101, r: 3.6 },
  // east and north
  { x: -10, z: -104, r: 3.6 }, { x: 62, z: -100, r: 3.6 }, { x: 68, z: -62, r: 3.8 }, { x: 96, z: -80, r: 4.2 }, { x: 60, z: -20, r: 3.4 }, { x: 98, z: -26, r: 4 }, { x: 108, z: 14, r: 3.6 }, { x: 90, z: 22, r: 3 }, { x: 112, z: 46, r: 4 }, { x: 113, z: 78, r: 3.6 }, { x: 78, z: 91, r: 3 }, { x: 58, z: 89, r: 2.8 }, { x: 24, z: -28, r: 3 },
];
/** The Eldest: r its bark (a shell from r1 outwards; it is hollow), and Neverwing round it: turns, how thick, how far out its middle lies, from height to height; a0 where it comes out of the ground. */
export const ELDEST = { x: 24, z: -72, r: 13.2, r1: 12.4, top: 78 };
export const NEVER = { turns: 4, thick: 1.75, r: 14.7, a0: 0.35, y0: 1, y1: 51 };

/* ------------------------------------------------------------------ the great root */
/** Right across the land, as high as a house: [x, z] along its middle, half as thick as hw, its top at h. North and east of it is `beyond`. */
export const WALL = { hw: 2.7, h: 7.4, pts: [[29, 116], [31, 84], [31.6, 60], [33, 41], [41, 31], [47.4, 21], [47.4, 8], [38, -3], [18, -9.4], [-4, -8.6], [-30, -7.6], [-52, -11], [-72, -13.4], [-100, -11], [-136, -13]] };
/** Two arches under it: [x, z], ry the way through (from home), w wide, h high. Both are gate 'longswing'. */
export const ARCHES = [{ id: 'to Underleaf', x: 31.7, z: 57.6, ry: 1.5708, w: 4.4, h: 3.9 }, { id: 'to the Moss Ring', x: -36.4, z: -8.5, ry: 3.0, w: 4.4, h: 3.9 }];
/** Metres past the middle of the great root (less than 0: this side of it, where Stay is). */
const P = { d: 0, x: 0, z: 0, nx: 0, nz: 0 };
export function wallAt(x, z) { let best = 1e9; const c = WALL.pts; for (let i = 1; i < c.length; i++) { const [ax, az] = c[i - 1], ex = c[i][0] - ax, ez = c[i][1] - az, l2 = ex * ex + ez * ez, t = clamp(((x - ax) * ex + (z - az) * ez) / l2), px = ax + ex * t, pz = az + ez * t, d = Math.hypot(x - px, z - pz); if (d < best) { best = d; const l = Math.sqrt(l2), s = (x - ax) * -ez + (z - az) * ex > 0 ? 1 : -1; P.d = d * s; P.x = px; P.z = pz; P.nx = -ez / l; P.nz = ex / l; } } return P; }
export const beyond = (x, z) => wallAt(x, z).d;
/** Other roots: tubes on the ground, [x, z, r] along them, middle at the ground. Solid; over `r` 0.45 nobody steps on to them. `arch`: [x, y, z, r], over your head, no solid. */
export const ROOTS = [
  [[-40, 90, 1.5], [-47, 80, 1.3], [-52, 68, 0.9], [-53, 60, 0.5]], [[-6, 91, 1.3], [2, 86, 1.5], [12, 78, 1], [15, 70, 0.5]], [[-90, 90, 1.8], [-94, 78, 1.5], [-92, 66, 1]], [[-112, 34, 1.7], [-102, 38, 1.2], [-92, 38, 0.6]], [[-100, -2, 1.5], [-94, 6, 1.1], [-88, 10, 0.6]], [[-8, 30, 0.9], [-14, 38, 0.7]],
  [[-60, -26, 1.3], [-52, -34, 1.5], [-44, -36, 1]], [[-84, -46, 1.6], [-80, -58, 1.8], [-72, -64, 1.2]], [[-104, -84, 1.7], [-100, -96, 1.3]], [[-48, -80, 1.2], [-44, -92, 1.6]], [[-4, -52, 1], [-10, -58, 1.4]], [[44, -52, 1.4], [54, -56, 1.7], [62, -60, 1.3]], [[48, -92, 1.6], [56, -98, 1.4]], [[80, -40, 1.5], [90, -44, 1.8], [98, -52, 1.3]], [[72, -4, 1.4], [82, -8, 1.6], [92, -4, 1]], [[104, 30, 1.6], [106, 40, 1.3]], [[6, -30, 1], [14, -36, 1.3], [18, -44, 0.9]],
];
export const ARCHROOTS = [
  [[-34, -1, 97, 2.2], [-30, 5, 101, 2.1], [-20, 8, 104, 1.9], [-8, 6, 106, 2], [0, -1, 107, 2.2]], [[-74, -1, 86, 2.4], [-68, 6, 92, 2.3], [-58, 9, 98, 2.1], [-46, 7, 104, 2.2], [-40, -1, 108, 2.4]], [[12, -1, 92, 2.4], [14, 7, 98, 2.3], [20, 9, 104, 2.2], [27, 6, 110, 2.4]], [[-108, -1, 88, 2.6], [-104, 8, 96, 2.4], [-96, 10, 104, 2.3], [-88, -1, 112, 2.6]],
  [[-20, 0, -50, 1.4], [-14, 5, -47, 1.3], [-6, 6.4, -48, 1.2], [2, 4, -52, 1.2], [6, 0, -56, 1.4]], [[-84, 0, -20, 1.6], [-78, 5.4, -23, 1.4], [-70, 6, -27, 1.4], [-62, 0, -30, 1.6]], [[46, 0, -40, 1.5], [42, 6, -36, 1.4], [34, 8, -33, 1.4], [26, 0, -32, 1.6]],
];

/* ------------------------------------------------------------------ Underleaf */
export const MARKET = { x: 62, z: 62, r: 10 };
/** Mr. Farthing's tent: two chairs and a box of handkerchiefs. A room with canvas walls, open towards the market (west side, 2.2 wide). */
export const TENT = { x: 84.6, z: 51.4, w: 5.6, d: 5, h: 2.6, front: -1.9, open: 2.2 };
/** Stalls: solid counters under the mushrooms. x, z, w along the front, d, front, what they sell. mab's is the big one. */
export const STALLS = [
  { id: 'mab', x: 54.4, z: 67.8, w: 3.6, d: 1.3, front: 2.3, of: 'things people could not throw away' }, { id: 'jokes', x: 72.4, z: 69.6, w: 2.8, d: 1.1, front: -2.3, of: 'the ends of jokes' }, { id: 'lamps', x: 60, z: 75, w: 3, d: 1.1, front: 3.1, of: 'lamps' }, { id: 'buttons', x: 74.8, z: 60, w: 2.8, d: 1.1, front: -1.5, of: 'buttons, single' }, { id: 'gloves', x: 71.2, z: 52, w: 2.6, d: 1.1, front: -0.7, of: 'left gloves' },
  { id: 'soup', x: 52.4, z: 55.8, w: 3, d: 1.2, front: 1.1, of: 'soup, all day, and it is always night' }, { id: 'keys', x: 66.4, z: 76.4, w: 2.6, d: 1.1, front: 3.4, of: 'keys without doors' }, { id: 'clocks', x: 61, z: 50.6, w: 2.6, d: 1.1, front: 0, of: 'clocks that are nearly right' }, { id: 'maps', x: 88, z: 63.6, w: 2.8, d: 1.1, front: -1.7, of: 'maps of here' }, { id: 'boots', x: 93.8, z: 56, w: 2.6, d: 1.1, front: -1.2, of: 'boots, worn in' },
];
/** Houses of Underleaf, in stumps: x, z, r, h, front. mosswell: his own coat hangs on the door, grown over with ivy. */
export const UNDERHOUSES = [{ id: 'mosswell', x: 43.4, z: 72.4, r: 2.8, h: 3.4, front: 1.9 }, { id: 'nettie', x: 47.6, z: 79.6, r: 2.6, h: 3.2, front: 2.6 }, { id: 'fourth', x: 101.6, z: 66, r: 2.6, h: 3.2, front: -1.6 }, { id: 'fifth', x: 88, z: 82, r: 2.8, h: 3.3, front: -2.8 }, { id: 'sixth', x: 97.6, z: 39.6, r: 2.7, h: 3.2, front: -0.8 }];
/** Forty lamps on strings and posts are under6's; these are the posts: [x, z]. */
export const LAMPPOSTS = [[37.4, 57.6], [43, 61], [49.6, 57], [55.4, 50.4], [66.4, 53.4], [70.4, 63.4], [66.8, 70.6], [56.4, 72.4], [77.8, 54.6], [82, 58.4], [86.4, 69.6], [92, 60], [76.6, 78], [50, 73], [60.4, 40.4], [84, 38.4]];

/* ------------------------------------------------------------------ the Moss Ring, and the Eldest inside */
export const MOSS = { x: -24, z: -24, r: 11.5, stumps: [[-28.6, -24, 0.85], [-19.4, -24, 0.85]] };         // [x, z, r], 0.55 high; the beam of sun stands in the middle
/** Three halls and the jar room, one over the other inside the Eldest, r wide. You come in from the south (the company's door, or up the stair) on to the gallery (r 8 .. 12.4, firm), the rings lie in the middle (r 2 .. 8, RINGS), and the stair out begins in the north
 *  and climbs the EAST wall (ri .. ro) half round to the south door of the next hall, up through a hole in its gallery. The west side of the gallery is clear: there is room to fight. */
export const HALLS = [{ id: 'ring1', y: NIL, h: 13.4 }, { id: 'ring2', y: NIL + 14.7, h: 13.4 }, { id: 'ring3', y: NIL + 29.4, h: 13.4 }, { id: 'jarroom', y: 46, h: 17 }].map((h) => ({ ...h, x: ELDEST.x, z: ELDEST.z, r: ELDEST.r1 }));
export const HALLSTAIR = { ri: 10, ro: 12.4, a0: -1.45, a1: 1.42, hole: 0.72 };          // angles as above: -1.57 north, 0 east, 1.57 south. hole: how much of the next floor is open before its end
export const RINGS = { r0: 2, r1: 8, at: HALLS.slice(0, 3).map((h) => ({ id: h.id, at: [h.x, h.y, h.z], opens: { ring1: 'ring2', ring2: 'ring3', ring3: 'jarroom' }[h.id] })) };
export const DOORS = [{ id: 'eldest', x: 24, z: -59.2, y: NIL, ry: Math.PI, w: 3.4, h: 4.4 }, { id: 'crown', x: 24, z: -84.8, y: 46, ry: Math.PI, w: 3, h: 4 }];      // through the bark
/** One autumn, complete. */
export const GREATJAR = { x: 24, z: -72, y: 46, r: 4.3, h: 9.5 };
/** Out over nothing at the north end of the crown, and she sits at the end of it. */
export const TWIG = { a: [24, 46.6, -104], b: [24, 48.2, -110.6], leaf: [24, 47.5, -110.8] };

/* ------------------------------------------------------------------ vines, perches, caps: the rules are in the head of js/core/vines.js */
/** From a deck, the first vine hangs 2.4 m past the edge; from vine to vine it is about twelve. feet: how high your feet are on it, about. */
const hang = (x, z, feet, len = 10.5) => [x, feet + 1.1 + len * 0.8, z, len];
/** The climb: five laps of the same three things in a spiral round the Eldest: off a small branch, vine, vine, on to a cap, and it throws you up to the next branch. Angles in degrees from the first branch. */
const CLIMB0 = { x: ELDEST.x, z: ELDEST.z, r: 21.4, a0: 184, step: 85, y0: 5, up: 8.2, n: 5 };
const spiral = (deg, r = CLIMB0.r) => { const a = deg / 57.29578; return [r1(ELDEST.x + Math.cos(a) * r), r1(ELDEST.z + Math.sin(a) * r)]; };
export const CLIMBSHELVES = Array.from({ length: 5 }, (_, i) => { const [x, z] = spiral(CLIMB0.a0 + i * CLIMB0.step); return [x, r1(CLIMB0.y0 + i * CLIMB0.up), z, 2.7]; });
export const VINELIST = [
  ...[hang(0, 8.6, 11), hang(0.6, 20.2, 11.4), hang(-0.4, 32, 11.8), hang(7.8, 50, 12.8), hang(18.8, 54.8, 13.4, 11), hang(30, 57.6, 14, 11), hang(15.6, 11.4, 13.2), hang(-9.4, 6, 11.4, 9.5), hang(-12.4, 13.6, 11, 13), hang(33, 45, 13.6, 14)].map((v, i) => ({ id: 'vine' + (i + 1), a: mv(v) })),
  { id: 'practice', a: hang(-41.3, 5.1, 17.6) },                                                                                      // behind the guest house, over the first mushroom, and on to the first branch
  // The try-out only goes round one way. These are the lanes that lead back, and on: found and proved by swinging them (tests/everleaf_route.mjs), so move none of them by eye. ROADS says which belong together
  ...Object.entries({
    bend: [[-8.3, 57.6, 17.7]], hop: [[-28.9, 0.3, 16.8], [-37, -3, 20]], back: [[-15, 48.9, 17.9], [-10.6, 40.6, 17.2], [-14, 31.3, 18.3], [-12, 16.8, 17.1]], home: [[15.1, 75.7, 18.4], [3.4, 76.7, 18.8], [-10.8, 73.2, 18.7], [-15.1, 66.5, 18.2]], over: [[-14.6, 1.2, 16], [-7.7, 10.1, 18.5]],
    near: [[8.7, 23.4, 19.8], [20.8, 15, 17.2]], far: [[25.4, 19.2, 19.5], [15.4, 25.3, 17.7], [8.1, 34.3, 20.3]], down: [[38.4, 22.9, 12.4], [44.9, 30.4, 10.5], [47.7, 39.2, 10], [58.1, 46.3, 6.7]], fall: [[65.7, 29.2, 15.2], [68.6, 39.3, 10.2], [59.1, 42.1, 9]],
  }).flatMap(([id, l]) => l.map(([x, z, feet], i) => ({ id: id + (i + 1), a: hang(x, z, feet), ...(id === 'down' && { need: 'fwilda' }) }))),
  ...Array.from({ length: 5 }, (_, i) => { const d = CLIMB0.a0 + i * CLIMB0.step, y = CLIMB0.y0 + i * CLIMB0.up; return [[16.6, 0.5], [38.4, -0.3]].map(([o, up], k) => { const [x, z] = spiral(d + o, 22.5); return { id: `climb${i + 1}${'ab'[k]}`, a: hang(x, z, y + up) }; }); }).flat(),
].map((v) => ({ ...v, a: v.a.slice(0, 3).map(r1), len: v.a[3] }));
/** [x, y, z, length], as the try-out had them. */
export const VINES = VINELIST.map((v) => [...v.a, v.len]);
/** Where a leap may end: a step in from the edge. The first five are the try-out's. */
export const PERCHES = [
  ...[[1.5, 11, 3.6], [0, 12.5, 43.2], [40.6, 15, 60.4], [24.6, 14, 15.2], [4.4, 11, 1.8]].map((p, i) => { const [x, y, z] = mv(p); return { id: ['swing1', 'swing2', 'swing3', 'swing4', 'swing1b'][i], x, y, z }; }),
  { id: 'practice', x: -46, y: 21.5, z: 4.4 }, { id: 'swing1w', x: -26, y: 16, z: 7.6 }, { id: 'swing4w', x: -4.2, y: 19, z: 23.4 }, { id: 'nearly', x: 29.4, y: 18, z: 15.4 }, { id: 'nearlyDown', x: 38.2, y: 18, z: 17.2 }, { id: 'farhead', x: 69.4, y: 17.6, z: 24.4 }, { id: 'market', x: 58.8, y: FLOOR, z: 57.2 }, { id: 'marketNorth', x: 64, y: FLOOR, z: 50.4 },
  ...CLIMBSHELVES.map(([x, y, z], i) => ({ id: 'shelf' + (i + 1), x, y, z })), { id: 'crown', x: 18, y: 46, z: -92.4 }, { id: 'swing2s', x: -20.6, y: 17.5, z: 55.6 }, { id: 'practiceS', x: -46, y: 21.5, z: 5.6 }, { id: 'practiceN', x: -47.6, y: 21.5, z: 0.2 }, { id: 'swing3s', x: 22.6, y: 20, z: 66 },
];
/** The roads through the air: from where, by which vines, to where; the thumb points at one stop after the other. Between the third and the fourth branch it is caps, up from Underleaf a cap, and the climb is CLIMB. */
export const ROADS = (() => { const P = { practice: [-46, 21.5, 4.4], swing1: [-20.6, 16, 11], swing2: [-22, 17.5, 52], swing3: [20, 20, 68], swing4: [-1, 19, 23], nearly: [31, 18, 14.6], wayDown: [36.6, 18, 18.2], farhead: [68.6, 17.6, 21], market: [58.8, FLOOR, 57.2], marketNorth: [64, FLOOR, 50.4] }; return [['practice', 'swing1', 'practice'], ['swing1', 'practice', 'hop1 hop2'], ['swing1', 'swing2', 'vine1 vine2 vine3'], ['swing2', 'swing1', 'back1 back2 back3 back4'], ['swing2', 'swing3', 'vine4 vine5 vine6'], ['swing3', 'swing2', 'home1 home2 home3 home4'], ['swing4', 'swing1', 'vine7'], ['swing1', 'swing4', 'over1 over2'], ['swing4', 'nearly', 'near1 near2'], ['nearly', 'swing4', 'far1 far2 far3'], ['wayDown', 'market', 'down1 down2 down3 down4'], ['farhead', 'marketNorth', 'fall1 fall2 fall3']].map(([a, b, l]) => ({ id: a + ' to ' + b, from: P[a], by: l.split(' '), to: P[b] })); })();
export const perchNo = (id) => PERCHES.findIndex((p) => p.id === id);
/** The Cap Run: all the way across Underleaf over everybody's heads, and the roofs of the market. In order. */
export const CAPRUN = [[44, 3.4, 50.4, 2.6, 15.5], [47.6, 4.6, 60, 2.8, 15.5], [51.8, 5.8, 69.4, 3.1, 16], [60, 6.8, 76, 3, 16], [70, 7.6, 75.6, 3.3, 16], [77.6, 7, 68.4, 3, 16], [76.6, 6.2, 58, 3.1, 16], [74, 5.6, 48, 3, 15.5], [82.4, 6.6, 42.4, 2.8, 16], [92, 7.6, 46, 3, 16], [97.4, 6.6, 55, 3, 17], [94.4, 5.4, 65, 3.1, 15.5], [89.4, 4, 74, 3.3, 15]];
export const CAPS = [
  ...[[39, 8.4, 50, 2.9, 15.5], [34, 9.2, 39.6, 2.7, 16.5], [29.4, 10.4, 28.6, 2.7, 16, 3]].map(mv), ...[[2.8, 14.6, 3, 24, 0], [-2.4, 27, 3, 24, 1], [9, 57.4, 3, 25, 'swing2s'], [24.4, 60, 3, 26, 2], [32, 49, 3, 26, 2], [30.6, 20, 3, 25, 3], [12.4, 8, 3, 25, 4]].map(([x, z, r, up, to]) => [x + SHIFT[0], FLOOR + 0.45, z + SHIFT[2], r, up, to === 'swing2s' ? perchNo(to) : to]),
  // on the floor under the new roads: whoever falls is thrown up to the next branch
  [-40.4, FLOOR + 0.45, 12.4, 3, 27, perchNo('practice')], [-34, FLOOR + 0.45, 2.6, 3, 25, perchNo('swing1w')], [22.4, FLOOR + 0.45, 16.8, 3, 26, perchNo('nearly')],
  [48.6, FLOOR + 0.45, 29.6, 2.8, 28, perchNo('nearlyDown')], [62.4, FLOOR + 0.45, 28.6, 3, 27, perchNo('farhead')], [39.4, FLOOR + 0.45, 52.6, 1.7, 13], [47.8, FLOOR + 0.45, 53.3, 1.7, 13],
  ...[[-6, 43, 25, 'swing2'], [25.5, 34, 26, 'nearly'], [-6, 4, 25, 'swing1b'], [16.4, 79.4, 26, 'swing3'], [-14, 72, 26, 'swing2s'], [40.5, 26.4, 25, 'nearlyDown'], [-45, -7, 27, 'practiceN'], [-42, 25.5, 28, 'practiceS'], [72, 36.4, 27, 'farhead'], [25, 57, 27, 'swing3s']].map(([x, z, up, to]) => [x, FLOOR + 0.45, z, 3, up, perchNo(to)]),
  ...CAPRUN.map((c) => [...c]),
  // the climb: one at the end of each lap, and five on the ground for whoever falls
  ...Array.from({ length: 5 }, (_, i) => { const [x, z] = spiral(CLIMB0.a0 + i * CLIMB0.step + 71.2, 22.5); return [x, r1(CLIMB0.y0 + i * CLIMB0.up - 0.5), z, 2.5, 21, perchNo(i < 4 ? 'shelf' + (i + 2) : 'crown')]; }),
  ...[[172, 'shelf1'], [235, 'shelf2'], [297, 'shelf2', 28], [18, 'shelf2'], [52, 'shelf1'], [130, 'shelf1']].map(([d, p, r = 23.5]) => [...spiral(d, r), p]).map(([x, z, p]) => [x, NIL + 0.3, z, 2.6, 22, perchNo(p)]),
];
/** Which of them are roofs (you can stand under them: only the stem is solid), and which a leap may bend towards. */
export const CAPINFO = CAPS.map((c) => { const roof = CAPRUN.some((q) => q[0] === c[0] && q[2] === c[2]); return { roof, goal: roof || c[1] > 3 }; });
/** The course of the climb, in order: what you get to, by id or number. k 0..1 along it for world.setClimb. */
export const CLIMB = { start: 'climbFoot', end: 'crown', stops: Array.from({ length: 5 }, (_, i) => ['shelf' + (i + 1), `climb${i + 1}a`, `climb${i + 1}b`, CAPS.findIndex((c) => c[1] === r1(CLIMB0.y0 + i * CLIMB0.up - 0.5) && c[4] === 21)]).flat(), deg0: CLIMB0.a0, deg1: CLIMB0.a0 + CLIMB0.step * 5, y0: CLIMB0.y0, y1: 46, r: CLIMB0.r };
/** Where the climb is, k 0..1 of the way up: [x, y, z, ry (the way it goes on)], and how far up somebody is who is at x, y, z. Neverwing's face comes the same way: world.setClimb(k) is climbAt(k). */
export function climbAt(k, r = 22) { const [x, z] = spiral(CLIMB.deg0 + (CLIMB.deg1 - CLIMB.deg0) * k, r), a = (CLIMB.deg0 + (CLIMB.deg1 - CLIMB.deg0) * k) / 57.29578; return [x, r1(CLIMB.y0 + (CLIMB.y1 - CLIMB.y0) * k), z, Math.atan2(-Math.sin(a), Math.cos(a))]; }
export function climbK(x, y, z) { const all = CLIMB.deg1 - CLIMB.deg0, a = Math.atan2(z - ELDEST.z, x - ELDEST.x) * 57.29578 - CLIMB.deg0, k = (y + 2 - CLIMB.y0) / (CLIMB.y1 - CLIMB.y0), n = Math.round((k * all - a) / 360); return clamp((a + n * 360) / all); }
/** The golden leaves of the try-out, for `leaves`, and for the lads. */
export const LEAVES = [[0, 12.4, 14.4], [0.2, 12.8, 26], [0, 13.6, 38], [4.2, 14, 48.4], [13, 15.4, 52.4], [24.4, 16, 56.4], [35.6, 16, 61], [39, 15.4, 50], [34, 16, 39.6], [29.4, 17.4, 28.6], [18.2, 14.6, 13.6], [10.4, 13.4, 8.2], [-9.4, 11, 6], [-12.4, 10, 13.6], [33, 13, 45], [2.8, 8.4, 14.6], [45, 17.2, 64.4], [24.4, 9, 60], [23, 16.2, 14], [-2, 14.7, 50.4]].map(mv);

/* ------------------------------------------------------------------ courses (js/core/race.js): lines of rings, [x, y, z, ry, r] */
const line = (pts, r) => pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)]; return [...p, r1(Math.atan2(b[0] - a[0], b[2] - a[2])), r]; });
/** Wilda's time on the Long Swing: the whole round and home to the Nearly Bridge. */
export const SWINGRUN = { id: 'fswing', kind: 'vine', par: 32, start: { x: -26, y: 16, z: 10, ry: 0.4 }, line: line([[-21.7, 17.6, 22.4], [-22, 18, 34], [-22, 20.2, 51], [-9, 19.4, 60.4], [2.4, 20.4, 64.4], [18.6, 22.7, 68.4], [17, 16.1, 58], [12, 16.9, 47.6], [7.4, 18.1, 36.6], [-1, 21.7, 25], [11.8, 20.4, 21], [30, 20.7, 15.2]], 2.6) };
export const CAPSRUN = { id: 'fcaps', kind: 'cap', par: 32, start: { x: 50.7, y: FLOOR, z: 55.5, ry: -2.3 }, line: line(CAPRUN.map(([x, y, z]) => [x, y + 1.4, z]), 3) };
/** Up the Eldest with Neverwing behind you: from the first branch to the crown. line: the branches one after the other; shelves: where you are put back to. */
export const CLIMBRUN = { id: 'fclimb', kind: 'climb', start: { x: CLIMBSHELVES[0][0], y: CLIMBSHELVES[0][1], z: CLIMBSHELVES[0][2] }, line: line([...CLIMBSHELVES.slice(1).map(([x, y, z]) => [x, y, z]), [18, 46, -92.4]], 2.4), shelves: [...CLIMBSHELVES, [18, 46, -92.4]].map(([x, y, z], i) => ({ x, y, z, ry: climbAt(i / 5 + 0.03)[3] })), length: 160 };
/** A maple key that wants to go further than any of its family: from the lookout through three places without putting it down, and into the moss. land: [x, y, z, r] where it wants to end up. */
export const SEED = { id: 'fseed', kind: 'glide', start: { x: -60.4, y: 28, z: 67.4, ry: 1.9 }, line: line([[-42, 24, 60.6], [-11, 19.5, 49.4], [4, 15, 38]], 3.4), land: [-6, FLOOR, 33.4, 5] };
/** The way the first leaf takes from her hand to the ground: past the climb, the Nearly Bridge, Stay's windows, the long way round to the middle of the clearing. */
export const LEAFPATH = [[24, 47.4, -110.8], [38, 45.6, -104], [47, 43.4, -84], [46, 40.6, -58], [40, 37.4, -30], [30, 33.8, -8], [24, 30.6, 14], [6, 28.6, 16], [-16, 27.2, 18], [-36, 26, 22], [-46.4, 24.8, 34], [-45, 23, 47], [-32, 20.4, 54], [-14, 17.2, 54], [-3, 13.6, 47], [2, 9.4, 38], [-3, 5, 34], [-6, FLOOR, 36]];

/* ------------------------------------------------------------------ rails: [x, y, z] to [x, y, z], 1.05 high. Whoever is behind one stays there. Made round the decks of Stay, Nearly, farhead and the crown, along bridges, stair and street */
const round = (id, X, Y, Z, R, gaps, n = 30) => { const out = [], a = (i) => (i / n) * TAU, open = (t) => gaps.some(([g, half]) => Math.abs(Math.atan2(Math.sin(t - g), Math.cos(t - g))) < half); for (let i = 0; i < n; i++) { if (open((a(i) + a(i + 1)) / 2)) continue; out.push({ of: id, a: [X + Math.cos(a(i)) * R, Y, Z + Math.sin(a(i)) * R], b: [X + Math.cos(a(i + 1)) * R, Y, Z + Math.sin(a(i + 1)) * R] }); } return out; };
const wayTo = (c, x, z) => Math.atan2(z - c.z, x - c.x);
export const RAILS = (() => {
  const out = [], all = [...BRIDGES, NEARLYBRIDGE], gaps = (id, c) => all.filter((b) => b.from === id || b.to === id).map((b) => { const p = b.from === id ? b.b : b.a; return [wayTo(c, p[0], p[2]), (b.w / 2 + 0.25) / c.r + 0.05]; });
  { const c = { ...STREET, r: STREET.r1 }; out.push(...round('street', c.x, c.y, c.z, c.r - 0.15, [...gaps('street', c), [0, 0.12]], 48)); const h = STREET.hole, n = 9; for (let i = 0; i < n; i++) { const p = lerp(h.a0, h.a1, i / n), q = lerp(h.a0, h.a1, (i + 1) / n), at = (a) => [c.x + Math.cos(a) * (h.r1 + 0.05), c.y, c.z + Math.sin(a) * (h.r1 + 0.05)]; out.push({ of: 'street', a: at(p), b: at(q) }); } const e = (r) => [c.x + Math.cos(h.a1) * r, c.y, c.z + Math.sin(h.a1) * r]; out.push({ of: 'street', a: e(STREET.r0), b: e(h.r1) }); }
  for (const id of ['burr', 'wash', 'bram', 'lookout', 'practice', 'nearly', 'farhead', 'crown']) { const c = deckOf(id), g = gaps(id, c); if (id === 'practice') g.push([wayTo(c, -41.3, 5.1), 0.5]); if (id === 'nearly') g.push([wayTo(c, 22, 17), 0.62], [wayTo(c, 38.4, 22.9), 0.36]); if (id === 'farhead') g.push([wayTo(c, 65.7, 29.2), 0.5]); if (id === 'crown') g.push([Math.PI / 2, 0.36], [wayTo(c, 9.6, -90), 0.4]); out.push(...round(id, c.x, c.y, c.z, c.r - 0.15, g, Math.round(c.r * 3.4))); }
  const beside = (b, k0, k1) => { const dx = b.b[0] - b.a[0], dz = b.b[2] - b.a[2], l = Math.hypot(dx, dz), s = b.w / 2 + 0.02, at = (k, q) => [lerp(b.a[0], b.b[0], k) + dz / l * s * q, lerp(b.a[1], b.b[1], k), lerp(b.a[2], b.b[2], k) - dx / l * s * q]; for (const q of [-1, 1]) out.push({ of: b.id, a: at(k0, q), b: at(k1, q) }); };
  for (const b of BRIDGES) beside(b, 0, 1); beside(NEARLYBRIDGE, 0, NEARLYBRIDGE.gap);
  const S = STAIR; for (const [p, q, u, v] of S.flights) { const n = Math.max(2, Math.ceil((p - q) / 0.24)); for (let i = 0; i < n; i++) { const at = (k) => { const a = lerp(p, q, k); return [S.x + Math.cos(a) * (S.ro - 0.08), lerp(u, v, k), S.z + Math.sin(a) * (S.ro - 0.08)]; }; out.push({ of: 'stair', a: at(i / n), b: at((i + 1) / n) }); } }
  return out;
})();
export const JETTY = { x0: -23, x1: -10, z0: 89, z1: 95.6, y: 1.35 };                     // boards on piles, from the bank to her side
/** The Patient Anne beside the jetty. y: her waterline; the deck lies 1.5 over it. */
export const ANNE = { x: -13, z: 99, y: 0, ry: 1.5708 };

/* ------------------------------------------------------------------ names */
const J = HALLS[3].y, [h1, h2, h3] = HALLS.map((h) => h.y), S = STAIR, stairK = (k, r) => { const [x, y, z, ry] = stairAt(k, r); return { x: r1(x), y: r1(y), z: r1(z), ry }; }, ivoStep = stairK(0.004, 9.6);
/** Named places. y only where it is not the ground. ry is the way to face. */
export const PLACES = {
  landing: { x: -20, z: 90, y: JETTY.y, ry: 3.14 }, gangplank: { x: -14, z: 94.4, y: JETTY.y, ry: 0 }, anne: { x: ANNE.x, z: ANNE.z, y: 1.75, ry: 1.57 }, jetty: { x: -17.4, z: 93, y: JETTY.y, ry: 0.6 }, stairFoot: { x: -52, z: 48, ry: 3.6 }, ivoStep, stairTop: { x: -69.4, z: 48, y: 24, ry: 0.9 }, street: { x: -52, z: 45.4, y: 24, ry: -1 }, basketFoot: { x: -44.4, z: 40, ry: -1.57 }, basketTop: { x: -50.4, z: 40, y: 24, ry: 1.57 },
  square: { x: -72, z: 14.6, y: 24.5, ry: 3.14 }, burrDoor: { x: -72, z: 10, y: 24.5, ry: 3.14 }, burrHouse: { x: -72, z: 6.4, y: 24.5, ry: 3.14 }, burrTable: { x: -69.6, z: 5, y: 24.5, ry: 1.2 }, ivoBed: { x: -75.4, z: 4.2, y: 24.5, ry: -1.8 }, bramShop: { x: -76, z: 68.4, y: 22, ry: -1.2 }, washdeck: { x: -91, z: 28, y: 27.5, ry: 2 }, lookout: { x: -60.4, z: 68.6, y: 28, ry: 1.9 },
  practice: { x: -47, z: 4.2, y: 21.5, ry: 1.45 }, firstCap: { x: -40.4, z: 12.4, y: FLOOR + 0.45, ry: 2.6 }, swing1: { x: -21.6, z: 11.4, y: 16, ry: 0 }, swing2: { x: -20.6, z: 53, y: 17.5, ry: 1.2 }, swing3: { x: 20.4, z: 66.4, y: 20, ry: -2.8 }, swing4: { x: 1.6, z: 23.4, y: 19, ry: 1.9 },
  nearly: { x: 31.4, z: 13.2, y: 18, ry: 1.4 }, bridgeHead: { x: 38.6, z: 15, y: 18, ry: 1.36 }, bridgeGap: { x: 60.6, z: 19.9, y: 17.66, ry: 1.36 }, farhead: { x: 68.6, z: 21, y: 17.6, ry: -1.8 }, wayDown: { x: 36.6, z: 18.2, y: 18, ry: 0.5 },
  marketGate: { x: 37.4, z: 55.4, ry: 1.4 }, market: { x: 62, z: 62, ry: 1.57 }, mabStall: { x: 56.4, z: 66, ry: -0.8 }, jokes: { x: 70.4, z: 67.8, ry: 0.8 }, tent: { x: 79.6, z: 49.8, ry: 1.25 }, tentIn: { x: 83.6, z: 51, ry: 1.25 }, lamps: { x: 86.4, z: 59.6, ry: -1.6 }, mosswellHome: { x: 47.4, z: 71.2, ry: -1.3 }, coat: { x: 46.6, z: 71.4, ry: -1.3 },
  moss: { x: -24, z: -17.4, ry: 3.14 }, arena: { x: -28, z: -21.4, ry: 1.57 }, arenaFoe: { x: -20.6, z: -21.4, ry: -1.57 }, deepwood: { x: -82, z: -28, ry: 3.14 }, bark: { x: 24, z: -55, y: NIL, ry: 3.14 }, barkIn: { x: 24, z: -61.4, y: h1, ry: 3.14 }, ring1: { x: 24, z: -61.4, y: h1, ry: 3.14 }, ring2: { x: 24, z: -61.4, y: h2, ry: 3.14 }, ring3: { x: 24, z: -61.4, y: h3, ry: 3.14 },
  stair1: { x: 22.6, z: -82.6, y: h1, ry: 1.7 }, stair2: { x: 22.6, z: -82.6, y: h2, ry: 1.7 }, stair3: { x: 22.6, z: -82.6, y: h3, ry: 1.7 }, jar9: { x: 14, z: -68.6, y: h2, ry: -1.2 }, orderBook: { x: 14.4, z: -76.4, y: h3, ry: -1.9 }, jarroom: { x: 24, z: -61.6, y: J, ry: 3.14 }, greatJar: { x: 24, z: -72, y: J, ry: 0 }, farthingTop: { x: 19.4, z: -64.4, y: J, ry: 0.9 },
  climbFoot: { x: -4.7, z: -67.8, y: NIL, ry: 3 }, crown: { x: 24, z: -90, y: 46, ry: 3.14 }, crownFoe: { x: 24, z: -100, y: 46, ry: 0 }, crownFront: { x: 24, z: -102.4, y: 46, ry: 3.14 }, crownIvo: { x: 20.4, z: -99.6, y: 46, ry: 2.7 }, crownBram: { x: 27.8, z: -98.4, y: 46, ry: -2.6 }, twig: { x: TWIG.b[0], z: TWIG.b[2], y: TWIG.b[1], ry: 0 }, headTop: { x: 24, z: -112, y: 44, ry: 0 }, rung: { x: 27.4, z: -85.2, y: 46, ry: 3.14 }, leafEnd: { x: -6, z: 36, ry: 3.14 },
};
PLACES.spawn = PLACES.landing; PLACES.underleaf = PLACES.market; PLACES.nettie = PLACES.moss;
/** Where people are found when no scene has moved them. */
export const NPCS = {
  finch: { x: -16.6, z: 91.2, y: JETTY.y, ry: 2.6 }, juno: { x: -21.8, z: 91.4, y: JETTY.y, ry: 2.2 }, clemency: { x: -13, z: 91, y: JETTY.y, ry: 3 }, ivo: ivoStep, bram: { x: -77.4, z: 66.4, y: 22, ry: 1.2 }, burr: { x: -70.4, z: 11, y: 24.5, ry: 0 }, blott: { x: -60, z: 72, y: 28, ry: 1 }, wilda: { x: 38, z: 13.4, y: 18, ry: -1.4 }, mab: { x: 53.8, z: 68.6, ry: 2.3 }, farthing: { x: 85.8, z: 51.9, ry: -1.9 }, farthingTop: { x: 24.4, z: -62.6, y: J, ry: -1.9 }, junoLamps: { x: 89.6, z: 59, ry: -1.6 },
  mosswell: { x: -28, z: -23, ry: 1.57 }, nettie: { x: -20, z: -23, ry: -1.57 }, buyer1: { x: 73.4, z: 70.8, ry: -2.3 }, buyer2: { x: 20, z: -61.8, y: h1, ry: 2.2 }, buyer3: { x: 14.6, z: -66.8, y: h2, ry: 2 },
};
/** Where other people stand about: Stay [x, y, z, ry], Underleaf [x, z, ry]. */
export const CROWD = [[-50.8, 24, 36.6, -1], [-49.8, 24, 44.6, -2.2], [-54.4, 24, 50.6, 2.6], [-61.6, 24, 52, 3], [-66.6, 24, 51.2, -2.6], [-55.4, 24, 29.4, 0.6], [-62.8, 24, 27.8, 0.2], [-79, 24.5, 12.6, 1.2], [-65.4, 24.5, 12.4, -1.4], [-77, 24.5, 17.6, 2.2], [-67.4, 24.5, 17.2, -2.4], [-80, 24.5, 7.4, 1.4], [-63.8, 24.5, 6, -1.2], [-94, 27.5, 29.6, 1.6], [-90, 27.5, 23.4, -0.6], [-73, 22, 72.6, -2.6], [-73.2, 22, 65.8, -1.4], [-65, 28, 68.4, -2.2], [-51.4, 21.5, 6, 0.6], [-51.6, 24, 41.6, -1.6]];
export const UNDERCROWD = [[57.6, 57.4, 0.8], [66.4, 58, -0.8], [58, 65.2, 2.2], [66.8, 66.2, -2.4], [52.8, 60.6, 1.4], [70.6, 55, 0.4], [75, 63.4, -1.4], [62.4, 72.4, 0.4], [68.8, 73.4, -2.6], [80.6, 64, 1.2], [84.6, 61.8, -1.6], [90.4, 58, 1.4], [86.4, 66.4, 0.2], [48, 65.6, 1.2], [62.8, 53.4, 3], [79.4, 48, 2.4]];
/** guests: four of Burr's who would each leave if only one thing were settled. owners: whom five things of Mab's belong to. [x, y or null for the ground, z, ry] */
export const GUESTS = [[-75.6, 24.5, 7.0, 0.4], [-93.4, 27.5, 29.8, 1.2], [-57, 28, 70, 1.6], [-51.4, 24, 47.6, -0.8]], OWNERS = [[-65.4, 24, 29.2, 0.3], [-72.6, 22, 67, 1.4], [45.4, null, 77.2, 2.2], [-84, null, 68, 2.4], [85.8, null, 71.6, -2.4]];
/** Ivo's height, cut into the trunk every birthday: five spots on the stair, the lowest the youngest. */
export const MARKS = [0.07, 0.29, 0.5, 0.71, 0.93].map((k) => { const p = stairK(k, 8.1), a = Math.atan2(p.z - S.z, p.x - S.x); return { ...p, ry: Math.atan2(-Math.cos(a), -Math.sin(a)) }; });
/** Points that are certainly firm ground (js/region.js, `firm`). */
export const FIRM = ['landing', 'stairFoot', 'market', 'moss', 'deepwood', 'bark', 'leafEnd'];
/** Five pressed leaves in frames of twigs: 1 beside the way to the stair, 2 on the washing deck, 3 behind the fifth house of Underleaf, 4 in the deep wood, 5 on the farhead over the unfinished bridge. [x, z, ry, y] */
export const STONES = [[-30, 74.6, 1.4, null], [-96.4, 29, 2, 27.5], [92.6, 85.4, -2.4, null], [-100, -58, 0.9, null], [71.6, 19.4, -1, 17.6]];
/** Bits of stormglass: [x, z, y]; y null = on the ground. */
export const SHARDS = [[-86, 77, null], [-108, 24, null], [22, 40, null], [-78.6, 73, 22], [23, 73.4, 20], [-2.4, 21.6, 19], [104, 60, null], [56, 82.6, null], [100, -8, null], [-46, -56, null], [-110, -92, null], [54, -82, null]];
export const CHESTS = [[-112, 66, 1.4, null], [-59.4, 73, 2.4, 28], [-26, 54.6, 2.15, 17.5], [68.2, 18.7, 0.5, 17.6], [104, 86, -2.4, null], [-52, -44, 0.8, null], [96, -66, -1.2, null], [18.6, -99, 0.7, 46]];      // x, z, ry, y
/** The singing mushrooms, who know how the Evening Song ends. */
export const SINGERS = [{ id: 'song', opens: null, x: -92, z: 62, r: 2.9, tune: [4, 2, 3, 1, 0], stones: [0, 1, 2, 3, 4].map((note, i) => { const a = 0.9 + i * 1.2566; return { x: r1(-92 + Math.cos(a) * 2.9), z: r1(62 + Math.sin(a) * 2.9), y: undefined, note, sign: note }; }) }];

/* ------------------------------------------------------------------ places to fight: where the two stand, in places too high or too grand to search for one */
const near = (cx, cz, r, y0 = -9, y1 = 99) => (x, z, y = 0) => (x - cx) ** 2 + (z - cz) ** 2 < r * r && y > y0 && y < y1, D = (id) => deckOf(id), up = (id, m = 2.5) => { const d = D(id); return near(d.x, d.z, d.r + m, d.y - 3, d.y + 9); }, inHall = (i) => near(ELDEST.x, ELDEST.z, 13, HALLS[i].y - 1, HALLS[i].y + 13);
export const FIGHTS = [
  { id: 'nearly', at: up('nearly'), mine: [30.4, 18, 14.6], foe: [37.6, 18, 13.4] }, { id: 'square', at: up('burr'), mine: [-75.6, 24.5, 15.2], foe: [-68.4, 24.5, 15.2] }, { id: 'crown', at: up('crown', 4), mine: [24, 46, -91.9], foe: [24, 46, -99.7], far: 13 }, { id: 'moss', at: near(-24, -24, 12.5), mine: [-27.6, null, -20.6], foe: [-20.4, null, -20.6] },
  { id: 'market', at: near(62, 62, 11), mine: [58.4, null, 61], foe: [65.6, null, 61] }, { id: 'lamps', at: near(88, 60, 6), mine: [83.6, null, 68.6], foe: [83.2, null, 61.4] }, { id: 'jarroom', at: inHall(3), mine: [16.6, 46, -65.2], foe: [23.6, 46, -62.2] }, ...[0, 1, 2].map((i) => ({ id: HALLS[i].id, at: inHall(i), mine: [13.9, HALLS[i].y, i === 1 ? -70.2 : -68.4], foe: [13.9, HALLS[i].y, i === 1 ? -77.4 : -75.6] })),
  { id: 'street', at: near(STAY.x, STAY.z, 14.4, 21, 33), mine: [-51.4, 24, 43.6], foe: [-51.4, 24, 36.4] }, ...['swing1', 'swing2', 'swing3', 'swing4'].map((id, i) => { const d = D(id), [ux, uz] = [[1, 0], [-1, 0] /* away from the chest: it stood before the lens */, [0, 1], [1, 0.2]][i], q = [[0, 2.4], [0, -2.2], [-2, 0], [0, -1.4]][i]; return { id, at: up(id), mine: [d.x + q[0] - ux * 3.3, d.y, d.z + q[1] - uz * 3.3], foe: [d.x + q[0] + ux * 3.3, d.y, d.z + q[1] + uz * 3.3] }; }),
  { id: 'stairFoot', at: near(-52, 48, 6), mine: [-46.4, null, 50], foe: [-46.4, null, 57.2] }, { id: 'landing', at: near(-17, 91, 9), mine: [-20.4, null, 86.4], foe: [-13.2, null, 86.4] },
];

/* ------------------------------------------------------------------ who lives where */
/** Inside the Eldest. */
export const inTree = (x, z, y = 0) => (x - ELDEST.x) ** 2 + (z - ELDEST.z) ** 2 < 12.9 ** 2 && y < 63;
export const inBurr = (x, z, y) => y > 23 && y < 28 && Math.abs(x - HOUSE.x) < HOUSE.w / 2 && Math.abs(z - HOUSE.z) < HOUSE.d / 2;
/** Who and how strong: js/data/foes.js, EVERLEAF. The first that contains you is where you are; y: undefined asks for the ground. */
export const ZONES = [
  { id: 'ringwood', name: 'The Ringwood', contains: (x, z, y = 0) => inTree(x, z, y), spawns: EVERLEAF.ringwood },
  { id: 'crown', name: 'The Crown', contains: (x, z, y = 0) => y > 40 && z < -78, spawns: EVERLEAF.crown },
  { id: 'stay', name: 'Stay', contains: (x, z, y = 0) => y > 6 && x < -43 && z > -9, spawns: [] },
  { id: 'river', name: 'The Tea River', contains: (x, z, y = 0) => y < 12.5 && beyond(x, z) < 0 && (z > 66 || x < -43), spawns: EVERLEAF.river },
  { id: 'longswing', name: 'The Long Swing', contains: (x, z, y = 0) => beyond(x, z) < 0 || (y > 12.5 && z > -38), spawns: EVERLEAF.longswing },
  { id: 'underleaf', name: 'Underleaf', contains: (x, z) => x > 30 && z > 30, spawns: EVERLEAF.underleaf },
  { id: 'mossring', name: 'The Moss Ring', contains: near(-24, -24, 21), spawns: EVERLEAF.mossring },
  { id: 'eldest', name: 'The Eldest', contains: near(24, -72, 34), spawns: EVERLEAF.eldest },
  { id: 'deepwood', name: 'The Deep Wood', contains: () => true, spawns: EVERLEAF.deepwood },
];
/** Ferns up to the waist, where omens hide: x, z, r. */
export const TALL = [
  [-34, 80, 3], [-60, 84, 2.8], [-78, 88, 2.6], [-96, 66, 2.6], [-104, 40, 3], [-84, 60, 2.8], [-100, 12, 3], [-84, 36, 2.6], [-44, 54, 2.6], [-28, 38, 3], [-10, 70, 3], [10, 60, 2.8], [8, 14, 3], [-10, 16, 2.6], [20, 46, 2.6], [22, 26, 2.6], [-52, 16, 2.8], [-2, 4, 2.6],
  [42, 40, 2.4], [76, 34, 3], [100, 32, 2.8], [104, 72, 2.8], [74, 84, 2.8], [92, 90, 2.4], [58, 34, 2.6], [-46, -20, 3], [-60, -52, 3.2], [-82, -62, 3], [-104, -44, 3], [-104, -72, 2.8], [-76, -86, 3.2], [-54, -90, 3], [-90, -98, 3], [-30, -56, 3], [-18, -80, 3], [-24, -102, 2.8], [0, -30, 2.8], [2, -90, 2.6],
  [50, -40, 3], [76, -44, 3], [84, -62, 3], [74, -84, 3], [84, -102, 3], [46, -108, 2.6], [104, -46, 3], [78, 6, 3], [100, 0, 2.8], [56, 2, 2.6], [74, -26, 2.8], [6, -48, 2.4],
];
/** Where nothing wild may stand and nothing may grow: x, z, radius. */
export const KEEP = [...[...CHESTS, ...STONES, ...SHARDS].filter((q) => (q.length === 4 ? q[3] : q[2]) === null).map(([x, z]) => [x, z, 2]), ...Object.values(PLACES).filter((p) => (p.y ?? 0) < 3).map((p) => [p.x, p.z, 2.4]), ...TREES.map((t) => [t.x, t.z, t.r * 1.5 + 0.6]), [ELDEST.x, ELDEST.z, 17.5], [STAY.x, STAY.z, 12], [MARKET.x, MARKET.z, MARKET.r], [84, 56, 7], ...STALLS.map((q) => [q.x, q.z, 2.4]), ...UNDERHOUSES.map((q) => [q.x, q.z, q.r + 1.4]), ...CAPS.filter((c) => c[1] < 3).map(([x, , z, r]) => [x, z, r + 0.8]), [MOSS.x, MOSS.z, 9], ...ARCHES.map((a) => [a.x, a.z, 5]), [-44.6, 53.4, 5], [-17, 87, 6], ...SINGERS.flatMap((q) => q.stones.map((t) => [t.x, t.z, 1.2]))];

/* ------------------------------------------------------------------ the shape of the land */
/** z of the river's bank at x. */
export const bankAt = (x) => 91.6 + Math.sin(x * 0.06 + 1) * 1.5 + (vnoise(x * 0.09, 3) - 0.5) * 3 * smooth(14, 30, Math.abs(x + 18));
/** Metres into the banks that close the land in on the west, the north and the east (more than 0). */
const edgeAt = (x, z) => Math.max(-119 - x + (vnoise(z * 0.05, 1) - 0.5) * 7, x - 117 + (vnoise(z * 0.05, 9) - 0.5) * 7, -110 - z + (vnoise(x * 0.05, 5) - 0.5) * 6);
const FLAT = [[STAY.x, STAY.z, 13, 6, FLOOR], [-48, 52, 9, 6, FLOOR], [ELDEST.x, ELDEST.z, 26, 9, NIL], [MOSS.x, MOSS.z, 11, 5, FLOOR], [62, 62, 14, 8, FLOOR], [84, 56, 12, 6, FLOOR], [-20, 88, 8, 5, FLOOR], ...ARCHES.map((a) => [a.x, a.z, 5, 4, FLOOR]), ...CAPS.filter((c) => c[1] < 3).map(([x, , z, r]) => [x, z, r + 1, 5, Math.hypot(x - ELDEST.x, z - ELDEST.z) < 30 ? NIL : FLOOR])];
export function heightAt(x, z) {
  let y = FLOOR + 0.1 + (vnoise(x * 0.045 + 7, z * 0.045) - 0.5) * 1.9 + (vnoise(x * 0.13, z * 0.13 + 4) - 0.5) * 0.5; y = Math.max(0.65, y);
  for (const [X, Z, r, soft, h] of FLAT) { const d = Math.hypot(x - X, z - Z); if (d < r + soft) y = lerp(h, y, smooth(r, r + soft, d)); }
  const e = edgeAt(x, z); if (e > -7) y += 8.5 * smooth(-7, 5, e) + Math.max(0, e - 5) * 0.12;
  const b = z - bankAt(x); if (b > -5) y = lerp(y, 0.75, smooth(-5, -0.5, b)); if (b > 0) y = lerp(0.75, -2.6, smooth(0, 7, b)); if (z > 116) y = Math.max(y, lerp(-2.6, 7, smooth(116, 126, z)));
  return y;
}
export function buildField() {
  const { x0, z0, cell, nx, nz } = GRID, W = nx + 1, H = nz + 1, h = new Float32Array(W * H), wade = new Float32Array(W * H);
  for (let j = 0, k = 0; j < H; j++) for (let i = 0; i < W; i++, k++) { const x = x0 + i * cell, z = z0 + j * cell; h[k] = heightAt(x, z); wade[k] = Math.max(0, z - bankAt(x) - 3.6); }
  return { ...GRID, W, H, h, wade };
}
