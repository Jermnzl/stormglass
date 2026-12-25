// Knellet (id tollkin): a shy crab-legged thing living in a drowned ship's bell. The clapper is its body; two lantern eyes shine in the dark.
import { Kit, Rig, THREE, wave, bump, ramp01, clamp, lerp, xf, lathe, ball, tube, tuft, disc2, strip2, frame, decal, crisp, fade, blush } from './drumlin.js';

export const BELL = { brass: 0xdfa53c, brass2: 0xf7cf72, bronze: 0xa9712a, verd: 0x46a792, verd2: 0x97dcc6, dark: 0x0e1e2b, dark2: 0x1d3a4a, leg: 0xcc5647, leg2: 0xf4977c, tip: 0x57213a, shell: 0xcfc0bb, barn2: 0x7d5f6a, rope: 0xc7a878, rope2: 0xecd8ab, body: 0x1b3f4c };
const C = BELL, V = (x, y, z) => new THREE.Vector3(x, y, z), TAU = Math.PI * 2;
/** Verdigris on a bell wall: tongues creeping up from the lip, runs dripping from the crown. h = bell height, R = lip radius. */
export function patina(K, bone, wall, h, R, o, seeds = [0.6, 1.9, 3.1, 4.4, 5.5], cols = [C.verd, C.verd2]) {
  const f = fade(0, cols[1], 0.45, cols[1], 0.75, cols[0], 1, cols[0]);
  seeds.forEach((a, i) => {
    const up = i % 2, w = R * (0.2 + 0.06 * ((i * 7) % 3)), l = h * (0.2 + 0.05 * ((i * 5) % 4)), cy = up ? h * 0.33 : -h * 0.31;
    const art = disc2(w, l, { seg: 16, rows: 3, cy, shape: (t) => 1 + 0.2 * Math.cos(t * 3 + i * 1.7) + 0.1 * Math.cos(t * 5 + i), clip: (v) => { v[1] = clamp(v[1], -h * 0.375, h * 0.4); if (!up && v[1] > cy) v[0] *= 0.8; } });
    K.put(bone, decal(wall, frame(a, 0, [0, h * 0.4, 0]), art, { lift: h * 0.02 }), null, { ...o, ink: false, soft: (x, y, z, al, r) => f(r) });
  });
}
/** Twelve engraved waves round a bell, eleven tall and one small. */
export function waves(K, bone, wall, y, w, h, o, col = C.bronze, hide = () => false) {
  for (let i = 0; i < 12; i++) { if (hide(i)) continue; const k = i === 11 ? 0.5 : 1, a = (i / 12) * TAU; K.put(bone, decal(wall, frame(a, 0, [0, y, 0]), strip2([[-w, -h * 0.5], [-w * 0.1, -h * 0.35 * k], [w * 0.35, h * 0.35 * k], [-w * 0.05, h * 0.62 * k], [-w * 0.3, h * 0.2 * k]], [h * 0.1, h * 0.3 * k, h * 0.34 * k, h * 0.24 * k, h * 0.06], 7), { lift: h * 0.075 }), col, { ...o, ink: false }); }
}
/** Ridged little barnacle, dusky so it never reads as an eye. */
export function barnacle(K, bone, M, r, o = {}) { K.put(bone, crisp(lathe([[r * 1.05, 0], [r * 0.8, r * 0.5], [r * 0.4, r * 0.95], [r * 0.24, r * 0.6]], 6, (v, a, j) => { if (j < 2 && Math.round(a / 1.047) % 2) { v.x *= 0.8; v.z *= 0.8; } })), (x, y, z) => (Math.hypot(x, z) < r * 0.32 ? C.barn2 : C.shell), { at: M, ...o }); }
const thighTone = fade(0, 0x9c3b3c, 0.45, C.leg, 1, C.leg2), shinTone = fade(0, C.leg2, 0.3, C.leg, 0.62, 0xa8433f, 0.76, C.tip, 1, 0x3a1630);
/** One armoured crab leg from hip h over knee k to needle toe t, jointed so it always reaches for its foot bone p<id>. r: thickness at the knee. */
export function crabLeg(K, id, h, k, t, r, sides = 6) {
  K.joint('t' + id, 'trunk', h.x, h.y, h.z); K.joint('s' + id, 't' + id, k.x, k.y, k.z); K.joint('p' + id, 'body', t.x, t.y, t.z); const out = V(t.x - h.x, 0, t.z - h.z).normalize(); K.reach('t' + id, 's' + id, 'p' + id, [out.x, 0.9, out.z]);
  K.put('t' + id, tube([h.toArray(), h.clone().lerp(k, 0.55).add(V(0, r * 0.55, 0)).toArray(), k.toArray()], [r * 0.72, r * 1.18, r * 0.86], { seg: 3, sides }), null, { soft: (x, y, z, a) => thighTone(a) });
  K.put('s' + id, tube([k.clone().add(V(0, r * 0.25, 0)).toArray(), k.clone().lerp(t, 0.42).addScaledVector(out, r * 0.75).toArray(), t.toArray()], [r * 1.02, r * 0.94, r * 0.5, r * 0.06], { seg: 4, sides, cap: 0.35 }), null, { soft: (x, y, z, a) => shinTone(a) });
}

