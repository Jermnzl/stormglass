// What the Everleaf needs besides its moves. js/vfx/index.js fetches this file with the moves of chapter six and hangs it up; everything is safe to call before it has come.
// By itself, near the player: spores that glow in the dark down on the floor; leaves that fall, once they do (world.autumn 0..1, or the flag ffall); a few leaves off a vine you catch or let go; a puff from a cap that throws you.
//   G.vfx.ambient.barkdust(pos, size = 1)     bark and dust come off: something very large has moved
//   G.vfx.ambient.ringdust(centre, r, dt)     every frame while a ring of the Ringwood turns: r its outer edge
//   G.vfx.ambient.crumbs(pos, n = 4)     what falls down from where something is chewing
//   G.vfx.ambient.mothdust(pos, vel, dt)     every frame behind a wing
//   G.vfx.jaropen(pos, size = 1, n = 0)     a jar of goodbyes: the light goes out of it, and what was said (n: who)          size 1 is a jar on a shelf, 9 the great one
//   G.vfx.leafland(pos)     the first leaf touches the ground
//   G.vfx.leafcloak(pos, { r, h, secs })     leaves come from all round, and wind themselves about whoever stands there
import * as THREE from 'three';
import { clamp, lerp, eOut, eIn, eIO, eBack } from './stage.js';
import { SHAPE as S } from './textures.js';
import { put } from './solids.js';
import { groundRing } from './moves-a.js';
import { v, win, hump } from './moves-d.js';
import { KIND } from './marks.js';
import './props-h.js';

const _p = v(), _f = v(), TAU = 6.2832, tiny = (k) => Math.max(.001, k), T = [0xffb42e, 0xfffbe0, 0xa8481a];
/** What hangs in the air: down on the floor in the dark, up in the green, and inside the tree. */
const DEEP = { s: S.soft, box: [12, 4.4, 12], d: [0, 1, 0], cone: .6, v: [.05, .3], life: [2.8, 5], sz: [.1, .3], grow: 1.3, c: [0xd8fff0, 0xe8e0ff, 0xfff2c8], add: .65, rot: 0 }, DEEPC = [0x4ae0b0, 0x9a78ff, 0xffc05a, 0x5ad8e8], POLLEN = { s: S.soft, box: [12, 6, 12], d: [.5, .2, .2], cone: .5, v: [.08, .35], life: [2.4, 4.4], sz: [.06, .15], c: 0xfffbd8, c2: 0xd8f08a, add: .5, rot: 0 }, DUST = { ...POLLEN, box: [11, 6, 11], c: 0xfff0d0, c2: 0xe8a85a, v: [.03, .16] };
const FALL = { s: [S.leaf, S.leaf, S.leaf, S.petal], box: [14, 6, 14], d: [.35, -1, .12], cone: .3, v: [.7, 1.5], drag: .12, g: .1, life: [3.6, 6], sz: [.24, .5], c: [0xffc83a, 0xf59a2a, 0xe8662a, 0xffe06a, 0xd84a28], flut: 1, rv: [.6, 2.6], ink: .3 }, GREEN = { s: [S.leaf, S.leaf, S.petal], r: .35, d: [0, -.4, 0], cone: .9, v: [.4, 1.6], drag: 1, g: 1.1, life: [1.1, 2.1], sz: [.12, .26], c: [0x86b83e, 0xb8dc5a, 0x4f8a34], flut: 1, rv: [1, 5] };
const BARK = { s: [S.rock, S.sliver, S.rock, S.shard], r: 1, v: [.6, 2.6], g: 8, life: [.9, 1.7], sz: [.16, .5], c: [0x6a4a34, 0x9a7048, 0x4a3426, 0x7a9a4a], rv: [1, 7], ink: .5 }, HAZE = { s: [S.puff, S.puff, S.soft], r: 1.2, v: [.3, 1.4], drag: 1.4, g: .3, life: [1, 2], sz: [.4, 1], grow: 1.8, bite: 1, ink: -.1, c: [0x8f7a58, 0x75704a, 0xa8946a], rv: [0, .6] };
const FLECK = { s: [S.leaf, S.petal, S.rock], r: .5, d: [0, -1, 0], cone: .5, v: [.3, 1.4], g: 5, life: [1, 1.8], sz: [.1, .26], c: [0x86b83e, 0xc8e46a, 0x4f8a34], flut: 1, rv: [2, 8] }, WINGDUST = { s: [S.mote, S.spark, S.soft], r: 1, v: [.1, .6], g: .35, life: [1.4, 2.8], sz: [.12, .34], grow: .5, c: 0xfff8d8, c2: 0xffb43a, add: .55, rot: 0 };
/** Six voices, six lights. */
const SAID = [[0xffc23a, 0xfffbe0, 0x8a4a1c], [0xff8f7a, 0xfff0e8, 0x7a2430], [0x7fd8c0, 0xf4fffb, 0x1c5a50], [0xb79aff, 0xf8f0ff, 0x3a2470], [0x9ad8f0, 0xf6fdff, 0x1c4a70], [0xf0a0d0, 0xfff2fa, 0x6a2458]];

