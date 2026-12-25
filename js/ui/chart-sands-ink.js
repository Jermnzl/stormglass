// The Vitrine on paper. An older hand drew it as a bay: soundings, still water, a shore. Wherever you have walked, the desert has been inked in over the top.
// Same pens as the isle's chart (chart-ink.js); the survey is chart-sands.js. Land and lines turn with the chart, the little pictures always stand upright.
import { clamp, lerp, smooth, vnoise } from '../world/util.js';
import { AQUA, BRASS, DARK, FOAM, INK, LIME, PAPER, PENCIL, RED, SEA, SLATE, STONE, WIND, WOOD, cliffs, grow, lay, make, nib, onPage, press, rgb, rose, tooth, trace } from './chart-ink.js';

const EARTH = '#7a4a3a', FOLD = '#b97f63', GLASS = '#86dccb', SHINE = '#d9fbf2', BRICK = '#c07f60', CREAM = '#efe0c6', ROCKTONE = '150,88,70', DUSKY = '#8d6f86', SHADE = '#3a243c33', LINE = '#16202b88';

/* ---------------------------------------------------------------- the little pictures: [path, fill, line width in pixels, line colour] */
/** Houses in Drydock are ships turned over, keels for ridge beams. A long one lies along its lane; a sawn one has its cut end for a front and the bow going away behind. */
const PANE = ['#7ff0dc', '#ffd98a', '#e58aa6', '#8fd2ee'], hex = (n) => (typeof n === 'number' ? '#' + n.toString(16).padStart(6, '0') : n);
const HOUSE = (b, i) => {
  const c = hex(b.paint ?? '#8a5f48'), band = hex(b.band ?? '#efe0c6'), door = hex(b.door ?? '#24384a'), glow = PANE[i % 4];
  return b.kind === 'sawn' ? [['M3.200.3C3.900-3 3-5.900.200-7.600 3.500-7.500 6.900-6.200 9-3.800 7.900-1.900 5.800-.3 3.200.3Z', c, 1.05], ['M3.200.3C3.900-3 3-5.900.200-7.600L1.300-7.500C4.600-5.500 5.200-2.800 4.900-.2Z', SHADE, 0], ['M4-2.300C5.800-2.500 7.400-3 8.600-3.900M3.300-4.900C5-4.800 6.600-4.600 8.200-4.600', null, 0.6, LINE], ['M.2-7.600C3.500-7.500 6.900-6.200 9-3.800', null, 1.700, DARK], ['M-4.200.3C-4.900-3-4-5.900 0-8 4-5.900 4.900-3 4.200.3Z', c, 1.05], ['M-3.200.3C-3.700-2.700-3-5.100 0-6.700 3-5.100 3.700-2.700 3.200.3Z', band, 0.6], ['M-1.100.2V-2.700C-.9-3.500.9-3.500 1.100-2.700V.2Z', door, 0.6], ['M0-4.700h.1', null, 3.300], ['M0-4.700h.1', null, 1.900, glow]]
    : [['M-6.600.3C-7.100-2.500-6.300-5.200-3.700-6.300L4.700-6.900C6.700-6 7.300-3 7 .2Z', c, 1.05], ['M-6.900-2.600C-2-3.400 3-3.600 7-3.200L6.800-4.400C3-4.800-2-4.600-6.500-3.900Z', band, 0], ['M2.800.3C4.300-2.400 4.500-5 3.700-6.800L4.700-6.900C6.700-6 7.300-3 7 .2Z', SHADE, 0], ['M-6.800-1.300C-2-1.900 3-2.100 7-1.700M-5.600-5.200C-1.600-5.900 3-6.100 6.300-5.800', null, 0.6, LINE], ['M-5.600-5.200-4.300-6.700 5.400-7.500 7.400-5.300', null, 1.700, DARK], ['M-1.500.2V-2.700C-1.300-3.600.7-3.600.9-2.700V.2Z', door, 0.6], ['M-4.200-1.400h.1M3.100-1.600h.1M5.100-1.600h.1', null, 3], ['M-4.200-1.400h.1M3.100-1.600h.1M5.100-1.600h.1', null, 1.700, glow]];
};
/** The bow of a great ship stood on end: the town's bell tower. */
const BOWTOWER = [['M-2.800.3C-3.300-5-2.800-11 0-16.500 2.800-11 3.300-5 2.800.3Z', '#7a5946', 1.1], ['M.9.3C1.200-5.500 1.100-11 0-16.500 2.800-11 3.300-5 2.800.3Z', SHADE, 0], ['M-2.900-3H2.900M-2.800-5.600H2.800M-1.700-12.300H1.700', null, 0.6, LINE], ['M-1.500-6.800V-9.400C-1.300-10.900 1.300-10.900 1.500-9.400V-6.800Z', '#2f3d49', 0.7], ['M-.9-7.300C-.7-8.100-.6-9.300 0-9.500.6-9.300.7-8.100.9-7.300Z', BRASS, 0.5], ['M-1 .2V-1.900C-.9-2.500.9-2.500 1-1.900V.2Z', '#c8402f', 0.6], ['M0-16.500V-19.300M0-19.300 3.200-18.500 0-17.400', null, 1.000, DARK]];
const CISTERN = [['M-6.200-1A6.200 2.900 0 1 1 6.200-1 6.200 2.900 0 1 1-6.200-1Z', STONE, 1.1], ['M-4.700-1.200A4.700 1.900 0 1 1 4.700-1.200 4.700 1.900 0 1 1-4.700-1.200Z', '#176f8c', 0.7], ['M-3.200-1.600C-1.600-2.500 1.400-2.500 3-1.700', null, 1, '#8fe0dc'], ['M-4.700-.7-.5-9.300M4.700-.7.5-9.300M-1.200-9.200H1.200', null, 1.3, DARK], ['M0-9V-4.400', null, 0.8], ['M-1.100-4.500H1.100L.8-2.700H-.8Z', BRASS, 0.7]];
/** Ship's doors across the launching ramp: the town's east gate. */
const DOORS = (open) => [...(open ? [['M-4.600.3-1.700-6.700H1.700L4.600.3Z', '#f6e2bd', 0], ['M-2.600.3-1-6.700M2.600.3 1-6.700', null, 0.9, WOOD], ['M-4.700.3-5.700.8-5.900-6.700-4.700-7.700ZM4.700.3 5.700.8 5.900-6.700 4.700-7.700Z', '#8a5f48', 0.8]] : [['M-4.700.3V-7.600C-3-8.600-1.500-8.900 0-9 1.500-8.900 3-8.600 4.700-7.600V.3Z', '#8a5f48', 0.95], ['M0-9V.3M-2.400-8.500V.3M2.400-8.500V.3', null, 0.7], ['M-4.700-2H4.700M-4.700-5.300H4.700', null, 1.3, DARK]]), ['M-6.600.5-6.300-10.600H-4.600L-4.500.5ZM4.500.5 4.600-10.600H6.300L6.600.5Z', '#5f4636', 1], ['M-7.400-10.200H7.400L6.900-11.700H-6.900Z', DARK, 0.8], ['M-1.200-11.700V-15.500M-1.200-15.500 3.400-14.700-1.200-13.300Z', RED, 0.9]];
const SHIP = [['M-7-1.900C-6.200.3-4.800 1.100-1 1.100H3.400C5.600.9 7.200-.6 8.100-2.700 3.500-1.700-2.500-1.600-7-1.900Z', '#2b4a63', 1.05], ['M-6.600-1.100C-2.500-.8 3.500-.9 7.500-1.700', null, 0.8, FOAM], ['M-2.600-1.700V-13M2.800-1.800V-11.200', null, 1.2, DARK], ['M-5.700-4.300C-4.200-5.100-1.500-5.100-.1-4.300L-.6-10.900C-2-11.500-3.700-11.500-5-10.900Z', LIME, 0.85], ['M.8-4.100C2.100-4.800 4-4.800 5.300-4L4.700-9.600C3.600-10 2.300-10 1.200-9.600Z', LIME, 0.85], ['M5.700-3.400 9.300-3 3.300-10.800Z', '#e8cfa2', 0.8], ['M-5.400-7.600C-4-8.200-1.700-8.200-.3-7.600', null, 1.3, '#b5553c'], ['M-2.600-13 1-13.900-2.600-14.900Z', RED, 0.7]];
const SHED = [['M-3.500.3V-3.800L0-6.100 3.500-3.800V.3Z', CREAM, 1.05], ['M1 .3V-5.400L3.500-3.800V.3Z', SHADE, 0], ['M-4.200-3.200 0-6.200 4.200-3.200', null, 1.800, DARK], ['M-1.200.2V-2.400H.7V.2Z', SLATE, 0.6], ['M4.900.3V-7.700H6.600', null, 1.1, DARK], ['M6.300-7.600H7.700V-5.500H6.300Z', '#ffd98a', 0.7]];
const MAST = [['M-6 .8C-3-.6 3-.6 6 .8', null, 1.4, EARTH], ['M0-14-5.200.4M0-14 5.200.4', null, 0.7], ['M0 .5V-16', null, 1.9, DARK], ['M-4-10.600 4.200-11.600', null, 1.2, DARK], ['M-3.600-10.700C-2.200-8.600 2.200-8.900 3.900-11.500Z', LIME, 0.8], ['M-1.700-7.900-1.300-6.300H1.300L1.700-7.900Z', WOOD, 0.8], ['M0-16C2.200-17 3.600-15.200 6.700-16 5.700-14.500 6-13.500 6.900-12.200 3.900-11.900 2.200-13 0-12.500Z', RED, 0.9]];
const HOOP = [['M0 .3V-1.700', null, 1.400, DARK], ['M-2.700-4.500A2.700 2.900 0 1 1 2.700-4.500 2.700 2.900 0 1 1-2.700-4.500Z', null, 3.200], ['M-2.700-4.500A2.700 2.900 0 1 1 2.700-4.500 2.700 2.900 0 1 1-2.700-4.500Z', null, 1.500, BRASS]];
/** A gate of Tully's race: two canes and a string of signal flags. */
const FLAGS = (i) => [['M-2.600.3V-5.500M2.600.3V-5.500', null, 1.200, DARK], ['M-2.600-5.300C-1-4.400 1-4.400 2.600-5.300', null, 0.7], ['M-2-5-.7-4.700-1.400-3.200Z', [RED, BRASS][i % 2], 0.5], ['M.7-4.700 2-5 1.400-3.200Z', ['#2c6a74', RED][i % 2], 0.5]];
const KILN = (hot) => [['M-7-6.400-8.600-15.800-5.900-16.200-3.900-7Z', BRICK, 1.05], ['M-6.600-16.100-5.900-16.200-3.900-7-5.300-6.800Z', SHADE, 0], ['M-1.700-7.500-1.400-20H1.400L1.700-7.500Z', BRICK, 1.05], ['M.4-20H1.400L1.700-7.500H.5Z', SHADE, 0], ['M3.700-7 5.600-14.900 8-14.300 6.500-6.300Z', BRICK, 1.05], ['M7-14.500 8-14.300 6.500-6.300 5.500-6.500Z', SHADE, 0], ['M-8.900-15.500-5.700-16-5.800-17-9-16.500ZM-1.900-19.700H1.900V-20.900H-1.900ZM5.200-14.700 8.300-13.900 8.600-15 5.500-15.800Z', '#8f5540', 0.8],
  ['M-8.600.5V-4.300L-7-6.600H6.200L8.200-4.300V.5Z', '#cf9371', 1.1], ['M3 .5V-6.600H6.200L8.200-4.300V.5Z', SHADE, 0], ['M-9-3.900C-7.900-7.500-4.700-8.300-1-8 3.200-8.400 7.200-7.500 8.700-3.900 7.500-4.900 6.700-2.700 5.700-4 4.600-4.900 3.600-2.900 2.300-4.100.6-5.200-1-2.600-2.600-4.200-4.200-5.200-5.600-2.500-6.700-4-7.600-4.900-8.300-3.300-9-3.900Z', GLASS, 0.95], ['M-6.600-6.300C-4.600-7.200-2.600-7.300-1-7.100', null, 1.1, '#f1fffb'], ['M-2 .4V-1.700C-1.800-3.400 1.800-3.400 2-1.700V.4Z', '#33231f', 0.7], ...(hot ? [['M-1.200.3V-1C-1-2.100 1-2.100 1.200-1V.3Z', '#ef7a35', 0]] : [])];
