// Light and mirrors. A lamp throws a beam, mirrors on their stands pass it on, and when it comes to rest on a glass eye something opens.
// The land says what stands where: world.mirrors, sources, eyes and blocks (js/vitrine/props.js has the fields). Everything in one puzzle stands at one height, so light is traced flat, on the map.
//   mirrors.near(pos)    the mirror in reach, or null            mirrors.turn(m)    one step round
//   mirrors.update(dt, pos)   turns the glass, moves the light, and says 'mirror:open' { id, opens } on the bus when a beam has rested on an eye for half a second; the story does the opening
// Which way each one stands is kept in G.here.mirrors { id: turns }. A puzzle only counts once somebody has told you what it is for: ready(puzzle).
const REACH = 1.9, REST = 0.5, HALF = 0.55, FAR = 60, BOUNCES = 12, RAD = Math.PI / 180;

/** Nearest thing on the way from (x, z) along (dx, dz): { k: metres, what }. skip: the mirror the light has just left. */
function next(x, z, dx, dz, mirrors, eyes, blocks, skip) {
  let k = FAR, what = null; const take = (t, w) => { if (t > 0.02 && t < k) { k = t; what = w; } };
  for (const m of mirrors) { if (m === skip || m.missing) continue; const ex = m.x - x, ez = m.z - z, t = ex * dx + ez * dz; if (t > 0.05 && Math.abs(ex * dz - ez * dx) < HALF * 0.8) take(t, m); }
  for (const e of eyes) { const ex = e.x - x, ez = e.z - z, t = ex * dx + ez * dz; if (t > 0.05 && Math.abs(ex * dz - ez * dx) < (e.r || 0.4)) take(t - 0.05, e); }
  for (const b of blocks) {
    if (b.off) continue; const ox = x - b.x, oz = z - b.z;
    if (b.r !== undefined) { const p = ox * dx + oz * dz, d = p * p - (ox * ox + oz * oz - b.r * b.r); if (d > 0) take(-p - Math.sqrt(d), b); continue; }
    const c = Math.cos(b.ry || 0), s = Math.sin(b.ry || 0), lx = ox * c - oz * s, lz = ox * s + oz * c, vx = dx * c - dz * s, vz = dx * s + dz * c; let a = -1e9, e = 1e9; for (const [o, v, h] of [[lx, vx, b.hx], [lz, vz, b.hz]]) { if (Math.abs(v) < 1e-6) { if (Math.abs(o) > h) e = -1e9; continue; } const p = (-h - o) / v, q = (h - o) / v; a = Math.max(a, Math.min(p, q)); e = Math.min(e, Math.max(p, q)); } if (a < e) take(a, b);
  }
  return { k, what };
}
/** Follow the light of one source. Returns { points: [{x, y, z}...], eye: the one it ends on, seen from the front, or null }. */
export function trace(source, mirrors, eyes, blocks) {
  let dx = Math.sin(source.dir), dz = Math.cos(source.dir), x = source.x, z = source.z, from = null; const y = source.y, points = [{ x, y, z }];
  for (let i = 0; i <= BOUNCES; i++) {
    const { k, what } = next(x, z, dx, dz, mirrors, eyes, blocks, from); const hit = what && mirrors.includes(what); if (!hit) { points.push({ x: x + dx * k, y, z: z + dz * k }); return { points, eye: what && eyes.includes(what) && dx * Math.sin(what.ry) + dz * Math.cos(what.ry) < -0.3 ? what : null }; }
    x = what.x; z = what.z; from = what; const a = angle(what), nx = Math.sin(a), nz = Math.cos(a), d = dx * nx + dz * nz; if (Math.abs(d) < 0.15) continue;      // edge on, a mirror is as thin as a plate: the light goes by. The last one in the Kiln's hall has to be turned out of the way like that
    points.push({ x, y, z });
    dx -= 2 * d * nx; dz -= 2 * d * nz;
  }
  return { points, eye: null };
}
export const angle = (m) => m.ry0 + m.turns * m.step * RAD;
/** Different ways one mirror can stand: the glass has two faces, so half a turn looks the same. */
export const ways = (m) => Math.max(1, Math.round(180 / m.step));

