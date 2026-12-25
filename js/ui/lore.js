// The words of both chapters, side by side, for the pages that need them together: who everybody is, the story so far, what the words mean.
// js/story/script.js is chapter one, js/story/script2.js chapter two, with the same names in both.
import * as ONE from '../story/script.js';
import * as TWO from '../story/script2.js';

export const NAMES = { isle: 'Gannet’s Rest', vitrine: 'The Vitrine' };
/** Everybody in the whole story: script2.js adds its people to the same object. */
export const CAST = TWO.CAST;
/** The mark that stands for somebody where there is no room for a face. */
const STAMPS = { finch: 'spyglass', noor: 'ladle', tully: 'board', posy: 'note', rhona: 'lion', brack: 'oars', crispin: 'cart', biscuit: 'bone' };
export const stampOf = (who) => STAMPS[who] || CAST[who]?.stamp || 'drop';
/** Every chapter there is, oldest first: { id, title, where, STORY, PEOPLE, WORDS, HOW, STONES, ... } */
const book = [{ id: 'isle', title: 'Chapter one', where: NAMES.isle, ...ONE }, { id: 'vitrine', title: 'Chapter two', where: NAMES.vitrine, ...TWO }];
export const chapters = () => book;