/** The Burning Glass at two thirds of its true height: a round tower, a brass yoke, and a lens nine metres across. told: it burns on a story now, and its light has turned. */
const LENS = (lit, told) => {
  const [glow, far, near, face, deep] = told ? ['#8ff0e0', '#5fe0d0b3', '#d6fff6e6', '#d9fff6', '#3fc7b6'] : ['#ffd98a', '#ffd070b3', '#fff0c0e6', '#fff2c4', '#f2b65a'];
  const ray = (a) => (g) => { const q = g.createLinearGradient(-46, 0, 46, 0); q.addColorStop(0, glow + '00'); q.addColorStop(0.5, a); q.addColorStop(1, glow + '00'); return q; }, o = [];
  if (lit) o.push(['M0-28.500-46-37V-20ZM0-28.500 46-19.500V-37Z', ray(far), 0], ['M0-28.500-46-33V-24ZM0-28.500 46-23.500V-33Z', ray(near), 0]);
  o.push(['M-5.200.5-4.200-15.500H4.200L5.200.5Z', CREAM, 1.2], ['M1.300.5 1.100-15.500H4.200L5.200.5Z', SHADE, 0], ['M-4.900-3.500H4.900M-4.500-9.600H4.500', null, 0.7, LINE], ['M-1.500.4V-2.600C-1.300-4 1.300-4 1.500-2.600V.4Z', '#2c6a74', 0.8], ['M-.7-7.600H.6V-5.900H-.7ZM-.5-13.200H.7V-11.600H-.5Z', SLATE, 0], ['M-6-15.300H6V-17H-6Z', '#a9764f', 1], ['M-5.600-17V-18.700M-2.800-17V-18.700M0-17V-18.700M2.800-17V-18.700M5.600-17V-18.700M-5.800-18.700H5.800', null, 0.7]);
  o.push(['M-4.200-17C-9.600-19.500-11.200-24-10.300-29.500M4.200-17C9.600-19.500 11.200-24 10.300-29.500', null, 4.400], ['M-4.200-17C-9.600-19.500-11.200-24-10.300-29.500M4.200-17C9.600-19.500 11.200-24 10.300-29.500', null, 2.200, BRASS], ['M-8.900-28.500A8.900 8.900 0 1 1 8.900-28.500 8.900 8.900 0 1 1-8.900-28.500Z', BRASS, 1.2], ['M-7.500-28.500A7.500 7.500 0 1 1 7.500-28.500 7.500 7.500 0 1 1-7.500-28.500Z', lit ? face : '#a5e8dc', 1], ['M-5.600-27.300C-5.700-31.200-3.300-33.800.2-34.200-3-32.600-4.500-30.400-5.600-27.300Z', '#ffffffcc', 0], ['M2.300-22.300C5.100-23.600 6.300-26 6.200-29 7-25.300 5.300-22.500 2.300-22.300Z', lit ? deep : '#58bdb2', 0]);
  o.push(['M-11.400-29.300H-9.200V-27.300H-11.400ZM9.200-29.300H11.400V-27.300H9.200Z', '#a87722', 0.8], ['M0-39.400.9-37.700 0-36-.9-37.700Z', lit ? '#ffd98a' : AQUA, 0.7]); return o;
};
const ROWBOAT = [['M-4.600-2.100C-3.900.2-2.700.8 0 .8S3.900.2 4.700-2.400C2.200-1.600-2.200-1.500-4.600-2.100Z', '#4f7f86', 0.95], ['M-4.300-1.700C-1.600-1.200 2.200-1.300 4.500-2', null, 0.7, FOAM], ['M-1.500-1.400 5.400-5.400', null, 1.100, WOOD], ['M-5.700.9H5.800', null, 0.9, EARTH]];
const WRECKS = [
  [['M-8 .7C-5-.4 6-.4 9 .7', null, 1.2, EARTH], ['M-7.200.2C-7.900-2.700-6.900-4.500-5.300-5.700L6.500-3.300C7.600-2.200 7.900-.8 7.400.3Z', '#8a6a55', 1], ['M-6.700-2.300 7.400-1.200M-6.200-4.100 7-2.600', null, 0.6, LINE], ['M-1.500-4.900 1.800-12.300M-.4-9.200 3.900-8.300', null, 1.2, DARK], ['M1.800-12.300 5-10.600 1-10.500Z', '#b5553c', 0.6]],
  [['M-7 .7C-3-.3 4-.3 8 .7', null, 1.2, EARTH], ['M-5.600.3C-6.500-2-6.500-4-5.700-5.700M-2.800.3C-3.800-2.400-3.800-5-2.900-6.900M.2.3C-.8-2.400-.8-5 .1-7M3.200.3C2.300-2 2.300-4.200 3.100-5.900M5.800.3C5.200-1.300 5.200-2.700 5.700-3.900', null, 1.500, DARK], ['M-6.500-.6C-2-1.300 3-1.300 7-.6', null, 1.400, WOOD]],
  [['M-6 .7C-3-.2 3-.2 7 .7', null, 1.2, EARTH], ['M-3.900.3C-4.200-3-2.300-7.500 2.400-10.700 3.900-6.600 4.700-3 5.200.4Z', '#6f7f86', 1], ['M2.400-10.700C3.900-6.600 4.700-3 5.200.4H2.700C2.700-3.500 2.600-7 2.400-10.700Z', SHADE, 0], ['M-3.900-1.900 4.700-2.200M-2.800-4.700 4-5', null, 0.6, LINE]]];
