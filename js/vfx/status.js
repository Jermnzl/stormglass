// The six statuses of a battle, each with four pictures: put on, while it lasts, when it bites, and when it goes.
//   LOOK[id] = what lies on the omen while it has the status. BEAT[id].on / hurt / stop / off = one-shots, written like moves on an Act.
// Everything sits on the body itself (`sites`), so it follows the pose; the face stays clear. Two or three draw calls each, all out of the pool.
import * as THREE from 'three';
import { TONE, clamp, lerp, eOut, eIn, eIO, eBack, bodyMeshes } from './stage.js';
import { SHAPE as S } from './textures.js';
import { hideAll } from './solids.js';
import { bolt, crawl, groundRing } from './moves-a.js';

const V3 = THREE.Vector3, UP = new V3(0, 1, 0), _p = new V3(), _n = new V3(), _q = new THREE.Quaternion(), _r = new THREE.Quaternion(), _s = new V3(), _m = new THREE.Matrix4(), _x = new V3(), _u = new V3(), _z = new V3(), _w = new V3(), _f4 = new THREE.Vector4(), _q0 = new V3(), _v0 = new V3();
const VOLT = [0xffcf14, 0xfffde0, 0x231f5e], SALT = [0xb3c294, 0xfbfdf2, 0x4f5c30], NIGHT = [0x5a60b8, 0xcfc4ff, 0x262a62], DREAM = [0xb9a8f0, 0xf6f2ff, 0x35306e], BURN = [0xf26a28, 0xffe07a, 0x2b1519], ECHO = [0xc77fd0, 0xffeaff, 0x431c5c];

// ---- places on a body
/** n places spread over the skin, each held by the bone that moves it: { at(out, normal?), y 0..1 }. The face is left out (face = how wide a berth, in balls). low, high = how far up, down = how far a place may look at the ground. */
export function sites(omen, n, rnd, { low = .08, high = 1, down = -.3, face = 1.15 } = {}) {
  omen.root.updateWorldMatrix(true, true); const o0 = omen.root.position, list = bodyMeshes(omen).filter((m) => m.isSkinnedMesh), pool = [], F = faceOf(omen, new THREE.Vector4());
  if (list.length) for (let i = 0; i < n * 9; i++) {
    const m = list[(rnd() * list.length) | 0], g = m.geometry, a = g.attributes, ix = g.index, c = Math.min(g.drawRange.count, ix ? ix.count : a.position.count), j = ix ? ix.getX((rnd() * c) | 0) : (rnd() * c) | 0; let b = a.skinIndex.getX(j), bw = a.skinWeight.getX(j); for (let q = 1; q < 4; q++) { const w = a.skinWeight.getComponent(j, q); if (w > bw) { bw = w; b = a.skinIndex.getComponent(j, q); } }
    const bone = m.skeleton.bones[b], M = _m.multiplyMatrices(m.skeleton.boneInverses[b], m.bindMatrix), l = new V3().fromBufferAttribute(a.position, j).applyMatrix4(M), k = new V3().fromBufferAttribute(a.normal, j).transformDirection(M); _p.copy(l).applyMatrix4(bone.matrixWorld); _n.copy(k).transformDirection(bone.matrixWorld);
    const y = (_p.y - o0.y) / omen.height; if (!(y >= low && y <= high) || _n.y < down || Math.hypot(_p.x - F.x, _p.y - F.y, _p.z - F.z) < F.w * face) continue; pool.push({ bone, l, k, y, w: _p.clone(), d: Infinity });
  }
  while (pool.length < n) { const a = pool.length * 2.4, y = low + (high - low) * ((pool.length * .37) % 1), c = Math.cos(a), s = Math.sin(a), r = omen.radius * .8; pool.push({ bone: omen.body, l: new V3(c * r, y * omen.height, s * r), k: new V3(c, .2, s).normalize(), y, w: new V3(o0.x + c * r, o0.y + y * omen.height, o0.z + s * r), d: Infinity }); }
  const out = []; let next = pool[0]; for (let i = 0; i < n; i++) { out.push(next); const from = next; next.d = -1; for (const q of pool) if (q.d >= 0) q.d = Math.min(q.d, q.w.distanceToSquared(from.w)); next = pool.reduce((a, b) => (b.d > a.d ? b : a)); } return out;
}
const at = (q, out, nor) => { out.copy(q.l).applyMatrix4(q.bone.matrixWorld); nor?.copy(q.k).transformDirection(q.bone.matrixWorld); return out; };
/** The ball round the face: between the crown and the mouth, on the side it looks to. */
function faceOf(o, out) { const A = o.anchors; if (!A?.head || !A.mouth) return out.set(0, 0, 0, 0); A.head.getWorldPosition(_x); A.mouth.getWorldPosition(_u); const d = _x.distanceTo(_u); return out.set(lerp(_u.x, _x.x, .35), lerp(_u.y, _x.y, .45), lerp(_u.z, _x.z, .35), clamp(d * .56, o.height * .13, o.height * .27)); }
const crown = (o, b, out) => { if (o.anchors?.head) o.anchors.head.getWorldPosition(out); else out.set(b.x, b.y, b.z); out.y = Math.max(out.y, b.y + o.height * .8); return out; };

