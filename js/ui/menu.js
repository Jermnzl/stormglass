// The chart table: party, satchel, Ledger (js/ui/ledger.js), map, guide (js/ui/guide.js), settings, save. Also the shops.
import { h, clear, clock, wait } from './dom.js';
import { icon, stamp, aspectIcon } from './icons.js';
import { ITEMS } from '../data/items.js';
import { MOVES, firstOf } from '../data/moves.js';
import { TRAITS } from '../data/traits.js';
import { TEMPERS } from '../data/tempers.js';
import { STATUS } from '../data/conditions.js';
import { ASPECT_IDS } from '../data/aspects.js';
import { OMENS, MAX_LEVEL, STATS, displayName, lookOf, xpProgress, swapMove } from '../data/omens.js';
import { CAST } from './lore.js';
import { nameOf } from './place.js';
import { regionOf } from '../region.js';
import { createLedger } from './ledger.js';
import { createGuide } from './guide.js';
import { chartPage } from './chart-page.js';
import { kindOf, lap } from './run.js';

import { view } from '../core/view.js';
import { showCode, enterCode } from './journey.js';
import { accountPart, sharePart, installPart } from './account.js';
const TABS = [['party', 'Party'], ['satchel', 'Satchel'], ['ledger', 'Ledger'], ['map', 'Map'], ['guide', 'Guide'], ['settings', 'Settings'], ['save', 'Save']];
const SOUND = `<svg class="sound" preserveAspectRatio="xMidYMid slice" viewBox="0 0 1440 900" aria-hidden="true"><g fill="none" stroke="#0a4656" stroke-width="3">${[0, 1, 2, 3, 4].map((i) => `<path d="M${-60 + i * 26} ${940 - i * 60} C${160 + i * 40} ${700 - i * 96} ${70 + i * 90} ${420 - i * 36} ${330 + i * 40} ${290 - i * 74} S${720 + i * 30} ${70 - i * 80} ${860 + i * 60} ${-60}"/><path d="M${1500 - i * 30} ${330 + i * 74} C${1270 - i * 30} ${470 + i * 56} ${1330 - i * 60} ${700 + i * 26} ${1080 - i * 40} ${940 + i * 30}"/>`).join('')}</g>
<g fill="#0a4656" font-family="Alegreya Sans,sans-serif" font-size="19">${[[60, 110, 14], [150, 300, 9], [70, 520, 6], [118, 742, 11], [330, 40, 22], [700, 26, 17], [1390, 220, 19], [1404, 640, 8], [1250, 880, 12], [480, 878, 15]].map(([x, y, n]) => `<text x="${x}" y="${y}">${n}</text>`).join('')}</g></svg>`;
export const useItem = (mon, id) => {                         // what an item does outside a battle. Returns a sentence, or null if it would be wasted.
  const it = ITEMS[id], n = displayName(mon), max = mon.stats.vigor;
  if (it.kind === 'wake') { if (mon.hp > 0) return null; mon.hp = Math.max(1, Math.round(max * it.heal)); mon.status = null; return `${n} remembers itself.`; }
  if (mon.hp <= 0) return null;
  if (it.kind === 'heal') { const cures = it.cure && mon.status; if (mon.hp >= max && !cures) return null; mon.hp = Math.min(max, mon.hp + it.heal); if (cures) mon.status = null; return `${n} feels better.`; }
  if (it.kind === 'cure') { if (!it.cure.includes(mon.status)) return null; mon.status = null; return `${n} is itself again.`; }
  if (it.kind === 'uses') { if (mon.moves.every((m) => m.uses >= MOVES[m.id].uses)) return null; for (const m of mon.moves) m.uses = Math.min(MOVES[m.id].uses, m.uses + Math.ceil(MOVES[m.id].uses / (it.full ? 1 : 2))); return `${n} is ready to go again.`; }
  return null;
};

