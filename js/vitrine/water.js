// What water there is: the strip of sea in the west, a hand's breadth of it in the dry harbour on the last morning, and a pool that is not there.
import * as THREE from 'three';
import { air } from '../core/toon.js';
import { geo, rng, Batch } from '../world/util.js';
import { lit } from './terrain.js';
import { BASIN, POOL } from './layout.js';

const COMMON = `
  precision highp float; varying vec3 vP; varying float vZ; uniform sampler2D uNoise, uField; uniform vec4 uRect, uAir; uniform vec2 uAirK, uFogNF; uniform float uTime, uDay, uGust, uTide, uLow; uniform vec3 uSunDir, uSunCol, uFogColor, uSea, uSkyTint, uZenith;
  float cut(float x, float e){ return clamp((x - e) / max(fwidth(x) * 1.8, .003) + .5, 0., 1.); }
  vec3 heaven(float up){ vec3 s = mix(uFogColor, uSkyTint, smoothstep(.02, .32, up)); return mix(s, uZenith, smoothstep(.28, .85, up)); }
  vec3 through(vec3 c){ float fog = smoothstep(uFogNF.x, uFogNF.y, vZ); return mix(c, uFogColor, fog); }`;
const VERT = 'varying vec3 vP; varying float vZ; void main(){ vec4 p = modelMatrix * vec4(position, 1.0); vP = p.xyz; vec4 v = viewMatrix * p; vZ = -v.z; gl_Position = projectionMatrix * v; }';
const END = `
  #include <colorspace_fragment>
  gl_FragColor.rgb = mix(gl_FragColor.rgb, uAir.rgb, uAir.a * .6 * (1. - exp(-max(vZ - uAirK.x, 0.) * uAirK.y)) * (1. - smoothstep(uFogNF.x, uFogNF.y, vZ)));`;
const pick = (U, ...more) => { const o = { ...air }; for (const k of ['uNoise', 'uField', 'uRect', 'uFogNF', 'uTime', 'uDay', 'uGust', 'uTide', 'uLow', 'uSunDir', 'uSunCol', 'uFogColor', 'uSea', 'uSkyTint', 'uZenith', ...more]) o[k] = U[k]; return o; };

