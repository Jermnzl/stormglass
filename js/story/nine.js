// The try-out for chapter nine has no story yet, only something to do: thirty paper lanterns round the riding ground, and how long it took you. Same interface as js/story/index.js.
export function createStory(G) {
  const f = (G.state.flags ||= {}), got = new Set(), entities = []; let secs = 0, done = false, ridden = false;
  const say = (text, icon = 'star', secs = 5) => G.ui.toast(text, { icon, secs });
  const off = G.bus.on?.('mount', ({ on }) => { if (on && !ridden) { ridden = true; story.refresh(); } });
  const story = {
    flag: (id, v) => { if (v !== undefined) f[id] = v; return !!f[id]; }, has: () => true, entities, safe: new Set(), busy: false, sync() {}, talk: async () => null, interact: async () => false, nearest: () => null, onEnter(id) { G.ui.hud?.setZone?.(G.world.zones.find((q) => q.id === id).name); },
    async start() { G.ui.fade?.(0, 0.6); story.refresh(); },
    objective: () => ({ id: 'lanterns', text: done ? 'All thirty! Ride about as long as you like' : ridden ? `Lanterns: ${got.size} of 30` : 'Walk up to one of the four, and get on', how: ridden ? 'Off its back, the same button calls it again.' : 'Each of them is different: one jumps, one races, one is as strong as a hill.', target: null }),
    update(dt, p) {
      if (got.size && !done) secs += dt; const m = G.player.mount; if (!m) return;
      for (const h of G.world.hedges) { h.hit -= dt; const dx = p.x - h.x, dz = p.z - h.z; if (h.hit < 0 && Math.abs(dx * h.s + dz * h.c) < 0.8 && Math.abs(dx * h.c - dz * h.s) < 6 && p.y < h.y + 0.75) { h.hit = 1; if (m.on) m.speed *= 0.6; G.audio?.sfx('leaf_down', { vol: 0.8 }); G.vfx?.ambient?.sparkle?.({ x: p.x, y: p.y + 1, z: p.z }, 0xffd83c, 22); } }
      const L = G.world.lanterns, y = p.y + (m.on ? 1.9 : 0.9); for (let i = 0; i < L.length; i++) { if (got.has(i)) continue; const q = L[i].position; if ((p.x - q.x) ** 2 + (p.z - q.z) ** 2 > 3.6 || Math.abs(y - q.y) > 1.7) continue; got.add(i); L[i].visible = false; G.audio?.sfx('shard', { pitch: 1 + got.size * 0.02 }); G.vfx?.ambient?.sparkle?.(q, 0xffd8a0, 16); story.refresh();
        if (got.size === L.length) { done = true; story.refresh(); say(`All thirty, in ${Math.floor(secs / 60)}:${String(Math.floor(secs % 60)).padStart(2, '0')}!`, 'star', 9); G.audio?.sfx('race_best'); } }
    },
    refresh() { const o = story.objective(); G.ui.hud?.setObjective?.({ text: o.text, how: o.how }); }, dispose() { off?.(); },
  }; return story;
}
