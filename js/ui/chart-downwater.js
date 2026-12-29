// What the chart has to know about the Downwater: how to lay it on a page, what to letter where, and what has been done there so far. chart-downwater-ink.js surveys and draws it.
// Three sheets, as in chart-everleaf.js. The lowest one, the Holds, is a ship sawn open and seen from the side: flat() says where somebody down there stands on that page.
import { ANNE, BOUNDS, BRINK, CLAM, GARDEN, HADDOW, HATCH, HOLDS, HULL, LIFT, OFFICE, PLACES as P, POTS, PUMP, RAFTER, SHOP, TOWER, WYN, bellOf } from '../downwater/layout.js';
import { make } from './chart-ink.js';
import { chartSheet, coinSheet, storeyAt, survey, washes } from './chart-downwater-ink.js';
import { DRYSIGN, FLOWS, LIFTS, MITTEN, NOMITTEN, WETSIGN } from './chart-downwater-pics.js';
import { CHARTS } from './charts.js';
import { pieces } from '../core/holds.js';

/** Names on the chart: as in chart-isle.js. on: the sheets it is written on. */
const K = bellOf('kettle'), UP = bellOf('upstop'), LABELS = [
  { text: 'The Trench', kind: 'place', far: true, on: [1, 2], at: [-30, -106], n: [[-62, -106], [70, -104]] },
  { text: 'Plumb', kind: 'place', far: true, on: [1, 2], at: [-72, 48], n: [[-74, 82], [-84, 4], [-106, 24]] },
  { text: 'Sunk Cost', kind: 'place', far: true, on: [1, 2], at: [88, 36], n: [[88, 76], [88, -2]] },
  { text: 'The Deep Garden', short: 'The Deep|Garden', kind: 'place', far: true, on: [1, 2], at: [GARDEN.x, GARDEN.z], n: [[-42, -26], [-82, -52]] },
  { text: 'Pot Ground', kind: 'place', far: true, on: [1, 2], at: [POTS.x + 6, POTS.z], n: [[86, -66], [92, -28]] },
  { text: 'The Tables', kind: 'zone', far: true, on: [1, 2], at: [8, 34], n: [[14, 36], [4, 86]] }, { text: 'The Kelp Woods', short: 'The Kelp|Woods', kind: 'zone', far: true, on: [1, 2], at: [14, -34], n: [[14, -16], [4, -46]] },
  { text: 'The Rafter', kind: 'zone', near: 1.4, on: [2], at: [RAFTER[4][0], RAFTER[4][2]] }, { text: 'The Dry Kettle', kind: 'small', near: 1.3, on: [1, 2], at: [K.x, K.z] }, { text: 'Haddow’s bell', kind: 'small', near: 1.4, on: [2], at: [HADDOW.x, HADDOW.z] }, { text: 'The end of the Down Line', short: 'The end of|the Down Line', kind: 'small', near: 1.8, on: [2], at: [UP.x, UP.z] }, { text: 'The Down Line', kind: 'small', near: 1.5, on: [1], at: [P.downStop.x, P.downStop.z] },
  { text: 'Bosun Crabb’s clam', kind: 'small', near: 1.8, on: [1], at: [CLAM.x, CLAM.z] }, { text: 'The landing', kind: 'small', near: 1.2, on: [1], at: [P.landing.x, P.landing.z] }, { text: 'The lift', kind: 'small', near: 2, on: [1], at: [LIFT.x, LIFT.z] }, { text: 'The Patient Anne, right up there', short: 'The Patient Anne,|right up there', kind: 'small', near: 1.5, on: [2], at: [ANNE.x, ANNE.z] },
  { text: 'The old hull', kind: 'small', near: 1.8, on: [2], at: [HULL.x, HULL.z] }, { text: 'The tower', kind: 'small', near: 2, on: [1, 2], at: [TOWER.x, TOWER.z] }, { text: 'HELP YOURSELF', kind: 'small', near: 1.5, on: [1], at: [SHOP.x, SHOP.z] }, { text: 'The pump room', kind: 'small', near: 1.8, on: [1], at: [(PUMP.x0 + PUMP.x1) / 2, (PUMP.z0 + PUMP.z1) / 2] }, { text: 'The hatch', kind: 'small', near: 1.8, on: [1], at: [HATCH.x, HATCH.z] }, { text: 'Miss Florin’s office', short: 'Miss Florin’s|office', kind: 'small', near: 1.6, on: [2], at: [(OFFICE.x0 + OFFICE.x1) / 2, (OFFICE.z0 + OFFICE.z1) / 2] },
  { text: 'The Brink', kind: 'small', near: 1.3, on: [1], at: [BRINK.x, BRINK.z] }, { text: 'Somebody lives there', short: 'Somebody|lives there', kind: 'small', far: true, near: 1.5, on: [1, 2], at: [WYN.x, WYN.z], when: (f) => !f.dhelp }, { text: 'Wyn’s bell', kind: 'small', near: 1.4, on: [1, 2], at: [WYN.x, WYN.z], when: (f) => f.dhelp },
  ...['The first hold', 'The second hold', 'The third hold', 'The strongroom'].map((text, i) => ({ text, kind: 'small', far: true, on: [0], at: [[0, -66], [0, -10], [-30, 72], [90, 60]][i], n: [[[0, -54]], [[0, 2]], [[-30, 84]], [[90, 72]]][i] })),
];
const ONE = ['one', 'two', 'three', 'four', 'five'], NOBODY = make(1, 1), reached = (f, s) => s !== 0 || !!f.dballast;
/** The lowest sheet is laid out for reading, first hold on top: [where its middle is, where its floor is], and each TIMES as big as it is. The strongroom is a plain room, seen from above like everything else. */
const TIMES = 6, IDS = ['hold1', 'hold2', 'hold3'], ON = { hold1: [0, -66], hold2: [0, -10], hold3: [-30, 72], strongroom: [90, 44] }, SAFE = 1.5;
/** Where on sheet s somebody or something lies. Down in the Holds: where it stands in its hold; seen from the sheets above it: under the hatch. And the other way round, whatever is up there lies, for the Holds, beyond the way in. */
const flat = (p, s = storeyAt(p.y)) => { const low = p.y < -46; if (low !== (s === 0)) return low ? { ...p, x: HATCH.x, z: HATCH.z } : { ...p, x: -76, z: -72 }; const id = low && Object.keys(ON).find((k) => Math.abs(p.x - HOLDS[k].at[0]) < HOLDS[k].w / 2 && Math.abs(p.z - HOLDS[k].at[2]) < HOLDS[k].d / 2); if (!id) return p; const [x, y, z] = HOLDS[id].at, [X, Z] = ON[id]; return id === 'strongroom' ? { ...p, x: X + (p.x - x) * SAFE, y: p.y, z: Z + (p.z - z) * SAFE } : { ...p, x: X + (p.x - x) * TIMES, y: p.y, z: Z - (p.y - y) * TIMES }; };
const wet = (G, id, r) => G.holds?.wet?.(id, r.id) ?? r.wet, opened = (G, i) => { const f = G.state.flags || {}; return !!(f.dwreck || (i ? G.holds?.done?.(IDS[i - 1]) : f.dballast)); };
/** The Holds as they stand this minute, laid on the page: pieces() in js/core/holds.js, in the page's own metres. */
export function plan(G) {
  const X = (id, x) => ON[id][0] + x * TIMES, Z = (id, y) => ON[id][1] - y * TIMES, box = (id, q) => ({ x0: X(id, q.x0), x1: X(id, q.x1), z0: Z(id, q.y1), z1: Z(id, q.y0) }), [sx, sz] = ON.strongroom, { w, d } = HOLDS.strongroom, vault = { x0: sx - w * SAFE / 2, x1: sx + w * SAFE / 2, z0: sz - d * SAFE / 2, z1: sz + d * SAFE / 2 };
  return [...IDS.map((id, i) => {
    const P = pieces(id), rooms = P.rooms.map((r) => ({ ...box(id, r), wet: wet(G, id, r), lamp: r.lamp })), side = (d, by) => rooms.find((r) => r.x0 <= X(id, (d.x0 + d.x1) / 2) + by && r.x1 >= X(id, (d.x0 + d.x1) / 2) + by && r.z0 < Z(id, (d.y0 + d.y1) / 2) && r.z1 > Z(id, (d.y0 + d.y1) / 2))?.wet ?? false, over = (d, by) => rooms.find((r) => r.x0 < X(id, (d.x0 + d.x1) / 2) && r.x1 > X(id, (d.x0 + d.x1) / 2) && r.z0 < Z(id, (d.y0 + d.y1) / 2 + by) && r.z1 > Z(id, (d.y0 + d.y1) / 2 + by))?.wet, lit = P.lamps.every((l) => !rooms[P.rooms.findIndex((r) => r.id === l.room)].wet);
    return { id, open: opened(G, i), ...box(id, { x0: P.x0, x1: P.x1, y0: 0, y1: P.h }), rooms: [...P.lobbies.map((l) => ({ ...box(id, { ...l, y1: l.y0 + 4.6 }), wet: false })), ...rooms], solid: [...P.walls, ...P.floors].map((q) => box(id, q)), ledges: [...P.ledges, ...P.stacks].map((q) => box(id, q)), crates: P.crates.map((c) => { const r = P.rooms.find((q) => q.id === c.room), y = wet(G, id, r) ? r.y1 - c.h - 0.2 : c.y0; return box(id, { x0: c.x0, x1: c.x1, y0: y, y1: y + c.h }); }),
      doors: P.doors.map((d) => ({ ...box(id, d), flat: d.kind === 'hatch', open: d.kind === 'in' || (d.kind === 'hatch' ? over(d, 6) === over(d, -6) : side(d, -6) === side(d, 6)) && (d.kind !== 'out' || lit) })), wheels: P.wheels.map((q) => ({ x: X(id, q.x), z: Z(id, q.hub), hue: q.hue, pipes: q.pipes.map((p) => p.pts.map(([x, y]) => [X(id, x), Z(id, y)])) })) };
  }), { id: 'strongroom', open: opened(G, 3), ...vault, rooms: [{ ...vault, wet: false }] }];
}

