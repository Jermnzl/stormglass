// Hours, light and the painted sky of the Rime. Same handles as js/world/atmos.js. The widest sky of all five: the Long Storm has lain down, the air is dry and clear, evenings go through peach and mint, and at night there are more stars than dark, curtains of northern light, and the moon with a black smudge on it.
// U.uMoonK: how much of the moon is black (setMoon). 'squall' is a blizzard here. U.uBank: how deep the lens is in the fog bank, 0..1.
import * as THREE from 'three';
import { toonUniforms, air } from '../core/toon.js';
import { clamp, lerp } from '../world/util.js';

//  h, sky top mid horizon | sun, strength | shade from above, from below, strength | rim, strength | thin cloud lit, shade | stars | air tint, strength | darkest shade, moonlight
const COLS = ['top', 'mid', 'hor', 'light', 'hs', 'hg', 'rim', 'cl', 'cs', 'air', 'fl'], NUMS = ['li', 'hi', 'rp', 'stars', 'ak', 'mk'];
const key = (h, top, mid, hor, light, li, hs, hg, hi, rim, rp, cl, cs, stars, air_, ak, fl, mk) => { const k = { h, top, mid, hor, light, li, hs, hg, hi, rim, rp, cl, cs, stars, air: air_, ak, fl, mk }; for (const c of COLS) k[c] = new THREE.Color(k[c]); return k; };
const NIGHT = [0x070f38, 0x142a68, 0x2f5a8e, 0xb8ccff, 1.42, 0x5c78cc, 0x3a4680, 1.22, 0xa8c8ff, 0.8, 0x4a68a8, 0x16244e, 1, 0x2c4c88, 0.3, 0x0a1236, 0.14];
const KEYS = [
  key(0, ...NIGHT), key(4.8, ...NIGHT),
  key(6.4, 0x3d5cae, 0xb7b0d8, 0xffc3ae, 0xffc09c, 1.9, 0x96a0ec, 0x9a86ac, 1.36, 0xffd6c4, 0.6, 0xffd9cc, 0x8f86b8, 0.35, 0xbfaed0, 0.26, 0x10102a, 0.06),
  key(8.2, 0x3a7cc8, 0xa0d4e4, 0xffe2cc, 0xffe2be, 2.5, 0xa6bcfa, 0xa8a8c8, 1.42, 0xfff0e0, 0.5, 0xfffaf4, 0xb4c4e2, 0, 0xc4d8ea, 0.24, 0x0a0f22, 0),
  key(12.5, 0x2a74c6, 0x86c8ea, 0xe6f4f2, 0xfff2da, 2.7, 0xa8c4ff, 0xa6b4d2, 1.46, 0xeaf4ff, 0.45, 0xffffff, 0xb6cce8, 0, 0xbcd8ee, 0.22, 0x0a1022, 0),
  key(15.6, 0x3478c0, 0x9ad2dc, 0xffe6c6, 0xffe0b0, 2.6, 0xa2b8f8, 0xa8a4c0, 1.42, 0xfff0d8, 0.5, 0xfff6ea, 0xb0bede, 0, 0xc6d6e4, 0.24, 0x0a0e22, 0),
  key(17.6, 0x3f68b4, 0xa8dcca, 0xffbe94, 0xffbc84, 2.4, 0x8f98ea, 0x9a7e9c, 1.36, 0xffd0a8, 0.7, 0xffceb2, 0x9486b4, 0.05, 0xd4b6bc, 0.28, 0x0e0c26, 0),
  key(18.9, 0x29408c, 0x8f8ec8, 0xff9f8c, 0xf0a8b8, 1.6, 0x7480dc, 0x6c5a94, 1.32, 0xf0b8d0, 0.8, 0xe89aa8, 0x54549a, 0.4, 0x9a86b8, 0.3, 0x0c0e2c, 0.05),
  key(20.4, ...NIGHT), key(24, ...NIGHT),
];
const WX = { // the hour under other skies; multiplied by daylight before mixing
  squall: { top: 0x8ea2c2, mid: 0xaebdd6, hor: 0xcdd6e6, cl: 0xc4cee2, cs: 0x8a9abc, air: 0xc0cce2, hs: 0xaebce4 },
  fog: { top: 0xb4c4d8, mid: 0xc8d4e2, hor: 0xdce4ec, cl: 0xdde4ee, cs: 0xb0c0d6, air: 0xd2dce8, hs: 0xbcc8e8 },
  glassfall: { top: 0x1f5a8a, mid: 0x6cc0c8, hor: 0xd4fff4, cl: 0xd8fff6, cs: 0x6aa8b8, air: 0xa8dce0 },
};
for (const w of Object.values(WX)) for (const c in w) w[c] = new THREE.Color(w[c]);

