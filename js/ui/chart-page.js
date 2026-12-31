// The chart as a page of the menu: fitted to the page (turned a quarter turn on an upright phone, when that shows more of it), to drag, pinch and read.
// What is on it comes from maps.region(): chart-isle.js, chart-vitrine.js or chart-tapersea.js. The land is inked once for the whole page and once more, finer, for wherever a closer look comes to rest; between the two only finished pictures move.
import { h, clear, every, calm, clamp, quick } from './dom.js';
import { pt, rect } from '../core/view.js';
import { CAST } from './lore.js';
import { here as found } from './place.js';
import { FOAM, INK, PENCIL, SEA, SLATE, make, sight } from './chart-ink.js';

const DEEPEST = 9, NAMES = '"Grenze Gotisch", serif', PLAIN = '"Alegreya Sans", sans-serif';
const FONTS = [`700 22px ${NAMES}`, `italic 500 18px ${PLAIN}`, `800 15px ${PLAIN}`];
const ICONS = {
  in: '<path d="M10.200 2.300h3.700l-.2 8 8-.2v3.800l-8-.1.200 8h-3.800l.1-8-8 .2v-3.800l8 .1z"/>', out: '<path d="m2.200 10.200 19.700-.3-.1 4-19.500.2z"/>',
  me: '<path fill-rule="evenodd" d="M10.900.8h2.300l.2 3.100a8.300 8.300 0 0 1 6.800 6.900l3-.1v2.400l-3 .1a8.300 8.300 0 0 1-6.900 6.900l.1 3h-2.400l-.1-3a8.300 8.300 0 0 1-6.900-6.900l-3 .1v-2.400l3-.1A8.300 8.300 0 0 1 10.900 4zM12 6.600A5.400 5.400 0 1 0 12 17.500 5.400 5.400 0 0 0 12 6.600zM12 8l3 7-3-1.500L9 15z"/>',
  all: '<path d="M2 2.200 9 2v2.900l-3 .1 3.700 3.700-2 2L4 7l-.1 3H1.800zM22 2.100l.1 7.800h-2.200L19.800 7l-3.600 3.700-2-2L17.900 5l-3-.1V2zM2 21.900l-.2-7.800H4L4.200 17l3.600-3.700 2 2L6.100 19l3 .1V22zM22 21.800l-7.100.2v-2.900l3-.1-3.700-3.700 2-2L20 17l.1-3h2.100z"/>',
};
const kept = [];                                                     // the whole land as last inked, a sheet for each storey
/** What somebody is called on a chart: Juno, Old Brack, Captain Finch. */
const firstName = (who) => CAST[who].name.replace(/^(?!Gran |Old |Captain )(\S+) .*/, '$1');
const pic = (id) => `<svg class="ic" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">${ICONS[id]}</svg>`;

