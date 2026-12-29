// What the Downwater adds to the screen: how a floating jump, a kick, bubbles and a current are worked, each said once, the first time you do it (js/core/deep.js); what a wheel in the Holds will do before you turn it, and after a while, from Ivo, what to try next (js/core/holds.js). It follows all of them by itself.
//   const deep = createDeepHud(kit)      deep.el: Ivo's word      deep.wheel() -> [what it does, the gauges beside it]      deep.frame(dt) every frame
import { h } from './dom.js';
import { here as found } from './place.js';

/** A room as a gauge: how full it is, and an arrow for which way the water will go. The waves and the dots are those of the map. */
const gauge = (wet) => h('span.dial.tank' + (wet ? '.high' : ''), { 'aria-hidden': true, svg: '<svg viewBox="0 0 36 36"><path d="M3 3H33V33H3Z" fill="#16202b"/><path d="M6 6H30V30H6Z" fill="#f3dfa8"/><path d="M10 10h.1M18 10h.1M26 10h.1M14 15h.1M22 15h.1" stroke="#a5763a" stroke-width="2.600" stroke-linecap="round"/>' + (wet ? '<path d="M6 11C9 8.500 12 8.500 15 11S24 13.500 30 11V30H6Z" fill="#4f9fc4"/><path d="M8 25C11 22.500 13 27.500 16 25S21 22.500 24 25 27 26 28 25" fill="none" stroke="#dff7ff" stroke-width="2"/>' : '<path d="M6 26C9 24 12 24 15 26S24 28 30 26V30H6Z" fill="#4f9fc4"/>') + '<path class="go" d="M18 9 25 17.500H20.800V26H15.200V17.500H11Z" fill="#c8402f" stroke="#fff" stroke-width="1.700" stroke-linejoin="round"/></svg>' });

export function createDeepHud(kit) {
  const { G } = kit, arrow = h('span.arrow', { svg: '<svg viewBox="-20 -20 40 40" aria-hidden="true"><path d="M0-16 14 2H6V15H-6V2H-14Z" fill="#c8402f" stroke="#f4fffb" stroke-width="3" stroke-linejoin="round"/></svg>' }), word = h('span'), el = h('div.nudge', { hidden: true, role: 'status' }, arrow, word);
  const once = (id, now, go) => { if (!now || G.busy || G.race?.on) return; const me = found(G); if (me[id]) return; me[id] = true; go(); };
  /* ---- Ivo has been looking at it for a while ---- */
  const TRY = { wheel: 'Ivo: “Try that wheel”', door: 'Ivo: “That way is open”', exit: 'Ivo: “That’s the way out”' }; let tip = null, left = 0; const quiet = () => { tip = null; el.hidden = true; };
  G.bus?.on('hold:hint', (q) => { tip = q; left = 9; word.textContent = TRY[q.do] || 'Ivo: “Over there”'; el.hidden = false; kit.sfx('ui_tick'); }); for (const e of ['hold:water', 'hold:done']) G.bus?.on(e, quiet);
  /** The ship is sawn open and seen from the side: up on the arrow is up in the ship. */
  function point(dt) { if (!tip) return; const p = G.player?.pos; if (!p || (left -= dt) <= 0 || !G.holds?.on) return quiet(); arrow.style.transform = `rotate(${Math.atan2(tip.x - p.x, tip.y - p.y - 0.8).toFixed(3)}rad)`; }
  let off = 0, tick = 0; const wades = (p) => p.deep?.here && !p.deep.dry && !p.deep.on, close = (p) => (G.world.bubbles || []).some((b) => Math.hypot(b.x - p.pos.x, b.z - p.pos.z) < b.r + 4.5 && p.pos.y > b.y0 - 2 && p.pos.y < b.top - 3);
  return {
    el,
    wheel() { const it = G.player && G.holds?.near(G.player.pos), rooms = it ? it.q.P.wheels[it.i].turns.map((id) => G.holds.wet(it.q.id, id)) : [], [a, b] = rooms; return !rooms.length ? null : [b === undefined ? `The water goes ${a ? 'out' : 'in'}` : a === b ? `Two rooms: water ${a ? 'out' : 'in'}` : 'One fills, one empties', rooms.map(gauge)]; },
    frame(dt) {
      if (!G.world?.deep) return; point(dt); if ((tick += dt) < 0.1) return; const d = tick; tick = 0; const p = G.player, g = kit.hints; if (!p?.deep || !g) return;
      off = wades(p) && !p.grounded ? off + d : 0; once('floated', off > 0.05 && p.vel.y > 1 && !p.deep.lifting, () => g.float());      /* a jump of your own, not a fall */ once('streamed', !!p.deep.on, () => g.stream()); if (found(G).floated) once('bubbled', off === 0 && wades(p) && p.grounded && close(p), () => g.bubbles());
    },
  };
}
