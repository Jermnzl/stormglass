// The water of Tapersea: the sea (canals, Sound, lagoon) and the fen, which goes up and down. Dark, slow, full of light: the sky, the houses along the bank as dark shapes with lit windows in them, and under every real lamp and window
// a long streak that always runs toward you. The houses are felt out in a small map of how high everything stands (tops), so it costs a few lookups and no second picture.
import * as THREE from 'three';
import { air } from '../core/toon.js';
import { rng } from '../world/util.js';
import { lit, RINGS_GLSL } from './terrain.js';
import { DYKE, WATER, waterAt, offCity, MARSHLIGHTS } from './layout.js';

const TOP = { x0: -124, z0: -98, w: 250, h: 196, most: 40 };
/** How high everything solid stands, one byte a metre. */
function topsMap(solids, terrain) {
  const { x0, z0, w, h, most } = TOP, px = new Uint8Array(w * h); const put = (i, y) => { const v = Math.min(255, y / most * 255); if (v > px[i]) px[i] = v; };
  for (const c of solids) { const top = Math.max(c.y1, c.y1b) + (c.roof || 0) * 0.6; if (c.ghost || top < 2.9 || top > 60 || c.y0 > 14 || !c.on) continue; const r = c.box ? Math.hypot(c.hx, c.hz) : c.r; for (let j = Math.max(0, Math.floor(c.z - r - z0)); j <= Math.min(h - 1, c.z + r - z0); j++) for (let i = Math.max(0, Math.floor(c.x - r - x0)); i <= Math.min(w - 1, c.x + r - x0); i++) { const dx = x0 + i + 0.5 - c.x, dz = z0 + j + 0.5 - c.z; if (c.box ? Math.abs(dx * c.c - dz * c.s) < c.hx + 0.3 && Math.abs(dx * c.s + dz * c.c) < c.hz + 0.3 : dx * dx + dz * dz < c.r * c.r) put(j * w + i, top); } }
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const y = terrain(x0 + i + 0.5, z0 + j + 0.5); if (y > 3) put(j * w + i, y); }
  const t = new THREE.DataTexture(px, w, h, THREE.RedFormat); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
}

