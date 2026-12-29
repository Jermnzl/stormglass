// The Ringwood: inside the tallest tree the floors are its rings, a year each, and they turn. You ride with the ring you stand on.
// The rules, pure, so that a test can try everything (tests/rings.test.mjs):
//   begin(hall) -> state { rot, f, s }          push(hall, state, cap, dir) -> state | null if you cannot get to it          solve(hall, state) -> [{ cap, dir }] | null          done(hall, state)
//   A hall (js/everleaf/rings.js) is a target: floors[0] is the gallery, firm; then ring after ring; the last one is the middle. Every ring is cut into the same sectors. Angles as in js/everleaf/layout.js: x = X + cos a * r, z = Z + sin a * r;
//   the middle of sector i lies at i parts of a full circle: with eight, 0 east, 2 south, 4 west, 6 north.
//     { r0, r1, map: [fence, spokes], turn }     two letters for every sector, in the ring's own count: `#` a fence on its outer edge, `.` a gap in it; `|` a wall across the ring where that sector begins. turn: how many sectors on it stands to begin with
//     caps [{ on, at, turns: [[floor, steps], ...] }]     the capstans: the floor they stand on (and ride with) and in which of its sectors; what goes round, and how far, when you lean on one: the way you push, on round the circle or back
//     door: the sector you come in at          lamp: a hall is done when you stand in the middle, unless it has a lamp there: then once its light falls through a gap in every fence on to this sector of the gallery
//   Every push can be taken back from the other side, and every step as well: nothing you do here can shut you in, and no bell is needed.
// pieces(id) says what to build: { floors: [{ r0, r1, walls: [{ kind: 'arc', a, half, r } | { kind: 'spoke', a, r0, r1 }], gaps: [{ a, half, r }] }], capstans: [{ on, a, r, x, z, turns: [floor, ...] }], lamp (an angle) }, everything in the ring's own frame.
// The land lists world.rings [{ id, at: [x, y, z] (the middle), opens, draw? }], draw = { set(f, angle), cap(c, turned) (radians), light(f, k), beam(metres), open(k) }, called when something changes; what is not given is drawn here, plainly.
//   No solids for fences, spokes and capstans: they are held here. The wall round it all, the stair and the gates belong to the land.
// createRings(G), G.rings: walk(dt, ...) rides, holds and pushes (js/core/player.js); near(pos) the capstan in reach, push(it, pos, yaw) one push by the button; update(dt)
//   on (id | null: which hall you are in, while it is a puzzle)     bus: 'ring' { id, what: 'push' | 'clunk' | 'light' | 'way', ... }, 'ring:hint' { id, cap, dir, x, z }, 'ring:done' { id, opens }
// Which halls are done is kept in G.here.turned: there the fences have sunk into the floor, and you simply walk.
import * as THREE from 'three';
import { MAPS } from '../everleaf/rings.js';

