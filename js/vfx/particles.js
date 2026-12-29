// Pooled GPU particles: one instanced draw call. The CPU only writes a particle once, when it is born; the vertex shader does the rest.
import * as THREE from 'three';
import { PREMULT } from './shaders.js';
import { COLS, ROWS } from './textures.js';

const STRIDE = 28;
const VERT = `
attribute vec4 aP, aV, aC, aD, aS, aR, aQ; uniform float uT; varying vec2 vA, vQ; varying vec4 vC; varying vec4 vX;
void main(){ float t = uT - aP.w - aQ.z, k = t / aV.w; if (t < 0. || k >= 1. || aV.w <= 0.) { gl_Position = vec4(2., 2., 2., 1.); return; }
  vec3 p, vel; if (aQ.y != 0.) { float an = aV.z + aQ.y * t, r = mix(aV.x, aR.w, k); vec2 cs = vec2(cos(an), sin(an)); p = aP.xyz + vec3(cs.x * r, aV.y * t, cs.y * r); vel = vec3(-cs.y * r * aQ.y, aV.y, cs.x * r * aQ.y); }
  else { float d = aR.w, e = d > .001 ? (1. - exp(-d * t)) / d : t; p = aP.xyz + aV.xyz * e; p.y -= .5 * aR.z * t * t; vel = aV.xyz * exp(-d * t); vel.y -= aR.z * t; }
  float s = mix(aS.x, aS.y, k) * smoothstep(0., .07, k); vec4 mv = viewMatrix * vec4(p, 1.); vec2 q = position.xy;
  if (aQ.x > 0.) { vec3 vv = mat3(viewMatrix) * vel; float l = length(vv.xy); vec2 dir = vv.xy / max(l, .001); q = dir * q.y * s * (1. + aQ.x * l) + vec2(dir.y, -dir.x) * q.x * s; }
  else { float an = aR.x + aR.y * t, ca = cos(an), sa = sin(an); if (mod(aQ.w, 2.) > .5) q.x *= .25 + .75 * abs(cos(t * (3. + aS.w * 3.) + aS.w * 6.)); q = vec2(ca * q.x - sa * q.y, sa * q.x + ca * q.y) * s; }
  mv.xy += q; vQ = uv - .5; vA = (vec2(mod(aS.z, ${COLS}.), floor(aS.z / ${COLS}.)) + vec2(uv.x, 1. - uv.y) * .96 + .02) / vec2(${COLS}., ${ROWS}.);
  vC = vec4(mix(aC.rgb, aD.rgb, smoothstep(.1, .9, k)), aC.a); vX = vec4(k, aD.a, aS.w, step(1.5, aQ.w)); gl_Position = projectionMatrix * mv; }`;
const FRAG = `
precision highp float; uniform sampler2D uMap; varying vec2 vA, vQ; varying vec4 vC; varying vec4 vX;
void main(){ vec4 m = texture2D(uMap, vA); float a = m.r; vec3 col = mix(vC.rgb, mix(vC.rgb, vec3(1.), .78), m.g * step(0., vX.y)); col = mix(col, vC.rgb * .16 + vec3(.004, .006, .012), m.b * vX.y);
  if (vX.w > .5) { float k = smoothstep(.3, 1., vX.x); vec2 o = vQ - vec2(cos(vX.z * 6.3), sin(vX.z * 6.3)) * .34; float e = length(o) - k * .92; a *= smoothstep(-.02, .02, e); col = mix(col, vC.rgb * .16, (1. - smoothstep(.02, .05, e)) * step(.02, k) * vX.y); }
  else a *= 1. - smoothstep(.78, 1., vX.x); if (a < .01) discard; gl_FragColor = vec4(col, 1.);
  #include <colorspace_fragment>
  gl_FragColor = vec4(gl_FragColor.rgb * a, a * (1. - vC.a)); }`;

