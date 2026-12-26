// The wires over the roofs of Tapersea, and the hook you hang from. Built like a toy: walk off the roof into the end of one and you are away; hold on and it takes you there; everything else is for fun.
//   the stick points where you want to go: along the wire is faster, against it brakes, and holds you still for as long as you like. From a standstill push either way
//   jump lets go, with a hop. If another wire lies about where you are going, the leap bends towards it. Press jump again in the air to open the cloak, as ever
//   jump up under a wire to catch it, or press the hook button (the slipboard's) with one in reach. The far end sets you down on your feet, or, if you are pushing on, hands you to the wire that goes on from there
// The land lists them: world.wires [{ id, a: [x, y, z], b: [x, y, z], sag, both?, need?, bend?(k, depth) }]. a is where you get on, b where you arrive, sag how far the middle hangs below a straight line; both: you may also get on at b.
// need: a flag without which nobody can use it. bend: told every frame how far along (0..1) somebody hangs, and how deep the rope gives there; once more with 0 when they are gone.
// player.js owns the body and calls step() instead of walking; this file only knows about ropes, speed and swinging. For the interface, the sound and the effects, live in G.player.wire:
//   on (id | null), speed (m/s), way (1 towards b, -1 towards a), brake 0..1, near ({ id, x, y, z } the wire the hook button would take now, or null), owned
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
/** Every number that decides how it feels. Metres, seconds. */
export const HANG = 2.1;                         // from the rope down to your feet, unless the body says otherwise (rig.hookY)
export const FEEL = {
  floor: [4, 2.6], push: 7, brisk: 10.6,        // you never go slower than this, level and up a steep bit; what pushing on adds, and up to what speed
  hill: 13, drag: [0.019, 0.011],  roll: 0.25, top: 13,    // the rope's slope, the air (hanging loose, tucked up), the wheel in the hook, and as fast as it gets
  brake: 15, crawl: 2.2, start: 3.4,             // braking; hand over hand up a wire that only runs the other way; what a standing start gives
  soft: 6, slow: 13,                             // the pace at which the far end sets you down, and how hard it slows you for that
  hop: 5.8, bend: [3.4, 0.45],                   // up, when you let go; how far a leap may be bent towards a wire: metres a second, or a share of your own speed
  swing: 7.4, calm: 2.1, lean: 9,                // the pendulum you are: how stiff, how soon it dies down, and what the stick does to it from side to side
};
const G_ACC = 22;                                // as in player.js

