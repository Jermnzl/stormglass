// The Holds of the Grand Dutiful: rooms in a wreck that you fill with water or empty. Wet, you float up to the ledges and swim through the hatches; dry, lamps burn and crates lie still. A door opens only while the water stands alike on both its sides.
// The rules, pure, so that a test can try everything (tests/holds.test.mjs). A hold is a row of HOLDS in js/downwater/holds.js (data only):
//   rooms [{ id, c, r, wet }] columns from the left, storeys from the bottom     ledges [spot]     doors [{ a, b, x }]     wheels [{ spot, turns: [room, ...], x }]     crates [{ room, by: ledge } | { room, on: spot of a wheel }]     lamps [room]     exit: a spot in the last room
//   a spot is a room and a place in it: 'a0' on the floor, 'aL' 'aR' the ledge on its left or right. You come in at a0.
//   you can always drop from a ledge; you get up on one in the wet, or in the dry from a crate beside it. A hatch (a door between storeys): down whenever it is open, up only in the wet. A crate on a wheel has to float off it first.
//   the last door is a door like the others, with the dry on its far side: it opens while the last room is dry and every lamp burns.
//   begin(hold) -> state { wet: [bool per room], at: spot }     turn(hold, state, wheel) and pass(hold, state, door) -> state | null if you cannot     done(hold, state)     solve(hold, state) -> [{ wheel } | { door } | { exit: true }] | null     explore(hold)     Nothing you do can shut you in: no bell is needed.
// pieces(id) says what to build, in one plane like a ship sawn open, x to the right from the middle of its floor, y up, z towards the lens (d half its depth). The lens looks on from +z, so there is NO front wall to draw, and 16 m in front of it must be free:
//   { x0, x1, h, d, start, end (where you come in and go out: { x, y }), rooms [{ id, x0, x1, y0, y1, wet, lamp? }], lobbies [{ x0, x1, y0 }] (dry; first and last), walls [{ x0, x1, y0, y1 }], floors, ledges [{ x0, x1, y0, y1, room }], stacks [{ x0, x1, y0, y1 }] (what fills the place under a ledge with a crate beside it: casks, or what you like), doors [{ kind: 'in' | 'out' | 'door' | 'hatch', x0, x1, y0, y1 }] (first `in`, then `out`, then those of the data in their order),
//     crates [{ room, x0, x1, h }] (they lie on its floor and float up under its ceiling), wheels [{ x, y, turns, hue: 0.., pipes: [{ room, pts: [[x, y], ...] }] }] (on the back wall; hue: one colour AND one pattern for each wheel), lamps [{ room, x, y }] }
// createHolds(G), G.holds: everything while you play. on (id | null: which one you are in, while it is a puzzle), wet(id, room) -> bool, level(id, room) 0..1, done(id), state, near(pos) the wheel in reach, turn(it), dryAt(x, y, z) -> true | false | null (none of ours), lens(pos), bare(x, y, z), go(id, end) takes you there through the dark
//   bus: 'hold:water' { id, room, wet } for every room a wheel changes, at once; it takes SECS to fill     'hold:door' { id, door, open } (index into pieces(id).doors)     'hold:lamp' { id, room, on }     'hold:still' { id }     'hold:hint' { id, do: 'wheel' | 'door' | 'exit', i, x, y, z }     'hold:done' { id, opens } the first time you walk out through the last door
//   It opens the gate `opens` by itself, and takes you from hold to hold through the dark: walk on to the end of the last room. Down the hatch (points.hatch) once the gate 'hold1' is open. Whoever leaves one half done finds it as it was in the beginning; one that is done stands open and full of water, and you simply swim through. Done: G.here.holds, a list of ids.
// The land: layout.HOLDS { id: { at: [x, y, z] } } (the middle of its floor) and world.phys is all it needs: solids, water, dryAt and points[id] are laid here. world.holds = [{ id, at, opens, draw }] if it has pictures: draw = { water(room, k), door(i, k), wheel(i, turns), crate(i, k), lamp(room, k) }, called when something changes, k 0..1; what has no draw is drawn here, plainly. world.setHoldWater(id, room, k) is called as well.
import * as THREE from 'three';
import { HOLDS } from '../downwater/holds.js';

