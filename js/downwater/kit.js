// What the builders of the Downwater are handed: the land's batches in one shader, with materials for a town made of brass, wrecks and wet wool. Taken over from js/everleaf/kit.js, same calls; shapes are in js/downwater/parts.js. plumb7 owns this file; cost7 and land7 build with it too.
//   kit.solid   what stands about      kit.slim   ropes, ladders, posts, stays: opens where it would stand between the lens and you      kit.thin   small things that fade right before the lens      kit.cloth   washing, flags (parts.js: cloth, washing, bunting)
//   kit.pane   lit glass (a porthole: parts.js port)      kit.glow   light itself, colour as given      kit.lines   threads of ink      kit.room   what is INSIDE a room with air (layout DRY): no weed on it, lit by the nearest of kit.fires
//     each of them: const f = kit.solid.frame(x, y, z, ry); f.box(colour, w, h, d, x, y, z, rx, ry, rz, { paint: HULL, ink: false, ao: 0 }); f.cyl f.cone f.ball f.beam f.add(geometry, ...) f.sub(x, y, z, ry, rx, rz, s) f.point(x, y, z) f.on(otherBatch). Always give a frame its real y: it says which piece of the land it belongs to
//   Pieces (CHUNKS): Plumb, the landing and everything else at home, Pot Ground, the stern, the bow, each Hold (y below -46) and each dry room. A Hold is drawn only from down there, a SEALED room (kettleRoom, wynRoom; kit.sealed.add(id) for more) only while the lens is in it, and then nothing outdoors is: kit.indoors says which, or null
//   kit.many(name, draw, places, { colours, reach, den: 'kettleRoom' })   hundreds of the same small thing in two draw calls: draw(frame) once; places: Matrix4s      kit.Plain   something that moves: new kit.Plain(), frame(...), then bake() gives [mesh, its ink] with the same paints      kit.swing(id, parts, pose, at)   a gate you can see
//   kit.lanterns.add(p, size, colour)   a glass net float with a light in it, hanging from p      kit.flames.add(p, reach, colour, false)   soft light      kit.lamps.push(p)   it throws light on what is round it (p.wide metres, 6)      kit.windows (parts win)   square windows      kit.fires.push({ p, k, reach, c })   lights the room you are in
//   kit.links.add(a, b, { s, sag, c })   a chain from a to b (Vector3), its links s metres long: a real one, link in link      kit.bubbles.add(p, { h, n, s, r, up })   bubbles that rise h metres from p
//   kit.tickers.push((dt, t, dark, player, camera) => )      kit.on(id, f), kit.show(id, value, now)   things of the story      kit.spots[name] = Vector3 with ry   more named points      kit.phys.box / cyl   what you add that is solid
//   bake() -> { chunks, flags, sift(camera, player, level) }: call sift every frame; it leaves out what is too small or behind the lens, part by part
// On 'high' the paints get js/core/rich.js drawn into them (grain, dents, rust), on 'med' and 'high' the shine. U.wet(material), if land7's sea is there, gives every material the light and the haze of the water.
import * as THREE from 'three';
import { toon } from '../core/toon.js';
import { LIB, BODY } from '../core/rich.js';
import { Batch, Lines, patch, nearFade, thin, clamp, fadingInk, STRATA, COURSED, FLAGS, WOODGRAIN } from '../world/util.js';
import { between, seeThrough } from '../vitrine/kit.js';
import { createWindows, createFlames } from '../tapersea/lights.js';
import { Flock, widely } from '../everleaf/flock.js';

/** Paint ids: { paint: ... } of any part. The old ones are where js/eye/parts.js and js/everleaf/kit.js have them, so everything in there can be used here. 1 (or nothing): plain. */
export const /* painted boards, lying: hulls */ HULL = 0.15, PLANK = HULL, /* old iron, rusted through */ RUST = 0.29, /* riveted ship's plates: lying seams, upright butts, rivets, rust running down */ PLATE = 0.34, /* cloth */ SAIL = 0.38, CLOTH = SAIL, /* bare wood, weathered */ DRIFT = 0.5, WOODEN = DRIFT, /* gives light of its own colour, more in the dark */ LUMEN = 0.585,
  /* beaten metal, painted long ago: the bells */ ENAMEL = 0.64, BRICK = 0.715, ASHLAR = 0.735, /* brass, copper, gilt */ GOLD = 0.77, BRASSY = GOLD, /* sea weed, anemones: soft, lighter towards the light */ WEED = 0.875, LEAF = WEED, /* shells: rings of growth, mother-of-pearl */ SHELL = 0.93, /* knitted */ KNIT = 0.955, /* bottles, jars, floats */ FULGUR = 0.985, GLASS = FULGUR;
export { STRATA, COURSED, FLAGS, WOODGRAIN };

export const CHUNKS = ['plumb', 'home', 'pots', 'stern', 'bow', 'hold1', 'hold2', 'hold3', 'strongroom', 'kettleRoom', 'wynRoom', 'pumproom', 'office'], ROOM0 = 9, HOLD0 = 5, CODE = 1000;
const HOLDS = CHUNKS.slice(HOLD0, ROOM0);
/** How small a thing may get before it is left out (Sieve, js/world/util.js), by quality and layer. */
export const FINE = {
  low: { main: { part: 0.016, haze: 0.009, line: 0.05, inked: 25, cast: 9, round: 0 }, mid: { part: 0.024, haze: 0.009, line: 0.05, inked: 14, cast: 9, round: 0 }, detail: { part: 0.026, line: 0.04, inked: 12, cast: 9, round: 0, upto: 24 } },
  med: { main: { part: 0.013, haze: 0.0066, line: 0.046, inked: 25, cast: 1.5, round: 9 }, mid: { part: 0.023, line: 0.048, inked: 15, cast: 1.4, round: 7 }, detail: { part: 0.026, line: 0.052, inked: 9, cast: 9, round: 0, upto: 22 } },
  high: { main: { part: 0.006, haze: 0.008, line: 0.022, inked: 50, cast: 0.7, round: 24 }, mid: { part: 0.009, haze: 0.01, line: 0.03, inked: 28, cast: 0.6, round: 14 }, detail: { part: 0.011, haze: 0.012, line: 0.034, inked: 18, cast: 0.6, round: 10 } },
};
/** How far off the plain version of a thing takes over (kit.lod). */
const CUT = { low: 14, med: 23, high: 32 };
const REACH = { low: { main: [1e4, 22, 0], mid: [60, 14, 0], detail: [20, 7, 0] }, med: { main: [110, 34, 12], mid: [90, 18, 6], detail: [24, 9, 0] }, high: { main: [1e4, 50, 30], mid: [130, 30, 20], detail: [56, 24, 16] } };

