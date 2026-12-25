// Third-person movement: run, coyote jumps, storm-cloak glide, updrafts, splash rescue, and the slipboard (js/core/board.js). Plus the follow camera.
import * as THREE from 'three';
import { createBoard } from './board.js';
const G_ACC = 22, JUMP = Math.sqrt(2 * G_ACC * 1.45), RUN = 5.6, WALK = 2.6, GLIDE = 8, GLIDE_FALL = 1.2, R = 0.4, SOFT = 0.17;   // SOFT: how much of your pace the loosest dune sand takes when you go on foot
const lerpAngle = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;

export function createPlayer(G, human) {
  const pos = human.root.position, vel = new THREE.Vector3(), last = new THREE.Vector3(), safe = new THREE.Vector3();
  let gy = 0, gv = 0, pace = 0, foot = 0, skid = 0, coyote = 0, buffer = 0, gliding = false, grounded = true, airT = 0, safeT = 0, anim = 'idle', linked = true, flown = false, fromY = 0, lostT = 0, hang = 0, soft = 0, runout = 0, swift = 0, opened = false, easing = 0; const held = new THREE.Vector3(), board = createBoard(G, pos, vel); human.root.rotation.order = 'YXZ';   // linked: there is a dry way from here back to the island (js/core/land.js)
  /** Always back to somewhere you can walk on from. */
  const home = () => { const n = G.land && !G.land.linked(safe) ? G.land.near(safe.x, safe.z) : safe; p.place(new THREE.Vector3(n.x, n.y, n.z)); };
  /** Whatever was under you, and whether there is a dry way home from it. A long drop or a glide may end on a rock in the surf: that is no place for the sea to carry anybody back to. */
  function footing(g, was, dt) {
    if (!G.land || G.land.has(pos.x, pos.z, pos.y)) linked = true; else if (!was && (flown || fromY - pos.y > 1.3)) linked = false; flown = false; fromY = pos.y;
    if (linked) { lostT = 0; if ((safeT += dt) > 0.6 && !g.water) { safeT = 0; safe.copy(pos); } } else if (lostT < 5 && (lostT += dt) >= 5) G.bus.emit('stranded', { pos });
  }
  /** The board under the feet, or away. The rig (js/humans/slipboard.js) turns idle, jump, fall and glide into riding poses by itself, and lies the board along the slope. */
  const show = (on) => { human.setBoard?.(on); human.lean = 0; human.slope = human.rush = human.climb = undefined; };
  /** On or off the board. Off: a few running steps carry your speed away. */
  function ride(on, why = '') {
    if (on === board.on) return; if (on) { board.mount(p.yaw, 2.2); show(true); human.play('idle'); anim = 'idle'; if (human.squashV !== undefined) human.squashV -= 1.4; gv = pace = 0; }
    else { board.leave(); show(false); if (human.step !== undefined) human.step = 0; runout = 0.55; vel.y = 0; gy = pos.y; gv = 0; } G.audio?.sfx(on ? 'board_on' : 'board_off'); G.bus.emit('board', { on, why });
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
    else if (g.left && grounded) { if (g.bump > 5.5) { vel.x *= -0.25; vel.z *= -0.25; human.land?.(9); G.audio?.sfx('land'); G.vfx?.shake?.(0.08, 0.25); } ride(false, g.bump > 5.5 ? 'bump' : 'ground'); }
    if (board.on && grounded && board.speed > 1.5) G.vfx?.ambient?.boardspray?.(pos, vel, board.lean, dt);
    hang = 0; pace = board.speed; const r = human.root.rotation; r.y = lerpAngle(r.y, p.yaw, 1 - Math.exp(-20 * dt)); r.x = r.z = 0;
    if (board.on) { p.setAnim(grounded ? 'idle' : vel.y > 0 ? 'jump' : 'fall'); human.lean = -board.lean; human.climb = vel.y; human.slope = grounded ? Math.atan(board.ahead) : undefined; human.rush = Math.min(1, board.speed / 13 * 0.7 + board.tuck * 0.35) * (1 - 0.6 * board.brake); }
    human.update(dt); return true;
  }
  const p = {
    human, pos, vel, board, yaw: 0, locked: false, get gliding() { return gliding; }, get grounded() { return grounded; }, get safe() { return safe; }, get stranded() { return grounded && !linked; },
    place(v, yaw = p.yaw) { pos.copy(v); vel.set(0, 0, 0); p.yaw = yaw; human.root.rotation.y = yaw; safe.copy(v); fromY = v.y; linked = true; flown = gliding = p.hold = false; lostT = easing = 0; human.setCloak?.(false); if (board.on) { board.leave(); show(false); } human.root.rotation.x = human.root.rotation.z = 0; },
    face(target) { p.yaw = Math.atan2(target.x - pos.x, target.z - pos.z); },
    /** A battle is starting: the cloak comes off your back and you stand straight, even if you flew into it. Call what this returns once you are back where you were, and you carry on as before. */
    fold() { const flew = gliding, rode = board.on, kept = safe.clone(); gliding = false; human.setCloak?.(false); if (rode) { board.leave(); show(false); } human.root.rotation.x = human.root.rotation.z = 0; return () => { safe.copy(kept); if (rode && !flew && board.runs()) ride(true); if (!flew) return; if (rode) { board.on = true; show(true); } gliding = flown = true; grounded = false; human.setCloak?.(true); anim = 'glide'; human.play('glide'); }; },
    /** Get off the board, if you are on it: somebody wants to talk. */
    alight(why) { easing = 0; if (board.on) { ride(false, why); runout = 0; } },
    /** On to the board and standing still, for a race: hold until let go(). */
    hold: false, stand() { if (!board.on) ride(true); vel.set(0, 0, 0); p.hold = true; }, letGo(push = 3.2) { p.hold = false; if (board.on) { vel.x = Math.sin(p.yaw) * push; vel.z = Math.cos(p.yaw) * push; } }, /** Slow down over a second, whatever the thumb does. */ ease() { easing = 1.2; },
    setAnim(n) { if (n !== anim) { anim = n; human.play(n); } },
    update(dt, cam) {
      if (p.hold) { vel.set(0, 0, 0); human.climb = 0; human.rush = 0; human.update(dt); return; }
      const inp = G.input, free = !p.locked;
      const mx = free ? inp.move.x : 0, my = free ? inp.move.y : 0, mag = Math.hypot(mx, my);
      const sy = Math.sin(cam.yaw), cy = Math.cos(cam.yaw);
      const wx = -sy * my + cy * mx, wz = -cy * my - sy * mx; // camera looks along (-sin yaw, -cos yaw)
      // the slipboard: B, a tap on Shift, the left shoulder button, or its own button under the thumb. It wants good sand to start on; in the air it waits for the ground
      if (free && inp.hit('board') && board.owned) { if (board.on) { if (gliding) { board.leave(); show(false); } else ride(false, 'asked'); } else if (gliding && G.world.slick) { board.on = true; show(true); } else if (grounded && board.runs()) ride(true); else if (grounded && G.world.slick) G.bus.emit('board', { on: false, why: 'nosand' }); }
      if (board.on && !gliding && riding(dt, cam, free, mag, wx, wz)) return;
      // a light touch walks, a full push runs
      swift = gliding ? Math.max(0, swift - (0.9 + swift * 0.22) * dt) : 0; runout -= dt; const push = Math.min(1, Math.max(0, (mag - 0.12) / 0.7)), ease = push * push * (3 - 2 * push), deep = soft * SOFT, speed = gliding ? GLIDE + swift : mag < 0.12 ? 0 : (inp.run ? 1.4 + (RUN - 1.4) * ease : WALK * Math.min(1, 0.5 + push)) * (1 - deep);
      const ox = vel.x, oz = vel.z, was0 = Math.hypot(ox, oz), dirX = mag ? wx / mag : 0, dirZ = mag ? wz / mag : 0;
      if (gliding) {
        const k = 1 - Math.exp(-3.2 * dt), fx = mag ? wx * speed : Math.sin(p.yaw) * (5 + swift), fz = mag ? wz * speed : Math.cos(p.yaw) * (5 + swift); vel.x += (fx - vel.x) * k; vel.z += (fz - vel.z) * k;
      } else { // weight: build up, dig in to stop, brake hard before turning back
        const tx = dirX * speed, tz = dirZ * speed, dx = tx - ox, dz = tz - oz, d = Math.hypot(dx, dz), back = mag > 0.12 && was0 > 3.6 && ox * dirX + oz * dirZ < -0.2 * was0;
        if (back && grounded && skid <= 0) { skid = 0.3; G.vfx?.ambient?.dust?.(pos, 5); } const a = runout > 0 ? 11 : grounded ? (back ? 46 : speed ? 30 : 38) : 15, st = d > 1e-5 ? Math.min(1, a * dt / d) : 0; vel.x += dx * st; vel.z += dz * st;
      }
      skid -= dt; const yaw0 = p.yaw; if (mag > 0.05) p.yaw = lerpAngle(p.yaw, Math.atan2(wx, wz), 1 - Math.exp(-(gliding ? 4 : grounded ? 12 : 6) * dt));
      buffer = free && inp.hit('jump') && !opened ? 0.14 : buffer - dt; opened = false; coyote = grounded ? 0.12 : coyote - dt;
      if (buffer > 0 && coyote > 0) { vel.y = JUMP; buffer = coyote = 0; grounded = false; G.audio?.sfx('jump'); human.play('jump'); anim = 'jump'; if (human.squashV !== undefined) human.squashV += 1.6; }
      else if (buffer > 0 && !grounded && airT > 0.18 && G.state.flags.cloak) { gliding = !gliding; buffer = 0; human.setCloak?.(gliding); G.audio?.sfx('glide'); if (!gliding && board.on) { board.catch(p.yaw, vel.y); return void human.update(dt); } }
      if (gliding && !inp.jumpHeld && inp.device !== 'touch' && !G.state.settings.glideToggle) { /* toggle glide: press again to fold */ }
      vel.y -= G_ACC * dt * (vel.y > 0 && !inp.jumpHeld && !gliding ? 1.7 : 1);
      if (gliding) {
        let up = null; for (const u of G.world.updrafts || []) if ((pos.x - u.x) ** 2 + (pos.z - u.z) ** 2 < u.r * u.r && pos.y < u.top) up = u;
        vel.y = up ? Math.min(vel.y + 40 * dt, 6) : Math.max(vel.y, -GLIDE_FALL);
      }
      vel.y = Math.max(vel.y, -24); last.copy(pos);
      const steps = Math.ceil(Math.max(Math.hypot(vel.x, vel.z), Math.abs(vel.y)) * dt / 0.3) || 1, h = dt / steps; let g;
      for (let i = 0; i < steps; i++) { pos.x += vel.x * h; pos.y += vel.y * h; pos.z += vel.z * h; g = G.world.resolve(pos, R, vel.y); if (g.onGround && vel.y <= 0) break; }
      if (free && G.props?.apart?.(pos)) g = G.world.resolve(pos, R, vel.y);   // nobody is made of air
      const was = grounded, impact = -vel.y; grounded = !!g.onGround && vel.y <= 0.01;
      if (grounded) {
        if (!was && airT > 0.2) { human.land?.(impact); if (impact > 13) { vel.x *= 0.55; vel.z *= 0.55; } if (airT > 0.35) G.audio?.sfx('land'); G.vfx?.ambient?.dust?.(pos, impact > 9 ? 8 : 4); }
        // kerbs, ruts and ramps: the body rides a steady line over them (it learns the slope, so it never lags on a hill)
        if (!was || Math.abs(g.ground - gy) > 0.8) { gy = g.ground; gv = 0; } else { gv += ((g.ground - last.y) / Math.max(dt, 1e-3) - gv) * (1 - Math.exp(-9 * dt)); gy += gv * dt; gy += (g.ground - gy) * (1 - Math.exp(-11 * dt)); }
        if (human.step !== undefined) human.step = Math.max(-0.2, Math.min(0.3, gy - g.ground));
        const soar = gliding && board.on; pos.y = g.ground; vel.y = 0; airT = 0; if (gliding) { gliding = false; human.setCloak?.(false); }
        footing(g, was, dt); soft = G.world.slick ? Math.max(0, G.world.slick(pos.x, pos.z) - 0.5) * 2 : 0;
        if (soar) { if (board.runs()) { board.catch(p.yaw, -impact); show(true); human.play('idle'); anim = 'idle'; grounded = false; airT = 0.3; } else { board.leave(); show(false); } }      // out of the glide and straight on over the sand
      } else { airT += dt; if (gliding) flown = true; }
      if (g.water && !gliding) { G.audio?.sfx('splash'); home(); G.bus.emit('splash'); }
      // held in a cleft of the cliff: not standing, yet a second later no further on
      if (grounded || p.scripted) hang = 0; else { if (hang === 0) held.copy(pos); if ((hang += dt) > 1.1) { hang = 0; if (held.distanceToSquared(pos) < 0.3) home(); } }
      const real = Math.hypot(pos.x - last.x, pos.z - last.z) / Math.max(dt, 1e-4);
      pace += (real - pace) * (1 - Math.exp(-14 * dt)); const stride = grounded && (anim === 'run' || anim === 'walk');
      if (free || !p.scripted) p.setAnim(gliding ? 'glide' : !grounded ? (vel.y > 0 ? 'jump' : airT > 0.15 ? 'fall' : anim) : pace > (anim === 'run' ? 2.1 : 2.5) ? 'run' : pace > 0.35 ? 'walk' : 'idle');
      // legs keep time with the ground, so feet never slide; every strike is a footstep
      const cur = human.cur; if (cur && cur.name === anim) { if (anim === 'run') { human.pace = pace; cur.speed = 0.82 + 0.18 * Math.min(1.2, pace / RUN); } else if (anim === 'walk') { human.pace = pace; cur.speed = Math.max(0.5, human.durs.walk * pace * 0.58 / Math.min(0.68, 0.4 + 0.11 * pace)); } }
      if (stride && cur) {
        const n = Math.floor(cur.t / (human.durs[cur.name] || 1) * 2 + 0.02); if (n !== foot) { foot = n; const on = G.world.surfaceAt?.(pos.x, pos.z) || 'sand'; G.audio?.sfx('step_' + on, { vol: anim === 'run' ? 0.35 : 0.22 }); if (anim === 'run' && (on === 'sand' || on === 'grass')) G.vfx?.ambient?.dust?.(pos, 1); }
      }
      // body language: bank into turns, lean with a burst of speed, sit back into a stop
      if (human.bank !== undefined) {
        let dy = p.yaw - yaw0; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); const e = 1 - Math.exp(-10 * dt), fwd = ((vel.x - ox) * Math.sin(p.yaw) + (vel.z - oz) * Math.cos(p.yaw)) / Math.max(dt, 1e-3), on = grounded && !gliding && free ? 1 : 0;
        human.bank += (Math.max(-0.11, Math.min(0.11, -dy / Math.max(dt, 1e-3) * pace * 0.005)) * on - human.bank) * e; human.surge += (Math.max(-0.07, Math.min(0.07, fwd * 0.0028)) * on - human.surge) * e;
      }
      human.root.rotation.y = lerpAngle(human.root.rotation.y, p.yaw, 1 - Math.exp(-16 * dt));
      human.root.rotation.z = gliding && !board.on ? THREE.MathUtils.lerp(human.root.rotation.z, -mx * 0.35, 0.08) : human.root.rotation.z * 0.8;
      human.update(dt);
    },
  };
  return p;
}

