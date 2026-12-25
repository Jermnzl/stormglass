// The Vitrine as data: what stands where, and the shape of the land. No rendering here. x east, z south, y up, metres. See CONTRACT2.md.
// West to east: the sea, Far Landing, the old sea bed, Drydock behind its breakwater, the slipway, the Slipsands, Echo Cut, the Kiln in the north-east, the Burning Glass on its mesa in the east.
import { clamp, lerp, smooth, vnoise, polyDist, rng } from '../world/util.js';
import { edt } from '../world/layout.js';
import { PADS as PLOTS, QUAY, CHIMNEYS, kilnAt } from './plots.js';

export const BOUNDS = { minX: -128, maxX: 126, minZ: -92, maxZ: 92 };
export const GRID = { x0: -156, z0: -120, cell: 1.5, nx: 208, nz: 160 };                 // the land you walk on
export const FAR = { x0: -540, z0: -540, cell: 12, n: 90 };                              // the same land in big steps, out to the horizon. Its lines fall on GRID's, so the two meet without a seam
export const JETTY = { x0: -110, x1: -127, z: 22, w: 3.2, y: 1.1 };                     // the Patient Anne lies at its far end
export const SQUARE = { x: -74, z: -6, r: 11 };                                          // the cistern in the middle of Drydock
export const SLIPWAY = { x: -47, z: -4, ry: 1.57 };                                      // ship doors in the breakwater: the town's east gate
export const PRACTICE = { top: [-59, -55], end: [-60, -24], hoops: 5 };                  // Tully's dune
export const TOPMAST = { x: 2, z: 44, y: 27 };                                           // the highest dune, with a mast planted on it
export const RACE = { from: [2, 44], to: [-36, 10], gates: 9 };                          // Tully's race: Topmast to the slipway
export const POOL = { x: 22, z: 78, r: 8 };                                              // the mirage: only there from 11 till 15
export const CUT = [[34, -22], [42, -32], [50, -40], [58, -50], [66, -60]];              // floor of Echo Cut, 5 to 9 m wide, walls 15 to 18 m
export const KILN = { x: 82, z: -74, w: 20, d: 13, ry: -0.6 };                           // the hall; its yard and door face south-west
export const MESA = { x: 102, z: 8, r: 18, y: 20 };                                      // the Burning Glass stands on it, arena in front
export const ARENA = { x: 98, z: 8, r: 12, y: 20 };
export const LAMP = { x: 113, z: 8, lens: 9 };                                           // a lens nine metres across in a brass yoke on a round tower
export const STAIR = { from: [77, 13, 6], to: [85, 5, 20] };
export const LAKE = { x: 62, z: 50, rx: 18, rz: 12, y: 5.4 };                            // a flat sheet of glass, the biggest strike of all
export const HARBOUR = 1.5;                                                              // floor of the dry harbour
/** Named places. y comes from the ground unless given. ry is the way to face (0 = south, 1.57 = east). */
export const PLACES = {
  spawn: { x: -106, z: 22, ry: 1.57 }, landing: { x: -108, z: 22, ry: 1.57 }, cistern: { x: -74, z: -2.6, ry: 3.14 }, boatyard: { x: -57, z: -19, ry: 3.14 }, practiceTop: { x: -59, z: -54.4, ry: 0 },
  slipGate: { x: -50, z: -4, ry: 1.57 }, topmast: { x: 2, z: 44, ry: -0.9 }, cutMouth: { x: 32, z: -20, ry: 2.4 }, kilnYard: { x: 70, z: -63, ry: 2.4 }, kilnDoor: { x: 74.5, z: -67, ry: 2.5 }, kilnHall: { x: 82, z: -74, ry: 2.5 },
  mirage: { x: 22, z: 70, ry: 0 }, stairFoot: { x: 73, z: 11, ry: 1.57 }, arena: { x: 94.4, z: 8, ry: 1.57 }, arenaFoe: { x: 101.6, z: 8, ry: -1.57 }, glassDoor: { x: 107.6, z: 8, ry: 1.57 },
};
/** The five old windows (they use the places of the isle's legend stones: `stones` in the world and the save). */
export const STONES = [[-88, -30, 0.6], [-22, 62, 2.2], [41.4, -35.6, 0.8], [27, 83, 3.4], [90, -18, -0.7]];
export const SHARDS = [[-120, 40], [-96, -14], [-60, 30], [-30, -28], [-12, 20], [2, 45, 'top'], [18, 60], [40, 12], [52, -41, 'ledge'], [61.5, -80.5], [84, -76, 'hall'], [100, 30]];
export const CHESTS = [[-101, 46, 0.4], [-81, -24, 2], [-27, 37, 0.3], [15, -21, 2.8], [55, -45, 2, 'ledge'], [24, 80, 0, 'mirage'], [90.7, -73.5, -2, 'hall'], [112, 20, -1.6]];
export const NPCS = {
  finch: { x: -110.1, z: 20.62, ry: 0.7 }, biscuit: { x: -109, z: 24, ry: 1.2 }, juno: { x: -50.5, z: -6.6, ry: -1.4 }, noor: { x: -76.6, z: -9.4, ry: 0.5 }, tully: { x: -56, z: -21, ry: 0.3 }, brack: { x: -93, z: 6, ry: -1.57 },   // sitting in his boat, looking at where the sea was
  crispin: { x: -65.5, z: 4, ry: -2.2 }, posy: { x: 34, z: -23.4, ry: -0.6 }, sable: { x: 84, z: -76, ry: -0.7 }, rhona: { x: 101.6, z: 8, ry: -1.57 },
};
export const UPDRAFTS = [{ x: 50, z: -40, r: 3, top: 25 }, { x: -10, z: 58, r: 3.4, top: 31 }, { x: 66, z: 4, r: 3, top: 24 }, { x: 76, z: -56, r: 2.8, top: 25 }];
const near = (cx, cz, r) => (x, z) => (x - cx) ** 2 + (z - cz) ** 2 < r * r;
const inCut = (x, z) => { let d = 99; for (let i = 1; i < CUT.length; i++) { const [ax, az] = CUT[i - 1], [bx, bz] = CUT[i], ex = bx - ax, ez = bz - az, t = Math.min(1, Math.max(0, ((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez))); d = Math.min(d, Math.hypot(x - ax - ex * t, z - az - ez * t)); } return d < 8; };
export const ZONES = [
  { id: 'glass', name: 'The Burning Glass', contains: near(MESA.x, MESA.z, 22), spawns: [] },
  { id: 'kiln', name: 'The Kiln', contains: near(KILN.x - 4, KILN.z + 4, 20), spawns: [{ omen: 'moltumble', weight: 5, min: 18, max: 21 }, { omen: 'mirrikin', weight: 3, min: 18, max: 21 }, { omen: 'jackalamp', weight: 3, min: 18, max: 21, when: 'night' }] },
  { id: 'cut', name: 'Echo Cut', contains: inCut, spawns: [{ omen: 'mirrikin', weight: 4, min: 17, max: 20 }, { omen: 'harkhare', weight: 3, min: 17, max: 20 }, { omen: 'fulgrub', weight: 2, min: 17, max: 19 }, { omen: 'cairnling', weight: 2, min: 16, max: 19 }, { omen: 'tesserwing', weight: 1, min: 20, max: 21, when: 'night' }] },
  { id: 'mirage', name: 'The Mirage', contains: near(POOL.x, POOL.z, 13), spawns: [{ omen: 'kitelet', weight: 3, min: 19, max: 21 }, { omen: 'nettlewick', weight: 3, min: 18, max: 21 }, { omen: 'kitewyrm', weight: 1, min: 22, max: 23 }] },
  { id: 'drydock', name: 'Drydock', contains: (x, z) => Math.hypot(x - SQUARE.x, z - SQUARE.z) < 27 && x < -47, spawns: [] },
  { id: 'landing', name: 'Far Landing', contains: (x, z) => x < -98 && z > 8 && z < 36, spawns: [] },
  { id: 'seabed', name: 'The Old Sea Bed', contains: (x) => x < -47, spawns: [{ omen: 'tarryshell', weight: 5, min: 14, max: 16 }, { omen: 'gullrag', weight: 3, min: 14, max: 16 }, { omen: 'kitelet', weight: 3, min: 14, max: 16 }, { omen: 'sulkie', weight: 1, min: 14, max: 16 }, { omen: 'jackalamp', weight: 3, min: 15, max: 17, when: 'night' }] },
  { id: 'slipsands', name: 'The Slipsands', contains: () => true, spawns: [{ omen: 'harkhare', weight: 4, min: 15, max: 18 }, { omen: 'kitelet', weight: 4, min: 15, max: 18 }, { omen: 'tarryshell', weight: 3, min: 15, max: 18 }, { omen: 'moltumble', weight: 3, min: 16, max: 18 }, { omen: 'jackalamp', weight: 5, min: 16, max: 19, when: 'night' }] },
];
/** No caves here. The names stand in for the isle's, so that anything which asks either land gets an answer. */
export const CAVE_TOP = -99, caveSdf = () => 9, caveFloor = () => 0, caveHead = () => 0;

/* ------------------------------------------------------------------ the shape of the land */
export const RIDGES = [ // dunes drawn by hand: the crest as [x, z, height], the side it falls away on (lee), and how far the long side runs out
  { id: 'practice', lee: [0, -1], run: 33, pts: [[-49, -61, 12.5], [-55, -58, 14.2], [-61, -57, 14.4], [-68, -59, 11.6], [-76, -63, 7.4], [-84, -68, 2.6]] },
  { id: 'topmast west', lee: [0, 1], run: 47, pts: [[2, 44, 27], [-8, 38, 23.4], [-17, 32, 18.4], [-25, 27.5, 13], [-32, 25, 8], [-37, 24, 5]] },
  { id: 'topmast east', lee: [0, 1], run: 38, pts: [[2, 44, 27], [11, 40.5, 23.6], [20, 36.5, 18.6], [29, 33, 13.6], [38, 30, 9.4], [47, 28.6, 5.4]] },
  { id: 'topmast south', lee: [1, 0], run: 30, pts: [[2, 44, 27], [5.4, 53, 23.8], [5.6, 63, 19.6], [2, 73, 16], [-4, 83, 13.4], [-12, 94, 11], [-20, 106, 9]] },
  { id: 'first swell', lee: [0, -1], run: 25, pts: [[-38, -21, 5], [-32, -26.5, 11.6], [-22, -30.5, 15.6], [-10, -31, 16.2], [2, -29.5, 13.4], [12, -30, 9.4], [20, -32, 5.4]] },
  { id: 'north comb', lee: [0, -1], run: 24, pts: [[-41, -84, 7], [-33, -83, 14], [-21, -84.5, 18.8], [-6, -83, 18.6], [7, -75.5, 16.4], [15, -64, 13.4], [19, -52, 9.8], [21, -43, 5.6]] },
  { id: 'kicker', lee: [0, -1], run: 19, pts: [[-30, 6, 5], [-22, 7.5, 9.2], [-12, 8.6, 10.6], [-1, 7.4, 10.4], [9, 4.6, 8.8], [17, 2, 5.2]] },
  { id: 'east swell', lee: [0, -1], run: 21, pts: [[27, 7, 5], [35, 10.4, 10], [44, 13.4, 12.4], [54, 15.6, 11.4], [62, 20, 6]] },
  { id: 'lake lip', lee: [0, 1], run: 20, pts: [[35, 73, 6], [43, 74.5, 12.4], [54, 74.6, 16], [66, 72, 15.8], [76, 66.5, 12.8], [84, 60, 7]] },
  { id: 'glass comb', lee: [1, 0.4], run: 26, pts: [[78, 32, 6], [85, 38, 12.6], [91, 47, 15.8], [94, 58, 15.4], [95, 70, 12.6], [92, 82, 9]] },
  { id: 'south-west wall', lee: [-1, 0.3], run: 17, pts: [[-41, 31, 6.4], [-42.5, 43, 13], [-40, 56, 16.6], [-33, 68, 18], [-22, 76, 17.4], [-10, 80, 14.6], [-3, 81, 12]] },
  { id: 'far south-east', lee: [0, 1], run: 30, pts: [[62, 94, 9], [78, 90, 15], [96, 88, 18], [114, 82, 17], [132, 74, 13]] },
  { id: 'behind the glass', lee: [1, 0], run: 24, pts: [[124, -40, 9], [131, -24, 15], [134, -6, 18], [133, 14, 17], [130, 32, 14], [126, 48, 9]] },
];
export const BOWLS = [{ x: -13, z: -57, r: 24, y: 4.4 }, { x: -17, z: 54, r: 21, y: 8.4 }]; // scooped out by the wind: in one side, out of the other
/** Ways cut through the sand with banked sides: [x, z, y]; hw half the floor, sh how far the banks go, dish how much the floor cups. */
export const RUNS = [
  { id: 'practice', hw: 2.8, sh: 5, dish: 0.05, pts: [[-59, -55.4, 14.2], [-61.4, -48, 12.1], [-59.4, -40, 9], [-57.6, -32.6, 6.2], [-60, -25, 4.5]] },
  { id: 'race', hw: 3.2, sh: 6, dish: 0.045, pts: [[2, 44, 27], [2.6, 55, 23], [-2.4, 66, 19.4], [-12, 72.4, 16.6], [-23, 71.4, 14.2], [-32, 64, 12.2], [-35.6, 53, 10.8], [-33.8, 42, 9.4], [-35.4, 32, 8], [-37, 21, 6.6], [-36, 10, 5.6]] },
  { id: 'road', hw: 3.4, sh: 7, dish: 0.03, pts: [[-44, -4, 4.4], [-36, -4.6, 5.2], [-27, -8.6, 6.6], [-14, -6, 8], [-1, -8.4, 5.8], [11, -13, 7.6], [23, -15.4, 6], [34, -22, 5.6]] },
  { id: 'to the stair', hw: 2.8, sh: 6, dish: 0.03, pts: [[23, -15.4, 6], [35, -7, 8], [46, 1.4, 6], [57, 7.6, 7], [67, 11.4, 6]] },
];
/** Rideable line of a run in metres along it: [x, z, heading]. Hoops and race gates stand on these. */
const spots = (id, n, from, to) => { const c = CURVES[id], out = []; let L = 0; for (let i = 1; i < c.length; i++) L += Math.hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1]); for (let k = 0; k < n; k++) { let s = L * lerp(from, to, n > 1 ? k / (n - 1) : 0); for (let i = 1; i < c.length; i++) { const dx = c[i][0] - c[i - 1][0], dz = c[i][1] - c[i - 1][1], l = Math.hypot(dx, dz); if (s <= l || i === c.length - 1) { const t = clamp(s / l); out.push([c[i - 1][0] + dx * t, c[i - 1][1] + dz * t, Math.atan2(dx, dz)]); break; } s -= l; } } return out; };

