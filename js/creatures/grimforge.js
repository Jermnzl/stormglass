// Bellowgrim (id grimforge): Hobgrim grown into a walking smithy. A brick hearth for a chest, an anvil for one forearm, tongs for the other hand,
// a chimney stack where a knight wears his crest (the plume is smoke), a beard of sparks, and half-made swords stuck in his back like quills.
import { Kit, Rig, THREE, wave, bump, ramp01, clamp, lerp, xf, lathe, ball, noseBall, tube, tuft, slab, block, sheet, disc2, strip2, frame, decal, crisp, fade, rings } from './drumlin.js';
import { HEARTH as C, tongue, pelt, tip, heat } from './stokit.js';
import { skim } from './sulkie.js';

const TAU = Math.PI * 2, LR = ['L', 'R'], sg = (s) => (s === 'L' ? 1 : -1), V = (x, y, z) => new THREE.Vector3(x, y, z);
const SPARKS = 7, BRICK = 0xb4553c, BRICK2 = 0x8d3b30, BRICK3 = 0xcf7a55, LEATHER = 0x9a5a34, LEATHER2 = 0x5c2f25;

export function build({ quality } = {}) {
  const rig = new Rig({ id: 'grimforge', height: 2.4, radius: 1.0, durs: { idle: 4.4, walk: 1.2, run: 0.66, attack: 1.0, energy: 1.5, hurt: 0.55, faint: 1.75, happy: 1.6, appear: 1.2, sleep: 3.6 } }), K = new Kit(rig, quality), n = (x) => K.n(x);
  K.joint('hips', 'body', 0, 0.64, -0.04); K.joint('chest', 'hips', 0, 0.86, -0.05); K.joint('head', 'chest', 0, 1.45, 0.2);
  K.joint('grate', 'chest', 0, 1.24, 0.5); K.joint('flame', 'chest', 0, 0.78, 0.48); K.joint('apron1', 'hips', 0, 0.62, 0.46); K.joint('apron2', 'apron1', 0, 0.42, 0.52);
  K.joint('stack', 'head', 0, 1.9, 0.2); K.joint('plume1', 'stack', 0, 2.4, 0.07); K.joint('plume2', 'plume1', 0, 2.55, -0.08); K.joint('plume3', 'plume2', 0, 2.56, -0.36); K.joint('plume4', 'plume3', 0, 2.42, -0.62);
  K.joint('beard', 'head', 0, 1.46, 0.62); for (let i = 0; i < SPARKS; i++) K.joint('spark' + i, 'chest', 0, 1.2, 0.72);
  for (const s of [1, -1]) {
    const S = s > 0 ? 'L' : 'R';
    K.joint('arm' + S, 'chest', s * 0.58, 1.34, -0.03); K.joint('plate' + S, 'chest', s * 0.6, 1.36, -0.02); K.joint('leg' + S, 'hips', s * 0.27, 0.62, -0.02); K.joint('foot' + S, 'body', s * 0.35, 0, 0.03); K.hose('leg' + S, 'foot' + S, 0.8); K.joint('ear' + S, 'head', s * 0.24, 1.83, 0.2);
    K.joint('quills' + S, 'chest', s * 0.2, 1.2, -0.42);
  }
  // both tools hang from the elbow: move the bone and the elbow moves, turn it and the tool swings
  K.joint('anvil', 'chest', 0.86, 0.98, -0.1, 0.06, 0.34, 0); K.joint('claw', 'chest', -0.86, 0.96, -0.06, 0.78, -0.16, 0); for (const s of [1, -1]) K.boneAt(s > 0 ? 'jawL' : 'jawR', 'claw', K.M.claw.clone().multiply(xf(s * 0.02, 0, 0.42, 0, s * 0.17)));
  K.joint('tail1', 'hips', 0, 0.66, -0.44); K.joint('tail2', 'tail1', -0.1, 0.42, -0.84); K.joint('tail3', 'tail2', -0.28, 0.5, -1.16); K.joint('tail4', 'tail3', -0.38, 0.84, -1.3);

  // the boiler of a body, and where its skin lies
  const PROF = [[0, 0.56], [0.36, 0.57], [0.47, 0.68], [0.545, 0.9], [0.575, 1.14], [0.55, 1.34], [0.42, 1.5], [0, 1.55]], rad = (y) => { let i = 1; while (i < PROF.length - 2 && y > PROF[i + 1][1]) i++; const [a, p] = PROF[i], [b, q] = PROF[i + 1]; return lerp(a, b, clamp((y - p) / (q - p))); }, front = (x, y) => Math.sqrt(Math.max(0, rad(y) ** 2 - (x / 1.12) ** 2)) * 0.92 + 0.02;
  const boiler = lathe(PROF, n(14), (v) => { v.x *= 1.12; v.z = v.z * 0.92 + 0.02; }); K.put('chest', cut(boiler, (x, y, z) => z > -0.2 && y < 1.5), null, { soft: (x, y) => pot(y) });
  K.put('chest', tube(Array.from({ length: 7 }, (_, i) => { const a = (i / 6 - 0.5) * 4.4; return [Math.sin(a) * 0.53, 0.62, Math.cos(a) * 0.435 + 0.02]; }), 0.045, { seg: n(10), sides: 3, cap: 0 }), C.brass);

  // hearth: fire painted on the iron, a round arch of brick over it, a raised portcullis, coals heaped on the sill
  const F = frame(0, 0, [0, 1.02, 0]), arch = (w, h) => ({ seg: n(16), cy: 0.04, shape: (a) => { const c = Math.cos(a), s = Math.sin(a); return s >= 0 ? 1 : Math.min(1 / Math.max(Math.abs(c), 1e-3), h / Math.max(-s, 1e-3) / w, 1.42); } }), fire = (b, art, col, l) => K.put(b, decal(boiler, F, art, { lift: l }), col, { layer: 'fire' });
  fire('chest', disc2(0.27, 0.27, arch(0.27, 0.32)), 0xa82d18, 0.008); fire('chest', disc2(0.235, 0.16, { seg: 14, cy: -0.13 }), C.hot, 0.016);
  for (const [x, w, h, l, c, z] of [[-0.15, 0.07, 0.29, -0.03, C.hot2, 0.022], [0.15, 0.07, 0.27, 0.03, C.hot2, 0.022], [0.0, 0.11, 0.45, 0.015, C.hot2, 0.028], [-0.07, 0.05, 0.23, 0, C.hot3, 0.036], [0.065, 0.06, 0.28, 0, C.hot3, 0.036]]) fire('flame', tongue(x, -0.25, w, h, l), c, z);
  const N = 11, bend = (u) => { const L = 0.29 + 0.31 * Math.PI + 0.29, d = u * L; if (d < 0.29) return [-0.315, 0.77 + d, Math.PI / 2]; if (d > L - 0.29) return [0.315, 0.77 + (L - d), -Math.PI / 2]; const a = Math.PI - (d - 0.29) / 0.315; return [Math.cos(a) * 0.315, 1.06 + Math.sin(a) * 0.29, a - Math.PI / 2]; };
  for (let i = 0; i < N; i++) { const [x, y, a] = bend((i + 0.5) / N), key = i === 5, g = new THREE.BoxGeometry(key ? 0.13 : 0.125, key ? 0.17 : 0.115, key ? 0.17 : 0.13), p = g.attributes.position; for (let j = 0; j < p.count; j++) if (p.getY(j) < 0) p.setX(j, p.getX(j) * (i > 1 && i < 9 ? 0.76 : 1)); K.put('chest', g, key ? C.brass : i % 2 ? BRICK : i % 4 ? BRICK2 : BRICK3, { at: xf(x, y + (key ? 0.02 : 0), front(x, y) + 0.02, 0, Math.atan2(x, 0.9) * 0.8, a), soft: (px, py, pz, al, r, c) => (py < 0 ? c.lerp(GLOW, 0.5) : c) }); }
  for (const x of [-0.17, -0.057, 0.057, 0.17]) { const y0 = 1.06 + Math.sqrt(0.27 ** 2 - x * x), z = front(x, 1.1) + 0.055; K.put('grate', tube([[x, y0, z - 0.03], [x, 1.1, z], [x, 0.99, z]], [0.024, 0.028, 0.003], { seg: 2, sides: 3, cap: 0 }), C.iron3); }
  K.put('grate', tube([[-0.25, 1.15, front(0.25, 1.15) + 0.04], [0, 1.15, front(0, 1.15) + 0.07], [0.25, 1.15, front(0.25, 1.15) + 0.04]], 0.022, { seg: 4, sides: 3, cap: 0 }), C.iron3, { ink: false });
  K.put('chest', block(0.78, 0.09, 0.2, 0.024), (x, y, z) => (y > 0.04 ? 0xd97b3c : C.iron2), { at: xf(0, 0.73, 0.5, 0.1) });
  for (const [x, z, r, c] of [[-0.2, 0.55, 0.05, 0xc23a1a], [-0.09, 0.59, 0.058, C.hot], [0.03, 0.57, 0.05, 0x8a2418], [0.12, 0.6, 0.055, C.hot2], [0.22, 0.55, 0.048, C.hot]]) K.put('chest', ball(r, r * 0.8, r, 5, 4), c, { at: xf(x, 0.795, z, 0, x * 9), layer: 'fire' });
  const rivet = (b, x, y, z, r = 0.028, col = C.brass) => K.put(b, new THREE.OctahedronGeometry(r * 1.15), col, { at: xf(x, y, z), ink: false }); for (const s of [1, -1]) rivet('chest', s * 0.32, 0.735, 0.59, 0.026);

  // fur: a broad back with the soot stripe down its spine, ragged at the hem, and a pale ruff
  const back = pelt(0.5, 0.75, 1.4), lock = (b, p, d, l, r, c, soft, sides = 5) => K.put(b, tuft(p, d, l, r, c, { sides, seg: 3 }), null, { soft: soft || ((x, y, z, a) => tip(a)) }), pale = (x, y, z, a) => ruff(a);
  K.put('chest', cut(ball(0.53, 0.46, 0.36, 14, n(6), (v) => { if (v.z > 0) v.z *= 0.4; }), (x, y, z) => z < 0.05 || y > 0.25), back.color, { at: xf(0, 1.16, -0.27), soft: (x, y, z, a, r, c) => back.soft(x, y + 1.16, z, a, r, c) });
  for (const s of [1, -1]) { lock('chest', [s * 0.17, 0.92, -0.5], [s * 0.2, -0.9, -0.5], 0.46, 0.19, [0, -0.1, -0.12]); lock('chest', [s * 0.38, 0.98, -0.38], [s * 0.55, -0.9, -0.42], 0.45, 0.2, [s * 0.1, -0.1, -0.1]); lock('chest', [s * 0.5, 1.02, -0.16], [s * 0.7, -0.9, -0.1], 0.38, 0.17, [0, -0.2, 0]); }
  lock('chest', [0, 0.9, -0.54], [0, -0.9, -0.55], 0.5, 0.15, [0, -0.1, -0.15], (x, y, z, a) => spine(a));

  // legs: pillars in iron boots; a scorched leather apron hangs in front, plates at the sides
  K.put('hips', ball(0.42, 0.2, 0.33, 7, 3), C.soot, { at: xf(0, 0.57, 0), ink: false });
  const boot = crisp(lathe([[0, 0], [0.215, 0], [0.235, 0.055], [0.2, 0.17], [0.225, 0.2], [0.22, 0.262], [0.14, 0.262]], n(9), (v) => { if (v.z > 0) v.z *= 1.5; }), 32);
  for (const s of [1, -1]) {
    const S = s > 0 ? 'L' : 'R';
    K.put('leg' + S, tube([[s * 0.27, 0.66, -0.01], [s * 0.33, 0.4, 0.03], [s * 0.345, 0.14, 0.015]], [0.235, 0.205, 0.165], { seg: 3, sides: n(8), cap: 0 }), C.soot, { chain: ['leg' + S, 'foot' + S], ink: false });
    K.put('foot' + S, boot, (x, y) => (y < 0.045 ? C.iron3 : y > 0.172 ? C.brass : C.iron2), { at: xf(s * 0.35, 0, 0.03, 0, s * 0.2) });
    K.put('hips', slab([[-0.17, 0.13], [0.17, 0.13], [0.21, -0.11], [0, -0.25], [-0.21, -0.11]], 0.024, 0.011), null, { at: xf(Math.sin(1.0 * s) * 0.5, 0.55, Math.cos(1.0) * 0.44 + 0.01, -0.24, 1.0 * s), soft: (x, q) => steel(q * 3 - 0.1) });
  }
  const rag = [0.36, 0.42, 0.37, 0.43, 0.38, 0.41, 0.35]; K.put('apron1', sheet((u, v) => { const x = (u - 0.5) * (0.52 + 0.12 * v), a = x * 1.5; return [x, 0.655 - rag[Math.round(u * 6)] * v, 0.51 + 0.035 * v - a * a * 0.22]; }, 6, 2, 0.03), null, { skin: (x, y, z, a, v) => { const k = clamp(v * 1.6 - 0.4); return [['apron1', 1 - k], ['apron2', k]]; }, soft: (x, y, z, a, v) => hide(v + (Math.abs(a - 0.5) > 0.45 ? 0.2 : 0)) });
  for (const [x, y, r] of [[0.13, 0.38, 0.034], [-0.15, 0.47, 0.024]]) { K.put('apron2', ball(r * 1.35, r * 1.15, 0.01, 7, 2), 0xe0672c, { at: xf(x, y, 0.532), ink: false }); K.put('apron2', ball(r, r * 0.8, 0.014, 7, 2), 0x2f1418, { at: xf(x, y, 0.534), ink: false }); }

  // shoulders: three stepped lames, each edged in brass and riveted
  const step = [[0.4, -0.03], [0.41, 0.02], [0.385, 0.125], [0.345, 0.135], [0.332, 0.228], [0.285, 0.24], [0.185, 0.33], [0, 0.365]], edge = (y) => y < 0.024 || (y > 0.122 && y < 0.138) || (y > 0.224 && y < 0.243);
  for (const s of [1, -1]) {
    const S = s > 0 ? 'L' : 'R', big = s > 0 ? 1.06 : 0.96, P = xf(s * 0.64, 1.23, -0.02, 0.06, 0, -s * 0.66, big);
    K.put('plate' + S, crisp(cut(lathe(step, n(10)), (x, y) => y > 0.03 || x * s > -0.3), 30), (x, y) => (edge(y) ? C.brass : C.iron), { at: P, soft: (x, y, z, a, r, c) => (c.r > c.b ? c : lameTone((y < 0.13 ? y / 0.125 : y < 0.235 ? (y - 0.135) / 0.093 : (y - 0.24) / 0.125) * 0.8 + 0.1)) });
    for (const a of [0.55, 1.57, 2.6]) { const p = V(s * Math.sin(a) * 0.405, 0.068, Math.cos(a) * 0.405).applyMatrix4(P); rivet('plate' + S, p.x, p.y, p.z, 0.034); }
    const E = V(0, 0, 0).applyMatrix4(K.M[s > 0 ? 'anvil' : 'claw']); K.put('arm' + S, tube([[s * 0.54, 1.36, -0.04], [s * 0.78, 1.22, -0.08], [E.x, E.y, E.z]], [0.235, 0.22, 0.17], { seg: 4, sides: n(7) }), null, { chain: ['arm' + S, s > 0 ? 'anvil' : 'claw'], ink: false, soft: (x, y, z, a) => sleeve(a) });
  }

  // left forearm: an anvil. The cuff grips it by the waist, the horn points where a fist would
  const tool = (bone, geo, col, o) => K.put(bone, geo, col, { local: true, ...o }), roll = Math.PI / 2;
  tool('anvil', crisp(lathe([[0.15, -0.12], [0.19, 0.0], [0.165, 0.16], [0.2, 0.19], [0.2, 0.25], [0.1, 0.26]], 8), 34), (x, y) => (y > 0.18 ? C.brass : C.iron3), { at: xf(0, -0.05, 0, roll) });
  const lvl = [[-0.31, 0.16, 0.76, 0.2], [-0.25, 0.16, 0.76, 0.2], [-0.19, 0.25, 0.67, 0.135], [-0.06, 0.29, 0.62, 0.1], [0.05, 0.25, 0.68, 0.11], [0.1, 0.02, 0.78, 0.145], [0.22, 0.02, 0.78, 0.155]], block8 = lvl.map(([y, a, b, h]) => { const e = 0.035, w = h - e; return [[-h, a + e], [-h, b - e], [-w, b], [w, b], [h, b - e], [h, a + e], [w, a], [-w, a]].map(([x, z]) => V(x, y, z)); });
  tool('anvil', crisp(ringsOf(block8), 28), null, { soft: (x, y) => cast(y) });
  tool('anvil', crisp(tube([[0, 0.085, 0.7], [0, 0.09, 0.95], [0, 0.12, 1.13], [0, 0.18, 1.28]], [0.115, 0.104, 0.064, 0.005], { seg: 4, sides: 7, cap: 0 }), 40), null, { soft: (x, y, z) => cast(0.05 + (y - 0.1) * 1.2 + (z - 0.72) * 0.12) });

  // right hand: a pair of tongs on one great rivet, red at the bits
  tool('claw', crisp(lathe([[0.15, -0.1], [0.215, -0.06], [0.215, 0.02], [0.17, 0.05], [0.15, 0.26], [0.115, 0.36]], 8), 36), (x, y) => (y < 0.03 ? C.brass : null), { at: xf(0, 0, 0, roll), soft: (x, y, z, a, r, c) => (y < 0.035 && c.r > c.b ? c : steel(y * 2.6 - 0.4)) });
  tool('claw', crisp(lathe([[0, -0.13], [0.085, -0.13], [0.105, -0.09], [0.105, 0.09], [0.085, 0.13], [0, 0.13]], 7), 40), C.brass, { at: xf(0, 0, 0.44) });
  for (const s of [1, -1]) { const jaw = s > 0 ? 'jawL' : 'jawR'; tool(jaw, crisp(tube([[-s * 0.03, 0, -0.02], [s * 0.15, 0, 0.13], [s * 0.2, 0, 0.32], [s * 0.12, 0, 0.5], [s * 0.035, 0, 0.6], [s * 0.03, 0, 0.74]], [0.07, 0.066, 0.056, 0.05, 0.05, 0.036], { seg: 7, sides: 4, up: [0, 1, 0], sy: 1.3, cap: 0.1 }), 40), null, { soft: (x, y, z) => bits(z) }); tool(jaw, tube([[s * 0.03, 0, 0], [-s * 0.13, 0.1, -0.16], [-s * 0.15, 0.17, -0.44]], [0.034, 0.03, 0.026], { seg: 2, sides: 4, cap: 0.4 }), C.iron3); }

  // head: the same long wedge, soot stripes nose to nape, half-helm, old soldier's brows
  const H = xf(0, 1.63, 0.38, 0.14, 0, 0, 1.54), wedgeOf = (v) => { const f = clamp((v.z - 0.02) / 0.2); v.x *= 1 - 0.36 * f; v.y = v.y * (1 - 0.4 * f) - 0.05 * f; v.z += 0.08 * f * f; }, head = noseBall(0.215, 0.18, 0.225, 16, n(9), (v) => { wedgeOf(v); if (v.y < 0 && v.z < 0.1) v.x *= 1.1; }), HP = (x, y, z) => V(x, y, z).applyMatrix4(H).toArray();
  const underHelm = (x, y, z) => { const a = Math.abs(Math.atan2(x, y + 0.05 * clamp((z - 0.02) / 0.2))); return z < 0.1 && (a < 0.3 || (z < -0.02 && a < 0.66)); };
  K.put('head', cut(head, (x, y, z) => !underHelm(x, y, z)), (x, y, z) => { const a = Math.abs(Math.atan2(x, y + 0.05 * clamp((z - 0.02) / 0.2))); return a > 0.39 && a < 1.18 ? C.soot : z < -0.034 ? C.fur : C.face; }, { at: H });
  K.put('head', ball(0.05, 0.036, 0.032, 7, 4, (v) => { v.x *= 1 + 6 * v.y; }), 0x22111b, { at: H.clone().multiply(xf(0, -0.02, 0.3)) }); K.put('head', ball(0.013, 0.008, 0.005, 5, 4), 0xffffff, { at: H.clone().multiply(xf(0.01, -0.003, 0.33)), layer: 'flat' });
  K.mouth({ at: H, target: head, look: frame(0, -0.55), y: 0.0, w: 0.082, h: 0.062, line: 0x22111b, inside: 0x8a2417, tongue: 0xffa23e, fang: 0.03, lift: 0.006, thick: 0.13 });
  K.eyes({ at: H, target: head, yaw: 0.7, pitch: 0.16, y: 0.036, rx: 0.052, ry: 0.049, tilt: 0.16, lid: [0.36, 0.38], iris: 0xff8420, iris2: 0xffe49a, iris0: 0x9a2f14, pw: 0.34, ph: 0.46, line: C.face, lash: 0x150a11, brow: { bare: true } });
  const helm = noseBall(0.232, 0.198, 0.23, 16, 9, wedgeOf), crownOf = (x, y, z) => { const a = Math.abs(Math.atan2(x, y + 0.05 * clamp((z - 0.02) / 0.2))); return z < 0.16 && (a < 0.4 || (z < 0.02 && a < 0.8)); };
  K.put('head', cut(helm, crownOf), null, { at: H.clone().multiply(xf(0, 0.012, 0.004)), soft: (x, y, z) => steel(0.75 - z * 3) });
  { const comb = [0.95, 1.2, 1.5, 1.8].map((a) => { const v = V(0, 0.207 * Math.sin(a), 0.232 * Math.cos(a)); wedgeOf(v); return [0, v.y + 0.008, v.z]; }); K.put('head', crisp(tube(comb, [0.012, 0.025, 0.03, 0.03], { seg: 4, sides: 4, up: [1, 0, 0], sx: 1.15 }), 40), C.brass, { at: H }); }
  for (const s of [1, -1]) {
    const S = s > 0 ? 'L' : 'R'; lock('head', [s * 0.24, 1.55, 0.28], [s, -0.35, -0.25], 0.33, 0.145, [0, 0.02, -0.2], pale); lock('head', [s * 0.19, 1.45, 0.34], [s * 0.7, -0.9, 0.05], 0.3, 0.125, [0, 0.1, 0], pale);
    K.put('head', tuft(HP(s * 0.045, -0.05, 0.225), [s, -0.24, 0.1], 0.33, 0.055, [s * 0.05, 0.16, -0.5], { sides: 5, seg: 4, flat: 0.55 }), null, { soft: pale });
    K.put('brow' + S, tuft(HP(s * 0.03, 0.1, 0.185), [s * 0.95, 0.5, -0.1], 0.3, 0.055, [0, -0.02, -0.6], { sides: 5, seg: 3 }), C.face);
    K.put('ear' + S, ball(0.092, 0.105, 0.05, n(7), 4, (v) => { if (v.z > 0) v.z *= 0.35; }), null, { at: xf(s * 0.28, 1.84, 0.19, 0, s * 0.5, -s * 0.72), soft: (x, y, z) => lobe(z > 0 && Math.hypot(x, y) < 0.05 ? -1 : y) });
  }
  // beard: pale at the chin, then nothing but fire. A long dark row behind, a bright quick one in front
  const flick = (x, z, d, l, r, curl, tone) => K.put('beard', tuft([x, 1.5, z], [d, -1, 0.1], l, r, [curl, 0.1, 0.35], { sides: 5, seg: 3, flat: 0.7 }), null, { layer: 'fire', ink: true, soft: (px, py, pz, a) => tone(a) });
  for (const [x, d, l, c] of [[0.09, 0.16, 0.5, 0.12], [-0.1, -0.2, 0.46, -0.14]]) flick(x, 0.56, d, l, 0.085, c, ember); for (const [x, d, l, c] of [[0, 0, 0.42, 0.1], [0.1, 0.42, 0.34, -0.14], [-0.105, -0.42, 0.35, 0.14], [0.19, 0.95, 0.27, 0.1], [-0.19, -0.95, 0.27, -0.1]]) flick(x, 0.68 - Math.abs(x) * 0.95, d, l, 0.082, c, beard);
  for (let i = 0; i < SPARKS; i++) K.put('spark' + i, new THREE.OctahedronGeometry(1, 0), [C.hot2, 0xfff0b4, C.hot][i % 3], { at: xf(0, 1.2, 0.72, 0, 0, 0, 0.015, 0.038, 0.015), layer: 'fire' });

  // the crest: a stack of brick in a brass flange, and a plume of smoke blown back from it
  const brick = crisp(lathe([[0.125, 0], [0.12, 0.095], [0.115, 0.19], [0.11, 0.285], [0.107, 0.38], [0.15, 0.4], [0.15, 0.47], [0.1, 0.475]], 8), 20), up = xf(0, 1.93, 0.22, -0.28, 0, -0.05);
  K.put('stack', brick, (x, y, z, a, i) => { const row = (i / 16) | 0, col = ((i % 16) / 2) | 0; return row === 4 || row === 5 ? C.iron2 : row > 5 ? C.iron3 : [BRICK, BRICK2, BRICK, BRICK3][(col + row * 3) % 4]; }, { at: up });
  K.put('stack', crisp(lathe([[0.165, -0.07], [0.185, -0.02], [0.15, 0.02], [0.1, 0.03]], 8), 40), C.brass, { at: up });
  K.put('stack', disc3(0.105), C.hot, { at: up.clone().multiply(xf(0, 0.472, 0)), layer: 'fire' });
  K.put('plume1', tube([[0.02, 2.39, 0.085], [0.025, 2.52, 0.02], [0.02, 2.61, -0.15], [0, 2.58, -0.42], [0, 2.45, -0.68], [0.02, 2.34, -0.98]], (u) => [0.085, 0.125, 0.165, 0.175, 0.13, 0.02][Math.round(u * 5)] ?? lerp(0.09, 0.02, u), { seg: 9, sides: 7, section: (a, u) => 1 + 0.17 * Math.sin(a * 3 + u * 17) * Math.sin(u * 3.1) + 0.12 * Math.sin(u * 26) * Math.sin(u * 3.1) }), null, { chain: ['plume1', 'plume2', 'plume3', 'plume4'], soft: (x, y, z, a) => smoke(a) });

  // quills: swords that were never finished. Points out, or stuck in by the point with a bare tang showing, one still hot from the fire
  const lozenge = (y, w, x = 0) => [V(x, y, w * 0.26), V(x + w, y, 0), V(x, y, -w * 0.26), V(x - w, y, 0)], seated = (p, d) => { const D = V(...d).normalize(), z = V(0, 0, -1); z.addScaledVector(D, -z.dot(D)).normalize(); return new THREE.Matrix4().makeBasis(V(0, 0, 0).crossVectors(D, z), D, z).setPosition(...p); };
  const sword = (b, p, d, L, w, tone, kind = '') => {
    const at = seated(p, d), put = (g, col, soft, o) => K.put(b, g, col, { at, soft, ...o }), steel2 = (x, y) => tone(y / L);
    if (kind === 'sabre') return put(crisp(rings([[0, 0], [0.4, 0.05], [0.72, 0.02]].map(([u, x]) => lozenge(L * u, w, x)), null, V(-0.16, L, 0)), 10), null, steel2);
    if (kind === 'flame') return put(crisp(rings([[0, 0, 1], [0.24, 0.025, 0.8], [0.46, -0.025, 1.05], [0.66, 0.025, 0.8], [0.82, -0.01, 0.95]].map(([u, x, k]) => lozenge(L * u, w * k, x)), null, V(0.01, L, 0)), 10), null, steel2);
    if (kind === 'raw') return put(crisp(rings([lozenge(0, w), lozenge(L * 0.7, w)], null, null), 10), null, steel2), put(crisp(rings([lozenge(L * 0.7, w), [V(0, L * 0.92, w * 0.26), V(w, L * 0.78, 0), V(0, L * 0.92, -w * 0.26), V(-w, L, 0)]], null, V(0, L * 0.86, 0)), 10), null, steel2);
    if (!kind) return put(crisp(rings([lozenge(0, w), lozenge(L * 0.8, w * 0.92)], null, V(0, L, 0)), 10), null, steel2);
    put(crisp(rings([lozenge(0, w * 0.96), lozenge(L * 0.6, w)], null, V(0, L * 0.6, 0)), 10), null, steel2); // buried by the point
    if (kind === 'hilt') { put(new THREE.BoxGeometry(w * 5, 0.05, 0.065), C.brass, null, { at: at.clone().multiply(xf(0, L * 0.61, 0)) }); put(tube([[0, L * 0.62, 0], [0, L * 0.92, 0]], 0.032, { seg: 3, sides: 4, cap: 0 }), (x, y, z, a) => (Math.floor(a * 3) % 2 ? LEATHER : LEATHER2)); put(new THREE.OctahedronGeometry(0.058), C.brass, null, { at: at.clone().multiply(xf(0, L * 0.95, 0)) }); }
    else put(crisp(tube([[0, L * 0.58, 0], [0, L * 0.94, 0]], [w * 0.4, w * 0.22], { seg: 1, sides: 4, sy: 0.6, cap: 0 }), 10), C.iron3);
  };
  sword('quillsL', [0.13, 1.3, -0.44], [0.3, 1, -0.3], 1.12, 0.088, edgeTone); sword('quillsL', [0.24, 1.25, -0.44], [0.72, 1, -0.4], 1.0, 0.066, hotTone); sword('quillsL', [0.3, 1.14, -0.44], [1, 0.55, -0.42], 1.0, 0.085, edgeTone, 'hilt'); sword('quillsL', [0.3, 1.02, -0.44], [1, 0.1, -0.6], 0.88, 0.075, edgeTone, 'sabre');
  sword('quillsR', [-0.05, 1.34, -0.46], [-0.1, 1, -0.42], 0.98, 0.06, hotTone); sword('quillsR', [-0.17, 1.3, -0.44], [-0.5, 1, -0.32], 1.12, 0.08, edgeTone, 'hilt'); sword('quillsR', [-0.27, 1.2, -0.44], [-0.98, 0.9, -0.42], 1.12, 0.094, edgeTone); sword('quillsR', [-0.31, 1.1, -0.44], [-1, 0.42, -0.5], 1.0, 0.07, edgeTone, 'flame'); sword('quillsR', [-0.3, 0.98, -0.44], [-1, -0.05, -0.7], 0.72, 0.08, scaleTone, 'raw');

  // tail: the fire-iron has grown a hammer, and it is always hot
  K.put('tail1', tube([[0, 0.66, -0.36], [-0.05, 0.46, -0.66], [-0.17, 0.4, -1.0], [-0.32, 0.6, -1.25], [-0.4, 0.92, -1.32], [-0.42, 1.12, -1.34]], [0.085, 0.06, 0.05, 0.046, 0.044, 0.044], { seg: 8, sides: 5, cap: 0 }), null, { chain: ['tail1', 'tail2', 'tail3', 'tail4'], soft: (x, y, z, a) => poker(a) });
  const HM = xf(-0.425, 1.2, -1.35, 0, 0.3, 0.05), square = (x, r, q = r) => [V(x, r, q), V(x, -r, q), V(x, -r, -q), V(x, r, -q)]; K.put('tail4', ball(0.07, 0.05, 0.07, 6, 3), C.brass, { at: xf(-0.41, 1.05, -1.335) });
  K.put('tail4', crisp(rings([square(-0.31, 0.09), square(-0.285, 0.115), square(-0.13, 0.115), square(-0.1, 0.082), square(0.1, 0.082), square(0.13, 0.112), square(0.19, 0.105), square(0.35, 0.016, 0.105)], V(-0.31, 0, 0), V(0.35, 0, 0)), 20), null, { at: HM, soft: (x) => iron(Math.abs(x)) });
  K.put('tail4', new THREE.PlaneGeometry(0.17, 0.17), 0xffd27a, { at: HM.clone().multiply(xf(-0.314, 0, 0, 0, -roll)), layer: 'fire' });

  K.boneAt('billet', 'claw', K.M.claw.clone().multiply(xf(0, 0, 1.06))); K.put('billet', new THREE.BoxGeometry(0.34, 0.07, 0.09), 0xfff3c4, { local: true, layer: 'fire', ink: true });

  rig.anchor('mouth', 'head', 0, 0.12, 0.7); rig.anchor('chest', 'chest', 0, 0.16, 0.62); rig.anchor('head', 'head', 0, 0.62, 0.1); rig.anchor('feet', 'body', 0, 0, 0);
  K.floor(['hips', 'chest', 'head', 'anvil', 'claw', 'jawL', 'jawR'], 'hips'); K.shoutAt = { attack: [0.4, 0.76], energy: [0.5, 0.88] };

  // the arms are only flesh between shoulder and tool: they turn to follow the elbow and stretch to reach it
  const _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _m = new THREE.Matrix4();
  const arms = [['armL', 'anvil', 'plateL'], ['armR', 'claw', 'plateR']].map(([arm, end, plate]) => { const a = rig.bones[arm], t = rig.bones[end], d0 = t.position.clone().sub(a.position), l0 = d0.length(); return { a, t, p: rig.bones[plate], d0: d0.normalize(), l0 }; }), _d = V();
  const reach = () => { for (const A of arms) { const l = _d.subVectors(A.t.position, A.a.position).length() || 1; _q.setFromUnitVectors(A.d0, _d.divideScalar(l)); A.a.quaternion.premultiply(_q); A.a.scale.multiplyScalar(clamp(A.l0 / l * 1.0, 0.86, 1.08)); A.p.quaternion.premultiply(_q2.identity().slerp(_q, 0.42)); } };

  // a tool set down on the ground stays where it was put, whatever the body above it does. x, y, z and the turn are measured from the body, not from the chest
  const downs = [], plant = (bone, w, x, y, z, rx = 0, ry = 0, rz = 0) => { if (w > 0.001) downs.push([rig.bones[bone], w, xf(x, y, z, rx, ry, rz)]); }, _p = V(), _s = V();
  const settle = () => { for (const [o, w, M] of downs) { K.seat(rig.bones.chest, rig.body, _m).invert().multiply(M).decompose(_p, _q, _s); o.position.lerp(_p, w); o.quaternion.slerp(_q, w); } downs.length = 0; };

  // the tail as a smith's arm. smith.w: how much of it is working; smith.phi: how far the hammer is raised off the anvil (0 = on it)
  const TL = ['tail1', 'tail2', 'tail3', 'tail4'], J = TL.map((q) => V().setFromMatrixPosition(K.M[q])).concat(V(-0.425, 1.2, -1.35)), seg = TL.map((q, i) => J[i + 1].clone().sub(J[i])), len = seg.map((v) => v.length()), dir0 = seg.map((v) => v.clone().normalize()), face0 = V(-1, 0, 0).applyEuler(new THREE.Euler(0, 0.3, 0.05)), smith = { w: 0, phi: 0 };
  const basis = (h, f, m) => { const z = V().crossVectors(h, f).normalize(); return m.makeBasis(h.clone().normalize(), V().crossVectors(z, h).normalize(), z); }, B0 = basis(dir0[3], face0, new THREE.Matrix4()).transpose(), P = [V(), V(), V(), V()], Q = TL.map(() => new THREE.Quaternion());
  const strike = () => {
    const w = smith.w; if (w < 0.004) return; const b = rig.bones, S = 1 + 0.42 * w, A = K.seat(b.anvil, b.hips, _m), up = V(0, 1, 0).transformDirection(A), hd = V(-0.12, -0.3, 1); hd.addScaledVector(up, -0.8 * hd.dot(up)).normalize();
    const H = V(0, 0.225, 0.42).applyMatrix4(A).addScaledVector(up, 0.31 * S), pivot = H.clone().addScaledVector(hd, -0.95), ax = V().crossVectors(hd, up).normalize(); _q.setFromAxisAngle(ax, smith.phi); const h = hd.applyQuaternion(_q), f = up.negate().applyQuaternion(_q); H.copy(pivot).addScaledVector(h, 0.95);
    Q[3].setFromRotationMatrix(basis(h, f, new THREE.Matrix4()).multiply(B0)); P[0].copy(b.tail1.position); P[3].copy(H).sub(seg[3].clone().applyQuaternion(Q[3]).multiplyScalar(S)); P[1].copy(P[0]).add(_d.set(0.2, 0.35, -0.6)); P[2].copy(P[3]).add(_d.set(0.1, 0.1, -0.6));
    const pull = (a, o, l) => a.sub(o).setLength(l).add(o), end = P[3].clone(), root = P[0].clone(); for (let i = 0; i < 5; i++) { P[3].copy(end); pull(P[2], P[3], len[2] * S); pull(P[1], P[2], len[1] * S); pull(P[0], P[1], len[0] * S); P[0].copy(root); pull(P[1], P[0], len[0] * S); pull(P[2], P[1], len[1] * S); pull(P[3], P[2], len[2] * S); }
    for (let i = 0; i < 3; i++) Q[i].setFromUnitVectors(dir0[i], _d.subVectors(P[i + 1], P[i]).normalize());
    TL.forEach((q, i) => b[q].quaternion.slerp(i ? _q.copy(Q[i - 1]).invert().multiply(Q[i]) : Q[0], w)); b.tail1.scale.multiplyScalar(S);
  };

  // ---- clips: a foundry that has learned to walk. Everything it does lands
  let flare = 0, blow = 1, rattle = 0, glint = 0; const shower = { w: 0, u: 0 }, hot = (x) => { flare = Math.max(flare, x); }, puff = (x) => { blow = Math.max(blow, x); }, shake = (x) => { rattle = Math.max(rattle, x); };
  const jaws = (b, a) => { b.jawL.rotation.y += a; b.jawR.rotation.y -= a; }, bristle = (b, a) => { b.quillsL.rotation.z -= a; b.quillsR.rotation.z += a; b.quillsL.rotation.x += a * 0.5; b.quillsR.rotation.x += a * 0.5; };
  const at = (o, x, y, z, rx = 0, ry = 0, rz = 0) => { o.position.x += x; o.position.y += y; o.position.z += z; o.rotation.x += rx; o.rotation.y += ry; o.rotation.z += rz; };
  rig.clip('idle', (b, t, k, w) => { // breathes like a bellows; now and then lifts the tongs, tries them twice, and is satisfied
    const s = Math.sin(k * TAU * 2), c = Math.sin(k * TAU * 2 - 0.8), up = bump(k, 0.44, 0.55, 0.84), snap = bump(k, 0.55, 0.585, 0.62) + bump(k, 0.64, 0.675, 0.71);
    b.footL.position.z += w * 0.08; b.footR.position.z -= w * 0.06; b.footR.rotation.y -= w * 0.14; b.hips.rotation.y += w * 0.06; b.hips.position.y += w * (0.012 * s - 0.014); b.hips.position.x += w * (0.03 * Math.sin(k * TAU) - 0.01); b.chest.scale.y += w * 0.012 * s; b.chest.scale.z += w * 0.02 * s; b.chest.rotation.x += w * (0.018 * c + 0.01); b.chest.rotation.z -= w * 0.02 * Math.sin(k * TAU);
    b.head.rotation.y += w * (0.14 * Math.sin(t * 0.45) * (1 - up) - 0.4 * up); b.head.rotation.x += w * (0.025 * c + 0.12 * up); b.head.rotation.z += w * 0.07 * up; hot(w * 0.32 * Math.max(0, s)); puff(1 + w * 0.12 * Math.max(0, c));
    at(b.anvil, 0, w * 0.012 * c, 0, w * 0.03 * c, 0, 0); at(b.claw, w * 0.05 * up, w * (0.16 * up + 0.012 * c), w * 0.2 * up, w * (-0.72 * up - 0.03 * c), w * 0.42 * up, 0); jaws(b, w * (0.04 * c + 0.1 * up - 0.36 * snap)); for (const q of LR) b['plate' + q].position.y += w * 0.014 * s; b.tail1.rotation.y += w * 0.1 * Math.sin(k * TAU);
  });
  const PACE = [['footL', 0], ['footR', 0.5]];
  rig.clip('walk', (b, t, k, w) => { // every step is put down like a delivery
    const q = k * TAU, s = Math.sin(q + 0.5), land = Math.max(0, Math.cos(q * 2 - 0.5)) ** 6; K.stride(w, k, PACE, { len: 0.648, lift: 0.13, duty: 0.6, pitch: 0.42, toe: 0.34, heel: 0.22 }); b.hips.position.y += w * (-0.04 + 0.032 * Math.cos(q * 2 - 1.1)); b.hips.position.x += w * 0.055 * s; b.hips.rotation.z += w * 0.05 * s; b.hips.rotation.y += w * 0.12 * Math.cos(q); b.chest.rotation.y -= w * 0.22 * Math.cos(q); b.chest.rotation.x += w * (0.08 + 0.03 * Math.cos(q * 2 - 1.6)); b.chest.rotation.z -= w * 0.03 * s; b.head.rotation.y += w * 0.1 * Math.cos(q); b.head.rotation.x -= w * (0.05 + 0.03 * Math.cos(q * 2 - 2.2)); shake(w * 0.35 * land); puff(1 + w * 0.15 * land);
    at(b.anvil, w * 0.03 * s, w * 0.03 * Math.cos(q * 2 - 1.9), w * -0.1 * Math.cos(q - 0.2), w * (0.06 * Math.cos(q * 2 - 1.5)), w * 0.05 * Math.cos(q), 0); at(b.claw, 0, w * 0.02 * Math.cos(q * 2 - 1.9), w * 0.16 * Math.cos(q - 0.2), w * (-0.2 - 0.24 * Math.cos(q - 0.4)), 0, 0); jaws(b, w * 0.05 * Math.sin(q * 2 - 1));
  });
  rig.clip('run', (b, t, k, w) => { // the horn goes first and the rest of the building follows it
    const q = k * TAU, s = Math.sin(q + 0.5), air = 0.5 - 0.5 * Math.cos(q * 2 - 2.3); K.stride(w, k, PACE, { len: 0.88, lift: 0.22, duty: 0.35, pitch: 0.85, toe: 0.34, heel: 0.22 }); b.body.position.y += w * 0.06 * air; b.hips.position.y -= w * 0.08; b.hips.position.x += w * 0.04 * s; b.hips.rotation.x += w * 0.3; b.hips.rotation.z += w * 0.04 * s; b.hips.rotation.y += w * (0.14 * Math.cos(q) - 0.12); b.chest.rotation.x += w * 0.1; b.chest.rotation.y -= w * (0.2 * Math.cos(q) + 0.16); b.head.rotation.x -= w * 0.32; b.head.rotation.y += w * 0.24; shake(w * 0.6 * Math.max(0, Math.cos(q * 2 - 0.4)) ** 4); puff(1 + 0.35 * w); hot(w * 0.4);
    at(b.anvil, w * -0.14, w * (0.12 + 0.03 * Math.cos(q * 2 - 1.8)), w * 0.34, w * -0.42, w * -0.18, 0); at(b.claw, w * -0.06, w * 0.05, w * (-0.24 + 0.1 * Math.cos(q)), w * (0.75 + 0.2 * Math.cos(q)), w * -0.2, 0); jaws(b, w * -0.12); bristle(b, w * -0.1);
  });
  rig.clip('attack', (b, t, k, w) => { // the anvil goes up behind him, hangs there one bad moment, and comes down on whatever is in front
    const wd = ramp01(k, 0, 0.28) * (1 - ramp01(k, 0.38, 0.5)), dn = ramp01(k, 0.41, 0.51) * (1 - ramp01(k, 0.74, 0.98)), hit = bump(k, 0.49, 0.54, 0.76), go = bump(k, 0.36, 0.52, 0.97), sh = Math.sin(k * 120) * hit, hang = bump(k, 0.18, 0.32, 0.42);
    b.body.position.z += w * 0.55 * go; b.hips.position.y += w * (0.05 * hang - 0.1 * dn); b.hips.position.z -= w * 0.14 * wd; b.hips.rotation.x += w * (-0.16 * wd + 0.42 * dn); b.hips.rotation.y += w * (0.3 * wd - 0.12 * dn); b.chest.rotation.y += w * (0.42 * wd - 0.5 * dn); b.chest.rotation.x += w * (-0.2 * wd + 0.32 * dn); b.chest.rotation.z += w * (-0.12 * wd + 0.06 * dn); b.head.rotation.y -= w * (0.6 * wd - 0.4 * dn); b.head.rotation.x += w * (0.12 * wd - 0.42 * dn); b.hips.position.y += w * 0.008 * sh;
    at(b.anvil, w * (-0.12 * wd - 0.3 * dn), w * (0.62 * wd - 0.06 * dn), w * (-0.18 * wd + 0.52 * dn), w * (-1.95 * wd - 0.72 * dn), w * (-0.1 * wd - 0.28 * dn), 0); at(b.claw, w * 0.08 * dn, w * (0.1 * wd + 0.16 * dn), w * (0.3 * wd - 0.24 * dn), w * (-0.7 * wd + 0.5 * dn), w * (0.3 * wd - 0.5 * dn), 0); jaws(b, w * (0.24 * wd + 0.2 * dn)); plant('anvil', w * ramp01(k, 0.44, 0.51) * (1 - ramp01(k, 0.74, 0.92)), 0.44, 0.31 + 0.05 * bump(k, 0.52, 0.56, 0.62), 0.5, 0, -0.12);
    const st = bump(k, 0.32, 0.41, 0.5); b.footL.position.z += w * 0.3 * go; b.footL.position.y += w * 0.18 * st; b.footL.rotation.x -= w * 0.4 * st; b.footR.position.z -= w * 0.24 * go; b.footR.rotation.y -= w * 0.3 * go; b.footR.position.y += w * 0.12 * bump(k, 0.4, 0.54, 0.86); b.footR.rotation.x += w * 0.5 * bump(k, 0.4, 0.54, 0.86); bristle(b, w * (0.16 * wd - 0.12 * dn + 0.1 * hit)); shake(w * 1.6 * hit); hot(w * (0.5 * wd + dn)); puff(1 + w * (0.2 * wd + 0.6 * hit)); b.tail1.rotation.x -= w * (0.3 * wd - 0.5 * dn); if (hit > 0.01 && k > 0.5) { shower.w = w; shower.u = (k - 0.5) / 0.3; shower.low = 1; }
  });
  rig.clip('energy', (b, t, k, w) => { // draws a white-hot billet out of his own chest, lays it on the anvil, and the tail comes over his shoulder and hits it
    const lay = ramp01(k, 0, 0.17) * (1 - ramp01(k, 0.53, 0.64)), inn = ramp01(k, 0, 0.12) * (1 - ramp01(k, 0.52, 0.62)), set = ramp01(k, 0.17, 0.3), roar = ramp01(k, 0.51, 0.6) * (1 - ramp01(k, 0.86, 1)), hit = bump(k, 0.495, 0.53, 0.72), arm = ramp01(k, 0.2, 0.38) * (1 - ramp01(k, 0.62, 0.84)), sh = Math.sin(k * 130) * (hit + 0.3 * roar);
    b.hips.position.y -= w * (0.07 * lay + 0.05 * roar); b.hips.position.y += w * 0.006 * sh; b.hips.rotation.x += w * (0.06 * lay - 0.03 * roar); b.chest.rotation.x += w * (0.14 * lay - 0.24 * roar); b.chest.scale.z += w * (0.03 * lay + 0.06 * roar); b.chest.scale.x += w * 0.03 * roar; b.head.rotation.x += w * (0.18 * lay - 0.02 * roar); b.head.rotation.y += w * 0.3 * set * inn; b.head.position.y += w * 0.05 * lay;
    at(b.anvil, w * (-0.22 * lay + 0.08 * roar), w * (-0.13 * lay + 0.2 * roar), w * (0.44 * lay - 0.1 * roar), w * (-0.26 * lay - 0.2 * roar + 0.1 * hit), w * (-0.72 * lay + 0.5 * roar), 0);
    at(b.claw, w * ((-0.06 + 0.42 * set) * inn - 0.06 * roar), w * ((0.02 + 0.26 * set) * inn + 0.28 * roar), w * 0.62 * inn, w * (-0.4 * inn - 0.76 * roar), w * (1.47 * inn - 0.7 * roar), 0); jaws(b, w * (0.22 * bump(k, 0, 0.09, 0.15) - 0.13 * inn * (k > 0.09 ? ramp01(k, 0.1, 0.14) : 0) + 0.2 * roar)); b.billet.scale.multiplyScalar(k > 0.12 && k < 0.6 ? Math.max(1e-4, w * ramp01(k, 0.12, 0.15) * (1 - ramp01(k, 0.52, 0.58))) : 1e-4);
    smith.w = Math.max(smith.w, w * arm); smith.phi = k < 0.4 ? 1.5 * ramp01(k, 0.18, 0.38) : k < 0.5 ? 1.5 * (1 - clamp((k - 0.42) / 0.075) ** 2) : 0.9 * ramp01(k, 0.53, 0.72); b.grate.position.y += w * 0.18 * roar; b.grate.scale.y -= w * 0.55 * roar; b.flame.scale.y += w * (0.1 * lay + 0.28 * roar); b.flame.scale.x += w * 0.16 * roar;
    for (const q of LR) { b['foot' + q].position.x += w * sg(q) * 0.07 * ramp01(k, 0.02, 0.14) * (1 - ramp01(k, 0.9, 1)); b['foot' + q].position.y += w * 0.05 * bump(k, 0.02, 0.08, 0.15) * (q === 'L' ? 1 : 0.6); b['plate' + q].rotation.z += w * sg(q) * 0.16 * roar; } bristle(b, w * (0.26 * roar + 0.12 * hit)); glint = Math.max(glint, w * roar); shake(w * (1.4 * hit + 0.25 * roar)); hot(w * (0.35 * lay + 1.1 * roar)); puff(1 + w * (0.05 * lay + 0.75 * roar)); if (k > 0.5 && k < 0.8) { shower.w = w; shower.u = (k - 0.5) / 0.3; shower.low = 0; }
  });
  rig.clip('hurt', (b, t, k, w) => { // the whole shop is knocked back a step and everything on the walls rattles
    const r = bump(k, 0, 0.18, 1), s = Math.sin(k * 28) * (1 - k); b.body.position.z -= w * 0.08 * r; b.hips.position.z -= w * 0.16 * r; b.hips.position.y -= w * 0.07 * r; b.hips.rotation.x -= w * 0.12 * r; b.chest.rotation.x -= w * 0.13 * r; b.chest.rotation.y -= w * 0.24 * r; b.chest.rotation.z += w * 0.05 * s; b.head.rotation.x -= w * 0.14 * r; b.head.rotation.z += w * 0.12 * s; b.footL.position.z -= w * 0.26 * r; b.footL.position.y += w * 0.09 * bump(k, 0.02, 0.14, 0.34); b.flame.scale.y -= w * 0.4 * r;
    at(b.anvil, w * 0.08 * r, w * (0.1 * r + 0.03 * s), w * -0.12 * r, w * -0.3 * r, w * 0.4 * r, 0); at(b.claw, w * -0.12 * r, w * 0.24 * r, w * 0.1 * r, w * -0.9 * r, w * -0.6 * r, 0); jaws(b, w * 0.34 * r); shake(w * 1.5 * bump(k, 0, 0.1, 0.8)); bristle(b, w * -0.2 * r); puff(1 - w * 0.25 * r);
  });
  rig.clip('faint', (b, t, k, w) => { // the anvil gets too heavy first. It drags him down after it, and the fire banks itself
    const sway = Math.sin(k * 17) * bump(k, 0, 0.09, 0.24), a = ramp01(k, 0.1, 0.3), kn = ramp01(k, 0.27, 0.47), c = ramp01(k, 0.5, 0.7), b1 = bump(k, 0.27, 0.32, 0.42), b2 = bump(k, 0.68, 0.74, 0.86), K1 = a * a; K.rest = Math.max(K.rest, w * ramp01(k, 0.52, 0.72));
    b.hips.position.y -= w * (0.07 * a + 0.16 * kn + 0.17 * c - 0.03 * b2); b.hips.position.z -= w * (0.05 * kn + 0.1 * c); b.tail1.rotation.x -= w * (0.4 * kn + 0.7 * c); b.tail2.rotation.x -= w * 0.3 * c; b.tail3.rotation.x -= w * 1.0 * c; b.tail4.rotation.x -= w * 0.15 * c; b.hips.rotation.x += w * (0.12 * a + 0.24 * kn + 0.08 * c); b.hips.rotation.z += w * (0.07 * sway - 0.1 * a + 0.04 * c); b.chest.rotation.x += w * (0.12 * a + 0.16 * kn + 0.26 * c - 0.05 * b2); b.chest.rotation.y += w * (0.1 * a - 0.2 * kn); b.head.rotation.x += w * (0.16 * a - 0.1 * kn - 0.12 * c + 0.1 * b2); b.head.rotation.z += w * (0.12 * sway + 0.2 * c); b.head.rotation.y += w * 0.3 * c;
    at(b.anvil, w * -0.06 * a, w * -0.2 * a * a, w * 0.1 * a, w * 0.3 * a, 0, 0); plant('anvil', w * ramp01(k, 0.16, 0.3) ** 2, 0.62, 0.31 + 0.04 * bump(k, 0.3, 0.34, 0.4), 0.34, 0, -0.3 * kn); at(b.claw, w * 0.06 * kn, 0, w * 0.12 * kn, w * -0.3 * kn, 0, 0); plant('claw', w * ramp01(k, 0.46, 0.68) ** 2, -0.86, 0.225, 0.26, 0.08, -0.25, -0.3); jaws(b, w * 0.12 * c);
    for (const q of LR) { const o = sg(q); b['foot' + q].position.z -= w * (o > 0 ? 0.08 : 0.3) * kn; b['foot' + q].position.x += w * o * 0.07 * kn; b['foot' + q].rotation.x += w * (o > 0 ? 0.35 : 0.8) * kn; b['foot' + q].position.y += w * (o > 0 ? 0.115 : 0.235) * kn; } b.flame.scale.y -= w * 0.75 * c; b.grate.position.y -= w * 0.16 * c; bristle(b, w * (-0.3 * c)); shake(w * (1.5 * b1 + b2)); puff(1 + w * (0.4 * b1 - 0.75 * c));
  });
  rig.clip('happy', (b, t, k, w) => { // sets the anvil out and plays it: tink, tink, tonk. Then holds it over his head
    const p = ramp01(k, 0, 0.1) * (1 - ramp01(k, 0.5, 0.58)), u = ramp01(k, 0.52, 0.64) * (1 - ramp01(k, 0.87, 1)), beat = [0.16, 0.29, 0.44], tap = Math.max(...beat.map((q) => bump(k, q - 0.012, q + 0.012, q + 0.09))), sh = Math.sin(k * 90) * (tap + 0.2 * u);
    let phi = 0.9; for (const q of beat) phi = Math.min(phi, k < q ? 1.0 * clamp((q - k) / 0.045) ** 0.7 : 0.62 * clamp((k - q) / 0.06)); if (k < 0.1) phi = Math.max(phi, 1.1 - k * 4); smith.w = Math.max(smith.w, w * ramp01(k, 0.0, 0.1) * (1 - ramp01(k, 0.49, 0.62))); smith.phi = phi;
    b.hips.position.y += w * (0.03 * Math.abs(Math.sin(k * TAU * 1.85)) * p - 0.05 * p + 0.04 * u + 0.005 * sh); b.body.position.y += w * 0.07 * bump(k, 0.54, 0.64, 0.76); b.hips.position.x -= w * 0.05 * u; b.chest.rotation.x += w * (0.06 * p - 0.2 * u); b.chest.rotation.y += w * (-0.1 * p + 0.2 * u); b.chest.rotation.z += w * 0.08 * u; b.head.rotation.z += w * (0.14 * Math.sin(k * TAU * 3.7) * p - 0.1 * u); b.head.rotation.x += w * (0.1 * p - 0.14 * u); b.head.rotation.y += w * (0.34 * p + 0.1 * u);
    at(b.anvil, w * (-0.12 * p - 0.02 * u), w * (0.02 * p - 0.03 * tap + 0.7 * u), w * (0.24 * p + 0.12 * u), w * (-0.12 * p + 0.06 * u), w * (-0.42 * p + 0.5 * u), w * 0.06 * u); at(b.claw, w * (0.02 * p - 0.02 * u), w * (0.18 * p + 0.22 * u), w * (0.2 * p + 0.06 * u), w * (-0.8 * p - 0.75 * u), w * (0.1 * p - 0.5 * u), 0); jaws(b, w * (0.12 * p - 0.34 * tap + 0.2 * u * Math.sin(k * 75)));
    b.flame.scale.y += w * (0.12 * tap + 0.28 * u); bristle(b, w * (0.1 * tap + 0.2 * u)); glint = Math.max(glint, w * 0.8 * u); shake(w * (0.7 * tap + 0.3 * u)); hot(w * Math.max(0.7 * tap, u)); puff(1 + w * (0.3 * tap + 0.6 * u)); for (const q of LR) b['foot' + q].position.x += w * sg(q) * 0.05 * u; if (tap > 0.02) { shower.w = w * 0.8; shower.u = Math.min(...beat.filter((q) => k >= q - 0.012).map((q) => (k - q + 0.012) / 0.12)); shower.low = 0; }
  });
  rig.clip('appear', (b, t, k, w) => { // comes down anvil first; the swords fan out behind him when he stands
    const f = ramp01(k, 0, 0.36), q = bump(k, 0.34, 0.43, 0.76), s = ramp01(k, 0, 0.16), up = bump(k, 0.58, 0.74, 1), shut = 1 - ramp01(k, 0.5, 0.66); b.body.position.y += (1 - f * f) * 1.7; b.body.scale.addScalar(-1 + Math.max(1e-3, s)); b.hips.position.y -= 0.28 * q; b.hips.rotation.x += 0.34 * q - 0.08 * up; b.chest.rotation.x += 0.24 * q - 0.12 * up; b.chest.rotation.y -= 0.3 * q; b.head.rotation.x += -0.2 * q - 0.1 * up; b.flame.scale.y += 0.35 * up; hot(Math.max(up, 0.4 * q)); puff(0.55 + 0.45 * s + 0.8 * up); shake(1.8 * bump(k, 0.35, 0.4, 0.62)); bristle(b, -0.62 * shut + 0.3 * up); glint = Math.max(glint, up);
    at(b.anvil, -0.2 * q, 0.3 * (1 - f) - 0.16 * q + 0.1 * up, 0.34 * q, -0.9 * (1 - f) - 0.55 * q - 0.1 * up, -0.4 * q, 0); at(b.claw, 0, 0.2 * (1 - f) + 0.2 * up, -0.16 * q, -0.7 * (1 - f) - 0.35 * q - 0.55 * up, -0.4 * (1 - f) - 0.5 * q, 0); jaws(b, 0.3 * (1 - f) + 0.24 * up); plant('anvil', ramp01(k, 0.26, 0.36) * (1 - ramp01(k, 0.52, 0.68)), 0.5, 0.31, 0.46, 0, -0.25); if (k > 0.36 && k < 0.66) { shower.w = 1; shower.u = (k - 0.36) / 0.3; shower.low = 1; }
    for (const z of LR) { const o = sg(z); b['foot' + z].position.x += o * 0.07 * q; b['foot' + z].position.z += (o > 0 ? 0.14 : -0.16) * q; b['foot' + z].rotation.x += 0.5 * (1 - f); }
  });
  rig.clip('sleep', (b, t, k, w) => { // sits down round his own anvil and uses it as a pillow. The hearth banks to red
    const s = Math.sin(k * TAU); K.rest = Math.max(K.rest, w); b.hips.position.y -= w * 0.34; b.hips.rotation.x += w * 0.02; b.chest.scale.y += w * 0.018 * s; b.chest.rotation.x += w * (0.36 + 0.016 * s); b.head.rotation.x += w * (0.16 + 0.02 * s); b.head.position.y -= w * 0.06; b.head.rotation.z += w * 0.12; b.flame.scale.y += w * (-0.55 + 0.1 * s); b.grate.position.y -= w * 0.12; puff(1 - w * (0.45 - 0.1 * s)); bristle(b, w * -0.34); b.apron1.rotation.x -= w * 1.1; b.tail1.rotation.x -= w * 0.4;
    plant('anvil', w, 0.46, 0.31, 0.5, 0, -0.62); plant('claw', w, -0.74, 0.36, 0.3, 0.1, 0.2); jaws(b, w * -0.17); for (const z of LR) { const o = sg(z); b['foot' + z].position.z += w * 0.44; b['foot' + z].position.y += w * 0.17; b['foot' + z].position.x += w * o * 0.12; b['foot' + z].rotation.x -= w * 0.95; b['foot' + z].rotation.y += w * o * 0.35; }
  });

  // life: fire, smoke, sparks, and iron that keeps ringing after it has been moved
  const ORIG = V(), REST = V(0, 1.2, 0.72).sub(V(0, 0.86, -0.05)); let ember2 = 0;
  rig.tick((t, dt, r) => {
    const b = r.bones, a = r.cur.name, low = a === 'sleep' ? 0.6 : a === 'faint' ? lerp(1, 0.34, ramp01(r.cur.t / 1.75, 0.5, 0.85)) : 1; ember2 += ((1 - low) - ember2) * Math.min(1, dt * 4);
    b.flame.scale.y *= 1 + 0.09 * wave(t, 2.1) + 0.07 * wave(t, 4.7, 1) + 0.14 * flare; b.flame.rotation.z += 0.03 * wave(t, 1.5); K.mats.fire.color.setScalar(low * (0.92 + 0.2 * flare + 0.05 * wave(t, 1.6) + 0.05 * wave(t, 5.9))); if (a !== 'energy' || b.billet.scale.x < 0.01) { b.billet.scale.setScalar(1e-4); b.billet.position.z = 0.2; } // tucked up the gauntlet, where its ink cannot show
    b.beard.scale.y += 0.05 * wave(t, 2.6) + 0.05 * wave(t, 5.3, 1) + 0.16 * flare; b.beard.rotation.z += 0.03 * wave(t, 1.1); b.beard.rotation.x += 0.04 * wave(t, 1.7, 0.6) - 0.16 * flare;
    ['plume1', 'plume2', 'plume3', 'plume4'].forEach((p, i) => { const o = b[p], h = wave(t, 0.42, -i * 0.95), g = wave(t, 0.95, -i * 1.3), v = blow; o.rotation.x += 0.09 * h * (i ? 1 : 0.4); o.rotation.y += 0.13 * wave(t, 0.31, -i * 0.8) * (i ? 1 : 0.3); o.scale.multiplyScalar(i ? 1 + 0.07 * g : Math.max(0.05, v > 1 ? 1 + (v - 1) * 0.5 : v)); });
    const jig = rattle * Math.sin(t * 71), jag = rattle * Math.sin(t * 83 + 1); b.quillsL.rotation.z += 0.06 * jig; b.quillsR.rotation.z += 0.06 * jag; b.quillsL.rotation.x += 0.04 * jag; for (const s of LR) b['plate' + s].rotation.z += 0.05 * (s === 'L' ? jig : jag); b.stack.rotation.z += 0.02 * jig; b.stack.rotation.x += 0.016 * jag; b.jawL.rotation.y += 0.03 * jig;
    for (let i = 0; i < SPARKS; i++) { // drifting out of the beard; or, when something has just been struck, a whole shower of them
      const o = b['spark' + i], f = (i * 0.618) % 1, A = i * 2.4; if (shower.w > 0 && shower.u < 1) { const u = shower.u, y = shower.low; ORIG.set(0, y ? -0.2 : 0.3, y ? 0.5 : 0.45).applyMatrix4(K.seat(b.anvil, b.chest, _m)); const v = 1.2 + 0.9 * f; o.position.set(ORIG.x + Math.cos(A) * v * u * 0.9, ORIG.y + v * u * (y ? 0.7 : 1.1) - 1.1 * u * u, ORIG.z + Math.sin(A) * v * u * 0.6 + 0.4 * u); o.rotation.z = -Math.atan2(Math.cos(A) * v * 0.9, v - 2.2 * u); o.scale.setScalar(Math.max(1e-4, 2.6 * (1 - u) * shower.w)); }
      else { const u = (t * (0.42 + 0.2 * f) + f) % 1, sw = Math.sin(A); o.position.set(REST.x + sw * (0.1 + 0.3 * u) + 0.04 * Math.sin(t * 5 + A), REST.y - 0.1 + 0.18 * sw * sw - 0.16 * Math.sin(u * 3.1) + 0.5 * u * u, REST.z + 0.05 + 0.2 * u); o.rotation.z = 0.6 * Math.sin(t * 4 + A); o.scale.setScalar(Math.max(1e-4, Math.sin(u * Math.PI) * (0.75 + 0.6 * flare) * low)); }
    }
    b.tail1.rotation.y += 0.09 * wave(t, 0.27); b.tail2.rotation.x += 0.05 * wave(t, 0.36); b.tail4.rotation.z += 0.05 * wave(t, 0.31, 1); b.apron2.rotation.x += 0.03 * wave(t, 0.5); b.apron1.rotation.z += 0.015 * wave(t, 0.37);
  });
  K.lag((b) => b.hips.rotation.x + b.chest.rotation.x + (b.body.position.y + b.hips.position.y) * 1.2 + b.body.position.z * 0.4, (b, d) => { for (const s of LR) { b['plate' + s].rotation.z += sg(s) * d * 0.3; b['ear' + s].rotation.x += d * 0.5; b['quills' + s].rotation.x += clamp(d * 0.35, -0.16, 0.16); } b.tail1.rotation.x += d * 0.35; b.tail2.rotation.x += d * 0.45; b.tail4.rotation.x += d * 0.3; b.apron1.rotation.x += d * 0.5 + Math.max(0, -b.hips.rotation.x) * 0.5; b.apron2.rotation.x += d * 0.7; b.beard.rotation.x += d * 0.5; b.plume2.rotation.x += d * 0.5; b.plume3.rotation.x += d * 0.6; }, 60, 7);
  K.lag((b) => b.chest.rotation.y + b.hips.rotation.y, (b, d) => { b.tail1.rotation.y += d * 0.6; b.tail2.rotation.y += d * 0.4; b.plume2.rotation.y += d * 0.5; b.plume3.rotation.y += d * 0.5; b.beard.rotation.y += d * 0.4; }, 50, 7);
  rig.tick(() => { settle(); strike(); reach(); flare = rattle = glint = smith.w = shower.w = 0; blow = 1; });
  K.finish({ ink: 2.8 });
  skim({ rig, pos: Object.fromEntries(TL.map((q, i) => [q, J[i].toArray()])) }, TL, J[4].toArray(), [0.09, 0.09, 0.09, 0.3]); // the tail lies along the ground, never through it
  const hem = V(0, -0.41, 0.09); rig.tick(() => { const a = rig.bones.apron1, e = K.seat(a, rig.root, _m).elements, y0 = e[13], y1 = y0 + e[5] * hem.y + e[9] * hem.z; if (y1 < 0.03) a.scale.y *= clamp((y0 - 0.03) / (y0 - y1), 0.2, 1); }); // and the apron crumples when he crouches
  return rig;
}
const pot = fade(0.56, C.iron3, 0.8, 0x3e4e61, 1.25, C.iron, 1.5, 0x647a90), lameTone = fade(0.1, 0xb9cad6, 0.4, C.iron2, 0.75, 0x6b8095, 1.1, 0x5a6f84), steel = fade(-0.6, 0x5d7084, 0, C.iron2, 0.5, 0xb4c5d2, 1, 0xc9d7e0), ruff = fade(0, C.fur2, 0.45, C.face, 1, 0xffffff), spine = fade(0, C.soot, 0.6, C.soot, 1, C.soot2), sleeve = fade(0, C.soot, 0.6, C.soot, 1, C.soot2), hide = fade(0, 0xe08a4a, 0.22, 0xb06c40, 0.5, LEATHER, 0.85, LEATHER2, 1.15, 0x35191a);
const GLOW = new THREE.Color(0xff8a3a), lobe = fade(-1, C.ear, -0.2, C.soot, 0.03, C.soot, 0.055, C.face), iron = fade(0.08, 0x46566a, 0.13, 0x5f7286, 0.2, 0x9a5038, 0.28, 0xf0702a, 0.33, 0xffb04a), ember = fade(0, 0xffc85a, 0.3, 0xff8f2c, 0.6, 0xe8501f, 1, 0xa82c18);
const cast = fade(-0.31, 0x2b3644, -0.1, 0x3d4c5e, 0.06, 0x56697e, 0.12, 0x7d91a5, 0.21, 0xb9c9d5, 0.26, 0xd5e1e8), bits = fade(0, 0x4b5b6d, 0.34, 0x66788b, 0.47, 0x8a4a3c, 0.6, 0xe2602a, 0.75, 0xffb04a), beard = fade(0, C.face, 0.36, C.face, 0.56, 0xffe795, 0.76, 0xffb13c, 1, 0xf26a20), smoke = fade(0, 0xf08a3c, 0.1, 0xc98468, 0.24, 0xa48f97, 0.55, 0xcfc4c4, 1, 0xf3ece8), poker = fade(0, 0x3f4f60, 0.5, C.iron2, 0.85, C.iron2, 1, 0xb98a72);
const edgeTone = fade(0, 0x5a6c80, 0.35, 0x8fa3b5, 0.8, 0xc2d1db, 1, 0xe6eef2), hotTone = fade(0, 0x4b5a6c, 0.4, 0x7b8b9c, 0.62, 0xb0563a, 0.8, 0xf07a2c, 1, 0xffd074), scaleTone = fade(0, 0x46535f, 0.7, 0x66727c, 1, 0x7f8a92);
function disc3(r) { const g = new THREE.CircleGeometry(r, 9); g.rotateX(-Math.PI / 2); return g; }
/** Closed surface through rings of points, ends capped with fans. */
function ringsOf(rs) { const c = (r) => r.reduce((a, p) => a.add(p), V(0, 0, 0)).divideScalar(r.length); return rings(rs, c(rs[0]), c(rs.at(-1))); }
/** Keep only the triangles whose centre passes the test (cuts a helmet out of a head shape). */
function cut(geo, keep) { const g = geo.toNonIndexed(), p = g.attributes.position, m = g.attributes.normal, P = [], N = []; for (let i = 0; i < p.count; i += 3) { let x = 0, y = 0, z = 0; for (let k = 0; k < 3; k++) { x += p.getX(i + k) / 3; y += p.getY(i + k) / 3; z += p.getZ(i + k) / 3; } if (keep(x, y, z)) for (let k = 0; k < 3; k++) { P.push(p.getX(i + k), p.getY(i + k), p.getZ(i + k)); N.push(m.getX(i + k), m.getY(i + k), m.getZ(i + k)); } } const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); o.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); return o; }
