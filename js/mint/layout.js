// The Mint as data: what stands where, on top of the penny, in the hole through it, and underneath; every yellow way; the ring line. No pictures here. x east, z south, y up, metres. ry is the way to face (0 = south, 1.57 = east, 3.14 = north); angles round the middle in degrees from the south towards the east: x = r sin a, z = r cos a. See CONTRACT8.md section G.
// The sea is y 0. The penny: an iron disc, its top at DECK (60), its underside at UNDER (57), radius RIM (88), with a hole of radius HOLE (16). On top: Certainly, and over its streets the high road, roofs and gangways all at ROOF (74.4). In the hole: the Plughole, whose wall goes on down to y 22. Underneath: Loose Change, platforms (FLOORS) and planks (PLANKS) at y 20..29 between houses that hang from the penny. Round it all: the ring line, radius 100, rails at y 61. The Counting House lies apart, at y -90.
//
// WHAT THE STORY FINDS HERE (world.points.<name>, people in points.npc.<name>; everything below exists)
//   mland      landing (the Anne lies at `anne`), jetty (a wide place to stand and talk), liftFoot (before the cage), lift (in it; world.setLift(k) 0 at the bottom .. 1 on top; world.lift.y the floor of the cage), liftWindow (the lit window with somebody at it; you go by it at k 0.72, look west), tuppence
//   mcertain   liftTop, square, basket, cake, ladder, uncle, postOffice (its front; the first yellow way starts at wayStart), roofJuno (up there, looking down), piano (Mr. Overy's street), queue[0..23] once round the fountain
//   mtrain     yesStreet, works, headOffice, garden (the platforms: where you get on), ticket (where the brow stops), platform[0..13] who waits; streets: worksGate, officeSquare
//   mtopping   topping (before the hat shop), arena, arenaFoe          mloose   photo, photoIvo, photoMan, plughole (where the way down begins), halfway (the balcony), halfwayRoom, rose, chandelier (somebody can sit in it: chandelierSeat), oyler, washing, bertie, bignet
//   mnay       nayDoor, arenaNay, arenaNayFoe, nayFrame          mcount   counting (before the door at the foot of Head Office), countingIn (in the doorway: js/core/halls.js takes over), hall1, hall2, hall3 (where you come in)
//   msecond    pages, pagesShelf (Clemency's), pagesNew (the wet row)          mcat   wintergarden (outside), gardenIn, cushion (she sits here), aisle, bandstand, catWindow (stand here to open it), catPath[0..6] her way out, past you, through the window, along the gutter; catSing (Mrs. Oyler and the others)
//   msterling  officeLift (the door at the foot), office (where you come in), sterlingDesk, officeArena, officeFoe, officeDoor (who comes in out of breath)
//   mmillipaid yesStreet, ringSafe (where the bolts fall round you)          mno   the wide bridge just east of Yes Street, on the line: mnoHero, mnoClem, mnoJuno (on the platform), mnoCat (where she comes out of the steam), mnoSit, mnoTrain (where its nose stops), mnoLens; platform[0..13] ask you
//   mend       tea, teaNay, teaSterling, sleep (the big net: Millipaid's day off), hats[0..7]          windowsills[0..4] (Nonesuch afterwards), wait[0..4] (where you stand still for her)
//   side quests   hatsJobs[0..2] post, cake, stuck lift | overy, pianoFolk[0..7] (0..4 want one) | queue | uncle, bertie | lamps[0..6] world.setLamp(i, on) | mroofs, mdrain (where they start) | thimbles[0..5] | sterlingTea          always   stones[0..4] collars, shards[0..11], chests[0..7] (5, 6, 7 behind doors[0..2]: PLEASE DON'T)
// GATES (world.setGate(id, open)): 'plughole' the railing round the hole opens at both ways | 'halfway' its door | 'counting' the door at the foot of Head Office | 'pages' | 'office' the lift of Head Office | 'wintergarden' its doors | 'line' the rail at the east end of Yes Street's platform, on to the wide bridge | 'doors' the three PLEASE DON'Ts
// Who draws what: land8 everything on top, the hole, the ring line, jetty, lift, legs, office. town8: FLOORS, PLANKS, HUNG, HALFWAY, chandelier, nets, BERTIE, NAY; the inside of HALFWAY; HALLS and PAGES; props (chests, shards, collars, doors, lamps, windowsills). js/mint/solids.js makes all of it solid, tagged 'land' or 'town'; what is not drawn yet is a plain box.
//   The rule for every yellow way: it leads AWAY from the lens, which stays behind you and level. A wall leads on over the edge at its top; you get on to a ceiling by way of the side of a pipe or a tank, never by turning back over your own head, or the lens would have to turn over with you, and that makes people sick
import * as FOES from '../data/foes.js';

const TAU = Math.PI * 2, RAD = Math.PI / 180, { sin, cos, atan2, hypot, max, min, abs, round, ceil, PI } = Math, r2 = (v) => round(v * 100) / 100, r3 = (v) => round(v * 1000) / 1000, FOE = FOES.MINT || {}, lerp = (a, b, k) => a + (b - a) * k, clamp = (x, a = 0, b = 1) => min(b, max(a, x)), smooth = (k) => k * k * (3 - 2 * k);
export const DECK = 60, UNDER = 57, RIM = 88, HOLE = 16, SHAFT = 22, ROOF = 74.4, SEA = 0, JETTY = 3;
export const BOUNDS = { minX: -125, maxX: 125, minZ: -125, maxZ: 135 };
export const polar = (a, r, y) => (y === undefined ? [r2(sin(a * RAD) * r), r2(cos(a * RAD) * r)] : [r2(sin(a * RAD) * r), y, r2(cos(a * RAD) * r)]);

/* ------------------------------------------------------------------ the ground */
/** A brass cage that goes straight up from the jetty to Certainly. */
export const LIFT = { x: 16, z: 78, r: 1.9, y0: JETTY + 0.1, y1: DECK };
/** The jetty: x0, x1, z0, z1. The first is the quay where the Anne lies, the second leads in under the penny, to the lift. */
export const QUAYS = [[-12, 22, 111, 131], [11, 21, 70, 111]];
const onQuay = (x, z) => QUAYS.some(([a, b, c, d]) => x > a && x < b && z > c && z < d);
/** The top of the penny, the jetty, or the bottom of the sea. */
export const terrainAt = (x, z) => { const r = hypot(x, z); return r < RIM && r > HOLE && hypot(x - LIFT.x, z - LIFT.z) > LIFT.r + 0.25 ? DECK : onQuay(x, z) ? JETTY : -9; };
/** Under the penny there is air (js/world/physics.js). What lies of the jetty in under it is solid, not ground: js/mint/solids.js. */
export const hollow = (x, z, y, top) => (top === DECK && y < UNDER + 0.2) || y < -46;
export const caveSdf = () => 9, caveFloor = () => 0, caveHead = () => 0, CAVE_TOP = -1e9;
/** Eight legs from the sea to the penny: [x, z, r]. */
export const LEGS = Array.from({ length: 8 }, (_, i) => [...polar(22.5 + i * 45, 66), 2.6]);

