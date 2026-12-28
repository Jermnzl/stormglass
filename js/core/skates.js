// Skates. On the frozen sea you do not walk, you skate: no button, step on to the ice and you are away. Built like a toy: one thumb is enough, and nothing hurts for longer than a breath.
//   the stick points where you want to go, exactly as on foot. Forward pushes off and strides; to either side carves; straight back is the sideways stop. Let go and you glide a long way before you come to rest
//   jump leaps, over a pool as well; hold the stick to one side and it is a whole turn in the air. Press again to open the cloak, as ever
// Three kinds of ice: world.ice(x, z) -> 'blue' | 'white' | 'grey' | null
//   blue bears anything. White cracks and holds as long as you keep moving: less than AREA metres in WAIT seconds and it breaks. It mends by itself. Grey breaks. Before it does, the edges lean you away from it, if your thumb leaves them any choice
//   through the ice: a splash, one cold breath, and you stand where you last had firm ground under you (js/core/player.js, sink)
// player.js owns the body and calls step() instead of walking; this file only knows about ice, speed and edges. Live in G.player.skates, for the interface, the sound and the effects:
//   on, speed (m/s), lean -1 right .. 1 left, brake 0..1, push 0..1, crack 0..1 (how near the ice is to breaking), kind (what you stand on), owned
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
/** Every number that decides how it feels. Metres, seconds, radians. */
export const FEEL = {
  stride: 9.4, top: 11, wind: 2.6,             // what striding gets you to, what it becomes if you hold a line, and how many seconds that takes
  push: 9.5, beat: 0.45,                       // how hard a push from standing is; how much of it comes in strokes rather than evenly
  drag: 0.0045, roll: 0.22, rest: [0.35, 3.2, 3], stop: 14,           // the air, the blades; hands off: this much more at first, this much in the end, after so many seconds; the sideways stop
  lat: 16, spin: 4.4, bite: 10, grip: 8.5, scrub: 0.035,              // sideways pull an edge can hold, quickest turn, how fast the edge answers, how fast the way you slide follows the way you point, what a turn costs
  hop: 5.3, fall: 15, float: 0.72, give: 0.15, twirl: 1.2,            // the leap, gravity in it, what is left of that while jump is held on the way up; springy knees; speed a whole turn gives back when it is landed
  shy: 2.6, ahead: 0.6,                        // how hard the edges lean away from grey ice, radians a second, and how many seconds before it
};
export const WAIT = 1.2, AREA = 3, GREY = 0.2;                        // how long white ice bears somebody who stays within AREA metres; how long grey does
const R = 0.4, TELL = [0.12, 0.38, 0.6, 0.8];                          // how wide you are; at which shares of WAIT you hear it

