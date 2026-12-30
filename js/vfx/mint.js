// What the Mint needs besides its moves. js/vfx/index.js fetches this file with the moves of chapter eight and hangs it up; everything is safe to call before it has come.
// By itself: sparks from your boots, dust and paper at every press, forms in the air of the Counting House; steam, wheel sparks and lamps of the ring line, wherever it is; `charge` on Millipaid; the marks 'signed', 'post' and 'magnet'.
// To be called (all of it brings its own sounds, `sound: false` keeps it quiet):
//   G.vfx.steam(pos, { dir, size = 1, secs = 0 })     a puff, or a jet for so long
//   G.vfx.paper(pos, n = 12)     forms in the air
//   G.vfx.bolt(pos, { secs = 1.3, size = 1, onLand, stay = 1.7 })     a red round mark that closes, with notches and a shadow, and then the bolt, which stands there for `stay` seconds. Promise: it has landed
//   G.vfx.bolts(center, { n = 6, reach = 9, secs = 4, clear: [pos, ...], onLand(pos) })     a shower that spares those places
//   G.vfx.feetdown({ rows: [pos, ...], secs = 2.2 })     sparks and steam from every shoe; without rows: from the ring line where it is
//   G.vfx.no(pos, { secs = 3, reach = 30 })     her word goes out: one thin ring
//   G.vfx.pennyfall({ secs = 8, onEdge, onHole, onSplash })     the great penny, from its place on Head Office, through the hole, into the sea (js/mint/layout.js says where; say world.setPenny('gone') when you call it)
//   G.vfx.thimble(pos, { size = 1, secs = 2.6, prop = true })     one opens
//   G.vfx.thimbles(points, { from, secs = 5, onHome(i) })     they all go home
import * as THREE from 'three';
import { clamp, lerp, eOut, eIn, eIO, eBack } from './stage.js';
import { SHAPE as S } from './textures.js';
import { put, aim } from './solids.js';
import { groundRing, splash } from './moves-a.js';
import { v, win, hump } from './moves-d.js';
import { KIND } from './marks.js';
import { STATUS } from './states.js';
import { STEAM, SPARKS, SHEET } from './moves-j.js';

const _p = v(), _q = v(), _d = v(), _s = v(), TAU = 6.2832, tiny = (k) => Math.max(.001, k), UP = [0, 1, 0], CAR = 4.2;
const DUST = { s: [S.puff, S.soft], v: [1, 2.8], drag: 3, life: [.4, .9], sz: [.24, .54], grow: 1.6, bite: 1, ink: -.1, c: [0xf0ece0, 0xd8dcd4], cone: .12 }, DRIFT = { ...SHEET, r: .3, v: [.1, .5], up: undefined, g: .35, life: [3, 5], sz: [.16, .3], rv: [.4, 1.6] }, MOTE = { s: [S.mote, S.soft], r: .2, v: [.1, .6], life: [.6, 1.3], sz: [.05, .14], c: 0xffffff, c2: 0xffc85a, add: .5, rot: 0 };

/** What iron says to iron, near enough to be seen from a platform. */
const GRIND = { ...SPARKS, s: [S.spark, S.mote, S.streak], v: [.7, 2.4], sz: [.14, .34], str: .05, life: [.35, .85], g: 4 };

export class Mint {
  constructor(fx) {
    this.fx = fx; this.off = []; this.a = null; this.v = 0; this.acc = this.puff = this.leaf = this.step = 0; this.lamp = null; this.P = null; const bus = fx.G.bus, on = (id, fn) => { if (bus?.on) { bus.on(id, fn); this.off.push(() => bus.off?.(id, fn)); } };
    on('boots', (e) => { const q = fx.G.player?.pos; if (!q || !this.here) return; const u = fx.G.player.boots?.up; if (e?.on) this.sparks(q, u, null, 12); else if (e?.why === 'dead') this.steam(q, { size: .6, sound: false }); });
    on('hall:press', (e) => { if (e?.near > .15) this.pressed(e.id, e.i, e.near); }); on('hall:stamp', (e) => { if (e && Number.isFinite(e.x)) this.paper(e, 10, false); }); on('hall:fall', () => { const q = fx.G.player?.pos; if (q) this.paper(q, 16, false); });
  }
  get here() { return this.fx.G.region?.id === 'mint'; }
  sfx(id, pos, o) { this.fx.G.audio?.sfx?.(id, { pos, ...o }); }