/* ------------------------------------------------------------------ Certainly */
/** The try-out's yard, turned: its way north to south goes west here. */
const mv = ([x, y, z]) => [r3(-1 - z), r3(y + DECK - 2), r3(36 + x)];
/** The Post Office (front to the square, in the east, round shoulder over it), the Arcade beyond the pipe, the pipe, the chimney of the Laundry with its gangway. */
export const POST = { x0: -42, x1: -18, z0: 23, z1: 49, y1: ROOF, shoulder: 3.2 }, ARCADE = { x0: -72.7, x1: -58.7, z0: 27, z1: 45, y1: ROOF }, PIPE = { r: 3.7, z: 36, y: ROOF + 0.07 + 3.7, x0: -28, x1: -57 }, STACK = { x: -30.3, z: 65, r: 6.4, top: 81, walk: [-22.8, 49, 60.5] };
/** Rooflights on the roofs of the high road: [x, z, half x, half z]; and the tank on the Post Office. */
export const SKYLIGHTS = [[-23.4, 26.4, 1.5, 1.7], [-29.4, 26.4, 1.5, 1.7], [-61, 29.4, 1.1, 1.3], [-61, 42.6, 1.1, 1.3], [-23, -68.4, 1.5, 1.1], [-16.4, -68.4, 1.5, 1.1], [23, -68.4, 1.5, 1.1], [16.4, -68.4, 1.5, 1.1], [-45.4, -44.8, 1.3, 1.3], [37.6, -34.4, 1.1, 1.1], [55, -21.8, 1.4, 1.1], [59.4, -21.8, 1.4, 1.1], [63.6, -21.8, 1.4, 1.1], [49.6, 31.4, 1.3, 1.1]], POSTTANK = [-39.6, 27.2];
/** Houses: [x, z, half x, half z, y of the roof, colour, roof 0 flat, 1 onion, 2 saw, 3 chimney, ry]. Those at ROOF belong to the high road and are kept clear. colours: 0 mint 1 coral 2 cream 3 sky 4 lilac 5 straw. */
export const HOUSES = [
  [-51, 56, 4.2, 4.2, 72, 1, 1, 2.4], [-13.4, 74, 4.4, 4.4, 70, 3, 2, 0], [28.4, 68, 5.4, 5.2, 71, 2, 1, 0.39], [46.4, 56.4, 7, 6.2, 78, 0, 3, 0.69], [62.4, 39.6, 6.4, 6, 73, 1, 2, 1.0], [69.6, 29, 3.6, 3.4, 69, 2, 1, 1.18],
  [45, 35, 7, 6, ROOF, 5, 0, 0], [40, -40, 8, 8, ROOF, 1, 0, 0], [58.6, -41.4, 6.2, 6.4, 84, 3, 1, 0], [39.6, -60.4, 6, 6, 88, 2, 3, 0], [30, -26, 5, 5, 70, 4, 1, 0],
  [-40, -40, 8, 8, ROOF, 3, 0, 0], [-58.6, -41.4, 6.2, 6.4, 82, 2, 2, 0], [-39.6, -60.4, 6, 6, 90, 1, 1, 0], [-29.5, -25, 4.6, 4.6, 71, 5, 1, 0],
];
/** Chimneys and tanks on the roofs of the high road, out of its way: [x, z, r, high]. Mr. Overy's eleven pianos: [x, y over the deck, z, ry]. The belt between two presses: x0, x1, z0, z1. */
export const ROOFSTUFF = [[71.4, -22.4, 1.2, 7], [66.6, -23, 1, 5.4], [-69.6, 43, 1, 4.6], [-34.4, -45.6, 1.1, 5], [45.8, -45.8, 1.1, 5.4], [40, 31, 1, 4]], PIANOS = [[37.2, 0, 33.6, -1.571], [37.2, 0, 35.5, -1.571], [37.2, 0, 37.4, -1.571], [37.2, 0, 39.3, -1.571], [37.25, 1.34, 34.5, -1.5], [37.2, 1.34, 36.5, -1.62], [37.2, 1.34, 38.5, -1.571], [30.2, 0, 42.4, 3.142], [32.1, 0, 42.4, 3.142], [34, 0, 42.4, 3.142], [32.9, 1.34, 42.4, 3.1]], BELT = [39.3, 40.7, 2, 23];
/** Things in the streets: columns with bills on them [x, z], carts with samples [x, z, ry], round beds of brass flowers [x, z]. */
export const COLUMNS = [[-13.6, 26.4], [26.5, 21], [-46.6, 19.4], [-24, -36], [25, -36], [-13, 63.4], [52.6, 46], [34, -46.4]], CARTS = [[13.4, 25.4, 0.5], [-32, 19.6, 1.2], [-13.6, -29, -0.5], [15, -28.4, 0.6], [21, 60.4, -1.9], [59.4, 30.6, -2.2]], BEDS = [[-19.4, -38.6], [19.4, -38.6], [-24, -16.4], [24, -17.4], [-60.6, 20.6]];
export const SQUARE = { x: 3, z: 50, r: 15 }, FOUNTAIN = { x: 4, z: 53, r: 4.4 };
/** Miss Topping's hat shop; its door looks west, at the fountain. */
export const SHOP = { x0: 18, x1: 30, z0: 43, z1: 57, y1: 70, door: [18, 50] };
/** East: the press hall (roof: high road), the gasometer with a way round it, three presses and their belts in the yard, a crane. */
export const WORKS = { x0: 46, x1: 74, z0: -25, z1: -9, y1: ROOF }, GAS = { x: 62, z: 11, r: 7, top: 80 }, PRESSES = [[40, 8], [40, 17], [48, 20.5]], CRANE = { x: 79, z: -9, r: 0.9, top: 104 };
/** West: the Winter Garden, glass, walls 9 m high under a round roof. Doors in the east; a window as big as a barn door in the north wall. The cushion at the far end, chairs in ten rows either side of the aisle, a bandstand. */
export const GARDEN = { x0: -78, x1: -38, z0: -14, z1: 14, eaves: 69, top: 76, door: [-38, 0, 5, 5.4], window: { x: -69, w: 9.6, y1: 68.4 }, cushion: { x: -69, z: 0, r: 5, h: 1.1 }, chairs: { x0: -60, rows: 10, step: 1.6, z0: 1.8, each: 10, wide: 0.95 }, band: { x: -73, z: 10, r: 2.7 } };
/** North: Head Office, 70 m, a wing on either side (high road), the great penny on top; its real room is at the top, behind a band of windows. Round shoulder on the west, for the way up. */
export const TOWER = { x0: -12, x1: 12, z0: -74, z1: -50, y1: 130, shoulder: 3.2, wings: [[-26, -12], [12, 26]], wz: [-70, -54] }, PENNY = { x: 1.5, z: -62, y: 142.4, r: 10 }, OFFICE = { x0: -10.8, x1: 10.8, z0: -72.8, z1: -51.2, y: 118, h: 6.4 };
export const COUNTDOOR = [8, -50, 2.6, 3.4], LIFTDOOR = [0, -50, 3, 3.6];
/** The high road: gangways [ax, az, bx, bz], 2.4 wide, at ROOF. */
export const GANGWAYS = [[-22.8, 60.6, -22.8, 48.6], [-35, 23.4, -35, -32.4], [-36, -47.6, -25.4, -55.6], [-16, -54.4, -16, -47.5], [-17.2, -48.7, 17.2, -48.7], [16, -47.5, 16, -54.4], [25.4, -55.6, 36, -47.6], [46.6, -33, 50.4, -24.4], [53.4, 12.6, 53.4, -9.4], [48.6, -9.4, 46.4, 29.4]];
/** What they stand on, out of the way of streets, doors and the way round the gasometer: [x, z]. */
export const GANGPOSTS = GANGWAYS.flatMap(([a, b, c, d]) => { const n = round(hypot(c - a, d - b) / 13); return Array.from({ length: n }, (_, i) => { const k = (i + 0.5) / n; return [r2(a + (c - a) * k), r2(b + (d - b) * k)]; }); }).filter(([x, z]) => !(x > 50 && x < 57 && z > -6 && z < 14) && !(x < -30 && abs(z) < 5) && !(abs(x) < 6 && z < -40) && !(x > 40 && x < 52 && z > 3 && z < 13));
/** Trams hang from a wire that goes round over the roofs, from mast to mast (on the roofs, [x, z]): [x, y, z]. */
export const MASTS = [[34, -34], [-46, -34], [-40.6, 47.6], [39.4, 40], [57, -10.6]], WIRE = [[34, 88, -34], [0, 86.4, -36], [-46, 88, -34], [-50, 86.6, 4], [-40.6, 88, 47.6], [-2, 86, 62], [39.4, 88, 40], [51, 86.8, 14], [57, 88, -10.6], [48, 87.4, -28]];
/** Lamp posts along the streets: [x, z]. */
export const LAMPS = [[-7, 61], [7, 61], [-7, 71], [7, 71], [-7, 81], [7.6, 84], [-10, 41], [-10, 30], [14, 38], [14, 62], [24, 34], [34, 8], [34, -6], [56, -5], [74, -5], [78, 6], [22, -6], [23, 8], [-22, 6], [-23, -7], [-34, 7], [-34, -8], [-10, -26], [10, -26], [-12, -40], [12, -40], [-28, -46], [28, -46], [54, -32], [-54, -30], [-30, 14], [-52, 20], [36, 48], [56, 48], [-80, 2], [-80, -14], [80, 14], [-8, -80], [8, -80], [30, -78], [-30, -78]];

