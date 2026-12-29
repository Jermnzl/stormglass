// Clingle: a burr that has decided it likes you. Two enormous eyes, far too many small hooks, and two arms that are nothing but one long hook each. It gets about by
// letting go and grabbing on again; in a hurry it simply rolls. A button, a bit of red wool and a luggage label have already come along. Also the home of `acting`, `hooks` and `leaf`.
import * as THREE from 'three';
import { Rig, wave, bump, ramp01 } from './rig.js';
import { Sculpt, blob, tube, sheet, facing, patch, stroke, eye, lidLines, faceBones, faces, mirror, settle, fade, stride, stand, touch, solid, at } from './sulkie.js';
import { arms, pace } from './gait.js';

export const BURR = { deep: 0x463c1e, mid: 0x76883a, light: 0xb4c456, tip: 0xf4e2a4, barb: 0xb5452f, leaf: 0x5f8a3c, bloom: 0xc23c92, bloom2: 0xf59ad0, wine: 0x5a1c4c, ink: 0x1c1a20, gum: 0x6b1f3a, tooth: 0xfffaf0, cheek: 0xf0877a, red: 0xd8433c, blue: 0x3f8fd0, paper: 0xf6e7c4, wood: 0xa8703c };
const C = BURR, TAU = Math.PI * 2, V = (x, y, z) => new THREE.Vector3(x, y, z), clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;

/** What every clip of an omen with a face wants to say: both sides at once, lids, brows, and wishes (name -> strength) that come and go softly. Call soft(dt) once in a tick. */
export function acting(rig, wishes) {
  const ask = { ...wishes }, now = { ...wishes }, each = (fn) => { fn(1, 'L'); fn(-1, 'R'); };
  return { now, each, more: (k, x) => { ask[k] = Math.max(ask[k], x); }, soft: (dt, fast = 10) => { const e = Math.min(1, dt * fast); for (const k in ask) { now[k] += (ask[k] - now[k]) * e; ask[k] = 0; } },
    lids: (b, a) => each((q, L) => { b['eye' + L].scale.y -= a; }), brows: (b, y, z = 0) => each((q, L) => { b['brow' + L].position.y += y; b['brow' + L].rotation.z += q * z; }) };
}
/** Hooks all over a blob: every one a thorn that bends over at the end. skip(dir) leaves room for a face; len, r in metres. */
export function hooks(g, N, len, r, bone, { skip = () => false, color, sides = 4, seg = 4 } = {}) {
  const out = []; for (let i = 0; i < N; i++) {
    const y = 1 - 2 * (i + 0.5) / N, a = i * 2.39996, q = Math.sqrt(1 - y * y), d = V(Math.sin(a) * q, y, Math.cos(a) * q); if (skip(d)) continue; const l = len * (0.85 + 0.3 * ((i * 7) % 5) / 4), p = g.surf(d, -len * 0.3), t = V(-d.z * (i % 2 ? 1 : -1), -0.5, d.x * (i % 2 ? 1 : -1)); t.addScaledVector(d, -t.dot(d)).normalize();
    out.push({ geo: tube([p, p.clone().addScaledVector(d, l), p.clone().addScaledVector(d, l * 1.38).addScaledVector(t, l * 0.2), p.clone().addScaledVector(d, l * 1.3).addScaledVector(t, l * 0.62)], [r, r * 0.55, r * 0.4, r * 0.05], { seg, sides, round: false }), color: color || fade((X, Y, Z) => V(X, Y, Z).sub(p).dot(d) / l, [[0.2, 0x7a6a34], [0.7, 0xc9b45e], [1.15, C.tip], [1.4, C.barb]]), bone, smooth: true });
  } return out;
}
/** One leaf from p, len along d, its upper side towards n. tooth: how jagged; curl: how far the tip hangs; fold: how deep it creases along the middle. */
export function leaf(p, d, n, len, wid, { tooth = 0, curl = 0.25, fold = 0.25, nu = 6, nv = 4, thick = 0.02 } = {}) {
  p = V(...p); d = V(...d).normalize(); n = V(...n); n.addScaledVector(d, -n.dot(d)).normalize(); const x = V(0, 0, 0).crossVectors(n, d);
  return sheet((u, v) => { const w = wid * Math.sin(Math.PI * (0.04 + 0.94 * u ** 0.8)) * (1 + tooth * (Math.round(u * nu) % 2 ? 1 : -1) * Math.abs(v)); return p.clone().addScaledVector(d, len * (u - 0.1 * curl * u * u)).addScaledVector(x, v * w).addScaledVector(n, len * curl * (0.6 * u - 1.2 * u * u) + fold * w * Math.abs(v)); }, thick * wid, nu, nv);
}

