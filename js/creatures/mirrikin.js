// Mirrikin: a small spirit living in a hand mirror, which it wears upside down: the handle for a topknot, the frame for a skirt, held up in both
// hands so as not to trip on it. The face in the glass does whatever you do and gets one thing wrong. There is an eye on the back. It is asleep, mostly.
import { Kit, Rig, THREE, wave, bump, ramp01, clamp, lerp, xf, rings, lathe, ball, tube, tuft, disc2, ring2, lens2, strip2, frame, decal, crisp, fade } from './drumlin.js';

export const SILVER = { silver: 0xc9c4e0, silver2: 0xf1eefb, silver3: 0x8178ab, dusk: 0x4b3f7c, lacquer: 0x2c1f45, lacquer2: 0x46336b, limb: 0x2a1d40, limb2: 0x57418a, velvet: 0xb52f6c, velvet2: 0xe0659a, velvet3: 0x74204f, gold: 0xe9b64e, glass0: 0xe4fff6, glass1: 0x7ff0dc, glass2: 0x3f8fae, glass3: 0x3b2a78, hair: 0x2b2a63, hair2: 0x4a4a94, pale: 0xf0fff9, pale2: 0xb5ece2, blush: 0xe79ac6, ink: 0x171029 };
const C = SILVER, V = (x, y, z) => new THREE.Vector3(x, y, z), TAU = Math.PI * 2, LR = ['L', 'R'], sg = (s) => (s === 'L' ? 1 : -1);

/** The shine that slides over a looking-glass as it turns, or as you walk round it, and the light that comes out of it when it means to be seen.
 *  Two bars across an unlit pane, in front of whatever is in the glass. uFlare: how bright, right, middle and left of `split`. */
export function shine(mat, id, { scale = 1, cx = 0, cy = 0, split = 9 } = {}) {
  const u = { uSlide: { value: 0 }, uFlare: { value: V(0, 0, 0) } }; Object.assign(mat, { transparent: true, depthWrite: false }); mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vRest; varying float vTurn;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvRest = position; vTurn = dot(normalize(normalMatrix * objectNormal), normalize(vec3(0.9, 0.5, 0.0)));');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vRest; varying float vTurn; uniform float uSlide; uniform vec3 uFlare;').replace('#include <opaque_fragment>', `
      float sD = ((vRest.x - ${cx.toFixed(3)}) * 0.8 + (vRest.y - ${cy.toFixed(3)}) * 0.6) * ${scale.toFixed(3)} + vTurn * 1.5 + uSlide, sF = fract(sD * 0.5 + 0.5) * 2.0 - 1.0;
      float sB = smoothstep(0.0, 0.03, sF - 0.30) * (1.0 - smoothstep(0.0, 0.03, sF - 0.52)) + 0.7 * smoothstep(0.0, 0.02, sF - 0.60) * (1.0 - smoothstep(0.0, 0.02, sF - 0.66));
      diffuseColor.a = clamp(sB * 0.42 + (vRest.x > ${split.toFixed(3)} ? uFlare.z : vRest.x < -${split.toFixed(3)} ? uFlare.x : uFlare.y), 0.0, 1.0);
      #include <opaque_fragment>`);
  };
  mat.customProgramCacheKey = () => 'mirror-shine-' + id; mat.userData.shine = { scale, cx, cy, split }; return u;
}

