// Everything the builders of Tapersea make, in order. js/tapersea/index.js calls, once the plan is solid (js/tapersea/solids.js) and with kit from createKit (js/tapersea/kit.js):
//   kit.decks = solids.decks; buildAll(kit); ... points ...; props = createProps(kit, points); dress(kit); bake();
// After that the kit carries:
//   kit.gates     { officeDoor, skylight, drain, reedgate, causeway }  what you see of each: .set(open, now?) and .open. The solid half is solids.gates
//   kit.spots     { lamp (the flame on the Long Candle), register (in front of the big book in the Blank Room) }
//   kit.wires     layout.WIRES, each with bend(k, depth): the rope gives where somebody hangs. Drawn exactly as the engine reckons it; wires that need a flag appear with it
//   kit.wheels    [{ id, model, rim, turn(a) }], models already standing where they belong, wheel 2 riding on its raft
//   kit.hoops, kit.race   [{ x, y, z, ry, r, set(state) }]   Jory's five rings and Jory's run (from createProps)
//   kit.frames    [{ x, y, z, ry, w, h, id?, full? }]   the hundred frames in the Blank Room: the middle of each picture, the way it faces, its size. full: the one that is not empty
//   kit.setBeacon(on), kit.setLampColour(hex | null)   the great flame; kit.setAwake(false) after the telling: windows and lanterns go out one by one over nine seconds
//   kit.inHold(p)   'office' | 'drain' | null: a closed room. kit.outdoors holds everything of ours that stands in the open, and is put away by itself while you are in the Office
//   kit.placeBoats(t)   puts the boats where kit.decks says; it runs by itself every frame
import { buildCity } from './city.js';
import { buildRoofs } from './roofs.js';
import { buildInn } from './inn.js';
import { buildOffice } from './office.js';
import { buildDrain } from './drain.js';
import { buildCandle } from './candle.js';
import { buildChapel } from './chapel.js';
import { buildBoats } from './boats.js';
import { buildSigns } from './signs.js';
import { buildGates } from './gates.js';
export { createProps } from './props.js';
export { dress } from './dressing.js';

const PARTS = { city: buildCity, office: buildOffice, inn: buildInn, roofs: buildRoofs, drain: buildDrain, candle: buildCandle, chapel: buildChapel, boats: buildBoats, signs: buildSigns, gates: buildGates };
export function buildAll(kit, run = (name, f) => f()) { for (const [name, f] of Object.entries(PARTS)) run(name, () => f(kit)); }
