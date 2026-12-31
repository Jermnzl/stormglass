// Riding an omen. Built like a toy: one thumb is enough. The stick points where you want to go, exactly as on foot; a light touch trots, a full push gallops; jump jumps, and holding it goes further; let go and it slows down by itself.
// Nobody is ever thrown off. On and off with the same button as every other thing you ride ('board').
//   the land: world.mounts = [{ id, x, z, ry }], omens that stand about and may be ridden. Whistle (the button, with none beside you) and the nearest one comes running
//   player.js owns the body and calls step() instead of walking; this file only knows about speed, where it points, and the ground
//          world.vents = [{ x, z, r, up }], springs that throw whoever gallops over them that fast into the air
//   G.player.mount: on, id, near (the one you could get on to), yaw, speed, air, pose (what the rider's rig wants: js/humans/saddle.js), list (all of them), whistle(), top()
import * as THREE from 'three';
import { makeOmen, loadOmens } from '../creatures/index.js';
const TAU = Math.PI * 2, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
/** Every number that decides how it feels. Metres, seconds, radians. */
export const FEEL = {
  trot: 4.4, start: 10, stop: 9, dig: 20,         // what a light touch gets you; how fast it gathers speed, lets it go, and pulls up when you point straight back
  spin: [4.2, 1.75], bite: 9,                     // how fast it can turn: standing, and at full gallop; how fast it answers
  fall: 19, float: 0.62, lip: 0.85,               // gravity, and how much of it is left on the way up while jump is held; how much of a climb it takes along into the air over an edge
  wind: 1.12, warm: 2.2,                          // after so many seconds of galloping it runs this much faster
  bump: 0.35, near: 3.4, up: 0.42,                // speed left after running into something; how close you have to stand to get on; seconds to get on
};
/** Who can be ridden: z where you sit (metres, forwards), tuck: what makes itself small meanwhile, because it would stand between you and the lens, top speed, jump, turn: how nimble. More of them when chapter nine is built. */
export const SEATS = {
  brambleryx: { z: -0.12, top: 11.5, jump: 8.9, turn: 1.12 },
  stampede: { z: -0.1, top: 13.5, jump: 8.0, turn: 0.95 },
  thundermoor: { z: 0.5, w: 0.5, bone: 'trunk', tuck: { cloud: 0.001, stone: 0.4 }, top: 10.2, jump: 7.4, turn: 0.82 },
  aurorochs: { z: -0.1, top: 11, jump: 7.8, turn: 0.9 },
  marathorn: { z: 0, top: 13, jump: 9, turn: 1.1 },
  avalanthus: { z: 0, top: 10.4, jump: 7.6, turn: 0.86 }, tuskboggan: { z: 0, top: 11.6, jump: 7.4, turn: 0.86 }, yakkordion: { z: 0, top: 10.6, jump: 7.8, turn: 0.95 }, candelhart: { z: 0, top: 12.4, jump: 8.8, turn: 0.95 }, tuskpayer: { z: 0, top: 11.6, jump: 7.6, turn: 0.95 }, equaniphant: { z: 0, top: 10.2, jump: 7.2, turn: 0.8 }, roarsette: { z: 0, top: 12.4, jump: 8.8, turn: 1.15 }, enormouse: { z: 0, top: 11, jump: 9.2, turn: 0.95 }, trunkcall: { z: 0, top: 10.4, jump: 7.4, turn: 0.84 }, wickerwhelm: { z: 0, top: 10.6, jump: 7.6, turn: 0.85 }, cashmere: { z: 0, top: 11.8, jump: 8.8, turn: 1.1 }, steepletide: { z: 0, top: 10.2, jump: 7.4, turn: 0.85 }, grimforge: { z: -0.3, top: 10.2, jump: 7.6, turn: 0.95 },
};
const R = 0.66, E = 0.9;
/** The back of an omen: a point on it that goes along with the bone it belongs to, and how wide it is there. */
export function seatOf(rig, z, name) {
  rig.root.updateMatrixWorld(true); const ray = new THREE.Raycaster(), hit = (o, d) => { ray.set(rig.root.localToWorld(o), d.transformDirection(rig.root.matrixWorld)); let best = null; rig.root.traverse((m) => { if (!m.isMesh || !m.visible || m.material?.side === THREE.BackSide) return; for (const h of ray.intersectObject(m, false)) if (!best || h.distance < best.distance) best = h; }); return best; };
  const V = (x, y, q) => new THREE.Vector3(x, y, q), h = hit(V(0, rig.height + 3, z), V(0, -1, 0)); if (!h) return null; const p = h.point.clone(), at = rig.root.worldToLocal(p.clone()); let bone = null; if (h.object.isSkinnedMesh) { const g = h.object.geometry.attributes; bone = h.object.skeleton.bones[g.skinIndex.getX(h.face.a)]; if (name) bone = h.object.skeleton.bones.find((q) => q.name === name) || bone; }
  const w = [1, -1].map((s) => { const q = hit(V(s * 4, at.y - 0.28, z), V(-s, 0, 0)); return q ? Math.abs(rig.root.worldToLocal(q.point.clone()).x) : 0.3; }); return { bone, on: bone ? bone.worldToLocal(p.clone()) : null, rest: at, w: clamp(Math.min(...w), 0.16, 0.5) };
}
/** How fast the ground goes by under its feet in one of its clips, if the feet are not to slide: how fast whatever touches the floor goes backwards while it is down there. */
function natural(rig, clip) {
  const D = rig.durs[clip] || 1, P = new THREE.Vector3(), feet = []; rig.root.updateMatrixWorld(true);
  rig.root.traverse((m) => { if (!m.isSkinnedMesh || !m.visible || m.userData.isOutline) return; const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i += 5) { m.getVertexPosition(i, P); rig.root.worldToLocal(m.localToWorld(P)); if (P.y < rig.height * 0.05) feet.push({ m, i, y: 0, z: 0 }); } }); const some = feet.filter((_, k) => k % Math.ceil(feet.length / 60) === 0), v = []; rig.play(clip, { restart: true }); for (let i = 0; i < 6; i++) rig.update(0.1);
  for (let i = 0; i <= 24; i++) { rig.update(D / 24); rig.root.updateMatrixWorld(true); for (const f of some) { f.m.getVertexPosition(f.i, P); rig.root.worldToLocal(f.m.localToWorld(P)); if (i && P.y < rig.height * 0.07 && f.y < rig.height * 0.07 && P.z < f.z) v.push((f.z - P.z) / (D / 24)); f.y = P.y; f.z = P.z; } } rig.play('idle'); v.sort((a, b) => a - b); return Math.max(0.6, v[Math.floor(v.length * 0.7)] || 1);
}