/* ------------------------------------------------------------------ the ring line */
export const RING = { r: 100, y: 61, half: 3.4, platform: [91, 96.3] };
/** Where it stops: id, name, the angle. The train goes round towards larger angles: S, E, N, W. */
export const STOPS = [{ id: 'yesStreet', name: 'Yes Street', a: 0 }, { id: 'works', name: 'The Works', a: 90 }, { id: 'headOffice', name: 'Head Office', a: 180 }, { id: 'garden', name: 'The Winter Garden', a: 270 }];
/** The wide bridge just east of Yes Street, on the line itself: angles, and how far in and out it reaches. */
export const BRIDGE = { a0: 5.8, a1: 21.6, r0: 94, r1: 106 };
/** For js/core/ride.js: a circle; a of a stop: where the head stands then, in radians, a little further on than the middle, or it would stand in front of everybody; board: where you get on, are put down, and wait. js/mint/line.js adds draw. */
export const LINE = { x: 0, y: RING.y, z: 0, r: RING.r, cars: 17, deck: [0, 1.82, -2.65], stops: STOPS.map((s) => { const [x, z] = polar(s.a - 1, 94.2); return { id: s.id, name: s.name, a: s.a * RAD, board: { x, y: RING.y, z, ry: r2(s.a * RAD) } }; }) };

/* ------------------------------------------------------------------ the Plughole */
/** The Halfway House: a balcony at y 42 against the north wall of the hole (angles), a real room behind the wall, a door between them. */
export const HALFWAY = { y: 42, a0: 154, a1: 206, r0: 10.6, room: { x0: -6, x1: 6, z0: -28, z1: -16.7, y: 42, h: 4.2 }, door: [0, -16.3, 2.6, 3] };
/** At the bottom, a walk round the inside of the hole at y 26, and an opening to the east, to Loose Change. */
export const WALK = { y: 26, a0: 58, a1: 206, r0: 11.2, out: [84, 96], outTop: 30 };
/** Round the hole on top there is a railing, r, with two places where the ways go through it: angles. */
export const RAIL = { r: 21.4, gates: [[-84, -68], [150, 170]] };

/* ------------------------------------------------------------------ Loose Change */
/** Floors to stand on: round [id, x, z, r, y] or square [id, x, z, half x, half z, y]. */
export const FLOORS = [['rose', 37, 0, 11, 26], ['arenaNay', 33, 32, 12.5, 8.5, 20], ['bertie', 38, -27, 7, 7, 29], ['washing', 10, -37, 9, 6, 28], ['tinkers', -24, -30, 7, 7, 26.5], ['west', -38, -2, 7, 8, 25], ['cobbler', -27, 27, 7, 6, 23], ['bignet', -2, 40, 10, 8, 21.5]];
/** Planks, nets and old doors from one to the next: [ax, ay, az, bx, by, bz, wide]. */
export const PLANKS = [[16, 26, 0, 26.6, 26, 0, 3], [46.4, 26, 0, 49.6, 26, 0, 5], [44.4, 26, 8, 44.4, 20, 23.8, 2.6], [37.4, 26, -10.4, 37.4, 29, -20.2, 2.6], [31.2, 29, -24, 18.8, 28, -34, 2.4], [1.2, 28, -36, -17.2, 26.5, -31, 2.4], [-27, 26.5, -23.2, -36, 25, -9.8, 2.4], [-36.4, 25, 5.8, -29, 23, 21.2, 2.4], [-20.2, 23, 29.6, -11.8, 21.5, 36.6, 2.6], [7.8, 21.5, 37, 20.8, 20, 34, 2.6], [45.2, 20, 37, 49.4, 21, 41, 2.4], [-33.8, 23, 30.4, -38.6, 23, 36.6, 2.4]];
/** Water tanks that hang from the penny, with a walk round their feet: [id, x, z, r, y of the walk, r of the walk]. The yellow ways under the city go up one, along underneath the penny, and down the next. */
export const TANKS = [['east', 58, 0, 6.4, 26, 10.2], ['south', 56, 46, 6.4, 21, 10.2], ['west', -55, 0, 6.4, 25, 10.2], ['cobbler', -44, 44, 6.4, 23, 10.2]];
/** Houses that hang from the penny: [x, z, half x, half z, y of the eaves (their roofs go on down from there), colour, roof 1 onion 2 saw 3 chimney]. Colours as HOUSES. They keep clear of the yellow ways and of the lens behind you on them. */
export const HUNG = [[23, 9.4, 4, 3.6, 31, 1, 2], [25, -13, 4, 4, 32, 3, 1], [49.6, -17.6, 4.4, 4.4, 30, 2, 1], [51, -33, 4, 4.4, 31, 0, 2], [26, -45, 5, 4, 30.5, 1, 3], [24, -27, 3.6, 3.6, 33, 5, 1], [8, -50, 6, 4.6, 31, 3, 2], [-8, -46, 4, 4, 33, 2, 1], [-3, -29.8, 0, 0, 0, 0, 0], [-37, -36, 4.4, 5, 30, 1, 1], [-24, -44, 5.4, 4, 31, 0, 3], [-20, -16, 4, 4, 32, 4, 1], [-24, 3.4, 4.6, 5, 30, 2, 2], [-40, -17.6, 5, 4.4, 29, 5, 1], [-19, 16, 3.6, 3.6, 28, 3, 1], [-15, 27, 3.4, 3, 27, 1, 2], [-22.6, 40, 4.6, 4.4, 27, 4, 3], [-2, 54, 8, 4, 26, 0, 1], [12, 48, 3.6, 4, 25, 2, 2], [9, 24.6, 5, 4.6, 27, 5, 1], [33, 46.6, 6, 4.4, 24.6, 3, 2], [15, 41.6, 3, 2.4, 25, 1, 1]].filter((h) => h[2]);
/** The lowest house of all: one word on its door, which looks south at his arena. */
export const NAY = { x0: 25.5, x1: 34.5, z0: 14.4, z1: 23.4, y: 20, eaves: 24, door: [30, 23.4] };
/** Little Bertie's: an upside-down room without a front, on the north side of his floor. It is open to the south. */
export const BERTIE = { x0: 32, x1: 44, z0: -33.4, z1: -27.4, y: 29, h: 4 };
export const CHANDELIER = { x: 37, z: 0, y: 26, r: 1.1, h: 3.4 };
/** The window that you go past in the lift: a house that hangs by itself, x0..x1, z0..z1, and the window, [x, y, z]. */
export const LIFTHOUSE = { x: 6, z: 76, hx: 4, hz: 4, y0: 38, window: [10, 44, 77] };
/** A net under the steepest plank, from which you can hop on to Gaffer Nay's floor; the big net is one of the FLOORS. Everywhere else you fall into the sea: [x, z, half x, half z, y]. */
export const NETS = [[46.4, 17, 5, 7, 19.4]];

/* ------------------------------------------------------------------ the Counting House, apart */
/** Three galleries straight to the south, 8 m wide and 8 m high inside, up to 232 m long, each from `at`, the middle of its floor where you come in (js/core/halls.js, js/mint/halls.js: engine8; x -5.5..5.5, y -8..10, z -8..240 round `at` belong to it). The pages: a room, `at` the middle of its floor, w (x), d (z), h; you come in at the south. */
export const HALLS = { hall1: { at: [70, -90, -112], w: 8, d: 232, h: 8 }, hall2: { at: [40, -90, -112], w: 8, d: 232, h: 8 }, hall3: { at: [-70, -90, -112], w: 8, d: 232, h: 8 } }, PAGES = { at: [0, -90, -60], w: 34, d: 40, h: 18 };

