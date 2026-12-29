// The vines of the Everleaf, and the caps you bounce on. Built like the wires of Tapersea (js/core/wires.js), as a toy: run off a branch at a vine and you have it; hold the stick on and it takes you from one to the next;
// everything else is for fun.
//   the stick points where you want to go: every swing that way gets bigger, and at the top of it you let go by yourself, if there is another vine or a branch over there that you can reach
//   jump lets go early, with a hop. If a vine or a branch lies about where you are going, the leap bends towards it. Press jump again in the air to open the cloak, as ever
//   take the thumb off and you hang about; hang still over something you can stand on, and it sets you down
// The land lists them: world.vines [{ id, a: [x, y, z], len, need? }] (a: where it hangs from), world.perches [{ x, y, z }] (somewhere to land: on a branch, a step in from the edge) and
// world.caps [{ x, y, z, r, up, to? }] (y: the top of it; up: how hard it throws you, metres a second; to: the number of the perch it always throws you to, even if you only step on it; goal: a leap may be bent towards it). Its solid has the surface 'cap'.
// player.js owns the body and calls step() instead of walking; this file only knows about vines, speed and swinging. For the picture, the interface and the sound, live in G.player.vines:
//   on (id | null), next (what you would let go for: { x, y, z } | null), speed, list [{ v, u: [x, y, z] (the way it hangs), grip (metres down to the hands, 0: nobody), lag: [x, z] }]
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
/** Every number that decides how it feels. Metres, seconds. */
export const FEEL = {
  g: 17, grip: 0.8, slide: 1.4,                  // the pull on somebody who swings; how far down a vine you like to hang, and how soon you have slid there
  start: 7.4, pump: 7.5, push: 2.6, top: 13.5,   // the least you begin with; what holding on adds with the swing, and at any time; and as fast as it gets
  air: 0.1, idle: 0.55, turn: 1.5,               // what the air takes; what it takes when nobody steers; how soon a swing comes round to where the stick points
  most: 1.2, ripe: 0.86, high: 0.46,             // the widest a swing gets; from here on you may let go by yourself, or, if the swing is nearly over, from here (radians)
  hop: 3.4, fling: 1.06,                         // up, when you let go with jump, and what it does for your speed
  auto: 9.5, jump: 7.5, spring: 8.4,             // how far a flight may be bent towards somewhere: by itself, with jump, from a run off a branch (metres a second)
  far: 17.5, cone: 0.62,                         // how far away the next one may be, and how nearly ahead
  near: 1.15, glide: 0.8,                        // how close a vine has to be to be caught, falling and gliding
};
const G_ACC = 22;                                // as in player.js

