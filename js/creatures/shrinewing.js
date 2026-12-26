// Shrinewing: Nettlewick in holy orders. The paper lantern she had for a tail has become a long lit robe, and on her back she carries the whole shrine: lacquer roof,
// bells at the eaves, a candle in the door. Her petals have grown leads and panes, like church windows. She comes by after dark to see that nobody is without a light.
import * as THREE from 'three';
import { Rig, wave, bump, ramp01 } from './rig.js';
import { Sculpt, blob, tube, lathe, sheet, solid, facing, plane, patch, stroke, eye, lidLines, faceBones, faces, mirror, settle, halo, cells, stand, touch, at } from './sulkie.js';

const C = { petal: 0xf26a9e, deep: 0xc93d7e, vein: 0xb93577, blush: 0xffc3d6, rim: 0xffeef2, leaf: 0x2f7a48, leafLight: 0x86bf4a, cream: 0xfff1d4, lacquer: 0x43213c, lacquer2: 0x6b3357, brass: 0xe9ae3c, fluff: 0xfffaf0, coral: 0xf59a86, lead: 0x35182f, amber: 0xffb547, honey: 0xffdf8c, plum: 0x9a3f8e };
const TAU = Math.PI * 2, V = (x, y, z) => new THREE.Vector3(x, y, z), clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

