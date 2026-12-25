// What belongs to chapter two and is not made of land: its people, its moves, its chart, the page on the boat, the telling of the tale. Somebody who has just washed up on Gannet's Rest does not need any of it,
// so it is not fetched with the rest. main.js calls yonder() as soon as a journey wants it: before the Vitrine is built, for a save from after chapter one, and otherwise quietly, a little while after the game has begun.
//   await yonder()     fetches it, once; if a file does not come it throws, and the next call tries again
//   beyond             what has arrived: { chart, WINDOW, WINDOWLESS, createVoyage, movesC, Tale }, and chapter two's people through makeHuman. Empty until then; ask it each time
import { HUMAN_IDS_2, loadHumans } from '../humans/index.js';
export const beyond = {};
let coming = null;
export const yonder = () => (coming ||= Promise.all([import('../ui/chart-vitrine.js'), import('../ui/chart-sands-ink.js'), import('../ui/voyage.js'), import('../vfx/moves-c.js'), import('../vfx/tale.js'), loadHumans([...HUMAN_IDS_2, 'biscuit'])])
  .then(([a, b, c, d, e]) => Object.assign(beyond, { chart: a.vitrine, WINDOW: b.WINDOW, WINDOWLESS: b.WINDOWLESS, createVoyage: c.createVoyage, movesC: d.movesC, Tale: e.Tale })).catch((e) => { coming = null; throw e; }));