/** The sea stops here. Milky shallows, slow lines of surf, the sky lying on the far water. */
export function createSea(U) {
  const g = new THREE.PlaneGeometry(860, 1700, 1, 1); g.rotateX(-Math.PI / 2); g.translate(-64 - 430, 0, 0);
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
    transparent: true, uniforms: pick(U), vertexShader: VERT, fragmentShader: `${COMMON}
      float coast(float z){ return -113.5 + 2.2 * sin(z * .052 + .8) + 1.1 * sin(z * .137 + 2.) - 11.5 * exp(-pow((z - 41.) / 8., 2.)) + smoothstep(110., 420., abs(z)) * 60. * sin(z * .008 + 1.); }
      void main(){
        vec2 p = vP.xz, w = vec2(p.x * .86 - p.y * .5, p.y * .86 + p.x * .5) * vec2(1., .32), fuv = (p - uRect.xy) * uRect.zw, edge = abs(fuv - .5); float out_ = smoothstep(.47, .495, max(edge.x, edge.y)); float d = mix(textureLod(uField, fuv, 0.).g, coast(p.y) - p.x, out_) + uTide * 4.2; if (d < -3.) discard;
        float t = uTime; vec4 a = texture2D(uNoise, w * .013 + t * vec2(.0042, .001)), b = texture2D(uNoise, w * .046 + t * vec2(.0075, -.003)), e = texture2D(uNoise, p * .11 + t * vec2(.008, -.006));
        float far = smoothstep(50., 300., vZ), deep = d + (b.r - .5) * 4.;
        vec3 c = mix(${lit(0xb4efd6)}, ${lit(0x63cbbd)}, smoothstep(.3, 5.5, deep)); c = mix(c, ${lit(0x2b9cab)}, smoothstep(5., 18., deep + (a.r - .5) * 8.)); c = mix(c, ${lit(0x1c6f97)}, smoothstep(16., 70., d + (a.g - .5) * 26.));
        float swell = a.r * .45 + b.r * .55; c = mix(c, c * 1.18 + .012, smoothstep(.53, .60, swell) * (1. - far * .5)); c = mix(c, c * .84, smoothstep(.45, .38, swell) * (1. - far * .4));
        float breath = sin(t * .62 + a.g * 9.) * .5 + .5, wob = (b.g - .5) * 2.4 + (e.g - .5) * 1.1, reach = .55 + breath * 1.3 + wob * .35, lace = cut(.44, e.b + (b.g - .5) * .34 + (e.r - .5) * .16);
        float foam = cut(.20 + breath * .18 + (e.g - .5) * .22, d), wash = 1. - smoothstep(reach * .5, reach + .35, d); foam = max(foam, wash * (.20 + .74 * lace)); foam = max(foam, cut(.085, abs(d - reach)) * .8 * cut(e.g, .44));
        float ph = (d + wob) / 6.4 + t * .10, ln = fract(ph), id = floor(ph), keep = texture2D(uNoise, p * .021 + id * .37).g, wd = mix(.15, .045, smoothstep(1., 20., d)), on = smoothstep(mix(.36, .60, smoothstep(2., 22., d)), mix(.42, .65, smoothstep(2., 22., d)), keep) * (1. - smoothstep(18., 24., d)) * step(.6, d);
        foam = max(foam, on * smoothstep(.0, .025, ln) * (1. - smoothstep(wd * .55, wd * .55 + .025, ln))); foam = max(foam, on * smoothstep(wd * .5, wd * .6, ln) * (1. - smoothstep(wd, wd * 2.6, ln)) * lace * .55);
        float caps = smoothstep(.79 - uGust * .035, .80 - uGust * .035, e.g * .55 + b.b * .45) * smoothstep(14., 30., d) * (1. - far); foam = max(foam, caps * .85);
        vec3 v = normalize(cameraPosition - vP), hv = normalize(v + uSunDir); float gl = pow(max(hv.y, 0.), 60.) * .9 + .10 * pow(max(hv.y, 0.), 12.), spark = smoothstep(.58, .60, e.r * .5 + b.g * .5 + gl * .34 - .10);
        float fres = pow(1. - max(v.y, 0.), 4.), tilt = (b.r - .5) * .5 + (a.r - .5) * .4; c = mix(c * uSea, heaven(v.y + tilt * .5), clamp(fres * (.60 + tilt), 0., .85)); c += uSunCol * spark * smoothstep(.1, .55, gl) * (.85 + uLow * .5);
        vec3 fc = ${lit(0xfff6ec)} * mix(uSea, vec3(1.), .30); c = mix(c, fc, foam * .94);
        float al = mix(.26, .95, smoothstep(.0, 7., d)); al = max(al, max(foam, fres * .8)); al *= smoothstep(-3., -1.2, d); gl_FragColor = vec4(through(c), al); ${END}
      }` }));
  m.renderOrder = -2; m.frustumCulled = false; m.matrixAutoUpdate = true; m.name = 'sea'; return m;
}

/** One morning the sea comes back as far as Brack's boat: a sheet thin enough to walk through, with the whole sky in it. */
export function createTide(U) {
  const s = new THREE.Shape(BASIN.map(([x, z]) => new THREE.Vector2(x, -z))), g = new THREE.ShapeGeometry(s); g.rotateX(-Math.PI / 2); g.deleteAttribute('uv'); g.deleteAttribute('normal');
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, side: THREE.DoubleSide, uniforms: pick(U), vertexShader: VERT, fragmentShader: `${COMMON}
      void main(){ vec2 p = vP.xz; float h = textureLod(uField, (p - uRect.xy) * uRect.zw, 0.).r, t = uTime; vec4 a = texture2D(uNoise, p * .045 + t * vec2(.006, .002)), b = texture2D(uNoise, p * .19 - t * vec2(.011, .006)); float dp = vP.y - h + (a.g - .5) * .05 + (b.g - .5) * .03; if (dp < 0.) discard;
        vec3 v = normalize(cameraPosition - vP); vec3 n = normalize(vec3((a.r - .5) * .10 + (b.r - .5) * .07, 1., (a.b - .5) * .10 + (b.g - .5) * .07)); vec3 r = reflect(-v, n), hv = normalize(v + uSunDir); float fres = .18 + .80 * pow(1. - max(dot(v, n), 0.), 2.6);
        vec3 c = mix(${lit(0xcdb6a6)}, ${lit(0x8fd2c4)}, smoothstep(.02, .20, dp)) * uSea; c = mix(c, heaven(max(r.y, 0.)), fres); c += uSunCol * (smoothstep(.55, .60, b.r * .4 + a.g * .3 + pow(max(hv.y, 0.), 70.) * .45) * pow(max(dot(n, hv), 0.), 40.)) * 1.3;
        float ring = fract(dp * 26. - t * .16 + a.r * 2.), rim = smoothstep(.022, .010, dp) + smoothstep(.10, .03, abs(ring - .5)) * smoothstep(.07, .02, dp) * .5; c = mix(c, ${lit(0xfffaf2)}, clamp(rim, 0., 1.) * .85); gl_FragColor = vec4(through(c), clamp(mix(.55, .92, fres) + rim, 0., 1.) * smoothstep(0., .008, dp)); ${END}
      }` }));
  m.renderOrder = -1; m.frustumCulled = false; m.name = 'tide'; m.visible = false; m.userData.level = 1.32; return m;
}

