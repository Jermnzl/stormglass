// What the bottom of the sea needs besides its moves. js/vfx/index.js fetches this file with the moves of chapter seven and hangs it up; everything is safe to call before it has come.
// By itself, in the wet: breath from every helmet near you, sand that hangs where you jump off, land and walk, a burst when you kick, four long threads of water behind you in a current, specks that sink; and whatever the older moves throw up slows down, hangs, and is half of it bubbles (Particles.wet).
//   G.vfx.ambient.breath(pos, n = 5)     a mouthful of bubbles, for whoever has no helmet of his own (an omen, a kettle)
//   G.vfx.ambient.sand(pos, size = 1)     something was put down, or somebody
//   G.vfx.ambient.flood({ at, half, y, up, from }, dt)     every frame while a room fills (up: true) or empties. at: the middle of its floor, half: { x, z }, y: where the water stands now, from: the mouth of the pipe, if it has one
//   G.vfx.ambient.chaingroan(a, b, size = 1)     something very large has twitched: rust and silt come off the chain between a and b
//   G.vfx.farlight({ from, secs = 3.4, k = 1 })     the far light goes once over everything, from left to right (from: where the lamp is; else world.points.brink, or the north). Resolves when it is by
//   G.vfx.hail(pos, { secs = 7, reach = 130 })     Juno says it, and it goes out from her over the whole of the Downwater. onReach(metres) while it runs
//   G.vfx.warm(side, on, pos)     the street of Housewarming, for as long as its windows are lit
//   G.vfx.mark(omen, 'bubble', on)     the events of Bubble Wrap. What charges on Lurelorn is the lamp (STATUS.lure)
import * as THREE from 'three';
import { clamp, lerp, eOut, eIn, eIO, eBack } from './stage.js';
import { SHAPE as S } from './textures.js';
import { put } from './solids.js';
import { groundRing } from './moves-a.js';
import { v, win, hump } from './moves-d.js';
import { KIND } from './marks.js';
import { STATUS } from './states.js';
import './props-i.js';

const _p = v(), _f = v(), _q = v(), TAU = 6.2832, tiny = (k) => Math.max(.001, k), WATER = [0x8fe8f4, 0xffffff, 0x2f86a8];
const PALE = [0xe8ffff, 0xbff0f4, 0xffffff], own = 1 /* knows by itself that it is under water */;
const BREATH = { own, s: S.bubble, r: .1, d: [0, 1, 0], cone: .16, v: [.7, 1.3], g: -.5, life: [1.4, 2.6], sz: [.06, .17], grow: 1.6, delay: [0, .55], c: PALE, rot: [-.3, .3], ink: .3 }, FROTH = { own, s: S.bubble, r: .35, v: [.4, 1.7], g: -1.1, drag: 1.1, life: [.6, 1.3], sz: [.05, .16], grow: 1.3, c: PALE, rot: [-.3, .3], ink: .3 };
const SAND = { own, s: [S.soft, S.soft, S.puff], r: .3, flat: 1, out: 1, v: [.3, 1.1], up: [.1, .5], drag: 1.8, g: .1, life: [1, 2], sz: [.24, .56], grow: 1.8, bite: 1, ink: -.1, c: [0xf0e8cc, 0xe0d8b4, 0xfaf4e0], rv: [0, .4] }, GRIT = { own, s: S.rock, r: .2, flat: 1, out: 1, v: [.4, 1.3], up: [.9, 2], g: 3.4, drag: .6, life: [.6, 1.1], sz: [.04, .09], c: [0xa89474, 0xd0c09a], rv: [1, 4], ink: .5 };
const SPECK = { own, s: [S.soft, S.mote], box: [13, 6, 13], d: [.15, -.35, .1], cone: .6, v: [.05, .22], life: [3.4, 6], sz: [.025, .07], c: [0xe8f6f0, 0xbfe4e4], add: .35, rot: 0 }, RUST = { own, s: [S.rock, S.shard, S.sliver], r: .3, v: [.2, .9], g: 1.6, drag: .5, life: [1.4, 2.6], sz: [.07, .24], c: [0xa8542c, 0x6a3a24, 0x4a4650], rv: [.6, 3], ink: .5 };
const FOAM = { own, s: [S.puff, S.bubble, S.puff], r: .2, d: [0, 1, 0], cone: .8, v: [.2, .8], g: -.3, drag: 1, life: [.5, 1.1], sz: [.18, .46], grow: 1.5, c: [0xffffff, 0xd8fbff, 0xa8ecf0], bite: 1, ink: 0 }, JET = { own, s: [S.streak, S.drop, S.bubble], r: .22, d: [0, -1, 0], cone: .16, v: [2.4, 4.6], g: 6, life: [.4, .8], sz: [.16, .36], str: .05, c: [0xffffff, 0xbff4fa], ink: .2 };
const LAMP = [0xffc85a, 0xfffbe8, 0x5a3c1a], STREET = Array.from({ length: 8 }, (_, i) => (i + .5) * TAU / 8);
const N = 26, SPAN = .24 /* metres between two points of the wake */;

