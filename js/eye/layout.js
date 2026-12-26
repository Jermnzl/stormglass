// The Eye of the Long Storm as data: which islands hang where, how high, and what stands on them. No rendering here. x east, z south, y up, metres. ry is the way to face (0 = south, 1.57 = east, 3.14 = north). See CONTRACT4.md section H.
// From below to above: the sea of cloud at CLOUD, the Wreck (4), Hush (8) with Isk's perch (16), the Hanging Fleet (24), the Standing Lightning (30), the Paper Wood (36), the Bridge of Names (42 to 51), First Light (52).
//
// WHAT THE STORY FINDS HERE (world.points.<name>; people in points.npc.<name>)
//   hland    wake (= landing), wreckBow, wreckTable, keel (foot of the way up to Hush)          hhush   hushGate (top of that way), hush (square), hushFire, nanDoor, peggyDoor, tamPond, knots (the pole with everybody's knot), stall
//   hkite    perch, kiteStart (the edge you jump from), kiteEnd (where the seventh ring lets you down)          hjuno   fleet (where the wind sets you down), junoDeck
//   hpages   pages[0..2] (the three pieces: fleetPage, lightningPage, paperPage), fleetStones, lightningStones, paperStones (in the middle of each ring of stones), edric, strikes, paperwood
//   hcal     bridge (its foot), bridgeGreen (the meadow before it), caldis, bridgeMid, bridgeHead          hname   arena, lampDoor, lampRoom, desk, tea, firstLog, flame, anneLamp (where the ship comes in), gangplank
//   hstorm   edge (you, looking at her), saltmother = sea (she, 17 m from arenaFoe, her feet at the top of the cloud once setStorm(1) has brought it up)          htell   circle[0..12] (a half ring on the arena, everybody looks out), LAMPS (the eight on the horizon)
//   hend     anne (the boat lies here afterwards, at the Wreck), farewell (Hush), stars (a good place to sit)          always  stones[0..4], shards[0..11], chests[0..7], islets.<id>, ledges.<road> (where to jump for each road of wind)
// GATES (world.setGate(id, open)): 'fleet' the great cabin, 'lightning' a cage of bolts, 'paperwood' a hedge of pages: a piece of your page lies behind each. 'bridge' the storm that stands round the Bridge and First Light (nobody flies in). 'firstlight' the door of the lamp.
// SINGERS open the first three: ids 'fleet' 'strikes' 'paperwood'; three notes, four, five, and the last is the Lull's: 1 4 3 2 0. The story opens 'bridge' and 'firstlight'.
// Who does what: js/eye/solids.js makes everything in this file solid (houses, ships, spans, blocks, trees, stones, the lamp). Builders only DRAW on it, and add solids only for things that are not in here.
import { clamp, lerp, smooth, vnoise } from '../world/util.js';
import { curve } from '../core/kite.js';

export const BOUNDS = { minX: -138, maxX: 138, minZ: -120, maxZ: 116 };
export const GRID = { x0: -144, z0: -126, cell: 1.5, nx: 192, nz: 164 };
export const CLOUD = -22, ABYSS = -60;                                                   // the sea of cloud; and what the land's height says where there is no land
/** Past this the storm turns a flyer round, softly: a rectangle with round corners (r). Metres inside it are less than 0. */
export const EDGE = { x0: -130, x1: 130, z0: -115, z1: 112, r: 40, soft: 12 };
export const offEdge = (x, z) => { const e = EDGE, a = Math.max(e.x0 + e.r - x, x - e.x1 + e.r), b = Math.max(e.z0 + e.r - z, z - e.z1 + e.r); return Math.hypot(Math.max(a, 0), Math.max(b, 0)) + Math.min(Math.max(a, b), 0) - e.r; };

/* ------------------------------------------------------------------ the islands */
/** y: the ground. lobes [x, z, r] make the outline together. deep: how far the rock hangs down in the middle. rough: how uneven it is. */
export const ISLANDS = [
  { id: 'wreck', name: 'The Wreck', y: 4, deep: 11, rough: 0.5, lobes: [[-9, 93, 9], [3, 95, 10], [14, 91, 8.4], [1, 87, 7.4]] },
  { id: 'hush', name: 'Hush', y: 8, deep: 19, rough: 0.22, lobes: [[-4, 48, 17], [10, 50, 13], [-16, 54, 13], [0, 61, 10], [-9, 60, 9], [16, 42, 8], [8, 38, 11], [-15, 38, 12], [-27, 44, 9.4], [-38, 44, 9]] },
  { id: 'fleet', name: 'The Hanging Fleet', y: 24, deep: 12, rough: 0.15, lobes: [[-78, 10, 8.4], [-86, 12, 9], [-94, 10, 7.4]] },
  { id: 'strikes', name: 'The Standing Lightning', y: 30, deep: 20, rough: 1, lobes: [[78, 26, 15], [66, 30, 10], [90, 32, 11], [84, 14, 11], [70, 16, 9]] },
  { id: 'paperwood', name: 'The Paper Wood', y: 36, deep: 21, rough: 0.8, lobes: [[-40, -48, 14], [-54, -44, 11], [-28, -54, 11], [-44, -62, 11], [-50, -65, 7.4], [-32, -38, 9]] },
  { id: 'foot', name: 'The Bridge of Names', y: 42, deep: 15, rough: 0.6, lobes: [[14, -24, 11], [22, -30, 8.4], [5, -31, 9]] },
  { id: 'lamp', name: 'First Light', y: 52, deep: 27, rough: 0.2, lobes: [[72, -76, 17], [62, -70, 13], [80, -86, 17], [84, -70, 11], [58, -61, 7]] },
  // small ones, for those who fly well: a shard, a chest, a view
  { id: 'crumb', islet: true, y: 13, deep: 6, rough: 0.3, lobes: [[-56, 64, 5]] }, { id: 'thimble', islet: true, y: 9, deep: 6, rough: 0.3, lobes: [[37, 78, 5.2]] }, { id: 'button', islet: true, y: 21, deep: 7, rough: 0.3, lobes: [[38, 12, 5.4]] }, { id: 'comma', islet: true, y: 31, deep: 7, rough: 0.3, lobes: [[-74, -36, 5]] },
  { id: 'farthing', islet: true, y: 37, deep: 8, rough: 0.3, lobes: [[112, -12, 5.4]] }, { id: 'postscript', islet: true, y: 43, deep: 8, rough: 0.3, lobes: [[-98, -66, 6]] }, { id: 'needle', islet: true, y: 49, deep: 14, rough: 0.2, lobes: [[-16, 0, 4.6]] }, { id: 'lullaby', islet: true, y: 47, deep: 9, rough: 0.3, lobes: [[2, -86, 6]] },
  { id: 'saucer', islet: true, y: 11, deep: 6, rough: 0.3, lobes: [[-110, 58, 5.4]] }, { id: 'penny', islet: true, y: 18, deep: 7, rough: 0.3, lobes: [[102, 74, 5.6]] },
];
export const isle = (id) => ISLANDS.find((i) => i.id === id);
/** Isk's perch: a knoll at the west end of Hush, flat on top. */
export const PERCH = { x: -38, z: 44, y: 16, flat: 4.8, foot: 18 };
/** Level floors cut into the islands: [x, z, r, how high over the island's y, how soft the edge]. */
export const PADS = [
  [-4, 48, 24, 0, 5], [1, 90, 6, 0, 3], [-84, 11, 14, 0, 2], [78, 26, 8.4, 0.4, 3], [89, 33, 6, 0.6, 3], [95, 36, 3.4, 0.6, 2.4], [-40, -48, 8, 0.4, 3], [-46, -61, 6.4, 0.4, 3], [-51.4, -66, 3.4, 0.4, 2], [14.6, -24.6, 6.4, 0.2, 3], [6.4, -30.4, 3.4, 0, 3], [21, -30, 6, 0, 2], [62, -70, 10, 0, 2], [80, -84, 14, 0, 2], [56, -60.6, 6, 0, 2], [70, -62, 5, 0, 2],
];

