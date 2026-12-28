// Two small pages of Honest Penny & Co.: the one on which you sell what you had for breakfast on the day all this began, and the one on which you get it back.
//   await breakfast(kit, 'sell')   -> true if you signed. The word goes from the page while you look at it, and nobody can tell you afterwards what it said. The story pays (SOLD_BREAKFAST in js/data/items.js) and remembers that you do not
//   await breakfast(kit, 'back')   -> true: she kept the paper as well. The word comes back to it, and you tear it up. For after the jar has been listened to
import { h, calm, clear, tween, wait } from './dom.js';
import { icon } from './icons.js';
import { SOLD_BREAKFAST } from '../data/items.js';

export async function breakfast(kit, way = 'sell') {
  const { G, root, nav } = kit, name = G.state?.name || 'Wren', back = way === 'back', row = (a, ...b) => h('div', h('dt', a), h('dd', b)), what = h('span.what', back ? '' : 'one breakfast'), sign = h('span.sig', h('span.mine', h('span', name))), pen = sign.firstChild, seal = h('div.seal', { 'aria-hidden': true, svg: icon('penny') }), says = h('div.after', { role: 'status' });
  const go = h('button.btn.cut.go'), no = h('button.btn.cut', 'Keep it'), acts = h('div.acts', no, go), form = h('dl.form', row('Bought of', name), row('Goods', what), row('Eaten on', 'the day all this began'), row('Paid', `${SOLD_BREAKFAST} salt`), row('Signed', sign), seal);
  const el = h('div.pickmon.receipt' + (back ? '.back' : ''), { role: 'dialog', 'aria-label': 'Honest Penny & Co.' }, h('div.in.cut.ruled', h('header', h('span.mark', { svg: icon('penny') }), h('div', h('h2', 'Honest Penny &\u00a0Co.'), h('p', 'Buyers of Old Stories'))), form, says, acts));
  root.insertBefore(el, root.lastChild); let answer = null; const press = new Promise((ok) => { answer = ok; }), shut = nav.open({ el, back: () => { if (!back) answer(false); }, first: () => (back ? go : no) }), end = (v) => { shut(); el.remove(); return v; };
  if (!back) {
    pen.style.setProperty('--w', 0); clear(says, h('p', 'You will get your salt at once. You will not miss it, because you will not know.')); clear(go, 'Sign'); go.onclick = () => answer(true); no.onclick = () => answer(false);
    if (!(await press)) { kit.sfx('ui_back'); return end(false); } acts.hidden = true; clear(says); kit.sfx('ui_ok'); await tween(calm() ? 0.01 : 0.9, (k) => pen.style.setProperty('--w', k), (k) => k); await wait(0.25); seal.classList.add('down'); kit.sfx('stamp', { vol: 0.8 }); await wait(0.7);
    kit.sfx('erase', { vol: 0.7 }); await tween(calm() ? 0.01 : 1.800, (k) => what.style.setProperty('--gone', k), (k) => k * k * (3 - 2 * k)); clear(what); what.classList.add('empty'); await wait(0.5); clear(says, h('p', 'You try to think what it was. There is a spoon. There is nothing in the spoon.')); clear(go, 'How odd'); clear(acts, go); acts.hidden = false; go.focus?.(); kit.sfx('ui_tick');
    await new Promise((ok) => { go.onclick = ok; answer = ok; }); kit.sfx('ui_ok'); return end(true);
  }
  what.classList.add('empty'); seal.classList.add('down'); clear(go, 'Tear it up'); clear(acts, go); clear(says, h('p', 'She kept the paper as well. That’s yours, too.')); await new Promise((ok) => { go.onclick = ok; answer = ok; }); acts.hidden = true; seal.classList.add('off'); kit.sfx('remember', { n: 1, vol: 0.5 });
  clear(what, 'porridge, a bit burnt'); what.classList.remove('empty'); await tween(calm() ? 0.01 : 1.100, (k) => what.style.setProperty('--gone', 1 - k), (k) => k); clear(says, h('p', 'Goods returned.')); await wait(1.500);
  const page = el.firstChild, halves = ['l', 'r'].map((s) => { const q = page.cloneNode(true); q.classList.add('half', s); return q; }); page.replaceWith(...halves); kit.sfx('pages', { vol: 0.7 }); await wait(0.05); el.classList.add('torn'); await wait(calm() ? 0.2 : 0.8); return end(true);
}
