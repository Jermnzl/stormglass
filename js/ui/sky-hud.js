// What the Eye adds to the screen while you walk and fly: how the storm kite is flown, and the tune of the singing stones (js/core/kite.js, js/core/singers.js). Both are followed by themselves.
//   const sky = createSky(kit)      sky.el: the tune, where the errand was      sky.frame(dt)      sky.sign(stone): the mark cut in one stone, for the prompt beside it
// A stone's sign says it without sound and without colour. While the ring sings, the signs come up one after another; when it is your turn they are blank again, and come back as you get them right.
import { h, clear } from './dom.js';
import { icon } from './icons.js';
import { here as found } from './place.js';

/** One sign for each of the five notes, on a 24 grid, and the colour behind it: a wave, a moon, a flame, a bird, a knot. A stone may name another one with `sign`. */
export const SIGNS = [
  ['wave', '#2f8f9c', '<path d="M1 8.500C4 4.500 7 4.500 10 8S16 11.500 23 6V10.500C17 15.500 12 15 9 12S4 9.500 1 13ZM1 16.500C4 12.500 7 12.500 10 16S16 19.500 23 14V18.500C17 23.500 12 23 9 20S4 17.500 1 21Z"/>'],
  ['moon', '#5b6fb8', '<path d="M15.500 1.500A10.800 10.800 0 1 0 22 17.500 9.200 9.200 0 0 1 15.500 1.500Z"/>'],
  ['flame', '#c8662f', '<path fill-rule="evenodd" d="M12.500.6C13 6 19.500 8.500 19.500 15.500A7.600 7.600 0 0 1 12 23.300 7.600 7.600 0 0 1 4.500 15.500C4.500 12 6.500 10.500 7.200 7.500L9.800 10C11 7 12.500 4.500 12.500.6ZM12 13.500 9 17.500C9 19.500 10.300 20.800 12 20.800S15 19.500 15 17.500Z"/>'],
  ['bird', '#7a9a4a', '<path d="M1 7.500C6 5.500 9.500 8 12 12.500 14.500 8 18 5.500 23 7.500 19 9 17 12 15.500 17.500L12 15 8.500 17.500C7 12 5 9 1 7.500Z"/>'],
  ['knot', '#a26bb5', '<path fill-rule="evenodd" d="M7 5.500C10 5.500 11 8 12 10 13 8 14 5.500 17 5.500A6.500 6.500 0 0 1 17 18.500C14 18.500 13 16 12 14 11 16 10 18.500 7 18.500A6.500 6.500 0 0 1 7 5.500ZM7 9A3 3 0 0 0 7 15C8.500 15 9.300 13.500 10 12 9.300 10.500 8.500 9 7 9ZM17 9C15.500 9 14.700 10.500 14 12 14.700 13.500 15.500 15 17 15A3 3 0 0 0 17 9Z"/>'],
];
const signOf = (s, i = 0) => SIGNS.find((q) => q[0] === s?.sign) || SIGNS[(Number.isInteger(s?.sign) ? s.sign : s?.note ?? i) % 5];
const glyph = (s, i) => { const q = signOf(s, i); return h('span.glyph', { style: { '--c': q[1] }, title: q[0], svg: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${q[2]}</svg>` }); };

export function createSky(kit) {
  const { G } = kit, word = h('b.t'), slots = h('span.slots', { 'aria-hidden': true }), el = h('div.race.cut.sing', { hidden: true, role: 'status' }, word, slots);
  /* ---- the stones ---- */
  let was = '', shown = 0, wrong = 0, over = 0, last = null; const ring = (id) => (G.world?.singers || []).find((q) => q.id === id), bus = G.bus;
  bus?.on('sing', ({ id, by }) => { if (by === 'stone' && G.singers?.on === id) shown++; });
  bus?.on('sing:wrong', () => { wrong = 1.1; shown = 0; }); bus?.on('sung', ({ id }) => { over = 2.4; last = ring(id); });
  function tune(dt) {
    const s = G.singers, w = s?.on ? ring(s.on) : null; wrong -= dt; over -= dt; if (w) { last = w; over = 0; } const on = !!w || (over > 0 && !!last);
    if (el.hidden === on) { el.hidden = !on; kit.root.classList.toggle('singing', on); if (!on) { was = ''; shown = 0; } } if (!on) return;
    const all = !w, showing = !all && s.phase === 'show', at = all ? last.tune.length : s.at; if (!showing) shown = 0; const easy = G.state.difficulty === 'story', key = [last.id, all, showing, showing ? shown : at, wrong > 0].join(); if (key === was) return; was = key;
    word.textContent = all ? 'That’s it' : wrong > 0 ? 'Not quite' : showing ? 'Listen' : 'Now you'; el.classList.toggle('yours', !showing && !all); el.classList.toggle('done', all); el.classList.toggle('bad', wrong > 0 && !all);
    clear(slots, last.tune.map((n, i) => { const seen = all || easy || (showing ? i < shown : i < at), o = h('i' + (showing && i === shown - 1 ? '.now' : !showing && i < at ? '.got' : !showing && !all && i === at ? '.next' : '')); if (seen) o.append(glyph(last.stones[n], n)); return o; })); el.setAttribute('aria-label', `${word.textContent}. ${at} of ${last.tune.length}.`);
  }
  /* ---- the kite: the first time you have one, how it opens; the first time it is open, how it flies ---- */
  let told = 0, air = 0;
  function kite(dt) {
    const k = G.player?.kite, me = found(G); if (!k || me.flew || G.busy || !k.ready) return;
    if (k.on) { air += dt; if (told < 2) { told = 2; kit.hints?.kite(); } if (air > 14) me.flew = true; } else if (!told && G.player.grounded && k.owned) { told = 1; kit.hints?.kiteup(); }
  }
  return { el, sign: glyph, frame(dt) { tune(dt); kite(dt); } };
}
