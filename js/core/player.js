// Third-person movement: run, coyote jumps, storm-cloak glide, updrafts, splash rescue, the slipboard or sledge (js/core/board.js), the wire-hook (js/core/wires.js), skates (js/core/skates.js), vines and bouncing caps (js/core/vines.js), floors that turn (js/core/rings.js), the bottom of the sea (js/core/deep.js), iron boots (js/core/boots.js), the ring train (js/core/ride.js). Plus the follow camera.
import * as THREE from 'three';
import { lensNear } from './toon.js';
import { createBoard } from './board.js';
import { createWires, HANG } from './wires.js';
import { createKite } from './kite.js';
import { createSkates } from './skates.js';
import { createVines } from './vines.js';
import { createDeep } from './deep.js';
import { createBoots } from './boots.js'; import { createMount } from './mount.js';
const G_ACC = 22, JUMP = Math.sqrt(2 * G_ACC * 1.45), RUN = 5.6, SPRINT = 7.4, WALK = 2.6, GLIDE = 8, GLIDE_FALL = 1.2, R = 0.4, SOFT = 0.17, SHOES = 0.62;   // SOFT: how much of your pace the loosest dune sand takes when you go on foot. SHOES: what is left of it in boots on ice
const lerpAngle = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;

export function createPlayer(G, human) {
  const pos = human.root.position, vel = new THREE.Vector3(), last = new THREE.Vector3(), safe = new THREE.Vector3();
  let gy = 0, gv = 0, pace = 0, foot = 0, skid = 0, coyote = 0, buffer = 0, gliding = false, grounded = true, airT = 0, safeT = 0, anim = 'idle', linked = true, flown = false, fromY = 0, lostT = 0, openT = 0, hang = 0, soft = 0, runout = 0, swift = 0, opened = false, easing = 0; const held = new THREE.Vector3(), board = createBoard(G, pos, vel), wire = createWires(G, pos, vel), kite = createKite(G, pos, vel), skates = createSkates(G, pos, vel), vines = createVines(G, pos, vel), brine = createDeep(G, pos, vel, human), boots = createBoots(G, pos, vel), mount = createMount(G, pos, vel); human.root.rotation.order = 'YXZ';   // linked: there is a dry way from here back to the island (js/core/land.js)
  /** Always back to somewhere you can walk on from. */
  /** Not on the very edge of a quay: whoever is carried back there with the stick still held would go straight in again. */
  const rim = new THREE.Vector3(), firm = () => { for (let i = 0; i < 4; i++) { rim.set(pos.x + [0.8, -0.8, 0, 0][i], pos.y + 0.3, pos.z + [0, 0, 0.8, -0.8][i]); const g = G.world.resolve(rim, 0.05, -1); if (g.water || g.ground < pos.y - 1 || skates.thin(rim.x, rim.z)) return false; } return true; };
  const home = () => { const n = G.land && (!G.land.linked(safe) || skates.thin(safe.x, safe.z)) ? G.land.near(safe.x, safe.z) : safe; p.place(new THREE.Vector3(n.x, n.y, n.z)); };
  // ---- over a sea of cloud (world.cloud) nobody falls to their death. The wind takes you back the way you came down, up over the edge and on to your feet; far out, where you folded the kite yourself, it throws you up again with the kite open
  let trail = [], trailT = 0, caught = null; const DROP = 34, FAR = 30;
  function wander(dt) { if (G.world.cloud === undefined) return false; if (grounded || kite.on) { trail.length = 0; trailT = 0; return false; } if ((trailT -= dt) <= 0) { trailT = 0.07; trail.push(pos.clone()); } return !gliding && fromY - pos.y > DROP && G.world.heightAt(pos.x, pos.z) < G.world.cloud; }
  function rescue() {
    const out = !G.race?.on && G.world.points?.[G.world.washed];      // where swimmers are fished out, if the land has such a place
    if (G.world.cloud === undefined) { G.audio?.sfx('splash'); if (out) { p.place(new THREE.Vector3(out.x, out.y, out.z), out.ry ?? p.yaw); if (G.cam) { G.cam.yaw = p.yaw + Math.PI; G.cam.snap(p); } } else home(); G.bus.emit('splash'); return; } G.audio?.sfx('updraft'); G.bus.emit('splash'); const n = G.land && !G.land.linked(safe) ? G.land.near(safe.x, safe.z) : safe, top = trail[0] || pos;
    if (Math.hypot(top.x - n.x, top.z - n.z) > FAR && kite.ready) { p.yaw = Math.atan2(n.x - pos.x, n.z - pos.z); vel.set(Math.sin(p.yaw) * 8, 0, Math.cos(p.yaw) * 8); pos.y = Math.max(pos.y, G.world.cloud + 0.6); trail.length = 0; grounded = false; lift(true, 'thrown'); kite.toss(15); return; }
    const way = trail.slice().reverse(), end = new THREE.Vector3(n.x, n.y, n.z); if (Math.hypot(top.x - n.x, top.z - n.z) > FAR) way.length = 0; way.unshift(pos.clone()); way.push(end.clone().lerp(top, 0.5).setY(Math.max(n.y, top.y) + 1.9), end.clone().setY(end.y + 0.9), end); const len = [0]; for (let i = 1; i < way.length; i++) len.push(len[i - 1] + way[i].distanceTo(way[i - 1])); caught = p.carried = { way, len, t: 0, secs: Math.min(1.9, 0.75 + len.at(-1) * 0.017), end }; gliding = false; human.setCloak?.(false); anim = ''; p.setAnim('fall');
  }
  /** One frame in the arms of the wind. */
  function carrying(dt) {
    const c = caught; c.t += dt; const u = Math.min(1, c.t / c.secs), e = u * u * (3 - 2 * u), s = e * c.len.at(-1); let i = 1; while (i < c.len.length - 1 && c.len[i] < s) i++; const k = (s - c.len[i - 1]) / (c.len[i] - c.len[i - 1] || 1); last.copy(pos); pos.lerpVectors(c.way[i - 1], c.way[i], Math.min(1, k)); vel.subVectors(pos, last).divideScalar(Math.max(dt, 1e-3));
    human.root.rotation.x += ((u < 0.8 ? -0.35 : 0) - human.root.rotation.x) * (1 - Math.exp(-6 * dt)); G.audio?.loop?.('windroad', { near: 0.8, speed: 14 }); human.update(dt); if (u >= 1) { const y = p.yaw; p.place(c.end, y); human.land?.(3); G.vfx?.ambient?.dust?.(pos, 5); G.audio?.sfx('land'); grounded = true; anim = ''; p.setAnim('idle'); }
  }
  /** Whatever was under you, and whether there is a dry way home from it. A long drop or a glide may end on a rock in the surf: that is no place for the sea to carry anybody back to. */
  function footing(g, was, dt) {
    if (!G.land || G.land.has(pos.x, pos.z, pos.y)) linked = true; else if (!was && (flown || fromY - pos.y > 1.3)) linked = false; flown = false; fromY = pos.y;
    if (linked) { lostT = 0; if ((safeT += dt) > 0.6 && !g.water && !skates.thin()) { safeT = 0; if (firm() || pos.distanceToSquared(safe) > 100) safe.copy(pos); } } else if (lostT < 5 && (lostT += dt) >= 5) G.bus.emit('stranded', { pos });
  }
  /** The board under the feet, or away. The rig (js/humans/slipboard.js) turns idle, jump, fall and glide into riding poses by itself, and lies the board along the slope. */
  const show = (on) => { if (human.sledgeOn || (board.sledge && human.setSledge)) human.setSledge(on); else human.setBoard?.(on); human.lean = 0; human.slope = human.rush = human.climb = undefined; };
  /** On or off the board. Off: a few running steps carry your speed away. */
  /** What is under your feet, for the ear. Shallow water is water, whatever the bottom is made of. */
  const tread = (g) => (g.depth > 0.05 && !g.surface && !G.world.ice ? 'water' : G.world.surfaceAt?.(pos.x, pos.z) || 'sand');
  function ride(on, why = '') {
    if (on === board.on) return; if (on) { board.mount(p.yaw, 2.2); show(true); human.play('idle'); anim = 'idle'; if (human.squashV !== undefined) human.squashV -= 1.4; gv = pace = 0; }
    else { board.leave(); show(false); if (human.step !== undefined) human.step = 0; runout = 0.55; vel.y = 0; gy = pos.y; gv = 0; } G.audio?.sfx(board.sledge ? (on ? 'sledge_on' : 'sledge_off') : on ? 'board_on' : 'board_off'); G.bus.emit('board', { on, why });
  }
  /** One frame on the board. False: it has let go of you, and this frame is an ordinary one. */
  function riding(dt, cam, free, mag, wx, wz) {
    if (easing > 0) { easing -= dt; mag = 0; const k = Math.exp(-2.6 * dt); vel.x *= k; vel.z *= k; } const inp = G.input, was = grounded, push = Math.min(1, Math.max(0, (mag - 0.12) / 0.7)); buffer = free && inp.hit('jump') ? 0.14 : buffer - dt; coyote = grounded ? 0.12 : coyote - dt; last.copy(pos);
    if (buffer > 0 && coyote <= 0 && airT > 0.18 && G.state.flags.cloak) { gliding = opened = true; buffer = 0; swift = Math.max(0, Math.hypot(vel.x, vel.z) - GLIDE); human.lean = 0; human.slope = human.rush = human.climb = undefined; human.setCloak?.(true); G.audio?.sfx('glide'); return false; }       // open the cloak; the board stays on your feet
    const hop = buffer > 0 && coyote > 0; if (hop) { buffer = coyote = 0; G.audio?.sfx('jump'); if (human.squashV !== undefined) human.squashV += 1.8; }
    const g = board.step(dt, mag > 0.12 ? Math.atan2(wx, wz) : null, push * push * (3 - 2 * push), hop, inp.jumpHeld); if (free) G.props?.apart?.(pos);
    p.yaw = board.yaw; grounded = !board.air;
    if (grounded) { if (!was) { airT = 0; const hard = g.impact; if (hard > 2) { human.land?.(hard * 0.8); G.audio?.sfx('board_land', { vol: Math.min(1, 0.25 + hard / 12) }); (G.vfx?.ambient?.boardland || G.vfx?.ambient?.dust)?.(pos, hard); } if (g.clean) { G.audio?.sfx('board_clean'); G.bus.emit('board:clean', { secs: board.flown }); } } footing({ water: g.water }, was, dt); } else airT += dt;
    if (g.water) { ride(false, 'water'); G.audio?.sfx('splash'); home(); G.bus.emit('splash'); }
    else if (g.left && grounded) { if (g.bump > 5.5) { vel.x *= -0.25; vel.z *= -0.25; human.land?.(9); G.audio?.sfx('board_bail'); G.vfx?.shake?.(0.08, 0.25); } ride(false, g.bump > 5.5 ? 'bump' : 'ground'); }
    if (board.on && grounded && board.speed > 1.5) G.vfx?.ambient?.boardspray?.(pos, vel, board.lean, dt);
    hang = 0; pace = board.speed; const r = human.root.rotation; r.y = lerpAngle(r.y, p.yaw, 1 - Math.exp(-20 * dt)); r.x = r.z = 0;
    if (board.on) { p.setAnim(grounded ? 'idle' : vel.y > 0 ? 'jump' : 'fall'); human.lean = -board.lean; human.climb = vel.y; human.slope = grounded ? Math.atan(board.ahead) : undefined; human.rush = Math.min(1, board.speed / 13 * 0.7 + board.tuck * 0.35) * (1 - 0.6 * board.brake); }
    human.update(dt); return true;
  }
  /* ---- on the back of an omen (js/core/mount.js) ---- */
  function climb() { if (!mount.get()) return false; const y = p.yaw; p.alight('mount'); p.yaw = y; gliding = false; human.setCloak?.(false); buffer = coyote = 0; if (human.step !== undefined) human.step = 0; if (human.bank !== undefined) human.bank = human.surge = 0; anim = ''; G.audio?.sfx('jump'); G.bus.emit('mount', { on: true, id: mount.id }); return true; }
  function dismount(why) { const id = mount.id, y = mount.yaw; mount.leave(); human.setMount?.(null); p.yaw = y; grounded = false; airT = 0.01; coyote = 0; fromY = pos.y; anim = ''; p.setAnim('jump'); if (why !== 'battle') G.audio?.sfx('jump'); G.bus.emit('mount', { on: false, id, why }); }
  function mounted(dt, free, mag, wx, wz) {
    const inp = G.input, was = grounded, push = Math.min(1, Math.max(0, (mag - 0.12) / 0.7)); if (free && inp.hit('board')) { dismount('asked'); return void human.update(dt); } buffer = free && inp.hit('jump') ? 0.14 : buffer - dt; last.copy(pos);
    const g = mount.step(dt, mag > 0.12 ? Math.atan2(wx, wz) : null, push * push * (3 - 2 * push), buffer > 0, inp.jumpHeld); if (g.hop) { buffer = 0; G.audio?.sfx('jump'); } if (g.vent) { G.audio?.sfx('updraft'); G.vfx?.ambient?.dust?.(pos, 8); } if (free) G.props?.apart?.(pos);
    p.yaw = mount.rise < 1 ? lerpAngle(p.yaw, mount.yaw, 1 - Math.exp(-14 * dt)) : mount.yaw; grounded = !mount.air; if (grounded) { if (!was && g.impact > 1.5) { G.audio?.sfx('hoof_land', { vol: Math.min(1, 0.3 + g.impact / 14) }); G.vfx?.ambient?.dust?.(pos, Math.min(12, g.impact)); } airT = 0; footing({ water: g.water }, was, dt); } else airT += dt;
    if (g.water) { p.place(pos.clone()); G.audio?.sfx('splash'); home(); G.bus.emit('splash'); return void human.update(dt); } if (g.bump > 5) G.audio?.sfx('land');
    if (mount.beat) { G.audio?.sfx('hoof', { vol: mount.beat === 'run' ? 0.5 + 0.4 * mount.pose.go : 0.32, pitch: 0.94 + Math.random() * 0.12 }); if (mount.beat === 'run') G.vfx?.ambient?.dust?.(pos, 3); }
    hang = 0; pace = mount.speed; gy = pos.y; gv = 0; const r = human.root.rotation; r.y = p.yaw; r.x = r.z = 0; human.setMount?.(mount.pose); p.setAnim(mount.rise < 1 ? 'jump' : grounded ? 'idle' : vel.y > 0 ? 'jump' : 'fall'); human.update(dt);
  }
  /* ---- ice ---- */
  let sunk = null, spin = 0, whirl = 0, pushes = 0, scraped = false, thaw = null; const edgeL = new THREE.Vector3(), edgeR = new THREE.Vector3();
  /** Blades on or off. On: whenever your feet are on ice. Off: a few running steps carry your speed away. */
  function strap(on, why = '') {
    if (on === skates.on) return; spin = whirl = 0; const r = human.root.rotation; r.x = r.z = 0; if (on) { skates.mount(p.yaw); human.setSkates?.(true); pushes = human.strokes || 0; anim = ''; p.setAnim('idle'); gv = pace = 0; if (human.step !== undefined) human.step = 0; if (human.bank !== undefined) human.bank = human.surge = 0; }
    else { skates.leave(); human.setSkates?.(false); human.push = human.rush = undefined; human.brake = human.wobble = 0; runout = 0.55; gy = pos.y; gv = 0; anim = ''; } if (why) { G.audio?.sfx(on ? 'skate_on' : 'skate_off'); G.bus.emit('skate', { on, why }); }
  }
  /** One frame on skates. False: this frame is an ordinary one after all. */
  function skating(dt, free, mag, wx, wz, mx) {
    if (easing > 0) { easing -= dt; mag = 0; } const inp = G.input, was = grounded, push = Math.min(1, Math.max(0, (mag - 0.12) / 0.7)); buffer = free && inp.hit('jump') ? 0.14 : buffer - dt; coyote = grounded ? 0.12 : coyote - dt; last.copy(pos);
    if (buffer > 0 && coyote <= 0 && airT > 0.18 && G.state.flags.cloak) { gliding = opened = true; buffer = 0; swift = Math.max(0, skates.speed - GLIDE); strap(false); runout = 0; human.setCloak?.(true); G.audio?.sfx('glide'); return false; }
    const hop = buffer > 0 && coyote > 0; if (hop) { buffer = coyote = 0; G.audio?.sfx('jump'); if (human.squashV !== undefined) human.squashV += 1.6; } const g = skates.step(dt, mag > 0.12 ? Math.atan2(wx, wz) : null, push * push * (3 - 2 * push), hop, inp.jumpHeld, mx, !free || easing > 0); if (free) G.props?.apart?.(pos);
    p.yaw = skates.yaw; grounded = !skates.air; if (skates.twirl && !spin) spin = skates.twirl; const v = skates.speed;
    if (grounded) { if (!was) { if (g.impact > 1.5) { human.land?.(g.impact * 0.8); G.audio?.sfx('skate_land', { vol: Math.min(1, 0.25 + g.impact / 12) }); } if (g.clean) { G.audio?.sfx('board_clean'); G.bus.emit('skate:clean', {}); } airT = 0; } footing({ water: g.water }, was, dt); } else airT += dt;
    if (g.bump > 4) { vel.x *= -0.25; vel.z *= -0.25; human.land?.(8); G.audio?.sfx('land'); G.vfx?.shake?.(0.06, 0.2); } const kind = grounded && !g.water ? skates.bear(dt, free && !p.hold) : null;
    if (g.water) { strap(false, 'water'); rescue(); } else if (kind) return sink(kind), true; else if (g.left && grounded) strap(false, 'ground'); hang = 0; pace = v;
    if (skates.on) {
      if (spin) { whirl += dt / (skates.air ? 0.62 : 0.14); if (whirl >= 1) spin = whirl = 0; } const r = human.root.rotation; r.y = spin ? p.yaw + spin * Math.PI * 2 * whirl * whirl * (3 - 2 * whirl) : lerpAngle(r.y, p.yaw, 1 - Math.exp(-22 * dt)); r.x = r.z = 0;
      human.push = skates.push; human.brake = skates.brake; human.wobble = Math.max(0, skates.crack - 0.35) * 1.3; p.setAnim(grounded ? 'idle' : vel.y > 0 ? 'jump' : 'fall'); human.update(dt);
      if (grounded && v > 0.4) { const e = Math.abs(skates.lean); G.audio?.loop?.('skate', { speed: v, edge: e, brake: skates.brake }); if (G.vfx?.ambient?.skate) G.vfx.ambient.skate(human.blade?.('L', edgeL) || null, human.blade?.('R', edgeR) || null, { speed: v, edge: skates.lean, brake: skates.brake }, dt); if ((e > 0.55 && v > 5) || (skates.brake > 0.4 && v > 1.5)) G.vfx?.ambient?.skatespray?.(pos, vel, skates.brake > 0.4 ? 0 : skates.lean, dt); }
      if ((human.strokes || 0) !== pushes) { pushes = human.strokes; if (grounded) G.audio?.sfx('skate_push', { vol: 0.2 + 0.4 * skates.push }); } if (skates.brake > 0.5 !== scraped) { scraped = !scraped; if (scraped) G.audio?.sfx('skate_stop', { vol: Math.min(1, 0.2 + v / 12) }); }
    } else human.update(dt); return true;
  }
  /** One frame on a polished floor that only knows straight on (js/core/slides.js). */
  let polished = false; const off = () => { polished = false; human.setSkates?.(false); human.push = undefined; human.brake = 0; anim = ''; };
  function flooring(dt, free, mag, wx, wz) {
    const f = G.slides; if (!polished) { polished = true; if (skates.on) strap(false); if (board.on) { board.leave(); show(false); } gliding = false; human.setCloak?.(false); human.setSkates?.(true); human.push = 0; if (human.step !== undefined) human.step = 0; anim = ''; const r = human.root.rotation; r.x = r.z = 0; }
    last.copy(pos); buffer = coyote = airT = hang = 0; const how = f.step(dt, pos, vel, free ? wx : 0, free ? wz : 0, free ? mag : 0); p.yaw = f.yaw; grounded = true; fromY = gy = pos.y; gv = 0; pace = f.speed; const r = human.root.rotation; r.y = lerpAngle(r.y, p.yaw, 1 - Math.exp(-16 * dt)); if (f.moving) G.audio?.loop?.('skate', { speed: f.speed, edge: 0, brake: 0 });
    if (how === 'off') { off(); runout = 0.4; p.setAnim('walk'); } else p.setAnim('idle'); human.update(dt);
  }
  /** Through the ice: down you go, and up again on the last ground that held. The thumb has to come off, or point somewhere else, before it counts again: nobody goes straight back in. */
  function sink(kind) { sunk = { t: 0, y: pos.y, kind, dark: false }; vel.set(0, 0, 0); gliding = false; if (skates.on) strap(false); runout = 0; anim = ''; p.setAnim('fall'); G.audio?.sfx('ice_break'); G.audio?.sfx('splash', { vol: 0.7 }); G.vfx?.ambient?.icebreak?.(pos, kind); G.vfx?.shake?.(0.08, 0.25); }
  function sinking(dt, cam) {
    const q = sunk; q.t += dt; const k = Math.min(1, q.t / 0.42); pos.y = q.y - 1.7 * k * k * (3 - 2 * k); grounded = false; human.update(dt); if (!q.dark && q.t > 0.26) { q.dark = true; G.ui?.fade?.(1, 0.16); } if (q.t < 0.52) return;
    home(); thaw = { x: G.input.move.x, y: G.input.move.y, t: 1.6 }; cam.snap?.(p); G.ui?.fade?.(0, 0.45); if (human.durs?.shiver) p.setAnim('shiver'); G.bus.emit('ice', { what: 'through', kind: q.kind, k: 1 });
  }
  /** On to a wire, or off it. The rig (js/humans) hangs by its hands while setHook is on; whoever has no such pose yet holds the one of a jump. */
  function hook(got) {
    gliding = false; human.setCloak?.(false); if (board.on) { board.leave(); show(false); } wire.hang = human.hookY || HANG; wire.plumb = !!human.hookY; human.bare = false; wire.take(got, p.yaw); grounded = false; flown = true; airT = 0; buffer = coyote = hang = 0; human.setHook?.(true, wire.speed); human.play(human.setHook ? 'idle' : 'jump'); anim = 'idle'; G.audio?.sfx('wire_on'); G.bus.emit('wire', { on: true, id: wire.on, why: 'on' });
  }
  function unhook(why, id = wire.on) {
    wire.drop(); human.setHook?.(false); human.lean = human.brake = 0; p.yaw = Math.atan2(vel.x, vel.z); if (Math.hypot(vel.x, vel.z) < 0.5) p.yaw = wire.yaw; grounded = false; airT = why === 'jump' ? 0 : 0.1; coyote = 0; fromY = pos.y; anim = ''; p.setAnim(vel.y > 0 ? 'jump' : 'fall'); if (human.squashV !== undefined && why === 'jump') human.squashV += 1.6;
    G.audio?.sfx('wire_off'); G.bus.emit('wire', { on: false, id, why });
  }
  /** Up to the wire in reach, if there is one. */
  function grab() { const got = grounded && wire.reach(); if (got?.r) hook(got); else if (got) { grounded = false; airT = 0.1; coyote = 0; human.play('jump'); anim = 'jump'; G.audio?.sfx('jump'); } return !!got; }
  /** One frame on a wire. */
  function sliding(dt, free, mag, wx, wz) {
    const id = wire.on, inp = G.input, m = Math.min(1, Math.max(0, (mag - 0.12) / 0.7)), sx = mag > 0.05 ? wx / mag : 0, sz = mag > 0.05 ? wz / mag : 0; last.copy(pos); buffer = free && inp.hit('jump') ? 0.14 : 0;
    if (free && inp.hit('board')) { wire.leap(0, 0, 0); vel.y = 0; wire.aimed = 0; unhook('asked', id); }          // the button that hooks you on also lets you down, without a hop
    else if (buffer > 0) { buffer = 0; wire.leap(sx, sz, m); opened = true; G.audio?.sfx('jump'); unhook('jump', id); }
    else if (wire.step(dt, sx, sz, m, free) === 'end') unhook('end', id);
    if (wire.on) { const f = G.world.resolve(tmp.set(pos.x, pos.y + 0.6, pos.z), 0.05, -1).ground; if (f > pos.y - 0.02 && f < pos.y + 0.6) pos.y = f + 0.02;        // knees up over whatever comes too near
      p.yaw = wire.yaw; const r = human.root.rotation; r.y = lerpAngle(r.y, wire.yaw, 1 - Math.exp(-18 * dt)); if (wire.plumb) { r.x = r.z = 0; human.setHook(true, wire.speed); human.lean = -wire.side * 0.8; human.brake = wire.brake; } else { r.x = -wire.pitch; r.z = -wire.roll; } G.vfx?.ambient?.wiresparks?.(tmp.set(pos.x, pos.y + wire.hang, pos.z), vel, wire.brake); }
    pace = wire.speed; human.update(dt);
  }
  /** On to a vine, or off it. The body hangs by its hands, as on a wire, but there is no hook. */
  function cling(r) {
    gliding = false; human.setCloak?.(false); if (board.on) { board.leave(); show(false); } if (skates.on) strap(false); vines.hang = human.hookY || HANG; vines.take(r, p.yaw); grounded = false; flown = true; airT = 0; buffer = coyote = hang = 0; human.bare = true; human.setHook?.(true, 2); human.play(human.setHook ? 'idle' : 'jump'); anim = 'idle'; G.audio?.sfx('vine_on'); G.bus.emit('vine', { on: true, id: vines.on, why: 'on' });
  }
  function unclasp(why, id) {
    vines.drop(true); human.setHook?.(false); human.lean = human.brake = 0; if (Math.hypot(vel.x, vel.z) > 0.5) p.yaw = Math.atan2(vel.x, vel.z); grounded = false; airT = why === 'end' ? 0.1 : 0; coyote = 0; fromY = pos.y; anim = ''; p.setAnim(vel.y > 0 ? 'jump' : 'fall'); if (human.squashV !== undefined && why !== 'end') human.squashV += 1.4; if (why !== 'end') G.audio?.sfx('vine_off'); G.bus.emit('vine', { on: false, id, why });
  }
  /** One frame on a vine. */
  function swinging(dt, free, mag, wx, wz) {
    const id = vines.on, inp = G.input, m = Math.min(1, Math.max(0, (mag - 0.12) / 0.6)), sx = mag > 0.05 ? wx / mag : 0, sz = mag > 0.05 ? wz / mag : 0; last.copy(pos);
    if (free && inp.hit('jump')) { vines.leap(sx, sz, m); opened = true; G.audio?.sfx('jump'); unclasp('jump', id); } else { const how = vines.step(dt, sx, sz, m, free); if (how !== 'on') unclasp(how, id); }
    if (vines.on) { p.yaw = vines.yaw; const r = human.root.rotation; r.y = lerpAngle(r.y, vines.yaw, 1 - Math.exp(-18 * dt)); r.x = vines.tiltX; r.z = vines.tiltZ; const f = vel.x * Math.sin(vines.yaw) + vel.z * Math.cos(vines.yaw); human.setHook(true, Math.max(0, f) * 0.45); human.brake = Math.max(0, Math.min(1, -f / 8)); G.audio?.loop?.('windroad', { near: Math.min(0.8, vines.speed / 16), speed: vines.speed }); } else { human.root.rotation.x *= 0.5; human.root.rotation.z *= 0.5; }
    pace = vines.speed; human.update(dt);
  }
  /** One frame in a current. */
  function carried(dt, free, mag, wx, wz) {
    const inp = G.input, m = Math.min(1, Math.max(0, (mag - 0.12) / 0.6)), id = brine.on; last.copy(pos); let how = brine.step(dt, mag > 0.05 ? wx / mag : 0, mag > 0.05 ? wz / mag : 0, free ? m : 0); if (free && inp.hit('jump')) { if (!brine.bound) how = 'jump'; else if (brine.hop()) { G.audio?.sfx('kick_water'); G.bus.emit('kick', { pos }); } }
    const g = G.world.resolve(tmp.copy(pos), R, 0); pos.x = tmp.x; pos.z = tmp.z; if (g.ground > pos.y) pos.y = g.ground; p.yaw = brine.yaw; grounded = false; flown = true; airT = 0.2; fromY = pos.y; pace = brine.speed; const r = human.root.rotation, k = 1 - Math.exp(-14 * dt); r.y = lerpAngle(r.y, brine.yaw - brine.side * 0.25, k); r.x += (-brine.pitch * 0.85 - r.x) * k; r.z += (Math.max(-0.8, Math.min(0.8, brine.side * 0.6 - brine.bend * 0.3)) - r.z) * k;
    if (how !== 'on') { brine.leave(how === 'jump'); G.audio?.sfx(how === 'jump' ? 'kick_water' : 'current_off'); G.bus.emit('current', { on: false, id, why: how }); opened = how === 'jump'; anim = ''; p.setAnim('jump'); } else { p.setAnim('surf'); G.audio?.loop?.('windroad', { near: 0.75, speed: brine.speed }); } human.update(dt);
  }
  /** Down on a cap (its solid has the surface `cap`): it throws you up again. */
  function thrown(g, impact, mag, wx, wz) {
    const c = g.surface === 'cap' ? (G.world.caps || []).find((q) => Math.hypot(q.x - pos.x, q.z - pos.z) < q.r + 0.7 && Math.abs(q.y - g.ground) < 0.6) : null; if (!c || !(impact > 1.5 || buffer > 0 || c.to !== undefined || c.y < 3 /* low enough to step on: that will do */)) return false;
    pos.y = g.ground; vines.bounce(c, mag > 0.05 ? wx / mag : 0, mag > 0.05 ? wz / mag : 0, mag, buffer > 0); c.push = Math.min(1.6, 0.5 + impact / 12); buffer = coyote = 0; grounded = false; flown = true; airT = 0; fromY = pos.y; gliding = false; human.setCloak?.(false); human.land?.(4); human.play('jump'); anim = 'jump'; G.audio?.sfx('cap', { pitch: 1.25 - c.r * 0.12 }); G.vfx?.ambient?.dust?.(pos, 6); G.bus.emit('cap', { c }); return true;
  }
  /** Legs that keep time with the ground, and a footstep for every strike of a heel. */
  const keep = () => { const cur = human.cur; if (!cur || cur.name !== anim) return; if (anim === 'run') { human.pace = pace; cur.speed = pace > RUN ? 1 + (Math.min(pace, SPRINT) / RUN - 1) * 0.62 : 0.82 + 0.18 * pace / RUN; } else if (anim === 'walk') { human.pace = pace; cur.speed = Math.max(0.5, human.durs.walk * pace * 0.58 / Math.min(0.68, 0.4 + 0.11 * pace)); } };
  const heel = (under) => { const cur = human.cur; if (!cur) return; const n = Math.floor(cur.t / (human.durs[cur.name] || 1) * 2 + 0.02); if (n === foot) return; foot = n; const on = under(); G.audio?.sfx('step_' + on, { vol: anim === 'run' ? 0.35 : 0.22 }); if (anim === 'run' && (on === 'sand' || on === 'grass')) G.vfx?.ambient?.dust?.(pos, pace > 4.5 ? 2 : 1); };
  /** On to the yellow way, or off it (js/core/boots.js). Whoever comes off it upside down turns over in the air, round their own middle: `righting` is what is seen meanwhile, `real` where they are. */
  let righting = null; const Q = new THREE.Quaternion(), Q1 = new THREE.Quaternion(), BM = new THREE.Matrix4(), BX = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), DOWN = new THREE.Vector3(0, -1, 0), HIPS = 0.9;
  const Q1a = new THREE.Vector3(), Q1b = new THREE.Vector3();
  function click(got, look) {
    gliding = false; human.setCloak?.(false); if (board.on) { board.leave(); show(false); } if (skates.on) strap(false); if (righting) { pos.copy(righting.real); righting = null; } const flat = got[0].row[Math.min(got[0].n, Math.round(got[1] / got[0].len * got[0].n))].u.y > 0.7; boots.take(got, look || BX.set(-Math.sin(G.cam?.yaw ?? p.yaw + Math.PI), 0, -Math.cos(G.cam?.yaw ?? p.yaw + Math.PI))); grounded = true; airT = 0; buffer = coyote = hang = 0; if (human.step !== undefined) human.step = 0; G.audio?.sfx('wire_on', { vol: flat ? 0.45 : 0.8 }); if (!flat && human.squashV !== undefined) human.squashV -= 1.4; G.bus.emit('boots', { on: true, id: boots.on, flat });
  }
  function unclick(why, id) {
    human.setDown?.(null);
    const flat = boots.up.y > 0.8, low = why === 'jump' || why === 'asked'; if (!flat) righting = { t: 0, q: human.root.quaternion.clone(), real: pos }; boots.leave(low); p.yaw = Math.hypot(boots.dir.x, boots.dir.z) > 0.25 ? Math.atan2(boots.dir.x, boots.dir.z) : p.yaw; human.bank = 0; if (righting) righting.real = pos.clone(); else { const e = human.root.rotation; e.set(0, p.yaw, 0); }
    grounded = flat; fromY = gy = pos.y; gv = 0; airT = flat ? 0 : 0.2; coyote = 0; flown = !flat; if (!flat) { anim = ''; p.setAnim('fall'); } G.audio?.sfx('wire_off', { vol: flat ? 0.4 : 0.8 }); G.bus.emit('boots', { on: false, id, why, flat });
  }
  /** One frame on the iron. */
  function striding(dt, free, mx, my) {
    const inp = G.input, id = boots.on, m = Math.hypot(mx, my); if (m < 0.5 || !inp.run) inp.sprint = false; last.copy(pos); p.sprinting = !!inp.sprint && m > 0.8 && free; boots.landed = 0;
    if (free && inp.hit('board')) return unclick('asked', id), void human.update(dt); if (free && inp.hit('jump')) { if (boots.hop()) { G.audio?.sfx('jump'); anim = ''; p.setAnim('jump'); if (human.squashV !== undefined) human.squashV += 1.6; } else if (airT > 0.12) { opened = true; return unclick('jump', id), void human.update(dt); } }
    const how = boots.step(dt, free ? mx : 0, free ? my : 0, p.sprinting); if (boots.turned) { p.moved.copy(boots.moved); p.turned = boots.turned; human.root.quaternion.premultiply(Q1.setFromAxisAngle(UP, boots.turned)); } airT = boots.high > 0 ? airT + dt : 0; if (boots.landed > 1) { human.land?.(boots.landed); G.audio?.sfx('land'); G.audio?.sfx('step_metal', { vol: 0.5 }); }
    pace += (boots.speed - pace) * (1 - Math.exp(-14 * dt)); p.setAnim(boots.high > 0 ? (vel.dot(boots.up) > 0 ? 'jump' : 'fall') : pace > (anim === 'run' ? 2.1 : 2.5) ? 'run' : pace > 0.35 ? 'walk' : 'idle'); keep(); if (boots.high <= 0 && (anim === 'run' || anim === 'walk')) heel(() => 'metal');
    BX.crossVectors(boots.up, boots.dir); BM.makeBasis(BX, boots.up, boots.dir); human.root.quaternion.slerp(Q.setFromRotationMatrix(BM), 1 - Math.exp(-(boots.off.lengthSq() > 0.01 ? 12 : 26) * dt)); p.yaw = Math.hypot(boots.dir.x, boots.dir.z) > 0.25 ? Math.atan2(boots.dir.x, boots.dir.z) : p.yaw; grounded = boots.high <= 0; fromY = gy = pos.y;
    if (how !== 'on') unclick(how, id); else human.setDown?.(DOWN); human.update(dt);
  }
  /** Turning over in the air. */
  function right(dt) { const g = righting; g.real.copy(pos); if ((g.t += dt / 0.4) >= 1 || grounded) { righting = null; human.root.rotation.set(0, human.root.rotation.y, 0); return; } const e = g.t * g.t * (3 - 2 * g.t); Q1.setFromAxisAngle(UP, human.root.rotation.y); Q.copy(g.q).slerp(Q1, e); human.root.quaternion.copy(Q); BX.set(0, HIPS, 0).applyQuaternion(Q); pos.y += HIPS; pos.sub(BX); }
  /** The kite up over your head, or folded. Until the rig has one of its own it is the storm-cloak. */
  function lift(on, why = '') {
    gliding = on; if (on) { openT = 0; kite.open(p.yaw); struck = 0; flown = true; } else { kite.fold(); fromY = pos.y; } (human.setKite ? (v) => human.setKite(v) : (v) => human.setCloak?.(v))(on); if (!on) { const r = human.root.rotation; r.x = r.z = 0; } G.audio?.sfx(on ? 'kite_open' : 'kite_close'); G.bus.emit('kite', { on, why });
  }
  let struck = 0;
  /** About to slip under the edge of an island that you were surely aiming for. Whoever dives means to go under it. */
  function under() { const W = G.world; if (W.cloud === undefined || kite.dive > 0.6 || W.heightAt(last.x, last.z) > W.cloud) return false; const h = W.heightAt(pos.x + Math.sin(kite.yaw) * 0.9, pos.z + Math.cos(kite.yaw) * 0.9); return h > pos.y - 0.1 && h < pos.y + 2.65; }
  /** Flown into something a little too low: if its top is within reach, you are up on it with one swing of the legs. */
  function ledge() {
    const s = Math.sin(kite.yaw), c = Math.cos(kite.yaw); for (const far of [0.8, 1.5]) { tmp.set(last.x + s * far, last.y + 2.7, last.z + c * far); const x = tmp.x, z = tmp.z, top = G.world.resolve(tmp, 0.3, -1).ground; if (Math.abs(tmp.x - x) + Math.abs(tmp.z - z) > 0.05 || top < last.y - 0.2 || top > last.y + 2.65) continue;
      const end = new THREE.Vector3(x, top, z), from = pos.clone(), up = from.clone().setY(top + 0.5), a = from.distanceTo(up), b = up.distanceTo(end); p.yaw = kite.yaw; lift(false, 'landed'); caught = p.carried = { way: [from, up, end], len: [0, a, a + b], t: 0, secs: 0.24 + a * 0.07, end }; anim = ''; p.setAnim('jump'); struck = 0; return true; } return false;
  }
  /** One frame under the kite. */
  function flying(dt, free, mx, my) {
    const inp = G.input; last.copy(pos); airT += dt; coyote = buffer = 0; openT += dt; if (free && inp.hit('jump') && openT > 0.45) { opened = true; p.yaw = kite.yaw; lift(false, 'asked'); return false; }
    const was = kite.road, said = kite.step(dt, free ? mx : 0, free ? my : 0, struck); if (said) { G.audio?.sfx(said === 'in' ? 'wind_in' : 'wind_out'); G.bus.emit('wind', { on: said === 'in', id: kite.road || was }); } if (kite.road) G.audio?.loop?.('windroad', { near: 1, speed: kite.speed });
    const n = Math.ceil(vel.length() * dt / 0.3) || 1, h = dt / n; let g; for (let i = 0; i < n; i++) { pos.x += vel.x * h; pos.y += vel.y * h; pos.z += vel.z * h; g = G.world.resolve(pos, R, vel.y); if (g.onGround && vel.y <= 0.5 && !kite.road) break; }
    const far = Math.hypot(vel.x, vel.z) * dt; struck = far > 0.02 ? Math.max(0, 1 - Math.hypot(pos.x - last.x, pos.z - last.z) / far) : 0; if (struck > 0.6 && !kite.road) kite.yaw = Math.atan2(pos.x - last.x, pos.z - last.z) || kite.yaw;
    if (!kite.road && (struck > 0.4 || under()) && ledge()) return true;
    p.yaw = kite.yaw; pace = kite.speed; const r = human.root.rotation; r.y = lerpAngle(r.y, kite.yaw, 1 - Math.exp(-14 * dt)); r.z += (kite.bank * 0.75 - r.z) * (1 - Math.exp(-9 * dt)); r.x += (Math.max(-0.5, Math.min(0.6, -vel.y / Math.max(6, kite.speed) * 0.8)) - r.x) * (1 - Math.exp(-6 * dt));
    if (g.water) { lift(false, 'fell'); rescue(); }
    else if (g.onGround && vel.y <= 0.5 && (!kite.road || kite.at > 0.9)) { const down = -vel.y; lift(false, 'landed'); grounded = true; gy = g.ground; gv = 0; vel.x *= 0.6; vel.z *= 0.6; vel.y = 0; pos.y = g.ground; human.land?.(Math.min(10, down)); G.audio?.sfx('land'); G.vfx?.ambient?.dust?.(pos, 5); footing(g, false, dt); airT = 0; }
    else { grounded = false; flown = true; p.setAnim('glide'); } human.update(dt); return true;
  }
  const tmp = new THREE.Vector3();
  const p = {
    human, pos, vel, board, /** On the ice: js/core/skates.js. */ skates, /** On a floor that only knows straight on. */ get polished() { return polished; }, /** Gone through it, for a moment. */ get sunk() { return !!sunk; }, /** The hook and the wire it hangs on: on, speed, way, brake, near, owned (js/core/wires.js). */ wire, grab, /** Swinging: on, next, speed, list (js/core/vines.js). */ vines, /** The bottom of the sea: on, speed, kicked, FEEL (js/core/deep.js). */ deep: brine, /** On the back of an omen: on, id, near, list, speed, whistle() (js/core/mount.js). */ mount, /** On the yellow way: on, up, dir, speed, high, way (js/core/boots.js). */ boots, /** The storm kite: on, speed, lift, turn, dive, road, at, owned (js/core/kite.js). */ kite, yaw: 0, locked: false, get gliding() { return gliding; }, get grounded() { return grounded; }, get safe() { return safe; }, get stranded() { return grounded && !linked; },
    place(v, yaw = p.yaw) { pos.copy(v); vel.set(0, 0, 0); p.yaw = yaw; human.root.rotation.y = yaw; safe.copy(v); fromY = v.y; linked = true; if (kite.on) lift(false, 'placed'); flown = gliding = p.hold = false; caught = p.carried = null; trail.length = 0; lostT = easing = 0; human.setCloak?.(false); if (wire.on) { human.setHook?.(false); human.lean = human.brake = 0; } if (vines.on) { human.setHook?.(false); human.lean = human.brake = 0; } vines.forget(); wire.forget(); brine.forget(); if (boots.on) human.setDown?.(null); boots.forget(); p.aboard = null; righting = null; sunk = thaw = null; G.slides?.drop(); if (polished) off(); if (skates.on) strap(false); if (mount.on) { mount.forget(); human.setMount?.(null); anim = ''; } runout = 0; skates.fresh(); if (board.on) { board.leave(); show(false); } human.root.rotation.x = human.root.rotation.z = 0; },
    face(target) { p.yaw = Math.atan2(target.x - pos.x, target.z - pos.z); },
    /** A battle is starting: the cloak comes off your back and you stand straight, even if you flew into it. Call what this returns once you are back where you were, and you carry on as before. */
    fold() { if (boots.on) { unclick('battle', boots.on); righting = null; human.root.rotation.set(0, p.yaw, 0); } G.slides?.drop(); if (polished) off(); if (skates.on) strap(false); if (mount.on) dismount('battle'); if (kite.on) lift(false, 'battle'); if (vines.on) { vines.drop(); human.setHook?.(false); human.lean = human.brake = 0; } if (wire.on) { wire.drop(); human.setHook?.(false); human.lean = human.brake = 0; } const flew = gliding, rode = board.on, kept = safe.clone(); gliding = false; human.setCloak?.(false); if (rode) { board.leave(); show(false); } human.root.rotation.x = human.root.rotation.z = 0; return () => { safe.copy(kept); if (rode && !flew && board.runs()) ride(true); if (!flew) return; if (rode) { board.on = true; show(true); } gliding = flown = true; grounded = false; human.setCloak?.(true); anim = 'glide'; human.play('glide'); }; },
    /** On to the back of whoever you rode last, here and at once: for a race. */ saddle() { return mount.bring(p.yaw) && climb(); },
    /** Get off the board, if you are on it: somebody wants to talk. */
    alight(why) { easing = 0; if (mount.on && why !== 'mount') dismount(why); if (boots.on) unclick(why, boots.on); if (skates.on) { const v = Math.hypot(vel.x, vel.z); if (v > 3.5) vel.multiplyScalar(3.5 / v); } if (kite.on) { lift(false, why); vel.x = vel.z = 0; } if (wire.on) { vel.set(0, 0, 0); unhook(why); } if (vines.on) { const id = vines.on; vel.set(0, 0, 0); unclasp('end', id); } if (board.on) { ride(false, why); runout = 0; } },
    /** On to the board and standing still, for a race: hold until let go(). */
    hold: false, stand(plain) { if (plain === 'skate') strap(true, 'race'); else if (!board.on && !plain) ride(true); vel.set(0, 0, 0); p.hold = true; }, letGo(push = 3.2) { p.hold = false; if (skates.on) skates.yaw = p.yaw; if (board.on || skates.on) { vel.x = Math.sin(p.yaw) * push; vel.z = Math.cos(p.yaw) * push; } }, /** Slow down over a second, whatever the thumb does. */ ease() { easing = 1.2; },
    /** Up into the air with the cloak open, for whoever flies something that must not touch the ground. */ soar(v, yaw, up = 5) { const kept = safe.clone(); p.place(v, yaw); safe.copy(kept); gliding = flown = true; grounded = false; airT = 1; vel.set(Math.sin(yaw) * 7, up, Math.cos(yaw) * 7); human.setCloak?.(true); G.audio?.sfx('glide'); anim = 'glide'; human.play('glide'); },
    /** On to a strip of the yellow way, so many metres along it, and which way is onwards: after a fall, a stamp, or for a course. */
    clip(id, d, way = 1, q = 0) { const L = boots.any && boots.list.find((o) => o.c.id === id) || (boots.feel(0, { grounded: false, hx: 0, hz: 0 }), boots.list.find((o) => o.c.id === id)); if (!L) return false; const kept = safe.clone(); L.at(d, BX, Q1a, Q1b); const at = BX.clone(), dir = Q1a.clone().multiplyScalar(way); p.place(at, Math.hypot(dir.x, dir.z) > 0.25 ? Math.atan2(dir.x, dir.z) : p.yaw); safe.copy(kept); click([L, d, q], dir); boots.way = way; BX.crossVectors(boots.up, dir); BM.makeBasis(BX, boots.up, dir); human.root.quaternion.setFromRotationMatrix(BM); return true; },
    /** Carried by something (js/core/ride.js): this is called instead of moving, every frame, and puts you where you are. null: on your own feet again; place() does that too. */
    aboard: null, sit(fn) { p.alight('ride'); p.place(pos.clone()); p.aboard = fn; grounded = false; vel.set(0, 0, 0); p.setAnim('idle'); },
    /** How far, and by what angle, whatever you stand on has taken you since the last picture: the lens comes along. */
    moved: new THREE.Vector3(), turned: 0,
    /** Walks there by yourself while a scene has hold of you (js/story), and then turns to `face`. */
    walkTo(q, face) { p.way = { x: q.x, z: q.z, t: 7, face }; },
    setAnim(n) { if (n !== anim) { anim = n; human.play(n); } },
    update(dt, cam) { if (righting) { pos.copy(righting.real); human.root.rotation.set(0, p.yaw, 0); } this.move(dt, cam); if (righting) right(dt); },
    move(dt, cam) {
      p.sprinting = false; mount.tick(dt);
      if (G.world.vines) vines.sway(dt); const tide = brine.tide(dt, !!caught);
      if (p.hold && boots.on) return striding(dt, false, 0, 0); if (p.hold && mount.on) return mounted(dt, false, 0, 0, 0); if (p.hold) { vel.set(0, 0, 0); if (board.on) human.climb = human.rush = 0; human.update(dt); return; }
      if (p.aboard) { p.aboard(dt); human.update(dt); return; } if (caught) return carrying(dt); if (sunk) return sinking(dt, cam);
      const inp = G.input, free = !p.locked;
      if (free) p.way = null; const go = p.way, gx = go ? go.x - pos.x : 0, gz = go ? go.z - pos.z : 0, gd = Math.hypot(gx, gz); if (go && (gd < 0.15 || (go.t -= dt) < 0)) { p.way = null; if (go.face) p.face(go.face); }
      if (thaw && free) { const m = Math.hypot(inp.move.x, inp.move.y), was = Math.hypot(thaw.x, thaw.y); if (was < 0.12 || m < 0.2 || (thaw.t -= dt) < 0 || (inp.move.x * thaw.x + inp.move.y * thaw.y) / (m * was) < 0.75) thaw = null; }
      const mx = free && !thaw ? inp.move.x : 0, my = free && !thaw ? inp.move.y : 0, mag = p.way ? Math.min(0.5, 0.2 + gd * 0.4) : Math.hypot(mx, my);
      const sy = Math.sin(cam.yaw), cy = Math.cos(cam.yaw);
      const wx = p.way ? gx / gd * mag : -sy * my + cy * mx, wz = p.way ? gz / gd * mag : -cy * my - sy * mx; // camera looks along (-sin yaw, -cos yaw)
      if (mount.on) return mounted(dt, free && !p.way, mag, wx, wz); if (mount.owned && free && grounded && inp.hit('board')) { if (!climb()) mount.whistle(); if (mount.on) return void human.update(dt); }
      if (boots.on) return striding(dt, free && !p.way, mx, my); if (wire.on) return sliding(dt, free, mag, wx, wz); if (vines.on) return swinging(dt, free, mag, wx, wz); const wet = brine.here, F = brine.FEEL; if (brine.on) return carried(dt, free, mag, wx, wz);
      if (kite.on && flying(dt, free, mx, my)) return;
      // where there are wires, the same button is the hook: up to the one in reach
      if (free && grounded && wire.any && inp.hit('board')) p.grab(); if (wire.on) return void human.update(dt);
      // the slipboard: B, a tap on Shift, the left shoulder button, or its own button under the thumb. It wants good sand to start on; in the air it waits for the ground
      if (free && !wire.any && inp.hit('board') && board.owned) { if (board.on) { if (gliding) { board.leave(); show(false); } else ride(false, 'asked'); } else if (gliding && G.world.slick) { board.on = true; show(true); } else if (grounded && board.runs()) ride(true); else if (grounded && G.world.slick) G.bus.emit('board', { on: false, why: 'nosand' }); }
      if (board.on && !gliding && riding(dt, cam, free, mag, wx, wz)) return;
      if (G.slides && !p.way && !p.scripted && (G.slides.on || G.slides.feel(pos, vel))) return void flooring(dt, free, mag, wx, wz);
      // on ice you skate, if you have skates: no button. Whoever a scene moves about walks on them
      const ice = G.world.ice ? skates.under() : null; if (!p.way && !p.scripted && !gliding && !board.on) { if (!skates.on && grounded && ice && skates.owned) strap(true, 'ice'); if (skates.on && skating(dt, free, mag, wx, wz, mx)) return; } const slip = ice && !skates.on && grounded && !gliding;
      // a light touch walks, a full push runs
      swift = gliding ? Math.max(0, swift - (0.9 + swift * 0.22) * dt) : 0; runout -= dt; const push = Math.min(1, Math.max(0, (mag - 0.12) / 0.7)), ease = push * push * (3 - 2 * push), deep = soft * SOFT; if (mag < 0.5 || !inp.run) inp.sprint = false; p.sprinting = !!inp.sprint && push > 0.8 && grounded && free && !gliding && !slip && !wet && !p.way && !G.race?.on; /* only with feet on the ground, so no leap goes further than it was built for */ const speed = gliding ? GLIDE + swift : mag < 0.12 ? 0 : (p.sprinting ? SPRINT : inp.run ? 1.4 + ((wet ? F.run : RUN) - 1.4) * ease : WALK * Math.min(1, 0.5 + push)) * (1 - deep) * (slip ? SHOES : 1);
      const ox = vel.x, oz = vel.z, was0 = Math.hypot(ox, oz), dirX = mag ? wx / mag : 0, dirZ = mag ? wz / mag : 0;
      if (tide === 'in') brine.dive(); else if (tide === 'out' && !grounded && vel.y > 0) { if (brine.out(mag > 0.2 ? wx : Math.sin(p.yaw), mag > 0.2 ? wz : Math.cos(p.yaw))) { airT = 0; anim = ''; p.setAnim('jump'); G.audio?.sfx('jump'); } } const climbs = brine.climbing(dt, grounded);
      if (climbs) { /* up through the floor of a bell */ if (vel.x || vel.z) p.yaw = lerpAngle(p.yaw, Math.atan2(vel.x, vel.z), 1 - Math.exp(-8 * dt)); }
      else if ((wire.aimed > 0 || vines.aimed > 0) && !grounded && !gliding) { /* a leap that is bent towards a wire: it gets there */ }
      else if (gliding) {
        const k = 1 - Math.exp(-3.2 * dt), fx = mag ? wx * speed : Math.sin(p.yaw) * (5 + swift), fz = mag ? wz * speed : Math.cos(p.yaw) * (5 + swift); vel.x += (fx - vel.x) * k; vel.z += (fz - vel.z) * k;
      } else { // weight: build up, dig in to stop, brake hard before turning back
        const tx = dirX * speed, tz = dirZ * speed, dx = tx - ox, dz = tz - oz, d = Math.hypot(dx, dz), back = mag > 0.12 && was0 > 3.6 && ox * dirX + oz * dirZ < -0.2 * was0;
        if (back && grounded && skid <= 0) { skid = 0.3; G.vfx?.ambient?.dust?.(pos, 5); } const a = slip ? (speed ? 8 : 5) : runout > 0 ? 11 : vines.free > 0 && !grounded ? 4 : wet ? (!grounded ? (brine.free > 0 ? 2.2 : F.air) : speed ? F.start : F.stop) : grounded ? (back ? 46 : speed ? 30 : 38) : 15, st = d > 1e-5 ? Math.min(1, a * dt / d) : 0; vel.x += dx * st; vel.z += dz * st;
      }
      skid -= dt; const yaw0 = p.yaw; if (mag > 0.05) p.yaw = lerpAngle(p.yaw, Math.atan2(wx, wz), 1 - Math.exp(-(gliding ? 4 : grounded ? 12 : 6) * dt));
      buffer = free && inp.hit('jump') && !opened ? 0.14 : buffer - dt; opened = false; coyote = grounded ? 0.12 : coyote - dt;
      if (buffer > 0 && coyote > 0) { vel.y = wet ? F.jump : JUMP; if (G.world.vines && mag > 0.3) vines.spring(wx / mag, wz / mag, mag); buffer = coyote = 0; grounded = false; G.audio?.sfx(wet ? 'jump_water' : 'jump'); human.play('jump'); anim = 'jump'; if (human.squashV !== undefined) human.squashV += 1.6; }
      else if (wet) { if (buffer > 0 && !grounded && airT > 0.18 && brine.kick(mag ? dirX : 0, mag ? dirZ : 0, Math.min(1, mag))) { buffer = 0; G.audio?.sfx('kick_water'); G.bus.emit('kick', { pos }); } }
      else if (buffer > 0 && !grounded && airT > 0.18 && G.state.flags.cloak && !G.world.deep) { buffer = 0; if (!gliding && kite.ready) { lift(true); return void human.update(dt); } gliding = !gliding; human.setCloak?.(gliding); G.audio?.sfx('glide'); if (!gliding && board.on) { board.catch(p.yaw, vel.y); return void human.update(dt); } }
      if (gliding && !inp.jumpHeld && inp.device !== 'touch' && !G.state.settings.glideToggle) { /* toggle glide: press again to fold */ }
      if (climbs) { /* its own fall */ } else if (wet && !gliding) { if (grounded && free && !p.scripted && brine.bubbling(dt)) { brine.rest(); vel.y = 3; grounded = false; } else if (grounded) { brine.rest(dt); vel.y -= G_ACC * dt; } else brine.pull(dt, free && inp.jumpHeld); } else vel.y -= G_ACC * dt * (vel.y > 0 && !inp.jumpHeld && !gliding && wire.aimed <= 0 && vines.aimed <= 0 && vines.free <= 0 ? 1.7 : 1);
      if (gliding) {
        let up = null; for (const u of G.world.updrafts || []) if ((pos.x - u.x) ** 2 + (pos.z - u.z) ** 2 < u.r * u.r && pos.y < u.top) up = u;
        vel.y = up ? Math.min(vel.y + 40 * dt, 6) : Math.max(vel.y, -GLIDE_FALL);
      }
      vel.y = Math.max(vel.y, -24); if (G.world.rings) G.rings?.ride(dt, p, cam); last.copy(pos);
      const steps = Math.ceil(Math.max(Math.hypot(vel.x, vel.z), Math.abs(vel.y)) * dt / 0.3) || 1, h = dt / steps, even = vines.aimed > 0 && !gliding ? G_ACC * dt / 2 : 0; let g;      // even: a leap that is aimed lands where it was aimed, at fifteen pictures a second as well as at sixty
      for (let i = 0; i < steps; i++) { pos.x += vel.x * h; pos.y += (vel.y + even) * h; pos.z += vel.z * h; g = G.world.resolve(pos, R, vel.y); if (g.onGround && vel.y <= 0) break; }
      if (free && G.props?.apart?.(pos)) g = G.world.resolve(pos, R, vel.y);   // nobody is made of air
      if (G.world.rings) G.rings?.hold(dt, p, wx, wz, free && grounded ? mag : 0);      // the fences and capstans of a floor that turns (js/core/rings.js)
      const was = grounded, impact = -vel.y; grounded = !!g.onGround && vel.y <= 0.01; if (grounded && G.world.caps && !p.scripted && !p.way && thrown(g, impact, mag, wx, wz)) return void human.update(dt);
      if (was && !grounded && vel.y <= 0 && G.world.vines && free && mag > 0.5 && !p.way && vines.spring(wx / mag, wz / mag, mag)) { G.audio?.sfx('jump'); human.play('jump'); anim = 'jump'; coyote = 0; }      // off the end of a branch with a vine ahead: nobody has to press anything
      if (grounded) {
        if (!was && airT > 0.2) { human.land?.(impact); if (impact > 13) { vel.x *= 0.55; vel.z *= 0.55; } if (airT > 0.35) { const on = tread(g); G.audio?.sfx('land'); G.audio?.sfx('step_' + on, { vol: on === 'water' ? 1 : 0.55 }); } G.vfx?.ambient?.dust?.(pos, impact > 9 ? 8 : 4); }
        // kerbs, ruts and ramps: the body rides a steady line over them (it learns the slope, so it never lags on a hill)
        if (!was || Math.abs(g.ground - gy) > 0.8) { gy = g.ground; gv = 0; } else { gv += ((g.ground - last.y) / Math.max(dt, 1e-3) - gv) * (1 - Math.exp(-9 * dt)); gy += gv * dt; gy += (g.ground - gy) * (1 - Math.exp(-11 * dt)); }
        if (human.step !== undefined) human.step = Math.max(-0.2, Math.min(0.3, gy - g.ground));
        const soar = gliding && board.on; pos.y = g.ground; vel.y = 0; airT = 0; if (gliding) { gliding = false; human.setCloak?.(false); }
        footing(g, was, dt); soft = G.world.slick ? Math.max(0, G.world.slick(pos.x, pos.z) - 0.5) * 2 : 0;
        if (soar) { if (board.runs()) { board.catch(p.yaw, -impact); show(true); human.play('idle'); anim = 'idle'; grounded = false; airT = 0.3; } else { board.leave(); show(false); } }      // out of the glide and straight on over the sand
      } else { airT += dt; if (gliding) flown = true; }
      if (ice && grounded && !p.way) { const k = skates.bear(dt, free && !p.scripted); if (k) return sink(k); }
      if (g.water && !gliding || wander(dt)) { rescue(); if (caught || kite.on) return void human.update(dt); }
      if (G.world.vines) { const got = free && !p.scripted && G.race?.kind !== 'glide' ? vines.feel(dt, { grounded, gliding, hx: mag ? wx / mag : 0, hz: mag ? wz / mag : 0 }) : null; if (got) { cling(got); return void human.update(dt); } }
      if (free && !p.scripted && wire.any) { const got = wire.feel(dt, { grounded, gliding, hx: mag ? wx / mag : 0, hz: mag ? wz / mag : 0 }); if (got) { hook(got); return void human.update(dt); } }
      if (G.world.strips && !gliding) { const got = free && !p.scripted && !p.way ? boots.feel(dt, { grounded, hx: mag ? wx / mag : 0, hz: mag ? wz / mag : 0 }) : null; if (got) { click(got); return void human.update(dt); } }
      if (wet) { const got = free && !p.scripted && !p.way ? brine.feel(dt) : null; if (got) { brine.take(got); G.audio?.sfx('current_on'); G.bus.emit('current', { on: true, id: brine.on, why: 'on' }); return void human.update(dt); } human.rise = vel.y; human.paddle = brine.kicked; const r = human.root.rotation; r.x += ((grounded ? 0 : Math.min(0.3, Math.hypot(vel.x, vel.z) * 0.035)) - r.x) * (1 - Math.exp(-5 * dt)); }
      // held in a cleft of the cliff: not standing, yet a second later no further on
      if (grounded || p.scripted) hang = 0; else { if (hang === 0) held.copy(pos); if ((hang += dt) > (wet ? 5 : 1.1)) { hang = 0; if (held.distanceToSquared(pos) < 0.3) home(); } }
      const leans = G.world.rings && G.rings?.leaning;      // both hands on the bar, and all your weight behind them
      const real = Math.hypot(pos.x - last.x, pos.z - last.z) / Math.max(dt, 1e-4);
      pace += (real - pace) * (1 - Math.exp(-14 * dt)); const stride = grounded && (anim === 'run' || anim === 'walk');
      if (free || !p.scripted) p.setAnim(leans ? 'holdon' : gliding ? 'glide' : !grounded ? (vel.y > 0 ? 'jump' : airT > 0.15 ? 'fall' : anim) : pace > (anim === 'run' ? 2.1 : 2.5) ? 'run' : pace > 0.35 ? 'walk' : 'idle');
      // legs keep time with the ground, so feet never slide; every strike is a footstep
      keep();
      if (stride) heel(() => tread(g));
      // body language: bank into turns, lean with a burst of speed, sit back into a stop
      if (human.bank !== undefined) {
        let dy = p.yaw - yaw0; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); const e = 1 - Math.exp(-10 * dt), fwd = ((vel.x - ox) * Math.sin(p.yaw) + (vel.z - oz) * Math.cos(p.yaw)) / Math.max(dt, 1e-3), on = grounded && !gliding && free ? 1 : 0;
        human.bank += (Math.max(-0.11, Math.min(0.11, -dy / Math.max(dt, 1e-3) * pace * 0.005)) * on - human.bank) * e; human.surge += ((leans ? 0.3 : (Math.max(-0.07, Math.min(0.07, fwd * 0.0028)) + (p.sprinting ? 0.09 : 0)) * on) - human.surge) * e;
      }
      human.root.rotation.y = lerpAngle(human.root.rotation.y, p.yaw, 1 - Math.exp(-16 * dt));
      human.root.rotation.z = gliding && !board.on ? THREE.MathUtils.lerp(human.root.rotation.z, -mx * 0.35, 0.08) : human.root.rotation.z * 0.8;
      human.update(dt);
    },
  };
  return p;
}

