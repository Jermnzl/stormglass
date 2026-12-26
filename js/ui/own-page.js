// Your own page of the Ledger. It is torn out from hsail to hname; what is left is a stub in the binding, and the pieces the wind has given back. Then it is there again, and every line of it is written by somebody else.
//   tornPage(name, pieces)     stub, pieces: [{ got, who, text }]          ownPage(P, name)   P: PAGE_BACK of js/story/script4.js, lines: [{ who, text }]
//   ragged(k)                  the torn edge as a clip-path, k of the way across the leaf          tornName()   the place where the owner's name was
import { h } from './dom.js';
import { CAST } from './lore.js';

/** Everybody's hand: what they write with, and how it falls on the page. Anybody else writes plainly. */
const HANDS = { posy: 'caps', rhona: 'broad', maro: 'shaky', oda: 'round', ottoline: 'blind', hollis: 'sleepy', tully: 'quick', blott: 'typed', caldis: 'narrow', juno: 'sure', registrar: 'neat', peggy: 'neat', finch: 'broad', nan: 'round', edric: 'narrow', isk: 'quick', sable: 'quick', jory: 'quick', dorrit: 'round', silas: 'shaky' };
/** What everybody calls them. */
export const first = (who) => who === 'blott' ? 'Blott' : (CAST[who]?.name || '').replace(/^(?!Gran |Old |Captain |The )(\S+) .*/, '$1');
const put = (t, name) => String(t).replaceAll('{name}', name);

// where the paper gave way: the same tear every time, a tooth every few parts of its height
const TEETH = [0, 5, -2, 7, 3, -4, 2, 8, 1, -3, 6, 0, 4, -5, 3, 7, -1, 5, 0, -4, 6, 2];
export const ragged = (k, wide = 12) => k >= 1 ? 'none' : `polygon(0 0,${TEETH.map((t, i) => `calc(${(k * 100).toFixed(2)}% + ${((t * wide) / 8).toFixed(1)}px) ${((i / (TEETH.length - 1)) * 100).toFixed(1)}%`).join(',')},0 100%)`;
/** The first letters of lines nobody can finish, in the binding. */
const STUB = `<svg viewBox="0 0 46 300" preserveAspectRatio="xMinYMin meet" aria-hidden="true"><path d="M0 0H34L41 12 32 25 44 38 37 52 29 66 38 81 45 95 35 110 30 124 43 139 36 152 40 168 28 181 38 196 44 210 33 224 40 238 35 253 28 268 41 283 36 300H0Z" fill="#f4fbf8"/><path d="M34 0 41 12 32 25 44 38 37 52 29 66 38 81 45 95 35 110 30 124 43 139 36 152 40 168 28 181 38 196 44 210 33 224 40 238 35 253 28 268 41 283 36 300" fill="none" stroke="#24384a" stroke-width="1.600" stroke-linejoin="round"/><g fill="none" stroke="#16202b" stroke-linecap="round"><path d="M8 20C10 12 13 14 12 24L18 14C20 13 20 20 19 26M25 16 27 26" stroke-width="3.400"/><path d="M9 62h14M9 78h11M9 103h20M9 119h9M9 145h16M9 161h22M9 189h12M9 205h19M9 231h12M9 247h17M9 275h9" stroke-width="2.200" stroke-dasharray="4 2 7 2.500 3 2"/></g></svg>`;
const SCRAPS = ['polygon(2% 9%,21% 0,47% 6%,76% 1%,98% 7%,95% 38%,100% 71%,93% 97%,64% 91%,33% 100%,5% 93%,0 58%)', 'polygon(0 4%,34% 8%,62% 0,97% 5%,100% 44%,96% 92%,71% 100%,40% 94%,8% 98%,3% 66%)', 'polygon(4% 0,38% 5%,69% 1%,100% 9%,97% 55%,99% 94%,58% 98%,27% 92%,0 100%,2% 47%)'];

export const tornName = () => h('span.gap', h('span.sr', 'The name has been torn out.'));
export function tornPage(name, pieces) {
  return h('div.leaf.own.gone', h('div.stub', { svg: STUB }), h('div.rest', h('h3', h('span.sr', 'A page torn out')), h('p.entry', pieces.some((p) => p.got) ? 'The wind is giving it back, a piece at a time.' : 'Somebody has torn this page out. You can see where your name was.'),
    pieces.map((p, i) => h('div.scrap' + (p.got ? '' : '.not'), { style: { '--tear': SCRAPS[i % 3] } }, p.got ? h('p.by-' + (HANDS[p.who] || 'neat'), put(p.text, name), h('small', first(p.who))) : h('p', 'The wind still has this piece.')))));
}
/** mine() wraps what a pen can write in, a line at a time. */
export function ownPage(P, name) {
  const pen = (t) => h('span.mine', h('span', put(t, name)));
  return h('div.leaf.lull.told.own', h('h3', pen(P.title || '{name}')), h('p.entry', pen(P.entry)), h('ol', P.lines.map((l) => { const { who, text } = typeof l === 'string' ? { text: l } : l; return h('li.by-' + (HANDS[who] || 'neat'), pen(text), who ? h('small', first(who)) : null); })));
}
