// What the inside of the Eldest is made of: living wood, sawn through. The same trick as js/rime/cold.js (every corner carries how much lamplight reaches it), with paint of its own.
// The outer wall goes away where the lens stands behind it: one looks into the halls as into a doll's house.
import * as THREE from 'three';
import { DOORS, ELDEST } from './layout.js';
import { coldMaterial, Hall, HUE_GLSL, HUES } from '../rime/cold.js';

/** Paint ids, in the colour's alpha: living wood that streams upward; sawn planks; the wall behind the jars; end grain, a ring for every year; metal; gold that shines by itself (uGo: how brightly); 1 plain. */
export const LIVING = 0.15, SAWN = 0.35, BEHIND = 0.5, YEARS = 0.65, METAL = 0.8, GOLD = 0.9, PLAIN = 1;
export const STEP = 0.4, RISE = 0.66, SHELF = 12.62, MID = [ELDEST.x, ELDEST.z];
export { HUE_GLSL, HUES };

const PAINT = `
  vec3 an = abs(vNw), q = diffuseColor.rgb, gl = vec3(0.), V = normalize(cameraPosition - vP); float id = vColor.a, vd = length(vViewPosition), near = smoothstep(34., 8., vd), gloss = 0.; vec2 mid = vP.xz - vec2(uMx, uMz); float R = length(mid), A = atan(mid.y, mid.x), fl = length(vNw.xz);
  vec2 al = fl > .02 ? vec2(-vNw.z, vNw.x) / fl : vec2(1., 0.), s2 = an.y > .62 ? vP.xz : vec2(dot(vP.xz, al), vP.y); vec4 b = texture2D(uNoise, s2 * .10);
  if (id < .25) { float u = A * 12.4, g = texture2D(uNoise, vec2(u * .21, vP.y * .017 + .1 * b.r)).r, g2 = texture2D(uNoise, vec2(u * .74, vP.y * .034)).g, dk = smoothstep(.40, .47, g) * .55 + smoothstep(.55, .60, g) * .45; q *= mix(vec3(.60, .50, .52), vec3(1.14, 1.08, 1.), dk); q *= mix(1., .70, near * smoothstep(.60, .64, g2)); q *= mix(1., 1.16, near * smoothstep(.40, .36, g2)); }
  else if (id < .42) { float g = texture2D(uNoise, vec2(s2.x * .5, (an.y > .62 ? vP.x : vP.y) * .05) + b.rg * .04).r; g = mix(g, texture2D(uNoise, vec2(s2.x * .06, s2.y * .9)).g, .6); q *= mix(.72, 1.18, smoothstep(.38, .62, g)); }
  else if (id < .58) { vec2 k = vec2(A * ${SHELF} / ${STEP}, (vP.y - uFloor) / ${RISE}), i2 = floor(k), f = fract(k) - vec2(.5, .34); float r = h21(i2), d = length(f * vec2(.8, 1.)); gl = mix(jarHue(fract(r * 3.3)), q, .72) * step(.14, fract(r * 7.7)) * step(fract(r * 5.3) + .002, uFull) * .26 * smoothstep(.62, .05, d) * (.8 + .2 * sin(uTime * (.5 + r) + r * 40.)); q *= .10 + .05 * b.r; }
  else if (id < .72) { float w = R + (texture2D(uNoise, vec2(cos(A), sin(A)) * .16 + R * .006).r - .5) * 1.1 + (texture2D(uNoise, vP.xz * .05).g - .5) * .3, y = w / .23, yr = floor(y), f = fract(y), hy = fract(sin(yr * 12.7) * 43.7), pw = clamp(vd * .010, .03, .5), late = smoothstep(.52, .90, f) * (1. - smoothstep(1. - pw, 1., f)), far = smoothstep(40., 12., vd); q *= mix(1., .86 + .26 * hy, .4 + .6 * far); q *= mix(vec3(1.), vec3(.56, .43, .40), late * far * .85); q *= mix(vec3(.90, .86, .86), vec3(1.06), smoothstep(.36, .60, texture2D(uNoise, vP.xz * .10).r));
    float ray = texture2D(uNoise, vec2(A * 2.2, R * .012 + .4)).g, cr = smoothstep(.655, .668, ray) * smoothstep(.45, .58, texture2D(uNoise, mid * .06).b); q = mix(q, q * .5, cr * near * .6); gloss = .10; }
  else if (id < .85) { gloss = 1.; q *= .92 + .16 * b.g; }
  else if (id < .95) { gl = q * (.10 + 1.25 * uGo) * (.92 + .08 * sin(uTime * 2.1)); gloss = .3; }
  else q *= .93 + .14 * smoothstep(.36, .64, b.g);
  float L = clamp(vLit, 0., 1.3) * 4. + (b.b - .5) * .5; L = (floor(L) + smoothstep(.30, .70, fract(L))) / 4.; float sh = mix(.55, 1., getShadowMask());
  vec3 hw = reflect(-V, normalize(vNw)); float Fr = pow(1. - max(dot(V, normalize(vNw)), 0.), 3.), t = fract(hw.y * 1.4 + hw.x * .5 + .2), band = smoothstep(.50, .56, t) * smoothstep(.98, .90, t);
  vec3 amb = mix(vec3(.13, .085, .15), vec3(.27, .19, .25), vNw.y * .5 + .5) , warm = vec3(1.12, .74, .36) * L;
  { vec3 g = vec3(-mid.x, uFloor + 3. - vP.y, -mid.y); float k = (.30 + .70 * max(dot(normalize(vNw), normalize(g)), 0.)) * smoothstep(20., 3., length(g)) * 3.4 + (b.b - .5) * .4; warm += vec3(1.15, .74, .26) * uGoldLight * (floor(k) + smoothstep(.3, .7, fract(k))) / 3.4; }
  gl += gloss * (Fr * vec3(.30, .20, .16) * (.4 + L) + step(.72, id) * step(id, .95) * band * q * vec3(1.3, 1.1, .7) * (.3 + L));
  vec3 outc = q * (amb + warm) * sh + gl;`;
