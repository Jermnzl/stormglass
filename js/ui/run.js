// On the board and along the wires: the race clock, the count of hoops or rings, three-two-one, and the wind going past at the edges of the picture. It follows G.race (js/core/race.js) by itself.
//   run.set({ kind: 'race' | 'jory', t, gates, of, best?, par?, count?, note?, mood? })      t seconds so far; gates: what became of each one so far, 'done' | 'missed'; best: your own best time; par: the time to beat;
//   run.set({ kind: 'practice' | 'whook', gates, of, ... })      run.set(null)                   count: 3, 2, 1, 0 (go) before the start; note: instead of the time to beat, mood 'good' | 'bad' its colour
//   run.frame(dt) every frame
import { h, clear, clamp, calm } from './dom.js';
import { icon } from './icons.js';

/** What each line of rings or gates is: against the clock or only counted, what is counted, whose time there is to beat. */
const KINDS = { klap: { timed: true, what: 'flags', faster: 'faster than the Starter!' }, race: { timed: true, what: 'gates', faster: 'faster than Tully!' }, practice: { what: 'hoops' }, whook: { what: 'rings', round: true }, jory: { timed: true, what: 'rings', round: true, faster: 'faster than Jory!' }, hkite: { what: 'rings', round: true }, isk: { timed: true, what: 'rings', round: true, faster: 'faster than Isk!' },
  rrink: { timed: true, what: 'lamps', round: true, faster: 'faster than Sunniva!' }, rrun: { timed: true, what: 'gates', faster: 'faster than Odd!' }, rflight: { what: 'of the hill', word: 'Hold on!', icon: 'sledge' },
  fswing: { timed: true, what: 'rings', round: true, faster: 'faster than Wilda!' }, fcaps: { timed: true, what: 'mushrooms', round: true, icon: 'cap', faster: 'and never a foot on the floor!' }, fseed: { what: 'rings', round: true, icon: 'maplekey' }, fclimb: { what: 'of the tree', word: 'Climb!', icon: 'vine', round: true },
  dline: { timed: true, what: 'rings', round: true, faster: 'faster than Pip!' }, dtables: { timed: true, what: 'rings', round: true, faster: 'and never a foot on the sand!' }, dchase: { what: 'of the way', word: 'Hold on!', icon: 'lamp' },
  mroofs: { timed: true, what: 'rings', round: true, icon: 'ironboot', faster: 'faster than the post!' }, mdrain: { timed: true, what: 'rings', round: true, faster: 'faster than the water!' }, mback: { what: 'of the train', word: 'To the front!', icon: 'ironboot' } };
export const kindOf = (id) => KINDS[id] || KINDS.practice;
/** 23.42 -> '23.4', 83.42 -> '1:23.4' */
export const lap = (s) => { const t = Math.floor(Math.max(0, s) * 10 + 1e-6), m = Math.floor(t / 600), r = (t % 600) / 10; return m ? `${m}:${r.toFixed(1).padStart(4, '0')}` : r.toFixed(1); };
// Strokes of wind, thin at the inner end, in three takes that follow each other like drawings on twos. None of them comes nearer to the middle than the outer sixth.
const take = (seed) => { let q = seed * 7919; const rnd = () => ((q = (q * 16807) % 2147483647) / 2147483647); return Array.from({ length: 15 }, (_, i) => { const a = ((i + rnd() * 0.8) / 15) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), out = 78, inn = 47 + rnd() * 13, w = 0.45 + rnd() * 0.9, k = 1 / Math.max(Math.abs(c), Math.abs(s)); if (k > 1.32) return ''; const [x, y] = [50 + c * k * inn, 50 + s * k * inn], [u, v] = [50 + c * k * out, 50 + s * k * out]; return `M${x.toFixed(1)} ${y.toFixed(1)}L${(u - s * w).toFixed(1)} ${(v + c * w).toFixed(1)}L${(u + s * w).toFixed(1)} ${(v - c * w).toFixed(1)}Z`; }).join(''); };

