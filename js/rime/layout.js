// The Rime as data: where the ice is, how it is, how high the snow lies, and what stands on it. No rendering here. x east, z south, y up, metres. ry is the way to face (0 = south, 1.57 = east, 3.14 = north). See CONTRACT5.md section H.
// South to north: black open water, the ice edge and the landing, Muffle deep in its snow (west), the Long White (middle and east), Old Nod all along the north with Tenpenny between its arms and the Cold Store inside it.
// Heights: sea 0, ice 0.5 (ICE), Muffle's stove square and rink 3.2 (DOWN), its snow 6.2 (PLATEAU: you walk about between the roofs), Tenpenny 4 below and 8 above (LOW, HIGH), the Cold Store 8, the ears 41, the top of the back 45.
//
// WHAT THE STORY FINDS HERE (world.points.<name>; people in points.npc.<name>)
//   rland    landing, gangplank, laneFoot, laneTop, hatch (it opens in the snow), square = muffle, stove (the thing itself), stoveFront (where omens are put by it), tansyDoor
//   rnight   tansyKitchen (inside, a real room with a door on the square), kitchenTable, kitchenBed, kitchenWindow (you, looking out), windowOut (she, looking in), sleigh, queue[0..5], knockRound[0..7] (from window to window, yours last)
//   rskate   oddShore (firm), oddHole (in the grey), tunnDoor = tunnHouse, skateBox, rink, rinkGate, figureStart          rsunni   rink; iceGateIn, iceGate, iceGateOut
//   rwhite   chimneys, chimney[0..2] (where you stand to shout down each), junoWhite (firm snow for the battle), stuckStair (the foot), stairHut (half-way up, the fisherman), whale (the rest of it, under the clear ice)
//   rpenny   tenGate, tenpenny = tenSquare, fountain, band, branch (before the revolving door), scopeFoot, roofScope, backdoor
//   rstore   storeRoom, hall1, hall2, hall3 (where you stand when you come into each), slideEnd[0..2], shelfNine, orderBook, rungHook, jarRhyme, furWall (you, one step from it), tunnelMouth
//   rthor    wayOut (inside, the guard room), storeOut (outside)          rclem   lift, liftTop, ears, clemencyTop          rhill   sledTop, sledEnd, arena, arenaFoe
//   rwindow  tansyKitchen again; onTheIce (where Kettlewind takes it by the sleeve), nodBed (the middle of the hollow)          rend   square, jarsTable, moonSeat          always   stones[0..4], shards[0..11], chests[0..7], firs[0..4], fogbank, lostFishers, hatches[0..4], snowman, singers in the band's yard
// GATES (world.setGate(id, open)): 'icewall' Muffle's wall and the bar in the snow fence on the hill (until it opens nobody gets east, not through the air either), 'backdoor' into the Cold Store, 'hall2' 'hall3' its inner doors (SLIDES open them), 'lift', 'wayout' the store's other door, 'kitchen' Tansy's front door (open unless you shut it).
// ICE: iceAt(x, z) -> 'blue' | 'white' | 'grey' | null (snow, land, water). world.ice asks the same grid as the picture, so what you see is what holds.
// Who does what: js/rime/solids.js makes everything in this file solid (houses, ships, wall, stair, claws, halls, lift). Builders only DRAW on it, and add solids only for things that are not in here.
import { clamp, lerp, smooth, vnoise } from '../world/util.js';

export const BOUNDS = { minX: -128, maxX: 126, minZ: -128, maxZ: 110 };
export const GRID = { x0: -156, z0: -138, cell: 1.5, nx: 208, nz: 170 };
export const SEA = 0, ICE = 0.5, DOWN = 3.2, PLATEAU = 6.2, LOW = 4, HIGH = 8, HEAD = 41, ABYSS = -7;

/* ------------------------------------------------------------------ Muffle: x -101..-30, z 15..81, in snow up to its chimneys */
/** The great stove has melted a round hollow in the snow, and the front doors look into it. */
export const SQUARE = { x: -64, z: 54, r: 11, y: DOWN, stove: { x: -64, z: 54, r: 1.7, h: 5.4 } };
export const RINK = { x: -62, z: 26, r: 14, y: DOWN };                                     // blue ice, shovelled clean; lamps round it (LAMPPOSTS)
/** Seven houses round the square, dug in up to the roof: only the front is free. Made from an angle (0 east, 90 south) round the stove. x, z the middle; w along the front, d deep, h floor to eaves, roof on top; front: the way the door looks (ry). */
const ringHouse = (id, deg, w, d, roof, paint, of) => { const a = deg / 57.29578, r = SQUARE.r + d / 2; return { id, x: SQUARE.x + Math.cos(a) * r, z: SQUARE.z + Math.sin(a) * r, y: DOWN, w, d, h: 3.1, roof, front: Math.atan2(-Math.cos(a), -Math.sin(a)), paint, of, square: true }; };
export const HOUSES = [
  { id: 'tansy', x: -79.5, z: 54, y: DOWN, w: 9, d: 9, h: 3, roof: 2.3, front: 1.5708, paint: 0xd8483a, of: 'Tansy’s, with your window in it', square: true },
  ringHouse('tunn', 0, 7.4, 7, 2.2, 0x3f8fb0, 'Granny Tunn’s: a small veranda, a rocking chair, a chandelier that does not fit'), ringHouse('spoon', 38, 6.4, 6.4, 1.9, 0xe2a63c, 'the spoon carver’s'), ringHouse('wool', 76, 6, 6.4, 2, 0x7a5aa8, 'the wool house'),
  ringHouse('odd', 137, 6.4, 6.4, 1.8, 0x4f9a68, 'Odd’s mum’s'), ringHouse('baker', 223, 6.4, 6.4, 2, 0xe07a4a, 'the baker’s'), ringHouse('band', 322, 6.6, 6.4, 2.1, 0xc0508a, 'the Stove Band’s'),
  // nine more of which only the roofs look out: y is the snow they stand in, so h is what you see of the walls (next to nothing)
  { id: 'north', x: -86, z: 31, w: 7, d: 6, roof: 2, front: 0.2, paint: 0xe2a63c }, { id: 'last', x: -94, z: 46, w: 7.4, d: 6.2, roof: 2.2, front: 1.4, paint: 0x3f8fb0 }, { id: 'corner', x: -93, z: 64, w: 7, d: 6, roof: 1.9, front: 1.9, paint: 0xc0508a },
  { id: 'lane', x: -81, z: 72.4, w: 7, d: 5.6, roof: 2, front: 1.5, paint: 0x4f9a68 }, { id: 'south', x: -55, z: 74.6, w: 7, d: 5.6, roof: 2.1, front: -0.4 + 3.14, paint: 0xd8483a }, { id: 'net', x: -44, z: 71.4, w: 7, d: 6, roof: 2, front: -2.2, paint: 0xe07a4a },
  { id: 'wall', x: -38.4, z: 60, w: 6.6, d: 5.6, roof: 1.8, front: -1.6, paint: 0x7a5aa8 }, { id: 'goat', x: -39.4, z: 45, w: 6.8, d: 6, roof: 2.1, front: -1.2, paint: 0x4f9a68 }, { id: 'rinkside', x: -42, z: 34.6, w: 6, d: 5.4, roof: 1.8, front: -1.9, paint: 0xd8483a },
].map((h) => (h.square ? h : { ...h, y: PLATEAU, h: 0.35, buried: true }));
/** Lids in the snow with a ladder under them, one before the front of each buried house: [x, z, ry, house]. The first five are the letters' (`post`); the one by the lane opens in rland. */
export const HATCHES = ['corner', 'last', 'net', 'goat', 'north', 'south', 'wall', 'rinkside', 'lane'].map((id) => { const h = HOUSES.find((q) => q.id === id), r = h.d / 2 + 1.5; return [h.x + Math.sin(h.front) * r, h.z + Math.cos(h.front) * r, h.front, id]; });
/** Tansy's kitchen is a real room: the whole of her house. Lines of the ground's grid, so that the snow can be left out of it exactly. Walls 0.4 thick inside this. door, window: [z, wide] in the east wall, which looks on the square. */
export const KITCHEN = { x0: -84, x1: -75, z0: 49.5, z1: 58.5, y: DOWN, h: 2.8, wall: 0.4, door: [56.4, 1.5, 2.2], window: { z: 52.3, w: 1.7, sill: 0.85, top: 2.15 }, table: { x: -80.6, z: 54.6, r: 0.75 }, bed: { x: -76.65, z: 50.55, w: 2.1, l: 1.3 }, range: { x: -80, z: 57.5, w: 2.6, d: 1 } };
export const VERANDA = { x: -54, z: 54, w: 4.4, d: 2, y: DOWN + 0.2, chair: [-53.9, 55.3] };          // before Granny Tunn's door (x: its middle; d: out towards the stove)
/** Ways cut through the snow: [x, z, y] from point to point, hw half as wide as the bottom. */
export const LANES = [
  { id: 'from the landing', hw: 2.2, pts: [[-72, 97, 0.9], [-72, 90, 1.1], [-71.4, 79.6, 6.2], [-70.6, 74.4, 6.2], [-67.4, 64, DOWN], [-66.6, 60, DOWN]] },
  { id: 'to the rink', hw: 2.6, pts: [[-64, 46, DOWN], [-62.6, 38, DOWN]] },
  { id: 'to the wall', hw: 2.4, pts: [[-49, 26, DOWN], [-41, 24.6, 2.1], [-36, 24, 0.7], [-30, 24, ICE]] },
  { id: 'to the hill', hw: 2.4, pts: [[-67, 13.4, DOWN], [-71, 6, 2.7], [-79, -4, 2], [-86, -18, 2.4]] },
  { id: 'to the pond', hw: 1.8, pts: [[-73, 4, 2.6], [-83, 8, 1.4]] },
];
/** The wall of cut ice from the hill to the sea, with one gate in it: [x, z, y of the top]. thick: how thick. Up the hill it goes on as a snow fence (FENCE). */
export const WALL = { thick: 1.9, pts: [[-34, -37, 5], [-34, 30, 5], [-31, 38, 7.8], [-30.4, 80, 7.8], [-32, 89, 4.6], [-32, 101, 4.2]], gate: { x: -34, z: 24, w: 4.4, h: 4.3 } };
/** One forgotten fence, right over the hill, taller than you. gap: from z to z, where the sledge run goes through; the bar in it is part of gate 'icewall'. */
export const FENCE = { x: -34, z0: -36, z1: -122, h: 2.3, gap: [-96.6, -86.6] };
/** x of the wall and the fence at z: west of it is Muffle's side. */
export function wallX(z) { const p = WALL.pts; if (z <= p[0][1]) return p[0][0]; for (let i = 1; i < p.length; i++) if (z < p[i][1]) return lerp(p[i - 1][0], p[i][0], (z - p[i - 1][1]) / (p[i][1] - p[i - 1][1])); return p[p.length - 1][0]; }
export const LAMPPOSTS = [...Array.from({ length: 10 }, (_, i) => { const a = (i + 0.5) / 10 * Math.PI * 2; return [RINK.x + Math.cos(a) * 14.9, RINK.z + Math.sin(a) * 14.9]; }), [-69.2, 95], [-74.8, 88], [-68.2, 79.4], [-37.6, 27.2], [-37.6, 20.8], [-63, -2], [-82, -14]];
/** The pond where everybody has always walked. The middle has gone grey. */
export const POND = { x: -98, z: 8, r: 13 };
/** The Patient Anne beside the edge of the ice. y: her waterline; the deck lies 1.5 over it. */
export const ANNE = { x: -62.4, z: 102.2, y: 0, ry: 1.5708 };

