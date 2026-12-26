// The sluice wheels of the Low Reeds. There is one water in the fen and three wheels on it: turn any of them and the whole of it goes up, or down again. What floats goes with it.
//   sluices.near(pos)    the wheel in reach, or null              sluices.turn(wheel)    round it goes; about two seconds later the water is where it was not. Answers false while it is still on its way
//   sluices.level        0 low, 1 high: where the water is going     sluices.k             where it is just now, 0..1          sluices.moving
//   bus 'water' { to, id } when a wheel starts to turn, 'water:still' { at } when the water has come to rest
// The land lists world.wheels [{ id, x, z, y, model, turn?(angle) }] and moves everything itself in world.setWater(k), 0..1: the water, the boats, what they carry. A wheel on a raft rides with it: y is asked for each time.
// Which level it was left at is kept in G.here.water, 0 or 1; nothing there means low.
const REACH = 1.9, SECS = 2.2, ROUND = Math.PI * 2.5;
const ease = (k) => k * k * (3 - 2 * k);

export function createSluices(G) {
  let W = null, k = 0, to = 0, wheel = null, spun = 0;
  const s = {
    get level() { return to; }, get k() { return k; }, get moving() { return !!wheel; },
    /** A new land, or a journey taken up again: the water stands as it was left. */
    attach() { W = G.world; wheel = null; k = to = W?.setWater && G.here.water ? 1 : 0; W?.setWater?.(k); },
    near(p) { if (G.world !== W) s.attach(); let best = null, d = REACH; for (const w of W?.wheels || []) { const q = Math.hypot(w.x - p.x, w.z - p.z); if (q < d && Math.abs(w.y - p.y) < 1.6) { d = q; best = w; } } return best; },
    turn(w) {
      if (G.world !== W) s.attach(); if (wheel || !W?.setWater) return false; to = 1 - to; G.here.water = to; wheel = w || W.wheels?.[0] || {}; spun = 0; wheel.from ??= 0;
      G.audio?.sfx?.('wheel_turn', { pos: wheel }); G.bus.emit('water', { to, id: wheel.id }); return true;
    },
    update(dt) {
      if (G.world !== W) s.attach(); if (!wheel) return; spun = Math.min(1, spun + dt / SECS); k = to ? ease(spun) : 1 - ease(spun); wheel.turn?.(wheel.from + ROUND * (to ? 1 : -1) * ease(spun)); W.setWater(k); if (spun < 1) return;
      wheel.from += ROUND * (to ? 1 : -1); wheel = null; k = to; W.setWater(k); G.wilds?.drown?.(); G.setFlag?.('water'); G.bus.emit('water:still', { at: to });
    },
    drop() { W = null; wheel = null; },
  };
  return s;
}
