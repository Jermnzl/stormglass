// Tapersea as data: what stands where, how high, and the shape of the land. No rendering here. x east, z south, y up, metres. ry is the way to face (0 = south, 1.57 = east, 3.14 = north). See CONTRACT3.md section H.
// South to north: the Sound, Eelgate Stairs, the city on its five blocks between four canals, the north wall, then the Low Reeds. East: the lagoon and the Long Candle.
// Who does what: js/tapersea/solids.js makes everything in this file solid (blocks, bridges, plots, links, office, drain, chapel, candle stair, boardwalks, barges). Builders only DRAW on it, and add solids only for things that are not in here.
import { clamp, lerp, smooth, vnoise, polyDist } from '../world/util.js';
import { edt } from '../world/layout.js';

export const BOUNDS = { minX: -122, maxX: 124, minZ: -96, maxZ: 96 };
export const GRID = { x0: -156, z0: -120, cell: 1.5, nx: 208, nz: 160 };                 // the land you walk on
export const FAR = { x0: -540, z0: -540, cell: 12, n: 90 };                              // the same land in big steps, out to the horizon
export const STREET = 2;                                                                // every street, quay and doorstep in the city lies at this height; canals, Sound and lagoon at 0
/** The water of the fen (everything north of DYKE.z): low and high. Dry at both: ground over 2. Dry only at low: the mud, about 0.35. */
export const WATER = { low: -0.6, high: 1.7, deep: 0.8 };
export const DYKE = { z: -9, hw: 2, y: 4.6 };                                            // holds the fen off the sea, east and west of the city's north wall. Steep, nobody gets up it
/** Height of the water at a place, k 0 low .. 1 high. */
export const waterAt = (x, z, k = 0) => (z < DYKE.z ? lerp(WATER.low, WATER.high, k) : 0);

/* ------------------------------------------------------------------ the city: five blocks, and water between them */
/** Quays: each block's edge, going round it. The canals are what is left between. */
export const BLOCKS = [
  { id: 'tallowside', name: 'Tallowside', pts: [[-62, 71], [-33, 71], [-33, 56], [-31, 44], [-31, 30], [-33, 18], [-33, -10], [-73, -10], [-73, 36], [-62, 37]] },     // the loft, the Office
  { id: 'wickhill', name: 'Wick Hill', pts: [[-27, 55], [9, 55], [9, 32], [10, 20], [9, 6], [8, -10], [-27, -10], [-27, 18], [-25, 30], [-25, 44]] },                  // the square, the inn, the Exchange
  { id: 'eelgate', name: 'Eelgate', pts: [[-27, 71], [47, 71], [47, 61], [-27, 61]] },                                                                              // the south quay
  { id: 'eelrow', name: 'Eelrow', pts: [[15, 55], [47, 55], [47, 9.6], [15.4, 9.6], [16, 20], [15, 32]] },                                                          // the market, the Eastgate
  { id: 'reedside', name: 'Reedside', pts: [[15, 4.4], [47, 4.4], [47, -10], [14, -10]] },                                                                          // under the north wall
];
/** Middle lines of the canals, for the map, boats and reflections. hw: half their width. */
export const CANALS = [
  { id: 'tallow', name: 'Tallow Cut', hw: 3, pts: [[-30, 71], [-30, 56], [-28, 44], [-28, 30], [-30, 18], [-30, -6.5]] },
  { id: 'reed', name: 'Reed Canal', hw: 3, pts: [[11, -6.5], [12.2, 6], [13, 20], [12, 32], [12, 58]] },
  { id: 'eel', name: 'Eel Canal', hw: 3, pts: [[-30, 58], [47, 58]] },
  { id: 'lamp', name: 'Lamp Canal', hw: 2.6, pts: [[12.4, 7], [47, 7]] },
];
/** Paving in another stone, for paint, map and lamps: the streets people really use. */
export const LANES = [
  { id: 'Eelgate Street', hw: 2.6, pts: [[-8, 71], [-9, 61], [-9, 55], [-10, 46]] }, { id: 'Loft Quay', hw: 1.7, pts: [[-35, 69], [-35, 56], [-33.4, 44], [-33.4, 30], [-35, 18], [-35, 4]] }, { id: 'Office Street', hw: 2.6, pts: [[-47, 36], [-47, 14], [-33, 14]] },
  { id: 'Exchange Street', hw: 2.2, pts: [[-27, 13.4], [-7, 13.2], [-7, 15.8], [6, 16], [9.6, 18.4]] }, { id: 'Eastgate Street', hw: 2.4, pts: [[16, 19.6], [44, 20]] }, { id: 'Eelrow', hw: 3.2, pts: [[15, 37], [15.6, 44], [22, 48], [30, 52]] }, { id: 'Gate Lane', hw: 1.8, pts: [[7.4, 15], [7.2, 4], [4.4, -3], [4, -9]] },
  { id: 'South Quay', hw: 1.8, pts: [[-26, 69], [46, 69]] }, { id: 'Candler Lane', hw: 2, pts: [[-48.6, 36], [-48.6, 66]] }, { id: 'Reed Lane', hw: 1.4, pts: [[16, 3.6], [43.4, 3.6]] },
];
/** Humpbacked bridges: from quay (y 2) over the middle (top) to quay. w: how wide. */
export const BRIDGES = [
  { id: 'eelgate', a: [-9, 62.4], b: [-9, 53.6], w: 4.6, top: 3.3 }, { id: 'market', a: [23, 62.4], b: [23, 53.6], w: 3.6, top: 3.3 }, { id: 'loft', a: [-34, 38], b: [-22.4, 38], w: 4, top: 3.3 }, { id: 'office', a: [-34.4, 14], b: [-25.6, 14], w: 4, top: 3.3 }, { id: 'tarry', a: [-34.4, 68.6], b: [-25.6, 68.6], w: 2.8, top: 3.2 },
  { id: 'square', a: [7.4, 36.8], b: [15.8, 36.8], w: 4, top: 3.3 }, { id: 'exchange', a: [8.2, 18.6], b: [17.4, 18.6], w: 3.6, top: 3.3 }, { id: 'lamp', a: [36.8, 11], b: [36.8, 3], w: 3.2, top: 3.2 }, { id: 'lock', a: [7.4, 3.4], b: [16.6, 3.4], w: 2, top: 3.1 },
];
export const SQUARE = { x: -12, z: 36, r: 10, clock: { x: -12, z: 36, r: 1.9, h: 8.5 } };    // Candle Square and the wax-covered clock in the middle of it
export const LANDING = { x: -8, z: 76, w: 10, d: 6.4, y: 0.9, stair: { x: -8, w: 5, z0: 70.6, z1: 73.2 } }; // Eelgate Stairs: a stage at the foot of a wide stone stair
export const ANNE = { x: -16.6, z: 81.4, ry: 0 };                                        // the Patient Anne lies here, her stern just clear of the quay
export const NORTHWALL = { x0: -73, x1: 47, z0: -10, z1: -6.6, y: 7 };                    // you can walk along the top of it
export const GATEHOUSE = { x: 8, z: -7.6, w: 18, d: 6, y: 9.6, foot: [2.2, 5.8], water: [8.2, 14], arch: 5.2, gap: [11.4, 14] };  // foot: from x to x, the passage you walk through (the Reedgate). water: the lock where Reed Canal ends, its doors are always shut. gap: where the parapet on the fen side is open, for the wire from the Drain
export const EASTGATE = { x: 46.4, z: 20, w: 5, d: 8, y: 11.6, foot: [18.2, 21.8], arch: 5 };  // foot: from z to z
export const CAUSEWAY = { pts: [[47, 20], [56, 20.2], [66, 21]], hw: 2.3, y: 2 };        // from the Eastgate to the foot of the Long Candle

