// Light that lasts: the beams of the mirror puzzles, and the line and spray a slipboard leaves in the sand.
import * as THREE from 'three';
import { clamp } from './stage.js';
import { SHAPE as S } from './textures.js';
import { groundRing } from './moves-a.js';

const V3 = THREE.Vector3, _p = new V3(), _r = new V3();
const lin = (hex) => new THREE.Color(hex);

// ---------------------------------------------------------------- beams
/** Every beam there is goes out in one draw call: each instance is a stretch of light (kind 0), the star where it turns (1) or the spot where it ends (2). */
const BEAM_V = `
attribute vec4 aA, aB, aC; varying vec2 vQ; varying vec4 vI;
void main(){ vec3 a = aA.xyz, b = aB.xyz, p; float w = aB.w * (1. + aC.y * .55); vQ = vec2(position.x, position.y); vec3 cam = cameraPosition; float d = aA.w;
  if (aC.z < .5) { vec3 e = b - a; float L = length(e); e /= max(L, 1e-4); p = mix(a, b, position.x); vec3 s = cross(e, normalize(cam - p)); s /= max(length(s), .12); p += s * position.y * w * 2.6; d += L * position.x; }
  else { float z = w * (aC.z < 1.5 ? 6.5 : 7.5); vec4 v = viewMatrix * vec4(a, 1.); v.xy += vec2(position.x * 2. - 1., position.y) * z; v.xyz *= 1. - min(.25 / max(-v.z, .3), .5); vQ.x = position.x * 2. - 1.; vI = vec4(d, aC.xyz); vI.w = aC.z; gl_Position = projectionMatrix * v; return; }
  vI = vec4(d, aC.xyz); vI.w = aC.z; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`;
const BEAM_F = `
precision highp float; uniform sampler2D uNoise; uniform float uT; uniform vec3 uC1, uC2, uC3; varying vec2 vQ; varying vec4 vI;
float st(float e, float x){ float w = fwidth(x) * .75 + 1e-5; return smoothstep(e - w, e + w, x); }
void main(){ float reach = vI.y, lock = vI.z, d = vI.x; if (d > reach) discard; float a, add = .35; vec3 col;
  if (vI.w < .5) { float x = abs(vQ.y) * 2.6; vec4 n = textureLod(uNoise, vec2(d * .11 - uT * .16, vQ.y * .4), 0.); float m = textureLod(uNoise, vec2(d * .7 - uT * .5, vQ.y * .9 + .3), 0.).a, run = fract(d * .055 - uT * .42), pulse = smoothstep(.82, .97, run) * (1. - smoothstep(.97, 1., run));
    float e = x + (n.b - .5) * .24 - pulse * .22; col = mix(uC2, uC1, st(.42 + lock * .2, e)); a = 1. - st(1., e); col = mix(col, uC3, st(.8, e)); a *= mix(.92, .55, st(.8, e));
    float halo = (1. - smoothstep(.9, 2.6, x)) * (.20 + .14 * lock); if (a < .02) { a = halo; col = uC1; add = .8; } col = mix(col, vec3(1.), step(.93, m) * step(x, .9)); }
  else { float r = length(vQ), an = atan(vQ.y, vQ.x); if (vI.w < 1.5) { float k = .5 + .5 * sin(uT * 3. + d); float s = max((1. - st(.075 * (1. - abs(vQ.x)), abs(vQ.y))) * step(abs(vQ.x), .72 + .2 * k), (1. - st(.075 * (1. - abs(vQ.y)), abs(vQ.x))) * step(abs(vQ.y), .72 + .2 * k)); float c = 1. - st(.17, r); a = max(max(s, c), (1. - smoothstep(.1, .7, r)) * .3); col = mix(uC1, uC2, max(s, c)); add = .6; }
    else { float n = textureLod(uNoise, vec2(an * .32, uT * .1), 0.).r, R = .34 + .12 * lock + (n - .5) * .14, f = abs(fract(an * 1.909859 + uT * .06) - .5) * 2.; float ray = lock * (1. - st((1. - f) * .9, (r - .5) * 2.4)) * step(.5, r); float ring = 1. - st(.035, abs(r - R * 1.55)); a = max(max(1. - st(R, r), ring * .8), max(ray, (1. - smoothstep(.2, .95, r)) * .3)); col = mix(uC1, uC2, 1. - st(R * .72, r)); col = mix(col, uC3, st(R * .9, r) * (1. - st(R, r))); add = .5; } }
  a *= smoothstep(0., .6, reach - d + .3); if (a < .01) discard; gl_FragColor = vec4(col, 1.);
  #include <colorspace_fragment>
  gl_FragColor = vec4(gl_FragColor.rgb * a, a * (1. - add)); }`;
