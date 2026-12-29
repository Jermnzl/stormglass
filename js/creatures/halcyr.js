// Halcyr, chapter boss: a heron-kingfisher of storm glass and cloud. Thirty-odd broken panes for wings, each cracked and lit from
// inside; a crown of lightning rods that arc to one another; a tail of falling rain. Where his heart should be there is a small dark
// disc with a corona round it, because something was taken out of the middle of his story. Always airborne: the feet hang just off the ground.
import * as THREE from 'three';
import { glow } from '../core/toon.js';
import { Rig, wave, bump, ramp01 } from './rig.js';
import { Sculpt, blob, tube, lathe, sheet, facing, plane, patch, stroke, mirror, settle, cells, fade, travel, halo, boltGeometry, skim, stand, touch, within } from './sulkie.js';

const C = { slate: 0x2a5280, deep: 0x18345a, mid: 0x4688b6, sky: 0x9adfe8, cloud: 0xf6f8f8, mist: 0xc3cfe0, bruise: 0x7f8dbb, copper: 0xd67f3a, brass: 0xf0b545, cream: 0xf6edd4, mask: 0x101f38, talon: 0x27304a, leaf: 0xc8fff0 };
const PANE = [0xf0fff8, 0xc4fdee, 0x92f6e2, 0x62e0da, 0x3cbccd, 0x2a94b6, 0x2473a0];
const TAU = Math.PI * 2, V = (x, y, z) => new THREE.Vector3(x, y, z), clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const rnd = (n) => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); }; // fixed cracks: he always breaks the same way

// one pane: origin, angle in the wing plane (0 = straight out, -90deg = down), length, half width, backward sweep
const FEATHERS = [], SMALL = [];
const pane = (list, o, deg, len, wid, back, chain, seed, z) => list.push({ o, a: deg * Math.PI / 180, len, wid, back, chain, seed, z });
for (let i = 0; i < 8; i++) { const u = i / 7; pane(FEATHERS, [2.5 + 0.5 * (1 - u) - 0.16 * u, 3.36 - 0.16 * u, 0], 18 - 86 * Math.pow(u, 0.86), 2.06 - 0.42 * u - 0.12 * Math.abs(u - 0.25), 0.21 + 0.02 * rnd(i), 0.28 + 0.1 * u, ['wingL3', 'wingL4'], i + 1, -0.03 * i); }
for (let i = 0; i < 6; i++) { const u = i / 5; pane(FEATHERS, [2.2 - 1.0 * u, 3.3 + 0.16 * u, -0.04], -74 - 12 * u, 1.5 - 0.16 * u + 0.1 * rnd(i * 3), 0.22, 0.42, i < 2 ? ['wingL3'] : ['wingL2'], i + 20, -0.24 + 0.035 * i); }
for (let i = 0; i < 3; i++) { const u = i / 2; pane(FEATHERS, [0.98 - 0.44 * u, 3.36 - 0.2 * u, -0.06], -88 - 10 * u, 1.2 - 0.22 * u, 0.21, 0.55, ['wingL1'], i + 40, -0.06 + 0.03 * i); }
// a second, shorter tier of pale glass between the slate and the long panes
for (let i = 0; i < 8; i++) { const u = i / 7; pane(SMALL, [0.92 + 2.02 * u, 3.3 + 0.2 * Math.sin(u * 2.6) - 0.05 * u, 0.075], -88 + 52 * u * u, 0.98 - 0.12 * u + 0.08 * rnd(i + 70), 0.16, 0.3, u < 0.25 ? ['wingL1', 'wingL2'] : u < 0.62 ? ['wingL2'] : ['wingL3'], i + 60, -0.012 * (i % 2)); }
const surface = (f) => {
  const ca = Math.cos(f.a), sa = Math.sin(f.a), prof = [0.3, 0.74, 1, 0.98, 0.82, 0.56, 0.06], j = (i, sd) => 1 + (rnd(f.seed * 7 + i * 3 + sd * 17) - 0.5) * (i > 1 && i < 6 ? 0.36 : 0.1), snap = (rnd(f.seed + 5) - 0.5) * 0.9;
  return (u, v) => { u = clamp(u); const x = Math.min(5.999, u * 6), i = Math.floor(x), k = x - i, sd = v < 0 ? 0 : 1, w = (prof[i] * j(i, sd) * (1 - k) + prof[i + 1] * j(i + 1, sd) * k) * f.wid, L = f.len * u, y = v * w + (u > 0.8 ? (u - 0.8) * snap * f.wid : 0) - 0.1 * f.len * u * u;
    return V(f.o[0] + ca * L - sa * y, f.o[1] + sa * L + ca * y, f.o[2] + f.z - f.back * u * u * f.len * 0.4 + v * 0.045 + 0.05 * Math.sin(u * 3)); };
};
/** The breastplate, as a surface: x, y on the front of him -> a point on the glass. */
const plate = (u, v, q) => V(q * (0.012 + 0.38 * (v + 1) * 0.5 * Math.sin(Math.PI * (0.16 + 0.78 * u))), 3.08 - 1.2 * u + 0.05 * (v + 1), 0.63 - 0.72 * u * u + 0.2 * Math.sin(u * 3) - 0.13 * (v + 1));
const onPlate = (x, y, lift = 0) => { let u = clamp((3.08 - y) / 1.2, 0.02, 0.98), v = -1; for (let i = 0; i < 3; i++) { v = clamp(2 * (Math.abs(x) - 0.012) / (0.38 * Math.sin(Math.PI * (0.16 + 0.78 * u))) - 1, -1, 1); u = clamp((3.08 - y + 0.05 * (v + 1)) / 1.2, 0.02, 0.98); } const p = plate(u, v, Math.sign(x) || 1); p.x = x; p.z += lift; return p; };