  update(dt) { const G = this.fx.G; if (!this.here) { this.unlit(); return; } if (!G.battles?.active) this.boots(dt); this.line(dt); if (G.halls?.on) { this.leaf += dt * 1.6; const q = G.player?.pos; while (this.leaf >= 1) { this.leaf--; if (q) this.fx.p.emit(1, q.x + (this.fx.rnd() - .5) * 7, q.y + 1 + this.fx.rnd() * 4, q.z + 2 + this.fx.rnd() * 11, DRIFT); } } }
  /** Iron on iron: every step on the yellow way strikes a light. */
  boots(dt) { const P = this.fx.G.player, B = P?.boots; if (!B?.on || B.high > .08 || !(Math.abs(B.speed) > 1.5)) return; this.step += dt * Math.abs(B.speed); if (this.step > 1.15) { this.step = 0; this.sparks(P.pos, B.up, B.dir, 5 + Math.round(Math.abs(B.speed) * .7)); } }
  sparks(q, up, dir, n) { const u = up || { x: 0, y: 1, z: 0 }, d = dir || { x: 0, y: 0, z: 0 }; this.fx.p.emit(n, q.x + u.x * .06, q.y + u.y * .06, q.z + u.z * .06, { ...GRIND, d: [u.x * .6 - d.x, u.y * .6 - (d.y || 0), u.z * .6 - d.z], cone: dir ? .4 : 1.2, v: [1.2, 3.6], sz: [.1, .24], g: 7 }); }

  /** Where the ring line is, how fast, and what it leaves behind. The nearest carriages only. */
  line(dt) {
    const { fx } = this, G = fx.G, L = G.world?.line, R = G.ride, cam = G.camera, p = fx.p; if (!L || !R || !Number.isFinite(R.a) || !cam) { this.unlit(); return; } const da = this.a === null ? 0 : Math.atan2(Math.sin(R.a - this.a), Math.cos(R.a - this.a)); this.a = R.a; const now = dt > 0 ? clamp(Math.abs(da) * L.r / dt, 0, 40) : 0, slow = (this.v - now) / Math.max(dt, .004); this.v += (now - this.v) * Math.min(1, dt * 5); const V = this.v, cars = R.cars || L.cars || 17;
    const at = (i, side, y, o) => { const a = R.a - i * CAR / L.r, r = L.r + side; return o.set(L.x + Math.sin(a) * r, L.y + y, L.z + Math.cos(a) * r); }, near = (o) => { const e = cam.matrixWorld.elements; return Math.hypot(o.x - e[12], o.y - e[13], o.z - e[14]) < 70; };
    this.puff += dt * (2 + V * .7); while (this.puff >= 1) { this.puff--; const i = Math.floor(fx.rnd() * (cars + 1)); if (near(at(i, 0, 5.6, _p))) p.emit(1, _p.x, _p.y, _p.z, { ...STEAM, r: .12, d: UP, cone: .16, v: [.8, 2.6], sz: [.5, 1.1], life: [1, 2.2] }); }
    if (V > 13 || slow > 5) { this.acc += dt * clamp(V * 1.6 + slow * 2, 0, 70); while (this.acc >= 1) { this.acc--; const i = fx.rnd() * (cars + 1), s = fx.rnd() < .5 ? -2.4 : 2.4; if (near(at(i, s, .1, _p))) p.emit(3, _p.x, _p.y, _p.z, { ...GRIND, d: [-Math.cos(R.a), .5, Math.sin(R.a)], cone: .5 }, 2); } }
    // two lamps in one. You see it when it comes towards you, in the dark or in a hurry
    const k = clamp((G.world.dark ?? 0) * .8 + (V - 14) / 14); at(0, 0, 3.4, _p); _d.set(Math.cos(R.a), 0, -Math.sin(R.a)); _p.addScaledVector(_d, 4); _q.setFromMatrixPosition(cam.matrixWorld).sub(_p); const far = _q.length(), f = k * clamp(_q.dot(_d) / Math.max(.1, far) * 1.6) * (far < 150 ? 1 : 0); if (f < .03 || G.battles?.active) { this.unlit(); return; }
    if (!this.lamp) { const l = this.lamp = fx.take('bill:beacon'), u = l.material.uniforms; u.uC1.value.set(0xffc85a); u.uC2.value.set(0xfffbe8); u.uC3.value.set(0x6a4310); u.uP.value.set(.7, .8, .6, 0); } this.lamp.position.copy(_p); this.lamp.scale.setScalar(7 + 5 * k); this.lamp.material.uniforms.uK.value = .85; this.lamp.material.uniforms.uA.value = f * .85;
  }
  unlit() { if (this.lamp) { this.fx.give(this.lamp); this.lamp = null; } }

