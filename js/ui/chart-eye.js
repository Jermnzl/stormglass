// What the chart has to know about the Eye: how to lay it on a page, what to letter where, which winds blow, and what has been done there so far. chart-eye-ink.js surveys and draws it.
import { BOUNDS, HOUSES, ISLANDS, LAMP, PERCH, SHIPS, WINDS } from '../eye/layout.js';
import { UPFALL, chartSheet, coinSheet, survey, washes } from './chart-eye-ink.js';
import { GUST, SONG, SONGLESS } from './chart-eye-pics.js';
import { CHARTS } from './charts.js';

const house = (id) => { const h = HOUSES.find((q) => q.id === id); return [h.x, h.z]; }, ship = (id) => { const s = SHIPS.find((q) => q.id === id); return { text: s.name, kind: 'small', near: 1.6, at: [s.x, s.z] }; };
/** Names on the chart: as in chart-isle.js. */
const LABELS = [
  { text: 'First Light', short: 'First|Light', kind: 'place', far: true, at: [LAMP.x, LAMP.z], n: [[104, -92], [86, -108], [106, -84]], e: [[88, -58], [104, -84], [98, -52]] },
  { text: 'Hush', kind: 'place', far: true, at: [-4, 48], n: [[-4, 22], [22, 66], [-30, 28]], e: [[24, 32], [-22, 26], [28, 60]] },
  { text: 'The Hanging Fleet', short: 'The Hanging|Fleet', kind: 'place', far: true, at: [-86, 8], n: [[-88, -40], [-84, 44], [-62, 24]], e: [[-62, -36], [-124, 0], [-58, 26]] },
  { text: 'The Standing Lightning', short: 'The Standing|Lightning', kind: 'place', far: true, at: [78, 26], n: [[80, 54], [84, -6], [92, 58]], e: [[104, 22], [100, 34], [52, 40]] },
  { text: 'The Paper Wood', short: 'The Paper|Wood', kind: 'place', far: true, at: [-42, -50], n: [[-40, -84], [-56, -26], [-62, -84]], e: [[-22, -72], [-66, -52], [-70, -66]] },
  { text: 'The Bridge of Names', short: 'The Bridge|of Names', kind: 'place', far: true, at: [38, -45], n: [[28, -70], [36, -16], [22, -4]], e: [[30, -76], [18, -62], [44, -18]] },
  { text: 'The Wreck', short: 'The|Wreck', kind: 'place', far: true, at: [3, 93], n: [[46, 98], [-26, 84], [40, 92]], e: [[30, 90], [-20, 86], [36, 84]] },
  { text: 'The Long Storm', short: 'The Long|Storm', kind: 'water', far: true, at: [0, -108], n: [[-6, -112], [-70, -104], [10, -108]], e: [[2, -108], [60, -112], [-60, -106]], paper: true },
  { text: 'The Great Upfall', short: 'The Great|Upfall', kind: 'small', near: 1.4, at: [11, 5] }, { text: 'Isk’s Perch', kind: 'small', near: 1.4, at: [PERCH.x, PERCH.z] }, { text: 'Nan’s', kind: 'small', near: 1.8, at: house('nan') }, { text: 'Peggy’s', kind: 'small', near: 2, at: house('peggy') }, { text: 'Tam’s pond', kind: 'small', near: 2, at: [15, 49] }, ...SHIPS.map((s) => ship(s.id)),
  ...ISLANDS.filter((i) => i.islet).map((i) => ({ text: 'The ' + i.id[0].toUpperCase() + i.id.slice(1), kind: 'small', near: 1.8, at: [i.lobes[0][0], i.lobes[0][1]] })),
];
let asleep = false;                                                                       // past the sheet there is only storm, or a quiet sky
const ONE = ['one', 'two', 'three', 'four', 'five'];

