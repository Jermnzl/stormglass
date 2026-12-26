// Hours, weather, light and the painted sky of Tapersea. Same handles as js/world/atmos.js. A ceiling of rain cloud that never quite opens, with the city's own light on its underside; after the telling (setTold) it is gone, and there are stars.
import * as THREE from 'three';
import { toonUniforms, air } from '../core/toon.js';
import { clamp, lerp, smooth } from '../world/util.js';

// One row per hour that matters. Light and shade are a pair: thin silver light, violet shade.
//  h, sky top mid horizon | sun, strength | shade from above, from below, strength | rim, strength | cloud lit, cloud shade | stars | sea | air tint, strength | darkest shade, moonlight
const key = (h, top, mid, hor, light, li, hs, hg, hi, rim, rp, cl, cs, stars, sea, air, ak, fl, mk) => ({ h, top, mid, hor, light, li, hs, hg, hi, rim, rp, cl, cs, stars, sea, air, ak, fl, mk });
const NIGHT = [0x0d1230, 0x1c2450, 0x3a3a6c, 0xa9b8f0, 1.12, 0x7469ac, 0x46324a, 1.32, 0x9cb0ff, 0.9, 0x4a4a7e, 0x151a3a, 1, 0x7078b8, 0x3a3c6e, 0.42, 0x0b0e28, 0.2];
const WET = [
  key(0, ...NIGHT), key(4.6, ...NIGHT),
  key(6.2, 0x4a5078, 0x8a7a9a, 0xd8a89a, 0xf4c8b4, 1.5, 0x9a94d0, 0x6a5060, 1.42, 0xf0c8c8, 0.7, 0xc8aeb8, 0x5c5478, 0.1, 0xb8a4c4, 0xa890ac, 0.44, 0x0e0c20, 0.08),
  key(8.4, 0x5c7088, 0x8fa0ae, 0xc8ccc8, 0xf2ecdc, 2.1, 0xa6aede, 0x6c6470, 1.6, 0xdce6f0, 0.6, 0xd0d6da, 0x707c92, 0, 0xc4ced4, 0xa4aebc, 0.44, 0x0c0e1c, 0),
  key(13, 0x64788e, 0x94a6b2, 0xccd4d0, 0xf6f2e4, 2.25, 0xaab4e4, 0x706874, 1.64, 0xe0ecf4, 0.55, 0xdce2e4, 0x7a8698, 0, 0xccd6d8, 0xaab6c0, 0.42, 0x0c0e1c, 0),
  key(16.4, 0x56667e, 0x928e9e, 0xdcc0a4, 0xffdcae, 2.2, 0xa09cd6, 0x74606a, 1.54, 0xf0d8c4, 0.65, 0xdccabc, 0x6c6c88, 0, 0xc8bcc0, 0xb4a4ae, 0.44, 0x0e0c1e, 0),
  key(18.2, 0x3a3c6a, 0x7c5a80, 0xe08e74, 0xffb478, 2.1, 0x8a80cc, 0x744a5a, 1.42, 0xffb890, 0.9, 0xe0988c, 0x4c3a64, 0.04, 0xb48aa4, 0x9c6c88, 0.46, 0x120a20, 0),
  key(19.6, 0x1a1c48, 0x423a70, 0x8c5478, 0xc29ce4, 1.2, 0x6c68c4, 0x4c3450, 1.36, 0xc8a4f0, 0.9, 0x8c5c80, 0x281f48, 0.4, 0x8474a8, 0x5c4a80, 0.44, 0x0d0b26, 0.14),
  key(21.2, ...NIGHT), key(24, ...NIGHT),
];
// after the telling: rain-washed, wide, and at night full of stars
const FAIR = [0x090f38, 0x1b2c6c, 0x4a4a8c, 0xc4ccff, 1.4, 0x6472c8, 0x3a3058, 1.3, 0xb4c4ff, 0.9, 0x5a5c98, 0x1c2250, 1, 0x7886d0, 0x3e4688, 0.32, 0x0b1030, 0.2];
const TOLD = [
  key(0, ...FAIR), key(4.4, ...FAIR),
  key(5.9, 0x4a62a4, 0xe0a4b0, 0xffdca8, 0xffc896, 2.0, 0xa29ae8, 0x8a6068, 1.44, 0xffd8bc, 0.75, 0xffe4cc, 0x9a80a8, 0.2, 0xe0bcd0, 0xccaabc, 0.34, 0x120c1e, 0.06),
  key(7.6, 0x4a90c8, 0xa8d4dc, 0xffeccc, 0xffe0aa, 2.9, 0xb4b8f4, 0x8c7a70, 1.54, 0xfff0d4, 0.6, 0xfff8ea, 0xa8b4d2, 0, 0xf4f0e4, 0xc4d0d4, 0.32, 0x0a0c18, 0),
  key(13, 0x3a88c4, 0x88c8e0, 0xe0f0e8, 0xfff2d0, 3.05, 0xb4c2fa, 0x8c8474, 1.58, 0xe4f2ff, 0.5, 0xffffff, 0xacc0da, 0, 0xffffff, 0xb0d2e2, 0.28, 0x0a0f1a, 0),
  key(18, 0x4058a0, 0xe8a084, 0xffd48c, 0xffc278, 2.8, 0x9490e0, 0x90626c, 1.44, 0xffc890, 0.8, 0xffd6ac, 0x80608e, 0.05, 0xe4c0cc, 0xd8a49c, 0.36, 0x100c20, 0),
  key(19.6, 0x1c2660, 0x6a5298, 0xdc8488, 0xc8a8f2, 1.25, 0x747ad0, 0x4a3c60, 1.42, 0xd2acf2, 0.85, 0xb88ab2, 0x3c3472, 0.6, 0xa090c8, 0x7060a4, 0.36, 0x0c1028, 0.14),
  key(21, ...FAIR), key(24, ...FAIR),
];
const COLS = ['top', 'mid', 'hor', 'light', 'hs', 'hg', 'rim', 'cl', 'cs', 'sea', 'air', 'fl'], NUMS = ['li', 'hi', 'rp', 'stars', 'ak', 'mk'];
for (const K of [WET, TOLD]) for (const k of K) for (const c of COLS) k[c] = new THREE.Color(k[c]);
const WX = { // colour casts; multiplied by daylight before mixing
  squall: { top: 0x2c3648, mid: 0x465468, hor: 0x7c8898, cl: 0x68768a, cs: 0x262e40, air: 0x66748a, hs: 0x98a6d0 },
  fog: { top: 0x8c98a8, mid: 0xa6b0ba, hor: 0xc4cac8, cl: 0xc4cac8, cs: 0x98a4b0, air: 0xb0babe, hs: 0xb4bcdc },
  glassfall: { top: 0x1f5a78, mid: 0x5fb4b8, hor: 0xc8fff0, cl: 0xd8fff6, cs: 0x6aa8b8, air: 0x9fdcd8 },
};
for (const w of Object.values(WX)) for (const c in w) w[c] = new THREE.Color(w[c]);
const TOWN = new THREE.Vector3(-8, 0, 28), AMBER = new THREE.Color(0xff9c4a);