  steam(q, { dir, size = 1, secs = 0, sound = true } = {}) {
    const d = dir ? [dir.x, dir.y, dir.z] : UP, S1 = { ...STEAM, r: .12, d, cone: .24, v: [1, 3.2], drag: 2.4 }; if (sound) this.sfx(secs > .8 ? 'steam_long' : 'steam_puff', q, { vol: Math.min(1, .5 + size * .3) }); if (!secs) { this.fx.p.emit(9, q.x, q.y, q.z, S1, size); return Promise.resolve(); }
    return this.fx.act({ from: v(q.x, q.y, q.z) }, (c) => { c.every(0, secs, 34, () => c.p.emit(1, q.x, q.y, q.z, S1, size)); c.end(secs); }).promise;
  }
  paper(q, n = 12, sound = true) { this.fx.p.emit(n / this.fx.count, q.x, q.y + .3, q.z, SHEET); if (sound) this.sfx('form_long', q, { vol: .5 }); }
  /** A press has come down. js/core/halls.js knows where. */
  pressed(id, i, near) {
    this.P ||= Promise.all([import('../mint/layout.js'), import('../core/halls.js')]).then(([l, h]) => (hall) => { const at = l.HALLS?.[hall]?.at, all = h.pieces?.(hall)?.presses; return at && all ? { at, all } : null; }).catch(() => () => null); this.P.then((find) => { const h = this.here && find(id), b = h?.all[i]; if (!b) return; const u = b.u || UP, t = b.t || [0, 0, 1]; _p.set(h.at[0] + b.p[0], h.at[1] + b.p[1], h.at[2] + b.p[2]); _d.set(...t); _s.crossVectors(_d, _q.set(...u)).normalize(); const p = this.fx.p;
      for (let j = 0; j < 12; j++) { const a = j / 12 * TAU, x = Math.cos(a), y = Math.sin(a), e = [_d.x * x + _s.x * y + u[0] * .12, _d.y * x + _s.y * y + u[1] * .12, _d.z * x + _s.z * y + u[2] * .12]; p.emit(1.2, _p.x + e[0] * .8, _p.y + e[1] * .8, _p.z + e[2] * .8, { ...DUST, d: e }); } p.emit(3, _p.x + u[0] * .4, _p.y + u[1] * .4, _p.z + u[2] * .4, SHEET); this.fx.shake(.03 * near, .14); });
  }

