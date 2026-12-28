// Every effect surface shares one vertex shader per geometry family and picks a small fragment body by name.
// Look: hard-edged cel bands (white-hot core, flat colour, dark ink edge) instead of soft gradients, so effects read on bright skies too.
import * as THREE from 'three';

const HEAD = `
precision highp float;
uniform sampler2D uNoise, uMap; uniform float uT, uK, uA; uniform vec3 uC1, uC2, uC3; uniform vec4 uP, uFace; uniform float uKick; /* the last two: skins only */
varying vec2 vUv; varying vec3 vN, vV, vW; varying float vI;
#define TAU 6.2831853
float h1(float n){ return fract(sin(n * 127.1) * 43758.5453); }
vec4 nz(vec2 p){ return textureLod(uNoise, p, 0.); }
float st(float e, float x){ float w = fwidth(x) * .75 + 1e-5; return smoothstep(e - w, e + w, x); }
vec3 band(float d, vec3 hot, vec3 mid, vec3 ink){ return mix(mix(hot, mid, st(.46, d)), ink, st(.84, d)); }
float line(float d, float w){ return 1. - st(w, abs(d)); }
float seg(vec2 p, vec2 a, vec2 b){ vec2 q = p - a, e = b - a; return length(q - e * clamp(dot(q, e) / dot(e, e), 0., 1.)); }
`;
const TAIL = `
  a = clamp(a * uA, 0., 1.); if (a < .004) discard;
  gl_FragColor = vec4(max(col, 0.), 1.);
  #include <colorspace_fragment>
  gl_FragColor = vec4(gl_FragColor.rgb * a, a * (1. - add));
}`;
const wrap = (body) => HEAD + 'void main(){ vec3 col = uC1; float a = 1., add = 0.;\n' + body + TAIL;

