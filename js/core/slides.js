// The sliding floors of the Cold Store: polished so smooth that nobody can steer. You go the way you push until something stops you.
// The rules, pure, so that a test can try everything (tests/slides.test.mjs):
//   hall = parse(map)            state = begin(hall)            go(hall, state, dir) -> { state, moved, path, block, melted, open } or null if nothing gives            solve(hall, state) -> [dirs] | null
//   dir: 0 up the map (first line), 1 right, 2 down (last line), 3 left
// The map, one letter to a cell, first line north, first letter west. East and west of it lie strips of sawdust, a cell wide as far as the rules go: you come in from the eastern one and are through once you stand on the western one. North and south is wall
//   #  shelves             .  polished floor     ,  sawdust: you stop here, and can walk
//   B  polished floor with an ice block on it. Run into one and it slides on, the way you were going; you stay where it was stopping you. Sawdust and the hatch stop a block before it gets there
//   P  a plate in the floor. It is down while you or a block are on it. The hatch D can be passed while a block holds every plate down
//   L  a brass lamp on a stand. A block that comes to rest beside it melts
// The bell hangs over the eastern strip, by the door: ring it, and the hall is as it was. Wherever you get to, there is a way out or a way back to the bell.
// The land lists world.slides [{ id, at: [x, y, z], cell, cols, rows, from, to, opens, blocks?, plates?, hatch? }] (at: the corner with the smallest x and z); the maps are in js/rime/halls.js.
//   blocks: [Object3D] one for each B, in reading order, standing on their middle; plates: [{ set(down) }]; hatch: { set(open) }. What is not given is drawn here, plainly. Shelves and lamps are the land's own, solid ones, a full cell each
// createSlides(G), G.slides: feel / step move whoever is on the floor (js/core/player.js); near(pos) the bell in reach, ring(it); update(dt)
//   on (id | null), moves     bus: 'slide' { id, what: 'go' | 'stop' | 'push' | 'melt' | 'hatch' | 'bell', ... }, 'slide:hint' { id, dir, x, z, bell }, 'slid' { id, opens }
// Which halls are done is kept in G.here.slid: there the sawdust lies everywhere, and you simply walk.
import * as THREE from 'three';
import { MAPS } from '../rime/halls.js';

export const DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]];
const ROUGH = new Set([',', 'S', 'E']);
/** The strips are part of what comes out: column 0 is the western one, column w - 1 the eastern. from: the line whose end you come in at. */
export function parse(map, from = map.length >> 1) {
  if (map.some((l) => l.length !== map[0].length)) throw new Error('a hall with a crooked wall'); const w = map[0].length + 2, cells = map.map((l) => 'E' + l + 'S').join(''), of = (c) => [...cells].flatMap((q, i) => (q === c ? [i] : []));
  return { w, h: map.length, cells, start: from * w + w - 1, blocks: of('B'), plates: of('P'), hatch: of('D') };
}
/** me: the cell you are on. blocks: where they are, in the order of the map; -1: melted. */
export const begin = (hall) => ({ me: hall.start, blocks: [...hall.blocks] });
export const rough = (hall, i) => ROUGH.has(hall.cells[i]);
export const hatchOpen = (hall, s) => hall.plates.every((p) => p === s.me || s.blocks.includes(p));
const step = (hall, i, d) => { const x = (i % hall.w) + DIRS[d][0], y = Math.floor(i / hall.w) + DIRS[d][1]; return x < 0 || y < 0 || x >= hall.w || y >= hall.h ? -1 : y * hall.w + x; };