export class Downwater {
  constructor(fx) {
    this.fx = fx; this.next = new WeakMap(); this.streets = new Map(); this.wake = null; this.wk = this.wt = this.acc = this.step = this.fizz = 0; this.path = Array.from({ length: N }, () => v()); this.last = v(1e9, 0, 0); this.line = null; const bus = fx.G.bus; this.off = [];
    const on = (id, fn) => { if (bus?.on) { bus.on(id, fn); this.off.push(() => bus.off?.(id, fn)); } }; on('kick', (e) => { const q = e?.pos || fx.G.player?.pos; if (q) this.kick(q); });
    on('current', (e) => { const q = fx.G.player?.pos; if (!q || !this.here) return; if (e?.on) for (const o of this.path) o.set(q.x, q.y + .95, q.z); fx.p.emit(e?.on ? 22 : 14, q.x, q.y + .9, q.z, { ...FROTH, r: .8, v: [.8, 2.6] }); });
    on('surface', (e) => { if (e && this.here) { if (e.in) fx.p.emit(20, e.x, e.y, e.z, { ...FROTH, r: .7 }); else fx.p.emit(16, e.x, e.y, e.z, { ...FROTH, s: S.drop, r: .5, flat: 1, out: 1, v: [.5, 1.7], up: [1.4, 3.2], g: 9, life: [.4, .7] }); } });
  }
  get here() { return this.fx.G.region?.id === 'downwater'; }
  /** Is there water where this is? */
  wetAt(q) { const W = this.fx.G.world; return !!W?.deep && !W.dryAt?.(q.x, q.y + .9, q.z); }
  update(dt) {
    const { fx } = this, G = fx.G, p = fx.p; this.warmth(dt); if (!this.here) { p.wet = false; if (this.wake) this.dropWake(); return; }
    const M = G.battles?.active ? G.battles.models : null, hero = G.player?.pos, h = G.player?.human, D = G.player?.deep, cam = G.camera; p.wet = M?.mine ? this.wetAt(M.mine.root.position) : hero ? this.wetAt(hero) : !!G.world?.deep;
    // breath. Everybody has his own time for it
    const each = (o, x, y, z, gap, n) => { let t = this.next.get(o); if (t === undefined) t = fx.rnd() * gap; t -= dt; if (t <= 0) { t = gap * (.75 + fx.rnd() * .5); this.breath(_p.set(x, y, z), n); } this.next.set(o, t); };
    if (h?.helmOn && hero && h.root.visible) { const b = h.bones?.head; if (b) b.getWorldPosition(_f); else _f.set(hero.x, hero.y + 1.6, hero.z); const busy = D?.on || (D?.kicked || 0) > .1; each(h, _f.x, _f.y + .3, _f.z, busy ? 1.1 : 3.2, busy ? 4 : 5); }
    if (!M) { const live = G.props?.live; if (live && cam) for (const n of live.values()) { const a = n.actor; if (!a?.helmOn || !n.root.visible) continue; const q = n.root.position; if ((q.x - cam.position.x) ** 2 + (q.z - cam.position.z) ** 2 < 420) each(a, q.x, q.y + (a.height || 1.6) + .08, q.z, 4.2, 4); } } else for (const o of [M.mine, M.foe]) if (o?.root.visible && p.wet) { const q = o.root.position; each(o, q.x, q.y + o.height * .9, q.z, 4.6, 3); }
    // the specks that are always sinking
    if (p.wet && cam) { const e = cam.matrixWorld.elements; this.acc += dt * (M ? 8 : 15); while (this.acc >= 1) { this.acc--; p.emit(1, e[12] - e[8] * 7, e[13] + .4, e[14] - e[10] * 7, SPECK); } }
    if (hero && !M) this.body(dt, hero, D);
  }
  /** Your own feet, and what trails behind you. */
  body(dt, q, D) {
    const { fx } = this, p = fx.p, V = fx.G.player.vel, sp = V ? Math.hypot(V.x, V.z) : 0, on = !!D?.on, ground = fx.G.player.grounded ?? (V ? Math.abs(V.y) < .2 : true); if (this.wasUp !== undefined && this.wasUp !== ground && p.wet) { if (!ground && V?.y > 2) this.sand(q, .8); } this.wasUp = ground;
    if (p.wet && !on) { if (ground && sp > 2) { this.step += dt * sp; if (this.step > 2.4) { this.step = 0; p.emit(2, q.x, q.y + .04, q.z, SAND, .7); } } else if (!ground && V?.y > 1.6) { this.fizz += dt * 9; while (this.fizz >= 1) { this.fizz--; p.emit(1, q.x, q.y + .3, q.z, { ...FROTH, r: .2, v: [.1, .4] }); } } }
    // a wake: four threads that were where you were
    const want = on || (D?.free || 0) > 0 && !ground; this.wk = clamp(this.wk + (want ? dt * 3.4 : -dt * 2)); if (this.wk <= 0) { if (this.wake) this.dropWake(); return; } if (!this.wake) { this.wake = fx.take(`rib:stream:4:${N}`); const u = this.wake.material.uniforms; u.uC1.value.set(0x7fdcec); u.uC2.value.set(0xffffff); u.uC3.value.set(0x2f86a8); u.uP.value.set(0, 1, 3, 0); for (const o of this.path) o.set(q.x, q.y + .95, q.z); this.line ||= [(o, k, s) => { const P = this.path, f = (1 - k) * (N - 1.01), i = Math.floor(f); o.lerpVectors(P[i], P[Math.min(N - 1, i + 1)], f - i); const a = s * 1.571 + f * .16 + this.wt * 2.2, r = .3 + (1 - k) * .4; o.x += Math.cos(a) * r; o.y += Math.sin(a) * r * .8; o.z += Math.sin(a + 1) * r * .7; }, (k) => .03 + .07 * k * (1 - k) * 4]; }
    this.wt += dt; const P = this.path; P[0].set(q.x, q.y + .95, q.z); if (P[0].distanceToSquared(P[1]) > SPAN * SPAN) { const end = P.pop(); end.copy(P[0]); P.splice(1, 0, end); }
    for (let s = 0; s < 4; s++) this.wake.shape(s, ...this.line); this.wake.commit(); this.wake.material.uniforms.uA.value = this.wk * .7; if (on) { this.fizz += dt * 26; while (this.fizz >= 1) { this.fizz--; const o = P[1 + Math.floor(fx.rnd() * 5)]; p.emit(1, o.x, o.y, o.z, { ...FROTH, r: .6, v: [.1, .5] }); } }
  }
  dropWake() { this.fx.give(this.wake); this.wake = null; this.wk = 0; }
  breath(q, n = 5) { this.fx.p.emit(n / this.fx.count, q.x, q.y, q.z, BREATH); }
  sand(q, z = 1) { const p = this.fx.p; p.emit(8, q.x, q.y + .05, q.z, SAND, z); p.emit(5, q.x, q.y + .05, q.z, GRIT, z); }
  kick(q) { if (!this.wetAt(q)) return; const p = this.fx.p; p.emit(20, q.x, q.y + .25, q.z, { ...FROTH, d: [0, -1, 0], cone: .7, v: [1.2, 3.4], drag: 2.6 }); p.emit(4, q.x, q.y + .2, q.z, { own, s: S.ring, v: 0, life: [.3, .45], sz: [.3, .5], grow: 2.6, c: 0xeafcff, add: .3, rot: 0 }); }
  /** Dust, asked for by whoever does not know where he is. */
  dust(q, n) { if (!this.here || !this.wetAt(q)) return false; this.sand(q, clamp(.5 + n * .09, .5, 1.3)); return true; }

