// The first minutes: which hand does what, on whatever is being held. Each line leaves once it has been done; the rest fade on their own.
import { h, clear, every, calm } from './dom.js';
import { icon } from './icons.js';

const K = (...t) => t.map((x) => h('span.key', x)), I = (ic) => [h('span.key', { svg: icon(ic) })];
let P = (n) => n;      // what a button is called on this controller: js/core/input.js
const HOW = {
  keyboard: { walk: () => [K('W', 'A', 'S', 'D'), 'Walk'], look: () => [K('Mouse'), 'Click, then move it to look'], jump: () => [K('Space'), 'Jump'], menu: () => [K('Esc'), 'Menu'], board: () => [K('B'), 'Get on your slipboard'], hook: () => [K('B'), 'Hook on to the wire'], brake: () => [K('S'), 'Brake'], letgo: () => [K('Space'), 'Let go'], sprint: () => [K('W', 'W'), 'Tap twice and hold: sprint'], glide: () => [K('Space'), 'Jump, then once more in the air'], kiteup: () => [K('Space'), 'Jump, and again in the air: the kite opens'], dive: () => [K('W'), 'Dive, and gather speed'], climb: () => [K('S'), 'Pull up, and climb'], fold: () => [K('Space'), 'Fold the kite'], skate: () => [K('W', 'A', 'S', 'D'), 'Push off, and lean into the turns'], halt: () => [K('S'), 'Pull back to stop'], leap: () => [K('Space'), 'Jump over grey ice'], sledge: () => [K('B'), 'Get on your sledge'], steer: () => [K('A', 'D'), 'Steer'], slide: () => [K('W', 'A', 'S', 'D'), 'Push once: you slide until something stops you'], vine: () => [K('W', 'A', 'S', 'D'), 'Run off the edge, at the vine'], swing: () => [K('W', 'A', 'S', 'D'), 'Hold it where you want to go'], bounce: () => [K('Space'), 'As you land: higher'], lean: () => [K('W', 'A', 'S', 'D'), 'Walk against a capstan, and the floor turns'], float: () => [K('Space'), 'Hold it, and you float'], kick: () => [K('Space'), 'Again, in the water: a kick'], drift: () => [K('A', 'D'), 'From side to side'], swift: () => [K('W'), 'Faster'], outof: () => [K('Space'), 'Jump out of it'], bubbles: () => [K('W', 'A', 'S', 'D'), 'Into the bubbles: they lift you'], onwards: () => [K('W', 'A', 'S', 'D'), 'Onwards, wherever the yellow goes: your boots hold'], bootsoff: () => [K('Space'), 'Twice: your boots let go'], lookout: () => [K('Mouse'), 'Look about'], getoff: () => [K('E'), 'Get off, wherever it stops'], belt: () => [K('W', 'A', 'S', 'D'), 'The belt runs too: walk with it, or harder against it'], lever: () => [K('W', 'A', 'S', 'D'), 'Run into the lever: belts turn round, yellow and teal change places'] },
  gamepad: { act: () => [K(P('X')), 'Talk, open, pick up'], map: () => [K(P('View')), 'Map'], zoom: () => [K('Triggers'), 'Closer, further away'], walk: () => [K('Left stick'), 'Walk'], look: () => [K('Right stick'), 'Look'], jump: () => [K(P('A')), 'Jump'], menu: () => [K(P('Start')), 'Menu'], board: () => [K(P('LB')), 'Get on your slipboard'], hook: () => [K(P('LB')), 'Hook on to the wire'], brake: () => [K('Left stick'), 'Pull back to brake'], letgo: () => [K(P('A')), 'Let go'], sprint: () => [K('Left stick'), 'Press it in: sprint'], glide: () => [K(P('A')), 'Jump, then once more in the air'], kiteup: () => [K(P('A')), 'Jump, and again in the air: the kite opens'], dive: () => [K('Left stick'), 'Forward to dive'], climb: () => [K('Left stick'), 'Back to climb'], fold: () => [K(P('A')), 'Fold the kite'], skate: () => [K('Left stick'), 'Push off, and lean into the turns'], halt: () => [K('Left stick'), 'Pull back to stop'], leap: () => [K(P('A')), 'Jump over grey ice'], sledge: () => [K(P('LB')), 'Get on your sledge'], steer: () => [K('Left stick'), 'Steer'], slide: () => [K('Left stick'), 'Push once: you slide until something stops you'], vine: () => [K('Left stick'), 'Run off the edge, at the vine'], swing: () => [K('Left stick'), 'Hold it where you want to go'], bounce: () => [K(P('A')), 'As you land: higher'], lean: () => [K('Left stick'), 'Walk against a capstan, and the floor turns'], float: () => [K(P('A')), 'Hold it, and you float'], kick: () => [K(P('A')), 'Again, in the water: a kick'], drift: () => [K('Left stick'), 'From side to side'], swift: () => [K('Left stick'), 'Forward: faster'], outof: () => [K(P('A')), 'Jump out of it'], bubbles: () => [K('Left stick'), 'Into the bubbles: they lift you'], onwards: () => [K('Left stick'), 'Onwards, wherever the yellow goes: your boots hold'], bootsoff: () => [K(P('A')), 'Twice: your boots let go'], lookout: () => [K('Right stick'), 'Look about'], getoff: () => [K(P('X')), 'Get off, wherever it stops'], belt: () => [K('Left stick'), 'The belt runs too: walk with it, or harder against it'], lever: () => [K('Left stick'), 'Run into the lever: belts turn round, yellow and teal change places'] },
  touch: { walk: () => [null, 'Walk'], look: () => [I('drag'), 'Look'], jump: () => [null, 'Jump'], menu: () => [null, 'Menu'], map: () => [null, 'Map'], board: () => [null, 'Tap to ride'], hook: () => [null, 'Tap to hook on'], brake: () => [null, 'Pull back to brake'], letgo: () => [null, 'Let go'], sprint: () => [null, 'Pull far out: sprint'], glide: () => [I('jump'), 'Jump, then once more in the air'], kiteup: () => [I('kite'), 'Jump, and again in the air'], dive: () => [null, 'Forward to dive'], climb: () => [null, 'Back to climb'], fold: () => [null, 'Fold it'], skate: () => [null, 'Push to skate'], halt: () => [null, 'Pull back to stop'], leap: () => [null, 'Jump over grey ice'], sledge: () => [null, 'Tap to ride'], steer: () => [null, 'Lean to steer'], slide: () => [null, 'Push once, and slide'], vine: () => [null, 'Run at the vine'], swing: () => [null, 'Hold it where you want to go'], bounce: () => [null, 'As you land: higher'], lean: () => [null, 'Walk against a capstan'], float: () => [null, 'Hold it: you float'], kick: () => [null, 'Tap again: a kick'], drift: () => [null, 'From side to side'], swift: () => [null, 'Forward: faster'], outof: () => [null, 'Jump out of it'], bubbles: () => [null, 'Into the bubbles: up!'], onwards: () => [null, 'Onwards: your boots hold'], bootsoff: () => [null, 'Twice: they let go'], lookout: () => [I('drag'), 'Look about'], getoff: () => [null, 'Get off where it stops'], belt: () => [null, 'With the belt, or against it'], lever: () => [null, 'Run into the lever'] },   // these stand beside the thumb they are for
};

