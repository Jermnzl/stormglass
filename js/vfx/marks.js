// What a move leaves standing on somebody for a few turns, so that it can be seen without reading: mud round the feet, a wicker wall, stitches, a nightcap.
//   G.vfx.mark(omen, 'bog' | 'wall' | 'sewn' | 'yawn' | 'snow', on)     the battle events of the same names say when (bog, snow: the event `snare` after Bog Down and Snowed In; snow comes with rime.js)
import * as THREE from 'three';
import { clamp, eBack, eIO } from './stage.js';
import { SHAPE as S } from './textures.js';
import { put } from './solids.js';
import './props-d.js';

const ROWS = 9, STAKES = 8, NS = 8; let _k = null; const _f = new THREE.Vector3(), _s = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
/** Willow, over and under, on the side the omen looks to. */
const withy = (q, u, s) => { const m = _k, a = m.yaw + (u - .5) * 2.4, r = m.R + Math.cos(u * (STAKES - 1) * Math.PI + (s % 2 ? Math.PI : 0)) * .09 * m.z; q.set(m.x + Math.sin(a) * r, m.y + m.H * (.09 + s / ROWS * .88), m.w + Math.cos(a) * r); }, thick = () => .052 * _k.z * _k.k;
/** Four crosses in black thread across the side that can be seen. */
const cross = (q, u) => { const m = _k, x = u * NS, f = x - Math.floor(x), up = Math.floor(x) % 2 ? 1 - f : f, back = x > NS / 2, w = (back ? 3 - u * 4 : u * 4 - 1) * m.W; q.set(m.x, m.y + m.h * .52 + ((back ? 1 - up : up) * 2 - 1) * m.V, m.w).addScaledVector(_s, w).addScaledVector(_f, Math.sqrt(Math.max(0, 1 - (w / (m.W * 1.25)) ** 2)) * m.D); }, thread = () => .05 * _k.z * _k.k;

export const KIND = {
  bog: { on(m) { m.a = m.fx.take('decal:puddle'); tones(m.a, [0x6a5228, 0xe2d08a, 0x2a2010], [.8, m.x * 3]); m.a.scale.set(m.z * 1.7 + m.r * 2.4, 1, m.z * 1.7 + m.r * 2.4); m.a.position.set(m.x, m.y + .03, m.w); m.fx.heights(m.a); }, tick(m, dt) { m.a.material.uniforms.uK.value = eBack(m.k) * (1 + .03 * Math.sin(m.t * 2)); if (m.fx.rnd() < dt * 3 * m.k) m.fx.p.emit(1, m.x, m.y + .04, m.w, GLUG, m.z); }, off(m) { m.fx.p.emit(12, m.x, m.y + .1, m.w, MUD, m.z); } },
  wall: { on(m) { m.a = m.fx.take('solid:stakes'); m.b = m.fx.take(`rib:cord:${ROWS}:40`); tones(m.b, [0xb08848, 0xf2d99a, 0x4a3014], [0, 1, 5]); m.R = m.r + .62 * m.z; m.H = Math.max(1.0 * m.z, m.h * .78); m.drawn = -1; }, tick(m) { if (m.drawn === m.k) return; m.drawn = m.k; for (let i = 0; i < STAKES; i++) { const a = m.yaw + (i / (STAKES - 1) - .5) * 2.4, x = m.x + Math.sin(a) * m.R, z = m.w + Math.cos(a) * m.R; put(m.a, i, x, m.fx.heightAt(x, z, m.y) - .04, z, 0, i, Math.sin(i * 7) * .05, m.z * 1.1, Math.max(.001, m.H * 1.12 * eBack(m.k)), m.z * 1.1); } _k = m; for (let s = 0; s < ROWS; s++) m.b.shape(s, withy, thick); m.b.commit(); }, off(m) { m.k = 0; m.fx.p.emit(26, m.x + Math.sin(m.yaw) * m.R, m.y + m.H * .5, m.w + Math.cos(m.yaw) * m.R, SPLIT, m.z); } },
  sewn: { on(m) { m.a = m.fx.take('rib:bolt:1:74'); tones(m.a, [0x1a0f30, 0x05030a, 0xe0c8ff], [0, 1]); m.W = m.r * .9 + .14 * m.z; m.V = Math.max(.2 * m.z, m.h * .16); m.D = m.r * .95 + .1 * m.z; }, tick(m) { const c = m.fx.G.camera, r = m.o.root.position; m.x = r.x; m.y = r.y; m.w = r.z; if (c) _f.set(c.position.x - r.x, 0, c.position.z - r.z).normalize(); else _f.set(1, 0, 0); _s.crossVectors(UP, _f); _k = m; m.a.shape(0, cross, thread); m.a.commit(); }, off(m) { m.fx.p.emit(10, m.x, m.y + m.h * .5, m.w, SNIP, m.z); } },
  yawn: { on(m) { m.a = m.fx.take('solid:nightcap'); m.N = Math.max(.34 * m.z, m.r * .55); }, tick(m, dt) { const a = m.o.anchors?.head; if (a) a.getWorldPosition(_f); else _f.copy(m.o.root.position).add(_s.set(0, m.h * .92, 0)); _f.y = Math.max(_f.y, m.o.root.position.y + m.h * .8); const c = m.fx.G.camera, n = m.N * eBack(m.k); m.a.position.copy(_f); m.a.position.y -= .06 * m.z; m.a.rotation.set(0, (c ? Math.atan2(c.position.x - _f.x, c.position.z - _f.z) : 0) + .3, .1 + Math.sin(m.t * 1.9) * .06); m.a.scale.set(Math.max(.001, n), Math.max(.001, n), Math.max(.001, n)); if (m.fx.rnd() < dt * 1.6) m.fx.p.emit(1, _f.x, _f.y + .3 * m.z, _f.z, DOZE, m.z); }, off(m) { m.fx.p.emit(7, _f.x, _f.y + .2 * m.z, _f.z, DOZE, m.z); } },
};
const tones = (o, t, p) => { const u = o.material.uniforms; u.uC1.value.set(t[0]); u.uC2.value.set(t[1]); u.uC3.value.set(t[2]); u.uP.value.set(p[0] || 0, p[1] || 0, p[2] || 0, 0); };

