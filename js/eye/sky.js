// Hours, light and the painted sky of the Eye. Same handles as js/world/atmos.js. All round stands the wall of the Long Storm, thirty kilometres of it, turning slowly, with lightning standing in it like trees; in the middle it is still, pale gold and violet, with northern lights at night.
// setCalm: the wall lies down and there are stars, more than anybody has seen. setStorm: it falls inwards, and the light goes. setFace: the storm looks at you, out of the north west.
import * as THREE from 'three';
import { toonUniforms, air } from '../core/toon.js';
import { clamp, lerp } from '../world/util.js';
import { SEAWARD, ARENA } from './layout.js';

//  h, sky top mid low | sun, strength | shade from above, from below, strength | rim, strength | wall lit, wall shade | stars | cloud sea lit, cloud sea shade | mist | air tint, strength | darkest shade, moonlight
const COLS = ['top', 'mid', 'low', 'light', 'hs', 'hg', 'rim', 'cl', 'cs', 'sl', 'ss', 'mist', 'air', 'fl'], NUMS = ['li', 'hi', 'rp', 'stars', 'ak', 'mk'];
const key = (h, top, mid, low, light, li, hs, hg, hi, rim, rp, cl, cs, stars, sl, ss, mist, air, ak, fl, mk) => { const k = { h, top, mid, low, light, li, hs, hg, hi, rim, rp, cl, cs, stars, sl, ss, mist, air, ak, fl, mk }; for (const c of COLS) k[c] = new THREE.Color(k[c]); return k; };
const N1 = [0x10164a, 0x33307e, 0x6a4c9c, 0xb4b8ff, 1.5, 0x6a6cc8, 0x4c4884, 1.36, 0xb0b4ff, 0.9, 0x5a5698, 0x100e2a, 1, 0x7a7ac0, 0x34346c, 0x3c3a72, 0x3c3c78, 0.34, 0x0d0e30, 0.18];
const STILL = [
  key(0, ...N1), key(4.4, ...N1),
  key(6, 0x6f8fd8, 0xd9a8c8, 0xffdca4, 0xffcf9c, 2.1, 0xaea4ec, 0xa088b0, 1.5, 0xffdcc0, 0.8, 0xffc49c, 0x3c2c50, 0.3, 0xffe2cc, 0xb39ac4, 0xe8c0c4, 0xcdaecb, 0.3, 0x140e24, 0.05),
  key(8.5, 0x7ea6e4, 0xc9c4ec, 0xffeec4, 0xffe8b8, 2.75, 0xbab4f6, 0xac9cc0, 1.6, 0xfff0d8, 0.65, 0xffe6bc, 0x3d3558, 0, 0xf6ecea, 0xb9b0d2, 0xe6dae4, 0xcfc4e0, 0.26, 0x0e0c1c, 0),
  key(13, 0x7aa8ea, 0xc4c8f2, 0xfff2cc, 0xfff0c8, 2.95, 0xbdbcfa, 0xb2a6c4, 1.62, 0xf4f0ff, 0.6, 0xffedca, 0x40395e, 0, 0xf2ecf2, 0xbcb6d6, 0xeae2ea, 0xd2cce8, 0.24, 0x0d0c1c, 0),
  key(16.4, 0x7490d8, 0xd2b8e4, 0xffe2a8, 0xffdc9c, 2.85, 0xb4a8f0, 0xb0949e, 1.56, 0xffe8c4, 0.7, 0xffd9a2, 0x40325a, 0, 0xfff2dc, 0xc0aed6, 0xf0d6cc, 0xd8c0d4, 0.27, 0x100c1e, 0),
  key(18.2, 0x4a55ac, 0xcb7fac, 0xffbc78, 0xffbe78, 2.6, 0x9488e0, 0x946a7c, 1.46, 0xffc48c, 0.9, 0xff9d6a, 0x33213f, 0.1, 0xffc8a4, 0x9d7cb0, 0xd99a9c, 0xb884a4, 0.32, 0x140a20, 0),
  key(19.7, 0x20246a, 0x7a4c9c, 0xd87c94, 0xd0a4f0, 1.45, 0x7a72d0, 0x5c4678, 1.42, 0xd8b0ff, 0.95, 0xa06a98, 0x1c1434, 0.6, 0xa684c0, 0x54427e, 0x7c5a90, 0x6a5088, 0.34, 0x0f0b26, 0.1),
  key(21.2, ...N1), key(24, ...N1),
];
// when she sleeps: wide, washed, and at night full of stars
const N2 = [0x0a1244, 0x1f3480, 0x5a62a8, 0xccd2ff, 1.6, 0x7480d4, 0x4a4a80, 1.4, 0xc0ccff, 0.9, 0x8088c4, 0x2c3470, 1, 0xa4acdc, 0x414a8c, 0x5a64a4, 0x4a5498, 0.26, 0x0b1030, 0.16];
const CALM = [
  key(0, ...N2), key(4.4, ...N2),
  key(5.9, 0x5a7cc8, 0xf0b0bc, 0xffe2a8, 0xffce98, 2.2, 0xaaa4ee, 0x94707c, 1.48, 0xffdcc0, 0.75, 0xffe8d0, 0xa68cb8, 0.2, 0xffe6cc, 0xc4a4cc, 0xf4ccc4, 0xd8b4c8, 0.26, 0x120c1e, 0.04),
  key(8, 0x4e98dc, 0xa8daea, 0xfff0cc, 0xffe6b4, 2.95, 0xb8c0fa, 0x9c90a4, 1.58, 0xfff2d8, 0.6, 0xfffbf0, 0xb0bcdc, 0, 0xffffff, 0xc4cce8, 0xeaf0f0, 0xc8dcec, 0.24, 0x0a0c18, 0),
  key(13, 0x3a90dc, 0x90d0f0, 0xe4f4f0, 0xfff4d4, 3.05, 0xb8c8fe, 0x9ca0b0, 1.6, 0xe8f4ff, 0.5, 0xffffff, 0xb4c8e4, 0, 0xffffff, 0xc2d2ee, 0xe4f0f6, 0xc0dcf0, 0.22, 0x0a0f1a, 0),
  key(18, 0x4860b4, 0xf0a890, 0xffd890, 0xffc67c, 2.85, 0x9a96e8, 0x986a74, 1.46, 0xffcc94, 0.8, 0xffdab0, 0x8c6c9c, 0.05, 0xffdcb8, 0xb494c0, 0xf4bca4, 0xd8a4ac, 0.28, 0x100c20, 0),
  key(19.6, 0x202c70, 0x7860a8, 0xe49094, 0xccacf6, 1.4, 0x7c80d8, 0x544468, 1.44, 0xd6b0f6, 0.85, 0xc498c0, 0x483f84, 0.6, 0xb8a0d4, 0x5e5698, 0x9478ac, 0x786cac, 0.28, 0x0c1028, 0.12),
  key(21, ...N2), key(24, ...N2),
];
const WX = { // the hour under other skies; multiplied by daylight before mixing
  storm: { top: 0x1e2440, mid: 0x343a58, low: 0x6a6480, cl: 0x5a5878, cs: 0x0e0c1e, sl: 0x8a86a4, ss: 0x34304e, mist: 0x565270, air: 0x4e4a6c, hs: 0x8a86c4 },
  squall: { top: 0x4a567c, mid: 0x7078a0, low: 0xb0a8bc, cl: 0x908cac, cs: 0x1e1a34, sl: 0xb8b2cc, ss: 0x5e5a80, mist: 0x8a84a4, air: 0x7a769a, hs: 0xa09cd4 },
  fog: { top: 0xb0b4d4, mid: 0xcac6dc, low: 0xe8dedc, cl: 0xd8d0dc, cs: 0x8a84a8, sl: 0xf0eaf0, ss: 0xc0b8d4, mist: 0xdad2de, air: 0xd0c8da },
  glassfall: { top: 0x2f7a98, mid: 0x7fd0d0, low: 0xd8fff4, cl: 0xc8f0ec, cs: 0x2c5468, sl: 0xe4fff8, ss: 0x88b8c4, mist: 0xb8e4e0, air: 0xa8dcd8 },
};
for (const w of Object.values(WX)) for (const c in w) w[c] = new THREE.Color(w[c]);

