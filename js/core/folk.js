// What people do when nobody is telling a story: they go for a little walk, stop for a word with somebody, look at the sky, rub their hands, yawn, and lift a hand to you when you come by.
// The scenes know nothing of it: as soon as one begins everybody stands still where they are, and whoever the scene wants goes where it says (js/core/props.js, place). Nobody who has something to tell you (a mark over the head) walks away.
//   const folk = createFolk(G, { story, live, trot, others, inSight, wrap })     from createProps
//   folk.live(n, d, dt, p)  every frame for everybody near enough     folk.tick(dt, p)  once a frame
// On an entity: roam: 6 (how many metres from home; 0: stays put; left out: extras 8, everybody with a part to play 1.8)     works: 'hammer' (does this when he is home)
import { way, free } from './ways.js';

/** Bodies that nobody in particular has: they are the ones who really get about. */
export const EXTRAS = new Set(['wayfarer', 'drover', 'pupil', 'clerk', 'rimer', 'stayer', 'underer', 'plumber', 'coster', 'certain', 'changer', 'buyer', 'folk']);
const KIDS = new Set(['kid', 'odd', 'tam', 'pupil', 'tuppence', 'bertie', 'pip', 'jory', 'burr']), COLD = new Set(['rime']), DEEP = new Set(['downwater']);
/** Who has something in a hand that cannot be put away for a moment: one hand is free for a yawn and a wave, or none at all. */
const ONE = new Set(['pole', 'taper', 'drowse', 'cane', 'string', 'well', 'stamp', 'signhere', 'toffee', 'jolly', 'lamps', 'case', 'porter', 'oiler', 'captain', 'heavy', 'punctual', 'late', 'blinks', 'clasp']), NONE = new Set(['load', 'punt', 'ledger', 'notes', 'tray', 'mend', 'statue', 'seated', 'rocker', 'desk', 'sorry', 'aloft']);
const rnd = (a, b) => a + Math.random() * (b - a), one = (l) => l[(Math.random() * l.length) | 0];
/** [clip, seconds] */
const IDLY = [['skyward', 3.2], ['crossed', 7], ['yawn', 3], ['hands', 4.5], ['crossed', 9]], CHILLY = [['shiver', 3.4], ['warm', 5], ['hands', 4], ['crossed', 6]], TOGETHER = [['laugh', 1.6], ['point', 2.2], ['shake', 1.8]];