// ---- writing instances
/** Where the lens is, once a frame: what a card needs to face it. */
function lens(cam) { const e = cam.matrixWorld.elements; _x.set(e[0], e[1], e[2]).normalize(); _z.set(e[8], e[9], e[10]).normalize(); _u.set(e[4] * .35, e[5] * .35 + .65, e[6] * .35).normalize(); }
/** One flat picture, foot at (x, y, z), w wide, h high, turned by rot, k = its age 0..1. */
function card(im, i, x, y, z, w, h, rot, k) { const c = Math.cos(rot), s = Math.sin(rot), e = im.instanceMatrix.array, j = i * 16; k = clamp(k, .004, .985); for (let a = 0; a < 3; a++) { const X = _x.getComponent(a), U = _u.getComponent(a); e[j + a] = (X * c + U * s) * w; e[j + 4 + a] = (U * c - X * s) * h; e[j + 8 + a] = _z.getComponent(a) * k; } e[j + 3] = e[j + 7] = e[j + 11] = 0; e[j + 12] = x; e[j + 13] = y; e[j + 14] = z; e[j + 15] = 1; im.instanceMatrix.needsUpdate = true; }
/** One solid lump growing out of the skin along dir, turned about it by yaw. */
function lump(im, i, p, dir, yaw, w, h) { _q.setFromUnitVectors(UP, dir).multiply(_r.setFromAxisAngle(UP, yaw)); im.setMatrixAt(i, _m.compose(p, _q, _s.set(Math.max(.001, w), Math.max(.001, h), Math.max(.001, w)))); im.instanceMatrix.needsUpdate = true; }
const dye = (o, t, ...p) => { const u = o.material.uniforms; u.uC1.value.set(t[0]); u.uC2.value.set(t[1]); u.uC3.value.set(t[2]); u.uP.value.set(p[0] || 0, p[1] || 0, p[2] || 0, 0); return o; };
const often = (rate, dt, rnd) => { const n = rate * dt; return Math.floor(n) + (rnd() < n % 1 ? 1 : 0); };

