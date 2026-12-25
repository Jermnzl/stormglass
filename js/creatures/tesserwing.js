// Tesserwing: what comes out of a Fulgrub. The jar is open now and the lid hangs back like a hat. Four windows for wings, leaded and lit, and the
// bolt it swallowed as a grub runs loose along the lead. It has no mouth, and nothing it needs to say that a window cannot.
import * as THREE from 'three';
import { glow } from '../core/toon.js';
import { Rig, wave, bump, ramp01, ease } from './rig.js';
import { Sculpt, blob, tube, lathe, facing, plane, patch, stroke, eye, lidLines, faceBones, faces, mirror, settle, halo, cells, fade, stand, touch, within, boltGeometry, at } from './sulkie.js';

const C = { shine: 0xffffff, lip: 0xf2fffd, pale: 0xa6fff0, glass: 0x66ecec, deep: 0x3fb2e2, brass: 0xeeb23c, brassLight: 0xffe08a, brassDark: 0xa8622a, umber: 0x6e3a22, bolt: 0xffe27a, ink: 0x145a86, dark: 0x10233c, lead: 0x1d2140 };
const TAU = Math.PI * 2, V = (x, y, z) => new THREE.Vector3(x, y, z), clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, k) => a + (b - a) * k;
const rnd = (n) => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };

/* ------- the windows: panes as outlines in the plane of the wing, x out from the shoulder, y up ------- */
const DEG = Math.PI / 180, polar = (r, a) => [r * Math.cos(a), r * Math.sin(a)];
/** A forewing is a slice of a rose window: three lights between four ribs, each ending in a pointed arch with a round eye in it. */
function foreWindow() {
  const RIB = [[42, 1.02], [26, 1.14], [9, 1.07], [-11, 0.87]].map(([a, r]) => [a * DEG, r]), CUT = [[0.31, 0.56, 0.8], [0.37, 0.63, 0.84], [0.3, 0.53, 0.79]], out = [], rib = (i, k) => polar(RIB[i][1] * k, RIB[i][0]);
  const HUE = [[0x1a8f9c, 0x3f62d8, 0x8a4fd6, 0xf2664e, 0xffd04a, 0xfff1b0, 0x57cfe6], [0x0f7585, 0x4cc9c4, 0x3a86e0, 0xe8508f, 0xffa63a, 0xeafff6, 0xb04cc8], [0x1f9f8a, 0x6fdc9c, 0xe9b93a, 0xd64a6a, 0xff8a4a, 0xfff1b0, 0x5a55cc]];
  for (let i = 0; i < 3; i++) {
    const [a0, r0] = RIB[i], [a1, r1] = RIB[i + 1], arc = (k, n = 2) => Array.from({ length: n + 1 }, (_, j) => { const u = j / n; return polar(mix(r0, r1, u) * k, mix(a0, a1, u)); }), [c1, c2, c3] = CUT[i], am = (a0 + a1) / 2, rm = (r0 + r1) / 2;
    out.push([[polar(0.05, a0), rib(i, c1), ...arc(c1).slice(1, -1), rib(i + 1, c1), polar(0.05, a1)], HUE[i][0]]);
    const p = arc(c1), q = arc(c2), s = arc(c3); out.push([[p[0], q[0], q[1], q[2], p[2], p[1]], HUE[i][1]]);
    if (i % 2) out.push([[q[0], s[0], s[1], q[1]], HUE[i][2]], [[q[1], s[1], s[2], q[2]], HUE[i][6]]); else out.push([[q[0], s[0], q[2], q[1]], HUE[i][2]], [[s[0], s[1], s[2], q[2]], HUE[i][6]]);
    const tip = polar(rm * 1.13, am), side = (e, b) => { const f = [mix(e[0], tip[0], 0.55), mix(e[1], tip[1], 0.55)], o = polar(rm * 0.035, b); return [f[0] + o[0], f[1] + o[1]]; }, e0 = rib(i, 0.97), e1 = rib(i + 1, 0.97);
    out.push([[s[0], e0, side(e0, a0 + 0.9), tip, side(e1, a1 - 0.9), e1, s[2], s[1]], HUE[i][3 + (i % 2)]]);
    const m = polar(rm * (c3 + 1.09) / 2.02, am), R = 0.072 + 0.012 * (i === 1); out.push([Array.from({ length: 8 }, (_, j) => { const t = (j / 8) * TAU; return [m[0] + Math.cos(t) * R, m[1] + Math.sin(t) * R]; }), HUE[i][5], 1]);
  }
  return out;
}
const ROSE = [0.42, -0.24, 0.3];
/** A hindwing is the whole rose: eight petals round an eye as green as its own. */
function roseWindow() {
  const [cx, cy, R] = ROSE, out = [], P = (r, t) => [cx + Math.cos(t) * r * (1 + 0.16 * Math.max(0, Math.cos(t + 0.95)) ** 6), cy + Math.sin(t) * r * (1 + 0.24 * Math.max(0, Math.cos(t + 0.95)) ** 6)], N = 8, HUE = [0xe8508f, 0xffa63a, 0xb04cc8, 0xf2664e, 0xffd04a, 0xd64a6a, 0xff8a4a, 0x8a4fd6], RIM = [0x3a86e0, 0x57cfe6];
  for (let i = 0; i < N; i++) { const a = (i / N) * TAU + 0.2, h = TAU / N, b = a + h, m = a + h / 2; out.push([[P(0.085, a), P(0.17, a - 0.0), P(0.235, m), P(0.17, b), P(0.085, b), P(0.092, m)], HUE[i]], [[P(0.17, a), P(R, a), P(R * 1.02, a + h * 0.33), P(R * 1.02, a + h * 0.67), P(R, b), P(0.17, b), P(0.235, m)], RIM[i % 2]]); }
  out.push([Array.from({ length: 10 }, (_, j) => P(0.09, (j / 10) * TAU)), 0x35d08a, 1], [Array.from({ length: 6 }, (_, j) => P(0.036, (j / 6) * TAU)), 0xfff6b8, 2]);
  const j0 = P(R, 1.9), j1 = P(R, 2.65), j2 = P(R, 3.45); out.push([[[0.0, 0.05], j0, P(R, 2.27), j1], 0x1a8f9c], [[[0.0, 0.05], j1, P(R, 3.05), j2, [0.0, -0.1]], 0x0f7585]);
  return out;
}

