// under6's part of the Everleaf, in order: what js/everleaf/build.js runs. What the story may call afterwards, as world.show(id, value, now):
//   jar9 true|false   Clemency's own jar on its stand (ringwood.js)          greatjar 1..0, jars 1..0   how full the great jar and the thousands on the shelves are (jarroom.js)
//   points tentChair, tentGuest (with ry: the two chairs of Farthing's tent, seat 0.45), tentHankies (the box) (underleaf.js)
import { buildUnderleaf } from './underleaf.js';
import { buildMoss } from './moss.js';
import { buildRingwood, bakeRingwood } from './ringwood.js';
import { buildJarroom } from './jarroom.js';
export const PARTS = { market: buildUnderleaf, moss: buildMoss, ringwood(kit) { buildRingwood(kit); buildJarroom(kit); bakeRingwood(kit); } };
