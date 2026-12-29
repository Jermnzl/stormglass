// The names at the end, over whatever the camera is flying past, and then the Ledger lying open with the pages that are still empty.
//   await credits(kit, lines, off)   lines: [{ title, names: ['..'] } | 'a line by itself']; {name} is the player. off(): the screen is black, take it from there
// A press turns to the next page. Skip, Escape or B goes straight to the Ledger, and from there one press ends it.
import { h, clear, calm, every, tween } from './dom.js';
import { OMEN_ORDER } from '../data/omens.js';
import { chapterOf, learn, CAST } from './lore.js';
import { first } from './own-page.js';

const ONES = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'], TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
const words = (n) => (n < 20 ? ONES[n] : n < 100 ? TENS[Math.floor(n / 10)] + (n % 10 ? '-' + ONES[n % 10] : '') : String(n)), PAGES = 151;

export async function credits(kit, lines = [], off) {
  const { G, root, nav } = kit, name = G.state?.name || 'Wren', put = (t) => String(t).replaceAll('{name}', name); let press = false, skip = false, going = true;
  const page = h('div.roll'), jump = h('button.btn.cut.dark.skip', { onclick: (e) => { e.stopPropagation(); skip = press = true; } }, 'Skip'), el = h('div.credits', { role: 'dialog', 'aria-label': 'Credits', onclick: () => { press = true; } }, page, jump);
  root.insertBefore(el, root.lastChild); const shut = nav.open({ el, confirm: () => { press = true; }, back: () => { skip = press = true; }, first: () => null }, false); G.audio?.music?.({ everleaf: 'fend', downwater: 'dend' }[G.world?.region] || 'hend'); if (kit.dark()) G.ui.fade(0, 1.4);
  /** Hold still for so long, or until somebody presses. */
  const hold = (secs) => new Promise((ok) => { let t = 0; press = skip; every((dt) => { t += dt; if (t > secs || (press && t > 0.25)) { ok(); return false; } return true; }); });
  await hold(1.2); await learn(G);
  for (const l of lines) {
    if (skip) break; const { title, names = [] } = typeof l === 'string' ? { names: [l], alone: true } : l, all = names.map(put); clear(page, title ? h('h2', put(title)) : null, all.map((t) => h(title ? 'p' : 'p.alone', t))); page.classList.toggle('many', all.length > 6);
    await tween(0.7, (k) => { page.style.opacity = k; }); await hold(2 + (all.join(' ').length + (title || '').length) * 0.035); await tween(skip ? 0.2 : 0.5, (k) => { page.style.opacity = 1 - k; });
  }

  /* ---- the last picture: the book on a table by the window, your page on the left, and the wind looking for the end of it on the right ---- */
  const empty = PAGES - OMEN_ORDER.length, mine = chapterOf('eye')?.PAGE_BACK, signed = (mine?.lines || []).map((q) => q.who).filter(Boolean), leafs = [0, 1, 2].map((i) => h('div.turn', { style: { '--i': i } }, h('div.side.a'), h('div.side.b')));
  const count = h('b'), book = h('div.openbook', { 'aria-hidden': true }, h('div.board'), h('div.sheet2.l', h('h3', name), h('div.signed', (signed.length ? signed : Object.keys(CAST).slice(1, 11)).map((id, i) => h('span', { style: { '--r': `${((i * 7) % 5) - 2}deg` } }, first(id))))), h('div.sheet2.r', count), leafs);
  const last = h('div.lastpage', book, h('p', { role: 'status' }, `${words(empty)[0].toUpperCase()}${words(empty).slice(1)} pages are still empty.`)); last.style.opacity = 0; page.remove(); jump.remove(); el.append(last); let n = OMEN_ORDER.length + 1; const number = () => { count.textContent = `No. ${n}`; }; number();
  await tween(1.2, (k) => { last.style.opacity = k; });
  if (!calm()) { let t = 0, was = -1; every((dt) => { if (!going) return false; t += dt; leafs.forEach((q, i) => { const u = Math.min(1, Math.max(0, (t - 0.8 - i * 1.15) / 1.5)) % 1, e = u * u * (3 - 2 * u); q.style.visibility = u > 0 ? 'visible' : 'hidden'; q.style.transform = `rotateY(${(-178 * e).toFixed(1)}deg) skewY(${(Math.sin(u * Math.PI) * -3).toFixed(1)}deg)`; }); const c = Math.min(3, Math.floor((t - 0.2) / 1.15)); if (c !== was) { was = c; if (c > 0) { n += [9, 23, 31][c - 1]; number(); kit.sfx('pages', { vol: 0.35 }); } } return true; }); }
  skip = press = false; await hold(11); going = false; await tween(1.4, (k) => { el.style.filter = `brightness(${1 - k})`; }); off(); el.remove(); shut();
}
