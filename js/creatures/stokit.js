// Stokit: a round badger-cub whose belly is a pot-bellied iron stove. Soot-striped face, stovepipe on its back, poker for a tail.
import { Kit, Rig, THREE, wave, bump, ramp01, clamp, lerp, puff, xf, lathe, ball, cluster, noseBall, tube, tuft, block, disc2, strip2, frame, decal, crisp, fade, blush } from './drumlin.js';

export const HEARTH = { fur: 0xc08a62, fur2: 0xecc79c, fur3: 0x8a5640, soot: 0x2b1522, soot2: 0x5e2f45, face: 0xfdf0da, iron: 0x4f6277, iron2: 0x93a7b9, iron3: 0x2d3948, brass: 0xe3a83e, hot: 0xff7a22, hot2: 0xffc24a, hot3: 0xfff0a8, coal: 0x7a2418, ear: 0xef8d62 };
const C = HEARTH, TAU = Math.PI * 2;
const circle = (r, y = 0) => Array.from({ length: 8 }, (_, i) => [Math.sin((i / 8) * TAU) * r, Math.cos((i / 8) * TAU) * r + y, 0]);
/** One flame tongue as flat art: fat at the bottom, licking to a point. */
export const tongue = (cx, y0, w, h, lean = 0) => { const n = 6, verts = [], tris = []; for (let i = 0; i <= n; i++) { const u = i / n, r = w * Math.sin(Math.min(1, u * 1.9 + 0.35) * 1.5708) * (1 - u) ** 0.75, x = cx + lean * u * u + Math.sin(u * 5) * w * 0.18 * u; verts.push([x - r, y0 + h * u, 0.6], [x + r, y0 + h * u, 0.6]); if (i) { const a = i * 2; tris.push([a - 2, a - 1, a + 1], [a - 2, a + 1, a]); } } return { verts, tris }; };
/** Badger back: warm fur, darker low down, with one bold soot stripe down the spine. half: half angle of the stripe. Give both to Kit.put as color and soft. */
export const pelt = (half, y0, y1) => ({ color: (x, y, z) => (Math.abs(Math.atan2(x, -z)) < half ? C.soot : C.fur), soft: (x, y, z, a, r, c) => c.lerp(DEEP, 0.55 * clamp(1 - (y - y0) / (y1 - y0))) }), DEEP = new THREE.Color(0x6b3a30);
export const tip = fade(0, C.fur3, 0.4, C.fur, 0.7, C.fur, 1, C.fur2);

