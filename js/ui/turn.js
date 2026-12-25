// The button that turns the game a quarter turn, for phones and apps that will not do it themselves.
import { h, quick } from './dom.js';
import { icon } from './icons.js';
import { view, turn } from '../core/view.js';

export function turnButton(kit, words = false) {
  const { G } = kit, b = h('button.iconbtn.cut.turnbtn', { tabindex: '-1', svg: icon('turn') }), say = words && h('span'), name = () => { const t = view.side ? 'Play upright' : 'Play sideways'; b.setAttribute('aria-label', t); if (say) say.textContent = t; b.hidden = !view.side && view.w > view.h; /* the phone lies on its side by itself: nothing to turn. Turned by hand, it always stays, as the way back */ }; if (say) { b.classList.add('words'); b.append(say); } name();
  quick(b, () => { kit.sfx('ui_ok'); if (G.state?.settings) G.state.settings.turn = view.side ? 'auto' : 'side'; turn(!view.side); name(); }); addEventListener('resize', name); return b;
}