const SPIRE = [['M-1 .3-1.700-4.600-.4-9.200.6-5.200 1.200.3Z', GLASS, 0.9], ['M.2.3-.4-9.200.6-5.200 1.200.3Z', '#3fa79a', 0], ['M1 .3 1.600-3.200 2.600-6.300 2.900-2.800 2.500.3Z', GLASS, 0.85], ['M-2.600.3-2.500-2.300-1.700-3.700-1.300.3Z', '#5fc4b4', 0.8]];
const BOULDER = [[['M-1.300.3-1.100-.7-.1-1.300.9-.9 1.300.3Z', '#c79a80', 0.95], ['M.3.3.2-1.200.9-.9 1.300.3Z', SHADE, 0]], [['M-1 .3-.9-1.200.1-1.900.8-.9 1 .3Z', '#d0a68b', 0.95], ['M.2.3.1-1.900.8-.9 1 .3Z', SHADE, 0]], [['M-1.500.3-1.200-.5.2-.8 1.300-.4 1.500.3Z', '#bd8f77', 0.95]], [['M-.8.3-.6-.8.3-1 .9.3Z', '#d0a68b', 0.95]]];
/** The old stained-glass windows, which take the place of the isle's stones. */
export const WINDOW = [['M-3.800.4V-6.500C-3.600-9.700-1.100-11.300 0-12 1.100-11.300 3.600-9.700 3.800-6.500V.4Z', SLATE, 1], ['M-2.700-.7V-4.700H-.5V-.7Z', '#e07a96', 0], ['M.5-.7V-4.700H2.700V-.7Z', '#54cdbb', 0], ['M-2.700-5.600V-6.500C-2.500-8.500-1.200-9.700-.5-10.300V-5.600Z', '#f0b04a', 0], ['M.5-5.600V-10.300C1.200-9.700 2.500-8.500 2.700-6.500V-5.600Z', '#a995dc', 0]], WINDOWLESS = [['M-3.500.4V-6.500C-3.300-9.500-1-11 0-11.600 1-11 3.300-9.500 3.500-6.500V.4Z', '#f4faf6d9', 1.25, '#24384a', [1.5, 1.9]]];

/* ---------------------------------------------------------------- washes: thin colour laid under the ink */
/** A pixel to each point of the ground, shaded for light from the top left of the page. The sands run out into bare paper past the edge of what anybody has walked. */
export function washes(land, a) {
  const key = Math.round(a * 100); if (land.washes[key]) return land.washes[key];
  const { f, at, B } = land, { W, H } = f, out = { sea: make(W, H), land: make(W, H), was: make(W, H) }, [gs, gl, gw] = ['sea', 'land', 'was'].map((k) => out[k].getContext('2d')), S = gs.createImageData(W, H), D = gl.createImageData(W, H), O = gw.createImageData(W, H);
  const C = { deep: rgb('#e4f3ef'), s1: rgb('#cdebe5'), s2: rgb('#aadfd7'), s3: rgb('#86d0c8'), wet: rgb('#cdb48c'), bed: rgb('#e6dcc0'), salt: rgb('#d5dbc4'), sand: rgb('#f5dbb0'), rose: rgb('#edc09c'), high: rgb('#fae6c2'), rock: rgb('#d6a68a'), brow: rgb('#c48d73'), dusk: rgb(DUSKY), sun: rgb('#fff2d2'), town: rgb('#ecdfbf'), old: rgb('#cfe7e3') };
  const mix = (o, p, t) => { for (let q = 0; q < 3; q++) o[q] += (p[q] - o[q]) * t; }, cs = Math.cos(a), sn = Math.sin(a), lx = -0.6 * cs - 0.8 * sn, lz = 0.6 * sn - 0.8 * cs;   // where the light comes from, in the world
  for (let i = 0; i < W * H; i++) {
    const x = f.x0 + (i % W) * f.cell, z = f.z0 + Math.floor(i / W) * f.cell, d = f.shore[i], y = f.h[i], n1 = vnoise(x * 0.043 + z * 0.021, z * 0.043 - x * 0.021 + 9), n2 = vnoise(x * 0.15 + z * 0.1 + 5, z * 0.15 - x * 0.1), blot = n1 * 0.65 + n2 * 0.35;
    if (d > -3) { const q = d + (n1 - 0.5) * 8 + (n2 - 0.5) * 1.5, c = [...C.deep]; mix(c, C.s1, 1 - smooth(14, 27, q)); mix(c, C.s2, 1 - smooth(6, 15, q)); mix(c, C.s3, 1 - smooth(1, 6, q)); S.data.set([c[0], c[1], c[2], 255], i * 4); }
    if (d < 0.8) {
      const e = 1.5, gx = at(f.h, x + e, z) - at(f.h, x - e, z), gz = at(f.h, x, z + e) - at(f.h, x, z - e), fall = (gx * lx + gz * lz) / (2 * e), beyond = Math.max(B.minX - x - 30, x - B.maxX, B.minZ - z, z - B.maxZ, 0) + (n2 - 0.5) * 8, c = [...C.bed];
      mix(c, C.salt, smooth(0.5, 0.66, blot) * 0.8); mix(c, C.sand, f.bed ? 1 - f.bed[i] / 255 : smooth(-56, -34, x + (n1 - 0.5) * 30)); mix(c, C.rose, smooth(-40, 0, x) * smooth(0.44, 0.62, blot) * 0.8); mix(c, C.high, smooth(8, 24, y) * 0.75); mix(c, C.town, (f.town[i] / 255) * 0.85); mix(c, C.rock, land.rock[i] * 0.92); mix(c, C.brow, smooth(1.2, 2.6, land.slope[i]) * 0.7); mix(c, C.wet, smooth(-5, -0.5, d + (n2 - 0.5) * 2.5) * 0.75);
      const dark = clamp(fall * 0.95, 0, 0.5), bright = clamp(-fall * 0.8, 0, 0.42); mix(c, C.dusk, dark); mix(c, C.sun, bright); const v = 1 - (blot - 0.5) * 0.07; D.data.set([c[0] * v, c[1] * v, c[2] * v, 255 * (1 - smooth(4, 20, beyond))], i * 4);
    }
    const m = land.bay[i] + (n1 - 0.5) * 7; O.data.set([C.old[0], C.old[1], C.old[2], (land.old[i] ? 0 : 1) * 235 * (1 - smooth(1, 26, m)) * 0.85], i * 4);   // the old shallows, all but washed out
  }
  gs.putImageData(S, 0, 0); gl.putImageData(D, 0, 0); gw.putImageData(O, 0, 0); return (land.washes[key] = out);
}

