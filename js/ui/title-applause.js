// The picture behind the title for a journey that rests on Mount Applause: somebody and a small legend on the sand of the Bowl in the last of the evening, lanterns lit, flags out and every seat full, and at the other end, the three steps.
// Once the stories have gone home (`kend`) it is a clear morning. Nothing smokes up there, and nobody is clapping.
// Same people, same storm coat as the isle's (js/ui/title-scene.js); the mountain and the light are the land's own.
import { createScene } from './title-scene.js';
import { BOWL } from '../applause/layout.js';

const [x, z] = [-5, 23], T = [0, -17], far = Math.hypot(T[0] - x, T[1] - z), ux = (T[0] - x) / far, uz = (T[1] - z) / far;
const set = (done) => ({
  at: { x, z, ux, uz }, high: BOWL + 3, room: 6, tower: T, heart: BOWL + 5, tip: BOWL + 13, hour: done ? 8.6 : 19.7, own: false, sea: false, bird: false, spray: done ? 0xffffff : 0xffd0a0, mate: 'pumouse', lamp: () => null, calm: () => true, sound: () => 'bells',
  dress(w) { w.show?.('smoke', done ? 0 : 1); w.show?.('seats', done ? 0.2 : 1); w.show?.('crowd', 0); }, undress(w) { w.show?.('smoke', 1); w.show?.('seats', 0.4); },
});
const LOUD = set(false), QUIET = set(true);
export const createTitleScene = (G, tools) => createScene(G, tools, (f) => (f.kend ? QUIET : LOUD));