const HEADS = [ // the rock the breakwater was built between: nobody walks round its ends
  { top: 16.2, step: 4.4, at: [-46, -58], pts: [[-52, -27.6], [-44.4, -26.6], [-39, -31], [-35.4, -40], [-39.6, -50], [-38, -60], [-32.6, -69], [-34, -80], [-39.6, -89], [-37, -100], [-42, -113], [-55, -113], [-59, -101], [-54.6, -91], [-60.4, -80], [-57, -69], [-52.6, -61], [-55.6, -50], [-51.6, -41], [-54.6, -34]] },
  { top: 13.4, step: 3.8, at: [-47, 60], pts: [[-51, 21.6], [-43.4, 20.8], [-39.4, 27], [-41.6, 37], [-45, 46], [-43, 55], [-38, 66], [-41, 77], [-45.6, 86], [-41, 97], [-46, 113], [-59, 113], [-62, 100], [-56, 88], [-53, 78], [-58, 67], [-56, 57], [-50.6, 48], [-54, 38], [-51.6, 30]] },
];
const MASSIF = [[24, -36], [28, -24], [34, -15.5], [45, -11], [57, -14], [67, -22], [78, -32], [90, -40], [101, -50], [107, -66], [108, -86], [104, -106], [84, -117], [58, -114], [43, -98], [33, -80], [26, -62], [22, -46]];
const ALCOVE = { x: 76.1, z: -68.9, r: 22, y: 6.4 };                                    // the kiln's hall and yard: one level, because the light is traced flat there
/** The dry harbour west of the quay, and the low bar of sand that will hold a hand's breadth of sea in it one morning. */
export const BASIN = [...QUAY, [-84, 35], [-92, 31], [-94.6, 22], [-96.4, 15], [-99.6, 8], [-103.4, 0], [-105.6, -10], [-107, -21]];
const BAR = [[-108.6, -25], [-107.8, -10], [-105.4, 0.6], [-101.4, 9], [-98.4, 16], [-96.8, 23], [-94.4, 33], [-86, 37.6]];
/** Patches of tall dune grass where omens hide: x, z, r. */
export const TALL = [[-90, -44, 5.5], [-73, -44, 5], [-101, -36, 5], [-66, 42, 6], [-88, 46, 5], [-112, 52, 4], [-26, -18, 4.5], [6, -20, 4.5], [-34, -42, 5], [24, 14, 5], [-6, 26, 5], [48, 32, 5], [12, 64, 5], [36, 62, 5], [74, 26, 5], [108, 38, 5], [70, 84, 6], [92, -30, 5], [30, 76, 4]];
/** Where lightning ran: [x, z, half width]. Side veins grow out of these by themselves. */
export const GLASS = [
  { kids: 9, pts: [[-41, -4.4, 0.5], [-36, -4.6, 1.2], [-27, -8.6, 1.5], [-14, -6, 1.8], [-1, -8.4, 1.9], [11, -13, 2], [23, -15.4, 2.3], [34, -22, 2.4], [42, -32, 2.1], [50, -40, 2.3], [58, -50, 2], [66, -60, 1.5], [70, -64.4, 0.6]] },
  { kids: 9, pts: [[3, 47, 0.7], [2.6, 55, 1.4], [-2.4, 66, 1.7], [-12, 72.4, 1.8], [-23, 71.4, 1.8], [-32, 64, 1.8], [-35.6, 53, 1.7], [-33.8, 42, 1.6], [-35.4, 32, 1.5], [-37, 21, 1.4], [-36, 10, 1.3], [-36, -4.6, 1]] },
  { kids: 5, pts: [[23, -15.4, 1.8], [35, -7, 1.6], [46, 1.4, 1.7], [57, 7.6, 1.6], [66, 11, 0.8]] },
  { kids: 6, pts: [[53, 6, 1], [57, 18, 1.4], [60, 30, 1.9], [61, 42, 3], [58, 56, 3], [50, 66, 1.9], [40, 70.5, 1.6], [30, 74, 1.6], [22, 78, 2.6]] },
  { kids: 5, pts: [[100, 33, 0.8], [96, 40, 1.4], [86, 46, 1.6], [74, 49, 2.2], [64, 50, 3]] },
  { kids: 7, pts: [[-14, -6, 1], [-12, -20, 1], [-15, -34, 1.2], [-12, -46, 1.6], [-13, -57, 2.4], [-20, -66, 1.4], [-26, -75, 0.6]] },
  { kids: 4, pts: [[2, 41, 0.6], [-4, 30, 1.1], [-10, 18, 1.3], [-14, 6, 1.2], [-14, -5, 1]] },
  { kids: 4, pts: [[100, -16, 0.6], [92, -24, 1.2], [84, -26, 1.1], [74, -16, 1.2], [64, -4, 1.3], [57, 7, 1]] },
  { kids: 4, pts: [[-112, -34, 0.3], [-102, -38, 0.7], [-90, -42, 0.8], [-80, -48, 0.6], [-73, -54, 0.3]] },
  { kids: 3, pts: [[-74, 38, 0.3], [-82, 46, 0.7], [-94, 52, 0.8], [-104, 60, 0.6], [-110, 70, 0.3]] },
];
export const LANES = [ // stone paving in the town and the trodden way up from the landing: paint only
  { pts: [[-66, -5.4], [-58, -4.4], [-49, -4]], hw: 2.4, paint: 'cobble' }, { pts: [[-82, 1], [-85.4, 6], [-88, 8.6]], hw: 2, paint: 'cobble' }, { pts: [[-68, -12], [-64.6, -16.8], [-57.6, -18.6]], hw: 1.5, paint: 'cobble' },
  { pts: [[-72, 4], [-73, 14], [-75.4, 22], [-73.6, 26]], hw: 1.4, paint: 'cobble' }, { pts: [[-81, -13], [-84, -14.4]], hw: 1.5, paint: 'cobble' },
  { pts: [[-104, 22], [-99, 17.6], [-94, 11.4], [-89.4, 8.7]], hw: 1.3, paint: 'dirt' }, { pts: [[-80, 26], [-70, 34], [-60, 31]], hw: 0.9, paint: 'dirt' }, { pts: [[-86, -24], [-87, -29], [-74, -40], [-64, -40]], hw: 0.9, paint: 'dirt' },
];