export function createHints(kit) {
  const { G, nav } = kit; P = (n) => G.input.button(n); const el = h('div.hints', { role: 'status', hidden: true }); let stop = null, want = [];
  const boards = () => !!G.player?.board?.on || kit.root.classList.contains('boards');      // the button to ride is there: js/ui/touch.js
  const draw = () => { const how = HOW[nav.device] || HOW.keyboard; el.classList.toggle('thumbs', nav.device === 'touch'); clear(el, want.map((id) => { const v = how[id]?.(); return v && h('div.hint', { 'data-id': id }, v[0] && h('span.keys', v[0]), v[1]); })); };
  new MutationObserver(() => { if (!el.hidden) draw(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-device'] });
  /** Show these lines until each is done(), for at most `secs` of walking about. Time spent in scenes and menus does not count, and nor does time away from where they help (here). */
  function show(ids, done, secs, here) {
    stop?.(); want = [...ids]; el.hidden = false; el.classList.remove('out'); draw(); let t = 0, gone = -1;
    stop = every((dt) => {
      if (gone >= 0) { if ((gone += dt) > 0.6) { el.hidden = true; stop = null; return false; } return true; }
      if (G.busy || nav.open_) return true; if (here) { el.hidden = !here(); if (el.hidden) return true; } t += dt;
      const left = want.filter((id) => !(t > 1.2 && done[id]?.())); if (left.length !== want.length) { want = left; draw(); }
      if (!want.length || t > secs) { gone = 0; el.classList.add('out'); } return true;
    });
  }
  /** You wake looking at the sea, and the errand is up the hill behind you. The view swings round to it once, gently; a thumb that turns it, or a first step, has the last word. */
  function turnTo(goal, moved) {
    const p = G.player.pos, c = G.cam; if (!goal || calm()) return; const a = c.yaw, d = Math.atan2(p.x - goal.x, p.z - goal.z) - a, by = Math.atan2(Math.sin(d), Math.cos(d)); let t = 0, was = a;
    every((dt) => { if (G.busy || Math.abs(c.yaw - was) > 0.01) return false; t = Math.min(1, t + dt / 1.7); c.yaw = was = a + by * t * t * (3 - 2 * t); moved(was); return t < 1; });
  }
  return {
    el,
    controls() {
      const p = G.player, c = G.cam; if (!p || !c) return; const x = p.pos.x, z = p.pos.z; let yaw = c.yaw, jumped = false; turnTo(G.story?.objective?.().target, (y) => { yaw = y; });
      kit.mapped = false; show(['walk', 'look', 'jump', 'menu', 'map'], { map: () => kit.mapped, walk: () => Math.hypot(p.pos.x - x, p.pos.z - z) > 5, look: () => Math.abs(c.yaw - yaw) > 0.7, jump: () => (jumped ||= !p.grounded && p.vel.y > 0) }, 22);
    },
    /** A controller has been plugged in on the way: what is where. */
    pad() { if (G.player && G.input.free) show(['walk', 'look', 'jump', 'act', 'map', 'menu', 'zoom'], {}, 12); },
    /** The first soft sand after you have been given a board. */
    board() { let rode = false; show(['board'], { board: () => (rode ||= !!G.player?.board?.on) }, 30, boards); },
    /** The first wire you could catch; and once you hang on it, what your hands can do there. */
    hook() { const k = () => G.player?.wire; show(['hook'], { hook: () => !!k()?.on }, 30); let t = 0; every((dt) => { if (k()?.on) { let off = false; show(['brake', 'letgo'], { brake: () => (off ||= !k()?.on), letgo: () => (off ||= !k()?.on) }, 9); return false; } return (t += dt) < 120; }); },
    /** The storm kite: how it opens, and once it is open for the first time, what the hands do. Each line goes once it has been done. */
    kiteup() { show(['kiteup'], { kiteup: () => !!G.player?.kite?.on }, 40); },
    kite() { const k = () => G.player?.kite; let a = 0, b = 0; show(['dive', 'climb', 'fold'], { dive: () => !k()?.on || (k().dive > 0.6 ? ++a : a) > 12, climb: () => !k()?.on || (k().lift > 0.25 && !k().road ? ++b : b) > 12, fold: () => !k()?.on }, 16); },
    /** On skates for the first time: how to get going and how to stop. leap: the first time a grey pool is close. */
    skate() { const k = () => G.player?.skates; let a = 0, b = 0; show(['skate', 'halt'], { skate: () => (k()?.speed > 6 ? ++a : a) > 25, halt: () => (k()?.on && k().brake > 0.4 ? ++b : b) > 6 }, 20, () => !!k()?.on); },
    leap() { const k = () => G.player?.skates; let up = false; show(['leap'], { leap: () => (up ||= !k()?.on || !!k().air) }, 9); },
    /** The first slope with a sledge under your arm (ride), the first time you sit on it (sledge), and the first polished floor (slide). */
    ride() { let rode = false; show(['sledge'], { sledge: () => (rode ||= !!G.player?.board?.on) }, 30, boards); },
    sledge() { const b = () => G.player?.board; let a = 0, c = 0; show(['steer', 'brake'], { steer: () => !b()?.on || (Math.abs(b().lean || 0) > 0.3 ? ++a : a) > 12, brake: () => !b()?.on || (b().brake > 0.3 ? ++c : c) > 6 }, 14); },
    slide() { const from = kit.slid || 0; show(['slide'], { slide: () => (kit.slid || 0) > from + 1 || !kit.byHall?.() }, 25); },
    /** The first vine off the edge of a branch (vine); on it for the first time, what the hands do (swing); the first cap that throws you up (bounce); the first floor that turns (lean). */
    vine() { show(['vine'], { vine: () => !!G.player?.vines?.on }, 14); },
    swing() { const on = () => G.player?.vines?.on; let a = 0, off = 0; show(['swing', 'letgo'], { swing: () => (on() && Math.hypot(G.input.move?.x || 0, G.input.move?.y || 0) > 0.4 ? ++a : a) > 70, letgo: () => (on() ? 0 : ++off) > 40 }, 14); },
    bounce() { let n = 0; const off = G.bus.on('cap', () => n++); show(['bounce'], { bounce: () => n > 2 && (off?.(), true) }, 9); },
    lean() { let turned = 0; const off = G.bus.on('ring', ({ what }) => { if (what === 'push') turned++; }); show(['lean'], { lean: () => (turned || !G.rings?.on) && (off?.(), true) }, 24); },
    /** At the bottom of the sea: the first floating jump and the kick in the middle of it (float), the first current (stream), the first column of bubbles close by (bubbles). */
    float() { const p = G.player; let a = 0, kicked = false; const off = G.bus.on('kick', () => { kicked = true; }); show(['float', 'kick'], { float: () => (!p.grounded && G.input.jumpHeld ? ++a : a) > 45, kick: () => kicked && (off?.(), true) }, 14, () => p.deep?.here && !p.deep.dry && !p.deep.on && !G.race?.on); },
    stream() { const p = G.player, on = () => p.deep?.on; let a = 0, b = 0; show(['drift', 'swift', 'outof'], { drift: () => !on() || (Math.abs(G.input.move?.x || 0) > 0.4 ? ++a : a) > 25, swift: () => !on() || ((G.input.move?.y || 0) > 0.5 ? ++b : b) > 25, outof: () => !on() }, 10, () => !G.race?.on); },
    bubbles() { show(['bubbles'], { bubbles: () => !!G.player?.deep?.lifting }, 9, () => !G.race?.on); },
    /** In the Mint: on a yellow way for the first time (boots), on the train (train), on a belt (belt), beside a lever (lever). */
    boots() { const b = () => G.player?.boots; let a = 0; show(['onwards', 'bootsoff'], { onwards: () => (b()?.on && b().speed > 3 ? ++a : a) > 90, bootsoff: () => !b()?.on }, 12, () => !!b()?.on && !G.race?.on); },
    train() { const c = G.cam, yaw = c?.yaw || 0; let a = 0; show(['lookout', 'getoff'], { lookout: () => Math.abs((c?.yaw || 0) - yaw) > 0.9 && ++a > 20, getoff: () => !G.ride?.on }, 12, () => !!G.ride?.on); },
    belt() { show(['belt'], {}, 7, () => !!G.halls?.on); },
    lever() { let over = false; const off = G.bus.on('hall:lever', () => { over = true; }); show(['lever'], { lever: () => over && (off?.(), true) }, 10, () => !!G.halls?.on); },
    /** After half a minute of running about: there is something faster. Once in a journey. */
    sprint() { let ran = 0, fast = false; every((dt) => { const p = G.player, s = G.state; if (!p || !s) return true; if (p.sprinting) s.sprinted = true; if (s.sprinted) return false; if (G.busy || !G.input.free || stop || p.deep?.here || !p.grounded || Math.hypot(p.vel.x, p.vel.z) < 5) return true; if ((ran += dt) < 30) return true; s.sprinted = true; show(['sprint'], { sprint: () => (fast ||= !!p.sprinting) }, 14); return false; }); },
    glide() { const p = G.player; let flown = false; if (p) show(['glide'], { glide: () => (flown ||= p.gliding) }, 40); },
  };
}