  bolt(q, { secs = 1.3, size = 1, onLand, sound = true, stay } = {}) { return this.rain([{ q: v(q.x, q.y, q.z), t: 0 }], secs, size, onLand, sound, stay); }
  bolts(q, { n = 6, reach = 9, secs = 4, size = 1, clear = [], onLand, sound = true } = {}) {
    const { fx } = this, list = [], W = fx.G.world; for (let i = 0, g = 0; i < n && g < 200; g++) { const a = fx.rnd() * TAU, r = reach * Math.sqrt(fx.rnd()), o = v(q.x + Math.cos(a) * r, q.y, q.z + Math.sin(a) * r); if (clear.some((c) => Math.hypot(c.x - o.x, c.z - o.z) < 2.4) || list.some((c) => c.q.distanceTo(o) < 2.6 && Math.abs(c.t - i / n * secs) < 1.6)) continue; o.y = fx.heightAt(o.x, o.z, q.y); list.push({ q: o, t: i / n * Math.max(0, secs - 1.3) }); i++; } void W;
    return list.length ? this.rain(list, 1.3, size, onLand, sound) : Promise.resolve();
  }
  rain(list, secs, size, onLand, sound, stay = 1.7) {
    const { fx } = this, z = 1.15 * size, last = Math.max(...list.map((o) => o.t)), N = Math.min(12, list.length), lean = list.map(() => [(fx.rnd() - .5) * .5, fx.rnd() * 6.3, (fx.rnd() - .5) * .5]);
    return fx.act({ from: list[0].q }, (c) => {
      const p = c.p; c.at(0, () => { const im = c.take('solid:bolts8'), dir = v(); c.tw(0, last + secs + stay, (k) => { for (let i = 0; i < N; i++) { const t = c.t - list[i].t - secs, q = list[i].q, [x, , w] = lean[i]; if (t < -.46) continue; const up = t < 0 ? Math.pow(-t / .46, 1) * 26 : 0, sh = t > 0 ? Math.exp(-t * 5) * Math.sin(t * 90) * .1 : 0, go = eIn(win(t, stay - .4, stay)); dir.set(x + sh, 1, w).normalize(); _p.copy(q).addScaledVector(dir, up); aim(im, i, _p.x, _p.y + (.36 - go * .9) * z, _p.z, dir, tiny(z * (1 - go))); } if (k >= 1) c.drop(im); }); });
      list.slice(0, N).forEach(({ q, t }) => { const hit = t + secs; c.decal('mark8', q, 2.7 * z, [0xe0281e, 0xfff6ea, 0x3a0a0c], [0, 0, 0, 0], t, hit + .5, (d, k, u) => { const s = (c.t - t) / secs; u.uK.value = eOut(win(c.t, t, t + .12)) * (1 - win(c.t, hit + .1, hit + .5)); u.uP.value.x = clamp(s); d.rotation.y = c.t * 1.2; d.scale.setScalar(2.7 * z * (1 + .05 * hump((c.t * 4) % 1))); d.scale.y = 1; });
        if (sound) { c.at(t, () => this.sfx('bolt_mark', q)); c.at(hit - .56, () => this.sfx('bolt_fall', q)); c.at(hit, () => this.sfx('bolt_land', q)); } c.at(hit, () => { fx.shake(.12 * size, .28); p.emit(16, q.x, q.y + .1, q.z, SPARKS, z); p.emit(12, q.x, q.y + .1, q.z, { ...DUST, r: .3, flat: 1, out: 1, cone: undefined, up: [.2, 1.2] }, z); onLand?.(q); }); groundRing(c, hit, q, 3.6 * z, [0xffc85a, 0xffffff, 0x5a3a1a], .4); }); c.end(last + secs + .05);
    }).promise;
  }

