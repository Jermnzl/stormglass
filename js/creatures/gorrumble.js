// Gorrumble: Drumlin grown into a war-ram. Kettledrum shoulders, slab horns, a fleece that has become a thunderhead, and a crack through the ring on its chest.
import { Kit, Rig, THREE, STORM, wave, bump, ramp01, clamp, lerp, puff, xf, lathe, ball, tube, tuft, block, crisp, disc2, strip2, frame, decal, fade, earLeaf, hoofShape } from './drumlin.js';

const C = { ...STORM, wool: 0x4f7799, wool2: 0x86adc9, tip: 0xcfe3ee, copper: 0xb5623a, copper2: 0xe0955a, stone: 0xa38c6e, stone2: 0xd6c29c, stone3: 0x74614a };
const V = (x, y, z) => new THREE.Vector3(x, y, z), TAU = Math.PI * 2, LR = ['L', 'R'], sg = (s) => (s === 'L' ? 1 : -1);

export function build({ quality } = {}) {
  const rig = new Rig({ id: 'gorrumble', height: 1.7, radius: 0.72, durs: { idle: 3.6, walk: 0.98, run: 0.58, attack: 0.95, energy: 1.35, faint: 1.6, appear: 1.1 } }), K = new Kit(rig, quality), n = (x) => K.n(x);
  K.joint('trunk', 'body', 0, 0.62, -0.42); K.joint('drum', 'trunk', 0, 0.68, 0.3, 1.38); K.joint('skin', 'drum', 0, 0.71, 0.56, 1.38);
  K.joint('cloud', 'trunk', 0, 0.98, -0.12); K.joint('anvil', 'cloud', 0, 1.48, -0.2); K.joint('neck', 'trunk', 0, 0.98, 0.34); K.joint('head', 'neck', 0, 1.02, 0.5); K.joint('beard1', 'head', 0, 0.83, 0.8); K.joint('beard2', 'beard1', 0, 0.71, 0.81);
  for (const s of [1, -1]) { // legs are jointed and always reach for their feet, which belong to the ground
    const S = s > 0 ? 'L' : 'R';
    K.joint('f' + S, 'trunk', s * 0.35, 0.67, 0.19); K.joint('k' + S, 'f' + S, s * 0.4, 0.34, 0.295); K.joint('pf' + S, 'body', s * 0.405, 0.1, 0.23); K.reach('f' + S, 'k' + S, 'pf' + S, [0, 0, 1]);
    K.joint('h' + S, 'trunk', s * 0.21, 0.62, -0.42); K.joint('c' + S, 'h' + S, s * 0.26, 0.27, -0.58); K.joint('ph' + S, 'body', s * 0.265, 0.09, -0.49); K.reach('h' + S, 'c' + S, 'ph' + S, [0, 0, -1]);
    K.joint('kettle' + S, 'trunk', s * 0.4, 0.93, 0.14, 0.1, 0, -s * 0.82); K.joint('ear' + S, 'head', s * 0.2, 1.0, 0.47);
  }
  K.joint('tail1', 'trunk', 0, 0.8, -0.72); K.joint('tail2', 'tail1', 0, 0.72, -0.86);

  // barrel of a body: the great chest drum in front, dark hide behind
  K.put('trunk', ball(0.35, 0.33, 0.5, n(9), n(6), (v) => { if (v.z < 0) { v.x *= 0.88; v.y *= 0.88; } }), null, { at: xf(0, 0.68, -0.14), ink: false, soft: (x, y) => hide(y) });
  K.put('drum', lathe([[0, -0.2], [0.3, -0.16], [0.34, 0.02], [0.33, 0.2], [0.31, 0.24]], n(14)), null, { local: true, soft: (x, y) => shell(y) });
  const L = 9, swell = (x, y, z) => { const k = clamp(1 - Math.hypot(x, z) / 0.31), w = k * k * (3 - 2 * k); return [['skin', w], ['drum', 1 - w]]; }, onSkin = { at: K.M.skin.clone().invert().multiply(K.M.drum), local: true, ink: false, skin: swell }, F = frame(0, Math.PI / 2);
  const skin = lathe([[0.335, 0.13], [0.352, 0.2], [0.34, 0.26], [0.29, 0.285], [0.15, 0.297], [0, 0.3]], L * 2, (v, a, j) => { if (j === 0) v.y += Math.round((a / Math.PI) * L) % 2 ? 0.06 : -0.03; }), mark = (art, col, l = 0.007) => K.put('skin', decal(skin, F, art, { lift: l }), col, onSkin);
  K.put('skin', skin, null, { ...onSkin, soft: (x, y, z) => vellum(Math.hypot(x, z)) });
  for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU + 0.17, c = Math.cos(a), s = Math.sin(a), t = 0.03; mark({ verts: [[c * 0.275, s * 0.275, 0.5], [c * 0.21 - s * t, s * 0.21 + c * t, 0.5], [c * 0.21 + s * t, s * 0.21 - c * t, 0.5]], tris: [[0, 1, 2]] }, C.wool); }
  for (const s of [1, -1]) { const p = []; for (let j = 0; j <= 7; j++) { const a = 0.95 + j * 0.36; p.push([Math.cos(a) * 0.142 * s + s * 0.004, Math.sin(a) * 0.142 * s + s * 0.03]); } mark(strip2(p, [0.012, 0.036, 0.034, 0.036, 0.012], 8), C.deep); } // the lamb's ring, split and slipped along a crack
  mark(strip2([[-0.105, 0.2], [-0.03, 0.075], [-0.05, 0.015], [0.045, -0.02], [0.02, -0.085], [0.1, -0.205]], [0.004, 0.03, 0.034, 0.034, 0.03, 0.004], 10, true), C.gold, 0.011);
  const hoop = (y, r, w, sides = 4) => tube(Array.from({ length: 8 }, (_, i) => [Math.sin((i / 8) * TAU) * r, y, Math.cos((i / 8) * TAU) * r]), w, { seg: n(14), sides, closed: true });
  K.put('drum', hoop(0.23, 0.352, 0.028), C.gold, { local: true });
  const zig = []; for (let i = 0; i < L * 2; i++) { const a = (i / (L * 2)) * TAU; zig.push([Math.sin(a) * 0.358, i % 2 ? -0.1 : 0.17, Math.cos(a) * 0.358]); }
  K.put('drum', tube(zig, 0.02, { seg: L * 2, sides: 3, closed: true }), C.gold, { local: true, ink: false });

  // kettledrum shoulders: copper bowls, laced skins facing up and out
  const bowl = lathe([[0, -0.25], [0.17, -0.21], [0.256, 0.04]], n(11)), lid = lathe([[0.262, 0.03], [0.27, 0.075], [0.24, 0.095], [0, 0.112]], n(11));
  for (const s of [1, -1]) {
    const k = 'kettle' + (s > 0 ? 'L' : 'R');
    K.put(k, bowl, null, { local: true, soft: (x, y) => copper(y) }); K.put(k, lid, null, { local: true, soft: (x, y, z) => { const r = Math.hypot(x, z); return r > 0.25 ? gild(0) : vellum(r * 1.3); } });
    for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU + 0.3; K.put(k, tube([[Math.sin(a) * 0.272, 0.05, Math.cos(a) * 0.272], [Math.sin(a) * 0.232, -0.11, Math.cos(a) * 0.232]], [0.02, 0.012], { seg: 1, sides: 3, cap: 0 }), C.gold, { local: true, ink: false }); }
  }

  // thunderhead: heaped billows, each inked on its own, dark-bellied and pale on top, with a flat anvil spreading at the crown
  const heap = fade(0.8, C.deep, 1.02, C.wool, 1.24, C.wool2, 1.46, C.tip, 1.62, 0xdfecf4), belly = new THREE.Color(0x2f4c6b), sun = new THREE.Color(0xf4fafc);
  const billow = (bone, x, y, z, a, b, c, ws, hs, o = {}) => K.put(bone, ball(a, b, c, n(ws), hs, o.push), null, { at: xf(x, y, z), ...o, soft: (px, py) => { const q = py / b; return heap(y + py * 0.7).lerp(q > 0 ? sun : belly, q > 0 ? 0.32 * q * q : 0.5 * q * q); } });
  billow('trunk', 0, 0.9, -0.54, 0.29, 0.23, 0.23, 9, 6); billow('cloud', 0, 1.05, -0.33, 0.34, 0.27, 0.28, 10, 6); for (const s of [1, -1]) billow('cloud', s * 0.2, 1.08, -0.03, 0.23, 0.22, 0.24, 8, 5);
  billow('cloud', 0.15, 1.27, -0.26, 0.25, 0.21, 0.24, 9, 6); billow('cloud', -0.14, 1.29, -0.13, 0.25, 0.21, 0.24, 9, 6);
  const crown = { push: (v) => { if (v.y > 0) v.y *= 0.74; } }; // the storm's spreading top: level, pale and swept back as if it were always walking into the wind
  for (const [x, y, z, a, b, c, q] of [[-0.17, 1.44, -0.05, 0.18, 0.14, 0.18, 7], [0.18, 1.45, -0.1, 0.18, 0.14, 0.18, 7], [0, 1.53, -0.21, 0.24, 0.15, 0.24, 8], [-0.17, 1.44, -0.39, 0.2, 0.125, 0.21, 7], [0.09, 1.41, -0.55, 0.2, 0.11, 0.2, 7]]) billow('anvil', x, y, z, a, b, c, q, 5, crown);
  // lightning caught in the fleece
  const bolt = (pts) => K.put('cloud', tube(pts, [0.024, 0.026, 0.022, 0.003], { seg: 3, sides: 4, cap: 0 }), 0xffe35c, { layer: 'spark' });
  bolt([[0.3, 1.32, -0.02], [0.4, 1.2, -0.06], [0.33, 1.13, -0.04], [0.42, 0.98, -0.1]]); bolt([[-0.3, 1.32, -0.24], [-0.39, 1.19, -0.27], [-0.32, 1.13, -0.32], [-0.4, 0.98, -0.34]]); bolt([[0.03, 1.36, -0.47], [0.13, 1.24, -0.53], [0.04, 1.17, -0.58], [0.14, 1.02, -0.63]]);
  // ragged skirts of wool over the haunches and shoulders
  const wool = fade(0.45, C.deep, 0.75, C.wool, 0.95, C.wool2), pale = new THREE.Color(C.tip), lock = (bone, p, d, len, r, curl, { sides = 5, seg = 4 } = {}) => K.put(bone, tuft(p, d, len, r, curl, { sides, seg, blunt: true }), null, { soft: (x, y, z, a) => wool(y).lerp(pale, 0.5 * clamp((a - 0.5) * 2) ** 2) });
  for (const s of [1, -1]) { lock('trunk', [s * 0.24, 0.82, -0.44], [s, -0.55, -0.35], 0.3, 0.16, [0, -0.5, -0.05]); lock('trunk', [s * 0.13, 0.8, -0.6], [s * 0.45, -0.6, -1], 0.26, 0.15, [0, -0.5, 0.1]); lock('trunk', [s * 0.27, 0.76, -0.2], [s, -0.7, 0], 0.26, 0.15, [0, -0.4, 0]); }

  // legs: pillar forelegs, stone knees, wool cuffs over layered stone hooves
  const shank = (x, y) => limb(y), cuff = lathe([[0.119, 0.34], [0.15, 0.2], [0.176, 0.11]], 8, (v, a, j) => { if (j === 2) { const k = Math.round((a / TAU) * 8) % 2; v.y += k ? 0.07 : -0.02; v.x *= k ? 0.93 : 1.04; v.z *= k ? 0.93 : 1.04; } });
  const hoof = crisp(hoofShape(0.165, 0.16, 8), 30), slate = (x, y) => (y < 0.055 ? C.stone3 : y < 0.12 ? C.stone2 : C.stone);
  for (const s of [1, -1]) {
    const S = s > 0 ? 'L' : 'R';
    K.put('f' + S, tube([[s * 0.31, 0.82, 0.15], [s * 0.39, 0.56, 0.225], [s * 0.4, 0.31, 0.295]], [0.19, 0.175, 0.12], { seg: 3, sides: n(9) }), null, { soft: shank });
    K.put('k' + S, tube([[s * 0.4, 0.4, 0.285], [s * 0.405, 0.24, 0.265], [s * 0.405, 0.1, 0.23]], [0.118, 0.105, 0.105], { seg: 2, sides: n(8) }), null, { soft: shank }); K.put('k' + S, cuff, null, { at: xf(s * 0.405, 0, 0.235), chain: ['k' + S, 'pf' + S], soft: (x, y) => feather(y) });
    K.put('pf' + S, hoof, slate, { at: xf(s * 0.405, 0, 0.235) }); K.put('k' + S, crisp(ball(0.105, 0.1, 0.06, 6, 4)), C.stone, { at: xf(s * 0.402, 0.36, 0.385, -0.1) });
    lock('f' + S, [s * 0.42, 0.62, 0.19], [s * 0.4, -1, 0.05], 0.28, 0.13, [0, -0.1, 0]);
    K.put('h' + S, tube([[s * 0.2, 0.74, -0.4], [s * 0.255, 0.5, -0.46], [s * 0.26, 0.27, -0.58]], [0.21, 0.165, 0.088], { seg: 3, sides: n(8) }), null, { soft: shank });
    K.put('c' + S, tube([[s * 0.26, 0.31, -0.585], [s * 0.263, 0.2, -0.54], [s * 0.265, 0.08, -0.495]], [0.088, 0.08, 0.092], { seg: 2, sides: n(8) }), null, { soft: shank }); K.put('c' + S, cuff, null, { at: xf(s * 0.265, 0, -0.495, 0, 0, 0, 0.92), chain: ['c' + S, 'ph' + S], soft: (x, y) => feather(y) });
    K.put('ph' + S, hoof, slate, { at: xf(s * 0.265, 0, -0.49, 0, 0, 0, 0.9) });
  }

  // head: long heavy ram face carried low, brow like a cliff
  const H = xf(0, 1.0, 0.62, 0.2, 0, 0, 1.08), head = ball(0.2, 0.2, 0.25, n(14), n(10), (v) => {
    const f = clamp(v.z / 0.25); v.x *= 1 - 0.3 * f; v.y -= 0.07 * f; if (v.z > 0.05) v.z += 0.05 * puff((v.y + 0.09) ** 2, 0.1); if (v.y < -0.02 && f > 0) v.x *= 1.12; if (v.y > 0.08) v.y = 0.08 + (v.y - 0.08) * 0.7;
  });
  K.put('neck', tube([[0, 0.95, 0.1], [0, 1.02, 0.34], [0, 1.0, 0.55]], [0.3, 0.27, 0.2], { seg: 3, sides: n(9) }), null, { soft: (x, y) => wool(y - 0.12) });
  K.put('head', head, null, { at: H, soft: (x, y) => mask(y) });
  const muz = ball(0.128, 0.094, 0.103, n(12), 7, (v) => { if (v.y > 0) v.x *= 1 - 2 * v.y; }); muz.translate(0, -0.105, 0.22); K.put('head', muz, null, { at: H, soft: (x, y) => cream(y) });
  const front = frame(0, 0), hs = { at: H, ink: false };
  for (const s of [1, -1]) K.put('head', decal(muz, front, disc2(0.023, 0.014, { cx: s * 0.043, cy: -0.062, rot: s * 0.5, seg: 8, rows: 1 }), { lift: 0.006 }), C.dark, hs);
  K.mouth({ at: H, target: muz, look: frame(0, -0.3), y: -0.04, w: 0.082, h: 0.07, line: C.dark, inside: 0x5c1a28, tongue: 0xd96a66, fang: 0.03, lift: 0.006, calm: [[-0.085, 0.012], [-0.043, -0.012], [0, 0.004], [0.043, -0.012], [0.085, 0.012]], thick: 0.12 });
  K.eyes({ at: H, target: head, yaw: 0.62, pitch: 0.05, y: 0.028, rx: 0.066, ry: 0.066, tilt: 0.12, iris: 0xf0a01c, iris2: 0xffe27a, iris0: 0x86400e, pw: 0.42, ph: 0.34, lid: [0.42, 0.34], line: C.skin, lash: 0x0f1924, brow: { bare: true } });
  for (const s of [1, -1]) K.put('brow' + (s > 0 ? 'L' : 'R'), tube([[s * 0.028, 0.084, 0.205], [s * 0.1, 0.126, 0.178], [s * 0.182, 0.14, 0.08]], [0.022, 0.036, 0.02], { seg: 3, sides: 4 }), null, { at: H, soft: (x, y, z, a) => rock(0.4 + a * 0.6) }); // stone brow ledges, which knit when it fights
  // slab horns: stepped stone shelves sweeping out, down and forward to a clean point
  for (const s of [1, -1]) {
    const path = [[s * 0.09, 1.17, 0.54], [s * 0.3, 1.29, 0.43], [s * 0.47, 1.15, 0.38], [s * 0.49, 0.94, 0.49], [s * 0.45, 0.84, 0.68], [s * 0.42, 0.9, 0.86], [s * 0.44, 1.02, 0.95]], seg = n(11), R = [0.135, 0.158, 0.15, 0.13, 0.102, 0.062, 0.003];
    K.put('head', crisp(tube(path, (u) => { const i = u * 6, j = Math.min(5, i | 0), r = lerp(R[j], R[j + 1], i - j); return Math.max(0.003, r * (Math.round(u * seg) % 2 ? 0.9 : 1.1)); }, { seg, sides: 6, sx: 1.05, sy: 0.6, up: [s, 0.25, 0], cap: 0.05 }), 24), (x, y, z, a) => (a > 0.86 ? C.stone2 : Math.floor(a * seg) % 2 ? C.stone3 : C.stone));
    earLeaf(K, 'ear' + (s > 0 ? 'L' : 'R'), [s * 0.17, 1.0, 0.5], [s, -0.62, 0.3], 0.2, 0.07, [0, 0.3, 1], C.face, C.peach, 3);
  }
  for (const [x, dx, l] of [[0, 0, 0.19], [0.08, 0.5, 0.16], [-0.08, -0.5, 0.16]]) K.put('head', tuft([x, 1.17, 0.62], [dx, 0.15, 1], l, 0.078, [0, -0.7, 0], { sides: 5, seg: 3, blunt: true }), null, { soft: (x, y, z, a) => wool(0.9 + a * 0.2) });
  // plaited beard tied with drum cord
  K.put('beard1', tube([[0, 0.86, 0.79], [0, 0.76, 0.83], [0, 0.66, 0.82], [0, 0.58, 0.8]], (u) => 0.054 * (1 - 0.35 * u) * (Math.round(u * 8) % 2 ? 1.12 : 0.8), { seg: 8, sides: 5 }), null, { chain: ['beard1', 'beard2'], soft: (x, y, z, a) => wool(0.95 - a * 0.25) });
  K.put('beard2', ball(0.038, 0.025, 0.038, 7, 4), C.gold, { at: xf(0, 0.6, 0.805) }); K.put('beard2', tuft([0, 0.595, 0.805], [0, -1, 0], 0.1, 0.036, [0, 0, 0.1], { sides: 5, seg: 3 }), C.wool2);
  // rope tail
  K.put('tail1', tube([[0, 0.84, -0.66], [0, 0.82, -0.8], [0, 0.7, -0.89], [0, 0.56, -0.91]], 0.034, { seg: 7, sides: 5 }), (x, y, z, a) => (Math.floor(a * 7) % 2 ? C.gold : 0xffdb6b), { chain: ['tail1', 'tail2'] });
  K.put('tail2', ball(0.058, 0.05, 0.058, 7, 5), C.gold, { at: xf(0, 0.54, -0.91) }); for (let i = 0; i < 3; i++) { const a = i * 2.09; K.put('tail2', tuft([0, 0.53, -0.91], [Math.cos(a) * 0.35, -1, Math.sin(a) * 0.35], 0.16, 0.036, [0, 0, 0], { sides: 4, seg: 3 }), 0xffdb6b); }

  rig.anchor('mouth', 'head', 0, -0.1, 0.42); rig.anchor('chest', 'skin', 0, 0.05, 0); rig.anchor('head', 'head', 0, 0.42, 0.1); rig.anchor('feet', 'body', 0, 0, 0); K.floor(['trunk', 'drum', 'skin', 'head', 'kettleL', 'kettleR', 'tail2']);

  // ---- clips: a tonne of ram. The hooves hold the ground, the weight moves over them
  const thump = (b, x, w = 1) => { for (const s of LR) b['kettle' + s].scale.y += 0.16 * x * w; b.skin.position.y += 0.05 * x * w; };
  rig.clip('idle', (b, t, k, w) => { // breathes like a bellows, tosses its head, then rakes the ground with a hoof
    const s = Math.sin(k * TAU), c = Math.sin(k * TAU - 0.9), toss = bump(k, 0.2, 0.26, 0.36), p = clamp((k - 0.56) / 0.3), up = bump(p, 0, 0.22, 0.42), drag = ramp01(p, 0.4, 0.75) * (1 - ramp01(p, 0.82, 1));
    b.trunk.position.y += w * (0.012 * s - 0.012); b.trunk.scale.x += w * 0.012 * s; b.cloud.position.y += w * 0.014 * c; b.cloud.scale.y += w * 0.02 * c; b.anvil.position.y += w * 0.012 * Math.sin(k * TAU - 1.6); b.neck.rotation.x += w * (0.04 * c - 0.16 * toss + 0.1 * up); b.neck.rotation.z += w * 0.03 * Math.sin(t * 0.8); b.head.rotation.x += w * (0.03 * c + 0.12 * toss); b.head.rotation.y += w * 0.1 * Math.sin(t * 0.55);
    b.pfR.position.y += w * 0.09 * up; b.pfR.position.z += w * (0.1 * up - 0.15 * drag); b.pfR.rotation.x += w * (0.5 * up + 0.1 * drag); b.trunk.rotation.z += w * 0.02 * (up + drag); thump(b, 0.4 * bump(p, 0.38, 0.44, 0.6), w);
  });
  const feet = [['phL', 0], ['pfL', 0.24], ['phR', 0.5], ['pfR', 0.74]];
  rig.clip('walk', (b, t, k, w) => { // four heavy beats
    const q = k * TAU; K.stride(w, k, feet, { len: 0.55, lift: 0.1, duty: 0.63, pitch: 0.5, toe: 0.2, heel: 0.16 }); b.trunk.position.y += w * (-0.035 + 0.014 * Math.cos(q * 2 - 0.6)); b.trunk.rotation.z += w * 0.04 * Math.sin(q + 0.6); b.trunk.rotation.x += w * 0.02 * Math.sin(q * 2); b.neck.rotation.x += w * 0.09 * Math.sin(q * 2 + 0.4); b.head.rotation.x -= w * 0.04 * Math.sin(q * 2); b.cloud.rotation.z -= w * 0.06 * Math.sin(q - 0.2); b.anvil.rotation.z -= w * 0.05 * Math.sin(q - 0.8); b.tail1.rotation.z += w * 0.25 * Math.sin(q - 0.5);
  });
  rig.clip('run', (b, t, k, w) => { // a charge: horns low, the whole weather system rolling behind them
    const q = k * TAU; K.stride(w, k, [['phL', 0], ['phR', 0.1], ['pfL', 0.48], ['pfR', 0.6]], { len: 0.66, lift: 0.17, duty: 0.3, pitch: 0.85, toe: 0.2, heel: 0.16 }); const air = 0.5 - 0.5 * Math.cos(2 * q - 1.9);
    b.body.position.y += w * (0.01 + 0.06 * air); b.trunk.position.y -= w * (0.07 - 0.03 * air); b.trunk.rotation.x += w * (0.05 - 0.13 * Math.cos(q - 1.0)); b.neck.rotation.x += w * (0.26 + 0.12 * Math.cos(q - 1.3)); b.cloud.rotation.x += w * (-0.05 + 0.08 * Math.cos(q - 2)); b.cloud.scale.y += w * 0.06 * Math.cos(2 * q - 2.6); b.tail1.rotation.x -= w * 0.6;
  });
  rig.clip('attack', (b, t, k, w) => { // hauls the head back, then swings the whole mountain through it
    const a = ramp01(k, 0, 0.24) * (1 - ramp01(k, 0.32, 0.42)), d = bump(k, 0.32, 0.5, 0.97), hit = bump(k, 0.47, 0.54, 0.74), fly = bump(k, 0.31, 0.42, 0.52), back = Math.sin(clamp((k - 0.66) / 0.3) * Math.PI);
    b.trunk.position.z -= w * 0.17 * a; b.trunk.position.y -= w * (0.07 * a + 0.1 * hit); b.body.position.z += w * 0.88 * d; b.body.position.y += w * (0.1 * fly + 0.05 * back); b.trunk.rotation.x += w * (-0.1 * a - 0.08 * fly + 0.16 * hit); b.neck.rotation.x += w * (-0.5 * a + 0.46 * d - 0.16 * hit); b.neck.position.z += w * 0.1 * d; b.head.rotation.x += w * (-0.15 * a + 0.3 * d);
    b.body.scale.y += w * (0.03 * fly - 0.05 * hit); b.body.scale.z += w * (0.06 * fly - 0.07 * hit); b.cloud.scale.y += w * (0.12 * a - 0.2 * hit); b.cloud.rotation.x += w * (0.12 * a - 0.24 * fly + 0.3 * hit); b.anvil.rotation.x += w * (0.1 * a - 0.2 * fly + 0.3 * hit); thump(b, 1.3 * hit * (1 + 0.4 * Math.sin(k * 90)), w);
    LR.forEach((s, i) => { b['pf' + s].position.y += w * 0.2 * bump(k, 0.29 + i * 0.03, 0.39, 0.5); b['pf' + s].position.z += w * (0.2 * fly + 0.1 * hit); b['pf' + s].rotation.x -= w * 0.5 * fly; b['ph' + s].position.z -= w * 0.18 * fly; b['ph' + s].position.y += w * 0.07 * bump(k, 0.36, 0.44, 0.54); b['ph' + s].rotation.x += w * 0.7 * fly; });
    const r = bump(k, 0.06, 0.15, 0.25); b.pfR.position.y += w * 0.07 * r; b.pfR.position.z -= w * 0.12 * r; b.pfR.rotation.x += w * 0.5 * r;
  });
  rig.clip('energy', (b, t, k, w) => { // the fleece swells, it rears, and a double stamp makes every drum on it boom
    const c = ramp01(k, 0, 0.4) * (1 - ramp01(k, 0.52, 0.62)), up = ramp01(k, 0.16, 0.4) * (1 - ramp01(k, 0.52, 0.595)), slam = bump(k, 0.57, 0.62, 0.86), sh = Math.sin(k * 100), pre = bump(k, 0, 0.12, 0.26);
    b.trunk.rotation.x += w * (0.06 * pre - 0.44 * up + 0.07 * slam); b.trunk.position.y += w * (-0.06 * pre + 0.05 * up - 0.12 * slam); b.trunk.position.z -= w * 0.05 * up; b.neck.rotation.x += w * (0.12 * pre - 0.24 * up + 0.36 * slam); b.head.rotation.x += w * (0.2 * up - 0.1 * slam);
    b.cloud.scale.x += w * (0.17 * c - 0.12 * slam); b.cloud.scale.y += w * (0.24 * c - 0.24 * slam); b.cloud.scale.z += w * 0.14 * c; b.cloud.position.x += w * 0.012 * sh * c; b.anvil.scale.x += w * 0.22 * c; b.anvil.position.y += w * 0.06 * c; thump(b, 2.1 * slam * (1 + 0.5 * sh), w); b.body.scale.x += w * 0.04 * slam;
    LR.forEach((s, i) => { b['pf' + s].position.y += w * (0.42 * up + 0.05 * Math.sin(k * 40 + i * 3) * up); b['pf' + s].position.z += w * (0.12 * up); b['pf' + s].rotation.x += w * 1.0 * up; b['ph' + s].position.x += w * sg(s) * 0.03 * up; });
  });
  rig.clip('hurt', (b, t, k, w) => { const r = bump(k, 0, 0.2, 1), s = Math.sin(k * 26) * (1 - k); b.trunk.position.z -= w * 0.14 * r; b.trunk.position.y -= w * 0.05 * r; b.trunk.rotation.x -= w * 0.12 * r; b.trunk.rotation.z += w * 0.04 * s; b.neck.rotation.x -= w * 0.3 * r; b.neck.rotation.z += w * 0.14 * s; b.cloud.scale.y -= w * 0.14 * r; b.cloud.rotation.x += w * 0.14 * r; b.pfL.position.y += w * 0.12 * bump(k, 0.02, 0.18, 0.42); b.pfL.position.z -= w * 0.14 * r; b.body.position.z -= w * 0.06 * r; });
  rig.clip('faint', (b, t, k, w) => { // the front knees go first, then it settles like a landslide
    const wob = Math.sin(k * 22) * bump(k, 0, 0.1, 0.32), a = ramp01(k, 0.12, 0.36), c = ramp01(k, 0.46, 0.72), b1 = bump(k, 0.35, 0.41, 0.52), bo = bump(k, 0.71, 0.77, 0.9);
    b.trunk.rotation.z += w * (0.05 * wob + 0.07 * c); b.trunk.rotation.x += w * (0.34 * a - 0.3 * c - 0.03 * b1); b.trunk.position.y += w * (-0.02 * a - 0.26 * c + 0.02 * bo); b.neck.rotation.x += w * (0.12 * a + 0.12 * c - 0.1 * b1); b.neck.position.y -= w * 0.1 * c; b.neck.rotation.z += w * (0.12 * wob + 0.2 * c); b.head.rotation.x += w * (0.05 * a - 0.12 * c);
    b.cloud.scale.y += w * (-0.24 * c + 0.08 * bo + 0.06 * b1); b.cloud.scale.x += w * 0.08 * c; b.anvil.rotation.z += w * 0.16 * c; b.tail1.rotation.x -= w * 0.5 * c; K.rest = Math.max(K.rest, w * c);
    LR.forEach((s) => { const o = sg(s); b['pf' + s].position.z += w * (0.05 * a + 0.3 * c); b['pf' + s].position.x += w * o * (0.03 * a + 0.1 * c); b['pf' + s].rotation.y += w * o * 0.4 * c; b['ph' + s].position.z -= w * 0.12 * c; b['ph' + s].position.x += w * o * 0.12 * c; b['ph' + s].rotation.y += w * o * 0.4 * c; });
  });
  rig.clip('happy', (b, t, k, w) => { // a parade ground prance, drums keeping time
    const on = ramp01(k, 0, 0.12) * (1 - ramp01(k, 0.86, 1)), q = k * TAU * 2, s = Math.sin(q); b.neck.rotation.x += w * (-0.26 * on + 0.14 * Math.sin(q * 2) * on); b.neck.rotation.z += w * 0.14 * s * on; b.trunk.position.y += w * (0.03 * Math.abs(s) - 0.01) * on; b.trunk.rotation.x -= w * 0.05 * on; b.trunk.rotation.z += w * 0.05 * s * on; b.cloud.scale.y += w * 0.1 * Math.sin(q * 2 - 1) * on; b.anvil.position.y += w * 0.03 * Math.sin(q * 2 - 1.6) * on; b.tail1.rotation.z += w * 0.5 * Math.sin(q * 2) * on; thump(b, Math.max(0, Math.sin(q * 2 + 2.4)) ** 3 * on, w);
    for (const [z, o] of [['L', 0], ['R', Math.PI]]) { const u = Math.max(0, Math.sin(q + o)) * on; b['pf' + z].position.y += w * 0.24 * u; b['pf' + z].position.z += w * 0.12 * u; b['pf' + z].rotation.x += w * 0.7 * u; }
  });
  rig.clip('appear', (b, t, k, w) => { const f = ramp01(k, 0, 0.42), q = bump(k, 0.39, 0.5, 0.78), s = ramp01(k, 0, 0.2), up = bump(k, 0.56, 0.72, 1); b.body.position.y += (1 - f * f) * 1.3; b.body.scale.addScalar(-1 + s); b.trunk.position.y -= 0.19 * q - 0.015 * up; b.body.scale.x += 0.06 * q; b.cloud.scale.y += 0.24 * bump(k, 0.5, 0.64, 0.9) - 0.3 * q; b.anvil.position.y += 0.14 * (1 - f) + 0.06 * up - 0.1 * q; b.neck.rotation.x += 0.35 * q - 0.3 * up; thump(b, 1.6 * bump(k, 0.4, 0.46, 0.7)); for (const z of LR) { b['pf' + z].rotation.x += 0.5 * (1 - f); b['ph' + z].rotation.x += 0.5 * (1 - f); } });
  rig.clip('sleep', (b, t, k, w) => { // folds down over its own legs, chin on the drum
    const s = Math.sin(k * TAU); K.rest = Math.max(K.rest, w); b.trunk.position.y -= w * 0.28; b.cloud.scale.y += w * (-0.04 + 0.05 * s); b.cloud.scale.x += w * 0.03 * s; b.anvil.position.y += w * 0.02 * s; b.neck.position.y -= w * 0.06; b.neck.rotation.x += w * (0.16 + 0.02 * s); b.neck.rotation.z += w * 0.12; b.head.rotation.x += w * 0.08;
    for (const q of LR) { const o = sg(q); b['pf' + q].position.z += w * 0.34; b['pf' + q].position.x += w * o * 0.04; b['pf' + q].rotation.y += w * o * 0.15; b['ph' + q].position.z -= w * 0.12; b['ph' + q].position.x += w * o * 0.1; b['ph' + q].rotation.y += w * o * 0.4; } b.tail1.rotation.x -= w * 0.7;
  });
  rig.tick((t, dt, r) => {
    const b = r.bones, slow = r.cur.name === 'sleep' ? 0.5 : 1, h = (t * 0.75) % 1, p = bump(h, 0, 0.05, 0.18) + 0.6 * bump(h, 0.2, 0.26, 0.4); b.skin.position.y += 0.024 * p * slow; for (const s of LR) b['kettle' + s].scale.y += 0.05 * bump(h, 0.02, 0.08, 0.3) * slow;
    b.cloud.rotation.y += 0.03 * wave(t, 0.13); b.anvil.rotation.y += 0.05 * wave(t, 0.11, 1); b.tail1.rotation.z += 0.16 * wave(t, 0.4); b.beard2.rotation.z += 0.1 * wave(t, 0.5);
    const f = (t * 0.61) % 1, on = (f < 0.05 || (f > 0.09 && f < 0.2) || r.cur.name === 'energy' ? 1 : 0) * (0.75 + 0.25 * Math.sin(t * 90)); K.mats.spark.color.setScalar(on); K.mats.spark.visible = on > 0.05;
  });
  K.lag((b) => b.trunk.rotation.x + b.neck.rotation.x + (b.body.position.y + b.trunk.position.y) * 1.5 + b.body.position.z * 0.6, (b, d) => { b.beard1.rotation.x -= d * 0.6; b.beard2.rotation.x -= d * 0.7; b.cloud.rotation.x += clamp(d * 0.22, -0.14, 0.14); b.anvil.rotation.x += clamp(d * 0.3, -0.2, 0.2); b.tail1.rotation.x += d * 0.5; for (const s of LR) b['ear' + s].rotation.z += sg(s) * d * 0.7; }, 55, 6);
  return K.finish({ ink: 2.6 });
}
const shell = fade(-0.18, C.wood2, 0, C.wood, 0.2, 0xa85c34), vellum = fade(0, 0xeed3a0, 0.1, 0xf4e0b6, 0.2, C.skin, 0.3, C.skin, 0.35, 0xe6cd9b), gild = fade(0, C.gold), copper = fade(-0.24, 0x8a4326, -0.1, C.copper, 0.04, C.copper2), hide = fade(-0.3, 0x18283a, 0.1, C.face), limb = fade(0.05, C.dark, 0.6, C.face, 0.85, C.face2), feather = fade(0.1, 0xffffff, 0.18, C.tip, 0.24, C.wool2, 0.34, C.face), mask = fade(-0.16, C.face2, -0.04, C.face, 0.1, 0x223449), cream = fade(-0.2, 0xe0c797, -0.12, C.skin, -0.02, 0xfff7e4), rock = fade(0, C.stone3, 0.5, C.stone, 1, C.stone2);