// ---- flat quads: ground decals and billboards. p = -1..1, r = radius, an = angle 0..1
const FLAT = 'vec2 p = vUv * 2. - 1.; float r = length(p), an = atan(p.y, p.x) / TAU;\n';
export const FLAT_MODES = {
  // shockwave: P = thickness, raggedness, noise repeats, seed
  ring: `float n = nz(vec2(an, uP.w + uK * .15)).r * .6 + nz(vec2(an * 2. + .37, uP.w)).a * .4; float R = uK * .93, w = max(uP.x * (1. - uK * .75), .004);
    float d = abs(r - R + (n - .5) * uP.y * (.3 + uK)) / w; a = 1. - st(1., d); col = band(d, uC2, uC1, uC3);
    a *= st(uK * uK * 1.15 - .2, nz(vec2(an * 2., uP.w * 1.7)).a);`,
  // sound: thin concentric rings; P = ring count, gap, thickness, dash count
  sound: `a = 0.; col = uC1; for (int i = 0; i < 4; i++) { float f = float(i); if (f >= uP.x) break; float R = (uK - f * uP.y) * .95; if (R <= .02) continue;
      float w = uP.z * (1. - f * .18); float d = abs(r - R) / w; float s = (1. - st(1., d)) * (1. - f * .16); s *= mix(1., st(.22, fract(an * uP.w + f * .37)), step(.5, f)); if (s > a) { a = s; col = band(d, uC2, uC1, uC3); } }
    a *= 1. - smoothstep(.72, 1., uK) * .9;`,
  // drum lacing: two hoops with rope zigzag between them; P = gap, zig count
  lace: `float R = uK * .94, R2 = R - uP.x * (1. - uK * .4), w = .024 * (1.2 - uK * .5); float z = abs(fract(an * uP.y) - .5) * 2.;
    float d = min(abs(r - R), abs(r - R2)); d = min(d, abs(r - mix(R2, R, z)) * .62) / w; a = 1. - st(1., d); col = band(d, uC2, uC1, uC3); a *= step(.04, R2) * (1. - smoothstep(.8, 1., uK));`,
  // glowing ground cracks; P = scale, width, seed
  crack: `vec2 q = p * uP.x + uP.z; q += (nz(p * .35 + uP.z).rg - .5) * .16; float e = nz(q).g; float rad = 1. - smoothstep(uK * .55, uK * .98, r + (nz(vec2(an * 2., uP.z)).r - .5) * .3);
    float w = uP.y * rad; float d = e / max(w, .001); a = (1. - st(1., d)) * step(.02, rad); col = band(d, uC2, uC1, uC3);`,
  // impact star; P = spike count, seed, hole start, wobble
  burst: `float c = an * uP.x + uP.y; float id = mod(floor(c), uP.x), s = abs(fract(c) - .5) * 2.; float len = .42 + .58 * h1(id + uP.y * 7.); float sp = .3 + .7 * len * pow(1. - s, 1.6);
    float R = sp * smoothstep(0., .28, uK + .06); float d = r / max(R, .001); float hole = smoothstep(uP.z, 1., uK) * 1.05; a = (1. - st(1., d)) * st(hole, d + .001); col = mix(mix(uC2, uC1, st(.62, d)), uC3, st(.88, d));`,
  // four-point lens glint
  flare: `float f = .018 / (abs(p.x) + .018) * .02 / (abs(p.y) + .02); float x1 = (1. - st(.05 * (1. - abs(p.x)), abs(p.y))) , y1 = 1. - st(.05 * (1. - abs(p.y)), abs(p.x)); float c = 1. - st(.2, r);
    a = max(max(x1, y1) * step(r, .98), c); a = max(a, clamp(f * 3., 0., 1.) * .8); col = mix(uC1, uC2, max(c, max(x1, y1) * .7)); add = .7;`,
  // stepped pool of light
  pool: `float e = r * (1. + uP.x * .5) + (nz(p * .4 + uT * .05).r - .5) * uP.x; a = (1. - st(.95, e)) * .3 + (1. - st(.66, e)) * .3 + (1. - st(.36, e)) * .4; col = mix(uC1, uC2, 1. - st(.42, e)); add = uP.y;`,
  // ink puddle with a creeping lip; P = wobble, seed
  puddle: `float n = nz(vec2(an * 2., uP.y + uT * .04)).r; float R = uK * (.74 + .24 * n * uP.x); float d = r / max(R, .001); a = 1. - st(1., d); float rip = fract(r * 5. - uT * .5);
    col = mix(uC3, uC1, st(.93, d)); col = mix(col, uC1 * .55, line(rip - .5, .05) * (1. - d)); col = mix(col, uC2, line(d - .965, .012));`,
  // burnt mark with ember rim
  scorch: `float n = nz(p * .6 + uP.y).r; float e = r + (n - .5) * .5; a = 1. - st(.8, e); col = mix(uC3, uC1, st(.68, e) * (1. - uK)); col = mix(col, uC2, line(e - .72, .025) * (1. - uK)); a *= .85;`,
  // red-hot stove grate: round frame, bars and two rivets
  grate: `float fr = abs(r - .78); float bars = abs(fract(p.x * 3.2 + .5) - .5) / 3.2; float d = fr / .12; if (r < .78) d = min(d, bars / .085); d = min(d, max(abs(p.y) / .085, (r - .78) * 9.));
    a = 1. - st(1., d); float heat = 1. - uK + (nz(p * .5 + vec2(0., -uT * .3)).r - .5) * .35; col = mix(uC3, uC1, st(.18, heat)); col = mix(col, uC2, st(.62, heat) * (1. - st(.62, d))); col = mix(col, uC3 * .35, st(.86, d));`,
  // whirlpool from above; P = arms, twist, speed
  whirl: `float l = log(r + .06); float s = fract(an * uP.x + l * uP.y - uT * uP.z); float n = nz(vec2(an * uP.x + l * .6 - uT * .4, l * .4)).r; float R = uK * .97; float d = r / max(R, .001);
    float foam = st(.62 + .22 * (1. - r), s * .62 + n * .5); col = mix(uC3, uC1, st(.16, r + (n - .5) * .16)); col = mix(col, mix(uC1, uC2, .45), st(.38, s) * .8); col = mix(col, uC2, foam * st(.1, r)); col = mix(col, uC2, st(.9, d + (n - .5) * .14)); a = 1. - st(1., d + (n - .5) * .1);`,
  // legend dial: hoops, tick marks, a ring of our own glyphs from the particle atlas and the twelve waves; P = spin, glyph count, swell count
  sigil: `float w = .013; float d = min(min(abs(r - .95), abs(r - .69)), abs(r - .3)) / w; float t1 = an + uT * uP.x, t2 = an - uT * uP.x * .7; d = min(d, max(abs(fract(t1 * 48.) - .5) * 1.2, abs(r - .905) / .026 * .5) + .35);
    // eleven tall waves and one small one ride the inner hoop (the count every islander knows); a low swell runs inside them
    float wi = floor(fract(t2) * 12.), wx = (fract(t2 * 12.) - .5) * 2., wh = wi > 10.5 ? .07 : .22; float crest = .4 + wh * pow(max(0., 1. - abs(wx + .25 * (r - .4) / wh)), .7); d = min(d, abs(r - crest) / (w * 1.5) + step(.98, abs(wx)) * 3.);
    d = min(d, abs(r - .3 - .035 * sin(an * TAU * max(3., uP.z) + uT * 1.5)) / w);
    a = 1. - st(1., d); float g = fract(t1 * uP.y), gi = floor(mod(t1, 1.) * uP.y); vec2 q = vec2((g - .5) * TAU * .8 / uP.y / .17, (r - .8) / .17); float gl = 0.;
    if (abs(q.x) < .5 && abs(q.y) < .5) { float cell = 14. + mod(gi * 3., 4.); gl = textureLod(uMap, (vec2(mod(cell, 8.), floor(cell / 8.)) + vec2(q.x + .5, .5 - q.y)) / vec2(8., 4.), 0.).r; }
    a = max(a, gl); a *= st(1. - uK * 1.02, 1. - fract(an + .25) * .999 + .0); float halo = (1. - smoothstep(.0, .5, abs(r - .82))) * .22 * (1. - smoothstep(.93, 1., r)); col = mix(uC1, uC2, max(gl, 1. - st(.6, d))); if (a < .5) { a = max(a, halo * smoothstep(0., .5, uK)); } add = .35;`,
  // one great glyph drawn stroke by stroke, then struck through; P = cell, strike 0..1, crack-off 0..1
  rune: `vec2 q = p * .5 + .5; vec4 m = textureLod(uMap, (vec2(mod(uP.x, 8.), floor(uP.x / 8.)) + vec2(q.x, 1. - q.y)) / vec2(8., 4.), 0.); float draw = st(1. - uK * 1.05, q.y + (nz(p * .4).r - .5) * .1);
    a = m.r * draw; col = mix(uC1, uC2, m.g); float e = nz(p * .7 + .3).g; a *= st(uP.z * .9, e + .001 + (1. - uP.z) * .0); float hw = .085 * (1. - pow(abs(p.x), 3.)) + (nz(vec2(p.x * .8, .3)).r - .5) * .05; float s = abs(p.y + p.x * .38 + .02);
    float cut = (1. - st(hw, s)) * step(p.x, uP.y * 2.1 - 1.05) * step(.001, uP.y); float edge = (1. - st(hw + .035, s)) * step(p.x, uP.y * 2.1 - 1.05) * step(.001, uP.y); col = mix(col, uC2, edge); a = max(a, edge); col = mix(col, uC3, cut);`,
  // wind or claw crescent; P = thickness, taper, seed
  crescent: `vec2 q = p + vec2(0., .42); float R = length(q); float an2 = atan(q.x, q.y); float w = uP.x * (1. - smoothstep(.0, 1.12, abs(an2))); float d = (1.22 - R) / max(w, .001); float n = nz(vec2(an2 * .6 + uP.z, R * .4)).b;
    float fang = uP.y > 0. ? abs(fract(an2 * uP.y + .5) - .5) * 2. * step(abs(an2), .95) : 0.; a = st(0., d) * (1. - st(1., d + n * (uP.y > 0. ? 0. : .35) + (uP.y > 0. ? (1. - fang) * .55 : 0.))) * step(.01, w); col = mix(uC2, uC1, st(.4, d)); col = mix(col, uC3, 1. - st(.1, d));  a *= uK;`,
  // a hole torn in the clouds; P = rays, seed
  rift: `float n = nz(vec2(an * 2., uP.y)).r * .5 + nz(p * .5 + uP.y).r * .5; float R = uK * (.5 + .42 * n); float d = r / max(R, .001); float ray = nz(vec2(an * 6., .2 + uT * .02)).b; col = mix(uC2, uC1, st(.55, d + ray * .4)); col = mix(col, uC3, st(1., d));
    float cl = nz(p * .55 + vec2(uT * .02, uP.y)).r; float rim = 1. - st(1.02 + cl * .5, d * .82); col = mix(col, uC3 * (1.35 + .8 * st(.62, cl)), st(1., d)); col = mix(col, uC2, line(d - 1.02, .03)); a = max(1. - st(1., d), rim) * step(.001, uK) * (1. - st(.97, r));`,
  // rolling wheel of wind: torn spiral spokes inside a bright rim; P = spokes, twist, speed
  wheel: `float l = log(r + .1); float s = fract(an * uP.x + l * uP.y - uT * uP.z); float n = nz(vec2(an * 2. - uT * .7, r * .6)).r; float sp = 1. - abs(s - .5) * 2.; float w = .42 + .32 * r; float e = sp + (n - .5) * .35; a = st(1. - w, e) * st(.13, r); col = mix(uC3, uC1, st(1. - w + .1, e)); col = mix(col, uC2, st(1. - w + .32, e)); float rm = abs(r - .86 - (n - .5) * .07); float rim = 1. - st(.075, rm); col = mix(col, mix(uC1, uC2, 1. - st(.04, rm)), rim); a = max(a, rim); a *= 1. - st(.965, r); float R = uK; a *= 1. - st(R, r);`,
  // torn cloud lid seen from below or side
  // molten glass spilled on the ground: white where it is fresh, a skin over it, then black glass with a cold gleam; P = seed, cooled 0..1, lobes
  slag: `float w = nz(vec2(an * uP.z, uP.x)).r * .55 + nz(vec2(an * uP.z * 3., uP.x * 2.)).a * .16; float R = uK * (.6 + .5 * w), d = r / max(R, .001), n = nz(p * .35 + uP.x).r, m = nz(p * .8 - uP.x + uT * .02).r, c = nz(p * 1.15 + uP.x * 1.7).g; a = 1. - st(1., d);
    float heat = 1.22 - uP.y * 1.9 - d * .3 + (m - .5) * .5 + (1. - smoothstep(0., .22, c)) * .7 * (1. - uP.y * .8); vec3 cold = mix(vec3(.010, .013, .022), vec3(.022, .070, .078), st(.6, n)); cold = mix(cold, vec3(.30, .78, .72), line(fract(p.x * .9 + p.y * .6 + n * .5) - .5, .022) * st(.5, m));
    col = mix(cold, uC3, st(.14, heat)); col = mix(col, uC1, st(.36, heat)); col = mix(col, uC2, st(.74, heat)); col = mix(col, vec3(1.), st(1.08, heat)); col = mix(col, mix(vec3(.008), uC3, st(.3, heat)), st(.9, d));`,
  // a great lamp that has caught: a white heart, the rings of the lens round it, twelve long soft beams that turn slowly and as many short ones going the other way. All light and no paper: it only ever adds. P = beams 0..1, rings 0..1, glint 0..1
  beacon: `float fall = max(0., 1. - r), t = uT * .02, n1 = nz(vec2(an * 2., .2 + uT * .01)).r, n2 = nz(vec2(an * 5., .6 - uT * .016)).b;
    float g = exp(-r * r * 22.) * .34 + exp(-r * 4.6) * .34 * fall, core = exp(-pow(r / (.085 * uK + .001), 3.));
    float s1 = abs(fract(an * 12. + t) - .5) * 2. * r, s2 = abs(fract(an * 12. - t * 1.7 + .5) - .5) * 2. * r, L1 = .72 + .28 * n1, L2 = .38 + .2 * n2;
    float b1 = exp(-pow(s1 / (.05 + .07 * r), 2.)) * smoothstep(L1, L1 * .12, r), b2 = exp(-pow(s2 / (.035 + .04 * r), 2.)) * smoothstep(L2, L2 * .2, r) * .7, beams = max(b1, b2) * uP.x * smoothstep(.05, .13, r);
    float q = r * 21. / max(uK, .01), ring = (1. - smoothstep(.06, .06 + fwidth(q) * 1.4 + .1, abs(fract(q) - .5) - .1)) * smoothstep(.09, .12, r) * smoothstep(.34, .2, r) * uP.y * (.45 + .55 * nz(vec2(an * 3. + floor(q) * .37, .4 + uT * .02)).g);
    float gl = (.006 / (abs(p.y) + .006) * smoothstep(1., .05, abs(p.x)) + .006 / (abs(p.x) + .006) * smoothstep(.7, .05, abs(p.y))) * uP.z;
    a = clamp(core + g * uK + beams * .8 + ring * .62 + gl, 0., 1.) * smoothstep(1., .8, r); col = mix(uC1, uC2, clamp(core * 1.4 + beams * .5 * (1. - r) + ring * .75 + g * .35 + gl, 0., 1.)); add = 1. - core * .85;`,
  // the noon sun, a flat disc with twelve long rays and twelve short; then something slides across it and only a corona is left; P = covered 0..1, -, corona 0..1
  eclipse: `float R = .36 * uK, d = r / max(R, .001), o = 1. - uP.x, t = uT * .015, f1 = abs(fract(an * 12. + t) - .5) * 2., f2 = abs(fract(an * 12. + t + .5) - .5) * 2.; float l1 = .52 * (1. - (d - 1.14) / max(1.35 * o, .001)), l2 = .44 * (1. - (d - 1.14) / max(.6 * o, .001)); float ra = max(st(0., l1 - f1), st(0., l2 - f2)) * step(1.14, d);
    a = max(1. - st(1., d), ra); col = mix(uC1, uC2, max(1. - st(.88, d), max(st(0., l1 * .5 - f1), st(0., l2 * .5 - f2)) * step(1.14, d))); col = mix(col, uC3, ra * (1. - st(.06, max(l1 - f1, l2 - f2))) * .75);
    float cs = nz(vec2(an * 3., .3 + uT * .012)).b * .6 + nz(vec2(an * 8., .7 - uT * .02)).b * .4, e = (d - 1.) / (.2 + 1.7 * cs * cs * uP.z), cor = (1. - st(1., e)) * step(.98, d) * step(.01, uP.z); col = mix(col, mix(uC1, uC2, 1. - st(.42, e)), cor); a = max(a, cor * mix(.5, 1., 1. - st(.42, e)) * uP.z);
    float dk = (1. - st(1.02, length(p - vec2(.86, .5) * R * 2.3 * o) / max(R, .001))) * (1. - st(1.05, d)) * step(.001, uP.x); col = mix(col, vec3(.006, .005, .014), dk); a = max(a, dk); col = mix(col, vec3(1.), line(d - 1.04, .035) * uP.z);`,
  cloud: `float n = nz(p * uP.x + vec2(uT * .03, uP.y)).r; float s = nz(p * uP.x * 1.9 - vec2(uT * .05, uP.y)).r; float e = r + (n - .5) * .55 + smoothstep(.72, 1., r) * .3; a = (1. - st(.84 * uK, e)); if (uP.w > 0.) a *= smoothstep(0., 1.3, vW.y - uP.w + 1000. + (n - .5) * 1.8); /* P.w = height of the ground + 1000: thins out down there, instead of ending in a ruled line where it meets a floor */ col = mix(uC3, uC1, st(.5, s)); col = mix(col, uC2, st(.82, s) * uP.z); col = mix(col, uC1 * .5, st(.76 * uK, e));`,
};

