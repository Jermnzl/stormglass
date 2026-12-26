// Sluicetoad: a broad old toad that has kept the same mouthful of river back for sixty years. The mouth is an iron sluice gate, the wheel on its back
// works it, and the little red float on the gauge shows how cross it is. When the float is at the top somebody has to turn it down.
// Also home of the running water that the fen's omens share.
import { Kit, Rig, THREE, wave, bump, ramp01, clamp, lerp, xf, lathe, ball, tube, tuft, slab, block, crisp, disc2, strip2, frame, decal, fade, sheet } from './drumlin.js';
import { pace, recentre } from './gait.js';
import { settle } from './sulkie.js';
import { toonUniforms } from '../core/toon.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), TAU = Math.PI * 2, LR = ['L', 'R'], sg = (s) => (s === 'L' ? 1 : -1), S2 = (s) => (s > 0 ? 'L' : 'R');
/** Water on the move: white threads run down and forward along an unlit part of the kit, each at its own pace. fine: threads to the metre. Returns the uniforms; call flow.tick(dt) once a frame. */
export function running(mat, { fine = 26, speed = 1.3 } = {}) {
  const u = { uRun: { value: 0 } }; mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vRest;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvRest = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vRest; uniform float uRun;').replace('#include <opaque_fragment>', `
      float wA = vRest.x * ${fine.toFixed(1)} + sin((vRest.z - vRest.y) * 6.0 + uRun * 2.0) * 0.4, wI = floor(wA), wH = fract(sin(wI * 91.7) * 437.58), wE = abs(fract(wA) - 0.5) * 2.0;
      float wS = fract((vRest.y - vRest.z * 0.7) * (1.6 + 0.8 * wH) + uRun * (1.0 + 0.7 * wH) + wH * 7.0), wK = smoothstep(0.42, 0.5, wS) * (1.0 - smoothstep(0.86, 0.98, wS)) * step(wE, 0.62 * smoothstep(0.42, 0.75, wS) + 0.1);
      outgoingLight = mix(outgoingLight, vec3(0.94, 1.0, 0.98) * max(max(diffuse.r, diffuse.g), 0.5), wK * 0.9);
      #include <opaque_fragment>`);
  };
  mat.customProgramCacheKey = () => 'running-' + fine; u.tick = (dt) => { u.uRun.value = (u.uRun.value + dt * speed) % 1000; mat.color.setScalar(1 - 0.36 * clamp(toonUniforms.uMoon.value.w)); }; return u;
}

const C = { top: 0x1f4a4c, side: 0x3b7f74, pale: 0x7fb39a, belly: 0xf0dfae, belly2: 0xc9ad74, lip: 0x9c5a4a, wart: 0xd07a3a, wart2: 0xefad55, iron: 0x44566a, iron2: 0x73899c, iron3: 0x2a3746, rust: 0xa8502e, red: 0xc23a2c, red2: 0xe8604a, brass: 0xe0a63a, white: 0xf6efdc, moss: 0x7f9a3a, moss2: 0xb4c653, reed: 0x8fa04a, bulrush: 0x6b3a22, deep: 0x0c2a33, tongue: 0xd9758a, water: 0x8fe0e6, water2: 0x3f9fc0, ink: 0x14232b };