  feetdown({ rows, secs = 2.2, sound = true } = {}) {
    const { fx } = this, G = fx.G, L = G.world?.line, a = G.ride?.a; if (!rows) { rows = []; if (L && Number.isFinite(a)) for (let i = 0; i < 9; i++) for (const s of [-2.5, 2.5]) { const q = a - i * CAR / L.r; rows.push(v(L.x + Math.sin(q) * (L.r + s), L.y + .1, L.z + Math.cos(q) * (L.r + s))); } } if (!rows.length) return Promise.resolve(); if (sound) this.sfx('feet_down');
    return fx.act({ from: v(rows[0].x, rows[0].y, rows[0].z) }, (c) => { const p = c.p; c.every(0, secs, 110, () => { const q = rows[Math.floor(c.rnd() * rows.length)], k = 1 - c.t / secs; if (c.rnd() < k) p.emit(4, q.x, q.y, q.z, { ...GRIND, r: .3, d: UP, cone: .9 }, 2.2); if (c.rnd() < .3) p.emit(1, q.x, q.y + .2, q.z, { ...STEAM, r: .4, sz: [.6, 1.3], life: [1, 2.2] }); }); c.tw(0, secs, (k) => fx.shake(.14 * (1 - k), .2)); c.at(secs, () => rows.forEach((q) => p.emit(2, q.x, q.y + .2, q.z, { ...STEAM, r: .5, sz: [.7, 1.4], life: [1.4, 2.8], v: [.2, .8] }))); c.end(secs); }).promise;
  }
  no(q, { secs = 3, reach = 30, sound = true } = {}) {
    if (sound) this.sfx('no_word', q); return this.fx.act({ from: v(q.x, q.y, q.z) }, (c) => { const M = [64, 96, 128][this.fx.q], y = q.y; let r0 = 0; c.at(0, () => { const r = c.take(`rib:air:1:${M}`, [0xfff0d8, 0xffffff, 0xd8a87a], [0, 1.01, 1, 0]); c.tw(0, secs, (k) => { r0 = .3 + reach * eOut(k); r.shape(0, (o, u) => { const a = u * TAU; o.set(q.x + Math.cos(a) * r0, y + .06 * Math.sin(a * 5 + c.t * 9) * (1 - k), q.z + Math.sin(a) * r0); }, () => .02 + r0 * .0022); r.commit(); r.material.uniforms.uA.value = .8 * (1 - k * k); if (k >= 1) c.drop(r); }); }); c.bill('beacon', v(q.x, q.y, q.z), .5, [0xffd8a0, 0xffffff, 0xb07a40], [.3, .5, .4], 0, 1.4, (d, k, u) => { u.uK.value = .7; u.uA.value = .6 * hump(k); d.scale.setScalar(.5 + k); }); c.end(secs); }).promise;
  }

  pennyfall({ secs = 8, onEdge, onHole, onSplash, sound = true } = {}) {
    const { fx } = this; let P = { x: 1.5, z: -62, y: 142.4, r: 10 }; const f = secs / 8, go = 1 * f, hole = 4.1 * f, SEA = .1; const W = fx.G.world, L = W?.layout?.PENNY; if (L) P = { ...P, ...L };
    return fx.act({ from: v(P.x, P.y, P.z), to: v(P.x, P.y, P.z) }, (c) => {
      const p = c.p, R = P.r, knock = [4.1, 4.52, 4.98, 5.5].map((t) => t * f); if (sound) { c.at(.5 * f, () => this.sfx('penny_go', _p.set(P.x, P.y, P.z), { vol: 1 })); c.at(go, () => this.sfx('penny_fall')); c.at(secs, () => this.sfx('penny_splash')); }
      c.at(0, () => { const m = c.take('solid:penny8'); c.tw(0, secs, () => { const t = c.t; m.scale.setScalar(R); if (t < go) { const k = eIn(t / go); m.position.set(P.x, P.y - R * (1 - Math.cos(k * 1.3)), P.z + R * Math.sin(k * 1.3)); m.rotation.set(k * 1.3, 0, 0); } else if (t < hole) { const k = (t - go) / (hole - go); m.position.set(lerp(P.x, 0, k), lerp(P.y - R * .73, 60, k * k * .85 + k * .15), lerp(P.z + R * .96, 0, k)); m.rotation.set(1.3 + k * TAU * 1.5 + 0, k * 2.2, 0); } else { const k = (t - hole) / (secs - hole); let x = 0; for (let i = 0; i < 4; i++) x += (i % 2 ? -1 : 1) * 4.5 * hump(win(t, knock[i] - .02, (knock[i + 1] || knock[i] + .8 * f))); m.position.set(x, lerp(60, SEA - R, k * .55 + k * k * .45), Math.sin(t * 2) * 2 * (1 - k)); m.rotation.set(1.3 + 9.42 + (t - hole) * 2.4, 2.2 + (t - hole) * 1.6, .2 * Math.sin(t * 3)); } }); c.at(secs, () => c.drop(m)); });
      c.at(go, () => { fx.shake(.12, .5); p.emit(26, P.x, P.y - R, P.z + 3, { ...DUST, r: 5, v: [2, 7], sz: [1.4, 3.4], life: [1, 2.4], cone: undefined }); onEdge?.(); }); c.at(hole, () => { onHole?.(); fx.shake(.2, .7); }); knock.forEach((t, i) => c.at(t, () => { const s = i % 2 ? -1 : 1; p.emit(30, s * 14, lerp(60, 0, (t - hole) / (secs - hole)), 0, { ...SPARKS, v: [5, 16], sz: [.3, .8], life: [.6, 1.4] }); fx.shake(.12 * (1 - i * .2), .4); }));
      // a long way down. And then
      const sea = v(0, SEA, 0); splash(c, secs, sea, 12); c.at(secs, () => { onSplash?.(); fx.shake(.24, 1.1); p.emit(60, 0, 1, 0, { s: [S.drop, S.puff, S.drop], r: 8, flat: 1, d: UP, cone: .3, v: [14, 34], g: 13, life: [1.6, 3], sz: [.8, 2.4], c: [0xffffff, 0xcff4f0, 0x8fd8dc], str: .03 }); p.emit(26, 0, 22, 0, { ...STEAM, r: 9, d: UP, cone: .3, v: [6, 16], sz: [3, 7], life: [1.6, 3.4], delay: [.2, .8] }); }); for (const [d, s] of [[0, 60], [.4, 84], [.9, 110]]) c.decal('ring', sea, s, [0xbff0ec, 0xffffff, 0x5aa8b0], [.04, .12, 5, d * 7], secs + d, secs + d + 2.2, (m, k, u) => { u.uK.value = eOut(k); u.uA.value = .9 * (1 - k); }); c.end(secs + 1.6);
    }).promise;
  }

