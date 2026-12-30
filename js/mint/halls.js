// The Counting House, as data. js/core/halls.js has the rules and says what every word means; tests/halls8.test.mjs proves that each hall can be done from every place in it and runs them with one thumb.
// All in metres along the hall (z), away from the lens. A strip is a row of [z, s, x]: s in quarter turns round the hall: 0 floor, 1 the wall on your left, -1 the wall on your right, 2 and -2 ceiling, on to 4 for once all the way round; x: how far left (+) of the middle, on floor and ceiling
//   floors [[from, to]]: between two of them there is a drop with paper in it          belts [strip, from, to, metres a second: + on, - back]          presses [strip, at, period, phase], the two in beats of 0.6 s          levers { z, x } on the floor, { strip, z } on a strip
export const LONG = 4, HALLS = {
  // belts: read the arrows. The way that is shut always looks the easiest
  hall1: { len: 210, opens: 'hall2', floors: [[0, 16], [44, 56], [92, 104], [136, 148], [196, 210]], strips: {
    a1: { keys: [[7, 0, 1.9], [50, 0, 1.9]] }, a2: { keys: [[7, 0, -1.9], [13, 0, -1.9], [20, -1, 0], [38, -1, 0], [45, 0, -1.9], [50, 0, -1.9]] },
    b1: { keys: [[50.5, 0, 0], [54, 0, 0], [60.5, 1, 0], [70, 1, 0], [77, 0, 0], [84, -1, 0], [87, -1, 0], [94, 0, 0], [101, 0, 0]], gaps: [[84.2, 86.4]] },
    c1: { keys: [[95, 0, 0], [137.6, 0, 0]] }, c2: { keys: [[95, 0, 2.6], [102, 0, 2.6], [109, 1, 0], [131, 1, 0], [138, 0, 2.6], [145, 0, 2.6]] }, c3: { keys: [[95, 0, -2.6], [102, 0, -2.6], [109, -1, 0], [131, -1, 0], [138, 0, -2.6], [145, 0, -2.6]] },
    d1: { keys: [[139, 0, 0], [145, 0, 0], [152, 1, 0], [189, 1, 0], [196, 0, 0], [205, 0, 0]], gaps: [[160, 162.2], [169, 171.2], [178, 180.2]] } },
  belts: [['a1', 14.6, 34, -9.5], ['a2', 21, 37, 4], ['b1', 61, 69, -3.2], ['b1', 71, 82, 4], ['c1', 102.6, 120, -9.5], ['c2', 110, 118, 4], ['c2', 120, 130, -9.5], ['c3', 110, 117, -3.2], ['c3', 119, 130, 4], ['d1', 153, 183, 3], ['d1', 184, 189, -3.2]], presses: [], levers: [] },
  // presses, and the ceiling. Most come down one after the other as fast as you run: start when the first one goes up. One in every row is late: whoever does not look is flat
  hall2: { len: 232, opens: 'hall3', floors: [[0, 14], [52, 64], [104, 116], [160, 172], [218, 232]], strips: {
    a1: { keys: [[6, 0, 0], [58, 0, 0]] }, b1: { keys: [[55, 0, 0], [61, 0, 0], [72, 2, 0], [95, 2, 0], [106, 4, 0], [108.5, 4, 0]] },
    c1: { keys: [[109.5, 0, 2], [113.5, 0, 2], [120, 1, 0], [152, 1, 0], [159, 0, 2], [164.5, 0, 2]] }, c2: { keys: [[109.5, 0, -2], [113.5, 0, -2], [120, -1, 0], [152, -1, 0], [159, 0, -2], [164.5, 0, -2]] },
    d1: { keys: [[165.5, 0, 0], [169.5, 0, 0], [176, -1, 0], [185, -1, 0], [192, -2, 0], [201, -2, 0], [212, -4, 0], [226, -4, 0]] } },
  belts: [['c2', 121, 129, -3.2], ['c2', 141, 149, -3.2]], presses: [['a1', 21, 4, 0], ['a1', 32, 4, 2], ['a1', 39.7, 4, 1], ['b1', 76, 4, 0], ['b1', 83.7, 4, 3], ['b1', 91.4, 4, 1], ['c1', 125, 3, 0], ['c1', 132.7, 3, 2], ['c1', 140.4, 3, 2], ['c1', 148.1, 3, 1], ['c2', 135, 4, 0], ['d1', 180.5, 4, 0], ['d1', 196.5, 3, 0], ['d1', 217, 4, 2]], levers: [] },
  // levers, and all of it. a: yellow strips, b: teal ones; every belt turns round. The lever at the end of the ceiling drops you exactly where you want to be
  hall3: { len: 214, opens: 'pages', floors: [[0, 14], [40, 54], [86, 100], [130, 146], [168, 178], [202, 214]], strips: {
    a1: { live: 'a', keys: [[6, 0, 1.9], [12, 0, 1.9], [19, 1, 0], [34, 1, 0], [41, 0, 1.9], [47, 0, 1.9]] }, a2: { live: 'b', keys: [[6, 0, -1.9], [12, 0, -1.9], [19, -1, 0], [34, -1, 0], [41, 0, -1.9], [47, 0, -1.9]] },
    b1: { keys: [[48, 0, 0], [52.5, 0, 0], [59, -1, 0], [80, -1, 0], [87, 0, 0], [94, 0, 0]] },
    c1: { live: 'a', keys: [[91, 0, 0], [97, 0, 0], [108, 2, 0], [142, 2, 0]] }, d1: { live: 'b', keys: [[134, 0, 0], [143, 0, 0], [150, 1, 0], [162, 1, 0], [169, 0, 0], [171.5, 0, 0]], gaps: [[155, 157.2]] },
    e1: { live: 'a', keys: [[172.5, 0, -1.9], [176.5, 0, -1.9], [183, -1, 0], [196, -1, 0], [203, 0, -1.9], [209, 0, -1.9]] } },
  belts: [['a1', 20, 33, 4], ['a2', 20, 33, -4], ['b1', 60, 79, -8.8], ['e1', 184, 188, -3.2]], presses: [['c1', 113, 4, 0], ['c1', 120.7, 4, 2], ['e1', 192.5, 3, 0]], levers: [{ z: 51, x: 3 }, { z: 96, x: -3 }, { strip: 'c1', z: 138 }, { z: 141, x: 3 }, { z: 173, x: 3 }] },
};
