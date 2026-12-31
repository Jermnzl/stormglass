// Tully's hoops and Tully's race: a line of rings or gates down a dune, in order, against the clock.
//   const r = await G.race.run('practice' | 'race')  -> { id, hit, of, secs, quit, best, record }
//     Call it with no scene running. It takes you to the top, lends you a board if you have none, counts you in, and answers when you are through the last one, or have given up.
//   Any other id is a line of rings through the air, along wires or on the wind: the land gives it as world.courses[id] = { kind: 'wire' | 'kite', start: { x, y, z, ry }, line: [{ x, y, z, ry, r, set(state) }], par? }. 'whook' are Jory's five rings, 'jory'
//   the race over the roofs, 'hkite' and 'isk' the same on the wind. You are lent what you need, and only a long while without passing anything ends it.
//   kind 'skate' and 'sledge' are the Rime's: 'rrink' Sunniva's figure, 'rrun' down Old Nod against the clock, 'rflight' the same way with the whole hillside coming down behind you: it keeps close, and if it has you, you are put back a few metres.
//   Nothing but the end of it ends that one; its result has `caught`, how often. world.setSlide({ t, k }): t 0..1 how far down the run the front is, k 0..1 how close behind you; setSlide(0) when it is over
//   The land gives the lines: world.hoops [{ x, y, z, ry, r, set(state) }] and world.race [{ x, y, z, ry, w, set(state) }], in order, ry the way you ride through. States: 'idle' 'next' 'done' 'missed'
//   The Everleaf's go on foot. 'vine' (fswing) and 'cap' (fcaps, against the clock: a foot on the floor, and you are back on the last mushroom, `floor` in the result says how often): a ring counts from any side. 'glide' (fseed): the wind takes you off with the cloak open;
//   put down before the last ring, you are back in the air at the one before it, and when you have landed after the last it is over: `moss` in the result: on the spot it wanted (course.land [x, y, z, r]).
//   'climb' (fclimb): up the Eldest from branch to branch, Neverwing behind you. world.setClimb(k) every frame, k 0..1 along course.along(p), null when it is over; near and `caught` as for the snow. If it has you, or you fall, you stand on the last branch you stood on (course.shelves); the third time on the next one.
//   The Downwater's (js/core/deep.js): kind 'stream' runs in a current: course { kind, current: id, start, line, par? }. 'dline' against the clock: rings to this side and that, steering through them is the race; whoever has left the current for a moment is put back into it where he left it, `floor` says how often.
//   'dchase', down the last current into the Trench: course.rocks [[k, side, size], ...] lie in the way (k 0..1 along the current, side in metres to the right), and jump is a hop inside the current, over them. A hit only makes you slower: `caught` says how often. course.sweeps [k, ...]: there the great light goes over you.
//     The land draws it: world.setBeam(0..1) how bright the light is on you, world.setChase([{ x, y, z, r, hit }] | null) the rocks, where they are just now (they sway a little). way 0..1: how far down you are. It ends where the current ends, and never earlier.
//   kind 'leap' (dtables, against the clock): rings over the coral tables, touched from any side; a foot on the sea bed (under course.floor) and you stand on the last table again: course.shelves [{ x, y, z }], one for each ring you may be on the way to. `floor` says how often.
//   The Mint's: kind 'boots' (mroofs over the roofs, mdrain down the Plughole, both against the clock): rings on and beside the yellow ways, touched by your middle from any side, whichever way up you are. Whoever has fallen well below them stands where course.shelves says for the ring he was on his way to ({ x, y, z, ry } or { strip, d }), or else at the last ring, on its strip if it hangs over one; `floor` says how often.
//   Mount Applause's: kind 'mount' (klap, once round the Long Round, against the clock): you sit on whichever omen you rode last, and getting off for longer than a moment is giving up.
//   'mback' along Millipaid's back while it goes round: js/core/spine.js. The land only gives world.line. It takes you to the last carriage, ends at the head, and never earlier; `caught` says how often a funnel or a signal has had you, `floor` how often you fell. way 0..1: how far along you are. The train is long and fast from then on (G.ride.cars, G.ride.haste): whoever called it sees to that afterwards.
// For the interface, all of it live:
//   near 0..1 (rflight: how close the snow is), on (id | null), phase 'count' | 'ride' | 'over', count 3..1, secs, hit, missed, next (index), of, best (your fastest whole run, or null), par (Tully's own time), split (seconds behind your best at the last gate, or null)
//   bus: 'race:start' { id, of }  'race:count' { n }  'race:go'  'race:gate' { i, ok, hit, of, secs, split }  'race:end' { ...result }
// Your best times are kept in G.here.race = { [id]: seconds }, the times at each gate of the best race in G.here.splits (each region has one race against the clock: 'race', 'jory', 'isk').
import { Vector3 } from 'three';
import { createSpine } from './spine.js';
const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), at_ = new Vector3();
const TIMED = ['race', 'jory', 'isk', 'rrun', 'rrink', 'fswing', 'fcaps', 'dline', 'dtables', 'mroofs', 'mdrain', 'klap'], splitsOf = (id) => (id === 'rrink' || id === 'fcaps' || id === 'dtables' || id === 'mdrain' ? 'splits2' : 'splits');      // the regions with two of them
/** Courses you do on your own two feet and hands: nothing is lent. */ export const FOOT = { vine: 1, cap: 1, glide: 1, climb: 1, stream: 1, leap: 1, boots: 1, back: 1 };
const PACE = 7.4;                               // Tully's average, metres a second: he is thirteen and talks all the way down. One slip and you can still beat him
const PATIENCE = 45, ASTRAY = 5, FALLEN = 1.4;  // seconds without passing anything, seconds off the board, and seconds down in the street under the wires, before it is taken as given up

