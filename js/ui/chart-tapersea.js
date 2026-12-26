// What the chart has to know about Tapersea: how to lay it on a page, what to letter where, how high the water stands, and what has been done there so far. chart-tapersea-ink.js surveys and draws it.
import { BOUNDS, CANDLE, CHAPEL, DRAIN, EASTGATE, EXCHANGE, GATEHOUSE, LANDING, OFFICE, PLACES, PLOTS, SQUARE, WHEELS, WIRES } from '../tapersea/layout.js';
import { chartSheet, coinSheet, survey, washes } from './chart-tapersea-ink.js';
import { BRASS, INK } from './chart-ink.js';
import { PLAQUE, PLAQUELESS, SLUICE } from './chart-tapersea-pics.js';
import { CHARTS } from './charts.js';

const plot = (id) => { const p = PLOTS.find((q) => q.id === id); return [p.x, p.z]; };
/** Names on the chart: as in chart-isle.js. */
const LABELS = [
  { text: 'The Long Candle', short: 'The Long|Candle', kind: 'place', far: true, at: [CANDLE.x, CANDLE.z], n: [[92, 46], [86, 50], [94, -14]], e: [[88, 48], [82, 52], [90, -18]] },
  { text: 'Candle Square', short: 'Candle|Square', kind: 'place', at: [SQUARE.x, SQUARE.z], n: [[-12, 40], [-6, 41]], e: [[-10, 38], [-16, 36]] },
  { text: 'The Office of Lights', short: 'The Office|of Lights', kind: 'place', far: true, at: [OFFICE.x, OFFICE.z], n: [[-98, 14], [-92, 34], [-96, 2]], e: [[-92, 18], [-60, 52], [-100, 10]] },
  { text: 'The Drain', kind: 'place', far: true, at: [DRAIN.x, DRAIN.z], n: [[72, -46], [90, -56], [68, -88]], e: [[64, -44], [86, -62]] },
  { text: 'Eelgate Stairs', short: 'Eelgate|Stairs', kind: 'place', far: true, at: [LANDING.x, LANDING.z], n: [[14, 84], [18, 82], [-38, 84]], e: [[8, 86], [-14, 88], [14, 82]] },
  { text: 'The Low Reeds', short: 'The Low|Reeds', kind: 'zone', far: true, at: [-70, -30], n: [[-88, -28], [-70, -36], [82, -40]], e: [[-84, -30], [-72, -38], [-96, -30]] },
  { text: 'The Deep Fen', short: 'The Deep|Fen', kind: 'zone', far: true, at: [-10, -80], n: [[-52, -84], [10, -86], [-6, -82]], e: [[-54, -84], [-8, -84], [8, -88]] },
  { text: 'The Drowned Chapel', short: 'The Drowned|Chapel', kind: 'small', near: 1.2, at: [CHAPEL.x, CHAPEL.z] },
  // a name somebody rubbed out of the paper, nobody can say when. Tell the Candle its story, and you can put it back yourself
  { text: 'The Nightcoat’s|Hem', kind: 'water', far: true, at: [84, 66], n: [[84, 72], [92, 66]], e: [[88, 72], [94, 74], [74, 74]], rubbed: (f) => !f.wtell, hand: (f) => f.wtell },
  { text: 'The Sound', kind: 'water', far: true, at: [-60, 86], n: [[-74, 84], [-90, 80]], e: [[-78, 84], [-92, 80]] },
  { text: 'The Fleet', kind: 'water', near: 1.3, at: [34, -28], n: [[72, -27]], e: [[80, -28]] }, { text: 'The Broad', kind: 'water', near: 1.3, at: [38, -74] },
  { text: 'Wire Exchange', short: 'Wire|Exchange', kind: 'small', near: 1.6, at: [EXCHANGE.x, EXCHANGE.z] }, { text: 'The Sleepless Arms', short: 'The Sleepless|Arms', kind: 'small', near: 1.6, at: plot('inn') }, { text: 'Jory’s loft', kind: 'small', near: 1.6, at: plot('loft') }, { text: 'Eelrow', kind: 'small', near: 1.6, at: [PLACES.eelrow.x, PLACES.eelrow.z] },
  { text: 'The Reedgate', kind: 'small', near: 1.6, at: [GATEHOUSE.x, GATEHOUSE.z] }, { text: 'The Eastgate', kind: 'small', near: 1.6, at: [EASTGATE.x, EASTGATE.z] }, { text: 'The punt', kind: 'small', near: 1.8, at: [PLACES.punt.x, PLACES.punt.z] }, ...WHEELS.map((w, i) => ({ text: ['First wheel', 'Second wheel', 'Third wheel'][i], kind: 'small', near: 1.5, at: [w.x, w.z] })),
];
const ONE = ['one', 'two', 'three', 'four', 'five'];

