// Hobgrim (id hearthgar): Stokit grown into a badger-knight. Furnace chest behind a portcullis grate, chimney-pipe shoulders, lapped and riveted plate.
import { Kit, Rig, THREE, wave, bump, ramp01, clamp, lerp, puff, xf, lathe, ball, cluster, noseBall, tube, tuft, slab, block, disc2, strip2, frame, decal, crisp, fade } from './drumlin.js';
import { HEARTH as C, tongue, pelt, tip, heat } from './stokit.js';

const TAU = Math.PI * 2, LR = ['L', 'R'], sg = (s) => (s === 'L' ? 1 : -1);

export function build({ quality } = {}) {
  const rig = new Rig({ id: 'hearthgar', height: 1.6, radius: 0.72, durs: { idle: 3.6, walk: 1.0, run: 0.6, attack: 0.95, energy: 1.4, faint: 1.7, appear: 1.1 } }), K = new Kit(rig, quality), n = (x) => K.n(x);
  K.joint('hips', 'body', 0, 0.48, -0.02); K.joint('chest', 'hips', 0, 0.62, -0.02); K.joint('head', 'chest', 0, 1.14, 0.14); K.joint('grate', 'chest', 0, 0.98, 0.43); K.joint('flame', 'chest', 0, 0.66, 0.4);
  for (const s of [1, -1]) {
    const S = s > 0 ? 'L' : 'R';
    K.joint('arm' + S, 'chest', s * 0.46, 1.07, 0.0); K.joint('fore' + S, 'arm' + S, s * 0.62, 0.8, 0.05); K.joint('fist' + S, 'fore' + S, s * 0.61, 0.5, 0.18); K.joint('plate' + S, 'arm' + S, s * 0.47, 1.12, 0.0);
    K.joint('leg' + S, 'hips', s * 0.2, 0.46, 0.0); K.joint('foot' + S, 'body', s * 0.265, 0, 0.03); K.hose('leg' + S, 'foot' + S, 0.8); K.joint('pipe' + S, 'chest', s * 0.27, 1.08, -0.24); K.joint('puff' + S, 'pipe' + S, s * 0.35, 1.62, -0.33); K.joint('ear' + S, 'head', s * 0.18, 1.41, 0.12);
  }
  K.joint('tail1', 'hips', 0, 0.5, -0.32); K.joint('tail2', 'tail1', -0.1, 0.42, -0.58); K.joint('tail3', 'tail2', -0.2, 0.7, -0.76);

  // boiler torso
  const boiler = lathe([[0, 0.42], [0.25, 0.43], [0.33, 0.52], [0.39, 0.7], [0.42, 0.9], [0.4, 1.06], [0.3, 1.18], [0, 1.22]], n(14), (v) => { v.x *= 1.1; v.z = v.z * 0.94 + 0.02; });
  K.put('chest', boiler, null, { soft: (x, y) => pot(y) });
  const oval = (y, r, w, col, bone = 'chest') => K.put(bone, tube(Array.from({ length: 8 }, (_, i) => [Math.sin((i / 8) * TAU) * r * 1.1, y, Math.cos((i / 8) * TAU) * r * 0.94 + 0.02]), w, { seg: n(14), sides: 3, closed: true }), col); oval(0.53, 0.345, 0.034, C.brass);
  // furnace mouth: arched, throat glowing, portcullis teeth
  const F = frame(0, 0, [0, 0.84, 0]), arch = (w, h, y0) => ({ seg: n(18), cy: y0, shape: (a) => { const c = Math.cos(a), s = Math.sin(a); if (s >= 0) return 1; return Math.min(1 / Math.max(Math.abs(c), 1e-3), h / Math.max(-s, 1e-3) / w, 1.42); } });
  const fire = (b, art, col, l) => K.put(b, decal(boiler, F, art, { lift: l }), col, { layer: 'fire' });
  fire('chest', disc2(0.205, 0.205, arch(0.205, 0.215, 0.04)), 0xb5341a, 0.006); fire('chest', disc2(0.175, 0.1, { seg: 14, cy: -0.07 }), C.hot, 0.012);
  for (const [x, w, h, l, c, z] of [[-0.11, 0.05, 0.22, -0.02, C.hot2, 0.018], [0.11, 0.05, 0.2, 0.02, C.hot2, 0.018], [0, 0.08, 0.33, 0.01, C.hot2, 0.022], [-0.055, 0.035, 0.16, 0, C.hot3, 0.028], [0.045, 0.042, 0.2, 0, C.hot3, 0.028]]) fire('flame', tongue(x, -0.165, w, h, l), c, z);
  const jaw = [[-0.22, -0.18], [-0.23, 0.05], [-0.165, 0.205], [0, 0.265], [0.165, 0.205], [0.23, 0.05], [0.22, -0.18]].map(([x, y]) => [x, 0.84 + y, 0.425 - Math.abs(x) * 0.42 - (y < -0.1 ? 0.035 : 0)]);
  K.put('chest', crisp(tube(jaw, 0.044, { seg: n(12), sides: 4, cap: 0.3, up: [0, 0, 1], twist: 0 }), 50), C.iron3);
  K.put('chest', block(0.56, 0.075, 0.11, 0.018), C.iron2, { at: xf(0, 0.652, 0.375, 0.12) });
  for (const x of [-0.135, -0.045, 0.045, 0.135]) K.put('grate', tube([[x, 0.84 + 0.225 - Math.abs(x) * 0.5, 0.42 - Math.abs(x) * 0.3], [x, 0.84, 0.432 - Math.abs(x) * 0.3], [x, 0.7, 0.412 - Math.abs(x) * 0.3]], [0.018, 0.021, 0.003], { seg: 2, sides: 4, cap: 0 }), C.iron3);
  for (const y of [0.8, 0.95]) K.put('grate', tube([[-0.19, y, 0.36], [0, y, 0.445], [0.19, y, 0.36]], 0.0175, { seg: 4, sides: 3, cap: 0 }), C.iron3, { ink: false });
  const rivet = (b, x, y, z, r = 0.021, col = C.brass) => K.put(b, ball(r, r, r * 0.8, 4, 3), col, { at: xf(x, y, z), ink: false });
  for (const s of [1, -1]) { rivet('chest', s * 0.238, 0.77, 0.375); rivet('chest', s * 0.23, 0.92, 0.38); rivet('chest', s * 0.155, 1.055, 0.4); }

  // fur: a broad back with the soot stripe down its spine, long ragged hem, pale ruff in front
  const back = pelt(0.6, 0.6, 1.05), lock = (b, p, d, l, r, c, soft, sides = 5) => K.put(b, tuft(p, d, l, r, c, { sides, seg: 3 }), null, { soft: soft || ((x, y, z, a) => tip(a)) }), pale = (x, y, z, a) => ruff(a);
  K.put('chest', ball(0.385, 0.34, 0.25, 14, n(6), (v) => { if (v.z > 0) v.z *= 0.4; }), back.color, { at: xf(0, 0.93, -0.2), soft: (x, y, z, a, r, c) => back.soft(x, y + 0.93, z, a, r, c) });
  for (const s of [1, -1]) { lock('chest', [s * 0.26, 0.8, -0.31], [s * 0.5, -0.9, -0.5], 0.33, 0.15, [s * 0.1, -0.1, -0.1]); lock('chest', [s * 0.12, 0.76, -0.38], [s * 0.2, -0.9, -0.55], 0.33, 0.13, [0, -0.1, -0.15]); lock('chest', [s * 0.36, 0.86, -0.16], [s * 0.75, -0.8, -0.2], 0.28, 0.13, [0, -0.2, 0]); lock('chest', [s * 0.24, 1.17, 0.15], [s * 0.5, -0.4, 1], 0.27, 0.125, [0, -0.6, 0], pale); }
  lock('chest', [0, 0.74, -0.4], [0, -0.9, -0.6], 0.34, 0.12, [0, -0.1, -0.2], (x, y, z, a) => spine(a));

  // legs: short and planted; knee plates, sabatons, a skirt of overlapping tassets
  K.put('hips', ball(0.3, 0.16, 0.25, n(8), 4), C.soot, { at: xf(0, 0.44, 0), ink: false });
  const boot = crisp(lathe([[0, 0], [0.165, 0], [0.178, 0.04], [0.15, 0.13], [0.172, 0.155], [0.168, 0.2], [0, 0.2]], n(9), (v) => { if (v.z > 0) v.z *= 1.5; }), 32), half = (S) => () => [['leg' + S, 0.45], ['foot' + S, 0.55]];
  for (const s of [1, -1]) {
    const S = s > 0 ? 'L' : 'R';
    K.put('leg' + S, tube([[s * 0.2, 0.5, 0], [s * 0.25, 0.3, 0.03], [s * 0.262, 0.1, 0.015]], [0.175, 0.15, 0.125], { seg: 3, sides: n(8) }), C.soot, { chain: ['leg' + S, 'foot' + S] });
    K.put('foot' + S, boot, (x, y) => (y < 0.035 ? C.iron3 : y > 0.132 ? C.brass : C.iron2), { at: xf(s * 0.265, 0, 0.03, 0, s * 0.2) });
    K.put('leg' + S, crisp(ball(0.115, 0.12, 0.065, 6, 4), 30), null, { at: xf(s * 0.265, 0.3, 0.155, -0.1, s * 0.2), skin: half(S), soft: (x, y) => steel(y * 4) });
    for (const [a, y] of [[0.42, 0.44], [1.35, 0.45]]) K.put('hips', slab([[-0.115, 0.1], [0.115, 0.1], [0.135, -0.06], [0, -0.15], [-0.135, -0.06]], 0.018, 0.008), null, { at: xf(Math.sin(a * s) * 0.36, y, Math.cos(a) * 0.32 + 0.01, -0.28, a * s, 0, 1, 1, 1), soft: (x, q) => steel(a < 1 ? q * 5 : q * 5 - 0.45) });

    // arms: soot fur, bell-mouthed gauntlets, three claws heated in its own furnace
    K.put('arm' + S, tube([[s * 0.4, 1.06, -0.02], [s * 0.56, 0.96, 0.0], [s * 0.63, 0.78, 0.05]], [0.165, 0.15, 0.115], { seg: 3, sides: n(7) }), C.soot);
    K.put('fore' + S, crisp(lathe([[0, 0], [0.13, 0.0], [0.148, 0.12], [0.175, 0.27], [0.203, 0.3], [0.198, 0.355], [0.1, 0.365]], n(9)), 40), (x, y) => (y > 0.27 ? C.brass : null), { at: xf(s * 0.605, 0.49, 0.17, -0.42, 0, s * 0.04), soft: (x, y, z, a, r, c) => (y > 0.268 && c.r > c.b ? c : steel(y * 5.5 - 0.7)) });
    K.put('fist' + S, ball(0.16, 0.14, 0.155, n(7), 5, (v) => { if (v.y > 0) v.y *= 0.8; }), C.soot, { at: xf(s * 0.6, 0.42, 0.2) });
    K.put('fist' + S, block(0.25, 0.13, 0.1, 0.026), C.iron2, { at: xf(s * 0.61, 0.475, 0.325, -0.45, s * 0.06) });
    for (const q of [-1, 0, 1]) K.put('fist' + S, tube([[s * 0.6 + q * 0.086, 0.39, 0.3], [s * 0.6 + q * 0.094, 0.32, 0.395], [s * 0.6 + q * 0.082, 0.215, 0.38]], [0.046, 0.042, 0.004], { seg: 2, sides: 4, sy: 0.62 }), null, { soft: (x, y, z, a) => claw(a) });
    // pauldron: three stepped lames, each edged in brass and riveted
    const P = xf(s * 0.475, 0.985, 0, 0, 0, -s * 0.68), step = [[0.272, -0.02], [0.278, 0.014], [0.262, 0.085], [0.234, 0.092], [0.226, 0.155], [0.194, 0.164], [0.125, 0.226], [0, 0.25]], edge = (y) => y < 0.016 || (y > 0.084 && y < 0.093) || (y > 0.154 && y < 0.165);
    K.put('plate' + S, crisp(lathe(step, n(11)), 30), (x, y) => (edge(y) ? C.brass : C.iron), { at: P, soft: (x, y, z, a, r, c) => (c.r > c.b ? c : lameTone((y < 0.09 ? y / 0.085 : y < 0.16 ? (y - 0.092) / 0.063 : (y - 0.164) / 0.086) * 0.8 + 0.1)) });
    for (const a of [0.55, 1.57, 2.6]) { const p = new THREE.Vector3(s * Math.sin(a) * 0.276, 0.045, Math.cos(a) * 0.276).applyMatrix4(P); rivet('plate' + S, p.x, p.y, p.z, 0.024); }
    // chimney pipes, one bent, one straight, both alight
    const lean = s > 0 ? 0 : -0.06, px = s * 0.35, top = s > 0 ? 1.56 : 1.45;
    K.put('pipe' + S, tube([[s * 0.24, 1.0, -0.22], [px, 1.18, -0.33], [px + lean * 0.4, 1.32, -0.33], [px + lean, top, -0.33]], 0.082, { seg: 3, sides: n(9), cap: 0 }), null, { soft: (x, y) => flueTone(y) }); K.put('pipe' + S, tube([[px + lean * 0.2, 1.26, -0.33], [px + lean * 0.3, 1.31, -0.33]], 0.1, { seg: 1, sides: n(9), cap: 0 }), C.brass);
    K.put('pipe' + S, tube([[px + lean, top - 0.05, -0.33], [px + lean, top + 0.012, -0.33]], 0.104, { seg: 1, sides: n(9), cap: 0 }), C.iron2); K.put('pipe' + S, disc3(0.082), C.hot, { at: xf(px + lean, top + 0.016, -0.33), layer: 'fire' });
    K.put('puff' + S, cluster([0, 0, 0], [[0, 0, 0, 0.062, 0.052, 0.062], [0.054 * s, -0.012, 0.016, 0.047], [-0.05 * s, -0.017, 0.004, 0.053], [0.01 * s, 0.038, -0.01, 0.053], [0, -0.02, 0.052, 0.041]], 8, 5), 0xe0d8d5, { at: xf(px + lean, top + 0.06, -0.33) });
  }

  // head: long badger wedge, stripes nose to nape, half-helm riveted between the ears, old soldier's brows and whiskers
  const H = xf(0, 1.255, 0.235, 0.13, 0, 0, 1.12), wedgeOf = (v) => { const f = clamp((v.z - 0.02) / 0.2); v.x *= 1 - 0.36 * f; v.y = v.y * (1 - 0.4 * f) - 0.05 * f; v.z += 0.08 * f * f; }, head = noseBall(0.215, 0.18, 0.225, 16, n(9), (v) => { wedgeOf(v); if (v.y < 0 && v.z < 0.1) v.x *= 1.1; });
  K.put('head', head, (x, y, z) => { const a = Math.abs(Math.atan2(x, y + 0.05 * clamp((z - 0.02) / 0.2))); return a > 0.39 && a < 1.18 ? C.soot : z < -0.034 ? C.fur : C.face; }, { at: H });
  K.put('head', ball(0.048, 0.035, 0.032, 8, 5, (v) => { v.x *= 1 + 6 * v.y; }), 0x22111b, { at: H.clone().multiply(xf(0, -0.02, 0.3)) }); K.put('head', ball(0.013, 0.008, 0.005, 5, 4), 0xffffff, { at: H.clone().multiply(xf(0.01, -0.003, 0.33)), layer: 'flat' });
  K.mouth({ at: H, target: head, look: frame(0, -0.55), y: 0.0, w: 0.082, h: 0.062, line: 0x22111b, inside: 0x8a2417, tongue: 0xffa23e, fang: 0.03, lift: 0.006, thick: 0.13 });
  K.eyes({ at: H, target: head, yaw: 0.7, pitch: 0.16, y: 0.038, rx: 0.053, ry: 0.051, tilt: 0.14, lid: [0.42, 0.36], iris: 0xff8420, iris2: 0xffdc84, iris0: 0x9a2f14, pw: 0.38, ph: 0.5, line: C.face, lash: 0x150a11, brow: { bare: true } });
  const helm = noseBall(0.228, 0.194, 0.227, 16, 9, wedgeOf), HP = (x, y, z) => new THREE.Vector3(x, y, z).applyMatrix4(H).toArray();
  K.put('head', wedge(helm, (x, y, z) => { const a = Math.abs(Math.atan2(x, y + 0.05 * clamp((z - 0.02) / 0.2))); return z < 0.16 && (a < 0.4 || (z < 0.02 && a < 0.8)); }), null, { at: H.clone().multiply(xf(0, 0.012, 0.004)), soft: (x, y, z) => steel(0.75 - z * 3) });
  const comb = [0.95, 1.2, 1.5, 1.85, 2.25].map((a) => { const v = new THREE.Vector3(0, 0.207 * Math.sin(a), 0.232 * Math.cos(a)); wedgeOf(v); return [0, v.y + 0.006, v.z]; }); K.put('head', crisp(tube(comb, [0.012, 0.024, 0.027, 0.026, 0.014], { seg: 6, sides: 4, up: [1, 0, 0], sx: 1.15 }), 40), C.brass, { at: H }); // comb of the helm
  for (const s of [1, -1]) {
    const S = s > 0 ? 'L' : 'R'; lock('head', [s * 0.18, 1.2, 0.18], [s, -0.35, -0.25], 0.24, 0.105, [0, 0.02, -0.2], pale); lock('head', [s * 0.15, 1.12, 0.22], [s * 0.7, -0.9, -0.05], 0.22, 0.09, [0, 0.1, 0], pale); // cheek ruff
    K.put('head', tuft(HP(s * 0.045, -0.05, 0.225), [s, -0.28, 0.1], 0.21, 0.04, [s * 0.05, 0.12, -0.55], { sides: 5, seg: 4, flat: 0.55 }), null, { soft: pale }); // whiskers, brushed back
    K.put('brow' + S, tuft(HP(s * 0.035, 0.098, 0.185), [s * 0.95, 0.42, -0.1], 0.17, 0.034, [0, -0.1, -0.6], { sides: 5, seg: 3 }), C.face);
    K.put('ear' + S, ball(0.064, 0.072, 0.035, n(7), 5, (v) => { if (v.z > 0) v.z *= 0.35; }), (x, y, z) => (y > 0.026 ? C.face : z > 0 && Math.hypot(x, y) < 0.04 ? C.ear : C.soot), { at: xf(s * 0.2, 1.42, 0.115, 0, s * 0.5, -s * 0.6) });
  }

  // fire-iron tail: heavy shaft, brass collar, crook and spur of hot metal
  K.put('tail1', tube([[0, 0.5, -0.24], [-0.05, 0.4, -0.46], [-0.13, 0.46, -0.66], [-0.2, 0.7, -0.76], [-0.22, 0.98, -0.78]], [0.06, 0.042, 0.036, 0.034, 0.034], { seg: 8, sides: 6 }), null, { chain: ['tail1', 'tail2', 'tail3'], soft: (x, y, z, a) => poker(a) });
  K.put('tail3', crisp(tube([[-0.22, 0.95, -0.78], [-0.23, 1.1, -0.78], [-0.17, 1.22, -0.78], [-0.05, 1.21, -0.78], [-0.015, 1.08, -0.78]], [0.036, 0.039, 0.039, 0.035, 0.018], { seg: 8, sides: 4, cap: 0.2 })), null, { layer: 'fire', ink: true, soft: (x, y, z, a) => heat(a) });
  K.put('tail3', crisp(tube([[-0.225, 1.04, -0.78], [-0.345, 1.075, -0.78]], [0.033, 0.014], { seg: 1, sides: 4, cap: 0.2 })), 0xf0642a, { layer: 'fire', ink: true }); K.put('tail3', ball(0.058, 0.037, 0.058, 7, 4), C.brass, { at: xf(-0.22, 0.93, -0.78) });

  rig.anchor('mouth', 'head', 0, 0.06, 0.44); rig.anchor('chest', 'chest', 0, 0.24, 0.5); rig.anchor('head', 'head', 0, 0.42, 0.06); rig.anchor('feet', 'body', 0, 0, 0); K.floor(['hips', 'chest', 'head', 'fistL', 'fistR', 'foreL', 'foreR', 'tail1', 'tail2'], 'hips');
  K.shoutAt = { attack: [0.36, 0.72], energy: [0.4, 0.86] };

  // ---- clips: a furnace in armour. Slow to start, impossible to stop
  let flare = 0, puffs = 1;
  rig.clip('idle', (b, t, k, w) => { // breathes, and the fire breathes with it; weighs you up, tests its grip
    const s = Math.sin(k * TAU), c = Math.sin(k * TAU - 0.8), grip = bump(k, 0.5, 0.6, 0.78); b.hips.position.y += w * (0.008 * s - 0.006); b.hips.position.x += w * 0.018 * Math.sin(k * TAU * 0.5) ** 2; b.chest.scale.y += w * 0.014 * s; b.chest.scale.z += w * 0.022 * s; b.chest.rotation.x += w * (0.02 * c - 0.01); b.chest.rotation.z -= w * 0.015 * Math.sin(k * TAU); b.head.rotation.y += w * 0.16 * Math.sin(t * 0.5); b.head.rotation.x += w * (0.03 * c - 0.04 * grip); flare = Math.max(flare, w * 0.3 * Math.max(0, s));
    for (const q of LR) { b['arm' + q].rotation.z += w * sg(q) * (0.06 + 0.035 * c); b['fore' + q].rotation.x -= w * 0.05 * c; b['plate' + q].position.y += w * 0.012 * s; } b.foreR.rotation.x -= w * 0.4 * grip; b.fistR.rotation.x -= w * (0.35 * grip + 0.18 * Math.sin(k * TAU * 6) * grip); b.armR.rotation.z -= w * 0.1 * grip;
  });
  rig.clip('walk', (b, t, k, w) => { // each step lands before the next one starts
    const q = k * TAU, s = Math.sin(q + 0.5); K.stride(w, k, [['footL', 0], ['footR', 0.5]], { len: 0.52, lift: 0.1, duty: 0.6, pitch: 0.42, toe: 0.26, heel: 0.17 }); b.hips.position.y += w * (-0.03 + 0.024 * Math.cos(q * 2 - 1.1)); b.hips.position.x += w * 0.04 * s; b.hips.rotation.z += w * 0.05 * s; b.hips.rotation.y += w * 0.14 * Math.cos(q); b.chest.rotation.y -= w * 0.26 * Math.cos(q); b.chest.rotation.x += w * (0.07 + 0.03 * Math.cos(q * 2 - 1.6)); b.head.rotation.y += w * 0.12 * Math.cos(q); b.head.rotation.x -= w * 0.04;
    for (const z of LR) { b['arm' + z].rotation.x += w * 0.42 * Math.cos(q - 0.2) * sg(z); b['fore' + z].rotation.x -= w * (0.22 + 0.14 * Math.cos(q - 0.5) * -sg(z)); b['plate' + z].position.y += w * 0.012 * Math.cos(q * 2 - 1.8); }
  });
  rig.clip('run', (b, t, k, w) => { // shoulder-first, like a door coming off its hinges
    const q = k * TAU, s = Math.sin(q + 0.5), air = 0.5 - 0.5 * Math.cos(q * 2 - 2.3); K.stride(w, k, [['footL', 0], ['footR', 0.5]], { len: 0.74, lift: 0.17, duty: 0.35, pitch: 0.85, toe: 0.26, heel: 0.17 }); b.body.position.y += w * 0.045 * air; b.hips.position.y -= w * 0.05; b.hips.position.x += w * 0.03 * s; b.hips.rotation.x += w * 0.24; b.chest.rotation.x += w * 0.08; b.head.rotation.x -= w * 0.28; b.hips.rotation.y += w * 0.16 * Math.cos(q); b.chest.rotation.y -= w * 0.36 * Math.cos(q);
    for (const z of LR) { const o = sg(z); b['arm' + z].rotation.x += w * (0.75 * Math.cos(q) * o - 0.05); b['arm' + z].rotation.z += w * o * 0.14; b['fore' + z].rotation.x -= w * (1.0 - 0.25 * Math.cos(q) * o); } puffs = Math.max(puffs, 1 + 0.5 * w);
  });
  rig.clip('attack', (b, t, k, w) => { // drags the right gauntlet back, steps in, hammers it down
    const a = bump(k, 0, 0.3, 0.46), d = bump(k, 0.34, 0.52, 0.97), hit = bump(k, 0.49, 0.55, 0.78), aa = ramp01(k, 0, 0.27) * (1 - ramp01(k, 0.4, 0.5)), dd = ramp01(k, 0.4, 0.51) * (1 - ramp01(k, 0.76, 1)), shake = Math.sin(k * 110) * hit;
    b.body.position.z += w * 0.52 * d; b.hips.position.z -= w * 0.12 * a; b.hips.position.y -= w * (0.05 * a + 0.1 * hit); b.hips.rotation.x += w * (-0.12 * a + 0.3 * dd); b.chest.rotation.y += w * (-0.62 * aa + 0.6 * dd); b.chest.rotation.x += w * (-0.14 * aa + 0.18 * dd); b.head.rotation.y += w * (0.45 * aa - 0.4 * dd); b.head.rotation.x -= w * 0.25 * dd; b.hips.position.y += w * 0.006 * shake;
    b.armR.rotation.x += w * (-2.5 * aa - 1.0 * dd); b.armR.rotation.z -= w * 0.35 * aa; b.foreR.rotation.x += w * (-1.0 * aa - 0.15 * dd); b.armL.rotation.x += w * (-0.7 * aa + 0.7 * dd); b.foreL.rotation.x -= w * 0.8 * (aa + 0.5 * dd);
    const step = bump(k, 0.3, 0.4, 0.5); b.footL.position.z += w * (0.22 * d); b.footL.position.y += w * 0.13 * step; b.footL.rotation.x -= w * 0.4 * step; b.footR.position.z -= w * 0.2 * d; b.footR.position.y += w * 0.05 * bump(k, 0.36, 0.44, 0.54); b.footR.rotation.x += w * 0.45 * bump(k, 0.36, 0.5, 0.86); b.footR.position.y += w * 0.1 * bump(k, 0.36, 0.5, 0.86) * 0.9; flare = Math.max(flare, w * (0.4 * aa + dd)); puffs = Math.max(puffs, 1 + w * hit);
  });
  rig.clip('energy', (b, t, k, w) => { // stokes itself: fists together, portcullis lifts, chest roars, pipes blow
    const inn = ramp01(k, 0, 0.3) * (1 - ramp01(k, 0.38, 0.47)), out = ramp01(k, 0.38, 0.48) * (1 - ramp01(k, 0.83, 1)), sh = Math.sin(k * 100) * out;
    b.hips.position.y -= w * (0.09 * inn + 0.04 * out); b.hips.position.z -= w * 0.05 * out; b.chest.rotation.x += w * (0.26 * inn - 0.24 * out); b.chest.scale.z += w * (0.03 * inn + 0.07 * out); b.chest.scale.x += w * 0.04 * out; b.hips.position.x += w * 0.006 * sh; b.head.rotation.x += w * (0.2 * inn - 0.12 * out); b.grate.position.y += w * 0.2 * out; b.grate.scale.y -= w * 0.72 * out; b.flame.scale.y += w * (0.15 * inn + 0.2 * out); b.flame.scale.x += w * 0.14 * out; flare = Math.max(flare, w * (0.4 * inn + out)); puffs = Math.max(puffs, 1 + 1.3 * w * out);
    for (const z of LR) { const o = sg(z); b['arm' + z].rotation.x -= w * (0.75 * inn + 0.1 * out); b['arm' + z].rotation.z += w * o * (-0.35 * inn + 0.8 * out); b['fore' + z].rotation.x -= w * (0.9 * inn + 0.75 * out); b['fore' + z].rotation.z -= w * o * (0.6 * inn); b['pipe' + z].scale.y += w * (-0.08 * inn + 0.1 * out + 0.05 * sh); b['plate' + z].rotation.z += w * o * 0.25 * out; b['foot' + z].position.x += w * o * 0.05 * ramp01(k, 0.02, 0.16) * (1 - ramp01(k, 0.9, 1)); b['foot' + z].position.y += w * 0.05 * bump(k, 0.02 + (o > 0 ? 0 : 0.06), 0.09, 0.17); }
  });
  rig.clip('hurt', (b, t, k, w) => { const r = bump(k, 0, 0.2, 1), s = Math.sin(k * 26) * (1 - k); b.hips.position.z -= w * 0.12 * r; b.body.position.z -= w * 0.05 * r; b.hips.position.y -= w * 0.05 * r; b.hips.rotation.x -= w * 0.12 * r; b.chest.rotation.x -= w * 0.12 * r; b.chest.rotation.y += w * 0.24 * r; b.head.rotation.x -= w * 0.16 * r; b.head.rotation.z += w * 0.13 * s; b.footR.position.z -= w * 0.2 * r; b.footR.position.y += w * 0.07 * bump(k, 0.02, 0.14, 0.34); b.flame.scale.y -= w * 0.3 * r; for (const z of LR) { b['arm' + z].rotation.z += w * sg(z) * 0.4 * r; b['fore' + z].rotation.x -= w * 0.8 * r; b['plate' + z].rotation.z += w * 0.14 * s; } });
  rig.clip('faint', (b, t, k, w) => { // down on its knuckles, a last cough of smoke, then the whole furnace keels over and banks low
    const sway = Math.sin(k * 18) * bump(k, 0, 0.1, 0.26), a = ramp01(k, 0.08, 0.34), c = ramp01(k, 0.5, 0.76), b1 = bump(k, 0.32, 0.38, 0.5), bo = bump(k, 0.74, 0.81, 0.93), cough = bump(k, 0.4, 0.46, 0.56); K.rest = Math.max(K.rest, w * ramp01(k, 0.56, 0.76));
    b.hips.position.y -= w * (0.2 * a + 0.12 * c - 0.02 * bo); b.hips.position.z -= w * 0.06 * a; b.hips.rotation.x += w * (0.55 * a + 0.45 * c - 0.06 * b1); b.hips.rotation.z += w * (0.08 * sway + 0.1 * c); b.chest.rotation.x += w * (0.12 * a + 0.12 * c - 0.1 * cough); b.head.rotation.x += w * (0.1 * a - 0.55 * c + 0.1 * bo); b.head.rotation.z += w * (0.14 * sway + 0.22 * c); b.flame.scale.y -= w * 0.7 * c; flare = Math.max(flare, w * 0.7 * cough); puffs = Math.max(puffs, 1 + 1.4 * w * cough);
    for (const z of LR) { const o = sg(z); b['foot' + z].position.z -= w * (0.1 * a + 0.1 * c); b['foot' + z].position.x += w * o * 0.07 * a; b['foot' + z].rotation.x += w * 0.5 * c; b['foot' + z].position.y += w * 0.12 * c; b['arm' + z].rotation.x -= w * (0.62 * a + 0.75 * c); b['arm' + z].rotation.z += w * o * (0.12 * a + 0.3 * c); b['fore' + z].rotation.x -= w * (0.12 * a - 0.1 * c); }
  });
  rig.clip('happy', (b, t, k, w) => { // knocks its gauntlets together twice, then throws a fist at the sky, sparks up the flues
    const p = ramp01(k, 0, 0.1) * (1 - ramp01(k, 0.42, 0.52)), u = ramp01(k, 0.44, 0.56) * (1 - ramp01(k, 0.86, 1)), kn = Math.abs(Math.sin(clamp(k / 0.44) * Math.PI * 2)) ** 0.8, clash = p * Math.max(0, 1 - kn * 3) * (k > 0.08 ? 1 : 0), pop = bump(k, 0.46, 0.57, 0.72), shake = Math.sin(k * 70) * u;
    b.hips.position.y += w * (0.03 * kn * p - 0.02 * p + 0.03 * u); b.body.position.y += w * 0.05 * pop; b.hips.position.x -= w * 0.05 * u; b.chest.rotation.x += w * (-0.06 * p - 0.2 * u); b.chest.rotation.y += w * 0.3 * u; b.chest.rotation.z -= w * 0.07 * u; b.head.rotation.x -= w * (0.08 * p + 0.16 * u); b.head.rotation.z += w * (0.1 * Math.sin(k * TAU * 2.2) * p + 0.12 * u); b.head.rotation.y -= w * 0.2 * u; b.flame.scale.y += w * (0.12 * p + 0.3 * u); flare = Math.max(flare, w * Math.max(clash, u)); puffs = Math.max(puffs, 1 + w * (0.4 * p + 1.2 * u));
    for (const z of LR) { const o = sg(z); b['arm' + z].rotation.x -= w * 0.72 * p; b['arm' + z].rotation.z += w * o * (0.62 * kn - 0.3) * p; b['fore' + z].rotation.x -= w * 0.75 * p; b['fore' + z].rotation.z -= w * o * (0.5 - 0.3 * kn) * p; b['plate' + z].rotation.z += w * o * (0.12 * clash + 0.1 * u); }
    b.armR.rotation.x -= w * (2.75 + 0.04 * shake) * u; b.armR.rotation.z -= w * 0.12 * u; b.foreR.rotation.x += w * 0.25 * u; b.armL.rotation.x += w * 0.25 * u; b.armL.rotation.z += w * 0.3 * u; b.foreL.rotation.x -= w * 1.3 * u; b.foreL.rotation.z -= w * 0.4 * u; for (const z of LR) b['foot' + z].position.x += w * sg(z) * 0.05 * u; b.tail1.rotation.y += w * 0.4 * Math.sin(k * TAU * 2) * (p + u);
  });
  rig.clip('appear', (b, t, k, w) => { // lands on one fist, then draws itself up
    const f = ramp01(k, 0, 0.4), q = bump(k, 0.37, 0.47, 0.8), s = ramp01(k, 0, 0.18), up = bump(k, 0.62, 0.76, 1); b.body.position.y += (1 - f * f) * 1.2; b.body.scale.addScalar(-1 + s); b.hips.position.y -= 0.22 * q; b.hips.rotation.x += 0.4 * q - 0.08 * up; b.head.rotation.x += -0.1 * q - 0.14 * up; b.flame.scale.y += 0.3 * up; flare = Math.max(flare, up); puffs = Math.max(puffs, 1 + up); b.armR.rotation.x -= 0.6 * q; b.foreR.rotation.x += 0.2 * q; b.armL.rotation.x += 0.5 * q; b.armL.rotation.z += 0.5 * q;
    for (const z of LR) { const o = sg(z); b['arm' + z].rotation.z += o * (0.7 * (1 - f) + 0.3 * up); b['fore' + z].rotation.x -= 0.5 * up; b['foot' + z].position.x += o * 0.05 * q; b['foot' + z].position.z += (o > 0 ? 0.1 : -0.12) * q; b['foot' + z].rotation.x += 0.5 * (1 - f); }
  });
  rig.clip('sleep', (b, t, k, w) => { // sits like a banked hearth, chin on breastplate
    const s = Math.sin(k * TAU); K.rest = Math.max(K.rest, w); b.hips.position.y -= w * 0.16; b.chest.scale.y += w * 0.018 * s; b.chest.rotation.x += w * (0.12 + 0.015 * s); b.head.rotation.x += w * (0.34 + 0.03 * s); b.head.position.y -= w * 0.04; b.head.rotation.z += w * 0.08; b.flame.scale.y += w * (-0.5 + 0.1 * s); for (const z of LR) { const o = sg(z); b['foot' + z].position.z += w * 0.3; b['foot' + z].position.y += w * 0.16; b['foot' + z].position.x += w * o * 0.06; b['foot' + z].rotation.x -= w * 0.95; b['foot' + z].rotation.y += w * o * 0.35; b['arm' + z].rotation.x -= w * 0.12; b['arm' + z].rotation.z += w * o * 0.1; b['fore' + z].rotation.x -= w * 0.4; b['fore' + z].rotation.z -= w * o * 0.3; }
  });

  rig.tick((t, dt, r) => {
    const b = r.bones, a = r.cur.name, low = a === 'sleep' ? 0.6 : a === 'faint' ? lerp(1, 0.32, ramp01(r.cur.t / 1.7, 0.5, 0.9)) : 1; b.flame.scale.y *= 1 + 0.09 * wave(t, 2.1) + 0.07 * wave(t, 4.7, 1) + 0.14 * flare; b.flame.rotation.z += 0.035 * wave(t, 1.5); K.mats.fire.color.setScalar(low * (0.92 + 0.2 * flare + 0.05 * wave(t, 1.6) + 0.05 * wave(t, 5.9)));
    LR.forEach((s, i) => { const u = (t * (a === 'energy' || a === 'run' ? 1.3 : 0.4) + i * 0.45) % 1, q = Math.sin(Math.min(1, u * 1.2) * Math.PI), p = b['puff' + s]; p.position.y += u * 0.34; p.position.z -= u * 0.1; p.position.x += 0.05 * Math.sin(u * 5 + i); p.rotation.z += (i ? 1.1 : -1.1) * u; p.scale.setScalar(Math.max(1e-4, (0.5 + 0.95 * u) * q * Math.min(1.7, puffs) * low)); });
    b.tail1.rotation.y += 0.1 * wave(t, 0.3); b.tail2.rotation.z += 0.07 * wave(t, 0.42); flare = 0; puffs = 1;
  });
  K.lag((b) => b.hips.rotation.x + b.chest.rotation.x + (b.body.position.y + b.hips.position.y) * 1.5 + b.body.position.z * 0.5, (b, d) => { for (const s of LR) { b['pipe' + s].rotation.x += clamp(d * 0.22, -0.12, 0.12); b['plate' + s].rotation.z += sg(s) * d * 0.35; b['ear' + s].rotation.x += d * 0.5; } b.tail1.rotation.x += d * 0.4; b.tail2.rotation.x += d * 0.5; b.tail3.rotation.x += d * 0.4; }, 60, 7);
  K.lag((b) => b.chest.rotation.y + b.hips.rotation.y, (b, d) => { b.tail1.rotation.y += d * 0.7; b.tail2.rotation.y += d * 0.4; }, 50, 7);
  return K.finish({ ink: 2.6 });
}
const pot = fade(0.43, C.iron3, 0.6, 0x3e4e61, 0.95, C.iron, 1.15, 0x647a90), lameTone = fade(0.1, 0xb9cad6, 0.4, C.iron2, 0.75, 0x6b8095, 1.1, 0x5a6f84), steel = fade(-0.6, 0x5d7084, 0, C.iron2, 0.5, 0xb4c5d2, 1, 0xc9d7e0), ruff = fade(0, C.fur2, 0.45, C.face, 1, 0xffffff), spine = fade(0, C.soot, 0.6, C.soot, 1, C.soot2), claw = fade(0, C.iron3, 0.35, 0x4a3a44, 0.65, 0xc0482a, 1, 0xffa552), flueTone = fade(1.0, C.iron3, 1.25, C.iron, 1.5, 0x6d8297), poker = fade(0, 0x3f4f60, 0.5, C.iron2, 0.85, C.iron2, 1, 0xb98a72);
function disc3(r) { const g = new THREE.CircleGeometry(r, 9); g.rotateX(-Math.PI / 2); return g; }
/** Keep only the triangles whose centre passes the test (cuts a helmet out of a head shape). */
function wedge(geo, keep) { const g = geo.toNonIndexed(), p = g.attributes.position, n = g.attributes.normal, P = [], N = []; for (let i = 0; i < p.count; i += 3) { let x = 0, y = 0, z = 0; for (let k = 0; k < 3; k++) { x += p.getX(i + k) / 3; y += p.getY(i + k) / 3; z += p.getZ(i + k) / 3; } if (keep(x, y, z)) for (let k = 0; k < 3; k++) { P.push(p.getX(i + k), p.getY(i + k), p.getZ(i + k)); N.push(n.getX(i + k), n.getY(i + k), n.getZ(i + k)); } } const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); o.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); return o; }