/** Palms, reeds, lilies and water, all of it made of light: it wavers, it has no weight, and at three in the afternoon it is gone. */
export function createMirage(U, y) {
  const group = new THREE.Group(), uK = { value: 0 }, LEVEL = 4.72, r = rng(61); group.name = 'mirage'; const DITHER = 'float weave(){ vec2 nc = mod(floor(gl_FragCoord.xy), 4.), nh = floor(nc * .5); return fract(nc.x * .5 + nc.y * nc.y * .75) + .25 * fract(nh.x * .5 + nh.y * nh.y * .75) + .03; }';
  const pool = new THREE.Mesh(new THREE.CircleGeometry(POOL.r * 0.92, 40).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, uniforms: { ...pick(U, 'uGlow', 'uGlass'), uK }, vertexShader: VERT, fragmentShader: `${COMMON} uniform float uK, uGlow; uniform vec3 uGlass;
      void main(){ vec2 p = vP.xz, o = p - vec2(${POOL.x.toFixed(1)}, ${POOL.z.toFixed(1)}); float h = textureLod(uField, (p - uRect.xy) * uRect.zw, 0.).r, t = uTime; vec4 a = texture2D(uNoise, p * .05 + t * vec2(.004, .003)), b = texture2D(uNoise, vec2(p.x * .08, p.y * .5) + t * vec2(.012, .05)); float dp = vP.y - h + (a.g - .5) * .10; if (dp < 0.) discard;
        vec3 v = normalize(cameraPosition - vP), n = normalize(vec3((a.r - .5) * .06 + (b.r - .5) * .10 * (1.4 - uK), 1., (a.b - .5) * .06)); vec3 q = reflect(-v, n); float fres = .30 + .68 * pow(1. - max(dot(v, n), 0.), 2.2); vec3 c = mix(${lit(0x9fe8d2)}, ${lit(0x2fa3a6)}, smoothstep(.05, .55, dp)); c = mix(c * uSea, heaven(max(q.y, 0.)) * 1.04, fres);
        float rim = smoothstep(.05, .02, dp), lineK = smoothstep(.42, .5, abs(fract(b.r * 5.) - .5)); c = mix(c, vec3(1.), rim * .8 + lineK * .12); float al = uK * (.86 + .14 * fres) * smoothstep(0., .02, dp) * (.80 + .20 * sin(p.y * 7. + t * 3.) * (1.3 - uK)); gl_FragColor = vec4(through(c), al); ${END}
      }` })); pool.position.set(POOL.x, LEVEL, POOL.z); pool.renderOrder = -1; pool.name = 'mirage_pool'; group.add(pool);
  const B = new Batch({ cell: Infinity }), O = { ink: false, ao: 0.25 }, frond = new THREE.BufferGeometry(); { const P = [], n = 6; for (let i = 0; i < n; i++) { const at = (t) => [0, 0.55 * t - 1.25 * t * t, 2.5 * t], w = (t) => 0.30 * Math.sin(Math.PI * Math.min(1, t * 0.92 + 0.08)) ** 0.7, a = i / n, b = (i + 1) / n, A = at(a), C = at(b); for (const s of [-1, 1]) { const q = [[0, A[1], A[2]], [s * w(a), A[1] - 0.16 * w(a) * 3, A[2] - 0.1], [s * w(b), C[1] - 0.16 * w(b) * 3, C[2] - 0.1], [0, C[1], C[2]]]; for (const k of s > 0 ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3]) P.push(...q[k]); } } frond.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); frond.computeVertexNormals(); }
  const palm = (x, z, h, lean, a) => { const f = B.frame(x, y(x, z) - 0.1, z, a); let p = [0, 0, 0]; const n = 6; for (let i = 1; i <= n; i++) { const t = i / n, q = [lean * t * t, h * t, 0]; f.beam(i % 2 ? 0xb08a62 : 0xa07a58, ...p, ...q, 0.24 - 0.09 * t, { round: true, ...O }); p = q; } for (let i = 0; i < 9; i++) f.add(frond, i % 2 ? 0x57a878 : 0x7cc08a, ...p, 0, i * 0.698 + r() * 0.3, 0, 1, 1, 0.8 + r() * 0.35, { ink: false, ao: 0 }); for (let i = 0; i < 4; i++) f.ball(0xe8a24a, 0.13, 0.17, 0.13, p[0] + Math.cos(i * 1.6) * 0.22, p[1] - 0.24, Math.sin(i * 1.6) * 0.22, { ...O, d: 0 }); };
  const { x, z } = POOL; palm(x - 6.4, z - 1.6, 5.6, 1.5, 0.3); palm(x - 5.2, z + 3.4, 4.3, 1.1, -0.7); palm(x + 5.6, z - 4.2, 6.2, 1.7, 3.6); palm(x + 7, z + 1.8, 4.8, 1.2, 2.7); palm(x - 1.4, z + 7.2, 5.2, -1.2, 1.7);
  for (let i = 0; i < 70; i++) { const a = r() * 6.283, q = 5.2 + r() * 1.9, px = x + Math.cos(a) * q, pz = z + Math.sin(a) * q; if (Math.sin(a) < -0.86) continue; const f = B.frame(px, y(px, pz), pz, r() * 6), h = 0.8 + r() * 0.9; f.beam(0x6fb482, 0, 0, 0, (r() - 0.5) * 0.4, h, 0, 0.045, O); if (i % 3 === 0) f.beam(0x8a5a44, 0, h - 0.05, 0, 0, h + 0.26, 0, 0.09, { round: true, ...O }); }
  for (let i = 0; i < 9; i++) { const a = i * 0.72 + r(), q = 2.6 + r() * 2.2, f = B.frame(x + Math.cos(a) * q, LEVEL + 0.02, z + Math.sin(a) * q, a); f.cyl(0x5fae7e, 0.34, 0.02, 0, 0, 0, 0, 0, 0, { n: 8, ...O }); if (i % 2) for (let k = 0; k < 5; k++) f.add(geo.octa(), k % 2 ? 0xffc2d0 : 0xfff0f2, Math.cos(k * 1.26) * 0.1, 0.09, Math.sin(k * 1.26) * 0.1, 0.5, k * 1.26, 0, 0.07, 0.13, 0.05, O); }
  const mat = new THREE.ShaderMaterial({ vertexColors: true, side: THREE.DoubleSide, uniforms: { ...pick(U), uK }, vertexShader: 'varying vec3 vP, vN, vC; varying float vZ; uniform float uTime, uK; void main(){ vec3 q = position; vC = color.rgb; vN = normal; float up = q.y - 4.; q.x += sin(up * 5. + uTime * 3.4) * (.02 + .16 * (1. - uK)) + sin(uTime * 1.1 + q.z) * .02 * up; vP = q; vec4 v = modelViewMatrix * vec4(q, 1.); vZ = -v.z; gl_Position = projectionMatrix * v; }',
    fragmentShader: `${COMMON.replace('varying vec3 vP;', 'varying vec3 vP, vN, vC;')} uniform float uK; ${DITHER} void main(){ float band = .5 + .5 * sin(vP.y * 9. + uTime * 4.); if (weave() > uK * (1.02 - .30 * band * (1.25 - uK))) discard; vec3 n = normalize(vN); if (!gl_FrontFacing) n = -n; float s = smoothstep(-.05, .08, dot(n, uSunDir)); vec3 c = vC * (mix(uSkyTint, uFogColor, .4) * .62 + uSunCol * s * .80); c = mix(c, heaven(.25), .16 + .10 * band); gl_FragColor = vec4(through(c), 1.); ${END} }` });
  for (const c of B.build(mat, { ink: 0, cast: false, receive: false })) { c.mesh.name = 'mirage_palms'; c.mesh.frustumCulled = true; group.add(c.mesh); }
  group.visible = false; return { group, set(k) { uK.value = k; group.visible = k > 0.01; }, get k() { return uK.value; } };
}