/** House plots. x, z the middle; w along x, d along z; the walls go from the street up to `eave`; `roof` metres of gable on top of that, its ridge along `ridge`; roof 0 = a flat roof to walk on.
 *  You can walk on every one of them. floors: storeys to draw. front: where the door is. What sticks out over the walls (bays, eaves, signs) is the builders' business: up to 0.7 m, above 2.6 m from the street. */
export const PLOTS = [
  // Tallowside, south: round Jory's loft
  { id: 'loft', x: -42, z: 47.5, w: 8, d: 9, eave: 10.5, roof: 0, floors: 3, front: 1.57 },             // Jory's
  { id: 'net', x: -42, z: 39.8, w: 8, d: 6, eave: 12.5, roof: 0, floors: 4, front: 1.57 },
  { id: 'tar', x: -42, z: 56.6, w: 8, d: 8, eave: 9.4, roof: 2, ridge: 'x', floors: 3, front: 1.57 },
  { id: 'salt', x: -42, z: 65.2, w: 8, d: 7.6, eave: 8, roof: 0, floors: 2, front: 1.57 },
  { id: 'bobbin', x: -55.4, z: 41.4, w: 8.4, d: 8, eave: 13, roof: 0, floors: 4, front: 1.57 },
  { id: 'candler', x: -55.4, z: 50.4, w: 8.4, d: 8, eave: 10.6, roof: 2.6, ridge: 'z', floors: 3, front: 1.57 },
  { id: 'widow', x: -55.4, z: 59.4, w: 8.4, d: 8, eave: 8.6, roof: 2.4, ridge: 'z', floors: 3, front: 1.57 },
  // Tallowside, north: Office Street
  { id: 'seal', x: -40.4, z: 29.4, w: 7.2, d: 9, eave: 13.4, roof: 0, floors: 4, front: -1.57 },
  { id: 'quill', x: -40.4, z: 20.9, w: 7.2, d: 7, eave: 12, roof: 2.4, ridge: 'z', floors: 4, front: -1.57 },
  { id: 'ledger', x: -40.4, z: 6.2, w: 7.2, d: 8.4, eave: 12.6, roof: 0, floors: 4, front: -1.57 },
  // Wick Hill
  { id: 'inn', x: -13, z: 20.6, w: 14, d: 8.8, eave: 11.6, roof: 3, ridge: 'x', floors: 3, front: 0 },   // the Sleepless Arms
  { id: 'wax', x: -20.2, z: 6, w: 8.2, d: 9, eave: 10.4, roof: 0, floors: 3, front: 0 },
  { id: 'mould', x: -11, z: 6, w: 7.6, d: 9, eave: 13.6, roof: 0, floors: 4, front: 0 },
  { id: 'pocket', x: 3, z: 21.6, w: 8, d: 7.6, eave: 15.4, roof: 0, floors: 5, front: -1.57 },
  { id: 'lantern', x: 3, z: 30, w: 8, d: 7.6, eave: 12, roof: 0, floors: 4, front: -1.57 },
  { id: 'clock', x: 3, z: 43.6, w: 8, d: 8, eave: 10.2, roof: 0, floors: 3, front: -1.57 },
  { id: 'rope', x: 0.4, z: 51, w: 12, d: 5, eave: 8.8, roof: 2, ridge: 'x', floors: 3, front: 0 },
  { id: 'wickman', x: -18, z: 49, w: 9, d: 7.4, eave: 9, roof: 0, floors: 3, front: 1.57 },
  // Eelgate, with their backs in the canal
  { id: 'tide', x: -20.5, z: 64, w: 10, d: 5.4, eave: 9, roof: 0, floors: 3, front: 0 },
  { id: 'purser', x: 1.6, z: 64, w: 10, d: 5.4, eave: 10, roof: 0, floors: 3, front: 0 },
  { id: 'sexton', x: 13, z: 64, w: 9.4, d: 5.4, eave: 7.4, roof: 1.6, ridge: 'x', floors: 2, front: 0 },
  { id: 'eel', x: 32.6, z: 64, w: 11, d: 5.4, eave: 11.2, roof: 0, floors: 4, front: 0 },
  { id: 'cooper', x: 42.6, z: 64, w: 6.4, d: 5.4, eave: 9, roof: 0, floors: 3, front: 0 },
  // Eelrow
  { id: 'smoke', x: 38, z: 49.5, w: 10, d: 8, eave: 11, roof: 0, floors: 3, front: -1.57 },             // the smokehouse
  { id: 'fish', x: 20.6, z: 36, w: 8.8, d: 8, eave: 9.2, roof: 0, floors: 3, front: 0 },
  { id: 'weigh', x: 31.4, z: 37, w: 8, d: 8, eave: 12.6, roof: 0, floors: 4, front: 0 },                // the weigh-house
  { id: 'oil', x: 41.2, z: 38.4, w: 7, d: 9, eave: 10.6, roof: 2.6, ridge: 'z', floors: 3, front: -1.57 },
  { id: 'flax', x: 21, z: 26.4, w: 8.8, d: 7, eave: 10, roof: 2.2, ridge: 'x', floors: 3, front: 3.14 },
  { id: 'glass', x: 31.4, z: 26.4, w: 8, d: 7, eave: 7.8, roof: 1.8, ridge: 'x', floors: 2, front: 3.14 },
  { id: 'tap', x: 40.8, z: 28, w: 7, d: 7.6, eave: 9.4, roof: 0, floors: 3, front: 3.14 },
  { id: 'peg', x: 23, z: 14, w: 9, d: 5.4, eave: 9.6, roof: 0, floors: 3, front: 0 },
  { id: 'thimble', x: 32.6, z: 14, w: 6, d: 5.4, eave: 8.6, roof: 2, ridge: 'x', floors: 3, front: 0 },
  // Reedside
  { id: 'reel', x: 20.6, z: -0.8, w: 9, d: 7, eave: 10.4, roof: 0, floors: 3, front: 0 },
  { id: 'hull', x: 31.4, z: -0.8, w: 9, d: 7, eave: 9.6, roof: 2.2, ridge: 'x', floors: 3, front: 0 },
  { id: 'stove', x: 42, z: -0.8, w: 8, d: 7, eave: 13.4, roof: 0, floors: 4, front: 0 },
];
/** The Wire Exchange: a block with a terrace at 17 m, and a tower on it whose top at 24 m is the highest roof in the city. Every wire of the city comes together up there. */
export const EXCHANGE = { x: -0.5, z: 9, w: 11, d: 11, terrace: 17, tower: { x: 1.2, z: 7.7, w: 7.6, d: 8.4, y: 24 }, landing: { x: -3.1, z: 4.6, w: 1.9, d: 2.2, y: 24 }, door: [-0.5, 14.5], floors: 5 };
/** The Office of Lights: a long grey palace. Its hall is up on the first floor, right under the roof; you come down into it by a stair through the skylight. */
export const OFFICE = {
  x: -60.5, z: 14.5, w: 21, d: 39, top: 17, wall: 0.8, floor: 8, ceiling: 16.4, chimneys: 40, front: 1.57,
  window: { x: -49.6, z: 20, y: STREET, w: 2.7, h: 3.3, out: 0.36 }, door: { x: -49.9, z: 11, w: 3.4, h: 4.4 },                                 // both on the street side. The window is a hole in the wall with a counter in it, out: how far that sticks out; Blott stands behind it. The door never opens
  skylight: { x: -56, z: 16.8, w: 2.6, d: 6.4, y: 17 },                                                              // the hole in the roof, x and z its middle
  stair: { a: [-56, 8, 26.4], b: [-56, 17, 13.7], w: 1.8 },                                                          // from the floor of the hall up through it
  hall: { x0: -70, x1: -51, z0: 6, z1: 33 }, blank: { x0: -70, x1: -51, z0: -4, z1: 5.2 }, arch: { x: -60.5, z: 5.6, w: 3.6, h: 4.2 },   // floors at 8. The Blank Room lies north of the hall, through an arch
};
/** The Drain: a round brick pumping station on its island. The door looks down into the yard. */
export const DRAIN = { x: 68, z: -68, r: 9, wall: 0.9, floor: 2.4, top: 12.4, dome: 3, door: { a: 2.47, w: 3.2, h: 4 }, stair: { from: 2.95, to: 4.75, r: 11.2, w: 1.8 } };   // door.a and stair: angles, x = X + cos(a) r, z = Z + sin(a) r. The stair climbs round the outside to the roof
/** The drowned chapel: walls and half a roof. Its floor is dry at low water only. */
export const CHAPEL = { x: -62, z: -62, w: 9, d: 14, ry: 0, floor: 0.4, wall: 6.4, door: { side: 'z+', w: 2.6, h: 3 }, tower: { x: -62, z: -71, r: 2.6, y: 11 } };
/** The Long Candle: a mountain of wax. The stair starts in the west, goes round by the south, the east and the north and comes in on the arena from the north. */
export const CANDLE = {
  x: 90, z: 19, r: 22, y: 26, core: { x: 100, z: 19, r: 3.8, y: 36 }, flame: { x: 100, z: 19, y: 40 }, foot: { x: 66.6, z: 21, r: 4.4, y: 2.1 },
  stair: { a0: Math.PI, a1: -0.62 * Math.PI, r0: 21, r1: 11.6, y0: 2.1, y1: 26, hw: 1.9, steps: 24 },
};
export const ARENA = { x: 87, z: 19, r: 9.4, y: 26, gaps: [2.65] };                      // gaps: angles where the rim is open besides the head of the stair (the wire home starts there)
/** Middle of the Candle's stair, t 0 (foot) .. 1 (arena): [x, z, y, angle, radius]. */
export function candleStair(t) { const s = CANDLE.stair, a = lerp(s.a0, s.a1, t), r = lerp(s.r0, s.r1, t); return [CANDLE.x + Math.cos(a) * r, CANDLE.z + Math.sin(a) * r, lerp(s.y0, s.y1, t), a, r]; }