export const tapersea = CHARTS.tapersea = {
  id: 'tapersea', name: 'Tapersea', whole: 'Whole city', bounds: BOUNDS, labels: LABELS, survey, washes, chartSheet, coinSheet, coin: { cx: 1, cz: 0, w: 290, h: 228 }, pics: { plaque: PLAQUE, plaqueless: PLAQUELESS, high: SLUICE(true), low: SLUICE(false), wire: [['M-5-4.500C-2-.5 2 .5 5.500-1', null, 1.500, INK], ['M-6.500-4.500A1.500 1.500 0 1 1-3.500-4.500 1.500 1.500 0 1 1-6.500-4.500Z', BRASS, 1], ['M4-1A1.500 1.500 0 1 1 7-1 1.500 1.500 0 1 1 4-1Z', '#f3f0e2', 1]] },
  /** The two ways of laying it on a page: which way round, and the ground to show (x0, x1, z0, z1). The turned one leaves room over the Long Candle for its flame. */
  views: [[0, [-124, 126, -96, 95]], [-Math.PI / 2, [-124, 144, -96, 95]]], rose: (turned) => (turned ? [-106, 58] : [-106, 62]),
  passed: { wland: ['eelgate'], wcity: ['square', 'city'], wfen: ['reeds'], wcal: ['drain'], wkeeper: ['candle'] }, inCave: () => false, blankOn: 'wland',
  finds: {
    stone: { kind: 'plaque', of: 5, many: 'plaques', found: (i) => `Worn plaque ${ONE[i]}, read`, not: 'A worn paving stone' },
    shard: { kind: 'shard', of: 12, many: 'shards', found: () => 'Shard, found', not: 'Something glints here' }, chest: { kind: 'chest', of: 8, many: 'chests', found: () => 'Chest, opened', not: 'A chest, still shut' },
  },
  hush: (f) => ['registrar', 'hollis', 'clerk', ...(f.wend ? [] : ['sable', 'caldis', 'marnie'])], beyond: (p) => (p.z < -9 ? '#cfd8b0' : '#e4f3ef'),
  /** What changes on the ground itself, so that it is drawn again when it does: the height of the fen, the ropes, the lamp. */
  state(G) { const f = G.state.flags || {}, w = G.world || {}; return { high: (G.here?.water ?? 0) > 0.5, lit: w.beaconLit ?? !(f.wboss && !f.wtell), told: !!f.wtell, wires: f.whook ? (w.wires || WIRES).filter((q) => !q.need || f[q.need]) : null }; },
  options(G) { const f = G.state.flags || {}; return { ...this.state(G), fen: !!f.woffice, open: !!f.wcal, wind: f.cloak ? G.world?.updrafts : null }; },
  /** More lines for the key under the map: the ropes, and how high the water is. */
  signs(G) { const s = this.state(G), f = G.state.flags || {}; return [s.wires && ['wire', 'Wire', 3, 30], f.wfen && [s.high ? 'high' : 'low', `${s.high ? 'High' : 'Low'} water`, 2.4, 40]].filter(Boolean); },
  soft: (V) => { const at = ([x, z, a, up, dn, c]) => { const [X, Y] = V.at(x, z), q = V.k / 1.4; return [X - a * q, Y - up * q, X + a * q, Y + dn * q, c]; }; return [[CANDLE.core.x, CANDLE.core.z, 18, 62, 4, 0.05], [CANDLE.x, CANDLE.z, 34, 32, 34, 0.03], [DRAIN.x, DRAIN.z, 16, 26, 10, 0.05], [CHAPEL.x, CHAPEL.z, 12, 24, 10, 0.03], [OFFICE.x, OFFICE.z, V.s ? 28 : 16, 34, 28, 0.03], [LANDING.x - 8, LANDING.z + 3, 16, 22, 6, 0.03], ...PLOTS.map((p) => [p.x, p.z, 6, 11, 6, 0.012])].map(at); },
  about: 'Plan of Tapersea: Eelgate Stairs in the south, Candle Square in the middle of the city, the long grey Office of Lights in the west, the Reedgate in the north wall and behind it the Low Reeds, the Drain out in the fen in the north-east, and the Long Candle in its lagoon in the east.',
};
