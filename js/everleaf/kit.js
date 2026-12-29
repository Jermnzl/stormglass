// What the builders of the Everleaf are handed: the isle's batches in one shader, with materials for a land made of wood, moss and lamps. Taken over from js/rime/kit.js; shapes are in js/everleaf/parts.js. town6 owns this file; under6 and land6 build with it too.
//   kit.solid   what stands about      kit.slim   posts, rails, ropes, stairs: opens where it would stand between the lens and you      kit.thin   small things that fade right before the lens      kit.cloth   washing, flags (parts.js cloth)      kit.pane, kit.glow   lit glass; light itself
//   kit.lines   threads of ink (ropes, nets)      kit.room   things under a roof: no moss, no leaves on them, lit by the nearest of kit.fires
//     each of them: const f = kit.solid.frame(x, y, z, ry); f.box(colour, w, h, d, x, y, z, rx, ry, rz, { paint: HULL, ink: false, ao: 0 }); f.cyl f.cone f.ball f.beam f.add(geometry, ...) f.sub(x, y, z, ry, rx, rz, s) f.point(x, y, z) f.on(otherBatch)
//   kit.many(name, draw, places, { colours, reach })   hundreds of the same small thing in two draw calls: draw(frame) once; places: Matrix4s      kit.Plain   something that moves: frame(...), then bake() gives [mesh, its ink]      kit.swing(id, parts, pose, at)   a gate you can see
//   kit.windows (parts win)   kit.lanterns (parts hang)   kit.flames.add(p, reach, colour, flame?)   kit.halos kit.smoke kit.marks   as in the Rime
//   kit.lamps.push(p)   a lamp: it also throws its light on everything round it, on its own storey (p.wide metres, 6; p.indoors: not on the picture from above)      kit.fires.push({ p, k, reach, c })   lights the room you are in      kit.tickers.push((dt, t, dark, player, camera) => )
//   kit.on(id, f), kit.show(id, value, now)   things of the story      kit.spots[name] = Vector3 with ry   more named points
// GLSL for whoever writes a shader of his own: AUTUMN (put before main: turned(colour, place), litter(place)) and LAMPLIGHT (lamplight(place)); uniforms kit.U.uAutumn (0 green .. 1 gold; world.setAutumn), uGlow, uGlowRect, uLight.
import * as THREE from 'three';
import { toon } from '../core/toon.js';
import { Batch, Lines, patch, nearFade, thin, clamp, fadingInk, STRATA, COURSED, FLAGS, LEAF, WOODGRAIN } from '../world/util.js';
import { between, seeThrough } from '../vitrine/kit.js';
import { createWindows, createLanterns, createFlames } from '../tapersea/lights.js';

/** Paint ids: { paint: ... } of any part. HULL, SAIL, DRIFT, FULGUR are where js/eye/parts.js has them, so everything in there can be used here. */
export const /* painted boards, lying */ HULL = 0.15, PLANK = HULL, /* furrows and ridges */ BARK = 0.29, /* wooden tiles, rounded at the bottom; for slopes */ SHINGLE = 0.34, /* cloth */ SAIL = 0.38, /* bare wood, weathered */ DRIFT = 0.5, WOODEN = DRIFT, /* gives light of its own colour, more in the dark */ LUMEN = 0.585,
  /* sawn across: a ring for every year, round the nearest of kit.ringsAt(x, z) */ RINGS = 0.64, BRICK = 0.715, ASHLAR = 0.735, /* brass, gilt */ GOLD = 0.77, /* the skin of a mushroom */ MUSH = 0.93, /* bottles, jars */ FULGUR = 0.98;
export { STRATA, COURSED, FLAGS, LEAF, WOODGRAIN };
export const MOSS = 0x6f9a3c;