/* ------------------------------------------------------------------ Hush: what the sea lost, with people in it */
export const SQUARE = { x: -4, z: 48, r: 7.6, pole: { x: -4, z: 48, r: 0.45, h: 7 } };     // in the middle the pole with one knot for everybody in Hush
export const POND = { x: 14.6, z: 48.6, r: 3.4, y: -0.35 };                               // Tam sails his boat on it. It runs over in the east, and the water falls up (FALLS)
/** Houses: x, z the middle; w along the front, d deep, h to the top of the walls, roof on top of that; front: the way the door looks (ry). of: what it was once. What sticks out over the walls: up to 0.7 m, above 2.4 m. */
export const HOUSES = [
  { id: 'nan', x: -4, z: 35.4, w: 7.4, d: 5.6, h: 3.4, roof: 2, front: 0, of: 'a fishing boat, upside down', round: true },
  { id: 'peggy', x: 9, z: 39.6, w: 5.4, d: 5, h: 4.4, roof: 1.4, front: -0.8, of: 'a wheelhouse with all its windows' },
  { id: 'tam', x: 11, z: 59, w: 4.8, d: 4.6, h: 3, roof: 1.6, front: 3.14, of: 'a sea chest as big as a cottage' },
  { id: 'bell', x: -17.4, z: 38.4, w: 5.8, d: 5.8, h: 4.6, roof: 2.2, front: 0.9, of: 'a harbour bell', round: true },
  { id: 'sail', x: -18.4, z: 56, w: 6.4, d: 5.2, h: 3, roof: 2.6, front: 2.1, of: 'a mainsail over a broken yard' },
  { id: 'stern', x: -9.6, z: 63, w: 7.4, d: 5.2, h: 6.2, roof: 1, front: 2.9, of: 'the stern of a galleon, lamps and all' },
  { id: 'barrel', x: 3.8, z: 64.4, w: 4.6, d: 5.6, h: 3.4, roof: 1, front: 3.3, of: 'a tun that held nine thousand pints', round: true },
  { id: 'signal', x: 17.8, z: 41, w: 4.4, d: 4.4, h: 7.4, roof: 1.6, front: -1.1, of: 'the top of a small lighthouse', round: true },
];
export const STALL = { x: 1.8, z: 39.4, ry: 0.2, w: 2.6, d: 1.2 };                         // Nan's shelf of things that fell out of pockets
/** Paths, for paint and the map: middle lines, half width. */
export const PATHS = [
  { id: 'up from the keel', hw: 1.5, pts: [[-2, 69], [-2.6, 60], [-3.4, 55]] }, { id: 'to the perch', hw: 1.3, pts: [[-11, 47], [-20, 46], [-28, 45], [-34, 44]] }, { id: 'to the east ledge', hw: 1.2, pts: [[3, 51], [9, 53.6], [17, 54.4], [21, 53.4]] }, { id: 'to the north ledge', hw: 1.2, pts: [[-9, 42.6], [-11, 36], [-12, 29]] },
  { id: 'through the glass', hw: 1.4, pts: [[61, 31], [69, 28.6], [78, 26], [89, 33]] }, { id: 'through the wood', hw: 1.3, pts: [[-41, -37.6], [-40, -48], [-46, -61]] }, { id: 'to the ledge of the wood', hw: 1.1, pts: [[-40, -48], [-28, -53], [-19.6, -53]] }, { id: 'to the bridge', hw: 1.6, pts: [[5, -31], [13, -31.4], [22, -30]] }, { id: 'to First Light', hw: 2.2, pts: [[54.4, -60.4], [60, -67], [69, -75.4]] },
];