/** ctx: { live(hooks) } from the menu's frame. Returns the page's two halves, header and body. */
export function chartPage(kit, maps, ctx) {
  const { G } = kit, R = maps.region(), LABELS = R.labels, st = found(G), f = G.state.flags || {}, W = G.world?.points || {}, errand = G.story?.objective?.() || {}, found0 = maps.marks(); let all = found0, goal = all.find((m) => m.goal);
  const cv = h('canvas', { role: 'img', 'aria-label': describe() }), pulse = h('i.beat', { hidden: true }), say = h('p.sr', { role: 'status' });
  const view = h('div.chartview.cut', { tabindex: '0', role: 'group', 'aria-label': 'The chart. Arrow keys move it once you are close in, plus and minus bring it nearer and further.' + (R.storeys ? ' Page up and page down turn to another sheet.' : '') }, cv, pulse, say);
  const button = (id, name, act) => { const b = h('button.iconbtn.cut', { 'aria-label': name, title: name, svg: pic(id) }); quick(b, () => { kit.sfx('ui_move'); act(); }); return b; };
  const bIn = button('in', 'Closer', () => zoom(1.7)), bOut = button('out', 'Further out', () => zoom(1 / 1.7)), bMe = button('me', 'Find me', () => findMe()), tools = h('div.charttools', bIn, bOut, bMe);

  /* ---------------------------------------------------------------- the storeys */
  const key = (kind, s = 2, y = 40, m = {}) => { const c = make(44, 44), g = c.getContext('2d'); maps.mark(g, { kind, ...m }, 22, y, s); c.className = 'keypic'; c.setAttribute('aria-hidden', 'true'); return c; };
  // A land that lies in storeys (chart-everleaf.js) is a sheet for each, and beside them a tree in three pieces to climb about in: the piece you look at is lit, and a small arrow, or the pennant of your errand, stands in the piece where that is.
  const S = R.storeys, PINS = ['story', 'ask', 'errand', 'heal'], sheetOf = (p) => (S ? R.storeyAt(p?.y, p) : 0), away = (m) => sheetOf(m) - level; let level = 0;
  const TREE = [ // the crown, the branches, the floor: 46 by 46 each, and together one tree
    '<path d="M23 46V34" stroke="#7a5c42" stroke-width="9"/><path d="M9 38C2 33 6 24 13 25 11 13 21 7 27 12 35 7 42 15 38 23 45 25 44 36 36 37 28 42 17 42 9 38Z" class="lv"/><path d="M14 32C18 35 22 34 25 32M27 24C30 26 34 25 36 22" class="vein"/>',
    '<path d="M23-1V47" stroke="#7a5c42" stroke-width="9"/><path d="M4 33H42V37H4ZM6 33V27M40 33V27M6 28H17M29 28H40" stroke="#16202b" stroke-width="2" fill="#d9ad72"/><path d="M29 21H39V10L34 5 29 10Z" fill="#d8604a" stroke="#16202b" stroke-width="1.800"/><circle cx="34" cy="14" r="2.300" fill="#ffd98a"/><path d="M19 9C9 3 4 9 8 14 13 17 17 14 19 9Z" class="lv"/>',
    '<path d="M18.500-1C18.500 18 17 28 5 39 13 38 17 36 20 33L22 41 26 33C29 37 34 39 41 39 30 28 27.500 18 27.500-1Z" fill="#7a5c42" stroke="#16202b" stroke-width="1.800"/><path d="M34 42V35H38V42ZM29.500 35.500C30 29 42 29 42.500 35.500Z" fill="#d85a45" stroke="#16202b" stroke-width="1.500"/><path d="M3 43H43" stroke="#16202b" stroke-width="2"/>'];
  const rungs = !S ? [] : S.map((s, i) => h('button.iconbtn.cut.rung' + (R.state(G).gold ? '.gold' : ''), { role: 'radio', 'aria-label': `${s.name}${i === sheetOf(G.player?.pos) ? ', where you are' : ''}${goal && i === sheetOf(goal) ? ', where your errand is' : ''}`, title: s.name, onclick: () => { kit.sfx('ui_move'); climb(i); }, svg: `<svg viewBox="0 0 46 46" fill="none" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${(R.rungs || TREE)[2 - i]}</svg>` }, i === sheetOf(G.player?.pos) && key('you', 1.150, 25), goal && i === sheetOf(goal) && key('story', 1.300, 32)));
  const trunk = S && h('div.storeys', { role: 'radiogroup', 'aria-label': R.sheets || 'Which part of the tree' }, [...rungs].reverse()), title = h('h2' + (S && R.name.length > 12 ? '.long' : ''), R.name, S && h('small'));
  /** Turn to another sheet. The view stays where it is. */
  function climb(i, quiet) { i = clamp(i, 0, S.length - 1); level = i; if (R.flat) { all = found0.map((m) => R.flat(m, i)); goal = all.find((m) => m.goal); } rungs.forEach((b, q) => b.setAttribute('aria-checked', String(q === i))); clear(title.lastChild, S[i].name.toLowerCase()); if (quiet) return; if (pick && away(pick)) pick = null; clear(say, S[i].name); if (v) { wide = null; ink(); names(); } }

  /* ---------------------------------------------------------------- the view */
  let v = null, home = null, w = 0, H = 0, dpr = 1, fineness = 1, wide = null, fine = null, dirty = true, still = 0, glide = null, shown = [], pick = null, started = false;
  const me = () => { const p = G.player?.pos || st.pos || W.spawn || { x: 0, z: 0 }; return R.flat ? R.flat(p, level) : p; }, yaw = () => G.player?.yaw ?? st.pos?.yaw ?? 0, most = () => Math.max(home.k * 2, DEEPEST);
  const options = () => { const M = maps.walked(); return { ok: (x, z) => M.at(x, z) > 0.5, walked: M.canvas, rose: R.rose(!!home.a), roseSize: clamp(Math.min(w, H) * 0.075, 21, 44), ...R.options(G, maps.log(), level) }; };
  /** The whole land on the page, whichever way round shows more of it. */
  function fit() {
    w = view.clientWidth - 6; H = view.clientHeight - 6; if (w < 40 || H < 40) return false; dpr = Math.min(3, devicePixelRatio || 1); fineness = Math.min(2.25, dpr);   // letters as sharp as the screen allows; the inked sheets a little under that, to spare a phone's memory
    const [n, e] = R.views.map(([a, [x0, x1, z0, z1]]) => ({ a, cx: (x0 + x1) / 2, cz: (z0 + z1) / 2, k: Math.min((w - 14) / (a ? z1 - z0 : x1 - x0), (H - 14) / (a ? x1 - x0 : z1 - z0)), w, h: H }));
    const was = v && home ? { z: v.k / home.k, cx: v.cx, cz: v.cz } : null; home = e.k > n.k * (H > w ? 0.9 : 1.06) ? e : n;   // an upright page keeps the island upright too: one more line of signs under it is no reason to turn it over
     v = { ...home }; if (was && was.z > 1.02) { v.k = Math.min(most(), home.k * was.z); v.cx = was.cx; v.cz = was.cz; hold(); }
    cv.width = Math.round(w * dpr); cv.height = Math.round(H * dpr); wide = fine = null; ink(); return true;
  }
  /** Keep the view on the sheet: nothing past the edges of the whole chart. */
  function hold(q = v) {
    q.k = clamp(q.k, home.k, most()); const s = sight(home), [px, py] = s.dir(q.cx - home.cx, q.cz - home.cz), mx = w / 2 / home.k - w / 2 / q.k, my = H / 2 / home.k - H / 2 / q.k, x = clamp(px, -mx, mx), y = clamp(py, -my, my); q.cx = home.cx + x * s.c + y * s.s; q.cz = home.cz + y * s.c - x * s.s; return q;
  }
  const close = () => v.k > home.k * 1.02, meOn = (V) => { const [x, y] = V.at(me().x, me().z); return [clamp(x, 18, w - 18), clamp(y, 18, H - 18)]; };   // you never leave the page, only its edge
  function ink() {
    if (!wide) { const o = options(), key = [R.id, w, H, fineness, home.a, maps.walked().key, ...['open', 'lit', 'cave', 'wind', 'told', 'hot', 'fen', 'high', 'wires'].map((q) => (Array.isArray(o[q]) ? o[q].length : !!o[q])), o.sum].join('|'); for (const [i, q] of kept.entries()) if (q && (i >= (S?.length || 1) || q.land !== maps.land() || (i === level && q.key !== key))) { q.c.width = q.c.height = 1; kept[i] = null; } wide = kept[level] ||= { key, land: maps.land(), V: sight(home), c: R.chartSheet(sight(home), fineness, maps.land(), o) }; }   // open the page twice in the same place and it is ready the second time
    if (fine) fine.c.width = fine.c.height = 1; fine = close() ? { V: sight(v), c: R.chartSheet(sight(v), fineness, maps.land(), options()) } : null;
    shown = letter(sight(v)); dirty = true; still = -1;
  }
  const moved = () => { dirty = true; still = 0; };
  /** Bring the view to rest somewhere, smoothly unless less motion was asked for. */
  function go(to) { hold(to); if (calm()) { v = { ...v, ...to }; glide = null; ink(); names(); return; } glide = { a: { ...v }, b: to, t: 0 }; names(to); }
  /** Closer or further by q, about a point on the page (its middle, if none is given). */
  function zoom(q, X = w / 2, Y = H / 2) { const from = glide?.b || v, [x, z] = sight({ ...v, ...from }).back(X, Y), k = clamp(from.k * q, home.k, most()); go({ k, cx: x - (x - from.cx) * (from.k / k), cz: z - (z - from.cz) * (from.k / k) }); }
  const lookAt = (p, k = Math.max(v.k, home.k * 2.4)) => go({ k: Math.min(k, most()), cx: p.x, cz: p.z });
  const onMe = (q = v) => { const p = hold({ ...q, cx: me().x, cz: me().z }); return q.k > home.k * 1.5 && Math.hypot(p.cx - q.cx, p.cz - q.cz) * q.k < 6; };
  const findMe = () => { pick = null; const s = sheetOf(me()); if (s !== level) { climb(s); lookAt(me()); return; } if (onMe()) go({ ...home }); else lookAt(me()); };
  function names(q = v) { const here = onMe(q) && !away(me()), n = here ? R.whole : 'Find me'; if (bMe.title !== n) { bMe.setAttribute('aria-label', n); bMe.title = n; bMe.innerHTML = pic(here ? 'all' : 'me'); } bIn.disabled = q.k > most() * 0.99; bOut.disabled = q.k < home.k * 1.01; }

  /* ---------------------------------------------------------------- lettering */
  const STYLE = { place: [22, 21, NAMES, INK, 5.5, '700'], zone: [18, 18, PLAIN, '#33502f', 4.5, 'italic 500'], water: [18, 18, PLAIN, SEA, 4, 'italic 500'], small: [16, 17, PLAIN, INK, 4.5, '800'], told: [16, 18, PLAIN, INK, 5, '800'] };
  const meets = (a, b, m = 0) => a[0] < b[2] + m && a[2] > b[0] - m && a[1] < b[3] + m && a[3] > b[1] - m;
  /** Letter the chart for where it has come to rest. Names go down most important first, each in the best of its places that is on the page and clear of everything already there: over water before land, off the landmarks, or not at all. */
  function letter(V) {
    const g = cv.getContext('2d'), out = [], z = v.k / home.k, M = maps.walked(), c = maps.log(), keep = [], side = home.a ? 'e' : 'n', t = tools.getBoundingClientRect(), r0 = view.getBoundingClientRect(); g.setTransform(1, 0, 0, 1, 0, 0);
    if (t.width && t.right > r0.left && t.left < r0.right && t.bottom > r0.top && t.top < r0.bottom) { const a = rect(tools), b = rect(view); keep.push([a.left - b.left - 7, a.top - b.top - 7, a.left - b.left + a.width + 1, a.top - b.top + a.height + 1]); } if (trunk) { const a = rect(trunk), b = rect(view); keep.push([a.left - b.left - 5, a.top - b.top - 7, a.left - b.left + a.width + 7, a.top - b.top + a.height + 3]); }
    { const [x, y] = meOn(V); keep.push([x - 14, y - 14, x + 14, y + 14]); } for (const m of all) { const [x, y] = V.at(m.x, m.z), big = PINS.includes(m.kind); if (!big && away(m)) continue; if (big) keep.push([x - 11, y - 32, x + 11, y + 4]); else if (m.kind === 'person' && z > 1.6) keep.push([x - 9, y - 17, x + 9, y + 2]); }
    { const o = options(), [x, y] = V.at(...o.rose), r = o.roseSize * (1 + (z - 1) * 0.35) + 4; keep.push([x - r, y - r, x + r, y + r]); }
    const soft = R.soft(V, level);
    const lay = (L, kind, spots, ink, must) => {
      const [size, lead, face, colour, halo, weight] = STYLE[kind]; g.font = L.hand?.(f) ? `700 ${size + 2}px ${NAMES}` : `${weight} ${size}px ${face}`; /* as byHand writes it: wider, and with a line under it */ let done = null, least = { place: 40, told: 90, small: 14 }[kind] || 10; const L0 = maps.land(), dry = (X, Y) => { const [x, z] = V.back(X, Y); return L0.wet ? !L0.wet(x, z) : L0.at(L0.f.shore, x, z) < 1; };   // beyond its limit a name is better left off than put in the wrong place
      (home.a ? [L.short, L.text] : [L.text, L.short]).filter(Boolean).map((s) => s.split('|')).forEach((lines, turn) => {   // a turned page is narrow, so names there go on two lines first
        const wide2 = Math.max(...lines.map((s) => g.measureText(s).width)) + (kind === 'zone' ? lines[0].length * 0.6 : 0), tall = lines.length * lead + (L.hand?.(f) ? 5 : 0);
        spots(wide2, tall).forEach(([x, y], i) => {
          const X = clamp(x, wide2 / 2 + 10, w - wide2 / 2 - 10), Y = clamp(y, tall / 2 + 10, H - tall / 2 - 10), off = Math.hypot(X - x, Y - y); if (off > (must ? 90 : 42)) return; const b = [X - wide2 / 2, Y - tall / 2, X + wide2 / 2, Y + tall / 2]; if (keep.some((q) => meets(b, q, 4))) return;
          let cost = i * 1.3 + turn * 2.5 + off * 0.1; const land = kind === 'water' ? 4 : kind === 'place' ? 0.8 : 0; if (land) for (const u of [0, 0.5, 1]) for (const t of [0.15, 0.85]) if (dry(b[0] + (b[2] - b[0]) * u, b[1] + (b[3] - b[1]) * t)) cost += land; for (const q of soft) cost += Math.max(0, Math.min(b[2], q[2]) - Math.max(b[0], q[0])) * Math.max(0, Math.min(b[3], q[3]) - Math.max(b[1], q[1])) * q[4]; if (cost < least) { least = cost; done = { lines, X, Y, b }; }
        });
      });
      if (!done) return; keep.push(done.b); const [wx, wz] = V.back(done.X, done.Y); out.push({ lines: done.lines, x: wx, z: wz, size, lead, font: g.font, colour: ink || colour, halo, kind, rubbed: L.rubbed?.(f) ? done.b[2] - done.b[0] : 0, hand: !!L.hand?.(f) });
    };
    const round = (x, z, up = 14, dn = 12) => (a, b) => { const [X, Y] = V.at(x, z); return [[X, Y + dn + b / 2], [X, Y - up - b / 2], [X + a / 2 + 14, Y], [X - a / 2 - 14, Y], [X + a / 2 + 6, Y + dn + b / 2], [X - a / 2 - 6, Y + dn + b / 2], [X + a / 2 + 6, Y - up - b / 2], [X - a / 2 - 6, Y - up - b / 2]]; };
    if (pick) lay({ text: pick.name }, 'told', round(pick.x, pick.z, 26, 8), null, true);
    for (const L of LABELS) {
      if ((L.near && z < L.near) || (L.on && !L.on.includes(level)) || (L.when && !L.when(f, c))) continue; const known = R.reached && !R.reached(f, level) && L.kind !== 'water' ? false : L.far && !['place'].includes(L.kind) ? true : R.whole2?.includes(level) || M.at(...L.at) > 0.5 || (L.hidden && c.cave); if (!known && !L.far && !L.when) continue;
      const [ax, ay] = V.at(...L.at), about = ax > -20 && ay > -20 && ax < w + 20 && ay < H + 20, set = (L[side] || []).map(([x, y]) => V.at(x, y)).filter(([x, y]) => x > 0 && y > 0 && x < w && y < H); if (!about && !set.length) continue;
      const near = round(...L.at, L.kind === 'place' ? 22 : 16, L.kind === 'zone' ? 8 : 16); lay(L, L.kind, (a, b) => (z < 1.5 ? [...set, ...(about ? near(a, b) : [])] : [...(about ? near(a, b) : []), ...set]), known ? null : PENCIL);
    }
    if (z > 2) for (const m of all) if (CAST[m.who] && m !== pick && !away(m)) lay({ text: firstName(m.who) }, 'small', round(m.x, m.z, m.kind === 'person' ? 17 : 34, 3));
    // soundings, wherever the water has room for one
    g.font = `italic 500 15px ${PLAIN}`; let n = 0, was = 0; for (const q of (R.flat && level === (R.still ?? 0)) || R.dry === level ? [] : maps.land().depths) { if (n > 26 + z * 5) break; if (q.ghost && was > 9 + z * 4) continue; const [X, Y] = V.at(q.x, q.z), b = [X - 11, Y - 9, X + 11, Y + 9]; if (X < 18 || Y < 18 || X > w - 18 || Y > H - 18 || keep.some((o) => meets(b, o, 8)) || (q.room ?? maps.land().at(maps.land().f.shore, q.x, q.z)) * v.k < (q.ghost ? 15 : 26)) continue; keep.push(q.ghost ? [X - 42, Y - 34, X + 42, Y + 34] : [X - 34, Y - 30, X + 34, Y + 30]); out.push({ lines: [String(q.n)], x: q.x, z: q.z, size: 15, lead: 15, font: g.font, colour: q.ghost ? '#2f7f8b' : '#3c8089', halo: 0, kind: 'deep', faint: q.ghost ? 0.5 : 1 }); if (q.ghost) was++; else n++; }
    return out;
  }

  /* ---------------------------------------------------------------- putting it on the page */
  function paint() {
    const g = cv.getContext('2d'), V = sight(v), z = v.k / home.k; g.setTransform(dpr, 0, 0, dpr, 0, 0); g.fillStyle = '#e4f3ef'; g.fillRect(0, 0, w, H); g.imageSmoothingQuality = 'high';
    for (const s of [wide, fine]) if (s) { const q = v.k / s.V.k, [X, Y] = V.at(...s.V.back(0, 0)); if (s === wide && fine && fine.V.k === v.k && Math.abs(fine.V.cx - v.cx) + Math.abs(fine.V.cz - v.cz) < 1e-6) continue; g.drawImage(s.c, X, Y, s.V.w * q, s.V.h * q); }
    g.textAlign = 'center'; g.lineJoin = 'round';
    for (const L of shown) if (L.kind === 'deep') letters(g, V, L);
    const s = clamp(0.95 * (v.k / 1.9) ** 0.3, 0.92, 1.35), order = { person: 1, heal: 2, ask: 3, errand: 3, story: 4 }, off = [];
    for (const m of [...all].sort((a, b) => (order[a.kind] || (a.found ? 0 : -1)) - (order[b.kind] || (b.found ? 0 : -1)) || a.z - b.z)) {
      const [X, Y] = V.at(m.x, m.z), pin = PINS.includes(m.kind), other = away(m); if (other && !pin) continue; if (X < 12 || Y < 12 || X > w - 12 || Y > H - 6) { if (pin) off.push([m, X, Y]); continue; }
      maps.mark(g, m.kind === 'person' && z < 1.6 ? { ...m, kind: 'folk' } : m, X, Y, pin ? 1.5 : s); if (other) maps.arrows(g, X + 14, Y - 15, other > 0, 0.5);
    }
    for (const L of shown) if (L.kind !== 'deep') letters(g, V, L);
    { const other = away(me()), at = meOn(V); if (other) g.globalAlpha = 0.6; maps.mark(g, { kind: 'you', tilt: Math.PI - yaw() + v.a }, ...at, 1.12); g.globalAlpha = 1; if (other) maps.arrows(g, at[0] + 17, at[1], other > 0, 0.5); }
    for (const [m, X, Y] of off.sort((a) => (a[0].kind === 'story' ? 1 : -1))) { const x = clamp(X, 9, w - 9), y = clamp(Y, 9, H - 9), q = Math.hypot(X - w / 2, Y - H / 2); if (q < 1) continue; maps.mark(g, { kind: m.kind, tilt: Math.atan2(Y - H / 2, X - w / 2) - Math.PI / 2 }, clamp(x, 15, w - 15), clamp(y, 15, H - 15), 1.35); }
    edge(g, V);
    const at = goal && V.at(goal.x, goal.z); pulse.hidden = !at || !!away(goal) || at[0] < 14 || at[1] < 14 || at[0] > w - 14 || at[1] > H - 14; if (at) pulse.style.transform = `translate(${at[0].toFixed(1)}px,${at[1].toFixed(1)}px)`;
  }
  function letters(g, V, L) {
    if (L.faint) g.globalAlpha = L.faint;
    if (L.rubbed) { const [X, Y] = V.at(L.x, L.z), a = L.rubbed / 2; g.lineCap = 'round'; g.strokeStyle = '#edf7f3'; for (let i = 0; i < 9; i++) { const y = Y + (i - 4) * 4.2, u = a * (0.72 + ((i * 7) % 5) * 0.09); g.beginPath(); g.moveTo(X - u, y + 3); g.quadraticCurveTo(X, y - 2, X + u, y - 3); g.globalAlpha = 0.6; g.lineWidth = 6; g.stroke(); } g.globalAlpha = 0.16; g.strokeStyle = SEA; g.lineWidth = 1; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(X - a * 0.8, Y + (i - 2) * 6 + 2); g.lineTo(X + a * 0.7, Y + (i - 2) * 6 - 3); g.stroke(); } g.globalAlpha = 1; return; }   // somebody has rubbed a name out here, and nobody can say whose
    const [X, Y] = V.at(L.x, L.z), top = Y - ((L.lines.length - 1) * L.lead) / 2 + L.size * 0.33; g.font = L.font; if ('letterSpacing' in g) g.letterSpacing = L.kind === 'zone' ? '0.6px' : '0px';
    if (L.halo) { g.strokeStyle = L.kind === 'water' ? '#d3eeea' : '#f3f8f2'; g.lineWidth = L.halo; for (const pass of [0.55, 1]) { g.globalAlpha = pass; g.lineWidth = L.halo * (pass < 1 ? 1.5 : 1); L.lines.forEach((s, i) => g.strokeText(s, X, top + i * L.lead)); } g.globalAlpha = 1; }
    if (L.hand) return byHand(g, X, top, L);
    g.fillStyle = L.colour; L.lines.forEach((s, i) => g.fillText(s, X, top + i * L.lead)); g.globalAlpha = 1; if ('letterSpacing' in g) g.letterSpacing = '0px';
  }
  /** A name you have written in yourself, a little uphill, over the place where the old one was rubbed out. */
  function byHand(g, X, top, L) { g.save(); g.translate(X, top); g.rotate(-0.045); g.font = `700 ${L.size + 2}px ${NAMES}`; g.fillStyle = '#17777c'; L.lines.forEach((s, i) => g.fillText(s, 0, i * (L.lead + 1))); g.strokeStyle = '#17777c'; g.lineWidth = 1.4; g.lineCap = 'round'; const a = g.measureText(L.lines.at(-1)).width / 2, y = (L.lines.length - 1) * (L.lead + 1) + 6; g.beginPath(); g.moveTo(-a, y + 1); g.quadraticCurveTo(0, y - 2.500, a, y); g.stroke(); g.restore(); }
  /** The ruled margin of a sea chart. Each black or white length is ten metres, so it creeps and stretches with the view. */
  function edge(g, V) {
    const b = 4.5; g.fillStyle = FOAM; for (const r of [[0, 0, w, b + 2], [0, H - b - 2, w, b + 2], [0, 0, b + 2, H], [w - b - 2, 0, b + 2, H]]) g.fillRect(...r); g.fillStyle = SLATE; const step = 10 * v.k * (v.k * 10 < 13 ? 2 : 1), [ox, oy] = V.at(0, 0);
    for (let x = ((ox % (step * 2)) + step * 2) % (step * 2) - step * 2; x < w; x += step * 2) for (const y of [1, H - b - 1]) g.fillRect(Math.max(b + 1, x), y, Math.min(w - b - 1, x + step) - Math.max(b + 1, x), b); for (let y = ((oy % (step * 2)) + step * 2) % (step * 2) - step * 2; y < H; y += step * 2) for (const x of [1, w - b - 1]) { const a = Math.max(b + 1, y), e = Math.min(H - b - 1, y + step); if (e > a) g.fillRect(x, a, b, e - a); }
    g.strokeStyle = INK; g.lineWidth = 1.2; g.strokeRect(b + 2, b + 2, w - 2 * b - 4, H - 2 * b - 4); g.fillStyle = INK; for (const x of [0, w - b - 2]) for (const y of [0, H - b - 2]) g.fillRect(x, y, b + 2, b + 2);
  }

  /* ---------------------------------------------------------------- hands */
  const fingers = new Map(); let trail = 0, down = 0, tapped = 0;
  const here = (e) => { const [x, y] = pt(e), r = rect(cv); return [x - r.left, y - r.top]; };
  const spread = () => { const [a, b] = [...fingers.values()]; return b ? [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.hypot(a[0] - b[0], a[1] - b[1])] : [...a, 0]; };
  /** Slide and stretch the sheet so that what was under the fingers still is. */
  function drag(from, to) {
    const V = sight(v), [x, z] = V.back(from[0], from[1]), k = from[2] > 20 && to[2] > 20 ? clamp((v.k * to[2]) / from[2], home.k, most()) : v.k, U = sight({ ...v, k }), [x2, z2] = U.back(to[0], to[1]); v = hold({ ...v, k, cx: v.cx + x - x2, cz: v.cz + z - z2 }); moved(); names();
  }
  cv.addEventListener('pointerdown', (e) => { if (e.button) return; e.preventDefault(); cv.setPointerCapture?.(e.pointerId); fingers.set(e.pointerId, here(e)); glide = null; if (fingers.size === 1) { trail = 0; down = e.timeStamp; } else trail = 99; view.classList.add('held'); });
  cv.addEventListener('pointermove', (e) => { if (!fingers.has(e.pointerId) || !v) return; const a = spread(); fingers.set(e.pointerId, here(e)); const b = spread(); trail += Math.hypot(b[0] - a[0], b[1] - a[1]) + Math.abs(b[2] - a[2]); if (trail > 7) drag(a, b); });
  for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) cv.addEventListener(t, (e) => { const p = fingers.get(e.pointerId); if (!p) return; fingers.delete(e.pointerId); if (!fingers.size) view.classList.remove('held'); if (t === 'pointerup' && trail <= 7 && e.timeStamp - down < 500) tap(p, e.timeStamp); });
  cv.addEventListener('wheel', (e) => { e.preventDefault(); if (!v) return; const p = here(e), q = Math.exp(-clamp(e.deltaY * (e.deltaMode ? 24 : 1), -160, 160) * 0.0022), V = sight(v), [x, z] = V.back(...p), k = clamp(v.k * q, home.k, most()), [x2, z2] = sight({ ...v, k }).back(...p); glide = null; v = hold({ ...v, k, cx: v.cx + x - x2, cz: v.cz + z - z2 }); moved(); names(); }, { passive: false });
  /** A tap names the nearest mark, or clears the last one named; two quick ones on open ground look closer. */
  function tap([X, Y], t) {
    const V = sight(v), near = all.filter((m) => m.name && (PINS.includes(m.kind) || !away(m))).map((m) => { const [x, y] = V.at(m.x, m.z); return [Math.hypot(x - X, y - (m.kind === 'ask' || m.kind === 'errand' ? 14 : 6) - Y), m]; }).sort((a, b) => a[0] - b[0])[0];
    if (t - tapped < 350 && !(near?.[0] < 24)) { tapped = 0; zoom(v.k > most() * 0.9 ? 0.01 : 2.2, X, Y); return; } tapped = t; const was = pick; pick = near?.[0] < 24 && near[1].x !== was?.x ? near[1] : null; if (pick || was) { kit.sfx('ui_tick'); if (pick && away(pick)) pick = { ...pick, name: `${pick.name}, ${S[sheetOf(pick)].in}` }; clear(say, pick?.name || ''); shown = letter(V); dirty = true; }
  }
  /** Arrow keys and the D-pad: move the sheet while there is more of it that way, then let the focus go on to the buttons. */
  function push(dx, dy) { if (document.activeElement !== view || !v || !close()) return false; const from = glide?.b || { ...v }, q = Math.min(w, H) * 0.3 / from.k, s = sight(home), to = hold({ k: from.k, cx: from.cx + (dx * s.c + dy * s.s) * q, cz: from.cz + (dy * s.c - dx * s.s) * q }); if (Math.hypot(to.cx - from.cx, to.cz - from.cz) * from.k < 3) return false; go(to); return true; }
  const KEYS = { Equal: () => zoom(1.7), NumpadAdd: () => zoom(1.7), Minus: () => zoom(1 / 1.7), NumpadSubtract: () => zoom(1 / 1.7), Digit0: () => go({ ...home }), Numpad0: () => go({ ...home }), Home: () => go({ ...home }), KeyC: findMe, ...(S && { PageUp: () => climb(level + 1), PageDown: () => climb(level - 1) }) }, DIR = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1], KeyA: [-1, 0], KeyD: [1, 0], KeyW: [0, -1], KeyS: [0, 1] };
  ctx.live?.({ dir: push, key(e) { if (!v || e.ctrlKey || e.metaKey) return false; if (KEYS[e.code]) { KEYS[e.code](); return true; } if (DIR[e.code]) return push(...DIR[e.code]); if (['Enter', 'Space'].includes(e.code) && document.activeElement === view) { if (!e.repeat) findMe(); return true; } return false; } });
  view.addEventListener('click', (e) => { if (e.target === view) findMe(); });        // the pad's A button on the chart itself

  /* ---------------------------------------------------------------- the clock */
  const watch = new ResizeObserver(() => { if (started && (Math.abs(view.clientWidth - 6 - w) > 1 || Math.abs(view.clientHeight - 6 - H) > 1)) { fit(); names(); } }); watch.observe(view);
  every((dt) => {
    if (!view.isConnected) { watch.disconnect(); if (fine) fine.c.width = fine.c.height = 1; cv.width = cv.height = 1; return false; }
    if (!started) { if (!fit()) return true; started = true; names(); document.fonts && Promise.all(FONTS.map((q) => document.fonts.load(q))).then(() => { if (v) { shown = letter(sight(v)); dirty = true; } }).catch(() => {}); }
    if (glide) { glide.t = Math.min(1, glide.t + dt / 0.28); const q = 1 - (1 - glide.t) ** 3, { a, b } = glide, k = a.k * (b.k / a.k) ** q, u = Math.abs(b.k - a.k) < 1e-6 ? q : (1 / a.k - 1 / k) / (1 / a.k - 1 / b.k); v = { ...v, k, cx: a.cx + (b.cx - a.cx) * u, cz: a.cz + (b.cz - a.cz) * u }; dirty = true; if (glide.t >= 1) { v = { ...v, ...b }; glide = null; ink(); names(); } }
    else if (still >= 0 && !fingers.size && (still += dt) > 0.13) ink();                    // come to rest: ink it again at this size
    if (dirty) { dirty = false; paint(); } return true;
  });

  /* ---------------------------------------------------------------- the legend */
  const count = (kind, n, of, name) => h('li', key(kind, 2.9, 36), h('span', h('b', `${n} of ${of}`), ` ${name}`)), line = (kind, name, s, y) => h('li.sign-' + kind, key(kind, s, y), h('span', name));
  const signs = (R.signs?.(G) || []).map((q) => line(...q)), wants = all.some((m) => m.kind === 'ask'), owed = all.some((m) => m.kind === 'errand'), F = R.finds, tally = (k, list) => count(F[k].kind, list?.length || 0, F[k].of, F[k].many), side = h('div.legend', h('ul.tally', tally('stone', st.stones), tally('shard', st.shards), tally('chest', st.chests)),
    h('ul.signs', R.signsFirst && signs, line('you', 'You', 2, 23), goal && line('story', 'Errand', 2.1, 41), all.some((m) => m.kind === 'heal') && line('heal', 'Healer', 2.1, 41), wants && line('ask', 'Someone to ask', 2.1, 41), owed && line('errand', 'A kindness owed', 2.1, 41), all.some((m) => m.kind === 'person') && line('folk', 'Townsfolk', 3.1, 37), line('chestless', 'Not found yet', 2.9, 36), R.options(G, maps.log()).wind && line('wind', 'Wind to ride', 3, 36), !R.signsFirst && signs));
  function describe() { return R.about + (maps.walked().canvas ? ' Ground you have not walked is only in pencil.' : ''); }
  const task = !errand.text ? null : goal ? h('button.errand.cut', { 'aria-label': `Your errand: ${errand.text}. Show it on the chart.`, onclick: () => { if (v) { kit.sfx('ui_move'); if (away(goal)) climb(sheetOf(goal)); lookAt(goal); } } }, errand.text) : h('p.errand.cut', errand.text);
  if (S) climb(sheetOf(me()), true); return [h('header.chartat', title, task), h('div.charting', view, side, tools, trunk)];
}