// ---- while it lasts. l = { fx, o (the omen), b (its place and size), k 0..1 how far in, kick 1..0 after a blow, st, things }; `skin` paints the body: tones, seed and what it needs each frame
export const LOOK = {
  scorch: {
    skin: { mode: 'char', tones: BURN, set: (u, l) => { u.uK.value = 1.15 * l.k; } },
    on(l) { const n = 11; l.a = l.take('shell:card:lick:14', [TONE.ember[0], TONE.ember[1], TONE.ember[2]]); l.st.f = sites(l.o, n + 5, l.fx.rnd, { low: .16, high: .98, down: -.6 }); l.st.on = Array.from({ length: n }, (_, i) => ({ t: -(i / n) * .9, len: .8 + l.fx.rnd() * .4, q: i, big: .75 + l.fx.rnd() * .5 })); },
    tick(l, dt, t) {
      const { st, b, fx, o } = l, c = _w, F = faceOf(o, _f4); lens(fx.G.camera); const ry = o.root.rotation.y, sees = Math.sin(ry) * _z.x + Math.cos(ry) * _z.z > -.25; /* does it look our way? */
      for (let i = 0; i < st.on.length; i++) {
        const f = st.on[i]; f.t += dt / f.len; if (f.t >= 1) { f.t %= 1; f.q = (f.q + 3) % st.f.length; f.len = .75 + fx.rnd() * .45; f.big = .7 + fx.rnd() * .6; } if (f.t < 0) { card(l.a, i, 0, -99, 0, .001, .001, 0, 0); continue; }
        const q = st.f[f.q], g = f.t < .28 ? eBack(f.t / .28) : 1 - .25 * (f.t - .28); at(q, c, _n); const front = _n.dot(_z), dx = c.x - F.x, dy = c.y - F.y, dz = c.z - F.z; let h = b.e * .64 * f.big * g * l.k * (1.1 - q.y * .3) * (1 + l.kick * .8), w = h * .72;
        // a flame that would stand before the face stays below it, or beside it
        if (sees && dx * _z.x + dy * _z.y + dz * _z.z > -.3 * F.w && dy < F.w) { const side = Math.abs(dx * _x.x + dz * _x.z), room = side - F.w * .8, under = Math.max(0, -dy - F.w); if (room < w * .5) { if (under > room * 2) h = Math.min(h, under); else h = Math.min(h, Math.max(0, room) * 2.8); w = Math.min(w, h * .8); } } c.addScaledVector(_n, .02 * b.s).addScaledVector(_z, front > 0 ? .05 * b.s : 0);
        card(l.a, i, c.x, c.y - h * .1 + f.t * f.t * .22 * b.s, c.z, Math.max(.001, w), Math.max(.001, h), clamp(-_n.dot(_x), -.6, .6) * .5, f.t);
      }
      const n = often(7 + l.kick * 30, dt, fx.rnd); if (n) fx.p.emit(n, b.x, b.y + o.height * .45, b.z, SPARKS, b.s); const m = often(2.6 + l.kick * 8, dt, fx.rnd); if (m) { crown(o, b, _p); fx.p.emit(m, _p.x, _p.y + .1 * b.s, _p.z, SMOKE, b.s); }
    },
  },
  jolt: {
    skin: { mode: 'numb', tones: [0xf9c820, 0xfffbe2, 0x2b2a63], set: (u, l) => { u.uK.value = l.k; } },
    on(l) { l.a = l.take('rib:arc:4:9', VOLT, 0, 1); l.st.f = sites(l.o, 14, l.fx.rnd, { low: .04, high: 1, down: -.8 }); l.st.arc = [0, 1, 2, 3].map((i) => ({ a: null, b: null, t: .1 * i, out: .2 })); l.st.leap = .35; l.st.fit = 0; l.st.f0 = -1; },
    off(l) { l.o.still = false; },
    tick(l, dt, t) {
      const { st, b, fx, o } = l, R = fx.rnd, z = Math.max(b.e, .9); st.leap -= dt * (1 + l.kick * 3); const step = Math.floor(t * (fx.calm ? 6 : 14)), fresh = step !== st.f0; st.f0 = step;
      // now and then one of them goes from the crown to the foot, and the muscles jump with it
      if (st.leap <= 0) { st.leap = .85 + R() * .55; st.fit = .22; const top = st.f.reduce((a, q) => (q.y > a.y ? q : a)), low = st.f.filter((q) => q.y < .4), a = st.arc[0]; a.a = top; a.b = low[(R() * low.length) | 0] || st.f[0]; a.t = .26; a.out = .5; a.big = 1; for (const q of [a.a, a.b]) { at(q, _p); fx.p.emit(3, _p.x, _p.y, _p.z, FIZZ, b.s); } }
      for (let i = 0; i < 4; i++) {
        const a = st.arc[i]; a.t -= dt; if (a.t <= 0) { a.big = 0; a.a = null; if (i) { const p = st.f[(R() * st.f.length) | 0]; let far = null, best = 9; for (const q of st.f) { if (q === p) continue; const d = Math.abs(q.w.distanceTo(p.w) / b.s - (.6 + R() * .4)); if (d < best) { best = d; far = q; } } a.a = p; a.b = far; a.t = .16 + R() * .22; a.out = .28 + R() * .2; if (R() < .5) { at(far || p, _p); fx.p.emit(1, _p.x, _p.y, _p.z, FIZZ, b.s); } } }
        if (!a.a || !a.b) { l.a.hide(i); continue; } if (!fresh) continue; at(a.a, _p, _n); at(a.b, _s, _w); _n.add(_w).normalize(); const out = a.out * z, wd = (a.big ? .078 : .06) * z * l.k * (1 + l.kick * .5), J = .17 * z; _q0.crossVectors(_v0.subVectors(_s, _p), _n).normalize();
        l.a.shape(i, (q, u, s0, j) => { const e = Math.sin(u * Math.PI), zig = (j % 2 ? 1 : -1) * J * (.35 + R() * .75) * Math.min(1, e * 1.6); q.lerpVectors(_p, _s, clamp(u + (R() - .5) * .07 * e)).addScaledVector(_n, out * e + .03 * b.s + zig * .45).addScaledVector(_q0, zig); }, (u) => wd * Math.min(1, .3 + 1.6 * Math.sin(u * Math.PI)));
      } l.a.commit();
      if (!l.going) o.still = l.kick > .12; st.fit = Math.max(st.fit - dt, l.kick > .05 ? .1 : 0); if (st.fit > 0 && o.body && !fx.calm) { const k = Math.sin(t * 95) * (.03 + l.kick * .03); o.body.position.x += k * b.s; o.body.rotation.z += k * 1.1; }
    },
  },
  saltrot: {
    skin: { mode: 'rot', tones: SALT, set: (u, l) => { l.st.r = lerp(l.st.r ?? .1, .28 + .115 * l.level, 1 - Math.exp(-l.dt * 3)); u.uK.value = l.st.r * l.k; } },
    on(l) { l.a = l.take('shell:halite:salt:26', SALT); const f = sites(l.o, 26, l.fx.rnd, { low: .02, high: 1, down: -.15, face: 1.75 }); f.sort((a, b) => a.y - b.y); l.st.f = f; l.st.g = f.map((_, i) => ({ k: 0, wait: (i % 5) * .05, yaw: i * 2.4, w: .13 + l.fx.rnd() * .1 })); },
    tick(l, dt) {
      const { st, b, fx, o } = l, many = [0, 8, 11, 14, 18, 21][l.level]; let grew = 0;
      for (let i = 0; i < 26; i++) { const g = st.g[i]; if (i < many) { g.wait -= dt; if (g.wait <= 0 && g.k < 1) { if (!g.k) grew = i + 1; g.k = Math.min(1, g.k + dt * 3.6); } } at(st.f[i], _p, _n); _n.y += .25; _n.normalize(); const s = b.e * g.w * (1.02 - .03 * l.level) * (g.k ? Math.max(.001, eBack(g.k)) : 0) * l.k * (1 + l.kick * .3); lump(l.a, i, _p.addScaledVector(_n, -.18 * s), _n, g.yaw, s * 1.25, s * 1.25); }
      if (grew) { at(st.f[grew - 1], _p); fx.p.emit(3, _p.x, _p.y, _p.z, CRUMB, b.s); } const n = often(2.4 + l.level * .8, dt, fx.rnd); if (n) fx.p.emit(n, b.x, b.y + o.height * .45, b.z, CRUMB, b.s);
    },
  },
  drowse: {
    skin: { mode: 'dusk', tones: NIGHT, set: (u, l) => { u.uK.value = (.56 + .05 * Math.sin(l.t * 1.9)) * eIO(l.k) - .05; } },
    on(l) { l.a = l.take('shell:card:dream:8', DREAM); l.st.on = [0, 1, 2, 3].map((i) => ({ t: -i * .27 - .08, way: i % 2 ? 1 : -1 })); l.st.n = 0; },
    off(l) { if (l.o.cur?.name === 'sleep') l.o.play('idle'); },
    tick(l, dt, t) {
      const { st, b, fx, o } = l; if (!l.going && o.cur?.name === 'idle') o.play('sleep'); lens(fx.G.camera); crown(o, b, _p); const B = b.e * (b.s > 1 ? .84 : 1), x = _p.x, y = Math.min(_p.y, b.y + o.height * 1.02), z = _p.z;
      for (let i = 0; i < 4; i++) { const f = st.on[i]; f.t += dt / 2.5; if (f.t >= 1) { f.t -= 1.08; f.way = -f.way; } const k = f.t; if (k <= 0) { card(l.a, i, 0, -99, 0, .001, .001, 0, 0); continue; } const s = B * (.13 + .37 * eOut(Math.min(1, k * 1.25))) * l.k, side = (.1 + .34 * k + Math.sin(k * 6 + i) * .08) * f.way * B, up = (.02 + 1.05 * k) * B; card(l.a, i, x + _x.x * side, y + up - s * .3, z + _x.z * side, s, s, Math.sin(t * 1.6 + i * 2) * .16, k); }
      // something large that it blew by mistake: only when it is told that it is fast asleep
      const big = l.kick; if (big > .02) { const k = 1 - big, s = B * (.3 + .85 * eOut(k)); card(l.a, 4, x, y + (.05 + .35 * k) * B, z, s, s, 0, k < .8 ? .4 : lerp(.9, .98, (k - .8) * 5)); } else card(l.a, 4, 0, -99, 0, .001, .001, 0, 0);
    },
  },
  vitrify: {
    skin: { mode: 'glaze', tones: TONE.glass, set: (u, l) => { u.uK.value = 1.2 * l.k; } },
    on(l) { l.a = l.take('shell:crystal:glass:30', TONE.glass, .1); l.st.f = sites(l.o, 13, l.fx.rnd, { low: .22, high: 1, down: 0 }); l.st.g = l.st.f.map(() => ({ w: .2 + l.fx.rnd() * .16, yaw: l.fx.rnd() * 6 })); l.o.still = true; },
    off(l) { l.o.still = false; },
    tick(l, dt, t) {
      const { st, b, fx, o } = l; if (!l.going) o.still = true; let i = 0;
      for (; i < st.f.length; i++) { const g = st.g[i], k = clamp(l.k * 1.9 - st.f[i].y * .8); at(st.f[i], _p, _n); _n.y += .45; _n.normalize(); const h = b.e * g.w * 1.6 * (k ? Math.max(.001, eBack(k)) : 0) * (1 + l.kick * .12); lump(l.a, i, _p.addScaledVector(_n, -.12 * h), _n, g.yaw, h * .8, h); }
      for (let j = 0; j < 9; j++, i++) { const a = j * .698 + .35 + Math.sin(j * 5) * .16, r = o.radius * .92 + .04 * b.s, k = clamp(l.k * 2.2 - j * .06), h = b.e * (.36 + .2 * Math.abs(Math.sin(j * 2.3))) * (k ? Math.max(.001, eBack(k)) : 0); _n.set(Math.cos(a) * .55, 1, Math.sin(a) * .55).normalize(); lump(l.a, i, _p.set(b.x + Math.cos(a) * r, b.y - .03, b.z + Math.sin(a) * r), _n, j, h * .95, h); }
      const n = often(2.6 + l.kick * 10, dt, fx.rnd); if (n) fx.p.emit(n, b.x, b.y + o.height * .55, b.z, GLINT, b.s);
    },
  },
  daze: {
    skin: { mode: 'twin', tones: ECHO, set: (u, l) => { u.uK.value = l.k; u.uP.value.w = Math.sin(l.t * 2.3) * (.17 + .24 * l.kick) * l.b.s * l.k; } },
    on(l) { l.a = l.take('shell:card:glyph:8', ECHO, .1); l.st.w = 0; },
    tick(l, dt, t) {
      const { st, b, fx, o } = l; lens(fx.G.camera); crown(o, b, _p); st.w += dt * (2.1 + l.kick * 9); const x = _p.x, y = _p.y + .26 * b.s, z = _p.z, r = Math.max(.46 * b.s, o.radius * .75) * (1.9 - .9 * eOut(l.k)) * (1 + .2 * l.kick), n = 6, E = b.e;
      for (let i = 0; i < n; i++) { const a = st.w + i / n * 6.2832, c = Math.cos(a), s = Math.sin(a), e = E * (.38 + .07 * (c * _z.x + s * _z.z)) * l.k; card(l.a, i, x + c * r, y + (Math.sin(a + t * .8) * .16 + .03 * Math.sin(t * 5 + i * 2)) * b.s - e * .5, z + s * r, e, e, Math.sin(t * 2.2 + i * 2.6) * .5, 0); }
      if (o.body) { const k = .055 + .1 * l.kick; o.body.rotation.z += Math.sin(t * 2.3 + .6) * k; o.body.rotation.x += Math.sin(t * 1.5) * k * .5; }
      const m = often(1.6 + l.kick * 8, dt, fx.rnd); if (m) fx.p.emit(m, x, y, z, MUSE, b.s);
    },
  },
};
const SPARKS = { s: S.ember, r: .5, d: [0, 1, 0], cone: .3, v: [.8, 1.9], life: [.45, .95], sz: [.07, .16], c: 0xffe07a, c2: 0xe8602c, add: .2 }, SMOKE = { s: S.puff, r: .2, d: [.25, 1, 0], cone: .16, v: [.5, 1], life: [.7, 1.2], sz: [.16, .28], grow: 2.1, bite: 1, ink: -1, c: [0x3a2c36, 0x54424a] }, FIZZ = { s: [S.spark, S.streak], r: .04, v: [.5, 2.2], drag: 3, life: [.14, .3], sz: [.2, .4], grow: .1, str: .05, c: 0xfffbe2, c2: 0xf4d03f, add: .4 }, CRUMB = { s: [S.salt, S.salt, S.rock], r: .4, d: [0, -.4, 0], cone: .8, v: [.3, .8], g: 5, life: [.4, .7], sz: [.07, .15], c: [0xfbfdf2, 0xcfd8bc, 0x8f9c70], rv: [1, 5] }, GLINT = { s: S.spark, r: .6, edge: 1, life: [.3, .5], sz: [.4, .75], grow: .3, c: 0xffffff, c2: TONE.glass[0], add: .6, rot: 0 }, MUSE = { s: [S.knot, S.mote], r: .5, v: [.1, .4], life: [.4, .8], sz: [.1, .18], grow: .4, c: [0xffd98a, 0xc77fd0, 0xffeaff] };