const MAX = 96, KNEES = 12;

export class Beams {
  constructor(fx) { this.fx = fx; this.list = []; this.mesh = null; this.dirty = false; }
  _make() {
    const g = new THREE.InstancedBufferGeometry(), f = (k) => new THREE.InstancedBufferAttribute(new Float32Array(MAX * 4), k).setUsage(THREE.DynamicDrawUsage); g.setAttribute('position', new THREE.Float32BufferAttribute([0, -1, 0, 1, -1, 0, 1, 1, 0, 0, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); for (const n of ['aA', 'aB', 'aC']) g.setAttribute(n, f(4)); g.instanceCount = 0;
    this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ vertexShader: BEAM_V, fragmentShader: BEAM_F, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { uNoise: this.fx.shared.uNoise, uT: this.fx.shared.uT, uC1: { value: lin(0xffd98a) }, uC2: { value: lin(0xffffff) }, uC3: { value: lin(0xc07a2c) } } }));
    this.mesh.frustumCulled = false; this.mesh.renderOrder = 28; this.fx.group.add(this.mesh);
  }
  /** Built behind the loading screen, so that the first mirror does not stop the game. */
  warm() { if (!this.mesh) { this._make(); this.mesh.visible = false; } }
  /**
   * A beam of light through points [{x,y,z}, ...]: where it starts, each mirror, where it ends. Returns
   *   set(points)  the way it goes now (cheap; call it when something has turned)
   *   lock(on)     it rests on an eye: broader, brighter, with rays where it ends
   *   off()        it goes out
   */
  add(points, { width = .055 } = {}) {
    if (!this.mesh) this._make(); const b = { p: new Float32Array(KNEES * 3), n: 0, width, reach: 0, len: 0, lock: 0, locked: false, going: false, spark: 0 }; this.list.push(b);
    const set = (pts) => { b.n = Math.min(KNEES, pts.length); b.len = 0; for (let i = 0; i < b.n; i++) { const q = pts[i]; b.p[i * 3] = q.x; b.p[i * 3 + 1] = q.y; b.p[i * 3 + 2] = q.z; if (i) b.len += Math.hypot(q.x - b.p[i * 3 - 3], q.y - b.p[i * 3 - 2], q.z - b.p[i * 3 - 1]); } if (b.reach > b.len) b.reach = b.len + 1; this.dirty = true; }; set(points);
    return { set, lock: (on) => { b.locked = !!on; }, off: () => { b.going = true; } };
  }
  update(dt) {
    if (!this.list.length) { if (this.mesh?.visible) this.mesh.visible = false; return; } const fx = this.fx; this.mesh.visible = true;
    for (let i = this.list.length - 1; i >= 0; i--) {
      const b = this.list[i], to = b.locked ? 1 : 0; if (b.lock !== to) { b.lock = clamp(b.lock + (to ? dt * 3 : -dt * 4)); this.dirty = true; }
      if (b.going) { b.width -= dt * .3; this.dirty = true; if (b.width <= 0) { this.list.splice(i, 1); continue; } } else if (b.reach < b.len + 1) { b.reach = Math.min(b.len + 1, b.reach + dt * Math.max(26, b.len * 2.6)); this.dirty = true; }
      // dust drifting through it, and a glitter where it lands
      b.spark += dt * (4 + b.len * .35 + b.lock * 14); while (b.spark > 1 && b.n > 1) { b.spark--; const end = fx.rnd() < .3 + b.lock * .3, k = end ? b.n - 2 : Math.floor(fx.rnd() * (b.n - 1)), u = end ? 1 : fx.rnd(), j = k * 3; fx.p.emit(1, b.p[j] + (b.p[j + 3] - b.p[j]) * u, b.p[j + 1] + (b.p[j + 4] - b.p[j + 1]) * u, b.p[j + 2] + (b.p[j + 5] - b.p[j + 2]) * u, end ? GLITTER : FLOAT); }
    }
    if (this.dirty) this._write();
  }
  _write() {
    this.dirty = false; const at = this.mesh.geometry.attributes, A = at.aA.array, B = at.aB.array, C = at.aC.array; let n = 0;
    for (let q = 0; q < this.list.length; q++) { const b = this.list[q], P = b.p; let d = 0;
      for (let i = 0; i < b.n; i++) { const j = i * 3;
        if (i < b.n - 1 && n < MAX) { const L = Math.hypot(P[j + 3] - P[j], P[j + 4] - P[j + 1], P[j + 5] - P[j + 2]), o = n++ * 4; A[o] = P[j]; A[o + 1] = P[j + 1]; A[o + 2] = P[j + 2]; A[o + 3] = d; B[o] = P[j + 3]; B[o + 1] = P[j + 4]; B[o + 2] = P[j + 5]; B[o + 3] = b.width; C[o] = b.reach; C[o + 1] = b.lock; C[o + 2] = 0; d += L; }
        if (i && n < MAX) { const o = n++ * 4; A[o] = P[j]; A[o + 1] = P[j + 1]; A[o + 2] = P[j + 2]; A[o + 3] = d - (i < b.n - 1 ? Math.hypot(P[j + 3] - P[j], P[j + 4] - P[j + 1], P[j + 5] - P[j + 2]) : 0); B[o + 3] = b.width; C[o] = b.reach; C[o + 1] = i < b.n - 1 ? 0 : b.lock; C[o + 2] = i < b.n - 1 ? 1 : 2; } } }
    this.mesh.geometry.instanceCount = n; at.aA.needsUpdate = at.aB.needsUpdate = at.aC.needsUpdate = true;
  }
  clear() { this.list.length = 0; if (this.mesh) { this.mesh.visible = false; this.mesh.geometry.instanceCount = 0; } }
  dispose() { this.clear(); if (this.mesh) { this.mesh.removeFromParent(); this.mesh.geometry.dispose(); this.mesh.material.dispose(); this.mesh = null; } }
}
const FLOAT = { s: S.soft, r: .06, v: [.02, .1], life: [.9, 1.7], sz: [.04, .1], c: 0xffffff, c2: 0xffd98a, add: .6, rot: 0 }, GLITTER = { s: [S.spark, S.mote], r: .1, v: [.2, .9], drag: 1.5, life: [.25, .55], sz: [.1, .26], grow: .2, c: 0xffffff, c2: 0xffd98a, add: .6, rot: 0 };