/** Push once. Never changes `s`. path: the cells you pass, the first one you stand on included. block: { n, path } the one you set going. */
export function go(hall, s, d) {
  const solid = (i) => i < 0 || hall.cells[i] === '#' || hall.cells[i] === 'L', path = [s.me]; let me = s.me, blocks = s.blocks, block = null, melted = false;
  // the hatch falls shut the moment nothing holds the plates: you cannot stand on one and be through it as well, and a block that is still sliding holds nothing
  const open = hall.plates.every((p) => s.blocks.includes(p));
  for (;;) {
    const to = step(hall, me, d); if (solid(to) || (hall.cells[to] === 'D' && !open)) break; const n = blocks.indexOf(to);
    if (n >= 0) { const way = [to]; for (let b = to; ;) { const q = step(hall, b, d); if (solid(q) || rough(hall, q) || hall.cells[q] === 'D' || blocks.includes(q)) break; way.push((b = q)); } if (way.length > 1) { const end = way.at(-1); melted = DIRS.some((_, k) => hall.cells[step(hall, end, k)] === 'L'); blocks = blocks.slice(); blocks[n] = melted ? -1 : end; block = { n, path: way }; } break; }
    me = to; path.push(to); if (rough(hall, to)) break;
  }
  if (me === s.me && !block) return null; const state = { me, blocks }; return { state, path, block, melted, open: hatchOpen(hall, state) };
}
const key = (s) => s.me + ':' + [...s.blocks].sort((a, b) => a - b).join();
/** Every state there is from here, in the order of how many slides it takes. Walking over sawdust costs nothing. */
export function explore(hall, from, most = 200000) {
  const seen = new Map([[key(from), { s: from, n: 0, back: null, d: -1 }]]); let edge = [key(from)], n = 0;
  while (edge.length && seen.size < most) { const next = []; for (let i = 0; i < edge.length; i++) { const k = edge[i], q = seen.get(k); if (q.n !== n || hall.cells[q.s.me] === 'E') continue; for (let d = 0; d < 4; d++) { const r = go(hall, q.s, d); if (!r) continue; const walk = rough(hall, q.s.me) && rough(hall, r.state.me) && r.path.length === 2, m = n + (walk ? 0 : 1), j = key(r.state), was = seen.get(j); if (was && was.n <= m) continue; seen.set(j, { s: r.state, n: m, back: k, d }); (walk ? edge : next).push(j); } } edge = next; n++; }
  return seen;
}
/** The shortest way out from here, as directions; null: there is none any more. */
export function solve(hall, from = begin(hall), seen = explore(hall, from)) {
  let best = null; for (const q of seen.values()) if (hall.cells[q.s.me] === 'E' && (!best || q.n < best.n)) best = q; if (!best) return null; const way = []; for (let q = best; q.back !== null; q = seen.get(q.back)) way.unshift(q.d); way.slides = best.n; return way;
}