/** Lamplight seen from above: r lamps near the floor, g those higher up, b how high these hang. */
export const LAMPLIGHT = 'uniform sampler2D uLampMap; uniform vec4 uLampRect; uniform float uLight;\nvec3 lamplight(vec3 p) { vec4 g = texture2D(uLampMap, (p.xz - uLampRect.xy) * uLampRect.zw); return vec3(1., .60, .26) * uLight * (g.r * exp(-abs(p.y - 4.5) * .24) + g.g * exp(-abs(p.y - g.b * 64.) * .24)); }\n';
/** rich.js for one paint: P the point on the thing, C its colour, h how high the surface stands, m how much it shines. */
const rich = (kind, P) => `{ vec3 P = ${P}, C = q; float h = 0., m = 0., n9 = smoothstep(30., 9., vd); ${BODY[kind]} q = mix(q, C, .35 + .65 * n9); rH = h * n9; rM = m; }`;
const LAID = 'vec3(an.y > .8 ? vP.x : wu, an.y > .8 ? vP.z : up, dot(vP.xz, vNw.xz) * .3)';
const PAINT = `
  vec3 an = abs(vNw), q = diffuseColor.rgb; float vd = length(vViewPosition), id = vColor.a, flat_ = length(vNw.xz), glow = 0., shine = .05, wild = .4; vec2 al = flat_ > .02 ? vec2(-vNw.z, vNw.x) / flat_ : vec2(1., 0.); vec3 V = normalize(cameraPosition - vP0), N = normalize(vN7);
  float laid = step(id, .2) + step(.36, id) * step(id, .56), wu = dot(vP.xz, al), up = vP.y / max(.3, flat_); if (laid > .5 || (id > .96 && id < .978)) { wu = an.x > an.z ? vP.z : vP.x; } if (id > .96 && id < .978) up = vP.y;
  vec4 b, run; if (laid > .5 || (id > .32 && id < .36) || (id > .69 && id < .75)) { b = texture2D(uNoise, (an.y > .8 ? vP.xz : vec2(wu, up)) * .10); run = texture2D(uNoise, vec2(wu * .30, vP.y * .035)); }
  else { vec3 w3 = an * an; b = texture2D(uNoise, vP.zy * .10) * w3.x + texture2D(uNoise, vP.xz * .10) * w3.y + texture2D(uNoise, vP.xy * .10) * w3.z; float wz = an.z / max(.001, an.x + an.z); run = mix(texture2D(uNoise, vec2(vP.z * .30, vP.y * .035)), texture2D(uNoise, vec2(vP.x * .30, vP.y * .035)), wz); }
  float near = smoothstep(44., 14., vd), foot = vG + (b.g - .5) * .5; vec3 weed = mix(vec3(.10, .30, .27), vec3(.36, .60, .40), smoothstep(.35, .65, b.r));
  if (id < .2) { float k = up * 4.2, row = floor(k), f = fract(k), s = fract(sin(row * 12.7 + floor(wu * .34 + row * .37) * 7.1) * 43.7), pw = vd * .004; q *= mix(1., .86 + .24 * s, .4 + .6 * near);
#ifndef ROOM
    float peel = smoothstep(.76, .775, b.r * .55 + b.g * .3 + run.r * .15 + .05 * s); q = mix(q, vec3(.52, .38, .28) * (.8 + .4 * texture2D(uNoise, vec2(wu * .05, vP.y * 1.1)).g), peel * .6);
#endif
#ifdef RICH
    ${rich('wood', LAID + ' * .42')}
#endif
    q *= mix(1., .58 + .42 * smoothstep(0., .13 + pw, f), near); q *= mix(vec3(.80, .86, .86), vec3(1.05), smoothstep(.30, .55, run.r)); shine = .08; rM = .25; }
  else if (id < .265) { float h = vP.y * .46 + b.g * .9, f = fract(h); q *= mix(vec3(.72, .78, .86), vec3(1.10, 1.07, 1.0), smoothstep(.2, .8, f) * .6 + .4 * b.r); wild = 1.; }
  else if (id < .32) {
#ifdef RICH
    ${rich('rust', 'vP * 1.1')}
#else
    float a = b.g * .7 + run.r * .3, r2 = texture2D(uNoise, vP.xz * .33 + vP.y * .29).r; q = mix(vec3(.13, .12, .17), vec3(.30, .11, .06), smoothstep(.36, .52, a)); q = mix(q, vec3(.62, .27, .10), smoothstep(.50, .66, r2) * smoothstep(.40, .56, a) * .85); rM = .3;
#endif
    wild = .7; }
  else if (id < .36) { vec2 S = vec2(2.6, 1.15), k = vec2(wu, up) / S; float row = floor(k.y); k.x += .5 * mod(row, 2.); vec2 i2 = vec2(floor(k.x), row), fr = fract(k); float r = fract(sin(dot(i2, vec2(12.9898, 78.233))) * 43758.5453), pw = vd * .0022, n2 = smoothstep(60., 20., vd); q *= .88 + .2 * r;
    float sy = min(fr.y, 1. - fr.y) * S.y, sx = min(fr.x, 1. - fr.x) * S.x, seam = 1. - smoothstep(.012, .03 + pw, min(sy, sx)), lap = smoothstep(.0, .09, (1. - fr.y) * S.y); q *= mix(1., .55, seam * n2); q *= mix(1.14, 1., lap);
    float drip = texture2D(uNoise, vec2(wu * .55, vP.y * .03 + r)).r * .6 + b.g * .4, from = smoothstep(.62, 0., 1. - fr.y) * .5 + .5; q = mix(q, vec3(.40, .16, .07), smoothstep(.50, .66, drip * (.72 + .4 * fr.y)) * .75); q = mix(q, vec3(.60, .27, .10), smoothstep(.60, .74, drip * from + .1 * b.r) * .6);
    vec2 g1 = vec2(fract(wu / .17) - .5, (min(abs(sy - .075), 9.)) / .17), g2 = vec2((abs(sx - .075)) / .17, fract(up / .17) - .5); float rv = max(smoothstep(.26 + pw * 5., .16, length(g1)), smoothstep(.26 + pw * 5., .16, length(g2))) * smoothstep(24., 7., vd); q *= 1. + .34 * rv; q *= 1. - .3 * smoothstep(24., 7., vd) * max(smoothstep(.36, .27, length(g1 + vec2(0., .12))), smoothstep(.36, .27, length(g2 + vec2(0., .12)))) * (1. - rv);
    q = mix(q, weed, .55 * smoothstep(.46, .64, b.r * .6 + run.g * .4) * smoothstep(5., 0., vG)); rH = rv * .02 + (1. - seam) * .015 + b.r * .03; rM = .35 * (1. - smoothstep(.5, .6, drip)); shine = .12; wild = .5; }
  else if (id < .45) { float k = wu * 1.55, f = abs(fract(k) - .5), s = fract(sin(floor(k) * 31.7) * 43.7); q *= .93 + .12 * s; q *= mix(vec3(1.05, 1.03, .99), vec3(.82, .86, .92), smoothstep(.44, .66, b.r * .6 + run.g * .4));
#ifdef RICH
    ${rich('cloth', 'vec3(wu, up, 0.)')}
#endif
    glow = .08; wild = 0.; }
  else if (id < .56) { float g = texture2D(uNoise, vec2(wu * .06, vP.y * 1.3) + b.rg * .05).g, r2 = texture2D(uNoise, vP.xz * vec2(.12, 1.3)).g; q *= mix(.70, 1.20, smoothstep(.30, .66, an.y > .7 ? r2 * .7 + b.g * .3 : g)); q = mix(q, vec3(.40, .48, .46), .16 * smoothstep(.45, .65, b.r));
#ifdef RICH
    ${rich('wood', LAID + ' * .5')}
#endif
    wild = .16; rM = .15; }
  else if (id < .61) { float f = abs(dot(V, N)); totalEmissiveRadiance += q * (.42 + .5 * f) * (.55 + .75 * uLight); q *= .5; wild = 0.; }
  else if (id < .68) { float dn = texture2D(uNoise, vP.xz * .31 + vP.y * .27).r, st = run.r * .62 + b.g * .38; q *= mix(vec3(.88, .89, .95), vec3(1.10, 1.07, 1.02), smoothstep(.30, .66, b.g * .5 + dn * .5)); q *= mix(1., .86, smoothstep(.52, .62, run.g) * .6);
    q = mix(q, vec3(.30, .62, .52), .30 * smoothstep(.72, .78, st)); q = mix(q, q * 1.25 + .05, .5 * smoothstep(.60, .66, dn)); q *= mix(.80, 1.24, smoothstep(-.35, .95, N.y)); rH = b.r * .10 + dn * .025; rM = 1. - .7 * smoothstep(.68, .76, st); shine = .30; glow = .15; wild = .30; }
  else if (id < .75) { float ash = step(.73, id), brk = step(.705, id) * (1. - ash); vec2 S = mix(mix(vec2(.95, .53), vec2(.42, .17), brk), vec2(1.25, .62), ash), k = vec2(wu, vP.y) / S + (b.rg - .5) * .22 * (1. - max(ash, brk)); float row = floor(k.y); k.x += mix(fract(sin(row * 17.3) * 43.7) * 5., .5 * mod(row, 2.), max(ash, brk)); vec2 i2 = vec2(floor(k.x), row), fr = fract(k) - .5, ab = abs(fr); float r = fract(sin(dot(i2, vec2(12.9898, 78.233))) * 43758.5453), pw = vd * .0024 * (1. + 2. * brk), nr = mix(near, smoothstep(26., 9., vd), brk), jo = smoothstep(.42 - pw, .48 + pw, max(ab.x + .02, ab.y - .02 * (1. - brk)));
    q *= mix(1., .84 + .30 * r, .35 + .65 * nr); q *= 1. + nr * (.10 * smoothstep(.18, .40, fr.y) - .10 * smoothstep(.18, .40, -fr.y)); q = mix(q, q * vec3(.56, .58, .70), nr * jo);
#ifdef RICH
    ${rich('stone', 'vP * 1.4')} rH += .06 * (1. - jo);
#endif
    q *= mix(vec3(.80, .82, .90), vec3(1.03), smoothstep(.30, .54, run.r)); wild = .9; }
  else if (id < .78) { vec3 R = reflect(-V, normalize(N + (vec3(b.r, b.g, run.r) - .5) * vec3(.34, .22, .34))); float s = .5 + .34 * R.y + .22 * R.x - .10 * R.z + .10 * sin(vP.y * 2.1 + R.y * 3.), w1 = .012 + vd * .0007, hi = smoothstep(.66 - w1, .66 + w1, s), lo = smoothstep(.44 - w1, .44 + w1, s), hot = smoothstep(.80 - w1, .80 + w1, s);
#ifdef ROOM
    hot *= .25; hi *= .6;
#endif
    vec3 g = mix(q * vec3(.50, .38, .36), q, lo); g = mix(g, q * vec3(1.34, 1.32, 1.22) + vec3(.05, .05, .02), hi); q = mix(g, vec3(1., .97, .80), hot * .85); q = mix(q, vec3(.27, .56, .48), .45 * smoothstep(.64, .74, b.r * .6 + run.g * .4));
#ifdef RICH
    ${rich('brass', 'vP * 1.6')}
#endif
    glow = .05 + .25 * hi; shine = .22; wild = .06; rM = .9; }
  else if (id < .84) { vec2 k = vP.xz * vec2(.86, .98) + (b.rg - .5) * .20; float row = floor(k.y); k.x += .5 * mod(row, 2.); vec2 i2 = vec2(floor(k.x), row), ab = abs(fract(k) - .5); float r = fract(sin(dot(i2, vec2(12.9898, 78.233))) * 43758.5453), pw = vd * .004; q *= .86 + .22 * r; q *= mix(vec3(1.), vec3(.56, .58, .68), smoothstep(30., 10., vd) * smoothstep(.44 - pw, .48 + pw, max(ab.x, ab.y))); wild = .7; }
  else if (id < .91) { float f = dot(N, V), e = texture2D(uNoise, vP.xz * .9).r; q *= mix(vec3(.60, .66, .84), vec3(1.16, 1.12, 1.02), smoothstep(.3, .7, e * .4 + .6 * (N.y * .5 + .5))); totalEmissiveRadiance += q * .22 * pow(1. - abs(f), 2.); glow = .10; rM = .35; wild = 0.; }
  else if (id < .945) { float f = 1. - abs(dot(V, N)); q *= mix(vec3(.84, .80, .92), vec3(1.08, 1.04, 1.), smoothstep(.35, .65, b.g)); q = mix(q, .5 + .5 * cos(6.28 * (f * 1.3 + b.r * .5 + vec3(0., .33, .67))), .26 * smoothstep(.1, .7, f)); shine = .3; glow = .08; rH = b.r * .05; rM = .8; wild = .2; }
  else if (id < .96) { vec2 k = vec2(wu, up) * vec2(34., 28.); float hq = abs(fract(k.x) - .5) * 2., fy = fract(k.y - hq * .6) * 2. - 1., st = (1. - pow(abs(fy), 2.6)) * smoothstep(0., .22, hq), n3 = smoothstep(12., 4., vd); q *= mix(.86, .55 + .55 * st, n3); rH = st * .012 * n3; wild = 0.; }
  else if (id < .978) { float g = texture2D(uNoise, vec2(wu * .9, up * .05) + b.rg * .06).g; q *= mix(.78, 1.16, smoothstep(.32, .64, g)); shine = .16; wild = .1; }
  else if (id < .992) { float f = 1. - abs(dot(V, N)), v = texture2D(uNoise, vec2(wu * .5, vP.y * .22)).r; totalEmissiveRadiance += q * (.10 + .5 * pow(f, 2.2) + .18 * smoothstep(.56, .60, v)) * (.35 + .65 * uDay + .4 * uLight); q *= .66 + .5 * v; shine = .55; rM = 1.1; wild = 0.; }
  else { q *= .92 + .15 * smoothstep(.36, .64, b.g); wild = .12; }
#ifdef ROOM
  q *= mix(vec3(.62, .60, .68), vec3(1.), smoothstep(-.05, .5, vP.y - uFire.y + 1.2 + (b.g - .5) * .3) * .6 + .4); q *= mix(vec3(1.), vec3(.42, .36, .44), smoothstep(1.3, 3.8, vP.y - uFire.y) * clamp(uFire.w, 0., 1.)); totalEmissiveRadiance += q * vec3(.17, .12, .07);
#else
#ifndef MOVES
  { float tops = smoothstep(.30, .92, vNw.y), m = tops * smoothstep(.55, .67, b.g * .62 + b.r * .28 + .10 * vNw.y) + .8 * smoothstep(.6, .0, foot) * step(an.y, .8) * smoothstep(.40, .62, b.r + .15); q = mix(q, weed, clamp(m * wild, 0., 1.) * .8); } // weed on whatever looks up, and round the foot of things
  q *= mix(vec3(.60, .70, .82), vec3(1.), smoothstep(-.10, .8, foot));
  totalEmissiveRadiance += lamplight(vP) * q * .62;
#endif
  totalEmissiveRadiance += q * vec3(.07, .15, .17) * max(0., .35 - vNw.y) * (.35 + .65 * uDay); // light comes back up from the sand: here one looks at everything from underneath
#endif
  float Fr = pow(1. - abs(dot(V, N)), 3.); totalEmissiveRadiance += uSkyTint * Fr * shine; totalEmissiveRadiance += q * glow * (.30 + uDay);
  { vec3 fd = uFire.xyz - vP0; float fl = length(fd); totalEmissiveRadiance += uFireCol * q * uFire.w * smoothstep(uReach, 1., fl) * (.35 + .65 * max(dot(fd / fl, N), 0.)); }
  diffuseColor.rgb = q;`;
