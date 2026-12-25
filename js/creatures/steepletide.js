// Steepletide: Knellhulk grown into the steeple it had been building all along. A drowned belfry on eight anchor-footed crab legs, eight bells
// round its timber neck and the ninth inside it, the tide pouring out of its windows for ever, two lantern eyes behind a clock with no hands.
import { Kit, Rig, THREE, wave, bump, ramp01, clamp, lerp, xf, rings, lathe, ball, cluster, tube, tuft, slab, block, sheet, disc2, strip2, frame, decal, crisp, fade } from './drumlin.js';
import { BELL, barnacle } from './tollkin.js';

const C = { ...BELL, wood: 0x82603f, wood2: 0xb08a5e, wood3: 0x4d372b, lead: 0xa8473a, slate: 0x1f5767, slate2: 0x2b7480, slate3: 0x57aaa4, wall: 0x5d8f8c, wall2: 0x79aca2, enamel: 0xfffae6, enamel2: 0xf2e2b6, stone: 0xd8cca6, iron: 0x33475c, iron2: 0x6f879b, iron3: 0xb6c6d0, sail: 0xe9ecdc, body: 0x183a47 };
const V = (x, y, z) => new THREE.Vector3(x, y, z), TAU = Math.PI * 2, FALLS = ['L', 'R', 'B'];

/** Water that never stops falling: white streaks run down an unlit sheet, each at its own pace. Worked out from the resting shape, so it costs nothing per frame. */
function pour(mat) {
  const u = { uFall: { value: 0 }, uEbb: { value: 1 } }; mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vRest;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvRest = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vRest; uniform float uFall; uniform float uEbb;').replace('#include <opaque_fragment>', `
      float wA = (abs(vRest.x) > 0.36 ? vRest.z : vRest.x) * 21.0 + sin(vRest.y * 5.0 + uFall * 2.0) * 0.5, wI = floor(wA), wH = fract(sin(wI * 91.7) * 437.58), wE = abs(fract(wA) - 0.5) * 2.0;
      float wS = fract(vRest.y * (0.9 + 0.5 * wH) + uFall * (1.1 + 0.7 * wH) + wH * 7.0), wK = smoothstep(0.42, 0.5, wS) * (1.0 - smoothstep(0.86, 0.98, wS)) * step(wE, 0.62 * smoothstep(0.42, 0.75, wS) + 0.1) * step(vRest.y, 1.86);
      outgoingLight = mix(outgoingLight * mix(vec3(0.5, 0.62, 0.7), vec3(1.0), uEbb), vec3(0.94, 1.0, 0.98), wK * 0.92 * uEbb);
      #include <opaque_fragment>`);
  };
  mat.customProgramCacheKey = () => 'steepletide-pour'; return u;
}