/* ------------------------------------------------------------------ the yellow ways */
const LIFTED = 0.07, bend = (n, a0, a1, fn) => Array.from({ length: n }, (_, i) => fn(a0 + (a1 - a0) * i / (n - 1))), H = PI / 2;
/** A long straight run gets a point near either end, or the curve before it would swing out through the wall. */
const steady = (pts) => pts.flatMap((p, i) => { const q = pts[i + 1]; if (!q) return [p]; const l = hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]); return l < 2.6 ? [p] : [p, ...[0.5 / l, 1 - 0.5 / l].map((k) => p.map((v, j) => v + (q[j] - v) * k))]; });
const near3 = (p) => p.map(r3);
/** Round a cylinder. out 1: on its outside, -1: on the inside of a hole. from, to: degrees, where it lies flat at either end; y0, y1: the floor or ceiling there; a, b: 'floor' | 'ceil' | 'lip' (over the rounded edge of the hole, from the deck down on to its wall); F how round the corner is, bank how many metres it takes; lead, tail: straight on before and after. */
function coil({ x, z, R, out = 1, from, to, y0, y1, a = 'floor', b = 'floor', F = 1.6, bank = 5, lead = 5, tail = 5, ease = 0.04, step = 1.7 }) {
  const s = Math.sign(to - from), at = (deg, r, y, un, uy) => { const t = deg * RAD; return [x + sin(t) * (r + un * LIFTED), y + uy * LIFTED, z + cos(t) * (r + un * LIFTED), sin(t) * un, uy, cos(t) * un]; }, D = bank / R / RAD * s;
  /** f: 0 flat, PI / 2 on the wall. */ const corner = (k, deg, y, f) => (k === 'lip' ? at(deg, R + F - F * sin(f), y - F + F * cos(f), -sin(f), cos(f)) : k === 'ceil' ? at(deg, R + out * F * (1 - sin(f)), y - F + F * cos(f), out * sin(f), -cos(f)) : at(deg, R + out * F * (1 - sin(f)), y + F - F * cos(f), out * sin(f), cos(f)));
  const wall = (k, y) => (k === 'floor' ? y + F : y - F), w0 = wall(a, y0), w1 = wall(b, y1), A = from + D, B = to - D, n = max(4, ceil(abs(B - A) * RAD * R / step)), straight = (k, deg, y, l) => { const p = corner(k, deg, y, 0), h = (deg + 90 * s) * RAD; return [p[0] + sin(h) * l, p[1], p[2] + cos(h) * l, 0, p[4], 0]; };
  return [...(lead ? [straight(a, from, y0, -lead)] : []), ...bend(9, 0, 1, (k) => corner(a, from + D * k, y0, H * smooth(k))), ...bend(n, 0, 1, (k) => at(A + (B - A) * k, R, w0 + (w1 - w0) * (k - ease * sin(k * TAU)), out, 0)).slice(1, -1), ...bend(9, 0, 1, (k) => corner(b, B + D * k, y1, H * smooth(1 - k))), ...(tail ? [straight(b, to, y1, tail)] : [])].map(near3);
}
/** The straight line that leaves one circle and joins another, round both of which you go the same way: the angle at which it leaves and arrives. s 1: towards larger angles. */
const tangent = (p, q, s) => atan2(q[1] - p[1], q[2] - p[2]) / RAD - 90 * s;
/** Up one tank, along the underside of the penny, down another. turn: how far round each. */
function belly(A, B, s, upBy, downBy) { const a = tangent(A, B, s), F = 2.2, o = { R: A[3], F, step: 1.5 }; return [...coil({ ...o, x: A[1], z: A[2], from: a - s * upBy, to: a, y0: A[4], y1: UNDER, b: 'ceil', tail: 1.2 }), ...coil({ ...o, x: B[1], z: B[2], from: a, to: a + s * downBy, y0: UNDER, y1: B[4], a: 'ceil', lead: 1.2 })]; }
/** Up a wall and on over the round edge at its top: along +x from x0, wall at xw, floor y0, roof y1. */
function over({ x0, xw, z, y0, y1, E, x1 }) { const R = 2.6, g = y0 + LIFTED, w = xw - LIFTED, t = y1 + LIFTED; return [[x0, g, z, 0, 1, 0], ...bend(6, 0, H, (a) => [w - R + R * sin(a), g + R - R * cos(a), z, -sin(a), cos(a), 0]), ...bend(6, 0, H, (a) => [xw + E - (E + LIFTED) * cos(a), y1 - E + (E + LIFTED) * sin(a), z, -cos(a), sin(a), 0]), [x1, t, z, 0, 1, 0]].map(near3); }
/** Where the lens stands on a way that goes round things: behind you, a little towards the side that you can see from, level. Worked out from the way itself, a key every hand's breadth, and smoothed over several metres, so that it turns as evenly as you do. */
function lens(pts, { aside = 32, wide = 4, hub = null } = {}) {
  const row = [], S = 0.5; let len = 0; const cum = pts.map((p, i) => (i ? (len += hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1], p[2] - pts[i - 1][2])) : 0)); let i = 0, head = null, was = null;
  for (let d = 0; d <= len + 1e-6; d += S) { while (i < pts.length - 2 && d > cum[i + 1]) i++; const p = pts[i], q = pts[i + 1], l = cum[i + 1] - cum[i] || 1, k = clamp((d - cum[i]) / l), t = [0, 1, 2].map((j) => (q[j] - p[j]) / l), u = [3, 4, 5].map((j) => lerp(p[j], q[j], k)); if (hypot(t[0], t[2]) > 0.2) head = atan2(t[0], t[2]);
    if (hub) { const x = p[0] + (q[0] - p[0]) * k - hub[0], z = p[2] + (q[2] - p[2]) * k - hub[1], r = hypot(x, z); u[0] = -x / r; u[2] = -z / r; } const uh = hypot(u[0], u[2]), b = aside * RAD * min(1, uh), bx = -sin(head) * cos(b) + (uh > 0.02 ? u[0] / uh : 0) * sin(b), bz = -cos(head) * cos(b) + (uh > 0.02 ? u[2] / uh : 0) * sin(b); let yaw = atan2(bx, bz) / RAD; if (was !== null) yaw = was + ((yaw - was + 540) % 360 + 360) % 360 - 180; was = yaw; const up = clamp(u[1], -1, 1), slope = Math.asin(clamp(t[1], -1, 1)) / RAD; const y = lerp(p[1], q[1], k), roof = y < UNDER ? Math.asin(clamp((UNDER - 2.2 - y - u[1] * 1.6) / 8.8, -0.2, 1)) / RAD : 90; row.push([yaw, min(roof, (up > 0 ? lerp(9, 16, up) : lerp(9, -4, -up)) - slope * (slope > 0 ? 0.12 : 0.4)), up > 0 ? lerp(1.18, 1, up) : lerp(1.18, 1.15, -up), up > 0 ? 1.2 : lerp(1.2, 2.4, -up)]); }
  const n = round(wide / S), soft = (l) => l.map((_, i) => { const o = [0, 0, 0, 0]; let c = 0; for (let j = -n; j <= n; j++) { const q = l[clamp(i + j, 0, l.length - 1)]; c++; for (let k = 0; k < 4; k++) o[k] += q[k]; } return o.map((v) => v / c); }), R = soft(soft(row)), out = [], E = 0.125; for (let d = 0; d <= len; d += E) { const x = min(R.length - 1.001, d / S), j = x | 0, k = x - j; out.push([d, ...R[j].map((v, m) => r3(lerp(v, R[j + 1][m], k)))]); } return out;
}
/** The try-out's three, as they were. */
const YARD = (() => {
  const SHOULDER = 3.2, PIPE = { r: 3.7, z0: 27, z1: 37, z2: 46, z3: 56 }, S = { x: 29, z: 29.3, r: 6.4 }, R = 2.6, ROOF = 16.4, G = 2 + LIFTED, z0 = 17, wz = z0 - LIFTED, top = ROOF + LIFTED, E = SHOULDER, turned = (v) => v.map(([d, yaw, ...q]) => [d, yaw - 90, ...q]);
  const twist = (z0, z1, a0) => bend(11, 0, 1, (k) => { const a = a0 + PI * (k - sin(k * TAU) * 0.11); return [PIPE.r * sin(a), top + PIPE.r - PIPE.r * cos(a), z0 + (z1 - z0) * k, -sin(a), cos(a), 0]; });
  return [
    { id: 'yard', w: 1.05, view: [[0, 180, 16, 1], [8, 186, 11, 1.1], [15, 201, -5, 1.2], [20, 203, -13, 1.25], [28, 190, 13, 1.15], [34, 180, 16, 1]], pts: [[0, G, 5, 0, 1, 0], [0, G, 9, 0, 1, 0], ...bend(6, 0, H, (a) => [0, G + R - R * cos(a), wz - R + R * sin(a), 0, cos(a), -sin(a)]), ...bend(6, 0, H, (a) => [0, ROOF - E + (E + LIFTED) * sin(a), z0 + E - (E + LIFTED) * cos(a), 0, sin(a), -cos(a)]), [0, top, 22.4, 0, 1, 0]] },
    { id: 'pipe', w: 1.05, gaps: [[25.4, 27.1]], view: [[0, 180, 16, 1, 1.2], [6, 180, 11, 1.1, 2.2], [15, 180, 3, 1.15, 2.4], [22, 180, -4, 1.15, 2.4], [31, 180, -4, 1.15, 2.4], [38, 180, 3, 1.15, 2.4], [46, 180, 12, 1.05, 2], [52, 180, 16, 1, 1.2]], pts: [[0, top, 22.4, 0, 1, 0], [0, top, 25, 0, 1, 0], ...twist(PIPE.z0, PIPE.z1, 0), ...twist(PIPE.z2, PIPE.z3, PI), [0, top, 57.6, 0, 1, 0], [0, top, 63, 0, 1, 0]] },
    { id: 'stack', w: 1.05, view: [[0, 301, 16, 1], [4, 294, 14, 1.05], [10, 298, 9, 1.15], [24, 376, 6, 1.25], [36, 460, 9, 1.2], [44, 451, 15, 1.05], [50, 450, 16, 1]], pts: [[S.x - 9.6, G, S.z + S.r + 1.5, 0, 1, 0], [S.x - 7, G, S.z + S.r + 1.42, 0, 1, 0.02], [S.x - 4.6, G + 0.3, S.z + S.r + 1.05, 0, 0.92, 0.38], [S.x - 2, G + 1.0, S.z + S.r + 0.45, 0, 0.55, 0.83], ...bend(13, 0.1, PI, (a) => { const r = S.r + LIFTED, k = a / PI; return [S.x + r * sin(a), G + 1.7 + (ROOF - 2 - 1.6) * (k - 0.07 * sin(k * TAU)), S.z + r * cos(a), sin(a), 0, cos(a)]; }), [S.x - 2.6, top + 0.25, S.z - S.r - 0.55, 0, 0.55, -0.83], [S.x - 5.4, top + 0.1, S.z - S.r - 0.95, 0, 0.92, -0.38], [S.x - 8.5, top, S.z - S.r - 1.1, 0, 1, 0], [10.5, top, S.z - S.r - 1.1, 0, 1, 0]] },
  ].map((s) => ({ ...s, view: turned(s.view), pts: steady(s.pts).map((p) => [...mv(p), r3(-p[5]), r3(p[4]), r3(p[3])]) }));
})();
const way = (id, pts, more = {}) => { const p = steady(pts), { aside, wide, hub, ...rest } = more; return { id, w: 1.05, view: lens(p, { aside, wide, hub }), pts: p, ...rest }; }, tank = (id) => TANKS.find((t) => t[0] === id), IN = { x: 0, z: 0, R: HOLE, out: -1, F: 2.2, bank: 6 };
/** pts: [x, y, z, ux, uy, uz], the middle of the strip and which way is up on it; view: where the lens stands, [metres along it, yaw, pitch, how far off, how high over the iron it looks] (js/core/boots.js); need: a flag of the story.
 *  yard, pipe, stack: the first way, over the Post Office to the Arcade, and round the chimney of the Laundry | gas: round the gasometer, up to the press hall | tower: up Head Office from its west wing to the great penny | plug1, plug2: down the Plughole, across the Halfway House's balcony | plugup: up again, the other way round | under1, under2: up a water tank, along the underside of the penny, down the next one */