export function build({ quality = 'med' } = {}) {
  const rig = new Rig({ id: 'halcyr', height: 5, radius: 4.5, durs: { idle: 3, bow: 4.2, hover: 3, walk: 1.5, run: 1, attack: 1.15, energy: 1.7, hurt: 0.7, faint: 2.4, happy: 1.8, appear: 2.4, roar: 2.4, sleep: 4 } }), s = new Sculpt(rig, quality), hi = quality !== 'low';
  s.joint('core', 'body', [0, 2.45, -0.25]).joint('chest', 'core', [0, 2.75, 0.1]).joint('cloudA', 'chest', [0, 2.95, 0.18]).joint('cloudB', 'core', [0, 2.2, -0.5]).joint('heart', 'chest', [0, 2.68, 0.74]);
  s.joint('neck1', 'chest', [0, 3.0, 0.36]).joint('neck2', 'neck1', [0, 3.34, 0.78]).joint('neck3', 'neck2', [0, 3.72, 0.7]).joint('head', 'neck3', [0, 4.1, 0.62]).joint('jaw', 'head', [0, 4.13, 0.86]);
  s.joint('crown', 'head', [0, 4.36, 0.56]).pair('crownL', 'crown', [0.09, 4.34, 0.56]);
  const PLUME = s.chain('plume', 'head', [[0, 4.33, 0.42], [0, 4.33, -0.05], [0, 4.2, -0.5]]);
  s.pair('wingL1', 'chest', [0.36, 3.06, 0.0]).pair('wingL2', 'wingL1', [1.3, 3.5, -0.08]).pair('wingL3', 'wingL2', [2.38, 3.34, 0.02]).pair('wingL4', 'wingL3', [3.35, 3.2, -0.1]);
  s.pair('legL1', 'core', [0.24, 2.12, -0.3]).pair('legL2', 'legL1', [0.27, 1.42, -0.12]).pair('legL3', 'legL2', [0.29, 0.62, -0.34]);
  const TAIL = s.chain('tail', 'core', [[0, 2.12, -0.8], [0, 1.72, -1.45], [0, 1.38, -2.15], [0, 1.14, -2.9], [0, 1.02, -3.7]]);
  const headG = blob([0, 4.2, 0.7], [0.2, 0.185, 0.29], { w: 16, h: 11, f: (p, d) => { p.y += 0.05 * Math.max(0, -d.z) * Math.max(0, d.y); p.x *= 1 - 0.3 * Math.max(0, d.z) ** 2; p.y *= 1 - 0.28 * Math.max(0, d.z) ** 2; } });
  const eAz = 0.86, eEl = 0.12; s.joint('eyeL', 'head', facing(headG, eAz, eEl).origin, [0, eAz, 0]).joint('eyeR', 'head', facing(headG, -eAz, eEl).origin, [0, -eAz, 0]);

  // rods: [bone, base, tip]
  const RODS = [['crown', [0, 4.36, 0.62], [0, 5.08, 0.32]], ['crown', [0, 4.34, 0.5], [0, 4.86, 0.0]], ...[1, -1].flatMap((q) => [['crown' + (q > 0 ? 'L' : 'R'), [0.07 * q, 4.35, 0.6], [0.28 * q, 4.97, 0.28]], ['crown' + (q > 0 ? 'L' : 'R'), [0.12 * q, 4.31, 0.55], [0.5 * q, 4.75, 0.18]], ['crown' + (q > 0 ? 'L' : 'R'), [0.13 * q, 4.24, 0.47], [0.58 * q, 4.44, 0.04]]])];

  const body = s.skin(() => {
    const P = [], add = (geo, color, bone, o) => P.push({ geo, color, bone, ...o });
    /* trunk and heron neck: kingfisher slate behind, copper below, cloud-white throat with dark tears */
    P.push({ geo: tube([[0, 2.08, -0.85], [0, 2.35, -0.45], [0, 2.68, 0.0], [0, 3.0, 0.35]], [0.16, 0.42, 0.5, 0.3], { seg: 8, sides: 14, up: [1, 0, 0] }), color: cells(14, (r, c) => (c < 3 || c > 10 ? C.copper : c === 3 || c === 10 ? C.mid : C.slate)), chain: ['core', 'chest'] });
    P.push({ geo: tube([[0, 2.86, 0.2], [0, 3.1, 0.62], [0, 3.38, 0.82], [0, 3.7, 0.72], [0, 3.98, 0.52], [0, 4.18, 0.6]], [0.36, 0.26, 0.19, 0.165, 0.165, 0.2], { seg: 14, sides: 12, up: [1, 0, 0] }), color: cells(12, (r, c) => (c === 0 || c === 11 ? C.cloud : c === 1 || c === 10 ? C.mid : C.slate)), chain: ['chest', 'neck1', 'neck2', 'neck3', 'head'] });
    for (const [n, y, z] of [['neck1', 3.2, 0.93], ['neck2', 3.42, 1.005], ['neck2', 3.62, 0.93], ['neck3', 3.83, 0.79]]) add(blob([0, y, z], [0.026, 0.06, 0.02], { w: 6, h: 4, rot: [n === 'neck1' ? 0.6 : n === 'neck3' ? -0.6 : -0.2, 0, 0] }), C.deep, n, { ink: false });
    /* head: storm mask, white cheek flash, dagger bill */
    add(headG, cells(16, (r, c) => (r > 7 ? C.cloud : r < 3 ? C.mid : C.slate)), 'head');
    const bill = (y0, y1, z1, r0, sgn, bone, col) => add(tube([[0, y0, 0.84], [0, y0 - 0.02 * sgn, 1.12], [0, (y0 + y1) / 2 - 0.02 * sgn, 1.5], [0, y1, z1]], [r0, r0 * 0.78, r0 * 0.42, 0.006], { seg: 8, sides: 8, up: [1, 0, 0], flat: 0.8, round: false }), col, bone);
    bill(4.205, 4.03, 2.06, 0.118, -1, 'head', cells(8, (r) => (r > 6 ? 0xb6fff0 : r > 5 ? 0x5ccfd2 : C.mask))); bill(4.12, 4.0, 1.9, 0.09, 1, 'jaw', cells(8, (r) => (r > 6 ? 0xb6fff0 : r > 5 ? 0xf0b260 : C.copper)));
    P.push(...mirror([
      { geo: stroke(facing(headG, 0.95, 0.1), [[-0.26, -0.03], [-0.12, 0.0], [0.03, 0.015], [0.2, 0.06], [0.38, 0.14]], [0.03, 0.13, 0.2, 0.13, 0.01], { lift: 0.006, seg: 10 }), color: C.mask, bone: 'head', ink: false },
      { geo: stroke(facing(headG, 1.15, -0.28), [[-0.16, 0.0], [0.02, -0.02], [0.24, 0.05]], [0.02, 0.09, 0.01], { lift: 0.006, seg: 7 }), color: C.copper, bone: 'head', ink: false },
      { geo: tube([[0.09, 4.29, 0.965], [0.158, 4.315, 0.84], [0.196, 4.34, 0.66], [0.185, 4.4, 0.42]], [0.016, 0.042, 0.036, 0.004], { seg: 6, sides: 5, round: false }), color: C.mask, bone: 'head' }, // brow ridge, permanently furious
      /* wing arms and slate coverts with a bright hem */
      { geo: tube([[0.2, 2.98, -0.02], [0.72, 3.22, -0.04], [1.3, 3.5, -0.06], [1.85, 3.44, -0.02], [2.4, 3.34, 0.02], [3.05, 3.24, 0.0]], [0.24, 0.2, 0.165, 0.13, 0.115, 0.03], { seg: 14, sides: 8 }), color: cells(8, (r, c) => (r > 13 ? C.copper : C.slate)), chain: ['wingL1', 'wingL2', 'wingL3'] },
      ...Array.from({ length: hi ? 8 : 6 }, (_, i) => { const u = i / (hi ? 7 : 5), x = 0.72 + 1.92 * u, y = 3.27 + 0.26 * Math.sin(u * 2.5) - 0.03 * u, a = (-86 + 34 * u * u) * Math.PI / 180, L = 0.5 - 0.08 * u, ca = Math.cos(a), sa = Math.sin(a); return { geo: sheet((p, v) => { const w = 0.185 * Math.sin(Math.PI * (0.22 + 0.66 * p)), l = L * p * (1 - 0.2 * v * v * p); return V(x + ca * l - sa * v * w, y + sa * l + ca * v * w, 0.15 - 0.02 * (i % 2) - 0.1 * p + 0.03 * (1 - v * v)); }, 0.02, 4, 2), color: cells(2, (r) => (r > 2 ? C.sky : r > 1 ? C.mid : C.slate), 4), chain: ['wingL1', 'wingL2', 'wingL3'] }; }),
      { geo: tube([[2.4, 3.38, 0.03], [2.5, 3.62, 0.02], [2.7, 3.84, -0.03]], [0.062, 0.045, 0.004], { seg: 3, sides: 5, round: false }), color: C.copper, bone: 'wingL3' }, // wrist spur
      /* legs: cloud-hemmed breeches, long heron shins, copper joints */
      { geo: tube([[0.22, 2.2, -0.36], [0.26, 1.85, -0.26], [0.27, 1.5, -0.13]], [0.25, 0.21, 0.08], { seg: 5, sides: 9 }), color: cells(9, (r) => (r > 5 ? C.cloud : r > 4 ? 0xf0b878 : r < 2 ? C.slate : C.copper)), bone: 'legL1' },
      { geo: blob([0.27, 1.42, -0.12], 0.075, { w: 7, h: 5 }), color: C.copper, bone: 'legL2' }, { geo: tube([[0.27, 1.42, -0.12], [0.28, 1.0, -0.23], [0.29, 0.62, -0.34]], [0.052, 0.036, 0.046], { seg: 3, sides: 6 }), color: C.deep, bone: 'legL2' },
      { geo: blob([0.29, 0.62, -0.34], 0.066, { w: 7, h: 5 }), color: C.copper, bone: 'legL3' },
      ...[[-0.14, 0.3], [0.0, 0.38], [0.14, 0.3], [0.0, -0.22]].map(([dx, dz]) => ({ geo: tube([[0.29, 0.6, -0.34], [0.29 + dx * 0.7, 0.46, -0.34 + dz * 0.55], [0.29 + dx, 0.26, -0.34 + dz * 0.85], [0.29 + dx * 1.05, 0.1, -0.34 + dz * 0.72]], [0.042, 0.04, 0.034, 0.003], { seg: 5, sides: 5, round: false }), color: cells(5, (r) => (r > 3 ? C.cream : C.talon)), bone: 'legL3' })),
    ]));
    /* thunderhead mantle: whole billowing masses, white on top and bruised under every lobe */
    const cloud = (c, lobes, bone, w, h) => {
      const L = lobes.map(([x, y, z, r]) => [V(x, y, z), r]), reach = (d) => { let far = 0.02; for (const [q, r] of L) { const b = q.x * d.x + q.y * d.y + q.z * d.z, k = b * b - q.lengthSq() + r * r; if (k > 0) far = Math.max(far, b + Math.sqrt(k)); } return far; }, p = V();
      const shade = fade((x, y, z) => { p.set(x - c[0], y - c[1], z - c[2]); let best = 9, k = 0; for (const [q, r] of L) { const e = Math.abs(p.distanceTo(q) - r); if (e < best) { best = e; k = (p.y - q.y) / r; } } return k; }, [[-0.75, C.bruise], [-0.3, C.mist], [0.12, C.cloud]]);
      add(blob(c, 1, { w, h, f: (v, d) => { v.copy(d).multiplyScalar(reach(d)); } }), shade, bone, { smooth: true });
    };
    for (const q of [1, -1]) cloud([0.44 * q, 3.02, 0.12], [[0.02 * q, 0.1, 0.02, 0.27], [0.2 * q, 0.1, -0.08, 0.23], [-0.03 * q, -0.02, 0.28, 0.2], [0.1 * q, -0.2, 0.1, 0.2], [-0.06 * q, 0.24, -0.24, 0.22], [0.36 * q, 0.2, -0.14, 0.15], [-0.02 * q, -0.32, 0.2, 0.13], [0.05 * q, -0.1, -0.24, 0.2]], 'cloudA', 20, 14);
    cloud([0, 3.3, -0.14], [[0, 0.02, 0, 0.24], [0.17, 0, -0.08, 0.17], [-0.17, 0, -0.08, 0.17], [0, -0.1, -0.2, 0.17]], 'cloudA', 14, 8);
    cloud([0, 2.3, -0.7], [[0, 0.16, -0.02, 0.24], [0.2, 0, 0.02, 0.21], [-0.2, 0, 0.02, 0.21], [0, -0.12, -0.12, 0.18], [0.3, -0.12, 0.12, 0.13], [-0.3, -0.12, 0.12, 0.13]], 'cloudB', 18, 10);
    /* crown of lightning rods on cream insulators */
    const disc = lathe([[0, -0.02], [0.066, -0.016], [0.066, 0.008], [0, 0.024]], 7);
    for (const [bone, a, b] of RODS) { const A = V(...a), D = V(...b).sub(A), L = D.length(), q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), D.clone().normalize()), m = (k, sc = 1) => new THREE.Matrix4().compose(A.clone().addScaledVector(D, k), q, V(sc, 1.2, sc)); add(tube([a, A.clone().addScaledVector(D, 0.5), b], [0.034, 0.023, 0.008], { seg: 2, sides: 5, round: false }), C.brass, bone); add(disc, C.cream, bone, { matrix: m(0.07 / L) }); add(disc, C.cream, bone, { matrix: m(0.135 / L, 0.8) }); add(blob(A.clone().addScaledVector(D, 0.74), 0.034, { w: 6, h: 4 }), C.copper, bone); }
    /* tail root: slate panes that shed the rain */
    for (let i = 0; i < 5; i++) { const q = i - 2, a = q * 0.24; add(sheet((u, v) => { const w = 0.17 * Math.sin(Math.PI * (0.18 + 0.74 * u)); return V(Math.sin(a) * (0.1 + u * 1.15) + Math.cos(a) * v * w, 2.2 - 0.62 * u - 0.04 * Math.abs(q) + 0.03 * (1 - v * v), -0.72 - Math.cos(a) * u * 1.15 + Math.sin(a) * v * w); }, 0.022, 5, 2), cells(2, (r) => (r > 3 ? C.sky : r > 2 ? C.mid : C.slate), 5), 'tail1'); }
    return P;
  }, { ink: 3, own: true });

  /* the wings: lit panes with dark leaded edges, palest at the bone, a frost of light on every tip */
  const colourOf = (f, rows) => cells(2, (r, c) => (r === rows - 1 ? C.leaf : PANE[clamp(Math.floor(r * 6 / rows * (rows < 6 ? 0.45 : 0.98) + rnd(f.seed * 5 + r * 3 + c * 11) * 1.8 - 0.3), 0, 6)]), rows);
  const glass = s.skin(() => mirror([...FEATHERS.map((f) => [f, 6]), ...SMALL.map((f) => [f, 4])].map(([f, rows]) => ({ geo: sheet(surface(f), 0.03, rows, 2), flat: true, chain: f.chain.length > 1 ? f.chain : undefined, bone: f.chain[0], color: colourOf(f, rows) })))
    // breastplate: a keel of the same glass over the thing that burns in him
    .concat([1, -1].map((q) => ({ geo: sheet((u, v) => plate(u, v, q), 0.03, 5, 2), flat: true, bone: 'chest', color: cells(2, (r, c) => PANE[Math.min(6, Math.floor(r * 0.8) + c * 2)], 5) })))
    // two long nape plumes, the way herons wear them
    .concat([1, -1].map((q) => ({ geo: sheet((u, v) => V(q * (0.05 + 0.3 * u + 0.05 * Math.sin(u * 5)) + v * 0.055 * Math.sin(Math.PI * (0.12 + 0.86 * u)), 4.33 + 0.12 * u - 0.5 * u * u, 0.46 - 1.55 * u + 0.2 * u * u), 0.018, 7, 2), chain: PLUME, color: cells(2, (r) => (r > 5 ? 0xffffff : r > 3 ? PANE[1] : r > 1 ? PANE[3] : PANE[5]), 7) }))), { ink: 2.6, inkColor: 0x123a5a, unlit: true, transparent: true, opacity: 0.92 });
  // light can run out along the panes, and when he falls it goes out from the tips inward
  const G = { uReach: { value: 1.2 }, uWave: { value: -1 }, uBeam: { value: 0 } };
  glass.material.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, G); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vOut;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvOut = length(position.xy - vec2(0.0, 2.8)) / 4.6;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vOut; uniform float uReach; uniform float uWave; uniform float uBeam;').replace('#include <opaque_fragment>', 'float alight = 1.0 - smoothstep(uReach - 0.1, uReach + 0.03, vOut); outgoingLight = mix(outgoingLight * vec3(0.10, 0.17, 0.25), outgoingLight, alight) + vec3(1.0, 0.86, 0.5) * uBeam * exp(-pow((vOut - uWave) * 6.0, 2.0));\n#include <opaque_fragment>'); };
  glass.material.customProgramCacheKey = () => 'halcyr-glass';

  /* cracks and windows: white-gold light running outward from the heart */
  const cracks = s.skin(() => {
    const P = [], GOLD = 0xfff3b8;
    for (const f of FEATHERS) {
      const S = surface(f), n = f.seed, fr = (sd) => (u, v, l) => { const p = S(u, v); p.z += l * sd; return p; }, z = (i) => (rnd(n * 13 + i * 5) - 0.5) * 0.75, main = [[0.02, 0], [0.18, z(1)], [0.36, z(2)], [0.52, z(3)], [0.7, z(4)], [0.9, z(5) * 0.5]], k = 2 + (n % 2), twig = [main[k], [main[k][0] + 0.07, main[k][1] + 0.45 * Math.sign(z(7))], [main[k][0] + 0.16, main[k][1] + 0.62 * Math.sign(z(7))]].map(([u, v]) => [u, clamp(v, -0.9, 0.9)]);
      const W = [0.2, 0.17, 0.15, 0.11, 0.02], ch = { chain: f.chain.length > 1 ? f.chain : undefined, bone: f.chain[0], color: GOLD, ink: false };
      for (const sd of [1, -1]) P.push({ geo: stroke(fr(sd), main, W, { lift: 0.045, seg: 7 }), flip: sd < 0, ...ch }, { geo: stroke(fr(sd), twig, [0.03, 0.022, 0.004], { lift: 0.045, seg: 2 }), flip: sd < 0, ...ch });
    }
    // lit windows up both sides of the neck, like a stair in a lighthouse
    const NECK = [[0, 2.86, 0.2], [0, 3.1, 0.62], [0, 3.38, 0.82], [0, 3.7, 0.72], [0, 3.98, 0.52], [0, 4.18, 0.6]].map((p) => V(...p)), nc = new THREE.CatmullRomCurve3(NECK, false, 'centripetal'), nr = [0.36, 0.26, 0.19, 0.165, 0.165, 0.2];
    for (let i = 0; i < 7; i++) { const u = 0.2 + i * 0.105, c = nc.getPoint(u), t = nc.getTangent(u), x = u * 5, j = Math.min(4, Math.floor(x)), r = nr[j] + (nr[j + 1] - nr[j]) * (x - j), k = 1 - i * 0.075, fwd = V(0, -t.z, t.y).multiplyScalar(-1), side = V(0.93, 0, 0).addScaledVector(fwd, -0.34).normalize(), o = c.clone().addScaledVector(side, r * 0.99), a1 = V().crossVectors(t, side).normalize(), f = (a, b, l) => o.clone().addScaledVector(a1, a).addScaledVector(t, b).addScaledVector(side, l - a * a * 2.4);
      P.push({ geo: patch(f, 0.052 * k, 0.085 * k, { lift: 0.008, seg: 4, rings: 1 }), color: i % 3 === 0 ? 0xffd873 : i % 3 === 1 ? 0xb8ffee : 0x7ff0dc, bone: u < 0.3 ? 'neck1' : u < 0.52 ? 'neck2' : 'neck3', ink: false }); }
    for (const [y, z, k] of [[2.98, -0.39, 1], [2.83, -0.53, 0.82], [2.69, -0.69, 0.66]]) P.push({ geo: patch(plane([0, y, z], -0.94, Math.PI, 0), 0.055 * k, 0.105 * k, { lift: 0.02, seg: 4 }), color: k > 0.9 ? 0xffd873 : 0xb8ffee, bone: z > -0.6 ? 'chest' : 'core', ink: false });
    // kingfisher spangles down the wing arms and over the brow
    for (let i = 0; i < 10; i++) { const u = i / 9, x = 1.0 + 1.5 * u, y = 3.27 + 0.26 * Math.sin(0.75 + u * 1.9) + (i % 2 ? 0.07 : 0.0), z = 0.13 - 0.02 * u + (i % 2 ? -0.05 : 0); P.push({ geo: patch(plane([x, y, z], -0.5, 0, 0), 0.04 - 0.012 * u, 0.028 - 0.008 * u, { lift: 0.02, seg: 5 }), color: C.sky, chain: ['wingL1', 'wingL2', 'wingL3'], ink: false }); }
    for (const [az, el, r] of [[2.3, 0.35, 0.02], [2.65, 0.05, 0.022], [2.2, -0.12, 0.018], [1.75, 0.62, 0.016]]) P.push({ geo: patch(facing(headG, az, el), r, r * 0.8, { lift: 0.01, seg: 5 }), color: C.sky, bone: 'head', ink: false });
    // the plate is split from the heart outward
    for (const [a, r1, jit] of [[0.55, 0.36, 0.05], [1.12, 0.33, -0.04], [-0.35, 0.33, 0.05], [-0.95, 0.44, -0.05], [-1.36, 0.62, 0.03]]) { const pt = (r, w) => [Math.cos(a) * r - Math.sin(a) * w, 2.68 + Math.sin(a) * r + Math.cos(a) * w]; P.push({ geo: stroke((x, y, l) => onPlate(x, y, l), [pt(0.17, 0), pt(0.17 + (r1 - 0.17) * 0.4, jit), pt(0.17 + (r1 - 0.17) * 0.7, -jit * 0.6), pt(r1, 0)], [0.05, 0.036, 0.026, 0.004], { lift: 0.05, seg: 5 }), color: GOLD, bone: 'chest', ink: false }); }
    const out = mirror(P);
    // an eclipse where the heart should be: a corona round nothing
    const HF = plane([0, 2.68, 0.775], 0.18, 0, 0), ray = (n, q, ph) => (t) => { const r = 1 + q * (0.5 + 0.5 * Math.cos(n * t + ph)) ** 3; return [Math.cos(t) * r, Math.sin(t) * r]; }, d = (x, y) => Math.hypot(x, y - 2.68);
    out.push({ geo: patch(HF, 0.17, 0.2, { lift: 0.0, seg: 40, rings: 1, hole: 0.42, shape: ray(8, 0.62, 0) }), color: fade(d, [[0.09, 0xffffff], [0.17, 0xffe27a], [0.27, 0x9ffcea]]), smooth: true, bone: 'heart', ink: false }, { geo: patch(HF, 0.092, 0.108, { lift: 0.012, seg: 16 }), color: 0x0b1c36, bone: 'heart', ink: false }, { geo: patch(HF, 0.052, 0.06, { lift: 0.016, x: 0.022, y: -0.026, seg: 10, hole: 0.86 }), color: 0x2b5f8c, bone: 'heart', ink: false });
    return out;
  }, { ink: 0, unlit: true, side: THREE.DoubleSide });
  const run = travel(cracks.material, { axis: [0.34, 0.05, 0], abs: true, speed: 0.55, low: 0.85, high: 2.3 });
  const eyes = s.skin(() => [1, -1].flatMap((q) => { const f = facing(headG, eAz * q, eEl), b = q > 0 ? 'eyeL' : 'eyeR', cut = (t) => [Math.cos(t), Math.sin(t) > 0 ? Math.sin(t) * (0.5 + 0.3 * q * Math.cos(t)) : Math.sin(t) * 0.85]; return [{ geo: patch(f, 0.112, 0.088, { lift: 0.012, seg: 18, shape: cut, hole: 0.72 }), color: 0xff9a22, bone: b }, { geo: patch(f, 0.086, 0.066, { lift: 0.017, seg: 18, rings: 2, shape: cut }), color: fade((x, y) => y, [[f.origin.y - 0.05, 0xfffbe0], [f.origin.y + 0.03, 0xffd34e]]), smooth: true, bone: b }, { geo: patch(f, 0.02, 0.038, { x: -0.018 * q, y: -0.004, lift: 0.025, seg: 8 }), color: 0x1a1020, bone: b }, { geo: patch(f, 0.015, 0.013, { x: -0.042 * q, y: 0.018, lift: 0.028, seg: 7 }), color: 0xffffff, bone: b }]; }), { ink: 0, unlit: true });

  /* the tail: ribbons of standing water that fray into rain */
  const RIB = [[0, 0, 1, 0.19], [0.3, 0.06, 0.9, 0.13], [-0.3, 0.06, 0.9, 0.13], [0.62, -0.05, 0.74, 0.1], [-0.62, -0.05, 0.74, 0.1]], path = new THREE.CatmullRomCurve3([[0, 2.2, -0.85], [0, 1.74, -1.5], [0, 1.38, -2.25], [0, 1.12, -3.05], [0, 1.02, -3.9], [0, 1.1, -4.7]].map((p) => V(...p)));
  const ribbon = s.skin(() => RIB.flatMap(([sx, dy, len, w], n) => {
    const fn = (u, v) => { const p = path.getPoint(Math.min(1, u * len)), sp = Math.pow(u, 0.8); return V(p.x + sx * sp * 1.9 + 0.09 * Math.sin(u * 8 + n) + v * w * (0.6 + 0.55 * Math.sin(u * Math.PI)) * (u > 0.98 ? 0.1 : 1), p.y + dy * u * 4 + 0.08 * Math.sin(u * 9 + n * 2) + 0.05 * (1 - v * v), p.z); }, z1 = -0.85 - 3.85 * len;
    const drops = [0, 1].map((i) => { const p = fn(1, 0); return { geo: blob([p.x + 0.06 * Math.sin(i * 3 + n), p.y - 0.03 * i, p.z - 0.16 - i * 0.22], [0.042 - i * 0.012, 0.042 - i * 0.012, 0.08 - i * 0.02], { w: 6, h: 4 }), color: 0xf0fffa, chain: TAIL }; });
    return [{ geo: sheet(fn, 0.018, 12, 2), smooth: true, color: fade((x, y, z) => (z + 0.85) / (z1 + 0.85), [[0.05, 0x2f7fb0], [0.4, 0x56c2dc], [0.75, 0xa6f1ec], [0.96, 0xf4fffc]]), chain: TAIL }, ...drops];
  }), { ink: 2.2, inkColor: 0x1b4a72, unlit: true, transparent: true, opacity: 0.86 });

  // rain falling from the tail and trailing wing edges; motion lives in the vertex shader
  const N = hi ? 84 : 44, rp = [], rf = [], ri = []; for (let i = 0; i < N; i++) { const tail = i < N * 0.72, u = 0.1 + 0.9 * rnd(i + 60), p = tail ? path.getPoint(u) : V((rnd(i * 3) > 0.5 ? 1 : -1) * (1.2 + 2.6 * rnd(i * 7)), 2.0, -0.5), x = p.x + (tail ? (rnd(i * 5) - 0.5) * (0.4 + 2.6 * u) : 0), h = 0.16 + 0.2 * rnd(i * 11), w = 0.009 + 0.006 * rnd(i * 13); for (const [dx, dz] of [[1, 0], [0, 1]]) { const b = rp.length / 3; for (const [a, q] of [[-1, 0], [1, 0], [0, 1]]) { rp.push(x + a * dx * w, p.y - 0.1 + q * h, p.z + a * dz * w); rf.push(rnd(i * 17), p.y - 0.1); } ri.push(b, b + 1, b + 2); } }
  const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.Float32BufferAttribute(rp, 3)); rg.setAttribute('aFall', new THREE.Float32BufferAttribute(rf, 2)); rg.setIndex(ri);
  const rainMat = glow(0xd8fbff, { transparent: true, opacity: 0.8, side: THREE.DoubleSide, forceSinglePass: true, depthWrite: false }), uRain = { value: 0 }, uHush = { value: 1 };
  rainMat.onBeforeCompile = (sh) => { sh.uniforms.uRain = uRain; sh.uniforms.uHush = uHush; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aFall; uniform float uRain; uniform float uHush;').replace('#include <begin_vertex>', '#include <begin_vertex>\nfloat fk = fract(aFall.x + uRain * (0.75 + 0.5 * aFall.x)); transformed.y -= fk * fk * aFall.y; transformed.y = mix(-0.5, transformed.y, step(aFall.x, uHush));'); };
  rainMat.customProgramCacheKey = () => 'halcyr-rain'; const rain = new THREE.Mesh(rg, rainMat); rain.frustumCulled = false; rig.root.add(rain);

  /* crown arcs: rod to rod, and when roused, rod to wingtip */
  const order = [7, 6, 5, 0, 2, 3, 4].map((i) => RODS[i]), arcN = 8, K = 7, arcG = boltGeometry(arcN, K), arcMat = glow(0xfff0a0, { side: THREE.DoubleSide }), arc = new THREE.Mesh(arcG, arcMat); arc.frustumCulled = false; rig.bones.head.add(arc);
  const tipAt = (r, out) => { const c = rig.bones[r[0]]; out.set(r[2][0] - s.pos[r[0]][0], r[2][1] - s.pos[r[0]][1], r[2][2] - s.pos[r[0]][2]).applyEuler(c.rotation).add(c.position); if (r[0] !== 'crown') out.applyEuler(rig.bones.crown.rotation).add(rig.bones.crown.position); return out; }, A = V(), B = V(), hm = new THREE.Matrix4(), wm = new THREE.Matrix4(), tq = new THREE.Quaternion();
  let volt = 0, want = 0, next = 0, hush = 0, bright = 0, flare = 0, beam = 0, beamAt = 0;
  const strike = () => {
    const far = volt > 0.75; if (far) within(rig, rig.bones.head, hm, tq).invert();
    for (let n = 0; n < arcN; n++) {
      const wide = n > 5, on = wide ? far && Math.random() < 0.6 : Math.random() < 0.3 + volt * 0.7; if (!on) { for (let i = 0; i < K; i++) arcG.put(n, i, 0, 0, 0, 0); continue; }
      if (wide) { const q = n > 6 ? 1 : -1; tipAt(RODS[q > 0 ? 4 : 7], A); B.set(1.32 * q, 0.42, -0.2).applyMatrix4(within(rig, rig.bones[q > 0 ? 'wingL4' : 'wingR4'], wm, tq)).applyMatrix4(hm); } else { tipAt(order[n], A); tipAt(order[n + 1], B); }
      const sag = wide ? 0.35 : 0.05 + 0.16 * volt * Math.random(), fat = wide ? 0.022 : 0.016 + 0.02 * volt;
      for (let i = 0; i < K; i++) { const u = i / (K - 1), e = Math.sin(u * Math.PI), jig = (wide ? 0.5 : 0.09) * e * (0.6 + volt); arcG.put(n, i, A.x + (B.x - A.x) * u + (Math.random() - 0.5) * jig, A.y + (B.y - A.y) * u + sag * e + (Math.random() - 0.5) * jig, A.z + (B.z - A.z) * u + (Math.random() - 0.5) * jig, fat * (wide ? 0.35 + e : 1)); }
    } arcG.done();
  };
  strike();
  const hCrown = halo(rig, 'crown', 0xffe9a0, 2, 0.3), hHeart = halo(rig, 'heart', 0xc8fff0, 2.4, 0.3); hCrown.position.set(0, 0.35, -0.2); hHeart.position.set(0, 0, 0.12);

  rig.anchor('mouth', 'head', 0, -0.06, 1.35); rig.anchor('chest', 'chest', 0, -0.1, 0.6); rig.anchor('head', 'head', 0, 0.95, -0.1); rig.anchor('feet', 'body');

  // a boss carries a bigger head than a real heron would
  rig.bones.head.scale.setScalar(1.3); rig.rest.get(rig.bones.head).s.setScalar(1.3);

  /* ------- motion ------- */
  const each = (fn) => { fn(1, 'L'); fn(-1, 'R'); };
  // lift (+ up), sweep (+ forward), and how far the outer joints follow
  const wing = (b, lift, sweep, l2 = lift * 0.5, l3 = lift * 0.5, l4 = lift * 0.35) => each((q, L) => { b['wing' + L + '1'].rotation.z += q * lift; b['wing' + L + '1'].rotation.y -= q * sweep; b['wing' + L + '2'].rotation.z += q * l2; b['wing' + L + '2'].rotation.y -= q * sweep * 0.5; b['wing' + L + '3'].rotation.z += q * l3; b['wing' + L + '3'].rotation.y -= q * sweep * 0.4; b['wing' + L + '4'].rotation.z += q * l4; b['wing' + L + '4'].rotation.y -= q * sweep * 0.3; });
  const beat = (b, p, w, a) => { wing(b, w * a * (0.5 * Math.sin(p) + 0.1), w * a * 0.24 * Math.cos(p), w * a * 0.24 * Math.sin(p - 0.75), w * a * 0.3 * Math.sin(p - 1.35), w * a * 0.26 * Math.sin(p - 1.95)); b.body.position.y += w * a * 0.17 * -Math.sin(p - 0.55); b.core.rotation.x += w * a * 0.035 * Math.sin(p - 0.9); };
  const neck = (b, a, c, d, h) => { b.neck1.rotation.x += a; b.neck2.rotation.x += c; b.neck3.rotation.x += d; b.head.rotation.x += h; };
  const legs = (b, x, y, z) => each((q, L) => { b['leg' + L + '1'].rotation.x += x; b['leg' + L + '2'].rotation.x += y; b['leg' + L + '3'].rotation.x += z; });
  const tail = (b, x, y, ph = 0, amp = 0) => TAIL.forEach((n, i) => { b[n].rotation.x += x * (i ? 1 : 0.6) + amp * Math.sin(ph - i * 0.8); b[n].rotation.y += y * (i ? 1 : 0.5); });
  const crown = (b, flareAmt, tip = 0) => { b.crownL.rotation.z -= flareAmt; b.crownR.rotation.z += flareAmt; b.crown.rotation.x += tip; };
  const puffs = (b, a, c = a) => { b.cloudA.scale.addScalar(a); b.cloudB.scale.addScalar(c); };
  const lids = (b, a) => { b.eyeL.scale.y -= a; b.eyeR.scale.y -= a; };
  const pulse = (at, k) => { if (k > beam) { beam = k; beamAt = at; } }; // a wave of light at `at` (0 heart .. 1 wingtip)
  const glance = (t) => { const g = Math.floor(t / 2.7), e = ramp01(t / 2.7 - g, 0, 0.09), f = (i, j) => rnd(i * 3.1 + j) - 0.5; return [f(g - 1, 0) + (f(g, 0) - f(g - 1, 0)) * e, f(g - 1, 5) + (f(g, 5) - f(g - 1, 5)) * e]; }; // herons do not turn their heads, they have already turned them
  const hover = (b, t, k, w) => { // slow, enormous, unhurried
    const p = (t / 3) * TAU; beat(b, p, w, 1); neck(b, w * 0.05 * Math.sin(p - 0.9), w * -0.06 * Math.sin(p - 1.2), w * 0.05 * Math.sin(p - 1.5), w * 0.04 * Math.sin(p - 1.1)); const [gy, gz] = glance(t); b.neck2.rotation.y += w * 0.26 * gy; b.head.rotation.y += w * 0.5 * gy; b.head.rotation.z += w * 0.34 * gz; pulse(((t / 3 - 0.2) % 1) * 1.5, w * 0.3); legs(b, w * 0.06 * Math.sin(p - 1.4), w * 0.09 * Math.sin(p - 1.9), w * 0.12 * Math.sin(p - 2.4)); tail(b, 0, w * 0.07 * Math.sin(p / 2 - 0.8), p - 1, w * 0.075); puffs(b, w * 0.03 * Math.sin(p - 0.5)); crown(b, w * 0.03 * Math.sin(p - 1), 0);
  };
  rig.clip('idle', hover); rig.clip('hover', hover);
  const glide = (lean, amp) => (b, t, k, w) => { const p = k * TAU; b.core.rotation.x += w * lean; neck(b, -w * lean * 0.2, -w * lean * 0.25, -w * lean * 0.25, -w * lean * 0.25); beat(b, p, w, amp); wing(b, w * 0.06, -w * lean * 0.4, 0, 0, 0); legs(b, w * lean * 1.5, w * lean * 0.7, w * lean * 0.8); tail(b, -w * lean * 0.12, w * 0.06 * Math.sin(p - 1), p - 1.2, w * 0.08 * amp); b.body.rotation.z += w * 0.03 * Math.sin(p / 1); };
  rig.clip('walk', glide(0.28, 0.9)); rig.clip('run', glide(0.6, 1.15));
  rig.clip('attack', (b, t, k, w) => { // heron strike: draw the neck like a bow, loose the bill
    const wind = ramp01(k, 0, 0.38) * (1 - ramp01(k, 0.43, 0.5)), hit = ramp01(k, 0.43, 0.52) * (1 - ramp01(k, 0.66, 0.98)), r = settle(k, 0.52, 3.2, 6), sh = Math.sin(t * 50) * wind * 0.012; b.body.position.z += w * (-0.7 * wind + 1.7 * hit); b.body.position.y += w * (0.55 * wind - 0.75 * hit); b.body.position.x += w * sh; b.core.rotation.x += w * (-0.32 * wind + 0.62 * hit + 0.05 * r);
    neck(b, w * (-0.95 * wind + 0.5 * hit), w * (0.35 * wind + 0.45 * hit), w * (0.95 * wind + 0.2 * hit + 0.08 * r), w * (0.12 * wind - 0.95 * hit + 0.1 * r)); b.jaw.rotation.x += w * 0.34 * bump(k, 0.4, 0.49, 0.56); wing(b, w * (0.55 * wind - 0.18 * hit), w * (-0.35 * wind - 0.75 * hit), w * (0.32 * wind + 0.12 * hit), w * (0.25 * wind - 0.2 * hit), w * (0.2 * wind + 0.3 * r)); legs(b, w * (-0.3 * wind + 0.9 * hit), w * (0.5 * wind + 0.5 * hit), w * 0.5 * hit); tail(b, w * (0.1 * wind - 0.2 * hit + 0.08 * r), 0); crown(b, w * (-0.12 * wind + 0.1 * hit), w * (0.2 * wind - 0.4 * hit + 0.15 * r)); lids(b, w * 0.35 * (wind + hit)); want = Math.max(want, w * (0.5 * wind + hit)); bright = Math.max(bright, w * Math.max(0.35 * wind, hit * 0.7)); pulse(1.1 - 1.1 * ramp01(k, 0.05, 0.4), w * 0.5 * wind);
  });
  rig.clip('energy', (b, t, k, w) => { // wings overhead, crown drinks the sky, everything comes down at once
    const wind = ramp01(k, 0, 0.42) * (1 - ramp01(k, 0.5, 0.58)), cast = ramp01(k, 0.5, 0.6) * (1 - ramp01(k, 0.78, 1)), r = settle(k, 0.6, 3, 6), sh = Math.sin(t * 60) * 0.02 * bump(k, 0.12, 0.48, 0.6); b.body.position.y += w * (0.75 * wind - 0.15 * cast); b.body.position.z += w * (-0.25 * wind + 0.5 * cast); b.body.position.x += w * sh; b.core.rotation.x += w * (-0.3 * wind + 0.3 * cast + 0.05 * r); wing(b, w * (0.72 * wind - 0.24 * cast - 0.06 * r), w * (-0.12 * wind + 0.62 * cast + 0.1 * r), w * (0.34 * wind - 0.1 * cast), w * (0.26 * wind - 0.12 * cast), w * (0.2 * wind - 0.2 * cast + 0.12 * r));
    neck(b, w * (-0.42 * wind + 0.25 * cast), w * (-0.25 * wind + 0.2 * cast), w * (0.1 * wind + 0.12 * cast), w * (-0.18 * wind - 0.3 * cast)); b.jaw.rotation.x += w * (0.12 * wind + 0.42 * cast); legs(b, w * (0.35 * wind - 0.4 * cast), w * 0.4 * wind, w * 0.5 * wind); tail(b, w * (-0.12 * wind + 0.12 * cast), 0, t * 9, w * 0.05 * wind); crown(b, w * (0.34 * wind + 0.2 * cast), w * (-0.15 * wind - 0.25 * cast)); puffs(b, w * (0.14 * wind + 0.1 * cast + 0.05 * r)); want = Math.max(want, w * (1.0 * wind + 1.2 * cast)); bright = Math.max(bright, w * (0.6 * wind + 1.2 * cast)); pulse(1.15 - 1.2 * ((k * 5) % 1), w * 0.5 * wind); pulse(((k - 0.5) / 0.14) * 1.2, w * 0.9 * cast);
  });
  rig.clip('roar', (b, t, k, w) => { // gathers in, then opens the whole sky
    const wind = ramp01(k, 0, 0.24) * (1 - ramp01(k, 0.28, 0.36)), roar = ramp01(k, 0.28, 0.38) * (1 - ramp01(k, 0.8, 1)), r = settle(k, 0.38, 3, 5), tr = Math.sin(t * 44) * roar; b.body.position.y += w * (-0.35 * wind + 0.4 * roar); b.body.position.z += w * (-0.2 * wind + 0.35 * roar); b.core.rotation.x += w * (0.3 * wind - 0.38 * roar + 0.04 * r); wing(b, w * (-0.42 * wind + 0.42 * roar + 0.08 * r), w * (0.7 * wind - 0.28 * roar), w * (-0.3 * wind + 0.22 * roar), w * (-0.5 * wind + 0.2 * roar + 0.02 * tr), w * (-0.4 * wind + 0.18 * roar + 0.05 * tr));
    neck(b, w * (0.4 * wind + 0.12 * roar), w * (0.5 * wind - 0.3 * roar), w * (0.55 * wind - 0.12 * roar), w * (0.4 * wind + 0.12 * roar + 0.015 * tr)); b.jaw.rotation.x += w * (0.62 * roar + 0.02 * tr); b.head.rotation.y += w * 0.2 * roar * Math.sin((k - 0.3) * 9); b.neck2.rotation.y += w * 0.14 * roar * Math.sin((k - 0.3) * 9 - 0.4); legs(b, w * (0.5 * wind - 0.35 * roar), w * (0.6 * wind - 0.1 * roar), w * (0.4 * wind - 0.6 * roar)); tail(b, w * (0.14 * wind - 0.13 * roar), 0, t * 12, w * 0.04 * roar); crown(b, w * (-0.12 * wind + 0.45 * roar + 0.01 * tr), w * (0.2 * wind - 0.22 * roar)); puffs(b, w * (-0.08 * wind + 0.2 * roar + 0.012 * tr)); want = Math.max(want, w * 1.2 * roar); bright = Math.max(bright, w * 1.0 * roar); pulse((((k - 0.3) / 0.17) % 1) * 1.3, w * 0.7 * roar);
  });
  rig.clip('hurt', (b, t, k, w) => { const h = bump(k, 0, 0.18, 1), r = settle(k, 0.06, 3.2, 4.5); b.body.position.z -= w * 0.6 * h; b.body.position.y -= w * 0.25 * h; b.body.rotation.z += w * 0.1 * r; b.core.rotation.x -= w * 0.22 * h; neck(b, w * -0.4 * h, w * 0.2 * h, w * 0.5 * h, w * (0.35 * h + 0.2 * r)); b.head.rotation.z += w * 0.3 * r; wing(b, w * (0.35 * h + 0.12 * r), w * (0.45 * h), w * -0.2 * h, w * (-0.3 * h + 0.2 * r), w * 0.3 * r); legs(b, w * -0.5 * h, w * 0.7 * h, w * 0.5 * r); tail(b, w * 0.12 * h, w * 0.1 * r); crown(b, w * -0.15 * h, w * 0.3 * r); b.jaw.rotation.x += w * 0.35 * h; lids(b, w * 0.85 * bump(k, 0, 0.1, 0.75)); puffs(b, w * 0.12 * r); flare = Math.max(flare, w * h * Math.abs(Math.sin(t * 38))); });
  rig.clip('faint', (b, t, k, w) => { // the light gutters pane by pane; he folds to the ground like a wreck settling
    const fal = ramp01(k, 0, 0.3), dn = Math.min(1, Math.max(0, (k - 0.16) / 0.42)) ** 2, lay = ramp01(k, 0.5, 0.84), r = settle(k, 0.58, 3, 7); b.body.position.y -= w * (1.98 * dn - 0.07 * r); b.body.position.z -= w * 0.2 * dn; b.core.rotation.x += w * (-0.2 * fal * (1 - lay) + 0.18 * lay); b.body.rotation.z += w * (0.1 * fal * (1 - lay) + 0.05 * r); b.core.scale.y -= w * 0.1 * bump(k, 0.56, 0.62, 0.8);
    const fly = w * fal * (1 - lay), W = w * lay; wing(b, 0.75 * fly, 0.35 * fly, 0.3 * fly, 0.2 * fly, 0.3 * fly); each((q, L) => { const [e, f, g, h] = [1, 2, 3, 4].map((i) => b['wing' + L + i].rotation); e.x += 0.96 * W; e.y -= q * 0.87 * W; e.z -= q * 0.29 * W; f.y += q * 0.8 * W; f.z += q * 0.02 * W; g.y += q * 0.05 * W; g.z += q * 0.16 * W; h.y -= q * 0.14 * W; h.z += q * 0.1 * W; }); const lg = ramp01(k, 0.06, 0.36); legs(b, w * (-0.95 * lg - 0.5 * lay), w * (1.7 * lg + 1.1 * lay), w * (0.5 * lg - 1.6 * lay)); neck(b, w * (-0.35 * fal * (1 - lay) + 1.6 * lay), 0, w * -0.2 * lay, w * (0.45 * fal * (1 - lay) - 1.4 * lay + 0.05 * r)); b.neck1.rotation.y += w * 0.35 * lay; b.neck2.rotation.y += w * 0.55 * lay; b.neck3.rotation.y += w * 0.5 * lay; b.head.rotation.z += w * 0.1 * lay; tail(b, w * -0.16 * dn, w * 0.05 * lay); crown(b, w * -0.1 * lay, w * 0.2 * r); lids(b, w * 0.93 * ramp01(k, 0.3, 0.6)); puffs(b, w * -0.14 * lay); hush = Math.max(hush, w * ramp01(k, 0.05, 0.7)); flare = Math.max(flare, w * (1 - ramp01(k, 0.4, 0.7)) * Math.max(0, Math.sin(t * 31)));
  });
  rig.clip('bow', (b, t, k, w) => { // down on both feet for once, wings shut like a fan, and the long neck comes over and down until the bill rests on somebody's shoulder
    const p = (t / 4.2) * TAU, br = Math.sin(p); b.body.position.y += w * (-0.16 + 0.012 * br); b.core.rotation.x += w * (0.06 + 0.01 * br); each((q, L) => { const [e, f, g, h] = [1, 2, 3, 4].map((i) => b['wing' + L + i].rotation); e.x += 0.7 * w; e.y += q * 0.95 * w; e.z -= q * (0.5 + 0.015 * br) * w; f.y -= q * 0.5 * w; f.z -= q * 0.35 * w; g.y -= q * 0.5 * w; g.z -= q * 0.3 * w; h.y -= q * 0.4 * w; h.z -= q * 0.2 * w; });
    neck(b, w * (0.42 + 0.012 * br), w * 0.62, w * 0.3, w * (-0.42 + 0.02 * br)); b.head.rotation.z += w * 0.12; legs(b, w * -0.06, 0, w * 0.06); tail(b, w * 0.05, w * 0.03 * br); crown(b, w * -0.14, w * 0.18); puffs(b, w * 0.02 * br); lids(b, w * 0.55); hush = Math.max(hush, w * 0.5);
  });
  rig.clip('happy', (b, t, k, w) => { // a courting bow: neck looping, panes chiming
    const e = ramp01(k, 0, 0.14) * (1 - ramp01(k, 0.86, 1)), p = k * TAU * 2; beat(b, p, w * e, 0.55); wing(b, w * e * 0.25, -w * e * 0.1, w * e * 0.1, w * e * 0.12 * Math.sin(p * 3), w * e * 0.14 * Math.sin(p * 3 - 1)); b.body.position.y += w * e * 0.2; neck(b, w * e * 0.3 * Math.sin(p), w * e * 0.35 * Math.sin(p - 0.8), w * e * -0.3 * Math.sin(p - 1.6), w * e * (0.25 * Math.sin(p - 2.2) - 0.1)); b.neck2.rotation.z += w * e * 0.18 * Math.sin(p / 2); b.head.rotation.z += w * e * 0.25 * Math.sin(p / 2 - 0.5); crown(b, w * e * (0.2 + 0.1 * Math.sin(p * 2)), 0); tail(b, 0, w * e * 0.12 * Math.sin(p - 1)); puffs(b, w * e * 0.08 * Math.sin(p * 2)); lids(b, w * e * 0.35); want = Math.max(want, w * e * 0.4); bright = Math.max(bright, w * e * 0.4);
  });
  rig.clip('appear', (b, t, k, w) => { // stoops out of the cloud like a dropped star, wings swept back, then breaks them open
    const g = Math.min(1, k / 0.36), q = Math.pow(1 - g, 1.25), dv = 1 - ramp01(k, 0.27, 0.4), fl = bump(k, 0.3, 0.42, 0.72), r = settle(k, 0.4, 2.6, 5), cry = bump(k, 0.5, 0.64, 0.95), tr = Math.sin(t * 44) * cry; b.body.position.y += w * (8.6 * q + 0.3 * dv - 0.28 * bump(k, 0.36, 0.44, 0.62) + 0.3 * cry); b.body.position.z += w * (-6 * q + 0.35 * bump(k, 0.34, 0.44, 0.8)); b.core.rotation.x += w * (0.95 * dv - 0.42 * fl - 0.12 * cry);
    wing(b, w * (0.42 * dv + 0.42 * fl + 0.1 * r + 0.2 * cry), w * (-0.8 * dv + 0.42 * fl + 0.12 * r - 0.1 * cry), w * (-0.12 * dv + 0.1 * fl + 0.1 * cry), w * (-0.1 * dv - 0.25 * fl + 0.22 * r + 0.1 * cry), w * (-0.2 * fl + 0.28 * r + 0.03 * tr));
    neck(b, w * (-0.1 * dv - 0.32 * fl - 0.05 * cry), w * (-0.1 * dv + 0.2 * fl - 0.28 * cry), w * (-0.3 * dv + 0.3 * fl - 0.16 * cry), w * (-0.34 * dv + 0.1 * cry + 0.012 * tr)); b.jaw.rotation.x += w * (0.6 * cry + 0.02 * tr); legs(b, w * (1.0 * dv - 0.7 * fl), w * (0.7 * dv + 0.35 * fl), w * (0.6 * dv - 0.5 * fl)); crown(b, w * (-0.2 * dv + 0.12 * fl + 0.42 * cry), w * (-0.5 * dv + 0.2 * fl - 0.15 * cry)); tail(b, w * (-0.03 * dv - 0.1 * fl + 0.06 * r), 0, t * 14, w * 0.05 * dv); puffs(b, w * (-0.2 * dv + 0.2 * fl + 0.12 * cry));
    want = Math.max(want, w * Math.max(0.9 * dv, 1.1 * cry)); bright = Math.max(bright, w * Math.max(0.95 * dv, 0.8 * fl, cry)); pulse(((k - 0.34) / 0.2) * 1.2, w * 0.8 * ramp01(k, 0.33, 0.37) * (1 - ramp01(k, 0.5, 0.56))); pulse((((k - 0.56) / 0.16) % 1) * 1.3, w * 0.6 * cry);
  });
  rig.clip('sleep', (b, t, k, w) => { // sleeps on the wing, head tucked, wings mantled
    const p = (t / 4) * TAU; b.body.position.y += w * (0.05 + 0.06 * Math.sin(p)); wing(b, w * (-0.22 + 0.04 * Math.sin(p)), w * 0.62, w * -0.12, w * (-0.12 + 0.03 * Math.sin(p - 0.8)), w * -0.1); neck(b, w * -0.25, w * 0.75, w * 0.85, w * 0.5); b.neck3.rotation.y += w * 0.6; b.head.rotation.y += w * 0.5; legs(b, w * -0.25, w * 0.5, w * 0.2); tail(b, w * 0.04, 0, p, w * 0.03); puffs(b, w * (0.06 + 0.03 * Math.sin(p))); lids(b, w * 0.93); crown(b, w * -0.12, w * 0.15); hush = Math.max(hush, w * (0.6 + 0.08 * Math.sin(p)));
  });

  stand(s, touch(body, ['core', 'chest', 'head', 'jaw', 'legL2', 'legR2', 'legL3', 'legR3'], 12).concat(touch(glass, ['wingL2', 'wingR2', 'wingL3', 'wingR3', 'wingL4', 'wingR4'], 14)), true); // only matters when he comes down
  skim(s, TAIL, [0, 1.06, -4.6], [0.42, 0.36, 0.36, 0.4, 0.42]);
  const seed = Math.random() * 5, white = new THREE.Color(1, 1, 1), tint = new THREE.Color(), BRIGHT = new THREE.Color(1.25, 1.02, 0.62), DARK = new THREE.Color(0.66, 0.5, 1.15), INNER = new THREE.Color(0x2f7fae), TOLD = new THREE.Color(); let lit = 0, tell = 0, dead = 0;
  rig.tick((t, dt, r) => {
    const x = (t + seed) % 4.6, B2 = r.bones, sq = x < 0.16 ? 1 - Math.sin((x / 0.16) * Math.PI) : 1; B2.eyeL.scale.y = Math.max(0.06, B2.eyeL.scale.y * sq); B2.eyeR.scale.y = Math.max(0.06, B2.eyeR.scale.y * sq);
    const e = Math.min(1, dt * 10); volt += (want - volt) * e; lit += (bright - lit) * e; dead += (hush - dead) * Math.min(1, dt * 14); if (r.telling) { tint.copy(r.telling === 'bright' ? BRIGHT : DARK); TOLD.set(r.telling === 'bright' ? 0xffd070 : 0x6a2fb0); } tell += ((r.telling ? 1 : 0) - tell) * Math.min(1, dt * 5);
    run.uT.value += dt * (1 + 2.4 * volt); uRain.value += dt * 1.05; uHush.value = 1 - 0.85 * dead; next -= dt; if (next <= 0) { strike(); next = 0.04 + Math.random() * 0.08; }
    const gut = 1 - 0.55 * Math.min(1, flare), breath = 0.96 + 0.06 * wave(t, 0.33), fl = r._flash / (r._flashLen || 1), soul = 1 - 0.86 * dead;
    glass.material.color.copy(white).multiplyScalar(gut * breath * (1 + 0.16 * lit)).lerp(tint, 0.55 * tell); if (fl > 0) glass.material.color.lerp(r._flashColor, fl * 0.6).multiplyScalar(1 + fl); G.uReach.value = 1.25 - 1.32 * dead; G.uWave.value = beamAt; G.uBeam.value = beam * (1 - dead);
    cracks.material.color.copy(white).multiplyScalar((1 + 0.5 * lit) * gut * soul); eyes.material.color.copy(white).multiplyScalar((1 + 0.3 * lit) * (1 - 0.8 * dead)); arcMat.color.copy(white).multiplyScalar(1 + 0.6 * volt); arc.visible = dead < 0.5; ribbon.material.color.setRGB(1, 1, 1).multiplyScalar(1 - 0.5 * dead);
    // the storm inside shows faintly through the slate; tellings and hits colour it like any other body
    const M = body.material; if (fl > 0) { M.emissive.copy(r._flashColor); M.emissiveIntensity = fl; } else { M.emissive.copy(INNER).lerp(TOLD, tell * 0.7); M.emissiveIntensity = (0.1 + 0.2 * Math.min(1, lit) + 0.12 * tell) * gut * (1 - dead); }
    B2.heart.scale.setScalar((1 + 0.07 * wave(t, 0.66) + 0.45 * lit) * (1 - 0.7 * dead)); B2.heart.rotation.z += t * 0.35;
    hCrown.material.opacity = (0.16 + 0.55 * volt) * (1 - dead); hCrown.scale.setScalar(1.7 + 1.5 * volt); hHeart.material.opacity = (0.34 + 0.36 * Math.min(1.1, lit) + 0.06 * wave(t, 0.66)) * (1 - dead) * gut; hHeart.scale.setScalar(2.2 + 1.2 * lit);
    B2.body.position.y += 0.1 * (1 - dead); each((q, L) => { B2['wing' + L + '4'].rotation.y += 0.02 * wave(t, 2.3, q); }); for (const [i, n] of PLUME.entries()) { B2[n].rotation.x += -0.3 * dead * (i ? 0.2 : 1) + 0.07 * wave(t, 0.33, -1 - i * 0.7) + 0.02 * wave(t, 1.7, i); B2[n].rotation.y += 0.06 * wave(t, 0.41, i); } want = bright = hush = flare = beam = 0;
  });
  return rig;
}