/** Where nothing wild may stand: x, z, radius. */
export const ALL_KEEP = [...[...CHESTS, ...STONES, ...SHARDS].map(([x, z]) => [x, z, 2.8]), ...Object.values(PLACES).map((p) => [p.x, p.z, 4]), ...Object.values(NPCS).map((p) => [p.x, p.z, 2.6]), ...UPDRAFTS.map((u) => [u.x, u.z, u.r + 1.4]), ...CHIMNEYS.map(([a, b, r]) => [...kilnAt(a, b), r + 2]), [KILN.x, KILN.z, 13], [72, -65, 11], [80, 8, 11], [ARENA.x, ARENA.z, 13], [LAMP.x, LAMP.z, 7], [-47, -31, 4], [-47, 25, 4], [-24, -6, 6], [22, 72, 6], [28, -14, 6]];
/** Where the sea begins at this z. */
export const coast = (z) => -113.5 + 2.2 * Math.sin(z * 0.052 + 0.8) + 1.1 * Math.sin(z * 0.137 + 2) - 11.5 * Math.exp(-(((z - 41) / 8) ** 2)) + smooth(110, 420, Math.abs(z)) * 60 * Math.sin(z * 0.008 + 1);

/** A smooth line through [x, z, ...values], in pieces short enough that "which side am I on" never flickers at a bend. */
function curve(pts, step = 2.4) {
  const out = [], n = pts.length, k = pts[0].length;
  for (let i = 0; i < n - 1; i++) {
    const P = [pts[Math.max(0, i - 1)], pts[i], pts[i + 1], pts[Math.min(n - 1, i + 2)]], m = Math.max(1, Math.round(Math.hypot(P[2][0] - P[1][0], P[2][1] - P[1][1]) / step));
    for (let q = 0; q < m; q++) { const t = q / m, a = t * t, b = a * t; out.push(Array.from({ length: k }, (_, c) => 0.5 * (2 * P[1][c] + (P[2][c] - P[0][c]) * t + (2 * P[0][c] - 5 * P[1][c] + 4 * P[2][c] - P[3][c]) * a + (3 * P[1][c] - P[0][c] - 3 * P[2][c] + P[3][c]) * b))); }
  }
  out.push(pts[n - 1].slice()); return out;
}
/** Nearest point of a line: N.d metres away, N.v the third value there, N.w the fourth, N.s which side (1 or -1). */
const N = { d: 0, v: 0, w: 0, s: 1 };
function nearest(c, x, z) {
  let best = Infinity; for (let i = 1; i < c.length; i++) {
    const a = c[i - 1], b = c[i], ex = b[0] - a[0], ez = b[1] - a[1], wx = x - a[0], wz = z - a[1], t = clamp((wx * ex + wz * ez) / (ex * ex + ez * ez)), dx = wx - ex * t, dz = wz - ez * t, d = dx * dx + dz * dz;
    if (d < best) { best = d; N.v = a[2] + (b[2] - a[2]) * t; N.w = a.length > 3 ? a[3] + (b[3] - a[3]) * t : 0; N.s = ex * wz - ez * wx > 0 ? 1 : -1; }
  }
  N.d = Math.sqrt(best); return N;
}
const boxed = (c, m) => ({ c, x0: Math.min(...c.map((p) => p[0])) - m, x1: Math.max(...c.map((p) => p[0])) + m, z0: Math.min(...c.map((p) => p[1])) - m, z1: Math.max(...c.map((p) => p[1])) + m });
const CURVES = Object.fromEntries(RUNS.map((r) => [r.id, curve(r.pts)]));
const ridges = RIDGES.map((r) => { const c = curve(r.pts), i = c.length >> 1, a = c[i - 1], b = c[i], left = [-(b[1] - a[1]), b[0] - a[0]], side = left[0] * r.lee[0] + left[1] * r.lee[1] > 0 ? 1 : -1, most = Math.max(...r.pts.map((p) => p[2])); return { ...boxed(c, Math.max(r.run, most * 1.7) + 2), side, run: r.run }; });
const runs = RUNS.map((r) => ({ ...r, ...boxed(CURVES[r.id], r.hw + r.sh) })), cutLine = curve([[24, -12.6, 6, 6.4], [34, -22, 5.7, 4.7], [42, -32, 5.4, 3.4], [50, -40, 5.3, 3.9], [58, -50, 5.9, 3.5], [66, -60, 6.4, 4.6]]), pads = PLOTS.filter((p) => p.r < 17 && p.y !== null);
/** Tully's five hoops and the nine gates of his race: [x, z, ry]. ry is the way you ride through. */
export const HOOPS = spots('practice', PRACTICE.hoops, 0.16, 0.86), GATES = spots('race', RACE.gates, 0.03, 0.985); ALL_KEEP.push(...HOOPS.map(([x, z]) => [x, z, 3.4]), ...GATES.map(([x, z]) => [x, z, 4]));
export const RACELINE = CURVES.race;

