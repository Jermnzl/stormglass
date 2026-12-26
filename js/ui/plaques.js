// The five worn paving plaques of Tapersea, for the Ledger: rubbings, soft crayon over carved stone, on a 100 by 100 grid. A plaque nobody has knelt over yet is only a blank slab.
// And the street of the Nightcoat's own page: a row of crooked houses, and the coat being drawn over them.
const SLAB = 'M7 12C20 6 38 8 52 6 68 5 84 7 93 11 96 26 93 42 95 56 96 72 95 84 91 93 76 96 60 93 46 95 30 97 16 95 8 91 5 76 8 62 5 46 4 32 5 20 7 12Z';
const NIGHT = '#2c2f4a', STREET = '#4a4a68', WALL = '#8d88a6', PALE = '#e9e3d4', WARM = '#f0c06a', COAT = '#6b4aa0', HEM = '#8f6cc6', INKY = '#1d2036';
/** A crooked house: left, foot, width, height, lean, and its windows [x, y] in parts of the wall, lit or not. */
const house = (x, y, w, h, lean, c, lit) => [[`M${x} ${y}L${x + lean} ${y - h}L${x + w + lean} ${y - h}L${x + w} ${y}Z`, c], [`M${x + lean - 2} ${y - h}L${x + w / 2 + lean * 1.5} ${y - h - w * 0.75}L${x + w + lean + 2} ${y - h}Z`, INKY], ...[[0.22, 0.72], [0.62, 0.7], [0.24, 0.34], [0.62, 0.36]].map(([u, v], i) => { const X = x + u * w + lean * v, Y = y - v * h; return [`M${X} ${Y}h${w * 0.2}v${h * 0.15}h${-w * 0.2}Z`, lit && i !== lit ? WARM : '#3a3b58']; })];
/** Her: tall, a long neck, hair in a knot. x and y are where she stands, s how tall. way: 1 to the right. */
const her = (x, y, s, way = 1) => { const p = (l) => l.map(([a, b], i) => (i ? 'L' : 'M') + (x + a * s * way).toFixed(1) + ' ' + (y - b * s).toFixed(1)).join('') + 'Z'; return [[p([[-0.17, 0], [-0.1, 0.42], [-0.13, 0.7], [-0.04, 0.8], [0.06, 0.79], [0.12, 0.68], [0.1, 0.42], [0.2, 0]]), PALE], [p([[-0.045, 0.79], [-0.05, 0.92], [0, 0.985], [0.055, 0.95], [0.075, 0.88], [0.05, 0.83], [0.035, 0.78]]), PALE], [p([[-0.07, 0.86], [-0.12, 0.95], [-0.08, 1.01], [0.02, 1.02], [0.055, 0.96], [-0.01, 0.93]]), INKY]]; };
const star = (x, y, r = 2.6) => [`M${x} ${y - r}L${x + r * 0.3} ${y - r * 0.3}L${x + r} ${y}L${x + r * 0.3} ${y + r * 0.3}L${x} ${y + r}L${x - r * 0.3} ${y + r * 0.3}L${x - r} ${y}L${x - r * 0.3} ${y - r * 0.3}Z`, '#fff3cd', 0];
const child = (x, y, s, c) => [[`M${x - 3.4 * s} ${y}L${x - 2 * s} ${y - 8 * s}L${x + 2 * s} ${y - 8 * s}L${x + 3.4 * s} ${y}Z`, c], [`M${x - 2.3 * s} ${y - 10.2 * s}a${2.3 * s} ${2.4 * s} 0 1 1 ${4.6 * s} 0a${2.3 * s} ${2.4 * s} 0 1 1 ${-4.6 * s} 0Z`, PALE]];
const SCENES = [
  [ // walking down the street in the evening, with a coat over her arm
    ['M0 0H100V100H0Z', '#5a5480'], ['M0 0H100V34C70 44 34 40 0 48Z', '#7a6796'], ...house(2, 80, 20, 40, 3, '#a19ab6', 9), ...house(24, 78, 16, 30, -2, '#8d88a6', 9), ...house(76, 80, 20, 46, -4, '#a19ab6', 9),
    ['M0 78H100V100H0Z', STREET], ['M8 86h12M30 90h14M56 85h10M74 92h14', null, 1.4, '#6d6c8c'], ...her(54, 90, 62), ['M46 50C54 45 64 47 68 53L73 82C68 78 64 86 59 81 54 86 51 79 47 83Z', COAT], ['M47 83C51 79 54 86 59 81 64 86 68 78 73 82', null, 2.4, HEM], ['M55 52 57 76M62 51 66 74', null, 1.3, '#4c3478'],
  ],
  [ // laying it over the houses
    ['M0 0H100V100H0Z', NIGHT], star(20, 16), star(84, 12, 2), star(66, 24, 1.8), ...house(74, 88, 18, 34, 2, '#a19ab6', 9), ...house(52, 88, 19, 42, -2, '#8d88a6', 9), ...house(30, 88, 18, 34, 2, '#585676', 0), ...house(8, 88, 19, 40, 1, '#585676', 0), ['M0 86H100V100H0Z', STREET],
    ['M4 86C2 60 6 40 20 34 34 30 44 38 54 32 60 44 56 58 62 70 54 66 52 82 44 74 38 86 32 72 24 84 18 74 12 88 4 86Z', COAT], ['M4 86C12 88 18 74 24 84 32 72 38 86 44 74 52 82 54 66 62 70', null, 2.6, HEM], ['M18 40 14 70M32 38 32 64M44 40 46 62', null, 1.300, '#4c3478'], ...her(66, 62, 44, -1), ['M58 38 50 34 54 30 64 34Z', PALE],
  ],
  [ // the corner with the pocket
    ['M0 0H100V100H0Z', COAT], ['M0 0H100V14C80 24 60 12 40 22 24 28 12 18 0 24Z', '#573a88'], ['M18 32H82L78 74C64 84 36 84 22 74Z', HEM], ['M18 32H82L81 40H19Z', '#b495e0'], ['M24 44 28 70C40 77 60 77 72 70L76 44', null, 1.500, '#4c3478', '3 3'],
    ['M58 12A13 13 0 1 0 62 32 10.500 10.500 0 1 1 58 12Z', '#fff3cd'], star(34, 22, 5), star(78, 20, 3.4), star(24, 10, 2.4), ['M44 20 48 26 42 28 45 34', null, 1.700, '#ffe9ae'], ...child(26, 97, 1.5, '#c2694c'), ...child(50, 98, 1.75, '#d8a03c'), ...child(74, 97, 1.4, '#4f8f9a'),
  ],
  [ // the coat folded up, and everybody with their own small piece
    ['M0 0H100V100H0Z', '#e8b27a'], ['M0 58A50 46 0 0 1 100 58Z', '#f4cf8c'], ['M28 58A22 21 0 0 1 72 58Z', '#fff0c0'], ['M0 58H100V100H0Z', '#b98a78'], ['M14 78 40 92 34 97 8 84ZM42 74 70 88 64 94 38 80ZM70 72 97 84 92 91 66 78Z', COAT], ...child(14, 80, 1.55, '#4f8f9a'), ...child(42, 77, 1.9, '#7d3f4a'), ...child(70, 75, 1.6, '#5f7d3a'),
    ...her(87, 60, 46, -1), ['M66 34H82L84 38 82 42H66L64 38Z', COAT], ['M65 38H83', null, 1.500, HEM],
  ],
  [ // on a roof, alone, looking after them. Nobody asked
    ['M0 0H100V100H0Z', NIGHT], ['M70 16A13 13 0 1 0 82 38 11 11 0 1 1 70 16Z', '#fff3cd'], star(18, 18, 3), star(40, 12, 2), star(32, 34, 1.800), star(90, 54, 2), ['M0 100V84L16 72 32 84V100ZM68 100V82L86 68 100 80V100Z', '#3d3e5e'], ['M22 100V78L50 58 78 78V100Z', '#585676'], ['M20 80 50 58 80 80', null, 3, INKY], ['M45 100V86h9V100Z', '#3a3b58'],
    ['M42 63 40 46 45 38 53 38 56 48 58 60 64 62 63 66Z', PALE], ['M45.500 38 45 32 48 28 53 29 55 33 52.500 36 52 39Z', PALE], ['M45 34 41.500 30 44 26 51 25.500 54.500 28.500 49 30Z', INKY], ['M46 54C52 50 60 52 65 56L68 70 60 66 54 71 46 66Z', COAT], ['M46 66 54 71 60 66 68 70', null, 2, HEM],
  ],
].map((s) => s.map((p) => (Array.isArray(p) ? p : [p])));
/** PLAQUES[i](found) -> the slab as an svg string. */
export const PLAQUES = SCENES.map((parts, i) => (found) => `<svg class="slab" viewBox="0 0 100 100" aria-hidden="true"><defs><clipPath id="slab${i}"><path d="${SLAB}"/></clipPath></defs><g clip-path="url(#slab${i})">${found ? `<g stroke="${INKY}" stroke-linejoin="round" stroke-linecap="round">${parts.map(([d, c, w = 1.5, s, dash]) => `<path d="${d}" fill="${c || 'none'}" stroke-width="${w}"${s ? ` stroke="${s}"` : ''}${dash ? ` stroke-dasharray="${dash}"` : ''}/>`).join('')}</g><path d="M-6 30 40-8M-6 58 72-10M-6 88 104-4M10 104 104 24M40 106 106 56M72 106 106 82" stroke="#fff" stroke-width="5" stroke-opacity=".07"/>` : '<path d="M0 0H100V100H0Z" fill="#c9d3d2"/><path d="M22 40 34 34M44 30 52 58M64 44 78 40M26 68 40 74M58 74 74 66" stroke="#a9b8b8" stroke-width="3" stroke-linecap="round"/>'}</g><path d="${SLAB}" fill="none" stroke="${found ? INKY : '#6f858c'}" stroke-width="4" stroke-linejoin="round"/></svg>`);

