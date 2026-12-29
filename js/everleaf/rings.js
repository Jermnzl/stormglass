// The maps of the Ringwood's three halls, found by a search and proved by tests/rings.test.mjs. How to read them: js/core/rings.js. Eight sectors: 0 east, 2 south (where you come in), 4 west, 6 north (where the stair out begins). The stair climbs the east wall: nothing on the gallery needs you there, where it would stand between you and the lens.
//   ring1   4 pushes    the capstans themselves: you ride with the ring you stand on
//   ring2   7 pushes    one of them turns two rings at once, and you are on one of them
//   ring3  10 pushes    the lamp in the middle has to shine through every fence, out to the stair
export const MAPS = {
  ring1: {
    door: 2, floors: [{ r0: 8, r1: 10 }, { r0: 5, r1: 8, map: ['#..#####', '   |   |'], turn: 1 }, { r0: 2, r1: 5, map: ['#.######', '  |    |'], turn: 5 }, { r0: 0, r1: 2, map: ['#####.##', '        '], turn: 5 }],
    caps: [{ on: 1, at: 0, turns: [[1, 1]] }, { on: 2, at: 0, turns: [[2, 1]] }],
  },
  ring2: {
    door: 2, floors: [{ r0: 8, r1: 10 }, { r0: 6, r1: 8, map: ['###.####', ' |    | '], turn: 1 }, { r0: 4, r1: 6, map: ['.#######', '  | |   '], turn: 3 }, { r0: 2, r1: 4, map: ['######.#', '    |  |'], turn: 3 }, { r0: 0, r1: 2, map: ['#.######', '        '], turn: 3 }],
    caps: [{ on: 1, at: 7, turns: [[3, 1], [1, 1]] }, { on: 2, at: 5, turns: [[2, 1]] }],
  },
  ring3: {
    door: 2, lamp: 6, floors: [{ r0: 8, r1: 10 }, { r0: 6, r1: 8, map: ['######.#', '  | |   '], turn: 0 }, { r0: 4, r1: 6, map: ['##.#####', '    | | '], turn: 3 }, { r0: 2, r1: 4, map: ['####.###', '    |   '], turn: 3 }, { r0: 0, r1: 2, map: ['#####.##', '        '], turn: 6 }],
    caps: [{ on: 0, at: 4, turns: [[2, 1], [4, -1]] }, { on: 3, at: 5, turns: [[3, 1], [2, 1]] }, { on: 2, at: 0, turns: [[3, 1]] }],
  },
};
