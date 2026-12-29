// plumb7's part of the Downwater, in order: what js/downwater/build.js runs. What the story may call afterwards is said in the heads of bells.js (shackle, handchain), kettle.js (leaks, bucket20, bunk), square.js (clam, sparks, wires), landing.js (lift, liftwheel) and pots.js (breakfast, notes, window).
import { buildBells } from './bells.js';
import { buildKettle } from './kettle.js';
import { buildSquare } from './square.js';
import { buildLanding } from './landing.js';
import { buildPots } from './pots.js';
export const PARTS = { bells: buildBells, kettle: buildKettle, square: buildSquare, landing: buildLanding, pots: buildPots };
