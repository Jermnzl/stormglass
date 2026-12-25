// The page between two regions: where the boat is bound, and how far along the work is. The interface draws a finer one (G.ui.sail); this is the plain one, in the hand of the loading screen.
//   const page = sailPage(G, { from, to, title, sub });   page.progress(0..1, line?)   await page.done()
/** One page at a time, over everything but a notice. It stands on a black screen and leaves a black screen behind. */
export function sailPage(G, { from, to, title, sub }) {
  const own = G.ui?.sail?.({ from, to, title, sub }); if (own) return own;
  const el = document.createElement('div'), put = (tag, cls, text) => { const e = document.createElement(tag); e.className = cls; if (text) e.textContent = text; el.append(e); return e; }; el.className = 'sailing'; el.setAttribute('role', 'status');
  put('h2', 'where', title); put('p', 'by', sub); const waves = '<svg viewBox="0 0 510 62"><use href="#oos-count"/></svg>', count = put('div', 'count'); count.setAttribute('aria-hidden', 'true'); count.innerHTML = `${waves}<div>${waves}</div>`; const line = put('p', 'line', '\u00a0');
  (document.getElementById('stage') || document.body).append(el); let k = 0;
  return { el, progress(v, text) { k = Math.max(k, Math.min(1, v)); el.style.setProperty('--k', k.toFixed(3)); if (text) line.textContent = text; }, async done() { el.remove(); } };
}
