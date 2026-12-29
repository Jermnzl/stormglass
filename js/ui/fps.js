// How fast the game runs, for whoever is making it. It is off, and nothing in the game mentions it: F3 shows and hides it, and so do five quick taps on the version on the title. This device remembers.
export function createFps(G, scale) {
  const el = document.createElement('div'); let on = false, n = 0, secs = 0, worst = 0, taps = [];
  el.style.cssText = 'position:fixed;left:50%;top:calc(4px + env(safe-area-inset-top));transform:translateX(-50%);z-index:99;pointer-events:none;font:700 14px/1.5 ui-monospace,monospace;color:#7ff0dc;background:#0c131bcc;padding:1px 9px;white-space:nowrap'; el.setAttribute('aria-hidden', 'true');
  const set = (v) => { on = v; if (v) { el.textContent = '... fps'; document.body.append(el); } else el.remove(); try { localStorage.setItem('oos.fps', v ? '1' : ''); } catch { /* private window: until the page is closed */ } };
  addEventListener('keydown', (e) => { if (e.code === 'F3') { e.preventDefault(); if (!e.repeat) set(!on); } }, true);
  addEventListener('pointerdown', (e) => { if (!e.target.closest?.('.ver')) return; const t = e.timeStamp; taps = [...taps.filter((q) => t - q < 3000), t]; if (taps.length >= 5) { taps = []; set(!on); } }, true);
  try { if (localStorage.getItem('oos.fps')) set(true); } catch { /* the same */ }
  /** Once a frame, with the seconds since the last. Twice a second: frames a second, the slowest of them, and how fine the picture is. */
  return (raw) => { if (!on) return; n++; secs += raw; worst = Math.max(worst, raw); if (secs < 0.5) return; el.textContent = `${Math.round(n / secs)} fps  slowest ${Math.round(worst * 1000)} ms  ${G.quality} ${Math.round(scale() * 100)}%`; n = secs = worst = 0; };
}