export class Marks {
  constructor(fx) { this.fx = fx; this.list = []; }
  set(omen, id, on = true) {
    const K = KIND[id], had = this.list.find((m) => m.o === omen && m.id === id); if (!K || !omen) return; if (!on) { if (had && !had.going) { had.going = true; K.off(had); } return; } if (had) { had.going = false; return; }
    const r = omen.root.position, m = { id, o: omen, fx: this.fx, k: 0, t: 0, going: false, a: null, b: null, x: r.x, y: r.y, w: r.z, yaw: omen.root.rotation.y, r: omen.radius || .5, h: omen.height || 1, z: clamp(Math.max(omen.height, omen.radius * 1.7) * .95, .72, 2.4) }; K.on(m); this.list.push(m);
  }
  update(dt) { for (let i = this.list.length - 1; i >= 0; i--) { const m = this.list[i]; m.t += dt; m.k = clamp(m.k + (m.going ? -dt * 3.4 : dt * 2.6)); if (!m.o.root.parent || m.going && m.k <= 0) { this._drop(i); continue; } const seen = m.o.root.visible; m.a.visible = seen; if (m.b) m.b.visible = seen; if (seen) KIND[m.id].tick(m, dt); } }
  _drop(i) { const m = this.list[i]; for (const q of [m.a, m.b]) if (q) { q.visible = true; this.fx.give(q); } this.list.splice(i, 1); }
  forget(omen) { for (let i = this.list.length - 1; i >= 0; i--) if (this.list[i].o === omen) this._drop(i); }
  clear() { while (this.list.length) this._drop(0); }
}
const GLUG = { s: [S.bubble, S.drop], r: .8, flat: 1, d: [0, 1, 0], cone: .2, v: [.2, .7], life: [.4, .8], sz: [.1, .24], c: [0xb09a5c, 0x6a5228] }, MUD = { s: [S.splat, S.drop], r: .7, flat: 1, out: 1, v: [.6, 2], up: [1, 3], g: 9, life: [.4, .7], sz: [.12, .28], c: [0x6a5228, 0x3a2c14], ink: .5 }, SPLIT = { s: [S.sliver, S.sliver, S.leaf], box: [1, .8, 1], v: [1.4, 4.6], g: 7, life: [.5, .9], sz: [.14, .34], c: [0xb08848, 0xf2d99a, 0x8fb84a], rv: [2, 9] }, SNIP = { s: [S.sliver, S.knot], r: .4, v: [.8, 2.4], g: 3, life: [.4, .7], sz: [.12, .26], c: [0x1a0f30, 0xe0c8ff], ink: .3 }, DOZE = { s: [S.doze, S.bubble], r: .2, d: [.3, 1, 0], cone: .2, v: [.3, .6], life: [1.2, 1.9], sz: [.12, .22], grow: 1.8, c: [0xb9a8e8, 0xfff0c8], rot: [-.4, .4] };
void eIO;
