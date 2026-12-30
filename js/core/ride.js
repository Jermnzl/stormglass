// The ring line: an iron millipede that goes round the Mint by itself, on time, and stops where it always stops. You get on at a platform, stand on the open deck behind the last carriage with the city going by, look about as you like, and get off again wherever it stops. It takes nobody along who has not asked, and puts nobody down in the air.
// The land: world.line = { x, y, z, r, cars, deck: [x, y, z], stops: [{ id, name, a, board: { x, y, z, ry } }], draw(M, { cars, v, haste, still, dt, bare }) }. A circle. y: the top of the rails. A place on it is an angle a: (x + r sin a, z + r cos a), and it goes towards growing a.
//   a stop's a is where the HEAD stands then, board where you stand to get on and are put down. deck: where you stand on the last carriage, in its own frame (origin on the rails, z forwards). draw gets a Matrix4 for the head, M[0], and one for every carriage behind it, CAR metres apart, every frame
// G.ride: on, at (the stop it stands at, or null), next { id, name }, left (seconds until it is there, or leaves), a (the head's angle), v (metres a second), cars (as many as you like up to MOST), deck(k) -> { x, y, z, ry } a place on the deck in the world
//   board(stop), leave(stop) for a scene: at once, without a fade          hold: true it stands, an angle: a scene moves it, null: by itself          haste(k) 0..1: faster, and from 0.25 on it stops nowhere          carry(object3D, k | null) somebody on the deck beside you: k 0 next to you, 1 at the other rail, 2 in the door
//   bus: 'ride' { on, stop, why: 'asked' | 'scene' | 'moved' }   'ride:stop' { id, name }   'ride:go' { next }   'ride:clack' { n: 0 long, 1, 2 short }          sound: train_in, train_out, rail_clack { vol, pitch }, ride_door, loop 'train' { near, speed }
// clock(line), pure: { at(t) -> { a, v, stop (index or -1), left, next }, when(a) -> t }
import * as THREE from 'three';
export const CAR = 3.63, ROUND = 96, STOP = 8, MOST = 40;
const TAU = Math.PI * 2, wrap = (a) => ((a % TAU) + TAU) % TAU, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
/** The timetable: STOP seconds at every stop, and the rest of the round shared out by how far it is. Leaves softly, comes in softly. t 0: it has just come in at the first. */
export function clock({ stops, r }) {
  const n = stops.length, moving = ROUND - STOP * n, legs = stops.map((s, i) => { const da = wrap(stops[(i + 1) % n].a - s.a) || TAU; return { a: s.a, da, T: moving * da / TAU }; }); let t0 = 0; for (const l of legs) { l.t0 = t0; t0 += STOP + l.T; }
  /** Distance and speed on a leg at the time u of T: 5 s to get going, 5 s to come in. */
  const move = (l, u) => { const f = Math.min(5, l.T / 2), v = l.da / (l.T - f); return u < f ? [v * u * u / (2 * f), v * u / f] : u > l.T - f ? [l.da - v * (l.T - u) ** 2 / (2 * f), v * (l.T - u) / f] : [v * (u - f / 2), v]; };
  const at = (t) => { t = ((t % ROUND) + ROUND) % ROUND; let i = n - 1; while (i > 0 && legs[i].t0 > t) i--; const l = legs[i], u = t - l.t0; if (u < STOP) return { a: l.a, v: 0, stop: i, left: STOP - u, next: (i + 1) % n }; const [da, w] = move(l, u - STOP); return { a: l.a + da, v: w * r, stop: -1, left: l.T + STOP - u, next: (i + 1) % n }; };
  return { at, /** The time at which it is there; at a stop: when it leaves. */ when(a) { let i = legs.findIndex((l) => wrap(a - l.a) < l.da); if (i < 0) i = 0; const l = legs[i], d = wrap(a - l.a); let x = 0, y = l.T; for (let k = 0; k < 40; k++) { const m = (x + y) / 2; if (move(l, m)[0] < d) x = m; else y = m; } return l.t0 + STOP + x; } };
}
export function createRide(G) {
  let W = null, L = null, C = null, t = 0, a = 0, v = 0, haste = 0, now = null, cars = 17, on = false, busy = false, wait = 0, joint = 0, was = -1; const M = Array.from({ length: MOST + 1 }, () => new THREE.Matrix4()), P = new THREE.Vector3(), Q = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), QQ = new THREE.Quaternion(), ONE = new THREE.Vector3(1, 1, 1), SEAT = [[0.5, 0, 0], [-0.75, 0, 0.1], [0, 0, 0.62]], held = new Map();
  const sfx = (id, o) => G.audio?.sfx?.(id, o || {}), say = (e, d) => G.bus.emit(e, d), stop = (i) => L.stops[i], find = (id) => L.stops.find((s) => s.id === id);
  function attach() { if (G.world === W) return; W = G.world; L = W?.line || null; on = busy = false; held.clear(); haste = wait = 0; api.hold = null; now = null; if (!L) return; C = clock(L); cars = L.cars || 17; t = ROUND - STOP - 14; was = -1; }      // fourteen seconds before it comes in at the last stop
  /** A place on the last carriage, in the world. */
  function deck(k, out = P) { const s = SEAT[k] || SEAT[0], d = L.deck || [0, 1.82, -2.65]; return out.set(d[0] + s[0], d[1] + s[1], d[2] + s[2]).applyMatrix4(M[cars]); }
  function place() { for (let i = 0; i <= cars; i++) { const b = a - i * CAR / L.r; P.set(L.x + Math.sin(b) * L.r, L.y, L.z + Math.cos(b) * L.r); M[i].compose(P, QQ.setFromAxisAngle(Y, b + Math.PI / 2), ONE); } }
  const heading = () => a - cars * CAR / L.r + Math.PI / 2;
  function sit() {
    on = true; const me = G.player; me.sit((dt) => { const x = me.pos.x, y = me.pos.y, z = me.pos.z; deck(0, Q); me.pos.copy(Q); me.moved.set(Q.x - x, Q.y - y, Q.z - z); me.turned = turned; const look = (G.cam?.yaw ?? 0) + Math.PI, r = me.human.root.rotation, d = Math.atan2(Math.sin(look - r.y), Math.cos(look - r.y)); r.x = r.z = 0; r.y += d * (1 - Math.exp(-5 * dt)); me.yaw = r.y; me.vel.set(0, 0, 0); });
    deck(0, Q); me.pos.copy(Q); me.yaw = me.human.root.rotation.y = heading() + 0.5; if (G.cam) { G.cam.yaw = api.lens.yaw; G.cam.snap?.(me); }
  }
  function off(s, why) { on = false; const b = s.board; G.movePlayer(b, b.ry ?? 0); say('ride', { on: false, stop: s.id, why }); }
  let turned = 0; const nearest = () => L.stops.reduce((m, s) => { const d = wrap(s.a - a); return d < m[1] ? [s, d] : m; }, [L.stops[0], 9])[0];
  const lens = { yaw: 0, pitch: 0.13, far: 1.12, over: 1.75 }, api = {
    get on() { return on; }, get at() { return now && now.stop >= 0 && api.hold === null ? stop(now.stop).id : null; }, get next() { const s = L && now && stop(now.next); return s ? { id: s.id, name: s.name } : null; }, get left() { return now ? now.left + (now.stop >= 0 ? wait : 0) : 0; }, get a() { return a; }, get v() { return v; }, get cars() { return cars; }, set cars(n) { cars = clamp(Math.round(n), 1, MOST); if (cars === (L?.cars || 17)) api.bare = false; }, /** Nothing on the roofs, so that somebody can run along them (js/core/spine.js). */ bare: false, get speeding() { return haste; }, deck: (k = 0) => { const p = deck(k, new THREE.Vector3()); return { x: p.x, y: p.y, z: p.z, ry: heading() }; }, M,
    hold: null, attach, haste(k) { k = clamp(k); if (haste >= 0.25 && k < 0.25 && C) t = C.when(a); haste = k; W?.setLine?.(k); },
    /** Behind you and outside, and level: the city goes by on the side where you look. */ get lens() { if (!L) return null; lens.yaw = heading() + Math.PI + 0.86; return lens; },
    /** The platform or the deck: may you get on, or off? */ near(p, other = 99) { if (!L || busy || api.hold !== null || !now || now.stop < 0) return null; const s = stop(now.stop); if (on) return { off: true, s, prompt: 'Get off' }; if (Math.abs(p.y - s.board.y) > 1.6) return null; if (Math.hypot(p.x - s.board.x, p.z - s.board.z) > 5.5 || other < 1.4 /* it stands for eight seconds; whoever is a little further off can be talked to afterwards */) return null; return { s, prompt: 'Get on' }; },
    /** Through the door, with a blink. It waits for you. */ async go(it) { if (busy) return; busy = G.busy = true; wait = 1e9; sfx('ride_door'); await G.ui?.fade?.(1, 0.22); if (it.off) off(it.s, 'asked'); else { sit(); say('ride', { on: true, stop: it.s.id, why: 'asked' }); } W.update?.(0.01, G.camera, G.player.pos); await G.ui?.fade?.(0, 0.35); wait = it.off ? 0 : 1; busy = G.busy = false; },
    board(id) { attach(); if (!L) return false; if (id && find(id)) { t = C.when(find(id).a) - 1.5; now = C.at(t); a = now.a; } place(); sit(); say('ride', { on: true, stop: id || null, why: 'scene' }); return true; },
    leave(id) { if (on) off(find(id) || nearest(), 'scene'); },
    carry(o, k) { if (k === null || k === undefined) held.delete(o); else held.set(o, k); },
    update(dt) {
      attach(); if (!L) return; const a0 = a, free = api.hold === null; if (on && !G.player.aboard) { on = false; say('ride', { on: false, stop: null, why: 'moved' }); }      // somebody has put you somewhere else
      if (!free) { if (typeof api.hold === 'number') a = api.hold; now ||= C.at(t); now = { ...now, stop: -1 }; }
      else if (haste >= 0.25) { a += (9.5 + 17 * haste) / L.r * dt; const s = nearest(); now = { a, stop: -1, left: wrap(s.a - a) * L.r / (9.5 + 17 * haste), next: L.stops.indexOf(s) }; was = -1; }
      else { let e = dt * (1 + haste); if (now?.stop >= 0 && wait > 0 && now.left < 1.2) { const w = Math.min(wait, e); wait -= w; e -= w; } t = (t + e) % ROUND; now = C.at(t); a = now.a; if (now.stop !== was) { const s = now.stop >= 0 && stop(now.stop), d = s ? hear() : 0; if (s && was >= -1) { say('ride:stop', { id: s.id, name: s.name }); } if (!s && was >= 0) { say('ride:go', { next: stop(now.next).id }); if (hear() > 0) sfx('train_out', { vol: hear() }); } void d; was = now.stop; } else if (now.stop < 0 && now.left < 3.4 && !coming) { coming = true; if (hear() > 0) sfx('train_in', { vol: hear() }); } if (now.stop >= 0) coming = false; }
      const da = Math.atan2(Math.sin(a - a0), Math.cos(a - a0)); turned = da; v = dt > 0 ? Math.abs(da) * L.r / dt : 0; place(); L.draw?.(M, { cars, v, haste, still: v < 0.05 ? 1 : 0, dt, bare: api.bare });
      for (const [o, k] of held) { o.position.copy(deck(k, Q)); o.rotation.y = heading() + (k === 2 ? Math.PI : 0.4); }
      // the rails: long, short-short. Loud on board, faint from the square
      joint += v * dt; if (joint > CAR * 3) { joint -= CAR * 3; beat = 0; } if (v > 1.5 && beat < 3 && joint > [0, 5.4, 7.6][beat]) { const k = hear(); if (k > 0.02) sfx('rail_clack', { vol: k * (beat ? 0.55 : 0.8), pitch: beat ? 1.12 : 0.92 }); say('ride:clack', { n: beat }); if (on) G.input.shake?.(beat ? 0 : 0.1 + haste * 0.25, beat ? 0.1 : 0.05, 45); beat++; } if (v > 0.3) { const k = hear(); if (k > 0.02) G.audio?.loop?.('train', { near: k, speed: v }); }
      // nobody stands in its way: it nudges you aside
      const p = G.player?.pos; if (p && !on && !G.player.aboard && !G.player.boots.on && p.y > L.y - 1.5 && p.y < L.y + 4) { const dx = p.x - L.x, dz = p.z - L.z, d = Math.hypot(dx, dz); if (Math.abs(d - L.r) < 2.5 && wrap(a + 3 / L.r - Math.atan2(dx, dz)) < (cars * CAR + 5) / L.r) { const to = L.r + (d < L.r ? -2.5 : 2.5); p.x = L.x + dx / d * to; p.z = L.z + dz / d * to; } }
    },
    forget() { W = L = null; on = false; held.clear(); },
  };
  let coming = false, beat = 0;
  /** How near the nearest carriage is, 0..1, for the ear. */
  function hear() { if (on) return 1; const p = G.player?.pos; if (!p || !L) return 0; const b = Math.atan2(p.x - L.x, p.z - L.z), back = wrap(a - b), long = cars * CAR / L.r, da = back < long ? 0 : Math.min(back - long, wrap(b - a)), d = Math.hypot(Math.hypot(p.x - L.x, p.z - L.z) - L.r, da * L.r, p.y - L.y); return clamp(1 - d / 70) ** 2; }
  return api;
}