// ---------------------------------------------------------------- the slipboard
/** The line behind the board: a shallow groove with a bright lip, laid down as it goes and filled in again by the wind. One strip of ground, one draw call. */
const TRACK_V = `attribute vec4 aT; uniform float uT; varying vec4 vT; varying float vAge; void main(){ vT = aT; vAge = uT - aT.x; vec4 p = projectionMatrix * viewMatrix * vec4(position, 1.); p.z -= .0009 * p.w; gl_Position = p; }`;
const TRACK_F = `precision highp float; uniform sampler2D uNoise; uniform float uT; uniform vec3 uC1, uC2, uC3; uniform float uTwo; varying vec4 vT; varying float vAge;
void main(){ float k = clamp(vAge / (2.8 + uTwo * 4.), 0., 1.), s = vT.y; if (uTwo > .5) s = (abs(s) - .78) / .22; /* a sledge has two runners */ float d = abs(s), n = textureLod(uNoise, vec2(vT.z * .22, s * .3), 0.).r, g = textureLod(uNoise, vec2(vT.z * .9, s * .8 + .4), 0.).a; float w = mix(.96, .5, k) - (n - .5) * .3; if (d > w) discard;
  float lip = smoothstep(w - .34, w - .24, d), lean = smoothstep(-.1, .5, s * sign(vT.w - 1.)) * min(1., abs(vT.w - 1.)); vec3 col = mix(uC3, uC1, lip); col = mix(col, uC2, lip * lean); float a = mix(.34, .62, lip) * (1. - k * k) * smoothstep(0., .05, vAge + .05); float tw = step(.955, g) * step(.4, fract(uT * 1.7 + g * 31.)); col = mix(col, vec3(1.), tw); a = max(a, tw * (1. - k));
  gl_FragColor = vec4(col, 1.);
  #include <colorspace_fragment>
  gl_FragColor = vec4(gl_FragColor.rgb * a, a); }`;
