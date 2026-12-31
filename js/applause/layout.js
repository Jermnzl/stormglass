// Mount Applause as data: what stands where. No pictures here. x east, z south, y up, metres; ry is the way to face (0 = south, 1.57 = east, 3.14 = north); everything goes by degrees round the mountain, from the south towards the east: P(a, r) = [r sin a, r cos a].
// A volcano that is one enormous stadium. From outside to inside:
//   r > 127        the Black Beach (y 1..2). South-west of the landing: Also Ran. South-east: the stable. The rest of the way round: broom, hot springs, nobody
//   r 101..118     the Long Round (y 14), a road all the way round the mountain, for whoever has four legs under him
//   r 64..86       First Place (y 34) from -44 to 84 degrees; the rest of that ring is the Laurels
//   r 44..50       the Rim (y 58), and the gate, and next to the gate a big heap of slag that everybody walks round
//   r < 31         the Bowl (y 43): the sand where the Cup of Cups is held, the winner's steps, and the fire that somebody has to light
//   Between the rings: seats. Four ways up: ROADS. Under it all, by a door at the back of the Long Round: the Trophy Room (y -40), apart from everything
// WHAT THE STORY FINDS HERE (world.points.<name>, people in points.npc.<name>): see PLACES and NPCS. GATES: gate (the Bowl), room (the Trophy Room), race (the start of the Long Round), g0 .. g3 (the lava gates)
import * as FOES from '../data/foes.js';
const RAD = Math.PI / 180, { sin, cos, atan2, hypot, max, min, abs, PI } = Math, FOE = FOES.APPLAUSE || {}, r2 = (v) => Math.round(v * 100) / 100, clamp = (x, a = 0, b = 1) => min(b, max(a, x)), lerp = (a, b, k) => a + (b - a) * k, sm = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const N = PI, W = -PI / 2, E = PI / 2;
export const P = (a, r, y) => (y === undefined ? [r2(sin(a * RAD) * r), r2(cos(a * RAD) * r)] : [r2(sin(a * RAD) * r), y, r2(cos(a * RAD) * r)]);
export const BOUNDS = { minX: -186, maxX: 186, minZ: -186, maxZ: 186 }, SEA = 0;
/** The last hall of the Trophy Room lies this much higher: LOCK. */ export const LOCK = 5;
export const BEACH = 1.4, ROUND = 14, TOWN = 34, RIM = 58, BOWL = 43, ROOM = -40;
/** Rings: [radius, height], from the middle to the sea. */
const RINGS = [[0, BOWL], [33, BOWL], [43.4, RIM], [50, RIM], [64, TOWN], [86, TOWN], [100, ROUND], [118, ROUND], [127, 2.1], [152, BEACH], [166, 0.2], [176, -2.6], [200, -3.4]];
/** Where the seats are: from radius to radius, so many rows. */
export const STANDS = [[33, 43.4, 9], [50, 64, 14], [86, 100, 12], [118, 127, 7]];
export const ring = (r) => { for (let i = 1; i < RINGS.length; i++) if (r <= RINGS[i][0]) { const [a, p] = RINGS[i - 1], [b, q] = RINGS[i]; return lerp(p, q, (r - a) / (b - a)); } return RINGS.at(-1)[1]; };
/** The four ways up: from [degrees, radius, height] to [degrees, radius, height], w wide. */
export const ROADS = [{ id: 'up1', a: [36, 137, 2], b: [80, 113, ROUND], w: 3.6 }, { id: 'up2', a: [26, 105, ROUND], b: [-36, 83, TOWN], w: 3.4 }, { id: 'up3', a: [98, 67, TOWN], b: [14, 47.4, RIM], w: 3.0 }, { id: 'down', a: [-10, 46.4, RIM], b: [-104, 29.5, BOWL], w: 3.0 }];
export const onRoad = (road, k) => { const { a, b } = road, s = k; return { a: lerp(a[0], b[0], k), r: lerp(a[1], b[1], sm(0, 1, k) * 0.35 + k * 0.65), h: lerp(a[2], b[2], s) }; };
const degs = (x, z) => { const d = atan2(x, z) / RAD; return d; }, turn = (d) => ((d + 540) % 360) - 180;
/** How far from the middle of the nearest road, and how high that is there. */
export function roadAt(x, z) { const d = degs(x, z), r = hypot(x, z); let best = null; for (const q of ROADS) { const [a0, a1] = [q.a[0], q.b[0]], span = a1 - a0; let t = turn(d - a0) / span; if (abs(turn(d - a0)) > 178) continue; const over = t < 0 ? -t * abs(span) * RAD * r : t > 1 ? (t - 1) * abs(span) * RAD * r : 0; t = clamp(t); const m = onRoad(q, t), away = hypot(r - m.r, over); if (away < 16 && (!best || away - q.w < best.away - best.w)) best = { away, h: m.h, w: q.w, id: q.id, k: t }; } return best; }
/** Hot water, [degrees, radius, how wide, how deep]: three baths of Also Ran, two springs by the broom, one in the Laurels, and the ford that the Long Round goes through. */
export const POOLS = [[-36, 143, 6, 1], [-48, 141, 4.6, 1], [-59, 143.6, 5.4, 1], [118, 146, 7, 1], [-150, 144, 8, 1], [-120, 75, 5, 0.8], [188, 109.5, 8.6, 0.62]];
const PL = POOLS.map(([a, r, w, d]) => [...P(a, r), w, d]);
/** Two hills on the Long Round, so that it is not a tray: [degrees, wide in degrees, high]. */
const HILLS = [[140, 16, 3.6], [232, 18, 4.4]];
const soft = (x, z) => 0.5 * sin(x * 0.09 + 1.7 * sin(z * 0.05)) + 0.5 * sin(z * 0.11 - 1.3 * sin(x * 0.07));
/** The edge of the sand is no circle: how many metres sooner the sea begins there. */
export const shore = (d) => 2.6 * sin(d * RAD * 5 + 1) + 1.8 * sin(d * RAD * 11 + 2.2) + 1.2 * sin(d * RAD * 23);
/** The ground. */
export function terrainAt(x, z) {
  const r = hypot(x, z), d = degs(x, z); let h = ring(r > 146 ? r + shore(d) * sm(146, 162, r) : r); if (r > 132 && r < 170) h += 0.42 * soft(x, z) * sm(132, 142, r) * (1 - sm(152, 166, r)) * (d > -74 && d < -14 ? 0.3 : 1);
  if (r > 98 && r < 121) for (const [a, w, up] of HILLS) h += up * (0.5 + 0.5 * cos(PI * clamp(abs(turn(d - a)) / w))) * sm(98, 103, r) * (1 - sm(114, 118, r)) * (abs(turn(d - a)) < w ? 1 : 0);
  if (r > 63 && r < 87 && (d < -50 || d > 104)) h += 0.6 * soft(x * 1.3, z * 1.3) * sm(64, 68, r) * (1 - sm(82, 86, r));
  const road = roadAt(x, z); if (road) h = lerp(road.h, h, sm(road.w, road.w + 3.2, road.away));
  for (const [px, pz, w, deep] of PL) { const q = hypot(x - px, z - pz); if (q < w + 3) h -= deep * (1 - sm(w - 1.4, w + 1.2, q)); }
  return h;
}
/** Under y -20 there is no mountain, only the Trophy Room. */
export const hollow = (x, z, y) => y < -20;
/** How high the water stands here: the sea, or a bath. Under the mountain there is no water. */
export const levelAt = (x, z) => { for (const [px, pz, w] of PL) if (hypot(x - px, z - pz) < w + 1) return ringAt(px, pz) - 0.3; return 0; };
const ringAt = (x, z) => ring(hypot(x, z));
export const caveSdf = () => 9, caveFloor = () => 0, caveHead = () => 0, CAVE_TOP = -1e9;

