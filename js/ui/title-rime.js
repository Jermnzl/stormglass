// The picture behind the title for a journey that rests in the Rime: somebody and a small legend on the snow over Muffle, up between the chimneys, with the smoke going straight up and the moon coming out of the frozen sea. Somebody ought to wash it. Every shutter is shut, and now and then something knocks.
// Once the windows have been opened (`rend`) those two are down by the great stove, and every window round the square stands open a hand's breadth; and more of the moon is gone.
// Same people, same storm coat as the isle's (js/ui/title-scene.js); the roofs, the moon and the light are the land's own.
import { createScene } from './title-scene.js';
import { DOWN, PLATEAU } from '../rime/layout.js';

/** Where the moon stands at this hour, as js/rime/sky.js has it: the way there, and how steep. */
const HOUR = 19.3, m = ((HOUR - 17.4) / 12.6) * Math.PI, X = Math.cos(m) * 0.86, Y = Math.sin(m) * 0.62 + 0.05, Z = 0.52, flat = Math.hypot(X, Z), ux = X / flat, uz = Z / flat, FAR = 150, UP = (Y / flat) * FAR;
const from = (x, z, floor, room, moon, windows, sound) => ({
  at: { x, z, ux, uz }, high: floor + 2.2, room, tower: [x + ux * FAR, z + uz * FAR], heart: floor + 1.6 + UP, tip: floor + 1.6 + UP + FAR * 0.095, hour: HOUR, own: false, sea: false, bird: false, spray: 0xf4f9ff, mate: 'mufflin', lamp: () => null, calm: () => true, sound: () => sound,
  dress(w) { w.setMoon?.(moon, true); w.setWindows?.(windows, true); }, undress(w) { w.setMoon?.(0.12, true); w.setWindows?.(0, true); },
});
const ROOFS = from(-87.4, 43.6, PLATEAU, 4, 0.16, 0, 'knock'), SQUARE = from(-67.8, 49.6, DOWN, 4.4, 0.34, 1, 'bells');
export const createTitleScene = (G, tools) => createScene(G, tools, (f) => (f.rend ? SQUARE : ROOFS));
