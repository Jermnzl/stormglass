// Ringing the chime: the bell you strike before your own eyes, and the bell that hangs over the omen, winds it in, and either keeps it or bursts.
//   ringing(kind, handle)              the bell of the ringing game (js/ui/chime.js), hung close to the lens. handle gets { place, pose, strike, lay }
//   chime(rings, caught, omen, more)   the answer. more: { kind, aspect }. It takes the bell over from the hand the ringing game left it in
//   hang(height, radius)               how high over an omen the bell hangs and how big it is, for the camera
import * as THREE from 'three';
import { TONE, clamp, lerp, eOut, eIn, eIO, eBack } from './stage.js';
import { SHAPE as S } from './textures.js';
import { SOLIDS } from './solids.js';
import { BELLS, REACH } from './chime-bell.js';
import { groundRing } from './moves-a.js';

const PI = Math.PI, v = (x, y, z) => new THREE.Vector3(x, y, z), RUNE = [S.runeA, S.runeB, S.runeC, S.runeD], T0 = 1.05, GAP = .72;
export const hang = (h, r) => { const z = clamp(clamp(Math.max(h, r * 1.7) * .95, .72, 3.4), .8, 1.8); return { z, up: h + .5 * z, sz: .95 * z, top: h + .5 * z + 1.56 * .95 * z }; };

// ---------------------------------------------------------------- the omen as a body of light: one frozen copy that is wound up in ribbons, and afterwards the tiny shape inside the glass
SOLIDS.soul = () => {
  const n = 9000, g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n * 3), 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2), 2)); g.userData.cap = n; g.boundingSphere = new THREE.Sphere(v(0, .6, 0), 2);
  // uSize: height of the body, how far up the mouth of the bell is, how wide it is, how many radians a point turns on its way
  const uniforms = { uWind: { value: 0 }, uSize: { value: new THREE.Vector4(1, 2, .3, 7) }, uBeat: { value: 0 }, uC1: { value: new THREE.Color() }, uC2: { value: new THREE.Color() }, uC3: { value: new THREE.Color() } }, vert = (ink) => `uniform float uWind; uniform vec4 uSize; varying vec3 vN, vV; varying float vG, vB; void main(){ float h = clamp(position.y / uSize.x, 0., 1.), e = clamp(uWind * 1.9 - (1. - h) * .9, 0., 1.), g = e * e * (3. - 2. * e), a = atan(position.z, position.x), r = length(position.xz); vB = a / 6.2831853 * 5. + h * 2.4; vG = g;
      float an = a + g * g * uSize.w + e * .6, R = mix(r, uSize.z * (.35 + .6 * fract(vB * .37)), g) + sin(e * 3.1416) * uSize.x * .16, y = mix(position.y, uSize.y + .2, g * g * .6 + g * .4); vec3 p = uWind > .001 ? vec3(cos(an) * R, y, sin(an) * R) : position; vec4 w = modelMatrix * vec4(p, 1.); vN = normalize(mat3(modelMatrix) * normal); vV = cameraPosition - w.xyz; gl_Position = projectionMatrix * viewMatrix * w;
      ${ink ? 'vec4 q = projectionMatrix * vec4(mat3(viewMatrix) * vN, 0.); gl_Position.xy += normalize(q.xy + 1e-5) * vec2(projectionMatrix[0][0] / projectionMatrix[1][1], 1.) * .0056 * gl_Position.w;' : ''} }`, cut = 'float d = abs(fract(vB) - .5) * 2. / max(1. - vG * .72, .05); if (vG > .02 && d > 1. || vG > .995) discard;';
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms, side: THREE.DoubleSide, transparent: true, depthWrite: true, vertexShader: vert(false),
    fragmentShader: `uniform vec3 uC1, uC2, uC3; uniform float uBeat; varying vec3 vN, vV; varying float vG, vB; float st(float e, float x){ float w = fwidth(x) * .75 + 1e-5; return smoothstep(e - w, e + w, x); }
      void main(){ ${cut} vec3 n = normalize(vN); float rim = 1. - abs(dot(n, normalize(vV))), l = n.y * .6 + n.x * -.3 + .5; vec3 c = mix(mix(uC1, uC2, .45 + .4 * uBeat), uC2, st(.46, l)); c = mix(c, vec3(1.), st(.74, l) * .9); c = mix(c, uC1 * 1.1, st(.72, rim) * .7); if (vG > .02) c = mix(c, uC3, st(.8, d) * .85); gl_FragColor = vec4(c, 1.);
      #include <colorspace_fragment>
      }` })), ink = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms, side: THREE.BackSide, vertexShader: vert(true), fragmentShader: `uniform vec3 uC3; varying float vG, vB; void main(){ ${cut} gl_FragColor = vec4(uC3 * .45, 1.);
      #include <colorspace_fragment>
      }` })); ink.userData.isOutline = true; ink.frustumCulled = false; m.add(ink);
  m.renderOrder = 18; return m;
};
/** A curved piece of the bell's wall, for when it bursts. */
function shardGeo() {
  const P = [], ix = [], C = [[-.5, -.42], [-.12, -.62], [.42, -.4], [.56, .1], [.18, .6], [-.34, .44], [-.62, .02]], put = (x, y, r) => P.push(Math.sin(x * .9) * r, y * .9, Math.cos(x * .9) * r - .62); put(0, 0, .66); for (const [x, y] of C) put(x, y, .66); put(0, 0, .6); for (const [x, y] of C) put(x, y, .6); const n = C.length;
  for (let i = 0; i < n; i++) { const a = 1 + i, b = 1 + (i + 1) % n, k = n + 1; ix.push(0, a, b, k, k + b, k + a, a, k + a, b, b, k + a, k + b); } let g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(ix); g = g.toNonIndexed(); g.computeVertexNormals(); const p = g.attributes.position, uv = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { uv[i * 2] = p.getX(i) + .5; uv[i * 2 + 1] = p.getY(i) + .5; } g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); return g;
}