/* ------------------------------------------------------------------ the Trophy Room */
/** Five halls in a row, going north, and rivers of lava between them. x0, x1, z0, z1, y of the floor. The first is where you come in. */
export const HALLS9 = [{ id: 'cups', x: [-9, 9], z: [96, 114] }, { id: 'first', x: [-13, 13], z: [60, 88] }, { id: 'fork', x: [-20, 20], z: [22, 52] }, { id: 'stair', x: [-13, 13], z: [-14, 14] }, { id: 'top', x: [-15, 15], z: [-52, -22], y: ROOM + LOCK }].map((h) => ({ y: ROOM, ...h }));
/** Rivers of lava, wall to wall: z of the middle, half deep, half wide. b and c get their lava from the same mouth in the west wall, so only one of them can run at a time. */
export const RIVERS = { a: { z: 74, h: 3, w: 13 }, b: { z: 42, h: 2.6, w: 20 }, c: { z: 31, h: 2.6, w: 20 } };
/** What you can pull and turn: chains let the water down, wheels send the lava to the other river, the valve shuts the lock. */
export const LEVERS = { chaina: { x: 8.6, z: 80.4 }, wheel1: { x: -12, z: 47.6 }, chainb: { x: 9, z: 47.6 }, wheel2: { x: -12, z: 36.5 }, chainc: { x: 9, z: 36.5 }, valve: { x: 7.4, z: 8 } };
/** The shaft that a Volcanoe floats up and down in: LOCK metres. It stands open to the south at the bottom and to the north on top. */
export const SHAFT = { x: 0, z: 0, r: 3.6 };
/** The way out of the last hall, up into the open air behind the winner's steps. */
export const WAYOUT = { x: 12.4, z: -48, y: ROOM + LOCK };

