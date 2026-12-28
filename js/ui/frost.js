// The five frost panes of the Rime, for the Ledger: a window frame that somebody has stood in the snow, and on the glass ferns of ice in the shape of a picture. Together they tell of the one who knocks. Until you have read one there is only frost on it.
const NIGHT = '#1f3f5e', ICE = '#eaf6fb', PALE = '#a9d4e8', WARM = '#ffcf7a', INK = '#16202b', WOOD = '#8a6748';
/** A fern of frost from (x, y), growing the way a points (degrees), l long: a stem and shorter and shorter leaves. */
const fern = (x, y, a, l, bend = 14, n = 6) => { let d = '', px = x, py = y, t = a; for (let i = 0; i < n; i++) { const q = l / n, r = (t * Math.PI) / 180, nx = px + Math.cos(r) * q, ny = py + Math.sin(r) * q; d += `M${px.toFixed(1)} ${py.toFixed(1)}L${nx.toFixed(1)} ${ny.toFixed(1)}`; for (const s of [-1, 1]) { const b = r + s * 0.85, m = l * 0.3 * (1 - i / n); d += `M${nx.toFixed(1)} ${ny.toFixed(1)}L${(nx + Math.cos(b) * m).toFixed(1)} ${(ny + Math.sin(b) * m).toFixed(1)}`; } px = nx; py = ny; t += bend; } return d; };
const line = (d, c = ICE, w = 2.600) => [d, null, w, c], CORNERS = line(fern(4, 104, -60, 34, 9) + fern(96, 104, -118, 30, -9) + fern(5, 6, 48, 24, -8) + fern(95, 6, 130, 24, 8), PALE, 1.500);
const SCENES = [
  [ // it is dark, and somebody is late, and there is a smell of toast
    ['M0 82C18 74 40 76 58 80S86 84 100 78V110H0Z', '#dcecf4'], ['M66 80V58L80 46 94 58V80Z', '#345a78'], ['M75 62H85V74H75Z', WARM], line('M80 62V74M75 68H85', INK, 1.300), line('M75 45C68 38 78 34 70 27 62 21 66 14 56 14 48 14 50 23 42 24 34 25 34 34 26 34', WARM, 3), ['M18 30 21 24C24 21 31 21 34 24L37 30C37 33 34 33 34 34V43H21V34C21 33 18 33 18 30Z', '#e8b25a'], line('M22 84V72M17 74 22 71 27 74M22 72C18 72 18 65 22 65S26 72 22 72M18 65 22 58 26 65Z', ICE, 2.400),
  ],
  [ // out over the ice, looking under every hat
    ['M0 74H100V110H0Z', '#8fc3dd'], line('M8 86H40M52 94H90M22 100H48', ICE, 1.700), line('M58 74C50 58 54 34 70 26 84 20 94 32 92 48 90 62 86 70 88 74', ICE, 3), line('M60 44C50 42 44 44 38 48M38 48 33 45M38 48 34 51', ICE, 3), ['M66 38A1.900 1.900 0 1 0 69.800 38 1.900 1.900 0 1 0 66 38ZM76 38A1.900 1.900 0 1 0 79.800 38 1.900 1.900 0 1 0 76 38Z', ICE], ['M16 46 34 40 36 45 14 52ZM19 45 21 33 31 30 32 41Z', '#c8553f'], line('M24 74V62M18 74 24 66 30 74M24 62C19 62 19 54 24 54S29 62 24 62', ICE, 2.400),
  ],
  [ // she took them by the sleeve, and never pushed
    line('M60 90C54 70 56 44 70 32 82 24 94 34 92 50 90 68 92 80 90 90', ICE, 3), line('M62 56C54 58 50 60 45 62', ICE, 3), ['M68 42A1.900 1.900 0 1 0 71.800 42 1.900 1.900 0 1 0 68 42ZM78 42A1.900 1.900 0 1 0 81.800 42 1.900 1.900 0 1 0 78 42Z', ICE], line('M28 90 30 68 26 54C26 44 38 44 38 54L36 68 38 90M36 62 45 62M28 62 20 72', ICE, 2.700), ['M22 44 32 26 42 44Z', '#c8553f'], line('M8 84C6 78 10 76 8 70M14 90C12 84 16 82 14 76', PALE, 2), line('M4 94H96', ICE, 2),
  ],
  [ // a window left open, only a hand's breadth
    ['M18 18H82V92H18Z', '#345a78'], ['M22 22H78V56H22Z', '#0f2a44'], ['M22 78H78V88H22Z', WARM], ['M22 40H78V76H22Z', '#4d7795'], line('M50 40V76M22 58H78', INK, 2), line('M18 18H82V92H18ZM12 92H88', ICE, 3), line('M28 34 30 30 32 34 36 36 32 38 30 42 28 38 24 36Z M62 26 63 24 64 26 66 27 64 28 63 30 62 28 60 27Z', ICE, 1.200), line('M30 100C38 96 40 88 34 83M52 103C60 98 60 90 54 83M70 100C76 96 76 88 70 83', PALE, 2.200),
  ],
  [ // she never came in without knocking
    ['M46 8H94V102H46Z', WOOD], line('M58 8V102M70 8V102M82 8V102', '#5e4430', 1.700), ['M50 22H90V27H50ZM50 82H90V87H50Z', '#5e4430'], line('M8 78C20 74 26 68 30 60', ICE, 3), ['M28 62C24 54 26 46 34 45 42 42 48 46 47 52 48 60 42 66 35 66Z', ICE], line('M36 47V54M41 47V54M31 49V55', NIGHT, 1.700), line('M52 36 58 30M55 46H63M52 56 58 62', WARM, 3),
  ],
];
/** FROST[i](found) -> the pane as an svg string. */
export const FROST = SCENES.map((parts, i) => (got) => `<svg class="slab" viewBox="0 0 112 122" aria-hidden="true"><defs><clipPath id="frost${i}"><path d="M0 0H100V110H0Z"/></clipPath></defs><path d="M1 1.500 111 .5V121L.5 121.500Z" fill="${got ? WOOD : '#c9d3d2'}" stroke="${got ? INK : '#6f858c'}" stroke-width="2.500" stroke-linejoin="round"/><g transform="translate(6 6)"><path d="M0 0H100V110H0Z" fill="${got ? NIGHT : '#dfeaec'}"/><g clip-path="url(#frost${i})" stroke-linecap="round" stroke-linejoin="round">${got ? [...parts, CORNERS].map(([d, c, w = 0, s = INK]) => `<path d="${d}" fill="${c || 'none'}"${w ? ` stroke="${s}" stroke-width="${w}"` : ''}/>`).join('') : `<path d="${fern(20, 104, -70, 60, 8) + fern(84, 100, -112, 56, -8) + fern(8, 10, 40, 40, -6)}" fill="none" stroke="#a9b8b8" stroke-width="2.200"/>`}</g><path d="M0 0H100V110H0Z" fill="none" stroke="${got ? INK : '#6f858c'}" stroke-width="2.500"/></g></svg>`);
