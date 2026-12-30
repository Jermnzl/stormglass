// Biscuit, ship's dog of the Patient Anne. Not an omen, and would be offended to be asked. Small, wire-haired, one ear up, a pair of sea-boots on the front feet.
// Same interface as an omen: build({quality}) gives a Rig (idle walk run happy sleep, and bark sniff dig sit for the story; the omen clips fall back on these).
// It also answers to what the game asks of people: lookAt(point), pace, talk, bones head, footL and footR.
import * as THREE from 'three';
import { Rig, wave, ramp01, bump } from '../creatures/rig.js';
import { V, sm, lerp, Sculpt, at } from './kit.js';
import { shade } from './body.js';
import { PAL, toon, addOutline, mergeColored } from '../core/toon.js';
import { glass } from './deep.js';
import { polish } from '../core/refine.js';

const PI2 = Math.PI * 2, S = Math.sin, C = Math.cos, pos = (x) => Math.max(0, x), clamp = (x, a, b) => Math.min(b, Math.max(a, x)), LR = [['L', 1], ['R', -1]];
const COAT = 0xc58f52, CREAM = 0xf3e4c2, DARK = 0x5b4136, NOSE = 0x241b1e, BOOT = 0x2f6296, ROPE = 0xd2b684;
// joints in the bind pose. Front: shoulder, elbow, wrist. Back: hip, knee, hock, paw
const J = { sh: [0.05, 0.238, 0.118], el: [0.053, 0.146, 0.094], wr: [0.054, 0.052, 0.112], hp: [0.05, 0.236, -0.13], kn: [0.058, 0.158, -0.098], hk: [0.056, 0.098, -0.168], pw: [0.056, 0.022, -0.152] };
const D2 = (a, b) => Math.hypot(a[1] - b[1], a[2] - b[2]), LEN = { a: D2(J.sh, J.el), b: D2(J.el, J.wr), c: D2(J.hp, J.kn), d: D2(J.kn, J.hk) }, DIR = (a, b) => Math.atan2(b[2] - a[2], a[1] - b[1]); // angle of a bone from straight down, forward +
const A0 = { sh: DIR(J.sh, J.el), el: DIR(J.el, J.wr), hp: DIR(J.hp, J.kn), kn: DIR(J.kn, J.hk) };

