// Public face of the effects system. See CONTRACT.md section 6. Everything moves in update(dt); nothing uses timers.
import * as THREE from 'three';
import { Stage, TONE } from './stage.js';
import { movesA } from './moves-a.js';
import { movesB } from './moves-b.js';
import { beyond } from '../core/yonder.js';
import { Beams, Track } from './light.js';
import { STATUS, Weather, Ties, telling, tellingAura, evolve, burst, ambientKit, arrive, depart, shift } from './states.js';
import { chime, ringing } from './chime.js';

export const MOVE_FX = { ...movesA, ...movesB };        // chapter two's fourteen come with js/core/yonder.js
const scaleOf = (o) => Math.min(3.4, Math.max(.72, Math.max(o.height, o.radius * 1.7) * .95));

export function createVfx(G) {
  const fx = new Stage(G), weather = new Weather(fx), ties = new Ties(fx), beams = new Beams(fx), track = new Track(fx), loops = new Map(), body = { x: 0, y: 0, z: 0, s: 1 }, hazards = new Map();
  const loop = (omen) => { let l = loops.get(omen); if (!l) loops.set(omen, l = { omen, id: null, tell: null, skin: null, st: {} }); return l; };
  // the skin of a status sits under any stronger, short-lived skin and comes back when that one ends
  const dress = (l, dt) => { const d = STATUS[l.id]; if (!d?.skin) return; const cur = fx.skins.get(l.omen); if (!l.skin || cur?.token !== l.skin.token || !cur.mode) { if (cur?.mode && cur.token !== l.tok) return; l.skin = fx.skin(l.omen, d.skin[0], d.skin[1], 1.7); if (!l.skin) return; l.skin = { token: l.skin.token, u: l.skin.u }; l.tok = l.skin.token; l.k = l.k || 0; } l.k = Math.min(1, (l.k || 0) + dt * 2); l.skin.u.uK.value = d.skin[2] * l.k; l.skin.u.uP.value.x = l.omen.root.position.y; l.skin.u.uP.value.z = d.skin[3]; };
  let story = null; const tale = () => (story ||= beyond.Tale ? new beyond.Tale(fx) : null);
  const api = {
    stage: fx,
    /** Plays one move. Also accepts aspect and mode ('bright' | 'dark') for legendstrike. Resolves when the action is readable as finished. */
    playMove(id, o = {}) { const fn = MOVE_FX[id] || beyond.movesC?.[id] || MOVE_FX.ram; const a = fx.act(o, fn); return a.promise.then(() => { if (!a.hit && !o.miss && a.o.onImpact && !a.wasCleared) a.o.onImpact(0); }); },
    /** Hold (or with null, lift) a looping status look on an omen. */
    status(omen, id) { if (!omen) return; if (id === 'charge' && omen.id === 'glarion') id = 'noon'; const l = loop(omen); if (l.id === id) return; if (l.skin) { fx.unskin(fx.skins.get(omen), l.skin.token); l.skin = null; } l.id = STATUS[id] ? id : null; l.k = 0; l.st = {}; if (!l.id && !l.tell) loops.delete(omen); },
    /** Lasting aura while a telling is active; null ends it. */
    aura(omen, mode) { if (!omen) return; const l = loop(omen); l.tell = mode || null; if (!l.id && !l.tell) loops.delete(omen); },
    /** Battle weather: squall, kingtide, glare, glassfall, fog, dust; null clears the sky. */
    weather(id, center) { weather.set(id, center); },
    /** Kite string round an omen for as long as it cannot be called back (stringtrap). */
    bind(omen, on = true) { if (omen) ties.set(omen, !!on); },
    /** A beam of light for the mirror puzzles through points [{x,y,z}, ...]. Returns { set(points), lock(on), off() }: see light.js. */
    beam(points, o) { return beams.add(points, o); },
    /** The lamp catches on a story: see tale.js for the way to play it line by line. Resolves when the wave is far out. */
    telltale(lampPos, o) { return tale()?.start(lampPos, o) || null; },
    get weatherId() { return weather.pend !== undefined ? weather.pend : weather.id; },
    telling(omen, mode) { return fx.act({ fromOmen: omen, toOmen: omen }, telling(mode)).promise.then(() => api.aura(omen, mode)); },
    /** pos = Vector3 at the foe's feet. Pass the omen as fourth argument to have it drawn into the bell. */
    chime(pos, rings, caught, omen, more) { return fx.act({ fromOmen: omen, from: pos, to: pos }, chime(rings, caught, omen, more)).promise; },
    /** The bell of the ringing game, close to the lens. Returns { on, place(x, y, size), pose(rock, clapper), strike(quality, i), lay(), off() }: see chime.js. */
    ringing(kind, pos, omen) { const h = {}; fx.act({ fromOmen: omen, from: pos, to: pos }, ringing(kind, h)); return h; },
    evolve(omen, onSwap) { return fx.act({ fromOmen: omen, toOmen: omen }, evolve(onSwap)).promise; },
    /** onShow fires when the light opens: make the omen visible there. depart hides it at the end. */
    arrive(omen, aspect, onShow) { return fx.act({ fromOmen: omen, toOmen: omen }, arrive(aspect, onShow)).promise; }, depart(omen, aspect, fallen) { return fx.act({ fromOmen: omen, toOmen: omen }, depart(aspect, fallen)).promise; }, shift(omen, up, colour) { return fx.act({ fromOmen: omen, toOmen: omen }, shift(up, colour)).promise; },
    /** Call before disposing an omen. */
    release(omen) { if (!omen) return; loops.delete(omen); ties.forget(omen); fx.forget(omen); },
    burst(pos, aspect) { fx.act({ from: pos.clone(), to: pos.clone() }, burst(aspect)); },
    /** Low glass left on a side after shardfield; pass null to sweep it. */
    hazard(side, id, pos, r = 1.6) { const old = hazards.get(side); if (old) { fx.give(old); hazards.delete(side); } if (!id || !pos) return; const im = fx.take('shell:crystal:glass:30'), u = im.material.uniforms, T = TONE.glass; u.uC1.value.set(T[0]); u.uC2.value.set(T[1]); u.uC3.value.set(T[2]); u.uP.value.set(.05, 0, 0, 0); const m = new THREE.Matrix4(), q = new THREE.Quaternion(), d = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0); for (let i = 0; i < 18; i++) { const a = i * 2.39996, rr = r * (.75 + .35 * Math.sqrt(i / 18)), s = .2 + fx.rnd() * .24; const x = pos.x + Math.cos(a) * rr, z = pos.z + Math.sin(a) * rr; q.setFromUnitVectors(up, d.set(Math.cos(a) * .4, 1, Math.sin(a) * .4).normalize()); im.setMatrixAt(i, m.compose(d.set(x, fx.heightAt(x, z, pos.y) - .02, z), q, new THREE.Vector3(s, s, s))); } im.instanceMatrix.needsUpdate = true; hazards.set(side, im); },
    /** boardspray(pos, vel, lean, dt) every frame on the slipboard; boardland(pos, impact) when it comes down. */
    ambient: { ...ambientKit(fx), boardspray: (q, vel, lean, dt) => track.spray(q, vel, lean, dt), boardland: (q, impact) => track.land(q, impact) },
    shake: (amount, secs) => fx.shake(amount, secs), applyShake: (cam) => fx.applyShake(cam), lines: (...a) => fx.lines(...a), flash: (...a) => fx.flash(...a), mood: (...a) => fx.mood(...a),
    /** Compile all shaders behind a loading screen or fade. */
    warm: () => { const t = story || (G.region?.id !== 'isle' ? tale() : null); t?.warm(); beams.warm(); track.warm(); weather.warm(); fx.warm(); if (t && !t.sent) { t.sent = true; G.renderer?.compile?.(fx.group, G.camera, G.scene); } /* it came later than the rest */ }, onCue(fn) { fx.cues = fn; }, set bars(k) { fx.bars = k; }, get bars() { return fx.bars || 0; }, set speed(k) { fx.speed = k; }, get speed() { return fx.speed; },
    /** Seconds the last update actually advanced, after battle speed and hit-stop: drive omens with this so they freeze together. */
    get dt() { return fx.lastDt || 0; }, get busy() { return fx.acts.length; },
    update(dt) {
      dt = Math.min(dt, .05); fx.update(dt); const d = fx.lastDt; weather.update(d); beams.update(d); track.update(d); story?.update(d); ties.update(d, fx.shared.uT.value);
      for (const l of loops.values()) { const o = l.omen, r = o.root; if (!r.parent) { loops.delete(o); continue; } if (!r.visible || r.scale.x < .3) continue; body.x = r.position.x; body.y = r.position.y; body.z = r.position.z; body.s = scaleOf(o); if (l.id) { STATUS[l.id].tick(fx, o, body, d, fx.shared.uT.value, l.st); dress(l, d); } if (l.tell) tellingAura(fx, o, body, d, l.tell); }
      fx.settle(); fx.p.flush();
    },
    clear() { for (const s of [...hazards.keys()]) api.hazard(s, null); loops.clear(); ties.clear(); track.clear(); story?.stop(); for (const a of fx.acts) a.wasCleared = true; fx.clear(); weather.set(null); weather.level = 0; if (weather.pend !== undefined) weather._swap(); },
    dispose() { api.clear(); beams.dispose(); track.dispose(); story?.dispose(); fx.dispose(); },
  };
  return api;
}