/** Planks and stairs, street to roof and roof to roof: a and b [x, y, z] are where the feet stand at either end. w: how wide. Solid from solids.js; drawn by roofs.js. */
export const LINKS = [
  // up from the street
  { id: 'loft stair', kind: 'stair', a: [-37.2, 2, 55.6], b: [-37.2, 10.5, 44.8], w: 1.6 }, { id: 'market stair', kind: 'stair', a: [27, 2, 41], b: [18.6, 9.2, 41], w: 1.6 }, { id: 'wall stair', kind: 'stair', a: [-9, 2, -5.7], b: [-15.6, 7, -5.7], w: 1.6 },
  // Tallowside
  { id: 'loft to net', kind: 'stair', a: [-44, 10.5, 45.8], b: [-44, 12.5, 42.9], w: 1.4 }, { id: 'tar to loft', kind: 'plank', a: [-42, 11.4, 56.6], b: [-42, 10.5, 51.6], w: 1.2 }, { id: 'salt to tar', kind: 'plank', a: [-42, 8, 62.6], b: [-42, 9.7, 60], w: 1.2 }, { id: 'net to bobbin', kind: 'plank', a: [-45.4, 12.5, 40.6], b: [-51.8, 13, 40.6], w: 1.1 },
  { id: 'bobbin to candler', kind: 'plank', a: [-55.4, 13, 45], b: [-55.4, 13.2, 47.2], w: 1.2 }, { id: 'candler to widow', kind: 'plank', a: [-55.4, 13.2, 54.7], b: [-55.4, 11, 57.8], w: 1.2 }, { id: 'net to seal', kind: 'plank', a: [-41, 12.5, 37.4], b: [-41, 13.4, 33.2], w: 1.1 }, { id: 'seal to quill', kind: 'plank', a: [-40.4, 13.4, 26.6], b: [-40.4, 14.4, 24.6], w: 1.1 }, { id: 'quill to ledger', kind: 'plank', a: [-40.4, 14.4, 18.4], b: [-40.4, 12.6, 9.6], w: 1.1 },
  // Wick Hill
  { id: 'wickman crow', kind: 'stair', a: [-20.1, 9, 47.2], b: [-16.4, 12.4, 47.2], w: 1.3 }, { id: 'clock to rope', kind: 'plank', a: [3, 10.2, 46.8], b: [3, 10.6, 50.6], w: 1.2 }, { id: 'clock to lantern', kind: 'plank', a: [1.4, 10.2, 40.4], b: [1.4, 12, 33.2], w: 1.2 }, { id: 'lantern to pocket', kind: 'stair', a: [5.6, 12, 31.2], b: [5.6, 15.4, 25.3], w: 1.4 }, { id: 'pocket to exchange', kind: 'stair', a: [0.4, 15.4, 18.6], b: [0.4, 17, 14], w: 1.3 },
  { id: 'exchange stair', kind: 'stair', a: [-3.3, 17, 14], b: [-3.3, 24, 6.2], w: 1.3 }, { id: 'wax to mould', kind: 'stair', a: [-19.6, 10.4, 7.4], b: [-14.9, 13.6, 7.4], w: 1.3 }, { id: 'mould to exchange', kind: 'stair', a: [-6.8, 13.6, 8.7], b: [-6.8, 17, 4.6], w: 1.6 }, { id: 'mould to inn', kind: 'plank', a: [-11, 13.6, 10], b: [-11, 13.4, 18.4], w: 1.1 },
  // Eelrow, Reedside
  { id: 'fish to weigh', kind: 'stair', a: [20, 9.2, 38.6], b: [27.8, 12.6, 38.6], w: 1.4 }, { id: 'flax to fish', kind: 'plank', a: [20.6, 12.2, 26.4], b: [20.6, 9.2, 32.6], w: 1.2 }, { id: 'peg to flax', kind: 'plank', a: [21, 9.6, 16.2], b: [21, 12.2, 26.4], w: 1.2 }, { id: 'peg to thimble', kind: 'plank', a: [27, 9.6, 14], b: [31, 10.6, 14], w: 1.2 }, { id: 'weigh to oil', kind: 'plank', a: [34.6, 12.6, 37], b: [39.6, 12.2, 37], w: 1.2 },
  { id: 'oil to smoke', kind: 'plank', a: [41.2, 13.2, 43.1], b: [41.2, 11, 47], w: 1.2 }, { id: 'oil to tap', kind: 'plank', a: [41.2, 13.2, 33.6], b: [41.2, 9.4, 28.8], w: 1.2 }, { id: 'tap to eastgate', kind: 'stair', a: [42.8, 9.4, 28.6], b: [45.6, 11.6, 23.4], w: 1.4 }, { id: 'reel to hull', kind: 'plank', a: [23.6, 10.4, -0.8], b: [26.7, 11.8, -0.8], w: 1.2 }, { id: 'hull to stove', kind: 'plank', a: [34.8, 11.8, -0.8], b: [37.8, 13.4, -0.8], w: 1.2 },
  { id: 'wall to gatehouse', kind: 'stair', a: [-5.4, 7, -8.2], b: [-0.6, 9.6, -8.2], w: 1.6 },
  { id: 'cooper to eel', kind: 'stair', a: [42, 9, 65.6], b: [37.9, 11.2, 65.6], w: 1.4 },                                // or the wire from the smokehouse ends where nothing goes on
].map((k) => ({ ...k, w: Math.max(k.w, 1.4) }));
/** Where a stair begins or ends beside a roof and not over it: a floor to turn round on. w along x, d along z, top y; wall: which way the house is. */
export const TOPS = [{ x: -37.08, z: 43.95, w: 1.9, d: 1.8, y: 10.5, wall: [-1, 0] }, { x: 17.5, z: 40.95, w: 2.2, d: 1.94, y: 9.2, wall: [0, -1] }, { x: -16.65, z: -5.7, w: 2.2, d: 1.7, y: 7, wall: [0, -1] },
  { x: -6.85, z: 9.6, w: 1.7, d: 1.8, y: 13.6, wall: [-1, 0] }, { x: -6.85, z: 3.7, w: 1.7, d: 1.8, y: 17, wall: [1, 0] }];
