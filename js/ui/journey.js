// Carrying a journey to another device: a panel that shows its code, and one that takes a code in. The code itself is js/core/code.js.
import { h, clear, clock } from './dom.js';
import { view } from '../core/view.js';
import { fromCode } from '../core/code.js';
import { displayName } from '../data/omens.js';

const WHY = { none: 'There is no journey code in that. It starts with [OOS and ends with a square bracket.', cut: 'Part of that code is missing. Copy all of it, from the first bracket to the last, and try again.', old: 'This browser is too old to read the code. Try Chrome, or update this one.' };
const when = (t) => (t ? new Date(t).toLocaleString([], { weekday: 'long', day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit' }) : '');
/** One line about a journey: who, how long, and who walks in front. */
export const about = (s) => { const m = s.party?.[0]; return [s.name || 'Wren', s.playSecs ? `${clock(s.playSecs)} played` : '', m ? `${displayName(m)} at level ${m.level}` : ''].filter(Boolean).join(', '); };

/** The phone's keyboard and its Paste button only come the phone's own way up, so a game turned by hand stands up while one is needed. */
function stand() {
  if (!view.turned) return () => {}; const go = (on) => { view.hold = view.upright = on; dispatchEvent(new Event('resize')); }; go(true); return () => go(false);
}
function panel(kit, title, kids, layer, cls = '') {
  const { root, nav } = kit, from = document.activeElement, el = h('div.pickmon.asks.code' + cls, { role: 'dialog', 'aria-label': title }, h('div.in.cut.ruled', h('h2', title), kids)); root.insertBefore(el, root.lastChild);
  const shut = nav.open({ el, ...layer }); return () => { shut(); el.remove(); nav.refocus(from?.isConnected ? from : null); };
}

/** Show the code of the journey as it is now. */
export function showCode(kit, code) {
  return new Promise((ok) => {
    const end = () => { kit.sfx('ui_back'); shut(); ok(); }, box = h('textarea.codebox', { readonly: true, rows: 3, 'aria-label': 'Your journey code', spellcheck: 'false' }), say = h('p', { role: 'status' }, 'It holds the journey as it is now. After playing on, take a new one.'); box.value = code;
    const all = () => { box.focus({ preventScroll: true }); box.select(); box.setSelectionRange?.(0, code.length); }; box.addEventListener('focus', () => box.select());
    const done = () => { kit.sfx('ui_ok'); clear(copy, 'Copied'); clear(say, 'Copied. Now paste it into a message or a note to yourself.'); }, byHand = () => { all(); clear(say, 'This app would not copy it by itself. Press and hold the code, then choose Copy.'); };
    const old = () => { all(); let hit = false; try { hit = document.execCommand('copy'); } catch { /* by hand, then */ } if (hit) { box.blur(); done(); } else byHand(); };
    const copy = h('button.btn.cut.go', { onclick: () => { try { navigator.clipboard.writeText(code).then(done, old); } catch { old(); } } }, 'Copy the code'), shutter = h('button.btn.cut', { onclick: end }, 'Close');
    const shut = panel(kit, 'Your journey code', [h('p', 'Copy it and send it to yourself: a message, an email or a note all do. On the other device open the game, press “Journey code” and paste it in.'), box, say, h('div.acts', shutter, copy)], { back: end, first: () => copy });
  });
}
/** Take a code in. Resolves to a save, or null. `here`: the journey that would be replaced, if there is one. */
export function enterCode(kit, here) {
  return new Promise((ok) => {
    let busy = false; const lie = stand(), end = (s) => { shut(); lie(); ok(s || null); }, box = h('textarea.codebox', { rows: 3, id: 'oos-code', 'aria-label': 'Journey code', placeholder: 'Paste the code here', autocomplete: 'off', autocapitalize: 'off', autocorrect: 'off', spellcheck: 'false' }), say = h('p', { role: 'status' });
    const read = async () => {
      if (busy) return; if (!box.value.trim()) { kit.sfx('ui_back'); clear(say, 'Paste the code first: press and hold the white box, then choose Paste.'); return; }
      busy = true; const { save, why } = await fromCode(box.value); busy = false; if (!save) { kit.sfx('ui_back'); clear(say, WHY[why]); return; } box.blur(); const got = `${about(save)}${save.savedAt ? `, saved ${when(save.savedAt)}` : ''}`;
      if (here && !(await kit.ask('Bring this journey here?', `It is ${got}. It takes the place of the journey on this device (${about(here)}), and that one cannot be brought back unless you have its code.`, ['Keep mine', 'Bring it here']))) return;
      kit.sfx('save'); end(save);
    };
    const go = h('button.btn.cut.go', { onclick: read }, 'Bring it here'), back = h('button.btn.cut', { onclick: () => { kit.sfx('ui_back'); end(); } }, 'Cancel');
    const shut = panel(kit, 'Journey code', [h('p', 'Carry on a journey from another device. There, open Menu, Save, “Show my code”, and send the code to yourself. Paste it here.'), box, say, h('div.acts', back, go)], { back: () => end(), first: () => box }, '.top');
  });
}
