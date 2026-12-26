// What the builders of the Vitrine are handed: the isle's kit (js/world/index.js), with materials that belong in a desert. Sand gathers at the foot of whatever stands in it.
import * as THREE from 'three';
import { toon } from '../core/toon.js';
import { Batch, Lines, patch, nearFade, thin, clamp, fadingInk } from '../world/util.js';
import { lit, sunGate } from './terrain.js';

/** A batch that never sorts its parts by size: a few whole chunks, each in one mesh. */
export class Chunks extends Batch { bucket(x, z) { return super.bucket(x, z, 'main'); } }
/** Two halves: the town and the bay, and everything east of the breakwater. */
export class Halves extends Batch { bucket(x) { return super.bucket(x > -40 ? 1 : -1, 1, 'main'); } }
/** What the isle's batch does, in fewer and wider chunks: the sieve leaves out what is small and far part by part, so a chunk only has to be small enough to drop out of the picture sideways. */
class Sorted extends Batch { bucket(x, z, layer = 'main') { this.cell = 46; if (layer === 'main') return x > -40 ? super.bucket(x < 40 ? 400 : 500, 1, layer) : super.bucket(-500, z < 0 ? -1 : 1, layer); if (x > -40) { this.cell = layer === 'detail' ? 30 : 92; return super.bucket(x, z, layer); } return super.bucket(layer === 'detail' ? x : -500, z < 0 && z > -46 ? -1 : z < 0 ? -50 : z < 46 ? 1 : 50, layer); } }
/** The town and the bay, the middle dunes, and all that lies beyond them. */
class Thirds extends Batch { bucket(x) { return super.bucket(x < -40 ? -1 : x < 40 ? 0 : 1, 1, 'main'); } }
/** Beds of rock in any colour: how much lighter or darker each band is. */
const BANDS = `vec3 bands(float y, float w){ float b = fract(y), k = fract(sin(floor(y) * 12.7) * 43.7), t = b < .5 ? b / .5 : b < .84 ? (b - .5) / .34 : (b - .84) / .16; vec3 c = mix(vec3(.74, .70, .74), vec3(.98, .94, .90), smoothstep(.5 - w, .5 + w, b)); c = mix(c, vec3(1.26, 1.18, 1.04), smoothstep(.84 - w, .84 + w, b)); c *= mix(vec3(.92, .94, 1.02), vec3(1.07, 1.01, .95), k); float f = smoothstep(.5, .08, w); return c * (1. + f * (.15 * smoothstep(.72, .98, t) - .20 * smoothstep(.22, .0, t))); }`;

/** Posts, stairs, lamps and crates open where they would stand between the lens and you: what is nearer the lens than your shoulder and close to the line of sight dissolves. */
export const between = (from, to) => `{ vec3 a = uPlayer + vec3(0., 1.05, 0.), d = cameraPosition - a; float t = dot(vP - a, d) / dot(d, d), q = length(vP - a - d * clamp(t, 0., 1.)), k = smoothstep(.06, .16, t) * smoothstep(${from}, ${to}, q); if (k > 0.) { vec2 nc = mod(floor(gl_FragCoord.xy), 4.), nh = floor(nc * .5); if (k > fract(nc.x * .5 + nc.y * nc.y * .75) + .25 * fract(nh.x * .5 + nh.y * nh.y * .75) + .03) discard; } }\n`;