export function build({ quality } = {}) {
  const rig = new Rig({ id: 'mirrikin', height: 0.6, radius: 0.26, durs: { idle: 4.6, walk: 0.36, run: 0.26, attack: 0.85, energy: 1.3, hurt: 0.5, faint: 1.6, happy: 1.4, appear: 1.1, sleep: 3.6 } }), K = new Kit(rig, quality), n = (x) => K.n(x);
  const GY = 0.338, TILT = -0.15; K.joint('trunk', 'body', 0, 0.19, 0); K.joint('glass', 'trunk', 0, GY, 0.0, TILT); K.joint('face', 'glass', 0, GY, 0.02, TILT); K.joint('top', 'glass', 0, 0.5, -0.02); K.joint('skirt', 'trunk', 0, 0.19, 0); K.joint('hem', 'skirt', 0, 0.1, 0);
  for (const s of [1, -1]) { const S = s > 0 ? 'L' : 'R'; K.joint('arm' + S, 'trunk', s * 0.145, 0.275, -0.005); K.joint('fore' + S, 'arm' + S, s * 0.218, 0.235, 0.012); K.joint('hand' + S, 'body', s * 0.194, 0.158, 0.044); K.reach('arm' + S, 'fore' + S, 'hand' + S, [s, -0.35, -0.25]); K.joint('tuck' + S, 'skirt', s * 0.184, 0.148, 0.03); K.joint('leg' + S, 'trunk', s * 0.045, 0.17, 0); K.joint('foot' + S, 'body', s * 0.052, 0, 0.012); K.hose('leg' + S, 'foot' + S); K.joint('bow' + S, 'top', s * 0.012, 0.532, 0.012); K.joint('tail' + S, 'top', s * 0.012, 0.523, 0.01); }

  const M = K.M.glass.clone().multiply(xf(0, 0.004, 0, 0, 0, 0, 1.09)), GA = 0.122, GB = 0.142; // everything on the mirror is drawn about the middle of its glass
  // ---- frame: beaded silver, with scrolls
  const N = n(20) * 2; K.put('glass', tube(Array.from({ length: 14 }, (_, i) => { const a = (i / 14) * TAU; return [Math.sin(a) * (GA + 0.02), Math.cos(a) * (GB + 0.02), 0]; }), 0.0255, { seg: N, sides: 6, closed: true, up: [0, 0, 1], section: (a, u) => (Math.round(u * N) % 2 ? 0.8 : 1.08) }), null, { at: M, soft: (x, y, z, a) => (Math.round(a * N) % 2 ? bead(-0.75 + z * 14) : bead(0.25 + z / 0.03)) });
  K.put('glass', tube(Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * TAU; return [Math.sin(a) * (GA + 0.002), Math.cos(a) * (GB + 0.002), 0.014]; }), 0.0075, { seg: n(18), sides: 3, closed: true, up: [0, 0, 1] }), C.velvet3, { at: M, ink: false });
  const curl = (pts, r, s) => K.put('glass', tube(pts.map(([x, y, z = 0]) => [x * s, y, z]), r, { seg: n(8), sides: 5, up: [0, 0, 1] }), null, { at: M, soft: (x, y, z) => bead(z / 0.014) });
  for (const s of [1, -1]) { curl([[0.02, 0.17], [0.055, 0.197], [0.096, 0.194], [0.108, 0.168], [0.088, 0.156]], [0.015, 0.0165, 0.0145, 0.012, 0.011], s); curl([[0.128, 0.085], [0.165, 0.085], [0.18, 0.056], [0.163, 0.036], [0.149, 0.049]], [0.013, 0.014, 0.0125, 0.0105, 0.0095], s); }
  // handle for a topknot, and a velvet bow
  K.put('top', lathe([[0, 0.47], [0.024, 0.48], [0.03, 0.497], [0.0135, 0.512], [0.013, 0.53], [0.0205, 0.552], [0.0175, 0.576], [0.011, 0.584], [0.0145, 0.593], [0, 0.602]], n(9)), null, { at: xf(0, 0.02, -0.022), soft: (x, y) => stem(y) }); K.put('top', tube(Array.from({ length: 6 }, (_, i) => [Math.sin((i / 6) * TAU) * 0.017, 0.638 + Math.cos((i / 6) * TAU) * 0.017, -0.022]), 0.0062, { seg: n(8), sides: 4, closed: true, up: [0, 0, 1] }), C.silver);
  for (const s of [1, -1]) {
    const S = s > 0 ? 'L' : 'R'; K.put('bow' + S, ball(0.05, 0.034, 0.022, n(9), n(6), (v) => { const u = clamp((v.x * s + 0.05) / 0.1); v.y *= 0.42 + 0.8 * u; v.z *= 0.6 + 0.5 * u; v.y += 0.012 * u; }), null, { at: xf(s * 0.054, 0.542, 0.01, 0, -s * 0.2, s * 0.22, 1.08), soft: (x, y) => satin((x * s + 0.05) / 0.1 + y * 6) });
    K.put('tail' + S, tuft([s * 0.012, 0.53, 0.014], [s * 0.7, -0.75, 0.3], 0.09, 0.02, [s * 0.02, -0.2, 0], { sides: 5, seg: 3, flat: 0.3 }), null, { soft: (x, y, z, a) => satin(1 - a) });
  }
  K.put('top', ball(0.019, 0.02, 0.017, 7, 5), C.velvet, { at: xf(0, 0.534, 0.017) });

  // ---- skirt: the frame runs on down into nine fluted leaves of the same silver, lifted at both sides; drops of looking-glass are let into the hem
  const NS = n(36), leafAt = (v, a) => { const s = Math.abs(Math.sin(a)), up = s ** 5 * (Math.cos(a) > -0.4 ? 1 : 0.6), f = Math.cos(a * 9), k = v ** 1.3, R = lerp(0.092, 0.178, k) * (1 + (0.02 + 0.05 * v) * f); return V(Math.sin(a) * R, lerp(0.222, 0.078, v) + 0.08 * up * v * v - 0.012 * f * v ** 3, Math.cos(a) * R * lerp(0.62, 0.86, v)); };
  const leaf = rings([1, 0.95, 0.72, 0.42, 0].map((v) => Array.from({ length: NS }, (_, i) => leafAt(v, (i / NS) * TAU))), null, V(0, 0.216, 0)), swayed = (x, y, z, al) => { const v = 1 - al, h = clamp((Math.abs(x) / 0.184 - 0.7) / 0.27) * clamp((v - 0.3) / 0.6), S = x > 0 ? 'L' : 'R'; return [['tuck' + S, h], ['hem', (1 - h) * v], ['skirt', (1 - h) * (1 - v)]]; };
  K.put('skirt', leaf, null, { skin: swayed, soft: (x, y, z, al) => { const f = Math.cos(Math.atan2(x / 1, z / 0.8) * 9); return al < 0.3 && al > 0.1 ? flute(1.3) : al < 0.01 ? flute(0.55 + 0.5 * f) : flute(0.5 + 0.5 * f + 0.12 * (1 - al)); } });
  for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU, o = [0, 0.12, 0]; if (i === 2 || i === 7) continue; const y = leafAt(0.62, a).y - 0.12; K.put('hem', decal(leaf, frame(a, 0, o), disc2(0.0115, 0.02, { seg: 9, rows: 1, cy: y, shape: (q) => 1 - 0.3 * Math.max(0, Math.sin(q)) }), { lift: 0.0035 }), null, { layer: 'flat', soft: (x, yy) => deep((yy - 0.1) * 26), skin: (x, yy, z) => swayed(x, yy, z, 0.38) }); K.put('hem', decal(leaf, frame(a, 0, o), disc2(0.0155, 0.025, { seg: 9, rows: 1, cy: y, shape: (q) => 1 - 0.25 * Math.max(0, Math.sin(q)) }), { lift: 0.002 }), C.silver3, { ink: false, skin: (x, yy, z) => swayed(x, yy, z, 0.38) }); }

  K.put('skirt', tube(Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * TAU, p = leafAt(0.02, a); return [p.x * 1.02, p.y, p.z * 1.02]; }), 0.0085, { seg: n(18), sides: 4, closed: true, up: [0, 1, 0] }), C.velvet, { ink: false });

  // ---- what is in the glass
  const pane = dish(GA, GB, 0.012, 22, 3), F = frame(0, 0), art = (b, a, col, l, o = {}) => K.put(b, decal(pane, F, a, { lift: l }), col, { at: M, layer: 'flat', ...o });
  K.put('glass', pane, null, { at: M, layer: 'flat', soft: (x, y) => deep(y / GB + 0.25 * (x / GA)) });
  const bob = (a) => { const c = Math.cos(a), s = Math.sin(a); return s < -0.2 ? 1 + 0.1 * Math.abs(c) : 1; };
  art('face', disc2(0.092, 0.1, { seg: 22, cy: 0.012, shape: bob, clip: (v) => { v[1] = Math.max(v[1], -0.078); } }), null, 0.002, { soft: (x, y) => locks(y / 0.1) }); // hair, cut like yours
  art('face', disc2(0.071, 0.074, { seg: 20, cy: -0.014, shape: (a) => 1 - 0.05 * Math.max(0, -Math.sin(a)) ** 3 }), null, 0.004, { soft: (x, y) => cheek(y / 0.09) });
  art('face', lens2(-0.078, 0.078, (u) => 0.03 + 0.012 * Math.cos(u * 21) + 0.028 * Math.abs(u - 0.62), (u) => 0.012 + 0.098 * Math.sqrt(Math.max(0, 1 - (u * 2 - 1) ** 2)), 12), null, 0.0065, { soft: (x, y) => locks(y / 0.1 + 0.15) }); // fringe, parted on the wrong side
  art('face', strip2([[-0.062, 0.062], [-0.03, 0.08], [0.012, 0.079], [0.04, 0.066]], [0.002, 0.011, 0.013, 0.003], 7), 0x7f8fe0, 0.0075);
  for (const s of [1, -1]) art('face', disc2(0.014, 0.0085, { seg: 8, cx: s * 0.05, cy: -0.042, rows: 1 }), C.blush, 0.006);
  const eye = { bone: 'face', at: M, target: pane, yaw: 0, pitch: 0, x: 0.034, y: -0.01, rx: 0.0235, ry: 0.0305, lift: 0.0075, lash: C.ink, line: C.ink, gaze: 0.12, look: -0.04, flick: 0.16 };
  K.eyes({ ...eye, sides: [1], white: 0xffffff, shade: 0xaed8dc, iris: 0x6b4a8c, iris2: 0xc79af0, iris0: 0x2a1a50, pupil: 0x150c26, pw: 0.44, ph: 0.48, brow: { y: 1.5, w: 0.26, slope: 0.12, color: C.hair } });
  K.eyes({ ...eye, sides: [-1], white: 0x1a1030, shade: 0x0d0820, iris: 0xbff7ec, iris2: 0x7ff0dc, iris0: 0xf4fffb, pupil: 0xffffff, pw: 0.44, ph: 0.48, hi: 0, stare: 'R', brow: { y: 1.62, w: 0.26, slope: -0.1, color: C.hair } }); // and one thing wrong
  K.mouth({ bone: 'face', at: M, target: pane, look: F, y: -0.05, w: 0.019, h: 0.017, line: C.ink, inside: 0x4a1f52, tongue: 0xe58ab4, fang: 0.012, lift: 0.0068, thick: 0.15, calm: [[-0.017, 0.004], [-0.008, -0.0045], [0.003, -0.005], [0.0185, 0.0065]] });
  // the other mouth, for later
  const RT = 14, MY = -0.048, maw = { verts: [[0, MY, 0]], tris: [] }; for (let i = 0; i < 22; i++) { const a = (i / 22) * TAU; maw.verts.push([Math.cos(a) * 0.1, MY + Math.sin(a) * 0.07, 1]); maw.tris.push([0, 1 + i, 1 + (i + 1) % 22]); }
  K.joint('crack', 'glass', -0.05, GY - 0.05, 0.04, TILT); K.joint('maw', 'face', 0, GY + MY, 0.04, TILT); art('maw', maw, 0x2a0f33, 0.012); art('maw', disc2(0.05, 0.024, { seg: 10, cy: MY - 0.036, rows: 1 }), 0xc4568e, 0.0135);
  for (let i = 0; i < RT; i++) { const a = ((i + 0.5) / RT) * TAU, c = Math.cos(a), q = Math.sin(a), t = 0.0175, k = 0.55 + 0.12 * (i % 2); art('maw', { verts: [[c * 0.102 - q * t, MY + q * 0.072 + c * t, 1], [c * 0.102 + q * t, MY + q * 0.072 - c * t, 1], [c * 0.1 * k, MY + q * 0.07 * k, 1]], tris: [[0, 1, 2]] }, 0xfffaf0, 0.0145); }
  for (const [pts, w] of [[[[-0.05, -0.05], [-0.028, -0.012], [-0.036, 0.03], [-0.008, 0.085], [-0.014, 0.12]], 0.005], [[[-0.05, -0.05], [-0.002, -0.035], [0.03, 0.0], [0.082, 0.012], [0.106, 0.04]], 0.0045], [[[-0.05, -0.05], [-0.085, -0.02], [-0.112, -0.022]], 0.004], [[[-0.05, -0.05], [-0.032, -0.092], [-0.04, -0.128]], 0.004], [[[0.03, 0.0], [0.038, -0.05], [0.07, -0.09]], 0.003]]) art('crack', strip2(pts, [w * 1.5, w, w, w * 0.5], pts.length + 1, true), 0xffffff, 0.0165);
  K.put('glass', dish(GA, GB, 0.012, 20, 2), 0xffffff, { at: M.clone().multiply(xf(0, 0, 0.0195)), layer: 'shine' });

  // ---- the dark side: lacquer, twelve little waves, and an eye
  const B = xf(0, 0, 0, 0, Math.PI), back = ball(GA + 0.012, GB + 0.012, 0.045, n(18), n(8), (v) => { if (v.z < 0) v.z *= 0.1; }), MB = M.clone().multiply(B), rear = (b, a, col, l, o = {}) => K.put(b, decal(back, F, a, { lift: l }), col, { at: MB, ink: false, ...o });
  K.put('glass', back, null, { at: MB, ink: false, soft: (x, y) => varnish(y / GB) }); rear('glass', ring2(0.108, 0.128, 0.955, 1.01, n(20)), C.silver3, 0.002);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU, k = i === 7 ? 0.55 : 1, ca = Math.cos(a), sa = Math.sin(a), at = (u, v) => [(0.087 + v * k) * sa + u * k * ca, (0.104 + v * k) * ca - u * k * sa]; rear('glass', strip2([at(-0.0125, -0.008), at(-0.002, -0.007), at(0.007, 0.001), at(0.003, 0.0095), at(-0.0045, 0.007)], [0.002, 0.008 * k, 0.009 * k, 0.006 * k, 0.001], 5), C.silver3, 0.003); }
  K.eyes({ bone: 'glass', at: MB, target: back, yaw: 0, pitch: 0, x: 0, y: 0, rx: 0.052, ry: 0.036, lift: 0.004, key: 'B', sides: [1], lash: C.silver, line: C.silver, white: 0xe9fff8, shade: 0x7fbfc8, iris: 0xb52f6c, iris2: 0xff9ac8, iris0: 0x4a1238, pupil: 0x140a1e, pw: 0.3, ph: 0.62, iw: 0.56, ih: 0.8, look: 0, gaze: 0.35, flick: 0.2, shape: (a) => 1 - 0.18 * Math.abs(Math.cos(a)) ** 6 });
  for (const x of [-0.034, -0.012, 0.012, 0.034]) rear('glass', strip2([[x, -0.018 - 0.004 * (1 - (x / 0.034) ** 2)], [x * 1.25, -0.033 - 0.005 * (1 - (x / 0.034) ** 2)]], [0.0035, 0.001], 1, true), C.silver, 0.004); // lashes

  // ---- limbs thin as pen strokes, and slippers a size too big
  for (const s of [1, -1]) {
    const S = s > 0 ? 'L' : 'R'; K.put('arm' + S, tube([[s * 0.152, 0.28, 0.0], [s * 0.19, 0.27, 0.002], [s * 0.219, 0.234, 0.013], [s * 0.21, 0.19, 0.032], [s * 0.194, 0.162, 0.043]], [0.0105, 0.0095, 0.0095, 0.009, 0.0095], { seg: n(8), sides: 5 }), null, { chain: ['arm' + S, 'arm' + S, 'fore' + S, 'fore' + S], soft: (x, y) => limb(1 - (y - 0.14) / 0.14) });
    K.put('hand' + S, ball(0.0175, 0.017, 0.0165, 7, 5), C.limb2, { at: xf(s * 0.193, 0.156, 0.043) }); for (const [dx, dz] of [[0.004, 0.014], [-0.01, 0.01], [0.01, -0.004]]) K.put('hand' + S, tuft([s * (0.193 + dx), 0.153, 0.043 + dz], [s * dx * 14, -1, dz * 12], 0.024, 0.0066, [0, 0, 0], { sides: 4, seg: 2, blunt: true }), C.limb2, { ink: false });
    K.put('leg' + S, tube([[s * 0.045, 0.19, 0], [s * 0.05, 0.1, 0.004], [s * 0.052, 0.03, 0.006]], 0.0125, { seg: 3, sides: 5 }), C.limb, { chain: ['leg' + S, 'foot' + S] });
    K.put('foot' + S, ball(0.0265, 0.022, 0.05, n(8), 6, (v) => { if (v.y < 0) v.y *= 0.55; if (v.z > 0.02) { v.y += (v.z - 0.02) * 0.5; v.x *= 1 - (v.z - 0.02) * 9; } }), null, { at: xf(s * 0.052, 0.0125, 0.026, 0, s * 0.16), soft: (x, y, z) => satin(0.6 + y * 14) });
  }

  rig.anchor('mouth', 'glass', 0, 0, 0.06); rig.anchor('chest', 'glass', 0, -0.02, 0.05); rig.anchor('head', 'top', 0, 0.13, 0); rig.anchor('feet', 'body', 0, 0, 0);
  K.floor(['glass', 'top', 'skirt', 'hem', 'tuckL', 'tuckR'], 'trunk');

  // ---- clips: a little lady minding her hem. Whatever the frame does, the face does a beat later and leans the other way; one eye never joins in
  let flare = 0, gone = 0, bite = 0, crack = 0, hold = 1, peek = 0, wrong = null; // light out of the glass; how far off the reflection has walked; its other mouth; the break; whether the hands have the skirt; the eye behind
  const each = (fn) => { fn(1, 'L'); fn(-1, 'R'); };
  const bow = (b, up, back = 0) => each((q, S) => { b['bow' + S].rotation.z += q * up; b['bow' + S].rotation.y += q * back; b['tail' + S].rotation.z += q * up * 0.4; }); // it wears its heart on its ribbon
  const hands = (b, w, x, y, z) => each((q, S) => { const p = b['hand' + S].position; p.x += w * q * x; p.y += w * y; p.z += w * z; });
  rig.clip('idle', (b, t, k, w) => { // waits with its skirts held up; tries tilting its head the way you do; taps a slipper
    const p = k * TAU, tip = ramp01(k, 0.12, 0.17) * (1 - ramp01(k, 0.36, 0.42)) - ramp01(k, 0.5, 0.55) * (1 - ramp01(k, 0.74, 0.8)), dip = bump(k, 0.84, 0.9, 0.98), tap = Math.max(0, Math.sin(k * TAU * 9)) * ramp01(k, 0.2, 0.24) * (1 - ramp01(k, 0.38, 0.42));
    b.trunk.position.y += w * (0.004 * Math.sin(p * 2) - 0.014 * dip); b.trunk.rotation.z -= w * 0.035 * tip; b.glass.rotation.z += w * (0.2 * tip + 0.02 * Math.sin(p)); b.glass.rotation.x += w * (0.02 * Math.sin(p * 2 - 0.7) + 0.12 * dip); b.face.rotation.z -= w * 0.14 * tip; bow(b, w * (0.06 * Math.sin(p * 2) + 0.16 * Math.abs(tip)));
    b.footR.position.y += w * 0.012 * tap; b.footR.rotation.x -= w * 0.3 * tap; hands(b, w, 0.004 * Math.sin(p * 2), 0.005 * Math.sin(p * 2 - 0.5) + 0.02 * dip, 0); b.hem.rotation.y += w * 0.05 * Math.sin(p);
    const n2 = Math.floor(rig.time / 4.6) % 2; peek = Math.max(peek, n2 ? w * ramp01(k, 0.3, 0.36) * (1 - ramp01(k, 0.62, 0.66)) : 0);
  });
  const trip = [['footL', 0], ['footR', 0.5]];
  rig.clip('walk', (b, t, k, w) => { // quick small steps on tiptoe, skirts swinging
    const p = k * TAU; K.stride(w, k, trip, { len: 0.165, lift: 0.034, duty: 0.51, pitch: 0.7, toe: 0.055, heel: 0.03 }); b.trunk.position.y += w * (0.004 + 0.006 * Math.cos(p * 2 - 0.8)); b.trunk.rotation.x += w * 0.05; b.trunk.rotation.z += w * 0.05 * Math.sin(p); b.trunk.rotation.y += w * 0.1 * Math.cos(p); b.glass.rotation.z -= w * 0.09 * Math.sin(p - 0.4); b.face.rotation.z += w * 0.07 * Math.sin(p - 1.2); b.hem.rotation.y -= w * 0.22 * Math.cos(p - 0.7); b.hem.rotation.x += w * 0.08; hands(b, w, 0.006 * Math.cos(p * 2), 0.01 + 0.006 * Math.sin(p * 2), 0); bow(b, w * 0.16 * Math.sin(p * 2 - 1));
  });
  rig.clip('run', (b, t, k, w) => { // hitches everything up and goes
    const p = k * TAU, air = 0.5 - 0.5 * Math.cos(p * 2 - 1.6); K.stride(w, k, trip, { len: 0.235, lift: 0.062, duty: 0.36, pitch: 1.1, toe: 0.055, heel: 0.03 }); b.body.position.y += w * 0.018 * air; b.trunk.position.y += w * 0.012; b.trunk.rotation.x += w * 0.22; b.glass.rotation.x -= w * 0.12; b.trunk.rotation.z += w * 0.07 * Math.sin(p); b.trunk.rotation.y += w * 0.14 * Math.cos(p); b.glass.rotation.z -= w * 0.12 * Math.sin(p - 0.4); b.face.rotation.z += w * 0.1 * Math.sin(p - 1.2); b.hem.rotation.x += w * (0.24 + 0.08 * Math.sin(p * 2)); hands(b, w, 0.012, 0.045 + 0.008 * Math.sin(p * 2), 0.012); bow(b, w * (0.1 + 0.2 * Math.sin(p * 2 - 1)), w * 0.5); b.tailL.rotation.x += w * 0.9; b.tailR.rotation.x += w * 0.9;
  });
  rig.clip('attack', (b, t, k, w) => { // a bob, as if to be polite; and the face in the glass is nothing but mouth
    const c = ramp01(k, 0, 0.16) * (1 - ramp01(k, 0.24, 0.34)), a = ramp01(k, 0.2, 0.36) * (1 - ramp01(k, 0.42, 0.5)), d = ramp01(k, 0.41, 0.5) * (1 - ramp01(k, 0.72, 1)), fly = bump(k, 0.36, 0.46, 0.56), hit = bump(k, 0.49, 0.54, 0.74), back = bump(k, 0.62, 0.74, 0.92), sh = Math.sin(t * 80) * 0.004 * a;
    bite = Math.max(bite, w * ramp01(k, 0.2, 0.32) * (1 - ramp01(k, 0.66, 0.78))); b.body.position.z += w * (0.34 * d - 0.05 * a); b.body.position.y += w * (0.08 * fly + 0.02 * back); b.trunk.position.y -= w * (0.035 * c + 0.015 * hit); b.trunk.position.x += w * sh; b.trunk.rotation.x += w * (0.1 * c - 0.16 * a + 0.5 * d - 0.08 * back); b.glass.rotation.x += w * (0.16 * c - 0.44 * a + 0.34 * hit); b.glass.scale.addScalar(w * (0.05 * a + 0.12 * hit)); bow(b, w * (0.3 * a - 0.35 * d), w * 0.3 * d);
    hands(b, w, 0.05 * a + 0.03 * hit, 0.03 * c + 0.05 * a + 0.02 * d, 0.02 * c - 0.05 * a - 0.03 * d); b.hem.rotation.x += w * (0.12 * d + 0.12 * a); each((q, S) => { const p = b['foot' + S]; p.position.z += w * (0.03 * fly - 0.03 * q * d); p.position.y += w * 0.035 * fly; p.rotation.x += w * (0.6 * fly); });
  });
  rig.clip('energy', (b, t, k, w) => { // peekaboo: hides its glass behind both hands, and when they open there is far too much light in there
    const hide = ramp01(k, 0.02, 0.14) * (1 - ramp01(k, 0.38, 0.45)), open = ramp01(k, 0.38, 0.47) * (1 - ramp01(k, 0.84, 1)), c = bump(k, 0.02, 0.3, 0.42), giggle = Math.sin(t * 38) * hide, pop = bump(k, 0.38, 0.46, 0.62); hold = Math.min(hold, 1 - w * (hide + open)); b.trunk.position.y += w * (-0.03 * c + 0.03 * open); b.body.position.y += w * 0.02 * pop; b.trunk.rotation.x += w * (0.14 * hide - 0.24 * open); b.trunk.position.x += w * 0.002 * giggle; b.glass.rotation.z += w * 0.03 * giggle; b.glass.scale.addScalar(w * (0.1 * open + 0.05 * pop));
    each((q, S) => { const p = b['hand' + S].position; p.x += w * q * (-0.156 * hide + 0.075 * open); p.y += w * (0.18 * hide + 0.215 * open + 0.012 * Math.sin(t * 22 + q) * open); p.z += w * (0.064 * hide - 0.02 * open); b['hand' + S].scale.addScalar(w * 0.85 * hide); b['hand' + S].rotation.x += w * 2.6 * hide; b['hand' + S].rotation.z += w * q * 0.35 * hide; }); bow(b, w * (-0.25 * hide + 0.5 * open)); b.hem.scale.x += w * 0.16 * pop; b.hem.scale.z += w * 0.16 * pop; flare = Math.max(flare, w * (0.95 * bump(k, 0.4, 0.47, 0.66) + 0.55 * open * (0.75 + 0.25 * Math.sin(t * 31)))); if (hide > 0.5 || open > 0.02) wrong = 'both'; b.maw.position.y += 0;
  });
  rig.clip('hurt', (b, t, k, w) => { // the glass cracks, and thinks better of it
    const h = bump(k, 0, 0.18, 1), q2 = Math.sin(k * 30) * (1 - k); b.body.position.z -= w * 0.08 * h; b.trunk.position.y -= w * 0.012 * h; b.trunk.rotation.x -= w * 0.3 * h; b.trunk.rotation.z += w * 0.1 * q2; b.glass.rotation.z += w * 0.12 * q2; b.face.position.x += w * 0.008 * q2; hands(b, w, 0.02 * h, 0.06 * h, -0.01 * h); bow(b, -w * 0.4 * h); b.footL.position.y += w * 0.05 * bump(k, 0, 0.2, 0.6); b.footL.position.z += w * 0.05 * h; b.footL.rotation.x -= w * 0.7 * bump(k, 0, 0.2, 0.6); crack = Math.max(crack, w * ramp01(k, 0.02, 0.06) * (1 - ramp01(k, 0.62, 0.9)));
  });
  rig.clip('faint', (b, t, k, w) => { // it breaks; the face in it turns round and walks away; what is left sinks into its own skirts and leans there, empty
    const sway = Math.sin(k * 17) * bump(k, 0, 0.14, 0.42), away = ramp01(k, 0.16, 0.5), f = clamp((k - 0.44) / 0.2) ** 2, lay = ramp01(k, 0.6, 0.78), b1 = bump(k, 0.63, 0.69, 0.8), b2 = bump(k, 0.77, 0.82, 0.92); crack = Math.max(crack, w * ramp01(k, 0.03, 0.08)); gone = Math.max(gone, w * away); K.rest = Math.max(K.rest, w * ramp01(k, 0.58, 0.66)); b.trunk.rotation.z += w * (0.12 * sway + 0.06 * lay); b.glass.rotation.z += w * (0.1 * sway - 0.42 * lay + 0.08 * b2); b.glass.rotation.x -= w * (0.62 * lay - 0.1 * b2); b.glass.position.y -= w * 0.022 * lay; b.glass.position.z -= w * 0.02 * lay; b.trunk.position.y -= w * (0.02 * away + 0.09 * f);
    b.hem.scale.x += w * (0.22 * f + 0.14 * b1); b.hem.scale.z += w * (0.26 * f + 0.14 * b1); b.hem.position.y += w * 0.016 * f; each((q, S) => { const p = b['hand' + S].position; p.x += w * q * (0.02 * away + 0.035 * lay); p.y += w * (0.082 * f - 0.03 * away * (1 - f)); p.z += w * 0.03 * lay; b['foot' + S].position.z -= w * 0.02 * f; }); bow(b, -w * (0.35 * away + 0.2 * lay));
  });
  rig.clip('happy', (b, t, k, w) => { // a twirl with the skirt standing out, and a curtsey
    const u = ramp01(k, 0.04, 0.52), spin = bump(k, 0.04, 0.26, 0.56), cu = ramp01(k, 0.56, 0.68) * (1 - ramp01(k, 0.86, 1)), hop = Math.abs(Math.sin(k * TAU * 2)) * (k < 0.5 ? 1 : 0), a = u * TAU * 2; b.body.rotation.y += w * (a - Math.round(a / TAU) * TAU); b.body.position.y += w * 0.05 * hop; b.trunk.position.y -= w * 0.05 * cu; b.trunk.rotation.x += w * 0.3 * cu; b.glass.rotation.x += w * 0.12 * cu; b.glass.rotation.z += w * (0.1 * Math.sin(k * TAU * 2) * (1 - cu) + 0.16 * cu); b.hem.scale.x += w * 0.28 * spin; b.hem.scale.z += w * 0.34 * spin; b.hem.position.y += w * 0.03 * spin; hands(b, w, 0.03 * spin + 0.02 * cu, 0.05 * spin + 0.055 * cu, 0); bow(b, w * (0.35 * spin + 0.25 * cu));
    b.footR.position.z -= w * 0.07 * cu; b.footR.position.x += w * 0.03 * cu; b.footR.rotation.x += w * 0.5 * cu; b.footR.position.y += w * 0.02 * cu; b.footL.rotation.x += w * 0.5 * hop; b.footR.rotation.x += w * 0.5 * hop; wrong = 'stare'; flare = Math.max(flare, w * 0.25 * spin);
  });
  rig.clip('appear', (b, t, k, w) => { // edge on there is nothing to see. It comes round like a tossed coin, lands on its toes, and then somebody looks out
    const f = ramp01(k, 0, 0.42), s = ramp01(k, 0, 0.16), a = (1 - f) * TAU * 3 + Math.PI * 0, land = bump(k, 0.36, 0.46, 0.64), o = bump(k, 0.6, 0.72, 0.9); b.body.scale.addScalar(-1 + s); b.body.scale.x -= 0.75 * s * (1 - ramp01(k, 0.06, 0.34)); b.body.rotation.y += a; b.body.position.y += 0.34 * (1 - f) ** 1.6 + 0.02 * o; b.trunk.position.y -= 0.045 * land; b.trunk.rotation.x += 0.16 * land - 0.1 * o; b.hem.scale.x += 0.3 * (1 - f) + 0.2 * land; b.hem.scale.z += 0.3 * (1 - f) + 0.2 * land; hands(b, 1, 0.03 * (1 - f), 0.07 * (1 - f) + 0.03 * land, 0); each((q, S) => { b['foot' + S].rotation.x += 0.7 * (1 - f); }); bow(b, 0.6 * (1 - f) - 0.3 * land + 0.35 * o); gone = Math.max(gone, 1 - ramp01(k, 0.5, 0.68)); flare = Math.max(flare, 0.8 * bump(k, 0.4, 0.5, 0.72));
  });
  rig.clip('sleep', (b, t, k, w) => { // sits down inside its own skirt. One eye, the wrong one, does not shut
    const s1 = Math.sin(k * TAU); K.rest = Math.max(K.rest, w); b.trunk.position.y -= w * 0.075; b.trunk.rotation.z += w * 0.05; b.glass.rotation.z += w * (0.16 + 0.015 * s1); b.glass.rotation.x += w * (0.1 + 0.02 * s1); b.glass.position.y -= w * 0.012; b.hem.scale.x += w * (0.14 + 0.01 * s1); b.hem.scale.z += w * (0.18 + 0.01 * s1); b.hem.position.y += w * 0.012; hands(b, w, 0.012, 0.03, 0.016); bow(b, -w * (0.3 + 0.04 * s1)); each((q, S) => { b['foot' + S].position.z -= w * 0.02; }); flare = Math.max(flare, w * 0.07 * (0.5 + 0.5 * s1)); wrong = 'sleep';
  });

  // ---- hands go where the frame goes, and the hem goes where the hands go
  const m = new THREE.Matrix4(), q4 = new THREE.Matrix4(), v = V(0, 0, 0), T0 = K.M.trunk.clone().invert(), HR = LR.map((S) => ({ h: rig.bones['hand' + S], t: rig.bones['tuck' + S], off: V(0, 0, 0).setFromMatrixPosition(K.M['tuck' + S]).sub(V(0, 0, 0).setFromMatrixPosition(K.M['hand' + S])) }));
  rig.tick(() => { const b = rig.bones; K.seat(b.trunk, b.body, m).multiply(T0); for (const o of HR) o.h.position.applyMatrix4(m); K.seat(b.skirt, b.body, q4).invert(); for (const o of HR) if (hold > 0.01) o.t.position.lerp(v.copy(o.h.position).add(o.off).applyMatrix4(q4), Math.max(0, hold)); });
  K.lag((b) => b.glass.rotation.z + b.trunk.rotation.z + b.body.position.x * 3, (b, d) => { b.face.position.x += clamp(d * 0.05, -0.011, 0.011); b.face.rotation.z += clamp(d * 0.5, -0.25, 0.25); for (const S of LR) { b['tail' + S].rotation.z += d * 1.1; b['bow' + S].rotation.z += d * 0.3; } b.hem.rotation.z += clamp(d * 0.35, -0.25, 0.25); }, 70, 6);
  K.lag((b) => b.glass.rotation.x + b.trunk.rotation.x + b.body.position.y * 5 + b.trunk.position.y * 4 + b.body.position.z * 1.4, (b, d) => { b.face.position.y += clamp(d * 0.035, -0.011, 0.011); for (const S of LR) { b['bow' + S].rotation.z += sg(S) * clamp(d * 0.8, -0.6, 0.6); b['tail' + S].rotation.x += clamp(d * 0.9, -0.8, 0.8); } b.hem.rotation.x += clamp(d * 0.3, -0.3, 0.3); }, 80, 6);
  K.lag((b) => b.body.rotation.y + b.trunk.rotation.y, (b, d) => { b.hem.rotation.y += clamp(d * 0.35, -0.5, 0.5); for (const S of LR) b['tail' + S].rotation.y += clamp(d * 0.6, -0.8, 0.8); }, 70, 7);
  K.finish(); K.mats.shine.color.set(0xffffff); const U = shine(K.mats.shine, 'mirrikin', { scale: 5, cy: GY }); let lit = 0;
  rig.tick((t, dt, r) => {
    const b = r.bones, a = r.cur.name, tiny = (n2) => b[n2].scale.setScalar(1e-4), show = (n2, on) => b[n2].scale.setScalar(on ? 1 : 1e-4);
    b.maw.scale.setScalar(Math.max(1e-4, bite)); b.maw.scale.y *= 0.82 + 0.18 * Math.sin(t * 26); if (bite > 0.02) { for (const e of ['mCalm', 'mJoy', 'mShout', 'mOw']) tiny(e); for (const S of LR) { b['eye' + S].position.y += 0.034 * bite; b['brow' + S].position.y += 0.022 * bite; b['eye' + S].scale.multiplyScalar(1 + 0.12 * bite); } }
    b.crack.scale.setScalar(crack > 0.02 ? crack : 1e-4); if (gone > 0.001) { b.face.scale.multiplyScalar(1 - 0.62 * gone); b.face.position.y -= 0.028 * gone; if (gone > 0.9) b.face.position.z -= 0.03; if (gone > 0.12) for (const S of LR) for (const e of ['eye', 'pain', 'shut', 'joy']) tiny(e + S); if (gone > 0.12) for (const e of ['mCalm', 'mJoy', 'mShout', 'mOw']) tiny(e); }
    if (wrong === 'stare' && b.joyR.scale.x > 0.5) { tiny('joyR'); show('eyeR', true); } if (wrong === 'sleep' && b.shutR.scale.x > 0.5) { tiny('shutR'); show('eyeR', true); b.eyeR.scale.y = 0.34 + 0.05 * wave(t, 0.23); } if (wrong === 'both') for (const S of LR) b['eye' + S].scale.multiplyScalar(1.12);
    // the eye on the back sleeps with its lashes down, whatever the front is doing
    for (const e of ['joyB', 'painB']) tiny(e + 'L'); peek = Math.max(peek, a === 'attack' ? ramp01(r.cur.t / 0.85, 0.16, 0.24) * (1 - ramp01(r.cur.t / 0.85, 0.8, 0.95)) : a === 'energy' ? ramp01(r.cur.t / 1.3, 0.4, 0.46) * (1 - ramp01(r.cur.t / 1.3, 0.85, 0.97)) : 0, r.telling === 'dark' ? 1 : 0); show('shutBL', peek < 0.3); show('eyeBL', peek >= 0.3); if (peek >= 0.3) b.eyeBL.scale.y = clamp(peek * 1.1) * ((t % 3.1) < 0.12 ? 0.15 : 1);
    lit += (flare - lit) * Math.min(1, dt * 22); U.uFlare.value.y = lit; U.uSlide.value = 0.16 * wave(t, 0.11) + (b.glass.rotation.z + b.trunk.rotation.z) * 0.9 + (b.glass.rotation.x - TILT + b.trunk.rotation.x) * 0.8; flare = gone = bite = crack = peek = 0; hold = 1; wrong = null;
  });
  return rig;
}
/** A shallow oval pane facing +z. */
export function dish(rx, ry, bulge, seg, rows) { const a = disc2(rx, ry, { seg, rows }), g = new THREE.BufferGeometry(), p = [], N = []; for (const [x, y] of a.verts) { const q = (x / rx) ** 2 + (y / ry) ** 2, v = V(x * 2 * bulge / rx / rx, y * 2 * bulge / ry / ry, 1).normalize(); p.push(x, y, bulge * (1 - q)); N.push(v.x, v.y, v.z); } g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex(a.tris.flat()); return g; }
const bead = fade(-1, C.silver3, -0.2, C.silver, 0.6, C.silver, 1, C.silver2), stem = fade(0.47, C.silver3, 0.5, C.silver, 0.512, C.silver3, 0.55, C.silver2, 0.584, C.silver3, 0.6, C.silver2), satin = fade(0, C.velvet3, 0.45, C.velvet, 1.1, C.velvet2), flute = fade(0, C.dusk, 0.22, C.silver3, 0.5, C.silver, 0.95, C.silver, 1.15, C.silver2);
const deep = fade(-1.1, C.glass3, -0.45, C.glass2, 0.2, C.glass1, 1, C.glass0), locks = fade(-0.8, C.hair, 0.4, C.hair, 1.1, C.hair2), cheek = fade(-0.9, C.pale2, 0.1, C.pale), varnish = fade(-1, 0x1c1330, 0.2, C.lacquer, 1, C.lacquer2), limb = fade(0, C.limb, 1, C.limb2);
