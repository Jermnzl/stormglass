// The five collars that people once made for somebody very big, for the Ledger and for what you tell her in the Winter Garden (say-leaf.js): leather, ribbon, a chain, blue velvet, a bit of washing line; each with a tag. She never wore one.
// The picture on each tag is what its line says: a question, a no, a letter that somebody has sat on, a door in the rain, an open window.
const INK = '#16202b';
const KINDS = [
  { band: '#a5523a', edge: '#ffd884', tag: '#f0c04a', studs: 1, pic: [['M46 78C46 70 62 70 62 79 62 85 54 85 54 91', null, 4], ['M54 97V98', null, 5]] },
  { band: '#d87a94', edge: '#fff0f2', tag: '#fff4dc', bow: 1, pic: [['M44 72 64 96M64 72 44 96', null, 4.4]] },
  { band: '#8694a3', edge: '#dfe8ee', tag: '#cfe6da', links: 1, pic: [['M41 74H67V93H41Z', '#fffaf0', 1.8], ['M41 74 54 85 67 74', null, 1.8], ['M47 88C45 84 49 82 50 84.500 52 81 56 81 58 84.500 59 82 63 84 61 88 58 92 50 92 47 88Z', '#5a4a44', 1.2]] },
  { band: '#4a5fa8', edge: '#cfd8f4', tag: '#ffd884', studs: 1, pic: [['M45 97V80C45 70 63 70 63 80V97Z', '#8a4a2a', 1.8], ['M59 87H59.100', null, 3, '#ffe9a8'], ['M41 71 38 77M70 71 67 77M37 84 34 90M75 84 72 90', null, 2.2, '#3f7fb0']] },
  { band: '#e8dcc0', edge: '#a5763a', tag: '#bfe6e0', rope: 1, pic: [['M42 71H66V96H42Z', '#2f4a7c', 1.8], ['M42 71 34 76V100L42 96ZM66 71 74 76V100L66 96Z', '#fff4dc', 1.8], ['M59 77A5 5 0 1 0 62 85 6 6 0 0 1 59 77Z', '#ffe9a8', 0.8]] },
];
const RING = 'M54 6C84 6 102 20 102 36S84 64 54 64 6 52 6 36 24 6 54 6ZM54 19C34 19 21 26 21 35S34 50 54 50 87 44 87 35 74 19 54 19Z', TAG = 'M54 60C72 60 84 70 84 85S72 111 54 111 24 100 24 85 36 60 54 60Z';
const round = (n, rx, ry, f) => Array.from({ length: n }, (_, i) => { const a = (i / n) * 6.283 + 0.16; return f(54 + Math.cos(a) * rx, 35.500 + Math.sin(a) * ry, a); }).join('');
/** COLLARS[i](found) -> an svg string, of the size of a pressed leaf. */
export const COLLARS = KINDS.map((k) => (got) => `<svg class="slab" viewBox="0 0 112 122" aria-hidden="true"><g transform="translate(2 4)" stroke-linecap="round" stroke-linejoin="round" fill-rule="evenodd">${got ? `<path d="${RING}" fill="${k.band}" stroke="${INK}" stroke-width="4"/>${
  k.links ? round(15, 40, 22.500, (x, y, a) => `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="6.500" ry="3.600" transform="rotate(${(a * 57.3 + 90).toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})" fill="none" stroke="${k.edge}" stroke-width="2.400"/>`)
  : k.rope ? round(22, 40, 22.500, (x, y) => `<path d="M${(x - 4).toFixed(1)} ${(y + 5).toFixed(1)}L${(x + 4).toFixed(1)} ${(y - 5).toFixed(1)}" stroke="${k.edge}" stroke-width="2.200"/>`)
  : k.studs ? round(14, 40, 22.500, (x, y) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.400" fill="${k.edge}" stroke="${INK}" stroke-width="1.400"/>`)
  : `<ellipse cx="54" cy="35.500" rx="40.500" ry="22.500" fill="none" stroke="${k.edge}" stroke-width="3" stroke-dasharray="1 7"/>`}${k.bow ? `<path d="M30 58C18 48 8 56 12 66 16 74 26 68 30 60 36 70 46 72 47 63 48 54 38 52 30 58Z" fill="${k.band}" stroke="${INK}" stroke-width="2.600"/>` : ''}<path d="${TAG}" fill="${k.tag}" stroke="${INK}" stroke-width="3.600"/><circle cx="54" cy="64.500" r="2.600" fill="${INK}"/>${k.pic.map(([d, c, w, s = INK]) => `<path d="${d}" fill="${c || 'none'}" stroke="${s}" stroke-width="${w}"/>`).join('')}`
  : `<path d="${RING}${TAG}" fill="#e3ebe6" stroke="#9fb2b0" stroke-width="2.600" stroke-dasharray="6 6"/>`}</g></svg>`);
