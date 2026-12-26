// Douterel: a small wader in evening dress who goes round after dark putting out lights that are none of his business. The brass candle-snuffer was somebody's; now it is a hat.
// He has never told anybody that there is one flame left, and that he keeps it under the hat.
// Also home of what curfewl grew out of: the palette, the stilts, the punched brass.
import { Kit, Rig, THREE, wave, bump, ramp01, clamp, lerp, puff, xf, lathe, ball, noseBall, tube, tuft, sheet, disc2, strip2, frame, decal, fade } from './drumlin.js';
import { halo } from './sulkie.js';
import { pace } from './gait.js';

export const C = { coat: 0x4a5072, coat2: 0x2f3150, coat3: 0x7f8bb0, soot: 0x1c1828, soot2: 0x3a3250, rust: 0xb65a34, rust2: 0x7e3630, rust3: 0xe08e52, cream: 0xf7ecd2, cream2: 0xcdb9a6, white: 0xfffdf4, brass: 0xe0a63c, brass2: 0x9c6426, brass3: 0xffe08c, leg: 0xe8a83a, leg2: 0xa8662a, ink: 0x171320, bill: 0x2b2840, gold: 0xffc44d, violet: 0x8f6be0, smoke: 0xb7a4dc };
export const LR = ['L', 'R'], sg = (s) => (s === 'L' ? 1 : -1), TAU = Math.PI * 2;
export const brassy = fade(0, C.brass2, 0.3, C.brass, 0.62, 0xf0bf58, 0.76, C.brass3, 0.84, 0xf2c25c, 1, 0xd89a38); // a bright band painted on, the way old brass takes the light
export const fire = fade(0, 0x7a4fe0, 0.22, 0xff9a3c, 0.5, C.gold, 1, 0xfffbe0);
const legTone = fade(0, C.leg, 0.5, C.leg2, 0.62, C.leg, 0.86, C.leg2, 1, C.soot2);
/** Bird's glances: hold, then snap to the next. */
export const peer = (t, rate, seed) => { const g = t * rate + seed, i = Math.floor(g), h = (q) => { const f = Math.sin(q * 91.7 + seed * 7) * 4375.85; return (f - Math.floor(f)) * 2 - 1; }; return lerp(h(i - 1), h(i), ramp01(g - i, 0, 0.12)); };

/** A pair of wader's stilts, all lengths from hip, heel and ground. r: how thick; toe: how long. */
export function stilts(K, { up = 'trunk', x, hip, heel, z = 0, back, r, toe, breech }) {
  for (const S of LR) {
    const s = sg(S), T = 't' + S, H = 's' + S, F = 'p' + S, a = [s * x * 0.9, hip, z], k = [s * x, heel, z - back], f = [s * x, r * 1.1, z];
    K.joint(T, up, ...a); K.joint(H, T, ...k); K.joint(F, 'body', ...f); K.reach(T, H, F, [0, 0, -1]);
    K.put(T, tube([a, k], [r * 1.15, r * 0.92], { seg: 4, sides: 6, cap: 0 }), null, { soft: (px, py, pz, u) => legTone(u * 0.5) });
    K.put(H, tube([k, f], [r * 0.92, r * 0.85], { seg: 5, sides: 6, cap: 0 }), null, { soft: (px, py, pz, u) => legTone(0.5 + u * 0.5) }); K.put(H, ball(r * 1.65, r * 1.8, r * 1.7, 6, 4), C.leg2, { at: xf(...k) });
    for (const [q, l] of [[-0.62, 0.9], [0, 1.12], [0.62, 0.9], [Math.PI, 0.5]]) { const c = Math.sin(q), d = Math.cos(q); K.put(F, tube([[f[0], f[1] + r * 0.4, f[2]], [f[0] + c * toe * l * 0.5, r * 0.95, f[2] + d * toe * l * 0.5], [f[0] + c * toe * l, r * 0.5, f[2] + d * toe * l]], [r * 0.95, r * 0.8, r * 0.18], { seg: 3, sides: 4, cap: 0.3 }), C.soot2); }
    if (breech) K.put(T, lathe(breech, 9, (v, t, j) => { if (j === 0) v.y -= (Math.round((t / TAU) * 9) % 2) * breech[1][1] * 0.6; }), null, { at: xf(a[0], hip, z), soft: (px, py) => trouser(clamp(0.5 + py / (breech.at(-1)[1] - breech[0][1]))) });
  }
}
const trouser = fade(0, C.rust2, 0.35, C.rust, 1, C.coat2);
/** Little flames punched through brass, so that what is inside can be seen from outside. */
export function punched(K, bone, shell, at, n, y, w, h, { from = 0, turn = TAU, tilt = 0, layer = 'glim', skin, chain } = {}) {
  for (let i = 0; i < n; i++) { const a = from + (i / n) * turn; const art = disc2(w, h, { seg: 8, rows: 1, shape: (q) => (Math.sin(q) > 0.9 ? 1.5 : Math.sin(q) > 0.3 ? 0.78 : 1) }); for (const v of art.verts) v[3] = clamp(v[1] / h / 2.5 + 0.4); K.put(bone, decal(shell, frame(a, tilt, [0, y, 0]), art, { lift: h * 0.12 }), null, { at, layer, skin, chain, soft: (px, py, pz, u) => lit(u) }); }
}
const lit = fade(0, 0xffe9b0, 0.22, 0xf0a0c8, 0.55, 0x9a5cf0, 1, 0x5a32b8);
/** A lock of white hair over one eye: broad at the root, swept back over the ear, thin at the end. */
export const eyebrow = (K, bone, p, d, len, r, curl, tone) => K.put(bone, tuft(p, d, len, r, curl, { sides: 6, seg: 5, flat: 0.5 }), null, { soft: (x, y, z, u) => tone(u) });
export const whiteHair = fade(0, 0xffffff, 0.6, C.white, 1, 0xc9c4e0), sootHair = fade(0, C.soot2, 1, C.soot);