export const eye = CHARTS.eye = {
  id: 'eye', name: 'The Eye', whole: 'The whole Eye', aloft: true, bounds: BOUNDS, labels: LABELS, survey, washes, chartSheet, coinSheet, coin: { cx: 0, cz: -5, w: 300, h: 262 }, pics: { song: SONG, songless: SONGLESS, gust: GUST, upfall: UPFALL },
  /** The two ways of laying it on a page: which way round, and the ground to show (x0, x1, z0, z1). The turned one leaves room over First Light and the lightning for what stands up there. */
  views: [[0, [-140, 140, -124, 112]], [-Math.PI / 2, [-134, 142, -120, 113]]], rose: (turned) => (turned ? [-118, 88] : [-119, 88]),
  passed: { hland: ['wreck'], hhush: ['hush'], hjuno: ['fleet'], hpages: ['strikes', 'paperwood'], hcal: ['bridge'], hname: ['lamp'] }, inCave: () => false, blankOn: 'hland',
  finds: {
    stone: { kind: 'song', of: 5, many: 'songs', found: (i) => `Old song ${ONE[i]}, heard`, not: 'A stone that hums to itself' },
    shard: { kind: 'shard', of: 12, many: 'shards', found: () => 'Shard, found', not: 'Something glints here' }, chest: { kind: 'chest', of: 8, many: 'chests', found: () => 'Chest, opened', not: 'A chest, still shut' },
  },
  hush: (f) => ['registrar', ...(f.hcal ? [] : ['caldis'])], beyond: () => (asleep ? '#dfe9ee' : '#3a4663'),
  /** What changes on the ground itself, so that it is drawn again when it does. high: the storm no longer stands round the Bridge; wires: the roads of wind that blow, once you have the kite. */
  state(G) { const f = G.state.flags || {}, sung = G.here?.sung || [], open = sung.includes('bridge') || !!f.hcal; asleep = !!f.htell; return { high: open, open, lit: G.world?.beaconLit ?? !(f.hstorm && !f.htell), told: !!f.htell, wires: f.hkite ? (G.world?.winds || WINDS).filter((w) => !w.need || f[w.need]) : null, sung, home: !!f.hend, flag: !f.hhush || !!G.story?.entities?.find((e) => e.id === 'nan')?.marker?.() }; },
  options(G) { return this.state(G); },
  /** More lines for the key under the map: which way the wind blows, what lifts you, and what the rings are. */
  signs(G) { const s = this.state(G); return [s.wires && ['gust', 'Wind road', 3.4, 38], s.wires && ['upfall', 'Lifts you up', 2, 36], ['tiers', 'More rings, higher up', 1.500, 30]].filter(Boolean); },
  soft: (V) => ISLANDS.filter((i) => !i.islet).map((I) => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, z, r] of I.lobes) { const [X, Y] = V.at(x, z), q = r * V.k; x0 = Math.min(x0, X - q); x1 = Math.max(x1, X + q); y0 = Math.min(y0, Y - q); y1 = Math.max(y1, Y + q + I.deep * 0.3 * V.k); } return [x0, y0, x1, y1, 0.02]; }).concat([[...V.at(LAMP.x, LAMP.z).map((v, i) => v - (i ? 46 : 16)), ...V.at(LAMP.x, LAMP.z).map((v) => v + 12), 0.05]]),
  about: 'Chart of the Eye: islands in the air with the Long Storm all round. Lowest in the south the Wreck, over it Hush, where Nan Hollow mends omens. The Hanging Fleet in the west, the Standing Lightning in the east, the Paper Wood in the north-west, and highest of all, over the Bridge of Names in the north-east, First Light.',
};
eye.pics.tiers = [['M-9-6A9 9 0 1 1 9-6 9 9 0 1 1-9-6Z', null, 0.9, '#6c6fa8'], ['M-6.500-6A6.500 6.500 0 1 1 6.500-6 6.500 6.500 0 1 1-6.500-6Z', null, 0.9, '#6c6fa8'], ['M-3.800-6A3.800 3.800 0 1 1 3.800-6 3.800 3.800 0 1 1-3.800-6Z', '#c6d59b', 1.1]];
