// What the Rime needs besides its moves: the two lines a skater leaves, spray, ice that cracks and breaks, a blast in the hill, the breath of the snow that is coming down behind the sledge, and heaps that stay on somebody.
// js/vfx/index.js fetches this file with the moves of chapter five and hangs it up. Everything here is optional to call; nothing is made before it is wanted.
//   G.vfx.ambient.skate(left, right, { speed, edge, brake }, dt)     every frame on the ice; the points where each blade cuts, or null for a foot in the air
//   G.vfx.ambient.skatespray(pos, vel, edge, dt)     in a tight turn (edge -1 right .. 1 left) and in the sideways stop (edge 0)
//   G.vfx.ambient.icecrack(pos, k)     one more crack, k 0..1 how bad it is; it mends by itself          icebreak(pos, kind)     and through it goes
//   G.vfx.ambient.snowslide(k, dt)     every frame of a ride with the snow behind you (on rflight it looks at G.race.near by itself); k 0..1 how near the snow is behind you. The snow itself is the land's (world.setSlide)
//   G.vfx.blast(pos, size)     they are making room in the Cold Store
//   G.vfx.mark(omen, 'snow', on)     the event `snare` after Snowed In
import * as THREE from 'three';
import { clamp, lerp, eOut, eIn, eIO, eBack } from './stage.js';
import { SHAPE as S } from './textures.js';
import { put } from './solids.js';
import { cracks, groundRing, splash } from './moves-a.js';
import { v, win } from './moves-d.js';
import { KIND } from './marks.js';
import { SNOW } from './props-g.js';

const lin = (hex) => new THREE.Color(hex), _p = v(), WHITE = [0xffffff, 0xe6f0fb, 0xc4dcf4];
const FLAT = { transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor };
/** One quad, many times over: `size` numbers for each, written one at a time and sent to the card one stretch at a time. */
class Many {
  constructor(fx, n, attrs, material, quad = new THREE.PlaneGeometry(1, 1)) {
    this.n = n; this.stride = attrs.length * 4; this.data = new Float32Array(n * this.stride); const g = new THREE.InstancedBufferGeometry(); g.index = quad.index; g.setAttribute('position', quad.attributes.position); this.buf = new THREE.InstancedInterleavedBuffer(this.data, this.stride, 1); this.buf.setUsage(THREE.DynamicDrawUsage);
    attrs.forEach((a, i) => g.setAttribute(a, new THREE.InterleavedBufferAttribute(this.buf, 4, i * 4))); g.instanceCount = 0; this.mesh = new THREE.Mesh(g, material); this.mesh.frustumCulled = false; this.mesh.visible = false; this.mesh.renderOrder = 4; fx.group.add(this.mesh);
  }
  sent(i) { let a = i * this.stride, b = a + this.stride; for (const r of this.buf.updateRanges) { a = Math.min(a, r.start); b = Math.max(b, r.start + r.count); } this.buf.clearUpdateRanges(); this.buf.addUpdateRange(a, b - a); this.buf.needsUpdate = true; if (i >= this.mesh.geometry.instanceCount) this.mesh.geometry.instanceCount = i + 1; this.mesh.visible = true; }
  clear() { this.mesh.visible = false; this.mesh.geometry.instanceCount = 0; }
  dispose() { this.mesh.removeFromParent(); this.mesh.geometry.dispose(); this.mesh.material.dispose(); }
}

