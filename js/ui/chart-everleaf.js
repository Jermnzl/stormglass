// What the chart has to know about the Everleaf: how to lay it on a page, what to letter where, and what has been done there so far. chart-everleaf-ink.js surveys and draws it.
// The first land that lies in storeys: `storeys` names them from the bottom up, storeyAt() says which one a height belongs to, `up` which one an unread label, a mark or a sheet needs. js/ui/chart.js keeps a corner chart for each, js/ui/chart-page.js has a tree beside the chart to climb about in.
import { ANNE, ARCHES, BOUNDS, ELDEST, HOUSE, HUTS, MOSS, PLACES as P, STREET, TENT } from '../everleaf/layout.js';
import { make } from './chart-ink.js';
import { chartSheet, coinSheet, survey, washes } from './chart-everleaf-ink.js';
import { BOUNCE, FRAMED, PRESSED, VINE } from './chart-everleaf-pics.js';
import { CHARTS } from './charts.js';

/** Names on the chart: as in chart-isle.js. on: the storeys it is written on. */
const [bram, , , , , , washer, keeper] = HUTS, LABELS = [
  { text: 'The Tea River', kind: 'water', far: true, on: [0, 1, 2], at: [40, 104], n: [[52, 104], [-70, 105]], e: [[40, 103], [84, 103], [-70, 104]] },
  { text: 'Underleaf', kind: 'place', far: true, on: [0], at: [66, 60], n: [[70, 92], [74, 26], [98, 26]], e: [[80, 24], [74, 92], [70, 34]] },
  { text: 'The Moss Ring', short: 'The Moss|Ring', kind: 'place', far: true, on: [0], at: [MOSS.x, MOSS.z], n: [[-24, -4], [-30, -46], [-58, -22]], e: [[-24, -4], [-24, -44], [-56, -24]] },
  { text: 'The Eldest', kind: 'place', far: true, on: [0, 1], at: [ELDEST.x, ELDEST.z], n: [[24, -46], [66, -76], [-20, -84]], e: [[24, -44], [24, -104], [62, -76]] },
  { text: 'The stair to Stay', short: 'The stair|to Stay', kind: 'small', far: true, on: [0], at: [STREET.x, STREET.z], n: [[-62, 60], [-92, 40]], e: [[-62, 60], [-90, 52]] },
  { text: 'The Deep Wood', short: 'The Deep|Wood', kind: 'zone', far: true, on: [0], at: [-82, -62], n: [[-82, -58], [-60, -92]], e: [[-82, -56], [-84, -90]] },
  { text: 'The great root', kind: 'small', near: 1.500, on: [0], at: [-88, -12] }, { text: 'The old arch', kind: 'small', near: 1.800, on: [0], at: [ARCHES[0].x, ARCHES[0].z] }, { text: 'Mab’s stall', kind: 'small', near: 1.800, on: [0], at: [P.mabStall.x, P.mabStall.z], when: (f) => f.funder }, { text: 'Mr. Farthing’s tent', kind: 'small', near: 1.600, on: [0], at: [TENT.x, TENT.z], when: (f) => f.funder }, { text: 'Mosswell’s door', kind: 'small', near: 2.200, on: [0], at: [P.mosswellHome.x, P.mosswellHome.z], when: (f) => f.fmoss },
  { text: 'The Patient Anne', kind: 'small', near: 1.400, on: [0], at: [ANNE.x, ANNE.z] }, { text: 'The company’s door', kind: 'small', near: 1.600, on: [0], at: [P.bark.x, P.bark.z], when: (f) => f.fmoss },
  { text: 'Stay', kind: 'place', far: true, on: [1], at: [STREET.x, STREET.z], n: [[-92, 48], [-62, 92], [-104, 60]], e: [[-100, 48], [-62, 92], [-30, 34]] },
  { text: 'The Long Swing', short: 'The Long|Swing', kind: 'place', far: true, on: [1], at: [0, 38], n: [[2, 42], [4, 78], [36, 44]], e: [[2, 44], [0, 80], [36, 50]] },
  { text: 'The Nearly Bridge', short: 'The Nearly|Bridge', kind: 'place', far: true, on: [1], at: [52, 18], n: [[64, 6], [66, 36], [60, -8]], e: [[56, 2], [70, 40], [60, -14]] },
  { text: 'The Just One More Night', short: 'The Just One|More Night', kind: 'small', near: 1.400, on: [1], at: [HOUSE.x, HOUSE.z] }, { text: 'Bram’s shop', kind: 'small', near: 1.600, on: [1], at: [bram.x, bram.z] }, { text: 'The lookout', kind: 'small', near: 1.600, on: [1], at: [keeper.x, keeper.z] }, { text: 'The washing deck', kind: 'small', near: 1.800, on: [1], at: [washer.x, washer.z] }, { text: 'The practice vine', kind: 'small', near: 1.500, on: [1], at: [P.practice.x, P.practice.z] }, { text: 'The basket', kind: 'small', near: 1.800, on: [1], at: [P.basketTop.x, P.basketTop.z], when: (f) => f.fvine },
  { text: 'The Crown', kind: 'place', far: true, on: [2], at: [P.crown.x, P.crown.z], n: [[58, -98], [-12, -98], [24, -50]], e: [[60, -98], [-14, -98], [24, -48]] }, { text: 'The jar room', kind: 'small', near: 1.400, on: [2], at: [ELDEST.x, ELDEST.z], when: (f) => f.fring }, { text: 'The last twig', kind: 'small', near: 1.500, on: [2], at: [P.twig.x, P.twig.z], when: (f) => f.ffirst },
];
const ONE = ['one', 'two', 'three', 'four', 'five'], NOBODY = make(1, 1);
/** Have you been up there yet? Until then a sheet is only in pencil, whatever you have seen of it from below. */
const reached = (f, s) => !s || !!(s === 1 ? f.fstay : f.ffar || f.ffirst);

