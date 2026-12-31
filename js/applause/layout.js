// The riding ground at the foot of Mount Applause: the try-out for chapter nine, before the mountain itself is built. x east, z south, metres. One round of black sand between stone seats: hedges, a hot stream, a ramp, three springs that throw you up, a hill, another ramp.
//   The round goes by degrees: way(deg, side) is a point on it, side metres to the outside. One degree is about a metre.
export const FLOOR = 2, BOUNDS = { minX: -96, maxX: 96, minZ: -96, maxZ: 96 }, EDGE = 78, WIDE = 6.5, RAD = Math.PI / 180;
export const caveSdf = () => 1, caveFloor = () => 0, caveHead = () => 0, CAVE_TOP = -1e9;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), sm = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const reach = (a) => 57 + 5 * Math.sin(2 * a + 0.5) + 3 * Math.sin(3 * a);
export const way = (deg, side = 0) => { const a = deg * RAD, r = reach(a) + side; return { x: Math.sin(a) * r, z: Math.cos(a) * r }; };
/** Which way the round goes there. */
export const along = (deg) => { const p = way(deg - 0.5), q = way(deg + 0.5); return Math.atan2(q.x - p.x, q.z - p.z); };
export const STREAM = 96, HILL = [212, 250, 262, 300], POOLS = [[-14, -20, 9], [24, 8, 6.5], [-30, 18, 5.5]];
const roll = (x, z) => { const h = 1.6 * Math.sin(x * 0.075 + 1.3) * Math.cos(z * 0.068) + 0.8 * Math.sin(x * 0.15 + z * 0.12) + 0.3; return (h + Math.sqrt(h * h + 0.4)) / 2; };
/** The ground: rolling sand in the middle, the round itself smooth, the stream and the pools cut into it, and a bank outside that nobody gets up. */
export function terrainAt(x, z) {
  const a = Math.atan2(x, z), r = Math.hypot(x, z), deg = ((a / RAD) + 360) % 360, d = r - reach(a), on = 1 - sm(WIDE, WIDE + 7, Math.abs(d)), hill = 6.5 * sm(HILL[0], HILL[1], deg) * (1 - sm(HILL[2], HILL[3], deg));
  let h = FLOOR + (roll(x, z) * sm(7, 20, Math.hypot(x, z - 34)) + 0.4) * (1 - on) + hill * Math.max(on, 0.55 * sm(20, 50, r));
  const away = Math.abs(((deg - STREAM + 540) % 360) - 180) * RAD * r; if (r > 24) h -= 0.95 * (1 - sm(3.0, 5.2, away)) * sm(24, 30, r); for (const [px, pz, R] of POOLS) h -= (h - FLOOR + 0.95) * (1 - sm(R - 1, R + 3, Math.hypot(x - px, z - pz)));
  return r > EDGE ? h + (r - EDGE) * 1.7 : h;
}
export const HEDGES = [34, 47, 60, 340], RAMPS = [{ deg: 131, long: 15, high: 3 }, { deg: 318, long: 13, high: 2.4 }];
export const VENTS = [166, 181, 196].map((d) => ({ ...way(d), r: 2.3, up: 12.5 }));
/** Paper lanterns to ride through: [degrees, to the outside, how high over the ground]. */
export const LAMPS = [[14, 0, 1.6], [24, -1.5, 1.6], [34, 0, 3.4], [47, 1, 3.4], [60, -1, 3.4], [72, 2, 1.6], [83, 0, 1.6], [96, 0, 3.6], [109, -2, 1.6], [120, 0, 2.2], [142, 0, 5.4], [150, 0, 3.2], [158, 0, 1.6], [173, 0, 5.8], [188, 0, 5.8], [203, 0, 5.4], [214, 3, 1.6], [226, -3, 1.6], [238, 3, 1.6], [250, 0, 1.6], [262, -3, 1.6], [274, 2, 1.6], [286, -2, 1.6], [298, 1, 1.6], [309, 0, 1.6], [328, 0, 4.8], [340, 0, 3.4], [349, 1.5, 1.6], [356, -1.5, 1.6], [4, 0, 1.6]];
export const SPAWN = { x: 0, z: 31, ry: 0 };
export const OMENS = [{ id: 'brambleryx', x: 7.4, z: 38.5, ry: Math.PI + 0.45 }, { id: 'stampede', x: 2.6, z: 40.4, ry: Math.PI + 0.15 }, { id: 'thundermoor', x: -2.8, z: 40.4, ry: Math.PI - 0.2 }, { id: 'aurorochs', x: -7.8, z: 38.5, ry: Math.PI - 0.5 }];
export const ZONES = [{ id: 'ground', name: 'The riding ground', contains: () => true, spawns: [] }];