// ---------------------------------------------------------------- where things are in the picture
const F = v(0, 0, 0), R = v(0, 0, 0), U = v(0, 0, 0), E = v(0, 0, 0), _a = v(0, 0, 0), _b = v(0, 0, 0), _z = v(0, 0, 0), _q = new THREE.Quaternion(), _r = new THREE.Quaternion(), _m = new THREE.Matrix4(), _s = v(1, 1, 1), _e = new THREE.Euler(0, 0, 0, 'YXZ'); let tv = .4, th = .4;
function lens(cam) { const e = cam.matrixWorld.elements; R.set(e[0], e[1], e[2]); U.set(e[4], e[5], e[6]); F.set(-e[8], -e[9], -e[10]); E.set(e[12], e[13], e[14]); tv = Math.tan(cam.fov * PI / 360) / (cam.zoom || 1); th = tv * cam.aspect; }
/** at: x, y of the picture (-1..1), size of one bell in half picture heights, metres from the lens. */
const point = (at, out) => out.copy(E).addScaledVector(F, at.d).addScaledVector(R, at.x * at.d * th).addScaledVector(U, at.y * at.d * tv);
const seen = (q, size, out) => { _a.subVectors(q, E); const d = Math.max(.2, _a.dot(F)); out.x = _a.dot(R) / (d * th); out.y = _a.dot(U) / (d * tv); out.d = d; out.s = size / (d * tv); return out; };
const blend = (a, b, k, out) => { out.x = lerp(a.x, b.x, k); out.y = lerp(a.y, b.y, k); out.d = a.d * Math.pow(b.d / a.d, k); out.s = a.s * Math.pow(b.s / a.s, k); return out; };
const NEAR = .62, TILT = -.4, HAND = (asp) => ({ x: asp < .95 ? -.5 : -.56, y: -.42, s: asp < .95 ? .3 : .36, d: NEAR }), KEEP = (asp) => { const s = Math.min(.68, 1.12 * asp); return { x: 0, y: asp < .95 ? .76 - 1.5 * s : -.36, s, d: NEAR }; };

/** A bell taken from the pool, with everything that can be done to it. */
class Held {
  constructor(c, kind, cord = false) {
    this.c = c; this.kind = BELLS[kind] ? kind : 'chime'; const B = this.B = BELLS[this.kind], m = this.m = c.take('solid:bell_' + this.kind), u = this.u = m.material.uniforms, w = m.children[0].material.uniforms, sh = c.fx.shared; u.uNoise = sh.uNoise; u.uMap = sh.uMap; u.uT = w.uT = sh.uT; this.T = B.c.map((h) => new THREE.Color(h));
    for (const k of ['uSwing', 'uSway', 'uWake', 'uLit', 'uCrack', 'uGlow', 'uSoul', 'uGone']) u[k].value = 0; u.uCord.value = cord ? 1 : 0; u.uDim.value = lerp(1, .66, clamp(c.fx.G.world?.dark ?? 0)); u.uC1.value.copy(this.T[0]); u.uC2.value.copy(this.T[1]); u.uC3.value.copy(this.T[2]); this.q = new THREE.Quaternion(); this.at = v(0, 0, 0); this.lag = 0;
  }
  /** pos: middle of the mouth. rock: radians about the yoke, in the plane of the picture. face: 0 upright and turned to the lens, 1 square to the lens and tipped so that you look up into it. */
  put(pos, size, rock, face, dt = 0, tilt = TILT) {
    const m = this.m; _a.subVectors(E, pos); _q.setFromEuler(_e.set(0, Math.atan2(_a.x, _a.z), 0)); if (face > 0) { _m.makeBasis(R, U, _z.copy(F).negate()); _r.setFromRotationMatrix(_m); _q.slerp(_r, face); } _q.multiply(_r.setFromEuler(_e.set(tilt * face, 0, 0)));
    // it turns about the yoke, not about its lip
    m.position.copy(pos).addScaledVector(_a.set(Math.sin(rock) * 1.2, 1.2 - Math.cos(rock) * 1.2, 0).applyQuaternion(_q), size); _q.multiply(_r.setFromEuler(_e.set(0, 0, rock))); this.q.copy(_q); m.quaternion.copy(_q); m.scale.setScalar(Math.max(.001, size)); this.size = size; this.lag += (rock - this.lag) * Math.min(1, dt * 7); this.u.uSway.value = clamp((this.lag - rock) * 1.4, -.5, .5);
  }
  /** A place given in bells, as a point in the world. */
  spot(x, y, z, out) { return out.set(x, y, z).multiplyScalar(this.size).applyQuaternion(this.m.quaternion).add(this.m.position); }
  dye(tones, k) { for (const [i, n] of ['uC1', 'uC2', 'uC3'].entries()) this.u[n].value.copy(this.T[i]).lerp(_c.set(tones[i]), k); }
}
const _c = new THREE.Color(), DRIP = { s: S.drop, d: [0, -1, 0], cone: .02, v: [0, .1], g: 7, life: [.5, .6], sz: .09, c: 0xbfe6ff, rot: PI, rv: 0 }, GLINT = { s: S.spark, life: [.25, .45], sz: [.24, .5], grow: .3, c: 0xffffff, c2: 0xffe27a, add: .7, rot: 0 };
/** What each bell does by itself: the deep one drips, the desert one catches the sun, stormglass spits. */
function habit(h, dt) { const p = h.c.p, k = h.kind; h.next = (h.next ?? .4) - dt; if (h.next > 0 || h.size < .02) return; const rnd = h.c.rnd, a = (rnd() - .5) * 2.2; if (k === 'deepchime') { h.next = .7; h.spot(Math.sin(a) * .66, -.03, Math.cos(a) * .66, _b); p.emit(2, _b.x, _b.y, _b.z, DRIP, h.size); } else { h.next = k === 'noonchime' ? .22 : .75; const y = k === 'noonchime' ? .1 + rnd() * .7 : .05 + rnd() * .3; h.spot(Math.sin(a) * .62, y, Math.cos(a) * .62, _b); p.emit(2, _b.x, _b.y, _b.z, GLINT, h.size); } }

