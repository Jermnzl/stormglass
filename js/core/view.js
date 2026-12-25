// The picture's own size and direction. Some apps never tell a page that the phone was turned, so the player can turn the game instead:
// the whole stage is rotated a quarter turn, and every pointer position is read back through pt().
const KEY = 'oos.turn', MODE = 'oos.full', read = (k) => { try { return localStorage.getItem(k); } catch { return null; } }, keep = (k, v) => { try { localStorage.setItem(k, v); } catch { /* only forgotten next time */ } };
export const view = { w: innerWidth, h: innerHeight, turned: false, side: read(KEY) === 'side', upright: false, get full() { return full.mode; } };   // upright: held the phone's own way round for a moment, whatever the player chose (while its keyboard is up)

export function layout() {
  const W = innerWidth, H = innerHeight, st = document.getElementById('stage'); view.turned = view.side && !view.upright && W < H; view.w = view.turned ? H : W; view.h = view.turned ? W : H;
  document.documentElement.toggleAttribute('data-turned', view.turned); if (!st) return;
  st.style.cssText = view.turned ? `inset:auto;left:0;top:0;width:${view.w}px;height:${view.h}px;transform-origin:0 0;transform:translate(${W}px,0) rotate(90deg)` : '';
  if (full.mine && !full.busy && !want()) leave();
}
/** Pointer event -> [x, y] on the stage. */
export const pt = (e) => (view.turned ? [e.clientY, innerWidth - e.clientX] : [e.clientX, e.clientY]);
/** An element's box on the stage. */
export function rect(el) {
  const b = el.getBoundingClientRect(); if (!view.turned) return b; return { left: b.top, top: innerWidth - b.right, width: b.height, height: b.width, right: b.bottom, bottom: innerWidth - b.left };
}
/** Play sideways or upright. Call from a tap. The stage turns by itself; the phone's screen is only asked for where there is something to gain. */
export function turn(side) {
  view.side = !!side; view.upright = false; keep(KEY, side ? 'side' : 'auto'); dispatchEvent(new Event('resize')); if (side) fill(); else if (!want()) leave();
}

// ---- the whole screen ----
// Sideways, the bars of the phone and of the app around the game eat a quarter of the picture, and turning the phone, a swipe from its edge or the back button can bring them back at any moment.
// So while the game is played sideways, by turning the phone or by the button, every tap looks for bars and asks for the whole screen again. Settings can make that always, or never.
// Where the picture already fills the screen nothing is asked, and an app that keeps taking the screen back is left in peace.
const BARS = 64, tick = (ms) => new Promise((ok) => setTimeout(ok, ms)), within = (p, ms) => Promise.race([p, tick(ms)]);
const full = { mode: ['side', 'always', 'never'].includes(read(MODE)) ? read(MODE) : 'side', mine: false, busy: false, at: -1e9, best: 0, quick: 0, refused: 0, off: false, nolock: /; wv\)/.test(navigator.userAgent) };
const want = () => full.mode === 'always' || (full.mode === 'side' && (view.side || (innerWidth > innerHeight && Math.min(screen.width, screen.height) <= 620)));
/** Height taken by the phone's and the app's own bars, whichever way the screen sits. */
const bars = () => (innerWidth < innerHeight ? Math.max(screen.width, screen.height) : Math.min(screen.width, screen.height)) - innerHeight;
async function fill() {
  if (full.off || full.busy || !want() || !document.fullscreenEnabled || !matchMedia('(pointer: coarse)').matches || /^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName || '')) return;
  const had = bars(), on = !!document.fullscreenElement, back = on && full.mine && had > full.best + 20 && performance.now() - full.at > 2000; if (on ? !back : had < BARS) return;   // back: still full screen by name, but the bars have come down over it
  full.busy = true;
  try {
    if (back) { full.mine = false; await within(document.exitFullscreen(), 700); }
    await within(document.documentElement.requestFullscreen({ navigationUI: 'hide' }), 1500); if (!document.fullscreenElement) throw new Error('no answer'); full.mine = true; full.at = performance.now(); full.refused = 0;
    if (view.side && !full.nolock) try { await within(screen.orientation.lock('landscape'), 800); } catch { /* not in apps: the turned stage does the job */ }
    await tick(900); if (full.mine) { full.best = bars(); if (full.best > had + 24) { full.off = true; await leave(); } }   // it made room for more bars, not fewer
  } catch { if (++full.refused > 5) full.off = true; }
  full.busy = false; if (full.mine && !want()) leave();
}
/** Give back only what was taken: a full screen that the player or the app set up is left alone. */
async function leave() { const mine = full.mine; full.mine = false; if (!mine) return; try { screen.orientation?.unlock?.(); if (document.fullscreenElement) await document.exitFullscreen(); } catch { /* already gone */ } }
/** 'side' | 'always' | 'never'. Call from a tap. */
export function setFull(mode) { full.mode = mode; keep(MODE, mode); full.off = false; full.quick = full.refused = 0; if (want()) fill(); else leave(); }
document.addEventListener('fullscreenchange', () => {
  if (document.fullscreenElement || !full.mine) return; full.mine = false; if (performance.now() - full.at > 1500) { full.quick = 0; return; }
  full.nolock = true; if (++full.quick > 3) full.off = true;   // gone at once: turning the screen may have cost it, so next time without; and four times is a fight
});
for (const t of ['pointerup', 'click']) addEventListener(t, (e) => { if (e.pointerType !== 'mouse' && e.target?.tagName !== 'INPUT') fill(); }, { capture: true, passive: true });
addEventListener('resize', layout); screen.orientation?.addEventListener?.('change', () => dispatchEvent(new Event('resize'))); layout();