export class Everleaf {
  constructor(fx) { this.fx = fx; this.acc = this.leaves = 0; this.was = null; this.held = null; this.k0 = 0; this.stir = 0; this.honey = null; this.off = null; const cap = (e) => { const c = e?.c; if (c) this.puff(_p.set(c.x, c.y, c.z), c.r || 2); }; const bus = fx.G.bus; if (bus?.on) { bus.on('cap', cap); this.off = () => bus.off?.('cap', cap); } }
  /** 0 before the first leaf, 1 when they are all coming down; a little more while it is happening. */
  get autumn() { const G = this.fx.G; return clamp(G.world?.autumn ?? (G.state?.flags?.ffall ? 1 : 0)); }
  update(dt) {
    const { fx } = this, G = fx.G, cam = G.camera, p = fx.p; if (this.honey) { fx.darken(.2 * this.honey.k, 0xffc070); this.honey.k = clamp(this.honey.k + (this.honey.on ? dt : -dt * 1.6)); if (!this.honey.on && this.honey.k <= 0) this.honey = null; else if (this.honey.on && fx.rnd() < dt * 12) { const q = this.honey.at; p.emit(1, q.x, q.y + 1.6, q.z, { s: [S.mote, S.soft, S.spark], box: [9, 3, 9], v: [0, .04], life: [1.8, 3], sz: [.08, .2], c: 0xfff6d0, c2: 0xffb43a, add: .5, rot: 0 }); } }
    if (G.region?.id !== 'everleaf' || !cam) return;
    const hero = G.player?.pos, e = cam.matrixWorld.elements, x = e[12] - e[8] * 7, z = e[14] - e[10] * 7, y = cam.position.y, zone = this.zone(hero), inside = zone === 'ringwood' || !!G.world?.within?.(cam.position) /* no leaf falls in Auntie Burr's kitchen */, fight = G.battles?.active ? .5 : 1, k = this.autumn;
    // in the air near you
    this.acc += dt * fight * (inside ? 11 : y < 11 ? lerp(32, 9, k) : 12); while (this.acc >= 1) { this.acc--; if (inside) p.emit(1, x, y + .4, z, DUST); else if (y < 11 && k < .6) { DEEP.c2 = DEEPC[Math.floor(fx.rnd() * (zone === 'underleaf' ? 4 : 2.4))]; p.emit(1, x - e[8] * 3, y - .2, z - e[10] * 3, DEEP); } else p.emit(1, x, y + .6, z, POLLEN); }
    this.stir = Math.max(0, this.stir - dt * .35, Math.min(1, Math.abs(k - this.k0) / Math.max(dt, .001) * 6)); this.k0 = k; const n = inside ? 0 : k * (9 + 14 * this.stir) * fight; this.leaves += dt * n; while (this.leaves >= 1) { this.leaves--; p.emit(1, x - e[8] * 5, y + 3.6, z - e[10] * 5, FALL); }
    // hands on a vine
    const V = G.player?.vines, on = V?.on ?? null; if (hero && on !== this.was) { p.emit(on ? 9 : 6, hero.x, hero.y + 2.3, hero.z, k > .5 ? { ...GREEN, c: FALL.c } : GREEN); this.was = on; } else if (on && hero && V.speed > 7 && fx.rnd() < dt * 7) p.emit(1, hero.x, hero.y + 2.6, hero.z, k > .5 ? FALL : GREEN);
  }
  zone(q) { const W = this.fx.G.world; return q && W?.zones ? W.zones.find((o) => o.contains(q.x, q.z, q.y))?.id : null; }
  /** Somebody has landed on a cap, and is not staying. */
  puff(q, r) { const p = this.fx.p; p.emit(16, q.x, q.y + .1, q.z, { s: [S.soft, S.soft, S.puff], r: r * .8, flat: 1, out: 1, v: [.6, 2], up: [.8, 2.6], drag: 1.6, g: .5, life: [.7, 1.5], sz: [.18, .46], grow: 1.3, c: 0xfff4d8, c2: 0xffb87a, add: .4, rot: 0 }); p.emit(8, q.x, q.y - .5, q.z, { ...DEEP, box: undefined, r: r * 1.1, flat: 1, c2: 0x9a78ff, life: [1.2, 2.4] }); }
  barkdust(q, size = 1) { const p = this.fx.p; p.emit(20, q.x, q.y, q.z, BARK, size); p.emit(7, q.x, q.y, q.z, HAZE, size); }
  ringdust(q, r, dt) { const { fx } = this; this.grit = (this.grit || 0) + dt * 26; while (this.grit >= 1) { this.grit--; const a = fx.rnd() * TAU, x = q.x + Math.cos(a) * r, z = q.z + Math.sin(a) * r; fx.p.emit(1, x, q.y + .05, z, fx.rnd() < .5 ? { ...HAZE, r: .1, v: [.1, .5], sz: [.16, .36], life: [.5, 1] } : { ...BARK, r: .1, d: [0, 1, 0], cone: .5, v: [.8, 2.2], sz: [.05, .12], life: [.35, .7] }); } }
  crumbs(q, n = 4) { this.fx.p.emit(n, q.x, q.y, q.z, this.autumn > .5 ? { ...FLECK, c: FALL.c } : FLECK); }
  mothdust(q, vel, dt) { this.gold = (this.gold || 0) + dt * 40; while (this.gold >= 1) { this.gold--; this.fx.p.emit(1, q.x - (vel?.x || 0) * .1, q.y - (vel?.y || 0) * .1, q.z - (vel?.z || 0) * .1, WINGDUST); } }
  /** The honey light of Amber Hour, for as long as it lasts. */
  amber(on, center) { if (on) this.honey = { on: true, k: this.honey?.k || 0, at: v(center?.x || 0, center?.y || 0, center?.z || 0) }; else if (this.honey) this.honey.on = false; }