/** One chunk each: 0 Stay, 1 the Long Swing, 2 Underleaf, 3 the Moss Ring and the deep wood, 4 the Eldest, 5 the landing. */
export const quarter = (x, z) => (z > 80 && x > -40 && x < 12 ? 5 : x < -43 && z > -12 ? 0 : x > 30 && z > 30 ? 2 : z > -7 ? 1 : x < 0 ? 3 : 4);
class Quarters extends Batch { bucket(x, z, layer = 'main') { return super.bucket((quarter(x, z) + 0.5) * this.cell, 1, layer); } }
class Mids extends Batch { bucket(x, z) { return super.bucket((quarter(x, z) + 0.5) * this.cell, 1, 'mid'); } }
/** How small a thing may get before it is left out (Sieve, js/world/util.js), by quality and layer. */
export const FINE = {
  low: { main: { part: 0.013, line: 0.024, inked: 36, cast: 9, round: 0 }, mid: { part: 0.018, line: 0.03, inked: 20, cast: 9, round: 0 }, detail: { part: 0.026, line: 0.04, inked: 12, cast: 9, round: 0, upto: 24 } },
  med: { main: { part: 0.01, haze: 0.0066, line: 0.038, inked: 32, cast: 0.8, round: 12 }, mid: { part: 0.0165, line: 0.038, inked: 19, cast: 0.8, round: 9 }, detail: { part: 0.0165, line: 0.04, inked: 13, cast: 9, round: 0, upto: 32 } },
  high: { main: { part: 0.0046, line: 0.011, inked: 120, cast: 0.35, round: 32 }, mid: { part: 0.0062, line: 0.015, inked: 60, cast: 0.35, round: 24 }, detail: { part: 0.008, line: 0.018, inked: 40, cast: 0.35, round: 18 } },
};
/** For things that move: one plain mesh and its ink. frame(...) as in any batch, then bake() gives [mesh, hull]. */
export class Plain extends Batch { constructor() { super({ cell: Infinity }); } bake(o = {}) { const [c] = this.build(toon(0xffffff, { vertexColors: true, rim: 0.7, ...o }), { ink: 2 }); return [c.mesh, c.hull].filter(Boolean).map((m) => { m.matrixAutoUpdate = true; return m; }); } }

