// Mufflin: something the size of a fox cub that has knitted a scarf out of its own winter coat and gone to live in it. You see a nose, two eyes,
// and one dropped stitch. Also the home of `knit`, the stitches that wrapscallion wears eleven yards of.
import * as THREE from 'three';
import { Rig, wave, bump, ramp01 } from './rig.js';
import { Sculpt, blob, tube, facing, patch, stroke, eye, lidLines, faceBones, faces, mirror, settle, fade, halo, stand, touch, stride, plane, skim } from './sulkie.js';
import { pace } from './gait.js';

const TAU = Math.PI * 2, V = (x, y, z) => new THREE.Vector3(x, y, z), clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
export const WOOL = { ember: 0xe8743a, oat: 0xfbe8c6, plum: 0x7d3050, fur: 0x4b2a3a, dark: 0x2c1826, pale: 0xc98a6a, nose: 0x1e1018, gold: 0xffc24a, glow: 0xffe9a0, ink: 0x1d0f18, needle: 0xd9dfe6 };
/** Plain knitting over at(u 0..1 along, v 0..1 across) -> Vector3. Every other column runs most of a row ahead, so that with purl() the rows lie in the V of a stitch. round: v closes on itself. */
export function knit(at, rows, cols, { round = true } = {}) {
  const pos = [], id = [], w = round ? cols : cols + 1, ends = round ? [at(0, 0, true), at(1, 0, true)] : []; for (let i = 0; i <= rows; i++) for (let j = 0; j < w; j++) at(clamp((i + (j % 2 ? 0.45 : -0.45)) / rows), j / cols).toArray(pos, pos.length); for (const e of ends) e.toArray(pos, pos.length);
  for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) { const a = i * w + j, b = i * w + (j + 1) % w, c = a + w, d = b + w; id.push(a, b, c, b, d, c); }
  const cap = (rows + 1) * w; if (round) for (let j = 0; j < w; j++) { const k = (j + 1) % w; id.push(cap, k, j, cap + 1, rows * w + j, rows * w + k); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(id); g.computeVertexNormals();
  let vol = 0; for (let i = 0; i < id.length; i += 3) { const [A, B, C] = [0, 1, 2].map((q) => V(...pos.slice(id[i + q] * 3, id[i + q] * 3 + 3))); vol += A.dot(B.cross(C)); } if (vol < 0) { for (let i = 0; i < id.length; i += 3) [id[i], id[i + 1]] = [id[i + 1], id[i]]; g.setIndex(id); g.computeVertexNormals(); } return g;
}
/** Paint for knit(): tone(row, column) -> hex; every other row lies in its own shade. */
export const purl = (cols, tone, deep = 0.72) => { const c = new THREE.Color(); return (x, y, z, src) => { const q = src >> 1, row = Math.floor(q / cols); c.set(tone(row, q % cols)); return row % 2 ? c.multiplyScalar(deep) : c; }; };
/** A knitted tube along a curve: wide and flat, ribbed. r(u): half width; flat: thickness as a share of it; up(u): which way its flat side looks. */
export function scarf(pts, r, rows, cols, { flat = 0.5, up = () => V(0, 1, 0), closed = false } = {}) {
  const c = new THREE.CatmullRomCurve3(pts.map((p) => (p.isVector3 ? p : V(...p))), closed, 'centripetal');
  return knit((u, v, end) => { const p = c.getPoint(u); if (end) return p; const t = c.getTangent(u), n = up(u).clone(); n.addScaledVector(t, -n.dot(t)).normalize(); const b = V(0, 0, 0).crossVectors(t, n), a = v * TAU, R = r(u), k = 1 - 0.1 * (Math.round(v * cols) % 2), s = Math.sin(a), q = Math.cos(a); return p.addScaledVector(b, Math.sign(q) * Math.abs(q) ** 0.8 * R * k).addScaledVector(n, Math.sign(s) * Math.abs(s) ** 0.8 * R * flat * k); }, rows, cols);
}
const BAND = [WOOL.ember, WOOL.ember, WOOL.ember, WOOL.oat, WOOL.oat, WOOL.plum, WOOL.oat, WOOL.oat], STRIPE = (r) => BAND[((r >> 1) % 8 + 8) % 8];

