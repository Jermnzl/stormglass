// The Saltmother, the last one. She lifted the islands out of the sea and wears them round her neck, eight of them, each with its lamp. A gown of standing waves,
// a shawl of salt, the storm wall for hair, and faint omens swimming round and round in her. For four hundred years there has been no face under the hair,
// only a storm turning (setPart(1)); when she hears somebody the storm unwinds, and the plainest and kindest face anybody ever drew is drawn there,
// a line at a time (setPart(2), and how she is built). `sing` is the end: she sings, she lies down on the cloud, she sleeps.
import * as THREE from 'three';
import { glow } from '../core/toon.js';
import { Rig, wave, bump, ramp01 } from './rig.js';
import { Sculpt, blob, tube, lathe, sheet, facing, patch, stroke, mirror, settle, fade, travel, halo, boltGeometry, within, solid, at as put } from './sulkie.js';
import { arms, billow } from './gait.js';

const C = { deep: 0x0d4560, sea: 0x177487, green: 0x2fa8a4, light: 0x86dccb, foam: 0xf2fbf4, salt: 0xfff6ea, rose: 0xf6d9d4, ink: 0x1b3a5c, warm: 0xffb79c, night: 0x34406f, dusk: 0x6675b4, pearl: 0xb3bfe6, gilt: 0xffe9c4 };
const TAU = Math.PI * 2, V = (x, y, z) => new THREE.Vector3(x, y, z), clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
const rnd = (n) => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };

// the gown as one surface: height, half width, half depth, how far it leans towards you
const PROF = [[-7, 0.9, 0.9, 0], [-4, 1.6, 1.6, 0], [-1.5, 2.7, 2.7, 0], [0.4, 2.95, 2.95, 0], [2, 2.4, 2.4, 0], [3.6, 1.94, 1.8, 0.02], [4.9, 1.82, 1.5, 0.08], [6.1, 2.04, 1.42, 0.14], [6.9, 1.9, 1.16, 0.16], [7.45, 1.28, 0.86, 0.16], [7.9, 0.74, 0.66, 0.2], [8.9, 0.6, 0.58, 0.3]];
const cut = (y) => { let i = 0; while (i < PROF.length - 2 && y > PROF[i + 1][0]) i++; const a = PROF[Math.max(0, i - 1)], b = PROF[i], c = PROF[i + 1], d = PROF[Math.min(PROF.length - 1, i + 2)], k = clamp((y - b[0]) / (c[0] - b[0])); return [1, 2, 3].map((j) => { const m0 = (c[j] - a[j]) / (c[0] - a[0] || 1) * (c[0] - b[0]), m1 = (d[j] - b[j]) / (d[0] - b[0] || 1) * (c[0] - b[0]), q = k * k, t = q * k; return (2 * t - 3 * q + 1) * b[j] + (t - 2 * q + k) * m0 + (3 * q - 2 * t) * c[j] + (t - q) * m1; }); };
/** A point on her: height, angle round from the front (+ is her left), lift off the water. */
const G = (y, a, l = 0) => { const [w, d, z] = cut(y); return V(Math.sin(a) * (w + l), y, z + Math.cos(a) * (d + l)); };

const LOW = -7, STEP = 0.05, TAB = Float32Array.from({ length: 320 * 3 }, (_, i) => cut(LOW + Math.floor(i / 3) * STEP)[i % 3]); // the same, worked out beforehand: the swimmers ask for it six hundred times a frame
const lay = (y, a, l, out) => { const x = clamp((y - LOW) / STEP, 0, 318), i = Math.floor(x), k = x - i, o = i * 3, w = TAB[o] + (TAB[o + 3] - TAB[o]) * k, d = TAB[o + 1] + (TAB[o + 4] - TAB[o + 1]) * k, z = TAB[o + 2] + (TAB[o + 5] - TAB[o + 2]) * k; return out.set(Math.sin(a) * (w + l), y, z + Math.cos(a) * (d + l)); };

// what swims in her: outlines only, nose to the right
const SWIM = {
  whale: [[1.25, 0], [1, 0.2], [0.6, 0.34], [0.1, 0.36], [-0.25, 0.43], [-0.4, 0.26], [-0.85, 0.12], [-1.15, 0.1], [-1.45, 0.42], [-1.62, 0.4], [-1.5, 0.12], [-1.66, -0.16], [-1.42, -0.12], [-1.1, -0.04], [-0.6, -0.08], [-0.1, -0.24], [-0.35, -0.72], [-0.18, -0.76], [0.3, -0.32], [0.8, -0.26], [1.15, -0.14]],
  hare: [[1.2, 0.12], [1.1, 0.28], [0.95, 0.38], [0.7, 0.44], [0.25, 0.74], [0.12, 0.66], [0.48, 0.36], [0.3, 0.22], [-0.1, 0.36], [-0.5, 0.4], [-0.8, 0.3], [-0.98, 0.42], [-1.08, 0.28], [-0.92, 0.14], [-1.3, -0.2], [-1.55, -0.46], [-1.45, -0.56], [-1.1, -0.28], [-0.6, -0.1], [-0.2, -0.06], [0.3, -0.12], [0.8, -0.34], [1.2, -0.52], [1.26, -0.42], [0.9, -0.18], [0.7, -0.02], [1, 0.02]],
  stag: [[1.2, 0.42], [1.1, 0.56], [0.92, 0.66], [0.98, 0.95], [1.27, 1.2], [1.14, 1.24], [0.95, 1.08], [0.98, 1.42], [0.86, 1.42], [0.82, 1.02], [0.6, 1.32], [0.5, 1.26], [0.68, 0.92], [0.74, 0.68], [0.52, 0.72], [0.6, 0.56], [0.4, 0.26], [0, 0.16], [-0.5, 0.2], [-0.8, 0.14], [-0.98, 0.2], [-0.9, 0.02], [-0.8, -0.2], [-0.95, -0.5], [-0.88, -0.95], [-0.74, -0.95], [-0.76, -0.5], [-0.5, -0.2], [0, -0.22], [0.3, -0.2], [0.36, -0.5], [0.3, -0.95], [0.44, -0.95], [0.52, -0.5], [0.6, -0.1], [0.72, 0.12], [0.8, 0.36], [0.98, 0.36]],
  seal: [[1.2, 0.28], [1.1, 0.42], [0.9, 0.5], [0.65, 0.42], [0.4, 0.3], [-0.1, 0.28], [-0.6, 0.14], [-1, 0.04], [-1.4, 0.28], [-1.52, 0.16], [-1.22, -0.02], [-1.5, -0.18], [-1.38, -0.28], [-0.95, -0.1], [-0.4, -0.14], [0.1, -0.2], [0, -0.54], [0.14, -0.64], [0.42, -0.22], [0.8, 0.06], [1.05, 0.16]],
  heron: [[1.7, 0.14], [1.2, 0.26], [1.02, 0.26], [0.9, 0.1], [0.7, 0], [0.5, 0.12], [0.35, 0.3], [0.25, 0.9], [-0.05, 1.28], [-0.18, 0.98], [-0.42, 1.04], [-0.46, 0.74], [-0.68, 0.72], [-0.5, 0.3], [-0.7, 0.04], [-1.7, -0.02], [-1.7, -0.1], [-0.7, -0.1], [-0.2, -0.18], [0.4, -0.14], [0.75, -0.16], [1, 0], [1.15, 0.1]],
};
const SHOAL = [['stag', 4.75, 0.1, 0.95, 1], ['whale', 4.1, 1.5, 0.9, 1], ['heron', 5.3, 2.4, 0.8, -1], ['hare', 4.8, 3.3, 0.85, 1], ['seal', 5.5, 4.3, 0.8, 1], ['heron', 4.2, 5.0, 0.75, 1], ['whale', 5.6, 5.9, 0.62, -1]];