const RUN = { from: 3.2, up: 17, top: 8.6, off: 3.8 }, HINT = { story: 25, normal: 50, hard: 80 }, REACH = 1.9, ICE = 0xa9dcec;      // how fast you go on such a floor; seconds before somebody says something
export function createSlides(G) {
  let W = null, halls = [], cur = null, move = null, wish = -1, spent = -1, idle = 0, arrow = null, glow = 0, before = -1, fallV = 0; const V = { x: 0, z: 0 };
  const done = (id) => (G.here.slid || []).includes(id), say = (q, what, more) => G.bus.emit('slide', { id: q.id, what, ...more }), sfx = (id, q, o) => G.audio?.sfx?.(id, o || {});
  const spot = (q, i) => { V.x = q.at[0] + ((i % q.hall.w) - 0.5) * q.cell; V.z = q.at[2] + (Math.floor(i / q.hall.w) + 0.5) * q.cell; return V; };
  /** The cell under a point, or -1: outside this hall. */
  const cellAt = (q, p) => { if (Math.abs(p.y - q.at[1]) > 2.6) return -1; const c = Math.floor((p.x - q.at[0]) / q.cell) + 1, r = Math.floor((p.z - q.at[2]) / q.cell); return c < 0 || r < 0 || c >= q.hall.w || r >= q.hall.h ? -1 : r * q.hall.w + c; };
  function attach() {
    W = G.world; cur = move = null; before = -1; arrow = null; halls = (W?.slides || []).map((s) => { const map = s.map || MAPS[s.id]; if (!map) return null; const hall = parse(map, s.from?.[1]), q = { id: s.id, at: s.at, cell: s.cell, opens: s.opens, hall, s: begin(hall), blocks: s.blocks, plates: s.plates, hatch: s.hatch, own: [], runs: [] }; q.bell = s.bell || { x: s.at[0] + (hall.w - 1.4) * s.cell, z: spot(q, hall.start).z + 1.5 }; draw(q); lay(q); return q; }).filter(Boolean);
  }
  /** Whatever the land has not made itself. */
  function draw(q) {
    const make = (geo, color, more) => { const m = new THREE.Mesh(geo, new THREE.MeshToonMaterial({ color, ...more })); m.castShadow = m.receiveShadow = true; W.group.add(m); q.own.push(m); return m; }, c = q.cell, y = q.at[1];
    if (!(q.blocks?.length >= q.hall.blocks.length)) q.blocks = q.hall.blocks.map(() => make(new THREE.BoxGeometry(c * 0.86, 1.3, c * 0.86).translate(0, 0.65, 0), ICE, { transparent: true, opacity: 0.86 }));
    q.plates ||= q.hall.plates.map((i) => { const m = make(new THREE.BoxGeometry(c * 0.7, 0.1, c * 0.7), 0xd8a03c), p = spot(q, i); m.position.set(p.x, y + 0.04, p.z); return { set(down) { m.position.y = y + (down ? -0.02 : 0.04); } }; });
    if (!q.hatch && q.hall.hatch.length) { const m = make(new THREE.BoxGeometry(0.24, 2.6, c), 0x8a5c40), p = spot(q, q.hall.hatch[0]); m.position.set(p.x, y + 1.3, p.z); q.hatch = { set(open) { m.visible = !open; } }; }
  }
  /** Everything where the state says it is, at once. */
  function lay(q) { const all = done(q.id); q.runs.length = 0; q.blocks.forEach((m, n) => { const i = q.s.blocks[n]; m.visible = !all && i >= 0; m.scale?.setScalar(1); if (i >= 0) { const p = spot(q, i); m.position.set(p.x, q.at[1], p.z); } }); press(q); }
  function press(q) { const all = done(q.id); let down = 0; q.hall.plates.forEach((p, k) => { const v = p === q.s.me && cur === q || q.s.blocks.includes(p); down += v; q.plates[k]?.set?.(v || all); }); const open = all || hatchOpen(q.hall, cur === q ? q.s : { me: -1, blocks: q.s.blocks }); if (q.was !== undefined && down !== q.was) sfx(down > q.was ? 'plate_down' : 'plate_up', q); if (q.open !== undefined && open !== q.open && !all) say(q, 'hatch', { open }); q.was = down; q.open = open; q.hatch?.set?.(open); }

  /** Is somebody about to step out on to a polished floor? Every frame while they walk, hop or glide: nobody gets across it any other way. */
  function feel(pos, vel) {
    if (G.world !== W) attach(); if (cur || !halls.length) return !!cur; for (const q of halls) {
      if (done(q.id)) continue; const i = cellAt(q, pos); if (i < 0) continue; if (rough(q.hall, i)) { before = i; if (cur === null && q.hall.cells[i] === 'E' && q.tried) finish(q); return false; }
      // off the sawdust: which way? The way the foot went, straight on
      let from = before, d = -1; if (from >= 0 && cellAt(q, spotOf(q, from)) === from) { const dx = (i % q.hall.w) - (from % q.hall.w), dy = Math.floor(i / q.hall.w) - Math.floor(from / q.hall.w); d = Math.abs(dx) >= Math.abs(dy) ? (dx ? (dx > 0 ? 1 : 3) : -1) : dy > 0 ? 2 : 0; }
      if (d < 0) { // nobody knows how they got here (a journey taken up again): back to the door
        const p = spot(q, q.hall.start); pos.x = p.x; pos.z = p.z; pos.y = q.at[1]; before = q.hall.start; return false; }
      cur = q; q.tried = true; idle = 0; q.s = { me: from, blocks: q.s.blocks }; move = null; wish = spent = -1; fallV = Math.min(0, vel.y); if (!push(q, d, pos, Math.hypot(vel.x, vel.z))) { cur = null; hold(q, from, pos, vel); return false; } return true;
    } before = -1; return false;
  }
  const SP = { x: 0, y: 0, z: 0 }, spotOf = (q, i) => { const p = spot(q, i); SP.x = p.x; SP.z = p.z; SP.y = q.at[1]; return SP; };
  /** A shut hatch, or a block that will not move: like a wall. */
  function hold(q, i, pos, vel) { const p = spot(q, i), m = q.cell / 2 - 0.02; pos.x = Math.min(p.x + m, Math.max(p.x - m, pos.x)); pos.z = Math.min(p.z + m, Math.max(p.z - m, pos.z)); vel.x = vel.z = 0; }
  function push(q, d, pos, v = 0) {
    const r = go(q.hall, q.s, d); if (!r) return false; const end = spot(q, r.state.me), far = Math.abs(DIRS[d][0] ? end.x - pos.x : end.z - pos.z); move = { r, d, v: Math.max(RUN.from, Math.min(v, 6)), left: far, x: end.x, z: end.z }; api.yaw = Math.atan2(DIRS[d][0], DIRS[d][1]); if (r.path.length > 1) { sfx('slide_go', q); say(q, 'go', { d }); } q.s = { me: r.state.me, blocks: q.s.blocks }; q.moves = (q.moves || 0) + 1; return true;
  }
  /** One frame on the floor. (wx, wz): where the stick points on the map, m how far. Moves pos, sets vel. 'on', or 'off' once you stand on sawdust again. */
  function step(dt, pos, vel, wx, wz, m) {
    const q = cur, y = q.at[1]; if (pos.y > y) { fallV -= 22 * dt; pos.y = Math.max(y, pos.y + fallV * dt); } else { pos.y = y; fallV = 0; }
    let d = -1; if (m > 0.35) { const ax = Math.abs(wx), az = Math.abs(wz); if (Math.max(ax, az) > 1.3 * Math.min(ax, az)) d = ax > az ? (wx > 0 ? 1 : 3) : wz > 0 ? 2 : 0; } else spent = -1; if (d >= 0 && d !== spent) { spent = -1; wish = d; }
    if (move) {
      const o = move; if (d === o.d) wish = -1; o.v = Math.min(RUN.top, o.v + RUN.up * dt); const go_ = Math.min(o.left, o.v * dt), [sx, sz] = DIRS[o.d]; o.left -= go_; pos.x += sx * go_; pos.z += sz * go_; const k = 1 - Math.exp(-9 * dt); if (sx) pos.z += (o.z - pos.z) * k; else pos.x += (o.x - pos.x) * k; vel.x = sx * o.v; vel.z = sz * o.v; vel.y = 0; api.speed = o.v;
      if (o.left > 1e-4) return 'on'; pos.x = o.x; pos.z = o.z; const r = o.r; move = null; spent = o.d; q.s = r.state; if (r.block) { q.runs.push({ n: r.block.n, path: r.block.path, v: Math.max(4, o.v * 0.9), s: 0, melted: r.melted }); sfx('slide_push', q); say(q, 'push', { n: r.block.n }); q.busy = true; } else press(q);
      if (rough(q.hall, r.state.me)) { cur = null; api.speed = 0; before = r.state.me; vel.x = sx * Math.min(o.v, RUN.off); vel.z = sz * Math.min(o.v, RUN.off); press(q); if (q.hall.cells[r.state.me] === 'E') finish(q); return 'off'; }
      vel.x = vel.z = 0; api.speed = 0; sfx('slide_stop', q, { vol: 0.4 + o.v / 16 }); say(q, 'stop', {}); return 'on';
    }
    vel.x = vel.z = vel.y = 0; idle += dt; if (wish >= 0 && !q.busy) { const w = wish; wish = -1; if (!push(q, w, pos)) { spent = w; api.yaw = Math.atan2(DIRS[w][0], DIRS[w][1]); } else idle = Math.max(0, idle - 4); }
    if (idle > (HINT[G.state.difficulty] || HINT.normal) && !q.busy) { idle = 0; hint(q); } return 'on';
  }
  /** Which way now? Shown on the floor; whoever is with you may say it as well. */
  function hint(q) {
    const way = solve(q.hall, q.s), d = way ? way[0] : -1, p = spotOf(q, q.s.me); G.bus.emit('slide:hint', { id: q.id, dir: d, x: p.x, z: p.z, bell: !way }); if (!way) return;
    if (!arrow) { const s = new THREE.Shape([[0, 0.62], [0.46, 0.08], [0.18, 0.08], [0.18, -0.5], [-0.18, -0.5], [-0.18, 0.08], [-0.46, 0.08]].map(([x, y]) => new THREE.Vector2(x, y))); arrow = new THREE.Mesh(new THREE.ShapeGeometry(s).rotateX(-Math.PI / 2).rotateY(Math.PI), new THREE.MeshBasicMaterial({ color: 0xffd27a, transparent: true, depthWrite: false })); arrow.renderOrder = 3; W.group.add(arrow); }
    arrow.position.set(p.x + DIRS[d][0] * q.cell * 0.8, q.at[1] + 0.05, p.z + DIRS[d][1] * q.cell * 0.8); arrow.rotation.y = Math.atan2(DIRS[d][0], DIRS[d][1]); glow = 6;
  }
  function finish(q) { if (done(q.id)) return; (G.here.slid ||= []).push(q.id); q.s.blocks.forEach((i, n) => { if (i >= 0) q.runs.push({ n, path: [i], v: 1, s: 0, melted: true }); }); press(q); sfx('slide_done', q); G.setFlag?.('slid'); G.bus.emit('slid', { id: q.id, opens: q.opens }); }

  const api = {
    get on() { return cur?.id ?? null; }, get moves() { return cur?.moves || 0; }, get moving() { return !!move; }, speed: 0, yaw: 0, feel, step, done, /** Polished, and still a puzzle: no place for wild omens to walk about. */ bare: (x, y, z) => halls.some((q) => { if (done(q.id)) return false; const i = cellAt(q, { x, y, z }); return i >= 0 && !rough(q.hall, i); }),
    /** The rope of the bell, if it is in reach and there is anything to put right. */ near(p) { if (G.world !== W) attach(); return (!cur && halls.find((q) => !done(q.id) && q.moves && Math.hypot(q.bell.x - p.x, q.bell.z - p.z) < REACH && Math.abs(q.at[1] - p.y) < 1.6)) || null; },
    ring(q) { q.s = begin(q.hall); q.moves = 0; q.busy = false; lay(q); sfx('slide_bell', q); say(q, 'bell', {}); return true; },
    /** Blocks on their way, and the light of a hint. */
    update(dt) {
      if (G.world !== W) attach(); for (const q of halls) { if (!q.runs.length) continue; for (const b of [...q.runs]) { const m = q.blocks[b.n], L = (b.path.length - 1) * q.cell; if (b.s < L) { b.s = Math.min(L, b.s + b.v * dt); const at = b.s / q.cell, i = Math.min(b.path.length - 2, Math.floor(at)), a = spotOf(q, b.path[i]), ax = a.x, az = a.z, e = spotOf(q, b.path[i + 1]), k = at - i; m.position.set(ax + (e.x - ax) * k, q.at[1], az + (e.z - az) * k); if (b.s < L) continue; sfx('slide_stop', q, { pitch: 0.8 }); press(q); if (b.melted && q.busy) { sfx('lamp_melt', q); say(q, 'melt', { n: b.n }); } q.busy = false; }
          if (!b.melted) { q.runs.splice(q.runs.indexOf(b), 1); q.busy = false; continue; } q.busy = false; b.gone = (b.gone || 0) + dt / 0.9; m.scale?.set(1 + 0.12 * b.gone, Math.max(0.01, 1 - b.gone), 1 + 0.12 * b.gone); if (b.gone >= 1) { m.visible = false; q.runs.splice(q.runs.indexOf(b), 1); } } }
      if (arrow) { glow -= dt; arrow.visible = glow > 0; if (glow > 0) arrow.material.opacity = Math.min(1, glow) * (0.65 + 0.35 * Math.sin(glow * 5)); }
    },
    /** Somebody has taken you off it: a scene, a battle, another place. */ drop() { if (cur) { cur.s = { me: cur.hall.start, blocks: cur.s.blocks }; const q = cur; cur = move = null; press(q); } before = -1; api.speed = 0; }, forget() { W = cur = move = arrow = null; halls = []; before = -1; },
  };
  return api;
}