/** The lines behind the skates: thin, but never thinner on the screen than can be seen, so that a figure of eight can be read from its far end. */
const LINE_V = `attribute vec4 aA, aB, aC; uniform float uT, uLife; varying float vS, vK, vE, vAge;
void main(){ float u = position.x + .5; vec3 p = mix(aA.xyz, aB.xyz, u); vAge = uT - mix(aA.w, aB.w, u); vK = clamp(vAge / uLife, 0., 1.); vE = aC.y; vec2 d = aB.xz - aA.xz; d /= max(length(d), 1e-4); vec3 to = cameraPosition - p; float far = length(to), wide = max(aC.x * (1. - .4 * vK), far * .0027 / max(.16, abs(to.y) / far)); vS = position.y * 2.; p.xz += vec2(-d.y, d.x) * vS * wide + d * position.x * wide * .8; if (vK >= 1.) p.y = -999.; vec4 q = projectionMatrix * viewMatrix * vec4(p, 1.); q.z -= .0012 * q.w; gl_Position = q; }`;
const LINE_F = `precision highp float; uniform vec3 uC1, uC2, uC3; varying float vS, vK, vE, vAge; void main(){ float d = abs(vS), a = (1. - smoothstep(.72, 1., d)) * (1. - vK * vK) * mix(.62, .95, min(1., abs(vE))); vec3 c = mix(uC2, uC1, smoothstep(.3, .5, d)); c = mix(c, uC3, smoothstep(.2, .7, vS * sign(vE + .001)) * .7); c = mix(c, vec3(1.), exp(-vAge * 5.)); if (a < .01) discard; gl_FragColor = vec4(c, 1.);
#include <colorspace_fragment>
gl_FragColor = vec4(gl_FragColor.rgb * a, a); }`;
const LINES = 380, STEP = .6, LIFE = 9;
/** Cracks: rays from where the weight was, a few rings between them, dark with a white lip. They run out in a blink and close again from the ends. */
const STAR_V = `attribute vec4 aA, aB; uniform float uT; varying vec2 vP; varying vec4 vB; varying float vAge; void main(){ vP = position.xy * 2.; vB = aB; vAge = uT - aA.w; float s = aB.x * step(vAge, aB.z + 1.2); vec4 q = projectionMatrix * viewMatrix * vec4(aA.x + position.x * s * 2., aA.y + .03, aA.z + position.y * s * 2., 1.); q.z -= .001 * q.w; gl_Position = q; }`;
const STAR_F = `precision highp float; uniform sampler2D uNoise; uniform vec3 uC1, uC2, uC3; varying vec2 vP; varying vec4 vB; varying float vAge; float h1(float n){ return fract(sin(n * 127.1) * 43758.5453); }
float rays(float an, float r, float n, float sd, float w, float len, float from){ float c = an * n + sd + (textureLod(uNoise, vP * .32 + sd, 0.).r - .5) * .9 * r * 2.2, id = mod(floor(c), n), l = len * (.45 + .55 * h1(id + sd)); return abs(fract(c) - .5) / n * 6.2832 * r / (w * max(.0, 1. - r / l) + 1e-4) + step(l * .84, r) * 9. + step(r, from) * 9.; }
void main(){ float r = length(vP), an = atan(vP.y, vP.x) / 6.2832 + .5, out1 = (1. - exp(-vAge * 16.)) * (1. - smoothstep(vB.z, vB.z + 1.1, vAge)), sd = vB.w; if (r > out1) discard; float k = vB.y, d = rays(an, r, 7., sd, .05 + .03 * k, 1., 0.); d = min(d, rays(an, r, 13., sd + 3.7, .034 + .02 * k, .92, .24)); float ring = 9.; for (int i = 0; i < 3; i++) { float f = float(i), R = .2 + .22 * f + .05 * h1(floor(an * 7. + sd) + f + sd); if (k > .3 + .2 * f) ring = min(ring, abs(r - R) / .02 + step(h1(floor(an * 7. + sd) * 3. + f), .35) * 9.); } d = min(d, ring);
  float e = clamp(fwidth(d) * .8, .1, .55), a = 1. - smoothstep(1. - e, 1. + e, d), m = smoothstep(.4 - e * .5, .4 + e * .5, d); vec3 c = mix(uC3, uC2, m); float w = (1. - smoothstep(.05, .5, r)) * k * .5; if (a < w) { c = uC1; a = w; } a *= .95; if (a < .01) discard; gl_FragColor = vec4(c, 1.);
#include <colorspace_fragment>
gl_FragColor = vec4(gl_FragColor.rgb * a, a); }`;
const STARS = 14;

