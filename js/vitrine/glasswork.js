// Glass, water and light: the few materials that are the builders' own, and the batches they are baked with.
import * as THREE from 'three';
import { Batch, patch, thin, clamp, lerp } from '../world/util.js';
import { Halves, seeThrough } from './kit.js';
import { toon, addOutline, outlineMaterial, mergeColored, xf } from '../core/toon.js';

/** Gives the kit the batches only the builders use. Safe to call again. */
export function own(kit) {
  if (kit.stain) return kit; kit.stain = new Halves({ cell: 46, sieved: true }); kit.inlay = new Halves({ cell: 46 }); kit.melt = new Batch({ cell: 46 }); kit.sheet = new Batch({ cell: Infinity }); kit.shade = new Batch({ cell: Infinity, sway: true }); kit.bells = []; kit.night = { value: 0 };
  kit.tickers.push((dt, t, dark) => { kit.night.value = clamp(dark * 1.6 - 0.25); }); return kit;
}

/** Coloured panes. By day they are deep, with a slant of sky sliding over them as you pass; by night somebody has lit a lamp behind them. */
export function stainMaterial(kit) {
  return patch(seeThrough(new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }), kit.U), 'stain', (s) => {
    s.uniforms.uNight = kit.night; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vP; uniform float uNight;').replace('#include <color_fragment>', `#include <color_fragment>
      { vec3 v = normalize(cameraPosition - vP); float g = fract((vP.x + vP.z) * .9 + vP.y * .55 + dot(v, vec3(1.3, .6, 1.3))), slant = smoothstep(.0, .03, g) * smoothstep(.20, .17, g) + .55 * smoothstep(.27, .29, g) * smoothstep(.36, .34, g);
        vec3 q = diffuseColor.rgb, day = q * q * .55 + q * .20 + slant * (.16 + q * .22), lit = q * 1.12 + .10 * vec3(1., .72, .38); diffuseColor.rgb = mix(day, lit, uNight); }`);
  });
}
const stainLook = (x, y, z, nx, ny, nz, e) => { const vx = e.eye[0] - x, vy = e.eye[1] - y, vz = e.eye[2] - z, l = Math.hypot(vx, vy, vz), a = (x + z) * 0.9 + y * 0.55 + (vx * 1.3 + vy * 0.6 + vz * 1.3) / l, g = a - Math.floor(a), k = g < 0.2 ? 1 : g > 0.27 && g < 0.36 ? 0.55 : 0, n = clamp(e.dark * 1.6 - 0.25); return e.c.map((q, i) => lerp(q * q * 0.55 + q * 0.2 + k * (0.16 + q * 0.22), q * 1.12 + 0.1 * [1, 0.72, 0.38][i], n)); };

/** Shade sails. When one comes between the lens and you it opens, so that you never lose yourself under it. */
export function shadeMaterial(kit) {
  return patch(toon(0xffffff, { vertexColors: true, rim: 0.3, side: THREE.DoubleSide }), 'shade', (s) => {
    Object.assign(s.uniforms, { uTime: kit.U.uTime, uGust: kit.U.uGust, uPlayer: kit.U.uPlayer });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aSway; uniform float uTime, uGust; varying vec3 vP;').replace('#include <begin_vertex>', 'vec3 transformed = position; { float ph = uTime * 1.5 + position.x * .5 + position.z * .4; transformed.y += aSway * (.16 * sin(ph) + .09 * sin(ph * 2.3 + 1.)) * (.6 + .4 * uGust); } vP = transformed;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vP; uniform vec3 uPlayer;'); thin(s);
    s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', `{ vec3 a = uPlayer + vec3(0., 1.1, 0.), d = cameraPosition - a; float t = clamp(dot(vP - a, d) / dot(d, d), 0., 1.), r = length(vP - a - d * t), k = step(.02, t) * smoothstep(2.6, 1.5, r); vec2 nc = mod(floor(gl_FragCoord.xy), 4.), nh = floor(nc * .5); if (k > fract(nc.x * .5 + nc.y * nc.y * .75) + .25 * fract(nh.x * .5 + nh.y * nh.y * .75) + .03) discard; }
      #include <color_fragment>`);
  });
}