/** The street, k of the way under the coat: every window alight at 0, everybody asleep at 1. */
export function street(k) {
  const n = 12, w = 42.5, roof = (i) => 22 + ((i * 7) % 5) * 3.2, out = []; let lit = '', dark = ''; const edge = -30 + k * 580;
  for (let i = 0; i < n; i++) { const x = i * w, y = roof(i), l = ((i * 3) % 4) - 1.5; out.push(`M${x + 2} 60 ${x + 2 + l} ${60 - y}L${x + w / 2 + l} ${48 - y - ((i * 5) % 4) * 2}L${x + w - 2 + l} ${60 - y}L${x + w - 2} 60Z`); for (const [u, v] of [[9, 0.72], [24, 0.7], [10, 0.34], [25, 0.36]]) { const s = `M${x + u} ${60 - y * v}h7v6h-7z`; if (x + u < edge) dark += s; else lit += s; } }
  const hem = Array.from({ length: 9 }, (_, i) => `${(edge + 9 * Math.sin(i * 2.2 + k * 7)).toFixed(1)} ${i * 7.7}`).join('L');
  return `<svg class="twelve street" viewBox="0 0 510 62" aria-hidden="true"><path d="${out.join('')}" fill="#4a4a68"/><path d="${dark}" fill="#2c2f4a"/><path d="${lit}" fill="#f0c06a"/>${k > 0 ? `<path d="M-10 0L${hem}L-10 62Z" fill="#6b4aa0" fill-opacity=".5"/><path d="M${hem}" fill="none" stroke="#8f6cc6" stroke-width="3"/>${[[40, 9], [128, 5], [213, 11], [300, 6], [392, 10], [470, 5]].filter(([x]) => x < edge - 12).map(([x, y]) => `<path d="M${x} ${y - 4}l1.200 2.800 2.800 1.200-2.800 1.200-1.200 2.800-1.200-2.800-2.800-1.200 2.800-1.200z" fill="#fff3cd"/>`).join('')}` : ''}<path d="M0 57H510V61H0z" fill="#2c2f4a"/></svg>`;
}