export function build({ quality = 'med', look = 'A' } = {}) {
  const r = new Rig({ id: 'biscuit', height: 0.47, radius: 0.24, durs: { idle: 3.6, walk: 0.32, run: 0.26, happy: 1.7, sleep: 4.2, bark: 0.7, talk: 1.6, sniff: 1.8, dig: 1.6, sit: 3.4, attack: 0.7, energy: 0.9, hurt: 0.5, faint: 1.1, appear: 0.7 } });
  const abs = { body: V() }, joint = (n, p, x, y, z) => { abs[n] = V(x, y, z); const q = abs[p]; return r.bone(n, p, x - q.x, y - q.y, z - q.z); };
  joint('hip', 'body', 0, 0.24, -0.1); joint('chest', 'hip', 0, 0.245, 0.06); joint('neck', 'chest', 0, 0.285, 0.142); joint('head', 'neck', 0, 0.382, 0.196); joint('jaw', 'head', 0, 0.38, 0.25);
  joint('earL', 'head', 0.036, 0.436, 0.196); joint('earR', 'head', -0.036, 0.436, 0.196); joint('earR2', 'earR', -0.056, 0.476, 0.206); for (const [q, s] of LR) { joint('eye' + q, 'head', s * 0.031, 0.416, 0.259); joint('brow' + q, 'head', s * 0.031, 0.437, 0.256); }
  joint('tail0', 'hip', 0, 0.272, -0.196); joint('tail1', 'tail0', 0, 0.316, -0.226); joint('tail2', 'tail1', 0, 0.366, -0.234);
  for (const [q, s] of LR) { joint('arm' + q, 'chest', s * J.sh[0], J.sh[1], J.sh[2]); joint('fore' + q, 'arm' + q, s * J.el[0], J.el[1], J.el[2]); joint('foot' + q, 'fore' + q, s * J.wr[0], J.wr[1], J.wr[2]); joint('leg' + q, 'hip', s * J.hp[0], J.hp[1], J.hp[2]); joint('shin' + q, 'leg' + q, s * J.kn[0], J.kn[1], J.kn[2]); joint('hock' + q, 'shin' + q, s * J.hk[0], J.hk[1], J.hk[2]); joint('paw' + q, 'hock' + q, s * J.pw[0], J.pw[1], J.pw[2]); }
  r.anchor('mouth', 'head', 0, 0.0, 0.15); r.anchor('chest', 'chest', 0, 0, 0.12); r.anchor('head', 'head', 0, 0.12, 0); r.anchor('feet', 'body', 0, 0.02, 0);
  sculpt(r, abs, quality, look === 'B'); clips(r); let leaf = null, bowl = null, wet = 0;
  /** His goldfish bowl, upside down, both ears up inside it. In the water the tail and the ears go slowly. */
  r.setHelm = (on = true) => {
    r.helmOn = r.deepOn = !!on; if (on && !bowl) { const R = 0.156, y0 = -0.118, L = (p, n = 20) => new THREE.LatheGeometry(p.map(([x, y]) => new THREE.Vector2(x, y)), n); bowl = new THREE.Group(); bowl.position.set(0, 0.054, 0.036); const g = new THREE.Mesh(new THREE.SphereGeometry(R, 24, 14, 0, PI2, 0, 2.5), glass()); g.renderOrder = 6; bowl.add(g);
      bowl.add(addOutline(new THREE.Mesh(mergeColored([{ geo: L([[0.076, y0 - 0.012], [0.088, y0 - 0.008], [0.094, y0 + 0.004], [0.09, y0 + 0.012], [0.082, y0 + 0.012]]), color: PAL.brass }, { geo: L([[0.001, R - 0.004], [0.022, R - 0.004], [0.022, R + 0.005], [0.012, R + 0.007], [0.012, R + 0.018], [0.001, R + 0.019]], 10), color: PAL.brass }, { geo: new THREE.CylinderGeometry(0.012, 0.012, 0.004, 10).rotateX(Math.PI / 2), color: 0xf4ead4, matrix: at(0, y0 - 0.008, 0.094) }]), toon(0xffffff, { vertexColors: true })), 1.4)); r.bones.head.add(bowl); }
    if (bowl) bowl.visible = !!on;
  };
  r.setDeep = (on = true) => { r.deepOn = !!on; };
  r.tick((t, dt, { bones: b }) => { wet += ((r.deepOn ? 1 : 0) - wet) * (1 - Math.exp(-3 * dt)); if (wet < 0.004) return; const n = wave(t, 0.4), m = wave(t, 0.33, 1); b.earL.rotation.z -= (0.1 + 0.1 * n) * wet; b.earR.rotation.z += (0.1 + 0.1 * m) * wet; b.earR2.rotation.x -= 0.5 * wet; b.tail0.rotation.x += 0.1 * n * wet; b.tail1.rotation.z += 0.3 * m * wet; b.tail2.rotation.z += 0.3 * n * wet; b.body.position.y += 0.012 * (0.5 + 0.5 * wave(t, 0.5)) * wet * (/walk|run/.test(r.cur.name) ? 1.6 : 0); });
  /** Four little iron boots, and which way his ears fall when he is on a ceiling (as rig.setBoots and rig.setDown of everybody else: iron.js). */
  let iron = null, fall = null, over = 0;
  r.setBoots = (on = true) => { r.bootsOn = !!on; if (on && !iron) { const E = (rx, y, rz, h, n = 12) => new THREE.CylinderGeometry(1, 1.04, h, n).scale(rx, 1, rz).translate(0, y, 0); iron = LR.flatMap(([q]) => [['foot' + q, 0.036, 0.055, 0.019, -0.052, 0.042], ['paw' + q, 0.027, 0.036, 0.012, -0.022, 0.034]]).map(([n, rx, rz, z, y, h]) => { const m = addOutline(new THREE.Mesh(mergeColored([{ geo: E(rx, y - 0.0045, rz, 0.009), color: 0xffc928, matrix: at(0, 0, z) }, { geo: E(rx * 0.96, y - 0.0095, rz * 0.96, 0.002), color: 0x4a4038, matrix: at(0, 0, z) }, { geo: new THREE.SphereGeometry(1, 10, 5, 0, Math.PI, 0, Math.PI / 2).scale(rx * 1.02, h, rz * 0.62).translate(0, y, rz * 0.4), color: 0xd9a441, matrix: at(0, 0, z) }, { geo: new THREE.TorusGeometry(1, 0.09, 4, 10, Math.PI).scale(rx * 1.02, h, 0.03).translate(0, y, rz * 0.4), color: 0xf6d37a, matrix: at(0, 0, z) }]), toon(0xffffff, { vertexColors: true })), 1.3); r.bones[n].add(m); return m; }); } iron?.forEach((m) => { m.visible = !!on; }); };
  r.setDown = (v) => { fall = v ? (fall || V()).copy(v).normalize() : null; };
  { const g = V(), q = new THREE.Quaternion(); r.tick((_t, dt, { bones: b }) => { if (r.bootsOn) b.body.position.y += 0.0105; const u = fall ? pos(g.copy(fall).applyQuaternion(r.root.getWorldQuaternion(q).invert()).y) : 0; over += (u - over) * (1 - Math.exp(-5 * dt)); if (over < 0.004) return; b.earL.rotation.x -= 0.9 * over; b.earR.rotation.x -= 0.5 * over; b.earR2.rotation.x -= 1.4 * over; b.tail0.rotation.x += 0.4 * over; b.tail1.rotation.x += 0.3 * over; }); }
  /** A leaf that came down on his nose, and stays there: he is being careful. */
  r.setLeaf = (is = true, hue = 0xf2a632) => {
    if (is && !leaf) { const L = [[0, -0.042, 0.004], [0.02, -0.022, 0.012], [0.031, 0.0, 0.015], [0.014, 0.008, 0.007], [0.019, 0.028, 0.012], [0, 0.05, 0.002]], P = [], I = []; L.forEach(([x, z, y], i) => { P.push(-x, y, z, 0, y * 0.25, z, x, y, z); if (i) { const a = i * 3; for (const k of [0, 1]) I.push(a - 3 + k, a + k, a - 2 + k, a - 2 + k, a + k, a + 1 + k); } }); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); leaf = addOutline(new THREE.Mesh(g, toon(hue, { side: THREE.DoubleSide, emissive: hue, emissiveIntensity: 0.25 })), 1.2); leaf.position.set(0, 0.047, 0.128); leaf.rotation.set(0.12, 0.7, 0.05); leaf.scale.setScalar(1.25); r.bones.head.add(leaf); }
    if (leaf) { leaf.visible = !!is; leaf.material.color.set(hue); }
  };
  return r;
}
/** The finished dog, ready to put in the world. look B: in the jumper Tansy knitted him. */
export const makeBiscuit = ({ quality = 'med', lite = false, look = 'A' } = {}) => polish(build({ quality, look }), look === 'B' ? 'biscuit:B' : 'biscuit', quality, lite);