/** The bumps rich.js found (high), and the painted shine of metal, glass and shell. */
const BUMP = `#include <normal_fragment_maps>
  vec3 rN = normal;
#ifdef RICH
  { vec3 dx = dFdx(-vViewPosition), dy = dFdy(-vViewPosition), r1 = cross(dy, normal), r2 = cross(normal, dx); float dt = dot(dx, r1), hx = clamp(dFdx(rH), -length(dx) * 1.2, length(dx) * 1.2), hy = clamp(dFdy(rH), -length(dy) * 1.2, length(dy) * 1.2); normal = normalize(abs(dt) * normal - sign(dt) * (hx * r1 + hy * r2)); }
#endif`;
const SHINE = `#if NUM_DIR_LIGHTS > 0
  if (rM > .1) { vec3 v0 = normalize(vViewPosition), hv = normalize(directionalLights[0].direction + v0); float sp = pow(max(dot(normalize(mix(rN, normal, .3)), hv), 0.), 46.); outgoingLight += (directionalLights[0].color * .32 + diffuseColor.rgb * .25) * smoothstep(.30, .62, sp) * .75 * min(rM, 1.3); }
#endif
float rimF =`;

let dot = null; const softDot = () => (dot ||= (() => { const n = 32, d = new Uint8Array(n * n * 4); for (let i = 0; i < n * n; i++) { const l = Math.hypot((i % n + 0.5) / n - 0.5, (Math.floor(i / n) + 0.5) / n - 0.5) * 2, a = Math.max(0, 1 - l) ** 2 * 255; d.set([a, a, a, 255], i * 4); } const t = new THREE.DataTexture(d, n, n); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t; })());
/** The picture LAMPLIGHT reads. */
function glowMap(U, layout, lamps) {
  const B = layout.BOUNDS, x0 = B.minX - 8, z0 = B.minZ - 8, C = 0.8, W = Math.ceil((B.maxX + 8 - x0) / C), H = Math.ceil((B.maxZ + 8 - z0) / C), D = new Uint8Array(W * H * 4), w = new Float32Array(W * H);
  for (const p of lamps) { if (p.indoors || p.y < -46) continue; const r = p.wide || 6, { x, y, z } = p, hi = y > 9; for (let j = Math.max(0, Math.floor((z - r - z0) / C)); j <= Math.min(H - 1, (z + r - z0) / C); j++) for (let i = Math.max(0, Math.floor((x - r - x0) / C)); i <= Math.min(W - 1, (x + r - x0) / C); i++) { const d = Math.hypot(x0 + (i + 0.5) * C - x, z0 + (j + 0.5) * C - z) / r; if (d >= 1) continue; const k = (j * W + i) * 4, a = (1 - d) ** 2 * (1 + 0.6 * d) * 235, c = hi ? k + 1 : k; D[c] = Math.min(255, D[c] + a); if (hi && a >= w[k / 4]) { w[k / 4] = Math.max(a, 1e-3); D[k + 2] = clamp((y - 1.6) / 64) * 255; } } }
  const t = new THREE.DataTexture(D, W, H); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; U.uLampMap.value = t; U.uLampRect.value.set(x0, z0, 1 / (W * C), 1 / (H * C));
}