export function createWires(G, pos, vel) {
  let W = null, ropes = [], hush = null, hushT = 0, look = 0, t = 0, v = 0, dip = 0, dipV = 0, ox = 0, oy = 0, oz = 0, stopped = false, loose = 0, handY = null; const P = { x: 0, y: 0, z: 0, m: 0 };
  function attach() { W = G.world; ropes = (W?.wires || []).filter((w) => w.a && w.b).map((w) => { const dx = w.b[0] - w.a[0], dz = w.b[2] - w.a[2], D = Math.hypot(dx, dz) || 1; return { w, D, dx: dx / D, dz: dz / D, rise: w.b[1] - w.a[1], sag: w.sag || 0 }; }); hush = null; }
  /** A point of a rope, k from 0 at a to 1 at b, and how steeply it climbs there towards b. */
  const at = (r, k, out = P) => { const a = r.w.a; out.x = a[0] + r.dx * r.D * k; out.z = a[2] + r.dz * r.D * k; out.y = a[1] + r.rise * k - 4 * r.sag * k * (1 - k); out.m = (r.rise - 4 * r.sag * (1 - 2 * k)) / r.D; return out; };
  /** In a race only the wires it runs along take you by themselves: up on the Exchange four of them begin side by side, and the wrong one would cost you the run. */
  const used = (r) => !G.race?.on || !G.race.kind || G.race.ahead((g) => { const k = beside(r, g.x, g.z), q = at(r, k, {}); return Math.hypot(q.x - g.x, q.y - 1.2 - g.y, q.z - g.z); });
  const open = (r) => !r.w.off && (!r.w.need || !!G.state.flags[r.w.need]), beside = (r, x, z) => clamp(((x - r.w.a[0]) * r.dx + (z - r.w.a[2]) * r.dz) / r.D);
  const b = {
    /** Do you have a hook, or the loan of one? */ get owned() { return b.lent || !!G.state.flags.whook; }, lent: false, get ready() { if (G.world !== W) attach(); return ropes.length > 0 && b.owned; }, get any() { if (G.world !== W) attach(); return ropes.length > 0; },
    get on() { return b.rope?.w.id ?? null; }, rope: null, speed: 0, way: 1, brake: 0, yaw: 0, pitch: 0, roll: 0, pv: 0, rv: 0, near: null, /** seconds left of a leap that is aimed at another wire */ aimed: 0,
    /** From the rope to the feet; and whether the body does its own swinging (js/humans/hook.js), so that its root hangs straight. */ hang: HANG, plumb: false, side: 0,
    get k() { return t; }, at: (id, k) => { if (G.world !== W) attach(); const r = ropes.find((q) => q.w.id === id); return r ? { ...at(r, k, {}) } : null; },
    feel, take, step, leap, reach, drop, aim, /** Put down somewhere else altogether. */ forget() { drop(); hush = handY = null; b.near = null; b.aimed = 0; },
  };
  /** Every frame off the wire: does a hand meet a rope? Walking or falling into an end with your face to it, or jumping up under one. Returns what take() wants, or null. */
  function feel(dt, { grounded, gliding, hx = 0, hz = 0 }) {
    if (!b.ready) { b.near = null; return null; } if ((hushT -= dt) <= 0) hush = null; b.aimed -= dt; const y = pos.y + b.hang, was = handY ?? y; handY = y; const sp = Math.hypot(vel.x, vel.z); let got = null, best = 1e9;
    for (const r of ropes) {
      if (r === hush || !open(r)) continue;
      if (Math.min(r.w.a[0], r.w.b[0]) - pos.x > 4 || pos.x - Math.max(r.w.a[0], r.w.b[0]) > 4 || Math.min(r.w.a[2], r.w.b[2]) - pos.z > 4 || pos.z - Math.max(r.w.a[2], r.w.b[2]) > 4) continue;
      if (!gliding && used(r)) for (const end of r.w.both ? [0, 1] : [0]) { // an end: you only have to walk into it, or off the roof below it
        const q = at(r, end), d = Math.hypot(q.x - pos.x, q.z - pos.z), s = end ? -1 : 1, in_ = (vel.x * r.dx + vel.z * r.dz) * s, to = (vel.x * (q.x - pos.x) + vel.z * (q.z - pos.z)) / (d || 1); if (d < (grounded ? 2.4 : 1.25) && q.y - pos.y > 1.3 && q.y - pos.y < 3.4 && sp > 0.8 && (in_ > sp * 0.3 || (to > sp * 0.8 && in_ > -sp * 0.6)) && (hx * r.dx + hz * r.dz) * s > -0.7) { const c = d - (in_ / sp) * 3.5; /* where several begin side by side, the one you are facing, even if another is a step nearer */ if (c < best) { best = c; got = { r, k: end, way: s, d }; } }
      }
      if (!grounded) { const k = beside(r, pos.x, pos.z), q = at(r, k), d = Math.hypot(q.x - pos.x, q.z - pos.z); if (d < (gliding ? 0.65 : 0.9) && k > 0.01 && k < 0.99 && (Math.abs(q.y - y) < 0.45 || (q.y - was) * (q.y - y) < 0) && d < best) { best = d; got = { r, k, way: 0 }; } }
    }
    if (got?.d > 1.25) got = null; if ((look -= dt) <= 0) { look = 0.15; b.near = grounded ? within() : null; } return got;
  }
  /** What the hook button would take from where you stand. */
  function within() {
    let got = null, best = 3.6; for (const r of ropes) { if (r === hush || !open(r)) continue; let k = beside(r, pos.x, pos.z); if (!r.w.both && k > 0.97) continue; const q = at(r, k), up = q.y - pos.y, d = Math.hypot(q.x - pos.x, q.z - pos.z) + Math.max(0, up - 3) * 0.8; if (up > 1 && up < 4.6 && d < best) { best = d; got = { id: r.w.id, x: q.x, y: q.y, z: q.z, k, r }; } } return got;
  }
  /** On to it, with whatever speed you bring. face: the way you look. */
  function take({ r, k, way }, face = 0) {
    const along = vel.x * r.dx + vel.z * r.dz, looks = Math.sin(face) * r.dx + Math.cos(face) * r.dz, q = at(r, k); let s = way || (Math.abs(along) > 1.2 ? Math.sign(along) : r.w.both ? (Math.abs(q.m) > 0.04 ? -Math.sign(q.m) : Math.sign(looks) || 1) : 1); if (!r.w.both && s < 0 && (k > 0.6 || along > -3)) s = 1;
    b.rope = r; t = k; v = s * Math.min(FEEL.top, Math.max(Math.abs(along), FEEL.start)); b.way = s; b.speed = Math.abs(v); b.brake = 0; stopped = false; loose = 0; b.aimed = 0; b.near = null; b.yaw = Math.atan2(r.dx * s, r.dz * s);
    b.pitch = 0; b.roll = 0; b.pv = clamp((Math.abs(along) - b.speed) * 0.2 + 0.6, -1, 1.6); b.rv = clamp((vel.z * r.dx - vel.x * r.dz) * 0.22 * s, -1.6, 1.6); dip = 0; dipV = clamp(1.1 - vel.y * 0.12, 0.6, 2.6); ox = pos.x - q.x; oy = pos.y + b.hang - q.y; oz = pos.z - q.z; handY = null;
  }
  /** The rope that goes on from this end, if the stick (sx, sz) points along it. */
  function next(r, s, sx, sz) { const q = at(r, s > 0 ? 1 : 0, {}); let got = null, best = 0.45; for (const o of ropes) { if (o === r || !open(o)) continue; for (const end of o.w.both ? [0, 1] : [0]) { const e = o.w[end ? 'b' : 'a'], g = end ? -1 : 1; if (Math.hypot(e[0] - q.x, e[2] - q.z) > 2.4 || Math.abs(e[1] - q.y) > 1.6) continue; const d = (o.dx * sx + o.dz * sz) * g; if (d > best && (o.dx * r.dx + o.dz * r.dz) * g * s > -0.3) { best = d; got = { r: o, k: end, way: g }; } } } return got; }
  /** One frame on the rope. (sx, sz): where the stick points on the map, m: how far, 0 to 1; held: false while nobody may steer. Moves pos, sets vel. Returns 'on', or 'end' when the far end has set you down (vel is what you step off with). */
  function step(dt, sx, sz, m, held = true) {
    const F = FEEL, r = b.rope, q = at(r, t), slope = Math.sqrt(1 + q.m * q.m), v0 = v; let s = Math.sign(v) || b.way; const want = m > 0.2 ? (sx * r.dx + sz * r.dz) * m : 0, side = m > 0.2 ? (sz * r.dx - sx * r.dz) * m : 0;
    if (!held) { v *= Math.exp(-3 * dt); }                                    // a page is open: hang about until it is shut
    else if (stopped) { // hanging still. The thumb has to come off before it counts as a new push; on a slope you begin to slide by yourself
      v = 0; if (m < 0.15) { loose += dt; if (Math.abs(q.m) > 0.07 && loose > 0.5) { stopped = false; v = -Math.sign(q.m) * 0.3; } } else if (loose > 0 && Math.abs(want) > 0.3) { stopped = false; loose = 0; v = Math.sign(want) * 0.6; b.way = Math.sign(want); }
    } else {
      const back = want * s < -0.35, on = want * s > 0.35;
      if (back) { v -= s * F.brake * dt; if (v * s <= 0) { v = 0; stopped = true; loose = 0; } }
      else {
        const up = q.m * s, right = s > 0 || r.w.both; let a = (-F.hill * q.m) / slope - s * F.roll - F.drag[on && right ? 1 : 0] * v * Math.abs(v); if (on && Math.abs(v) < F.brisk) a += s * F.push * (1 - Math.abs(v) / F.brisk) * (right ? 1 : 0.4); v += a * dt;
        const lo = right ? lerp(F.floor[0], F.floor[1], smooth(0.08, 0.45, up)) : on ? F.crawl : 0; if (v * s < lo) v = s * Math.min(lo, Math.max(v * s, 0) + 9 * dt); if (!right && !on && v * s <= 0) s = 1;
      }
    }
    v = clamp(v, -F.top, F.top); s = Math.sign(v) || s; const on = next(r, s, m > 0.3 ? sx / (Math.hypot(sx, sz) || 1) : 0, m > 0.3 ? sz / (Math.hypot(sx, sz) || 1) : 0), left = (s > 0 ? 1 - t : t) * r.D; if (!on) { const most = Math.sqrt(F.soft * F.soft + 2 * F.slow * Math.max(0, left - 0.8)); if (Math.abs(v) > most) v = s * most; }
    t += (v * dt) / (slope * r.D); b.way = s; b.speed = Math.abs(v); const to = (k, x, e) => { b[k] += (x - b[k]) * (1 - Math.exp(-e * dt)); }; to('brake', held && !stopped && want * s < -0.35 ? 1 : 0, 12); w_bend(dt, r);
    if (t >= 1 || t <= 0) { if (on) { const e = at(on.r, on.k, {}); ox = pos.x + up_.x * b.hang - e.x; oy = pos.y + up_.y * b.hang - e.y; oz = pos.z + up_.z * b.hang - e.z; r.w.bend?.(0, 0); b.rope = on.r; t = on.k; v = on.way * Math.abs(v); b.way = on.way; G.bus?.emit?.('wire', { on: true, id: on.r.w.id, why: 'on' }); } else { t = clamp(t); vel.x = r.dx * s * Math.min(Math.abs(v), 5.4); vel.z = r.dz * s * Math.min(Math.abs(v), 5.4); vel.y = 2.4; hang(dt, 0, 0); drop(); return 'end'; } }
    const R = b.rope, e = at(R, t); vel.x = R.dx * v; vel.z = R.dz * v; vel.y = e.m * v; hang(dt, (v - v0) / Math.max(dt, 1e-3) * s * (R === r ? 1 : 0), side * s); return 'on';
  }
  function w_bend(dt, r) { dipV += ((0.16 - dip) * 46 - dipV * 5) * dt; dip += dipV * dt; r.w.bend?.(clamp(t), dip); }
  const up_ = { x: 0, y: 1, z: 0 };
  /** You are a pendulum: a push from behind leaves your feet behind, a brake throws them forward, and the stick swings you out to the side. */
  function hang(dt, push, side) {
    const F = FEEL, r = b.rope, e = at(r, t), rush = (b.speed / F.top) ** 2; b.pv += (-(b.pitch + 0.3 * rush) * F.swing - b.pv * F.calm - clamp(push, -16, 16) * 0.36) * dt; b.pitch = clamp(b.pitch + b.pv * dt, -0.75, 0.75); b.rv += (-b.roll * F.swing - b.rv * F.calm + side * F.lean * 0.5) * dt; b.roll = clamp(b.roll + b.rv * dt, -0.7, 0.7);
    const to = Math.atan2(r.dx * b.way, r.dz * b.way), off = Math.atan2(Math.sin(to - b.yaw), Math.cos(to - b.yaw)); b.yaw += off * (1 - Math.exp(-7 * dt)); const k = Math.exp(-13 * dt); ox *= k; oy *= k; oz *= k;
    // pitch: feet forward; roll: feet to the right as you travel. up_ is the way from your feet to your hands
    const sy = Math.sin(b.yaw), cy = Math.cos(b.yaw), sp = Math.sin(b.pitch), cp = Math.cos(b.pitch), sr = Math.sin(b.roll), cr = Math.cos(b.roll); up_.x = cy * sr - sy * sp * cr; up_.z = -sy * sr - cy * sp * cr; up_.y = cp * cr; if (b.plumb) { up_.x = up_.z = 0; up_.y = 1; } b.side = side; b.sag = dip * Math.sqrt(Math.max(0, 4 * t * (1 - t)));
    pos.x = e.x + ox - up_.x * b.hang; pos.y = e.y + oy - b.sag - up_.y * b.hang; pos.z = e.z + oz - up_.z * b.hang;
  }
  /** Let go, with a hop, out along the way you swing. Bends towards another rope if one lies about right: (sx, sz) where the stick points, if it does. */
  function leap(sx = 0, sz = 0, m = 0) {
    const F = FEEL, r = b.rope, e = at(r, t), s = b.way; vel.x = r.dx * v; vel.z = r.dz * v; if (m > 0.3) { const k = Math.min(1, m) * 1.6; vel.x += sx * k; vel.z += sz * k; } vel.x -= r.dz * s * b.rv * b.hang * 0.35; vel.z += r.dx * s * b.rv * b.hang * 0.35; vel.y = clamp(e.m * v, -2, 2.5) + F.hop; const from = r; drop(); aim(from, F.bend); return vel;
  }
  function drop() { const r = b.rope; if (!r) return; r.w.bend?.(0, 0); hush = r; hushT = 0.8; b.rope = null; b.speed = b.brake = b.pitch = b.roll = b.pv = b.rv = v = 0; handY = null; }
  /** Bend the flight that vel begins so that the hands meet a rope. Not `but`. Returns whether there is one. */
  function aim(but, [least, share]) {
    const sp = Math.hypot(vel.x, vel.z), most = Math.max(least, sp * share), q = {}; let best = 1e9, X = 0, Z = 0, T = 0; for (const r of ropes) { if (r === but || !open(r)) continue; const n = Math.max(6, Math.ceil(r.D / 1.2)); for (let i = 0; i < n; i++) {
      const k = lerp(0.015, 0.96, i / (n - 1)); at(r, k, q); const h = q.y - (pos.y + b.hang); if (h > 1.4 || h < -14 || Math.hypot(q.x - pos.x, q.z - pos.z) > 20) continue; const D = vel.y * vel.y - 2 * G_ACC * h; if (D < 0) continue; const tt = (vel.y + Math.sqrt(D)) / G_ACC; if (tt < 0.22 || tt > 1.5) continue;
      const nx = (q.x - pos.x) / tt, nz = (q.z - pos.z) / tt, d = Math.hypot(nx - vel.x, nz - vel.z); if (d > most || (sp > 2 && nx * vel.x + nz * vel.z < 0)) continue; const cost = d + tt; if (cost < best) { best = cost; X = nx; Z = nz; T = tt; } } }
    if (best > 1e8) return false; vel.x = X; vel.z = Z; b.aimed = T + 0.06; return true;
  }
  /** The hook button, standing: up to the wire in reach. Sets vel for the jump, or answers what take() wants if it is right there. null: nothing in reach. */
  function reach() {
    if (!b.ready) return null; const n = within(); if (!n) return null; const d = Math.hypot(n.x - pos.x, n.z - pos.z), h = n.y - (pos.y + b.hang); if (d < 1.1 && Math.abs(h) < 0.7) return { r: n.r, k: n.k, way: 0 };
    const T = Math.max(0.32, d / 6.5), up = (h + 0.5 * G_ACC * T * T) / T; vel.x = (n.x - pos.x) / T; vel.z = (n.z - pos.z) / T; vel.y = Math.max(up, Math.sqrt(Math.max(0, 2 * G_ACC * (h + 0.08)))); b.aimed = T + 0.15; return { jump: true };
  }
  return b;
}