/** Metres from (x, z) to the edge of the nearest way cut through the sand; less than 0 on it. */
export const offWays = (x, z) => { let d = 99; for (const r of runs) { if (x < r.x0 - 6 || x > r.x1 + 6 || z < r.z0 - 6 || z > r.z1 + 6) continue; d = Math.min(d, nearest(r.c, x, z).d - r.hw); } if (x > 18 && x < 74 && z < -4 && z > -68) d = Math.min(d, nearest(cutLine, x, z).d - N.w); return d; };
const cliff = (d, w) => { const t = clamp(0.5 - d / w); return t * t * (3 - 2 * t); }; // 1 inside, 0 outside
const smax = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.max(a, b) + h * h * k * 0.25; };
/** One long wave of sand: up slowly, a brink, down fast. f 0..1 across it. */
const wave = (f) => (f < 0.74 ? lerp(f / 0.74, smooth(0, 0.74, f), 0.6) : 1 - smooth(0.74, 1, f));
/** Wind-laid dunes out of noise: small change between the ones drawn by hand, and everything out to the horizon. big: how much of the great waves shows. */
function drift(x, z, big) {
  const u = x * 0.94 - z * 0.34 + (vnoise(x * 0.0105, z * 0.0105 + 9) - 0.5) * 92 + (vnoise(x * 0.031 + 4, z * 0.031) - 0.5) * 20, s = u / 34 + vnoise(x * 0.02 + 30, z * 0.02) * 0.6; let y = 0;
  if (big > 0.01) y = wave(u / 96 - Math.floor(u / 96)) * big * (3 + 15 * smooth(0.3, 0.75, vnoise(x * 0.0072 + 11, z * 0.0072)));
  return y + wave(s - Math.floor(s)) * (0.5 + 2.1 * vnoise(x * 0.017 + 2, z * 0.017 + 17));
}