export function createSky(G, U, group) {
  const cur = {}, w = { squall: 0, fog: 0, glassfall: 0 }, want = { squall: 0, fog: 0, glassfall: 0 }, tmp = new THREE.Color(), tmp2 = new THREE.Color(); for (const c of COLS) cur[c] = new THREE.Color(); cur.sea = cur.sl; for (const n of NUMS) cur[n] = 0;
  const sun = new THREE.DirectionalLight(0xffffff, 2), hemi = new THREE.HemisphereLight(0xffffff, 0x666666, 1.4), dir = new THREE.Vector3(0, 1, 0), sunDir = new THREE.Vector3(), moonDir = new THREE.Vector3(), lamp = new THREE.PointLight(0xffcc80, 0, 13, 1.1); group.add(lamp);
  sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.04; let texel = 1, ahead = 9;
  function setQuality(q) {
    const on = q !== 'low', s = q === 'high' ? 2048 : 1024, e = q === 'high' ? 26 : 17, c = sun.shadow.camera; ahead = e * 0.5; sun.castShadow = on; lamp.visible = on; c.left = c.bottom = -e; c.right = c.top = e; c.near = 1; c.far = 150; c.updateProjectionMatrix(); texel = (e * 2) / s;
    if (sun.shadow.mapSize.x !== s) { sun.shadow.mapSize.set(s, s); sun.shadow.map?.dispose(); sun.shadow.map = null; } if (on && G.renderer?.shadowMap) G.renderer.shadowMap.enabled = true;
  }
  setQuality(G.quality); group.add(sun, sun.target, hemi); const fog = (G.scene.fog = new THREE.Fog(0xd8cce0, 60, 900)), NW = Math.atan2(SEAWARD.z - ARENA.z, SEAWARD.x - ARENA.x) / (Math.PI * 2);
  let hour = 17, indoor = 0, wantIndoor = 0, day = 1, flash = 0, nextFlash = 5, face = 0, wantFace = 0, calm = -1, storm = -1;

  const sky = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 20), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, toneMapped: false,
    uniforms: { uNoise: U.uNoise, uTime: U.uTime, uTop: { value: cur.top }, uMid: { value: cur.mid }, uLow: { value: cur.low }, uLit: { value: cur.cl }, uShade: { value: cur.cs }, uMist: U.uFogColor, uSun: { value: sunDir }, uMoon: { value: moonDir }, uSunCol: { value: cur.light }, uStars: { value: 0 }, uDay: { value: 1 }, uFlash: U.uFlash, uBolt: { value: 0 }, uFogK: { value: 0 }, uCalm: U.uCalm, uStorm: U.uStorm, uFace: { value: new THREE.Vector2(NW + 1, 0) }, uGlassK: { value: 0 } },
    vertexShader: 'varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position * 10.0, 1.0); gl_Position = p.xyww; }',
    fragmentShader: `
      precision highp float; varying vec3 vD; uniform sampler2D uNoise; uniform float uTime, uStars, uDay, uFlash, uBolt, uFogK, uCalm, uStorm; uniform vec2 uFace; uniform vec3 uTop, uMid, uLow, uLit, uShade, uMist, uSun, uMoon, uSunCol;
      vec4 N(vec2 p){ return textureLod(uNoise, p, 0.0); }
      float h31(vec3 p){ p = fract(p * vec3(.1031,.1030,.0973)); p += dot(p, p.yzx + 33.33); return fract((p.x + p.y) * p.z); }
      float h1(float n){ return fract(sin(n * 127.1) * 43758.5453); }
      // the billows of the wall: heaped cloud, leaning a little the way it turns
      float heap(vec2 p){ vec4 a = N(p * vec2(1., .62)), b = N(p * vec2(3., 2.0) + vec2(a.r * .20, .37)); return a.b * .40 + a.r * .42 + b.b * .18; }
      // lightning that stands like a tree: x across, y up from the root (0..1), s its number. Returns core and glow
      vec2 tree(float x, float y, float s){ float o = 0., g = 0.; float j = (N(vec2(y * .55, s * .371)).g - .5) * .030 + (N(vec2(y * 2.6, s * .713)).g - .5) * .010; float t = x - j; float up = smoothstep(1., .55, y);
        for (int i = 0; i < 5; i++) { float f = float(i), y0 = i == 0 ? -1. : .16 + .13 * f + .08 * h1(s + f), side = (mod(f, 2.) < .5 ? 1. : -1.) * (.5 + h1(s * 3.1 + f)); float q = max(0., y - y0), k = t - (i == 0 ? 0. : side * (q * .085 + (N(vec2(y * 1.9 + f, s * .53)).r - .5) * .06 * smoothstep(0., .3, q))); float on = step(y0, y) * (i == 0 ? 1. : smoothstep(.75, .35, q)); float wd = (i == 0 ? .0020 : .0012) * (1.1 - y); o = max(o, on * smoothstep(wd, wd * .35, abs(k))); g = max(g, on * exp(-abs(k) * 190.)); }
        return vec2(o, g) * up; }
      void main(){
        vec3 d = normalize(vD); float h = d.y, az = atan(d.z, d.x) * 0.15915494, sd = dot(d, uSun), md = dot(d, uMoon), clear = 1. - uFogK;
        float brush = (N(vec2(az * 5., h * 1.3)).r - .5) * .16;
        // the sky in the opening: gold where it meets the wall, violet, then blue
        vec3 c = mix(uLow, uMid, smoothstep(.18, .56, h + brush + .30 * uCalm)); c = mix(c, uTop, smoothstep(.45, .98, h + brush * .7 + .22 * uCalm));
        { vec2 P = d.xz / (max(h, .05) + .35); float r = length(P), t = atan(P.y, P.x) * .15915494; vec4 q = N(vec2(t * 2. + r * .42 - uTime * .0007, r * .55)), e = N(vec2(t * 5. + r * .9 - uTime * .0010, r * 1.7 + .3)); float wisp = smoothstep(.55, .72, q.r * .62 + e.g * .38) * smoothstep(.15, .5, h); c = mix(c, mix(uLit, uLow, .4), wisp * .42 * (1. - .6 * uCalm)); } // long combed wisps, wound round the middle
        float open = clear * (1. - .9 * uStorm), night = uStars * open;
        if (night > .01) {
          vec3 p = d * 92.0, id = floor(p), f = fract(p) - .5; float r = h31(id), l = length(f), tw = .62 + .38 * sin(uTime * (1. + r * 3.) + r * 40.), dim = night * (.45 + .55 * uCalm); vec3 tint = mix(vec3(.72, .84, 1.), vec3(1., .88, .70), step(.6, fract(r * 77.)));
          c += tint * step(mix(.980, .966, uCalm), r) * smoothstep(.27, .05, l) * tw * dim * 1.3; c += tint * step(.9962, r) * (smoothstep(.5, .0, l) * .35 + smoothstep(.035, .0, min(abs(f.x + f.z), abs(f.y))) * smoothstep(.5, .1, l) * .6) * tw * dim;
          p = d * 205.0; id = floor(p); r = h31(id + 7.); float band = 1. - abs(dot(d, normalize(vec3(.58, .30, -.74)))) * 2.4, mist = N(vec2(az * 3. + h * .4, h * 1.1 + .2)).r * .6 + N(vec2(az * 9., h * 3.4)).g * .4, milk = smoothstep(.0, .9, band + (mist - .5) * 1.1) * dim;
          c += vec3(.80, .88, 1.) * step(mix(.985, .935, milk), r) * smoothstep(.30, .08, length(fract(p) - .5)) * (.45 + .4 * milk) * dim; c += mix(vec3(.10, .12, .32), vec3(.36, .26, .44), smoothstep(.45, .65, mist)) * milk * .9 * (.3 + .7 * uCalm);
          for (int i = 0; i < 3; i++) { float k = float(i), foot = .40 - .30 * uCalm + .13 * k + .07 * sin(az * 12.566 + k * 2.1 + uTime * .021) + .05 * sin(az * 25.13 - uTime * .013 + k), y = h - foot, ray = smoothstep(.36, .70, N(vec2(az * (9. + 4. * k) + k * .3 + uTime * .0016, uTime * .0021 + k * .37)).r) * (.55 + .45 * N(vec2(az * 62., k * .3)).g), on = smoothstep(.30, .62, N(vec2(az * 2. + k * .41 - uTime * .0009, .6 + k * .2)).r);
            float v = smoothstep(-.010, .012, y) * exp(-max(y, 0.) * (4.2 + k)) * ray * on; c += mix(vec3(.18, .95, .66), mix(vec3(.55, .34, 1.), vec3(1., .45, .72), smoothstep(.2, .5, y)), smoothstep(.02, .24, y)) * v * night * (.95 - .25 * uCalm); } // northern lights
        }
        if (md > 0.) { vec3 mr = normalize(cross(vec3(0., 1., 0.), uMoon)), mu = cross(uMoon, mr); vec2 mp = vec2(dot(d, mr), dot(d, mu)) / .062; float ml = length(mp), body = smoothstep(1.02, .98, ml), dark = smoothstep(1.0, .95, length(mp - vec2(.42, .2))); vec3 mc = mix(vec3(.97, .97, .90), vec3(.82, .87, .88), step(.56, N(mp * .16).g)); c = mix(c, mix(mc, uMid, dark * .88), body * night); c += vec3(.42, .42, .80) * (.22 * smoothstep(3.4, 1., ml) + .10 * smoothstep(2.02, 1.98, ml)) * night; }
        c = mix(c, vec3(1., .985, .93), smoothstep(.9976, .9982, sd) * uDay * open); c += uSunCol * (.24 * smoothstep(.72, 1., sd) + .12 * smoothstep(.962, .97, sd)) * uDay * open;

        // ---- the wall
        float turn = uTime * (.00085 + .004 * uStorm), top = mix(mix(.60, .070, uCalm), 1.04, uStorm), v0 = h / top; vec2 p = vec2(az * 4. + turn * 4. + v0 * .14, v0 * .62 - uTime * .0004); float n = heap(p), edge = top * (1. + (n - .46) * .80 + (N(vec2(az * 2. + turn * 2., .13)).r - .5) * .34);
        float a = smoothstep(edge + .004, edge - .012, h) * mix(1., .80, uFogK);
        if (a > .003) {
          float v = clamp(h / edge, 0., 1.), nu = heap(p + vec2(.012, .055)), nl = heap(p + vec2(-.040, .016)), l = (n - nu) * 1.9 + (n - nl) * .9, deep = smoothstep(.56, .34, n);
          float lightK = l + (v - .62) * .62 + .30 * smoothstep(.55, 1., sd * .5 + .5) * uDay; vec3 mid = mix(uShade, uLit, .34), s = mix(uShade * .82, uShade * 1.25 + uMid * .06, smoothstep(.0, .8, v)); s = mix(s, mid, smoothstep(-.16, .10, lightK) * (.18 + .72 * v)); s = mix(s, mix(mid, uLit, .55), smoothstep(.10, .16, lightK) * smoothstep(.40, .95, v)); s = mix(s, uLit, smoothstep(.27, .33, lightK) * smoothstep(.55, 1., v)); s = mix(s, uShade * .74, deep * .45 * (1. - v * .6));
          s = mix(s, mix(uLit, uLow, .5) * 1.02, smoothstep(.80, 1., v + l * .25) * .75 * (1. - uStorm * .8)); // its upper rim stands in the light
          // shelves of torn cloud drawn out round it
          float sh = N(vec2(az * 2. + turn * 9., v0 * 2.1 + n * .10)).r; s = mix(s, mix(uShade, uLit, .16 + .26 * v), smoothstep(.54, .72, sh) * .42);
          float trees = (1. - uCalm) * clear * (1. - .8 * uFace.y * smoothstep(.16, .10, abs(fract(az - uFace.x + .5) - .5))); vec3 blue = vec3(.80, .84, 1.); float cell = az * 13. + turn * 13., tid = mod(floor(cell), 13.), fx = fract(cell) - .5 - (h1(tid + .5) - .5) * .46, big = .45 + .5 * h1(tid * 1.7); float reach = .16 + .42 * h / (top * big), rim = smoothstep(.5, .36, abs(fract(cell) - .5)); vec2 tr = trees > .01 && abs(fx) < reach ? tree(fx / 13. * 2.2, h / (top * big), tid + 3.) * rim * smoothstep(reach, reach * .72, abs(fx)) : vec2(0.); /* light dies away before the edge of its own strip of sky */ float pulse = .72 + .28 * sin(uTime * (.7 + h1(tid)) + tid * 2.3) + uFlash * step(abs(tid - uBolt), .5) * 1.6;
          s += (vec3(.62, .52, 1.) * tr.y * .55 + blue * tr.x * 1.1) * trees * pulse * smoothstep(-.01, .03, h); s += vec3(.36, .30, .66) * trees * rim * (exp(-abs(fx) * 7.) * (1. - smoothstep(.0, .55, v)) * .20 * pulse) * (.4 + n);
          if (uFace.y > .01) { // two hollows and a mouth, as the first face anybody drew
            float x = (fract(az - uFace.x + .5) - .5) * 6.2832, y = (h - .40) + (n - .46) * .05; vec2 q = vec2(abs(x) - .20, y - .15); float eye = smoothstep(.095, .070, length(q * vec2(1., .72 + .3 * step(0., q.y)))), brow = smoothstep(.030, .012, abs(q.y - .13 + q.x * .30)) * smoothstep(.16, .11, abs(q.x)), mouth = smoothstep(.100, .070, length(vec2(x, y + .20) * vec2(.72, 1. + .4 * step(0., y + .20)))), nose = smoothstep(.022, .008, abs(abs(x) - .018 - .02 * smoothstep(.08, -.08, y))) * smoothstep(.10, .06, abs(y - .02)); float dark = max(max(eye, mouth), max(brow, nose) * .7);
            float ring = smoothstep(.55, .40, length(vec2(x, (y - .02) * .82))); s = mix(s, mix(uShade, uLit, .55), ring * uFace.y * .28); s = mix(s, vec3(.012, .012, .035), dark * uFace.y * .94); s += vec3(.75, .84, 1.) * (smoothstep(.022, .008, length((q - vec2(0., -.018)) * vec2(1., .7))) + .35 * exp(-length(q) * 34.)) * uFace.y; }
          s = mix(s, uMist, smoothstep(.055, .0, h) * (.55 + .45 * smoothstep(.04, .0, h))); c = mix(c, s, a);
        }
        c = mix(c, uMist, max(smoothstep(.024, -.012, h), uFogK * smoothstep(1., .1, h) * .75));
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }` }));
  sky.frustumCulled = false; sky.renderOrder = 5; sky.name = 'sky'; group.add(sky); const S = sky.material.uniforms;

  const row = (K) => { let i = 0; while (K[i + 1].h < hour) i++; const a = K[i], b = K[i + 1]; return [a, b, clamp((hour - a.h) / (b.h - a.h))]; };
  function palette() {
    const [a, b, t] = row(STILL), [p, q, s0] = row(CALM); calm = U.uCalm.value; storm = U.uStorm.value; for (const c of COLS) { cur[c].copy(a[c]).lerp(b[c], t); if (calm > 0) cur[c].lerp(tmp2.copy(p[c]).lerp(q[c], s0), calm); } for (const n of NUMS) cur[n] = lerp(lerp(a[n], b[n], t), lerp(p[n], q[n], s0), calm);
    const s = ((hour - 6) / 12) * Math.PI, m = ((hour - 18) / 12) * Math.PI; sunDir.set(Math.cos(s) * 0.62, Math.sin(s) * 0.9 + 0.22, 0.42).normalize(); moonDir.set(Math.cos(m) * 0.55, Math.sin(m) * 0.6 + 0.42, 0.52).normalize();      // the light falls in from above, over the wall
    const up = hour > 5.4 && hour < 19; day = up ? clamp(Math.min(hour - 5.4, 19 - hour) / 1.4) : 0; dir.copy(up ? sunDir : moonDir); dir.y = Math.max(dir.y, 0.5); dir.normalize();
    const lum = 0.22 + 0.78 * day; for (const [id, k] of [...Object.entries(w), ['storm', storm]]) { if (k < 0.002) continue; const wx = WX[id]; for (const c in wx) cur[c].lerp(tmp.copy(wx[c]).multiplyScalar(id === 'storm' ? Math.max(0.62, lum) : id === 'glassfall' ? Math.max(0.35, lum) : c === 'hs' ? Math.max(0.45, lum) : lum), k * (id === 'glassfall' ? 0.55 : 0.88)); }
    cur.li *= 1 - storm * 0.42 - w.squall * 0.3 - w.fog * 0.3; cur.hi *= 1 + storm * 0.22; cur.light.lerp(tmp.set(0xc8c4f4), (storm + w.squall) * 0.6);
    const edge = up ? clamp(Math.min(hour - 5.4, 19 - hour) / 0.5) : clamp(Math.min(hour < 6 ? 5.4 - hour : 9, hour > 18 ? hour - 19 : 9) / 0.5); sun.color.copy(cur.light); sun.userData.i = cur.li * edge; hemi.userData.i = cur.hi; sun.shadow.intensity = lerp(0.72, 0.5, Math.max(storm, w.squall));
    fog.color.copy(cur.mist); fog.near = lerp(lerp(60, 30, w.fog), 34, storm); fog.far = lerp(lerp(760, 190, w.fog), 420, storm);
    S.uStars.value = cur.stars; S.uDay.value = day; S.uFogK.value = w.fog; U.uDay.value = day; U.uSunDir.value.copy(dir); U.uSunCol.value.copy(cur.light).multiplyScalar(Math.min(1, cur.li / 2)); U.uFogColor.value.copy(fog.color); U.uFogNF.value.set(fog.near, fog.far); U.uSea.value.set(1, 1, 1); U.uSkyTint.value.copy(cur.mid); U.uZenith.value.copy(cur.top); U.uGust.value = 0.4 + storm * 1.8 + w.squall; U.uNight.value = cur.stars; U.uSeaLit.value.copy(cur.sl); U.uSeaShade.value.copy(cur.ss); sun.position.copy(sun.target.position).addScaledVector(dir, 80);
  }
  const a1 = new THREE.Vector3(), a2 = new THREE.Vector3(), up3 = new THREE.Vector3(0, 1, 0), at = new THREE.Vector3(), seen = { r: 0, g: 0, b: 0 }, ROOM = new THREE.Color(0x1a1018), ROOMSKY = new THREE.Color(0xe0c8b8), ROOMBED = new THREE.Color(0x8a6450), MOON = [0.72, 0.84, 1.8];
  function breathe() {
    cur.air.getRGB(seen, THREE.SRGBColorSpace); const a = air.uAir.value, k = air.uAirK.value, roof = Math.min(1, indoor * 1.8); a.x = seen.r; a.y = seen.g; a.z = seen.b; a.w = lerp(cur.ak + storm * 0.12, 0.1, roof); k.x = lerp(20, 14, storm); k.y = 0.0075;
    toonUniforms.uRimColor.value.copy(cur.rim); toonUniforms.uRimPower.value = cur.rp * (1 - w.fog * 0.4); toonUniforms.uFloor.value.copy(cur.fl).lerp(ROOM, roof); toonUniforms.uMoon.value.set(...MOON, cur.mk * (1 - roof)); hemi.color.copy(cur.hs).lerp(ROOMSKY, roof); hemi.groundColor.copy(cur.hg).lerp(ROOMBED, roof);
  }
  return {
    setQuality, sun, hemi, lamp, fog, sky, w, cur, sunDir, moonDir, dir, get day() { return day; }, get hour() { return hour; }, get dark() { return Math.max(1 - clamp(day * 1.5), storm * 0.7); }, get flash() { return flash; },
    setTime(h) { hour = ((h % 24) + 24) % 24; palette(); }, setWeather(id, now) { for (const k in want) want[k] = k === id ? 1 : 0; if (now) { Object.assign(w, want); palette(); } }, setIndoor(v) { wantIndoor = v; }, setFace(k, now) { wantFace = clamp(+k); if (now) face = wantFace; },
    update(dt, camera, p) {
      let ch = Math.abs(U.uCalm.value - calm) + Math.abs(U.uStorm.value - storm) > 1e-4; for (const k in w) if (w[k] !== want[k]) { const d = want[k] - w[k], s = dt / 4; w[k] = Math.abs(d) < s ? want[k] : w[k] + Math.sign(d) * s; ch = true; } if (ch) palette();
      face += (wantFace - face) * (1 - Math.exp(-0.7 * dt)); S.uFace.value.y = face; indoor += (wantIndoor - indoor) * (1 - Math.exp(-4 * dt)); breathe(); sun.intensity = sun.userData.i * (1 - indoor); hemi.intensity = hemi.userData.i * (1 - indoor * 0.3);
      if (p) {
        camera.getWorldDirection(at).setY(0).normalize().multiplyScalar(ahead).add(p); a1.crossVectors(up3, dir).normalize(); a2.crossVectors(dir, a1); const u = Math.round(at.dot(a1) / texel) * texel - at.dot(a1), v = Math.round(at.dot(a2) / texel) * texel - at.dot(a2);
        sun.target.position.copy(at).addScaledVector(a1, u).addScaledVector(a2, v); sun.position.copy(sun.target.position).addScaledVector(dir, 80); sun.target.updateMatrixWorld();
      }
      nextFlash -= dt; if (nextFlash <= 0) { nextFlash = lerp(lerp(9, 2.6, Math.max(storm, w.squall)), 1e6, calm > 0.9 ? 1 : 0) * (0.5 + Math.random()); flash = 1; S.uBolt.value = Math.floor(Math.random() * 13); G.bus?.emit('world:lightning', { near: storm > 0.5 }); }
      flash = Math.max(0, flash - dt * 1.6); const k = G.state?.settings?.reduceFlash ? 0.2 : 1; U.uFlash.value = flash * flash * k; hemi.intensity += storm * flash * 0.4 * k;
    },
  };
}
