// The water itself: what colour it has at every hour, how light falls through it, how far you can see, and what happens to colours in it. js/world/atmos.js is the sky of the other lands; this is the one down here, with the same handles (setTime, setWeather, setIndoor, setQuality, update, sun, hemi, fog, cur, dark).
//   U.wet(material, { life })   puts a material of the land into the water: haze that is lighter upwards, darker downwards and warm where Lurelorn's lamp is; light through waves that runs over everything; red that is lost on the way; the dark of the Trench; and the colours of setGlow. life 0..1: how much of its own light it has once there are colours (coral 1, sand 0). Inks too: they only take the haze
//   glow(k, x, z)   0..1: the colours come, from (x, z) outwards          beam(a | null, x, z)   a warm beam from there, a its way (0 = south, 1.57 = east)          lure(dir, k)   which way the lamp lies and how bright it is this moment
import * as THREE from 'three';
import { toonUniforms, air, outlineMaterial } from '../core/toon.js';
import { noiseTexture, clamp, lerp, patch } from '../world/util.js';

const TAU = Math.PI * 2, C = (h) => new THREE.Color(h), V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
/** Colours as they are seen on the screen, by hour: what you see looking down, level, half up and straight up | the light, how strong | shade from above, from below, how strong | rim | light through waves, plankton, lamps | the darkest shade */
const key = (h, down, level, half, top, sun, li, hs, hg, hi, rim, cau, plank, lamp, fl) => ({ h, down, level, half, top, sun, li, hs, hg, hi, rim, cau, plank, lamp, fl });
const NIGHT = [0x071030, 0x12305e, 0x1b4c7c, 0x4f94b4, 0x9fd0ff, 1.0, 0x4f86c8, 0x2a2c66, 1.42, 0x7fd8ff, 0.32, 1, 1, 0x070e2a], KEYS = [
  key(0, ...NIGHT), key(4.6, ...NIGHT),
  key(6.2, 0x1c2a62, 0x4a72a2, 0x9ab6c0, 0xffe2c0, 0xffd6b0, 1.8, 0x9cc0e8, 0x3c3c7c, 1.55, 0xffe0c8, 0.7, 0.35, 0.8, 0x080e26),
  key(8, 0x16356a, 0x2c86a2, 0x64ccc6, 0xdcfff0, 0xfff6e0, 1.95, 0xa4dcea, 0x34508c, 1.5, 0xd8fff4, 1, 0.05, 0.5, 0x081226),
  key(12, 0x173a70, 0x2b8caa, 0x5fd4cc, 0xe2fff2, 0xfffae4, 2.1, 0xacE2ee, 0x34508e, 1.55, 0xdcfff6, 1.05, 0, 0.45, 0x081226),
  key(16, 0x18356c, 0x2f84a4, 0x74cabc, 0xf2ffe4, 0xfff2cc, 2.05, 0xa8dce2, 0x36508c, 1.5, 0xf4ffe4, 1, 0.05, 0.55, 0x081226),
  key(18.4, 0x201c58, 0x5c569a, 0xb884ae, 0xffd2ac, 0xffc89c, 1.9, 0x9c9ce6, 0x46367c, 1.6, 0xffc8c8, 0.75, 0.45, 0.9, 0x0c0c2a),
  key(19.8, 0x100f3c, 0x2c3474, 0x5a5a9c, 0xb896c0, 0xb8a8f4, 1.15, 0x6480d0, 0x322c6c, 1.5, 0xb8b0ff, 0.45, 0.85, 1, 0x090c2a),
  key(21.2, ...NIGHT), key(24, ...NIGHT),
], COLS = ['down', 'level', 'half', 'top', 'sun', 'hs', 'hg', 'rim', 'fl'], NUMS = ['li', 'hi', 'cau', 'plank', 'lamp'], SEEN = new Set(['down', 'level', 'half', 'top']);
/** What a colour picker says, as three plain numbers. */
const seen = (c) => { const o = { r: 0, g: 0, b: 0 }; C(c).getRGB(o, THREE.SRGBColorSpace); return new THREE.Color().setRGB(o.r, o.g, o.b, THREE.LinearSRGBColorSpace); };
for (const k of KEYS) for (const c of COLS) k[c] = SEEN.has(c) ? seen(k[c]) : C(k[c]); const SILT = seen(0x8fa49a), SILTDEEP = seen(0x4c6468);