// ---- the moments. Each is over in under a second and never holds the battle up
/** What was on the body lets go: its lumps fly off, turn over and fall. from = the loop that is ending. */
function shed(c, l, key, tones, { out = 2.4, up = 2.2, g = 9, secs = .85, glow = 0, grow = 1 } = {}) {
  if (!l?.a) return; const { b } = l, src = l.a.instanceMatrix.array, n = Math.min(l.a.count, 26), im = c.take(key, tones, [glow]), R = c.rnd, bits = [];
  for (let i = 0; i < n; i++) { _m.fromArray(src, i * 16).decompose(_p, _q, _s); if (_s.y < .01 || _p.y < -50) continue; const dx = _p.x - b.x, dz = _p.z - b.z, d = Math.hypot(dx, dz) || 1, v = b.s * out * (.5 + R() * .8); bits.push({ p: _p.clone(), q: _q.clone(), s: _s.clone().multiplyScalar(grow), v: new V3(dx / d * v, b.s * up * (.4 + R()), dz / d * v), ax: new V3(R() - .5, R() - .5, R() - .5).normalize(), w: 4 + R() * 9, i: bits.length }); }
  c.tw(0, secs, (k, dt) => { for (const q of bits) { q.v.y -= g * b.s * dt; q.p.addScaledVector(q.v, dt); if (q.p.y < b.y + .03 && q.v.y < 0) { q.p.y = b.y + .03; q.v.multiplyScalar(.35); q.v.y *= -1; q.w *= .4; } q.q.multiply(_r.setFromAxisAngle(q.ax, q.w * dt)); const e = 1 - eIn(clamp((k - .55) / .45)); im.setMatrixAt(q.i, _m.compose(q.p, q.q, _s.copy(q.s).multiplyScalar(Math.max(.001, e)))); } im.instanceMatrix.needsUpdate = true; if (k >= 1) c.drop(im); });
}
const mid = (A) => [A.chest.x, A.chest.y, A.chest.z];
export const BEAT = {
  scorch: {
    on: () => (c) => { const { A, p } = c, T = TONE.ember, F = A.feet, z = A.s; c.shell('flame', 'fire', F, [T[0], T[1], 0x7a1c1c], [2, .4, 1.3], 0, .6, (d, k, u) => { const r = A.r * 1.15 + .14 * z; d.scale.set(r, A.h * 1.75 * eBack(clamp(k * 3.4)) + .01, r); u.uK.value = (1 - eIn(clamp((k - .4) / .6))) * .76; }); groundRing(c, 0, F, 3.4 * z, T); c.at(0, () => { p.emit(20, ...mid(A), { ...SPARKS, r: .4, v: [1.6, 4.4], drag: 1.4, sz: [.12, .28] }, z); c.fx.shake(.03 * z, .2); }); c.end(.5); },
    hurt: (l) => (c) => { const { A, p } = c, T = TONE.ember, z = A.s; if (l) l.kick = 1; p.emit(16, ...mid(A), { ...SPARKS, r: .45, v: [1.4, 4], drag: 1.2, sz: [.12, .26] }, z); p.emit(4, A.head.x, A.head.y, A.head.z, SMOKE, z * 1.3); c.bill('burst', A.chest, 1.9 * z, T, [9, 5, .3], 0, .26, (d, k, u) => { u.uK.value = eOut(k); u.uRot.value = .3; }, .3 * z); c.end(.4); },
    off: () => (c) => { const { A, p } = c, F = A.feet, z = A.s; p.emit(9, ...mid(A), { ...SMOKE, r: .5, v: [.5, 1.3], life: [.7, 1.2], sz: [.24, .42], c: [0x6b6470, 0x8e8890, 0x4a3f4a] }, z); p.emit(8, F.x, F.y + A.h * .4, F.z, { s: S.curl, r: .5, d: [0, 1, 0], cone: .1, v: [.8, 1.6], life: [.5, .9], sz: [.26, .44], grow: 1.4, c: [0xeef4f6, 0xc9d6da], rot: [-.3, .3] }, z); p.emit(7, ...mid(A), { s: S.ember, r: .45, v: [.4, 1.2], g: 4, life: [.5, .8], sz: [.08, .16], c: 0xf26a28, c2: 0x3a1a1c }, z); c.end(.4); },
  },
  jolt: {
    on: () => (c) => { const { A, p } = c, T = TONE.storm, z = A.s, a = A.chest.clone(); a.y += 3.1 * z + A.h; a.x += .4 * z; bolt(c, a, A.chest.clone(), 0, .3, { strands: 4, w: .13 * z, jag: .7 * z }); c.bill('burst', A.chest, 2.3 * z, T, [11, 3, .3], .04, .3, (d, k, u) => { u.uK.value = eOut(k); }, .3 * z); groundRing(c, .06, A.feet, 3.4 * z, T, .4); crawl(c, A, .1, .5, 3, T, .055); c.at(.04, () => { p.emit(14, ...mid(A), { ...FIZZ, r: .3, v: [2, 6], sz: [.26, .5] }, z); c.fx.shake(.05 * z, .22); }); c.end(.5); },
    stop: (l) => (c) => { const { A, p } = c, T = TONE.storm, z = A.s; if (l) { l.kick = 1; l.fall = .75; if (l.st.f) l.st.leap = 0; } // everything clenches at once: the pose stops dead inside a crackling cage
      c.shell('ball', 'static', A.chest, T, [2.2, .1, 1], 0, .62, (d, k, u) => { const r = Math.max(A.r * 1.25, A.h * .62) + .12 * z; d.scale.setScalar(r * (1.18 - .18 * eBack(clamp(k * 4)))); u.uK.value = 1.1; u.uA.value = 1 - clamp((k - .7) / .3); }); crawl(c, A, 0, .6, 4, T, .06); p.emit(12, ...mid(A), { ...FIZZ, r: .6, edge: 1, v: [.6, 2], sz: [.3, .55], life: [.2, .45] }, z); c.at(0, () => { c.fx.shake(.03 * z, .3); }); c.end(.5); },
    off: () => (c) => { const { A, p } = c, T = TONE.storm, z = A.s, F = A.feet; for (const s of [-1, 1]) { const b = F.clone().addScaledVector(c.right, s * (A.r + .7 * z)); b.y += .02; bolt(c, A.chest.clone(), b, 0, .26, { strands: 2, w: .07 * z, jag: .35 * z, pts: 9 }); c.at(.05, () => p.emit(5, b.x, b.y + .05, b.z, { ...FIZZ, d: [0, 1, 0], cone: .9, v: [.8, 2.6], sz: [.2, .4] }, z)); } groundRing(c, .06, F, 3.6 * z, T, .42); c.end(.35); },
  },
  saltrot: {
    on: () => (c) => { const { A, p } = c, z = A.s, F = A.feet; groundRing(c, 0, F, 3.2 * z, SALT, .5); c.decal('crack', F, 3.1 * z, SALT, [1.7, .22, 4], 0, .9, (d, k, u) => { u.uK.value = eOut(clamp(k * 3)); u.uA.value = 1 - clamp((k - .55) / .45); }); p.emit(18, F.x, F.y + .1, F.z, { s: [S.salt, S.salt, S.shard], r: .6, flat: 1, out: 1, v: [.4, 1.6], up: [2, 4.6], g: 10, life: [.5, .9], sz: [.12, .28], c: SALT.slice(0, 2), rv: [1, 6] }, z); c.dust(0, F, z * .8, 7, 0xe6ecd8); c.end(.5); },
    hurt: (l) => (c) => { const { A, p } = c, z = A.s; if (l) { l.kick = 1; l.level = Math.min(5, l.level + 1); } p.emit(14, ...mid(A), { ...CRUMB, r: .55, edge: 1, d: null, v: [1, 3], life: [.45, .8], sz: [.1, .24] }, z); p.emit(5, ...mid(A), { s: S.puff, r: .5, v: [.3, .8], life: [.4, .7], sz: [.24, .4], grow: 1.5, bite: 1, ink: -1, c: [0xdfe6cf, 0xb4c0a0] }, z); c.bill('ring', A.chest, 2.7 * z, SALT, [.1, .42, 9, 3], 0, .4, (d, k, u) => { u.uK.value = eOut(k); }, .2 * z); c.end(.4); },
    off: (l) => (c) => { const { A, p } = c, z = A.s; shed(c, l, 'shell:halite:salt:26', SALT, { out: 1.1, up: 1.1 }); p.emit(16, ...mid(A), { ...CRUMB, r: .6, v: [.4, 1.6], life: [.5, .9], sz: [.1, .22] }, z); c.dust(.12, A.feet, z * .7, 7, 0xe6ecd8); c.end(.35); },
  },
  drowse: {
    on: () => (c) => { const { A, p } = c, z = A.s, R = Math.max(A.r * 1.3, A.h * .62) + .1 * z; c.fx.mood(0x141a40, .95, .5); // one great bubble settles over it and goes out
      c.shell('ball', 'lens', A.chest, [NIGHT[0], DREAM[1], DREAM[2]], [.5], 0, .62, (d, k, u) => { const g = eIO(clamp(k / .7)); d.position.copy(A.chest); d.position.y += (1 - g) * 1.25 * z; d.scale.setScalar(R * (.4 + .6 * g) * (k > .86 ? 1 + (k - .86) * 1.6 : 1)); u.uK.value = Math.min(1, k * 6) * (1 - clamp((k - .86) / .14)); }); c.bill('sound', A.chest, 3.4 * z, DREAM, [2, .22, .05, 9], .52, 1, (d, k, u) => { u.uK.value = eOut(k); }, -.2 * z); c.at(.52, () => p.emit(10, ...mid(A), { s: S.bubble, r: R / z, edge: 1, d: [0, 1, 0], cone: .5, v: [.3, .9], life: [.5, 1], sz: [.1, .24], c: [0xb9a8f0, 0xf6f2ff] }, z)); c.end(.5); },
    stop: (l) => (c) => { const { A } = c, z = A.s; if (l) { l.kick = 1; l.fall = .8; } for (const t of [0, .34]) c.decal('ring', A.feet, 3.3 * z, DREAM, [.05, .03, 1, 2], t, t + .7, (d, k, u) => { u.uK.value = .25 + .75 * eOut(k); u.uA.value = .8 * (1 - k); }); c.end(.4); },
    off: () => (c) => { const { A, p } = c, z = A.s; c.bill('burst', A.head, 1.9 * z, [0xfff2c4, 0xffffff, 0xb9a8f0], [8, 2, .4], 0, .28, (d, k, u) => { u.uK.value = eOut(k); }, .2 * z); p.emit(12, A.head.x, A.head.y, A.head.z, { s: [S.bubble, S.bubble, S.spark], r: .3, v: [1, 2.8], drag: 2, life: [.35, .7], sz: [.14, .32], c: [0xb9a8f0, 0xf6f2ff, 0xffe9a8] }, z); p.emit(10, ...mid(A), { s: S.mote, r: .6, edge: 1, d: [0, -1, 0], cone: .4, v: [.4, 1.4], life: [.4, .7], sz: [.1, .2], c: 0x8f94e8, c2: 0x35306e }, z); c.end(.35); },
  },
  vitrify: {
    on: () => (c) => { const { A, p } = c, T = TONE.glass, z = A.s, F = A.feet; groundRing(c, 0, F, 3.6 * z, T, .5); c.decal('crack', F, 3.4 * z, T, [2.1, .16, 6], 0, .8, (d, k, u) => { u.uK.value = eOut(clamp(k * 3)); u.uA.value = 1 - clamp((k - .5) / .5); }); c.every(0, .42, 46, (k) => p.emit(1, F.x, F.y + k * A.h * 1.1, F.z, { s: [S.spark, S.shard], r: .62, edge: 1, flat: 1, v: [.2, .9], life: [.25, .5], sz: [.24, .5], grow: .3, c: 0xffffff, c2: T[0], add: .4 }, z)); c.bill('flare', A.head, 2.2 * z, [T[0], 0xffffff, T[2]], [], .4, .7, (d, k, u) => { u.uK.value = 1; u.uA.value = Math.sin(k * 3.14); }, .5 * z); c.end(.5); },
    stop: (l) => (c) => { const { A, p } = c, T = TONE.glass, z = A.s; if (l) { l.kick = 1; l.fall = 1.1; } p.emit(9, ...mid(A), { s: S.shard, r: .55, edge: 1, d: [0, -.3, 0], cone: .8, v: [.5, 1.6], g: 7, life: [.45, .75], sz: [.1, .22], c: [T[0], 0xffffff], rv: [2, 7] }, z); p.emit(7, ...mid(A), { ...GLINT, r: .62, life: [.3, .6], sz: [.5, .95] }, z); c.end(.4); },
    off: (l) => (c) => { const { A, p } = c, T = TONE.glass, z = A.s; shed(c, l, 'shell:crystal:glass:30', T, { out: 3, up: 2.6, glow: .1 }); c.fx.focus.copy(A.chest); c.bill('burst', A.chest, 2.9 * z, T, [13, 7, .3], 0, .3, (d, k, u) => { u.uK.value = eOut(k); }, .3 * z); groundRing(c, .02, A.feet, 3.8 * z, T, .42); p.emit(34, ...mid(A), { s: [S.shard, S.shard, S.sliver, S.spark], r: .5, v: [2, 6.5], drag: 1.6, g: 6, life: [.5, 1], sz: [.16, .42], c: [T[0], 0xf6fffc, 0x9ff5e6], rv: [2, 9] }, z); c.fx.shake(.06 * z, .28); c.end(.45); },
  },
  daze: {
    on: () => (c) => { const { A, p } = c, z = A.s, q = A.head.clone(), r = q.clone().addScaledVector(c.right, .35 * z); r.y += .2 * z; c.bill('sound', q, 3.2 * z, ECHO, [3, .15, .05, 7], 0, .5, (d, k, u) => { u.uK.value = eOut(k); }, .1 * z); c.bill('sound', r, 2.6 * z, [0xffd98a, 0xffffff, 0x431c5c], [2, .2, .05, 5], .1, .6, (d, k, u) => { u.uK.value = eOut(k); }, .1 * z); p.emit(14, q.x, q.y, q.z, { s: [S.runeA, S.runeB, S.runeC, S.runeD, S.knot], r: .3, v: [1.4, 3.6], drag: 2.6, life: [.4, .8], sz: [.18, .34], grow: .5, c: [0xc77fd0, 0xffeaff, 0xffd98a], rv: [1, 5] }, z); c.end(.5); },
    stop: (l) => (c) => { const { A, p } = c, z = A.s; if (l) { l.kick = 1; l.fall = 1.3; } for (const [s, t, T] of [[-.4, 0, ECHO], [.4, .09, [0xffd98a, 0xffffff, 0x431c5c]]]) { const q = A.head.clone().addScaledVector(c.right, s * z); c.bill('sound', q, 2.5 * z, T, [2, .24, .06, 5], t, t + .45, (d, k, u) => { u.uK.value = eOut(k); }, .1 * z); } p.emit(10, A.head.x, A.head.y, A.head.z, { s: [S.knot, S.scratch], r: .4, v: [1, 3], drag: 2, life: [.3, .6], sz: [.14, .3], c: [0xffd98a, 0xffeaff, 0xc77fd0], rv: [2, 8] }, z); c.end(.4); },
    off: () => (c) => { const { A, p } = c, z = A.s; c.bill('ring', A.head, 2.4 * z, ECHO, [.09, .05, 4, 1], 0, .38, (d, k, u) => { u.uK.value = 1 - .85 * eIn(k); u.uA.value = Math.min(1, k * 5); }, .1 * z); c.at(.3, () => p.emit(9, A.head.x, A.head.y, A.head.z, { s: [S.spark, S.mote], r: .1, v: [1.4, 3.4], drag: 2, life: [.25, .5], sz: [.2, .42], grow: .2, c: 0xffffff, c2: 0xc77fd0, add: .4 }, z)); p.emit(12, A.head.x, A.head.y, A.head.z, { s: [S.runeA, S.runeB, S.runeC, S.runeD], r: .5, edge: 1, d: [0, 1, 0], cone: .9, v: [.8, 2.2], life: [.4, .7], sz: [.16, .28], grow: .3, c: [0xc77fd0, 0xffeaff], rv: [2, 6] }, z); c.end(.4); },
  },
};
BEAT.daze.hurt = BEAT.daze.stop;