// ---------------------------------------------------------------- the ringing game
/** What the interface may do with the bell in the picture. `on` stays true for as long as it is there. */
export const ringing = (kind, h) => (c) => {
  const fx = c.fx, b = new Held(c, kind, true), at = { x: 0, y: 1.4, s: .4, d: NEAR }, goal = { x: 0, y: .1, s: .4 }, foe = () => fx.G.battles?.models?.foe; let rock = 0, clap = 0, wake = .12, lit = 0, aim = [.12, 0], glow = 0, shut = 0, age = 0, hand = null, dull = 0;
  Object.assign(h, {
    on: true, bell: b, at, get wake() { return aim[0]; }, get lit() { return aim[1]; },
    /** Middle of the bell in the picture (-1..1) and its size in half picture heights. */
    place(x, y, s) { goal.x = x; goal.y = y; goal.s = s; }, pose(r, k) { rock = r; clap = k * REACH; },
    strike(q, i) { if (!h.on) return; const F0 = c.A.feet, good = q > .4; if (good) { aim = [Math.min(1, aim[0] + .2 + q * .1), Math.min(1, (i + 1) / 3)]; glow = .35 + q * .65; const m = foe(), z = c.A.s, from = _a.copy(E).lerp(F0, .35).setY(F0.y); const wave = v(from.x, F0.y, from.z), far = Math.hypot(F0.x - from.x, F0.z - from.z); fx.act({ from: wave, to: wave }, (w) => { w.decal('ring', wave, (far + 2.2 * z + 1.5) * 2, b.B.c, [.03, .09, 5, i * 3.1], 0, .75, (d, k, u) => { u.uK.value = eOut(k); }); w.end(.75); }); if (m && q > .6) m.flash?.(b.B.c[0], .12); b.spot(i % 2 ? -.52 : .52, .02, .2, _b); c.p.emit(12, _b.x, _b.y, _b.z, { s: [S.spark, S.arc, S.mote], r: .05, v: [1.6, 4.2], drag: 2.4, life: [.25, .55], sz: [.12, .3], c: b.B.c[1], c2: b.B.c[0], add: .4 }, b.size); if (q > .8) c.p.emit(5, _b.x, _b.y, _b.z, { s: RUNE, r: .3, d: [0, 1, 0], cone: .5, v: [.8, 1.8], drag: 1, life: [.5, .8], sz: [.18, .28], c: b.B.c[1], c2: b.B.c[0], rot: [-.3, .3] }, b.size); }
      else { dull = 1; glow = 0; aim[0] = Math.max(.05, aim[0] - .1); b.spot(0, .02, .3, _b); c.p.emit(4, _b.x, _b.y, _b.z, { s: S.puff, r: .3, d: [0, -1, 0], cone: .5, v: [.3, .9], life: [.3, .5], sz: [.14, .26], grow: 1.6, bite: 1, c: 0x7c8a92, ink: .5 }, b.size); } },
    /** Over: the bell goes back into the hand and waits there until it is thrown. */
    lay() { hand = 0; }, off() { h.on = false; if (fx.inHand === h) fx.inHand = null; c.kill(); },
  }); fx.inHand = h; const end = c.kill; c.kill = function () { h.on = false; if (fx.inHand === h) fx.inHand = null; end.call(this); };
  c.tw(0, 1e5, (k, dt) => {
    lens(fx.G.camera); age += dt; const name = fx.G.battles?.director?.shot?.name; if (hand !== null) { hand += dt; b.u.uCord.value = 0; if (hand > 9 || name && name !== 'ringing' && name !== 'chime') return h.off(); } const drop = eBack(clamp(age / .42)), H = HAND(fx.G.camera.aspect), g = hand === null ? 0 : eIO(clamp(hand / .4));
    at.s = lerp(goal.s, H.s, g); at.x = lerp(goal.x, H.x, g); at.y = lerp(goal.y - at.s * .5 + (1 - drop) * 1.7, H.y - at.s * .5, g) + Math.sin(g * PI) * .1; at.d = NEAR; glow *= Math.exp(-dt * 4.2); dull *= Math.exp(-dt * 5); wake += (aim[0] - wake) * Math.min(1, dt * 7); lit += (aim[1] - lit) * Math.min(1, dt * 4.5);
    const r = hand === null ? rock + Math.sin(age * 5) * .22 * Math.exp(-age * 4) : Math.sin(age * 2.2) * .07 - .16 * g, u = b.u; b.put(point(at, _b), at.s * NEAR * tv, r, 1, dt); u.uSwing.value = hand === null ? clap - r * .2 : clap * (1 - g) + Math.sin(age * 2.2 - .6) * .1; u.uWake.value = clamp(wake * (1 - dull * .7) + glow * .35); u.uLit.value = lit * (1 - dull * .6); u.uGlow.value = glow; if (hand === null) habit(b, dt);
    const dim = Math.min(1, age * 2.5) * (hand === null ? 1 : 1 - g); if (dim > 0) { fx.darken(.46 * dim, 0x33405e); const m = foe(); if (m) fx.pocket(_b.copy(m.root.position).setY(m.root.position.y + m.height * .5), .62, .8); }
  }); c.end(1e5);
};

