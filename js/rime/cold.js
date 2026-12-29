// What the Cold Store is made of: one material for all of it, with its own light. No sun gets in here: every corner of every mesh carries how much lamplight reaches it, worked out once when the hall is built, and the shader cuts that into hard steps.
// The only thing it takes from the sky's lamp is where people's shadows fall.
import * as THREE from 'three';
import { Batch, Lines, geo, clamp } from '../world/util.js';

/** Paint ids, in the colour's alpha: ice sawn into blocks; wood; the wall behind the jars, which has their light on it; sawdust; metal; snow and rime; 1 plain. */
export const BLOCKS = 0.15, WOOD = 0.35, BEHIND = 0.5, DUST = 0.65, METAL = 0.8, RIME = 0.9, PLAIN = 1;
/** Jars stand so far apart, and shelves so far above each other. The wall behind them reckons with the same numbers. */
export const STEP = 0.36, RISE = 0.64;
export const HUES = [0xffb648, 0x6fe0d0, 0xff7d6a, 0x9fd1ff, 0xc79bff, 0xffe28a, 0x8fe08a, 0xff9ed0];
const v3 = (c) => { const q = new THREE.Color(c); return `vec3(${q.r.toFixed(3)}, ${q.g.toFixed(3)}, ${q.b.toFixed(3)})`; };
/** The same jar colour in both shaders: s is a number from 0 to 1. */
export const HUE_GLSL = `vec3 jarHue(float s) { float k = floor(s * 7.999); return ${HUES.slice(0, 7).map((c, i) => `k < ${i}.5 ? ${v3(c)} : `).join('')}${v3(HUES[7])}; }
  float h21(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }`;

