// The three sliding floors of the Cold Store, as maps. What the letters mean: js/core/slides.js. Found by tests/halls.mjs, every way through them tried by tests/slides.test.mjs. Sizes and doors: SLIDES in js/rime/layout.js.
// Each hall has one new idea: the floor itself; ice blocks; a plate that holds the hatch open, and a lamp that melts one of the blocks.
// North and south of the map is wall, right up to its edge; the ends of a line that are not shelves lie open to the sawdust strips.
export const MAPS = {
  hall1: [
    '#..#..#',
    '......#',
    '#.....#',
    '#.#...#',
    '#...#..',
    '#.,...#',
    '#..#..#',
  ],
  hall2: [
    '##......#',
    '#.....B.#',
    '#........',
    '#...#B...',
    '#........',
    '#....#.##',
    '#...###.#',
    '........#',
    '#.......#',
  ],
  hall3: [
    '#........#',
    '#........#',
    '#........#',
    '#.....#,.#',
    '#.....#..#',
    'D.....#..#',
    '#L...B....',
    '##...#....',
    '#....####.',
    '#,B.B.#..#',
    '##.P..#..#',
  ],
};