// ---- shells: cylinders, cones, domes, spheres and solid glass. vUv.x = around, vUv.y = up
const SHELL = 'float x = vUv.x, y = vUv.y; vec3 n3 = normalize(vN) * (gl_FrontFacing ? 1. : -1.); float fc = abs(dot(n3, normalize(vV)));\n';
export const SHELL_MODES = {
  // tongues of flame; P = repeats, seed, speed
  fire: `float n = nz(vec2(x * uP.x + uP.y, y * .55 - uT * 1.15 * uP.z)).r * .62 + nz(vec2(x * uP.x * 2. - uP.y, y * .9 - uT * 1.9 * uP.z)).r * .38; float e = n * 1.25 + (1. - y) * .62 - .12 - (1. - uK) * 1.9;
    a = st(.56, e); col = mix(uC3, uC1, st(.68, e)); col = mix(col, uC2, st(.96, e)); col = mix(col, vec3(1.), st(1.42, e) * .8); if (!gl_FrontFacing) col *= .8;`,
  // standing column of light; P = streak repeats, softness, additive
  pillar: `float n = nz(vec2(x * uP.x, y * .12 - uT * .5)).b; float e = fc + (n - .5) * .35; col = mix(uC3, uC1, st(.22, e)); col = mix(col, uC2, st(.55, e)); a = st(.08, e) * mix(.75, 1., st(.5, e)); a *= 1. - smoothstep(.72, 1., y) * uP.y; a *= st(1. - uK, fc + .02); add = uP.z;`,
  // gentle shaft of light, three flat steps; P = repeats
  shaft: `float n = nz(vec2(x * uP.x, y * .1 - uT * .12)).b; float e = fc * .8 + (n - .5) * .3; a = st(.16, e) * .3 + st(.4, e) * .25 + st(.62, e) * .25; a *= smoothstep(0., .12, y) * (1. - smoothstep(.45, 1., y)); col = mix(uC1, uC2, st(.5, e)); add = .55;`,
  // spinning air or water; P = repeats, slant, speed, coverage
  vortex: `float n = nz(vec2(x * uP.x + y * uP.y - uT * uP.z, y * 1.3 - uT * .15)).r; float cut = 1. - uP.w; float ends = smoothstep(0., .14, y) * (1. - smoothstep(.8, 1., y)); float e = n * ends + ends * .08; a = st(cut + (1. - uK), e); col = mix(uC3, uC1, st(cut + .07, e)); col = mix(col, uC2, st(cut + .28, e)); if (!gl_FrontFacing) { col = mix(uC3, uC1, .55); a *= .75; }`,
  // crackling electric dome; P = scale, fill, seed
  static: `float fr = floor(uT * 11.); vec2 q = vec2(x * uP.x, y * uP.x * .5) + fr * vec2(.37, .61) * uP.z; q += (nz(q * .5).rr - .5) * .22; float c = nz(q).g; float ln = 1. - st(.045, c), ln2 = 1. - st(.12, c); float rim = 1. - fc; float gate = st(.38, nz(vec2(x * 2. + fr * .13, y)).r);
    ln *= gate; ln2 *= gate; col = mix(uC1, uC3, .35); a = uP.y + smoothstep(.45, 1., rim) * .4; col = mix(col, uC1, st(.72, rim)); a = max(a, st(.72, rim) * .75); col = mix(col, uC1, ln2); a = max(a, ln2 * .85); col = mix(col, uC2, ln); a = max(a, ln); a *= st(1. - uK, y + .02);`,
  // mirrored facets: a fake horizon slides over them
  mirror: `vec3 rf = reflect(-normalize(vV), n3); float s = rf.y * 1.7 + rf.x * .6 + uT * .12; float b = fract(s); col = mix(uC3, uC1, st(.32, b)); col = mix(col, uC2, st(.7, b)); col = mix(col, vec3(1.), line(b - .5, .05)); float rim = 1. - fc; a = .5 + .4 * st(.55, rim); col = mix(col, uC2, st(.78, rim)); a *= st(1. - uK, y + (nz(vec2(x * 3., y)).r - .5) * .12);`,
  // see-through spectre: bright rim and echo lines; P = line density, fill, dissolve
  ghost: `float rim = 1. - fc; float ec = line(fract(vW.y * uP.x - uT * 1.6) - .5, .09); a = uP.y + .75 * st(.52, rim) + ec * .16; col = mix(mix(uC3, uC1, .55), uC1, st(.36, rim)); col = mix(col, uC2, st(.7, rim)); a = clamp(a, 0., 1.); float dn = nz(vec2(vW.x + vW.z, vW.y) * .55).r; a *= st(uP.z, dn + .001); col = mix(col, uC2, line(dn - uP.z, .05) * step(.01, uP.z));`,
  // splash crown with torn lip; P = seed
  crown: `float n = nz(vec2(x * 2., uP.x)).r * .6 + abs(fract(x * 11.) - .5) * .8; float top = uK < .5 ? smoothstep(0., .4, uK) : 1. - smoothstep(.5, 1., uK) * .9; float lim = top * (.45 + .5 * n); float d = y / max(lim, .001); a = 1. - st(1., d); float s = nz(vec2(x * 4., y * .6 + uT * .8)).r; col = mix(uC1, uC3, st(.55, s) * (1. - d)); col = mix(col, uC2, st(.74, d + s * .2)); col = mix(col, uC3, st(.95, d) * .0); a *= gl_FrontFacing ? 1. : .8;`,
  // sweeping lamp beam, uv.y runs outward; P = fade
  beam: `float n = nz(vec2(x * 3., y * .3 - uT * .1)).b; float e = fc * (1. - y * .25) + (n - .5) * .16; col = mix(uC1, uC2, st(.52, e)); a = st(.1, e) * .34 + st(.36, e) * .26 + st(.62, e) * .4; a *= 1. - smoothstep(.55, 1., y) * uP.x; a *= uK; add = .45;`,
  // cel-shaded glass for shards, prisms and bells; P = glow, glint shift
  glass: `vec3 L = normalize(vec3(.4, .8, .45)); float l = dot(n3, L) * .5 + .5; float rim = 1. - fc; col = mix(uC3, uC1, st(.4, l)); col = mix(col, mix(uC1, uC2, .75), st(.74, l)); float g = fract(dot(vW, vec3(1.1, 1.7, .8)) + uP.y); col = mix(col, uC2, line(g - .5, .07) * .85); col = mix(col, uC2, st(.74, rim)); col += uC1 * uP.x; a = .9;`,
  // rolling sea face, uv.y trough to crest; P = foam amount
  wave: `float n = nz(vec2(x * 3., y * 1.1 - uT * .55)).r, m = nz(vec2(x * 5. + .3, y * 2. - uT * .9)).r; col = mix(uC3, uC1, st(.3, y + (n - .5) * .25)); col = mix(col, mix(uC1, uC2, .4), st(.6, y + (n - .5) * .4)); float str = line(fract(y * 5. - uT * .8 + n * .7) - .5, .05); col = mix(col, uC2, str * .7); col = mix(col, uC2, st(1. - uP.x * .55, y * .8 + m * .34)); a = .96 * st(.03, uK) * st(.02, y + n * .06);`,
  // metal or glass that glows and goes cold; P = heat 0..1, crust scale, dissolve 0..1, seed. The third colour is what it is when cold
  molten: `vec3 L = normalize(vec3(.4, .8, .45)); float l = dot(n3, L) * .5 + .5; vec2 q = vec2(vW.x + vW.z * .8, vW.y) * uP.y + uP.w; float n = nz(q * .5).r, c = nz(q).g; float heat = uP.x * 1.55 - .42 + (n - .5) * .5 + (1. - smoothstep(0., .16, c)) * .4 * uP.x + (fc - .5) * .3;
    vec3 cold = mix(uC3 * .5, uC3 * 1.5, st(.46, l)); cold = mix(cold, uC3 * 4. + .05, st(.84, l)); col = mix(cold, uC1 * .42, st(.12, heat)); col = mix(col, uC1, st(.32, heat)); col = mix(col, uC2, st(.64, heat)); col = mix(col, vec3(1.), st(.95, heat)); col *= mix(.74 + .26 * st(.42, l), 1., .6 * uP.x);
    float dn = nz(vec2(vW.x + vW.z, vW.y) * .45 + uP.w).r; a = st(uP.z * 1.02, dn + .001); col = mix(col, uC2, line(dn - uP.z, .05) * step(.01, uP.z));`,
  // a thing made of light, solid enough to hit with: hot middle, flat colour, a dark line at the edge; P.z = dissolve
  light: `float e = fc + (nz(vec2(vW.x + vW.z, vW.y * .5 - uT * .35)).b - .5) * .22; col = mix(uC3, uC1, st(.2, e)); col = mix(col, uC2, st(.6, e)); float dn = nz(vec2(vW.x + vW.z, vW.y) * .45).r; a = st(uP.z * 1.02, dn + .001); col = mix(col, uC2, line(dn - uP.z, .05) * step(.01, uP.z));`,
  // a shadow with a body: flat ink and a thin lit edge that crawls; P = edge width, boil in metres, dissolve
  shade: `float rim = 1. - fc, n = nz(vec2(vW.x + vW.z, vW.y - uT * .35) * .5).r, e = rim + (n - .5) * .28; col = mix(uC3, uC3 * 2.4 + uC1 * .1, st(.46, e)); col = mix(col, uC1, st(1. - uP.x, e)); a = .95 * st(uP.z * 1.02, n + .001); col = mix(col, uC2, line(n - uP.z, .05) * step(.01, uP.z));`,
  // the copy that steps out of a mirror: cold bands of sky and ground slide over it, a hard bright edge; P.x = dissolve
  double: `float up = n3.y * .62 + n3.x * .3 + n3.z * .18 + .06 * sin(vW.y * 5. + uT * 2.), rim = 1. - fc; col = mix(uC3, uC1, st(-.12, up)); col = mix(col, uC2, st(.46, up)); float g = fract(vW.y * .42 + vW.x * .16 + vW.z * .1 - uT * .55); col = mix(col, vec3(1.), max(line(g - .5, .05), line(g - .62, .015))); col = mix(col, uC3 * .4, st(.7, rim)); float dn = nz(vec2(vW.x + vW.z, vW.y) * .5).g; a = .97 * st(uP.x * .8, dn + .001);`,
  // the glass of a mirror: deep, two slanting gleams, rings where something has come through; P = ripple 0..1, cracked 0..1, seed
  looking: `vec2 p = vUv * 2. - 1.; float r = length(p), w = sin(r * 21. - uT * 13.), n = nz(p * .3 + uT * .02).r; vec2 q = p * (1. + w * uP.x * .05); col = mix(uC3, uC1, st(.52, q.y * .34 + .5 + (n - .5) * .5)); float g = fract(q.x * .5 + q.y * .3 + uT * .06); col = mix(col, uC2, max(line(g - .5, .075), line(g - .66, .02)) * .6); col = mix(col, uC2, st(.62, w) * uP.x * (1. - r) * 1.2); float c = nz(p * .5 + uP.z).g; col = mix(col, uC2, (1. - st(.05 * uP.y + .004, c)) * step(.01, uP.y)); col = mix(col, uC3 * .4, st(.9, r)); a = .97 * step(r, uK);`,
  // a thin lens: next to nothing in the middle, a bright line round it, one curved gleam; P.x = how much light is in it
  lens: `float rim = 1. - fc, g = line(fract(vUv.x * 2. + vUv.y * .8 + uT * .1) - .5, .05); a = .14 + uP.x * .3 + .75 * st(.58, rim) + g * .4; col = mix(uC1, uC2, clamp(st(.58, rim) + uP.x * .45 + g, 0., 1.)); col = mix(col, uC3, st(.9, rim)); a = clamp(a, 0., 1.) * uK;`,
  // a curtain of flame running along a line, x along it and y up; P = repeats, seed, how far the front has come, how far the end has followed (both 0..1.4)
  curtain: `float on = (1. - smoothstep(uP.z - .16, uP.z, x)) * smoothstep(uP.w - .3, uP.w, x), lip = smoothstep(uP.z - .24, uP.z - .05, x) * on; float n = nz(vec2(x * uP.x + uP.y, y * .5 - uT * 1.3)).r * .62 + nz(vec2(x * uP.x * 2.3 - uP.y, y * .8 - uT * 2.1)).r * .38; float ends = smoothstep(0., .07, x) * (1. - smoothstep(.93, 1., x)); float e = n * 1.12 + (1. - y) * (.72 + lip * .32) - .2 - y * y * y * .55 - (1. - on * uK) * 1.9 - (1. - ends) * .75; a = st(.5, e); col = mix(uC3, uC1, st(.62, e)); col = mix(col, uC2, st(.86, e)); col = mix(col, vec3(1.), st(1.18, e) * .9);`,
  // low sheet of water over the arena
  sheet: `float n = nz(vW.xz * .16 + uT * .03).g, m = nz(vW.xz * .11 - uT * .02).r; float r = length(vUv - .5) * 2.; col = mix(uC3, uC1, st(.45, m)); col = mix(col, uC2, 1. - st(.07, n)); a = .62 + .3 * (1. - st(.07, n)); a *= 1. - smoothstep(.72, 1., r + (m - .5) * .2); a *= uK;`,
};

