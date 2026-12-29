// Focus and layers: whichever panel is on top owns the keyboard, the gamepad and the back button.
import { every } from './dom.js';
import { rect } from '../core/view.js';
const FOCUS = 'button:not([disabled]),input:not([disabled]),textarea,[tabindex="0"]';

export function createNav(G, root) {
  const layers = [];
  let stop = null, pad = [], hold = 0, kb = document.documentElement.dataset.device !== 'touch';
  const top = () => layers[layers.length - 1];
  const setDevice = (d) => {
    kb = d !== 'touch'; document.documentElement.dataset.device = d;
    if (G.input && G.input.device !== d) { G.input.device = d; G.input.onDevice?.(d); }
  };
  const seen = (el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden'; };
  const items = () => (top() ? [...top().el.querySelectorAll(FOCUS)].filter(seen) : []);
  /** Where a layer begins: what it asks for, or the first thing that can be chosen when that one cannot (an omen that is out, at the top of a list). */
  const start = () => { const f = top()?.first?.(), all = items(); return all.includes(f) ? f : all[0]; };
  const focus = (el) => { if (!el) return; el.focus({ preventScroll: true }); el.scrollIntoView?.({ block: 'nearest', inline: 'nearest' }); };

  /** Move focus the way the eye would: nearest thing in that direction, wrapping to the far side. */
  function move(dx, dy) {
    const all = items(); if (!all.length) return;
    const cur = document.activeElement;
    if (!all.includes(cur)) return focus(start());
    if (cur.type === 'range' && dx) { cur.value = +cur.value + dx * (+cur.step || 1); cur.dispatchEvent(new Event('input', { bubbles: true })); return; }
    const a = rect(cur), ax = a.left + a.width / 2, ay = a.top + a.height / 2;
    let best = null, bd = Infinity, wrap = null, wd = -Infinity;
    for (const el of all) {
      if (el === cur) continue;
      const b = rect(el), x = b.left + b.width / 2 - ax, y = b.top + b.height / 2 - ay;
      const along = x * dx + y * dy;
      const gap = dx ? Math.max(0, b.top - a.bottom, a.top - b.bottom) : Math.max(0, b.left - a.right, a.left - b.right);
      const past = dx ? (dx > 0 ? b.left >= a.right - 8 : b.right <= a.left + 8) : (dy > 0 ? b.top >= a.bottom - 8 : b.bottom <= a.top + 8);
      const side = Math.abs(dx ? y : x);
      if (past) { const d = along + side * 0.4 + (gap ? 400 + gap * 4 : 0);   // stay in the same column or row while there is anything left in it
        if (d < bd) { bd = d; best = el; } }
      else if (gap === 0 && -along > wd) { wd = -along; wrap = el; }
    }
    if (best || (wrap && wd > 30)) { focus(best || wrap); G.audio?.sfx?.('ui_move', { vol: 0.4 }); }
  }
  const back = () => { const l = top(); if (l?.back) { G.audio?.sfx?.('ui_back', { vol: 0.5 }); l.back(); return true; } return false; };

  const DIR = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1], KeyA: [-1, 0], KeyD: [1, 0], KeyW: [0, -1], KeyS: [0, 1] };
  addEventListener('keydown', (e) => {
    const l = top(); if (!l || /^F\d/.test(e.code)) return;
    e.stopImmediatePropagation();                                  // the world must not hear menu keys
    const typing = (e.target.tagName === 'INPUT' && e.target.type === 'text') || (e.target.tagName === 'TEXTAREA' && !e.target.readOnly);
    setDevice('keyboard');
    if (l.key?.(e) === true) { e.preventDefault(); return; }
    if (e.code === 'Escape') { e.preventDefault(); if (typing) e.target.blur(); else if (!e.repeat) back(); return; }
    if (typing) { if (e.code === 'ArrowDown' || e.code === 'Enter') { e.preventDefault(); move(0, 1); } return; }
    if (DIR[e.code] && !e.ctrlKey && !e.metaKey) {
      if (e.target.type === 'range' && DIR[e.code][0]) return;     // native slider keys
      e.preventDefault(); move(...DIR[e.code]); return;
    }
    if (e.code === 'KeyE' && document.activeElement?.click && items().includes(document.activeElement)) { e.preventDefault(); if (!e.repeat) document.activeElement.click(); return; }
    if ((e.code === 'Enter' || e.code === 'Space') && !items().includes(document.activeElement)) { e.preventDefault(); if (!e.repeat) { if (l.confirm) l.confirm(); else focus(start()); } }
    if (e.repeat && (e.code === 'Enter' || e.code === 'Space')) e.preventDefault();
  }, true);
  addEventListener('pointerdown', (e) => { if (top()) setDevice(e.pointerType === 'touch' ? 'touch' : 'keyboard'); }, true);

  // the pad is only read here while a layer is open; js/core/input.js reads it the rest of the time
  const live = () => { let l = []; try { l = [...(navigator.getGamepads?.() || [])].filter(Boolean); } catch { /* blocked in some frames */ } return l.find((p) => p.buttons.some((b) => b.pressed) || p.axes.some((a) => Math.abs(a) > 0.55)) || l[0] || null; };      // the one in somebody's hands, if the computer shows several
  function readPad(dt) {
    if (!top()) { stop = null; return false; }
    const p = live();
    if (!p) return true;
    const b = (i) => !!p.buttons[i]?.pressed, hit = (i) => b(i) && !pad[i];
    const x = (b(15) ? 1 : 0) - (b(14) ? 1 : 0) || (Math.abs(p.axes[0]) > 0.55 ? Math.sign(p.axes[0]) : 0), y = (b(13) ? 1 : 0) - (b(12) ? 1 : 0) || (Math.abs(p.axes[1]) > 0.55 ? Math.sign(p.axes[1]) : 0);
    if (x || y) { if (hold <= 0) { hold = pad.dir ? 0.13 : 0.34; setDevice('gamepad'); if (top().pad?.('dir', x, y) !== true) move(x, x ? 0 : y); } hold -= dt; } else hold = 0;
    if (hit(0)) { setDevice('gamepad'); const a = document.activeElement; if (top().pad?.('a') !== true) { if (items().includes(a)) a.click(); else if (top().confirm) top().confirm(); else focus(start()); } }
    if (hit(1)) back();
    if (hit(4)) top()?.pad?.('l'); if (hit(5)) top()?.pad?.('r'); if (hit(9) || hit(3) || hit(8)) top()?.pad?.('start');
    const dir = !!(x || y); pad = p.buttons.map((q) => q.pressed); pad.dir = dir;
    return true;
  }
  return {
    /** layer: { el, back?, first?():el, confirm?(), key?(e):bool, pad?(name,x,y):bool }. Returns a close function. */
    open(layer, wantFocus = true) {
      const from = document.activeElement; layers.push(layer); root.classList.add('held');
      if (!stop) { pad = [...(live()?.buttons || [])].map((q) => q.pressed); stop = every(readPad); }
      if (wantFocus && kb) focus(start());
      let shut = false;
      return () => { if (shut) return; shut = true; const i = layers.indexOf(layer); if (i >= 0) layers.splice(i, 1); root.classList.toggle('held', layers.length > 0); if (from?.isConnected && layers.length && kb) focus(from); else if (!layers.length) document.activeElement?.blur?.(); };
    },
    refocus(el) { if (kb) focus(el || start()); },
    setDevice, get open_() { return layers.length > 0; }, get device() { return document.documentElement.dataset.device || 'keyboard'; }, move,
  };
}