export function build({ quality } = {}) {
  const rig = new Rig({ id: 'douterel', height: 0.7, radius: 0.24, durs: { idle: 2.4, walk: 0.52, run: 0.32, attack: 0.95, energy: 1.5, hurt: 0.6, faint: 1.7, happy: 1.6, appear: 1.5, sleep: 3.6 } }), K = new Kit(rig, quality), n = (x) => K.n(x);
  K.joint('trunk', 'body', 0, 0.315, -0.03); K.joint('neck', 'trunk', 0, 0.41, 0.03); K.joint('head', 'neck', 0, 0.45, 0.04); K.joint('jaw', 'head', 0, 0.478, 0.12); K.joint('flame', 'head', 0, 0.565, 0.035); K.joint('hat', 'head', 0, 0.54, -0.04, -0.2, 0, 0.12);
  K.joint('sm1', 'hat', 0, 0.7, -0.03); K.joint('sm2', 'sm1', 0, 0.755, -0.045); K.joint('sm3', 'sm2', 0, 0.81, -0.03); K.joint('tail', 'trunk', 0, 0.35, -0.135); K.joint('bib', 'neck', 0, 0.4, 0.085);
  for (const S of LR) { const s = sg(S); K.joint('w' + S, 'trunk', s * 0.082, 0.405, 0.01); K.joint('v' + S, 'w' + S, s * 0.095, 0.35, -0.08); }
  stilts(K, { x: 0.046, hip: 0.3, heel: 0.16, z: -0.012, back: 0.042, r: 0.0098, toe: 0.07, breech: [[0.017, -0.075], [0.036, -0.045], [0.044, 0.0], [0.03, 0.03]] });

  // ---- body: a waistcoat the colour of rust, a coat the colour of slates
  const BM = xf(0, 0.365, -0.03, -0.55), egg = noseBall(0.09, 0.092, 0.135, n(18), n(12), (v) => { const b = clamp(-v.z / 0.135); v.x *= 1 - 0.35 * b * b; v.y = v.y * (1 - 0.4 * b * b) + 0.018 * b * b; v.x *= 1 + 0.06 * clamp(v.z / 0.135); });
  const plume = fade(-0.09, C.rust2, -0.035, C.rust, 0.012, C.rust3, 0.02, C.coat, 0.06, C.coat, 0.1, C.coat2); K.put('trunk', egg, null, { at: BM, soft: (x, y, z) => plume(y - 0.25 * z + 0.02 * (Math.abs(x) / 0.09) ** 2) }); const on = { at: BM, ink: false };
  K.put('trunk', decal(egg, frame(0, -0.3), strip2([[-0.082, 0.03], [-0.05, -0.012], [0, -0.03], [0.05, -0.012], [0.082, 0.03]], [0.006, 0.018, 0.021, 0.018, 0.006], 14), { lift: 0.0045 }), C.cream, on);
  // the bib: soot, and he tied it himself
  K.put('bib', ball(0.066, 0.062, 0.03, n(12), 8, (v) => { if (v.y < 0) v.y *= 1 + 0.22 * Math.abs(Math.cos((v.x / 0.066) * 4.7)); v.z -= 0.5 * v.x * v.x / 0.066; }), null, { at: xf(0, 0.412, 0.078, -0.35), soft: (x, y) => bibTone(0.5 + y * 7) });
  K.put('neck', tube([[0, 0.375, 0.02], [0, 0.42, 0.035], [0, 0.47, 0.045]], [0.066, 0.056, 0.058], { seg: 4, sides: n(12), cap: 0 }), null, { soft: (x, y, z) => (z > 0.035 ? bibTone(0.6) : back(0.7)) });
  for (const S of LR) {
    const s = sg(S), W = 'w' + S, wing = noseBall(0.026, 0.055, 0.092, 10, 8, (v) => { const b = clamp(-v.z / 0.092); v.y = v.y * (1 - 0.55 * b) - 0.03 * b * b; });
    K.put(W, wing, null, { at: xf(s * 0.084, 0.372, -0.045, 0.42, s * 0.16, 0), soft: (x, y) => back(0.5 + y * 8) });
    K.put(W, decal(wing, frame(s * 1.5, -0.1), strip2([[-0.06, 0.004], [-0.01, -0.02], [0.045, -0.026]], [0.004, 0.015, 0.006], 7), { lift: 0.0045, side: -s }), C.cream, { at: xf(s * 0.084, 0.372, -0.045, 0.42, s * 0.16, 0), ink: false });
    for (const [y, z, l, r, dy, out] of [[0.372, -0.07, 0.155, 0.028, -0.42, -0.12], [0.352, -0.062, 0.145, 0.029, -0.66, 0.0], [0.336, -0.045, 0.12, 0.027, -0.98, 0.1]]) K.put('v' + S, tuft([s * 0.094, y, z], [s * out, dy, -0.8], l, r, [0, 0.22, 0], { sides: 6, seg: 4, flat: 0.34 }), null, { soft: (x, py, z2, u) => (u > 0.86 ? tipTone(1) : back(0.62 - 0.6 * u)) }); // coat-tails, hemmed in white
  }
  for (const y of [-0.052, -0.066, -0.079]) K.put('trunk', decal(egg, frame(0, -0.3), disc2(0.0068, 0.006, { cy: y, seg: 8, rows: 1 }), { lift: 0.003, bulge: 0.005 }), C.brass3, on); // and the waistcoat has buttons
  for (const [x, c] of [[0, 0.5], [0.022, 0.2], [-0.022, 0.2]]) K.put('tail', tuft([x, 0.35, -0.12], [x * 9, -0.12, -1], 0.095, 0.02, [0, 0.1, 0], { sides: 5, seg: 3, flat: 0.4 }), null, { soft: (px, y, z, u) => (u > 0.8 ? tipTone(1) : back(c - 0.2 * u)) });

  // ---- head: clean cheeks, one white eyebrow, one that got too near the candle
  const H = xf(0, 0.5, 0.045), head = ball(0.086, 0.08, 0.083, n(18), n(12), (v) => { if (v.y < 0) v.x *= 1.05; if (v.z > 0.05) v.z += 0.012 * puff(v.x * v.x + (v.y + 0.02) ** 2, 0.03); }); K.put('head', head, null, { at: H, soft: (x, y, z) => (z < -0.02 && y > -0.045 ? back(0.4 + y * 4) : cheek(0.5 + y * 6)) }); const hs = { at: H, ink: false };
  for (const s of [1, -1]) K.put('head', decal(head, frame(s * 0.95, 0.02), strip2([[-0.004, -0.004], [0.022, 0.0], [0.056, 0.012]], [0.03, 0.026, 0.006], 8), { lift: 0.0042, side: s }), C.coat, hs); // the stripe through the eye
  K.eyes({ at: H, target: head, yaw: 0.6, pitch: 0.02, y: 0.004, rx: 0.034, ry: 0.038, tilt: 0.04, shape: (a) => (Math.sin(a) < 0 ? 1 + 0.2 * Math.sin(a) : 1), iris: 0xf0a020, iris2: 0xffe27a, iris0: 0x7a3a12, pupil: 0x1c1420, pw: 0.44, ph: 0.52, lid: [0.56, -0.2], flick: 0.16, line: C.ink, lash: C.ink, brow: { bare: true }, gaze: 0.14 });
  const HP = (x, y, z) => new THREE.Vector3(x, y, z).applyMatrix4(H).toArray();
  eyebrow(K, 'browL', HP(0.02, 0.033, 0.079), [0.97, 0.1, -0.2], 0.125, 0.016, [-0.3, -0.42, -0.62], whiteHair); eyebrow(K, 'browR', HP(-0.022, 0.034, 0.077), [-0.95, 0.06, -0.28], 0.085, 0.013, [0.2, -0.1, -0.6], sootHair);
  for (const s of [1, -1]) K.put('head', decal(head, frame(s * 0.42, -0.32), strip2([[-0.03, 0.0], [-0.004, -0.002], [0.012, 0.01], [0.016, 0.02]], [0.005, 0.006, 0.006, 0.002], 6), { lift: 0.003, side: s }), C.ink, { ...hs, layer: 'flat' }); // very pleased with himself
  K.put('head', tube([[0, 0.492, 0.115], [0, 0.492, 0.165], [0, 0.482, 0.215], [0, 0.462, 0.255]], [0.021, 0.0145, 0.0105, 0.006], { seg: 6, sides: 7, sx: 0.85, cap: 0 }), null, { soft: (x, y, z) => billTone(clamp((z - 0.12) * 8)) });
  K.put('jaw', tube([[0, 0.479, 0.115], [0, 0.477, 0.165], [0, 0.468, 0.21], [0, 0.453, 0.243]], [0.0165, 0.0115, 0.008, 0.002], { seg: 5, sides: 6, sx: 0.85, cap: 0 }), C.soot2);
  K.put('head', lathe([[0, -0.004], [0.012, -0.012], [0.0145, -0.013], [0.0142, -0.009], [0.0115, -0.004], [0.0075, 0.015], [0, 0.02]], 9), C.brass, { at: xf(0, 0.462, 0.256, -1.1) }); // a thimble of brass at the end of the beak. It will grow

  // ---- the hat: a candle-snuffer with a finger-ring behind, and more in it than there should be
  const HAT = xf(0, 0.547, 0.03, -0.2, 0, 0.12), cone = lathe([[0, 0.1], [0.05, 0.07], [0.092, 0.006], [0.104, -0.004], [0.107, 0.004], [0.1, 0.014], [0.09, 0.018], [0.081, 0.033], [0.06, 0.071], [0.04, 0.107], [0.024, 0.134], [0.0155, 0.14], [0.0145, 0.146], [0.02, 0.152], [0.019, 0.161], [0.009, 0.167], [0, 0.168]], n(20));
  K.put('hat', cone, null, { at: HAT, soft: (x, y, z, u) => (u < 0.13 ? inside(clamp(y * 12)) : brassy(clamp(0.5 + 0.5 * Math.sin(Math.atan2(x, z) - 0.5) + (y > 0.018 && y < 0.036 ? -0.25 : 0)))) });
  punched(K, 'hat', cone, HAT, 7, 0.026, 0.0088, 0.0118, { from: 0.22, tilt: 0.52 });
  const HA = (y, z) => new THREE.Vector3(0, y, z).applyMatrix4(HAT).toArray(); K.put('hat', tube([HA(0.05, -0.065), HA(0.05, -0.1), HA(0.075, -0.13), HA(0.1, -0.128)], [0.0095, 0.0085, 0.008, 0.0075], { seg: 6, sides: 5 }), C.brass);
  K.put('hat', tube(Array.from({ length: 8 }, (_, i) => [0, Math.cos((i / 8) * TAU) * 0.026, Math.sin((i / 8) * TAU) * 0.026]), 0.0075, { seg: n(14), sides: 5, closed: true }), C.brass, { at: xf(...HA(0.123, -0.13)) });
  // what is under it
  K.put('flame', ball(0.024, 0.045, 0.024, 9, 8, (v) => { if (v.y > 0) { const q = 1 - (v.y / 0.045) ** 1.4 * 0.75; v.x *= q; v.z *= q; v.y *= 1.55; } }), null, { at: xf(0, 0.603, 0.035), layer: 'glim', soft: (x, y) => fire(clamp((y + 0.045) / 0.115)) });
  K.put('head', tube([[0, 0.57, 0.035], [0.002, 0.585, 0.034], [-0.002, 0.6, 0.036]], 0.005, { seg: 3, sides: 4 }), C.ink);
  // smoke from the last one he did
  K.put('sm1', tube([[0, 0.705, -0.03], [0.012, 0.745, -0.05], [-0.014, 0.79, -0.035], [0.012, 0.835, -0.02], [0.03, 0.87, -0.04]], [0.003, 0.0085, 0.0075, 0.005, 0.001], { seg: 11, sides: 4, sx: 0.55 }), C.smoke, { chain: ['sm1', 'sm2', 'sm3'], layer: 'smoke' });

  rig.anchor('mouth', 'head', 0, 0.01, 0.215); rig.anchor('chest', 'trunk', 0, 0.07, 0.12); rig.anchor('head', 'head', 0, 0.27, -0.01); rig.anchor('feet', 'body', 0, 0, 0);
  K.floor(['trunk', 'neck', 'head', 'hat', 'tail', 'wL', 'wR', 'vL', 'vR', 'tL', 'tR'], 'trunk');

  // ---- clips: a small gentleman in a hurry
  let blaze = 0, puffs = 0, dim = 0, glad = 0, hood = 0, own = 1; // asked for afresh every frame: the flame under the hat, smoke, holes gone dark, pleased eyes
  const FEET = [['pL', 0], ['pR', 0.5]], wings = (b, w, out, up = 0, fan = 0) => { for (const s of LR) { const o = sg(s); b['w' + s].rotation.z += w * o * out; b['w' + s].rotation.x -= w * up; b['v' + s].rotation.x -= w * fan; b['v' + s].rotation.y += w * o * fan * 0.5; } };
  const blind = (b, q) => { b.hat.scale.x += 0.34 * q; b.hat.scale.z += 0.34 * q; b.hat.scale.y += 0.12 * q; b.hat.position.y -= 0.05 * q; b.hat.position.z += 0.012 * q; b.hat.rotation.x += 0.24 * q; hood = Math.max(hood, q); }; // right down over his eyes
  const tip = (b, a, up = 0, fwd = 0) => { b.hat.rotation.x -= a; b.hat.position.y += up; b.hat.position.z += fwd; }; // back on its hinge, up off his head
  const down = (b, y, z = 0, spread = 0) => { b.trunk.position.y -= y; b.trunk.position.z += z; for (const s of LR) b['p' + s].position.x += sg(s) * spread; };
  rig.clip('idle', (b, t, k, w) => { // stands very straight, looks at the time, bobs as waders do. Now and then the hat drops over his eyes
    const s = Math.sin(k * TAU), day = 6.4, q = (rig.time + 2.2) % day, dip = bump(q % 2.1, 0.9, 1.05, 1.35), slip = q > 4 ? ramp01(q, 4, 4.12) * (1 - ramp01(q, 4.95, 5.06)) : 0, toss = q > 4 ? bump(q, 4.85, 5.05, 5.5) : 0, pl = ramp01(q, 5.05, 5.15) * (1 - ramp01(q, 6.0, 6.2));
    b.trunk.scale.addScalar(w * 0.012 * s); down(b, w * (0.006 + 0.004 * s + 0.026 * dip)); b.trunk.rotation.x += w * (0.16 * dip - 0.12 * toss); b.tail.rotation.x += w * 0.5 * dip; b.neck.position.y += w * 0.02 * dip; b.neck.rotation.x -= w * 0.18 * dip;
    const g = 1 - Math.max(slip, pl); b.head.rotation.y += w * 0.55 * g * peer(rig.time, 0.62, 2); b.head.rotation.z += w * (0.16 * g * peer(rig.time, 0.62, 5) + 0.1 * slip); b.head.rotation.x += w * (0.06 * slip - 0.32 * toss - 0.1 * pl);
    blind(b, w * slip); tip(b, w * 0.55 * toss, w * 0.05 * toss); wings(b, w, 0.35 * toss + 0.03 * s, 0, 0.3 * toss); glad = Math.max(glad, w > 0.8 ? pl : 0); b.trunk.rotation.z += w * 0.02 * Math.sin(rig.time * 0.9);
  });
  const trot = (b, w, k, o) => { K.stride(w, k, FEET, o); const q = k * TAU; b.trunk.rotation.z += w * o.sway * Math.sin(q); b.trunk.position.y += w * o.bob * Math.cos(q * 2 - 0.4); b.neck.position.z += w * 0.012 * Math.sin(q * 2 + 0.6); b.tail.rotation.y += w * 0.2 * Math.sin(q); };
  rig.clip('walk', (b, t, k, w) => { trot(b, w, k, { len: 0.15, lift: 0.055, duty: 0.56, pitch: 0.7, toe: 0.07, heel: 0.03, sway: 0.07, bob: 0.008 }); down(b, w * 0.014); b.trunk.rotation.x += w * 0.06; b.head.rotation.x -= w * 0.05; b.head.rotation.y += w * 0.3 * peer(t, 0.9, 3); wings(b, w, 0.06, 0, 0.05 + 0.08 * Math.sin(k * TAU * 2)); });
  rig.clip('run', (b, t, k, w) => { trot(b, w, k, { len: 0.21, lift: 0.075, duty: 0.4, pitch: 0.95, toe: 0.07, heel: 0.03, sway: 0.09, bob: 0.012 }); down(b, w * 0.03, w * 0.01); b.trunk.rotation.x += w * 0.42; b.neck.rotation.x -= w * 0.12; b.head.rotation.x -= w * 0.28; b.head.position.z += w * 0.012; wings(b, w, 0.42 + 0.12 * Math.sin(k * TAU * 2), 0.2, 0.55); tip(b, w * 0.12, 0); b.tail.rotation.x += w * 0.2; });
  rig.clip('attack', (b, t, k, w) => { // takes his bearings, takes two steps, takes it out: snip, snip
    const a = ramp01(k, 0, 0.2) * (1 - ramp01(k, 0.27, 0.36)), go = ramp01(k, 0.26, 0.42) * (1 - ramp01(k, 0.7, 0.94)), hop = bump(k, 0.26, 0.35, 0.43), hop2 = bump(k, 0.7, 0.8, 0.92), st = ramp01(k, 0.34, 0.42) * (1 - ramp01(k, 0.66, 0.76)), jab = bump(k, 0.36, 0.43, 0.5) + bump(k, 0.51, 0.57, 0.64), sn = bump(k, 0.36, 0.405, 0.435) + bump(k, 0.5, 0.545, 0.57);
    b.body.position.z += w * (-0.05 * a + 0.36 * go); down(b, w * (0.06 * a + 0.075 * st), w * (-0.03 * a + 0.07 * st)); b.trunk.position.y += w * 0.1 * (hop + 0.8 * hop2); for (const s of LR) { const o = sg(s); b['p' + s].position.y += w * (0.12 * hop + 0.09 * hop2); b['p' + s].rotation.x += w * 0.8 * (hop + hop2); b['p' + s].position.z += w * (o * 0.055 * st - 0.02 * hop); }
    b.trunk.rotation.x += w * (-0.34 * a + 0.72 * st + 0.12 * jab - 0.1 * hop2); b.neck.rotation.x += w * (-0.35 * a + 0.2 * st); b.neck.position.z += w * 0.045 * jab; b.head.rotation.x += w * (0.38 * a - 0.62 * st + 0.18 * jab); b.head.rotation.z += w * 0.35 * (bump(k, 0.34, 0.43, 0.5) - bump(k, 0.5, 0.57, 0.66)); b.jaw.rotation.x += w * 0.55 * sn; wings(b, w, 0.25 * a + 0.95 * st + 0.8 * hop2, 0.3 * st, 0.8 * st); tip(b, w * (0.16 * a - 0.12 * jab), w * 0.012 * hop); b.tail.rotation.x -= w * 0.5 * st; puffs = Math.max(puffs, w * ramp01(k, 0.56, 0.62) * (1 - ramp01(k, 0.8, 1))); glad = Math.max(glad, w * ramp01(k, 0.8, 0.84));
  });
  rig.clip('energy', (b, t, k, w) => { // lifts his hat to you. That is not politeness
    const f = ramp01(k, 0.0, 0.26) * (1 - ramp01(k, 0.38, 0.44)), o = ramp01(k, 0.38, 0.45) * (1 - ramp01(k, 0.72, 0.76)), sh = Math.sin(k * 95) * o, clap = bump(k, 0.73, 0.77, 0.9), end = ramp01(k, 0.8, 0.86) * (1 - ramp01(k, 0.95, 1)), glow = ramp01(k, 0.06, 0.36) * (1 - ramp01(k, 0.73, 0.76));
    down(b, w * (0.1 * f + 0.035 * clap - 0.012 * o)); b.trunk.rotation.x += w * (0.34 * f - 0.26 * o + 0.1 * clap); b.neck.rotation.x += w * (0.3 * f - 0.05 * o); b.head.rotation.x += w * (0.2 * f + 0.34 * o - 0.1 * end); b.head.position.x += w * 0.003 * sh; tip(b, w * (0.22 * f + 1.55 * o + 0.03 * sh), w * (0.012 * f + 0.03 * o - 0.01 * clap), -w * 0.015 * o); wings(b, w, 0.35 * f + 1.35 * o + 0.06 * sh, -0.25 * o, 0.2 * f + 0.9 * o); b.tail.rotation.x -= w * 0.45 * o; for (const s of LR) b['p' + s].position.x += w * sg(s) * 0.018 * o;
    blaze = Math.max(blaze, w * (0.55 * glow + 1.1 * o)); puffs = Math.max(puffs, w * 1.3 * ramp01(k, 0.76, 0.8) * (1 - ramp01(k, 0.92, 1))); glad = Math.max(glad, w * end); dim = Math.max(dim, w * ramp01(k, 0.75, 0.78) * (1 - ramp01(k, 0.9, 1)));
  });
  rig.clip('hurt', (b, t, k, w) => { // the hat spins, he does not
    const r = bump(k, 0, 0.16, 1), s = Math.sin(k * 24) * (1 - k); b.body.position.z -= w * 0.09 * r; down(b, w * 0.05 * r, -w * 0.03 * r); b.trunk.rotation.x -= w * 0.42 * r; b.trunk.rotation.z += w * 0.16 * s; b.head.rotation.x += w * 0.25 * r; b.head.rotation.z -= w * 0.3 * s; wings(b, w, 0.75 * r + 0.2 * s, 0, 0.5 * r); tip(b, w * 0.4 * r, w * 0.045 * r); b.hat.rotation.z += w * 0.5 * s; b.hat.rotation.y += w * 1.6 * s; b.pL.position.z += w * 0.07 * r; b.pL.position.y += w * 0.05 * r; b.pL.rotation.x -= w * 0.6 * r; b.jaw.rotation.x += w * 0.45 * r; dim = Math.max(dim, w * r); });
  rig.clip('faint', (b, t, k, w) => { // the stilts give up one at a time, he sits down, and then somebody puts HIM out
    const wob = Math.sin(k * 26) * bump(k, 0, 0.18, 0.4), a = ramp01(k, 0.12, 0.3), f = ramp01(k, 0.28, 0.44), sit = bump(k, 0.43, 0.5, 0.62), c = ramp01(k, 0.58, 0.68), nod = ramp01(k, 0.66, 0.84);
    b.trunk.rotation.z += w * (0.2 * wob + 0.16 * a * (1 - f) + 0.1 * nod); b.trunk.position.y -= w * (0.03 * a + 0.26 * f - 0.02 * sit); b.trunk.position.z -= w * 0.035 * f; b.trunk.rotation.x += w * (-0.5 * f + 0.2 * nod); K.rest = Math.max(K.rest, w * f);
    for (const s of LR) { const o = sg(s), l = s === 'L' ? ramp01(k, 0.2, 0.42) : ramp01(k, 0.28, 0.46); b['p' + s].position.z += w * 0.2 * l; b['p' + s].position.x += w * o * 0.045 * l; b['p' + s].position.y += w * (0.018 * l + 0.05 * Math.sin(Math.PI * l)); b['p' + s].rotation.x -= w * 1.15 * l; b['p' + s].rotation.y += w * o * 0.35 * l; }
    b.neck.rotation.x += w * (0.25 * f + 0.2 * nod); b.head.rotation.x += w * (0.18 * f + 0.22 * nod); b.head.rotation.z += w * (0.25 * wob + 0.12 * nod); wings(b, w, 0.9 * bump(k, 0.18, 0.36, 0.56) + 0.34 * c, 0, 0.3 * f); blind(b, w * c); tip(b, w * 0.3 * bump(k, 0.3, 0.44, 0.58), w * 0.07 * bump(k, 0.34, 0.46, 0.6)); dim = Math.max(dim, w * c); puffs = Math.max(puffs, w * 1.5 * ramp01(k, 0.6, 0.66) * (1 - ramp01(k, 0.86, 1)));
  });
  rig.clip('happy', (b, t, k, w) => { // a soft-shoe on stilts, hat thrown and caught
    const e = ramp01(k, 0, 0.08) * (1 - ramp01(k, 0.9, 1)), q = k * TAU * 4, up = bump(k, 0.26, 0.45, 0.66), fl = ramp01(k, 0.28, 0.63), turn = ramp01(k, 0.26, 0.62); b.body.rotation.y += turn >= 1 ? 0 : TAU * turn; down(b, w * e * (0.012 + 0.014 * Math.cos(q * 2))); b.trunk.rotation.z += w * e * 0.14 * Math.sin(q / 2);
    for (const s of LR) { const h = Math.max(0, Math.sin(q + (s === 'L' ? 0 : Math.PI))); b['p' + s].position.y += w * e * (0.06 * h); b['p' + s].position.x += w * e * sg(s) * 0.045 * h; b['p' + s].rotation.x += w * e * 0.5 * h; } b.trunk.position.y += w * 0.07 * up; for (const s of LR) b['p' + s].position.y += w * 0.05 * up;
    b.head.rotation.x -= w * (0.12 * e + 0.25 * up); b.head.rotation.z += w * e * 0.14 * Math.sin(q / 2 + 0.8); wings(b, w, e * (0.55 + 0.3 * Math.sin(q)) + 0.4 * up, 0, 0.4 * e); b.hat.position.y += w * 0.26 * Math.sin(Math.PI * fl); b.hat.rotation.x += fl >= 1 ? 0 : TAU * fl; b.tail.rotation.y += w * e * 0.4 * Math.sin(q); blaze = Math.max(blaze, w * 0.9 * bump(k, 0.28, 0.46, 0.66)); glad = Math.max(glad, w * ramp01(k, 0.66, 0.7) * (1 - ramp01(k, 0.96, 1)));
  });
  rig.clip('appear', (b, t, k, w) => { // a candle-snuffer drops out of the dark and rings on the stones. After a while it grows legs
    const fall = 1 - ramp01(k, 0, 0.2) ** 2, bo = 0.05 * Math.abs(Math.sin(Math.max(0, k - 0.2) * 30)) * Math.exp(-Math.max(0, k - 0.2) * 16) * (k > 0.2 ? 1 : 0), up = ramp01(k, 0.5, 0.62), over = bump(k, 0.56, 0.64, 0.8), s = lerp(0.05, 1, up), look = bump(k, 0.7, 0.76, 0.84) - bump(k, 0.84, 0.9, 1);
    b.trunk.scale.multiplyScalar(s); b.hat.scale.multiplyScalar(1 / s); b.trunk.position.y = lerp(-0.012, b.trunk.position.y, up) + 0.55 * fall + bo + 0.035 * over; for (const S of LR) { b['p' + S].scale.multiplyScalar(s); b['p' + S].position.x *= s; b['p' + S].position.y += 0.55 * fall + bo; b['p' + S].rotation.x += 0.5 * bump(k, 0.5, 0.56, 0.62); }
    b.hat.rotation.z += 0.6 * fall + 0.25 * Math.sin(k * 70) * Math.exp(-Math.max(0, k - 0.2) * 14) * (k > 0.2 ? 1 : 0); b.hat.rotation.x += 0.2 * (1 - up); b.head.rotation.y += 0.7 * look; tip(b, 0.35 * over, 0.02 * over); wings(b, 1, 0.8 * over, 0, 0.5 * over); own = up; puffs = Math.max(puffs, bump(k, 0.2, 0.3, 0.6)); blaze = Math.max(blaze, 0.35 * bump(k, 0.3, 0.44, 0.56));
  });
  rig.clip('sleep', (b, t, k, w) => { // on one leg, hat over his eyes, as if waiting for a late train
    const s = Math.sin(k * TAU), c = Math.sin(k * TAU - 0.9); b.trunk.position.x += w * 0.042; b.trunk.rotation.z -= w * (0.07 - 0.012 * s); b.trunk.position.y -= w * (0.02 - 0.004 * s); b.trunk.scale.x += w * 0.02 * s; b.trunk.scale.z += w * 0.02 * s; b.pR.position.y += w * 0.15; b.pR.position.z += w * 0.02; b.pR.position.x += w * 0.03; b.pR.rotation.x += w * 1.15; b.neck.position.y -= w * 0.022; b.neck.rotation.x += w * 0.1; b.head.rotation.x += w * (0.3 + 0.03 * c); b.head.rotation.y -= w * 0.2; blind(b, w * (1 - 0.04 * c)); wings(b, w, 0.02 * s, 0, 0.05); dim = Math.max(dim, w * (0.45 + 0.2 * s)); });

  const glow = halo(rig, 'flame', 0xffb84a, 0.5, 0); glow.position.y = 0.06; let fNow = 0, pNow = 0, dNow = 0, own2 = 1;
  rig.tick((t, dt, r) => {
    const b = r.bones, a = r.cur.name, still = a === 'sleep' || a === 'faint' ? 0.4 : 1, tell = r._tell * (r.telling === 'dark' ? 0.4 : 1), e = Math.min(1, dt * 14); fNow += (Math.max(blaze, 0.5 * tell) - fNow) * e; pNow += (puffs - pNow) * Math.min(1, dt * 9); dNow += (dim - dNow) * e;
    const fl = 1 + 0.1 * wave(t, 5.3) + 0.06 * wave(t, 8.9); b.flame.scale.set(0.8 + 0.35 * fNow, fNow * fl, 0.8 + 0.35 * fNow).multiplyScalar(Math.max(1e-3, Math.min(1.45, fNow * 1.3))); b.flame.rotation.z += 0.1 * wave(t, 2.7); glow.material.opacity = clamp(0.1 + 0.42 * fNow - 0.2 * dNow, 0, 0.5); glow.scale.setScalar(0.34 + 0.42 * fNow * fl);
    K.mats.glim.color.setScalar(clamp(0.78 + 0.1 * wave(t, 0.7) + 0.5 * fNow - 0.62 * dNow, 0.1, 1.3)); const sm = clamp(0.35 + 0.15 * wave(t, 0.31) + pNow, 0.02, 1.5) * (a === 'appear' ? 0.4 + own2 * 0.6 : 1); b.sm1.scale.setScalar(Math.max(0.05, sm)); K.mats.smoke.opacity = clamp(0.18 + 0.55 * pNow + 0.1 * wave(t, 0.31), 0.05, 0.8); b.sm1.rotation.z += 0.22 * wave(t, 0.43); b.sm1.rotation.y += t * 0.9 % TAU; b.sm2.rotation.z += 0.4 * wave(t, 0.43, -1); b.sm3.rotation.z += 0.6 * wave(t, 0.43, -2); own2 = own;
    b.tail.rotation.x += still * 0.04 * wave(t, 0.8); for (const s of LR) b['v' + s].rotation.x += still * 0.03 * wave(t, 0.9, sg(s)); blaze = puffs = dim = 0; own = 1;
  });
  K.lag((b) => b.trunk.rotation.x + b.head.rotation.x + (b.trunk.position.y + b.body.position.y) * 4, (b, d) => { b.hat.rotation.x += clamp(d * 0.28, -0.22, 0.22); b.hat.position.y += clamp(-d * 0.02, 0, 0.02); b.bib.rotation.x -= clamp(d * 0.4, -0.3, 0.3); b.tail.rotation.x -= clamp(d * 0.35, -0.4, 0.4); b.browL.rotation.x += clamp(d * 0.4, -0.3, 0.3); }, 130, 9);
  K.lag((b) => b.trunk.rotation.z + b.head.rotation.z, (b, d) => { b.hat.rotation.z += clamp(d * 0.4, -0.3, 0.3); }, 110, 7);
  pace(rig, { walk: 0.515, run: 1.64 }); K.finish({ ink: 2.1 }); Object.assign(K.mats.smoke, { transparent: true, depthWrite: false, opacity: 0.4 });
  rig.tick((t, dt, r) => { if (hood > 0.55) for (const S of LR) for (const e of ['eye', 'joy', 'shut', 'pain', 'brow']) r.bones[e + S].scale.setScalar(1e-4); else if (glad > 0.5) for (const S of LR) { r.bones['eye' + S].scale.setScalar(1e-4); r.bones['joy' + S].scale.setScalar(1); r.bones['shut' + S].scale.setScalar(1e-4); r.bones['pain' + S].scale.setScalar(1e-4); } glad = hood = 0; });
  return rig;
}
export const back = fade(0, C.coat2, 0.5, C.coat, 1, C.coat3), bibTone = fade(0, C.soot, 0.6, 0x282238, 1, C.soot2), cheek = fade(0, C.cream2, 0.3, C.cream, 0.8, 0xfff6e2, 1, C.cream2), tipTone = fade(0, C.cream, 1, C.cream), billTone = fade(0, 0x5a5678, 0.3, C.bill, 1, C.soot), inside = fade(0, 0xc46a24, 1, 0x4a2418);