/* ------------------------------------------------------------------ the Long White */
/** Snow lying on the ice, firm: [x, z, r, how high]. */
export const ISLES = [
  { id: 'chimneys', x: 14, z: 42, r: 12.6, h: 3.1 }, { id: 'juno', x: 40, z: 26, r: 7.4, h: 0.8 }, { id: 'stair', x: 66, z: 58, r: 3.6, h: 0.5 },
  // stepping stones to Tenpenny: you may stop here, and only here
  { id: 'toll1', x: 27, z: 9, r: 3.6, h: 0.6 }, { id: 'toll2', x: 40, z: -2, r: 3.4, h: 0.6 }, { id: 'toll3', x: 53, z: -13, r: 3.6, h: 0.7 }, { id: 'toll4', x: 63, z: -25, r: 3.4, h: 0.6 }, { id: 'side1', x: 78, z: -22, r: 3.2, h: 0.6 },
  { id: 'gull', x: -16, z: 72, r: 6, h: 1.5 }, { id: 'loaf', x: 26, z: 86, r: 6.6, h: 1.9 }, { id: 'bun', x: 92, z: 80, r: 8, h: 2 }, { id: 'crumb', x: 4, z: -17, r: 4.4, h: 1 }, { id: 'pillow', x: 60, z: 36, r: 4.4, h: 0.9 },
  { id: 'fir0', x: 92, z: -28, r: 4.4, h: 1 }, { id: 'fir1', x: 95, z: -6, r: 4.2, h: 1.1 }, { id: 'fir2', x: 93, z: 16, r: 4.4, h: 1 }, { id: 'fir3', x: 96, z: 38, r: 4.2, h: 1.2 }, { id: 'fir4', x: 92, z: 60, r: 4.6, h: 1 },
];
/** Blue: streets [x, z] with half their width, and round places [x, z, r]. Clear, dark, old and thick. */
export const STREETS = [
  { id: 'high street', hw: 4.8, pts: [[-33, 24], [-24, 21], [-14, 18], [0, 21.4], [12, 25], [26, 32], [44, 42], [58, 52]] }, { id: 'to the arena', hw: 4.4, pts: [[-19, 19], [-20, 4]] },
  { id: 'the south road', hw: 4.4, pts: [[60, 64], [48, 69], [32, 71], [12, 66], [-2, 60], [-13, 48], [-16, 34], [-14, 20]] }, { id: 'the fir road', hw: 4.4, pts: [[68, 48], [73, 38], [84, 27], [86, 10], [86, -8], [83, -18]] },
];
export const LAKES = [[-20, 0, 14], [66, 58, 14], [83, -20, 5.4], [27, 9, 5.6], [40, -2, 4.6], [-6, -20, 5]];
/** Grey: rotten, wet, full of bubbles. [x, z, r]. Between them and the blue everything is white. */
export const POOLS = [
  [8, 6, 5.4], [15, 1, 4], [-3, 35, 3.8], [18, 14.6, 3.6], [30, 19.4, 4.4], [36, 9.6, 3.8], [52, 12, 6.4], [58, 6, 4.4], [29, -7, 4.6], [22, -14, 4], [42.4, -13.6, 4.4], [38, -22, 5], [62, -13, 4.2], [54, -25, 4.4], [72, -14, 4.4], [70, -30, 3.6], [50, 3.4, 3.4], [74, 4, 5.4], [70, 25, 4.6], [50, 30, 3.8],
  [28, 53, 5], [46, 56, 4.6], [3, 73.6, 3.8], [40, 81.6, 4.2], [74, 76, 5.4], [85, 48, 4.8], [79, 54, 3.4], [-6, 86, 4], [60, 86, 4], [104, -30, 4.4], [104, 8, 4.8], [103, 27, 4], [106, 62, 5], [-28, 46, 2.4], [-26, 64, 3], [84, 66, 3], [-6, 8, 2.6],
];
/** Broken ice pushed up in long heaps, too steep to climb: middle line, half width, height over the ice. */
export const RIDGES = [
  { hw: 2.2, h: 2.8, pts: [[-24, -24], [-16, -19.4], [-11, -23]] }, { hw: 2, h: 2.4, pts: [[-24, 54], [-20.4, 60], [-24, 67]] }, { hw: 2.3, h: 3, pts: [[34, 47], [40, 52.4], [38, 60]] }, { hw: 2, h: 2.4, pts: [[60, 24], [66, 14], [66, 4]] }, { hw: 2, h: 2.3, pts: [[14, -6], [16, -16], [12, -25]] },
  { hw: 2.2, h: 2.8, pts: [[78, 62], [82, 72], [78, 84]] }, { hw: 1.9, h: 2.2, pts: [[74, -6], [78, 0], [76, 11]] }, { hw: 2, h: 2.6, pts: [[46, 90], [58, 92.4], [70, 90]] }, { hw: 2.1, h: 2.6, pts: [[2, 80], [10, 86], [8, 93]] },
];
/** Eight ships that did not get away in time. l long, w wide, deck: the height you stand at; the bow points along ry; list: how far each leans (picture only). masts: metres from the middle towards the bow, and their height. plank: [a, k]: a ramp of boards up to the deck, a metres from the middle towards the bow, on side k (1 or -1, as in fromShip). */
export const SHIPS = [
  { id: 'tea', name: 'Back by Tea', x: 6, z: -29, ry: 1.9, l: 20, w: 6, deck: 2.9, list: 0.06, masts: [[3.6, 12], [-5, 10]] }, { id: 'helping', name: 'Second Helping', x: -5, z: 46.6, ry: 0.4, l: 19, w: 5.8, deck: 2.8, list: -0.05, masts: [[1.4, 11]] },
  { id: 'maud', name: 'Aunt Maud', x: 33, z: -33, ry: 0.9, l: 22, w: 6.4, deck: 3, list: 0.08, masts: [[5, 13], [-5.4, 11]] }, { id: 'excuse', name: 'The Good Excuse', x: 14, z: 77, ry: 1.75, l: 21, w: 6, deck: 2.8, list: 0.04, masts: [[4.4, 12], [-5, 10]], plank: [-2, 1] },
  { id: 'borrowed', name: 'Only Borrowed', x: 52, z: 78.6, ry: 1.35, l: 25, w: 7, deck: 3.2, list: -0.04, masts: [[8, 14], [-7, 12]], plank: [-3, 1] }, { id: 'north', name: 'Slightly North', x: 73, z: 16.4, ry: 2.5, l: 19, w: 5.8, deck: 2.8, list: 0.05, masts: [[1, 11]], plank: [-3, -1] },
  { id: 'today', name: 'Not Today', x: 109, z: 48, ry: 0.25, l: 24, w: 6.8, deck: 3.1, list: 0.07, masts: [[7, 13], [-6.4, 11]] }, { id: 'sorry', name: 'Sorry, Gerald', x: 108, z: -12, ry: 0.1, l: 22, w: 6.4, deck: 3, list: -0.06, masts: [[5.4, 12], [-5, 11]] },
];
/** Three houses quite snowed in, on the isle `chimneys`: only the chimney pots look out. x, z, r, h over the snow; stand: where you shout down from [x, z]. */
export const CHIMNEYS = [{ x: 7.6, z: 40, r: 0.75, h: 1.25, stand: [9.2, 41.2], paint: 0xd8483a }, { x: 14.6, z: 34.8, r: 0.75, h: 1.3, stand: [14.4, 36.8], paint: 0xe2a63c }, { x: 20.6, z: 42.6, r: 0.8, h: 1.25, stand: [18.6, 43], paint: 0x4f9a68 }];
/** The narwhorl's horn, up through the ice: a stair winds round it, with a handrail, to a hut half-way. a0..a1 angles (x = X + cos a), y0..y1; ri..ro from the horn to the rail. hut: a floor round the horn at the top of the stair, from angle to angle; cabin: his one room on it, at angle a. */
export const STAIR = { x: 66, z: 58, horn: 0.95, tip: 17, ri: 0.95, ro: 2.75, a0: 1.75, a1: -5.1, y0: 0.8, y1: 7.6, steps: 36, hut: { a0: -5.1, a1: -8.4, r: 4.4, y: 7.6, cabin: { a: -7.9, r: 3.1, w: 2, d: 1.8, h: 2.1 } }, whale: { x: 60, z: 62, ry: 0.98, l: 26 } };
/** Five beacon firs in a line, a small isle under each. */
export const FIRS = [[92, -28], [95, -6], [93, 16], [96, 38], [92, 60]];
export const FOG = { x: 118, z: 20, rx: 17, rz: 62, h: 11 };                             // the fog bank: thick behind the firs, thin round the last of them