const SEGS = 72, STEP = .42;
export class Track {
  constructor(fx) { this.fx = fx; this.mesh = null; this.head = 0; this.last = new V3(); this.on = false; this.idle = 9; this.dist = 0; this.acc = 0; }
  _make() {
    // each stretch is a quad of its own, so the oldest can be written over by the newest without the two ever being joined
    const g = new THREE.BufferGeometry(), ix = []; g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(SEGS * 12), 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('aT', new THREE.BufferAttribute(new Float32Array(SEGS * 16), 4).setUsage(THREE.DynamicDrawUsage)); for (let i = 0; i < SEGS; i++) { const a = i * 4; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } g.setIndex(ix);
    this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ vertexShader: TRACK_V, fragmentShader: TRACK_F, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { uTwo: { value: 0 }, uNoise: this.fx.shared.uNoise, uT: this.fx.shared.uT, uC1: { value: lin(0xffe6c4) }, uC2: { value: lin(0xffffff) }, uC3: { value: lin(0xa9744e) } } })); this.mesh.frustumCulled = false; this.mesh.renderOrder = 4; this.mesh.visible = false; this.fx.group.add(this.mesh);
  }
  warm() { if (!this.mesh) this._make(); }
  /** Sand, or on the Rime snow and a sledge. */
  _land() { const G = this.fx.G, on = G.world?.sledge || G.region?.id === 'rime' ? SNOWY : SANDY; if (this.kind !== on) { this.kind = on; const u = this.mesh.material.uniforms; u.uTwo.value = on.two; on.tones.forEach((c, i) => u['uC' + (i + 1)].value.set(c)); } return on; }
  /** Write one cross-section of stretch i: end 0 is where it begins, 1 where the board is now. lean -1..1 is stored round 1. */
  _put(i, end, q, rx, rz, half, lean, far = 0) { const at = this.mesh.geometry.attributes, P = at.position.array, T = at.aT.array, t = this.fx.shared.uT.value; for (let k = 0; k < 2; k++) { const s = k ? 1 : -1, n = i * 4 + end * 2 + k, a = n * 3, b = n * 4; P[a] = q.x + rx * half * s; P[a + 1] = q.y + .035; P[a + 2] = q.z + rz * half * s; T[b] = t; T[b + 1] = s; T[b + 2] = this.dist + far; T[b + 3] = 1 + lean * .95; } }
  /** Begin the next stretch where the last one ended. */
  _next() { const at = this.mesh.geometry.attributes, P = at.position.array, T = at.aT.array, from = this.head * 4 + 2; this.head = (this.head + 1) % SEGS; const to = this.head * 4; for (let k = 0; k < 2; k++) { for (let j = 0; j < 3; j++) P[(to + k) * 3 + j] = P[(from + k) * 3 + j]; for (let j = 0; j < 4; j++) T[(to + k) * 4 + j] = T[(from + k) * 4 + j]; } }
  /** pos: the board on the ground. vel: metres a second. lean: -1..1, how hard it is turning. Every frame while riding; nothing else to call when the ride ends. */
  spray(pos, vel, lean = 0, dt = 1 / 60) {
    if (!this.mesh) this._make(); const fx = this.fx, v = Math.hypot(vel.x, vel.z), up = Math.abs(vel.y || 0) > v * 1.2; this.idle = 0; if (v < .8 || up) { this.on = false; return; } const dx = vel.x / v, dz = vel.z / v, k = clamp((v - 1.5) / 10), side = clamp(Math.abs(lean)), on = this._land(), half = on.two ? .5 : .13 + side * .06;
    const fresh = !this.on || this.last.distanceToSquared(pos) > 9; if (fresh) { this.on = true; this.head = (this.head + 1) % SEGS; this._put(this.head, 0, pos, -dz, dx, on.two ? half : half * .4, lean); this.last.copy(pos); this.mesh.visible = true; }
    const d = Math.hypot(pos.x - this.last.x, pos.z - this.last.z); if (d > STEP) { this._put(this.head, 1, pos, -dz, dx, half, lean, d); this.dist += d; this.last.copy(pos); this._next(); } else this._put(this.head, 1, pos, -dz, dx, half, lean, d); const at = this.mesh.geometry.attributes; at.position.needsUpdate = at.aT.needsUpdate = true;
    // sand thrown off the tail; in a turn it goes up in a fan on the outside
    const o = lean > 0 ? 1 : -1; this.acc += dt * (6 + 40 * k + 80 * side * k); _p.set(pos.x - dx * .45, pos.y + .05, pos.z - dz * .45);
    while (this.acc > 1) { this.acc--; const r = fx.rnd(), fan = side > .15 && r < .35 + side * .5; const c = fan ? on.FAN : r < .8 ? on.WAKE : on.GLASS; c.d[0] = -dx * (fan ? .12 : .35) + (fan ? -dz * o * (.5 + side * .6) : 0); c.d[1] = fan ? .55 + side * .5 : .34; c.d[2] = -dz * (fan ? .12 : .35) + (fan ? dx * o * (.5 + side * .6) : 0); fx.p.emit(1, _p.x, _p.y, _p.z, c, .55 + k * .75); }
  }
  /** Coming down off a ridge. impact: metres a second. */
  land(pos, impact = 5) {
    if (!this.mesh) this._make(); const fx = this.fx, z = clamp(.5 + impact * .075, .6, 1.7), on = this._land(); fx.act({ from: pos.clone ? pos.clone() : _r.copy(pos).clone(), to: _r.copy(pos).clone() }, (c) => { const F = c.A.feet; c.at(0, () => { c.p.emit(12, F.x, F.y + .06, F.z, on.SLAP, z); c.p.emit(14, F.x, F.y + .06, F.z, on.THROW, z); c.p.emit(5, F.x, F.y + .1, F.z, on.GLASS, z); fx.shake(.028 * z * z, .22); }); groundRing(c, 0, F, 3.6 * z, on.tones, .42); c.end(.45); });
  }
  update(dt) { if (!this.mesh?.visible) return; this.idle += dt; if (this.idle > .1) this.on = false; if (this.idle > (this.kind?.two ? 7 : 3)) this.mesh.visible = false; }
  clear() { this.on = false; this.idle = 9; if (this.mesh) { this.mesh.visible = false; this.mesh.geometry.attributes.aT.array.fill(0); this.mesh.geometry.attributes.aT.needsUpdate = true; } }
  dispose() { if (this.mesh) { this.mesh.removeFromParent(); this.mesh.geometry.dispose(); this.mesh.material.dispose(); this.mesh = null; } }
}
const SAND = [0xf0cfa4, 0xe2b488, 0xffe6c4], WAKE = { s: S.puff, r: .12, flat: 1, d: [0, 0, 0], cone: .3, v: [1.2, 3], drag: 1.6, life: [.4, .8], sz: [.18, .42], grow: 2, bite: 1, c: SAND, rv: [0, 1] }, FAN = { s: [S.streak, S.streak, S.puff], r: .1, d: [0, 0, 0], cone: .2, v: [2.6, 5.6], g: 7, drag: .5, life: [.35, .7], sz: [.12, .3], str: .06, c: SAND, c2: 0xe2b488 }, GLASS = { s: S.spark, r: .15, d: [0, 0, 0], cone: .5, v: [1, 3], g: 5, life: [.25, .5], sz: [.12, .3], grow: .2, c: 0xffffff, c2: 0x7ff0dc, add: .6, rot: 0 };
const SLAP = { s: S.puff, r: .25, flat: 1, out: 1, v: [1.8, 4], up: [.2, .9], drag: 2.6, life: [.45, .9], sz: [.32, .64], grow: 1.7, bite: 1, c: SAND, rv: [0, 1] }, THROW = { s: [S.streak, S.rock], r: .3, flat: 1, out: 1, v: [1.4, 3.6], up: [1.8, 4.2], g: 10, life: [.35, .7], sz: [.09, .2], str: .05, c: SAND };
const SANDY = { two: 0, tones: [0xffe6c4, 0xffffff, 0xa9744e], WAKE, FAN, GLASS, SLAP, THROW }, SNOWS = [0xffffff, 0xe6f0fb, 0xc4d8f2], white = (o) => ({ ...o, c: SNOWS, c2: undefined, d: o.d && [0, 0, 0], ink: .25 }), SNOWY = { two: 1, tones: [0xdce9f8, 0xffffff, 0x7f9fd0], WAKE: white(WAKE), FAN: white(FAN), GLASS: { ...white(GLASS), c2: 0xbfe2ff }, SLAP: white(SLAP), THROW: { ...white(THROW), d: undefined } };
