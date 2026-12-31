// What an omen is made of. js/core/rich.js gives one thing one stuff; an omen is one skinned mesh of many things, so here every point brings its own along: where it lies on the thing it belongs to,
// what that is made of, and the second colour if it is knitted. One draw call for wool, brass, skin and all. Say it with Kit.put(bone, geo, colour, { of: 'knit' }) or { of: ['knit', { scale, second, round, bump, gloss, shine, from }] }.
// The pattern goes by the geometry's own coordinates (before `at`), so whatever is turned on a lathe is knitted round its own axis; from: a matrix that turns the pattern (planks run along x). Far away it all melts into its mean colour.
import * as THREE from 'three';
import { LIB, BODY, KIND } from '../core/rich.js';

/** Stuffs of the Downwater, as well as those of rich.js. */
const MORE = {
  // stocking stitch as in rich.js, but the two-coloured pattern stays readable long after the stitches have run together
  knit: `float an = atan(P.x, P.z * 1.7 + .0001) * .72, sx = an * 7.5 * uTwo.y, col = floor(sx), hq = abs(fract(sx) - .5) * 2., sy = P.y * 9.5 - hq * .62, row = floor(sy), fy = fract(sy) * 2. - 1., st = (1. - pow(abs(fy), 2.6)) * smoothstep(.0, .22, hq) * smoothstep(1., .72, hq), r7 = mod(row + 70., 12.), c6 = mod(col + 60., 6.), on = 0.; if (r7 < 1. || (r7 > 7.5 && r7 < 8.5)) on = 1.; else if (r7 < 7.) on = step(abs(abs(c6 - 3.) - (r7 - 1.) * .75), .6); else if (r7 > 9.5 && r7 < 10.5) on = step(mod(c6, 2.), .5);
    vec3 two = mix(C, uSecond, on * uTwo.x); plain = mix(two * .92, mix(C, uSecond, uTwo.x * .4) * .92, smoothstep(.9, 2., px * 7.)); C = two * (.56 + .52 * st) * (.94 + .1 * rn(P * 30.)); h = st * .075 + rn(P * 38.) * .012;`,
  // living coral: a pore wherever a polyp sits, each with a pale lip
  coral: `vec3 w = rw(P * 2.4); float pit = smoothstep(.30, .14, w.x), lip = smoothstep(.46, .34, w.x) * (1. - pit); C *= .84 + .30 * rf(P * 1.1); C = mix(C, min(C * 1.35 + .10, 1.), lip * .8); C = mix(C, C * vec3(.52, .40, .50), pit * .9); h = lip * .10 - pit * .14 + rn(P * 9.) * .015; m = .35;`,
  // blown glass: streaks where it was pulled, a seed of air here and there
  glass: `float s = rf(vec3(P.x * 3., P.y * .5, P.z * 3.)); vec3 w = rw(P * 1.6); C *= .86 + .30 * s; C = mix(C, min(C * 1.5 + .16, 1.), smoothstep(.13, .07, w.x) * .8); h = s * .03; m = 1.;`,
  // lacquer: a coach that is polished every morning
  lacquer: `C *= .92 + .14 * rf(P * .9); h = rn(P * 1.3) * .012; m = 1.;`,
  // a shell that grew ring by ring
  shell: `float r = rf(P * 1.2), g = sin(P.y * 11. + r * 5.); C *= .86 + .22 * r; C *= .94 + .08 * g; h = g * .02 + rn(P * 5.) * .012; m = .7;`,
  // feathers and plumes: fine barbs that run down and out
  // an old banknote: a frame, a medallion with fine wavy lines, and nothing it could still buy. `field` gives where a point lies on it (across, along)
  note: `vec2 q = uSecond.xy, o = (q - .5) * vec2(1., 1.7); float ed = min(min(q.x, 1. - q.x), min(q.y, 1. - q.y) * 1.7), r = length(o), fr = smoothstep(.07, .09, ed) * smoothstep(.17, .15, ed), md = smoothstep(.29, .27, r), gu = sin(atan(o.y, o.x) * 14. + sin(r * 46.) * 1.6), hs = sin((q.x + q.y * 2.2) * 70.); C = mix(C, C * vec3(.50, .56, .58), fr * .75); C *= 1. - .13 * (1. - md) * step(.18, ed) * smoothstep(.0, .5, hs); C = mix(C, min(C * 1.22 + .05, 1.), md); C *= 1. - .34 * md * smoothstep(.1, .5, gu) * smoothstep(.06, .1, r); C *= .93 + .12 * rf(P * 2.); h = rn(P * 6.) * .012; m = .2;`,
  // a tortoiseshell and white coat. What is painted is the white of it; \`field\` says how much soot (first) and rust (second) lies at a point, over a half is a patch, and its edge is torn like a map's, however near you come
  calico: `float e = (rn(P * vec3(7., 2.6, 7.)) - .5) * .20 + (rn(P * vec3(24., 7., 24.)) - .5) * .12, so = smoothstep(.485, .515, uSecond.r + e), ru = smoothstep(.485, .515, uSecond.g - e) * (1. - so), k0 = C.g * 1.12, r0 = rf(P * .8); C = mix(C, mix(vec3(.042, .035, .080), vec3(.085, .070, .150), r0) * k0, so); C = mix(C, mix(vec3(.47, .085, .022), vec3(.80, .20, .045), r0) * k0, ru); C *= 1.13; plain = C; ${BODY.fur}`,
  plume: `float a = rn(vec3(P.x * 14. + P.y * 7., P.y * 3., P.z * 14.)); C *= .74 + .44 * a; h = a * .05; m = .5;`,
};
const ALL = { ...BODY, ...MORE }, SHINE = { ...KIND, coral: [0.25, 20], glass: [1.1, 70], lacquer: [1.1, 60], shell: [0.7, 40], plume: [0.4, 18], calico: [0.12, 10], note: [0.1, 14] };
/** How fine each one is, in marks per unit: when a mark is smaller than a pixel it is left out. */
const FINE = { skin: 3, hide: 1.6, knit: 7, rib: 8, rust: 4, brass: 2.5, wood: 7, stone: 2.4, sand: 5, cloth: 20, bone: 3, coral: 3.4, glass: 3, lacquer: 1, shell: 3, plume: 10, enamel: 3, fur: 5, calico: 5, note: 2, shag: 6, lava: 2 };