/** Height of the bare land. Fills `is` with what it is made of: rock 0..1, bed (old sea floor) 0..1, town 0..1. */
export const is = { rock: 0, bed: 0, town: 0, soft: 1 };
export function ground(x, z) {
  is.rock = is.town = 0; is.soft = 1;
  const inside = x > -136 && x < 136 && z > -118 && z < 118, d = x - coast(z), out = Math.max(BOUNDS.minZ - z, z - BOUNDS.maxZ, x - BOUNDS.maxX, 0), wob = vnoise(x * 0.19, z * 0.19) - 0.5, wob2 = vnoise(x * 0.06 + 8, z * 0.06) - 0.5;
  // ---- west: the beach and the old sea bed, which climbs a little toward the town
  let bed = d > 0 ? 1.7 * (1 - Math.exp(-d / 11)) + smooth(-100, -56, x) * 1.5 + (vnoise(x * 0.085, z * 0.085 + 3) - 0.5) * 0.8 * smooth(6, 22, d) : Math.max(-9, d * 0.13 - smooth(8, 30, -d) * 4);
  // ---- east: the Slipsands
  const line = -46 + wob2 * 6, mix = Math.abs(z) > 100 ? smooth(-34, 40, x - line) : smooth(-2, 5, x - line); is.bed = 1 - mix; let y = bed;
  if (mix < 1 && out > 0) y = bed += drift(x, z, 0.28) * smooth(2, 46, out) * smooth(6, 40, d) * 0.8;
  if (mix > 0) {
    let s = 5.2 + (vnoise(x * 0.028 + 5, z * 0.028) - 0.5) * 2 + drift(x, z, 0.16 + 0.84 * smooth(-4, 60, out)) * lerp(0.62, 1, smooth(0, 40, out)) + smooth(2, 26, out) * 3.4;
    y = lerp(bed, s, mix);
  }
  if (!inside) return y;
  if (z > -40 && z < 40 && x < -60) { // the town stands on the old quays; west of them the harbour lies dry
    const db = polyDist(BASIN, x, z), quay = nearest(QUAY, x, z).d; if (x < -78) { const b = nearest(BAR, x, z).d; y = Math.max(y, 2.12 - Math.max(0, b - 1.2) * 0.3 + wob * 0.16); }
    const town = (1 - smooth(29, 39, Math.hypot(x + 74, z - 1))) * smooth(-0.6, 1.2, db); y = lerp(y, 4, town); is.town = town;
    y = lerp(y, HARBOUR + wob * 0.22 + (vnoise(x * 0.4, z * 0.4) - 0.5) * 0.08, cliff(db + 0.5, lerp(1.8, 6, smooth(2, 6, quay)))); if (db < 0) is.town = 0;
  } else if (x > -68 && x < -40 && z > -34 && z < 30) { const t = (1 - smooth(29, 39, Math.hypot(x + 74, z - 1))) * (1 - smooth(-46, -43, x)); y = lerp(y, 4, t); is.town = t; }
  // ---- the great dunes, drawn by their crests
  const floor = y; for (const r of ridges) {
    if (x < r.x0 || x > r.x1 || z < r.z0 || z > r.z1) continue; nearest(r.c, x, z); const H = N.v - floor; if (H <= 0) continue; let h;
    if (N.s === r.side) h = H - N.d * 0.62; else { const t = N.d / r.run; h = t >= 1 ? 0 : H * lerp(1 - t, 1 - smooth(0, 1, t), 0.55); }
    if (h > 0) y = smax(y, floor + h, 1.7);
  }
  for (const b of BOWLS) { const q = Math.hypot(x - b.x, z - b.z) / b.r; if (q < 1.1) y = lerp(b.y + 6.5 * q * q * q, y, smooth(0.5, 1.08, q)); }
  for (const r of runs) { if (x < r.x0 || x > r.x1 || z < r.z0 || z > r.z1) continue; nearest(r.c, x, z); const e = N.d; if (e < r.hw + r.sh) { y = lerp(N.v + e * e * r.dish, y, smooth(r.hw, r.hw + r.sh, e)); is.soft = Math.min(is.soft, smooth(r.hw, r.hw + r.sh, e)); } }
  { const e = Math.hypot((x - LAKE.x) / LAKE.rx, (z - LAKE.z) / LAKE.rz); if (e < 1.6) { y = lerp(LAKE.y, y, smooth(1.02, 1.6, e)); is.soft = Math.min(is.soft, smooth(1, 1.3, e)); } }
  { const q = Math.hypot(x - POOL.x, z - POOL.z) / POOL.r; if (q < 2.2) { y = lerp(3.9 + 1.5 * Math.min(1.3, q * q), y, smooth(1.05, 2.2, q)); y = Math.max(y, 4.96 - Math.max(0, Math.hypot(x - 24, z - 80) - 1.7) * 0.8); } }
  for (const p of pads) { const q = Math.hypot(x - p.x, z - p.z); if (q < p.r + p.sh) { const k = 1 - smooth(p.r, p.r + p.sh, q); if (p.y > 3 && x < -84 && polyDist(BASIN, x, z) < -0.4) continue; /* a house's level never spills over the quay */ y = lerp(y, p.y, k); is.soft = Math.min(is.soft, 1 - k); } }
  // ---- rock: the two heads, the massif with Echo Cut through it, the mesa
  for (const h of HEADS) if (Math.abs(x - h.at[0]) < 20 && Math.abs(z - h.at[1]) < 60) { const k = cliff(polyDist(h.pts, x + wob2 * 4, z + wob * 3) + wob * 1.8, 2.4) * (1 - smooth(103, 113, Math.abs(z))); if (k > 0) { y = lerp(y, Math.max(y, h.top + h.step * smooth(0.5, 0.56, vnoise(x * 0.075 + 3, z * 0.075)) + wob * 1.3), k); is.rock = Math.max(is.rock, k); is.bed *= 1 - k; } }
  if (x > 14 && x < 116 && z < -4) {
    const dm = polyDist(MASSIF, x + wob2 * 11 + wob * 3, z + (vnoise(x * 0.05 + 70, z * 0.05) - 0.5) * 10 + wob * 3) - 0.4, bench = cliff(dm - 2.6 - 5 * vnoise(x * 0.05 + 3, z * 0.05 + 40), 2.6) * smooth(0.42, 0.52, vnoise(x * 0.045 + 21, z * 0.045)); if (bench > 0) { y = lerp(y, Math.max(y, 11.4 + wob2 * 3), bench); is.rock = Math.max(is.rock, bench); }
    const k = cliff(dm, 2.6); if (k > 0) { y = lerp(y, Math.max(y, 20.4 + 3.4 * smooth(0.48, 0.54, vnoise(x * 0.055 + 50, z * 0.055 + 9)) + wob * 1.4), k); is.rock = Math.max(is.rock, k); }
    if (k > 0 || bench > 0) { nearest(cutLine, x, z); const c = cliff(N.d - N.w - 1.1 - wob * 0.9, 2.2); if (c > 0 && y > N.v) { y = lerp(y, N.v, c); is.rock *= 1 - c; } }
    const a = cliff(Math.hypot(x - ALCOVE.x, z - ALCOVE.z) - ALCOVE.r - 0.7 - wob2 * 1.6, 2.6); if (a > 0) { y = lerp(y, ALCOVE.y, a); is.rock *= 1 - a; is.soft = Math.min(is.soft, 1 - a); }
  }
  if (x > 68 && z > -22 && z < 40) {
    const q = Math.hypot(x - MESA.x, z - MESA.z), west = x < 90 ? smooth(-7, -3, z) * (1 - smooth(19, 23, z)) : 0, dm = q - MESA.r - 1.4 - Math.max(0, wob2 * 3); y = Math.max(y, 6 + 5.4 * Math.exp(-Math.max(0, dm) / 5) * (1 - west));
    let k = cliff(dm, 2.6), top = lerp(y, MESA.y, k); if (west > 0) { const t = clamp((x - 79.2) / 6.8); top = lerp(top, x < 78 ? lerp(6, y, smooth(70, 60, x)) : lerp(6, MESA.y, t), west); k = Math.max(k * (1 - west), west * smooth(0.02, 0.1, t)); }
    y = top; is.rock = Math.max(is.rock, k); is.soft = Math.min(is.soft, 1 - k);
  }
  return y;
}

