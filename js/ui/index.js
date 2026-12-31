// createUI(G): the whole interface as plain DOM over the canvas. Reads G.state, G.input, G.audio, G.world and G.camera when they exist.
//
//   hud.setObjective(text|{text}) setZone(name) prompt(text|null) minimap(pos, heading, markers) setParty(party) show(bool)
//   dialogue.say({who,name,text,choices?}) -> index|null    run(lines)    close()
//   menu.open(tab?) -> resolves when closed    strike({said})    shop(stockIds,{who})
//   battle.*  see battle.js        touch.show(bool)        title.show({hasSave, savedAt?, scene?}) -> {action,name,look,difficulty}
//   toast(text,{icon})   fade(to,secs)   card({title,sub})   pickOmen(ids) -> id
//   credits([{ title, names }, 'a line']) -> resolves on a black screen, once the last page has been seen   see credits.js
//   breakfast('sell') -> true if you signed the form, breakfast('back') -> true: what you had for breakfast, sold and got back   see breakfast.js (the story pays, and sets its flags)
//   sayLeaf({ ask, spent }) -> the number of the pressed leaf you say, 0 to 4   see say-leaf.js      sayFine({ ask, nearly, help }) -> the number of the answer, 0 to 3   see say-fine.js      notebook({ read | write, title, note }) -> read or sent?   see notebook.js
//   sayYes({ who, name, text, rows }) -> the number of the row, stepAside({ label, asks, secs, onAsk }) -> was it pressed?   see say-yes.js
//   travel() -> id of the place chosen, or null   travel('isle') -> true to sail   sail({from,to,title,sub}) -> { progress(k,line), done() }   see voyage.js        survey() -> resolves when the chart of the land that stands is ready
//   hud.race(run|null)   see run.js       hud.prompt('Turn the mirror') beside a mirror shows which way the glass stands       menu.retell()  the Lull's page comes back, retell('tapersea') the Nightcoat's, retell('eye') your own       menu.turnTo(leaf) before menu.open('ledger')
//   busy: true while any panel that needs the player's attention is open (main.js: G.input.enabled = !G.ui.busy)
//
// Bus events the interface emits: 'settings' {key,value}   'menu' {open}   'ui:press' (interact prompt was tapped)
// Hooks it calls when present: G.save() -> 'cloud'|'local'|'none'
import { h, clear, every, tween, wait, calm } from './dom.js';
import { createBark } from './bark.js';
import { icon, aspectIcon, stamp, ASPECT_INK } from './icons.js';
import { createNav } from './nav.js';
import { createPortraits } from './portraits.js';
import { createHud } from './hud.js';
import { createDialogue } from './dialogue.js';
import { createMenu } from './menu.js';
import { createBattleUI } from './battle.js';
import { createTouch } from './touch.js';
import { createTitle } from './title.js';
import { createHints } from './hints.js';
import { beyond } from '../core/yonder.js';
import { ports } from './place.js';
import { createDrag } from './drag.js';
import { ASPECTS } from '../data/aspects.js';
import { OMENS } from '../data/omens.js';

