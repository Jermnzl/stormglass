// What the later chapters share and is not made of land: their people, their moves, their charts, the page on the boat, the telling of the tale. Somebody who has just washed up on Gannet's Rest does not need any of it,
// so it is not fetched with the rest. main.js calls yonder(chapter) as soon as a journey wants it: before that chapter's land is built, for a save that may sail there, and otherwise quietly, a little while after the game has begun.
//   await yonder(n)    fetches what chapters 2 to n share, once; if a file does not come it throws, and the next call tries again
//   beyond             what has arrived. Empty until then; ask it each time
//     chapter 2        chart, WINDOW, WINDOWLESS, createVoyage, movesC, Tale          and its people, through makeHuman
//     charts           { vitrine, tapersea, eye, rime, everleaf, downwater, mint, applause }: js/ui/chart-tapersea.js exports `tapersea`, js/ui/chart-eye.js `eye`, js/ui/chart-rime.js `rime`, as js/ui/chart-vitrine.js exports `vitrine`
//     moves            every move that is not in the first two chapters' files, by id: js/vfx/moves-c.js (movesC), moves-d.js (movesD, chapter three), moves-e.js (movesE, chapter four), moves-g.js (movesG, chapter five), moves-h.js (movesH, chapter six), moves-i.js (movesI, chapter seven), moves-j.js (movesJ, chapter eight), moves-l.js (movesL, chapter nine)
//     lands3   everything else js/vfx/tapersea.js exports (shadows running home, the Long Candle catching, ...)          four, five, six, seven, eight, nine   that chapter's things are here
import { HUMAN_IDS_2, HUMAN_IDS_3, HUMAN_IDS_4, HUMAN_IDS_5, HUMAN_IDS_6, HUMAN_IDS_7, HUMAN_IDS_8, HUMAN_IDS_9, loadHumans } from '../humans/index.js';
import { either } from '../region.js';
export const beyond = { charts: {}, moves: {} };
const none = () => ({}), coming = [], STEPS = [
  () => Promise.all([import('../ui/chart-vitrine.js'), import('../ui/chart-sands-ink.js'), import('../ui/voyage.js'), import('../vfx/moves-c.js'), import('../vfx/tale.js'), loadHumans([...HUMAN_IDS_2, 'biscuit'])])
    .then(([a, b, c, d, e]) => { Object.assign(beyond, { chart: a.vitrine, WINDOW: b.WINDOW, WINDOWLESS: b.WINDOWLESS, createVoyage: c.createVoyage, movesC: d.movesC, Tale: e.Tale }); beyond.charts.vitrine = a.vitrine; Object.assign(beyond.moves, d.movesC); }),
  () => Promise.all([import('../ui/chart-tapersea.js'), import('../vfx/moves-d.js'), import('../vfx/tapersea.js'), loadHumans(HUMAN_IDS_3)]).then(([a, b, c]) => { if (a.tapersea) beyond.charts.tapersea = a.tapersea; Object.assign(beyond.moves, b.movesD); beyond.lands3 = c; }),
  () => Promise.all([either(() => import('../ui/chart-eye.js'), none), either(() => import('../vfx/moves-e.js'), none), loadHumans(HUMAN_IDS_4)]).then(([a, b]) => { if (a.eye) beyond.charts.eye = a.eye; Object.assign(beyond.moves, b.movesE); beyond.four = true; }),
  () => Promise.all([import('../ui/chart-rime.js'), import('../vfx/moves-g.js'), loadHumans(HUMAN_IDS_5)]).then(([a, b]) => { if (a.rime) beyond.charts.rime = a.rime; Object.assign(beyond.moves, b.movesG); beyond.five = true; }),
  () => Promise.all([either(() => import('../ui/chart-everleaf.js'), none), either(() => import('../vfx/moves-h.js'), none), loadHumans(HUMAN_IDS_6)]).then(([a, b]) => { if (a.everleaf) beyond.charts.everleaf = a.everleaf; Object.assign(beyond.moves, b.movesH); beyond.six = true; }),
  () => Promise.all([import('../ui/chart-downwater.js'), import('../vfx/moves-i.js'), loadHumans(HUMAN_IDS_7)]).then(([a, b]) => { if (a.downwater) beyond.charts.downwater = a.downwater; Object.assign(beyond.moves, b.movesI); beyond.seven = true; }),
  () => Promise.all([import('../ui/chart-mint.js'), import('../vfx/moves-j.js'), loadHumans(HUMAN_IDS_8)]).then(([a, b]) => { beyond.charts.mint = a.mint; Object.assign(beyond.moves, b.movesJ); beyond.eight = true; }),
  () => Promise.all([import('../ui/chart-applause.js'), import('../vfx/moves-l.js'), loadHumans(HUMAN_IDS_9)]).then(([a, b]) => { beyond.charts.applause = a.applause; Object.assign(beyond.moves, b.movesL); beyond.nine = true; }),
];
/** upTo: the last chapter whose things are wanted. */
export const yonder = (upTo = 2) => Promise.all(STEPS.slice(0, upTo - 1).map((get, i) => (coming[i] ||= get().catch((e) => { coming[i] = null; throw e; }))));
/** The last chapter that is all here. */
export const fetchedTo = () => { let n = 1; if (beyond.chart) n = 2; if (n === 2 && beyond.lands3) n = 3; if (n === 3 && beyond.four) n = 4; if (n === 4 && beyond.five) n = 5; if (n === 5 && beyond.six) n = 6; if (n === 6 && beyond.seven) n = 7; if (n === 7 && beyond.eight) n = 8; if (n === 8 && beyond.nine) n = 9; return n; };
