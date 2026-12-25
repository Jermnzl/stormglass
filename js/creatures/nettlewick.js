// Nettlewick: a moth-ish shrine spirit. Pressed sea-thrift petals for wings, lit wicks for feelers, and a roofed paper lantern for a tail.
import * as THREE from 'three';
import { Rig, wave, bump, ramp01 } from './rig.js';
import { Sculpt, blob, tube, lathe, sheet, facing, patch, stroke, eye, lidLines, faceBones, faces, mirror, settle, halo, cells, fade, stand, touch, at } from './sulkie.js';

const C = { petal: 0xf26a9e, deep: 0xc93d7e, vein: 0xb93577, blush: 0xffc3d6, rim: 0xffeef2, leaf: 0x2f7a48, leafLight: 0x86bf4a, cream: 0xfff1d4, lacquer: 0x43213c, brass: 0xe9ae3c, fluff: 0xfffaf0, coral: 0xf59a86 };
const TAU = Math.PI * 2, V = (x, y, z) => new THREE.Vector3(x, y, z);

export function build({ quality = 'med' } = {}) {
  const rig = new Rig({ id: 'nettlewick', height: 0.72, radius: 0.36, durs: { attack: 0.8, energy: 1.2, faint: 1.3 } }), s = new Sculpt(rig, quality);
  // hovers: everything hangs from `float`
  s.joint('float', 'body', [0, 0.4, 0]).joint('head', 'float', [0, 0.45, 0.01]);
  s.joint('lamp', 'float', [0, 0.355, -0.02]).joint('tassel1', 'lamp', [0, 0.118, -0.045]).joint('tassel2', 'tassel1', [0, 0.07, -0.05]);
  s.pair('wingL1', 'float', [0.035, 0.42, -0.045]).pair('wingL2', 'wingL1', [0.18, 0.535, -0.07]).pair('lowL1', 'float', [0.035, 0.385, -0.045]).pair('lowL2', 'lowL1', [0.15, 0.32, -0.06]);
  s.pair('wickL1', 'head', [0.035, 0.575, 0.03]).pair('wickL2', 'wickL1', [0.075, 0.66, 0.045]).pair('armL', 'float', [0.045, 0.39, 0.045]);
  const headG = blob([0, 0.498, 0.025], [0.124, 0.088, 0.1], { w: 18, h: 11, f: (p, d) => { p.y -= 0.02 * d.x * d.x; p.x *= 1 + 0.08 * Math.max(0, -d.y); } }), eAz = 0.66, eEl = -0.04;
  const eF = [facing(headG, eAz, eEl), facing(headG, -eAz, eEl)], M = facing(headG, 0, -0.42); faceBones(s, 'head', eF[0], eF[1], eAz, [0.0, 0.056]); s.joint('mouth', 'head', M.origin).joint('maw', 'head', M(0, 0));

  // a fan-shaped petal grown from the shoulder: round lip with one nick in it, soft ruffle, slightly cupped
  const petal = (o, ang, len, wid, back, cup) => (u, v) => {
    const w = wid * (0.13 + 0.87 * Math.pow(Math.sin(Math.min(1, u) * Math.PI * 0.5), 0.85)), lip = 1 - 0.32 * Math.pow(Math.abs(v), 2.3) - 0.13 * Math.exp(-((v / 0.15) ** 2)) + 0.022 * Math.cos(v * 12), L = len * u * (1 + (lip - 1) * u * u), a = ang + 0.2 * u * (ang > 0 ? 1 : -0.6), ca = Math.cos(a), sa = Math.sin(a);
    return V(o[0] + ca * L - sa * v * w, o[1] + sa * L + ca * v * w, o[2] - back * u + cup * (1 - v * v) * u * 0.6 + 0.012 * u * u * Math.sin(v * 8));
  };
  const O1 = [0.03, 0.42, -0.045], O2 = [0.03, 0.385, -0.05], UP = petal(O1, 0.62, 0.345, 0.16, 0.05, 0.045), LOW = petal(O2, -0.5, 0.245, 0.118, 0.035, 0.035);
  const dyed = (o, len) => fade((x, y, z) => Math.hypot(x - o[0], y - o[1]) / len, [[0.1, C.cream], [0.24, C.deep], [0.5, C.petal], [0.74, C.petal], [0.86, C.blush], [0.95, C.rim]]);
  const both = (fn, make, chain) => [1, -1].flatMap((sd) => make((u, v, l) => { const p = fn(u, v); p.z += l; return p; }, sd * 0.0085).map((p) => ({ ...p, chain, ink: false, flip: sd < 0 })));
  // pressed veins and one painted flame, inked on both faces
  const marks = (fn, chain, big) => both(fn, (f, l) => [...[[[0.14, 0], [0.5, 0.0], [0.82, 0.0]], [[0.18, 0.14], [0.48, 0.34], [0.8, 0.5]], [[0.18, -0.14], [0.48, -0.34], [0.8, -0.5]], [[0.3, 0.5], [0.52, 0.66], [0.7, 0.76]], [[0.3, -0.5], [0.52, -0.66], [0.7, -0.76]]].map((pts, i) => ({ geo: stroke(f, pts, [0.05, i ? 0.06 : 0.08, 0.008], { lift: l, seg: 5 }), color: C.vein })),
    ...(big ? [[0.105, 0.2, 0xe9762e, 1.5], [0.066, 0.12, 0xffe08a, 2.2]].map(([a, b, color, k]) => ({ geo: patch(f, a, b, { x: 0.6 - (k > 2 ? 0.012 : 0), y: 0.0, lift: l * k, seg: 14, shape: (t) => { const c = Math.cos(t), q = Math.sin(t); return [c > 0 ? c * 1.5 : c, q * (c > 0 ? (1 - c) ** 0.7 * 1.02 : 1)]; } }), color })) : [])], chain);

  const body = s.skin(() => {
    const P = [], add = (geo, color, bone, o) => P.push({ geo, color, bone, ...o });
    P.push(...mirror([
      { geo: sheet(UP, 0.006, 7, 8), color: dyed(O1, 0.345), smooth: true, chain: ['wingL1', 'wingL2'] }, ...marks(UP, ['wingL1', 'wingL2'], true),
      { geo: sheet(LOW, 0.006, 6, 6), color: dyed(O2, 0.245), smooth: true, chain: ['lowL1', 'lowL2'] }, ...marks(LOW, ['lowL1', 'lowL2'], false),
      // wicks: waxed cord with nettle barbs
      { geo: tube([[0.03, 0.565, 0.03], [0.05, 0.63, 0.03], [0.088, 0.675, 0.05], [0.128, 0.685, 0.085]], [0.009, 0.0075, 0.007, 0.006], { seg: 8, sides: 5 }), color: C.lacquer, chain: ['wickL1', 'wickL2'] },
      { geo: tube([[0.052, 0.635, 0.03], [0.036, 0.665, 0.028]], [0.006, 0.001], { seg: 1, sides: 4, round: false }), color: C.leafLight, bone: 'wickL1', ink: false }, { geo: tube([[0.078, 0.668, 0.043], [0.07, 0.7, 0.045]], [0.006, 0.001], { seg: 1, sides: 4, round: false }), color: C.leafLight, bone: 'wickL2', ink: false },
      { geo: tube([[0.105, 0.683, 0.065], [0.104, 0.713, 0.072]], [0.006, 0.001], { seg: 1, sides: 4, round: false }), color: C.leafLight, bone: 'wickL2', ink: false },
      // clasped leaf-mitts
      { geo: tube([[0.045, 0.4, 0.04], [0.065, 0.365, 0.075], [0.035, 0.352, 0.105]], [0.014, 0.014, 0.02], { seg: 4, sides: 6 }), color: C.leaf, bone: 'armL' },
      { geo: patch(facing(headG, 0.72, -0.56), 0.019, 0.011, { lift: 0.003, seg: 10 }), color: C.coral, bone: 'head', ink: false },
      { geo: blob([0.05, 0.43, 0.022], [0.05, 0.034, 0.048], { w: 9, h: 6, f: (p, d) => p.multiplyScalar(1 + 0.1 * Math.sin(d.x * 9 + d.y * 7)) }), color: C.fluff, bone: 'float' },
    ]));
    // soft body, then a ruff of nettle leaves with saw-tooth edges
    add(blob([0, 0.385, -0.005], [0.062, 0.062, 0.058], { w: 12, h: 8 }), C.leafLight, 'float'); add(blob([0, 0.428, 0.05], [0.042, 0.034, 0.034], { w: 9, h: 6 }), C.fluff, 'float');
    const saw = [0.42, 1, 0.72, 0.98, 0.6, 0.72, 0.34, 0.4, 0]; // width of each leaf row
    for (let i = 0; i < 7; i++) {
      const a = ((i + 0.5) / 7) * TAU, ca = Math.sin(a), sa = Math.cos(a), len = 0.105 + 0.02 * (i % 2);
      add(sheet((u, v) => { const w = 0.034 * saw[Math.round(u * 8)] * v, out = 0.04 + len * Math.sin(u * 1.25) * 0.88, y = 0.408 - 0.09 * u * u - 0.006 + 0.012 * (1 - Math.abs(v)); return V(ca * out + sa * w, y, sa * out - ca * w); }, 0.004, 8, 2), cells(2, (r) => (r > 5 ? C.leafLight : C.leaf), 8), 'float');
    }
    // head: broad cream moth face under a calyx of nettle sepals, cream showing between them
    add(headG, C.cream, 'head');
    for (let i = 0; i < 7; i++) {
      const a = i < 6 ? ((i + 0.5) / 6) * TAU : Math.PI, reach = [0.92, 1.3, 2.05, 2.05, 1.3, 0.92, 2.2][i], sw = [0.5, 0.95, 0.8, 1, 0.66, 0.74, 0.36, 0];
      add(sheet((u, v) => { const th = 0.04 + u * reach, half = 0.4 * sw[Math.round(u * 7)] * v / Math.max(0.35, Math.sin(th)) * (0.25 + 0.75 * Math.min(1, u * 3)), d = V(Math.sin(th) * Math.sin(a + half), Math.cos(th), Math.sin(th) * Math.cos(a + half)); return headG.surf(d, 0.009 + (i > 5 ? 0.006 : 0) + 0.006 * (1 - Math.abs(v)) + 0.012 * u * u * u); }, 0.005, 7, 2), cells(2, (r) => (r > 4 ? C.leafLight : C.leaf), 7), 'head');
    }
    add(tube([[0, 0.575, 0.02], [0.004, 0.605, 0.016], [-0.006, 0.622, 0.01]], [0.02, 0.01, 0.006], { seg: 3, sides: 6 }), C.leafLight, 'head'); // stalk
    for (const [q, f, L] of [[1, eF[0], 'L'], [-1, eF[1], 'R']]) {
      P.push(...eye(f, 'eye' + L, { rx: 0.042, ry: 0.046, iris: 0x9c3a34, low: 0xffc64a, pupil: 0x2a0e22, ink: 0x2a1220, ps: 0.58, rim: 0.0045, dome: 0.012, glint: 1.2 }), ...lidLines(f, q, 0.043, 0.044, { color: 0x2a1220, w: 0.0095 }));
      P.push({ geo: stroke(f, [[-0.022 * q, 0.051], [0, 0.0585], [0.022 * q, 0.054]], [0.003, 0.0105, 0.004], { lift: 0.0085, seg: 5 }), color: 0x6a2f3a, bone: 'brow' + L, ink: false });
    }
    add(stroke(M, [[-0.019, 0.008], [-0.01, -0.001], [0, -0.0035], [0.01, -0.001], [0.019, 0.008]], [0.002, 0.006, 0.006, 0.002], { lift: 0.003, seg: 8 }), 0x8a2f4a, 'mouth', { ink: false }); // small, knowing smile
    add(patch(M, 0.019, 0.02, { lift: 0.0032, seg: 14, shape: (t) => { const c = Math.cos(t), y = Math.sin(t); return [c, y > 0 ? y * 0.3 : y]; } }), 0x5a1a38, 'maw', { ink: false }); add(patch(M, 0.011, 0.008, { y: -0.0095, lift: 0.0046, seg: 10 }), 0xff8a86, 'maw', { ink: false });
    for (const [az, el, q] of [[-0.62, -0.3, 0.007], [-0.74, -0.2, 0.0055], [-0.5, -0.36, 0.005], [0.62, -0.3, 0.007], [0.74, -0.2, 0.0055], [0.5, -0.36, 0.005]]) add(patch(facing(headG, az, el), q, q, { lift: 0.0035, seg: 7 }), 0xe8a030, 'head', { ink: false }); // pollen freckles
    // lantern furniture: lacquer rings, hoops, cord and tassel
    const cap = (y, r, fl) => add(lathe(fl ? [[0, 0.02], [r * 0.7, 0.018], [r, 0.004], [r, -0.008], [0, -0.01]] : [[0, -0.02], [r * 0.7, -0.018], [r, -0.004], [r, 0.008], [0, 0.01]], 14), C.lacquer, 'lamp', { matrix: at([0, y, -0.035]) });
    cap(0.142, 0.062, false);
    add(lathe([[0, -0.004], [0.1, -0.012], [0.128, -0.012], [0.124, 0.002], [0.074, 0.018], [0.036, 0.045], [0, 0.05]], 16, { warp: (v, a) => { const c = Math.pow(Math.abs(Math.cos(2 * a)), 3), r = Math.hypot(v.x, v.z) / 0.128; v.x *= 1 + 0.2 * c * r; v.z *= 1 + 0.2 * c * r; v.y += 0.034 * c * Math.pow(r, 3); } }), cells(16, (r, c) => (r === 2 ? C.brass : C.lacquer)), 'lamp', { matrix: at([0, 0.318, -0.035], [0, Math.PI / 4, 0]) });
    add(tube([[0, 0.36, -0.02], [0, 0.345, -0.034]], [0.022, 0.018], { seg: 1, sides: 7 }), C.brass, 'lamp');
    add(tube([[0, 0.125, -0.036], [0, 0.092, -0.046]], 0.005, { seg: 2, sides: 5 }), C.brass, 'tassel1'); add(blob([0, 0.088, -0.047], [0.017, 0.015, 0.017], { w: 8, h: 6 }), C.brass, 'tassel1');
    P.push({ geo: tube([[0, 0.085, -0.047], [0, 0.05, -0.051], [0, 0.008, -0.054]], [0.013, 0.02, 0.026], { seg: 4, sides: 8, round: false }), color: cells(8, (r, c) => (c % 2 ? C.vein : C.petal)), chain: ['tassel1', 'tassel2'] });
    return P;
  }, { ink: 2.1 });

  // the lantern: pleated paper lit from inside, a pressed-leaf shadow drifting on it
  const lampC = [0, 0.2375, -0.035], prof = []; const RIB = 5; for (let i = 0; i <= RIB * 2; i++) { const u = i / (RIB * 2), y = -0.09 + 0.175 * u; prof.push([(0.056 + 0.05 * Math.pow(Math.sin(Math.PI * (0.05 + 0.9 * u)), 0.6)) * (i % 2 ? 1.0 : 0.95), y]); }
  prof.unshift([0, -0.09]); prof.push([0, 0.085]);
  const paper = s.skin(() => {
    const P = [{ geo: lathe(prof, 16), color: cells(16, (r) => (r < 2 || r > 9 ? 0xf08a45 : r % 2 ? 0xffd9a0 : 0xffc98a)), bone: 'lamp', matrix: at(lampC) }]; const R = blob(lampC, [0.107, 0.13, 0.107], { w: 6, h: 4 });
    for (const az of [0, TAU / 3, -TAU / 3]) { const f = facing(R, az, 0.02); P.push({ geo: patch(f, 0.03, 0.05, { lift: 0.003, seg: 16, shape: (t) => { const j = 0.72 + 0.28 * Math.abs(Math.sin(t * 5)); return [Math.cos(t) * j * (1 - 0.45 * Math.sin(t)), Math.sin(t)]; } }), color: 0xb0432a, bone: 'lamp', ink: false }, { geo: stroke(f, [[0, -0.066], [0, -0.04]], 0.007, { lift: 0.002, seg: 2 }), color: 0xb0432a, bone: 'lamp', ink: false }); }
    return P;
  }, { ink: 2.1, unlit: true });
  // flames on the wicks
  const flames = s.skin(() => mirror([{ geo: blob([0.137, 0.702, 0.094], [0.015, 0.026, 0.015], { w: 8, h: 7, f: (p, d) => { if (d.y > 0) { p.x *= 1 - d.y * 0.6; p.z *= 1 - d.y * 0.6; p.y *= 1.5; } } }), color: (x, y) => (y < 0.7 ? 0xff9a3c : 0xfff0b8), bone: 'wickL2' }]), { ink: 1.6, inkColor: 0x8a3a1c, unlit: true });
  const aura = halo(rig, 'lamp', 0xffb45a, 0.62, 0.5); aura.position.set(0, -0.12, -0.015);

  rig.anchor('mouth', 'head', 0, 0.01, 0.12); rig.anchor('chest', 'float', 0, -0.02, 0.08); rig.anchor('head', 'head', 0, 0.2, 0); rig.anchor('feet', 'body');

  let blaze = 0, wane = 0, extra = 0, say = 0, talk = 0; const open = (k) => { say = Math.max(say, k); }, each = (fn) => { fn(1, 'L'); fn(-1, 'R'); };
  // wings: fold = open/close about the body's own axis; positive sweeps forward
  const wings = (b, fold, lift, tip = fold) => each((sd, L) => { b['wing' + L + '1'].rotation.y -= sd * fold; b['wing' + L + '1'].rotation.z += sd * lift; b['wing' + L + '2'].rotation.y -= sd * tip * 0.5; b['low' + L + '1'].rotation.y -= sd * fold * 0.8; b['low' + L + '1'].rotation.z += sd * lift * 0.6; b['low' + L + '2'].rotation.y -= sd * tip * 0.4; });
  const flap = (b, t, w, hz, amp) => { const p = t * hz * TAU; wings(b, w * amp * Math.sin(p), w * amp * 0.35 * Math.sin(p + 0.6), w * amp * Math.sin(p - 1.0)); };
  const lids = (b, a) => { b.eyeL.scale.y -= a; b.eyeR.scale.y -= a; }, brows = (b, tilt, y = 0) => { b.browL.rotation.z += tilt; b.browR.rotation.z -= tilt; b.browL.position.y += y; b.browR.position.y += y; };
  const wicks = (b, x, z) => each((sd, L) => { b['wick' + L + '1'].rotation.x += x; b['wick' + L + '2'].rotation.x += x * 1.3; b['wick' + L + '1'].rotation.z += sd * z; b['wick' + L + '2'].rotation.z += sd * z * 1.3; });
  const swing = (b, x, z) => { b.lamp.rotation.x += x; b.lamp.rotation.z += z; b.tassel1.rotation.x += x * 1.3; b.tassel1.rotation.z += z * 1.3; b.tassel2.rotation.x += x * 1.5; b.tassel2.rotation.z += z * 1.5; };
  rig.clip('idle', (b, t, k, w) => { // drifts in a slow figure of eight, shakes out the petals, and now and then bends to see that the light is still in
    const p = (t / 4.8) * TAU, check = Math.max(0, Math.sin(t * 0.55 - 1.2)) ** 6, shake = Math.max(0, Math.sin(t * 0.83 + 0.4)) ** 18; b.float.position.y += w * (0.03 + 0.022 * wave(t, 1 / 2.4)); b.float.position.x += w * 0.022 * Math.sin(p); b.float.position.z += w * 0.012 * Math.sin(p * 2); b.float.rotation.z -= w * 0.05 * Math.sin(p + 0.5); flap(b, t, w * (1 - 0.7 * shake), 1.25, 0.3); flap(b, t, w * shake, 9, 0.22);
    b.head.rotation.z += w * 0.08 * wave(t, 1 / 4.8, 0.6); b.head.rotation.x += w * (0.05 * wave(t, 1 / 2.4, -0.8) + 0.42 * check); b.head.position.z += w * 0.02 * check; swing(b, w * (0.07 * wave(t, 1 / 2.4, -1.2) - 0.24 * check), w * 0.08 * Math.sin(p - 0.9)); wicks(b, w * (0.08 * wave(t, 1 / 2.4, -1.6) + 0.25 * check), w * 0.05 * wave(t, 1 / 2.4, -0.4)); b.armL.rotation.x -= w * (0.1 * wave(t, 1 / 2.4) + 0.3 * check); b.armR.rotation.x -= w * (0.1 * wave(t, 1 / 2.4) + 0.3 * check); lids(b, w * 0.35 * check); brows(b, w * -0.12 * check, w * 0.004 * check); blaze = Math.max(blaze, w * 0.45 * check);
  });
  const drift = (lean, hz, amp) => (b, t, k, w) => { const p = k * TAU; b.float.rotation.x += w * lean; b.head.rotation.x -= w * lean * 0.75; flap(b, t, w, hz, amp); b.float.position.y += w * (0.03 + 0.02 * lean * 4 + 0.02 * Math.sin(p - 0.6)); b.float.position.x += w * 0.03 * Math.sin(p * 0.5); b.float.rotation.z += w * 0.07 * Math.sin(p); swing(b, w * (lean * 0.9 + 0.1 * Math.sin(p - 1.2)), w * 0.12 * Math.sin(p - 1)); wicks(b, -w * lean * 0.9, w * 0.05 * Math.sin(p)); };
  rig.clip('walk', drift(0.22, 2.5, 0.42), 0.8); rig.clip('run', drift(0.5, 4, 0.55), 0.5);
  rig.clip('attack', (b, t, k, w) => { // furls into a bud, spins, lashes with all four petals
    const wind = bump(k, 0, 0.3, 0.43), hit = bump(k, 0.36, 0.49, 0.9), r = settle(k, 0.58, 3.4, 7); wings(b, w * (-1.15 * wind + 1.0 * hit + 0.4 * r), w * (0.15 * wind + 0.3 * hit)); b.float.position.z += w * (-0.13 * wind + 0.38 * hit); b.float.position.y += w * (0.03 + 0.07 * wind - 0.02 * hit); b.float.rotation.y += w * TAU * ramp01(k, 0.27, 0.58); b.float.rotation.x += w * (-0.35 * wind + 0.5 * hit); b.head.rotation.x += w * (0.2 * wind - 0.35 * hit); swing(b, w * (0.5 * wind - 0.9 * hit + 0.6 * r), 0); wicks(b, w * (-0.4 * wind + 0.7 * hit + 0.3 * r), 0); lids(b, w * 0.34 * Math.max(wind, hit)); brows(b, w * 0.5 * Math.max(wind, hit), -w * 0.007 * Math.max(wind, hit)); blaze = Math.max(blaze, w * hit * 0.8); open(w * hit);
  });
  rig.clip('energy', (b, t, k, w) => { // bows over its own light, then opens to show it
    const wind = bump(k, 0, 0.36, 0.52), hit = bump(k, 0.42, 0.56, 0.96), r = settle(k, 0.56, 2.8, 6), sh = Math.sin(t * 50) * bump(k, 0.12, 0.38, 0.5); wings(b, w * (0.95 * wind - 0.5 * hit - 0.15 * r), w * (-0.1 * wind + 0.4 * hit + 0.1 * r)); b.float.position.y += w * (0.03 - 0.03 * wind + 0.11 * hit); b.float.position.x += w * 0.004 * sh; b.float.rotation.x += w * (0.28 * wind - 0.3 * hit); b.head.rotation.x += w * (0.4 * wind - 0.16 * hit); swing(b, w * (0.25 * wind - 0.85 * hit + 0.3 * r), 0); b.lamp.scale.addScalar(w * (-0.16 * wind + 0.34 * hit + 0.08 * r)); lids(b, w * bump(k, 0.04, 0.34, 0.47)); brows(b, w * (0.15 * wind - 0.2 * hit), w * 0.007 * hit); wicks(b, w * (0.4 * wind - 0.3 * hit), w * 0.35 * hit); each((sd, L) => { b['arm' + L].rotation.z += w * sd * 1.2 * hit; b['arm' + L].rotation.x -= w * 0.7 * hit; }); blaze = Math.max(blaze, w * Math.max(wind * 0.4, 1.35 * hit)); open(w * hit);
  });
  rig.clip('hurt', (b, t, k, w) => { const h = bump(k, 0, 0.16, 1), r = settle(k, 0.05, 3.6, 5); b.float.position.z -= w * 0.15 * h; b.float.position.y += w * 0.03; b.float.rotation.x -= w * 0.35 * h; b.float.rotation.z += w * 0.35 * r; wings(b, w * (-0.7 * h + 0.3 * r), w * 0.25 * h); swing(b, w * 0.8 * h, w * 0.5 * r); wicks(b, -w * 0.5 * h, w * 0.3 * r); lids(b, w * 1.1 * bump(k, 0, 0.08, 0.76)); rig.ow += w * h * 1.5; brows(b, w * -0.35 * h, w * 0.004 * h); wane = Math.max(wane, w * h * (0.4 + 0.4 * Math.abs(Math.sin(t * 40)))); });
  rig.clip('faint', (b, t, k, w) => { // the lamp gutters; it comes down like a shed flower, one swing at a time
    const dn = ramp01(k, 0.12, 0.76), sw = Math.sin(k * TAU * 1.25) * (1 - dn), r = settle(k, 0.76, 3, 9); rig.lie += w * ramp01(k, 0.7, 0.8); b.float.position.y -= w * (0.2 * dn - 0.02 * r); b.float.position.x += w * 0.1 * sw; b.float.rotation.z += w * (0.42 * sw + 0.22 * dn); b.float.rotation.x += w * 0.3 * dn; b.lamp.rotation.x -= w * (1.62 * dn); b.lamp.scale.y -= w * 0.4 * dn; b.tassel1.rotation.x += w * 0.2 * dn; b.head.rotation.x += w * (0.3 * dn - 0.1 * r); b.head.rotation.z += w * 0.22 * dn; wings(b, w * (0.5 * sw - 0.35 * dn), w * (-0.5 * dn + 0.4 * (1 - dn) * ramp01(k, 0, 0.15))); each((sd, L) => { b['low' + L + '1'].rotation.z += w * sd * 0.75 * dn; }); wicks(b, w * 0.6 * dn, -w * 0.2 * dn); lids(b, w * ramp01(k, 0, 0.2)); brows(b, w * -0.3 * dn); wane = Math.max(wane, w * Math.max(ramp01(k, 0.08, 0.6), bump(k, 0, 0.05, 0.12)));
  });
  rig.clip('happy', (b, t, k, w) => { const e = ramp01(k, 0, 0.12) * (1 - ramp01(k, 0.88, 1)), a = k * TAU * 2; b.float.position.x += w * e * 0.1 * Math.sin(a); b.float.position.z += w * e * 0.09 * (Math.cos(a) - 1) * 0.5; b.float.position.y += w * (0.03 + e * (0.07 + 0.03 * Math.sin(a * 2))); b.float.rotation.y += w * TAU * ramp01(k, 0.1, 0.62); b.float.rotation.z -= w * e * 0.2 * Math.sin(a); flap(b, t, w * e, 5, 0.5); b.head.rotation.z += w * e * 0.18 * Math.sin(a * 1.5); swing(b, w * e * -0.25, w * e * 0.35 * Math.sin(a - 1)); wicks(b, w * e * 0.2 * Math.sin(a * 3), w * e * 0.2); lids(b, w * bump(k, 0.06, 0.2, 0.96)); rig.joy += w * e; brows(b, w * e * -0.12, w * e * 0.007); blaze = Math.max(blaze, w * e * 0.6); open(w * e); each((sd, L) => { b['arm' + L].rotation.x -= w * e * 1.0; b['arm' + L].rotation.z += w * sd * e * 0.4; }); });
  rig.clip('appear', (b, t, k, w) => { // a bud descends, then flowers
    const q = 1 - ramp01(k, 0, 0.45), op = 1 - ramp01(k, 0.36, 0.62), r = settle(k, 0.58, 2.6, 6); b.float.position.y += w * (0.03 + 0.32 * q); b.body.scale.addScalar(-w * 0.75 * q); b.float.rotation.y -= w * 5 * q; wings(b, w * (1.25 * op - 0.3 * r), w * (0.2 * op + 0.1 * r)); b.head.rotation.x += w * 0.5 * op; lids(b, w * op); brows(b, 0, w * 0.006 * bump(k, 0.5, 0.64, 1)); wane = Math.max(wane, w * op); blaze = Math.max(blaze, w * bump(k, 0.5, 0.64, 1)); swing(b, w * -0.5 * r, 0); open(w * bump(k, 0.52, 0.64, 0.9)); });
  rig.clip('sleep', (b, t, k, w) => { const br = wave(t, 1 / 3); b.float.position.y += w * (0.03 + 0.016 * br); wings(b, w * (0.95 + 0.04 * br), w * -0.12); b.head.rotation.x += w * (0.36 + 0.03 * br); b.head.rotation.z += w * 0.12; swing(b, w * 0.03 * br, 0); wicks(b, w * 0.35, 0); lids(b, w); brows(b, w * -0.15); wane = Math.max(wane, w * (0.45 - 0.12 * br)); });
  stand(s, touch(body, ['tassel1', 'tassel2', 'lamp', 'float', 'head', 'armL', 'armR', 'wingL2', 'wingR2', 'lowL1', 'lowR1', 'lowL2', 'lowR2'], 12), true);
  faces(rig, { every: 4.2 });
  rig.tick((t, dt, r) => { // candle flicker, petal flutter
    const f = 0.88 + 0.08 * Math.sin(t * 9.1) + 0.05 * Math.sin(t * 23.7 + 1), g = 1 - 0.8 * Math.min(1, wane); extra += (blaze - extra) * Math.min(1, dt * 12); paper.material.color.setRGB(1.05, 1, 0.95).multiplyScalar(g * f * (1 + extra * 0.45)); flames.material.color.setScalar(g * (1 + extra * 0.3)); aura.material.opacity = g * f * (0.34 + 0.4 * extra); aura.scale.setScalar(0.62 + 0.35 * extra);
    talk += (say - talk) * Math.min(1, dt * 22); const wide = talk > 0.12, B = r.bones; B.mouth.scale.setScalar(wide ? 0.001 : 1); B.maw.scale.set(wide ? 0.65 + 0.35 * talk : 0.001, wide ? 0.25 + 0.75 * talk : 0.001, wide ? 1 : 0.001);
    for (const [i, n] of ['wingL2', 'wingR2', 'lowL2', 'lowR2'].entries()) { B[n].rotation.x += 0.09 * Math.sin(t * 7.3 + i * 1.7) * (1 - 0.6 * Math.min(1, wane)); B[n].rotation.y += 0.05 * Math.sin(t * 11 + i * 2.3); } blaze = wane = say = 0;
  });
  return rig;
}