export class Rime {
  constructor(fx) { this.fx = fx; this.feet = [0, 1].map(() => ({ i: -1, x: 0, y: 0, z: 0, dx: 0, dz: 0, on: false })); this.head = 0; this.star = 0; this.idle = 99; this.acc = this.cloud = this.lump = this.near = 0; this.riding = 0; }
  _make() {
    const T = this.fx.shared, mat = (vertexShader, fragmentShader, c, more = {}) => new THREE.ShaderMaterial({ vertexShader, fragmentShader, ...FLAT, uniforms: { uT: T.uT, uNoise: T.uNoise, uC1: { value: lin(c[0]) }, uC2: { value: lin(c[1]) }, uC3: { value: lin(c[2]) }, ...more } });
    this.lines = new Many(this.fx, LINES, ['aA', 'aB', 'aC'], mat(LINE_V, LINE_F, [0xcdeaff, 0xffffff, 0x2f78b4], { uLife: { value: LIFE } })); this.stars = new Many(this.fx, STARS, ['aA', 'aB'], mat(STAR_V, STAR_F, [0xdff0ff, 0xffffff, 0x17456f])); this.stars.mesh.renderOrder = 3;
  }
  warm() { if (!this.lines) this._make(); }
  /** Both blades. A new stretch begins where the way bends or after a stride's length; the last one always ends at the blade. */
  skate(left, right, { speed = 0, edge = 0, brake = 0 } = {}, dt = 1 / 60) {
    this.warm(); this.idle = 0; const t = this.fx.shared.uT.value, D = this.lines.data, W = this.lines.stride, half = .02 + .022 * clamp(Math.abs(edge)) + .03 * clamp(brake);
    for (let k = 0; k < 2; k++) {
      const q = k ? right : left, f = this.feet[k]; if (!q || speed < .3) { f.on = false; continue; } const o = f.i * W, dx = q.x - f.x, dz = q.z - f.z, l = Math.hypot(dx, dz); if (l > 3) f.on = false;
      const bend = f.on && l > .12 && (f.dx || f.dz) ? Math.abs(dx * f.dz - dz * f.dx) / l : 0; if (!f.on || l > STEP || bend > .1) { const from = f.on ? [D[o + 4], D[o + 5], D[o + 6]] : null; f.i = this.head; this.head = (this.head + 1) % LINES; f.x = from ? from[0] : q.x; f.y = from ? from[1] : q.y; f.z = from ? from[2] : q.z; f.dx = l > .05 && f.on ? dx / l : 0; f.dz = l > .05 && f.on ? dz / l : 0; f.on = true; const n = f.i * W; D[n] = f.x; D[n + 1] = f.y + .02; D[n + 2] = f.z; D[n + 3] = t; }
      const n = f.i * W; if (!f.dx && !f.dz) { const m = Math.hypot(q.x - f.x, q.z - f.z); if (m > .05) { f.dx = (q.x - f.x) / m; f.dz = (q.z - f.z) / m; } } D[n + 4] = q.x; D[n + 5] = q.y + .02; D[n + 6] = q.z; D[n + 7] = t; D[n + 8] = half; D[n + 9] = edge; this.lines.sent(f.i);
    }
    // a little dust off the edge, at every speed
    this.acc += dt * clamp(speed / 10) * (5 + 26 * Math.abs(edge)); while (this.acc > 1) { this.acc--; const q = (this.fx.rnd() < .5 ? left : right) || left || right; if (q) this.fx.p.emit(1, q.x, q.y + .03, q.z, FILINGS); }
  }
  skatespray(pos, vel, edge = 0, dt = 1 / 60) {
    const fx = this.fx, s = Math.hypot(vel.x, vel.z); if (s < .6) return; const dx = vel.x / s, dz = vel.z / s, stop = !edge, o = edge > 0 ? 1 : -1, k = clamp(s / 11), c = stop ? WALL : FAN; this.spray = (this.spray || 0) + dt * (stop ? 60 + 90 * k : 30 + 80 * Math.abs(edge) * k);
    while (this.spray > 1) { this.spray--; const on = stop ? .35 + s * .3 : s * .16; /* it leaves with the speed you had */ if (stop) { c.d[0] = dx * on; c.d[1] = .62; c.d[2] = dz * on; } else { c.d[0] = -dz * o * .9 + dx * on; c.d[1] = .5 + .3 * Math.abs(edge); c.d[2] = dx * o * .9 + dz * on; } const w = (fx.rnd() - .5) * (stop ? .9 : .5); fx.p.emit(1, pos.x + (stop ? -dz * w : -dx * w), pos.y + .05, pos.z + (stop ? dx * w : -dz * w), c, .55 + k * .7); }
  }
  icecrack(pos, k = .5) {
    this.warm(); const fx = this.fx, i = this.star, D = this.stars.data, o = i * 8; this.star = (this.star + 1) % STARS; k = clamp(k); D[o] = pos.x; D[o + 1] = pos.y; D[o + 2] = pos.z; D[o + 3] = fx.shared.uT.value; D[o + 4] = .7 + 1.7 * k; D[o + 5] = k; D[o + 6] = 2 + k; D[o + 7] = fx.rnd() * 40; this.stars.sent(i); this.idle = Math.min(this.idle, 5);
    fx.p.emit(3 + 9 * k, pos.x, pos.y + .04, pos.z, CHIP, .5 + .5 * k); if (k > .5) fx.shake(.012 + .02 * k, .16);
  }
  icebreak(pos, kind = 'white') {
    const fx = this.fx, at = v(pos.x, pos.y, pos.z), T = kind === 'grey' ? [0x7f9fb4, 0xf0f8ff, 0x0c2636] : [0x5fa8d0, 0xffffff, 0x0a2c4c], N = 9, sd = fx.rnd() * 9, fl = []; for (let i = 0; i < N; i++) { const a = i * 2.39996 + sd, r = .35 + .75 * Math.sqrt((i + .5) / N); fl.push(a, r, .5 + fx.rnd() * .42, fx.rnd() * 6.28); } this.icecrack(pos, 1);
    fx.act({ from: at, to: at }, (c) => { const F = c.A.feet, p = c.p, over = 5.2;
      c.decal('icehole', F, 5, T, [sd, 0], 0, over, (d, k, u) => { u.uK.value = eOut(win(c.t, 0, .1)); u.uP.value.y = eIO(win(c.t, 3.4, over)); }); splash(c, .06, F, 1.05, T); splash(c, .26, F, .7, T); c.at(0, () => { p.emit(24, F.x, F.y + .1, F.z, SLAB, 1); p.emit(16, F.x, F.y + .1, F.z, CHIP, 1.4); });
      c.at(0, () => { const im = c.take('solid:floes'); c.tw(0, over, (k) => { const t = c.t, bye = 1 - eIO(win(t, 3.6, over - .1)), up = Math.exp(-t * 1.6); for (let i = 0; i < N; i++) { const a = fl[i * 4], r = fl[i * 4 + 1] * (1 + .22 * eOut(win(t, 0, 1.4))), s = fl[i * 4 + 2], h = fl[i * 4 + 3], tilt = Math.sin(t * 5 + h) * (.75 * up + .05); put(im, i, F.x + Math.cos(a) * r, F.y + .03 + Math.sin(t * 3.1 + h) * (.16 * up + .02), F.z + Math.sin(a) * r, Math.cos(a) * tilt, h, Math.sin(a) * tilt, Math.max(.001, s * bye)); } if (k >= 1) c.drop(im); }); }); c.end(.6); });
  }
  blast(pos, size = 1) {
    const fx = this.fx, at = v(pos.x, pos.y, pos.z), z = size; fx.act({ from: at, to: at }, (c) => { const F = c.A.feet, p = c.p, mid = F.clone(); mid.y += .7 * z; c.at(0, () => { fx.focus.copy(mid); fx.flash(0xffe2b0, .3, .7); fx.shake(.2 * Math.min(2, z), .8); fx.lines(.25, .5, 0xfff0d0); p.emit(34, F.x, F.y + .5 * z, F.z, BOOM, z); p.emit(26, F.x, F.y + .4 * z, F.z, SLAB, z * 1.6); p.emit(24, mid.x, mid.y, mid.z, EMBER, z); });
      c.bill('burst', mid, 4.6 * z, [0xffa040, 0xfff6d8, 0x5a2410], [17, 3, .3], 0, .3, (d, k, u) => { u.uK.value = eOut(k); }, .4 * z); c.bill('burst', mid, 3 * z, [0xffffff, 0xffffff, 0xffd98a], [11, 8, .3], .03, .26, (d, k, u) => { u.uK.value = eOut(k); }, .6 * z); groundRing(c, 0, F, 8 * z, SNOW, .6); groundRing(c, .12, F, 11 * z, SNOW, .8); cracks(c, 0, F, 7 * z, [0xffe2b0, 0xffffff, 0x2a4a78], 1.6, 1.5); c.decal('scorch', F, 4 * z, [0x8a8298, 0xffb060, 0x4c5674], [2, 1], 0, 4, (d, k, u) => { u.uK.value = clamp(k * 6); u.uA.value = 1 - win(k, .6, 1); });
      for (let i = 0; i < 3; i++) c.at(.12 + i * .16, () => p.emit(9, F.x, F.y + (.6 + i * .5) * z, F.z, SMOKE, z * (1 + i * .15))); c.every(.2, 1.7, 46, () => p.emit(1, F.x + (fx.rnd() - .5) * 7 * z, F.y + 4 * z, F.z + (fx.rnd() - .5) * 7 * z, FALLING, 1)); c.end(.8); });
  }
  /** Behind you, and gaining: powder over your shoulders, lumps that overtake you, and white at the edges of the picture. */
  snowslide(k, dt = 1 / 60) {
    k = clamp(k || 0); this.near += (k - this.near) * (1 - Math.exp(-dt * 5)); this.riding = k > .01 ? .4 : 0; const P = this.fx.G.player, q = P?.pos, n = this.near; if (!q || n < .02) return; const fx = this.fx, w = P.vel, s = w ? Math.hypot(w.x, w.z) : 0, a = P.yaw || 0, dx = s > 1 ? w.x / s : Math.sin(a), dz = s > 1 ? w.z / s : Math.cos(a), back = lerp(11, 3.2, n), wide = clamp((this.fx.G.camera?.aspect || 1) * .75, .42, 1.25); /* an upright phone sees less of the sides */
    this.cloud += dt * (24 + 80 * n); while (this.cloud > 1) { this.cloud--; const x = (fx.rnd() < .5 ? -1 : 1) * (lerp(3.6, 2.2, n) + 4.2 * fx.rnd()) * wide, far = back + fx.rnd() * 4; /* never between you and whoever is looking */ BILLOW.d[0] = dx; BILLOW.d[2] = dz; fx.p.emit(1, q.x - dx * far - dz * x, q.y + .4 + fx.rnd() * 1.6 * (.4 + n), q.z - dz * far + dx * x, BILLOW, .7 + .5 * n); }
    this.lump += dt * 18 * Math.max(0, n - .12); while (this.lump > 1) { this.lump--; const x = (fx.rnd() < .5 ? -1 : 1) * (1.9 + fx.rnd() * 3.4) * wide; TUMBLE.d[0] = dx; TUMBLE.d[2] = dz; fx.p.emit(1, q.x - dx * back - dz * x, q.y + .5, q.z - dz * back + dx * x, TUMBLE, 1); } if (n > .3) fx.shake(.05 * (n - .25), .15);
  }
  update(dt) {
    const race = this.fx.G.race; if (race?.on === 'rflight' && race.near > 0) this.snowslide(race.near, dt); /* nobody has to call it for the great ride */ if (this.riding > 0) { this.riding -= dt; this.fx.hazeCol(0xf0f6ff); this.fx.haze = .8 * Math.pow(this.near, 1.4); if (this.riding <= 0) { this.near = this.fx.haze = 0; this.fx.hazeCol(null); } }
    if (!this.lines) return; this.idle += dt; if (this.idle > .2) this.feet[0].on = this.feet[1].on = false; if (this.idle > LIFE) this.lines.clear(); if (this.idle > 9.5) this.stars.clear();
  }
  clear() { this.riding = this.near = 0; this.feet[0].on = this.feet[1].on = false; this.idle = 99; this.lines?.clear(); this.stars?.clear(); }
  dispose() { this.clear(); this.lines?.dispose(); this.stars?.dispose(); this.lines = this.stars = null; }
}
const FILINGS = { s: [S.salt, S.spark, S.soft], r: .05, d: [0, 1, 0], cone: .9, v: [.4, 1.4], g: 5, life: [.18, .4], sz: [.04, .1], ink: .1, c: WHITE }, CHIP = { s: [S.shard, S.salt, S.sliver], r: .3, flat: 1, d: [0, 1, 0], cone: .8, v: [.8, 2.6], g: 9, life: [.3, .6], sz: [.06, .16], c: [0xffffff, 0xbfe2f8, 0x8fc4e8], rv: [2, 9], ink: .5 };
const FAN = { s: [S.puff, S.streak, S.salt, S.streak], r: .14, d: [0, 0, 0], cone: .22, v: [2.2, 5.4], g: 8, drag: .8, life: [.3, .7], sz: [.12, .34], str: .02, grow: 1.4, ink: .15, c: WHITE }, WALL = { s: [S.puff, S.puff, S.streak, S.salt], r: .16, d: [0, 0, 0], cone: .34, v: [1.8, 4.6], g: 5.5, drag: 1, life: [.35, .75], sz: [.18, .46], grow: 1.6, bite: 1, ink: .2, c: WHITE, rv: [0, 1] };
const SLAB = { s: [S.rock, S.shard, S.salt], r: .7, flat: 1, d: [0, 1, 0], cone: .8, v: [2, 5.4], g: 11, life: [.5, 1], sz: [.14, .36], c: [0xdff0ff, 0xffffff, 0x9fcdec], rv: [2, 8] }, BOOM = { s: S.puff, r: .8, v: [3, 9], drag: 2.6, life: [.6, 1.3], sz: [.6, 1.4], grow: 1.7, bite: 1, ink: .4, c: [0xffffff, 0xd8dcec, 0xa4aac4, 0xffc890], rv: [0, 1] }, EMBER = { s: [S.ember, S.streak, S.spark], r: .3, v: [4, 12], g: 9, drag: .8, life: [.4, .9], sz: [.12, .3], str: .04, c: 0xfff2c0, c2: 0xff7a24, add: .4 }, SMOKE = { s: S.puff, r: .5, d: [0, 1, 0], cone: .4, v: [1.4, 3.4], drag: 1.2, life: [1.2, 2.2], sz: [.6, 1.3], grow: 1.8, bite: 1, ink: .4, c: [0x8a8ca4, 0xb4b8cc, 0x6a6c84], rv: [0, .6] };
const FALLING = { s: [S.salt, S.soft, S.rock], d: [0, -1, 0], cone: .1, v: [1, 3], g: 5, life: [.7, 1.1], sz: [.06, .18], ink: .2, c: WHITE, rv: [0, 4] }, BILLOW = { s: [S.puff, S.puff, S.soft], r: .8, d: [0, .12, 0], cone: .2, v: [11, 17], drag: .5, life: [.6, 1.1], sz: [.6, 1.5], grow: 1.5, bite: 1, ink: .15, c: WHITE, rv: [0, .8] }, TUMBLE = { s: S.rock, r: .3, d: [0, .3, 0], cone: .12, v: [14, 20], g: 7, life: [.7, 1.1], sz: [.3, .8], c: [0xffffff, 0xd4e4f6], rv: [4, 9] };

