// Gorselope: a small antelope woven like a basket. A dark hull wound both ways with bronze and straw, a ruff of gorse blossom, scimitar thorns.
import * as THREE from 'three';
import { Rig, wave, bump, ramp01 } from './rig.js';
import { Sculpt, blob, tube, sheet, facing, patch, stroke, eye, lidLines, faceBones, faces, mirror, settle, cells, stand, stepping, stride, touch, at } from './sulkie.js';

const C = { hull: 0x4a2a22, stem: 0xb8743a, pale: 0xf0c56c, cream: 0xffedc2, leaf: 0x55a244, leafDark: 0x2c6b3f, bloom: 0xffd22e, light: 0xffe25e, deep: 0xf08a24, thorn: 0xfbf0d6, tip: 0xcf3a36, hoof: 0x3d2536 };
const TAU = Math.PI * 2, V = (x, y, z) => new THREE.Vector3(x, y, z);

export function build({ quality = 'med' } = {}) {
  const rig = new Rig({ id: 'gorselope', height: 1.0, radius: 0.42, durs: { walk: 0.8, run: 0.44, attack: 0.85, energy: 1.15, happy: 1.25, faint: 1.3 } }), s = new Sculpt(rig, quality);
  s.joint('hips', 'body', [0, 0.47, -0.14]).joint('chest', 'hips', [0, 0.5, 0.04]);
  s.joint('neck1', 'chest', [0, 0.545, 0.15]).joint('neck2', 'neck1', [0, 0.65, 0.225]).joint('head', 'neck2', [0, 0.765, 0.262]).joint('jaw', 'head', [0, 0.735, 0.3]);
  s.pair('earL', 'head', [0.055, 0.8, 0.235]).pair('hornL1', 'head', [0.03, 0.83, 0.25]).pair('hornL2', 'hornL1', [0.078, 0.965, 0.13]);
  s.joint('tail1', 'hips', [0, 0.535, -0.29]).joint('tail2', 'tail1', [0, 0.575, -0.38]);
  s.pair('foreL', 'chest', [0.068, 0.43, 0.1]).pair('foreL2', 'foreL', [0.074, 0.228, 0.108]).pair('foreL3', 'foreL2', [0.074, 0.05, 0.1]);
  s.pair('hindL', 'hips', [0.075, 0.45, -0.19]).pair('hindL2', 'hindL', [0.085, 0.245, -0.25]).pair('hindL3', 'hindL2', [0.085, 0.05, -0.212]);
  s.joint('mane', 'neck1', [0, 0.6, 0.16]);

  const head = blob([0, 0.768, 0.29], [0.073, 0.069, 0.09], { w: 14, h: 9, f: (p, d) => { const f = Math.max(0, d.z); p.x *= 1 - f * 0.42; p.y = p.y * (1 - f * 0.34) - f * 0.014; } });
  const eAz = 0.98, eEl = 0.16, eF = [facing(head, eAz, eEl), facing(head, -eAz, eEl)]; faceBones(s, 'head', eF[0], eF[1], eAz, [0.002, 0.036]);

  // the hull of the basket and a way to lay straps on it
  const spine = new THREE.CatmullRomCurve3([[0, 0.515, -0.31], [0, 0.515, -0.2], [0, 0.508, -0.05], [0, 0.5, 0.08], [0, 0.535, 0.17]].map((p) => V(...p)), false, 'centripetal'), girth = (u) => 0.108 - 0.022 * Math.exp(-(((u - 0.48) / 0.17) ** 2)) + 0.016 * Math.exp(-(((u - 0.74) / 0.16) ** 2)) - 0.075 * Math.max(0, 1 - u / 0.14) ** 2 - 0.05 * Math.max(0, (u - 0.86) / 0.14) ** 2;
  const onHull = (u, a, l) => { const p = spine.getPoint(u), t = spine.getTangent(u), up = V(0, t.z, -t.y); return p.addScaledVector(up, Math.sin(a) * (girth(u) + l)).add(V(Math.cos(a) * (girth(u) + l), 0, 0)); };
  const strap = (a0, dir, w, turns = 0.56, seg = 14) => {
    const pos = [], id = []; for (let i = 0; i <= seg; i++) { const k = i / seg, f = (q) => onHull(0.03 + 0.92 * q, a0 + dir * turns * TAU * q, 0.0085 + 0.0045 * Math.cos(q * turns * TAU * 6 + (dir > 0 ? 0 : Math.PI))), p = f(k), t = f(Math.min(1, k + 0.02)).sub(f(Math.max(0, k - 0.02))).normalize(), n = p.clone().sub(spine.getPoint(0.03 + 0.92 * k)).normalize(), c = V().crossVectors(n, t).normalize().multiplyScalar(w * (i === 0 || i === seg ? 0.35 : 0.5)); p.clone().sub(c).toArray(pos, pos.length); p.add(c).toArray(pos, pos.length); }
    for (let i = 0; i < seg; i++) { const a = i * 2; id.push(a, a + 2, a + 1, a + 2, a + 3, a + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(id); g.computeVertexNormals(); return g;
  };

  const body = s.skin(() => {
    const P = [], add = (geo, color, bone, o) => P.push({ geo, color, bone, ...o }), SP = { chain: ['hips', 'chest'] };
    P.push({ geo: tube([0, 0.25, 0.5, 0.75, 1].map((u) => spine.getPoint(u)), girth, { seg: 9, sides: 12, up: [1, 0, 0] }), color: C.hull, ...SP });
    for (let i = 0; i < 6; i++) P.push({ geo: strap((i / 6) * TAU + 0.3, 1, 0.034), color: i % 2 ? C.stem : 0xd99346, ink: false, ...SP }, { geo: strap((i / 6) * TAU, -1, 0.03), color: C.pale, ink: false, ...SP });
    // neck of plaited stems
    P.push({ geo: tube([[0, 0.5, 0.09], [0, 0.6, 0.19], [0, 0.7, 0.238], [0, 0.765, 0.25]], [0.088, 0.064, 0.05, 0.048], { seg: 6, sides: 8, up: [1, 0, 0] }), color: cells(8, (r, c) => ((r + c) % 4 < 2 ? C.stem : 0xd99346)), chain: ['chest', 'neck1', 'neck2', 'head'] });
    // head: bronze cap, straw cheeks, cream muzzle
    add(head, (x, y, z) => (y < 0.738 ? C.cream : y < 0.752 ? C.pale : C.stem), 'head');
    add(blob([0, 0.742, 0.37], [0.034, 0.027, 0.043], { w: 9, h: 6 }), C.cream, 'head'); add(blob([0, 0.754, 0.408], [0.02, 0.014, 0.012], { w: 8, h: 5 }), C.hoof, 'head');
    add(tube([[0, 0.724, 0.31], [0, 0.72, 0.385]], [0.026, 0.017], { seg: 3, sides: 6, flat: 0.55, up: [1, 0, 0] }), C.cream, 'jaw');
    add(patch(facing(head, 0, 0.6), 0.024, 0.046, { lift: 0.003, seg: 8, shape: (t) => [Math.cos(t) * (0.6 + 0.4 * Math.sin(t)), Math.sin(t)] }), C.bloom, 'head', { ink: false });
    for (const [q, f, L] of [[1, eF[0], 'L'], [-1, eF[1], 'R']]) {
      const almond = (t) => [Math.cos(t) * (1 + 0.1 * q * Math.sin(t)), Math.sin(t) * (Math.sin(t) > 0 ? 0.94 : 1)];
      P.push(...eye(f, 'eye' + L, { rx: 0.031, ry: 0.036, dome: 0.007, white: 0xfffaea, iris: 0xd9661c, low: 0xffd84e, ring: 0x6e2412, pupil: 0x200e10, ps: 0.54, is: 0.86, ix: -0.06 * q, shape: almond, rim: 0.0045, seg: 16, glint: 1.1, lash: 0.7 }), ...lidLines(f, q, 0.032, 0.036, { color: C.hoof, w: 0.008 }));
      P.push({ geo: stroke(f, [[0.026 * q, 0.02], [0.05 * q, 0.034]], [0.011, 0.001], { lift: 0.006, seg: 2 }), color: C.hoof, bone: 'eye' + L, ink: false }); // lash
      P.push({ geo: stroke(f, [[-0.028 * q, 0.03], [-0.006 * q, 0.047], [0.024 * q, 0.05], [0.05 * q, 0.044]].map(([x, y]) => [x, y]), [0.005, 0.015, 0.014, 0.002], { lift: 0.0105, seg: 7 }), color: C.leafDark, bone: 'brow' + L, ink: false }); // leaf brow
    }
    // scimitar horns: single gorse thorns, green at the root, bone, then blood-red at the point; knuckled like cane
    const hornC = cells(6, (r) => (r > 11 ? C.tip : r < 3 ? C.leafDark : r < 5 ? C.leaf : r % 2 ? C.thorn : C.cream));
    const leaf = (o, d, side, len, wid, droop = 0.4) => { o = V(...o); d = V(...d).normalize(); const w = V().crossVectors(d, V(...side)).normalize(), n = V().crossVectors(w, d).normalize(); return sheet((u, v) => o.clone().addScaledVector(d, len * u).addScaledVector(w, v * wid * Math.sin(Math.PI * Math.min(0.985, 0.1 + 0.88 * u))).addScaledVector(n, (1 - v * v) * wid * 0.35 - droop * len * u * u), 0.004, 3, 2); };
    P.push(...mirror([
      { geo: tube([[0.026, 0.815, 0.262], [0.046, 0.905, 0.232], [0.078, 0.965, 0.13], [0.1, 0.955, 0.0], [0.108, 0.9, -0.12], [0.1, 0.862, -0.215]], (u) => (0.028 - 0.0265 * u) * (1 + (u < 0.68 ? 0.13 * Math.max(0, Math.sin(u * 46)) : 0)), { seg: 14, sides: 6, round: false }), color: hornC, chain: ['hornL1', 'hornL2'] },
      { geo: tube([[0.023, 0.735, 0.357], [0.029, 0.698, 0.362], [0.025, 0.668, 0.35]], [0.0095, 0.007, 0.001], { seg: 3, sides: 5, round: false }), color: C.thorn, bone: 'head' }, // thorn tusks: the fang half of it
      // leaf ears
      { geo: sheet((u, v) => V(0.05 + u * 0.14, 0.8 + 0.035 * Math.sin(u * 2.2) + v * 0.038 * Math.sin(Math.PI * Math.pow(u, 0.7)), 0.232 - u * 0.05 + (1 - v * v) * -0.018 * Math.sin(u * 3)), 0.005, 5, 4), color: cells(4, (r, c) => (r < 4 && (c === 1 || c === 2) ? C.bloom : C.leaf), 5), bone: 'earL' },
      // legs: thigh bundle bound in straw, slim cane, dark cloven hoof
      { geo: tube([[0.055, 0.5, 0.1], [0.076, 0.4, 0.108], [0.078, 0.3, 0.108], [0.074, 0.222, 0.108]], [0.05, 0.05, 0.03, 0.021], { seg: 5, sides: 7 }), color: cells(7, (r) => (r === 4 ? C.pale : r > 5 ? C.leaf : C.stem)), bone: 'foreL' },
      { geo: tube([[0.074, 0.24, 0.108], [0.074, 0.14, 0.098], [0.074, 0.05, 0.1]], [0.0235, 0.0145, 0.018], { seg: 3, sides: 6, round: false }), color: C.pale, bone: 'foreL2' },
      { geo: tube([[0.055, 0.5, -0.19], [0.088, 0.41, -0.165], [0.092, 0.32, -0.2], [0.085, 0.24, -0.252]], [0.064, 0.07, 0.042, 0.022], { seg: 5, sides: 7 }), color: cells(7, (r) => (r === 4 ? C.pale : r > 5 ? C.leaf : C.stem)), bone: 'hindL' },
      { geo: tube([[0.085, 0.258, -0.254], [0.085, 0.14, -0.232], [0.085, 0.05, -0.212]], [0.0245, 0.0145, 0.018], { seg: 3, sides: 6, round: false }), color: C.pale, bone: 'hindL2' },
      ...[['foreL3', 0.074, 0.1], ['hindL3', 0.085, -0.212]].flatMap(([b, x, z]) => [-0.011, 0.011].map((d) => ({ geo: tube([[x + d * 0.7, 0.064, z - 0.004], [x + d * 1.35, 0.0095, z + 0.022]], [0.0165, 0.0225], { seg: 1, sides: 5, round: false }), color: C.hoof, bone: b }))),
      // leaf spurs behind knee and hock
      { geo: leaf([0.078, 0.25, 0.088], [0.35, 0.35, -1], [1, 0, 0], 0.075, 0.018), color: C.leaf, bone: 'foreL2' }, { geo: leaf([0.09, 0.27, -0.265], [0.3, 0.7, -1], [1, 0, 0], 0.095, 0.022), color: C.leaf, bone: 'hindL2' },
      { geo: tube([[0.105, 0.43, 0.125], [0.142, 0.455, 0.155]], [0.013, 0.001], { seg: 1, sides: 5, round: false }), color: C.thorn, bone: 'foreL', ink: false }, { geo: tube([[0.14, 0.43, -0.16], [0.182, 0.46, -0.185]], [0.013, 0.001], { seg: 1, sides: 5, round: false }), color: C.thorn, bone: 'hindL', ink: false },
    ]));
    // the ruff: three collars of gorse petals laid like tiles over an orange heart
    const N = { chain: ['neck1', 'neck2'] }, M = { bone: 'mane' };
    P.push({ geo: blob([0, 0.548, 0.158], [0.092, 0.105, 0.084], { w: 9, h: 6 }), color: C.deep, ...M }, { geo: blob([0, 0.7, 0.18], [0.056, 0.075, 0.052], { w: 8, h: 6 }), color: C.deep, ...N });
    const petal = (o, d, len, wid, curl, rot = 0) => { o = V(...o); d = V(...d).normalize(); const w = V().crossVectors(V(0, 1, 0), d).normalize(), n = V().crossVectors(d, w).normalize(); if (rot) { w.applyAxisAngle(d, rot); n.applyAxisAngle(d, rot); } return sheet((u, v) => o.clone().addScaledVector(d, len * u * (1 - 0.14 * v * v * u + 0.05 * Math.cos(v * 9) * u)).addScaledVector(w, v * wid * Math.sin(Math.PI * (0.2 + 0.56 * u))).addScaledVector(n, (1 - v * v) * 0.012 - curl * len * u * u), 0.006, 3, 2); };
    const tile = cells(2, (r) => (r < 1 ? C.deep : r < 2 ? C.bloom : C.light), 3);
    const collar = (cy, cz, rx, rz, n, from, to, len, wid, tilt, curl, chain, up = 0) => { for (let i = 0; i < n; i++) { const a = from + (to - from) * (i / Math.max(1, n - 1)), x = Math.sin(a), z = Math.cos(a), y = cy + up * (1 - z) * 0.5; P.push({ geo: petal([x * rx, y, cz + z * rz], [x, tilt, z], len * (0.94 + 0.1 * Math.sin(i * 1.7)), wid, curl), color: tile, ...chain }); } };
    collar(0.53, 0.155, 0.07, 0.06, 9, -2.15, 2.15, 0.105, 0.05, -0.62, 0.32, M, 0.05); collar(0.595, 0.16, 0.066, 0.056, 8, -2.35, 2.35, 0.1, 0.048, -0.4, 0.36, M, 0.04); collar(0.655, 0.175, 0.052, 0.046, 7, -2.6, 2.6, 0.086, 0.043, -0.12, 0.42, M, 0.04);
    collar(0.72, 0.195, 0.036, 0.034, 5, 1.2, TAU - 1.2, 0.078, 0.038, 0.25, 0.4, N); collar(0.775, 0.215, 0.022, 0.024, 3, 2.2, TAU - 2.2, 0.066, 0.032, 0.7, 0.4, { bone: 'neck2' });
    for (const [x, y, z, r] of [[0.0, 0.565, 0.262, 0.021], [0.062, 0.6, 0.238, 0.018], [-0.062, 0.6, 0.238, 0.018]]) P.push({ geo: blob([x, y, z], [r, r * 1.15, r], { w: 6, h: 4 }), color: C.tip, ink: false, ...M });
    for (const a of [-0.55, 0.55]) add(petal([0, 0.832, 0.268], [Math.sin(a), 0.9, 0.55], 0.045, 0.02, 0.1), C.bloom, 'head'); // one bloom between the horns
    // rump: a rosette of leaves where the weave is tied off, and a blossom on a whippy stem
    for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + 0.52; add(leaf([Math.cos(a) * 0.022, 0.522 + Math.sin(a) * 0.022, -0.305], [Math.cos(a), Math.sin(a), -0.16], [0, 0, -1], 0.088, 0.03, -0.28), i % 2 ? C.leaf : C.leafDark, 'hips'); }
    P.push({ geo: tube([[0, 0.52, -0.3], [0, 0.565, -0.35], [0, 0.575, -0.41]], [0.018, 0.012, 0.014], { seg: 4, sides: 5 }), color: C.leafDark, chain: ['tail1', 'tail2'] });
    for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU + Math.PI / 2; add(petal([Math.cos(a) * 0.012, 0.573 + Math.sin(a) * 0.012, -0.405], [Math.cos(a), Math.sin(a), -0.75], 0.08, 0.036, 0.25), tile, 'tail2'); }
    add(blob([0, 0.573, -0.425], [0.022, 0.022, 0.026], { w: 6, h: 4 }), C.tip, 'tail2', { ink: false });
    return P;
  }, { ink: 2.1 });
  for (const [n, k] of [['head', 1.28], ['earL', 1.15], ['earR', 1.15]]) { rig.bones[n].scale.setScalar(k); rig.rest.get(rig.bones[n]).s.setScalar(k); } // big-headed, like all the best young things

  rig.anchor('mouth', 'head', 0, -0.03, 0.15); rig.anchor('chest', 'chest', 0, 0.02, 0.2); rig.anchor('head', 'head', 0, 0.12, 0); rig.anchor('feet', 'body');

  const LEGS = ['foreL', 'foreR', 'hindL', 'hindR'], each = (fn) => { fn(1, 'L'); fn(-1, 'R'); };
  const lids = (b, a) => { b.eyeL.scale.y -= a; b.eyeR.scale.y -= a; }, brows = (b, tilt, y = 0) => { b.browL.rotation.z += tilt; b.browR.rotation.z -= tilt; b.browL.position.y += y; b.browR.position.y += y; };
  const ears = (b, z, x = 0) => { b.earL.rotation.z += z; b.earR.rotation.z -= z; b.earL.rotation.y += x; b.earR.rotation.y -= x; };
  const horns = (b, a) => each((q, L) => { b['horn' + L + '1'].rotation.x += a * 0.4; b['horn' + L + '2'].rotation.x += a; });
  /** Four feet on one timetable. v: ground speed the clip is walked at, so a planted hoof stays planted. */
  const gait = (k, w, dur, v, duty, lift, ph) => LEGS.forEach((n, i) => { const [z, y, u] = stride(k + ph[i], duty, v * dur * duty, lift * (i < 2 ? 1 : 0.8)); rig.step(n, 0, w * y, w * z, w * (u ? 1.1 * Math.sin(Math.PI * Math.min(1, u * 1.2)) * (1 - u) : 0)); });
  rig.clip('idle', (b, t, k, w) => { // proud, twitchy, always listening; shifts his weight, paws when bored
    const s1 = wave(t, 1 / 2.4), look = Math.sin(t * 0.9) * Math.max(0, Math.sin(t * 0.37)), sw = Math.sin(t * 0.52); b.hips.position.x += w * 0.014 * sw; b.hips.rotation.z += w * 0.035 * sw; b.chest.rotation.z -= w * 0.03 * sw; b.chest.scale.x += w * 0.022 * s1; b.chest.position.y += w * 0.005 * s1; b.neck1.rotation.x += w * 0.04 * wave(t, 1 / 2.4, -0.7); b.neck2.rotation.y += w * 0.32 * look; b.head.rotation.y += w * 0.28 * look; b.head.rotation.z += w * 0.05 * wave(t, 1 / 4.8);
    b.mane.scale.addScalar(w * 0.03 * wave(t, 1 / 2.4, -0.5)); b.tail1.rotation.y += w * 0.4 * wave(t, 0.9); b.tail2.rotation.y += w * 0.45 * wave(t, 0.9, -0.9); const tw = Math.max(0, Math.sin(t * 2.1)) ** 24, tv = Math.max(0, Math.sin(t * 1.7 + 1)) ** 24; b.earL.rotation.z += w * (0.08 * s1 - 0.5 * tw); b.earR.rotation.z -= w * (0.08 * s1 - 0.5 * tv); brows(b, w * 0.1 * Math.max(0, look));
    const paw = Math.max(0, Math.sin(t * 0.8 - 1)) ** 10; rig.step('foreR', 0, w * 0.075 * paw * (0.6 + 0.4 * Math.sin(t * 11)), w * paw * (0.05 + 0.06 * Math.cos(t * 11)), w * 0.9 * paw); b.neck1.rotation.x += w * 0.12 * paw;
  });
  rig.clip('walk', (b, t, k, w) => { // dainty diagonal trot
    const p = k * TAU; gait(k, w, 0.8, 0.95, 0.56, 0.085, [0, 0.5, 0.52, 0.02]); b.body.position.y += w * (0.012 - 0.016 * Math.cos(p * 2 - 0.5)); b.hips.rotation.z += w * 0.045 * Math.sin(p + 0.4); b.hips.rotation.y += w * 0.05 * Math.sin(p); b.chest.rotation.y -= w * 0.08 * Math.sin(p); b.chest.rotation.x += w * 0.03 * Math.sin(p * 2); b.neck1.rotation.x += w * 0.07 * Math.sin(p * 2 + 0.6); b.head.rotation.x -= w * 0.07 * Math.sin(p * 2 + 0.2); b.tail1.rotation.x += w * 0.3 * Math.sin(p * 2 - 0.8); b.tail2.rotation.y += w * 0.4 * Math.sin(p); ears(b, w * 0.1 * Math.sin(p * 2 - 1)); b.mane.scale.z += w * 0.04 * Math.sin(p * 2 - 1.2);
  });
  rig.clip('run', (b, t, k, w) => { // bounding gallop: hind feet throw, hang stretched, fore feet catch, hang gathered
    const p = k * TAU; gait(k, w, 0.44, 4.3, 0.25, 0.17, [0.5, 0.41, 0, 0.91]); b.body.position.y += w * (0.055 + 0.055 * Math.cos((k - 0.42) * 2 * TAU)); b.body.rotation.x -= w * 0.17 * Math.cos((k - 0.2) * TAU); b.hips.rotation.x += w * 0.1 * Math.cos((k - 0.92) * TAU); b.chest.rotation.x += w * 0.12 * Math.cos((k - 0.92) * TAU);
    b.neck1.rotation.x += w * (0.22 + 0.16 * Math.cos((k - 0.25) * TAU)); b.head.rotation.x -= w * (0.2 + 0.1 * Math.cos((k - 0.3) * TAU)); horns(b, w * 0.06 * Math.sin(p - 1)); ears(b, -w * 0.5, w * 0.4); b.tail1.rotation.x += w * (0.4 + 0.3 * Math.sin(p - 1)); b.mane.scale.z += w * 0.1 * Math.sin(p - 0.8); brows(b, w * 0.2);
  });
  rig.clip('attack', (b, t, k, w) => { // rears, drops the sabres, springs, hooks upward, hops back
    const wind = bump(k, 0, 0.3, 0.46), hit = bump(k, 0.38, 0.52, 0.92), hook = bump(k, 0.49, 0.63, 0.95), air = bump(k, 0.34, 0.43, 0.53), back = bump(k, 0.68, 0.79, 0.92), r = settle(k, 0.6, 3.4, 8);
    b.body.position.z += w * (-0.13 * wind + 0.44 * hit); b.body.position.y += w * (0.1 * air + 0.05 * back); rig.loose += w * Math.max(hit, 0); b.hips.rotation.x += w * (-0.58 * wind + 0.2 * hit); b.hips.position.y += w * (0.02 * wind - 0.055 * hit); b.chest.rotation.x += w * (-0.12 * wind + 0.12 * hit + 0.08 * r);
    b.neck1.rotation.x += w * (-0.2 * wind + 0.95 * hit - 0.8 * hook); b.neck2.rotation.x += w * (0.3 * wind + 0.45 * hit - 0.6 * hook + 0.15 * r); b.head.rotation.x += w * (0.55 * wind + 0.55 * hit - 0.75 * hook + 0.2 * r); b.head.rotation.z += w * 0.12 * r; horns(b, w * 0.22 * r); b.jaw.rotation.x += w * 0.4 * hit;
    rig.step('foreL', 0, w * (0.27 * wind + 0.05 * air + 0.03 * back), w * (0.05 * wind + 0.12 * hit), w * 1.2 * wind); rig.step('foreR', 0, w * (0.21 * wind + 0.09 * air + 0.03 * back), w * (0.09 * wind + 0.04 * hit), w * 1.0 * wind); rig.step('hindL', 0, w * 0.05 * (air + back), w * (-0.17 * hit), w * 0.5 * air); rig.step('hindR', 0, w * 0.04 * (air + back), w * (-0.11 * hit), w * 0.5 * air);
    ears(b, -w * 0.6 * Math.max(wind, hit), w * 0.5 * hit); b.tail1.rotation.x -= w * (0.7 * hit - 0.4 * r); b.mane.scale.addScalar(w * (0.2 * wind + 0.1 * r)); lids(b, w * 0.26 * Math.max(wind, hit)); brows(b, w * 0.42 * Math.max(wind, hit), -w * 0.006 * hit);
  });
  rig.clip('energy', (b, t, k, w) => { // gathers down over the ruff, then the whole of him flowers
    const wind = bump(k, 0, 0.34, 0.5), open = bump(k, 0.41, 0.55, 0.96), sh = Math.sin(t * 52) * 0.05 * bump(k, 0.13, 0.4, 0.53), r = settle(k, 0.55, 2.8, 6);
    b.hips.position.y += w * (-0.085 * wind + 0.012 * open); b.hips.rotation.x += w * (0.08 * wind - 0.2 * open); b.neck1.rotation.x += w * (0.55 * wind - 0.4 * open); b.neck2.rotation.x += w * (0.4 * wind - 0.2 * open); b.head.rotation.x += w * (0.2 * wind - 0.05 * open + 0.15 * r); b.mane.scale.addScalar(w * (-0.2 * wind + 0.42 * open + 0.16 * r)); b.mane.rotation.z += w * sh; b.tail2.scale.addScalar(w * (0.7 * open + 0.2 * r)); b.tail1.rotation.x += w * 0.9 * open; b.jaw.rotation.x += w * 0.45 * open;
    rig.step('foreL', 0, w * 0.17 * open, w * 0.1 * open, w * 1.0 * open); rig.step('foreR', w * -0.02 * wind, 0, w * 0.03 * wind); rig.step('hindL', w * 0.02 * wind, 0, -w * 0.04 * wind); rig.step('hindR', -w * 0.02 * wind, 0, -w * 0.02 * wind); ears(b, w * (-0.4 * wind + 0.5 * open)); lids(b, w * bump(k, 0.03, 0.34, 0.47)); brows(b, w * (0.2 * wind - 0.2 * open), w * 0.008 * open); horns(b, w * 0.1 * r);
  });
  rig.clip('hurt', (b, t, k, w) => { const h = bump(k, 0, 0.18, 1), r = settle(k, 0.08, 3.6, 5); b.body.position.z -= w * 0.12 * h; b.hips.position.y -= w * 0.05 * h; b.hips.rotation.x -= w * 0.14 * h; b.neck1.rotation.x -= w * (0.42 * h + 0.2 * r); b.head.rotation.x += w * 0.55 * h; b.head.rotation.z += w * 0.45 * r; rig.step('foreL', 0, w * 0.13 * h, w * 0.05 * h, w * 0.9 * h); rig.step('foreR', 0, w * 0.02 * h, w * 0.02 * h); lids(b, w * 1.1 * bump(k, 0, 0.1, 0.78)); rig.ow += w * h * 1.4; brows(b, w * -0.3 * h, w * 0.006 * h); ears(b, -w * 0.8 * h); b.tail1.rotation.x -= w * 0.5 * h; horns(b, w * 0.2 * r); });
  rig.clip('faint', (b, t, k, w) => { // knees go, then he lies over like cut stems
    const kn = ramp01(k, 0, 0.32), dn = Math.min(1, Math.max(0, (k - 0.26) / 0.36)) ** 1.6, r = settle(k, 0.62, 3, 8); b.hips.position.y -= w * 0.2 * kn * (1 - dn); b.hips.rotation.x += w * 0.1 * kn * (1 - dn); b.body.rotation.z += w * (0.08 * kn + 1.28 * dn + 0.05 * r); b.body.position.x += w * 0.34 * dn; rig.fold += w * dn; rig.lie += w * dn;
    each((q, L) => { const up = q < 0 ? 1 : 0; b['fore' + L].rotation.x += w * dn * (-0.55 - 0.25 * up); b['fore' + L + '2'].rotation.x += w * dn * (0.9 + 0.3 * up); b['hind' + L].rotation.x += w * dn * (-0.4 - 0.2 * up); b['hind' + L + '2'].rotation.x += w * dn * (0.55 + 0.25 * up); b['fore' + L].rotation.z += w * dn * 0.16 * up; b['hind' + L].rotation.z += w * dn * 0.14 * up; });
    b.neck1.rotation.x += w * (0.45 * kn - 0.1 * dn); b.neck1.rotation.z += w * 0.2 * dn; b.neck2.rotation.z += w * 0.16 * dn; b.head.rotation.x += w * (0.25 * kn - 0.1 * r); b.head.rotation.z += w * (0.08 * dn - 0.08 * r); lids(b, w * kn); brows(b, w * -0.3 * kn); ears(b, -w * 0.7 * kn * (1 - dn), w * 1.25 * dn); b.mane.scale.addScalar(-w * 0.1 * dn); b.tail1.rotation.x -= w * 0.5 * dn;
  });
  rig.clip('happy', (b, t, k, w) => { // stiff-legged pronks with a mid-air twist
    const e = ramp01(k, 0, 0.1) * (1 - ramp01(k, 0.9, 1)), ph = (k * 3) % 1, up = Math.sin(ph * Math.PI) ** 0.85, sq = Math.max(0, 1 - up * 3); b.body.position.y += w * e * 0.22 * up; rig.loose += w * e * Math.min(1, up * 1.6); b.body.rotation.y += w * e * 0.35 * Math.sin(k * TAU * 1.5); b.hips.position.y -= w * e * 0.065 * sq; b.hips.rotation.x -= w * e * 0.12 * Math.cos(ph * Math.PI); b.neck1.rotation.x -= w * e * 0.18 * up; b.head.rotation.z += w * e * 0.25 * Math.sin(k * TAU * 3); b.head.rotation.x -= w * e * 0.1;
    LEGS.forEach((n, i) => rig.step(n, 0, w * e * 0.03 * up, w * e * (i < 2 ? 0.05 : -0.05) * up, w * e * 0.8 * up)); b.tail1.rotation.y += w * e * 0.8 * Math.sin(t * 26); b.tail1.rotation.x += w * e * 0.6; ears(b, w * e * 0.35 * Math.sin(ph * TAU - 1)); b.mane.scale.addScalar(w * e * 0.12 * Math.sin(ph * TAU - 1.2)); lids(b, w * e * bump(k, 0.1, 0.24, 0.94)); rig.joy += w * e; brows(b, w * e * -0.1, w * e * 0.006); b.jaw.rotation.x += w * e * 0.25;
  });
  rig.clip('appear', (b, t, k, w) => { // springs up out of nothing like a shoot
    const g = ramp01(k, 0, 0.5), q = 1 - g, up = bump(k, 0.2, 0.42, 0.6), r = settle(k, 0.56, 2.6, 6); b.body.scale.addScalar(-w * 0.85 * q); b.body.scale.y += w * (0.35 * bump(k, 0.15, 0.4, 0.6)); b.hips.position.y -= w * 0.09 * Math.max(0, r) * 1.4; b.body.position.y += w * 0.16 * up; rig.loose += w * Math.max(q, Math.min(1, up * 2)); b.body.rotation.y += w * 2.4 * q; b.neck1.rotation.x += w * (0.6 * q - 0.25 * r); b.head.rotation.x += w * (0.5 * q + 0.2 * r); b.mane.scale.addScalar(w * (-0.3 * q + 0.35 * bump(k, 0.45, 0.6, 0.9))); ears(b, -w * 0.7 * q + w * 0.3 * r); lids(b, w * 0.9 * q);
  });
  rig.clip('sleep', (b, t, k, w) => { // folded legs, head turned back into his own blossom
    const br = wave(t, 1 / 3); rig.fold += w; rig.lie += w; each((q, L) => { b['fore' + L].rotation.x -= w * 1.55; b['fore' + L + '2'].rotation.x += w * 3.0; b['fore' + L].rotation.z += w * q * 0.12; b['hind' + L].rotation.x -= w * 1.68; b['hind' + L + '2'].rotation.x += w * 3.2; b['hind' + L].rotation.z += w * q * 0.22; }); b.chest.scale.addScalar(w * 0.02 * br); b.neck1.rotation.x += w * (0.12 + 0.02 * br); b.neck1.rotation.y += w * 0.55; b.neck2.rotation.y += w * 0.5; b.neck2.rotation.x += w * 0.3; b.head.rotation.x += w * 0.3; b.head.rotation.z += w * 0.2; lids(b, w); ears(b, -w * 0.5 + w * 0.04 * br); b.tail1.rotation.y += w * 0.9; b.tail1.rotation.x -= w * 0.3; b.mane.scale.addScalar(w * 0.03 * br);
  });
  stand(s, touch(body, ['hips', 'chest', 'neck1', 'mane', 'head', 'hornL2', 'hornR2'], 10), true);
  stepping(s, [{ up: 'foreL', low: 'foreL2', toe: 'foreL3', bend: 1 }, { up: 'hindL', low: 'hindL2', toe: 'hindL3', bend: -1 }]);
  stand(s, touch(body, ['fore', 'hind'].flatMap((n) => ['L', 'R', 'L2', 'R2', 'L3', 'R3'].map((q) => n + q)), 6), true); // legs too, while he is going over
  faces(rig, { every: 3.1 });
  rig.tick((t, dt, r) => { const g = wave(t, 0.33) * 0.5 + wave(t, 0.81, 1) * 0.5; r.bones.mane.rotation.z += 0.05 * g; r.bones.mane.rotation.x += 0.03 * wave(t, 0.6, 2); r.bones.tail2.rotation.z += 0.1 * g; }); // petals never quite still
  return rig;
}