/** Ways made of planks, keels and doors: where the feet stand, [x, y, z] from point to point. w wide. rail: true, a rope along both sides that you cannot walk through; a last piece that is level lies on the ship's own deck and has none. */
export const SPANS = [
  { id: 'keel', kind: 'keel', w: 2.4, pts: [[0.4, 4, 81.4], [-0.6, 5.2, 77.4], [-1.4, 6.8, 74], [-1.8, 8.02, 70.8], [-2, 8.04, 68.4]] },                                 // the Anne's own keel, from the Wreck up to Hush
  { id: 'gang1', kind: 'gangway', w: 1.7, rail: true, pts: [[-84, 24, 19.6], [-84, 25.2, 25.4]] }, { id: 'gang2', kind: 'gangway', w: 1.7, rail: true, pts: [[-100, 24, 10], [-109, 26.4, 9]] }, { id: 'gang3', kind: 'gangway', w: 1.7, rail: true, pts: [[-88, 27.6, 3.6], [-88, 28, -9]] },
  { id: 'gang4', kind: 'gangway', w: 1.7, rail: true, pts: [[-71.4, 24, 7.6], [-68.7, 25.6, 4], [-66.8, 25.6, 1.4]] }, { id: 'gang5', kind: 'gangway', w: 1.7, rail: true, pts: [[-99.4, 28, -12.7], [-105.3, 31, -15.6], [-107.8, 31, -16.6]] }, { id: 'gang6', kind: 'gangway', w: 1.5, rail: true, pts: [[-112, 26.4, -1.4], [-111.6, 31, -8.8], [-111.4, 31, -11]] },
  { id: 'wallstair', kind: 'stair', w: 1.8, pts: [[-80, 24, 7.9], [-86.4, 27.6, 7.9]] },                                                            // up on to the harbour wall
];
/** The Bridge of Names: a long broken pier, 6 m wide, names cut in every stone. Two gaps of 2.4 m with a loose slab between them, once below and once above the wide middle. */
export const BRIDGE = {
  w: 6, thick: 1.6,
  parts: [
    { id: 'foot', a: [22, 42, -30.6], b: [29.4, 45.6, -37.6] }, { id: 'slab1', a: [30.7, 45.9, -38.8], b: [32.2, 45.9, -40.2], loose: true }, { id: 'middle', a: [33.5, 46, -41.4], b: [42.6, 46, -49.9] },
    { id: 'slab2', a: [43.9, 46.6, -51.1], b: [45.4, 46.9, -52.5], loose: true }, { id: 'head', a: [46.7, 47.6, -53.7], b: [54.4, 52, -60.6] },
  ],
};

/* ------------------------------------------------------------------ the Hanging Fleet */
/** Ships that nobody remembers the names of, except us. l long, w wide, deck: the height you stand at; the bow points along ry. masts: metres from the middle towards the bow, and their height. Rails 0.8 high, open where a gangway comes in. castle: a raised deck at the stern, l long, up metres higher, with a stair. */
export const SHIPS = [
  { id: 'thursday', name: 'Second Thursday', x: -84, z: 28.6, ry: 1.57, l: 23, w: 6.6, deck: 25.2, masts: [[5, 13], [-6, 11]] },
  { id: 'regards', name: 'Kind Regards', x: -112, z: 9, ry: 3.14, l: 22, w: 6.4, deck: 26.4, masts: [[4.6, 12], [-5.6, 10]] },
  { id: 'promise', name: 'Slow Promise', x: -88, z: -12.6, ry: 1.57, l: 25, w: 7.4, deck: 28, masts: [[8.4, 14], [-8.4, 12]] },              // Juno is here: the middle is clear, 12 m of it
  { id: 'marigold', name: 'Marigold', x: -64, z: -4, ry: 2.5, l: 18, w: 6, deck: 25.6, masts: [[1.6, 11]] },
  { id: 'nobody', name: 'Nobody’s Fault', x: -112, z: -21, ry: 0.32, l: 27, w: 8.4, deck: 31, masts: [[8.6, 16]], cabin: { from: -13.5, to: -7.4, h: 3.2, door: 2 } },   // the flagship. The great cabin is at the stern: walls from `from` to `to` along the ship, `door` wide; gate 'fleet'
];
/** A piece of a harbour, lifted out whole: its wall, solid, to walk along the top of. */
export const HARBOUR = { x0: -100, x1: -73, z0: 3.4, z1: 7, y: 27.6 };

/* ------------------------------------------------------------------ the Standing Lightning */
/** Lightning that struck and stayed: x, z, how thick. It hums, and you bounce off it. */
export const BOLTS = [[68.4, 15, 0.7], [85, 8.4, 0.9], [97.4, 27.4, 0.8], [83, 38, 0.7], [58.8, 32.4, 0.7], [73.6, 37, 0.6], [91.4, 19.4, 0.7]];
export const CAGE = { x: 95, z: 36, r: 2.9, n: 9 };                                      // nine thin ones round a piece of your page; gate 'lightning'
/** Black trees: x, z, size. Glass: x, z, size: what sand becomes when it is struck. */
export const BLACKTREES = [[70.6, 21, 1], [77, 13.6, 1.2], [87.4, 14, 0.9], [90.6, 26, 1.1], [81, 34.6, 0.8], [66, 35.4, 1], [61.4, 27, 0.9], [72, 9.6, 0.8], [98.4, 33.2, 0.7], [79.4, 6.4, 1], [86.2, 39.8, 0.9]];
export const GLASS = [[66.6, 25, 1.2], [73.8, 17, 1.5], [83.6, 19, 1], [88, 6.6, 1.3], [94.4, 24, 1.4], [70, 33.6, 1.1], [77.6, 39.4, 1.3], [92.6, 41, 1], [63.6, 20, 1], [84, 28.4, 0.8]];
export const PLINTH = { x: 78, z: 21, r: 1.1, h: 1.1 };                                  // Edric stood on it for so long that he forgot he was not part of it

/* ------------------------------------------------------------------ the Paper Wood */
/** Trees of rolled and written paper: x, z, size (1: 9 m tall, the trunk 0.45 thick). */
export const PAPERTREES = [[-47, -40, 1], [-50.4, -42.4, 0.9], [-61, -43.8, 1.1], [-61, -48.6, 0.8], [-55, -50, 1], [-50, -53.4, 0.9], [-34.4, -44, 1], [-29, -35, 0.8], [-35.6, -34, 0.9], [-31.4, -48.4, 1.1], [-24, -49, 0.9], [-33.4, -56.6, 1.2], [-28, -61, 0.8], [-37, -58, 0.9], [-38, -68, 1], [-53, -58, 1.1], [-22, -57.4, 0.8], [-50.6, -36.4, 0.7], [-46.4, -45.6, 0.8], [-43, -71, 0.8]];
export const HEDGE = { x: -51.4, z: -66, r: 2.9 };                                     // a thicket of pages, shut tight; gate 'paperwood'

