// Pen, ink and wash. Draws the island the survey describes as a hand-inked sea chart: foam paper, slate ink, a little colour.
// Land and lines turn with the chart; buildings and landmarks are small pictures that always stand upright on the page.
// The pens themselves (nib, press, cliffs, tooth and the rest at the foot of the file) are lent to chart-sands-ink.js, which draws the Vitrine in the same hand.
import { ARCH, ARENA, BELLYARD, CAUSEWAY, CRAG, GATE, HOUSES, JETTY, LIGHT, NEEDLE, SHRINE, SQUARE, WRECK } from '../world/layout.js';
import { clamp, lerp, smooth, vnoise } from '../world/util.js';

export const INK = '#16202b', SLATE = '#24384a', SEA = '#0f5a6b', FOAM = '#dff3ee', PAPER = '#eaf5f0', RED = '#c8402f', AQUA = '#7ff0dc', BRASS = '#d8a03c', PENCIL = '#5b7480';
const WOOD = '#8a6748', DARK = '#4d3a2e', STONE = '#aeb4aa', ROCK = '#8c989a', LIME = '#f3ecdd', TILE = '#4b6278', MOSS = '#6f8a45', TEAL = '#2c6a74';
// Built in js/world/town.js, rocks.js and lighthouse.js, which keep these spots to themselves: the bell tower, the keeper's cottage, the ends of the town wall, the market stalls, the trees.
const TOWER = { x: -97.2, z: -17 }, KEEPER = { x: 122.6, z: 4.8, ry: -2.2, wall: 0xf3ece0, door: 0x2c6a74 }, WALL = [[[GATE.x - 1.4, -13.5], [GATE.x, 10.4]], [[GATE.x, 17.6], [GATE.x + 0.4, 46]]];
const STALLS = [[-82, 34.2, RED, LIME], [-77.2, 34.8, TEAL, LIME], [-105.2, 37.4, BRASS, '#7d3f4a']];
const TREES = [[-52, -20], [-20, -26], [2, 4], [34, -8], [30, -52], [-70, -34], [-98, -44], [66, -52], [46, 10], [-41, 33], [40, 30], [112, 15], [-119, 1], [-107, 25], [-80, -18.5], [-66, 19.8], [-121, 21], [-120, 38]];
const hex = (n) => '#' + n.toString(16).padStart(6, '0'), rgb = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));

/* ---------------------------------------------------------------- the page */
/** A view: k pixels to the metre, (cx, cz) in the middle of a w by h page, turned by a. at() goes to the page, back() to the world. */
export function sight(v) {
  const q = Math.round(v.a / (Math.PI / 2)), square = Math.abs(v.a - (q * Math.PI) / 2) < 1e-6, c = square ? [1, 0, -1, 0][((q % 4) + 4) % 4] : Math.cos(v.a), s = square ? [0, 1, 0, -1][((q % 4) + 4) % 4] : Math.sin(v.a), { k, cx, cz, w, h } = v;
  return { ...v, c, s, at: (x, z) => [((x - cx) * c - (z - cz) * s) * k + w / 2, ((x - cx) * s + (z - cz) * c) * k + h / 2], back: (X, Y) => { const u = (X - w / 2) / k, t = (Y - h / 2) / k; return [u * c + t * s + cx, t * c - u * s + cz]; }, dir: (x, z) => [x * c - z * s, x * s + z * c] };
}
const make = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
const paths = new Map(), P = (d) => { let p = paths.get(d); if (!p) paths.set(d, (p = new Path2D(d))); return p; };
const trace = (g, p, closed) => { for (let i = 0; i < p.length; i++) g[i ? 'lineTo' : 'moveTo'](p[i][0], p[i][1]); if (closed) g.closePath(); };
/** Things grow more slowly than the ground does as you lean in, so they start legible and never swamp it. */
const grow = (k, at, p = 0.77) => at * (k / 1.9) ** p;