/* ------------------------------------------------------------------ named places */
const at = (a, r, ry, y) => { const [x, z] = P(a, r); return { x, z, ry, ...(y !== undefined && { y }) }; }, out = (a) => a * RAD, inn = (a) => a * RAD + PI, left = (a) => a * RAD + PI / 2 /* towards more degrees */, right = (a) => a * RAD - PI / 2;
export const PLACES = {
  landing: { x: 2, z: 160, ry: N }, anne: { x: 12, z: 180, ry: E, y: 0 }, sand: { x: -2, z: 149, ry: N }, arch: at(0, 139, inn(0)),
  ranSquare: at(-34, 135, inn(-34)), table: at(-42, 134.4, out(-42)), kitchen: at(-48, 133.8, inn(-48)), samDoor: at(-29.5, 133.6, inn(-29.5)), bath: at(-36, 135.6, out(-36)), bathIn: at(-36, 141.4, inn(-36), 0.75), arenaSam: at(-66.4, 133, right(-66)), arenaSamFoe: at(-69.8, 133, left(-69)), sleepRoom: at(-20.5, 133.6, inn(-20.5)), beachFire: at(-54, 137.4, out(-54)),
  stable: at(50, 147.6, inn(50)), stableYard: at(56, 149, left(56)), rideStart: at(60, 149, left(60)), field: at(68, 148, left(68)),
  roadFoot: at(33, 140, left(33)), roundTop: at(80, 111, right(80)), raceStart: at(60, 109.5, right(60)), raceDesk: at(56, 114, inn(56)), roadTwo: at(27, 106, right(27)),
  townWest: at(-36, 80, left(-36)), square: at(16, 78, inn(16)), squareLow: at(16, 82, inn(16)), desk: at(5.4, 71.8, inn(5.4)), cupShop: at(27.6, 71.8, inn(27.6)), engraver: at(-14, 71.8, inn(-14)), laurelDoor: at(57, 71.8, inn(57)), hall: at(57, 76, inn(57)), photo: at(24, 83.4, out(24)), chess: at(-17, 79.6, out(-17)), statue: at(16, 75.2, inn(16)), arenaTown: at(44, 77.6, left(44)), arenaTownFoe: at(50, 77.6, right(50)), kitchenTown: at(36, 82, out(36)), bench: at(70, 83, out(70)), crownBalcony: at(16, 69.2, out(16), TOWN + 6.6), laurels: at(130, 75, left(130)), grove: at(-120, 71, out(-120)), roadThree: at(97, 70, left(97)),
  gate: at(-24, 45, inn(-32)), heap: at(2, 45, out(2)), rimWalk: at(120, 47, left(120)), rimBack: at(180, 47, out(180)), slope: at(-40, 41.4, right(-40)),
  bowl: at(-104, 28, left(-104)), arena: { x: -5.4, z: 4, ry: E }, arenaFoe: { x: 5.4, z: 4, ry: W }, centre: { x: 0, z: 4, ry: N }, bossMine: { x: 0, z: 17.5, ry: N }, bossFoe: { x: 0, z: 0.5, ry: 0 }, steps: { x: 0, z: -13.4, ry: N }, topStep: { x: 0, z: -19.4, ry: 0, y: BOWL + 3 }, second: { x: -4.4, z: -19.4, ry: 0, y: BOWL + 2 }, third: { x: 4.4, z: -19.4, ry: 0, y: BOWL + 1.2 }, bowlFire: { x: 0, z: -26.8, ry: N, y: BOWL + 5 }, junoSits: { x: -7.6, z: 9.4, ry: 0.5 }, besideHer: { x: -9.6, z: 9.2, ry: 0.5 }, dogLies: { x: -12.6, z: 3.2, ry: 0.9 }, dogLies2: { x: 9, z: 2, ry: -1.1 }, bench1: { x: -23, z: 8, ry: E }, bench2: { x: 23, z: 8, ry: W }, crownStand: { x: 8.4, z: -15, ry: -0.5 }, front: { x: 0, z: 27.4, ry: N },
  roomDoor: at(180, 104, inn(180)), roomIn: { x: 0, z: 111, y: ROOM, ry: N }, roomShelf: { x: 0, z: 100, y: ROOM, ry: N }, first: { x: 0, z: 85, y: ROOM, ry: N }, fork: { x: 0, z: 49, y: ROOM, ry: N }, stair: { x: 0, z: 11, y: ROOM, ry: N }, top: { x: 0, z: -25, y: ROOM + LOCK, ry: N }, theCup: { x: -4, z: -41.8, y: ROOM + LOCK, ry: N }, crates: { x: -9.6, z: -42, y: ROOM + LOCK, ry: 0.8 }, blottRoom: { x: -7.8, z: -39.6, y: ROOM + LOCK, ry: 0.6 }, arenaRoom: { x: -4.4, z: -33, y: ROOM + LOCK, ry: E }, arenaRoomFoe: { x: 4.4, z: -33, y: ROOM + LOCK, ry: W },
};
export const NPCS = {
  finch: { x: 8.6, z: 161.6, ry: -0.6 }, juno: { x: -3.4, z: 151, ry: N }, blott: { x: -5.4, z: 152.4, ry: 2.6 }, clemency: at(-37.4, 133.6, out(-37.4) + 0.3), ivo: at(-39, 133.8, out(-39) + 0.2), biscuit: { x: 3.4, z: 158, ry: N },
  sam: at(-31.4, 132.6, out(-31.4) + 0.3), ladle: at(-48, 131.9, out(-48)), tepid: at(-31.8, 139, out(-32) - 1.2), bridle: at(54, 146.4, out(54) + 0.4), raffle: at(5.4, 69.9, out(5.4)), gilt: at(27.6, 69.9, out(27.6)), burin: at(-14, 69.9, out(-14)), crown: at(19.6, 75, out(19.6) + 0.3), laurel: at(57, 70.4, out(57)), flash: at(26, 81.6, inn(26) + 0.6), besom: at(-6, 80.4, left(-6)), tick: at(-16, 78.6, right(-16)), tock: at(-18.2, 78.6, left(-18)), ribby: at(20.6, 79.6, right(20)), starter: at(58, 114.6, inn(58)), lantern: at(-22.6, 133.4, out(-22.6)), wyn: at(3, 30.6, inn(3)),
  crownBowl: PLACES.crownStand, raffleBowl: { x: 10.6, z: -14, ry: -0.6 }, laurelBowl: { x: 23.6, z: 2, ry: W }, samBowl: { x: -23.8, z: 13, ry: 1.8 }, junoBowl: { x: -22.6, z: 5, ry: E }, blottRoom: PLACES.blottRoom,
};
/** The champions: where each of them sits on the black beach and in the Bowl. */
export const CHAMPIONS = ['caldis', 'sable', 'rhona', 'hollis', 'edric', 'sunniva', 'thorold', 'wilda', 'mosswell', 'haddow', 'ballast', 'topping', 'nay'];
export const BENCH = CHAMPIONS.map((id, i) => { const s = i % 2 ? 1 : -1, k = i >> 1, a = (s > 0 ? 62 : -62) + s * k * 8.6 - (s < 0 && k > 2 ? 21 : 0), [x, z] = P(a, 26.2); return { id, x, z, ry: r2(a * RAD + PI) }; });
/** Where each of them stands about in between: some in First Place, and those who have been out already down in Also Ran, where the soup is. */
export const ABOUT = { caldis: at(9, 83, out(9) - 2.6), sable: at(66, 83.4, out(66)), rhona: at(-44.4, 133.8, out(-44) + 0.4), hollis: at(-26.6, 134.4, out(-26)), edric: at(22.6, 73, out(23) + 1), sunniva: at(-55.4, 135.4, out(-55)), thorold: at(-52.2, 134.6, out(-52) + 0.5), wilda: at(-140, 76, left(-140)), mosswell: at(124, 72, out(124)), haddow: at(-60.6, 136.6, out(-61)), ballast: at(-45.6, 134.2, out(-45.6) + 0.3), topping: at(33, 75, left(33)), nay: at(-20, 74, out(-20)) };
/** Other people: [degrees, radius, ry offset from looking outwards, what they do]. */
export const TOWNSFOLK = [[-32, 79, 1.2], [-30.4, 79.6, -1.4], [-8, 77, 0.4], [-2, 79.4, 1.9], [0, 80.4, -1.2], [11, 80.6, 2.6], [12.6, 82, -0.6], [21.6, 78, 3], [27, 79.4, 1.2], [36, 77, -1.5], [40, 75.4, 0.6], [51, 82.6, 0], [54, 79, 2.8], [62, 77.4, 1.4], [65, 75, -1.2], [74, 79, 0.4], [78, 76.6, -1.9]];
export const RANFOLK = [[-24, 137.4, 2.2], [-22.8, 138.2, -1.2], [-57.4, 134.4, 0.4], [-50.4, 136.8, 1.2], [-63.4, 134.4, 0.9], [-26, 143, 0.2]];
/** Who sits at the long table: degrees, on which side (1 the sea). */
export const DINERS = [[-39.4, 1], [-40.8, 1], [-42.8, 1], [-45, 1], [-40.4, -1], [-43.4, -1]];
export const BATHERS = [[-34.4, 144.6], [-37.8, 144.8], [-47, 142.6], [-59.6, 145.4], [-57.6, 144.4]];
/** The long table of Also Ran: along the mountain, from degrees to degrees, how far out. */
export const TABLE = { a0: -38.4, a1: -46, r: 137 };