/** Light through waves: the same on every side of the tile. Red: bright lines; green: slow soft blots. */
function caustics(n, cells = 26) {
  if (typeof document === 'undefined') return new THREE.Texture(); let seed = 5; const r = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646, P = Array.from({ length: cells }, () => [r(), r()]), c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'), im = g.createImageData(n, n), wrap = (d) => Math.abs(d - Math.round(d));
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let a = 9, b = 9; const u = x / n + 0.028 * Math.sin(y / n * TAU * 2) + 0.012 * Math.sin(y / n * TAU * 5), v = y / n + 0.028 * Math.sin(x / n * TAU * 2 + 1) + 0.012 * Math.sin(x / n * TAU * 6); for (const [p, q] of P) { const dx = wrap(u - p), dy = wrap(v - q), d = Math.sqrt(dx * dx + dy * dy); if (d < a) { b = a; a = d; } else if (d < b) b = d; } const e = b - a, f = clamp(1 - e / 0.05) ** 1.5 * 0.86 + clamp(1 - e / 0.16) ** 2 * 0.22, s = 0.5 + 0.25 * Math.sin(u * TAU * 2 + Math.sin(v * TAU) * 1.4) + 0.25 * Math.sin(v * TAU * 3 + Math.cos(u * TAU * 2)); im.data.set([Math.min(1, f) * 255, s * 255, 0, 255], (y * n + x) * 4); }
  g.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}

/** What you see where there is nothing but water, looking along d (as on the screen). */
const WATER = `
uniform vec3 uDown, uLevel, uHalf, uTop, uLureDir, uLureCol; uniform float uAbyss;
vec3 water(vec3 d) {
  float y = d.y; vec3 c = mix(uDown, uLevel, smoothstep(-.34, .05, y)); c = mix(c, uHalf, smoothstep(.04, .46, y)); c = mix(c, uTop, smoothstep(.44, .97, y));
  float l = max(dot(d, uLureDir), 0.); c *= uAbyss; return c + uLureCol * (1. - c * .8) * (.30 * pow(l, 14.) + .5 * pow(l, 150.)); }`;