/** A pen line that swells on the side away from the light. width(nx, ny, i) gives half its width, given the way its right hand points. */
function nib(g, p, closed, width) {
  const n = p.length, L = [], R = []; if (n < 3) return;
  for (let i = 0; i < n; i++) { const a = p[closed ? (i + n - 1) % n : Math.max(0, i - 1)], b = p[closed ? (i + 1) % n : Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, w = width(nx, ny, i); L.push([p[i][0] + nx * w, p[i][1] + ny * w]); R.push([p[i][0] - nx * w, p[i][1] - ny * w]); }
  g.beginPath(); if (closed) { trace(g, L, true); trace(g, R.reverse(), true); } else { trace(g, L); for (let i = n - 1; i >= 0; i--) g.lineTo(R[i][0], R[i][1]); g.closePath(); } g.fill('evenodd');
}

/* ---------------------------------------------------------------- the little pictures: [path, fill, line width in pixels, line colour] */
function cottage(b, i) {
  const e = b.two ? 6.2 : 4.1, y = (v) => (-e - v).toFixed(1), wall = hex(b.wall), out = [[`M-.5.3-.4 ${y(0.1)} 5.1 ${y(0)} 5 .1Z`, wall, 0], ['M-.5.3-.5-1.2 5-1.3 5 .1Z', '#16202b22', 0], [`M-5.2.2-5 ${y(0)}-2.7 ${y(3.5)}-.4 ${y(0.1)}-.5.3Z`, wall, 1.05]];
  out.push([`M-.5.3-.4 ${y(0.1)} 5.1 ${y(0)} 5 .1Z`, null, 1.05]);
  if (!b.shed && i % 2) out.push([`M2 ${y(3.6)} 2 ${y(6)} 3.5 ${y(6)} 3.5 ${y(3.6)}Z`, '#b9ae9a', 0.95]);
  out.push([`M-2.8 ${y(3.9)} 3.4 ${y(3.8)} 5.9 ${y(-0.5)}-.2 ${y(-0.4)}Z`, b.tile || TILE, 1.05], [`M-1.9 ${y(2.3)} 4.4 ${y(2.2)}M-1.1 ${y(1)} 5.1 ${y(0.9)}`, null, 0.6, '#16202b88'], [`M-5.7 ${y(-0.6)}-2.8 ${y(3.9)}-.3 ${y(-0.4)}`, null, 1.7]);
  if (b.shed) out.push(['M-4.300.2-4.200-3-1.300-3-1.200.2Z', '#33302c', 0.6]); else out.push(['M-3.500.2-3.400-2.500-2-2.500-1.900.2Z', hex(b.door), 0.6], ['M1.200-2.900 2.900-2.900 2.900-1.400 1.200-1.400Z', '#3d5566', 0]);
  if (b.two) out.push(['M1-5.700H2.300V-4.400H1ZM3.200-5.700H4.300V-4.400H3.200Z', '#3d5566', 0], ['M-.5-3.400 5-3.500', null, 0.6, '#16202b88']);
  return out;
}
const TOWERBELL = [['M-3.400.3-3-7.500 3-7.600 3.400.2Z', STONE, 1.05], ['M1.200.2 1-7.600 3-7.600 3.400.2Z', '#16202b30', 0], ['M-1.100.3-1-2.600 .9-2.600 1 .3Z', TEAL, 0.6], ['M-2.800-5.400H-.9M.4-4.300H2.200M-2.500-3.400H-1.500', null, 0.6, '#16202b99'], ['M-2.500-7.600-2.200-12H2.300L2.600-7.600Z', '#2f3d49', 0], ['M-1.500-8.400C-1.200-9.200-1.100-10.900 0-11.200 1.100-10.900 1.200-9.200 1.500-8.400Z', BRASS, 0.6], ['M-2.600-7.600-2.300-12M2.700-7.600 2.300-12', null, 1.2, DARK], ['M-3.700-11.700 0-18.600 3.800-11.800Z', TILE, 1.05], ['M.4-18 3.800-11.800H1.300Z', '#16202b38', 0], ['M0-18.600V-21', null, 1], ['M0-21 2.600-20.400 0-19.500Z', BRASS, 0.6]];
const FRAME = [['M-4.200.3-3.200-5M-2.300.3-3.200-5M4.200.3 3.200-5M2.300.3 3.200-5', null, 1.1, DARK], ['M-4.200-5H4.200', null, 1.5, DARK]], HUNG = (x, s) => [`M${x - 1.2 * s}-${4.7 - 2.6 * s}C${x - s}-${4.7 - 1.9 * s} ${x - 0.9 * s}-4.7 ${x}-4.8 ${x + 0.9 * s}-4.7 ${x + s}-${4.7 - 1.9 * s} ${x + 1.2 * s}-${4.7 - 2.6 * s}Z`, BRASS, 0.7];
const GATEHOUSE = (open) => [['M-4.300-6.900H4.300V.1H-4.300Z', open ? '#efe3c4' : WOOD, 0], ...(open ? [['M-4.200.1V-5.200L-2.600-4.700V.6ZM4.200.1V-5.200L2.600-4.700V.6Z', WOOD, 0.8]] : [['M-2.800-5.300V.1M-1.400-5.300V.1M0-5.300V.1M1.400-5.300V.1M2.800-5.300V.1', null, 0.6, '#16202baa'], ['M-4.300-1.400H4.300M-4.300-3.900H4.300', null, 1.1]]), ['M-4.700-7.200H4.700V-5.300H-4.700Z', DARK, 0.7], ['M-5-7-3.900-8.900H3.900L5-7Z', TILE, 0.9],
  ...[-6.4, 6.4].flatMap((x) => { const n = (v) => ' ' + (x + v).toFixed(1); return [[`M${n(-2.4)} .3L${n(-2.1)}-7.500H${n(2.1)}L${n(2.4)} .3Z`, STONE, 1.05], [`M${n(0.7)} .3L${n(0.6)}-7.500H${n(2.1)}L${n(2.4)} .3Z`, '#16202b30', 0], [`M${n(-0.7)}-6V-2.700L${n(0)}-2${n(0.7)}-2.700V-6Z`, TEAL, 0], [`M${n(-2.9)}-7.300L${n(0)}-12${n(2.9)}-7.300Z`, TILE, 1.05], [`M${n(0)}-12L${n(2.9)}-7.300H${n(0.9)}Z`, '#16202b38', 0]]; })];
const HULL = [ // the Marguerite Dray, seen from the sea: stern half upright with her mast, bare ribs, bow half rolled over. Metres.
  ['M-8.500 1.200C-4 2 8 2.400 19 1.200', null, 1, '#6b5138aa'],
  ['M-1.700.6C-2.600-2-2.600-4-1.800-5.500M-4.500.8C-5.600-1.400-5.700-3.200-4.900-4.600M-7.200.8C-8.100-.8-8.300-2.200-7.800-3.300', null, 1.5, DARK],
  ['M6.300-5 7.300-17.600', null, 2, WOOD], ['M3-12.900 11.600-12.200', null, 1.400, WOOD], ['M3.300-12.700 11.200-12.100 10.900-8.200 9.700-6.700 9-8.100 7.600-6.200 6.300-7.900 4.900-6.900 3.900-8.700Z', '#efe4c8', 0.9], ['M3.500-11.300 11.100-10.700 11-9.500 3.600-10.100Z', '#b5553c', 0], ['M5.700-14.900H8.700', null, 1.800, DARK], ['M7.300-17.600 11-17 7.200-16.200Z', TEAL, 0.6],
  ['M18.300-8.300 17.400-1.600C17 .4 15 1.500 11 1.500H.8L2.300 0 .5-1.200 2.500-2.300.3-3.500 1.900-5 10.500-5.300 10.800-7.700Z', '#6d5340', 1.1], ['M1.900-5 10.500-5.300 10.800-7.700 18.300-8.300 18.100-7.100 11.700-6.600 11.400-4.300 1.600-4Z', TEAL, 0], ['M1.700-2.900C8-2.500 13-2.600 17.700-3.400M1.900-1C8-.6 13-.7 17.400-1.600', null, 0.7, '#16202b99'], ['M13-6.400H14.200V-5.300H13ZM15-6.500H16.200V-5.400H15ZM16.900-6.600H17.700V-5.500H16.900Z', '#ffd98a', 0.5],
  ['M-9 .9-10.500-1.200-9.200-2.700-11-4-9.900-5.700C-13.500-7.800-18-8-21.300-6.700-20.600-3-17 .7-12 1.500Z', '#5c4636', 1.1], ['M-9.900-5.700C-13.500-7.800-18-8-21.300-6.700L-21-5.600C-17.500-6.600-13.700-6.300-10.400-4.700Z', TEAL, 0], ['M-10.300-2.900C-13.500-4.300-17-4.500-20.300-3.700', null, 0.7, '#16202b99'], ['M-20.800-6.600-27-9.700', null, 1.500, WOOD], ['M-22.400-6.900A1 1 0 1 0-22.300-6.900Z', BRASS, 0.6]];
const SLAB = [['M-1.500.3-1.900-3.400-.9-5.700.9-5.200 1.700-2.600 1.400.3Z', '#9ba6a4', 1], ['M.4.2.5-5.300.9-5.200 1.700-2.600 1.400.3Z', '#16202b38', 0], ['M-.7-3.800V-2.300M0-3.500V-2.500', null, 0.9, '#54cdbb']];
const TRILITH = [['M-5.600.4-5.900-7-4.400-9.200-2.900-8.600-2.600.4Z', '#8d999a', 1.1], ['M2.500.4 2.900-8.200 4.500-9 5.700-6.600 5.400.4Z', '#8d999a', 1.1], ['M-3.900.3-3.800-8.900-2.900-8.600-2.600.4ZM4.300.4 4.500-9 5.700-6.600 5.400.4Z', '#16202b38', 0], ['M-1.600-8.400V-5.600M0-8.400V-4.600M1.500-8.400V-5.800', null, 0.7, DARK], ['M-1.600-5.900-1-4.900-1.600-3.900-2.200-4.900ZM1.500-6 2.100-5 1.500-4 .9-5Z', AQUA, 0.5], ['M-.8-3.500C-.6-4-.6-4.700 0-4.800 .6-4.700 .6-4 .8-3.500Z', BRASS, 0.5], ['M-7-8.500-6.600-10.500 6.700-10.900 7.100-8.900Z', '#a4aea9', 1.1], ['M-2.800-10.700-2.200-12.200 3-12.300 3.500-10.800Z', '#8d999a', 1.05], ['M-5.600-10.500C-3-11.300-3.500-10.900-2.900-10.700M3.600-10.900 6-11.100', null, 1.500, MOSS]];
const CAVEMOUTH = [['M-7 .7-7.400-3.800-5-8.400-.6-10.200 4.400-8.900 7.200-4.600 7 .7Z', ROCK, 1.1], ['M2-9.500 4.400-8.900 7.200-4.600 7 .7H4.200Z', '#16202b38', 0], ['M-3.900.7C-4.200-3.600-2.700-6.900 0-7 2.900-6.900 4.200-3.500 3.900.7Z', INK, 0], ['M-1.900.5-1.300-2.400-.6.5ZM1 .5 1.700-1.900 2.500.5Z', AQUA, 0], ['M-5.900-6.900C-4-9-2.500-10-.8-10.200L4.400-8.900', null, 1.700, MOSS]];
const ROCKARCH = [['M-6.500.4-7-4.200-4.200-7.400 2.600-7.800 6.600-5 6.400.4H3.300L3-2.800.2-4.500-2.600-3-3 .4Z', ROCK, 1.1], ['M3-7.600 6.600-5 6.400.4H4.800L4.600-4Z', '#16202b38', 0], ['M-6.600-4.600-4.200-7.400 2.600-7.800 6-5.500', null, 1.700, MOSS]];
const CAIRN = [['M-2.600.3-2.700-.9 2.600-1 2.700.2ZM-2-1-1.900-2.200 1.900-2.300 2-1.100ZM-1.300-2.300-1.200-3.400 1.200-3.500 1.300-2.400ZM-.7-3.500-.6-4.400 .6-4.500 .7-3.600Z', '#a9b0a8', 0.85]];
const FLAG = [['M0 .2V-8.500', null, 1.3, DARK], ['M0-8.500C2-9.300 3-7.700 5.600-8.300 4.800-7 5-6 5.700-4.900 3.400-4.400 2-5.700 0-5Z', RED, 0.9]];
const TREE = [['M-1.200.2C-.6-1.800 0-3.400 1.200-4.600', null, 1.5, DARK], ['M-2.300-4.300C-3-6.100-1.400-7.400 .4-7.100 1.400-8.300 3.800-8 4.300-6.700 6.200-6.700 6.900-4.800 5.700-3.900 4-3 0-3-2.300-4.300Z', '#86a35a', 0.95, '#2f4429'], ['M-2-4.400C0-3 4-3 5.700-3.900 6.300-4.400 6.400-5 6.200-5.600 4-4.200 .6-4.200-2-4.400Z', '#16202b33', 0]];
const GORSE = [['M-3.200.2C-4-1.400-2.700-2.800-1.400-2.500-.8-3.700 1.200-3.700 1.700-2.500 3-2.700 3.900-1.300 3.100.2Z', '#8ea65a', 0.8, '#3f5a30'], ['M-2.200-1.100h.1M-1.200-2.100h.1M-.3-1.200h.1M.7-2.700h.1M1-1.500h.1M2.100-1.700h.1M2.300-.5h.1M-1-.2h.1M.9-.3h.1', null, 2.100, '#eebf2f']];
const ROCKS = [[['M-1 .3-1.200-.5-.4-1.200.6-1 1.100-.2.9.3Z', '#a8b2af', 0.95], ['M.2.3.3-1.100.6-1 1.100-.2.9.3Z', '#16202b40', 0]], [['M-1.300.3-1-.7-.1-.9.4-1.500 1-.9 1.300.3Z', '#9aa6a4', 0.95], ['M.4.3.4-1.500 1-.9 1.300.3Z', '#16202b40', 0]], [['M-1.100.3-.9-.6.1-.9 1-.5 1.100.3Z', '#b4bab2', 0.95], ['M.3.3.4-.8 1-.5 1.100.3Z', '#16202b40', 0]], [['M-.9.3-.7-1.300 0-1.800.6-1.200.9.3Z', '#9aa6a4', 0.95], ['M.1.3 0-1.800.6-1.200.9.3Z', '#16202b40', 0]]];
const BOAT = (c) => [['M-4.200-1.600C-3.600.4-2.600.9 0 .9S3.700.4 4.400-1.900C2-1.200-2-1.200-4.200-1.600Z', c, 0.95], ['M-3.900-1.300C-1.500-1 2-1 4.200-1.500', null, 0.7, FOAM]], SMACK = [['M-.3-1V-8', null, 1.1, DARK], ['M.1-7.600 3.600-2.400.1-2Z', '#b5553c', 0.8], ['M-.7-6.500-3.200-2.300-.7-2Z', LIME, 0.8]];
/** Saltlight at two thirds of its true height, chained to its rock. */
const LIGHTHOUSE = (lit) => {
  const w = (y) => 5 - (y / 25) * 1.6, band = (a, b) => `M${-w(a)} ${-a}L${-w(b)} ${-b}H${w(b)}L${w(a)} ${-a}Z`, o = [];
  const beam = (a) => (g) => { const q = g.createLinearGradient(-44, 0, 44, 0); q.addColorStop(0, '#ffd98a00'); q.addColorStop(0.5, a); q.addColorStop(1, '#ffd98a00'); return q; }; if (lit) o.push(['M0-28.600-44-35.500V-21ZM0-28.600 44-20.500V-35Z', beam('#ffd070b3'), 0], ['M0-28.600-44-32V-24.500ZM0-28.600 44-24V-31.500Z', beam('#fff0c0e6'), 0]);
  o.push(['M-4-11C-6-6.500-9-3-12.400.2M4-11C6-6.500 9-3 12.400.4', null, 1.7, '#4a545c', [0.01, 1.75]]);
  for (let i = 0; i < 7; i++) o.push([band(1.4 + i * 3.4, 1.4 + (i + 1) * 3.4), i % 2 ? '#f8f2e6' : RED, 0]);
  o.push([`M${w(1.4) * 0.36}-1.400L${w(25) * 0.36}-25.200H${w(25)}L${w(1.4)}-1.400Z`, '#16202b33', 0], [band(1.4, 25.2), null, 1.2], ['M-6.300.4-5.700-1.700H5.700L6.300.4Z', STONE, 1.1], ['M-1.500.2V-3.400C-1.200-4.800 1.200-4.800 1.500-3.400V.2Z', TEAL, 0.8], ['M-.6-9.500H.6V-7.700H-.6ZM-.2-16.300H.9V-14.600H-.2ZM-.6-22.400H.4V-20.800H-.6Z', SLATE, 0]);
  o.push(['M-3-26.400H3V-30.600H-3Z', lit ? '#fff2c4' : '#bfe9e2', 1], ['M-1-26.400V-30.600M1-26.400V-30.600', null, 0.8], ['M-5-25.100H5V-26.500H-5Z', '#4a545c', 0.9], ['M-4.700-26.500V-28.300M4.700-26.500V-28.300M-4.700-28.200H-3M3-28.200H4.700', null, 0.8], ['M-3.700-30.400C-3.300-33.400-1.500-34.600 0-35.200 1.500-34.600 3.300-33.400 3.700-30.400Z', RED, 1.1], ['M.9-34.700C2.300-34 3.400-33 3.700-30.400H1.500Z', '#16202b33', 0], ['M0-35.200V-37', null, 1], ['M0-39.600 .9-38 0-36.400-.9-38Z', AQUA, 0.7]);
  return o;
};
const STALL = (a, b) => [['M-3.200.2V-4.600M3.200.2V-4.600', null, 1, DARK], ['M-3.400.2V-2.100H3.400V.2Z', '#9a7a54', 0.9], ['M-4.200-4.200-3.300-6.600H3.300L4.200-4.200Z', a, 0.95], ['M-2.500-4.200-2-6.600H-.7L-.8-4.200ZM.8-4.200.7-6.600H2L2.500-4.200Z', b, 0], ['M-4.200-4.200-3.300-6.600H3.300L4.200-4.200Z', null, 0.95], ['M-2-2.400h.1M-.7-2.400h.1M.7-2.400h.1M2-2.400h.1', null, 1.7, b]];
const SIGNPOST = [['M-3 .8-2.600-.3H2.600L3 .8ZM-1.900-.3-1.600-1.200H1.600L1.900-.3Z', '#a8a897', 0.95], ['M0-1.200V-9.800', null, 1.4, DARK], ['M.2-9.200H4L4.900-8.500 4-7.800H.2Z', LIME, 0.85], ['M-.2-7.400H-3.800L-4.700-6.700-3.800-6H-.2Z', '#9fc1bd', 0.85], ['M.2-5.600H3.200L4-4.900 3.200-4.200H.2Z', '#e6b9a6', 0.85]];
const WIND = [['M-3.800 0C-2 1.500 2.400 1.400 3.600-.5 4.300-2 2.200-2.900 1.200-1.900M-2.900-3.500C-1.500-2.500 1.600-2.500 2.700-3.900 3.200-5.200 1.500-5.900.8-5M-1.900-6.700C-.8-6 .9-6.100 1.700-7.100 2-8.100 .8-8.500.3-7.800', null, 1.900, '#f7fffc'], ['M-3.800 0C-2 1.500 2.400 1.400 3.600-.5 4.300-2 2.200-2.900 1.200-1.900M-2.900-3.500C-1.500-2.500 1.600-2.500 2.700-3.900 3.200-5.200 1.500-5.900.8-5M-1.900-6.700C-.8-6 .9-6.100 1.700-7.100 2-8.100 .8-8.500.3-7.800', null, 1.150, '#1c7f88']];

/** Press a picture onto the page, its foot at (x, y), s pixels to its unit. soft: only in pencil. */
function press(g, parts, x, y, s, { tilt = 0, flip = false, soft = false } = {}) {
  const swell = 1 + 0.16 * Math.max(0, Math.log2(s / 1.5)); g.save(); g.translate(x, y); if (tilt) g.rotate(tilt); g.scale(flip ? -s : s, s); g.lineJoin = g.lineCap = 'round';
  for (const [d, fill, w, ink, dash] of parts) {
    const p = P(d); if (fill && !(soft && fill.length !== 7)) { g.fillStyle = soft ? PAPER : typeof fill === 'function' ? fill(g) : fill; g.fill(p); }
    if (w) { g.lineWidth = ((soft ? Math.min(1, w) : w) * swell) / s; g.strokeStyle = soft ? PENCIL : ink || INK; if (dash) g.setLineDash(dash); g.stroke(p); if (dash) g.setLineDash([]); }
  }
  g.restore();
}

/* ---------------------------------------------------------------- washes: thin colour laid under the ink */
const M = 1;
/** A pixel to each point of the ground, shaded for light from the top left of the page. */
export function washes(land, a) {
  const key = Math.round(a * 100); if (land.washes[key]) return land.washes[key];
  const { f, at } = land, W = f.W * M, H = f.H * M, out = { sea: make(W, H), land: make(W, H) }, gs = out.sea.getContext('2d'), gl = out.land.getContext('2d'), S = gs.createImageData(W, H), D = gl.createImageData(W, H);
  const C = { deep: rgb('#e4f3ef'), s1: rgb('#cdebe5'), s2: rgb('#aadfd7'), s3: rgb('#86d0c8'), bar: rgb('#cfe6c4'), sand: rgb('#f2e2b9'), wet: rgb('#dcc08c'), low: rgb('#d9ddae'), high: rgb('#c4d199'), deepgreen: rgb('#aabf7f'), tall: rgb('#98b06f'), rock: rgb('#bdbcab'), town: rgb('#e3deb4') };
  const mix = (o, p, t) => { for (let q = 0; q < 3; q++) o[q] += (p[q] - o[q]) * t; }, cs = Math.cos(a), sn = Math.sin(a), lx = -0.6 * cs - 0.8 * sn, lz = 0.6 * sn - 0.8 * cs;   // where the light comes from, in the world
  for (let j = 0, i = 0; j < H; j++) for (let u = 0; u < W; u++, i++) {
    const x = f.x0 + ((u + 0.5) / M - 0.5) * f.cell, z = f.z0 + ((j + 0.5) / M - 0.5) * f.cell, d = at(f.shore, x, z), y = at(f.h, x, z), n1 = vnoise(x * 0.043 + z * 0.021, z * 0.043 - x * 0.021 + 9), n2 = vnoise(x * 0.15 + z * 0.1 + 5, z * 0.15 - x * 0.1), blot = n1 * 0.65 + n2 * 0.35;
    if (d > -3) { const q = d + (n1 - 0.5) * 8 + (n2 - 0.5) * 1.5, c = [...C.deep]; mix(c, C.s1, 1 - smooth(14, 27, q)); mix(c, C.s2, 1 - smooth(6, 15, q)); mix(c, C.s3, 1 - smooth(1, 6, q)); mix(c, C.bar, smooth(-1.15, -0.55, y) * 0.75); S.data.set([c[0], c[1], c[2], 255], i * 4); }
    if (d < 3) {
      const g = at(f.grass, x, z) / 255, e = 1.5, gx = at(f.h, x + e, z) - at(f.h, x - e, z), gz = at(f.h, x, z + e) - at(f.h, x, z - e), slope = Math.hypot(gx, gz) / (2 * e), up = smooth(6, 10, y), c = [...C.sand];
      mix(c, C.wet, smooth(-4.5, -0.5, d + (n2 - 0.5) * 2.5) * 0.75); const green = [...C.low]; mix(green, C.high, up); mix(green, C.deepgreen, smooth(0.52, 0.66, blot) * 0.75); if (x < -58 && z > -24 && z < 46) mix(green, C.town, 0.55); mix(green, C.tall, at(f.tall, x, z) * 0.75);
      mix(c, green, smooth(0.35, 0.65, g + (n2 - 0.5) * 0.5)); mix(c, C.rock, smooth(1.3, 2.4, slope) * 0.45);
      const sh = clamp(((gx * lx + gz * lz) / (2 * e)) * -0.24, -0.13, 0.2) + (blot - 0.5) * 0.07; for (let q = 0; q < 3; q++) c[q] = clamp(c[q] * (1 - sh * (q === 2 ? 0.75 : 1)), 0, 255); D.data.set([c[0], c[1], c[2], 255], i * 4);
    }
  }
  gs.putImageData(S, 0, 0); gl.putImageData(D, 0, 0); return (land.washes[key] = out);
}
const lay = (g, V, img, f) => { g.save(); g.translate(V.w / 2, V.h / 2); g.rotate(V.a); g.scale(V.k, V.k); g.translate(-V.cx, -V.cz); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(img, f.x0 - f.cell / 2, f.z0 - f.cell / 2, f.W * f.cell, f.H * f.cell); g.restore(); };
let grain = null;
function tooth(g, w, h) { // the paper's own texture, over everything
  if (!grain) { grain = make(192, 192); const x = grain.getContext('2d'), im = x.createImageData(192, 192); let q = 11; for (let i = 0; i < 192 * 192; i++) { q = (q * 16807) % 2147483647; const s = 255 - (q / 2147483647) ** 3 * 13; im.data.set([s, s, s - 1, 255], i * 4); } x.putImageData(im, 0, 0); x.strokeStyle = '#8a9a8a'; x.globalAlpha = 0.09; x.lineWidth = 1; for (let i = 0; i < 90; i++) { q = (q * 16807) % 2147483647; const u = q % 192, v = (q >> 8) % 192, t = (q >> 16) % 7; x.beginPath(); x.moveTo(u, v); x.quadraticCurveTo(u + 4, v + t - 3, u + 7, v + t - 2); x.stroke(); } }
  g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = g.createPattern(grain, 'repeat'); g.fillRect(0, 0, w, h); g.restore();
}

/* ---------------------------------------------------------------- the chart */
const onPage = (V, p, m = 24) => p[0] > -m && p[1] > -m && p[0] < V.w + m && p[1] < V.h + m;
function shoreline(g, V, land) { g.beginPath(); for (const c of land.coast) if (!c.rock) trace(g, c.p.map(([x, z]) => V.at(x, z)), true); }
/** Hachures: strokes that run down the fall of the ground from a firm line along the lip, longer where the drop is greater and heavier where the light is behind it. */
function cliffs(g, V, land, soft, tone = '104,116,120') {
  for (const run of land.cliffs) {
    const small = run.length < 90, lip = small ? 0.9 : run[0].sea ? 2.2 : 1.3, step = Math.max(1, Math.round((soft ? 7 : small ? 4 : 2.9) / V.k / 0.5)), top = [], strokes = []; let seen = false;
    for (let i = 0, n = 0; i < run.length; i++) {
      const q = run[i], p = V.at(q.x - q.nx * lip, q.z - q.nz * lip); top.push(p); seen ||= onPage(V, p); if (i % step) continue; n++;
      const wob = (n * 0.618034) % 1, reach = q.sea ? q.down + 0.1 : Math.min(5.6, 0.9 + q.drop * 0.3), [nx, ny] = V.dir(q.nx, q.nz), shade = clamp(0.5 + (nx * 0.6 + ny * 0.8) * 0.5), end = reach * (n % 2 ? 0.86 + wob * 0.2 : 0.2 + wob * 0.45), bend = (wob - 0.5) * 0.5;
      strokes.push([p, V.at(q.x + q.nx * end - q.nz * bend, q.z + q.nz * end + q.nx * bend), shade, nx, ny, V.at(q.x + q.nx * reach, q.z + q.nz * reach)]);
    }
    if (!seen) continue;
    if (!soft) for (let i = 0; i < strokes.length - 1; i++) { const [a, , s, , , b] = strokes[i], [c, , , , , d] = strokes[i + 1]; g.fillStyle = `rgba(${tone},${(0.06 + s * s * 0.42).toFixed(2)})`; g.beginPath(); trace(g, [a, c, d, b], true); g.fill(); }
    g.fillStyle = soft ? PENCIL : INK; g.beginPath();
    for (const [a, b, s, nx, ny] of strokes) { const w = (soft ? 0.45 : 0.42 + s * 0.5) * (small ? 0.8 : 1); g.moveTo(a[0] - ny * w, a[1] + nx * w); g.lineTo(a[0] + ny * w, a[1] - nx * w); g.lineTo(b[0], b[1]); g.closePath(); }
    g.globalAlpha = soft ? 0.6 : run.low ? 0.5 : 0.8; g.fill(); g.globalAlpha = 1; if (!run.low) nib(g, top, false, (nx, ny, i) => (soft ? 0.45 : (small ? 0.4 : 0.52) + 0.42 * vnoise(i * 0.09, 3)));
  }
}
const slabs = (V, pts, hw) => pts.map(([x, z], i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [V.at(x - ((b[1] - a[1]) / l) * hw, z + ((b[0] - a[0]) / l) * hw), V.at(x + ((b[1] - a[1]) / l) * hw, z - ((b[0] - a[0]) / l) * hw)]; });
/** The causeway: two broken lengths of paving with a gap between that only a storm-cloak crosses. */
function causeway(g, V, soft) {
  const C = CAUSEWAY, len = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]), ink = soft ? PENCIL : INK; g.lineJoin = 'round';
  for (const [a, b, ragged] of [[C.a, C.b, 1], [C.d, C.c, 1]]) {
    const n = Math.max(2, Math.round(len(a, b) / 1.9)), pts = Array.from({ length: n + 1 }, (_, i) => [lerp(a[0], b[0], i / n), lerp(a[1], b[1], i / n)]), e = slabs(V, pts, C.hw + 0.25), L = e.map((q) => q[0]), R = e.map((q) => q[1]), end = V.at(lerp(a[0], b[0], 1 + 0.9 / len(a, b)), lerp(a[1], b[1], 1 + 0.9 / len(a, b)));
    const torn = [L[n], [lerp(L[n][0], end[0], 0.5), lerp(L[n][1], end[1], 0.5)], [lerp(L[n][0], R[n][0], 0.45), lerp(L[n][1], R[n][1], 0.45)], [lerp(R[n][0], end[0], 0.9), lerp(R[n][1], end[1], 0.9)], R[n]];
    g.beginPath(); trace(g, [...L.slice(0, n), ...(ragged ? torn : []), ...R.slice(0, n).reverse()], true); g.fillStyle = soft ? PAPER : '#c3c6b8'; g.fill(); g.strokeStyle = ink; g.lineWidth = 1.2; g.stroke();
    if (!soft) { g.beginPath(); for (let i = 1; i < n; i++) { g.moveTo(...L[i]); g.lineTo(...R[i]); } g.lineWidth = 0.7; g.globalAlpha = 0.6; g.stroke(); g.globalAlpha = 1; }
  }
  if (!soft) { g.fillStyle = '#8c989a'; g.lineWidth = 0.8; for (const [t, o, r] of [[0.42, 0.6, 0.8], [0.55, -1.2, 0.6], [0.63, 0.9, 0.7]]) { const p = V.at(lerp(C.a[0], C.d[0], t) + o, lerp(C.a[1], C.d[1], t) + o * 2); g.beginPath(); g.ellipse(p[0], p[1], r * V.k * 0.9, r * V.k * 0.6, 0, 0, 7); g.fill(); g.stroke(); } }
}
function jetty(g, V, soft) {
  const J = JETTY, quad = (x0, z0, x1, z1) => [V.at(x0, z0), V.at(x1, z0), V.at(x1, z1), V.at(x0, z1)]; g.lineJoin = 'round'; g.strokeStyle = soft ? PENCIL : INK; g.fillStyle = soft ? PAPER : '#c2a57d';
  g.beginPath(); trace(g, quad(J.x - J.hw, J.z0, J.x + J.hw, J.z1 - 4.4), true); trace(g, quad(J.x - 4.3, J.z1 - 4.9, J.x + 4.3, J.z1), true); g.fill(); g.lineWidth = 1.1; g.stroke(); if (soft) return;
  g.beginPath(); const step = Math.max(1.1, 2.6 / V.k); for (let z = J.z0 + step; z < J.z1 - 5; z += step) { g.moveTo(...V.at(J.x - J.hw, z)); g.lineTo(...V.at(J.x + J.hw, z)); } for (let x = J.x - 4.3 + step; x < J.x + 4.2; x += step) { g.moveTo(...V.at(x, J.z1 - 4.9)); g.lineTo(...V.at(x, J.z1)); } g.lineWidth = 0.6; g.globalAlpha = 0.55; g.stroke(); g.globalAlpha = 1;
}
/** The arena is a tide-clock let into the rock: brass ring, eight-pointed star, twelve marks. */
function arena(g, V, soft) {
  const [X, Y] = V.at(ARENA.x, ARENA.z), R = ARENA.r * V.k, spoke = (a, r) => { const [x, y] = V.dir(Math.cos(a), Math.sin(a)); return [X + x * r * R, Y + y * r * R]; }; g.lineJoin = 'round';
  g.beginPath(); g.arc(X, Y, R, 0, 7); g.fillStyle = soft ? PAPER : '#c9cec2'; g.fill(); g.strokeStyle = soft ? PENCIL : INK; g.lineWidth = soft ? 1 : 1.5; g.stroke(); if (soft) return;
  g.beginPath(); g.arc(X, Y, R * 0.62, 0, 7); g.fillStyle = '#9fb0ab'; g.fill(); g.strokeStyle = BRASS; g.lineWidth = Math.max(1.2, R * 0.06); g.stroke();
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; g.beginPath(); g.moveTo(...spoke(a, 0.72)); g.lineTo(...spoke(a, 0.9)); g.strokeStyle = i % 3 ? '#3f5a68' : RED; g.lineWidth = Math.max(1, R * 0.055); g.stroke(); }
  for (const odd of [1, 0]) for (let i = odd; i < 8; i += 2) { const a = (i / 8) * Math.PI * 2; g.beginPath(); trace(g, [spoke(a, odd ? 0.44 : 0.6), spoke(a + 0.5, odd ? 0.1 : 0.14), [X, Y], spoke(a - 0.5, odd ? 0.1 : 0.14)], true); g.fillStyle = odd ? '#3f5a68' : '#f3ecdd'; g.fill(); g.strokeStyle = INK; g.lineWidth = 0.6; g.stroke(); }
}
/** Everything drawn standing up, nearest the bottom of the page last. In ink where o.ok(x, z) says the ground has been charted; the great landmarks show from anywhere, so until then they stand in pencil. */
function pictures(g, V, land, o) {
  const { k } = V, list = [], lean = (k / 1.9) ** 1.5, some = (a, n) => a.slice(0, Math.min(a.length, Math.round(n * lean)));
  const add = (x, z, parts, unit, more) => { const p = V.at(x, z), ok = o.ok(x, z); if ((ok || more?.far) && onPage(V, p, 90)) list.push([p[1], parts, p[0], p[1], unit, { ...more, soft: !ok }]); };
  for (const q of some(land.gorse, 26)) add(q.x, q.z, GORSE, grow(k, 1.1) * (0.85 + q.s * 0.12));
  for (const q of land.stones) if (q.sea || q.s || k > 3) add(q.x, q.z, ROCKS[q.s], q.r * (q.sea ? Math.max(k, 1.6) : Math.max(2, k * 0.85)), { far: q.sea });
  for (const [i, [x, z]] of TREES.entries()) add(x, z, TREE, grow(k, 1.25) * (0.9 + (i % 3) * 0.1));
  HOUSES.forEach((b, i) => add(b.x, b.z + 2, cottage(b, i), grow(k, 1.62) * (b.w > 8 ? 1.22 : 1), { flip: Math.sin(b.ry) < -0.2 || i % 3 === 1 }));
  add(KEEPER.x, KEEPER.z + 1, cottage({ ...KEEPER, tile: '#5b7188' }, 1), grow(k, 1.35), { flip: true });
  add(TOWER.x, TOWER.z + 1, TOWERBELL, grow(k, 1.42), { tilt: 0.07 }); add(SQUARE.x, SQUARE.z, SIGNPOST, grow(k, 1.05)); if (k > 2.5) for (const [x, z, a, b] of STALLS) add(x, z + 1, STALL(a, b), grow(k, 1.12));
  for (const [ox, oz, b] of k < 3.4 ? [[1, 1.5, [[-1.9, 1.05], [0.9, 1.35]]]] : [[-3.6, 3.4, [[-1.5, 0.9], [1.4, 0.75]]], [4.6, 2.2, [[-1.4, 0.7], [1.3, 1]]], [1.5, -5.6, [[-2, 0.7], [0, 1], [2, 0.75]]]]) add(BELLYARD.x + ox, BELLYARD.z + oz, [...FRAME, ...b.map((q) => HUNG(...q))], grow(k, k < 3.4 ? 1.75 : 1.05));
  for (const b of o.boats || []) add(b.x, b.z, b.big ? [...BOAT(SLATE), ...SMACK] : BOAT(BRASS), grow(k, b.big ? 1.45 : 1.15), { flip: b.big });
  add(ARCH.x, ARCH.z + 1, ROCKARCH, grow(k, 1.3)); add(CRAG.x, CRAG.z + 1, CAIRN, grow(k, 1.5)); for (const [x, z] of [[-28.5, 3.4], [-6.4, -10], [34, -18], [-57, -30], [26, -41.6]]) add(x, z, CAIRN, grow(k, 1.05));
  add(80, 3, CAVEMOUTH, grow(k, 1.18)); add(WRECK.x, WRECK.z + (V.s ? 7 : 2), HULL, grow(k, V.s ? 1.22 : 1.36, 0.95));   // she lies along the beach: stand her clear of the path when the chart is turned
  if (o.wind) for (const u of o.wind) add(u.x, u.z, WIND, grow(k, 1.2));
  add(GATE.x, GATE.z + 2, GATEHOUSE(o.open), grow(k, 1.12, 0.86), { far: true }); add(NEEDLE.x, NEEDLE.z + 1, FLAG, grow(k, 1.35), { far: true });
  for (let i = 0; i < 11; i++) { const a = (i / 11) * Math.PI * 2 + 0.29, dx = Math.sin(a), dz = Math.cos(a); if (dz > 0.88 || (dx > 0.72 && dz > -0.1 && dz < 0.75) || dz < -0.86) continue; add(SHRINE.x + dx * 8, SHRINE.z + dz * 8, SLAB, grow(k, 1.28) * (0.9 + ((i * 37) % 10) * 0.03), { flip: i % 2 > 0, far: true }); }
  add(SHRINE.x, SHRINE.z - 7.6, TRILITH, grow(k, 1.22, 0.86), { far: true }); add(LIGHT.x, LIGHT.z + 1, LIGHTHOUSE(o.lit), grow(k, 1.5, 0.86), { far: true });
  list.sort((a, b) => a[0] - b[0]); for (const [, parts, x, y, unit, more] of list) press(g, parts, x, y, unit, more);
}
/** Small growth, dots and flowers: too many to press one by one, so each kind goes down in a single stroke. */
function growth(g, V, land, ok) {
  const { k } = V, lean = (k / 1.9) ** 1.6, some = (a, n) => a.slice(0, Math.min(a.length, Math.round(n * lean))), page = (q) => { const p = V.at(q.x, q.z); return onPage(V, p, 6) && ok(q.x, q.z) ? p : null; }; g.lineCap = 'round';
  g.beginPath(); for (const q of some(land.sand, 760)) { const p = page(q); if (p) { g.moveTo(p[0] + 0.7, p[1]); g.arc(p[0], p[1], 0.7, 0, 7); } } g.fillStyle = '#9b7648'; g.globalAlpha = 0.75; g.fill(); g.globalAlpha = 1;
  const t = clamp(grow(k, 1), 0.85, 2.2); g.beginPath(); for (const q of some(land.tufts, 170)) { const p = page(q); if (p) { g.moveTo(p[0] - 0.8 * t, p[1]); g.quadraticCurveTo(p[0] - 1.4 * t, p[1] - 2 * t, p[0] - 2.6 * t, p[1] - 3 * t); g.moveTo(p[0], p[1]); g.lineTo(p[0] + (q.s - 1) * 0.5 * t, p[1] - 4.2 * t); g.moveTo(p[0] + 0.8 * t, p[1]); g.quadraticCurveTo(p[0] + 1.4 * t, p[1] - 1.8 * t, p[0] + 2.5 * t, p[1] - 2.7 * t); } } g.strokeStyle = '#5a7436'; g.lineWidth = 0.95 * Math.sqrt(t); g.stroke();
  const stems = some(land.reeds, 330).map((q) => [page(q), q.s]).filter((q) => q[0]).sort((a, b) => a[0][1] - b[0][1]); g.beginPath(); for (const [p, s] of stems) { g.moveTo(p[0], p[1]); g.quadraticCurveTo(p[0] + 0.3 * t, p[1] - 3 * t, p[0] + (1.2 + s * 0.6) * t, p[1] - 5.6 * t); } g.strokeStyle = '#4f7a4a'; g.lineWidth = 1.1 * Math.sqrt(t); g.stroke();
  g.beginPath(); for (const [p, s] of stems) { if (!s) continue; const x = p[0] + (1.2 + s * 0.6) * t, y = p[1] - 5.6 * t; g.moveTo(x, y); g.lineTo(x + 0.5 * t, y - 1.4 * t); } g.strokeStyle = '#c9ab68'; g.lineWidth = 1.6 * Math.sqrt(t); g.stroke();
  for (const [c, m] of [['#d9688a', 0], ['#f0a3b8', 1]]) { g.beginPath(); for (const q of some(land.thrift, 330)) { if (q.s % 2 !== m) continue; const p = page(q); if (p) { const r = 1.05 * Math.sqrt(t); g.moveTo(p[0] + r, p[1]); g.arc(p[0], p[1], r, 0, 7); } } g.fillStyle = c; g.fill(); }
}
/** Rhumb lines, soundings and small seas, for the water nobody walks on. */
function openWater(g, V, land, o) {
  const lean = (V.k / 1.9) ** 2, [rx, ry] = V.at(...o.rose); g.lineCap = 'round';
  g.beginPath(); for (let i = 0; i < 32; i++) { const a = (i * Math.PI) / 16 + V.a, r = i % 4 ? 0.0 : 0; g.moveTo(rx + Math.cos(a) * r, ry + Math.sin(a) * r); g.lineTo(rx + Math.cos(a) * 4000, ry + Math.sin(a) * 4000); } g.strokeStyle = SEA; g.lineWidth = 0.7; g.globalAlpha = 0.13; g.stroke(); g.globalAlpha = 1;
  const t = clamp(grow(V.k, 1), 0.9, 1.7); g.beginPath(); for (const q of land.swell.slice(0, Math.min(land.swell.length, 150 * lean))) { const [x, y] = V.at(q.x, q.z); if (!onPage(V, [x, y])) continue; for (const u of q.s ? [0] : [0, 1]) { const a = x + u * 9 * t, b = y + u * 3 * t; g.moveTo(a - 5 * t, b); g.quadraticCurveTo(a - 2.6 * t, b - 3 * t, a, b); g.quadraticCurveTo(a + 2.2 * t, b - 2.6 * t, a + 4.6 * t, b - 0.3 * t); } } g.strokeStyle = '#2f8e96'; g.lineWidth = 1; g.globalAlpha = 0.5; g.stroke(); g.globalAlpha = 1;
}
/** Eight points in ink and brass, red for north, and the twelve waves around it, the last of them small while anyone remembers why. */
export function rose(g, x, y, r, a, gone, rays = false) {
  g.save(); g.translate(x, y); g.rotate(a); g.lineJoin = 'round'; g.beginPath(); g.arc(0, 0, r * 0.74, 0, 7); g.fillStyle = '#eaf5f0'; g.fill(); g.lineWidth = 1; g.strokeStyle = INK; g.stroke(); g.beginPath(); g.arc(0, 0, r * 0.57, 0, 7); g.stroke();
  if (rays) for (let i = 0; i < 12; i++) { g.save(); g.rotate(((i + 0.5) / 12) * Math.PI * 2); g.beginPath(); g.moveTo(-r * 0.075, -r * 0.6); g.lineTo(0, -r * 0.72); g.lineTo(r * 0.075, -r * 0.6); g.closePath(); g.fillStyle = i === 11 ? '#54cdbb' : '#c9764a'; g.fill(); g.restore(); }
  else for (let i = 0; i < 12; i++) { g.save(); g.rotate(((i + 0.5) / 12) * Math.PI * 2); const s = i === 11 && !gone ? 0.45 : 1, w = r * 0.13, q = r * 0.6; g.beginPath(); g.moveTo(-w, -q); g.quadraticCurveTo(-w * 0.2, -q - r * 0.02, w * 0.1, -q - r * 0.12 * s); g.quadraticCurveTo(w * 0.35, -q - r * 0.05 * s, w, -q); g.closePath(); g.fillStyle = i === 11 && !gone ? '#54cdbb' : SEA; g.fill(); g.restore(); }
  for (const [n, len, wide] of [[1, 0.6, 0.12], [0, 1, 0.17]]) for (let i = 0; i < 4; i++) { g.save(); g.rotate((i * Math.PI) / 2 + (n * Math.PI) / 4); for (const s of [-1, 1]) { g.beginPath(); g.moveTo(0, -r * len); g.lineTo(s * r * wide, -r * wide); g.lineTo(0, 0); g.closePath(); g.fillStyle = s < 0 ? FOAM : n ? SLATE : i ? BRASS : RED; if (s < 0 && !n && !i) g.fillStyle = '#f08a78'; g.fill(); } g.beginPath(); trace(g, [[0, -r * len], [r * wide, -r * wide], [0, 0], [-r * wide, -r * wide]], true); g.lineWidth = 1.1; g.stroke(); g.restore(); }
  g.beginPath(); g.arc(0, 0, r * 0.075, 0, 7); g.fillStyle = AQUA; g.fill(); g.stroke(); g.restore();
  const [nx, ny] = [Math.sin(a), -Math.cos(a)], size = Math.max(16, r * 0.4); g.font = `800 ${size}px "Alegreya Sans", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = INK; g.fillText('N', x + nx * (r + size * 0.5), y + ny * (r + size * 0.5) + size * 0.06); g.textBaseline = 'alphabetic';
}

/* ---------------------------------------------------------------- the whole chart */
function ground(g, V, land, o) {
  const W = washes(land, V.a), { k } = V; g.fillStyle = '#e4f3ef'; g.fillRect(0, 0, V.w, V.h); lay(g, V, W.sea, land.f); openWater(g, V, land, o);
  // still water: lines that keep the shore's shape and fade as they leave it
  g.lineJoin = g.lineCap = 'round'; g.strokeStyle = '#1f7f88'; for (const [d, al, w, dash] of [[4.2, 0.7, 1.1], [9, 0.48, 1, [26, 4, 60, 5]], [15.5, 0.32, 0.9, [18, 7, 34, 9]], [23.5, 0.2, 0.9, [12, 10, 22, 14]]]) { g.beginPath(); for (const c of land.ring(clamp(d / k, 0.9, 13))) trace(g, c.p.map(([x, z]) => V.at(x, z)), true); g.globalAlpha = al; g.lineWidth = w; g.setLineDash(dash || []); g.stroke(); }
  g.beginPath(); for (const c of land.shoal) trace(g, c.p.map(([x, z]) => V.at(x, z)), true); g.setLineDash([0.1, 4.4]); g.lineWidth = 1.7; g.globalAlpha = 0.5; g.stroke(); g.setLineDash([]); g.globalAlpha = 1;
  // the land, its washes held inside the coast
  g.save(); shoreline(g, V, land); g.clip(); lay(g, V, W.land, land.f);
  g.lineJoin = 'round'; for (const [w, al] of [[9, 0.1], [4.5, 0.14]]) { shoreline(g, V, land); g.strokeStyle = '#7a6236'; g.lineWidth = w; g.globalAlpha = al; g.stroke(); } g.globalAlpha = 1;   // colour gathers where a wash dries
  const line = (p) => { g.beginPath(); trace(g, p.map(([x, z]) => V.at(x, z))); }; g.lineCap = 'round';
  for (const t of land.tracks) { line(t.p); g.strokeStyle = '#f7edd0'; g.globalAlpha = 0.9; g.lineWidth = Math.max(3.2, k * 1.7); g.stroke(); } g.globalAlpha = 1;
  g.beginPath(); for (const c of land.streets) trace(g, c.p.map(([x, z]) => V.at(x, z)), true); g.fillStyle = '#efe6cf'; g.fill('evenodd'); g.strokeStyle = INK; g.globalAlpha = 0.55; g.lineWidth = 0.9; g.stroke(); g.globalAlpha = 1;
  if (k > 3) { g.beginPath(); const r = k * 0.3; for (const q of land.setts) { const p = V.at(q.x, q.z); if (!onPage(V, p, 8) || !o.ok(q.x, q.z)) continue; g.moveTo(p[0] - r, p[1]); g.quadraticCurveTo(p[0] - r, p[1] - r * 0.95, p[0] + (q.s - 1) * r * 0.2, p[1] - r); g.quadraticCurveTo(p[0] + r, p[1] - r * 0.9, p[0] + r, p[1]); } g.strokeStyle = '#8f8466'; g.lineWidth = 0.9; g.globalAlpha = clamp((k - 3) / 2, 0, 0.7); g.stroke(); g.globalAlpha = 1; }   // cobbles, once you are close enough to turn an ankle on them
  cliffs(g, V, land); g.restore();
  growth(g, V, land, o.ok);
  g.lineCap = 'round'; for (const t of land.tracks) { line(t.p); g.strokeStyle = '#6a4630'; g.lineWidth = clamp(k * 0.55, 1.35, 2.6); g.setLineDash([k > 4 ? 9 : 5, k > 4 ? 7 : 4.2]); g.stroke(); } g.setLineDash([]);
  g.fillStyle = INK; for (const c of land.coast) { if (c.rock) continue; const p = c.p.map(([x, z]) => V.at(x, z)), big = p.length > 200 ? 1 : 0.8, wide = clamp(k / 1.9, 0.9, 1.5) * big; nib(g, p, true, (nx, ny, i) => wide * (0.66 + 0.6 * Math.max(0, nx * 0.6 + ny * 0.8) + 0.25 * vnoise(i * 0.17, 1)) * (1 - 0.5 * c.sheer[i])); }
  if (o.cave) { g.beginPath(); for (const c of land.cave) trace(g, c.p.map(([x, z]) => V.at(x, z)), true); g.fillStyle = '#16606b'; g.globalAlpha = 0.2; g.fill(); g.globalAlpha = 1; g.strokeStyle = '#0e6470'; g.lineWidth = 1.5; g.setLineDash([5, 4]); g.stroke(); g.setLineDash([]); }
  for (const [a, b] of WALL) for (const [c, w] of [[INK, Math.max(4.4, k * 1.5 + 2)], ['#b9beb2', Math.max(2.3, k * 1.5)]]) { g.beginPath(); g.moveTo(...V.at(...a)); g.lineTo(...V.at(...b)); g.lineCap = 'butt'; g.strokeStyle = c; g.lineWidth = w; g.stroke(); if (c !== INK) { const n = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / Math.max(2.6, 5 / k)); g.beginPath(); for (let i = 1; i < n; i++) { const p = V.at(lerp(a[0], b[0], i / n), lerp(a[1], b[1], i / n)), [dx, dy] = V.dir(1, 0), q = w * 0.5; g.moveTo(p[0] - dx * q, p[1] - dy * q); g.lineTo(p[0] + dx * q, p[1] + dy * q); } g.strokeStyle = INK; g.globalAlpha = 0.6; g.lineWidth = 0.8; g.stroke(); g.globalAlpha = 1; } }
  { const q = [[-111, 44.2], [JETTY.x - 1.7, 44.2]], r = [[JETTY.x + 1.7, 44.2], [-64, 44.2]]; for (const [a, b] of [q, r]) for (const [c, w, d] of [[INK, Math.max(3.6, k * 1.1 + 1.6)], ['#c3c6b8', Math.max(1.9, k * 1.1), [k * 2.1, 0.9]]]) { g.beginPath(); g.moveTo(...V.at(...a)); g.lineTo(...V.at(...b)); g.lineCap = 'butt'; g.setLineDash(d || []); g.strokeStyle = c; g.lineWidth = w; g.stroke(); g.setLineDash([]); } }
  jetty(g, V); causeway(g, V); arena(g, V);
}

/** The same island as an older hand left it, for ground you have not walked: outline and cliffs in pencil, squared up ready for ink. */
function pencil(g, V, land) {
  g.save(); shoreline(g, V, land); g.clip(); g.strokeStyle = PENCIL; g.lineWidth = 0.8; g.globalAlpha = 0.3; g.beginPath();
  for (let x = -161; x <= 162; x += 13.5) { g.moveTo(...V.at(x, -126)); g.lineTo(...V.at(x, 126)); } for (let z = -119; z <= 122; z += 13.5) { g.moveTo(...V.at(-165, z)); g.lineTo(...V.at(165, z)); } g.stroke();
  g.globalAlpha = 0.42; g.lineJoin = 'round'; g.beginPath(); for (const c of land.folds) trace(g, c.p.map(([x, z]) => V.at(x, z)), c.closed); g.setLineDash([11, 5]); g.stroke(); g.setLineDash([]); g.restore();
  cliffs(g, V, land, true); g.fillStyle = g.strokeStyle = PENCIL; for (const c of land.coast) if (!c.rock) nib(g, c.p.map(([x, z]) => V.at(x, z)), true, (nx, ny, i) => 0.6 + 0.35 * vnoise(i * 0.2, 4));
  g.lineWidth = 0.8; g.globalAlpha = 0.45; g.beginPath(); for (const c of land.coast) if (!c.rock) trace(g, c.p.map(([x, z], i) => { const p = V.at(x, z), q = 2.2 + vnoise(i * 0.06, 9) * 2; return [p[0] + q, p[1] + q * 0.6]; }), true); g.stroke(); g.globalAlpha = 1;   // a second, looser go at the outline
  causeway(g, V, true); arena(g, V, true); jetty(g, V, true);
}
/** Paper for the land and its shallows, to lay over whatever has not been walked. */
function blank(land) {
  if (land.blank) return land.blank; const { W, H, shore } = land.f, c = make(W, H), x = c.getContext('2d'), im = x.createImageData(W, H), [r, g, b] = rgb(PAPER);
  for (let i = 0; i < W * H; i++) im.data.set([r, g, b, 245 * (1 - smooth(4, 13, shore[i]))], i * 4); x.putImageData(im, 0, 0); return (land.blank = c);
}
/** Ink the part of the world V looks at onto a fresh canvas, dpr pixels to the page's own.
 *  o: { ok(x, z), walked: canvas whose alpha is where you have been (none: everywhere), rose: [x, z], roseSize, open, lit, gone, wind, boats, cave } */
export function chartSheet(V, dpr, land, o) {
  const c = make(V.w * dpr, V.h * dpr), g = c.getContext('2d'); g.scale(dpr, dpr); ground(g, V, land, o);
  if (o.walked) {
    const over = make(V.w * dpr, V.h * dpr), q = over.getContext('2d'); q.scale(dpr, dpr); lay(q, V, blank(land), land.f); pencil(q, V, land); q.globalCompositeOperation = 'destination-out'; lay(q, V, o.walked, land.f);
    g.drawImage(over, 0, 0, V.w, V.h); over.width = over.height = 1;                                  // hand the memory back at once: phones are short of it
  }
  pictures(g, V, land, o); rose(g, ...V.at(...o.rose), o.roseSize, V.a, o.gone); tooth(g, V.w, V.h); return c;
}

/** The corner chart's own copy: straight down from above, because it turns under the player, and bolder, because it is read at the size of a coin. North up, k pixels to the metre. */
export function coinSheet(V, land) {
  const c = make(V.w, V.h), g = c.getContext('2d'), W = washes(land, 0), { k } = V, u = k / 2.6, map = (p) => p.map(([x, z]) => V.at(x, z)); g.fillStyle = '#e4f3ef'; g.fillRect(0, 0, V.w, V.h); lay(g, V, W.sea, land.f); g.lineJoin = g.lineCap = 'round';
  g.strokeStyle = '#1f7f88'; for (const [d, a] of [[2.6, 0.7], [6, 0.35]]) { g.beginPath(); for (const q of land.ring(d)) trace(g, map(q.p), true); g.globalAlpha = a; g.lineWidth = 1.6 * u; g.stroke(); } g.globalAlpha = 1;
  g.save(); shoreline(g, V, land); g.clip(); lay(g, V, W.land, land.f);
  for (const t of land.tracks) { g.beginPath(); trace(g, map(t.p)); g.strokeStyle = '#fff5da'; g.lineWidth = 7 * u; g.stroke(); }
  g.beginPath(); for (const q of land.streets) trace(g, map(q.p), true); g.fillStyle = '#f3ead2'; g.fill('evenodd'); g.strokeStyle = '#16202b99'; g.lineWidth = 1.4 * u; g.stroke();
  for (const run of land.cliffs) { const top = [], face = []; for (const q of run) { top.push(V.at(q.x - q.nx, q.z - q.nz)); face.push(V.at(q.x + q.nx * Math.min(q.down + 0.3, 2.4), q.z + q.nz * Math.min(q.down + 0.3, 2.4))); } g.beginPath(); trace(g, [...top, ...face.reverse()], true); g.fillStyle = '#7f8c90'; g.fill(); face.reverse(); g.beginPath(); for (let i = 0; i < run.length; i += 5) { g.moveTo(...top[i]); g.lineTo(...face[i]); } g.strokeStyle = INK; g.lineWidth = 1.4 * u; g.stroke(); g.beginPath(); trace(g, top); g.lineWidth = 2 * u; g.stroke(); }
  for (const t of land.tracks) { g.beginPath(); trace(g, map(t.p)); g.setLineDash([7 * u, 6 * u]); g.strokeStyle = '#6a4630'; g.lineWidth = 2.8 * u; g.stroke(); } g.setLineDash([]); g.restore();
  g.fillStyle = '#5a7f46'; for (const q of land.reeds) { const [x, y] = V.at(q.x, q.z); g.fillRect(x - 1.2 * u, y - 1.2 * u, 2.4 * u, 2.4 * u); }
  shoreline(g, V, land); g.strokeStyle = INK; g.lineWidth = 3.4 * u; g.stroke();
  for (const [a, b] of WALL) for (const [ink, w] of [[INK, 6.4], ['#c3c6b8', 3]]) { g.beginPath(); g.moveTo(...V.at(...a)); g.lineTo(...V.at(...b)); g.strokeStyle = ink; g.lineWidth = w * u; g.stroke(); }
  jetty(g, V); causeway(g, V); arena(g, V); g.strokeStyle = INK;
  for (const b of [...HOUSES, { ...KEEPER, w: 6.4, d: 5 }, { ...TOWER, ry: 0.35, w: 5, d: 5 }]) {
    const cs = Math.cos(b.ry), sn = Math.sin(b.ry), at = (a, d) => V.at(b.x + a * cs + d * sn, b.z - a * sn + d * cs), hw = b.w / 2 + 0.5, hd = b.d / 2 + 0.6; g.beginPath(); trace(g, [at(-hw, -hd), at(hw, -hd), at(hw, hd), at(-hw, hd)], true); g.fillStyle = TILE; g.fill(); g.lineWidth = 2 * u; g.stroke(); g.beginPath(); trace(g, [at(-hw, 0), at(hw, 0), at(hw, hd), at(-hw, hd)], true); g.fillStyle = '#7d93a6'; g.fill(); g.stroke();
  }
  { const n = 20, cs = Math.cos(WRECK.ry), sn = Math.sin(WRECK.ry), side = (s) => (s < 0.55 || s > 0.68 ? 4.6 * Math.sqrt(Math.max(0.02, 1 - (Math.max(0, s - 0.55) / 0.45) ** 2)) * (s < 0.12 ? 0.8 : 1) : 0), at = (a, s) => V.at(WRECK.x + a * cs + (s * 34 - 17) * sn, WRECK.z - a * sn + (s * 34 - 17) * cs); for (const [a, b] of [[0, 0.52], [0.66, 1]]) { const L = [], R = []; for (let i = 0; i <= n; i++) { const s = a + ((b - a) * i) / n; L.push(at(-side(s) || -3.9, s)); R.push(at(side(s) || 3.9, s)); } g.beginPath(); trace(g, [...L, ...R.reverse()], true); g.fillStyle = '#7a5c42'; g.fill(); g.lineWidth = 2 * u; g.stroke(); } }
  for (const [x, z, col, r] of [[SHRINE.x, SHRINE.z, '#a4aea9', 1.6]]) for (let i = 0; i < 9; i++) { const a = i * 0.698 + 0.3, [X, Y] = V.at(x + Math.sin(a) * 8, z + Math.cos(a) * 8); g.beginPath(); g.arc(X, Y, r * k, 0, 7); g.fillStyle = col; g.fill(); g.lineWidth = 1.8 * u; g.stroke(); }
  for (const [r, col] of [[5.6, INK], [5, RED], [3.6, '#f8f2e6'], [2.2, RED]]) { const [X, Y] = V.at(LIGHT.x, LIGHT.z); g.beginPath(); g.arc(X, Y, r * k, 0, 7); g.fillStyle = col; g.fill(); }
  for (const q of land.stones) if (q.sea || q.s === 2) { const [X, Y] = V.at(q.x, q.z), r = q.r * k * (q.sea ? 0.75 : 0.9); g.beginPath(); for (let i = 0; i < 6; i++) { const a = i * 1.047 + q.s; g[i ? 'lineTo' : 'moveTo'](X + Math.cos(a) * r, Y + Math.sin(a) * r * 0.85); } g.closePath(); g.fillStyle = '#93a0a1'; g.fill(); g.lineWidth = 1.8 * u; g.stroke(); }
  { const [X, Y] = V.at(78.6, 2); g.beginPath(); g.arc(X, Y, 3 * k, 0, 7); g.fillStyle = INK; g.fill(); g.beginPath(); g.arc(X, Y, 1.2 * k, 0, 7); g.fillStyle = AQUA; g.fill(); }
  { const cs = Math.cos(ARCH.ry), sn = Math.sin(ARCH.ry), at = (a, d) => V.at(ARCH.x + a * cs + d * sn, ARCH.z - a * sn + d * cs); g.beginPath(); trace(g, [at(-1.8, -6), at(1.8, -6), at(1.8, 6), at(-1.8, 6)], true); g.fillStyle = '#93a0a1'; g.fill(); g.lineWidth = 2 * u; g.stroke(); }
  return c;
}
export { make, press, trace, P, WIND, grow, nib, lay, tooth, onPage, cliffs, slabs, rgb, cottage, LIGHTHOUSE, BOAT, CAIRN, DARK, LIME, STONE, TEAL, TILE, WOOD };
