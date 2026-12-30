// What you say to her on the twig: the five pressed leaves lie along the foot of the picture, and you hold one up at a time. She, and everybody behind you, stay in sight over them.
//   await G.ui.sayLeaf({ ask: 'What do you tell her?', spent: [2], leaves: [0, 1, 2, 3, 4], texts: [...] }) -> the number of the leaf you chose, 0 to 4
//   leaves: which lie there, all five if nothing is said; spent: already said, and only there to be seen; texts: the words on each, by number: those of STONES in js/story/script6.js if nothing is said; pics: 'mittens' shows the five mittens of the Downwater instead, with the STONES of script7.js, 'collars' the five collars of the Mint
// A tap, or moving on to one with the keys or the stick, reads it out; a tap on the one that is up, the button, Enter or A says it.
import { h, clear } from './dom.js';
import { chapterOf, learn } from './lore.js';
import { LEAVES } from './pressed.js';
import { MITTENS } from './mittens.js';
import { COLLARS } from './collars.js';
const OTHERS = { mittens: ['downwater', MITTENS, 'A mitten'], collars: ['mint', COLLARS, 'A collar'] };

export async function sayLeaf(kit, { ask = 'What do you tell her?', spent = [], leaves = [0, 1, 2, 3, 4], texts, pics } = {}) {
  const { G, root, nav } = kit, [from, PICS, thing] = OTHERS[pics] || ['everleaf', LEAVES, 'A leaf']; if (!texts && !chapterOf(from)) await learn(G); texts ||= (chapterOf(from)?.STONES || []).map((s) => (s.text || []).join(' '));
  return new Promise((ok) => {
    let up = -1; const free = leaves.filter((i) => !spent.includes(i)), say = h('p', { 'aria-live': 'polite' }, ask), go = h('button.btn.cut.go', { disabled: true, onclick: () => end(up) }, 'Say it');
    const end = (i) => { if (i < 0) return; kit.sfx('ui_ok'); shut(); el.remove(); ok(i); };
    const bare = (t) => (t || '...').replace(/^“|”$/g, ''), hold = (i) => { if (up === i) return; up = i; for (const b of row.children) b.setAttribute('aria-checked', String(+b.dataset.i === i)); clear(say, `“${bare(texts[i])}”`); say.classList.add('read'); go.disabled = false; };
    const row = h('div.leaves', { role: 'radiogroup', 'aria-label': ask }, leaves.map((i) => { const gone = spent.includes(i); let was = -1; return h('button.sprig' + (gone ? '.spent' : ''), { role: 'radio', 'aria-checked': 'false', 'data-i': i, disabled: gone, 'aria-label': `${gone ? 'Said already: ' : ''}${texts[i] || thing}`, svg: PICS[i](true), onpointerdown: () => { was = up; }, onfocus: () => { if (nav.device !== 'touch') hold(i); }, onclick: (e) => { if (e.detail ? was === i : up === i) return end(i); kit.sfx('ui_move'); hold(i); was = up; } }); }));
    const el = h('div.sayleaf', { role: 'dialog', 'aria-label': ask }, row, h('div.in.cut', h('div.t', h('b', ask), say), go)); say.textContent = '\u00a0';
    root.insertBefore(el, root.lastChild); const shut = nav.open({ el, first: () => row.querySelector('.sprig:not([disabled])'), key: (e) => { const n = free.find((i) => leaves.indexOf(i) === +e.key - 1); if (n == null) return false; hold(n); nav.refocus(row.children[leaves.indexOf(n)]); return true; } });
  });
}
