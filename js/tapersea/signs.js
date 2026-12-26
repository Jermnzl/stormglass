// What hangs over the doors of Tapersea. Drawn, never written: nobody here has had time to read since the lamps were lit.
import { geo } from '../world/util.js';
import { TIMBER, IRON, BRASS, WAXES } from './house.js';
import { WAX } from './kit.js';
import { HOUSES } from './plots.js';

const PI = Math.PI, NO = { ink: false }, CREAM = 0xf0e4c8, RED = 0xb8403a, BLUE = 0x3c6a8c, GREEN = 0x4a7a5c;
const DRAW = {
  candle: (g) => { g.cyl(WAXES[0], 0.13, 0.6, 0, -0.1, 0, 0, 0, 0, { n: 8, paint: WAX }); g.add(geo.octa(), 0xffb040, 0, 0.34, 0, 0, 0, 0, 0.09, 0.18, 0.09, NO); g.cyl(BRASS, 0.26, 0.07, 0, -0.42, 0, 0, 0, 0, { n: 10 }); },
  eel: (g) => { let a = [-0.42, -0.2]; for (let i = 1; i <= 8; i++) { const x = -0.42 + i * 0.105, y = Math.sin(i * 1.15) * 0.2, b = [x, y]; g.beam(0x54706a, a[0], a[1], 0, b[0], b[1], 0, 0.15 - Math.abs(i - 5) * 0.012, { round: true, ink: i % 2 === 0 }); a = b; } g.ball(CREAM, 0.03, 0.03, 0.03, a[0], a[1] + 0.04, 0.07, NO); },
  boot: (g) => { g.box(0x6a3a2c, 0.26, 0.6, 0.2, -0.1, 0.08, 0); g.box(0x6a3a2c, 0.5, 0.2, 0.2, 0.04, -0.3, 0); g.box(TIMBER, 0.56, 0.06, 0.22, 0.04, -0.42, 0, 0, 0, 0, NO); g.box(BRASS, 0.3, 0.07, 0.22, -0.1, 0.32, 0, 0, 0, 0, NO); },
  key: (g) => { g.add(geo.ring(12, 0.24), BRASS, 0, 0.26, 0, 0, 0, 0, 0.17, 0.17, 0.2); g.box(BRASS, 0.08, 0.6, 0.08, 0, -0.16, 0); for (const y of [-0.24, -0.4]) g.box(BRASS, 0.2, 0.08, 0.07, 0.12, y, 0, 0, 0, 0, NO); },
  pot: (g) => { g.ball(BLUE, 0.3, 0.24, 0.24, 0, -0.08, 0); g.cyl(BLUE, 0.1, 0.08, 0, 0.18, 0, 0, 0, 0, { n: 8, ink: false }); g.beam(BLUE, 0.2, -0.1, 0, 0.44, 0.12, 0, 0.08); g.add(geo.ring(8, 0.2), BLUE, -0.32, -0.06, 0, 0, 0, 0, 0.13, 0.15, 0.2); },
  fish: (g) => { g.ball(0x8a9aa8, 0.34, 0.17, 0.09, 0.04, 0, 0); g.add(geo.wedge(), 0x8a9aa8, -0.34, 0, 0, 0, 0, -PI / 2, 0.32, 0.26, 0.08); g.ball(CREAM, 0.035, 0.035, 0.02, 0.24, 0.04, 0.08, NO); },
  loaf: (g) => { g.ball(0xb8783c, 0.4, 0.2, 0.2, 0, 0, 0); for (const x of [-0.18, 0, 0.18]) g.box(0xe8c890, 0.05, 0.03, 0.24, x, 0.18 - Math.abs(x) * 0.2, 0, 0, 0.5, 0, NO); },
  spool: (g) => { for (const y of [-0.3, 0.3]) g.cyl(TIMBER, 0.25, 0.08, 0, y, 0, 0, 0, 0, { n: 10 }); g.cyl(RED, 0.19, 0.52, 0, 0, 0, 0, 0, 0, { n: 10 }); g.beam(IRON, 0.16, -0.36, 0.2, 0.36, 0.4, 0.1, 0.035, NO); },
  scales: (g) => { g.box(BRASS, 0.8, 0.06, 0.06, 0, 0.26, 0, 0, 0, 0.1); g.box(BRASS, 0.07, 0.7, 0.07, 0, 0, 0); for (const s of [-1, 1]) { g.cyl(BRASS, 0.17, 0.05, s * 0.36, -0.12 + s * 0.05, 0, 0, 0, 0, { n: 9 }); g.beam(IRON, s * 0.36, 0.26 + s * 0.04, 0, s * 0.36, -0.1 + s * 0.05, 0, 0.02, NO); } },
  glass: (g) => { g.cyl(GREEN, 0.17, 0.4, 0, -0.14, 0, 0, 0, 0, { n: 9 }); g.cyl(GREEN, 0.06, 0.26, 0, 0.18, 0, 0, 0, 0, { n: 8, ink: false }); g.cyl(0xa8784c, 0.065, 0.08, 0, 0.34, 0, 0, 0, 0, { n: 7, ink: false }); },
  coat: (g) => { g.box(BLUE, 0.4, 0.62, 0.12, 0, -0.06, 0); for (const s of [-1, 1]) g.box(BLUE, 0.16, 0.56, 0.12, s * 0.27, -0.02, 0, 0, 0, s * 0.34); g.box(CREAM, 0.03, 0.56, 0.14, 0, -0.06, 0, 0, 0, 0, NO); g.beam(IRON, 0, 0.24, 0, 0, 0.42, 0, 0.03, NO); },
  smoke: (g) => { g.beam(0x5a3a2a, -0.3, -0.12, 0, 0.12, -0.2, 0, 0.08); g.cyl(0x5a3a2a, 0.13, 0.26, 0.2, -0.1, 0, 0, 0, 0, { n: 8 }); for (let i = 0; i < 3; i++) g.ball(CREAM, 0.08 + i * 0.03, 0.08 + i * 0.03, 0.06, 0.2 + i * 0.07, 0.12 + i * 0.13, 0, NO); },
};
const WHO = { salt: 'eel', candler: 'candle', quill: 'pot', wax: 'candle', pocket: 'coat', lantern: 'glass', clock: 'key', rope: 'spool', wickman: 'boot', tide: 'fish', purser: 'scales', eel: 'eel', fish: 'fish', weigh: 'scales', oil: 'glass', flax: 'spool', glass: 'glass', tap: 'loaf', peg: 'coat', thimble: 'spool', reel: 'smoke', hull: 'boot', stove: 'loaf', smoke: 'smoke', loft: 'key' };
/** Each on an iron arm, at the first floor, where nobody's head is. */
export function buildSigns(kit) {
  for (const H of HOUSES) { const what = WHO[H.id], built = kit.houses?.[H.id]; if (!what || !built) continue; const x = (H.door ?? 0) + (H.door > 0 ? -1 : 1) * Math.min(1.5, H.w * 0.2), p = built.at(x, 3.95, H.d / 2 + 0.3), f = kit.slim.frame(p.x, p.y, p.z, H.ry); f.beam(IRON, 0, 0.62, -0.3, 0, 0.62, 1.0, 0.055); f.beam(IRON, 0, 0.16, -0.1, 0, 0.58, 0.5, 0.04, NO); for (const z of [0.42, 0.84]) f.box(IRON, 0.02, 0.16, 0.02, 0, 0.54, z, 0, 0, 0, NO); const g = f.sub(0, 0, 0.63, PI / 2); g.box([0x2f3c4c, 0x4a2a30, 0x2f4a40][H.seed % 3], 1.0, 0.98, 0.05, 0, 0, 0); for (const s of [-1, 1]) { g.box(BRASS, 1.06, 0.05, 0.08, 0, s * 0.49, 0, 0, 0, 0, NO); DRAW[what](g.sub(0, 0, s * 0.09, s > 0 ? 0 : PI, 0, 0, 0.92)); } }
}