/* ------------------------------------------------------------------ houses: [degrees, radius of its middle, half wide, half deep, high, which] */
/** First Place. All of them are Number One. */
export const HOUSES = [[-41, 66, 3.6, 2.6, 7.4], [-32.4, 66, 3.8, 2.6, 8.6], [-23.2, 66, 3.8, 2.6, 7], [-14, 66, 3.7, 2.6, 8, 'engraver'], [-4.6, 66, 3.7, 2.6, 9.4], [5.4, 66, 3.7, 2.6, 7.4, 'desk'], [16, 65.6, 5.4, 3, 11.4, 'crown'], [27.6, 66, 3.9, 2.6, 8, 'cups'], [37.2, 66, 3.6, 2.6, 9.2], [46.4, 66, 3.7, 2.6, 7.2], [57, 66, 4.4, 2.6, 9.6, 'laurel'], [67.6, 66, 3.6, 2.6, 7.6], [77, 66, 3.7, 2.6, 8.8]];
/** Also Ran, against the foot of the mountain. */
export const HUTS = [[-20.5, 128.8, 4.2, 2.6, 4.6, 'inn'], [-25.1, 128.8, 3.4, 2.4, 3.8], [-29.5, 128.8, 3.6, 2.6, 4.2, 'sam'], [-34.1, 128.8, 4, 2.6, 4.8], [-38.6, 128.8, 3.4, 2.5, 3.6], [-43, 128.8, 3.6, 2.6, 4.4], [-48, 128.8, 4.6, 2.7, 4.2, 'kitchen'], [-53.1, 128.8, 3.4, 2.5, 4.6], [-57.8, 128.8, 3.8, 2.6, 3.8]];
export const BARN = [50, 141.4, 6.4, 3.8, 5.4];