export function build({ quality } = {}) {
  const rig = new Rig({ id: 'sluicetoad', height: 1.4, radius: 0.86, durs: { idle: 5.6, walk: 1.05, run: 0.66, attack: 1.15, energy: 1.7, hurt: 0.7, faint: 1.9, happy: 1.6, appear: 1.4, sleep: 4 } }), K = new Kit(rig, quality), n = (x) => K.n(x);
  K.joint('trunk', 'body', 0, 0.42, -0.14); K.joint('head', 'trunk', 0, 0.46, 0.02); K.joint('jaw', 'head', 0, 0.24, 0.3); K.joint('throat', 'head', 0, 0.27, 0.36); K.joint('gate', 'head', 0, 0.24, 0.6); K.joint('float', 'head', 0.345, 0.3, 0.69); K.joint('wheel', 'trunk', 0, 1.14, -0.24, 0.5);
  K.joint('drip', 'jaw', 0, 0.235, 0.66); K.joint('jet', 'head', 0, 0.3, 0.6); K.joint('reed1', 'trunk', -0.26, 0.9, -0.36); K.joint('reed2', 'reed1', -0.29, 1.12, -0.38);
  for (const s of [1, -1]) {
    const S = S2(s); K.joint('eb' + S, 'head', s * 0.45, 0.91, 0.3); K.joint('cheek' + S, 'head', s * 0.5, 0.4, 0.34);
    K.joint('fu' + S, 'trunk', s * 0.5, 0.45, 0.22); K.joint('fl' + S, 'fu' + S, s * 0.76, 0.33, 0.1); K.joint('pf' + S, 'body', s * 0.67, 0.07, 0.4); K.reach('fu' + S, 'fl' + S, 'pf' + S, [s * 0.9, 0.2, -0.5]);
    K.joint('hu' + S, 'trunk', s * 0.44, 0.4, -0.38); K.joint('hl' + S, 'hu' + S, s * 0.86, 0.5, -0.06); K.joint('ph' + S, 'body', s * 0.72, 0.07, -0.42); K.reach('hu' + S, 'hl' + S, 'ph' + S, [s * 0.7, 0.35, 0.8]);
  }

  // ---- the toad: one wide sack of a body, flat underneath, whose front end is the head
  const MID = [0, 0.5, -0.06], shape = (v) => { // v on an ellipsoid round MID
    const back = clamp(-v.z / 0.64), low = clamp(-v.y / 0.3); v.x *= 1 + 0.1 * low; if (v.y > 0) v.y *= 1 - 0.3 * back; if (v.z > 0.4) v.z = 0.4 + (v.z - 0.4) * 0.5; v.y = Math.max(v.y, -0.4 + 0.05 * clamp(v.z / 0.6)); if (v.z > 0 && v.y > -0.05) v.x *= 1 - 0.12 * clamp(v.z / 0.6); return v;
  }, on = (az, el, l = 0) => { const d = V(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)), p = shape(V(d.x * 0.68, d.y * 0.45, d.z * 0.64)); return p.addScaledVector(V(d.x / 0.68, d.y / 0.45, d.z / 0.64).normalize(), l).add(V(...MID)); };
  const nod = (x, y, z) => { const k = clamp((z + 0.12) / 0.42), q = k * k * (3 - 2 * k); return [['head', q], ['trunk', 1 - q]]; };
  const sack = ball(0.68, 0.45, 0.64, n(18), n(11), shape); sack.translate(...MID); K.put('trunk', sack, null, { skin: nod, soft: (x, y, z) => hide(y + 0.05 * Math.sin(x * 9 + z * 5)) });
  // blotches with a pale edge, and the warts that go with them: two long glands behind the eyes, then rows down the back
  const top = frame(0, Math.PI / 2), blot = (x, z, r, q) => { for (const [k, col, l] of [[1, C.top, 0.006], [0.8, C.side, 0.011]]) K.put('trunk', decal(sack, top, disc2(r * k, r * k * 0.8, { seg: n(11), rows: 1, cx: x, cy: -z, rot: q, shape: (a) => 1 + 0.16 * Math.sin(a * 3 + q * 5) }), { lift: l }), col === C.side ? 0x4d9684 : 0x143a3d, { ink: false, skin: nod }); };
  for (const [x, z, r, q] of [[0.36, -0.02, 0.13, 0.4], [-0.38, -0.06, 0.12, 1.4], [0.24, -0.34, 0.13, 2.2], [-0.2, -0.46, 0.1, 0.9], [0.48, -0.3, 0.09, 3], [-0.47, -0.3, 0.1, 2.4]]) blot(x, z, r, q);
  const wart = (az, el, r, col = C.wart, h = 0.62) => { const p = on(az, el), e = on(az, el, 0.1).sub(p).normalize(), M = new THREE.Matrix4().compose(p, new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), e), V(1, 1, 1)); K.put('trunk', ball(r, r * h, r, 6, 3), null, { ink: r > 0.05, at: M, skin: () => nod(p.x, p.y, p.z), soft: (x, y) => (y > r * h * 0.35 ? lump.set(col).lerp(pale, 0.45) : lump.set(col)) }); };
  for (const s of [1, -1]) { for (const [az, el, r] of [[2.1, 0.62, 0.055], [2.55, 0.5, 0.062], [1.75, 0.35, 0.046], [2.75, 0.18, 0.054], [1.5, 0.05, 0.04], [2.2, 0.1, 0.05], [2.9, -0.15, 0.042]]) wart(s * (az + (s > 0 ? 0 : 0.12)), el, r); const g = tube([on(s * 1.05, 0.66, -0.02).toArray(), on(s * 1.4, 0.7, 0.0).toArray(), on(s * 1.8, 0.66, -0.02).toArray()], [0.05, 0.085, 0.05], { seg: 5, sides: 7, sy: 0.75 }); K.put('trunk', g, null, { skin: nod, soft: (x, y) => gland(y) }); }

  // face: two eyes like harbour lamps with the lids half down
  for (const s of [1, -1]) {
    const S = S2(s), E = xf(s * 0.45, 0.91, 0.3, 0, 0, 0), globe = ball(0.165, 0.165, 0.17, n(11), n(7), (v) => { if (v.y > 0.05) v.y *= 0.96; }); K.put('eb' + S, globe, null, { at: E, soft: (x, y) => lidTone(y) });
    const set = K.eyes({ bone: 'eb' + S, at: E, target: globe, yaw: 0.42, pitch: 0.04, y: -0.012, rx: 0.106, ry: 0.104, sides: [s], tilt: -0.06, iris: 0xe08a1e, iris2: 0xffe07a, iris0: 0x8a3f12, pupil: 0x1a1510, pw: 0.62, ph: 0.26, iw: 0.9, ih: 0.95, white: 0xfff0c0, lid: [0.3, 0.02], fierce: { color: C.top, y: 0.12, slope: 0.36 }, line: C.ink, flick: 0, gaze: 0.12, lift: 0.004 }); set.seed = 0;
    K.put('eb' + S, tube([[-s * 0.13, 0.03, 0.115], [-s * 0.05, 0.085, 0.145], [s * 0.06, 0.09, 0.14], [s * 0.15, 0.03, 0.08]], [0.02, 0.032, 0.034, 0.016], { seg: 5, sides: 6 }), C.top, { at: E }); // a roll of lid
    // jowls, and the ends of the mouth going down into them
    K.put('cheek' + S, ball(0.17, 0.17, 0.2, n(9), 6), null, { at: xf(s * 0.45, 0.38, 0.32), ink: true, soft: (x, y) => jowl(y) });
    K.put('head', tube([[s * 0.3, 0.845, 0.49], [s * 0.41, 0.77, 0.5], [s * 0.435, 0.55, 0.5], [s * 0.5, 0.4, 0.47], [s * 0.61, 0.28, 0.36], [s * 0.65, 0.22, 0.24]], [0.03, 0.055, 0.06, 0.062, 0.045, 0.012], { seg: 7, sides: 6 }), null, { soft: (x, y) => lipTone(y) }); K.put('jaw', tube([[0, 0.12, 0.5], [s * 0.3, 0.125, 0.49], [s * 0.45, 0.2, 0.45], [s * 0.57, 0.24, 0.37]], [0.06, 0.06, 0.055, 0.03], { seg: 4, sides: 6 }), null, { soft: (x, y) => gullet(y - 0.2) });
  }
  K.put('throat', ball(0.42, 0.19, 0.27, n(11), n(6), (v) => { v.y = Math.max(v.y, -0.17); }), null, { at: xf(0, 0.24, 0.32), soft: (x, y, z) => gullet(y) });
  for (const [x, y] of [[-0.13, 0.98], [0.13, 0.98]]) K.put('head', ball(0.022, 0.012, 0.012, 6, 4), C.ink, { at: xf(x * 0.8, y - 0.13, 0.5), ink: false });

  // ---- the ironwork
  const iron = (bone, g, at, col = C.iron, o) => K.put(bone, g, col, { at, ...o }), bolt = (bone, x, y, z, r = 0.017, col = C.iron2) => K.put(bone, stud(r), col, { at: xf(x, y, z), ink: false }), flat = (w, h) => new THREE.PlaneGeometry(w, h);
  for (const s of [1, -1]) { K.put('head', block(0.115, 0.7, 0.17, 0.014), null, { at: xf(s * 0.345, 0.475, 0.595), soft: (x, y) => plate(y) }); for (const y of [0.19, 0.76]) for (const d of [-0.03, 0.03]) bolt('head', s * 0.345 + d, y, 0.683); }
  K.put('head', slab([[-0.42, -0.06], [0.42, -0.06], [0.39, 0.045], [0.2, 0.07], [-0.2, 0.07], [-0.39, 0.045]], 0.16, 0.014), null, { at: xf(0, 0.79, 0.6), soft: (x, y) => beam(y) }); for (const x of [-0.22, -0.11, 0.11, 0.22]) bolt('head', x, 0.79, 0.695);
  K.put('jaw', slab([[-0.44, -0.06], [0.44, -0.06], [0.46, 0.035], [-0.46, 0.035]], 0.2, 0.016), null, { at: xf(0, 0.175, 0.605), soft: (x, y) => sill(y) }); for (const x of [-0.37, -0.2, 0, 0.2, 0.37]) bolt('jaw', x, 0.155, 0.722, 0.016, C.wart);
  // what is behind the gate: the dark, a held-back river, and a tongue keeping out of its way
  K.put('head', block(0.6, 0.5, 0.02, 0.002), null, { at: xf(0, 0.47, 0.535), layer: 'dark', soft: (x, y) => gulf(y) }); K.put('jaw', ball(0.17, 0.06, 0.05, 10, 6), C.tongue, { at: xf(0, 0.235, 0.555), ink: false });
  // the gate itself, its iron teeth, and the toothed bar that hauls it up between the eyes
  K.put('gate', new THREE.BoxGeometry(0.575, 0.36, 0.036, 1, 3), null, { at: xf(0, 0.55, 0.6), soft: (x, y) => leaf(y) }); for (const y of [0.42, 0.56, 0.695]) iron('gate', new THREE.BoxGeometry(0.575, 0.034, 0.03), xf(0, y, 0.63), C.iron2); for (const x of [-0.19, 0.19]) { iron('gate', new THREE.BoxGeometry(0.036, 0.35, 0.03), xf(x, 0.55, 0.625), C.iron2); for (const y of [0.42, 0.56]) bolt('gate', x, y, 0.65, 0.018, C.wart2); }
  for (let i = 0; i < 6; i++) K.put('gate', slab([[-0.036, 0.075], [0.036, 0.075], [0.03, -0.03], [0, -0.115], [-0.03, -0.03]], 0.026, 0.006), null, { at: xf((i - 2.5) * 0.096, 0.34, 0.602), soft: (x, y) => tooth(y) });
  iron('gate', new THREE.BoxGeometry(0.066, 0.56, 0.05), xf(0, 0.97, 0.6), C.iron2); for (let i = 0; i < 8; i++) iron('gate', new THREE.BoxGeometry(0.026, 0.028, 0.04), xf(0.043, 0.83 + i * 0.056, 0.6), C.iron2, { ink: false }); K.put('gate', ball(0.045, 0.045, 0.045, 8, 5), C.brass, { at: xf(0, 1.27, 0.6) });
  iron('head', block(0.24, 0.13, 0.15, 0.016), xf(0, 0.9, 0.532), C.iron); K.put('head', crisp(lathe([[0, -0.012], [0.05, -0.01], [0.05, 0.01], [0, 0.012]], 9), 30), C.brass, { at: xf(-0.055, 0.905, 0.64, Math.PI / 2), ink: false });
  K.put('trunk', tube([[0, 0.92, 0.5], [0, 0.985, 0.22], [0, 1.0, -0.06], [0, 1.01, -0.2]], 0.032, { seg: 6, sides: 6 }), C.iron2, { skin: nod }); for (const z of [0.3, 0.02]) K.put('trunk', tube([[0, z > 0.2 ? 0.945 : 0.975, z], [0, z > 0.2 ? 0.95 : 0.98, z - 0.05]], 0.048, { seg: 1, sides: 7 }), C.brass, { ink: false, skin: () => nod(0, 0, z) });
  // the gauge on the left post
  K.put('head', flat(0.05, 0.46), C.white, { at: xf(0.345, 0.475, 0.686), ink: false }); for (let i = 0; i < 9; i++) K.put('head', flat(i % 4 ? 0.02 : 0.036, 0.009), C.ink, { at: xf(0.345 + (i % 4 ? 0.012 : 0.004), 0.285 + i * 0.048, 0.691), ink: false }); K.put('float', slab([[-0.036, -0.024], [0.026, 0], [-0.036, 0.024]], 0.02, 0.004), C.red2, { at: xf(0.338, 0.3, 0.705), ink: false });
  // pedestal and hand wheel
  K.put('trunk', crisp(lathe([[0.15, 0.84], [0.15, 0.89], [0.1, 0.92], [0.062, 0.98], [0.055, 1.08], [0, 1.09]], n(11), (v) => { v.z += -0.24 + (v.y - 0.9) * 0.25; }), 32), null, { soft: (x, y) => post(y) });
  const W = { local: true }, R = 0.285; K.put('wheel', tube(Array.from({ length: 10 }, (_, i) => [Math.sin(i / 10 * TAU) * R, 0.03, Math.cos(i / 10 * TAU) * R]), 0.034, { seg: n(16), sides: 5, closed: true }), null, { ...W, soft: (x, y, z, a) => rimTone(y) });
  for (let i = 0; i < 5; i++) { const a = i / 5 * TAU, p = (r, q, y) => [Math.sin(a + q) * r, y, Math.cos(a + q) * r]; K.put('wheel', tube([p(0.04, 0, 0.0), p(0.13, 0.22, 0.012), p(0.21, -0.1, 0.03), p(R, 0, 0.03)], [0.026, 0.02, 0.018, 0.024], { seg: 4, sides: 4 }), C.red, { ...W, ink: false }); }
  K.put('wheel', crisp(lathe([[0, -0.06], [0.05, -0.06], [0.062, 0.0], [0.05, 0.045], [0.028, 0.06], [0, 0.062]], 8), 30), C.brass, W); K.put('wheel', ball(0.03, 0.045, 0.03, 6, 5), C.white, { ...W, at: xf(Math.sin(1.9) * R, 0.085, Math.cos(1.9) * R) });

  // moss round the pedestal, two bulrushes and a marsh marigold that nobody planted
  for (const [az, el, r] of [[2.5, 1.02, 0.12], [-2.4, 0.98, 0.14], [3.1, 0.86, 0.13], [1.7, 1.12, 0.09], [-1.5, 1.15, 0.09]]) { const p = on(az, el, -0.02); K.put('trunk', ball(r, r * 0.45, r * 0.9, 7, 3, (v) => { v.multiplyScalar(1 + 0.12 * Math.sin(v.x * 60 + v.z * 47)); }), null, { at: xf(p.x, p.y, p.z, 0, az, 0), soft: (x, y) => mossy(y) }); }
  K.put('reed1', tube([[-0.26, 0.86, -0.36], [-0.28, 1.05, -0.375], [-0.33, 1.3, -0.4]], [0.013, 0.011, 0.007], { seg: 5, sides: 4 }), C.reed, { chain: ['reed1', 'reed2'] }); K.put('reed2', tube([[-0.305, 1.17, -0.388], [-0.325, 1.275, -0.397]], [0.03, 0.03], { seg: 2, sides: 7, cap: 0.7 }), C.bulrush);
  for (const [x, z, dx, dz, l] of [[-0.25, -0.35, -0.5, -0.25, 0.3], [-0.24, -0.38, 0.25, -0.4, 0.26], [-0.27, -0.34, -0.2, 0.45, 0.22]]) K.put('reed1', tuft([x, 0.87, z], [dx, 1, dz], l, 0.022, [dx * 0.5, -0.25, dz * 0.5], { sides: 3, seg: 4, flat: 0.35 }), C.moss2);
  { const p = on(-2.0, 0.72, 0.03); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; K.put('trunk', ball(0.036, 0.012, 0.029, 5, 2), 0xffcf3a, { at: xf(p.x + Math.sin(a) * 0.036, p.y, p.z + Math.cos(a) * 0.036, 0.25, a - 1.57, 0), ink: false }); } K.put('trunk', ball(0.02, 0.016, 0.02, 5, 3), C.wart, { at: xf(p.x, p.y + 0.008, p.z), ink: false }); }

  // ---- arms like a wrestler's, and back legs folded up like deck chairs
  for (const s of [1, -1]) {
    const S = S2(s), limb = (bone, pts, r, chain, tone = shank, o = {}) => K.put(bone, tube(pts, r, { seg: 4, sides: n(8), ...o }), null, { chain, soft: (x, y) => tone(y) });
    limb('fu' + S, [[s * 0.44, 0.5, 0.24], [s * 0.62, 0.42, 0.16], [s * 0.76, 0.33, 0.1]], [0.16, 0.15, 0.105], ['fu' + S, 'fu' + S, 'fl' + S]); limb('fl' + S, [[s * 0.76, 0.345, 0.1], [s * 0.74, 0.2, 0.24], [s * 0.67, 0.08, 0.38]], [0.108, 0.098, 0.075], ['fl' + S, 'fl' + S, 'pf' + S]);
    K.put('pf' + S, ball(0.09, 0.05, 0.095, 9, 5), null, { at: xf(s * 0.67, 0.05, 0.42), soft: (x, y) => shank(0.05 + y) }); for (const a of [-0.7, -0.05, 0.65]) { const d = [Math.sin(a * 1 + s * 0.15) , Math.cos(a + s * 0.15)]; K.put('pf' + S, tube([[s * 0.67 + d[0] * 0.05, 0.05, 0.42 + d[1] * 0.05], [s * 0.67 + d[0] * 0.13, 0.045, 0.42 + d[1] * 0.13], [s * 0.67 + d[0] * 0.19, 0.03, 0.42 + d[1] * 0.19]], [0.038, 0.032, 0.038], { seg: 2, sides: 5, cap: 0.8 }), null, { soft: (x, y, z, u) => finger(u) }); }
    limb('hu' + S, [[s * 0.4, 0.4, -0.4], [s * 0.66, 0.5, -0.26], [s * 0.88, 0.48, -0.06]], [0.18, 0.18, 0.115], ['hu' + S, 'hu' + S, 'hl' + S]); limb('hl' + S, [[s * 0.88, 0.49, -0.05], [s * 0.86, 0.27, -0.24], [s * 0.72, 0.08, -0.42]], [0.115, 0.098, 0.06], ['hl' + S, 'hl' + S, 'ph' + S]);
    const fan = [[-0.42, 0.24], [-0.12, 0.33], [0.16, 0.37], [0.46, 0.32], [0.8, 0.22]].map(([a, l]) => [Math.sin(a * s + s * 0.3) * l, Math.cos(a * s + s * 0.3) * l]);
    K.put('ph' + S, sheet((u, v) => { const x = u * 4, i = Math.min(3, x | 0), f = x - i, d = [lerp(fan[i][0], fan[i + 1][0], f), lerp(fan[i][1], fan[i + 1][1], f)], q = (1 - 0.3 * Math.sin(f * Math.PI)) * (0.12 + 0.88 * v); return [s * 0.72 + d[0] * q, 0.03, -0.44 + d[1] * q]; }, 8, 1, 0.016), C.pale); for (const [dx, dz] of fan) K.put('ph' + S, tube([[s * 0.72, 0.055, -0.44], [s * 0.72 + dx * 0.55, 0.045, -0.44 + dz * 0.55], [s * 0.72 + dx * 1.04, 0.028, -0.44 + dz * 1.04]], [0.045, 0.028, 0.026], { seg: 1, sides: 5, cap: 0.8 }), null, { soft: (x, y, z, u) => finger(u) });
    for (const [x, y, z] of [[s * 0.78, 0.6, -0.14], [s * 0.68, 0.645, -0.27], [s * 0.86, 0.52, 0.0]]) K.put('hu' + S, ball(0.034, 0.022, 0.034, 6, 3), C.wart, { at: xf(x, y, z), ink: false });
  }

  // ---- water: what gets out between the teeth, and what comes out when it opens
  const wet = (geo, bone, tone) => K.put(bone, geo, null, { layer: 'water', soft: tone }), streams = [[-0.24, 0.05, 1], [-0.144, 0.034, 0.55], [-0.048, 0.045, 0.8], [0.048, 0.03, 0.4], [0.144, 0.052, 1], [0.24, 0.036, 0.6]];
  for (const [x, w, l] of streams) { const y = l > 0.7 ? 0.02 : 0.25 - 0.24 * l; wet(tube([[x, 0.25, 0.63], [x, 0.255, 0.73], [x, lerp(0.255, y, 0.5), 0.765], [x, y, 0.785]], [w * 0.5, w * 0.62, w * 0.55, w * 0.34], { seg: 3, sides: 4, up: [0, 0, 1], sy: 0.5 }), 'drip', (px, py) => spill(py)); }
  wet(tube([[0, 0.36, 0.56], [0, 0.4, 0.85], [0, 0.3, 1.2], [0, 0.03, 1.52]], [0.13, 0.16, 0.2, 0.17], { seg: 6, sides: n(8), sx: [2.0, 1.9, 2.1, 2.7], sy: [0.95, 0.8, 0.7, 0.5], up: [0, 1, 0], section: (a, u) => 1 + 0.12 * u * Math.sin(a * 5) }), 'jet', (x, y, z, a) => torrent(a));
  for (let i = 0; i < 6; i++) { const a = -1.3 + i / 5 * 2.6; wet(ball(0.05 + 0.02 * (i % 3), 0.06 + 0.03 * (i % 2), 0.05, 5, 3), 'jet', () => spill(0.02)); K.parts.at(-1).at = xf(Math.sin(a) * 0.52, 0.08 + 0.09 * (i % 3), 1.45 + Math.cos(a) * 0.24); }

  rig.anchor('mouth', 'head', 0, 0.02, 0.7); rig.anchor('chest', 'head', 0, -0.05, 0.6); rig.anchor('head', 'head', 0, 0.9, 0.2); rig.anchor('feet', 'body', 0, 0, 0);
  K.floor(['trunk', 'head', 'throat', 'jaw', 'cheekL', 'cheekR']);

  // ---- clips. lift opens the gate (0 shut, 1 as far as it goes), cross moves the float, gush lets the river out; the wheel follows the gate by itself
  let lift = 0, cross = 0, gush = 0, trickle = 1, rattle = 0, sunk = 0, spin = 0, puffy = 0, swell = 0;
  const each = (f) => { f(1, 'L'); f(-1, 'R'); };
  rig.clip('idle', (b, t, k, w) => { // holds it. Holds it. The float goes up, the wheel starts to undo itself. Swallows, eyes and all. Holds it
    const s = Math.sin(t * TAU / 2.8), build = ramp01(k, 0.3, 0.6) * (1 - ramp01(k, 0.66, 0.7)), slip = bump(k, 0.44, 0.63, 0.67), gulp = bump(k, 0.66, 0.71, 0.8), sigh = bump(k, 0.76, 0.86, 1), look = Math.sin(t * 0.8) * (1 - build);
    b.trunk.scale.y += w * (0.014 * s + 0.03 * build - 0.05 * gulp); b.trunk.scale.x += w * (0.03 * build - 0.012 * gulp); b.head.rotation.x += w * (0.015 * s - 0.05 * build + 0.12 * gulp - 0.04 * sigh); b.head.rotation.y += w * 0.07 * look; b.head.rotation.z += w * 0.02 * Math.sin(t * 0.8 + 0.8);
    const pant = Math.max(0, Math.sin(t * 9)) * (1 - build); swell += w * (0.05 * pant + 0.1 * build); b.throat.position.y -= w * 0.03 * gulp; puffy += w * (0.75 * build + 0.05 * pant - 0.2 * gulp); sunk += w * gulp;
    cross += w * (0.12 + 0.8 * build + 0.05 * s); lift += w * (0.13 * slip + 0.02 * pant); rattle += w * (build + 1.4 * slip); trickle += w * (1.6 * slip - 0.75 * gulp - 0.5 * sigh); b.reed1.rotation.z += w * 0.05 * s;
  });
  const crawl = [['phL', 0], ['pfL', 0.28], ['phR', 0.5], ['pfR', 0.78]];
  rig.clip('walk', (b, t, k, w) => { // each step arrives a little after the toad does; the river inside goes the other way
    const q = k * TAU; K.stride(w, k, crawl, { len: 0.36, lift: 0.1, duty: 0.64, pitch: 0.35, toe: 0.2, heel: 0.05 }); b.trunk.position.y += w * (0.012 + 0.014 * Math.cos(q * 2 - 0.7)); b.trunk.position.x += w * 0.045 * Math.sin(q + 0.9); b.trunk.rotation.z += w * 0.06 * Math.sin(q + 0.6); b.trunk.rotation.y += w * 0.09 * Math.sin(q + 1.3); b.head.rotation.y -= w * 0.09 * Math.sin(q + 1.0); b.head.rotation.x += w * 0.035 * Math.sin(q * 2);
    swell += w * 0.05 * Math.sin(q * 2 + 0.5); puffy += w * 0.12 * (1 + Math.sin(q * 2)); lift += w * 0.05 * Math.max(0, Math.sin(q * 2 - 0.6)); trickle += w * 0.5 * Math.max(0, Math.sin(q * 2 - 0.6)); cross += w * 0.25; each((o, S) => { b['cheek' + S].position.x += w * 0.03 * Math.sin(q - 0.5); });
  });
  rig.clip('run', (b, t, k, w) => { // hops: the whole reservoir in the air, and then all of it down again
    const q = k * TAU, up = Math.max(0, Math.sin(clamp((k - 0.3) / 0.62) * Math.PI)), land = bump(k, 0.88, 0.95, 1.001) + (k < 0.16 ? 1 - ramp01(k, 0, 0.16) : 0), push = bump(k, 0.12, 0.26, 0.4);
    K.stride(w, k, [['phL', 0], ['phR', 0.03], ['pfL', 0.02], ['pfR', 0.05]], { len: 0.62, lift: 0.1, duty: 0.36, pitch: 0.7, toe: 0.2, heel: 0.05 }); b.body.position.y += w * 0.27 * up; b.trunk.position.y += w * (0.05 * push - 0.075 * land); b.trunk.rotation.x += w * (-0.26 * push + 0.2 * bump(k, 0.6, 0.85, 1.001) - 0.1 * up); b.trunk.scale.y += w * (0.07 * up - 0.1 * land); b.trunk.scale.x += w * 0.06 * land; b.head.rotation.x += w * (0.1 * push - 0.1 * land);
    for (const S of LR) { b['ph' + S].position.y += w * 0.08 * up; b['pf' + S].position.y += w * 0.1 * up; b['pf' + S].position.z += w * 0.1 * up; } lift += w * (0.22 * bump(k, 0.5, 0.75, 0.93)); trickle += w * (0.9 * up + 0.8 * land); cross += w * (0.4 + 0.3 * land); puffy += w * 0.5 * up; rattle += w * land * 2; sunk += w * 0.5 * land; swell += w * 0.08 * land;
  });
  rig.clip('attack', (b, t, k, w) => { // gathers itself, leaves the ground, which nobody expected, and comes down on you gate first
    const sit = ramp01(k, 0, 0.2) * (1 - ramp01(k, 0.27, 0.34)), air = Math.sin(clamp((k - 0.29) / 0.27) * Math.PI), go = ramp01(k, 0.28, 0.54) * (1 - ramp01(k, 0.74, 1)), hit = bump(k, 0.54, 0.58, 0.74), r = settle(k, 0.58, 3, 7), back = Math.sin(clamp((k - 0.76) / 0.2) * Math.PI);
    b.body.position.z += w * (-0.12 * sit + 0.62 * go); b.body.position.y += w * (0.5 * air + 0.09 * back); b.trunk.position.y -= w * (0.12 * sit + 0.16 * hit); b.trunk.scale.y += w * (-0.12 * sit + 0.14 * air - 0.2 * hit + 0.08 * r); b.trunk.scale.x += w * (0.07 * sit - 0.05 * air + 0.13 * hit); b.trunk.rotation.x += w * (0.1 * sit - 0.5 * bump(k, 0.27, 0.38, 0.48) + 0.24 * bump(k, 0.44, 0.55, 0.72)); b.head.rotation.x += w * (0.06 * sit - 0.12 * air + 0.1 * hit);
    for (const S of LR) { const o = sg(S); b['pf' + S].position.y += w * (0.2 * air + 0.05 * back); b['pf' + S].position.z += w * (0.22 * air + 0.06 * hit); b['pf' + S].position.x += w * o * (0.04 * air + 0.07 * hit); b['pf' + S].rotation.x -= w * 0.6 * air; b['ph' + S].position.z -= w * 0.3 * bump(k, 0.28, 0.38, 0.52); b['ph' + S].position.y += w * (0.05 * air + 0.04 * back); b['ph' + S].rotation.x += w * 0.9 * bump(k, 0.28, 0.36, 0.5); b['ph' + S].position.x += w * o * 0.06 * hit; }
    lift += w * (1.0 * ramp01(k, 0.3, 0.42) * (1 - ramp01(k, 0.54, 0.575)) + 0.12 * Math.abs(r)); rattle += w * (sit + 2.5 * hit); cross += w * (0.7 + 0.3 * sit); trickle += w * (1.8 * hit - 0.5 * sit); puffy += w * (0.7 * sit + 0.5 * hit); sunk += w * 0.8 * hit; spin += w * 5 * hit; swell += w * 0.16 * hit;
  });
  K.shoutAt = {};
  rig.clip('energy', (b, t, k, w) => { // the float hits the top. The wheel goes round by itself, the gate goes up, and so does sixty years of river
    const fill = ramp01(k, 0, 0.3) * (1 - ramp01(k, 0.33, 0.4)), open = ramp01(k, 0.3, 0.38) * (1 - ramp01(k, 0.78, 0.84)), out = ramp01(k, 0.34, 0.44) * (1 - ramp01(k, 0.7, 0.8)), sh = Math.sin(t * 70), clang = bump(k, 0.82, 0.85, 0.95), r = settle(k, 0.84, 3, 8);
    b.trunk.scale.y += w * (0.13 * fill - 0.05 * out - 0.06 * clang); b.trunk.scale.x += w * (0.12 * fill - 0.05 * out); b.trunk.scale.z += w * 0.05 * fill; b.trunk.rotation.x += w * (-0.16 * fill - 0.05 * out + 0.05 * r); b.trunk.position.y += w * (0.05 * fill + 0.02 * out); b.trunk.position.z += w * (-0.05 * fill - 0.1 * out + 0.014 * sh * out); b.head.rotation.x += w * (-0.08 * fill - 0.1 * out + 0.12 * clang); b.head.position.x += w * 0.006 * sh * (fill + out); b.jaw.position.y -= w * 0.035 * open;
    for (const S of LR) { const o = sg(S); b['pf' + S].position.x += w * o * 0.07 * (fill * 0.4 + out); b['pf' + S].position.z += w * 0.08 * out; b['ph' + S].position.z -= w * 0.05 * out; } swell += w * (0.3 * fill + 0.06 * out * sh); puffy += w * (1.35 * fill + 0.25 * out); cross += w * (1.15 * ramp01(k, 0, 0.28) * (1 - ramp01(k, 0.4, 0.8)));
    lift += w * open; gush += w * out; rattle += w * (1.6 * fill + 0.6 * out + 2 * clang); trickle += w * (1.2 * fill - 1.0 * open - 0.6 * ramp01(k, 0.8, 0.9)); sunk += w * (0.3 * fill + 0.8 * clang);
  });
  rig.clip('hurt', (b, t, k, w) => { // the gate jumps in its frame and a pint gets out
    const r = bump(k, 0, 0.14, 1), s = Math.sin(k * 26) * (1 - k); b.body.position.z -= w * 0.13 * r; b.trunk.rotation.x -= w * 0.17 * r; b.trunk.rotation.z += w * 0.07 * s; b.head.rotation.z += w * 0.09 * s; b.head.rotation.x -= w * 0.06 * r; b.trunk.scale.y -= w * 0.1 * bump(k, 0, 0.1, 0.4); b.trunk.scale.x += w * 0.06 * bump(k, 0, 0.1, 0.4); for (const S of LR) { b['pf' + S].position.y += w * 0.07 * r * (S === 'L' ? 1 : 0.4); b['pf' + S].position.z += w * 0.05 * r; b['pf' + S].rotation.x -= w * 0.5 * r; }
    lift += w * 0.42 * bump(k, 0, 0.1, 0.34); rattle += w * 2.4 * r; trickle += w * 1.6 * bump(k, 0.04, 0.2, 0.7); sunk += w * 0.9 * r; cross += w * r; spin += w * 7 * s; puffy += w * 0.4 * r;
  });
  rig.clip('faint', (b, t, k, w) => { // the gate gives, the river leaves, and there is a great deal less toad than there was
    const sway = Math.sin(k * 24) * bump(k, 0, 0.1, 0.3), run = ramp01(k, 0.2, 0.28) * (1 - ramp01(k, 0.5, 0.66)), flat = ramp01(k, 0.24, 0.68), drop = ramp01(k, 0.7, 0.74), r = settle(k, 0.74, 3, 8);
    b.trunk.rotation.z += w * (0.07 * sway + 0.05 * flat); b.trunk.position.y -= w * 0.16 * flat; b.trunk.scale.y -= w * (0.32 * flat - 0.03 * r); b.trunk.scale.x += w * 0.15 * flat; b.trunk.scale.z += w * 0.05 * flat; b.head.rotation.x += w * (0.1 * flat - 0.08 * run + 0.04 * r); b.head.rotation.z += w * 0.06 * flat; K.rest = Math.max(K.rest, w * flat);
    for (const S of LR) { const o = sg(S); b['pf' + S].position.x += w * o * 0.2 * flat; b['pf' + S].position.z += w * 0.12 * flat; b['pf' + S].rotation.y += w * o * 0.6 * flat; b['ph' + S].position.x += w * o * 0.16 * flat; b['ph' + S].position.z -= w * 0.12 * flat; b['ph' + S].rotation.y += w * o * 0.5 * flat; }
    swell += w * -0.12 * flat; puffy += w * (0.5 * bump(k, 0, 0.12, 0.26) - 0.35 * flat); lift += w * (0.95 * ramp01(k, 0.18, 0.25) * (1 - drop) + 0.22 * drop); b.gate.rotation.z += w * 0.09 * drop; gush += w * 0.55 * run; trickle += w * (1.2 * run - 1.0 * ramp01(k, 0.66, 0.9)); cross += w * 0.7 * (1 - flat); rattle += w * (1.5 * run + 2 * bump(k, 0.7, 0.75, 0.86)); sunk += w * 0.7 * flat; spin -= w * 3 * run; b.wheel.rotation.x += w * 0.12 * drop;
  });
  rig.clip('happy', (b, t, k, w) => { // laughs the only way it can: clack, clack, clack
    const on = ramp01(k, 0, 0.1) * (1 - ramp01(k, 0.88, 1)), q = k * TAU * 3, c = Math.abs(Math.sin(q)), s = Math.sin(q); b.trunk.rotation.z += w * 0.12 * s * on; b.trunk.position.x += w * 0.06 * s * on; b.trunk.position.y += w * (0.05 * c + 0.01) * on; b.trunk.scale.y += w * (0.08 * c - 0.05) * on; b.head.rotation.z += w * 0.06 * Math.sin(q - 0.5) * on; b.head.rotation.x -= w * (0.1 + 0.05 * c) * on;
    each((o, S) => { const u = Math.max(0, o * s) * on; b['pf' + S].position.y += w * 0.13 * u; b['pf' + S].rotation.x -= w * 0.4 * u; b['pf' + S].position.x += w * o * 0.04 * u; }); lift += w * on * 0.55 * Math.max(0, Math.sin(q * 2)); rattle += w * on; trickle += w * on * 1.1 * c; puffy += w * on * (0.45 + 0.4 * Math.sin(q * 2)); swell += w * 0.14 * on * Math.sin(q * 2); spin += w * on * 4; cross += w * 0.05; b.reed1.rotation.z += w * 0.2 * s * on;
  });
  rig.clip('appear', (b, t, k, w) => { // a wet slap; then it fills
    const f = ramp01(k, 0, 0.24), g = ramp01(k, 0, 0.12), slap = bump(k, 0.22, 0.27, 0.4), up = ramp01(k, 0.34, 0.66), o = settle(k, 0.62, 2.2, 6), thin = 1 - up; b.body.scale.addScalar(-1 + g); b.body.position.y += 0.9 * (1 - f * f); b.trunk.scale.y += -0.42 * thin + 0.1 * o; b.trunk.scale.x += 0.16 * thin - 0.05 * o + 0.08 * slap; b.trunk.position.y -= 0.15 * thin; K.rest = Math.max(K.rest, f * thin); each((s, S) => { b['pf' + S].position.x += s * 0.14 * thin; b['ph' + S].position.x += s * 0.12 * thin; });
    lift += 0.5 * f * (1 - ramp01(k, 0.62, 0.7)); rattle += 2 * slap + 2 * bump(k, 0.68, 0.72, 0.84); spin += 9 * bump(k, 0.3, 0.55, 0.72); puffy += 0.6 * bump(k, 0.4, 0.62, 0.9) - 0.4 * thin; sunk += thin; trickle -= 0.9 * thin; cross += 0.9 * bump(k, 0.5, 0.7, 1);
  });
  rig.clip('sleep', (b, t, k, w) => { // the gate lifts a hand's breadth on every breath in and is let down on every breath out
    const s = Math.sin(k * TAU), i = Math.max(0, s); K.rest = Math.max(K.rest, w); b.trunk.position.y -= w * 0.14; b.trunk.scale.y += w * (-0.1 + 0.035 * s); b.trunk.scale.x += w * (0.06 - 0.01 * s); b.head.rotation.x += w * (0.05 - 0.02 * s); swell += w * (0.02 + 0.1 * s); puffy += w * 0.3 * i; lift += w * 0.24 * i; trickle += w * (-0.4 - 0.4 * s); cross -= w * 0.1; sunk += w * 0.55; each((o, S) => { b['pf' + S].position.x += w * o * 0.05; b['pf' + S].position.z -= w * 0.05; b['pf' + S].rotation.y += w * o * -0.3; });
  });

  recentre(K, 0.02); K.finish({ ink: 2.6 }); const flow = running(K.mats.water); pace(rig, { walk: 0.36 / (0.64 * 1.05), run: 0.62 / (0.36 * 0.66) });
  let g = 0, gv = 0, f = 0.1, turn = 0, was = 0;
  rig.tick((t, dt, r) => { // the machinery: gate, bar, wheel and float are one thing and cannot disagree
    const b = r.bones, h = Math.min(dt, 0.05); flow.tick(dt * (1 + gush)); lift = clamp(lift, 0, 1.05); gv += ((lift - g) * 620 - gv * 32) * h; g = Math.max(0, g + gv * h); if (g === 0) gv = Math.max(0, -gv * 0.25); const jig = rattle * Math.sin(t * 58) * 0.0045; b.gate.position.y += 0.4 * g + Math.abs(jig); b.gate.position.x += jig * 0.7; b.gate.rotation.z += jig * 1.4;
    turn += (g - was) * 7 + spin * h; was = g; b.wheel.rotation.y += turn + jig * 6; f += (clamp(cross) - f) * Math.min(1, h * 9); b.float.position.y += 0.38 * f;
    const o = gush > 0.02 ? 1 : 0, j = clamp(gush, 0, 1.1); b.jet.scale.set(o ? 0.55 + 0.45 * j + 0.03 * Math.sin(t * 41) : 1e-4, o ? 0.6 + 0.4 * j + 0.05 * Math.sin(t * 53) : 1e-4, o ? 0.12 + 0.88 * j : 1e-4); const d = clamp(trickle, 0, 2.2); b.drip.scale.set(d > 0.03 ? 0.8 + 0.2 * d : 1e-4, d > 0.03 ? Math.min(1, 0.3 + 0.7 * d) : 1e-4, d > 0.03 ? 0.7 + 0.3 * d : 1e-4); b.drip.scale.x = Math.min(b.drip.scale.x, 1.12);
    for (const S of LR) { const q = b['cheek' + S]; q.scale.addScalar(0.55 * puffy); q.position.x += sg(S) * 0.05 * Math.max(0, puffy); b['eb' + S].position.y -= 0.105 * clamp(sunk); b['eb' + S].position.z -= 0.02 * clamp(sunk); } // a toad swallows with its eyes
    b.throat.scale.x += swell * 0.7; b.throat.scale.y += swell * 1.3; b.throat.scale.z += swell * 0.3; b.throat.position.z -= 0.05 * Math.max(0, swell); b.throat.position.y -= 0.05 * swell; lift = cross = gush = rattle = sunk = spin = puffy = swell = 0; trickle = 1;
  });
  K.lag((b) => b.trunk.rotation.z + b.trunk.position.x * 2, (b, d) => { b.reed1.rotation.z += d * 0.9; b.reed2.rotation.z += d * 1.1 + 0.05 * wave(rig.time, 0.3); }, 60, 5); K.lag((b) => b.body.position.y * 3 + b.trunk.position.y * 3 + b.trunk.rotation.x, (b, d) => { b.throat.position.y += clamp(d * 0.12, -0.05, 0.05); for (const S of LR) b['cheek' + S].position.y += clamp(d * 0.16, -0.06, 0.06); b.reed1.rotation.x += d * 0.5; }, 110, 8);
  return rig;
}
const stud = (r) => { const g = ball(r, r * 0.8, r, 6, 2); g.rotateX(Math.PI / 2); return g; }, lump = new THREE.Color(), pale = new THREE.Color(C.wart2), hide = fade(0.12, C.belly2, 0.2, C.belly, 0.33, C.belly, 0.4, C.pale, 0.55, C.side, 0.8, 0x2f6a64, 0.95, C.top), gland = fade(0.6, C.wart, 0.95, C.wart2), lidTone = fade(-0.12, C.side, 0.02, C.side, 0.08, 0x2f6a64, 0.16, C.top), jowl = fade(-0.16, C.belly, -0.05, C.belly, 0.03, C.pale, 0.14, C.side), lipTone = fade(0.2, C.lip, 0.4, 0xb5705a, 0.6, C.pale, 0.8, C.side), gullet = fade(-0.17, C.belly2, -0.06, C.belly, 0.12, 0xfbeecb), plate = fade(-0.35, C.rust, -0.24, C.iron3, -0.1, C.iron, 0.35, C.iron2), beam = fade(-0.06, C.iron3, 0.0, C.iron, 0.07, C.iron2), sill = fade(-0.06, C.rust, -0.02, C.iron, 0.035, C.iron2), leaf = fade(-0.18, C.rust, -0.08, C.iron3, 0.1, C.iron, 0.18, C.iron), tooth = fade(-0.11, 0xe8eef0, -0.05, 0xb8c4cc, 0.03, C.iron2), gulf = fade(-0.25, 0x2f8fa8, -0.12, 0x12505f, 0.1, C.deep), post = fade(0.84, C.rust, 0.9, C.iron, 1.08, C.iron2), rimTone = fade(0, 0x8f2620, 0.03, C.red, 0.06, C.red2), mossy = fade(-0.05, 0x4d6a2c, 0.01, C.moss, 0.05, C.moss2), shank = fade(0, C.belly2, 0.08, C.pale, 0.25, C.side, 0.62, C.top), finger = fade(0, C.side, 0.6, C.pale, 1, C.belly), spill = fade(0, 0xe8ffff, 0.05, C.water, 0.2, C.water, 0.26, C.water2), torrent = fade(0, C.water2, 0.35, 0x5fc0d4, 0.8, C.water, 1, 0xe8ffff);