export function createRun(kit) {
  const { G } = kit, time = h('b.t'), note = h('span.note'), marks = h('span.marks', { 'aria-hidden': true }), sign = h('span.what'), el = h('div.race.cut', { hidden: true, role: 'status' }, sign, h('span.lines', h('span.top', time, note), marks)), count = h('div.getset', { 'aria-hidden': true, hidden: true });
  const rush = h('div.rush', { 'aria-hidden': true, svg: `<svg viewBox="0 0 100 100" preserveAspectRatio="none">${[1, 2, 3].map((n) => `<path d="${take(n)}"/>`).join('')}</svg>` });
  let now = null, was = '', num = null, wind = 0, at = 0, passed = 0, close = false;
  function set(r) {
    now = r || null; el.hidden = !now; kit.root.classList.toggle('racing', !!now); if (!now) { was = ''; num = null; passed = 0; count.hidden = true; return; }
    const { timed, what, round = !timed, word: call, icon: pic } = kindOf(r.kind), got = r.gates || [], hit = got.filter((g) => g === 'done').length, key = [r.kind, r.of, r.best, r.par, r.note, r.mood, got].join(); if (key !== was) {
      if (!was || !was.startsWith(r.kind)) { clear(sign, h('span', { svg: icon(pic || (timed ? 'clock' : 'hoop')) })); marks.className = 'marks ' + (round ? 'hoops' : 'gates') + (round && r.of > 6 ? ' many' : '') + (r.of > 10 ? ' most' : ''); } was = key; marks.style.display = r.of < 2 ? 'none' : '';
      clear(marks, Array.from({ length: r.of }, (_, i) => h('i' + (got[i] ? '.' + got[i] : i === got.length ? '.next' : ''))));
      clear(note, r.note ?? (call ? '' : timed ? (r.best && (!r.par || r.best < r.par) ? `best ${lap(r.best)}` : r.par ? `to beat ${lap(r.par)}` : '') : what)); note.className = 'note' + (r.mood ? ' ' + r.mood : '');
      if (!timed && !(call && close)) time.textContent = call || `${hit} of ${r.of}`; el.setAttribute('aria-label', `${hit} of ${r.of} ${what}`);
      if (got.length > passed && got.at(-1) === 'done') { el.classList.remove('hit'); void el.offsetWidth; el.classList.add('hit'); } passed = got.length;
    }
    if (timed) { const t = lap(r.t || 0); if (time.textContent !== t) time.textContent = t; }
    const c = r.count == null ? null : Math.ceil(r.count); if (c !== num) { num = c; count.hidden = c == null; if (c != null) { count.textContent = c > 0 ? c : 'Go!'; count.classList.remove('pop'); void count.offsetWidth; count.classList.add('pop'); } }
  }

  /* ---- what the engine's race says, in the words of this panel ---- */
  let gates = [], go = 0, told = 0, word = null, end = null; const bus = G.bus;
  bus?.on('race:start', () => { gates = []; go = told = 0; word = end = null; }); bus?.on('race:go', () => { go = 0.9; }); bus?.on('race:end', (r) => { end = r; });
  bus?.on('race:gate', ({ i, ok, split }) => { for (let j = gates.length; j < i; j++) gates[j] = 'missed'; gates[i] = ok ? 'done' : 'missed'; word = !ok ? ['missed!', 'bad'] : Number.isFinite(split) ? [(split < 0 ? '−' : '+') + lap(Math.abs(split)), split <= 0 ? 'good' : 'bad'] : null; told = word ? 1.7 : 0; });
  /** What stands beside the time: how far behind your own best you are, for a moment after each gate; and at the end, how it went. */
  function words(r) {
    if (end && !end.quit) { const left = end.of - end.hit, K = kindOf(r.on); if (K.word) return ['']; if (!K.timed) return left ? [K.what] : ['all of them!', 'good']; return left ? [`${left} missed`, 'bad'] : end.record ? ['your best yet!', 'good'] : r.par && end.secs < r.par ? [K.faster, 'good'] : [`to beat ${lap(r.par)}`]; }
    return told > 0 && word && (kindOf(r.on).timed || word[1] === 'bad') ? word : [];
  }
  /** Cheap: a class, a number and a clock's text. */
  function frame(dt = 0) {
    const r = G.race; if (r && 'on' in r) { go -= dt; told -= dt; if (r.on) { const [text, mood] = words(r); set({ kind: r.on, t: r.secs, gates, of: r.of, best: r.best, par: r.par, count: r.phase === 'count' ? r.count : go > 0 ? 0 : null, note: text, mood }); } else if (now) set(null); { const c = !!kindOf(r.on).word && r.near > 0.6; if (c !== close) { close = c; el.classList.toggle('close', c); if (kindOf(r.on).word) time.textContent = c ? 'Faster!' : kindOf(r.on).word; } } }
    const p = G.player, fly = !!p?.kite?.on, on = fly || !!(p?.board?.on || p?.wire?.on || p?.vines?.on || p?.deep?.on), v = on && p.vel ? Math.hypot(p.vel.x, p.vel.z) - (fly ? 4.5 : 0) : 0, want = on && !calm() && !kit.setting('reduceFlash', false) ? clamp((v - 8.5) / 5, 0, 1) : 0; wind += (want - wind) * 0.08; const q = Math.round(wind * 20) / 20; if (q !== at) { at = q; rush.style.opacity = q * 0.5; rush.classList.toggle('on', q > 0); }
  }
  return { el, count, rush, set, frame, get on() { return !!now; } };
}