const cols = new Map(), tmpC = new THREE.Color();
const lin = (hex) => { let c = cols.get(hex); if (!c) { tmpC.set(hex); cols.set(hex, c = [tmpC.r, tmpC.g, tmpC.b]); } return c; };
const pick = (v, d, rnd) => (v === undefined ? d : typeof v === 'number' ? v : v[0] + (v[1] - v[0]) * rnd());

export class Particles {
  constructor(max, shared, rnd) {
    this.max = max; this.rnd = rnd; this.scale = 1; this.cursor = 0; this.lo = Infinity; this.hi = -1; this.time = shared.uT; this.lastEnd = -1; this.soaked = new WeakMap(); this.wet = false; /* under water: see soak() */
    const g = new THREE.InstancedBufferGeometry(), q = new THREE.PlaneGeometry(1, 1); g.index = q.index; g.setAttribute('position', q.attributes.position); g.setAttribute('uv', q.attributes.uv);
    this.data = new Float32Array(max * STRIDE); this.buf = new THREE.InstancedInterleavedBuffer(this.data, STRIDE, 1); this.buf.setUsage(THREE.DynamicDrawUsage);
    ['aP', 'aV', 'aC', 'aD', 'aS', 'aR', 'aQ'].forEach((n, i) => g.setAttribute(n, new THREE.InterleavedBufferAttribute(this.buf, 4, i * 4)));
    g.instanceCount = 0; this.high = 0;
    this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: shared, ...PREMULT })); this.mesh.frustumCulled = false; this.mesh.renderOrder = 40;
  }
  /**
   * n particles around (x,y,z). o: s shape or [shapes] | r spawn radius | flat (disc spawn) | d [x,y,z] direction, cone 0..1 spread | v speed | sz size, grow end-size factor | life | c, c2 colours |
   * add 0..1 additive | ink 0..1, below 0 no bright heart either | g gravity | drag | str velocity stretch | rot, rv | flut (petal flip) | bite (smoke dissolve) | delay | to [x,y,z] fly to a point over life | orbit {r0,r1,w,h,vy}
   */
  emit(n, x, y, z, o, k = 1) {
    if (this.wet && !o.own && !o.to && !o.orbit) o = this.soak(o); n *= this.scale; n = Math.floor(n) + (this.rnd() < n % 1 ? 1 : 0); const R = this.rnd, A = this.data;
    for (let i = 0; i < n; i++) {
      const id = this.cursor; this.cursor = (id + 1) % this.max; if (id < this.lo) this.lo = id; if (id > this.hi) this.hi = id; if (id >= this.high) { this.high = id + 1; this.mesh.geometry.instanceCount = this.high; }
      const p = id * STRIDE, life = pick(o.life, .6, R), delay = pick(o.delay, 0, R); let vx = 0, vy = 0, vz = 0, px = x, py = y, pz = z;
      if (o.orbit) { const b = o.orbit; vx = pick(b.r0, 1, R) * k; vy = pick(b.vy, 0, R) * k; vz = R() * 6.283; py += pick(b.h, 0, R) * k; } else {
        let ux = R() * 2 - 1, uy = R() * 2 - 1, uz = R() * 2 - 1; const l = Math.hypot(ux, uy, uz) || 1; ux /= l; uy /= l; uz /= l;
        if (o.r) { const q = o.r * k * (o.edge ? 1 : Math.cbrt(R())); if (o.flat) { const m = Math.hypot(ux, uz) || 1; px += ux / m * q; pz += uz / m * q; } else { px += ux * q; py += uy * q; pz += uz * q; } }
        if (o.box) { px += (R() - .5) * o.box[0]; py += (R() - .5) * o.box[1]; pz += (R() - .5) * o.box[2]; }
        const v = pick(o.v, 0, R) * k;
        if (o.to) { vx = (o.to.x - px) / life; vy = (o.to.y - py) / life; vz = (o.to.z - pz) / life; } else if (o.out) { const m = o.flat ? Math.hypot(ux, uz) || 1 : 1; vx = ux / m * v; vy = (o.flat ? pick(o.up, 0, R) * k : uy * v); vz = uz / m * v; } else if (o.d) { const c = o.cone ?? .3, dx = o.d.x ?? o.d[0], dy = o.d.y ?? o.d[1], dz = o.d.z ?? o.d[2]; vx = (dx + ux * c) * v; vy = (dy + uy * c) * v; vz = (dz + uz * c) * v; } else { vx = ux * v; vy = uy * v; vz = uz * v; }
      }
      A[p] = px; A[p + 1] = py; A[p + 2] = pz; A[p + 3] = this.time.value; A[p + 4] = vx; A[p + 5] = vy; A[p + 6] = vz; A[p + 7] = life;
      const c = lin(Array.isArray(o.c) ? o.c[(R() * o.c.length) | 0] : o.c ?? 0xffffff), c2 = o.c2 === undefined ? c : lin(o.c2); A[p + 8] = c[0]; A[p + 9] = c[1]; A[p + 10] = c[2]; A[p + 11] = o.add || 0; A[p + 12] = c2[0]; A[p + 13] = c2[1]; A[p + 14] = c2[2]; A[p + 15] = o.ink ?? 1;
      const s = pick(o.sz, .15, R) * k; A[p + 16] = s; A[p + 17] = s * (o.grow ?? 1); A[p + 18] = Array.isArray(o.s) ? o.s[(R() * o.s.length) | 0] : o.s || 0; A[p + 19] = R();
      A[p + 20] = o.rot === undefined ? R() * 6.283 : pick(o.rot, 0, R); A[p + 21] = pick(o.rv, 0, R) * (R() < .5 ? -1 : 1); A[p + 22] = (o.g || 0) * k; A[p + 23] = o.orbit ? pick(o.orbit.r1, 1, R) * k : o.drag || 0;
      A[p + 24] = o.str || 0; A[p + 25] = o.orbit ? pick(o.orbit.w, 2, R) : 0; A[p + 26] = delay; A[p + 27] = (o.flut ? 1 : 0) + (o.bite ? 2 : 0); const end = this.time.value + life + delay; if (end > this.lastEnd) this.lastEnd = end;
    }
  }
  /** The same recipe under water: it slows down, hangs there longer, and drops and part of the dust are bubbles. `own` on a recipe: it knows that already. */
  soak(o) {
    let w = this.soaked.get(o); if (w) return w; const s = Array.isArray(o.s) ? o.s : [o.s || 0], more = (q, f) => (q === undefined ? undefined : typeof q === 'number' ? q * f : [q[0] * f, q[1] * f]), dusty = s.includes(7) && o.bite;
    w = { ...o, s: [...s.map((q) => (q === 4 ? 13 : q)), ...s.map((q) => (q === 4 ? 13 : q)), ...(dusty ? s.map(() => 13) : [])], g: (o.g || 0) * .3, drag: (o.drag || 0) + .8, life: more(o.life ?? .6, 1.35) }; this.soaked.set(o, w); return w;
  }
  flush() {
    this.mesh.visible = this.time.value < this.lastEnd;
    if (this.hi < 0) return; const old = this.buf.updateRanges; let a = this.lo * STRIDE, b = (this.hi + 1) * STRIDE; for (const r of old) { a = Math.min(a, r.start); b = Math.max(b, r.start + r.count); } /* not uploaded yet: grow it, never drop it */ this.buf.clearUpdateRanges(); this.buf.addUpdateRange(a, b - a); this.buf.needsUpdate = true; this.lo = Infinity; this.hi = -1;
  }
  clear() { this.data.fill(0); this.cursor = 0; this.high = 0; this.mesh.geometry.instanceCount = 0; this.lo = 0; this.hi = this.max - 1; this.lastEnd = -1; }
  dispose() { this.mesh.geometry.dispose(); this.mesh.material.dispose(); this.mesh.removeFromParent(); }
}
