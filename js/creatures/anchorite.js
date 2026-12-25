// Anchorite: a captain who prayed so long at the tide line that the anchor grew through him. Sits in its crescent, rocks to walk.
// His ship's masthead lamp still hangs in the anchor ring, and it is still lit.
import * as THREE from 'three';
import { Rig, wave, bump, ramp01 } from './rig.js';
import { Sculpt, blob, tube, lathe, sheet, slab, facing, patch, stroke, mirror, settle, cells, solid, halo, at, plane, lidLines, faceBones, faces, stand, touch, skim } from './sulkie.js';

const C = { iron: 0x86a0b6, plate: 0x6684a0, dark: 0x33496a, deep: 0x1d2c44, void: 0x0a1422, rust: 0xc75f28, shell: 0xf4e8cc, shade: 0xc9b38c, link: 0xa9bccb, kelp: 0xa8384e, kelpMid: 0x741f42, kelpDark: 0x4a1838, kelpTip: 0xe07a4e, float: 0xf0b45a, brass: 0xe6ac3e, eye: 0xa8ffee };
const TAU = Math.PI * 2, V = (x, y, z) => new THREE.Vector3(x, y, z), ROLL = 1.09; // radius of the crescent's outer edge: he rolls on it like a cradle

export function build({ quality = 'med' } = {}) {
  const rig = new Rig({ id: 'anchorite', height: 1.95, radius: 0.95, durs: { idle: 3.2, attack: 1.05, energy: 1.4, hurt: 0.6, faint: 1.7, happy: 1.4, appear: 1.25, sleep: 3.6 } }), s = new Sculpt(rig, quality);
  s.joint('hull', 'body', [0, 0.06, 0]).joint('torso', 'hull', [0, 0.72, 0]).joint('head', 'torso', [0, 1.24, 0.12]).joint('ring', 'torso', [0, 1.66, -0.2]).joint('lens', 'ring', [0, 1.915, -0.2]).joint('rays', 'lens', [0, 1.915, -0.2]);
  s.joint('beard1', 'head', [0, 1.19, 0.34]).joint('beard2', 'beard1', [0, 0.98, 0.42]).joint('beard3', 'beard2', [0, 0.77, 0.46]);
  s.pair('armL', 'torso', [0.45, 1.2, 0.02]).pair('foreL', 'armL', [0.7, 0.97, 0.08]).pair('handL', 'foreL', [0.54, 0.82, 0.4]);
  s.joint('kelpB1', 'torso', [0, 1.2, -0.3]).joint('kelpB2', 'kelpB1', [0, 0.66, -0.48]);
  s.pair('kelpL1', 'torso', [0.36, 1.22, -0.14]).pair('kelpL2', 'kelpL1', [0.52, 0.72, -0.24]);
  s.pair('hangL1', 'torso', [0.86, 1.36, -0.2]).pair('hangL2', 'hangL1', [0.86, 1.2, -0.2]);

  const hood = blob([0, 1.39, 0.1], [0.285, 0.285, 0.3], { w: 16, h: 9, f: (p, d) => { const up = Math.max(0, d.y - 0.3); p.y += up * (0.16 + 0.1 * Math.max(0, d.z)); p.z += Math.max(0, d.y) * Math.max(0, d.z) * 0.13 - up * 0.12; if (d.y < -0.2) { p.x *= 1.15; p.z *= 1.07; } } });
  const F = facing(hood, 0, -0.12), eyeF = [1, -1].map((q) => { const f = (a, b, l = 0) => F(a + 0.072 * q, b + 0.026, l); f.origin = f(0, 0, 0.012); return f; });
  faceBones(s, 'head', eyeF[0], eyeF[1], 0);
  const body = s.skin(() => {
    const P = [], add = (geo, color, bone, o) => P.push({ geo, color, bone, ...o });
    const torus = (R, r, a, b, m) => solid(new THREE.TorusGeometry(R, r, a, b).applyMatrix4(m));
    /* the anchor: crescent, shank, stock, ring */
    const cres = []; for (let i = 0; i <= 10; i++) { const a = -1.14 + (i / 10) * 2.28; cres.push([Math.sin(a) * 0.95, 1.09 - Math.cos(a) * 0.95, 0.1 - 0.06 * Math.abs(Math.sin(a))]); }
    add(tube(cres, (u) => 0.066 + 0.074 * Math.sin(Math.PI * u) ** 1.3, { seg: 12, sides: 7, up: [0, 0, 1], flat: 0.9 }), cells(7, (r) => (r < 4 || r > 11 ? C.plate : C.dark)), 'hull');
    const fluke = at([0.885, 0.7, 0.05], [0, 0.42, -0.34]);
    P.push(...mirror([
      { geo: slab([[0, 0.36], [0.075, 0.2], [0.23, -0.06], [0.08, -0.09], [0, -0.24], [-0.08, -0.09], [-0.23, -0.06], [-0.075, 0.2]], 0.06, 0.02), color: C.iron, bone: 'hull', matrix: fluke, flat: true }, // flukes, with a rust-eaten heart
      ...[1, -1].map((q) => ({ geo: patch((a, b, l) => V(a * q, b, (0.051 + l) * q), 0.085, 0.16, { y: 0.045, lift: 0.004, seg: 4 }), color: C.rust, bone: 'hull', matrix: fluke, flat: true, ink: false })),
      // stock: the yoke across his shoulders
      { geo: tube([[0, 1.33, -0.2], [0.4, 1.35, -0.2], [0.84, 1.39, -0.2]], [0.078, 0.072, 0.05], { seg: 4, sides: 7, round: false }), color: cells(7, (r) => (r === 3 ? C.rust : C.dark)), bone: 'torso' },
      { geo: lathe([[0, -0.1], [0.075, -0.08], [0.102, -0.02], [0.1, 0.03], [0, 0.1]], 8), color: cells(8, (r) => (r === 2 ? C.brass : C.iron)), bone: 'torso', matrix: at([0.88, 1.392, -0.2], [0, 0, -1.48]) },
    ]));
    add(tube([[0, 0.24, -0.16], [0, 0.9, -0.24], [0, 1.72, -0.2]], [0.09, 0.075, 0.058], { seg: 3, sides: 7, round: false }), C.dark, 'torso');
    add(torus(0.2, 0.038, 5, 15, at([0, 1.915, -0.2])), cells(15, (r, c) => (c > 4 && c < 10 ? C.rust : C.iron)), 'ring'); add(lathe([[0, -0.07], [0.062, -0.06], [0.07, 0.02], [0.045, 0.05], [0, 0.05]], 7), cells(7, (r) => (r > 1 ? C.brass : C.rust)), 'ring', { matrix: at([0, 1.7, -0.2]) });
    // the masthead lamp's fittings
    for (const [y, q] of [[2.02, 1], [1.81, -1]]) add(lathe([[0, 0.05], [0.026, 0.045], [0.032, 0.02], [0.07, 0.0], [0, -0.02]].map(([r, h]) => [r, h * q]), 7), C.brass, 'lens', { matrix: at([0, y, -0.2]) });

    /* robe of lapped plate, like a lobster's tail: each hem dips to a point in front and behind */
    const tier = (y0, y1, r0, r1, col, trim, bone, ph) => add(lathe([[r0 * 0.88, y0 + 0.025], [r0, y0], [r0 * 1.045, y0 + 0.045], [r1 * 1.1, y1 - 0.1], [r1 * 0.86, y1]], 14, { warp: (v, a) => { v.z *= 0.88; const f = Math.max(0, 1 - (v.y - y0) / (y1 - y0)); v.y -= 0.05 * f * (Math.abs(Math.cos(a)) ** 3) - 0.028 * f * Math.cos(a * 4 + ph); } }), cells(14, (r) => (r < 2 ? trim : col)), bone);
    tier(0.16, 0.6, 0.415, 0.385, C.dark, C.rust, 'hull', 0); tier(0.48, 0.92, 0.44, 0.37, C.plate, C.shell, 'hull', 1.6); tier(0.79, 1.3, 0.435, 0.25, C.dark, C.rust, 'torso', 0);

    for (let i = 0; i < 12; i++) { // the twelve waves chased into the middle plate: eleven tall, one small
      const a = -1.43 + i * 0.26, tall = i === 7 ? 0.5 : 1, on = (x, y, l) => { const h = 0.665 + y, r = 0.46 - 0.18 * (h - 0.525) + 0.012 + l, q = a + x / 0.44; return V(Math.sin(q) * r, h, Math.cos(q) * r * 0.88); };
      add(stroke(on, [[-0.066, -0.055], [-0.03, -0.035], [0.0, 0.02 * tall], [0.028, 0.062 * tall], [0.058, 0.045 * tall], [0.048, 0.012 * tall]], [0.012, 0.034, 0.032, 0.024, 0.016, 0.004], { lift: 0.004, seg: 7 }), C.shell, 'hull', { ink: false });
    }

    /* hood: riveted cowl with a deep shadow for a face */
    add(hood, cells(16, (r) => (r > 6 ? C.dark : C.iron)), 'head');
    const face = (t) => [Math.cos(t) * (1 - 0.2 * Math.max(0, Math.sin(t))), Math.sin(t)]; add(patch(F, 0.172, 0.2, { lift: 0.006, seg: 20, rings: 3, shape: face }), C.void, 'head', { ink: false });
    const rim = []; for (let i = 0; i <= 14; i++) { const t = -0.8 + (i / 14) * (Math.PI + 1.6), [x, y] = face(t); rim.push(F(x * 0.186, y * 0.212, 0.014)); } add(tube(rim, [0.018, 0.034, 0.03, 0.044, 0.03, 0.034, 0.018], { seg: 11, sides: 5 }), C.rust, 'head');
    for (const [az, el] of [[0.98, 0.42], [1.02, -0.02], [0.78, 0.84]]) for (const q of [1, -1]) { const f = facing(hood, az * q, el); add(blob(f(0, 0, 0.004), 0.02, { w: 6, h: 3 }), C.brass, 'head', { ink: false }); }
    add(sheet((u, v) => V(v * 0.045 * (1 - u * 0.85), 1.735 + 0.05 * Math.sin(u * 2.9) - 0.2 * u * u + (1 - Math.abs(v)) * 0.04, 0.24 - u * 0.52), 0.02, 5, 2), C.rust, 'head'); // crest seam

    /* chain beard, thinning to the sounding lead */
    const link = (p, tw, k, chain) => { const g = solid(new THREE.TorusGeometry(0.037 * k, 0.0145 * k, 3, 6)); P.push({ geo: g, color: C.link, matrix: at(p, [0.12, tw, 0], [0.9, 1.5, 1]), ...chain }); };
    const B = ['beard1', 'beard2', 'beard3'];
    [[0, 5, 1.42], [0.095, 3, 1.34], [-0.095, 3, 1.34], [0.18, 2, 1.2], [-0.18, 2, 1.2]].forEach(([x, n, k], q) => { for (let i = 0; i < n; i++) { const y = 1.2 - Math.abs(x) * 0.12 - i * 0.088 * k, u = (1.2 - y) / 0.45; link([x * (1 + 0.1 * i), y, 0.385 + 0.12 * Math.sin(Math.min(1.5, u * 1.5)) - Math.abs(x) * 0.4], (i + q) % 2 ? 1.35 : 0.15, k, { chain: B }); } });
    add(lathe([[0, -0.085], [0.032, -0.056], [0.07, -0.03], [0.064, 0.002], [0.032, 0.034], [0, 0.04]], 8), cells(8, (r) => (r > 2 ? C.brass : C.rust)), 'beard3', { matrix: at([0, 0.6, 0.5]) }); // sounding lead

    const cuff = new THREE.Matrix4().compose(V(0.7, 0.97, 0.08), new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), V(0.18, 0.17, -0.36).normalize()), V(1, 1, 1));
    P.push(...mirror([
      // limpet pauldrons, ribbed by colour
      { geo: lathe([[0.2, -0.01], [0.27, 0.0], [0.2, 0.1], [0.095, 0.2], [0.03, 0.238], [0, 0.24]], 12, { warp: (v, a) => { const k = 1 + 0.07 * Math.cos(a * 6); v.x *= k; v.z *= k; } }), color: cells(12, (r, c) => (r > 2 ? C.rust : c % 2 ? C.shell : C.shade)), bone: 'armL', matrix: at([0.45, 1.2, 0.03], [0.14, 0, -0.62]) },
      { geo: tube([[0.4, 1.19, 0.02], [0.6, 1.11, 0.04], [0.7, 0.97, 0.09]], [0.12, 0.12, 0.1], { seg: 3, sides: 7, round: false }), color: C.dark, bone: 'armL', ink: false },
      // gauntlet: flared iron cuff, rolled rim, fist with plated fingers
      { geo: lathe([[0, -0.36], [0.11, -0.35], [0.14, -0.13], [0.19, 0.06], [0.2, 0.09], [0.17, 0.1], [0, 0.03]], 10), color: cells(10, (r) => (r === 3 || r === 4 ? C.rust : r > 4 ? C.deep : r === 0 ? C.dark : C.iron)), bone: 'foreL', matrix: cuff },
      { geo: blob([0.52, 0.79, 0.44], [0.122, 0.118, 0.12], { w: 7, h: 5 }), color: C.dark, bone: 'handL' },
      ...[0.082, 0.0, -0.082].map((d) => ({ geo: tube([[0.535 - d * 0.35, 0.79 + d, 0.535], [0.46 - d * 0.35, 0.79 + d, 0.585], [0.385 - d * 0.3, 0.79 + d, 0.51]], [0.044, 0.048, 0.036], { seg: 2, sides: 5, round: false, up: [0, 1, 0] }), color: cells(5, (r) => (r === 1 ? C.iron : C.plate)), bone: 'handL' })),
      { geo: tube([[0.52, 0.895, 0.46], [0.43, 0.925, 0.52]], [0.046, 0.036], { seg: 1, sides: 5, round: false }), color: C.plate, bone: 'handL' },
      // hooks swinging from the yoke ends
      { geo: solid(new THREE.TorusGeometry(0.038, 0.015, 3, 6)), color: C.link, matrix: at([0.87, 1.275, -0.2], [0, 0.3, 0], [0.9, 1.5, 1]), bone: 'hangL1' }, { geo: solid(new THREE.TorusGeometry(0.038, 0.015, 3, 6)), color: C.link, matrix: at([0.87, 1.19, -0.2], [0, 1.5, 0], [0.9, 1.5, 1]), bone: 'hangL2' },
      { geo: tube([[0.87, 1.155, -0.2], [0.87, 1.06, -0.2], [0.9, 0.98, -0.2], [0.965, 0.99, -0.2], [0.985, 1.07, -0.2]], [0.019, 0.024, 0.029, 0.022, 0.003], { seg: 5, sides: 4, round: false }), color: C.rust, bone: 'hangL2' },
    ]));

    /* a captain's cloak of dulse, the red weed: long ruffled blades with a dark rib and torn ember edges, hung on their floats */
    const blade = (x0, z0, x1, z1, y1, wid, ph, chain, under) => { const y0 = 1.27, a = Math.atan2(x1 - x0, z1 - z0) + Math.PI / 2, n = 6, m = under ? 2 : 3, mid = (u) => { const out = Math.sin(Math.min(1, u * 1.6) * Math.PI / 2); return [x0 + (x1 - x0) * out + 0.02 * Math.sin(u * 7 + ph), y0 + (y1 - y0) * u + 0.05 * Math.sin(u * 3.14), z0 + (z1 - z0) * out + 0.03 * Math.sin(u * 9 + ph)]; };
      P.push({ geo: sheet((u, v) => { const w = wid * (0.62 + 0.42 * Math.sin(Math.min(1, u * 1.05) * Math.PI * 0.72)) * (u > 0.97 ? 0.3 : 1) * (1 + 0.16 * Math.sin(u * 21 + ph * 3 + v * 1.4)), [x, y, z] = mid(u), rib = 0.03 * (1 - v * v), r = 0.05 * v * v * Math.sin(u * 19 + ph + v * 2.4), tear = u > 0.8 ? 0.07 * v * Math.sin(ph * 5 + 1) : 0; return V(x + Math.sin(a) * v * w + Math.sin(a - 1.57) * (rib + r), y + tear, z + Math.cos(a) * v * w + Math.cos(a - 1.57) * (rib + r)); }, 0.012, n, m), color: under ? cells(m, (r) => (r > 4 ? C.kelpMid : C.kelpDark), n) : cells(m, (r, c) => (r > 4 ? C.kelpTip : c === 1 ? C.kelpMid : C.kelp), n), ...chain }); };
    const KB = { chain: ['kelpB1', 'kelpB2'] }; blade(0.12, -0.2, 0.15, -0.5, 0.16, 0.12, 1, KB, true); blade(-0.12, -0.2, -0.17, -0.5, 0.2, 0.12, 2.4, KB, true);
    blade(0.0, -0.25, 0.0, -0.6, 0.09, 0.115, 0.4, KB); blade(0.2, -0.22, 0.31, -0.5, 0.26, 0.105, 3, KB); blade(-0.2, -0.22, -0.32, -0.5, 0.19, 0.105, 1.7, KB);
    for (const [q, L] of [[1, 'L'], [-1, 'R']]) blade(0.26 * q, -0.1, 0.54 * q, -0.32, 0.36 + 0.07 * q, 0.11, 2 + q, { chain: ['kelp' + L + '1', 'kelp' + L + '2'] });
    for (const [x, y, z, r] of [[0.085, 1.04, -0.5, 0.036], [-0.1, 0.96, -0.54, 0.031], [-0.33, 0.98, -0.42, 0.034]]) add(blob([x, y, z], [r, r * 1.5, r], { w: 6, h: 4 }), C.float, 'kelpB1', { ink: false });
    // kelp mantle lapped round the throat
    for (let i = 0; i < 6; i++) { const a = 0.78 + (i / 5) * (TAU - 1.56), ca = Math.sin(a), sa = Math.cos(a), L = 0.22 + 0.05 * (i % 2); add(sheet((u, v) => V(ca * (0.2 + L * u) + sa * v * 0.135 * (1.1 - u * u), 1.275 - 0.03 * u - 0.19 * u * u + 0.025 * (1 - v * v), sa * (0.2 + L * u) - ca * v * 0.135 * (1.1 - u * u)), 0.012, 3, 2), i % 2 ? C.kelpDark : C.kelpMid, 'torso'); }
    /* barnacles where the tide reaches */
    const cone = lathe([[1, -0.1], [0.55, 0.95], [0.3, 0.7], [0, 0.62]], 6), barn = (p, n, r, bone) => { const q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), V(...n).normalize()); P.push({ geo: cone, color: cells(6, (row) => (row > 0 ? 0x9a8468 : C.shell)), bone, ink: false, matrix: new THREE.Matrix4().compose(V(...p), q, V(r, r, r)) }); };
    barn([0.48, 0.27, 0.185], [0.3, 0.5, 1], 0.05, 'hull'); barn([0.57, 0.345, 0.17], [0.4, 0.5, 1], 0.036, 'hull'); barn([0.42, 0.2, 0.19], [0.2, 0.1, 1], 0.03, 'hull'); barn([-0.6, 0.4, 0.15], [-0.4, 0.6, 1], 0.046, 'hull'); barn([-0.68, 0.48, 0.13], [-0.4, 0.4, 1], 0.03, 'hull');
    barn([-0.76, 1.46, -0.15], [-0.3, 1, 0.5], 0.044, 'torso'); barn([0.2, 1.6, 0.12], [0.7, 0.8, 0.3], 0.036, 'head'); barn([-0.77, 0.96, 0.2], [-1, 0.3, 0.5], 0.038, 'foreR'); barn([0.1, 0.62, -0.29], [0.2, 0.2, -1], 0.04, 'hull');
    return P;
  }, { ink: 2.6 });

  // two drowned lamps in the dark of the hood, and the masthead lamp above it
  const lamps = s.skin(() => {
    const cut = (t) => [Math.cos(t), Math.sin(t) > 0 ? Math.sin(t) * 0.7 : Math.sin(t)], P = [];
    eyeF.forEach((f, i) => { const q = i ? -1 : 1, b = i ? 'eyeR' : 'eyeL', roll = 0.2 * q; P.push({ geo: patch(f, 0.062, 0.047, { roll, lift: 0.012, seg: 16, shape: cut, hole: 0.7 }), color: 0x2fa39c, bone: b }, { geo: patch(f, 0.047, 0.035, { roll, lift: 0.015, seg: 16, shape: cut }), color: C.eye, bone: b }, { geo: patch(f, 0.018, 0.016, { x: -0.012, y: 0.004, lift: 0.02, seg: 8 }), color: 0xffffff, bone: b });
      P.push(...lidLines(f, q, 0.05, 0.05, { color: C.eye, lift: 0.016, w: 0.013 })); });
    // Fresnel glass: ridged rings round a white heart, seen the same from every side
    const ridges = [0xffb23e, 0xffb23e, 0xffdf8a, 0xfffbe6, 0xffdf8a, 0xffb23e, 0xffb23e]; P.push({ geo: lathe([[0, -0.085], [0.05, -0.08], [0.078, -0.05], [0.092, -0.018], [0.092, 0.018], [0.078, 0.05], [0.05, 0.08], [0, 0.085]], 9), color: cells(9, (r) => ridges[Math.min(6, r)]), bone: 'lens', matrix: at([0, 1.915, -0.2]) });
    for (const q of [1, -1]) for (const z of [0, Math.PI]) P.push({ geo: stroke(plane([0, 1.915, -0.2], 0, z, 0), [[0.1 * q, 0], [0.5 * q, 0], [1.05 * q, 0]], [0.05, 0.12, 0.01], { lift: 0.002, seg: 4 }), color: 0xfff1b8, bone: 'rays' }); // the lighthouse sweep, folded away until it is wanted
    return P;
  }, { ink: 0, unlit: true });
  const aura = halo(rig, 'head', 0x4fe0cc, 0.55, 0.3); aura.position.set(0, 0.11, 0.33);

  rig.anchor('mouth', 'head', 0, -0.02, 0.36); rig.anchor('chest', 'torso', 0, 0.25, 0.42); rig.anchor('head', 'head', 0, 0.7, 0); rig.anchor('feet', 'body');
  for (const L of ['handL', 'handR']) { rig.bones[L].scale.setScalar(1.16); rig.rest.get(rig.bones[L]).s.setScalar(1.16); } // fists to match the promise

  let fire = 0, dim = 0, sweep = 0;
  const each = (fn) => { fn(1, 'L'); fn(-1, 'R'); };
  const arms = (b, x, z, fx = 0) => each((q, L) => { b['arm' + L].rotation.x += x; b['arm' + L].rotation.z += q * z; b['fore' + L].rotation.x += fx; });
  const beard = (b, x, z) => { for (const [i, n] of ['beard1', 'beard2', 'beard3'].entries()) { b[n].rotation.x += x * (1 + i * 0.35); b[n].rotation.z += z * (1 + i * 0.35); } };
  const kelp = (b, x, z) => { b.kelpB1.rotation.x += x; b.kelpB2.rotation.x += x * 1.5; each((q, L) => { b['kelp' + L + '1'].rotation.x += x * 0.8; b['kelp' + L + '1'].rotation.z += q * z; b['kelp' + L + '2'].rotation.x += x * 1.2; b['kelp' + L + '2'].rotation.z += q * z * 1.5; }); };
  const hooks = (b, x, z) => each((q, L) => { b['hang' + L + '1'].rotation.x += x; b['hang' + L + '1'].rotation.z += z; b['hang' + L + '2'].rotation.x += x * 1.3; b['hang' + L + '2'].rotation.z += z * 1.3; });
  const lids = (b, a) => { b.eyeL.scale.y -= a; b.eyeR.scale.y -= a; }, glare = (b, a) => { b.eyeL.rotation.z += a; b.eyeR.rotation.z -= a; };
  const rock = (b, a) => { b.body.rotation.z += a; b.body.position.x += ROLL * (Math.sin(a) - a); }; // a true roll: the crescent never skids (stand() sees to the height)
  rig.clip('idle', (b, t, k, w) => { // breathes like a hull at its moorings, and now and then remembers his hands
    const p = (t / 3.2) * TAU, look = Math.sin(t * 0.43) * Math.max(0, Math.sin(t * 0.29)) ** 0.5, grip = Math.max(0, Math.sin(t * 0.61 - 1)) ** 8; rock(b, w * 0.034 * Math.sin(p * 0.5)); b.torso.scale.x += w * 0.018 * Math.sin(p); b.torso.scale.z += w * 0.024 * Math.sin(p); b.torso.position.y += w * 0.014 * Math.sin(p); b.head.rotation.x += w * (0.05 + 0.035 * Math.sin(p - 0.8)); b.head.rotation.y += w * 0.34 * look; b.torso.rotation.y += w * 0.09 * look;
    arms(b, w * 0.04 * Math.sin(p - 0.5), w * 0.03 * Math.sin(p)); b.foreR.rotation.x -= w * 0.45 * grip; b.handR.rotation.z += w * 0.5 * grip * Math.sin(t * 5); b.handR.scale.addScalar(w * 0.06 * grip); beard(b, w * 0.05 * Math.sin(p - 1.4), w * (0.06 * Math.sin(p * 0.5 - 1.1) - 0.1 * look)); kelp(b, w * 0.06 * Math.sin(p - 1.2), w * 0.035 * Math.sin(p - 0.8)); hooks(b, w * 0.05 * Math.sin(p - 1), w * 0.14 * Math.sin(p * 0.5 - 1.3)); b.ring.rotation.z += w * 0.05 * Math.sin(p * 0.5 - 1); b.lens.rotation.x += w * 0.08 * Math.sin(p - 0.4);
  });
  const trudge = (amp) => (b, t, k, w) => { // rolls onto one fluke, swings the other round, thumps down
    const p = k * TAU, a = Math.sin(p), thump = Math.max(0, Math.cos(p * 2)) ** 6; rock(b, w * 0.2 * amp * a); b.body.rotation.y += w * 0.22 * amp * Math.cos(p); b.torso.scale.y -= w * 0.03 * thump; b.torso.rotation.z -= w * 0.11 * amp * a; b.torso.rotation.x += w * 0.1 * amp; b.head.rotation.z -= w * 0.08 * amp * a; b.head.rotation.x -= w * (0.05 * amp - 0.08 * thump);
    b.armL.rotation.x -= w * 0.45 * amp * a; b.armR.rotation.x += w * 0.45 * amp * a; b.foreL.rotation.x -= w * 0.25 * amp * Math.max(0, a); b.foreR.rotation.x -= w * 0.25 * amp * Math.max(0, -a); beard(b, w * 0.1 * Math.sin(p * 2 - 1), -w * 0.22 * amp * Math.sin(p - 0.6)); kelp(b, w * (0.16 * amp + 0.1 * Math.sin(p * 2 - 1)), w * 0.06 * Math.sin(p * 2)); hooks(b, w * 0.3 * Math.sin(p * 2 - 1), -w * 0.35 * amp * Math.sin(p - 0.8)); b.ring.rotation.z -= w * 0.12 * amp * Math.sin(p - 0.9);
  };
  rig.clip('walk', trudge(0.8), 1.2); rig.clip('run', trudge(1.35), 0.75);
  rig.clip('attack', (b, t, k, w) => { // both fists over the hood, a long breath at the top, and the whole anchor comes down with them
    const fall = Math.min(1, Math.max(0, (k - 0.35) / 0.14)) ** 1.9, wind = ramp01(k, 0, 0.28) * (1 - fall), hit = fall * (1 - ramp01(k, 0.72, 1)), r = settle(k, 0.49, 4, 8), hold = Math.sin(t * 60) * 0.012 * bump(k, 0.18, 0.3, 0.38); b.body.position.z += w * (-0.12 * wind + 0.42 * hit); rig.air += w * bump(k, 0.33, 0.42, 0.49); b.body.position.y += w * 0.1 * bump(k, 0.33, 0.42, 0.49); b.body.rotation.x += w * (-0.24 * wind + 0.3 * hit + 0.04 * r); b.torso.rotation.x += w * (-0.24 * wind + 0.8 * hit + 0.05 * r); b.torso.rotation.y += w * hold; b.torso.scale.y += w * (0.09 * wind - 0.08 * hit - 0.05 * r); b.head.rotation.x += w * (0.1 * wind - 0.62 * hit + 0.12 * r);
    each((q, L) => { b['arm' + L].rotation.x += w * (-2.75 * wind - 1.1 * hit + 0.06 * r); b['arm' + L].rotation.z += w * q * (-0.25 * wind - 0.6 * hit); b['fore' + L].rotation.x += w * (-0.35 * wind + 0.9 * hit); b['fore' + L].rotation.y += w * q * 0.4 * hit; b['hand' + L].rotation.x += w * (0.5 * wind - 0.5 * hit); b['hand' + L].scale.addScalar(w * 0.12 * hit); }); beard(b, w * (0.3 * wind - 0.5 * hit + 0.3 * r), 0); kelp(b, w * (-0.12 * wind + 0.7 * hit + 0.3 * r), w * 0.2 * hit); hooks(b, w * (0.4 * wind - 0.9 * hit + 0.5 * r), 0); b.ring.rotation.x += w * (0.2 * wind - 0.25 * hit + 0.35 * r); b.lens.rotation.x += w * 0.6 * r; glare(b, w * 0.26 * (wind + hit)); lids(b, w * 0.3 * (wind + hit)); fire = Math.max(fire, w * (0.5 * wind + 0.9 * hit));
  });
  rig.clip('energy', (b, t, k, w) => { // folds round his own light; then the masthead lamp takes the whole room
    const pray = ramp01(k, 0.02, 0.3) * (1 - ramp01(k, 0.42, 0.53)), open = ramp01(k, 0.42, 0.55) * (1 - ramp01(k, 0.8, 1)), r = settle(k, 0.55, 3, 7), sh = Math.sin(t * 55) * bump(k, 0.12, 0.4, 0.52); b.torso.rotation.x += w * (0.26 * pray - 0.26 * open + 0.03 * r); b.head.rotation.x += w * (0.4 * pray - 0.34 * open); b.body.position.x += w * 0.008 * sh; b.body.position.y += w * 0.06 * open; b.torso.scale.x += w * (0.08 * open - 0.03 * pray); b.torso.scale.y += w * (-0.05 * pray + 0.06 * open);
    each((q, L) => { b['arm' + L].rotation.x -= w * (0.25 * pray + 0.95 * open); b['arm' + L].rotation.y -= w * q * 0.42 * pray; b['arm' + L].rotation.z += w * q * (0.95 * open - 0.15 * pray); b['fore' + L].rotation.x -= w * (0.35 * pray + 0.5 * open); b['fore' + L].rotation.y += w * q * (-0.35 * pray + 0.9 * open); }); beard(b, w * (0.2 * pray - 0.3 * open + 0.2 * r), 0); kelp(b, w * (0.75 * open + 0.2 * r), w * 0.4 * open); hooks(b, w * (-0.8 * open + 0.4 * r), 0); b.ring.position.y += w * 0.14 * open; b.ring.scale.addScalar(w * 0.16 * open); b.ring.rotation.y += w * (TAU * ramp01(k, 0.36, 0.95)); b.lens.scale.addScalar(w * (0.45 * open + 0.1 * r)); sweep = Math.max(sweep, w * open); lids(b, w * 0.8 * bump(k, 0.02, 0.3, 0.44)); fire = Math.max(fire, w * Math.max(0.45 * pray, 1.3 * open));
  });
  rig.clip('hurt', (b, t, k, w) => { const h = bump(k, 0, 0.16, 1), r = settle(k, 0.08, 3.4, 5); b.body.position.z -= w * 0.14 * h; b.body.rotation.x -= w * 0.15 * h; rock(b, w * 0.1 * r); b.torso.rotation.x -= w * 0.16 * h; b.torso.scale.y -= w * 0.05 * h; b.head.rotation.x += w * 0.32 * h; b.head.rotation.z += w * 0.22 * r; arms(b, w * -0.45 * h, w * 0.3 * h, w * -0.5 * h); beard(b, w * (-0.6 * h + 0.3 * r), w * 0.3 * r); kelp(b, w * -0.35 * h, w * 0.12 * h); hooks(b, w * 0.8 * r, w * 0.5 * r); b.ring.rotation.z += w * 0.3 * r; b.lens.rotation.z += w * 0.7 * r; lids(b, w * 0.9 * bump(k, 0, 0.08, 0.72)); rig.ow += w * h; dim = Math.max(dim, w * 0.6 * h * Math.abs(Math.sin(t * 34))); });
  rig.clip('faint', (b, t, k, w) => { // the lamp gutters; he bows over it; then the anchor lies down on its side, the way anchors do
    const sag = ramp01(k, 0, 0.3), f = Math.min(1, Math.max(0, (k - 0.3) / 0.34)), tip = f * f, r = settle(k, 0.64, 3, 8), a = -1.28 * tip + 0.09 * r; rock(b, w * (0.1 * bump(k, 0.12, 0.3, 0.42) + a)); b.torso.rotation.x += w * (0.26 * sag - 0.1 * tip); b.head.rotation.x += w * (0.45 * sag - 0.2 * tip + 0.05 * r); b.head.rotation.z += w * (-0.22 * tip + 0.1 * r); b.torso.rotation.z += w * (-0.06 * tip);
    b.armL.rotation.x += w * (0.1 * sag - 0.5 * tip); b.armL.rotation.z += w * (0.1 * sag + 0.55 * tip); b.foreL.rotation.x += w * (0.25 * sag - 0.3 * tip); b.armR.rotation.x += w * (0.1 * sag - 0.35 * tip); b.armR.rotation.z += w * (-0.1 * sag + 0.42 * tip); b.foreR.rotation.x += w * 0.25 * sag; b.body.position.x -= w * 0.8 * tip; const g = 1.25 * tip + 0.25 * r; beard(b, w * (-0.25 * sag), w * g * 0.32); hooks(b, 0, w * g * 0.62); kelp(b, w * 0.1 * tip, 0); b.kelpB1.rotation.z += w * g * 0.3; b.kelpB2.rotation.z += w * g * 0.3; b.kelpL1.rotation.z += w * g * 0.25; b.kelpR1.rotation.z += w * g * 0.35; b.lens.rotation.z += w * (g * 0.7 + 0.4 * r); b.ring.rotation.z += w * 0.12 * r;
    lids(b, w * ramp01(k, 0.04, 0.24)); dim = Math.max(dim, w * Math.max(ramp01(k, 0.08, 0.34), bump(k, 0, 0.05, 0.12)));
  });
  rig.clip('happy', (b, t, k, w) => { // bangs fists together, chains jingle, lamp winks
    const e = ramp01(k, 0, 0.12) * (1 - ramp01(k, 0.88, 1)), p = k * TAU * 3, cl = Math.max(0, Math.sin(p)); rock(b, w * e * 0.13 * Math.sin(p * 0.5)); b.torso.scale.y += w * e * (0.05 * cl - 0.02); each((q, L) => { b['arm' + L].rotation.x -= w * e * 0.55; b['arm' + L].rotation.y -= w * q * e * (0.65 * cl - 0.2); b['fore' + L].rotation.x -= w * e * 0.35; b['fore' + L].rotation.y -= w * q * e * 0.3 * cl; }); b.head.rotation.x += w * e * 0.14 * Math.sin(p - 0.8); b.head.rotation.z += w * e * 0.12 * Math.sin(p * 0.5); beard(b, w * e * 0.3 * Math.sin(p - 1.2), w * e * 0.15 * Math.sin(p * 0.5)); hooks(b, 0, w * e * 0.5 * Math.sin(p - 1)); kelp(b, w * e * 0.15 * Math.sin(p - 1), w * e * 0.1); b.ring.rotation.z += w * e * 0.2 * Math.sin(p - 0.7); b.lens.rotation.z += w * e * 0.5 * Math.sin(p - 1); b.lens.scale.addScalar(w * e * 0.18 * cl); lids(b, w * e); rig.joy += w * e; fire = Math.max(fire, w * e * (0.2 + 0.4 * cl));
  });
  rig.clip('appear', (b, t, k, w) => { // drops out of the sky like what he is
    const f = Math.min(1, k / 0.3), q = 1 - f * f, land = bump(k, 0.29, 0.35, 0.58), r = settle(k, 0.3, 3.4, 6), up = 1 - ramp01(k, 0.45, 0.78); rig.air += w * (k < 0.3 ? 1 : 0); b.body.position.y += w * 3.2 * q; b.body.scale.addScalar(-w * 0.25 * q); rock(b, w * (0.3 * q + 0.11 * r)); b.torso.scale.y += w * (0.12 * q - 0.17 * land); b.torso.scale.x += w * 0.09 * land; b.torso.scale.z += w * 0.09 * land; b.torso.rotation.x += w * 0.22 * up; b.head.rotation.x += w * (0.45 * up + 0.12 * r); arms(b, w * (-0.7 * q + 0.15 * land), w * (0.8 * q + 0.12 * r), 0); beard(b, w * (-0.9 * q + 0.5 * r), 0); kelp(b, w * (1.3 * q + 0.35 * r), w * 0.5 * q); hooks(b, w * 1.0 * r, 0); b.ring.rotation.x += w * 0.4 * r; b.lens.rotation.x += w * 0.9 * r;
    lids(b, w * (1 - ramp01(k, 0.6, 0.72))); dim = Math.max(dim, w * (1 - ramp01(k, 0.56, 0.7))); fire = Math.max(fire, w * bump(k, 0.62, 0.76, 1));
  });
  rig.clip('sleep', (b, t, k, w) => { const p = (t / 3.6) * TAU; rock(b, w * 0.05 * Math.sin(p * 0.5)); b.torso.rotation.x += w * (0.2 + 0.015 * Math.sin(p)); b.torso.scale.z += w * 0.02 * Math.sin(p); b.head.rotation.x += w * (0.42 + 0.03 * Math.sin(p - 0.5)); each((q, L) => { b['arm' + L].rotation.x += w * 0.12; b['arm' + L].rotation.y -= w * q * 0.4; b['fore' + L].rotation.y -= w * q * 0.3; }); beard(b, w * (-0.22 + 0.03 * Math.sin(p - 1)), 0); kelp(b, w * 0.03 * Math.sin(p - 1), 0); hooks(b, 0, w * 0.06 * Math.sin(p * 0.5 - 1)); lids(b, w); dim = Math.max(dim, w * (0.55 + 0.12 * Math.sin(p))); });

  stand(s, touch(body, ['hull', 'torso', 'handL', 'handR', 'foreL', 'foreR', 'armL', 'armR'])); // the crescent all along its edge, both flukes, the hem, the yoke ends, the fists
  skim(s, ['kelpB1', 'kelpB2'], [0.02, 0.1, -0.6], 0.06);
  faces(rig, { every: 5.2, shut: 0.2 });
  const base = new THREE.Color(1, 1, 1); let f = 0, turn = 0;
  rig.tick((t, dt, r) => {
    f += (fire - f) * Math.min(1, dt * 12); const lit = 1 - Math.min(1, dim), g = (0.2 + 0.8 * lit) * (0.92 + 0.08 * wave(t, 0.5) + 0.04 * wave(t, 3.1)); lamps.material.color.copy(base).multiplyScalar(g * (1 + 0.5 * f)); aura.material.opacity = (0.22 + 0.55 * f) * lit; aura.scale.setScalar(0.5 + 0.45 * f);
    turn += dt * 5; r.bones.rays.rotation.y += turn; r.bones.rays.scale.setScalar(Math.max(0.001, sweep)); beard(r.bones, 0.012 * wave(t, 0.7), 0.02 * wave(t, 0.46, 1)); fire = dim = sweep = 0;
  });
  return rig;
}
