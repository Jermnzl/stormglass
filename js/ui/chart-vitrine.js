// What the chart has to know about the Vitrine: how to lay it on a page, what to letter where, and what has been done there so far. chart-sands.js surveys it, chart-sands-ink.js draws it.
import { ARENA, BOUNDS, CUT, JETTY, KILN, LAMP, MESA, PLACES, POOL, PRACTICE, SLIPWAY, SQUARE, TOPMAST } from '../vitrine/layout.js';
import { HOUSES } from '../vitrine/plots.js';
import { survey } from './chart-sands.js';
import { WINDOW, WINDOWLESS, chartSheet, coinSheet, washes } from './chart-sands-ink.js';
import { CHARTS } from './charts.js';

const mid = CUT[Math.floor(CUT.length / 2)];
/** Names on the chart: as in chart-isle.js. */
const LABELS = [
  { text: 'The Burning Glass', short: 'The Burning|Glass', kind: 'place', far: true, at: [MESA.x, MESA.z], n: [[104, 34], [100, 38], [92, -18]], e: [[122, 46], [112, 50], [104, 48], [124, -42]] },
  { text: 'Drydock', kind: 'place', far: true, at: [SQUARE.x, SQUARE.z], n: [[-74, 28], [-74, -40]], e: [[-72, 46], [-74, -52], [-98, 40]] },
  { text: 'The Kiln', kind: 'place', far: true, at: [KILN.x, KILN.z], n: [[112, -66], [54, -82]], e: [[104, -64], [60, -82], [98, -50]] },
  { text: 'Far Landing', kind: 'place', far: true, at: [PLACES.spawn.x, PLACES.spawn.z], n: [[-100, 40], [-98, 10]], e: [[-112, 56], [-108, -10], [-122, 62]] },
  { text: 'The Slipsands', short: 'The|Slipsands', kind: 'zone', far: true, at: [-6, 0], n: [[-6, 2], [-24, -44], [26, 22]], e: [[-14, 0], [8, 10], [-30, -40]] },
  { text: 'Echo Cut', short: 'Echo|Cut', kind: 'zone', far: true, at: mid, n: [[30, -54], [64, -34]], e: [[40, -72], [62, -26], [30, -58]] },
  { text: 'The Old Sea Bed', short: 'The Old|Sea Bed', kind: 'zone', at: [-86, 52], n: [[-84, 62], [-84, -66]], e: [[-84, 66], [-86, -66]] },
  { text: 'The Mirage', short: 'The|Mirage', kind: 'zone', at: [POOL.x, POOL.z], n: [[44, 80], [2, 82]], e: [[36, 74], [8, 78]] },
  // whoever gave this bay its name, that name has been rubbed out of the paper, and nobody can say when. Read the first Keeper's book, and you can put it back yourself.
  { text: 'The Tidewife’s Bay', short: 'The Tidewife’s|Bay', kind: 'water', far: true, at: [8, 60], n: [[2, 70], [-10, -64], [60, 66]], e: [[10, 58], [8, -66], [30, 56]], rubbed: (f) => !f.vroom, hand: (f) => f.vroom },
  { text: 'The slipway', kind: 'small', near: 1.8, at: [SLIPWAY.x, SLIPWAY.z] }, { text: 'The jetty', kind: 'small', near: 1.8, at: [(JETTY.x0 + JETTY.x1) / 2, JETTY.z] }, { text: 'Topmast', kind: 'small', near: 1.5, at: [TOPMAST.x, TOPMAST.z] }, { text: 'Boatyard', kind: 'small', near: 1.8, at: [PLACES.boatyard.x, PLACES.boatyard.z] }, { text: 'Practice dune', kind: 'small', near: 2.2, at: [(PRACTICE.top[0] + PRACTICE.end[0]) / 2, (PRACTICE.top[1] + PRACTICE.end[1]) / 2] },
];
const ONE = ['one', 'two', 'three', 'four', 'five'];

export const vitrine = CHARTS.vitrine = {
  pics: { window: WINDOW, windowless: WINDOWLESS },
  id: 'vitrine', name: 'The Vitrine', whole: 'Whole desert', bounds: BOUNDS, labels: LABELS, survey, washes, chartSheet, coinSheet, coin: { cx: 0, cz: 0, w: 290, h: 222 },
  /** The two ways of laying it on a page: which way round, and the ground to show (x0, x1, z0, z1). The turned one leaves room over the Burning Glass for its lens. */
  views: [[0, [-143, 131, -96, 96]], [-Math.PI / 2, [-143, 152, -95, 95]]], rose: (turned) => (turned ? [-124, -24] : [-126, -74]),
  passed: { vland: ['landing'], vtown: ['drydock', 'seabed'], vposy: ['slipsands'], vkiln: ['cut', 'kiln'], vkeeper: ['glass'] }, inCave: () => false, blankOn: 'vland',
  finds: {
    stone: { kind: 'window', of: 5, many: 'windows', found: (i) => `Old window ${ONE[i]}, looked at`, not: 'An old window' },
    shard: { kind: 'shard', of: 12, many: 'shards', found: () => 'Shard, found', not: 'Something glints here' }, chest: { kind: 'chest', of: 8, many: 'chests', found: () => 'Chest, opened', not: 'A chest, still shut' },
  },
  hush: (f) => (f.vend ? ['rhona'] : ['sable', 'rhona']), /** What lies past the edge of the corner chart: the sea in the west, and no end of sand everywhere else. */ beyond: (p) => (p.x < -96 ? '#d9efea' : '#f2dfc0'),
  options(G) { const f = G.state.flags || {}, w = G.world || {}; return { open: !!f.vjuno, lit: w.beaconLit ?? !(f.vharrow && !f.vtell), told: !!f.vtell, hot: !f.vkiln, wind: w.updrafts, houses: w.layout?.HOUSES || HOUSES, wrecks: w.layout?.WRECKS || [], spires: w.layout?.SPIRES || [] }; },
  soft: (V) => [[LAMP.x, LAMP.z, 13, 40, 0], [KILN.x, KILN.z, 11, 22, 2], [TOPMAST.x, TOPMAST.z, 7, 18, 2], [SLIPWAY.x, SLIPWAY.z, 9, 16, 2], [JETTY.x1 - 4, JETTY.z + 3, 11, 16, 4]].map(([x, y, a, up, dn]) => { const [X, Y] = V.at(x, y), q = (V.k / 1.9) ** 0.77 * 1.4; return [X - a * q, Y - up * q, X + a * q, Y + dn * q, 0.035]; }).concat([[ARENA.x, ARENA.z, ARENA.r], [SQUARE.x, SQUARE.z, 24], [POOL.x, POOL.z, POOL.r]].map(([x, z, r]) => { const [X, Y] = V.at(x, z), q = r * V.k + 2; return [X - q, Y - q, X + q, Y + q, 0.03]; })),
  about: 'Chart of the Vitrine: the sea and Far Landing in the west, the town of Drydock on the old sea bed, dunes called the Slipsands in the middle, the Kiln in the north-east, and the Burning Glass on its rock in the east. Under it, in pencil, is the bay that was here before.',
};