export function createSky(G, U, group) {
  const cur = {}, w = { squall: 0, fog: 0, glassfall: 0 }, want = { squall: 0, fog: 0, glassfall: 0 }, tmp = new THREE.Color(), tmp2 = new THREE.Color();
  for (const c of COLS) cur[c] = new THREE.Color(); for (const n of NUMS) cur[n] = 0;
  const sun = new THREE.DirectionalLight(0xffffff, 2), hemi = new THREE.HemisphereLight(0xffffff, 0x666666, 1.4), dir = new THREE.Vector3(0, 1, 0), sunDir = new THREE.Vector3(), moonDir = new THREE.Vector3();
  const lamp = new THREE.PointLight(0xffcc80, 0, 13, 1.1); group.add(lamp); // one roaming light: the nearest lamp
  sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.04; let texel = 1, ahead = 9;
  function setQuality(q) {
    const on = q !== 'low', s = q === 'high' ? 2048 : 1024, e = q === 'high' ? 26 : 17, c = sun.shadow.camera; ahead = e * 0.5; sun.castShadow = on; lamp.visible = on;
    c.left = c.bottom = -e; c.right = c.top = e; c.near = 1; c.far = 150; c.updateProjectionMatrix(); texel = (e * 2) / s;
    if (sun.shadow.mapSize.x !== s) { sun.shadow.mapSize.set(s, s); sun.shadow.map?.dispose(); sun.shadow.map = null; }
    if (on && G.renderer?.shadowMap) G.renderer.shadowMap.enabled = true;
  }
  setQuality(G.quality); group.add(sun, sun.target, hemi);
  const fog = (G.scene.fog = new THREE.Fog(0x8c98a8, 40, 420));
  let hour = 19, indoor = 0, wantIndoor = 0, day = 1, flash = 0, nextFlash = 6, boltAz = 0.3, told = 0, wantTold = 0, clears = 12;

  const sky = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, toneMapped: false,
    uniforms: { uNoise: U.uNoise, uTime: U.uTime, uTop: { value: cur.top }, uMid: { value: cur.mid }, uHor: { value: cur.hor }, uLit: { value: cur.cl }, uShade: { value: cur.cs }, uSun: { value: sunDir }, uMoon: { value: moonDir }, uSunCol: { value: cur.light }, uStars: { value: 0 }, uTold: { value: 0 }, uFlash: { value: 0 }, uBolt: { value: new THREE.Vector2(0.3, 0) }, uDay: { value: 1 }, uFog: { value: 0 }, uRain: { value: 0 }, uTown: { value: new THREE.Vector4(0, 1, 0, 0) }, uAmber: { value: AMBER } },
    vertexShader: 'varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position * 10.0, 1.0); gl_Position = p.xyww; }',
    fragmentShader: `
      precision highp float; varying vec3 vD; uniform sampler2D uNoise; uniform float uTime,uStars,uTold,uFlash,uDay,uFog,uRain; uniform vec2 uBolt; uniform vec4 uTown; uniform vec3 uTop,uMid,uHor,uLit,uShade,uSun,uMoon,uSunCol,uAmber;
      vec4 N(vec2 p){ return textureLod(uNoise, p, 0.0); }
      float h31(vec3 p){ p = fract(p * vec3(.1031,.1030,.0973)); p += dot(p, p.yzx + 33.33); return fract((p.x + p.y) * p.z); }
      void main(){
        vec3 d = normalize(vD); float h = d.y, az = atan(d.z, d.x) * 0.15915494, sd = dot(d, uSun), md = dot(d, uMoon); // east 0, south .25, west .5
        float brush = (N(vec2(az * 6.0, h * 1.7)).r - .5) * .15 * smoothstep(0.0, .2, h), hb = h + brush;
        vec3 c = mix(uHor, uMid, smoothstep(.0, .22, hb)); c = mix(c, uTop, smoothstep(.16, .80, hb));
        // after the telling: stars, a river of them over the roofs, a clean moon
        float open = uTold * (1. - uFog) * (1. - uRain);
        if (uStars * open > .01 && h > -.02) {
          float dim = uStars * open * smoothstep(-.01, .16, h);
          vec3 p = d * 92.0, id = floor(p), f = fract(p) - .5; float r = h31(id), l = length(f), tw = .62 + .38 * sin(uTime * (1. + r * 3.) + r * 40.); vec3 tint = mix(vec3(.72, .84, 1.), vec3(1., .88, .70), step(.6, fract(r * 77.)));
          c += tint * step(.974, r) * smoothstep(.27, .05, l) * tw * dim * 1.2; c += tint * step(.9960, r) * (smoothstep(.5, .0, l) * .35 + smoothstep(.035, .0, min(abs(f.x + f.z), abs(f.y))) * smoothstep(.5, .1, l) * .6) * tw * dim;
          p = d * 205.0; id = floor(p); r = h31(id + 7.); float band = 1. - abs(dot(d, normalize(vec3(.62, .34, .70)))) * 2.6, mist = N(vec2(az * 3. + h * .4, h * 1.1 + .2)).r * .6 + N(vec2(az * 9., h * 3.4)).g * .4, milk = smoothstep(.0, .9, band + (mist - .5) * 1.1) * dim;
          c += vec3(.80, .88, 1.) * step(mix(.985, .945, milk), r) * smoothstep(.30, .08, length(fract(p) - .5)) * (.45 + .4 * milk) * dim; c += mix(vec3(.10, .12, .30), vec3(.34, .24, .40), smoothstep(.45, .65, mist)) * milk * .8;
        }
        vec3 mr = normalize(cross(vec3(0.,1.,0.), uMoon)), mu = cross(uMoon, mr); vec2 mp = vec2(dot(d, mr), dot(d, mu)) / .062;
        if (md > 0.) { float ml = length(mp), body = smoothstep(1.02, .98, ml), dark = smoothstep(1.0, .95, length(mp - vec2(.42, .2))); vec3 mc = mix(vec3(.96,.97,.88), vec3(.80,.86,.84), step(.56, N(mp * .16).g)); c = mix(c, mix(mc, mix(uMid, vec3(.3,.42,.6), .5), dark * .88), body * uStars * open); c += vec3(.40,.42,.80) * (.20 * smoothstep(3.4, 1., ml) + .10 * smoothstep(2.02, 1.98, ml)) * uStars * open; }
        c = mix(c, mix(uSunCol, vec3(1.), .55), smoothstep(.9980, .9984, sd) * uDay * open); c += uSunCol * (.20 * smoothstep(.80, 1., sd) + .10 * smoothstep(.965, .972, sd)) * uDay * (.35 + .65 * open);
        float shut = 1. - uTold, tod = dot(normalize(d.xz + 1e-5), uTown.xy), town = uTown.z * mix(.35 + .65 * smoothstep(-.4, 1., tod), 1., uTown.w); // how much of the city lies that way
        if (h > -.02) {
          // the ceiling: long rolls of rain cloud lying across the wind, each with a torn lighter lip; between them, seams where the evening shows
          float up = max(h, .02); vec2 P = d.xz / (up + .16), W = vec2(P.x * .80 + P.y * .60, P.y * .80 - P.x * .60); vec2 uv = vec2(W.x * .030 + uTime * .0016, W.y * .085 + uTime * .0010);
          vec4 a = N(uv), b = N(uv * vec2(2.7, 2.1) + 3.7 + a.rg * .10), e = N(uv * vec2(7., 5.) + a.g * .2 + vec2(uTime * .002, 0.)); float dens = a.r * .52 + b.g * .30 + e.b * .18, roll = fract(W.y * .42 + (a.g - .5) * 2.6 + (b.r - .5) * .8), belly = smoothstep(.0, .55, roll) * (1. - smoothstep(.55, 1., roll));
          float far = smoothstep(.02, .20, h), cover = mix(1., 1. - smoothstep(.38, .46, dens), uTold); // told: only a few rags left
          float seam = smoothstep(.545, .60, dens) * (1. - .75 * uRain); vec3 cl = mix(uShade, mix(uShade, uLit, .55), belly); cl = mix(cl, uLit, smoothstep(.72, .92, roll) * (1. - smoothstep(.92, 1., roll)) * smoothstep(.40, .56, dens) * .55); cl = mix(cl, mix(uShade, uTop, .5), smoothstep(.46, .34, dens) * .5);
          vec3 gap = mix(mix(uHor, uMid, .35) * 1.10, uMid, smoothstep(.1, .5, h)) + uSunCol * .16 * smoothstep(.2, 1., sd) * uDay; cl = mix(cl, gap, seam * .85);
          // the city shines up at it: amber pools on the bellies, strongest low down over the roofs
          float g = town * smoothstep(.95, .12, h) * (.45 + .75 * belly) * (.55 + .9 * smoothstep(.42, .58, b.g)); cl += uAmber * g * .34 * (1. - .82 * uDay) * shut;
          cl += vec3(.62, .60, 1.) * uFlash * smoothstep(.20, .0, abs(fract(az - uBolt.x + .5) - .5)) * smoothstep(.9, .1, h) * (.35 + .65 * belly);
          float amt = mix(smoothstep(.055, .15, h + brush * .3), smoothstep(.10, .30, h) * .80, uTold) * mix(1., cover * step(.0001, cover), uTold); c = mix(c, cl, amt * mix(1., .9, uTold));
        }
        // under it, one long low light between cloud and land, crossed by curtains of falling rain
        if (h < .24 && shut > .01) {
          float slant = az + h * .10, cur = smoothstep(.50, .66, N(vec2(slant * 5. + uTime * .0007, .31)).r) * .8 + smoothstep(.54, .70, N(vec2(slant * 13. + uTime * .0011, .77)).g) * .5, streak = N(vec2(slant * 60., h * 1.2 + uTime * .02)).g; float v = clamp(cur * smoothstep(.22, .05, h) * (.72 + .4 * streak), 0., 1.) * shut; c = mix(c, mix(uShade, uMid, .30), v * mix(.50, .85, uRain));
          c += uAmber * town * smoothstep(.16, -.02, h) * .30 * (1. - .85 * uDay) * shut; }
        // the Long Storm far out in the south and west: a wall with its feet in the sea
        { float west = smoothstep(-.10, .12, .16 - abs(fract(az - .36 + .5) - .5)), top = .075 + .05 * N(vec2(az * 3., .5)).r + .012 * N(vec2(az * 40., .2)).b; float wall = west * smoothstep(top + .012, top - .004, h); vec3 s = mix(uShade, vec3(.03, .035, .07), .45); s += vec3(.60, .62, 1.) * uFlash * smoothstep(.12, .0, abs(fract(az - uBolt.x + .5) - .5)); c = mix(c, mix(s, uHor, smoothstep(.10, -.01, h) * .55), wall * .85 * (1. - uFog)); }
        if (uFlash > .02) { float x = fract(az - uBolt.x + .5) - .5 + (N(vec2(h * .5, uBolt.y)).g - .5) * .05 + (N(vec2(h * 2.6, uBolt.y + .3)).g - .5) * .006; c += vec3(.86,.88,1.) * step(abs(x), .0011 * (1.2 - h * 3.)) * step(h, .20) * step(0.0, h) * step(.35, uFlash) * (1. - uFog); }
        c = mix(c, uHor, max(smoothstep(.030, -.02, h), uFog * smoothstep(.9, .1, h) * .92));
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }` }));
  sky.frustumCulled = false; sky.renderOrder = 5; sky.name = 'sky'; group.add(sky); const S = sky.material.uniforms;

  function row(K) { let i = 0; while (K[i + 1].h < hour) i++; const a = K[i], b = K[i + 1]; return [a, b, clamp((hour - a.h) / (b.h - a.h))]; }
  function palette() {
    const [a, b, t] = row(WET), [p, q, s0] = row(TOLD); for (const c of COLS) { cur[c].copy(a[c]).lerp(b[c], t); if (told > 0) cur[c].lerp(tmp2.copy(p[c]).lerp(q[c], s0), told); } for (const n of NUMS) cur[n] = lerp(lerp(a[n], b[n], t), lerp(p[n], q[n], s0), told);
    const s = ((hour - 6) / 12) * Math.PI, m = ((hour - 18) / 12) * Math.PI; sunDir.set(Math.cos(s) * 0.92, Math.sin(s) * 0.8 + 0.05, 0.46).normalize(); moonDir.set(Math.cos(m) * 0.8, Math.sin(m) * 0.66 + 0.1, 0.5).normalize();
    const up = hour > 5.4 && hour < 19; day = up ? clamp(Math.min(hour - 5.4, 19 - hour) / 1.4) : 0; dir.copy(up ? sunDir : moonDir); dir.y = Math.max(dir.y, 0.42); dir.normalize();      // light comes through the cloud from fairly high up, at any hour: no shadow runs half across the city
    const lum = 0.2 + 0.8 * day; for (const id in w) { const k = w[id]; if (k < 0.002) continue; const wx = WX[id]; for (const c in wx) cur[c].lerp(tmp.copy(wx[c]).multiplyScalar(id === 'glassfall' ? Math.max(0.35, lum) : c === 'hs' ? Math.max(0.45, lum) : lum), k * (id === 'glassfall' ? 0.55 : 0.85)); }
    cur.li *= 1 - w.squall * lerp(0.35, 0.5, day) - w.fog * 0.5; cur.hi *= 1 + w.squall * lerp(0.42, 0.2, day) + w.fog * 0.2; cur.light.lerp(tmp.set(0xc4d0e4), (w.squall + w.fog) * 0.6);
    const edge = up ? clamp(Math.min(hour - 5.4, 19 - hour) / 0.5) : clamp(Math.min(hour < 6 ? 5.4 - hour : 9, hour > 18 ? hour - 19 : 9) / 0.5);
    sun.color.copy(cur.light); sun.userData.i = cur.li * edge; hemi.userData.i = cur.hi; sun.shadow.intensity = lerp(0.52, 0.84, told);      // under cloud a shadow is soft and faint
    fog.color.copy(cur.hor).lerp(cur.mid, 0.5).lerp(tmp.copy(AMBER).multiplyScalar(0.55), 0.10 * (1 - day) * (1 - told)); fog.near = lerp(lerp(lerp(26, 12, w.squall), 3, w.fog), 60, told * (1 - w.fog)); fog.far = lerp(lerp(lerp(330, 150, w.squall), 58, w.fog), 620, told * (1 - w.fog));
    S.uStars.value = cur.stars; S.uDay.value = day; S.uFog.value = w.fog; S.uRain.value = w.squall; S.uTold.value = told;
    U.uDay.value = day; U.uSunDir.value.copy(dir); U.uSunCol.value.copy(cur.light).multiplyScalar(Math.min(1, cur.li / 2)); U.uFogColor.value.copy(fog.color); U.uFogNF.value.set(fog.near, fog.far); U.uSea.value.copy(cur.sea).multiplyScalar(1 - w.squall * 0.3 * day); U.uSkyTint.value.copy(cur.mid); U.uGust.value = 1 + w.squall * 1.6 - w.fog * 0.7; U.uWet.value = lerp(lerp(0.62, 1, w.squall), 0.3, told); if (U.uRain) U.uRain.value = Math.max(w.squall, (1 - told) * lerp(0.34, 0.16, w.fog));
    sun.position.copy(sun.target.position).addScaledVector(dir, 80);
  }
  const a1 = new THREE.Vector3(), a2 = new THREE.Vector3(), up3 = new THREE.Vector3(0, 1, 0), at = new THREE.Vector3(), seen = { r: 0, g: 0, b: 0 }, HALL = new THREE.Color(0x1a1018), HALLSKY = new THREE.Color(0xc8b8c8), HALLBED = new THREE.Color(0x7a5a48), MOON = [0.62, 0.90, 1.95];
  /** What lies between the lens and the city. */
  function breathe() {
    cur.air.getRGB(seen, THREE.SRGBColorSpace); const a = air.uAir.value, k = air.uAirK.value, roof = Math.min(1, indoor * 1.8); a.x = seen.r; a.y = seen.g; a.z = seen.b; a.w = lerp(cur.ak + w.squall * 0.16, 0.12, roof); k.x = lerp(lerp(12, 5, w.squall), 12, roof); k.y = lerp(0.0125, 0.022, w.squall) * (1 - 0.3 * told);
    toonUniforms.uRimColor.value.copy(cur.rim); toonUniforms.uRimPower.value = cur.rp * (1 - w.fog * 0.5); toonUniforms.uFloor.value.copy(cur.fl).lerp(HALL, roof); toonUniforms.uMoon.value.set(...MOON, cur.mk * (1 - Math.max(roof, w.squall * 0.4))); hemi.color.copy(cur.hs).lerp(HALLSKY, roof); hemi.groundColor.copy(cur.hg).lerp(HALLBED, roof);
  }
  return {
    setQuality, sun, hemi, lamp, fog, sky, w, cur, sunDir, moonDir, dir, get day() { return day; }, get hour() { return hour; }, get told() { return told; }, /** The lamps of this city burn by day as well: it is never quite light under that cloud. */ get dark() { return Math.max(1 - clamp(day * 1.4 - w.squall * 0.35 - w.fog * 0.2), 0.42 * (1 - told)); }, get flash() { return flash; },
    setTime(h) { hour = ((h % 24) + 24) % 24; palette(); },
    setWeather(id, now) { for (const k in want) want[k] = k === id ? 1 : 0; if (now) { Object.assign(w, want); palette(); } },
    /** After the telling: the cloud tears open and the stars come out, over some twelve seconds. */
    setTold(on, now, secs = 12) { wantTold = on ? 1 : 0; clears = secs; if (now) { told = wantTold; palette(); } },
    setIndoor(v) { wantIndoor = v; },
    update(dt, camera, p) {
      let ch = false; for (const k in w) if (w[k] !== want[k]) { const d = want[k] - w[k], s = dt / 4; w[k] = Math.abs(d) < s ? want[k] : w[k] + Math.sign(d) * s; ch = true; } if (told !== wantTold) { const d = wantTold - told, s = dt / clears; told = Math.abs(d) < s ? wantTold : told + Math.sign(d) * s; ch = true; } if (ch) palette();
      indoor += (wantIndoor - indoor) * (1 - Math.exp(-4 * dt)); breathe(); sun.intensity = sun.userData.i * (1 - indoor); hemi.intensity = hemi.userData.i * (1 - indoor * 0.25);
      { const x = TOWN.x - camera.position.x, z = TOWN.z - camera.position.z, l = Math.hypot(x, z) || 1, near = 1 - smooth(20, 70, l), T = S.uTown.value; T.set(x / l, z / l, (1 - 0.6 * smooth(60, 160, l)) * (U.uAwake ? 0.25 + 0.75 * U.uAwake.value : 1), near); }
      if (p) {
        camera.getWorldDirection(at).setY(0).normalize().multiplyScalar(ahead).add(p);
        a1.crossVectors(up3, dir).normalize(); a2.crossVectors(dir, a1); const u = Math.round(at.dot(a1) / texel) * texel - at.dot(a1), v = Math.round(at.dot(a2) / texel) * texel - at.dot(a2);
        sun.target.position.copy(at).addScaledVector(a1, u).addScaledVector(a2, v); sun.position.copy(sun.target.position).addScaledVector(dir, 80); sun.target.updateMatrixWorld();
      }
      nextFlash -= dt; if (nextFlash <= 0) { nextFlash = lerp(lerp(13, 3.4, w.squall), 22, told) * (0.5 + Math.random()); flash = 1; boltAz = w.squall > 0.5 ? Math.random() : 0.26 + Math.random() * 0.2; S.uBolt.value.set(boltAz, Math.random()); G.bus?.emit('world:lightning', { near: w.squall > 0.5 }); }
      flash = Math.max(0, flash - dt * 2.6); const calm = G.state?.settings?.reduceFlash ? 0.25 : 1; S.uFlash.value = flash * (0.55 + 0.45 * Math.sin(flash * 40)) * calm; hemi.intensity += w.squall * flash * 0.5 * calm;
    },
  };
}