/* ------------------------------------------------------------------ Old Nod: a hill, if you do not know */
/** The body along x: H how high the back is, F where its side meets the ground (z), C where the top of the back runs (z). */
const NOD = { x: [-121, -113, -101, -87, -70, -50, -30, -10, 10, 24, 36, 48, 60, 70, 78, 85, 92, 100, 108, 114], H: [0, 10, 20, 26, 31, 36, 40, 44, 45, 43, 38.6, 39.6, 41.6, 41.6, 41, 39, 34, 28, 20, 0], F: [-60, -46, -36, -31, -29, -31, -35, -38, -43, -55, -75.4, -75.6, -76, -79.4, -80.6, -82, -84, -78, -76, -86], C: [-78, -86, -93, -101, -106, -109, -110, -110, -110, -110, -109, -108, -108, -108, -108, -107, -105, -102, -98, -95] };
const along = (k, x) => { const X = NOD.x, V = NOD[k]; let i = 1; while (i < X.length - 1 && x > X[i]) i++; const t = clamp((x - X[i - 1]) / (X[i] - X[i - 1])); return lerp(V[i - 1], V[i], k === 'H' ? smooth(0, 1, t) : t); };
export const footOf = (x) => along('F', x), crestOf = (x) => along('C', x), backOf = (x) => along('H', x);
/** The arms, from the shoulder to the paw: [x, z, how high, how wide]. The paws lie under Tenpenny (LOBES). */
export const ARMS = [[[14, -74, 24, 17], [26, -65, 16, 13], [34, -57, 8, 10], [42, -53, 4.4, 9]], [[108, -86, 26, 13], [105, -70, 17, 12], [99, -59, 8, 10], [90, -53, 4.4, 9]]];
export const PAWS = [{ x: 49, z: -54, r: 13 }, { x: 83, z: -54, r: 13 }];
/** Ten smooth grey pillars that nobody can explain, five round the front of each paw: x, z, r, h over the ground, lean (outwards). They lift out with setHill('up'). */
export const CLAWS = PAWS.flatMap((p, k) => [20, 55, 90, 125, 160].map((d) => { const a = d / 57.29578; return { x: p.x + Math.cos(a) * 10.6, z: p.z + Math.sin(a) * 10.6, r: 1.25, h: 9 - Math.abs(d - 90) * 0.018, a, paw: k }; }));
export const EARS = [{ x: 47.6, z: -106, r: 5.6, h: 12.6 }, { x: 73, z: -105.4, r: 6, h: 11.4 }];
/** The face, looking south over the roofs of Tenpenny with its chin on the town: a buttress, a wet boulder at the end of it, and two long ledges with icicles under them (and a few others, so that nobody counts them). */
export const FACE = { muzzle: { x: 60, z: -83, rx: 8.4, rz: 6.6, h: 13.4 }, nose: { x: 60, z: -77.6, y: 17.6, r: 2.3 }, eyes: [{ x: 50.4, z: -81.5, y: 29, w: 7 }, { x: 69.6, z: -84, y: 29, w: 7 }] };
/** The sledge run down the whole length of the back, from the ears to the tail: [x, y, z]. A step of 3 m behind the ears: down only. */
export const RUN = { hw: 5.4, pts: [[54, 41, -97], [43.4, 40.7, -98.4], [41.8, 37.7, -98.3], [28, 35.6, -96.6], [11, 33, -90], [-6, 30.6, -94], [-22, 28, -89], [-34, 25.8, -92], [-50, 23, -92.4], [-64, 20, -85], [-77, 16.4, -77], [-86, 12.6, -64.4], [-91, 8.8, -50], [-89.6, 5.6, -36], [-87, 3.2, -26], [-86, 2.4, -17]] };
/** Pines: x, z, size (1: 6 m). */
export const PINES = [[-108, -52, 1], [-104, -60, 0.8], [-101, -50, 1.1], [-108, -66, 0.9], [-76, -42, 1], [-72, -48, 1.2], [-68, -41, 0.8], [-74, -56, 1], [-60, -54, 0.9], [-52, -50, 1.1], [-46, -58, 1], [-56, -66, 1.2], [-62, -72, 0.8], [-42, -74, 1], [-26, -56, 1.1], [-20, -63, 0.9], [-12, -54, 1], [-6, -66, 1.2], [2, -58, 0.8], [8, -72, 1], [-18, -76, 0.9], [-46, -102, 0.9], [-26, -101, 1.1], [-12, -103, 0.8], [2, -101, 1], [16, -102, 1.1], [30, -104, 0.9], [18, -80, 1.1], [-66, -96, 1], [-80, -92, 0.9], [-94, -78, 1.1], [-40, -46, 0.8], [106, -62, 0.9], [110, -76, 1], [28, -76, 0.9], [-58, -6, 1], [-50, -14, 1.2], [-44, -4, 0.8], [-54, 4, 0.9], [-108, 24, 1.1], [-112, 12, 0.9], [-110, -6, 1]];

/* ------------------------------------------------------------------ Tenpenny: x 34..100, z -79..-41, between the arms */
export const TOWN = { x0: 35, x1: 98, z1: -57, square: { x: 66, z: -50.6, r: 6.6 }, fountain: { x: 66, z: -50.6, r: 1.9 } };
/** Streets, for paint, map and lamps: [x, z], half width. */
export const PATHS = [
  { id: 'up from the ice', hw: 2.4, pts: [[66, -36], [66, -45]] }, { id: 'west street', hw: 2.1, pts: [[60, -53], [51, -55.6], [44, -59.6], [42.8, -66], [44, -73]] }, { id: 'east street', hw: 2.1, pts: [[72, -53], [81, -55.6], [88.8, -59.6], [90.6, -66], [87.4, -73]] }, { id: 'under the chin', hw: 2, pts: [[44, -72.4], [52, -72.6], [60, -73.4], [72, -74.6], [80, -75], [87.4, -73]] },
];
/** Wooden houses with a great deal of gold on the front. x, z the middle; w along the front, d deep, h floor to eaves; front: the way the door looks. y: their floor. */
export const PLOTS = [
  { id: 'branch', x: 68, z: -62.4, w: 13, d: 8.6, h: 8.4, roof: 1.6, front: 0, of: 'Honest Penny & Co.: revolving door, a clock without hands, a penny as big as a cartwheel' },
  { id: 'hotel', x: 49, z: -50.4, w: 8, d: 5.6, h: 6, roof: 1.8, front: 3.1416, of: 'the Grand Hotel (four rooms)' }, { id: 'hats', x: 83, z: -50.4, w: 8, d: 5.6, h: 5.4, roof: 1.8, front: 3.1416, of: 'hats' },
  { id: 'bank', x: 56, z: -61.6, w: 6.4, d: 5.6, h: 6, roof: 1.8, front: 0, of: 'the bank' }, { id: 'sweets', x: 56.4, z: -67.8, w: 6.4, d: 4.8, h: 4.6, roof: 1.6, front: 3.1416, of: 'toffees' }, { id: 'boots', x: 49, z: -65.6, w: 6.6, d: 5.4, h: 5, roof: 1.8, front: -1.5708, of: 'boots, new' },
  { id: 'clocks', x: 37.6, z: -62.6, w: 6.6, d: 5.4, h: 5.4, roof: 1.8, front: 1.5708, of: 'clocks' }, { id: 'miners', x: 37.4, z: -70, w: 6, d: 5, h: 4.4, roof: 1.6, front: 1.5708, of: 'the old mine office, still Ten Nails over the door under the gold' }, { id: 'tailor', x: 95.8, z: -62.4, w: 6.6, d: 5.4, h: 5.2, roof: 1.8, front: -1.5708, of: 'the tailor' },
  { id: 'pies', x: 95.4, z: -70, w: 6, d: 5, h: 4.6, roof: 1.6, front: -1.5708, of: 'pies' }, { id: 'music', x: 84.4, z: -65.6, w: 6.4, d: 5.4, h: 5.2, roof: 1.8, front: 1.5708, of: 'pianos nobody plays to the end' }, { id: 'lace', x: 79.4, z: -61.2, w: 5, d: 5.6, h: 4.8, roof: 1.6, front: 0, of: 'curtains' },
  { id: 'scope', x: 78, z: -69.4, w: 6.4, d: 4.8, h: 5, roof: 0, front: 3.1416, of: 'Orrin Pell’s, with a flat roof and a telescope on it' }, { id: 'shed', x: 66.6, z: -69.8, w: 5.4, d: 3, h: 3, roof: 1, front: 3.1416, of: 'coal' },
];
/** Up to Orrin's roof: a stair along the back of his house, a landing at the top, rails. */
export const SCOPE = { y: HIGH + 5, stair: { a: [86, HIGH, -72.7], b: [78, HIGH + 5, -72.7], w: 1.7 }, landing: { x: 76.5, z: -72.7, w: 3, d: 1.7 }, glass: { x: 77, z: -68.6 } };
/** The ice lift: a cage straight up the cliff beside the face, and a gangway from its top on to the head. */
export const LIFT = { x: 78, z: -78.4, w: 3.2, y0: HIGH, y1: HEAD, bridge: { x: 78, z0: -80, z1: -90.6, w: 2.6 } };

