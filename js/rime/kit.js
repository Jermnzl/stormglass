// What the builders of the Rime are handed: the isle's batches in one shader, with materials for a land under snow. Painted clapboards, bare wood, sawn blocks of ice, brick, gilt, snow itself; and whatever lies
// flat out of doors has snow on it by itself. Windows are Tapersea's, with a sash that goes up a hand's breadth. Shapes are in js/rime/parts.js. town5 owns this file; mine5 builds with it too.
//   kit.solid / thin / slim / cloth / pane / glow / lines   as in js/eye/kit.js      kit.room   things under a roof: no snow falls on them      kit.nod   things that lie on Old Nod and go when it gets up
//   kit.lamps.push(p)   a lamp: it also throws its light on the snow round it (U.uGlow, below)      kit.halos, kit.smoke, kit.flames, kit.lanterns   as there
//   U.uWindows 0..1   js/rime/index.js world.setWindows -> kit.setWindows(k, now).  Every window has its turn: Tansy's first (it alone up to 0.03), then all Muffle from hers outward, then all Tenpenny
//   U.uGlow, U.uGlowRect, LAMPLIGHT   lamplight and window light as a picture of the whole land from above. Any shader that wants it: put LAMPLIGHT before main and add lamplight(worldPos, metresOverGround) * colour to what shines
import * as THREE from 'three';
import { toon } from '../core/toon.js';
import { Batch, Lines, patch, nearFade, thin, clamp, smooth, fadingInk, STRATA, COURSED, FLAGS, LEAF } from '../world/util.js';
import { between, seeThrough } from '../vitrine/kit.js';
import { createWindows, createLanterns, createFlames } from '../tapersea/lights.js';

/** Paint ids. HULL, SAIL, DRIFT, COURSED, ASHLAR, FULGUR are where js/eye/kit.js has them, so everything in js/eye/parts.js can be used here. */
export const HULL = 0.15, PLANK = HULL, SAIL = 0.38, DRIFT = 0.5, WOODEN = DRIFT, /* sawn blocks, light in them */ ICE = 0.62, BRICK = 0.715, ASHLAR = 0.735, /* gold paint over old wood */ GOLD = 0.77, SNOW = 0.94, /* icicles, bottles */ FULGUR = 0.98;
export { STRATA, COURSED, FLAGS, LEAF };
/** The snow of this land in the light. The ground's is the same. */
export const WHITE = 0xf1f5fb;

/** One chunk each: 0 Muffle and the landing, 1 the wall, 2 the Long White, 3 its east with the firs, 4 Tenpenny and the hill. */
export const quarter = (x, z) => (z < -36 && x > -20 ? 4 : x < -37 ? 0 : x < -27 ? 1 : x < 44 ? 2 : 3);
/** Snow throws no shadow of its own: what it lies on does that already, and a soft slope in a low sun would only shade itself in ripples. */
const quiet = (o) => (o?.paint === SNOW && o.cast === undefined ? { ...o, cast: false } : o);
class Quarters extends Batch { put(b, g, c, m, o) { return super.put(b, g, c, m, quiet(o)); } bucket(x, z, layer = 'main') { return super.bucket((quarter(x, z) + 0.5) * this.cell, 1, layer); } }
/** Things under a roof: Tansy's kitchen is a chunk of its own, drawn only from near by. */
class Rooms extends Batch { bucket(x, z) { return super.bucket((x < -74.9 ? 9.5 : quarter(x, z) + 0.5) * this.cell, 1, x < -74.9 ? 'detail' : 'mid'); } }
class Slim extends Batch { put(b, g, c, m, o) { return super.put(b, g, c, m, quiet(o)); } bucket(x, z) { return super.bucket((quarter(x, z) + 0.5) * this.cell, 1, 'mid'); } }
/** How small a thing may get before it is left out (Sieve, js/world/util.js), by quality and layer. */
export const FINE = {
  low: { main: { part: 0.011, line: 0.024, inked: 40, cast: 9, round: 0 }, mid: { part: 0.017, line: 0.03, inked: 24, cast: 9, round: 0 }, detail: { part: 0.024, line: 0.04, inked: 14, cast: 9, round: 0, upto: 24 } },
  med: { main: { part: 0.0078, haze: 0.0066, line: 0.036, inked: 36, cast: 0.75, round: 18 }, mid: { part: 0.0125, line: 0.036, inked: 22, cast: 0.75, round: 11 }, detail: { part: 0.0165, line: 0.04, inked: 13, cast: 9, round: 0, upto: 32 } },
  high: { main: { part: 0.0036, line: 0.008, inked: 140, cast: 0.25, round: 40 }, mid: { part: 0.005, line: 0.011, inked: 70, cast: 0.25, round: 32 }, detail: { part: 0.0068, line: 0.015, inked: 44, cast: 0.25, round: 24 } },
};
/** For things that move: one plain mesh and its ink. frame(...) as in any batch, then bake() gives [mesh, hull]. */
class Plain extends Batch { constructor() { super({ cell: Infinity }); } bake(o = {}) { const [c] = this.build(toon(0xffffff, { vertexColors: true, rim: 0.7, ...o }), { ink: 2 }); return [c.mesh, c.hull].filter(Boolean).map((m) => { m.matrixAutoUpdate = true; return m; }); } }