/** Side veins: lightning forks as it goes. Lists every strand as [[x, z, half width], ...], the drawn ones first. */
function strands() {
  const r = rng(77), all = GLASS.map((g) => curve(g.pts, 1.8)), grow = (x, z, a, w, len, deep) => {
    const p = [[x, z, w]]; let q = a; const n = Math.max(3, Math.round(len / 2)); for (let i = 1; i <= n; i++) { q += (r() - 0.5) * 0.95; x += Math.sin(q) * 2; z += Math.cos(q) * 2; p.push([x, z, w * (1 - i / n) + 0.05]); if (deep && r() < 0.2) grow(x, z, q + (r() < 0.5 ? -1 : 1) * (0.5 + r() * 0.5), w * (1 - i / n) * 0.7, len * (1 - i / n) * 0.7, deep - 1); } all.push(p);
  };
  GLASS.forEach((g, k) => { const c = all[k]; for (let i = 0; i < g.kids; i++) { const j = 2 + Math.floor(((i + r()) / g.kids) * (c.length - 4)), a = Math.atan2(c[j + 1][0] - c[j][0], c[j + 1][1] - c[j][1]) + (i % 2 ? -1 : 1) * (0.45 + r() * 0.6) + (r() < 0.3 ? Math.PI : 0); grow(c[j][0], c[j][1], a, Math.min(1.1, c[j][2] * (0.4 + r() * 0.3)), 8 + r() * 16, 2); } });
  return all;
}
/** How far from the edge of the glass every quarter metre lies, packed in bytes: 128 at the edge, 42 to the metre, less inside. */
export const GLASS_CELL = 0.25;
function glassMap(clear) {
  const S = GLASS_CELL, w = Math.round((GRID.nx * GRID.cell) / S), h = Math.round((GRID.nz * GRID.cell) / S), a = new Uint8Array(w * h).fill(255);
  for (const c of strands()) for (let i = 1; i < c.length; i++) {
    const [ax, az, aw] = c[i - 1], [bx, bz, bw] = c[i], ex = bx - ax, ez = bz - az, l = ex * ex + ez * ez || 1e-6, m = Math.max(aw, bw) + 3, i0 = Math.max(0, ((Math.min(ax, bx) - m - GRID.x0) / S) | 0), i1 = Math.min(w - 1, ((Math.max(ax, bx) + m - GRID.x0) / S) | 0), j0 = Math.max(0, ((Math.min(az, bz) - m - GRID.z0) / S) | 0), j1 = Math.min(h - 1, ((Math.max(az, bz) + m - GRID.z0) / S) | 0);
    for (let j = j0; j <= j1; j++) { const pz = GRID.z0 + (j + 0.5) * S - az; for (let q = i0, k = j * w + i0; q <= i1; q++, k++) { const px = GRID.x0 + (q + 0.5) * S - ax, t = clamp((px * ex + pz * ez) / l), v = 128 + 42 * (Math.hypot(px - ex * t, pz - ez * t) - aw - (bw - aw) * t); if (v < a[k]) a[k] = v < 0 ? 0 : v; } }
  }
  const { x, z, rx, rz } = LAKE; for (let j = ((z - rz - 4 - GRID.z0) / S) | 0; j < (z + rz + 4 - GRID.z0) / S; j++) for (let q = ((x - rx - 4 - GRID.x0) / S) | 0; q < (x + rx + 4 - GRID.x0) / S; q++) { const X = GRID.x0 + (q + 0.5) * S, Z = GRID.z0 + (j + 0.5) * S, e = Math.hypot((X - x) / rx, (Z - z) / rz) + (vnoise(X * 0.16, Z * 0.16) - 0.5) * 0.24, v = 128 + 42 * (e - 1) * rz; if (v < a[j * w + q]) a[j * w + q] = Math.max(0, v); }
  return { px: a, w, h, S };
}

