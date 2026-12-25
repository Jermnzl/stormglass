// Gullrag: a seabird sewn from drowned sails. Button eyes that do not match, a sailmaker's needle for a beak, wings pegged out like washing.
import { Kit, Rig, THREE, wave, bump, ramp01, clamp, lerp, puff, xf, lathe, ball, noseBall, tube, tuft, sheet, block, disc2, strip2, frame, decal, crisp, fade } from './drumlin.js';

const C = { sail: 0xfaf1da, sail2: 0xd9c6a0, sail3: 0xb59f86, stripe: 0xc24a3a, gloom: 0x4a3568, gloom2: 0x7d5cab, rope: 0xc4955a, rope2: 0xecd09a, thread: 0xd12f3a, steel: 0xa9bccb, steel2: 0xf3f8fb, peg: 0xe0ae6c, ink: 0x2a2038, btn: 0x4a3470, brass: 0xe0a63c, patch: 0x3f7f8c };
const TAU = Math.PI * 2, LR = ['L', 'R'], sg = (s) => (s === 'L' ? 1 : -1);

export function build({ quality } = {}) {
  const rig = new Rig({ id: 'gullrag', height: 0.7, radius: 0.4, durs: { idle: 1.5, walk: 0.9, run: 0.46, sleep: 3.4, faint: 1.5 } }), K = new Kit(rig, quality), n = (x) => K.n(x);
  K.joint('trunk', 'body', 0, 0.36, -0.02); K.joint('head', 'trunk', 0, 0.465, 0.05); K.joint('hood', 'head', 0, 0.6, -0.02); K.joint('jaw', 'head', 0, 0.49, 0.13); K.joint('thr1', 'head', 0, 0.515, 0.19); K.joint('thr2', 'thr1', 0, 0.4, 0.2);
  K.joint('tail1', 'trunk', 0, 0.31, -0.13); K.joint('tail2', 'tail1', 0, 0.29, -0.26);
  for (const s of [1, -1]) { const S = s > 0 ? 'L' : 'R'; K.joint('w1' + S, 'trunk', s * 0.075, 0.43, -0.01); K.joint('w2' + S, 'w1' + S, s * 0.25, 0.485, 0.0); K.joint('w3' + S, 'w2' + S, s * 0.42, 0.475, -0.02); K.joint('hem' + S, 'w2' + S, s * 0.26, 0.41, -0.1); K.joint('foot' + S, 'trunk', s * 0.04, 0.255, 0.0); K.joint('toe' + S, 'foot' + S, s * 0.045, 0.15, 0.015); }

  // body: a stuffed sail bundle, gathered at the neck, bellied at the front, going to dusk underneath
  const TM = xf(0, 0.355, -0.03, -0.62), sack = noseBall(0.098, 0.104, 0.166, n(16), n(11), (v) => { const b = clamp(-v.z / 0.166), f = clamp((v.z - 0.02) / 0.14); v.x *= 1 - 0.5 * b * b; v.y = v.y * (1 - 0.45 * b * b) + 0.02 * b; v.x *= 1 - 0.2 * f; v.y -= 0.012 * puff((v.z - 0.02) ** 2, 0.06); v.x *= 1 + 0.035 * Math.cos(Math.atan2(v.x, v.y) * 5); });
  K.put('trunk', sack, null, { at: TM, soft: (x, y, z) => canvas(y * 3.4 + 0.62 + z * 0.9) }); const ts = { at: TM, ink: false }, flat = { layer: 'flat' };
  const patch = (bone, tgt, M, w, h, rot, col, o, st = C.ink) => { // sewn patch: cloth square plus running stitches round its edge
    const cr = Math.cos(rot), sr = Math.sin(rot), P = (x, y) => [x * cr - y * sr, x * sr + y * cr];
    K.put(bone, decal(tgt, M, disc2(w, h, { seg: 16, rot, shape: (a) => (1 / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a)))) * 0.95 }), { lift: 0.0028 }), col, o);
    for (const [x, y, dx, dy] of [[-0.5, 1, 0, 1], [0.05, 1, 0, 1], [0.55, 1, 0, 1], [-0.5, -1, 0, 1], [0.05, -1, 0, 1], [0.55, -1, 0, 1], [1, 0.45, 1, 0], [1, -0.35, 1, 0], [-1, 0.45, 1, 0], [-1, -0.35, 1, 0]]) K.put(bone, decal(tgt, M, strip2([P((x - dx * 0.16) * w, (y - dy * 0.16) * h), P((x + dx * 0.16) * w, (y + dy * 0.16) * h)], 0.0062, 1), { lift: 0.005 }), st, { ...o, ...flat });
  };
  /** A mended seam: dark tear with bright cross-stitches along it. */
  const seam = (bone, tgt, M, x0, y0, y1, k, o, w = 0.016, col = C.gloom, th = C.thread) => { K.put(bone, decal(tgt, M, strip2([[x0, y1], [x0 + 0.008, lerp(y1, y0, 0.35)], [x0 - 0.006, lerp(y1, y0, 0.7)], [x0 + 0.004, y0]], [0.002, w, w * 0.9, 0.002], 6), { lift: 0.0024 }), col, o); for (let i = 0; i < k; i++) { const y = lerp(y0, y1, (i + 0.7) / (k + 0.4)); K.put(bone, decal(tgt, M, strip2([[x0 - 0.019, y - 0.005], [x0 + 0.019, y + 0.005]], 0.0062, 1), { lift: 0.0046 }), th, { ...o, ...flat }); } };
  patch('trunk', sack, frame(-0.62, -0.75, [0, 0, 0.02]), 0.037, 0.035, 0.12, C.stripe, ts, C.rope2); seam('trunk', sack, frame(0.3, -0.7, [0, 0, 0.02]), 0.004, -0.06, 0.055, 4, ts);
  seam('trunk', sack, frame(Math.PI, 1.05, [0, 0, 0]), 0, -0.075, 0.07, 5, ts); patch('trunk', sack, frame(Math.PI - 0.95, 0.72, [0, 0, 0]), 0.03, 0.033, -0.16, C.patch, ts, C.rope2); // the view from behind: spine seam and a blue patch
  // rope collar with a sailor's knot
  const ring = (y, r, w, z, rx) => K.put('trunk', tube(Array.from({ length: 7 }, (_, i) => [Math.sin((i / 7) * TAU) * r, 0, Math.cos((i / 7) * TAU) * r]), w, { seg: n(14), sides: 5, closed: true }), (x, a, b) => (Math.floor(Math.atan2(x, b) * 2.23 + 20) % 2 ? C.rope : C.rope2), { at: xf(0, y, z, rx) });
  ring(0.448, 0.071, 0.0175, 0.03, 0.35); K.put('trunk', ball(0.024, 0.021, 0.019, 7, 5), C.rope2, { at: xf(0.02, 0.43, 0.094) });
  for (const [x, l] of [[-0.35, 0.08], [0.4, 0.1]]) K.put('trunk', tuft([0.02, 0.43, 0.1], [x, -1, 0.5], l, 0.0135, [0, -0.2, -0.05], { sides: 4, seg: 3 }), C.rope);

  // head: a hooded sack with a flopped, folded peak like a gull's crest
  const H = xf(0, 0.55, 0.055, 0.06, 0, 0, 1.14), head = ball(0.105, 0.092, 0.096, n(16), n(11), (v) => { if (v.y < -0.03) { v.x *= 0.9; v.z *= 0.92; } v.x *= 1 + 0.03 * Math.cos(v.y * 60); });
  K.put('head', head, null, { at: H, soft: (x, y) => canvas(0.8 + y * 4) }); const hs = { at: H, ink: false };
  const cowl = ball(0.113, 0.101, 0.101, n(12), 7, (v) => { if (v.y < 0) v.y *= 0.4; if (v.z > 0) v.z *= 0.45; }), HM = xf(0, 0.562, 0.024, -0.15, 0, 0, 1.14); K.put('hood', cowl, null, { at: HM, soft: (x, y) => cowlTone(y) });
  seam('hood', cowl, frame(Math.PI, 0.42), 0, -0.02, 0.085, 3, { at: HM, ink: false }, 0.013, C.gloom, C.rope2);
  for (const [x, y, z, dx, dy, dz, l, r] of [[0, 0.65, 0.0, 0.1, 0.85, -0.65, 0.19, 0.05], [0.05, 0.63, -0.03, 0.45, 0.5, -0.9, 0.145, 0.041], [-0.05, 0.632, -0.025, -0.5, 0.6, -0.8, 0.13, 0.039]]) K.put('hood', tuft([x, y, z], [dx, dy, dz], l, r, [0, -0.6, -0.1], { sides: 5, seg: 5, flat: 0.45 }), null, { soft: (a, b, c, q) => crest(q) });
  K.put('head', decal(head, frame(0, 0.75), strip2([[0, -0.05], [0.004, 0], [0, 0.05]], 0.0052, 4), { lift: 0.002 }), C.ink, { ...hs, ...flat }); // crown seam
  for (const y of [-0.036, -0.012, 0.012, 0.036]) K.put('head', decal(head, frame(0, 0.75), strip2([[-0.014, y - 0.003], [0.014, y + 0.003]], 0.0052, 1), { lift: 0.003 }), C.ink, { ...hs, ...flat });

  // mismatched buttons for eyes, cross-stitched on with bright thread; the stitched brows do the acting
  K.eyes({ at: H, target: head, yaw: 0.6, pitch: 0.06, y: 0.006, rx: 0.037, ry: 0.039, open: false, line: C.ink, brow: { bare: true }, stare: 'R' });
  const button = (b, r, col, rimc, th) => {
    const face = xf(0, 0, 0.001, Math.PI / 2), o = { local: true }, dark = fade(0, 0x150f20);
    K.put(b, lathe([[r * 0.98, -0.006], [r, 0.009], [r * 0.86, 0.0145], [r * 0.7, 0.009], [0, 0.009]], n(16)), null, { ...o, at: face, soft: (x, y, z) => (Math.hypot(x, z) > r * 0.76 ? rimc(0.5 - z / r / 2) : col(0.5 - z / r / 2)) });
    const dot = (x, y, q, c, z = 0.0115) => { const g = new THREE.CircleGeometry(q, 7); g.translate(x, y, z); K.put(b, g, c, { ...o, ...flat }); };
    for (const [x, y] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) dot(x * r * 0.27, y * r * 0.27, r * 0.15, 0x150f20);
    for (const q of [0.785, -0.785]) { const g = new THREE.PlaneGeometry(r * 0.8, r * 0.15); g.rotateZ(q); g.translate(0, 0, q > 0 ? 0.0135 : 0.0145); K.put(b, g, th, { ...o, ...flat }); }
    dot(r * 0.42, r * 0.54, r * 0.19, 0xffffff, 0.0158); dot(-r * 0.5, -r * 0.5, r * 0.1, 0xffffff, 0.0158);
  };
  button('eyeL', 0.0455, fade(0, 0x35234f, 1, C.gloom2), fade(0, C.gloom2, 1, 0xb795e0), 0x7ff0dc); button('eyeR', 0.0345, fade(0, 0xb8792a, 1, C.brass), fade(0, C.brass, 1, 0xffe08c), C.thread);
  for (const [s, t, y] of [[1, 0.32, 0.064], [-1, -0.1, 0.053]]) K.put('brow' + (s > 0 ? 'L' : 'R'), decal(head, frame(s * 0.6, 0.06), strip2([[-0.038, y - 0.005 + t * 0.014], [0, y + 0.005], [0.038, y - 0.005 - t * 0.014]], [0.005, 0.0115, 0.005], 5), { lift: 0.004, side: s }), C.ink, { ...hs, ...flat });

  // needle beak with its eye threaded in red
  K.put('jaw', tube([[0, 0.527, 0.125], [0, 0.522, 0.2], [0, 0.5, 0.3], [0, 0.468, 0.385]], [0.021, 0.0245, 0.0148, 0.0008], { seg: 8, sides: 7, sx: 0.82 }), null, { soft: (x, y, z) => needle(clamp((y - 0.502 + (z - 0.12) * 0.13) / 0.045)) });
  for (const s of [1, -1]) { const g = new THREE.CircleGeometry(1, 8); g.scale(0.022, 0.0078, 1); g.rotateY((s * Math.PI) / 2); g.rotateX(0.1); g.translate(s * 0.0214, 0.5225, 0.183); K.put('jaw', g, C.ink, flat); }
  K.put('thr1', tube([[0.024, 0.523, 0.18], [0.045, 0.49, 0.19], [0.04, 0.43, 0.2], [0.065, 0.385, 0.185], [0.05, 0.32, 0.19]], 0.0056, { seg: 11, sides: 4 }), C.thread, { chain: ['thr1', 'thr2'] }); K.put('thr1', tube([[-0.024, 0.523, 0.18], [0, 0.551, 0.183], [0.024, 0.523, 0.18]], 0.0056, { seg: 5, sides: 4 }), C.thread);

  // wings: rope spar, striped canvas pegged along it, sagging between the pegs, ragged hem gone the colour of dusk
  const pegs = [0.02, 0.2, 0.42, 0.64, 0.86, 1.0], sag = (u) => { for (let i = 1; i < pegs.length; i++) if (u <= pegs[i]) return Math.sin(((u - pegs[i - 1]) / (pegs[i] - pegs[i - 1])) * Math.PI); return 0; };
  for (const s of [1, -1]) {
    const S = s > 0 ? 'L' : 'R', ws = ['w1' + S, 'w2' + S, 'w3' + S];
    const spar = (u) => [s * (0.05 + 0.5 * u), 0.425 + 0.085 * Math.sin(Math.min(1, u * 1.25) * 2.2) - 0.035 * u, 0.005 - 0.055 * u * u];
    const nu = 14, notch = [0, 0.03, 0.07, -0.02, 0.03, 0.085, 0.0, 0.05, -0.02, 0.06, 0.01, 0.09, 0.02, 0.1, 0.05];
    const cloth = sheet((u, v) => { const p = spar(u * 0.97), i = Math.round(u * nu), g = sag(u), L = (0.262 - 0.1 * u * u) - (v > 0.99 ? notch[i] * (s > 0 ? 1 : 0.8) : 0); return [p[0] + s * 0.02 * v * u, p[1] - 0.006 - 0.012 * g * (1 - v) - v * L * 0.62 - 0.01 * Math.sin(u * 15) * v, p[2] - v * L * 0.78 + 0.026 * g * Math.sin(v * 2.6) - 0.012]; }, nu, 4, 0.005);
    K.put('w1' + S, cloth, (x, y, z, a) => { const c = Math.floor(a * nu); return c === 2 || c === 7 || c === 8 || c === 12 ? C.stripe : C.sail; }, {
      skin: (x, y, z, u, v) => { const q = u * 2.6, i = Math.min(2, q | 0), f = i < 2 ? clamp((q - i - 0.35) / 0.65) : 0, h = v * v * 0.75 * Math.sin(clamp(u * 1.1) * Math.PI); return [[ws[i], (1 - f) * (1 - h)], [ws[Math.min(2, i + 1)], f * (1 - h)], ['hem' + S, h]]; },
      soft: (x, y, z, u, v, c) => { c.multiplyScalar(1 - 0.16 * (1 - sag(u)) * (1 - v)); return v > 0.5 ? c.lerp(dusk(u), clamp((v - 0.5) * 2) ** 1.3 * 0.96) : c; },
    });
    K.put('w1' + S, tube([0, 0.2, 0.45, 0.72, 1.03].map(spar), [0.0145, 0.0145, 0.0145, 0.0125, 0.0115], { seg: 12, sides: 5 }), (x, y, z, a) => (Math.floor(a * 12) % 2 ? C.rope : C.rope2), { chain: ws });
    const end = spar(1.04); K.put('w3' + S, ball(0.021, 0.021, 0.021, 6, 4), C.rope2, { at: xf(...end) }); K.put('w3' + S, tuft(end, [s * 0.7, -0.7, -0.2], 0.056, 0.013, [0, 0, 0], { sides: 4, seg: 2 }), C.rope);
    for (const [u, b] of [[0.2, 0], [0.42, 1], [0.64, 1], [0.86, 2]]) { const p = spar(u); K.put(ws[b], block(0.021, 0.07, 0.028, 0.004), C.peg, { at: xf(p[0], p[1] + 0.002, p[2], -0.35, 0, s * (0.1 - 0.4 * u)) }); }
    // knotted twine feet
    K.put('foot' + S, tube([[s * 0.038, 0.27, 0.0], [s * 0.048, 0.2, 0.012], [s * 0.044, 0.14, 0.01], [s * 0.048, 0.085, 0.022]], 0.0108, { seg: 6, sides: 5 }), (x, y, z, a) => (Math.floor(a * 6) % 2 ? C.rope : C.rope2), { chain: ['foot' + S, 'toe' + S] }); K.put('toe' + S, ball(0.0195, 0.0175, 0.0195, 6, 4), C.rope2, { at: xf(s * 0.048, 0.084, 0.022) });
    for (const q of [-0.7, 0, 0.7]) K.put('toe' + S, tuft([s * 0.048, 0.08, 0.026], [q, -0.65, 0.8], 0.05, 0.0108, [0, 0, 0], { sides: 4, seg: 2 }), C.rope);
  }
  // tail: three torn strips, two dusk-ended, one red
  for (const [x, l, c, w] of [[0, 0.25, C.sail, 0.055], [0.055, 0.2, C.sail2, 0.047], [-0.055, 0.215, C.stripe, 0.047]]) K.put('tail1', sheet((u, v) => [x * (1 + u * 1.3) + (v - 0.5) * w * (1 - 0.25 * u) * (u > 0.95 ? (v > 0.5 ? 1.3 : 0.2) : 1), 0.315 - 0.05 * u + 0.012 * Math.sin(u * 6 + x * 40), -0.1 - u * l - (u > 0.95 ? v * 0.035 : 0)], 4, 2, 0.005), c, { chain: ['tail1', 'tail2'], soft: (a, y, z, u, v, k) => k.lerp(dusk(1), clamp(u - 0.45) * 1.1) });

  rig.anchor('mouth', 'jaw', 0, -0.02, 0.25); rig.anchor('chest', 'trunk', 0, 0, 0.13); rig.anchor('head', 'head', 0, 0.22, 0); rig.anchor('feet', 'body', 0, 0, 0);
  K.floor(['trunk', 'head', 'jaw', 'thr2', 'w1L', 'w1R', 'w2L', 'w2R', 'w3L', 'w3R', 'hemL', 'hemR', 'toeL', 'toeR', 'footL', 'footR', 'tail1', 'tail2'], 'body');

  // ---- clips: washing in the wind that happens to be a bird
  /** Flap with the wave running out along the wing, so tip and hem arrive late like a shaken sheet. */
  const flap = (b, w, q, amp, mid = 0) => { for (const s of LR) { const o = sg(s), down = Math.sin(q); b['w1' + s].rotation.z += w * o * (mid + amp * down); b['w2' + s].rotation.z += w * o * amp * 0.75 * Math.sin(q - 0.85); b['w3' + s].rotation.z += w * o * amp * 0.95 * Math.sin(q - 1.7); b['w1' + s].rotation.x += w * amp * 0.25 * Math.cos(q); b['hem' + s].rotation.x += w * amp * 1.0 * Math.sin(q - 1.4); } };
  /** Wrap both wings round the front like a blanket (fold 0..1). */
  const wrap = (b, f) => { for (const s of LR) { const o = sg(s); b['w1' + s].rotation.y -= o * 0.75 * f; b['w1' + s].rotation.z -= o * 0.95 * f; b['w2' + s].rotation.y -= o * 1.25 * f; b['w2' + s].rotation.z -= o * 0.2 * f; b['w3' + s].rotation.y -= o * 1.2 * f; } };
  /** A full turn that is over when it is over: nothing left to unwind when the next clip fades in. */
  const whirl = (r) => (r >= 1 ? 0 : TAU * r);
  /** Quick bird glances: holds a pose, then snaps to the next. */
  const peer = (t, rate, seed) => { const g = t * rate + seed, i = Math.floor(g), h = (q) => { const f = Math.sin(q * 91.7 + seed * 7) * 4375.85; return (f - Math.floor(f)) * 2 - 1; }; return lerp(h(i - 1), h(i), ramp01(g - i, 0, 0.14)); };
  rig.clip('idle', (b, t, k, w) => { const q = k * TAU; flap(b, w, q, 0.36, 0.06); b.body.position.y += w * (0.034 - 0.03 * Math.sin(q - 0.3)); b.trunk.rotation.x += w * 0.06 * Math.sin(q - 0.6); b.trunk.rotation.z += w * 0.06 * Math.sin(t * 0.9); b.body.position.x += w * 0.012 * Math.sin(t * 0.9 + 0.8); b.head.rotation.y += w * 0.4 * peer(t, 0.85, 1); b.head.rotation.z += w * 0.3 * peer(t, 0.6, 3); b.head.rotation.x += w * 0.14 * peer(t, 0.7, 5); for (const s of LR) b['foot' + s].rotation.x += w * 0.12 * Math.sin(q - 1.6); });
  rig.clip('walk', (b, t, k, w) => { const q = k * TAU; flap(b, w, q, 0.52, 0.08); b.body.position.y += w * (0.055 - 0.042 * Math.sin(q - 0.3)); b.trunk.rotation.x += w * (0.24 + 0.07 * Math.sin(q)); b.trunk.rotation.z += w * 0.07 * Math.sin(t * 2.1); b.head.rotation.x -= w * 0.18; b.head.rotation.y += w * 0.25 * peer(t, 0.9, 2); for (const s of LR) b['foot' + s].rotation.x += w * (0.5 + 0.12 * Math.sin(q - 1.2)); });
  rig.clip('run', (b, t, k, w) => { const q = k * TAU; flap(b, w, q, 0.64, 0.04); b.body.position.y += w * (0.1 - 0.045 * Math.sin(q - 0.3)); b.trunk.rotation.x += w * (0.62 + 0.05 * Math.sin(q - 0.4)); b.head.rotation.x -= w * (0.5 + 0.06 * Math.sin(q - 0.4)); b.body.rotation.z += w * 0.12 * Math.sin(t * 2.6); for (const s of LR) { b['foot' + s].rotation.x += w * 0.95; b['w1' + s].rotation.y += w * sg(s) * 0.25; } b.tail1.rotation.x -= w * 0.25; });
  rig.clip('attack', (b, t, k, w) => { // rears back with both sheets spread, then darts like a thrown needle
    const a = ramp01(k, 0, 0.22) * (1 - ramp01(k, 0.29, 0.38)), d = bump(k, 0.3, 0.47, 0.96), st = bump(k, 0.31, 0.45, 0.64), rec = bump(k, 0.56, 0.7, 0.98), jab = bump(k, 0.44, 0.49, 0.6); b.body.position.z += w * (-0.13 * a + 0.48 * d); b.body.position.y += w * (0.13 * a - 0.06 * st + 0.05 * rec); b.trunk.rotation.x += w * (-0.55 * a + 0.95 * st - 0.2 * rec); b.head.rotation.x += w * (0.2 * a - 0.75 * st + 0.1 * rec); b.head.position.z += w * (-0.015 * a + 0.05 * st + 0.03 * jab); b.body.scale.z += w * 0.12 * bump(k, 0.31, 0.4, 0.5);
    for (const s of LR) { const o = sg(s); b['w1' + s].rotation.z += w * o * (0.8 * a - 0.35 * st + 0.42 * rec); b['w2' + s].rotation.z += w * o * (0.42 * a + 0.2 * rec); b['w3' + s].rotation.z += w * o * 0.2 * a; b['w1' + s].rotation.y += w * o * (-0.2 * a + 1.05 * st); b['w3' + s].rotation.y += w * o * 0.4 * st; b['foot' + s].rotation.x += w * (-0.4 * a + 1.1 * st); } b.tail1.rotation.x -= w * 0.3 * st;
  });
  rig.clip('energy', (b, t, k, w) => { // wraps up tight, spins, then snaps open like a sail catching wind
    const f = ramp01(k, 0.02, 0.24) * (1 - ramp01(k, 0.4, 0.47)), o2 = ramp01(k, 0.41, 0.48) * (1 - ramp01(k, 0.8, 1)), sh = Math.sin(k * 80) * o2, crack = bump(k, 0.41, 0.48, 0.62); wrap(b, w * f); b.body.rotation.y += whirl(ramp01(k, 0.1, 0.47)); b.body.position.y += w * (0.05 * f + 0.1 * o2 + 0.03 * crack); b.trunk.rotation.x += w * (0.2 * f - 0.38 * o2); b.head.rotation.x += w * (0.25 * f + 0.2 * o2);
    for (const s of LR) { const o = sg(s); b['w1' + s].rotation.z += w * o * (0.5 * o2 + 0.14 * crack + 0.04 * sh); b['w2' + s].rotation.z += w * o * (0.28 * o2 + 0.1 * crack + 0.06 * sh); b['w3' + s].rotation.z += w * o * (0.2 * o2 - 0.25 * crack - 0.1 * sh); b['hem' + s].rotation.x += w * (0.75 * o2 + 0.2 * sh); b['w1' + s].rotation.y -= w * o * 0.35 * o2; b['foot' + s].rotation.x -= w * 0.5 * o2; } b.body.scale.y += w * (-0.06 * f + 0.1 * crack); b.body.scale.x += w * (-0.05 * f);
  });
  rig.clip('hurt', (b, t, k, w) => { // crumples like a dropped shirt, one button spinning on its thread
    const r = bump(k, 0, 0.18, 1), s = Math.sin(k * 26) * (1 - k); b.body.position.z -= w * 0.13 * r; b.body.position.y -= w * 0.025 * r; b.trunk.rotation.x -= w * 0.4 * r; b.trunk.rotation.z += w * 0.24 * s; b.head.rotation.z -= w * 0.42 * s; b.head.rotation.x += w * 0.2 * r; for (const z of LR) { b['w1' + z].rotation.z -= w * sg(z) * 0.5 * r; b['w1' + z].rotation.y -= w * sg(z) * 0.55 * r; b['w2' + z].rotation.y -= w * sg(z) * 0.4 * r; b['foot' + z].rotation.x -= w * 0.8 * r; } });
  rig.clip('faint', (b, t, k, w) => { // drifts down side to side, then lies in a heap
    const f = ramp01(k, 0.06, 0.62), sw = Math.sin(k * 15) * (1 - ramp01(k, 0.48, 0.7)), c = ramp01(k, 0.48, 0.76), puffed = bump(k, 0.62, 0.7, 0.84); b.body.position.y += w * (0.05 * bump(k, 0, 0.1, 0.3) - 0.17 * f); b.body.position.x += w * 0.12 * sw * f; b.body.rotation.z += w * 0.42 * sw * f; b.body.scale.y -= w * (0.36 * c - 0.05 * puffed); b.body.scale.x += w * 0.1 * c; b.trunk.rotation.x += w * 0.35 * c; b.head.rotation.x -= w * 0.3 * c; b.head.rotation.y += w * 0.7 * c; b.head.rotation.z += w * 0.45 * c; b.head.position.y -= w * 0.05 * c; K.rest = Math.max(K.rest, w * c);
    for (const z of LR) { const o = sg(z); b['w1' + z].rotation.z += w * o * (0.55 * f * (1 - c) - 0.3 * c); b['w2' + z].rotation.z -= w * o * 0.16 * c; b['w3' + z].rotation.z += w * o * 0.3 * c; b['foot' + z].rotation.x -= w * 1.5 * ramp01(k, 0.2, 0.55); b['foot' + z].scale.y -= w * 0.5 * c; b['hem' + z].rotation.x += w * (0.5 * c + 0.4 * puffed); }
  });
  rig.clip('happy', (b, t, k, w) => { const on = ramp01(k, 0, 0.08) * (1 - ramp01(k, 0.85, 1)), q = k * TAU * 4; flap(b, w * on, q, 0.55, 0.3); b.body.position.y += w * (0.11 + 0.04 * Math.sin(q)) * on; b.body.rotation.y += whirl(ramp01(k, 0.15, 0.7)); b.trunk.rotation.z += w * 0.24 * Math.sin(k * TAU * 2) * on; b.head.rotation.z += w * 0.34 * Math.sin(k * TAU * 2 + 0.7) * on; b.head.rotation.x -= w * 0.15 * on; for (const s of LR) b['foot' + s].rotation.x += w * 0.7 * Math.sin(q + sg(s)) * on; });
  rig.clip('appear', (b, t, k, w) => { const s = ramp01(k, 0, 0.28), o = ramp01(k, 0.38, 0.5), sn = bump(k, 0.42, 0.55, 0.8); wrap(b, 1.05 * (1 - o)); b.body.scale.addScalar(-1 + s); b.body.scale.y += 0.12 * sn; b.body.rotation.y += (1 - ramp01(k, 0, 0.5)) * 7; b.body.position.y += 0.16 * (1 - ramp01(k, 0.1, 0.5)) + 0.08 * sn; b.trunk.rotation.x -= 0.3 * sn; for (const z of LR) { b['w1' + z].rotation.z += sg(z) * 0.6 * sn; b['w3' + z].rotation.z -= sg(z) * 0.25 * bump(k, 0.4, 0.47, 0.6); b['hem' + z].rotation.x += 0.8 * sn; } });
  rig.clip('sleep', (b, t, k, w) => { // folds itself away on the ground, wings for a blanket
    const s = Math.sin(k * TAU); wrap(b, w * (0.92 + 0.03 * s)); K.rest = Math.max(K.rest, w); b.body.position.y -= w * 0.12; b.trunk.scale.x += w * 0.03 * s; b.trunk.scale.z += w * 0.03 * s; b.trunk.rotation.x += w * 0.05; b.head.rotation.x += w * (0.42 + 0.03 * s); b.head.rotation.z += w * 0.16; b.head.position.y -= w * 0.03; for (const z of LR) { b['w1' + z].rotation.z += w * sg(z) * 0.4; b['hem' + z].rotation.x += w * 0.45; b['foot' + z].rotation.x -= w * 1.5; b['foot' + z].position.y -= w * 0.01; b['foot' + z].scale.y -= w * 0.3; } b.tail1.rotation.x += w * 0.25; });

  let spin = 0; // the brass button hangs by a thread
  rig.tick((t, dt, r) => {
    const b = r.bones, a = r.cur.name, still = a === 'faint' || a === 'sleep', q = still ? 0.25 : 1; for (const s of LR) { const p = s === 'L' ? 0 : 0.8; b['hem' + s].rotation.x += q * (0.13 * wave(t, 1.3, p) + 0.06 * wave(t, 3.1, p)); b['w3' + s].rotation.x += q * 0.09 * wave(t, 1.1, p + 1); b['toe' + s].rotation.x += q * 0.18 * wave(t, 0.8, p); b['foot' + s].rotation.z += q * 0.08 * wave(t, 0.6, p); }
    b.tail1.rotation.x += q * 0.12 * wave(t, 0.9); b.tail2.rotation.x += q * 0.28 * wave(t, 0.9, -1.2); b.hood.rotation.x += q * 0.03 * wave(t, 0.7); b.thr1.rotation.z += q * 0.12 * wave(t, 0.7); b.thr2.rotation.z += q * 0.25 * wave(t, 0.7, -1);
    if (a === 'hurt' && r.cur.t < 0.05) spin = 26; else if (a === 'idle' && spin < 0.4 && (t * 0.13) % 1 < 0.004) spin = 9; spin *= Math.exp(-dt * 2.2); r._btn = (r._btn || 0) + spin * dt; if (spin < 0.6) r._btn = lerp(r._btn, Math.round(r._btn / (TAU / 4)) * (TAU / 4), Math.min(1, dt * 6)); b.eyeR.rotation.z += r._btn;
  });
  K.lag((b) => b.trunk.rotation.x + b.head.rotation.x + b.body.position.y * 3 + b.body.position.z * 2, (b, d) => { b.thr1.rotation.x -= d * 0.8; b.thr2.rotation.x -= d * 0.7; b.hood.rotation.x += clamp(d * 0.3, -0.2, 0.2); for (const s of LR) { b['foot' + s].rotation.x += d * 0.4; b['toe' + s].rotation.x += d * 0.6; } b.tail1.rotation.x += d * 0.4; b.tail2.rotation.x += d * 0.5; }, 60, 6);
  return K.finish();
}
const canvas = fade(0, 0x9a86a8, 0.22, C.sail3, 0.45, C.sail2, 0.75, C.sail, 1, 0xfffaf0), cowlTone = fade(-0.04, C.sail3, 0.02, C.sail2, 0.1, 0xeddcb8), crest = fade(0, C.sail2, 0.5, 0xeddcb8, 0.68, C.stripe, 1, 0xa8352c), needle = fade(0, 0x7d93a6, 0.45, C.steel, 1, C.steel2), dusk = fade(0, C.gloom2, 0.6, 0x5f468a, 1, C.gloom);