export function createFolk(G, { story, live, trot, others, inSight, wrap, doors }) {
  let abroad = 0, heard = '', told = null; const pairs = new Set(), taken = new Set();
  const idle = () => !story.busy && !G.busy && !G.race?.on && !G.battles?.active, at = (n) => n.at;
  const marked = (e) => !!(typeof e.marker === 'function' ? e.marker() : e.marker), settled = (n) => (n.e.anim || 'idle') === 'idle' && !n.e.fixed && !n.pos?.fixed && !n.e.seated && !n.e.sits?.() && !n.flit && !n.thin && !n.homing && !n.actor.busy;
  const calm = (n) => settled(n) && !n.drive && !n.gaze && !n.life.pair && !n.life.act && n.actor.cur?.name === 'idle';
  const range = (n) => n.e.roam ?? (EXTRAS.has(n.e.human) ? 8 : 1.8);
  function rest(n, wait = rnd(2, 6)) { const L = n.life; if (L.walk) { L.walk = false; n.drive = null; n.actor.play('idle'); if (n.e.stray) { n.e.stray.x = n.at.x; n.e.stray.y = n.at.y; n.e.stray.z = n.at.z; n.home = n.e.stray.ry = n.root.rotation.y; } } if (L.act) { L.act = null; n.actor.busy = false; if (n.actor.cur?.name !== 'idle') n.actor.play('idle'); } L.wait = wait; }
  function part(pair, wait) { pairs.delete(pair); for (const n of pair.who) { if (!n.life || n.life.pair !== pair) continue; n.life.pair = null; n.gaze = null; n.actor.setExpression?.(null); n.actor.busy = false; if (!n.drive && ['talk', 'laugh', 'point', 'shake'].includes(n.actor.cur?.name)) n.actor.play('idle'); n.life.wait = wait ?? rnd(2, 8); } }
  /** Off somewhere, on foot. then: what happens there. */
  function go(n, to, then, v) {
    const r = way(G.world, n.at, to, { folk: others(n, to), r: 0.3 }), l = Math.hypot(to.x - n.at.x, to.z - n.at.z); if (!r || (r.len || l) > l * 1.8 + 2.5) return false; const e = n.e, L = n.life;
    e.wander({ x: n.at.x, y: n.at.y, z: n.at.z, ry: n.root.rotation.y }); n.pos = e.pos; L.walk = true; L.home = false;
    trot(n, r, v || L.pace, () => { const q = e.stray; L.walk = false; if (q) { q.x = n.at.x; q.y = n.at.y; q.z = n.at.z; n.home = q.ry = n.root.rotation.y; } n.actor.play('idle'); then?.(); }); return true;
  }
  /** Where to? Somewhere one can stand, not too far from home, not on anybody's toes. */
  function stroll(n) {
    const e = n.e, h = e.stray?.from || e.pos, R = range(n); if (!h || R < 0.6) return false; const list = others(n, { x: 1e9, z: 0 }); if (e.stray && Math.random() < 0.3 && go(n, { x: h.x, y: h.y, z: h.z }, () => { e.wander(null); n.pos = e.pos; n.home = h.ry ?? n.home; })) return true;
    for (let i = 0; i < 6; i++) { const a = rnd(0, Math.PI * 2), d = rnd(Math.min(1.2, R * 0.6), R), q = { x: h.x + Math.sin(a) * d, y: h.y ?? n.at.y, z: h.z + Math.cos(a) * d }; if (Math.hypot(q.x - n.at.x, q.z - n.at.z) < Math.min(1.1, R * 0.5)) continue; const g = free(G.world, q, { r: 0.45, folk: list }); if (!(Math.abs(g - q.y) < 0.9)) continue; q.y = g; if (go(n, q, () => { n.life.wait = rnd(1.5, 7); }, KIDS.has(e.human) && Math.random() < 0.5 ? 3.3 : 0)) return true; } return false;
  }
  /** Home for a while: up to a front door, in, and out again later. */
  function inside(n) {
    const near = doors.near(n.at, 15).filter((d) => !taken.has(d)); if (!near.length) return false; const d = one(near), f = doors.front(d, 1.0), g = free(G.world, { ...f, y: n.at.y }, { r: 0.3 }); if (!(Math.abs(g - f.y) < 0.6)) return false; taken.add(d); const done = () => taken.delete(d);
    if (!go(n, { ...f, y: g }, () => { const L = n.life; L.walk = false; L.door = { d, t: 0.5, in: true }; doors.want(d, 3); })) { done(); return false; } return true;
  }
  function doorway(n, dt, p) {
    const L = n.life, D = L.door, d = D.d, out = doors.front(d, 1.0), deep = doors.front(d, -1.25);
    { const s = (n.at.x - d.x) * Math.sin(d.ry) + (n.at.z - d.z) * Math.cos(d.ry); n.actor.setGone?.(D.in ? 0 : Math.min(1, Math.max(0, (0.66 - s) / 0.42))); } /* into the dark of it, and out of the dark: the doorway is only painted, and would cut them in two */ if (n.drive) return; if ((D.t -= dt) > 0) { if (!n.indoors) { doors.want(d, 1); const a = Math.atan2(d.x - n.at.x, d.z - n.at.z), r = n.root.rotation; r.y += wrap(a - r.y) * Math.min(1, dt * 6); } return; }
    if (D.in) { D.in = false; trot(n, [deep], 1.1, () => { n.indoors = true; n.actor.play('idle'); D.t = rnd(12, 34); }); return; }
    if (n.indoors) { if (Math.hypot(p.x - out.x, p.z - out.z) < 1.4 || !idle()) { D.t = 2; return; } n.indoors = false; n.at.set(deep.x, d.y, deep.z); n.root.rotation.y = d.ry; doors.want(d, 2.4); D.t = 0; trot(n, [out], 1.1, () => { L.door = null; L.out = 50; taken.delete(d); n.actor.setGone?.(0); n.actor.play('idle'); const q = n.e.stray; if (q) { q.x = n.at.x; q.y = n.at.y; q.z = n.at.z; q.ry = n.home = n.root.rotation.y; } L.wait = rnd(0.5, 2); }); }
  }
  /** A word with somebody: over to them, face to face, and turn about. */
  function chat(n) {
    let m = null, best = EXTRAS.has(n.e.human) ? 9 : 3.4; for (const o of live.values()) { if (o === n || o.e.kind !== 'npc' || !o.life || !o.root.visible || !calm(o) || marked(o.e)) continue; const d = Math.hypot(o.at.x - n.at.x, o.at.z - n.at.z); if (d < best && Math.abs(o.at.y - n.at.y) < 1) { best = d; m = o; } } if (!m) return false;
    const start = () => { if (!m.life || !calm(m) || !n.life || !idle()) return; const pair = { who: [n, m], t: rnd(9, 20), turn: 0, says: 0, line: n.e.pairs && m.e.pairs ? (told = one(n.e.pairs().filter((q) => q !== told))) : null, step: 0 }; n.life.pair = m.life.pair = pair; pairs.add(pair); }; if (best < 1.7) { start(); return true; } if (range(n) < best - 1) return false;
    const a = Math.atan2(n.at.x - m.at.x, n.at.z - m.at.z); for (const k of [0, 0.7, -0.7, 1.4, -1.4]) { const q = { x: m.at.x + Math.sin(a + k) * 1.15, y: m.at.y, z: m.at.z + Math.cos(a + k) * 1.15 }; if (free(G.world, q, { r: 0.3 }) === free(G.world, q, { r: 0.3 }) && go(n, q, start)) return true; } return false;
  }
  function act(n, what) { const kind = n.actor.style?.kind; if (NONE.has(kind) || (kind === 'load' && what)) return false; if (!what && ONE.has(kind)) what = Math.random() < 0.5 ? ['skyward', 3.2] : ['yawn', 3]; const [clip, secs] = what || one(COLD.has(G.state.region) && Math.random() < 0.7 ? CHILLY : IDLY); if (!n.actor.anims?.[clip]) return false; n.life.act = { t: secs * rnd(0.85, 1.3), clip }; n.actor.busy = true; n.actor.play(clip); return true; }
  const head = (n) => () => (live.get(n.e.id + n.e.kind) === n && n.root.visible && !n.hidden ? { x: n.at.x, y: n.at.y + (n.actor.height || 1.6) + 0.14, z: n.at.z } : null);
  /** A scene begins and somebody who has nothing to do with it stands right beside you: they make room. */
  function leave(n, p) { for (let i = 0; i < 8; i++) { const a = Math.atan2(n.at.x - p.x, n.at.z - p.z) + rnd(-1.2, 1.2), d = rnd(5, 8), q = { x: p.x + Math.sin(a) * d, y: n.at.y, z: p.z + Math.cos(a) * d }, g = free(G.world, q, { r: 0.4, folk: others(n, { x: 1e9, z: 0 }) }); if (Math.abs(g - q.y) < 0.8 && go(n, { ...q, y: g }, null, 1.7)) return true; } return false; }
  return {
    /** For the tests: somebody goes home now. */ inside,
    /** Somebody else's scene or battle: everything stops at once. */ stop() { for (const n of live.values()) if (n.life) rest(n); for (const p of [...pairs]) part(p); },
    live(n, d, dt, p) {
      const L = (n.life ||= { wait: rnd(1, 9), pace: rnd(1.0, 1.35) * (KIDS.has(n.e.human) ? 1.2 : 1), met: 0 }); if ((!n.root.visible && !n.indoors) || !n.actor.play) return;
      if (L.door) return doorway(n, dt, p);
      if (!idle()) { if (n.e.passer && story.busy && d < 3.6 && !L.fled && !n.drive) { L.fled = true; if (L.act) rest(n); if (L.pair) part(L.pair); if (leave(n, p)) return; } if (L.fled && L.walk) { const q = n.e.stray; if (q && n.drive) { q.x = n.at.x; q.y = n.at.y; q.z = n.at.z; return; } } if (L.walk || L.act) rest(n); if (L.pair) part(L.pair); L.wait = Math.max(L.wait, 1.5); return; } L.fled = false;
      if (L.out > 0) L.out -= dt; if (L.hail > 0) L.hail -= dt; else if (n.e.greet && d < 3.3 && !L.pair && inSight(n.at)) { if (G.ui?.bark?.(heard = one(n.e.greet().filter((q) => q !== heard)), head(n))) L.hail = rnd(35, 70); else L.hail = 4; }
      if (L.walk) { const q = n.e.stray; if (!q || !n.drive) return void rest(n); q.x = n.at.x; q.y = n.at.y; q.z = n.at.z; if (d < 1.9) rest(n, rnd(3, 6)); return; }      // you come up to them: they stop for you
      if (L.act) { if ((L.act.t -= dt) <= 0 || n.actor.cur?.name !== L.act.clip) rest(n); return; } if (L.pair) return;
      if (L.met > 0) L.met -= dt; if (d < 5 && d > 1.4 && L.met <= 0 && calm(n) && Math.abs(wrap(Math.atan2(p.x - n.at.x, p.z - n.at.z) - n.root.rotation.y)) < 0.7 && G.player.vel && inSight(n.at)) { L.met = 70; if (Math.random() < (EXTRAS.has(n.e.human) ? 0.35 : 0.6) && !DEEP.has(G.state.region)) return void act(n, ['wave', 1.5]); }
      if ((L.wait -= dt) > 0 || d > 42) return; L.wait = rnd(3, 9); if (!calm(n) || d < (EXTRAS.has(n.e.human) ? 1.5 : 2.6)) return; if (n.e.works && !n.e.stray && Math.random() < 0.6 && act(n, [n.e.works, rnd(6, 12)])) return;
      const extra = EXTRAS.has(n.e.human), k = Math.random(); if (marked(n.e) || n.e.roam === 0) { if (k < 0.5) act(n); return; }
      if (n.e.passer && k > 0.86 && !(L.out > 0) && inside(n)) return; if (abroad < (G.quality === 'high' ? 7 : 4) && k < (extra ? 0.55 : 0.25) && stroll(n)) return; if (k < (extra ? 0.82 : 0.5) && chat(n)) return; if (k > 0.45) act(n);
    },
    tick(dt, p) {
      abroad = 0; for (const n of live.values()) if (n.life?.walk) abroad++;
      for (const q of pairs) {
        const [a, b] = q.who; if (!a.life || !b.life || !live.has(a.e.id + a.e.kind) || !live.has(b.e.id + b.e.kind) || a.drive || b.drive || (q.t -= dt) < 0) { part(q); continue; } if (Math.min(Math.hypot(p.x - a.at.x, p.z - a.at.z), Math.hypot(p.x - b.at.x, p.z - b.at.z)) < 1.7) { part(q, rnd(6, 10)); continue; }
        for (const [x, y] of [[a, b], [b, a]]) x.gaze = { x: y.at.x, y: y.at.y + (y.actor.height || 1.6) * 0.88, z: y.at.z }; if ((q.says -= dt) > 0) continue; q.turn ^= 1; q.says = rnd(1.8, 4.2); const s = q.who[q.turn], o = q.who[q.turn ^ 1], said = q.line?.[q.step], near = Math.hypot(p.x - s.at.x, p.z - s.at.z) < 11; if (said && (near || q.step) && G.ui?.bark?.(said, head(s))) { q.step++; q.says = 1.7 + said.length * 0.05; q.t = Math.max(q.t, q.says + 3); } for (const x of q.who) x.actor.busy = false; s.actor.setExpression?.(one([null, null, 'joy', 'smug', 'shock'])); o.actor.setExpression?.(null); if (o.actor.cur?.name !== 'walk') o.actor.play('idle');
        const t = Math.random() < 0.22 ? one(TOGETHER) : null; if (t && s.actor.anims?.[t[0]]) { q.says = t[1]; s.actor.play(t[0]); } else s.actor.play('talk');
      }
    },
  };
}