/** Behind the outer wall the lens sees through it; and through the stair on its own side of the hall, as long as you are not on it yourself: it stands between the two of you. */
const WAY = DOORS.map((d) => `(abs(vP.x - ${d.x.toFixed(1)}) < ${(d.w / 2 + 0.03).toFixed(2)} && abs(vP.z - ${d.z.toFixed(1)}) < 2. && vP.y > ${(d.y - 0.1).toFixed(1)} && vP.y < ${(d.y + d.h + 0.05).toFixed(2)})`).join(' || ');      // but not through the boards one walks on in the doors
const CUT = `{ vec2 md = vP.xz - vec2(uMx, uMz); float mr = length(md); if (mr > 9.85 && !(${WAY}) && dot(md, cameraPosition.xz - vP.xz) > 0.) { if (mr > 11.5 && (abs(md.x) > 1.72 || length(uPlayer.xz - vec2(uMx, uMz)) < 12.6)) discard; /* but who looks in at the door from outside sees the floor right up to it */ float h = smoothstep(9.9, 9.1, length(uPlayer.xz - vec2(uMx, uMz))); vec2 nc = mod(floor(gl_FragCoord.xy), 4.), nh = floor(nc * .5); if (vP.y > uPlayer.y + .7 && h > fract(nc.x * .5 + nc.y * nc.y * .75) + .25 * fract(nh.x * .5 + nh.y * nh.y * .75) + .03) discard; } }`;

/** local: for things built round (0, 0), as the rings are. floor: the height the shelves are counted from. go { value }: how brightly its gold burns. gold { value }: how much of the great jar's light is in the room. */
export function oakMaterial(U, { local = false, floor = 0, go = { value: 0.35 }, gold = { value: 0 }, key = 'oak', ...o } = {}) { return coldMaterial(U, { key, paint: (local ? '' : CUT) + PAINT, uniforms: { uFull: (U.uFull ||= { value: 1 }), uMx: { value: local ? 0 : MID[0] }, uMz: { value: local ? 0 : MID[1] }, uFloor: { value: floor }, uGo: go, uGoldLight: gold }, key: key + (local ? '-own' : ''), ...o }); }
/** The same cut for the ink of what stands in the halls. */
export function cutInk(m, U) { const c = m.clone(); c.onBeforeCompile = (s, r) => { m.onBeforeCompile(s, r); s.uniforms.uPlayer = U.uPlayer; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP = position;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vP; uniform vec3 uPlayer;').replace('#include <color_fragment>', '#include <color_fragment>\n' + CUT.replaceAll('vec2(uMx, uMz)', `vec2(${MID.map((v) => v.toFixed(1))})`)); }; c.customProgramCacheKey = () => m.customProgramCacheKey() + '-cut'; return c; }

/** A smooth skin: p(u, v) -> [x, y, z] for u, v from 0 to 1, cut na by nb; it faces dp/du x dp/dv. */
export function skin(p, na, nb) {
  const P = [], N = [], e = 1e-3, sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], norm = (u, v) => { const a = sub(p(u + e, v), p(u - e, v)), b = sub(p(u, v + e), p(u, v - e)), n = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], l = Math.hypot(...n); return l > 1e-9 ? n.map((q) => q / l) : norm(u, v + (v < 0.5 ? 0.02 : -0.02)); /* in the middle of a round floor all corners are one: ask beside it */ };
  for (let j = 0; j < nb; j++) for (let i = 0; i < na; i++) for (const [a, b] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) { const u = (i + a) / na, v = (j + b) / nb; P.push(...p(u, v)); N.push(...norm(u, v)); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); return g;
}
/** Angles as in layout.js. round([x, z]) gives the three shapes everything in a round room is made of. */
export const round = ([X, Z]) => {
  const at = (a, r, y) => [X + Math.cos(a) * r, y, Z + Math.sin(a) * r], mix = (a, b, t) => a + (b - a) * t;
  return { at, /** facing the middle */ wall: (r, a0, a1, y0, y1, na, nb) => skin((u, v) => at(mix(a0, a1, u), r, mix(y0, y1, v)), na, nb), /** facing away from it */ back: (r, a0, a1, y0, y1, na, nb) => skin((u, v) => at(mix(a1, a0, u), r, mix(y0, y1, v)), na, nb),
    floor: (r0, r1, a0, a1, y, na, nb) => skin((u, v) => at(mix(a0, a1, u), mix(r0, r1, v), y), na, nb), ceiling: (r0, r1, a0, a1, y, na, nb) => skin((u, v) => at(mix(a1, a0, u), mix(r0, r1, v), y), na, nb) };
};
export { Hall };