export function createWater(G, U, solids, terrain) {
  const group = new THREE.Group(), uTops = { value: topsMap(solids, terrain) }; group.name = 'water';
  const mat = new THREE.ShaderMaterial({
    uniforms: { ...air, uTops, uTopRect: { value: new THREE.Vector4(TOP.x0, TOP.z0, 1 / TOP.w, 1 / TOP.h) }, ...Object.fromEntries(['uNoise', 'uField', 'uRect', 'uTime', 'uDay', 'uGust', 'uRain', 'uLight', 'uAwake', 'uFogColor', 'uFogNF', 'uSkyTint', 'uZenith', 'uSunDir', 'uSunCol', 'uSea'].map((k) => [k, U[k]])) },
    vertexShader: 'varying vec3 vP; varying float vZ; void main(){ vec4 p = modelMatrix * vec4(position, 1.); vP = p.xyz; vec4 v = viewMatrix * p; vZ = -v.z; gl_Position = projectionMatrix * v; }',
    fragmentShader: `
      precision highp float; varying vec3 vP; varying float vZ; uniform sampler2D uNoise, uField, uTops; uniform vec4 uRect, uTopRect, uAir; uniform vec2 uAirK, uFogNF; uniform float uTime, uDay, uGust, uRain, uLight, uAwake; uniform vec3 uFogColor, uSkyTint, uZenith, uSunDir, uSunCol, uSea; ${RINGS_GLSL}
      float rnd(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      void main(){
        vec2 p = vP.xz; float t = uTime, fen = step(p.y, ${DYKE.z.toFixed(1)}), vd = length(cameraPosition - vP), near = 1. - smoothstep(30., 110., vd); float h = textureLod(uField, clamp((p - uRect.xy) * uRect.zw, 0., 1.), 0.).r, dp = vP.y - h;
        vec4 a = texture2D(uNoise, p * vec2(.045, .070) + t * vec2(.010, .004)), b = texture2D(uNoise, p * vec2(.16, .24) - t * vec2(.017, .012)); vec3 rg = vd < 34. ? rings(p, t, uRain) * (1. - smoothstep(14., 34., vd)) : vec3(0.);
        float chop = mix(.075, .13, uRain) * (.7 + .3 * uGust) * mix(1., .75, fen) * mix(1., .28, smoothstep(30., 130., vd)); /* far waves lie flat: seen from a roof, the same few of them stood there in rows */ vec3 V = (cameraPosition - vP) / vd, n = normalize(vec3((a.r - .5) * chop * 1.4 + (b.r - .5) * chop + rg.x * .22, 1., (a.g - .5) * chop * 1.4 + (b.g - .5) * chop + rg.y * .22)), R = reflect(-V, n); R.y = abs(R.y);
        float F = .16 + .84 * pow(1. - max(dot(V, n), 0.), 2.4);
        vec3 sky = mix(mix(uFogColor, uSkyTint, smoothstep(.0, .30, R.y)), uZenith, smoothstep(.25, .85, R.y));
        // the bank opposite: walk along the reflected ray over the map of heights
        float L = length(R.xz), rise = R.y / max(L, 1e-3), far = clamp(vd * .02, .8, 2.2), hit = 0., at = 0., s = far; vec2 dir = R.xz / max(L, 1e-3);
        for (int i = 0; i < 9; i++) { vec2 q = p + dir * s; float top = texture2D(uTops, (q - uTopRect.xy) * uTopRect.zw).r * ${TOP.most.toFixed(1)}, k = smoothstep(-.3, 1.3, top - vP.y - rise * s) * step(2., top); if (k > hit) { hit = k; at = s; if (k > .97) break; } s *= 1.42; s += .5; }
        if (hit > .01) { vec2 q = p + dir * at; float y = vP.y + rise * at, u = (abs(dir.x) > abs(dir.y) ? q.y : q.x) * .52 + (b.r - .5) * .5; vec2 id = vec2(floor(u), floor(y * .36)), fr = vec2(fract(u), fract(y * .36)); float r = rnd(id + floor(q * .07)), on = step(.50, r) * step(4., y) * step(y, 17.) * smoothstep(.18, .30, fr.x) * smoothstep(.82, .70, fr.x) * smoothstep(.16, .30, fr.y) * smoothstep(.80, .68, fr.y) * step(-8., q.y) * step(q.x, 50.);
          vec3 wall = mix(uFogColor, vec3(.050, .036, .085), .74) * (.7 + .5 * uDay) + vec3(1., .42, .30) * uLight * .014 * smoothstep(12., 2., y); wall = mix(wall, mix(vec3(1., .52, .18), vec3(1., .70, .34), fract(r * 7.)) * (.40 + .50 * uLight) * uAwake, on * .58 * uAwake * smoothstep(60., 24., vd)); sky = mix(sky, wall, hit); }
        vec3 deep = mix(${lit(0x1a2238)}, ${lit(0x1c2428)}, fen) * (.55 + .65 * uDay), body = mix(deep, ${lit(0x4a4634)} * (.40 + .65 * uDay), fen * smoothstep(.75, .06, dp)) + uSunCol * .012; body += vec3(.7, .35, .8) * uLight * .008 * (1. - fen);
        vec3 c = mix(body, sky, F * mix(1., .55 + .45 * smoothstep(.0, .25, dp), fen)); c += (sky * .55 + .05) * rg.z * .45; float gl = pow(max(dot(R, uSunDir), 0.), 40.); c += uSunCol * smoothstep(.35, .7, gl + (b.b - .5) * .5) * .35 * near;
        c *= 1. - .16 * smoothstep(.56, .66, a.b) * near;                                                       // cat's paws: darker where the wind touches
        if (fen > .5) { float e = dp + (b.g - .5) * .10; c = mix(c, mix(uFogColor, vec3(1.), .25) * (.5 + .5 * uDay), smoothstep(.05, .02, abs(e - .045)) * .40 * near); }      // a thin bright rim where it meets the mud
        c = mix(c, uFogColor, smoothstep(uFogNF.x, uFogNF.y, vZ)); gl_FragColor = vec4(c, 1.);
        #include <colorspace_fragment>
        gl_FragColor.rgb = mix(gl_FragColor.rgb, uAir.rgb, uAir.a * .6 * (1. - exp(-max(vZ - uAirK.x, 0.) * uAirK.y)) * (1. - smoothstep(uFogNF.x, uFogNF.y, vZ)));
      }` });
  const sheet = (name, z0, z1) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1080, z1 - z0).rotateX(-Math.PI / 2), mat); m.position.z = (z0 + z1) / 2; m.name = name; m.frustumCulled = false; m.renderOrder = 4; group.add(m); return m; };      // after everything solid: most of it lies hidden under the streets
  const sea = sheet('sea', DYKE.z, 540), fen = sheet('fen', -540, DYKE.z); fen.position.y = WATER.low;

  /** They are screened over the picture, so that a hundred windows never burn the canal white.
   *  Streaks: one long soft quad for each light, lying on the water (or on wet paving) where its reflection falls, always pointing at the lens. */
  let streaks = null;
  function shine(lights) { // [{ p: Vector3, c: colour, s: size, wide }]
    const r = rng(5), A = [], B = [], C = [], col = new THREE.Color(), dry = (x, z) => offCity(x, z) < -0.3;
    for (const l of lights) { const { x, y, z } = l.p, city = z > DYKE.z && dry(x, z), low = city ? 2.04 : null; let wet = 1e9; if (city) for (let k = 0; k < 8; k++) { const a = k * 0.785; for (const q of [3, 6, 9, 13]) if (!dry(x + Math.cos(a) * q, z + Math.sin(a) * q)) { wet = Math.min(wet, q); break; } }
      const push = (plane, k) => { if (y - plane < 0.4) return; col.set(l.c); A.push(x, y, z, plane); B.push(l.s, r() * 10, k, l.fen ? 1 : 0); C.push(col.r, col.g, col.b); };
      if (city) { if (y < 8.5 && l.s > 0.3) push(low, 0.34); if (wet < 10) push(0.03, 1); } else push(z < DYKE.z ? -99 : 0.03, 1); }
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('aA', new THREE.InstancedBufferAttribute(new Float32Array(A), 4)); g.setAttribute('aB', new THREE.InstancedBufferAttribute(new Float32Array(B), 4)); g.setAttribute('aC', new THREE.InstancedBufferAttribute(new Float32Array(C), 3)); g.instanceCount = B.length / 4;
    streaks = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneMinusDstColorFactor, blendDst: THREE.OneFactor, side: THREE.DoubleSide, uniforms: { uTime: U.uTime, uLight: U.uLight, uAwake: U.uAwake, uRain: U.uRain, uWet: U.uWet, uFogNF: U.uFogNF, uFen: U.uFen, uNight: U.uNight },
      vertexShader: `attribute vec4 aA, aB; attribute vec3 aC; varying vec2 vQ; varying vec3 vC; varying float vS; uniform float uFen, uLight, uAwake, uWet, uNight; uniform vec2 uFogNF; void main(){
        float plane = aA.w < -50. ? uFen + .03 : aA.w, h = aA.y - plane, H = cameraPosition.y - plane; vec2 to = cameraPosition.xz - aA.xz; float d = length(to); to /= max(d, .01); float at = d * h / (h + max(H, .2)), len = (.35 + h * .55 + d * .10) * mix(.55, 1., aB.z), near = max(at - len * .62, .2), far = at + len; far = min(far, d - 1.2);
        vec2 q = aA.xz + to * mix(near, far, position.y), side = vec2(-to.y, to.x); float w = (.09 + aB.x * .26) * (.8 + d * .012); q += side * position.x * w; vQ = vec2(position.x, position.y); vS = aB.y; float show = mix(uLight * uAwake, uNight, aB.w) * step(.3, H) * step(near + .3, far) * (1. - smoothstep(50., 95., d)) * mix(uWet, 1., step(.9, aB.z)) * aB.z;
        vC = aC * show; vec4 v = viewMatrix * vec4(q.x, plane, q.y, 1.); vC *= 1. - smoothstep(uFogNF.x, uFogNF.y, -v.z); gl_Position = show < .01 ? vec4(2., 2., 2., 1.) : projectionMatrix * v; }`,
      fragmentShader: `varying vec2 vQ; varying vec3 vC; varying float vS; uniform float uTime, uRain; void main(){ float y = vQ.y, wob = sin(y * 21. + uTime * 1.9 + vS * 9.) * .20 + sin(y * 47. - uTime * 2.9 + vS * 5.) * (.08 + .10 * uRain), x = abs(vQ.x + wob * (.3 + y)); float a = smoothstep(1., .0, x) * smoothstep(0., .22, y) * smoothstep(1., .35, y), br = .80 + .20 * sin(y * 34. - uTime * 2.2 + vS * 13. + vQ.x * 2.); gl_FragColor = vec4(pow(vC, vec3(.4545)) * a * br * .46, 1.); }` }));
    streaks.frustumCulled = false; streaks.renderOrder = 6; streaks.name = 'streaks'; group.add(streaks); return streaks;
  }
  return { group, sea, fen, shine, marsh: MARSHLIGHTS, setLevel(y) { fen.position.y = y; }, setQuality(q) { if (streaks) streaks.visible = q !== 'low'; }, update() { sea.position.y = Math.sin(U.uTime.value * 0.5) * 0.04; }, dispose() { uTops.value.dispose(); } };
}
void waterAt;