/* ---------------------------------------------------------------- the rules */
const roomOf = (s) => s.slice(0, -1), high = (s) => s.at(-1) !== '0', index = (h, id) => h.rooms.findIndex((r) => r.id === id), wetAt = (h, st, s) => st.wet[index(h, roomOf(s))];
export const isHatch = (h, d) => h.rooms[index(h, roomOf(d.a))].c === h.rooms[index(h, roomOf(d.b))].c;
export const begin = (h) => ({ wet: h.rooms.map((r) => r.wet), at: 'a0' });
/** Can you get to that spot without leaving the room? */
export const reach = (h, st, s) => s === st.at || (roomOf(s) === roomOf(st.at) && (!high(s) || wetAt(h, st, s) || !!h.crates?.some((c) => c.by === s)));
/** Is there a crate lying on it? */
export const buried = (h, st, i) => !!h.crates?.some((c) => c.on === h.wheels[i].spot) && !wetAt(h, st, h.wheels[i].spot);
export const alike = (h, st, d) => wetAt(h, st, d.a) === wetAt(h, st, d.b);
export const way = (h, st) => !st.wet[index(h, roomOf(h.exit))] && h.lamps.every((r) => !st.wet[index(h, r)]);
export const done = (h, st) => way(h, st) && reach(h, st, h.exit);
export function turn(h, st, i) { const w = h.wheels[i]; if (!reach(h, st, w.spot) || buried(h, st, i)) return null; return { wet: st.wet.map((v, k) => (w.turns.includes(h.rooms[k].id) ? !v : v)), at: w.spot }; }
export function pass(h, st, i) { const d = h.doors[i], down = roomOf(d.a) === roomOf(st.at), from = down ? d.a : d.b; if (roomOf(from) !== roomOf(st.at) || !reach(h, st, from) || !alike(h, st, d) || (isHatch(h, d) && !down && !wetAt(h, st, from))) return null; return { wet: st.wet, at: down ? d.b : d.a }; }
const key = (st) => st.wet.map(Number).join('') + st.at;
/** Every state there is from here, in the order of how many moves it takes. */
export function explore(h, from = begin(h)) {
  const seen = new Set([key(from)]), all = [{ st: from, n: 0, back: null }]; const add = (q, st, how) => { if (st && !seen.has(key(st))) { seen.add(key(st)); all.push({ st, n: q.n + 1, back: q, how }); } };
  for (const q of all) { if (done(h, q.st)) { q.done = true; continue; } h.wheels.forEach((_, i) => add(q, turn(h, q.st, i), { wheel: i })); h.doors.forEach((_, i) => add(q, pass(h, q.st, i), { door: i })); } return all;
}
/** The shortest way from here; null: there is none. */
export function solve(h, from = begin(h)) { let q = explore(h, from).find((o) => o.done); if (!q) return null; const out = [{ exit: true }]; for (; q.back; q = q.back) out.unshift(q.how); return out; }

