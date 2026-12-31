// The chart: where you have walked, what you have found, the marks that stand for it all, and the small round copy in the corner of the screen.
// One chart to a region: chart-isle.js, chart-vitrine.js, chart-tapersea.js say what is on each and who surveys and draws it, and put themselves in CHARTS (charts.js) when they are fetched. chart-page.js is the full page in the menu.
import { h, clamp, every } from './dom.js';
import { view } from '../core/view.js';
import { icon } from './icons.js';
import { CAST, landOf, stampOf } from './lore.js';
import { here, mender } from './place.js';
import { regionOf } from '../region.js';
import { smooth, vnoise } from '../world/util.js';
import { CHARTS } from './charts.js';
import { AQUA, BRASS, INK, P, RED, SLATE, WIND, make, press, sight, trace } from './chart-ink.js';

/* ---------------------------------------------------------------- marks: a foot at (0, 0), see press() in chart-ink.js */
const TAG = (c) => [['M0 0-5.4-5.800V-17H5.400V-5.800Z', c, 0], ['M0 0-5.400-5.800V-17H-1.900V-2Z', '#ffffff59', 0], ['M0 0-5.400-5.800V-17H5.400V-5.800Z', null, 1.7]];   // the pennant that floats over whoever matters next
const DROP = 'M.2-9.600 3.700-3.400.1.6-3.600-3.700Z', SLATEUP = 'M-2.500.5-3.200-5.400-1.500-9.200 1.600-8.400 3-4.200 2.300.5Z', BOX = 'M-4.700.3V-4.900C-4.700-7.600 4.700-7.600 4.700-4.900V.3Z', GHOST = ['#f4faf6d9', 1.25, '#24384a', [1.5, 1.9]];
const PICS = {
  story: [...TAG(RED), ['M0-15 2.700-11.300 0-7.600-2.700-11.300Z', '#fff', 0]], ask: [...TAG(AQUA), ['M-2.300-12.600C-2.300-15.300 2.500-15.300 2.300-12.700 2.200-11 .1-11 0-9.200M0-6.900V-6.800', null, 2, INK]], errand: [...TAG(BRASS), ['M-3-7.700C-2.200-8.900-2.300-13.700 0-14 2.300-13.700 2.200-8.900 3-7.700Z', INK, 0]],
  heal: [...TAG('#1a7f55'), ['M-1.300-15.300H1.300V-12.800H3.800V-10.300H1.300V-7.800H-1.300V-10.300H-3.800V-12.800H-1.300Z', '#fff', 0]],
  shard: [[DROP, AQUA, 0], ['M.2-9.600.1.6-3.600-3.700Z', '#ffffff8c', 0], [DROP, null, 1.3]],
  stone: [[SLATEUP, '#9ba6a4', 1.3], ['M-1.100-6.700 1-4.900-1-3.200 1-1.600', null, 1.7, '#38c9b4']],
  chest: [['M-4.900-4.500-4-7.900H4L4.900-4.500Z', '#5e3d28', 1.2], ['M-4.600.3V-4H4.600V.3Z', '#9a6c46', 1.2], ['M-3.900-4H3.900V-2.900H-3.900Z', '#2a2118', 0], ['M-2.700.3V-2.600M2.700.3V-2.600', null, 1.5, BRASS]],
  shardless: [[DROP, ...GHOST]], stoneless: [[SLATEUP, ...GHOST]], chestless: [[BOX, ...GHOST]], wind: WIND,
};
const picture = (kind) => PICS[kind] || Object.values(CHARTS).find((R) => R.pics?.[kind])?.pics[kind] || PICS.story;     // a region may bring marks of its own
const emblems = new Map(), emblem = (id) => { let e = emblems.get(id); if (!e) emblems.set(id, (e = [...icon(id).matchAll(/ d="([^"]+)"/g)].map((m) => P(m[1])))); return e; };
/** An icon from the game's own set, on canvas, r from its middle to its edge. */
const seal = (g, id, x, y, r, c) => { g.save(); g.translate(x - r, y - r); g.scale(r / 12, r / 12); g.fillStyle = c; for (const p of emblem(id)) g.fill(p, 'evenodd'); g.restore(); };
/** One mark, its foot at (x, y), s pixels to its unit (most are 9 or so units tall, pennants 17). m: { kind, who?, tilt? } */
export function mark(g, m, x, y, s) {
  if (m.kind === 'you') { g.save(); g.translate(x, y); g.rotate(m.tilt || 0); g.scale(s, s); const p = P('M0-9.500 6.600 7.200 0 3.600-6.600 7.200Z'); g.lineJoin = 'round'; g.lineWidth = 6.400; g.strokeStyle = '#eafffa'; g.stroke(p); g.lineWidth = 3.800; g.strokeStyle = INK; g.stroke(p); g.fillStyle = '#fff'; g.fill(p); g.fillStyle = '#9fd9d2'; g.fill(P('M0-9.500 6.600 7.200 0 3.600Z')); g.restore(); return; }
  if (m.kind === 'omen') { g.beginPath(); g.arc(x, y, s * 3.4, 0, 7); g.fillStyle = SLATE; g.strokeStyle = '#eafffa'; g.lineWidth = s * 1.6; g.stroke(); g.fill(); return; }
  if (m.kind === 'folk') { const c = CAST[m.who]?.colour || BRASS; press(g, [['M-3.300.3C-3.500-3.400 3.500-3.400 3.300.3ZM0-6.700A1.900 1.900 0 1 1 0-2.900 1.900 1.900 0 0 1 0-6.700Z', '#f4fbf8', 3.6], ['M-3.300.3C-3.500-3.400 3.500-3.400 3.300.3Z', c, 1.1], ['M0-6.700A1.900 1.900 0 1 1 0-2.900 1.900 1.900 0 0 1 0-6.700Z', '#f3dcc0', 1.1]], x, y, s * 1.55); return; }
  if (m.kind === 'person') { const c = CAST[m.who]?.colour || BRASS; g.beginPath(); for (let i = 0; i < 11; i++) { const a = i * 0.5712, r = s * (6.6 + (i % 3) * 0.35); g[i ? 'lineTo' : 'moveTo'](x + Math.sin(a) * r, y - s * 6 - Math.cos(a) * r); } g.closePath(); g.fillStyle = c; g.fill(); g.strokeStyle = INK; g.lineWidth = 1.5; g.lineJoin = 'round'; g.stroke(); seal(g, stampOf(m.who), x, y - s * 6, s * 4.3, INK); return; }
  press(g, picture(m.kind), x, y, s, { tilt: m.tilt || 0 });
}

/* ---------------------------------------------------------------- where you have been */
const CELL = 9, squares = new Map();                                // a row of squares is the bits of one number: 31 by 19 of them on the isle, 29 by 21 in the Vitrine
const paper = (R) => { let q = squares.get(R.id); if (!q) { const B = R.bounds, COLS = Math.ceil((B.maxX - B.minX) / CELL), ROWS = Math.ceil((B.maxZ - B.minZ) / CELL); squares.set(R.id, (q = { B, COLS, ROWS, blank: () => ({ rows: Array(ROWS).fill(0), cave: false }), middle: (i, j) => [B.minX + (i + 0.5) * CELL, B.minZ + (j + 0.5) * CELL] })); } return q; };

export function createChart(kit) {
  const { G } = kit; let last = null, mask = null;
  /** The chart of the land that stands; js/region.js has had it fetched before the land was built. */
  const region = () => CHARTS[G.world ? landOf(G) : regionOf(G.state)] || CHARTS.isle, land = () => region().survey(G.world);
  G.bus?.on('story:flag', ({ id }) => { if (id === region().blankOn) here(G).charted = paper(region()).blank(); });   // a new journey starts on blank paper

  /* ---- charted = { rows: [a number for each row], cave }, kept with whatever else has been found in the region ---- */
  function walk(log, x, z, r, y = 99) { // you can see down off a cliff, but not up onto one
    const { B, COLS, ROWS, middle } = paper(region()), n = Math.ceil(r / CELL), i0 = Math.floor((x - B.minX) / CELL), j0 = Math.floor((z - B.minZ) / CELL), L = land();
    for (let j = Math.max(0, j0 - n); j <= Math.min(ROWS - 1, j0 + n); j++) for (let i = Math.max(0, i0 - n); i <= Math.min(COLS - 1, i0 + n); i++) { const [a, b] = middle(i, j); if ((log.rows[j] >> i) & 1 || Math.hypot(a - x, b - z) > r || L.h(a, b) > y + 4.5) continue; log.rows[j] |= 1 << i; }
  }
  /** For saves from before the chart kept count: what the story has walked through, and wherever something was found. */
  function remember(st) {
    const R = region(), { COLS, ROWS, middle, blank } = paper(R), f = G.state.flags || {}, log = { ...blank(), cave: R.inCave(f) }, been = new Set(Object.keys(R.passed).filter((k) => f[k]).flatMap((k) => R.passed[k])), L = land(), W = G.world?.points || {};
    for (let j = 0; j < ROWS; j++) for (let i = 0; i < COLS; i++) { const [x, z] = middle(i, j); if (been.has(L.area(x, z))) log.rows[j] |= 1 << i; }
    for (const k of ['stones', 'shards', 'chests']) for (const i of st[k] || []) { const p = W[k]?.[i]; if (!p) continue; if (L.inCave(p)) log.cave = true; else walk(log, p.x, p.z, 17, p.y); }   // wherever something was found, somebody walked
    if (st.pos) walk(log, st.pos.x, st.pos.z, 24, st.pos.y); return log;
  }
  const log = () => { const st = here(G), c = st.charted; return c?.rows?.length === paper(region()).ROWS ? c : (st.charted = remember(st)); };
  /** Call it as often as you like with where the player is. */
  function visit(p) {
    const c = log(); if (last && last.log === c && Math.hypot(p.x - last.x, p.z - last.z) < 1.5) return; last = { x: p.x, z: p.z, log: c };
    if (G.world?.inCave) { c.cave = true; return; } walk(c, p.x, p.z, 25 + clamp(((p.y ?? 0) - land().h(p.x, p.z)) * 1.2, 0, 20), p.y);
  }
  /** How well each point of the ground has been walked, with the ragged edge a wash dries to. at(x, z) is 0 to 1; canvas is null once every scrap of land is inked. */
  function walked() {
    const c = log(), key = c.rows.join(); if (mask?.key === key && mask.land === land()) return mask; const L = land(), { B: BOUNDS, COLS, ROWS } = paper(region()), { W, H, x0, z0, cell, shore } = L.f, a = new Float32Array(W * H); let gaps = 0;
    const raw = (i, j) => (i < 0 || j < 0 || i >= COLS || j >= ROWS ? 0 : (c.rows[j] >> i) & 1), soft = new Float32Array(COLS * ROWS), bit = (i, j) => (i < 0 || j < 0 || i >= COLS || j >= ROWS ? 0 : soft[j * COLS + i]);
    for (let j = 0; j < ROWS; j++) for (let i = 0; i < COLS; i++) soft[j * COLS + i] = Math.min(1, (4 * raw(i, j) + 2 * (raw(i - 1, j) + raw(i + 1, j) + raw(i, j - 1) + raw(i, j + 1)) + raw(i - 1, j - 1) + raw(i + 1, j - 1) + raw(i - 1, j + 1) + raw(i + 1, j + 1)) / 14);   // blurred by a square, so that the edge has room to wander
    for (let j = 0, k = 0; j < H; j++) for (let i = 0; i < W; i++, k++) {
      const sea = smooth(6, 20, shore[k]); if (sea === 1) { a[k] = 1; continue; } const x = x0 + i * cell, z = z0 + j * cell, u = clamp((x - BOUNDS.minX) / CELL - 0.5, 0, COLS - 1), v = clamp((z - BOUNDS.minZ) / CELL - 0.5, 0, ROWS - 1), q = Math.floor(u), r = Math.floor(v), s = u - q, t = v - r;
      const e = (bit(q, r) * (1 - s) + bit(q + 1, r) * s) * (1 - t) + (bit(q, r + 1) * (1 - s) + bit(q + 1, r + 1) * s) * t; a[k] = Math.max(sea, smooth(0.42, 0.54, e + (vnoise(x * 0.1, z * 0.1) - 0.5) * 0.62 + (vnoise(x * 0.37 + 4, z * 0.37) - 0.5) * 0.24)); if (a[k] < 0.5 && L.f.h[k] > 0.3) gaps++;
    }
    let canvas = null; if (gaps > 6) { canvas = make(W, H); const x = canvas.getContext('2d'), im = x.createImageData(W, H); for (let k = 0; k < a.length; k++) im.data[k * 4 + 3] = a[k] * 255; x.putImageData(im, 0, 0); }
    return (mask = { key, land: L, canvas, at: (x, z) => L.at(a, x, z) });
  }

  /* ---- everything worth a mark on the full chart ---- */
  function marks() {
    const R = region(), st = here(G), f = G.state.flags || {}, W = G.world?.points || {}, L = land(), M = walked(), c = log(), out = [], target = G.story?.objective?.().target, folk = G.story?.entities || [], hush = R.hush(f);
    for (const [k, kind] of [['chests', 'chest'], ['stones', 'stone'], ['shards', 'shard']]) (W[k] || []).forEach((p, i) => {
      const F = R.finds[kind], blank = F.blank?.(i, f), found = blank || (st[k] || []).includes(i); if (!found && folk.some((e) => e.kind === kind && e.index === i && !e.visible())) return;   // not there just now
      if (found || (L.inCave(p) ? c.cave : M.at(p.x, p.z) > 0.5)) out.push({ x: p.x, y: p.y, z: p.z, kind: found ? F.kind : F.kind + 'less', found, name: blank || (found ? F.found(i) : F.not) });
    });
    for (const e of folk) {
      if (e.kind !== 'npc' || !e.visible() || !e.pos) continue; const m = e.marker?.(); if (m === 'story' && target) continue;
      const who = e.human; if (hush.includes(who) || (!m && M.at(e.pos.x, e.pos.z) < 0.5)) continue; out.push({ x: e.pos.x, y: e.pos.y, z: e.pos.z, kind: m || 'person', who, name: CAST[who]?.name || '' });
    }
    { const m = mender(G), i = m ? out.findIndex((q) => q.who === m.who) : -1; if (m && !m.mark && !(target && Math.hypot(target.x - m.pos.x, target.z - m.pos.z) < 3)) { if (i >= 0) out.splice(i, 1); out.push({ x: m.pos.x, y: m.pos.y, z: m.pos.z, kind: 'heal', who: m.who, name: `${CAST[m.who].name.split(' ')[0]} mends omens here, for free` }); } }
    if (target) out.push({ x: target.x, y: target.y, z: target.z, kind: 'story', goal: true, name: 'Your errand' }); return out;
  }

  /* ---------------------------------------------------------------- the corner chart */
  const BIG = matchMedia('(min-width: 1000px) and (min-height: 600px)').matches, PX = BIG ? 408 : 272, C = PX / 2, R = C - 10, S = 2.7;             // canvas pixels, and sheet pixels to the metre
  const ring = (r, k) => 'M' + Array.from({ length: 20 }, (_, i) => { const a = (i / 20) * Math.PI * 2 + k, q = r + ((i * 7) % 5) * 0.24 - (i % 7 === 2 ? 0.8 : 0); return `${(60 + Math.sin(a) * q).toFixed(1)} ${(60 - Math.cos(a) * q).toFixed(1)}`; }).join('L') + 'Z';
  const bezel = `<svg viewBox="0 0 120 120" aria-hidden="true"><path fill-rule="evenodd" fill="${INK}" d="${ring(59, 0)}${ring(50, 0.1)}"/><path fill-rule="evenodd" fill="${BRASS}" d="${ring(56.6, 0)}${ring(52.300, 0.1)}"/><path fill="none" stroke="#f3cf86" stroke-width="1.300" d="M8 47A53.500 53.500 0 0 1 47 7.500"/><g stroke="${INK}" stroke-width="1.800">${Array.from({ length: 16 }, (_, i) => `<path d="M60 3V${i % 4 ? 5.6 : 8.6}" transform="rotate(${i * 22.5} 60 60)"/>`).join('')}</g></svg>`;
  const disc = h('canvas', { width: PX, height: PX }), north = h('b.north', 'N'), corner = h('button.chart', { tabindex: '-1', 'aria-label': 'Open the map' }, disc, h('div.bezel', { svg: bezel }), north);
  let coins = [], level = 0, since = 0, inked = 0, turn = 0, wide = BIG ? 62 : 46;
  /** Up is the way the camera looks, so up on the chart is up on the stick. Held still, north up, for anyone who has asked for less motion. */
  const quiet = matchMedia('(prefers-reduced-motion: reduce)'), facing = () => (G.cam && !quiet.matches && !(region().flat && level === (region().still ?? 0)) ? G.cam.yaw : 0);      // a sheet that is seen from the side stands still
  /** Every frame: only turns the finished picture. */
  function spin() { const a = facing(); if (Math.abs(a - turn) < 0.002) return; turn = a; disc.style.transform = `rotate(${(a - inked).toFixed(4)}rad)`; north.style.transform = `rotate(${a.toFixed(4)}rad) translateY(var(--rim)) rotate(${(-a).toFixed(4)}rad)`; }
  const mint = (s = level) => { const L = land(), R = region(), now = R.state?.(G), key = now ? [now.high, now.lit, now.told, now.wires?.length, now.sum].join() : ''; if (coins.some((c) => c && c.land !== L)) { for (const c of coins) if (c) c.c.width = c.c.height = 1; coins = []; level = s = 0; } let coin = coins[s]; if (coin?.key !== key) { const q = R.coin, V = sight({ k: S, cx: q.cx, cz: q.cz, w: q.w * S, h: q.h * S, a: 0 }); if (coin) coin.c.width = coin.c.height = 1; coins[s] = coin = { land: L, key, V, c: R.coinSheet(V, L, R.storeys ? { ...now, storey: s } : now) }; } return coin; };
  /** Which sheet the corner shows. A leap on a vine, or off a cap, is no reason to turn it over: you have to have been up or down there for a moment. */
  function climb(p) { const R = region(); if (!R.storeys) { level = 0; return; } const s = R.storeyAt(p.y, p); if (s === level) { since = 0; return; } const t = performance.now(), up = R.patience && !G.player?.grounded && !G.player?.deep?.on; since ||= t; if (t - since > (up ? R.patience : 700) || Math.abs(s - level) > 1) { level = s; since = 0; } }
  /** Where the ground hangs in the air, a flat chart is only half of it: beside your errand, an arrow for well above you, or well below. */
  const PINS = ['story', 'ask', 'errand', 'heal'], f0 = (m) => (m.kind === 'story' || (region().storeys && PINS.includes(m.kind))) && m.y != null && region().aloft; function step(g, m, pos, x, y) { if (f0(m) && Math.abs(m.y - pos.y) >= 5) arrows(g, x, y, m.y > pos.y); }
  /** Two arrows, one over the other: up there, or down there. */
  function arrows(g, x, y, up, q = 1) { const s = up ? -q : q; g.beginPath(); for (const o of [0, 11]) { g.moveTo(x - 10 * q, y + (o - 5) * s); g.lineTo(x, y + (o + 5) * s); g.lineTo(x + 10 * q, y + (o - 5) * s); } g.lineCap = g.lineJoin = 'round'; for (const [c, w] of [['#f4fffb', 11], [INK, 5.500]]) { g.strokeStyle = c; g.lineWidth = w * q; g.stroke(); } }
  function drawCorner(pos, yaw, list) {
    const flat = region().flat; if (flat) pos = flat(pos);
    const L = land(), g = disc.getContext('2d'), a = facing(), under = G.world?.inCave && L.cave.length > 0, far0 = G.player?.board?.on || G.player?.kite?.on ? (BIG ? 92 : 74) : BIG ? 62 : 46; wide += Math.abs(far0 - wide) < 0.5 ? far0 - wide : (far0 - wide) * 0.16; const reach = under ? 27 : wide, q = R / reach, cs = Math.cos(a), sn = Math.sin(a); climb(pos); const coin = mint(); if (flat) list = list.map((m) => (m.y == null ? m : flat(m, level)));   // reach: metres from you to its rim
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, PX, PX); g.save(); g.beginPath(); g.arc(C, C, R + 4, 0, 7); g.clip(); g.fillStyle = under ? '#2b4152' : region().beyond?.(pos, level) || '#d9efea'; g.fillRect(0, 0, PX, PX); g.translate(C, C); g.rotate(a);
    if (under) { const at = (p) => p.map(([x, z]) => [(x - pos.x) * q, (z - pos.z) * q]); g.beginPath(); for (const c of L.cave) trace(g, at(c.p), true); g.fillStyle = '#9fc4c0'; g.fill(); g.lineJoin = 'round'; g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); }
    else { const [x, y] = coin.V.at(pos.x, pos.z), r = reach + 3; g.imageSmoothingQuality = 'high'; g.drawImage(coin.c, x - r * S, y - r * S, r * 2 * S, r * 2 * S, -r * q, -r * q, r * 2 * q, r * 2 * q); }
    g.restore();
    const far = []; for (const m of list) { if (region().storeys && !PINS.includes(m.kind) && m.y != null && Math.abs(m.y - pos.y) > 8) continue;      // what stands on another storey is not beside you
      const dx = (m.x - pos.x) * q, dz = (m.z - pos.z) * q, x = dx * cs - dz * sn, y = dx * sn + dz * cs, d = Math.hypot(x, y), pin = ['story', 'ask', 'errand'].includes(m.kind) || m.urgent;
      const out = d > R - 12, tall = pin || m.kind === 'heal'; if (out || (tall && Math.hypot(x, y - 32) > R - 10)) { if (pin || (tall && !out)) far.push([m, Math.atan2(y, x)]); continue; } /* a pennant whose head would be under the brass hangs on the rim instead */ mark(g, m, C + x, C + y, pin || m.kind === 'heal' ? 2.6 : 2); step(g, m, pos, C + x + 21, C + y - 26);
    }
    // two that lie the same way stand side by side on the rim: the errand keeps its place, the others move over
    const kept = []; for (const f of far.sort((p, r) => (r[0].kind === 'story') - (p[0].kind === 'story'))) { for (const k of kept) { const by = Math.atan2(Math.sin(f[1] - k), Math.cos(f[1] - k)); if (Math.abs(by) < 0.4) f[1] = k + (by < 0 ? -0.4 : 0.4); } kept.push(f[1]); }
    for (const [m, t] of far.reverse()) { mark(g, { kind: m.kind, tilt: t - Math.PI / 2 }, C + Math.cos(t) * (R - 1), C + Math.sin(t) * (R - 1), 2.7); if (f0(m)) step(g, m, pos, C + Math.cos(t) * (R - 62), C + Math.sin(t) * (R - 62)); }   // too far to show: the pennant's point says which way
    mark(g, { kind: 'you', tilt: Math.PI - yaw + a }, C, C, 2.4); inked = a; turn = NaN; spin();
  }
  // the slow part, got over with one job a frame as soon as there is a land, while the loading bar is still up; and again when the boat puts you ashore somewhere else
  let jobs = [], seen = null; const work = () => [land, () => region().washes(land(), 0, region().state?.(G)), () => mint(), ...(region().storeys || []).slice(1).map((_, i) => () => mint(i + 1)), () => view.w < view.h && region().washes(land(), -Math.PI / 2, region().state?.(G))];
  const note = () => { if (G.world && G.world !== seen) { seen = G.world; last = mask = null; jobs = G.region?.uncharted ? [] : work(); } };
  every(() => { note(); if (jobs.length) try { jobs.shift()(); } catch (e) { console.warn('chart:', e.message); jobs = []; } return true; });
  /** All of it now, a job at a time with a breath between, for whoever is holding a loading page up. */
  async function ready() { note(); while (jobs.length) { try { jobs.shift()(); } catch (e) { console.warn('chart:', e.message); jobs = []; } await new Promise((ok) => setTimeout(ok, 0)); } }
  return { corner, region, land, log, walked, marks, visit, spin, mark, arrows, drawCorner, ready, coin: () => mint().c };
}
