// The storm kite: real flying, over the nothing between the islands of the Eye. It opens where the cloak does, on the second jump, once Isk has taught you (flag hkite) and wherever there are roads of wind (world.winds).
//   the stick, one thumb: left and right turn; forward dives, and height becomes speed; back pulls up, and speed becomes height. Let go and it glides a long way by itself. It never falls out of the sky: too slow, and it only settles its nose and sinks a little
//   an updraft lifts you to its top. A road of wind takes hold of you when you fly into it and carries you along; inside it the stick moves you about in the stream, and holding on outwards takes you out of it
//   jump folds it up
//   over the sea of cloud it never sinks: the air there is thick enough to skim on, and an updraft is never far (world.cloud: how high the cloud lies)
//   at the edge of the world, and before a wall of storm, the wind takes the kite round by itself, softly (world.offEdge(x, z): metres past the edge; world.walls: [{ x, z, r, on }])
// The land lists   world.winds: [{ id, pts: [[x, y, z], ...], r, speed, both?, need?, down? }]   a smooth line through pts, r how wide, speed metres a second; it blows from the first point to the last, or, with both, whichever way you come in; down: it ends on firm ground, and slows down to set you on it.
// player.js owns the body and calls step() while you glide. For the interface, the sound and the effects, live in G.player.kite:
//   on, speed (m/s), lift -1 falling .. 1 rising, turn -1 left .. 1 right, dive 0..1, road (id of the wind you are in | null), at 0..1 how far along it, owned
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }, wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
/** Every number that decides how it feels. Metres, seconds, radians. */
export const FEEL = {
  g: 10, drag: 0.0125,                         // what falling gives and the air takes: together they settle at about 9 m/s and a metre a second down
  trim: -0.115, dive: -0.56, climb: 0.62,      // which way the path points: hands off, stick forward, stick back
  answer: 2.6, stall: [5.4, 8.6],              // how quickly it gets there; and below this pace it cannot climb, whatever you pull
  slow: 5, top: 24,
  turn: [2, 1.15], bank: 6,                    // quickest turn, slow and fast; how fast it leans into one
  pull: 5, reach: 2.6,                         // it also draws you in, from this many times its own width away, unless you are diving; near its top it lets go
  lift: 9, rise: 5,                            // the most an updraft carries you up, and how soon it does
  mouth: 2.2,                                  // where a road begins it reaches this much further down for whoever is going its way: somebody who opens the kite late comes in low
  steer: 15, hold: 7, calm: 3.4, leave: 0.4,   // in a road of wind: what the stick does, what draws you back to the middle, how soon you settle, and how long you must push at the edge to get out
  skim: 4.5,                                   // from this high over the cloud it begins to carry you
  round: [1.5, 9],                             // how quickly the storm turns you back, and from how many metres before it
  bump: 0.55,                                  // what is left of your speed when you fly into something
};
/** A smooth line through the points, one every couple of metres, with how far along each lies. */
export function curve(pts, step = 2) {
  const out = [], n = pts.length; for (let i = 0; i < n - 1; i++) { const a = pts[Math.max(0, i - 1)], b = pts[i], c = pts[i + 1], d = pts[Math.min(n - 1, i + 2)], m = Math.max(1, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1], c[2] - b[2]) / step)); for (let q = 0; q < m; q++) { const t = q / m, t2 = t * t, t3 = t2 * t; out.push([0, 1, 2].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3))); } }
  out.push([...pts[n - 1]]); let l = 0; out.forEach((p, i) => { if (i) l += Math.hypot(p[0] - out[i - 1][0], p[1] - out[i - 1][1], p[2] - out[i - 1][2]); p[3] = l; }); return out;
}

