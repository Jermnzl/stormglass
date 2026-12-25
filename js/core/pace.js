// Keeps the game moving on slow machines: first a softer picture, then the Low setting, and it says so. It never fights the player's own choice.
export function createPace(G, { rescale, busy }) {
  let scale = 1, slow = 0, fast = 0, eased = false;
  return {
    get scale() { return scale; }, reset(to = 1) { scale = to; slow = fast = 0; },
    /** raw: real seconds since the last frame. */
    frame(raw) {
      if (raw > 0.6 || document.hidden) return;                       // the tab was away, not slow
      if (raw > 1 / 26) { slow++; fast = 0; } else if (++fast > 90) slow = 0;
      if (slow <= 45) return;
      if (scale > 0.65) { scale = Math.max(0.6, scale - 0.15); slow = 0; rescale(); return; }
      if (eased || G.quality === 'low' || busy()) { slow = 46; return; } // changing the lights mid-battle would cost more than it saves
      eased = true; G.setQuality('low'); scale = 0.85; slow = 0; rescale();
      G.ui?.toast('This device is working hard, so graphics are now on Low. Settings can change it back.', { icon: 'settings', secs: 7 });
    },
  };
}
