// The five old windows of the Vitrine, for the Ledger: cut glass and lead on a 100 by 150 grid, the way js/ui/icons.js is cut paper. Until you have stood in front of one, its glass has no colour.
const ARCH = 'M5 146V60C7 32 28 11 50 3 72 11 93 32 95 60V146Z', INK = '#16202b', TAU = Math.PI * 2;
const at = (x, y, r, a) => `${(x + Math.cos(a) * r).toFixed(1)} ${(y + Math.sin(a) * r).toFixed(1)}`, ngon = (x, y, r, n, t = 0) => 'M' + Array.from({ length: n }, (_, i) => at(x, y, r, t + (i / n) * TAU)).join('L') + 'Z';
/** Rays of a sun at (x, y): wedges between two circles, colours taking turns. */
const rays = (x, y, r0, r1, n, cs, t = 0) => Array.from({ length: n }, (_, i) => { const a = t + (i / n) * TAU, b = t + ((i + 1) / n) * TAU; return [`M${at(x, y, r0, a)}L${at(x, y, r1, a)}L${at(x, y, r1, b)}L${at(x, y, r0, b)}Z`, cs[i % cs.length]]; });
/** A mane: petals round a face, the way the lion still wears it. */
const mane = (x, y, r0, r1, n, cs, from, to) => Array.from({ length: n }, (_, i) => { const a = from + ((to - from) * i) / n, b = from + ((to - from) * (i + 1)) / n, m = (a + b) / 2; return [`M${at(x, y, r0, a)}L${at(x, y, r1 * 0.86, a + (b - a) * 0.12)}L${at(x, y, r1, m)}L${at(x, y, r1 * 0.86, b - (b - a) * 0.12)}L${at(x, y, r0, b)}Z`, cs[i % cs.length]]; });

