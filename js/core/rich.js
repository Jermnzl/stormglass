// What a thing is made of, drawn per pixel over the flat colours of a toon material: skin with pores and a wet shine, warts and wrinkles, stitches, rust, beaten brass, planks, stone.
//   rich(material, kind, { scale = 1, bump = 1, gloss, shine, second })      kind: 'skin' | 'hide' | 'knit' | 'rib' | 'rust' | 'brass' | 'wood' | 'stone' | 'sand' | 'cloth' | 'bone' | 'fur' | 'shag' | 'lava' | 'enamel'
// scale: how fine, per metre of the thing's own size; bump: how deep; gloss: how strong the highlight; second: the other colour of a knitted pattern (hex), round: more stitches round something wide.
// It goes by where a point is on the thing itself, so it needs no texture coordinates, and it follows a skinned body. One noise lookup per octave and no textures: for whatever is big on the screen, not for a crowd.
import * as THREE from 'three';
export const KIND = { skin: [0.55, 60], hide: [0.3, 30], knit: [0, 1], rib: [0, 1], rust: [0.12, 14], brass: [0.95, 46], wood: [0.1, 18], stone: [0.06, 12], sand: [0, 1], cloth: [0, 1], shag: [0.10, 10], lava: [0.35, 24], bone: [0.6, 50], fur: [0.12, 10], enamel: [0.8, 70] };
export const LIB = `
float rh(vec3 p){ p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
vec3 rh3(vec3 p){ return vec3(rh(p), rh(p + 17.3), rh(p + 41.7)); }
float rn(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f); return mix(mix(mix(rh(i), rh(i + vec3(1,0,0)), f.x), mix(rh(i + vec3(0,1,0)), rh(i + vec3(1,1,0)), f.x), f.y), mix(mix(rh(i + vec3(0,0,1)), rh(i + vec3(1,0,1)), f.x), mix(rh(i + vec3(0,1,1)), rh(i + vec3(1,1,1)), f.x), f.y), f.z); }
float rf(vec3 p){ return rn(p) * .5 + rn(p * 2.03 + 5.1) * .28 + rn(p * 4.1 + 9.7) * .15 + rn(p * 8.3) * .07; }
vec3 rw(vec3 p){ vec3 i = floor(p), f = fract(p); float a = 9., b = 9., id = 0.; for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) for (int z = -1; z <= 1; z++) { vec3 g = vec3(x, y, z), o = g + rh3(i + g) * .86 - f; float d = dot(o, o); if (d < a) { b = a; a = d; id = rh(i + g + 3.7); } else if (d < b) b = d; } return vec3(sqrt(a), sqrt(b), id); }
`;
export const BODY = {
  // cells like those that change an octopus's colour, small bumps, freckles
  skin: `vec3 w = rw(P * 2.6); float e = smoothstep(.0, .5, w.y - w.x), fine = rn(P * 9.); C *= mix(.90, 1.02, e) * (.95 + .10 * w.z); C = mix(C, C * vec3(1.16, 1.02, .98), smoothstep(.62, .8, rf(P * 1.1))); h = e * .03 + fine * .006; vec3 v = rw(P * 1.05 + 7.); h += smoothstep(.26, .05, v.x) * .05; C = mix(C, min(C * 1.28 + .05, 1.), smoothstep(.24, .14, v.x) * .55); m = .55 + .45 * e;`,
  // an old hide: folds that run round it, warts in two sizes, paler where it has been rubbed
  hide: `float big = rf(P * .55), fold = abs(sin(P.y * 3.2 + 3.4 * rn(P * vec3(.45, .7, .45)) + rn(P * 1.7) * 1.3)); fold = smoothstep(.0, .34, fold); vec3 w = rw(P * 1.15), v = rw(P * 3.1 + 4.); float wart = smoothstep(.34, .12, w.x) * step(.45, w.z), dot1 = smoothstep(.30, .1, v.x) * step(.35, v.z); C *= mix(.62, 1.06, big); C *= mix(.70, 1., fold); C = mix(C, C * 1.5 + vec3(.05, .04, .07), wart * .7); C = mix(C, C * 1.28 + .02, dot1 * .7); C *= 1. - .35 * smoothstep(.30, .36, w.x) * smoothstep(.44, .38, w.x) * step(.45, w.z); h = fold * .10 + wart * .16 + dot1 * .045 + rn(P * 6.) * .012; m = .35 + .5 * wart + .3 * big;`,
  // stocking stitch: every stitch is a V of two strands. With a second colour, rows of zigzag and dots
  knit: `float an = atan(P.x, P.z * 1.7 + .0001) * .72, sx = an * 7.5 * uTwo.y, col = floor(sx), hq = abs(fract(sx) - .5) * 2., sy = P.y * 9.5 - hq * .62, row = floor(sy), fy = fract(sy) * 2. - 1.; float st = (1. - pow(abs(fy), 2.6)) * smoothstep(.0, .22, hq) * smoothstep(1., .72, hq); float r7 = mod(row + 70., 12.), c6 = mod(col + 60., 6.); float on = 0.; if (r7 < 1. || (r7 > 7.5 && r7 < 8.5)) on = 1.; else if (r7 < 7.) { float tri = abs(c6 - 3.); on = step(abs(tri - (r7 - 1.) * .75), .6); } else if (r7 > 9.5 && r7 < 10.5) on = step(mod(c6, 2.), .5); C = mix(C, uSecond, on * uTwo.x); C *= .52 + .56 * st; C *= .94 + .1 * rn(P * 30.); h = st * .075 + rn(P * 38.) * .012; m = 0.;`,
  rib: `float an = atan(P.x, P.z * 1.2 + .0001), rb = sin(an * 20. * uTwo.y) * .5 + .5, sy = fract(P.y * 11. + abs(fract(an * 3.183 * uTwo.y) - .5)) * 2. - 1.; C *= .55 + .5 * rb; C *= .88 + .14 * (1. - sy * sy); h = rb * .11 + (1. - sy * sy) * .02; m = 0.;`,
  // iron that has been down here for a hundred years: flakes, pits, a bright edge where it still shines, and green where something has begun to live on it
  rust: `float a = rf(P * 1.3), b = rf(P * 3.7 + 11.); vec3 w = rw(P * 4.2); float pit = smoothstep(.30, .08, w.x) * step(.55, w.z); vec3 iron = vec3(.17, .17, .23), red = vec3(.33, .12, .07), org = vec3(.62, .27, .10); C = mix(iron, red, smoothstep(.38, .56, a)); C = mix(C, org, smoothstep(.52, .74, b) * smoothstep(.44, .62, a) * .85); C = mix(C, vec3(.16, .36, .33), smoothstep(.66, .80, rf(P * 1.9 + 31.)) * .6); C *= .82 + .36 * b; C *= 1. - pit * .55; h = b * .09 + smoothstep(.36, .52, a) * .04 - pit * .10; m = .3 + (1. - smoothstep(.36, .5, a)) * 1.6;`,
  brass: `float a = rf(P * 2.4); C *= .86 + .28 * a; C = mix(C, vec3(.25, .56, .48), smoothstep(.66, .80, rf(P * 3.4 + 8.)) * .55); h = rn(P * 2.) * .03; m = .9;`,
  wood: `float g = rf(vec3(P.x * .7, P.y * 7., P.z * 7.)), k = rn(vec3(P.x * 3., P.y * 26., P.z * 26.)); C *= .70 + .5 * g; C *= .9 + .16 * k; h = g * .05 + k * .02; m = .3;`,
  stone: `float a = rf(P * .9), b = rf(P * 3.3 + 3.); vec3 w = rw(P * .8); float cr = smoothstep(.0, .06, w.y - w.x); C *= .72 + .44 * a; C *= mix(.6, 1., cr); C = mix(C, vec3(.28, .56, .46) * (.7 + .5 * b), smoothstep(.58, .72, rf(P * 1.4 + 20.)) * .6); h = b * .10 + cr * .06; m = .2;`,
  // sand: ripples that wander, and grains
  sand: `float rp = sin(P.z * 5.5 + 2.2 * sin(P.x * .55 + rn(P * .4) * 3.) + rn(P * 1.1) * 2.); C *= .92 + .10 * rp; C *= .92 + .16 * rn(P * 26.); C *= .84 + .30 * rf(P * .5); h = rp * .035 + rn(P * 14.) * .01; m = 0.;`,
  cloth: `vec2 t = vec2(P.x + P.z * .6, P.y) * 26.; float wv = sin(t.x * 3.14159) * sin(t.y * 3.14159); C *= .9 + .12 * wv; C *= .9 + .2 * rf(P * 2.); h = wv * .012 + rf(P * 2.3) * .05; m = 0.;`,
  // fur: strands that lie downwards, in clumps with a light tip and a dark root
  fur: `vec3 q = vec3(P.x, P.y * .3, P.z) + .16 * rn(P * 1.3); vec3 w = rw(q * 3.1 + vec3(0., P.y * .12, 0.)); float cl = smoothstep(.0, .42, w.y - w.x), st = rn(q * vec3(34., 9., 34.)), s2 = rn(q * vec3(15., 5., 15.) + 7.); C *= mix(.80, 1.03, cl) * (.93 + .10 * w.z); C *= .84 + .20 * st + .12 * s2; h = cl * .035 + st * .022 + s2 * .02; m = .25 * cl;`,
  // a long rough coat: strands only, no clumps (the clumps are modelled)
  shag: `vec3 q = vec3(P.x, P.y * .3, P.z) + .3 * rn(P * 1.1); float st = rn(q * vec3(30., 7., 30.)), s2 = rn(q * vec3(12., 3.4, 12.) + 7.); C *= .82 + .20 * st + .18 * s2; h = st * .02 + s2 * .03; m = .3 * s2;`,
  // cold lava in plates, still hot between them
  lava: `vec3 w = rw(P * .9 + .30 * rn(P * 2.1)); float e = w.y - w.x, hot = smoothstep(.40, .60, rf(P * .45 + 3.)), b = rf(P * 3.1); C *= (.72 + .50 * w.z) * (.76 + .44 * b); C = mix(C * .35, C, smoothstep(.03, .16, e)); richE = (vec3(1., .20, .08) * smoothstep(.13, .02, e) + vec3(.6, .5, .2) * smoothstep(.05, .0, e)) * hot * 1.25; h = smoothstep(.0, .22, e) * .12 + b * .05; m = smoothstep(.10, .3, e) * .8;`,
  // enamel on iron: glossy, a little uneven, chipped here and there down to the rust, which has run
  enamel: `float a = rf(P * .8), b = rn(P * 5.5 + 3.), ch = smoothstep(.735, .76, rf(P * vec3(2.3, 2.3, 2.3) + 9.)), run = smoothstep(.62, .80, rf(vec3(P.x * 4.2, P.y * .55, P.z * 4.2) + 21.)); C *= .88 + .22 * a; C = mix(C, C * vec3(.94, .80, .68), run * .55); C = mix(C, vec3(.36, .18, .13) * (.7 + .6 * b), ch * .9); h = rn(P * 1.6) * .02 - ch * .03; m = 1. - ch;`,
  bone: `float a = rf(P * vec3(3., .8, 3.)), k = rn(P * vec3(16., 2., 16.)); C *= .84 + .24 * a; C *= .95 + .08 * k; h = k * .012 + a * .02; m = .8;`,
};
export function rich(mat, kind, { scale = 1, bump = 1, gloss = KIND[kind][0], shine = KIND[kind][1], second, round = 1 } = {}) {
  const prev = mat.onBeforeCompile, k0 = mat.customProgramCacheKey?.() ?? '', U = { uRich: { value: new THREE.Vector4(scale, bump, gloss, shine) }, uSecond: { value: new THREE.Color(second ?? 0xffffff) }, uTwo: { value: new THREE.Vector2(second === undefined ? 0 : 1, round) } };
  mat.onBeforeCompile = (s, r) => {
    prev?.call(mat, s, r); Object.assign(s.uniforms, U); s.vertexShader = 'varying vec3 vRich;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvRich = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vRich; uniform vec4 uRich; uniform vec3 uSecond; uniform vec2 uTwo;' + LIB)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      float richM = 0.; vec3 richE = vec3(0.), richN = normal; { vec3 P = vRich * uRich.x, C = diffuseColor.rgb; float h = 0., m = 0.; ${BODY[kind]} diffuseColor.rgb = C; richM = m;
        vec3 dx = dFdx(-vViewPosition), dy = dFdy(-vViewPosition), r1 = cross(dy, normal), r2 = cross(normal, dx); float dt = dot(dx, r1); h *= uRich.y / uRich.x; float hx = clamp(dFdx(h), -length(dx) * 1.4, length(dx) * 1.4), hy = clamp(dFdy(h), -length(dy) * 1.4, length(dy) * 1.4); normal = normalize(abs(dt) * normal - sign(dt) * (hx * r1 + hy * r2)); }`)
      .replace('float rimF =', `#if NUM_DIR_LIGHTS > 0
        { vec3 v0 = normalize(vViewPosition), hv = normalize(directionalLights[0].direction + v0); float sp = pow(max(dot(normalize(mix(richN, normal, .3)), hv), 0.), uRich.w); outgoingLight += (directionalLights[0].color * .35 + diffuseColor.rgb * .25) * smoothstep(.30, .62, sp) * uRich.z * min(richM, 1.3); }
        #endif
        outgoingLight += richE;
        float rimF =`);
  };
  mat.customProgramCacheKey = () => k0 + 'rich-' + kind; return mat;
}
