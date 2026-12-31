// What you see while walking: the errand slip, party vials, sea chart, place names and the interact prompt.
import { h, clear, torn, quick, every, clamp } from './dom.js';
import { icon } from './icons.js';
import { createChart } from './chart.js';
import { createRun } from './run.js';
import { createSky } from './sky-hud.js';
import { createIce } from './ice-hud.js';
import { createLeaf } from './leaf-hud.js';
import { createDeepHud } from './deep-hud.js';
import { createMintHud } from './mint-hud.js';
import { view, pt } from '../core/view.js';
import { turnButton } from './turn.js';
import { mender } from './place.js';
import { OMENS } from '../data/omens.js';
export function createHud(kit) {
  const { G } = kit;
  const slip = h('button.slip.cut', { hidden: true, tabindex: '-1' }), vials = h('div.vials', { 'aria-hidden': true });
  const maps = createChart(kit), chart = maps.corner, run = createRun(kit), sky = createSky(kit), ice = createIce(kit), leaf = createLeaf(kit), deep = createDeepHud(kit), mint = createMintHud(kit);
  // asked for the slipboard where it cannot run: say so, or the key seems broken
  let sorry = -9e9; G.bus?.on?.('board', ({ why } = {}) => { const t = performance.now(); if (why !== 'nosand' || t - sorry < 4500) return; sorry = t; G.ui?.toast(...(G.world?.sledge ? ['A sledge only goes down. Find a slope with snow on it.', { icon: 'sledge' }] : ['The slipboard only runs on soft sand.', { icon: 'board' }])); });
  const menuBtn = h('button.iconbtn.cut', { 'aria-label': 'Open the menu', style: { 'pointer-events': 'auto' }, tabindex: '-1', svg: icon('menu') }); quick(menuBtn, () => { G.input?.tap?.('menu'); G.bus?.emit('ui:menu'); });
  const banner = h('div.banner', { role: 'status' }, h('span')), more = h('div.pull', { 'aria-hidden': true }), prompt = quick(h('button.prompt.cut', { hidden: true, tabindex: '-1' }), () => { G.input?.tap?.('interact'); G.bus?.emit('ui:press'); });
  const boardKey = h('div.boardkey', { 'aria-hidden': true }, h('span.key'), h('span.ride', 'Ride'), h('span.off', 'Get off'));   // for hands on keys or a pad; thumbs have a button of their own (touch.js, which also says what there is to ride)
  kit.ride = (kind, R) => { boardKey.children[1].textContent = R.on; boardKey.children[2].textContent = R.off; };
  const el = h('div.hud.off', run.rush, ice.el, leaf.el, deep.el, mint.el, h('div.tl', run.el, mint.sign, sky.el, slip, vials, banner), menuBtn, h('div.tr', chart, turnButton(kit)), run.count, boardKey, prompt); menuBtn.classList.add('menubtn');
  banner.firstChild.style.clipPath = torn('lrb', 5, 12, 4);
  // the corner chart opens the map. A tap, not a press: a swipe that happens to start on it still turns the camera
  let at = null; const open = () => { at = null; kit.mapped = true; G.openMenu?.('map'); };
  chart.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });
  chart.addEventListener('pointerdown', (e) => { chart.setPointerCapture?.(e.pointerId); at = [...pt(e), 0, e.pointerId]; });
  chart.addEventListener('pointermove', (e) => { if (!at || at[3] !== e.pointerId) return; const [x, y] = pt(e), v = G.input?.virtual; at[2] += Math.hypot(x - at[0], y - at[1]); if (v && at[2] > 10) { v.lookX += x - at[0]; v.lookY += y - at[1]; } at[0] = x; at[1] = y; });
  chart.addEventListener('pointerup', (e) => { if (at?.[3] === e.pointerId && at[2] <= 10) open(); at = null; }); chart.addEventListener('pointercancel', () => { at = null; });
  chart.addEventListener('click', (e) => { if (!e.pointerType) open(); });       // a screen reader's press has no finger in it

  // The way: an arrow lying on the ground beside the hero, pointing at the errand for as long as its slip is out, and only while you are not already facing it.
  const way = h('div.way', { 'aria-hidden': true, svg: '<svg viewBox="-20 -20 40 40"><path d="M0-17 15 9 0 2.500-15 9Z" fill="#f4fffb" stroke="#16202b" stroke-width="7" stroke-linejoin="round"/><path d="M0-17 15 9 0 2.500-15 9Z" fill="#c8402f" stroke="#f4fffb" stroke-width="2.500" stroke-linejoin="round"/></svg>' }); el.prepend(way); let goal = null, va = null, vb = null;
  function point() {
    const p = G.player?.pos, c = G.camera, turnTo = goal && p ? Math.atan2(p.x - goal.x, p.z - goal.z) - (G.cam?.yaw ?? 0) : 0, d = goal && p ? Math.hypot(goal.x - p.x, goal.z - p.z) : 0, off = Math.abs(Math.atan2(Math.sin(turnTo), Math.cos(turnTo)));
    const on = d > 8 && !run.on && off > (way.classList.contains('on') ? 0.4 : 0.55) && !slip.hidden && !slip.classList.contains('tucked') && !G.busy && !G.cam?.shot; way.classList.toggle('on', on); if (!on) return;
    va ||= p.clone(); vb ||= p.clone(); const x = (goal.x - p.x) / d, z = (goal.z - p.z) / d; va.set(p.x + x * 1.7, p.y + 0.04, p.z + z * 1.7).project(c); vb.set(p.x + x * 2.2, p.y + 0.04, p.z + z * 2.2).project(c); if (va.z > 1 || vb.z > 1) return void way.classList.remove('on');
    const X = (va.x + 1) * view.w / 2, Y = (1 - va.y) * view.h / 2, dx = (vb.x - va.x) * view.w, dy = (va.y - vb.y) * view.h; way.style.transform = `translate(${clamp(X, 26, view.w - 26).toFixed(1)}px,${clamp(Y, 26, view.h - 22).toFixed(1)}px) scaleY(.62) rotate(${Math.atan2(dx, -dy / 0.62).toFixed(3)}rad)`;
  }
  // Somebody bold has seen you and is about to come: a warning over the nearest one's head, or at the edge of the picture on the side it comes from.
  const beware = h('div.beware', { 'aria-hidden': true, svg: '<svg viewBox="-22 -22 44 44"><path d="M0-17 19 15H-19Z" fill="#c8402f" stroke="#16202b" stroke-width="8" stroke-linejoin="round"/><path d="M0-17 19 15H-19Z" fill="#c8402f" stroke="#f4fffb" stroke-width="3" stroke-linejoin="round"/><path d="M-3.200-7.500H3.200L1.900 5H-1.900ZM-2.600 7.500H2.600V12.200H-2.600Z" fill="#fff"/></svg>' }); el.prepend(beware); let vc = null;
  function warn() {
    const p = G.player?.pos, c = G.camera; let w = null, d = 99; if (p && !G.busy) for (const q of G.wilds?.list || []) { if (!q.hunt) continue; const o = q.model.root.position, r = Math.hypot(o.x - p.x, o.z - p.z); if (r < d) { d = r; w = q; } }
    beware.classList.toggle('on', !!w); if (!w) return; const o = w.model.root.position; vc = (vc || p.clone()).set(o.x, o.y + (w.model.height || 1) + 0.3, o.z).project(c);
    const back = vc.z > 1, X = ((back ? -vc.x : vc.x) + 1) * view.w / 2, Y = back ? view.h : (1 - vc.y) * view.h / 2 - 48 /* clear of the symbols: tag() */; beware.style.transform = `translate(${clamp(X, 30, view.w - 30).toFixed(1)}px,${clamp(Y, 30, view.h * 0.86).toFixed(1)}px)`;
  }
  /** How strong a wild omen is and what it is made of, over its head, once it is close enough to matter. */
  const NEAR = 17, tags = new Map(), tagbox = h('div.wildtags', { 'aria-hidden': true }); el.prepend(tagbox);
  function tag() {
    const p = G.player?.pos, list = p && !G.busy ? G.wilds?.list || [] : []; for (const [w, t] of tags) if (!list.includes(w)) { t.remove(); tags.delete(w); }
    for (const w of list) {
      const o = w.model.root.position, d = Math.hypot(o.x - p.x, o.z - p.z); let t = tags.get(w); const near = w.mon.rare ? 40 : NEAR; if (!t) { if (d > near) continue; tags.set(w, (t = h('div.asps', w.mon.rare && h('span.lit', { svg: icon('star') }), h('b', `Lv ${w.mon.level}`), OMENS[w.id].aspects.map((a) => kit.aspect(a))))); tagbox.append(t); }
      vc = (vc || p.clone()).set(o.x, o.y + (w.model.height || 1) + 0.3, o.z).project(G.camera); const on = d < near && vc.z < 1 && !(G.world.deep && (G.world.within(o) || 0) !== (G.world.within(p) || 0) /* outside the bell you sit in */); t.classList.toggle('on', on); if (on) t.style.transform = `translate(${((vc.x + 1) * view.w / 2).toFixed(1)}px,${((1 - vc.y) * view.h / 2).toFixed(1)}px) translate(-50%,-100%)`;
    }
  }
  let obj = '', ask = null, woke = null, zone = '', last = 0, away = null;
  const key = () => (kit.nav.device === 'touch' ? h('span.key', { svg: icon('interact') }) : h('span.key', kit.nav.device === 'gamepad' ? G.input.button('X') : 'E'));
  // A prompt is a few words. Beside one of the mirrors (js/core/mirrors.js) it carries a small dial as well: the glass seen from above, up being the way you look, turning as the glass turns.
  const dial = h('span.dial', { 'aria-hidden': true, svg: '<svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="16" fill="#16202b"/><circle cx="18" cy="18" r="12.500" fill="#cdebe5"/><g class="ticks" stroke="#16202b" stroke-width="1.600"></g><g class="hand"><path d="M5.800 16.200H30.200V19.800H5.800Z" fill="#c8402f" stroke="#16202b" stroke-width="1.400"/><path d="M8 16.900H28V17.900H8Z" fill="#ffb9a8"/></g></svg>' }), hand = dial.querySelector('.hand'), ticks = dial.querySelector('.ticks'), MIRROR = 'Turn the mirror'; let glass = null;
  const nearest = () => { const p = G.player?.pos; let best = null, d = 6; if (p) for (const m of G.world?.mirrors || []) { const q = Math.hypot(m.x - p.x, m.z - p.z); if (q < d) { d = q; best = m; } } return best; };
  /** Beside a singing stone, the sign that is cut in it; and before the ring is awake, what it will do. */
  const STONE = 'Touch the stone'; let cut = null; const stoneBy = () => (G.player && G.singers?.near(G.player.pos)) || null;
  const drawPrompt = () => { prompt.hidden = !ask; glass = ask === MIRROR ? nearest() : null; if (!ask) return; if (ask === STONE) { const q = stoneBy(); cut = q?.stone; if (q) return void clear(prompt, key(), ...said(G.singers.on === q.set.w.id ? ask : ask + '. It sings you a tune'), sky.sign(q.stone, q.i)); } if (ask === WHEEL) { level = G.here?.water ?? 0; return void clear(prompt, key(), ...said(`${ask}. The water goes ${level > 0.5 ? 'down' : 'up'}`), tank(level)); } if (ask === VALVE) { const w = deep.wheel(); if (w) return void clear(prompt, key(), ...said(`${ask}. ${w[0]}`), ...w[1]); } if (glass) { const n = Math.round(180 / glass.step); ticks.innerHTML = Array.from({ length: n * 2 }, (_, i) => `<path d="M31.200 18H28.400" transform="rotate(${i * glass.step} 18 18)"/>`).join(''); swing(); } clear(prompt, key(), ...said(ask), glass && dial); };
  /** Beside a sluice wheel, a gauge of the whole fen: how high the water stands, and which way it will go. */
  const VALVE = 'Turn this wheel', WHEEL = 'Turn the wheel'; let level = 0; const tank = (k) => h('span.dial.tank' + (k > 0.5 ? '.high' : ''), { 'aria-hidden': true, svg: '<svg viewBox="0 0 36 36"><path d="M4 2H32V34H4Z" fill="#16202b"/><path d="M7 5H29V31H7Z" fill="#f3e6c8"/><g class="water"><path d="M7 12C10 9.500 13 9.500 16 12S25 14.500 29 12V44H7Z" fill="#2f8fc4"/><path d="M7 12C10 9.500 13 9.500 16 12S25 14.500 29 12" fill="none" stroke="#dff3ee" stroke-width="1.800"/></g><path d="M7 11h5M7 18h4M7 25h5" stroke="#16202b" stroke-width="1.700"/><path class="go" d="M21 10 27.500 18H23.600V26H18.400V18H14.500Z" fill="#c8402f" stroke="#fff" stroke-width="1.700" stroke-linejoin="round"/></svg>' });
  /** A prompt may add a word about what somebody does: 'Talk to Noor. She mends omens' stands in two lines. */
  const said = (t) => { const i = t.replace(/\b(Mrs?|Dr)\. /g, '$1--').indexOf('. '); return i < 0 ? [t] : [h('span', t.slice(0, i), h('small', t.slice(i + 2)))]; };
  /** Every frame, while a mirror is in reach. */
  function swing() { if (!glass) return; const a = G.cam?.yaw || 0, deg = (v) => `rotate(${(v * 57.2958).toFixed(1)}deg)`; hand.style.transform = deg(a - (glass.shown ?? glass.ry0 + glass.turns * glass.step / 57.2958)); ticks.style.transform = deg(a - glass.ry0); }
  const drawKey = () => { boardKey.firstChild.textContent = kit.nav.device === 'gamepad' ? G.input.button('LB') : 'B'; }; drawKey();
  new MutationObserver(() => { drawPrompt(); drawKey(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-device'] });

  // Quiet while nothing needs you. The errand slides out when it changes, when you arrive somewhere, when you stand and wonder, or when you pull it; walking tucks it
  // away again with its diamond showing. How to go about it is written underneath for the first seconds of a new errand, and whenever you press the slip. The vials are only there while somebody is hurt.
  let sore = 0, nursed = 1e9; const NAG = 300;      // seconds on foot with omens in a bad way; and since anybody last said who mends them
  let stay = 9, read = 0, idle = 0, tick = 0, atX = 0, atZ = 0; const tuck = (v) => { if (v && !slip.classList.contains('tucked')) tell(false); slip.classList.toggle('tucked', v); };
  const tell = (v) => { slip.classList.toggle('how', v); read = v ? 8 : 0; };
  quick(slip, () => { const wish = !slip.classList.contains('how'); stay = wish ? 9 : 0; idle = 0; tuck(!wish); tell(wish); kit.sfx('ui_move', { vol: 0.5 }); });
  every((dt) => {
    if ((tick += dt) < 0.15) return true; const d = tick, p = G.player?.pos; tick = 0; if (!p || G.busy || el.classList.contains('off') || kit.nav.open_) return true;
    const going = Math.hypot(p.x - atX, p.z - atZ) / d > 0.5; atX = p.x; atZ = p.z; idle = going ? 0 : idle + d; if (read > 0 && (read -= d) <= 0) tell(false); if (going) stay -= d; else if (idle > 4.5) stay = Math.max(stay, 2.5);
    nursed += d; const m = run.on ? null : mender(G); sore = m?.hurt ? sore + d : 0; if (sore > 2.5 && nursed > NAG && Math.hypot(m.pos.x - p.x, m.pos.z - p.z) > 9) { nursed = 0; G.ui?.toast(m.say, { icon: 'mend', secs: 7 }); }
    tuck(stay <= 0); vials.classList.toggle('well', !(G.state?.party || []).some((m) => m.hp < m.stats.vigor || m.status)); return true;
  });
  return {
    el, maps,
    setObjective(o) { const t = typeof o === 'string' ? o : o?.text || '', how = (o?.how || '').split(' | ')[0]; if (t === obj) return; obj = t; slip.hidden = !t; stay = 14; tuck(false); tell(true); clear(slip, h('span', t, how && h('small', how)), more); slip.setAttribute('aria-label', `Your errand: ${t}. ${how}`); slip.classList.remove('fresh'); void slip.offsetWidth; slip.classList.add('fresh'); },
    setZone(name) { if (!name || name === zone) return; zone = name; stay = Math.max(stay, 5); banner.firstChild.textContent = name; banner.classList.toggle('sea', /wrack|water|shore|bay|sound|cave|beach|strand|reach|sea bed|landing|eelgate|reeds|fen|drain|chapel|rink|long white/i.test(name)); banner.classList.remove('show'); void banner.offsetWidth; banner.classList.add('show'); let t = 0; every((dt) => (name !== zone ? false : (t += dt) > 3.4 ? (banner.classList.remove('show'), false) : true)); },   // taken down by hand: with reduced motion there is no animation to end it
    prompt(t) { if (t === 'Hook on') t = null; /* the hook has a button, and a key, of its own: touch.js */ if (t === ask && (t !== MIRROR || glass === nearest()) && (t !== WHEEL || level === (G.here?.water ?? 0)) && (t !== STONE || (cut === stoneBy()?.stone && woke === G.singers?.on))) return; woke = G.singers?.on; ask = t; drawPrompt(); kit.touch?.lit(!!t); },
    /** The clock of a race, or the count of hoops: see run.js. null puts it away. */
    race: (r) => run.set(r),
    setParty(party = []) { clear(vials, party.map((m) => { const k = m.hp / m.stats.vigor; return h('i' + (k <= 0 ? '.out' : k < 0.25 ? '.low' : ''), { style: { '--v': k } }); })); },
    /** Call every frame if you like: it redraws ten times a second at most, and remembers where you have been. seen: { objective:{x,z}|null, entities:story.entities, wilds:[{x,z}] } or a plain
     *  list [{x,z,kind:'story'|'ask'|'errand'|'omen'|'chest'}]. Chests and stones show only once you are close enough to have spotted them. */
    minimap(pos, heading, seen) {
      const t = performance.now(); if (t - last < 100 || el.classList.contains('off') || !pos) return; last = t; chart.style.visibility = G.region?.uncharted ? 'hidden' : ''; if (G.region?.uncharted) return;
      let list = seen || []; maps.visit(pos);
      away ||= every((dt) => { if (!el.classList.contains('off') && !kit.nav.open_) { maps.spin(); point(); tag(); warn(); swing(); run.frame(dt); sky.frame(dt); ice.frame(dt); leaf.frame(dt); deep.frame(dt); mint.frame(dt); } return true; });       // the picture turns with the camera every frame; it is only drawn again here
      if (!Array.isArray(list)) {
        list = (seen.wilds || []).map((w) => ({ x: w.x, y: w.y, z: w.z, kind: 'omen' }));
        for (const e of seen.entities || []) { if (e.kind === 'trigger' || !e.visible() || !e.pos) continue; const near = Math.hypot(e.pos.x - pos.x, e.pos.z - pos.z) < 26, m = typeof e.marker === 'function' ? e.marker() : null, k = m || (near && !e.done() && (e.kind === 'chest' || e.kind === 'stone') ? e.kind : null); if (k) list.push({ x: e.pos.x, y: e.pos.y, z: e.pos.z, kind: k }); }
        { const m = mender(G); if (m && !m.mark) list.push({ x: m.pos.x, y: m.pos.y, z: m.pos.z, kind: 'heal', urgent: m.hurt }); }      // while somebody is hurt, its point stays on the rim and says which way
        goal = seen.objective || null; if (seen.objective && !list.some((m) => m.kind === 'story')) list.push({ x: seen.objective.x, z: seen.objective.z, y: seen.objective.y, kind: 'story' });
      }
      maps.drawCorner(pos, heading, list);
    },
    show(v) { el.classList.toggle('off', !v); kit.touch?.show(v); },
  };
}