/* ------------------------------------------------------------------ the Cold Store: rooms inside the hill, all on one floor */
/** Rooms, x0..x1, z0..z1, h from the floor to the spring of the vault. floor: 'ice' slides, everything else is sawdust. */
export const STORE = 8;
export const HALLS = [
  { id: 'storeRoom', x0: 41, x1: 49, z0: -87, z1: -79, h: 4.2 }, { id: 'hall1', x0: 17, x1: 39, z0: -94, z1: -78, h: 7 }, { id: 'hall2', x0: -14, x1: 12, z0: -97, z1: -77, h: 7.6 }, { id: 'hall3', x0: -50, x1: -18, z0: -98, z1: -74, h: 8.6 },
  { id: 'tunnel', x0: -44, x1: 53, z0: -106, z1: -102, h: 3.6 }, { id: 'guardRoom', x0: 51, x1: 63, z0: -100, z1: -88, h: 4.6 },
];
/** Ways between them: rectangles again, and what shuts them (gate, at [x, z]). out: leads outdoors, to the south. */
export const DOORS = [
  { id: 'backdoor', x0: 43.5, x1: 46.5, z0: -79.5, z1: -75, gate: 'backdoor', at: [45, -76.6], ry: 0, out: true }, { id: 'to hall1', x0: 38.5, x1: 41.5, z0: -86, z1: -83 }, { id: 'to hall2', x0: 11.5, x1: 17.5, z0: -92, z1: -89, gate: 'hall2', at: [15, -90.5], ry: 1.5708 }, { id: 'to hall3', x0: -18.5, x1: -13.5, z0: -83, z1: -80, gate: 'hall3', at: [-16, -81.5], ry: 1.5708 },
  { id: 'to the tunnel', x0: -43, x1: -40, z0: -102.5, z1: -97.5 }, { id: 'to the guard', x0: 51, x1: 53, z0: -102.5, z1: -99.5 }, { id: 'wayout', x0: 52.5, x1: 55.5, z0: -88.5, z1: -75, gate: 'wayout', at: [54, -76.6], ry: 0, out: true },
];
/** Where the hill itself is open: both outer doors go through its skin. Lines of the ground's grid. Whoever builds them covers the hole with a porch (roof up to 4 m over the floor). */
export const HOLES = [{ id: 'kitchen', x0: KITCHEN.x0, x1: KITCHEN.x1, z0: KITCHEN.z0, z1: KITCHEN.z1, y: DOWN }, { id: 'backdoor', x0: 43.5, x1: 46.5, z0: -79.5, z1: -75, y: STORE }, { id: 'wayout', x0: 52.5, x1: 55.5, z0: -79.5, z1: -75, y: STORE }];
/** Sliding floors (js/core/slides.js): at = the corner with the smallest x and z, rows from north to south, columns from west to east, cell metres each. You come in from the east and leave to the west. from, to: [column, row] of the cells next to the doors. The strips of sawdust east and west of each floor are firm. The maps themselves (strings) belong to js/core/slides.js's test: js/rime/halls.js. */
export const SLIDES = [
  { id: 'hall1', at: [21, STORE, -93], cell: 2, cols: 7, rows: 7, from: [6, 4], to: [0, 1], opens: 'hall2' }, { id: 'hall2', at: [-10, STORE, -96], cell: 2, cols: 9, rows: 9, from: [8, 3], to: [0, 7], opens: 'hall3' }, { id: 'hall3', at: [-40, STORE, -97], cell: 2, cols: 10, rows: 11, from: [9, 7], to: [0, 5], opens: null },
];
/** The back wall of the last hall. It is warm, and it goes in and out. */
export const FUR = { x: -50, z: -86, w: 15, h: 7.6, ry: 1.5708 };

/* ------------------------------------------------------------------ courses */
const ringAt = (x, z, ry) => [x, RINK.y, z, ry];
/** Sunniva's figure: an eight on the rink, first the east loop, then the west one. [x, y, z, ry], ry the way you go through. par: her own time. */
export const FIGURE = { par: 14, w: 3, start: [-62, 37, 3.1416], gates: (() => { const R = 5.9, out = [ringAt(RINK.x, RINK.z + 4.4, 3.1416)]; for (const s of [1, -1]) { for (let i = 1; i <= 5; i++) { const a = i * Math.PI / 3; out.push(ringAt(RINK.x + s * (R - Math.cos(a) * R), RINK.z - Math.sin(a) * R, Math.atan2(s * Math.sin(a), -Math.cos(a)))); } out.push(ringAt(RINK.x, RINK.z, 3.1416)); } return out; })() };
/** Gates down the run: evenly along it, swinging a little from side to side. */
export function runAt(t) { const p = RUN.pts, L = RUN.len || (RUN.len = p.reduce((s, q, i) => (i ? [...s, s[i - 1] + Math.hypot(q[0] - p[i - 1][0], q[2] - p[i - 1][2])] : [0]), [])), d = clamp(t) * L[L.length - 1]; let i = 1; while (i < p.length - 1 && L[i] < d) i++; const k = clamp((d - L[i - 1]) / (L[i] - L[i - 1])), a = p[i - 1], b = p[i]; return [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k), Math.atan2(b[0] - a[0], b[2] - a[2])]; }
export const RUNGATES = Array.from({ length: 15 }, (_, i) => { const t = 0.07 + i * 0.064, [x, y, z, ry] = runAt(t), s = Math.sin(i * 1.9) * 2.1; return [x + Math.cos(ry) * s, y, z - Math.sin(ry) * s, ry]; });
export const RACE = { par: 27, w: 5, start: [54, -97, -1.71], gates: RUNGATES };

/* ------------------------------------------------------------------ singing icicles (js/core/singers.js): the end of the Stove Band's tune, in their yard on the roofs north west of the rink */
export const SINGERS = [{ id: 'band', opens: null, x: -84, z: 21.4, r: 2.8, tune: [2, 0, 3, 1, 4], stones: [0, 1, 2, 3, 4].map((note, i) => { const a = 0.5 + i * 1.2566; return { x: -84 + Math.cos(a) * 2.8, z: 21.4 + Math.sin(a) * 2.8, y: undefined, note, sign: note }; }) }];

