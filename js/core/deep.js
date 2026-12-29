// The bottom of the sea: long slow jumps, one kick in the middle of each, currents that carry you like a slide, and columns of bubbles that lift you, off your feet as well if you stop in one. Built like the vines (js/core/vines.js): a toy, and nothing in it can hurt you.
//   hold jump and you float; let go and you sink sooner. Press it again on the way and you kick: a second, smaller jump, once until you have stood on something (or been in a current, or in bubbles)
//   swim or fall into a current and it has you. The stick takes you to its sides, forward is faster and back slower; jump throws you out of it; at its end it lets go of you and you keep the pace
//   where there is air (inside a bell, in a hold that has been pumped dry) you walk, jump and fall as on land, without the cloak, and the helmet is off. Come up under a hole in the floor and you climb out by yourself, to the side you push towards;
//   step into the hole and you sink through it, and the bubbles under it leave you alone until you are clear of them, or kick straight up, or have stood under it for a while
// The land lists them: world.deep = true, world.currents [{ id, pts: [[x, y, z], ...], r, speed, need }] (the way it flows, through the middle of the body; need: a flag, before which it does not flow), world.bubbles [{ x, z, r, y0, top, up }], and
// world.dryAt(x, y, z): true where there is air. y is the middle of a body (MID over its feet); the edge between the two, looked at from below, is the surface of the water. Bubbles that lift you in should have their top a little over the floor.
// player.js owns the body; this file only knows about water. For the picture and the sound, live in G.player.deep: on (id | null), speed, side, kicked (0..1: how lately you kicked), bend, list [{ c, len, at(s) }], dry (you stand in air), here (you are in the water).
//   bus 'surface' { in, x, y, z }: you have gone in (true) or come out (false) at that spot of the surface          G.player.deep.helmet = true | false | null: for a scene that knows better; null, by itself. (Everybody else: `helm` on their entity, js/core/props.js)
import * as THREE from 'three';
/** Every number that decides how it feels. Metres, seconds. */
export const FEEL = {
  run: 5.4, start: 17, stop: 15, air: 7,         // over the sand: how fast, how soon, how soon you stand again; and how well you steer in open water
  jump: 6.7, float: 5.3, drop: 11, sink: 2.7, fast: 5.2,      // off the ground; the pull while jump is held, and when it is not; the fastest you sink, either way
  kick: 5.6, kicks: 1,                           // a second push, in the water
  lift: 26,                                      // how soon bubbles have you
  swift: 13, take: 7, side: 5.4, wide: 0.72,     // a current: its pace, how soon you have it, how fast you go from side to side, and how far out (of its width)
  hop: 6.4, free: 0.7, slow: 8.5, brake: 9,      // up, when you leave it with jump; how long your pace outlives it; and how fast it still is at its end, slowing over so many metres
};
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

const MID = 0.95;      // the middle of the body, over the feet
const LAND = 22, OUT = 0.55, SEARCH = 3.4;      // gravity in the air (js/core/player.js), how far over the edge you come, and how far away it may be

