// What the builders of the Eye are handed: the isle's batches, with materials for things the sea lost and the storm kept. Peeling ship's planks, sailcloth, driftwood, written paper,
// old pale stone with names in it, charred wood and lightning glass, all in one shader (the paint id rides in the colour's alpha). Lanterns, windows and flames are Tapersea's, pages are ours.
import * as THREE from 'three';
import { toon } from '../core/toon.js';
import { Batch, Lines, patch, nearFade, thin, clamp, fadingInk, STRATA, COURSED, FLAGS, LEAF } from '../world/util.js';
import { between, seeThrough } from '../vitrine/kit.js';
import { createWindows, createLanterns, createFlames } from '../tapersea/lights.js';
import { createPages } from './pages.js';

/** Paint ids. STRATA .25, COURSED .7, FLAGS .8 and LEAF .875 are the isle's; 1 is plain paint. */
export const HULL = 0.15, SAIL = 0.38, DRIFT = 0.5, PAPER = 0.62, /* dressed stone, every block alike */ ASHLAR = 0.735, /* the same, a name in every block */ NAMES = 0.77, CHAR = 0.94, FULGUR = 0.98;
export { STRATA, COURSED, FLAGS, LEAF };

/** Which island a thing belongs to: one chunk each. 0 the Hanging Fleet, 1 the Standing Lightning, 2 the Paper Wood, 3 the Bridge and First Light, 4 Hush, 5 the Wreck. */
export const isle = (x, z) => (x < -56 && z > -22 ? 0 : x > 44 && z > -6 ? 1 : z < -16 && x < 8 ? 2 : z < -10 ? 3 : z > 70 ? 5 : 4);
class Isles extends Batch { bucket(x, z, layer = 'main') { return super.bucket((isle(x, z) + 0.5) * this.cell, 1, layer); } }
/** Posts, rails and gangways: one chunk for the south, one for the north. */
class Slim extends Batch { bucket(x, z) { return super.bucket((z > -12 ? 0.5 : 1.5) * this.cell, 1, 'mid'); } }
/** How small a thing may get before it is left out, for the sieve (js/world/util.js): what js/eye/index.js hands to sift(), by quality and layer. */
export const FINE = {
  low: { main: { part: 0.011, line: 0.024, inked: 40, cast: 9, round: 0 }, mid: { part: 0.017, line: 0.03, inked: 24, cast: 9, round: 0 }, detail: { part: 0.024, line: 0.04, inked: 14, cast: 9, round: 0, upto: 24 } },
  med: { main: { part: 0.006, line: 0.03, inked: 44, cast: 0.6, round: 24 }, mid: { part: 0.0095, line: 0.03, inked: 28, cast: 0.6, round: 15 }, detail: { part: 0.0135, line: 0.034, inked: 17, cast: 9, round: 0, upto: 38 } },
  high: { main: { part: 0.0036, line: 0.008, inked: 140, cast: 0.25, round: 40 }, mid: { part: 0.005, line: 0.011, inked: 70, cast: 0.25, round: 32 }, detail: { part: 0.0068, line: 0.015, inked: 44, cast: 0.25, round: 24 } },
};
// The same sums in plain numbers, for looking at it without a browser, are in tests/eye-paint.js: change both.
/** For things that move: one plain mesh and its ink. frame(...) as in any batch, then bake() gives [mesh, hull]. */
class Plain extends Batch { constructor() { super({ cell: Infinity }); } bake(o = {}) { const [c] = this.build(toon(0xffffff, { vertexColors: true, rim: 0.7, ...o }), { ink: 2 }); return [c.mesh, c.hull].filter(Boolean).map((m) => { m.matrixAutoUpdate = true; return m; }); } }
const PAINT = `
  vec3 an = abs(vNw), q = diffuseColor.rgb; float vd = length(vViewPosition), id = vColor.a, flat_ = length(vNw.xz), glow = 0., shine = .06; vec2 al = flat_ > .02 ? vec2(-vNw.z, vNw.x) / flat_ : vec2(1., 0.);
  float wu = dot(vP.xz, al), up = vP.y / max(.3, flat_); if (id > .92) { wu = an.x > an.z ? vP.z : vP.x; up = vP.y; } vec4 b = texture2D(uNoise, (an.y > .8 ? vP.xz : vec2(wu, up)) * .10), run = texture2D(uNoise, vec2(wu * .30, vP.y * .035));
  float near = smoothstep(44., 14., vd);
  if (id < .2) { float k = up * 3.7, row = floor(k), f = fract(k), s = fract(sin(row * 12.7 + floor(wu * .34 + row * .37) * 7.1) * 43.7), pw = vd * .004; vec3 bare = vec3(.50, .45, .40) * (.8 + .4 * texture2D(uNoise, vec2(wu * .05, vP.y * 1.1)).g); float peel = smoothstep(.60, .635, b.r * .55 + b.g * .3 + run.r * .15 + .05 * s + .035);
    q *= mix(1., .84 + .28 * s, .4 + .6 * near); q = mix(q, bare, peel * .9); q *= mix(1., .60 + .40 * smoothstep(0., .13 + pw, f), near); q *= mix(vec3(.76, .74, .80), vec3(1.04), smoothstep(.30, .55, run.r)); shine = .10; }
  else if (id < .31) { float h = vP.y * .46 + b.g * .9, f = fract(h); q *= mix(vec3(.80, .78, .86), vec3(1.10, 1.07, 1.0), smoothstep(.2, .8, f) * .6 + .4 * b.r); }
  else if (id < .45) { float k = wu * 1.55, f = abs(fract(k) - .5), s = fract(sin(floor(k) * 31.7) * 43.7), st = step(.5, fract(up * 9.)); q *= .93 + .12 * s; q *= mix(vec3(1.05, 1.03, .99), vec3(.86, .83, .84), smoothstep(.44, .66, b.r * .6 + run.g * .4)); q *= mix(1., .80, near * smoothstep(.455, .475, f)); q *= mix(1., .72, near * smoothstep(20., 8., vd) * step(.425, f) * step(f, .44) * st); glow = .10; }
  else if (id < .56) { float g = texture2D(uNoise, vec2(wu * .06, vP.y * 1.3) + b.rg * .05).g, r2 = texture2D(uNoise, vP.xz * vec2(.9, .9)).a; q *= mix(.70, 1.22, smoothstep(.30, .66, an.y > .7 ? b.g * .6 + r2 * .2 + .1 : g)); q = mix(q, vec3(.62, .60, .58), .34 * smoothstep(.45, .65, b.r) + .10 * max(vNw.y, 0.)); }
  else if (id < .66) { vec2 k = vec2(wu, vP.y) * vec2(1., 9.) ; float row = floor(k.y), f = fract(k.y), w = fract(sin(row * 91.7) * 43.7), wd = texture2D(uNoise, vec2(wu * 1.9 + w * 7., row * .37)).a, ink = smoothstep(.16, .26, f) * smoothstep(.62, .50, f) * step(.34, wd) * step(.12, w); q *= mix(vec3(1.03, 1.01, .97), vec3(.90, .84, .76), smoothstep(.44, .64, b.g)); q = mix(q, vec3(.20, .17, .26), ink * .62 * smoothstep(26., 9., vd) + .10 * step(.12, w) * smoothstep(9., 26., vd)); glow = .07; }
  else if (id < .78) { float ash = step(.72, id), nm = step(.75, id); vec2 S = mix(vec2(.95, .53), vec2(1.25, .62), ash), k = (an.y > .7 && nm > .5 ? vP.xz : vec2(wu, vP.y)) / S + (b.rg - .5) * .22 * (1. - ash); float row = floor(k.y); k.x += mix(fract(sin(row * 17.3) * 43.7) * 5., .5 * mod(row, 2.), ash); vec2 i2 = vec2(floor(k.x), row), fr = fract(k) - .5, ab = abs(fr); float r = fract(sin(dot(i2, vec2(12.9898, 78.233))) * 43758.5453), pw = vd * .0024;
    q *= mix(1., .86 + .26 * r, .35 + .65 * near); q *= 1. + near * (.10 * smoothstep(.18, .40, fr.y) - .10 * smoothstep(.18, .40, -fr.y)); q = mix(q, q * vec3(.58, .56, .66), near * smoothstep(.44 - pw, .50 + pw, max(ab.x + .02, ab.y - .02) + .22 * min(ab.x, ab.y) * (1. - ash))); q *= mix(vec3(.80, .78, .84), vec3(1.03), smoothstep(.30, .54, run.r));
    if (nm > .5) { vec2 t = vec2((fr.x + .36) * 9.5, (fr.y + .20) * 2.6); float n = 4. + floor(r * 4.), c = floor(t.x), h = fract(sin(dot(vec2(c, r * 97.), vec2(12.9898, 78.233))) * 43758.5453), x = fract(t.x), y = t.y; float on = step(0., y) * step(y, 1.) * step(0., c) * step(c, n), l = 0.; // a name: letters of a few straight cuts
      l = max(l, step(abs(x - .24), .085)); if (h > .25) l = max(l, step(abs(y - .93), .09) * step(.2, x) * step(x, .78)); if (h > .45 || h < .2) l = max(l, step(abs(y - .5), .08) * step(.2, x) * step(x, .74)); if (fract(h * 7.) > .55) l = max(l, step(abs(y - .07), .09) * step(.2, x) * step(x, .78)); if (fract(h * 13.) > .5) l = max(l, step(abs(x - .74), .085)); q = mix(q, q * vec3(.42, .39, .52), l * on * smoothstep(24., 8., vd) * step(.10, fract(r * 23.))); } }
  else if (id < .84) { vec2 k = vP.xz * vec2(.86, .98) + (b.rg - .5) * .20; float row = floor(k.y); k.x += .5 * mod(row, 2.); vec2 i2 = vec2(floor(k.x), row), ab = abs(fract(k) - .5); float r = fract(sin(dot(i2, vec2(12.9898, 78.233))) * 43758.5453), pw = vd * .004; q *= .86 + .22 * r; q *= mix(vec3(1.), vec3(.60, .58, .66), smoothstep(30., 10., vd) * smoothstep(.44 - pw, .48 + pw, max(ab.x, ab.y))); q = mix(q, vec3(.42, .44, .30), smoothstep(.60, .70, b.g) * .4); }
  else if (id < .91) { float lu = an.x > an.z ? vP.z : vP.x, sk = vNw.y * .5 + .5, cl = smoothstep(44., 12., vd); vec4 l = texture2D(uNoise, vec2(lu * 1.1, vP.y * 1.3 + vP.x * .3) * .22), e = texture2D(uNoise, (an.y > .62 ? vP.xz : vec2(lu, vP.y)) * vec2(.62, .74) + l.rg * .05); q *= mix(vec3(.72, .78, .84), vec3(1.14, 1.12, .96), smoothstep(.40, .56, l.g * .6 + l.a * .15 + .25 * sk));
    q *= mix(vec3(1.), vec3(1.20, 1.17, 1.02), cl * smoothstep(.53, .56, e.g * .8 + e.a * .12 + sk * .10)); q *= mix(vec3(1.), vec3(.70, .78, .84), cl * smoothstep(.60, .63, e.b * .85 + (1. - sk) * .20)); /* single leaves, the way the isle paints them */ }
  else if (id < .97) { float c = texture2D(uNoise, vec2(wu * .42, vP.y * .11) + b.rg * .08).r, e = smoothstep(.035, .0, abs(c - .5)); q *= .70 + .55 * b.g; q = mix(q, vec3(.42, .46, .56), e * .55 * near); totalEmissiveRadiance += vec3(.40, .72, 1.) * e * smoothstep(.56, .70, b.r) * .55 * (.75 + .25 * sin(uTime * 1.7 + vP.y)); shine = .20; }
  else if (id < .99) { vec3 V0 = normalize(cameraPosition - vP); float f = 1. - abs(dot(V0, normalize(vNw))), v = texture2D(uNoise, vec2(wu * .5, vP.y * .22)).r; totalEmissiveRadiance += q * (.16 + .55 * pow(f, 2.2) + .30 * smoothstep(.56, .60, v) * (.8 + .2 * sin(uTime * 1.3 + vP.x))); q *= .62 + .5 * v; shine = .55; }
  else q *= .92 + .15 * smoothstep(.36, .64, b.g);
  float foot = vG + (b.g - .5) * .5; q *= mix(vec3(.70, .66, .78), vec3(1.), smoothstep(-.10, .6, foot)); // everything that stands on the ground gathers shade at its foot
  if (id > .4 && id < .8 && vG > -.6 && an.y < .6) q = mix(q, vec3(.30, .33, .20), smoothstep(.55, .15, foot + (b.r - .3)) * .45); // and a little grass
  vec3 Vv = normalize(cameraPosition - vP); float Fr = pow(1. - abs(dot(Vv, normalize(vNw))), 3.), home = smoothstep(46., 26., length(vP.xz - uHome)) * uLight * exp(-max(vG, 0.) * .26) * smoothstep(-2., .5, vG);
  totalEmissiveRadiance += uSkyTint * Fr * shine; totalEmissiveRadiance += q * glow * (.35 + uDay); totalEmissiveRadiance += vec3(1., .55, .24) * home * q * .55; // the lamplight that lies about in Hush
  { vec3 fd = uFire.xyz - vP; float fl = length(fd); totalEmissiveRadiance += uFireCol * q * uFire.w * smoothstep(17., 2., fl) * (.35 + .65 * max(dot(fd / fl, normalize(vNw)), 0.)); } // and the first lamp's, on everything in the room with it
  diffuseColor.rgb = q;`;