export function createUI(G, { mount = document.body } = {}) {
  if (!document.querySelector('link[data-oos]')) document.head.append(h('link', { rel: 'stylesheet', href: new URL('../../css/ui.css', import.meta.url).href, 'data-oos': true }));
  const root = h('div', { id: 'ui' }); mount.append(root);
  document.documentElement.dataset.device = matchMedia('(pointer: coarse)').matches ? 'touch' : G.input?.device || 'keyboard';
  // with a controller in your hands the pointer goes away after three seconds; it is back as soon as the mouse is touched
  let idle = 0; const pointer = () => { const el = document.documentElement; clearTimeout(idle); el.classList.remove('nomouse'); if (G.input?.device === 'gamepad') idle = setTimeout(() => el.classList.add('nomouse'), 3000); };
  for (const k of ['pointermove', 'pointerdown', 'wheel']) addEventListener(k, (e) => { if (k !== 'pointermove' || e.movementX || e.movementY) pointer(); }, { capture: true, passive: true });      // browsers also report moves of a mouse nobody has touched
  if (G.input) { G.input.device = document.documentElement.dataset.device; const old = G.input.onDevice; G.input.onDevice = (d) => { document.documentElement.dataset.device = d; pointer(); old?.(d); }; }

  createDrag(root); const nav = createNav(G, root), pics = createPortraits(G);
  const setting = (k, d) => G.state?.settings?.[k] ?? d;
  const kit = {
    G, root, nav, pics, setting, dark: () => dark,
    sfx: (id, o) => G.audio?.sfx?.(id, o),
    flashOk: () => !setting('reduceFlash', false) && !calm(),
    aspect: (id) => h('span.asp', { style: { '--c': ASPECTS[id].colour, '--on': ASPECT_INK[id] ? '#16202b' : '#fff' }, svg: aspectIcon(id) + `<span>${ASPECTS[id].name}</span>` }),
    aspects: (list) => h('span.asps', list.map((a) => kit.aspect(a))),
    tube: (v, cls = '') => { const t = h('span.tube' + (cls ? '.' + cls : ''), h('i')); t.set = (k) => { t.style.setProperty('--v', Math.max(0, Math.min(1, k))); if (!cls) { t.classList.toggle('low', k <= 0.22); t.classList.toggle('mid', k > 0.22 && k <= 0.5); } }; t.set(v); return t; },
  };

  /* ---- toasts, fades, cards ---- */
  const toasts = h('div.toasts', { role: 'status' }), veil = h('div.fade'); let dark = 0;
  // one after the other, never in a heap: while more are waiting, each stays just long enough to be read
  const news = []; let telling = false;
  function toast(text, { icon: ic = 'drop', secs = 3.2 } = {}) { news.push({ text, ic, secs }); if (news.length > 5) news.shift(); if (!telling) nextToast(); }
  function nextToast() {
    const n = news.shift(); telling = !!n; if (!n) return; const el = h('div.toast.cut', h('span', { svg: icon(n.ic) }), n.text), brief = Math.min(n.secs, 1.5 + n.text.length * 0.022); toasts.append(el);
    let t = 0; every((dt) => { t += dt; const secs = news.length ? brief : n.secs; if (t > secs) el.classList.add('out'); if (t > secs + 0.3 || !el.isConnected) { el.remove(); nextToast(); return false; } return true; });
  }
  const fade = (to, secs = 0.6) => { const from = dark; dark = to; return tween(secs, (k) => { veil.style.opacity = from + (to - from) * k; }, (k) => k); };
  async function card({ title, sub }) {
    const el = h('div.card', { onclick: () => (skip = true) }, h('div.strip', h('h2', title), sub && h('p', sub))); let skip = false;
    root.append(el); const shut = nav.open({ el, confirm: () => (skip = true), back: () => (skip = true) }, false);
    await new Promise((ok) => { let t = 0; every((dt) => { t += dt; if (t > 3.4 || (skip && t > 0.5)) { ok(); return false; } return true; }); });
    veil.style.opacity = dark = 1; el.remove(); shut();             // hands over to black: callers fade in when the scene is ready
  }

  /** The names at the end. A picture that will not come is no reason to be stuck there: then it is only a black screen. */
  async function credits(lines) { const off = () => { veil.style.opacity = dark = 1; }; try { await (await import('./credits.js')).credits(kit, lines, off); } catch (e) { console.warn('credits:', e.message); off(); } }

  /** Honest Penny & Co.: breakfast('sell') -> true if you signed; breakfast('back') once you have it again. See breakfast.js. */
  const breakfast = async (way) => (await import('./breakfast.js')).breakfast(kit, way);

  /** On the twig: the five pressed leaves, one of which you say out loud -> its number. See say-leaf.js. */
  const sayLeaf = async (o) => (await import('./say-leaf.js')).sayLeaf(kit, o);
  /** In the Downwater: the choice in which every answer is "No, no. I'm fine.", and Pip's notebook. */
  const sayFine = async (o) => (await import('./say-fine.js')).sayFine(kit, o), notebook = async (o) => (await import('./notebook.js')).notebook(kit, o);

  /** In the Mint: the choice in which every answer is yes, and the button that nobody has to press. */
  const sayYes = async (o) => (await import('./say-yes.js')).sayYes(kit, o), stepAside = async (o) => (await import('./say-yes.js')).stepAside(kit, o);

  /** A plain question. Resolves to the index of the answer; the back button takes the first, so put the safe one there. */
  function ask(title, text, answers) {
    return new Promise((ok) => {
      const end = (i) => { kit.sfx(i ? 'ui_ok' : 'ui_back'); shut(); el.remove(); ok(i); }, btns = answers.map((t, i) => h('button.btn.cut' + (i ? '' : '.go'), { onclick: () => end(i) }, t));
      const el = h('div.pickmon.asks', { role: 'alertdialog', 'aria-label': title }, h('div.in.cut.ruled', h('h2', title), h('p', text), h('div.acts', btns)));
      root.insertBefore(el, root.lastChild); const shut = nav.open({ el, back: () => end(0), first: () => btns[0] });
    });
  }
  /** A cover that stays until the returned function is called; after a while it offers a reload. */
  function notice(title, text) {
    const go = h('button.btn.cut.go', { onclick: () => location.reload(), hidden: true }, 'Reload and continue'), el = h('div.pickmon.asks', { role: 'alert' }, h('div.in.cut.ruled', h('h2', title), h('p', text), h('div.acts', go)));
    root.append(el); const late = setTimeout(() => { go.hidden = false; }, 6000); return () => { clearTimeout(late); el.remove(); };
  }

  /* ---- the first omen ---- */
  function pickOmen(ids) {
    return new Promise((ok) => {
      let sel = null;
      const say = h('div.say', 'Three legends, all awake. Look closer at one.');
      const go = h('button.btn.cut.go', { onclick: () => { kit.sfx('ui_ok'); el.remove(); shut(); ok(sel); }, hidden: true });
      const lugs = ids.map((id) => h('button.lug.cut', { role: 'radio', 'aria-checked': 'false', onclick: () => {
        if (sel === id && nav.device !== 'touch') return go.focus();
        sel = id; kit.sfx('ui_move'); G.audio?.cry?.(id); G.bus?.emit('ui:look-omen', { id });
        lugs.forEach((l, i) => l.setAttribute('aria-checked', ids[i] === id));
        const first = OMENS[id].entry.match(/^[^.]+\./)[0]; clear(go, `Swear to ${OMENS[id].name}`); go.hidden = false; clear(say, h('p', first), go);
      } }, h('span.hole'), pics.omen(id), h('span.nm', OMENS[id].name), kit.aspects(OMENS[id].aspects)));
      const el = h('div.lugs', { role: 'dialog', 'aria-label': 'Choose your first omen' }, h('h2', 'The locker is open'), h('div.lugrow', { role: 'radiogroup' }, lugs), say);
      root.append(el); const shut = nav.open({ el, first: () => lugs[0] });
    });
  }

  G.bus?.on('story:scene', ({ on }) => root.classList.toggle('scene', on));   // no HUD during scenes, even in the silences
  const hud = createHud(kit), dialogue = createDialogue(kit), touch = createTouch(kit), battle = createBattleUI(kit), title = createTitle(kit), menu = createMenu(kit), hints = createHints(kit); kit.wait = wait; let boat = null; const voyage = () => (boat ||= beyond.createVoyage?.(kit) || null); hud.el.append(hints.el); kit.ask = ask; kit.hints = hints; kit.dialogue = dialogue;
  root.append(touch.el, hud.el, battle.el, toasts, veil, dialogue.el); // speech stays readable over a black fade

  /** The slow part of a new land's chart, for whoever holds the loading page up meanwhile. */
  const survey = () => hud.maps.ready();
  if (G.input) G.input.onPad = (on) => { nav.setDevice(on ? 'gamepad' : 'keyboard'); toast(on ? 'Controller connected' : 'Controller unplugged', { icon: 'menu' }); if (on) hints.pad(); };
  return { /** how black the screen really is just now, 0 to 1 */ get dark() { return +veil.style.opacity || 0; }, bark: createBark(G, root), hud, dialogue, menu, battle, touch, title, toast, fade, card, credits, breakfast, sayLeaf, sayFine, notebook, sayYes, stepAside, ask, notice, hints, pickOmen, travel: async (to) => { const v = voyage(); return v ? v.travel(to) : typeof to === 'string' ? true : (to || ports(G).map((p) => p.id))[0] || null; }, sail: (o) => voyage()?.sail(o) || null, survey, pics, el: root, get busy() { return nav.open_ || dialogue.open; }, wait, stamp };
}
