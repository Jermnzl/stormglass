// Knellhulk: Knellet grown into a walking belfry of wreck timber, three bells, a crusher claw and six heavy crab legs.
import { Kit, Rig, THREE, wave, bump, ramp01, clamp, lerp, xf, lathe, ball, tube, tuft, slab, block, sheet, disc2, strip2, frame, decal, crisp, fade } from './drumlin.js';
import { BELL, patina, waves, barnacle, crabLeg } from './tollkin.js';

const C = { ...BELL, wood: 0x82603f, wood2: 0xb08a5e, wood3: 0x573d2d, paint: 0x2f7f7c, sail: 0xe9ecdc, sea: 0x176273, body: 0x183a47 };
const V = (x, y, z) => new THREE.Vector3(x, y, z), TAU = Math.PI * 2, LR = ['L', 'R'], sg = (s) => (s === 'L' ? 1 : -1);

export function build({ quality } = {}) {
  const rig = new Rig({ id: 'knellhulk', height: 1.9, radius: 0.8, durs: { idle: 4.2, walk: 0.95, run: 0.62, attack: 1.0, energy: 1.6, faint: 1.8, appear: 1.2 } }), K = new Kit(rig, quality), n = (x) => K.n(x);
  const TILT = -0.98;
  K.joint('trunk', 'body', 0, 0.55, 0); K.joint('tower', 'trunk', 0, 0.7, -0.1); K.joint('bell', 'tower', 0, 1.34, -0.14, TILT); K.joint('clap', 'bell', 0, 1.1, 0.2, TILT); K.joint('face', 'clap', 0, 0.94, 0.42); K.joint('kelp', 'face', 0, 0.8, 0.49);
  for (const s of [1, -1]) { const S = s > 0 ? 'L' : 'R'; K.joint('side' + S, 'tower', s * 0.62, 1.42, -0.12); K.joint('tong' + S, 'side' + S, s * 0.62, 1.3, -0.12); }
  K.joint('mast', 'tower', 0, 1.5, -0.16); K.joint('flag1', 'mast', 0, 1.86, -0.2); K.joint('flag2', 'flag1', 0, 1.84, -0.42); K.joint('lamp', 'tower', 0, 1.36, -0.52);

  // deck: a clinker-built hull stern used as a carapace, with a line of old paint left on it
  const hull = lathe([[0, -0.2], [0.26, -0.17], [0.42, -0.06], [0.47, 0.06], [0.45, 0.12], [0, 0.13]], n(14), (v) => { v.z *= 0.92; if (v.z > 0) v.y += 0.05 * (v.z / 0.4); });
  K.put('trunk', hull, (x, y) => (y > 0.1 ? C.wood3 : y > 0.0 ? C.paint : y > -0.12 ? C.wood : C.wood3), { at: xf(0, 0.6, -0.04) });
  K.put('trunk', tube(Array.from({ length: 8 }, (_, i) => [Math.sin((i / 8) * TAU) * 0.462, 0.69 + (Math.cos((i / 8) * TAU) > 0 ? 0.05 * Math.cos((i / 8) * TAU) : 0), Math.cos((i / 8) * TAU) * 0.427 - 0.04]), 0.032, { seg: n(16), sides: 4, closed: true }), (x, y, z) => (Math.floor(Math.atan2(x, z) * 2.55 + 20) % 2 ? C.rope : C.rope2), { ink: false });

  // belfry: four salvaged ship's ribs curving in to a yard, cracked and mismatched
  const grain = fade(0, C.wood3, 0.3, C.wood, 0.75, C.wood, 1, C.wood2);
  for (const [sx, z, top, w] of [[1, 0.12, 1.55, 0.06], [-1, 0.12, 1.5, 0.064], [1, -0.36, 1.6, 0.066], [-1, -0.36, 1.52, 0.06]])
    K.put('tower', crisp(tube([[sx * 0.36, 0.66, z], [sx * 0.46, 0.95, z * 0.95], [sx * 0.4, 1.28, z * 0.75 - 0.03], [sx * 0.2, top, z * 0.4 - 0.08]], [w * 1.25, w, w, w * 0.75], { seg: 5, sides: 4, up: [0, 0, 1], twist: 0, cap: 0.1 }), 40), null, { soft: (x, y, zz, a) => grain(a) });
  // yard: heavy crossbeam with splintered ends, gently crooked
  K.put('tower', crisp(tube([[-0.8, 1.53, -0.13], [-0.35, 1.5, -0.13], [0.2, 1.52, -0.12], [0.8, 1.6, -0.13]], [0.05, 0.075, 0.08, 0.05], { seg: 5, sides: 5, cap: 0.9 }), 40), null, { soft: (x) => grain(0.3 + Math.abs(x) * 0.85) });
  // gable roof of lapped boards, one of them still red with lead paint, and the stump of a mast through the ridge
  K.put('mast', crisp(tube([[0, 1.45, -0.16], [0.02, 1.68, -0.18], [-0.01, 1.9, -0.2]], [0.07, 0.055, 0.045], { seg: 2, sides: 6, cap: 1.6 }), 40), C.wood3);
  for (const s of [1, -1]) for (const [d, y, w, c] of [[0.27, 1.525, 0.3, s > 0 ? C.wood : C.wood2], [0.11, 1.665, 0.27, s > 0 ? 0xa24a38 : C.wood]]) K.put('mast', block(w, 0.055, 0.44 - d * 0.12, 0.014), c, { at: xf(s * d, y, -0.14, 0.03 * s, 0, -s * 0.72) });
  // planked back: what is left of the ship's stern, a nameboard nobody can read, and her stern lantern still alight
  for (const [x, y, w, h, rz, c] of [[-0.2, 1.06, 0.19, 0.74, 0.05, C.wood], [0.01, 1.02, 0.18, 0.62, -0.03, C.paint], [0.21, 1.1, 0.18, 0.78, -0.06, C.wood2]]) K.put('tower', slab([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2 - 0.05], [w * 0.1, h / 2 + 0.05], [-w / 2, h / 2 - 0.02]], 0.03, 0.012), c, { at: xf(x, y, -0.4 + Math.abs(x) * 0.12, 0.1, 0, rz) });
  const board = xf(0, 1.15, -0.435, 0.1, Math.PI, -0.07); K.put('tower', block(0.78, 0.15, 0.05, 0.016), C.wood3, { at: board }); K.put('tower', block(0.7, 0.09, 0.05, 0.012), C.wood3, { at: xf(0.01, 0.84, -0.465, 0.1, 0, -0.05) });
  for (const [x, p] of [[-0.29, [[0, -0.04], [0, 0.045]]], [-0.2, [[-0.03, 0.04], [0.03, 0.01], [-0.02, -0.04]]], [-0.09, [[-0.03, -0.04], [0, 0.045], [0.03, -0.04]]], [0.11, [[-0.03, 0.04], [0.02, 0.03], [-0.02, -0.005], [0.03, -0.04]]], [0.23, [[-0.025, -0.04], [-0.02, 0.04], [0.03, 0.02]]]]) { const a = strip2(p.map(([u, v]) => [u + x, v]), 0.02, p.length + 1, true), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(a.verts.flatMap(([u, v]) => [u, v, 0.029]), 3)); g.setIndex(a.tris.flat()); g.computeVertexNormals(); K.put('tower', g, C.brass2, { at: board, ink: false }); }
  K.put('lamp', tube([[0, 1.56, -0.3], [0, 1.53, -0.5], [0, 1.4, -0.55]], 0.022, { seg: 4, sides: 4 }), C.wood3); K.put('lamp', lathe([[0, 0.2], [0.035, 0.18], [0.085, 0.12], [0.07, 0.115]], 7), C.brass, { at: xf(0, 1.23, -0.55) }); K.put('lamp', lathe([[0, -0.035], [0.075, -0.03], [0.075, -0.005]], 7), C.brass, { at: xf(0, 1.23, -0.55) });
  K.put('lamp', lathe([[0.058, -0.005], [0.07, 0.05], [0.062, 0.115]], 7), null, { at: xf(0, 1.23, -0.55), layer: 'lamp', soft: (x, y) => flame(y) });
  // lashings where timbers cross
  const lash = (bone, x, y, z, r, rz = 0) => { for (let i = -0.5; i <= 0.5; i++) K.put(bone, tube(Array.from({ length: 6 }, (_, j) => [i * 0.042, Math.sin((j / 6) * TAU) * r, Math.cos((j / 6) * TAU) * r]), 0.024, { seg: 7, sides: 3, closed: true }), i > 0 ? C.rope : C.rope2, { at: xf(x, y, z, 0, 0, rz), ink: false }); };
  lash('tower', 0.62, 1.57, -0.13, 0.074); lash('tower', -0.62, 1.52, -0.13, 0.068);

  // great bell with the grown clapper-beast inside
  const H = 0.68, prof = [[0.435, 0], [0.415, 0.045], [0.35, 0.13], [0.31, 0.27], [0.29, 0.42], [0.25, 0.55], [0.15, 0.645], [0, 0.67]], bo = { local: true, at: xf(0, -0.8, 0, 0, 0, 0, 1.06) };
  const wall = lathe(prof, n(18)); K.put('bell', wall, null, { ...bo, soft: (x, y) => brass(y) }); patina(K, 'bell', wall, H, 0.42, bo, [0.55, 1.6, 4.2, 5.5], [C.verd, C.verd2]); waves(K, 'bell', wall, 0.31, 0.075, 0.13, bo, C.bronze, (i) => i > 4 && i < 8);
  K.put('bell', lathe([[0, 0.58], [0.18, 0.54], [0.25, 0.4], [0.28, 0.2], [0.34, 0.05], [0.42, 0.002]], n(14)), null, { ...bo, ink: false, soft: (x, y) => throat(y) });
  const ring = (y, r, w, seg = 18, col = C.brass2) => K.put('bell', tube(Array.from({ length: 8 }, (_, i) => [Math.sin((i / 8) * TAU) * r, y, Math.cos((i / 8) * TAU) * r]), w, { seg: n(seg), sides: 4, closed: true }), col, bo);
  ring(0.014, 0.42, 0.035, 18, (x, y, z) => (Math.sin(Math.atan2(x, z) * 4 + 1) > 0.35 ? C.brass2 : C.verd)); ring(0.45, 0.289, 0.02, 16); ring(0.17, 0.345, 0.019, 16);
  // a crack runs up from the lip
  K.put('bell', decal(wall, frame(0.85, 0, [0, 0.25, 0]), strip2([[0.03, -0.24], [-0.02, -0.13], [0.03, -0.05], [-0.025, 0.06], [0.01, 0.14]], [0.034, 0.028, 0.026, 0.02, 0.003], 6, true), { lift: 0.012 }), C.dark, { ...bo, ink: false });
  K.put('bell', tube([[-0.07, 0.62, 0], [-0.075, 0.72, 0], [0, 0.79, 0], [0.075, 0.72, 0], [0.07, 0.62, 0]], 0.032, { seg: 5, sides: 5 }), C.verd, { ...bo, ink: false });

  const FM = xf(0, 0.95, 0.4, 0.04), body = ball(0.265, 0.235, 0.19, n(14), n(9), (v) => { v.x *= 1 + 0.35 * Math.max(0, -v.y / 0.24); }), F = frame(0, -0.1), glow = { at: FM, target: body, bone: 'face', layer: 'lamp' };
  K.put('face', body, null, { at: FM, soft: (x, y) => deep(y) });
  K.eyes({ ...glow, yaw: 0.42, pitch: 0.02, x: 0.02, y: 0.045, rx: 0.08, ry: 0.082, tilt: 0.16, lid: [0.42, 0.36], white: 0xffd873, shade: 0xe8893a, iris: 0xff8f26, iris2: 0xffd75e, iris0: 0x9c3a16, pupil: 0x0e1a24, pw: 0.38, ph: 0.5, iw: 0.82, ih: 0.86, lash: 0x07111a, line: 0xffd873 });
  K.mouth({ ...glow, look: F, y: -0.09, w: 0.12, h: 0.075, line: 0xffd873, rim: 0x07111a, inside: 0xff9f36, tongue: 0xffe9a0, thick: 0.13, fang: 0.05, tooth: C.body, lift: 0.008, calm: [[-0.125, 0.018], [-0.085, -0.014], [-0.043, 0.014], [0, -0.018], [0.043, 0.014], [0.085, -0.014], [0.125, 0.018]] });
  // kelp whiskers hang from the chin
  for (const [x, l] of [[-0.14, 0.2], [-0.05, 0.28], [0.045, 0.25], [0.13, 0.19]]) K.put('kelp', tuft([x, 0.8, 0.49], [x * 1.2, -1, 0.35], l, 0.048, [0, 0, 0.05], { sides: 4, seg: 3, flat: 0.45 }), null, { soft: (a, y, z, u) => weed(u) });

  // side bells
  const sp = [[0.155, 0], [0.145, 0.025], [0.115, 0.08], [0.1, 0.17], [0.05, 0.235], [0, 0.245]], sw = lathe(sp, n(9));
  for (const s of [1, -1]) {
    const S = s > 0 ? 'L' : 'R', k = s > 0 ? 1.06 : 0.86, M = xf(s * 0.62, 1.08 + (s > 0 ? 0.03 : 0.015), -0.12, 0, 0, 0, k);
    K.put('side' + S, sw, null, { at: M, soft: (x, y) => (s > 0 ? brass(y * 2.6) : green(y)) });
    K.put('side' + S, tube(Array.from({ length: 6 }, (_, i) => [Math.sin((i / 6) * TAU) * 0.15, 0.012, Math.cos((i / 6) * TAU) * 0.15]), 0.017, { seg: 10, sides: 3, closed: true }), s > 0 ? C.brass2 : C.verd2, { at: M });
    K.put('side' + S, lathe([[0, 0.02], [0.148, 0.004]], n(9)), C.dark, { at: M.clone().multiply(xf(0, 0, 0, Math.PI)), ink: false });
    K.put('side' + S, tube([[s * 0.62, 1.56, -0.12], [s * 0.62, 1.3, -0.12]], 0.024, { seg: 1, sides: 4 }), C.rope); K.put('tong' + S, ball(0.042 * k, 0.05 * k, 0.042 * k, 6, 4), C.wood3, { at: xf(s * 0.62, 1.08, -0.12), ink: false });
  }
  // torn pennant and barnacle colonies
  K.put('flag1', sheet((u, v) => [0.02 * Math.sin(u * 7), 1.9 - v * 0.22 * (1 - 0.45 * u) - 0.05 * u - (v > 0.9 ? 0.025 * Math.sin(u * 19) : 0), -0.2 - u * 0.56], 6, 1, 0.012), (x, y, z, a) => (a > 0.34 && a < 0.66 ? C.leg : C.sail), { chain: ['flag1', 'flag2'] });
  for (const [x, y, z, rx, rz, r] of [[0.42, 0.61, 0.14, 0.5, -1.2, 0.055], [0.445, 0.54, 0.02, 0, -1.4, 0.04], [0.12, 0.56, -0.455, -1.45, 0, 0.058], [-0.03, 0.51, -0.42, -1.6, 0, 0.042]]) barnacle(K, 'trunk', xf(x, y, z, rx, 0, rz), r);

  // six heavy jointed legs, spurred at the knee; pincers in front, the right one a crusher
  const legs = [];
  for (const s of [1, -1]) [[0.72, 0.72], [1.55, 0.78], [2.42, 0.72]].forEach(([a, R], i) => {
    const dx = Math.sin(a) * s, dz = Math.cos(a), id = (s > 0 ? 'L' : 'R') + i, k = V(dx * 0.63, 0.67, dz * 0.6 - 0.03); crabLeg(K, id, V(dx * 0.34, 0.52, dz * 0.32 - 0.03), k, V(dx * R, 0, dz * R - 0.03), 0.122); legs.push({ id, s, i, x: dx * R, z: dz * R, ph: (i % 2 ? 0.5 : 0) + (s > 0 ? 0 : 0.5) });
    K.put('s' + id, tuft([k.x + dx * 0.05, k.y + 0.05, k.z + dz * 0.05], [dx, 0.9, dz], 0.15, 0.048, [0, 0, 0], { sides: 4, seg: 2 }), C.leg2);
  });
  for (const s of [1, -1]) {
    const S = s > 0 ? 'L' : 'R', g = s > 0 ? 0.95 : 1.32, c = V(s * (s > 0 ? 0.36 : 0.4), s > 0 ? 0.42 : 0.46, s > 0 ? 0.58 : 0.56), at = (x, y, z) => [c.x + s * x * g, c.y + y * g, c.z + z * g];
    K.joint('arm' + S, 'trunk', s * 0.26, 0.5, 0.3); K.joint('claw' + S, 'arm' + S, c.x, c.y, c.z); K.joint('nip' + S, 'claw' + S, ...at(0.03, 0.05, 0.1));
    K.put('arm' + S, tube([[s * 0.24, 0.52, 0.26], [s * 0.38, 0.46, 0.42], [c.x, c.y, c.z]], [0.07, 0.088 * Math.sqrt(g), 0.066 * g], { seg: 3, sides: 6 }), null, { soft: (x, y, z, a) => thigh(a) });
    K.put('claw' + S, ball(0.115 * g, 0.1 * g, 0.15 * g, n(9), 6, (v) => { if (v.z > 0) v.x *= 0.9; }), null, { at: xf(...at(0, 0, 0.1), 0, s * -0.1), soft: (x, y) => shellTone(y / g) });
    K.put('claw' + S, tube([at(-0.01, -0.05, 0.15), at(-0.02, -0.085, 0.28), at(-0.05, -0.03, 0.385)], [0.062 * g, 0.054 * g, 0.005], { seg: 4, sides: 5 }), null, { soft: (x, y, z, a) => beak(a) }); K.put('nip' + S, tube([at(0.02, 0.045, 0.13), at(0.04, 0.105, 0.28), at(-0.04, 0.04, 0.42)], [0.07 * g, 0.06 * g, 0.005], { seg: 4, sides: 6 }), null, { soft: (x, y, z, a) => beak(a) });
  }

  rig.anchor('mouth', 'face', 0, -0.02, 0.2); rig.anchor('chest', 'trunk', 0, 0.25, 0.4); rig.anchor('head', 'tower', 0, 1.25, -0.05); rig.anchor('feet', 'body', 0, 0, 0); K.floor(['trunk', 'bell', 'face', 'tower', 'sideL', 'sideR', 'clawL', 'clawR', 'nipL', 'nipR']);

  // ---- clips: a house on legs. The toes stay driven into the ground, the timbers arrive late, the bells later still
  const each = (fn) => legs.forEach(fn), P = (b, l) => b['p' + l.id].position, splay = (b, x) => each((l) => { P(b, l).x += l.x * x; P(b, l).z += l.z * x; });
  rig.clip('idle', (b, t, k, w) => { // breathes, creaks, sweeps the dark with its eyes; the crusher opens and shuts
    const s = Math.sin(k * TAU), c = bump(k, 0.4, 0.45, 0.5) + bump(k, 0.52, 0.56, 0.63), look = Math.sin(k * TAU + 0.8); b.trunk.position.y += w * 0.022 * s; b.trunk.rotation.z += w * 0.012 * Math.sin(k * TAU - 0.5); b.tower.rotation.z += w * 0.024 * Math.sin(k * TAU - 1.1); b.tower.rotation.y += w * 0.05 * look; b.bell.rotation.x += w * 0.03 * Math.sin(k * TAU - 0.8); b.face.rotation.y += w * 0.2 * look;
    for (const q of LR) { b['side' + q].rotation.z += w * 0.12 * Math.sin(t * 1.6 + sg(q)); b['arm' + q].rotation.x += w * 0.06 * Math.sin(k * TAU + sg(q)); } b.nipR.rotation.x -= w * 0.5 * c; b.armR.rotation.x -= w * 0.12 * c; b.nipL.rotation.x -= w * 0.4 * bump(k, 0.84, 0.88, 0.94);
  });
  const stride = (b, w, k, o) => K.stride(w, k, legs.map((l) => ['p' + l.id, l.ph]), o);
  rig.clip('walk', (b, t, k, w) => { stride(b, w, k, { len: 0.5, lift: 0.19, duty: 0.6, pitch: 0 }); const q = k * TAU; b.trunk.position.y += w * (-0.02 + 0.022 * Math.cos(q * 2 - 0.5)); b.trunk.rotation.z += w * 0.04 * Math.sin(q); b.tower.rotation.z += w * 0.06 * Math.sin(q - 0.7); b.tower.rotation.x += w * 0.02 * Math.sin(q * 2 - 0.8); for (const s of LR) { b['side' + s].rotation.z -= w * 0.3 * Math.sin(q - 1.3); b['arm' + s].rotation.x += w * 0.08 * Math.sin(q * 2 + sg(s)); } });
  rig.clip('run', (b, t, k, w) => { stride(b, w, k, { len: 0.68, lift: 0.26, duty: 0.42, pitch: 0 }); const q = k * TAU; b.trunk.position.y += w * (-0.03 + 0.04 * Math.cos(q * 2 - 0.4)); b.trunk.rotation.x += w * 0.09; b.trunk.rotation.z += w * 0.06 * Math.sin(q); b.tower.rotation.z += w * 0.09 * Math.sin(q - 0.7); b.tower.rotation.x -= w * 0.04; for (const s of LR) { b['side' + s].rotation.z -= w * 0.5 * Math.sin(q - 1.3); b['arm' + s].rotation.x -= w * 0.4; } });
  rig.clip('attack', (b, t, k, w) => { // rears on its back legs, then brings bell, tower and crusher down together
    const a = ramp01(k, 0.02, 0.28) * (1 - ramp01(k, 0.38, 0.5)), d = bump(k, 0.36, 0.54, 0.97), hit = bump(k, 0.51, 0.57, 0.78), back = bump(k, 0.68, 0.8, 0.96), pre = bump(k, 0, 0.09, 0.2);
    b.trunk.position.y += w * (-0.06 * pre + 0.13 * a - 0.12 * hit); b.trunk.position.z += w * (0.03 * pre - 0.1 * a); b.body.position.z += w * 0.6 * d; b.body.position.y += w * 0.03 * bump(k, 0.4, 0.47, 0.54); b.trunk.rotation.x += w * (-0.24 * a + 0.2 * hit); b.tower.rotation.x += w * (0.05 * pre - 0.2 * a + 0.36 * hit - 0.1 * back); b.bell.rotation.x += w * (-0.25 * a + 0.42 * hit);
    each((l) => { if (l.i === 0) { P(b, l).y += w * 0.34 * a; P(b, l).z += w * (0.12 * a + 0.06 * hit); } else P(b, l).y += w * 0.05 * bump(k, 0.4, 0.46, 0.53); P(b, l).x += w * l.x * 0.06 * hit; });
    for (const s of LR) { b['side' + s].rotation.x += w * (0.6 * a - 1.0 * hit); b['arm' + s].rotation.x += w * (-1.1 * a + 0.4 * hit); b['arm' + s].rotation.y += w * sg(s) * 0.4 * a; b['nip' + s].rotation.x -= w * 0.8 * a; } b.armR.rotation.x -= w * 0.5 * a; b.face.position.z += w * 0.03 * hit;
  });
  rig.clip('energy', (b, t, k, w) => { // all three bells swing up to a full peal
    const on = ramp01(k, 0.04, 0.2) * (1 - ramp01(k, 0.86, 1)), p = (k - 0.06) * TAU * 3, s = Math.sin(p) * on, boom = Math.abs(Math.sin(p - 0.5)) ** 8 * on;
    b.trunk.position.y += w * (0.05 * on - 0.02 * boom); b.trunk.position.x -= w * 0.05 * s; b.trunk.rotation.z += w * 0.05 * s; b.tower.rotation.z += w * 0.08 * s; b.bell.rotation.z += w * 0.34 * s; b.clap.rotation.z -= w * 0.2 * s; b.bell.scale.x += w * 0.07 * boom; b.bell.scale.z += w * 0.07 * boom; b.bell.scale.y -= w * 0.05 * boom; b.face.scale.addScalar(w * 0.04 * boom);
    for (const q of LR) { b['side' + q].rotation.z -= w * 1.3 * Math.sin(p - 0.5) * on; b['tong' + q].rotation.z += w * 0.8 * Math.sin(p) * on; b['arm' + q].rotation.x -= w * 1.0 * on; b['arm' + q].rotation.y += w * sg(q) * 0.35 * on; b['nip' + q].rotation.x -= w * 0.6 * boom; }
  });
  rig.clip('hurt', (b, t, k, w) => { const r = bump(k, 0, 0.2, 1), s = Math.sin(k * 26) * (1 - k); b.trunk.position.z -= w * 0.13 * r; b.body.position.z -= w * 0.05 * r; b.trunk.position.y -= w * 0.07 * r; b.trunk.rotation.x -= w * 0.1 * r; b.tower.rotation.x -= w * 0.13 * r; b.tower.rotation.z += w * 0.09 * s; b.bell.rotation.z += w * 0.12 * s; b.face.position.z -= w * 0.09 * r; for (const q of LR) { b['side' + q].rotation.x += w * 0.7 * s; b['arm' + q].rotation.x -= w * 0.6 * r; b['nip' + q].rotation.x -= w * 0.4 * r; } each((l) => { if (l.i === 0) P(b, l).y += w * 0.1 * bump(k, 0.02, 0.2, 0.5); }); });
  rig.clip('faint', (b, t, k, w) => { // legs splay, the hull hits the ground, timbers groan sideways, the bells toll once and are still
    const sway = Math.sin(k * 20) * bump(k, 0, 0.12, 0.3), d = ramp01(k, 0.14, 0.36), f = ramp01(k, 0.42, 0.72), b1 = bump(k, 0.35, 0.41, 0.52), bo = bump(k, 0.7, 0.77, 0.9); K.rest = Math.max(K.rest, w * ramp01(k, 0.2, 0.36) * (1 - 0.12 * b1)); b.trunk.position.y -= w * 0.18 * d; splay(b, w * 0.26 * d);
    b.trunk.rotation.z += w * (0.04 * sway + 0.06 * f); b.tower.rotation.z += w * (0.08 * sway + 0.44 * f - 0.06 * bo); b.tower.rotation.x += w * (0.05 * b1 + 0.1 * f); b.bell.rotation.x += w * (0.12 * d + 0.12 * f); b.bell.rotation.z -= w * 0.25 * f; b.face.position.z -= w * 0.06 * f; b.face.rotation.z -= w * 0.2 * f; b.mast.rotation.z += w * 0.26 * f; b.lamp.rotation.z -= w * 0.4 * f;
    for (const q of LR) { b['side' + q].rotation.z -= w * (0.5 * f + 0.45 * Math.sin(k * 26) * bump(k, 0.4, 0.55, 1)); b['arm' + q].rotation.x += w * (0.12 * d); b['arm' + q].rotation.y += w * sg(q) * 0.3 * d; b['nip' + q].rotation.x -= w * 0.35 * f; }
  });
  rig.clip('happy', (b, t, k, w) => { const on = ramp01(k, 0, 0.12) * (1 - ramp01(k, 0.88, 1)), q = k * TAU * 2, s = Math.sin(q), h = Math.abs(Math.cos(q)); b.trunk.position.y += w * (0.06 * h - 0.02) * on; b.trunk.position.x += w * 0.07 * s * on; b.trunk.rotation.z -= w * 0.05 * s * on; b.tower.rotation.z += w * 0.11 * Math.sin(q - 0.6) * on; b.bell.rotation.z += w * 0.16 * Math.sin(q - 0.9) * on; b.face.rotation.z -= w * 0.12 * s * on; each((l) => { P(b, l).y += w * 0.16 * Math.max(0, l.s * s) * on * (l.i === 1 ? 1 : 0.4); }); for (const z of LR) { b['side' + z].rotation.z += w * 0.8 * Math.sin(q * 1.5) * on; b['arm' + z].rotation.x -= w * (1.1 + 0.25 * Math.sin(q * 2)) * on; b['arm' + z].rotation.y += w * sg(z) * 0.35 * on; b['nip' + z].rotation.x -= w * 0.7 * Math.max(0, Math.sin(q * 2 + 0.5)) * on; } });
  rig.clip('appear', (b, t, k, w) => { const f = ramp01(k, 0, 0.4), q = bump(k, 0.37, 0.47, 0.72), s = ramp01(k, 0, 0.18), up = bump(k, 0.6, 0.72, 0.92); b.body.position.y += (1 - f * f) * 1.5; b.body.scale.addScalar(-1 + s); b.trunk.position.y += -0.24 * q + 0.04 * up; b.tower.rotation.x += 0.14 * q; b.tower.scale.y -= 0.06 * q; b.bell.rotation.x += 0.34 * q; b.mast.position.y += 0.1 * (1 - f); splay(b, 0.1 * q - 0.15 * (1 - f)); for (const z of LR) { b['side' + z].rotation.x += 0.9 * Math.sin((k - 0.4) * 20) * bump(k, 0.38, 0.5, 1); b['arm' + z].rotation.x -= 0.9 * (1 - ramp01(k, 0.4, 0.6)) + 0.5 * up; b['nip' + z].rotation.x -= 0.6 * up; } });
  rig.clip('sleep', (b, t, k, w) => { const s = Math.sin(k * TAU); K.rest = Math.max(K.rest, w); b.trunk.position.y -= w * 0.2; splay(b, w * 0.12); each((l) => { if (l.i === 0) P(b, l).x += w * l.s * 0.16; }); b.kelp.rotation.x -= w * 0.9; b.kelp.scale.y -= w * 0.35; b.bell.rotation.x += w * (0.4 + 0.02 * s); b.tower.rotation.x += w * 0.04; b.tower.scale.y += w * 0.012 * s; b.face.position.z -= w * 0.09; b.face.scale.addScalar(w * 0.025 * s); for (const q of LR) { b['arm' + q].rotation.y -= w * sg(q) * 0.45; b['side' + q].rotation.z += w * 0.04 * s; } });

  rig.tick((t, dt, r) => { const b = r.bones, low = r.cur.name === 'faint' ? lerp(1, 0.55, ramp01(r.cur.t / 1.8, 0.5, 0.9)) : r.cur.name === 'sleep' ? 0.75 : 1; b.flag1.rotation.y += 0.25 * wave(t, 0.8); b.flag2.rotation.y += 0.45 * wave(t, 0.8, -1.1); b.flag2.rotation.x += 0.12 * wave(t, 1.1); b.clap.rotation.z += 0.035 * wave(t, 0.3); b.lamp.rotation.x += 0.06 * wave(t, 0.45); K.mats.lamp.color.setScalar(low * (0.94 + 0.05 * wave(t, 1.3) + 0.04 * wave(t, 4.7))); });
  K.lag((b) => b.tower.rotation.z + b.bell.rotation.z + b.trunk.rotation.z, (b, d) => { b.clap.rotation.z += clamp(d * 0.4, -0.2, 0.2); b.kelp.rotation.z += clamp(d * 0.9, -0.6, 0.6); b.mast.rotation.z += d * 0.2; b.flag1.rotation.z += d; b.lamp.rotation.z += d * 0.9; for (const s of LR) { b['side' + s].rotation.z += d * 1.1; b['tong' + s].rotation.z += d * 0.8; } }, 40, 4);
  K.lag((b) => b.tower.rotation.x + b.trunk.rotation.x + b.body.position.z * 0.6 + b.body.position.y + b.trunk.position.y, (b, d) => { for (const s of LR) b['side' + s].rotation.x += d * 0.9; b.kelp.rotation.x += clamp(d * 0.8, -0.5, 0.5); b.lamp.rotation.x += d * 0.6; b.flag1.rotation.x += d * 0.6; }, 40, 4);
  return K.finish({ ink: 2.6 });
}
const brass = fade(0, 0xb57a2a, 0.13, C.brass, 0.36, 0xe8b14c, 0.52, C.brass, 0.66, 0xb97f2f), throat = fade(0, C.verd2, 0.06, 0x347377, 0.17, C.dark2, 0.36, C.dark), deep = fade(-0.23, 0x27606a, -0.11, 0x1e4c5a, 0, C.body, 0.22, 0x0f2631), weed = fade(0, 0x14505c, 0.5, 0x1f7f78, 1, 0x53b79a), green = fade(0, C.verd, 0.12, C.verd, 0.24, C.verd2), thigh = fade(0, 0x8d3336, 0.45, C.leg, 1, C.leg2), shellTone = fade(-0.09, C.leg, 0.06, C.leg2), beak = fade(0, C.leg2, 0.4, C.leg, 0.7, C.tip, 1, 0x3a1630), flame = fade(0, 0xff8a2a, 0.06, 0xffe07a, 0.115, 0xffa53a);
