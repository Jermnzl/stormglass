// What the Everleaf adds to the screen: how a vine, a cap and a floor that turns are worked, each said once, the first time (js/core/vines.js, js/core/rings.js), and in the Ringwood, when you have stood about for a while, which capstan to try next. It follows all of them by itself.
//   const leaf = createLeaf(kit)      leaf.el: the word about the capstan      leaf.frame(dt) every frame
import { h } from './dom.js';
import { here as found } from './place.js';

export function createLeaf(kit) {
  const { G } = kit, arrow = h('span.arrow', { svg: '<svg viewBox="-20 -20 40 40" aria-hidden="true"><path d="M0-16 14 2H6V15H-6V2H-14Z" fill="#c8402f" stroke="#f4fffb" stroke-width="3" stroke-linejoin="round"/></svg>' }), word = h('span'), el = h('div.nudge', { hidden: true, role: 'status' }, arrow, word);
  const once = (id, now, go) => { if (!now || G.busy || G.race?.on) return; const me = found(G); if (me[id]) return; me[id] = true; go(); };
  /* ---- the capstan to try next ---- */
  let tip = null, left = 0; const quiet = () => { tip = null; el.hidden = true; }, say = (t) => { if (word.textContent !== t) word.textContent = t; };
  G.bus?.on('ring:hint', (q) => { const R = (G.world?.rings || []).find((r) => r.id === q.id); if (!R) return; tip = { ...q, mid: R.at }; left = 9; arrow.hidden = q.cap < 0; el.hidden = false; kit.sfx('ui_tick'); }); G.bus?.on('ring', ({ what }) => { if (what === 'push') quiet(); }); G.bus?.on('ring:done', quiet);
  /** From far off the way to it; beside it, the way to push. An arrow as it lies on the floor: up is the way you look. */
  function point(dt) {
    if (!tip) return; const p = G.player?.pos; if (!p || (left -= dt) <= 0 || !G.rings?.on) return quiet(); if (tip.cap < 0) return say('Nothing more to turn. Walk on in'); const dx = tip.x - p.x, dz = tip.z - p.z, by = Math.hypot(dx, dz) < 1.900; say(by ? 'Push it this way' : 'Try that capstan');
    const [x, z] = by ? [-(tip.z - tip.mid[2]) * tip.dir, (tip.x - tip.mid[0]) * tip.dir] : [dx, dz]; arrow.style.transform = `rotate(${(Math.atan2(x, -z) + (G.cam?.yaw || 0)).toFixed(3)}rad)`;
  }
  /** A vine right in front of you, off the edge of whatever you stand on. */
  const handy = (p) => p.grounded && (G.world.vines || []).some((v) => { const d = Math.hypot(v.a[0] - p.pos.x, v.a[2] - p.pos.z), hands = p.pos.y + 2.100; return d > 1.500 && d < 7.500 && v.a[1] > hands && v.a[1] - v.len < hands && (!v.need || G.state.flags[v.need]); });
  G.bus?.on('cap', () => once('capped', true, () => kit.hints?.bounce())); let tick = 0;
  return { el, frame(dt) {
    if (!G.world?.vines?.length) return; point(dt); if ((tick += dt) < 0.2) return; tick = 0; const p = G.player, g = kit.hints; if (!p || !g) return;
    once('swung', p.vines?.on, () => g.swing()); if (!found(G).swung) once('vined', handy(p), () => g.vine()); once('leaned', G.rings?.on, () => g.lean());
  } };
}
