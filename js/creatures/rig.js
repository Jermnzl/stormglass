// Shared omen rig: named bones (Groups), additive animation functions with cross-fades, tellings and hit flashes.
import * as THREE from 'three';
import { toon, addOutline, mergeColored, glow } from '../core/toon.js';

const TAU = Math.PI * 2;
export const wave = (t, hz = 1, ph = 0) => Math.sin(t * hz * TAU + ph);
export const ease = (k) => k * k * (3 - 2 * k);
/** 0 -> 1 -> 0 bump that starts at a, peaks at p, ends at b (all 0..1 of the clip). */
export const bump = (k, a, p, b) => (k <= a || k >= b ? 0 : k < p ? ease((k - a) / (p - a)) : ease(1 - (k - p) / (b - p)));
/** 0 before a, 1 after b, eased between. */
export const ramp01 = (k, a, b) => ease(Math.min(1, Math.max(0, (k - a) / (b - a))));

const DUR = { idle: 2.4, walk: 0.8, run: 0.5, attack: 0.75, energy: 1.1, hurt: 0.5, faint: 1.2, happy: 1.2, appear: 0.9, sleep: 3 };
const LOOP = new Set(['idle', 'walk', 'run', 'sleep', 'hover', 'bow']);

export class Rig {
  /** o: { id, height, radius, durs? } */
  constructor(o) {
    Object.assign(this, o);
    this.root = new THREE.Group(); this.root.name = o.id;
    this.body = new THREE.Group(); this.root.add(this.body); // squash, hop and faint tilt happen here
    this.bones = { body: this.body }; this.rest = new Map(); this.mats = []; this.anims = {}; this.ticks = [];
    this.anchors = {}; this.durs = { ...DUR, ...o.durs };
    this.cur = { name: 'idle', t: Math.random() * 2, w: 1 }; this.past = []; /* clips on their way out, each with its share of the pose */ this.time = Math.random() * 10;
    this._flash = 0; this._flashLen = 1; this._flashColor = new THREE.Color(1, 1, 1); this.telling = null; this._tell = 0;
    this._remember(this.body);
  }
  _remember(b) { this.rest.set(b, { p: b.position.clone(), r: b.rotation.clone(), s: b.scale.clone() }); }
  /** Create a bone at a position relative to its parent bone (name). */
  bone(name, parent = 'body', x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
    const b = new THREE.Group(); b.name = name; b.position.set(x, y, z); b.rotation.set(rx, ry, rz);
    this.bones[parent].add(b); this.bones[name] = b; this._remember(b); return b;
  }
  /** Merge coloured parts into one outlined cel mesh on a bone. opts: { ink=2.2 (0 = none), ...toon options } */
  mesh(bone, parts, { ink = 2.2, ...opts } = {}) {
    const mat = toon(0xffffff, { vertexColors: true, ...opts }); this.mats.push(mat);
    const m = new THREE.Mesh(mergeColored(parts), mat); m.castShadow = true;
    if (ink) addOutline(m, ink);
    this.bones[bone].add(m); return m;
  }
  /** Unlit glowing mesh (eyes, runes, embers) on a bone. */
  glow(bone, geo, color, opts) { const m = new THREE.Mesh(geo, glow(color, opts)); this.bones[bone].add(m); return m; }
  anchor(name, bone, x = 0, y = 0, z = 0) { const a = new THREE.Object3D(); a.position.set(x, y, z); this.bones[bone].add(a); this.anchors[name] = a; return a; }
  /** Define a clip: fn(b, t, k, w) ADDS weighted offsets to b.<bone>.rotation/position/scale. t = seconds in clip, k = 0..1, w = weight. */
  clip(name, fn, dur) { this.anims[name] = fn; if (dur) this.durs[name] = dur; return this; }
  /** Always-on procedural motion: fn(time, dt, rig). */
  tick(fn) { this.ticks.push(fn); return this; }
  play(name, opts = {}) {
    if (!this.anims[name]) name = 'idle';
    if (this.cur.name === name && LOOP.has(name)) return Promise.resolve();
    this.cur.done?.(); this.cur.done = null;
    const c = this.cur; for (const p of this.past) p.share *= 1 - c.w; c.share = c.w; this.past = [...this.past, c].filter((p) => p.share > 0.02); // a clip cut short while it was still coming in leaves from where it had got to
    this.cur = { name, t: 0, w: 0, speed: opts.speed || 1 };
    if (LOOP.has(name)) return Promise.resolve();
    return new Promise((ok) => { this.cur.done = ok; });
  }
  setTelling(mode) { this.telling = mode; }
  flash(color = 0xffffff, secs = 0.25) { this._flashColor.set(color); this._flash = this._flashLen = secs; }
  /** `still` = true: it holds the pose it has, as if under glass, until it is asked to do something. */
  update(real) {
    const dt = this.still && LOOP.has(this.cur.name) && this.cur.w >= 1 ? 0 : real; this.time += dt;
    for (const [b, r] of this.rest) { b.position.copy(r.p); b.rotation.copy(r.r); b.scale.copy(r.s); }
    const c = this.cur, dur = this.durs[c.name] || 1;
    c.t += dt * (c.speed || 1); c.w = Math.min(1, c.w + dt * 8);
    if (c.w >= 1) this.past.length = 0;
    for (const p of this.past) { p.t += dt; const d = this.durs[p.name] || 1; this.anims[p.name]?.(this.bones, p.t, LOOP.has(p.name) ? (p.t / d) % 1 : Math.min(1, p.t / d), p.share * (1 - c.w)); }
    const loop = LOOP.has(c.name), k = loop ? (c.t / dur) % 1 : Math.min(1, c.t / dur);
    this.anims[c.name]?.(this.bones, c.t, k, c.w);
    if (!loop && c.t >= dur) { const f = c.done; c.done = null; if (c.name !== 'faint') this.play('idle'); f?.(); }
    for (const f of this.ticks) f(this.time, dt, this);
    // tellings breathe a tint through the whole body; hits flash it
    this._tell += ((this.telling ? 1 : 0) - this._tell) * Math.min(1, real * 5);
    this._flash = Math.max(0, this._flash - real);
    const f = this._flash / this._flashLen, pulse = this._tell * (this.telling === 'dark' ? 0.24 : 0.13) * (1 + 0.4 * wave(this.time, 1.2));
    if (this.telling) this._tellColor = this.telling === 'bright' ? 0xffd070 : 0x6a2fb0;
    for (const m of this.mats) {
      m.emissive.set(f > 0 ? this._flashColor : (this._tellColor || 0));
      m.emissiveIntensity = f > 0 ? f : pulse;
    }
  }
  dispose() {
    this.root.traverse((o) => { if (o.isMesh) { o.geometry.dispose(); if (!o.userData.isOutline) o.material.dispose(); } });
    this.root.removeFromParent();
  }
}