/** Builds the height grid, what the ground is made of, the glass, and the distances to water used by physics, terrain, sea and plants. */
export function buildField() {
  const { x0, z0, cell, nx, nz } = GRID, W = nx + 1, H = nz + 1, n = W * H, f = (T = Float32Array) => new T(n);
  let h = f(); const rock = f(Uint8Array), bed = f(Uint8Array), town = f(Uint8Array), cobble = f(Uint8Array), dirt = f(Uint8Array), sand = f(Uint8Array), grass = f(Uint8Array), slip = f(Uint8Array), soft = f(), lawn = f(), tall = f(), flower = f();
  for (let j = 0, i = 0; j < H; j++) for (let a = 0; a < W; a++, i++) { h[i] = ground(x0 + a * cell, z0 + j * cell); rock[i] = is.rock * 255; bed[i] = is.bed * 255; town[i] = is.town * 255; soft[i] = is.soft * (1 - is.rock); }
  { // sand steeper than it can stand slides down until it can: that is what gives the lee of a dune its one clean slope
    const most = 0.64 * cell; for (let k = 0; k < 60; k++) { let moved = 0; for (let j = 1; j < nz - 1; j++) for (let a = 1, i = j * W + 1; a < nx - 1; a++, i++) { if (soft[i] < 0.02) continue; for (const o of [1, W]) { const q = i + o, d = h[i] - h[q]; if (d > most || d < -most) { const v = (d > 0 ? d - most : d + most) * 0.24 * Math.min(soft[i], soft[q]); h[i] -= v; h[q] += v; if (v > 0.01 || v < -0.01) moved++; } } } if (moved < 20) break; }
  }
  { // sand never keeps an edge sharper than this, and a brink drawn across the grid would show its stairs
    const s = h.slice(); for (let j = 1; j < nz; j++) for (let a = 1, i = j * W + 1; a < nx; a++, i++) { if (soft[i] < 0.02) continue; const m = Math.max(rock[i - 1], rock[i + 1], rock[i - W], rock[i + W]); if (m > 20) continue; h[i] = lerp(s[i], (4 * s[i] + 2 * (s[i - 1] + s[i + 1] + s[i - W] + s[i + W]) + s[i - W - 1] + s[i - W + 1] + s[i + W - 1] + s[i + W + 1]) / 16, soft[i] * 0.85); }
  }
  { // rock reaches down to where the cliff really ends, not only as far as its heights were drawn
    const s = rock.slice(); for (let j = 1; j < nz; j++) for (let a = 1, i = j * W + 1; a < nx; a++, i++) { if (s[i] > 130) continue; const m = Math.max(s[i - 1], s[i + 1], s[i - W], s[i + W]), e = Math.max(Math.abs(h[i - 1] - h[i]), Math.abs(h[i + 1] - h[i]), Math.abs(h[i - W] - h[i]), Math.abs(h[i + W] - h[i])); if (m > 60 && e > 1.3) rock[i] = Math.max(s[i], 130); }
  }
  // the rim of the grid lies on the coarse land outside it, so that the two meet exactly
  { const { x0: X, z0: Z, cell: C } = FAR, far = (x, z) => { const u = (x - X) / C, v = (z - Z) / C, i = Math.floor(u), j = Math.floor(v), p = u - i, q = v - j, g = (a, b) => ground(X + (i + a) * C, Z + (j + b) * C); return q < 1e-6 ? lerp(g(0, 0), g(1, 0), p) : lerp(g(0, 0), g(0, 1), q); }; for (let a = 0; a < W; a++) for (const j of [0, nz]) h[j * W + a] = far(x0 + a * cell, z0 + j * cell); for (let j = 0; j < H; j++) for (const a of [0, nx]) h[j * W + a] = far(x0 + a * cell, z0 + j * cell); }
  const glass = glassMap(), glassAt = (x, z) => { const u = clamp(Math.floor((x - x0) / glass.S), 0, glass.w - 1), v = clamp(Math.floor((z - z0) / glass.S), 0, glass.h - 1); return (glass.px[v * glass.w + u] - 128) / 42; };
  { // no glass on cliffs, in the town or under the kiln
    const { px, w, S } = glass; for (let v = 0, k = 0; v < glass.h; v++) for (let u = 0; u < w; u++, k++) { if (px[k] === 255) continue; const i = Math.round((v + 0.5) * S / cell) * W + Math.round((u + 0.5) * S / cell), b = Math.max(rock[i] > 60 ? rock[i] : 0, town[i]); if (b > 40) px[k] = Math.min(255, px[k] + (b - 40) * 1.2); }
  }
  for (let j = 0, i = 0; j < H; j++) for (let a = 0; a < W; a++, i++) {
    const x = x0 + a * cell, z = z0 + j * cell; if (x < -134 || x > 134 || z < -98 || z > 98) { sand[i] = 255; slip[i] = 150; continue; }
    const edge = (vnoise(x * 0.6, z * 0.6) - 0.5) * 1.2; let cw = 1 - smooth(SQUARE.r - 0.6, SQUARE.r + 1.4, Math.hypot(x - SQUARE.x, z - SQUARE.z) + edge), dw = 0;
    if (x < -40) for (const t of LANES) { const e = nearest(t.pts, x, z).d + edge, v = 1 - smooth(t.hw - 0.6, t.hw + 0.8, e); if (t.paint === 'cobble') cw = Math.max(cw, v); else dw = Math.max(dw, v); }
    const l = h[a ? i - 1 : i], r = h[a < nx ? i + 1 : i], u = h[j ? i - W : i], q = h[j < nz ? i + W : i], sl = Math.hypot(r - l, q - u) / (2 * cell), g = glassAt(x, z), dry = smooth(0.5, 1.1, h[i]), B = bed[i] / 255, T = town[i] / 255, R = rock[i] / 255;
    cobble[i] = clamp(cw) * 255; dirt[i] = clamp(dw) * 255; sand[i] = 255 * (1 - R);
    slip[i] = 255 * dry * (1 - T) * (1 - R) * (1 - smooth(1.0, 1.3, sl)) * lerp(0.7, 0.36, B * (1 - smooth(4.6, 6.4, h[i])));
    // dune grass keeps to the feet and lee sides of things; salt roses to the old sea bed and the pool
    const flat = 1 - smooth(0.5, 0.8, sl), open = flat * (1 - clamp(dw * 1.4)) * (1 - clamp(cw * 1.6)) * (1 - smooth(60, 160, rock[i])) * smooth(0.4, 1.4, g) * dry; let ta = 0; for (const [tx, tz, rr] of TALL) if (Math.abs(tx - x) < 9 && Math.abs(tz - z) < 9) ta = Math.max(ta, 1 - smooth(rr - 1.8, rr + 0.5, Math.hypot(x - tx, z - tz) + (vnoise(x * 0.5, z * 0.5) - 0.5) * 2.6));
    const low = 1 - smooth(7, 13, h[i]), nA = vnoise(x * 0.055 + 13, z * 0.055 + 2), nB = vnoise(x * 0.16 + 5, z * 0.16), pool = 1 - smooth(6, 14, Math.hypot(x - POOL.x, z - POOL.z));
    tall[i] = ta * open; lawn[i] = clamp((smooth(0.5, 0.78, nA * 0.6 + nB * 0.4) * (0.35 + 0.65 * low) * lerp(0.7, 0.9, B) + pool * 0.7) * (1 - T * 0.75)) * open; flower[i] = open * (1 - ta) * clamp(smooth(0.58, 0.8, vnoise(x * 0.09 + 31, z * 0.09)) * lerp(0.25, 0.9, B) * (1 - T * 0.6) + pool * 0.5); grass[i] = clamp(Math.max(lawn[i], tall[i]) * 1.5) * 255;
  }
  const shore = edt(h, W, H, (v) => v > 0), inland = edt(h, W, H, (v) => v <= 0), wade = edt(h, W, H, (v) => v > -0.8);
  for (let i = 0; i < n; i++) { shore[i] = shore[i] > 0 ? shore[i] * cell - 0.5 * cell + clamp(-h[i] * 2) * 0.4 : -inland[i] * cell + 0.5 * cell; wade[i] = Math.max(0, wade[i] - 0.5) * cell; }
  return { ...GRID, W, H, h, rock, bed, town, sand, grass, dirt, cobble, lawn, tall, flower, shore, wade, slip, glass, glassAt };
}
