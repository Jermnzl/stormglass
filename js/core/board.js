// The slipboard. Sand that lightning has melted runs like water, so in the Vitrine you ride. Built like a toy: one thumb is enough, hills do the work, nothing hurts.
//   the stick points where you want to go, exactly as on foot. Forward pushes off and then tucks; straight back digs in; to either side carves. Let go and the hill has you
//   jump hops, and a ridge throws you: hold on for longer in the air, press again to open the cloak. Land from a glide on good sand and you ride on
//   where the land says world.sledge (the Rime) it is a sledge: you sit, the hill does nearly all of it, and it only goes down
//   player.js owns the body and calls step() instead of walking; this file only knows about sand, speed and where the board points
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }, wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
/** Every number that decides how it feels. Pairs run from barely slippery (world.slick at `runs`) to the best sand or glass (slick 1). Metres, seconds, radians. */
export const FEEL = {
  runs: 0.25,                                  // it needs ground at least this slippery
  flat: [5.6, 9.4], climb: [7.6, 5.8],         // what pushing gets you to on the level; and uphill, gentle to steep: never slower than a walk, or nobody would bother
  push: 8.5, hill: 11.5, drag: 0.024, tuck: 0.76, roll: [2.6, 0.35], coast: 1.1, dig: 11, top: 17,     // accelerations; air drag, times `tuck` when crouched; friction, and the extra when the thumb is off
  lat: 13.5, spin: 3.6, bite: 11, grip: 7.5,   // sideways pull a carve can hold, quickest turn, how fast the edge answers, how fast the way you slide follows the way you point
  hop: 6.4, fall: 14.5, float: 0.6, lip: 3.2, throw: [0.7, 0.4, 2.8],              // the hop, gravity on the board, and how much of it is left while jump is held on the way up;
                                               // a ridge that drops away under you by more than `lip` metres a second throws you: a little, more for a sharper one, and at most
  give: 0.15,                                  // the board may leave the sand by this much before you count as flying: legs are springs
  wall: 5.5, reward: 1.6, linger: 0.2,         // speed lost at once that tips you off; speed a clean landing after a real flight gives back; how long it slides on over ground that does not run
  edge: 11, hold: 1.25,                        // this near the end of the land the sand turns you along it: for every metre left, so many metres a second outward at most
};
/** The same for the sledge: heavier, longer turns, hardly any pushing with the heels, and not uphill. */
export const SLEDGE = { ...FEEL, flat: [3.4, 4.4], climb: [2.4, 0.8], push: 5.5, hill: 12.6, drag: 0.02, roll: [2.4, 0.3], dig: 9, top: 18, lat: 11.5, spin: 2.7, bite: 7, grip: 5.4, hop: 5.6 };
const E = 0.95, R = 0.4;                       // how far to either side the slope is felt; how wide you are