function sculpt(r, abs, quality, jumper) {
  const s = new Sculpt(r), hq = quality !== 'low', UP = V(0, 1, 0);
  const trunk = (p) => { const k = sm(-0.07, 0.05, p.z), n = sm(0.13, 0.2, p.z) * sm(0.25, 0.31, p.y); return [['hip', 1 - k], ['chest', k * (1 - n)], ['neck', k * n]]; };
  /** Wiry tuft: a bent four-sided point. */
  const tuft = (p, d, len, w, col, bone, bend = 0.35, flat = 0.8, ink = true) => { const P = V(...p), dir = V(...d).normalize(), X = V().crossVectors(dir, Math.abs(dir.y) > 0.9 ? V(0, 0, 1) : UP).normalize(), Y = V().crossVectors(X, dir), R = (t) => V().copy(P).addScaledVector(dir, len * t).add(V(0, -bend * len * t * t, 0)); s.grid(3, 4, (i, j) => { const t = [-0.15, 0.4, 1][i], k = [0.9, 1, 0.04][i] * w, a = (j + 0.5) / 4 * PI2; return R(t).addScaledVector(X, S(a) * k * 1.25).addScaledVector(Y, C(a) * k * flat); }, { col, w: bone, ink }); };
  const cr = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
  /** A tube with rounded lines: every span of the path is cut in `k` along a smooth curve through its points. */
  const round = (pts, rad, o, k = hq ? 3 : 2) => { const R = rad.map((q) => (Array.isArray(q) ? q : [q, q])), P = [], Q = [], m = pts.length, A = pts.map((q) => (Array.isArray(q) ? q : q.toArray()));
    for (let i = 0; i < m - 1; i++) for (let e = 0; e < k; e++) { const g = [Math.max(0, i - 1), i, i + 1, Math.min(m - 1, i + 2)], t = e / k; P.push([0, 1, 2].map((x) => cr(...g.map((q) => A[q][x]), t))); Q.push([0, 1].map((x) => cr(...g.map((q) => R[q][x]), t))); } P.push(A[m - 1]); Q.push(R[m - 1]);
    return s.tube(P, Q, { ...o, col: typeof o.col === 'function' ? (i, j) => o.col(i / k, j) : o.col }); }, two = hq ? 2 : 1;
  // trunk: saddle dark, belly and chest pale
  const TP = [[0.24, -0.208], [0.246, -0.165], [0.243, -0.09], [0.238, 0.0], [0.243, 0.085], [0.256, 0.145], [0.266, 0.182]], TR = [[0.049, 0.05], [0.069, 0.072], [0.073, 0.077], [0.069, 0.073], [0.076, 0.084], [0.067, 0.079], [0.042, 0.052]], tn = hq ? 16 : 10;
  round(TP.map((q) => [0, ...q]), TR, { n: tn, front: UP, cap: [1, 0.6], capLen: 0.55, w: trunk, col: (i, j) => (Math.abs(((j + 0.5) / tn * 2 + 1) % 2 - 1) > 0.66 ? CREAM : COAT) });
  /** A patch of other hair laid over the back: from ring u0 to u1, reaching `wide` round each side, its edge in points like combed wire. */
  const flank = (u, a, up) => { const i = Math.min(TP.length - 2, Math.floor(u)), t = u - i, g = [Math.max(0, i - 1), i, i + 1, Math.min(TP.length - 1, i + 2)], f = (A, x) => cr(...g.map((q) => A[q][x]), t); return V(-S(a) * (f(TR, 0) + up), f(TP, 0) + C(a) * (f(TR, 1) + up), f(TP, 1)); };
  const patch = (u0, u1, wide, col, up, nu = hq ? 17 : 9, nv = hq ? 9 : 7) => s.grid(nu, nv, (i, j) => { const u = i / (nu - 1), v = j / (nv - 1) * 2 - 1, full = Math.sqrt(Math.max(0.0001, 1 - Math.pow(Math.abs(u * 2 - 1), 3.2))), a = v * wide * full * (1 - (i % 2) * 0.13 * Math.abs(v)); return flank(lerp(u0, u1, u) - 0.22 * Math.abs(v) * (i % 2) * full, a, up * (1 - v ** 6)); }, { closed: false, col, w: trunk, ink: false, out: (i, j) => { const v = (j + 0.5) / (nv - 1) * 2 - 1; return V(-S(v * wide), C(v * wide), 0); } });
  patch(0.55, 4.75, 1.32, DARK, 0.0035);
  // the jumper, for the Rime, with a sleeve for each front leg
  if (jumper) {
    const U = [1.62, 1.7, 1.95, 2.3, 2.65, 3.0, 3.35, 3.7, 4.05, 4.45, 4.9, 5.35, 5.5, 5.3], n = hq ? 18 : 12, WOOL = [0xf4ead4, 0xd23a34, 0xd23a34, 0xf4ead4, 0x2f8f8c, 0xd23a34, 0xf2c04a, 0xd23a34, 0x2f8f8c, 0xf4ead4, 0xd23a34, 0xf4ead4, 0xf4ead4];
    s.grid(U.length, n, (i, j) => { const e = i === 0 || i === U.length - 1 ? 0.003 : 0.0125 + (i === 1 || i > 10 ? 0.003 : 0); return flank(U[i], j / n * PI2, e + ((i === 1 || i > 10) && j % 2 ? 0.0015 : 0)); }, { col: (i, j) => ((i === 4 || i === 8) && (i + j) % 2 ? 0xf4ead4 : WOOL[i]), w: trunk, out: (i, j) => { const a = (j + 0.5) / n * PI2; return i > U.length - 3 ? null : V(-S(a), C(a), 0); } });
    for (const [q, x] of LR) round([[x * 0.052, 0.225, 0.115], [x * 0.0535, 0.18, 0.102], [x * 0.0535, 0.152, 0.095], [x * 0.0535, 0.15, 0.095]], [[0.032, 0.043], [0.032, 0.036], [0.0335, 0.036], [0.022, 0.024]], { n: hq ? 10 : 7, cap: [0, 0], col: (i) => (i >= 1 ? 0xf4ead4 : 0xd23a34), w: (p) => { const k = sm(0.165, 0.13, p.y), c = sm(0.262, 0.2, p.y); return [['chest', 1 - c], ['arm' + q, c * (1 - k)], ['fore' + q, c * k]]; } }, two);
  }
  // neck and head
  round([[0, 0.262, 0.118], [0, 0.318, 0.158], [0, 0.375, 0.186]], [[0.06, 0.064], [0.051, 0.055], [0.048, 0.052]], { n: hq ? 13 : 9, front: V(0, 0.4, -1), cap: [0, 0], w: (p) => { const k = sm(0.26, 0.31, p.y), h = sm(0.34, 0.39, p.y); return [['chest', 1 - k], ['neck', k * (1 - h)], ['head', k * h]]; }, col: (i, j) => (Math.abs((j + 0.5) / (hq ? 13 : 9) - 0.5) < 0.18 ? CREAM : COAT) }, two);
  const hr = hq ? 11 : 8, hn = hq ? 18 : 9; s.grid(hr, hn, (i, j) => { const n = hn, a = j / n * PI2, e = i / (hr - 1) * Math.PI, sn = S(e), x = S(a) * sn, z = C(a) * sn, y = C(e); return V(x * 0.061 * (1 - 0.1 * pos(z)), 0.406 + y * (y > 0 ? 0.05 : 0.048), 0.206 + z * (z > 0 ? 0.066 : 0.058)); }, { w: 'head', col: (i, j) => { const a = (j + 0.5) / hn * PI2, e = (i + 0.5) / (hr - 1); return e < 0.42 && Math.abs(S(a)) > 0.42 ? DARK : COAT; } });
  round([[0, 0.394, 0.236], [0, 0.392, 0.27], [0, 0.391, 0.305], [0, 0.388, 0.336]], [[0.05, 0.043], [0.04, 0.035], [0.033, 0.03], [0.026, 0.024]], { n: hq ? 12 : 8, sq: 0.9, front: UP, w: 'head', cap: [0, 0.9], capLen: 0.5, col: (i, j) => (Math.abs(((j + 0.5) / (hq ? 12 : 8) * 2 + 1) % 2 - 1) < 0.3 ? COAT : CREAM) }, 2); s.tube([[0, 0.366, 0.25], [0, 0.362, 0.325]], [[0.026, 0.013], [0.018, 0.01]], { n: 6, front: UP, w: 'jaw', col: CREAM, cap: [0, 0.6] }); s.tube([[0, 0.3745, 0.262], [0, 0.374, 0.318]], [[0.014, 0.0035], [0.012, 0.0035]], { n: 5, front: UP, w: 'jaw', col: 0xd96a72, ink: false });
  s.prim(new THREE.SphereGeometry(1, 10, 7), { m: at(0, 0.406, 0.346, 0, 0, 0, 0.0175, 0.0135, 0.0135), col: NOSE, w: 'head' });
  // beard, whiskers, eyebrows: an old skipper's face on a small dog
  for (const [q, x] of LR) {
    for (const [dx, y, z, d, l, w] of [[0.024, 0.388, 0.33, [0.45, -0.75, 0.35], 0.048, 0.013], [0.031, 0.388, 0.305, [0.7, -0.85, 0.12], 0.058, 0.0155], [0.036, 0.39, 0.276, [0.85, -0.7, -0.05], 0.06, 0.016], [0.048, 0.396, 0.242, [0.95, -0.4, -0.25], 0.056, 0.016]]) tuft([x * dx, y, z], [x * d[0], d[1], d[2]], l, w, CREAM, 'head');
    tuft([x * 0.012, 0.36, 0.318], [x * 0.2, -1, 0.3], 0.05, 0.0125, CREAM, 'jaw', 0); tuft([x * 0.055, 0.42, 0.205], [x * 1, -0.25, -0.35], 0.05, 0.018, x > 0 ? COAT : DARK, 'head');
    tuft([x * 0.02, 0.444, 0.252], [x * 0.3, 0.75, 0.75], 0.04, 0.0115, CREAM, 'brow' + q, 0.35); tuft([x * 0.035, 0.442, 0.246], [x * 0.95, 0.55, 0.5], 0.046, 0.012, CREAM, 'brow' + q, 0.45);
    s.prim(new THREE.SphereGeometry(1, 8, 6), { m: at(x * 0.031, 0.416, 0.2585, 0, x * 0.35, 0, 0.0158, 0.0178, 0.0105), col: 0x1a1216, w: 'eye' + q, ink: false }); s.prim(new THREE.SphereGeometry(1, 6, 4), { m: at(x * 0.031 + 0.0045, 0.4228, 0.268, 0, 0, 0, 0.0054, 0.006, 0.0035), col: 0xffffff, w: 'eye' + q, layer: 'glow', ink: false });
    s.grid(2, 5, (i, j) => { const a = lerp(-0.2, Math.PI + 0.2, j / 4), k = i ? 0.0192 : 0.015; return V(x * 0.031 + C(a) * k * 0.95, 0.4155 - S(a) * k, 0.2615 - 0.004 * i); }, { closed: false, col: 0x7a5238, w: 'head', ink: false, out: () => V(0, 0, 1) });
  }
  for (const [x, z] of [[0, 0.232], [0.016, 0.205], [-0.018, 0.21], [0.004, 0.17]]) tuft([x, 0.452, z], [x * 12, 1, -0.75], 0.036, 0.013, COAT, 'head', 0.2);
  // one ear up, one ear down
  const ear = (P, W, bones, col, flop) => s.grid(P.length, 4, (i, j) => { const p = V(...P[i][0]), n = V(...P[i][1]).normalize(), t = V().copy(V(...(P[i + 1] || P[i])[0])).sub(V(...(P[i - 1] || P[i])[0])).normalize(), sd = V().crossVectors(t, n).normalize(); return p.addScaledVector(sd, (j === 0 || j === 3 ? -1 : 1) * W[i]).addScaledVector(n, j < 2 ? 0.0035 : -0.0035); }, { w: (p, i) => bones(i), col: (i, j) => ((flop && i > 0 ? j === 2 : j === 0) ? 0xd99a86 : col), out: (i, j) => V(...P[i][1]).multiplyScalar(j < 2 ? 1 : -1) });
  ear([[[0.035, 0.432, 0.2], [0.35, 0, 1]], [[0.045, 0.472, 0.198], [0.35, 0, 1]], [[0.052, 0.512, 0.192], [0.35, 0.1, 1]], [[0.055, 0.545, 0.186], [0.35, 0.2, 1]]], [0.025, 0.0235, 0.0145, 0.0015], () => 'earL', DARK); tuft([0.05, 0.505, 0.194], [0.3, 1, 0.1], 0.05, 0.008, DARK, 'earL', 0);
  ear([[[-0.035, 0.432, 0.2], [-0.35, 0, 1]], [[-0.05, 0.47, 0.204], [-0.35, 0.3, 1]], [[-0.064, 0.473, 0.23], [-0.4, 1, 0.3]], [[-0.071, 0.444, 0.248], [-0.5, 0.3, 1]], [[-0.074, 0.41, 0.25], [-0.5, 0, 1]]], [0.024, 0.025, 0.024, 0.0175, 0.002], (i) => (i < 2 ? 'earR' : 'earR2'), DARK, true);
  // legs. In front the boots do most of the work
  for (const [q, x] of LR) {
    const P = (j, dy = 0, dz = 0) => V(x * j[0], j[1] + dy, j[2] + dz);
    round([P(J.sh, 0.012), P(J.sh, -0.035, -0.006), P(J.el), P(J.el, -0.03, 0.006), P(J.wr, 0.02)], [[0.026, 0.044], [0.027, 0.038], [0.0215, 0.026], [0.018, 0.02], [0.0175, 0.019]], { n: hq ? 10 : 7, cap: [0.7, 0], col: (i) => (i >= 2 ? CREAM : COAT), w: (p) => { const k = sm(0.17, 0.125, p.y), c = sm(0.262, 0.22, p.y); return [['chest', 1 - c], ['arm' + q, c * (1 - k)], ['fore' + q, c * k]]; } }, two);
    tuft([x * 0.053, 0.15, 0.078], [0, -0.5, -1], 0.04, 0.011, COAT, 'arm' + q);
    // boot: turned-down top, round toe, a sole with a heel
    const F = 'foot' + q, bx = x * J.wr[0], bz = J.wr[2]; s.stack([[0.098, 0.018, 0.02, bz, bx], [0.106, 0.026, 0.028, bz, bx], [0.104, 0.0335, 0.0355, bz, bx], [0.084, 0.034, 0.036, bz, bx], [0.081, 0.028, 0.03, bz, bx]], { n: 9, col: (i) => (i === 0 ? 0x24405e : CREAM), w: 'fore' + q }); s.stack([[0.086, 0.028, 0.0305, bz, bx], [0.05, 0.0255, 0.028, bz + 0.001, bx], [0.03, 0.027, 0.031, bz + 0.004, bx], [0.014, 0.027, 0.031, bz + 0.004, bx]], { n: 9, col: BOOT, w: (p) => { const k = sm(0.07, 0.05, p.y); return [['fore' + q, 1 - k], [F, k]]; } });
    s.grid(5, 7, (i, j) => { const u = i / 4, a = (j / 6 - 0.5) * Math.PI, w = [0.027, 0.031, 0.033, 0.027, 0.006][i], h = [0.04, 0.044, 0.038, 0.028, 0.012][i]; return V(bx + S(a) * w, 0.01 + C(a) ** 0.7 * h, bz + lerp(0.0, 0.066, u)); }, { closed: false, col: (i) => (i > 1 ? shade(BOOT, 1.18) : BOOT), w: F }); s.grid(3, 9, (i, j) => { const a = (j + 0.5) / 9 * PI2, z = C(a); return V(bx + S(a) * (z > 0 ? 0.0345 : 0.03), [0.0125, 0.0, 0.0][i], bz + 0.018 + z * 0.052) .lerp(V(bx, 0, bz + 0.018), i === 2 ? 1 : 0); }, { col: 0x1d2433, w: F });
    round([P(J.hp, 0.018, -0.004), P(J.hp, -0.03, 0.012), P(J.kn), P(J.kn, -0.032, -0.034), P(J.hk), P(J.hk, -0.035, 0.007), P(J.pw, 0.008)], [[0.03, 0.05], [0.034, 0.052], [0.026, 0.034], [0.0195, 0.022], [0.0155, 0.0165], [0.0145, 0.015], [0.017, 0.018]], { n: hq ? 10 : 7, cap: [0.8, 0.4], col: (i) => (i >= 3.6 ? CREAM : COAT), w: (p) => { const c = sm(0.275, 0.225, p.y), k = sm(0.178, 0.138, p.y), h = sm(0.115, 0.085, p.y), f = sm(0.045, 0.025, p.y); return [['hip', 1 - c], ['leg' + q, c * (1 - k)], ['shin' + q, c * k * (1 - h)], ['hock' + q, k * h * (1 - f)], ['paw' + q, k * h * f]].slice(0, 5); } }, two);
    s.grid(5, 7, (i, j) => { const u = i / 4, a = j / 7 * PI2, w = [0.012, 0.0225, 0.0245, 0.021, 0.004][i], h = [0.016, 0.029, 0.029, 0.022, 0.009][i]; return V(x * J.pw[0] + S(a) * w, pos(0.0 + (C(a) * 0.5 + 0.5) ** 0.8 * h), J.pw[2] + lerp(-0.018, 0.05, u)); }, { col: CREAM, w: 'paw' + q }); tuft([x * 0.056, 0.105, -0.178], [0, 0.2, -1], 0.028, 0.009, COAT, 'shin' + q); tuft([x * 0.058, 0.2, -0.176], [x * 0.1, -0.8, -0.8], 0.05, 0.02, COAT, 'leg' + q, 0.1, 0.5); tuft([x * 0.056, 0.235, -0.18], [x * 0.12, -0.6, -1], 0.05, 0.02, COAT, 'leg' + q, 0.1, 0.5);
  }
  // wire: along the back, down the chest, on the flanks
  for (const [z, x] of [[-0.175, 0.006], [-0.125, -0.02], [-0.07, 0.016], [-0.015, -0.014], [0.045, 0.012], [0.1, -0.008]]) if (!jumper || z < -0.15) tuft([x, 0.306 + (z > 0.02 ? 0.01 : 0) - (z < -0.16 ? 0.014 : 0), z], [x * 12, 0.34, -1], 0.056, 0.017, z < 0.08 ? DARK : COAT, trunk(V(x, 0.3, z)), 0.12, 0.7, false);
  for (const [x, y, z, l] of [[0, 0.262, 0.202, 0.052], [0.028, 0.25, 0.19, 0.05], [-0.03, 0.248, 0.19, 0.05], [0.014, 0.222, 0.182, 0.048], [-0.016, 0.22, 0.182, 0.046], [0, 0.192, 0.14, 0.04]]) tuft([x, y, z], [x * 14, -1, 0.65], l, 0.015, CREAM, 'chest', 0.1); // longer hair only where a terrier has it: under the chin, over the shoulder and down the breeches
  if (!jumper) for (const x of [-1, 1]) for (const [z, y, l, w, d, c] of [[0.05, 0.236, 0.062, 0.026, [0.1, -0.6, -1], COAT]]) tuft([x * (c === COAT ? 0.066 : 0.045), y, z], [x * d[0], d[1], d[2]], l, w, c, trunk(V(0, y, z)), 0.05, 0.4, false);
  // tail: a bottle-brush held straight up
  round([[0, 0.262, -0.19], [0, 0.3, -0.222], [0, 0.345, -0.234], [0, 0.39, -0.228], [0, 0.422, -0.214]], [0.02, 0.021, 0.022, 0.019, 0.007], { n: hq ? 9 : 6, col: (i) => (i >= 2.6 ? CREAM : COAT), front: V(0, 0, 1), cap: [0, 0.8], w: (p) => { const a = sm(0.29, 0.325, p.y), b = sm(0.345, 0.38, p.y); return [['tail0', 1 - a], ['tail1', a * (1 - b)], ['tail2', a * b]]; } }, two); for (const [y, z, x, c, bn] of [[0.31, -0.236, 0.01, COAT, 'tail0'], [0.345, -0.25, -0.012, COAT, 'tail1'], [0.38, -0.24, 0.012, CREAM, 'tail1'], [0.405, -0.226, -0.01, CREAM, 'tail2'], [0.415, -0.216, 0.01, CREAM, 'tail2']]) tuft([x, y, z], [x * 40, 0.75, -0.8], 0.036, 0.0115, c, bn, -0.2);
  // rope collar with his name on a brass tag
  const N = 14; s.tube(Array.from({ length: N + 1 }, (_, i) => { const a = i / N * PI2; return V(S(a) * 0.0565, 0.3 + C(a) * -0.021, 0.148 + C(a) * 0.056); }), Array(N + 1).fill(0.0105), { n: 5, cap: [0, 0], w: 'neck', col: (i) => (i % 2 ? ROPE : 0x9c7748), front: UP }); s.lathe(V(0, 0.262, 0.2165), V(0, 0.25, 1).normalize(), UP, [[-0.003, 0.0145], [0.003, 0.0145], [0.0035, 0.001]], { n: 9, col: (i) => (i ? 0xf0c25a : PAL.brass), w: 'neck' });
  r.meshes = s.build(r.root, { sphere: new THREE.Sphere(V(0, 0.24, 0), 0.6), width: 2 }); r.tris = s.tris;
}

