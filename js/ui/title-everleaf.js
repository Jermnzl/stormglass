// The picture behind the title for a journey that rests in the Everleaf: somebody and a small legend at the end of a rope bridge in Stay, the lanterns of Auntie Burr's below them, and over the roof, taller than anything has a right to be, the Eldest. It is evening, and everything is green, and has been for much too long.
// Once the first leaf has fallen (`ffall`) it is all gold, and it comes down past them, one leaf after another; and between the branches there is sky.
// Same people, same storm coat as the isle's (js/ui/title-scene.js); the trees, the lamps and the light are the land's own.
import { createScene } from './title-scene.js';
import { BRIDGES, ELDEST } from '../everleaf/layout.js';

/** The end of the rope bridge from the washing deck down to the guest house: it leads the eye there, and the Eldest stands right over the roof. */
const B = BRIDGES.find((q) => q.id === 'b3'), [x, y, z] = B.b, far = Math.hypot(ELDEST.x - x, ELDEST.z - z), ux = (ELDEST.x - x) / far, uz = (ELDEST.z - z) / far;
const set = (gold) => ({
  at: { x: x - ux * 0.8, z: z - uz * 0.8, ux, uz }, high: y + 1.6, room: 4.6, tower: [ELDEST.x, ELDEST.z], heart: y + far * 0.11, tip: y + far * 0.2, hour: gold ? 17.4 : 20.4, own: false, sea: false, bird: false, spray: gold ? 0xffc65c : 0xd9f2b8, mate: 'nibbet', lamp: () => null, calm: () => true, sound: () => (gold ? 'bells' : 'creak'),
  /** The bridge begins between two tall posts: nobody stands before one of them, and the Eldest is seen through the gate or beside it. */
  menu: (m) => (m.tower > m.x ? { ...m, x: 0.4, tower: 0.5, step: 0 } : { ...m, step: -0.3 }),
  dress(w) { w.setAutumn?.(+gold, true); w.setNever?.(gold ? 'gone' : 'coiled'); w.setBasket?.(1, true); }, undress(w) { w.setAutumn?.(0, true); w.setNever?.('coiled'); w.setBasket?.(0, true); },
});
const GREEN = set(false), GOLD = set(true);
export const createTitleScene = (G, tools) => createScene(G, tools, (f) => (f.ffall ? GOLD : GREEN));