export const LAMPLIGHT = 'uniform sampler2D uGlow; uniform vec4 uGlowRect; uniform float uLight, uWindows;\nvec3 lamplight(vec3 p, float up) { vec4 g = texture2D(uGlow, (p.xz - uGlowRect.xy) * uGlowRect.zw); return (vec3(1., .54, .20) * g.r + vec3(1., .62, .24) * g.g * smoothstep(g.b, g.b + .03, uWindows)) * uLight * exp(-max(up, 0.) * .28); }\n';
// The same sums in plain numbers, for looking at it without a browser, are in tests/rime-paint.js: change both.
const PAINT = `
  vec3 an = abs(vNw), q = diffuseColor.rgb; float vd = length(vViewPosition), id = vColor.a, flat_ = length(vNw.xz), glow = 0., shine = .06, dust = 1.; vec2 al = flat_ > .02 ? vec2(-vNw.z, vNw.x) / flat_ : vec2(1., 0.); vec3 V = normalize(cameraPosition - vP), N = normalize(vNw);
  float wu = dot(vP.xz, al), up = vP.y / max(.3, flat_); if (id > .92) { wu = an.x > an.z ? vP.z : vP.x; up = vP.y; } vec4 b = texture2D(uNoise, (an.y > .8 ? vP.xz : vec2(wu, up)) * .10), run = texture2D(uNoise, vec2(wu * .30, vP.y * .035));
  float near = smoothstep(44., 14., vd), foot = vG + (b.g - .5) * .5; vec3 snow = mix(vec3(.74, .83, .97), vec3(.95, .965, 1.), smoothstep(-.35, .55, vNw.y + (b.g - .5) * .3));
  if (id < .2) { float k = up * 4.2, row = floor(k), f = fract(k), s = fract(sin(row * 12.7 + floor(wu * .34 + row * .37) * 7.1) * 43.7), pw = vd * .004; vec3 bare = vec3(.60, .50, .42) * (.8 + .4 * texture2D(uNoise, vec2(wu * .05, vP.y * 1.1)).g); float peel = smoothstep(.76, .775, b.r * .55 + b.g * .3 + run.r * .15 + .05 * s);
#ifdef ROOM
    peel = 0.;
#endif

    q *= mix(1., .88 + .22 * s, .4 + .6 * near); q = mix(q, bare, peel * .6); q *= mix(1., .62 + .38 * smoothstep(0., .13 + pw, f), near); q = mix(q, snow, near * .30 * smoothstep(.86, .98, f) * smoothstep(.45, .6, b.r)); q *= mix(vec3(.80, .78, .86), vec3(1.05), smoothstep(.30, .55, run.r)); shine = .10; }
  else if (id < .31) { float h = vP.y * .46 + b.g * .9, f = fract(h); q *= mix(vec3(.80, .80, .90), vec3(1.10, 1.07, 1.0), smoothstep(.2, .8, f) * .6 + .4 * b.r); }
  else if (id < .45) { float k = wu * 1.55, f = abs(fract(k) - .5), s = fract(sin(floor(k) * 31.7) * 43.7); q *= .93 + .12 * s; q *= mix(vec3(1.05, 1.03, .99), vec3(.86, .85, .90), smoothstep(.44, .66, b.r * .6 + run.g * .4)); q *= mix(1., .80, near * smoothstep(.455, .475, f)); glow = .08; }
  else if (id < .56) { float g = texture2D(uNoise, vec2(wu * .06, vP.y * 1.3) + b.rg * .05).g, r2 = texture2D(uNoise, vP.xz * vec2(.9, .9)).a; q *= mix(.72, 1.22, smoothstep(.30, .66, an.y > .7 ? b.g * .6 + r2 * .2 + .1 : g)); q = mix(q, vec3(.66, .68, .74), .22 * smoothstep(.45, .65, b.r)); }
  else if (id < .66) { vec2 S = vec2(1.55, .92), k = (an.y > .7 ? vP.xz : vec2(wu, vP.y)) / S; float row = floor(k.y); k.x += .5 * mod(row, 2.); vec2 i2 = vec2(floor(k.x), row), fr = fract(k) - .5, ab = abs(fr); float r = fract(sin(dot(i2, vec2(12.9898, 78.233))) * 43758.5453), pw = vd * .0022, seam = smoothstep(.460 - pw * .6, .488 + pw, max(ab.x + .018, ab.y));
    vec3 T = refract(-V, N, .76); vec2 deep = vec2(dot(T.xz, al), T.y) * .55; vec4 inn = texture2D(uNoise, (vec2(wu, vP.y) + deep) * .23 + r * 3.7), cr = texture2D(uNoise, (vec2(wu, vP.y) + deep * .5) * vec2(.50, .19) + r * 5.1); // clouds and cracks a hand deep in every block
    q *= mix(1., .80 + .34 * r, .3 + .7 * near); q = mix(q, vec3(.86, .97, 1.), smoothstep(.40, .78, inn.g) * .42); q = mix(q, vec3(.96, 1., 1.), near * smoothstep(.022, .0, abs(cr.r - .5)) * .5); q *= mix(1., .93 + .10 * step(.5, fract(vP.y * 13. + b.r * 2.)), near * smoothstep(24., 8., vd)); q = mix(q, vec3(.90, .97, 1.), near * seam * .75); q *= 1. + .10 * smoothstep(.2, .45, fr.y); glow = .16 + .10 * inn.r; shine = .30; }
  else if (id < .78 && id > .75) { vec3 R = reflect(-V, normalize(N + (vec3(b.r, b.g, run.r) - .5) * vec3(.34, .22, .34))); float s = .5 + .34 * R.y + .22 * R.x - .10 * R.z + .10 * sin(wu * 2.1 + R.y * 3.), k = up * 4.2, f = fract(k), row = floor(k), h = fract(sin(row * 12.7 + floor(wu * .5 + row * .37) * 7.1) * 43.7), w1 = .012 + vd * .0007; // flat bands of light that slide over it as you walk
    float hi = smoothstep(.66 - w1, .66 + w1, s), lo = smoothstep(.44 - w1, .44 + w1, s), hot = smoothstep(.80 - w1, .80 + w1, s); vec3 g = mix(q * vec3(.52, .40, .34), q, lo); g = mix(g, q * vec3(1.34, 1.32, 1.22) + vec3(.05, .05, .02), hi); g = mix(g, vec3(1., .97, .80), hot * .85);
    float worn = near * max(smoothstep(.10 + vd * .003, .03, f) * step(.35, h + b.r * .4), smoothstep(.665, .69, b.r * .5 + b.g * .3 + run.g * .2)); q = mix(g, vec3(.36, .25, .20) * (.7 + .6 * run.g), worn * .8); glow = .05 + .30 * hi; shine = .22; }
  else if (id < .78) { float ash = step(.73, id), brk = step(.705, id) * (1. - ash); vec2 S = mix(mix(vec2(.95, .53), vec2(.42, .17), brk), vec2(1.25, .62), ash), k = vec2(wu, vP.y) / S + (b.rg - .5) * .22 * (1. - max(ash, brk)); float row = floor(k.y); k.x += mix(fract(sin(row * 17.3) * 43.7) * 5., .5 * mod(row, 2.), max(ash, brk)); vec2 i2 = vec2(floor(k.x), row), fr = fract(k) - .5, ab = abs(fr); float r = fract(sin(dot(i2, vec2(12.9898, 78.233))) * 43758.5453), pw = vd * .0024 * (1. + 2. * brk), nr = mix(near, smoothstep(26., 9., vd), brk);
    q *= mix(1., .86 + .26 * r, .35 + .65 * nr); q *= 1. + nr * (.10 * smoothstep(.18, .40, fr.y) - .10 * smoothstep(.18, .40, -fr.y)); q = mix(q, q * vec3(.62, .62, .74), nr * smoothstep(.42 - pw, .48 + pw, max(ab.x + .02, ab.y - .02 * (1. - brk)))); q *= mix(vec3(.82, .80, .88), vec3(1.03), smoothstep(.30, .54, run.r)); }
  else if (id < .84) { vec2 k = vP.xz * vec2(.86, .98) + (b.rg - .5) * .20; float row = floor(k.y); k.x += .5 * mod(row, 2.); vec2 i2 = vec2(floor(k.x), row), ab = abs(fract(k) - .5); float r = fract(sin(dot(i2, vec2(12.9898, 78.233))) * 43758.5453), pw = vd * .004; q *= .86 + .22 * r; q *= mix(vec3(1.), vec3(.60, .58, .66), smoothstep(30., 10., vd) * smoothstep(.44 - pw, .48 + pw, max(ab.x, ab.y))); dust = .35; }
  else if (id < .91) { float lu = an.x > an.z ? vP.z : vP.x; vec4 l = texture2D(uNoise, vec2(lu * 1.6, vP.y * .7) * .5), e = texture2D(uNoise, vP.xz * .9); q *= mix(vec3(.66, .76, .84), vec3(1.16, 1.14, 1.0), smoothstep(.38, .60, l.g * .7 + .3 * e.r)); dust = 1.15; }
  else if (id < .97) { float sp = fract(sin(dot(floor(vP.xz * 26. + vP.y * 17.), vec2(12.9898, 78.233)) + dot(floor(V * 9.), vec3(3.1, 7.7, 5.3))) * 43758.5453); q *= snow * mix(vec3(.95, .97, 1.), vec3(1.05), smoothstep(.36, .62, b.g * .7 + run.g * .3)); totalEmissiveRadiance += vec3(.9, .96, 1.) * step(.9965, sp) * smoothstep(16., 5., vd) * (.25 + .6 * uDay); dust = 0.; shine = .12; }
  else if (id < .99) { float f = 1. - abs(dot(V, N)), v = texture2D(uNoise, vec2(wu * .5, vP.y * .22)).r; totalEmissiveRadiance += q * (.10 + .5 * pow(f, 2.2) + .18 * smoothstep(.56, .60, v)) * (.35 + .65 * uDay + .4 * uLight); q *= .66 + .5 * v; shine = .55; dust = 0.; }
  else q *= .92 + .15 * smoothstep(.36, .64, b.g);
#ifdef ROOM
  q *= mix(vec3(.62, .58, .70), vec3(1.), smoothstep(-.05, .5, vP.y - uFire.y + 1.2 + (b.g - .5) * .3) * .6 + .4); totalEmissiveRadiance += q * vec3(.13, .095, .07); if (vP.x < -74.9) totalEmissiveRadiance += q * vec3(.62, .38, .15) * smoothstep(.3, .9, uLight) * (1. - step(uFire.x, -74.9) * min(1., uFire.w)); // from outside at night: somebody is at home
#else
  { float ly = smoothstep(.84, .97, vNw.y + (b.g - .5) * .4 + (b.r - .5) * .3) * dust; q = mix(q, snow, clamp(ly, 0., 1.) * .92); } // the snow lies on everything
  if (id < .9 && an.y < .62) q = mix(q, snow, smoothstep(.42, .10, foot + (b.r - .5) * .7) * .85 * step(.01, dust)); // and has blown up against the foot of it
  q *= mix(vec3(.74, .76, .88), vec3(1.), smoothstep(-.10, .5, foot));
  totalEmissiveRadiance += lamplight(vP, vG) * q * .62;
#endif
  float Fr = pow(1. - abs(dot(V, N)), 3.); totalEmissiveRadiance += uSkyTint * Fr * shine; totalEmissiveRadiance += q * glow * (.30 + uDay);
  { vec3 fd = uFire.xyz - vP; float fl = length(fd); totalEmissiveRadiance += uFireCol * q * uFire.w * smoothstep(uReach, 1., fl) * (.35 + .65 * max(dot(fd / fl, N), 0.)); }
  diffuseColor.rgb = q;`;

