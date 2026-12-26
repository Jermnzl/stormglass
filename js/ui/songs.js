// The five singing pieces of old songs in the Eye, for the Ledger: one for each lamp Hester lit. Cut into dark stone, the tune of each running round it. The last two are people nobody has a name for, so they are only an outline.
// And the five signs of the singing stones, for the notes at the top of the screen: SIGNS[note], a path on a 24 grid each.
const ROCK = 'M12 5C28 2 44 7 60 4 76 3 90 9 95 20 98 36 94 52 97 68 97 84 88 95 72 96 54 93 40 98 24 95 10 93 4 82 5 66 2 50 7 36 3 22 4 12 7 7 12 5Z';
const DEEP = '#26304c', PALE = '#e6f2f4', GLOW = '#8fe6dc', GOLD = '#f2cf86', LILAC = '#b7a4e8', SEA = '#2f8f9c', INK = '#151d30';
const note = (x, y, c = GLOW) => [`M${x - 3.6} ${y}a3.600 2.900 -18 1 1 7.200-1.200V${y - 13}l6 3.600v3.600l-4-2.200v9.200a3.600 2.900 -18 0 1 -9.200 0Z`, c, 0];
const line = (d, c = PALE, w = 2.600, dash) => [d, null, w, c, dash];
const SCENES = [
  [ // eleven waves, and the twelfth comes in small
    ['M0 62C8 50 16 50 20 60 26 46 36 46 40 58 46 44 56 44 60 57 64 50 70 50 74 59 80 55 86 56 100 60V100H0Z', SEA], line('M0 62C8 50 16 50 20 60 26 46 36 46 40 58 46 44 56 44 60 57 64 50 70 50 74 59 80 55 86 56 100 60', PALE), line('M0 78C14 70 22 84 36 77S62 70 74 79 92 80 100 76', GLOW, 2), line('M0 90C12 84 24 94 38 89S66 84 78 91 92 92 100 88', GLOW, 1.700), note(24, 34), note(46, 26), note(68, 32), note(84, 42, GOLD),
  ],
  [ // she pulls the sea up over the sand, like a blanket
    ['M0 66C20 60 40 58 58 66 74 72 88 70 100 66V100H0Z', '#c9a878'], ['M0 58C16 50 30 54 42 62 50 68 52 78 44 84 30 92 14 88 0 90Z', SEA], line('M42 62C50 68 52 78 44 84 30 92 14 88 0 90', PALE, 3), line('M0 68C12 62 22 66 32 70M0 78C12 72 20 78 30 78', GLOW, 1.800),
    ['M60 90C58 74 60 62 66 52L62 36C64 28 74 28 76 36L78 52C86 64 88 78 86 92Z', PALE], ['M66 52 46 66 44 62 64 44Z', PALE], ['M63 34C60 22 76 16 80 27 82 34 80 42 84 50 76 46 76 38 74 33Z', INK], ['M20 14A11 11 0 1 0 34 30 9 9 0 1 1 20 14Z', GOLD], note(48, 28),
  ],
  [ // the coat, and the pocket with the dreams in it
    ['M50 14 34 20 18 84 34 80 42 90 50 82 58 90 66 80 82 84 66 20Z', '#6b4aa0'], line('M18 84 34 80 42 90 50 82 58 90 66 80 82 84', LILAC, 3), line('M44 17 50 28 56 17M50 28V80', PALE, 2), ['M56 50H70L72 68H56Z', LILAC], line('M62 40l1.500 4 4 1.500-4 1.500-1.500 4-1.500-4-4-1.500 4-1.500Z', GOLD, 1.200), note(22, 40), note(82, 38, GOLD),
  ],
  [ // somebody tall going over the hills with something round and bright
    ['M0 76C20 60 40 62 56 72 72 80 86 72 100 66V100H0Z', '#3b4a6e'], ['M62 32A10 10 0 1 0 82 32 10 10 0 1 0 62 32Z', GOLD], line('M72 14V9M88 22 92 18M56 22 52 18M93 34H98', GOLD, 2.200), line('M34 74 37 50C32 44 34 34 42 34S51 44 47 50L52 72M46 52 64 40', PALE, 2.800, '4 3.600'), line('M38 32A6.500 6.500 0 1 1 46 32', PALE, 2.800, '4 3.600'), note(20, 34), note(18, 58),
  ],
  [ // somebody small by the water with all the birds
    ['M0 72H100V100H0Z', SEA], ['M0 72C16 64 44 64 56 72Z', '#3b4a6e'], line('M58 82H92M66 90H84', GLOW, 1.900), line('M24 68C24 56 28 50 34 50S44 58 44 68M34 50C27 50 26 38 34 38S41 50 34 50M42 58 50 52', PALE, 2.800, '4 3.600'), line('M54 34C58 28 62 30 63 35 65 30 70 28 74 34M70 20C73 15 77 17 78 21 80 17 84 16 87 21M78 48C81 43 85 45 86 49 88 45 92 44 95 49', PALE, 2.600), note(18, 32, GOLD), note(48, 24),
  ],
];
/** SONGS[i](found) -> the stone as an svg string. */
export const SONGS = SCENES.map((parts, i) => (got) => `<svg class="slab" viewBox="0 0 100 100" aria-hidden="true"><defs><clipPath id="song${i}"><path d="${ROCK}"/></clipPath></defs><g clip-path="url(#song${i})"><path d="M0 0H100V100H0Z" fill="${got ? DEEP : '#c9d3d2'}"/>${got ? `<g stroke-linejoin="round" stroke-linecap="round">${parts.map(([d, c, w = 1.700, s = INK, dash]) => `<path d="${d}" fill="${c || 'none'}"${w ? ` stroke="${s}" stroke-width="${w}"` : ''}${dash ? ` stroke-dasharray="${dash}"` : ''}/>`).join('')}</g>` : '<path d="M24 44 36 36M46 32 54 60M64 46 80 40M26 70 42 76M60 76 76 68" stroke="#a9b8b8" stroke-width="3" stroke-linecap="round"/>'}</g><path d="${ROCK}" fill="none" stroke="${got ? INK : '#6f858c'}" stroke-width="4" stroke-linejoin="round"/></svg>`);