// ---------------------------------------------------------------- the answer
export const chime = (rings, caught, omen, { kind = 'chime', aspect = 'glass' } = {}) => (c) => {
  const { A, p } = c, fx = c.fx, cam = fx.G.camera, W = fx.G.world, Ft = A.feet, B = BELLS[kind] || BELLS.chime, T = B.c, own = TONE[aspect] || TONE.glass, hg = hang(A.h, A.r), z = hg.z, none = rings < 1, tEnd = T0 + Math.max(1, rings) * GAP, was = fx.inHand?.on ? fx.inHand : null;
  let sz = hg.sz, up = hg.up; if (W?.raycastCamera) { const lo = v(Ft.x, Ft.y + A.h * .8, Ft.z), hi = v(Ft.x, Ft.y + hg.top + .15, Ft.z), want = lo.distanceTo(hi), got = W.raycastCamera(lo, hi); if (got < want - .02) { const k = clamp(got / want, .4, 1); sz *= Math.max(.6, k); up = Math.max(A.h + .12 * z, A.h * .8 + got - .15 - 1.5 * sz); } } // a low roof: smaller, and closer over its head
  const home = v(Ft.x, Ft.y + up, Ft.z), b = new Held(c, kind), from = was ? { ...was.at } : { ...HAND(cam.aspect), y: HAND(cam.aspect).y - .3 }, wake0 = was ? was.wake : .15, lit0 = was ? was.lit : 0; was?.off(); c.cam(0, 'chime'); fx.mood(T[2], tEnd + (caught ? 1 : .8), .62);
  const at = {}, there = {}, st = { in: 0, soul: null, fit: .3, gone: false, yaw: omen?.root.rotation.y || 0, hid: false }, tail = caught ? 4.2 : 1.5, last = (t) => (none || t < T0 ? 9 : t - T0 - Math.min(rings - 1, Math.floor((t - T0) / GAP)) * GAP);
  /** The omen comes back into the picture however this ends: sworn is the only way to stay away. */
  const show = (on) => { if (omen && st.hid === on) { omen.root.visible = on; st.hid = !on; } }, back = c._home; let won = false; c._home = function () { if (!won) show(true); back.call(this); };

  // ---- the bell itself, from the hand to the end
  c.tw(0, tEnd + tail, (k, dt) => {
    lens(cam); const t = c.t, u = b.u, fly = clamp(t / .44), g = eIO(fly), since = last(t), pulse = Math.exp(-since * 3.4), over = t - tEnd; seen(home, sz, there); let rock = 0, face = 1 - g, clap = 0;
    if (st.gone) return broken(over, dt); blend(from, there, g, at); if (fly < 1) at.y += Math.sin(fly * PI) * .34;
    // a slow swing that meets the lip at every ring, and one that never gets there when nobody listens
    const ph = Math.cos((t - T0) / GAP * PI), tired = t > tEnd - (caught ? 0 : .001) ? Math.exp(-over * 3) : 1; clap = REACH * ph * (none ? .42 : clamp((t - .35) / .6)) * (t > T0 + (rings - 1) * GAP + .1 && !none ? .86 : 1) * tired;
    if (t < .44) { rock = Math.sin(fly * PI) * -.42; clap = Math.sin(t * 16) * .3; } else { const n = Math.min(Math.max(0, rings - 1), Math.max(0, Math.floor((t - T0) / GAP))), side = n % 2 ? -1 : 1; rock = Math.sin((t - .44) * 9) * .16 * Math.exp(-(t - .44) * 4) + (since < 5 ? Math.sin(since * 12) * .3 * side * Math.exp(-since * 2.7) : 0) + (none ? Math.sin(t * 3) * .05 : 0); }
    let wake = lerp(wake0, .22, g) + (none ? 0 : st.in * .16 + pulse * .55), lit = Math.max(lit0 * (1 - g), 0), glow = pulse * .55, crack = 0; if (!none && t > T0 - .05) lit = Math.min(1, (Math.min(rings, (t - T0) / GAP + .35)) * .27);
    if (none) wake *= 1 - clamp((t - .9) / .6) * .9;
    if (caught && over > -.02) { lit = 1; glow = Math.max(glow, Math.exp(-Math.max(0, over) * 4) * .9); wake = .55 + .12 * Math.sin(over * 5); const q = eIO(clamp(over / .4)); b.dye(own, q); if (st.soul) for (const [i, n] of ['uC1', 'uC2', 'uC3'].entries()) st.soul.material.uniforms[n].value.copy(b.T[i]).lerp(_c.set(own[i]), q); }
    if (!caught && over > -.46) { const q = clamp((over + .46) / .46); crack = Math.pow(q, 1.4); rock += Math.sin(t * 61) * .035 * q + Math.sin(t * 47) * .02 * q; wake = lerp(wake, none ? .1 : .95, q); glow = Math.max(glow, none ? 0 : q * q * .6); }
    // sworn: it sinks out of the air to the hand in front of the lens, and stays while the words are said
    if (caught && over > .42) { const q = eIO(clamp((over - .42) / .55)); face = q; blend(there, KEEP(cam.aspect), q, at); at.y += Math.sin(q * PI) * .12; rock += Math.sin((over - .42) * 3.1) * .1 * Math.exp(-(over - .42) * .9); const name = fx.G.battles?.director?.shot?.name; if (over > 3.4 || over > 1.35 && name && name !== 'chime') st.bye = (st.bye || 0) + dt; if (st.bye) { at.y -= Math.pow(st.bye * 3.4, 2); if (st.bye > .5) return c.kill(); } }
    b.put(point(at, _b), at.s * at.d * tv, rock, face, dt, caught && over > 0 ? -.17 : TILT); u.uSwing.value = clap - rock * .35; u.uWake.value = clamp(wake); u.uLit.value = clamp(lit); u.uGlow.value = glow; u.uCrack.value = crack; u.uSoul.value = st.in; if (t > .5) habit(b, dt); fx.darken((none ? .2 : .34) * Math.min(1, t * 2.4) * (over > .3 ? Math.max(caught ? .55 : 0, 1 - (over - .3) * 2) : 1), 0x33405e); if (!(caught && over > .4)) fx.pocket(_b.copy(Ft).setY(Ft.y + A.h * .5), .8, .55);
    const s = st.soul; if (s && t > 1.4) { // the tiny shape in the glass keeps its own balance: it swings against the bell and leans on the wall when it is struck
      const lean = clamp(-rock * .75, -.16, .16), y = .345 + Math.sin(t * 3.2) * .012 + pulse * .04, q = eBack(clamp((t - 1.42) / .26)); b.spot(lean, y, .14, s.position); s.quaternion.copy(b.m.quaternion).multiply(_r.setFromEuler(_e.set(0, Math.sin(t * 1.7) * .4 - st.yaw, 0))); s.rotateZ(-rock * .5); s.scale.setScalar(Math.max(.001, b.size * st.fit * q)); s.material.uniforms.uBeat.value = Math.max(pulse, .3 + .3 * Math.sin(t * 7));
    }
  });

  // ---- light pours down round it: a second bell, made of light
  const H = Math.max(up, A.h * 1.15 + .2), wide = (A.r * 1.35 + .28 * z) / .62; c.shell('bell', 'ghost', Ft, T, [4 / Math.max(.8, z), .16, 0], .4, none ? tEnd - .1 : 1.62, (d, k, u) => { const t = c.t, dn = eOut(clamp((t - .4) / .32)), hit = Math.exp(-Math.abs(t - T0) * 7); d.scale.set(wide * (.35 + .65 * dn) * (1 + hit * .1), H / .95 * dn, wide * (.35 + .65 * dn) * (1 + hit * .1)); d.position.y = Ft.y + H * (1 - dn); u.uA.value = (none ? .38 + .2 * Math.sin(t * 31) * Math.sin(t * 17) : .62 + hit * .3) * Math.min(1, dn * 2) * (1 - clamp((k - .72) / .28)); u.uP.value.z = none ? clamp((k - .45) * 1.6) : clamp((k - .7) / .3); });
  c.decal('pool', Ft, 3.4 * z, T, [.2, .35], .45, tEnd + .3, (d, k, u) => { u.uA.value = Math.min(1, k * 8, (1 - k) * 6) * (none ? .3 : .3 + .5 * Math.exp(-last(c.t) * 3)); }); c.every(.45, none ? 1.2 : 1.6, 34, () => p.emit(1, home.x, home.y, home.z, { s: [S.streak, S.mote, S.streak], r: .34, flat: 1, to: v(Ft.x + (c.rnd() - .5) * A.r * 2, Ft.y + .1, Ft.z + (c.rnd() - .5) * A.r * 2), life: [.3, .5], sz: [.12, .26], str: .05, c: T[1], c2: T[0], add: .4, rot: 0 }, 1));

  // ---- it looks up, turns to glass-light from the feet, and is wound in
  if (omen) {
    const h = c.home(A), head = omen.bones?.head; c.at(.5, () => { const s = c.skin(A, 'white', [T[0], T[1], T[2]], 2); if (s) c.tw(.5, 1.05, () => { const t = c.t; s.u.uK.value = none ? .42 * Math.sin(clamp((t - .5) / .55) * PI) : clamp((t - .5) / .4); s.u.uP.value.x = omen.root.position.y; s.u.uP.value.z = .94; if (t >= 1.05) fx.unskin(fx.skins.get(omen), s.token); }); });
    c.tw(.4, none ? tEnd : .95, () => { const t = c.t, k = none ? .25 * Math.sin(clamp((t - .4) / 1.1) * PI) : eIO(clamp((t - .4) / .34)); omen.root.rotation.x = h.rx - .13 * k; if (head) head.rotation.x -= .42 * k; });
    if (!none) {
      c.at(.95, () => { const m = c.take('solid:soul'), u = m.material.uniforms; fx.snapshot(omen, m); u.uC1.value.set(T[0]); u.uC2.value.set(T[1]); u.uC3.value.set(T[2]); u.uWind.value = 0; u.uSize.value.set(A.h, up + .3 * sz, .36 * sz, 7.5); u.uBeat.value = 1; m.position.copy(omen.root.position); m.quaternion.identity(); m.scale.setScalar(1); st.soul = m; show(false); fx.cue('wind');
        // how small it has to be to stand in the glass
        const q = m.geometry.attributes.position, n = m.geometry.drawRange.count; let w = .1, y = .1; for (let i = 0; i < n; i += 3) { w = Math.max(w, Math.abs(q.getX(i)), Math.abs(q.getZ(i))); y = Math.max(y, q.getY(i)); } st.fit = Math.min(.33 / w, .43 / y); });
      c.tw(.95, 1.42, (k) => { if (st.soul) st.soul.material.uniforms.uWind.value = k < 1 ? Math.max(.002, eIO(k) * .4 + k * .6) : 0; st.in = eIO(clamp((k - .5) * 2)); if (k >= 1 && st.soul) st.soul.scale.setScalar(.001); });
      c.at(.8, () => { const r = c.take('rib:thread:6:30', [T[0], T[1], T[2]], [0, 0]); c.tw(.8, 1.66, (k) => { const go = eIO(clamp(k * 1.7)), end = eIO(clamp((k - .42) / .58)); for (let i = 0; i < 6; i++) { const ph = i * 1.0472 + c.t * 7; r.shape(i, (q, w) => { const y = lerp(Ft.y + .04, home.y + .3 * sz, w), a = ph + w * 7, R0 = lerp(A.r * 1.25 + .22 * z, .3 * sz, Math.pow(w, 1.4)) * (1 + .12 * Math.sin(w * 9 + i)); q.set(Ft.x + Math.cos(a) * R0, y, Ft.z + Math.sin(a) * R0); }, (w) => .03 * z * (1 - w * .4)); } r.commit(); r.material.uniforms.uP.value.set(end, go, 0, 0); if (k >= 1) c.drop(r); }); });
    }
  }

  // ---- the rings
  for (let i = 0; i < rings; i++) { const t = T0 + i * GAP; c.at(t, () => { fx.shake(.025, .15); fx.cue('ring', i); b.spot(i % 2 ? -.5 : .5, .03, .25, _b); p.emit(10, _b.x, _b.y, _b.z, { s: [S.arc, S.spark, S.mote], r: .1, v: [1.4, 3.4], drag: 2, life: [.3, .6], sz: [.16, .36], c: T[1], c2: T[0], add: .3 }, z); }); c.bill('sound', home.clone().setY(home.y + .4 * sz), (4.2 + i * .8) * z, T, [2, .15, .02, 0], t, t + .6, (d, k, u) => { u.uK.value = .3 + eOut(k) * .7; u.uA.value = .8 * (1 - k); }, -.7 * z); groundRing(c, t + .04, Ft, (5 + i * 1.4) * z, T, .6); }

  if (caught) {
    // ---- sworn: a seal closes round the lip, every letter burns, the glass takes the omen's own colour
    c.at(tEnd - .3, () => { fx.cue('seal'); const d = c.take('shell:cyl:light', [own[0], own[1], T[2]]); c.tw(tEnd - .3, tEnd + .5, (k) => { const q = eIn(clamp((c.t - tEnd + .3) / .3)), out = clamp((c.t - tEnd - .12) / .38), r = sz * lerp(1.5, .74, q); b.spot(0, 0, 0, d.position); d.position.y = lerp(Ft.y + .1, d.position.y, eIO(q)); d.quaternion.copy(b.m.quaternion); d.scale.set(r, .07 * sz * (1 - out * .8), r); d.material.uniforms.uP.value.set(0, 0, eIO(out), 0); if (k >= 1) c.drop(d); }); });
    c.at(tEnd, () => { won = true; fx.flash(own[1], .26, .2); fx.shake(.04, .25); fx.cue('caught'); const m = b.spot(0, .4, 0, v(0, 0, 0)); p.emit(26, m.x, m.y, m.z, { s: [S.spark, S.spark, ...RUNE], r: .5, edge: 1, v: [1.4, 4], drag: 1.7, g: .8, life: [.6, 1.3], sz: [.16, .34], c: [own[0], own[1], 0xffd98a], add: .35, rot: [-.3, .3] }, z); }); const m = home.clone().setY(home.y + .4 * sz);
    c.bill('burst', m, 3.2 * z, [0xffd27a, 0xfff6dc, 0xe0a24a], [19, 3, .42], tEnd, tEnd + .42, (d, k, u) => { u.uK.value = eOut(k); u.uA.value = .62 * (1 - k * .6); }, -1.1 * z); groundRing(c, tEnd + .02, Ft, 6.4 * z, own, .7);
    // the twelve waves, eleven tall and one small, where the omen stood
    c.decal('sigil', Ft, 4.2 * z, [0xffcf6a, 0xfffcec, 0x9a5a1c], [.12, 12, 6], tEnd - .06, tEnd + 1.15, (d, k, u) => { u.uK.value = clamp(k * 4); u.uA.value = 1 - clamp((k - .6) / .4); }); c.end(tEnd + 1.3);
  } else {
    // ---- broken free: it cracks, it leaks, it bursts, and the omen lands on its feet
    const bits = [], N = 12, floor = (x, zz) => fx.heightAt(x, zz, Ft.y); let sh = null, fr = null; c.at(tEnd - .44, () => { if (!none) fx.cue('crack'); }); c.every(tEnd - .4, tEnd, none ? 8 : 40, (k) => { const a = c.rnd() * 6.28; b.spot(Math.sin(a) * .5, .2 + c.rnd() * .5, Math.cos(a) * .5, _b); p.emit(1, _b.x, _b.y, _b.z, { s: [S.streak, S.spark], d: [Math.sin(a) * .6, .3, Math.cos(a) * .6], cone: .4, v: [1.5, 3.5], life: [.2, .35], sz: [.14, .3], str: .06, c: T[1], c2: T[0], add: .5 }, z); });
    c.at(tEnd, () => {
      fx.geos.get('bellshard') || fx.geos.set('bellshard', shardGeo()); st.gone = true; if (st.soul) { c.drop(st.soul); st.soul = null; } b.u.uGone.value = 1; b.u.uSwing.value = 0; b.u.uLit.value = 0; fx.shake(.12, .3); fx.hitStop(.05); fx.cue('escape'); sh = c.take(`shell:bellshard:glass:${N}`, kind === 'brasschime' ? [0xf0b040, 0xfff0c0, 0x8a4a14] : kind === 'deepchime' ? [0x3f8a78, 0xcfeee0, 0x0c2a26] : T); sh.material.uniforms.uP.value.set(.08, 0, 0, 0);
      for (let i = 0; i < N; i++) { const a = i / N * 6.283 * 2 + c.rnd() * .5, y = .12 + .7 * ((i * .618) % 1), q = b.spot(Math.sin(a) * .5, y, Math.cos(a) * .5, v(0, 0, 0)), pw = (none ? .55 : 1) * z; bits.push({ q, d: v(Math.sin(a), 0, Math.cos(a)).applyQuaternion(b.m.quaternion).multiplyScalar((1.8 + c.rnd() * 2.2) * pw).add(v(0, (1.2 + c.rnd() * 2.6) * pw, 0)), r: v(c.rnd() * 6, a, c.rnd() * 6), w: v((c.rnd() - .5) * 16, (c.rnd() - .5) * 10, (c.rnd() - .5) * 16), s: sz * (.34 + c.rnd() * .3) }); }
      { const s = c.rnd() < .5 ? -1 : 1; fr = { q: b.spot(0, .98, 0, v(0, 0, 0)), d: v(0, 0, 0).addScaledVector(R, s * (1.1 + A.r) * 1.7).addScaledVector(F, .9 * z).setY(0), y: 1.7 * z, a: 0, w: -s * 3.4, hop: 0 }; } const m = b.spot(0, .4, 0, v(0, 0, 0)); p.emit(none ? 12 : 26, m.x, m.y, m.z, { s: [S.shard, S.sliver], r: .4, v: [2, 6.5], g: 9, life: [.5, 1], sz: [.1, .28], c: [T[0], 0xffffff, T[2]], rv: [2, 9] }, z); if (!none) p.emit(12, m.x, m.y, m.z, { s: S.streak, v: [3, 7], drag: 2, life: [.2, .4], sz: [.2, .4], str: .06, c: T[1], c2: T[0], add: .4 }, z);
    });
    const broken = (o, dt) => {
      const fade = 1 - eIn(clamp((o - 1) / .45)); for (let i = 0; i < bits.length; i++) { const s = bits[i]; s.d.y -= 9.8 * dt; s.q.addScaledVector(s.d, dt); s.r.addScaledVector(s.w, dt); const g = floor(s.q.x, s.q.z) + .03 * z; if (s.q.y < g) { s.q.y = g; if (s.d.y < -.8) { s.d.multiplyScalar(.42); s.d.y *= -.8; s.w.multiplyScalar(.45); } else { s.d.set(0, 0, 0); s.w.set(0, 0, 0); s.r.x += (Math.round(s.r.x / PI) * PI + PI / 2 - s.r.x) * Math.min(1, dt * 12); s.r.z *= 1 - Math.min(1, dt * 8); } } _m.compose(s.q, _r.setFromEuler(_e.set(s.r.x, s.r.y, s.r.z)), _s.setScalar(Math.max(.001, s.s * fade))); sh.setMatrixAt(i, _m); } if (sh) sh.instanceMatrix.needsUpdate = true;
      // the crown, the band and the clapper come down in one piece
      if (fr) { fr.y -= 9.8 * dt; fr.q.y += fr.y * dt; fr.q.addScaledVector(fr.d, dt); fr.a += fr.w * dt; const g = floor(fr.q.x, fr.q.z) + .16 * sz; if (fr.q.y < g) { fr.q.y = g; fr.y = fr.y < -1 ? -fr.y * .3 : 0; fr.w *= .4; fr.d.multiplyScalar(.45); } if (fr.y === 0 || fr.hop++ > 40) fr.a += (Math.sign(fr.w || 1) * 1.45 - fr.a) * Math.min(1, dt * 10); b.m.quaternion.copy(b.q).multiply(_r.setFromEuler(_e.set(.2 * Math.min(1, o * 3), 0, fr.a))); b.m.scale.setScalar(Math.max(.001, sz * fade)); b.m.position.copy(_a.set(0, -.98 * sz * fade, 0).applyQuaternion(b.m.quaternion)).add(fr.q); b.u.uWake.value = Math.max(0, .5 - o); b.u.uGlow.value = 0; }
    };
    st.broken = broken; if (!none) c.bill('burst', home.clone().setY(home.y + .4 * sz), 2.7 * z, T, [17, 8, .3], tEnd, tEnd + .24, (d, k, u) => { u.uK.value = eOut(k); u.uA.value = .9 - k * .5; }, -.9 * z);
    if (omen && !none) {
      const h = c.home(A), land = tEnd + .3; c.at(tEnd, () => { show(true); omen.root.rotation.x = h.rx; const s = c.skin(A, 'white', [T[0], T[1], T[2]], 2); if (s) c.tw(tEnd, tEnd + .34, (k) => { s.u.uK.value = 1; s.u.uP.value.x = omen.root.position.y; s.u.uP.value.z = 1 - eIO(clamp((k - .3) / .7)); if (k >= 1) fx.unskin(fx.skins.get(omen), s.token); }); });
      c.tw(tEnd, tEnd + .84, () => { const o = c.t - tEnd, q = clamp(o / .3), r = omen.root, w = c.t - land, gr = .22 + .78 * eOut(clamp(q * 1.5)); r.position.set(h.p.x, lerp(home.y + .1 * sz, h.p.y, q * q), h.p.z); let sx = gr, sy = gr * (1 + .16 * Math.sin(q * PI)); if (w > 0) { const sq = Math.exp(-w * 9) * Math.cos(w * 21); sx = 1 + .2 * sq; sy = 1 - .3 * sq; const sk = clamp((w - .16) / .1) * (1 - clamp((w - .4) / .14)); r.rotation.y = h.r + Math.sin(w * 46) * .2 * sk; r.rotation.z = h.rz + Math.sin(w * 46 + 1) * .05 * sk; } r.scale.set(h.s.x * sx, h.s.y * sy, h.s.z * sx); });
      c.at(land, () => { const n = clamp(A.s, .7, 2.6); fx.cue('land'); fx.shake(.05 * n, .25); p.emit(11, Ft.x, Ft.y + .06, Ft.z, { s: S.puff, r: .3 + A.r, flat: 1, out: 1, v: [1.2, 2.6], up: [.1, .5], drag: 3.6, life: [.35, .7], sz: [.14 + .1 * n, .22 + .2 * n], grow: 1.5, bite: 1, c: 0xd9cbb0, rv: [0, 1] }, 1); }); groundRing(c, land, Ft, 4 * z, [0xe8dcc0, 0xffffff, 0x8a7a62], .4); c.every(land + .16, land + .46, 46, () => p.emit(1, Ft.x, Ft.y + A.h * .6, Ft.z, { s: [S.shard, S.spark, S.mote], r: A.r * .8, edge: 1, d: [0, .6, 0], cone: 1.2, v: [1.4, 3], g: 7, life: [.3, .6], sz: [.08, .18], c: T[1], c2: T[0], rv: [2, 7] }, 1));
    }
    c.end(tEnd + (none ? .6 : .85));
  }
  function broken(o, dt) { st.broken?.(o, dt); }
};