// ---- cards: small instanced pictures that face the lens (js/vfx/status.js, `card`). id = which of them, k = how far through its life
const CARD = 'float id = floor(vI), k = fract(vI); vec2 p = vUv * 2. - 1.; float r = length(p);\n';
export const CARD_MODES = {
  // one lick of flame, foot at y = 0: white heart, yellow, orange, a dark lip; it lets go of the body and burns out from the foot up
  lick: `float n = nz(vec2(p.x * .24 + id * .31, y * .36 - uT * .8)).r - .5, sw = sin(y * 3.6 - uT * 6.5 + id * 2.1), sd = mod(id, 2.) * 2. - 1.; float X = p.x + sw * .34 * y * y + n * .5 * y, w = .98 * sqrt(min(1., y * 5. + .12)) * pow(max(1. - y, 0.), .85), d = abs(X) / max(w, .001);
    float Y = y * 1.55, X2 = p.x - sd * (.42 + .3 * y) + sw * .2 * y, d2 = abs(X2) / max(.5 * sqrt(min(1., Y * 5. + .1)) * pow(max(1. - Y, 0.), .8), .001); d = min(min(d, d2) + n * .5 * y + max(0., (k - .5) * 1.9 - y) * 5., 3.);
    a = 1. - st(1., d); col = mix(vec3(1.), uC2, st(.16, d + y * .9)); col = mix(col, uC1, st(.52, d + y * .5)); col = mix(col, uC3, st(.8, d));`,
  // a dream on its way up: a film of lilac, a hard rim, one gleam, and an eye asleep in it; at the end the rim flies apart
  dream: `p += .04 * vec2(sin(uT * 2.6 + id * 2.), cos(uT * 2.2 + id * 3.)) * (1. + p.yx); r = length(p); float an = atan(p.y, p.x) / TAU, pop = smoothstep(.9, 1., k), R = .74 + .22 * pop; float rim = abs(r - R) / (.13 * (1. - pop * .7)); float lid = abs(p.y + .2 - .78 * p.x * p.x) * .8 + step(.5, abs(p.x)) * 9.; lid = min(lid, .02 + min(seg(p, vec2(0., -.2), vec2(0., -.36)), min(seg(p, vec2(-.28, -.13), vec2(-.38, -.27)), seg(p, vec2(.28, -.13), vec2(.38, -.27)))));
    float film = 1. - st(R, r), eye = (1. - st(.07, lid)) * (1. - step(.001, pop)), gl = (1. - st(.075, abs(r - .53))) * step(abs(an - .34), .075); a = film * .42 * (1. - pop); col = mix(uC1, uC2, st(-.1, p.y + p.x * .5) * .35); col = mix(col, uC3, eye); a = max(a, eye); float e = (1. - st(1., rim)) * mix(1., step(.42, fract(an * 7. + id * .3)), step(.001, pop)); col = mix(col, mix(uC2, uC3, st(.62, rim)), e); a = max(a, e); col = mix(col, vec3(1.), gl); a = max(a, gl * (1. - pop));`,
  // one of our letters, snapped in two: the halves slide apart and come back, and never quite meet; P.x = how far apart
  glyph: `vec2 N = vec2(.5, .866); float g = uP.x * (.65 + .35 * sin(uT * 3. + id * 1.7)), cut = dot(p, N) + sin(p.x * 8. + id * 2.) * .06, sd = cut > 0. ? 1. : -1.; vec2 q = p - N * sd * g + vec2(N.y, -N.x) * sd * g * .8; float on = step(0., (dot(q, N) + sin(q.x * 8. + id * 2.) * .06) * sd), ink = 0.; vec4 m = vec4(0.); float cell = 14. + mod(id, 4.); vec2 at = vec2(mod(cell, 8.), floor(cell / 8.));
    for (int i = 0; i < 5; i++) { vec2 o = i == 0 ? vec2(0.) : (i < 3 ? vec2(float(i * 2 - 3), 0.) : vec2(0., float(i * 2 - 7))) * .15; vec2 u = (q + o) * .55; if (max(abs(u.x), abs(u.y)) > .49) continue; vec4 h = textureLod(uMap, (at + vec2(u.x + .5, .5 - u.y)) / vec2(8., 4.), 0.); if (i == 0) m = h; ink = max(ink, h.r); }
    ink = st(.4, ink) * on; float f = st(.4, m.r) * on; a = max(ink, f) * (1. - k); col = mix(uC3, mix(mod(id, 2.) > .5 ? vec3(1., .69, .25) : uC1, uC2, st(.5, m.g)), f);`,
};
for (const m in CARD_MODES) SHELL_MODES[m] = CARD + CARD_MODES[m];
Object.assign(SHELL_MODES, {
  // rock salt: flat faces, white on top, green-grey at the side, olive in the shade
  salt: `vec3 L = normalize(vec3(.35, .85, .4)); float l = dot(n3, L) * .5 + .5; col = mix(mix(uC3, uC1, .4), uC1, st(.4, l)); col = mix(col, mix(uC1, uC2, .6), st(.62, l)); col = mix(col, uC2, st(.8, l)); float g = fract(dot(vW, vec3(1.7, 1.1, 1.3)) * 1.4); col = mix(col, vec3(1.), line(g - .5, .06) * st(.42, l));`,
});