/** Lamplight and window light seen from above: r lamps, g windows, b when each window has its turn. */
function glowMap(U, layout, lamps, windows) {
  const B = layout.BOUNDS, x0 = B.minX - 8, z0 = B.minZ - 8, C = 0.7, W = Math.ceil((B.maxX + 8 - x0) / C), H = Math.ceil((B.maxZ + 8 - z0) / C), D = new Uint8Array(W * H * 4), w = new Float32Array(W * H); for (let i = 0; i < W * H; i++) D[i * 4 + 2] = 255;
  const blob = (x, z, r, f) => { for (let j = Math.max(0, Math.floor((z - r - z0) / C)); j <= Math.min(H - 1, (z + r - z0) / C); j++) for (let i = Math.max(0, Math.floor((x - r - x0) / C)); i <= Math.min(W - 1, (x + r - x0) / C); i++) { const dx = x0 + (i + 0.5) * C - x, dz = z0 + (j + 0.5) * C - z, d = Math.hypot(dx, dz) / r; if (d < 1) f((j * W + i) * 4, (1 - d) ** 2 * (1 + 0.6 * d), dx, dz); } };
  for (const p of lamps) if (!p.indoors) blob(p.x, p.z, p.wide || 6, (k, v) => { D[k] = Math.min(255, D[k] + v * 235); });
  for (const q of windows) blob(q.p.x + q.n.x * 0.9, q.p.z + q.n.z * 0.9, 5.4, (k, v, dx, dz) => { const front = smooth(-0.9, 0.6, dx * q.n.x + dz * q.n.z), a = v * front * 255; if (a < 2) return; D[k + 1] = Math.min(255, D[k + 1] + a); if (a > w[k / 4]) { w[k / 4] = a; D[k + 2] = q.turn * 255; } });
  const t = new THREE.DataTexture(D, W, H); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; U.uGlow.value = t; U.uGlowRect.value.set(x0, z0, 1 / (W * C), 1 / (H * C));
}