  flood({ at, half = { x: 3, z: 3 }, y, up = true, from } = {}, dt = .016) {
    const { fx } = this, p = fx.p; this.pour = (this.pour || 0) + dt * 110; if (!at) return;
    while (this.pour >= 1) { this.pour--; const k = fx.rnd(), a = fx.rnd() * 2 - 1, wall = fx.rnd() < .5, x = at.x + half.x * (wall ? Math.sign(a) * .97 : a), z = at.z + half.z * (wall ? fx.rnd() * 2 - 1 : (fx.rnd() < .5 ? -.97 : .97));
      if (k < .5) p.emit(1, x, y + .06, z, FOAM); else if (k < .78) p.emit(1, at.x + half.x * a * .9, lerp(at.y, y, fx.rnd()), at.z + half.z * (fx.rnd() * 1.8 - .9), { ...FROTH, sz: [.06, .2] }); else if (from && up) p.emit(1, from.x, from.y, from.z, JET); else p.emit(1, x, y + .1, z, { ...FROTH, s: S.drop, g: 6, d: [0, 1, 0], cone: .5, v: [.8, 2], life: [.4, .7] }); }
    fx.shake(.02, .2);
  }
  chaingroan(a, b, z = 1) { const { fx } = this, p = fx.p, L = Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z), n = Math.min(14, Math.ceil(L / 1.5)); for (let i = 0; i <= n; i++) { const k = i / n; p.emit(3, lerp(a.x, b.x, k), lerp(a.y, b.y, k), lerp(a.z, b.z, k), { ...RUST, delay: [0, .5] }, z); p.emit(1, lerp(a.x, b.x, k), lerp(a.y, b.y, k), lerp(a.z, b.z, k), { ...SAND, r: .4, c: [0x9a8f80, 0x7a7068], delay: [0, .6] }, z); } this.sand(b.y < a.y ? b : a, z * 1.4); fx.shake(.05 * z, .6); }

  farlight({ from, secs = 3.4, k = 1 } = {}) {
    const G = this.fx.G, b = G.world?.points?.brink, at = v(); if (from) at.set(from.x, from.y, from.z); else if (b) at.set(b.x, b.y + 14, b.z - 60); else at.set(0, 24, -200);
    return this.fx.act({ from: at.clone(), to: at.clone() }, (c) => { const calm = this.fx.calm ? .5 : 1; c.at(0, () => { const m = c.take('solid:sweep'), u = m.material.uniforms; c.tw(0, secs, (q) => { const cam = G.camera; if (cam) { _p.copy(at).project(cam); const front = _p.z < 1; u.uP.value.set(front ? clamp(_p.x, -1.6, 1.6) : -clamp(_p.x, -1.6, 1.6), front ? clamp(_p.y, -1, 1.2) : .5, lerp(-1.25, 1.25, eIO(q)), front ? 1 : .35); } u.uA.value = k * calm * Math.min(1, q * 6, (1 - q) * 6); if (q >= 1) c.drop(m); }); }); c.tw(0, secs, (q) => this.fx.darken(.16 * hump(q), 0x3a5a8a)); c.end(secs); }).promise;
  }
  hail(q, { secs = 7, reach = 130, onReach } = {}) {
    const { fx } = this, W = fx.G.world; return fx.act({ from: v(q.x, q.y, q.z), to: v(q.x, q.y, q.z) }, (c) => {
      const p = c.p, at = c.A.feet, M = [72, 108, 144][fx.q], T = [0xffd27a, 0xffffff, 0x4ab8c8], R = (t) => reach * Math.pow(clamp(t / secs), 1.55) + .4, land = new Float32Array(M); let r0 = 0; const hug = (o, u, s, i) => { const a = u * TAU, r = Math.max(.1, r0 - s * (1.2 + r0 * .035)); o.set(at.x + Math.cos(a) * r, land[i] + .22 + s * .1 + r0 * .003, at.z + Math.sin(a) * r); }, wide = (u, s) => (.09 + r0 * .009) * (1 - s * .26);
      c.bill('beacon', v(at.x, at.y + 1.3, at.z), 3, T, [.8, .8, .7], 0, 2.6, (d, k, u) => { u.uK.value = .8; u.uA.value = Math.min(1, k * 10) * (1 - eIO(k)); d.scale.setScalar(lerp(2, 9, eOut(k))); }); groundRing(c, 0, at, 9, T, 1.4);
      c.at(0, () => { const r = c.take(`rib:hail:3:${M}`, T, [0, 1, 0, 0]); c.tw(0, secs, (k) => { r0 = R(c.t); for (let i = 0; i < M; i++) { const a = i / (M - 1) * TAU, h = W?.heightAt?.(at.x + Math.cos(a) * r0, at.z + Math.sin(a) * r0); land[i] = Math.max(at.y - 6, Number.isFinite(h) ? h : at.y); } for (let s = 0; s < 3; s++) r.shape(s, hug, wide); r.commit(); r.material.uniforms.uA.value = Math.min(1, k * 8) * (1 - eIn(win(k, .7, 1))); onReach?.(r0); if (k >= 1) c.drop(r); }); });
      c.shell('dome', 'hail', at, T, [0, 0, 0], 0, secs, (d, k, u) => { d.scale.setScalar(R(c.t)); u.uK.value = 1; u.uA.value = Math.min(1, k * 10) * (1 - win(k, .55, 1)); }); c.every(.1, secs * .8, 34, () => { const a = c.rnd() * TAU, x = at.x + Math.cos(a) * r0, z = at.z + Math.sin(a) * r0; if (r0 < 45) p.emit(1, x, (W?.heightAt?.(x, z) ?? at.y) + .2, z, { own, s: [S.soft, S.bubble, S.soft], r: .5, d: [0, 1, 0], cone: .4, v: [.4, 1.4], life: [1.2, 2.4], sz: [.12, .34], c: 0xffffff, c2: 0xffd27a, add: .5, rot: 0 }); }); c.end(secs);
    }).promise;
  }

  /** The street stays up round whoever lives there, and a house that would stand before the lens, or between the two of them, is not at home. */
  warm(side, on, pos) { const had = this.streets.get(side); if (!on) { if (had) had.on = false; return; } if (had) { had.on = true; had.t = Math.min(had.t, .5); return; } if (!pos) return; const M = this.fx.G.battles?.models, foe = side === 'mine' ? M?.foe : M?.mine, me = M?.[side], a0 = foe ? Math.atan2(pos.z - foe.root.position.z, pos.x - foe.root.position.x) : 0, r = (me?.radius || .6) + .85, st = { on: true, t: 0, k: 1, pos, fx: -Math.cos(a0), fz: -Math.sin(a0), im: this.fx.take('solid:houses'), li: this.fx.take('solid:windows'), po: this.fx.take('decal:pool'), at: STREET.map((a, i) => { const x = pos.x + Math.cos(a0 + a) * r, z = pos.z + Math.sin(a0 + a) * r; return { x, z, y: this.fx.heightAt(x, z, pos.y) - .03, s: (.62 + (i % 3) * .1) * clamp((me?.height || 1) / 1.5, 1, 1.7), home: 0, yaw: Math.atan2(pos.x - x, pos.z - z) }; }) }; const u = st.po.material.uniforms; u.uC1.value.set(0xffb45a); u.uC2.value.set(0xfff2d0); u.uC3.value.set(0x8a4a1c); u.uP.value.set(.12, .5, 0, 0); u.uA.value = 0; st.po.position.set(pos.x, pos.y + .035, pos.z); st.po.scale.set(r * 2.7, 1, r * 2.7); this.fx.heights(st.po); this.streets.set(side, st); }
  warmth(dt) {
    for (const [side, q] of this.streets) { q.t += dt; if (!q.on) q.k -= dt / 1.3; if (q.k <= 0) { this.shut(q); this.streets.delete(side); continue; } q.po.material.uniforms.uA.value = (.34 + .04 * Math.sin(q.t * 2.3)) * win(q.t, .3, 1.2) * (q.on ? 1 : q.k); /* lamplight on the sand, so that you know it from every side */
      for (let i = 0; i < 8; i++) { const h = q.at[i], c = this.fx.G.camera?.position, off = Math.hypot(h.x - q.pos.x, h.z - q.pos.z), clear = ((h.x - q.pos.x) * q.fx + (h.z - q.pos.z) * q.fz) / off < .85 && (!c || (h.x - q.pos.x) * (c.x - q.pos.x) + (h.z - q.pos.z) * (c.z - q.pos.z) < .15 * off * Math.hypot(c.x - q.pos.x, c.z - q.pos.z)); h.home = clear ? clamp(h.home + dt * 3) : 0; const up = eBack(win(q.t, i * .04, .3 + i * .04)) * eIO(h.home) * (q.on ? 1 : clamp((q.k - .02 - i * .02) * 4)), s = tiny(h.s * up), dark = h.home < .5 || !q.on && q.k < .92 - i * .08 || q.t < .35 + i * .08; put(q.im, i, h.x, h.y, h.z, 0, h.yaw, 0, s); put(q.li, i, h.x, h.y, h.z, 0, h.yaw, 0, dark ? .001 : s, dark ? .001 : s, s); if (!dark && this.fx.rnd() < dt * .7) this.fx.p.emit(1, h.x, h.y + h.s * 1.15, h.z, { ...BREATH, r: .04, delay: 0, sz: [.05, .11] }); }
      if (q.on && this.fx.rnd() < dt * 5) { const h = q.at[Math.floor(this.fx.rnd() * 8)]; if (h.home > .5) this.fx.p.emit(1, h.x, h.y + .4, h.z, { own, s: [S.mote, S.soft], r: .4, d: [0, 1, 0], cone: .3, v: [.1, .4], life: [1, 2], sz: [.07, .16], c: 0xffffff, c2: 0xffb45a, add: .5, rot: 0 }); } }
  }
  shut(q) { for (const o of [q.im, q.li, q.po]) this.fx.give(o); }
  clear() { for (const q of this.streets.values()) this.shut(q); this.streets.clear(); if (this.wake) this.dropWake(); }
  dispose() { this.clear(); for (const f of this.off) f(); }
}

