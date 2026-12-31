// Saying yes, in the Mint.
//   await G.ui.sayYes({ who, name, text, rows, nearly }) -> the number of the row.     Somebody asks (who null: nobody in particular), and every answer is the same one. Each row begins as something else, for the length of a breath, and then it thinks better of it.
//   await G.ui.stepAside({ label, asks: [{ who, name, text }, ...], secs: 14, onAsk(i) }) -> true if it was pressed, false once nobody has pressed it for so long.
// The second is the button of `mno`. The question comes again and again, bigger, nearer and kinder; there is one answer, and nothing on the screen ever says more than that. Left alone it goes grey, letter by letter, and falls off.
// It is the same for a thumb, the mouse, keys and the pad: one press, held or hammered, is one press; what is left over from the last one is not another. Escape and B do nothing.
import { h, clear, curl, every, calm } from './dom.js';

const NEARLY = ['“N', '“I’d r', '“Per'], BREATH = 0.5, NEXT = 0.12;
export function sayYes(kit, { who = null, name = '', text = '', rows = [], nearly = NEARLY } = {}) {
  const said = kit.dialogue.say({ who, name, text, choices: rows }), el = kit.dialogue.el; let t = 0, over = false; said.then(() => { over = true; });
  if (!calm()) every((dt, real) => {
    if (over) return false; const all = [...el.querySelectorAll('.choice')]; if (!all.length) return true; t += real ?? dt;
    all.forEach((b, i) => { const s = t > BREATH + i * NEXT ? rows[i] : nearly[i % nearly.length]; b.style.animation = 'none'; b.setAttribute('aria-label', rows[i]); if (b.textContent !== s) b.textContent = s; }); return t < BREATH + all.length * NEXT;
  });
  return said;
}

const EVERY = 2.4, DEAF = 0.7, LETTER = 0.17, DROP = 0.9;
export function stepAside(kit, { label = '“Yes, of course.”', asks = [], secs = 14, onAsk } = {}) {
  const { root, nav, pics } = kit, letters = [...label].map((c) => h('i', c));
  return new Promise((ok) => {
    let t = 0, n = -1, grey = 0, done = false; const face = h('div.face'), name = h('b'), line = h('p'), end = (v) => { if (done) return; done = true; shut(); el.remove(); ok(v); };
    const yes = h('button.choice.cut', { 'aria-label': label, onclick: () => { if (t < DEAF || t >= secs) return; kit.sfx('mno_yes'); end(true); } }, h('span', { 'aria-hidden': 'true' }, letters));
    const el = h('div.aside', { role: 'dialog', 'aria-label': 'Somebody asks you something' }, h('div.in.cut', face, h('div.words', { 'aria-live': 'polite' }, name, line)), yes);
    root.insertBefore(el, root.lastChild); const shut = nav.open({ el, first: () => yes, confirm: () => yes.click(), key: (e) => { if (e.key !== '1') return e.code === 'Escape'; if (!e.repeat) yes.click(); return true; } });
    const ask = (i) => { const q = asks[i % asks.length] || {}, last = Math.max(1, Math.floor(secs / EVERY)); el.style.setProperty('--near', Math.min(1, i / last).toFixed(2)); clear(face, q.who && pics.person(q.who)); face.hidden = !q.who; clear(name, q.name || ''); name.hidden = !q.name; clear(line, curl(q.text || '')); el.classList.remove('come'); void el.offsetWidth; el.classList.add('come'); kit.sfx('mno_ask', { n: Math.min(5, i) }); onAsk?.(i); };
    every((dt, real) => {
      if (done || !el.isConnected) return false; t += real ?? dt;
      if (t < secs) { const i = Math.floor(t / EVERY); if (i !== n) ask(n = i); return true; }
      yes.disabled = true; const k = Math.min(letters.length, Math.floor((t - secs) / LETTER)); while (grey < k) { letters[grey].className = 'grey'; if (letters[grey].textContent.trim()) kit.sfx('mno_letter', { n: grey }); grey++; }
      if (k < letters.length) return true; yes.classList.add('fall'); el.classList.add('still'); if (t < secs + letters.length * LETTER + DROP) return true; end(false); return false;
    });
  });
}