/* ---------------------------------------------------------------- the ground */
const pts = (V, p) => p.map(([x, z]) => V.at(x, z)), stroke = (g, list, closed) => { g.beginPath(); for (const p of list) trace(g, p, closed); g.stroke(); };
/** Crests, and strokes running down the steep side of each: longer where the drop is greater, heavier where the light is behind it. */
function dunes(g, V, land) {
  const { k } = V; g.lineCap = g.lineJoin = 'round';
  g.strokeStyle = FOLD; for (const { y, lines } of land.folds) { g.globalAlpha = y % 9 ? 0.5 : 0.75; g.lineWidth = (y % 9 ? 0.75 : 1.1) * clamp(k / 1.9, 0.9, 1.5); stroke(g, lines.map((p) => pts(V, p))); } g.globalAlpha = 1;
  for (const c of land.crests) {
    const top = c.map((q) => V.at(q.x, q.z)); if (!top.some((p) => onPage(V, p, 40))) continue; const step = Math.max(1, Math.round(3.6 / k / 0.8)), n = c.length; g.fillStyle = EARTH; g.beginPath();
    for (let i = 1, m = 0; i < n - 1; i += step, m++) { const q = c[i], [nx, ny] = V.dir(q.nx, q.nz), s = clamp(0.5 + (nx * 0.6 + ny * 0.8) * 0.5), wob = (m * 0.618034) % 1, end = Math.min(q.down, 1.4 + q.drop * 0.75) * (m % 2 ? 0.8 + wob * 0.2 : 0.35 + wob * 0.35) * smooth(0, 0.14, i / n) * smooth(1, 0.86, i / n); if (end < 0.8) continue; const a = top[i], b = V.at(q.x + q.nx * end + q.nz * (wob - 0.5), q.z + q.nz * end - q.nx * (wob - 0.5)), w = 0.4 + s * 0.45; g.moveTo(a[0] - ny * w, a[1] + nx * w); g.lineTo(a[0] + ny * w, a[1] - nx * w); g.lineTo(b[0], b[1]); g.closePath(); }
    g.globalAlpha = 0.62; g.fill(); g.globalAlpha = 1; nib(g, top, false, (nx, ny, i) => (0.3 + 0.75 * Math.sin((i / n) * Math.PI) ** 0.6) * clamp(k / 1.7, 0.85, 1.5) * (0.85 + 0.3 * vnoise(i * 0.13, 6)));
  }
}
function glass(g, V, land) {
  const { k } = V, { shapes, lines } = land.glass; g.lineCap = g.lineJoin = 'round'; g.save(); g.beginPath(); for (const p of shapes) trace(g, pts(V, p), true); g.fillStyle = GLASS; g.fill('evenodd'); g.strokeStyle = k < 2 ? '#1b5f60' : INK; g.lineWidth = clamp(k * 0.7, 0.9, 1.8); g.stroke(); if (shapes.length) { g.clip('evenodd'); sheen(g, V, land); } g.restore();
  for (const r of lines) { const p = pts(V, r.p), w = Math.max(2.4, r.w * k); if (p.some((q) => onPage(V, q, 40))) for (const [c, q] of [[INK, w + 2.2], [GLASS, w], ['#a9ecdf', w * 0.45]]) { g.beginPath(); trace(g, p); g.strokeStyle = c; g.lineWidth = q; g.stroke(); } }
}
/** Light lying on glass: slanting strokes, all one way, cut off at its edge. */
function sheen(g, V, land) {
  const { B } = land, n = Math.round(1500 * clamp((V.k / 1.3) ** 1.1, 0.7, 4)); for (const [c, w, al, from] of [['#46a99a', 0.9, 0.55, 0], ['#f1fffb', 1.25, 0.9, 1]]) { g.beginPath(); for (let i = from; i < n; i += 2) { const p = V.at(B.minX + ((i * 0.7548776662) % 1) * (B.maxX - B.minX), B.minZ + ((i * 0.5698402910) % 1) * (B.maxZ - B.minZ)); if (!onPage(V, p, 12)) continue; const r = (2.2 + (i % 5) * 0.9) * (from ? 1 : 1.5); if (from) { g.moveTo(p[0] - r * 0.55, p[1] + r); g.lineTo(p[0] + r * 0.55, p[1] - r); } else { g.moveTo(p[0] - r, p[1] - r * 0.35); g.lineTo(p[0] + r, p[1] + r * 0.5); } } g.strokeStyle = c; g.lineWidth = w; g.globalAlpha = al; g.stroke(); } g.globalAlpha = 1;
}
const quad = (V, x0, z0, x1, z1) => [V.at(x0, z0), V.at(x1, z0), V.at(x1, z1), V.at(x0, z1)];
/** The jetty at Far Landing: the last one on the coast that still has water at the end of it. */
function jetty(g, V, land, soft) {
  const J = land.layout.JETTY, a = Math.max(J.x0, J.x1), b = Math.min(J.x0, J.x1), h = J.w / 2; g.lineJoin = 'round'; g.strokeStyle = soft ? PENCIL : INK; g.fillStyle = soft ? PAPER : '#c2a57d'; g.beginPath(); trace(g, quad(V, b, J.z - h, a, J.z + h), true); g.fill(); g.lineWidth = 1.1; g.stroke(); if (soft) return;
  g.beginPath(); const step = Math.max(1.1, 2.6 / V.k); for (let x = b + step; x < a; x += step) { g.moveTo(...V.at(x, J.z - h)); g.lineTo(...V.at(x, J.z + h)); } g.lineWidth = 0.6; g.globalAlpha = 0.55; g.stroke(); g.globalAlpha = 1;
}
/** The arena is a sun let into the rock: twelve rays, and one of them is a different colour. */
function arena(g, V, land, soft) {
  const A = land.layout.ARENA, [X, Y] = V.at(A.x, A.z), R = A.r * 0.8 * V.k, spoke = (a, r) => { const [x, y] = V.dir(Math.cos(a), Math.sin(a)); return [X + x * r * R, Y + y * r * R]; }; g.lineJoin = 'round';
  g.beginPath(); g.arc(X, Y, R, 0, 7); g.fillStyle = soft ? PAPER : '#e9d3b4'; g.fill(); g.strokeStyle = soft ? PENCIL : INK; g.lineWidth = soft ? 1 : 1.4; g.stroke(); if (soft) return;
  for (let i = 0; i < 12; i++) { const a = ((i + 0.5) / 12) * Math.PI * 2; g.beginPath(); trace(g, [spoke(a, 0.9), spoke(a + 0.17, 0.46), spoke(a - 0.17, 0.46)], true); g.fillStyle = i === 7 ? '#54cdbb' : '#d98a4e'; g.fill(); if (V.k > 1.6) { g.strokeStyle = INK; g.lineWidth = 0.6; g.stroke(); } }
  g.beginPath(); g.arc(X, Y, R * 0.36, 0, 7); g.fillStyle = '#f6c565'; g.fill(); g.strokeStyle = INK; g.lineWidth = 0.9; g.stroke();
}
function stair(g, V, land) {
  const L = land.layout, runs = L.FLIGHTS ? L.FLIGHTS.map(([x, a, b]) => [x, a, x, b]) : [[L.STAIR.from[0], L.STAIR.from[1], L.STAIR.to[0], L.STAIR.to[1]]]; g.lineJoin = 'round';
  for (const [x0, z0, x1, z1] of runs) {
    const l = Math.hypot(x1 - x0, z1 - z0), n = Math.max(4, Math.round((l * V.k) / 3)), nx = (-(z1 - z0) / l) * 1.25, nz = ((x1 - x0) / l) * 1.25, at = (t, s) => V.at(lerp(x0, x1, t) + nx * s, lerp(z0, z1, t) + nz * s);
    g.beginPath(); trace(g, [at(0, 1), at(1, 1), at(1, -1), at(0, -1)], true); g.fillStyle = CREAM; g.fill(); g.strokeStyle = INK; g.lineWidth = 0.95; g.stroke(); g.beginPath(); for (let i = 1; i < n; i++) { g.moveTo(...at(i / n, 1)); g.lineTo(...at(i / n, -1)); } g.lineWidth = 0.65; g.stroke();
  }
}
/** The breakwater, now the wall between the town and the dunes, and the quay with nothing at the foot of it. */
function walls(g, V, land) {
  const { k } = V, w = land.layout.BREAKWATER, q = land.layout.QUAY, z = land.layout.SLIPWAY.z; g.lineCap = 'butt'; g.lineJoin = 'round';
  if (w) for (const [a, b] of [[w.z0, z - 3.6], [z + 3.6, w.z1]]) for (const [c, t] of [[INK, Math.max(4.8, k * w.w * 0.75 + 2)], ['#c9bba4', Math.max(2.7, k * w.w * 0.75)]]) { g.beginPath(); g.moveTo(...V.at(w.x, a)); g.lineTo(...V.at(w.x, b)); g.strokeStyle = c; g.lineWidth = t; g.stroke(); if (c === INK) continue; const n = Math.round((b - a) / Math.max(2.4, 5 / k)), [dx, dy] = V.dir(1, 0); g.beginPath(); for (let i = 1; i < n; i++) { const p = V.at(w.x, lerp(a, b, i / n)); g.moveTo(p[0] - dx * t * 0.5, p[1] - dy * t * 0.5); g.lineTo(p[0] + dx * t * 0.5, p[1] + dy * t * 0.5); } g.strokeStyle = INK; g.globalAlpha = 0.6; g.lineWidth = 0.8; g.stroke(); g.globalAlpha = 1; }
  if (q) for (const [c, t, d] of [[INK, Math.max(3.4, k * 1.1 + 1.6)], ['#d2c5ab', Math.max(1.800, k * 1.1), [k * 2.1, 0.9]]]) { g.beginPath(); trace(g, pts(V, q)); g.setLineDash(d || []); g.strokeStyle = c; g.lineWidth = t; g.stroke(); g.setLineDash([]); }
}
/** A pool that is only there around noon, so its shore is only dashes. */
function mirage(g, V, land) {
  const P = land.layout.POOL, [X, Y] = V.at(P.x, P.z), r = P.r * V.k; g.beginPath(); g.ellipse(X, Y, r, r * 0.86, 0, 0, 7); g.fillStyle = '#bdeae366'; g.fill(); g.strokeStyle = '#1c7f88'; g.lineWidth = 1.3; g.setLineDash([5, 4]); g.stroke(); g.setLineDash([]);
  g.beginPath(); for (const [u, v, w] of [[-0.1, -0.35, 0.5], [0.08, 0, 0.62], [-0.06, 0.36, 0.42]]) { g.moveTo(X + (u - w) * r, Y + v * r); g.quadraticCurveTo(X + (u - w / 2) * r, Y + (v - 0.14) * r, X + u * r, Y + v * r); g.quadraticCurveTo(X + (u + w / 2) * r, Y + (v + 0.14) * r, X + (u + w) * r, Y + v * r); } g.lineCap = 'round'; g.lineWidth = 1.1; g.stroke();
}
/** Small marks too many to press one by one, so each kind goes down in a single stroke. */
function growth(g, V, land, ok) {
  const { k } = V, lean = (k / 1.9) ** 1.6, some = (a, n) => a.slice(0, Math.min(a.length, Math.round(n * lean))), page = (q) => { const p = V.at(q.x, q.z); return onPage(V, p, 6) && ok(q.x, q.z) ? p : null; }, t = clamp(grow(k, 1), 0.85, 2.2); g.lineCap = g.lineJoin = 'round';
  g.beginPath(); for (const q of some(land.sand, 900)) { const p = page(q); if (p) { g.moveTo(p[0] + 0.7, p[1]); g.arc(p[0], p[1], 0.7, 0, 7); } } g.fillStyle = '#a56f4c'; g.globalAlpha = 0.7; g.fill(); g.globalAlpha = 1;
  g.beginPath(); for (const q of some(land.ripples, 170)) { const p = page(q); if (!p) continue; for (let i = 0; i <= (q.s ? 1 : 2); i++) { const x = p[0] + i * 1.6 * t, y = p[1] + i * 2.5 * t, w = (4 - i * 0.7) * t; g.moveTo(x - w, y + 0.7 * t); g.quadraticCurveTo(x - w * 0.3, y - 1.1 * t, x + w, y + 0.2 * t); } } g.strokeStyle = '#b57a5c'; g.lineWidth = 0.95 * Math.sqrt(t); g.globalAlpha = 0.8; g.stroke();
  g.beginPath(); for (const q of some(land.cracks, 62)) { const p = page(q); if (!p) continue; const a = q.s * 0.7 + 0.3; for (let i = 0; i < 3; i++) { const b = a + i * 2.094, r = (3.4 + ((i + q.s) % 3) * 0.7) * t; g.moveTo(p[0], p[1]); g.lineTo(p[0] + Math.cos(b) * r * 0.6 + Math.sin(b) * 0.6 * t, p[1] + Math.sin(b) * r * 0.5); g.lineTo(p[0] + Math.cos(b) * r, p[1] + Math.sin(b) * r * 0.8); } } g.strokeStyle = '#9c8a68'; g.lineWidth = 0.85 * Math.sqrt(t); g.stroke(); g.globalAlpha = 1;
  const stems = some(land.reeds, 300).map((q) => [page(q), q.s]).filter((q) => q[0]).sort((a, b) => a[0][1] - b[0][1]); for (const [c, a, b, w] of [['#8c8a4a', 0, 5.2, 1.05], ['#d9b765', 5.2, 6.6, 1.500]]) { g.beginPath(); for (const [p, q] of stems) { const lean2 = 1.300 + q * 0.6; if (a) { g.moveTo(p[0] + lean2 * t * (a / 6.6), p[1] - a * t); g.lineTo(p[0] + lean2 * t, p[1] - b * t); } else { g.moveTo(p[0], p[1]); g.quadraticCurveTo(p[0] + 0.2 * t, p[1] - 3 * t, p[0] + lean2 * t * (b / 6.6), p[1] - b * t); } } g.strokeStyle = c; g.lineWidth = w * Math.sqrt(t); g.stroke(); }
  g.beginPath(); for (const q of some(land.scree, 200)) { const p = page(q); if (!p) continue; const r = (0.9 + q.s * 0.22) * Math.sqrt(t); g.moveTo(p[0] - r * 1.6, p[1] + r * 0.4); g.lineTo(p[0] - r * 0.4, p[1] - r * 0.7); g.lineTo(p[0] + r * 1.4, p[1] - r * 0.1); } g.strokeStyle = '#a1664d'; g.lineWidth = 0.9 * Math.sqrt(t); g.globalAlpha = 0.75; g.stroke(); g.globalAlpha = 1;
}
/** Everything drawn standing up, nearest the bottom of the page last. In ink where the ground has been charted; the great landmarks stand in pencil until then. */
function pictures(g, V, land, o) {
  const { k } = V, L = land.layout, list = []; const add = (x, z, parts, unit, more) => { const p = V.at(x, z), ok = o.ok(x, z); if ((ok || more?.far) && onPage(V, p, 90)) list.push([p[1], parts, p[0], p[1], unit, { ...more, soft: !ok }]); };
  for (const q of land.scree) if (q.s === 3 && ((q.x * 7 + q.z * 3) % 9 + 9) % 9 < clamp((k - 0.6) * 1.4, 0.8, 5)) add(q.x, q.z, BOULDER[Math.abs(Math.round(q.x)) % 4], Math.max(1.7, k * 0.9));
  for (const [i, q] of (o.wrecks || []).entries()) add(q.x, q.z, WRECKS[(q.kind ?? i) % 3], grow(k, 1.25) * (q.size || 1), { flip: i % 2 > 0, far: q.far }); for (const [i, q] of (o.spires || []).entries()) if (i % 3 === 0 || k > 2.2) add(q.x, q.z, SPIRE, grow(k, 1) * (0.8 + (i % 3) * 0.15), { flip: i % 2 > 0 });
  for (const [i, b] of o.houses.entries()) add(b.x, b.z + 2, HOUSE(b, i), grow(k, 1.42) * clamp(Math.max(b.w, b.d) / 9.5, 0.8, 1.25), { flip: Math.sin(b.ry || 0) < -0.2 || (b.kind === 'sawn' && i % 2 > 0) }); if (L.TOWER) add(L.TOWER.x, L.TOWER.z + 1, BOWTOWER, grow(k, 1.3));
  add(L.SQUARE.x, L.SQUARE.z + 2, CISTERN, grow(k, 1.5)); { const p = L.NPCS?.brack; if (p) add(p.x, p.z + 1, ROWBOAT, grow(k, 1.25), { flip: true }); } add(L.PLACES.spawn.x + 5, L.PLACES.spawn.z - 6, SHED, grow(k, 1.35)); add(L.JETTY.x1 - 4.5, L.JETTY.z + 5, SHIP, grow(k, 1.5, 0.86), { far: true });
  const H = L.PRACTICE; for (const [x, z] of L.HOOPS || Array.from({ length: H.hoops }, (_, i) => [lerp(H.top[0], H.end[0], (i + 0.5) / H.hoops), lerp(H.top[1], H.end[1], (i + 0.5) / H.hoops)])) add(x, z, HOOP, grow(k, 0.86)); if (k > 1.9) for (const [i, [x, z]] of (L.GATES || []).entries()) add(x, z, FLAGS(i), grow(k, 0.9));
  if (o.wind) for (const u of o.wind) add(u.x, u.z, WIND, grow(k, 1.2)); add(L.SLIPWAY.x, L.SLIPWAY.z + 2, DOORS(o.open), grow(k, 1.12, 0.86), { far: true }); add(L.TOPMAST.x, L.TOPMAST.z + 1, MAST, grow(k, 1.4), { far: true }); add(L.KILN.x, L.KILN.z + 3, KILN(o.hot), grow(k, 1.4, 0.86), { far: true }); add(L.LAMP.x, L.LAMP.z + 1, LENS(o.lit, o.told), grow(k, 1.42, 0.86), { far: true });
  list.sort((a, b) => a[0] - b[0]); for (const [, parts, x, y, unit, more] of list) press(g, parts, x, y, unit, more);
}
/** Rhumb lines and small seas, for the water that is left. */
function openWater(g, V, land, o) {
  const lean = (V.k / 1.9) ** 2, [rx, ry] = V.at(...o.rose); g.lineCap = 'round'; g.beginPath(); for (let i = 0; i < 32; i++) { const a = (i * Math.PI) / 16 + V.a; g.moveTo(rx, ry); g.lineTo(rx + Math.cos(a) * 4000, ry + Math.sin(a) * 4000); } g.strokeStyle = SEA; g.lineWidth = 0.7; g.globalAlpha = 0.13; g.stroke();
  const t = clamp(grow(V.k, 1), 0.9, 1.7); g.beginPath(); for (const q of land.swell.slice(0, Math.min(land.swell.length, 260 * lean))) { const [x, y] = V.at(q.x, q.z); if (!onPage(V, [x, y])) continue; for (const u of q.s ? [0] : [0, 1]) { const a = x + u * 9 * t, b = y + u * 3 * t; g.moveTo(a - 5 * t, b); g.quadraticCurveTo(a - 2.6 * t, b - 3 * t, a, b); g.quadraticCurveTo(a + 2.2 * t, b - 2.6 * t, a + 4.6 * t, b - 0.3 * t); } } g.strokeStyle = '#2f8e96'; g.lineWidth = 1; g.globalAlpha = 0.5; g.stroke(); g.globalAlpha = 1;
}
/** The bay as it was: still water keeping the shape of the old rock, and nothing standing where the sand is now. */
function bay(g, V, land, faint) {
  g.lineJoin = g.lineCap = 'round'; g.strokeStyle = '#2c8a92'; for (const [d, al, dash] of [[4, 0.5], [9, 0.36, [26, 4, 60, 5]], [16, 0.24, [18, 7, 34, 9]], [25, 0.16, [12, 10, 22, 14]]]) { g.globalAlpha = al * faint; g.lineWidth = 0.95; g.setLineDash(dash || []); stroke(g, land.was(clamp(d / V.k, 1.5, 24)).map((c) => pts(V, c.p))); } g.setLineDash([]); g.globalAlpha = 1;
}
const inkShore = (g, V, land, wide, wob) => { for (const c of land.coast) { const p = pts(V, c.p); if (p.some((q) => onPage(V, q, 60))) nib(g, p, c.closed, (nx, ny, i) => wide * wob(nx, ny, i)); } };

