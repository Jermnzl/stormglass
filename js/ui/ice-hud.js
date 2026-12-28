// What the Rime adds to the screen while you skate, sledge and slide (js/core/skates.js, js/core/board.js, js/core/slides.js). It follows all three by itself.
//   const ice = createIce(kit)      ice.el: cracks from the edges of the picture, and the words over them      ice.frame(dt) every frame      ice.nudge: which way to push, when a sliding floor has gone on too long
// White ice says it is giving way in three ways at once, for whoever does not hear it, does not see colours, or has asked for less motion: cracks grow in from the edges, a word stands over your feet, and the bar under the word runs out.
import { h, calm } from './dom.js';
import { icon } from './icons.js';
import { here as found } from './place.js';

/** Cracks on a 100 by 100 grid, from the rim inwards, thick at the rim. They keep to where no thumb, no button and no chart is: both sides at half height, and the middle of the foot. */
const CRACKS = ['M0 33 7 36 11 32 17 37 25 35M7 36 9 43 14 46M17 37 19 43 27 46', 'M0 55 6 52 12 55 18 51 24 53M12 55 14 60', 'M100 34 93 36 89 32 82 37 74 34M89 32 88 27 83 24M82 37 81 43 75 46', 'M100 45 95 44 90 47 85 44', 'M46 100 47 93 43 89 46 83M47 93 52 88 51 82', 'M58 100 56 95 60 90 57 85'];

export function createIce(kit) {
  const { G } = kit, bar = h('i.left'), word = h('b'), tag = h('div.thin', { role: 'status', hidden: true }, h('span', { svg: icon('crack') }), h('span.w', word, bar)), web = h('div.cracks', { 'aria-hidden': true, svg: `<svg viewBox="0 0 100 100" preserveAspectRatio="none">${CRACKS.map((d) => `<path d="${d}"/>`).join('')}</svg>` });
  const arrow = h('span.arrow', { svg: '<svg viewBox="-20 -20 40 40" aria-hidden="true"><path d="M0-16 14 2H6V15H-6V2H-14Z" fill="#c8402f" stroke="#f4fffb" stroke-width="3" stroke-linejoin="round"/></svg>' }), nudge = h('div.nudge', { hidden: true, role: 'status' }, arrow, h('span')), el = h('div.icehud', web, tag, nudge);
  let was = -1, on = false, says = '', hint = null, left = 0;
  /* ---- the ice gives way ---- */
  function crack() {
    const s = G.player?.skates, k = s && !G.busy && (s.kind === 'white' || s.kind === 'grey') ? Math.min(1, s.crack || 0) : 0, q = Math.round(k * 25) / 25, show = on ? k > 0.16 : k > 0.34;
    if (show !== on) { on = show; tag.hidden = !on; kit.root.classList.toggle('thinice', on); } if (q === was) return; was = q; web.classList.toggle('on', q > 0.1); web.style.setProperty('--k', calm() ? (q > 0.3 ? 0.6 : 0) : q);
    if (!on) return; bar.style.setProperty('--k', 1 - q); tag.classList.toggle('bad', q > 0.7); const t = s.kind === 'grey' ? 'Get off it!' : 'Keep moving!'; if (t !== says) word.textContent = says = t;
  }
  /* ---- once each, the first time: what the feet do on blades, on the sledge, on a polished floor. Kept with what has been found here ---- */
  const once = (id, now, go) => { if (!now || G.busy) return; const me = found(G); if (me[id]) return; me[id] = true; go(); };
  G.bus?.on('slide:hint', (q) => { hint = q; left = 7; nudge.lastChild.textContent = q.bell ? 'Ring the bell, and start again' : 'Try pushing this way'; nudge.hidden = false; kit.sfx('ui_tick'); });
  G.bus?.on('slide', ({ what }) => { if (what === 'go') kit.slid = (kit.slid || 0) + 1; if (what === 'go' || what === 'bell') { hint = null; nudge.hidden = true; } }); G.bus?.on('slid', () => { hint = null; nudge.hidden = true; });
  /** An arrow as it lies on the floor: up is the way you look. dir: 0 north, 1 east, 2 south, 3 west. */
  function point(dt) { if (!hint) return; if ((left -= dt) <= 0 || !G.slides?.on) { hint = null; nudge.hidden = true; return; } const p = G.player.pos, a = hint.bell && Number.isFinite(hint.x) ? Math.atan2(hint.x - p.x, -(hint.z - p.z)) : hint.dir * 1.5708; arrow.style.transform = `rotate(${(a + (G.cam?.yaw || 0)).toFixed(3)}rad)`; }
  /** Beside a polished floor, or on it. */
  const hall = (p) => !!G.slides && (G.world.slides || []).some((q) => Math.abs(p.y - q.at[1]) < 1.500 && p.x > q.at[0] - 3 && p.x < q.at[0] + q.cols * q.cell + 3 && p.z > q.at[2] - 1 && p.z < q.at[2] + q.rows * q.cell + 1); kit.byHall = () => hall(G.player.pos);
  return { el, frame(dt) {
    if (!G.world?.ice) return; const p = G.player, g = kit.hints; crack(); point(dt); if (!p || !g) return;
    once('skated', p.skates?.on && !G.race?.on, () => g.skate()); once('leapt', p.skates?.on && p.skates.near > 0.35 && found(G).skated && !G.race?.on, () => g.leap()); once('sledged', p.board?.on && G.world.sledge && !G.race?.on, () => g.sledge()); once('slidfirst', hall(p.pos), () => g.slide());
  } };
}