// ---- ribbons. vUv.x = 0..1 along, vUv.y = -1..1 across, vI = strand 0..1; uP.xy = visible tail and head
const RIB = 'float u = vUv.x, s = vUv.y, d = abs(s); float vis = step(uP.x, u) * step(u, uP.y);\n';
export const RIBBON_MODES = {
  bolt: `d = abs(s); a = (1. - st(.97, d)) * vis; col = mix(uC2, uC1, st(.36, d)); col = mix(col, uC3, st(.7, d));`,
  // the same, small, on a body: more yellow than white, and a broad dark edge, so that it is still there on pale sand
  arc: `a = (1. - st(.97, d)) * vis; col = mix(uC2, uC1, st(.2, d)); col = mix(col, uC3, st(.56, d));`,
  water: `float n = nz(vec2(u * uP.z - uT * 1.7, s * .22 + vI * .3)).r, m = nz(vec2(u * uP.z * 1.7 - uT * 2.6, s * .35)).r; float e = d + (n - .5) * .34; a = (1. - st(.86, e)) * vis; col = mix(uC1, uC3, st(.15, -s + (n - .5) * .5)); col = mix(col, uC2, st(.66, m + (s > 0. ? .12 : -.1))); col = mix(col, uC2, line(s - .42 + (n - .5) * .3, .07)); col = mix(col, uC3 * .7, st(.74, e));`,
  trail: `float k = clamp((u - uP.x) / max(uP.y - uP.x, .001), 0., 1.); float w = k * (2. - k); float n = nz(vec2(u * uP.z, vI + s * .2)).b; float e = d / max(w, .001) + (1. - k) * n * .7; a = (1. - st(1., e)) * vis; col = mix(uC2, uC1, st(.42, e)); col = mix(col, uC3, st(.8, e));`,
  thread: `float w = .55 + .45 * sin(u * 40. - uT * 9. + vI * 20.); a = (1. - st(.5 * w + .3, d)) * vis; col = mix(uC2, uC1, st(.36, d)); add = .25;`,
  prism: `float h = vI; vec3 sp = clamp(abs(fract(h * .82 + vec3(0., .667, .333)) * 6. - 3.) - 1., 0., 1.); sp = mix(sp, vec3(1.), .12); float fl = nz(vec2(u * 2. - uT * 2.5, h)).b; float e = d + (fl - .5) * .16; a = (1. - st(.95, e)) * vis; col = mix(vec3(1.), sp, st(.26, d)); col = mix(col, sp * .55, st(.74, d));`,
  ray: `float n = nz(vec2(u * 1.6 - uT * 2.4, s * .16)).b; float e = d + (n - .5) * .26; a = (1. - st(.9, e)) * vis; col = mix(vec3(1.), uC2, st(.24, e)); col = mix(col, uC1, st(.46, e)); col = mix(col, uC3, st(.76, e));`,
  air: `float n = nz(vec2(u * uP.z - uT * 2.2, vI * .7 + s * .1)).b; float w = sin(clamp((u - uP.x) / max(uP.y - uP.x, .001), 0., 1.) * 3.1416); a = (1. - st(w, d)) * vis * st(.25, n); col = mix(uC2, uC1, st(.4, d)); a *= .85;`,
  // a rope of molten glass: white heart, orange body, dark skin that tears as it runs; P.z = repeats, P.w = how much skin
  molten: `float n = nz(vec2(u * uP.z - uT * 1.25, s * .2 + vI * .4)).r, m = nz(vec2(u * uP.z * 1.9 - uT * 1.7, s * .4 + .3)).r; float e = d + (n - .5) * .32; a = (1. - st(.9, e)) * vis; float heat = 1.2 - e * .75 - uP.w * u * .6 + (m - .5) * .7; col = mix(uC3 * .35, uC3, st(.1, heat)); col = mix(col, uC1, st(.32, heat)); col = mix(col, uC2, st(.72, heat)); col = mix(col, vec3(1.), st(1.02, heat)); col = mix(col, uC3 * .6, st(.8, e));`,
  // a line burnt into the ground: white at its head, amber, then char with embers in it; P.z = 0..1 the whole of it glows again
  burn: `float k = clamp((uP.y - u) * 3., 0., 1.), n = nz(vec2(u * 9., s * .2)).r, f = nz(vec2(u * 14. - uT * .2, .5)).a, e = d + (n - .5) * .45, w = mix(.95, .7, k); a = (1. - st(w, e)) * vis; float heat = max(1. - k * 1.25, uP.z) + (f - .5) * .3; col = mix(uC3 * .3, uC3, st(.12, heat)); col = mix(col, uC1, st(.28, heat) * (1. - st(.74 * w, e))); col = mix(col, uC2, st(.6, heat) * (1. - st(.5 * w, e))); col = mix(col, vec3(1.), st(.84, heat) * (1. - st(.28, e)));`,
  // two-ply string, pale with a dark edge; P.z = twists
  cord: `float tw = fract(u * uP.z + s * .35); a = (1. - st(.97, d)) * vis; col = mix(uC1, uC2, st(.5, tw)); col = mix(col, uC3, st(.6, d));`,
  ink: `float n = nz(vec2(u * uP.z + uT * .25, s * .2 + vI)).r; float e = d + (n - .5) * .6; float w = 1. - smoothstep(.75, 1., u) * .8; a = (1. - st(.8 * w, e)) * vis; col = mix(uC3, uC1, st(.55 * w, e)); col = mix(col, uC2, line(e - .62 * w, .04));`,
};