/* ------------------------------------------------------------------ First Light */
/** The oldest lighthouse in the world: round, thick, not tall, one great room on the ground with the lamp itself in it. door.a: angle, x = X + cos(a) r, z = Z + sin(a) r. */
export const LAMP = { x: 80, z: -84, r: 12, wall: 1.5, floor: 52, ceiling: 62, top: 78, door: { a: 2.4805, w: 3.4, h: 4.4 }, flame: { x: 86, z: -88.7, r: 1.5, y: 53.4 }, desk: { x: 82.8, z: -81, ry: -2.1, w: 2.6, d: 1.1 }, tea: { x: 76.4, z: -89, r: 0.6 }, book: { x: 88.4, z: -81.6, ry: -1.9 }, crown: { y: 80, r: 3 } };
export const ARENA = { x: 62, z: -70, r: 9, y: 52 };
/** The storm that stands round the Bridge and First Light until gate 'bridge' opens. */
export const VEIL = { x: 60.5, z: -66, r: 46.5 };
/** Where the Saltmother stands: off the edge of the arena, to the north west, with the storm wall behind her. rise: how high the cloud comes with setStorm(1). */
export const SEAWARD = { x: 43.9, z: -83.5, y: 47.4, rise: 48.5 };

/** The ship: at the Wreck in the end, for anybody who wants to leave, and at First Light when it comes through the storm. y: her waterline; the deck lies 1.5 over it. */
export const ANNE = { x: -20.6, z: 95, y: 3, ry: 0.25 }, ANNE2 = { x: 74.6, z: -53, y: 50.8, ry: 1.75 };

/* ------------------------------------------------------------------ the wind */
/** Roads of wind (js/core/kite.js): from the first point to the last. All but the lesson set you down on the island they lead to, whether you steer or not (down). need: it only starts to blow with this flag. Drawn by js/eye/winds.js. */
export const WINDS = [
  { id: 'lesson', name: 'Isk’s Road', r: 3.6, speed: 13, pts: [[-67, 15.4, 43], [-76, 17.4, 50], [-79, 21, 61], [-70, 26, 72], [-54, 30, 78], [-39, 31.4, 76]] },
  { id: 'fleet', name: 'Hush to the Fleet', down: true, r: 3.6, speed: 14, pts: [[-51, 18.6, 33.4], [-58, 22, 26.4], [-65, 27.4, 19.4], [-73, 30.2, 14.6], [-80, 28, 12.6], [-86.4, 25, 11.6]] },
  { id: 'strikes', name: 'Hush to the Lightning', down: true, r: 3.6, speed: 15, pts: [[28, 10.8, 53.6], [38, 14.4, 60], [50, 20.6, 62.4], [59.4, 28, 57], [63, 35.4, 47], [65.6, 38.2, 37], [70, 35.6, 31], [75.4, 31.7, 27.4]] },
  { id: 'paper', name: 'Hush to the Paper Wood', down: true, r: 3.6, speed: 15, pts: [[-13, 11, 20], [-20, 15.4, 9.6], [-31, 23.6, -1], [-40, 32.6, -12], [-43, 40.4, -24], [-40.6, 42, -32.6], [-40.4, 40, -39], [-40.2, 37.5, -45.4]] },
  { id: 'pages', name: 'The Fleet to the Paper Wood', down: true, r: 3.4, speed: 14, pts: [[-55, 29, -16.6], [-50.6, 31.6, -20], [-49.6, 35.6, -25], [-52, 40, -30.4], [-55.6, 42.2, -36.6], [-56, 40, -41.6], [-55.8, 37.4, -46.8]] },
  { id: 'glass', name: 'The Lightning to the Bridge', down: true, r: 3.6, speed: 16, need: 'hpages', pts: [[76, 33, -3.6], [64, 36.4, -12], [48, 41.6, -15.4], [35, 47, -20.4], [27.4, 46.4, -24.8], [21, 43.4, -29.4]] },
  { id: 'verse', name: 'The Paper Wood to the Bridge', down: true, r: 3.4, speed: 14, need: 'hpages', pts: [[-11, 39, -52], [-6.4, 41.6, -46], [-5, 46, -39.6], [-1.8, 47.6, -34.4], [2.4, 45.8, -31.8], [7, 43.3, -30.6]] },
  { id: 'home', name: 'First Light to Hush', down: true, r: 3.8, speed: 17, need: 'hcal', pts: [[45, 54.6, -63], [40, 55.6, -48], [36, 57, -28], [33, 53.4, -14], [28, 42, 2], [22, 31, 17], [15.4, 23, 31], [8.6, 18.8, 41], [2, 12.6, 49], [-1.4, 9.3, 53.6]] },
];
/** Where to stand to jump into each: at the edge, looking the right way. */
export const LEDGES = { lesson: [-45.4, 42.8, -1.6], fleet: [-43.6, 38.6, -2.4], strikes: [21.6, 53.2, 1.55], paper: [-12.4, 28, 3.2], pages: [-60, -9.6, 2.6], glass: [80.6, 4.8, 3.5], verse: [-18.8, -53.2, 1.4], home: [51, -66.6, -1.1] };
/** Water that falls up: x, z, r (the wind in it carries you to `top`), rim: the island it runs over from; edge: where [x, z] (none: straight out of the cloud). One by every island, all the way down to the cloud, so there is always a way up again. */
export const FALLS = [
  { id: 'great', x: 11, z: 5, r: 4.4, top: 57, rim: null },                                                                                      // the Great Upfall, in the middle of everything
  { id: 'wreckfall', x: 27, z: 88, r: 3, top: 17, rim: 'wreck' }, { id: 'hushfall', x: 29.6, z: 43.6, r: 3.2, top: 27, rim: 'hush' }, { id: 'perchfall', x: -38, z: 60, r: 3, top: 29, rim: 'hush' }, { id: 'fleetfall', x: -76.4, z: -2, r: 2.6, top: 41, rim: null }, { id: 'westfall', x: -99.6, z: 22.6, r: 3, top: 41, rim: 'fleet' },
  { id: 'glassfall', x: 53, z: 22, r: 3.2, top: 47, rim: 'strikes' }, { id: 'eastfall', x: 104, z: 18, r: 3, top: 47, rim: 'strikes' }, { id: 'pagefall', x: -69, z: -55, r: 3.2, top: 54, rim: 'paperwood' }, { id: 'inkfall', x: -20, z: -69.6, r: 3, top: 53, rim: 'paperwood' }, { id: 'namefall', x: -7.6, z: -21, r: 3, top: 60, rim: 'foot' }, { id: 'lampfall', x: 101, z: -64, r: 3, top: 67, rim: 'lamp' },
];
/** Seven rings for Isk's lesson, and her great race all the way round: [x, y, z, ry], y the middle of the ring, ry the way you go through it. The race begins at First Light: only after hcal. */
const on = (id, t) => { const c = curve(WINDS.find((w) => w.id === id).pts), i = Math.min(c.length - 2, Math.round(t * (c.length - 1))), a = c[i], b = c[i + 1]; return [a[0], a[1], a[2], Math.atan2(b[0] - a[0], b[2] - a[2])]; };
export const RINGS = [[-53.6, 16.6, 42.2, -1.6], [-62, 15.8, 42.4, -1.5], on('lesson', 0.3), on('lesson', 0.62), on('lesson', 0.94), [-28, 28.4, 72.6, 1.9], [-17, 22.4, 66.4, 2.2]];
export const RACE = {
  par: 62, start: [72.4, -61.6, 0.15],                                                       // from the south edge of First Light, down over the Lightning, up the Great Upfall, over the wood and the fleet, home to Hush
  gates: [[76, 51, -44, 0.2], [81, 46, -16, 0.1], [79.6, 40, 8, -0.1], [77, 38.4, 27, -0.3], [66, 36, 46, -0.9], [42, 30, 27, -2.2], [17, 28.6, 9.4, -2.2], [-14, 55, -1, -1.6], [-54, 50, -14, -1.9], [-79, 43, -26, -2], [-98, 36.6, -5, -0.3], [-97, 30.6, 17, 0.2], [-84, 23.6, 44, 0.7], [-60, 19.4, 65, 1.2], [-32, 16, 72, 1.5], [-5, 12.4, 71.6, 1.6]],
};