const PAINT = `
  vec3 an = abs(vNw), q = diffuseColor.rgb, gl = vec3(0.), V = normalize(cameraPosition - vP); float id = vColor.a, fl = length(vNw.xz), vd = length(vViewPosition), near = smoothstep(38., 10., vd); vec2 al = fl > .02 ? vec2(-vNw.z, vNw.x) / fl : vec2(1., 0.), s2 = vec2(dot(vP.xz, al), vP.y), pv = vec2(dot(V.xz, al), V.y); if (an.y > .62) { s2 = vP.xz; pv = V.xz; }
  vec4 b = texture2D(uNoise, s2 * .10); float gloss = 0.;
  if (id < .25) { vec2 S = vec2(2.6, 1.3), k = s2 / S; float row = floor(k.y); k.x += .5 * mod(row, 2.) + .13 * sin(row * 5.1); vec2 i2 = vec2(floor(k.x), row), f = (.5 - abs(fract(k) - .5)) * S; float r = h21(i2), e = min(f.x, f.y), pw = .008 + vd * .0013;
    float deep = texture2D(uNoise, (s2 - pv * 1.6) * .085 + r).g, vein = smoothstep(.026, .0, abs(texture2D(uNoise, (s2 - pv * .8) * .055 + r * .3).r - .5)), hz = smoothstep(.62, .0, e + .5 * (b.r - .5));
    q = mix(vec3(.030, .150, .400), vec3(.130, .430, .700), smoothstep(.36, .62, deep) * .75 + .25 * r); q = mix(q, vec3(.34, .74, .92), vein * .55 * near + hz * .26); q = mix(q, vec3(.015, .070, .200), smoothstep(pw + .010, pw, e) * (.25 + .45 * near)); q = mix(q, vec3(.62, .90, 1.), smoothstep(.050, .036, abs(e - .055)) * .34 * near); q *= vColor.rgb / vec3(.160, .456, .716) * .5 + .5;
    gl = q * vec3(.10, .16, .20); gloss = .5; }
  else if (id < .42) { float al2 = an.y > .62 ? vP.x : vP.y, g = texture2D(uNoise, vec2(s2.x * .5, al2 * .05) + b.rg * .04).r; g = mix(g, texture2D(uNoise, vec2(s2.x * .06, s2.y * .9)).g, .6); q *= mix(.72, 1.18, smoothstep(.38, .62, g)); }
  else if (id < .58) { vec2 k = vec2(s2.x / ${STEP}, (vP.y - ${8 + 0.18}) / ${RISE}), i2 = floor(k), f = fract(k) - vec2(.5, .34); float r = h21(i2), on = step(.10, fract(r * 7.7)); float d = length(f * vec2(.8, 1.)); gl = jarHue(fract(r * 3.3)) * on * (.30 * smoothstep(.62, .05, d)) * (.8 + .2 * sin(uTime * (.5 + r) + r * 40.)); q *= .8 + .3 * b.r; }
  else if (id < .72) { float n = texture2D(uNoise, vP.xz * .9).r, m = texture2D(uNoise, vP.zx * 2.3 + .3).g; q *= mix(.80, 1.10, smoothstep(.36, .62, n)); q = mix(q, vec3(.80, .56, .28), smoothstep(.60, .64, m) * .4 * near); q = mix(q, q * .55, smoothstep(.62, .66, texture2D(uNoise, vP.xz * 1.7 + .6).b) * .5 * near); }
  else if (id < .85) { gloss = 1.; q *= .92 + .16 * b.g; }
  else if (id < .95) { q *= mix(vec3(.80, .88, 1.), vec3(1.05), smoothstep(.36, .60, b.g)); gl = q * .10; gloss = .15; }
  else q *= .93 + .14 * smoothstep(.36, .64, b.g);
  float L = clamp(vLit, 0., 1.3) * 4. + (b.b - .5) * .5; L = (floor(L) + smoothstep(.30, .70, fract(L))) / 4.; float sh = mix(.52, 1., getShadowMask());
  vec3 hw = reflect(-V, normalize(vNw)); float Fr = pow(1. - max(dot(V, normalize(vNw)), 0.), 3.), band = smoothstep(.50, .56, fract(hw.y * 1.4 + hw.x * .5 + .2)) * smoothstep(.98, .90, fract(hw.y * 1.4 + hw.x * .5 + .2));
  vec3 amb = mix(vec3(.050, .085, .20), vec3(.13, .21, .40), vNw.y * .5 + .5), warm = vec3(1.05, .60, .25) * L; if (id < .25) warm = vec3(.62, .50, .36) * L;
  gl += gloss * (Fr * vec3(.20, .36, .55) + step(.72, id) * step(id, .85) * band * q * vec3(1.3, 1.1, .7) * (.3 + L));
  vec3 outc = (q * (amb + warm) + vec3(.085, .034, .004) * L * step(id, .25)) * sh + gl;`;

/** paint: other GLSL than the ice's that ends in `outc` (js/everleaf/oak.js). more: extra GLSL after the paint (it may change outc and alpha). fur: the parts breathe, see js/rime/fur.js. */
export function coldMaterial(U, { key = 'c', paint = PAINT, more = '', vertex = '', uniforms = {}, ...opts } = {}) {
  const m = new THREE.MeshToonMaterial({ color: 0xffffff, vertexColors: true, ...opts });
  m.onBeforeCompile = (s) => {
    s.uniforms.uNoise = U.uNoise; s.uniforms.uTime = U.uTime; s.uniforms.uPlayer = U.uPlayer; Object.assign(s.uniforms, uniforms);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nattribute float aLit; varying float vLit; varying vec3 vP, vNw; uniform float uTime; ${Object.keys(uniforms).map((k) => `uniform float ${k};`).join(' ')}`).replace('#include <begin_vertex>', `#include <begin_vertex>\nvP = position; vNw = normal; vLit = aLit; ${vertex}`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying float vLit; varying vec3 vP, vNw; uniform sampler2D uNoise; uniform float uTime; uniform vec3 uPlayer; ${Object.keys(uniforms).map((k) => `uniform float ${k};`).join(' ')}\n${HUE_GLSL}`)
      .replace('#include <shadowmap_pars_fragment>', '#include <shadowmap_pars_fragment>\n#include <shadowmask_pars_fragment>').replace('#include <color_fragment>', `#include <color_fragment>\n${paint}\n${more}`)
      .replace('vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;', 'vec3 outgoingLight = outc;');
  };
  m.customProgramCacheKey = () => 'cold-' + key; return m;
}

