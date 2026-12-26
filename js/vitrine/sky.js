// Hours, weather, light and the painted sky of the Vitrine. Same handles as js/world/atmos.js, a different climate: long shadows, enormous evenings, a night full of stars.
import * as THREE from 'three';
import { toonUniforms, air } from '../core/toon.js';
import { clamp, lerp, smooth } from '../world/util.js';

// One row per hour that matters. Sun and shade are chosen as a pair: apricot light, lilac shade.
//  h, sky top mid horizon | sun, strength | shade from above, from below, strength | rim, strength | cloud lit, cloud shade | stars | sea | air tint, strength | darkest shade, moonlight
const key = (h, top, mid, hor, light, li, hs, hg, hi, rim, rp, cl, cs, stars, sea, air, ak, fl, mk) => ({ h, top, mid, hor, light, li, hs, hg, hi, rim, rp, cl, cs, stars, sea, air, ak, fl, mk });
const NIGHT = [0x0b1040, 0x232c6c, 0x5d4f90, 0xb6c8ff, 1.42, 0x6472c6, 0x3a3060, 1.26, 0xa6c0ff, 0.8, 0x6a6cac, 0x1b2050, 1, 0x7482cc, 0x4a4c90, 0.34, 0x0c1034, 0.2];
const KEYS = [
  key(0, ...NIGHT), key(4.4, ...NIGHT),
  key(5.7, 0x47559e, 0xdf9cb0, 0xffdba0, 0xffbd86, 1.9, 0xa096ea, 0x8a5c68, 1.42, 0xffd0b0, 0.7, 0xffdfc0, 0x9676a8, 0.22, 0xe0b8d2, 0xd6a2b6, 0.36, 0x140c1e, 0.08),
  key(7.4, 0x3f88c6, 0xa2d2dc, 0xffe6c2, 0xffd292, 3.0, 0xc2b2f0, 0xb08470, 1.56, 0xffe8c6, 0.6, 0xfff5e6, 0xbcb0d6, 0, 0xf8f0e2, 0xe6cac4, 0.32, 0x0f0a16, 0),
  key(12, 0x2577c2, 0x6ebcde, 0xf4ecd6, 0xfff0ce, 3.25, 0xc4baf6, 0xb89478, 1.62, 0xfff2e0, 0.5, 0xffffff, 0xb4c0de, 0, 0xffffff, 0xe6d4c8, 0.27, 0x0e0c18, 0),
  key(15.6, 0x357ebe, 0x94cad4, 0xffe6ba, 0xffdc98, 3.15, 0xc0aeec, 0xb88870, 1.58, 0xffeac8, 0.55, 0xfffaee, 0xb8b0d0, 0, 0xfffaf0, 0xeccab0, 0.32, 0x100a18, 0),
  key(17.4, 0x4a6eb2, 0xecbc9a, 0xffd88a, 0xffc070, 3.15, 0xae96e2, 0xaa6e72, 1.5, 0xffcc90, 0.75, 0xffe6bc, 0xb07e9e, 0, 0xf4d2c4, 0xf0ae8c, 0.37, 0x140a1c, 0),
  key(18.5, 0x403f90, 0xee8068, 0xffc65e, 0xff9c54, 2.95, 0x9a82da, 0x9c5670, 1.48, 0xffae70, 0.9, 0xffbe86, 0x884a82, 0.05, 0xf0aeb8, 0xe88678, 0.4, 0x180a22, 0),
  key(19.6, 0x221e60, 0x86489a, 0xf0847c, 0xcc9cf2, 1.3, 0x7a6cd4, 0x523a66, 1.42, 0xd2a4f2, 0.85, 0xd088b2, 0x46327a, 0.5, 0xa88ecc, 0x9862a8, 0.38, 0x110c2c, 0.14),
  key(21, ...NIGHT), key(24, ...NIGHT),
];
const COLS = ['top', 'mid', 'hor', 'light', 'hs', 'hg', 'rim', 'cl', 'cs', 'sea', 'air', 'fl'], NUMS = ['li', 'hi', 'rp', 'stars', 'ak', 'mk'];
for (const k of KEYS) for (const c of COLS) k[c] = new THREE.Color(k[c]);
const WX = { // colour casts; multiplied by daylight before mixing. squall is a dust storm here
  squall: { top: 0x6e4c48, mid: 0xa0705a, hor: 0xc4946c, cl: 0xc09070, cs: 0x5c3c44, air: 0xb8835e, hs: 0xd0aa9e },
  glare: { top: 0x6cacd0, mid: 0xdcecdc, hor: 0xfff8e2, cl: 0xffffff, cs: 0xe0d8d0, air: 0xfff0d8, hs: 0xd8ccf4 },
  fog: { top: 0xb0a8c0, mid: 0xcfc0ca, hor: 0xe8d8d2, cl: 0xe8dcd8, cs: 0xc0b0c0, air: 0xdccccc, hs: 0xccc0e0 },
  glassfall: { top: 0x1f5a88, mid: 0x5fb4bc, hor: 0xccfff0, cl: 0xd8fff6, cs: 0x6aa8b8, air: 0x9fdcd8 },
};
for (const w of Object.values(WX)) for (const c in w) w[c] = new THREE.Color(w[c]);
/** Compass bearings, east through south to west, for which the land knows its own skyline (terrain.js). Sun and moon never stand outside them. */
export const BEARINGS = Array.from({ length: 8 }, (_, i) => (26 + (i * 128) / 7) * Math.PI / 180);