  jaropen(q, size = 1, n = 0) {
    const C = size > 3 ? T : SAID[((n % 6) + 6) % 6]; return this.fx.act({ from: v(q.x, q.y, q.z), to: v(q.x, q.y, q.z) }, (c) => {
      const p = c.p, at = c.A.feet, z = size, over = size > 3 ? 4.2 : 2.6, big = size > 3, ph = c.rnd() * 6, way = v(Math.cos(ph) * .4, 0, Math.sin(ph) * .4), wisp = (o, f) => { const a = ph + f * 7; o.copy(at).addScaledVector(way, f * f * 2.4 * z ** .6).add(_f.set(Math.cos(a) * .22 * z * (1 - f * .4), f * (big ? 1.4 : 2.5) * z, Math.sin(a) * .22 * z * (1 - f * .4))); return o; }, HD = (t) => eIO(win(t, .12, over - .5));
      c.bill('flare', at, 1.4 * z, C, [], .02, .5, (d, k, u) => { u.uK.value = 1; u.uA.value = 1 - k; d.scale.setScalar(z * (1 + k)); }, .2 * z); c.bill('beacon', v(), z, C, [.7, .5, .4], .04, over, (d, k, u) => { wisp(d.position, HD(c.t)); d.scale.setScalar(z * (big ? 2.4 : 1.7) * (1 - .4 * k)); u.uK.value = .8; u.uA.value = Math.min(1, k * 8) * (1 - eIn(k)); }); c.bill('ring', at, 2.2 * z, C, [.05, .12, 5, ph], .02, .6, (d, k, u) => { u.uK.value = eOut(k); });
      c.at(.06, () => { const r = c.take('rib:air:3:26', C, [0, 1, 1]); const line = (o, u, s) => { wisp(o, Math.max(0, HD(c.t) - (1 - u) * .42)); o.x += Math.sin(u * 9 + s * 2.1 + c.t * 3) * .06 * z; o.y += (s - 1) * .07 * z; }, wide = () => .06 * z; c.tw(.06, over, (k) => { for (let s = 0; s < 3; s++) r.shape(s, line, wide); r.commit(); r.material.uniforms.uA.value = Math.min(1, k * 6) * (1 - eIn(k)); if (k >= 1) c.drop(r); }); });
      c.every(.06, over - .4, big ? 70 : 26, () => { wisp(_p, HD(c.t)); p.emit(1, _p.x, _p.y, _p.z, { s: [S.mote, S.spark, S.soft], r: .16, v: [.05, .4], g: -.1, life: [.7, 1.4], sz: [.08, .2], c: 0xffffff, c2: C[0], add: .5, rot: 0 }, z ** .7); }); for (let i = 0; i < 3; i++) c.at(.1 + i * .22, () => p.emit(1, at.x, at.y + .1 * z, at.z, { s: S.curl, d: [way.x, 1.4, way.z], cone: .2, v: [.7, 1.2], drag: .4, life: [.9, 1.4], sz: .26, grow: 1.7, c: C[1], c2: C[0], rot: [-.5, .5], ink: .2 }, z ** .8));
      if (big) { c.every(.1, over - .6, 60, () => p.emit(1, at.x, at.y, at.z, { ...FALL, box: undefined, r: 2.6, d: [0, 1, 0], cone: .45, v: [4, 9], drag: .8, g: 1.5, life: [2.4, 4.4] })); groundRing(c, .05, at, 3.4 * z, C, 1.1); c.at(.02, () => this.fx.shake(.12, .7)); } c.end(over);
    }).promise;
  }
  leafland(q) {
    return this.fx.act({ from: v(q.x, q.y, q.z), to: v(q.x, q.y, q.z) }, (c) => { const p = c.p, at = c.A.feet; for (let i = 0; i < 4; i++) c.decal('ring', at, 9 + i * 7, i % 2 ? [0xff9a3a, 0xffe6a0, 0x7a3a14] : T, [.035, .05, 4, i * 3], i * .26, 2.2 + i * .5, (d, k, u) => { u.uK.value = eOut(k); u.uA.value = 1 - k * .5; }); c.bill('beacon', v(at.x, at.y + .15, at.z), 3.2, T, [.6, .7, .5], 0, 2.8, (d, k, u) => { u.uK.value = .7; u.uA.value = Math.min(1, k * 12) * (1 - eIO(k)); });
      for (let i = 0; i < 5; i++) c.at(.05 + i * .24, () => p.emit(12, at.x, at.y + .05, at.z, { s: [S.mote, S.spark], r: .5 + i * 1.5, edge: 1, flat: 1, d: [0, 1, 0], cone: .1, v: [.2, .8], life: [1.2, 2.4], sz: [.08, .2], c: 0xffffff, c2: 0xffb42e, add: .6, rot: 0 })); c.end(2.4); }).promise;
  }
  /** r, h: how wide and tall whoever stands there is; secs: until the last leaf is on. They stay for a breath, and then they are nobody's. */
  leafcloak(q, { r = 3, h = 6, secs = 6 } = {}) {
    return this.fx.act({ from: v(q.x, q.y, q.z), to: v(q.x, q.y, q.z) }, (c) => {
      const p = c.p, at = c.A.feet, N = 72, over = secs + 1.6, size = clamp(r * .42, .4, 2.2); c.at(0, () => { const im = c.take('solid:allleaves'); c.tw(0, over, (k) => { const t = c.t; for (let i = 0; i < N; i++) { const u = i / N, t0 = u * secs * .62, f = eIO(win(t, t0, t0 + secs * .36)), y = h * (.04 + .94 * u), waist = r * (.55 + .5 * Math.sin(Math.PI * clamp(u * .9 + .08))), R = lerp(r * 4.6, waist, f), a = i * 2.39996 + (1 - f) * 5.4 + t * .25 * (1 - f), s = size * eBack(win(t, t0, t0 + .5)) * (1 - eIn(win(t, secs + .5 + (1 - u) * .5, over))), lie = f * f; put(im, i, at.x + Math.cos(a) * R, at.y + lerp(y + h * .5 + Math.sin(t * 1.7 + i) * .5, y, f), at.z + Math.sin(a) * R, lerp(t * 2.1 + i, .5, lie), lerp(t * 1.6, Math.PI / 2 - a, lie), lerp(t + i, .3 * Math.sin(i), lie), tiny(s)); } if (k >= 1) c.drop(im); }); });
      c.every(0, secs, 42, () => p.emit(1, at.x, at.y, at.z, { s: [S.leaf, S.leaf, S.petal], orbit: { r0: [r * 2.6, r * 4.4], r1: [r * .8, r * 1.1], w: [1, 2.2], h: [0, h], vy: [-.2, .5] }, life: [1.6, 2.8], sz: [.24, .5], c: FALL.c, flut: 1 })); c.every(secs * .5, over, 24, () => p.emit(1, at.x, at.y + c.rnd() * h, at.z, { s: [S.mote, S.spark], r: r * 1.1, edge: 1, v: [.1, .5], life: [.8, 1.6], sz: [.12, .3], c: 0xffffff, c2: 0xffb42e, add: .55, rot: 0 })); c.end(secs);
    }).promise;
  }
  clear() { this.honey = null; this.was = null; }
  dispose() { this.off?.(); }
}
void hump;
/** Hook and Hug: it stays where it is, eyes shut, and gives a squeeze every now and then. */
KIND.burr = { on(m) { m.a = m.fx.take('solid:burr'); m.S = Math.max(.5 * m.z, m.r * .62); }, tick(m) { const c = m.fx.G.camera, r = m.o.root.position; if (c) _f.set(c.position.x - r.x, 0, c.position.z - r.z).normalize(); else _f.set(1, 0, 0); const yaw = Math.atan2(_f.x, _f.z) + .5, s = m.S * eBack(m.k), sq = 1 + .1 * Math.max(0, Math.sin(m.t * 2.4)) ** 6; m.a.position.set(r.x + Math.sin(yaw) * (m.r * .92 + .1 * m.S), r.y + m.h * .46, r.z + Math.cos(yaw) * (m.r * .92 + .1 * m.S)); m.a.rotation.set(0, yaw - .2, .1 * Math.sin(m.t * 1.3)); m.a.scale.set(tiny(s * sq), tiny(s * (2 - sq)), tiny(s * sq)); }, off(m) { m.fx.p.emit(16, m.a.position.x, m.a.position.y, m.a.position.z, { s: [S.thorn, S.scratch], r: .3, v: [1, 3.4], g: 7, life: [.4, .8], sz: [.1, .24], c: [0xb8b04a, 0xf6e8b0, 0x7d8f34], rv: [2, 8] }, m.z); } };
