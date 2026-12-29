// Asking for help, in the Downwater. Four things you would like to say stand there; and then, letter by letter, every one of them turns into "No, no. I'm fine."
//   await G.ui.sayFine({ ask: 'She waits.', nearly: ['Could you help me?', ...], help: 2 }) -> the number of the row you chose, 0 to 3
//   ask: one line on top, or nothing; nearly: up to four lines of at most 26 characters; help: the row that turns into "Help." instead, once it can be said. Without it all four mean the same.
// Nothing can be chosen before it has turned; then the first row has the focus. Keys, stick, thumb, mouse, or 1 to 4.
import { h, clear, curl, every, calm } from './dom.js';

const NEARLY = ['Could you help me?', 'I can’t do this alone.', 'Would you mind?', 'Please.'], FINE = 'No, no. I’m fine.', HELP = 'Help.', WAIT = 1.1, LETTER = 0.028, NEXT = 0.22;
export function sayFine(kit, { ask = '', nearly = NEARLY, help = -1 } = {}) {
  const { root, nav } = kit, from = nearly.map(curl), into = from.map((_, i) => (i === help ? HELP : FINE));
  return new Promise((ok) => {
    const rows = from.map((t, i) => h('button.choice.cut', { disabled: true, 'aria-label': into[i], onclick: () => { stop(); kit.sfx('ui_ok'); shut(); el.remove(); ok(i); } }, h('span', { 'aria-hidden': true }, t)));
    const el = h('div.sayfine', { role: 'dialog', 'aria-label': ask || 'What do you say?' }, h('div.in.cut', ask && h('b', curl(ask)), h('div.rows', rows))); let t = 0, free = false, turned = 0;
    root.insertBefore(el, root.lastChild); const shut = nav.open({ el, first: () => rows[0], key: (e) => { const b = rows[+e.key - 1]; if (!b || !free) return false; b.click(); return true; } });
    const stop = every((dt, real) => {
      if (!el.isConnected) return false; t += real ?? dt; let done = 0;
      rows.forEach((b, i) => { const long = Math.max(from[i].length, into[i].length), k = calm() ? (t > WAIT ? long : 0) : Math.floor((t - WAIT - i * NEXT) / LETTER), s = k <= 0 ? from[i] : k >= long ? into[i] : into[i].slice(0, k) + from[i].slice(k); if (b.textContent !== s) clear(b.firstChild, s); if (k >= long) done++; });
      if (done > turned) { turned = done; kit.sfx('ui_tick', { pitch: 0.8, vol: 0.5 }); rows.forEach((b, i) => b.classList.toggle('fine', i !== help && b.textContent === FINE)); }
      if (done < rows.length) return true; free = true; rows.forEach((b, i) => { b.disabled = false; b.classList.toggle('help', i === help); }); nav.refocus(rows[0]); return false;
    });
  });
}
