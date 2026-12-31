// The Ledger: a page for every omen, the page that was struck out and what became of it, the old windows and the worn paving, and the story so far.
//   const ledger = createLedger(kit, { narrow, has });   ledger.page(ctx) for the menu's frame
//   ledger.strike({ said })   the Lull is burned: its page is struck out while you read it      ledger.retell(id)   a lamp has been told: the page comes back, in your own hand. 'vitrine' (or nothing): the Lull's; 'tapersea': the Nightcoat's; 'eye': your own, in ten hands
import { h, calm, clear, tween, wait } from './dom.js';
import { icon } from './icons.js';
import { OMENS, OMEN_ORDER, LULL } from '../data/omens.js';
import { CAST, NAMES, SHORES, chapterOf, chapters, learn } from './lore.js';
import { REGIONS, regionOf } from '../region.js';
import { here, mender } from './place.js';
import { PANES } from './windows.js';
import { PLAQUES, street } from './plaques.js';
import { SONGS } from './songs.js';
import { FROST } from './frost.js';
import { LEAVES } from './pressed.js';
import { MITTENS } from './mittens.js';
import { COLLARS } from './collars.js';
import { SCORES } from './scorecards.js';
import { ownPage, ragged, tornName, tornPage } from './own-page.js';

export function createLedger(kit, { narrow, has }) {
  const { G, root, nav, pics } = kit, S = () => G.state, flags = () => S().flags || {}, one = chapters()[0], state = { leaf: null, deep: false, open: {} };
  /** What has been found on one shore, wherever you are now. */
  const found = (id) => (id === 'isle' ? S() : S()[REGIONS[id].store]) || {};
  /** An old story in five pieces, kept in five places: one page for each shore that has one. */
  const OLD = {
    windows: { id: 'vitrine', if: 'vtown', icon: 'window', name: 'The old windows', pics: PANES, some: 'Five windows stand out on the sand, with no house round them. Together they tell one story.', all: 'Five windows, and one story. Somebody wanted it kept.', not: 'A window you haven’t found yet.' },
    plaques: { id: 'tapersea', if: 'wcity', icon: 'plaque', name: 'The worn paving', pics: PLAQUES, some: 'Five old paving stones in Tapersea have pictures on them, almost walked away. Together they tell one story.', all: 'Five paving stones, and one story. Everybody in the city has walked over it.', not: 'A stone you haven’t found yet.' },
    songs: { id: 'eye', if: 'hhush', icon: 'songstone', name: 'The old songs', pics: SONGS, some: 'Five stones in the Eye still sing a little when the wind goes over them. Each has a piece of an old song.', all: 'Five songs, one for each lamp that was fed. Now somebody knows them again.', not: 'A song you haven’t heard yet.' },
    panes: { id: 'rime', if: 'rnight', icon: 'pane', name: 'The frost panes', pics: FROST, some: 'Five window frames stand out in the snow, with no house round them. The frost on the glass looks like somebody’s handwriting.', all: 'Five panes, and one story. Somebody has been trying to tell it for a long time.', not: 'A pane you haven’t read yet.' },
    leaves: { id: 'everleaf', if: 'fstay', icon: 'pressedleaf', name: 'The pressed leaves', pics: LEAVES, some: 'Five leaves, each in a frame of twigs. They’re brown and yellow and red, and nobody here has ever seen a leaf that colour.', all: 'Five leaves, and one story. That’s how you say goodbye to a summer.', not: 'A leaf you haven’t found yet.' },
    mittens: { id: 'downwater', if: 'dplumb', icon: 'mitten', name: 'The lost mittens', pics: MITTENS, some: 'Five mittens have been lost down here, far too big for anybody. Each has a line of words knitted round the cuff.', all: 'Five mittens, and one story. Somebody with a great many hands would like them back.', not: 'A mitten you haven’t found yet.' },
    collars: { id: 'mint', if: 'mland', icon: 'collar', name: 'The five collars', pics: COLLARS, some: 'Five very big collars. People made them for somebody once, and each has a line on its tag. None of them has ever been worn.', all: 'Five collars, and one story. She never wore a single one of them.', not: 'A collar you haven’t found yet.' },
    scores: { id: 'applause', if: 'kland', icon: 'scorecard', name: 'The old score cards', pics: SCORES, some: 'Five old score cards, from before everybody won. Each has a line on the back, in somebody else’s writing.', all: 'Five score cards, and not one of them says “first”. Somebody kept them all the same.', not: 'A score card you haven’t found yet.' },
  };
  /** Pages that came back once a lamp had been told: which chapter wrote them, from which flag on, and the picture over them, from lost (1) to found again (0). */
  const TOLD = {
    lull: { page: () => chapterOf('vitrine')?.LULL_BACK || { ...one.LULL_PAGE, entry: LULL.entry, hand: '{name}' }, pic: (k) => waves(k, k < 0.5), sound: 'wave' },
    nightcoat: { if: 'wtell', id: 'tapersea', page: () => chapterOf('tapersea')?.PAGE_BACK, pic: (k) => street(1 - k), sound: 'glide' },
    own: { if: 'hname', id: 'eye', page: () => chapterOf('eye')?.PAGE_BACK },
  };
  /** Your own page: torn out when the storm forgot you, until your friends write it again. */
  const torn = () => !!flags().hsail && !flags().hname, mine = () => S().name || 'Wren', ownLeaf = () => torn() ? tornPage(mine(), (chapterOf('eye')?.PIECES || []).map((p) => ({ ...p, got: up(p.if) }))) : ownPage(TOLD.own.page(), mine());
  const up = (c) => !c || c.split(' ').every((q) => (q[0] === '!' ? !flags()[q.slice(1)] : !!flags()[q])), met = (id) => has(S().seen, id) || has(S().caught, id);

  /* ================================================================ the list of pages */
  function page(ctx) {
    learn(G).then((more) => { if (more && page.now === ctx) ctx.redraw(); }); page.now = ctx;
    const f = flags(), gone = has(f, 'forgot'), back = !!f.vtell, sel = state.leaf || 'story', split = h('div.split' + (state.deep ? '.deep' : ''));
    const go = (id) => { state.leaf = id; if (narrow()) state.deep = true; ctx.redraw(); }, line = (id, ic, name) => h('button.row.cut', { 'aria-current': String(!narrow() && sel === id), onclick: () => go(id) }, h('span', { svg: icon(ic) }), h('span.grow', h('span.nm', name)));
    const row = (id) => { const o = OMENS[id], known = met(id), key = o.one ? '#' + id : id; /* the three that came home have a page of old stories as well, under their plain names */ return h('button.row.cut.entry-row', { 'aria-current': String(!narrow() && sel === key), onclick: () => go(key) }, pics.omen(id, { unseen: !known }), h('span.grow', h('span.nm', known ? o.name : 'Not yet met')), has(S().caught, id) ? h('span', { svg: icon('bell') }) : null, h('span.n', o.no)); };
    // each shore's omens have their pages once the boat goes there, or as soon as one of them turns up. The numbers say whose is whose
    const kin = [['isle', 1, 14], ['vitrine', 15, 30], ['tapersea', 31, 46], ['eye', 47, 62], ['home', 63, 65], ['rime', 66, 80], ['everleaf', 81, 95], ['downwater', 96, 110], ['mint', 111, 125], ['applause', 126, 140]].map(([id, a, b]) => { const l = OMEN_ORDER.filter((k) => OMENS[k].no >= a && OMENS[k].no <= b); return id === 'home' ? (l.some(met) ? [h('h3.grp', 'Home again'), l.map(row)] : null) : id === 'isle' ? l.map(row) : l.length && (f[REGIONS[id]?.after] || l.some(met)) ? [h('h3.grp', NAMES[id]), l.map(row)] : null; });
    const old = Object.entries(OLD).filter(([, o]) => chapterOf(o.id) && (f[o.if] || found(o.id).stones?.length)).map(([id, o]) => line(id, o.icon, o.name)), again = f.wtell && TOLD.nightcoat.page(), own = torn() || (f.hname && !!TOLD.own.page());
    split.append(h('div.list.stack', h('p.owner', 'This Ledger is kept by ', torn() ? tornName() : h('b', mine())), line('story', 'ledger', 'The story so far'), line('lull', gone && !back ? 'none' : 'tide', gone && !back ? [h('span.sr', 'A struck page'), h('span.struck')] : one.LULL_PAGE.title), again ? line('nightcoat', 'coat', again.title) : null, own ? line('own', torn() ? 'none' : 'note', torn() ? [h('span.sr', 'A page torn out'), h('span.stubline')] : mine()) : null, old,
      kin, h('p.empty', 'The pages after this are still blank.')), h('div.detail', sel[0] === '#' ? leaf(sel.slice(1)) : sel === 'story' ? storyPage(ctx) : sel === 'lull' ? (back ? toldPage('lull') : lullPage(gone)) : sel === 'nightcoat' && again ? toldPage('nightcoat') : sel === 'own' && own ? ownLeaf() : OLD[sel] ? oldPage(OLD[sel]) : OMENS[sel] ? leaf(sel) : storyPage(ctx)));
    if (state.deep) ctx.setSub(() => { state.deep = false; ctx.redraw(); });
    return [h('header', !state.deep && h('h2', 'Ledger'), state.deep ? h('button.btn.cut', { onclick: () => { state.deep = false; ctx.redraw(); } }, h('span', { svg: icon('back') }), 'All pages') : h('p.count', `${OMEN_ORDER.filter((id) => has(S().caught, id)).length} of 151`)), split];
  }

  /* ================================================================ one omen */
  /** The whole family in a row, youngest first, with the level each step comes at. A shape you have not met yet is only an outline, but you may know its name. */
  function family(id) {
    const line = [id]; for (let a; (a = Object.keys(OMENS).find((k) => OMENS[k].evolve?.to === line[0]));) line.unshift(a); for (let b; (b = OMENS[line.at(-1)].evolve?.to);) line.push(b); if (line.length < 2) return h('p.grows', 'This one does not evolve.');
    return h('div.family', { role: 'group', 'aria-label': line.map((k, i) => (i ? `Evolves into ${OMENS[k].name} at level ${OMENS[line[i - 1]].evolve.level}.` : OMENS[k].name + '.')).join(' ') }, line.map((k, i) => [i ? h('div.step', { 'aria-hidden': true }, h('span', { svg: icon('up1') }), h('b', 'Lv', h('br'), OMENS[line[i - 1]].evolve.level)) : null, h('div.kin' + (k === id ? '.now' : ''), { 'aria-hidden': true }, pics.omen(k, { unseen: !met(k) }), h('b', OMENS[k].name))]));
  }
  function leaf(id) {
    const o = OMENS[id], got = has(S().caught, id);
    if (!met(id)) return h('div.leaf', h('div.top', pics.omen(id, { unseen: true }), h('div', h('h3', 'Not yet met'))), h('p.entry', 'The page is ruled and waiting. Meet it, and it will fill itself in.'));
    return h('div.leaf', h('div.top', pics.voiced(id), h('div.stack', h('h3', { style: `--n:${o.name.length}` }, o.name), kit.aspects(o.aspects), h('p', `No. ${o.no}, ${o.height} m`))), h('p.entry', o.entry), family(id), S().rare?.[id] ? h('div.stormlit', pics.omen(id + '*'), h('p', h('span.lit', { svg: icon('star') }), 'Stormlit. It once stood right next to the lightning, and its colours never changed back.')) : null, got ? h('p', h('span.inkstamp', { style: { '--c': '#0f5a6b' } }, 'Oath sworn')) : h('p', o.catch ? 'Seen, but not sworn. Ring a chime when it is tired.' : 'Seen once. No chime will hold it.'));
  }

  /* ================================================================ the story so far */
  /** For anybody who has been away or lost the thread: what to do now, what else there is to do, what has happened, who is who, and what the words mean. */
  function storyPage(ctx) {
    const f = flags(), o = G.story?.objective?.(), first = Object.keys(OMENS).find((id) => f['took_' + id]), name = S().name || 'Wren', all = chapters(), at = regionOf(S()), begun = all.filter((c) => c.STORY?.some((p) => up(p.if))), last = begun.at(-1);
    const say = (t) => t.replace('{starter}', first ? OMENS[first].name : 'one of them').replaceAll('{name}', name), list = (rows) => h('dl.facts', rows.map(([a, b]) => h('div', h('dt', a), h('dd', b)))), how = o && (o.how || all.reduceRight((q, c) => q || c.HOW?.[o.id], null));
    const errands = (G.story?.errands?.() || all.find((c) => c.id === at)?.ERRANDS?.filter((e) => up(e.if)) || []).map((e) => { const n = e.count ? (here(G)[e.count] || []).length : e.n; return n != null && n >= e.of ? null : h('div', h('dt', e.text, n != null ? h('span.tally', `${n} of ${e.of}`) : null), h('dd', say(e.how || ''))); }).filter(Boolean);
    { const m = mender(G); if (m?.hurt) errands.unshift(h('div', h('dt', 'Get your omens mended'), h('dd', m.say.replace(/^.*?\. /, '')))); }
    const tale = (c) => c.STORY.filter((p) => up(p.if)).map((p) => h('p', say(p.text)));
    // the chapter you are in stands open; the one before it folds away behind its name, and stays the way you left it
    const book = [...begun].reverse().map((c) => { if (begun.length < 2) return tale(c); const open = state.open[c.id] ?? c === last, b = h('button.btn.cut.fold', { 'aria-expanded': String(open), onclick: () => { state.open[c.id] = !open; kit.sfx('ui_move'); ctx?.redraw(); } }, h('span', { svg: icon(open ? 'down' : 'up') }), h('span', `${c.title}: ${c.where}`)); return [b, open ? tale(c) : null]; });
    const folk = [...all].sort((a, b) => (b.id === at) - (a.id === at)).map((c) => [c, (c.PEOPLE || []).filter((p) => up(p.if))]).filter(([, l]) => l.length), words = new Map(); for (const c of all) for (const q of c.WORDS || []) if (up(q.if)) words.set(q.word, q.text);   // a later chapter knows better what a word means
    return h('div.leaf.story', h('h3', 'The story so far'), o ? h('div.now', h('b', o.text), how ? h('p', say(how.replace(' | ', ' '))) : null) : null, errands.length ? [h('h4.grp', 'Other things to do'), h('dl.facts.todo', errands)] : null, begun.length > 1 ? h('h4.grp', 'What has happened') : null, book,
      folk.map(([c, l], i) => [h('h4.grp', i ? `And ${SHORES[c.id].in}` : 'People you know'), list(l.map((p) => [CAST[p.id]?.name || OMENS[p.id]?.name || '', p.text]))]), h('h4.grp', 'What the words mean'), list([...words]));
  }

  /* ================================================================ the page of the Lull */
  // twelve waves, and the twelfth comes in small. Until it doesn't. k: how big the last one is, from its own size to the size of all the others
  const waves = (k, told) => { const w = (i, H) => `M${i * 42} 58C${i * 42 + 12} 56 ${i * 42 + 16} ${60 - H} ${i * 42 + 32} ${58 - H}L${i * 42 + 27} ${66 - H}C${i * 42 + 34} ${64 - H * 0.6} ${i * 42 + 36} 56 ${i * 42 + 46} 58z`, s = 0.3 + 0.7 * k;
    return `<svg class="twelve" viewBox="0 0 510 62" aria-hidden="true"><path d="${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((i) => w(i, 38 + ((i * 5) % 4) * 4)).join('')}" fill="#0f5a6b"/><path d="${w(0, 46)}" fill="${told ? '#2aa79a' : '#0f5a6b'}" transform="translate(${470 - 8 * k} ${41 * (1 - k)}) scale(${s})"/><path d="M0 57H510V61H0z" fill="#0f5a6b"/></svg>`; };
  function lullPage(gone) {
    const read = S().stones || [], said = has(S().flags, 'said'), sc = (t) => h('span.sc', t), P = one.LULL_PAGE;
    return h('div.leaf.lull' + (gone ? '.gone' : ''), gone ? { 'aria-label': 'This page has been struck out.' } : null, h('h3', sc(P.title)), h('div', { svg: waves(gone ? 1 : 0) }), h('p.entry', sc(LULL.entry)),
      h('ol', P.lines.map((t, i) => h('li' + (read.includes(i) ? '' : '.not') + (i === 4 && said && read.includes(4) ? '.kept' : ''), sc(read.includes(i) ? t : P.unread)))), h('p.hand', P.hand));
  }
  /** A page after somebody has told its story again: the black bars have gone pale, and across them it says it all once more, in your handwriting. */
  function toldPage(id) {
    const P = TOLD[id].page(), name = S().name || 'Wren', mine = (t) => h('span.mine', h('span', t.replaceAll('{name}', name)));
    return h('div.leaf.lull.told.' + id, h('h3', mine(P.title)), h('div.above', { svg: TOLD[id].pic(0) }), h('p.entry', mine(P.entry)), h('ol', P.lines.map((t) => h('li', mine(t)))), h('p.hand', mine(P.hand)));
  }

  /* ================================================================ the old windows, the worn paving */
  function oldPage(o) {
    const read = found(o.id).stones || [], all = chapterOf(o.id)?.STONES || [];
    return h('div.leaf.panes', h('h3', o.name), h('p.entry', read.length < 5 ? o.some : o.all),
      all.map((w, i) => { const got = read.includes(i); return h('div.pane' + (got ? '' : '.not'), h('span', { svg: o.pics[i](got) }), h('p', got ? w.text.join(' ') : o.not)); }));
  }

  /* ================================================================ struck out, and told again */
  const leafOf = (page, num, label) => h('div.strike', { role: 'alert', 'aria-label': label }, h('div.leafp.cut.ruled', page, num));
  /** On a very small screen the leaf is drawn smaller, so that its last line is never below the edge. */
  const fit = (el) => { const leaf = el.firstChild, k = (el.clientHeight - 14) / leaf.scrollHeight; if (k > 0 && k < 1) leaf.style.zoom = Math.max(0.7, k).toFixed(3); };
  async function strike({ said = has(S().flags, 'said') } = {}) {
    const keepFlag = S().flags.said; if (said) S().flags.said = true;
    const page = lullPage(false); S().flags.said = keepFlag; const kept = page.querySelector('.kept');
    const calm = !kit.flashOk(), num = h('p.count', 'The Ledger holds 151 legends, and one more.'), el = leafOf(page, num, 'The page for the Lull is struck out.');
    root.insertBefore(el, root.lastChild); fit(el); const shut = nav.open({ el, confirm() {}, back() {} }, false), G2 = [...page.querySelectorAll('.sc')].filter((s) => !kept?.contains(s));
    G.ui.fade(0, 0.01); await wait(1.5);                                   // long enough to read the name once more
    for (const [i, s] of G2.entries()) {
      kit.sfx(i ? 'strike' : 'erase', { pitch: 1 - i * 0.04, vol: 0.9 });
      const secs = i === 0 ? 1.1 : 0.34; await tween(calm ? secs * 0.6 : secs, (k) => { s.style.setProperty('--k', k); if (!calm) page.style.transform = k > 0 && k < 1 ? `translate(${Math.sin(k * 40) * (i ? 1 : 2.4)}px,0)` : ''; }, (k) => k * k * (3 - 2 * k));
      s.style.color = 'transparent'; if (i === 0) await wait(0.55);
    }
    page.classList.add('gone'); await wait(0.5); kit.sfx('wave', { vol: 0.8 }); page.querySelector('.twelve').parentNode.innerHTML = waves(1); await wait(0.9); kit.sfx('ui_tick'); clear(num, 'The Ledger holds 151 legends', h('s', ', and one more'), '.'); await wait(kept ? 2.6 : 1.7);
    await tween(0.5, (k) => { el.style.opacity = 1 - k; }); shut(); el.remove();
  }
  /** The other half of strike(): the bars go pale, a pen writes it all in again, and the twelfth wave comes in small. Press to be done with a line sooner. */
  async function retell(which = 'vitrine') {
    if (which === 'eye' || which === 'own') return rewrite();
    const id = which === 'tapersea' || which === 'nightcoat' ? 'nightcoat' : 'lull'; if (id === 'nightcoat' && !chapterOf('tapersea')) await learn(G); if (!TOLD[id].page()) return; const T = TOLD[id];
    const page = toldPage(id), num = h('p.count', 'The Ledger holds 151 legends', id === 'lull' ? h('s', ', and one more') : ', and one more', '.'), el = leafOf(page, num, `The page for ${T.page().title.replace(/^The /, 'the ')} comes back, in your own handwriting.`); let hurry = false;
    const sea = page.querySelector('.above'), lines = [...page.querySelectorAll('.mine')], last = lines.at(-1); page.classList.add('waiting'); sea.innerHTML = T.pic(1); for (const s of lines) s.style.setProperty('--w', 0);
    root.insertBefore(el, root.lastChild); fit(el); const press = () => { hurry = true; }, shut = nav.open({ el, confirm: press, back: press }, false); el.addEventListener('click', press); G.ui.fade(0, 0.01); await wait(0.9); page.classList.remove('waiting'); await wait(0.6);
    for (const s of lines) { if (s === last) await wait(0.3); hurry = false; kit.sfx('ui_tick', { vol: 0.5, pitch: 1.3 }); await tween(Math.min(2.2, 0.25 + s.textContent.length / 52), (k) => s.style.setProperty('--w', hurry ? 1 : k), (k) => k); s.style.setProperty('--w', 1); await wait(hurry ? 0.03 : 0.12); }
    kit.sfx(T.sound, { vol: 0.6 }); await tween(id === 'lull' ? 0.9 : 1.8, (k) => { sea.innerHTML = T.pic(1 - k); }, (k) => k * k * (3 - 2 * k)); await wait(0.5); kit.sfx('bells', { vol: 0.25 }); clear(num, 'The Ledger holds 151 legends, ', h('em', id === 'lull' ? 'and one more' : 'and two more'), '.'); hurry = false; for (let t = 0; t < 2.6 && !hurry; t += 0.1) await wait(0.1);
    await tween(0.5, (k) => { el.style.opacity = 1 - k; }); shut(); el.remove();
  }
  /** Your own page: there is only the stub in the binding. The leaf grows out of it again, ten people write a line each, and last of all, at the top, your name. */
  async function rewrite() {
    if (!chapterOf('eye')) await learn(G); const P = TOLD.own.page(); if (!P) return; const page = ownPage(P, mine()), num = h('p.count', 'The Ledger holds 151 legends, and two more.'), el = leafOf(page, num, 'Your own page comes back, in the handwriting of everybody who remembers you.'), leaf = el.firstChild, edge = (k) => { leaf.style.clipPath = ragged(k); }; let hurry = false;
    const pens = [...page.querySelectorAll('.mine')], order = [...pens.slice(1), pens[0]]; for (const s of pens) { s.style.setProperty('--w', 0); s.parentNode.classList.add('unsigned'); } num.style.opacity = 0; el.classList.add('own');
    root.insertBefore(el, root.lastChild); fit(el); edge(0.1); const press = () => { hurry = true; }, shut = nav.open({ el, confirm: press, back: press }, false); el.addEventListener('click', press); G.ui.fade(0, 0.01); await wait(1.3);
    kit.sfx('pages', { vol: 0.8 }); await tween(calm() ? 0.01 : 1.5, (k) => edge(0.1 + 0.9 * k), (k) => k * k * (3 - 2 * k)); edge(1); await wait(0.4);
    for (const [i, s] of order.entries()) { const last = i === order.length - 1; if (last) await wait(0.7); hurry = false; if (i && !last) kit.sfx('remember', { n: i - 1, vol: 0.7 }); await tween(last ? 1.1 : Math.min(1.7, 0.25 + s.textContent.length / 56), (k) => s.style.setProperty('--w', hurry ? 1 : k), (k) => k); s.style.setProperty('--w', 1); s.parentNode.classList.remove('unsigned'); await wait(hurry ? 0.03 : 0.16); }
    kit.sfx('bells', { vol: 0.3 }); clear(num, 'The Ledger holds 151 legends, two more, ', h('em', `and ${mine()}`), '.'); num.style.opacity = 1; hurry = false; for (let t = 0; t < 4 && !hurry; t += 0.1) await wait(0.1);
    await tween(0.5, (k) => { el.style.opacity = 1 - k; }); shut(); el.remove();
  }
  return { page, strike, retell, /** open the menu on one page of it: 'story' | 'own' | 'lull' | 'nightcoat' | 'windows' | 'plaques' | 'songs' | 'panes' | 'leaves' | an omen's id */ turnTo(id) { state.leaf = id; state.deep = narrow(); } };
}
