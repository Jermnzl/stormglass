// The picture behind the title for a journey that rests in Tapersea: somebody and a small legend up in a crow's nest over Candle Square, where one of the wires begins, in the rain. A hundred lit windows round them, and far behind the wet roofs the Long Candle.
// Once the Candle has been told its story the rain has stopped and every lamp is out: stars, one flame, and everybody asleep, those two as well.
// Same people, same storm coat as the isle's (js/ui/title-scene.js); the roofs, the lamps and the light are the city's own.
import { createScene } from './title-scene.js';
import { CANDLE, PERCHES } from '../tapersea/layout.js';

const NEST = PERCHES[0], GOLD = 0xffc86a, VIOLET = 0xc9a2ff, F = CANDLE.flame, at = { x: NEST.x - 0.1, z: NEST.z + 0.1 }, far = Math.hypot(F.x - at.x, F.z - at.z);
const told = (f) => !!f.wtell, out = (f) => !!f.wboss && !f.wtell;                     // between the fight and the telling the great flame has guttered
const ROOFS = {
  at: { ...at, ux: (F.x - at.x) / far, uz: (F.z - at.z) / far }, high: NEST.y + 0.6, room: 10.4, tower: [F.x, F.z], tip: F.y + 10, heart: F.y, hour: 20.6, own: false, sea: false, bird: false, spray: 0xd6e4ff, mate: 'gaslynx',
  lamp: (f) => (out(f) ? null : { y: F.y, colour: told(f) ? VIOLET : GOLD }), calm: told, rain: (f) => !told(f), asleep: told,
  /** On an upright page the arm of the mast hangs over the companion. The flame stands clear of it, between the arm and whoever is looking up. */
  menu: (m) => (m.tower > m.x ? { ...m, x: 0.3, tower: 0.395 } : m),
  dress(w, f) { if (told(f)) { w.setTime(23.2); w.setShadows?.(true, true); w.setLampColour?.(0xb79bf0); } else w.setWeather('squall', true); },
  undress(w) { w.setShadows?.(false, true); w.setLampColour?.(null); },
};
export const createTitleScene = (G, tools) => createScene(G, tools, ROOFS);