/* ------------------------------------------------------------------ many small things, each in one draw call */
const lath = (pts, n) => new THREE.LatheGeometry(pts.map(([a, b]) => new THREE.Vector2(a, b)), n).toNonIndexed(), painted = (g, c) => { const k = new THREE.Color(c), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([k.r, k.g, k.b], i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; }, joined = (list) => { const g = new THREE.BufferGeometry(); for (const k of ['position', 'normal', 'color']) g.setAttribute(k, new THREE.Float32BufferAttribute(list.flatMap((q) => [...q.attributes[k].array]), 3)); return g; };
/** A glass float with a light in it, in a brass cap, hanging from its ring at y 0. */
function createFloats(U, wet) {
  const list = [], plain = () => joined([painted(lath([[0.001, -0.66], [0.21, -0.55], [0.262, -0.4], [0.21, -0.25], [0.001, -0.15]], 6), 0xffffff), painted(lath([[0.15, -0.2], [0.001, -0.06]], 5), 0x9a6a2c)]), fine = (n) => joined([painted(lath([[0.001, -0.66], [0.13, -0.625], [0.228, -0.53], [0.262, -0.4], [0.228, -0.27], [0.13, -0.175], [0.1, -0.16]], n), 0xffffff), painted(lath([[0.15, -0.205], [0.135, -0.13], [0.06, -0.085], [0.001, -0.08]], 8), 0x9a6a2c), painted(new THREE.TorusGeometry(0.045, 0.014, 4, 8).translate(0, -0.045, 0).toNonIndexed(), 0x9a6a2c)]); let flock = null;
  return {
    list, add(p, s = 1, c = 0xffb45a) { list.push({ p: p.clone(), s, c }); },
    build(kit) {
      const mat = wet(patch(toon(0xffffff, { vertexColors: true, rim: 0.7 }), 'd-float', (s) => { Object.assign(s.uniforms, { uTime: U.uTime, uLight: U.uLight });
        s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime; varying float vLit;').replace('#include <begin_vertex>', 'vec3 transformed = position; { float ph = uTime * 1.1 + instanceMatrix[3].x * 2.1 + instanceMatrix[3].z * 1.3; transformed.x -= position.y * .15 * sin(ph); transformed.z -= position.y * .12 * cos(ph * .8); vLit = step(.9, color.r) * (.55 + .7 * exp(-pow((position.y + .42) * 5.5, 2.))); }');
        s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uLight; varying float vLit;').replace('#include <color_fragment>', '#include <color_fragment>\n{ float f = pow(abs(dot(normalize(vNormal), normalize(vViewPosition))), 2.); totalEmissiveRadiance += (diffuseColor.rgb * (.6 + .5 * uLight) + vec3(1., .9, .7) * f * .35) * vLit; diffuseColor.rgb *= mix(1., .3, step(.1, vLit)); }' + nearFade('1.8', '.9')); }));
      const D = new THREE.Object3D(); for (const w of list) kit.flames.add(w.p.clone().setY(w.p.y - 0.4 * w.s), w.s * 1.7, w.c, false);
      const items = list.map((w, i) => { D.position.copy(w.p); D.rotation.set(0, i * 1.7, 0); D.scale.setScalar(w.s); D.updateMatrix(); return { m: D.matrix.clone(), x: w.p.x, y: w.p.y - 0.4 * w.s, z: w.p.z, r: 0.5 * w.s, c: new THREE.Color(w.c) }; }), near = kit.G.quality === 'high' ? 34 : 15;
      for (const k of [(flock = new Flock(fine(kit.G.quality === 'high' ? 14 : 9), mat, items, { far: near, name: 'floats' })), new Flock(plain(), mat, items, { near, far: 60, name: 'floats_far' })]) { kit.lights.push(k); kit.outdoors.add(k.mesh); }
    }, get flock() { return flock; },
  };
}
/** Chains, link in link. */
function createLinks(wet) {
  const items = [], runs = [], D = new THREE.Object3D(), Y = new THREE.Vector3(0, 1, 0), T = new THREE.Vector3(), Q = new THREE.Quaternion();
  /** Where the links of a chain lie: from a to b, s long each, hanging through by sag. */
  const lay = (a, b, s, sag, put) => { const L = a.distanceTo(b) * (1 + 2.6 * (sag / Math.max(0.1, a.distanceTo(b))) ** 2), n = Math.max(1, Math.round(L / (s * 0.74))), at = (t, o) => { o.lerpVectors(a, b, t); o.y -= sag * 4 * t * (1 - t); return o; }, p = new THREE.Vector3(), q = new THREE.Vector3(); for (let i = 0; i < n; i++) { at((i + 0.02) / n, p); at((i + 0.98) / n, q); T.subVectors(q, p).normalize(); Q.setFromUnitVectors(Y, T); D.position.addVectors(p, q).multiplyScalar(0.5); D.quaternion.copy(Q).multiply(new THREE.Quaternion().setFromAxisAngle(Y, (i % 2) * 1.5708 + 0.4)); D.scale.setScalar(s); D.updateMatrix(); put(D.matrix, D.position, i); } return n; };
  return {
    lay, items, add(a, b, { s = 0.6, sag = 0, c = 0xffffff } = {}) { const k = new THREE.Color(c), from = items.length; lay(a, b, s, sag, (m, p) => items.push({ m: m.clone(), x: p.x, y: p.y, z: p.z, r: s * 0.6, c: k })); return items.slice(from); },
    /** For something that moves: a chain of its own; set(a, b, sag) lays it anew. */ loose(kit, n, s, c = 0x5a5c70) { const mine = Array.from({ length: n }, () => ({ m: new THREE.Matrix4(), x: 0, y: 0, z: 0, r: s, c: new THREE.Color(c), off: true })); items.push(...mine); return { list: mine, set(a, b, sag = 0) { let k = 0; for (const q of mine) q.off = true; lay(a, b, s, sag, (m, p, i) => { const q = mine[i]; if (!q) return; q.m.copy(m); q.x = p.x; q.y = p.y; q.z = p.z; q.off = false; k++; }); kit.stale = true; return k; }, hide() { for (const q of mine) q.off = true; kit.stale = true; } }; },
    build(kit) {
      if (!items.length) return; const shape = new THREE.CatmullRomCurve3([[0.2, 0.2], [0.13, 0.42], [0, 0.5], [-0.13, 0.42], [-0.2, 0.2], [-0.2, -0.2], [-0.13, -0.42], [0, -0.5], [0.13, -0.42], [0.2, -0.2]].map(([x, y]) => new THREE.Vector3(x, y, 0)), true), high = kit.G.quality === 'high', link = (a, b) => { const g = new THREE.TubeGeometry(shape, a, 0.082, b, true); g.deleteAttribute('uv'); return painted(g, 0x5a5c70); }, near = high ? 40 : 18;
      const mat = wet(patch(toon(0xffffff, { vertexColors: true, rim: 0.8 }), 'd-link', (s) => { s.uniforms.uNoise = kit.U.uNoise; s.uniforms.uPlayer = kit.U.uPlayer; s.uniforms.uNear = kit.U.uNear; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vQ;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvQ = (instanceMatrix * vec4(position, 1.)).xyz;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vQ; uniform vec3 uPlayer; uniform float uNear; uniform sampler2D uNoise;').replace('#include <color_fragment>', '#include <color_fragment>\n' + nearFade('2.6 * uNear * uNear', '1.3 * uNear * uNear') + between('1.0 * uNear * uNear', '.5 * uNear * uNear').replaceAll('vP', 'vQ') + '{ float a = texture2D(uNoise, vQ.xy * .23 + vQ.z * .17).g, b = texture2D(uNoise, vQ.zy * .9).r; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.42, .17, .08), .8 * smoothstep(.44, .60, a)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.70, .34, .14), .7 * smoothstep(.55, .66, b) * smoothstep(.40, .56, a)); }'); }));
      for (const k of [new Flock(link(high ? 14 : 10, high ? 5 : 4), mat, items, { far: near, ink: 1.6, inkFar: near, cast: true, name: 'chains' }), new Flock(link(high ? 7 : 5, 3), mat, items, { near, far: high ? 60 : 40, name: 'chains_far' }), new Flock(link(4, 2), mat, items, { near: high ? 60.4 : 40.4, far: 110, name: 'chains_dim' })]) { kit.lights.push(k); kit.outdoors.add(k.mesh); }
    },
  };
}
/** Bubbles that rise by themselves: one draw call for all of them. */
function createBubbles(U) {
  const pos = [], a = [], rnd = (() => { let s = 77; return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646; })();
  return {
    add(p, { h = 6, n = 8, s = 0.14, r = 0.1, up = 1.4 } = {}) { for (let i = 0; i < n; i++) { const q = rnd() * 6.283, d = Math.sqrt(rnd()) * r; pos.push(p.x + Math.sin(q) * d, p.y, p.z + Math.cos(q) * d); a.push((i + rnd() * 0.7) / n, h * (0.75 + rnd() * 0.25), up * (0.8 + rnd() * 0.4), s * (0.35 + rnd() * 0.8)); } },
    build(kit) { if (!pos.length) return; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('a', new THREE.Float32BufferAttribute(a, 4)); const m = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: U.uTime, px: kit.px, uFogNF: U.uFogNF, uDay: U.uDay }, vertexShader: 'attribute vec4 a; uniform float t, px; uniform vec2 uFogNF; varying float vO; void main(){ vec3 p = position; float k = fract(a.x + t * a.z / a.y); p.y += k * a.y; float w = .1 + k * .35; p.x += sin(k * 11. + a.x * 40.) * w; p.z += cos(k * 9. + a.x * 50.) * w; vec4 e = modelViewMatrix * vec4(p, 1.); vO = smoothstep(0., .05, k) * (1. - smoothstep(.85, 1., k)) * (1. - smoothstep(uFogNF.x + 20., min(uFogNF.y, 70.), -e.z)) * smoothstep(.4, 1.6, -e.z); gl_Position = vO < .01 ? vec4(2., 2., 2., 1.) : projectionMatrix * e; gl_PointSize = min(60., a.w * (.6 + k) * px / -e.z); }',
      fragmentShader: 'uniform float uDay; varying float vO; void main(){ vec2 q = gl_PointCoord * 2. - 1.; float l = length(q); if (l > 1.) discard; float r = smoothstep(.62, .9, l) * (1. - smoothstep(.93, 1., l)), s = smoothstep(.26, .14, length((q + vec2(.34, .36)) * vec2(1., 1.5))); gl_FragColor = vec4(vec3(.86, 1., .98) * (.45 + .55 * uDay), (.10 + .75 * r + .9 * s) * vO); }' })); m.frustumCulled = false; m.renderOrder = 5; m.name = 'risers'; kit.outdoors.add(m); },
  };
}

export function createKit(G, U, phys, field, group, layout) {
  for (const [k, v] of Object.entries({ uDay: 1, uTime: 0, uGust: 0.3, uLight: 0, uAwake: 1, uLampMap: null, uReach: 9 })) U[k] ||= { value: v }; U.uLampRect ||= { value: new THREE.Vector4(0, 0, 1, 1) }; U.uFire ||= { value: new THREE.Vector4(0, -999, 0, 0) }; U.uFireCol ||= { value: new THREE.Color().setRGB(1, 0.62, 0.3) }; U.uSkyTint ||= { value: new THREE.Color(0x9fe0e0) }; U.uFogNF ||= { value: new THREE.Vector2(16, 96) };
  const high = G.quality === 'high', plainest = G.quality === 'low', wet = U.wet || ((m) => m), dryId = (x, y, z) => { const id = layout.dryIn?.(x, y + 0.6, z); return id ? CHUNKS.indexOf(id) : -1; };
  /** Which piece of the land a place belongs to. */
  const chunkAt = (x, y, z) => { if (y < -46) { const H = layout.HOLDS || {}; let best = HOLD0, d = 1e9; HOLDS.forEach((id, i) => { const at = H[id]?.at; if (!at) return; const q = Math.hypot(at[0] - x, at[2] - z); if (q < d) { d = q; best = HOLD0 + i; } }); return best; } const s = layout.shore?.(x, z) ?? 'home'; return s === 'pots' ? 2 : x > 62 ? (z < 36 ? 3 : 4) : x < -34 && z > 6 && z < 80 ? 0 : 1; };
  let now = null; class Pieces extends Batch {
    constructor(o) { super({ cell: 1, ...o }); } frame(x, y, z, ...r) { const f = super.frame(x, y, z, ...r); f.cx = CODE + this.which(x, y, z); return f; } which(x, y, z) { return chunkAt(x, y, z); }
    bucket(x, z, layer = 'main') { return super.bucket((x >= CODE ? x - CODE : chunkAt(x, 5, z)) + 0.5, 0.5, now || (this.merged ? 'mid' : layer)); }
  }
  class Mids extends Pieces { get merged() { return true; } } class Rooms extends Mids { which(x, y, z) { const r = dryId(x, y, z); return r < 0 ? chunkAt(x, y, z) : r; } }

  const solidWith = (key, extra, defs = '') => wet(patch(toon(0xffffff, { vertexColors: true, rim: 0.5 }), key + (high ? '-h' : plainest ? '-l' : ''), (s) => {
    for (const k of ['uNoise', 'uField', 'uRect', 'uPlayer', 'uLight', 'uDay', 'uTime', 'uSkyTint', 'uFire', 'uFireCol', 'uReach', 'uLampMap', 'uLampRect', 'uNear']) s.uniforms[k] = U[k];
    const moves = defs.includes('MOVES'); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP, vP0, vNw, vN7; varying float vG; uniform sampler2D uField; uniform vec4 uRect;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvP = position; vNw = normal; ' + (moves ? '{ vec4 p7 = vec4(position, 1.); vec3 n7 = normal;\n#ifdef USE_INSTANCING\np7 = instanceMatrix * p7; n7 = mat3(instanceMatrix) * n7;\n#endif\nvP0 = (modelMatrix * p7).xyz; vN7 = normalize(mat3(modelMatrix) * n7); } vG = 9.;' : 'vP0 = position; vN7 = normal; vG = position.y - textureLod(uField, (position.xz - uRect.xy) * uRect.zw, 0.).r;')); // vG: height above the ground
    s.fragmentShader = defs + (high ? '#define RICH\n' : '') + s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vP, vP0, vNw, vN7; varying float vG; uniform sampler2D uNoise; uniform float uDay, uReach, uNear; uniform vec4 uFire; uniform vec3 uFireCol, uPlayer, uSkyTint; float rH = 0., rM = 0.;\n${LAMPLIGHT}${high ? LIB : ''}`).replace('#include <color_fragment>', `#include <color_fragment>\n${extra}${PAINT}`).replace('#include <normal_fragment_maps>', BUMP).replace('float rimF =', plainest ? 'float rimF =' : SHINE);
  }));
  const solidMat = solidWith('d-solid', ''), thinMat = solidWith('d-thin', nearFade()), slimMat = solidWith('d-slim', between('1.15', '.55')), roomMat = solidWith('d-room', nearFade('1.8 * uNear', '.9 * uNear'), '#define ROOM\n'), moveMat = solidWith('d-move', nearFade('1.1', '.5'), '#define MOVES\n');
  const slimInk = (mat) => { const m = mat.clone(), k = mat.customProgramCacheKey; m.onBeforeCompile = (s, r) => { mat.onBeforeCompile(s, r); s.uniforms.uPlayer = U.uPlayer; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP = position;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vP; uniform vec3 uPlayer;').replace('#include <color_fragment>', '#include <color_fragment>\n' + between('1.5', '.9')); }; m.customProgramCacheKey = () => k.call(mat) + '-slim'; return m; };
  const clothMat = wet(patch(toon(0xffffff, { vertexColors: true, rim: 0.3, side: THREE.DoubleSide }), 'd-cloth', (s) => { // slow, and all of it: under water nothing flaps
    Object.assign(s.uniforms, { uTime: U.uTime, uGust: U.uGust, uDay: U.uDay, uNear: U.uNear }); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aSway; uniform float uTime, uGust;').replace('#include <begin_vertex>', 'vec3 transformed = position; { float ph = uTime * .9 + position.x * .5 + position.z * .5 - aSway * 1.6; transformed += aSway * vec3(.24 * sin(ph) + .2 * uGust, .07 * sin(ph * 1.3), .22 * cos(ph * .83)); }');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uDay, uNear;').replace('#include <color_fragment>', '#include <color_fragment>\n' + nearFade('3. * uNear', '1.6 * uNear') + 'totalEmissiveRadiance += diffuseColor.rgb * .16 * (.3 + uDay);'); }));
  const lit = (m) => patch(m, 'd-lit', (s) => { s.uniforms.uLight = U.uLight; s.uniforms.uDay = U.uDay; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vNl, vVl;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvNl = normalMatrix * normal; vVl = -(modelViewMatrix * vec4(position, 1.)).xyz;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uLight, uDay; varying vec3 vNl, vVl;').replace('#include <color_fragment>', '#include <color_fragment>\nif (diffuseColor.b > diffuseColor.r) diffuseColor.rgb *= mix(vec3(.16, .26, .50), vec3(mix(.8, 1.25, smoothstep(.5, 1., dot(normalize(vNl), normalize(vVl))))), uDay); else { float f = clamp(dot(normalize(vNl), normalize(vVl)), 0., 1.); diffuseColor.rgb = mix(diffuseColor.rgb * vec3(1.08, .80, .34), mix(diffuseColor.rgb, vec3(1., .97, .80), .7), smoothstep(.50, .98, f)) * (1. + .2 * uLight); }'); }); // a pane bulges: white in the middle, amber at the rim. A blue one is the sea, seen from inside
  const paneMat = wet(seeThrough(lit(new THREE.MeshBasicMaterial({ vertexColors: true })), U)), glowMat = wet(patch(new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }), 'd-glow', (s) => { s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n' + nearFade('1.1', '.5')); })), out = new THREE.Group(), inn = new THREE.Group(); out.name = 'outdoors'; inn.name = 'inside'; group.add(out, inn);
  /** An ink line, in the water like everything else. */ const inks = new Map(), sea = (m) => { if (!U.wet) return m; if (!inks.has(m)) { const c = m.clone(); c.onBeforeCompile = m.onBeforeCompile; c.customProgramCacheKey = m.customProgramCacheKey; inks.set(m, wet(c)); } return inks.get(m); };
  /** For things that move: one mesh and its ink, with the same paints. frame(...) as in any batch, then bake() gives [mesh, hull]; put the hull into the mesh. */
  class Plain extends Batch { constructor() { super({ cell: Infinity }); } bake(mat = moveMat) { const [c] = this.build(mat, { ink: 2 }); return [c.mesh, c.hull].filter(Boolean).map((m) => { m.matrixAutoUpdate = true; if (m.userData.isOutline) m.material = sea(m.material); return m; }); } }
  const shown = {}, dens = {}, piece = (o = {}) => new Pieces(o);
  const kit = {
    G, U, phys, field, layout, group, outdoors: out, inside: inn, wet, solidMat, slimMat, roomMat, moveMat, paneMat, glowMat, clothMat, Plain, chunkAt,
    solid: piece({ sieved: true }), thin: new Mids({ sieved: true }), slim: new Mids({ sieved: true }), room: new Rooms({ sieved: true }), cloth: piece({ sway: true }), pane: new Mids({ sieved: true }), glow: new Mids(), lines: new Lines(),
    windows: createWindows(U), lanterns: createFloats(U, wet), links: createLinks(wet), bubbles: createBubbles(U), flames: createFlames(U), lights: [], lamps: [], halos: [], /* { p, k how brightly, reach metres, c }; p about a metre over the floor */ fires: [], things: {}, gates: {}, tickers: [], smoke: [], spots: {}, marks: [], singers: [], courses: {}, herds: [],
    /** Pixels a metre is high, a metre away (for points). */ px: { value: 600 }, stale: true, sealed: new Set(['kettleRoom', 'wynRoom']), /** The sealed room the lens is in, or null. */ indoors: null,
    /** Two versions of one thing: near() builds what is there up to CUT metres away, far() the plain one that stands in for it beyond. */ lod(near, far) { now = 'near'; near(); now = 'far'; far(); now = null; },
    y: (x, z) => phys.terrain(x, z), v: (x, y, z) => new THREE.Vector3(x, y, z), /** Which room with air p is in, or null. */ inRoom: (p) => layout.dryIn?.(p.x, p.y, p.z) || null, inHold: (p) => !!kit.inRoom(p),
    /** A round soft glow in the water: a sprite, so that it can be switched (visible) or dimmed (material.opacity). */ aura(p, s, c = 0xffc878, o = 0.6, den) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: softDot(), color: c, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); m.position.copy(p); m.scale.setScalar(s); m.name = 'aura'; /* gone when the lens is in it: it would lie over the whole picture */ const full = m.material.color.clone(), w = m.matrixWorld.elements; m.onBeforeRender = (_r, _s, cam) => { const e = cam.matrixWorld.elements; m.material.color.copy(full).multiplyScalar(clamp((Math.hypot(w[12] - e[12], w[13] - e[13], w[14] - e[14]) / s - 0.4) / 0.8)); }; (den ? kit.den(den) : out).add(m); return m; },
    /** A group for what moves in a sealed room: there only while the lens is in it. */ den(id) { return (dens[id] ||= (() => { const g = new THREE.Group(); g.name = id; g.visible = false; inn.add(g); return g; })()); },
    on(id, f) { shown[id] = f; }, show(id, v = true, now) { shown[id]?.(v, now); },
    many(name, draw, places, { colours = null, reach = 40, into = out, cast = false, mat = moveMat, den } = {}) {
      const P = new Plain(); draw(P.frame(0, 0, 0)); const C = new THREE.Color(), [m, hull] = P.bake(mat); const items = places.map((M, i) => { const e = M.elements; return { m: M, x: e[12], y: e[13], z: e[14], r: 1.2 * M.getMaxScaleOnAxis(), c: colours ? C.set(colours[i % colours.length]).clone() : undefined }; }), f = new Flock(m.geometry, m.material, items, { far: reach, ink: hull ? 1.6 : 0, inkFar: reach * 0.4, cast, name }); if (den) f.den = den; (den ? kit.den(den) : into).add(f.mesh); kit.lights.push(f); return f;
    },
    /** A gate you can see: pose(k) puts its parts where they are at k 0 shut .. 1 open. */
    swing(id, parts, pose, at, { time = 1.1, far = 90, open = null } = {}) { let want = 0, k = 0; const e = () => k * k * (3 - 2 * k); pose(0); kit.gates[id] = { get open() { return want > 0; }, set(o, now) { want = o ? 1 : 0; if (now) { k = want; pose(e()); } else open?.(want); } }; kit.tickers.push((dt, t, dark, p, cam) => { const d = cam.position.distanceTo(at); for (const g of parts) { g.visible = d < far; for (const c of g.children) if (c.userData.isOutline) c.visible = d < 34; } if (k === want) return; k = want > k ? Math.min(1, k + dt / time) : Math.max(0, k - dt / time); pose(e()); }); },
  };
  /** Bakes every batch into the few big meshes the game draws. */
  const bake = () => {
    const chunks = [], flat = { ink: 0, cast: false, receive: false };
    const add = (list, ink) => { for (const c of list) { c.at = +c.mesh.name.split('_')[1]; if (c.hull) c.hull.material = ink ? wet(ink(c.hull.material)) : sea(c.hull.material); chunks.push(c); (c.at >= ROOM0 ? inn : out).add(c.mesh); if (c.hull) (c.at >= ROOM0 ? inn : out).add(c.hull); } return list; };
    add(kit.solid.build(solidMat)); for (const c of add(kit.thin.build(thinMat), fadingInk)) c.layer = 'mid'; add(kit.slim.build(slimMat), slimInk); add(kit.room.build(roomMat)); const flags = add(kit.cloth.build(clothMat, { ink: 0, receive: false })); for (const c of add(kit.pane.build(paneMat, flat))) c.pane = true; add(kit.glow.build(glowMat, flat));
    for (const w of kit.windows.list) w.n = new THREE.Vector3(0, 0, 1).transformDirection(w.m); if (kit.windows.list.length) kit.windows.build(kit); kit.lanterns.build(kit); kit.links.build(kit); kit.bubbles.build(kit); kit.flames.build(kit); { const l = kit.lines.build(); wet(l.material); out.add(l); } glowMap(U, layout, kit.lamps);
    const eye0 = new THREE.Vector3(1e9, 0, 0), way = new THREE.Vector3(), way0 = new THREE.Vector3(), size = new THREE.Vector2();
    kit.tickers.unshift((dt, t, dark, p, cam) => { const e = cam.position; U.uLight.value = 0.3 + 0.7 * clamp(dark * 1.3); { const id = kit.inRoom(e), now = kit.sealed.has(id) ? id : null; if (now !== kit.indoors) kit.stale = true; kit.indoors = now; } out.visible = !kit.indoors; for (const id in dens) dens[id].visible = !kit.sealed.has(id) || kit.indoors === id; kit.windows.update(cam, dark, dt); if (G.renderer) kit.px.value = G.renderer.getDrawingBufferSize(size).y * cam.projectionMatrix.elements[5] / 2;
      cam.getWorldDirection(way); if (kit.stale || eye0.distanceToSquared(e) > 0.5 || way0.dot(way) < 0.9992) { kit.stale = false; eye0.copy(e); way0.copy(way); const f = widely(cam), most = U.uFogNF.value.y + 2; for (const k of kit.lights) if (k.den === undefined || k.den === kit.indoors) k.pack(f, e, Math.min(k.far, most)); }
      let fire = null, best = 1e9; const here = kit.inRoom(p); for (const f of kit.fires) { if ((f.room ??= kit.inRoom(f.p) || '') && f.room !== here) continue; const d = f.p.distanceTo(p) / f.reach; if (d < 1.4 && d < best) { best = d; fire = f; } } const F = U.uFire.value, mine = fire && F.x === fire.p.x && F.y === fire.p.y && F.z === fire.p.z, to = mine ? fire.k * (0.93 + 0.05 * Math.sin(t * 9.1) + 0.03 * Math.sin(t * 23.7)) : 0; F.w += (to - F.w) * (1 - Math.exp(-dt * 7)); if (fire && !mine && F.w < 0.03) { F.set(fire.p.x, fire.p.y, fire.p.z, F.w); U.uReach.value = fire.reach; if (fire.c) U.uFireCol.value.set(fire.c); else U.uFireCol.value.setRGB(1, 0.62, 0.3); } });
    for (const k of kit.lights) if (k.hull) k.hull.material = wet(fadingInk(k.hull.material)); /* the line goes before the thing does, or a black ring is left before the lens */
    /* what is drawn of the big meshes from here */
    const sieved = chunks.filter((c) => c.sieve), last = new THREE.Vector3(1e9, 0, 0), look = new THREE.Vector3(), look0 = new THREE.Vector3(), sun = { x: 1, z: 0, long: 0 }; let turn = 0, room0 = -1;
    const apart = (c, p) => (c.box ||= new THREE.Box3().setFromBufferAttribute(c.mesh.geometry.attributes.position)).distanceToPoint(p);
    const sift = (camera, me, level = G.quality || 'med') => {
      const reach = REACH[level] || REACH.med, fine = FINE[level] || FINE.med, cut = CUT[level] || CUT.med, e = camera.position, away = (x, y, z) => (x - e.x) ** 2 + (y - e.y) ** 2 + (z - e.z) ** 2 > (cut + 1) ** 2, deep = e.y < -46, inside = kit.indoors ? CHUNKS.indexOf(kit.indoors) : -1, sealed = (i) => i >= ROOM0 && kit.sealed.has(CHUNKS[i]);
      for (const c of chunks) { const seen = inside >= 0 ? c.at === inside : !sealed(c.at) && deep === (c.at >= HOLD0 && c.at < ROOM0), d = seen ? apart(c, e) : 1e9, [solidTo, inkTo, castTo] = reach[c.layer] || reach.main; c.mesh.visible = seen && d < Math.min(solidTo, U.uFogNF.value.y + 2); if (c.hull) c.hull.visible = seen && d < inkTo; c.mesh.castShadow = !!c.sieve && c.layer !== 'near' /* the plain one throws the shadow of both */ && !c.pane && c.at < HOLD0 && seen && apart(c, me) < castTo * 0.6; }
      camera.getWorldDirection(look); let left = room0 !== inside || last.distanceToSquared(e) > 100 || look0.dot(look) < 0.8 ? 99 : 3; room0 = inside; last.copy(e); look0.copy(look); const n = sieved.length, S0 = U.uSunDir?.value, flat2 = (S0 && Math.hypot(S0.x, S0.z)) || 1; sun.x = S0 ? S0.x / flat2 : 1; sun.z = S0 ? S0.z / flat2 : 0; sun.long = Math.min(48, (7 * flat2) / Math.max(0.06, Math.abs(S0?.y ?? 1)));
      for (let i = 0; i < n && left; i++) { const c = sieved[(turn + i) % n]; if (!c.mesh.visible && !c.mesh.castShadow) continue; const cast = c.mesh.castShadow, k = level + cast; if (!c.sieve.stale(e, look, k, apart(c, e))) continue; const f = { ...(fine[c.layer] || fine.main) }; if (c.layer === 'near') { f.upto = cut; f.part = fine.mid.part; } else if (c.layer === 'far') { f.only = away; f.inked = 0; f.round = fine.mid.round; f.cast = fine.mid.cast; } f.haze = (f.haze ?? 0.0033) + 0.004; if (!cast) f.round = 0; c.sieve.sift(camera, me, sun, k, f); if (!--left) turn = (turn + i + 1) % n; }
      for (const c of sieved) { if (!c.sieve.shade[1]) c.mesh.castShadow = false; if (!c.sieve.seen && !(c.mesh.castShadow && c.sieve.shade[1])) c.mesh.visible = false; if (c.hull && !c.sieve.inked) c.hull.visible = false; }
    };
    return { chunks, flags, sift };
  };
  return { kit, bake };
}