/** Small raised floors on the roofs (the crow's nest where the second wire starts). w along x, d along z, top y. */
export const PERCHES = [{ id: 'wickman crow', x: -15, z: 47.2, w: 2.8, d: 2.6, y: 12.4, on: 9 }];

/** Wires. a: the end you get on at, b: the end you arrive at, both [x, y, z] of the rope itself; the floor under an end lies 2.4 m lower (`floor`). Hanging, your feet are 2.2 m under the rope. sag in the middle, metres. both: works both ways. need: only strung up once this flag is set. */
const wire = (id, a, b, sag, more = {}) => ({ id, a: [a[0], a[1] + 2.4, a[2]], b: [b[0], b[1] + 2.4, b[2]], floor: [a[1], b[1]], sag, ...more });
export const WIRES = [
  wire('loft', [-38.6, 10.5, 46.4], [-21.6, 9, 48.6], 0.5), wire('square', [-14, 12.4, 46.8], [0, 10.2, 43.4], 0.4), wire('tallow', [-37.4, 12.6, 5.4], [-23.4, 10.4, 5.4], 0.4, { both: true }),
  wire('office', [-2, 24, 9.4], [-51.4, 17, 13], 1.3), wire('eastgate', [4.6, 24, 9.4], [44.6, 11.6, 19], 1.4), wire('market', [4.9, 24, 11.8], [34, 11, 46.6], 1.4), wire('reedside', [4.6, 24, 6], [38.8, 13.4, -0.4], 1.1), wire('clocktower', [-5.4, 17, 13.8], [-0.2, 10.2, 42], 0.7),
  wire('gatefish', [44.8, 11.6, 22.6], [23.8, 9.2, 32.8], 0.7), wire('weigh', [29.4, 12.6, 40.4], [29.4, 11.2, 62.6], 0.7), wire('quay', [27.6, 11.2, 64], [6, 10, 64], 0.6), wire('stairs', [-2.8, 10, 64], [-16.4, 9, 64], 0.4), wire('tarry', [-25, 9, 64.6], [-38.6, 8, 65], 0.4), wire('reed', [6.4, 10.2, 42.4], [16.8, 9.2, 38.4], 0.3, { both: true }),
  wire('smoke', [36, 11, 53], [41.8, 9, 63.2], 0.2), 
  wire('wall', [-51, 17, -3.6], [0, 9.6, -6.4], 1.3), wire('lock', [38.8, 13.4, -3.4], [13, 9.6, -5.1], 0.6),            // the two to the Reedgate
  wire('drain', [62, 12.4, -62], [12, 9.6, -9.6], 1.6, { need: 'wcal' }),                                                // home from the Drain, over the whole fen
  wire('candle', [79.6, 26, 23.6], [47.6, 11.6, 21.4], 1, { need: 'wkeeper' }),                                            // and from the Long Candle
];
/** Where the two who fight stand, in places that are too tight to search for one: at(x, z, y) says whether you are there. Builders keep the floor clear between them. */
export const FIGHTS = [
  { id: 'exchange', at: (x, z, y) => y > 22 && Math.abs(x - 1) < 6 && Math.abs(z - 8) < 6, mine: [-1.3, 24, 5.2], foe: [3.7, 24, 10.1] }, { id: 'office', at: (x, z, y) => y > 7 && y < 15 && x > -71 && x < -50 && z > -5 && z < 34, mine: [-63.6, 8, 25.6], foe: [-63.6, 8, 18.6] },
  { id: 'drain', at: (x, z) => (x - 68) ** 2 + (z + 68) ** 2 < 92, mine: [65.3, 2.4, -65.8], foe: [70.7, 2.4, -70.2] }, { id: 'arena', at: (x, z, y) => y > 22 && (x - 87) ** 2 + (z - 19) ** 2 < 150, mine: [83.5, 26, 19], foe: [90.5, 26, 19] }, { id: 'chapel', at: (x, z) => Math.abs(x + 62) < 4.6 && Math.abs(z + 62) < 7, mine: [-62, 0.4, -58.6], foe: [-62, 0.4, -65.6] },
];
/** Rings to go through in order: [x, y, z, ry], y the middle of the ring, ry the way you go through it. On a wire they hang where your body passes. */
const on = (id, t) => { const w = WIRES.find((q) => q.id === id), [ax, ay, az] = w.a, [bx, by, bz] = w.b; return [lerp(ax, bx, t), lerp(ay, by, t) - w.sag * 4 * t * (1 - t) - 1.2, lerp(az, bz, t), Math.atan2(bx - ax, bz - az)]; };
export const RINGS = [on('loft', 0.35), on('loft', 0.8), on('square', 0.3), on('square', 0.78), [1.4, 12.4, 36.8, 3.14]];                                              // Jory's five, from the loft to the roof of `lantern`
export const RACE = {
  from: 'exchange', to: 'loftTop', secs: 45,                                                                                                                        // all the way down and round: Exchange, Eastgate, Eelrow, the quay, home
  gates: [on('eastgate', 0.25), on('eastgate', 0.8), on('gatefish', 0.45), [24, 12.5, 38.6, 1.57], on('weigh', 0.3), on('weigh', 0.75), on('quay', 0.4), on('stairs', 0.5), on('tarry', 0.5), [-42, 10.4, 61.2, 3.14], [-42, 12.6, 54, 3.14]],
};