  thimble(q, { size = 1, secs = 2.6, prop = true, sound = true } = {}) {
    return this.fx.act({ from: v(q.x, q.y, q.z) }, (c) => { const p = c.p, z = size * .5, pop = .55, top = v(q.x, q.y + .44 * z, q.z); if (sound) c.at(pop - .05, () => this.sfx('thimble_open', q));
      if (prop) c.at(0, () => { const m = c.take('solid:thimble8'); c.tw(0, secs, (k) => { const t = c.t, u = eBack(win(t, 0, .22)) * (1 - eIn(win(t, secs - .25, secs))), sh = win(t, .2, pop) * (t < pop ? 1 : 0), o = eOut(win(t, pop, pop + .5)), l = m.userData.lid; m.position.set(q.x, q.y, q.z); m.rotation.set(0, c.face(q), sh * .07 * Math.sin(t * 70)); m.scale.setScalar(tiny(z * u)); l.position.set(o * .34, .4 + hump(win(t, pop, pop + .5)) * .5 - o * .36, .05 * o); l.rotation.z = -o * 1.7; if (k >= 1) { l.position.set(0, .4, 0); l.rotation.z = 0; c.drop(m); } }); });
      c.bill('beacon', top, z, [0xffc85a, 0xfffbe8, 0xb07a30], [.35, .6, .4], pop, secs, (d, k, u) => { u.uK.value = .8; u.uA.value = .9 * Math.min(1, k * 7) * (1 - win(k, .7, 1)); d.scale.setScalar(z * (1.5 + .12 * Math.sin(c.t * 9))); d.position.y = top.y + .1 * z * eOut(k); }, .05); c.bill('sound', top, 1.9 * z, [0xffe0a0, 0xffffff, 0xb0803a], [2, .2, .03, 0], pop, pop + .8, (d, k, u) => { u.uK.value = eOut(k); u.uA.value = 1 - k; }, .1); c.at(pop, () => p.emit(14, top.x, top.y, top.z, { ...MOTE, d: UP, cone: .6, v: [.4, 1.6], drag: 1.4 }, z * 2)); c.every(pop, secs - .4, 9, () => p.emit(1, top.x, top.y, top.z, { ...MOTE, d: UP, cone: .3 }, z * 2)); c.end(secs); }).promise;
  }
  thimbles(points, { from, secs = 5, onHome, sound = true } = {}) {
    const { fx } = this, all = points.slice(0, 24), n = all.length; if (!n) return Promise.resolve(); const T = fx.G.world?.layout?.TOWER, A = from ? v(from.x, from.y, from.z) : T ? v((T.x0 + T.x1) / 2, T.y1, (T.z0 + T.z1) / 2) : v(0, 90, -50); points.slice(24).forEach((_, i) => onHome?.(24 + i));
    return fx.act({ from: A }, (c) => { const p = c.p, fly = Math.max(1.6, secs * .55), t0 = (i) => i / n * (secs - fly), way = (i, k, o) => { const B = all[i], L = Math.hypot(B.x - A.x, B.z - A.z); o.set(lerp(A.x, B.x, k), lerp(A.y, B.y, k) + hump(k) * (4 + L * .16), lerp(A.z, B.z, k)); const w = hump(k) * (1 + L * .04); o.x += Math.sin(i * 2.4 + k * 5) * w; o.z += Math.cos(i * 1.7 + k * 5) * w; return o; }; if (sound) c.at(0, () => this.sfx('thimbles_home'));
      c.at(0, () => { const im = c.take('solid:thimbles8'); c.tw(0, secs + .8, (k) => { for (let i = 0; i < n; i++) { const t = c.t - t0(i), u = eIO(clamp(t / fly)); if (t < 0) continue; way(i, u, _p); const s = .7 * eBack(win(t, 0, .3)) * (1 - eIn(win(t, fly + .3, fly + .7))); put(im, i, _p.x, _p.y, _p.z, t * 5 * (1 - u), t * 3, .5 * Math.sin(t * 7) * (1 - u), tiny(s)); if (t < fly && fx.rnd() < .35) p.emit(1, _p.x, _p.y, _p.z, { ...MOTE, sz: [.14, .34] }); } if (k >= 1) c.drop(im); }); });
      all.forEach((B, i) => c.at(t0(i) + fly, () => { p.emit(12, B.x, B.y + .2, B.z, { ...MOTE, d: UP, cone: .7, v: [.6, 2.2], sz: [.1, .28] }); onHome?.(i); })); c.end(secs); }).promise;
  }
  clear() { this.unlit(); this.a = null; }
  dispose() { this.clear(); for (const f of this.off) f(); }
}