const AMBER = ['#f7cd72', '#f0ae4c'], SCENES = [
  [ // the sun, standing still
    ...rays(50, 54, 16, 130, 12, AMBER, 0.13), [ngon(50, 54, 21, 12, 0.13), '#fff3cd'], [ngon(50, 54, 12, 8), '#ffd980'],
    ['M0 112 26 104 52 112 40 150H0Z', '#dc8a58'], ['M52 112 78 102 100 110V150H40Z', '#c56b48'], ['M0 130 30 124 58 132 50 150H0Z', '#a5503c'], ['M58 132 100 126V150H50Z', '#8b4236'],
  ],
  [ // a dry well, and glass running down the sand
    ['M0 0H36L28 62 0 66Z', '#e9743a'], ['M36 0H68L72 60 28 62Z', '#f4964a'], ['M68 0H100V66L72 60Z', '#e0602f'], [ngon(50, 16, 13, 10), '#fff0c0'],
    ['M0 66 28 62 34 92 0 100Z', '#e7b67c'], ['M28 62 72 60 68 90 34 92Z', '#f2cb94'], ['M72 60 100 66V100L68 90Z', '#dba268'], ['M0 100 34 92 26 150H0Z', '#d39560'], ['M68 90 100 100V150H76Z', '#c98853'], ['M34 92 68 90 76 150H26Z', '#e3b07a'],
    ['M33 100 40 92 60 91 68 99 64 110 38 111Z', '#c9bba4'], ['M39 101 44 97 57 96 62 101 58 106 43 106Z', '#22303f'], ['M48.800 58H50.600V80H48.800Z', '#5a4636'], ['M43 79H56L54 90H45Z', '#8a6748'],
    ['M8 84 20 78 23 104 17 128 11 112 5 118Z', '#7ff0dc'], ['M11 112 17 128 15 148 6 150 5 118Z', '#4fc4b4'], ['M78 80 91 88 93 118 86 108 80 132 75 108Z', '#7ff0dc'], ['M80 132 86 108 93 118 92 150H78Z', '#4fc4b4'],
  ],
  [ // a lion, looking up
    ...rays(72, 34, 14, 120, 9, ['#f9d98f', '#f6c565', '#f3cf8a'], 0.2), [ngon(72, 34, 16, 11, 0.2), '#fff3cd'],
    ['M0 40 16 48 22 80 0 92Z', '#7d6484'], ['M0 92 22 80 30 118 0 128Z', '#5f4c6b'], ['M16 48 26 60 22 80Z', '#96799b'], ['M0 122 34 112 70 120 100 112V150H0Z', '#c56b48'], ['M0 136 46 128 100 134V150H0Z', '#94473a'],
    ['M30 122 27 104 33 88 46 80 60 84 63 104 62 124Z', '#c0713a'], ['M46 80 60 84 63 104 52 100Z', '#d98a48'], ['M56 122 57 102 64 100 66 124Z', '#a85a30'], ['M30 122 22 126 14 118 12 104 18 103 20 114 28 114Z', '#a85a30'], ['M10 104 9 93 16 92 20 101Z', '#7a2f22'],
    ...mane(52, 74, 8, 19, 9, ['#8f3a24', '#b65330'], 0.9, 5.4), ['M46 78 45 67 53 61 63 60 70 63 66 69 62 76 54 81Z', '#e0964e'], ['M60 65h.1', null, 3.2],
  ],
  [ // the noon, swallowed
    ['M0 0H100V150H0Z', '#6b5390'], ['M0 0H60L34 40 0 50Z', '#2b3a67'], ['M60 0H100V34L72 30Z', '#51458a'], ['M60 0 72 30 34 40Z', '#3b3f7c'], ['M0 50 34 40 30 100 0 104Z', '#3f4680'], ['M100 34V84L80 60 72 30Z', '#7a5a94'], ['M0 104 30 100 100 96V150H0Z', '#4b3a5e'], ['M80 60 100 84V120L70 104Z', '#e08a4c'],
    ['M18 24 20 19 22 24 27 26 22 28 20 33 18 28 13 26Z', '#fff3cd', 1.2], ['M84 14 85.500 10 87 14 91 15.500 87 17 85.500 21 84 17 80 15.500Z', '#fff3cd', 1.2],
    ...mane(40, 84, 20, 46, 11, ['#8f3a24', '#c0602f', '#a34628'], 0.75, 5.75), ['M24 88 26 66 40 56 58 56 74 62 80 72 66 76 56 78 52 90 58 100 72 102 70 112 50 116 32 108Z', '#e0964e'], ['M58 56 74 62 80 72 66 74 56 66Z', '#f0b264'], ['M66 76 80 72 86 88 72 102 58 100 52 90 56 78Z', '#5a1f1c'],
    [ngon(75, 87, 11, 10), '#fff6d8'], ['M66 76 69 82 73 75Z', '#fbf4e4', 1.2], ['M60 100 64 94 68 101Z', '#fbf4e4', 1.2], ['M50 66 58 68 51 71Z', INK, 1],
  ],
  [ // asleep, or nearly, with the noon still in it
    ['M0 0H50L40 50 0 60Z', '#1f2f57'], ['M50 0H100V52L62 46Z', '#263a66'], ['M50 0 62 46 40 50Z', '#30467a'], ['M0 60 40 50 62 46 100 52V96L0 100Z', '#3a4c7e'], ['M0 100 100 96V150H0Z', '#6a4a62'], ['M0 122 50 116 100 122V150H0Z', '#4b344c'],
    ['M26 34 27.500 30 29 34 33 35.500 29 37 27.500 41 26 37 22 35.500Z', '#fff3cd', 1.2], ['M74 26 75.200 22.500 76.400 26 80 27.200 76.400 28.400 75.200 32 74 28.400 70.400 27.200Z', '#fff3cd', 1.2], ['M52 58 53 55 54 58 57 59 54 60 53 63 52 60 49 59Z', '#fff3cd', 1.1],
    ['M34 122 38 98 54 86 76 88 90 102 90 122Z', '#b5652e'], ['M54 86 76 88 90 102 72 104Z', '#cf8042'], ['M90 122 90 108 97 112 96 124 86 130 70 128 70 122Z', '#8f3a24'], ['M46 118 50 102 60 96 72 98 80 108 78 118Z', '#ffe9ae'], ['M55 118 57 101 61 100 61 118ZM67 118 68 100 72 102 73 118Z', '#fffaf0'],
    ...mane(27, 104, 11, 26, 10, ['#7a2f22', '#a34628'], 2.1, 8), ['M12 108 15 95 27 90 38 95 41 107 34 118 20 119Z', '#d98a48'], ['M12 108 20 104 24 112 20 119Z', '#edb274'], ['M24 103C27 106 31 106 34 103', null, 2.2], ['M33 107C35.600 110.500 35.300 113 33 113.200 30.800 113 30.600 110.500 33 107Z', '#7ff0dc', 1.1],
  ],
];
const pale = (i) => ['#cfdedc', '#bccfcd', '#dbe7e4', '#c5d6d4'][i % 4];
/** PANES[i](found) -> the window as an svg string. */
export const PANES = SCENES.map((parts, i) => (found) => `<svg class="glazed" viewBox="0 0 100 150" aria-hidden="true"><defs><clipPath id="arch${i}"><path d="${ARCH}"/></clipPath></defs><g clip-path="url(#arch${i})" stroke="${found ? INK : '#8fa3a8'}" stroke-linejoin="round" stroke-linecap="round">${parts.map(([d, c, w = 2.4], k) => `<path d="${d}" fill="${c ? (found ? c : pale(k)) : 'none'}" stroke-width="${w}"/>`).join('')}${found ? '<path d="M-10 60 70-30 92-20-10 96Z" fill="#fff" fill-opacity=".14" stroke="none"/>' : ''}</g><path d="${ARCH}" fill="none" stroke="${found ? INK : '#6f858c'}" stroke-width="5" stroke-linejoin="round"/></svg>`);