export function createDeep(G, pos, vel, human) {
  let W = null, list = [], climb = null, spent = null, stoodT = 0, lingers = 0, worn = false, wornT = 0, fresh = true, on = null, hush = null, hushT = 0, s = 0, u = 0, h = 0, uv = 0, hv = 0; const P = new THREE.Vector3(), T = new THREE.Vector3(), T2 = new THREE.Vector3(), R = new THREE.Vector3(), U = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
  function attach() {
    W = G.world; on = hush = climb = spent = null; b.dry = false; fresh = true; list = (W?.currents || []).map((c) => { const cv = new THREE.CatmullRomCurve3(c.pts.map((p) => new THREE.Vector3(...p)), false, 'centripetal'), len = cv.getLength(), n = Math.ceil(len / 0.6), pts = cv.getSpacedPoints(n); return { c, len, pts, n, at(s, out) { const f = clamp(s / len, 0, 1) * n, i = Math.min(n - 1, f | 0); return out.lerpVectors(pts[i], pts[i + 1], f - i); } }; }); b.list = list;
  }
  const b = {
    list, /** In the water. */ get here() { if (G.world !== W) attach(); return !!W?.deep && !b.dry; }, /** In air, at the bottom of the sea. */ dry: false, /** What a scene wants on your head: true, false, or null for what the place asks for. */ helmet: null, /** On the way out of a hole in the floor: nobody steers. */ get climbs() { return !!climb; },
    /** Once a frame, before anything else. 'in' or 'out' when you have just gone through the surface. */
    tide(dt, still) {
      if (spent && !inside(spent, 0)) spent = null;
      if (G.world !== W) attach(); let turned = null; if (W?.deep) { const dry = !!W.dryAt?.(pos.x, pos.y + MID, pos.z); if (dry !== b.dry) { b.dry = dry; turned = fresh ? null : dry ? 'out' : 'in'; climb = null; if (!fresh && !still) { G.bus.emit('surface', { in: !dry, x: pos.x, y: pos.y + MID, z: pos.z }); G.audio?.sfx('splash', { vol: Math.min(0.55, 0.12 + Math.abs(vel.y) * 0.04), pitch: 1.15 }); } } }
      const want = b.helmet ?? (!!W?.deep && !b.dry); if (want === worn) wornT = 0; else if (fresh || (wornT += dt) > 0.12) { worn = want; wornT = 0; human?.setHelm?.(want); } fresh = false; return turned;
    },
    /** You have stopped in the middle of a column: it lifts you off your feet. Whoever only runs through it goes on. */
    bubbling(dt) { const q = (W.bubbles || []).find((o) => o !== spent && (pos.x - o.x) ** 2 + (pos.z - o.z) ** 2 < o.r * o.r * 0.6 && pos.y > o.y0 - 1 && pos.y < o.top - 2); lingers = q ? lingers + dt : 0; return lingers > 0.65; },
    /** Through the surface from above: the column you are in lets you sink. */
    dive() { b.rest(); stoodT = 0; spent = (W.bubbles || []).find((q) => inside(q, 0.6)) || null; },
    /** Up through the surface. (dx, dz): where you want to go. Looks for the nearest edge to stand on, on that side if there is one, and takes you there in one hop. */
    out(dx, dz) {
      const top = pos.y + MID, want = Math.atan2(dx, dz); let best = null, least = 99; for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, off = Math.abs(Math.atan2(Math.sin(a - want), Math.cos(a - want))), x = Math.sin(a), z = Math.cos(a); for (let r = 0.6; r < SEARCH; r += 0.2) {
        P.set(pos.x + x * r, top + 0.7, pos.z + z * r); const g = W.resolve(P, 0.3, -1).ground; if (Math.abs(P.x - pos.x - x * r) + Math.abs(P.z - pos.z - z * r) > 0.02) break; /* a wall */ if (g < top - 0.45 || g > top + 1.1) continue; if (!W.dryAt(P.x, g + MID, P.z)) continue; const k = r * 0.5 + off; if (k < least) { least = k; best = { x: P.x, y: g, z: P.z }; P.x += x * 0.5; P.z += z * 0.5; const f = W.resolve(P, 0.3, -1).ground; if (Math.abs(f - g) < 0.3) { best.x = P.x; best.z = P.z; best.y = f; } /* not on the very edge */ } break; } }
      if (!best) return false; climb = best; vel.set(0, Math.sqrt(2 * LAND * Math.max(0.3, best.y + OUT - pos.y)), 0); return true;
    },
    /** One frame of that hop: straight up until your feet are over the edge, and then across. */
    climbing(dt, down) { if (!climb) return false; if (down) { climb = null; return false; } const c = climb; vel.y -= LAND * dt; if (pos.y > c.y - 0.42) { const up = Math.max(pos.y - c.y, 0), T = Math.max(0.06, (vel.y + Math.sqrt(Math.max(0, vel.y * vel.y + 2 * LAND * up))) / LAND); vel.x = (c.x - pos.x) / T; vel.z = (c.z - pos.z) / T; const v = Math.hypot(vel.x, vel.z); if (v > 7) { vel.x *= 7 / v; vel.z *= 7 / v; } } else vel.x = vel.z = 0; if (vel.y < -9) climb = null; return true; }, get on() { return on?.c.id ?? null; }, speed: 0, side: 0, bend: 0, pitch: 0, yaw: 0, kicked: 0, kicks: 0, /** Seconds left in which you keep a current's pace. */ free: 0, FEEL,
    forget() { b.bound = false; on = hush = climb = spent = null; fresh = true; b.free = b.speed = b.bend = b.kicked = 0; },
    /** Down on something: the kick is yours again. */ rest(dt = 0) { b.kicks = FEEL.kicks; b.free = 0; if (spent && (stoodT += dt) > 1.5) spent = null; },
    /** What the water does to somebody who is not standing. */
    pull(dt, held) { vel.y -= (vel.y > 0 || held ? (held ? FEEL.float : FEEL.drop) : FEEL.float * 1.5) * dt; const least = -(held ? FEEL.sink : FEEL.fast); if (vel.y < least) vel.y += (least - vel.y) * (1 - Math.exp(-6 * dt)); b.free -= dt; b.kicked = Math.max(0, b.kicked - dt / 0.55); lifted(dt); },
    kick(dx, dz, m) { if (b.kicks < 1) return false; if (m < 0.3) spent = null; /* straight up, and in again: he wants to */ b.kicks--; b.kicked = 1; vel.y = Math.max(vel.y, 0) * 0.4 + FEEL.kick; vel.x += dx * m * 2.4; vel.z += dz * m * 2.4; return true; },
    feel, take, step, leave, /** Where you are in it: how far along (metres), and how far to the right of its middle and over it. */ get s() { return s; }, get u() { return u; }, get h() { return h; },
    /** For a course: jump does not throw you out, it is a hop inside the current. */ bound: false, hop() { if (h > 0.5 || hv > 1) return false; hv = 15; return true; }, /** Something hit you: that much of your pace is left. */ slow(k) { b.speed *= k; },
  };
  const inside = (q, more) => (pos.x - q.x) ** 2 + (pos.z - q.z) ** 2 < (q.r + more) ** 2 && pos.y > q.y0 - 1 && pos.y < q.top + 1;
  function lifted(dt) { for (const q of W.bubbles || []) if (q !== spent && (pos.x - q.x) ** 2 + (pos.z - q.z) ** 2 < q.r * q.r && pos.y > q.y0 - 1 && pos.y < q.top) { vel.y = Math.min(Math.max(vel.y, vel.y + FEEL.lift * dt), Math.max(vel.y, q.up)); b.kicks = FEEL.kicks; b.lifting = q; if (pos.y > q.top - 4 && W.dryAt?.(q.x, q.top + MID, q.z)) { const k = 1 - Math.exp(-9 * dt); vel.x += ((q.x - pos.x) * 4 - vel.x) * k; vel.z += ((q.z - pos.z) * 4 - vel.z) * k; } /* a hole in a floor overhead: it takes you to the middle of it */ return; } b.lifting = null; }
  /** Does a current have you? Only its own water counts: as far out as it is wide. */
  function feel(dt) {
    if ((hushT -= dt) <= 0) hush = null; for (const r of list) { if (r === hush || (r.c.need && !G.state?.flags?.[r.c.need])) continue; let best = 1e9, k = 0; for (let i = 0; i < r.n; i += 2) { const q = r.pts[i], d = (q.x - pos.x) ** 2 + (q.y - pos.y - MID) ** 2 + (q.z - pos.z) ** 2; if (d < best) { best = d; k = i; } } if (best < (r.c.r * 0.95) ** 2 && k < r.n - 6) return { r, s: k / r.n * r.len }; } return null;
  }
  /** The way it goes at s, and what is right and up of it. */
  function way(r, at) { r.at(at, P); r.at(at + 0.9, T).sub(P).normalize(); R.crossVectors(T, UP).normalize(); U.crossVectors(R, T); }
  function take({ r, s: at }) { on = r; s = at; way(r, s); T2.set(pos.x, pos.y + MID, pos.z).sub(P); u = clamp(T2.dot(R), -r.c.r, r.c.r); h = clamp(T2.dot(U), -r.c.r, r.c.r); uv = vel.dot(R) * 0.5; hv = vel.dot(U) * 0.5; b.speed = Math.max(4, vel.dot(T)); b.kicks = FEEL.kicks; b.bend = 0; }
  /** One frame in it. (sx, sz): where the stick points on the map, m how far. 'on', or 'end': it has let go of you and vel is set. */
  function step(dt, sx, sz, m) {
    const r = on, F = FEEL, w = r.c.r * F.wide; way(r, s); const flat = Math.hypot(T.x, T.z) || 1, ahead = m * (sx * T.x + sz * T.z) / flat, across = m * (sx * R.x + sz * R.z), y0 = b.yaw; const last = Math.min(1, (r.len - s) / F.brake); b.speed += (((r.c.speed || F.swift) * last + F.slow * (1 - last)) * (1 + 0.22 * ahead) - b.speed) * (1 - Math.exp(-(last < 1 ? 5 : F.take / 3) * dt)); s += b.speed * dt;
    way(r, s); b.yaw = Math.atan2(T.x, T.z); b.pitch = Math.asin(clamp(T.y, -1, 1)); const turn = Math.atan2(Math.sin(b.yaw - y0), Math.cos(b.yaw - y0)) / Math.max(dt, 1e-3); b.bend += (clamp(turn, -3, 3) - b.bend) * (1 - Math.exp(-6 * dt));
    // the water throws you to the outside of a bend, and rocks you
    const to = clamp(across * 0.95 + b.bend * 0.32, -1, 1) * w; uv += ((to - u) * 13 - uv * 6.2) * dt; u = clamp(u + uv * dt, -w, w); hv += ((Math.sin(s * 0.21) * 0.22 - Math.abs(u / w) * -0.35) * 9 - h * 9 - hv * 5) * dt; h = clamp(h + hv * dt, -w, w); b.side = clamp(uv / F.side, -1, 1);
    T2.copy(P).addScaledVector(R, u).addScaledVector(U, h); vel.copy(T).multiplyScalar(b.speed); pos.set(T2.x, T2.y - MID, T2.z); return s >= r.len - 0.5 ? 'end' : 'on';
  }
  /** Out of it: at the end you keep the whole of your pace, with jump you go up as well. */
  function leave(hop) { const r = on; on = null; hush = r; hushT = hop ? 1.1 : 1.6; b.free = FEEL.free; if (hop) { vel.y = Math.max(vel.y * 0.4, 0) + FEEL.hop; vel.addScaledVector(R, b.side * 3); } else vel.y = Math.max(vel.y, 2.4); b.speed = 0; }
  return b;
}
