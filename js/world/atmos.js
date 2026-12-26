// Time of day, weather, lights, fog and the painted sky.
import * as THREE from 'three';
import { toonUniforms, air } from '../core/toon.js';
import { clamp, lerp } from './util.js';

// One row per hour that matters. Sun and shade are chosen as a pair: whatever the sun leaves out, the sky fills with its opposite, so warm light always meets cool shade.
//  h, sky top mid horizon | sun, strength | shade from above, from below, strength | rim, strength | cloud lit, cloud shade | stars | sea | air tint, strength | darkest shade, moonlight
const key = (h, top, mid, hor, light, li, hs, hg, hi, rim, rp, cl, cs, stars, sea, air, ak, fl, mk) => ({ h, top, mid, hor, light, li, hs, hg, hi, rim, rp, cl, cs, stars, sea, air, ak, fl, mk });
const NIGHT = [0x0a1838, 0x1b3c68, 0x3a6684, 0xb4ccff, 1.35, 0x5478ba, 0x2a3256, 1.24, 0x9cc4ff, 0.8, 0x5878a2, 0x1a2c4e, 1, 0x6a8cc0, 0x31587f, 0.42, 0x0a1430, 0.24];
const KEYS = [
  key(0, ...NIGHT), key(4.4, ...NIGHT),
  key(5.8, 0x3f5490, 0xc792a8, 0xffd0a4, 0xffc48c, 1.75, 0x9098e0, 0x74586a, 1.4, 0xffd0b0, 0.7, 0xffd8b8, 0x7c6a9c, 0.25, 0xd0b4d8, 0xb79ac0, 0.42, 0x0a0c1c, 0.1),
  key(7.4, 0x3f86c0, 0x9ccbd8, 0xffe8c4, 0xffd998, 2.9, 0xabbbfb, 0x8c7a66, 1.5, 0xffeccc, 0.6, 0xfff4e0, 0x9eb0d0, 0, 0xf6f2e6, 0xb6cede, 0.42, 0x080c16, 0),
  key(12, 0x2f82c0, 0x7cc4e0, 0xd8f0ea, 0xffeec2, 3.1, 0xaec3fd, 0x8a8468, 1.56, 0xd8eeff, 0.5, 0xffffff, 0xa6c0dc, 0, 0xffffff, 0xa6d0e6, 0.33, 0x0a0f1a, 0),
  key(16, 0x3a84bc, 0x90c6d6, 0xf8ecca, 0xffdf9e, 3.0, 0xabb9f8, 0x8e7e64, 1.52, 0xffeccc, 0.55, 0xfffaec, 0xa4b6d0, 0, 0xfffaf0, 0xbcd2d8, 0.4, 0x080b16, 0),
  key(18.3, 0x3c4f94, 0xe49a78, 0xffd488, 0xffc26e, 2.8, 0x868ede, 0x8a6066, 1.4, 0xffc080, 0.8, 0xffd0a0, 0x7c5c88, 0.05, 0xe2bcd8, 0xd49c98, 0.44, 0x0c0c20, 0),
  key(19.6, 0x1d2c60, 0x66589a, 0xd08890, 0xc4a8f0, 1.15, 0x727cce, 0x483f60, 1.4, 0xd0a8f0, 0.8, 0xb892b4, 0x3d3a70, 0.5, 0xa096c8, 0x7a6ca8, 0.44, 0x0b1026, 0.2),
  key(21, ...NIGHT), key(24, ...NIGHT),
];
const COLS = ['top', 'mid', 'hor', 'light', 'hs', 'hg', 'rim', 'cl', 'cs', 'sea', 'air', 'fl'], NUMS = ['li', 'hi', 'rp', 'stars', 'ak', 'mk'];
for (const k of KEYS) for (const c of COLS) k[c] = new THREE.Color(k[c]);
const WX = { // colour casts; multiplied by daylight before mixing
  squall: { top: 0x24384a, mid: 0x3f5a68, hor: 0x829ca4, cl: 0x6a8492, cs: 0x2c4050, air: 0x6f8a98, hs: 0xa4bcd8 },
  fog: { top: 0x93aab4, mid: 0xadc0c6, hor: 0xccd8d8, cl: 0xccd8d8, cs: 0xa4b8c0, air: 0xbccad0, hs: 0xbccce0 },
  glassfall: { top: 0x1f5a78, mid: 0x5fb4b8, hor: 0xc8fff0, cl: 0xd8fff6, cs: 0x6aa8b8, air: 0x9fdcd8 },
};
for (const w of Object.values(WX)) for (const c in w) w[c] = new THREE.Color(w[c]);