/* ---------------------------------------------------------------- the whole chart */
function ground(g, V, land, o) {
  const W = washes(land, V.a), { k } = V; g.fillStyle = '#e4f3ef'; g.fillRect(0, 0, V.w, V.h); lay(g, V, W.sea, land.f); openWater(g, V, land, o); g.lineJoin = g.lineCap = 'round';
  g.strokeStyle = '#1f7f88'; for (const [d, al, w, dash] of [[4.2, 0.7, 1.1], [9, 0.48, 1, [26, 4, 60, 5]], [15.5, 0.32, 0.9, [18, 7, 34, 9]], [23.5, 0.2, 0.9, [12, 10, 22, 14]]]) { g.globalAlpha = al; g.lineWidth = w; g.setLineDash(dash || []); stroke(g, land.ring(clamp(d / k, 0.9, 20)).map((c) => pts(V, c.p))); } g.setLineDash([]); g.globalAlpha = 1;
  lay(g, V, W.land, land.f); bay(g, V, land, 0.42);                    // the old lines still show through
  dunes(g, V, land); g.lineCap = 'round'; for (const t of land.tracks) { g.beginPath(); trace(g, pts(V, t.p)); g.strokeStyle = '#fbeccb'; g.globalAlpha = 0.9; g.lineWidth = Math.max(3.2, k * 1.7); g.stroke(); g.globalAlpha = 1; }
  g.beginPath(); for (const c of land.streets) trace(g, pts(V, c.p), true); g.fillStyle = '#e2d3b2'; g.fill('evenodd'); g.strokeStyle = INK; g.globalAlpha = 0.5; g.lineWidth = 0.9; g.stroke(); g.globalAlpha = 1;
  if (k > 3) { g.beginPath(); const r = k * 0.3; for (const q of land.setts) { const p = V.at(q.x, q.z); if (!onPage(V, p, 8) || !o.ok(q.x, q.z)) continue; g.moveTo(p[0] - r, p[1]); g.quadraticCurveTo(p[0] - r, p[1] - r * 0.95, p[0] + (q.s - 1) * r * 0.2, p[1] - r); g.quadraticCurveTo(p[0] + r, p[1] - r * 0.9, p[0] + r, p[1]); } g.strokeStyle = '#a08a62'; g.lineWidth = 0.9; g.globalAlpha = clamp((k - 3) / 2, 0, 0.7); g.stroke(); g.globalAlpha = 1; }
  glass(g, V, land); cliffs(g, V, land, false, ROCKTONE); growth(g, V, land, o.ok); mirage(g, V, land); walls(g, V, land);
  g.lineCap = 'round'; for (const t of land.tracks) { g.beginPath(); trace(g, pts(V, t.p)); g.strokeStyle = '#6a4630'; g.lineWidth = clamp(k * 0.55, 1.35, 2.6); g.setLineDash([k > 4 ? 9 : 5, k > 4 ? 7 : 4.2]); g.stroke(); } g.setLineDash([]);
  g.fillStyle = INK; inkShore(g, V, land, clamp(k / 1.9, 0.9, 1.5), (nx, ny, i) => 0.66 + 0.6 * Math.max(0, nx * 0.6 + ny * 0.8) + 0.25 * vnoise(i * 0.17, 1)); jetty(g, V, land); stair(g, V, land); arena(g, V, land);
}
/** The same ground as an older hand left it, before the sea went out: a bay, its shore, its shallows. */
function pencil(g, V, land) {
  lay(g, V, washes(land, V.a).was, land.f); bay(g, V, land, 1); g.fillStyle = g.strokeStyle = PENCIL; g.lineJoin = 'round';
  for (const c of land.ghost) { const p = pts(V, c.p); if (!p.some((q) => onPage(V, q, 60))) continue; nib(g, p, c.closed, (nx, ny, i) => 0.62 + 0.4 * vnoise(i * 0.2, 4)); g.beginPath(); trace(g, p.map((q, i) => { const d = 2.2 + vnoise(i * 0.06, 9) * 2; return [q[0] + d, q[1] + d * 0.6]; }), c.closed); g.lineWidth = 0.8; g.globalAlpha = 0.4; g.stroke(); g.globalAlpha = 1; }
  g.beginPath(); for (const c of land.ghost) for (let i = 0; i < c.p.length; i += Math.max(3, Math.round(8 / V.k))) { const a = c.p[i], b = c.p[Math.min(c.p.length - 1, i + 2)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; let nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l; if (land.at(land.strand, a[0] + nx * 3, a[1] + nz * 3) < land.at(land.strand, a[0] - nx * 3, a[1] - nz * 3)) { nx = -nx; nz = -nz; } const r = 1.4 + ((i * 0.618) % 1) * 2.2; g.moveTo(...V.at(a[0], a[1])); g.lineTo(...V.at(a[0] + nx * r, a[1] + nz * r)); } g.lineWidth = 0.75; g.globalAlpha = 0.5; g.stroke(); g.globalAlpha = 1;   // the old cliffs, hatched inland
  inkShore(g, V, land, 1, (nx, ny, i) => 0.6 + 0.35 * vnoise(i * 0.2, 4)); jetty(g, V, land, true); arena(g, V, land, true);
}
/** Paper for the land and its shallows, to lay over whatever has not been walked. */
function blank(land) {
  if (land.blank) return land.blank; const { W, H, shore } = land.f, c = make(W, H), x = c.getContext('2d'), im = x.createImageData(W, H), [r, g, b] = rgb(PAPER);
  for (let i = 0; i < W * H; i++) im.data.set([r, g, b, 250 * (1 - smooth(4, 13, shore[i]))], i * 4); x.putImageData(im, 0, 0); return (land.blank = c);
}
/** Ink the part of the world V looks at onto a fresh canvas, dpr pixels to the page's own.
 *  o: { ok(x, z), walked: canvas whose alpha is where you have been (none: everywhere), rose: [x, z], roseSize, open, lit, told, hot, wind, houses, wrecks, spires } */
export function chartSheet(V, dpr, land, o) {
  const c = make(V.w * dpr, V.h * dpr), g = c.getContext('2d'); g.scale(dpr, dpr); ground(g, V, land, o);
  if (o.walked) {
    const over = make(V.w * dpr, V.h * dpr), q = over.getContext('2d'); q.scale(dpr, dpr); lay(q, V, blank(land), land.f); pencil(q, V, land); q.globalCompositeOperation = 'destination-out'; lay(q, V, o.walked, land.f);
    g.drawImage(over, 0, 0, V.w, V.h); over.width = over.height = 1;                                  // hand the memory back at once: phones are short of it
  }
  pictures(g, V, land, o); rose(g, ...V.at(...o.rose), o.roseSize, V.a, false, true); tooth(g, V.w, V.h); return c;
}

/** The corner chart's own copy: straight down from above, because it turns under the player, and bolder, because it is read at the size of a coin. North up, k pixels to the metre. */
export function coinSheet(V, land) {
  const c = make(V.w, V.h), g = c.getContext('2d'), W = washes(land, 0), L = land.layout, { k } = V, u = k / 2.6, dot = (x, z, r, fill, w = 1.8) => { const [X, Y] = V.at(x, z); g.beginPath(); g.arc(X, Y, r * k, 0, 7); g.fillStyle = fill; g.fill(); if (w) { g.strokeStyle = INK; g.lineWidth = w * u; g.stroke(); } };
  const box = (x, z, ry, w, d, fill) => { const cs = Math.cos(ry), sn = Math.sin(ry), at = (a, b) => V.at(x + a * cs + b * sn, z - a * sn + b * cs); return { at, poly(list) { g.beginPath(); trace(g, list.map(([a, b]) => at(a * w, b * d)), true); g.fillStyle = fill; g.fill(); g.strokeStyle = INK; g.lineWidth = 2 * u; g.stroke(); } }; };
  g.fillStyle = '#efe0c0'; g.fillRect(0, 0, V.w, V.h); lay(g, V, W.sea, land.f); g.lineJoin = g.lineCap = 'round'; g.strokeStyle = '#1f7f88'; for (const [d, a] of [[2.6, 0.7], [6, 0.35]]) { g.globalAlpha = a; g.lineWidth = 1.6 * u; stroke(g, land.ring(d).map((q) => pts(V, q.p))); } g.globalAlpha = 1; lay(g, V, W.land, land.f);
  g.strokeStyle = FOLD; g.lineWidth = 1.3 * u; g.globalAlpha = 0.55; for (const { y, lines } of land.folds) if (!(y % 6)) stroke(g, lines.map((p) => pts(V, p))); g.globalAlpha = 1;
  for (const r of land.crests) { g.beginPath(); trace(g, r.map((q) => V.at(q.x, q.z))); g.strokeStyle = EARTH; g.lineWidth = 2.6 * u; g.stroke(); g.beginPath(); for (let i = 2; i < r.length - 2; i += 3) { const q = r[i], e = Math.min(4, q.down * 0.5); g.moveTo(...V.at(q.x, q.z)); g.lineTo(...V.at(q.x + q.nx * e, q.z + q.nz * e)); } g.lineWidth = 1.5 * u; g.globalAlpha = 0.7; g.stroke(); g.globalAlpha = 1; }
  for (const t of land.tracks) { g.beginPath(); trace(g, pts(V, t.p)); g.strokeStyle = '#fff2d6'; g.lineWidth = 7 * u; g.stroke(); } g.beginPath(); for (const q of land.streets) trace(g, pts(V, q.p), true); g.fillStyle = '#ddccaa'; g.fill('evenodd'); g.strokeStyle = '#16202b99'; g.lineWidth = 1.4 * u; g.stroke();
  g.beginPath(); for (const p of land.glass.shapes) trace(g, pts(V, p), true); g.fillStyle = GLASS; g.fill('evenodd'); g.strokeStyle = '#1b5f60'; g.lineWidth = 1.8 * u; g.stroke(); for (const r of land.glass.lines) for (const [q, w] of [['#1b5f60', r.w * k + 3 * u], [GLASS, r.w * k]]) { g.beginPath(); trace(g, pts(V, r.p)); g.strokeStyle = q; g.lineWidth = w; g.stroke(); }
  for (const run of land.cliffs) { const top = [], face = []; for (const q of run) { top.push(V.at(q.x, q.z)); face.push(V.at(q.x + q.nx * Math.min(q.down, 2.6), q.z + q.nz * Math.min(q.down, 2.6))); } g.beginPath(); trace(g, [...top, ...face.reverse()], true); g.fillStyle = '#a06a52'; g.fill(); face.reverse(); g.beginPath(); for (let i = 0; i < run.length; i += 5) { g.moveTo(...top[i]); g.lineTo(...face[i]); } g.strokeStyle = INK; g.lineWidth = 1.4 * u; g.stroke(); g.beginPath(); trace(g, top); g.lineWidth = 2.2 * u; g.stroke(); }
  for (const t of land.tracks) { g.beginPath(); trace(g, pts(V, t.p)); g.setLineDash([7 * u, 6 * u]); g.strokeStyle = '#6a4630'; g.lineWidth = 2.8 * u; g.stroke(); } g.setLineDash([]); g.fillStyle = '#8c8a4a'; for (const q of land.reeds) { const [x, y] = V.at(q.x, q.z); g.fillRect(x - 1.2 * u, y - 1.2 * u, 2.4 * u, 2.4 * u); }
  g.strokeStyle = INK; g.lineWidth = 3.4 * u; stroke(g, land.coast.map((q) => pts(V, q.p))); walls(g, V, land); jetty(g, V, land); stair(g, V, land); arena(g, V, land); mirage(g, V, land);
  // a ship on her back, from above: pointed at the bow, keel down the middle
  for (const b of L.HOUSES || []) { const long = b.kind !== 'sawn', w = long ? b.d : b.w, d = long ? b.w : b.d, q = box(b.x, b.z, (b.ry || 0) + (long ? Math.PI / 2 : Math.PI), w / 2 + 0.3, d / 2 + 0.3, hex(b.paint)); q.poly(long ? [[0, -1], [0.85, -0.5], [1, 0], [0.85, 0.6], [0.5, 1], [-0.5, 1], [-0.85, 0.6], [-1, 0], [-0.85, -0.5]] : [[-1, -1], [1, -1], [0.95, 0.2], [0.6, 0.7], [0, 1], [-0.6, 0.7], [-0.95, 0.2]]); g.beginPath(); g.moveTo(...q.at(0, -d / 2)); g.lineTo(...q.at(0, d / 2)); g.lineWidth = 2.2 * u; g.stroke(); }
  dot(L.SQUARE.x, L.SQUARE.z, 3.4, STONE); dot(L.SQUARE.x, L.SQUARE.z, 2.3, '#176f8c', 0); if (L.TOWER) { dot(L.TOWER.x, L.TOWER.z, 2.6, '#7a5946'); dot(L.TOWER.x, L.TOWER.z, 1, BRASS, 0); }
  { const w = 4.6, x = L.JETTY.x1 - 5, z = L.JETTY.z + 3; box(x, z, 0.2, w, 12, '#2b4a63').poly([[0, -0.5], [0.42, -0.2], [0.5, 0.2], [0.3, 0.5], [-0.3, 0.5], [-0.5, 0.2], [-0.42, -0.2]]); dot(x, z - 1.5, 0.8, LIME, 1.2); dot(x, z + 2.4, 0.8, LIME, 1.2); }
  box(L.KILN.x, L.KILN.z, L.KILN.ry, L.KILN.w, L.KILN.d, BRICK).poly([[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]]); for (const [a, b] of L.CHIMNEYS || [[-5, 0], [0, 0], [5, 0]]) { const p = L.kilnAt ? L.kilnAt(a, b) : [L.KILN.x + a, L.KILN.z + b]; dot(p[0], p[1], 2, '#8f5540'); }
  for (const [x, z] of L.HOOPS || []) dot(x, z, 1.2, BRASS, 1.6); dot(L.TOPMAST.x, L.TOPMAST.z, 1.5, RED); for (const [r, col] of [[6.6, INK], [6, BRASS], [4.8, INK], [4.4, '#a5e8dc'], [2, '#e9fffb']]) dot(L.LAMP.x, L.LAMP.z, r, col, 0); return c;
}
export { DOORS, HOUSE, LENS, SHIP };