export function build({ quality } = {}) {
  const rig = new Rig({ id: 'steepletide', height: 3, radius: 1.15, durs: { idle: 5.2, walk: 1.3, run: 0.84, attack: 1.2, energy: 1.9, hurt: 0.6, faint: 2.4, happy: 1.9, appear: 1.8, sleep: 4.4 } }), K = new Kit(rig, quality), n = (x) => K.n(x);
  K.joint('trunk', 'body', 0, 0.62, 0); K.joint('neck', 'trunk', 0, 0.76, 0.02); K.joint('ring', 'neck', 0, 1.33, 0.06); K.joint('great', 'neck', 0, 1.3, 0.06); K.joint('head', 'neck', 0, 1.36, 0.06);
  K.joint('face', 'head', 0, 1.78, 0.42); K.joint('kelp', 'head', 0, 1.32, 0.6);
  K.joint('spire1', 'head', 0, 2.14, 0.02); K.joint('spire2', 'spire1', 0.02, 2.56, -0.06); K.joint('vane', 'spire2', 0.1, 2.98, -0.26); K.joint('flag1', 'vane', 0.11, 3.12, -0.28); K.joint('flag2', 'flag1', 0.11, 3.1, -0.5);
  for (const s of [1, -1]) K.joint('eave' + (s > 0 ? 'L' : 'R'), 'head', 0, 2.42, 0.54);

  // ---- hull: a clinker-built stern for a carapace, coral shell beneath it
  const hull = lathe([[0, 0.42], [0.26, 0.44], [0.43, 0.54], [0.5, 0.66], [0.48, 0.76], [0, 0.8]], n(14), (v) => { v.z *= v.z < 0 ? 1.16 : 0.98; if (v.z < 0) v.y += 0.14 * (v.z / 0.5) ** 2; });
  K.put('trunk', hull, (x, y, z) => { const q = y - (z < 0 ? 0.14 * (z / 0.58) ** 2 : 0); return q > 0.757 ? C.wood3 : q > 0.65 ? 0x2f7f7c : q > 0.53 ? C.wood : 0x8d3336; });
  K.put('trunk', tube(Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * TAU, c = Math.cos(a); return [Math.sin(a) * 0.495, 0.755 + (c < 0 ? 0.15 * c * c : 0), c * (c < 0 ? 0.575 : 0.485)]; }), 0.036, { seg: n(16), sides: 3, closed: true }), (x, y, z, a, t) => ((t / 6 | 0) % 2 ? C.rope : C.rope2), { ink: false });

  // ---- neck of ship's ribs, bowed like the ones it carried when it was smaller
  const grain = fade(0, C.wood3, 0.3, C.wood, 0.75, C.wood, 1, C.wood2);
  for (const [sx, sz, w] of [[1, 1, 0.058], [-1, 1, 0.064], [1, -1, 0.064], [-1, -1, 0.058]]) K.put('neck', crisp(tube([[sx * 0.25, 0.72, 0.02 + sz * 0.22], [sx * 0.37, 0.98, 0.05 + sz * 0.31], [sx * 0.29, 1.4, 0.06 + sz * 0.26]], [w * 1.2, w, w * 0.9], { seg: 3, sides: 4, up: [0, 0, 1], cap: 0.1 }), 40), null, { soft: (x, y, z, a) => grain(a) });
  // the ninth bell, the great one it used to live in, hangs in the dark of the neck
  K.put('great', lathe([[0.25, 0], [0.225, 0.05], [0.175, 0.17], [0.15, 0.31], [0, 0.4]], n(9)), null, { at: xf(0, 0.86, 0.05), soft: (x, y) => green(y * 1.6) });

  // ---- the ring of bells
  const RR = 0.6, RZ = 0.06, ry = (a) => 1.335 - 0.075 * Math.cos(a); K.put('ring', crisp(tube(Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * TAU; return [Math.sin(a) * RR, ry(a), RZ + Math.cos(a) * RR]; }), 0.045, { seg: 16, sides: 4, closed: true, up: [0, 1, 0] }), 50), null, { soft: (x, y, z) => hoop(Math.abs(((Math.atan2(x, z - RZ) / TAU) * 8 + 8) % 1 - 0.5)) });
  const BELLS = [];
  for (let i = 0; i < 8; i++) {
    const a = ((i + 0.5) / 8) * TAU, x = Math.sin(a) * RR * 1.03, z = RZ + Math.cos(a) * RR * 1.03, RY = ry(a), k = [1.0, 1.24, 1.24, 1.42, 1.34, 1.16, 1.32, 0.92][i], old = i === 2 || i === 5, B = 'b' + i; K.joint(B, 'ring', x, RY - 0.02, z); BELLS.push({ B, a, i });
    const M = xf(x, RY - 0.075 - 0.236 * k, z, 0, a, 0, k); K.put(B, lathe([[0.142, 0], [0.12, 0.04], [0.092, 0.13], [0.062, 0.21], [0, 0.236]], n(8)), null, { at: M, soft: (q, y) => (old ? green(y) : brass(y * 2.6)) });
    K.put(B, lathe([[0, 0.02], [0.13, 0.006]], n(8)), C.dark, { at: M.clone().multiply(xf(0, 0, 0, Math.PI)), ink: false }); K.put(B, ball(0.036 * k, 0.045 * k, 0.036 * k, 5, 3), C.wood3, { at: xf(x, RY - 0.085 - 0.236 * k, z), ink: false });
    K.put(B, tube([[x, RY + 0.045, z], [x, RY - 0.1, z]], 0.026, { seg: 1, sides: 3 }), C.rope2, { ink: false });
  }

  // ---- belfry: lapped boards between dark corner timbers, wider at the top like a crow's nest
  const HZ = 0.06, oct = (h, y) => { const c = h * 0.76; return [[-c, h], [c, h], [h, c], [h, -c], [c, -h], [-c, -h], [-h, -c], [-h, c]].map(([x, z]) => V(x, y, z + HZ)); }, walls = [];
  for (const [y0, y1, w] of [[1.35, 1.6, 0.36], [1.59, 1.86, 0.385], [1.85, 2.15, 0.41]]) walls.push(oct(w + 0.014, y0), oct(w - 0.004, y1));
  K.put('head', crisp(rings(walls, V(0, 1.35, HZ), V(0, 2.15, HZ)), 20), (x, y, z) => (y < 1.355 ? C.wood3 : Math.abs(Math.abs(x) - Math.abs(z - HZ)) < 0.09 ? C.wood : y > 1.85 ? C.wall : y > 1.6 ? C.wall2 : C.wall));
  // pinnacles on the corners, one of them snapped off in a gale long ago
  for (const [sx, sz, h] of [[1, 1, 0.42], [-1, 1, 0.46], [1, -1, 0.5], [-1, -1, 0.17]]) K.put('head', crisp(tube([[sx * 0.38, 2.0, HZ + sz * 0.38], [sx * 0.4, 2.14, HZ + sz * 0.4], [sx * 0.41, 2.16, HZ + sz * 0.41], [sx * (0.41 + 0.05 * h), 2.14 + h, HZ + sz * 0.41 - 0.1 * h]], h > 0.2 ? [0.07, 0.085, 0.05, 0.004] : [0.07, 0.085, 0.066, 0.056], { seg: 3, sides: 4, cap: 0.1, twist: 0, up: [0, 0, 1] }), 40), (x, y) => (y < 2.17 ? C.stone : C.slate2));

  // ---- clock: a dished enamel ring in a brass rim. Twelve waves for hours, eleven tall and one small
  const CY = 1.78, CZ = 0.54, DM = xf(0, CY, CZ, Math.PI / 2), dial = lathe([[0.42, -0.12], [0.52, 0.0], [0.525, 0.085], [0.485, 0.11], [0.46, 0.085], [0.345, 0.015], [0.33, -0.07]], n(20));
  K.put('head', dial, null, { at: DM, soft: (x, y, z) => { const r = Math.hypot(x, z), a = Math.atan2(x, z); return r > 0.468 || y < -0.09 ? rust(0.5 + 0.5 * Math.sin(a * 3 + 0.4) + 0.3 * Math.sin(a * 7 + 2)) : enamel(r); } });
  const face2 = lathe([[0.47, 0.092], [0.345, 0.015], [0.3, -0.06]], 20).rotateX(Math.PI / 2), HF = frame(0, 0), DZ = xf(0, CY, CZ);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU, k = i === 7 ? 0.55 : 1, ca = Math.cos(a), sa = Math.sin(a), at = (u, v) => [(0.402 + v * k) * sa + u * k * ca, (0.402 + v * k) * ca - u * k * sa]; K.put('head', decal(face2, HF, strip2([at(-0.05, -0.034), at(-0.012, -0.03), at(0.024, 0), at(0.014, 0.036), at(-0.016, 0.03)], [0.006, 0.034 * k, 0.038 * k, 0.026 * k, 0.004], 6), { lift: 0.008 }), 0x1f5566, { at: DZ, ink: false }); }

  K.put('head', new THREE.CircleGeometry(0.35, 10), 0x07131b, { at: xf(0, CY, CZ - 0.06), ink: false });

  // the thing in the clock
  const FM = xf(0, CY, CZ - 0.12, 0.02), body = ball(0.35, 0.34, 0.17, n(14), n(8)), glow = { at: FM, target: body, bone: 'face', layer: 'lamp' };
  K.put('face', body, null, { at: FM, ink: false, soft: (x, y) => deep(y) });
  K.eyes({ ...glow, yaw: 0.44, pitch: 0.02, x: 0.03, y: 0.045, rx: 0.115, ry: 0.128, lid: [0.6, 0.1], white: 0xffd873, shade: 0xe8893a, iris: 0xff8f26, iris2: 0xffd75e, iris0: 0x9c3a16, pupil: 0x0e1a24, pw: 0.34, ph: 0.46, iw: 0.8, ih: 0.84, lash: 0x07111a, line: 0xffd873, fierce: { color: C.body, y: 0.3, slope: 0.42 } });
  K.mouth({ ...glow, look: frame(0, -0.1), y: -0.17, w: 0.14, h: 0.09, line: 0xffd873, rim: 0x07111a, inside: 0xff9f36, tongue: 0xffe9a0, thick: 0.12, fang: 0.055, tooth: C.body, lift: 0.008, calm: [[-0.14, 0.014], [-0.075, -0.02], [0, 0.016], [0.075, -0.02], [0.14, 0.014]] });

  // hood over the clock: two swept boards that serve it for brows
  for (const s of [1, -1]) K.put('eave' + (s > 0 ? 'L' : 'R'), crisp(tube([[s * -0.03, 2.43, 0.54], [s * 0.2, 2.26, 0.58], [s * 0.45, 2.07, 0.56], [s * 0.64, 2.03, 0.5]], [0.17, 0.16, 0.15, 0.11], { seg: 4, sides: 4, up: [0, 1, 0.0], sy: 0.26, cap: 0.12, twist: 0 }), 50), s > 0 ? C.lead : C.wood2);
  K.put('head', crisp(rings([[V(0, 2.4, 0.5), V(-0.46, 2.05, 0.5), V(0.46, 2.05, 0.5)], [V(0, 2.4, 0.1), V(-0.46, 2.05, 0.1), V(0.46, 2.05, 0.1)]]), 20), C.slate, { ink: false });

  // beard of kelp, longer than it was
  for (const [x, l, r] of [[-0.25, 0.3, 0.062], [-0.13, 0.42, 0.07], [0, 0.5, 0.074], [0.13, 0.4, 0.07], [0.25, 0.28, 0.062]]) K.put('kelp', tuft([x, 1.235 + Math.abs(x) * 0.35, 0.6 - Math.abs(x) * 0.2], [x * 0.5, -1, 0.14], l, r, [0, 0, 0.05], { sides: 4, seg: 3, flat: 0.45 }), null, { soft: (a, y, z, u) => weed(u) });

  // ---- spire: rows of slate lapped like scales, blown back by every storm since it sank
  const bend = (v) => { const t = Math.max(0, (v.y - 2.12) / 0.86); v.x += 0.11 * t * t; v.z = Math.min(v.z, v.y < 2.3 ? 0.4 : 9) + HZ - 0.02 - 0.3 * t ** 1.7; return v; }, rows = [[2.13, 0.52], [2.23, 0.39], [2.38, 0.315], [2.53, 0.25], [2.68, 0.185], [2.83, 0.12], [3.0, 0.03]], R8 = (r, y) => Array.from({ length: 8 }, (_, i) => { const a = ((i + 0.5) / 8) * TAU; return bend(V(Math.sin(a) * r, y, Math.cos(a) * r)); }), sp = [];
  for (let i = 0; i < rows.length - 1; i++) sp.push(R8(rows[i][1] * 1.06 + 0.012, rows[i][0] - 0.02), R8(rows[i + 1][1], rows[i + 1][0]));
  K.put('head', crisp(rings(sp, bend(V(0, 2.12, 0)), bend(V(0, 3.04, 0))), 30), null, { skin: (x, y) => { const q = clamp((y - 2.2) / 0.36), r = clamp((y - 2.56) / 0.3); return r > 0 ? [['spire1', 1 - r], ['spire2', r]] : [['head', 1 - q], ['spire1', q]]; }, soft: (x, y, z, a) => slates(a) });
  K.put('vane', tube([[0.1, 2.94, -0.25], [0.11, 3.15, -0.28]], 0.016, { seg: 1, sides: 4 }), C.iron2); K.put('vane', ball(0.034, 0.034, 0.034, 6, 4), C.brass, { at: xf(0.104, 3.03, -0.265) });
  K.put('flag1', sheet((u, v) => [0.11 + 0.03 * Math.sin(u * 7), 3.19 - v * 0.2 * (1 - 0.45 * u) - 0.05 * u - (v > 0.9 ? 0.025 * Math.sin(u * 19) : 0), -0.28 - u * 0.5], 6, 1, 0.012), (x, y, z, a) => (a > 0.34 && a < 0.66 ? C.leg : C.sail), { chain: ['flag1', 'flag2'] });

  // ---- three belfry windows and the tide that comes out of them
  const arch = [[-0.15, -0.2], [-0.15, 0.06], [-0.1, 0.17], [0, 0.25], [0.1, 0.17], [0.15, 0.06], [0.15, -0.2]];
  for (const [bn, yaw] of [['L', Math.PI / 2], ['R', -Math.PI / 2], ['B', Math.PI]]) {
    const d = 0.4, B = bn === 'B', o = V(Math.round(Math.sin(yaw)), 0, Math.round(Math.cos(yaw))), M = xf(o.x * d, 1.8, o.z * d + HZ, 0, yaw), s = new THREE.Shape(arch.map(([x, y]) => new THREE.Vector2(x, y)));
    K.put('head', new THREE.ShapeGeometry(s, 1), 0x0b2430, { at: M.clone().multiply(xf(0, 0, 0.02)), ink: false }); K.put('head', crisp(tube(arch.map(([x, y]) => [x * 1.1, y * 1.05, 0.02]), 0.04, { seg: 6, sides: 3, up: [0, 0, 1], cap: 0.2 }), 50), C.stone, { at: M });
    const q = (r, y) => [o.x * r, y, o.z * r + HZ], f = B ? 0.12 : 0;
    K.joint('pour' + bn, 'head', ...q(0.3, 1.76)); K.joint('mid' + bn, 'body', ...q(0.78 + f, 0.9)); K.joint('end' + bn, 'body', ...q(0.88 + f, 0.05));
    K.put('pour' + bn, tube([q(0.36, 1.73), q(0.5, 1.77), q(0.68 + f * 0.5, 1.58), q(0.8 + f, 1.1), q(0.86 + f, 0.55), q(0.88 + f, 0.02)], [0.115, 0.13, 0.13, 0.15, 0.165, 0.18, 0.2], { seg: n(9), sides: 6, up: B ? [1, 0, 0] : [0, 0, 1], sx: [0.55, 0.5, 0.42, 0.36, 0.34, 0.36], cap: 0.1 }), null, { layer: 'water', ink: true, chain: ['pour' + bn, 'mid' + bn, 'end' + bn], soft: (x, y, z, a) => tide(a) });
    K.put('end' + bn, cluster([0, 0, 0], [[0, 0.01, 0, 0.13, 0.1, 0.13], [0.14, 0, 0.02, 0.11, 0.08, 0.11], [-0.14, 0, -0.02, 0.11, 0.08, 0.11], [0.05, 0, 0.13, 0.095, 0.075, 0.095], [-0.04, 0, -0.13, 0.095, 0.075, 0.095]], 9, 3), null, { at: xf(...q(0.89 + f, 0.05), 0, yaw), layer: 'water', ink: true, soft: (x, y) => froth(y) });
  }

  // ---- eight legs, each standing on an anchor. The right front one is the biggest, as the right claw always was
  const legs = [];
  for (const s of [1, -1]) [[0.48, 1.12], [1.14, 1.08], [1.94, 1.08], [2.62, 1.08]].forEach(([a, R], i) => {
    const dx = Math.sin(a) * s, dz = Math.cos(a), id = (s > 0 ? 'L' : 'R') + i, g = i ? 1 : s > 0 ? 1.14 : 1.4, r = 0.115 * (i ? 1 : s > 0 ? 1.1 : 1.24), h = V(dx * 0.38, 0.6, dz * 0.38), k = V(dx * 0.86, 0.86, dz * (i ? 0.86 : 0.92)), t = V(dx * R, 0.09 * g, dz * R);
    K.joint('t' + id, 'trunk', h.x, h.y, h.z); K.joint('s' + id, 't' + id, k.x, k.y, k.z); K.joint('p' + id, 'body', t.x, t.y, t.z); K.reach('t' + id, 's' + id, 'p' + id, [dx, 0.9, dz]);
    K.put('t' + id, tube([h.toArray(), h.clone().lerp(k, 0.55).add(V(0, r * 0.6, 0)).toArray(), k.clone().add(V(dx * 0.02, 0, dz * 0.02)).toArray()], [r * 0.75, r * 1.2, r * 0.72], { seg: 2, sides: 6, cap: 1.9 }), null, { soft: (x, y, z, u) => thigh(u) });
    K.put('s' + id, tube([k.clone().add(V(-dx * 0.03, r * 0.2, -dz * 0.03)).toArray(), k.clone().lerp(t, 0.38).add(V(dx * r * 0.7, 0, dz * r * 0.7)).toArray(), t.toArray()], [r * 0.98, r * 1.0, r * 0.62, r * 0.34], { seg: 4, sides: 6, cap: 0.35, up: [dx, 0.3, dz], sx: 0.86 }), null, { soft: (x, y, z, u) => shin(u) });
    const T = V(dz, 0, -dx), Q = 0.18 * g, pts = []; for (let j = 0; j <= 6; j++) { const e = (j / 6 - 0.5) * 3.5; pts.push([t.x + T.x * Math.sin(e) * Q * 1.08 + dx * 0.02, Q * 0.98 - Math.cos(e) * Q * 0.86 + 0.018 * g, t.z + T.z * Math.sin(e) * Q * 1.08 + dz * 0.02]); }
    K.put('p' + id, crisp(tube(pts, [0.004, 0.07 * g, 0.036 * g, 0.044 * g, 0.036 * g, 0.07 * g, 0.004], { seg: 6, sides: 4, up: [dx, 0, dz], cap: 0.2 }), 50), null, { soft: (x, y, z, u) => fluke(Math.abs(u - 0.5) * 2) });
    legs.push({ id, s, i, x: dx * R, z: dz * R, ph: ((i % 2) ^ (s > 0 ? 0 : 1)) * 0.5 });
  });
  for (const [b, x, y, z, rx, rz, r] of [['trunk', 0.44, 0.6, 0.22, 0.5, -1.2, 0.06], ['trunk', -0.12, 0.66, -0.54, -1.45, 0, 0.056]]) barnacle(K, b, xf(x, y, z, rx, 0, rz), r);

  rig.anchor('mouth', 'face', 0, -0.1, 0.3); rig.anchor('chest', 'neck', 0, 0.42, 0.62); rig.anchor('head', 'head', 0, 1.4, -0.1); rig.anchor('feet', 'body', 0, 0, 0);
  K.floor(['trunk', 'head', 'spire1', 'spire2', 'vane', 'eaveL', 'eaveR', ...BELLS.map((q) => q.B)]); K.shoutAt = { attack: [0.34, 0.74], energy: [0.2, 0.86] };

  // ---- clips: a building that has learnt to walk. The anchors hold, the timbers follow late, the bells later still, and the water last of all
  let surge = 0, ebb = 1; // how hard the tide runs this frame, and how much of it is left
  const each = (fn) => legs.forEach(fn), P = (b, l) => b['p' + l.id].position, splay = (b, x) => each((l) => { P(b, l).x += l.x * x; P(b, l).z += l.z * x; });
  const swing = (b, q, out, along = 0) => { const r = b[q.B].rotation, c = Math.cos(q.a), d = Math.sin(q.a); r.x += along * d - out * c; r.z += out * d + along * c; }; // a bell thrown outward, or along the ring
  /** The peal runs round the ring one bell after another. p: where it has got to, in turns. */
  const peal = (b, w, p, amp) => { for (const q of BELLS) { const u = p - q.i / 8, f = u - Math.floor(u); swing(b, q, w * amp * Math.sin(f * TAU * 1.5) * Math.exp(-f * 3.2)); } };
  const tower = (b, x, z, y = 0) => { b.neck.rotation.x += x * 0.6; b.neck.rotation.z += z * 0.6; b.head.rotation.x += x * 0.4; b.head.rotation.z += z * 0.4; b.neck.rotation.y += y * 0.4; b.head.rotation.y += y * 0.6; };
  const spire = (b, x, z) => { b.spire1.rotation.x += x * 0.5; b.spire2.rotation.x += x; b.spire1.rotation.z += z * 0.5; b.spire2.rotation.z += z; };
  const brow = (b, tilt, drop = 0) => { b.eaveL.rotation.z += tilt; b.eaveR.rotation.z -= tilt; b.eaveL.position.y -= drop; b.eaveR.position.y -= drop; }; // up at the ends is open, down is sorry; dropped is stern

  rig.clip('idle', (b, t, k, w) => { // rides at anchor: swell under the hull, a ripple round the bells, a look about; each time round a different bell speaks
    const s = Math.sin(k * TAU), s2 = Math.sin(k * TAU * 2 - 0.6), look = ramp01(k, 0.12, 0.2) * (1 - ramp01(k, 0.42, 0.5)) - ramp01(k, 0.6, 0.68) * (1 - ramp01(k, 0.86, 0.94)), one = BELLS[(Math.floor(t / 5.2) * 3 + 1) % 8], f = clamp((k - 0.5) / 0.4), lift = bump(k, 0.26, 0.31, 0.36);
    b.trunk.position.y += w * (0.018 * s2 - 0.006); b.trunk.rotation.z += w * 0.012 * s; tower(b, w * 0.02 * Math.sin(k * TAU - 0.8), w * 0.035 * Math.sin(k * TAU - 0.7), w * 0.3 * look); b.head.rotation.x += w * 0.05 * Math.abs(look); spire(b, w * 0.03 * Math.sin(k * TAU - 1.6), w * 0.05 * Math.sin(k * TAU - 1.7)); brow(b, w * 0.07 * Math.abs(look));
    for (const q of BELLS) swing(b, q, w * 0.06 * Math.sin(k * TAU * 2 - q.i * 0.785)); swing(b, one, w * 0.62 * Math.sin(f * TAU * 3) * (1 - f) ** 1.5 * (f > 0 ? 1 : 0)); P(b, legs[4]).y += w * 0.12 * lift; P(b, legs[4]).z += w * 0.07 * lift; b.pR0.rotation.x -= w * 0.4 * lift;
  });
  const gait = (b, w, k, o) => K.stride(w, k, legs.map((l) => ['p' + l.id, l.ph + l.i * 0.045]), o);
  rig.clip('walk', (b, t, k, w) => { // eight anchors, four at a time; the tower rolls like a mast
    const q = k * TAU; gait(b, w, k, { len: 0.72, lift: 0.2, duty: 0.62, pitch: 0.3 }); b.trunk.position.y += w * (-0.02 + 0.022 * Math.cos(q * 2 - 0.6)); b.trunk.position.x += w * 0.03 * Math.sin(q); b.trunk.rotation.z += w * 0.035 * Math.sin(q); b.trunk.rotation.y += w * 0.05 * Math.cos(q); tower(b, w * (0.04 + 0.025 * Math.sin(q * 2 - 1)), w * 0.1 * Math.sin(q - 0.8), -w * 0.06 * Math.cos(q)); spire(b, w * (-0.06 + 0.05 * Math.sin(q * 2 - 1.8)), w * 0.1 * Math.sin(q - 1.7)); for (const n of FALLS) { b['mid' + n].position.z -= w * 0.1; b['end' + n].position.z -= w * 0.2; }
  });
  rig.clip('run', (b, t, k, w) => { // low, leaning, everything streaming behind it
    const q = k * TAU; gait(b, w, k, { len: 0.98, lift: 0.3, duty: 0.4, pitch: 0.45 }); b.body.position.y += w * 0.02; b.trunk.position.y += w * (-0.04 + 0.045 * Math.cos(q * 2 - 0.5)); b.trunk.rotation.x += w * 0.08; b.trunk.rotation.z += w * 0.05 * Math.sin(q); b.trunk.rotation.y += w * 0.07 * Math.cos(q); tower(b, w * (0.24 + 0.04 * Math.sin(q * 2 - 1)), w * 0.13 * Math.sin(q - 0.8), 0); b.head.rotation.x -= w * 0.16; spire(b, w * (-0.22 + 0.08 * Math.sin(q * 2 - 1.8)), w * 0.13 * Math.sin(q - 1.7)); brow(b, w * 0.1, w * 0.05); for (const n of FALLS) { b['mid' + n].position.z -= w * 0.22; b['end' + n].position.z -= w * 0.5; } surge = Math.max(surge, w * 0.25);
  });
  rig.clip('attack', (b, t, k, w) => { // rears until it blots out the sky, hangs there, then both front anchors and the whole steeple come down
    const pre = bump(k, 0, 0.08, 0.18), a = ramp01(k, 0.05, 0.3) * (1 - ramp01(k, 0.4, 0.5)), d = ramp01(k, 0.38, 0.5) * (1 - ramp01(k, 0.74, 1)), hit = bump(k, 0.48, 0.53, 0.76), back = bump(k, 0.66, 0.8, 1), sh = Math.sin(t * 70) * (0.006 * a + 0.02 * hit);
    b.body.position.z += w * (0.85 * d - 0.12 * a); b.trunk.position.y += w * (-0.08 * pre + 0.24 * a - 0.16 * hit); b.trunk.position.z -= w * 0.2 * a; b.trunk.position.x += w * sh; b.trunk.rotation.x += w * (0.05 * pre - 0.36 * a + 0.22 * hit); tower(b, w * (0.1 * pre - 0.36 * a + 0.72 * hit + 0.14 * d - 0.1 * back), 0); b.head.rotation.x += w * (0.3 * a - 0.18 * hit); spire(b, w * (-0.16 * pre + 0.22 * a + 0.32 * hit - 0.3 * back), 0); brow(b, w * 0.12 * a, w * 0.07 * (a + d));
    each((l) => { const p = P(b, l), r = b['p' + l.id].rotation; if (l.i === 0) { const big = l.s < 0 ? 1.12 : 1; p.y += w * (0.98 * big * a + 0.25 * bump(k, 0.36, 0.42, 0.5)); p.z += w * (0.1 * a + 0.24 * d); p.x += w * l.s * (0.14 * a - 0.06 * hit); r.x += w * (-0.95 * a + 0.1 * hit); } else if (l.i === 1) { p.y += w * 0.34 * a; p.z += w * (0.1 * a + 0.08 * d); p.x += w * l.s * 0.06 * a; r.x -= w * 0.4 * a; } else { p.z += w * 0.07 * d; p.y += w * 0.07 * bump(k, 0.4 + 0.02 * l.i, 0.46, 0.54); p.x += w * l.s * 0.08 * hit; } });
    for (const q of BELLS) swing(b, q, w * (0.75 * hit + 0.25 * a) * (0.8 + 0.2 * Math.sin(q.i * 2.3))); b.great.rotation.x += w * 0.5 * Math.sin((k - 0.5) * 34) * bump(k, 0.5, 0.56, 1); surge = Math.max(surge, w * (0.35 * a + 1.1 * hit));
  });
  rig.clip('energy', (b, t, k, w) => { // the full peal: the ring of bells goes round like a carousel until they fly, stops dead, and all nine speak at once
    const on = ramp01(k, 0.03, 0.14) * (1 - ramp01(k, 0.9, 1)), u = clamp((k - 0.06) / 0.6), fast = bump(u, 0, 0.82, 1), turn = 3 * u * u * (3 - 2 * u), a = (turn - Math.round(turn)) * TAU, in2 = bump(k, 0.55, 0.66, 0.72), boom = ramp01(k, 0.69, 0.75) * (1 - ramp01(k, 0.86, 1)), sh = Math.sin(t * 66) * (0.014 * boom + 0.006 * in2);
    b.trunk.position.y += w * (0.05 * on + 0.05 * fast - 0.2 * in2 + 0.15 * boom); b.trunk.position.x += w * (sh + 0.05 * Math.sin(a) * fast); b.trunk.position.z += w * 0.05 * Math.cos(a) * fast; tower(b, w * (0.09 * Math.cos(a) * fast + 0.2 * in2 - 0.3 * boom), -w * 0.09 * Math.sin(a) * fast); spire(b, w * (0.1 * Math.cos(a - 0.9) * fast + 0.3 * in2 - 0.24 * boom), -w * 0.1 * Math.sin(a - 0.9) * fast);
    b.ring.rotation.y += w * a; b.ring.position.y += w * (0.05 * fast - 0.06 * in2 + 0.09 * boom); b.ring.scale.addScalar(w * (0.05 * fast + 0.14 * boom)); for (const q of BELLS) { swing(b, q, w * (1.25 * fast - 0.5 * in2 + (1.5 + 0.14 * Math.sin(t * 40 + q.i)) * boom), -w * 0.3 * fast); b[q.B].scale.addScalar(w * 0.2 * boom); } b.great.rotation.z += w * 0.5 * Math.sin(t * 17) * boom; b.great.scale.addScalar(w * 0.12 * boom); b.face.scale.addScalar(w * 0.03 * boom); brow(b, w * (0.06 * on + 0.2 * boom), w * (0.07 * on - 0.09 * boom));
    each((l) => { if (l.i === 0) { P(b, l).y += w * 0.42 * boom; P(b, l).x += w * l.s * 0.18 * boom; b['p' + l.id].rotation.x -= w * 0.8 * boom; } }); splay(b, w * (0.05 * on + 0.05 * boom)); surge = Math.max(surge, w * (0.5 * fast + 1.6 * boom)); ebb = Math.min(ebb, 1 - w * 0.55 * in2);
  });
  rig.clip('hurt', (b, t, k, w) => { // the whole nave shudders; bells jangle; the water chokes
    const r = bump(k, 0, 0.2, 1), s = Math.sin(k * 24) * (1 - k); b.body.position.z -= w * 0.1 * r; b.trunk.position.z -= w * 0.2 * r; b.trunk.position.y -= w * 0.1 * r; b.trunk.rotation.x -= w * 0.12 * r; tower(b, -w * 0.3 * r, w * 0.13 * s, w * 0.2 * s); spire(b, w * 0.3 * r, w * 0.2 * s); b.face.position.z -= w * 0.09 * r; brow(b, -w * 0.16 * r); for (const q of BELLS) swing(b, q, w * 0.5 * s * Math.sin(q.i * 2.1 + 1), w * 0.4 * s); each((l) => { if (l.i === 0) { P(b, l).y += w * 0.22 * bump(k, 0.02, 0.2, 0.55); P(b, l).z += w * 0.05 * r; b['p' + l.id].rotation.x -= w * 0.5 * bump(k, 0.02, 0.2, 0.55); } }); ebb = Math.min(ebb, 1 - w * 0.6 * bump(k, 0.02, 0.16, 0.7));
  });
  rig.clip('faint', (b, t, k, w) => { // legs give way in pairs, the hull grounds, the tide runs out, and the steeple wilts sideways with its lights going down
    const sway = Math.sin(k * 17) * bump(k, 0, 0.1, 0.26), d1 = ramp01(k, 0.1, 0.22), d2 = ramp01(k, 0.24, 0.36), f = ramp01(k, 0.42, 0.7), b1 = bump(k, 0.34, 0.39, 0.5), b2 = bump(k, 0.68, 0.74, 0.86), last = Math.sin((k - 0.7) * 40) * bump(k, 0.68, 0.74, 1); K.rest = Math.max(K.rest, w * d2);
    b.trunk.position.y -= w * (0.12 * d1 + 0.2 * d2); b.trunk.rotation.x += w * (0.14 * d1 - 0.1 * d2); b.trunk.rotation.z += w * (0.05 * sway - 0.06 * f); tower(b, w * (0.16 * d1 - 0.02 * f + 0.06 * b1), w * (0.14 * sway - 0.62 * f + 0.05 * b2), 0); b.head.rotation.y += w * 0.18 * f; b.head.rotation.z -= w * 0.12 * f; spire(b, w * (0.1 * d1 + 0.12 * f), w * (0.12 * sway - 0.62 * f + 0.1 * b2)); b.face.position.z -= w * 0.05 * f; brow(b, -w * (0.12 * d1 + 0.12 * f), w * 0.1 * f);
    each((l) => { const g = l.i < 2 ? d1 : d2, p = P(b, l); p.x += w * l.x * 0.3 * g; p.z += w * l.z * 0.3 * g; b['p' + l.id].rotation.z -= w * l.s * 0.3 * f * (l.i === 1 || l.i === 2 ? 1 : 0.3); }); for (const q of BELLS) swing(b, q, w * 0.3 * last, w * 0.25 * last); ebb = Math.min(ebb, 1 - w * ramp01(k, 0.2, 0.58));
  });
  rig.clip('happy', (b, t, k, w) => { // a jig, for a church: rocks from side to side with its near feet up, all bells jingling, fountains out of the windows
    const on = ramp01(k, 0, 0.1) * (1 - ramp01(k, 0.88, 1)), q = k * TAU * 2.5, s = Math.sin(q), h = Math.abs(Math.cos(q)); b.trunk.position.y += w * (0.1 * h - 0.03) * on; b.trunk.position.x += w * 0.11 * s * on; b.trunk.rotation.z -= w * 0.07 * s * on; tower(b, -w * 0.05 * on, w * 0.26 * Math.sin(q - 0.7) * on, w * 0.16 * s * on); spire(b, 0, w * 0.34 * Math.sin(q - 1.6) * on); brow(b, w * (0.14 + 0.08 * h) * on);
    each((l) => { const up = Math.max(0, l.s * s) * on * [1, 0.7, 0.3, 0.2][l.i]; P(b, l).y += w * 0.36 * up; b['p' + l.id].rotation.x -= w * 0.7 * up * (l.i < 2 ? 1 : -0.6); }); for (const z of BELLS) swing(b, z, w * 0.42 * Math.sin(q * 2 + z.i * 1.57) * on, w * 0.2 * Math.cos(q) * on); surge = Math.max(surge, w * on * (0.25 + 0.55 * h));
  });
  rig.clip('appear', (b, t, k, w) => { // a church drops out of the dark and stands there, shut. The bells count round, its eyes open, and it gets up
    const f = ramp01(k, 0, 0.2), q = bump(k, 0.18, 0.24, 0.36), s = ramp01(k, 0, 0.07), up = ramp01(k, 0.5, 0.68), o = bump(k, 0.62, 0.72, 0.9), strain = Math.sin(t * 60) * 0.01 * bump(k, 0.46, 0.54, 0.66); b.body.position.y += (1 - f * f) * 2.2; b.body.scale.addScalar(-1 + s); b.body.scale.y -= 0.05 * q; b.trunk.position.y += -0.3 * (1 - up) + 0.08 * o; b.trunk.position.x += strain; tower(b, 0.1 * q - 0.12 * o, 0.05 * Math.sin((k - 0.2) * 40) * bump(k, 0.2, 0.25, 0.42)); spire(b, 0.2 * q - 0.2 * o, 0.1 * Math.sin((k - 0.2) * 40 - 1) * bump(k, 0.2, 0.25, 0.46)); if (k > 0.19) K.rest = Math.max(K.rest, 1 - up);
    each((l) => { const g = ramp01(k, 0.48 + (l.i % 2) * 0.05, 0.62 + (l.i % 2) * 0.05), p = P(b, l); p.x -= l.x * 0.42 * (1 - g); p.z -= l.z * 0.42 * (1 - g); p.y += 0.16 * bump(g, 0, 0.5, 1); }); peal(b, 1, clamp((k - 0.2) / 0.34) * 1.05, k > 0.2 ? 0.9 : 0); for (const z of BELLS) swing(b, z, 0.5 * o); brow(b, -0.14 * (1 - ramp01(k, 0.42, 0.5)) + 0.14 * o, 0.1 * (1 - ramp01(k, 0.42, 0.5))); ebb = Math.min(ebb, ramp01(k, 0.42, 0.56)); surge = Math.max(surge, 1.2 * bump(k, 0.44, 0.56, 0.86));
  });
  rig.clip('sleep', (b, t, k, w) => { // sits down on its own hull with its anchors drawn in, brows pulled over the clock, and drips
    const s = Math.sin(k * TAU), c = Math.sin(k * TAU - 0.9); K.rest = Math.max(K.rest, w); b.trunk.position.y -= w * 0.24; b.trunk.scale.y += w * 0.014 * s; tower(b, w * (0.1 + 0.02 * s), w * (-0.09 + 0.015 * c), w * 0.1); b.head.position.y -= w * 0.05; spire(b, w * (0.1 + 0.03 * c), -w * (0.26 + 0.05 * c)); brow(b, -w * 0.15, w * (0.13 + 0.01 * s)); b.face.position.z -= w * 0.04; b.face.scale.addScalar(w * 0.015 * s); each((l) => { P(b, l).x -= w * l.x * 0.16; P(b, l).z -= w * l.z * 0.16; }); for (const q of BELLS) swing(b, q, w * 0.025 * Math.sin(k * TAU - q.i * 0.785)); ebb = Math.min(ebb, 1 - w * (0.7 - 0.05 * s));
  });

  // ---- what hangs, hangs true: each bell is a weight on a rope, and the falls keep to the ground
  const bob = BELLS.map((q, i) => ({ q, x: 0, z: 0, vx: 0, vz: 0, f: 78 - 5 * ((i * 3) % 5) })), falls = []; let first = true;
  rig.tick((t, dt, r) => {
    const b = r.bones, X = b.body.position.x + b.trunk.position.x - b.trunk.rotation.z * 0.7 - b.neck.rotation.z * 0.57, Z = b.body.position.z + b.trunk.position.z + b.trunk.rotation.x * 0.7 + b.neck.rotation.x * 0.57, tx = b.trunk.rotation.x + b.neck.rotation.x, tz = b.trunk.rotation.z + b.neck.rotation.z, rc = Math.cos(b.ring.rotation.y), rs = Math.sin(b.ring.rotation.y); let h = Math.min(dt, 0.05); const n = Math.max(1, Math.ceil(h / 0.012)); h /= n;
    for (const o of bob) { if (first) { o.x = X; o.z = Z; } for (let i = 0; i < n; i++) { o.vx += ((X - o.x) * o.f - o.vx * 2.6) * h; o.vz += ((Z - o.z) * o.f - o.vz * 2.6) * h; o.x += o.vx * h; o.z += o.vz * h; } const e = b[o.q.B].rotation, px = clamp((Z - o.z) * 3.4, -1, 1) - tx, pz = clamp((o.x - X) * 3.4, -1, 1) - tz; e.x += px * rc - pz * rs; e.z += pz * rc + px * rs; }
    b.great.rotation.x -= tx; b.great.rotation.z -= tz; b.flag1.rotation.y += 0.25 * wave(t, 0.7); b.flag2.rotation.y += 0.45 * wave(t, 0.7, -1.1); b.flag2.rotation.x += 0.12 * wave(t, 1.0); first = false;
    const a = r.cur.name, low = a === 'faint' ? lerp(1, 0.42, ramp01(r.cur.t / 2.4, 0.4, 0.9)) : a === 'sleep' ? lerp(1, 0.72, r.cur.w) : a === 'appear' ? 0.5 + 0.5 * ramp01(r.cur.t / 1.8, 0.42, 0.5) : 1; K.mats.lamp.color.setScalar(low * (0.95 + 0.04 * wave(t, 0.9) + 0.035 * wave(t, 4.3) + 0.12 * Math.min(1, surge)));
  });
  K.lag((b) => b.neck.rotation.z + b.head.rotation.z + b.trunk.rotation.z, (b, d) => { b.kelp.rotation.z += clamp(d * 1.1, -0.6, 0.6); b.spire1.rotation.z += d * 0.25; b.spire2.rotation.z += d * 0.4; b.flag1.rotation.z += d; b.vane.rotation.z += d * 0.3; }, 40, 4.5);
  K.lag((b) => b.neck.rotation.x + b.head.rotation.x + b.trunk.rotation.x + b.body.position.z * 0.5 + (b.body.position.y + b.trunk.position.y) * 0.5, (b, d) => { b.kelp.rotation.x += clamp(d * 0.9, -0.5, 0.6); b.spire1.rotation.x += clamp(d * 0.2, -0.2, 0.2); b.spire2.rotation.x += clamp(d * 0.35, -0.3, 0.3); b.flag1.rotation.x += d * 0.6; }, 40, 4.5);
  K.finish({ ink: 2.8 }); const U = pour(K.mats.water), m = new THREE.Matrix4(), v = V(0, 0, 0); let wet = 1;
  for (const n of FALLS) { const R = K.M['pour' + n].elements, E = K.M['end' + n].elements; falls.push({ top: rig.bones['pour' + n], mid: rig.bones['mid' + n], end: rig.bones['end' + n], dx: E[12] - R[12], dz: E[14] - R[14], y: R[13], x0: E[12], z0: E[14], x: 0, z: 0, vx: 0, vz: 0, on: false }); }
  rig.tick((t, dt, r) => { // last of all, when everything above is where it is going to be
    const B = r.bones.body, h = Math.min(dt, 0.05); wet += (ebb - wet) * Math.min(1, dt * 14); const g = Math.max(1e-3, wet); U.uFall.value += dt * (1 + 1.3 * surge); U.uEbb.value = Math.min(1, 0.4 + 0.6 * wet);
    for (const f of falls) { v.setFromMatrixPosition(K.seat(f.top, r.root, m)); const s = B.scale.x || 1e-3, out = 1 + 0.55 * surge, X = v.x + f.dx * out * s, Z = v.z + f.dz * out * s, y = v.y; if (!f.on) { f.on = true; f.x = X; f.z = Z; } for (let i = 0; i < 3; i++) { f.vx += ((X - f.x) * 55 - f.vx * 9) * h / 3; f.vz += ((Z - f.z) * 55 - f.vz * 9) * h / 3; f.x += f.vx * h / 3; f.z += f.vz * h / 3; }
      const ex = f.end.position.x - f.x0, ez = f.end.position.z - f.z0, high = y / s / f.y; f.end.position.set((f.x - B.position.x) / s + ex, 0.05 - B.position.y / s, (f.z - B.position.z) / s + ez); f.mid.position.set((lerp(v.x, f.x, 0.72) - B.position.x) / s + ex * 0.5 + f.dx * 0.12 * out, (0.05 + (y - 0.05) * 0.5 - B.position.y) / s, (lerp(v.z, f.z, 0.72) - B.position.z) / s + ez * 0.5 + f.dz * 0.12 * out);
      const fat = g * (1 + 0.3 * surge), dry = 1 - ramp01(wet, 0.03, 0.14); f.top.scale.setScalar(Math.max(1e-3, Math.min(1, g * 1.4))); f.mid.scale.set(fat, high * (1 - dry) + 1e-3, fat); f.end.scale.set(fat, Math.min(1, high) * (1 - dry) + 1e-3, fat); if (dry > 0) { v.sub(B.position).divideScalar(s); f.mid.position.lerp(v, dry); f.end.position.lerp(v, dry); } }
    surge = 0; ebb = 1;
  });
  return rig;
}
const brass = fade(0, 0xb57a2a, 0.13, C.brass, 0.36, 0xe8b14c, 0.52, C.brass, 0.66, 0xb97f2f), green = fade(0, C.verd2, 0.1, C.verd, 0.3, 0x2f8577, 0.6, 0x276a66), deep = fade(-0.3, 0x2c6a72, -0.16, 0x1e4c5a, 0, C.body, 0.28, 0x0c2029), weed = fade(0, 0x14505c, 0.5, 0x1f7f78, 1, 0x53b79a);
const thigh = fade(0, 0x8d3336, 0.45, C.leg, 1, C.leg2), shin = fade(0, C.leg2, 0.25, C.leg, 0.55, 0xa8433f, 0.78, C.tip, 1, 0x2c2338), fluke = fade(0, C.iron, 0.45, 0x4d6478, 0.8, C.iron2, 1, C.iron3), enamel = fade(0.33, 0xa98f62, 0.352, C.enamel2, 0.38, C.enamel, 0.44, C.enamel, 0.463, C.enamel2);
const hoop = fade(0, C.rope2, 0.12, C.rope2, 0.17, C.wood, 1, C.wood), rust = fade(0.3, C.brass2, 0.62, C.brass, 0.8, C.verd, 1.1, C.verd2), tide = fade(0, 0x3fb8c4, 0.2, 0x7fe3dc, 0.5, 0x4cc3cf, 0.85, 0x9ff0e6, 1, 0xf2fffb), froth = fade(-0.05, 0x8fe6e2, 0.03, 0xf4fffb);
const slates = fade(0, C.slate3, 0.04, C.slate2, 0.09, C.slate, 0.18, C.slate3, 0.22, C.slate2, 0.27, C.slate, 0.36, C.slate3, 0.4, C.slate2, 0.45, C.slate, 0.54, C.slate3, 0.6, C.slate2, 0.64, C.slate, 0.73, C.slate3, 0.8, C.slate2, 0.9, C.slate3, 1, 0x9fdccf);