/* ---------------------------------------------------------------- how big it is. Metres */
export const SIZE = { w: 8, h: 4.6, pitch: 5, d: 2.2, wall: 0.4, ledge: 2.6, deep: 2.3, thick: 0.35, crate: [1.6, 1.1], gate: 2.05, hatch: 1.8, lobby: [4, 5.4] }, SECS = 1.6;
const S = SIZE, made = {};
export function pieces(id) {
  if (made[id]) return made[id]; const h = HOLDS[id], cols = Math.max(...h.rooms.map((r) => r.c)) + 1, rows = Math.max(...h.rooms.map((r) => r.r)) + 1, X = -(cols * S.w) / 2, t = S.wall / 2, sill = (s) => (high(s) ? S.ledge : 0);
  const rooms = h.rooms.map((r) => ({ id: r.id, x0: X + r.c * S.w, x1: X + (r.c + 1) * S.w, y0: r.r * S.pitch, y1: r.r * S.pitch + S.h, wet: r.wet, ...(h.lamps.includes(r.id) && { lamp: true }) })), of = (s) => rooms[index(h, roomOf(s))];
  /** Where a spot is, in the plane. */
  const spot = (s, x) => { const r = of(s), p = s.at(-1); return { x: x !== undefined ? r.x0 + x : p === 'L' ? r.x0 + S.deep / 2 : p === 'R' ? r.x1 - S.deep / 2 : (r.x0 + r.x1) / 2, y: r.y0 + sill(s) }; };
  const upright = (kind, x, y) => ({ kind, x0: x - t, x1: x + t, y0: y, y1: y + (y % S.pitch > 1 ? S.h - S.ledge : S.gate) }), out = of(h.exit), end = out.y0 + sill(h.exit), last = rooms.reduce((a, r) => Math.max(a, r.x1), 0);
  const doors = [upright('in', X, 0), upright('out', last, end), ...h.doors.map((d) => { if (!isHatch(h, d)) return upright('door', of(d.a).x1 === of(d.b).x0 ? of(d.a).x1 : of(d.a).x0, of(d.a).y0 + sill(d.a)); const r = of(d.a), x = r.x0 + (d.x ?? S.w / 2); return { kind: 'hatch', x0: x - S.hatch / 2, x1: x + S.hatch / 2, y0: r.y0 - (S.pitch - S.h), y1: r.y0 }; })];
  const walls = [], floors = []; for (let c = 0; c <= cols; c++) for (let r = 0; r < rows; r++) { const x = X + c * S.w, y0 = r * S.pitch, y1 = y0 + S.pitch, d = doors.find((q) => q.kind !== 'hatch' && Math.abs((q.x0 + q.x1) / 2 - x) < 0.01 && q.y0 >= y0 && q.y0 < y1); if (!d) walls.push({ x0: x - t, x1: x + t, y0, y1 }); else { if (d.y0 > y0) walls.push({ x0: x - t, x1: x + t, y0, y1: d.y0 }); walls.push({ x0: x - t, x1: x + t, y0: d.y1, y1 }); } }
  for (let r = 1; r <= rows; r++) for (let c = 0; c < cols; c++) { const x0 = X + c * S.w, x1 = x0 + S.w, y1 = r * S.pitch, y0 = y1 - (S.pitch - S.h), d = doors.find((q) => q.kind === 'hatch' && q.y1 === y1 && q.x0 >= x0 && q.x1 <= x1); if (d) floors.push({ x0, x1: d.x0, y0, y1 }, { x0: d.x1, x1, y0, y1 }); else floors.push({ x0, x1, y0, y1 }); }
  const lobbies = [{ x0: X - S.lobby[0], x1: X, y0: 0 }, { x0: last, x1: last + S.lobby[1], y0: end }], ledges = h.ledges.map((s) => { const r = of(s), l = s.at(-1) === 'L'; return { room: roomOf(s), x0: l ? r.x0 : r.x1 - S.deep, x1: l ? r.x0 + S.deep : r.x1, y0: r.y0 + S.ledge - S.thick, y1: r.y0 + S.ledge }; });
  const crates = (h.crates || []).map((c) => { const r = rooms[index(h, c.room)], w = S.crate[0], x = c.on ? spot(c.on, h.wheels.find((q) => q.spot === c.on)?.x).x - w / 2 : c.by.at(-1) === 'R' ? r.x1 - S.deep - w : r.x0 + S.deep; return { room: c.room, x0: x, x1: x + w, y0: r.y0, h: S.crate[1] }; });
  const stacks = (h.crates || []).filter((c) => c.by).map((c) => { const l = ledges[h.ledges.indexOf(c.by)]; return { x0: l.x0, x1: l.x1, y0: l.y1 - S.ledge, y1: l.y0 }; });      // nobody slips in behind the crate
  const wheels = h.wheels.map((w, i) => { const p = spot(w.spot, w.x), y = p.y + 1.15; return { ...p, y: p.y, hub: y, turns: w.turns, hue: i, pipes: w.turns.map((id2) => { const r = rooms[index(h, id2)], tx = (r.x0 + r.x1) / 2 + (i - 1.5) * 0.7, top = p.y - (p.y % S.pitch) + S.h - 0.35 - i * 0.22; return { room: id2, pts: r.x0 <= p.x && p.x <= r.x1 && Math.abs(r.y0 - (p.y - (p.y % S.pitch))) < 0.1 ? [[p.x, y], [p.x, top], [tx, top], [tx, top - 0.5]] : [[p.x, y], [p.x, top], [tx, top], [tx, r.y0 + S.h - 0.35 - i * 0.22], [tx, r.y0 + S.h - 0.85 - i * 0.22]] }; }) }; });
  return (made[id] = { id, x0: lobbies[0].x0, x1: lobbies[1].x1, h: rows * S.pitch, d: S.d, start: { x: lobbies[0].x0 + 1.5, y: 0 }, end: { x: lobbies[1].x1 - 2.2, y: end }, rooms, lobbies, walls, floors, ledges, stacks, doors, crates, wheels, lamps: h.lamps.map((r) => { const q = rooms[index(h, r)]; return { room: r, x: (q.x0 + q.x1) / 2, y: q.y1 - 1 }; }), spot });
}
/** Everything you can bump into, as boxes of the land's physics. Doors and crates come and go: their handles are returned. */
export function laySolids(phys, id, at) {
  const P = pieces(id), [ax, ay, az] = at, box = (q, more) => phys.box({ x: ax + (q.x0 + q.x1) / 2, hx: (q.x1 - q.x0) / 2, z: az, hz: P.d, y0: ay + q.y0, y1: ay + q.y1, surface: 'wood', ...more }), hole = { x0: P.x0, x1: P.x1 };
  box({ ...hole, y0: -1, y1: 0 }); for (const s of [-1, 1]) box({ ...hole, y0: -1, y1: P.h + 1 }, { z: az + s * (P.d + 0.3), hz: 0.3, sharp: true }); for (const q of [...P.walls, ...P.floors, ...P.ledges.map((l) => ({ ...l, y0: P.stacks.find((k) => k.x0 === l.x0 && k.y1 === l.y0)?.y0 ?? l.y0 })) /* in one piece with what stands under it: no edge to bump your head on */]) box(q);
  for (const [i, l] of P.lobbies.entries()) { const x = i ? l.x1 : l.x0; box({ x0: x - 0.2, x1: x + 0.2, y0: 0, y1: P.h }); if (l.y0 > 0) box({ ...l, y0: 0, y1: l.y0 }); box({ ...l, y0: l.y0 + S.h, y1: l.y0 + S.h + 0.4 }); }
  return { doors: P.doors.map((d) => box(d)), crates: P.crates.map((c) => box({ ...c, y1: c.y0 + c.h })) };
}

