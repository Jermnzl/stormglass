// Building a body takes tens of milliseconds, and four or five times that on a phone: long enough to see. So bodies are made while the loading screen is up,
// parked here, and walk on when they are wanted: the ones that roam, the ones that fight, and the people of the town.
import { dress } from '../creatures/rare.js';
/** Whatever a fight left on it comes off (the glow of a telling, a blush, the pose it fell in), and it stands easy. */
const settle = (m) => { m.setTelling?.(null); m.setCloak?.(false); m.lookAt?.(null); m._tell = m._flash = 0; m.play('idle'); m.update(0.2); m.update(0.2); };

/** make(id, { quality }) builds one. room: how many of a kind are worth keeping. most: how many altogether; past that the one that has waited longest goes. */
export function createPool(G, make, room = 7, most = 40) {
  const parked = new Map(), queue = []; let grade = G.quality, top = most;
  const flush = () => { for (const m of queue) m.dispose(); queue.length = 0; parked.clear(); grade = G.quality; };
  const out = (m) => { queue.splice(queue.indexOf(m), 1); const l = parked.get(m.id); l.splice(l.indexOf(m), 1); return m; };
  return {
    /** Have at least n of them waiting, so the first of its kind never stops the game. */
    stock(id, n = 1) { if (grade !== G.quality) flush(); while ((parked.get(id)?.length || 0) < Math.min(n, room)) this.give(make(id, { quality: G.quality }), G.quality); },
    take(look) {
      const id = look.replace('*', ''); if (grade !== G.quality) flush(); const l = parked.get(id), m = l?.length ? out(l.at(-1)) : make(id, { quality: G.quality });
      m.root.visible = true; m.root.scale.setScalar(1); m.root.rotation.set(0, 0, 0); m.root.position.set(0, 0, 0); return id === look ? m : dress(m, true);
    },
    /** Give one back. Pass the quality it was built at if that may have changed since. */
    give(m, made = grade) {
      if (m.rare) dress(m, false); if (grade !== G.quality) flush(); const l = parked.get(m.id) || parked.set(m.id, []).get(m.id); if (l.includes(m)) return; if (made !== G.quality || l.length >= room) return m.dispose();
      m.setGone?.(0); m.busy = false; m.root.removeFromParent(); settle(m); l.push(m); queue.push(m); if (queue.length > top) out(queue[0]).dispose();
    },
    /** Everybody not named here goes for good; `n`: how many altogether are worth keeping from now on. */
    keep(ids, n = top) { top = n; for (const m of [...queue]) if (!ids.includes(m.id)) out(m).dispose(); },
    flush, count: (id) => (id ? parked.get(id)?.length || 0 : queue.length),
  };
}