/* ------------------------------------------------------------------ singing stones (js/core/singers.js) */
const ring = (id, opens, x, z, r, a0, notes, tune, y) => ({ id, opens, tune, x, z, r, stones: notes.map((note, i) => { const a = a0 + (i / notes.length) * Math.PI * 2; return { x: x + Math.cos(a) * r, z: z + Math.sin(a) * r, y, note, sign: note }; }) });
/** note 0..4 (G A B C D). sign: the mark cut in it, one for each note. tune: which stone after which. y only where they stand on a deck. */
export const SINGERS = [
  ring('fleet', 'fleet', -111.7, -20, 2.7, 1.9, [0, 2, 4], [1, 0, 2], 31), ring('strikes', 'lightning', 88.6, 33, 3.8, 0.4, [0, 1, 3, 4], [2, 0, 3, 1]), ring('paperwood', 'paperwood', -46, -61, 4, 0.9, [0, 1, 2, 3, 4], [1, 4, 3, 2, 0]),
];

/* ------------------------------------------------------------------ names */
/** Named places. y only where it is not the ground. ry is the way to face. */
export const PLACES = {
  landing: { x: 1, z: 90, ry: 3.14 }, wake: { x: 1, z: 90, ry: 3.14 }, wreckBow: { x: 12, z: 91, ry: 1.57 }, keel: { x: 0.6, z: 83, ry: 3.14 }, hushGate: { x: -2.2, z: 66.6, ry: 3.14 },
  raceStart: { x: 72.4, z: -61.6, ry: 0.15 }, hush: { x: -4, z: 53, ry: 3.14 }, nanDoor: { x: -4, z: 39.8, ry: 3.14 }, peggyDoor: { x: 6.6, z: 43, ry: 2.4 }, tamPond: { x: 11.6, z: 51.6, ry: 2.4 }, knots: { x: -4, z: 49.4, ry: 3.14 }, stall: { x: 1.4, z: 41, ry: 3.3 }, farewell: { x: -4, z: 56, ry: 0 }, stars: { x: 19.4, z: 56, ry: 1.2 },
  perch: { x: -38, z: 44, ry: -1.57 }, kiteStart: { x: -45, z: 42.8, ry: -1.6 }, kiteEnd: { x: -5, z: 55.6, ry: 2.2 },
  fleet: { x: -82, z: 12, ry: -2.2 }, junoDeck: { x: -88, z: -12.6, y: 28, ry: 1.57 }, fleetStones: { x: -111.7, z: -20, y: 31, ry: -2.82 }, fleetPage: { x: -115.4, z: -31.3, y: 31, ry: -2.82 },
  strikes: { x: 68, z: 29, ry: 1.7 }, edric: { x: 78, z: 26, ry: -1.4 }, lightningStones: { x: 88.6, z: 33, ry: 1.2 }, lightningPage: { x: 95, z: 36, ry: 1.2 },
  paperwood: { x: -41, z: -40, ry: 3.14 }, paperStones: { x: -46, z: -61, ry: -2.4 }, paperPage: { x: -51.4, z: -66, ry: -2.3 },
  bridge: { x: 20.4, z: -29.2, ry: 2.4 }, bridgeGreen: { x: 14.6, z: -24.6, ry: 2.2 }, bridgeMid: { x: 38, z: -45.6, y: 46, ry: 2.4 }, bridgeHead: { x: 56, z: -62, ry: 2.4 },
  arena: { x: 64, z: -68.4, ry: -2.2 }, arenaFoe: { x: 57.6, z: -73.2, ry: 0.94 }, lampDoor: { x: 69, z: -75.4, ry: 2.2 }, lampRoom: { x: 74.6, z: -79.8, ry: 2.2 }, desk: { x: 81, z: -82.4, ry: 1.1 }, tea: { x: 77.4, z: -87.8, ry: -2.4 }, firstLog: { x: 87, z: -82, ry: 1.3 }, flame: { x: 84, z: -87, ry: 2.2 },
  anneLamp: { x: 74.6, z: -53, y: 52.3, ry: 1.75 }, gangplank: { x: 73, z: -61, ry: 0.2 }, anne: { x: -20.6, z: 95, y: 4.5, ry: 0.25 }, edge: { x: 54.6, z: -75.6, ry: -2.21 }, saltmother: { x: SEAWARD.x, z: SEAWARD.z, y: SEAWARD.y, ry: 0.927 }, sea: { x: SEAWARD.x, z: SEAWARD.z, y: SEAWARD.y, ry: 0.927 },
};
Object.assign(PLACES, { spawn: PLACES.landing, page1: PLACES.fleetPage, page2: PLACES.lightningPage, page3: PLACES.paperPage, lamp: PLACES.flame, firstBook: PLACES.firstLog, shipSide: PLACES.gangplank, hushFire: { x: -8.6, z: 51.6, ry: 0.9 }, wreckTable: { x: 8.4, z: 93.6, ry: 0.8 } });      // the last two: the fire in the square that everybody sits round; the table Juno laid for two, washed up on its feet
/** Thirteen places in a half ring on the arena, all looking north west, for the telling: nobody stands before anybody else. */
export const CIRCLE = Array.from({ length: 13 }, (_, i) => { const a = 0.6435 + (i - 6) * 0.235, r = i % 2 ? 8.2 : 6.9; return { x: 60 + Math.cos(a) * r, z: -71.4 + Math.sin(a) * r, ry: -2.21 }; });
export const NPCS = {
  nan: { x: -5.4, z: 39.4, ry: 0.1 }, peggy: { x: 5.4, z: 44.2, ry: -0.9 }, tam: { x: 11, z: 47, ry: 1.2 }, isk: { x: -39.4, z: 46.6, ry: 2.2 }, junoFleet: { x: -85.4, z: -12.2, y: 28, ry: -1.57 }, juno: { x: -1, z: 51.4, ry: -2.6 }, edric: { x: 78, z: 21, y: 31.5, ry: 0 }, caldis: { x: 40.4, z: -47.8, y: 46, ry: -0.8 },
  registrar: { x: 84.2, z: -83, ry: -1.9 }, finch: { x: -14.6, z: 95.4, ry: 1.2 }, biscuit: { x: -13, z: 93, ry: 1.4 }, posy: { x: 71, z: -63.4, ry: -2.4 }, hollis: { x: 78, z: -63, ry: -2 }, iskRace: { x: -36, z: 47.4, ry: -2.4 },
};
/** Where the other people of Hush stand about: x, z, ry. And the people of the ship, once it is there. */
export const CROWD = [[-9.6, 51, 1.2], [-13, 44, 2.4], [2.6, 56, -2.4], [-15, 50.6, 1.9], [16.4, 53, -1.9], [5.4, 60.8, 3], [-7, 58, 2.6], [12, 43.4, 0.4], [-21, 44.4, 1.4], [0.6, 46.2, -1.3]];
/** Points that are certainly firm ground (js/region.js, `firm`). */
export const FIRM = ['landing', 'hush', 'perch', 'fleet', 'strikes', 'paperwood', 'bridge', 'arena'];
/** Five plaques with pieces of old songs, one for each lamp Hester lit: the Lull, the Tidewife, the Nightcoat, and two nobody has heard of. [x, z, ry, y] */
export const STONES = [[8.6, 97.6, 0.4, null], [-24.6, 40.6, 1.2, null], [-94.6, 14.6, 0.2, null], [89, 9.4, -0.8, null], [-36, -62.4, 2, null]];
/** Bits of stormglass: [x, z, y]; y null = on the ground. */
export const SHARDS = [[-13.6, 96.4, null], [16.4, 59, null], [-56, 64, null], [38, 12, null], [-112, 17, 26.4], [-59.1, -7.8, 25.6], [97, 29, null], [102, 74, null], [-60.6, -40.8, null], [-16, 0, null], [2, -86, null], [92.6, -90, null]];
export const CHESTS = [[18, 87.6, -1.2, null], [-10.6, 30.6, 0.4, null], [-75.4, 28.6, -1.57, 25.2], [92, 14.6, -1.2, null], [37, 78, 0.6, null], [-98, -66, 0.8, null], [112, -12, -1.2, null], [-20.6, -48.6, -1, null]];      // x, z, ry, y
/** The eight lamps of the coast, out on the horizon, for the telling: which way (0 east, 1.57 south), how far, how high. In the order they light (sound lamp_far n). */
export const LAMPS = [['Saltlight', 1.1], ['The Dry Light', 0.35], ['The Long Candle', 1.9], ['Fourth Light', 2.6], ['Fifth Light', 3.3], ['Sixth Light', 4.05], ['Seventh Light', 4.8], ['The Harbour Light', 5.6]].map(([name, a]) => ({ name, a, x: Math.cos(a) * 520, z: Math.sin(a) * 520, y: 30 }));