export function createVines(G, pos, vel) {
  let W = null, list = [], late = null, hush = null, hushT = 0, L = 0, off = 0, still = 0, look = 0, t = 0; const u = [0, -1, 0], v = [0, 0, 0], o = [0, 0, 0], q = { x: 0, y: 0, z: 0 };
  function attach() { W = G.world; list = (W?.vines || []).map((w, i) => ({ v: w, u: [0, -1, 0], x: 0, z: 0, vx: 0, vz: 0, grip: 0, lag: [0, 0], ph: i * 1.7 })); b.list = list; hush = b.rope = null; }
  const open = (r) => !r.v.need || !!G.state.flags[r.v.need];
  const b = {
    rope: null, list, get on() { return b.rope?.v.id ?? null; }, get any() { if (G.world !== W) attach(); return list.length > 0; }, hang: 2.1, yaw: 0, tiltX: 0, tiltZ: 0, speed: 0, angle: 0, next: null,
    /** Seconds left of a leap that is aimed at something; and of one that is not, but keeps its pace. */ aimed: 0, free: 0,
    sway, feel, take, step, leap, spring, bounce, drop, forget() { drop(); hush = late = null; b.next = null; b.aimed = b.free = 0; },
  };
  /** Vines nobody holds: they swing out what you left them with, and stir a little. */
  function sway(dt) {
    if (!b.any) return; t += dt; b.aimed -= dt; b.free -= dt; if (late && (b.aimed <= 0 || (late.t -= dt) <= 0)) { if (b.aimed > 0) { vel.x = late.x; vel.z = late.z; } late = null; } if ((hushT -= dt) <= 0 && b.aimed <= 0) hush = null; /* the vine you have just left swings out after you: it does not take you back on your way to somewhere else */ const d = Math.min(dt, 0.05);
    for (const r of list) { if (r === b.rope) continue; const k = FEEL.g / r.v.len, wx = 0.035 * Math.sin(t * 0.7 + r.ph), wz = 0.03 * Math.sin(t * 0.53 + r.ph * 2); r.vx += (-(r.x - wx) * k - r.vx * 0.55) * d; r.vz += (-(r.z - wz) * k - r.vz * 0.55) * d; r.x = clamp(r.x + r.vx * d, -0.95, 0.95); r.z = clamp(r.z + r.vz * d, -0.95, 0.95); r.u[0] = r.x; r.u[2] = r.z; r.u[1] = -Math.sqrt(Math.max(0.05, 1 - r.x * r.x - r.z * r.z)); r.grip = 0; r.lag[0] += (r.x - r.lag[0]) * Math.min(1, d * 5); r.lag[1] += (r.z - r.lag[1]) * Math.min(1, d * 5); }
  }
  /** Where a vine is at a height, and how far down it that is. */
  const at = (r, y) => { const a = r.v.a, s = clamp((a[1] - y) / -r.u[1], 0, r.v.len); q.x = a[0] + r.u[0] * s; q.y = a[1] + r.u[1] * s; q.z = a[2] + r.u[2] * s; return s; };
  /** Every frame off a vine: does a hand meet one? */
  function feel(dt, { grounded, gliding, hx = 0, hz = 0 }) {
    if (!b.any) return null; let got = null, best = gliding ? FEEL.glide : FEEL.near, sp = Math.hypot(vel.x, vel.z);
    for (const r of list) { if (r === hush || !open(r) || Math.abs(r.v.a[0] - pos.x) > 12 || Math.abs(r.v.a[2] - pos.z) > 12) continue; const s = at(r, pos.y + b.hang), d = Math.hypot(q.x - pos.x, q.z - pos.z); if (s < r.v.len * 0.25 || r.v.a[1] - r.v.len > pos.y + b.hang + 0.5) continue;
      if (grounded && !(sp > 1.5 && d < 1.3 && hx * (q.x - pos.x) + hz * (q.z - pos.z) > 0.35 * d && hanging(r))) continue; if (d < best) { best = d; got = r; } }
    return got;
  }
  /** Over nothing, or as good as: a vine in the middle of a branch does not pick you up as you walk by. */
  const hanging = (r) => { q.x = r.v.a[0]; q.y = pos.y + 0.5; q.z = r.v.a[2]; return G.world.resolve(q, 0.05, -1).ground < pos.y - 1.5; };
  /** On to it, with whatever speed you bring. face: the way you look. */
  function take(r, face = 0) {
    const a = r.v.a, F = FEEL, s = at(r, pos.y + b.hang); b.rope = r; late = null; L = clamp(s, r.v.len * 0.4, r.v.len * 0.97); for (let i = 0; i < 3; i++) u[i] = r.u[i]; o[0] = pos.x - (a[0] + u[0] * L); o[1] = pos.y + b.hang - (a[1] + u[1] * L); o[2] = pos.z - (a[2] + u[2] * L);
    let x = vel.x, z = vel.z, sp = Math.hypot(x, z); if (sp < 1) { x = Math.sin(face); z = Math.cos(face); sp = 1; } const go = clamp(Math.max(sp, F.start), 0, F.top) / sp; v[0] = x * go; v[1] = clamp(vel.y, -4, 2); v[2] = z * go; along(); b.yaw = Math.atan2(x, z); b.aimed = b.free = off = still = 0; b.next = null; look = 0;
  }
  /** Speed is only ever across the vine. */
  const along = () => { const d = v[0] * u[0] + v[1] * u[1] + v[2] * u[2]; for (let i = 0; i < 3; i++) v[i] -= u[i] * d; };
  /** One frame on the vine. (sx, sz): where the stick points on the map, m: how far, 0 to 1; held: false while nobody may steer. Returns 'on', 'go' (you have let go for the next one: vel is set) or 'end' (it has set you down). */
  function step(dt, sx, sz, m, held = true) {
    const F = FEEL, r = b.rope, a = r.v.a, n = Math.max(1, Math.ceil(dt / 0.008)), h = dt / n; if (!held) m = 0; off += dt;
    for (let i = 0; i < n; i++) {
      const sp = Math.hypot(v[0], v[1], v[2]), out = Math.acos(clamp(-u[1], -1, 1)), with_ = v[0] * sx + v[2] * sz; v[1] -= F.g * h; const drag = m > 0.2 ? F.air : F.idle; for (let k = 0; k < 3; k++) v[k] *= 1 - drag * h;
      if (m > 0.2) { v[0] += sx * F.push * m * h; v[2] += sz * F.push * m * h; if (with_ > 0.4 && out < F.most && sp < F.top) { const p = F.pump * m * h / (sp || 1); for (let k = 0; k < 3; k++) v[k] += v[k] * p; } const side = v[0] * sz - v[2] * sx, c = Math.min(1, F.turn * m * h); v[0] -= sz * side * c; v[2] += sx * side * c; }
      else if (sp < 1.2) for (let k = 0; k < 3; k += 2) v[k] *= 1 - 1.6 * h;
      if (out > F.most && v[1] > 0) for (let k = 0; k < 3; k++) v[k] *= 1 - 4 * h;
      L += (r.v.len * F.grip - L) * (1 - Math.exp(-F.slide * h)); let X = u[0] * L + v[0] * h, Y = u[1] * L + v[1] * h, Z = u[2] * L + v[2] * h; const l = Math.hypot(X, Y, Z); u[0] = X / l; u[1] = Y / l; u[2] = Z / l; along();
    }
    let sp = Math.hypot(v[0], v[1], v[2]); const kp = Math.exp(-11 * dt); for (let i = 0; i < 3; i++) o[i] *= kp; body(dt, sx, sz, m);
    // a trunk in the way: off it with your feet
    q.x = pos.x; q.y = pos.y; q.z = pos.z; const g = G.world.resolve(q, 0.4, 1), hit = Math.hypot(q.x - pos.x, q.z - pos.z); if (hit > 0.03 && off > 0.15) { const nx = (q.x - pos.x) / hit, nz = (q.z - pos.z) / hit, into = v[0] * nx + v[2] * nz; if (into < 0) { v[0] -= nx * into * 1.5; v[2] -= nz * into * 1.5; along(); if (into < -3) G.bus?.emit?.('vine', { on: true, id: r.v.id, why: 'kick' }); } const X = u[0] * L + (q.x - pos.x), Z = u[2] * L + (q.z - pos.z), Y = u[1] * L, l = Math.hypot(X, Y, Z); u[0] = X / l; u[1] = Y / l; u[2] = Z / l; body(0, sx, sz, m); }
    r.u[0] = u[0]; r.u[1] = u[1]; r.u[2] = u[2]; r.grip = L; r.x = u[0]; r.z = u[2]; r.vx = v[0] / L; r.vz = v[2] / L; r.lag[0] += (u[0] - r.lag[0]) * Math.min(1, dt * 7); r.lag[1] += (u[2] - r.lag[1]) * Math.min(1, dt * 7);
    b.speed = sp = Math.hypot(v[0], v[1], v[2]); b.angle = Math.acos(clamp(-u[1], -1, 1)); vel.x = v[0]; vel.y = v[1]; vel.z = v[2];
    if (g.ground > pos.y - 0.02) { pos.y = g.ground + 0.02; } still = m < 0.15 && sp < 2.2 && b.angle < 0.16 ? still + dt : 0; if (still > 0.35 && g.ground > pos.y - 0.7) { vel.x *= 0.4; vel.z *= 0.4; vel.y = 0; drop(); return 'end'; }
    // the next one, and the moment to go
    if (m > 0.4) { if ((look -= dt) <= 0) { look = 0.12; b.next = seek(sx, sz, F.cone); } const with_ = v[0] * sx + v[2] * sz; if (b.next && off > 0.3 && with_ > 2 && v[1] > 0.4) { const left = (v[1] * v[1]) / (2 * F.g); if ((b.angle > F.ripe || (b.angle > F.high && left < 0.4)) && fly(b.next, vel, F.auto)) { drop(true); return 'go'; } } } else b.next = null;
    return 'on';
  }
  /** Hands on the vine, feet away from it: the body hangs in line with it, and looks where it is going. */
  function body(dt, sx, sz, m) {
    const a = b.rope.v.a, to = m > 0.3 ? Math.atan2(sx, sz) : b.yaw, d = Math.atan2(Math.sin(to - b.yaw), Math.cos(to - b.yaw)); b.yaw += d * (1 - Math.exp(-3.6 * dt)); const k = 0.9; let X = -u[0] * k, Y = -u[1], Z = -u[2] * k; const l = Math.hypot(X, Y, Z); X /= l; Y /= l; Z /= l;
    pos.x = a[0] + u[0] * L + o[0] - X * b.hang; pos.y = a[1] + u[1] * L + o[1] - Y * b.hang; pos.z = a[2] + u[2] * L + o[2] - Z * b.hang; const s = Math.sin(b.yaw), c = Math.cos(b.yaw), lx = X * c - Z * s, lz = X * s + Z * c; b.tiltX = Math.atan2(lz, Y); b.tiltZ = -Math.asin(clamp(lx, -1, 1));
  }
  /** Everything one could go to from here, nearest and straightest first: { x, y, z (for the feet), rope? }. */
  function seek(sx, sz, cone, from = pos) {
    let got = null, best = 1e9; const try_ = (x, y, z, r, less) => { const dx = x - from.x, dz = z - from.z, d = Math.hypot(dx, dz); if (d < 2.6 || d > FEEL.far) return; const c = (dx * sx + dz * sz) / d; if (c < cone) return; const cost = d * (1.9 - c) - less; if (cost < best && y - from.y < 5 && y - from.y > -13) { best = cost; got = { x, y, z, r }; } };
    for (const r of list) if (r !== b.rope && r !== hush && open(r)) try_(r.v.a[0], r.v.a[1] - r.v.len * 0.74 - b.hang, r.v.a[2], r, 0); for (const p of W.perches || []) if (!b.rope || Math.hypot(p.x - b.rope.v.a[0], p.z - b.rope.v.a[2]) > 3) try_(p.x, p.y + 0.12, p.z, null, 1.5); for (const c of W.caps || []) if (c.goal && Math.hypot(c.x - from.x, c.z - from.z) > c.r) try_(c.x, c.y + 0.1, c.z, null, -3); return got;
  }
  /** Sets vel for a flight from here to there, if one can be found that is not too different from `was`. */
  function fly(to, was, most, lo = 0.42, hi = 1.15) {
    const X = to.x - pos.x, Y = to.y - pos.y, Z = to.z - pos.z; let best = most, T = 0; for (let s = lo; s <= hi; s += 0.04) { const vy = Y / s + 0.5 * G_ACC * s, d = Math.hypot(X / s - was.x, (vy - was.y) * 0.7, Z / s - was.z), c = d + s * 1.2; if (Math.hypot(X, Z) / s < 15.5 && c < best) { best = c; T = s; } }
    if (!T) return false; vel.x = X / T; vel.z = Z / T; vel.y = Y / T + 0.5 * G_ACC * T; b.aimed = T + 0.12; b.free = 0; return true;
  }
  /** Let go with jump. (sx, sz): where the stick points, if it does. */
  function leap(sx = 0, sz = 0, m = 0) {
    const F = FEEL, h = Math.hypot(v[0], v[2]) || 1, dx = m > 0.3 ? sx : v[0] / h, dz = m > 0.3 ? sz : v[2] / h, to = seek(dx, dz, 0.7), was = { x: v[0] * F.fling, y: Math.max(v[1], -1) + F.hop, z: v[2] * F.fling }; vel.x = was.x; vel.y = was.y; vel.z = was.z; if (!(to && (v[0] * dx + v[2] * dz > -1) && fly(to, was, F.jump))) { b.free = 1.1; b.aimed = 0; } drop(true); b.free = b.aimed > 0 ? 0 : 1.1; return vel;
  }
  /** Off a branch with a run, or off a cap: vel is what you jump with. Bends it, if somewhere to go lies that way. */
  function spring(sx, sz, m, most = FEEL.spring) { if (!b.any || m < 0.4) return false; const to = seek(sx, sz, 0.75); return !!to && fly(to, { x: vel.x, y: vel.y, z: vel.z }, most); }
  /** Down on a cap: up you go again. c: which; harder: jump was pressed just now. */
  function bounce(c, sx, sz, m, harder) {
    const up = c.up * (harder ? 1.13 : 1), p = c.to !== undefined && W.perches[c.to]; if (p) { const Y = p.y + 0.12 - pos.y, V = Math.max(up, Math.sqrt(2 * G_ACC * (Math.max(0, Y) + 1.6))), T = (V + Math.sqrt(V * V - 2 * G_ACC * Y)) / G_ACC, X = p.x - pos.x, Z = p.z - pos.z; vel.x = X / T; vel.z = Z / T; vel.y = V; b.aimed = T + 0.1; b.free = 0;
      if (Y > 3 && Math.hypot(X, Z) < 6) { const t = (V - Math.sqrt(Math.max(0, V * V - 2 * G_ACC * (Y + 0.35)))) / G_ACC; late = { t, x: X / (T - t), z: Z / (T - t) }; vel.x = vel.z = 0; } return; }      // as good as under it: straight up first, and over the edge at the top, not with your head against the boards
    vel.y = up; if (m > 0.4) { vel.x = sx * Math.max(6, Math.hypot(vel.x, vel.z)); vel.z = sz * Math.max(6, Math.hypot(vel.x, vel.z)); const T = up / G_ACC; const to = seek(sx, sz, 0.72); if (to && fly(to, { x: vel.x, y: up, z: vel.z }, 11, T * 1.05, T * 2.1)) return; } b.free = 0.9; b.aimed = 0;
  }
  function drop(keep) { const r = b.rope; if (!r) return; r.grip = 0; hush = r; hushT = 0.7; b.rope = null; b.speed = b.tiltX = b.tiltZ = b.angle = 0; if (!keep) b.next = null; }
  return b;
}