/* ------------------------------------------------------------------ names */
/** Named places. y only where it is not the ground. ry is the way to face. */
export const PLACES = {
  landing: { x: -72, z: 93.6, ry: 3.14 }, gangplank: { x: -66, z: 97.4, ry: 0.5 }, anne: { x: ANNE.x, z: ANNE.z, y: ANNE.y + 1.5, ry: 1.57 }, laneFoot: { x: -72, z: 90, ry: 3.14 }, laneTop: { x: -71, z: 76, ry: 3 }, hatch: { x: -74.4, z: 72.7, ry: -1.6 },
  square: { x: -64.6, z: 59.4, ry: 3.14 }, stove: { x: SQUARE.x, z: SQUARE.z, ry: 0 }, stoveFront: { x: -64, z: 57.4, ry: 3.14 }, tansyDoor: { x: -73.4, z: 56.4, ry: -1.57 }, tansyKitchen: { x: -77.4, z: 55.4, ry: -1.8 }, kitchenTable: { x: -79.3, z: 54.4, ry: -1.4 }, kitchenBed: { x: -77, z: 52, ry: 1.5 }, kitchenWindow: { x: -76, z: 52.5, ry: 1.57 }, windowOut: { x: -73.6, z: 52.3, ry: -1.57 },
  sleigh: { x: -58.4, z: 61.4, ry: -2.5 }, tunnDoor: { x: -56, z: 54, ry: 1.57 }, tunnHouse: { x: -56, z: 54, ry: 1.57 }, skateBox: { x: -75, z: 35.6, ry: 2 }, rink: { x: -62, z: 31, ry: 3.14 }, rinkGate: { x: -62.8, z: 41, ry: 3.14 }, figureStart: { x: -62, z: 37, ry: 3.14 }, snowman: { x: -73, z: 38.6, ry: 1.2 }, bandYard: { x: -84, z: 21.4, ry: 1.2 },
  iceGateIn: { x: -39.4, z: 24.4, ry: 1.57 }, iceGate: { x: -34, z: 24, ry: 1.57 }, iceGateOut: { x: -28.4, z: 22.6, ry: 1.57 }, meadow: { x: -68, z: -6, ry: 3.14 }, oddShore: { x: -84.4, z: 8.4, ry: -1.6 }, oddHole: { x: -96.4, z: 6.6, ry: 1.6 },
  arena: { x: -20, z: 4, ry: 3.14 }, arenaFoe: { x: -20, z: -5, ry: 0 }, onTheIce: { x: -21, z: -8, ry: -0.6 }, longwhite: { x: -14, z: 18, ry: 1.57 }, chimneys: { x: 13, z: 42.4, ry: 2.6 }, junoWhite: { x: 40, z: 27.4, ry: 2.2 }, stuckStair: { x: 64.4, z: 62, ry: 2.7 }, stairHut: { x: 68, z: 59.4, y: STAIR.hut.y, ry: 2.4 }, whale: { x: STAIR.whale.x, z: STAIR.whale.z, ry: STAIR.whale.ry },
  tollFoot: { x: 24, z: 9, ry: 2.2 }, fogbank: { x: 104, z: 20, ry: 1.57 }, lostFishers: { x: 114.6, z: 24, ry: -1.57 }, tenGate: { x: 66, z: -38, ry: 3.14 }, tenSquare: { x: 63.4, z: -46.4, ry: 2.8 }, tenpenny: { x: 63.4, z: -46.4, ry: 2.8 }, fountain: { x: 66, z: -50.6, ry: 0 }, band: { x: 71.6, z: -47.4, ry: -0.9 }, branch: { x: 68, z: -56.8, ry: 3.14 }, scopeFoot: { x: 87.2, z: -72.7, ry: -1.57 }, roofScope: { x: 78.4, z: -69, y: SCOPE.y, ry: 0.4 }, backdoor: { x: 45, z: -72.8, ry: 3.14 }, storeOut: { x: 54, z: -72.8, ry: 0 },
  storeRoom: { x: 45, z: -82, y: STORE, ry: -2.6 }, hall1: { x: 37.4, z: -84.4, y: STORE, ry: -1.57 }, hall2: { x: 10.4, z: -90.4, y: STORE, ry: -1.57 }, hall3: { x: -19, z: -81.6, y: STORE, ry: -1.57 }, shelfNine: { x: -45, z: -76, y: STORE, ry: 0 }, orderBook: { x: -44.4, z: -88.6, y: STORE, ry: 3 }, rungHook: { x: -47, z: -92.6, y: STORE, ry: -2 }, jarRhyme: { x: -44, z: -81, y: STORE, ry: -0.6 }, furWall: { x: -48.4, z: -86, y: STORE, ry: -1.57 }, tunnelMouth: { x: -41.5, z: -100, y: STORE, ry: 3.14 }, wayOut: { x: 57, z: -95, y: STORE, ry: -0.5 },
  lift: { x: 78, z: -75.4, ry: 3.14 }, liftTop: { x: 78, z: -91.4, y: HEAD, ry: -1.9 }, ears: { x: 62, z: -96.6, y: HEAD, ry: -1.6 }, clemencyTop: { x: 57.6, z: -96.4, y: HEAD, ry: 1.57 }, sledTop: { x: 53, z: -97, y: HEAD, ry: -1.71 }, sledEnd: { x: -86, z: -18, ry: 0.2 }, nodPath: { x: -86, z: -22, ry: 3.14 }, nodBed: { x: -14, z: -78, ry: 0 }, jarsTable: { x: -58, z: 57, ry: -1.9 }, moonSeat: { x: -66, z: 95.4, ry: 0.4 },
};
Object.assign(PLACES, { spawn: PLACES.landing, muffle: PLACES.square, fog: PLACES.fogbank, raceStart: PLACES.sledTop });
/** The queue before the golden sleigh, first the one whose turn it is. */
export const QUEUE = [[-60.6, 59.4, 0.75], [-61.6, 58, 0.7], [-60.6, 56.4, 0.4], [-60, 54.8, 0.1], [-59.6, 53.2, 0], [-59.2, 51.6, -0.1]].map(([x, z, ry]) => ({ x, z, ry }));
/** From window to window in the night, all the way round the square, and yours the last: [x, z, ry] outside each. */
export const KNOCKS = ['band', 'tunn', 'spoon', 'wool', 'odd', 'baker'].map((id) => { const h = HOUSES.find((q) => q.id === id), r = h.d / 2 + 1.1, c = Math.cos(h.front), s = Math.sin(h.front); return { x: h.x + s * r + c * 1.7, z: h.z + c * r - s * 1.7, ry: h.front + Math.PI }; }).concat({ x: -73.6, z: 52.3, ry: -1.57 });
export const NPCS = {
  tansy: { x: -66.6, z: 56.6, ry: 0.4 }, odd: { x: -70.4, z: 59, ry: 1.2 }, tunn: { x: VERANDA.chair[0], z: VERANDA.chair[1], y: VERANDA.y, ry: -1.4 }, sunniva: { x: -62, z: 22, ry: 0 }, clemency: { x: -57.2, z: 59.8, ry: -2.2 }, juno: { x: -67.6, z: 61.6, ry: 2.6 }, finch: { x: -68.6, z: 95.4, ry: 2.6 }, blott: { x: -60.8, z: 63, ry: 2.8 }, biscuit: { x: -70, z: 96.2, ry: 2.4 },
  junoWhite: { x: 40.4, z: 23.4, ry: 0 }, fisher: { x: 68.8, z: 56.6, y: STAIR.hut.y, ry: 0.3 }, buyer1: { x: 21.6, z: 40.8, ry: 0.3 }, buyer2: { x: 19, z: -80.4, y: STORE, ry: 1.2 }, buyer3: { x: -12, z: -88, y: STORE, ry: 1.57 }, orrin: { x: 76.4, z: -70.4, y: SCOPE.y, ry: 0.8 }, thorold: { x: 68, z: -57.6, ry: 0 }, thoroldOut: { x: 54, z: -90, y: STORE, ry: 3.14 }, clemencyTop: { x: 55, z: -96.6, y: HEAD, ry: 1.57 }, clemencyShop: { x: 72.6, z: -56.4, ry: -0.4 },
};
/** Where other people stand about: Muffle, Tenpenny. x, z, ry. */
export const CROWD = [[-57.4, 46.8, -0.6], [-71.6, 48.6, 0.8], [-56, 58.4, -1.9], [-69.8, 45, 0.5], [-74, 34, 1.4], [-50.6, 39.4, -2.2], [-73, 69.6, 1.2], [-47, 64, -1.6], [-88.6, 57, 1.4], [-69, 91.6, 2.4]];
export const TENCROWD = [[61, -44.8, 2.4], [70.8, -53.6, -2.2], [58.6, -54.6, 1.4], [74.6, -55, -1.4], [46.4, -57, 0.8], [86.4, -57.4, -0.8], [45, -68, 3], [89, -69, -3], [57.6, -72.6, 1.6], [72.8, -73.6, -1.2]];
/** Points that are certainly firm ground (js/region.js, `firm`). */
export const FIRM = ['landing', 'square', 'laneTop', 'meadow', 'iceGateOut', 'chimneys', 'junoWhite', 'tenSquare', 'backdoor', 'ears', 'sledEnd'];
/** Five frost panes, each in a window frame that somebody has stood in the snow: 1 by the rink, 2 on the hill's rump, 3 on the isle of the chimneys, 4 in Tenpenny, 5 beside the third fir. [x, z, ry, y] */
export const STONES = [[-78.4, 27, 1.4, null], [-99, -40, 0.4, null], [16.4, 47.4, 0.2, null], [92.6, -74.6, -1.2, null], [90.4, 18, -1.5, null]];
/** Bits of stormglass: [x, z, y]; y null = on the ground. The last lies inside the Cold Store. */
export const SHARDS = [[-95.4, 71, null], [-49, 66.8, null], [-104, 20, null], [-58, -60, null], [6, -17, null], [-16, 73, null], [14, 77, 2.8], [92.4, 83, null], [108.6, -30, null], [37, -44, null], [-6, -98.6, null], [47.6, -80.4, STORE]];
export const CHESTS = [[-89, 72.6, 1.8, null], [-110, 2, 1.4, null], [-104, -72, 0.9, null], [52, 78.6, 0, 3.2], [73, 16.4, 0.9, 2.8], [27.6, 88.4, 3, null], [61.8, -69, 0.4, null], [-46, -96, 0.4, STORE]];      // x, z, ry, y

