// Tarryshell: a very slow tortoise with an hourglass lying across its back for a shell. The sand runs while it is thinking and stops when it has thought.
// Also home of the glass the two of them share: Aeonstead stands the same hourglass on end.
import { Kit, Rig, THREE, wave, bump, ramp01, clamp, lerp, puff, xf, lathe, ball, tube, tuft, rings, crisp, disc2, ring2, lens2, strip2, frame, decal, fade } from './drumlin.js';
import { pace, recentre } from './gait.js';
import { toonUniforms } from '../core/toon.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), TAU = Math.PI * 2, LR = ['L', 'R'], sg = (s) => (s === 'L' ? 1 : -1), S2 = (s) => (s > 0 ? 'L' : 'R');

// ---------- clear glass ----------
/** Turn one of the kit's unlit layers into clear glass: nearly nothing seen straight through, thicker toward its edges. */
export function clearGlass(m, { color = 0xe6fff8, lo = 0.08, hi = 0.6, pw = 2.2 } = {}) {
  const film = { lo: { value: lo }, hi: { value: hi }, pw: { value: pw } }; m.color.set(color); Object.assign(m, { transparent: true, depthWrite: false }); m.userData.film = film;
  m.onBeforeCompile = (s) => {
    s.uniforms.uLo = film.lo; s.uniforms.uHi = film.hi; s.uniforms.uPw = film.pw;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vFn, vFv;').replace('#include <fog_vertex>', '#include <fog_vertex>\nvFn = transformedNormal; vFv = -mvPosition.xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vFn, vFv; uniform float uLo, uHi, uPw;').replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.a = mix(uLo, uHi, pow(1.0 - abs(dot(normalize(vFn), normalize(vFv))), uPw));');
  };
  m.customProgramCacheKey = () => 'clear-glass'; return film;
}
/** The same shape seen from within: turned inside out, a hair smaller (d), so it is the far wall of the glass that shows and not the ink behind it. */
export function inside(g, d = 0.0045) {
  const o = g.clone(), ix = Array.from(o.index.array), p = o.attributes.position, n = o.attributes.normal; for (let i = 0; i < ix.length; i += 3) { const t = ix[i]; ix[i] = ix[i + 1]; ix[i + 1] = t; } o.setIndex(ix);
  for (let i = 0; i < p.count; i++) { p.setXYZ(i, p.getX(i) - n.getX(i) * d, p.getY(i) - n.getY(i) * d, p.getZ(i) - n.getZ(i) * d); n.setXYZ(i, -n.getX(i), -n.getY(i), -n.getZ(i)); } return o;
}
/** Window light on a turned shape: a long bent streak up one side of it. at(u) -> [radius, height] along the profile, a: angle round the axis, w: width in radians. */
export function glint(at, a, w, u0, u1, seg = 6, lift = 1.012) {
  const pos = [], nor = [], ix = []; for (let i = 0; i <= seg; i++) { const k = i / seg, [r, y] = at(lerp(u0, u1, k)), h = w * Math.sin(Math.PI * (0.08 + 0.84 * k)) * 0.5; for (const s of [-1, 1]) { const q = a + s * h; pos.push(Math.sin(q) * r * lift, y, Math.cos(q) * r * lift); nor.push(Math.sin(q), 0, Math.cos(q)); } if (i) { const b = i * 2; ix.push(b - 2, b - 1, b, b - 1, b + 1, b); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(ix); return g;
}

const C = { stone: 0x958cab, stone2: 0xc6bac8, stone3: 0x625c80, dark: 0x3a3350, cream: 0xf1e2c0, cream2: 0xd2b98c, kelp: 0xb9822f, knee: 0x3f978f, wood: 0x7b4b31, wood2: 0xa8693f, wood3: 0x54301f, brass: 0xe3a93a, sand: 0xf2c14e, sand2: 0xffe08a, sand3: 0xc98a30, deep: 0x2a8f94, aqua: 0x63cdc4, pale: 0xc3f7ea, nail: 0xf6ecd4, mustard: 0xe8a93c, plum: 0x9a4f78, thread: 0xf7ecd2, ink: 0x1d2c33, snail: 0xd9688a };
// half the hourglass, [radius, distance from the waist], waist to end
const HALF = [[0.03, 0], [0.036, 0.024], [0.07, 0.055], [0.118, 0.092], [0.155, 0.135], [0.17, 0.18], [0.163, 0.224], [0.138, 0.258], [0.106, 0.273], [0.0001, 0.278]];

export function build({ quality } = {}) {
  const rig = new Rig({ id: 'tarryshell', height: 0.7, radius: 0.34, durs: { idle: 5.6, walk: 0.66, run: 0.42, attack: 1.0, energy: 1.7, hurt: 0.7, faint: 1.8, happy: 1.6, appear: 1.4, sleep: 4.4 } }), K = new Kit(rig, quality), n = (x) => K.n(x);
  const AX = 0.405; // how high the axis of the glass lies
  K.joint('trunk', 'body', 0, 0.17, -0.02); K.joint('neck', 'trunk', 0, 0.2, 0.17); K.joint('head', 'neck', 0, 0.245, 0.29); K.joint('tail', 'trunk', 0, 0.16, -0.24); K.joint('glass', 'trunk', 0, AX, -0.02, 0, 0, Math.PI / 2);
  for (const s of [1, -1]) { const S = S2(s); K.joint('sand' + S, 'glass', s * 0.165, AX, -0.02); K.joint('run' + S, 'glass', 0, AX, -0.02); K.joint('f' + S, 'trunk', s * 0.15, 0.17, 0.12); K.joint('h' + S, 'trunk', s * 0.145, 0.17, -0.16); K.joint('pf' + S, 'body', s * 0.18, 0, 0.16); K.joint('ph' + S, 'body', s * 0.17, 0, -0.18); K.hose('f' + S, 'pf' + S); K.hose('h' + S, 'ph' + S); }
  K.joint('fall', 'glass', 0, AX, -0.02); K.joint('snail', 'glass', 0, AX + 0.141, -0.146); K.joint('slug', 'snail', 0, AX + 0.141, -0.146);

  // ---- body: a shallow bowl of old stone, dried kelp along the rim, with the glass lying in it
  const bowl = lathe([[0, 0.068], [0.15, 0.075], [0.232, 0.118], [0.272, 0.178], [0.262, 0.222], [0.2, 0.218], [0, 0.19]], n(16), (v, a, j) => { v.z *= 0.94; v.z -= 0.02; if (j === 3 || j === 2) { const k = Math.round((a / TAU) * n(16)) % 2; v.x *= k ? 0.965 : 1.03; v.z *= k ? 0.965 : 1.03; v.y += k ? -0.008 : 0.01; } });
  K.put('trunk', bowl, null, { soft: (x, y) => stone(y) });
  // legs like bollards, knees patched
  for (const s of [1, -1]) {
    const S = S2(s); for (const [h, p, x, z, r, zz] of [['f', 'pf', 0.18, 0.16, 0.062, 0.12], ['h', 'ph', 0.17, -0.18, 0.064, -0.16]]) {
      const leg = tube([[s * (x - 0.035), 0.19, zz], [s * (x - 0.005), 0.115, lerp(zz, z, 0.6)], [s * x, 0.02, z]], [r * 0.92, r, r * 1.1], { seg: 4, sides: n(9), cap: 0.12 }); const bend = (a, y) => { const q = clamp((0.19 - y) / 0.17 * 2 - 0.5); return [[h + S, 1 - q], [p + S, q]]; }; K.put(h + S, leg, null, { skin: bend, soft: (x2, y) => skin(y) });
      for (const q of [-0.75, 0, 0.75]) K.put(p + S, ball(0.02, 0.017, 0.012, 5, 3), C.nail, { at: xf(s * x + Math.sin(q + s * 0.15) * r * 1.02, 0.022, z + Math.cos(q + s * 0.15) * r * 1.02, 0, q), ink: false });
      if (h === 'f' || s < 0) { const M = frame(s * 0.35 + (h === 'h' ? s * 1.1 : 0), 0.1, [s * (x - 0.012), 0.105, lerp(zz, z, 0.55)]), w = 0.034, rot = s * 0.14, cr = Math.cos(rot), sr = Math.sin(rot), P = (a, b) => [a * cr - b * sr, a * sr + b * cr], col = h === 'h' ? C.knee : s > 0 ? C.mustard : C.plum, o = { ink: false, skin: bend };
        K.put(h + S, decal(leg, M, disc2(w, w, { seg: 12, rot, shape: (a) => (1 / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a)))) * 0.95 }), { lift: 0.003 }), col, o); for (const [a, b, da, db] of [[-0.5, 1, 0, 1], [0.5, 1, 0, 1], [-0.5, -1, 0, 1], [0.5, -1, 0, 1], [1, 0.4, 1, 0], [1, -0.4, 1, 0], [-1, 0.4, 1, 0], [-1, -0.4, 1, 0]]) K.put(h + S, decal(leg, M, strip2([P((a - da * 0.2) * w, (b - db * 0.2) * w), P((a + da * 0.2) * w, (b + db * 0.2) * w)], 0.0065, 1), { lift: 0.0055 }), C.thread, { ...o, layer: 'flat' }); }
    }
  }
  K.put('tail', tube([[0, 0.16, -0.22], [0, 0.135, -0.3], [0, 0.145, -0.355]], [0.045, 0.028, 0.003], { seg: 4, sides: 6 }), null, { soft: (x, y) => skin(y) });

  // ---- the glass
  const FAR = HALF.map(([r, y]) => [r < 1e-3 ? 0 : r, y]), prof = [...FAR.slice(1).reverse().map(([r, y]) => [r, -y]), ...FAR], shell = lathe(prof, n(24)), local = { local: true }, on = (u) => { const q = clamp(u) * (HALF.length - 1), i = Math.min(HALF.length - 2, q | 0); return [lerp(HALF[i][0], HALF[i + 1][0], q - i), lerp(HALF[i][1], HALF[i + 1][1], q - i)]; };
  K.put('glass', shell, null, { ...local, layer: 'glass', ink: true, soft: () => white }); K.put('glass', inside(shell), null, { ...local, layer: 'within', soft: (x, y) => dusk(Math.abs(y)) });
  for (const e of [1, -1]) for (const [a, w, u0, u1] of [[0.36, 0.44, 0.4, 0.8], [0.02, 0.15, 0.5, 0.7], [Math.PI - 0.4, 0.44, 0.42, 0.8]]) K.put('glass', glint((u) => { const [r, y] = on(u); return [r, y * e]; }, a, w, u0, u1), 0xffffff, { ...local, layer: 'flat' });
  // frame: two turned rings, four rods, brass studs
  const RS = n(18), hoop = lathe([[0.112, 0.264], [0.196, 0.258], [0.21, 0.278], [0.198, 0.302], [0.13, 0.302], [0.104, 0.286]], RS), wood = [C.wood3, C.wood3, C.wood, C.wood2, C.wood];
  for (const e of [0, Math.PI]) { const M = xf(0, 0, 0, e); K.put('glass', hoop, (x, y, z, a, t) => wood[Math.floor(t / (RS * 2))] ?? C.wood3, { ...local, at: M }); // twelve hours cut round each end, and nothing to point at them
    for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU, big = i % 3 === 0, g = new THREE.PlaneGeometry(big ? 0.02 : 0.011, big ? 0.044 : 0.026); g.rotateX(-Math.PI / 2); g.translate(0, 0.309, 0.164); g.rotateY(a); K.put('glass', g, big ? C.brass : C.cream2, { ...local, at: M, ink: false }); } }
  for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + (i * Math.PI) / 2, x = Math.sin(a) * 0.178, z = Math.cos(a) * 0.178; K.put('glass', tube([[x, -0.27, z], [x, -0.05, z], [x, 0, z], [x, 0.05, z], [x, 0.27, z]], (u) => 0.0135 + 0.011 * puff((u - 0.5) ** 2, 0.09), { seg: 6, sides: 5 }), (p, y) => (Math.abs(y) < 0.06 ? C.brass : C.wood2), local); }
  // sand: a drift in each bulb that lies level whatever the glass does, and the thread that runs between
  for (const s of [1, -1]) {
    const S = S2(s), at = xf(s * 0.165, AX, -0.02); K.put('sand' + S, ball(0.142, 0.15, 0.15, n(20), 8, (v) => { if (v.y > -0.03) v.y = -0.03 + 0.045 * puff(v.x * v.x + v.z * v.z, 0.075) + (v.y + 0.03) * 0.05; }), null, { at, layer: 'within', soft: (x, y, z) => grain(y - 0.03 * (x * 0.6 - z) / 0.15) });
    K.put('run' + S, tube([[0, AX - 0.013, -0.02], [s * 0.034, AX - 0.015, -0.02], [s * 0.06, AX - 0.028, -0.02], [s * 0.07, AX - 0.08, -0.02]], [0.0085, 0.0075, 0.0065, 0.01], { seg: 6, sides: 4 }), C.sand2, { layer: 'within' });
  }

  K.put('fall', tube([[0, 0.03, 0], [0, -0.06, 0], [0, -0.17, 0]], [0.016, 0.0085, 0.012], { seg: 3, sides: 5 }), C.sand2, { layer: 'within', at: xf(0, AX, -0.02) });

  // ---- neck and head
  K.put('neck', tube([[0, 0.17, 0.12], [0, 0.19, 0.2], [0, 0.225, 0.28]], [0.095, 0.08, 0.07], { seg: 4, sides: n(10) }), null, { chain: ['neck', 'head'], ink: false, soft: (x, y, z) => skin(0.1 + (y - 0.14) * 0.6) });
  const H = xf(0, 0.275, 0.335, 0.06), head = ball(0.134, 0.112, 0.128, n(17), n(12), (v) => { const f = clamp(v.z / 0.128); v.z += 0.034 * f * puff((v.y + 0.034) ** 2 + v.x * v.x * 0.45, 0.046); if (v.y < -0.03 && f > 0.2) v.y += 0.012 * f; if (v.y < 0) v.x *= 1 + 0.09 * clamp(-v.y / 0.07); if (v.y > 0.03) { v.x *= 1 - 0.9 * (v.y - 0.03); v.y = 0.03 + (v.y - 0.03) * 0.92; } });
  K.put('head', head, null, { at: H, soft: (x, y, z) => face(y - 0.12 * clamp(z / 0.128) * clamp((0.02 - y) * 14)) }); const hs = { at: H, ink: false };
  for (const [x, y, r] of [[0.03, 0.095, 0.011], [-0.052, 0.088, 0.014], [-0.012, 0.1, 0.008]]) K.put('head', decal(head, frame(0, 1.0), disc2(r, r * 0.8, { cx: x, cy: y - 0.09, seg: 8, rows: 1 }), { lift: 0.002 }), C.stone3, hs);
  for (const [x, l] of [[-0.02, 0.016], [0, 0.024], [0.02, 0.016]]) K.put('head', decal(head, frame(0, 0.72), strip2([[x * 0.8, -0.002], [x * 1.25, l]], [0.006, 0.004], 2), { lift: 0.0025 }), C.stone3, hs); // three marks on the brow, where a sundial will be one day
  for (const s of [1, -1]) { K.put('head', decal(head, frame(s * 0.16, -0.1), disc2(0.0055, 0.004, { seg: 6, rows: 1 }), { lift: 0.003 }), C.dark, hs); const M = frame(s * 0.98, -0.3), f = fade(0, 0xe59a86, 0.4, 0xdc9a90, 1, 0xb5a9ba); K.put('head', decal(head, M, disc2(0.027, 0.018, { seg: 12 }), { lift: 0.003 }), null, { ...hs, soft: (x, y, z, a, r) => f(r) }); }
  K.mouth({ at: H, target: head, look: frame(0, -0.34), y: 0.002, w: 0.04, h: 0.03, line: C.ink, inside: 0x6a2c3a, tongue: 0xf0948a, calm: [[-0.036, 0.006], [-0.018, -0.003], [0, 0.003], [0.018, -0.003], [0.036, 0.006]], thick: 0.11 });
  K.eyes({ at: H, target: head, yaw: 0.56, pitch: 0.05, y: 0.012, rx: 0.038, ry: 0.041, iris: 0xe08a2e, iris2: 0xffd36a, iris0: 0x7a3c1c, pw: 0.44, ph: 0.46, look: -0.03, line: C.ink, lash: C.ink, fierce: { color: 0xa79db8, y: 0.1, slope: -0.14 }, gaze: 0.06, flick: 0.04, brow: { bare: true } });
  for (const s of [1, -1]) for (const [p, d, l, r] of [[[s * 0.03, 0.066, 0.108], [s * 0.9, 0.25, 0.25], 0.062, 0.0165], [[s * 0.068, 0.076, 0.088], [s, -0.1, 0.05], 0.052, 0.0145]]) K.put('brow' + S2(s), tuft(p, d, l, r, [s * 0.1, -0.75, 0], { sides: 5, seg: 3, blunt: true }), null, { at: H, soft: (x, y, z, u) => lichen(u) });

  // the snail, who has been overtaking it for years
  K.put('slug', tube([[0.045, 0.012, 0], [0.018, 0.004, 0], [-0.038, 0.002, 0]], [0.009, 0.012, 0.003], { seg: 3, sides: 5 }), C.cream, { local: true }); K.put('slug', noseBallish(), (x, y, z, a, t) => [C.cream2, C.snail, 0xf08cb0, C.snail, C.cream2][Math.min(4, Math.floor(t / 14))], { local: true, at: xf(-0.004, 0.027, 0) }); for (const q of [0.006, -0.006]) K.put('slug', tube([[0.047, 0.016, q], [0.058, 0.038, q * 1.8]], 0.0028, { seg: 1, sides: 3 }), C.cream, { local: true, ink: false });

  rig.anchor('mouth', 'head', 0, -0.01, 0.17); rig.anchor('chest', 'glass', 0, 0, 0.1); rig.anchor('head', 'head', 0, 0.2, 0.02); rig.anchor('feet', 'body', 0, 0, 0);
  K.floor(['trunk', 'head', 'tail', 'glass'], 'trunk'); K.shoutAt = { attack: [0.4, 0.62], energy: [0.5, 0.82] };

  // ---- clips. It does everything late, and then all at once, because gravity has more patience than it has
  let flow = 0, lids = 1, brows = 0; // asked for afresh every frame: which way the sand runs (+ to its left) and how fast; how far the lids are down (1 = half-moon, 1.9 = shut); how far the brows are up
  const whirl = (r) => (r >= 1 ? 0 : TAU * r), lid = (v, w) => { lids = lerp(lids, v, w); };
  /** Legs drawn up into the bowl, head drawn in after them. */
  const tuck = (b, l, h) => { b.trunk.position.y -= 0.068 * l; for (const s of LR) { const o = sg(s); b['pf' + s].position.x -= o * 0.05 * l; b['pf' + s].position.y += 0.1 * l; b['pf' + s].position.z -= 0.07 * l; b['ph' + s].position.x -= o * 0.05 * l; b['ph' + s].position.y += 0.1 * l; b['ph' + s].position.z += 0.06 * l; } b.neck.position.z -= 0.11 * h; b.head.position.z -= 0.055 * h; b.neck.position.y += 0.012 * h; b.tail.position.z += 0.06 * l; };
  let turn = 1, was = 0;
  rig.clip('idle', (b, t, k, w) => { // has a thought. Follows it for a while. Nearly loses it, and itself. Oh yes
    const s = Math.sin(k * TAU * 2), think = ramp01(k, 0.1, 0.16) * (1 - ramp01(k, 0.62, 0.65)), nod = ramp01(k, 0.3, 0.62) * (1 - ramp01(k, 0.635, 0.66)), start = bump(k, 0.63, 0.67, 0.84), yes = bump(k, 0.8, 0.85, 0.94); if (k < was - 0.5) turn = -turn; was = k;
    b.trunk.scale.y += w * 0.018 * s; b.trunk.position.y += w * 0.003 * s; b.neck.rotation.x += w * (-0.1 * think * (1 - nod) + 0.24 * nod - 0.2 * start + 0.12 * yes); b.head.rotation.x += w * (-0.14 * think * (1 - nod) + 0.2 * nod - 0.12 * start + 0.14 * yes); b.head.rotation.y += w * (0.3 * turn * think * (1 - nod) + 0.1 * Math.sin(t * 0.5)); b.head.rotation.z += w * (0.16 * turn * think * (1 - nod) + 0.12 * nod * Math.sin(k * 40)); b.neck.position.y += w * 0.016 * start; b.trunk.position.y += w * 0.012 * start; b.glass.position.y += w * 0.012 * bump(k, 0.64, 0.69, 0.76);
    flow += w * turn * think; lid(lerp(1, 1.86, nod) - 0.62 * start - 0.15 * think * (1 - nod), w); brows += w * (0.8 * start + 0.4 * think * (1 - nod) - 0.5 * nod); b.tail.rotation.y += w * 0.2 * Math.sin(k * TAU);
  });
  const gait = [['phL', 0], ['pfL', 0.27], ['phR', 0.5], ['pfR', 0.77]];
  rig.clip('walk', (b, t, k, w) => { // one foot, and then, all being well, another
    const q = k * TAU; K.stride(w, k, gait, { len: 0.152, lift: 0.036, duty: 0.66, pitch: 0.45, toe: 0.06, heel: 0.05 }); b.trunk.rotation.z += w * 0.075 * Math.sin(q + 0.5); b.trunk.rotation.y += w * 0.07 * Math.sin(q + 1.0); b.trunk.position.y += w * (-0.004 + 0.006 * Math.cos(q * 2 - 0.6)); b.neck.position.z += w * 0.014 * Math.sin(q * 2 + 0.6); b.neck.rotation.x += w * (-0.05 + 0.06 * Math.sin(q * 2)); b.head.rotation.z -= w * 0.05 * Math.sin(q + 0.3); b.head.rotation.x += w * 0.05 * Math.sin(q * 2 - 0.5); b.glass.position.y += w * 0.006 * Math.max(0, Math.sin(q * 2 - 1.2)); b.tail.rotation.y -= w * 0.3 * Math.sin(q); flow += w * 0.5 * Math.sin(q - 0.4); lid(0.92 + 0.08 * Math.sin(q), w);
  });
  rig.clip('run', (b, t, k, w) => { // late for something, possibly something last year
    const q = k * TAU; K.stride(w, k, [['phL', 0], ['pfR', 0.06], ['phR', 0.5], ['pfL', 0.56]], { len: 0.212, lift: 0.062, duty: 0.46, pitch: 0.7, toe: 0.06, heel: 0.05 }); b.trunk.rotation.z += w * 0.13 * Math.sin(q + 0.4); b.trunk.rotation.x += w * 0.06; b.trunk.position.y += w * (0.006 + 0.014 * Math.cos(q * 2 - 0.8)); b.neck.position.z += w * 0.035; b.neck.rotation.x += w * (-0.12 + 0.07 * Math.sin(q * 2)); b.head.rotation.z -= w * 0.1 * Math.sin(q + 0.2); b.glass.position.y += w * 0.016 * Math.max(0, Math.sin(q * 2 - 1)); b.glass.rotation.z += w * 0.05 * Math.sin(q * 2); b.tail.rotation.x -= w * 0.4; flow += w * Math.sin(q); lid(0.35, w); brows += w * 0.9;
  });
  rig.clip('attack', (b, t, k, w) => { // gets up on its back legs with enormous effort, and lets go
    const up = ramp01(k, 0.02, 0.32) * (1 - ramp01(k, 0.42, 0.5)), wob = Math.sin(k * 60) * bump(k, 0.2, 0.36, 0.44), fall = ramp01(k, 0.42, 0.5) * (1 - ramp01(k, 0.68, 0.98)), hit = bump(k, 0.49, 0.53, 0.64), b2 = bump(k, 0.56, 0.63, 0.72);
    b.trunk.rotation.x += w * (-0.82 * up + 0.2 * fall - 0.14 * b2); b.trunk.position.y += w * (0.075 * up - 0.055 * hit + 0.03 * b2); b.trunk.position.z -= w * 0.09 * up; b.trunk.rotation.z += w * 0.07 * wob; b.body.position.z += w * 0.42 * fall; b.body.scale.y -= w * 0.1 * hit; b.body.scale.x += w * 0.06 * hit; b.neck.rotation.x += w * (0.3 * up - 0.18 * fall + 0.2 * hit); b.head.rotation.x += w * (0.3 * up - 0.05 * fall); b.neck.position.z += w * 0.03 * fall;
    b.glass.position.y += w * (0.05 * b2 - 0.012 * hit); b.glass.rotation.z += w * 0.12 * Math.sin(k * 50) * b2; for (const s of LR) { const o = sg(s); b['pf' + s].position.y += w * (0.2 * up + 0.03 * bump(k, 0.4, 0.45, 0.5)); b['pf' + s].position.z += w * (-0.02 * up + 0.05 * hit); b['pf' + s].position.x += w * o * (0.02 * up + 0.05 * hit); b['pf' + s].rotation.x += w * (0.5 * up + 0.25 * wob * o); b['ph' + s].position.z += w * 0.03 * up; b['ph' + s].position.x += w * o * 0.02 * up; } lid(0.9 - 0.55 * up + 0.3 * hit, w); brows += w * (0.6 * up - 0.8 * fall); flow += w * wob;
  });
  rig.clip('energy', (b, t, k, w) => { // the glass gets up by itself, stands on end while the sand comes down, turns over, and lies down again
    const in1 = ramp01(k, 0, 0.14) * (1 - ramp01(k, 0.44, 0.52)), up = ramp01(k, 0.1, 0.28) * (1 - ramp01(k, 0.82, 0.95)), r = (0.25 * ramp01(k, 0.12, 0.3) + 0.5 * ramp01(k, 0.48, 0.6) + 0.25 * ramp01(k, 0.78, 0.93)), pop = bump(k, 0.46, 0.55, 0.8), drop = bump(k, 0.92, 0.95, 1), sh = Math.sin(k * 130);
    tuck(b, w * 0.55 * in1, w * 0.75 * in1); b.glass.position.y += w * (0.24 * up + 0.05 * pop); b.glass.rotation.z -= w * whirl(r); b.glass.position.x += w * 0.004 * sh * bump(k, 0.3, 0.46, 0.5); b.trunk.position.y -= w * (0.02 * pop + 0.03 * drop); b.neck.rotation.x += w * (0.12 * in1 - 0.26 * pop); b.head.rotation.x += w * (0.1 * in1 - 0.1 * pop); b.neck.position.z += w * 0.035 * pop; b.neck.position.y += w * 0.012 * pop; b.body.scale.y -= w * 0.05 * drop;
    for (const s of LR) { b['pf' + s].position.x += w * sg(s) * 0.025 * pop; b['pf' + s].position.z += w * 0.02 * pop; } flow += w * (k < 0.5 ? 2.2 * ramp01(k, 0.26, 0.34) : -2.2 * ramp01(k, 0.58, 0.62) * (1 - ramp01(k, 0.76, 0.82))); lid(1.3 * in1 + 0.1, w); brows += w * (pop - 0.6 * in1);
  });
  rig.clip('hurt', (b, t, k, w) => { const r = bump(k, 0, 0.12, 0.95), s = Math.sin(k * 24) * (1 - k); tuck(b, w * 0.85 * r, w * r); b.body.position.z -= w * 0.1 * r; b.trunk.rotation.z += w * 0.16 * s; b.trunk.rotation.x -= w * 0.12 * r; b.head.rotation.z += w * 0.12 * s; b.glass.rotation.z += w * 0.16 * Math.sin(k * 34) * (1 - k); b.glass.position.y += w * 0.03 * bump(k, 0.02, 0.12, 0.3); flow += w * 1.6 * s; brows += w * 0.7 * r; });
  rig.clip('faint', (b, t, k, w) => { // a leg at a time, then the chin; the last of the sand runs out and there is no more
    const l = (i) => ramp01(k, 0.1 + i * 0.09, 0.22 + i * 0.09), all = [0, 1, 2, 3].map(l), low = (all[0] + all[1] + all[2] + all[3]) / 4, chin = ramp01(k, 0.48, 0.6), b1 = bump(k, 0.6, 0.65, 0.76), sway = Math.sin(k * 26) * bump(k, 0, 0.1, 0.3), tip = ramp01(k, 0.56, 0.72); [['pfL', 1, 1], ['phR', -1, -1], ['pfR', -1, 1], ['phL', 1, -1]].forEach(([f, o, z], i) => { b[f].position.x += w * o * 0.085 * all[i]; b[f].position.z += w * z * 0.05 * all[i]; b[f].rotation.y += w * o * 0.6 * z * all[i]; b[f].rotation.z += w * o * 0.0 * all[i]; });
    b.trunk.position.y -= w * 0.075 * low; b.trunk.rotation.z += w * (0.07 * sway + 0.08 * (all[0] - all[2]) + 0.03 * tip); b.trunk.rotation.x += w * (0.07 * (all[0] - all[1]) + 0.02 * chin); b.neck.rotation.x += w * (0.38 * chin - 0.1 * b1); b.head.rotation.x += w * (-0.1 * chin); b.head.rotation.z += w * (0.1 * sway + 0.22 * chin); b.glass.rotation.z += w * (0.09 * tip + 0.05 * Math.sin(k * 40) * b1); b.glass.position.y += w * 0.012 * b1; flow -= w * 1.5 * ramp01(k, 0.4, 0.55) * (1 - ramp01(k, 0.86, 0.95)); K.rest = Math.max(K.rest, w * chin); b.tail.rotation.x += w * 0.3 * low; brows += w * (0.5 * sway - 0.4 * chin);
  });
  rig.clip('happy', (b, t, k, w) => { // sets the glass spinning, and is as surprised as anybody
    const on = ramp01(k, 0, 0.1) * (1 - ramp01(k, 0.88, 1)), q = k * TAU * 2.5, s = Math.sin(q); b.glass.rotation.z += w * (2 * ramp01(k, 0.08, 0.8) % 1 >= 0 ? whirl(ramp01(k, 0.1, 0.46)) + whirl(ramp01(k, 0.42, 0.84)) : 0); b.glass.position.y += w * (0.12 * bump(k, 0.06, 0.4, 0.86)); b.trunk.rotation.z += w * 0.09 * s * on; b.trunk.position.y += w * 0.012 * Math.abs(s) * on; b.neck.rotation.x -= w * 0.2 * on; b.head.rotation.z += w * 0.24 * Math.sin(q - 0.5) * on; b.head.rotation.x -= w * 0.06 * on; b.tail.rotation.y += w * 0.8 * Math.sin(q * 3) * on; for (const [f, o] of [['pfL', 0], ['pfR', Math.PI]]) { const u = Math.max(0, Math.sin(q + o)) * on; b[f].position.y += w * 0.05 * u; b[f].position.z += w * 0.02 * u; b[f].rotation.x -= w * 0.4 * u; } flow += w * 1.4 * Math.sin(q); brows += w * 0.8 * on;
  });
  rig.clip('appear', (b, t, k, w) => { // the glass first; then, one at a time, everybody else
    const f = ramp01(k, 0, 0.26), s = ramp01(k, 0, 0.12), bo = bump(k, 0.25, 0.32, 0.4), leg = ramp01(k, 0.42, 0.56), hd = ramp01(k, 0.58, 0.68), ov = bump(k, 0.6, 0.7, 0.86), up = bump(k, 0.44, 0.56, 0.7); b.body.scale.addScalar(-1 + s); b.body.position.y += 0.7 * (1 - f * f) + 0.05 * bo; tuck(b, 1 - leg, 1.25 * (1 - hd)); b.head.scale.addScalar(-0.4 * (1 - hd)); b.trunk.position.y += 0.02 * up; b.body.scale.y += -0.1 * bump(k, 0.24, 0.28, 0.36) + 0.05 * up; b.glass.rotation.z += whirl(ramp01(k, 0, 0.3)); b.glass.position.y += 0.05 * bo; b.neck.position.z += 0.04 * ov; b.neck.rotation.x -= 0.2 * ov; b.head.rotation.z += 0.3 * bump(k, 0.72, 0.8, 0.92) ; flow += 1.6 * Math.sin(k * 30) * (1 - ramp01(k, 0.4, 0.6)); lid(0.4 + 0.6 * ramp01(k, 0.78, 1), 1); brows += ov;
  });
  rig.clip('sleep', (b, t, k, w) => { // everything in but the nose. The sand goes over with one breath and back with the next
    const s = Math.sin(k * TAU), c = Math.cos(k * TAU); K.rest = Math.max(K.rest, w); tuck(b, w * 0.8, w * 0.42); b.neck.rotation.x += w * (0.3 + 0.02 * s); b.head.rotation.x += w * (0.02 - 0.02 * s); b.head.rotation.z += w * 0.1; b.trunk.scale.y += w * 0.03 * s; b.glass.rotation.z += w * 0.075 * c; b.glass.position.y += w * 0.006 * s; flow += w * 0.55 * s; b.tail.rotation.y += w * 0.6;
  });

  recentre(K, -0.06); K.finish({ ink: 2.2 }); clearGlass(K.mats.glass); pace(rig, { walk: 0.35, run: 1.1 }, 2.6);
  let fill = 0.5, run = 0, slosh = 0, dsl = 0, old = null, lidNow = 1, crawl = 0.1, way = 1, facing = 0;
  rig.tick((t, dt, r) => { // the sand lies level, runs when it is told to, and heaps up where it falls
    const b = r.bones, th = b.glass.rotation.z + b.trunk.rotation.z + b.body.rotation.z, h = Math.min(dt, 0.05); run += (flow - run) * Math.min(1, dt * 10); fill = clamp(fill + run * dt * 0.16, 0.14, 0.86); if (Math.abs(flow) < 0.02) fill += (0.5 - fill) * dt * 0.05;
    let d = old === null ? 0 : th - old; d -= Math.round(d / TAU) * TAU; old = th; dsl += (-slosh * 120 - dsl * 7) * h + clamp(d, -0.3, 0.3) * 5; slosh = clamp(slosh + dsl * h, -0.5, 0.5); const up = Math.abs(Math.cos(th)), dx = -Math.sin(th), dy = -Math.cos(th);
    for (const [S, o, lv] of [['L', 1, fill], ['R', -1, 1 - fill]]) { const q = b['sand' + S], s = 0.42 + 0.62 * Math.sqrt(lv), top = -o * Math.cos(th) > 0 ? up : 0, bot = up - top, off = 0.15 * (1 - s) - 0.045 * bot + 0.03 * top; q.rotation.set(0, 0, -th + slosh * (1 - 0.6 * up)); q.position.x += dx * off; q.position.y += dy * off; q.scale.set(s * (1 - 0.45 * top - 0.16 * bot), s * (1 - 0.12 * top), s * (1 - 0.45 * top - 0.16 * bot)); }
    const f = clamp((Math.abs(run) - 0.12) * 5), jit = 0.9 + 0.2 * Math.sin(t * 47); for (const [S, o] of [['L', 1], ['R', -1]]) { const on = f * (run * o > 0 ? 1 : 0) * clamp(1 - up * 3); b['run' + S].scale.set(on > 0.02 ? 1 : 1e-4, on > 0.02 ? 1 : 1e-4, Math.max(1e-4, on * jit)); b['run' + S].rotation.z += -(th - Math.PI / 2) * 0.6; } const F = f * clamp(up * 3 - 1.6); b.fall.rotation.set(0, 0, -th); b.fall.scale.set(Math.max(1e-4, F * jit), F > 0.02 ? 1 : 1e-4, Math.max(1e-4, F * jit));
    const e = Math.min(1, dt * 16); lidNow += (lids - lidNow) * e; for (const n2 of LR) { const open = b['eye' + n2].scale.x > 0.5, bl = b['eye' + n2].scale.y; if (open) { const d = lerp(1.7, clamp(lidNow, 0.1, 1.7), clamp((bl - 0.08) / 0.92)), gone = d > 1.5; b['eye' + n2].scale.setScalar(gone ? 1e-4 : 1); b['lid' + n2].scale.set(gone ? 1e-4 : 1, gone ? 1e-4 : Math.max(0.05, d), gone ? 1e-4 : 1); b['lid' + n2].translateZ(0.016 * Math.max(0, d - 1)); if (gone) b['shut' + n2].scale.setScalar(1); } b['brow' + n2].position.y += 0.02 * brows; b['brow' + n2].rotation.z += sg(n2) * -0.12 * Math.max(0, brows); }
    crawl += way * dt * 0.011; if (Math.abs(crawl) > 0.2) way = -Math.sign(crawl); b.snail.position.y -= crawl; facing += ((way > 0 ? 0 : Math.PI) - facing) * Math.min(1, dt * 1.6); b.slug.rotation.y += facing; b.slug.scale.x += 0.12 * wave(t, 0.9); // in no hurry either, but in less of a no hurry
    K.mats.within.color.setScalar(1 - 0.42 * clamp(toonUniforms.uMoon.value.w)); flow = 0; lids = 1; brows = 0;
  });
  K.lag((b) => b.trunk.position.y * 5 + b.body.position.y * 3 + b.trunk.rotation.x, (b, d) => { b.tail.rotation.x += d * 0.6; b.head.rotation.x -= clamp(d * 0.25, -0.2, 0.2); }, 70, 7);
  return rig;
}
const noseBallish = () => { const g = ball(0.022, 0.016, 0.022, 7, 4); g.rotateX(Math.PI / 2); return g; }, white = new THREE.Color(1, 1, 1), lichen = fade(0, 0x7a4420, 0.5, C.kelp, 1, 0xeac46a), stone = fade(0.07, C.cream2, 0.115, C.cream, 0.14, C.stone3, 0.18, C.stone, 0.215, C.kelp, 0.23, 0xd9a94e), skin = fade(0, C.stone3, 0.06, C.stone, 0.18, C.stone2), face = fade(-0.1, 0xece0d2, -0.05, C.stone2, 0.0, 0xada2ba, 0.06, C.stone, 0.11, 0x7a7196), dusk = fade(0, C.deep, 0.1, C.deep, 0.18, C.aqua, 0.274, C.pale), grain = fade(-0.15, C.sand3, -0.06, C.sand, 0.0, C.sand2, 0.03, 0xfff0b8);