/* ---- what the moves leave on somebody for a few turns */
const face = (m) => { const c = m.fx.G.camera, r = m.o.root.position; m.x = r.x; m.y = r.y; m.w = r.z; if (c) _d.set(c.position.x - r.x, 0, c.position.z - r.z).normalize(); else _d.set(1, 0, 0); return Math.atan2(_d.x, _d.z); }, size = (m) => m.going ? 1 - m.k : 0;
/** Signed: the form hangs on whoever has signed it, sealed, and is longer than they are. */
KIND.signed = { on(m) { m.a = m.fx.take('rib:bill8:1:22'); const u = m.a.material.uniforms; u.uC1.value.set(0xe4efe6); u.uC2.value.set(0xffffff); u.uC3.value.set(0x2c3c48); u.uP.value.set(0, 1.01, 15, 0); m.b = m.fx.take('solid:seal8'); }, tick(m) { const yaw = face(m), top = Math.min(m.h * .74, m.h - .1), out = m.r + .12 * m.z, L = Math.max(top * .92, .6 * m.z) * eOut(m.k), t = m.t; _s.set(_d.z, 0, -_d.x); m.a.shape(0, (q, u) => { q.set(m.x, m.y + Math.max(.05, top - u * L), m.w).addScaledVector(_d, out + .05 * Math.sin(u * 5 + t * 2) * u + (u * L > top ? (u * L - top) : 0)).addScaledVector(_s, .07 * m.z * Math.sin(u * 3 + t * 1.6) * u); }, () => .24 * m.z); m.a.commit(); m.a.material.uniforms.uP.value.x = size(m); m.b.position.set(m.x, m.y + top, m.w).addScaledVector(_d, out + .06); m.b.rotation.set(0, yaw, .12 + .04 * Math.sin(t * 1.6), 'YXZ'); m.b.scale.setScalar(tiny(Math.min(.95 * m.z, m.h * .7) * eBack(m.k))); },
  off(m) { m.fx.p.emit(12, m.x, m.y + m.h * .6, m.w, SHEET, m.z); } };