const TAU = Math.PI * 2, mod = (i, n) => ((i % n) + n) % n;
export const sectors = (hall) => hall.floors[1].map[0].length;
const gap = (hall, rot, f, s) => { const m = hall.floors[f].map[0]; return m[mod(s - rot[f], m.length)] === '.'; };
/** Is there a wall across floor f where sector s begins? */
const across = (hall, rot, f, s) => { const m = hall.floors[f].map?.[1]; return !!m && m[mod(s - rot[f], m.length)] === '|'; };
export const begin = (hall) => ({ rot: hall.floors.map((q) => q.turn || 0), f: 0, s: hall.door });
/** Everywhere you can walk to without touching anything: a flag for each sector of each floor. */
export function room(hall, st) {
  const n = sectors(hall), F = hall.floors.length, seen = new Uint8Array(F * n), edge = [st.f * n + mod(st.s, n)]; seen[edge[0]] = 1; const add = (f, s) => { const i = f * n + mod(s, n); if (!seen[i]) { seen[i] = 1; edge.push(i); } };
  while (edge.length) { const i = edge.pop(), f = Math.floor(i / n), s = i % n; if (!across(hall, st.rot, f, s)) add(f, s - 1); if (!across(hall, st.rot, f, s + 1)) add(f, s + 1); if (f && gap(hall, st.rot, f, s)) add(f - 1, s); if (f < F - 1 && gap(hall, st.rot, f + 1, s)) add(f + 1, s); } return seen;
}
export const capAt = (hall, rot, c) => mod(hall.caps[c].at + rot[hall.caps[c].on], sectors(hall));
/** How many fences the lamp shines through, counted from the middle. */
export const lit = (hall, rot) => { let n = 0; for (let f = hall.floors.length - 1; f > 0 && gap(hall, rot, f, hall.lamp); f--) n++; return n; };
export const done = (hall, st, r = room(hall, st)) => (hall.lamp !== undefined ? lit(hall, st.rot) === hall.floors.length - 1 : r.subarray((hall.floors.length - 1) * sectors(hall)).some(Boolean));
/** Lean on capstan c, once. You end up beside it, wherever it has taken you. Never changes `st`. */
export function push(hall, st, c, dir, r = room(hall, st)) {
  const n = sectors(hall), q = hall.caps[c]; if (!r[q.on * n + capAt(hall, st.rot, c)]) return null; const rot = [...st.rot]; for (const [f, k] of q.turns) rot[f] = mod(rot[f] + dir * k, n); return { rot, f: q.on, s: capAt(hall, rot, c) };
}
/** One name for all the places in a room. */
const key = (st, r) => st.rot.join() + ':' + r.indexOf(1);
/** Every state there is from here, in the order of how many pushes it takes. */
export function explore(hall, from = begin(hall)) {
  const r0 = room(hall, from), first = { st: from, r: r0, n: 0, back: null }, seen = new Set([key(from, r0)]), all = [first];
  for (const q of all) { if (done(hall, q.st, q.r)) { q.done = true; continue; } for (let c = 0; c < hall.caps.length; c++) for (const dir of [1, -1]) { const st = push(hall, q.st, c, dir, q.r); if (!st) break; const r = room(hall, st), k = key(st, r); if (!seen.has(k)) { seen.add(k); all.push({ st, r, n: q.n + 1, back: q, cap: c, dir }); } } } return all;
}
/** The shortest way from here, push by push; null: there is none. */
export function solve(hall, from = begin(hall)) { let q = explore(hall, from).find((o) => o.done); if (!q) return null; const way = []; for (; q.back; q = q.back) way.unshift({ cap: q.cap, dir: q.dir }); return way; }

const DOOR = 0.95, SKIN = 0.42, POST = 0.62, wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));      // half a doorway; how near a fence and the middle of a capstan you get
/** A capstan stands near the outer fence of its floor, where that has no gap: there is room to get by on the inside. */
const capR = (q) => q.r1 - 0.62;
export function pieces(id) {
  const hall = MAPS[id], n = sectors(hall), st = TAU / n;
  return {
    floors: hall.floors.map(({ r0, r1, map }) => { const walls = [], gaps = []; if (map) for (let i = 0; i < n; i++) {
      const half = Math.min(DOOR / r1, st / 2 - 0.04), side = (st / 2 - half) / 2; if (map[0][i] === '.') { gaps.push({ a: i * st, half, r: r1 }); for (const s of [-1, 1]) walls.push({ kind: 'arc', a: i * st + s * (half + side), half: side, r: r1 }); } else walls.push({ kind: 'arc', a: i * st, half: st / 2, r: r1 }); if (map[1][i] === '|') walls.push({ kind: 'spoke', a: (i - 0.5) * st, r0, r1 });
    } return { r0, r1, walls, gaps }; }),
    capstans: hall.caps.map((c) => { const r = capR(hall.floors[c.on]), a = c.at * st; return { on: c.on, a, r, x: Math.cos(a) * r, z: Math.sin(a) * r, turns: c.turns.map(([f]) => f) }; }), ...(hall.lamp !== undefined && { lamp: hall.lamp * st }),
  };
}

