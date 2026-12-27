// The sea of cloud under everything, calm, with the shade of the islands lying on it; and the storm that stands round First Light until gate 'bridge' opens.
// With uStorm the sea comes up round the lamp to where the Saltmother stands in it (SEAWARD.rise).
import * as THREE from 'three';
import { smooth, clamp } from '../world/util.js';
import { CLOUD, VEIL, SEAWARD, LAMP, ISLANDS } from './layout.js';

const CS = '\n#include <colorspace_fragment>\n', NOISE = 'uniform sampler2D uNoise; uniform float uTime; vec4 N(vec2 p){ return textureLod(uNoise, p, 0.); }';
/** Rolling tops: big slow swells and small heaps on them. */
const HEIGHT = 'float swell(vec2 p){ return (N(p * .0042 + vec2(uTime * .00022, 0.)).r - .5) * 9. + (N(p * .0125 + vec2(0., uTime * .0005)).b - .4) * 4.2; }';
export function createClouds(G, U) {
  const group = new THREE.Group(); group.name = 'clouds';
  // ---- where the islands keep the light off it: a small map, blurred
  const S = 96, R = 192, px = new Uint8Array(S * S); for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const x = (i + 0.5) / S * R * 2 - R, z = (j + 0.5) / S * R * 2 - R; let k = 0; for (const I of ISLANDS) for (const [a, b, r] of I.lobes) k = Math.max(k, (1 - smooth(r * 0.55, r + 9, Math.hypot(x - a, z - b))) * clamp(1.15 - (I.y - CLOUD) / 130)); px[j * S + i] = k * 255; } const shade = new THREE.DataTexture(px, S, S, THREE.RedFormat); shade.minFilter = shade.magFilter = THREE.LinearFilter; shade.needsUpdate = true;
  // ---- one sheet, fine in the middle, coarse out to the horizon
  const line = []; for (let i = -26; i <= 26; i++) line.push(i * 7); let d = 184, s = 8; while (d < 1500) { d += s; s *= 1.42; line.push(d); line.unshift(-d); }
  const n = line.length, P = new Float32Array(n * n * 3), I = []; for (let j = 0, k = 0; j < n; j++) for (let i = 0; i < n; i++, k++) { P[k * 3] = line[i]; P[k * 3 + 2] = line[j]; if (i < n - 1 && j < n - 1) I.push(k, k + n, k + 1, k + 1, k + n, k + n + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setIndex(I);
  const sea = new THREE.Mesh(g, new THREE.ShaderMaterial({
    fog: false, toneMapped: false, uniforms: { uNoise: U.uNoise, uTime: U.uTime, uLit: U.uSeaLit, uShade: U.uSeaShade, uMist: U.uFogColor, uSun: U.uSunDir, uDark: { value: shade }, uStorm: U.uStorm, uFlash: U.uFlash, uMid: { value: new THREE.Vector4(LAMP.x - 14, LAMP.z + 6, SEAWARD.rise - CLOUD, CLOUD) } },
    vertexShader: `${NOISE} ${HEIGHT} uniform float uStorm; uniform vec4 uMid; varying vec3 vP; varying float vR; void main(){ vec3 p = position; float l = length(p.xz - uMid.xy); vR = uStorm * smoothstep(210., 62., l); float far = smoothstep(500., 160., length(p.xz)); p.y = uMid.w + swell(p.xz) * mix(.15, 1., far) * (1. - .85 * vR) - 1.2 + uMid.z * vR; vP = p; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`,
    fragmentShader: `${NOISE} varying vec3 vP; varying float vR; uniform vec3 uLit, uShade, uMist, uSun; uniform sampler2D uDark; uniform float uFlash, uStorm;
      float h(vec2 p){ vec2 q = p * .0074 + vec2(uTime * .0005, uTime * .0003); vec4 a = N(q), b = N(q * 3.3 + a.rg * .10 + .3); return a.b * .40 + a.r * .38 + b.b * .22; }
      void main(){ vec3 V = cameraPosition - vP; float d = length(V.xz); vec2 p = vP.xz; float e = 4.4 + d * .016, n = h(p), nx = h(p + vec2(e, 0.)) - n, nz = h(p + vec2(0., e)) - n; vec2 L = normalize(uSun.xz + 1e-4); float l = -(nx * L.x + nz * L.y) * 3.4 / (1. + d * .003) + (n - .46) * 1.1;
        float a = smoothstep(-.26, .02, l), b = smoothstep(.12, .19, l); vec3 mid = mix(uShade, uLit, .52), c = mix(mix(uShade, mid, .25), mid, a); c = mix(c, mix(mid, uLit, .82), b);
        float dark = texture2D(uDark, (p + uSun.xz * -9.) / 384. + .5).r * step(abs(p.x), 190.) * step(abs(p.y), 190.); c = mix(c, uShade * .86, dark * .60);
        c += vec3(.36, .30, .62) * uFlash * smoothstep(.40, .58, N(p * .006).r) * (.35 + uStorm); c = mix(c, uMist, smoothstep(120., 900., d) * .97 + .03); gl_FragColor = vec4(c, 1.); ${CS} }` }));
  sea.frustumCulled = false; sea.matrixAutoUpdate = false; sea.name = 'cloudsea'; group.add(sea);

  // ---- the storm round First Light: three torn curtains, one inside the other, turning
  const uVeil = { value: 1 }, vg = new THREE.CylinderGeometry(1, 1, 1, 72, 16, true), veil = new THREE.InstancedMesh(vg, new THREE.ShaderMaterial({
    side: THREE.DoubleSide, fog: false, toneMapped: false, uniforms: { uNoise: U.uNoise, uTime: U.uTime, uLit: U.uWallLit, uShade: U.uWallShade, uMist: U.uFogColor, uFlash: U.uFlash, uVeil, uSun: U.uSunDir },
    vertexShader: NOISE + 'varying vec2 vU; varying float vK, vD; varying vec3 vP, vN; void main(){ vU = uv; vK = float(gl_InstanceID); vec4 w = instanceMatrix * vec4(position, 1.); float y = uv.y; w.xz = (w.xz - vec2(instanceMatrix[3].x, instanceMatrix[3].z)) * (1. + .16 * smoothstep(.55, 1., y) + .22 * smoothstep(.30, .0, y) - .07 * sin(y * 5.) + .16 * (N(vec2(uv.x * 3. + uTime * .015 + y * .55 + vK * .37, y * 2.1 - uTime * .002)).r - .5) + .10 * (N(vec2(uv.x * 6. + uTime * .03, y * 4.)).b - .4)) + vec2(instanceMatrix[3].x, instanceMatrix[3].z); vP = w.xyz; vN = normalize(vec3(position.x, 0., position.z)); vec4 v = viewMatrix * w; vD = -v.z; gl_Position = projectionMatrix * v; }',
    fragmentShader: `${NOISE} varying vec2 vU; varying float vK, vD; varying vec3 vP, vN; uniform float uVeil, uFlash; uniform vec3 uLit, uShade, uMist, uSun; float heap(vec2 p){ vec4 a = N(p), b = N(p * vec2(2., 3.) + a.rg * .12 + .4); return a.b * .36 + a.r * .46 + b.b * .18; }
      void main(){ float sp = uTime * (.0050 + .0020 * vK); vec2 p = vec2(vU.x * 3. + sp * 3. + vU.y * .55 + vK * .37, vU.y * 2.1 - uTime * .002); float n = heap(p), l = (n - heap(p + vec2(.010, .050))) * 1.9 + (n - heap(p + vec2(-.034, .014))) * .9; float K = l + (vU.y - .55) * .5 + .20 * dot(normalize(vN.xz), normalize(uSun.xz + 1e-4)); float gone = 1. - uVeil, a = smoothstep(.0, .07, n - .16 - vK * .03 - gone * 1.05 - .50 * smoothstep(.74, 1., vU.y)); if (a < .5 || vD < 3.) discard;
        vec3 mid = mix(uShade, uLit, .22), c = mix(uShade * .74, uShade * 1.12, vU.y); c = mix(c, mid, smoothstep(-.16, .10, K) * (.12 + .46 * vU.y)); c = mix(c, mix(mid, uLit, .42), smoothstep(.13, .19, K) * smoothstep(.40, .95, vU.y)); c = mix(c, uShade * .72, smoothstep(.52, .36, n) * .5);
        c = mix(c, mix(uShade, uLit, .26), smoothstep(.52, .68, N(vec2(vU.x * 2. + sp * 5., vU.y * 4.6 + n * .1)).r) * .6); c += vec3(.55, .48, 1.) * uFlash * smoothstep(.45, .62, N(vec2(vU.x * 3., vU.y + uTime * .01)).r) * .7;
        vec3 V = normalize(cameraPosition - vP); float rim = 1. - abs(dot(normalize(V.xz), normalize(vN.xz))); c = mix(c, mix(uShade, uLit, .62), smoothstep(.55, 1., rim + (n - .5) * .7) * .55); c = mix(c, uMist, smoothstep(.26, .06, vU.y + (n - .5) * .18) * .75); /* it is round, and it stands in the cloud */ c = mix(c, uMist, smoothstep(60., 700., vD) * .85); gl_FragColor = vec4(c, 1.); ${CS} }` }), 3), m = new THREE.Matrix4(), hgt = 150;
  for (let i = 0; i < 3; i++) veil.setMatrixAt(i, m.makeScale(VEIL.r - 1.5 - i * 5, hgt, VEIL.r - 1.5 - i * 5).setPosition(VEIL.x, CLOUD + hgt / 2 - 8 - i * 6, VEIL.z)); veil.frustumCulled = false; veil.name = 'veil'; veil.renderOrder = 1; group.add(veil); let want = 1;
  return {
    group, get veil() { return uVeil.value; }, /** The storm round First Light: 1 it stands, 0 it is gone. It tears open in about four seconds. */ setVeil(on, now) { want = on ? 1 : 0; if (now) uVeil.value = want; },
    setQuality(q) { veil.count = q === 'low' ? 1 : q === 'med' ? 2 : 3; }, update(dt) { const d = want - uVeil.value; if (d) uVeil.value = Math.abs(d) < dt / 4 ? want : uVeil.value + Math.sign(d) * dt / 4; veil.visible = uVeil.value > 0.01; }, dispose() { shade.dispose(); },
  };
}
