// Brambleryx: Gorselope after ten more springs. The basket has gone on growing until it is a hedge on four legs, with a hedge's manners: it stands across
// the way and looks at you. Horns like gateposts with the bramble gone right up them, a mantle of gorse and blackberries, and two wrens that moved in.
import * as THREE from 'three';
import { Rig, wave, bump, ramp01 } from './rig.js';
import { Sculpt, blob, tube, sheet, facing, patch, stroke, eye, lidLines, faceBones, faces, mirror, settle, cells, stand, stepping, stride, touch, within } from './sulkie.js';
import { pace } from './gait.js';

const C = { hull: 0x3a2220, stem: 0xb8743a, stem2: 0xd99346, pale: 0xf0c56c, cream: 0xffedc2, leaf: 0x4b9a40, dark: 0x235a35, mid: 0x347a3c, light: 0x9ccb4e, bloom: 0xffd22e, sun: 0xffe667, deep: 0xf08a24, thorn: 0xfbf0d6, tip: 0xcf3a36, hoof: 0x3d2536, bramble: 0x6d2a40, berry: 0x2f1c48, berry2: 0x6a3f92, root: 0x6a4431, wren: 0x9a5a34, wren2: 0xf2dcb4 };
const TAU = Math.PI * 2, V = (x, y, z) => new THREE.Vector3(x, y, z), clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
const rnd = (n) => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); }; // the same hedge every time