/** Where the two who fight stand, in places too tight to search for one. at(x, z, y, storm). Builders keep the floor clear between them. */
const near = (cx, cz, r) => (x, z) => (x - cx) ** 2 + (z - cz) ** 2 < r * r;
/** Along a ship (towards the bow) and across it (to its left, seen from the stern... the bow's right hand is negative). */
export const aboard = (s, x, z) => { const c = Math.cos(s.ry), q = Math.sin(s.ry), dx = x - s.x, dz = z - s.z; return [dx * q + dz * c, dx * c - dz * q]; };
export const fromShip = (s, along, across) => { const c = Math.cos(s.ry), q = Math.sin(s.ry); return [s.x + q * along + c * across, s.z + c * along - q * across]; };
const deckOf = (id) => { const s = SHIPS.find((q) => q.id === id); return (x, z, y) => { const [a, b] = aboard(s, x, z); return y > s.deck - 1.4 && Math.abs(a) < s.l / 2 + 0.6 && Math.abs(b) < s.w / 2 + 0.6; }; };
export const FIGHTS = [
  // the Saltmother herself stands at points.sea (js/battle/scene.js); foe here only says which way, near enough that yours keeps off the edge
  { id: 'storm', at: (x, z, y, storm) => storm && near(ARENA.x, ARENA.z, 22)(x, z), mine: [54.4, 52, -75.7], foe: [48, 47, -80.5] },
  { id: 'lamp', at: near(LAMP.x, LAMP.z, LAMP.r), mine: [77.2, 52, -81.85], foe: [82.8, 52, -86.15] }, { id: 'arena', at: near(ARENA.x, ARENA.z, 12), mine: [64.8, 52, -67.9], foe: [59.2, 52, -72.1] },
  { id: 'bridge', at: (x, z, y) => y > 44.6 && near(38, -45.6, 13)(x, z), mine: [35.5, 46, -43.3], foe: [40.6, 46, -48.1] }, { id: 'promise', at: deckOf('promise'), mine: [-91.5, 28, -12.6], foe: [-84.5, 28, -12.6] },
  { id: 'nobody', at: deckOf('nobody'), mine: [...fromShip(SHIPS[4], -2.4, 0)], foe: [...fromShip(SHIPS[4], 4.6, 0)] }, { id: 'thursday', at: deckOf('thursday'), mine: [-88.4, 25.2, 28.6], foe: [-81.4, 25.2, 28.6] }, { id: 'regards', at: deckOf('regards'), mine: [-112, 26.4, 13], foe: [-112, 26.4, 6] }, { id: 'marigold', at: deckOf('marigold'), mine: [...fromShip(SHIPS[3], -5.7, 0)], foe: [...fromShip(SHIPS[3], 0.4, 0)] },
].map((f) => ({ ...f, mine: f.mine.length < 3 ? [f.mine[0], SHIPS.find((s) => s.id === f.id).deck, f.mine[1]] : f.mine, foe: f.foe.length < 3 ? [f.foe[0], SHIPS.find((s) => s.id === f.id).deck, f.foe[1]] : f.foe }));