/** Where the two who fight stand, in places too tight or too grand to search for one. */
const near = (cx, cz, r) => (x, z) => (x - cx) ** 2 + (z - cz) ** 2 < r * r, within = (b, m = 0) => (x, z) => x > b.x0 - m && x < b.x1 + m && z > b.z0 - m && z < b.z1 + m, under = (y) => y > STORE - 2 && y < STORE + 9;
/** Along a ship (towards the bow) and across it. */
export const aboard = (s, x, z) => { const c = Math.cos(s.ry), q = Math.sin(s.ry), dx = x - s.x, dz = z - s.z; return [dx * q + dz * c, dx * c - dz * q]; };
export const fromShip = (s, a, b) => { const c = Math.cos(s.ry), q = Math.sin(s.ry); return [s.x + q * a + c * b, s.z + c * a - q * b]; };
const hall = (id) => HALLS.find((h) => h.id === id), inHall = (id) => { const f = within(hall(id), 1); return (x, z, y) => under(y) && f(x, z); };
export const FIGHTS = [
  // Slumberg itself stands further off: points.nod (js/battle/scene.js); foe here only says which way
  { id: 'arena', at: (x, z) => near(-20, 0, 13)(x, z), mine: [-20, ICE, 4.5], foe: [-20, ICE, -3] }, { id: 'rink', at: near(RINK.x, RINK.z, 14), mine: [-62, DOWN, 29.6], foe: [-62, DOWN, 22.4] }, { id: 'square', at: near(SQUARE.x, SQUARE.z, 11), mine: [-68.6, DOWN, 60.4], foe: [-61.4, DOWN, 61] },
  { id: 'ears', at: (x, z, y) => y > 36 && near(60, -97, 15)(x, z), mine: [63.6, HEAD, -96], foe: [56.4, HEAD, -96] }, { id: 'juno', at: near(40, 26, 7.6), mine: [40, null, 29.4], foe: [40, null, 22.6] }, { id: 'chimneys', at: near(14, 42, 11), mine: [10.6, null, 45.6], foe: [17.4, null, 45.6] }, { id: 'tenSquare', at: (x, z, y) => y < 7 && near(66, -50.6, 9)(x, z), mine: [62.4, LOW, -46], foe: [69.6, LOW, -46] },
  { id: 'hall1', at: inHall('hall1'), mine: [19, STORE, -90], foe: [19, STORE, -83] }, { id: 'hall2', at: inHall('hall2'), mine: [-12, STORE, -92], foe: [-12, STORE, -85] }, { id: 'hall3', at: inHall('hall3'), mine: [-47.2, STORE, -81.4], foe: [-47.2, STORE, -88.6] }, { id: 'guardRoom', at: (x, z, y) => under(y) && within({ x0: 50, x1: 64, z0: -107, z1: -74.6 })(x, z), mine: [59, STORE, -97.6], foe: [59, STORE, -90.6] }, { id: 'storeRoom', at: (x, z, y) => under(y) && within({ x0: 38, x1: 50, z0: -88, z1: -75 })(x, z), mine: [42.4, STORE, -84.8], foe: [47.4, STORE, -81] },
];

/* ------------------------------------------------------------------ who lives where */
const NIGHT = { when: 'night' }, spawn = (omen, weight, min, max, more) => ({ omen, weight, min, max, ...more });
/** Is (x, z) at height y inside the Cold Store? */
export const inStore = (x, z, y, m = 0.6) => under(y) && (HALLS.some((h) => within(h, m)(x, z)) || DOORS.some((h) => within(h, m)(x, z)));
export const inKitchen = (x, z, y) => y < DOWN + 3 && y > DOWN - 1 && within(KITCHEN)(x, z);
export const inTown = (x, z) => z < -40 && z > -80 && x > 35 && x < 99 && offTown(x, z) < 2;
/** Levels as numbers5 balances them. The first that contains you is where you are. */
export const ZONES = [
  { id: 'store', name: 'The Cold Store', contains: (x, z, y) => y !== undefined && inStore(x, z, y), spawns: [spawn('grimelet', 4, 43, 44), spawn('mirrikin', 4, 43, 45), spawn('reflectre', 2, 44, 45), spawn('tesserwing', 2, 44, 45), spawn('snowdrip', 2, 43, 44)] },
  { id: 'ears', name: 'The Ears', contains: (x, z, y) => x > 43 && x < 84 && z < -86 && (y === undefined || y > 30), spawns: [] },
  { id: 'tenpenny', name: 'Tenpenny', contains: (x, z) => inTown(x, z), spawns: [] },
  { id: 'rink', name: 'The Rink', contains: near(RINK.x, RINK.z, 15.4), spawns: [] },
  { id: 'nod', name: 'Old Nod', contains: (x, z) => (x < -34 && z < 12) || z < footOf(x) + 3 || (z < -50 && (x < 37 || x > 97)), spawns: [spawn('tobogglin', 5, 40, 42), spawn('snowdrip', 4, 39, 42), spawn('yakkordion', 2, 42, 44), spawn('avalanthus', 0.6, 44, 46), spawn('grimelet', 2, 41, 43, NIGHT)] },
  { id: 'muffle', name: 'Muffle', contains: (x, z) => x < wallX(z) + 1, spawns: [] },
  { id: 'chimneys', name: 'Three Chimneys', contains: near(14, 42, 15), spawns: [spawn('mufflin', 5, 40, 42), spawn('snowdrip', 3, 40, 42), spawn('grimelet', 3, 41, 43, NIGHT)] },
  { id: 'firs', name: 'The Beacon Firs', contains: (x, z) => x > 86 && z < 74 && z > -40, spawns: [spawn('filigrebe', 4, 42, 44), spawn('hailfellow', 3, 42, 44), spawn('narwhelk', 3, 42, 44), spawn('beaconifer', 0.6, 44, 46), spawn('whitherwight', 1, 44, 46, NIGHT), spawn('grimelet', 2, 42, 44, NIGHT)] },
  { id: 'longwhite', name: 'The Long White', contains: () => true, spawns: [spawn('narwhelk', 5, 41, 43), spawn('filigrebe', 4, 41, 43), spawn('mufflin', 3, 40, 42), spawn('hailfellow', 3, 41, 43), spawn('gullrag', 2, 40, 42), spawn('grimelet', 3, 41, 43, NIGHT), spawn('whitherwight', 0.6, 43, 45, NIGHT)] },
];
/** Frost ferns up to the knee, where omens hide: x, z, r. On firm snow only. */
export const TALL = [
  [-78, -10, 3], [-62, -12, 3], [-92, -8, 2.8], [-70, -22, 3], [-48, -24, 3.2], [-104, -20, 2.8], [-80, 20, 2.2], [-66, -34, 3], [-98, -48, 2.8], [-70, -62, 3], [-48, -68, 3], [-28, -70, 3], [-8, -76, 3], [8, -62, 3], [-44, -84, 2.6], [-14, -86, 2.6], [20, -70, 2.8], [-86, -84, 2.8], [18, -94, 2.6],
  [8, 46, 2.4], [20, 37.4, 2.2], [14.6, 50, 2.2], [42.4, 24, 1.8], [-16.6, 71, 2.6], [24, 86, 2.6], [90, 81, 2.8], [94.6, 78, 2.4], [4, -18, 2], [60, 36, 2], [93.6, -29.6, 1.8], [96.6, -5, 1.8], [94.6, 17.4, 1.7], [97.6, 39, 1.8], [93.6, 61.4, 1.9], [-10, -31, 2.4], [22, -40, 2.6],
];
/** The Cold Store, in the words the isle has for its cave: js/core/land.js asks, so that nobody in there is taken for lost. */
export const CAVE_TOP = 17, caveSdf = (x, z) => (HALLS.some((h) => within(h)(x, z)) || DOORS.some((h) => within(h)(x, z)) ? -1 : 9), caveFloor = () => STORE, caveHead = () => 3.4;
/** Where nothing wild may stand and nothing may grow: x, z, radius. */
export const KEEP = [...[...CHESTS, ...STONES, ...SHARDS].map(([x, z]) => [x, z, 2]), ...Object.values(PLACES).filter((p) => (p.y ?? 0) !== STORE).map((p) => [p.x, p.z, 2.4]), ...HATCHES.map(([x, z]) => [x, z, 1.6]), ...HOUSES.map((h) => [h.x, h.z, Math.hypot(h.w, h.d) / 2 + 0.6]), ...PLOTS.map((h) => [h.x, h.z, Math.hypot(h.w, h.d) / 2 + 0.4]), [SQUARE.x, SQUARE.z, SQUARE.r], [RINK.x, RINK.z, RINK.r + 1], ...CHIMNEYS.map((c) => [c.x, c.z, 2]), ...CLAWS.map((c) => [c.x, c.z, 2]), ...FIRS.map(([x, z]) => [x, z, 1.5]), ...PINES.map(([x, z, s]) => [x, z, s * 1.1]), ...SINGERS.flatMap((s) => s.stones.map((q) => [q.x, q.z, 1.4])), ...LANES.flatMap((p) => p.pts.map(([x, z]) => [x, z, p.hw + 0.4]))];