export function build({ quality = 'med' } = {}) {
  const rig = new Rig({ id: 'brambleryx', height: 2, radius: 0.82, durs: { idle: 3.6, walk: 1.12, run: 0.62, attack: 1.05, energy: 1.5, hurt: 0.6, faint: 1.8, happy: 1.5, appear: 1.5, sleep: 4 } }), s = new Sculpt(rig, quality);
  s.joint('hips', 'body', [0, 0.98, -0.34]).joint('chest', 'hips', [0, 1.02, 0.1]);
  s.joint('neck1', 'chest', [0, 1.12, 0.32]).joint('neck2', 'neck1', [0, 1.3, 0.44]).joint('head', 'neck2', [0, 1.5, 0.5]).joint('jaw', 'head', [0, 1.44, 0.58]);
  s.pair('earL', 'head', [0.09, 1.56, 0.45]).pair('hornL1', 'head', [0.05, 1.61, 0.5]).pair('hornL2', 'hornL1', [0.105, 1.93, 0.36]);
  s.joint('mane', 'neck1', [0, 1.2, 0.36]).pair('mantL', 'chest', [0.1, 1.2, 0.12]).pair('skirtL', 'hips', [0.12, 1.12, -0.2]);
  s.joint('tail1', 'hips', [0, 1.06, -0.62]).joint('tail2', 'tail1', [0, 0.98, -0.8]).joint('tail3', 'tail2', [0, 0.78, -0.88]);
  s.pair('foreL', 'chest', [0.135, 0.88, 0.22]).pair('foreL2', 'foreL', [0.15, 0.48, 0.235]).pair('foreL3', 'foreL2', [0.15, 0.1, 0.215]);
  s.pair('hindL', 'hips', [0.145, 0.92, -0.42]).pair('hindL2', 'hindL', [0.165, 0.5, -0.56]).pair('hindL3', 'hindL2', [0.165, 0.1, -0.47]);
  for (const n of ['A', 'B']) s.joint('wren' + n, 'body', [0, 0, 0]).pair('w' + n + 'L', 'wren' + n, [0.03, 0.045, 0]);

  const head = blob([0, 1.515, 0.565], [0.1, 0.1, 0.15], { w: 12, h: 8, f: (p, d) => { const f = Math.max(0, d.z); p.x *= 1 - f * 0.4; p.y = p.y * (1 - f * 0.36) - f * 0.03; } });
  const eAz = 0.92, eEl = 0.14, eF = [facing(head, eAz, eEl), facing(head, -eAz, eEl)]; faceBones(s, 'head', eF[0], eF[1], eAz, [0.002, 0.034]);

  // the basket: one hull, straps wound both ways over it
  const spine = new THREE.CatmullRomCurve3([[0, 1.0, -0.62], [0, 1.02, -0.4], [0, 0.99, -0.08], [0, 1.02, 0.2], [0, 1.12, 0.38]].map((p) => V(...p)), false, 'centripetal');
  const girth = (u) => 0.198 - 0.045 * Math.exp(-(((u - 0.46) / 0.17) ** 2)) + 0.045 * Math.exp(-(((u - 0.78) / 0.17) ** 2)) - 0.14 * Math.max(0, 1 - u / 0.14) ** 2 - 0.09 * Math.max(0, (u - 0.86) / 0.14) ** 2;
  const onHull = (u, a, l) => { const p = spine.getPoint(clamp(u)), t = spine.getTangent(clamp(u)), up = V(0, t.z, -t.y); return p.addScaledVector(up, Math.sin(a) * (girth(u) + l) * (Math.sin(a) < 0 ? 1.1 : 1)).add(V(Math.cos(a) * (girth(u) + l) * 0.9, 0, 0)); };
  const strap = (a0, dir, w, turns = 0.56, seg = 12) => {
    const pos = [], id = []; for (let i = 0; i <= seg; i++) { const k = i / seg, f = (q) => onHull(0.03 + 0.92 * q, a0 + dir * turns * TAU * q, 0.014 + 0.008 * Math.cos(q * turns * TAU * 6 + (dir > 0 ? 0 : Math.PI))), p = f(k), t = f(Math.min(1, k + 0.02)).sub(f(Math.max(0, k - 0.02))).normalize(), n = p.clone().sub(spine.getPoint(0.03 + 0.92 * k)).normalize(), c = V().crossVectors(n, t).normalize().multiplyScalar(w * (i === 0 || i === seg ? 0.35 : 0.5)); p.clone().sub(c).toArray(pos, pos.length); p.add(c).toArray(pos, pos.length); }
    for (let i = 0; i < seg; i++) { const a = i * 2; id.push(a, a + 2, a + 1, a + 2, a + 3, a + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(id); g.computeVertexNormals(); return g;
  };
  /** A leaf or petal: from o along d, face turned to n, bending away from n as it goes. */
  const blade = (o, d, n, len, wid, { droop = 0.3, cup = 0.3, from = 0.12, thick = 0.009, seg = 2 } = {}) => { o = V(...o); d = V(...d).normalize(); n = V(...n); const w = V().crossVectors(n, d).normalize(); n = V().crossVectors(d, w).normalize(); return sheet((u, v) => o.clone().addScaledVector(d, len * u).addScaledVector(w, v * wid * Math.sin(Math.PI * Math.min(0.985, from + (0.985 - from) * u))).addScaledVector(n, (1 - v * v) * wid * cup - droop * len * u * u), thick, seg, 2); };
  const POST = [[0.052, 1.58, 0.5], [0.072, 1.76, 0.44], [0.098, 1.98, 0.35], [0.122, 2.2, 0.26]], post = new THREE.LineCurve3(V(...POST[1]), V(...POST[3]));

  const body = s.skin(() => {
    const P = [], add = (geo, color, bone, o) => P.push({ geo, color, bone, ...o }), SP = { chain: ['hips', 'chest'] };
    P.push({ geo: tube([0, 0.25, 0.5, 0.75, 1].map((u) => spine.getPoint(u)), (u) => girth(u) * 0.97, { seg: 7, sides: 10, up: [1, 0, 0], round: false }), color: C.hull, ...SP });
    for (let i = 0; i < 6; i++) P.push({ geo: strap((i / 6) * TAU + 0.3, 1, 0.062), color: i % 2 ? C.stem : C.stem2, ink: false, ...SP }, { geo: strap((i / 6) * TAU, -1, 0.054), color: C.pale, ink: false, ...SP });
    P.push({ geo: tube([[0, 1.02, 0.22], [0, 1.2, 0.4], [0, 1.38, 0.475], [0, 1.52, 0.5]], [0.18, 0.125, 0.092, 0.08], { seg: 6, sides: 8, up: [1, 0, 0], round: false }), color: cells(8, (r, c) => ((r + c) % 4 < 2 ? C.stem : C.stem2)), chain: ['chest', 'neck1', 'neck2', 'head'] });
    // the same face, longer and a good deal less impressed
    add(head, (x, y, z) => (y < 1.475 ? C.cream : y < 1.492 ? C.pale : C.stem), 'head');
    add(blob([0, 1.468, 0.705], [0.05, 0.043, 0.082], { w: 8, h: 5 }), C.cream, 'head'); add(blob([0, 1.487, 0.778], [0.031, 0.021, 0.018], { w: 8, h: 5 }), C.hoof, 'head');
    add(tube([[0, 1.44, 0.6], [0, 1.43, 0.745]], [0.04, 0.026], { seg: 3, sides: 6, flat: 0.55, up: [1, 0, 0] }), C.cream, 'jaw');
    add(patch(facing(head, 0, 0.55), 0.034, 0.088, { lift: 0.004, seg: 8, shape: (t) => [Math.cos(t) * (0.6 + 0.4 * Math.sin(t)), Math.sin(t)] }), C.bloom, 'head', { ink: false });
    for (const [q, f, L] of [[1, eF[0], 'L'], [-1, eF[1], 'R']]) {
      const almond = (t) => [Math.cos(t) * (1.08 + 0.12 * q * Math.sin(t)), Math.sin(t) * (Math.sin(t) > 0 ? 0.72 : 0.94)];
      P.push(...eye(f, 'eye' + L, { rx: 0.034, ry: 0.035, dome: 0.008, white: 0xfffaea, iris: 0xd9661c, low: 0xffd84e, ring: 0x6e2412, pupil: 0x200e10, ps: 0.5, is: 0.86, ix: -0.06 * q, shape: almond, rim: 0.0055, seg: 16, glint: 0.95, lash: 0.9 }), ...lidLines(f, q, 0.035, 0.036, { color: C.hoof, w: 0.009 }));
      P.push({ geo: stroke(f, [[0.026 * q, 0.012], [0.062 * q, 0.034]], [0.014, 0.001], { lift: 0.007, seg: 2 }), color: C.hoof, bone: 'eye' + L, ink: false }, { geo: stroke(f, [[-0.034 * q, -0.024], [-0.052 * q, -0.052], [-0.062 * q, -0.082]], [0.012, 0.011, 0.002], { lift: 0.004, seg: 4 }), color: C.hoof, bone: 'head', ink: false }); // lash, and the dark tear an oryx has
      P.push({ geo: stroke(f, [[-0.036 * q, 0.02], [-0.008 * q, 0.044], [0.03 * q, 0.052], [0.07 * q, 0.05]], [0.007, 0.022, 0.021, 0.002], { lift: 0.0125, seg: 7 }), color: C.dark, bone: 'brow' + L, ink: false }); // leaf brow
    }
    for (const [x, d] of [[0, 0], [0.022, 0.35], [-0.022, -0.35]]) add(blade([x, 1.425, 0.66], [d, -1, -0.12], [0, 0, 1], 0.13 - Math.abs(d) * 0.1, 0.022, { droop: 0.1 }), d ? C.mid : C.leaf, 'jaw'); // a beard of leaves

    const hornC = cells(6, (r) => (r > 10 ? C.tip : r < 2 ? C.dark : r < 4 ? C.leaf : r % 2 ? C.thorn : C.cream)), H1 = { chain: ['hornL1', 'hornL2'] };
    const wind = []; for (let i = 0; i <= 18; i++) { const k = i / 18, p = post.getPoint(k * 0.86 - 0.16), a = k * TAU * 2.3 + 2.2, r = 0.062 - 0.018 * k; wind.push([p.x + Math.cos(a) * r, p.y + Math.sin(a) * r * 0.38, p.z + Math.sin(a) * r]); }
    const spray = (k, a, len) => { const p = post.getPoint(k), o = V(Math.cos(a), 0.12, Math.sin(a)); return { geo: blade(p.clone().addScaledVector(o, 0.045).toArray(), [o.x, 0.5, o.z], [0, 1, 0], len, 0.05, { droop: 0.5 }), color: cells(2, (r) => (r ? C.light : C.leaf), 2), ...H1 }; };
    const thigh = cells(7, (r) => (r === 2 ? C.stem2 : r === 3 ? C.pale : r > 3 ? C.leaf : C.stem)), root = (b, x, z, dx, dz, l) => ({ geo: tube([[x + dx * 0.012, 0.115, z + dz * 0.012 - 0.01], [x + dx * 0.05, 0.05, z + dz * 0.05], [x + dx * l, 0.018, z + dz * l]], [0.04, 0.03, 0.015], { seg: 2, sides: 4, round: false }), color: cells(4, (r) => (r < 1 ? C.root : C.hoof)), bone: b });
    const berries = (x, y, z, r, bone) => [[0, 0, 0], [0.8, 0.75, -0.5], [-0.3, 0.95, 0.9]].map(([a, b, c]) => ({ geo: blob([x + a * r * 1.5, y + b * r * 1.5, z + c * r * 1.5], [r, r * 1.12, r], { w: 6, h: 3 }), color: cells(6, (i, j) => ((i + j) % 2 ? C.berry : C.berry2)), bone, ink: false }));
    // the mantle: gorse leaves lapped like slates from the withers down over the shoulders, ragged at the hem
    const drape = (u, a, len, wid, lift, bone, tone, back = 0.35) => { const o = onHull(u, a, lift), q = onHull(u, a - 0.12, lift), d = q.sub(o).normalize(), n = V(Math.cos(a), Math.sin(a), 0); return { geo: blade(o.toArray(), [d.x + 0.12, d.y, d.z - back], n.toArray(), len, wid, { droop: 0.16, cup: 0.32, from: 0.16 }), color: cells(2, (r) => tone[r], 2), bone }; };
    const T0 = [C.dark, C.mid], T1 = [C.mid, C.leaf], T2 = [C.leaf, C.light];
    P.push(...mirror([
      { geo: tube(POST, (u) => (u > 0.8 ? lerp(0.036, 0.002, (u - 0.8) / 0.2) : lerp(0.05, 0.036, u / 0.8)) * (u < 0.8 ? 1 + 0.12 * Math.max(0, Math.sin(u * 60)) : 1), { seg: 13, sides: 6, round: false }), color: hornC, ...H1 },
      { geo: tube(wind, (u) => 0.022 * (1 - 0.6 * u), { seg: 15, sides: 3, round: false }), color: C.bramble, ink: false, ...H1 },
      ...[[0.1, 0.3, 0.17], [0.42, 3.3, 0.15], [0.68, 0.8, 0.13]].map((q) => spray(...q)), ...berries(0.165, 1.77, 0.45, 0.03, 'hornL1').slice(0, 2),
      { geo: tube([[0.032, 1.455, 0.69], [0.042, 1.395, 0.7], [0.036, 1.335, 0.672]], [0.0145, 0.011, 0.001], { seg: 3, sides: 5, round: false }), color: C.thorn, bone: 'head' }, // thorn tusks
      { geo: sheet((u, v) => V(0.075 + u * 0.27, 1.56 + 0.05 * Math.sin(u * 2.4) - 0.03 * u + v * 0.058 * Math.sin(Math.PI * Math.pow(u, 0.7)), 0.45 - u * 0.12 + (1 - v * v) * -0.03 * Math.sin(u * 3)), 0.008, 4, 4), color: cells(4, (r, c) => (r < 4 && (c === 1 || c === 2) ? C.bloom : C.leaf), 4), bone: 'earL' },
      // long legs, bound in straw above the knee and rooted at the bottom
      { geo: tube([[0.1, 1.02, 0.2], [0.14, 0.84, 0.22], [0.15, 0.66, 0.24], [0.15, 0.47, 0.235]], [0.1, 0.1, 0.06, 0.04], { seg: 4, sides: 7, round: false }), color: thigh, bone: 'foreL' },
      { geo: tube([[0.15, 0.51, 0.235], [0.15, 0.3, 0.215], [0.15, 0.1, 0.212]], [0.044, 0.027, 0.032], { seg: 3, sides: 5, round: false }), color: cells(5, (r) => (r === 2 ? C.stem2 : C.pale)), bone: 'foreL2' },
      { geo: tube([[0.1, 1.02, -0.42], [0.165, 0.86, -0.37], [0.175, 0.67, -0.45], [0.165, 0.49, -0.56]], [0.125, 0.14, 0.08, 0.043], { seg: 4, sides: 7, round: false }), color: thigh, bone: 'hindL' },
      { geo: tube([[0.165, 0.54, -0.565], [0.165, 0.3, -0.515], [0.165, 0.1, -0.473]], [0.047, 0.027, 0.032], { seg: 3, sides: 5, round: false }), color: cells(5, (r) => (r === 2 ? C.stem2 : C.pale)), bone: 'hindL2' },
      ...[['foreL3', 0.15, 0.215], ['hindL3', 0.165, -0.47]].flatMap(([b, x, z]) => [[0.55, 0.95, 0.12], [-0.5, 0.95, 0.115], [0.2, -1, 0.095]].map(([dx, dz, l]) => root(b, x, z, dx, dz, l))),
      { geo: blade([0.155, 0.52, 0.2], [0.3, 0.3, -1], [0, 1, 0], 0.15, 0.036), color: C.leaf, bone: 'foreL2' }, { geo: blade([0.17, 0.56, -0.585], [0.3, 0.7, -1], [0, 1, 0], 0.19, 0.045), color: C.leaf, bone: 'hindL2' },
      ...[0, 1, 2, 3].map((i) => drape(0.46 + i * 0.155, 0.62 - 0.05 * i, 0.42 - 0.04 * (i % 2), 0.1, 0.035, 'mantL', T0)), ...[0, 1, 2].map((i) => drape(0.56 + i * 0.18, 1.0, 0.35 + 0.03 * (i % 2), 0.105, 0.068, 'mantL', T1)), ...[0, 1, 2].map((i) => drape(0.58 + i * 0.17, 1.34, 0.27, 0.09, 0.105, 'mantL', T2)),
      ...[[0.58, 0.5], [0.86, 0.62]].flatMap(([u, a], i) => { const p = onHull(u, a, 0.1); return berries(p.x + 0.02, p.y - 0.05, p.z - 0.04, 0.04, 'mantL'); }),
      ...[[0.55, 0.86], [0.7, 0.72], [0.8, 1.18], [0.62, 1.3]].map(([u, a], i) => ({ geo: blob(onHull(u, a, 0.12 + 0.02 * (i > 1)).toArray(), [0.034, 0.03, 0.034], { w: 5, h: 3 }), color: cells(5, (r) => (r ? C.bloom : C.sun)), bone: 'mantL', ink: false })), // gorse in flower through it
      ...[0, 1].map((i) => drape(0.36 - i * 0.16, 1.0 - 0.1 * i, 0.3 - 0.04 * i, 0.085, 0.024, 'skirtL', i % 2 ? T0 : T1, 0.75)), // and a few down the back, trying their luck
    ]));
    // blossom: the ruff has come up in the world too
    const petal = (o, d, len, wid, curl) => { o = V(...o); d = V(...d).normalize(); const w = V().crossVectors(V(0, 1, 0), d).normalize(), n = V().crossVectors(d, w).normalize(); return sheet((u, v) => o.clone().addScaledVector(d, len * u * (1 - 0.14 * v * v * u + 0.05 * Math.cos(v * 9) * u)).addScaledVector(w, v * wid * Math.sin(Math.PI * (0.2 + 0.56 * u))).addScaledVector(n, (1 - v * v) * 0.022 - curl * len * u * u), 0.01, 3, 2); };
    const tile = cells(2, (r) => (r < 1 ? C.deep : r < 2 ? C.bloom : C.sun), 3);
    P.push({ geo: blob([0, 1.14, 0.35], [0.165, 0.18, 0.14], { w: 8, h: 5 }), color: C.deep, bone: 'mane', ink: false });
    const collar = (cy, cz, rx, rz, n, from, len, wid, tilt, curl, chain, up = 0) => { for (let i = 0; i < n; i++) { const a = from * (i / (n - 1) * 2 - 1), x = Math.sin(a), z = Math.cos(a); P.push({ geo: petal([x * rx, cy + up * (1 - z) * 0.5, cz + z * rz], [x, tilt, z], len * (0.92 + 0.16 * rnd(i * 3 + n)), wid, curl), color: tile, ...chain }); } }, M = { bone: 'mane' };
    collar(1.1, 0.35, 0.125, 0.1, 7, 1.75, 0.225, 0.112, -0.78, 0.26, M, 0.1); collar(1.21, 0.37, 0.12, 0.095, 7, 2.1, 0.205, 0.106, -0.5, 0.32, M, 0.08); collar(1.32, 0.42, 0.09, 0.075, 6, 2.3, 0.165, 0.086, -0.2, 0.38, { chain: ['neck1', 'neck2'] }, 0.06);
    for (const a of [-0.6, 0, 0.6]) add(petal([0, 1.6, 0.53], [Math.sin(a), 0.9, 0.55], a ? 0.075 : 0.095, 0.034, 0.1), C.bloom, 'head'); // still the one bloom between the horns
    for (let i = 0; i < 3; i++) add(petal([(i % 2 - 0.5) * 0.05, 1.2 - 0.02 * i, -0.1 - i * 0.15], [(i % 2 - 0.5) * 1.1, 1, -0.7], 0.13, 0.06, 0.2), tile, i < 1 ? 'chest' : 'hips');
    add(tube(Array.from({ length: 8 }, (_, i) => { const a = (i / 7) * TAU; return [Math.cos(a) * 0.078, 1.325 + 0.01 * (i % 2), 0.09 + Math.sin(a) * 0.078]; }), 0.034, { seg: 7, sides: 4, up: [0, 1, 0], round: false }), cells(4, (r, c) => ((r + c) % 2 ? C.stem : C.pale)), 'chest'); add(blob([0, 1.305, 0.09], [0.075, 0.02, 0.075], { w: 6, h: 3 }), C.hull, 'chest', { ink: false }); // a nest, wedged in where the shoulders meet
    // tail: a cane with the best of the blossom on the end
    for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU + 0.8; add(blade([Math.cos(a) * 0.04, 1.03 + Math.sin(a) * 0.04, -0.6], [Math.cos(a), Math.sin(a), -0.3], [0, 0, -1], 0.19, 0.066, { droop: -0.2 }), i % 2 ? C.leaf : C.dark, 'hips'); }
    P.push({ geo: tube([[0, 1.03, -0.6], [0, 1.06, -0.72], [0, 0.96, -0.83], [0, 0.78, -0.89], [0, 0.62, -0.89]], [0.032, 0.024, 0.02, 0.018, 0.02], { seg: 6, sides: 5 }), color: C.dark, chain: ['tail1', 'tail2', 'tail3'] });
    for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU, hi = i % 2; add(petal([Math.cos(a) * 0.014, 0.68 - 0.04 * hi, -0.89 + Math.sin(a) * 0.014], [Math.cos(a) * 0.75, -0.8, Math.sin(a) * 0.75], 0.17, 0.074, 0.12), tile, 'tail3'); }
    return P;
  }, { ink: 2.3 });

  // the lodgers. Neither has ever been asked for rent
  s.skin(() => ['A', 'B'].flatMap((n) => { const b = 'wren' + n, L = { ink: false }; return [
    { geo: blob([0, 0.05, 0], [0.042, 0.042, 0.052], { w: 7, h: 5 }), color: (x, y, z) => (y < 0.045 && z > -0.02 ? C.wren2 : C.wren), bone: b }, { geo: tube([[0, 0.066, 0.045], [0, 0.064, 0.082]], [0.012, 0.001], { seg: 1, sides: 4, round: false }), color: C.deep, bone: b, ...L },
    ...[1, -1].flatMap((q) => [{ geo: patch(facing(blob([0, 0.05, 0], [0.042, 0.042, 0.052], { w: 4, h: 4 }), 0.75 * q, 0.35), 0.0085, 0.0095, { lift: 0.002, seg: 7 }), color: 0x1a1016, bone: b, ...L }, { geo: sheet((u, v) => V(q * (0.034 + 0.06 * u), 0.05 - 0.01 * u, 0.02 - 0.055 * u + v * 0.026 * (1 - 0.6 * u)), 0.004, 2, 2), color: 0x6d3b22, bone: 'w' + n + (q > 0 ? 'L' : 'R'), ...L }]),
    { geo: sheet((u, v) => V(v * (0.012 + 0.008 * u), 0.062 + 0.062 * u, -0.042 - 0.028 * u), 0.004, 2, 2), color: 0x6d3b22, bone: b }]; }), { ink: 1.6 });

  for (const n of ['head', 'earL', 'earR']) { const k = n === 'head' ? 1.14 : 1.08; rig.bones[n].scale.setScalar(k); rig.rest.get(rig.bones[n]).s.setScalar(k); }
  rig.anchor('mouth', 'head', 0, -0.04, 0.27); rig.anchor('chest', 'chest', 0, 0.08, 0.38); rig.anchor('head', 'head', 0, 0.22, 0); rig.anchor('feet', 'body');

  const LEGS = ['foreL', 'foreR', 'hindL', 'hindR'], each = (fn) => { fn(1, 'L'); fn(-1, 'R'); };
  let stir = 0, land = 0; // frightened wrens; and wrens that have come down on whatever is uppermost
  const lids = (b, a) => { b.eyeL.scale.y -= a; b.eyeR.scale.y -= a; }, brows = (b, tilt, y = 0) => { b.browL.rotation.z += tilt; b.browR.rotation.z -= tilt; b.browL.position.y += y; b.browR.position.y += y; };
  const ears = (b, z, x = 0) => each((q, L) => { b['ear' + L].rotation.z += q * z; b['ear' + L].rotation.y += q * x; }), mant = (b, z, x = 0) => each((q, L) => { b['mant' + L].rotation.z += q * z; b['mant' + L].rotation.x += x; b['skirt' + L].rotation.z += q * z * 0.8; b['skirt' + L].rotation.x += x * 0.7; });
  const tail = (b, x, y) => { for (const [n, k] of [['tail1', 0.5], ['tail2', 0.8], ['tail3', 1]]) { b[n].rotation.x += x * k; b[n].rotation.y += y * k * 0.6; b[n].rotation.z += y * k * 0.7; } };
  const gait = (k, w, len, duty, lift, ph, turn = 1) => LEGS.forEach((n, i) => { const [z, y, u] = stride(k + ph[i], duty, len, lift * (i < 2 ? 1 : 0.8)); rig.step(n, 0, w * y, w * z, w * turn * (u ? Math.sin(Math.PI * Math.min(1, u * 1.2)) * (1 - u) : 0)); });
  rig.clip('idle', (b, t, k, w) => { // stands across the way like a gate; looks you over, one ear at a time; stamps when nobody moves
    const s1 = wave(t, 1 / 3.6), look = Math.sin(t * 0.62) * Math.max(0, Math.sin(t * 0.27 + 0.4)), sw = Math.sin(t * 0.4); b.hips.position.x += w * 0.022 * sw; b.hips.rotation.z += w * 0.026 * sw; b.chest.rotation.z -= w * 0.022 * sw; b.chest.scale.x += w * 0.02 * s1; b.chest.position.y += w * 0.008 * s1; b.neck1.rotation.x += w * (0.03 * wave(t, 1 / 3.6, -0.7) - 0.05); b.neck2.rotation.y += w * 0.28 * look; b.head.rotation.y += w * 0.28 * look; b.head.rotation.x += w * (0.05 + 0.02 * wave(t, 1 / 3.6, -1.2)); b.head.rotation.z += w * 0.05 * wave(t, 1 / 7.2);
    b.mane.scale.addScalar(w * 0.022 * wave(t, 1 / 3.6, -0.5)); mant(b, w * 0.035 * wave(t, 1 / 3.6, -0.6)); tail(b, w * 0.05 * wave(t, 0.4), w * 0.24 * wave(t, 0.42)); const tw = Math.max(0, Math.sin(t * 1.5)) ** 24, tv = Math.max(0, Math.sin(t * 1.2 + 1)) ** 24; b.earL.rotation.z += w * (0.05 * s1 - 0.45 * tw); b.earR.rotation.z -= w * (0.05 * s1 - 0.45 * tv); brows(b, w * (0.1 + 0.12 * Math.max(0, look))); lids(b, w * 0.06);
    const st = (t * 0.17) % 1, up = bump(st, 0.6, 0.66, 0.72), hit = bump(st, 0.7, 0.725, 0.8); rig.step('foreR', 0, w * 0.17 * up, w * 0.05 * up, w * 0.7 * up); b.chest.position.y -= w * 0.018 * hit; mant(b, w * 0.1 * hit); b.neck1.rotation.x += w * (0.06 * up + 0.05 * hit);
  });
  rig.clip('walk', (b, t, k, w) => { // tall, slow, every foot placed; the mantle swings a beat behind
    const p = k * TAU; gait(k, w, 0.6, 0.62, 0.15, [0.25, 0.75, 0, 0.5], 1.1); b.body.position.y += w * (0.008 - 0.018 * Math.cos(p * 2 - 0.4)); b.hips.rotation.z += w * 0.035 * Math.sin(p + 0.4); b.hips.rotation.y += w * 0.04 * Math.sin(p); b.chest.rotation.y -= w * 0.06 * Math.sin(p); b.neck1.rotation.x += w * (0.05 + 0.06 * Math.sin(p * 2 + 0.6)); b.head.rotation.x -= w * (0.02 + 0.06 * Math.sin(p * 2 + 0.2)); mant(b, w * (0.05 + 0.06 * Math.sin(p * 2 - 1.2)), w * 0.05 * Math.sin(p - 0.8)); tail(b, w * 0.12 * Math.sin(p * 2 - 0.8), w * 0.35 * Math.sin(p - 0.6)); ears(b, w * 0.07 * Math.sin(p * 2 - 1)); b.mane.scale.z += w * 0.03 * Math.sin(p * 2 - 1.2);
  });
  rig.clip('run', (b, t, k, w) => { // a hedge going cross country
    const p = k * TAU; gait(k, w, 1.05, 0.3, 0.26, [0.5, 0.4, 0, 0.9], 1.1); b.body.position.y += w * (0.05 + 0.07 * Math.cos((k - 0.42) * 2 * TAU)); b.body.rotation.x -= w * 0.12 * Math.cos((k - 0.2) * TAU); b.hips.rotation.x += w * 0.08 * Math.cos((k - 0.92) * TAU); b.chest.rotation.x += w * 0.09 * Math.cos((k - 0.92) * TAU);
    b.neck1.rotation.x += w * (0.34 + 0.13 * Math.cos((k - 0.25) * TAU)); b.neck2.rotation.x += w * 0.12; b.head.rotation.x -= w * (0.2 + 0.09 * Math.cos((k - 0.3) * TAU)); ears(b, -w * 0.4, w * 0.5); mant(b, w * (0.16 + 0.12 * Math.sin(p - 0.6)), w * 0.18); tail(b, w * (0.75 + 0.25 * Math.sin(p - 1)), w * 0.1 * Math.sin(p)); b.mane.scale.z += w * 0.08 * Math.sin(p - 0.8); brows(b, w * 0.22); stir = Math.max(stir, w);
  });
  rig.clip('attack', (b, t, k, w) => { // one stamp, down come the gateposts, and he goes straight through; then a toss to see what is on them
    const wind = bump(k, 0, 0.27, 0.42), go = ramp01(k, 0.34, 0.47) * (1 - ramp01(k, 0.74, 1)), hit = bump(k, 0.4, 0.5, 0.72), hook = bump(k, 0.5, 0.63, 0.88), air = bump(k, 0.32, 0.41, 0.5), r = settle(k, 0.62, 3.2, 7), st = bump(k, 0.04, 0.13, 0.22), down = ramp01(k, 0.02, 0.24) * (1 - ramp01(k, 0.5, 0.61)); // the horns stay down all the way in
    b.body.position.z += w * (-0.24 * wind + 0.8 * go); b.body.position.y += w * 0.1 * air; rig.loose += w * go; b.hips.position.y -= w * (0.1 * wind + 0.07 * hit); b.hips.rotation.x += w * (0.12 * wind + 0.06 * hit - 0.12 * hook); b.chest.rotation.x += w * (0.12 * wind + 0.14 * hit - 0.16 * hook);
    b.neck1.rotation.x += w * (0.62 * down + 0.1 * hit - 0.5 * hook); b.neck2.rotation.x += w * (0.38 * down + 0.04 * hit - 0.34 * hook + 0.1 * r); b.head.rotation.x += w * (0.52 * down + 0.12 * hit - 0.5 * hook + 0.14 * r); b.head.rotation.z += w * (0.16 * hook + 0.1 * r); b.jaw.rotation.x += w * 0.35 * hook; each((q, L) => { b['horn' + L + '2'].rotation.x += w * 0.05 * r; });
    rig.step('foreR', 0, w * (0.2 * st + 0.12 * air), w * (0.02 * st + 0.2 * air + 0.12 * hit), w * (0.9 * st + 0.8 * air)); rig.step('foreL', 0, w * 0.17 * air, w * (0.1 * air + 0.2 * hit), w * 0.9 * air); rig.step('hindL', 0, w * 0.06 * air, w * (-0.26 * hit), w * 0.6 * air); rig.step('hindR', 0, w * 0.05 * air, w * (-0.18 * hit), w * 0.6 * air);
    ears(b, -w * 0.5 * Math.max(wind, hit), w * 0.6 * Math.max(wind, hit)); mant(b, w * (0.1 * wind + 0.32 * hit + 0.2 * r), w * (-0.1 * wind + 0.35 * hit)); tail(b, w * (0.5 * hit - 0.3 * r), 0); b.mane.scale.addScalar(w * (0.14 * wind + 0.08 * r)); lids(b, w * 0.3 * Math.max(wind, hit)); brows(b, w * 0.42 * Math.max(wind, hit), -w * 0.007 * hit); stir = Math.max(stir, w * (k > 0.05 && k < 0.85 ? 1 : 0));
  });
  rig.clip('energy', (b, t, k, w) => { // draws himself in to a bush, then rears and the whole hedge comes out in flower
    const wind = bump(k, 0, 0.32, 0.47), up = ramp01(k, 0.38, 0.52) * (1 - ramp01(k, 0.74, 0.88)), down = bump(k, 0.8, 0.87, 1), sh = Math.sin(t * 48) * 0.04 * bump(k, 0.12, 0.36, 0.48), r = settle(k, 0.5, 2.6, 5);
    b.hips.position.y += w * (-0.15 * wind - 0.13 * up - 0.05 * down); b.hips.position.z += w * -0.06 * up; b.hips.rotation.x += w * (0.08 * wind - 0.62 * up + 0.04 * down); b.chest.rotation.x += w * (0.06 * wind - 0.12 * up); b.neck1.rotation.x += w * (0.5 * wind - 0.05 * up); b.neck2.rotation.x += w * (0.42 * wind + 0.12 * up); b.head.rotation.x += w * (0.26 * wind + 0.28 * up + 0.1 * r); b.head.rotation.z += w * 0.08 * Math.sin(k * 40) * up;
    b.mane.scale.addScalar(w * (-0.16 * wind + 0.36 * up + 0.12 * r)); b.mane.rotation.z += w * sh; mant(b, w * (-0.1 * wind + 0.62 * up + 0.14 * r + sh), w * 0.1 * up); each((q, L) => { b['mant' + L].scale.addScalar(w * 0.14 * up); b['skirt' + L].scale.addScalar(w * 0.2 * up); }); tail(b, w * 0.9 * up, w * 0.3 * r); b.tail3.scale.addScalar(w * (0.5 * up + 0.15 * r)); b.jaw.rotation.x += w * 0.4 * up;
    rig.step('foreL', 0, w * (0.62 * up + 0.05 * Math.sin(k * 50) * up), w * 0.2 * up, w * 1.1 * up); rig.step('foreR', 0, w * (0.46 * up - 0.05 * Math.sin(k * 50) * up), w * 0.12 * up, w * 1.0 * up); rig.step('hindL', w * 0.03 * up, 0, w * 0.06 * up); rig.step('hindR', -w * 0.03 * up, 0, -w * 0.05 * up); ears(b, w * (-0.4 * wind + 0.35 * up)); lids(b, w * bump(k, 0.03, 0.32, 0.45)); brows(b, w * (0.2 * wind + 0.12 * up), w * 0.008 * up); stir = Math.max(stir, w * (k > 0.36 ? 1 : 0));
  });
  rig.clip('hurt', (b, t, k, w) => { const h = bump(k, 0, 0.18, 1), r = settle(k, 0.08, 3.4, 5); b.body.position.z -= w * 0.18 * h; b.hips.position.y -= w * 0.08 * h; b.hips.rotation.x -= w * 0.09 * h; b.hips.rotation.z += w * 0.05 * r; b.neck1.rotation.x -= w * (0.3 * h + 0.12 * r); b.neck1.rotation.y += w * 0.25 * h; b.head.rotation.x += w * 0.4 * h; b.head.rotation.z += w * 0.3 * r; rig.step('foreL', 0, w * 0.2 * h, w * 0.05 * h, w * 0.8 * h); rig.step('hindR', 0, 0, -w * 0.12 * h); lids(b, w * 1.1 * bump(k, 0, 0.1, 0.78)); rig.ow += w * h * 1.4; brows(b, w * -0.3 * h, w * 0.006 * h); ears(b, -w * 0.7 * h); mant(b, w * (0.3 * h + 0.25 * r)); tail(b, w * -0.2 * h, w * 0.4 * r); stir = Math.max(stir, w); });
  rig.clip('faint', (b, t, k, w) => { // knees first, like something being taken down for the winter; then over. The wrens circle and come down on him
    const kn = ramp01(k, 0, 0.32), dn = clamp((k - 0.3) / 0.34) ** 1.7, r = settle(k, 0.64, 2.8, 8); b.hips.position.y -= w * 0.34 * kn * (1 - dn); b.chest.rotation.x += w * 0.16 * kn * (1 - dn); b.body.rotation.z += w * (0.07 * kn + 1.3 * dn + 0.04 * r); b.body.position.x += w * 0.62 * dn; rig.fold += w * dn; rig.lie += w * dn;
    each((q, L) => { const up = q < 0 ? 1 : 0; b['fore' + L].rotation.x += w * dn * (-0.55 - 0.25 * up); b['fore' + L + '2'].rotation.x += w * dn * (0.9 + 0.3 * up); b['hind' + L].rotation.x += w * dn * (-0.4 - 0.2 * up); b['hind' + L + '2'].rotation.x += w * dn * (0.55 + 0.25 * up); b['fore' + L].rotation.z += w * dn * 0.16 * up; b['hind' + L].rotation.z += w * dn * 0.14 * up; b['mant' + L].rotation.z += w * (q * 0.12 * kn + 0.1 * r + 0.3 * dn * up); b['mant' + L].scale.x -= w * 0.6 * dn * up; b['skirt' + L].scale.x -= w * 0.6 * dn * up; });
    b.neck1.rotation.x += w * (0.4 * kn - 0.1 * dn); b.neck1.rotation.z += w * 0.18 * dn; b.neck2.rotation.z += w * 0.12 * dn; b.head.rotation.x += w * (0.25 * kn - 0.12 * dn); b.head.rotation.z += w * (0.02 * dn - 0.06 * r); lids(b, w * kn); brows(b, w * -0.3 * kn); ears(b, -w * 0.6 * kn * (1 - dn), w * 1.1 * dn); b.mane.scale.addScalar(-w * 0.1 * dn); tail(b, -w * 0.25 * dn, 0); stir = Math.max(stir, w * (k > 0.25 && k < 0.8 ? 1 : 0)); land = Math.max(land, w * ramp01(k, 0.55, 0.7));
  });
  rig.clip('happy', (b, t, k, w) => { // a high-stepping prance on the spot, posts held just so; the wrens go round for the occasion
    const e = ramp01(k, 0, 0.1) * (1 - ramp01(k, 0.9, 1)), q = k * TAU * 2, L = Math.max(0, Math.sin(q)), R = Math.max(0, -Math.sin(q)), bob = Math.abs(Math.sin(q)); b.body.position.y += w * e * 0.05 * bob; b.hips.rotation.x -= w * e * 0.05; b.hips.rotation.z += w * e * 0.04 * Math.sin(q); b.neck1.rotation.x -= w * e * (0.12 - 0.08 * bob); b.neck2.rotation.x += w * e * 0.12; b.head.rotation.x += w * e * (0.16 - 0.1 * bob); b.head.rotation.z += w * e * 0.16 * Math.sin(q - 0.4); b.chest.rotation.y += w * e * 0.06 * Math.sin(q);
    rig.step('foreL', 0, w * e * 0.4 * L, w * e * 0.17 * L, w * e * 0.9 * L); rig.step('foreR', 0, w * e * 0.4 * R, w * e * 0.17 * R, w * e * 0.9 * R); rig.step('hindR', 0, w * e * 0.12 * L, 0, w * e * 0.5 * L); rig.step('hindL', 0, w * e * 0.12 * R, 0, w * e * 0.5 * R); tail(b, w * e * 0.5, w * e * 0.5 * Math.sin(q * 2)); ears(b, w * e * 0.2 * Math.sin(q * 2 - 1)); mant(b, w * e * (0.12 + 0.14 * Math.sin(q * 2 - 1.2))); b.mane.scale.addScalar(w * e * (0.05 + 0.08 * Math.sin(q * 2 - 1.2))); lids(b, w * e * bump(k, 0.1, 0.24, 0.94)); rig.joy += w * e; brows(b, w * e * -0.06, w * e * 0.006); stir = Math.max(stir, w * (k > 0.1 && k < 0.7 ? 1 : 0));
  });
  rig.clip('appear', (b, t, k, w) => { // comes up out of the ground as a hedge does, only quicker; the posts last
    const g = ramp01(k, 0, 0.45), q = 1 - g, h = 1 - ramp01(k, 0.3, 0.62), r = settle(k, 0.5, 2.4, 5), sh = Math.sin(k * 60) * bump(k, 0.62, 0.72, 0.9); rig.loose += w * Math.min(1, q * 3); b.body.scale.x -= w * 0.8 * q; b.body.scale.z -= w * 0.8 * q; b.body.scale.y -= w * (0.9 * q - 0.3 * bump(k, 0.12, 0.3, 0.52)); b.hips.position.y -= w * 0.06 * Math.max(0, r); b.neck1.rotation.x += w * (0.75 * h - 0.1 * r); b.neck2.rotation.x += w * 0.5 * h; b.head.rotation.x += w * (0.4 * h + 0.1 * r); b.head.rotation.z += w * 0.12 * sh; b.neck1.rotation.z += w * 0.05 * sh; each((o, L) => { b['horn' + L + '1'].scale.addScalar(-w * 0.9 * h); }); b.mane.scale.addScalar(w * (-0.3 * h + 0.25 * bump(k, 0.5, 0.64, 0.9))); mant(b, w * (0.3 * h + 0.2 * r + 0.1 * sh)); ears(b, -w * 0.6 * h + w * 0.3 * sh); tail(b, 0, w * 0.3 * r); lids(b, w * 0.95 * h); stir = Math.max(stir, w * (k < 0.5 ? 1 : 0));
  });
  rig.clip('sleep', (b, t, k, w) => { // from the road, simply a hedge. The wrens are asleep too
    const br = wave(t, 1 / 4); rig.fold += w; rig.lie += w; each((q, L) => { b['fore' + L].rotation.x -= w * 1.55; b['fore' + L + '2'].rotation.x += w * 3.0; b['fore' + L].rotation.z += w * q * 0.12; b['hind' + L].rotation.x -= w * 1.62; b['hind' + L + '2'].rotation.x += w * 3.1; b['hind' + L].rotation.z += w * q * 0.2; }); b.chest.scale.addScalar(w * 0.016 * br); b.neck1.rotation.x += w * (0.1 + 0.02 * br); b.neck1.rotation.y += w * 0.4; b.neck2.rotation.y += w * 0.35; b.neck2.rotation.x += w * 0.25; b.head.rotation.x += w * 0.3; b.head.rotation.z += w * 0.12; lids(b, w); ears(b, -w * 0.4 + w * 0.04 * br); mant(b, w * (0.1 + 0.03 * br)); tail(b, w * 0.2, w * 0.8); b.mane.scale.addScalar(w * 0.025 * br);
  });
  stand(s, touch(body, ['hips', 'chest', 'neck1', 'mane', 'head', 'hornL2', 'hornR2'], 10), true);
  stepping(s, [{ up: 'foreL', low: 'foreL2', toe: 'foreL3', bend: 1 }, { up: 'hindL', low: 'hindL2', toe: 'hindL3', bend: -1 }]);
  stand(s, touch(body, ['fore', 'hind'].flatMap((n) => ['L', 'R', 'L2', 'R2', 'L3', 'R3'].map((q) => n + q)), 6), true); // legs too, while he is going over
  faces(rig, { every: 4.1 });
  // the wrens live in the creature's own space, not on a bone: they perch on what they like and leave when it moves too fast
  const HOME = [{ on: 'chest', p: V(0, 0.3, -0.01), yaw: 0.5 }, { on: 'hornL2', p: V(0.02, 0.27, -0.1), yaw: -0.4 }], LOG = [{ on: 'hips', p: V(-0.2, 0.02, 0.05), yaw: 0.6 }, { on: 'chest', p: V(-0.26, 0.02, 0.02), yaw: -0.9 }];
  const m = new THREE.Matrix4(), bi = new THREE.Matrix4(), q0 = new THREE.Quaternion(), qb = new THREE.Quaternion(), p0 = V(), p1 = V(), fly = [0, 0], dir = new THREE.Quaternion(), UP = V(0, 1, 0);
  rig.tick((t, dt, r) => {
    const B = r.bones, g = wave(t, 0.23) * 0.5 + wave(t, 0.61, 1) * 0.5; B.mane.rotation.z += 0.03 * g; B.tail3.rotation.z += 0.08 * g; B.mantL.rotation.z += 0.02 * wave(t, 0.5); B.mantR.rotation.z += 0.02 * wave(t, 0.47, 2);
    const nap = r.cur.name === 'sleep'; within(r, B.body, bi, qb); const sc = Math.max(1e-3, B.body.scale.y); bi.invert(); qb.invert();
    ['A', 'B'].forEach((n, i) => {
      const trip = !nap && r.cur.name === 'idle' && ((t * 0.055 + i * 0.5) % 1) > 0.88; fly[i] = clamp(fly[i] + (stir > 0.5 || trip ? dt * (3 - i) : -dt * 1.3)); const f = fly[i] * fly[i] * (3 - 2 * fly[i]), ho = land > 0.5 ? LOG[i] : HOME[i], W = B['wren' + n];
      within(r, B[ho.on], m, q0); p0.copy(ho.p).applyMatrix4(m); const a = t * (2.6 + 0.4 * i) + i * 3, R = 0.75 + 0.15 * i; p1.set(Math.sin(a) * R, 1.75 + 0.3 * i + 0.16 * Math.sin(a * 1.7), 0.1 + Math.cos(a) * R); p0.lerp(p1, f); const hop = (1 - f) * (nap ? 0 : Math.max(0, wave(t, 0.9, i * 2)) ** 8 * 0.03); p0.y += hop;
      W.position.copy(p0).applyMatrix4(bi); const look = nap ? 0 : clamp(wave(t, 0.23, i * 2) * 5, -1, 1) * 0.7; dir.setFromAxisAngle(UP, lerp(ho.yaw + look, a + 1.57 - Math.floor((a + 1.57) / TAU) * TAU, f)); W.quaternion.copy(qb).multiply(dir); W.scale.setScalar(clamp(B.body.scale.x * 1.4, 0.2, 1) / Math.max(0.3, sc) * (sc < 0.3 ? 0.3 : 1)); if (nap) W.scale.y *= 0.86;
      const beat = Math.sin(t * 38 + i * 2); B['w' + n + 'L'].rotation.z += lerp(-1.1, 0.2 + 0.9 * beat, f); B['w' + n + 'R'].rotation.z -= lerp(-1.1, 0.2 + 0.9 * beat, f);
    });
    stir = land = 0;
  });
  pace(rig, { walk: 0.6 / 0.62 / 1.12, run: 1.05 / 0.3 / 0.62 });
  return rig;
}
