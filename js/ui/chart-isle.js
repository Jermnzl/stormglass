// What the chart has to know about Gannet's Rest: how to lay it on a page, what to letter where, and what has been done there so far. chart-land.js surveys it, chart-ink.js draws it.
import { ARENA, BELLYARD, BOUNDS, GATE, JETTY, NEEDLE, SEAROCKS, SHRINE, SQUARE, WRECK } from '../world/layout.js';
import { survey } from './chart-land.js';
import { chartSheet, coinSheet, washes } from './chart-ink.js';

/** Names on the chart. `at` is the thing itself; `spots` are good places to letter it, best first, for a chart that is north up (n) or turned (e). | starts a new line. */
const LABELS = [
  { text: 'Saltlight', kind: 'place', far: true, at: [ARENA.x + 8, ARENA.z], n: [[117, 26], [112, -40]], e: [[117, 45], [116, 55], [131, 42], [100, 54]] },
  { text: 'Lowbell', kind: 'place', far: true, at: [SQUARE.x, SQUARE.z], n: [[-127, -42], [-116, -50]], e: [[-143, 6], [-128, -52]] },
  { text: 'The Marguerite Dray', short: 'The Marguerite|Dray', kind: 'place', at: [WRECK.x, WRECK.z], n: [[14, 73], [26, 73]], e: [[44, 54], [2, 56]], when: (f) => f.juno1 },
  { text: 'The Listening Stones', short: 'The Listening|Stones', kind: 'place', far: true, at: [SHRINE.x, SHRINE.z], n: [[44, -64], [56, -64]], e: [[88, -70], [80, -70], [34, -66]] },
  { text: 'The Undertone', kind: 'zone', at: [76, 1], n: [[88, 20], [100, 34]], e: [[90, 32], [66, 44]], when: (f, c) => c.cave, hidden: true },
  { text: 'Thrift Meadows', short: 'Thrift|Meadows', kind: 'zone', at: [-6, -26], n: [[-4, -32], [6, -8]], e: [[-14, -31], [18, -6]] },
  { text: 'The Wrackline', short: 'The|Wrackline', kind: 'zone', at: [-34, 48], n: [[-38, 72], [-34, 50]], e: [[-40, 50], [-10, 62]] },
  { text: 'The Low Strand', short: 'The Low|Strand', kind: 'zone', at: [76, 32], n: [[98, 48], [84, 56]], e: [[66, 62], [74, 40]] },
  { text: 'The Lull’s Water', short: 'The Lull’s|Water', kind: 'water', far: true, at: [-66, 68], n: [[-43, 75], [-110, 74]], e: [[-67, 66], [-52, 78], [-116, 78]], rubbed: (f) => f.forgot && !f.vtell, hand: (f) => f.vtell },   // rubbed out with everything else, until somebody tells it again
  { text: 'Forty Nets Deep', short: 'Forty|Nets|Deep', kind: 'water', far: true, at: [-64, -74], n: [[-84, -74], [-14, -72]], e: [[-66, -76], [22, -76], [-24, -76]] },
  { text: 'Bell-yard', kind: 'small', near: 1.8, at: [BELLYARD.x, BELLYARD.z] }, { text: 'Town gate', kind: 'small', near: 1.8, at: [GATE.x, GATE.z] }, { text: 'The jetty', kind: 'small', near: 1.8, at: [JETTY.x, JETTY.z1 - 3] }, { text: 'The needle', kind: 'small', near: 1.8, at: [NEEDLE.x, NEEDLE.z] },
];
const ONE = ['one', 'two', 'three', 'four', 'five'];

export const isle = {
  id: 'isle', name: 'Gannet’s Rest', whole: 'Whole island', bounds: BOUNDS, labels: LABELS, survey, washes, chartSheet, coinSheet, coin: { cx: 1, cz: -7, w: 330, h: 226 },
  /** The two ways of laying it on a page: which way round, and the ground to show (x0, x1, z0, z1). The turned one leaves room over Saltlight for the tower. */
  views: [[0, [-139, 143, -94, 83]], [-Math.PI / 2, [-146, 160, -91, 83]]], rose: (turned) => (turned ? [122, -62] : [118, -62]),
  /** What each beat of the story has already walked you through, for saves from before the chart kept count. */
  passed: { start: ['lowbell'], cloak: ['wrackline'], sable: ['shrine', 'meadow'], metMaro: ['saltlight'], maro: ['saltlight'], granBell: ['strand'] }, inCave: (f) => !!(f.granBell || f.errandDone), blankOn: 'start',
  finds: {
    stone: { kind: 'stone', of: 5, many: 'stones', found: (i) => `Stone ${ONE[i]}, read`, not: 'A stone, not yet read', blank: (i, f) => i === 4 && f.forgot && 'A stone with nothing on it' },
    shard: { kind: 'shard', of: 12, many: 'shards', found: () => 'Shard, found', not: 'Something glints here' }, chest: { kind: 'chest', of: 8, many: 'chests', found: () => 'Chest, opened', not: 'A chest, still shut' },
  },
  hush: () => ['sable', 'caldis'],                                    // people who would rather not be found
  options(G, c) { const f = G.state.flags || {}, boats = []; G.world?.group?.children?.forEach((o) => { if (o.name === 'boat') boats.push({ x: o.position.x, z: o.position.z, big: boats.length > 0 }); }); return { open: !!f.juno1, lit: !!f.forgot, gone: !!f.forgot, cave: c.cave, wind: f.cloak ? G.world?.updrafts : null, boats }; },
  /** Drawings a name had better not lie on: boxes on the page, and how much it minds. */
  soft: (V) => [[124.5, -9, 9, 60, 0], [WRECK.x, WRECK.z + (V.s ? 7 : 2), 36, 26, 4], [SHRINE.x, SHRINE.z, 20, 22, 14], [GATE.x, GATE.z, 14, 16, 2]].map(([x, y, a, up, dn]) => { const [X, Y] = V.at(x, y), q = (V.k / 1.9) ** 0.77; return [X - a * q, Y - up * q, X + a * q, Y + dn * q, 0.035]; }).concat([[JETTY.x - 11, 43, JETTY.x + 8, JETTY.z1]].map(([x0, z0, x1, z1]) => { const [a, b] = V.at(x0, z0), [c2, d] = V.at(x1, z1); return [Math.min(a, c2), Math.min(b, d), Math.max(a, c2), Math.max(b, d), 0.035]; }), SEAROCKS.map(([x, z, r]) => { const [X, Y] = V.at(x, z), q = r * V.k + 3; return [X - q, Y - q, X + q, Y + q * 0.6, 0.014]; })),
  about: 'Chart of Gannet’s Rest: Lowbell in the west, the beach called the Wrackline along the south, high meadows in the north, and Saltlight on its own rock in the east.',
};