export function createKite(G, pos, vel) {
  let W = null, roads = [], path = 0, out = 0, hush = null, hushT = 0, side = 0, up = 0, vs = 0, vu = 0, blend = 0, bx = 0, by = 0, bz = 0; const T = { x: 0, y: 0, z: 0, tx: 0, ty: 0, tz: 1 };
  function attach() { W = G.world; roads = (W?.winds || []).map((w) => { const line = curve(w.pts); return { w, line, len: line.at(-1)[3] }; }); k.in = null; hush = null; }
  /** A point of a road, s metres from its beginning, and which way it blows there. */
  const at = (r, s) => { const L = r.line; let i = Math.min(L.length - 2, Math.max(0, Math.floor((s / r.len) * (L.length - 1)))); while (i > 0 && L[i][3] > s) i--; while (i < L.length - 2 && L[i + 1][3] < s) i++; const a = L[i], b = L[i + 1], d = b[3] - a[3] || 1, t = clamp((s - a[3]) / d); T.x = lerp(a[0], b[0], t); T.y = lerp(a[1], b[1], t); T.z = lerp(a[2], b[2], t); T.tx = (b[0] - a[0]) / d; T.ty = (b[1] - a[1]) / d; T.tz = (b[2] - a[2]) / d; return T; };
  const k = {
    /** Can you fly here, with your own or on the loan of one? */ get ready() { if (G.world !== W) attach(); return roads.length > 0 && (k.lent || !!G.state.flags.hkite); }, get owned() { return k.lent || !!G.state.flags.hkite; }, lent: false,
    on: false, speed: 0, lift: 0, turn: 0, dive: 0, yaw: 0, bank: 0, get road() { return k.in?.w.id ?? null; }, in: null, s: 0, way: 1, get at() { return k.in ? k.s / k.in.len : 0; }, open, fold, step, /** Thrown up by the wind: this fast to begin with. */ toss(v) { rise = v; path = 0.25; },
    /** For whoever draws or tests a road: its line. */ line: (id) => { if (G.world !== W) attach(); return roads.find((r) => r.w.id === id)?.line || null; },
  };
  function open(yaw) { k.on = true; const h = Math.hypot(vel.x, vel.z); k.yaw = h > 1.5 ? Math.atan2(vel.x, vel.z) : yaw; k.speed = clamp(Math.hypot(h, vel.y * 0.4), 7, 16); path = clamp(Math.atan2(vel.y, Math.max(h, 4)) * 0.5, -0.4, 0.3); k.bank = k.turn = k.dive = k.lift = 0; k.in = null; blend = 0; hush = null; rise = suckX = suckZ = 0; }
  function fold() { k.on = false; k.in = null; k.speed = k.lift = k.turn = k.dive = k.bank = 0; }
  /** Is there a road here that takes you, and which way? */
  function find() {
    if (W.courses?.[G.race?.on]?.still) return null; let got = null, best = 1; for (const r of roads) { if ((r === hush && hushT > 0) || (r.w.need && !G.state.flags[r.w.need])) continue; const L = r.line, mouth = (L[3][0] - L[0][0]) * Math.sin(k.yaw) + (L[3][2] - L[0][2]) * Math.cos(k.yaw) > 0 ? FEEL.mouth : 1; let d = 1e9, n = 0; for (let i = 0; i < L.length; i++) { const up = L[i][1] - pos.y - 1, q = (L[i][0] - pos.x) ** 2 + (up > 0 && L[i][3] < 9 ? up / mouth : up) ** 2 + (L[i][2] - pos.z) ** 2; if (q < d) { d = q; n = i; } } d = Math.sqrt(d) / r.w.r; if (d < best && (L[n][3] < r.len - 5 || r.w.both)) { best = d; got = { r, s: L[n][3] }; } } if (!got) return null;
    at(got.r, got.s); got.way = got.r.w.both && T.tx * Math.sin(k.yaw) + T.tz * Math.cos(k.yaw) < 0 ? -1 : 1; if (got.way < 0 && got.s < 5) return null; return got;
  }
  /** One frame. x, y: the stick, y forward. Sets vel; player.js moves the body and says in `hit` what the last frame ran into (0 nothing .. 1 a wall). Returns 'in' or 'out' on the frame a road takes you or lets you go. */
  function step(dt, x, y, hit = 0) {
    if (G.world !== W) attach(); hushT -= dt; const F = FEEL, to = (q, v, e) => { k[q] += (v - k[q]) * (1 - Math.exp(-e * dt)); }; let said = null; if (hit > 0.35 && !k.in) { k.speed = Math.max(F.slow, k.speed * F.bump); path = Math.max(path, 0); }
    if (!k.in) { const got = find(); if (got) { k.in = got.r; k.s = got.s; k.way = got.way; out = 0; at(got.r, got.s); const h = Math.hypot(T.tx, T.tz) || 1, dx = pos.x - T.x, dy = pos.y + 1 - T.y, dz = pos.z - T.z, w = k.way; side = (dx * T.tz * w - dz * T.tx * w) / h; up = dy; vs = (vel.x * T.tz * w - vel.z * T.tx * w) / h * 0.5; vu = 0; const e = place(); bx = pos.x - e[0]; by = pos.y - e[1]; bz = pos.z - e[2]; blend = 1; said = 'in'; } }
    if (k.in) {
      const r = k.in, R = r.w.r, S = (r.w.speed || 16) * (1 + 0.18 * Math.max(0, y) - 0.25 * Math.max(0, -y) * 0.5) * (r.w.down ? 1 - 0.45 * smooth(r.len - 16, r.len - 2, k.s) : 1); at(r, k.s); const x0 = pos.x, y0 = pos.y, z0 = pos.z, d = Math.hypot(side, up) / R, free = smooth(0.25, 0.95, d);
      vs += (-x * F.steer - side * F.hold * free * 0.6 - vs * F.calm) * dt; vu += (-y * F.steer * 0.8 - up * F.hold * free * 0.6 - vu * F.calm) * dt; side += vs * dt; up += vu * dt; const o = Math.hypot(side, up), push = o > 0.2 ? (-x * side - y * up) / o : 0; out = o > R * 0.72 && push > 0.5 ? out + dt : 0; if (o > R * 1.05) { side *= (R * 1.05) / o; up *= (R * 1.05) / o; }
      k.speed += (S - k.speed) * (1 - Math.exp(-2.2 * dt)); k.s += k.speed * k.way * dt; blend *= Math.exp(-3.2 * dt); const done = k.s >= r.len || k.s <= 0; k.s = clamp(k.s, 0, r.len); const e = place(); vel.x = (e[0] + bx * blend - x0) / dt; vel.y = (e[1] + by * blend - y0) / dt; vel.z = (e[2] + bz * blend - z0) / dt;
      k.yaw = wrap(k.yaw + wrap(Math.atan2(T.tx * k.way, T.tz * k.way) - k.yaw) * (1 - Math.exp(-6 * dt))); path = Math.asin(clamp(T.ty * k.way, -1, 1)); to('turn', x, 6); to('bank', x * 0.55, F.bank); to('lift', clamp(vel.y / 8, -1, 1), 5); to('dive', 0, 5);
      if (done || out > F.leave || hit > 0.6) { hush = r; hushT = done ? 1.6 : 1.1; k.in = null; if (!done) { const q = x * -1; vel.x += T.tz * k.way * q * 5; vel.z -= T.tx * k.way * q * 5; k.yaw = Math.atan2(vel.x, vel.z); } k.speed = clamp(Math.hypot(vel.x, vel.y, vel.z), F.slow, F.top); path = clamp(path, -0.5, 0.5); said = 'out'; } return said;
    }
    // ---- your own way: the path tips, and speed and height change places
    const v = k.speed, able = smooth(F.stall[0], F.stall[1], v), want = y > 0 ? lerp(F.trim, F.dive, y) : lerp(F.trim, lerp(-0.2, F.climb, able), Math.min(1, -y * 1.15)); path += (Math.min(want, lerp(-0.2, F.climb, able)) - path) * (1 - Math.exp(-F.answer * dt)); k.speed = clamp(v + (-F.g * Math.sin(path) - F.drag * v * v) * dt, F.slow, F.top);
    to('turn', x, 5); k.yaw = wrap(k.yaw - k.turn * lerp(F.turn[0], F.turn[1], clamp((v - 6) / 14)) * dt); to('bank', x, F.bank); to('dive', clamp(-path / 0.5), 6);
    { const w = turned(); if (w) { k.yaw = wrap(k.yaw + w * F.round[0] * dt); k.turn += (-w - k.turn) * (1 - Math.exp(-3 * dt)) * 0.6; to('bank', clamp(-w), F.bank); } }
    let draft = 0, px = 0, pz = 0, held = 0; for (const u of W.updrafts || []) { const q = Math.hypot(pos.x - u.x, pos.z - u.z); if (q < u.r * F.reach && q > 0.3 && pos.y < u.top) { const s = F.pull * smooth(u.r * F.reach, u.r, q) * Math.min(1, q / u.r) * smooth(u.top - 3, u.top - 10, pos.y) * (1 - k.dive); px = (u.x - pos.x) / q * s; pz = (u.z - pos.z) / q * s; held = s / F.pull; } if (q < u.r * 2 && pos.y < u.top) draft = Math.max(draft, F.lift * smooth(u.r * 2, u.r * 0.8, q) * smooth(u.top + 0.5, u.top - 5, pos.y)); } if (W.cloud !== undefined) { const h = pos.y - W.cloud, q = 1 - smooth(1.2, F.skim, h); if (q > 0) draft = Math.max(draft, q * (0.8 - Math.min(0, Math.sin(path)) * k.speed)); }
    rise += (draft - rise) * (1 - Math.exp(-F.rise * dt));
    const c = Math.cos(path) * k.speed * lerp(1, 0.32, Math.max(clamp(rise / F.lift), held * 0.7) * (1 - k.dive)); /* the column scoops you up: you hang in it instead of shooting through, unless you dive */ suckX += (px - suckX) * (1 - Math.exp(-4 * dt)); suckZ += (pz - suckZ) * (1 - Math.exp(-4 * dt)); vel.x = Math.sin(k.yaw) * c + suckX; vel.z = Math.cos(k.yaw) * c + suckZ; vel.y = Math.sin(path) * k.speed + rise;
    if (W.cloud !== undefined) { const h = pos.y - W.cloud - 1.2, least = h > 0 ? -h * 1.9 : -h * 2; if (vel.y < least) { vel.y = least; path += (Math.asin(clamp(least / k.speed, -1, 1)) - path) * (1 - Math.exp(-8 * dt)); } }      // a dive on to the cloud becomes a rush along it
    to('lift', clamp(vel.y / 8, -1, 1), 5); return said;
  }
  let rise = 0, suckX = 0, suckZ = 0;
  /** The edge of the world, and walls of storm: which way round, -1 .. 1 (to the left is more yaw), and how hard. 0: nothing near. */
  function turned() {
    const m = FEEL.round[1]; let nx = 0, nz = 0, q = 0; if (W.offEdge) { const d = W.offEdge(pos.x, pos.z); if (d > -m) { q = clamp((d + m) / m, 0, 1.6); nx = W.offEdge(pos.x - 1, pos.z) - W.offEdge(pos.x + 1, pos.z); nz = W.offEdge(pos.x, pos.z - 1) - W.offEdge(pos.x, pos.z + 1); } }
    for (const w of W.walls || []) if (w.on) { const dx = pos.x - w.x, dz = pos.z - w.z, d = Math.hypot(dx, dz) - w.r; if (d < m && d > -6 && (m - d) / m > q) { q = clamp((m - d) / m, 0, 1.6); nx = dx; nz = dz; } }
    if (!q) return 0; const a = wrap(Math.atan2(nx, nz) - k.yaw); if (Math.abs(a) < 1.25) return 0; return Math.sign(a) * q * smooth(1.25, 1.9, Math.abs(a));      // already going along it or away: it lets you be
  }
  /** Where the body hangs in the stream: `side` metres to its left as it blows, `up` metres over the middle; the feet a metre under that. */
  function place() { at(k.in, k.s); const h = Math.hypot(T.tx, T.tz) || 1, w = k.way; return [T.x + (T.tz * w * side) / h, T.y + up - 1, T.z - (T.tx * w * side) / h]; }
  return k;
}