export function createMirrors(G, { ready = () => true } = {}) {
  let W = null, rays = [], moved = true;
  /** A new land: put its mirrors as they were left. */
  function attach() {
    for (const r of rays) r.beam?.off(); W = G.world; rays = []; moved = true; if (!W?.mirrors) return; const kept = G.here.mirrors || {};
    for (const m of W.mirrors) { if (Number.isFinite(kept[m.id])) m.turns = kept[m.id]; m.shown = angle(m); if (m.model) m.model.rotation.y = m.shown; }
    for (const s of W.sources || []) rays.push({ s, beam: null, eye: null, t: 0, points: null }); for (const e of W.eyes || []) { e.rest = 0; e.told = !!W.gates?.[e.opens]?.open; }
  }
  const of = (l, puzzle) => (l || []).filter((q) => q.puzzle === puzzle);
  return {
    /** The story wants the picture for itself: no beams across it while this is set. main.js clears it when the scene is over. */ dim: false,
    near(p) { if (G.world !== W) attach(); let best = null, d = REACH; for (const m of W?.mirrors || []) { if (m.missing) continue; const q = Math.hypot(m.x - p.x, m.z - p.z); if (q < d && Math.abs(m.y - 1.3 - p.y) < 2) { d = q; best = m; } } return best; },
    turn(m) { m.turns = (m.turns + 1) % Math.round(360 / m.step); (G.here.mirrors ||= {})[m.id] = m.turns; m.spin = true; G.audio?.sfx?.('mirror', { pos: m }); G.bus.emit('mirror:turn', { id: m.id, puzzle: m.puzzle }); },
    update(dt, p) {
      if (G.world !== W) attach(); if (!rays.length) return;
      for (const m of W.mirrors) { if (!m.spin) continue; const to = angle(m), off = Math.atan2(Math.sin(to - m.shown), Math.cos(to - m.shown)), s = dt * 3.4; if (Math.abs(off) <= s) { m.shown = to; m.spin = false; moved = true; } else m.shown += Math.sign(off) * s; if (m.model) m.model.rotation.y = m.shown; }
      for (const r of rays) {
        const s = r.s, close = !p || Math.hypot(s.x - p.x, s.z - p.z) < FAR, busy = W.mirrors.some((m) => m.spin && m.puzzle === s.puzzle); if (!close || this.dim) { if (r.beam) { r.beam.off(); r.beam = null; } continue; }
        // while a mirror is coming round, the light goes with it: traced again every frame until it stands still
        r.t -= dt; if (moved || busy || !r.points || r.t <= 0) { r.t = 0.4; const mine = of(W.mirrors, s.puzzle).map((m) => (m.spin ? { ...m, ry0: m.shown, turns: 0 } : m)), q = trace(s, mine, of(W.eyes, s.puzzle), W.blocks || []), same = r.points && q.points.length === r.points.length && q.points.every((a, i) => Math.abs(a.x - r.points[i].x) + Math.abs(a.z - r.points[i].z) < 1e-4); r.eye = busy ? null : q.eye; if (!same) { r.points = q.points; if (r.beam) r.beam.set(q.points); } }
        r.beam ||= G.vfx?.beam?.(r.points) || null;
      }
      moved = false;
      for (const e of W.eyes) {
        const r = rays.find((q) => q.eye === e), was = e.rest; e.rest = Math.min(1, Math.max(0, e.rest + (r ? dt / REST : -dt * 3))); if (e.rest !== was) e.set?.(e.rest); if (e.rest === 1 && was < 1) { r?.beam?.lock?.(true); G.audio?.sfx?.('beam_lock', { pos: e }); } else if (was === 1 && e.rest < 1) for (const q of rays) q.beam?.lock?.(false);
        if (e.rest === 1 && !e.told && ready(e.puzzle)) { e.told = true; G.bus.emit('mirror:open', { id: e.id, opens: e.opens }); return; }      // the story takes it from here
      }
    },
    /** The land is about to go. */ drop() { for (const r of rays) r.beam?.off(); rays = []; W = null; },
  };
}