export function build({ quality = 'med' } = {}) {
  const rig = new Rig({ id: 'saltmother', height: 12, radius: 3.4, durs: { idle: 9, walk: 3.2, run: 2, attack: 1.7, energy: 2.6, hurt: 1.1, faint: 3.2, happy: 3, appear: 3.6, sleep: 7, sing: 15 } }), s = new Sculpt(rig, quality), hi = quality !== 'low', n = (x) => (hi ? x : Math.max(3, Math.round(x * 0.7)));
  const W0 = [3.0, 5.3, 2.6], pt = (x, y, z) => [W0[0] + x * 1.42, W0[1] + y * 1.42, W0[2] + z * 1.42]; // the wrist, and everything beyond it: the hands are the largest thing about her, after the hair
  s.joint('core', 'body', [0, 2.2, 0]).joint('chest', 'core', [0, 5.0, 0.08]).joint('neck', 'chest', [0, 7.6, 0.18]).joint('head', 'neck', [0, 8.8, 0.3]);
  for (const [i, y] of [[1, 0.2], [2, 1.5], [3, 2.75]]) s.joint('tier' + i, 'core', [0, y, 0]);
  s.joint('bank', 'body', [0, 0, 0]).joint('beads', 'chest', [0, 7.0, 0.9]);
  s.pair('armL1', 'chest', [1.62, 7.0, 0.1]).pair('armL2', 'armL1', [3.2, 5.0, 0.1]).pair('handL', 'armL2', W0).pair('fingL', 'handL', pt(0, 0.02, 0.62)).pair('tipL', 'fingL', pt(0, 0.1, 1.05)).pair('thumbL', 'handL', pt(0.3, 0.06, 0.25)).pair('fallL', 'armL2', [3.1, 5.15, 1.3]).pair('rollL', 'armL2', [3.08, 5.17, 1.5]);
  const HAIR = [
    ['hairAL', [[0.7, 11.5, 0.7], [1.75, 9.3, 0.4], [2.7, 6.7, -0.5], [3.7, 4.2, -0.9]]],
    ['hairBL', [[1.0, 11.9, 0.0], [2.55, 9.4, -0.4], [4.0, 6.4, -1.1], [5.1, 3.6, -1.1]]],
    ['hairCL', [[1.2, 12.1, -0.8], [3.3, 9.7, -1.3], [4.9, 6.6, -1.5], [5.6, 3.4, -1.3]]],
    ['crestL', [[0.6, 11.9, -0.5], [2.1, 12.9, -0.9], [3.5, 12.6, -1.1]]],
  ].map(([name, pts]) => ({ name, bones: s.chain(name, 'head', pts, true) })), BACK = s.chain('back', 'head', [[0, 11.4, -1.0], [0, 8.6, -1.6], [0, 5.4, -1.8], [0, 2.4, -1.7]]);
  const chainOf = (name) => ['head', ...HAIR.find((h) => h.name === name).bones];

  // ---- the head: an egg of salt, with nothing on it
  const headG = blob([0, 10.0, 0.52], [1.46, 1.78, 1.26], { w: n(16), h: n(11), f: (p, d) => { p.x *= 1 - 0.2 * Math.max(0, -d.y) ** 1.6; p.z *= 1 + 0.05 * Math.max(0, d.z); } }), F0 = facing(headG, 0, -0.03), F = (a, b, l) => F0(a * 1.12, b * 1.12, l);
  s.joint('eyeL', 'head', F(0.5, 0.06, 0)).joint('eyeR', 'head', F(-0.5, 0.06, 0)).joint('shutL', 'head', F(0.5, 0.0, 0)).joint('shutR', 'head', F(-0.5, 0.0, 0)).joint('browL', 'head', F(0.5, 0.6, 0)).joint('browR', 'head', F(-0.5, 0.6, 0)).joint('smile', 'head', F(0, -0.68, 0)).joint('song', 'head', F(0, -0.72, 0)).joint('gyre', 'head', [0, 10.0, 1.0]);

  // ---- water: gown, sleeves of arm, hands; the shawl and the islands on it
  const tone = fade((x, y) => y, [[0, C.deep], [2.2, C.sea], [4.6, C.green], [6.4, C.light], [7.5, C.foam], [8.6, C.foam]]), armTone = fade((x, y, z) => z + Math.max(0, 7 - y) * 0.12, [[0.1, C.light], [0.5, C.green], [1.7, C.light], [2.7, C.foam]]), SM = { smooth: true };
  /** A wave that goes all the way round her and never breaks: a trough, a face, a lip that curls over, and foam on it. */
  const wavecrest = (bone, y0, r0, r1, h, peaks, seg, ph) => ({
    geo: lathe([[r0 - 0.15, y0 + 0.6], [r0 + 0.12, y0 + 0.1], [r1 - 0.1, y0 + 0.02], [r1 + 0.14, y0 + 0.3], [r1 + 0.34, y0 + 0.52], [r1 + 0.52, y0 + 0.4], [r1 + 0.4, y0 + 0.24], [r1 + 0.1, y0 - 0.1], [r0 - 0.2, y0 - 0.45], [r0 - 0.15, y0 + 0.6]], seg, { warp: (v, a) => { const c = Math.pow(0.5 + 0.5 * Math.cos(a * peaks + ph), 1.5), r = Math.hypot(v.x, v.z), k = clamp((r - r0) / (r1 - r0 + 0.35)) ** 1.6; v.y += h * c * k; const o = 1 + 0.1 * c * k, A = a + 0.2 * c * k; v.x = Math.sin(A) * r * o; v.z = Math.cos(A) * r * o; } }),
    color: (x, y, z, src) => [C.sea, C.sea, C.green, C.light, C.foam, C.foam, 0xcfeee6, C.sea, C.deep][Math.floor(src / 2 / seg)], bone });
  // eight islands on a thread. Biggest in the middle; each one of them somebody's home
  const LAMPS = [], bead = (a) => { const u = Math.abs(a); return G(5.72 + 1.32 * Math.pow(u, 1.7), a * 1.22, 0.1); };
  const body = s.skin(() => {
    const P = [], add = (geo, color, bone, o) => P.push({ geo, color, bone, ...o });
    const rows = [-7, -4.5, -2.4, -0.8, 0.6, 1.9, 3.1, 4.2, 5.2, 6.1, 6.7, 7.1, 7.45, 7.8, 8.3, 9.2], sg = n(22);
    P.push({ geo: lathe(rows.map((y) => [1, y]), sg, { warp: (v, a) => { const p = G(v.y, a); v.copy(p); } }), color: tone, chain: ['core', 'chest', 'neck', 'head'], ...SM });
    P.push(wavecrest('tier1', 0.25, 2.75, 3.6, 1.05, 6, n(30), 0), wavecrest('tier2', 1.6, 2.25, 2.85, 0.85, 5, n(25), 1), wavecrest('tier3', 2.85, 1.85, 2.2, 0.6, 5, n(20), 2));
    // shawl: salt that dried on her shoulders and grew
    P.push({ geo: lathe([[2.2, 6.3], [2.26, 6.5], [1.98, 7.02], [1.4, 7.42], [0.9, 7.8], [0.76, 7.72], [1.5, 6.9], [1.9, 6.3], [2.2, 6.3]], n(26), { warp: (v, a) => { const k = clamp((7.1 - v.y) / 0.7); v.y -= 0.34 * k * Math.abs(Math.cos(a * 4)) ** 0.7; v.z = v.z * 0.7 + 0.15; v.x *= 1.03; } }), color: fade((x, y) => y, [[6.0, 0xbfe9e0], [6.5, C.foam], [7.6, C.salt]]), chain: ['chest', 'neck'], ...SM });
    const cube = new THREE.BoxGeometry(1, 1, 1); // salt grows in cubes
    for (let i = 0; i < 9; i++) for (const q of [1, -1]) { const a = q * (0.75 + 0.2 * i), k = rnd(i * 7 + (q > 0 ? 0 : 31)), p = G(7.02 - 0.16 * rnd(i * 3 + q), a, 0.1), e = 0.16 + 0.26 * k; add(solid(cube.clone()), i % 3 ? 0xffffff : 0xeaf4ff, 'chest', { flat: true, matrix: put([p.x, p.y + e * 0.25, p.z], [k * 2, a + k, 0.5 * k], [e, e * (0.8 + 0.7 * rnd(i + 50)), e]) }); }
    // the thread and its islands
    P.push({ geo: tube(Array.from({ length: 13 }, (_, i) => bead((i - 6) / 6.6).toArray()), 0.035, { seg: 24, sides: 4 }), color: C.gilt, chain: ['chest', 'beads'], ink: false });
    for (let i = 0; i < 8; i++) {
      const a = (i - 3.5) / 3.9, p = bead(a), k = 1.5 - 0.5 * Math.abs(a) + 0.14 * rnd(i + 4), at = (x, y, z = 0) => [p.x + x * k, p.y - 0.1 + y * k, p.z + 0.14 + z * k];
      add(blob(at(0, 0, 0), [0.3 * k, 0.27 * k, 0.2 * k], { w: 7, h: 5, f: (v, d) => { v.y *= d.y > 0 ? 0.2 : 1 + 0.35 * Math.sin(d.x * 6 + i * 2); const c = d.y < 0 ? 1 + 0.45 * d.y : 1; v.x *= c * (1 + 0.14 * Math.sin(i * 5)); v.z *= c; } }), 0x7484a4, 'beads', { flat: true });
      add(blob(at(0, 0.05), [0.32 * k, 0.065 * k, 0.21 * k], { w: 8, h: 4 }), i % 3 === 1 ? 0xf0d79c : 0x86b85c, 'beads', { ink: false }); const X = 0.12 * (i % 2 ? 1 : -1); add(tube([at(X, 0.05, 0.02), at(X, 0.34, 0.02)], [0.05 * k, 0.034 * k], { seg: 1, sides: 5, round: false }), 0xffffff, 'beads', { flat: true, ink: false }); add(tube([at(X, 0.42, 0.02), at(X, 0.5, 0.02)], [0.06 * k, 0.004], { seg: 1, sides: 5, round: false }), 0xd8573f, 'beads', { ink: false }); LAMPS.push([at(X, 0.38, 0.02), 0.052 * k]);
    }
    P.push(...mirror([
      { geo: tube([[1.2, 7.0, 0.1], [1.8, 6.8, 0.1], [2.7, 5.8, 0.05], [3.2, 5.03, 0.15], [3.17, 5.06, 1.0], [3.06, 5.2, 1.9], [3.0, 5.3, 2.66]], (u) => lerp(0.6, 0.29, Math.pow(u, 0.75)) + 0.05 * Math.sin(u * 9), { seg: n(11), sides: n(8), up: [0, 1, 0.2] }), color: armTone, chain: ['armL1', 'armL2', 'rollL', 'handL'], ...SM },
      { geo: blob(pt(0, 0, 0.37), [0.52, 0.23, 0.62], { w: 9, h: 6, f: (p, d) => { p.y -= 0.08 * Math.max(0, d.y) * (1 - d.z * d.z); p.x *= 1 + 0.12 * d.z; } }), color: C.foam, bone: 'handL', ...SM },
      ...[-0.29, -0.1, 0.1, 0.29].map((x, i) => { const L = [0.72, 0.9, 0.94, 0.78][i]; return { geo: tube([pt(x, -0.02, 0.58), pt(x * 1.12, 0, 0.72 + L * 0.35), pt(x * 1.2, 0.07, 0.74 + L * 0.75), pt(x * 1.18, 0.2, 0.7 + L)], [0.165, 0.155, 0.13, 0.06], { seg: 4, sides: 6 }), color: C.foam, chain: ['handL', 'fingL', 'tipL'], ...SM }; }),
      { geo: tube([pt(0.24, 0, 0.17), pt(0.5, 0.08, 0.4), pt(0.58, 0.18, 0.7)], [0.18, 0.16, 0.07], { seg: 4, sides: 6 }), color: C.foam, bone: 'thumbL', ...SM },
    ]));
    return P;
  }, { ink: 3 });
  function v(a) { return V(...a); }

  const head = s.skin(() => [{ geo: headG, color: fade((x, y, z) => Math.hypot(x * 0.74, (y - 9.9) * 0.7) - (z < 0.4 ? -0.6 : 0), [[0.55, C.salt], [1.05, 0xf4efe0], [1.4, 0xb8e2d6]]), bone: 'head', ...SM }], { ink: 3, own: true });

  // ---- hair: the wall of the storm. Billows on every lock, and the ends curl over like breaking waves
  const TONE = [[0, C.night], [0.35, 0x45528a], [0.7, C.dusk], [1, C.pearl]], along = fade((u) => u, TONE), LO = new THREE.Color(0x26305c), HI = new THREE.Color(0xdfe6fb);
  const lock = (pts, r, bones, ph, seg = 12, tip = 0.05) => {
    const R0 = (u) => { const b = u < 0.12 ? lerp(0.35, 1, u / 0.12) : 1 - Math.pow(clamp((u - 0.55) / 0.45), 1.5) * (1 - tip); return r * b * (0.7 + 0.46 * Math.abs(Math.sin(u * 10 + ph))); }, c = new THREE.CatmullRomCurve3(pts.map((p) => V(...p)), false, 'centripetal').getPoints(26), o = new THREE.Color();
    return { geo: tube(pts, R0, { seg: n(seg), sides: 5, up: [0, 0, 1], flat: 0.8 }), color: (x, y, z) => { let best = 1e9, k = 0; c.forEach((p, i) => { const d = (p.x - x) ** 2 + (p.y - y) ** 2 + (p.z - z) ** 2; if (d < best) { best = d; k = i; } }); const u = k / 26, up = (y - c[k].y + Math.abs(x) - Math.abs(c[k].x)) / (r * 1.3); o.copy(along(u)); return up > 0 ? o.lerp(HI, 0.34 * Math.min(1, up) * (0.4 + u)) : o.lerp(LO, 0.6 * Math.min(1, -up)); }, chain: bones, ...SM };
  };
  const hair = s.skin(() => {
    const A = chainOf('hairAL'), B = chainOf('hairBL'), D = chainOf('hairCL'), E = chainOf('crestL'), P = [
      lock([[0.04, 11.62, 0.86], [0.72, 11.42, 1.06], [1.52, 10.6, 0.86], [1.82, 9.4, 0.56], [2.1, 8.0, 0.2], [2.75, 6.4, -0.6], [3.4, 4.9, -1.0], [3.95, 3.2, -0.9], [4.7, 2.5, -0.4], [5.25, 2.95, 0.0]], 0.62, A, 0.4, 11),
      lock([[0.1, 11.95, 0.35], [1.0, 11.95, 0.4], [1.95, 11.0, 0.1], [2.5, 9.6, -0.3], [3.1, 8.0, -0.8], [4.1, 6.2, -1.2], [4.7, 4.4, -1.2], [5.3, 2.5, -0.8], [6.05, 1.85, -0.3], [6.6, 2.4, 0]], 0.8, B, 1.6, 11),
      lock([[0.1, 12.2, -0.3], [1.3, 12.25, -0.5], [2.6, 11.2, -0.9], [3.4, 9.5, -1.3], [4.4, 7.6, -1.6], [5.2, 5.6, -1.6], [5.7, 3.9, -1.3], [6.4, 3.4, -0.9], [6.7, 4.0, -0.7]], 0.95, D, 2.5, 9),
      lock([[0.3, 11.7, 0.0], [1.3, 12.7, -0.5], [2.6, 13.05, -0.9], [3.7, 12.5, -1.1], [4.1, 11.6, -1.0], [3.6, 11.2, -0.9]], 0.75, E, 0.9, 7), // two billows that rear up over her in the storm, and lie down when it does
    ], Q = mirror(P), wide = (y) => lerp(0.9, 4.9, Math.pow(clamp((12.2 - y) / 11.5), 0.62));
    Q.push({ geo: sheet((u, q) => { const y = 12.3 - 11.6 * u, b = Math.abs(Math.sin(q * 6.4 + u * 2.2)) * Math.abs(Math.cos(u * 8 + q)); return V(q * wide(y), y, -0.75 - 1.05 * Math.sin(Math.min(1, u * 1.5) * 1.5708) - 1.7 * u * u + 0.42 * b - 0.35 * (1 - q * q)); }, 0.12, n(12), n(10)), color: fade((x, y) => (12.2 - y) / 12.2, TONE), chain: ['head', ...BACK], ink: false, ...SM });
    Q.push({ geo: blob([0, 11.75, -0.35], [1.25, 0.95, 1.05], { w: n(11), h: 7 }), color: 0x3a4678, bone: 'head', ...SM });
    for (let i = 0; i < 7; i++) { const a = (i / 7) * TAU + 0.25, r = 3.9 + 0.7 * rnd(i), q = 0.95 + 0.4 * rnd(i + 9), g = billow(blob, [Math.sin(a) * r, -0.35, Math.cos(a) * r * 0.86], [[0, 0, 0, 0.8 * q], [0.8 * q, -0.1, 0.1, 0.6 * q], [-0.85 * q, -0.12, 0, 0.62 * q], [0.3, 0.2, -0.5 * q, 0.55 * q], [-0.3, 0.05, 0.6 * q, 0.55 * q]], 11, 6); Q.push({ geo: g, color: g.shade(0x7d89c2, C.pearl, 0xffffff), bone: 'bank', ...SM }); } // the cloud she stands in
    return Q;
  }, { ink: 3 });

  // ---- unlit work: the currents that run down her, stars, lamps
  const flow = s.skin(() => Array.from({ length: 8 }, (_, i) => { const a0 = (i / 8) * TAU + 0.18, at = (x, y, l) => G(y, a0 + x, 0.03 + l); return { geo: stroke(at, [[-0.5, 6.4 - 0.5 * rnd(i)], [-0.3, 5.6], [0.05, 4.7], [0.5, 3.9], [1.05, 3.2]], [0.004, 0.022, 0.03, 0.022, 0.004], { seg: 11 }), color: i % 3 ? 0x9fe9dc : 0xe8fff4, chain: ['core', 'chest'], ink: false }; }), { ink: 0, unlit: true, side: THREE.DoubleSide }), run = travel(flow.material, { axis: [0, 0.3, 0], speed: -0.35, low: 0.72, high: 1.7 });
  const lampG = s.skin(() => LAMPS.map(([p, r]) => ({ geo: blob(p, r, { w: 6, h: 4 }), color: 0xfff0b0, bone: 'beads' })), { ink: 0, unlit: true });
  const star = (t) => { const r = 0.3 + 0.7 * Math.pow(Math.abs(Math.cos(2 * t)), 6); return [Math.cos(t) * r, Math.sin(t) * r]; };
  const stars = s.skin(() => { const P = []; for (let i = 0; i < 46; i++) { const u = 0.06 + 0.86 * rnd(i * 3.3), q = rnd(i * 5.1) * 2 - 1, y = 12.4 - 9.6 * u, w = lerp(1.5, 5.7, Math.pow(clamp((12.4 - y) / 11), 0.62)), x = q * w, r = 0.06 + 0.13 * Math.pow(rnd(i * 9.7), 3), at = (a, b, l) => V(x + a, y + b, 0.35 - 1.1 * u + l); if (Math.abs(x) < 1.75 && y > 7.5 && y < 11.9) continue; P.push({ geo: patch(at, r, r, { seg: 16, shape: star }), color: i % 4 ? 0xfff6da : 0xbfeaff, chain: Math.abs(x) < 1 ? ['head', ...BACK] : ['head', ...HAIR[1].bones.map((b) => (x > 0 ? b : b.replace(/L(\d)$/, 'R$1')))] }); } return P; }, { ink: 0, unlit: true, transparent: true, opacity: 0, depthWrite: false });
  const SH = SHOAL.map(([k, , , sc], i) => { const g = new THREE.ShapeGeometry(new THREE.Shape(SWIM[k].map(([x, y]) => new THREE.Vector2(x * sc, y * sc)))); const p = Array.from({ length: g.attributes.position.count }, (_, j) => [g.attributes.position.getX(j), g.attributes.position.getY(j)]), ix = [], G0 = g.index.array, half = new Map(), mid = (a, b) => { const k = Math.min(a, b) * 999 + Math.max(a, b); if (!half.has(k)) half.set(k, p.push([(p[a][0] + p[b][0]) / 2, (p[a][1] + p[b][1]) / 2]) - 1); return half.get(k); }; for (let j = 0; j < G0.length; j += 3) { const [a, b, c] = [G0[j], G0[j + 1], G0[j + 2]], d = mid(a, b), e = mid(b, c), f = mid(c, a); ix.push(a, d, f, d, b, e, f, e, c, d, e, f); } return { p, ix, c: new THREE.Color([0xd6fff2, 0xfff0c8, 0xe6dcff][i % 3]) }; });
  const swimG = new THREE.BufferGeometry(), swimP = new THREE.BufferAttribute(new Float32Array(SH.reduce((a, h) => a + h.p.length, 0) * 3), 3).setUsage(THREE.DynamicDrawUsage); { const ix = [], col = []; let o = 0; for (const h of SH) { for (const i of h.ix) ix.push(o + i); for (let j = 0; j < h.p.length; j++) col.push(h.c.r, h.c.g, h.c.b); o += h.p.length; } swimG.setAttribute('position', swimP); swimG.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); swimG.setIndex(ix); }
  const swimM = glow(0xffffff, { vertexColors: true, transparent: true, opacity: 0.4, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }), swim = new THREE.Mesh(swimG, swimM); swim.frustumCulled = false; rig.bones.core.add(swim);
  // sleeves of falling water. The top edge goes with the arm and the rest hangs, however the arm is held
  const falls = s.skin(() => mirror([0, 1].map((j) => ({ geo: sheet((u, q) => { const r = 0.3 + (0.42 - 0.12 * j) * u, drop = (2.9 - 1.2 * j) * (0.8 + 0.2 * Math.cos(q * 3)) * u, bend = 0.4, m = Math.abs(q), a = m < bend ? (q / bend) * 1.5708 : 0, z1 = 2.5 - 0.5 * u + 0.12 * j, back = m < bend ? 0 : (m - bend) / (1 - bend), X = m < bend ? Math.sin(a) * r : Math.sign(q) * r, Z = m < bend ? z1 + Math.cos(a) * r * 0.7 : lerp(z1, 0.35, back); return V(3.05 + 0.12 * (1 - Z / 2.6) + X + 0.06 * Math.sin(q * 11 + u * 3) * u, 5.32 - 0.12 * (1 - Z / 2.6) - drop - 0.1 * u * Math.abs(Math.sin(q * 9 + j)), Z); }, 0.02, 4, 10), color: fade((x, y) => 5.3 - y, [[0, 0xc9f7ec], [0.8, 0x74d6cd], [1.9, 0xaeeee3], [2.7, 0xffffff]]), chain: ['armL2', 'fallL'], ...SM }))), { ink: 0, unlit: true, transparent: true, opacity: 0.6, side: THREE.DoubleSide });
  { const at = falls.geometry.attributes, k = (x) => x * x * (3 - 2 * x); for (let i = 0; i < at.position.count; i++) { const f = Math.max(at.skinWeight.getY(i), k(clamp((5.25 - at.position.getY(i)) / 1.1))); at.skinWeight.setXY(i, 1 - f, f); } }   // sewn to the arm along the top only: the rest hangs, however the arm is held

  // ---- the face. Drawn in the order in which a child would draw it: brows, nose, eyes, smile, and then the cheeks
  const face = s.skin(() => {
    const P = [], K = C.ink, line = (pts, w, bone, o = {}) => P.push({ geo: stroke(F, pts, w, { lift: 0.03, seg: 12, ...o }), color: K, bone });
    line([[-0.8, 0.5], [-0.62, 0.62], [-0.42, 0.65], [-0.26, 0.58]], [0.012, 0.062, 0.07, 0.03], 'browR'); line([[0.26, 0.58], [0.42, 0.65], [0.62, 0.62], [0.8, 0.5]], [0.03, 0.07, 0.062, 0.012], 'browL');
    line([[0.03, 0.2], [0.0, -0.04], [-0.07, -0.25], [-0.02, -0.33], [0.1, -0.31]], [0.012, 0.05, 0.062, 0.062, 0.018], 'head');
    for (const [b, x] of [['eyeR', -0.5], ['eyeL', 0.5]]) { P.push({ geo: patch(F, 0.15, 0.215, { x, y: 0.06, lift: 0.032, seg: 20, rings: 2 }), color: fade((X, Y) => Y, [[9.78, 0x2f6d8e], [10.05, K]]), smooth: true, bone: b }, { geo: patch(F, 0.042, 0.052, { x: x - 0.045, y: 0.14, lift: 0.045, seg: 10 }), color: 0xffffff, bone: b });  }
    line([[-0.5, -0.6], [-0.46, -0.66], [-0.24, -0.78], [0, -0.82], [0.24, -0.78], [0.46, -0.66], [0.5, -0.6]], [0.02, 0.05, 0.07, 0.076, 0.07, 0.05, 0.02], 'smile', { seg: 18 });
    for (const x of [-0.86, 0.86]) P.push({ geo: patch(F, 0.2, 0.135, { x, y: -0.38, lift: 0.016, seg: 18, rings: 2 }), color: fade((X, Y, Z) => { const o = F(x, -0.38, 0); return Math.hypot(X - o.x, Y - o.y, (Z - o.z) * 0.6); }, [[0.03, 0xffb7a0], [0.19, 0xffe2d0]]), smooth: true, bone: 'head' });
    for (const [b, x] of [['shutR', -0.5], ['shutL', 0.5]]) line([[x - 0.21, 0.05], [x - 0.1, -0.05], [x, -0.075], [x + 0.1, -0.05], [x + 0.21, 0.05]], [0.018, 0.058, 0.066, 0.058, 0.018], b);
    P.push({ geo: patch(F, 0.17, 0.2, { y: -0.72, lift: 0.03, seg: 20 }), color: K, bone: 'song' }, { geo: patch(F, 0.1, 0.075, { y: -0.81, lift: 0.04, seg: 12 }), color: 0xd98a84, bone: 'song' });
    return P;
  }, { ink: 0, unlit: true, fresh: true });
  const ALL = face.geometry.index.count;
  // what is there instead, for four hundred years: a storm seen from above, with a small still light in the middle of it
  const gyre = s.skin(() => { const at = (x, y, l) => V(x, 10.0 + y, 1.86 + l - 0.22 * (x * x + y * y)), P = []; for (let m = 0; m < 5; m++) P.push({ geo: stroke(at, Array.from({ length: 15 }, (_, i) => { const u = i / 14, a = m * TAU / 5 + u * (5.2 + 0.8 * rnd(m)), r = 0.15 + (0.86 + 0.24 * rnd(m + 3)) * Math.pow(u, 1.1); return [Math.cos(a) * r, Math.sin(a) * r]; }), [0.02, 0.07, 0.12, 0.1, 0.05, 0.004], { lift: 0.02 + 0.004 * m, seg: 24 }), color: fade((x, y) => Math.hypot(x, y - 10), [[0.1, 0xe8f0ff], [0.45, m % 2 ? 0x6f86c0 : 0x8fa8dc], [1.05, 0x3c4a80]]), smooth: true, bone: 'gyre' }); P.push({ geo: patch(at, 0.12, 0.12, { lift: 0.04, seg: 14 }), color: 0xfff2c4, bone: 'gyre' }); return P; }, { ink: 0, unlit: true, side: THREE.DoubleSide, transparent: true });

  // ---- lightning, standing in the hair like trees
  const NB = 9, KB = 10, boltG = boltGeometry(NB, KB), boltM = glow(0xfff3b0, { side: THREE.DoubleSide }), bolts = new THREE.Mesh(boltG, boltM); bolts.frustumCulled = false; rig.bones.body.add(bolts);
  const TREES = [[-2.7, -3.7, 1.0, 9.4], [2.9, 3.9, 1.2, 9.0], [4.2, 5.0, 1.6, 7.2], [-4.3, -5.0, 1.4, 7.4], [-2.4, -2.9, 5.5, 11.4], [2.3, 3.0, 5.2, 11.0]], limb = (x0, x1, y0, y1, u) => [lerp(x0, x1, Math.pow(u, 1.4)), lerp(y0, y1, u)];
  let volt = 0;
  const strike = () => { for (let b = 0; b < NB; b++) { const main = b < 6, T = TREES[main ? b : (b - 6) * 2 % 4], live = Math.random() < 0.16 + 0.7 * volt; const s0 = main ? 0 : 0.35 + 0.2 * Math.random(), side = Math.random() < 0.5 ? -1 : 1; for (let i = 0; i < KB; i++) { const u = i / (KB - 1), p = main ? limb(...T, u) : limb(...T, s0 + 0.35 * u), j = 0.3 * (u * (1 - u) * 4 + 0.15); boltG.put(b, i, p[0] + (Math.random() - 0.5) * j + (main ? 0 : side * 1.3 * u), p[1] + (Math.random() - 0.5) * 0.12 + (main ? 0 : 0.5 * u), -0.1 - 0.5 * Math.sin(u * 2.4), live ? (main ? 0.095 : 0.06) * (1 - 0.78 * u) * (0.6 + volt) : 0); } } boltG.done(); };
  strike();
  const glory = halo(rig, 'head', 0xffe6b8, 9, 0), eye = halo(rig, 'gyre', 0xfff2c4, 1.6, 0.4); glory.position.set(0, 1.4, -0.9); eye.position.set(0, 0, 0.95);

  rig.anchor('mouth', 'head', 0, 0.7, 1.7); rig.anchor('chest', 'chest', 0, 1.0, 1.4); rig.anchor('head', 'head', 0, 3.6, 0); rig.anchor('feet', 'body');

  /* ------- how she moves: like weather, and then like somebody ------- */
  let calm = 1, told = 1, want = 2; // calm: how far the storm has lain down. told: how much of the face is there
  /** 1 the storm, without a face; 2 the face comes and she can hear you. now: at once, without the drawing of it. */
  rig.setPart = (part, now = false) => { want = part; rig.part = part; if (now) calm = told = part > 1 ? 1 : 0; }; rig.part = 2;
  const each = (fn) => { fn(1, 'L'); fn(-1, 'R'); }, ask = { rage: 0, shut: 0, song: 0, wide: 0, low: 0, swirl: 0, glow: 0, brow: 0, bed: 0, joy: 0, still: 0 }, more = (k, x) => { ask[k] = Math.max(ask[k], x); };
  /** A hand: out, up, forward from where it rests (open, before her, palm up), how it is turned, and how far the fingers curl. */
  const hand = (b, L, w, x, y, z, rx = 0, ry = 0, rz = 0, curl = 0) => { const q = L === 'L' ? 1 : -1, h = b['hand' + L].rotation; rig.hand('hand' + L, w * (x - 0.4), w * (y + 0.25), w * (z - 0.35)); h.x += w * rx; h.y += w * q * ry; h.z += w * q * rz; b['fing' + L].rotation.x -= w * curl; b['tip' + L].rotation.x -= w * curl * 1.1; b['thumb' + L].rotation.x -= w * curl * 0.5; };
  const lean = (b, x, y = 0, z = 0) => { b.core.rotation.x += x * 0.35; b.chest.rotation.x += x * 0.65; b.core.rotation.y += y * 0.3; b.chest.rotation.y += y * 0.7; b.core.rotation.z += z * 0.4; b.chest.rotation.z += z * 0.6; }, nod = (b, x, y = 0, z = 0) => { b.neck.rotation.x += x * 0.4; b.head.rotation.x += x * 0.6; b.neck.rotation.y += y * 0.4; b.head.rotation.y += y * 0.6; b.neck.rotation.z += z * 0.4; b.head.rotation.z += z * 0.6; };
  /** Arms as she holds them when nothing is happening: flung wide while she is only a storm, open before her once she is somebody. */
  const hold = (b, w, t) => { const S = 1 - calm; each((q, L) => { const p = t * 0.7 + (q > 0 ? 0 : 1.9); hand(b, L, w * S, 1.0 + 0.2 * Math.sin(p), 1.9 + 0.35 * Math.sin(p * 0.9), -0.9 + 0.3 * Math.cos(p), -1.15 + 0.14 * Math.sin(p - 0.7), 0.1, 2.7, 0.2 + 0.12 * Math.sin(p * 1.3)); if (q > 0) hand(b, L, w * calm, 0.75 + 0.08 * Math.sin(p * 0.6), -0.1 + 0.16 * Math.sin(p * 0.8), 0.25 + 0.06 * Math.cos(p * 0.7), 0.42 + 0.07 * Math.sin(p * 0.8 - 0.8), 0.3, -0.45, 0.2 + 0.07 * Math.sin(p * 0.9 - 1)); else hand(b, L, w * calm, -1.0 + 0.1 * Math.sin(p * 0.6), -0.75 + 0.1 * Math.sin(p * 0.8), -0.35, -0.12 + 0.05 * Math.sin(p * 0.8 - 0.8), 0.95, 2.75, 0.22 + 0.05 * Math.sin(p * 0.9 - 1)); }); };
  const breathe = (b, w, t, a = 1) => { const p = t * TAU / 4.5; b.core.position.y += w * a * 0.11 * Math.sin(p); b.chest.scale.addScalar(w * a * 0.012 * Math.sin(p - 0.5)); lean(b, w * a * 0.022 * Math.sin(p - 0.7), w * a * 0.05 * Math.sin(p * 0.5), w * a * 0.03 * Math.sin(p * 0.5 + 1)); nod(b, w * a * -0.03 * Math.sin(p - 1.2), w * a * 0.06 * Math.sin(p * 0.5 - 0.9), w * a * 0.03 * Math.sin(p * 0.5 + 0.4)); };

  rig.clip('idle', (b, t, k, w) => { // the storm shouts, first to one side and then to the other. Later on she looks at you, and cups a hand behind the hair, and listens
    breathe(b, w, t); const S = 1 - calm, cry = Math.max(bump(k, 0.12, 0.24, 0.4), bump(k, 0.58, 0.7, 0.86)), side = k < 0.5 ? 1 : -1, hark = ramp01(k, 0.42, 0.54) * (1 - ramp01(k, 0.8, 0.92)) * calm;
    lean(b, w * S * 0.12 * cry, w * S * side * 0.26 * cry, w * S * side * -0.07 * cry); nod(b, w * S * 0.1 * cry, w * S * side * 0.25 * cry); more('rage', w * S * (0.3 + 0.6 * cry));
    hold(b, w, t); hand(b, 'L', w * hark, -0.35, 3.75, -0.75, -1.95, -0.2, -2.35, 0.08); nod(b, w * 0.02 * hark, w * -0.16 * hark, w * -0.17 * hark); lean(b, w * 0.07 * hark, 0, w * -0.04 * hark); more('brow', w * hark); more('joy', w * 0.8 * bump(k, 0.7, 0.8, 0.95) * calm);
  });
  const glide = (a) => (b, t, k, w) => { const p = k * TAU; breathe(b, w * 0.5, t); lean(b, w * 0.2 * a, 0, w * 0.05 * a * Math.sin(p)); nod(b, w * -0.14 * a, 0, w * -0.04 * Math.sin(p - 0.5)); b.core.position.y += w * 0.14 * a * Math.sin(p * 2); each((q, L) => hand(b, L, w, 0.5 + 0.2 * a, -0.7 + 0.25 * Math.sin(p + q), -2.1 * a + 0.4 * Math.cos(p + q), 0.5, 0.3, 0.4, 0.2)); more('swirl', w * 0.4 * a); more('wide', w * 0.2 * a); };
  rig.clip('walk', glide(0.7)); rig.clip('run', glide(1.15));
  rig.clip('attack', (b, t, k, w) => { // one arm goes back and up with the tide behind it, and comes over like a breaking wave
    const wind = ramp01(k, 0, 0.36) * (1 - ramp01(k, 0.42, 0.5)), hit = ramp01(k, 0.42, 0.53) * (1 - ramp01(k, 0.68, 0.98)), r = settle(k, 0.53, 2.4, 6), rest = 1 - Math.max(wind, hit); hold(b, w * rest, t);
    hand(b, 'L', w * wind, 1.9, 4.4, -1.5, -1.9, 0.2, 2.6, 0.1); hand(b, 'L', w * hit, -2.3, -1.6, 2.2, 0.35, 0.5, 2.7, 0.35); hand(b, 'R', w * wind, 0.4, -0.9, 0.8, 0.2, 0, 0.5, 0.4); hand(b, 'R', w * hit, 1.4, 0.3, -2.4, 0.4, 0, 0.8, 0.3);
    lean(b, w * (-0.16 * wind + 0.36 * hit + 0.03 * r), w * (0.42 * wind - 0.5 * hit), w * (0.1 * wind - 0.12 * hit)); nod(b, w * (0.04 * wind - 0.16 * hit), w * (-0.3 * wind + 0.32 * hit)); b.core.position.z += w * (-0.5 * wind + 0.9 * hit); b.core.position.y += w * (0.25 * wind - 0.4 * hit); more('swirl', w * (0.5 * wind + hit)); more('rage', w * Math.max(0.6 * wind, hit)); more('wide', w * 0.4 * wind); more('low', w * 0.3 * hit); more('brow', w * wind);
  });
  rig.clip('energy', (b, t, k, w) => { // both arms go up and the whole sea goes up with them; it hangs there; and then it is let go
    const up = ramp01(k, 0.02, 0.36) * (1 - ramp01(k, 0.56, 0.66)), out = ramp01(k, 0.56, 0.68) * (1 - ramp01(k, 0.82, 1)), hang = bump(k, 0.24, 0.46, 0.62), sh = Math.sin(t * 34) * hang; hold(b, w * (1 - Math.max(up, out)), t);
    each((q, L) => { hand(b, L, w * up, 0.3 + 0.015 * sh, 5.0 + 0.03 * sh, -1.6, -1.45, 0.25, 2.9, 0.05); hand(b, L, w * out, 0.5, -0.2, 1.3, -0.35, 0.25, 2.9, 0.0); });
    b.core.position.y += w * (0.7 * up - 0.35 * out); lean(b, w * (-0.14 * up + 0.24 * out), 0, w * 0.004 * sh); nod(b, w * (-0.2 * up + 0.02 * out)); for (const [i, d] of [[1, 0], [2, 0.06], [3, 0.12]]) { const u2 = ramp01(k, 0.05 + d, 0.42 + d) * (1 - ramp01(k, 0.56 + d * 0.5, 0.68)), T = b['tier' + i]; T.position.y += w * (0.34 * (i - 1) * u2 - 0.25 * out); T.scale.y += w * (0.8 * u2 - 0.3 * out); T.scale.x += w * (0.05 * u2 + 0.22 * out); T.scale.z += w * (0.05 * u2 + 0.22 * out); } b.bank.scale.addScalar(w * 0.2 * out);
    more('swirl', w * (1.2 * up + out)); more('rage', w * Math.max(0.8 * up, 1.2 * out)); more('glow', w * Math.max(up, out)); more('wide', w * Math.max(0.5 * up, 0.7 * out)); more('song', w * 0.7 * out); more('brow', w * 0.7 * up);
  });
  rig.clip('hurt', (b, t, k, w) => { // something said to her that goes in. One hand comes to where it went
    const h = bump(k, 0, 0.18, 1), r = settle(k, 0.06, 2.6, 4.5), c = ramp01(k, 0.04, 0.24) * (1 - ramp01(k, 0.62, 0.95)); hold(b, w * (1 - c), t); hand(b, 'R', w * c, -2.05, 0.75, -0.5, -1.05, -0.85, 0.2, 0.25); hand(b, 'L', w * c, 0.9, 0.7, -1.2, -0.7, 0, 2.0, 0.15); lean(b, w * -0.16 * h, w * 0.12 * r, w * (0.07 * h + 0.03 * r)); nod(b, w * (0.2 * h), w * 0.14 * r, w * 0.16 * h); b.core.position.z -= w * 0.5 * h; b.core.position.y -= w * 0.25 * h; more('shut', w * bump(k, 0, 0.12, 0.7)); more('wide', w * 0.35 * h); more('swirl', w * 0.6 * h); more('brow', w * h);
  });
  rig.clip('faint', (b, t, k, w) => { // it is not a fall. The wind stops, the arms come down, she folds her hands and bows her head to hear better
    const a = ramp01(k, 0, 0.34), c = ramp01(k, 0.22, 0.6), br = Math.sin(t * TAU / 5); hold(b, w * (1 - a), t); each((q, L) => hand(b, L, w * a, lerp(0.3, q > 0 ? -1.85 : -1.6, c), lerp(-0.7, (q > 0 ? 0.55 : 0.95) + 0.03 * br, c), lerp(-0.4, q > 0 ? -0.3 : -0.55, c), lerp(0.3, -1.0, c), lerp(0, -0.95, c), lerp(0.1, 0.25, c), 0.2)); b.core.position.y -= w * (0.9 * c - 0.05 * br * c); lean(b, w * (0.1 * a + 0.12 * c)); nod(b, w * (0.1 * a + 0.2 * c + 0.012 * br), 0, w * 0.08 * c); more('shut', w * ramp01(k, 0.3, 0.42)); more('low', w * c); more('still', w * a); more('joy', w * 0.7 * c);
  });
  rig.clip('happy', (b, t, k, w) => { // what the sea does on the first warm day
    const e = ramp01(k, 0, 0.16) * (1 - ramp01(k, 0.84, 1)), p = k * TAU * 1.5; hold(b, w * (1 - e), t); each((q, L) => hand(b, L, w * e, -1.98 + 0.65 * Math.max(0, Math.sin(p * 4)), 0.8 + 0.14 * Math.sin(p * 2), -0.1, -1.3, -0.15, 1.42, 0.12)); lean(b, w * e * -0.04, w * e * 0.16 * Math.sin(p), w * e * 0.1 * Math.sin(p)); nod(b, w * e * 0.02, w * e * -0.1 * Math.sin(p), w * e * 0.14 * Math.sin(p - 0.5)); b.core.position.y += w * e * 0.35 * Math.abs(Math.sin(p)); for (const i of [1, 2, 3]) b['tier' + i].scale.y += w * e * 0.35 * Math.sin(p * 2 - i); more('shut', w * e * 0.99); more('joy', w * e); more('glow', w * e * 0.8); more('swirl', w * e * 0.6); more('brow', w * e * 0.6);
  });
  rig.clip('appear', (b, t, k, w) => { // the cloud heaves, and goes on heaving, and it is her shoulders. She opens her arms last
    const g = 1 - ramp01(k, 0, 0.6), sink = Math.pow(g, 1.3), op = ramp01(k, 0.46, 0.78), r = settle(k, 0.6, 1.8, 5), peak = bump(k, 0.55, 0.72, 1); b.core.position.y -= w * (9.6 * sink - 0.16 * r); b.core.position.z -= w * 1.6 * sink; hold(b, w * op, t); each((q, L) => { const o = 1 - op; hand(b, L, w * o, -1.8, 0.9 - 1.5 * g, -0.7, -0.7, 0.9, 0.4, 0.5); hand(b, L, w * peak * calm, 0.7, 0.35, 0.1, 0.05, 0, 0, -0.1); }); lean(b, w * (0.34 * (1 - op) - 0.08 * peak)); nod(b, w * (0.42 * (1 - op) - 0.1 * peak)); b.bank.scale.addScalar(w * (0.3 * bump(k, 0, 0.2, 0.62))); b.bank.position.y += w * 0.3 * bump(k, 0, 0.16, 0.5); for (const i of [1, 2, 3]) b['tier' + i].scale.y += w * (0.8 * bump(k, 0.3, 0.6, 0.92)); more('rage', w * peak); more('swirl', w * peak); more('wide', w * 0.7 * peak); more('low', w * sink); more('shut', w * (1 - ramp01(k, 0.62, 0.7))); more('glow', w * 0.7 * peak);
  });
  // ---- the end. `lay` is the bed: 0 standing, 1 lying on the cloud with her cheek on her hands and the hair over her like a hill
  const bed = (b, w, lay, br) => { const d = ramp01(lay, 0, 0.75), o = ramp01(lay, 0.35, 1); b.core.position.y -= w * (4.7 * d - 0.1 * br * o); b.core.position.x += w * 1.5 * o; b.core.position.z += w * 0.5 * o; b.chest.rotation.z += w * 0.9 * o; b.chest.rotation.x += w * 0.26 * d; b.core.rotation.z += w * 0.22 * o; b.neck.rotation.z += w * 0.1 * o; b.head.rotation.z += w * 0.16 * o; nod(b, w * -0.06 * o, w * 0.06 * o); b.chest.scale.addScalar(w * 0.018 * br * o); hand(b, 'R', w * o, -1.9, 2.75, -0.9, -1.3, 0.9, 0.5, 0.3); hand(b, 'L', w * o, -2.5, 1.7, -0.3, -0.8, 1.25, 0.9, 0.3); b.bank.scale.x += w * 0.5 * d; b.bank.scale.z += w * 0.5 * d; b.bank.scale.y += w * 0.2 * d; b.bank.rotation.y += w * 0.3 * d; more('shut', w * o); more('bed', w * o); more('still', w * d); more('low', w * 0.6 * d); more('joy', w * 0.7 * o); };
  rig.clip('sing', (b, t, k, w) => { // one hand to the heart; the tune goes from side to side as if somebody small were in her arms; a last long note, and she lies down in the middle of it
    const lay = ramp01(k, 0.6, 0.94), e = ramp01(k, 0, 0.07) * (1 - ramp01(k, 0.56, 0.68)), p = t * TAU / 3, note = 0.55 + 0.45 * Math.sin(p * 2 - 0.6), voice = ramp01(k, 0.05, 0.1) * (1 - ramp01(k, 0.7, 0.78)) * (k > 0.55 ? 1 : 0.35 + 0.65 * note); hold(b, w * (1 - Math.max(e, ramp01(k, 0.6, 0.7))), t);
    hand(b, 'R', w * e, -1.95, 0.8 + 0.08 * Math.sin(p), -0.45, -1.05, -0.85, 0.2, 0.2); hand(b, 'L', w * e, -0.7 + 0.35 * Math.sin(p), 0.35 + 0.2 * Math.cos(p), 0.35, 0.05, -0.2, -0.2, 0.25); lean(b, w * e * -0.05, w * e * 0.12 * Math.sin(p - 0.3), w * e * 0.1 * Math.sin(p)); nod(b, w * e * (-0.14 + 0.05 * Math.sin(p * 2)), w * e * 0.08 * Math.sin(p - 0.8), w * e * 0.14 * Math.sin(p - 0.6)); b.core.position.y += w * e * 0.12 * Math.sin(p * 2);
    more('shut', w * ramp01(k, 0.03, 0.08)); more('song', w * voice); more('glow', w * (0.5 + 0.5 * voice) * (1 - 0.6 * lay)); more('swirl', w * 0.7 * e); more('brow', w * voice); bed(b, w, lay, Math.sin(t * TAU / 6));
  });
  rig.clip('sleep', (b, t, k, w) => bed(b, w, 1, Math.sin(t * TAU / 7))); // and the whole sky goes up and down with it
  const play = rig.play; rig.play = function (name, o) { return play.call(this, name === 'idle' && this.cur.name === 'sing' && this.cur.t >= this.durs.sing ? 'sleep' : name, o); }; // when the song is over she is asleep, and stays so until somebody asks for something else

  arms(s, [{ up: 'armL1', low: 'armL2', hand: 'handL' }]);
  const m = new THREE.Matrix4(), q0 = new THREE.Quaternion(), qi = new THREE.Quaternion(), fz = V(), fy = V(), fx = V(), FZ = V(-0.2, 0.3, 2.5).normalize(), restI = { L: null, R: null }, up0 = V(0, 1, 0), P = V(), COR = V(0, 2.2, 0), CHE = V(0, 5.0, 0.08), D = V(), O = V();
  const hang = (z) => { fz.copy(z); fz.y *= 0.3; fz.normalize(); fy.copy(up0).addScaledVector(fz, -fz.y).normalize(); fx.crossVectors(fy, fz); return m.makeBasis(fx, fy, fz); }; each((q, L) => { restI[L] = hang(D.copy(FZ).setX(FZ.x * q)).clone().transpose(); });
  const ST = { body: new THREE.Color(0.42, 0.52, 0.72), hair: new THREE.Color(0.36, 0.4, 0.55), head: new THREE.Color(0.07, 0.11, 0.24), falls: new THREE.Color(0.5, 0.62, 0.85), flow: new THREE.Color(0.5, 0.66, 0.95) }, one = new THREE.Color(1, 1, 1), now = Object.fromEntries(Object.keys(ask).map((k) => [k, 0])), seed = Math.random() * 5, LIGHT = { bright: new THREE.Color(1.2, 1.08, 0.86), dark: new THREE.Color(0.7, 0.55, 1.2) }, SKIN = new THREE.Color(0xffdcc0), hue = new THREE.Color(1, 1, 1);
  let next = 0, ph = 0, turn = 0, gy = 0; const roll = { L: 0, R: 0 };
  rig.tick((t, dt, r) => {
    const B = r.bones, e = Math.min(1, dt * 7), to = want > 1 ? 1 : 0; calm += clamp(to - calm, -dt / 1.2, dt / 3); told += clamp(to - told, -dt / 0.8, dt / 3.6); for (const k in ask) { now[k] += (ask[k] - now[k]) * e; ask[k] = 0; } const S = 1 - calm, A = now, soft = 1 - 0.75 * A.still, tellK = r._tell || 0;
    // hair: whips while it is a storm, and drifts as if under water when it is not
    ph += dt * (0.75 + 1.5 * S + 1.0 * A.swirl) * (1 - 0.45 * A.still); const amp = (0.045 + 0.05 * S + 0.04 * A.swirl) * soft, ease3 = (x) => x * x * (3 - 2 * x);
    const lift = 0.1 * S + 0.24 * A.wide - 0.1 * A.low, hx = B.head.rotation.x + B.neck.rotation.x, hz = B.head.rotation.z + B.neck.rotation.z, hy = B.head.rotation.y + B.neck.rotation.y, lie = A.bed; each((q, L) => { for (const [c, name] of [[0, 'hairA'], [1, 'hairB'], [2, 'hairC']]) for (let i = 1; i <= 4; i++) { const b = B[name + L + i].rotation, y = Math.sin(ph - i * 0.85 - c * 0.7 + (q > 0 ? 0 : 1.1)); b.z += q * (amp * y * (0.7 + 0.35 * i) + lift * (i === 1 ? 0.8 : 0.4)); b.y += amp * 0.8 * Math.cos(ph * 0.8 - i * 0.7 + c) * i * 0.4; if (i === 1) { b.x -= hx * 0.8; b.z -= hz * 0.6 * (1 - lie); b.y -= hy * 0.6; } b.z -= lie * (i === 1 ? 0.62 - 0.1 * c : 0.16 - 0.03 * c); b.x += lie * (i === 1 ? -0.05 : 0); }
      for (let i = 1; i <= 3; i++) { const b = B['crest' + L + i].rotation; b.z += q * (amp * 1.4 * Math.sin(ph * 1.1 - i * 0.9 + q) - (calm * 0.62 - 0.35 * A.wide) * (i === 1 ? 1.25 : 0.5)); } });
    B.back1.rotation.x -= hx * 0.8; B.back1.rotation.z -= hz * 0.6 * (1 - lie) + 0.75 * lie; for (let i = 1; i <= 4; i++) { B['back' + i].rotation.z += amp * 0.5 * Math.sin(ph * 0.7 - i * 0.8); B['back' + i].rotation.x += amp * 0.6 * Math.sin(ph * 0.9 - i); }
    // the waves go round her, one one way and one the other
    turn += dt * (0.14 + 0.16 * S + 0.5 * A.swirl) * soft; B.tier1.rotation.y += turn; B.tier2.rotation.y -= turn * 1.25; B.tier3.rotation.y += turn * 1.5; for (const i of [1, 2, 3]) { B['tier' + i].scale.y += 0.09 * Math.sin(ph * 1.3 - i * 1.1) + 0.3 * S; B['tier' + i].position.y += 0.07 * Math.sin(ph - i); } B.bank.rotation.y -= turn * 0.35; B.bank.position.y += 0.1 * Math.sin(ph * 0.5);
    // a hand turns over with the forearm, not only at the wrist, or the wrist is wrung like a cloth: half way down, half the turn
    each((q, L) => { const h = B['hand' + L].quaternion; D.copy(FZ).setX(FZ.x * q); let a = Math.atan2(h.x * D.x + h.y * D.y + h.z * D.z, h.w); a -= Math.PI * Math.round((a - roll[L]) / Math.PI); if (Math.abs(a) > 1.9) a -= Math.sign(a) * Math.PI; roll[L] += clamp(a - roll[L], -14 * dt, 14 * dt); B['roll' + L].quaternion.setFromAxisAngle(D, roll[L]); });   // a whole turn more or less is the same hand: take the nearer, and never flip
    // sleeves hang
    each((q, L) => { const f = B['fall' + L]; within(r, B['arm' + L + '2'], m, q0); fz.copy(FZ).setX(FZ.x * q).applyQuaternion(q0); D.copy(fz); qi.setFromRotationMatrix(hang(D).multiply(restI[L])); f.quaternion.copy(q0).invert().multiply(qi); f.rotation.x += 0.05 * Math.sin(ph * 1.4 + q); f.scale.y += 0.05 * Math.sin(ph * 2 + q); });
    // the shoal
    gy += dt * (0.13 + 0.07 * S + 0.55 * A.swirl) * (1 - 0.4 * A.still); { let o = 0; SHOAL.forEach(([, y0, a0, , dir], i) => { // every point of every outline is laid on the water where it has got to, and the tail end follows the nose
      const a1 = a0 + dir * gy * (0.8 + 0.4 * rnd(i)), y1 = y0 + 0.28 * Math.sin(t * 0.5 + i * 2.1), pitch = 0.14 * Math.cos(t * 0.5 + i * 2.1), R1 = cut(y1)[0]; for (const [x, y] of SH[i].p) { const fl = 0.09 * Math.sin(t * 2.6 + i + x * 2.2) * (0.6 - 0.5 * x), Y = y1 + y + fl + pitch * x; lay(Y, a1 + dir * x / R1, 0.17, P); const k = ease3(clamp((Y - 4.2) / 1.3)); O.copy(P).sub(COR); if (k > 0) { D.copy(P).sub(CHE).applyEuler(B.chest.rotation).add(B.chest.position); O.lerp(D, k); } swimP.setXYZ(o++, O.x, O.y, O.z); } }); swimP.needsUpdate = true; }
    // the face
    nod(B, 0.12); const bl = (t + seed) % 4.3, wink = bl < 0.2 ? Math.sin((bl / 0.2) * Math.PI) : 0, sh = Math.max(A.shut, wink), shut = sh > 0.72; each((q, L) => { B['eye' + L].scale.set(1 + 0.06 * sh, shut ? 0.001 : 1 - 0.9 * sh, shut ? 0.001 : 1); if (shut) B['eye' + L].scale.x = 0.001; B['shut' + L].scale.setScalar(shut ? 1 : 0.001); if (A.joy > 0.55) { B['shut' + L].rotation.z += Math.PI; B['shut' + L].position.y += 0.04; } B['brow' + L].position.y += 0.1 * A.brow + 0.03 * A.joy; B['brow' + L].rotation.z += q * -0.1 * A.brow; });
    const so = A.song; B.song.scale.set(so > 0.12 ? 0.62 + 0.45 * so : 0.001, so > 0.12 ? 0.3 + 0.85 * so : 0.001, so > 0.12 ? 1 : 0.001); B.smile.scale.setScalar(so > 0.12 ? 0.001 : 1); B.smile.scale.x *= 1 + 0.08 * A.joy; B.smile.scale.y *= 1 + 0.25 * A.joy;
    const drawn = clamp((told - 0.36) / 0.62); face.visible = drawn > 0; face.geometry.setDrawRange(0, drawn >= 1 ? ALL : Math.round(ALL * drawn / 3) * 3); const left = 1 - clamp(told / 0.42); gyre.visible = left > 0.01; B.gyre.scale.setScalar(0.35 + 0.65 * left + 0.05 * wave(t, 0.4) * left); B.gyre.rotation.z += -t * (0.5 + 0.6 * A.rage) - (1 - left) * 5; gyre.material.opacity = left; eye.material.opacity = 0.5 * left * (0.8 + 0.2 * wave(t, 0.5)); eye.scale.setScalar(1.5 + 0.8 * A.rage);
    // light
    next -= dt; volt += ((S * (0.35 + A.rage)) - volt) * e; if (next <= 0) { strike(); next = 0.05 + Math.random() * 0.1; } bolts.visible = volt > 0.04; bolts.position.copy(B.core.position).sub(COR); boltM.color.setRGB(1, 0.87, 0.5).multiplyScalar(0.9 + 0.6 * volt); if (r.telling) hue.copy(LIGHT[r.telling]);
    const fl = r._flash / (r._flashLen || 1), flick = S * volt * 0.16 * (Math.random() < 0.3 ? 1 : 0.3), tint = (mat, st, g = 1) => { mat.color.copy(st).lerp(one, calm).multiplyScalar(g * (1 + flick)); if (tellK > 0.01) mat.color.multiply(D2.copy(one).lerp(hue, 0.4 * tellK)); };
    tint(body.material, ST.body); tint(hair.material, ST.hair); tint(head.material, ST.head, 1); tint(falls.material, ST.falls); tint(flow.material, ST.flow, 1 + 0.3 * A.glow); run.uT.value += dt * (0.8 + 1.2 * A.swirl);
    head.material.emissive.copy(fl > 0 ? r._flashColor : SKIN); head.material.emissiveIntensity = fl > 0 ? fl * 0.7 : 0.16 * calm + 0.1 * A.glow * calm;
    stars.material.opacity = calm * (0.75 + 0.15 * wave(t, 0.31) + 0.1 * wave(t, 0.83)) * (0.8 + 0.4 * A.glow); stars.visible = calm > 0.02; swimM.opacity = Math.min(0.9, 0.26 + 0.2 * calm + 0.3 * A.glow + 0.2 * A.swirl + 0.25 * tellK) * (1 - 0.5 * A.still); if (tellK > 0.01) swimM.color.copy(one).lerp(hue, tellK); else swimM.color.copy(one);
    const lit = clamp(calm * 1.4 - 0.3); lampG.material.color.setRGB(1.1, 1.0, 0.8).multiplyScalar(0.16 + lit * (0.95 + 0.25 * A.glow + 0.06 * wave(t, 1.3))); glory.material.opacity = calm * (0.14 + 0.2 * A.glow + 0.08 * A.joy) * (1 - 0.4 * A.still); glory.scale.setScalar(8.5 + 2.5 * A.glow);
  });
  const D2 = new THREE.Color();
  return rig;
}