// ---- body skins: drawn over a live omen, revealed from the feet up. y01 = 0 at the feet, 1 at the crown
const SKIN = 'float y01 = (vW.y - uP.x) / max(uP.y, .01); vec3 n3 = normalize(vN); float fc = abs(dot(n3, normalize(vV))), rim = 1. - fc; vec2 q = vec2(vW.x + vW.z * .7, vW.y) / max(uP.y, .01); float n = nz(q * .55 + uP.w).r; float lv = uK * 1.35 - .18 - y01 + (n - .5) * .28; float inside = st(0., lv);\n';
const FACE = 'float face = uFace.w > 0. ? st(uFace.w, distance(vW, uFace.xyz) + (n - .5) * .5 * uFace.w) : 1.;\n';
export const SKIN_MODES = {
  ink: `float drip = nz(vec2(q.x * 1.6, q.y * .2 + uT * .06)).b; col = mix(uC3, uC1, st(.62, rim)); col = mix(col, uC2, st(.84, rim)); col = mix(col, uC1 * .8, line(drip - .8, .04)); col = mix(col, uC2, 1. - st(.045, lv)); a = inside * uP.z;`,
  gold: `float w = line(fract(y01 * 3. - uT * .9) - .5, .06); col = mix(uC1, uC2, st(.5, rim)); a = inside * (.32 + .5 * st(.6, rim) + w * .5); col = mix(col, uC2, w); float e = (1. - st(.06, lv)) * inside; col = mix(col, vec3(1.), e); a = max(a, e) * uP.z; add = .35;`,
  white: `col = mix(uC2, uC1, st(.72, rim)); a = inside * uP.z; col = mix(col, vec3(1.), (1. - st(.06, lv)));`,
  glass: `float c = nz(q * .8 + uP.w).g; vec3 L = normalize(vec3(.4, .8, .45)); float l = dot(n3, L) * .5 + .5 + (nz(q * .8 + uP.w + .03).g - .5) * .5; col = mix(uC3, uC1, st(.36, l)); col = mix(col, uC2, st(.82, l)); float cr = 1. - st(.035, c); col = mix(col, uC2, cr); float g = line(fract(q.x + q.y * 1.4 - uT * .18) - .5, .05); col = mix(col, vec3(1.), g); a = inside * (.62 + .3 * max(max(cr, g), st(.6, rim))) * uP.z;`,
  mirror: `vec3 rf = reflect(-normalize(vV), n3); float b = fract(rf.y * 1.5 + rf.x * .8 + uT * .1); col = mix(uC3, uC1, st(.3, b)); col = mix(col, uC2, st(.62, b)); a = inside * .82 * uP.z; col = mix(col, vec3(1.), max(st(.8, rim), 1. - st(.04, lv)));`,
  steel: `vec3 rf = reflect(-normalize(vV), n3); float b = rf.y * .5 + .5; col = mix(uC3, uC1, st(.35, b)); col = mix(col, uC2, st(.72, b)); float g = line(fract(q.y * .8 - uT * .7) - .5, .05); col = mix(col, vec3(1.), g); a = inside * (.55 + g * .4) * uP.z;`,
  fire: `float f = nz(vec2(q.x * .9, q.y * .6 - uT * .8)).r; float e = f * .8 + (1. - y01) * .5; col = mix(uC3, uC1, st(.55, e)); col = mix(col, uC2, st(.85, e)); a = inside * st(.42, e) * uP.z; add = .3;`,
  // light caught on the edges of a body that stands in the dark; it only ever adds. P.z = strength
  lit: `float top = n3.y * .5 + .5, e = st(.56, rim + (top - .5) * .26); col = mix(uC1, uC2, st(.76, rim)) * e + uC1 * (.07 + .09 * st(.6, top)) * (1. - e); a = uP.z * clamp(uK, 0., 1.); add = 1.;`,
  crust: `float c = nz(q * 1.7 + uP.w).g; col = mix(uC1, uC2, st(.28, c)); col = mix(col, uC3, 1. - st(.07, c)); a = inside * st(.4, nz(q * .9).r + (1. - y01) * .4) * uP.z;`,
  // ---- what the six statuses paint on a body (js/vfx/status.js). uFace = a ball round the face that stays as it is, uKick = 1..0 after a blow
  // burnt: char in patches, its cracks still alight, an ember edge that eats its way on
  char: FACE + `float m = nz(q * .62 + uP.w).r + (.45 - y01) * .3 + uKick * .16, d = m - .46, c = nz(q * 1.35 + uP.w).g, h = .5 + .5 * sin(uT * 2.6 + n * 16.) + uKick; col = mix(uC3, uC1, 1. - st(.09 + .07 * h, c)); col = mix(col, uC2, 1. - st(.05 * h, c)); col = mix(col, uC1, 1. - st(.1, d)); col = mix(col, uC2, 1. - st(.04, d)); a = inside * st(0., d) * face; float g = inside * st(.66, rim) * (1. - a); col = mix(col, uC1, g); a = max(a, g * .75) * uP.z;`,
  // salt rot: a cracked pan of dirty salt that creeps up the body behind a white lip, with spots of it further on
  rot: FACE + `float c = nz(q * 1.7 + uP.w).g, c2 = nz(q * 3.6 + uP.w).g, g = nz(q * 1.9 + .3).a; col = mix(uC1 * .7, uC1, st(.36, g)); col = mix(col, mix(uC1, uC2, .8), st(.36, c) * st(.4, g)); col = mix(col, uC1 * .62, (1. - st(.09, c2)) * st(.3, c)); col = mix(col, uC3, 1. - st(.13, c)); float w = 1. - st(.035, lv); col = mix(col, uC2, w * inside); float o = st(.79, nz(q * 1.05 + .4).r) * st(-.42, lv) * (1. - inside); col = mix(col, mix(uC2, uC1, st(.9, nz(q * 1.05 + .4).r)), o); a = max(inside, o) * face * uP.z;`,
  // asleep: a blanket of night drawn up over the body, with small stars in it; its hem rises and falls with the breath (uK = how high it lies)
  dusk: FACE + `float h = y01 - uK + .028 * sin(q.x * 10. + uT * .9) + .016 * sin(q.x * 23. - uT * 1.2); vec2 g = q * 6.5; g.y -= uT * .07; vec2 id = floor(g), f = fract(g) - .5; float s = h1(dot(id, vec2(7.31, 3.17))); f -= (vec2(h1(s * 9.), h1(s * 5.)) - .5) * .4; float t = (.6 + .4 * sin(uT * 1.9 + s * 40.)) * step(.5, s), ar = abs(f.x * f.y) * 26. + length(f) * 2.7; float star = 1. - st(.95 * t, ar); col = mix(uC3, uC1, st(-.2, h) * .55 + st(.6, rim) * .45); col = mix(col, vec3(1., .96, .8), star * step(.01, t)); float hem = 1. - st(.03, abs(h + .03)); col = mix(col, uC2, hem); a = (1. - st(0., h)) * mix(.82, 1., max(star, hem)) * face * uP.z;`,
  // glazed: the body cut into flat faces of stormglass, bright along every edge; a sheen goes over it, and after a blow it is full of cracks
  glaze: FACE + `vec3 w = n3 * 1.55 + (vec3(nz(q * .5 + uP.w).r, nz(q * .5 + uP.w + .4).r, n) - .5) * .5, cl = floor(w + .5), f = normalize(cl + n3 * .12), ed = abs(fract(w) - .5); float l = dot(f, normalize(vec3(.4, .8, .45))) * .5 + .5, e = min(ed.x, min(ed.y, ed.z)), fw = 1. - st(.035, e); col = mix(uC3, uC1, st(.34, l + h1(dot(cl, vec3(1.3, 2.7, 4.1))) * .22)); col = mix(col, mix(uC1, uC2, .55), st(.72, l)); col = mix(col, uC2, st(.93, l)); col = mix(col, uC2, fw * .9);
    float g = fract(q.x * .42 + q.y * .6 - uT * .26 - uKick * .9), sh = max(line(g - .5, .035), line(g - .57, .012)); col = mix(col, vec3(1.), sh); float c = 1. - st(.07 * uKick + .001, nz(q * .75 + uP.w).g); c *= step(.02, uKick); col = mix(col, vec3(1.), c); col = mix(col, uC2, st(.74, rim)); float lip = (1. - st(.09, lv)) * step(lv, .2); col = mix(col, vec3(1.), lip); a = inside * mix(.42, .84, max(face, max(max(fw, sh), c))) * uP.z;`,
  // seeing double: the outline of the body stands beside it (P.w = how far, in metres), behind it, and swings from one side to the other
  twin: `float e = line(fract(vW.y * 5. / max(uP.y, .6) - uT * .7) - .5, .1); col = mix(uC1, uC3, e * .35); col = mix(col, uC2, st(.52, rim)); a = clamp(uK, 0., 1.) * mix(.62, .95, st(.52, rim)) * uP.z;`,
};

// ---- full-screen overlay
export const OVERLAY_FRAG = HEAD + `
uniform vec2 uC; uniform float uAspect, uLines, uDir, uFlash, uVig, uBars, uStep, uHaze; uniform vec3 uLineCol, uFlashCol, uVigCol, uHazeCol;
void over(inout vec3 col, inout float a, vec3 c, float k){ float n = k + a * (1. - k); col = (c * k + col * a * (1. - k)) / max(n, 1e-4); a = n; }
void main(){ vec2 p = vUv * 2. - 1.; vec2 q = (p - uC) * vec2(uAspect, 1.); float r = length(q), an = atan(q.y, q.x) / TAU; vec3 col = vec3(0.); float a = 0.;
  float hz = nz(p * vec2(.35, .5) + vec2(uT * .02, 0.)).r; float he = smoothstep(1., 1.5, length(p * vec2(1., .95)) + (hz - .5) * .45) * uHaze; over(col, a, uHazeCol, he);
  float v = smoothstep(.5, 1.75, length(p * vec2(1., .92))) * uVig; over(col, a, uVigCol, v);
  float N = 84., id = floor(an * N), f = abs(fract(an * N) - .5) * 2., rnd = h1(id + uStep * 13.7), r0 = mix(1.35, .72, h1(id * 3.1 + uStep)) * mix(1.2, .8, uLines); float w = clamp((r - r0) * .9, 0., .95); float ln = step(.45, rnd) * (1. - st(w, f)) * step(r0, r);
  float M = 46., row = floor((p.y * .5 + .5) * M), g = abs(fract((p.y * .5 + .5) * M) - .5) * 2., h = h1(row + uStep * 5.3), sx = fract(p.x * .22 * uDir - uT * (2.4 + h * 2.) + h); float hl = step(.52, h) * (1. - st((1. - sx) * .7 * smoothstep(.12, .5, abs(p.y)), g)) * step(sx, .75);
  float L = (abs(uDir) > .5 ? hl : ln) * clamp(uLines * 1.4, 0., 1.); over(col, a, uLineCol, L * .92);
  over(col, a, uFlashCol, uFlash * mix(1. - smoothstep(.1, 1.5, r), 1., uFlash * uFlash * .7)); float b = step(1. - uBars, abs(p.y)); over(col, a, vec3(.02, .03, .05), b);
  if (a < .004) discard; gl_FragColor = vec4(col, 1.);
  #include <colorspace_fragment>
  gl_FragColor = vec4(gl_FragColor.rgb * a, a); }`;