/** Bubble Wrap: it sits round whoever blew it, and swims a little when they move. */
KIND.bubble = { on(m) { m.a = m.fx.take('shell:ball:film'); const u = m.a.material.uniforms; u.uC1.value.set(WATER[0]); u.uC2.value.set(WATER[1]); u.uC3.value.set(WATER[2]); u.uP.value.set(.6, 0, 0, 0); m.R = Math.max(m.h * .62, m.r * 1.12) + .14 * m.z; m.px = m.x; m.pz = m.w; m.wob = 0; }, tick(m, dt) { const r = m.o.root.position, d = Math.hypot(r.x - m.px, r.z - m.pz) / Math.max(dt, .004); m.px = r.x; m.pz = r.z; m.wob += (clamp(d * .03, 0, .16) - m.wob) * Math.min(1, dt * 6); const w = (.02 + m.wob) * Math.sin(m.t * (m.wob > .03 ? 15 : 3.2)), s = m.R * (m.going ? 1 + (1 - m.k) * .3 : eBack(clamp(m.k * 1.6))); m.a.position.set(r.x, r.y + Math.max(m.h * .5, m.R * .82), r.z); m.a.scale.set(tiny(s * (1 + w)), tiny(s * (1 - w)), tiny(s * (1 + w))); m.a.material.uniforms.uK.value = 1; m.a.material.uniforms.uA.value = m.going ? m.k ** 3 : 1; if (!m.going && m.fx.rnd() < dt * 1.4) m.fx.p.emit(1, r.x, r.y + m.h * .3, r.z, { ...FROTH, r: m.r }, 1); },
  off(m) { const y = m.o.root.position.y + Math.max(m.h * .5, m.R * .82), p = m.fx.p, x = m.o.root.position.x, z = m.o.root.position.z; p.emit(26, x, y, z, { own, s: [S.drop, S.sliver, S.bubble], r: m.R, edge: 1, out: 1, v: [1, 3.2], g: 2.4, drag: 1.6, life: [.35, .8], sz: [.1, .26], c: [0xffffff, 0xbff4ff, 0xffd8f4], str: .05, ink: .3 }, 1); p.emit(1.4 / m.fx.count, x, y, z, { own, s: S.ring, v: 0, life: .32, sz: m.R * 2.1, grow: 1.5, c: 0xeafcff, add: .4, rot: 0 }, 1); m.fx.shake(.05, .16); } };
/** Everything goes darker, and the lamp looks better and better. `charge` on Lurelorn shows this. */
STATUS.lure = { tick(fx, o, b, dt, t, st) { st.k = Math.min(1, (st.k || 0) + dt * .9); const a = o.anchors?.light || o.anchors?.head; if (a) a.getWorldPosition(_q); else _q.set(b.x, b.y + o.height, b.z); fx.darken(.62 * st.k, 0x0a0e24); fx.pocket(_q, .75 + .06 * Math.sin(t * 3), .75 * st.k); if (fx.rnd() < dt * 22 * st.k) fx.p.emit(1, _q.x, _q.y, _q.z, { own, s: [S.mote, S.soft], r: 2.2, edge: 1, to: _q, life: [.8, 1.4], sz: [.1, .24], c: LAMP[1], c2: LAMP[0], add: .5, rot: 0 }, b.s * .7); } };