export function createAtmos(G, U, group) {
  const cur = {}, w = { squall: 0, fog: 0, glassfall: 0 }, want = { squall: 0, fog: 0, glassfall: 0 }, tmp = new THREE.Color();
  for (const c of COLS) cur[c] = new THREE.Color(); for (const n of NUMS) cur[n] = 0;
  const sun = new THREE.DirectionalLight(0xffffff, 2.6), hemi = new THREE.HemisphereLight(0xffffff, 0x666666, 1.4), dir = new THREE.Vector3(0, 1, 0), sunDir = new THREE.Vector3(), moonDir = new THREE.Vector3();
  const lamp = new THREE.PointLight(0xffcc80, 0, 13, 1.1); group.add(lamp); // one roaming light: nearest lamp at night, crystals in the cave
  sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.04; sun.shadow.intensity = 0.82; let texel = 1, ahead = 9; // the shadow box sits ahead of the player, where the camera looks, so its detail is not spent behind the lens
  function setQuality(q) {
    const on = q !== 'low', s = q === 'high' ? 2048 : 1024, e = q === 'high' ? 28 : 18, c = sun.shadow.camera; ahead = e * 0.5; sun.castShadow = on; lamp.visible = on;
    c.left = c.bottom = -e; c.right = c.top = e; c.near = 1; c.far = 130; c.updateProjectionMatrix(); texel = (e * 2) / s;
    if (sun.shadow.mapSize.x !== s) { sun.shadow.mapSize.set(s, s); sun.shadow.map?.dispose(); sun.shadow.map = null; }
    if (on && G.renderer?.shadowMap) G.renderer.shadowMap.enabled = true;
  }
  setQuality(G.quality);
  group.add(sun, sun.target, hemi);
  const fog = (G.scene.fog = new THREE.Fog(0xcfe6e6, 40, 620));
  let hour = 12, indoor = 0, wantIndoor = 0, day = 1, flash = 0, nextFlash = 4, boltAz = 0;

  const sky = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, toneMapped: false,
    uniforms: { uNoise: U.uNoise, uTime: U.uTime, uTop: { value: cur.top }, uMid: { value: cur.mid }, uHor: { value: cur.hor }, uLit: { value: cur.cl }, uShade: { value: cur.cs }, uSun: { value: sunDir }, uMoon: { value: moonDir }, uSunCol: { value: cur.light }, uStars: { value: 0 }, uCover: { value: 0 }, uFlash: { value: 0 }, uBolt: { value: new THREE.Vector2() }, uDay: { value: 1 }, uFog: { value: 0 } },
    vertexShader: 'varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position * 10.0, 1.0); gl_Position = p.xyww; }',
    fragmentShader: `
      precision highp float; varying vec3 vD; uniform sampler2D uNoise; uniform float uTime,uStars,uCover,uFlash,uDay,uFog; uniform vec2 uBolt; uniform vec3 uTop,uMid,uHor,uLit,uShade,uSun,uMoon,uSunCol;
      vec4 N(vec2 p){ return textureLod(uNoise, p, 0.0); }
      float h31(vec3 p){ p = fract(p * vec3(.1031,.1030,.0973)); p += dot(p, p.yzx + 33.33); return fract((p.x + p.y) * p.z); }
      // cloud heaped along the skyline, one outline however many puffs are in it. x: how deep inside (0 at the outline), y: how far that edge leans to the light
      vec2 heap(vec2 p, float n, float top, float r, float s, vec2 L){ float c = floor(p.x * n), deep = smoothstep(top - r * .42, top - r * 1.9, p.y), lean = 0.;
        for (int j = -1; j < 2; j++) { float id = c + float(j), w = mod(id, n), q = fract(sin(w * 12.99 + s) * 43758.5), q2 = fract(q * 57.3); vec2 e = (vec2(p.x * 6.2831853, p.y) - vec2((id + .2 + q * .6) / n * 6.2831853, top - r * (.2 + q2 * 1.2))) / (r * (.75 + q * .7)); e.y *= 1.12; float l = 1. - length(e); if (e.y < 0.) l = max(l, 1. - abs(e.x)); if (l > deep) { deep = l; lean = dot(e, L); } }
        return vec2(deep, lean); }
      void main(){
        vec3 d = normalize(vD); float h = d.y, az = atan(d.z, d.x) * 0.15915494; // -.5...5
        float brush = (N(vec2(az * 6.0, h * 1.7)).r - .5) * .16 * smoothstep(0.0, .2, h);
        float hb = h + brush;
        vec3 c = mix(uHor, uMid, smoothstep(.0, .26, hb)); c = mix(c, uTop, smoothstep(.2, .85, hb));
        float sd = dot(d, uSun), md = dot(d, uMoon);
        c += uSunCol * (.22 * smoothstep(.80, 1.0, sd) + .16 * smoothstep(.965, .975, sd)) * uDay * (1. - uCover);
        if (uStars > .01 && h > 0.0) {
          vec3 p = d * 95.0, id = floor(p), f = fract(p) - .5; float r = h31(id);
          float tw = .6 + .4 * sin(uTime * (1. + r * 3.) + r * 40.);
          c += vec3(.85,.93,1.) * step(.982, r) * smoothstep(.26, .06, length(f)) * tw * uStars * smoothstep(.02, .2, h) * (1. - uCover);
          float mw = N(vec2(az * 2. + h * .5, h * .8 + .2)).r; c += vec3(.10,.14,.24) * smoothstep(.55, .8, mw) * uStars * smoothstep(.1,.5,h) * (1. - uCover);
        }
        // sun and moon discs with a ringed halo
        c = mix(c, mix(uSunCol, vec3(1.), .55), smoothstep(.9982, .9985, sd) * (1. - uCover));
        vec3 mr = normalize(cross(vec3(0.,1.,0.), uMoon)), mu = cross(uMoon, mr); vec2 mp = vec2(dot(d, mr), dot(d, mu)) / .062;
        if (md > 0.) { float ml = length(mp); float body = smoothstep(1.02, .98, ml), dark = smoothstep(1.0, .95, length(mp - vec2(.42, .2)));
          vec3 mc = mix(vec3(.96,.97,.88), vec3(.80,.86,.84), step(.56, N(mp * .16).g)); c = mix(c, mix(mc, mix(uMid, vec3(.3,.42,.6), .5), dark * .88), body * uStars * (1. - uCover * .9)); c += vec3(.35,.5,.75) * (.20 * smoothstep(3.4, 1., ml) + .10 * smoothstep(2.02, 1.98, ml)) * uStars * (1. - uCover); }
        // high cloud: broad flat shapes overhead, thin brushed streaks lower down. Whatever az is multiplied by must be a whole number, or the noise does not meet itself in the west
        if (h > .05) {
          float st = N(vec2(az * 3. + uTime * .0006, h * 5.2 + az)).r * .62 + N(vec2(az * 8. + uTime * .0011, h * 9. + az * 2.)).g * .38; c = mix(c, mix(uLit, uMid, .25), smoothstep(.52, .66, st) * smoothstep(.05, .17, h) * smoothstep(.62, .30, h) * .62 * (1. - uCover));
          if (h > .22) { vec2 uv = d.xz / (h + .26) * .125 + vec2(uTime * .0011, uTime * .0005); vec4 a = N(uv), b = N(uv * 2.9 + 7.3); float dens = a.r * .66 + b.r * .20 + b.b * .14, th = mix(.548, .33, uCover), m = smoothstep(th, th + .022, dens) * smoothstep(.22, .42, h);
            vec2 toL = normalize(uSun.xz + 1e-4) * .022; float lit = dens - (N(uv + toL).r * .66 + b.r * .20 + b.b * .14); vec3 cc = mix(mix(uShade, uLit, .72), mix(uShade, uMid, .25), smoothstep(th + .06, th + .15, dens)); cc = mix(cc, uLit, max(smoothstep(.004, .022, lit), smoothstep(th + .045, th + .02, dens) * .7)); c = mix(c, cc, m * mix(.92, .85, uCover)); }
        }
        // banked clouds on the horizon, tallest to the north and east: the Long Storm
        float wall = .5 + .5 * cos((az + .08) * 6.2831853), f3 = N(vec2(az * 26., .77)).b; vec2 L2 = normalize(vec2(.45, .9));
        if (h < .42) for (int i = 0; i < 2; i++) {
          float k = float(i), big = N(vec2(az * 2. + uTime * .0005 + k * .37, .13 + k * .3)).r, soft = N(vec2(az * 9. + k * .3, h * 2.2)).g;
          float top = mix(.066, .026, k) + (big - .42) * mix(.15, .07, k) + wall * mix(.050, .012, k) + uCover * .1, r = mix(.066, .038, k); // low enough that an upright phone still sees clear sky above the crowns
          vec2 pf = heap(vec2(az, h), mix(46., 80., k), top, r, 3. + k, L2), pq = heap(vec2(az + .004, h), mix(122., 200., k), top + r * .28, r * .40, 11. + k, L2); if (pq.x > pf.x) pf = pq;
          if (pf.x > 0.) { vec3 bank = mix(mix(uShade, uMid, .40), mix(uShade, vec3(.035, .055, .085), .6), wall * .75); float glint = mix(.95, .60, wall), face = pf.y * .62 - pf.x * .85 + (soft - .5) * .55; // sunlight pools on the crowns and thins out down the flank
            bank = mix(bank, mix(bank, uLit, .42), smoothstep(-.30, -.20, face) * glint); bank = mix(bank, mix(bank, uLit, .90), smoothstep(.04, .10, face) * glint);
            float glowF = uFlash * smoothstep(.16, .0, abs(fract(az - uBolt.x + .5) - .5)) * smoothstep(.25, .7, big + .15); bank += vec3(.62,.72,1.) * glowF;
            bank = mix(bank, uHor, smoothstep(.13, -.01, h) * mix(.55, .85, k)); c = mix(c, bank, (1. - uFog) * smoothstep(0., .03, pf.x)); }
        }
        if (uFlash > .02) { float x = fract(az - uBolt.x + .5) - .5 + (N(vec2(h * 3.1, uBolt.y)).g - .5) * .035 + (N(vec2(h * 14., uBolt.y + .3)).g - .5) * .008; c += vec3(.85,.93,1.) * step(abs(x), .0011 * (1.2 - h * 3.)) * step(h, .27) * step(0.0, h) * step(.35, uFlash) * (1. - uFog); }
        c = mix(c, uHor, max(smoothstep(.03, -.02, h), uFog * smoothstep(.9, .1, h) * .92));
        gl_FragColor = vec4(c, 1.0); 
        #include <colorspace_fragment>
      }` }));
  sky.frustumCulled = false; sky.renderOrder = 5; /* after everything solid, so that only the sky you can see is painted */ sky.name = 'sky'; group.add(sky); const S = sky.material.uniforms;

  function palette() {
    let i = 0; while (KEYS[i + 1].h < hour) i++; const a = KEYS[i], b = KEYS[i + 1], t = clamp((hour - a.h) / (b.h - a.h));
    for (const c of COLS) cur[c].copy(a[c]).lerp(b[c], t); for (const n of NUMS) cur[n] = lerp(a[n], b[n], t);
    const s = ((hour - 6) / 12) * Math.PI, m = ((hour - 18) / 12) * Math.PI;
    sunDir.set(Math.cos(s) * 0.92, Math.sin(s) * 0.9 + 0.04, 0.42).normalize(); moonDir.set(Math.cos(m) * 0.8, Math.sin(m) * 0.72 + 0.06, 0.5).normalize();
    const up = hour > 5.4 && hour < 19; day = up ? clamp(Math.min(hour - 5.4, 19 - hour) / 1.4) : 0;
    dir.copy(up ? sunDir : moonDir); dir.y = Math.max(dir.y, 0.3); dir.normalize();
    const lum = 0.2 + 0.8 * day;
    for (const id in w) { const k = w[id]; if (k < 0.002) continue; const wx = WX[id]; for (const c in wx) cur[c].lerp(tmp.copy(wx[c]).multiplyScalar(id === 'glassfall' ? Math.max(0.35, lum) : lum), k * (id === 'glassfall' ? 0.55 : 0.9)); }
    cur.li *= 1 - w.squall * lerp(0.4, 0.62, day) - w.fog * 0.55; cur.hi *= 1 + w.squall * lerp(0.52, 0.24, day) + w.fog * 0.22; /* a storm by night was too dark to read on a phone: it keeps more of the moon and sky */ cur.light.lerp(tmp.set(0xbfd4e0), (w.squall + w.fog) * 0.6);
    const edge = up ? clamp(Math.min(hour - 5.4, 19 - hour) / 0.5) : clamp(Math.min(hour < 6 ? 5.4 - hour : 9, hour > 18 ? hour - 19 : 9) / 0.5);
    sun.color.copy(cur.light); sun.userData.i = cur.li * edge; hemi.color.copy(cur.hs); hemi.groundColor.copy(cur.hg); hemi.userData.i = cur.hi;
    toonUniforms.uRimColor.value.copy(cur.rim); toonUniforms.uRimPower.value = cur.rp * (1 - w.fog * 0.5); toonUniforms.uFloor.value.copy(cur.fl);
    fog.color.copy(cur.hor).lerp(cur.mid, 0.18); fog.near = lerp(lerp(lerp(55, 14, w.squall), 3, w.fog), 40, w.glassfall * 0.5); fog.far = lerp(lerp(640, 190, w.squall), 62, w.fog);
    S.uStars.value = cur.stars; S.uCover.value = clamp(w.squall + w.fog * 0.6); S.uDay.value = day; S.uFog.value = w.fog;
    U.uDay.value = day; U.uSunDir.value.copy(dir); U.uSunCol.value.copy(cur.light).multiplyScalar(Math.min(1, cur.li / 2)); U.uFogColor.value.copy(fog.color); U.uFogNF.value.set(fog.near, fog.far); U.uSea.value.copy(cur.sea).multiplyScalar(1 - w.squall * 0.35 * day); U.uSkyTint.value.copy(cur.mid); U.uGust.value = 1 + w.squall * 1.6 - w.fog * 0.7; U.uWet.value = w.squall;
    sun.position.copy(sun.target.position).addScaledVector(dir, 70);
  }
  const a1 = new THREE.Vector3(), a2 = new THREE.Vector3(), up3 = new THREE.Vector3(0, 1, 0), at = new THREE.Vector3(), seen = { r: 0, g: 0, b: 0 }, CAVE = new THREE.Color(0x256273), CSKY = new THREE.Color(0xa8c8dc), CBED = new THREE.Color(0x46697a), CRIM = new THREE.Color(0xa6f6ea), DEEP = new THREE.Color(0x061c28), HOLD = new THREE.Color(0x160d0a), MOON = [0.588, 0.965, 1.951]; let under = 0;
  /** What lies between the lens and the island: haze outdoors, blue-green murk in the cave. */
  function breathe() {
    tmp.copy(cur.air).lerp(CAVE, under).getRGB(seen, THREE.SRGBColorSpace); const a = air.uAir.value, k = air.uAirK.value; a.x = seen.r; a.y = seen.g; a.z = seen.b; a.w = lerp(cur.ak + w.squall * 0.16, 0.42, under); const roof = Math.max(under, Math.min(1, indoor * 1.8));
    k.x = lerp(lerp(16, 6, w.squall), 11, under); k.y = lerp(lerp(0.0115, 0.022, w.squall), 0.036, under); toonUniforms.uRimColor.value.copy(cur.rim).lerp(CRIM, under); toonUniforms.uRimPower.value = lerp(cur.rp * (1 - w.fog * 0.5), 1.05, under); toonUniforms.uFloor.value.copy(cur.fl).lerp(HOLD, roof).lerp(DEEP, under); toonUniforms.uMoon.value.set(...MOON, cur.mk * (1 - Math.max(roof, w.squall * 0.4)));
    hemi.color.copy(cur.hs).lerp(CSKY, under); hemi.groundColor.copy(cur.hg).lerp(CBED, under);
  }
  return {
    setQuality, sun, hemi, lamp, fog, sky, w, cur, get day() { return day; }, get hour() { return hour; }, get dark() { return 1 - clamp(day * 1.4 - w.squall * 0.35 - w.fog * 0.2); }, get flash() { return flash; },
    setTime(h) { hour = ((h % 24) + 24) % 24; palette(); },
    setWeather(id, now) { for (const k in want) want[k] = k === id ? 1 : 0; if (now) { Object.assign(w, want); palette(); } },
    setIndoor(v) { wantIndoor = v; },
    update(dt, camera, p) {
      let ch = false; for (const k in w) if (w[k] !== want[k]) { const d = want[k] - w[k], s = dt / 3; w[k] = Math.abs(d) < s ? want[k] : w[k] + Math.sign(d) * s; ch = true; } if (ch) palette();
      indoor += (wantIndoor - indoor) * (1 - Math.exp(-4 * dt)); under += ((wantIndoor > 0.9 ? 1 : 0) - under) * (1 - Math.exp(-3 * dt)); breathe(); sun.intensity = sun.userData.i * (1 - indoor); hemi.intensity = lerp(hemi.userData.i * (1 - indoor * 0.3), 1.62, under);
      // follow the player, snapped to shadow texels so edges do not crawl
      if (p) {
        camera.getWorldDirection(at).setY(0).normalize().multiplyScalar(ahead).add(p);
        a1.crossVectors(up3, dir).normalize(); a2.crossVectors(dir, a1); const u = Math.round(at.dot(a1) / texel) * texel - at.dot(a1), v = Math.round(at.dot(a2) / texel) * texel - at.dot(a2);
        sun.target.position.copy(at).addScaledVector(a1, u).addScaledVector(a2, v); sun.position.copy(sun.target.position).addScaledVector(dir, 70); sun.target.updateMatrixWorld();
      }
      nextFlash -= dt; if (nextFlash <= 0) { nextFlash = lerp(9, 2.6, w.squall) * (0.5 + Math.random()); flash = 1; boltAz = -0.14 + Math.random() * 0.34; S.uBolt.value.set(boltAz, Math.random()); G.bus?.emit('world:lightning', { near: w.squall > 0.5 }); }
      flash = Math.max(0, flash - dt * 2.6); const calm = G.state?.settings?.reduceFlash ? 0.25 : 1; S.uFlash.value = flash * (0.55 + 0.45 * Math.sin(flash * 40)) * calm;
      hemi.intensity += w.squall * flash * 0.5 * calm;
    },
  };
}
