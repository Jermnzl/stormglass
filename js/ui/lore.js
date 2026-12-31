// The words of every chapter, side by side, for the pages that need them together: who everybody is, the story so far, what the words mean, and how each part of the coast is spoken of.
// js/story/script.js is chapter one, js/story/script2.js chapter two, with the same names in both. A later chapter's file is fetched when the journey comes near it: learn(G), asked as often as you like.
import * as ONE from '../story/script.js';
import * as TWO from '../story/script2.js';
import { REGIONS, regionOf } from '../region.js';

/** Everybody in the whole story: each later script adds its people to the same object. */
export const CAST = TWO.CAST;
/** Each shore from the outside. in: "found so far ..."; to: "back to ...?"; chapter; words: where that is written, if it is fetched when it is needed. */
export const SHORES = {
  isle: { in: 'on Gannet’s Rest', to: 'Gannet’s Rest', chapter: 'Chapter one' },
  vitrine: { in: 'in the Vitrine', to: 'the Vitrine', chapter: 'Chapter two' },
  tapersea: { in: 'in Tapersea', to: 'Tapersea', chapter: 'Chapter three', words: () => import('../story/script3.js') },
  eye: { in: 'in the Eye', to: 'the Eye', chapter: 'Chapter four', words: () => import('../story/script4.js') },
  rime: { in: 'in the Rime', to: 'the Rime', chapter: 'Chapter five', words: () => import('../story/script5.js') },
  everleaf: { in: 'in the Everleaf', to: 'the Everleaf', chapter: 'Chapter six', words: () => import('../story/script6.js') },
  downwater: { in: 'in the Downwater', to: 'the Downwater', chapter: 'Chapter seven', words: () => import('../story/script7.js') },
  mint: { in: 'in the Mint', to: 'the Mint', chapter: 'Chapter eight', words: () => import('../story/script8.js') },
  applause: { in: 'on Mount Applause', to: 'Mount Applause', chapter: 'Chapter nine', words: () => import('../story/script9.js') },
};
/** Its name as a place on the chart: 'The Vitrine'. */
export const NAMES = new Proxy({}, { get: (_, id) => REGIONS[id]?.name || SHORES[id]?.to || '' });
/** The mark that stands for somebody where there is no room for a face. */
const STAMPS = { finch: 'spyglass', noor: 'ladle', tully: 'board', posy: 'note', rhona: 'lion', brack: 'oars', crispin: 'cart', biscuit: 'bone', ottoline: 'taper', registrar: 'threewicks', hollis: 'snuffer', dorrit: 'kettle', jory: 'wirehook', blott: 'rubberstamp', marnie: 'handnet', silas: 'punt', clerk: 'rubberstamp', finn: 'window', oldfinn: 'window', nan: 'knot', peggy: 'curl', isk: 'kite', edric: 'chisel', tam: 'boat', tansy: 'spoon', odd: 'icepole', tunn: 'crown', sunniva: 'skate', thorold: 'doorman', clemency: 'penny', orrin: 'spyglass', buyer: 'penny', rimer: 'mitten', ivo: 'hammer', bram: 'pencil', burr: 'honeycake', wilda: 'vinehook', mosswell: 'mossyhat', nettie: 'nest', farthing: 'hanky', mab: 'spareglasses', stayer: 'suitcase', underer: 'lamp', plimsoll: 'strongtea', pip: 'notebook', haddow: 'chain', crabb: 'clam', ballast: 'pedals', florin: 'unusedwhistle', fathom: 'divehelm', wyn: 'lobsterpot', plumber: 'divebell', coster: 'ticket', topping: 'hats', nay: 'noplate', sterling: 'pearls', tuppence: 'liftcap', oyler: 'oilcan', overy: 'pianokeys', inspector: 'ticketpunch', bertie: 'crown', certain: 'pearls', changer: 'magnetsole', laurel: 'winlaurel', sam: 'medal', ladle: 'ladle', bridle: 'mount', ribby: 'rosette', prize: 'wincup', raffle: 'hats', burin: 'wincup', gilt: 'cart', flash: 'wincup', besom: 'wincup', tick: 'wincup', tock: 'wincup', starter9: 'wincup', keeper9: 'wincup', tepid: 'medal', lantern: 'lamp', oarboy: 'oars', granlast: 'knot', champyre: 'wincup' };
export const stampOf = (who) => STAMPS[who] || CAST[who]?.stamp || 'drop';
/** Every chapter whose words are here, oldest first: { id, title, where, STORY, PEOPLE, WORDS, HOW, STONES, ... } */
const book = [], put = (id, words) => { if (!book.some((c) => c.id === id)) { book.push({ id, title: SHORES[id].chapter, get where() { return NAMES[id]; }, ...words }); const order = Object.keys(SHORES); book.sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id)); } };
put('isle', ONE); put('vitrine', TWO);
export const chapters = () => book;
export const chapterOf = (id) => book.find((c) => c.id === id) || null;
/** Fetch the words of every later chapter this journey has come near. Resolves to true if there are new ones since you last asked; what does not come this time is asked for again the next. */
const coming = {};
export async function learn(G) {
  const f = G.state?.flags || {}, at = regionOf(G.state), want = Object.keys(SHORES).filter((id) => SHORES[id].words && !chapterOf(id) && (id === at || f[REGIONS[id].sailed])); if (!want.length) return false;
  const got = await Promise.all(want.map((id) => (coming[id] ||= SHORES[id].words().then((m) => { put(id, m); return true; }).catch((e) => { delete coming[id]; console.warn('the words of ' + id, e.message); return false; })))); return got.includes(true);
}
/** Which land stands: the land says so itself, and one that does not is known by what only it has. It is built before the save has been read, and it is still there for a moment after the boat has left. */
export const landOf = (G) => { const L = G.world?.layout; return G.world?.region || (L?.KILN ? 'vitrine' : L?.EXCHANGE ? 'tapersea' : L?.ISLANDS ? 'eye' : L?.RINK ? 'rime' : L?.STAY ? 'everleaf' : L?.PLUMB ? 'downwater' : L?.CATPATH ? 'mint' : L?.LAP ? 'applause' : 'isle'); };
