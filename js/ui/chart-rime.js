// What the chart has to know about the Rime: how to lay it on a page, what to letter where, and what has been done there so far. chart-rime-ink.js surveys and draws it.
import { ANNE, BOUNDS, FOG, PLOTS, RINK, SHIPS, SQUARE, STAIR, TOWN } from '../rime/layout.js';
import { chartSheet, coinSheet, survey, washes } from './chart-rime-ink.js';
import { BLUEICE, GREYICE, PANE, PANELESS, WHITEICE } from './chart-rime-pics.js';
import { CHARTS } from './charts.js';

/** Names on the chart: as in chart-isle.js. */
const LABELS = [
  { text: 'Muffle', kind: 'place', far: true, at: [SQUARE.x, SQUARE.z], n: [[-114, 56], [-116, 40], [-66, 88]], e: [[-113, 44], [-112, 52], [-20, 60]] },
  { text: 'Tenpenny', kind: 'place', far: true, at: [TOWN.square.x, -58], n: [[66, -33], [112, -52], [22, -44]], e: [[24, -56], [116, -56], [66, -30]] },
  { text: 'Old Nod', kind: 'place', far: true, at: [-30, -78], n: [[-34, -76], [-60, -84], [-10, -60]], e: [[-40, -76], [-12, -80], [-62, -78]], paper: true },
  { text: 'The Long White', short: 'The Long|White', kind: 'place', far: true, at: [-2, 14], n: [[4, 0], [30, 64], [-4, 60]], e: [[22, 6], [44, 2], [-14, 10]] },
  { text: 'Three Chimneys', short: 'Three|Chimneys', kind: 'place', far: true, at: [14, 42], n: [[14, 54], [18, 58], [-6, 60]], e: [[-2, 44], [30, 42], [14, 62]] },
  { text: 'The Stuck Stair', short: 'The Stuck|Stair', kind: 'place', far: true, at: [STAIR.x, STAIR.z], n: [[78, 71], [84, 58], [44, 66]], e: [[80, 50], [52, 52], [52, 44]] },
  { text: 'The Beacon Firs', short: 'The Beacon|Firs', kind: 'place', far: true, at: [94, 16], n: [[92, 4], [90, 48], [94, -18]], e: [[106, 16], [82, 4], [106, -20]] },
  { text: 'The Rink', kind: 'small', near: 1.500, at: [RINK.x, RINK.z] }, { text: 'The wall', kind: 'small', near: 1.800, at: [-34, -8] }, { text: 'The Two Crags', kind: 'small', near: 1.600, at: [60, -100] }, { text: 'Honest Penny & Co.', kind: 'small', near: 1.600, at: [PLOTS[0].x, PLOTS[0].z] }, { text: 'Orrin’s roof', kind: 'small', near: 2.200, at: [78, -69] },
  { text: 'The Patient Anne', kind: 'small', near: 1.400, at: [ANNE.x, ANNE.z] }, { text: 'The great stove', kind: 'small', near: 2, at: [SQUARE.x, SQUARE.z] }, { text: 'The fog', kind: 'water', far: true, at: [FOG.x, FOG.z], n: [[118, 0], [118, 30]], e: [[120, 0], [120, 34]] }, { text: 'The Cold Store', kind: 'small', near: 1.400, at: [-4, -88], when: (f) => f.rin || f.rstore },
  ...SHIPS.map((s) => ({ text: s.name, kind: 'small', near: 1.600, at: [s.x, s.z] })),
];
const ONE = ['one', 'two', 'three', 'four', 'five'];
/** Out of bed: the land says so itself, and until it does, the story does. */
const up = (G, f) => (typeof G.world?.hill === 'string' ? G.world.hill === 'up' : !!f.rclem && !f.rwindow);

export const rime = CHARTS.rime = {
  id: 'rime', name: 'The Rime', whole: 'The whole Rime', bounds: BOUNDS, labels: LABELS, survey, washes, chartSheet, coinSheet, coin: { cx: -1, cz: -9, w: 300, h: 262 }, pics: { pane: PANE, paneless: PANELESS, iceblue: BLUEICE, icewhite: WHITEICE, icegrey: GREYICE },
  /** The two ways of laying it on a page: which way round, and the ground to show (x0, x1, z0, z1). */
  views: [[0, [-132, 128, -132, 112]], [-Math.PI / 2, [-132, 130, -131, 112]]], rose: () => [-117, 94],
  passed: { rland: ['muffle'], rskate: ['rink'], rwhite: ['longwhite', 'chimneys'], rpenny: ['tenpenny'], rhill: ['ears', 'nod'] }, inCave: () => false, blankOn: 'rland',
  finds: {
    stone: { kind: 'pane', of: 5, many: 'frost panes', found: (i) => `Frost pane ${ONE[i]}, read`, not: 'A window, standing in the snow' },
    shard: { kind: 'shard', of: 12, many: 'shards', found: () => 'Shard, found', not: 'Something glints here' }, chest: { kind: 'chest', of: 8, many: 'chests', found: () => 'Chest, opened', not: 'A chest, still shut' },
  },
  hush: () => [], beyond: () => '#122c3f',
  /** What changes on the ground itself, so that it is drawn again when it does. high: Old Nod is out of bed; told: you have been in the Cold Store; lit: the windows are open. */
  state(G) { const f = G.state.flags || {}, firs = !!f.rfirsLit; return { high: up(G, f), open: !!f.rsunni, lit: !!f.rwindow, told: !!(f.rin || f.rstore), firs, run: !!(f.rride || f.rhill), met: !!f.rclem, wires: Array(+firs + 2 * !!f.rsunni + 4 * !!f.rclem) }; },
  options(G) { return this.state(G); },
  /** More lines for the key, and here they come before all the others: which ice holds. Each line of the rhyme stands there as soon as you may know it. */
  signsFirst: true, signs(G) { const f = G.state.flags || {}, all = !!f.rwhite; return [['iceblue', f.rbox || f.rskate ? 'Blue: go on through' : 'Blue ice', 1.900, 38], ['icewhite', all || f.rchim3 ? 'White: hold tight' : 'White ice', 1.900, 38], ['icegrey', all || f.rstair ? 'Grey: keep away' : 'Grey ice', 1.900, 38]]; },
  soft: (V) => [[-104, 28, -30, 80, 0.03], [36, -80, 98, -46, 0.05], [44, -112, 78, -76, 0.06], [2, 32, 26, 52, 0.02]].map(([x0, z0, x1, z1, q]) => { const a = V.at(x0, z0), b = V.at(x1, z1); return [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1]), q]; }),
  about: 'Chart of the Rime: a frozen sea. Muffle in the south-west, deep in snow, where Tansy Cobb mends omens by the great stove. East of its ice wall the Long White, with Three Chimneys, the Stuck Stair and the Beacon Firs. All along the north lies Old Nod, a long white hill, with Tenpenny between its arms.',
};
