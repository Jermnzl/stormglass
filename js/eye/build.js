// Everything the builders of the Eye make, in order. js/eye/index.js calls, once the plan is solid (js/eye/solids.js) and with kit from createKit (js/eye/kit.js):
//   buildAll(kit); ... kit.spots into points ...; props = createProps(kit, points); dress(kit); bake();
// After that the kit carries:
//   kit.gates     { fleet, lightning, paperwood, firstlight }  what you see of each: .set(open, now?) and .open. The solid half is solids.gates. 'bridge' is the storm round First Light: the land draws it (layout VEIL)
//   kit.singers   [{ id, stones: [{ model, shine(0..1) }] }]      kit.hoops, kit.race   [{ x, y, z, ry, r, set(state) }]   Isk's seven rings and her great race; unseen until one of them is set to something else than 'idle'
//   kit.spots     { flame (the first lamp's), lamp (the light on the tower), book (the first log, open) }
//   kit.setBeacon(on), kit.setLampColour(hex | null)   First Light: flame, tower and the two long beams          kit.bridgeLamps(on, now?)   the dead lamps on the Bridge of Names come back one by one
//   kit.setAnne('wreck' | 'lamp' | null, now?)   the Patient Anne, patched with doors, comes in out of the cloud (seven seconds) and lies there          kit.setPage(i, visible)   the three pieces of your page
//   kit.halos, kit.lamps, kit.flames, kit.smoke   lights and smoke for js/eye/effects.js, as in Tapersea          FINE (kit.js)   for the sieve
import { buildWreck } from './wreck.js';
import { buildHush } from './hush.js';
import { buildFleet } from './fleet.js';
import { buildStrikes } from './strikes.js';
import { buildPaperwood } from './paperwood.js';
import { buildBridge } from './bridge.js';
import { buildLamp } from './lamp.js';
export { createProps } from './props.js';
export { dress } from './dressing.js';

const PARTS = { wreck: buildWreck, hush: buildHush, fleet: buildFleet, strikes: buildStrikes, paperwood: buildPaperwood, bridge: buildBridge, lamp: buildLamp };
export function buildAll(kit, run = (name, f) => f()) { for (const [name, f] of Object.entries(PARTS)) run(name, () => f(kit)); }