/** Wind-bells: every bell in town in one draw call. Each hangs from its crown and swings by itself; the paper tail under it swings further. */
function bells(kit) {
  const L = kit.bells, n = L.length; if (!n) return; const V = (a) => a.map(([x, y]) => new THREE.Vector2(x, y));
  const g = mergeColored([{ geo: new THREE.LatheGeometry(V([[0.3, -0.5], [0.42, -0.52], [0.36, -0.42], [0.29, -0.2], [0.2, -0.06], [0, 0]]), 7), color: 0xffffff }, { geo: new THREE.LatheGeometry(V([[0, -0.12], [0.38, -0.51]]), 7), color: 0x5a4630 }, { geo: new THREE.CylinderGeometry(0.035, 0.035, 0.16, 4, 1, true), color: 0x8a7a60, matrix: xf(0, 0.06, 0) }, { geo: new THREE.OctahedronGeometry(0.08), color: 0x4a3a2c, matrix: xf(0, -0.5, 0) }, { geo: new THREE.BoxGeometry(0.02, 0.5, 0.02), color: 0x4a3a2c, matrix: xf(0, -0.75, 0) }, { geo: new THREE.BoxGeometry(0.3, 0.42, 0.02), color: 0xf1e6cf, matrix: xf(0, -1.16, 0) }]);
  const swing = (s) => { s.uniforms.uTime = kit.U.uTime; s.uniforms.uGust = kit.U.uGust; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime, uGust;').replace('#include <begin_vertex>', `#include <begin_vertex>
      { vec3 o = vec3(instanceMatrix[3]); float w = 2.1 / sqrt(length(instanceMatrix[0].xyz) + .25), a = (sin(uTime * w + o.x * 1.7 + o.z) * .10 + sin(uTime * w * .43 + o.z * 2.1) * .05) * uGust * (1. + smoothstep(-.52, -1.2, position.y) * 1.6), c = cos(a), q = sin(a); transformed.xy = mat2(c, q, -q, c) * transformed.xy; }`); };
  const mt = patch(toon(0xffffff, { vertexColors: true, rim: 1 }), 'bells', (s) => { swing(s); thin(s, true); }), m = new THREE.InstancedMesh(g, mt, n), M = new THREE.Matrix4(), E = new THREE.Euler(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), tint = [BRASS, 0xc08a38, 0x7fb0a0, 0xe0b055, 0xb5654a].map((c) => new THREE.Color(c));
  L.forEach(([p, s, ry = 0, c], i) => { M.compose(p, Q.setFromEuler(E.set(0, ry, 0)), S.setScalar(s)); m.setMatrixAt(i, M); m.setColorAt(i, c === undefined ? tint[i % 5] : new THREE.Color(c)); }); m.name = 'windbells'; /* too small and too many to throw shade */ m.computeBoundingSphere(); addOutline(m); const ink = m.children[0], base = ink.material, k0 = base.customProgramCacheKey; ink.material = base.clone(); ink.material.onBeforeCompile = (s, r) => { base.onBeforeCompile(s, r); swing(s); thin(s, true, 1.6); }; ink.material.customProgramCacheKey = () => k0.call(base) + '-bells'; ink.boundingSphere = m.boundingSphere; kit.group.add(m);
  // nearest first, and no more of them than can be made out from here: a bell a hand high is gone at forty metres, the big one over the yard is not
  const at0 = m.instanceMatrix.array.slice(), tint0 = m.instanceColor.array.slice(), sizes = L.map((q) => q[1]), reach = new Float32Array(n), order = L.map((_, i) => i), was = new THREE.Vector3(1e9, 0, 0);
  const muster = (eye) => { was.copy(eye); for (let i = 0; i < n; i++) reach[i] = eye.distanceTo(L[i][0]) / Math.max(0.2, sizes[i]); order.sort((a, b) => reach[a] - reach[b]); let k = 0; for (const i of order) { if (reach[i] > 52) break; for (let q = 0; q < 16; q++) m.instanceMatrix.array[k * 16 + q] = at0[i * 16 + q]; for (let q = 0; q < 3; q++) m.instanceColor.array[k * 3 + q] = tint0[i * 3 + q]; k++; } m.count = ink.count = k; m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = true; };
  kit.tickers.push((dt, t, dark, p, cam) => { const d = Math.hypot(cam.position.x + 72, cam.position.z + 6); if (d < 95 && cam.position.distanceToSquared(was) > 9) muster(cam.position); m.visible = d < 95 && m.count > 0; ink.visible = d < 50 && kit.G.quality === 'high'; });
}
const BRASS = 0xd8a03c;

/** Deep water in a round well: one flat disc, and under it a shaft that is not there. The shader follows your line of sight down through the surface to the stones, the stair that winds round them, and the blue. */
export function wellMaterial(kit, R, deep) {
  const U = kit.U; return new THREE.ShaderMaterial({ uniforms: { uTime: U.uTime, uDay: U.uDay, uSkyTint: U.uSkyTint, uSunDir: U.uSunDir, uNoise: U.uNoise, uC: { value: new THREE.Vector4() } },
    vertexShader: 'varying vec3 vP; varying vec2 vQ; void main(){ vQ = position.xz; vec4 p = modelMatrix * vec4(position, 1.); vP = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }',
    fragmentShader: `varying vec3 vP; varying vec2 vQ; uniform float uTime, uDay; uniform vec3 uSkyTint, uSunDir; uniform sampler2D uNoise; const float R = ${R.toFixed(2)}, H = ${deep.toFixed(2)};
      void main(){
        float l = length(vQ), drip = fract(uTime * .083), ring = sin((l - drip * 9.) * 9.) * smoothstep(1.1, .0, abs(l - drip * 9.)) * (1. - drip) * step(drip, .5); vec2 rip = (texture2D(uNoise, vQ * .11 + uTime * vec2(.010, .013)).rg - .5) * .20 + normalize(vQ + 1e-4) * ring * .10;
        vec3 v = normalize(vP - cameraPosition), d = refract(v, normalize(vec3(rip.x, 1., rip.y)), .752); vec2 p = vQ, q = d.xz; float a = dot(q, q) + 1e-5, b = dot(p, q), t = (-b + sqrt(max(b * b - a * (dot(p, p) - R * R), 0.))) / a, tf = H / max(-d.y, .02); bool bed = tf < t; t = min(t, tf); vec3 w = vec3(p.x + q.x * t, d.y * t, p.y + q.y * t);
        float an = atan(w.z, w.x) * .15915494, y = -w.y, row = floor(y * 1.7), k = fract(an * 14. + mod(row, 2.) * .5), stone = .82 + .30 * fract(sin(row * 12.7 + floor(an * 14. + mod(row, 2.) * .5) * 78.2) * 43758.5); stone *= 1. - .35 * step(abs(k - .5), .5) * smoothstep(.44, .49, abs(k - .5)) - .35 * smoothstep(.42, .49, abs(fract(y * 1.7) - .5));
        float st = fract(an - y * .26), tread = fract(y * 2.6); vec3 c = vec3(.20, .42, .52) * stone; c = mix(c, vec3(.46, .72, .74) * (.75 + .5 * tread), step(st, .10) * step(.3, y)); c *= 1. - .55 * smoothstep(.10, .105, st) * smoothstep(.24, .12, st);
        float web = abs(texture2D(uNoise, vec2(an * 3., y * .22) + uTime * .012).b * .5 + texture2D(uNoise, vec2(an * 5., y * .3) - uTime * .010).b * .5 - .5); c += vec3(.10, .26, .26) * smoothstep(.05, .0, web) * smoothstep(3.6, .2, y) * uDay; if (bed) c = vec3(.05, .16, .30);
        float path = t; c = mix(vec3(.004, .048, .165), c, exp(-path * .60)); c += vec3(.0, .07, .14) * exp(-path * .30) * .6;
        float fres = .02 + .44 * pow(1. - max(-v.y, 0.), 5.); vec3 rf = reflect(v, normalize(vec3(rip.x * 1.6, 1., rip.y * 1.6))); c *= .34 + .66 * uDay; c = mix(c, uSkyTint * (.55 + .5 * uDay), fres); c += (.55 + .45 * uDay) * vec3(1., .97, .85) * smoothstep(.985, .992, dot(rf, uSunDir)); c = mix(c, vec3(.72, .95, .93) * (.35 + .65 * uDay), smoothstep(R - .10, R - .05, l + rip.x * .6) * .65);
        gl_FragColor = vec4(c, 1.);
        #include <colorspace_fragment>
      }` });
}
export const wellLook = (cx, cy, cz, R, H) => (x, y, z, nx, ny, nz, e) => { let vx = x - e.eye[0], vy = y - e.eye[1], vz = z - e.eye[2]; const l = Math.hypot(vx, vy, vz); vx /= l; vy /= l; vz /= l; const k = 0.752, c1 = -vy, kk = 1 - k * k * (1 - c1 * c1), dx = vx * k, dz = vz * k, dy = -Math.sqrt(Math.max(0, kk)), px = x - cx, pz = z - cz, a = dx * dx + dz * dz + 1e-5, b = px * dx + pz * dz, t = Math.min((-b + Math.sqrt(Math.max(0, b * b - a * (px * px + pz * pz - R * R)))) / a, H / Math.max(-dy, 0.02)), wx = px + dx * t, wy = -dy * t, wz = pz + dz * t, an = Math.atan2(wz, wx) * 0.15915, fr = (q) => q - Math.floor(q), row = Math.floor(wy * 1.7), s = 0.82 + 0.3 * fr(Math.sin(row * 12.7 + Math.floor(an * 14 + (row & 1) * 0.5) * 78.2) * 43758.5), st = fr(an - wy * 0.26); let c = st < 0.1 && wy > 0.3 ? [0.46, 0.72, 0.74].map((q) => q * (0.75 + 0.5 * fr(wy * 2.6))) : [0.2 * s, 0.42 * s, 0.52 * s]; const f = Math.exp(-t * 0.6), day = 1 - e.dark; c = c.map((q, i) => (lerp([0.004, 0.048, 0.165][i], q, f) + [0, 0.07, 0.14][i] * Math.exp(-t * 0.3) * 0.6) * (0.34 + 0.66 * day)); const fres = 0.02 + 0.44 * Math.pow(1 - Math.max(-vy, 0), 5); return c.map((q, i) => lerp(q, [0.2, 0.55, 0.75][i] * (0.55 + 0.5 * day), fres)); };

/** Glass that ran and set again: thick, lit from inside itself, bright along its edges. For lumps, tongues and drips baked into kit.melt. */
export function meltMaterial(kit) {
  return patch(toon(0xffffff, { vertexColors: true, rim: 1.5 }), 'melt', (s) => {
    Object.assign(s.uniforms, { uDay: kit.U.uDay, uSkyTint: kit.U.uSkyTint, uTime: kit.U.uTime, uNoise: kit.U.uNoise }); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP, vNw;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP = position; vNw = normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vP, vNw; uniform float uDay, uTime; uniform vec3 uSkyTint; uniform sampler2D uNoise;').replace('#include <color_fragment>', `#include <color_fragment>
      { vec3 v = normalize(cameraPosition - vP), n = normalize(vNw); float f = pow(1. - max(dot(v, n), 0.), 2.2), band = texture2D(uNoise, vec2(vP.y * .22 + vP.x * .05, vP.z * .06)).r; vec3 q = diffuseColor.rgb; q *= .72 + .50 * smoothstep(.42, .56, band); float g = smoothstep(.93, .97, dot(reflect(-v, n), normalize(vec3(.35, .8, .3)))); diffuseColor.rgb = q; totalEmissiveRadiance += q * (.10 + .16 * uDay + .26 * f) + uSkyTint * f * (.12 + .30 * uDay) + vec3(.9, 1., .96) * g * (.25 + .6 * uDay); }`);
  });
}
const meltLook = (x, y, z, nx, ny, nz, e) => { const vx = e.eye[0] - x, vy = e.eye[1] - y, vz = e.eye[2] - z, l = Math.hypot(vx, vy, vz), d = Math.max(0, (vx * nx + vy * ny + vz * nz) / l), f = Math.pow(1 - d, 2.2), day = 1 - e.dark, r = (2 * d * ny - vy / l) * 0.8 + (2 * d * nx - vx / l) * 0.35 + (2 * d * nz - vz / l) * 0.3, g = clamp((r / 0.925 - 0.93) / 0.04), hw = 0.42 + 0.3 * ny + 0.4 * Math.max(0, nx * e.sun.x + ny * e.sun.y + nz * e.sun.z) * day; return e.c.map((q, i) => q * (0.22 + hw * (0.3 + 0.7 * day)) + q * (0.1 + 0.16 * day + 0.26 * f) + [0.2, 0.55, 0.75][i] * f * (0.12 + 0.3 * day) + g * (0.25 + 0.6 * day)); };
/** Thin panes you can see through. */
export function sheetMaterial(kit) {
  return new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexColors: true, uniforms: { uDay: kit.U.uDay, uSkyTint: kit.U.uSkyTint, uFogColor: kit.U.uFogColor, uFogNF: kit.U.uFogNF }, vertexShader: 'varying vec3 vP, vN, vC; varying float vZ; void main(){ vP = position; vN = normal; vC = color.rgb; vec4 p = viewMatrix * vec4(position, 1.); vZ = -p.z; gl_Position = projectionMatrix * p; }',
    fragmentShader: `varying vec3 vP, vN, vC; varying float vZ; uniform float uDay; uniform vec3 uSkyTint, uFogColor; uniform vec2 uFogNF; void main(){ vec3 v = normalize(cameraPosition - vP), n = normalize(vN); float f = pow(1. - abs(dot(v, n)), 2.), g = fract((vP.x - vP.z) * .5 + vP.y * .35 + dot(v, vec3(1.1, .4, -1.1))), s = smoothstep(.0, .03, g) * smoothstep(.16, .13, g) + .6 * smoothstep(.22, .24, g) * smoothstep(.30, .28, g); vec3 c = mix(vC * (.35 + .65 * uDay), uSkyTint * (.6 + .5 * uDay), f * .7) + s * (.12 + .30 * uDay); gl_FragColor = vec4(mix(c, uFogColor, smoothstep(uFogNF.x, uFogNF.y, vZ)), min(.92, .30 + .5 * f + .35 * s));
      #include <colorspace_fragment>
    }` });
}
const sheetLook = (x, y, z, nx, ny, nz, e) => { const vx = e.eye[0] - x, vy = e.eye[1] - y, vz = e.eye[2] - z, l = Math.hypot(vx, vy, vz), day = 1 - e.dark, f = Math.pow(1 - Math.abs((vx * nx + vy * ny + vz * nz) / l), 2), a = (x - z) * 0.5 + y * 0.35 + (vx * 1.1 + vy * 0.4 - vz * 1.1) / l, g = a - Math.floor(a), s = g < 0.16 ? 1 : g > 0.22 && g < 0.3 ? 0.6 : 0; return [...e.c.map((q, i) => lerp(q * (0.35 + 0.65 * day), [0.2, 0.55, 0.75][i] * (0.6 + 0.5 * day), f * 0.7) + s * (0.12 + 0.3 * day)), Math.min(0.92, 0.3 + 0.5 * f + 0.35 * s)]; };

/** Everything of the builders' own that is static, baked once at the end. */
export function bake(kit) {
  bells(kit); for (const c of kit.stain.build(stainMaterial(kit), { ink: 0, cast: false, receive: false })) { c.mesh.name = 'stain'; c.mesh.userData.look = stainLook; kit.group.add(c.mesh); c.layer = 'pane'; kit.sieved.push(c); const at = c.center; kit.tickers.push((dt, t, dark, p, cam) => { c.mesh.visible = at.distanceTo(cam.position) - c.radius < 40 + 160 * dark; }); }
  for (const c of kit.inlay.build(toon(0xffffff, { vertexColors: true, rim: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }), { ink: 0, cast: false })) { c.mesh.name = 'inlay'; c.mesh.renderOrder = 1; /* a picture let into a floor lies a millimetre over it, one sheet on another: laid in order, after the floor, so that they never fight for the same depth */ kit.group.add(c.mesh); const at = c.center; kit.tickers.push((dt, t, dark, p, cam) => { c.mesh.visible = at.distanceTo(cam.position) < 80 + c.radius; }); }
  for (const c of kit.melt.build(meltMaterial(kit), { ink: 1.6 })) { c.mesh.name = 'melt'; c.mesh.userData.look = meltLook; kit.group.add(c.mesh); if (c.hull) kit.group.add(c.hull); const far = c.center; kit.tickers.push((dt, t, dark, p, cam) => { const d = far.distanceTo(cam.position) - c.radius; c.mesh.visible = d < 130; if (c.hull) c.hull.visible = d < 40; }); }
  for (const c of kit.sheet.build(sheetMaterial(kit), { ink: 0, cast: false, receive: false })) { c.mesh.name = 'sheets'; c.mesh.renderOrder = 1; c.mesh.userData.look = sheetLook; kit.group.add(c.mesh); }
  const S = kit.shade.build(shadeMaterial(kit), { ink: 0, receive: false }); for (const c of S) { c.mesh.name = 'sails'; kit.group.add(c.mesh); }
}