const UP = new THREE.Vector3(0, 1, 0), ASIDE = 0.46;                                            // how far round to the side the lens hangs back while you are on a wire (radians)
export function createFollowCam(G) {
  const cam = G.camera, back = { p: new THREE.Vector3(), q: new THREE.Quaternion(), t: 1 }, look = new THREE.Vector3(), want = new THREE.Vector3(), dir = new THREE.Vector3(), edge = new THREE.Vector3(), room = [99, 99]; let side = 1, dist = 6, cur = 6, fov = 52, patience = 0, rush = 0, tilt = 0, aside = 0, aside_ = 1;
  /** The heading nearest to this one from which you can be seen from a few steps away: nobody wants to start with a wall in their neck. */
  function roomy(p, yaw) {
    const ray = G.world?.raycastCamera, full = dist * (cam.aspect < 1 ? 1.25 : 1); if (!ray) return yaw; let best = yaw, most = 0;
    for (let i = 0; i < 18; i++) { const a = yaw + Math.ceil(i / 2) * (i % 2 ? 0.35 : -0.35), s = Math.sin(a), q = Math.cos(a); let d = full; look.copy(p.pos).y += 1.4; for (const e of [0, 0.7, -0.7]) { want.set(look.x + s * full * 0.96 + q * e, look.y + full * 0.28, look.z + q * full * 0.96 - s * e); d = Math.min(d, ray(look, want)); } if (d > most + 0.05) { most = d; best = a; } if (d > 3.4) break; } return best;
  }
  const lead = new THREE.Vector3(); let high = null, swing = 0;      // on the yellow way: a little ahead of you, and how fast the lens is going round: never faster than SWING, and it takes its time to start and to stop, or people feel sick
  const SWING = 1.15, ZOOM = 5;
  const c = {
    yaw: Math.PI, pitch: 0.28, shot: null,
    snap(p) { lead.set(0, 0, 0); look.copy(p.pos).y += 1.35; cur = dist; c.shot = null; back.t = 1; },
    /** Scripted shot: {from,to,look,secs}. Resolves at the end; the camera holds until release(). */
    play(s) { return new Promise((ok) => { c.shot = { ...s, t: 0, ok, a: (s.from ? new THREE.Vector3().copy(s.from) : cam.position.clone()), l0: look.clone() }; }); },
    /** Hand the view back: it glides home behind the hero rather than jumping there. */
    release() { if (c.shot) { const p = G.player, x = look.x, y = look.y, z = look.z; back.p.copy(cam.position); back.q.copy(cam.quaternion); back.t = 0; if (p) { c.yaw = roomy(p, c.yaw); look.set(x, y, z); } } c.shot = null; },
    update(dt, p) {
      const s = c.shot; lensNear.value = 0;
      if (s) {
        s.t += dt; const k = Math.min(1, s.t / (s.secs || 1.5)), e = k * k * (3 - 2 * k);
        cam.position.lerpVectors(s.a, s.to || s.a, e); look.lerpVectors(s.l0, s.look, Math.min(1, e * 1.5)); cam.lookAt(look);
        if (k >= 1 && s.ok) { s.ok(); s.ok = null; } return;
      }
      const sens = 0.0042 * (G.state.settings.camera ?? 1);
      c.yaw -= G.input.look.x * sens; c.pitch = THREE.MathUtils.clamp(c.pitch + G.input.look.y * sens, -0.35, 1.15);
      if (G.input.zoom) { dist = THREE.MathUtils.clamp(dist + G.input.zoom * 0.7, 3, 10); G.input.zoom = 0; }
      // drift behind the hero while running so one-thumb play on a phone still works
      const v = Math.hypot(p.vel.x, p.vel.z), rides = !!p.board?.on && !p.gliding, blades = !!p.skates?.on, hung = !!p.wire?.on, swings = !!p.vines?.on || (p.vines?.aimed > 0), streams = !!p.deep?.on, dives = !!p.deep?.here && !p.grounded, flies = !!p.kite?.on, hall = G.world?.rings && G.rings?.lens(p.pos), sawn = G.world?.deep && G.holds?.lens(p.pos), steep = G.race?.lens?.(p.pos), car = !!p.aboard && G.ride?.lens, iron = p.boots?.lens || car, horse = !!p.mount?.on, count = G.halls?.lens(p.pos); if (p.turned || p.moved?.lengthSq() > 0) { if (p.moved.lengthSq() < 900) look.add(p.moved); if (iron) c.yaw += p.turned; p.moved.set(0, 0, 0); p.turned = 0; } if (!iron && !horse) swing = 0; if (!hung) aside = 0; patience = G.input.look.x ? (car ? 4 : 1.2) : patience - dt; rush += ((horse ? THREE.MathUtils.smoothstep(v, 5, 13) * 0.6 : rides ? THREE.MathUtils.smoothstep(v, 5, 15) : blades ? THREE.MathUtils.smoothstep(v, 4, 12) * 0.8 : hung ? THREE.MathUtils.smoothstep(p.wire.speed, 4, 13) * 0.9 + 0.25 : swings ? THREE.MathUtils.smoothstep(v, 5, 14) * 0.7 : flies ? THREE.MathUtils.smoothstep(p.kite.speed, 8, 22) : streams ? THREE.MathUtils.smoothstep(p.deep.speed, 5, 14) * 0.85 : p.sprinting ? 0.32 : 0) - rush) * (1 - Math.exp(-2.4 * dt)); 
      let lift = 0; if (rides) { // down a dune the lens rides high enough to see over the sand behind you, and up one it stays low
        lift = THREE.MathUtils.clamp(-p.board.ahead * 0.34, -0.14, 0.26); const far = dist * (cam.aspect < 1 ? 1.25 : 1) * (1 + 0.22 * rush); for (const k of [0.35, 0.7, 1]) lift = Math.max(lift, Math.atan2(G.world.heightAt(p.pos.x + Math.sin(c.yaw) * far * k, p.pos.z + Math.cos(c.yaw) * far * k) + 0.9 - p.pos.y - 1.4, far * k) - c.pitch); lift = Math.min(lift, 1 - c.pitch);
      }
      if (horse) { // on an omen the rule of the yellow way: level, behind you, and never round faster than SWING. Pull back and it waits, or you would go round in circles
        const off = Math.atan2(Math.sin(p.mount.yaw + Math.PI - c.yaw), Math.cos(p.mount.yaw + Math.PI - c.yaw)), to = patience <= 0 && v > 0.8 && (G.input.move.y > -0.45 || Math.hypot(G.input.move.x, G.input.move.y) < 0.2) ? THREE.MathUtils.clamp(off * 1.7, -SWING, SWING) : 0; swing += (to - swing) * (1 - Math.exp(-5 * dt)); c.yaw += swing * dt;
        lift = patience <= 0 ? 0.25 + THREE.MathUtils.clamp(-p.mount.ahead * 0.3, -0.07, 0.2) * (p.mount.air ? 0 : 1) - c.pitch || 1e-4 : 0; }
      else if (rides) { if (v > 1.5 && patience <= 0) c.yaw = lerpAngle(c.yaw, Math.atan2(p.vel.x, p.vel.z) + Math.PI, 1 - Math.exp(-(1 + v * 0.115) * dt)); }      // on the board it swings in behind by itself, whatever you steer with, unless you are looking about
      else if (p.polished) { c.yaw = lerpAngle(c.yaw, Math.round(c.yaw / (Math.PI / 2)) * (Math.PI / 2), patience <= 0 ? 1 - Math.exp(-3 * dt) : 0); lift = Math.max(0, 0.8 - c.pitch); }      // from above, and square to the floor: it is a map, and you have to read it
      else if (hall) { c.yaw = lerpAngle(c.yaw, hall.yaw, (1 - Math.exp(-3.5 * dt)) * hall.sure); lift = Math.max(0, 1 - c.pitch); }      // high, so that no fence hides you, and always towards the middle
      else if (sawn) { if (patience <= 0) c.yaw = lerpAngle(c.yaw, sawn.yaw, 1 - Math.exp(-4 * dt)); lift = patience <= 0 ? sawn.pitch - c.pitch : 0; }      // in the Holds: straight in through the ship's side
      else if (iron) { const to = patience <= 0 ? THREE.MathUtils.clamp(Math.atan2(Math.sin(iron.yaw - c.yaw), Math.cos(iron.yaw - c.yaw)) * 3.4, -SWING, SWING) : 0; swing += (to - swing) * (1 - Math.exp(-7 * dt)); c.yaw += swing * dt; lift = patience <= 0 ? iron.pitch - c.pitch || 1e-4 : 0; }      // on the yellow way: from where the land says, and always level
      else if (count) { if (patience <= 0) c.yaw = lerpAngle(c.yaw, count.yaw, 1 - Math.exp(-2.6 * dt)); }      // in the Counting House the way leads on, straight ahead
      else if (blades) { if (v > 1.2 && patience <= 0) c.yaw = lerpAngle(c.yaw, Math.atan2(p.vel.x, p.vel.z) + Math.PI, 1 - Math.exp(-(0.7 + v * 0.1) * (1 - 0.85 * p.skates.brake) * dt)); lift = 0.12 * rush; }      // behind the skater, a little higher the faster it goes: the colour of the ice ahead is what you have to see
      else if (hung) { // beside the wire, never on it: a rope that runs into the lens hides everything. Over whichever shoulder there is more room
        const way = p.wire.yaw + Math.PI; if (!aside) { let most = -1; for (const s of [Math.abs(Math.atan2(Math.sin(c.yaw - way), Math.cos(c.yaw - way))) > 0.05 ? Math.sign(Math.sin(c.yaw - way)) : 1, 0]) { const k = s || -aside_, a = way + k * ASIDE, far = dist * (cam.aspect < 1 ? 1.25 : 1); aside_ = k; edge.copy(p.pos).y += 1.4; want.set(edge.x + Math.sin(a) * far * 0.96, edge.y + far * 0.28, edge.z + Math.cos(a) * far * 0.96); const d = G.world.raycastCamera ? G.world.raycastCamera(edge, want) : far; if (d > most + 0.6) { most = d; aside = k; } } }
        if (patience <= 0 && G.input.move.y > -0.3) c.yaw = lerpAngle(c.yaw, way + aside * ASIDE, 1 - Math.exp(-(1.3 + v * 0.09) * dt)); }      // and on a wire, unless you are holding back
      else if (steep) { if (patience <= 0) c.yaw = lerpAngle(c.yaw, steep.yaw, 1 - Math.exp(-2 * dt)); lift = 0.1; }      // up the Eldest with something behind you
      else if (swings) { if (patience <= 0) c.yaw = lerpAngle(c.yaw, p.yaw + Math.PI, 1 - Math.exp(-1.5 * dt)); lift = 0.04; }      // behind whoever swings, whichever way the swing goes just now
      else if (streams) { if (patience <= 0) c.yaw = lerpAngle(c.yaw, p.deep.yaw + Math.PI, 1 - Math.exp(-2.8 * dt)); lift = THREE.MathUtils.clamp(-p.vel.y * 0.035, -0.3, 0.4); }      // behind whoever rides a current, over them on the way down
      else if (flies) { if (patience <= 0) c.yaw = lerpAngle(c.yaw, p.kite.yaw + Math.PI, 1 - Math.exp(-(p.kite.road ? 2.6 : 2) * dt)); lift = THREE.MathUtils.clamp(-p.vel.y * 0.03, -0.3, 0.34); }      // behind the kite: over it in a dive, from below on the way up
      else if (!G.input.look.x && v > 2 && G.input.device !== 'keyboard') c.yaw = lerpAngle(c.yaw, p.yaw + Math.PI, (p.gliding ? 1.2 : 0.55) * dt);
      if (!lift && p.grounded && !iron && !horse && !hung && !flies && !sawn && G.world.heightAt(p.pos.x, p.pos.z) < p.pos.y - 0.6) { // down a stair, away from the lens: it climbs up behind you, and the lens has to stay over it and not end up underneath
        const floor = (d) => G.world.resolve(edge.set(p.pos.x + Math.sin(c.yaw) * d, p.pos.y + d + 0.3, p.pos.z + Math.cos(c.yaw) * d), 0.05, -1).ground, a = floor(0.8), rise = Math.min(a - p.pos.y, floor(1.6) - a) / 0.8;
        if (rise > 0.3 && rise < 1.2) lift = THREE.MathUtils.clamp(Math.atan(rise) - c.pitch, 0, 0.45);
      }
      { const d = (lift - tilt) * (1 - Math.exp(-(lift > tilt ? 5 : 2.2) * dt)), most = horse ? 0.35 * dt : count && !iron ? 0.6 * dt : 9; tilt += THREE.MathUtils.clamp(d, -most, most); }
      const portrait = cam.aspect < 1 ? 1.25 : 1;
      want.copy(p.pos).y += 1.4 + (p.human.step || 0); if (horse) { const t = p.pos.y + 1.4 + p.mount.pose.y * 0.75; high = high === null ? look.y : high + THREE.MathUtils.clamp((t - high) * (p.mount.air ? 3 : 6), -7, 7) * dt; want.y = high = Math.max(t - 3, Math.min(t + 3, high)); } else high = null; if (p.vines?.on) { const r = p.vines.rope.v; want.x += (r.a[0] - want.x) * 0.25; want.z += (r.a[2] - want.z) * 0.25; want.y += 0.4; } if (sawn) { want.x = sawn.x; want.y = sawn.y; } lead.lerp(edge.copy(p.vel).addScaledVector(p.boots?.up ?? edge, p.boots?.on ? -p.vel.dot(p.boots.up) : 0).multiplyScalar(iron ? 0.24 : 0), 1 - Math.exp(-3 * dt)); if (iron) want.copy(p.pos).addScaledVector(car ? UP : p.boots.up, iron.over - (car ? 0 : p.boots.high * 0.7)); want.add(lead); look.lerp(want, 1 - Math.exp(-(iron ? 9 : count && !p.grounded ? 5 : swings ? 7 : dives && !streams ? 9 : 14 + 6 * rush) * dt)); const pitch = Math.min(1.2, c.pitch + tilt);
      dir.set(Math.sin(c.yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(c.yaw) * Math.cos(pitch));
      const full = dist * portrait * (p.polished ? 1.5 : hall ? 1.45 : sawn ? sawn.far : iron ? iron.far : flies ? 1.4 + 0.2 * rush : horse ? 1.3 + 0.16 * rush : swings ? 1.3 + 0.12 * rush : streams ? 1.2 + 0.1 * rush : dives ? 1.18 : p.gliding ? 1.25 : 1 + 0.22 * rush); want.copy(look).addScaledVector(dir, full);
      const hit = G.world.raycastCamera && !iron ? Math.min(full, G.world.raycastCamera(look, want)) : full;
      // feel a shoulder's width to either side as well, so eaves and rock faces beside the lens do not swallow the picture
      // (one side a frame is plenty)
      if (iron) room[0] = room[1] = 99; else if (G.world.raycastCamera) { side = -side; edge.set(want.x + Math.cos(c.yaw) * 0.8 * side, want.y, want.z - Math.sin(c.yaw) * 0.8 * side); const d = G.world.raycastCamera(look, edge); room[side > 0 ? 1 : 0] = d < Math.sqrt(full * full + 0.64) - 0.1 ? Math.max(1.8, d) : 99; }
      const slim = Math.min(hit, room[0], room[1]);
      if (iron) cur += THREE.MathUtils.clamp((full - cur) * 3, -ZOOM, ZOOM) * dt; else cur = hit < cur ? hit : cur + (slim - cur) * (1 - Math.exp(-(slim < cur ? 9 : 4) * dt));
      cam.position.copy(look).addScaledVector(dir, Math.max(0.2, cur)); cam.lookAt(look); lensNear.value = 1; // with a wall right behind you the lens is where your head is, and your head makes way: js/core/toon.js, veil
      if (back.t < 1) { back.t = back.p.distanceToSquared(cam.position) > 200 ? 1 : Math.min(1, back.t + dt / 0.55); const k = 1 - back.t * back.t * (3 - 2 * back.t); cam.position.lerp(back.p, k); cam.quaternion.slerp(back.q, k); }
      const f = flies ? 60 + 12 * rush : p.gliding ? 62 : 52 + 13 * rush; fov += (f - fov) * (1 - Math.exp(-4 * dt)); if (Math.abs(cam.fov - fov) > 0.05) { cam.fov = fov; cam.updateProjectionMatrix(); }
    },
  };
  return c;
}