export function createMount(G, pos, vel) {
  const out = { impact: 0, water: false, bump: 0, ground: 0, hop: false, vent: false }, P = new THREE.Vector3(), from = new THREE.Vector3(); let W = null, vy = 0, turn = 0, airT = 0, climb = 0, hot = 0, rise = 0, leapt = false, hoof = -1, sy = 0, coming = null;
  const m = {
    on: false, id: null, now: null, near: null, list: [], yaw: 0, speed: 0, air: false, lean: 0, ahead: 0, dig: 0, pose: { y: 1, z: 0, w: 0.3, lean: 0, go: 0, beat: 0, pitch: 0, dig: 0 },
    /** There is somebody here who can be ridden. */ get owned() { return m.list.length > 0 && !G.world?.within?.(pos); }, top: () => (m.now ? m.now.s.top : 11),
    /** Other omens to ride than a moment ago (js/story/nine.js): theirs go, the new ones come. */ again() { if (m.on) return; for (const n of m.list) { n.rig.root.removeFromParent(); n.rig.dispose?.(); } m.list = []; m.near = coming = W = null; }, /** The one you rode last stands where you stand. */ bring(yaw) { const n = m.list.find((q) => q.id === m.id) || m.list[0]; if (!n) return false; n.rig.root.position.copy(pos); n.yaw = yaw; n.v = 0; m.near = n; return true; }, whistle, get: on, leave, step, tick, /** Put somewhere else by the game: not on anything any more, and whoever you rode stands where it was. */ forget() { if (m.now) { m.now.v = 0; gait(m.now, 0); } m.on = false; m.now = null; m.speed = 0; }, get rise() { return rise; },
  };
  /** Bodies for whoever this land has standing about. */
  function attach() {
    if (G.world === W) return; W = G.world; m.on = false; m.now = m.near = coming = null; m.list = []; const want = (W?.mounts || []).filter((q) => SEATS[q.id]); if (!want.length) return; const here = W;
    loadOmens(want.map((q) => q.id)).then(() => { if (G.world !== here) return; for (const q of want) { const rig = makeOmen(q.id, { quality: G.quality }), y = W.resolve(P.set(q.x, 30, q.z), 0.3, -1).ground; rig.root.position.set(q.x, y, q.z); rig.root.rotation.order = 'YXZ'; rig.root.rotation.y = q.ry || 0; rig.play('idle'); rig.update(0.016); const s = SEATS[q.id], seat = seatOf(rig, s.z, s.bone); if (!seat) continue; if (s.w) seat.w = s.w; const n = { id: q.id, rig, s, seat, walk: natural(rig, 'walk'), run: natural(rig, 'run'), yaw: q.ry || 0, v: 0, t: 0, small: 0 }; (W.group || G.scene).add(rig.root); rig.root.traverse((o) => { if (o.isMesh) o.castShadow = true; }); m.list.push(n); } }).catch((e) => console.error(e));
  }
  /** The ones nobody is sitting on: they breathe, and come when you whistle. */
  function tick(dt) {
    attach(); let best = null, far = FEEL.near; for (const n of m.list) { if (n === m.now) continue; const r = n.rig.root; if (n === coming) come(n, dt); else if (n.v > 0) { n.v = Math.max(0, n.v - 9 * dt); go(n, n.v, dt); } n.rig.update(dt); tuck(n, false, dt); const d = Math.hypot(r.position.x - pos.x, r.position.z - pos.z); if (d < far && Math.abs(r.position.y - pos.y) < 2) { far = d; best = n; } } m.near = best;
  }
  function whistle() { let best = null, far = 1e9; for (const n of m.list) { const r = n.rig.root.position, d = Math.hypot(r.x - pos.x, r.z - pos.z) * (n.id === m.id ? 0.4 : 1); if (d < far) { far = d; best = n; } } if (!best) return false; coming = best; best.t = best.v = 0; G.audio?.sfx?.('wind_in'); return true; }
  function come(n, dt) {
    const r = n.rig.root, dx = pos.x - r.position.x, dz = pos.z - r.position.z, d = Math.hypot(dx, dz); if (d < 2.3 || (n.t += dt) > 12) { coming = null; gait(n, 0); return; } if (n.t > 1.2 && d > 26) { const y = G.cam?.yaw ?? 0; r.position.set(pos.x + Math.sin(y) * 17, pos.y + 2, pos.z + Math.cos(y) * 17); }      // from far away it takes the short way: from behind your back
    n.yaw += wrap(Math.atan2(dx, dz) - n.yaw) * (1 - Math.exp(-6 * dt)); go(n, Math.min(14, 3 + d * 1.1), dt);
  }
  /** By itself, straight on. */
  function go(n, v, dt) { const r = n.rig.root; r.rotation.set(0, n.yaw, 0); P.set(r.position.x + Math.sin(n.yaw) * v * dt, r.position.y + 0.3, r.position.z + Math.cos(n.yaw) * v * dt); const g = G.world.resolve(P, 0.5, -1); r.position.set(P.x, g.ground, P.z); gait(n, v); }
  function tuck(n, on, dt) { if (!n.s.tuck) return; n.small = clamp(n.small + (on ? 3 : -3) * dt); for (const b in n.s.tuck) n.rig.bones[b].scale.multiplyScalar(lerp(1, n.s.tuck[b], n.small)); }
  /** Legs that keep time with the ground. */
  function gait(n, v) { const a = n.rig, clip = v < 0.35 ? 'idle' : v < (a.cur.name === 'run' ? 4.6 : 5.6) ? 'walk' : 'run'; if (a.cur.name !== clip) a.play(clip); a.cur.speed = clip === 'idle' ? 1 : clamp(v / n[clip], 0.6, clip === 'run' ? 2.1 : 2.4); }
  /** On to its back. */
  function on(n = m.near) {
    if (!n) return false; from.copy(pos); m.now = n; m.id = n.id; m.on = true; coming = null; rise = 0; n.v = 0; m.yaw = n.yaw; vel.set(0, 0, 0); m.speed = 0; m.air = false; vy = turn = airT = climb = hot = 0; m.lean = m.dig = 0; hoof = -1; return true;
  }
  /** Down again, on whichever side there is room: over the side, and it trots to a stop by itself. */
  function leave() {
    const n = m.now; if (!n) return; m.on = false; m.now = null; n.yaw = m.yaw; n.v = m.speed; const r = n.rig.root; r.rotation.x = r.rotation.z = 0; let s = 1; for (const k of [1, -1]) { P.set(pos.x + Math.cos(m.yaw) * 1.5 * k, pos.y + 0.4, pos.z - Math.sin(m.yaw) * 1.5 * k); const x = P.x, z = P.z, g = G.world.resolve(P, 0.4, -1); if (Math.hypot(P.x - x, P.z - z) < 0.4 && Math.abs(g.ground - pos.y) < 1.2 && !g.water) { s = k; break; } }
    pos.y += Math.max(0, m.pose.y - 0.75); vel.set(vel.x * 0.35 + Math.cos(m.yaw) * 3.2 * s, 2.6, vel.z * 0.35 - Math.sin(m.yaw) * 3.2 * s); m.speed = 0;
  }

  /** One frame. want: where the stick points (null = nowhere), how: 0..1 how far, hop: jump was pressed, held: and is still down. Moves pos, sets vel. */
  function step(dt, want, how, hop, held) {
    const n = m.now, s = n.s, F = FEEL, h = G.world.heightAt; out.impact = out.bump = 0; out.water = false; let v = m.speed; const err = want === null ? 0 : wrap(want - m.yaw), back = want !== null && Math.abs(err) > 2.25 && v > 4;
    if (rise < 1) { rise = Math.min(1, rise + dt / F.up); const e = rise * rise * (3 - 2 * rise); pos.lerpVectors(from, n.rig.root.position, e); vel.set(0, 0, 0); out.ground = pos.y; sy = n.rig.root.position.y; m.look(dt, 0); return out; }
    // where it points: quick on its feet when slow, in wide bends when fast
    const reach = lerp(F.spin[0], F.spin[1], smooth(1.5, 9, v)) * s.turn * (m.air ? 0.45 : 1), ask = want === null ? 0 : clamp(err * 4.6, -reach, reach) * (back ? 0.35 : 1); turn += (ask - turn) * (1 - Math.exp(-F.bite * dt)); m.yaw = wrap(m.yaw + turn * dt);
    const x = pos.x, z = pos.z, sn = Math.sin(m.yaw), cs = Math.cos(m.yaw), a = clamp((h(x + sn * E, z + cs * E) - h(x - sn * E, z - cs * E)) / (2 * E), -1.2, 1.2); m.ahead += ((m.air ? clamp(vy * 0.05, -0.5, 0.5) : a) - m.ahead) * (1 - Math.exp(-(m.air ? 5 : 11) * dt));
    const full = want !== null && how > 0.9 && Math.abs(err) < 1.2; hot = full && !m.air ? Math.min(1, hot + dt / F.warm) : Math.max(0, hot - dt * (full ? 0 : 1.5)); const goal = want === null ? 0 : back ? 0 : lerp(how * F.trot * 1.6, s.top * lerp(1, F.wind, smooth(0.4, 1, hot)), smooth(0.45, 0.95, how)) * (1 - 0.28 * clamp(m.ahead, 0, 1)) * (1 - 0.35 * smooth(0.9, 2.2, Math.abs(err)));
    if (!m.air) v = v < goal ? Math.min(goal, v + F.start * (1 - 0.45 * v / s.top) * dt) : Math.max(goal, v - (back ? F.dig : F.stop) * dt); m.dig += ((back ? 1 : 0) - m.dig) * (1 - Math.exp(-9 * dt)); m.lean += (clamp(turn * v / 15, -1, 1) - m.lean) * (1 - Math.exp(-7 * dt));
    vel.x = sn * v; vel.z = cs * v;
    out.hop = out.vent = false; if (hop && (!m.air || (airT < 0.14 && !leapt))) { vy = s.jump + clamp(climb, 0, 3) * 0.5; m.air = leapt = out.hop = true; airT = 0; }
    if (!m.air) for (const u of G.world.vents || []) if ((pos.x - u.x) ** 2 + (pos.z - u.z) ** 2 < u.r * u.r) { vy = u.up; m.air = leapt = out.vent = true; airT = 0; if (v < 6 && want !== null) v = 6; break; }      // a hot spring underfoot throws you up
    const k = Math.ceil(Math.max(v, Math.abs(vy)) * dt / 0.28) || 1, q = dt / k, was = m.air, y0 = pos.y; let g = null, hit = 0;
    for (let i = 0; i < k; i++) { if (m.air) { vy -= F.fall * (vy > 0 && held ? F.float : 1) * q; pos.y += vy * q; } pos.x += vel.x * q; pos.z += vel.z * q; g = G.world.resolve(pos, R, m.air ? vy : -0.1); if (m.air) { if (vy <= 0 && (g.onGround || pos.y <= g.ground + 0.01)) { hit = -vy; pos.y = g.ground; m.air = leapt = false; vy = 0; } } else if (!g.onGround && pos.y > g.ground + 0.3) { m.air = true; airT = 0; vy = clamp(climb * F.lip, 0, 7); } else pos.y = g.ground; }
    out.ground = g.ground; out.water = g.water; if (was && !m.air) out.impact = hit; airT = m.air ? airT + dt : 0; climb += ((m.air ? 0 : (pos.y - y0) / dt) - climb) * (1 - Math.exp(-16 * dt)); vel.y = m.air ? vy : 0;
    // something solid: along it, and slower
    const ax = (pos.x - x) / dt, az = (pos.z - z) / dt, got = Math.hypot(ax, az); if (v > 1.5 && got < v * 0.72) { out.bump = v - got; v = Math.max(got, v * (1 - (1 - F.bump) * dt * 9)); hot = 0; } m.speed = v; m.look(dt, v); return out;
  }
  /** The omen under you, and what the rider is told. */
  m.look = (dt, v) => {
    const n = m.now, a = n.rig, r = a.root, up = rise < 1; gait(n, m.air ? Math.max(5, v) : Math.max(v, Math.abs(turn) * 1.1)); if (m.air) a.cur.speed *= 0.35; if (m.dig > 0.5 && v > 1) a.cur.speed = 0.5;
    if (!up) { sy += (pos.y - sy) * (m.air ? 1 : 1 - Math.exp(-22 * dt)); r.position.set(pos.x, m.air ? pos.y : Math.max(sy, pos.y - 0.12), pos.z); } r.rotation.y = m.yaw; r.rotation.x = -Math.atan(m.ahead) * 0.9 - 0.10 * m.dig; r.rotation.z = -0.13 * m.lean; a.update(dt); tuck(n, true, dt); r.updateMatrixWorld(true);
    const S = n.seat, u = m.pose, e = rise * rise * (3 - 2 * rise), k = up ? 1 : 1 - Math.exp(-26 * dt); if (S.bone) S.bone.localToWorld(P.copy(S.on)); else r.localToWorld(P.copy(S.rest)); const y = P.y - r.position.y, z = (P.x - r.position.x) * Math.sin(m.yaw) + (P.z - r.position.z) * Math.cos(m.yaw);
    u.y += (lerp(0.75, y, e) + (up ? Math.sin(rise * Math.PI) * 0.5 : 0) - u.y) * k; u.z += (z * e - u.z) * k; u.w = S.w * e; u.lean = -m.lean; u.go = smooth(4, n.s.top, v); u.beat = (a.cur.t / (a.durs[a.cur.name] || 1)) % 1; u.pitch = Math.atan(m.ahead) * 0.8; u.dig = m.dig;
    // hooves
    m.beat = null; if (!m.air && v > 0.6) { const b = a.cur.name === 'run' ? (u.beat < 0.16 ? 0 : u.beat < 0.33 ? 1 : 2) : Math.floor(u.beat * 4); if (b !== hoof) { hoof = b; m.beat = a.cur.name; } }
  };
  return m;
}