// ---- up to the shoulders in it, until somebody digs
const DUG = { s: [S.puff, S.salt, S.rock], r: .9, edge: 1, flat: 1, out: 1, v: [1.4, 3.6], up: [1, 3.4], g: 7, life: [.5, .95], sz: [.16, .4], ink: .3, c: WHITE, rv: [0, 4] }, SIFT = { s: [S.salt, S.soft], r: 1, flat: 1, d: [0, -1, 0], cone: .3, v: [.3, .8], life: [.7, 1.2], sz: [.05, .13], ink: .1, c: WHITE };
KIND.snow = { on(m) { m.a = m.fx.take('solid:drift'); m.S = (m.r * 1.05 + .22 * m.z) / .95; m.H = Math.max(.42 * m.z, m.h * .6); }, tick(m, dt) { const g = m.going ? eIn(m.k) : eBack(m.k), r = m.o.root.position; put(m.a, 0, r.x, m.y - .04, r.z, 0, m.yaw + 1, 0, Math.max(.001, m.S * (.6 + .4 * g)), Math.max(.001, m.H * g), Math.max(.001, m.S * (.6 + .4 * g))); if (m.fx.rnd() < dt * 5) m.fx.p.emit(1, r.x, m.y + m.h * 1.3, r.z, SIFT, m.z); }, off(m) { m.fx.p.emit(30, m.x, m.y + .3 * m.h, m.w, DUG, m.z); } };