export const STRIPS = [...YARD,
  way('gas', coil({ x: GAS.x, z: GAS.z, R: GAS.r, from: 118, to: -90, y0: DECK, y1: ROOF, lead: 5, tail: 14, F: 1.6 })),
  { id: 'tower', w: 1.05, view: [[0, 270, 16, 1], [8, 276, 11, 1.1], [15, 291, -5, 1.2], [20, 293, -13, 1.25], [56, 293, -13, 1.25], [64, 280, 13, 1.15], [70, 270, 16, 1]], pts: steady(over({ x0: -24.6, xw: TOWER.x0, z: -62, y0: ROOF, y1: TOWER.y1, E: TOWER.shoulder, x1: -5.2 })) },
  way('plug1', coil({ ...IN, from: -60, to: 164, y0: DECK, y1: HALFWAY.y, a: 'lip', tail: 0 }).concat(bend(5, 164, 180, (a) => near3([sin(a * RAD) * (HOLE - 2.2), HALFWAY.y + LIFTED, cos(a * RAD) * (HOLE - 2.2), 0, 1, 0])).slice(1)), { need: 'mtopping', hub: [0, 0] }),
  way('plug2', bend(5, 180, 196, (a) => near3([sin(a * RAD) * (HOLE - 2.2), HALFWAY.y + LIFTED, cos(a * RAD) * (HOLE - 2.2), 0, 1, 0])).slice(0, -1).concat(coil({ ...IN, from: 196, to: 436, y0: HALFWAY.y, y1: WALK.y, lead: 0, tail: 0 }), bend(4, 436, 446, (a) => near3([sin(a * RAD) * (HOLE - 2.2), WALK.y + LIFTED, cos(a * RAD) * (HOLE - 2.2), 0, 1, 0])).slice(1)), { need: 'mtopping', hub: [0, 0] }),
  way('plugup', bend(4, 196, 184, (a) => near3([sin(a * RAD) * (HOLE - 2.2), WALK.y + LIFTED, cos(a * RAD) * (HOLE - 2.2), 0, 1, 0])).slice(0, -1).concat(coil({ ...IN, from: 184, to: -222, y0: WALK.y, y1: DECK, b: 'lip', lead: 0 })), { need: 'mnay', hub: [0, 0] }),
  way('under1', belly(tank('east'), tank('south'), 1, 330, 330), { wide: 5.5 }), way('under2', belly(tank('west'), tank('cobbler'), -1, 330, 330), { wide: 5.5 }),
];
export const stripOf = (id) => STRIPS.find((s) => s.id === id);
/** A place on a yellow way: k 0..1 along it, side metres to the right, high over it: [x, y, z, ux, uy, uz, tx, tz]. */
export function onWay(id, k, side = 0, high = 0) { const P = stripOf(id).pts, l = P.map((p, i) => (i ? hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1], p[2] - P[i - 1][2]) : 0)); let d = k * l.reduce((a, b) => a + b, 0), i = 1; while (i < P.length - 1 && d > l[i]) d -= l[i++]; const e = clamp(d / (l[i] || 1)), p = P[i - 1].map((v, j) => lerp(v, P[i][j], e)), t = [0, 1, 2].map((j) => (P[i][j] - P[i - 1][j]) / (l[i] || 1)), u = p.slice(3), r = [t[1] * u[2] - t[2] * u[1], t[2] * u[0] - t[0] * u[2], t[0] * u[1] - t[1] * u[0]]; return [0, 1, 2].map((j) => r2(p[j] + r[j] * side + u[j] * high)).concat(u.map(r3), [r3(t[0]), r3(t[2])]); }
/** To pick up on the way: [strip, how far along (0..1), to which side, how high over it]. */
export const PENNIES = [['yard', 0.14, 0, 0], ['yard', 0.27, 0, 0], ['yard', 0.4, -0.5, 0], ['yard', 0.51, 0.5, 0], ['yard', 0.62, -0.5, 0], ['yard', 0.73, 0, 0], ['yard', 0.86, 0, 0],
  ['pipe', 0.04, 0, 0], ['pipe', 0.12, 0, 0], ['pipe', 0.19, 0.4, 0], ['pipe', 0.26, -0.4, 0], ['pipe', 0.33, 0, 0], ['pipe', 0.41, 0, 0], ['pipe', 0.505, 0, 1.0], ['pipe', 0.59, 0, 0], ['pipe', 0.67, 0.4, 0], ['pipe', 0.74, -0.4, 0], ['pipe', 0.81, 0, 0], ['pipe', 0.89, 0, 0], ['pipe', 0.96, 0, 0],
  ['stack', 0.08, 0, 0], ['stack', 0.17, 0, 0], ['stack', 0.27, 0.5, 0], ['stack', 0.36, -0.5, 0], ['stack', 0.45, 0, 1.0], ['stack', 0.54, 0.5, 0], ['stack', 0.63, -0.5, 0], ['stack', 0.72, 0, 0], ['stack', 0.83, 0, 0], ['stack', 0.94, 0, 0],
  ...[['gas', 8], ['tower', 9], ['plug1', 12], ['plug2', 12], ['plugup', 14], ['under1', 14], ['under2', 14]].flatMap(([id, n]) => Array.from({ length: n }, (_, i) => [id, r3((i + 0.8) / (n + 0.6)), [0, 0.45, 0, -0.45][i % 4], i % 5 === 3 ? 0.9 : 0]))];
