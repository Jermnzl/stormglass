// Speech on torn sailcloth. The words type themselves out; press to finish the line, press again for the next.
import { h, clear, curl, every, clamp } from './dom.js';
import { icon } from './icons.js';
import { CAST } from './lore.js';

export function createDialogue(kit) {
  const { nav, pics, root } = kit;
  const face = h('div.face'), who = h('div.who.cut'), text = h('p.text', { 'aria-hidden': 'true' }), aloud = h('p.sr', { 'aria-live': 'polite' }), more = h('span.more', { svg: icon('bell') }), choices = h('div.choices');
  const cloth = h('div.cloth', face, h('div.words', who, text, choices), more), el = h('div.talk', { hidden: true }, cloth, aloud);
  cloth.style.setProperty('--tear', "polygon(0 7px,4% 2px,9% 9px,15% 4px,21% 8px,28% 1px,36% 6px,43% 3px,51% 9px,58% 2px,66% 7px,74% 3px,81% 8px,88% 1px,95% 6px,100% 2px,calc(100% - 4px) 34%,100% 66%,calc(100% - 7px) 100%,72% calc(100% - 4px),44% 100%,21% calc(100% - 5px),5px 100%,0 60%,5px 30%)");
  let shut = null, press = null, speaking = null, idle = null;

  el.addEventListener('click', (e) => { if (!e.target.closest('.choice')) press?.(); });
  function openPanel() {
    idle?.(); idle = null; el.hidden = false;
    shut ||= nav.open({ el, confirm: () => press?.(), first: () => choices.firstChild, key: (e) => {
      if (!choices.childElementCount && ['Space', 'Enter', 'KeyE', 'KeyF', 'Escape'].includes(e.code)) { if (!e.repeat) press?.(); return true; }
      const n = +e.key; if (n && choices.children[n - 1]) { choices.children[n - 1].click(); return true; }
      return e.code === 'Escape';
    }, pad: (n) => { if (n === 'a' && !choices.childElementCount) { press?.(); return true; } return false; } }, false);
  }
  function close() { idle?.(); idle = null; if (el.hidden) return; el.hidden = true; speaking = null; shut?.(); shut = null; }

  function say(line) {
    openPanel();
    const c = CAST[line.who], full = curl(line.text), talk = !!line.who;
    el.classList.toggle('narr', !talk); el.classList.toggle('black', !talk && kit.dark?.() > 0.97); el.classList.remove('asking', 'said'); aloud.textContent = (talk ? `${line.name || c?.name || ''}: ` : '') + full; who.hidden = face.hidden = !talk; clear(choices); more.hidden = true;
    if (talk) { clear(who, line.name || c?.name || ''); if (speaking !== line.who) clear(face, pics.person(line.who)); } speaking = line.who || null;
    const rate = { 1: 26, 2: 46, 3: 120 }[kit.setting('textSpeed', 2)];
    return new Promise((ok) => {
      let n = 0, beep = 0, stop;
      const seen = document.createTextNode(''), rest = h('i', full); clear(text, seen, rest);
      const finish = (v) => { stop?.(); press = null; kit.sfx('ui_tick', { vol: 0.4 }); el.classList.add('said'); ok(v); hush(); };      // said: read and done with. The words go now, not when the scene is ready for the next ones
      const done = () => {
        n = full.length; seen.data = full; rest.remove(); stop?.();
        if (!line.choices?.length) { more.hidden = false; press = () => finish(null); return; }
        el.classList.add('asking'); press = null;
        clear(choices, line.choices.map((t, i) => h('button.choice.cut', { onclick: () => finish(i), style: { 'animation-delay': i * 45 + 'ms' } }, t)));
        if (nav.device !== 'touch') nav.refocus(choices.firstChild);
      };
      press = done; if (kit.G.making) return done();      // the next land is being made meanwhile, and nothing moves for a moment at a time: say it all at once
      stop = every((dt, real) => {
        const at = full[Math.floor(n) - 1]; n += real * rate * (at === '…' || at === '.' || at === '?' ? 0.16 : at === ',' ? 0.35 : 1);
        const k = clamp(Math.floor(n), 0, full.length); if (seen.data.length !== k) { seen.data = full.slice(0, k); rest.textContent = full.slice(k); }
        beep -= dt; if (talk && beep <= 0 && /\w/.test(full[k - 1] || '')) { beep = 0.075; kit.sfx('voice', { pitch: c?.voice || 1, vol: 0.35 }); }
        if (k >= full.length) { done(); return false; } return true;
      });
    });
  }
  // stay up between lines; fold away if nobody speaks again within a moment
  function hush() { let t = 0; idle?.(); idle = every((dt) => ((t += dt) > 0.3 ? (close(), false) : true)); }
  /** Plain list of lines: [{who,name,text,choices?,then?:[[lines],...]}]. Resolves with the last choice made. */
  async function run(lines) { let last = null; for (const l of lines) { const i = await say(l); if (i != null) { last = i; if (l.then?.[i]) await run(l.then[i]); } } close(); return last; }
  return { el, say, run, close, get open() { return !el.hidden; } };
}