export const everleaf = CHARTS.everleaf = {
  id: 'everleaf', name: 'The Everleaf', whole: 'The whole Everleaf', aloft: true, bounds: BOUNDS, labels: LABELS, survey, washes, chartSheet, coinSheet, coin: { cx: -1, cz: -5, w: 300, h: 262 }, pics: { leaf: PRESSED, leafless: FRAMED, bounce: BOUNCE, vine: VINE },
  /** Three sheets, one over the other. in: how a mark on it is spoken of. */
  storeys: [{ id: 'floor', name: 'The floor', in: 'down on the floor' }, { id: 'branches', name: 'The branches', in: 'up in the branches' }, { id: 'crown', name: 'The crown', in: 'right at the top' }], storeyAt: (y = 0) => (y > 38 ? 2 : y > 9 ? 1 : 0), reached,
  /** The two ways of laying it on a page: which way round, and the ground to show (x0, x1, z0, z1). */
  views: [[0, [-128, 126, -118, 112]], [-Math.PI / 2, [-128, 126, -118, 112]]], rose: () => [-112, 100],
  passed: { fland: ['river'], fstay: ['stay'], fwilda: ['longswing'], funder: ['underleaf'], fmoss: ['mossring'], fring: ['eldest', 'ringwood'], ffirst: ['crown'] }, inCave: () => false, blankOn: 'fland',
  finds: {
    stone: { kind: 'leaf', of: 5, many: 'pressed leaves', found: (i) => `Pressed leaf ${ONE[i]}, read`, not: 'A little frame of twigs' },
    shard: { kind: 'shard', of: 12, many: 'shards', found: () => 'Shard, found', not: 'Something glints here' }, chest: { kind: 'chest', of: 8, many: 'chests', found: () => 'Chest, opened', not: 'A chest, still shut' },
  },
  hush: () => [], beyond: (pos, s = 0) => ['#4c8086', '#79ad84', '#b8d8e4'][s],
  /** What changes on the sheets themselves, so that they are drawn again when it does. */
  state(G) { const f = G.state.flags || {}, bits = [f.ffall, f.fwilda, f.fbridge, f.fvine, f.fring, f.fmoss, f.ffall].map(Boolean), [gold, open, bridge, basket, inside, bark, never] = bits; return { gold, open, bridge, basket, inside, bark, never, wires: Array(bits.reduce((n, b, i) => n + (b ? 2 ** i : 0), 0)) }; },
  options(G, log, s = 0) { return { ...this.state(G), storey: s, ...(reached(G.state.flags || {}, s) ? {} : { ok: () => false, walked: NOBODY }) }; },
  signs: () => [['bounce', 'Throws you up', 1.700, 38], ['vine', 'Swing on it', 1.700, 42]],
  soft: (V) => [[-80, 24, -44, 58, 0.03], [36, 38, 104, 84, 0.012], [10, -86, 38, -58, 0.04], [-36, -36, -12, -12, 0.02], [30, 8, 42, 20, 0.03]].map(([x0, z0, x1, z1, q]) => { const a = V.at(x0, z0), b = V.at(x1, z1); return [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1]), q]; }),
  about: 'Chart of the Everleaf, a wood of trees as big as towers, in three sheets: the floor, the branches and the crown. The Tea River runs along the south. West of it, up a long stair, hangs the village of Stay, where Auntie Burr mends omens. The Long Swing leads east through the branches to the Nearly Bridge. Behind a great root lie Underleaf, the night market, in the east, the Moss Ring in the middle, the Deep Wood in the north-west, and in the north the Eldest, the tallest tree of all.',
};