export function build({ quality = 'med' } = {}) {
  const rig = new Rig({ id: 'clingle', height: 0.5, radius: 0.26, durs: { idle: 7, walk: 0.9, run: 0.56, attack: 1.15, energy: 1.6, hurt: 0.6, faint: 2, happy: 1.7, appear: 1.7, sleep: 4 } }), s = new Sculpt(rig, quality), hi = quality !== 'low', n = (x) => (hi ? x : Math.max(4, Math.round(x * 0.7))), S = { smooth: true };
  s.joint('ball', 'body', [0, 0.215, 0]).joint('bris', 'ball', [0, 0.215, 0]).joint('tuft1', 'ball', [0.01, 0.34, -0.03]).joint('tuft2', 'tuft1', [0.02, 0.4, -0.045]).joint('tag', 'ball', [-0.125, 0.28, 0.03]).joint('wool', 'ball', [0.1, 0.31, -0.06]).joint('ah', 'ball', [0, 0.158, 0.14]).joint('mm', 'ball', [0, 0.158, 0.14]);
  s.pair('armL1', 'ball', [0.118, 0.17, 0.045]).pair('armL2', 'armL1', [0.208, 0.125, 0.06]).pair('handL', 'armL2', [0.2, 0.14, 0.16]).pair('footL', 'body', [0.055, 0.02, 0.01]);
  const G = blob([0, 0.215, 0], [0.142, 0.138, 0.136], { w: n(18), h: n(12) }), eL = facing(G, 0.44, 0.13), eR = facing(G, -0.44, 0.13), F = facing(G, 0, -0.4); faceBones(s, 'ball', eL, eR, 0.44, [0, 0.082, 0.012]);

  const body = s.skin(() => {
    const P = [], add = (geo, color, bone, o) => P.push({ geo, color, bone, ...o });
    add(G, fade((x, y, z) => z + 0.25 * (y - 0.2), [[-0.1, C.deep], [0.04, C.deep], [0.1, C.mid], [0.135, C.light]]), 'ball', S);
    P.push(...hooks(G, n(86), 0.052, 0.0165, 'bris', { skip: (d) => (d.z > 0.42 && d.y > -0.72 && d.y < 0.72) || d.y > 0.9 || d.y < -0.84 }));
    // the two eyes take up everything there is
    for (const [q, f, L] of [[1, eL, 'L'], [-1, eR, 'R']]) { P.push(...eye(f, 'eye' + L, { rx: 0.0585, ry: 0.068, white: 0xffffff, iris: C.bloom, low: 0xffb3dc, ring: C.wine, pupil: C.ink, ps: 0.52, is: 0.8, ix: -0.08 * q, rim: 0.0045, dome: 0.016, glint: 1.2 }), ...lidLines(f, q, 0.052, 0.05, { color: C.ink, w: 0.013 }), { geo: stroke(f, [[-0.03 * q, 0.078], [0, 0.088], [0.034 * q, 0.08]], [0.004, 0.014, 0.004], { lift: 0.012, seg: 6 }), color: C.deep, bone: 'brow' + L, ink: false }); add(patch(facing(G, 0.82 * q, -0.36), 0.02, 0.012, { lift: 0.003, seg: 12 }), C.cheek, 'ball', { ink: false }); }
    add(stroke(F, [[-0.03, 0.012], [-0.015, 0.001], [0.002, -0.002], [0.018, 0.002], [0.033, 0.015]], [0.003, 0.007, 0.007, 0.007, 0.003], { lift: 0.003, seg: 10 }), C.ink, 'mm', { ink: false }); add(patch(F, 0.032, 0.024, { y: 0.002, lift: 0.003, seg: 16, shape: (t) => [Math.cos(t), Math.sin(t) * (Math.sin(t) > 0 ? 0.35 : 1)] }), C.gum, 'ah', { ink: false }); add(patch(F, 0.017, 0.01, { y: -0.011, lift: 0.0045, seg: 10 }), 0xf07f8c, 'ah', { ink: false });
    add(patch(F, 0.0085, 0.013, { x: 0.017, y: -0.004, lift: 0.006, seg: 3, roll: Math.PI / 6 - Math.PI / 2 }), C.tooth, 'ball', { ink: false }); // one tooth. It is very proud of it
    // the flower it was before all this
    add(blob([0.008, 0.352, -0.032], [0.05, 0.04, 0.05], { w: 10, h: 7, f: (p, d) => p.multiplyScalar(1 + 0.12 * Math.cos(Math.atan2(d.x, d.z) * 7) * (1 - d.y * d.y)) }), fade((x, y) => y, [[0.33, 0x3d5a2a], [0.37, 0x9dbb52]]), 'tuft1', S);
    for (let i = 0; i < 17; i++) { const a = i * 2.39996, r = 0.034 * Math.sqrt((i + 0.5) / 17), x = 0.01 + Math.sin(a) * r, z = -0.034 + Math.cos(a) * r, l = 0.098 - 0.6 * r; P.push({ geo: tube([[x, 0.368, z], [x + Math.sin(a) * r * 0.9, 0.368 + l * 0.6, z + Math.cos(a) * r * 0.9 - 0.006], [x + Math.sin(a) * r * 2.6, 0.368 + l, z + Math.cos(a) * r * 2.6 - 0.014]], [0.008, 0.013, 0.003], { seg: 3, sides: 4 }), color: fade((X, y) => y, [[0.38, C.wine], [0.41, C.bloom], [0.455, C.bloom2]]), chain: ['tuft1', 'tuft2'], ...S }); }
    // arms: one long hook each, and three more for fingers. Feet: hardly
    P.push(...mirror([
      { geo: tube([[0.105, 0.175, 0.04], [0.165, 0.128, 0.048], [0.208, 0.125, 0.06], [0.222, 0.128, 0.105], [0.2, 0.14, 0.158]], [0.024, 0.019, 0.017, 0.016, 0.018], { seg: n(9), sides: 6 }), color: fade((x) => x, [[0.12, C.deep], [0.2, C.mid], [0.225, C.light]]), chain: ['armL1', 'armL2', 'handL'], ...S },
      ...[[0.165, 0.13, 0.05, 0.02, 0.03], [0.216, 0.128, 0.08, 0.034, 0.01], [0.219, 0.13, 0.12, 0.028, 0.024]].map(([x, y, z, o, u]) => ({ geo: tube([[x, y, z], [x + o * 0.7, y + u * 0.8, z - 0.004], [x + o, y + u, z - 0.018]], [0.009, 0.006, 0.0008], { seg: 3, sides: 4, round: false }), color: C.tip, chain: ['armL1', 'armL2', 'handL'], ...S })),
      { geo: blob([0.196, 0.142, 0.168], [0.024, 0.02, 0.024], { w: 8, h: 6 }), color: C.light, bone: 'handL', ...S },
      ...[-1, 0, 1].map((o) => ({ geo: tube([[0.196 + o * 0.012, 0.143 + (o ? 0 : 0.008), 0.176], [0.194 + o * 0.03, 0.15 + (o ? -0.004 : 0.016), 0.208], [0.186 + o * 0.036, 0.14 + (o ? -0.004 : 0.014), 0.23], [0.178 + o * 0.03, 0.118 + (o ? 0 : 0.012), 0.226]], [0.0105, 0.009, 0.007, 0.001], { seg: 5, sides: 5 }), color: fade((x, y, z) => z - (y < 0.13 ? -0.03 : 0), [[0.17, C.light], [0.21, C.tip], [0.24, C.barb]]), bone: 'handL', ...S })),
      { geo: blob([0.056, 0.03, 0.012], [0.03, 0.03, 0.036], { w: 9, h: 6, f: (p) => { p.y = Math.max(p.y, -0.028); } }), color: fade((x, y) => y, [[0, C.deep], [0.05, C.mid]]), bone: 'footL', ...S }, ...[-1, 1].map((o) => ({ geo: tube([[0.056 + o * 0.013, 0.022, 0.035], [0.057 + o * 0.018, 0.026, 0.062], [0.057 + o * 0.02, 0.006, 0.072]], [0.011, 0.009, 0.0012], { seg: 3, sides: 4, round: false }), color: C.tip, bone: 'footL', ...S })),
    ]));
    // what has come along so far
    { const L = (x, y, z = 0) => V(-0.155, 0.235, 0.045).add(V(x, y, z).applyEuler(new THREE.Euler(0.1, -1.05, 0.25))); const g = sheet((u, v) => { const y = lerp(-0.045, 0.043, u), w = 0.03 * (1 - 0.53 * clamp((y - 0.025) / 0.018)); return L(v * w, y, 0.004 * Math.sin(u * 5 + v)); }, 0.0035, 5, 2); add(g, C.paper, 'tag', { smooth: false }); for (const y of [-0.005, -0.02]) add(stroke((a, b, l) => L(a, b, 0.007 + l), [[-0.018, y], [0, y + 0.002], [0.016 - (y < -0.01 ? 0.01 : 0), y]], 0.004, { seg: 4 }), 0x4a5a8c, 'tag', { ink: false }); add(patch((a, b, l) => L(a, b, 0.007 + l), 0.007, 0.007, { y: 0.028, seg: 9 }), C.red, 'tag', { ink: false }); add(tube([L(0, 0.028, 0.006), L(0.006, 0.062, 0.012), [-0.115, 0.29, 0.03]], 0.0038, { seg: 4, sides: 4 }), C.red, 'tag', { ink: false }) }
    { const B = facing(G, 1.75, 0.35), M = B(0, 0, 0.04); const f = (a, b, l) => B(a, b, 0.052 + l); add(solid(new THREE.CylinderGeometry(0.03, 0.03, 0.01, 12)), C.blue, 'bris', { matrix: new THREE.Matrix4().makeTranslation(...M).multiply(at([0, 0, 0], [0, 1.75, 0]).multiply(at([0, 0, 0], [Math.PI / 2 - 0.35, 0, 0]))), flat: true }); for (const [x, y] of [[-0.008, 0], [0.008, 0]]) add(patch(f, 0.005, 0.005, { x, y, seg: 8 }), C.ink, 'bris', { ink: false }); }
    P.push({ geo: tube([[0.04, 0.34, 0.03], [0.085, 0.335, -0.03], [0.1, 0.3, -0.1], [0.075, 0.25, -0.16], [0.09, 0.19, -0.19], [0.06, 0.14, -0.2]], 0.0075, { seg: n(16), sides: 5 }), color: (x, y, z, i) => (Math.floor(i / 10) % 3 ? C.red : 0xf27a5a), bone: 'wool' });
    return P;
  }, { ink: 2.1, inkColor: C.ink });
  rig.anchor('mouth', 'ball', 0, -0.05, 0.15); rig.anchor('chest', 'ball', 0, 0, 0.12); rig.anchor('head', 'ball', 0, 0.23, 0); rig.anchor('feet', 'body');

  const { now, each, more, soft, lids, brows } = acting(rig, { ah: 0, bris: 0, tuck: 0 });
  const hand = (b, L, x, y, z, rx = 0, ry = 0, rz = 0) => { const q = L === 'L' ? 1 : -1, h = b['hand' + L].rotation; rig.hand('hand' + L, x, y, z); h.x += rx; h.y += q * ry; h.z += q * rz; }, both = (b, ...a) => each((q, L) => hand(b, L, ...a)), foot = (b, L, x, y, z, rx = 0) => { const f = b['foot' + L]; f.position.x += (L === 'L' ? 1 : -1) * x; f.position.y += y; f.position.z += z; f.rotation.x += rx; };
  const squash = (b, a) => { b.ball.scale.y -= a; b.ball.scale.x += a * 0.5; b.ball.scale.z += a * 0.5; }, tuft = (b, x, z = 0) => { b.tuft1.rotation.x += x * 0.5; b.tuft2.rotation.x += x; b.tuft1.rotation.z += z * 0.5; b.tuft2.rotation.z += z; }, spin = (b, x) => { b.ball.rotation.x += x; };
  const HUG = [-0.11, 0.0, 0.045];
  rig.clip('idle', (b, t, k, w) => { // looks up at you. Holds out both arms. You have not said no
    const br = Math.sin(t * TAU / 1.75), up = ramp01(k, 0.12, 0.2) * (1 - ramp01(k, 0.44, 0.52)), wig = up * Math.sin(t * 11), c = bump(k, 0.56, 0.62, 0.72), sc = ramp01(k, 0.76, 0.8) * (1 - ramp01(k, 0.92, 0.96)), sh = sc * Math.sin(t * 24);
    squash(b, w * (0.02 * br - 0.04 * up)); b.ball.rotation.x += w * (-0.16 * up + 0.03 * br); b.ball.rotation.z += w * (0.2 * c + 0.05 * wig - 0.12 * sc); b.ball.rotation.y += w * (0.12 * Math.sin(k * TAU)); tuft(b, w * (0.06 * br - 0.12 * up), w * (0.14 * wig - 0.25 * c));
    each((q, L) => hand(b, L, w * (0.0 - 0.04 * up), w * (0.004 * br + 0.13 * up + 0.012 * wig * q), w * 0.03 * up, w * -0.7 * up)); hand(b, 'R', w * -0.06 * sc, w * (0.17 + 0.008 * sh) * sc, w * -0.06 * sc, w * -1.6 * sc); lids(b, w * (-0.06 * up + 0.3 * sc)); brows(b, w * (0.012 * up + 0.004 * br), w * (-0.16 * up)); more('ah', w * 0.8 * up); foot(b, 'L', 0, 0, 0, w * -0.25 * Math.max(0, wig));
  });
  rig.clip('walk', (b, t, k, w) => { // reaches out, hooks on, hauls itself up to its own hand; and the other one
    const p = k * TAU; [['L', 0], ['R', 0.5]].forEach(([L, ph]) => { const [z, y, u] = stride(k + ph, 0.56, 0.17, 0.1); hand(b, L, w * -0.075, w * (-0.092 + y), w * (0.045 + z), w * (u ? -0.5 * Math.sin(Math.PI * u) : 0.5), 0, 0); const [fz, fy, fu] = stride(k + ph + 0.5, 0.56, 0.17, 0.03); foot(b, L, 0, w * fy, w * (fz * 0.7), w * (fu ? 0.5 * Math.sin(Math.PI * fu) : 0)); });
    b.ball.position.y += w * (0.012 + 0.012 * Math.sin(p * 2 - 0.6)); b.ball.rotation.y += w * -0.22 * Math.cos(p); b.ball.rotation.z += w * 0.12 * Math.sin(p); b.ball.rotation.x += w * (0.1 + 0.06 * Math.sin(p * 2)); tuft(b, w * (-0.12 + 0.2 * Math.sin(p * 2 - 1.4)), w * -0.16 * Math.sin(p - 0.7)); brows(b, w * 0.004); more('ah', w * 0.35);
  });
  rig.clip('run', (b, t, k, w) => { // tucks everything in, and rolls
    spin(b, w * k * TAU); more('tuck', w); both(b, w * -0.13, w * 0.045, w * -0.03, w * 0.3, w * 0.9); b.ball.position.y += w * 0.012 * Math.abs(Math.sin(k * TAU * 1.5)); lids(b, w * 0.5); each((q, L) => foot(b, L, w * -0.02, w * 0.17, 0));
  });
  rig.clip('attack', (b, t, k, w) => { // a run-up, arms as wide as they go, and it holds on. And it holds on. All right
    const wind = ramp01(k, 0, 0.16) * (1 - ramp01(k, 0.18, 0.26)), air = bump(k, 0.2, 0.32, 0.42), go = ramp01(k, 0.2, 0.36) * (1 - ramp01(k, 0.76, 0.98)), hug = ramp01(k, 0.34, 0.42) * (1 - ramp01(k, 0.7, 0.8)), r = settle(k, 0.42, 3, 5), sq = hug * Math.sin(t * 26);
    squash(b, w * (0.2 * wind - 0.1 * air + 0.1 * hug + 0.05 * r)); b.body.position.z += w * (-0.05 * wind + 0.24 * go); b.body.position.y += w * 0.13 * air; rig.air += w * Math.min(1, air * 3); b.ball.rotation.x += w * (0.22 * wind - 0.35 * air + 0.24 * hug); b.ball.rotation.z += w * 0.07 * sq;
    both(b, w * (0.05 * wind + 0.02 * air), w * (0.02 * wind + 0.12 * air), w * (-0.12 * wind + 0.0 * air), w * -0.6 * air); both(b, w * -0.135 * hug, w * (0.03 + 0.006 * sq) * hug, w * 0.05 * hug, 0, w * 0.6 * hug); each((q, L) => foot(b, L, 0, w * 0.05 * air, w * 0.05 * air, w * -0.7 * air)); more('ah', w * Math.max(air, 0.5 * wind)); more('bris', w * hug); lids(b, w * 0.98 * hug); rig.joy += w * 2 * hug; brows(b, w * 0.008 * air, w * 0.35 * wind); tuft(b, w * (0.4 * wind - 0.8 * air + 0.5 * r));
  });
  rig.clip('energy', (b, t, k, w) => { // curls up tight, shivers, and every hook it has stands on end
    const g = ramp01(k, 0, 0.28) * (1 - ramp01(k, 0.36, 0.42)), out = ramp01(k, 0.38, 0.44) * (1 - ramp01(k, 0.72, 0.94)), sh = Math.sin(t * 60), r = settle(k, 0.44, 3.4, 5); squash(b, w * (0.16 * g - 0.14 * out + 0.06 * r)); b.ball.rotation.z += w * 0.05 * sh * g; b.ball.rotation.x += w * (0.36 * g - 0.18 * out); both(b, w * HUG[0] * g, w * 0.03 * g, w * HUG[2] * g, 0, w * 0.5 * g); both(b, w * 0.05 * out, w * 0.13 * out, w * -0.05 * out, w * -0.8 * out, w * -0.4 * out); lids(b, w * (0.95 * g - 0.08 * out)); rig.ow += w * 2 * g; brows(b, w * (-0.01 * g + 0.014 * out), w * 0.4 * (g + out)); more('bris', w * (1.9 * out)); more('ah', w * 1.25 * out); tuft(b, w * (0.4 * g - 0.3 * out + 0.4 * r)); b.tuft1.scale.addScalar(w * 0.35 * out); b.ball.position.y += w * 0.03 * out;
  });
  rig.clip('hurt', (b, t, k, w) => { const h = bump(k, 0, 0.18, 1), r = settle(k, 0.05, 3.4, 5); b.body.position.z -= w * 0.06 * h; b.ball.rotation.x -= w * 0.4 * h; b.ball.rotation.z += w * 0.25 * r; squash(b, w * (0.14 * h + 0.1 * r)); both(b, w * -0.06 * h, w * 0.1 * h, w * -0.02 * h, w * -0.8 * h); lids(b, w * bump(k, 0, 0.1, 0.8)); rig.ow += w * 2 * bump(k, 0, 0.1, 0.8); brows(b, w * 0.006 * h, w * -0.45 * h); tuft(b, w * (0.7 * h + 0.5 * r)); more('ah', w * 0.7 * h); foot(b, 'L', 0, w * 0.03 * h, w * 0.03 * h, w * -0.4 * h); });
  rig.clip('faint', (b, t, k, w) => { // lets go. First one hand, then the other. Rolls over backwards
    const sw = Math.sin(k * 17) * bump(k, 0, 0.14, 0.42), d = clamp((k - 0.3) / 0.22) ** 2, r = settle(k, 0.52, 3, 6); hand(b, 'L', w * 0.02 * ramp01(k, 0, 0.12), w * (0.12 * bump(k, 0, 0.12, 0.3)), 0, w * -0.6 * bump(k, 0, 0.12, 0.3)); spin(b, w * (-0.62 * d - 0.09 * r)); b.ball.rotation.z += w * (0.3 * sw + 0.62 * d); b.ball.position.z -= w * 0.12 * d; both(b, w * 0.045 * d, w * -0.0 * d, w * -0.13 * d, w * -0.4 * d); each((q, L) => foot(b, L, w * 0.02 * d, w * 0.13 * d, w * 0.03 * d, w * (-1.3 * d - 0.1 * r))); lids(b, w * (0.3 * ramp01(k, 0, 0.2) + ramp01(k, 0.36, 0.5))); brows(b, 0, w * -0.4 * ramp01(k, 0, 0.3)); tuft(b, w * (0.5 * sw + 0.2 * d + 0.3 * r)); more('ah', w * 0.4 * d); squash(b, w * 0.06 * r); });
  rig.clip('happy', (b, t, k, w) => { // up! Up! And gives itself a hug, to be going on with
    const e = ramp01(k, 0, 0.08) * (1 - ramp01(k, 0.92, 1)), a = 1 - ramp01(k, 0.5, 0.58), p = k * TAU * 5, h = Math.max(0, Math.sin(p)) * a * e, dn = Math.max(0, -Math.sin(p)) * a * e, hug = (1 - a) * e; b.body.position.y += w * 0.1 * h; rig.air += w * Math.min(1, h * 4); squash(b, w * (0.12 * dn - 0.1 * h)); both(b, w * (0.01 * a * e - 0.13 * hug), w * (0.16 * a * e + 0.02 * h), w * (0.0 - 0.01 * hug), w * (-0.9 * a * e), w * 0.7 * hug); b.ball.rotation.z += w * 0.22 * hug * Math.sin(t * 7); b.ball.rotation.y += w * 0.3 * a * e * Math.sin(p / 2); b.ball.rotation.x -= w * 0.12 * a * e; each((q, L) => foot(b, L, w * 0.01 * h, w * -0.0, w * 0.02 * h, w * 0.5 * h)); lids(b, w * 0.98 * e); rig.joy += w * 2 * e; brows(b, w * 0.012 * e); more('ah', w * 1.15 * a * e); tuft(b, w * (0.5 * Math.sin(p - 1.2) * a), w * -0.3 * hug * Math.sin(t * 7 - 0.8)); });
  rig.clip('appear', (b, t, k) => { // comes rolling in, stops, sways; and then it sees you
    const roll = clamp(k / 0.42), u = 1 - (1 - roll) ** 2, r = settle(k, 0.42, 2.2, 5), see = ramp01(k, 0.62, 0.7), dz = 0.9 * (1 - u); b.body.position.z -= dz; spin(b, -dz / 0.2 + 0.4 * r); more('tuck', 1 - ramp01(k, 0.36, 0.44)); const f = 1 - ramp01(k, 0.38, 0.46); both(b, -0.13 * f, 0.045 * f, -0.03 * f, 0.3 * f, 0.9 * f); each((q, L) => foot(b, L, -0.02 * f, 0.17 * f, 0)); lids(b, 0.98 * (1 - ramp01(k, 0.5, 0.56)) - 0.1 * see * (1 - ramp01(k, 0.84, 1))); brows(b, 0.014 * see * (1 - ramp01(k, 0.86, 1))); const up = see * (1 - ramp01(k, 0.86, 1)); both(b, -0.04 * up, 0.13 * up, 0.03 * up, -0.7 * up); squash(b, -0.06 * up); more('ah', up); tuft(b, 0.5 * r, 0.2 * Math.sin(t * 11) * up); });
  rig.clip('sleep', (b, t, k, w) => { const br = Math.sin(k * TAU); squash(b, w * (0.05 + 0.03 * br)); spin(b, w * (0.26 + 0.02 * br)); b.ball.rotation.z += w * 0.16; both(b, w * (HUG[0] - 0.01), w * -0.02, w * (HUG[2] - 0.01), 0, w * 0.6); lids(b, w); brows(b, w * -0.006, w * -0.1); tuft(b, w * (0.3 + 0.06 * br), w * -0.2); });

  stand(s, touch(body, ['ball', 'bris', 'footL', 'footR'], 26, true)); arms(s, [{ up: 'armL1', low: 'armL2', hand: 'handL' }]); faces(rig, { every: 3.6 });
  rig.tick((t, dt) => {
    soft(dt, 14); const B = rig.bones, o = now.ah; B.ah.scale.setScalar(o > 0.12 ? 0.55 + 0.45 * o : 0.001); B.mm.scale.setScalar(o > 0.12 ? 0.001 : 1); B.bris.scale.setScalar(1 + 0.07 * now.bris - 0.06 * now.tuck + 0.006 * wave(t, 0.57)); B.tuft1.scale.addScalar(-0.5 * now.tuck); each((q, L) => { B['foot' + L].scale.setScalar(Math.max(0.001, 1 - now.tuck)); });
    B.tuft2.rotation.z += 0.05 * wave(t, 0.4); B.tag.rotation.y += 0.12 * wave(t, 0.7) - 0.4 * now.tuck; B.tag.rotation.z += 0.08 * wave(t, 0.53, 1);
  });
  pace(rig, { walk: 0.17 / 0.56 / 0.9, run: TAU * 0.215 / 0.56 }, 2.6);
  return rig;
}