export function createMenu(kit) {
  const { G, root, nav, pics } = kit; let open = null;
  /** Whoever mends your omens here also looks after the ones that are resting. */
  const nurse = () => (CAST[G.region?.home?.who]?.name || 'Oda').split(' ')[0];
  /** Where to look for things when the satchel is empty, and who might have a charm. */
  const HUNT = { isle: ['some sand. Chests along the Wrackline would help.', 'Bett Crake are'], vitrine: ['a great deal of sand. There are chests out on the dunes.', 'Ambrose Crake are'], tapersea: ['rain. There are chests on the roofs and out in the Low Reeds.', 'the market in Eel Row are'] }, hunt = () => HUNT[regionOf(S())] || HUNT.isle;
  const S = () => G.state, narrow = () => view.w <= 640 && !(view.w > view.h && view.h <= 480);   // one column, as css/ui.css has it for an upright phone
  const has = (set, id) => (Array.isArray(set) ? set.includes(id) : !!set?.[id]), ledger = createLedger(kit, { narrow, has }), guide = createGuide(kit);
  const spend = (id, n = 1) => { S().bag[id] = (S().bag[id] || 0) - n; if (S().bag[id] <= 0) delete S().bag[id]; };
  const head = (title, more) => h('header', title && h('h2', title), more);
  const statusMark = (m) => (m.hp <= 0 ? h('span.inkstamp', 'Out') : m.status ? h('span.inkstamp', { style: { '--c': '#7a2b1e' } }, STATUS[m.status].name) : null);
  const star = (m) => m.rare && h('span.lit', { svg: icon('star'), 'aria-label': 'Stormlit' });
  const monRow = (m, attrs, extra) => h('button.row.cut', attrs, pics.omen(lookOf(m)), h('span.grow', h('span.ln', h('span.nm', displayName(m)), h('span.pl', star(m), `Lv ${m.level}`)), h('span.ln', kit.tube(m.hp / m.stats.vigor), statusMark(m))), extra);
  const face = (id) => { const c = TABS.find((t) => t[0] === id); return c && c[1]; };

  /* ================================================================ frame */
  /** On the board with the clock running, the menu button stops it first and asks. True: that was all they wanted. */
  async function paused() {
    const r = G.race, { timed, what } = kindOf(r.on), k = await kit.ask(timed ? 'The clock has stopped' : 'Taking a break', timed ? `${r.hit} of ${r.of} ${what}, ${lap(r.secs)} seconds. It starts again when you do.` : `${r.hit} of ${r.of} ${what} so far.`, ['Carry on', timed ? 'Give up the race' : 'Give up this ride', 'Open the menu']);
    if (k === 1) wait(0.08).then(() => G.race?.quit?.()); return k < 2;            // once main.js has let go of the page
  }
  async function openMenu(tab = 'party') {
    if (open) return open.done; if (G.race?.on && (await paused())) return;
    let ok; const done = new Promise((r) => (ok = r)); let cur = tab, sub = null, live = null, scrollKeep = {};
    const page = h('section.page.cut.ruled'), tabs = h('nav.tabs', { role: 'tablist' }, TABS.map(([id, name]) => h('button.tab.cut', { role: 'tab', 'data-tab': id, onclick: () => show(id) }, h('span', { svg: icon(id) }), name)), h('div.purse', h('span', { svg: icon('salt') }), h('span.p2')));
    const el = h('div.sheet.in', { role: 'dialog', 'aria-label': 'Menu' }, tabs, page); el.insertAdjacentHTML('afterbegin', SOUND);
    const purse = tabs.querySelector('.purse');
    const back = () => { if (sub) { const s = sub; sub = null; s(); } else close(); };
    const shutBtn = h('button.iconbtn.cut.shut', { 'aria-label': 'Close the menu', svg: icon('close'), onclick: () => close() });
    const shut = nav.open({ el, back, first: () => page.querySelector('.chartview, .split [aria-current=true], .sets [aria-checked=true]') || page.querySelector('.body button, .body input, .split button, .btn') || tabs.querySelector('[aria-selected=true]'), key: (e) => { if (live?.key(e)) return true; if (['Tab', 'KeyM'].includes(e.code) && e.target.tagName !== 'INPUT') { if (e.code === 'KeyM') { close(); return true; } step(e.shiftKey ? -1 : 1); return true; } }, pad: (n, x, y) => { if (n === 'dir') return !!live?.dir(x, y); if (n === 'l') step(-1); if (n === 'r') step(1); if (n === 'start') close(); return false; } }, false);
    const step = (d) => { const i = TABS.findIndex((t) => t[0] === cur); show(TABS[(i + d + TABS.length) % TABS.length][0]); };
    function close() { kit.sfx('close'); shut(); el.remove(); open = null; G.bus?.emit('menu', { open: false }); ok(); }
    function show(id, keep) {
      cur = id; sub = live = null; if (!keep) kit.sfx('ui_move');
      for (const t of tabs.children) t.dataset?.tab && t.setAttribute('aria-selected', String(t.dataset.tab === id));
      clear(purse, h('span', h('span', { svg: icon('salt') }), `${S().salt || 0} salt`), h('span', clock(S().playSecs)));
      clear(page, ...(id === 'map' && G.region?.uncharted ? () => [h('div.body', h('h2', 'Map'), h('p', 'Nobody has drawn a map of this place yet.'))] : PAGES[id])({ redraw: () => show(id, true), setSub: (f) => (sub = f), live: (o) => (live = o), page, close }), shutBtn);
      page.setAttribute('aria-label', face(id)); if (!keep) { page.style.animation = 'none'; void page.offsetWidth; page.style.animation = ''; }
      nav.refocus();
    }
    root.insertBefore(el, root.lastChild); open = { done, el }; G.bus?.emit('menu', { open: true }); show(tab, true); return done;
  }

  /* ================================================================ party */
  /** Trade places between the party and the ones resting with Oda (or Noor). From a rester, pick who makes room (nobody has to, while there is a place free); from a party omen, pick who comes back. */
  async function trade(m, ctx) {
    const party = S().party, box = (S().box ||= []), rest = box.includes(m), stay = () => { kit.sfx('ui_back'); G.ui?.toast('Someone in the party has to be on their feet.', { icon: 'party' }); };
    const done = (into, text) => { state.party = into; state.rest = null; kit.sfx('ui_ok'); G.ui?.hud.setParty(party); ctx.redraw(); G.ui?.toast(text, { icon: 'party' }); };
    if (rest && party.length < 6) { box.splice(box.indexOf(m), 1); party.push(m); return done(party.length - 1, `${displayName(m)} comes along.`); }
    const list = rest ? party : box, k = await pick(rest ? `Who makes room for ${displayName(m)}?` : `Who takes ${displayName(m)}’s place?`, list.map((q) => monRow(q)), rest ? `Whoever steps out rests with ${nurse()}.` : `${displayName(m)} will rest with ${nurse()}.`); if (k == null) return;
    const out = rest ? party[k] : m, back = rest ? m : box[k], at = party.indexOf(out); if (!party.some((q) => (q === out ? back : q).hp > 0)) return stay();
    box[box.indexOf(back)] = out; party[at] = back; done(at, `${displayName(back)} joins the party. ${displayName(out)} goes to rest.`);
  }
  function omenDetail(m, ctx) {
    const o = OMENS[m.id], party = S().party, i = party.indexOf(m), t = TEMPERS[m.temper] || TEMPERS.plain, best = Math.max(...STATS.slice(1).map((s) => m.stats[s]), 1);
    const shift = (d) => { party.splice(i, 1); party.splice(i + d, 0, m); kit.sfx('ui_ok'); G.ui?.hud.setParty(party); ctx.redraw(); };
    const spare = (m.known || []).filter((id) => !m.moves.some((x) => x.id === id));
    const moves = h('div.moves', m.moves.map((s, slot) => moveCard(s, () => teach(slot), spare.length > 0)));
    const teach = (slot) => pick(`Swap out ${MOVES[m.moves[slot].id].name}`, spare.map((id) => moveCard({ id, uses: Math.ceil(MOVES[id].uses / 2) }, () => id, true)), 'Remembered moves come back with half their uses.').then((k) => { if (k != null) { swapMove(m, slot, spare[k]); ctx.redraw(); } });
    const charm = m.charm && ITEMS[m.charm];
    const setCharm = () => { const own = Object.keys(S().bag).filter((id) => ITEMS[id]?.kind === 'charm' && S().bag[id] > 0);
      pick(`A charm for ${displayName(m)}`, [...own.map((id) => itemRow(id, S().bag[id])), m.charm && h('button.row.cut', h('span', { svg: icon('close') }), h('span.grow', h('span.pl', 'Take the charm back')))].filter(Boolean), own.length ? '' : `No spare charms. Chests and ${hunt()[1]} your best chances.`)
        .then((k) => { if (k == null) return; if (m.charm) S().bag[m.charm] = (S().bag[m.charm] || 0) + 1; m.charm = own[k] || null; if (own[k]) spend(own[k]); kit.sfx('ui_ok'); ctx.redraw(); }); };
    return h('div.omen',
      h('div.headline', pics.voiced(m.id, lookOf(m)), h('h3', displayName(m)), h('p.lv', star(m), `Level ${m.level} `, kit.aspects(o.aspects)), h('div.tubeline', kit.tube(m.hp / m.stats.vigor), `${m.hp} of ${m.stats.vigor}`, kit.tube(xpProgress(m), 'xp'), m.level >= MAX_LEVEL ? 'top level' : `to level ${m.level + 1}`), o.evolve ? h('p.grows', 'Evolves into ', h('b', OMENS[o.evolve.to].name), ` at level ${o.evolve.level}`) : null),
      h('div.acts', i < 0 && h('button.btn.cut.dark.trade', { onclick: () => trade(m, ctx) }, h('span', { svg: icon('swap') }), party.length < 6 ? 'Bring along' : 'Swap into the party'), i > 0 && h('button.btn.cut.dark', { onclick: () => shift(-1) }, h('span', { svg: icon('up') }), i === 1 ? 'Lead with this one' : 'Move up'), i >= 0 && S().box?.length > 0 && h('button.btn.cut.trade', { onclick: () => trade(m, ctx) }, h('span', { svg: icon('swap') }), `Swap with ${nurse()}`), i >= 0 && i < party.length - 1 && h('button.btn.cut', { onclick: () => shift(1) }, h('span', { svg: icon('down') }), 'Move down')),
      vowed(m), h('table.tides', h('tbody', STATS.slice(1).map((s) => h('tr', h('th', s[0].toUpperCase() + s.slice(1)), h('td.v', m.stats[s]), h('td', h('div.wave', h('i', { style: { '--v': m.stats[s] / best } }))), h('td', t.up === s ? h('b.up', '+10%') : t.down === s ? h('b.down', '−10%') : ''))))),
      h('dl.facts', h('div', h('dt', 'Trait'), h('dd', h('b', TRAITS[m.trait].name), '. ', TRAITS[m.trait].desc)), h('div', h('dt', 'Temper'), h('dd', h('b', t.name), '. ', t.desc)),
        h('div', h('dt', 'Tellings'), h('dd', m.tellingSeen?.bright && m.tellingSeen?.dark ? 'You have told this one both ways.' : m.tellingSeen?.bright ? 'You have told the bright version.' : m.tellingSeen?.dark ? 'You have told the dark version.' : 'Not yet told in battle.'))),
      h('button.row.cut', { onclick: setCharm }, h('span', { svg: icon('charm') }), h('span.grow', h('span.pl', charm ? charm.name : 'No charm'), h('span.sub', charm ? charm.desc : 'Give it something to hold. It helps in every battle.'))),
      spare.length ? h('p', 'Choose a move to swap it for one it remembers.') : null, moves);
  }
  /** Only on the page of the one you began with, from the first day: a dark shape, until the promise is kept. Then what it looks like and how it is done. */
  function vowed(m) {
    const f = firstOf(S()); if (f?.mon !== m) return null; const on = !!S().flags?.oathlit;
    return h('div.vowed.cut.night', pics.oath(f.full, { unseen: !on }), h('div', h('b', on ? `Oathlit ${OMENS[f.full].name}` : '???'), on ? h('p', 'In battle, your bond fills up as it fights, and faster when things go badly. When it’s full, press Oath. It’s your turn no matter what, and for three turns hardly anything can hurt it. Once in a battle.') : h('p', m.id === f.full ? 'It’s keeping something back. It has to do with what you promised it, on the very first day.' : 'There’s more to this one than growing up. Only the omen you made your first promise to has it.')));
  }
  const moveCard = (s, act, on) => { const mv = MOVES[s.id], a = kit.aspect(mv.aspect); return h(on ? 'button.row.cut' : 'div.row.cut', on ? { onclick: act } : null, h('span.grow', h('span.pl.sp', mv.name, a), h('span.sub', h('b', `${mv.cls === 's' ? 'Support' : `Power ${mv.power}, ${mv.cls === 'p' ? 'might' : 'focus'}`}, ${s.uses} of ${mv.uses} left`)), h('span.sub', mv.desc))); };
  /** Asks who should hold a charm from the satchel. Resolves to that omen, or null. */
  async function hold(id) {
    const it = ITEMS[id], party = S().party, k = await pick(`${it.name}: who should hold it?`, party.map((m) => monRow(m, null, m.charm && h('span.n', ITEMS[m.charm].name))), it.desc); if (k == null) return null;
    const m = party[k]; if (m.charm) S().bag[m.charm] = (S().bag[m.charm] || 0) + 1; m.charm = id; spend(id); kit.sfx('heal'); G.ui?.toast(`${displayName(m)} tucks it away.`, { icon: id }); return m;
  }
  /** The ways to put the resting ones in order; whoever came last goes first where it makes no difference. */
  const SORTS = { level: (a, b) => b.level - a.level, element: (a, b) => ASPECT_IDS.indexOf(OMENS[a.id].aspects[0]) - ASPECT_IDS.indexOf(OMENS[b.id].aspects[0]) || b.level - a.level, name: (a, b) => displayName(a).localeCompare(displayName(b)), newest: () => 0 };
  const PAGES = {
    party(ctx) {
      const party = S().party || [];
      if (!party.length) return [head('Party'), h('div.body', h('p.empty', 'Nobody is sworn to you yet. Oda Quill has a box in her yard that would like a word.'))];
      const box = S().box || []; if (state.rest != null && !box[state.rest]) state.rest = null;
      const by = state.sort || 'level', page = ctx.page, sel = Math.min(state.party ?? 0, party.length - 1), split = h('div.split' + (state.deep ? '.deep' : ''));
      const choose = (i, rest = null) => { if (rest == null) state.party = i; state.rest = rest; if (narrow()) state.deep = true; ctx.redraw(); };
      split.append(h('div.list.stack', party.map((m, i) => monRow(m, { 'aria-current': String(!narrow() && state.rest == null && i === sel), onclick: () => choose(i) })), box.length ? [h('div.ln', h('h3.grp', `Resting with ${nurse()}`), box.length > 3 && h('button.btn.cut.quiet.sort', { onclick: () => { const k = Object.keys(SORTS); state.sort = k[(k.indexOf(by) + 1) % k.length]; ctx.redraw(); page.querySelector('.sort')?.focus({ preventScroll: true }); } }, `Sort: ${by}`)),
        h('div.resting', box.map((m, i) => [m, i]).sort(([a, i], [b, j]) => SORTS[by](a, b) || j - i).map(([m, i]) => h('button.row.cut', { 'data-rest': i, 'aria-current': String(!narrow() && state.rest === i), onclick: () => choose(sel, i) }, pics.omen(lookOf(m)), h('span.grow', h('span.nm', displayName(m)), h('span.pl', star(m), `Lv ${m.level}`, m.hp > 0 ? (m.status || m.hp < m.stats.vigor) && h('i.hurt', 'hurt') : statusMark(m))))))] : null), h('div.detail', omenDetail(state.rest != null ? box[state.rest] : party[sel], ctx)));
      if (state.deep) ctx.setSub(() => { state.deep = false; ctx.redraw(); });
      return [head(!state.deep && 'Party', state.deep ? h('button.btn.cut', { onclick: () => { state.deep = false; ctx.redraw(); } }, h('span', { svg: icon('back') }), 'Party') : h('p', `${party.length} of 6 sworn`)), split];
    },
    /* ============================================================== satchel */
    satchel(ctx) {
      const bag = Object.entries(S().bag || {}).filter(([id, n]) => n > 0 && ITEMS[id]), of = (...k) => bag.filter(([id]) => k.includes(ITEMS[id].kind)), note = h('p', { role: 'status' });
      const use = async (id) => {
        const it = ITEMS[id]; if (it.kind === 'chime') { clear(note, 'Chimes are for wild omens. Ring one in battle, once it is tired.'); return; }
        if (it.kind === 'charm') { if (await hold(id)) ctx.redraw(); return; }
        const party = S().party, k = await pick(`${it.name}: who needs it?`, party.map((m) => monRow(m)), it.desc); if (k == null) return;
        const m = party[k]; let said = useItem(m, id); if (said) spend(id); else said = `${displayName(m)} doesn’t need it.`;
        kit.sfx('heal'); G.ui?.hud.setParty(party); ctx.redraw(); G.ui?.toast(said, { icon: id });
      };
      const group = (name, list) => list.length ? [h('h3.grp', name), list.map(([id, n]) => itemRow(id, n, () => use(id)))] : null;
      return [head('Satchel', h('p', `${S().salt || 0} salt`)), h('div.body', h('div.stack', bag.length ? [group('Chimes', of('chime')), group('Mending', of('heal', 'cure', 'wake', 'uses')), group('Charms', of('charm')), of('charm').length ? h('p', 'Tap a charm to give it to an omen. Each can hold one, and it helps in every battle.') : null] : h('p.empty', `Empty, apart from ${hunt()[0]}`), note))];
    },
    /* ============================================================== ledger */
    ledger: (ctx) => ledger.page(ctx),
    /* ============================================================== map */
    map: (ctx) => chartPage(kit, G.ui.hud.maps, ctx),
    /* ============================================================== guide */
    guide: () => guide.page(),
    /* ============================================================== settings */
    settings(ctx) {
      const s = (S().settings ||= {});
      const put = (k, v) => { if (k === 'difficulty') S().difficulty = v; else s[k] = v; if (k === 'music' || k === 'sfx') G.audio?.setVolume?.(k, v); G.bus?.emit('settings', { key: k, value: v }); };
      const seg = (k, cur, opts) => h('div.seg', { role: 'radiogroup' }, opts.map(([v, name]) => h('button.opt.cut', { role: 'radio', 'aria-checked': String(v === cur), onclick: (e) => { const b = e.currentTarget; for (const q of b.parentNode.children) q.setAttribute('aria-checked', String(q === b)); kit.sfx('ui_move'); put(k, v); } }, name)));
      const slide = (k, cur, min, max, stepv, show, label) => { const out = h('output', show(cur)), r = h('input', { type: 'range', min, max, step: stepv, value: cur, 'aria-label': label, style: { '--v': (cur - min) / (max - min) } }); r.addEventListener('input', () => { const v = +r.value; r.style.setProperty('--v', (v - min) / (max - min)); clear(out, show(v)); put(k, v); }); r.addEventListener('change', () => kit.sfx('ui_ok')); return h('div.slide', r, out); };
      const set = (name, small, ctl) => { if (ctl.getAttribute('role') === 'radiogroup') ctl.setAttribute('aria-label', name); return h('div.set', h('div.lab', name, small && h('small', small)), ctl); }, pc = (v) => Math.round(v * 100) + '%';
      return [head('Settings'), h('div.body', h('div.sets',
        set('Difficulty', 'Takes effect next battle', seg('difficulty', S().difficulty || 'normal', [['story', 'Story'], ['normal', 'Normal'], ['hard', 'Hard']])),
        set('Music', null, slide('music', s.music ?? 0.6, 0, 1, 0.05, pc, 'Music volume')), set('Sounds', null, slide('sfx', s.sfx ?? 0.8, 0, 1, 0.05, pc, 'Sound volume')),
        kit.nav.device === 'touch' && set('Screen', 'If turning the phone does nothing, turn the game', seg('turn', view.side ? 'side' : 'auto', [['auto', 'Follow phone'], ['side', 'Sideways']])),
        kit.nav.device === 'touch' && document.fullscreenEnabled && set('Full screen', 'Hides the bars around the game. If they come back, tap the game', seg('full', view.full, [['side', 'Sideways'], ['always', 'Always'], ['never', 'Never']])),
        set('Graphics', kit.nav.device === 'touch' ? 'Low is kindest to a phone' : 'Go lower if the picture stutters', seg('quality', s.quality || 'med', [['low', 'Low'], ['med', 'Medium'], ['high', 'High']])),
        kit.nav.device !== 'touch' && (s.quality || 'med') === 'high' && set('Soft light', 'Lamps, moves and the low sun glow. Turn it off if the picture stutters', seg('glow', s.glow !== false, [[true, 'On'], [false, 'Off']])),
        set('Battle speed', null, seg('battleSpeed', s.battleSpeed || 1, [[1, 'Steady'], [2, 'Double']])), set('Text speed', null, seg('textSpeed', s.textSpeed || 2, [[1, 'Slow'], [2, 'Even'], [3, 'Fast']])),
        set('Reduce flashes', 'Softens lightning and screen flashes', seg('reduceFlash', !!s.reduceFlash, [[false, 'Off'], [true, 'On']])),
        set('Camera', kit.nav.device === 'touch' ? 'How far a swipe turns it' : 'How fast it turns', slide('camera', s.camera ?? 1, 0.4, 2, 0.1, (v) => '×' + (+v).toFixed(1), 'Camera sensitivity')),
        kit.nav.device === 'gamepad' && set('Controller shake', 'Blows, falls, presses and rails', seg('shake', s.shake !== false, [[true, 'On'], [false, 'Off']])),
        ctx?.close && G.unstick && set('Stuck somewhere?', 'Carries you to the nearest open ground', h('button.btn.cut', { onclick: () => { ctx.close(); setTimeout(() => G.unstick(), 80); } }, 'Carry me back')),
        G.site ? [installPart(kit, set), sharePart(kit, set)] : h('claude-share', { hidden: true }, h('button.btn.cut', 'Share the game'))))];
    },
    /* ============================================================== save */
    save() {
      const when = (t) => (t ? new Date(t).toLocaleString([], { weekday: 'long', hour: 'numeric', minute: '2-digit' }) : 'Not saved yet'), line = h('p', { role: 'status' }), at = h('dd', when(S().savedAt));
      const where = h('p'), tell = (r) => clear(where, G.google ? 'Without an account, or to give a journey to somebody else, take it along as a code:' : r === 'cloud' ? 'This journey is saved to your Claude account: open the game on another device with the same account and press Continue. Or take it along as a code:' : 'This journey is kept on this device only. To carry on somewhere else, take its code with you:'); tell('local'); G.save?.().then(tell);
      const go = h('button.btn.cut.go', { onclick: async () => { go.disabled = true; clear(line, 'Writing it down…'); const r = await (G.save?.(true) ?? 'none'); go.disabled = false; tell(r); kit.sfx(r === 'none' ? 'ui_back' : 'save'); clear(at, when(S().savedAt));
        clear(line, { cloud: G.google ? 'Saved with Google. You can pick this up on any device where you sign in.' : 'Saved. You can pick this up on your phone or your computer.', local: 'Saved in this browser, on this device.', held: 'This journey has gone on in another window. Close these pages and choose which one to keep.' }[r] || 'This browser would not let the game save. Private windows often refuse; try a normal one.'); nav.refocus(go); } }, h('span', { svg: icon('save') }), 'Save now');
      return [head('Save'), h('div.body', h('div.stack', h('dl.facts', h('div', h('dt', 'Name'), h('dd', S().name || 'Wren')), h('div', h('dt', 'Place'), h('dd', [G.player && G.world?.zoneAt?.(G.player.pos.x, G.player.pos.z)?.name, nameOf(G)].filter((q, i, l) => q && l.indexOf(q) === i).join(', '))), h('div', h('dt', 'Played'), h('dd', clock(S().playSecs))), h('div', h('dt', 'Last saved'), at)), h('div.acts', { style: { 'margin-top': '14px' } }, go), line, h('p.empty', 'The game also saves by itself after battles, finds and story moments.'),
        G.google && accountPart(kit), h('h3.grp', G.google ? 'Journey code' : 'Play on another device'), where,
        h('div.acts', h('button.btn.cut.dark', { onclick: async () => showCode(kit, await G.journeyCode()) }, 'Show my code'), h('button.btn.cut', { onclick: async () => { const s = await enterCode(kit, S()); if (s) { clear(line, 'Bringing it here…'); G.takeJourney(s); } } }, 'Enter a code'))))];
    },
  };
  const state = { party: 0, rest: null, deep: false };
  const itemRow = (id, n, act) => h('button.row.cut', { onclick: act }, h('span', { svg: icon(id) }), h('span.grow', h('span.pl', ITEMS[id].name), h('span.sub', ITEMS[id].desc)), n != null ? h('span.n', '×' + n) : null);

  /* ================================================================ choosing from a list, and the shop */
  function pick(title, rows, note) {
    return new Promise((ok) => {
      const end = (v) => { shut(); el.remove(); ok(v); }; rows.forEach((r, i) => r.addEventListener('click', () => { kit.sfx('ui_ok'); end(i); }));
      const el = h('div.pickmon', { role: 'dialog', 'aria-label': title }, h('div.in.cut.ruled', h('h2', title), h('div.list.stack', note ? h('p', note) : null, rows), h('div.acts', h('button.btn.cut', { onclick: () => end(null) }, 'Cancel'))));
      root.insertBefore(el, root.lastChild); const shut = nav.open({ el, back: () => end(null), first: () => rows[0] });
    });
  }
  /** Somebody's stock. Resolves to how many things were bought. title: what is written over it; without one it is Bett's, or Ambrose's handcart, or a stall in Eel Row. */
  function shop(stock, { who = 'salvor', title = { crispin: 'Off the handcart', salvor: 'Off the wrecks', noor: 'Off the wrecks', dorrit: 'Over the counter' }[who] || 'On the stall' } = {}) {
    let sold = 0; return new Promise((ok) => {
      const purse = h('p'), note = h('p', { role: 'status' }), list = h('div.list.stack');
      const draw = () => { clear(purse, `You have ${S().salt || 0} salt.`); clear(list, stock.map((id) => { const it = ITEMS[id], b = itemRow(id, null, () => buy(id)); b.append(h('span.n', `${it.price} salt`)); if ((S().salt || 0) < it.price) b.style.opacity = 0.6; return b; })); };
      const buy = (id) => { const it = ITEMS[id], i = stock.indexOf(id); if ((S().salt || 0) < it.price) { clear(note, `That is ${it.price - (S().salt || 0)} salt more than you have.`); kit.sfx('ui_back'); return; } S().salt -= it.price; S().bag[id] = (S().bag[id] || 0) + 1; sold++; kit.sfx('coin'); clear(note, `Bought. You now have ${S().bag[id]}.`); const y = list.scrollTop; draw(); list.scrollTop = y; nav.refocus(list.children[i]); };
      const end = () => { shut(); el.remove(); ok(sold); }, el = h('div.pickmon', { role: 'dialog', 'aria-label': `${CAST[who]?.name || 'Bett Crake'}’s stock` }, h('div.in.cut.ruled', h('div', h('h2', title), purse), list, h('div.acts', { style: { 'align-items': 'center' } }, h('button.btn.cut.dark', { onclick: end }, 'Done'), note)));
      draw(); root.insertBefore(el, root.lastChild); const shut = nav.open({ el, back: end, first: () => list.firstChild });
    });
  }
  return { open: openMenu, strike: ledger.strike, retell: ledger.retell, /** what the story calls it */ restore: ledger.retell, turnTo: ledger.turnTo, shop, hold, pick, monRow, itemRow, statusMark, get isOpen() { return !!open; }, stamp, aspectIcon, /** the Settings page by itself, for the title: there is no journey yet to open the rest of the menu on */ settings: () => PAGES.settings() };
}