export class Stuffs {
  constructor() { this.list = []; this.keys = new Map(); this.c = new THREE.Color(); }
  /** n: its number; two: the second colour, and how many times round (below zero: it has only one colour). */
  of(o) {
    const [kind, { scale = 1, bump = 1, gloss = SHINE[kind][0], shine = SHINE[kind][1], second, round = 1, from, field } = {}] = [o].flat(), key = [kind, bump, gloss, shine].join();
    if (!this.keys.has(key)) { this.list.push({ kind, v: new THREE.Vector3(bump, gloss, shine) }); this.keys.set(key, this.list.length); }
    this.c.set(second ?? 0xffffff); return { n: this.keys.get(key), scale, two: [this.c.r, this.c.g, this.c.b, second === undefined ? -round : round], from, field };
  }
  /** Teaches a toon material what every point is made of (attributes `own` and `two`, see Kit.finish). */
  teach(mat) {
    const prev = mat.onBeforeCompile, k0 = mat.customProgramCacheKey(), kinds = [...new Set(this.list.map((l) => l.kind))], is = (k) => this.list.map((l, i) => (l.kind === k ? `k == ${i + 1}` : '')).filter(Boolean).join(' || ');
    mat.onBeforeCompile = (s, r) => {
      prev.call(mat, s, r); s.uniforms.uStuff = { value: this.list.map((l) => l.v) };
      s.vertexShader = 'attribute vec4 own, two; varying vec4 vOwn, vTwo;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvOwn = own; vTwo = two;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec4 vOwn, vTwo; uniform vec3 uStuff[${this.list.length}];` + LIB)
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        float richM = 0.; vec3 richN = normal, richS = vec3(0.), richE = vec3(0.); { int k = int(vOwn.w + .5); vec3 P = vOwn.xyz, C = diffuseColor.rgb, uSecond = vTwo.rgb, plain = C, Px = dFdx(P), Py = dFdy(P), dx = dFdx(-vViewPosition), dy = dFdy(-vViewPosition); vec2 uTwo = vec2(step(0., vTwo.w), abs(vTwo.w)); float h = 0., m = 0., far = 1., px = max(length(Px), length(Py));
          ${kinds.map((k) => `if (${is(k)}) { far = smoothstep(.45, 1.1, px * ${FINE[k].toFixed(1)}); if (far < ${k === 'knit' || k === 'calico' ? '1.1' : '1.'}) { ${ALL[k]} } else m = .5; C = mix(C, plain, far); h *= 1. - far; }`).join('\n else ')}
          if (k > 0) richS = uStuff[k - 1]; diffuseColor.rgb = C; richM = m; h *= richS.x * (length(dx) + length(dy)) / max(length(Px) + length(Py), 1e-6); // as deep as the thing is big, however much it has been scaled up
          vec3 r1 = cross(dy, normal), r2 = cross(normal, dx); float dt = dot(dx, r1), hx = clamp(dFdx(h), -length(dx) * 1.4, length(dx) * 1.4), hy = clamp(dFdy(h), -length(dy) * 1.4, length(dy) * 1.4); normal = normalize(abs(dt) * normal - sign(dt) * (hx * r1 + hy * r2)); }`)
        .replace('float rimF =', `outgoingLight += richE;
          #if NUM_DIR_LIGHTS > 0
          if (richS.y > 0.) { vec3 v0 = normalize(vViewPosition), hv = normalize(directionalLights[0].direction + v0); float sp = pow(max(dot(normalize(mix(richN, normal, .3)), hv), 0.), richS.z); outgoingLight += (directionalLights[0].color * .35 + diffuseColor.rgb * .25) * smoothstep(.30, .62, sp) * richS.y * min(richM, 1.3); }
          #endif
          float rimF =`);
    };
    mat.customProgramCacheKey = () => k0 + 'stuff-' + this.list.map((l) => l.kind).join(); return mat;
  }
}

/** The light round a flame: a white heart that fades out softly. One sprite on a bone, freed with the rig; its owner lets it breathe (material.opacity, scale). */
export function halo(rig, bone, color, at = [0, 0, 0], opacity = 0.4) {
  const px = new Uint8Array(64 * 64 * 4); for (let i = 0; i < 4096; i++) { const r = Math.hypot((i % 64) - 31.5, (i >> 6) - 31.5) / 31.5, v = Math.min(255, (Math.max(0, 1 - r) ** 2.4 * 0.8 + Math.max(0, 1 - r * 3.4) ** 1.5 * 0.5) * 255); px.set([v, v, v, 255], i * 4); }
  const map = new THREE.DataTexture(px, 64, 64); map.minFilter = map.magFilter = THREE.LinearFilter; map.needsUpdate = true;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, color, opacity, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, toneMapped: false, fog: false })); s.position.set(...at); rig.bones[bone].add(s);
  const kill = rig.dispose; rig.dispose = () => { map.dispose(); s.material.dispose(); kill.call(rig); }; return s;
}
/** Steam out of a pipe: n puffs, each on a bone of its own, one draw call (layer `steam`). bone, at: the mouth of the pipe, in that bone's own axes; r: how big a puff gets; go: which way it is carried off, in metres. Turn it up with .rate and .big (they go back to 1 by themselves every frame). Call it before finish(). */
export function steam(K, { bone, at = [0, 0, 0], n = 6, r, go = [0, r * 6, -r * 2], life = 1.7, top = 0xffffff, low = 0xf0ccd6, key = 'puff' }) {
  const { rig } = K, S = { rate: 1, big: 1 }, a = new THREE.Color(low), z = new THREE.Color(top), c = new THREE.Color(), m = new THREE.Matrix4(), P = Array.from({ length: n }, (_, i) => ({ k: (i + 0.5) / n, p: new THREE.Vector3(), size: 0, b: K.joint(key + i, 'body', 0, 0, 0) }));
  P.forEach((q, i) => K.put(key + i, new THREE.IcosahedronGeometry(r, 1), null, { layer: 'steam', soft: (x, y) => c.copy(a).lerp(z, Math.min(1, Math.max(0, y / r * 0.6 + 0.62))) }));
  rig.tick((t, dt) => { P.forEach((q, i) => { q.k += dt / life * Math.max(0.35, S.rate); if (q.k >= 1) { q.k %= 1; q.size = S.rate > 0.05 ? S.big : 0; q.p.set(...at).applyMatrix4(K.seat(rig.bones[bone], rig.body, m)); } const k = q.k, e = 1 - (1 - k) ** 1.6; q.b.position.set(q.p.x + go[0] * e + r * 0.5 * Math.sin(t * 1.3 + i * 2.1) * k, q.p.y + go[1] * e, q.p.z + go[2] * k * k); q.b.scale.setScalar(Math.max(1e-4, q.size * (0.3 + 0.85 * k) * Math.min(1, (1 - k) * 3.2))); }); S.rate = S.big = 1; });
  S.dress = () => Object.assign(K.mats.steam, { transparent: true, opacity: 0.86, depthWrite: false }); return S;
}