/* ------------------------------------------------------------------ who lives where */
const NIGHT = { when: 'night' }, spawn = (omen, weight, min, max, more) => ({ omen, weight, min, max, ...more });
const by = (id, m = 3) => (x, z) => offIsland(isle(id), x, z) < m, afloat = (x, z) => SHIPS.some((s) => { const [a, b] = aboard(s, x, z); return Math.abs(a) < s.l / 2 + 2 && Math.abs(b) < s.w / 2 + 2; });
/** Levels as tests/chapter4.mjs balances them. The first that contains you is where you are. Asked with a height far over the ground, it is `air`: you are flying. */
const low = (f, top) => (x, z, y) => (y === undefined || (y < top && y > top - 26)) && f(x, z);
export const ZONES = [
  { id: 'lamp', name: 'First Light', contains: low(by('lamp', 2), 62), spawns: [] },
  { id: 'bridge', name: 'The Bridge of Names', contains: low((x, z) => by('foot')(x, z) || Math.abs((x - 22) * 0.683 + (z + 30.6) * 0.73) < 4 && x > 20 && x < 56 && z < -28, 58), spawns: [spawn('plinthwalker', 4, 35, 37), spawn('harkenjack', 2, 35, 37), spawn('somebodkin', 2, 35, 37), spawn('aurorochs', 2, 36, 38, NIGHT)] },
  { id: 'paperwood', name: 'The Paper Wood', contains: low(by('paperwood'), 46), spawns: [spawn('errata', 5, 33, 33), spawn('forgetmeknot', 3, 34, 36), spawn('wayjackal', 2, 35, 37, NIGHT), spawn('palimpseer', 1, 36, 37)] },
  { id: 'strikes', name: 'The Standing Lightning', contains: low(by('strikes'), 41), spawns: [spawn('petrelic', 3, 32, 32), spawn('strikewood', 4, 34, 36), spawn('hailfellow', 3, 34, 36), spawn('crucibeetle', 2, 34, 36), spawn('archaeopetrel', 1, 35, 37)] },
  { id: 'fleet', name: 'The Hanging Fleet', contains: low((x, z) => by('fleet')(x, z) || afloat(x, z), 38), spawns: [spawn('mizzle', 4, 33, 34), spawn('petrelic', 4, 32, 32), spawn('forgetmeknot', 2, 33, 35), spawn('shroudsail', 2, 33, 35), spawn('cumulorca', 1, 35, 36)] },
  { id: 'hush', name: 'Hush', contains: low(by('hush'), 24), spawns: [] },
  { id: 'wreck', name: 'The Wreck', contains: low((x, z) => by('wreck')(x, z) || (Math.abs(x + 0.8) < 3 && z > 66 && z < 84), 13), spawns: [spawn('mizzle', 4, 32, 34), spawn('hailfellow', 3, 32, 34), spawn('forgetmeknot', 3, 32, 34)] },
  { id: 'air', name: 'The Still Air', contains: () => true, spawns: [] },
];
/** Tall pale grass where omens hide: x, z, r. */
export const TALL = [[-11, 90, 2.6], [8, 90, 2.4], [15.6, 94.6, 2.6], [-3, 99.6, 2.4], [-91, 13.4, 2.2], [-78, 13.6, 2.4], [66, 12.4, 3], [83.4, 13, 3], [92, 30, 2.6], [76, 33, 3], [64, 33, 2.4], [-56, -46, 3], [-48, -50.6, 2.4], [-29, -57.4, 3], [-37.6, -52, 2.6], [-31, -39.6, 2.6], [-43.6, -67, 2.4], [2.4, -34, 3], [7.4, -20.4, 2.6], [2, -26.4, 2.4], [25, -34.6, 2.2]];
/** No caves here. The names stand in for the isle's, so that anything which asks either land gets an answer. */
export const CAVE_TOP = -1e9, caveSdf = () => 9, caveFloor = () => 0, caveHead = () => 0;
/** Where nothing wild may stand and no grass may grow: x, z, radius. */
export const KEEP = [...[...CHESTS, ...STONES, ...SHARDS].map(([x, z]) => [x, z, 2]), ...Object.values(PLACES).map((p) => [p.x, p.z, 2.4]), ...Object.values(NPCS).map((p) => [p.x, p.z, 2]), ...SINGERS.flatMap((s) => s.stones.map((q) => [q.x, q.z, 1.6])), ...HOUSES.map((h) => [h.x, h.z, Math.hypot(h.w, h.d) / 2 + 0.6]), [SQUARE.x, SQUARE.z, SQUARE.r], [POND.x, POND.z, POND.r + 0.6], [LAMP.x, LAMP.z, LAMP.r + 1], [ARENA.x, ARENA.z, ARENA.r + 1], [CAGE.x, CAGE.z, CAGE.r + 1], [HEDGE.x, HEDGE.z, HEDGE.r + 1], ...Object.values(LEDGES).map(([x, z]) => [x, z, 2]), ...PATHS.flatMap((p) => p.pts.map(([x, z]) => [x, z, p.hw + 0.4]))];