/* ------------------------------------------------------------------ the Low Reeds */
/** Banks that are dry at high water: middle lines with half width, and height. Everything else out there goes under. */
export const BANKS = [
  { id: 'punt', hw: 4.4, y: 2.2, pts: [[4, -11], [5, -13.4]] }, { id: 'wheel1', hw: 6.4, y: 2.3, pts: [[-46, -35], [-43, -33]] }, { id: 'tuft1', hw: 2.4, y: 2.2, pts: [[-19, -18], [-20.4, -18.6]] }, { id: 'tuft2', hw: 2.2, y: 2.2, pts: [[-31, -24.4], [-32, -25]] },
  { id: 'jetty2', hw: 2, y: 2.25, pts: [[14, -45], [17, -46.4]] }, { id: 'wheel2', hw: 4.4, y: 2.3, pts: [[17, -47], [18.4, -46]] }, { id: 'wheel3', hw: 6, y: 2.3, pts: [[-11.6, -72.4], [-9, -71.8]] }, { id: 'tuft3', hw: 2.2, y: 2.2, pts: [[8.6, -78.4], [9.8, -78.6]] },
  { id: 'drain', hw: 13, y: 2.4, pts: [[62.4, -63.6], [70, -68]] },
];
/** Deep at any water: middle lines [x, z, half width]. The Fleet cuts the south off, the Broad cuts the Drain off. */
export const CHANNELS = [
  { id: 'fleet', name: 'The Fleet', pts: [[130, -28, 9], [96, -28, 9], [70, -27, 9], [46, -28, 9.6], [24, -29.4, 11], [8, -30, 11], [-5, -36, 13], [-14, -46, 12], [-24, -58, 9.4], [-32, -72, 9], [-38, -88, 9], [-42, -112, 9]] },
  { id: 'broad', name: 'The Broad', pts: [[40, -27, 9.4], [41, -42, 10], [39, -58, 11], [36, -76, 13], [38, -92, 12.4], [41, -114, 10]] },
  { id: 'chapel ditch', name: '', pts: [[-122, -48, 4], [-96, -46, 3], [-82, -52, 2.4], [-76, -64, 2.6], [-80, -80, 3], [-86, -100, 4]] },
];
/** Boardwalks: middle lines on posts, always dry, y the top of the planks. */
export const BOARDWALKS = [
  { id: 'to wheel 1', w: 1.7, y: 2.2, pts: [[0.8, -12.6], [-8, -14.6], [-18, -17.6]] }, { id: 'to wheel 1, on', w: 1.7, y: 2.2, pts: [[-21, -18.8], [-26, -22], [-30.4, -24]] }, { id: 'to wheel 1, last', w: 1.7, y: 2.2, pts: [[-32.6, -25.4], [-37, -29], [-40, -31.4]] },
  { id: 'west jetty', w: 2, y: 2.15, pts: [[-39.4, -35.4], [-30, -37.6], [-20, -38]] }, { id: 'east jetty', w: 2, y: 2.15, pts: [[13, -44], [10, -40.4], [7, -38.6]] }, { id: 'gangway', w: 2, y: 2.15, pts: [[20.6, -46], [23.2, -46]] },
  { id: 'to the broad', w: 1.7, y: 2.2, pts: [[-4.6, -73.4], [2, -76.4], [7.4, -78.2]] }, { id: 'broad jetty', w: 2, y: 2.15, pts: [[10.8, -78.6], [17, -78], [23, -77]] }, { id: 'drain jetty', w: 2, y: 2.15, pts: [[55, -71.6], [49.4, -75]] },
];
/** Turning any of them moves the whole fen from low to high water or back. Wheel 2 stands on a raft and rides up and down with you: read its height from world.wheels, not from here. */
export const WHEELS = [{ id: 'wheel1', x: -44, z: -34, ry: 0.6 }, { id: 'wheel2', x: 25.8, z: -46, ry: -1.57, raft: 'raft' }, { id: 'wheel3', x: -10, z: -72, ry: 0 }];
/** What floats. w along its own x, d along its own z; low and high [x, z, ry] at either water; the deck lies 0.35 over the water. At high water the eel boats bridge the Fleet and the peat boats the Broad; at low water they lie along the shore and bridge nothing. */
export const BARGES = [
  { id: 'eel1', kind: 'eelboat', w: 6.8, d: 3, low: [-21.6, -46.6, 1.2], high: [-16.7, -38.05, 0.02] }, { id: 'eel2', kind: 'eelboat', w: 6.8, d: 3, low: [-26.4, -54, 0.95], high: [-9.9, -38.15, -0.02] }, { id: 'eel3', kind: 'eelboat', w: 6.8, d: 3, low: [-13.6, -28.4, 0.5], high: [-3.1, -38.3, 0.03] }, { id: 'eel4', kind: 'eelboat', w: 6.8, d: 3, low: [-3.4, -24.6, 0.24], high: [3.7, -38.45, 0.02] },
  { id: 'peat1', kind: 'peatboat', w: 6.8, d: 3, low: [27.6, -68, 1.45], high: [26.4, -76.9, -0.06] }, { id: 'peat2', kind: 'peatboat', w: 6.8, d: 3, low: [26, -88, 1.7], high: [33, -76.4, -0.08] }, { id: 'peat3', kind: 'peatboat', w: 6.8, d: 3, low: [30.6, -58, 1.5], high: [39.6, -75.9, -0.08] }, { id: 'peat4', kind: 'peatboat', w: 6.8, d: 3, low: [28.4, -95, 1.6], high: [46.2, -75.3, -0.08] },
  { id: 'raft', kind: 'raft', w: 5, d: 5, low: [25.8, -46, 0], high: [25.8, -46, 0] }, { id: 'punt', kind: 'punt', w: 5.6, d: 1.5, low: [10.6, -20.6, 0.3], high: [10.6, -20.6, 0.3] },
];
/** A line that keeps `inset` metres inside the edge of a channel, on its left (side 1) or right (-1), from point i0 to point i1 of its middle line. */
function along(id, side, i0, i1, inset) { const c = CHANNELS.find((q) => q.id === id).pts, out = []; for (let i = i0; i <= i1; i++) { const a = c[Math.max(0, i - 1)], b = c[Math.min(c.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); out.push([c[i][0] + (b[1] - a[1]) / l * side * (c[i][2] - inset), c[i][1] - (b[0] - a[0]) / l * side * (c[i][2] - inset)]); } return out; }
/** Sunk fences: old eel weirs of woven wattle, standing in the deep water along the far shores. At low water they stand two metres out of it and nobody glides in over them; at high water they are gone under and the boats float across. y: their top. */
export const WEIRS = [{ id: 'fleet weir', y: 1.65, pts: along('fleet', -1, 0, 11, 2.2) }, { id: 'broad weir', y: 1.65, pts: [[47.2, -35], ...along('broad', -1, 1, 5, 3.4)] }];
/** Where the lock gates and culverts in the dyke let water through; it pours while the fen goes down. */
export const CULVERTS = [[-96, -7], [60, -7], [104, -7]];

/* ------------------------------------------------------------------ names */
/** Named places. y only where it is not the ground (or whatever lies on it). ry is the way to face. */
export const PLACES = {
  spawn: { x: -8, z: 76, y: 0.9, ry: 3.14 }, landing: { x: -8, z: 75, y: 0.9, ry: 3.14 }, square: { x: -12, z: 40.4, ry: 3.14 }, inn: { x: -13, z: 26.8, ry: 3.14 }, eelrow: { x: 22, z: 48, ry: 1.57 },
  loft: { x: -35.4, z: 56.4, ry: 3.14 }, loftTop: { x: -40.4, z: 46.8, y: 10.5, ry: 1.57 }, exchangeDoor: { x: -0.5, z: 16, ry: 1.57 }, exchange: { x: 1.2, z: 7.7, y: 24, ry: 0 },
  officeWindow: { x: -47.6, z: 20, ry: 3.14 }, officeDoor: { x: -47.8, z: 11, ry: -1.57 }, skylight: { x: -54, z: 13, y: 17, ry: -1.2 }, officeHall: { x: -60, z: 24, y: 8, ry: 3.14 }, blankRoom: { x: -60.5, z: 1.6, y: 8, ry: 3.14 },
  reedgate: { x: 4, z: -3.4, ry: 3.14 }, eastgate: { x: 42.4, z: 20, ry: 1.57 }, punt: { x: 6, z: -15.4, ry: 3.14 }, wheel1: { x: -44, z: -32.4, ry: 3.14 }, wheel2: { x: 24.2, z: -46, ry: 3.3 }, wheel3: { x: -10, z: -70.4, ry: 3.14 },
  chapel: { x: -62, z: -60, ry: 3.14 }, drainYard: { x: 57, z: -59.6, ry: 2.4 }, drainDoor: { x: 59.8, z: -61.6, ry: 2.4 }, drainHall: { x: 68, z: -68, y: 2.4, ry: 2.4 },
  stairFoot: { x: 65.6, z: 21, ry: 1.57 }, arena: { x: 83.4, z: 19, y: 26, ry: 1.57 }, arenaFoe: { x: 90.6, z: 19, y: 26, ry: -1.57 }, candleDoor: { x: 94.6, z: 19, y: 26, ry: 1.57 },
};
/** Small things people look at or stand by, for the story. */
Object.assign(PLACES, {
  clock: { x: -12, z: 38.6, ry: 3.14 }, innSign: { x: -7.6, z: 27.6, ry: 3.14 }, finnWindow: { x: -10.4, z: 27, ry: 3.14 }, stall: { x: 25.6, z: 46.4, ry: 2.4 }, raceBell: { x: 3.6, z: 10.6, y: 24, ry: 0.8 }, drainLanding: { x: 51.6, z: -73.6, ry: -1 }, tea: { x: 88.5, z: 23.4, y: 26, ry: -0.6 }, wallHands: { x: 95.8, z: 21.4, y: 26, ry: 2.2 },
  frameTide: { x: -69, z: 1.4, y: 8, ry: -1.57 }, frameSong: { x: -65.6, z: -3.2, y: 8, ry: 3.14 }, frameChild: { x: -52, z: 1.4, y: 8, ry: 1.57 }, frameTwin: { x: -55.4, z: -3.2, y: 8, ry: 3.14 }, lampMap: { x: -52.2, z: 19, y: 8, ry: 1.57 },
});
/** Points that are certainly firm ground, one for every piece you can only reach over a bridge (js/region.js, `firm`). */
export const FIRM = ['spawn', 'square', 'loft', 'officeWindow', 'eelrow', 'southQuay', 'reedLane', 'punt', 'wheel1', 'wheel3', 'drainYard', 'stairFoot', 'arena'];
Object.assign(PLACES, { southQuay: { x: 10, z: 69, ry: 1.57 }, reedLane: { x: 30, z: 3.6, ry: 1.57 } });
/** The five worn paving plaques about the Nightcoat, in the order of the story: [x, z, ry]. The last lies in the floor of the drowned chapel. */
export const STONES = [[-12.4, 52.6, 0.1], [-20, 30.4, 0.5], [-48.4, 55.4, 1.5], [44.4, 53.9, -0.4], [-62, -66.4, 0]];
/** Bits of stormglass: [x, z, y]; y null = on the ground (or on what lies there). */
export const SHARDS = [[-58, 68.6, null], [-55.4, 58, 11], [4.3, 4.3, 24], [-69, 33, 17], [43.6, -3.4, 13.4], [34.8, 53, 11], [-13, 21, 14.6], [-30, 68.6, 3.2], [-27, -8.4, 7], [-88, -36, null], [112, -62, null], [2, -56, null]];
export const CHESTS = [[-59.4, 66, 0.8, null], [45, 3.6, -1.57, 2], [-66, 30, 1.57, 8], [-64.4, -57.2, 2.17, null], [104, -15, 3.14, null], [84, -86, 2.6, null], [-15.4, -78, 1.2, null], [89.9, 11.6, -0.37, 26]];      // x, z, ry, y
export const NPCS = {
  finch: { x: -10.6, z: 77.8, y: 0.9, ry: 2.6 }, biscuit: { x: -11.6, z: 75.4, y: 0.9, ry: 1.9 }, juno: { x: -5.6, z: 74.4, y: 0.9, ry: 3.6 }, dorrit: { x: -15, z: 26.4, ry: 0 }, jory: { x: -39.6, z: 48.6, y: 10.5, ry: 1.2 }, blott: { x: -50.72, z: 20, y: 2, ry: 1.57 },   // behind his window
  oldfinn: { x: -17.6, z: 41.6, ry: 2.2 }, silas: { x: 8.4, z: -14.8, ry: -0.8 }, marnie: { x: 58.6, z: -57.6, ry: -2.2 }, sable: { x: 61, z: -62.6, ry: 2.4 }, caldis: { x: 71.6, z: -70.6, y: 2.4, ry: -0.8 },
  ottoline: { x: 90.6, z: 19, y: 26, ry: -1.57 }, hollis: { x: 90.6, z: 19, y: 26, ry: -1.57 }, registrar: { x: 94.2, z: 16.4, y: 26, ry: -1.3 },
};
/** Where clerks and townsfolk stand about in the streets: [x, z, ry]. */
export const CROWD = [[-6.4, 66, 0.4], [-12.2, 63, 2], [-19, 43.4, 2.4], [-4.6, 31.4, -1.2], [-19.6, 35, 1.57], [18, 46, 2.2], [26.6, 45.4, -0.6], [28.8, 51, -2], [-46, 25.6, -1.2], [-46.4, 8.4, -1.8], [-34.6, 47.6, 1.4], [-48.4, 44, 0], [24, 20.6, 2.8], [38.6, 19, 1], [32, 3.4, 0.2], [2.2, 16.2, 2.6], [30, 69.4, 0.2], [-26, 25, 1.7]];
export const UPDRAFTS = [{ x: -66.4, z: 24, r: 2.6, top: 27, y: 17 }, { x: 33.6, z: 56.9 - 7, r: 2.4, top: 20 }, { x: -24, z: 41, r: 2.4, top: 17 }, { x: 109, z: 40, r: 3, top: 24 }, { x: -92, z: -70, r: 3, top: 15 }];   // chimney heat, the smokehouse, a grating in the square, warm wax, marsh gas

const near = (cx, cz, r) => (x, z) => (x - cx) ** 2 + (z - cz) ** 2 < r * r, inside = (o, m = 0) => (x, z) => Math.abs(x - o.x) < o.w / 2 + m && Math.abs(z - o.z) < o.d / 2 + m;
export const inCity = (x, z) => z > -10 && z < 80 && x > -74 && x < 50, inOffice = inside(OFFICE), inChapel = inside(CHAPEL, 3), inDrain = near(DRAIN.x, DRAIN.z, DRAIN.r + 1);
const NIGHT = { when: 'night' }, spawn = (omen, weight, min, max, more) => ({ omen, weight, min, max, ...more });
/** Levels as tests/chapter3.mjs balances them. The first that contains you is where you are. Only `roofs` asks for your height. */
export const ZONES = [
  { id: 'candle', name: 'The Long Candle', contains: near(CANDLE.x, CANDLE.z, 27), spawns: [] },
  { id: 'drain', name: 'The Drain', contains: near(64, -65, 17), spawns: [] },
  { id: 'chapel', name: 'The Drowned Chapel', contains: near(CHAPEL.x, CHAPEL.z - 2, 13), spawns: [spawn('nobodkin', 3, 28, 30), spawn('blotwink', 3, 28, 30), spawn('shrinewing', 1, 29, 31)] },
  { id: 'office', name: 'The Office of Lights', contains: (x, z, y) => y > 6.4 && y < 15 && inOffice(x, z), spawns: [] },
  { id: 'roofs', name: 'The Roofs', contains: (x, z, y) => y > 6.4 && inCity(x, z), spawns: [] },
  { id: 'square', name: 'Candle Square', contains: near(SQUARE.x, SQUARE.z, 11.5), spawns: [] },
  { id: 'eelgate', name: 'Eelgate Stairs', contains: (x, z) => z > 61 && x > -28 && x < 48, spawns: [] },
  { id: 'city', name: 'Tapersea', contains: inCity, spawns: [spawn('blotwink', 4, 25, 27), spawn('douterel', 4, 25, 27), spawn('gaslynx', 3, 26, 28, NIGHT), spawn('nobodkin', 1, 26, 28, NIGHT), spawn('knockerby', 1, 26, 28, NIGHT)] },
  { id: 'marsh', name: 'The Deep Fen', contains: (x, z) => z < -56 || (z < -34 && x > 50), spawns: [spawn('peatwyrm', 3, 28, 30), spawn('nobodkin', 3, 28, 30), spawn('cairnling', 2, 27, 27), spawn('nettlewick', 2, 27, 27, NIGHT), spawn('wickerwhelm', 1, 30, 31)] },
  { id: 'reeds', name: 'The Low Reeds', contains: (x, z) => z < -10, spawns: [spawn('sedgeotter', 4, 26, 28), spawn('sluicetoad', 3, 26, 29), spawn('douterel', 2, 26, 28), spawn('gullrag', 1, 25, 27), spawn('sulkie', 1, 25, 27), spawn('gorselope', 2, 26, 26)] },
  { id: 'sound', name: 'The Sound', contains: () => true, spawns: [] },
];
/** No caves here. The names stand in for the isle's, so that anything which asks either land gets an answer. */
export const CAVE_TOP = -99, caveSdf = () => 9, caveFloor = () => 0, caveHead = () => 0;
/** Thick reeds where omens hide: x, z, r. */
export const TALL = [[-10, -17.6, 2.6], [16, -14.8, 3], [28, -15.4, 3.4], [52, -14.6, 3.2], [78, -15, 3.4], [-34, -17, 4], [-50, -22, 5], [-62, -30, 5], [-76, -24, 6], [-94, -28, 6], [-46, -46, 5], [-72, -44, 5], [-52, -74, 5], [-68, -84, 6], [-100, -62, 6], [6, -52, 5], [14, -62, 5], [-6, -60, 4.6], [-16, -86, 5], [4, -88, 5], [18, -90, 4], [60, -44, 5], [78, -46, 6], [98, -52, 6], [90, -72, 5], [106, -84, 6], [70, -90, 4.6]];
/** Willows: x, z, size. They stand in the water at high water and do not mind. */
export const WILLOWS = [[-50.6, -38.4, 1.1], [10.4, -12, 0.9], [-1.8, -15.6, 0.7], [-26, -14.6, 1], [-58, -18, 1.1], [-84, -36, 1.2], [-104, -18, 1], [15, -51.4, 1.1], [2, -46.6, 0.8], [-2.6, -78.6, 1], [-17.6, -68, 1.1], [24, -66, 0.8], [54, -45, 1.2], [58, -80.6, 1], [80, -62, 1.2], [76, -80, 0.9], [96, -40, 1.1], [112, -70, 1.2], [36, -13.8, 0.9], [66, -14, 1], [92, -13.6, 0.9], [-72, -76, 1.2], [-50, -64, 0.9], [-74, -56, 1], [-108, -82, 1.2], [-30, -90, 0.9], [10, -68, 0.9]];
/** Blue marsh lights at night: x, z. They hang about a metre over whatever is there. */
export const MARSHLIGHTS = [[-14, -22], [-36, -20], [-48, -42], [-60, -50], [-54, -58], [-68, -56], [-70, -68], [-58, -76], [-88, -56], [-100, -40], [-30, -34], [2, -34], [12, -56], [20, -60], [-2, -64], [-20, -78], [8, -84], [30, -78], [42, -66], [50, -84], [54, -48], [70, -52], [84, -58], [92, -80], [104, -66], [80, -30], [100, -22], [40, -20], [-78, -88], [-106, -74]];
/** Where nothing wild may stand and no reed may grow: x, z, radius. */
export const KEEP = [...[...CHESTS, ...STONES, ...SHARDS].map(([x, z]) => [x, z, 2.4]), ...Object.values(PLACES).map((p) => [p.x, p.z, 3]), ...Object.values(NPCS).map((p) => [p.x, p.z, 2.2]), ...UPDRAFTS.map((u) => [u.x, u.z, u.r + 1]), ...WHEELS.map((w) => [w.x, w.z, 3.6]), ...WILLOWS.map(([x, z, s]) => [x, z, s * 0.9]), ...BOARDWALKS.flatMap((b) => b.pts.map(([x, z]) => [x, z, 1.8])), [DRAIN.x, DRAIN.z, 12.6], [CHAPEL.x, CHAPEL.z, 8], [CHAPEL.tower.x, CHAPEL.tower.z, 3.4]];
export const ALL_KEEP = KEEP;

/* ------------------------------------------------------------------ the shape of the land */
/** Nearest point of a line [[x, z, value], ...]: N.d metres away, N.v the value there. */
const N = { d: 0, v: 0 };
export function nearest(c, x, z) {
  let best = Infinity; for (let i = 1; i < c.length; i++) { const a = c[i - 1], b = c[i], ex = b[0] - a[0], ez = b[1] - a[1], wx = x - a[0], wz = z - a[1], t = clamp((wx * ex + wz * ez) / (ex * ex + ez * ez)), dx = wx - ex * t, dz = wz - ez * t, d = dx * dx + dz * dz; if (d < best) { best = d; N.v = a.length > 2 ? a[2] + (b[2] - a[2]) * t : 0; } }
  N.d = Math.sqrt(best); return N;
}
/** Metres from (x, z) to the edge of the city's stone; less than 0 on it. */
export const offCity = (x, z) => { let d = 1e9; for (const b of BLOCKS) d = Math.min(d, polyDist(b.pts, x, z)); return d; };
/** Metres to the deep water of the fen; less than 0 in it. */
export const offDeep = (x, z) => { let d = 1e9; for (const c of CHANNELS) { nearest(c.pts, x, z); d = Math.min(d, N.d - N.v); } return d; };
/** Metres to the nearest bank that stays dry; less than 0 on it. */
export const offBank = (x, z) => { let d = 1e9; for (const b of BANKS) d = Math.min(d, nearest(b.pts, x, z).d - b.hw); return d; };
const wall = (d, w) => clamp(0.5 - d / w);

/** Ways over the mud at low water, marked with duckboards and kept clear of reed: from wheel 2 to wheel 3, from wheel 1 to the chapel, from the gate along the wall. */
export const MUDWAYS = [[[24, -50.8], [16, -55.6], [6, -60], [-2, -65], [-7.4, -68.4]], [[-46.6, -40.4], [-51, -46], [-58, -50.4], [-61.6, -53.6]], [[10.6, -14.6], [26, -16.4], [48, -17], [76, -16.4], [102, -16]]];
/** What the bare land is made of, filled in by heightAt: stone (paving, dyke), wax, and how far it is fen. */
export const is = { stone: 0, wax: 0, fen: 0, deep: 99 };
/** Height of the bare land, without anything built on it. */
export function heightAt(x, z) {
  is.stone = is.wax = is.fen = 0; is.deep = 99; const n1 = vnoise(x * 0.07 + 3, z * 0.07 + 9), n2 = vnoise(x * 0.23 + 40, z * 0.23);
  if (z > DYKE.z) { // ---- the sea side
    let y = -2.4 - 2.6 * smooth(50, 74, x < 47 ? z : 60) - n1 * 1.2 - smooth(110, 300, Math.hypot(x, z)) * 3;
    if (x > -76 && x < 50 && z < 74) { const d = offCity(x, z); if (d < 1) { y = lerp(y, STREET, wall(d + 0.4, 0.8)); is.stone = wall(d + 0.4, 0.8); } }
    const q = Math.hypot(x - CANDLE.x, z - CANDLE.z); if (q < 32) { const w = candleAt(x, z, q); if (w > y) { y = w; is.wax = smooth(-1, 1.4, w); } }
    { const f = CANDLE.foot, e = Math.hypot(x - f.x, z - f.z) - f.r; if (e < 2) { const k = 1 - smooth(-0.4, 1.6, e); y = Math.max(y, lerp(y, f.y, k)); is.wax = Math.max(is.wax, k); } }
    if (x < NORTHWALL.x0 || x > NORTHWALL.x1) { const e = z - DYKE.z - DYKE.hw; if (e < 3) { const k = wall(e - 0.4, 2); y = Math.max(y, lerp(y, DYKE.y, k)); is.stone = Math.max(is.stone, k); } }
    return y;
  }
  is.fen = 1;
  if (x > NORTHWALL.x0 && x < NORTHWALL.x1) { if (z > NORTHWALL.z0) { is.stone = 1; return STREET; } }
  // ---- the fen: mud with a skin of grass, pools in it, deep water through it, and a few banks that stay dry
  const out = Math.max(BOUNDS.minZ - z, x - BOUNDS.maxX, BOUNDS.minX - x, 0);
  let y = 0.36 + (n1 - 0.5) * 0.36 + (n2 - 0.5) * 0.14; { const p = vnoise(x * 0.052 + 21, z * 0.052 + 4); y -= smooth(0.66, 0.76, p) * 1.25; }         // pools, ankle deep at low water
  const deep = (is.deep = offDeep(x, z)); if (deep < 3) y = lerp(y, -2.7 - n1 * 0.5, 1 - smooth(-2.6, 0.5, deep));
  if (z < -90 || out > 0) y += smooth(0, 60, out) * (smooth(0.5, 0.62, vnoise(x * 0.021 + 7, z * 0.021)) * 2.4 - smooth(0.6, 0.7, vnoise(x * 0.018 + 50, z * 0.018 + 5)) * 3);        // beyond the fence it goes on to the edge of the world: islands and meres
  for (const b of BANKS) { const e = nearest(b.pts, x, z).d - b.hw; if (e < 3) y = Math.max(y, lerp(y, b.y + (n2 - 0.5) * 0.14, 1 - smooth(-0.3, 2.3, e))); }
  { const e = Math.max(Math.abs(x - 26) - 2.4, Math.abs(z + 46) - 2.4); if (e < 1.4) y = lerp(y, -1.6, 1 - smooth(-0.8, 1.2, e)); }                        // the basin under wheel 2's raft
  { const e = Math.max(Math.abs(x - CHAPEL.x) - CHAPEL.w / 2, Math.abs(z - CHAPEL.z) - CHAPEL.d / 2); if (e < 6) y = lerp(Math.max(y, 0.34), CHAPEL.floor, 1 - smooth(0, 4, e)); }
  { const e = Math.hypot(x - DRAIN.x, z - DRAIN.z) - DRAIN.r - 2; if (e < 0) y = DRAIN.floor; }
  if (x > NORTHWALL.x0 - 1 && x < NORTHWALL.x1 + 1) { const e = NORTHWALL.z0 - z; if (e < 1.5) y = Math.max(y, lerp(0.7, y, smooth(0, 1.5, e))); }
  else { const e = DYKE.z - DYKE.hw - z; if (e < 3) { const k = wall(e - 0.4, 2); y = Math.max(y, lerp(y, DYKE.y, k)); is.stone = Math.max(is.stone, k); } }
  return y;
}
/** The mountain of wax: a cone with the stair cut round it and the arena's floor cut into its shoulder. */
function candleAt(x, z, q) {
  if (Math.hypot(x - ARENA.x, z - ARENA.z) < ARENA.r + 0.6) return ARENA.y;
  const s = CANDLE.stair, a = Math.atan2(z - CANDLE.z, x - CANDLE.x), turn = s.a0 - s.a1; let t = (s.a0 - a) / turn; if (t > 1.0001) t = -1;                    // t: how far along the stair passes this side; -1: it does not
  const lump = (vnoise(a * 5 + 20, q * 0.2) - 0.5) * 2, r0 = CANDLE.r + lump, top = CANDLE.y; let y;
  if (t >= 0) {
    const r = lerp(s.r0, s.r1, t), h = lerp(s.y0, s.y1, t), out = q - r - s.hw, inn = r - s.hw - q;
    if (out > 0) y = lerp(h - 0.2, -3.4, clamp(out / Math.max(1.6, (r0 + 1.4 - r - s.hw)))); else if (inn > 0) y = Math.min(top, h + inn * 3.4); else y = h - 0.25;
  } else y = lerp(top, -3.4, clamp((q - 10.4) / (r0 + 1.4 - 10.4)));
  return y;
}
export const ground = heightAt;

/** Distance in cells from every point of a grid to the nearest one that passes. */
export const reach = edt;
/** Builds the height grid, what the ground is made of, and the distances to water used by physics, terrain, water and plants. */
export function buildField() {
  const { x0, z0, cell, nx, nz } = GRID, W = nx + 1, H = nz + 1, n = W * H, f = (T = Float32Array) => new T(n);
  const h = f(), stone = f(Uint8Array), wax = f(Uint8Array), fen = f(Uint8Array), cobble = f(Uint8Array), grass = f(Uint8Array), sand = f(Uint8Array), dirt = f(Uint8Array), rim = f(), rock = f(Uint8Array), town = f(Uint8Array), reed = f(), lawn = f(), tall = f(), flower = f();
  for (let j = 0, i = 0; j < H; j++) for (let a = 0; a < W; a++, i++) { h[i] = heightAt(x0 + a * cell, z0 + j * cell); stone[i] = is.stone * 255; wax[i] = is.wax * 255; fen[i] = is.fen * 255; rim[i] = is.deep; rock[i] = Math.max(stone[i], wax[i]); town[i] = stone[i]; }
  { // the rim of the grid lies on the coarse land outside it, so that the two meet exactly
    const { x0: X, z0: Z, cell: C } = FAR, far = (x, z) => { const u = (x - X) / C, v = (z - Z) / C, i = Math.floor(u), j = Math.floor(v), p = u - i, q = v - j, g = (a, b) => heightAt(X + (i + a) * C, Z + (j + b) * C); return q < 1e-6 ? lerp(g(0, 0), g(1, 0), p) : lerp(g(0, 0), g(0, 1), q); };
    for (let a = 0; a < W; a++) for (const j of [0, nz]) h[j * W + a] = far(x0 + a * cell, z0 + j * cell); for (let j = 0; j < H; j++) for (const a of [0, nx]) h[j * W + a] = far(x0 + a * cell, z0 + j * cell);
  }
  for (let j = 0, i = 0; j < H; j++) for (let a = 0; a < W; a++, i++) {
    const x = x0 + a * cell, z = z0 + j * cell; if (stone[i] > 100) { let c = 0; if (z > -10) for (const l of LANES) c = Math.max(c, 1 - smooth(l.hw - 0.4, l.hw + 0.6, nearest(l.pts, x, z).d)); c = Math.max(c, 1 - smooth(SQUARE.r - 0.5, SQUARE.r + 0.8, Math.hypot(x - SQUARE.x, z - SQUARE.z))); cobble[i] = c * 255; continue; }
    if (!fen[i]) continue; const y = h[i], l = h[a ? i - 1 : i], r = h[a < nx ? i + 1 : i], u = h[j ? i - W : i], q = h[j < nz ? i + W : i], sl = Math.hypot(r - l, q - u) / (2 * cell); let keep = 1; for (const w of MUDWAYS) keep = Math.min(keep, smooth(0.9, 2.2, nearest(w, x, z).d)); for (const [kx, kz, kr] of KEEP) { const d = Math.hypot(x - kx, z - kz); if (d < kr + 1) keep = Math.min(keep, smooth(kr - 0.6, kr + 1, d)); }
    let ta = 0; for (const [tx, tz, rr] of TALL) if (Math.abs(tx - x) < 9 && Math.abs(tz - z) < 9) ta = Math.max(ta, 1 - smooth(rr - 1.6, rr + 0.5, Math.hypot(x - tx, z - tz) + (vnoise(x * 0.5, z * 0.5) - 0.5) * 2.4));
    const wet = smooth(-1.1, -0.4, y) * (1 - smooth(0.9, 1.8, y)), belts = Math.max(smooth(0.46, 0.60, vnoise(x * 0.06 + 70, z * 0.06 + 3)), (1 - smooth(1.5, 5, rim[i])) * smooth(0.40, 0.52, vnoise(x * 0.09 + 12, z * 0.09 + 33))), high = smooth(1.7, 2.1, y) * (1 - smooth(0.5, 0.9, sl)); dirt[i] = 0;
    tall[i] = ta * keep; reed[i] = Math.max(ta, belts * 0.9) * wet * keep; lawn[i] = high * keep; flower[i] = high * smooth(0.5, 0.7, vnoise(x * 0.11 + 31, z * 0.11)) * keep; grass[i] = clamp(Math.max(reed[i] * 0.5, high)) * 255; sand[i] = 0;
  }
  const shore = edt(h, W, H, (v) => v > 0), inland = edt(h, W, H, (v) => v <= 0), wade = edt(h, W, H, (v) => v > -0.8);
  for (let i = 0; i < n; i++) { shore[i] = shore[i] > 0 ? shore[i] * cell - 0.5 * cell + clamp(-h[i] * 2) * 0.4 : -inland[i] * cell + 0.5 * cell; wade[i] = Math.max(0, wade[i] - 0.5) * cell; }
  return { ...GRID, W, H, h, rock, stone, wax, fen, town, sand, grass, dirt, cobble, reed, lawn, tall, flower, shore, wade };
}