/** Glass that opens with the lamp it belongs to. Without it a lamp that has made way for the lens leaves its light hanging in the air. */
export const seeThrough = (mat, U) => patch(mat, 'open', (s) => { s.uniforms.uPlayer = U.uPlayer; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vO;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvO = position;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vO; uniform vec3 uPlayer;').replace('#include <color_fragment>', '#include <color_fragment>\n' + between('1.15', '.55').replaceAll('vP', 'vO')); });

export function createKit(G, U, phys, field, group, layout) {
  const solidWith = (key, extra) => patch(toon(0xffffff, { vertexColors: true, rim: 0.55 }), key, (s) => {
    for (const k of ['uNoise', 'uField', 'uRect', 'uHz0', 'uHz1', 'uHw0', 'uHw1', 'uSunTan', 'uPlayer']) s.uniforms[k] = U[k];
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP, vNw; varying float vG, vHz; uniform sampler2D uField, uHz0, uHz1; uniform vec4 uRect, uHw0, uHw1;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvP = position; vNw = normal; vec2 huv = (position.xz - uRect.xy) * uRect.zw; vG = position.y - textureLod(uField, huv, 0.).r; vHz = dot(textureLod(uHz0, huv, 0.), uHw0) + dot(textureLod(uHz1, huv, 0.), uHw1) - max(vG, 0.) * .03;'); // vG: height above the ground. vHz: how high the land behind it stands against the sun; the top of a tower keeps the last light
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vP, vNw; varying float vG, vHz; uniform sampler2D uNoise; uniform float uSunTan; uniform vec3 uPlayer; float gSun = 1.; ${BANDS}`).replace('#include <lights_fragment_begin>', sunGate()).replace('#include <color_fragment>', `#include <color_fragment>
      ${extra} vec3 an = abs(vNw), q = diffuseColor.rgb; float vd = length(vViewPosition), wu = an.x > an.z ? vP.z : vP.x; vec4 b = texture2D(uNoise, (an.y > .7 ? vP.xz : vec2(wu, vP.y)) * .10);
      if (vColor.a < .4) { vec4 a = texture2D(uNoise, vP.xz * .02 + vP.y * .013); q *= mix(bands(vP.y * .46 + a.r * 1.7 + b.g * .45, vd * .0011), vec3(1.08), smoothstep(.55, .9, vNw.y) * .8); q *= mix(vec3(1.), vec3(.76, .72, .80), smoothstep(.63, .67, b.r)); }
      else if (vColor.a < .6) { vec4 c = texture2D(uNoise, vec2(wu, vP.y * 1.4) * .03); float t = b.g * .6 + c.r * .4; q *= mix(vec3(1.05, 1.03, 1.0), vec3(.90, .86, .84), smoothstep(.44, .60, t));
        if (t > .665) { vec2 k = vec2(wu * 2.4, vP.y * 4.2); k.x += .5 * mod(floor(k.y), 2.); vec2 f = abs(fract(k) - .5); q = mix(${lit(0xc08a70)}, ${lit(0x8a6258)}, smoothstep(.38, .44, max(f.x, f.y))) * (.92 + .16 * fract(sin(dot(floor(k), vec2(12.9, 78.2))) * 43758.5)); q *= .80 + .20 * smoothstep(.665, .685, t); } }
      else if (vColor.a < .75) { vec2 k = vec2(wu * 1.15, vP.y * 2.1) + (b.rg - .5) * .30; float row = floor(k.y); k.x += fract(sin(row * 17.3) * 43.7) * 5.; vec2 id = vec2(floor(k.x), row), fr = fract(k) - .5, ab = abs(fr); float r = fract(sin(dot(id, vec2(12.9898, 78.233))) * 43758.5453), pw = vd * .0024, near = smoothstep(46., 16., vd), e = max(ab.x + .02, ab.y - .02) + .22 * min(ab.x, ab.y);
        q *= mix(1., .88 + .24 * r, .35 + .65 * near); q = mix(q, q * vec3(1.06, 1., .92), step(.7, fract(r * 31.))); q *= 1. + near * (.10 * smoothstep(.18, .40, fr.y) - .10 * smoothstep(.18, .40, -fr.y)); q = mix(q, q * vec3(.68, .62, .68), near * smoothstep(.44 - pw, .50 + pw, e)); }
      else if (vColor.a < .84) { vec2 k = vP.xz * vec2(.52, .60) + (b.rg - .5) * .16; float row = floor(k.y); k.x += .5 * mod(row, 2.); vec2 id = vec2(floor(k.x), row), ab = abs(fract(k) - .5); float r = fract(sin(dot(id, vec2(12.9898, 78.233))) * 43758.5453), pw = vd * .0012;
        q *= .93 + .11 * r + .10 * smoothstep(.36, .64, b.g); q *= mix(vec3(1.), vec3(.76, .70, .76), smoothstep(34., 12., vd) * smoothstep(.482 - pw, .494 + pw, max(ab.x, ab.y))); q = mix(q, ${lit(0xf0cda4)}, smoothstep(.60, .70, b.r) * .45); }
      else if (vColor.a < .95) { vec4 l = texture2D(uNoise, vec2(wu * 1.1, vP.y * 1.3 + vP.x * .3) * .22); q *= mix(vec3(.74, .82, .84), vec3(1.14, 1.12, .96), smoothstep(.40, .56, l.g * .6 + l.a * .15 + .25 * (vNw.y * .5 + .5))); }
      else q *= .93 + .13 * smoothstep(.36, .64, b.g);
      float foot = vG + (b.g - .5) * .5; q *= mix(vec3(.66, .60, .72), vec3(1.), smoothstep(-.10, .55, foot)); // everything that stands on the ground gathers a little shade at its foot
      if (vColor.a > .4 && vG > -.3) q = mix(q, ${lit(0xeec49a)}, smoothstep(.62, .12, foot + (b.r - .5) * .7) * .42); // and the wind leaves sand against it
      if (vP.y < 1.1 && vG > -.2 && vG - vP.y > -.35) q *= mix(vec3(.62, .74, .74), vec3(1.), smoothstep(.25, .55, vP.y + (b.r - .5) * .25)); // whatever stands in the sea wears a tide line
      gSun = smoothstep(-.03, .03, uSunTan - vHz); diffuseColor.rgb = q;`);
  });
  const solidMat = solidWith('v-solid', ''), thinMat = solidWith('v-solidnear', nearFade()), slimMat = solidWith('v-slim', between('1.15', '.55'));
  const slimInk = (mat) => { const m = mat.clone(), k = mat.customProgramCacheKey; m.onBeforeCompile = (s, r) => { mat.onBeforeCompile(s, r); s.uniforms.uPlayer = U.uPlayer; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP = position;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vP; uniform vec3 uPlayer;').replace('#include <color_fragment>', '#include <color_fragment>\n' + between('1.5', '.9')); }; m.customProgramCacheKey = () => k.call(mat) + '-slim'; return m; };
  const clothMat = patch(toon(0xffffff, { vertexColors: true, rim: 0.3, side: THREE.DoubleSide }), 'cloth', (s) => {
    Object.assign(s.uniforms, { uTime: U.uTime, uGust: U.uGust });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aSway; uniform float uTime, uGust;')
      .replace('#include <begin_vertex>', 'vec3 transformed = position; { float ph = uTime * 2.6 + position.x * .9 + position.z * .7 + position.y * .8; transformed += aSway * vec3(.55 * sin(ph) + .35 * uGust, .18 * sin(ph * 1.7), .45 * cos(ph * .8)) * (.6 + .4 * uGust); }');
    thin(s);
  });
  // glass that stands up: green in the thick of it, pale at the tips, the sky on whatever turns away from you, a light of its own after dark
  const glassMat = patch(toon(0xffffff, { vertexColors: true, rim: 1.2 }), 'v-glass', (s) => {
    for (const k of ['uNoise', 'uField', 'uRect', 'uHz0', 'uHz1', 'uHw0', 'uHw1', 'uSunTan', 'uGlow', 'uGlass', 'uSkyTint', 'uZenith', 'uTime', 'uSunDir', 'uSunCol', 'uSunLit']) s.uniforms[k] = U[k];
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP, vNw; varying float vG, vHz; uniform sampler2D uField, uHz0, uHz1; uniform vec4 uRect, uHw0, uHw1;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvP = position; vNw = normal; vec2 huv = (position.xz - uRect.xy) * uRect.zw; vG = position.y - textureLod(uField, huv, 0.).r; vHz = dot(textureLod(uHz0, huv, 0.), uHw0) + dot(textureLod(uHz1, huv, 0.), uHw1) - max(vG, 0.) * .03;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vP, vNw; varying float vG, vHz; uniform sampler2D uNoise; uniform float uSunTan, uGlow, uTime, uSunLit; uniform vec3 uGlass, uSkyTint, uZenith, uSunDir, uSunCol; float gSun = 1.;').replace('#include <lights_fragment_begin>', sunGate()).replace('#include <color_fragment>', `#include <color_fragment>
      vec3 V = normalize(cameraPosition - vP), n = normalize(vNw), R = reflect(-V, n); float F = pow(1. - abs(dot(V, n)), 2.2), up = clamp(vG * .30, 0., 1.), bar = fract((vP.x + vP.z) * .35 + vP.y * .55), shine = smoothstep(.0, .03, bar) * smoothstep(.26, .23, bar) * step(.3, F); gSun = smoothstep(-.03, .03, uSunTan - vHz);
      vec3 q = diffuseColor.rgb; q = mix(q * ${lit(0x7fb6b0)}, q * 1.12, smoothstep(.0, .7, up + (texture2D(uNoise, vP.xz * .3 + vP.y * .2).g - .5) * .3)); q = mix(q, ${lit(0xeffff8)}, shine * .28); totalEmissiveRadiance += mix(uSkyTint, uZenith, clamp(R.y, 0., 1.)) * F * .42 + uSunCol * pow(max(dot(R, uSunDir), 0.), 24.) * .9 * gSun * uSunLit + uGlass * uGlow * (.16 + .34 * up + .30 * F) * (.85 + .15 * sin(uTime * .8 + vP.x)); diffuseColor.rgb = q * (1. - F * .4);`);
  });
  const paneMat = seeThrough(new THREE.MeshBasicMaterial({ vertexColors: true }), U), glowMat = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false });
  const kit = {
    G, U, phys, field, layout, solid: new Sorted({ cell: 46, sieved: true }), thin: new Batch({ cell: Infinity, sieved: true }), /* whatever is thin enough to stand between the lens and you: posts, stairs, lamps */ slim: new Halves({ cell: 46, sieved: true }), cloth: new Batch({ cell: Infinity, sway: true }), pane: new Batch({ cell: Infinity }), glow: new Batch({ cell: Infinity }), /* glass that stands up: splashes, shards, windows */ glass: new Thirds({ cell: 1, sieved: true }), lines: new Lines(),
    lamps: [], halos: [], group, gates: {}, tickers: [], smoke: [], spots: {}, marks: [], shy: [], mirrors: [], sources: [], eyes: [], blocks: [], hoops: [], race: [], mirage: { value: 0 }, /* other meshes whose parts are left out one by one with distance */ sieved: [], y: (x, z) => phys.terrain(x, z), v: (x, y, z) => new THREE.Vector3(x, y, z),
  };
  /** Bakes every batch into the few big meshes the game draws. */
  const bake = () => {
    const chunks = kit.solid.build(solidMat); for (const c of kit.thin.build(thinMat)) { c.layer = 'mid'; if (c.hull) c.hull.material = fadingInk(c.hull.material); chunks.push(c); } for (const c of kit.slim.build(slimMat)) { if (c.hull) c.hull.material = slimInk(c.hull.material); chunks.push(c); } for (const c of chunks) { group.add(c.mesh); if (c.hull) group.add(c.hull); }
    const flags = kit.cloth.build(clothMat, { ink: 0, receive: false }); for (const c of flags) group.add(c.mesh);
    for (const c of kit.pane.build(paneMat, { ink: 0, cast: false, receive: false })) group.add(c.mesh); for (const c of kit.glow.build(glowMat, { ink: 0, cast: false, receive: false })) group.add(c.mesh);
    const shards = kit.glass.build(glassMat, { ink: 1.8 }); for (const c of shards) { c.mesh.name = 'glass'; c.hull.name = 'glass_ink'; group.add(c.mesh, c.hull); }
    group.add(kit.lines.build()); return { chunks, flags, shards };
  };
  const warm = new THREE.Color(0x4a6a72), night = new THREE.Color(0xffc56a);
  return { kit, bake, windows: (dark) => paneMat.color.copy(warm).lerp(night, clamp(dark * 1.6 - 0.25)) };
}