/** What autumn does. turned(c, p): a green leaf's colour at world place p, each bunch in its own time. litter(p): what lies about, colour and how much of it (none before the first leaf has fallen); p.xz metres. */
export const AUTUMN = `uniform float uAutumn;
vec3 gold_(float h) { return h < .4 ? mix(vec3(1., .62, .07), vec3(1., .44, .05), h * 2.5) : h < .75 ? mix(vec3(.96, .38, .05), vec3(.80, .16, .04), (h - .4) * 2.9) : mix(vec3(1., .80, .24), vec3(.95, .55, .08), (h - .75) * 4.); }
vec3 turned(vec3 c, vec3 p) { vec3 i = floor(p * .55); float h = fract(sin(dot(i, vec3(12.99, 78.23, 37.72))) * 43758.5), s = fract(h * 7.3); return mix(c, gold_(h) * (.80 + .9 * dot(c, vec3(.3, .6, .1))), smoothstep(s * .6, s * .6 + .4, uAutumn)); }
vec4 litter(vec2 p) { if (uAutumn < .02) return vec4(0.); vec4 r = vec4(0.); for (int j = 0; j < 2; j++) { vec2 k = p * (j == 0 ? 1.9 : 2.7) + float(j) * 7.7, i = floor(k); float h = fract(sin(dot(i, vec2(12.9898, 78.233))) * 43758.5453), g = fract(h * 91.7), a = g * 6.28; vec2 q = fract(k) - .5 - .22 * vec2(cos(h * 40.), sin(h * 57.)); q = vec2(q.x * cos(a) - q.y * sin(a), q.x * sin(a) + q.y * cos(a)); float y = q.y / .36, w = abs(q.x) - .19 * (1. - y * y) * (1. - .35 * y) + .03 * abs(fract(y * 3.) - .5); if (abs(y) < 1. && w < 0. && h < uAutumn * 1.05) r = vec4(gold_(g) * (.82 + .3 * step(0., q.x)) * (abs(q.x) < .012 ? .7 : 1.), 1.); } return r; }
`;
/** Lamplight seen from above: r lamps of the floor, g those of the branches, b how high these hang. On the floor it is always evening, so they burn by day as well. */
export const LAMPLIGHT = 'uniform sampler2D uGlow; uniform vec4 uGlowRect; uniform float uLight;\nvec3 lamplight(vec3 p) { vec4 g = texture2D(uGlow, (p.xz - uGlowRect.xy) * uGlowRect.zw); return vec3(1., .54, .20) * (g.r * max(uLight, .74) * exp(-abs(p.y - 2.2) * .24) + g.g * uLight * exp(-abs(p.y - g.b * 64.) * .24)); }\n';
const NR = 6;      // how many places can have year rings
const PAINT = `
  vec3 an = abs(vNw), q = diffuseColor.rgb; float vd = length(vViewPosition), id = vColor.a, flat_ = length(vNw.xz), glow = 0., shine = .05, wild = .45, fall = 1.; vec2 al = flat_ > .02 ? vec2(-vNw.z, vNw.x) / flat_ : vec2(1., 0.); vec3 V = normalize(cameraPosition - vP), N = normalize(vNw);
  float wu = dot(vP.xz, al), up = vP.y / max(.3, flat_); if (id > .955) { wu = an.x > an.z ? vP.z : vP.x; up = vP.y; } vec4 b = texture2D(uNoise, (an.y > .8 ? vP.xz : vec2(wu, up)) * .10), run = texture2D(uNoise, vec2(wu * .30, vP.y * .035));
  float near = smoothstep(44., 14., vd), foot = vG + (b.g - .5) * .5;
  if (id < .2) { float k = up * 4.2, row = floor(k), f = fract(k), s = fract(sin(row * 12.7 + floor(wu * .34 + row * .37) * 7.1) * 43.7), pw = vd * .004; q *= mix(1., .88 + .22 * s, .4 + .6 * near);
#ifndef ROOM
    float peel = smoothstep(.76, .775, b.r * .55 + b.g * .3 + run.r * .15 + .05 * s); q = mix(q, vec3(.50, .36, .22) * (.8 + .4 * texture2D(uNoise, vec2(wu * .05, vP.y * 1.1)).g), peel * .6);
#endif
    q *= mix(1., .62 + .38 * smoothstep(0., .13 + pw, f), near); q *= mix(vec3(.80, .84, .80), vec3(1.05), smoothstep(.30, .55, run.r)); shine = .08; }
  else if (id < .265) { float h = vP.y * .46 + b.g * .9, f = fract(h); q *= mix(vec3(.76, .82, .82), vec3(1.10, 1.07, 1.0), smoothstep(.2, .8, f) * .6 + .4 * b.r); wild = 1.; }
  else if (id < .32) { float fu = texture2D(uNoise, vec2(wu * .24 + b.r * .16, vP.y * .050 + b.g * .05)).g, fi = texture2D(uNoise, vec2(wu * .9, vP.y * .16)).r; q *= mix(vec3(.46, .44, .56), vec3(1.14, 1.08, .98), smoothstep(.34, .56, fu)); q *= .84 + .32 * fi; wild = 1.1; }
  else if (id < .36) { vec2 S = vec2(.36, .30), k = vec2(wu, up) / S; float row = floor(k.y); k.x += .5 * mod(row, 2.) + .13 * sin(row * 5.1); vec2 i2 = vec2(floor(k.x), row), fr = fract(k); float r = fract(sin(dot(i2, vec2(12.9898, 78.233))) * 43758.5453), x = abs(fr.x - .5) * 2., lip = .06 + .22 * x * x, pw = vd * .010, n2 = smoothstep(34., 10., vd); q *= mix(1., .76 + .42 * r, .35 + .65 * n2); q *= mix(1., .50 + .50 * smoothstep(lip - .02, lip + .10 + pw, fr.y), n2); q *= mix(1., .72, n2 * smoothstep(.90 - pw, .98, x)); q *= 1. + .12 * n2 * smoothstep(.75, .3, fr.y); wild = 1.3; }
  else if (id < .45) { float k = wu * 1.55, f = abs(fract(k) - .5), s = fract(sin(floor(k) * 31.7) * 43.7); q *= .93 + .12 * s; q *= mix(vec3(1.05, 1.03, .99), vec3(.86, .85, .90), smoothstep(.44, .66, b.r * .6 + run.g * .4)); glow = .08; wild = 0.; }
  else if (id < .56) { float g = texture2D(uNoise, vec2(wu * .06, vP.y * 1.3) + b.rg * .05).g, r2 = texture2D(uNoise, vP.xz * vec2(.9, .9)).a; q *= mix(.74, 1.20, smoothstep(.30, .66, an.y > .7 ? b.g * .6 + r2 * .2 + .1 : g)); q = mix(q, vec3(.42, .46, .40), .16 * smoothstep(.45, .65, b.r)); wild = .18; }
  else if (id < .61) { float f = abs(dot(V, N)); totalEmissiveRadiance += q * (.42 + .5 * f) * (.55 + .75 * uLight); q *= .5; wild = 0.; fall = .5; }
  else if (id < .67) { vec2 c = uRings[0]; float bd = 1e9; for (int i = 0; i < ${NR}; i++) { vec2 e = vP.xz - uRings[i]; float d = dot(e, e); if (d < bd) { bd = d; c = uRings[i]; } } vec2 e = vP.xz - c; float a = atan(e.y, e.x), r = length(e) * (1. + .030 * sin(a * 3. + c.x) + .016 * sin(a * 7. + 2.)), nz = texture2D(uNoise, e * .07).g, k = (r + nz * .30) * 5.6, y = floor(k), f = fract(k), h = fract(sin(y * 17.3) * 43.7), pw = vd * .022; q *= mix(1., .86 + .24 * h, near); q *= mix(1., mix(.60 + .15 * h, 1.04, smoothstep(0., .16 + pw, f) * (1. - .35 * smoothstep(.72, 1., f))), smoothstep(26., 8., vd)); float cr = abs(fract(a * 1.75 + .13 * sin(r * 1.7)) - .5) * r; q *= mix(1., .62, step(an.x + an.z, .5) * near * smoothstep(.05, .015, cr) * step(.4, h + nz * .3)); shine = .09; wild = .12; }
  else if (id < .75) { float ash = step(.73, id), brk = step(.705, id) * (1. - ash); vec2 S = mix(mix(vec2(.95, .53), vec2(.42, .17), brk), vec2(1.25, .62), ash), k = vec2(wu, vP.y) / S + (b.rg - .5) * .22 * (1. - max(ash, brk)); float row = floor(k.y); k.x += mix(fract(sin(row * 17.3) * 43.7) * 5., .5 * mod(row, 2.), max(ash, brk)); vec2 i2 = vec2(floor(k.x), row), fr = fract(k) - .5, ab = abs(fr); float r = fract(sin(dot(i2, vec2(12.9898, 78.233))) * 43758.5453), pw = vd * .0024 * (1. + 2. * brk), nr = mix(near, smoothstep(26., 9., vd), brk);
    q *= mix(1., .86 + .26 * r, .35 + .65 * nr); q *= 1. + nr * (.10 * smoothstep(.18, .40, fr.y) - .10 * smoothstep(.18, .40, -fr.y)); q = mix(q, q * vec3(.62, .62, .74), nr * smoothstep(.42 - pw, .48 + pw, max(ab.x + .02, ab.y - .02 * (1. - brk)))); q *= mix(vec3(.82, .80, .88), vec3(1.03), smoothstep(.30, .54, run.r)); wild = .9; }
  else if (id < .78) { vec3 R = reflect(-V, normalize(N + (vec3(b.r, b.g, run.r) - .5) * vec3(.34, .22, .34))); float s = .5 + .34 * R.y + .22 * R.x - .10 * R.z + .10 * sin(wu * 2.1 + R.y * 3.), w1 = .012 + vd * .0007, hi = smoothstep(.66 - w1, .66 + w1, s), lo = smoothstep(.44 - w1, .44 + w1, s), hot = smoothstep(.80 - w1, .80 + w1, s); vec3 g = mix(q * vec3(.52, .40, .34), q, lo); g = mix(g, q * vec3(1.34, 1.32, 1.22) + vec3(.05, .05, .02), hi); q = mix(g, vec3(1., .97, .80), hot * .85); q = mix(q, vec3(.30, .50, .42), .35 * smoothstep(.60, .70, b.r * .6 + run.g * .4)); glow = .05 + .25 * hi; shine = .22; wild = .1; }
  else if (id < .84) { vec2 k = vP.xz * vec2(.86, .98) + (b.rg - .5) * .20; float row = floor(k.y); k.x += .5 * mod(row, 2.); vec2 i2 = vec2(floor(k.x), row), ab = abs(fract(k) - .5); float r = fract(sin(dot(i2, vec2(12.9898, 78.233))) * 43758.5453), pw = vd * .004; q *= .86 + .22 * r; q *= mix(vec3(1.), vec3(.60, .58, .66), smoothstep(30., 10., vd) * smoothstep(.44 - pw, .48 + pw, max(ab.x, ab.y))); wild = .7; }
  else if (id < .91) { float lu = an.x > an.z ? vP.z : vP.x; vec4 l = texture2D(uNoise, vec2(lu * 1.6, vP.y * .7) * .5), e = texture2D(uNoise, vP.xz * .9); q *= mix(vec3(.62, .72, .74), vec3(1.18, 1.14, .94), smoothstep(.38, .60, l.g * .7 + .3 * e.r)); q = turned(q, vP); glow = .10 + .12 * uAutumn; wild = 0.; fall = 0.; }
  else if (id < .955) { float sp = texture2D(uNoise, vP.xz * .16 + .3).g; q *= mix(vec3(.80, .74, .86), vec3(1.10, 1.06, 1.), smoothstep(.35, .65, b.g)); q = mix(q, vec3(1., .96, .86), .75 * step(.4, vNw.y) * smoothstep(.66, .68, sp)); q *= mix(vec3(1.), vec3(.86, .80, .94), step(vNw.y, -.2)); glow = .12; shine = .16; wild = .15; fall = .7; }
  else if (id < .975) { float g = texture2D(uNoise, vec2(wu * .9, up * .05) + b.rg * .06).g; q *= mix(.78, 1.16, smoothstep(.32, .64, g)); shine = .16; wild = .1; }
  else if (id < .99) { float f = 1. - abs(dot(V, N)), v = texture2D(uNoise, vec2(wu * .5, vP.y * .22)).r; totalEmissiveRadiance += q * (.10 + .5 * pow(f, 2.2) + .18 * smoothstep(.56, .60, v)) * (.35 + .65 * uDay + .4 * uLight); q *= .66 + .5 * v; shine = .55; wild = 0.; fall = 0.; }
  else { q *= .92 + .15 * smoothstep(.36, .64, b.g); wild = .15; }
#ifdef ROOM
  q *= mix(vec3(.62, .56, .60), vec3(1.), smoothstep(-.05, .5, vP.y - uFire.y + 1.2 + (b.g - .5) * .3) * .6 + .4); totalEmissiveRadiance += q * vec3(.15, .105, .07);
#else
  { float tops = smoothstep(.30, .92, vNw.y), m = tops * smoothstep(.54, .66, b.g * .62 + b.r * .28 + .10 * vNw.y) + .8 * smoothstep(.6, .0, foot) * step(an.y, .8) * smoothstep(.40, .62, b.r + .15); vec3 mc = mix(vec3(.13, .27, .06), vec3(.36, .50, .11), smoothstep(.35, .65, texture2D(uNoise, vP.xz * .55).g)); mc = mix(mc, vec3(.52, .42, .10), .6 * uAutumn); q = mix(q, mc, clamp(m * wild, 0., 1.) * .88); } // moss on whatever looks up, and round the foot of things
  { float t = step(.80, vNw.y) * fall; if (t > 0.) { vec4 l = litter(vP.xz); q = mix(q, l.rgb, l.a * t); totalEmissiveRadiance += l.rgb * l.a * t * .10; } }
  q *= mix(vec3(.62, .74, .78), vec3(1.), smoothstep(-.10, .7, foot));
  totalEmissiveRadiance += lamplight(vP) * q * .62; totalEmissiveRadiance += q * mix(vec3(.10, .17, .12), vec3(.24, .17, .07), uAutumn) * max(0., -vNw.y) * (.35 + .65 * uDay); // the wood shines up from below: here one looks at everything from underneath
#endif
  float Fr = pow(1. - abs(dot(V, N)), 3.); totalEmissiveRadiance += uSkyTint * Fr * shine; totalEmissiveRadiance += q * glow * (.30 + uDay);
  { vec3 fd = uFire.xyz - vP; float fl = length(fd); totalEmissiveRadiance += uFireCol * q * uFire.w * smoothstep(uReach, 1., fl) * (.35 + .65 * max(dot(fd / fl, N), 0.)); }
  diffuseColor.rgb = q;`;