/** `lamps`: Mrs. Oyler's seven, beside the ways under the city: [strip, how far along, side]. You light one by running past it. */
export const OYLERLAMPS = [['under1', 0.14, 1.5], ['under1', 0.33, 1.5], ['under1', 0.5, -1.5], ['under1', 0.86, 1.5], ['under2', 0.14, -1.5], ['under2', 0.5, 1.5], ['under2', 0.86, -1.5]];
/** Rings of lamps round the wall of the hole: y. */
export const RINGS = [54.6, 48.2, 38.4, 32, 25];

/* ------------------------------------------------------------------ names */
const P3 = (a, y, ry) => ({ x: a[0], z: a[1], y, ry }), st = (a, r, ry) => P3(polar(a, r), RING.y, ry), W = 1.57, N = 3.14, B = OFFICE.y, HA = (id, dz = 1.5, dx = 0, ry = 0) => ({ x: HALLS[id].at[0] + dx, y: HALLS[id].at[1], z: HALLS[id].at[2] + dz, ry }), PG = (dz, dx = 0, ry = N) => ({ x: PAGES.at[0] + dx, y: PAGES.at[1], z: PAGES.at[2] + dz, ry }), stop = (id) => LINE.stops.find((s) => s.id === id).board, mno = (a, ry, r = RING.r) => P3(polar(a, r), RING.y, ry);
/** Named places. y only where it is not the deck or the jetty. ry is the way to face. */
export const PLACES = {
  landing: { x: 2, z: 121, y: JETTY, ry: N }, anne: { x: -22, z: 121, y: 0, ry: 0 }, jetty: { x: 8, z: 118, y: JETTY, ry: 2.6 }, liftFoot: { x: 16, z: 83, y: JETTY, ry: N }, lift: { x: LIFT.x, z: LIFT.z, y: LIFT.y0, ry: N }, liftTop: { x: 16, z: 72.6, ry: -2.6 }, liftWindow: { x: LIFTHOUSE.window[0] - 1, y: LIFTHOUSE.window[1] - 1.4, z: LIFTHOUSE.window[2], ry: W },
  square: { x: 3, z: 62.4, ry: N }, basket: { x: 8, z: 65, ry: -2.6 }, cake: { x: 11.6, z: 41.4, ry: -0.6 }, ladder: { x: -11, z: 45.6, ry: -W }, uncle: { x: -5.6, z: 56.4, ry: 0.9 }, postOffice: { x: -10, z: 32.4, ry: -W }, wayStart: { x: -3, z: 36, ry: -W }, roofJuno: { x: -21.8, z: 38.2, y: ROOF, ry: W }, piano: { x: 34.6, z: 36, ry: W }, topping: { x: 15.4, z: 50, ry: W }, arena: { x: 1.4, z: 35, ry: W }, arenaFoe: { x: 9.2, z: 35, ry: -W },
  yesStreet: stop('yesStreet'), works: stop('works'), headOffice: stop('headOffice'), garden: stop('garden'), ticket: st(0, 95.3, 0), worksGate: { x: 34, z: 4, ry: W }, worksYard: { x: 37, z: 12.6, ry: W }, press: { x: 44, z: 14, ry: -1.9 }, gasFoot: { x: 73, z: 5.4, ry: 0.4 }, officeSquare: { x: 0, z: -40, ry: N }, counting: { x: COUNTDOOR[0], z: -46.6, ry: N }, countingIn: { x: COUNTDOOR[0], z: -48.6, ry: N }, officeLift: { x: 0, z: -47.8, ry: N }, wingRoof: { x: -23, z: -58, y: ROOF, ry: W }, pennyTop: { x: -6.8, z: -58, y: TOWER.y1, ry: 0 },
  photo: { x: 1, z: 30.4, ry: N }, photoMan: { x: 3.4, z: 30, ry: N }, photoIvo: { x: 0.4, z: 24.4, ry: 0 }, plughole: P3(polar(-76, 20.4), DECK, 0.52), plugOut: P3(polar(160, 22.6), DECK, N), halfway: { x: 0, z: -12.4, y: HALFWAY.y, ry: N }, halfwayRoom: { x: 0, z: -19.4, y: HALFWAY.y, ry: N }, oyler: { x: -1.8, z: -24, y: HALFWAY.y, ry: 0.3 }, halfwayBench: { x: 3.4, z: -24.4, y: HALFWAY.y, ry: -0.9 }, plugFoot: { x: 13.6, z: 0, y: WALK.y, ry: W }, upStart: P3(polar(198, HOLE - 2.2), WALK.y, 1.9),
  rose: { x: 30, z: 1, y: 26, ry: W }, chandelier: { x: 33.6, z: 1.4, y: 26, ry: 1.9 }, chandelierSeat: { x: 37, z: 0.5, y: 28.4, ry: -0.4 }, washing: { x: 10, z: -35, y: 28, ry: N }, bertie: { x: 38, z: -23, y: 29, ry: N }, tinkers: { x: -24, z: -29, y: 26.5, ry: -2.4 }, cobbler: { x: -27, z: 26, y: 23, ry: 2.2 }, bignet: { x: -2, z: 38, y: 21.5, ry: 0 }, sleep: { x: -2, z: 41, y: 21.5, ry: 0 }, eastTank: { x: 49.4, z: 3, y: 26, ry: W }, westTank: { x: -46.4, z: 1, y: 25, ry: -W }, southTank: { x: 48.6, z: 40, y: 21, ry: 0.8 }, cobblerTank: { x: -38.6, z: 37.2, y: 23, ry: -0.6 },
  nayDoor: { x: 30, z: 26, y: 20, ry: N }, arenaNay: { x: 26.6, z: 32.4, y: 20, ry: W }, arenaNayFoe: { x: 34.4, z: 32.4, y: 20, ry: -W }, nayFrame: { x: 24.4, z: 25, y: 20, ry: N },
  hall1: HA('hall1'), hall2: HA('hall2'), hall3: HA('hall3'), pages: PG(16), pagesShelf: PG(-9, -6), pagesNew: PG(-12, 7),
  wintergarden: { x: -31, z: 0, ry: -W }, gardenIn: { x: -41, z: 0, ry: -W }, aisle: { x: -58, z: 0, ry: -W }, gardenHero: { x: -61.6, z: 1, ry: -W }, cushion: { x: -69, z: 0, y: DECK + 1.1, ry: W }, bandstand: { x: -73, z: 10, y: DECK + 0.7, ry: 2.2 }, catWindow: { x: -62.6, z: -11.6, ry: -2.2 },
  office: { x: 0, z: -53.4, y: B, ry: N }, officeDoor: { x: 0, z: -52.4, y: B, ry: N }, sterlingDesk: { x: 0, z: -68.6, y: B, ry: 0 }, officeArena: { x: -3.7, z: -60.4, y: B, ry: W }, officeFoe: { x: 3.7, z: -60.4, y: B, ry: -W }, officeJuno: { x: -1.6, z: -57, y: B, ry: N }, officeClem: { x: 1.8, z: -57, y: B, ry: N },
  mnoHero: mno(12.6, -W), mnoClem: mno(11.4, -W, 99), mnoJuno: mno(4.6, 1.3, 95), mnoIvo: mno(3.6, 1.3, 93.6), mnoCat: mno(1, W), mnoSit: mno(7.6, W), mnoTrain: mno(1.4, W), mnoAside: mno(12.6, -W, 97), mnoLens: mno(20.6, -W, 104), ringSafe: mno(15, -W), lastBridge: mno(18, -W),
  tea: { x: -8.6, z: 60, ry: 0.6 }, teaNay: { x: -9.6, z: 61.4, ry: 2.2 }, teaSterling: { x: -7.6, z: 61.4, ry: -2.2 }, overy: { x: 36.4, z: 31.6, ry: -0.9 }, sterlingTea: { x: 2.6, z: -62, y: B, ry: 0.4 }, mroofs: { x: -3, z: 36, ry: -W }, mdrain: P3(polar(-76, 20.4), DECK, 0.52),
};
PLACES.spawn = PLACES.landing; PLACES.certainly = PLACES.square; PLACES.loosechange = PLACES.rose; PLACES.plugTop = PLACES.plughole;
const pl = (n, more) => ({ ...PLACES[n], ...more });
/** Where people are found when no scene has moved them. */
export const NPCS = {
  finch: { x: -7.6, z: 120, y: JETTY, ry: 1.9 }, juno: { x: 8.4, z: 62.4, ry: -2.6 }, ivo: { x: -1.4, z: 65.6, ry: 2.4 }, clemency: { x: 5.6, z: 66.4, ry: -2.9 }, biscuit: { x: 6.6, z: 61.4, ry: -1.8 }, tuppence: { x: LIFT.x + 1, z: LIFT.z - 0.6, y: LIFT.y0, ry: 0.4 }, topping: { x: 16.6, z: 50, ry: -W }, overy: PLACES.overy, inspector: st(3, 93.4, -0.4), blott: { x: -4.6, z: 63.6, ry: 1.2 }, oyler: PLACES.oyler,
  ivoLoose: PLACES.chandelierSeat, nay: { x: 30, z: 25, y: 20, ry: 0 }, bertie: { x: 38, z: -25.6, y: 29, ry: 0 }, bertieMum: { x: 41, z: -25, y: 29, ry: -0.6 }, sterling: PLACES.sterlingDesk, clerk1: { x: 11.4, z: -46.4, ry: -2.6 }, clerk2: { x: -9, z: -44, ry: 2.6 }, buyer1: { x: -30, z: 8.6, ry: 1.3 }, buyer2: { x: 37, z: -4, ry: -1.4 }, buyer3: { x: 27, z: -46, ry: 0.4 }, buyer4: { x: -27, z: 25.4, y: 23, ry: 2.6 }, naySurface: PLACES.teaNay, sterlingOut: PLACES.teaSterling, nonesuch: PLACES.cushion,
};
/** Other people who stand about, [x, y or null for the deck, z, ry]: Certainly, Loose Change. */
export const CROWD = [[-8.4, null, 46.4, 1.9], [-7, null, 47.4, -1.2], [12.6, null, 60.6, -2.2], [14, null, 59.4, -1.2], [-3.4, null, 72, 0.4], [3.6, null, 75, 3], [20.6, null, 62.2, 0.9], [21.8, null, 63.2, -2.2], [40, null, 49, 1.2], [41.2, null, 47.8, -2], [33, null, 22.6, 2.2], [24, null, 14, -2], [56, null, -3, 0.2], [70, null, -2.6, 0.6], [-26, null, 10.4, 1.2], [-25, null, 11.8, -2.4], [-33, null, -5.6, 1.4], [-33.4, null, 5, 1.7], [-12, null, -31, 0.9], [14, null, -33, -0.8], [-20, null, -44, 1], [22, null, -45, -0.6], [-52, null, -26, 0.4], [54, null, -29, 2.6], [-46, null, 21, 2], [2, null, -80, 0.4]];
export const LOOSECROWD = [[30.6, 26, 6, 1], [31.8, 26, 7, -2.2], [43.4, 26, -4.6, -1.2], [41, 26, 6.6, -2.6], [34, 29, -23.4, 0.8], [43, 29, -22.6, -0.9], [5, 28, -38.6, 0.4], [14.6, 28, -34.6, 2.4], [-21, 26.5, -26.4, -2], [-28.4, 26.5, -33.4, 0.6], [-41, 25, -6, 1.2], [-35.4, 25, 2.6, -2.4], [-30, 23, 23.6, 0.4], [-7, 21.5, 44.6, 0.8], [4.6, 21.5, 45, -0.9], [40.4, 20, 27.6, -2.2]];
/** Everybody on Yes Street's platform. They look at the line, and then, politely, at you. */
export const PLATFORM = Array.from({ length: 14 }, (_, i) => { const p = polar(-5 + (i % 7) * 1.5 + (i > 6 ? 0.7 : 0), i > 6 ? 92.6 : 94.4); return [p[0], RING.y, p[1], r2(i % 3 ? 0.5 : -0.4)]; });
/** Once round the fountain; its head is joined on to its tail. */
export const QUEUE = Array.from({ length: 24 }, (_, i) => { const a = i * 15 * RAD, r = 7.4; return [r2(FOUNTAIN.x + sin(a) * r), null, r2(FOUNTAIN.z + cos(a) * r), r2(a + W)]; });
/** `hats`: the post, the cake, the lift that is stuck | `pianos`: 0..4 want one, 5..7 only say yes | `thimbles` | who takes tea and what for | Miss Topping's eight hats, on the pavement. */
export const HATJOBS = [[-66, ROOF, 41, 0.4], [40, ROOF, -40, 0.6], [-20, ROOF, -58, W]], PIANOFOLK = [[-46, null, 52.6, 0.8], [57, null, 30, -1.6], [12.6, 28, -33.4, 0.6], [-28, null, 17, 2.6], [30, null, -36, 0.6], [22, null, 40, -1.2], [-52, null, -52, 0.7], [10, null, -22, 0.4]], THIMBLES = [[23.4, null, 58.6], [-44, null, 17.4], [66, null, -5], [-21, 26.5, -35], [-65, ROOF, 31], [46.4, 26, -1]], HATROW = Array.from({ length: 8 }, (_, i) => [r2(14 + (i % 2) * 0.7), null, r2(45.4 + i * 0.75), -W]);
/** Nonesuch, afterwards: five windowsills [x, y, z, ry], and where you stand still to wait for her. */
export const WINDOWSILLS = [[27, 66.2, 57.3, 0], [-29.5, 66.4, -19.9, 0], [30, 66, -20.5, 0], [40, 67, -31.4, 0], [-54, 66.6, 59.4, -0.74]], WAIT = [[22.4, 59.8, 2.2], [-27, -13.4, 3.14], [28, -14, 3.14], [40, -25.4, 3.14], [-57, 62.8, 2.4]];
/** Her way: from the cushion past you, out of the window, up on to the gutter, along it and round the corner. She does not look round. [x, y, z] */
export const CATPATH = [[-69, 61.1, 0], [-65, 60, -5], [-67, 60, -11], [-69, 60, -17.5], [-62, 69.2, -14.4], [-46, 69.2, -14.4], [-36, ROOF, -20], [-35, ROOF, -34]];
/** Points that are certainly firm ground (js/region.js, `firm`). */
export const FIRM = ['landing', 'square', 'officeSquare', 'worksGate', 'wintergarden'];
/** The five collars: on the Arcade's roof, on Head Office under the great penny, behind the gasometer, on the tinkers' floor, on the big net. [x, z, ry, y] */
export const STONES = [[-69.6, 30.4, 0.6, ROOF], [6.8, -70.6, -0.6, 130], [52, 14, 1.2, null], [-29, -26, 1.8, 26.5], [-9.6, 46, 2.4, 21.5]];
/** Bits of stormglass: [x, z, y]; y null = on the deck. */
export const SHARDS = [[18, 128, JETTY], [-26.6, 53.6, ROOF], [-81, 8, null], [84, 6, null], [-2, -78.6, null], [68, -21, ROOF], [36, -36, ROOF], [0, -48.7, ROOF], [-60, -34, null], [-34, -8, 25], [14.6, -41.6, 28], [64.6, 7.4, 26]];
/** Chests: [x, z, ry, y]. The last three stand behind DOORS. */
export const CHESTS = [[-42, -43.4, 0.5, ROOF], [-9.4, 114, 0.8, JETTY], [42, -29.6, -0.6, 29], [-1.2, -13, 0, WALK.y], [47.6, 36.4, 2.6, ROOF], [-72, -22, -1.9, null], [55.4, 51.6, 0.76, null], [-41.6, 3.4, 1.4, 25]];
/** PLEASE DON'T: small sheds with one door, over chests 5, 6 and 7. ry: where the door looks. */
export const DOORS = [5, 6, 7].map((chest) => ({ chest, x: CHESTS[chest][0], z: CHESTS[chest][1], ry: CHESTS[chest][2], y: CHESTS[chest][3] ?? DECK, half: 1.25, h: 2.8 }));