// ---------------------------------------------------------------- movement
const add = (o, x = 0, y = 0, z = 0) => { o.rotation.x += x; o.rotation.y += y; o.rotation.z += z; }, _p = V(), _m = [0, 1, 2, 3].map(() => new THREE.Matrix4());
/** Where one foot is in its stride: [z in strides (.5 in front .. -.5 behind), height 0..1]. Down for `duty` of the time, going back at one steady speed. */
const tread = (p, duty) => { p -= Math.floor(p); if (p < duty) return [0.5 - p / duty, 0]; const u = (p - duty) / (1 - duty); return [-0.5 + sm(0, 1, u), S(Math.PI * u ** 0.85)]; };

function clips(r) {
  const own = 1.7, ebb = (T, ph = 0) => { const x = S(r.time / T * PI2 + ph + own); return x / Math.sqrt(0.07 + x * x) * 1.034; }, habit = (T, len, ph = 0) => { const x = ((r.time + ph) % T) / len; return x < 1 ? sm(0, 0.2, x) * (1 - sm(0.78, 1, x)) : 0; };
  /** Bend a leg so that its foot is at (z, y), whatever the body above it is doing. y: height of the sole; tip: heel lifted. */
  const plant = (b, w, q, front, z, y, tip = 0) => {
    const up = front ? 'arm' : 'leg', lo = front ? 'fore' : 'shin', base = front ? J.sh : J.hp, A = front ? LEN.a : LEN.c, B = front ? LEN.b : LEN.d, top = b[up + q]; b.hip.updateMatrix(); b.body.updateMatrix(); _m[0].multiplyMatrices(b.body.matrix, b.hip.matrix); if (front) { b.chest.updateMatrix(); _m[0].multiply(b.chest.matrix); } _p.copy(top.position).applyMatrix4(_m[0]);
    const M = _m[0].elements, pitch = Math.atan2(-M[9], Math.hypot(M[8], M[10])), tz = front ? z : z + (J.hk[2] - J.pw[2]) * C(tip) - (J.hk[1] - J.pw[1]) * S(tip) * -1, ty = front ? y + J.wr[1] : y + J.pw[1] + (J.hk[1] - J.pw[1]) * C(tip), dz = tz - _p.z, dy = _p.y - ty, L = clamp(Math.hypot(dz, dy), Math.abs(A - B) + 0.012, (A + B) * 0.997), dir = Math.atan2(dz, dy), ac = (c) => Math.acos(clamp(c, -1, 1));
    const bend = front ? -1 : 1, u = dir + bend * ac((A * A + L * L - B * B) / (2 * A * L)), k = u - bend * (Math.PI - ac((A * A + B * B - L * L) / (2 * A * B))); // elbows point back, knees point forward
    // a bone at angle t from straight down, forward positive, is a turn of -t about x
    const t1 = -(u - (front ? A0.sh : A0.hp)) - pitch, t2 = -(k - (front ? A0.el : A0.kn)) - pitch - t1; b[up + q].rotation.x += t1 * w; b[lo + q].rotation.x += t2 * w; if (front) b['foot' + q].rotation.x += (-(pitch + t1 + t2) + tip) * w; else { b['hock' + q].rotation.x += (-(pitch + t1 + t2) + tip) * w; b['paw' + q].rotation.x += -tip * w; }
  };
  const all = (b, w, dz = 0, spread = 0) => { for (const [q] of LR) { const s = q === 'L' ? 1 : -1; plant(b, w, q, true, J.wr[2] + dz + s * spread, 0); plant(b, w, q, false, J.pw[2] + dz - s * spread, 0); } };
  const tail = (b, w, up, wag, hz, amp) => { add(b.tail0, up * w, 0, amp * wave(r.time, hz) * wag * w); add(b.tail1, 0, 0, amp * 0.8 * wave(r.time, hz, -0.6) * wag * w); add(b.tail2, 0, 0, amp * 0.8 * wave(r.time, hz, -1.2) * wag * w); };
  const ears = (b, w, up = 0, f = 0) => { const flick = habit(6.3, 0.35, 2) * wave(r.time, 9); add(b.earL, (-0.1 * up + f) * w, 0, (0.1 * flick - 0.1 * up) * w); add(b.earR, (-0.15 * up + f) * w, 0, 0.12 * up * w); add(b.earR2, (0.05 * wave(r.time, 0.9) - 0.5 * up + 1.2 * f) * w); };
  const lids = (b, w, shut) => { const blink = ((r.time * 1000) % 3700) < 130 ? 1 : 0, k = Math.max(shut, blink); for (const [q] of LR) { b['eye' + q].scale.y *= 1 - 0.88 * k * w; b['brow' + q].position.y -= 0.007 * k * w; } };
  const mouth = (b, w, open) => { b.jaw.rotation.x += 0.42 * open * w; };
  /** Eyes on whoever he was told to look at. */
  const watch = (b, w) => { r.gaze ??= { w: 0, x: 0, y: 0 }; const g = r.gaze, e = 1 - Math.exp(-6 * (r.dt || 0.016)); g.w += ((r.lookTarget ? 1 : 0) - g.w) * e; if (r.lookTarget) { r.root.updateWorldMatrix(true, false); const p = r.root.worldToLocal(_p.copy(r.lookTarget)); g.x += (clamp(Math.atan2(p.x, Math.max(0.01, p.z)), -1.2, 1.2) - g.x) * e; g.y += (clamp(Math.atan2(p.y - 0.42, Math.hypot(p.x, p.z)), -0.3, 0.8) - g.y) * e; } add(b.neck, -0.3 * g.y * g.w * w, 0.4 * g.x * g.w * w); add(b.head, -0.6 * g.y * g.w * w, 0.5 * g.x * g.w * w); return g.w; };
  r.lookTarget = null; r.lookAt = (v) => { r.lookTarget = v ? (r.lookTarget || V()).copy(v) : null; }; const step0 = r.update; r.update = function (dt) { this.dt = dt; step0.call(this, dt); }; r.setExpression = () => {}; r.durs.talk = Infinity;

  // standing: four square, busy nose, a tail that is never quite still
  r.clip('idle', (b, t, k, w) => {
    const br = wave(r.time, 0.5), look = watch(b, w), tilt = habit(8.7, 1.9, 3), nose = habit(5.1, 1.3); b.chest.scale.multiplyScalar(1 + 0.012 * br * w); b.hip.position.y += 0.002 * br * w; add(b.hip, 0, 0.03 * ebb(7) * w); add(b.chest, 0, -0.03 * ebb(7) * w); all(b, w);
    add(b.neck, 0.02 * br * w, 0.22 * ebb(6.1) * (1 - look) * w); add(b.head, (-0.05 - 0.1 * nose + 0.02 * nose * wave(r.time, 6)) * w, 0.2 * ebb(4.3, 1) * (1 - look) * w, 0.38 * tilt * w); tail(b, w, 0.05, 0.5 + 0.5 * pos(ebb(9)) + look, 2.6, 0.24); ears(b, w, tilt); lids(b, w, 0); mouth(b, w, 0.12 + 0.05 * br);
  });
  /** A trot: legs move in crossed pairs, feet exactly as fast as the ground. The big boots come up high. */
  const gait = (b, k, w, run) => {
    const rate = (r.cur.speed || 1) / r.durs[run ? 'run' : 'walk'], v = r.pace || (run ? 2.7 : 0.75), duty = run ? 0.3 : 0.56, str = clamp(v / rate * duty, 0.005, run ? 0.23 : 0.15), up = run ? 0.055 : 0.036 * clamp(str / 0.08, 0.35, 1), c = k * PI2, bob = S(c * 2 - 0.9) * (run ? 0.011 : 0.005);
    b.hip.position.y += (bob - (run ? 0.034 : 0.004 + 0.012 * clamp(str / 0.1, 0, 1))) * w; if (run) { add(b.hip, 0.1 * S(c + 0.5) * w); add(b.chest, -0.16 * S(c + 0.2) * w); } else { add(b.hip, 0, 0.05 * S(c) * w, 0.03 * S(c) * w); add(b.chest, 0, -0.07 * S(c) * w); }
    for (const [q, s] of LR) { const p = s > 0 ? 0 : 0.5, off = run ? 0.13 * s : 0, [z1, y1] = tread(k + (run ? 0.02 + off * 0.5 : p), duty), [z2, y2] = tread(k + (run ? 0.52 - off * 0.5 : p + 0.5), duty); plant(b, w, q, true, J.wr[2] + z1 * str, y1 * up * 1.45, y1 * 0.55); plant(b, w, q, false, J.pw[2] + z2 * str, y2 * up, y2 * 0.6); }
    add(b.neck, (run ? 0.2 : 0.06) * w); add(b.head, ((run ? -0.12 : -0.05) + 0.04 * S(c * 2)) * w, 0.04 * S(c) * w); tail(b, w, run ? -0.5 : 0, 1, run ? 3 : 4, run ? 0.12 : 0.2); ears(b, w, 0, run ? -0.42 + 0.18 * S(c * 2) : 0.06 * S(c * 2)); lids(b, w, 0); mouth(b, w, run ? 0.75 : 0.35);
  };
  r.clip('walk', (b, t, k, w) => { watch(b, w); gait(b, k, w, false); }); r.clip('run', (b, t, k, w) => gait(b, k, w, true));
  const bark = (b, k, w, n = 2) => { const p = (k * n) % 1, a = bump(p, 0.04, 0.2, 0.6); add(b.neck, -0.12 * a * w); add(b.head, -0.3 * a * w); mouth(b, w, a); b.hip.position.y += 0.012 * a * w; add(b.chest, -0.06 * a * w); return a; };
  r.clip('bark', (b, t, k, w) => { bark(b, k, w); all(b, w, 0, 0.004); tail(b, w, 0.1, 1, 4, 0.26); ears(b, w, 0.6); lids(b, w, 0); });
  // to people he talks: a couple of remarks, then he waits to see what you will do about it
  r.clip('talk', (b, t, k, w) => { const c = t % 2.6, on = c < 0.9; watch(b, w); if (on) bark(b, c / 0.9, w); else add(b.head, 0, 0, 0.3 * sm(0.9, 1.2, c) * (1 - sm(2.3, 2.6, c)) * (Math.floor(t / 2.6) % 2 ? 1 : -1) * w); all(b, w); tail(b, w, 0.1, 1, 3.6, 0.3); ears(b, w, on ? 0.3 : 0.8); lids(b, w, 0); mouth(b, w, on ? 0 : 0.2); });
  // glad: front end down, back end up, wagging from the shoulders; then two hops
  r.clip('happy', (b, t, k, w) => {
    const bow = bump(k, 0, 0.16, 0.42), hop = k > 0.4 ? Math.abs(S((k - 0.4) / 0.6 * Math.PI * 2)) : 0, wig = wave(t, 3.4), lift = 0.075 * hop; b.hip.position.y += (0.02 * bow + lift) * w; add(b.hip, 0.3 * bow * w - 0.12 * hop * w, 0.13 * wig * w); add(b.chest, 0.05 * bow * w - 0.12 * hop * w, -0.16 * wig * w); add(b.neck, -0.5 * bow * w, -0.05 * wig * w); add(b.head, (-0.2 * bow - 0.2 * hop) * w, 0, 0.1 * wig * w);
    for (const [q, s] of LR) { plant(b, w, q, true, J.wr[2] + 0.06 * bow + 0.02 * hop, hop * (0.095 + 0.012 * s), 0.3 * hop); plant(b, w, q, false, J.pw[2] - 0.01 * hop, hop * 0.055, 0.5 * hop); } tail(b, w, 0.15, 1, 5, 0.45); ears(b, w, bow, -0.2 * hop); lids(b, w, 0); mouth(b, w, 0.9); b.eyeL.scale.y *= 1 - 0.5 * hop * w; b.eyeR.scale.y *= 1 - 0.5 * hop * w;
  });
  // lying down, chin on the boots, one ear still on duty
  const lie = (b, t, w, u) => { const br = wave(t, 0.24) * u; b.hip.position.y -= 0.152 * u * w; b.hip.position.z -= 0.012 * u * w; add(b.hip, -0.07 * u * w, 0.12 * u * w, 0.06 * u * w); add(b.chest, 0.06 * u * w, 0.16 * u * w); b.chest.scale.y *= 1 + 0.03 * br * w; for (const [q, s] of LR) { plant(b, w, q, true, J.wr[2] + (0.15 + 0.012 * s) * u, 0, 0); plant(b, w, q, false, J.pw[2] + (0.11 + 0.015 * s) * u, 0, -1.25 * u); } add(b.neck, 0.92 * u * w, 0.1 * u * w); add(b.head, -0.72 * u * w, 0.06 * u * w, 0.12 * u * w); };
  r.clip('sleep', (b, t, k, w) => { lie(b, t, w, 1); add(b.tail0, -1.25 * w, 0.5 * w); add(b.tail1, -0.3 * w, 0, 0.35 * w); add(b.tail2, -0.2 * w, 0, 0.3 * w); lids(b, w, 1); const tw = habit(7.5, 0.5, 1) * wave(t, 8); add(b.earL, 0, 0, 0.18 * tw * w); add(b.earR2, 0.35 * w); add(b.footL, 0.12 * tw * w); mouth(b, w, 0.04); });
  r.clip('sit', (b, t, k, w) => { const look = watch(b, w), tilt = habit(6.7, 1.8, 1); b.hip.position.y -= 0.112 * w; b.hip.position.z -= 0.018 * w; add(b.hip, -0.62 * w); add(b.chest, 0.12 * w); for (const [q] of LR) { plant(b, w, q, true, J.wr[2] - 0.045, 0); plant(b, w, q, false, J.pw[2] + 0.1, 0, -1.05); } add(b.neck, 0.36 * w, 0.2 * ebb(5) * (1 - look) * w); add(b.head, 0.08 * w, 0.2 * ebb(3.9) * (1 - look) * w, 0.36 * tilt * w); add(b.tail0, -0.9 * w, 0, 0.35 * wave(r.time, 2.4) * w); add(b.tail1, -0.2 * w); ears(b, w, tilt); lids(b, w, 0); mouth(b, w, 0.2); });
  r.clip('sniff', (b, t, k, w) => { const u = bump(k, 0, 0.3, 1) > 0 ? ramp01(k, 0, 0.18) * (1 - ramp01(k, 0.84, 1)) : 0; add(b.hip, 0.1 * u * w); add(b.chest, 0.14 * u * w); all(b, w); add(b.neck, 1.05 * u * w, 0.35 * wave(t, 0.7) * u * w); add(b.head, (-0.35 + 0.05 * wave(t, 6)) * u * w); tail(b, w, 0.1, 1, 3, 0.25); ears(b, w, 0, 0.2 * u); lids(b, w, 0.3 * u); });
  // the boots are not for show
  r.clip('dig', (b, t, k, w) => { const u = ramp01(k, 0, 0.12) * (1 - ramp01(k, 0.88, 1)), c = t * PI2 * 3.4; add(b.hip, 0.2 * u * w); b.hip.position.y += 0.012 * u * w; add(b.chest, 0.12 * u * w, 0.05 * S(c) * u * w); for (const [q, s] of LR) { const p = c + (s > 0 ? 0 : Math.PI); plant(b, w, q, true, J.wr[2] + (0.03 + 0.045 * S(p)) * u, 0.035 * pos(C(p)) * u, 0.4 * pos(C(p)) * u); plant(b, w, q, false, J.pw[2] - 0.025 * u - 0.01 * s * u, 0); } add(b.neck, 0.5 * u * w); add(b.head, 0.1 * u * w, 0.12 * wave(t, 1.7) * u * w); tail(b, w, 0.1, 1, 5, 0.35); ears(b, w, 0, 0.1 * S(c)); lids(b, w, 0.35 * u); mouth(b, w, 0.4); });
  // what a creature would do in a fight, he does his own way
  for (const n of ['attack', 'energy']) r.clip(n, r.anims.bark); r.clip('appear', (b, t, k, w) => { const h = S(Math.PI * Math.min(1, k * 1.25)) * (k < 0.8 ? 1 : 0); b.hip.position.y += 0.12 * h * w; for (const [q] of LR) { plant(b, w, q, true, J.wr[2] + 0.02 * h, 0.12 * h, 0.3 * h); plant(b, w, q, false, J.pw[2] - 0.02 * h, 0.1 * h, 0.4 * h); } tail(b, w, 0.1, 1, 5, 0.3); lids(b, w, 0); });
  r.clip('hurt', (b, t, k, w) => { const u = bump(k, 0, 0.25, 1); b.hip.position.z -= 0.03 * u * w; b.hip.position.y -= 0.02 * u * w; add(b.chest, 0.1 * u * w); all(b, w); add(b.neck, 0.3 * u * w); add(b.head, 0.1 * u * w, 0.3 * u * w); add(b.tail0, -0.9 * u * w); lids(b, w, u); ears(b, w, 0, -0.4 * u); }); r.clip('faint', (b, t, k, w) => { lie(b, t, w, ramp01(k, 0, 0.7)); add(b.tail0, -1.1 * ramp01(k, 0.1, 0.8) * w); lids(b, w, ramp01(k, 0.4, 0.9)); });
}