// ---- who has what
/** One status lying on one omen, from the moment it takes hold to the last of it fading. */
export class Held {
  constructor(fx, omen, id, level = 1) { this.fx = fx; this.o = omen; this.id = id; this.L = LOOK[id]; this.b = { x: 0, y: 0, z: 0, s: 1, e: 1 }; this.k = 0; this.kick = 0; this.fall = .5; this.level = clamp(level || 1, 1, 5); this.st = {}; this.things = []; this.skin = null; this.going = false; this.t = 0; this.a = null; this.born = false; }
  take(key, tones, ...p) { const o = this.fx.take(key); this.things.push(o); return dye(o, tones, ...p); }
  /** The paint sits under any stronger, short-lived skin and comes back when that one ends. */
  _dress() { const { fx, o, L } = this, P = L.skin; let cur = fx.skins.get(o); if (!this.skin || cur?.token !== this.skin.token || !cur.mode) { if (cur?.mode && cur.token !== this.tok) return; cur = fx.skin(o, P.mode, P.tones, 1.7); if (!cur) return; this.skin = { token: cur.token, u: cur.u }; this.tok = cur.token; } const u = this.skin.u; u.uP.value.set(o.root.position.y, o.height, 1, 1.7); u.uKick.value = this.kick; faceOf(o, u.uFace.value); P.set(u, this); }
  /** false when nothing is left of it. */
  update(body, dt, time) {
    const b = Object.assign(this.b, body); b.e = b.s > 1 ? Math.pow(b.s, .76) : b.s; /* how large the small parts are: on a giant they do not grow as fast as it does */ this.t += dt; this.dt = dt; this.k = clamp(this.k + (this.going ? -dt * 4 : dt * 2.1)); if (this.going && this.k <= 0) return false; if (!this.born) { this.born = true; this.L.on(this); } this.show(true);
    this.L.tick(this, dt, time); this.kick = Math.max(0, this.kick - dt / this.fall); this._dress(); return true;
  }
  show(yes) { for (const q of this.things) q.visible = yes; if (!yes && this.skin) { this.fx.unskin(this.fx.skins.get(this.o), this.skin.token); this.skin = null; } }
  leave() { if (this.going) return; this.going = true; this.L.off?.(this); }
  /** At once, and everything borrowed goes back. */
  end() { this.leave(); if (this.skin) this.fx.unskin(this.fx.skins.get(this.o), this.skin.token); this.skin = null; for (const q of this.things) { q.visible = true; if (q.strands) for (let i = 0; i < q.strands; i++) q.hide(i); else if (q.isInstancedMesh) hideAll(q); this.fx.give(q); } this.things.length = 0; this.a = null; }
}