export function build({ quality = 'med' } = {}) {
  const rig = new Rig({ id: 'tesserwing', height: 1.5, radius: 0.85, durs: { idle: 3.2, walk: 1.1, run: 0.7, attack: 0.9, energy: 1.35, hurt: 0.6, faint: 1.8, happy: 1.7, appear: 1.7, sleep: 4 } }), s = new Sculpt(rig, quality), hi = quality !== 'low';
  s.joint('float', 'body', [0, 0.88, 0]).joint('head', 'float', [0, 1.0, 0.02]).joint('lid', 'head', [0, 1.292, -0.075]);
  const ABD = s.chain('abd', 'float', [[0, 0.78, -0.05], [0, 0.63, -0.12], [0, 0.48, -0.16], [0, 0.34, -0.155]]);
  s.pair('feelL1', 'head', [0.05, 1.3, 0.05]).pair('feelL2', 'feelL1', [0.17, 1.45, 0.08]);
  s.pair('wingL1', 'float', [0.07, 0.97, -0.07]).pair('wingL2', 'wingL1', [0.62, 1.15, -0.1]).pair('lowL1', 'float', [0.06, 0.86, -0.08]).pair('lowL2', 'lowL1', [0.4, 0.66, -0.1]).pair('dropL1', 'lowL2', [0.665, 0.3, -0.12]).pair('dropL2', 'dropL1', [0.68, 0.2, -0.12]);
  s.pair('armL1', 'float', [0.1, 0.94, 0.1]).pair('armL2', 'armL1', [0.185, 0.85, 0.17]).pair('midL1', 'float', [0.1, 0.8, 0.05]).pair('midL2', 'midL1', [0.2, 0.67, 0.08]).pair('hindL1', 'abd1', [0.07, 0.75, -0.02]).pair('hindL2', 'hindL1', [0.14, 0.56, 0.0]);
  const headG = blob([0, 1.13, 0.045], [0.186, 0.172, 0.172], { w: 16, h: 10, f: (p, d) => { const low = Math.max(0, -d.y); p.x *= 1 + 0.05 * Math.max(0, d.y) - 0.2 * low; p.z *= 1 - 0.08 * low; if (d.y > 0.86) p.y -= (d.y - 0.86) * 0.12; } }), eAz = 0.56, eEl = -0.02;
  const eF = [facing(headG, eAz, eEl), facing(headG, -eAz, eEl)]; faceBones(s, 'head', eF[0], eF[1], eAz, [0.01, 0.1]);

  const hoop = (r, t, n, k = 4) => { const p = []; for (let i = 0; i <= k; i++) { const a = (i / k) * TAU; p.push([r + Math.cos(a) * t * 0.7, Math.sin(a) * t]); } return lathe(p, n); };
  // abdomen: the same insulator bells it had as a grub, threaded on a curve
  const BELL = [[[0, 0.705, -0.09], 0.118, 0.42, 'abd1'], [[0, 0.56, -0.145], 0.1, 0.22, 'abd2'], [[0, 0.425, -0.162], 0.082, -0.02, 'abd3'], [[0, 0.305, -0.15], 0.062, -0.24, 'abd4']], aim = (t) => [t, 0, 0];
  const skirt = (r) => lathe([[0, -0.52], [0.98, -0.53], [1.05, -0.42], [0.95, -0.1], [0.72, 0.4], [0, 0.62]].map(([a, y]) => [a * r, y * r * 1.15]), 14);
  const fore = foreWindow(), rose = roseWindow();
  const onFore = ([x, y], l = 0) => { const r = Math.hypot(x, y); return V(0.07 + x, 0.97 + y, -0.07 - 0.1 * r * r + 0.03 * Math.sin(y * 7) * r + l); }, onRose = ([x, y], l = 0) => V(0.06 + x, 0.9 + y, -0.085 - 0.09 * Math.hypot(x, y) + 0.03 * Math.cos((x - ROSE[0]) * 5) * Math.cos((y - ROSE[1]) * 5) + l);

  const body = s.skin(() => {
    const P = [], add = (geo, color, bone, o) => P.push({ geo, color, bone, ...o });
    // the ruff: four collars of brass dust, combed into points, dark in the partings
    const DUST = [C.umber, C.brassDark, C.brass, C.brassLight].map((h) => new THREE.Color(h)), tone = new THREE.Color();
    const collar = (y, r, drop, n, turn, z, bone, lift) => {
      const lock = (a) => { const k = 0.5 + 0.5 * Math.cos(a * n); return Math.pow(k, 0.7) * (0.8 + 0.2 * Math.sin(a * 2 + turn * 7)); }, g = lathe([[r * 0.45, 0.034], [r * 0.78, 0.03 + lift * 0.7], [r * 1.0, -0.015 + lift], [r * 0.5, -0.05]], n * 2, { warp: (v, a) => { const rr = Math.hypot(v.x, v.z) / r, tip = clamp((rr - 0.6) / 0.4), k = lock(a), q = 1 + tip * (0.34 * k - 0.16); v.x *= q; v.z *= q; v.y -= tip * tip * (drop * (0.1 + 0.9 * k)) - 0.012 * k * tip; } });
      add(g, (x, yy, zz) => { const rr = Math.hypot(x, zz) / r, k = lock(Math.atan2(x, zz)), u = clamp((rr - 0.5) / 0.6) * (0.35 + 0.65 * k); return u < 0.4 ? tone.copy(DUST[0]).lerp(DUST[1], u / 0.4) : u < 0.62 ? tone.copy(DUST[1]).lerp(DUST[2], (u - 0.4) / 0.22) : tone.copy(DUST[2]).lerp(DUST[3], clamp((u - 0.62) / 0.3)); }, bone, { smooth: true, matrix: at([0, y, z], [0.1, turn, 0]) });
    };
    collar(0.98, 0.222, 0.03, 11, 0.28, 0.018, 'head', 0.05); collar(0.925, 0.245, 0.08, 12, 0, 0.01, 'float', 0.015); collar(0.86, 0.205, 0.1, 11, 0.28, -0.002, 'float', 0.0);
    add(blob([0, 0.875, -0.005], [0.105, 0.115, 0.1], { w: 8, h: 5 }), C.brassDark, 'float', { ink: false });
    // jar neck, and the lid thrown back on its hinge
    add(hoop(0.082, 0.014, 12), C.brass, 'head', { matrix: at([0, 1.29, 0.02], [-0.06, 0, 0]) }); add(lathe([[0, -0.004], [0.074, -0.002], [0.074, 0.004], [0, 0.006]], 12), 0x0c2a44, 'head', { matrix: at([0, 1.284, 0.02], [-0.06, 0, 0]), ink: false });
    add(lathe([[0, 0], [0.092, -0.004], [0.099, 0.014], [0.087, 0.028], [0.091, 0.044], [0.078, 0.062], [0.045, 0.084], [0, 0.088]], 12), (x, y) => (y > 0.062 || y < 0.014 ? C.brass : y > 0.036 ? 0xc9823a : C.brassDark), 'lid', { matrix: at([0, 1.385, -0.097], [-1.75, 0, 0]) });
    { const f = plane([0, 1.385, -0.097], -0.18, 0, 0); add(patch(f, 0.078, 0.078, { lift: 0.005, seg: 16, hole: 0.8 }), 0xc8402f, 'lid', { ink: false }); add(patch(f, 0.062, 0.062, { lift: 0.004, seg: 14 }), C.brassLight, 'lid', { ink: false }); add(stroke(f, [[0.014, 0.04], [-0.016, 0.004], [0.012, -0.002], [-0.014, -0.04]], [0.004, 0.015, 0.014, 0.002], { lift: 0.007, seg: 9 }), C.brassDark, 'lid', { ink: false }); } // a red rubber ring and the maker's mark: a bolt, of course
    add(tube([[0, 1.288, -0.068], [0, 1.31, -0.095]], [0.014, 0.014], { seg: 1, sides: 5 }), C.umber, 'lid', { ink: false });
    // ferrules between the bells, and the spark pin
    for (const [c, r, t, b] of [[[0, 0.635, -0.122], 0.056, 0.32, 'abd1'], [[0, 0.495, -0.158], 0.047, 0.1, 'abd2'], [[0, 0.366, -0.157], 0.037, -0.13, 'abd3']]) add(hoop(r, 0.013, 10), C.brass, b, { matrix: at(c, aim(t)) });
    P.push({ geo: tube([[0, 0.27, -0.14], [0, 0.215, -0.118], [0, 0.165, -0.085]], [0.034, 0.022, 0.012], { seg: 3, sides: 7, up: [1, 0, 0] }), color: C.brass, bone: 'abd4' }, { geo: blob([0, 0.15, -0.072], 0.026, { w: 7, h: 5 }), color: C.brassLight, bone: 'abd4' });
    const boot = cells(5, (r) => (r > 4 ? C.brass : r > 3 ? C.brassLight : C.brassDark));
    P.push(...mirror([
      // combed feelers: a wire with a row of teeth on either side, and the bead it always had
      { geo: tube([[0.035, 1.295, 0.045], [0.075, 1.375, 0.05], [0.16, 1.44, 0.075], [0.26, 1.462, 0.12], [0.335, 1.44, 0.165]], [0.0125, 0.0105, 0.009, 0.0075, 0.005], { seg: 7, sides: 4 }), color: C.brassDark, chain: ['feelL1', 'feelL2'] },
      ...Array.from({ length: hi ? 7 : 5 }, (_, i) => { const u = i / (hi ? 6 : 4), x = 0.1 + 0.2 * u, y = 1.4 + 0.062 * Math.sin(u * 2.2 + 0.3), z = 0.058 + 0.09 * u, L = 0.1 * Math.sin(Math.PI * (0.24 + 0.62 * u)); return [1, -1].map((q) => ({ geo: tube([[x, y, z], [x + 0.022 + 0.014 * q, y + q * L * 0.95 + 0.01, z + 0.012]], [0.0075, 0.0015], { seg: 1, sides: 3, round: false }), color: q > 0 ? C.brass : 0xc9823a, chain: ['feelL1', 'feelL2'] })); }).flat(),
      { geo: blob([0.342, 1.436, 0.17], 0.019, { w: 6, h: 5 }), color: C.bolt, bone: 'feelL2' },
      // window frames: leading edge in brass, the rest in lead
      { geo: tube([[0, 0], polar(0.38, 39 * DEG), polar(0.74, 42 * DEG), polar(0.99, 42 * DEG)].map((p) => onFore(p)), [0.026, 0.021, 0.016, 0.009], { seg: 8, sides: 5, round: false }), color: cells(5, (r) => (r % 3 === 2 ? C.brassLight : C.brass)), chain: ['wingL1', 'wingL2'] },
      { geo: tube(fore.filter((p, i) => i % 6 === 4).flatMap(([o], i) => (i ? o.slice(2, 6) : o.slice(1, 6))).map((p) => onFore(p)).concat([onFore(polar(0.58, -11 * DEG)), onFore(polar(0.27, -11 * DEG)), onFore([0, 0])]), 0.0125, { seg: 21, sides: 3, straight: true, round: false }), color: C.lead, chain: ['wingL1', 'wingL2'] },
      { geo: tube([...Array.from({ length: 15 }, (_, i) => { const t = 1.9 - (i / 14) * (TAU - 1.55), k = Math.max(0, Math.cos(t + 0.95)) ** 6; return onRose([ROSE[0] + Math.cos(t) * ROSE[2] * 1.02 * (1 + 0.16 * k), ROSE[1] + Math.sin(t) * ROSE[2] * 1.02 * (1 + 0.24 * k)]); }), onRose([0.0, -0.1])], 0.0125, { seg: 16, sides: 3, round: false }), color: C.lead, chain: ['lowL1', 'lowL2'] },
      // drops of window glass on a chain, where a luna moth would have its tails
      { geo: tube([[0.655, 0.36, -0.125], [0.665, 0.3, -0.12]], 0.007, { seg: 1, sides: 4 }), color: C.brass, bone: 'dropL1', ink: false }, { geo: blob([0.668, 0.262, -0.12], [0.03, 0.05, 0.022], { w: 6, h: 4, f: (p, d) => { if (d.y > 0) p.x *= 1 - 0.6 * d.y; } }), color: 0xffa63a, bone: 'dropL1' }, { geo: blob([0.676, 0.158, -0.12], [0.024, 0.044, 0.018], { w: 6, h: 4, f: (p, d) => { if (d.y > 0) p.x *= 1 - 0.6 * d.y; } }), color: 0x57cfe6, bone: 'dropL2' },
      // brass legs: two folded in the ruff, four hanging in their boots
      { geo: tube([[0.09, 0.945, 0.09], [0.165, 0.86, 0.165], [0.13, 0.83, 0.225]], [0.016, 0.014, 0.024], { seg: 3, sides: 5 }), color: boot, chain: ['armL1', 'armL2'] },
      { geo: tube([[0.09, 0.81, 0.04], [0.2, 0.68, 0.08], [0.185, 0.54, 0.065], [0.19, 0.475, 0.085]], [0.017, 0.015, 0.022, 0.029], { seg: 4, sides: 5 }), color: boot, chain: ['midL1', 'midL2'] },
      { geo: tube([[0.06, 0.755, -0.03], [0.145, 0.57, 0.0], [0.135, 0.41, -0.015], [0.142, 0.34, 0.01]], [0.017, 0.014, 0.021, 0.028], { seg: 4, sides: 5 }), color: boot, chain: ['hindL1', 'hindL2'] },
      ...[[1.0, -0.36, 0.0095], [1.14, -0.28, 0.008], [1.1, -0.48, 0.008], [0.86, -0.46, 0.007]].map(([az, el, r]) => ({ geo: patch(facing(headG, az, el), r, r, { lift: 0.004, seg: 7 }), color: C.brass, bone: 'head', ink: false })),
    ]));
    for (const [q, f, L] of [[1, eF[0], 'L'], [-1, eF[1], 'R']]) {
      const slant = (t) => { const x = Math.cos(t), y = Math.sin(t); return [x, y + 0.2 * x * q * (0.6 + 0.4 * Math.abs(x)) + (y > 0 ? 0.04 : 0)]; };
      P.push(...eye(f, 'eye' + L, { rx: 0.064, ry: 0.073, iris: 0x159a6a, low: 0xffee5a, pupil: 0x081a2a, ink: C.dark, ps: 0.5, rim: 0.0065, dome: 0.015, glint: 1.1, shape: slant, lash: 0.9 }), ...lidLines(f, q, 0.062, 0.062, { color: C.dark, w: 0.013 }));
      P.push({ geo: stroke(f, [[0.05 * q, 0.045], [0.083 * q, 0.072], [0.112 * q, 0.082]], [0.016, 0.011, 0.001], { lift: 0.014, seg: 4 }), color: C.dark, bone: 'eye' + L, ink: false }); // one long lash
      P.push({ geo: stroke(f, [[-0.03 * q, 0.093], [0.004 * q, 0.108], [0.04 * q, 0.106]], [0.004, 0.014, 0.004], { lift: 0.013, seg: 5 }), color: C.dark, bone: 'brow' + L, ink: false });
    }
    const Hl = facing(headG, -0.75, 0.68); add(patch(Hl, 0.045, 0.019, { roll: 0.65, lift: 0.004, seg: 12 }), C.shine, 'head', { ink: false }); add(patch(Hl, 0.012, 0.01, { x: -0.046, y: -0.052, lift: 0.004, seg: 8 }), C.shine, 'head', { ink: false }); add(stroke(facing(headG, 2.3, -0.1), [[-0.07, -0.02], [0, -0.045], [0.07, -0.02]], [0.002, 0.014, 0.002], { lift: 0.003, seg: 8 }), C.shine, 'head', { ink: false });
    for (const [c, r, t, bone] of BELL) { const M4 = at(c, aim(t)), f = (a, b, l) => V(Math.sin(-0.8 + a) * r * (0.96 + l), b * r, Math.cos(-0.8 + a) * r * (0.96 + l)).applyMatrix4(M4); add(stroke(f, [[-0.42, -0.02], [0, 0.03], [0.42, -0.02]], [0.02, 0.18, 0.02], { lift: 0.02, seg: 6 }), C.shine, bone, { ink: false }); }
    return P;
  }, { ink: 2.2 });

  const shell = s.skin(() => BELL.map(([c, r, t, bone]) => ({ geo: skirt(r), color: fade((x, y) => y / r, [[-0.6, C.lip], [-0.44, C.lip], [-0.34, C.pale], [0.05, C.glass], [0.6, C.deep]]), smooth: true, bone, matrix: at(c, aim(t)) })).concat({ geo: headG, color: fade((x, y) => y, [[0.96, C.deep], [1.08, C.glass], [1.24, C.pale]]), smooth: true, bone: 'head' }), { ink: 2.2, inkColor: C.ink, transparent: true, opacity: 0.58, depthWrite: false }), inside = shell.hull.material;

  /* the glass in the windows: one fan to a pane. The lead is drawn by the shader, as thick as it is far from the middle, and the lightning runs in it */
  const U = { uT: { value: 0 }, uVolt: { value: 0.3 }, uLit: { value: 1 }, uOut: { value: 0 }, uSweep: { value: -1 }, uNight: { value: 0 }, uFlash: { value: new THREE.Vector4(0, 0, 0, 0) } }, paneMat = glow(0xffffff, { vertexColors: true, side: THREE.DoubleSide });
  paneMat.onBeforeCompile = (q) => { Object.assign(q.uniforms, U); q.vertexShader = q.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aPane; varying vec4 vPane; varying vec2 vAt;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvPane = aPane; vAt = position.xy;');
    q.fragmentShader = q.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vPane; varying vec2 vAt; uniform float uT, uVolt, uLit, uOut, uSweep, uNight; uniform vec4 uFlash;').replace('#include <opaque_fragment>', `
      float d = vPane.x, k = vPane.y, id = vPane.z, w = fwidth(d) * 1.1, run = vPane.w, on = step(uOut * 1.02, fract(id * 7.31)), a = id * 40.0;
      vec3 c = outgoingLight * mix(0.72, 1.0, smoothstep(0.3 - 0.03, 0.3 + 0.03, k)); c = mix(c, c * 1.22 + 0.1, smoothstep(0.62, 0.68, k)); float st = sin(dot(vAt, vec2(cos(a), sin(a))) * 46.0 + sin(vAt.y * 31.0 + a) * 1.2); c = mix(c, c * 1.16 + 0.05, smoothstep(0.55, 0.62, st) * step(0.3, k));
      float sw = exp(-pow((run - uSweep) * 5.0, 2.0)); c *= uLit * (1.0 + 1.1 * sw); c = mix(vec3(0.035, 0.05, 0.11) + c * 0.1, c, on); c = mix(c, c * vec3(0.5, 0.42, 0.95), uNight);
      float p = fract(run * 1.15 - uT * 0.62), f = step(0.62 - 0.5 * uVolt, fract(sin(floor(uT * 9.0) * 12.9 + id * 311.0) * 437.5)), z = (smoothstep(0.7, 0.97, p) * f * (0.45 + uVolt) + uVolt * 0.55 * f) * mix(0.15, 1.0, on) + sw * 0.8;
      z *= 1.0 - 0.85 * smoothstep(0.0045, 0.0075, d + 0.0022 * sin(run * 70.0 + uT * 21.0 + a)); vec3 lead = mix(vec3(0.012, 0.015, 0.05), mix(vec3(1.0, 0.86, 0.34), vec3(1.0, 0.99, 0.86), smoothstep(0.5, 1.1, z)), smoothstep(0.12, 0.5, z)); lead = mix(lead, lead * vec3(0.75, 0.6, 1.4), uNight);
      outgoingLight = mix(mix(lead, c, smoothstep(0.0115 - w, 0.0115 + w, d)), uFlash.rgb, uFlash.a);
      #include <opaque_fragment>`); };
  paneMat.customProgramCacheKey = () => 'tesserwing-pane';
  let pg = PANES.get(quality);
  if (!pg) {
    const A = { position: [], normal: [], color: [], aPane: [], skinIndex: [], skinWeight: [] }, id = [], col = new THREE.Color(); let n = 0;
    for (const [list, on, L] of [[fore, onFore, ['wingL1', 'wingL2']], [rose, onRose, ['lowL1', 'lowL2']]]) for (const q of [1, -1]) {
      const W = s._weights({ chain: q > 0 ? L : L.map((b) => b.replace('L', 'R')) });
      list.forEach(([o, hex, top = 0], j) => {
        const c = o.reduce((m, p) => [m[0] + p[0] / o.length, m[1] + p[1] / o.length], [0, 0]), h = o.map((p, i) => { const r = o[(i + 1) % o.length], dx = r[0] - p[0], dy = r[1] - p[1]; return Math.abs((c[0] - p[0]) * dy - (c[1] - p[1]) * dx) / (Math.hypot(dx, dy) || 1); }), R = (Math.min(...h) + h.reduce((a, b) => a + b) / h.length) / 2, base = A.position.length / 3, tag = rnd(++n * 3.7); col.set(hex);
        [c, ...o].forEach((p, i) => { const v = on(p, 0.0025 * top * (i ? 1 : 1)); v.x *= q; const w = W(v); A.position.push(v.x, v.y, v.z); A.normal.push(0, 0, 1); A.color.push(col.r, col.g, col.b); A.aPane.push(i ? 0 : R, i ? 0 : 1, tag, Math.hypot(p[0], p[1])); A.skinIndex.push(w[0], w[1], 0, 0); A.skinWeight.push(w[2], w[3], 0, 0); });
        for (let i = 0; i < o.length; i++) id.push(base, base + 1 + i, base + 1 + (i + 1) % o.length);
        if (top) { const b2 = A.position.length / 3; [c, ...o].forEach((p, i) => { const v = on(p, -0.0025 * top); v.x *= q; const w = W(v); A.position.push(v.x, v.y, v.z); A.normal.push(0, 0, 1); A.color.push(col.r, col.g, col.b); A.aPane.push(i ? 0 : R, i ? 0 : 1, tag, Math.hypot(p[0], p[1])); A.skinIndex.push(w[0], w[1], 0, 0); A.skinWeight.push(w[2], w[3], 0, 0); }); for (let i = 0; i < o.length; i++) id.push(b2, b2 + 1 + i, b2 + 1 + (i + 1) % o.length); }
      });
    }
    pg = new THREE.BufferGeometry(); for (const [k, z] of [['position', 3], ['normal', 3], ['color', 3], ['aPane', 4], ['skinWeight', 4]]) pg.setAttribute(k, new THREE.Float32BufferAttribute(A[k], z)); pg.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(A.skinIndex, 4)); pg.setIndex(id); PANES.set(quality, pg);
  }
  const panes = s._add(pg, paneMat); panes.castShadow = true;

  /* live bolts: down the middle of it, from bead to bead when it is roused, and out along the front of the wings when it means it */
  const N = 6, K = 9, bg = boltGeometry(N, K), boltMat = glow(C.bolt, { side: THREE.DoubleSide, transparent: true, depthWrite: false, forceSinglePass: true }), bolts = new THREE.Mesh(bg, boltMat); bolts.frustumCulled = false; bolts.renderOrder = 1; rig.bones.float.add(bolts);
  const mA = new THREE.Matrix4(), mB = new THREE.Matrix4(), qA = new THREE.Quaternion(), LINE = ['head', 'float', ...ABD, 'abd4'].map(() => V()), pA = V(), pB = V(), pC = V(); let volts = 0, next = 0, charge = 0, lit = 1, out = 0, sweep = -1, dim = 0, tuck = 0, bk = 0, dk = 0;
  const seat = (bone, x, y, z, to) => to.set(x, y, z).applyMatrix4(within(rig, rig.bones[bone], mA, qA)).applyMatrix4(mB), ask = { volt: 0, lit: 0, out: 0, sweep: -1, amt: 0 };
  const strike = () => {
    within(rig, rig.bones.float, mB, qA).invert(); seat('head', 0, 0.22, 0.03, LINE[0]); seat('head', 0, 0.02, 0.0, LINE[1]); seat('abd1', 0, 0.06, -0.01, LINE[2]); seat('abd1', 0, -0.075, -0.04, LINE[3]); seat('abd2', 0, -0.07, -0.025, LINE[4]); seat('abd3', 0, -0.05, 0, LINE[5]); seat('abd4', 0, -0.19, 0.083, LINE[6]);
    for (let n = 0; n < N; n++) {
      const kind = n < 3 ? 0 : n < 4 ? 1 : 2, live = kind === 0 ? n < 1 + Math.ceil(volts * 2.4) || Math.random() < 0.2 : kind === 1 ? volts > 0.45 && Math.random() < 0.8 : volts > 0.75, q = n === 5 ? -1 : 1; if (!live) { for (let i = 0; i < K; i++) bg.put(n, i, 0, 0, 0, 0); continue; }
      if (kind === 1) { seat('feelL2', 0.172, -0.014, 0.09, pA); seat('feelR2', -0.172, -0.014, 0.09, pB); } if (kind === 2) { seat(q > 0 ? 'wingL1' : 'wingR1', 0.05 * q, 0.03, 0.02, pA); seat(q > 0 ? 'wingL2' : 'wingR2', 0.17 * q, 0.42, 0, pB); }
      const lo = kind ? 0 : Math.random() * 0.4, hiU = kind ? 1 : lo + 0.35 + Math.random() * 0.6, turn = Math.random() * 6;
      for (let i = 0; i < K; i++) { const u = i / (K - 1), e = Math.sin(u * Math.PI); if (kind) pC.lerpVectors(pA, pB, u); else { const x = Math.min(0.999, mix(lo, Math.min(1, hiU), u)) * 6, j = Math.floor(x); pC.lerpVectors(LINE[j], LINE[j + 1], x - j); } const r = kind ? 0.05 * e : 0.075 * (1 - 0.6 * (lo + u * (hiU - lo))); bg.put(n, i, pC.x + Math.sin(turn + i * 2.1) * r * Math.random() * 1.4, pC.y + (kind === 1 ? 0.05 * e : 0) + (Math.random() - 0.5) * r, pC.z + Math.cos(turn + i * 2.1) * r * Math.random(), (kind ? 0.0055 + 0.004 * e : 0.0075) * (0.7 + 0.6 * volts)); }
    } bg.done();
  };
  const aura = halo(rig, 'float', 0xffe88a, 1.7, 0); aura.position.set(0, 0.05, 0);
  rig.anchor('mouth', 'head', 0, 0.06, 0.24); rig.anchor('chest', 'float', 0, 0.02, 0.2); rig.anchor('head', 'head', 0, 0.42, 0); rig.anchor('feet', 'body');

  /* ------- motion ------- */
  const each = (fn) => { fn(1, 'L'); fn(-1, 'R'); }, on = (k, a, b, c, d) => ramp01(k, a, b) * (1 - ramp01(k, c, d)), once = (k, a, b) => { const u = ramp01(k, a, b); return u < 1 ? TAU * u : 0; }; // a full turn ends where it began, so nothing unwinds afterwards
  // fold: + brings the windows forward like shutters, - lays them back; lift raises them; tip is how far the outer half follows
  const wings = (b, fold, lift, tip = fold * 0.5, low = 0) => each((q, L) => { b['wing' + L + '1'].rotation.y -= q * fold; b['wing' + L + '1'].rotation.z += q * lift; b['wing' + L + '2'].rotation.y -= q * tip; b['low' + L + '1'].rotation.y -= q * (fold * 0.86 + low); b['low' + L + '1'].rotation.z += q * lift * 0.55; b['low' + L + '2'].rotation.y -= q * tip * 0.8; });
  const beat = (b, p, w, a) => { wings(b, w * a * (Math.sin(p) + 0.15), w * a * 0.42 * Math.sin(p + 0.9), w * a * 0.75 * Math.sin(p - 1.0), w * a * 0.3 * Math.sin(p - 0.5)); b.float.position.y += w * a * 0.085 * Math.sin(p - 1.9); b.float.rotation.x += w * a * 0.06 * Math.sin(p - 1.2); };
  const lids = (b, a) => { b.eyeL.scale.y -= a; b.eyeR.scale.y -= a; }, brows = (b, tilt, y = 0) => { b.browL.rotation.z += tilt; b.browR.rotation.z -= tilt; b.browL.position.y += y; b.browR.position.y += y; };
  const feel = (b, x, z) => each((q, L) => { b['feel' + L + '1'].rotation.x += x; b['feel' + L + '2'].rotation.x += x * 1.2; b['feel' + L + '1'].rotation.z += q * z; b['feel' + L + '2'].rotation.z += q * z * 1.2; }), curl = (b, x, z = 0, ph = 0, amp = 0) => ABD.forEach((n, i) => { b[n].rotation.x += x + amp * Math.sin(ph - i * 0.7); b[n].rotation.z += z * (0.6 + i * 0.3); });
  const legs = (b, x, z = 0) => each((q, L) => { b['mid' + L + '1'].rotation.x += x; b['mid' + L + '2'].rotation.x += x * 0.8; b['hind' + L + '1'].rotation.x += x * 0.9; b['hind' + L + '2'].rotation.x += x * 0.7; b['mid' + L + '1'].rotation.z += q * z; b['hind' + L + '1'].rotation.z += q * z; }), arms = (b, x, z) => each((q, L) => { b['arm' + L + '1'].rotation.x += x; b['arm' + L + '1'].rotation.z += q * z; b['arm' + L + '2'].rotation.x += x * 0.6; });
  const flare = (volt, lt = 0) => { ask.volt = Math.max(ask.volt, volt); ask.lit = Math.max(ask.lit, lt); }, wipe = (at, k) => { if (k > ask.amt) { ask.amt = k; ask.sweep = at; } };
  rig.clip('idle', (b, t, k, w) => { // hangs in the air on slow strokes; now and then it holds every window open to the light and says something with them
    const p = t * 1.15 * TAU, hold = Math.max(0, Math.sin(t * 0.52 - 0.5)) ** 3, f = (t / 6.4) * TAU, ear = Math.max(0, Math.sin(t * 0.83)) ** 8; beat(b, p, w * (1 - 0.85 * hold), 0.42); wings(b, w * -0.1 * hold, w * 0.16 * hold, w * -0.05 * hold); b.float.position.y += w * (0.05 + 0.03 * Math.sin(f * 2)); b.float.position.x += w * 0.05 * Math.sin(f); b.float.rotation.z -= w * 0.05 * Math.sin(f + 0.6); b.float.rotation.y += w * 0.08 * Math.sin(f * 0.5);
    b.head.rotation.y += w * 0.26 * Math.sin(t * 0.61) * (1 - 0.5 * hold); b.head.rotation.z += w * (0.07 * Math.sin(f) + 0.1 * ear); b.head.rotation.x += w * (0.05 * Math.sin(p * 0.5 - 1) - 0.1 * hold); curl(b, 0, w * 0.03 * Math.sin(f), p * 0.5, w * 0.05); legs(b, w * 0.09 * Math.sin(p - 2.6), 0); arms(b, w * 0.06 * Math.sin(p * 0.5), 0); feel(b, w * (0.09 * Math.sin(p * 0.5 - 2) + 0.03 * Math.sin(t * 31) * ear), w * (0.06 * Math.sin(f) - 0.12 * ear)); b.lid.rotation.x += w * 0.09 * Math.sin(p - 2.4); brows(b, 0, w * 0.006 * hold); flare(w * 0.5 * hold); wipe(((t * 0.62) % 1) * 1.6 - 0.1, w * 0.6 * hold);
  });
  const fly = (lean, hz, amp) => (b, t, k, w) => { const p = t * hz * TAU; b.float.rotation.x += w * lean; b.head.rotation.x -= w * lean * 0.75; beat(b, p, w, amp); wings(b, w * -0.16, w * -lean * 0.2, w * -0.08); b.float.position.y += w * (0.06 + 0.05 * lean); b.float.rotation.z += w * 0.09 * Math.sin(p * 0.5); b.float.position.x += w * 0.03 * Math.sin(p * 0.5 + 0.8); curl(b, w * lean * 0.22, w * 0.04 * Math.sin(p * 0.5), p, w * 0.07); legs(b, w * lean * 1.1 + w * 0.08 * Math.sin(p - 2), 0); feel(b, w * -lean * 0.9, w * 0.05 * Math.sin(p)); b.lid.rotation.x -= w * lean * 0.5; flare(w * 0.25); };
  rig.clip('walk', fly(0.24, 1.82, 0.5)); rig.clip('run', fly(0.58, 2.86, 0.62));
  rig.clip('attack', (b, t, k, w) => { // backs off with its windows flat, then swings the whole string of bells under itself and rings the foe with the pin
    const wind = on(k, 0, 0.28, 0.36, 0.48), hit = on(k, 0.38, 0.54, 0.64, 0.97), r = settle(k, 0.55, 3.2, 7), sh = Math.sin(t * 60) * bump(k, 0.12, 0.32, 0.42); b.float.position.z += w * (-0.28 * wind + 0.62 * hit); b.float.position.y += w * (0.05 + 0.2 * wind + 0.12 * hit); b.float.position.x += w * 0.006 * sh; b.float.rotation.x += w * (0.42 * wind - 1.05 * hit + 0.08 * r); b.head.rotation.x += w * (-0.3 * wind + 0.7 * hit); wings(b, w * (-0.85 * wind + 0.5 * hit + 0.14 * r), w * (0.24 * wind + 0.16 * hit), w * (-0.4 * wind - 0.3 * hit)); curl(b, w * (0.3 * wind - 0.13 * hit + 0.06 * r)); legs(b, w * (0.6 * wind - 0.5 * hit), w * 0.3 * hit); arms(b, w * -0.5 * hit, w * 0.4 * hit); feel(b, w * (0.4 * wind - 0.8 * hit + 0.3 * r), 0); b.lid.rotation.x += w * (0.3 * wind - 0.5 * hit + 0.4 * r); lids(b, w * 0.3 * Math.max(wind, hit)); brows(b, w * 0.5 * Math.max(wind, hit), -w * 0.012 * Math.max(wind, hit)); flare(w * Math.max(0.6 * wind, 1.2 * hit), w * 0.5 * hit); wipe(hit > 0.02 ? (k - 0.46) / 0.14 : 1.3 - k * 3.4, w * Math.max(0.6 * wind, hit));
  });
  rig.clip('energy', (b, t, k, w) => { // the shutters close, everything goes dark, and then all the windows are thrown open at once
    const wind = on(k, 0, 0.3, 0.44, 0.54), cast = on(k, 0.45, 0.56, 0.72, 0.98), r = settle(k, 0.56, 2.8, 6), sh = Math.sin(t * 64) * bump(k, 0.16, 0.42, 0.52); wings(b, w * (1.12 * wind - 0.36 * cast - 0.12 * r), w * (-0.1 * wind + 0.3 * cast + 0.06 * r), w * (0.62 * wind - 0.3 * cast + 0.12 * r)); b.float.position.y += w * (0.05 - 0.05 * wind + 0.2 * cast); b.float.position.z += w * (-0.08 * wind - 0.06 * cast); b.float.position.x += w * 0.006 * sh; b.float.rotation.x += w * (0.2 * wind - 0.3 * cast); b.head.rotation.x += w * (0.34 * wind + 0.08 * cast); b.head.position.y += w * (-0.02 * wind + 0.015 * cast); curl(b, w * (-0.16 * wind + 0.1 * cast), 0, t * 20, w * 0.02 * wind); legs(b, w * (-0.5 * wind + 0.3 * cast), w * 0.35 * cast); arms(b, w * -0.7 * cast, w * 0.9 * cast); feel(b, w * (0.7 * wind - 0.55 * cast + 0.2 * r), w * (-0.3 * wind + 0.35 * cast)); b.lid.rotation.x += w * (1.6 * wind - 0.4 * cast + 0.3 * r);
    lids(b, w * bump(k, 0.04, 0.36, 0.48)); rig.ow += w * wind * 0.4; brows(b, w * (0.2 * wind + 0.1 * cast), w * 0.012 * cast); flare(w * Math.max(0.9 * wind, 1.5 * cast), w * 0.9 * cast); dim = Math.max(dim, w * wind * 0.75); wipe(wind > cast ? 1.4 - ((k * 6) % 1) * 1.5 : ((k - 0.47) / 0.16) * 1.3, w * Math.max(0.7 * wind, 1.6 * cast));
  });
  rig.clip('hurt', (b, t, k, w) => { const h = bump(k, 0, 0.15, 1), r = settle(k, 0.05, 3.4, 5); b.float.position.z -= w * 0.34 * h; b.float.position.y += w * (0.05 - 0.05 * h); b.float.rotation.x -= w * 0.32 * h; b.float.rotation.z += w * 0.3 * r; b.float.rotation.y += w * 0.2 * r; wings(b, w * (0.5 * h + 0.3 * r), w * 0.2 * h, w * (0.5 * h - 0.3 * r)); b.head.rotation.x += w * 0.35 * h; b.head.rotation.z += w * 0.3 * r; curl(b, w * -0.24 * h, w * 0.12 * r); legs(b, w * -0.6 * h, w * 0.2 * r); feel(b, w * -0.7 * h, w * 0.3 * r); b.lid.rotation.x += w * (0.7 * h + 0.5 * r); lids(b, w * 1.1 * bump(k, 0, 0.08, 0.78)); rig.ow += w * h * 1.5; brows(b, w * -0.35 * h, w * 0.006 * h); out = Math.max(out, w * h * (0.35 + 0.3 * Math.abs(Math.sin(t * 37)))); flare(w * 0.7 * h); });
  rig.clip('faint', (b, t, k, w) => { // the windows go dark one by one; it comes down in two long swings and lies as flat as a dropped pane
    const dn = ramp01(k, 0.1, 0.64), lay = ramp01(k, 0.4, 0.7), sw = Math.sin(k * TAU * 1.35) * (1 - ramp01(k, 0.45, 0.7)), r = settle(k, 0.68, 3, 9); rig.lie += w * ramp01(k, 0.5, 0.66); b.float.position.y -= w * 0.5 * dn; b.float.position.x += w * 0.26 * sw; b.float.position.z += w * 0.12 * lay; b.float.rotation.z += w * (0.5 * sw + 0.06 * lay); b.float.rotation.x += w * (0.2 * dn + 1.26 * lay); wings(b, w * (0.34 * sw * (1 - lay) + 0.05 * lay), w * (0.35 * (1 - lay) * dn - 0.1 * lay), w * -0.2 * sw * (1 - lay), w * -0.08 * lay); b.head.rotation.x += w * (0.2 * dn - 0.75 * lay + 0.05 * r); b.head.rotation.z += w * 0.2 * lay; b.head.rotation.y += w * 0.3 * lay; curl(b, w * (0.06 * dn + 0.02 * lay)); legs(b, w * 0.4 * lay, w * 0.5 * lay); arms(b, w * 0.3 * lay, w * 0.6 * lay); feel(b, w * (0.3 * dn - 0.5 * lay), w * -0.3 * lay); b.lid.rotation.x -= w * (0.25 * lay - 0.3 * r); lids(b, w * ramp01(k, 0.05, 0.3)); brows(b, w * -0.3 * dn); out = Math.max(out, w * ramp01(k, 0.04, 0.66)); flare(w * 0.8 * bump(k, 0, 0.06, 0.2)); dim = Math.max(dim, w * 0.55 * ramp01(k, 0.4, 0.8)); });
  rig.clip('happy', (b, t, k, w) => { // turns once all the way round with every window singing, and lifts its hat to you
    const e = on(k, 0, 0.12, 0.88, 1), p = t * 2.9 * TAU, hat = on(k, 0.5, 0.6, 0.7, 0.8), a = k * TAU; beat(b, p, w * e * (1 - 0.7 * hat), 0.5); wings(b, w * -0.1 * e, w * 0.2 * e); b.float.rotation.y += w * once(k, 0.06, 0.5); b.float.position.y += w * (0.05 + e * (0.17 + 0.05 * Math.sin(a * 3)) - 0.1 * hat); b.float.position.x += w * e * 0.1 * Math.sin(a * 2); b.float.rotation.z -= w * e * 0.12 * Math.sin(a * 2); b.head.rotation.z += w * (0.16 * Math.sin(a * 3) * e * (1 - hat) + 0.14 * hat); b.float.rotation.x += w * 0.24 * hat; b.head.rotation.x += w * 0.2 * hat; b.lid.rotation.x += w * (1.7 * hat - 0.5 * bump(k, 0.72, 0.8, 0.95)); arms(b, w * (-0.6 * e - 0.4 * hat), w * 0.5 * e); legs(b, w * 0.2 * Math.sin(a * 5) * e, w * 0.15 * e); curl(b, w * -0.05 * e, w * 0.1 * Math.sin(a * 3) * e); feel(b, w * 0.2 * Math.sin(a * 6) * e, w * 0.2 * e); lids(b, w * on(k, 0.1, 0.2, 0.86, 0.95)); rig.joy += w * e; brows(b, w * e * -0.12, w * e * 0.012); flare(w * 0.8 * e, w * 0.35 * e); wipe(((k * 3.2) % 1) * 1.5 - 0.1, w * 0.9 * e);
  });
  rig.clip('appear', (b, t, k, w) => { // comes as a shut window, unlit. Something inside knocks twice; then it opens
    const q = 1 - ramp01(k, 0, 0.26), knock = bump(k, 0.24, 0.27, 0.31) + bump(k, 0.35, 0.38, 0.42), op = 1 - ramp01(k, 0.43, 0.58), r = settle(k, 0.57, 2.6, 6), cry = bump(k, 0.5, 0.62, 0.95); b.body.scale.addScalar(-w * 0.85 * q); b.float.position.y += w * (0.05 + 0.5 * q + 0.05 * knock + 0.14 * cry); wings(b, w * (1.32 * op - 0.24 * knock - 0.3 * cry - 0.12 * r), w * (-0.06 * op + 0.24 * cry), w * (0.7 * op - 0.1 * knock - 0.2 * cry)); b.head.rotation.x += w * (0.55 * op - 0.12 * cry); b.lid.rotation.x += w * (1.7 * op - 0.5 * cry + 0.3 * r); curl(b, w * (-0.2 * op + 0.08 * cry)); legs(b, w * -0.6 * op, w * 0.2 * cry); arms(b, w * -0.4 * cry, w * 0.6 * cry); feel(b, w * (0.8 * op - 0.3 * cry + 0.2 * r), w * (-0.3 * op + 0.2 * cry)); lids(b, w * op); brows(b, 0, w * 0.012 * cry); out = Math.max(out, w * (1 - ramp01(k, 0.44, 0.7))); flare(w * Math.max(0.9 * knock, 1.2 * cry), w * 0.6 * cry); wipe(((k - 0.45) / 0.18) * 1.3, w * 1.4 * on(k, 0.44, 0.48, 0.6, 0.66));
  });
  rig.clip('sleep', (b, t, k, w) => { // sits on its boots with the windows laid back over it like a roof, lid shut, one lamp left on
    const br = Math.sin((t / 4) * TAU); rig.lie += w; b.float.position.y += w * (-0.2 + 0.008 * br); b.float.rotation.x += w * 0.1; wings(b, w * (-1.22 - 0.02 * br), w * -0.12, w * -0.12, w * 0.1); b.head.rotation.x += w * (0.3 + 0.02 * br); b.head.position.y -= w * 0.02; curl(b, w * 0.4); tuck = Math.max(tuck, w); legs(b, w * -0.15, w * 0.12); arms(b, w * -0.1, w * -0.05); feel(b, w * 0.75, w * -0.25); b.lid.rotation.x += w * 1.72; lids(b, w); brows(b, w * -0.1); out = Math.max(out, w * (0.86 - 0.05 * br)); dim = Math.max(dim, w * (0.4 - 0.1 * br)); });

  rig.tick((t, dt, r) => { const B = r.bones; each((q, L) => { B['wing' + L + '2'].rotation.x += 0.02 * Math.sin(t * 6.1 + q); const sway = 0.12 * wave(t, 0.7, q) + 0.06 * B['wing' + L + '1'].rotation.y * q; B['drop' + L + '1'].rotation.z += q * sway - B.float.rotation.z * 0.8; B['drop' + L + '1'].rotation.x += 1.5 * tuck - B.float.rotation.x * 0.8; B['drop' + L + '2'].rotation.z += q * sway * 0.7; }); tuck = 0; }); // the drops hang straight whatever the window does
  stand(s, touch(body, ['dropL2', 'dropR2', 'abd4', 'hindL2', 'hindR2', 'midL2', 'midR2', 'float', 'head', 'lid', 'wingL2', 'wingR2', 'lowL2', 'lowR2', 'armL2', 'armR2'], 12), true);
  faces(rig, { every: 3.6 });
  const hot = new THREE.Color(2.0, 1.6, 0.7), cold = new THREE.Color(0x2b7f9c), pale = new THREE.Color(1.4, 1.1, 2.2), seed = Math.random() * 9;
  rig.tick((t, dt, r) => {
    if (shell.hull.material !== inside) shell.hull.material = inside; const e = (v, to, rate) => v + (to - v) * Math.min(1, dt * rate), B = r.bones; bk = e(bk, r.telling === 'bright' ? 1 : 0, 3.5); dk = e(dk, r.telling === 'dark' ? 1 : 0, 3.5); volts = e(volts, Math.max(ask.volt, 0.6 * bk), 12); lit = e(lit, 1 + ask.lit + 0.3 * bk - 0.55 * dim, 12);
    next -= dt; if (next <= 0) { strike(); next = 0.05 + Math.random() * 0.07; } U.uT.value = (t + seed) % 900; U.uVolt.value = clamp(volts); U.uLit.value = lit; U.uOut.value = clamp(out); U.uNight.value = dk * 0.85; if (ask.amt > 0.01) sweep = ask.sweep; U.uSweep.value = ask.amt > 0.01 ? sweep : -3; const fl = r._flash / (r._flashLen || 1); U.uFlash.value.set(r._flashColor.r, r._flashColor.g, r._flashColor.b, clamp(fl * 0.85));
    const f = 0.8 + 0.2 * Math.sin(t * 31) * Math.sin(t * 13), dead = clamp(out); boltMat.color.copy(hot).lerp(pale, dk).multiplyScalar(f * (0.85 + volts * 0.6)).lerp(cold, 0.95 * dead); bolts.visible = dead < 0.97; aura.material.opacity = Math.max(0, (0.05 + 0.26 * volts) * f * (1 - dead)); shell.material.opacity = 0.58 - 0.12 * Math.min(1, volts);
    ask.volt = ask.lit = ask.amt = 0; out = dim = 0;
  });
  return rig;
}
const PANES = new Map();