export function createSky(G, U, group) {
  const cur = {}, w = { squall: 0, glare: 0, fog: 0, glassfall: 0 }, want = { ...w }, tmp = new THREE.Color();
  for (const c of COLS) cur[c] = new THREE.Color(); for (const n of NUMS) cur[n] = 0;
  const sun = new THREE.DirectionalLight(0xffffff, 2.6), hemi = new THREE.HemisphereLight(0xffffff, 0x666666, 1.4), dir = new THREE.Vector3(0, 1, 0), sunDir = new THREE.Vector3(), moonDir = new THREE.Vector3();
  const lamp = new THREE.PointLight(0xffcc80, 0, 13, 1.1); group.add(lamp); // one roaming light: the nearest lamp at night
  sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.04; sun.shadow.intensity = 0.86; let texel = 1, ahead = 9;
  function setQuality(q) {
    const on = q !== 'low', s = q === 'high' ? 2048 : 1024, e = q === 'high' ? 28 : 18, c = sun.shadow.camera; ahead = e * 0.5; sun.castShadow = on; lamp.visible = on;
    c.left = c.bottom = -e; c.right = c.top = e; c.near = 1; c.far = 150; c.updateProjectionMatrix(); texel = (e * 2) / s;
    if (sun.shadow.mapSize.x !== s) { sun.shadow.mapSize.set(s, s); sun.shadow.map?.dispose(); sun.shadow.map = null; }
    if (on && G.renderer?.shadowMap) G.renderer.shadowMap.enabled = true;
  }
  setQuality(G.quality); group.add(sun, sun.target, hemi);
  const fog = (G.scene.fog = new THREE.Fog(0xf0dcc8, 60, 700));
  let hour = 12, indoor = 0, wantIndoor = 0, day = 1, low = 0, flash = 0, nextFlash = 5, boltAz = 0.5;

  const sky = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, toneMapped: false,
    uniforms: { uNoise: U.uNoise, uTime: U.uTime, uTop: { value: cur.top }, uMid: { value: cur.mid }, uHor: { value: cur.hor }, uLit: { value: cur.cl }, uShade: { value: cur.cs }, uSun: { value: sunDir }, uMoon: { value: moonDir }, uSunCol: { value: cur.light }, uStars: { value: 0 }, uCover: { value: 0 }, uDust: { value: 0 }, uGlare: { value: 0 }, uLow: { value: 0 }, uFlash: { value: 0 }, uBolt: { value: new THREE.Vector2(0.5, 0) }, uDay: { value: 1 }, uFog: { value: 0 }, uFogColor: U.uFogColor },
    vertexShader: 'varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position * 10.0, 1.0); gl_Position = p.xyww; }',
    fragmentShader: `
      precision highp float; varying vec3 vD; uniform sampler2D uNoise; uniform float uTime,uStars,uCover,uDust,uGlare,uLow,uFlash,uDay,uFog; uniform vec2 uBolt; uniform vec3 uTop,uMid,uHor,uLit,uShade,uSun,uMoon,uSunCol,uFogColor;
      vec4 N(vec2 p){ return textureLod(uNoise, p, 0.0); }
      float h31(vec3 p){ p = fract(p * vec3(.1031,.1030,.0973)); p += dot(p, p.yzx + 33.33); return fract((p.x + p.y) * p.z); }
      float cut(float x, float e){ return clamp((x - e) / max(fwidth(x) * 1.4, 1e-5) + .5, 0., 1.); }
      // cloud heaped along the skyline, one outline however many puffs are in it. x: how deep inside (0 at the outline), y: how far that edge leans to the light
      vec2 heap(vec2 p, float n, float top, float r, float s, vec2 L){ float c = floor(p.x * n), deep = smoothstep(top - r * .42, top - r * 1.9, p.y), lean = 0.;
        for (int j = -1; j < 2; j++) { float id = c + float(j), w = mod(id, n), q = fract(sin(w * 12.99 + s) * 43758.5), q2 = fract(q * 57.3); vec2 e = (vec2(p.x * 6.2831853, p.y) - vec2((id + .2 + q * .6) / n * 6.2831853, top - r * (.2 + q2 * 1.2))) / (r * (.75 + q * .7)); e.y *= 1.12; float l = 1. - length(e); if (e.y < 0.) l = max(l, 1. - abs(e.x)); if (l > deep) { deep = l; lean = dot(e, L); } }
        return vec2(deep, lean); }
      /** A summer thunderhead heaped out of round billows. p: bearing from its middle in turns, height. x: how deep inside, y: how far that billow leans to the light. */
      vec2 tower(vec2 p, float wide, float tall, float s, vec2 L){ vec2 o = vec2(-1., 0.), P = vec2(p.x * 6.2831853, p.y); P += (vec2(N(p * vec2(9., 5.) + s).g, N(p * vec2(9., 5.) + s + .4).g) - .5) * tall * .10;
        for (int i = 0; i < 15; i++) { float k = float(i), up = k / 14., q = fract(sin(k * 12.99 + s) * 43758.5), q2 = fract(q * 57.3); float r = tall * mix(.21, .115, up) * (.72 + .62 * q2); vec2 e = (P - vec2((q - .5 + .22 * up) * 12.566 * wide * (1. - .70 * up), tall * (.10 + .80 * up))) / r; float l = 1. - length(e); if (e.y < 0.) l = max(l, 1. - abs(e.x) - .10 * -e.y * step(up, .0)); if (l > o.x) o = vec2(l, dot(e, L)); }
        return o; }
      void main(){
        vec3 d = normalize(vD); float h = d.y, az = atan(d.z, d.x) * 0.15915494; // east 0, south .25, west .5
        float brush = (N(vec2(az * 6.0, h * 1.7)).r - .5) * .15 * smoothstep(0.0, .2, h), hb = h + brush, sd = dot(d, uSun), md = dot(d, uMoon), clear = 1. - max(uCover, uDust);
        vec3 c = mix(uHor, uMid, smoothstep(.0, .25, hb)); c = mix(c, uTop, smoothstep(.17, .82, hb));
        // evening: the sky away from the sun goes violet, the sky round it takes fire in broad rings
        float side = dot(normalize(d.xz + 1e-5), normalize(uSun.xz + 1e-5)); c = mix(c, c * vec3(.74, .72, 1.02) + vec3(.03, .01, .06), uLow * smoothstep(.3, -.9, side) * .75 * clear);
        float near = mix(1., .55, uDust); c += uSunCol * (.20 * smoothstep(.78, 1.0, sd) + .10 * smoothstep(.930, .934, sd + brush * .02) + .13 * smoothstep(.970, .973, sd)) * uDay * near * (1. + uLow * .35) * (1. - .7 * uDust); c += uSunCol * uLow * .22 * smoothstep(-.1, .9, sd) * smoothstep(.42, .0, h) * clear; c = mix(c, vec3(1., .985, .94), uGlare * (.34 * smoothstep(.55, 1., sd) + .16));
        if (uStars > .01 && h > -.02) {
          float dim = uStars * smoothstep(-.01, .16, h) * clear;
          vec3 p = d * 92.0, id = floor(p), f = fract(p) - .5; float r = h31(id), l = length(f), tw = .62 + .38 * sin(uTime * (1. + r * 3.) + r * 40.); vec3 tint = mix(vec3(.72, .84, 1.), vec3(1., .88, .70), step(.6, fract(r * 77.)));
          c += tint * step(.977, r) * smoothstep(.27, .05, l) * tw * dim * 1.15; c += tint * step(.9965, r) * (smoothstep(.5, .0, l) * .35 + smoothstep(.035, .0, min(abs(f.x + f.z), abs(f.y))) * smoothstep(.5, .1, l) * .6) * tw * dim;
          p = d * 205.0; id = floor(p); r = h31(id + 7.); float band = 1. - abs(dot(d, normalize(vec3(.46, .30, -.84)))) * 2.6, mist = N(vec2(az * 3. + h * .4, h * 1.1 + .2)).r * .6 + N(vec2(az * 9., h * 3.4)).g * .4, milk = smoothstep(.0, .9, band + (mist - .5) * 1.1) * dim, rift = smoothstep(.10, .0, abs(band - .74 + (mist - .5) * .7)) * .6;
          c += vec3(.80, .88, 1.) * step(mix(.985, .945, milk), r) * smoothstep(.30, .08, length(fract(p) - .5)) * (.45 + .4 * milk) * dim; c += mix(vec3(.10, .12, .30), vec3(.34, .24, .40), smoothstep(.45, .65, mist)) * milk * (1. - rift) * .8;
          float n9 = floor(uTime / 11.), t9 = fract(uTime / 11.) * 11.; if (t9 < .9) { vec3 a = normalize(vec3(h31(vec3(n9)) - .5, .34 + .4 * h31(vec3(n9 + 3.)), h31(vec3(n9 + 9.)) - .5)), b = normalize(cross(a, vec3(.3, 1., .2))); a = normalize(a + b * t9 * .5 - vec3(0., t9 * .16, 0.)); vec3 o = d - a; float u = dot(o, b), v = length(o - b * u); c += vec3(.9, .96, 1.) * smoothstep(.0022, .0, v) * smoothstep(-.24, .0, u) * step(u, .0) * dim * smoothstep(.9, .5, t9); }
        }
        // the sun: at evening it swells and slips behind bars of haze
        float R = mix(.9983, .9917, uLow), sunk = cut(sd, R) * (1. - uCover) * (1. - .55 * uDust), y = (h - uSun.y) / sqrt(1. - R * R); vec3 disc = mix(mix(uSunCol, vec3(1.), .62), mix(vec3(1., .50, .34), vec3(1., .93, .62), smoothstep(-.7, .6, y)), uLow); c = mix(c, disc, sunk * uDay * (1. - uLow * .55 * smoothstep(.50, .56, N(vec2(az * 2.6 + .3, h * 13.)).r) * smoothstep(.5, -.6, y)));
        vec3 mr = normalize(cross(vec3(0.,1.,0.), uMoon)), mu = cross(uMoon, mr); vec2 mp = vec2(dot(d, mr), dot(d, mu)) / .062;
        if (md > 0.) { float ml = length(mp); float body = smoothstep(1.02, .98, ml), dark = smoothstep(1.0, .95, length(mp - vec2(.42, .2)));
          vec3 mc = mix(vec3(.96,.97,.88), vec3(.80,.86,.84), step(.56, N(mp * .16).g)); c = mix(c, mix(mc, mix(uMid, vec3(.3,.42,.6), .5), dark * .88), body * uStars * (1. - uCover * .9)); c += vec3(.36,.46,.80) * (.20 * smoothstep(3.4, 1., ml) + .10 * smoothstep(2.02, 1.98, ml)) * uStars * clear; }
        // high cloud: long combed streaks, a few broad ones overhead. Whatever az is multiplied by must be a whole number, or the noise does not meet itself in the west
        if (h > .05) {
          float st = N(vec2(az * 2. + uTime * .0005, h * 6.4 + az)).r * .60 + N(vec2(az * 7. + uTime * .0009, h * 13. + az * 2.)).g * .40; c = mix(c, mix(uLit, uMid, .20), smoothstep(.545, .655, st) * smoothstep(.05, .15, h) * smoothstep(.60, .30, h) * mix(.60, .82, uLow) * clear * (1. - .6 * uGlare) * (1. - .72 * uStars));
          if (h > .24) { vec2 uv = vec2(d.x * .8 + d.z * .6, (d.z * .8 - d.x * .6) * 2.1) / (h + .3) * .085 + vec2(uTime * .0009, uTime * .0004); vec4 a = N(uv), b = N(uv * vec2(2.3, 3.1) + 7.3); float dens = a.r * .62 + b.r * .24 + b.b * .14, m = smoothstep(.560, .592, dens) * smoothstep(.24, .46, h); c = mix(c, mix(mix(uShade, uLit, .80), uLit, smoothstep(.66, .60, dens)), m * .80 * clear * (1. - .7 * uGlare) * (1. - .78 * uStars)); }
        }
        // the skyline: thunderheads far over the desert, small fair-weather heaps, and out over the sea to the west the Long Storm
        float seaward = smoothstep(.10, .20, abs(fract(az + .5) - .5) - .16), f3 = N(vec2(az * 26., .77)).b; vec2 L2 = normalize(vec2(sign(sin((atan(uSun.z, uSun.x) - az * 6.2831853))) * .7, .75));
        if (h < .46 && clear > .02) {
          for (int i = 0; i < 2; i++) { float k = float(i), a = fract(az - mix(-.105, .205, k) + .5) - .5, wide = mix(.050, .032, k), tall = mix(.30, .19, k); if (abs(a) > wide * 2.2) continue; vec2 e = tower(vec2(a, h), wide, tall, 1.7 + k * 3., L2); if (e.x < 0.) continue;
            float soft = N(vec2(az * 11., h * 3.2 + k)).g - .5, face = e.y * .70 - e.x * .55 + soft * .34; vec3 b = mix(mix(uShade, uMid, .30), uLit, .16); b = mix(b, mix(uShade, uLit, .58), smoothstep(-.34, -.26, face)); b = mix(b, mix(uLit, uSunCol, .10), smoothstep(.02, .09, face)); b = mix(b, mix(uHor, uMid, .22), smoothstep(.17, .0, h) * .88); c = mix(c, b, smoothstep(0., .035, e.x) * .97 * clear); }
          for (int i = 0; i < 2; i++) {
            float k = float(i), big = N(vec2(az * 2. + uTime * .0004 + k * .37, .13 + k * .3)).r, soft = N(vec2(az * 9. + k * .3, h * 2.2)).g, wall = seaward * (1. - k);
            float top = mix(-.012, -.004, k) + (big - .40) * mix(.10, .06, k) + wall * .115 + uCover * .08, r = mix(.030 + .030 * wall, .024, k);
            vec2 pf = heap(vec2(az, h), mix(46., 80., k), top, r, 3. + k, L2), pq = heap(vec2(az + .004, h), mix(122., 200., k), top + r * .28, r * .40, 11. + k, L2); if (pq.x > pf.x) pf = pq;
            if (pf.x > 0.) { vec3 bank = mix(mix(uShade, uMid, .46), mix(uShade, vec3(.05, .04, .10), .55), wall * .8); float glint = mix(.95, .60, wall), face = pf.y * .62 - pf.x * .85 + (soft - .5) * .55;
              bank = mix(bank, mix(bank, uLit, .42), smoothstep(-.30, -.20, face) * glint); bank = mix(bank, mix(bank, uLit, .90), smoothstep(.04, .10, face) * glint);
              bank += vec3(.70,.66,1.) * uFlash * smoothstep(.16, .0, abs(fract(az - uBolt.x + .5) - .5)) * smoothstep(.25, .7, big + .15) * wall;
              bank = mix(bank, uHor, smoothstep(.13, -.01, h) * mix(.55, .85, k)); c = mix(c, bank, clear * (1. - uFog) * smoothstep(0., .03, pf.x)); }
          }
        }
        // dust: a wall of it climbs out of the desert and closes over everything
        if (uDust > .001) { float top = uDust * 1.75 - .16, n = N(vec2(az * 5. - uTime * .006, h * 1.3)).b * .6 + N(vec2(az * 14. - uTime * .012, h * 3.6)).b * .4, e = top + (n - .5) * .22 * (1. - uDust * .5) - h, roll = N(vec2(az * 9. - uTime * .02, h * 4. + uTime * .01)).b, streak = N(vec2(az * 3. - uTime * .05, h * 9.)).r; vec3 b = mix(uShade, uMid, .40 + .55 * smoothstep(.36, .60, roll)); b = mix(b, uLit, smoothstep(.09, .0, e) * .55); b = mix(b, mix(uMid, uTop, smoothstep(.1, .9, h)) * (.86 + .28 * streak), smoothstep(.55, 1., uDust)); b = mix(b, uFogColor, smoothstep(.40, .19, h)); /* far things vanish into it, they do not show through */ b += uSunCol * .30 * smoothstep(.90, 1., sd) * uDay; c = mix(c, b, smoothstep(-.012, .012, e)); }
        if (uFlash > .02) { float x = fract(az - uBolt.x + .5) - .5 + (N(vec2(h * 3.1, uBolt.y)).g - .5) * .035 + (N(vec2(h * 14., uBolt.y + .3)).g - .5) * .008; c += vec3(.92,.86,1.) * step(abs(x), .0011 * (1.2 - h * 3.)) * step(h, mix(.17, .5, uDust)) * step(0.0, h) * step(.35, uFlash) * (1. - uFog); }
        c = mix(c, uHor, max(smoothstep(.035, -.02, h), uFog * smoothstep(.9, .1, h) * .92));
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }` }));
  sky.frustumCulled = false; sky.renderOrder = 5; sky.name = 'sky'; group.add(sky); const S = sky.material.uniforms;

  function palette() {
    let i = 0; while (KEYS[i + 1].h < hour) i++; const a = KEYS[i], b = KEYS[i + 1], t = clamp((hour - a.h) / (b.h - a.h));
    for (const c of COLS) cur[c].copy(a[c]).lerp(b[c], t); for (const n of NUMS) cur[n] = lerp(a[n], b[n], t);
    const s = ((hour - 6) / 12) * Math.PI, m = ((hour - 18) / 12) * Math.PI;
    sunDir.set(Math.cos(s) * 0.95, Math.sin(s) * 0.8 + 0.05, 0.5).normalize(); moonDir.set(Math.cos(m) * 0.8, Math.sin(m) * 0.66 + 0.08, 0.5).normalize();
    const up = hour > 5.4 && hour < 19; day = up ? clamp(Math.min(hour - 5.4, 19 - hour) / 1.3) : 0; low = up ? 1 - smooth(0.06, 0.42, sunDir.y) : 0;
    dir.copy(up ? sunDir : moonDir); dir.y = Math.max(dir.y, 0.17); dir.normalize();
    const lum = 0.2 + 0.8 * day;
    for (const id in w) { const k = w[id]; if (k < 0.002) continue; const wx = WX[id], q = id === 'glassfall' ? 0.55 : id === 'glare' ? 0.7 * day : 0.92; for (const c in wx) cur[c].lerp(tmp.copy(wx[c]).multiplyScalar(id === 'glassfall' ? Math.max(0.35, lum) : id === 'squall' && c === 'hs' ? Math.max(0.46, lum) : lum), k * q); /* the dust glows a little of itself after dark, so faces can be read in it */ }
    const dust = w.squall; cur.li *= (1 - dust * lerp(0.3, 0.62, day) - w.fog * 0.55) * (1 + 0.1 * w.glare * day); cur.hi *= 1 + dust * lerp(0.42, 0.2, day) + w.fog * 0.22 + w.glare * 0.06; cur.light.lerp(tmp.set(0xffb070), dust * 0.7).lerp(tmp.set(0xe8dce0), w.fog * 0.6);
    const edge = up ? clamp(Math.min(hour - 5.4, 19 - hour) / 0.4) : clamp(Math.min(hour < 6 ? 5.4 - hour : 9, hour > 18 ? hour - 19 : 9) / 0.5);
    sun.color.copy(cur.light); sun.userData.i = cur.li * edge; hemi.color.copy(cur.hs); hemi.groundColor.copy(cur.hg); hemi.userData.i = cur.hi;
    fog.color.copy(cur.hor).lerp(cur.mid, 0.16); fog.near = lerp(lerp(lerp(lerp(70, 34, w.glare), 5, dust), 3, w.fog), 40, w.glassfall * 0.5); fog.far = lerp(lerp(lerp(760, 460, w.glare), 118, dust), 62, w.fog);
    S.uStars.value = cur.stars; S.uCover.value = clamp(w.fog * 0.7); S.uDust.value = dust; S.uGlare.value = w.glare * day; S.uLow.value = low * (1 - dust); S.uDay.value = day; S.uFog.value = w.fog;
    U.uDay.value = day; U.uSunDir.value.copy(dir); U.uSunCol.value.copy(cur.light).multiplyScalar(Math.min(1, cur.li / 2)); U.uFogColor.value.copy(fog.color); U.uFogNF.value.set(fog.near, fog.far); U.uSea.value.copy(cur.sea).multiplyScalar(1 - dust * 0.35 * day); U.uSkyTint.value.copy(cur.mid); U.uGust.value = 1 + dust * 2.2 - w.fog * 0.7; U.uWet.value = 0;
    U.uLow.value = low; U.uDust.value = dust; U.uGlow.value = 1 - clamp(day * 1.25 - dust * 0.4); U.uHeat.value = day * (1 - dust) * (1 - w.fog) * lerp(smooth(0.35, 0.8, sunDir.y) * 0.75, 1, w.glare); U.uSunLit.value = edge * (1 - dust * 0.75) * (1 - w.fog * 0.8);
    // which way the light comes from, for the shadows the land throws on itself
    const p = clamp((Math.atan2(dir.z, dir.x) - BEARINGS[0]) / (BEARINGS[1] - BEARINGS[0]), 0, 6.999), k = Math.floor(p), f = p - k, A = [0, 0, 0, 0, 0, 0, 0, 0]; A[k] = 1 - f; A[k + 1] = f; U.uHw0.value.set(...A.slice(0, 4)); U.uHw1.value.set(...A.slice(4)); U.uSunTan.value = dir.y / Math.hypot(dir.x, dir.z);
    sun.position.copy(sun.target.position).addScaledVector(dir, 80);
  }
  const a1 = new THREE.Vector3(), a2 = new THREE.Vector3(), up3 = new THREE.Vector3(0, 1, 0), at = new THREE.Vector3(), seen = { r: 0, g: 0, b: 0 }, HALL = new THREE.Color(0x1a0f14), MOON = [0.66, 0.92, 1.95];
  /** What lies between the lens and the land. */
  function breathe() {
    cur.air.getRGB(seen, THREE.SRGBColorSpace); const a = air.uAir.value, k = air.uAirK.value, roof = Math.min(1, indoor * 1.8); a.x = seen.r; a.y = seen.g; a.z = seen.b; a.w = lerp(cur.ak + w.squall * 0.3, 0.2, roof); k.x = lerp(lerp(24, 4, w.squall), 12, roof); k.y = lerp(0.0078, 0.034, w.squall);
    toonUniforms.uRimColor.value.copy(cur.rim); toonUniforms.uRimPower.value = cur.rp * (1 - w.fog * 0.5) * (1 - w.squall * 0.3); toonUniforms.uFloor.value.copy(cur.fl).lerp(HALL, roof); toonUniforms.uMoon.value.set(...MOON, cur.mk * (1 - Math.max(roof, w.squall * 0.4))); hemi.color.copy(cur.hs); hemi.groundColor.copy(cur.hg);
  }
  return {
    setQuality, sun, hemi, lamp, fog, sky, w, cur, sunDir, moonDir, dir, get day() { return day; }, get low() { return low; }, get hour() { return hour; }, get dark() { return 1 - clamp(day * 1.4 - w.squall * 0.35 - w.fog * 0.2); }, get flash() { return flash; },
    setTime(h) { hour = ((h % 24) + 24) % 24; palette(); },
    setWeather(id, now) { for (const k in want) want[k] = k === id ? 1 : 0; if (now) { Object.assign(w, want); palette(); } },
    setIndoor(v) { wantIndoor = v; },
    update(dt, camera, p) {
      let ch = false; for (const k in w) if (w[k] !== want[k]) { const d = want[k] - w[k], s = dt / (k === 'squall' ? 6 : 3); w[k] = Math.abs(d) < s ? want[k] : w[k] + Math.sign(d) * s; ch = true; } if (ch) palette();
      indoor += (wantIndoor - indoor) * (1 - Math.exp(-4 * dt)); breathe(); sun.intensity = sun.userData.i * (1 - indoor); hemi.intensity = hemi.userData.i * (1 - indoor * 0.3);
      if (p) {
        camera.getWorldDirection(at).setY(0).normalize().multiplyScalar(ahead).add(p);
        a1.crossVectors(up3, dir).normalize(); a2.crossVectors(dir, a1); const u = Math.round(at.dot(a1) / texel) * texel - at.dot(a1), v = Math.round(at.dot(a2) / texel) * texel - at.dot(a2);
        sun.target.position.copy(at).addScaledVector(a1, u).addScaledVector(a2, v); sun.position.copy(sun.target.position).addScaledVector(dir, 80); sun.target.updateMatrixWorld();
      }
      nextFlash -= dt; if (nextFlash <= 0) { nextFlash = lerp(11, 3.2, w.squall) * (0.5 + Math.random()); flash = 1; boltAz = w.squall > 0.5 ? Math.random() : 0.36 + Math.random() * 0.28; S.uBolt.value.set(boltAz, Math.random()); G.bus?.emit('world:lightning', { near: w.squall > 0.5 }); }
      flash = Math.max(0, flash - dt * 2.6); const calm = G.state?.settings?.reduceFlash ? 0.25 : 1; S.uFlash.value = flash * (0.55 + 0.45 * Math.sin(flash * 40)) * calm;
      hemi.intensity += w.squall * flash * 0.5 * calm;
    },
  };
}
