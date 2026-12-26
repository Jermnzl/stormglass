// Singing stones. A ring of them sings you a tune, one stone after the other; touch them in the same order and something opens.
//   singers.near(pos)   { set, stone, i } the stone in reach, or null          singers.touch(it)   the first touch wakes the ring and it sings its tune; after that every touch counts
//   singers.update(dt, pos)   lights and timing. Bus: 'sing' { id, i, by: 'stone' | 'you' }, 'sing:wrong' { id, at }, 'sung' { id, opens }: the story does the opening, as with the mirrors
// The land lists world.singers [{ id, stones: [{ x, z, y, note, sign, model, shine?(0..1) }], tune: [stone numbers], opens }]. note 0..4 is what it sings (G A B C D); it lights up too, and each has a sign of its own, so it can be done
// without sound and without telling colours apart. A wrong one and the ring sings again from the beginning; on the story setting you keep what you had right. Which rings are done is kept in G.here.sung.
// Live for the interface: singers.on (id | null), phase 'show' | 'yours', at (how many are right), of
const REACH = 1.9, BEAT = 0.62, HUSH = 0.9, AWAY = 14, PATIENCE = 14;

export function createSingers(G) {
  let W = null, sets = [], cur = null, phase = null, at = 0, t = 0, next = 0, idle = 0; const done = (id) => (G.here.sung || []).includes(id);
  function attach() { W = G.world; cur = phase = null; sets = (W?.singers || []).map((w) => ({ w, glow: w.stones.map(() => 0) })); for (const q of sets) paint(q, true); }
  function paint(q, now) { const all = done(q.w.id); q.w.stones.forEach((s, i) => { const v = Math.max(q.glow[i], all ? 0.55 : 0); if (now || v !== s.was) s.shine?.((s.was = v)); }); }
  function sing(q, i, by) { const s = q.w.stones[i]; q.glow[i] = 1; G.audio?.sfx?.('stone_note', { pos: s, n: s.note ?? i }); G.bus.emit('sing', { id: q.w.id, i, by }); }
  const show = (q, wait = HUSH) => { cur = q; phase = 'show'; next = 0; t = wait; idle = 0; };
  return {
    get on() { return cur?.w.id ?? null; }, get phase() { return phase; }, get at() { return at; }, get of() { return cur?.w.tune.length ?? 0; }, done,
    near(p) { if (G.world !== W) attach(); let got = null, d = REACH; for (const q of sets) if (!done(q.w.id)) q.w.stones.forEach((s, i) => { const e = Math.hypot(s.x - p.x, s.z - p.z); if (e < d && Math.abs((s.y ?? p.y) - p.y) < 2.5) { d = e; got = { set: q, stone: s, i }; } }); return got; },
    touch({ set: q, i }) {
      if (G.world !== W) attach(); if (done(q.w.id)) return false; if (cur !== q) { at = 0; G.audio?.sfx?.('stone_wake', { pos: q.w.stones[i] }); show(q); return true; } if (phase === 'show') return false;      // it is still singing: listen
      sing(q, i, 'you'); idle = 0; if (q.w.tune[at] === i) { if (++at < q.w.tune.length) return true; (G.here.sung ||= []).push(q.w.id); cur = phase = null; at = 0; q.w.stones.forEach((s, k) => { q.glow[k] = 1; }); G.audio?.sfx?.('stones_done', { pos: q.w.stones[i] }); G.setFlag?.('sung'); G.bus.emit('sung', { id: q.w.id, opens: q.w.opens }); return true; }
      G.audio?.sfx?.('stone_wrong', { pos: q.w.stones[i] }); G.bus.emit('sing:wrong', { id: q.w.id, at }); if (G.state.difficulty !== 'story') at = 0; show(q, 1.3); return true;
    },
    update(dt, p) {
      if (G.world !== W) attach(); for (const q of sets) { let any = false; q.glow.forEach((v, i) => { if (v > 0) { q.glow[i] = Math.max(0, v - dt / BEAT); any = true; } }); if (any || done(q.w.id)) paint(q); } if (!cur) return;
      if (p && cur.w.stones.every((s) => Math.hypot(s.x - p.x, s.z - p.z) > AWAY)) { cur = phase = null; at = 0; return; }        // walked away from it
      if (phase === 'show') { if ((t -= dt) > 0) return; if (next < cur.w.tune.length) { sing(cur, cur.w.tune[next++], 'stone'); t = BEAT; } else phase = 'yours'; } else if ((idle += dt) > PATIENCE) show(cur);      // forgotten how it goes: it tells you again
    },
    /** The land is about to go. */ drop() { W = cur = phase = null; sets = []; },
  };
}