export function createSkates(G, pos, vel) {
  const out = { impact: 0, bump: 0, left: false, water: false, ground: 0, clean: false, broke: null }, at = { x: 0, z: 0 }; let vy = 0, turn = 0, airT = 0, bare = 0, still = 0, run = 0, wait = 0, told = 0, wet = 0, beat = 0, deep = false;
  const s = {
    /** Do you have skates, or the loan of some? */ get owned() { return s.lent || !!G.state.flags.rskate; }, lent: false, on: false, air: false, yaw: 0, speed: 0, lean: 0, brake: 0, push: 0, crack: 0, twirl: 0, near: 0, /** What you stand on, or are over; null where there is no ice. */ get kind() { return s.under(); },
    /** What lies there; null on every land without ice. */ under: (x = pos.x, z = pos.z) => G.world?.ice?.(x, z) || null, /** Ice that nobody should be set down on. */ thin: (x = pos.x, z = pos.z) => { const k = s.under(x, z); return k === 'white' || k === 'grey'; },
    mount(yaw) { const v = Math.hypot(vel.x, vel.z); s.on = true; s.yaw = v > 1 ? Math.atan2(vel.x, vel.z) : yaw; s.air = false; s.speed = v; s.lean = s.brake = s.push = s.twirl = turn = airT = bare = still = run = vy = 0; },
    leave() { s.on = s.air = false; s.speed = s.lean = s.brake = s.push = s.twirl = s.near = 0; }, step, bear,
    /** Set down somewhere: the ice gives you a moment to look round. */ fresh(secs = 1.5) { wait = -secs; wet = -secs; told = 0; at.x = pos.x; at.z = pos.z; s.crack = 0; },
  };

  /** Does the ice under your feet hold? On blades or in boots, every frame you stand on it. Answers the kind that has just broken, or null. */
  function bear(dt, free = true) {
    const k = s.under(); if (!free) { wait = Math.min(wait, 0); wet = Math.min(wet, 0); s.crack *= Math.exp(-4 * dt); at.x = pos.x; at.z = pos.z; return null; }
    if (k !== 'grey') deep = false; else if (!deep) { deep = true; say('crack', k, 0.9); }
    if (k === 'grey') { if ((wet += dt) > GREY) { wet = wait = 0; s.crack = 1; return k; } } else wet = Math.min(0, wet + dt);
    if (k !== 'white') { wait = Math.min(0, wait); told = 0; if (k !== 'grey') s.crack *= Math.exp(-3 * dt); return null; }
    if (Math.hypot(pos.x - at.x, pos.z - at.z) > AREA) { at.x = pos.x; at.z = pos.z; wait = Math.min(wait, 0); told = 0; } wait += dt; const q = clamp(wait / WAIT); s.crack += (q - s.crack) * (1 - Math.exp(-(q > s.crack ? 14 : 5) * dt));
    while (told < TELL.length && q >= TELL[told]) say('crack', k, TELL[told++]); if (wait < WAIT) return null; wait = told = 0; s.crack = 1; return k;
  }
  function say(what, kind, k) { G.audio?.sfx?.('ice_crack', { vol: 0.2 + 0.75 * k, pitch: 1.35 - 0.55 * k }); G.vfx?.ambient?.icecrack?.(pos, k); G.bus?.emit?.('ice', { what, kind, k }); }

  /** Grey ice ahead: which way round, -1 .. 1, and how near. 0: none, or no way round it. */
  function shy(v) {
    const far = 1 + v * FEEL.ahead, grey = (a, d) => s.under(pos.x + Math.sin(s.yaw + a) * d, pos.z + Math.cos(s.yaw + a) * d) === 'grey'; let d = 0; for (const q of [0.35, 0.6, 1]) if (grey(0, far * q)) { d = q; break; } s.near = d ? 1.2 - d : 0; if (!d) return 0;
    for (const a of [0.35, 0.7, 1.05]) { const l = grey(a, far), r = grey(-a, far); if (l !== r) return (l ? -1 : 1) * Math.min(1, s.near + 0.3); } return 0;
  }
  /** One frame. want: where the stick points (null = nowhere), how: 0..1 how far, hop: jump was pressed, held: and is still down, side: -1 left .. 1 right as the thumb lies. Moves pos, sets vel. */
  function step(dt, want, how, hop, held, side = 0, halt = false) {
    const F = FEEL; out.impact = out.bump = 0; out.left = out.water = out.clean = false; let v = Math.hypot(vel.x, vel.z), way = v > 0.4 ? Math.atan2(vel.x, vel.z) : s.yaw; const err = want === null ? 0 : wrap(want - s.yaw), to = (q, x, r) => { s[q] += (x - s[q]) * (1 - Math.exp(-r * dt)); };
    if (!s.air) {
      const back = halt ? v > 0.3 : want !== null && Math.abs(err) > 2.2 && v > 2.4, reach = Math.min(F.spin, F.lat / Math.max(v, 2.5)); let ask = want === null ? 0 : clamp(err * 5.5, -reach, reach); if (back) ask *= 0.2;
      const lean = v > 2 ? shy(v) : (s.near = 0); if (lean && !back && Math.abs(err) < 0.9) ask += lean * F.shy; turn += (ask - turn) * (1 - Math.exp(-F.bite * dt)); s.yaw = wrap(s.yaw + turn * dt);
      // strokes: strong from standing, weaker the faster you are; holding a line lets you run up to the top
      const line = want !== null && !back && how > 0.8 && Math.abs(err) < 0.35; run = clamp(run + (line && v > F.stride * 0.8 ? dt / F.wind : -dt * 1.5)); const goal = (F.stride + (F.top - F.stride) * run) * (0.4 + 0.6 * how), pushing = want !== null && !back && v < goal && Math.abs(err) < 1.9; beat += dt * (3.6 - 0.14 * v);
      let a = -F.drag * v * v - F.roll - Math.abs(turn) * v * F.scrub; if (want === null) { still += dt; const k = clamp(still / F.rest[2]); a -= F.rest[0] + (F.rest[1] - F.rest[0]) * k * k; } else still = 0; if (pushing) a += F.push * (1 - (v / goal) ** 1.6) * (1 - F.beat + F.beat * 2 * Math.sin(beat) ** 2) + 0.6 + F.drag * v * v; if (back) a = -F.stop;
      v = Math.max(0, v + a * dt); if (v < 0.15 && !pushing) v = 0; way = v > 0.4 ? wrap(way + wrap(s.yaw - way) * (1 - Math.exp(-F.grip * dt))) : s.yaw; vel.x = Math.sin(way) * v; vel.z = Math.cos(way) * v;
      to('lean', clamp(turn * v / F.lat, -1, 1), 9); to('brake', back ? 1 : 0, 12); to('push', pushing ? clamp(1.15 - v / goal * 0.75) : 0, 7);
      if (hop) { vy = F.hop; s.air = true; airT = 0; const t = Math.abs(side) > 0.5 && v > 3.5 ? -Math.sign(side) : 0; s.twirl = t; }
    } else { // in the air: the flight bends a little, the body does what it likes
      airT += dt; if (want !== null && v > 1) { const bend = clamp(wrap(want - way), -1, 1) * 0.8 * how * dt; way += bend; s.yaw = wrap(s.yaw + bend); vel.x = Math.sin(way) * v; vel.z = Math.cos(way) * v; } turn *= Math.exp(-6 * dt); to('lean', 0, 6); to('brake', 0, 8); to('push', 0, 8);
    }
    const n = Math.ceil(Math.max(v, Math.abs(vy)) * dt / 0.28) || 1, h = dt / n, x0 = pos.x, z0 = pos.z, was = s.air; let g = null, hit = 0;
    for (let i = 0; i < n; i++) { const f = F.fall * (vy > 0 && held ? F.float : 1) * h; pos.x += vel.x * h; pos.z += vel.z * h; pos.y += (vy - f / 2) * h; vy -= f; g = G.world.resolve(pos, R, -5); if (pos.y - g.ground < 0.002) { hit = Math.max(hit, -vy); vy = 0; s.air = false; } else if (pos.y - g.ground > F.give) s.air = true; }
    vel.y = vy; out.ground = g.ground; out.water = g.water;
    // something solid: along it if you came in at a slant, and a bump if you did not. Nobody loses their skates over it
    const ax = (pos.x - x0) / dt, az = (pos.z - z0) / dt, got = Math.hypot(ax, az); if (v > 1 && Math.hypot(ax - vel.x, az - vel.z) > 0.22 * v + 0.3) { const left = Math.min(v, got) * 0.97; out.bump = v - left; vel.x = got > 0.1 ? ax / got * left : 0; vel.z = got > 0.1 ? az / got * left : 0; v = left; run = 0; if (left > 1.2) s.yaw = wrap(s.yaw + wrap(Math.atan2(ax, az) - s.yaw) * 0.5); }
    if (was && !s.air) { out.impact = hit; out.clean = !!s.twirl && airT > 0.45; if (out.clean && v > 0.1) { const k = Math.min(F.top + 0.6, v + F.twirl) / v; vel.x *= k; vel.z *= k; v *= k; } s.twirl = 0; }
    s.speed = v; bare = s.air || s.under() ? 0 : bare + dt; out.left = bare > 0.09; return out;
  }
  return s;
}