export function createBoard(G, pos, vel) {
  const slope = { x: 0, z: 0 }, out = { impact: 0, bump: 0, left: false, water: false, ground: 0, clean: false }; let vy = 0, turn = 0, airT = 0, thin = 0, rest = 0, tired = 0;
  const b = {
    /** Do you have one, or the loan of one? */ get owned() { const f = G.state.flags; return b.lent || !!(b.sledge ? f.rsledge || f.rhill : f.vboard); }, /** Is it a sledge here? */ get sledge() { return !!G.world?.sledge; }, lent: false, /** Under your feet, or on your back while you glide. */ on: false,
    air: false, yaw: 0, speed: 0, lean: 0, tuck: 0, brake: 0, push: 0, /** rise ahead and to the left, per metre */ ahead: 0, across: 0, slick: 0, flown: 0,
    /** Is this ground it would run on? */
    runs: (x = pos.x, z = pos.z) => (G.world?.slick?.(x, z) || 0) > FEEL.runs,
    /** Step on, pointing at yaw, with whatever speed you bring. */
    mount(yaw, more = 0) { b.on = true; b.yaw = yaw; b.air = false; b.lean = b.tuck = b.brake = b.push = turn = airT = thin = 0; const v = Math.hypot(vel.x, vel.z) + more; vel.x = Math.sin(yaw) * v; vel.z = Math.cos(yaw) * v; vy = 0; b.speed = v; feel(); },
    /** Come down on it out of the air. */
    catch(yaw, down) { const v = Math.hypot(vel.x, vel.z); b.on = true; b.yaw = v > 1 ? Math.atan2(vel.x, vel.z) : yaw; b.air = true; vy = down; airT = 0.5; thin = 0; b.speed = v; b.lean = b.tuck = b.brake = b.push = turn = 0; },
    leave() { b.on = false; b.air = false; b.speed = b.lean = b.tuck = b.brake = b.push = 0; },
    step,
  };
  /** The lie of the sand over a couple of metres, so that the facets it is drawn with are not felt. */
  function feel() { const h = G.world.heightAt; slope.x = (h(pos.x + E, pos.z) - h(pos.x - E, pos.z)) / (2 * E); slope.z = (h(pos.x, pos.z + E) - h(pos.x, pos.z - E)) / (2 * E); const s = Math.sin(b.yaw), c = Math.cos(b.yaw); b.ahead = clamp(slope.x * s + slope.z * c, -1.6, 1.6); b.across = clamp(slope.x * c - slope.z * s, -1.6, 1.6); }

  /** One frame. want: where the stick points (null = nowhere), how: 0..1 how far, hop: jump was pressed, held: and is still down. Moves pos, sets vel. */
  function step(dt, want, how, hop, held) {
    const F = b.sledge ? SLEDGE : FEEL; out.impact = out.bump = 0; out.left = out.water = out.clean = false; let v = Math.hypot(vel.x, vel.z), way = v > 0.4 ? Math.atan2(vel.x, vel.z) : b.yaw; const k = (b.slick = runny()), good = smooth(F.runs, 0.9, k), e10 = 1 - Math.exp(-10 * dt); feel(); if (want !== null) want = inland(want); const err = want === null ? 0 : wrap(want - b.yaw);

    if (!b.air) {
      const steep = Math.hypot(slope.x, slope.z), down = Math.atan2(-slope.x, -slope.z), back = want !== null && Math.abs(err) > 2.2 && v > 2.6, reach = Math.min(F.spin, F.lat / Math.max(v, 2.5));
      // which way it points: at the stick; with nobody steering, it finds the way down by itself
      let ask = want === null ? (steep > 0.09 ? clamp(wrap(down - b.yaw) * 1.6, -1, 1) * Math.min(1.5, steep * 4) * (v > 3 ? 0.4 : 1) : 0) : clamp(err * 5.5, -reach, reach); if (back) ask *= 0.3; turn += (ask - turn) * (1 - Math.exp(-F.bite * dt)); b.yaw = wrap(b.yaw + turn * dt);
      // how fast it runs
      const up = Math.max(0, b.ahead), goal = (up > 0.05 ? lerp(F.climb[0], F.climb[1], smooth(0.05, 0.65, up)) * lerp(0.8, 1, good) : lerp(F.flat[0], F.flat[1], good)) * (0.45 + 0.55 * how), tuck = want !== null && !back && how > 0.85 && Math.abs(err) < 0.5 && v > goal * 0.92 ? 1 : 0; let a = -F.hill * b.ahead / Math.sqrt(1 + b.ahead * b.ahead); const pushing = want !== null && !back && v < goal && Math.abs(err) < 1.9;
      if (pushing) a = Math.max(a, 0) + F.push * (1 - v / goal) + (a < 0 ? Math.max(a, -F.push * (1 - v / goal) * 0.5) : 0); a -= F.drag * (tuck ? F.tuck : 1) * v * v + (v > 0.05 ? lerp(F.roll[0], F.roll[1], good) + (want === null && steep < 0.12 ? F.coast : 0) + Math.abs(turn) * v * 0.05 : 0); if (back) a = -F.dig;
      v = clamp(v + a * dt, 0, F.top); if (v < 0.25 && !pushing && Math.abs(b.ahead) < 0.1) v = 0;
      // the way you slide follows the way you point, a breath later
      way = v > 0.4 ? wrap(way + wrap(b.yaw - way) * (1 - Math.exp(-F.grip * dt))) : b.yaw; vel.x = Math.sin(way) * v; vel.z = Math.cos(way) * v;
      const to = (q, x, r) => { b[q] += (x - b[q]) * (1 - Math.exp(-r * dt)); }; to('lean', clamp(-turn * v / F.lat, -1, 1), 9); to('tuck', tuck, 5); to('brake', back ? 1 : 0, 10); to('push', pushing && v < goal * 0.8 && up < 0.4 ? 1 : 0, 6);
      const rise = vel.x * slope.x + vel.z * slope.z; rest -= dt;
      if (hop) { vy = Math.max(0, rise) * 0.75 + F.hop; b.air = true; airT = 0; rest = 0.5; }
      else if (v > 7 && rest <= 0) { // over the lip of a ridge
        const h = G.world.heightAt, ux = vel.x / v, uz = vel.z / v, x = pos.x + ux * 2, z = pos.z + uz * 2, drop = rise - v * (h(x + ux * E, z + uz * E) - h(x - ux * E, z - uz * E)) / (2 * E); if (drop > F.lip) { vy = rise + Math.min(F.throw[2], F.throw[0] + (drop - F.lip) * F.throw[1]); b.air = true; airT = 0; rest = 0.5; }
      }
    } else { // in the air: turn on the spot as you like, and lean the flight a little
      airT += dt; const spin = want === null ? wrap(way - b.yaw) * 1.5 : clamp(err * 4, -2.8, 2.8); turn += (spin - turn) * e10; b.yaw = wrap(b.yaw + turn * dt); if (want !== null && v > 1) { const bend = clamp(wrap(want - way), -1, 1) * 0.75 * how * dt; way += bend; vel.x = Math.sin(way) * v; vel.z = Math.cos(way) * v; }
      b.lean += (clamp(-turn * 0.18, -0.6, 0.6) - b.lean) * e10; b.tuck += ((held ? 0.7 : 0.25) - b.tuck) * e10; b.brake *= 1 - e10; b.push *= 1 - e10;
    }

    { // the land ends: whatever speed is left over from going out goes into going along
      const B = G.world.bounds, lim = (d) => Math.max(0, d - 1.2) * F.hold; if (B) for (const [q, o, lo, hi] of [['x', 'z', B.minX, B.maxX], ['z', 'x', B.minZ, B.maxZ]]) { const m = vel[q] > 0 ? lim(hi - pos[q]) : lim(pos[q] - lo), s = Math.abs(vel[q]); if (s > m) { vel[q] = Math.sign(vel[q]) * m; vel[o] = (Math.sign(vel[o]) || 1) * Math.sqrt(vel[o] ** 2 + (s * s - m * m) * 0.8); if (!b.air) b.yaw = wrap(b.yaw + wrap(Math.atan2(vel.x, vel.z) - b.yaw) * (1 - Math.exp(-6 * dt))); } } }
    // ---- move. You always fall; the sand is what stops you, unless it drops away faster than you do: then you fly
    const n = Math.ceil(Math.max(v, Math.abs(vy)) * dt / 0.28) || 1, h = dt / n, x0 = pos.x, z0 = pos.z, was = b.air; let g = null, hit = 0;
    for (let i = 0; i < n; i++) {
      vy -= F.fall * (vy > 0 && held ? F.float : 1) * h; pos.x += vel.x * h; pos.z += vel.z * h; pos.y += vy * h; g = G.world.resolve(pos, R, -5); const rate = vel.x * slope.x + vel.z * slope.z;
      if (pos.y - g.ground < 0.002) { if (vy < rate) { hit = Math.max(hit, rate - vy); vy = rate; } b.air = false; } else if (pos.y - g.ground > F.give) b.air = true;
    }
    vel.y = vy; out.ground = g.ground; out.water = g.water;
    // something solid: go on along it, and only a real crash tips you off
    const ax = (pos.x - x0) / dt, az = (pos.z - z0) / dt, got = Math.hypot(ax, az); if (v > 1 && Math.hypot(ax - vel.x, az - vel.z) > 0.22 * v + 0.3) { const left = Math.min(v, got); out.bump = v - left; vel.x = got > 0.1 ? ax / got * left * 0.96 : 0; vel.z = got > 0.1 ? az / got * left * 0.96 : 0; v = left * 0.96; if (left > 1.2) b.yaw = wrap(b.yaw + wrap(Math.atan2(ax, az) - b.yaw) * 0.35); }
    if (was && !b.air) { // down again. A slope that falls away under you turns the drop into speed; coming down crossed costs some
      out.impact = hit; const s2 = 1 + slope.x * slope.x + slope.z * slope.z, along = v > 0.5 ? (vel.x * slope.x + vel.z * slope.z) / v : 0, off = v > 1 ? Math.abs(wrap(Math.atan2(vel.x, vel.z) - b.yaw)) : 0, gain = clamp(hit * Math.max(0, -along) / s2 * 0.55, 0, 3) - clamp(hit - 9, 0, 6) * 0.25; out.clean = airT > 0.55 && off < 0.6;
      const v2 = clamp((v + gain + (out.clean ? F.reward : 0)) * (off > 0.5 ? Math.max(0.6, Math.cos(Math.min(off, 1.2))) : 1), 0, F.top); if (v > 0.1) { vel.x *= v2 / v; vel.z *= v2 / v; } v = v2; b.flown = airT; airT = 0;
    }
    tired = b.sledge && !b.air && v < 1.8 && b.ahead > 0.1 && how > 0.3 ? tired + dt : 0; if (tired > 0.5) { tired = 0; out.left = true; }      // nobody rides a sledge uphill: up you get
    b.speed = v; thin = b.air || runny() > F.runs ? 0 : thin + dt; if (thin > (b.sledge ? 1.2 : F.linger) || (thin > 0 && v < 2) || out.bump > F.wall) out.left = true; return out;
  }
  /** How well the ground runs. The steep side of a dune is loose, not slippery, but nobody stops half way down one. */
  function runny() { const k = G.world.slick?.(pos.x, pos.z) || 0; return k > 0.02 && Math.hypot(slope.x, slope.z) > 0.8 ? Math.max(k, 0.5) : k; }
  /** Near the end of the land the way out bends round until it runs along the edge. */
  function inland(want) {
    const B = G.world.bounds; if (!B) return want; let x = Math.sin(want), z = Math.cos(want); const near = (d) => clamp(1 - (d - 1.5) / FEEL.edge), ox = x > 0 ? near(B.maxX - pos.x) : near(pos.x - B.minX), oz = z > 0 ? near(B.maxZ - pos.z) : near(pos.z - B.minZ);
    if (ox <= 0 && oz <= 0) return want; x *= 1 - ox * 1.15; z *= 1 - oz * 1.15; return Math.hypot(x, z) < 0.05 ? want + Math.PI : Math.atan2(x, z);
  }
  return b;
}