/** The picture LAMPLIGHT reads. */
function glowMap(U, layout, lamps, windows) {
  const B = layout.BOUNDS, x0 = B.minX - 8, z0 = B.minZ - 8, C = 0.8, W = Math.ceil((B.maxX + 8 - x0) / C), H = Math.ceil((B.maxZ + 8 - z0) / C), D = new Uint8Array(W * H * 4), w = new Float32Array(W * H);
  const blob = (p, r, much, f = () => 1) => { const { x, y, z } = p, hi = y > 11; for (let j = Math.max(0, Math.floor((z - r - z0) / C)); j <= Math.min(H - 1, (z + r - z0) / C); j++) for (let i = Math.max(0, Math.floor((x - r - x0) / C)); i <= Math.min(W - 1, (x + r - x0) / C); i++) { const dx = x0 + (i + 0.5) * C - x, dz = z0 + (j + 0.5) * C - z, d = Math.hypot(dx, dz) / r; if (d >= 1) continue; const k = (j * W + i) * 4, a = (1 - d) ** 2 * (1 + 0.6 * d) * f(dx, dz) * much, c = hi ? k + 1 : k; D[c] = Math.min(255, D[c] + a); if (hi && a >= w[k / 4]) { w[k / 4] = Math.max(a, 1e-3); D[k + 2] = clamp((y - 1.6) / 64) * 255; } } };
  for (const p of lamps) if (!p.indoors) blob(p, p.wide || 6, 235); for (const { p, n } of windows) blob({ x: p.x + n.x * 0.9, y: p.y, z: p.z + n.z * 0.9 }, 4.6, 190, (dx, dz) => clamp((dx * n.x + dz * n.z + 0.9) / 1.5));
  const t = new THREE.DataTexture(D, W, H); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; U.uGlow.value = t; U.uGlowRect.value.set(x0, z0, 1 / (W * C), 1 / (H * C));
}

