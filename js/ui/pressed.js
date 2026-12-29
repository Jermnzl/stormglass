// The five pressed leaves of the Everleaf, for the Ledger and for the talk on the twig (say-leaf.js): a frame of twigs, old paper, and on it a leaf from some autumn long ago, each off another tree, each with a line in brown ink. Together they say how a summer is let go of.
// The second half of every picture is what the line says: one holds on, one has gone first, one is an open hand, one takes its time, and through the last you can see the sky.
const PAPER = '#f4ead0', INK = '#16202b', PEN = '#7a4a2a', TWIG = '#8a6748';
const n1 = (v) => v.toFixed(1);
/** An outline from its right half, tip first and stem last, mirrored; round: through the middles of its sides, so that it has no corners. */
const both = (half, round = true) => { const p = [...half, ...half.slice(1, -1).reverse().map(([x, y]) => [100 - x, y])]; if (!round) return 'M' + p.map(([x, y]) => `${n1(x)} ${n1(y)}`).join('L') + 'Z'; const mid = (a, b) => `${n1((a[0] + b[0]) / 2)} ${n1((a[1] + b[1]) / 2)}`; return `M${mid(p.at(-1), p[0])}` + p.map((q, i) => `Q${n1(q[0])} ${n1(q[1])} ${mid(q, p[(i + 1) % p.length])}`).join('') + 'Z'; };
/** One long leaflet from (50, 74), a degrees off straight up. */
const finger = (a, l, w) => { const r = (a * Math.PI) / 180, X = (u, v) => `${n1(50 + Math.sin(r) * u + Math.cos(r) * v)} ${n1(70 - Math.cos(r) * u + Math.sin(r) * v)}`; return `M${X(0, 0)}C${X(l * 0.35, w)} ${X(l * 0.8, w * 1.500)} ${X(l, 0)}C${X(l * 0.8, -w * 1.500)} ${X(l * 0.35, -w)} ${X(0, 0)}Z`; };
const vein = (d, c, w = 1.700) => [d, null, w, c], stem = (d, c) => [d, null, 3.200, c], line = (d) => [d, null, 1.400, PEN];
const FINGERS = [[-74, 32, 5], [-38, 44, 6.500], [0, 50, 7.500], [38, 44, 6.500], [74, 32, 5]];
const KINDS = [
  [ // all summer they hold on
    ['M4 9C26 17 60 12 96 19L95 25C62 19 28 24 5 16Z', TWIG, 1.500], [both([[50, 21], [57, 24], [66, 28], [60, 35], [75, 40], [64, 48], [78, 56], [63, 62], [68, 71], [55, 74], [50, 82]]), '#8a9a3c', 1.900], vein('M50 17V80M50 38 63 31M50 38 37 31M50 52 70 43M50 52 30 43M50 65 70 58M50 65 30 58', '#5b6a26'),
  ],
  [ // one has to go first
    [both([[50, 14], [55, 28], [63, 24], [62, 39], [78, 31], [75, 40], [89, 45], [77, 54], [81, 60], [62, 63], [63, 70], [50, 67]], false), '#c8452f', 1.900], stem('M50 66C51 74 48 80 53 87', '#8f2f22'), vein('M50 67V20M50 66 85 46M50 66 15 46M50 64 74 34M50 64 26 34', '#8f2f22'),
  ],
  [ // she opens her hand
    ...FINGERS.map(([a, l, w]) => [finger(a, l, w), '#df8a2f', 1.800]), stem('M50 70C49 76 52 81 49 88', '#9a5a1e'), vein(FINGERS.map(([a, l]) => { const r = (a * Math.PI) / 180; return `M50 70L${n1(50 + Math.sin(r) * l * 0.85)} ${n1(70 - Math.cos(r) * l * 0.85)}`; }).join(''), '#9a5a1e'),
  ],
  [ // it takes as long as it takes
    vein('M84 10C60 8 58 24 74 26 90 27 92 14 76 17 40 23 20 40 27 47', '#b9a67c', 1.900), ['M52 78C38 76 20 64 16 45 26 37 40 33 49 36L50 47 54 35C64 32 77 36 86 43 82 62 66 76 54 78Z', '#efc53c', 1.900], stem('M53 77C53 82 50 85 51 89', '#a5781c'), vein('M52 77 24 48M52 77 34 42M52 77 44 40M54 77 60 40M54 77 70 41M54 77 80 48', '#b98a22', 1.300),
  ],
  [ // afterwards you can see the sky
    [both([[50, 13], [57, 22], [77, 33], [81, 54], [68, 72], [54, 71], [50, 66]]), '#9a6238', 1.900], stem('M50 68C50 76 53 81 50 88', '#6a4022'), vein('M50 68V20M50 58 74 44M50 58 26 44M50 43 67 30M50 43 33 30', '#6a4022'), ['M36 38C43 32 58 33 63 40 68 49 62 59 52 60 40 61 31 49 36 38Z', '#8fd0ea', 1.700], ['M39 55C40 49 46 50 47 52 49 47 56 48 56 53 60 52 62 54 61 56 55 61 45 61 39 55Z', '#fdfefe', 0], ['M49 41A4 4 0 1 0 57 41 4 4 0 1 0 49 41Z', '#ffd45e', 1.200],
  ],
];
const TWIGS = 'M7-3C5 30 9 80 5 114M94-4C97 40 92 78 96 113M-4 7C30 4 70 9 105 5M-4 104C40 107 66 101 105 105';
const art = (parts) => parts.map(([d, c, w, s = INK]) => `<path d="${d}" fill="${c || 'none'}"${w ? ` stroke="${s}" stroke-width="${w}"` : ''}/>`).join('');
/** LEAVES[i](found) -> the frame as an svg string. */
export const LEAVES = KINDS.map((parts, i) => (got) => `<svg class="slab" viewBox="0 0 112 122" aria-hidden="true"><g transform="translate(6 6)" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4H96V106H4Z" fill="${got ? PAPER : '#e3ebe6'}"/>${got ? art([...parts, line(`M20 ${95 + (i % 2)}C28 92 33 98 40 95S52 92 58 96 70 93 ${74 + i} 95`)]) : `<path d="${both([[50, 24], [66, 34], [76, 56], [62, 74], [50, 82]])}" fill="none" stroke="#a9b8b0" stroke-width="2" stroke-dasharray="5 5"/>`}<path d="${TWIGS}" fill="none" stroke="${got ? INK : '#6f858c'}" stroke-width="8.500"/><path d="${TWIGS}" fill="none" stroke="${got ? TWIG : '#c9d3d2'}" stroke-width="4.500"/></g></svg>`);
/** The leaf alone, without its frame. */
export const leafAlone = (i) => `<svg class="slab" viewBox="0 0 100 100" aria-hidden="true"><g stroke-linecap="round" stroke-linejoin="round">${art(KINDS[i])}</g></svg>`;