export function build({ quality = 'med' } = {}) {
  const rig = new Rig({ id: 'mufflin', height: 0.6, radius: 0.33, durs: { idle: 6, walk: 0.52, run: 0.4, attack: 1, energy: 1.5, hurt: 0.55, faint: 1.7, happy: 1.6, appear: 1.5, sleep: 4.2 } }), s = new Sculpt(rig, quality), hi = quality !== 'low', n = (x) => (hi ? x : Math.max(4, Math.round(x * 0.7))), S = { smooth: true };
  s.joint('core', 'body', [0, 0.1, 0]).joint('coil', 'core', [0, 0.25, 0]).joint('head', 'coil', [0, 0.33, 0.02]).joint('nose', 'head', [0, 0.335, 0.27]).pair('earL', 'head', [0.1, 0.46, -0.005]).joint('loop', 'coil', [0.115, 0.235, 0.24]);
  const TAIL = s.chain('tail', 'core', [[-0.15, 0.12, -0.19], [-0.27, 0.09, -0.2], [-0.35, 0.075, -0.12], [-0.38, 0.07, -0.01]]);
  for (let i = 0; i < 3; i++) s.joint('puff' + i, 'head', [0, 0.36, 0.3]);
  for (const [N, x, z] of [['fore', 0.1, 0.2], ['hind', 0.12, -0.12]]) s.pair(N + 'L', 'body', [x, 0.03, z]);
  // what is inside: a small dark somebody with a long nose
  const headG = blob([0, 0.36, 0.09], [0.135, 0.115, 0.13], { w: n(16), h: n(10), f: (p, d) => { const f = Math.max(0, d.z); const g = f ** 5; p.x *= 1 - 0.62 * g; p.y *= 1 - 0.55 * g; p.y -= 0.03 * f * f; p.z += 0.07 * f ** 6; } }), eL = facing(headG, 0.62, 0.34), eR = facing(headG, -0.62, 0.34); faceBones(s, 'head', eL, eR, 0.62, [0.004, 0.062]);

  const gap = plane([0.115, 0.235, 0.262], -0.1, 0.42, 0);

  const body = s.skin(() => {
    const P = [], add = (geo, color, bone, o) => P.push({ geo, color, bone, ...o }), cols = n(12) & ~1;
    add(blob([0, 0.2, -0.01], [0.2, 0.17, 0.2], { w: 10, h: 7 }), WOOL.dark, 'core', { ink: false });
    add(headG, fade((x, y, z) => z + 0.25 * (0.36 - y), [[0.06, WOOL.dark], [0.16, WOOL.fur], [0.24, WOOL.pale], [0.29, WOOL.oat]]), 'head', S);
    // two turns and a bit, from the floor up, and the end tucked in under the chin
    const turns = 2.35, pts = Array.from({ length: 30 }, (_, i) => { const u = i / 29, a = 2.5 + u * turns * TAU, r = lerp(0.225, 0.165, u ** 1.5) - 0.08 * clamp((u - 0.9) / 0.1); return V(Math.sin(a) * r, lerp(0.1, 0.285, u) + 0.02 * Math.cos(a) * u - 0.05 * u * Math.max(0, Math.cos(a)), Math.cos(a) * r + 0.012); });
    P.push({ geo: scarf(pts, (u) => 0.098 * (0.82 + 0.18 * Math.sin(Math.PI * clamp(u * 1.1 + 0.04))), n(78), cols, { flat: 0.78 }), color: purl(cols, STRIPE), chain: ['core', 'coil'] });
    // a hood, with room in it for two ears
    const H0 = V(0, 0.35, 0.035), hood = knit((u, v, end) => {
      const a = v * TAU, th = lerp(0.02, 2.05, u), d = V(Math.sin(a) * Math.sin(th), Math.cos(th), Math.cos(a) * Math.sin(th)); if (end) return u ? V(0, 0.33, 0.02) : V(0, 0.51, 0.0); const p = V(d.x * 0.178, d.y * 0.166, d.z * 0.172), rib = 1 - 0.035 * (Math.round(v * cols * 1.5) % 2);
      const ear = Math.exp(-((Math.abs(d.x) - 0.62) ** 2 + (d.y - 0.78) ** 2 * 1.2 + (d.z + 0.06) ** 2 * 1.5) / 0.055); p.multiplyScalar(rib); p.x += Math.sign(d.x) * 0.034 * ear; p.y += 0.115 * ear; p.z -= 0.012 * ear;
      const open = clamp((d.z - 0.3) / 0.5) * clamp((0.62 - d.y) / 0.5); p.z -= 0.13 * open; p.y += 0.055 * open; return p.add(H0); }, n(17), n(24) & ~1);
    P.push({ geo: hood, color: purl(n(24) & ~1, (r) => STRIPE(r + 5)), bone: 'head' });
    { const c = Array.from({ length: 11 }, (_, i) => { const a = i / 10 * TAU; return [Math.sin(a) * 0.138, 0.372 + Math.cos(a) * 0.1, 0.16 - 0.02 * Math.cos(a) - 0.09 * Math.sin(a) ** 2]; }); P.push({ geo: scarf(c.slice(0, 10), () => 0.028, n(26), 6, { flat: 0.9, up: (u) => V(Math.sin(u * TAU), Math.cos(u * TAU), 0.2), closed: true }), color: purl(6, () => WOOL.oat), bone: 'head' }); } // its rolled edge
    // face
    for (const [q, f, L] of [[1, eL, 'L'], [-1, eR, 'R']]) {
      P.push(...eye(f, 'eye' + L, { rx: 0.044, ry: 0.052, iris: 0xe08a1c, low: WOOL.glow, pupil: WOOL.ink, ps: 0.5, rim: 0.006, dome: 0.01, glint: 1.1, shape: (t) => { const x = Math.cos(t), y = Math.sin(t) * (Math.sin(t) > 0 ? 0.9 : 1); return [x + 0.4 * q * y, y - 0.4 * q * x]; } }), ...lidLines(f, q, 0.044, 0.044, { color: WOOL.oat, w: 0.014 }));
      add(patch(f, 0.02, 0.01, { x: 0.004 * q, y: 0.066, lift: 0.004, seg: 10, roll: -0.3 * q }), WOOL.pale, 'brow' + L, { ink: false });
    }
    add(blob([0, 0.338, 0.3], [0.021, 0.016, 0.017], { w: 9, h: 6 }), WOOL.nose, 'nose', S); add(patch(plane([0, 0.338, 0.315]), 0.005, 0.0035, { x: -0.006, y: 0.008, seg: 6 }), 0xffffff, 'nose', { ink: false });
    // the end of the scarf is what it has for a tail, fringe and all
    const TP = [[-0.1, 0.14, -0.18], [-0.22, 0.1, -0.23], [-0.33, 0.085, -0.17], [-0.385, 0.07, -0.05], [-0.39, 0.066, 0.05]]; P.push({ geo: scarf(TP, (u) => 0.066 + 0.02 * u, n(24), 10, { flat: 0.36 }), color: purl(10, (r) => STRIPE(r + 2)), chain: TAIL });
    for (let i = 0; i < 7; i++) { const x = -0.39 + (i - 3) * 0.022; add(tube([[x, 0.066, 0.045], [x + 0.004 * (i - 3), 0.05, 0.08], [x + 0.006 * (i - 3), 0.03, 0.105 + 0.008 * (i % 2)]], [0.009, 0.011, 0.008], { seg: 2, sides: 5 }), i % 2 ? WOOL.ember : WOOL.oat, 'tail4', S); }
    // the dropped stitch: a hole, a ladder, and the loop that got away
    add(patch(gap, 0.03, 0.036, { lift: 0.004, seg: 12 }), WOOL.dark, 'coil', { ink: false }); for (const y of [-0.012, 0.012]) add(stroke(gap, [[-0.03, y], [0, y - 0.005], [0.03, y]], 0.006, { lift: 0.007, seg: 5 }), WOOL.oat, 'coil', { ink: false });
    add(tube([[0.1, 0.235, 0.262], [0.09, 0.19, 0.31], [0.115, 0.145, 0.325], [0.148, 0.17, 0.31], [0.128, 0.226, 0.252]], 0.0095, { seg: n(14), sides: 6 }), WOOL.oat, 'loop', S);
    P.push(...mirror([['fore', 0.1, 0.215], ['hind', 0.12, -0.12]].flatMap(([N, x, z]) => [{ geo: blob([x, 0.034, z + 0.02], [0.044, 0.036, 0.062], { w: 9, h: 6, f: (p) => { p.y = Math.max(p.y, -0.033); } }), color: fade((X, y, Z) => Z - z, [[0.02, WOOL.fur], [0.07, WOOL.dark]]), bone: N + 'L', ...S }, ...[-0.02, 0, 0.02].map((o) => ({ geo: tube([[x + o, 0.022, z + 0.07], [x + o * 1.2, 0.012, z + 0.102]], [0.007, 0.001], { seg: 1, sides: 4 }), color: WOOL.needle, bone: N + 'L', ink: false }))])));
    return P;
  }, { ink: 2.2, inkColor: WOOL.ink });
  // warmth: it shows through the stitches when it wants to
  const warm = halo(rig, 'head', 0xff9a3c, 0.7, 0); warm.position.set(0, 0.02, 0.1);
  const steam = s.skin(() => [0, 1, 2].map((i) => ({ geo: blob([0, 0, 0], [0.035, 0.03, 0.035], { w: 7, h: 5 }), color: 0xfff2e0, bone: 'puff' + i })), { ink: 0, unlit: true, transparent: true, opacity: 0.55, depthWrite: false });

  rig.anchor('mouth', 'head', 0, 0, 0.27); rig.anchor('chest', 'coil', 0, 0.02, 0.24); rig.anchor('head', 'head', 0, 0.27, 0); rig.anchor('feet', 'body');
  const each = (fn) => { fn(1, 'L'); fn(-1, 'R'); }, ask = { warm: 0, puff: 0, wide: 0 }, now = { ...ask }, more = (k, x) => { ask[k] = Math.max(ask[k], x); };
  const FEET = ['foreL', 'foreR', 'hindL', 'hindR'], foot = (b, f, x, y, z, rx = 0) => { const o = b[f]; o.position.x += (f.endsWith('L') ? 1 : -1) * x; o.position.y += y; o.position.z += z; o.rotation.x += rx; }, tuck = (b, a) => FEET.forEach((f, i) => foot(b, f, -0.04 * a, 0.05 * a, (i < 2 ? -0.12 : 0.1) * a));
  const squash = (b, k) => { b.core.scale.y -= k; b.core.scale.x += k * 0.55; b.core.scale.z += k * 0.55; }, lids = (b, a) => each((q, L) => { b['eye' + L].scale.y -= a; }), ears = (b, up, out = 0) => each((q, L) => { b['ear' + L].rotation.z += q * out; b['ear' + L].scale.y += up; }), tail = (b, x, y) => TAIL.forEach((m, i) => { b[m].rotation.x += x * (i ? 0.6 : 1); b[m].rotation.y += y * (i ? 0.7 : 1); });
  const inside = (b, a) => { b.head.position.y -= 0.085 * a; b.head.position.z -= 0.075 * a; b.head.rotation.x += 0.25 * a; };
  rig.clip('idle', (b, t, k, w) => { // breathes, sniffs, sinks in up to the eyes because it is really very nice in there, and comes up again to see whether it is spring
    const br = Math.sin(t * TAU / 2), sink = ramp01(k, 0.34, 0.44) * (1 - ramp01(k, 0.62, 0.7)), pop = bump(k, 0.68, 0.74, 0.92), sn = bump(k, 0.08, 0.14, 0.3); squash(b, w * (0.022 * br + 0.06 * sink - 0.07 * pop)); inside(b, w * (sink - 0.35 * pop)); lids(b, w * (0.2 + 0.4 * sink - 0.2 * pop)); b.head.rotation.y += w * (0.24 * Math.sin(t * TAU / 6) * (1 - sink) + 0.3 * pop * Math.sin(t * 3)); b.head.rotation.z += w * 0.1 * sn; b.nose.position.y += w * 0.006 * (sn + 0.3 * pop) * Math.sin(t * 30); tail(b, 0, w * 0.16 * Math.sin(t * TAU / 3)); more('puff', w * 0.7 * sink);
  });
  const go = (a, len, lift, duty, ph) => (b, t, k, w) => { const p = k * TAU; FEET.forEach((f, i) => { const [z, y, u] = stride(k + ph[i], duty, len, lift); foot(b, f, 0, w * y, w * z, w * (u ? 0.8 * Math.sin(Math.PI * u) : 0)); }); b.core.position.y += w * (0.03 + 0.03 * a * Math.abs(Math.sin(p))); squash(b, w * 0.05 * a * Math.cos(p * 2)); b.core.rotation.z += w * 0.07 * Math.sin(p); b.core.rotation.x += w * (0.05 * a + 0.05 * a * Math.sin(p * 2)); b.head.position.y += w * 0.014 * a * Math.sin(p * 2 - 0.9); b.head.rotation.x += w * 0.07 * a * Math.sin(p * 2 - 0.7); tail(b, w * 0.04 * a, w * 0.24 * Math.sin(p)); };
  rig.clip('walk', go(0.8, 0.13, 0.045, 0.56, [0, 0.5, 0.5, 0])); rig.clip('run', go(1.6, 0.24, 0.075, 0.36, [0, 0.1, 0.5, 0.6]));
  rig.clip('attack', (b, t, k, w) => { // winds itself up, spins, and hits with the end that has the fringe on; then has to find its own front again
    const wind = ramp01(k, 0, 0.24) * (1 - ramp01(k, 0.26, 0.34)), sp = ramp01(k, 0.24, 0.6), out = bump(k, 0.26, 0.42, 0.66), r = settle(k, 0.6, 3, 6); b.body.position.z += w * (-0.08 * wind + 0.32 * out); b.body.position.y += w * 0.09 * out; b.core.rotation.y += w * (0.6 * wind + sp * TAU + 0.14 * r); squash(b, w * (0.16 * wind - 0.05 * out + 0.05 * r)); inside(b, w * Math.max(wind, 0.7 * out)); lids(b, w * 0.45 * Math.max(wind, out)); FEET.forEach((f) => foot(b, f, 0.02 * w * out, w * 0.05 * out, 0)); TAIL.forEach((m, i) => { b[m].rotation.y += w * out * -0.42; b[m].rotation.z += w * out * (i ? 0.02 : -0.3); }); b.tail1.position.y += w * 0.08 * out; more('warm', w * out);
  });
  rig.clip('energy', (b, t, k, w) => { // pulls everything tight, glows through its own stitches, and lets the warm out all at once
    const inn = ramp01(k, 0, 0.36) * (1 - ramp01(k, 0.42, 0.5)), out = ramp01(k, 0.42, 0.5) * (1 - ramp01(k, 0.78, 0.98)), sh = Math.sin(t * 44); squash(b, w * (0.18 * inn - 0.16 * out)); inside(b, w * (1.1 * inn - 0.7 * out)); b.core.position.x += w * 0.006 * sh * inn; lids(b, w * (0.8 * inn - 0.1 * out)); ears(b, w * 0.35 * out); b.head.rotation.x -= w * 0.3 * out; b.loop.rotation.x -= w * 0.9 * out; tail(b, w * -0.35 * out, w * 0.15 * sh * inn); more('warm', w * Math.max(0.55 * inn, 1.4 * out)); more('puff', w * 1.4 * out); more('wide', w * out);
  });
  rig.clip('hurt', (b, t, k, w) => { const h = bump(k, 0, 0.18, 1), r = settle(k, 0.05, 3.6, 5); b.body.position.z -= w * 0.1 * h; b.core.rotation.x -= w * 0.24 * h; b.core.rotation.z += w * 0.16 * r; squash(b, w * (0.1 * h + 0.06 * r)); inside(b, w * 0.4 * h); b.head.rotation.z += w * 0.2 * r; tail(b, w * -0.2 * h, w * 0.3 * r); foot(b, 'foreL', 0.02, w * 0.05 * h, w * 0.03 * h, w * -0.4 * h); ears(b, w * -0.25 * h); lids(b, w * bump(k, 0, 0.1, 0.8)); rig.ow += w * 2 * bump(k, 0, 0.1, 0.8); });
  rig.clip('faint', (b, t, k, w) => { // comes a little undone, goes round once, and is a heap of wool with a nose
    const sw = Math.sin(k * 18) * bump(k, 0, 0.14, 0.4), d = ramp01(k, 0.3, 0.62), r = settle(k, 0.6, 3, 7); b.core.rotation.z += w * (0.16 * sw + 0.1 * d); b.core.rotation.y += w * 0.5 * d; squash(b, w * (0.34 * d + 0.06 * r)); b.head.rotation.x += w * 0.3 * d; b.head.rotation.z += w * 0.5 * d; b.head.position.y -= w * 0.05 * d; b.head.position.z += w * 0.03 * d; ears(b, w * -0.4 * d, w * 0.35 * d); FEET.forEach((f, i) => foot(b, f, w * 0.05 * d, 0, w * (i < 2 ? -0.02 : -0.03) * d)); tail(b, 0, w * 0.2 * d); lids(b, w * ramp01(k, 0.34, 0.5)); more('puff', w * bump(k, 0.6, 0.7, 0.9)); });
  rig.clip('happy', (b, t, k, w) => { // kneads the floor, front feet, left right left right, and hums
    const e = ramp01(k, 0, 0.1) * (1 - ramp01(k, 0.88, 1)), p = k * TAU * 4; each((q, L) => foot(b, 'fore' + L, 0, w * e * 0.06 * Math.max(0, Math.sin(p) * q), w * e * 0.04)); b.core.rotation.z += w * e * 0.13 * Math.sin(p); squash(b, w * e * 0.06 * Math.sin(p * 2)); inside(b, w * e * -0.5); b.head.rotation.z -= w * e * 0.2 * Math.sin(p - 0.5); b.head.rotation.x -= w * e * 0.16; ears(b, w * e * 0.15 * Math.abs(Math.sin(p))); tail(b, w * e * -0.12, w * e * 0.55 * Math.sin(p * 1.5)); lids(b, w * 0.97 * e); rig.joy += w * 2 * e; more('warm', w * 0.6 * e); more('puff', w * 0.5 * e);
  });
  rig.clip('appear', (b, t, k) => { const w = 1; // a ball of wool rolls in, stops, and has a nose
    const u = ramp01(k, 0, 0.46), g = 1 - ramp01(k, 0.5, 0.72), r = settle(k, 0.46, 3, 6), up = bump(k, 0.6, 0.72, 0.94); b.body.position.z -= w * 1.1 * (1 - u); b.core.rotation.x -= w * (1 - u) * 1.1 / 0.3; b.core.scale.multiplyScalar(lerp(1, 0.6 + 0.4 * ramp01(k, 0, 0.2), w)); squash(b, w * (0.1 * r - 0.08 * up)); inside(b, w * (1.2 * g - 0.5 * up)); tuck(b, w * g); lids(b, w * g); TAIL.forEach((m) => { b[m].rotation.y += w * g * 0.85; }); ears(b, w * 0.2 * up); more('puff', w * up);
  });
  rig.clip('sleep', (b, t, k, w) => { const br = Math.sin(k * TAU); squash(b, w * (0.1 - 0.05 * br)); inside(b, w * (0.42 - 0.05 * br)); b.head.rotation.z += w * 0.16; b.head.rotation.x += w * 0.12; tuck(b, w); lids(b, w); ears(b, w * -0.2, w * 0.15); TAIL.forEach((m) => { b[m].rotation.y += w * 0.42; }); more('puff', w * 0.8 * bump(k, 0.3, 0.45, 0.7)); more('warm', w * (0.25 + 0.1 * br)); });

  stand(s, touch(body, ['core', 'coil', 'head', 'foreL', 'foreR', 'hindL', 'hindR'], 12, true), true); faces(rig, { every: 4.1 });
  rig.tick((t, dt) => {
    const e = Math.min(1, dt * 10), B = rig.bones; for (const k in ask) { now[k] += (ask[k] - now[k]) * e; ask[k] = 0; } warm.material.opacity = 0.75 * Math.min(1.2, now.warm); warm.scale.setScalar(0.62 + 0.6 * now.wide); B.loop.rotation.x += 0.12 * wave(t, 0.7); B.loop.rotation.z += 0.16 * wave(t, 0.5, 1); TAIL.forEach((m, i) => { B[m].rotation.y += 0.05 * wave(t, 0.35, -i * 0.8); });
    for (let i = 0; i < 3; i++) { const u = (t * 0.55 + i / 3) % 1, b = B['puff' + i]; b.position.x += 0.02 * Math.sin(t * 2 + i * 2) + 0.15 * now.wide * (i - 1) * u; b.position.y += 0.02 + (0.2 + 0.1 * now.wide) * u; b.position.z += 0.09 * u; b.scale.setScalar(Math.max(0.001, Math.min(1.2, now.puff) * Math.sin(Math.PI * u) * (0.6 + 0.8 * u))); } steam.visible = now.puff > 0.03; steam.material.opacity = 0.5;
  });
  skim(s, TAIL, [-0.39, 0.05, 0.1], 0.04);
  pace(rig, { walk: 0.13 / 0.56 / 0.52, run: 0.24 / 0.36 / 0.4 });
  return rig;
}