/* ------------------------------------------------------------------ the shape of the land */
/** Metres from (x, z) to the edge of an island; less than 0 on it. */
export function offIsland(I, x, z) { let d = 1e9; for (const [a, b, r] of I.lobes) { const q = Math.hypot(x - a, z - b) - r; d = d > 90 ? q : (() => { const h = clamp(0.5 + (q - d) / 5); return lerp(q, d, h) - h * (1 - h) * 2.5; })(); } return d + (d < 6 ? (vnoise(x * 0.23 + I.y, z * 0.23 + 3) - 0.5) * 2 + (vnoise(x * 0.7, z * 0.7 + I.y) - 0.5) * 0.8 : 0); }
/** The island you are over, or the nearest: out.i, out.d metres off its edge (less than 0: over it). */
const at = { i: null, d: 0 };
export function islandAt(x, z) { at.d = 1e9; at.i = null; for (const I of ISLANDS) { let far = 1e9; for (const [a, b, r] of I.lobes) far = Math.min(far, Math.hypot(x - a, z - b) - r); if (far > at.d + 4) continue; const d = offIsland(I, x, z); if (d < at.d) { at.d = d; at.i = I; } } return at; }
/** Height of an island's ground at (x, z), whether or not it reaches that far. */
export function topOf(I, x, z) {
  const n1 = vnoise(x * 0.09 + 3, z * 0.09 + I.y), n2 = vnoise(x * 0.27 + 40, z * 0.27); let y = (n1 - 0.45) * 2.4 * I.rough + (n2 - 0.5) * 0.5 * I.rough;
  if (I.id === 'strikes') y += 1.9 * smooth(0.56, 0.8, vnoise(x * 0.16 + 9, z * 0.16 + 5));                     // glass ran together into low humps
  for (const [px, pz, r, h, soft] of PADS) { const d = Math.hypot(x - px, z - pz); if (d < r + soft) y = lerp(h, y, smooth(r, r + soft, d)); }
  if (I.id === 'hush') { const e = x - PERCH.x, d = Math.hypot(e < 0 ? e * 0.5 : e, (z - PERCH.z) * (e < 0 ? 0.6 : 1)); y = Math.max(y, lerp(PERCH.y - I.y, 0, clamp((d - PERCH.flat) / (PERCH.foot - PERCH.flat)))); const p = Math.hypot(x - POND.x, z - POND.z); if (p < POND.r + 0.8) y = Math.min(y, lerp(-0.7, 0, smooth(POND.r - 1.2, POND.r + 0.4, p))); }
  return I.y + y;
}
/** Height of the land, ABYSS where there is none. */
export function heightAt(x, z) { const { i, d } = islandAt(x, z); return i && d < 0 ? topOf(i, x, z) : ABYSS; }
/** How thick the island is, `inn` metres in from its edge: a lip, then rock that hangs down in knuckles and points. */
export const thickness = (I, inn, x, z) => 1.5 + I.deep * smooth(0, Math.max(6, Math.max(...I.lobes.map((l) => l[2])) * 1.05), inn) ** 0.9 * (0.72 + 0.56 * vnoise(x * 0.17 + 11, z * 0.17 + I.y)) + 2.4 * smooth(0.5, 3, inn) * vnoise(x * 0.5, z * 0.5 + 7);
export const ground = heightAt;
/** The grid the feet, the picture and the plants share: h the ground (carried on a little past the edge), rim metres off the edge (less than 0 on the island), under the lowest rock below, who the island's number. */
export function buildField() {
  const { x0, z0, cell, nx, nz } = GRID, W = nx + 1, H = nz + 1, n = W * H, f = (T = Float32Array) => new T(n), h = f(), rim = f(), under = f(), who = f(Int8Array).fill(-1), path = f(Uint8Array), tall = f(), keep = f(Uint8Array), wade = f();
  for (let j = 0, k = 0; j < H; j++) for (let a = 0; a < W; a++, k++) {
    const x = x0 + a * cell, z = z0 + j * cell, { i, d } = islandAt(x, z); rim[k] = Math.min(60, d); h[k] = under[k] = ABYSS; if (d > cell * 2.2) continue; who[k] = ISLANDS.indexOf(i); h[k] = topOf(i, x, z) - 0.32 * smooth(-1.3, 0.2, d); under[k] = h[k] - thickness(i, Math.max(0, -d), x, z); if (d > 0) continue;
    let p = 0; for (const l of PATHS) if (Math.abs(l.pts[0][0] - x) < 34 && Math.abs(l.pts[0][1] - z) < 34) p = Math.max(p, 1 - smooth(l.hw - 0.3, l.hw + 0.9, lineDist(l.pts, x, z))); if (i.id === 'hush') p = Math.max(p, 1 - smooth(SQUARE.r - 0.4, SQUARE.r + 1, Math.hypot(x - SQUARE.x, z - SQUARE.z))); if (i.id === 'lamp') p = Math.max(p, 1 - smooth(ARENA.r - 0.4, ARENA.r + 0.6, Math.hypot(x - ARENA.x, z - ARENA.z))); path[k] = p * 255;
    let q = 0; for (const [kx, kz, r] of KEEP) if (Math.abs(kx - x) < r + 1 && Math.abs(kz - z) < r + 1) q = Math.max(q, 1 - smooth(r - 0.4, r + 0.8, Math.hypot(x - kx, z - kz))); keep[k] = q * 255; let t = 0; for (const [tx, tz, r] of TALL) if (Math.abs(tx - x) < r + 1 && Math.abs(tz - z) < r + 1) t = Math.max(t, 1 - smooth(r - 1.2, r + 0.4, Math.hypot(x - tx, z - tz))); tall[k] = t * (1 - q);
  }
  return { ...GRID, W, H, h, rim, under, who, path, tall, keep, wade };
}
/** Metres from (x, z) to a line of points. */
export function lineDist(c, x, z) { let best = 1e9; for (let i = 1; i < c.length; i++) { const [ax, az] = c[i - 1], [bx, bz] = c[i], ex = bx - ax, ez = bz - az, t = clamp(((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez)); best = Math.min(best, Math.hypot(x - ax - ex * t, z - az - ez * t)); } return best; }
for (const w of FALLS) if (w.rim) { let best = 1e9, bx = 0, bz = 0; for (const [a, b, r] of isle(w.rim).lobes) { const l = Math.hypot(w.x - a, w.z - b); if (l - r < best) { best = l - r; bx = (a - w.x) / l; bz = (b - w.z) / l; } } let s = 0; while (s < 24 && offIsland(isle(w.rim), w.x + bx * s, w.z + bz * s) > -0.5) s += 0.2; w.edge = [w.x + bx * s, w.z + bz * s]; }
