// What the Mint adds to the screen: how iron boots are worked, the first belt, press and lever, each said once, the first time you do it (js/core/boots.js, halls.js); on the ring line, what comes next and when (js/core/ride.js); and in the Counting House, after a while, where to try next. It follows all of them by itself.
//   const mint = createMintHud(kit)      mint.sign: what comes next      mint.el: the word with the arrow      mint.frame(dt) every frame
import { h } from './dom.js';
import { here as found } from './place.js';

export function createMintHud(kit) {
  const { G } = kit, arrow = h('span.arrow', { svg: '<svg viewBox="-20 -20 40 40" aria-hidden="true"><path d="M0-16 14 2H6V15H-6V2H-14Z" fill="#c8402f" stroke="#f4fffb" stroke-width="3" stroke-linejoin="round"/></svg>' }), word = h('span'), tip = h('div.nudge', { hidden: true, role: 'status' }, arrow, word);
  const stop = h('b'), when = h('span.t'), sign = h('div.nextstop.cut', { hidden: true, role: 'status' }, h('small', 'Next stop'), stop, when); let last = '', aim = null, left = 0, tick = 0;
  const once = (id, now, go) => { if (!now || G.busy || G.race?.on) return; const me = found(G); if (!me || me[id]) return; me[id] = true; go(); };
  const quiet = () => { aim = null; tip.hidden = true; }, by = (fn) => () => fn(kit.hints);
  G.bus?.on('hall:hint', (q) => { aim = q; left = 9; word.textContent = q.do === 'lever' ? 'Try that lever' : 'Try the way over there'; tip.hidden = false; kit.sfx('ui_tick'); }); for (const e of ['hall:lever', 'hall:done', 'hall:fall']) G.bus?.on(e, quiet);
  /** Where it is, as you see it now: up is straight on. */
  function point(dt) { if (!aim) return; const p = G.player?.pos; if (!p || (left -= dt) <= 0 || !G.halls?.on) return quiet(); const a = Math.atan2(aim.x - p.x, aim.z - p.z) - (G.cam?.yaw || 0) - Math.PI; arrow.style.transform = `rotate(${(-a).toFixed(3)}rad)`; }
  /** The sign over the carriage door. While it stands: the name of the place, and that you may get off. */
  function ride() {
    const r = G.ride, on = !!r?.on && !G.busy && !G.race?.on && r.hold === null && !!r.next; if (sign.hidden === on) sign.hidden = !on; if (!on) { last = ''; return; }
    const at = r.at && (G.world.line?.stops || []).find((s) => s.id === r.at), secs = Math.max(1, Math.ceil(r.left)), key = [r.at, r.next.id, secs].join(); if (key === last) return; last = key; sign.firstChild.textContent = at ? 'This is' : 'Next stop'; stop.textContent = at ? at.name : r.next.name; when.textContent = `${secs} s`; when.setAttribute('aria-label', at ? `It leaves in ${secs} seconds` : `In ${secs} seconds`);
  }
  return {
    el: tip, sign,
    frame(dt) {
      if (!G.world?.strips?.length && !G.world?.line) return; point(dt); if ((tick += dt) < 0.1) return; const d = tick; tick = 0; ride(); const p = G.player, B = p?.boots, H = G.halls, g = kit.hints; if (!B || !g) return; void d;
      once('booted', B.on && !H?.on, by((g) => g.boots())); once('rode', G.ride?.on && !G.busy, by((g) => g.train()));
      if (H?.on) { once('belted', H.on && B.on && !!belt(H, B), by((g) => g.belt())); once('levered', H.near?.(p.pos), by((g) => g.lever())); }
    },
  };
  /** Are you standing on a belt, or before a press? */
  function belt(H, B) { const q = (G.world.strips || []).find((s) => s.id === B.on); return q?.drift && Math.abs(q.drift(B.along)) > 0.2; }
}