// ---- impact frames: one flat, two-ink manga panel per aspect. Drawn over the finished picture with the depth buffer wiped, so the fighters
// (and whatever is hitting them) can be inked back in on top. uStyle follows INK_STYLE; uC = where the blow lands
export const INK_STYLE = { storm: 0, tide: 1, ember: 2, bloom: 3, stone: 4, gale: 5, glass: 6, iron: 7, gloom: 8, dawn: 9, echo: 10, fang: 11, jaws: 12, charge: 13 };
export const INK_FRAG = HEAD + `
uniform vec2 uC; uniform float uAspect, uStep, uStyle;
float spikes(float an, float r, float N, float R0, float jit, float k){ float i = mod(floor(an * N), N), f = abs(fract(an * N) - .5) * 2., R = R0 * (.65 + .7 * h1(i + jit)); return max(1. - st(R, r), step(R, r) * (1. - st(1. - clamp((r - R) * k, 0., 1.), f))); }
void main(){ vec2 p = vUv * 2. - 1.; vec2 q = (p - uC) * vec2(uAspect, 1.); float r = length(q), an = fract(atan(q.y, q.x) / TAU + 1.), j = uStep * 3.; vec3 ink = uC3 * .32, mid = uC1, hot = uC2, col = ink; float m = 0., h = 0.;
  if (uStyle < .5) { float z = (abs(fract(r * 2.6 + .1) - .5) - .25) * .075 / (.35 + r); m = spikes(an + z, r, 17., .34, j, .62); h = spikes(an - z * .8, r, 17., .17, j, .85); }
  else if (uStyle < 1.5) { float x = q.x * .9 + .3 * sin(j), lift = (r * 1.15 - q.y * .35) * 1.7; float a1 = an * 6. + r * .55 + floor(lift) * .37, t = fract(a1); float curl = t < .72 ? pow(t / .72, 2.2) : pow((1. - t) / .28, .6); float b = lift - curl * .42 + nz(q * .35).r * .22, f = fract(b); m = st(.3, f); h = max(st(.8, f), 1. - st(.55, b)); h = max(h, (1. - st(.035, abs(f - .52 - .05 * sin(a1 * 19.)))) * step(.5, b)); m = max(m, 1. - st(1., b)); m *= st(-9., x); }
  else if (uStyle < 2.5) { float n = nz(vec2(q.x * .55 + j * .07, q.y * .26 - j * .11)).r; float e = length(q * vec2(1.25, q.y > 0. ? .52 : 1.5)) - n * .85; m = 1. - st(.34, e); h = 1. - st(-.02, e); float tn = nz(vec2(q.x * .8 + 3., q.y * .22 - j * .13)).r; m = max(m, st(.42, tn - r * .28 + q.y * .1)); h = max(h, st(.62, tn - r * .3 + q.y * .1)); m = max(m, step(.93, nz(vec2(q.x * 1.3, q.y * .5 - j * .2)).a) * step(0., q.y + .3)); }
  else if (uStyle < 3.5) { float a1 = an * 9., pt = pow(abs(cos((fract(a1) - .5) * 3.1416)), .55), pt2 = pow(abs(cos((fract(a1 + .5) - .5) * 3.1416)), .55); m = 1. - st(.98 * pt2, r); h = 1. - st(.62 * pt, r); m = max(m, spikes(an + .5 / 18., r, 9., .9, j, .55)); h *= st(.035, abs(fract(a1) - .5) * r); }
  else if (uStyle < 4.5) { vec4 c = nz(q * .3 + j * .013); float cr = st(.09 + r * .03, c.g); float tone = nz(floor(q * 3.) * .13).a; m = cr * st(.3, 1.25 - r * .55 + tone * .25); h = cr * st(.55, 1.22 - r + c.r * .25); }
  else if (uStyle < 5.5) { float s = fract(an * 5. + log(r + .12) * .85 + j * .01), t = fract(an * 23. + log(r + .12) * 3.6); m = 1. - st(.52, s); h = 1. - st(.2, s); h = max(h, 1. - st(.2, r)); m = max(m, (1. - st(.12, t)) * .999); }
  else if (uStyle < 6.5) { float N = 11., a1 = an * N, i = mod(floor(a1), N), lo = (fract(a1) - .5) * TAU / N, c = cos(lo + (h1(i + 3.) - .5) * .7), ring = r * c * (1.5 + h1(i * 1.7) * .9), k = floor(ring); float t = h1(i * 3.1 + k * 7.7 + floor(j)); m = step(.3, t + (1.2 - r) * .3); h = step(.62, t + (.9 - r) * .5); float e = min(abs(fract(a1) - .5) * -2. + 1., 1.) * r; float cut = max(1. - st(.035, e), 1. - st(.04, fract(ring))); m *= 1. - cut; h *= 1. - cut; mid = mix(uC1, .55 + .45 * cos(TAU * (t + vec3(0., .33, .67))), .4); }
  else if (uStyle < 7.5) { float N = 7., a1 = (floor(an * N) + .5) / N * TAU + (h1(floor(an * N) + 9.) - .5) * .5; vec2 u = vec2(cos(a1), sin(a1)); float x = dot(q, u), y = abs(dot(q, vec2(-u.y, u.x))); m = 1. - st(.16 + x * .05, y); h = 1. - st(.075, y); h = max(h, spikes(an, r, 38., .24, j, 2.2)); m = max(m, 1. - st(.4, r)); }
  else if (uStyle < 8.5) { float a2 = an + sin(r * 5.5 + j) * .028 / (.4 + r); float i = floor(a2 * 13.), f = abs(fract(a2 * 13.) - .5) * 2.; float w = .1 + .62 * smoothstep(.1, 1.5, r) + (h1(i) - .5) * .3; m = st(w, f) * st(.16, r); h = m * st(w + .28, f) * (1. - st(1.05, r)); float eye = length(q * vec2(.42, 1.)); h = max(h, 1. - st(.13, eye)); m = max(m, 1. - st(.17, eye)); }
  else if (uStyle < 9.5) { float f = abs(fract(an * 15.) - .5) * 2.; m = st(.12, f); h = st(.52, f); h = max(h, 1. - st(.34, r)); float ring = abs(r - .43); h *= st(.03, ring); m = max(m, 1. - st(.03, ring)); }
  else if (uStyle < 10.5) { float R = r * 3.1 - j * .05, i = floor(R), f = fract(R); float dash = step(mod(i, 2.) * .16, fract(an * (10. + i * 5.) + i * .3)); m = dash * (1. - st(.62, f)); h = dash * (1. - st(.24 + .3 / (1. + i), f)); }
  else if (uStyle > 12.5) { float t = abs(fract(an * 11. + .1 * sin(j)) - .5) * 2., big = .62 + .5 * t * (.7 + .5 * h1(floor(an * 11. + .5) + 2.)); m = 1. - st(big, r); h = 1. - st(big * .62, r); m = max(m, (1. - st(big + .16, r)) * st(big + .09, r)); float ln = abs(fract(an * 72.) - .5) * 2.; m = max(m, st(.7, ln) * st(big + .3, r)); }
  else if (uStyle > 11.5) { float side = sign(q.y), i = floor(q.x * 3.1 + side * .25), f = abs(fract(q.x * 3.1 + side * .25) - .5) * 2., gum = .5 + q.x * q.x * .11; float tooth = gum - (.42 + .14 * h1(i + side * 5.)) * pow(1. - f, .8); float y = abs(q.y); m = st(gum + .05, y); h = st(tooth, y) * (1. - st(gum, y)); m = max(m, st(.9, abs(fract(an * 40.) - .5) * 2.) * st(.2, r) * (1. - st(tooth, y))); }
  else { float c = .62, s = .785; vec2 k = vec2(c * q.x + s * q.y, -s * q.x + c * q.y); float hatch = abs(fract(k.x * 13. + nz(k * .2).r * .3) - .5) * 2.; m = st(.72, hatch) * st(.35, abs(k.y) + nz(vec2(k.x, .3)).b * .5) * .999; for (int i = -1; i < 2; i++) { float o = float(i) * .42, l = 1.25 - abs(float(i)) * .3, w = .16 * (1. - pow(clamp(abs(k.y - o * .3) / l, 0., 1.), 1.6)), d = abs(k.x - o + k.y * k.y * .1); h = max(h, (1. - st(w, d)) * step(.012, w)); m = max(m, (1. - st(w + .055, d)) * step(.012, w)); } }
  // screentone: ink dots eat into the flat colour toward the edge of the panel
  vec2 g = mat2(.8, -.6, .6, .8) * p * vec2(uAspect, 1.) * 26.; float dots = 1. - st(clamp((r - .55) * .42, 0., .52), length(fract(g) - .5));
  col = mix(ink, mix(mid, ink, dots), m); col = mix(col, hot, h * (1. - dots * .85)); gl_FragColor = vec4(col, 1.);
  #include <colorspace_fragment>
}`;
export const V_INK = 'varying vec2 vUv; varying vec3 vN, vV, vW; varying float vI; void main(){ vUv = uv; vN = vV = vW = vec3(0.); vI = 0.; gl_Position = vec4(position.xy * 2., .99999, 1.); }';
/** Two-ink drawing of a body or prop for the impact frame: light side in the hot tone, shade in ink, a lit rim in the aspect colour. */
export const cutoutMaterial = (colours, uniforms, lum = .5) => new THREE.ShaderMaterial({
  uniforms, defines: { LUM: lum.toFixed(2) }, vertexColors: colours, side: THREE.FrontSide, transparent: true, blending: THREE.NoBlending, depthTest: true, depthWrite: true,
  vertexShader: `varying vec3 vN, vV; varying float vL;
#include <skinning_pars_vertex>
void main(){ vec4 p = vec4(position, 1.); vec3 n = normal; vL = LUM;
  #ifdef USE_COLOR
    vL = dot(pow(max(color.rgb, 0.), vec3(.4545)), vec3(.35, .5, .15));
  #endif
  #ifdef USE_SKINNING
    mat4 sm = getBoneMatrix(skinIndex.x) * skinWeight.x + getBoneMatrix(skinIndex.y) * skinWeight.y + getBoneMatrix(skinIndex.z) * skinWeight.z + getBoneMatrix(skinIndex.w) * skinWeight.w; sm = bindMatrixInverse * sm * bindMatrix; p = sm * p; n = mat3(sm) * n;
  #endif
  #ifdef USE_INSTANCING
    p = instanceMatrix * p; n = mat3(instanceMatrix) * n;
  #endif
  vec4 w = modelMatrix * p; vN = normalize(mat3(modelMatrix) * n); vV = cameraPosition - w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
  fragmentShader: `uniform vec3 uC1, uC2, uC3, uSun; varying vec3 vN, vV; varying float vL; void main(){ vec3 n = normalize(vN); float l = dot(n, uSun), rim = 1. - abs(dot(n, normalize(vV))); vec3 ink = uC3 * .32; vec3 c = mix(ink, uC1, step(.62, l * .45 + vL * .75)); c = mix(c, uC2, step(.86, l * .45 + vL * .75)); c = mix(c, uC2, step(.74, rim) * step(-.1, l)); c = mix(c, ink, step(.74, rim) * step(l, -.1)); gl_FragColor = vec4(c, 1.);
    #include <colorspace_fragment>
  }`,
});

// ---- vertex shaders
const VCOMMON = 'varying vec2 vUv; varying vec3 vN, vV, vW; varying float vI; uniform vec4 uP; uniform float uK, uT;\n';
const V_DECAL = VCOMMON + `attribute float aH; void main(){ vUv = uv; vI = 0.; vec4 w = modelMatrix * vec4(position, 1.); w.y += aH; vW = w.xyz; vN = vec3(0., 1., 0.); vV = cameraPosition - vW; gl_Position = projectionMatrix * viewMatrix * w; gl_Position.z -= .0007 * gl_Position.w; }`;
const V_BILL = VCOMMON + `uniform float uRot, uPush; uniform vec2 uStretch, uOff; void main(){ vUv = uv; vI = 0.; vec4 c = modelMatrix * vec4(0., 0., 0., 1.); float s = length(modelMatrix[0].xyz); vec4 mv = viewMatrix * c; float ca = cos(uRot), sa = sin(uRot); vec2 q = (position.xy * uStretch + uOff) * s; q = vec2(ca * q.x - sa * q.y, sa * q.x + ca * q.y);
  float k = 1. - uPush / max(-mv.z, uPush * 1.5 + .01); mv.xyz *= k; mv.xy += q * k; vW = vec3(c.x, dot(viewMatrix[1].xyz, mv.xyz - viewMatrix[3].xyz), c.z); vN = vec3(0., 0., 1.); vV = vN; gl_Position = projectionMatrix * mv; }`;
const V_SHELL = VCOMMON + `void main(){ vUv = uv; vI = 0.; vec4 p = vec4(position, 1.); vec3 n = normal;
  #ifdef FLAME
    float fl = sin(uv.y * 9. - uT * 13. + uv.x * 12.566) * .09 + sin(uv.y * 17. - uT * 19. + uv.x * 25.13) * .05; p.xz *= 1. + fl * uv.y * 1.6;
  #endif
  #ifdef BOIL
    p.xyz += n * (.5 + .5 * sin(p.y * 13. - uT * 8. + p.x * 11. + p.z * 7.)) * uP.y;
  #endif
  #ifdef USE_INSTANCING
    p = instanceMatrix * p; n = mat3(instanceMatrix) * n;
    #ifdef CARD
      vI = float(gl_InstanceID) + clamp(length(instanceMatrix[2].xyz), .004, .99); /* flat pictures have no use for their depth: it carries their age */
    #endif
  #endif
  vec4 w = modelMatrix * p; vW = w.xyz; vN = normalize(mat3(modelMatrix) * n); vV = cameraPosition - w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
const V_SKIN = VCOMMON + `uniform float uPuff;
#include <skinning_pars_vertex>
void main(){ vUv = vec2(0.); vI = 0.; vec4 p = vec4(position, 1.); vec3 n = normal;
  #ifdef USE_SKINNING
    mat4 sm = getBoneMatrix(skinIndex.x) * skinWeight.x + getBoneMatrix(skinIndex.y) * skinWeight.y + getBoneMatrix(skinIndex.z) * skinWeight.z + getBoneMatrix(skinIndex.w) * skinWeight.w; sm = bindMatrixInverse * sm * bindMatrix; p = sm * p; n = mat3(sm) * n;
  #endif
  #ifdef USE_INSTANCING
    p = instanceMatrix * p; n = mat3(instanceMatrix) * n;
  #endif
  vec4 w = modelMatrix * p; vN = normalize(mat3(modelMatrix) * n); w.xyz += vN * uPuff; vW = w.xyz; vV = cameraPosition - w.xyz; vec4 mv = viewMatrix * w;
  #ifdef TWIN
    mv.x += uP.w; mv.xyz *= 1. + uP.y * .22 / max(-mv.z, .1); /* further off along the same line of sight: only what sticks out beside the body is seen */
  #endif
  gl_Position = projectionMatrix * mv; }`;
const V_RIBBON = VCOMMON + `attribute vec3 aTan; attribute vec4 aS; void main(){ vUv = vec2(aS.x, aS.y); vI = aS.z; vec3 v = normalize(cameraPosition - position); vec3 sd = cross(normalize(aTan + vec3(1e-5)), v); sd /= max(length(sd), .15); vec3 w = position + sd * aS.y * aS.w; vW = w; vN = v; vV = v; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }`;
export const V_OVERLAY = 'varying vec2 vUv; varying vec3 vN, vV, vW; varying float vI; void main(){ vUv = uv; gl_Position = vec4(position.xy * 2., 0., 1.); }';

const FAMILY = {
  decal: [V_DECAL, FLAT, FLAT_MODES], bill: [V_BILL, FLAT, FLAT_MODES], shell: [V_SHELL, SHELL, SHELL_MODES], ribbon: [V_RIBBON, RIB, RIBBON_MODES], skin: [V_SKIN, SKIN, SKIN_MODES],
};
export const PREMULT = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor };
/** Shell surfaces that stand in the picture like solid things and hide what is behind them. */
const FIRM = new Set(['glass', 'wave', 'molten', 'light', 'shade', 'double', 'salt']);
const cache = new Map();
/** shared = { uNoise, uMap, uT } uniform objects reused by every material. */
export function fxMaterial(family, mode, shared) {
  const [vert, pre, modes] = FAMILY[family]; if (!modes[mode]) throw new Error('unknown fx mode ' + family + ':' + mode);
  const key = family + mode; if (!cache.has(key)) cache.set(key, wrap(pre + modes[mode]));
  return new THREE.ShaderMaterial({
    ...(mode === 'fire' ? { defines: { FLAME: 1 } } : mode === 'shade' ? { defines: { BOIL: 1 } } : mode === 'twin' ? { defines: { TWIN: 1 } } : family === 'shell' && CARD_MODES[mode] ? { defines: { CARD: 1 } } : {}), vertexShader: vert, fragmentShader: cache.get(key), side: family === 'skin' || mode === 'glass' || family === 'shell' && mode === 'molten' ? THREE.FrontSide : THREE.DoubleSide, ...PREMULT, depthWrite: family !== 'ribbon' && FIRM.has(mode),
    uniforms: { ...shared, uK: { value: 0 }, uA: { value: 1 }, uC1: { value: new THREE.Color() }, uC2: { value: new THREE.Color() }, uC3: { value: new THREE.Color() }, uP: { value: new THREE.Vector4() },
      ...(family === 'bill' ? { uRot: { value: 0 }, uPush: { value: 0 }, uStretch: { value: new THREE.Vector2(1, 1) }, uOff: { value: new THREE.Vector2() } } : {}), ...(family === 'skin' ? { uPuff: { value: .012 }, uFace: { value: new THREE.Vector4() }, uKick: { value: 0 } } : {}) },
  });
}
/** Surfaces that come with a later chapter: { flat, shell, ribbon, skin } by name, and which shells hide what is behind them. */
export const addModes = (more, firm = []) => { for (const [k, table] of [['flat', FLAT_MODES], ['shell', SHELL_MODES], ['ribbon', RIBBON_MODES], ['skin', SKIN_MODES]]) Object.assign(table, more[k]); for (const f of firm) FIRM.add(f); };
export const allModes = () => Object.entries(FAMILY).flatMap(([f, [, , m]]) => Object.keys(m).map((k) => [f, k]));