export function createKit(G, U, phys, field, group, layout) {
  const at = layout.PLACES?.hush || { x: -4, z: 48 }; U.uLight ||= { value: 0 }; U.uAwake ||= { value: 1 }; U.uHome ||= { value: new THREE.Vector2(at.x, at.z) }; U.uFlash ||= { value: 0 }; U.uFire ||= { value: new THREE.Vector4(0, -999, 0, 0) }; U.uFireCol ||= { value: new THREE.Color().setRGB(1, 0.6, 0.28) };   // how brightly the lanterns burn; everybody in Hush is up; where Hush is; how bright the standing lightning stands just now; where the first lamp burns, and how brightly
  const solidWith = (key, extra) => patch(toon(0xffffff, { vertexColors: true, rim: 0.5 }), key, (s) => {
    for (const k of ['uNoise', 'uField', 'uRect', 'uPlayer', 'uLight', 'uDay', 'uTime', 'uHome', 'uSkyTint', 'uFire', 'uFireCol']) s.uniforms[k] = U[k];
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP, vNw; varying float vG; uniform sampler2D uField; uniform vec4 uRect;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvP = position; vNw = normal; vG = position.y - textureLod(uField, (position.xz - uRect.xy) * uRect.zw, 0.).r;'); // vG: height above the ground
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vP, vNw; varying float vG; uniform sampler2D uNoise; uniform float uLight, uDay, uTime; uniform vec2 uHome; uniform vec4 uFire; uniform vec3 uFireCol, uPlayer, uSkyTint;').replace('#include <color_fragment>', `#include <color_fragment>\n${extra}${PAINT}`);
  });
  const solidMat = solidWith('e-solid', ''), thinMat = solidWith('e-solidnear', nearFade()), slimMat = solidWith('e-slim', between('1.15', '.55'));
  const slimInk = (mat) => { const m = mat.clone(), k = mat.customProgramCacheKey; m.onBeforeCompile = (s, r) => { mat.onBeforeCompile(s, r); s.uniforms.uPlayer = U.uPlayer; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP = position;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vP; uniform vec3 uPlayer;').replace('#include <color_fragment>', '#include <color_fragment>\n' + between('1.5', '.9')); }; m.customProgramCacheKey = () => k.call(mat) + '-slim'; return m; };
  const clothMat = patch(toon(0xffffff, { vertexColors: true, rim: 0.3, side: THREE.DoubleSide }), 'e-cloth', (s) => {
    Object.assign(s.uniforms, { uTime: U.uTime, uGust: U.uGust, uDay: U.uDay }); // still air: cloth here breathes, it does not flap
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aSway; uniform float uTime, uGust; varying vec3 vP;')
      .replace('#include <begin_vertex>', 'vec3 transformed = position; vP = position; { float ph = uTime * 1.3 + position.x * .55 + position.z * .45 + position.y * .5; transformed += aSway * vec3(.40 * sin(ph) + .15 * uGust, .14 * sin(ph * 1.7), .40 * cos(ph * .8)); }');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uDay; varying vec3 vP;').replace('#include <color_fragment>', '#include <color_fragment>\n{ float sm = abs(fract((vP.x + vP.z) * .62) - .5); diffuseColor.rgb *= mix(1., .82, smoothstep(.465, .485, sm) * smoothstep(40., 12., 1. / gl_FragCoord.w)); totalEmissiveRadiance += diffuseColor.rgb * .16 * (.3 + uDay); }');
    thin(s);
  });
  const paneMat = seeThrough(new THREE.MeshBasicMaterial({ vertexColors: true, color: 0xffc070 }), U), glowMat = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }), out = new THREE.Group(); out.name = 'outdoors'; group.add(out);
  const boltMat = patch(new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }), 'e-bolt', (s) => { s.uniforms.uTime = U.uTime; s.uniforms.uFlash = U.uFlash; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP = position;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vP; uniform float uTime, uFlash;').replace('#include <color_fragment>', '#include <color_fragment>\n{ float p = sin(uTime * 2.1 + vP.x * .7 + vP.z * .9) * .5 + .5, r = smoothstep(.86, 1., sin(vP.y * 1.4 - uTime * 7. + vP.x)); diffuseColor.rgb *= .62 + .24 * p + .5 * r + uFlash; }'); });
  const kit = {
    G, U, phys, field, layout, group, /* everything of ours */ outdoors: out, rooms: {}, solidMat, paneMat, boltMat, pageMat: () => kit.pages.material(),
    solid: new Isles({ cell: 46, sieved: true }), thin: new Batch({ cell: Infinity, sieved: true }), /* whatever may stand between the lens and you: posts, rails, stairs, lamps */ slim: new Slim({ cell: 46, sieved: true }), cloth: new Batch({ cell: Infinity, sway: true }), pane: new Batch({ cell: Infinity }), glow: new Batch({ cell: Infinity }), /* light that stands: lightning, the beam of a lamp */ bolt: new Batch({ cell: Infinity }), lines: new Lines(),
    windows: createWindows(U), lanterns: createLanterns(U), flames: createFlames(U), pages: createPages(U),
    lamps: [], halos: [], gates: {}, tickers: [], smoke: [], spots: {}, marks: [], shy: [], singers: [], sieved: [], pending: [],
    y: (x, z) => phys.terrain(x, z), v: (x, y, z) => new THREE.Vector3(x, y, z), inHold: () => null, setBeacon() {}, setLampColour() {}, setCalm() {}, Plain,
    /** A gate you can see: pose(k) puts its parts where they are at k 0 shut .. 1 open. near: only drawn within `far` metres of `at`. */
    swing(id, parts, pose, at, { time = 1.1, far = 90, open = null } = {}) { let want = 0, k = 0; const e = () => k * k * (3 - 2 * k); pose(0); kit.gates[id] = { get open() { return want > 0; }, set(o, now) { want = o ? 1 : 0; if (now) { k = want; pose(e()); } else open?.(want); } }; kit.tickers.push((dt, t, dark, p, cam) => { const d = cam.position.distanceTo(at); for (const g of parts) { g.visible = d < far; for (const c of g.children) if (c.userData.isOutline) c.visible = d < 34; } if (k === want) return; k = want > k ? Math.min(1, k + dt / time) : Math.max(0, k - dt / time); pose(e()); }); },
  };
  /** Bakes every batch into the few big meshes the game draws. */
  const bake = () => {
    const chunks = kit.solid.build(solidMat), put = (o) => out.add(o); for (const c of kit.thin.build(thinMat)) { c.layer = 'mid'; if (c.hull) c.hull.material = fadingInk(c.hull.material); chunks.push(c); } for (const c of kit.slim.build(slimMat)) { if (c.hull) c.hull.material = slimInk(c.hull.material); chunks.push(c); }
    for (const c of chunks) { put(c.mesh); if (c.hull) put(c.hull); }
    const flags = kit.cloth.build(clothMat, { ink: 0, receive: false }); for (const c of flags) put(c.mesh);
    for (const [B, m] of [[kit.pane, paneMat], [kit.glow, glowMat], [kit.bolt, boltMat]]) for (const c of B.build(m, { ink: 0, cast: false, receive: false })) { put(c.mesh); if (B === kit.bolt) { c.mesh.name = 'bolts'; c.mesh.renderOrder = 5; } }
    for (const L of [kit.windows, kit.lanterns, kit.flames, kit.pages]) L.build(kit); put(kit.lines.build());
    kit.tickers.unshift((dt, t, dark, p, cam) => { U.uLight.value = 0.30 + 0.70 * clamp(dark * 1.4); for (const L of [kit.windows, kit.lanterns, kit.flames, kit.pages]) L.update(cam, dark, dt); });
    return { chunks, flags, shards: [] };
  };
  return { kit, bake, windows: () => {} };
}