export const downwater = CHARTS.downwater = {
  id: 'downwater', name: 'The Downwater', whole: 'The whole Downwater', aloft: true, bounds: BOUNDS, labels: LABELS, survey, washes, chartSheet, coinSheet, coin: { cx: 1, cz: -20, w: 292, h: 290 }, pics: { mitten: MITTEN, mittenless: NOMITTEN, flow: FLOWS, lift: LIFTS, wet: WETSIGN, dry: DRYSIGN },
  /** Three sheets, one over the other. in: how a mark on it is spoken of. patience: a jump here is as high as a house, and no reason to turn the corner chart over. */
  storeys: [{ id: 'holds', name: 'The Holds', in: 'down in the Holds' }, { id: 'bed', name: 'The sea bed', in: 'down on the sea bed' }, { id: 'over', name: 'Overhead', in: 'up over your head' }], sheets: 'Which part of the sea', storeyAt, reached, flat, patience: 3500,
  /** What stands beside the chart to climb about in: a chain, and on it a bell, the sand, and the wreck's hold half full. 46 by 46 each, from the top. */
  rungs: [
    '<path d="M23-1V13" stroke="#4d3a2e" stroke-width="4" stroke-dasharray="4 2.500"/><path d="M11 34C11 20 15 13 23 12 31 13 35 20 35 34Z" fill="#d86a4a" stroke="#16202b" stroke-width="1.800"/><circle cx="23" cy="23" r="4.500" fill="#ffd98a" stroke="#16202b" stroke-width="1.800"/><path d="M6 34H40V38H6Z" fill="#d9ad72" stroke="#16202b" stroke-width="1.800"/><path d="M23 39V47" stroke="#4d3a2e" stroke-width="4" stroke-dasharray="4 2.500"/>',
    '<path d="M23-1V30" stroke="#4d3a2e" stroke-width="4" stroke-dasharray="4 2.500"/><path d="M3 33C12 27 34 29 43 34V41H3Z" fill="#ecd29a" stroke="#16202b" stroke-width="1.800"/><path d="M34 32V20M34 27C29 27 28 23 28 20M34 25C39 25 40 21 40 18" stroke="#16202b" stroke-width="5.500"/><path d="M34 32V20M34 27C29 27 28 23 28 20M34 25C39 25 40 21 40 18" stroke="#ef6f6a" stroke-width="2.800"/><path d="M10 33C7 27 13 23 10 17M14 33C12 28 17 25 15 20" stroke="#4f8f6a" stroke-width="2.600"/><path d="M23 41V47" stroke="#4d3a2e" stroke-width="4" stroke-dasharray="4 2.500"/>',
    '<path d="M23-1V8" stroke="#4d3a2e" stroke-width="4" stroke-dasharray="4 2.500"/><path d="M4 8H42V41H4Z" fill="#f3dfa8" stroke="#16202b" stroke-width="2.200"/><path d="M5 20C9 17 13 23 17 20S22 18 23 20V40H5Z" fill="#4f9fc4"/><path d="M8 27C11 25 13 29 16 27M9 34C12 32 14 36 17 34" stroke="#dff7ff" stroke-width="1.800"/><path d="M23 8V41" stroke="#16202b" stroke-width="2.200"/><path d="M29 16h.1M36 16h.1M32.500 23h.1M29 30h.1M36 30h.1M32.500 36h.1" stroke="#a5763a" stroke-width="3"/>'],
  /** Always north up, also on an upright page: the Holds would lie on their side. */
  views: [[0, [-126, 128, -122, 108]], [0, [-126, 128, -122, 108]]], rose: () => [113, 97],
  passed: { dland: ['landing'], dplumb: ['plumb'], dcurrent: ['tables', 'kelpwood'], dsunk: ['sunkcost'], dmany: ['garden'], dlurelorn: ['trench'], dhelp: ['potground'] }, inCave: () => false, blankOn: 'dland',
  finds: {
    stone: { kind: 'mitten', of: 5, many: 'mittens', found: (i) => `Mitten ${ONE[i]}, found`, not: 'A bit of red wool' },
    shard: { kind: 'shard', of: 12, many: 'shards', found: () => 'Shard, found', not: 'Something glints here' }, chest: { kind: 'chest', of: 8, many: 'chests', found: () => 'Chest, opened', not: 'A chest, still shut' },
  },
  hush: () => [], beyond: (pos, s = 1) => ['#2f4252', '#9fbcbb', '#a0c8d1'][s],
  /** What changes on the sheets themselves, so that they are drawn again when it does. */
  state(G) { const f = G.state.flags || {}; return { glow: !!f.dhelp, warm: !!f.dmany, holds: !!f.dballast, runs: (k) => !!f[k], get plan() { return plan(G); }, sum: [f.dhelp, f.dmany, f.dballast, f.dhaddow, f.dlurelorn, ...[0, 1, 2, 3].map((i) => opened(G, i)), ...IDS.flatMap((id) => pieces(id).rooms.map((r) => wet(G, id, r)))].map((b) => (b ? 1 : 0)).join('') }; },
  options(G, log, s = 1) { const f = G.state.flags || {}; return { ...this.state(G), storey: s, ...(!s && { rose: [9999, 9999] /* up is up, down there, and not north */ }), ...(s ? {} : reached(f, 0) ? { ok: () => true, walked: null } : { ok: () => false, walked: NOBODY }) }; },
  signs: () => [['flow', 'Carries you', 3.1, 37], ['lift', 'Lifts you', 2.7, 41], ['wet', 'Full of water', 3.7, 40], ['dry', 'Dry', 3.7, 40]],
  soft: (V, s) => (!s ? [] : [[-112, 14, -40, 72, 0.02], [66, 4, 118, 68, 0.02], [-52, -70, -28, -44, 0.03], [60, -62, 92, -34, 0.03], [18, -118, 34, -98, 0.05]]).map(([x0, z0, x1, z1, q]) => { const a = V.at(x0, z0), b = V.at(x1, z1); return [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1]), q]; }),
  about: 'Chart of the Downwater, the bottom of the sea, in three sheets: the Holds under the wreck, the sea bed, and what hangs overhead. The landing is in the south. West of it, under a great arch of rock, hang the eleven bells of Plumb. In the middle lie the coral tables, in the east the wreck with Sunk Cost in it, in the north-west the Deep Garden. Pot Ground lies on a shelf in the north-east, beyond a bend of the Trench, and all along the north the sea bed drops away into the dark, where a light blinks.',
};