/* ---------------------------------------------------------------- while you play */
const REACH = 1.25, HINT = { story: 20, normal: 45, hard: 80 }, NEXT = { hold1: 'hold2', hold2: 'hold3', hold3: 'strongroom' }, HUES = [0xe8694e, 0x3fb8c8, 0xf0b83e, 0x8a6ad8], ease = (k) => k * k * (3 - 2 * k), clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export function createHolds(G) {
  let W = null, list = [], cur = null, arrow = null, glow = 0, tip = null, lean = 0, going = false; const sfx = (id, o) => G.audio?.sfx?.(id, o || {}), say = (what, q, o) => G.bus.emit('hold:' + what, { id: q.id, ...o }), isDone = (id) => (G.here.holds || []).includes(id);
  function attach() {
    W = G.world; cur = null; arrow = null; tip = null; const from = W?.holds || Object.entries(W?.layout?.HOLDS || {}).filter(([id]) => HOLDS[id]).map(([id, o]) => ({ id, at: o.at }));
    list = from.filter((o) => HOLDS[o.id]).map((o) => { const h = HOLDS[o.id], P = pieces(o.id), q = { id: o.id, at: o.at, opens: o.opens ?? NEXT[o.id], h, P, st: begin(h), k: [], to: [], doors: P.doors.map(() => ({ open: false, k: 0 })), lamps: h.lamps.map(() => false), turned: h.wheels.map(() => 0), idle: 0, told: 0, out: 0, free: false, solids: ((W.holdSolids ||= {})[o.id] ||= W.phys ? laySolids(W.phys, o.id, o.at) : null) }; q.draw = o.draw || plain(q); reset(q, isDone(o.id));
      const s = W.points?.[o.id]; if (s) { s.x = q.at[0] + P.start.x; s.y = q.at[1]; s.z = q.at[2]; s.ry = Math.PI / 2; } return q; });
    if (list.length && !W.holdsAir) { W.holdsAir = W.dryAt || (() => false); W.dryAt = (x, y, z) => api.dryAt(x, y, z) ?? W.holdsAir(x, y, z); }      // one answer for everybody who asks the land
  }
  /** As it was in the beginning; free: done, and somebody has been out of it since: every door open, water everywhere, so that you can swim through both ways. */
  function reset(q, free) { q.free = free; q.st = begin(q.h); if (free) q.st.wet = q.st.wet.map(() => true); q.k = q.st.wet.map(Number); q.to = [...q.k]; q.touched = false; q.idle = 0; q.still = true; q.k.forEach((k, i) => flood(q, i)); q.doors.forEach((d, i) => { d.open = opens(q, i); d.k = d.open ? 1 : 0; shut(q, i); q.draw.door?.(i, d.k); }); q.h.lamps.forEach((r, i) => { q.lamps[i] = !free && !q.st.wet[index(q.h, r)]; q.draw.lamp?.(r, q.lamps[i] ? 1 : 0); }); }
  const opens = (q, i) => (q.free ? true : i === 0 ? !q.st.wet[0] : i === 1 ? way(q.h, q.st) : alike(q.h, q.st, q.h.doors[i - 2]));
  const shut = (q, i) => { const c = q.solids?.doors[i]; if (c) c.on = !(q.doors[i].k > 0.4); };
  /** The water in room i stands at k: it shows, and what floats goes with it. */
  function flood(q, i) { const k = ease(q.k[i]), id = q.h.rooms[i].id; q.draw.water?.(id, k); W.setHoldWater?.(q.id, id, k); (q.h.crates || []).forEach((c, j) => { if (c.room !== id) return; q.draw.crate?.(j, k); const s = q.solids?.crates[j]; if (s) s.on = q.k[i] <= 0; }); }
  const local = (q, p) => [p.x - q.at[0], p.y - q.at[1], p.z - q.at[2]], inside = (q, p) => { const [x, y, z] = local(q, p); return x > q.P.x0 - 0.5 && x < q.P.x1 + 0.5 && y > -1 && y < q.P.h && Math.abs(z) < q.P.d + 0.6; };
  const place = (q, end) => { const e = end ? q.P.end : q.P.start; return { x: q.at[0] + e.x, y: q.at[1] + e.y, z: q.at[2] }; };
  /** Which spot of the rules you are at. null: in one of the lobbies. */
  function spotOf(q, p) { const [x, y] = local(q, p), i = q.P.rooms.findIndex((r) => x > r.x0 && x < r.x1 && y > r.y0 - 0.3 && y < r.y0 + S.pitch - 0.3); if (i < 0) return null; const r = q.P.rooms[i], l = q.P.ledges.find((o) => o.room === r.id && x > o.x0 - 0.3 && x < o.x1 + 0.3 && y > o.y1 - 0.4); return r.id + (l ? (l.x0 === r.x0 ? 'L' : 'R') : '0'); }
  function spin(q, i) {
    if (!q.still || q.free) return false; const w = q.h.wheels[i]; q.st = { ...q.st, wet: q.st.wet.map((v, k) => (w.turns.includes(q.h.rooms[k].id) ? !v : v)) }; q.still = false; q.touched = true; q.idle = 0; glow = 0; lean = -0.8; q.spin = { i, k: 0, from: q.turned[i] }; sfx('wheel_turn'); let up = false;
    for (const r of w.turns) { const k = index(q.h, r); q.to[k] = q.st.wet[k] ? 1 : 0; up ||= !!q.to[k]; const l = q.h.lamps.indexOf(r); if (l >= 0 && q.to[k] && q.lamps[l]) { q.lamps[l] = false; q.draw.lamp?.(r, 0); say('lamp', q, { room: r, on: false }); } say('water', q, { room: r, wet: q.st.wet[k] }); } sfx(up ? 'water_up' : 'water_down'); q.doors.forEach((d, j) => { if (d.open && !opens(q, j)) { d.open = false; say('door', q, { door: j, open: false }); sfx('door_shut', { vol: 0.6 }); } }); return true;
  }
  /** The water has come to rest: doors that may open do, lamps in the dry catch. */
  function settle(q) { q.still = true; say('still', q); q.doors.forEach((d, j) => { if (!d.open && opens(q, j)) { d.open = true; say('door', q, { door: j, open: true }); sfx('door_open', { vol: 0.8 }); } }); q.h.lamps.forEach((r, l) => { if (!q.lamps[l] && !q.st.wet[index(q.h, r)]) { q.lamps[l] = true; q.draw.lamp?.(r, 1); say('lamp', q, { room: r, on: true }); sfx('ring_light', { n: q.lamps.filter(Boolean).length }); } }); }
  function hint(q, p) {
    const at = spotOf(q, p); if (at) q.st = { ...q.st, at }; const n = at || local(q, p)[0] < 0 ? solve(q.h, q.st)?.[0] : { exit: true }; if (!n) return; q.told++; const w = n.wheel !== undefined && q.P.wheels[n.wheel], d = n.door !== undefined ? q.P.doors[n.door + 2] : n.exit ? q.P.doors[1] : null, x = q.at[0] + (w ? w.x : (d.x0 + d.x1) / 2), y = q.at[1] + (w ? w.hub + 0.9 : d.kind === 'hatch' ? d.y1 + 0.8 : d.y1 + 0.1), z = q.at[2] - (w ? S.d - 0.4 : 0); tip = { x, y, z }; glow = 9; say('hint', q, { do: w ? 'wheel' : d.kind === 'out' ? 'exit' : 'door', i: w ? n.wheel : n.door ?? 1, x, y, z });
    if (!arrow && typeof document !== 'undefined') { arrow = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.5, 4).rotateX(Math.PI), new THREE.MeshBasicMaterial({ color: 0xffd27a, transparent: true, depthWrite: false, fog: false })); arrow.renderOrder = 8; W.group.add(arrow); }
  }
  /** From one place to another through the dark. */
  async function carry(p, yaw) { if (going) return; const was = cur; going = G.busy = true; await G.ui?.fade?.(1, 0.3); G.movePlayer(p, yaw); W?.update?.(0.01, G.camera, p); cur = null; if (was) reset(was, isDone(was.id)); await G.ui?.fade?.(0, 0.45); G.busy = going = false; }

  const api = {
    get on() { return cur && !cur.free ? cur.id : null; }, get state() { return cur?.st; }, get still() { return !cur || cur.still; }, done: isDone, SECS,
    wet: (id, room) => { if (G.world !== W) attach(); const q = list.find((o) => o.id === id); return !!q && q.st.wet[index(q.h, room)]; }, level: (id, room) => { const q = list.find((o) => o.id === id); return q ? ease(q.k[index(q.h, room)]) : 0; },
    dryAt(x, y, z) {
      if (G.world !== W) attach(); for (const q of list) { const lx = x - q.at[0], ly = y - q.at[1], lz = z - q.at[2]; if (lx < q.P.x0 - 0.5 || lx > q.P.x1 + 0.5 || ly < -1 || ly > q.P.h + 1 || Math.abs(lz) > S.d + 0.7) continue; const i = q.P.rooms.findIndex((r) => lx >= r.x0 && lx <= r.x1 && ly >= r.y0 - 1 && ly < r.y0 + S.pitch); if (i < 0) return true; return q.to[i] ? ly - q.P.rooms[i].y0 > ease(q.k[i]) * S.pitch : q.k[i] <= 0; } return null;      // running out it counts as water until the last of it is gone: nobody falls after it and splashes in again
    },
    /** Still a puzzle: no place for wild omens to walk about. */ bare: (x, y, z) => list.some((q) => !q.free && inside(q, { x, y, z })),
    /** The lens stands in front of the ship's side that is not there, and looks straight in. */ lens: (p) => { const q = cur; if (!q) return null; const [x, y] = local(q, p), tall = q.P.h > S.pitch, slim = (G.camera?.aspect ?? 1.8) < 1, m = Math.min(slim ? 3 : 7, (q.P.x1 - q.P.x0) / 2); return { yaw: 0, pitch: 0.1, far: (tall ? 1.95 : 1.65) * (slim ? 1.3 : 1), x: q.at[0] + clamp(x, q.P.x0 + m, q.P.x1 - m), y: q.at[1] + (tall ? clamp(y + 1.2, 2.8, q.P.h - 3) : 2.1) }; },
    near(p) { const q = cur; if (!q || q.free || !q.still) return null; const [x, y] = local(q, p); let best = null, least = REACH; q.P.wheels.forEach((w, i) => { const d = Math.abs(w.x - x); if (d < least && y > w.y - 0.6 && y < w.y + 1.5 && !buried(q.h, q.st, i)) { least = d; best = { q, i, x: q.at[0] + w.x, y: q.at[1] + w.y, z: q.at[2] - S.d }; } }); return best; },
    turn: (it) => spin(it.q, it.i), go: (id, end) => { const q = list.find((o) => o.id === id); return q ? carry(place(q, end), end ? -Math.PI / 2 : Math.PI / 2) : Promise.resolve(); },
    update(dt) {
      if (G.world !== W) attach(); if (!list.length) return; const me = G.player, p = me?.pos, q = p && !going ? list.find((o) => inside(o, p)) || null : cur, busy = !!(G.busy || G.story?.busy);
      if (q !== cur) { cur = q; lean = 0; if (q) { q.out = 0; q.idle = 0; if (!q.free && p.x > q.at[0] + q.P.lobbies[0].x1 && !(isDone(q.id) && p.x > q.at[0] + q.P.lobbies[1].x0)) { const s = place(q); me.place(new THREE.Vector3(s.x, s.y + 0.02, s.z), Math.PI / 2); G.cam?.snap?.(me); } } }      // nobody knows how they got in the middle of it (a journey taken up again): back to the door
      for (const o of list) {
        if (o !== cur && !o.free && (o.touched || isDone(o.id)) && !going && (o.out += dt) > 1) reset(o, isDone(o.id)); if (o.opens && isDone(o.id) && W.gateOpen && !W.gateOpen(o.opens)) W.setGate(o.opens, true);
        if (o.spin) { const s = o.spin; s.k = Math.min(1, s.k + dt / 0.9); o.turned[s.i] = s.from + ease(s.k); o.draw.wheel?.(s.i, o.turned[s.i]); if (s.k >= 1) o.spin = null; }
        if (!o.still) { let all = true; o.k.forEach((k, i) => { if (k === o.to[i]) return; o.k[i] = o.to[i] > k ? Math.min(1, k + dt / SECS) : Math.max(0, k - dt / SECS); if (o.k[i] !== o.to[i]) all = false; flood(o, i); }); if (all) settle(o); }
        o.doors.forEach((d, i) => { const to = d.open ? 1 : 0; if (d.k === to) return; const D = o.P.doors[i], [x, y] = p ? local(o, p) : [99, 99]; if (!to && x > D.x0 - 0.45 && x < D.x1 + 0.45 && y > D.y0 - 1.7 && y < D.y1) return; /* nobody is shut in a door */ d.k = to ? Math.min(1, d.k + dt / 0.45) : Math.max(0, d.k - dt / 0.3); shut(o, i); o.draw.door?.(i, ease(d.k)); });
      }
      if (!busy && !going && p && !cur && W.points?.hatch && list[0].id === 'hold1' && W.gateOpen?.('hold1')) { const c = W.layout?.HATCH || W.points.hatch; if ((c.x - p.x) ** 2 + (c.z - p.z) ** 2 < 1.4 && p.y < c.y + 0.6 && p.y > c.y - 4) api.go('hold1'); }
      if (cur && p && !busy && !going) {
        const [x] = local(cur, p), L = cur.P.lobbies; if (x > L[1].x0 + 0.7 && !isDone(cur.id)) { (G.here.holds ||= []).push(cur.id); glow = 0; sfx('ring_done'); say('done', cur, { opens: cur.opens }); G.setFlag?.('holds'); }
        else if (x > L[1].x1 - 1.1) { const n = list.find((o) => o.id === cur.opens), s = W.points?.[cur.opens]; if (n) api.go(n.id); else if (s) carry(s, s.ry || 0); }
        else if (x < L[0].x0 + 0.75) { const n = list.find((o) => o.opens === cur.id), s = W.points?.hatch; if (n) api.go(n.id, true); else if (s) carry(s, s.ry || 0); }
        if (p.y - cur.at[1] > 0.05 && me.vel.y > 0 && me.deep?.here) { const [lx, ly] = local(cur, p), l = cur.P.ledges.find((o) => lx > o.x0 - 0.6 && lx < o.x1 + 0.6 && ly < o.y0 - 0.9 && ly > o.y1 - S.ledge); if (l) me.vel.x = 3.6 * (l.x0 === cur.P.rooms.find((r) => r.id === l.room).x0 ? 1 : -1); }      // jumped under a ledge: the water carries you out from under it, and up you go
        const w = api.near(p), m = G.input?.move; lean = w && m && m.y > 0.6 && Math.abs(m.x) < 0.5 && Math.abs(w.x - p.x) < 0.8 ? lean + dt : Math.min(0, lean + dt); if (lean > 0.22) { me.face?.(w); api.turn(w); }      // walk against a wheel, and it goes round
        cur.idle += dt; if (!cur.free && !isDone(cur.id) && cur.still && cur.idle > (cur.told ? 16 : HINT[G.state.difficulty] || HINT.normal)) { cur.idle = 0; hint(cur, p); }
      }
      if (arrow) { glow -= dt; arrow.visible = glow > 0 && !!tip; if (arrow.visible) { arrow.position.set(tip.x, tip.y + 0.12 * Math.sin(glow * 5), tip.z); arrow.rotation.y = glow * 2; arrow.material.opacity = clamp(glow); } }
    }, forget() { W = cur = arrow = tip = null; list = []; },
  };

  /** Whatever the land has not made itself: boxes, and water you can see through. */
  function plain(q) {
    if (typeof document === 'undefined') return {}; const P = q.P, g = new THREE.Group(), mat = (color, o) => new THREE.MeshToonMaterial({ color, ...o }), box = (b, m, z = 0, d = S.d * 2) => { const o = new THREE.Mesh(new THREE.BoxGeometry(b.x1 - b.x0, b.y1 - b.y0, d), m); o.position.set((b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2, z); g.add(o); return o; }; g.position.set(...q.at); g.name = 'hold'; W.group.add(g);
    const iron = mat(0x5a6478), wood = mat(0x9a7450), brass = mat(0xd8a03c), back = mat(0x3a4a5e); box({ x0: P.x0, x1: P.x1, y0: -0.6, y1: 0 }, iron); box({ x0: P.x0, x1: P.x1, y0: 0, y1: P.h }, back, -S.d - 0.15, 0.3); for (const w of [...P.walls, ...P.floors]) box(w, iron); for (const l of [...P.ledges, ...P.stacks]) box(l, wood); if (P.lobbies[1].y0) box({ ...P.lobbies[1], y0: 0, y1: P.lobbies[1].y0 }, iron);
    const water = Object.fromEntries(P.rooms.map((r) => { const m = new THREE.Mesh(new THREE.BoxGeometry(r.x1 - r.x0 - S.wall, 1, S.d * 2 - 0.1).translate(0, 0.5, 0), new THREE.MeshBasicMaterial({ color: 0x3fb8d0, transparent: true, opacity: 0.32, depthWrite: false })); m.position.set((r.x0 + r.x1) / 2, r.y0, 0); m.renderOrder = 6; g.add(m); return [r.id, m]; }));
    const doors = P.doors.map((d) => box(d, brass)), y0 = doors.map((o) => o.position.y), crates = P.crates.map((c) => box({ ...c, y1: c.y0 + c.h }, wood, 0, S.d * 1.7)), lamps = Object.fromEntries(P.lamps.map((l) => { const o = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 9), new THREE.MeshBasicMaterial({ color: 0x4a4a50 })); o.position.set(l.x, l.y, -S.d + 0.5); g.add(o); return [l.room, o]; }));
    const wheels = P.wheels.map((w) => { const m = mat(HUES[w.hue]), o = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.07, 8, 20), m), s = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.08, 0.08), m); o.add(s, s.clone()); o.children[1].rotation.z = Math.PI / 2; o.position.set(w.x, w.hub, -S.d + 0.25); g.add(o); for (const pipe of w.pipes) for (let i = 1; i < pipe.pts.length; i++) { const [a, b] = pipe.pts[i - 1], [c, d] = pipe.pts[i]; box({ x0: Math.min(a, c) - 0.05, x1: Math.max(a, c) + 0.05, y0: Math.min(b, d) - 0.05, y1: Math.max(b, d) + 0.05 }, m, -S.d + 0.1, 0.1); } return o; });
    return { water(r, k) { water[r].visible = k > 0.002; water[r].scale.y = Math.max(0.001, k * S.h); }, door(i, k) { const d = P.doors[i]; if (d.kind === 'hatch') { doors[i].scale.x = Math.max(0.02, 1 - k); } else { doors[i].scale.y = Math.max(0.04, 1 - k); doors[i].position.y = y0[i] + k * (d.y1 - d.y0) / 2; } }, wheel(i, n) { wheels[i].rotation.z = -n * Math.PI * 2; }, crate(i, k) { const c = P.crates[i]; crates[i].position.y = c.y0 + c.h / 2 + k * (S.h - c.h - 0.05); }, lamp(r, k) { lamps[r].material.color.setHex(k ? 0xffe28a : 0x4a4a50); } };
  }
  return api;
}
