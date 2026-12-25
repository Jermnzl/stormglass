// A finger that scrolls while the game has been turned by hand. The browser scrolls along the phone's own up and down, so on a stage that lies a quarter turn round a finger moves nothing:
// here the page under it follows the finger instead, and coasts on a little when it lets go. The same goes for the sliders in Settings.
import { view, pt, rect } from '../core/view.js';
import { every, calm } from './dom.js';

const SLOP = 7;   // pixels before a tap becomes a drag
const under = (el, root) => { for (; el && el !== root; el = el.parentElement) if (el.scrollHeight > el.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(el).overflowY)) return el; return null; };

/** Put a slider where the finger is, along the stage. */
function slide(el, x) {
  const b = rect(el), lo = +el.min, hi = +el.max, st = +el.step || 1, v = lo + Math.max(0, Math.min(1, (x - b.left - 14) / (b.width - 28))) * (hi - lo), to = String(+(lo + Math.round((v - lo) / st) * st).toFixed(4)); if (to === el.value) return; el.value = to; el.dispatchEvent(new Event('input', { bubbles: true }));
}
export function createDrag(root) {
  let d = null, coast = null, let_go = -1e9; const still = () => { coast?.(); coast = null; };
  root.addEventListener('touchstart', (e) => {
    still(); d = null; const bar = e.target.type === 'range' ? e.target : null; if (!view.turned || e.touches.length !== 1 || (!bar && /^(INPUT|TEXTAREA)$/.test(e.target.tagName))) return; if (bar) e.preventDefault();   // the browser would move it by the phone's own left and right
    const el = under(e.target, root); if (!el && !bar) return; const [x, y] = pt(e.touches[0]); d = { el, bar, x, y, top: el?.scrollTop, on: false, sliding: false, trail: [[e.timeStamp, y]] };
  }, { passive: false });
  root.addEventListener('touchmove', (e) => {
    if (!d) return; if (e.touches.length !== 1) { d = null; return; } const [x, y] = pt(e.touches[0]);
    if (d.sliding) { slide(d.bar, x); return; }
    if (!d.on) { const ax = Math.abs(x - d.x), ay = Math.abs(y - d.y); if (Math.max(ax, ay) < SLOP) return; if (ax > ay && d.bar) { d.sliding = true; slide(d.bar, x); return; } if (ax > ay || !d.el) { d = null; return; } d.on = true; d.y = y; }
    d.el.scrollTop = d.top - (y - d.y); d.trail.push([e.timeStamp, y]); if (d.trail.length > 6) d.trail.shift();
  }, { passive: true });
  root.addEventListener('touchend', (e) => {
    const g = d; d = null; if (g?.bar && !g.on) { if (!g.sliding) slide(g.bar, g.x); g.bar.dispatchEvent(new Event('change', { bubbles: true })); return; } if (!g?.on) return; let_go = e.timeStamp; const [t0, y0] = g.trail[0], [t1, y1] = g.trail.at(-1); if (calm() || e.timeStamp - t1 > 90 || t1 - t0 < 8) return;
    let v = Math.max(-3200, Math.min(3200, (-(y1 - y0) / (t1 - t0)) * 1000)), at = g.el.scrollTop;   // px a second
    coast = every((dt) => { v *= Math.exp(-3.4 * dt); at += v * dt; g.el.scrollTop = at; if (Math.abs(v) < 24 || !g.el.isConnected || Math.abs(g.el.scrollTop - at) > 2) { coast = null; return false; } return true; });
  }, { passive: true });
  root.addEventListener('touchcancel', () => { d = null; }, { passive: true });
  root.addEventListener('click', (e) => { if (e.isTrusted && e.detail && e.timeStamp - let_go < 350) { e.stopPropagation(); e.preventDefault(); } }, true);   // the end of a short drag is not a tap
}