/* ------------------------------------------------------------------ things to find */
export const FIRM = ['landing', 'ranSquare', 'stable', 'square', 'gate'];
/** Five old score cards: under the table's end, behind the statue, on the rim at the very back, by the far spring, on a shelf in the Trophy Room. [x, z, ry, y] */
export const STONES = [[...P(-46.9, 137), 0.4, null], [...P(11.4, 70.4), 0, null], [...P(184, 47), 1, null], [...P(-150, 135.4), 2, null], [6.4, 103, -1.2, ROOM]];
export const SHARDS = [[...P(-14, 152), null], [...P(94, 142), null], [...P(152, 150), null], [...P(-96, 146), null], [...P(-170, 130), null], [...P(108, 111), null], [...P(-90, 108), null], [...P(232, 110), null], [...P(-80, 77), null], [...P(150, 72), null], [...P(96, 47), null], [-17, 26, ROOM]];
export const CHESTS = [[...P(140, 145), 2.4, null], [...P(-112, 147), -2, null], [...P(200, 104), 0.4, null], [...P(-98, 73), 1.4, null], [...P(168, 73), 3, null], [...P(120, 46.6), 2, null], [16.6, 46.4, -1.9, ROOM], [-10, -10, 0.9, ROOM + LOCK]];

/** Side quests: the three taps of the baths [x, z, ry], six blossoms for the soup, three places for a photograph. */
export const VALVES = [[...P(-33.6, 137.6), out(-33.6)], [...P(-49.6, 146), out(-49.6) + 3.1], [...P(-61, 137.6), out(-61)]], BLOSSOMS = [[...P(-88, 142), 0], [...P(-104, 149), 0], [...P(-130, 140), 0], [...P(104, 146), 0], [...P(134, 138), 0], [...P(164, 144), 0]], SHOTS = [[...P(178, 47), out(178)], [...P(-124, 82), out(-124)], [...P(100, 150), out(100)]];