const SNOW = { gap: 17, back: 11, slow: 7, fast: 13.4, bite: 1.6 };      // metres behind you it likes to be, how far back you are put, how fast it rolls at least and at most, and how near is too near
const WORM = { gap: 12, slow: 2, fast: 7.5, bite: 1.6 };                       // the same for Neverwing, along the climb
/** hooks: { place(point, yaw, kind) puts you there, on the board (kind undefined) or on your feet, and standing still; free() lets you go; ease(quit) slows you down at the end; back(result) takes back what was lent; onBoard(); caught(point, yaw, kind) puts you back on the sledge there, moving, or on your feet } */
export function createRace(G, hooks) {
  let run = null, done = null; const spine = createSpine(G);
  /** Rings and gates as the land draws them; on a land that has not drawn them yet, only where they will stand. */
  const course = (id) => { const W = G.world; if (id === 'mback') return Array.from({ length: 6 }, () => ({ x: 0, y: 0, z: 0, ry: 0, r: 1 })); if (W?.courses?.[id]) return W.courses[id].line; const l = id === 'practice' ? W?.hoops : W?.race; return l?.length ? l : ((id === 'practice' ? W?.points.hoops : W?.points.gates) || []).map((p) => (id === 'practice' ? { x: p.x, y: p.y + 1.2, z: p.z, ry: p.ry, r: 1.7 } : { x: p.x, y: p.y, z: p.z, ry: p.ry, w: 5 })); }, book = () => (G.here.race ||= {});
  const length = (l) => { let n = 3; for (let i = 1; i < l.length; i++) n += Math.hypot(l[i].x - l[i - 1].x, l[i].z - l[i - 1].z); return n; };
  /** The spot to start from: just above the first one, looking through it. */
  function start(id, l) {
    if (id === 'mback') { const q = G.player.pos; return { x: q.x, y: q.y, z: q.z, yaw: 0 }; } const c = G.world.courses?.[id]; if (c?.start) return { x: c.start.x, y: c.start.y, z: c.start.z, yaw: c.kind === 'stream' || c.kind === 'boots' ? c.start.ry || 0 : Math.atan2(l[0].x - c.start.x, l[0].z - c.start.z) };      // looking at the first one
    const a = l[0], P = G.world.points, top = id === 'practice' && P.practiceTop; if (top && Math.hypot(top.x - a.x, top.z - a.z) < 9) return { x: top.x, z: top.z, yaw: Math.atan2(a.x - top.x, a.z - top.z) };
    return { x: a.x - Math.sin(a.ry) * 2.6, z: a.z - Math.cos(a.ry) * 2.6, yaw: a.ry };
  }
  /** The way down, as far as the snow is concerned: the run itself if the land has drawn one, otherwise from gate to gate. */
  function chute(line) { const pts = (G.world.layout?.RUN?.pts || line.map((g) => [g.x, g.y, g.z])).map(([x, y, z]) => ({ x, y, z, s: 0 })); for (let i = 1; i < pts.length; i++) pts[i].s = pts[i - 1].s + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].z - pts[i - 1].z); return pts; }
  const along = (P, p) => { let best = 1e9, s = 0; for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], ex = b.x - a.x, ez = b.z - a.z, l = ex * ex + ez * ez || 1, t = clamp(((p.x - a.x) * ex + (p.z - a.z) * ez) / l, 0, 1), d = Math.hypot(p.x - a.x - ex * t, p.z - a.z - ez * t); if (d < best) { best = d; s = a.s + (b.s - a.s) * t; } } return s; };
  const spot = (P, s) => { let i = 1; while (i < P.length - 1 && P[i].s < s) i++; const a = P[i - 1], b = P[i], t = clamp((s - a.s) / (b.s - a.s || 1), 0, 1), x = a.x + (b.x - a.x) * t, z = a.z + (b.z - a.z) * t; return { x, y: G.world.heightAt(x, z) + 0.05, z, yaw: Math.atan2(b.x - a.x, b.z - a.z) }; };
  /** The hillside behind you: never far, never quite there while you keep going. */
  function chase(q, dt, p) {
    const c = q.snow, L = c.P.at(-1).s; if (c.pause > 0) { c.pause -= dt; return; } const me = along(c.P, p), v = clamp((me - c.me) / Math.max(dt, 1e-3), -5, 20); c.me = me; c.v += (v - c.v) * (1 - Math.exp(-2 * dt)); const gap = me - c.s, easy = G.state.difficulty === 'story' ? 0.85 : 1;
    c.s = Math.min(me, c.s + clamp(c.v + (gap - SNOW.gap) * 0.35, SNOW.slow, SNOW.fast) * easy * dt); c.off = hooks.onBoard() ? 0 : c.off + dt; c.near = clamp(1 - (me - c.s) / (SNOW.gap * 1.5), 0, 1); G.world.setSlide?.({ t: clamp(c.s / L, 0, 1), k: 0.35 + 0.65 * c.near }); G.audio?.loop?.('snowslide', { near: c.near, speed: 10 });
    if (me - c.s > SNOW.bite && c.off < 1.1) return; if (me > c.mark + 12) { c.mark = me; c.same = 0; } /* three times at the same bend: now it throws you past it, and nobody is caught there for ever */ const on = ++c.same >= 3, to = on ? Math.min(L - 4, Math.max(me, c.mark) + 14) : Math.max(2, me - SNOW.back), at = spot(c.P, to); if (on) { c.mark = to; c.same = 2; } c.caught++; c.off = 0; c.pause = 0.5; c.me = to; c.s = to - SNOW.gap * 1.1; c.v = SNOW.slow; sfx('snow_caught'); say('caught', { n: c.caught }); hooks.caught(at, at.yaw);
  }
  /** Neverwing on the way up behind you: as near as it can be while you keep going. */
  function hunt(q, dt, p) {
    const c = q.worm, C = G.world.courses[q.id], S = C.shelves, L = C.length, me = C.along(p) * L; for (let i = c.at + 1; i < S.length; i++) if (hooks.grounded() && Math.hypot(p.x - S[i].x, p.z - S[i].z) < 3.2 && Math.abs(p.y - S[i].y) < 0.8) { c.at = i; c.same = 0; }
    if (c.pause > 0) { c.pause -= dt; c.me = me; } else {
      const v = clamp((me - c.me) / Math.max(dt, 1e-3), -5, 20); c.me = me; c.v += (v - c.v) * (1 - Math.exp(-1.2 * dt)); c.s = Math.min(me, c.s + clamp(c.v + (me - c.s - WORM.gap) * 0.3, WORM.slow, WORM.fast) * (G.state.difficulty === 'story' ? 0.8 : 1) * dt);
      if (me - c.s < WORM.bite || p.y < S[c.at].y - 5 || (hooks.grounded() && p.y < 3.6)) { const had = me - c.s < WORM.bite; if (++c.same >= 3 && c.at < S.length - 1) { c.at++; c.same = 0; } c.caught++; c.pause = 0.7; c.v = 0; const at = S[c.at]; c.s = c.at / (S.length - 1) * L - WORM.gap * 1.2; sfx(had ? 'never_bite' : 'cap_soft'); say('caught', { n: c.caught, fell: !had }); hooks.caught(at, at.ry, q.kind); }
    }
    c.near = clamp(1 - (me - c.s) / (WORM.gap * 1.6), 0, 1); G.world.setClimb?.(clamp(c.s / L, -0.15, 1)); G.audio?.loop?.('nevernear', { near: c.near });
  }
  /** In a current. */
  function stream(q, dt, p) {
    const D = G.player.deep, C = G.world.courses[q.id], f = q.flow, r = (f.r ||= D.list.find((o) => o.c.id === C.current)); if (!r) return; if (D.on === C.current) { f.s = D.s; f.rode = true; f.out = 0; D.bound = !!C.rocks; q.idle = Math.min(q.idle, 5); } else if (f.rode || (C.rocks && q.secs > 5) /* standing about beside it: it comes and gets you, or the chase would never begin and never end */) {
      if (f.s > r.len - 6 || (q.next >= q.line.length)) { if (C.rocks) for (let i = q.next; i < q.line.length; i++) pass(q, i, true); } else if ((f.out += dt) > (C.rocks ? 0.5 : 1.6) && q.held <= 0) { q.held = 1.2; f.out = 0; q.floor++; say('caught', { n: q.floor }); r.at(f.s, at_); const x = at_.x, y = at_.y, z = at_.z; r.at(f.s + 1, at_); hooks.caught({ x, y: y - 0.95, z }, Math.atan2(at_.x - x, at_.z - z), q.kind); } }
    if (!C.rocks) return; f.t += dt; f.hush -= dt; const k = f.s / r.len; q.way = k; let light = 0; for (const w of C.sweeps || []) light = Math.max(light, 1 - Math.abs(k - w) * r.len / 16); G.world.setBeam?.(clamp(light, 0, 1) ** 0.6);
    f.rocks ||= C.rocks.map(([w, side, size]) => ({ s: w * r.len, side, r: size, x: 0, y: 0, z: 0, hit: false })); for (const [i, o] of f.rocks.entries()) { if (Math.abs(o.s - f.s) > 90 && f.t > 0.1) continue; const u = o.side + 0.35 * Math.sin(f.t * 1.3 + i * 2); r.at(o.s, at_); const x = at_.x, y = at_.y, z = at_.z; r.at(o.s + 0.9, at_); const dx = at_.x - x, dz = at_.z - z, l = Math.hypot(dx, dz) || 1; o.x = x - dz / l * u; o.y = y; o.z = z + dx / l * u;
      if (!o.hit && f.hush <= 0 && D.on === C.current && Math.abs(o.s - D.s) < 0.6 + D.speed * dt && Math.abs(u - D.u) < o.r * 0.8 + 0.35 && D.h < o.r + 0.1) { o.hit = true; f.hush = 0.7; f.hits++; D.slow(0.42); sfx('snow_caught', { vol: 0.7 }); G.vfx?.shake?.(0.12, 0.35); say('caught', { n: f.hits, rock: i }); } } G.world.setChase?.(f.rocks);
  }
  /** Along the back of the train. */
  function along_(q, dt) { spine.update(q.spine, dt, { hit(what) { G.player.boots.slow(); sfx('snow_caught', { vol: 0.7 }); sfx(what === 'signal' ? 'signal_hit' : 'funnel_hit'); G.vfx?.shake?.(0.12, 0.35); G.player.human.land?.(7); say('caught', { n: q.spine.hits, what }); }, fell(to) { say('caught', { n: q.spine.falls, fell: true }); q.floor++; hooks.caught(to, 0, q.kind); } }); q.way = Math.min(1, q.spine.d / (q.spine.len - 1.5)); q.idle = 0; }
  /** On foot: a ring is where you touch it, from whatever side, and only a later one makes you miss it. */
  function touch(q, p) {
    const n = q.line.length, high = q.kind === 'climb' ? 0 : 0.9; for (let i = q.next; i < Math.min(n, q.next + (q.kind === 'climb' ? n : 3)); i++) { const g = q.line[i]; if ((q.kind === 'cap' ? Math.hypot(p.x - g.x, p.z - g.z) > g.r + 0.6 || Math.abs(p.y + 1.4 - g.y) > 0.4 /* you have to have been on it */ : Math.hypot(p.x - g.x, p.y + high - g.y, p.z - g.z) > g.r + 0.6) || (q.kind === 'climb' && !hooks.grounded())) continue; for (let j = q.next; j < i; j++) { q.state[j] = q.worm ? 'done' : 'missed'; if (q.worm) q.hit++; else q.missed++; } pass(q, i, true); break; }
    if (q.kind === 'cap' && q.next && hooks.grounded() && p.y < q.line[q.next - 1].y - 2.4 && p.y < 3) back(q); if (q.kind === 'glide' && q.next < n && hooks.grounded()) back(q); if (q.kind === 'leap' && hooks.grounded() && p.y < G.world.courses[q.id].floor && q.held <= 0) { q.held = 0.8; q.floor++; const S = G.world.courses[q.id].shelves, o = S[Math.min(q.next, S.length - 1)], g = q.line[Math.min(q.next, n - 1)]; say('caught', { n: q.floor }); hooks.caught(o, Math.atan2(g.x - o.x, g.z - o.z), q.kind); }
  }
  /** On the yellow ways: your middle, whichever way is up. Far below where you were going: back at the last ring, on its strip or on the roof under it. */
  function rings(q) {
    const n = q.line.length, B = G.player.boots, p = at_.copy(G.player.pos), u = B.on ? B.up : null; p.x += (u ? u.x : 0) * 0.9; p.y += (u ? u.y : 1) * 0.9; p.z += (u ? u.z : 0) * 0.9;
    for (let i = q.next; i < Math.min(n, q.next + 3); i++) { const g = q.line[i]; if (Math.hypot(p.x - g.x, p.y - g.y, p.z - g.z) > g.r + 0.5) continue; for (let j = q.next; j < i; j++) { q.state[j] = 'missed'; q.missed++; } pass(q, i, true); break; }
    const a = q.line[q.next - 1], b = q.line[q.next]; if (!a || !b || q.held > 0) return; const low = Math.min(a.y, b.y); if (B.on || !(p.y < low - 14 || (hooks.grounded() && p.y < low - 3.6))) return; q.held = 0.9; q.floor++; say('caught', { n: q.floor }); const s = G.world.courses[q.id].shelves?.[q.next]; hooks.caught(s || perch(a, b), s?.ry ?? Math.atan2(b.x - a.x, b.z - a.z), q.kind);
  }
  const P_ = new Vector3(), T_ = new Vector3(), U_ = new Vector3();
  /** Where you stand at this ring: the strip that runs through it, or whatever is under it. */
  function perch(g, on) { let best = null, least = g.r + 0.8; for (const L of G.player.boots.list) if (!L.c.turn && !G.player.boots.dead(L.c)) for (let d = 0; d <= L.len; d += 0.6) { L.at(d, P_, T_, U_); const e = Math.hypot(P_.x + U_.x * 0.9 - g.x, P_.y + U_.y * 0.9 - g.y, P_.z + U_.z * 0.9 - g.z); if (e < least) { least = e; best = { strip: L.c.id, d, way: Math.sign((on.x - g.x) * T_.x + (on.y - g.y) * T_.y + (on.z - g.z) * T_.z) || 1 }; } } return best || { x: g.x, y: G.world.resolve(P_.set(g.x, g.y + 0.5, g.z), 0.05, -1).ground, z: g.z }; }
  /** One ring back: on top of the last mushroom, or in the air where the last ring hangs. */
  function back(q) { if (q.held > 0) return; q.held = 0.8; q.floor++; const g = q.line[q.next - 1], n = q.line[q.next], from = g || start(q.id, q.line); say('caught', { n: q.floor }); hooks.caught({ x: from.x, y: g ? g.y + (q.kind === 'cap' ? 1 : 0) : from.y, z: from.z }, Math.atan2(n.x - from.x, n.z - from.z), q.kind); }
  /** Number i is behind you. */
  function pass(q, i, ok) {
    const n = q.line.length; q.state[i] = ok ? 'done' : 'missed'; if (ok) q.hit++; else q.missed++; q.next = i + 1; q.idle = 0; q.times[i] = q.secs;
    const was = TIMED.includes(q.id) && G.here[splitsOf(q.id)], old = was?.length === n ? was[i] : null; q.split = Number.isFinite(old) ? q.secs - old : null; sfx(ok ? 'hoop' : 'hoop_miss', { pitch: ok ? 1 + 0.07 * clamp(q.hit - 1, 0, 9) : 1 }); say('gate', { i, ok, hit: q.hit, of: n, secs: q.secs, split: q.split });
  }
  const paint = () => { if (run) run.line.forEach((g, i) => g.set?.(run.state[i] || (i === run.next && run.phase !== 'over' ? 'next' : 'idle'))); };
  const say = (type, more) => G.bus.emit('race:' + type, more), sfx = (id, o) => G.audio?.sfx?.(id, o);

  const api = {
    get on() { return run?.id || null; }, get phase() { return run?.phase || null; }, get count() { return run?.phase === 'count' ? Math.ceil(run.wait / 0.75) : 0; }, get secs() { return run ? run.secs : 0; }, get hit() { return run ? run.hit : 0; }, get missed() { return run ? run.missed : 0; }, get next() { return run ? run.next : 0; }, /** Down the last current: how far, 0..1. */ get way() { return run?.way ?? 0; }, get near() { return (run?.snow || run?.worm)?.near ?? 0; }, get of() { return run ? run.line.length : 0; },
    get best() { return G.here.race?.[run?.id || 'race'] ?? null; }, get split() { return run?.split ?? null; }, get par() { const id = run?.id || TIMED.find((k) => G.world?.courses?.[k]) || 'race', own = G.world?.courses?.[id]?.par; if (own) return own; const l = course(id); return l.length ? Math.round(length(l) / PACE) : 40; },
    /** Is there still a gate to come within `r` metres of what near(gate) measures? For the wires: which of them this course uses. */ ahead: (near, r = 1.7) => !run || run.phase === 'over' || run.line.some((g, i) => i >= run.next && near(g) < r), /** undefined on the board, 'wire' or 'kite' */ get kind() { return run?.kind; }, /** The next one, for the little map. */ get goal() { return run && run.phase !== 'over' && run.kind !== 'back' ? run.line[run.next] : null; }, /** Standing at the top, waiting for the count. */ get held() { return run?.phase === 'count'; },
    /** Where the lens should be on a climb: behind you along the way, so that up on the stick is always on; further out the nearer it comes, until you can see what is behind you. */ lens(p) { const C = run?.worm && G.world.courses?.[run.id]; if (!C?.way) return null; const ry = C.way(C.along(p) + 0.035)[3]; const u = clamp((run.worm.near - 0.45) / 0.3, 0, 1); return { yaw: ry + Math.PI - 0.12 - 0.75 * u * u * (3 - 2 * u) }; },
    async run(id = 'race') {
      const line = course(id); if (run || line.length < (G.world.courses?.[id]?.kind === 'stream' ? 1 : 2)) return { id, hit: 0, of: line.length, secs: 0, quit: true };
      const s = start(id, line); run = { id, line, kind: id === 'mback' ? 'back' : G.world.courses?.[id]?.kind, phase: 'count', wait: 3 * 0.75, secs: 0, hit: 0, missed: 0, next: 0, idle: 0, off: 0, split: null, times: [], state: [], prev: null, still: true, floor: 0, held: 0, low: Math.min(...line.map((g) => g.y)) - 5 }; if (id === 'rflight') { const P = chute(line), me = along(P, s); run.snow = { P, s: me - SNOW.gap * 1.4, me, v: SNOW.slow, near: 0, off: 0, pause: 0, caught: 0, mark: 0, same: 0 }; }
      if (run.kind === 'climb') { const me = G.world.courses[id].along(s) * G.world.courses[id].length; run.worm = { s: me - WORM.gap * 1.3, me, v: 0, near: 0, at: 0, same: 0, pause: 0, caught: 0 }; s.yaw = G.world.courses[id].shelves[0].ry; }
      if (run.kind === 'stream') run.flow = { s: 0, t: 0, out: 0, hits: 0, hush: 0, rode: false };
      const q = run; await G.ui.fade(1, 0.35); if (run !== q) { await G.ui.fade(0, 0.4); return q.result; } /* given up while it was still getting dark */ hooks.place({ x: s.x, y: s.y ?? G.world.heightAt(s.x, s.z) + 0.02, z: s.z }, s.yaw, run.kind); if (q.kind === 'back') { q.spine = spine.begin(); G.player.clip('back', 1); G.player.hold = true; G.cam?.snap?.(G.player); } paint(); say('start', { id, of: line.length }); await G.ui.fade(0, 0.4); if (run !== q) return q.result; q.still = false;
      return new Promise((ok) => { done = ok; });
    },
    /** Walk away from it. */ quit() { if (run && run.phase !== 'over') end(true); else if (run) shut(); },
    update, /** The train's back goes round with the train, course or no course. */ follow: spine.follow, forget: spine.forget,
  };
  /** Through the last one, or given up. The result stands on the screen for a moment while you slow down; then whoever started it hears. */
  function end(quit, at) {
    const q = run, r = (q.result = { id: q.id, hit: q.hit, of: q.line.length, secs: Math.round(q.secs * 100) / 100, quit, best: book()[q.id] ?? null, record: false }); if (q.snow) { r.caught = q.snow.caught; G.world.setSlide?.(0); } if (q.worm) { r.caught = q.worm.caught; G.world.setClimb?.(null); } if (q.floor) r.floor = q.floor; if (q.spine) { r.caught = q.spine.hits; spine.end(quit); } if (q.flow) { if (G.player) G.player.deep.bound = false; if (q.flow.rocks) { r.caught = q.flow.hits; G.world.setChase?.(null); G.world.setBeam?.(0); } } const spot_ = G.world.courses?.[q.id]?.land; if (spot_ && at) r.moss = Math.hypot(at.x - spot_[0], at.z - spot_[2]) < spot_[3]; q.phase = 'over'; q.wait = quit ? 0 : 1.1;
    if (!quit && !q.snow && !q.worm && !q.spine && !q.flow?.rocks && r.hit === r.of && (!r.best || r.secs < r.best)) { r.record = !!r.best; book()[q.id] = r.best = r.secs; if (TIMED.includes(q.id)) G.here[splitsOf(q.id)] = q.times.map((t) => Math.round(t * 100) / 100); }
    if (!quit) sfx(r.hit === r.of ? 'race_end' : 'bell', { vol: 0.8 }); hooks.ease(quit, q.kind); paint(); say('end', r); if (quit) shut();
  }
  function shut() { const r = run.result, f = done, kind = run.kind; for (const g of run.line) g.set?.('idle'); run = done = null; hooks.back(r, kind); f?.(r); }
  /** Once a frame while nothing else is going on. p: where the rider is. */
  function update(dt, p) {
    if (!run) return; const q = run; if (q.phase === 'over') { if ((q.wait -= dt) <= 0) shut(); return; }
    if (q.phase === 'count') {
      if (q.still) return; const was = Math.ceil(q.wait / 0.75); q.wait -= dt; const n = Math.ceil(q.wait / 0.75); if (n !== was || !q.told) { q.told = true; if (n > 0) { sfx('race_tick', { pitch: 1 }); say('count', { n }); } }
      if (q.wait <= 0) { q.phase = 'ride'; q.prev = { x: p.x, z: p.z }; hooks.free(); sfx('race_go'); say('go', {}); } return;
    }
    q.secs += dt; q.idle += dt; q.off = q.kind === 'wire' ? (p.y < q.low ? q.off + dt : 0) : (q.kind && q.kind !== 'sledge' && q.kind !== 'mount') || hooks.onBoard(q.kind) ? 0 : q.off + dt; q.held -= dt; if (q.snow) chase(q, dt, p); else if (q.worm) hunt(q, dt, p); else if (q.flow) stream(q, dt, p); else if (q.spine) along_(q, dt); if (q.snow || q.worm || q.flow?.rocks || q.spine) { /* these end when they end */ } else if (q.idle > PATIENCE || q.off > (q.kind === 'wire' ? FALLEN : ASTRAY)) return end(true);
    // which one did this step take us through? Usually the next; whoever cuts a corner picks up again at a later one, and those in between are missed
    const n = q.line.length; if (q.kind === 'boots') rings(q); else if (q.kind === 'back') { while (q.next < n && q.way >= (q.next + 1) / n - 0.012) pass(q, q.next, true); } else if (FOOT[q.kind] && q.kind !== 'stream') touch(q, p); else for (let i = q.next; i < Math.min(n, q.next + 4); i++) {
      const g = q.line[i], s = Math.sin(g.ry), c = Math.cos(g.ry), a = (q.prev.x - g.x) * s + (q.prev.z - g.z) * c, b = (p.x - g.x) * s + (p.z - g.z) * c; if (!(a < 0 && b >= 0)) continue;
      const k = a / (a - b), x = q.prev.x + (p.x - q.prev.x) * k - g.x, z = q.prev.z + (p.z - q.prev.z) * k - g.z, side = Math.abs(x * c - z * s), wide = q.flow ? g.r + (g.r > 3 ? 3 : 0.15) /* small rings in a wide current: steering is the race */ : g.r !== undefined ? g.r + 0.45 : g.w / 2 + 0.5, high = g.r !== undefined ? Math.abs(p.y + 0.9 - g.y) < g.r + 1.1 : Math.abs(p.y - g.y) < 9;
      const ok = side < wide && high; if (!ok && (i > q.next || side > 13)) continue;      // far off to the side, or only level with a later one: that is not missing it
      for (let j = q.next; j < i; j++) { q.state[j] = 'missed'; q.missed++; } pass(q, i, ok); break;
    }
    q.prev.x = p.x; q.prev.z = p.z; paint(); if (q.next >= n && (q.kind !== 'glide' || hooks.grounded())) end(false, p);
  }
  return api;
}