export function createSea(G, group) {
  const low = G.quality === 'low', cur = {}, w = { fog: 0, squall: 0, glassfall: 0 }, want = { fog: 0, squall: 0, glassfall: 0 }; for (const c of COLS) cur[c] = new THREE.Color(); for (const n of NUMS) cur[n] = 0;
  const v1 = (v) => ({ value: v }), U = {
    uNoise: v1(noiseTexture()), uTime: v1(0), uDay: v1(1), uGust: v1(0.4), uWet: v1(0), uNear: v1(1), uSunDir: v1(V(0, 1, 0)), uSunCol: v1(new THREE.Color()), uFogColor: v1(new THREE.Color()), uFogNF: v1(new THREE.Vector2(16, 98)), uSea: v1(new THREE.Color(1, 1, 1)), uSkyTint: v1(new THREE.Color()), uPlayer: v1(V(0, -99, 0)), uFight: v1(new THREE.Vector4()), uCave: v1(0),
    uCau: v1(caustics(low ? 128 : 256)), uCauK: v1(1), uDown: v1(cur.down), uLevel: v1(cur.level), uHalf: v1(cur.half), uTop: v1(cur.top), uLureDir: v1(V(0, 0, -1)), uLureCol: v1(new THREE.Color(0, 0, 0)), uAbyss: v1(1), uGlow7: v1(new THREE.Vector4(0, 0, 0, 0)) /* x, z, how far out it has come, how strong */, uBeam: v1(new THREE.Vector4(0, 0, 0, 0)) /* x, z, sin, cos of its way */, uBeamK: v1(0), uSwell: v1(0), uLamp: v1(0), uDry: v1(0),
  };
  U.uTime7 = U.uTime; U.uFog7 = U.uFogNF;          // under names of their own, for materials that already know the others
  const sun = new THREE.DirectionalLight(0xffffff, 2.5), hemi = new THREE.HemisphereLight(0xffffff, 0x666666, 1.7), dir = V(-0.34, 0.9, 0.3).normalize(), lamp = new THREE.PointLight(0xffc070, 0, 15, 1.2), fog = (G.scene.fog = new THREE.Fog(0x2c86a4, 16, 98)); sun.userData.i = 2.5; hemi.userData.i = 1.75; group.add(sun, sun.target, hemi, lamp); U.uSunDir.value.copy(dir);
  sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.04; sun.shadow.intensity = 0.62; let texel = 1, ahead = 9, hour = 12, day = 1, indoor = 0, wantIn = 0, depth = 0, glowK = 0;
  function setQuality(q) { const on = q !== 'low', s = q === 'high' ? 2048 : 1024, e = q === 'high' ? 26 : 16, c = sun.shadow.camera; ahead = e * 0.5; sun.castShadow = on; c.left = c.bottom = -e; c.right = c.top = e; c.near = 1; c.far = 110; c.updateProjectionMatrix(); texel = (e * 2) / s; if (sun.shadow.mapSize.x !== s) { sun.shadow.mapSize.set(s, s); sun.shadow.map?.dispose(); sun.shadow.map = null; } if (on && G.renderer?.shadowMap) G.renderer.shadowMap.enabled = true; }

  function wet(m, { life = 0, still = false } = {}) {
    if (m.userData.wet) return m; m.userData.wet = true; const lit = !!m.isMeshToonMaterial, sun7 = lit && !low;
    return patch(m, 'sea7' + (sun7 ? 'c' : '') + (life ? 'l' : '') + (still ? 's' : ''), (s) => {
      Object.assign(s.uniforms, U, { uLife: { value: life } });
      s.vertexShader = 'varying vec3 vSea;\n' + s.vertexShader.replace('#include <fog_vertex>', '#include <fog_vertex>\n{ vec4 sW = vec4(transformed, 1.);\n#ifdef USE_INSTANCING\nsW = instanceMatrix * sW;\n#endif\nvSea = (modelMatrix * sW).xyz; }');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vSea; uniform sampler2D uCau; uniform float uTime7, uCauK, uBeamK, uLife; uniform vec4 uGlow7, uBeam; uniform vec2 uFog7;' + WATER);
      // the shadow map only reaches so far: it ends softly, or the last bit of every far shadow is a dark wedge that runs along with you
      if (sun7) s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nfloat edge7(vec4 c) { vec2 p = abs(c.xy / c.w - .5) * 2.; return 1. - smoothstep(.66, .96, max(p.x, p.y)); }').replace('#include <lights_fragment_begin>', THREE.ShaderChunk.lights_fragment_begin.replace('getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity,', 'getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity * edge7(vDirectionalShadowCoord[ i ]),'));
      if (lit) s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `
        { float up7 = dot(normal, viewMatrix[1].xyz), far7 = length(vViewPosition), dk7 = mix(1., .02, smoothstep(-3., -27., vSea.y) * (1. - step(vSea.y, -46.)));
          ${sun7 ? `if (far7 < 60.) { vec2 q7 = vSea.xz * .066 + vSea.y * vec2(.021, -.034); float a7 = texture2D(uCau, q7 + uTime7 * vec2(.011, .007)).r, b7 = texture2D(uCau, q7 * .81 + uTime7 * vec2(-.009, .012) + .37).r;
          outgoingLight += diffuseColor.rgb * vec3(1., 1., .86) * (a7 * b7 * 1.15 + (a7 + b7) * .10) * uCauK * smoothstep(${still ? '.62, .9' : '.15, .8'}, up7) * (1. - smoothstep(20., 60., far7)); }` : ''}
          float g7 = uGlow7.w * smoothstep(0., 26., uGlow7.z - distance(vSea.xz, uGlow7.xy)), l7 = dot(outgoingLight, vec3(.3, .55, .15));
          vec3 old7 = mix(outgoingLight, l7 * vec3(.80, 1.04, 1.22), .14 + .10 * uLife) * mix(vec3(1.), vec3(.60, .92, 1.03), 1. - exp(-far7 * .030)), new7 = max(mix(vec3(l7), outgoingLight, ${still ? '1.06' : '1.18'}), 0.) * 1.05 + diffuseColor.rgb * uLife * (.40 + .14 * sin(uTime7 * .9 + vSea.x * .3 + vSea.z * .23));
          outgoingLight = mix(old7, new7, g7) * dk7;
          if (uBeamK > 0.) { vec2 r7 = vSea.xz - uBeam.xy; float c7 = dot(r7, uBeam.zw) / max(length(r7), 1.); outgoingLight += diffuseColor.rgb * vec3(1., .82, .5) * uBeamK * smoothstep(.93, .995, c7) * (.35 + .65 * max(up7, 0.)); }
          vec3 h7 = max(outgoingLight - .72, 0.); outgoingLight = min(outgoingLight, .72) + h7 / (1. + h7 * 3.); /* sand under the light is bright, never paper */ }
        #include <opaque_fragment>`);
      s.fragmentShader = s.fragmentShader.replace('#include <fog_fragment>', '#ifdef USE_FOG\n{ vec3 d7 = vSea - cameraPosition; float n7 = length(d7); gl_FragColor.rgb = mix(gl_FragColor.rgb, water(d7 / n7) * mix(1., .08, smoothstep(-4., -26., vSea.y) * step(-46., vSea.y) * (1. - .92 * smoothstep(48., 100., n7))), smoothstep(uFog7.x, uFog7.y, n7)); }\n#endif');
    });
  }
  const inks = new Map(); /** The ink line of the land, in the water like everything else. */
  const ink = (width) => { if (!inks.has(width)) { const base = outlineMaterial(width), m = base.clone(); m.onBeforeCompile = (s, r) => { base.onBeforeCompile(s, r); s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n if (gl_FragCoord.w > .8) discard;'); }; m.customProgramCacheKey = () => 'ink-land7'; inks.set(width, wet(m)); } return inks.get(width); };

  // what lies behind everything: water, the sun in it, waves on top, and hills one behind the other
  const dome = new THREE.Mesh(new THREE.SphereGeometry(200, 32, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: U, vertexShader: 'varying vec3 vP; void main(){ vP = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.0); gl_Position = p.xyww; }', fragmentShader: `varying vec3 vP; uniform vec4 uGlow7; uniform float uTime, uSwell; uniform sampler2D uCau; ${WATER}
    void main() { vec3 d = normalize(vP), c = water(d); float az = atan(d.z, d.x);
      if (d.y > .24) { vec2 q = d.xz / d.y * .42; float a = texture2D(uCau, q + uTime * vec2(.010, .006)).r, b = texture2D(uCau, q * .73 + uTime * vec2(-.007, .009) + .3).r; c += (a * b * .55 + (a + b) * .07) * (uTop - uHalf * .5) * smoothstep(.24, .8, d.y); vec2 s = d.xz / d.y - vec2(-.36, .32); c += (uTop - uLevel) * (.30 * exp(-dot(s, s) * 3.2) + .34 * exp(-dot(s, s) * 26.)); }
      if (uGlow7.w > 0.) { float g = clamp(uGlow7.z / 200., 0., 1.), y = d.y + .05 * sin(az * 3. + uTime * .06); float b = smoothstep(.05, .20, y) * smoothstep(.62, .26, y), s1 = texture2D(uCau, vec2(az * .32 + uTime * .002, y * .22 - uTime * .004)).g, s2 = texture2D(uCau, vec2(az * .48 - uTime * .003, y * .3 + .4)).g; c += g * b * (vec3(.95, .34, .58) * smoothstep(.52, .95, s1) + vec3(.28, .86, .62) * smoothstep(.55, .95, s2) + vec3(.55, .35, .95) * smoothstep(.6, .95, 1. - s1)) * .20; }
      float h1 = .055 + .030 * sin(az * 5. + 1.) + .016 * sin(az * 13.) + .006 * sin(az * 41.), h2 = .012 + .026 * sin(az * 7. + 3.) + .012 * sin(az * 17. + 2.) + .005 * sin(az * 53.); c = mix(c, mix(c, uDown, .20), smoothstep(h1 + .012, h1 - .004, d.y)); c = mix(c, mix(c, uDown, .34), smoothstep(h2 + .010, h2 - .004, d.y));
      gl_FragColor = vec4(c, 1.); }` })); dome.frustumCulled = false; dome.renderOrder = 4; dome.name = 'water'; group.add(dome);

  const tmp = new THREE.Color(), WARM = seen(0x3fb0b4), WARMHALF = seen(0xf2d2c4), WARMTOP = seen(0xfff2d0), a1 = V(), a2 = V(), up3 = V(0, 1, 0), at = V();
  function palette() {
    let i = 0; while (KEYS[i + 1].h < hour) i++; const a = KEYS[i], b = KEYS[i + 1], t = clamp((hour - a.h) / (b.h - a.h)); for (const c of COLS) cur[c].copy(a[c]).lerp(b[c], t); for (const n of NUMS) cur[n] = lerp(a[n], b[n], t);
    day = clamp(Math.min(hour - 5.2, 20 - hour) / 1.8); const lum = 0.3 + 0.7 * day; cur.level.lerp(tmp.copy(SILT).multiplyScalar(lum), w.fog * 0.8); cur.half.lerp(tmp.copy(SILT).multiplyScalar(lum * 1.15), w.fog * 0.7); cur.down.lerp(tmp.copy(SILTDEEP).multiplyScalar(lum), w.fog * 0.75); cur.top.lerp(tmp.copy(SILT).multiplyScalar(lum * 1.3), w.fog * 0.5);
    if (glowK) { cur.level.lerp(tmp.copy(WARM).multiplyScalar(0.35 + 0.65 * day), glowK * 0.35); cur.half.lerp(tmp.copy(WARMHALF).multiplyScalar(0.34 + 0.6 * day), glowK * 0.34); cur.top.lerp(tmp.copy(WARMTOP).multiplyScalar(0.5 + 0.5 * day), glowK * 0.4); cur.hi *= 1 + 0.16 * glowK; cur.li *= 1 + 0.1 * glowK; }
    sun.color.copy(cur.sun); sun.userData.i = cur.li * (1 - w.fog * 0.5); hemi.color.copy(cur.hs); hemi.groundColor.copy(cur.hg); hemi.userData.i = cur.hi; toonUniforms.uRimColor.value.copy(cur.rim); toonUniforms.uRimPower.value = 0.6; toonUniforms.uFloor.value.copy(cur.fl); toonUniforms.uMoon.value.w = 0;
    U.uDay.value = day; U.uSunCol.value.copy(cur.sun).multiplyScalar(Math.min(1, cur.li / 2)); U.uFogNF.value.set(lerp(lerp(16, 3, w.fog), 20, glowK), lerp(lerp(98, 40, w.fog), 112, glowK)); U.uGust.value = 0.5 + w.squall * 1.5; U.uSwell.value = w.squall; U.uSkyTint.value.copy(cur.level); U.uLamp.value = cur.lamp; const f = U.uFogColor.value.setRGB(cur.level.r, cur.level.g, cur.level.b, THREE.SRGBColorSpace); fog.color.copy(f); fog.near = U.uFogNF.value.x; fog.far = U.uFogNF.value.y;
    air.uAir.value.x = cur.level.r; air.uAir.value.y = cur.level.g; air.uAir.value.z = cur.level.b; air.uAir.value.w = 0.4; air.uAirK.value.x = 10; air.uAirK.value.y = 0.02;
  }
  setQuality(G.quality); palette();
  return {
    U: Object.assign(U, { wet, ink }), wet, ink, dome, sun, hemi, lamp, fog, w, cur, setQuality, get hour() { return hour; }, get day() { return day; }, get dark() { return 1 - clamp(day * 1.3 - w.fog * 0.2); },
    setTime(h) { hour = ((h % 24) + 24) % 24; palette(); }, setWeather(id, now) { for (const k in want) want[k] = k === id ? 1 : 0; if (now) { Object.assign(w, want); palette(); } }, setIndoor(v) { wantIn = v; },
    glow(k, x, z) { glowK = clamp(k); U.uGlow7.value.set(x, z, 300 * glowK, glowK > 0 ? 1 : 0); palette(); }, get glowing() { return glowK; },
    beam(a, x = 0, z = 0, k = 1) { if (a === null) { U.uBeamK.value = 0; return; } U.uBeam.value.set(x, z, Math.sin(a), Math.cos(a)); U.uBeamK.value = k; },
    lure(d, k) { U.uLureDir.value.copy(d); U.uLureCol.value.setRGB(k, k * 0.82, k * 0.5); },
    update(dt, camera, p) {
      let ch = false; for (const k in w) if (w[k] !== want[k]) { const d = want[k] - w[k], s = dt / 3; w[k] = Math.abs(d) < s ? want[k] : w[k] + Math.sign(d) * s; ch = true; } if (ch) palette();
      indoor += (wantIn - indoor) * (1 - Math.exp(-4 * dt)); depth += (clamp((-2 - camera.position.y) / 22) * (camera.position.y > -46 ? 1 : 0) - depth) * (1 - Math.exp(-3 * dt)); const under = 1 - 0.86 * depth; U.uAbyss.value = under; U.uDry.value = indoor;
      const key = Math.max(0, indoor * 4 - 3); /* a real room has a lamp in it: a face with only light from all round looks like somebody else's */ sun.intensity = lerp(sun.userData.i * (1 - indoor) * under, 2.1, key); sun.color.copy(cur.sun).lerp(tmp.set(0xffe6c4), key); sun.shadow.intensity = 0.62 * (1 - key); hemi.intensity = lerp(hemi.userData.i * (0.35 + 0.65 * under), 1.35 + 0.15 * key, indoor); U.uCauK.value = cur.cau * (1 - indoor) * (1 - w.fog * 0.8) * (0.9 + 0.35 * w.squall); fog.color.copy(U.uFogColor.value).multiplyScalar(under);
      if (indoor > 0.01) { hemi.color.copy(cur.hs).lerp(tmp.set(0xffe2b4), indoor * 0.8); hemi.groundColor.copy(cur.hg).lerp(tmp.set(0x7a5a4a), indoor * 0.8); air.uAir.value.w = 0.4 * (1 - indoor); toonUniforms.uFloor.value.copy(cur.fl).lerp(tmp.set(0x160d0a), indoor); } else { hemi.color.copy(cur.hs); hemi.groundColor.copy(cur.hg); air.uAir.value.w = 0.4; toonUniforms.uFloor.value.copy(cur.fl); }
      if (p) { camera.getWorldDirection(at).setY(0).normalize().multiplyScalar(ahead).add(p); a1.crossVectors(up3, dir).normalize(); a2.crossVectors(dir, a1); const u = Math.round(at.dot(a1) / texel) * texel - at.dot(a1), v = Math.round(at.dot(a2) / texel) * texel - at.dot(a2); sun.target.position.copy(at).addScaledVector(a1, u).addScaledVector(a2, v); if (key > 0 && U.uNear.value < 1) { /* a picture of the story in a room: the lamp hangs behind the lens, on the left */ camera.getWorldDirection(a2).setY(0).normalize(); a1.set(a2.z, 0, -a2.x); sun.position.copy(sun.target.position).addScaledVector(a2, -42).addScaledVector(a1, 26).addScaledVector(up3, 36); } else sun.position.copy(sun.target.position).addScaledVector(dir, 60); sun.target.updateMatrixWorld(); }
    },
    dispose() { U.uCau.value.dispose(); U.uNoise.value.dispose?.(); for (const m of inks.values()) m.dispose(); },
  };
}