/* ------------------------------------------------------------------ the Long Round, for whoever has four legs under him */
export const LAP = { from: 60, r: 109.5, wide: 5.6 };
/** The way of the race: once round the mountain, by way of more and more degrees less. */
export const way = (deg, side = 0) => { const r = LAP.r + 2.4 * sin(deg * RAD * 5) + side, [x, z] = P(deg, r); return { x, z }; };
export const along = (deg) => { const p = way(deg + 0.5), q = way(deg - 0.5); return atan2(q.x - p.x, q.z - p.z); };
export const HEDGES = [28, 4, -34, -74, -118, -210, -262].map((deg) => ({ deg })), VENTS = [-140, -147, -154].map((d) => ({ ...way(d), r: 2.3, up: 12.5 }));
export const RAMPS = [{ deg: -96, long: 13, high: 2.6 }, { deg: -190, long: 12, high: 2.4 }];
export const RACEMARKS = Array.from({ length: 24 }, (_, i) => 60 - (i + 1) * 15 + (i === 15 ? 5 : 0) /* not in front of the Trophy Room */);

/* ------------------------------------------------------------------ places to fight */
const near = (a, r, w, y0 = -9, y1 = 199) => { const [cx, cz] = P(a, r); return (x, z, y = 0) => (x - cx) ** 2 + (z - cz) ** 2 < w * w && y > y0 && y < y1; }, duel = (id, test, a, r, ry, more = {}) => { const [x, z] = P(a, r); return { id, at: test, mine: [r2(x - sin(ry) * 3.9), null, r2(z - cos(ry) * 3.9)], foe: [r2(x + sin(ry) * 3.9), null, r2(z + cos(ry) * 3.9)], ...more }; };
export const FIGHTS = [
  { id: 'bowl', at: (x, z, y = 0) => hypot(x, z) < 32 && y > 40, mine: [-4.6, null, 4], foe: [4.6, null, 4] }, { id: 'room', at: (x, z, y = 0) => y < -20, mine: null, foe: null, room: true },
  duel('town', (x, z, y = 0) => y > 30 && y < 41 && hypot(x, z) < 88 && turn(degs(x, z)) > -48 && turn(degs(x, z)) < 88, 47, 77.6, left(47)), duel('ran', near(-46, 136, 32, -1, 9), -68, 133, right(-68)), duel('landing', near(0, 156, 22, -1, 6), 0, 150, E), duel('stable', near(55, 146, 18, -1, 9), 66, 149, left(66)),
];
/* ------------------------------------------------------------------ zones, the narrowest first */
const deg = (x, z) => turn(degs(x, z)), Z = (id, name, contains) => ({ id, name, contains, spawns: FOE[id] || [] });
export const ZONES = [
  Z('trophy', 'The Trophy Room', (x, z, y = 0) => y < -20), Z('bowl', 'The Bowl', (x, z) => hypot(x, z) < 43), Z('rim', 'The Rim', (x, z) => hypot(x, z) < 52),
  Z('firstplace', 'First Place', (x, z) => hypot(x, z) < 88 && deg(x, z) > -48 && deg(x, z) < 88), Z('laurels', 'The Laurels', (x, z) => hypot(x, z) < 90), Z('round', 'The Long Round', (x, z) => hypot(x, z) < 121),
  Z('alsoran', 'Also Ran', (x, z) => deg(x, z) > -72 && deg(x, z) < -16), Z('landing', 'The Black Beach', (x, z) => deg(x, z) >= -16 && deg(x, z) < 30), Z('stable', 'The Stable', (x, z) => deg(x, z) >= 30 && deg(x, z) < 80), Z('broom', 'The Broom', () => true),
];
/** Nobody wild where people live or fight. */
export const CALM = new Set(['firstplace', 'alsoran', 'landing', 'stable', 'bowl', 'rim']);
export const SPAWN = PLACES.landing;