/* ------------------------------------------------------------------ places to fight: where the two stand */
const near = (cx, cz, r, y0 = -9, y1 = 199) => (x, z, y = 0) => (x - cx) ** 2 + (z - cz) ** 2 < r * r && y > y0 && y < y1, inBox = (x0, x1, z0, z1, y0, y1) => (x, z, y = 0) => x > x0 && x < x1 && z > z0 && z < z1 && y > y0 && y < y1, duel = (id, at, cx, cz, y, ry = W, more = {}) => ({ id, at, mine: [r2(cx - sin(ry) * 3.8), y, r2(cz - cos(ry) * 3.8)], foe: [r2(cx + sin(ry) * 3.8), y, r2(cz + cos(ry) * 3.8)], ...more }), under = (id, r = 11) => { const f = FLOORS.find((q) => q[0] === id), y = f.at(-1); return near(f[1], f[2], r, y - 4, y + 9); };
export const FIGHTS = [
  duel('line', (x, z, y) => abs(hypot(x, z) - RING.r) < 7 && y > 59 && z > 0 && x > -20 && x < 50, ...polar(9, RING.r), RING.y, W, { mine: mnoArr(18), foe: mnoArr(8.6), far: 16 }), duel('square', near(3, 50, 24, 59, 69), 5.3, 35, DECK), duel('landing', near(4, 121, 20, 0, 12), 4, 121, JETTY), duel('pier', near(16, 90, 22, 0, 12), 16, 96, JETTY, N),
  duel('office', inBox(-12, 12, -74, -50, 117, 126), 0, -60.4, B), duel('garden', inBox(-78, -38, -14, 14, 59, 68), -41.8, 0, DECK, 0), duel('wintergarden', near(-29, 0, 9, 59, 69), -28, 0, DECK, 0), duel('headoffice', near(0, -38, 14, 59, 69), 0, -34, DECK), duel('works', near(38, 0, 12, 59, 69), 34, -2, DECK, 0),
  duel('postRoof', inBox(-43, -17, 22, 50, 73, 82), -31.4, 44.6, ROOF), duel('arcadeRoof', inBox(-73.5, -58, 26, 46, 73, 82), -65.7, 36, ROOF, 0), duel('nwRoof', near(-40, -40, 12, 73, 82), -40, -40, ROOF), duel('neRoof', near(40, -40, 12, 73, 82), 40, -40, ROOF), duel('pressRoof', inBox(45, 75, -26, -8, 73, 82), 62, -17, ROOF), duel('arcRoof', near(45, 35, 10, 73, 82), 45, 35, ROOF, W), duel('wing', inBox(-27, -11, -71, -53, 73, 82), -19, -61, ROOF, 0), duel('wing2', inBox(11, 27, -71, -53, 73, 82), 19, -62, ROOF, 0), duel('pennyTop', inBox(-13, 13, -75, -49, 129, 140), 0, -54, 130),
  duel('halfway', inBox(-6, 6, -28, -16, 41, 47), 0, -22.4, HALFWAY.y), duel('nay', under('arenaNay', 15), 30.5, 32.4, 20), duel('rose', under('rose', 15), 37, 6.4, 26), duel('bertie', under('bertie', 10), 38, -24, 29), duel('washing', under('washing', 12), 10, -36, 28), duel('tinkers', under('tinkers', 12), -24, -29, 26.5), duel('west', under('west', 11), -38, -2, 25, 0), duel('cobbler', under('cobbler', 10), -27, 26.6, 23), duel('bignet', under('bignet', 14), -2, 39, 21.5),
  ...Object.entries(HALLS).map(([id, { at: [x, y, z] }]) => duel(id, inBox(x - 8, x + 8, z - 9, 135, y - 12, y + 40), x, z + 5, y, 0)), duel('pages', near(PAGES.at[0], PAGES.at[2], 30, -99, -50), PAGES.at[0], PAGES.at[2] + 8, PAGES.at[1]),
];
function mnoArr(a) { const p = polar(a, RING.r); return [p[0], RING.y, p[1]]; }