export function createFollowCam(G) {
  const cam = G.camera, back = { p: new THREE.Vector3(), q: new THREE.Quaternion(), t: 1 }, look = new THREE.Vector3(), want = new THREE.Vector3(), dir = new THREE.Vector3(), edge = new THREE.Vector3(), room = [99, 99]; let side = 1, dist = 6, cur = 6, fov = 52, patience = 0, rush = 0, tilt = 0;
  /** The heading nearest to this one from which you can be seen from a few steps away: nobody wants to start with a wall in their neck. */
  function roomy(p, yaw) {
    const ray = G.world?.raycastCamera, full = dist * (cam.aspect < 1 ? 1.25 : 1); if (!ray) return yaw; let best = yaw, most = 0;
    for (let i = 0; i < 18; i++) { const a = yaw + Math.ceil(i / 2) * (i % 2 ? 0.35 : -0.35), s = Math.sin(a), q = Math.cos(a); let d = full; look.copy(p.pos).y += 1.4; for (const e of [0, 0.7, -0.7]) { want.set(look.x + s * full * 0.96 + q * e, look.y + full * 0.28, look.z + q * full * 0.96 - s * e); d = Math.min(d, ray(look, want)); } if (d > most + 0.05) { most = d; best = a; } if (d > 3.4) break; } return best;
  }
  const c = {
    yaw: Math.PI, pitch: 0.28, shot: null,
    snap(p) { look.copy(p.pos).y += 1.35; cur = dist; c.shot = null; back.t = 1; },
    /** Scripted shot: {from,to,look,secs}. Resolves at the end; the camera holds until release(). */
    play(s) { return new Promise((ok) => { c.shot = { ...s, t: 0, ok, a: (s.from ? new THREE.Vector3().copy(s.from) : cam.position.clone()), l0: look.clone() }; }); },
    /** Hand the view back: it glides home behind the hero rather than jumping there. */
    release() { if (c.shot) { const p = G.player, x = look.x, y = look.y, z = look.z; back.p.copy(cam.position); back.q.copy(cam.quaternion); back.t = 0; if (p) { c.yaw = roomy(p, c.yaw); look.set(x, y, z); } } c.shot = null; },
    update(dt, p) {
      const s = c.shot;
      if (s) {
        s.t += dt; const k = Math.min(1, s.t / (s.secs || 1.5)), e = k * k * (3 - 2 * k);
        cam.position.lerpVectors(s.a, s.to || s.a, e); look.lerpVectors(s.l0, s.look, Math.min(1, e * 1.5)); cam.lookAt(look);
        if (k >= 1 && s.ok) { s.ok(); s.ok = null; } return;
      }
      const sens = 0.0042 * (G.state.settings.camera ?? 1);
      c.yaw -= G.input.look.x * sens; c.pitch = THREE.MathUtils.clamp(c.pitch + G.input.look.y * sens, -0.35, 1.15);
      if (G.input.zoom) { dist = THREE.MathUtils.clamp(dist + G.input.zoom * 0.7, 3, 10); G.input.zoom = 0; }
      // drift behind the hero while running so one-thumb play on a phone still works
      const v = Math.hypot(p.vel.x, p.vel.z), rides = !!p.board?.on && !p.gliding; patience = G.input.look.x ? 1.2 : patience - dt; rush += ((rides ? THREE.MathUtils.smoothstep(v, 5, 15) : 0) - rush) * (1 - Math.exp(-2.4 * dt)); 
      let lift = 0; if (rides) { // down a dune the lens rides high enough to see over the sand behind you, and up one it stays low
        lift = THREE.MathUtils.clamp(-p.board.ahead * 0.34, -0.14, 0.26); const far = dist * (cam.aspect < 1 ? 1.25 : 1) * (1 + 0.22 * rush); for (const k of [0.35, 0.7, 1]) lift = Math.max(lift, Math.atan2(G.world.heightAt(p.pos.x + Math.sin(c.yaw) * far * k, p.pos.z + Math.cos(c.yaw) * far * k) + 0.9 - p.pos.y - 1.4, far * k) - c.pitch); lift = Math.min(lift, 1 - c.pitch);
      }
      tilt += (lift - tilt) * (1 - Math.exp(-(lift > tilt ? 5 : 2.2) * dt));
      if (rides) { if (v > 1.5 && patience <= 0) c.yaw = lerpAngle(c.yaw, Math.atan2(p.vel.x, p.vel.z) + Math.PI, 1 - Math.exp(-(1 + v * 0.115) * dt)); }      // on the board it swings in behind by itself, whatever you steer with, unless you are looking about
      else if (!G.input.look.x && v > 2 && G.input.device !== 'keyboard') c.yaw = lerpAngle(c.yaw, p.yaw + Math.PI, (p.gliding ? 1.2 : 0.55) * dt);
      const portrait = cam.aspect < 1 ? 1.25 : 1;
      want.copy(p.pos).y += 1.4 + (p.human.step || 0); look.lerp(want, 1 - Math.exp(-(14 + 6 * rush) * dt)); const pitch = Math.min(1.2, c.pitch + tilt);
      dir.set(Math.sin(c.yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(c.yaw) * Math.cos(pitch));
      const full = dist * portrait * (p.gliding ? 1.25 : 1 + 0.22 * rush); want.copy(look).addScaledVector(dir, full);
      const hit = G.world.raycastCamera ? Math.min(full, G.world.raycastCamera(look, want)) : full;
      // feel a shoulder's width to either side as well, so eaves and rock faces beside the lens do not swallow the picture
      // (one side a frame is plenty)
      if (G.world.raycastCamera) { side = -side; edge.set(want.x + Math.cos(c.yaw) * 0.8 * side, want.y, want.z - Math.sin(c.yaw) * 0.8 * side); const d = G.world.raycastCamera(look, edge); room[side > 0 ? 1 : 0] = d < Math.sqrt(full * full + 0.64) - 0.1 ? Math.max(1.8, d) : 99; }
      const slim = Math.min(hit, room[0], room[1]);
      cur = hit < cur ? hit : cur + (slim - cur) * (1 - Math.exp(-(slim < cur ? 9 : 4) * dt));
      cam.position.copy(look).addScaledVector(dir, Math.max(0.5, cur)); cam.lookAt(look);
      if (back.t < 1) { back.t = back.p.distanceToSquared(cam.position) > 200 ? 1 : Math.min(1, back.t + dt / 0.55); const k = 1 - back.t * back.t * (3 - 2 * back.t); cam.position.lerp(back.p, k); cam.quaternion.slerp(back.q, k); }
      const f = p.gliding ? 62 : 52 + 13 * rush; fov += (f - fov) * (1 - Math.exp(-4 * dt)); if (Math.abs(cam.fov - fov) > 0.05) { cam.fov = fov; cam.updateProjectionMatrix(); }
    },
  };
  return c;
}