export function build({ quality } = {}) {
  const rig = new Rig({ id: 'tollkin', height: 0.5, radius: 0.26, durs: { idle: 4, walk: 0.34, run: 0.24, energy: 1.2, faint: 1.4 } }), K = new Kit(rig, quality), n = (x) => K.n(x);
  const TILT = -0.92, LR = ['L', 'R'], sg = (s) => (s === 'L' ? 1 : -1); // the bell leans back so the mouth looks forward
  K.joint('trunk', 'body', 0, 0.17, 0); K.joint('bell', 'trunk', 0, 0.2, 0.075, TILT); K.joint('clap', 'bell', ...V(0, 0.235, 0).applyMatrix4(K.M.bell).toArray(), TILT);
  K.joint('face', 'clap', 0, 0.2, 0.055); K.joint('rope1', 'bell', ...V(0, 0.34, 0).applyMatrix4(K.M.bell).toArray()); K.joint('rope2', 'rope1', 0, 0.44, -0.27);
  // bell, modelled upright then leaned back: crisp lip, waist, shoulder and crown
  const H = 0.3, prof = [[0.208, 0], [0.2, 0.018], [0.17, 0.056], [0.15, 0.112], [0.141, 0.17], [0.13, 0.222], [0.1, 0.264], [0.05, 0.29], [0, 0.297]], o = { local: true };
  const wall = lathe(prof, n(22)); K.put('bell', wall, null, { ...o, soft: (x, y) => brassy(y) }); patina(K, 'bell', wall, H, 0.2, o, [0.5, 1.75, 2.75, 3.9, 5.2]); waves(K, 'bell', wall, 0.137, 0.036, 0.05, o);
  const loop = (y, r, w, col, seg = 20, sides = 4) => K.put('bell', tube(Array.from({ length: 8 }, (_, i) => [Math.sin((i / 8) * TAU) * r, y, Math.cos((i / 8) * TAU) * r]), w, { seg: n(seg), sides, closed: true }), col, o); loop(0.19, 0.1385, 0.009, C.brass2); loop(0.082, 0.1605, 0.0085, C.brass2); loop(0.258, 0.106, 0.007, C.brass2, 16);
  K.put('bell', lathe([[0, 0.25], [0.085, 0.235], [0.112, 0.17], [0.13, 0.09], [0.166, 0.02], [0.2, 0.001]], n(18)), null, { ...o, ink: false, soft: (x, y) => throat(y) });
  loop(0.007, 0.2, 0.0165, (x, y, z) => (Math.sin(Math.atan2(x, z) * 4 + 1) > 0.1 ? C.verd : C.brass2), 24, 5);
  // crown loop and a length of bell-rope with a whipped end
  K.put('bell', tube([[-0.05, 0.275, 0], [-0.052, 0.33, 0], [0, 0.365, 0], [0.052, 0.33, 0], [0.05, 0.275, 0]], [0.02, 0.0165, 0.0175, 0.0165, 0.02], { seg: 8, sides: 6 }), null, { ...o, soft: (x, y) => greened(y) });
  K.put('bell', lathe([[0.079, 0.281], [0.06, 0.3], [0, 0.309]], 14, (v, a, j) => { if (j < 2) { const k = 1 + 0.07 * Math.cos(a * 3 + 0.8) + 0.04 * Math.cos(a * 5); v.x *= k; v.z *= k; } }), null, { ...o, ink: false, soft: (x, y, z) => greened(0.39 - Math.hypot(x, z) * 1.5) }); // green rot round the foot of the loop
  K.put('rope1', tube([[0.03, 0.385, -0.17], [0.012, 0.432, -0.2], [-0.02, 0.452, -0.262], [-0.034, 0.4, -0.325], [-0.032, 0.32, -0.338]], 0.0175, { seg: 10, sides: 6 }), (x, y, z, a) => (Math.floor(a * 10) % 2 ? C.rope : C.rope2), { chain: ['rope1', 'rope2'] });
  K.put('rope2', ball(0.024, 0.021, 0.024, 7, 4), C.leg, { at: xf(-0.032, 0.325, -0.338) }); for (let i = 0; i < 3; i++) K.put('rope2', tuft([-0.032, 0.318, -0.338], [Math.cos(i * 2.1) * 0.55, -1, Math.sin(i * 2.1) * 0.55], 0.062, 0.0165, [0, 0, 0], { sides: 4, seg: 3 }), C.rope2);
  // barnacles sit on the bell wall
  const seat = (a, y) => { let i = 0; while (i < prof.length - 2 && prof[i + 1][1] < y) i++; const [r0, y0] = prof[i], [r1, y1] = prof[i + 1], R = lerp(r0, r1, (y - y0) / (y1 - y0)), nrm = V(Math.sin(a) * (y1 - y0), r0 - r1, Math.cos(a) * (y1 - y0)).normalize(); return new THREE.Matrix4().compose(V(Math.sin(a) * R, y, Math.cos(a) * R), new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), nrm), V(1, 1, 1)); };
  for (const [a, y, r] of [[2.3, 0.215, 0.034], [2.68, 0.225, 0.024], [2.1, 0.178, 0.022], [-1.05, 0.05, 0.031], [-1.3, 0.07, 0.022], [-1.22, 0.035, 0.018]]) barnacle(K, 'bell', seat(a, y), r, o);
  // the little crab that carries it all
  K.put('trunk', ball(0.118, 0.056, 0.112, n(12), 6, (v) => { if (v.y > 0) v.y *= 0.6; }), null, { at: xf(0, 0.125, -0.012), soft: (x, y) => under(y) });

  // clapper body: a dark teardrop hanging in the bell, lit from below by its own eyes
  const FM = xf(0, 0.205, 0.055, 0.05), body = ball(0.12, 0.109, 0.086, n(16), n(10), (v) => { v.x *= 1 + 0.6 * Math.max(0, -v.y); }), F = frame(0, -0.1), glow = { at: FM, target: body, layer: 'lamp' };
  K.put('face', body, null, { at: FM, soft: (x, y) => deep(y) });
  K.put('clap', tube([[0, 0.235, 0], [0, 0.15, 0], [0, 0.09, 0]], [0.02, 0.026, 0.05], { seg: 3, sides: 6 }), C.body, { local: true, at: xf(0, -0.235, 0), ink: false });
  K.eyes({ ...glow, bone: 'face', yaw: 0.37, pitch: 0.05, x: 0.012, y: 0.017, rx: 0.0405, ry: 0.0455, white: 0xffe39a, shade: 0xf0a546, iris: 0xffa62c, iris2: 0xffe27a, iris0: 0xb4541a, pupil: 0x14222e, pw: 0.5, ph: 0.54, iw: 0.86, ih: 0.92, lash: 0x0a1720, line: 0xffdc85, fierce: { color: C.body, y: 0.36, slope: 0.42 }, gaze: 0.12 });
  K.mouth({ ...glow, bone: 'face', look: F, y: -0.041, w: 0.024, h: 0.021, line: 0xffdc85, rim: 0x0a1720, inside: 0xffb23e, tongue: 0xfff0b4, thick: 0.18, lift: 0.004 });
  for (const s of [1, -1]) blush(K, 'face', body, frame(s * 0.74, -0.3), 0.021, 0.0135, C.leg2, 0x24525e, { at: FM });

  // six jointed legs under the rim, and two pincers with a hinge
  const legs = [];
  for (const s of [1, -1]) {
    const S = s > 0 ? 'L' : 'R';
    [[0.95, 0.25], [1.62, 0.258], [2.35, 0.24]].forEach(([a, R], i) => { const dx = Math.sin(a) * s, dz = Math.cos(a), id = S + i; crabLeg(K, id, V(dx * 0.095, 0.125, dz * 0.095), V(dx * 0.2, 0.172 + (i === 1 ? 0.012 : 0), dz * 0.195), V(dx * R, 0, dz * R), 0.0305); legs.push({ id, s, i, x: dx * R, z: dz * R, ph: (i % 2 ? 0.5 : 0) + (s > 0 ? 0 : 0.5) }); });
    const g = s > 0 ? 1.12 : 1.3, c = V(s * 0.115, 0.075, 0.172), at = (x, y, z) => [c.x + s * x * g, c.y + y * g, c.z + z * g]; // the right claw is the bigger one, and always will be
    K.joint('arm' + S, 'trunk', s * 0.085, 0.1, 0.09); K.joint('claw' + S, 'arm' + S, c.x, c.y, c.z); K.joint('nip' + S, 'claw' + S, ...at(0.005, -0.006, 0.022));
    K.put('arm' + S, tube([[s * 0.075, 0.105, 0.07], [s * 0.12, 0.088, 0.12], [c.x, c.y, c.z]], [0.018, 0.0245, 0.018], { seg: 3, sides: 6 }), null, { soft: (x, y, z, a) => thighTone(a) });
    K.put('claw' + S, ball(0.031 * g, 0.027 * g, 0.037 * g, 9, 6), null, { at: xf(...at(0, 0.004, 0.02)), soft: (x, y) => pinch(y / g) });
    K.put('claw' + S, tube([at(0.008, 0.014, 0.036), at(0.015, 0.028, 0.066), at(-0.006, 0.018, 0.094)], [0.0195 * g, 0.0165 * g, 0.002], { seg: 4, sides: 6 }), null, { soft: (x, y, z, a) => pincer(a) }); K.put('nip' + S, tube([at(-0.002, -0.01, 0.034), at(0.002, -0.02, 0.062), at(-0.01, -0.006, 0.088)], [0.0165 * g, 0.0135 * g, 0.002], { seg: 4, sides: 5 }), null, { soft: (x, y, z, a) => pincer(a + 0.12) });
  }

  rig.anchor('mouth', 'face', 0, 0, 0.12); rig.anchor('chest', 'trunk', 0, 0.04, 0.12); rig.anchor('head', 'trunk', 0, 0.32, -0.05); rig.anchor('feet', 'body', 0, 0, 0); K.floor(['bell', 'face', 'trunk', 'clawL', 'clawR', 'nipL', 'nipR', 'rope2'], 'trunk', { faint: 'body' });

  // ---- clips: the toes stay where they are put, the bell does the talking
  const each = (fn) => legs.forEach(fn), P = (b, l) => b['p' + l.id].position, snap = (b, x) => { for (const s of LR) b['nip' + s].rotation.x += x; };
  /** Draw the legs in under the bell (0..1). */
  const tuck = (b, w) => { each((l) => { P(b, l).x -= l.x * 0.62 * w; P(b, l).z -= l.z * 0.62 * w; b['t' + l.id].scale.multiplyScalar(1 - 0.42 * w); }); for (const s of LR) b['arm' + s].position.z -= 0.075 * w; };
  const peek = (b, w, d) => { b.face.position.z -= 0.05 * w * d; b.face.position.y -= 0.012 * w * d; b.bell.rotation.x += 0.2 * w * d; b.trunk.position.y -= 0.022 * w * d; };
  rig.clip('idle', (b, t, k, w) => { // looks about, loses its nerve, ducks into the bell, peeps out again
    const s = Math.sin(t * TAU / 2.4), duck = ramp01(k, 0.56, 0.6) * (1 - ramp01(k, 0.74, 0.78)), pop = bump(k, 0.75, 0.8, 0.9), c = bump(k, 0.16, 0.19, 0.23) + bump(k, 0.23, 0.26, 0.3) + bump(k, 0.84, 0.87, 0.91), look = Math.sin(k * TAU * 1.5 + 0.4) * (1 - duck);
    b.trunk.position.y += w * (0.006 * s + 0.01 * pop); b.bell.rotation.x += w * (0.03 * Math.sin(t * TAU / 2.4 - 0.6) - 0.07 * pop); b.face.rotation.y += w * 0.26 * look; b.face.rotation.z += w * 0.1 * Math.sin(k * TAU + 1); b.trunk.rotation.y += w * 0.09 * look; peek(b, w, duck); snap(b, w * 0.55 * c);
    b.armL.rotation.y += w * (0.08 * s + 0.2 * duck); b.armR.rotation.y -= w * (0.08 * s + 0.2 * duck); b.armR.rotation.x -= w * 0.2 * c;
  });
  const scuttle = (b, w, k, o2) => K.stride(w, k, legs.map((l) => ['p' + l.id, l.ph]), o2);
  rig.clip('walk', (b, t, k, w) => { const q = k * TAU; scuttle(b, w, k, { len: 0.19, lift: 0.055, duty: 0.52, pitch: 0 }); b.trunk.position.y += w * (0.004 + 0.007 * Math.cos(q * 2)); b.trunk.rotation.z += w * 0.05 * Math.sin(q); b.bell.rotation.z += w * 0.06 * Math.sin(q - 0.8); b.face.rotation.y += w * 0.12 * Math.sin(t * 2.2); });
  rig.clip('run', (b, t, k, w) => { const q = k * TAU; scuttle(b, w, k, { len: 0.25, lift: 0.075, duty: 0.38, pitch: 0 }); b.trunk.position.y += w * (0.012 + 0.012 * Math.cos(q * 2)); b.trunk.rotation.x += w * 0.1; b.trunk.rotation.z += w * 0.09 * Math.sin(q); b.bell.rotation.x -= w * 0.14; b.bell.rotation.z += w * 0.1 * Math.sin(q - 0.8); for (const s of LR) { b['arm' + s].rotation.x -= w * 0.35; b['arm' + s].rotation.y += w * sg(s) * 0.25; } });
  rig.clip('attack', (b, t, k, w) => { // crouches, leaps, and clouts with the bell's lip
    const a = ramp01(k, 0, 0.2) * (1 - ramp01(k, 0.27, 0.35)), j = bump(k, 0.27, 0.43, 0.56), d = bump(k, 0.28, 0.5, 0.96), hit = bump(k, 0.5, 0.56, 0.76), wob = Math.sin(k * 55) * bump(k, 0.53, 0.58, 0.94), back = Math.sin(clamp((k - 0.66) / 0.28) * Math.PI);
    b.trunk.position.y += w * (-0.045 * a - 0.03 * hit); b.trunk.position.z -= w * 0.05 * a; b.body.position.z += w * 0.34 * d; b.body.position.y += w * (0.17 * j + 0.03 * back); b.trunk.rotation.x += w * (-0.12 * a - 0.25 * j + 0.42 * hit); b.bell.rotation.x += w * (-0.22 * a + 0.5 * hit - 0.12 * back); b.bell.rotation.z += w * 0.12 * wob; b.body.scale.y += w * (0.06 * j - 0.1 * hit);
    each((l) => { P(b, l).x += w * l.x * (0.12 * a + 0.1 * hit - 0.18 * j); P(b, l).z += w * (l.z * (0.12 * a + 0.1 * hit) - 0.06 * j); P(b, l).y += w * 0.02 * j; }); for (const s of LR) { b['arm' + s].rotation.x += w * (0.35 * a - 0.9 * j); b['arm' + s].rotation.y += w * sg(s) * 0.45 * j; } snap(b, w * 0.6 * j);
  });
  rig.clip('energy', (b, t, k, w) => { // swings the whole bell three times and tolls; its feet never move
    const on = ramp01(k, 0.05, 0.2) * (1 - ramp01(k, 0.86, 1)), p = (k - 0.08) * TAU * 1.75, sw = Math.sin(p) * on, boom = Math.max(0, Math.abs(Math.cos(p - 0.35))) ** 8 * on * (k > 0.16 ? 1 : 0);
    b.trunk.position.y += w * (0.03 * on - 0.012 * boom); b.trunk.position.x -= w * 0.035 * sw; b.trunk.rotation.z += w * 0.12 * sw; b.bell.rotation.z += w * 0.5 * sw; b.bell.rotation.x -= w * 0.14 * on; b.clap.rotation.z -= w * 0.3 * sw; b.face.position.x += w * 0.03 * sw; b.face.rotation.z -= w * 0.4 * sw; b.bell.scale.x += w * 0.09 * boom; b.bell.scale.z += w * 0.09 * boom; b.bell.scale.y -= w * 0.06 * boom; b.face.scale.addScalar(w * 0.07 * boom);
    for (const s of LR) { b['arm' + s].rotation.x -= w * 0.85 * on; b['arm' + s].rotation.y += w * sg(s) * 0.4 * on; b['arm' + s].rotation.z += w * 0.35 * sw; } snap(b, w * 0.55 * boom);
  });
  rig.clip('hurt', (b, t, k, w) => { // knocked back, and it hides
    const r = bump(k, 0, 0.18, 1), s = Math.sin(k * 26) * (1 - k); b.body.position.z -= w * 0.08 * r; b.trunk.position.z -= w * 0.025 * r; b.bell.rotation.z += w * 0.24 * s; b.trunk.rotation.x -= w * 0.18 * r; peek(b, w, 0.75 * r); b.trunk.position.y -= w * 0.018 * r; b.face.rotation.z += w * 0.2 * s;
    each((l) => { P(b, l).x += w * l.x * 0.14 * r; if (l.i === 0) { P(b, l).y += w * 0.05 * r; P(b, l).z += w * 0.03 * r; } }); for (const z of LR) { b['arm' + z].rotation.x -= w * 0.8 * r; b['arm' + z].rotation.y -= w * sg(z) * 0.35 * r; } snap(b, w * 0.5 * r);
  });
  rig.clip('faint', (b, t, k, w) => { // the legs give out, the bell clangs down, rocks, and rolls on to its side
    const d = ramp01(k, 0.08, 0.26), f = ramp01(k, 0.36, 0.62), c = ramp01(k, 0.7, 0.95), b1 = bump(k, 0.24, 0.3, 0.4), rock = Math.sin((k - 0.62) * 30) * bump(k, 0.6, 0.66, 1), sway = Math.sin(k * 40) * bump(k, 0, 0.08, 0.2);
    each((l) => { P(b, l).x += w * l.x * (0.16 * d - 0.42 * f); P(b, l).z += w * (l.z * (0.16 * d - 0.4 * f) + 0.03 * f); P(b, l).y += w * (0.075 + 0.02 * Math.sin(l.i * 2 + k * 20) * (1 - c)) * f; }); b.trunk.position.y -= w * (0.075 * d - 0.03 * f); b.trunk.rotation.z += w * 0.08 * sway; b.bell.rotation.x += w * (0.32 * d - 0.3 * f + 0.05 * b1); b.bell.rotation.z += w * 0.14 * (sway + b1 * Math.sin(k * 60));
    b.body.rotation.z += w * (1.32 * f + 0.1 * rock); b.body.position.x += w * 0.1 * f; b.face.position.z -= w * 0.02 * f; b.face.rotation.z -= w * 0.35 * f; b.clap.rotation.z += w * 0.2 * rock; for (const s of LR) { b['arm' + s].rotation.x += w * 0.25 * d; b['arm' + s].rotation.z -= w * 0.4 * f; } K.rest = Math.max(K.rest, w * ramp01(k, 0.12, 0.3));
  });
  rig.clip('happy', (b, t, k, w) => { // a jig: bell wagging, pincers clicking over its head
    const on = ramp01(k, 0, 0.1) * (1 - ramp01(k, 0.88, 1)), q = k * TAU * 2.5, s = Math.sin(q), h = Math.abs(Math.cos(q)); b.trunk.position.y += w * (0.03 * h - 0.004) * on; b.trunk.position.x += w * 0.028 * s * on; b.trunk.rotation.z -= w * 0.12 * s * on; b.bell.rotation.z += w * 0.3 * Math.sin(q - 0.7) * on; b.bell.rotation.x -= w * 0.12 * on; b.face.position.y += w * 0.01 * on; b.face.rotation.z -= w * 0.2 * s * on;
    each((l) => { P(b, l).y += w * 0.055 * Math.max(0, l.s * s) * on * (l.i === 1 ? 1 : 0.6); }); for (const z of LR) { b['arm' + z].rotation.x -= w * (1.2 + 0.2 * Math.sin(q * 2)) * on; b['arm' + z].rotation.y += w * sg(z) * 0.55 * on; } snap(b, w * 0.7 * Math.max(0, Math.sin(q * 2 + 0.6)) * on);
  });
  rig.clip('appear', (b, t, k, w) => { // the bell drops with a clang, then the legs unfold and it peeps out
    const f = ramp01(k, 0, 0.32), q = bump(k, 0.29, 0.37, 0.54), out = ramp01(k, 0.52, 0.72), o2 = bump(k, 0.66, 0.77, 0.96), s = ramp01(k, 0, 0.15); b.body.position.y += (1 - f * f) * 0.7; b.body.scale.addScalar(-1 + s); b.body.scale.y -= 0.14 * q; b.body.scale.x += 0.08 * q; b.body.scale.z += 0.08 * q; tuck(b, 1 - out);
    b.trunk.position.y -= 0.085 * (1 - out) - 0.022 * o2; b.bell.rotation.x += 0.62 * (1 - out) - 0.08 * o2; b.bell.rotation.z += 0.16 * Math.sin(k * 55) * bump(k, 0.31, 0.38, 0.6); b.face.position.z -= 0.05 * (1 - out); b.rope1.rotation.x += 0.7 * (1 - f); if (k > 0.3) K.rest = Math.max(K.rest, 1 - out); snap(b, 0.7 * o2);
  });
  rig.clip('sleep', (b, t, k, w) => { const s = Math.sin(k * TAU); tuck(b, w); b.trunk.position.y -= w * 0.06; b.bell.rotation.x += w * (0.5 + 0.03 * s); b.face.position.z -= w * 0.03; b.face.position.y -= w * 0.012; b.face.rotation.z += w * 0.12; b.face.scale.addScalar(w * 0.03 * s); for (const z of LR) b['arm' + z].rotation.y += w * sg(z) * 0.18; K.rest = Math.max(K.rest, w); }); // pulls the bell down like a lid

  rig.tick((t, dt, r) => { const b = r.bones; b.rope1.rotation.z += 0.12 * wave(t, 0.5); b.rope2.rotation.x += 0.15 * wave(t, 0.7, 1); b.clap.rotation.z += 0.05 * wave(t, 0.42); K.mats.lamp.color.setScalar((r.cur.name === 'sleep' ? 0.8 : 0.95) + 0.05 * wave(t, 1.7) + 0.04 * wave(t, 5.3)); });
  // the clapper trails the bell like a real one
  K.lag((b) => b.bell.rotation.z + b.trunk.rotation.z, (b, d) => { b.clap.rotation.z += clamp(d * 0.4, -0.2, 0.2); b.face.rotation.z += clamp(d * 0.5, -0.3, 0.3); b.rope1.rotation.z += d * 0.9; }, 70, 6);
  K.lag((b) => b.bell.rotation.x + b.trunk.rotation.x + b.body.position.y * 4, (b, d) => { b.clap.rotation.x += clamp(d * 0.25, -0.16, 0.16); b.rope1.rotation.x += clamp(d * 0.7, -0.6, 0.6); b.rope2.rotation.x += clamp(d * 0.8, -0.7, 0.7); }, 70, 7);
  return K.finish();
}
export const brassy = fade(0, 0xc0862f, 0.06, C.brass, 0.17, 0xeab650, 0.24, C.brass, 0.3, 0xc78c33), throat = fade(0, C.verd2, 0.03, 0x3d7f83, 0.075, C.dark2, 0.16, C.dark), greened = fade(0.27, 0x2f8577, 0.33, C.verd, 0.38, C.verd2), under = fade(-0.05, 0xf0b79c, -0.02, C.leg, 0.03, 0x9c3b3c), deep = fade(-0.1, 0x2e6b74, -0.05, 0x235363, 0.0, C.body, 0.1, 0x122c38), pinch = fade(-0.025, C.leg, 0.02, C.leg2), pincer = fade(0, C.leg2, 0.55, C.leg2, 0.85, 0xffd9c0);