/** How much of a lamp is left after so many metres, by the square of them: asked half a million times while the halls are built. */
const LEFT = Float32Array.from({ length: 901 }, (_, i) => 1 / (1 + (Math.sqrt(i / 4) / 3.4) ** 2.6));
/** Writes the lamplight into a mesh. lamps: [{ x, y, z, k }], k about 1 for a lamp over your head. flat: one value for things that move about. */
export function light(g, lamps, flat = null) {
  const P = g.attributes.position.array, N = g.attributes.normal.array, n = P.length / 3, out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    if (flat !== null) { out[i] = flat; continue; } const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2]; let s = 0;
    for (const l of lamps) { const dx = l.x - x, dy = l.y - y, dz = l.z - z, q = dx * dx + dy * dy + dz * dz; if (q > 224) continue; const f = (dx * N[i * 3] + dy * N[i * 3 + 1] + dz * N[i * 3 + 2]) / (Math.sqrt(q) || 0.01); if (f > -0.66) s += l.k * (0.4 + 0.6 * f) * LEFT[(q * 4 + 0.5) | 0]; }
    out[i] = Math.min(1.3, s);
  }
  g.setAttribute('aLit', new THREE.BufferAttribute(out, 1)); return g;
}

/** One hall: everything in it that stands still goes into f, a frame in the land's own metres, and into one mesh and its ink. */
export class Hall {
  constructor(id, box, lamps = []) { this.id = id; this.box = box; this.lamps = lamps; this.batch = new Batch({ cell: Infinity }); this.f = this.batch.frame(0, 0, 0); this.group = new THREE.Group(); this.group.name = 'store_' + id; }
  bake(mat) { for (const c of this.batch.build(mat, { cast: false })) { c.mesh.name = 'hall_' + this.id; light(c.mesh.geometry, this.lamps); this.group.add(c.mesh); if (c.hull) this.group.add(c.hull); } return this.group; }
}
/** Something of ours that moves: a mesh and its ink in one group. draw(f) fills it round (0, 0, 0). */
export function thing(mat, draw, lit = 0.5, { ink = 2.2, cast = true } = {}) { const B = new Batch({ cell: Infinity }), g = new THREE.Group(); draw(B.frame(0, 0, 0)); for (const c of B.build(mat, { ink, cast })) for (const m of [c.mesh, c.hull]) if (m) { m.matrixAutoUpdate = true; if (m === c.mesh) light(m.geometry, [], lit); g.add(m); } return g; }

/** A flat piece from corner o along a and b, cut into na by nb so that lamplight has corners to lie on; it faces a x b. */
export function sheet(o, a, b, na = 1, nb = 1) {
  const P = [], at = (i, j) => [0, 1, 2].map((k) => o[k] + (a[k] * i) / na + (b[k] * j) / nb); for (let j = 0; j < nb; j++) for (let i = 0; i < na; i++) { const p = at(i, j), q = at(i + 1, j), r = at(i + 1, j + 1), s = at(i, j + 1); P.push(...p, ...q, ...r, ...p, ...r, ...s); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); return g;
}
/** Lays a ready made geometry of the land's own metres into a frame. */
export const lay = (f, g, color, paint, o = {}) => f.add(g, color, 0, 0, 0, 0, 0, 0, 1, 1, 1, { ink: false, ao: 0, paint, ...o });
export { Batch, Lines, geo, clamp };