export function build({ quality = 'med' } = {}) {
  const rig = new Rig({ id: 'shrinewing', height: 1.6, radius: 1.1, durs: { idle: 3.6, walk: 1.2, run: 0.8, attack: 1, energy: 1.6, hurt: 0.6, faint: 1.9, happy: 1.6, appear: 1.5, sleep: 4 } }), s = new Sculpt(rig, quality);
  // hovers: everything hangs from `float`
  s.joint('float', 'body', [0, 0.72, 0]).joint('head', 'float', [0, 0.86, 0.03]).joint('shrine', 'float', [0, 0.84, -0.2]);
  s.joint('robe1', 'float', [0, 0.7, 0]).joint('robe2', 'robe1', [0, 0.44, -0.01]).joint('tassel1', 'robe2', [0, 0.21, -0.02]).joint('tassel2', 'tassel1', [0, 0.13, -0.02]);
  s.pair('wingL1', 'float', [0.07, 0.8, -0.07]).pair('wingL2', 'wingL1', [0.72, 1.08, -0.12]).pair('lowL1', 'float', [0.07, 0.72, -0.07]).pair('lowL2', 'lowL1', [0.46, 0.52, -0.1]);
  s.pair('wickL1', 'head', [0.055, 1.03, 0.07]).pair('wickL2', 'wickL1', [0.13, 1.17, 0.1]).pair('armL', 'float', [0.095, 0.755, 0.03]).pair('handL', 'armL', [0.15, 0.6, 0.11]);
  s.pair('coatL1', 'float', [0.1, 0.76, -0.03]).pair('coatL2', 'coatL1', [0.19, 0.46, -0.05]).joint('trainB1', 'float', [0, 0.76, -0.09]).joint('trainB2', 'trainB1', [0, 0.42, -0.2]);
  const EAVE = [0.235, 1.345]; s.pair('bellL', 'shrine', [EAVE[0], EAVE[1], -0.28 + EAVE[0]]).pair('bellBL', 'shrine', [EAVE[0], EAVE[1], -0.28 - EAVE[0]]);
  const headG = blob([0, 0.935, 0.05], [0.152, 0.118, 0.125], { w: 14, h: 9, f: (p, d) => { p.y -= 0.02 * d.x * d.x; p.x *= 1 - 0.13 * Math.max(0, -d.y); } }), eAz = 0.6, eEl = -0.02; // a longer, quieter face
  const eF = [facing(headG, eAz, eEl), facing(headG, -eAz, eEl)], M = facing(headG, 0, -0.5); faceBones(s, 'head', eF[0], eF[1], eAz, [0.0, 0.062]); s.joint('mouth', 'head', M.origin).joint('maw', 'head', M(0, 0));

  // a petal grown into a lancet window: four lights side by side, each with its own little arch along the lip
  const lancet = (o, ang, len, wid, back, cup) => (u, v) => {
    const w = wid * (0.1 + 0.9 * Math.pow(Math.sin(clamp(u) * Math.PI * 0.5), 0.8)) * (1 - 0.1 * u * u), lip = 1 - 0.3 * Math.pow(Math.abs(v), 1.7) + 0.05 * Math.abs(Math.sin(v * TAU)), L = len * u * (1 + (lip - 1) * u * u), a = ang + 0.16 * u * (ang > 0 ? 1 : -0.8), ca = Math.cos(a), sa = Math.sin(a);
    return V(o[0] + ca * L - sa * v * w, o[1] + sa * L + ca * v * w, o[2] - back * u + cup * (1 - v * v) * u);
  };
  const O1 = [0.06, 0.8, -0.07], O2 = [0.06, 0.72, -0.08], UP = lancet(O1, 0.36, 1.46, 0.5, 0.16, 0.07), LOW = lancet(O2, -0.62, 0.92, 0.33, 0.1, 0.05);
  const rows = (fn, us) => (u, v) => { const x = Math.min(us.length - 1.0001, u * (us.length - 1)), i = Math.floor(x); return fn(us[i] + (us[i + 1] - us[i]) * (x - i), v); };
  const both = (fn, make, chain) => [1, -1].flatMap((sd) => make((u, v, l) => { const p = fn(u, v); p.z += l; return p; }, sd * 0.014).map((p) => ({ ...p, chain, ink: false, flip: sd < 0 })));
  const line = (f, l, pts, w, seg = 6) => ({ geo: stroke(f, pts, w, { lift: l, seg }), color: C.lead }), arc = (u, bow = 0.05) => [[u - bow, -1], [u + bow * 0.4, -0.5], [u, 0], [u + bow * 0.4, 0.5], [u - bow, 1]];
  const leads = (fn, chain, big) => both(fn, (f, l) => [
    ...[-0.5, 0, 0.5].map((v) => line(f, l, [[0.1, v * 0.9], [0.5, v], [0.985, v]], big ? [0.05, 0.055, 0.045] : [0.07, 0.075, 0.06], 4)), ...[-0.96, 0.96].map((v) => line(f, l, [[0.02, v], [0.5, v], [0.98, v]], big ? 0.075 : 0.1, 5)),
    ...(big ? [0.265, 0.515, 0.765] : [0.355, 0.69]).map((u) => line(f, l, arc(u), big ? 0.022 : 0.034, 8)), line(f, l, [[0.93, -1], [0.98, -0.75], [0.965, -0.5], [0.985, -0.25], [0.97, 0], [0.985, 0.25], [0.965, 0.5], [0.98, 0.75], [0.93, 1]], big ? 0.026 : 0.036, 8),
    // a pressed thrift head let into the middle of each great window
    ...(big ? [[0.108, 0.3, C.lead, 1.2, 18, 0], [0.094, 0.262, C.honey, 1.5, 18, 0], [0.09, 0.25, C.deep, 1.9, 24, 0.42], [0.034, 0.092, C.honey, 2.4, 10, 0]].map(([a, b, color, k, seg, dent]) => ({ geo: patch(f, a, b, { x: 0.645, y: 0, lift: l * k, seg, shape: (t) => { const q = 1 - dent * (1 - Math.abs(Math.cos(t * 3))); return [Math.cos(t) * q, Math.sin(t) * q]; } }), color })) : [])], chain);
  const G1 = [[C.cream, C.honey, C.honey, C.cream], [C.plum, C.deep, C.deep, C.plum], [C.deep, C.petal, C.petal, C.deep], [C.petal, C.blush, C.blush, C.petal]], G2 = [[C.honey, C.cream, C.cream, C.honey], [C.deep, C.petal, C.petal, C.plum], [C.petal, C.blush, C.amber, C.petal]];

  const wings = s.skin(() => mirror([
    { geo: sheet(rows(UP, [0, 0.12, 0.25, 0.5, 0.75, 1]), 0.011, 5, 8), color: cells(8, (r, c) => G1[Math.max(0, r - 1)][c >> 1], 5), chain: ['wingL1', 'wingL2'] }, ...leads(UP, ['wingL1', 'wingL2'], true),
    { geo: sheet(rows(LOW, [0, 0.16, 0.34, 0.68, 1]), 0.011, 4, 8), color: cells(8, (r, c) => G2[Math.max(0, r - 1)][c >> 1], 4), chain: ['lowL1', 'lowL2'] }, ...leads(LOW, ['lowL1', 'lowL2'], false),
  ]), { ink: 2.6, unlit: true });

  const R0 = [0, 1.36, -0.28], roof = (k, y, seg, warp = 1) => ({ geo: lathe([[0, -0.01], [0.115, -0.018], [0.13, -0.016], [0.126, 0.002], [0.068, 0.035], [0.03, 0.085], [0, 0.09]], seg, { warp: (v, a) => { const c = Math.pow(Math.abs(Math.cos(2 * a)), 3), r = Math.hypot(v.x, v.z) / 0.128; v.x *= 1 + 0.24 * c * r; v.z *= 1 + 0.24 * c * r; v.y += 0.036 * c * Math.pow(r, 3) * warp; } }), color: cells(seg, (r) => (r === 2 ? C.brass : r === 3 ? C.lacquer2 : C.lacquer)), bone: 'shrine', matrix: at([0, y, -0.28], [0, Math.PI / 4, 0], k) });
  const body = s.skin(() => {
    const P = [], add = (geo, color, bone, o) => P.push({ geo, color, bone, ...o }), box = (w, h, d) => solid(new THREE.BoxGeometry(w, h, d));
    // the coat: her old petals, worn long, open down the front over the light
    const tail = (a, x0, y0, z0, r1, y1, wid, chain) => { const X = Math.sin(a), Z = Math.cos(a); return { geo: sheet((u, v) => { const w = wid * (0.45 + 0.6 * Math.sin(Math.min(1, u * 1.05) * Math.PI * 0.62)) * (u > 0.95 ? 0.82 : 1), out = r1 * Math.pow(u, 0.72); return V(x0 + X * out + Z * v * w, y0 + (y1 - y0) * u * (1 - 0.1 * Math.abs(v) * u) + 0.02 * (1 - v * v), z0 + Z * out - X * v * w + (1 - v * v) * 0.035 * Z).add(V(X * (1 - v * v) * 0.035, 0, 0)); }, 0.01, 4, 4), color: cells(4, (r, c) => (r < 1 ? C.deep : r < 2 ? (c === 1 || c === 2 ? C.petal : C.deep) : r < 3 ? C.petal : C.blush), 4), ...chain }; };
    const CL = { chain: ['coatL1', 'coatL2'] }, TB = { chain: ['trainB1', 'trainB2'] }; P.push(tail(Math.PI, 0, 0.8, -0.05, 0.26, 0.1, 0.17, TB), ...mirror([tail(2.35, 0.05, 0.8, -0.03, 0.22, 0.16, 0.15, CL), tail(1.25, 0.06, 0.8, 0, 0.2, 0.2, 0.135, CL)]));
    P.push(...mirror([
      // bell sleeves, and the leaf mitts folded in front
      { geo: tube([[0.08, 0.77, 0.03], [0.165, 0.68, 0.06], [0.15, 0.59, 0.13], [0.09, 0.59, 0.175]], [0.045, 0.05, 0.062, 0.086], { seg: 5, sides: 7, round: false }), color: cells(7, (r) => (r > 5 ? C.vein : r > 4 ? C.brass : r > 3 ? C.petal : C.cream)), chain: ['armL', 'handL'] },
      { geo: tube([[0.09, 0.6, 0.17], [0.045, 0.612, 0.2], [0.012, 0.65, 0.215]], [0.027, 0.032, 0.008], { seg: 3, sides: 5, round: false }), color: C.leaf, bone: 'handL' },
      // wicks, long and combed like a moth's, a second light on each
      { geo: tube([[0.05, 1.01, 0.07], [0.095, 1.12, 0.075], [0.21, 1.2, 0.12], [0.33, 1.2, 0.21]], [0.015, 0.0125, 0.0115, 0.01], { seg: 6, sides: 4, round: false }), color: C.lacquer, chain: ['wickL1', 'wickL2'] }, { geo: tube([[0.145, 1.16, 0.09], [0.155, 1.22, 0.075], [0.19, 1.262, 0.065]], [0.0095, 0.0085, 0.008], { seg: 2, sides: 4, round: false }), color: C.lacquer, bone: 'wickL2' },
      ...[[0.078, 1.085, 0.073, -0.05, 0.012, 'wickL1'], [0.225, 1.2, 0.13, 0.01, 0.055, 'wickL2'], [0.27, 1.2, 0.165, 0.012, -0.055, 'wickL2']].map(([x, y, z, dx, dy, b]) => ({ geo: tube([[x, y, z], [x + dx, y + dy, z]], [0.0085, 0.001], { seg: 1, sides: 4, round: false }), color: C.leafLight, bone: b, ink: false })),
      { geo: patch(facing(headG, 0.68, -0.52), 0.022, 0.012, { lift: 0.003, seg: 10 }), color: C.coral, bone: 'head', ink: false },
      { geo: blob([0.075, 0.8, 0.03], [0.078, 0.048, 0.072], { w: 7, h: 4, f: (p, d) => p.multiplyScalar(1 + 0.1 * Math.sin(d.x * 9 + d.y * 7)) }), color: C.fluff, bone: 'float' },
      // carrying straps, down over the shoulders and round to the frame
      { geo: tube([[0.085, 0.85, -0.13], [0.105, 0.845, -0.02], [0.092, 0.765, 0.085], [0.085, 0.67, 0.095]], 0.012, { seg: 5, sides: 4, round: false }), color: C.vein, bone: 'float', ink: false },
      // the shrine: corner posts, their feet, and the frame it is carried on
      ...[1, -1].map((z) => ({ geo: tube([[0.14, 1.04, -0.28 + 0.12 * z], [0.14, 1.34, -0.28 + 0.12 * z]], 0.0165, { seg: 1, sides: 4, round: false, straight: true }), color: C.lacquer, bone: 'shrine' })),
      { geo: tube([[0.1, 1.05, -0.17], [0.09, 0.84, -0.15], [0.085, 0.62, -0.14]], [0.016, 0.014, 0.012], { seg: 2, sides: 4, round: false }), color: C.lacquer, bone: 'shrine' },
      ...[['bellL', 1], ['bellBL', -1]].flatMap(([b, z]) => [{ geo: tube([[EAVE[0], EAVE[1] + 0.01, -0.28 + EAVE[0] * z], [EAVE[0], EAVE[1] - 0.035, -0.28 + EAVE[0] * z]], 0.004, { seg: 1, sides: 3, round: false }), color: C.brass, bone: b, ink: false },
        { geo: lathe([[0.041, -0.064], [0.024, -0.014], [0, 0.004]], 6), color: C.brass, bone: b, matrix: at([EAVE[0], EAVE[1] - 0.035, -0.28 + EAVE[0] * z]) }, { geo: blob([EAVE[0], EAVE[1] - 0.1, -0.28 + EAVE[0] * z], 0.012, { w: 4, h: 3 }), color: C.lacquer, bone: b, ink: false }]),
      { geo: stroke(plane([0.151, 1.19, -0.28], 0, Math.PI / 2, 0), [[-0.115, 0], [0.115, 0]], 0.009, { lift: 0.002, seg: 1 }), color: C.lacquer, bone: 'shrine', ink: false }, { geo: stroke(plane([0, 1.19, -0.4], 0, Math.PI, 0), [[0, 0], [0.13, 0]], 0.009, { lift: 0.004, seg: 1 }), color: C.lacquer, bone: 'shrine', ink: false },
    ]));
    add(box(0.36, 0.028, 0.32), C.lacquer, 'shrine', { matrix: at([0, 1.036, -0.28]) }); add(box(0.4, 0.014, 0.36), C.brass, 'shrine', { matrix: at([0, 1.016, -0.28]) }); P.push(roof(2, R0[1], 12)); P.push(roof(1.05, 1.55, 8, 0.8));
    add(lathe([[0, 0], [0.016, 0.0], [0.024, 0.022], [0.008, 0.04], [0.012, 0.055], [0, 0.06]], 6), C.brass, 'shrine', { matrix: at([0, 1.64, -0.28]) });
    // the door: an arch of lacquer, and two leaves standing open
    const D = plane([0, 1.18, -0.148]), arch = (t) => { const c = Math.cos(t), q = Math.sin(t); return [c, q > 0 ? q : Math.max(-1, q * 2.4)]; };
    add(patch(D, 0.079, 0.118, { lift: 0.008, seg: 16, hole: 0.84, shape: arch }), C.brass, 'shrine', { ink: false });
    for (const q of [1, -1]) add(sheet((u, v) => V(q * (0.075 + 0.05 * u), 1.17 + v * 0.088 + (v > 0 ? 0.02 * (1 - u) : 0), -0.145 + 0.062 * u), 0.004, 1, 2), C.lacquer2, 'shrine');
    add(tube([[0, 1.075, -0.125], [0, 1.135, -0.125]], [0.026, 0.021], { seg: 1, sides: 7, round: false }), C.fluff, 'shrine');
    // ruff of nettle leaves, saw-edged
    const saw = [0.42, 1, 0.68, 0.96, 0.5, 0.6, 0]; for (const i of [0, 1, 2, 4, 5, 6]) { const a = ((i + 0.5) / 7) * TAU, ca = Math.sin(a), sa = Math.cos(a), len = 0.15 + 0.03 * (i % 2); add(sheet((u, v) => { const w = 0.055 * saw[Math.round(u * 6)] * v, out = 0.055 + len * Math.sin(u * 1.25) * 0.9; return V(ca * out + sa * w, 0.795 - 0.12 * u * u + 0.018 * (1 - Math.abs(v)), sa * out - ca * w); }, 0.006, 6, 2), cells(2, (r) => (r > 3 ? C.leafLight : C.leaf), 6), 'float'); }
    add(blob([0, 0.79, 0.075], [0.062, 0.046, 0.047], { w: 7, h: 4 }), C.fluff, 'float'); add(blob([0, 0.72, 0], [0.085, 0.09, 0.08], { w: 8, h: 4 }), C.leafLight, 'float', { ink: false });
    // sash
    P.push({ geo: lathe([[0.1, -0.03], [0.116, -0.022], [0.116, 0.022], [0.1, 0.03]], 10), color: C.lacquer, bone: 'robe1', matrix: at([0, 0.655, 0]) }, { geo: blob([0, 0.655, 0.116], [0.024, 0.026, 0.012], { w: 8, h: 5 }), color: C.brass, bone: 'robe1' });
    // head: cream moth face, sepals grown down behind into a veil
    add(headG, C.cream, 'head');
    for (let i = 0; i < 6; i++) {
      const a = ((i + 0.5) / 6) * TAU, reach = [0.86, 1.36, 2.4, 2.4, 1.36, 0.86][i], sw = [0.5, 1, 0.95, 0.7, 0];
      add(sheet((u, v) => { const th = 0.04 + u * reach, half = 0.42 * sw[Math.round(u * 4)] * v / Math.max(0.35, Math.sin(th)) * (0.25 + 0.75 * Math.min(1, u * 3)), d = V(Math.sin(th) * Math.sin(a + half), Math.cos(th), Math.sin(th) * Math.cos(a + half)); const p = headG.surf(d, 0.012 + 0.008 * (1 - Math.abs(v)) + 0.016 * u * u * u); if (reach > 2) { p.y -= 0.1 * u * u * u; p.z -= 0.03 * u * u; } return p; }, 0.006, 4, 2), cells(2, (r) => (r > 2 ? C.leafLight : C.leaf), 4), 'head');
    }
    add(tube([[0, 1.03, 0.04], [0.005, 1.07, 0.034], [-0.008, 1.092, 0.025]], [0.024, 0.012, 0.007], { seg: 2, sides: 5, round: false }), C.leafLight, 'head', { ink: false });
    for (const [q, f, L] of [[1, eF[0], 'L'], [-1, eF[1], 'R']]) {
      const almond = (t) => [Math.cos(t) * (1.06 + 0.08 * q * Math.sin(t)), Math.sin(t) * (Math.sin(t) > 0 ? 0.8 : 0.96)];
      P.push(...eye(f, 'eye' + L, { rx: 0.043, ry: 0.049, iris: 0x9c3a34, low: 0xffc64a, pupil: 0x2a0e22, ink: 0x2a1220, ps: 0.54, rim: 0.0055, dome: 0.011, glint: 1.1, lash: 0.9, shape: almond, seg: 16 }), ...lidLines(f, q, 0.046, 0.046, { color: 0x2a1220, w: 0.0105 }));
      for (const [x0, y0, x1, y1] of [[0.034, 0.024, 0.066, 0.042], [0.042, 0.01, 0.07, 0.018]]) P.push({ geo: stroke(f, [[x0 * q, y0], [x1 * q, y1]], [0.011, 0.001], { lift: 0.007, seg: 2 }), color: 0x2a1220, bone: 'eye' + L, ink: false }); // lashes
      P.push({ geo: stroke(f, [[-0.028 * q, 0.056], [0, 0.066], [0.034 * q, 0.058]], [0.003, 0.012, 0.003], { lift: 0.009, seg: 5 }), color: 0x6a2f3a, bone: 'brow' + L, ink: false });
    }
    add(patch(facing(headG, 0, 0.42), 0.013, 0.021, { lift: 0.0035, seg: 10, shape: (t) => { const c = Math.cos(t), q = Math.sin(t); return [c * (q > 0 ? (1 - q) ** 0.7 * 1.02 : 1), q > 0 ? q * 1.5 : q]; } }), 0xe9762e, 'head', { ink: false }); // the painted flame has moved to her brow
    add(stroke(M, [[-0.021, 0.007], [-0.01, -0.001], [0, -0.003], [0.01, -0.001], [0.021, 0.007]], [0.002, 0.007, 0.007, 0.002], { lift: 0.003, seg: 8 }), 0x8a2f4a, 'mouth', { ink: false });
    add(patch(M, 0.02, 0.021, { lift: 0.0032, seg: 14, shape: (t) => { const c = Math.cos(t), y = Math.sin(t); return [c, y > 0 ? y * 0.3 : y]; } }), 0x5a1a38, 'maw', { ink: false }); add(patch(M, 0.011, 0.008, { y: -0.01, lift: 0.0046, seg: 8 }), 0xff8a86, 'maw', { ink: false });
    for (const [az, el, q] of [[0.6, -0.33, 0.007], [0.74, -0.24, 0.0055], [0.48, -0.38, 0.005]]) for (const o of [1, -1]) add(patch(facing(headG, az * o, el), q, q, { lift: 0.0035, seg: 6 }), 0xe8a030, 'head', { ink: false }); // pollen freckles
    // hem and tassel
    add(lathe([[0.185, -0.014], [0.205, -0.008], [0.205, 0.008], [0.18, 0.016]], 12), C.lacquer, 'robe2', { matrix: at([0, 0.245, -0.015]) });
    add(tube([[0, 0.25, -0.02], [0, 0.165, -0.02]], 0.006, { seg: 1, sides: 4, round: false }), C.brass, 'tassel1', { ink: false }); add(blob([0, 0.16, -0.02], [0.024, 0.021, 0.024], { w: 7, h: 5 }), C.brass, 'tassel1'); P.push({ geo: tube([[0, 0.155, -0.02], [0, 0.1, -0.022], [0, 0.03, -0.022]], [0.018, 0.028, 0.036], { seg: 3, sides: 8, round: false }), color: cells(8, (r, c) => (c % 2 ? C.vein : C.petal)), chain: ['tassel1', 'tassel2'] });
    return P;
  }, { ink: 2.2 });

  // everything lit from inside: the pleated paper of the robe, the walls of the shrine, its doorway
  const paper = s.skin(() => {
    const prof = [], N = 10; for (let i = 0; i <= N; i++) { const u = i / N, r = 0.19 - 0.045 * Math.sin(u * 1.7) - 0.055 * u; prof.push([r * (i % 2 ? 1 : 0.93), 0.25 + 0.39 * u]); }
    const P = [{ geo: lathe(prof, 12), color: cells(12, (r) => (r < 2 ? 0xf08a45 : r % 2 ? 0xffd9a0 : 0xffc98a)), chain: ['robe1', 'robe2'] }, { geo: solid(new THREE.BoxGeometry(0.28, 0.3, 0.24)), color: 0xffe0a8, bone: 'shrine', matrix: at([0, 1.19, -0.28]) }, { geo: solid(new THREE.BoxGeometry(0.13, 0.1, 0.13)), color: 0xffd08a, bone: 'shrine', matrix: at([0, 1.52, -0.28]), ink: false }];
    const leaf = (f, k, bone) => [{ geo: patch(f, 0.036 * k, 0.06 * k, { lift: 0.004, seg: 14, shape: (t) => { const j = 0.72 + 0.28 * Math.abs(Math.sin(t * 5)); return [Math.cos(t) * j * (1 - 0.45 * Math.sin(t)), Math.sin(t)]; } }), color: 0xb0432a, ink: false, ...bone }, { geo: stroke(f, [[0, -0.08 * k], [0, -0.05 * k]], 0.008 * k, { lift: 0.003, seg: 1 }), color: 0xb0432a, ink: false, ...bone }];
    const R = blob([0, 0.43, 0], [0.168, 0.4, 0.168], { w: 6, h: 4 }); P.push(...leaf(facing(R, 0, 0.0), 1.15, { chain: ['robe1', 'robe2'] })); for (const y of [1, -1]) P.push(...leaf(plane([0.14 * y, 1.19, -0.28], 0, y * Math.PI / 2, 0), 1.2, { bone: 'shrine' })); P.push(...leaf(plane([0, 1.19, -0.4], 0, Math.PI, 0), 1.4, { bone: 'shrine' }));
    P.push({ geo: patch(plane([0, 1.18, -0.148]), 0.068, 0.104, { lift: 0.002, seg: 16, rings: 1, shape: (t) => { const c = Math.cos(t), q = Math.sin(t); return [c, q > 0 ? q : Math.max(-1, q * 2.4)]; } }), color: 0xd9581f, bone: 'shrine', ink: false }, { geo: patch(plane([0, 1.17, -0.147]), 0.046, 0.07, { lift: 0.004, seg: 12 }), color: 0xff9a3c, bone: 'shrine', ink: false });
    return P;
  }, { ink: 2.2, unlit: true });
  const flame = (p, k, bone) => ({ geo: blob(p, [0.02 * k, 0.034 * k, 0.02 * k], { w: 6, h: 4, f: (q, d) => { if (d.y > 0) { q.x *= 1 - d.y * 0.6; q.z *= 1 - d.y * 0.6; q.y *= 1.5; } } }), color: (x, y) => (y < p[1] ? 0xff9a3c : 0xfff0b8), bone }), flames = s.skin(() => [...mirror([flame([0.345, 1.23, 0.22], 1.2, 'wickL2'), flame([0.194, 1.292, 0.063], 0.85, 'wickL2')]), flame([0, 1.165, -0.125], 0.95, 'shrine'), flame([0, 1.725, -0.28], 0.9, 'shrine')], { ink: 1.6, inkColor: 0x8a3a1c, unlit: true });
  const aura = halo(rig, 'shrine', 0xffb45a, 1.1, 0.5), under = halo(rig, 'robe2', 0xffb45a, 0.9, 0.3); aura.position.set(0, 0.35, 0.08);

  rig.anchor('mouth', 'head', 0, 0.03, 0.16); rig.anchor('chest', 'float', 0, -0.04, 0.16); rig.anchor('head', 'head', 0, 0.3, 0); rig.anchor('feet', 'body');

  let blaze = 0, wane = 0, extra = 0, say = 0, talk = 0, ring = 0, pane = 0, glass = 0; const open = (k) => { say = Math.max(say, k); }, each = (fn) => { fn(1, 'L'); fn(-1, 'R'); };
  // the great windows: fold positive brings them round in front like shutters, negative lays them back along the shrine
  const wing = (b, fold, lift, tip = fold) => each((q, L) => { b['wing' + L + '1'].rotation.y -= q * fold; b['wing' + L + '1'].rotation.z += q * lift; b['wing' + L + '2'].rotation.y -= q * tip * 0.45; b['low' + L + '1'].rotation.y -= q * fold * 0.85; b['low' + L + '1'].rotation.z += q * lift * 0.6; b['low' + L + '2'].rotation.y -= q * tip * 0.35; });
  const flap = (b, t, w, hz, amp) => { const p = t * hz * TAU; wing(b, w * amp * Math.sin(p), w * amp * 0.55 * Math.sin(p + 0.7), w * amp * 1.3 * Math.sin(p - 1.1)); };
  const lids = (b, a) => { b.eyeL.scale.y -= a; b.eyeR.scale.y -= a; }, brows = (b, tilt, y = 0) => { b.browL.rotation.z += tilt; b.browR.rotation.z -= tilt; b.browL.position.y += y; b.browR.position.y += y; };
  const wicks = (b, x, z) => each((q, L) => { b['wick' + L + '1'].rotation.x += x; b['wick' + L + '2'].rotation.x += x * 1.3; b['wick' + L + '1'].rotation.z += q * z; b['wick' + L + '2'].rotation.z += q * z * 1.3; });
  const robe = (b, x, z, flare = 0) => { b.robe1.rotation.x += x * 0.6; b.robe2.rotation.x += x; b.robe1.rotation.z += z * 0.6; b.robe2.rotation.z += z; b.tassel1.rotation.x += x * 1.3; b.tassel1.rotation.z += z * 1.3; b.tassel2.rotation.x += x * 1.5; b.tassel2.rotation.z += z * 1.5; b.trainB1.rotation.x += x * 0.7 + flare; b.trainB2.rotation.x += x * 1.1 + flare * 0.8; b.trainB1.rotation.z += z * 0.6; each((q, L) => { b['coat' + L + '1'].rotation.x += x * 0.7; b['coat' + L + '2'].rotation.x += x; b['coat' + L + '1'].rotation.z += z * 0.6 + q * flare; b['coat' + L + '2'].rotation.z += z + q * flare * 0.8; }); };
  const arms = (b, out, up) => each((q, L) => { b['arm' + L].rotation.z += q * out; b['arm' + L].rotation.x -= up; b['hand' + L].rotation.y += q * out * 0.9; b['hand' + L].rotation.x -= up * 0.4; });
  const FLY = 0.07; // how far off the ground her tassel hangs
  rig.clip('idle', (b, t, k, w) => { // hangs in the air as if hung there; tips her head at one of her own bells; looks up now and then to see that the candle is still in
    const p = (t / 7.2) * TAU, up = Math.max(0, Math.sin(t * 0.5 - 1.3)) ** 6, hark = Math.max(0, Math.sin(t * 0.5 + 1.1)) ** 10; b.float.position.y += w * (FLY + 0.035 * wave(t, 1 / 3.6)); b.float.position.x += w * 0.035 * Math.sin(p); b.float.rotation.z -= w * 0.03 * Math.sin(p + 0.5); flap(b, t, w, 0.55, 0.17); wing(b, w * -0.08, w * 0.04 * wave(t, 1 / 3.6, -0.4));
    b.head.rotation.z += w * (0.05 * wave(t, 1 / 7.2, 0.6) - 0.24 * hark); b.head.rotation.x += w * (0.05 + 0.03 * wave(t, 1 / 3.6, -0.8) - 0.3 * up); b.head.rotation.y += w * (0.16 * Math.sin(p * 0.5) * (1 - up) + 0.2 * hark); b.shrine.rotation.x += w * (0.018 * wave(t, 1 / 3.6, -1) + 0.05 * up); b.shrine.rotation.z += w * 0.03 * Math.sin(p - 0.4);
    robe(b, w * 0.05 * wave(t, 1 / 3.6, -1.2), w * 0.06 * Math.sin(p - 0.9), w * 0.02 * wave(t, 1 / 3.6, -0.6)); wicks(b, w * (0.06 * wave(t, 1 / 3.6, -1.6) - 0.12 * up), w * 0.04 * wave(t, 1 / 3.6, -0.4)); arms(b, w * 0.04 * wave(t, 1 / 3.6), w * (0.04 * wave(t, 1 / 3.6, -0.5) + 0.2 * up)); lids(b, w * (0.1 + 0.2 * hark)); brows(b, w * -0.1 * up, w * 0.007 * up); blaze = Math.max(blaze, w * 0.4 * up); ring = Math.max(ring, w * 0.6 * hark);
  });
  const drift = (lean, hz, amp) => (b, t, k, w) => { const p = k * TAU, f = t * hz * TAU; b.float.rotation.x += w * lean; b.head.rotation.x -= w * lean * 0.8; b.shrine.rotation.x -= w * lean * 0.25; flap(b, t, w, hz, amp); wing(b, w * -lean * 0.7, w * 0.08); b.float.position.y += w * (FLY + 0.04 + lean * 0.12 + 0.035 * Math.sin(f - 1.6)); b.float.rotation.z += w * 0.04 * Math.sin(p); robe(b, w * (lean * 0.8 + 0.07 * Math.sin(f - 2.4)), w * 0.07 * Math.sin(p - 1), w * (0.05 + 0.05 * Math.sin(f - 2))); wicks(b, -w * lean * 0.7, w * 0.05 * Math.sin(f)); arms(b, 0, w * 0.1 * lean); ring = Math.max(ring, w * 0.35 * (1 + lean)); };
  rig.clip('walk', drift(0.17, 1.667, 0.3)); rig.clip('run', drift(0.42, 2.5, 0.42));
  rig.clip('attack', (b, t, k, w) => { // draws up, shuts all four windows before her like doors, and comes through them
    const wind = bump(k, 0, 0.3, 0.44), hit = bump(k, 0.38, 0.5, 0.92), r = settle(k, 0.54, 3.2, 6); wing(b, w * (1.25 * wind - 0.85 * hit - 0.2 * r), w * (0.16 * wind - 0.12 * hit + 0.12 * r), w * (0.9 * wind - 1.3 * hit)); b.float.position.z += w * (-0.3 * wind + 0.8 * hit); b.float.position.y += w * (FLY + 0.24 * wind - 0.02 * hit); b.float.rotation.x += w * (-0.26 * wind + 0.5 * hit); b.head.rotation.x += w * (0.22 * wind - 0.4 * hit); b.shrine.rotation.x += w * (0.05 * wind - 0.16 * hit + 0.08 * r); robe(b, w * (0.3 * wind + 0.55 * hit + 0.3 * r), 0, w * (-0.05 * wind + 0.3 * hit)); arms(b, w * (0.95 * hit), w * (0.3 * wind + 0.5 * hit)); wicks(b, w * (-0.3 * wind + 0.5 * hit + 0.2 * r), w * 0.12 * hit); lids(b, w * 0.3 * Math.max(wind, hit)); brows(b, w * 0.42 * Math.max(wind, hit), -w * 0.007 * Math.max(wind, hit)); blaze = Math.max(blaze, w * hit); pane = Math.max(pane, w * hit); open(w * hit); ring = Math.max(ring, w * (0.4 * wind + 1.6 * hit));
  });
  rig.clip('energy', (b, t, k, w) => { // bows, so that the shrine is the tallest thing there; it kindles; the light goes out along every pane and all the bells go
    const wind = bump(k, 0, 0.32, 0.5), hit = ramp01(k, 0.4, 0.54) * (1 - ramp01(k, 0.8, 1)), r = settle(k, 0.52, 2.6, 5), sh = Math.sin(t * 46) * bump(k, 0.12, 0.38, 0.5); wing(b, w * (0.75 * wind - 0.14 * hit - 0.1 * r), w * (-0.22 * wind + 0.3 * hit + 0.1 * r)); b.float.position.y += w * (FLY - 0.02 * wind + 0.2 * hit); b.float.position.x += w * 0.005 * sh; b.float.rotation.x += w * (0.34 * wind - 0.16 * hit); b.head.rotation.x += w * (0.42 * wind - 0.2 * hit); b.shrine.rotation.x += w * (0.2 * wind + 0.04 * hit); b.shrine.position.y += w * (0.05 * hit); b.shrine.scale.addScalar(w * (-0.04 * wind + 0.15 * hit + 0.05 * r)); robe(b, w * (0.1 * wind - 0.1 * hit), 0, w * (-0.06 * wind + 0.32 * hit + 0.1 * r)); arms(b, w * 1.15 * hit, w * (0.1 * wind + 0.75 * hit)); lids(b, w * bump(k, 0.04, 0.32, 0.47)); brows(b, w * (0.12 * wind - 0.16 * hit), w * 0.009 * hit); wicks(b, w * (0.35 * wind - 0.15 * hit), w * 0.22 * hit); blaze = Math.max(blaze, w * Math.max(wind * 0.4, 1.35 * hit)); pane = Math.max(pane, w * 1.25 * hit); open(w * hit); ring = Math.max(ring, w * 2 * hit);
  });
  rig.clip('hurt', (b, t, k, w) => { const h = bump(k, 0, 0.16, 1), r = settle(k, 0.05, 3.3, 5); b.float.position.z -= w * 0.24 * h; b.float.position.y += w * FLY; b.float.rotation.x -= w * 0.24 * h; b.float.rotation.z += w * 0.2 * r; wing(b, w * (0.55 * h + 0.2 * r), w * (0.14 * h + 0.1 * r)); b.head.rotation.x += w * 0.25 * h; b.head.rotation.z += w * 0.22 * r; b.shrine.rotation.x -= w * 0.12 * h; b.shrine.rotation.z += w * 0.12 * r; robe(b, w * -0.35 * h, w * 0.35 * r, w * 0.1 * h); arms(b, w * 0.3 * h, w * 0.6 * h); wicks(b, -w * 0.4 * h, w * 0.25 * r); lids(b, w * 1.1 * bump(k, 0, 0.08, 0.76)); rig.ow += w * h * 1.5; brows(b, w * -0.35 * h, w * 0.005 * h); wane = Math.max(wane, w * h * (0.3 + 0.4 * Math.abs(Math.sin(t * 40)))); ring = Math.max(ring, w * 1.4 * h); });
  rig.clip('faint', (b, t, k, w) => { // the candle gutters, she drifts down in three long swings, kneels, and the windows are laid flat over her
    const dn = ramp01(k, 0.12, 0.72), sw = Math.sin(k * TAU * 1.4) * (1 - dn), kn = ramp01(k, 0.5, 0.8), r = settle(k, 0.76, 2.6, 8); b.float.position.y += w * (FLY * (1 - dn) - 0.5 * kn + 0.02 * r); b.float.position.x += w * 0.16 * sw; b.float.rotation.z += w * (0.24 * sw + 0.06 * kn); b.float.rotation.x += w * (0.34 * kn + 0.03 * r); b.head.rotation.x += w * (0.5 * kn + 0.1 * dn); b.head.rotation.z += w * 0.16 * kn; b.shrine.rotation.x += w * (-0.12 * kn + 0.04 * r); b.shrine.rotation.z += w * (0.08 * kn + 0.05 * r);
    b.robe1.scale.y -= w * 0.6 * kn; b.robe1.scale.x += w * 0.3 * kn; b.robe1.scale.z += w * 0.3 * kn; b.robe1.rotation.x -= w * 0.34 * kn; b.tassel1.scale.addScalar(-w * 0.6 * kn); b.tassel1.rotation.x += w * 1.3 * kn; each((q, L) => { b['coat' + L + '1'].rotation.x -= w * 0.3 * kn; b['coat' + L + '1'].rotation.z += w * q * 0.5 * kn; b['coat' + L + '1'].scale.y -= w * 0.45 * kn; }); b.trainB1.rotation.x += w * 0.5 * kn; b.trainB1.scale.y -= w * 0.4 * kn;
    wing(b, w * (0.3 * sw - 0.13 * kn + 0.03 * r), w * (0.2 * (1 - dn) * ramp01(k, 0, 0.15) - 0.12 * kn), w * (0.3 * sw - 0.2 * kn)); each((q, L) => { b['wing' + L + '1'].rotation.x -= w * 1.62 * kn; b['low' + L + '1'].rotation.x -= w * 1.66 * kn; b['low' + L + '1'].rotation.z += w * q * 0.35 * kn; }); wicks(b, w * 0.5 * kn, -w * 0.15 * kn); arms(b, w * 0.2 * kn, 0); lids(b, w * ramp01(k, 0, 0.22)); brows(b, w * -0.3 * dn); wane = Math.max(wane, w * Math.max(ramp01(k, 0.1, 0.62), bump(k, 0, 0.05, 0.12))); ring = Math.max(ring, w * bump(k, 0.7, 0.8, 1));
  });
  rig.clip('happy', (b, t, k, w) => { // goes once round, coat flying, every bell going
    const e = ramp01(k, 0, 0.12) * (1 - ramp01(k, 0.88, 1)), a = k * TAU * 2, sp = ramp01(k, 0.12, 0.66), v = bump(k, 0.12, 0.4, 0.72); b.float.position.y += w * (FLY + e * (0.13 + 0.05 * Math.sin(a * 2))); b.float.rotation.y += w * TAU * sp; b.float.rotation.z -= w * e * 0.09 * Math.sin(a); wing(b, w * (-0.12 * v), w * (0.14 * e + 0.16 * e * Math.sin(a * 3))); b.head.rotation.z += w * e * 0.16 * Math.sin(a * 1.5); b.head.rotation.x -= w * e * 0.08; robe(b, 0, w * e * 0.12 * Math.sin(a - 1), w * (0.38 * v + 0.1 * e)); arms(b, w * e * 0.7, w * e * 0.5); wicks(b, w * e * 0.12 * Math.sin(a * 3), w * e * 0.16); lids(b, w * bump(k, 0.06, 0.2, 0.96)); rig.joy += w * e; brows(b, w * e * -0.12, w * e * 0.008); blaze = Math.max(blaze, w * e * 0.6); pane = Math.max(pane, w * e * 0.4); open(w * e); ring = Math.max(ring, w * 1.8 * e);
  });
  rig.clip('appear', (b, t, k, w) => { // a lit shrine comes down out of the dark with its shutters closed; they open, and there is somebody in
    const q = 1 - ramp01(k, 0, 0.42), op = 1 - ramp01(k, 0.4, 0.62), r = settle(k, 0.6, 2.4, 5); b.float.position.y += w * (FLY + 0.7 * q); b.body.scale.addScalar(-w * 0.8 * q); b.float.rotation.y -= w * 1.4 * q; wing(b, w * (1.4 * op - 0.22 * r), w * (0.1 * op + 0.08 * r), w * 1.1 * op); b.head.rotation.x += w * 0.5 * op; arms(b, w * 0.8 * bump(k, 0.46, 0.62, 0.92), w * 0.4 * bump(k, 0.46, 0.62, 0.92)); lids(b, w * op); brows(b, 0, w * 0.008 * bump(k, 0.5, 0.64, 1)); robe(b, 0, 0, w * (0.18 * r - 0.05 * op)); blaze = Math.max(blaze, w * bump(k, 0.1, 0.6, 1)); pane = Math.max(pane, w * bump(k, 0.46, 0.62, 1)); open(w * bump(k, 0.56, 0.68, 0.9)); ring = Math.max(ring, w * (0.6 * q + 1.2 * bump(k, 0.44, 0.6, 0.9)));
  });
  rig.clip('sleep', (b, t, k, w) => { // windows drawn back about the shrine, one light left on
    const br = wave(t, 1 / 4); b.float.position.y += w * (FLY * 0.7 + 0.022 * br); wing(b, w * (-1.02 + 0.03 * br), w * -0.2, w * -0.7); b.head.rotation.x += w * (0.34 + 0.03 * br); b.head.rotation.z += w * 0.1; robe(b, w * 0.025 * br, 0, w * -0.03); wicks(b, w * 0.3, 0); lids(b, w); brows(b, w * -0.15); wane = Math.max(wane, w * (0.5 - 0.1 * br)); });
  stand(s, touch(body, ['tassel1', 'tassel2', 'robe2', 'float', 'head', 'handL', 'handR', 'shrine'], 12), true); stand(s, touch(wings, ['wingL2', 'wingR2', 'lowL2', 'lowR2', 'lowL1', 'lowR1'], 10), true);
  faces(rig, { every: 4.6 });
  const BELLS = ['bellL', 'bellR', 'bellBL', 'bellBR'], sw = BELLS.map(() => [0, 0, 0, 0]), last = { x: 0, z: 0, rx: 0, rz: 0 }, tint = new THREE.Color(1.04, 1, 0.97);
  rig.tick((t, dt, r) => { // candle flicker, bells that hang and swing, glass that shivers
    const B = r.bones, e = Math.min(1, dt * 12), f = 0.9 + 0.07 * Math.sin(t * 9.1) + 0.045 * Math.sin(t * 23.7 + 1), g = 1 - 0.82 * Math.min(1, wane), hit = r._flash / (r._flashLen || 1); extra += (blaze - extra) * e; glass += (pane - glass) * Math.min(1, dt * 9);
    paper.material.color.copy(tint).multiplyScalar(g * f * (1 + extra * 0.4)); flames.material.color.setScalar(g * (1 + extra * 0.3)); wings.material.color.setScalar((0.9 + 0.04 * (f - 0.9) * 10) * (1 - 0.5 * Math.min(1, wane)) * (1 + 0.42 * glass) + 1.1 * hit); if (r.telling === 'dark') wings.material.color.multiply(DUSK);
    aura.material.opacity = g * f * (0.34 + 0.42 * extra); aura.scale.setScalar(1.05 + 0.8 * extra); under.material.opacity = g * f * (0.2 + 0.2 * extra); under.scale.setScalar(0.8 + 0.4 * extra);
    talk += (say - talk) * Math.min(1, dt * 22); const wide = talk > 0.12; B.mouth.scale.setScalar(wide ? 0.001 : 1); B.maw.scale.set(wide ? 0.65 + 0.35 * talk : 0.001, wide ? 0.25 + 0.75 * talk : 0.001, wide ? 1 : 0.001);
    const F = B.float, dx = (F.position.x - last.x) * 9, dz = (F.position.z - last.z) * 9, lean = F.rotation.x + B.shrine.rotation.x, roll = F.rotation.z + B.shrine.rotation.z; last.x = F.position.x; last.z = F.position.z;
    BELLS.forEach((n, i) => { const q = sw[i], h = Math.min(dt, 0.033); q[2] += (-90 * (q[0] + lean) - 5 * q[2]) * h - dz * 2 + ring * 60 * h * Math.sin(t * (13 + i) + i * 2); q[3] += (-90 * (q[1] + roll) - 5 * q[3]) * h + dx * 2 + ring * 60 * h * Math.cos(t * (12 + i) + i); q[0] = clamp(q[0] + q[2] * h, -1.1, 1.1); q[1] = clamp(q[1] + q[3] * h, -1.1, 1.1); B[n].rotation.x += q[0]; B[n].rotation.z += q[1]; });
    for (const [i, n] of ['wingL2', 'wingR2', 'lowL2', 'lowR2'].entries()) { B[n].rotation.x += 0.045 * Math.sin(t * 5.3 + i * 1.7) * (1 - 0.6 * Math.min(1, wane)); B[n].rotation.y += 0.03 * Math.sin(t * 8 + i * 2.3); } blaze = wane = say = ring = pane = 0;
  });
  return rig;
}
const DUSK = new THREE.Color(0.72, 0.6, 1);
