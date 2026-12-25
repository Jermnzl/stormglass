// Battle interface: plates, moves, tellings, switching, the satchel, and the chime.
//   open({mine:{party,active?}|mon, foe, kind}) close() commands(battle)->action  message(text)->Promise  hp(side,hp,max)->Promise
//   refresh(side,mon,aspects?) status(side,id) telling(side,mode|null) floater(text,worldPos,kind) chooseSwitch(party,must)->index|null
//   chimeGame(difficulty)->0..1   xp(frac)->Promise   chimeResult(rings,caught)
//   floater kinds: 'hit' 'crit' 'heal' 'weak' 'word'
import { h, clear, every, tween, clamp } from './dom.js';
import { view } from '../core/view.js';
import { icon, aspectIcon, ASPECT_INK } from './icons.js';
import { ASPECTS, effectiveness } from '../data/aspects.js';
import { MOVES } from '../data/moves.js';
import { OMENS, displayName, xpProgress } from '../data/omens.js';
import { ITEMS } from '../data/items.js';
import { STATUS, WEATHER } from '../data/conditions.js';

export function createBattleUI(kit) {
  const { G, root, nav, pics } = kit, speed = () => (kit.setting('battleSpeed', 1) === 2 ? 1.9 : 1);
  const plates = {}, el = h('div.battle', { hidden: true }), msg = h('div.msg.cut.night', { hidden: true, role: 'status' }), float = h('div.floats', { 'aria-hidden': true });
  let refit = null, kind = 'wild', parties = { mine: [], foe: [] }, cmdEl = null, told = { mine: null, foe: null };
  for (const side of ['foe', 'mine']) {
    const p = (plates[side] = { nm: h('span.nm'), lv: h('span.lv'), tube: kit.tube(1), num: h('span.num'), asp: h('span.asps'), st: h('span'), line: h('span.lineup'), xp: side === 'mine' ? kit.tube(0, 'xp') : null, hp: 1, max: 1 });
    p.el = h('div.plate.cut.' + side, { hidden: true }, h('div.l1', p.nm, p.lv), p.tube, p.xp, h('div.l3', p.asp, p.st, p.line, side === 'mine' ? p.num : null)); el.append(p.el); // slim strip; .l3 hangs below it with no paper behind
  }
  el.append(float, msg);
  // the phone was turned over: the panel has a new height, and the camera has a new space to fill
  let wide = view.w > view.h; addEventListener('resize', () => { const now = view.w > view.h, over = now !== wide; wide = now; if (el.hidden) return; if (cmdEl) refit?.(); const d = G.battles?.director; if (!d?.shot) return; if (over) every(() => { if (!el.hidden) { if (cmdEl) refit?.(); G.battles.again?.(); } return false; }); else d.measure(d.shot.ui); });

  const lineup = (side) => clear(plates[side].line, parties[side].length > 1 ? parties[side].map((m) => h('i' + (m.hp > 0 ? '' : '.out'))) : []);
  function refresh(side, mon, aspects) {
    const p = plates[side]; if (!mon) return void (p.el.hidden = true); const max = mon.stats?.vigor ?? mon.max; p.el.hidden = false; p.hp = mon.hp; p.max = max;
    clear(p.nm, mon.stats ? displayName(mon) : mon.name || OMENS[mon.id].name); clear(p.lv, `Lv ${mon.level}`); p.tube.set(mon.hp / max); clear(p.num, `${mon.hp} of ${max}`);
    clear(p.asp, (aspects || OMENS[mon.id].aspects).map((a) => kit.aspect(a))); status(side, mon.status); if (p.xp) p.xp.set(typeof mon.xp === 'number' && mon.stats ? xpProgress(mon) : mon.xp || 0); lineup(side);
  }
  function status(side, id) { const s = STATUS[id]; clear(plates[side].st, s ? h('span.inkstamp', s.name) : ''); }
  function telling(side, mode) { told[side] = mode; plates[side].el.classList.toggle('bright', mode === 'bright'); plates[side].el.classList.toggle('dark', mode === 'dark'); }
  async function hp(side, to, max) {
    const p = plates[side], from = p.hp; p.hp = to; p.max = max || p.max; if (to < from) { p.el.classList.remove('hit'); void p.el.offsetWidth; p.el.classList.add('hit'); }
    await tween(clamp(Math.abs(to - from) / p.max, 0.15, 0.8) / speed(), (k) => { const v = from + (to - from) * k; p.tube.set(v / p.max); clear(p.num, `${Math.round(v)} of ${p.max}`); }); lineup(side);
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
      const util = (ic, name, on, act, sub) => h('button.btn.cut', { disabled: !on, onclick: act, 'aria-label': sub ? `${name}, ${sub[0]}` : name, title: sub ? `${name}: ${sub[0]}` : name }, h('span', { svg: icon(ic) }), h('span', name), sub && h('span.pips', { 'aria-hidden': true }, [1, 2, 3].map((k) => h('i' + (k <= sub[1] ? '.on' : '')))));
      const odds = can.chime && battle.chimeOdds ? battle.chimeOdds(0.7) : 0, chance = odds >= 0.75 ? ['it’s listening', 3] : odds >= 0.45 ? ['fair odds', 2] : odds >= 0.2 ? ['long odds', 1] : ['too strong yet', 0];
      const bag = st.mine.bag || {}, chimes = Object.keys(bag).filter((id) => ITEMS[id]?.kind === 'chime' && bag[id] > 0);
      const utils = h('div.utils', util('swap', 'Switch', can.switches?.length, async () => { const i = await chooseSwitch(st.mine.party, false, st.mine.active); if (i != null) end({ type: 'switch', index: i }); }),
        util('satchel', 'Satchel', can.items?.length, () => satchel(st, can).then((a) => a && end(a))),
        kind === 'wild' ? util('chime', 'Chime', can.chime, async () => { let id = chimes[0]; if (chimes.length > 1) { const k = await G.ui.menu.pick('Which chime?', chimes.map((c) => G.ui.menu.itemRow(c, bag[c]))); if (k == null) return; id = chimes[k]; } end({ type: 'chime', id }); }, can.chime ? chance : ['none left', 0]) : null,
        kind === 'wild' ? util('flee', 'Flee', can.flee, () => end({ type: 'flee' })) : null);
      cmdEl = h('div.cmd', { role: 'group', 'aria-label': `What should ${displayName(me)} do?` }, desc, mvs, h('div.tools', tell, utils)); draw(); el.append(cmdEl);
      fit(); refit = fit;
      const shut = nav.open({ el: cmdEl, first: () => mvs.querySelector('button:not([disabled])') || utils.querySelector('button:not([disabled])'), key: (e) => { const b = mvs.children[+e.key - 1]; if (b && !b.disabled) { b.click(); return true; } if (e.code === 'KeyB' && tells.length) { tell.children[0].click(); return true; } if (e.code === 'KeyN' && tells.length) { tell.children[1].click(); return true; } return false; }, pad: (n) => { if (n === 'l' && tells.includes('bright')) tell.children[0].click(); if (n === 'r' && tells.includes('dark')) tell.children[1].click(); return false; } });
    });
  }
  async function satchel(st, can) {
    const bag = st.mine.bag, ids = can.items.filter((id) => ITEMS[id]?.kind !== 'charm'); const k = await G.ui.menu.pick('Satchel', ids.map((id) => G.ui.menu.itemRow(id, bag[id])), ids.length ? 'Using something takes your turn.' : 'Nothing in here would help right now.'); if (k == null) return null;
    const id = ids[k], ok = [...can].filter((a) => a.type === 'item' && a.id === id).map((a) => a.index), rows = st.mine.party.map((m, i) => { const r = G.ui.menu.monRow(m); r.disabled = !ok.includes(i); return r; });
    const who = await G.ui.menu.pick(`Who needs the ${ITEMS[id].name}?`, rows, ITEMS[id].desc); return who == null ? null : { type: 'item', id, index: who };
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

  /* ---- ringing the chime: a hanging bell swings three times. Tap as the clapper meets the mouth of the bell. ---- */
  function chimeGame(difficulty = 'normal') {
    const wide = { story: 1.5, normal: 1, hard: 0.72 }[difficulty] || 1;
    return new Promise((ok) => {
      const box = h('div.ring', { role: 'dialog', 'aria-label': 'Ring the chime. Tap each time the ring closes on the bell.', svg: `<svg viewBox="-200 -200 400 400"><g class="marks"></g><circle class="mk" r="104" fill="none" stroke="#dff3ee" stroke-width="16" stroke-dasharray="3 9.800" opacity=".8"/><circle class="halo" r="104" fill="none" stroke="#7ff0dc" stroke-width="0"/>
        <polygon class="close" fill="none" stroke="#c8402f" stroke-width="9" stroke-linejoin="bevel"/><g class="sw"><path d="M-9-150h18v34H-9z" fill="#16202b"/><path d="M0-132C40-132 52-104 56-58 59-22 66 8 92 34L-92 38C-66 10-59-20-56-58-52-104-40-132 0-132z" fill="#7ff0dc" stroke="#16202b" stroke-width="9" stroke-linejoin="round"/><path d="M-30-104C-44-84-42-40-58 14L-38 13C-26-30-28-78-14-108z" fill="#e9fffb"/><path d="M38-70L20-32 36-34 10 18 18-18 4-14z" fill="#0f5a6b"/><path d="M-96 34L96 30 92 48-92 52z" fill="#d8a03c" stroke="#16202b" stroke-width="8" stroke-linejoin="round"/></g><g class="cl"><path d="M-5 40h10v34H-5z" fill="#16202b"/><circle cy="84" r="19" fill="#d8a03c" stroke="#16202b" stroke-width="8"/></g><g class="pips"></g></svg>` });
      const verdict = h('div.verdict'), tip = h('p', nav.device === 'touch' ? 'Tap as the ring closes. Three strikes.' : 'Press Space as the ring closes. Three strikes.'); box.append(verdict, tip);
      const q = (s) => box.querySelector(s), sw = q('.sw'), cl = q('.cl'), ring = q('.close'), halo = q('.halo'), pips = q('.pips');
      const poly = (r) => Array.from({ length: 14 }, (_, i) => { const a = (i / 14) * 6.2832; return `${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r).toFixed(1)}`; }).join(' ');
      const beats = [1.15, 1.0, 0.86], score = []; let i = 0, t = -0.55, hit = null, shake = 0, done = false;
      const drawPips = () => { pips.innerHTML = [0, 1, 2].map((k) => `<path transform="translate(${(k - 1) * 46} 158)" d="M-9-14h18l8 26h-34z" fill="${score[k] == null ? '#16202b' : score[k] > 0.8 ? '#d8a03c' : score[k] > 0.4 ? '#7ff0dc' : '#6f8290'}" stroke="#dff3ee" stroke-width="4"/>`).join(''); }; drawPips();
      const mark = (s) => { hit = s; score.push(s); shake = 1; clear(verdict, s > 0.8 ? 'Clear' : s > 0.4 ? 'Ringing' : s > 0 ? 'Dull' : 'Missed'); kit.sfx(s > 0.4 ? 'chime' : 'chime_dull', { pitch: 1 + i * 0.12, vol: 0.5 + s * 0.5 }); if (s > 0.6) navigator.vibrate?.(18); drawPips(); };
      const strike = () => { if (done || hit != null || t < 0.1) return; const err = Math.abs(t - beats[i]) / wide; mark(err < 0.05 ? 1 : clamp(1 - (err - 0.05) / 0.24, 0, 0.98)); };
      box.addEventListener('pointerdown', (e) => { e.preventDefault(); strike(); });
      const shut = nav.open({ el: box, confirm: strike, key: (e) => { if (['Space', 'Enter', 'KeyE'].includes(e.code)) { if (!e.repeat) strike(); return true; } return false; }, pad: (n) => { if (n === 'a') { strike(); return true; } return false; } }, false);
      root.insertBefore(box, root.lastChild);
      box.freeze = (at, k = 0) => { t = at; i = k; paint(0); };
      function paint(dt) {
        shake = Math.max(0, shake - dt * 2.2); const b = beats[i] ?? 1, k = t / b, side = i % 2 ? -1 : 1, a = -Math.cos(clamp(k, -0.4, 1.35) * Math.PI) * 15 * side + Math.sin(shake * 30) * shake * 5;
        sw.setAttribute('transform', `rotate(${a.toFixed(2)} 0 -150)`); cl.setAttribute('transform', `rotate(${(-a * 1.35 + (hit != null ? Math.sin(shake * 34) * shake * 12 : 0)).toFixed(2)} 0 -150)`);
        const r = 104 + Math.max(-26, (b - t) * 150); ring.setAttribute('points', poly(Math.max(20, r))); ring.style.opacity = hit != null ? 0 : clamp((t + 0.4) * 2.2, 0, 1); halo.setAttribute('stroke-width', (shake * 26 * (hit || 0)).toFixed(1)); halo.setAttribute('r', 104 + (1 - shake) * 70);
      }
      every((dt) => {
        if (box.frozen) return box.isConnected; t += dt; paint(dt);
        if (hit == null && t > beats[i] + 0.3 * wide) mark(0);
        if (hit != null && shake < 0.35) { i++; hit = null; t = -0.12; clear(verdict); if (i >= 3) { done = true; shut(); box.remove(); ok(clamp(score.reduce((x, y) => x + y, 0) / 3, 0, 1)); return false; } }
        return true;
      });
    });
  }

  const pickMon = (s) => (s?.party ? s.party[s.active ?? Math.max(0, s.party.findIndex((m) => m.hp > 0))] : s);
  return {
    el, plates,
    open({ mine, foe, kind: k = 'wild' }) { kind = k; parties = { mine: mine?.party || [], foe: k === 'wild' ? [] : foe?.party || [] }; told = { mine: null, foe: null }; el.hidden = false; for (const [s, v] of [['mine', mine], ['foe', foe]]) { telling(s, null); refresh(s, pickMon(v)); } },
    close() { line?.(); el.hidden = true; msg.hidden = true; clear(float); cmdEl?.remove(); cmdEl = null; },
    /** which side's plate to hide or show, for entrances */
    plate(side, on) { plates[side].el.hidden = !on; },
    refresh, status, telling, hp, message, commands, chooseSwitch, floater, chimeGame,
    xp: (to) => { const x = plates.mine.xp, from = +x.style.getPropertyValue('--v') || 0; return tween(0.7 / speed(), (k) => x.set(from + (to - from) * k)); },
    weather: (id) => (id && WEATHER[id] ? message(WEATHER[id].on) : Promise.resolve()), pics,
  };
}