export function createSky(G, U, group) {
  const cur = {}, w = { squall: 0, fog: 0, glassfall: 0 }, want = { ...w }, tmp = new THREE.Color(); for (const c of COLS) cur[c] = new THREE.Color(); cur.sea = cur.cl; for (const n of NUMS) cur[n] = 0;
  const sun = new THREE.DirectionalLight(0xffffff, 2), hemi = new THREE.HemisphereLight(0xffffff, 0x666666, 1.4), dir = new THREE.Vector3(0, 1, 0), sunDir = new THREE.Vector3(), moonDir = new THREE.Vector3(), lamp = new THREE.PointLight(0xffcc80, 0, 13, 1.1); group.add(lamp);
  sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.04; let texel = 1, ahead = 9;
  function setQuality(q) { const on = q !== 'low', s = q === 'high' ? 2048 : 1024, e = q === 'high' ? 28 : 18, c = sun.shadow.camera; ahead = e * 0.5; sun.castShadow = on; lamp.visible = on; c.left = c.bottom = -e; c.right = c.top = e; c.near = 1; c.far = 150; c.updateProjectionMatrix(); texel = (e * 2) / s; if (sun.shadow.mapSize.x !== s) { sun.shadow.mapSize.set(s, s); sun.shadow.map?.dispose(); sun.shadow.map = null; } if (on && G.renderer?.shadowMap) G.renderer.shadowMap.enabled = true; }
  setQuality(G.quality); group.add(sun, sun.target, hemi); const fog = (G.scene.fog = new THREE.Fog(0xd8e4f0, 60, 900)); let hour = 12, indoor = 0, wantIndoor = 0, day = 1, bank = 0;

  const sky = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 20), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, toneMapped: false,
    uniforms: { uNoise: U.uNoise, uTime: U.uTime, uMoonK: U.uMoonK, uTop: { value: cur.top }, uMid: { value: cur.mid }, uHor: { value: cur.hor }, uLit: { value: cur.cl }, uShade: { value: cur.cs }, uMist: U.uFogColor, uSun: { value: sunDir }, uMoon: { value: moonDir }, uSunCol: { value: cur.light }, uStars: { value: 0 }, uDay: { value: 1 }, uCover: { value: 0 }, uFogK: { value: 0 } },
    vertexShader: 'varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position * 10.0, 1.0); gl_Position = p.xyww; }',
    fragmentShader: `
      precision highp float; varying vec3 vD; uniform sampler2D uNoise; uniform float uTime, uStars, uDay, uCover, uFogK, uMoonK; uniform vec3 uTop, uMid, uHor, uLit, uShade, uMist, uSun, uMoon, uSunCol;
      vec4 N(vec2 p){ return textureLod(uNoise, p, 0.0); }
      float h31(vec3 p){ p = fract(p * vec3(.1031,.1030,.0973)); p += dot(p, p.yzx + 33.33); return fract((p.x + p.y) * p.z); }
      void main(){
        vec3 d = normalize(vD); float h = d.y, az = atan(d.z, d.x) * 0.15915494, sd = dot(d, uSun), md = dot(d, uMoon), clear = 1. - max(uCover, uFogK), night = uStars * clear, brush = (N(vec2(az * 4., h * 1.1)).r - .5) * .10 * smoothstep(0., .2, h);
        vec3 c = mix(uHor, uMid, smoothstep(.01, .30, h + brush)); c = mix(c, uTop, smoothstep(.20, .78, h + brush)); c = mix(c, uHor * 1.02, .55 * exp(-max(h, 0.) * 9.) * (.5 + .5 * smoothstep(-.3, 1., sd)) * uDay); // the horizon glows widest on the side of the sun
        if (night > .01 && h > -.02) {
          vec3 p = d * 90.0, id = floor(p), f = fract(p) - .5; float r = h31(id), l = length(f), tw = .62 + .38 * sin(uTime * (.7 + r * 2.4) + r * 40.), dim = night * smoothstep(-.01, .10, h); vec3 tint = mix(vec3(.74, .85, 1.), vec3(1., .88, .72), step(.6, fract(r * 77.)));
          c += tint * step(.966, r) * smoothstep(.27, .05, l) * tw * dim * 1.35; c += tint * step(.9962, r) * (smoothstep(.5, .0, l) * .35 + smoothstep(.035, .0, min(abs(f.x + f.z), abs(f.y))) * smoothstep(.5, .1, l) * .6) * tw * dim;
          p = d * 205.0; id = floor(p); r = h31(id + 7.); float band = 1. - abs(dot(d, normalize(vec3(.62, .42, .60)))) * 2.3, mist = N(vec2(az * 3. + h * .4, h * 1.1 + .2)).r * .6 + N(vec2(az * 9., h * 3.4)).g * .4, milk = smoothstep(.0, .9, band + (mist - .5) * 1.1) * dim;
          c += vec3(.80, .88, 1.) * step(mix(.985, .935, milk), r) * smoothstep(.30, .08, length(fract(p) - .5)) * (.45 + .4 * milk) * dim; c += mix(vec3(.05, .10, .30), vec3(.30, .28, .46), smoothstep(.45, .65, mist)) * milk * .8;
          for (int i = 0; i < 3; i++) { float k = float(i), foot = .13 + .15 * k + .06 * sin(az * 12.566 + k * 2.1 + uTime * .021) + .045 * sin(az * 25.13 - uTime * .013 + k), y = h - foot, ray = smoothstep(.34, .70, N(vec2(az * (9. + 4. * k) + k * .3 + uTime * .0016, uTime * .0021 + k * .37)).r) * (.55 + .45 * N(vec2(az * 62., k * .3)).g), on = smoothstep(.32, .58, N(vec2(az * 2. + k * .41 - uTime * .0009, .6 + k * .2)).r) * (.55 + .45 * cos((az + .25) * 6.2831853));
            float v = smoothstep(-.012, .016, y) * exp(-max(y, 0.) * (3.4 + k)) * ray * on; c += mix(vec3(.16, .98, .62), mix(vec3(.42, .40, 1.), vec3(1., .42, .70), smoothstep(.2, .5, y)), smoothstep(.03, .26, y)) * v * night * 1.05; } // northern lights: brightest over the hill
        }
        if (md > 0. && uStars > .01) { // the moon: round, big, and somebody ought to wash it
          vec3 mr = normalize(cross(vec3(0., 1., 0.), uMoon)), mu = cross(uMoon, mr); vec2 mp = vec2(dot(d, mr), dot(d, mu)) / .092; float ml = length(mp), body = smoothstep(1.015, .985, ml); vec4 g = N(mp * .13 + .4), q = N(mp * vec2(.42, .20) + .1); vec3 mc = mix(vec3(1., .99, .91), vec3(.80, .87, .92), smoothstep(.50, .58, g.g * .6 + g.r * .4) * .8); mc = mix(mc, vec3(.70, .78, .87), smoothstep(.60, .66, g.b) * .5); mc *= 1. - .10 * smoothstep(.6, 1., ml);
          vec2 s = vec2(mp.x * .82 - mp.y * .57, mp.x * .57 + mp.y * .82); float edge = 1.12 - 2.24 * uMoonK + (q.r - .5) * .34 + .05 * sin(s.y * 11.) - .16 * s.y * s.y, dirt = smoothstep(-.10, .12, s.x - edge); dirt = max(dirt, smoothstep(-.62, .10, s.x - edge) * smoothstep(.46, .60, N(vec2(s.y * .75, .31)).g) * .55) * step(.004, uMoonK); /* somebody has drawn a sooty thumb across it */ vec3 soot = mix(vec3(.015, .018, .045), vec3(.10, .11, .19), smoothstep(.45, .65, q.g) * .7);
          c = mix(c, mix(mc, soot, dirt), body * uStars * (1. - uCover * .96) * (1. - uFogK * .8)); c += vec3(.36, .50, .82) * (.30 * smoothstep(3.6, 1., ml) * (1. - .55 * uMoonK) + .10 * smoothstep(.05, .0, abs(ml - 2.3))) * (1. - body) * night; }
        c = mix(c, vec3(1., .985, .94), smoothstep(.9986, .9990, sd) * uDay * clear); c += uSunCol * (.20 * smoothstep(.75, 1., sd) + .16 * smoothstep(.965, .985, sd) + .10 * smoothstep(.010, .0, abs(sd - .9272)) * smoothstep(-.02, .10, h)) * uDay * clear; // the sun, and in this air a ring round it
        if (h > .02) { // long thin combed cloud, a little of it
          float st = N(vec2(az * 2. + uTime * .0004 + h * .35, h * 3.4 + az * 1.)).r * .60 + N(vec2(az * 7. + uTime * .0008, h * 8. + az * 2.)).g * .40, m = smoothstep(.55, .72, st) * smoothstep(.03, .14, h) * smoothstep(.75, .30, h); c = mix(c, mix(mix(uShade, uLit, .75), uHor, .25), m * .50 * (1. - uStars * .72)); }
        { float roll = N(vec2(az * 7. + uTime * .0006, .13)).r * .6 + N(vec2(az * 23. - uTime * .0009, .61)).g * .4, top = .012 + .040 * roll; c = mix(c, mix(uMist, uLit, .35), smoothstep(top + .012, top - .006, h) * .70); } // smoke off the open sea along the edge of the world
        if (uCover > .01) { float s = N(vec2(az * 3. + uTime * .012, h * 1.6 - uTime * .004)).r * .55 + N(vec2(az * 8. + uTime * .03, h * 4.)).g * .45; c = mix(c, mix(uMist, mix(uShade, uLit, .5 + .5 * s), .25 + .45 * smoothstep(.36, .66, s) * smoothstep(.0, .5, h)), uCover * .96); }
        c = mix(c, uMist, max(smoothstep(.016, -.010, h), uFogK * smoothstep(1., .1, h) * .94)); gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }` }));
  sky.frustumCulled = false; sky.renderOrder = 5; sky.name = 'sky'; group.add(sky); const S = sky.material.uniforms;

  function palette() {
    let i = 0; while (KEYS[i + 1].h < hour) i++; const a = KEYS[i], b = KEYS[i + 1], t = clamp((hour - a.h) / (b.h - a.h)); for (const c of COLS) cur[c].copy(a[c]).lerp(b[c], t); for (const n of NUMS) cur[n] = lerp(a[n], b[n], t);
    const s = ((hour - 6) / 12) * Math.PI, m = ((hour - 17.4) / 12.6) * Math.PI; sunDir.set(Math.cos(s) * 0.92, Math.sin(s) * 0.62 + 0.03, 0.46).normalize(); moonDir.set(Math.cos(m) * 0.86, Math.sin(m) * 0.62 + 0.05, 0.52).normalize();      // a low winter sun, always in the south
    const up = hour > 5.8 && hour < 18.9; day = up ? clamp(Math.min(hour - 5.8, 18.9 - hour) / 1.4) : 0; dir.copy(up ? sunDir : moonDir); dir.y = Math.max(dir.y, 0.34); dir.normalize();
    const lum = 0.2 + 0.8 * day, tint = (c) => { c.r *= lerp(0.52, 1, day); c.g *= lerp(0.8, 1, day); c.b *= lerp(1.5, 1, day); return c; }; /* a storm at night is blue, not grey */ for (const id in w) { const k = id === 'fog' ? Math.max(w.fog, bank * 0.9) : w[id]; if (k < 0.002) continue; const wx = WX[id]; for (const c in wx) cur[c].lerp(tint(tmp.copy(wx[c]).multiplyScalar(id === 'glassfall' ? Math.max(0.35, lum) : lum)), k * (id === 'glassfall' ? 0.55 : 0.92)); }
    const fk = Math.max(w.fog, bank); cur.li *= (1 - w.squall * 0.5) * (1 - fk * 0.45); cur.hi *= 1 + w.squall * 0.26 + fk * 0.2; cur.light.lerp(tmp.set(0xc4d4ee), (w.squall + fk) * 0.6);
    const edge = up ? clamp(Math.min(hour - 5.8, 18.9 - hour) / 0.5) : clamp(Math.min(hour < 6 ? 5.8 - hour : 9, hour > 18 ? hour - 18.9 : 9) / 0.5); sun.color.copy(cur.light); sun.userData.i = cur.li * edge; hemi.userData.i = cur.hi; sun.shadow.intensity = lerp(0.74, 0.35, Math.max(w.squall, fk));
    fog.color.copy(cur.hor).lerp(cur.mid, 0.34); fog.near = lerp(lerp(70, 5, w.squall), 3, fk); fog.far = lerp(lerp(900, 74, w.squall), 52, fk);
    S.uStars.value = cur.stars; S.uDay.value = day; S.uCover.value = w.squall; S.uFogK.value = fk; U.uDay.value = day; U.uSunDir.value.copy(dir); U.uSunCol.value.copy(cur.light).multiplyScalar(Math.min(1, cur.li / 2) * edge); U.uFogColor.value.copy(fog.color); U.uFogNF.value.set(fog.near, fog.far); U.uSkyTint.value.copy(cur.mid); U.uZenith.value.copy(cur.top); U.uGust.value = 0.12 + w.squall * 1.9 + w.glassfall * 0.1; U.uNight.value = cur.stars * (1 - Math.max(w.squall, fk)); sun.position.copy(sun.target.position).addScaledVector(dir, 80);
  }
  const a1 = new THREE.Vector3(), a2 = new THREE.Vector3(), up3 = new THREE.Vector3(0, 1, 0), at = new THREE.Vector3(), seen = { r: 0, g: 0, b: 0 }, WARM = [0x140d12, 0xe6c8a8, 0x8a6048], COLD = [0x0a1428, 0xa8c8ee, 0x4c6a96], room = COLS.length && [0, 1, 2].map(() => new THREE.Color()), MOON = [0.62, 0.86, 1.9]; let store = 0, wantStore = 0;
  function breathe() {
    cur.air.getRGB(seen, THREE.SRGBColorSpace); const a = air.uAir.value, k = air.uAirK.value, roof = Math.min(1, indoor * 1.6); a.x = seen.r; a.y = seen.g; a.z = seen.b; a.w = lerp(cur.ak + w.squall * 0.2, 0.06, roof); k.x = lerp(24, 8, w.squall); k.y = lerp(0.007, 0.03, w.squall); for (let i = 0; i < 3; i++) room[i].set(WARM[i]).lerp(tmp.set(COLD[i]), store);
    toonUniforms.uRimColor.value.copy(cur.rim); toonUniforms.uRimPower.value = cur.rp * (1 - Math.max(w.fog, w.squall) * 0.5); toonUniforms.uFloor.value.copy(cur.fl).lerp(room[0], roof); toonUniforms.uMoon.value.set(...MOON, cur.mk * (1 - roof)); hemi.color.copy(cur.hs).lerp(room[1], roof); hemi.groundColor.copy(cur.hg).lerp(room[2], roof);
  }
  return {
    setQuality, sun, hemi, lamp, fog, sky, w, cur, sunDir, moonDir, dir, get day() { return day; }, get hour() { return hour; }, get dark() { return Math.max(1 - clamp(day * 1.5), w.squall * 0.4); }, flash: 0,
    setTime(h) { hour = ((h % 24) + 24) % 24; palette(); }, setWeather(id, now) { for (const k in want) want[k] = k === id ? 1 : 0; if (now) { Object.assign(w, want); palette(); } }, /** v: how dark it is in here; cold: ice all round instead of a stove */ setIndoor(v, cold = 0) { wantIndoor = v; wantStore = cold; },
    /** The lens is this deep in the fog bank. */ setBank(k) { if (Math.abs(k - bank) > 0.004 || (k === 0 && bank)) { bank = k; palette(); } },
    update(dt, camera, p) {
      let ch = false; for (const k in w) if (w[k] !== want[k]) { const d = want[k] - w[k], s = dt / 4; w[k] = Math.abs(d) < s ? want[k] : w[k] + Math.sign(d) * s; ch = true; } if (ch) palette();
      indoor += (wantIndoor - indoor) * (1 - Math.exp(-4 * dt)); store += (wantStore - store) * (1 - Math.exp(-4 * dt)); breathe(); sun.intensity = sun.userData.i * (1 - Math.min(1, indoor * 1.4)); hemi.intensity = lerp(hemi.userData.i, 1.5, Math.min(1, indoor * 1.4));
      if (p) { camera.getWorldDirection(at).setY(0).normalize().multiplyScalar(ahead).add(p); a1.crossVectors(up3, dir).normalize(); a2.crossVectors(dir, a1); const u = Math.round(at.dot(a1) / texel) * texel - at.dot(a1), v = Math.round(at.dot(a2) / texel) * texel - at.dot(a2); sun.target.position.copy(at).addScaledVector(a1, u).addScaledVector(a2, v); sun.position.copy(sun.target.position).addScaledVector(dir, 80); sun.target.updateMatrixWorld(); }
    },
  };
}