/** Not at home: a letter waits in the air in front of whoever has posted themselves, and turns to show the arrow back. */
KIND.post = { on(m) { m.a = m.fx.take('solid:letter'); m.b = m.fx.take('bill:sound'); const u = m.b.material.uniforms; u.uC1.value.set(0xc77fd0); u.uC2.value.set(0xffffff); u.uC3.value.set(0x431c5c); u.uP.value.set(2, .3, .025, 0); }, tick(m) { const yaw = face(m), y = m.y + m.h + .5 * m.z + .07 * m.z * Math.sin(m.t * 2.4), q = (m.t % 2.6) / 2.6; m.a.position.set(m.x, y, m.w); m.a.rotation.set(0, yaw + (q > .8 ? eIO((q - .8) / .2) * TAU : .25 * Math.sin(m.t * 1.3)), .08 * Math.sin(m.t * 1.9), 'YXZ'); m.a.scale.setScalar(tiny(.5 * m.z * eBack(m.k) * (m.going ? 1 + (1 - m.k) * .6 : 1))); m.b.position.copy(m.a.position); m.b.scale.setScalar(1.7 * m.z); m.b.material.uniforms.uK.value = q; m.b.material.uniforms.uA.value = .5 * (1 - q) * m.k; },
  off(m) { m.fx.p.emit(14, m.x, m.y + m.h + .5 * m.z, m.w, SPARKS, m.z); } };
/** Stuck Fast: three horseshoes round the feet, and filings that stand up. */
KIND.magnet = { on(m) { m.a = m.fx.take('solid:magnets8'); }, tick(m, dt) { const r = m.o.root.position, R = m.r + .22 * m.z, s = .6 * m.z * eBack(m.k); m.x = r.x; m.y = r.y; m.w = r.z; for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + m.yaw + .8; put(m.a, i, r.x + Math.sin(a) * R, r.y + (.33 + (m.going ? 1 - m.k : 0)) * s, r.z + Math.cos(a) * R, 0, a, 0, tiny(s)); } if (m.fx.rnd() < dt * 5 * m.k) { const a = m.fx.rnd() * TAU; m.fx.p.emit(1, r.x + Math.cos(a) * R * 1.3, r.y + .04, r.z + Math.sin(a) * R * 1.3, { s: S.sliver, r: .05, d: UP, cone: .08, v: [.05, .2], life: [.4, .9], sz: [.12, .24], c: [0x3a464e, 0x8fa0aa], rot: 0, ink: .4 }, m.z); } },
  off(m) { m.fx.p.emit(12, m.x, m.y + .2, m.w, { ...SPARKS, r: m.r, flat: 1 }, m.z); } };
/** The whistle has blown. Steam from every joint, and two lines of light that nobody has drawn. `charge` on Millipaid shows this. */
STATUS.train = { tick(fx, o, b, dt, t, st) { st.k = Math.min(1, (st.k || 0) + dt * .9); const r = fx.rnd; if (r() < dt * 26 * st.k) { const a = r() * TAU, R = o.radius || 1; fx.p.emit(1, b.x + Math.cos(a) * R, b.y + r() * o.height * .7, b.z + Math.sin(a) * R, { ...STEAM, d: [Math.cos(a), .3, Math.sin(a)], cone: .3, v: [1, 3] }, b.s * .6); } if (r() < dt * 16 * st.k) fx.p.emit(1, b.x, b.y + .1, b.z, { ...SPARKS, r: (o.radius || 1), flat: 1 }, b.s * .6); if ((st.t = (st.t || 0) + dt) > 1.5) { st.t = 0; fx.shake(.03 * st.k, .3); } } };