export function createKit(G, U, phys, field, group, layout) {
  for (const [k, v] of Object.entries({ uLight: 0, uAwake: 1, uAutumn: 0, uGlow: null, uReach: 9 })) U[k] ||= { value: v }; U.uGlowRect ||= { value: new THREE.Vector4(0, 0, 1, 1) }; U.uFire ||= { value: new THREE.Vector4(0, -999, 0, 0) }; U.uFireCol ||= { value: new THREE.Color().setRGB(1, 0.56, 0.24) }; U.uRings = { value: Array.from({ length: NR }, () => new THREE.Vector2(layout.ELDEST?.x ?? 0, layout.ELDEST?.z ?? 0)) }; let ringed = 1;
  const solidWith = (key, extra, room) => patch(toon(0xffffff, { vertexColors: true, rim: 0.5 }), key, (s) => {
    for (const k of ['uNoise', 'uField', 'uRect', 'uPlayer', 'uLight', 'uDay', 'uTime', 'uSkyTint', 'uFire', 'uFireCol', 'uReach', 'uGlow', 'uGlowRect', 'uAutumn', 'uRings']) s.uniforms[k] = U[k];
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP, vNw; varying float vG; uniform sampler2D uField; uniform vec4 uRect;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvP = position; vNw = normal; vG = position.y - textureLod(uField, (position.xz - uRect.xy) * uRect.zw, 0.).r;'); // vG: height above the ground
    s.fragmentShader = (room ? '#define ROOM\n' : '') + s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vP, vNw; varying float vG; uniform sampler2D uNoise; uniform float uDay, uTime, uReach; uniform vec4 uFire; uniform vec3 uFireCol, uPlayer, uSkyTint; uniform vec2 uRings[${NR}];\n${LAMPLIGHT}${AUTUMN}`).replace('#include <color_fragment>', `#include <color_fragment>\n${extra}${PAINT}`);
  });
  const solidMat = solidWith('l-solid', ''), thinMat = solidWith('l-solidnear', nearFade()), slimMat = solidWith('l-slim', between('1.15', '.55')), roomMat = solidWith('l-room', nearFade('1.1', '.5'), true);
  const slimInk = (mat) => { const m = mat.clone(), k = mat.customProgramCacheKey; m.onBeforeCompile = (s, r) => { mat.onBeforeCompile(s, r); s.uniforms.uPlayer = U.uPlayer; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP = position;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vP; uniform vec3 uPlayer;').replace('#include <color_fragment>', '#include <color_fragment>\n' + between('1.5', '.9')); }; m.customProgramCacheKey = () => k.call(mat) + '-slim'; return m; };
  const clothMat = patch(toon(0xffffff, { vertexColors: true, rim: 0.3, side: THREE.DoubleSide }), 'l-cloth', (s) => {
    Object.assign(s.uniforms, { uTime: U.uTime, uGust: U.uGust, uDay: U.uDay });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aSway; uniform float uTime, uGust; varying vec3 vP;')
      .replace('#include <begin_vertex>', 'vec3 transformed = position; vP = position; { float ph = uTime * 1.5 + position.x * .55 + position.z * .55; transformed += aSway * vec3(.16 * sin(ph) + .16 * uGust * sin(ph * .37 + 1.), .05 * sin(ph * 1.3), .16 * cos(ph * .83)); }');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uDay; varying vec3 vP;').replace('#include <color_fragment>', '#include <color_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * .16 * (.3 + uDay);');
    thin(s);
  });
  const paneMat = seeThrough(new THREE.MeshBasicMaterial({ vertexColors: true, color: 0xffc070 }), U), glowMat = patch(new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }), 'l-glow', (s) => { s.uniforms.uDay = U.uDay; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uDay;').replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb *= mix(vec3(1.), mix(vec3(.09, .14, .32), vec3(1.), uDay), step(.4, diffuseColor.b)); // the sky in Auntie Burr’s windows goes dark with the one outside\n' + nearFade('1.1', '.5')); }), out = new THREE.Group(); out.name = 'outdoors'; group.add(out);
  const shown = {};
  const kit = {
    G, U, phys, field, layout, group, outdoors: out, solidMat, slimMat, roomMat, paneMat, glowMat, clothMat,
    solid: new Quarters({ cell: 46, sieved: true }), thin: new Batch({ cell: Infinity, sieved: true }), slim: new Mids({ cell: 46, sieved: true }), room: new Mids({ cell: 46, sieved: true }), cloth: new Quarters({ cell: 46, sway: true }), pane: new Batch({ cell: Infinity }), glow: new Batch({ cell: Infinity }), lines: new Lines(),
    windows: createWindows(U), lanterns: createLanterns(U, G.quality !== 'high'), flames: createFlames(U), lamps: [], halos: [], /* { p, k how brightly, reach metres, c }; p about a metre over the floor */ fires: [], rooms: {}, things: {}, gates: {}, tickers: [], smoke: [], spots: {}, marks: [], shy: [], singers: [], sieved: [], courses: {}, herds: [],
    y: (x, z) => phys.terrain(x, z), v: (x, y, z) => new THREE.Vector3(x, y, z), Plain, /** Which room p is in, or null. */ inRoom: (p) => (layout.inBurr?.(p.x, p.z, p.y) ? 'burr' : layout.inTree?.(p.x, p.z, p.y) ? 'eldest' : null), inHold: (p) => !!kit.inRoom(p),
    /** Years are counted from here (paint RINGS). */ ringsAt(x, z) { if (ringed < NR) U.uRings.value[ringed++].set(x, z); },
    on(id, f) { shown[id] = f; }, show(id, v = true, now) { shown[id]?.(v, now); }, setBeacon() {},
    many(name, draw, places, { colours = null, reach = 40, into = out, cast = false } = {}) {
      const P = new Plain(); draw(P.frame(0, 0, 0)); const C = new THREE.Color(), at = places.map((M) => new THREE.Vector3().setFromMatrixPosition(M)), mesh = P.bake().map((p) => { const ink = p.userData.isOutline, m = new THREE.InstancedMesh(p.geometry, p.material, places.length); places.forEach((M, i) => { m.setMatrixAt(i, M); if (colours && !ink) m.setColorAt(i, C.set(colours[i % colours.length])); }); m.name = name + (ink ? '_ink' : ''); m.userData.isOutline = ink; m.castShadow = cast && !ink; m.receiveShadow = !ink; m.computeBoundingSphere(); into.add(m); return m; });
      kit.herds.push({ mesh, at, reach }); return mesh;
    },
    /** A gate you can see: pose(k) puts its parts where they are at k 0 shut .. 1 open. */
    swing(id, parts, pose, at, { time = 1.1, far = 90, open = null } = {}) { let want = 0, k = 0; const e = () => k * k * (3 - 2 * k); pose(0); kit.gates[id] = { get open() { return want > 0; }, set(o, now) { want = o ? 1 : 0; if (now) { k = want; pose(e()); } else open?.(want); } }; kit.tickers.push((dt, t, dark, p, cam) => { const d = cam.position.distanceTo(at); for (const g of parts) { g.visible = d < far; for (const c of g.children) if (c.userData.isOutline) c.visible = d < 34; } if (k === want) return; k = want > k ? Math.min(1, k + dt / time) : Math.max(0, k - dt / time); pose(e()); }); },
  };
  /** Bakes every batch into the few big meshes the game draws. */
  const bake = () => {
    const chunks = [], flat = { ink: 0, cast: false, receive: false }, add = (list, ink) => { for (const c of list) { if (c.hull && ink) c.hull.material = ink(c.hull.material); if (c.sieve) chunks.push(c); out.add(c.mesh); if (c.hull) out.add(c.hull); } return list; };
    add(kit.solid.build(solidMat)); for (const c of add(kit.thin.build(thinMat), fadingInk)) c.layer = 'mid'; add(kit.slim.build(slimMat), slimInk); add(kit.room.build(roomMat)); const flags = add(kit.cloth.build(clothMat, { ink: 0, receive: false })); add(kit.pane.build(paneMat, flat)); add(kit.glow.build(glowMat, flat));
    for (const w of kit.windows.list) w.n = new THREE.Vector3(0, 0, 1).transformDirection(w.m); for (const L of [kit.windows, kit.lanterns, kit.flames]) L.build(kit); out.add(kit.lines.build()); glowMap(U, layout, kit.lamps, kit.windows.list);
    kit.tickers.unshift((dt, t, dark, p, cam) => { const e = cam.position; U.uLight.value = 0.22 + 0.78 * clamp(dark * 1.4); for (const L of [kit.windows, kit.lanterns, kit.flames]) L.update(cam, dark, dt);
      for (const h of kit.herds) { let d = 1e9; for (const a of h.at) d = Math.min(d, a.distanceToSquared(e)); for (const m of h.mesh) m.visible = d < (m.userData.isOutline ? h.reach * 0.4 : h.reach) ** 2; }
      let fire = null, best = 1e9; for (const f of kit.fires) { const d = f.p.distanceTo(p) / f.reach; if (d < 1.4 && d < best) { best = d; fire = f; } } const F = U.uFire.value, mine = fire && F.x === fire.p.x && F.y === fire.p.y && F.z === fire.p.z, to = mine ? fire.k * (0.93 + 0.05 * Math.sin(t * 9.1) + 0.03 * Math.sin(t * 23.7)) * (kit.inRoom(p) ? 1 : 0.35 + 0.65 * clamp(dark * 1.4)) : 0; F.w += (to - F.w) * (1 - Math.exp(-dt * 7)); if (fire && !mine && F.w < 0.03) { F.set(fire.p.x, fire.p.y, fire.p.z, F.w); U.uReach.value = fire.reach; if (fire.c) U.uFireCol.value.set(fire.c); else U.uFireCol.value.setRGB(1, 0.56, 0.24); } });
    return { chunks, flags };
  };
  return { kit, bake };
}