export function createKit(G, U, phys, field, group, layout) {
  U.uLight ||= { value: 0 }; U.uAwake ||= { value: 1 }; U.uWindows ||= { value: 0 }; U.uFear ||= { value: 0 }; U.uGlow ||= { value: null }; U.uGlowRect ||= { value: new THREE.Vector4(0, 0, 1, 1) }; U.uFire ||= { value: new THREE.Vector4(0, -999, 0, 0) }; U.uReach ||= { value: 9 }; U.uFireCol ||= { value: new THREE.Color().setRGB(1, 0.56, 0.24) }; // how brightly the lamps burn; everybody is up; how far the windows are; the fire you stand near, and how brightly it burns
  const solidWith = (key, extra, room) => patch(toon(0xffffff, { vertexColors: true, rim: 0.5 }), key, (s) => {
    for (const k of ['uNoise', 'uField', 'uRect', 'uPlayer', 'uLight', 'uDay', 'uTime', 'uSkyTint', 'uFire', 'uFireCol', 'uReach', 'uGlow', 'uGlowRect', 'uWindows']) s.uniforms[k] = U[k];
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP, vNw; varying float vG; uniform sampler2D uField; uniform vec4 uRect;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvP = position; vNw = normal; vG = position.y - textureLod(uField, (position.xz - uRect.xy) * uRect.zw, 0.).r;'); // vG: height above the ground
    s.fragmentShader = (room ? '#define ROOM\n' : '') + s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vP, vNw; varying float vG; uniform sampler2D uNoise; uniform float uDay, uTime; uniform vec4 uFire; uniform float uReach; uniform vec3 uFireCol, uPlayer, uSkyTint;\n${LAMPLIGHT}`).replace('#include <color_fragment>', `#include <color_fragment>\n${extra}${PAINT}`);
  });
  const solidMat = solidWith('r-solid', ''), thinMat = solidWith('r-solidnear', nearFade()), slimMat = solidWith('r-slim', between('1.15', '.55')), roomMat = solidWith('r-room', nearFade('1.1', '.5'), true);
  const slimInk = (mat) => { const m = mat.clone(), k = mat.customProgramCacheKey; m.onBeforeCompile = (s, r) => { mat.onBeforeCompile(s, r); s.uniforms.uPlayer = U.uPlayer; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP = position;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vP; uniform vec3 uPlayer;').replace('#include <color_fragment>', '#include <color_fragment>\n' + between('1.5', '.9')); }; m.customProgramCacheKey = () => k.call(mat) + '-slim'; return m; };
  const clothMat = patch(toon(0xffffff, { vertexColors: true, rim: 0.3, side: THREE.DoubleSide }), 'r-cloth', (s) => {
    Object.assign(s.uniforms, { uTime: U.uTime, uGust: U.uGust, uDay: U.uDay }); // frozen stiff: washing here swings like a board
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aSway; uniform float uTime, uGust; varying vec3 vP;')
      .replace('#include <begin_vertex>', 'vec3 transformed = position; vP = position; { float ph = uTime * 1.1 + floor(position.x * .8) * 2.1 + floor(position.z * .8) * 1.3; transformed += aSway * vec3(.30 * sin(ph) + .15 * uGust, .02, .30 * cos(ph * .8)); }');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uDay; varying vec3 vP;').replace('#include <color_fragment>', '#include <color_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * .14 * (.3 + uDay);');
    thin(s);
  });
  const paneMat = seeThrough(new THREE.MeshBasicMaterial({ vertexColors: true, color: 0xffc070 }), U), glowMat = patch(new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }), 'r-glow', (s) => { s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n' + nearFade('1.1', '.5')); /* a bulb goes with its shade */ }), out = new THREE.Group(), hill = new THREE.Group(); out.name = 'outdoors'; hill.name = 'on_the_hill'; group.add(out); out.add(hill);
  let goal = 0, last = 0.04; const shown = {};
  const kit = {
    G, U, phys, field, layout, group, outdoors: out, hill, rooms: {}, solidMat, slimMat, roomMat, paneMat,
    solid: new Quarters({ cell: 46, sieved: true }), thin: new Batch({ cell: Infinity, sieved: true }), slim: new Slim({ cell: 46, sieved: true }), room: new Rooms({ cell: 46, sieved: true }), nod: new Batch({ cell: Infinity, sieved: true }), cloth: new Quarters({ cell: 46, sway: true }), pane: new Batch({ cell: Infinity }), glow: new Batch({ cell: Infinity }), lines: new Lines(),
    windows: createWindows(U), lanterns: createLanterns(U), flames: createFlames(U), /* the same for lamps that hang on Old Nod */ nodFlames: createFlames(U), nodPane: new Batch({ cell: Infinity }), /* shutters over windows, js/rime/parts.js */ shutters: [],
    lamps: [], halos: [], /* fires that light the things round them: { p, k how brightly, reach metres }; p about a metre over the floor */ fires: [], /* real openings that let light out like a window: { p, n, turn } */ sills: [], /* things of the story that it may move itself (world.things) */ things: {}, gates: {}, tickers: [], smoke: [], spots: {}, marks: [], shy: [], singers: [], sieved: [], courses: {},
    y: (x, z) => phys.terrain(x, z), v: (x, y, z) => new THREE.Vector3(x, y, z), /** Which room p is in: 'kitchen' or null. */ inRoom: () => null, inHold: (p) => !!kit.inRoom(p), Plain,
    /** Things of the story that come and go: kit.on(id, f) makes one, kit.show(id, value, now) is what js/rime/index.js hands on as world.show. */ on(id, f) { shown[id] = f; }, show(id, v = true, now) { shown[id]?.(v, now); },
    /** 0..1: the windows of both towns go up one after another. Moves there by itself in up to nine seconds. */
    setWindows(k, now) { goal = clamp(+k); if (now) U.uWindows.value = goal; }, setHill(up) { hill.visible = !up; }, setBeacon() {},
    /** A gate you can see: pose(k) puts its parts where they are at k 0 shut .. 1 open. near: only drawn within `far` metres of `at`. */
    swing(id, parts, pose, at, { time = 1.1, far = 90, open = null } = {}) { let want = 0, k = 0; const e = () => k * k * (3 - 2 * k); pose(0); kit.gates[id] = { get open() { return want > 0; }, set(o, now) { want = o ? 1 : 0; if (now) { k = want; pose(e()); } else open?.(want); } }; kit.tickers.push((dt, t, dark, p, cam) => { const d = cam.position.distanceTo(at); for (const g of parts) { g.visible = d < far; for (const c of g.children) if (c.userData.isOutline) c.visible = d < 34; } if (k === want) return; k = want > k ? Math.min(1, k + dt / time) : Math.max(0, k - dt / time); pose(e()); }); },
  };
  /** Gives every window its turn, and the flock a sash that can go up. */
  function sashes() {
    const W = kit.windows.list, east = (p) => p.x > 20, home = layout.KITCHEN ? { x: layout.KITCHEN.x1, z: layout.KITCHEN.window.z } : { x: 0, z: 0 }, inn = layout.PLACES?.roofScope || home; for (const w of W) { w.n = new THREE.Vector3(0, 0, 1).transformDirection(w.m); w.far = east(w.p) ? 1e4 + Math.hypot(w.p.x - inn.x, w.p.z - inn.z) : Math.hypot(w.p.x - home.x, w.p.z - home.z); }
    const row = [...W].sort((a, b) => a.far - b.far), near = Math.max(1, row.filter((w) => !east(w.p)).length), n = Math.max(1, row.length - near); row.forEach((w, i) => { w.turn = i < near ? last + (0.46 - last) * (i / near) : 0.51 + 0.45 * ((i - near) / n); w.kind = Math.floor(w.kind) + 0.4 * w.turn; }); for (const s of kit.shutters) s.turn = s.first ? 0 : row.reduce((a, w) => { const d = w.p.distanceToSquared(s.p); return d < a[0] ? [d, w.turn] : a; }, [1e9, 0.5])[1];
    kit.windows.build(kit); const f = kit.windows.flock; if (!f) return; const look = f.mesh.userData.look; f.mesh.userData.look = look && ((x, y, z, nx, ny, nz, e) => { const [w, h, k, sd] = e.size; return look(x, y, z, nx, ny, nz, { ...e, size: [w, h, Math.floor(k), sd] }); });
    patch(f.mesh.material, 'r-sash', (s) => { s.uniforms.uWindows = U.uWindows; s.uniforms.uFear = U.uFear; s.fragmentShader = s.fragmentShader.replace('uniform vec3 uSkyTint;', 'uniform vec3 uSkyTint; uniform float uWindows, uFear;').replace('vec3 q = diffuseColor.rgb;', 'vec3 q = diffuseColor.rgb; float turn = fract(vW.z) * 2.5, sash = vW.z > 4.5 ? 0. : .19 * smoothstep(turn, turn + .03, uWindows); bool gap = vL.y < -vW.y * .5 + .075 + sash && sash > .01; vec2 vS = vL.xy - vec2(0., vL.y < 0. ? sash : 0.);')
      .replace('abs(fract((vL.xy / S + .5) * n) - .5)', 'abs(fract((vS / S + .5) * n) - .5)').replace('float thick', 'if (gap) g = vec2(1.); else if (sash > .01 && vS.y < -S.y * .5 + .135) g = vec2(0.); float thick').replace('float F = pow(', 'c *= (1. + 3.6 * sash) * (vW.z > 4.5 ? 1. : 1. - .9 * uFear * (1. - smoothstep(turn, turn + .03, uWindows))); if (gap) { c = c * 1.5 + vec3(.55, .30, .08); vec2 h = vec2(vL.x - .12 * sin(sd * 40.) * vW.x, vL.y + vW.y * .5 - .075); float fi = abs(fract((h.x + .044) / .022) - .5) * .022, top = .165 - 9. * h.x * h.x; if ((abs(h.x) < .042 && h.y < .085) || (abs(h.x) < .044 && h.y < top && fi < .0078) || (length(max(abs(vec2(h.x - .056, h.y - .075) * mat2(.86, .5, -.5, .86)) - vec2(.003, .024), 0.)) < .009)) c = vec3(.10, .045, .03); } /* the little wooden hand that holds it up */ float F = pow('); });
  }
  /** Bakes every batch into the few big meshes the game draws. */
  const bake = () => {
    const chunks = kit.solid.build(solidMat), put = (o) => out.add(o); for (const c of kit.thin.build(thinMat)) { c.layer = 'mid'; if (c.hull) c.hull.material = fadingInk(c.hull.material); chunks.push(c); } for (const c of kit.slim.build(slimMat)) { if (c.hull) c.hull.material = slimInk(c.hull.material); chunks.push(c); }
    chunks.push(...kit.room.build(roomMat)); for (const c of chunks) { put(c.mesh); if (c.hull) put(c.hull); } for (const c of kit.nod.build(solidMat)) { hill.add(c.mesh); if (c.hull) hill.add(c.hull); chunks.push(c); }
    const flags = kit.cloth.build(clothMat, { ink: 0, receive: false }); for (const c of flags) put(c.mesh);
    for (const [B, m] of [[kit.pane, paneMat], [kit.glow, glowMat]]) for (const c of B.build(m, { ink: 0, cast: false, receive: false })) put(c.mesh);
    for (const c of kit.nodPane.build(paneMat, { ink: 0, cast: false, receive: false })) hill.add(c.mesh); kit.nodFlames.build({ group: hill }); sashes(); kit.shut?.(); for (const L of [kit.lanterns, kit.flames]) L.build(kit); put(kit.lines.build()); glowMap(U, layout, kit.lamps, [...kit.windows.list, ...kit.sills]);
    kit.tickers.unshift((dt, t, dark, p, cam) => { U.uLight.value = 0.22 + 0.78 * clamp(dark * 1.4); const w = U.uWindows; if (w.value !== goal) w.value = goal > w.value ? Math.min(goal, w.value + dt / 9) : Math.max(goal, w.value - dt / 3); for (const L of [kit.windows, kit.lanterns, kit.flames]) L.update(cam, dark, dt);
      let fire = null, best = 1e9; for (const f of kit.fires) { const d = f.p.distanceTo(p) / f.reach; if (d < 1.4 && d < best) { best = d; fire = f; } } const F = U.uFire.value, mine = fire && F.x === fire.p.x && F.z === fire.p.z, to = mine ? fire.k * (0.9 + 0.07 * Math.sin(t * 9.1) + 0.05 * Math.sin(t * 23.7)) * (kit.inRoom(p) ? 1 : 0.35 + 0.65 * clamp(dark * 1.4)) : 0; F.w += (to - F.w) * (1 - Math.exp(-dt * 7)); if (fire && !mine && F.w < 0.03) { F.set(fire.p.x, fire.p.y, fire.p.z, F.w); U.uReach.value = fire.reach; } });
    return { chunks, flags, shards: [] };
  };
  return { kit, bake };
}