/* ------------------------------------------------------------------ the shape of the land */
/** Metres from (x, z) to a line of points; N.t which piece and how far along it (i + 0..1). */
const N = { d: 0, t: 0 };
export function nearest(c, x, z) { let best = 1e9; for (let i = 1; i < c.length; i++) { const a = c[i - 1], b = c[i], ex = b[0] - a[0], ez = b[1] - a[1], t = clamp(((x - a[0]) * ex + (z - a[1]) * ez) / (ex * ex + ez * ez)), d = Math.hypot(x - a[0] - ex * t, z - a[1] - ez * t); if (d < best) { best = d; N.t = i - 1 + t; } } N.d = best; return N; }
export const lineDist = (c, x, z) => nearest(c, x, z).d;
const RUN2 = RUN.pts.map(([x, , z]) => [x, z]), step = (c, t, k) => { const i = Math.min(c.length - 2, Math.floor(t)); return lerp(c[i][k], c[i + 1][k], t - i); }, wob = (x, z, f, k) => (vnoise(x * f, z * f) - 0.5) * k;
const sbox = (x, z, cx, cz, hx, hz, r) => { const a = Math.abs(x - cx) - hx + r, b = Math.abs(z - cz) - hz + r; return Math.hypot(Math.max(a, 0), Math.max(b, 0)) + Math.min(Math.max(a, b), 0) - r; }, smax = (a, b, k) => { const h = clamp(0.5 + (a - b) / (2 * k)); return lerp(b, a, h) + k * h * (1 - h); };
/** Metres from the middle of the sledge run. */
export const runDist = (x, z) => nearest(RUN2, x, z).d;
/** The grid asks each of these several times for the same spot: the last answer is kept. */
const once = (f) => { let X = NaN, Z = NaN, v = 0; return (x, z) => { if (x !== X || z !== Z) { v = f(x, z); X = x; Z = z; } return v; }; };
/** Metres out into the open water; less than 0 on the ice and the land. South and west the sea is black and open, north of the hill too. */
export const offIce = once((x, z) => { const s = z - 99 - Math.sin(x * 0.071) * 1.6 - wob(x + 7, z, 0.13, 5) * (Math.abs(x + 68) < 14 ? 0.15 : 1), w = -121.5 - x + wob(x, z + 40, 0.09, 8), n = -126 - z + wob(x, z, 0.1, 4); const a = Math.max(w + 14, 0), b = Math.max(Math.max(s, n) + 14, 0); return a > 0 && b > 0 ? Math.max(Math.hypot(a, b) - 14, Math.max(w, s, n)) : Math.max(w, s, n); });
/** Metres off Muffle's snow. */
const offMuffle = (x, z) => sbox(x, z, -66, 48, 35.4, 33.4, 13) + wob(x, z, 0.12, 2.2);
/** Metres off the ground Tenpenny stands on. */
export const offTown = once((x, z) => { let d = sbox(x, z, 66.5, -70, 32, 12.4, 5); d = Math.min(d, sbox(x, z, 66, -52, 17, 7.4, 3)); for (const p of PAWS) d = Math.min(d, Math.hypot(x - p.x, z - p.z) - p.r + 0.6); return d; });
const steps = (x, z) => lerp(LOW, HIGH, smooth(-59, -69.5, z));
const chin = (x, z) => { const m = FACE.muzzle, q = Math.hypot((x - m.x) / m.rx, (z - m.z) / m.rz); return q < 1 ? HIGH + m.h * (1 - q ** 3) ** 0.6 : 0; };
/** Each of the hill's parts: its height over 0, whether or not anything else is higher. */
export const nodAt = once((x, z) => {
  if (x < -121 || x > 114 || z > -20) return 0; const H = backOf(x), F = footOf(x) + wob(x, z, 0.06, 3) * (x < 34 ? 1 : 0.2) + (x > 60 ? Math.sin(x * 0.62) * 0.7 * smooth(60, 66, x) : 0), C = crestOf(x), cliff = smooth(29, 38, x) * (1 - smooth(93, 101, x)); let y = 0;
  if (z < F) { const t = clamp((F - z) / (F - C)); const round = Math.sin(t * 1.5708) ** 1.06 * H, q = 1 - clamp((F - z) / 13), wall = lerp(HIGH, H, Math.sqrt(1 - q * q)); /* a chest and a cheek, rolling over at the brow */ y = z < C ? H * (1 - smooth(C - 2, -127, z)) + 3.4 * smooth(C, C - 3, z) * (1 - smooth(C - 4, C - 9, z)) : lerp(round, wall, cliff); }
  for (const a of ARMS) { nearest(a, x, z); const h = step(a, N.t, 2), r = step(a, N.t, 3); if (N.d < r) y = smax(y, h * Math.sqrt(1 - (N.d / r) ** 2), 1.6); }
  { const m = z > F - 12 ? chin(x, z) : 0; if (m) y = y ? smax(y, m, 1.2) : m; }
  for (const e of EARS) { const d = Math.hypot(x - e.x, (z - e.z) * 1.15) / e.r; if (d < 1.75) y = Math.max(y, smax(d < 1 ? HEAD - 1 + e.h * Math.sqrt(1 - d ** 2.4) : 0, HEAD - 1 + 5.4 * (1 - d / 1.75) ** 1.7, 1.4)); } // round on top, and the snow has blown up against them
  if (y > 1.5) y += (wob(x, z, 0.09, 2.2) + wob(x + 30, z, 0.31, 0.5)) * (1 - cliff) * smooth(1.5, 8, y);
  nearest(RUN2, x, z); if (N.d < 17 && x < 58) { const c = RUN.pts, i = Math.min(c.length - 2, Math.floor(N.t)), cy = lerp(c[i][1], c[i + 1][1], N.t - i), side = N.d > RUN.hw ? 0 : (N.d / RUN.hw) ** 2 * 0.7; y = lerp(cy + side, Math.max(y, 0), smooth(RUN.hw, x > 36 ? 9 : 15.5, N.d)); }
  if (x > 46 && x < 84 && z < -89 && z > -103) { const e = sbox(x, z, 62, -96.2, 20, 6.4, 4); if (e < 0 && N.d > RUN.hw - 1.5) y = Math.max(y, 0) * smooth(-2.5, 0, e) + HEAD * (1 - smooth(-2.5, 0, e)); }
  return y;
});
/** Where the hill lies, when it is up and about: a great hollow, warm, its floor at 1.2, a rim of snow round it. */
export function hollowAt(x, z) { const full = nodAt(x, z); if (full < 1.4) return full; const e = Math.min(1, (full - 1.4) / 15), rim = smooth(-112, -121, z) * 5.4 * (1 - smooth(-123.5, -127, z)); return Math.max(1.2 + 2.6 * (1 - smooth(0, 0.5, e)) * smooth(0, 0.1, e) + wob(x, z, 0.13, 0.8) * e + (vnoise(x * 0.05, z * 0.05) - 0.5) * 1.2 * e, rim); }
/** Signed metres into firm snow (more than 0) or out on the ice (less). */
const F = { snow: 0, y: 0 };
function look(x, z, up) {
  const west = wallX(z) - x; let snow = -99, y = ICE; const put = (s, h) => { if (s > snow) snow = s; if (s > 0 && h > y) y = h; };
  // Muffle's side of the wall: everything is snow, but for the pond and the rink
  if (west > -0.6) {
    const open = Math.max(Math.hypot(x - POND.x, z - POND.z) - POND.r + wob(x, z, 0.2, 2.4), 0), low = 0.9 + 0.7 * vnoise(x * 0.07, z * 0.07) + 1.8 * smooth(4, 15, z) * smooth(82, 74, z), up1 = smooth(1.6, -1.6, offMuffle(x, z)); let g = lerp(ICE, lerp(low, PLATEAU + wob(x, z, 0.11, 0.5), up1), smooth(0, 7, open)); snow = Math.min(open || -Math.max(0.01, POND.r - Math.hypot(x - POND.x, z - POND.z)), 6); if (!open) snow = Math.hypot(x - POND.x, z - POND.z) - POND.r + wob(x, z, 0.2, 2.4);
    const sq = Math.hypot(x - SQUARE.x, z - SQUARE.z), rk = Math.hypot(x - RINK.x, z - RINK.z); g = lerp(DOWN, g, smooth(SQUARE.r + 0.4, SQUARE.r + 2.6, sq)); g = lerp(DOWN, g, smooth(RINK.r + 1.4, RINK.r + 4.6, rk)); for (const l of LANES) { nearest(l.pts, x, z); if (N.d < l.hw + 3) g = lerp(step(l.pts, N.t, 2), g, smooth(l.hw, l.hw + 2.6, N.d)); } if (rk < RINK.r + 1) snow = Math.min(snow, rk - RINK.r); y = g;
  } else { for (const l of LANES) if (l.id === 'to the wall') { nearest(l.pts, x, z); if (N.d < 3 && x < -31) put(0.5 - (x + 32), ICE); } }
  const sea = offIce(x, z);
  if (west <= 0) {
    for (const i of ISLES) { const d = i.r + wob(x + i.x, z, 0.24, 1.8) - Math.hypot(x - i.x, z - i.z); if (d > -7) put(d, ICE + 0.08 + i.h * smooth(0, Math.min(4.4, i.r * 0.7), d)); }
    for (const r of RIDGES) { nearest(r.pts, x, z); const e = Math.min(1, Math.min(N.t, r.pts.length - 1 - N.t) * 2.4 + 0.25), d = r.hw * (0.5 + 0.5 * e) - N.d; if (d > -5) put(d + 0.4, ICE + r.h * e * smooth(-0.2, 1.5, d) * (0.72 + 0.56 * vnoise(x * 0.6, z * 0.6))); }
    { const d = 1.6 - offTown(x, z) + wob(x, z, 0.1, 1.6); if (d > -9) put(d + 2.2, ICE + 0.12); }
    put(sea + 8 + wob(x, z, 0.1, 5), ICE + 0.1 + 0.5 * smooth(-7, -3, sea));                                    // a rim of old snow along the open water
    { const d = x - 112.5 + wob(x, z, 0.08, 7) - 5 * smooth(-20, -44, z); put(d, ICE + 0.12 + 0.9 * smooth(0, 9, d) + 6.5 * smooth(121.4, 125.4, x + wob(x, z, 0.21, 2)) * smooth(136, 128, x)); }                                  // the far side, under the fog: heaps of ice nobody gets over
  }
  { const n = up ? hollowAt(x, z) : nodAt(x, z); if (n > 0) { const d = Math.min(8, n * 1.1); if (n > y - 0.4 || snow < 0) { if (d > snow) snow = d; y = n < 2 ? smax(y, n, 0.35) : Math.max(y, n); } } const f = footOf(clamp(x, -121, 113)) + 3.4 - z + wob(x, z, 0.12, 2.4); if (x > -121 && x < 114 && f > -6 && west <= 0) put(f, ICE + 0.1 + 0.4 * smooth(0, 4, f)); }
  { const t = offTown(x, z), soft = up && z < -58 ? 11 : 4.6; if (t < soft + 0.6 && x > 30) { const g = lerp(steps(x, z), Math.min(y, steps(x, z) + 60), smooth(0, soft, t)); if (t <= 0) y = up ? steps(x, z) : Math.max(z < footOf(x) - 0.2 ? y : 0, steps(x, z), chin(x, z)); else if (g > y || z > footOf(x)) y = Math.max(y, g); if (snow < 4 - t) snow = 4 - t; } nearest(PATHS[0].pts, x, z); if (N.d < 5 && z > -47 && z < -34) { const q = lerp(ICE + 0.1, LOW, smooth(-36.5, -46, z)); y = lerp(q, y, smooth(2.6, 4.6, N.d)); if (3 - N.d > snow) snow = 3 - N.d; } }
  if (sea > -1.6) { y = lerp(y, ABYSS, smooth(-0.3, 1.1, sea)); if (sea > 0) snow = Math.max(snow, 1); }
  F.snow = snow; F.y = y; return F;
}
/** Height of the ground. up: true while Old Nod is out of bed. */
export function heightAt(x, z, up = false) { for (const h of HOLES) if (x > h.x0 && x < h.x1 && z > h.z0 && z < h.z1) return h.y; return look(x, z, up).y; }
export const ground = heightAt;
/** Metres into blue and into grey, more than 0 inside. */
export function blueAt(x, z) { if (Math.hypot(x - RINK.x, z - RINK.z) < RINK.r + 2) return 6; let d = -9; for (const s of STREETS) d = Math.max(d, s.hw - lineDist(s.pts, x, z)); for (const [a, b, r] of LAKES) d = Math.max(d, r - Math.hypot(x - a, z - b)); { const p = POND.r - Math.hypot(x - POND.x, z - POND.z); if (p > -4) d = Math.max(d, 5.4 - Math.abs(p - 1.4)); } return d + wob(x, z, 0.19, 2.2) + wob(x, z, 0.55, 0.6); }
export function greyAt(x, z, blue = blueAt(x, z)) { let d = 5 - Math.hypot(x - PLACES.oddHole.x, (z - PLACES.oddHole.z) * 1.1); for (const [a, b, r] of POOLS) if (Math.abs(a - x) < r + 9 && Math.abs(b - z) < r + 9) d = Math.max(d, r - Math.hypot(x - a, z - b)); return Math.min(d + wob(x + 50, z, 0.3, 1.8), -0.9 - blue); }        // never next to blue: there is always some white between
/** What the ice is like at (x, z). null: no ice to skate on. */
export function iceAt(x, z) { if (x < BOUNDS.minX || x > BOUNDS.maxX || offIce(x, z) > -0.3) return null; if (look(x, z, false).snow > 0) return null; return greyAt(x, z) > 0 ? 'grey' : blueAt(x, z) > 0 ? 'blue' : 'white'; }
/** The grid the feet, the picture and the plants share. h: the ground, h2: the same while the hill is up; snow, blue, grey: signed metres; sea: metres out into the water; nod: 0..255 how much this is the hill; path, keep, tall as elsewhere; wade: 0. */
export function buildField() {
  const { x0, z0, cell, nx, nz } = GRID, W = nx + 1, H = nz + 1, n = W * H, f = (T = Float32Array) => new T(n), h = f(), h2 = f(), snow = f(), blue = f(), grey = f(), sea = f(), nod = f(Uint8Array), path = f(Uint8Array), tall = f(), keep = f(Uint8Array), wade = f();
  /** Stamps something of radius r at every corner it touches: v(metres from its middle) 0..1, the most wins. */
  const stamp = (to, k1, cx, cz, r, v) => { for (let j = Math.max(0, Math.ceil((cz - r - z0) / cell)); j <= Math.min(H - 1, (cz + r - z0) / cell); j++) for (let a = Math.max(0, Math.ceil((cx - r - x0) / cell)); a <= Math.min(W - 1, (cx + r - x0) / cell); a++) { const dx = x0 + a * cell - cx, dz = z0 + j * cell - cz, q = v(Math.sqrt(dx * dx + dz * dz)) * k1, k = j * W + a; if (q > to[k]) to[k] = q; } }, road = (l, near, far) => { for (let i = 1; i < l.pts.length; i++) { const a = l.pts[i - 1], b = l.pts[i], c = [a, b], R = l.hw + far; for (let j = Math.max(0, Math.ceil((Math.min(a[1], b[1]) - R - z0) / cell)); j <= Math.min(H - 1, (Math.max(a[1], b[1]) + R - z0) / cell); j++) for (let q = Math.max(0, Math.ceil((Math.min(a[0], b[0]) - R - x0) / cell)); q <= Math.min(W - 1, (Math.max(a[0], b[0]) + R - x0) / cell); q++) { const v = (1 - smooth(l.hw - near, R, lineDist(c, x0 + q * cell, z0 + j * cell))) * 255, k = j * W + q; if (v > path[k]) path[k] = v; } } };
  for (const l of LANES) road(l, 0.8, 0.9); for (const l of PATHS) road(l, 0.5, 0.8); for (const [q, a, b] of [[SQUARE, 1, 0.6], [TOWN.square, 0.4, 1]]) stamp(path, 255, q.x, q.z, q.r + b, (d) => 1 - smooth(q.r - a, q.r + b, d)); for (const [x, z, r] of KEEP) stamp(keep, 255, x, z, r + 0.8, (d) => 1 - smooth(r - 0.4, r + 0.8, d)); for (const [x, z, r] of TALL) stamp(tall, 1, x, z, r + 0.4, (d) => 1 - smooth(r - 1.2, r + 0.4, d));
  for (let j = 0, k = 0; j < H; j++) for (let a = 0; a < W; a++, k++) {
    const x = x0 + a * cell, z = z0 + j * cell; sea[k] = offIce(x, z); if (sea[k] > 6) { F.y = ABYSS; F.snow = 1; } else look(x, z, false); h[k] = F.y; snow[k] = clamp(F.snow, -9, 9); h2[k] = h[k]; if (z < -18 && sea[k] < 3 && (nodAt(x, z) > 0 || (x > 30 && offTown(x, z) < 12))) { h2[k] = look(x, z, true).y; nod[k] = z > footOf(x) && offTown(x, z) < 0.5 ? 0 : clamp(nodAt(x, z) / 3) * 255; } wade[k] = Math.max(0, sea[k]);
    blue[k] = grey[k] = -9; if (sea[k] > 6) continue; /* out at sea there is nothing more to know */ if (snow[k] < 3) { const b = blueAt(x, z); blue[k] = clamp(b, -9, 9); grey[k] = clamp(greyAt(x, z, b), -9, 9); }
    tall[k] *= (1 - keep[k] / 255) * smooth(0.2, 1, snow[k]);
  }
  return { ...GRID, W, H, h, h2, snow, blue, grey, sea, nod, path, tall, keep, wade };
}