export function build({ quality } = {}) {
  const rig = new Rig({ id: 'stokit', height: 0.55, radius: 0.22, durs: { idle: 3.6, walk: 0.42, run: 0.32, faint: 1.5 } }), K = new Kit(rig, quality), n = (x) => K.n(x);
  K.joint('trunk', 'body', 0, 0.1, 0); K.joint('head', 'trunk', 0, 0.315, 0.01); K.joint('door', 'trunk', 0.083, 0.185, 0.158); K.joint('flame', 'trunk', 0, 0.13, 0.15);
  for (const s of [1, -1]) { const S = s > 0 ? 'L' : 'R'; K.joint('arm' + S, 'trunk', s * 0.118, 0.272, 0.01); K.joint('leg' + S, 'trunk', s * 0.072, 0.115, 0.0); K.joint('foot' + S, 'body', s * 0.083, 0, 0.022); K.hose('leg' + S, 'foot' + S, 0.7); K.joint('ear' + S, 'head', s * 0.105, 0.49, 0.0); }
  K.joint('tail1', 'trunk', 0.03, 0.12, -0.13); K.joint('tail2', 'tail1', 0.07, 0.115, -0.235); K.joint('tail3', 'tail2', 0.12, 0.27, -0.28);
  K.joint('flue', 'trunk', -0.08, 0.27, -0.1); K.joint('puff1', 'flue', -0.105, 0.535, -0.155); K.joint('puff2', 'flue', -0.105, 0.535, -0.155);

  // the stove: pot belly, flange rings, rivets
  const stove = lathe([[0, 0.062], [0.1, 0.066], [0.128, 0.1], [0.148, 0.165], [0.147, 0.225], [0.124, 0.285], [0.1, 0.315], [0, 0.325]], n(16));
  K.put('trunk', stove, null, { soft: (x, y) => pot(y) });
  const hoop = (y, r, w, col = C.iron2) => K.put('trunk', tube(circle(r).map(([x, z]) => [x, y, z]), w, { seg: n(16), sides: 3, closed: true }), col); hoop(0.094, 0.1275, 0.0115); hoop(0.288, 0.121, 0.0095);
  // firebox: coal bed, orange heart, three licking tongues; grate door on a hinge
  const F = frame(0, 0, [0, 0.185, 0]), fire = (b, art, col, l) => K.put(b, decal(stove, F, art, { lift: l }), col, { layer: 'fire' });
  fire('trunk', disc2(0.074, 0.074, { seg: n(18) }), 0xc8401a, 0.0052); fire('trunk', disc2(0.066, 0.05, { seg: 14, cy: -0.02, clip: (v) => { const d = Math.hypot(v[0], v[1]); if (d > 0.07) { v[0] *= 0.07 / d; v[1] *= 0.07 / d; } } }), C.hot, 0.0068);
  fire('flame', tongue(-0.03, -0.056, 0.021, 0.072, -0.006), C.hot2, 0.009); fire('flame', tongue(0.032, -0.056, 0.02, 0.064, 0.008), C.hot2, 0.009); fire('flame', tongue(0, -0.062, 0.028, 0.108, 0.004), C.hot2, 0.0105); fire('flame', tongue(0, -0.06, 0.015, 0.064), C.hot3, 0.013);
  const D = xf(0, 0.185, 0.158, -0.02), dn = { at: D };
  K.put('trunk', tube(circle(0.085), 0.0125, { seg: n(16), sides: 4, closed: true }), C.iron3, { at: xf(0, 0.185, 0.146, -0.02) });
  K.put('door', tube(circle(0.075), 0.01, { seg: n(16), sides: 4, closed: true }), C.iron2, dn);
  for (const x of [-0.045, -0.015, 0.015, 0.045]) { const h = Math.sqrt(0.075 ** 2 - x * x); K.put('door', tube([[x, -h, 0], [x, 0, 0.006], [x, h, 0]], 0.0065, { seg: 2, sides: 3, cap: 0 }), C.iron3, dn); }
  K.put('door', tube([[-0.074, 0.004, 0.003], [0, 0.004, 0.012], [0.074, 0.004, 0.003]], 0.0068, { seg: 2, sides: 4, cap: 0 }), C.iron3, dn);
  K.put('door', ball(0.0145, 0.0145, 0.013, 7, 5), C.brass, { at: xf(-0.078, 0.187, 0.169) });
  for (const y of [0.215, 0.155]) K.put('trunk', block(0.018, 0.026, 0.016, 0.004), C.brass, { at: xf(0.09, y, 0.152), ink: false });
  // fur worn like a cloak: one smooth back with the stripe of the face running on down the spine, ragged at the hem and shoulders
  const back = pelt(0.4, 0.13, 0.27), lock = (b, p, d, l, r, c, soft, o = {}) => K.put(b, tuft(p, d, l, r, c, { sides: 5, seg: 4, ...o }), null, { soft: soft || ((x, y, z, a) => tip(a)) });
  K.put('trunk', ball(0.153, 0.122, 0.13, 16, n(8), (v) => { if (v.z > 0) v.z *= 0.35; }), back.color, { at: xf(0, 0.236, -0.045), soft: (x, y, z, a, r, c) => back.soft(x, y + 0.236, z, a, r, c) });
  for (const a of [0, 0.66, -0.66, 1.3, -1.3, 1.88, -1.88]) { const x = Math.sin(a), z = -Math.cos(a); lock('trunk', [x * 0.122, 0.196, -0.034 + z * 0.1], [x * 0.8, -0.85, z * 0.8], 0.082, 0.054, [x * 0.12, -0.1, z * 0.12], a ? null : (x2, y, z2, u) => spine(u)); }
  for (const s of [1, -1]) lock('trunk', [s * 0.112, 0.268, -0.055], [s, -0.5, -0.45], 0.075, 0.046, [0, -0.35, 0]);
  for (const [x, dx] of [[0, 0], [0.058, 0.42], [-0.058, -0.42], [0.105, 1], [-0.105, -1]]) lock('trunk', [x, 0.315, 0.082 - Math.abs(x) * 0.45], [dx, -0.55, 1 - Math.abs(dx) * 0.6], x ? 0.074 : 0.055, 0.038, [0, -0.5, 0], (a, y, z, u) => ruff(u)); // pale ruff, short in the middle to clear the door

  // arms with soot mitts, stubby legs, big flat feet
  for (const s of [1, -1]) {
    const S = s > 0 ? 'L' : 'R';
    K.put('arm' + S, tube([[s * 0.1, 0.278, 0.0], [s * 0.158, 0.236, 0.025], [s * 0.172, 0.186, 0.058]], [0.038, 0.038, 0.034], { seg: 4, sides: n(7) }), null, { soft: (x, y, z, a) => sleeve(a) });
    K.put('arm' + S, ball(0.043, 0.047, 0.043, n(9), 6, (v) => { v.y *= v.y < 0 ? 1.05 : 0.8; }), null, { at: xf(s * 0.175, 0.168, 0.068, 0.4, 0, s * 0.15), soft: (x, y) => mitt(y) });
    K.put('arm' + S, ball(0.0165, 0.0225, 0.0165, 6, 4), C.soot, { at: xf(s * 0.143, 0.178, 0.09, 0, 0, s * 0.6) });
    K.put('leg' + S, tube([[s * 0.07, 0.13, 0], [s * 0.078, 0.08, 0.008], [s * 0.081, 0.035, 0.014]], [0.06, 0.054, 0.046], { seg: 3, sides: n(8) }), C.soot, { chain: ['leg' + S, 'foot' + S] });
    K.put('foot' + S, ball(0.053, 0.037, 0.071, n(10), 6, (v) => { if (v.y < 0) v.y *= 0.94; if (v.z > 0) v.x *= 1.1; }), null, { at: xf(s * 0.083, 0.035, 0.036, 0, s * 0.18), soft: (x, y) => mitt(y - 0.01) });
    for (const q of [-1, 0, 1]) K.put('foot' + S, ball(0.0135, 0.0125, 0.013, 4, 3), C.soot2, { at: xf(s * 0.083 + q * 0.028 + s * 0.012, 0.028, 0.101 - Math.abs(q) * 0.008), ink: false });
  }

  // head: long-nosed badger wedge; two soot stripes run nose to nape
  const H = xf(0, 0.412, 0.03, 0.05, 0, 0, 1.03), head = noseBall(0.14, 0.114, 0.135, 16, n(10), (v) => {
    const f = clamp((v.z - 0.02) / 0.115); v.x *= 1 - 0.3 * f; v.y = v.y * (1 - 0.34 * f) - 0.028 * f; v.z += 0.032 * f * f; if (v.y < 0 && v.z < 0.07) v.x *= 1.07;
  });
  K.put('head', head, (x, y, z) => { const a = Math.abs(Math.atan2(x, y + 0.028 * clamp((z - 0.02) / 0.115))); return a > 0.39 && a < 1.18 ? C.soot : z < -0.042 ? C.fur : C.face; }, { at: H });
  for (const s of [1, -1]) {
    lock('head', [s * 0.114, 0.388, 0.012], [s, -0.2, -0.15], 0.09, 0.046, [0, 0.1, -0.1], (x, y, z, u) => ruff(0.35 + u * 0.65)); lock('head', [s * 0.097, 0.35, 0.028], [s * 0.9, -0.65, 0], 0.07, 0.038, [0, 0.12, 0], (x, y, z, u) => ruff(0.35 + u * 0.65));
    K.put('ear' + (s > 0 ? 'L' : 'R'), ball(0.035, 0.039, 0.019, n(9), 6, (v) => { if (v.z > 0) v.z *= 0.35; }), (x, y, z) => (y > 0.018 ? C.face : z > 0 && Math.hypot(x, y) < 0.022 ? C.ear : C.soot), { at: xf(s * 0.11, 0.497, -0.018, 0, s * 0.45, -s * 0.62) });
    blush(K, 'head', head, frame(s * 0.86, -0.36), 0.024, 0.015, C.ear, C.face, { at: H });
  }
  K.put('head', ball(0.0255, 0.0185, 0.018, 9, 6, (v) => { v.x *= 1 + 12 * v.y; }), 0x2a1520, { at: H.clone().multiply(xf(0, -0.012, 0.168)) }); K.put('head', ball(0.007, 0.0042, 0.003, 5, 4), 0xffffff, { at: H.clone().multiply(xf(0.006, -0.003, 0.185)), layer: 'flat' });
  K.mouth({ at: H, target: head, look: frame(0, -0.5), y: 0.002, w: 0.034, h: 0.026, line: 0x2a1520, inside: 0x8a2417, tongue: 0xffa23e, fang: 0.0085, thick: 0.13 }); // there is fire a long way down in there
  K.eyes({ at: H, target: head, yaw: 0.62, pitch: 0.12, y: 0.024, rx: 0.035, ry: 0.0425, iris: 0xf47a20, iris2: 0xffd36a, iris0: 0x9a2f14, pw: 0.46, ph: 0.52, line: C.face, lash: 0x1f0f18, fierce: { color: C.soot, y: 0.36, slope: 0.42 } });
  for (const [x, dx, l] of [[0, 0, 0.075], [0.028, 0.5, 0.058], [-0.028, -0.5, 0.058]]) lock('head', [x, 0.524, 0.05], [dx, 0.7, 0.7], l, 0.027, [0, -0.3, 0.1], (a, y, z, u) => ruff(0.6 + u * 0.4), { seg: 3 }); // cowlick

  // poker tail, tip still glowing
  const chain = ['tail1', 'tail2', 'tail3'];
  K.put('tail1', tube([[0.02, 0.13, -0.11], [0.05, 0.1, -0.2], [0.085, 0.15, -0.265], [0.12, 0.27, -0.28], [0.13, 0.385, -0.285]], [0.02, 0.0155, 0.0135, 0.0135, 0.0135], { seg: 8, sides: 6 }), null, { chain, soft: (x, y, z, a) => poker(a) });
  K.put('tail1', tube([[0.02, 0.13, -0.12], [0.042, 0.106, -0.178]], [0.032, 0.022], { seg: 1, sides: 6 }), C.fur3);
  K.put('tail3', crisp(tube([[0.13, 0.375, -0.285], [0.135, 0.43, -0.286], [0.118, 0.475, -0.286], [0.072, 0.48, -0.286], [0.05, 0.436, -0.286]], [0.0145, 0.015, 0.015, 0.014, 0.008], { seg: 8, sides: 4, cap: 0.2 })), null, { layer: 'fire', ink: true, soft: (x, y, z, a) => heat(a) }); // crook
  K.put('tail3', crisp(tube([[0.133, 0.41, -0.285], [0.174, 0.419, -0.285]], [0.0125, 0.006], { seg: 1, sides: 4, cap: 0.2 })), 0xf0642a, { layer: 'fire', ink: true }); // spur
  K.put('tail3', ball(0.022, 0.013, 0.022, 7, 4), C.brass, { at: xf(0.129, 0.368, -0.285) });

  // stovepipe and its smoke
  K.put('flue', tube([[-0.07, 0.24, -0.1], [-0.095, 0.33, -0.15], [-0.105, 0.38, -0.155], [-0.105, 0.47, -0.155]], 0.0255, { seg: 5, sides: 8, cap: 0 }), C.iron); K.put('flue', tube([[-0.105, 0.38, -0.155], [-0.105, 0.405, -0.155]], 0.0335, { seg: 1, sides: 8, cap: 0 }), C.brass);
  K.put('flue', crisp(lathe([[0, 0.0], [0.045, 0.002], [0.042, 0.012], [0, 0.036]], 8)), C.iron2, { at: xf(-0.105, 0.49, -0.155, 0, 0, 0.12) }); K.put('flue', lathe([[0.0245, 0.462], [0.02, 0.494]], 8), null, { at: xf(-0.105, 0, -0.155), layer: 'fire', soft: (x, y) => heat((y - 0.46) * 28) }); // fire showing under the cowl
  for (const [p, s] of [['puff1', 1], ['puff2', -1]]) K.put(p, cluster([0, 0, 0], [[0, 0, 0, 0.6, 0.5, 0.6], [0.56 * s, -0.1, 0.16, 0.46], [-0.52 * s, -0.16, 0.04, 0.52], [0.1 * s, 0.4, -0.1, 0.52], [0, -0.2, 0.54, 0.4]], 9, 6), 0xe9e2de, { at: xf(-0.105, 0.535, -0.155, 0, 0, 0, 0.033) });

  rig.anchor('mouth', 'head', 0, 0.07, 0.19); rig.anchor('chest', 'trunk', 0, 0.09, 0.18); rig.anchor('head', 'head', 0, 0.25, 0.02); rig.anchor('feet', 'body', 0, 0, 0); K.floor(['trunk', 'door', 'head', 'armL', 'armR', 'tail1', 'flue'], 'trunk', { faint: 'body' }, ['footL', 'footR']);
  K.shoutAt = { attack: [0.32, 0.72], energy: [0.42, 0.84] };

  // ---- clips: round, warm and pleased with itself
  const LR = ['L', 'R'], sg = (s) => (s === 'L' ? 1 : -1); let puffs = 1, flare = 0;
  rig.clip('idle', (b, t, k, w) => { // rocks on its heels, pats its warm belly, hiccups a puff of smoke
    const s = Math.sin(t * TAU / 1.8), pat = bump(k, 0.1, 0.16, 0.5) ** 0.5, beat = Math.max(0, Math.sin((k - 0.13) * TAU * 7.5)) * (k > 0.13 && k < 0.42 ? 1 : 0), hic = bump(k, 0.74, 0.76, 0.84), rock = Math.sin(k * TAU * 2);
    b.trunk.scale.y += w * (0.018 * s + 0.05 * hic); b.trunk.scale.x -= w * 0.008 * s; b.trunk.rotation.x += w * (0.025 * rock - 0.05 * hic); b.trunk.position.z += w * 0.006 * rock; b.trunk.position.y += w * 0.012 * hic; b.trunk.rotation.z += w * 0.03 * Math.sin(k * TAU); b.head.rotation.z += w * 0.08 * Math.sin(t * 1.0); b.head.rotation.y += w * 0.18 * Math.sin(t * 0.6) * (1 - pat); b.head.rotation.x += w * (0.16 * pat - 0.2 * hic); b.head.position.y += w * 0.004 * Math.sin(t * TAU / 1.8 - 0.7);
    for (const q of LR) { b['arm' + q].rotation.z += w * sg(q) * (0.05 + 0.05 * Math.sin(t * TAU / 1.8 - 0.4)); b['ear' + q].rotation.z += w * sg(q) * 0.35 * (bump(k, q === 'L' ? 0.52 : 0.58, 0.6, 0.68) + hic); } b.armR.rotation.x -= w * (0.85 + 0.22 * beat) * pat; b.armR.rotation.z += w * (0.5 - 0.16 * beat) * pat; flare = Math.max(flare, w * hic); puffs = Math.max(puffs, 1 + 1.6 * w * bump(k, 0.75, 0.8, 0.98));
  });
  rig.clip('walk', (b, t, k, w) => { // a waddle: the pot swings from foot to foot
    const q = k * TAU, s = Math.sin(q); K.stride(w, k, [['footL', 0], ['footR', 0.5]], { len: 0.2, lift: 0.036, duty: 0.52, pitch: 0.45, toe: 0.09, heel: 0.05 }); b.trunk.rotation.z += w * 0.12 * Math.sin(q + 0.5); b.trunk.position.x += w * 0.014 * Math.sin(q + 0.5); b.trunk.position.y += w * 0.01 * Math.cos(q * 2 - 0.6); b.trunk.rotation.y += w * 0.12 * Math.cos(q); b.head.rotation.z -= w * 0.1 * Math.sin(q + 0.1); b.head.rotation.x += w * 0.03 * Math.sin(q * 2); for (const z of LR) { b['arm' + z].rotation.x += w * 0.6 * Math.cos(q) * sg(z); b['arm' + z].rotation.z += w * sg(z) * 0.22; } b.tail1.rotation.y += w * 0.3 * s;
  });
  rig.clip('run', (b, t, k, w) => { // bustles, belly first, arms streaming behind
    const q = k * TAU; K.stride(w, k, [['footL', 0], ['footR', 0.5]], { len: 0.27, lift: 0.07, duty: 0.33, pitch: 0.9, toe: 0.09, heel: 0.05 }); b.trunk.rotation.x += w * (0.22 + 0.03 * Math.sin(q * 2)); b.trunk.position.z += w * 0.02; b.head.rotation.x -= w * 0.2; b.body.position.y += w * (0.006 + 0.022 * (0.5 - 0.5 * Math.cos(q * 2 - 2.4))); b.trunk.rotation.z += w * 0.07 * Math.sin(q + 0.5); b.trunk.rotation.y += w * 0.1 * Math.cos(q); for (const z of LR) { b['arm' + z].rotation.x += w * (1.1 + 0.25 * Math.cos(q * 2)); b['arm' + z].rotation.z += w * sg(z) * 0.55; b['ear' + z].rotation.x -= w * 0.4; } puffs = Math.max(puffs, 1 + 0.5 * w);
  });
  rig.clip('attack', (b, t, k, w) => { // sucks in, hops, and shoves the hot grate at the foe belly first
    const a = ramp01(k, 0, 0.2) * (1 - ramp01(k, 0.27, 0.36)), j = bump(k, 0.27, 0.41, 0.54), d = bump(k, 0.28, 0.49, 0.96), hit = bump(k, 0.46, 0.53, 0.74), back = Math.sin(clamp((k - 0.64) / 0.3) * Math.PI);
    b.trunk.position.y -= w * 0.03 * a; b.trunk.position.z -= w * 0.03 * a; b.trunk.scale.x += w * (-0.05 * a + 0.06 * hit); b.trunk.scale.y += w * (-0.06 * a + 0.08 * j - 0.1 * hit); b.trunk.rotation.x += w * (0.24 * a - 0.42 * bump(k, 0.29, 0.48, 0.78) + 0.12 * back); b.trunk.scale.z += w * (-0.1 * a + 0.24 * hit); b.body.position.z += w * 0.36 * d; b.body.position.y += w * (0.12 * j + 0.03 * back); b.head.rotation.x += w * (0.14 * a + 0.3 * d); b.door.rotation.y += w * 0.5 * bump(k, 0.52, 0.58, 0.78) * Math.abs(Math.sin(k * 30));
    for (const z of LR) { const i = z === 'L' ? 0 : 0.03; b['arm' + z].rotation.x += w * (0.4 * a + 1.0 * j); b['arm' + z].rotation.z += w * sg(z) * (0.3 * a + 1.0 * d); b['foot' + z].position.z += w * (0.06 * j + 0.03 * hit); b['foot' + z].position.y += w * 0.03 * bump(k, 0.26 + i, 0.39, 0.52); b['foot' + z].rotation.x -= w * 0.75 * j; b['ear' + z].rotation.x -= w * 0.5 * d; } flare = Math.max(flare, w * hit);
  });
  rig.clip('energy', (b, t, k, w) => { // big breath, cheeks up on tiptoe; the grate swings open and the fire leans out
    const inn = ramp01(k, 0, 0.32) * (1 - ramp01(k, 0.4, 0.47)), out = ramp01(k, 0.4, 0.49) * (1 - ramp01(k, 0.82, 1)), sh = Math.sin(k * 95) * out, up = inn;
    b.trunk.position.y += w * (0.03 * up - 0.012 * out); b.trunk.rotation.x += w * (-0.26 * inn - 0.06 * out); b.trunk.scale.x += w * (0.12 * inn - 0.02 * out); b.trunk.scale.z += w * (0.14 * inn + 0.05 * out); b.trunk.scale.y += w * (0.05 * inn - 0.07 * out); b.trunk.position.z -= w * (0.01 * inn + 0.03 * out); b.trunk.position.x += w * 0.0035 * sh; b.head.rotation.x += w * (-0.24 * inn + 0.16 * out); b.head.position.z += w * 0.02 * out; b.door.rotation.y += w * (2.0 * out + 0.12 * sh); b.flame.scale.y += w * (0.15 * inn + 0.12 * out); b.flame.scale.z += w * 0.5 * out; b.flame.scale.x += w * 0.3 * out;
    for (const z of LR) { b['arm' + z].rotation.z += w * sg(z) * (0.5 * inn + 1.15 * out); b['arm' + z].rotation.x += w * (0.5 * inn - 0.35 * out); b['ear' + z].rotation.x -= w * 0.6 * out; b['foot' + z].rotation.x += w * 0.42 * up; b['foot' + z].position.y += w * 0.036 * up; b['foot' + z].position.x += w * sg(z) * 0.02 * out; } flare = Math.max(flare, w * out); puffs = Math.max(puffs, 1 + 1.4 * w * out);
  });
  rig.clip('hurt', (b, t, k, w) => { const r = bump(k, 0, 0.18, 1), s = Math.sin(k * 26) * (1 - k); b.body.position.z -= w * 0.085 * r; b.trunk.position.z -= w * 0.025 * r; b.trunk.rotation.x -= w * 0.26 * r; b.trunk.rotation.z += w * 0.08 * s; b.head.rotation.x -= w * 0.18 * r; b.head.rotation.z += w * 0.18 * s; b.body.scale.y -= w * 0.1 * bump(k, 0, 0.1, 0.34); b.door.rotation.y += w * 0.8 * r * (0.7 + 0.3 * s); b.footR.position.y += w * 0.04 * r; b.footR.position.z += w * 0.05 * r; b.footR.rotation.x -= w * 0.5 * r; for (const z of LR) { b['arm' + z].rotation.x -= w * 1.1 * r; b['arm' + z].rotation.z += w * sg(z) * 0.55 * r; } });
  rig.clip('faint', (b, t, k, w) => { // sways, tips on to its round belly and rocks there like a dropped pot; the fire gutters
    const sway = Math.sin(k * 20) * bump(k, 0, 0.14, 0.34), f = ramp01(k, 0.28, 0.5), b1 = bump(k, 0.49, 0.55, 0.64), rock = Math.sin((k - 0.5) * 26) * bump(k, 0.5, 0.58, 1), c = ramp01(k, 0.5, 0.7); b.trunk.rotation.z += w * 0.13 * sway; b.head.rotation.z += w * (0.16 * sway + 0.22 * c); b.body.rotation.x += w * (1.24 * f + 0.13 * rock); b.body.position.z -= w * 0.05 * f; b.head.rotation.x -= w * (0.95 * f - 0.2 * b1 + 0.05 * rock); b.head.position.y += w * 0.02 * f; b.head.position.z += w * 0.03 * f; b.body.scale.z -= w * 0.05 * b1; b.flame.scale.y -= w * 0.75 * c; K.rest = Math.max(K.rest, w * ramp01(k, 0.3, 0.48));
    for (const z of LR) { const o = sg(z), kick = Math.sin(k * 34 + (o > 0 ? 0 : 2)) * bump(k, 0.4, 0.52, 0.8); b['foot' + z].position.y += w * (0.05 * f + 0.02 * kick); b['foot' + z].position.z -= w * 0.035 * f; b['foot' + z].rotation.x += w * (0.7 * f + 0.3 * kick); b['arm' + z].rotation.z += w * o * (1.25 * f + 0.15 * kick); b['arm' + z].rotation.x -= w * 0.3 * f; b['ear' + z].rotation.z -= w * o * 0.4 * c; } b.tail1.rotation.x -= w * 0.5 * f;
  });
  rig.clip('happy', (b, t, k, w) => { // three hops, both mitts in the air
    const on = 1 - ramp01(k, 0.88, 1), u = (k * 3) % 1, h = Math.sin(clamp((u - 0.14) / 0.72) * Math.PI) * on, sq = (1 - Math.min(1, h * 3)) * on, s = Math.sin(k * TAU * 1.5) * on; b.body.position.y += w * 0.1 * h; b.body.scale.y += w * (0.06 * h - 0.13 * sq); b.body.scale.x += w * 0.06 * sq; b.body.scale.z += w * 0.05 * sq; b.trunk.rotation.z += w * 0.13 * s; b.trunk.rotation.y += w * 0.2 * s; b.head.rotation.z += w * 0.18 * s; b.head.rotation.x -= w * 0.1 * h; flare = Math.max(flare, w * 0.7 * h); puffs = Math.max(puffs, 1 + 0.8 * w);
    for (const z of LR) { b['arm' + z].rotation.z += w * sg(z) * (1.95 + 0.35 * h) * on * ramp01(k, 0, 0.12); b['foot' + z].position.x += w * sg(z) * 0.025 * h; b['foot' + z].position.y += w * 0.02 * h; b['foot' + z].rotation.x += w * 0.7 * h; } b.tail1.rotation.y += w * 0.8 * Math.sin(k * TAU * 3) * on; b.flame.scale.y += w * 0.12 * h;
  });
  rig.clip('appear', (b, t, k, w) => { const s = ramp01(k, 0, 0.35), o = bump(k, 0.28, 0.42, 0.57), q = bump(k, 0.53, 0.63, 0.84); b.body.scale.x += -1 + s - 0.08 * o + 0.12 * q; b.body.scale.z += -1 + s - 0.08 * o + 0.12 * q; b.body.scale.y += -1 + s + 0.2 * o - 0.17 * q; b.body.position.y += 0.15 * o; b.body.rotation.y -= (1 - ramp01(k, 0, 0.48)) * 3; b.door.rotation.y += 1.5 * bump(k, 0.4, 0.55, 0.8); flare = Math.max(flare, q); for (const z of LR) { b['arm' + z].rotation.z += sg(z) * 1.3 * (o + 0.4 * q); b['foot' + z].rotation.x += 0.7 * o; } });
  rig.clip('sleep', (b, t, k, w) => { // sits down and hugs its own stove
    const s = Math.sin(k * TAU); K.rest = Math.max(K.rest, w); b.trunk.position.y -= w * 0.045; b.trunk.scale.y += w * 0.028 * s; b.trunk.scale.x += w * 0.018 * s; b.trunk.rotation.x -= w * 0.06; b.head.position.y -= w * 0.02; b.head.rotation.x += w * (0.38 + 0.03 * s); b.head.rotation.z += w * 0.16; b.flame.scale.y += w * (-0.4 + 0.16 * s); for (const z of LR) { const o = sg(z); b['foot' + z].position.z += w * 0.085; b['foot' + z].position.y += w * 0.052; b['foot' + z].position.x += w * o * 0.022; b['foot' + z].rotation.x -= w * 1.15; b['foot' + z].rotation.y += w * o * 0.3; b['arm' + z].rotation.x -= w * 0.55; b['arm' + z].rotation.z -= w * o * 0.4; b['ear' + z].rotation.z -= w * o * 0.25; } });

  rig.tick((t, dt, r) => {
    const b = r.bones, a = r.cur.name, low = a === 'sleep' ? 0.62 : a === 'faint' ? lerp(1, 0.35, ramp01(r.cur.t / 1.5, 0.4, 0.85)) : 1; b.flame.scale.y *= 1 + 0.12 * wave(t, 2.3) + 0.09 * wave(t, 5.1, 1) + 0.12 * flare; b.flame.scale.x *= 1 + 0.06 * wave(t, 3.1, 2); b.flame.rotation.z += 0.06 * wave(t, 1.7);
    K.mats.fire.color.setScalar(low * (0.92 + 0.2 * flare + 0.06 * wave(t, 1.9) + 0.05 * wave(t, 6.7)));
    ['puff1', 'puff2'].forEach((p, i) => { const u = (t * (a === 'energy' || a === 'run' ? 1.1 : 0.45) + i * 0.5) % 1, s = Math.sin(Math.min(1, u * 1.25) * Math.PI); b[p].position.y += u * 0.15; b[p].position.x -= 0.03 * Math.sin(u * 4); b[p].position.z -= u * 0.03; b[p].rotation.z += (i ? 1.1 : -1.1) * u; b[p].scale.setScalar(Math.max(1e-4, (0.4 + 0.85 * u) * s * Math.min(1.7, puffs) * low)); });
    b.tail2.rotation.z += 0.1 * wave(t, 0.5); b.tail1.rotation.y += 0.14 * wave(t, 0.37); puffs = 1; flare = 0;
  });
  K.lag((b) => b.body.rotation.z + b.trunk.rotation.z, (b, d) => { b.tail1.rotation.z += d * 0.6; b.tail2.rotation.z += d * 0.8; b.flue.rotation.z += d * 0.35; }, 70, 6);
  K.lag((b) => b.trunk.rotation.x + b.head.rotation.x * 0.7 + b.body.position.y * 5, (b, d) => { for (const s of LR) b['ear' + s].rotation.x += d * 0.7; b.tail2.rotation.x += d * 0.6; b.tail3.rotation.x += d * 0.5; }, 80, 7);
  return K.finish();
}
const pot = fade(0.06, C.iron3, 0.13, 0x405164, 0.24, C.iron, 0.32, 0x60758b), ruff = fade(0, C.fur, 0.3, C.fur2, 0.7, C.face, 1, 0xffffff), spine = fade(0, C.soot, 0.6, C.soot, 1, C.soot2), sleeve = fade(0, C.fur3, 0.3, C.fur, 0.75, C.fur, 1, C.fur3), mitt = fade(-0.04, 0x1f0f19, 0.0, C.soot, 0.045, C.soot2), poker = fade(0, 0x3f4f60, 0.5, C.iron2, 0.85, C.iron2, 1, 0xb98a72);
export const heat = fade(0, 0xa8341d, 0.35, 0xee5c25, 0.7, 0xff9a3c, 1, 0xffd27a);