const PACE = 1.25, HEFT = 4.2, HINT = { story: 18, normal: 40, hard: 70 };      // pushes a second while you lean on, how soon it gets there, and seconds before somebody says something
export function createRings(G) {
  let W = null, halls = [], cur = null, lean = null, arrow = null, glow = 0;
  const isDone = (id) => (G.here.turned || []).includes(id), say = (q, what, more) => G.bus.emit('ring', { id: q.id, what, ...more }), sfx = (id, o) => G.audio?.sfx?.(id, o || {});
  /** How far round floor f is just now, in radians. */
  const angle = (q, f) => { const d = q.drive, t = d && q.hall.caps[d.c].turns.find(([g]) => g === f); return (q.s.rot[f] + (t ? d.dir * t[1] * d.k : 0)) * q.st; };
  const capA = (q, c) => q.hall.caps[c].at * q.st + angle(q, q.hall.caps[c].on), floorOf = (q, r) => { const F = q.hall.floors; let f = 0; while (f < F.length - 1 && r < F[f + 1].r1) f++; return f; };
  function attach() {
    W = G.world; cur = lean = null; arrow = null; halls = (W?.rings || []).filter((w) => MAPS[w.id]).map((w) => { const hall = MAPS[w.id], n = sectors(hall), q = { id: w.id, at: w.at, opens: w.opens, hall, n, st: TAU / n, P: pieces(w.id), s: begin(hall), drive: null, turned: hall.caps.map(() => 0), idle: 0, told: 0, open: isDone(w.id) ? 1 : 0 }; q.draw = w.draw || plain(q); lay(q); q.draw.open?.(q.open); return q; });
  }
  /** Whatever the land has not made itself. */
  function plain(q) {
    const g = new THREE.Group(), of = (color) => new THREE.MeshToonMaterial({ color, side: THREE.DoubleSide }), wood = [0xc89a5e, 0xa87a4e, 0xb98a56, 0x8f6a48, 0xd8a03c].map(of), wall = of(0x5a3c2c), brass = of(0xd8a03c), lamp = new THREE.MeshBasicMaterial({ color: 0xffe7a0, transparent: true, opacity: 0.4 }); g.position.set(...q.at); W.group.add(g);
    const discs = q.P.floors.map((f, i) => { const d = new THREE.Group(); g.add(d); if (!i) return d; const put = (geo, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; d.add(o); return o; }; put(new THREE.RingGeometry(f.r0, f.r1, 48).rotateX(-Math.PI / 2), wood[i], 0, 0.03);
      d.walls = new THREE.Group(); d.add(d.walls); for (const w of f.walls) { const o = w.kind === 'arc' ? put(new THREE.CylinderGeometry(w.r, w.r, 0.9, 12, 1, true, Math.PI / 2 - w.a - w.half, w.half * 2), wall, 0, 0.45) : put(new THREE.BoxGeometry(w.r1 - w.r0, 0.9, 0.12), wall, Math.cos(w.a) * (w.r0 + w.r1) / 2, 0.45, Math.sin(w.a) * (w.r0 + w.r1) / 2); if (w.kind === 'spoke') o.rotation.y = -w.a; d.walls.add(o); } return d; });
    const caps = q.P.capstans.map((c) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.3, 1.1, 10), brass), b = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.1, 0.1), brass), e = b.clone(); e.rotation.y = Math.PI / 2; b.position.y = e.position.y = 0.4; o.add(b, e); o.position.set(c.x, 0.55, c.z); discs[c.on].add(o); return o; }), ray = new THREE.Mesh(new THREE.BoxGeometry(1, 0.5, 0.5).translate(0.5, 0, 0), lamp); ray.position.y = 0.8; ray.rotation.y = -(q.P.lamp || 0); ray.visible = q.P.lamp !== undefined; g.add(ray);
    return { set(f, a) { discs[f].rotation.y = -a; }, cap(c, a) { caps[c].rotation.y = -a; }, light() {}, beam(m) { ray.scale.x = m; }, open(k) { for (const d of discs) if (d.walls) d.walls.position.y = -k * 1.0; } };
  }
  /** Everything where it is just now. */
  function lay(q) {
    const F = q.hall.floors; for (let f = 1; f < F.length; f++) q.draw.set?.(f, angle(q, f)); if (q.P.lamp === undefined) return; let far = 11; for (let f = F.length - 1; f > 0; f--) if (!q.P.floors[f].gaps.some((g) => Math.abs(wrap(g.a + angle(q, f) - q.P.lamp)) < g.half * 0.7)) { far = F[f].r1; break; } if (far !== q.far) q.draw.beam?.((q.far = far));
  }
  /** Which doorways can you walk through from where you are? Theirs are the lamps that burn. */
  function look(q, quiet) {
    if (q.drive || q.open) return; const n = q.n, r = room(q.hall, q.s); let more = 0; q.lit ||= []; for (let f = 1; f < q.hall.floors.length; f++) { let on = 0; for (let s = 0; s < n; s++) if (r[(f - 1) * n + s] && r[f * n + s] && gap(q.hall, q.s.rot, f, s)) on = 1; if (on !== q.lit[f]) { more = Math.max(more, on - (q.lit[f] || 0)); q.lit[f] = on; q.draw.light?.(f, on); } } if (more && !quiet) { sfx('ring_fit'); say(q, 'way'); }
    if (q.hall.lamp !== undefined) { const m = lit(q.hall, q.s.rot); if (m > (q.shone || 0) && !quiet) { sfx('ring_light', { n: m }); say(q, 'light', { n: m }); } q.shone = m; if (done(q.hall, q.s, r)) finish(q); }
  }
  const polar = (q, p) => { const x = p.x - q.at[0], z = p.z - q.at[2]; return [Math.hypot(x, z), Math.atan2(z, x)]; }, put = (q, p, r, a) => { p.x = q.at[0] + Math.cos(a) * r; p.z = q.at[2] + Math.sin(a) * r; };
  const inside = (q, p) => q.open < 0.6 && Math.abs(p.y - q.at[1] - 1) < 3 && Math.hypot(p.x - q.at[0], p.z - q.at[2]) < 10;

  /** Before you take your step: the floor takes you with it, and the lens and the way you face. */
  function ride(dt, p, cam) {
    if (G.world !== W) attach(); const q = halls.find((h) => inside(h, p.pos)) || null; if (q !== cur) { cur = q; lean = null; if (q) { q.was = null; q.idle = 0; } } if (!q) return;
    const [r, a] = polar(q, p.pos), f = q.was ? q.was.f : floorOf(q, r); if (!q.was && f > 0) { put(q, p.pos, 9, q.hall.door * q.st); q.was = { r: 9, a: q.hall.door * q.st, f: 0 }; place(q); return; }      // nobody knows how they got here (a journey taken up again): back to the door
    const d = turn(q, dt, f); if (!q.was) { q.was = { r, a, f }; place(q); look(q, true); return; } if (d) { put(q, p.pos, r, a + d); p.yaw -= d; p.human.root.rotation.y -= d; if (cam) cam.yaw -= d; const c = Math.cos(d), s = Math.sin(d), v = p.vel, x = v.x; v.x = x * c - v.z * s; v.z = x * s + v.z * c; } const [r2, a2] = polar(q, p.pos); q.was.r = r2; q.was.a = a2;
  }
  /** One frame of turning. Returns how far floor f went round. */
  function turn(q, dt, f) {
    const d = q.drive; if (!d) return 0; const before = angle(q, f), on = lean && lean.c === d.c && lean.dir === d.dir; d.v = Math.min(PACE, d.v + HEFT * dt); if (!on) d.v = Math.min(d.v, Math.max(0.12, Math.sqrt(2 * HEFT * (1 - d.k)))); const k = Math.min(1, d.k + d.v * dt); q.turned[d.c] += d.dir * (k - d.k) * Math.PI / 2; d.k = k; q.draw.cap?.(d.c, q.turned[d.c]); const far = wrap(angle(q, f) - before);
    G.audio?.loop?.('ringturn', { speed: d.v / PACE, pos: { x: q.at[0], y: q.at[1], z: q.at[2] } }); G.vfx?.ambient?.ringdust?.({ x: q.at[0], y: q.at[1], z: q.at[2] }, q.hall.floors[q.hall.caps[d.c].turns[0][0]].r1, dt);
    if (k >= 1) { q.s = { ...q.s, rot: q.s.rot.map((v, g) => { const t = q.hall.caps[d.c].turns.find(([h]) => h === g); return t ? mod(v + d.dir * t[1], q.n) : v; }) }; if (on) { d.k = 0; sfx('capstan'); say(q, 'push', { cap: d.c, dir: d.dir }); } else { q.drive = null; sfx('ring_stop'); say(q, 'clunk'); } q.fresh = true; } lay(q); return far;
  }
  /** Which floor and sector you are on, for the rules. */
  const place = (q) => { q.s = { ...q.s, f: q.was.f, s: mod(Math.round(q.was.a / q.st), q.n) }; };
  /** After your step: fences, spokes and capstans hold you, and a capstan you walk against goes round. (wx, wz): where the stick points on the map, m how far. */
  function hold(dt, p, wx = 0, wz = 0, m = 0) {
    const q = cur; if (!q || !q.was) return; const w = q.was, F = q.hall.floors; let [r, a] = polar(q, p.pos); const r9 = r, a9 = a;
    // a fence: only through its doorway, and once you are in it, between its posts
    for (const f of [w.f, w.f + 1]) { if (f < 1 || f >= F.length) continue; const R = F[f].r1, out = w.f < f, near = Math.abs(r - R) < SKIN || (out ? r < R : r > R); if (!near) continue; const g = q.P.floors[f].gaps.find((o) => Math.abs(wrap(a - o.a - angle(q, f))) * R < DOOR + 0.1), slack = g && Math.max(0.02, g.half - 0.34 / R); if (g && (Math.abs(w.r - R) < SKIN - 0.02 || Math.abs(wrap(a - g.a - angle(q, f))) < slack)) { const c = g.a + angle(q, f); a = c + clamp(wrap(a - c), -slack, slack); } else r = out ? Math.max(r, R + SKIN) : Math.min(r, R - SKIN); }
    const f = floorOf(q, r); if (r > 0.3) for (const o of q.P.floors[f].walls) { if (o.kind !== 'spoke') continue; const A = o.a + angle(q, f), now = wrap(a - A), was = f === w.f ? wrap(w.a - A) : now, side = Math.sign(was) || 1, least = Math.min(1, (SKIN - 0.06) / r); if (Math.abs(now) < 1.4 && Math.abs(was) < 1.4 && now * side < least) a = A + side * Math.asin(least); }
    // the capstans of this floor
    const held = lean; lean = null; q.hall.caps.forEach((c, i) => {
      if (c.on !== f) return; const A = capA(q, i), R = capR(F[f]), gone = (rr, aa) => Math.hypot(Math.cos(aa) * rr - Math.cos(A) * R, Math.sin(aa) * rr - Math.sin(A) * R), side = wrap(A - w.a) * R /* where you came from: one long step goes right through a capstan */, t = -Math.sin(A) * wx + Math.cos(A) * wz, x = Math.cos(a) * r - Math.cos(A) * R, z = Math.sin(a) * r - Math.sin(A) * R, d = Math.hypot(x, z); if (Math.min(d, gone(w.r, w.a)) > POST + 0.14) return;
      if (m > 0.35 && Math.abs(t) > 0.6 * m && t * side > 0 && Math.abs(side) > 0.3 && Math.abs(w.r - R) < 0.55) { lean = { c: i, dir: Math.sign(t), t: held?.c === i && held.dir === Math.sign(t) ? held.t + dt : 0 }; r = w.r + (R - w.r) * Math.min(1, 8 * dt); a = A - lean.dir * POST / R; }          // and it brings you square behind it
      else if (d < POST) { const k = POST / (d || 1), X = Math.cos(A) * R + x * k, Z = Math.sin(A) * R + z * k; r = Math.hypot(X, Z); a = Math.atan2(Z, X); }
    });
    if (r !== r9 || a !== a9) put(q, p.pos, r, a); w.r = r; w.a = a; const g = floorOf(q, r), moved = g !== w.f; w.f = g; if (lean?.t > 0.12 && !q.drive) /* brushing past it is not leaning on it */ start(q, lean.c, lean.dir); if (!q.drive) { place(q); if (moved || q.fresh) { q.fresh = false; look(q); } }
    if (q.hall.lamp === undefined && g === F.length - 1 && r < F[g].r1 - SKIN) finish(q); q.idle += dt; if (q.idle > (q.told ? 14 : HINT[G.state.difficulty] || HINT.normal) && !q.drive && !q.open) { q.idle = 0; hint(q); }
  }
  function start(q, c, dir) { q.drive = { c, dir, k: 0, v: 0.25 }; q.idle = Math.max(0, q.idle - 5); glow = Math.min(glow, 0.4); sfx('capstan'); say(q, 'push', { cap: c, dir }); }
  /** What next? Shown on the floor; whoever is with you may say it as well. cap -1: nothing more to turn, walk on. */
  function hint(q) {
    const way = solve(q.hall, q.s), n = way?.[0], F = q.hall.floors.length - 1; q.told++; q.tip = n ? { c: n.cap, dir: n.dir } : null; if (!n) { G.bus.emit('ring:hint', { id: q.id, cap: -1, dir: 0, x: q.at[0], z: q.at[2] }); return; } const A = capA(q, n.cap), R = capR(q.hall.floors[q.hall.caps[n.cap].on]); void F; G.bus.emit('ring:hint', { id: q.id, cap: n.cap, dir: n.dir, x: q.at[0] + Math.cos(A) * R, z: q.at[2] + Math.sin(A) * R });
    if (!arrow) { const s = new THREE.Shape([[0, 0.62], [0.46, 0.08], [0.18, 0.08], [0.18, -0.5], [-0.18, -0.5], [-0.18, 0.08], [-0.46, 0.08]].map(([x, y]) => new THREE.Vector2(x, y))); arrow = new THREE.Mesh(new THREE.ShapeGeometry(s).rotateX(-Math.PI / 2).rotateY(Math.PI), new THREE.MeshBasicMaterial({ color: 0xffd27a, transparent: true, depthWrite: false })); arrow.renderOrder = 3; W.group.add(arrow); } arrow.on = q; glow = 8;
  }
  function finish(q) { if (q.open) return; (G.here.turned ||= []).push(q.id); q.open = 0.001; glow = 0; lean = null; sfx('ring_done'); G.setFlag?.('turned'); G.bus.emit('ring:done', { id: q.id, opens: q.opens }); }

  return {
    get on() { return cur && !cur.open ? cur.id : null; }, get state() { return cur?.s; }, get busy() { return !!cur?.drive; }, get leaning() { return !!lean; }, done: isDone, ride, hold, /** Still a puzzle: no place for wild omens to walk about. */ bare: (x, y, z) => halls.some((q) => !q.open && inside(q, { x, y, z })),
    /** Where the lens should be: high, on the far side of you from the middle, so that up on the stick is always in, and left and right go round. null: anywhere. */ lens(p) { const q = cur; if (!q || q.open) return null; const [r, a] = polar(q, p); return { yaw: Math.PI / 2 - a, sure: clamp((r - 0.8) / 1.6) }; },
    near(p) { const q = cur; if (!q || q.open || q.drive) return null; let best = null, d = 1.7; q.hall.caps.forEach((c, i) => { const A = capA(q, i), R = capR(q.hall.floors[c.on]), x = q.at[0] + Math.cos(A) * R, z = q.at[2] + Math.sin(A) * R, e = Math.hypot(x - p.x, z - p.z); if (c.on === q.was?.f && e < d) { d = e; best = { q, c: i, x, z }; } }); return best; },
    /** By the button: once, away from you. */ push(o, p, yaw = 0) { const A = capA(o.q, o.c), [, a] = polar(o.q, p), s = wrap(A - a) * capR(o.q.hall.floors[o.q.hall.caps[o.c].on]); start(o.q, o.c, Math.abs(s) > 0.2 ? Math.sign(s) : Math.sign(-Math.sin(A) * Math.sin(yaw) + Math.cos(A) * Math.cos(yaw)) || 1); },
    update(dt) {
      if (G.world !== W) attach(); for (const q of halls) { if (q.drive && q !== cur) turn(q, dt, 0); if (q.open > 0 && q.open < 1) { q.open = Math.min(1, q.open + dt / 2.6); q.draw.open?.(q.open * q.open * (3 - 2 * q.open)); } }
      if (arrow) { glow -= dt; const q = arrow.on, t = q.tip; arrow.visible = glow > 0 && !!t && !q.open; if (arrow.visible) { const c = q.hall.caps[t.c], A = capA(q, t.c) - t.dir * 1.25 / capR(q.hall.floors[c.on]), R = capR(q.hall.floors[c.on]); arrow.position.set(q.at[0] + Math.cos(A) * R, q.at[1] + 0.08, q.at[2] + Math.sin(A) * R); arrow.rotation.y = Math.atan2(-Math.sin(A) * t.dir, Math.cos(A) * t.dir); arrow.material.opacity = Math.min(1, glow) * (0.65 + 0.35 * Math.sin(glow * 5)); } }
    }, forget() { W = cur = lean = arrow = null; halls = []; },
  };
}