/* ------------------------------------------------------------------ who lives where */
/** Who and how strong: js/data/foes.js, MINT. The first that contains you is where you are; y: undefined means the deck. */
export const ZONES = [
  { id: 'counting', name: 'The Counting House', contains: (x, z, y = 0) => y < -46, spawns: FOE.counting || [] },
  { id: 'landing', name: 'The Landing', contains: (x, z, y = DECK) => y < 12, spawns: FOE.landing || [] },
  { id: 'plughole', name: 'The Plughole', contains: (x, z, y = DECK) => y < 58.5 && (hypot(x, z) < 17 || (y > HALFWAY.y - 1 && y < HALFWAY.y + 6 && abs(x) < 7 && z > HALFWAY.room.z0 - 1 && z < 0)), spawns: FOE.plughole || [] },
  { id: 'loosechange', name: 'Loose Change', contains: (x, z, y = DECK) => y < 36, spawns: FOE.loosechange || [] },
  { id: 'undercity', name: 'Under the City', contains: (x, z, y = DECK) => y < 58.5, spawns: FOE.undercity || [] },
  { id: 'roofs', name: 'The High Road', contains: (x, z, y = DECK) => y > 66, spawns: FOE.roofs || [] },
  { id: 'wintergarden', name: 'The Winter Garden', contains: (x, z) => x < -24 && abs(z) < 21, spawns: FOE.wintergarden || [] },
  { id: 'works', name: 'The Works', contains: (x, z) => x > 32 && z > -27 && z < 28, spawns: FOE.works || [] },
  { id: 'certainly', name: 'Certainly', contains: () => true, spawns: FOE.certainly || [] },
];

/* ------------------------------------------------------------------ courses (js/core/race.js): lines of rings, [x, y, z, ry, r] */
const line = (pts, r) => pts.map((p, i) => { const a = pts[max(0, i - 1)], b = pts[min(pts.length - 1, i + 1)]; return [...p.slice(0, 3), r2(atan2(b[0] - a[0], b[2] - a[2])), r]; }), ringOn = (id, ks) => ks.map((k) => onWay(id, k, 0, 1.1).slice(0, 3)), up = 1.3;
/** Across the roofs: up the Post Office, the long gangway over the Winter Garden's doors, round the front of Head Office, the press hall, down on to the roof over Mr. Overy's street. shelves: where you are put for ring i when you have fallen below `floor`: [x, y, z, ry] or a way and metres along it. */
const ROAD = [[-32, 27], [-35, 14], [-35, -8], [-35, -28], [-37, -44], [-24, -57], [-15.4, -49.4], [0, -48.7], [15.4, -49.4], [24, -57], [38, -44.6], [47.6, -34.6], [50, -18], [48.2, -4], [47, 18], [45, 33]];
export const MROOFS = { id: 'mroofs', kind: 'boots', par: 56, floor: 70, start: { x: -3, z: 36, ry: -W }, line: line([...ringOn('yard', [0.3, 0.62, 0.95]), ...ROAD.map(([x, z]) => [x, ROOF + up, z])], 2), shelves: [[-3, DECK, 36, -W], [-3, DECK, 36, -W], [-3, DECK, 36, -W], [-24.4, ROOF, 36, -W], ...ROAD.slice(0, -1).map(([x, z], i) => [x, ROOF, z, r2(atan2(ROAD[i + 1][0] - x, ROAD[i + 1][1] - z))])] };
/** Down the Plughole, through every ring of lamps, over the balcony, to the bottom. */
export const MDRAIN = { id: 'mdrain', kind: 'boots', par: 30, floor: 20, start: { ...PLACES.mdrain }, line: line([...ringOn('plug1', [0.16, 0.32, 0.48, 0.64, 0.8, 0.96]), ...ringOn('plug2', [0.16, 0.32, 0.48, 0.64, 0.8, 0.96])], 1.7), shelves: [[PLACES.mdrain.x, DECK, PLACES.mdrain.z, 0.52], ...[0.12, 0.28, 0.44, 0.6, 0.76].map((k) => ({ strip: 'plug1', d: round(k * 75) })), ...[0.02, 0.12, 0.28, 0.44, 0.6, 0.76].map((k) => ({ strip: 'plug2', d: round(k * 76) }))] };
