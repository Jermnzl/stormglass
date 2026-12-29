// Hours, light and mist of the Everleaf, and whatever is so far off that it is only painted. Same handles as js/world/atmos.js.
// Three storeys, by the height of the lens: down on the floor it is blue-green and close, half-way up the light comes through leaves, over the leaves (from about y 40) there is a sky. setAutumn (U.uAutumn) turns all of it to honey, and lets the sky in from above.
// woody(material, U, key, { paint, vertex, head }): makes a toon material of the wood: vP, vNw (place and normal in the world), dapple(p) spots of sun that lie on everything alike, turn(p) 0..1 how far autumn has come there (it spreads from where the first leaf touches the ground), mist by the height of what you look at.
import * as THREE from 'three';
import { toonUniforms, air } from '../core/toon.js';
import { clamp, lerp, smooth, patch } from '../world/util.js';
import { AUTUMN } from './kit.js';
import { PLACES } from './layout.js';

export const lit = (hex) => { const c = new THREE.Color(hex); return `vec3(${c.r.toFixed(4)},${c.g.toFixed(4)},${c.b.toFixed(4)})`; };
const E = PLACES.leafEnd;
/** What every shader of the land knows. */
export const WOODS = `uniform sampler2D uNoise; uniform vec3 uMistF, uMistM, uMistT, uLeaf, uSunDir; uniform vec4 uMist; uniform float uTime, uDay, uNight, uUp;
${AUTUMN}
float turn(vec3 p) { float s = clamp(distance(p.xz, vec2(${E.x.toFixed(1)}, ${E.z.toFixed(1)})) / 190., 0., 1.) * .62 - p.y * .0012; return smoothstep(s, s + .26, uAutumn * (.98 + .02 * sin(p.x)) - .02 * step(uAutumn, .001)); }
vec3 mistAt(float y) { return mix(mix(uMistF, uMistM, smoothstep(-2., 30., y)), uMistT, uUp * smoothstep(16., 42., y)); }
float dapple(vec3 p) { vec2 q = p.xz - uSunDir.xz / max(uSunDir.y, .34) * p.y; q += .30 * sin(uTime * .34 + q.yx * .23); vec4 a = texture2D(uNoise, q * .017), b = texture2D(uNoise, q * .071 + .3); return smoothstep(.565, .605, a.r * .60 + b.g * .40 + uAutumn * .035) * uDay; }
vec3 inMist(vec3 c, vec3 p) { float d = distance(cameraPosition, p), y = p.y; vec3 m = mistAt(y); float k = smoothstep(uMist.x, uMist.y, d); k = max(k, uMist.z * (1. - exp(-max(d - uMist.x * .7, 0.) * uMist.w)) * (.55 + .45 * smoothstep(14., 0., y))); k = max(k, .86 * smoothstep(9., 46., cameraPosition.y - y) * smoothstep(4., 30., d) * (1. - .35 * uAutumn)); return mix(c, m, clamp(k, 0., 1.)); }
`;
const KEYSOF = ['uNoise', 'uMistF', 'uMistM', 'uMistT', 'uLeaf', 'uSunDir', 'uMist', 'uTime', 'uDay', 'uNight', 'uUp', 'uAutumn'];
export function woody(mat, U, key, { paint = '', vertex = '', head = '', vhead = '', more = [] } = {}) {
  mat.fog = false; return patch(mat, 'wood-' + key, (s) => {
    for (const k of [...KEYSOF, ...more]) s.uniforms[k] = U[k];
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP, vNw; uniform float uTime, uAutumn;\n' + vhead)
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n' + vertex + '\n{ vec4 wp = vec4(transformed, 1.); vec3 wn = objectNormal;\n#ifdef USE_INSTANCING\nwp = instanceMatrix * wp; wn = mat3(instanceMatrix) * wn;\n#endif\nvP = (modelMatrix * wp).xyz; vNw = normalize(mat3(modelMatrix) * wn); }');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vP, vNw;\n' + WOODS + head).replace('#include <color_fragment>', '#include <color_fragment>\n' + paint).replace('#include <opaque_fragment>', 'outgoingLight = inMist(outgoingLight, vP);\n#include <opaque_fragment>');
  });
}
/** For ShaderMaterials: the same uniforms. */
export const woodUniforms = (U, more = {}) => ({ ...Object.fromEntries(KEYSOF.map((k) => [k, U[k]])), ...more });

//  h | over the leaves: top, mid, horizon, sun, strength, cloud lit, shade, stars | mist on the floor, half-way | light from above on the floor, half-way | from below | rim
const COLS = ['top', 'mid', 'hor', 'light', 'cl', 'cs', 'mf', 'mm', 'hf', 'hm', 'gf', 'gm', 'rim'], NUMS = ['li', 'stars', 'hi'];
const key = (h, top, mid, hor, light, li, cl, cs, stars, mf, mm, hf, hm, gf, gm, hi, rim) => { const k = { h, top, mid, hor, light, li, cl, cs, stars, mf, mm, hf, hm, gf, gm, hi, rim }; for (const c of COLS) k[c] = new THREE.Color(k[c]); return k; };
const NIGHT = [0x0a1642, 0x1a3670, 0x3a6694, 0xb4ccff, 1.3, 0x5472b0, 0x1a2a54, 1, 0x12384e, 0x1d5060, 0x4a80b0, 0x5a8cbc, 0x1c3e50, 0x2a4c58, 1.32, 0x9ce0ff];
const KEYS = [
  key(0, ...NIGHT), key(4.6, ...NIGHT),
  key(6.3, 0x4a70b4, 0xb8bcd4, 0xffd2b0, 0xffca98, 2.0, 0xffdcc4, 0x948cbc, 0.2, 0x5a8ca0, 0xd8c49a, 0xa0c0dc, 0xe8dcc0, 0x3c5c5c, 0x7a7c58, 1.45, 0xffe4c4),
  key(8.4, 0x3a8cc8, 0x92d0e0, 0xeaf6d8, 0xfff0b8, 2.8, 0xffffff, 0xa8c8dc, 0, 0x4f9c98, 0xaedc86, 0xa4dce0, 0xdff4b4, 0x34645a, 0x6c9450, 1.55, 0xf0ffd0),
  key(12.5, 0x2c84c8, 0x7ccae4, 0xe0f4e0, 0xfff4c4, 3.0, 0xffffff, 0xa4c8de, 0, 0x4aa098, 0xb4e07e, 0xa8e2dc, 0xe4f8b4, 0x346a58, 0x74a050, 1.6, 0xecffd4),
  key(15.8, 0x3a86c0, 0x92ccd8, 0xf6f0cc, 0xffe9a8, 2.9, 0xfffaec, 0xa8bcd0, 0, 0x54988c, 0xc8d878, 0xa8d8d0, 0xeef0ac, 0x3a6250, 0x86944c, 1.55, 0xfff4c4),
  key(17.7, 0x4258a4, 0xdca08c, 0xffd094, 0xffc278, 2.7, 0xffd0a8, 0x88689c, 0.05, 0x557c84, 0xe8b468, 0x98a8cc, 0xf0c890, 0x4a4e54, 0x927448, 1.45, 0xffd498),
  key(19, 0x202e68, 0x6c60a4, 0xd89498, 0xc8acf0, 1.3, 0xb898b8, 0x40407a, 0.5, 0x2c4c68, 0x7c6e88, 0x7088c0, 0x9490bc, 0x2e3c54, 0x584e60, 1.38, 0xd8b4f0),
  key(20.6, ...NIGHT), key(24, ...NIGHT),
];
/** Autumn: mist and light by day and by night. The evenings keep some of their own colour. */
const GOLD = Object.fromEntries(Object.entries({ mf: [0xb07a4a, 0x2a3050], mm: [0xe6ac60, 0x46405c], hf: [0xf2e8dc, 0x6a7cb8], hm: [0xfaf2e4, 0x7c84bc], gf: [0x8a6448, 0x3a3448], gm: [0xb48a58, 0x4c4050], rim: [0xffeec0, 0xb8d0ff] }).map(([k, l]) => [k, l.map((c) => new THREE.Color(c))]));
const WX = { squall: { top: 0x2a4454, mid: 0x4a6a74, hor: 0x8aa8a4, cl: 0x708c94, cs: 0x34505c, mf: 0x3c6c70, mm: 0x7a9c84 }, fog: { top: 0x9ab4b4, mid: 0xb4c8c4, hor: 0xd0dcd4, cl: 0xd0dcd4, cs: 0xa8bcbc, mf: 0x86b0aa, mm: 0xc4d8b8 }, glassfall: { top: 0x1f5a78, mid: 0x5fb4b8, hor: 0xc8fff0, cl: 0xd8fff6, cs: 0x6aa8b8, mf: 0x58b0b4, mm: 0xa8ecd0 } };
for (const w of Object.values(WX)) for (const c in w) w[c] = new THREE.Color(w[c]);

export function createSky(G, U, group) {
  const cur = {}, w = { squall: 0, fog: 0, glassfall: 0 }, want = { ...w }, tmp = new THREE.Color(), C = () => new THREE.Color(); for (const c of COLS) cur[c] = C(); for (const n of NUMS) cur[n] = 0; cur.sea = cur.cl;
  Object.assign(U, { uMistF: { value: C() }, uMistM: { value: C() }, uMistT: { value: C() }, uLeaf: { value: C() }, uMist: { value: new THREE.Vector4(10, 130, 0.6, 0.02) }, uNight: { value: 0 }, uUp: { value: 0 }, uMoonK: { value: 0.33 } });
  const sun = new THREE.DirectionalLight(0xffffff, 2), hemi = new THREE.HemisphereLight(0xffffff, 0x666666, 1.4), dir = new THREE.Vector3(0, 1, 0), sunDir = new THREE.Vector3(), moonDir = new THREE.Vector3(), lamp = new THREE.PointLight(0xffcc80, 0, 13, 1.1); group.add(lamp);
  sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.04; let texel = 1, ahead = 9;
  function setQuality(q) { const on = q !== 'low', s = q === 'high' ? 2048 : 1024, e = q === 'high' ? 28 : 18, c = sun.shadow.camera; ahead = e * 0.5; sun.castShadow = on; lamp.visible = on; c.left = c.bottom = -e; c.right = c.top = e; c.near = 1; c.far = 150; c.updateProjectionMatrix(); texel = (e * 2) / s; if (sun.shadow.mapSize.x !== s) { sun.shadow.mapSize.set(s, s); sun.shadow.map?.dispose(); sun.shadow.map = null; } if (on && G.renderer?.shadowMap) G.renderer.shadowMap.enabled = true; }
  setQuality(G.quality); group.add(sun, sun.target, hemi); const fog = (G.scene.fog = new THREE.Fog(0x88b8a0, 20, 200)); let hour = 12, indoor = 0, wantIndoor = 0, day = 1, golden = 0, high = 0, mid = 0, cave = 0; const eye = new THREE.Vector3(0, -99, 0);

  const sky = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 20), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, toneMapped: false,
    uniforms: { ...woodUniforms(U), uMoonK: U.uMoonK, uTop: { value: cur.top }, uMid: { value: cur.mid }, uHor: { value: cur.hor }, uLit: { value: cur.cl }, uShade: { value: cur.cs }, uSun: { value: sunDir }, uMoon: { value: moonDir }, uSunCol: { value: cur.light }, uStars: { value: 0 }, uCover: { value: 0 }, uFogK: { value: 0 } },
    vertexShader: 'varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position * 10.0, 1.0); gl_Position = p.xyww; }',
    fragmentShader: `
      precision highp float; varying vec3 vD; uniform float uStars, uCover, uFogK, uMoonK; uniform vec3 uTop, uMid, uHor, uLit, uShade, uSun, uMoon, uSunCol;
      ${WOODS}
      vec4 N(vec2 p){ return textureLod(uNoise, p, 0.0); }
      float h31(vec3 p){ p = fract(p * vec3(.1031,.1030,.0973)); p += dot(p, p.yzx + 33.33); return fract((p.x + p.y) * p.z); }
      vec3 heaven(vec3 d) {
        float h = d.y, az = atan(d.z, d.x) * 0.15915494, sd = dot(d, uSun), md = dot(d, uMoon), clear = 1. - max(uCover, uFogK), night = uStars * clear, hb = h + (N(vec2(az * 4., h * 1.1)).r - .5) * .12 * smoothstep(0., .2, h);
        vec3 c = mix(uHor, uMid, smoothstep(.0, .26, hb)); c = mix(c, uTop, smoothstep(.18, .80, hb)); c += uSunCol * (.20 * smoothstep(.80, 1., sd) + .16 * smoothstep(.965, .978, sd)) * uDay * clear;
        if (night > .01) { vec3 p = d * 92.0, id = floor(p), f = fract(p) - .5; float r = h31(id), l = length(f), tw = .62 + .38 * sin(uTime * (.7 + r * 2.4) + r * 40.); c += mix(vec3(.74, .85, 1.), vec3(1., .88, .72), step(.6, fract(r * 77.))) * step(.970, r) * smoothstep(.27, .05, l) * tw * night * smoothstep(-.02, .12, h) * 1.3; c += vec3(.12, .16, .30) * smoothstep(.52, .76, N(vec2(az * 2. + h * .5, h * .8 + .2)).r) * night * smoothstep(.0, .4, h); }
        if (md > 0. && uStars > .01) { vec3 mr = normalize(cross(vec3(0., 1., 0.), uMoon)), mu = cross(uMoon, mr); vec2 mp = vec2(dot(d, mr), dot(d, mu)) / .088; float ml = length(mp), body = smoothstep(1.015, .985, ml); vec4 g = N(mp * .13 + .4), q = N(mp * vec2(.42, .20) + .1); vec3 mc = mix(vec3(1., .99, .91), vec3(.80, .87, .92), smoothstep(.50, .58, g.g * .6 + g.r * .4) * .8); mc *= 1. - .10 * smoothstep(.6, 1., ml);
          vec2 s = vec2(mp.x * .82 - mp.y * .57, mp.x * .57 + mp.y * .82); float edge = 1.12 - 2.24 * uMoonK + (q.r - .5) * .34 + .05 * sin(s.y * 11.) - .16 * s.y * s.y, dirt = smoothstep(-.10, .12, s.x - edge); vec3 soot = mix(vec3(.015, .018, .045), vec3(.10, .11, .19), smoothstep(.45, .65, q.g) * .7);
          c = mix(c, mix(mc, soot, dirt), body * uStars * (1. - uCover * .96) * (1. - uFogK * .8)); c += vec3(.36, .50, .82) * (.30 * smoothstep(3.6, 1., ml) * (1. - .55 * uMoonK) + .10 * smoothstep(.05, .0, abs(ml - 2.3))) * (1. - body) * night; }
        c = mix(c, mix(uSunCol, vec3(1.), .6), smoothstep(.9984, .9988, sd) * uDay * clear);
        if (h > .02) { // two kinds of cloud: broad ones that sail over your head, streaks further down
          float st = N(vec2(az * 3. + uTime * .0006, h * 5.2 + az)).r * .62 + N(vec2(az * 8. + uTime * .0011, h * 9. + az * 2.)).g * .38; c = mix(c, mix(uLit, uMid, .22), smoothstep(.52, .66, st) * smoothstep(.02, .14, h) * smoothstep(.60, .28, h) * .60 * clear);
          vec2 uv = d.xz / (h + .24) * .13 + vec2(uTime * .0011, uTime * .0005); vec4 a = N(uv), b = N(uv * 2.9 + 7.3); float dens = a.r * .66 + b.r * .20 + b.b * .14, th = mix(.556, .33, uCover), m = smoothstep(th, th + .022, dens) * smoothstep(.16, .36, h); vec2 toL = normalize(uSun.xz + 1e-4) * .022; float on = dens - (N(uv + toL).r * .66 + b.r * .20 + b.b * .14); vec3 cc = mix(uShade, uLit, max(smoothstep(.0, .022, on), smoothstep(th + .05, th + .02, dens) * .8)); c = mix(c, cc, m * .92); }
        return c;
      }
      /** A row of trunks far off: how much of one is in the way at azimuth x, height h; n of them all round. */
      vec2 row(float x, float h, float n, float s) { float c = floor(x * n), best = 0., tone = 0.; for (int j = -1; j < 2; j++) { float id = mod(c + float(j), n), q = fract(sin(id * 12.99 + s) * 43758.5), q2 = fract(q * 57.3), q3 = fract(q * 731.7); if (q3 < .42) continue; float mid_ = (c + float(j) + .25 + q * .5) / n, r = (.08 + .19 * q2 * q2) / n * (1. + .9 * exp(-max(h + .05, 0.) * 22.) + .16 * smoothstep(.2, .6, h)), d = abs(x - mid_ - (q - .5) * h * .02) / r; float k = smoothstep(1.06, .98, d); if (k > best) { best = k; tone = q2 + .35 * smoothstep(.0, 1., (x - mid_) / r); } } return vec2(best, tone); }
      void main(){
        vec3 d = normalize(vD); float h = d.y, az = atan(d.z, d.x) * 0.15915494 + .5, sd = dot(d, uSun), under = 1. - uUp; vec3 c = vec3(0.), sky_ = uUp > .001 || uAutumn > .01 ? heaven(d) : uLeaf;
        if (under > .001) {
          float far = 118., y = cameraPosition.y + h * far; c = mistAt(y); vec3 deep = mix(c, mix(${lit(0x123a44)}, ${lit(0x2a5a34)}, smoothstep(0., 40., y)) * (.35 + .65 * uDay), .30); deep = mix(deep, mix(c, vec3(.42, .20, .12) * (.3 + .7 * uDay), .30), uAutumn);
          for (int i = 0; i < 2; i++) { float k = float(i); vec2 t = row(fract(az + k * .013), h, mix(74., 40., k), 3. + k * 8.); vec3 tc = mix(c, deep, mix(.45, 1., k) * (.75 + .35 * t.y)); c = mix(c, tc, t.x * smoothstep(-.10, .02, h) * (1. - uFogK)); }
          // the roof of the wood, a plane about forty metres up: it slides over you as you walk
          float H = max(41. - cameraPosition.y, 3.), t = H / max(h, .02); vec2 q = cameraPosition.xz + d.xz * t; float fade = smoothstep(150., 30., t * length(d.xz)) * smoothstep(.05, .24, h);
          if (fade > .001) { vec2 sw = .5 * sin(uTime * .25 + q.yx * .06); vec4 n1 = N((q + sw) * .011), n2 = N((q + sw) * .037 + .2), n3 = N((q + sw * .5) * .12), n4 = N(q * .33 + .4); float mass = n1.r * .42 + n2.g * .30 + n3.b * .16 + n4.g * .12, hole = smoothstep(mix(.545, .445, uAutumn), mix(.590, .490, uAutumn), mass), back = smoothstep(.36, .56, mass);
            float gone = uAutumn; vec3 leaf = mix(uLeaf * vec3(.14, .30, .24), uLeaf * vec3(.62, .92, .42), back); leaf *= .80 + .45 * step(.5, n4.r) * smoothstep(.40, .55, n3.g); vec3 gl = gold_(clamp(n1.g * 1.6 - .3 + (n3.r - .5) * .5, 0., .99)); leaf = mix(leaf, gl * (.30 + .85 * back) * (.25 + .75 * uDay), gone);
            vec3 open = mix(uLeaf * 1.35 + vec3(.12), sky_, mix(.30, .95, uAutumn)); vec3 roof = mix(leaf, open, hole); roof += uSunCol * uDay * (.55 * smoothstep(.90, 1., sd) + .35 * smoothstep(.97, .995, sd)) * (.35 + .65 * back); c = mix(c, roof, fade); }
          c += uSunCol * uDay * mix(.16, .09, uAutumn) * smoothstep(.55, 1., sd) * (1. - uCover);
        }
        if (uUp > .001) { vec3 s = sky_; float shut = 1. - smoothstep(.22, .72, uAutumn);
          if (shut > .001) { // until they fall, there are leaves over your head even on the crown, and light between them, and no blue at all
            vec2 q = cameraPosition.xz + d.xz * (24. / max(h, .03)), sw = .5 * sin(uTime * .25 + q.yx * .06); vec4 n1 = N((q + sw) * .013 + .3), n2 = N((q + sw) * .043 + .6), n3 = N((q + sw * .5) * .13), n4 = N(q * .36 + .1); float mass = n1.r * .42 + n2.g * .30 + n3.b * .16 + n4.g * .12, hole = smoothstep(.535, .585, mass), back = smoothstep(.36, .56, mass);
            vec3 leaf = mix(uLeaf * vec3(.20, .40, .28), uLeaf * vec3(.62, .92, .42), back) * (.80 + .45 * step(.5, n4.r) * smoothstep(.40, .55, n3.g)), glow = mix(uMistT, uLeaf * 1.3 + vec3(.10), smoothstep(.0, .22, h)); glow += uSunCol * uDay * (.45 * smoothstep(.90, 1., sd) + .3 * smoothstep(.97, .995, sd));
            s = mix(s, mix(glow, leaf, (1. - hole) * smoothstep(.09, .34, h)), shut); }
          for (int i = 0; i < 3; i++) { float k = float(i), top = .050 - .017 * k + (.055 - .012 * k) * (N(vec2(az * (3. + 2. * k) + k * .37, .21 + k * .3)).r - .42) + .010 * (N(vec2(az * (22. + 9. * k), .7 + k * .2)).b - .3); vec3 far_ = mix(mix(uLeaf * vec3(.34, .62, .42), gold_(clamp(N(vec2(az * 9. + k * .3, .5)).r * 1.4 - .35, 0., .7)) * .8 * (.25 + .75 * uDay), uAutumn), uMistT, .78 - .16 * k); s = mix(s, far_, smoothstep(top + .003, top - .003, h)); } s = mix(s, uMistT, smoothstep(.02, -.03, h) * .8); c = mix(c, s, uUp); }
        if (uCover > .01) c = mix(c, mistAt(cameraPosition.y + h * 60.), uCover * .45); c = mix(c, mistAt(cameraPosition.y), uFogK * smoothstep(1., .1, h) * .92);
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }` }));
  sky.frustumCulled = false; sky.renderOrder = 5; sky.name = 'sky'; group.add(sky); const S = sky.material.uniforms;

  function palette() {
    let i = 0; while (KEYS[i + 1].h < hour) i++; const a = KEYS[i], b = KEYS[i + 1], t = clamp((hour - a.h) / (b.h - a.h)); for (const c of COLS) cur[c].copy(a[c]).lerp(b[c], t); for (const n of NUMS) cur[n] = lerp(a[n], b[n], t);
    if (cave > 0.001) { const N = KEYS[0]; for (const c of COLS) cur[c].lerp(N[c], cave * 0.82); for (const n of NUMS) cur[n] = lerp(cur[n], N[n], cave * 0.82); }      // in Underleaf it is always night, until the leaves come down
    const s = ((hour - 6) / 12) * Math.PI, m = ((hour - 18) / 12) * Math.PI; sunDir.set(Math.cos(s) * 0.86, Math.sin(s) * 0.92 + 0.05, 0.40).normalize(); moonDir.set(Math.cos(m) * 0.78, Math.sin(m) * 0.62 + 0.08, -0.62).normalize();          // the moon stands in the north: over the crown
    const up = hour > 5.6 && hour < 18.9; day = up ? clamp(Math.min(hour - 5.6, 18.9 - hour) / 1.4) * (1 - 0.88 * cave) : 0; dir.copy(up ? sunDir : moonDir); dir.y = Math.max(dir.y, 0.38); dir.normalize();
    for (const k in GOLD) cur[k].lerp(tmp.copy(GOLD[k][1]).lerp(GOLD[k][0], day), golden * 0.86); if (golden) { cur.hor.lerp(tmp.set(0xffe8bc), golden * day * 0.55); cur.light.lerp(tmp.set(0xffdc94), golden * day * 0.5); const blue = golden * clamp((17.7 - hour) / 1.2) * clamp((hour - 6.6) / 1.2); /* what they have not seen for years: between day and evening the keys mix to grey */ cur.top.lerp(tmp.set(0x2b7ccc), blue * 0.7); cur.mid.lerp(tmp.set(0x7cc4ea), blue * 0.75); cur.cs.lerp(tmp.set(0xc4d8ea), blue * 0.7); }
    const lum = 0.2 + 0.8 * day; for (const id in w) { const k = w[id]; if (k < 0.002) continue; const wx = WX[id]; for (const c in wx) cur[c].lerp(tmp.copy(wx[c]).multiplyScalar(id === 'glassfall' ? Math.max(0.35, lum) : lum), k * (id === 'glassfall' ? 0.5 : 0.85)); }
    cur.li *= (1 - w.squall * 0.5) * (1 - w.fog * 0.5); cur.hi *= 1 + w.squall * 0.1 + w.fog * 0.15; const edge = up ? clamp(Math.min(hour - 5.6, 18.9 - hour) / 0.5) : clamp(Math.min(hour < 6 ? 5.6 - hour : 9, hour > 18 ? hour - 18.9 : 9) / 0.5); sun.userData.i = cur.li * edge;
    S.uStars.value = cur.stars; S.uCover.value = w.squall; S.uFogK.value = w.fog; U.uDay.value = day; U.uNight.value = cur.stars; U.uSunDir.value.copy(dir); U.uSunCol.value.copy(cur.light).multiplyScalar(Math.min(1, cur.li / 2) * edge); U.uSkyTint.value.copy(cur.mm).lerp(cur.mid, 0.3); U.uGust.value = 0.35 + w.squall * 1.5 + w.glassfall * 0.1 + golden * 0.35; U.uWet.value = w.squall;
    U.uMistF.value.copy(cur.mf); U.uMistM.value.copy(cur.mm); U.uMistT.value.copy(cur.hor).lerp(cur.mid, 0.25); U.uLeaf.value.copy(cur.mm).lerp(cur.light, 0.35).multiplyScalar(lerp(0.4, 1, day) * (1 - golden * 0.2)); storey(); sun.position.copy(sun.target.position).addScaledVector(dir, 80);
  }
  /** What the height of the lens changes. */
  function storey() {
    const low = 1 - mid; U.uUp.value = high; fog.color.copy(cur.mf).lerp(cur.mm, mid).lerp(U.uMistT.value, high); fog.near = lerp(lerp(lerp(9, 16, mid), 60, high), 3, Math.max(w.fog, w.squall * 0.6)); fog.far = lerp(lerp(lerp(lerp(118, 175, mid), 150, golden * low), 760, high), 55, Math.max(w.fog, w.squall * 0.35)); U.uFogColor.value.copy(fog.color); U.uFogNF.value.set(fog.near, fog.far); U.uMist.value.set(fog.near, fog.far, lerp(0.62, 0.2, high) * (1 - golden * 0.25), lerp(0.024, 0.014, mid));
    sun.color.copy(cur.light).lerp(tmp.set(0xd8f0a0), (1 - high) * 0.4 * (1 - golden) * day); hemi.color.copy(cur.hf).lerp(cur.hm, mid).lerp(tmp.copy(cur.mid).lerp(cur.cl, 0.4), high * 0.7); hemi.groundColor.copy(cur.gf).lerp(cur.gm, mid); sun.shadow.intensity = lerp(0.8, 0.4, Math.max(w.squall, w.fog));
  }
  const a1 = new THREE.Vector3(), a2 = new THREE.Vector3(), up3 = new THREE.Vector3(0, 1, 0), at = new THREE.Vector3(), seen = { r: 0, g: 0, b: 0 }, ROOM = [0x140d12, 0xe6c8a8, 0x8a6048].map((c) => new THREE.Color(c)), DUSK = new THREE.Color(), MOON = [0.62, 0.92, 1.7];
  function breathe() {
    fog.color.getRGB(seen, THREE.SRGBColorSpace); const a = air.uAir.value, k = air.uAirK.value, roof = Math.min(1, indoor * 1.6); a.x = seen.r; a.y = seen.g; a.z = seen.b; a.w = lerp(lerp(0.5, 0.25, high), 0.05, roof); k.x = lerp(10, 26, high); k.y = lerp(0.018, 0.006, high);
    toonUniforms.uRimColor.value.copy(cur.rim); toonUniforms.uRimPower.value = lerp(0.7, 0.55, high) * (1 - w.fog * 0.5); DUSK.copy(cur.mf).multiplyScalar(0.16).lerp(tmp.set(0x0e1834), golden * 0.9); toonUniforms.uFloor.value.copy(DUSK).lerp(ROOM[0], roof); toonUniforms.uMoon.value.set(...MOON, 0.1 * cur.stars * (1 - roof)); hemi.color.lerp(ROOM[1], roof); hemi.groundColor.lerp(ROOM[2], roof);
  }
  let last = -1;
  return {
    setQuality, sun, hemi, lamp, fog, sky, w, cur, sunDir, moonDir, dir, get day() { return day; }, get hour() { return hour; }, get dark() { return Math.max((1 - clamp(day * 1.5)) * (1 - 0.35 * cave) /* forty lamps, but nobody turns orange */, w.squall * 0.4); }, flash: 0, /** 0 on the floor .. 1 up among the leaves */ get mid() { return mid; }, /** 1 over them */ get high() { return high; },
    setTime(h) { hour = ((h % 24) + 24) % 24; palette(); }, setWeather(id, now) { for (const k in want) want[k] = k === id ? 1 : 0; if (now) { Object.assign(w, want); palette(); } }, setIndoor(v) { wantIndoor = v; }, setAutumn(k) { golden = clamp(k); palette(); },
    update(dt, camera, p) {
      let ch = false; for (const k in w) if (w[k] !== want[k]) { const d = want[k] - w[k], s = dt / 4; w[k] = Math.abs(d) < s ? want[k] : w[k] + Math.sign(d) * s; ch = true; } 
      const y = camera.position.y; mid = smooth(6, 19, y); { const c = camera.position, to = smooth(62, 36, Math.hypot(c.x - 70, c.z - 64)) * (1 - smooth(6, 15, y)) * (1 - golden), d = to - cave; if (Math.abs(d) > 0.003) { cave = eye.distanceToSquared(c) > 144 ? to : Math.abs(d) < dt ? to : cave + Math.sign(d) * dt; ch = true; } eye.copy(c); } if (ch) palette();
      high = smooth(33.5, 42, y); if (Math.abs(y - last) > 0.05 || indoor > 0.001) { last = y; storey(); }
      indoor += (wantIndoor - indoor) * (1 - Math.exp(-4 * dt)); breathe(); sun.intensity = sun.userData.i * lerp(lerp(0.62, 0.92, mid), 1, Math.max(high, golden * 0.8)) * (1 - Math.min(1, indoor * 1.4)); hemi.intensity = lerp(cur.hi, 1.5, Math.min(1, indoor * 1.4));
      if (p) { camera.getWorldDirection(at).setY(0).normalize().multiplyScalar(ahead).add(p); a1.crossVectors(up3, dir).normalize(); a2.crossVectors(dir, a1); const u = Math.round(at.dot(a1) / texel) * texel - at.dot(a1), v = Math.round(at.dot(a2) / texel) * texel - at.dot(a2); sun.target.position.copy(at).addScaledVector(a1, u).addScaledVector(a2, v); sun.position.copy(sun.target.position).addScaledVector(dir, 80); sun.target.updateMatrixWorld(); }
    },
  };
}
