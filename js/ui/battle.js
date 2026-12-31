// Battle interface: plates, moves, tellings, switching, the satchel, and the chime.
//   open({mine:{party,active?}|mon, foe, kind}) close() commands(battle)->action  message(text)->Promise  hp(side,hp,max)->Promise
//   refresh(side,mon,aspects?) status(side,id) telling(side,mode|null) floater(text,worldPos,kind) chooseSwitch(party,must)->index|null
//   chimeGame(difficulty, chime id)->0..1   xp(frac)->Promise   chimeResult(rings,caught)
//   floater kinds: 'hit' 'crit' 'heal' 'weak' 'word'
import { h, clear, every, tween, clamp } from './dom.js';
import { view } from '../core/view.js';
import { icon, aspectIcon, ASPECT_INK } from './icons.js';
import { ASPECTS, effectiveness } from '../data/aspects.js';
import { MOVES, OATH } from '../data/moves.js';
import { OMENS, displayName, xpProgress } from '../data/omens.js';
import { ITEMS } from '../data/items.js';
import { BOSSES } from '../data/foes.js';
import { STATUS, WEATHER } from '../data/conditions.js';
import { createChimeGame } from './chime.js';

export function createBattleUI(kit) {
  const { G, root, nav, pics } = kit, speed = () => (kit.setting('battleSpeed', 1) === 2 ? 1.9 : 1);
  const plates = {}, el = h('div.battle', { hidden: true }), msg = h('div.msg.cut.night', { hidden: true, role: 'status' }), float = h('div.floats', { 'aria-hidden': true });
  let refit = null, kind = 'wild', parties = { mine: [], foe: [] }, cmdEl = null, told = { mine: null, foe: null };
  for (const side of ['foe', 'mine']) {
    const p = (plates[side] = { nm: h('span.nm'), lv: h('span.lv'), tube: kit.tube(1), num: h('span.num'), asp: h('span.asps'), st: h('span'), line: h('span.lineup'), xp: side === 'mine' ? kit.tube(0, 'xp') : null, hp: 1, max: 1 });
    p.el = h('div.plate.cut.' + side, { hidden: true }, h('div.l1', p.nm, p.num), p.tube, p.xp, h('div.l3', p.asp, p.st, p.line, p.lv)); el.append(p.el); // slim strip; .l3 hangs below it with no paper behind
  }
  el.append(float, msg);
  // the phone was turned over: the panel has a new height, and the camera has a new space to fill
  let wide = view.w > view.h; addEventListener('resize', () => { const now = view.w > view.h, over = now !== wide; wide = now; if (el.hidden) return; for (const side in plates) fit(plates[side]); if (cmdEl) refit?.(); const d = G.battles?.director; if (!d?.shot) return; if (over) every(() => { if (!el.hidden) { if (cmdEl) refit?.(); G.battles.again?.(); } return false; }); else d.measure(d.shot.ui); });

  /** A boss in two parts has a mark for each on its plate; the first goes out when it gets up again, and the name it had is wiped away to make room for the one it has now. */
  const parts = (side) => (side === 'foe' && kind === 'boss' && BOSSES[plates.foe.id]?.rise ? 2 : 1);
  function rename(p, name) { const old = p.name; p.name = name; if (!old || old === name || p.el.hidden) return void clear(p.nm, name); p.part = 2; clear(p.nm, h('span.was', { 'aria-hidden': true }, old), h('span.is', name)); p.el.classList.remove('risen'); void p.el.offsetWidth; p.el.classList.add('risen'); }
  const lineup = (side) => clear(plates[side].line, parts(side) > 1 ? [0, 1].map((i) => h('i.part' + (i < plates.foe.part - 1 ? '.out' : ''))) : parties[side].length > 1 ? parties[side].map((m) => h('i' + (m.hp > 0 ? '' : '.out'))) : []);
  /** The number of its vigor stands right behind the name: a long name on a narrow plate is written smaller, never cut. */
  function fit(p) { p.nm.style.fontSize = ''; for (let s = parseFloat(getComputedStyle(p.nm).fontSize); s > 13 && p.nm.scrollWidth > p.nm.clientWidth; s--) p.nm.style.fontSize = s + 'px'; }
  function refresh(side, mon, aspects) {
    const p = plates[side]; if (!mon) return void (p.el.hidden = true); const max = mon.stats?.vigor ?? mon.max; p.el.hidden = false; p.hp = p.at = mon.hp; p.run = null; p.max = max;
    { const name = mon.stats ? displayName(mon) : mon.name || OMENS[mon.id].name; if (side === 'foe' && p.id === mon.id && parts(side) > 1) rename(p, name); else { p.id = mon.id; p.part = 1; p.name = name; p.el.classList.remove('risen'); clear(p.nm, name); } } clear(p.lv, mon.rare && h('span.lit', { svg: icon('star') }), `Lv ${mon.level}`); p.tube.set(mon.hp / max); clear(p.num, `${mon.hp}/${max}`); fit(p);
    clear(p.asp, (aspects || OMENS[mon.id].aspects).map((a) => kit.aspect(a))); status(side, mon.status); if (p.xp) p.xp.set(typeof mon.xp === 'number' && mon.stats ? xpProgress(mon) : mon.xp || 0); lineup(side);
  }
  function status(side, id) { const s = STATUS[id]; clear(plates[side].st, s ? h('span.inkstamp.st-' + id, h('i', { svg: icon(id), 'aria-hidden': true }), s.name) : ''); }
  function telling(side, mode) { told[side] = mode; plates[side].el.classList.toggle('bright', mode === 'bright'); plates[side].el.classList.toggle('dark', mode === 'dark'); }
  async function hp(side, to, max) {
    const p = plates[side], from = p.at, less = to < p.hp, run = (p.run = {}); p.hp = to; p.max = max || p.max; if (less) { p.el.classList.remove('hit'); void p.el.offsetWidth; p.el.classList.add('hit'); }
    await tween(clamp(Math.abs(to - from) / p.max, 0.15, 0.8) / speed(), (k) => { if (p.run !== run) return; /* a newer blow has the bar */ const v = (p.at = from + (to - from) * k); p.tube.set(v / p.max); clear(p.num, `${Math.round(v)}/${p.max}`); }); lineup(side);
  }

  /* ---- messages: move on by themselves, sooner if pressed ---- */
  let line = null;
  function message(text) {
    line?.(); if (text == null || text === '') { msg.hidden = true; return Promise.resolve(); }
    clear(msg, text); msg.hidden = false; const shut = nav.open({ el: msg, confirm: () => next(), key: (e) => { if (['Space', 'Enter', 'KeyE'].includes(e.code)) { if (!e.repeat) next(); return true; } return false; }, pad: (n) => { if (n === 'a') { next(); return true; } return false; } }, false);
    let next; return new Promise((ok) => { let t = 0, over = false; const hold = (0.75 + text.length * 0.026) / speed(); next = () => { if (over || t < 0.12) return; over = true; line = null; shut(); ok(); let q = 0; every((dt) => { if (!over || line) return false; if ((q += dt) > 0.35) { msg.hidden = true; return false; } return true; }); };
      line = () => { over = true; shut(); line = null; ok(); }; msg.onclick = next; every((dt) => { t += dt; if (over) return false; if (t > hold) { next(); return false; } return true; }); });
  }

  /* ---- choosing what to do ---- */
  // How a move will land on the omen in front of you: green and pointing up is good, red and pointing down is poor, a cross does nothing at all. The shapes say it without the colours.
  const EFF = (e, cls) => (cls === 's' ? null : e === 0 ? ['n', 'cross', 'No effect'] : e > 1 ? ['s', e > 2 ? 'up2' : 'up1', 'Strong'] : e < 1 ? ['w', 'down1', 'Weak'] : null);
  function commands(battle) {
    line?.(); msg.hidden = true;
    return new Promise((ok) => {
      const st = battle.state, me = st.mine.party[st.mine.active], them = st.foe.party[st.foe.active], can = battle.legal(), tells = can.tellings || []; let mode = null;
      const end = (a) => { shut(); cmdEl.remove(); cmdEl = null; ok(a); };
      const mvs = h('div.mvs'), desc = h('p.desc', { 'aria-hidden': true }), fit = () => cmdEl && root.style.setProperty('--cmdh', cmdEl.offsetHeight + 'px');   // the battle camera reads this to keep both omens above the bar
      const draw = () => clear(mvs, me.moves.map((s, slot) => {
        const base = MOVES[s.id], pv = battle.preview?.(slot, mode) || { aspect: base.aspect, cls: base.cls, eff: effectiveness(base.aspect, OMENS[them.id].aspects), usable: s.uses > 0 }, a = ASPECTS[pv.aspect], e = EFF(pv.eff, pv.cls);
        const b = h('button.mv.cut' + (e ? '.is-' + e[0] : ''), { disabled: !pv.usable, 'aria-label': `${pv.legend ? 'Legend Strike' : base.name}, ${a.name}, ${s.uses} of ${base.uses} uses left${e ? ', ' + e[2] : ''}`, style: { '--c': a.colour, '--on': ASPECT_INK[pv.aspect] ? '#16202b' : '#fff' }, svg: aspectIcon(pv.aspect), onclick: () => { kit.sfx('ui_ok'); end({ type: 'move', slot, ...(mode ? { telling: mode } : {}) }); } });
        b.append(h('span.t', h('b', pv.legend ? 'Legend Strike' : base.name), h('span', h('span.uses' + (s.uses <= 2 ? '.few' : ''), `${s.uses}/${base.uses}`), e ? h('span.eff.' + e[0], { svg: icon(e[1]) + e[2] }) : pv.cls === 's' ? h('span.odd', 'Support') : null)));
        for (const ev of ['focus', 'pointerenter']) b.addEventListener(ev, () => clear(desc, pv.why || (pv.legend ? (mode === 'dark' || st.mine.telling?.mode === 'dark' ? 'The true version of the legend. Hits, and leaves a mark.' : 'The hero’s version of the legend. Hits hardest of all.') : base.desc)));
        return b;
      }));
      const tell = h('div.telling', { 'data-pick': '', role: 'group', 'aria-label': 'Tell its legend' }, [['bright', 'b', 'Bright', 'Bright telling: hit harder'], ['dark', 'd', 'Dark', 'Dark telling: hold firm and drain']].map(([id, c, name, sub]) => h('button.cut.' + c, { 'aria-pressed': 'false', 'aria-label': sub, title: sub, disabled: !tells.includes(id), 'data-id': id, onclick: () => {
        mode = mode === id ? null : id; kit.sfx(mode ? 'telling_' + mode : 'ui_back', { vol: 0.5 }); tell.dataset.pick = mode || ''; cmdEl.classList.toggle('bright', mode === 'bright'); cmdEl.classList.toggle('dark', mode === 'dark'); for (const b of tell.children) b.setAttribute('aria-pressed', String(b.dataset.id === mode)); draw(); fit(); } }, h('span', { svg: icon(id) }), h('span', name))));
      if (!tells.length) tell.hidden = true;
      // the oath: it fills while the two of you fight; full, it is your turn whatever is going on; and while the light lasts, the one move that goes with it
      const w = can.oath, mv = w?.strike && MOVES[OATH.strike[me.id]], sub = w && (mv ? `${mv.name}. ${mv.desc}` : w.turns ? `The oath holds for ${w.turns} more ${w.turns > 1 ? 'turns' : 'turn'}` : w.ready ? 'Keep your promise. It’s your turn, no matter what' : `The bond is ${Math.round(w.fill * 100)} percent full`);
      const oath = w ? h('div.telling.vow' + (mv ? '.strikes' : w.ready ? '.ready' : ''), h('button.cut.o', { 'aria-label': `Oath: ${sub}`, title: sub, disabled: !mv && !w.ready, style: { '--f': (w.turns ? w.turns / OATH.turns : w.fill) * 100 + '%' }, onclick: () => { kit.sfx('ui_ok'); end(mv ? { type: 'move', slot: 'oath' } : { type: 'oath' }); } }, h('span', { svg: icon('star') }), h('span', mv ? 'Strike' : w.turns ? `${w.turns} left` : 'Oath'))) : null; if (oath) for (const ev of ['focus', 'pointerenter']) oath.firstChild.addEventListener(ev, () => clear(desc, sub));
      const util = (ic, name, on, act, sub) => h('button.btn.cut', { disabled: !on, onclick: act, 'aria-label': sub ? `${name}, ${sub[0]}` : name, title: sub ? `${name}: ${sub[0]}` : name }, h('span', { svg: icon(ic) }), h('span', name), sub && h('span.pips', { 'aria-hidden': true }, [1, 2, 3].map((k) => h('i' + (k <= sub[1] ? '.on' : '')))));
      const bag = st.mine.bag || {}, chimes = Object.keys(bag).filter((id) => ITEMS[id]?.kind === 'chime' && bag[id] > 0);
      // what an ordinary ring of each bell would do right now. Below a fifth it is only worth wearing the omen down further if there is something left to wear down
      const oddsOf = (id) => (can.chime && battle.chimeOdds ? battle.chimeOdds(0.7, id) : 0), chance = (o) => (o >= 0.75 ? ['it’s listening', 3] : o >= 0.45 ? ['fair odds', 2] : o >= 0.2 ? ['long odds', 1] : [them.hp > them.stats.vigor / 2 ? 'too strong yet' : 'slim odds', 0]);
      const utils = h('div.utils', util('swap', 'Switch', can.switches?.length, async () => { const i = await chooseSwitch(st.mine.party, false, st.mine.active); if (i != null) end({ type: 'switch', index: i }); }),
        util('satchel', 'Satchel', can.items?.length, () => satchel(st, can).then((a) => a && end(a))),
        kind === 'wild' ? util('chime', 'Chime', can.chime, async () => { let id = chimes[0]; if (chimes.length > 1) { const k = await G.ui.menu.pick('Which chime?', chimes.map((c) => { const r = G.ui.menu.itemRow(c, bag[c]), w = chance(oddsOf(c))[0]; r.querySelector('.sub')?.prepend(`${w[0].toUpperCase()}${w.slice(1)}. `); return r; })); if (k == null) return; id = chimes[k]; } end({ type: 'chime', id }); }, can.chime ? chance(Math.max(...chimes.map(oddsOf))) : ['none left', 0]) : null,
        kind === 'wild' ? util('flee', 'Flee', can.flee, () => end({ type: 'flee' })) : null);
      cmdEl = h('div.cmd' + (w?.turns ? '.sworn' : ''), { role: 'group', 'aria-label': `What should ${displayName(me)} do?` }, desc, mvs, h('div.tools', oath, tell, utils)); draw(); el.append(cmdEl);
      fit(); refit = fit;
      const shut = nav.open({ el: cmdEl, first: () => mvs.querySelector('button:not([disabled])') || utils.querySelector('button:not([disabled])'), key: (e) => { const b = mvs.children[+e.key - 1]; if (b && !b.disabled) { b.click(); return true; } if (e.code === 'KeyV' && oath) { oath.firstChild.click(); return true; } if (e.code === 'KeyB' && tells.length) { tell.children[0].click(); return true; } if (e.code === 'KeyN' && tells.length) { tell.children[1].click(); return true; } return false; }, pad: (n) => { if (n === 'y' && oath) { oath.firstChild.click(); return true; } if (n === 'l' && tells.includes('bright')) tell.children[0].click(); if (n === 'r' && tells.includes('dark')) tell.children[1].click(); return false; } });
    });
  }
  async function satchel(st, can) {
    const bag = st.mine.bag, ids = can.items.filter((id) => ITEMS[id]?.kind !== 'charm'); const k = await G.ui.menu.pick('Satchel', ids.map((id) => G.ui.menu.itemRow(id, bag[id])), ids.length ? 'Using something takes your turn.' : 'Nothing in here would help right now.'); if (k == null) return null;
    const id = ids[k], ok = [...can].filter((a) => a.type === 'item' && a.id === id).map((a) => a.index), rows = st.mine.party.map((m, i) => { const r = G.ui.menu.monRow(m); r.disabled = !ok.includes(i); return r; });
    const who = await G.ui.menu.pick(`${ITEMS[id].name}: who needs it?`, rows, ITEMS[id].desc); return who == null ? null : { type: 'item', id, index: who };
  }
  /** must: something fainted and has to be replaced, so there is no way out. */
  function chooseSwitch(party, must, active = -1) {
    return new Promise((ok) => {
      const cur = active >= 0 ? active : must ? -1 : party.findIndex((m) => m.hp > 0), end = (v) => { shut(); box.remove(); ok(v); };
      const rows = party.map((m, i) => { const r = G.ui.menu.monRow(m, { disabled: m.hp <= 0 || i === cur, onclick: () => { kit.sfx('ui_ok'); end(i); } }); return r; });
      const box = h('div.pickmon', { role: 'dialog', 'aria-label': 'Choose an omen' }, h('div.in.cut.ruled', h('h2', must ? 'Who steps up?' : 'Send in'), h('div.list.stack', rows), must ? h('span') : h('div.acts', h('button.btn.cut', { onclick: () => end(null) }, 'Cancel'))));
      root.insertBefore(box, root.lastChild); const shut = nav.open({ el: box, back: must ? undefined : () => end(null), first: () => rows.find((r) => !r.disabled) });
    });
  }

  /* ---- numbers that jump off the thing they happened to ---- */
  let vec = null;
  function floater(text, pos, type = 'hit') {
    let x = view.w / 2, y = view.h * 0.4;
    if (pos && G.camera) { vec ||= G.camera.position.clone(); vec.copy(pos).project(G.camera); x = (vec.x * 0.5 + 0.5) * view.w; y = (-vec.y * 0.5 + 0.5) * view.h; }
    const f = h('span.floater.' + type, text); float.append(f); const w = f.offsetWidth, dx = (float.childElementCount % 3) * 26 - 26, i = (float.childElementCount - 1) % 4, low = view.h < 320, top = low ? 62 : 104; x = clamp(x + dx - w / 2, 8 + w * 0.13, view.w - w * 1.13 - 8); y = clamp(y, top, view.h - (low ? 74 : 120)); y += y - i * 36 >= top ? i * -36 : i * 36; // several at once climb like a stack, or hang down from the top where there is no room to climb
    tween(0.95 / speed(), (k) => { const pop = k < 0.18 ? 0.5 + (k / 0.18) * 0.75 : Math.max(1, 1.25 - (k - 0.18) * 1.6); f.style.transform = `translate(${x}px,${y - k * 58}px) scale(${pop})`; f.style.opacity = k > 0.72 ? (1 - k) / 0.28 : 1; }, (k) => k).then(() => f.remove());
  }

  const chimeGame = createChimeGame(kit);   // ringing the chime: js/ui/chime.js

  const pickMon = (s) => (s?.party ? s.party[s.active ?? Math.max(0, s.party.findIndex((m) => m.hp > 0))] : s);
  return {
    el, plates,
    open({ mine, foe, kind: k = 'wild' }) { kind = k; parties = { mine: mine?.party || [], foe: k === 'wild' ? [] : foe?.party || [] }; told = { mine: null, foe: null }; plates.foe.id = null; el.hidden = false; for (const [s, v] of [['mine', mine], ['foe', foe]]) { telling(s, null); refresh(s, pickMon(v)); } },
    close() { line?.(); el.hidden = true; msg.hidden = true; clear(float); cmdEl?.remove(); cmdEl = null; },
    /** which side's plate to hide or show, for entrances */
    plate(side, on) { plates[side].el.hidden = !on; },
    refresh, status, telling, hp, message, commands, chooseSwitch, floater, chimeGame,
    xp: (to) => { const x = plates.mine.xp, from = +x.style.getPropertyValue('--v') || 0; return tween(0.7 / speed(), (k) => x.set(from + (to - from) * k)); },
    weather: (id) => (id && WEATHER[id] ? message(WEATHER[id].on) : Promise.resolve()), pics,
  };
}
