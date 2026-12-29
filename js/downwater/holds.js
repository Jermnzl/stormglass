// The three holds under the Grand Dutiful, found by a search and proved by tests/holds.test.mjs. How to read them, and the rules: js/core/holds.js. Data only.
// Everything lies in one plane, like a ship sawn open: rooms in columns (c, from the left) and storeys (r, from the bottom). A spot is a room and a place in it: '0' on its floor, 'L' and 'R' the ledge along its left or right wall. x: metres from the left wall of its room, where the middle will not do. A door from a room to the one under it is a hatch: a is the upper one.
//   hold1    5 moves    one wheel, one door: water lifts you to the ledge, and a door opens when both its sides are alike
//   hold2    9 moves    a wheel may turn two rooms at once, and you may be standing in one of them
//   hold3   13 moves    two storeys, hatches, a wheel that a crate lies on, and lamps that only burn in the dry
export const HOLDS = {
  hold1: {
    rooms: [{ id: 'a', c: 0, r: 0, wet: false }, { id: 'b', c: 1, r: 0, wet: true }], ledges: ['aL'],
    wheels: [{ spot: 'a0', turns: ['a'] }, { spot: 'aL', turns: ['b'] }], doors: [{ a: 'a0', b: 'b0' }], lamps: [], exit: 'b0',
  },
  hold2: {
    rooms: [{ id: 'a', c: 0, r: 0, wet: false }, { id: 'b', c: 1, r: 0, wet: true }, { id: 'c', c: 2, r: 0, wet: false }], ledges: ['aL'],
    wheels: [{ spot: 'b0', turns: ['a', 'b'] }, { spot: 'a0', turns: ['c', 'b'] }, { spot: 'aL', turns: ['c'] }], doors: [{ a: 'a0', b: 'b0' }, { a: 'b0', b: 'c0' }], lamps: [], exit: 'c0',
  },
  hold3: {
    rooms: [{ id: 'a', c: 0, r: 0, wet: false }, { id: 'b', c: 1, r: 0, wet: false }, { id: 'c', c: 0, r: 1, wet: true }, { id: 'd', c: 1, r: 1, wet: true }], ledges: ['bR', 'cR', 'dL'],
    crates: [{ room: 'b', by: 'bR' }, { room: 'c', on: 'c0' }],          // by: beside that ledge, a step up to it in the dry. on: it lies on the wheel there until the water lifts it off
    wheels: [{ spot: 'bR', turns: ['b'] }, { spot: 'd0', turns: ['d'], x: 6.2 }, { spot: 'a0', turns: ['b'], x: 5 }, { spot: 'c0', turns: ['d', 'a'] }], doors: [{ a: 'a0', b: 'b0' }, { a: 'cR', b: 'dL' }, { a: 'c0', b: 'a0', x: 1.6 }, { a: 'd0', b: 'b0', x: 3.3 }], lamps: ['a', 'd'], exit: 'bR',
  },
};
