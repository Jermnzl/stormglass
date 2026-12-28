// town5's part of the Rime, in order: what js/rime/build.js runs. kit.setFirs(n, now): how many of the five beacon firs burn. What the story may call afterwards, as world.show(id, value, now):
//   hatch true   the lid by the lane stands open (hatch0..hatch8: each of HATCHES)          skatebox true   its lid, with the first line of the rhyme in it          sleigh true          jars 0..6 | null   on points.jarsTable
//   snowman 0..5 | null   0 snow, 1 coal, 2 carrot, 3 scarf, 4 5 tiara (world.things.snowman)          ferns 'nearly' | 'thanks' | null          hand 'hook' | 'sill' | null (world.things.hand)          hole true   at points.oddHole
import { buildMuffle } from './muffle.js';
import { buildKitchen } from './kitchen.js';
import { buildRink } from './rink.js';
import { buildWall } from './wall.js';
import { buildWhite } from './white.js';
import { buildShips } from './ships.js';
import { buildThings } from './things.js';
export const PARTS = { muffle: buildMuffle, kitchen: buildKitchen, rink: buildRink, wall: buildWall, white: buildWhite, ships: buildShips, things: buildThings };
