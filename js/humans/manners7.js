// The Downwater: how its people carry themselves, and everything that takes more than one. Laid over person.js in the same way as manners.js and its fellows.
//
// Clips everybody has, held until the next one is asked for.
// Two hands, and each also as 'sit...' and 'chair...':
//   pour      a teapot into a cup, every 5 s (rig.poured 0..1: how hard it runs)          wring     a wet cloth between two fists; it drips
//   lend      a hand held out, and waits                                                   ask       asks: both hands open, one shoulder up
//   nearly    takes a breath to ask, gets as far as the first word, and does not            fine      "No, no. I'm fine."
//   egg       egg cup and spoon: three taps, and then in, and up, and in
// On their feet, or on the pump:
//   chain     one strong arm holds a chain that comes over the shoulder from behind; the other hand is free. rig.setChain(true, point) does the same on top of any other clip, and draws the chain
//   pedal     rig.pedalSpeed: turns a second (null: 0.9); rig.pedalled 0..1: where the crank is, 0 = left pedal up      bars      the same, asleep over the handlebars, the crank running out
//   haul      a rope, all who start in the same frame together, one pull every 2 s; rig.haulSide 1: the rope at their left, -1: at their right; rig.haulY: another height for the rope, for whoever is small; rig.hauled 0..1, and ROPE.pull is how far that is
//   cling     arms round something as thick as they are, and it is going the other way        swim      a slow breast-stroke, the body 0.9 m above the root
//   crank     a wheel in twos: rig.wheelAt in turns, set every frame by whoever turns the wheel (null: it runs by itself); rig.wheelSide -1 for the one who stands opposite, at the other end of the axle
//
// Where things have to be (metres, in front of whoever does it; the same for everybody, however tall):
//   PUMP   the thing that is pedalled: root on the floor under the saddle (its top at `saddle`), looking the way the bars are. crank: its middle [y, z]; r: how long; bars: [y, z], and `half` to each side
//   WHEEL  a crank handle that lies across, straight in front: its middle goes round (0, y, z) with radius r: at wheelAt 0 it is on top, at a quarter turn farthest away
//   ROPE   a hauled rope runs the way they look, at height y and x to the side
//   CLING  the middle of what is clung to, and its radius
import * as THREE from 'three';
import { wave } from '../creatures/rig.js';
import { V, sm, lerp } from './kit.js';
import { ONE } from './manners5.js';
import { toon, addOutline, mergeColored, xf } from '../core/toon.js';

export const PUMP = { saddle: 0.72, crank: [0.3, 0.2], r: 0.1, pedal: 0.1, bars: [1.0, 0.44], half: 0.19 }, WHEEL = { y: 0.95, z: 0.5, r: 0.22, half: 0.17 }, ROPE = { x: 0.2, y: 0.95, pull: 0.18 }, CLING = { y: 1.0, z: 0.37, r: 0.17 };
const PI2 = Math.PI * 2, S = Math.sin, C = Math.cos, pos = (x) => Math.max(0, x), LR = ['L', 'R'], SIDE = { L: 1, R: -1 }, _a = V(), _b = V(), _c = V(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), UP = V(0, 1, 0);
Object.assign(ONE, { braces: 'R', certain: 'R', blinks: 'R' });

const cyl = (a, b, h, n = 7) => new THREE.CylinderGeometry(a, b, h, n), lathe = (p, n = 12) => new THREE.LatheGeometry(p.map(([x, y]) => new THREE.Vector2(x, y)), n), tube = (p, r, m = 6) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p.map((q) => V(...q))), 8, r, m);
const made = (parts, ink = 1.4) => addOutline(new THREE.Mesh(mergeColored(parts), toon(0xffffff, { vertexColors: true, side: THREE.DoubleSide })), ink), white = 0xfaf4e6, blue = 0x3f7fa8;
/** What the hands have for it. Origins lie where the fist closes, the thumb points up. */
const MAKE = {
  /** The belly is on the side of the palm (+x). */
  teapot: () => made([{ geo: tube([[0.082, 0.05, 0], [0.04, 0.071, 0], [0.006, 0.055, 0], [0, 0.02, 0], [0, -0.03, 0], [0.014, -0.058, 0], [0.08, -0.046, 0]], 0.0088), color: blue }, { geo: lathe([[0.001, -0.075], [0.05, -0.075], [0.056, -0.066], [0.078, -0.02], [0.08, 0.008], [0.066, 0.046], [0.042, 0.064], [0.044, 0.07]], 16), color: white, matrix: xf(0.145, 0, 0) }, { geo: lathe([[0.0795, -0.012], [0.0822, 0.0], [0.0795, 0.012]], 16), color: blue, matrix: xf(0.145, 0, 0) }, { geo: lathe([[0.046, 0.068], [0.04, 0.078], [0.012, 0.086], [0.009, 0.092], [0.014, 0.1], [0.001, 0.108]], 14), color: blue, matrix: xf(0.145, 0, 0) }, { geo: tube([[0.21, -0.03, 0], [0.247, -0.01, 0], [0.26, 0.03, 0], [0.287, 0.056, 0]], 0.0125, 7), color: white }, { geo: cyl(0.0145, 0.0125, 0.012, 8), color: blue, matrix: xf(0.291, 0.06, 0, 0, 0, -0.75) }]),
  cup: () => made([{ geo: lathe([[0.001, 0], [0.02, 0], [0.034, 0.014], [0.041, 0.05], [0.037, 0.05], [0.034, 0.042], [0.001, 0.042]]), color: white }, { geo: lathe([[0.0405, 0.028], [0.0428, 0.036], [0.042, 0.043]]), color: 0xe8694e }, { geo: new THREE.CircleGeometry(0.034, 12).rotateX(-Math.PI / 2), color: 0xa85a22, matrix: xf(0, 0.0425, 0) }], 1.2),
  tea: () => new THREE.Mesh(cyl(0.0045, 0.003, 1, 6).translate(0, -0.5, 0), toon(0xb8662a)),
  /** A cloth being wrung: it lies along x, from fist to fist, and hangs out of both. */
  cloth: () => { const n = 14, m = 10, p = [], c = [], idx = [], K = new THREE.Color(); for (let i = 0; i <= n; i++) for (let j = 0; j < m; j++) { const t = i / n, a = j / m * PI2, x = (t - 0.5) * 0.36, k = Math.abs(t - 0.5) * 2, tw = (t - 0.5) * 9, open = sm(0.62, 1, k), r = lerp(0.0165, 0.045, open) * (1 + (0.28 + 0.2 * open) * S(a * 3 + tw)); p.push(x, S(a) * r * (1 - 0.5 * open) - 0.05 * open * open, C(a) * r); K.set(S(a * 3 + tw) > 0.2 ? 0xe9f2ee : 0xa9c8cc); c.push(K.r, K.g, K.b); } for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = i * m + j, b = i * m + (j + 1) % m; idx.push(a, b, a + m, b, b + m, a + m); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(idx); g.computeVertexNormals(); return new THREE.Mesh(g, toon(0xffffff, { vertexColors: true, side: THREE.DoubleSide })); },
  drop: () => new THREE.Mesh(new THREE.SphereGeometry(0.0075, 6, 5).scale(1, 1.5, 1), toon(0xbfeaf2)),
  eggcup: () => made([{ geo: lathe([[0.001, -0.03], [0.026, -0.03], [0.024, -0.022], [0.0075, -0.012], [0.0075, 0.01], [0.022, 0.024], [0.029, 0.05], [0.026, 0.05], [0.018, 0.032]]), color: 0xe3a81f }, { geo: lathe([[0.02, 0.03], [0.0275, 0.052], [0.0255, 0.074], [0.02, 0.083], [0.017, 0.08]]), color: 0xf3d9bc }, { geo: new THREE.SphereGeometry(0.0175, 9, 5, 0, PI2, 0, Math.PI / 2).scale(1, 0.4, 1), color: 0xffb52e, matrix: xf(0, 0.077, 0) }], 1.2),
  spoon: () => made([{ geo: cyl(0.0032, 0.0032, 0.13, 6), color: 0xd8dde8, matrix: xf(0, -0.035, 0) }, { geo: new THREE.SphereGeometry(0.0135, 9, 6).scale(1, 1.45, 0.42), color: 0xd8dde8, matrix: xf(0, -0.115, 0.002, 0.16) }], 1.1),
  /** Pip's notebook, open. y: up the page, z: towards her. */
  book: () => { const P = [], w = 0.225, h = 0.17; for (const s of [-1, 1]) { P.push({ geo: new THREE.BoxGeometry(w, h * 2 + 0.014, 0.007), color: 0x9a5040, matrix: xf(s * w * 0.5, 0, -0.012 + 0.012, 0, -s * 0.12) }, { geo: new THREE.BoxGeometry(w - 0.012, h * 2, 0.015), color: 0xf6eed8, matrix: xf(s * (w * 0.5 - 0.004), 0, 0.012, 0, -s * 0.1) }); for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) { const long = j % 9 > 2 && j % 9 < 6; if (s < 0 && (i > 5 || (i === 5 && j > 3))) continue; P.push({ geo: new THREE.BoxGeometry(long ? 0.015 : 0.0055, 0.0055, 0.002), color: 0x2f4f7a, matrix: xf(s * (w * 0.5 - 0.004) + (j - 4) * 0.02, h - 0.032 - i * 0.034, 0.0212 + s * (j - 4) * 0.0021, 0, -s * 0.1) }); } } P.push({ geo: cyl(0.01, 0.01, h * 2 + 0.014, 7), color: 0x7a3f34, matrix: xf(0, 0, -0.004) }); return made(P, 1.6); },
  pencil: () => made([{ geo: cyl(0.0052, 0.0052, 0.1, 6), color: 0x2f8f8c, matrix: xf(0, 0.0, 0) }, { geo: cyl(0.0052, 0.0008, 0.018, 6), color: 0xf0d8a0, matrix: xf(0, -0.059, 0) }, { geo: cyl(0.0056, 0.0056, 0.014, 6), color: 0xe8788a, matrix: xf(0, 0.057, 0) }], 1),
};

export { MAKE, cyl, lathe, tube, made };
export function deepening(k) {
  const { r, st, d, size, belt, thigh, shin, POSE, SAY, add, arm, hand, leg, stand, place, breathe, glance, habit, ebb, rest, on, hang, stance, carry, clear, qh, J, F, E } = k, up = (t) => lerp(d.hipY, d.neckY, t), T = () => r.time, talk = () => r.cur.name === 'talk';
  const fist = (b, w, q, c, p = c) => { const s = SIDE[q]; for (const [n, x] of [['curl', c], ['point', p]]) { const o = b[n + q].rotation; o.z += (-s * x * 2.05 - o.z) * w; } }, shut = (v) => { if (r.face) r.face.lid = Math.max(r.face.lid, v); }, gape = (v) => { if (r.face) r.face.gape = Math.max(r.face.gape, v); }, lift = (b, w, y) => { for (const q of LR) b['sh' + q].position.y += y * size * w; };
  /** Round a bar or a rope: the spot lies in the bend of the fingers. */
  const hold = (slot, w, bone, p, elbow, fingers, thumb) => { rest(slot, w, bone, p, elbow, fingers, thumb, 0.05); r.hold[slot].out = 0.036; };
  const one = ONE[st.kind] ?? 'R';
  Object.assign(POSE, {
    /** Mrs. Plimsoll: hands in the apron, wiping. Then one of them turned up under the ceiling, and a look: there. That is another one. */
    damp(b, t, w) {
      const g = talk() ? 0 : habit(10, 3.4, 2), c = T() * PI2 * 0.8, rub = 0.5 + 0.5 * ebb(5); stand(b, w, 0.45 * ebb(15), { sway: 0.03, roll: 0.045, apart: 1.05, ahead: [0.03, -0.02], toes: [0.16, 0.3], heel: 0.08 }); glance(b, w, 0.8 * (1 - g)); add(b.chest, (0.03 - 0.06 * g) * w); add(b.neck, -0.1 * g * w); add(b.head, (0.03 - 0.3 * g) * w, -0.1 * g * w, (0.05 + 0.03 * ebb(8)) * w);
      const y = up(0.3), z = r.girth(y, 0) + 0.03; rest('L', w, 'spine', [0.03 + 0.012 * C(c) * rub, y + 0.014 * S(c) * rub, z], [0.95, -0.3, 0.1], [-0.72, -0.62, 0.2], [0.1, 0.55, 0.82], 0.05); rest('R', w, 'spine', [0.026 - 0.012 * C(c) * rub, y + 0.03 - 0.014 * S(c) * rub, z + 0.036], [0.95, -0.3, 0.1], [-0.72, -0.6, 0.2], [0.1, 0.55, 0.82], 0.05); hand(b, w, 'L', 0.3, 0.24); hand(b, w, 'R', 0.34 + 0.08 * S(c) * rub, 0.28);
      if (g > 0) { rest('R2', w * g, 'body', [0.16 * size, up(0.78), 0.34 * size], [0.7, -0.8, -0.2], [0.05, 0.12, 0.98], [0.98, 0.1, 0], 0.03); fist(b, w * g, 'R', 0.1, 0.05); }
    },
    /** Pip: the notebook open on her arm, and she writes. Three short, three long. She looks up, at nothing, and counts. */
    blinks(b, t, w) {
      const see = talk() ? 0.5 : habit(6.4, 2.6, 1), jot = 1 - see, u = r.bookK || 0, c = T() * PI2 * 2.2, s = jot * S(c) * (0.5 + 0.5 * S(c * 0.21)); stand(b, w, 0.35 * ebb(10), { sway: 0.022, roll: 0.035, apart: 1.3, ahead: [0.03, -0.01], toes: [0.1, 0.2], heel: 0.05, lift: [0.12 * see * pos(S(T() * 5)), 0] }); glance(b, w, 0.7 * see); add(b.chest, -0.03 * w); add(b.neck, 0.08 * jot * (1 - r.lookW) * w); add(b.head, (0.24 * jot * (1 - 0.8 * r.lookW) - 0.05 * see) * w, -0.06 * jot * w, 0.05 * ebb(6) * w);
      const y = up(0.3), z = r.girth(y, 0) + 0.12; hang(b, w * (1 - u), 'L', 0, 0.36); rest('L', w * u, 'chest', [0.1, y - 0.045, z + 0.03], [0.9, -0.5, -0.4], [-0.5, 0.12, 0.85], [0.6, 0.75, -0.25], 0.05); r.hold.L.self = true; fist(b, w * u, 'L', 0.3, 0.2);
      hang(b, w * (1 - u), 'R', 0, 0.36); rest('R', w * u, 'chest', [0.075 - 0.016 * s, y + lerp(0.085, 0.15, see) + 0.004 * S(c * 2) * jot, z + lerp(0.035, 0.085, see)], [0.9, -0.55, -0.35], [-0.55, -0.3, 0.75], [-0.45, 0.85, -0.2], 0.075); r.hold.R.self = true; fist(b, w * u, 'R', 0.62, 0.5);
    },
    /** Haddow: a thumb behind his braces. The other hand hangs half shut, as it has for four years, and every so often he looks where the chain comes from. */
    braces(b, t, w) {
      const g = talk() ? 0 : habit(14, 3.6, 4); stand(b, w, 0.3 * ebb(24), { sway: 0.028, roll: 0.03, apart: 1.3, ahead: [0.05, -0.03], toes: [0.28, 0.34], heel: 0.03 }); glance(b, w, 0.45 * (1 - g)); add(b.neck, -0.08 * g * w); add(b.head, (0.05 - 0.2 * g) * w, 0.3 * g * w, 0.02 * w);
      const y = up(0.66); rest('R', w, 'chest', on('R', y, 0.52, 0.016), [0.95, -0.35, -0.3], [-0.62, -0.72, 0.15], [-0.2, 0.9, 0.3], 0.03); hand(b, w, 'R', 0.42, 0.3); hang(b, w, 'L', 0.02 * ebb(17), 0.52, 0.05, 0.72);
    },
    /** Bosun Crabb: hands on the summit, thumbs going round each other, all the time in the world. A laugh goes through him now and then, and he has not even said anything. */
    bosun(b, t, w) {
      const g = talk() ? 0 : habit(9, 2.2, 1), ho = g * pos(S(T() * PI2 * 3.2)), rock = wave(T(), 0.22); stand(b, w, 0.2 * ebb(16), { sway: 0.02, roll: 0.03, tip: -0.05 + 0.02 * rock, back: -0.02, apart: 1.35, toes: [0.42, 0.42], heel: 0, lift: [0.14 * pos(rock), 0.14 * pos(rock)] }); glance(b, w, 1); add(b.chest, (-0.06 - 0.02 * ho) * w); add(b.neck, -0.03 * g * w); add(b.head, (-0.02 - 0.06 * g + 0.04 * ho) * w, 0.05 * ebb(7) * w, 0.05 * ebb(9) * w); lift(b, w, 0.014 * ho); if (r.face && ho > 0.3) shut(0.5);
      const y = up(0.4) + 0.006 * ho, z = r.girth(up(0.4), 0) + 0.018, c = T() * PI2 * 0.7; for (const q of LR) { rest(q, w, 'spine', [0.034, y + (q === 'L' ? 0.012 : 0), z + (q === 'L' ? 0.02 : 0)], [0.95, -0.2, 0.1], [-0.9, -0.28, 0.1], [0, 0.75, 0.62], 0.055); hand(b, w, q, 0.22, 0.18); b['thumb' + q].rotation.x += (0.25 * S(c + (q === 'L' ? 0 : Math.PI)) + 0.2) * w; b['thumb' + q].rotation.y += 0.25 * C(c + (q === 'L' ? 0 : Math.PI)) * w; }
    },
    /** Minna Ballast, off the pump: the legs have not been told. Thumbs behind the bib, and she keeps time with her head. */
    pumper(b, t, w) {
      const c = T() * PI2 * 0.95, go = 0.35 + 0.65 * sm(-0.5, 0.3, wave(T(), 0.07)), L = pos(S(c)) * go, R = pos(-S(c)) * go; stand(b, w, 0.35 * S(c) * go, { sway: 0.022, roll: 0.04, apart: 1.35, toes: [0.3, 0.3], heel: 0, lift: [0.34 * R, 0.34 * L] }); glance(b, w, 0.7); add(b.chest, -0.03 * w, 0.05 * S(c) * go * w); add(b.head, (0.02 + 0.04 * go * Math.abs(C(c))) * w, 0, 0.05 * S(c) * go * w);
      const y = up(0.7); for (const q of LR) { rest(q, w, 'chest', on(q, y, 0.5, 0.03), [0.95, -0.15, -0.35], [-0.62, -0.7, 0.3], [-0.45, 0.8, 0.3], 0.045); hand(b, w, q, 0.62, 0.55); }
    },
    /** Miss Florin: holding herself up by the elbow. Finger and thumb to the bridge of her nose. Her eyes close; and open. She was listening. */
    late(b, t, w) {
      const g = talk() || r.helmOn ? 0 : habit(9, 3.6, 1), nod = pos(S(T() * PI2 / 13 + 1)) ** 10 * (1 - r.lookW * 0.6); stand(b, w, 0.55 * ebb(14), { sway: 0.036, roll: 0.055, apart: 0.95, ahead: [0.05, -0.01], toes: [0.12, 0.3], heel: 0.16 }); glance(b, w, 0.6 * (1 - g)); add(b.spine, (0.02 + 0.03 * nod) * w); add(b.chest, (0.03 + 0.04 * nod) * w); add(b.neck, (0.04 + 0.1 * nod) * w); add(b.head, (0.04 + 0.16 * nod + 0.1 * g) * w, 0.05 * g * w, (0.05 + 0.04 * nod) * w); shut(Math.max(nod * 1.2, g * 1.1));
      const y = up(0.42), z = r.girth(y, 0) + 0.024; rest('L', w, 'spine', [-0.03, y, z], [0.95, -0.35, 0.05], [-0.96, 0.05, 0.12], [0, 0.95, 0.25], 0.05); hand(b, w, 'L', 0.26, 0.2);
      rest('R', w, 'chest', [0.075, up(0.84), r.girth(up(0.84), 0.4) + 0.06], [0.75, -0.95, 0.1], [-0.45, 0.86, 0.1], [-0.35, 0.05, -0.9], 0.03); r.hold.R.self = false; hand(b, w, 'R', 0.46, 0.34); if (g > 0) { rest('R2', w * g, 'head', [0.022, d.chin + 0.39 * d.hd, d.headZ + 0.46 * d.hd], [0.7, -0.95, 0.1], [-0.35, 0.85, -0.2], [-0.6, 0.1, -0.7], 0.085); fist(b, w * g, 'R', 0.42, 0.3); }
    },
    /** Doctor Fathom: chin up, one finger too. The glove looks at whoever she is not looking at, and has its own opinion. */
    certain(b, t, w) {
      const g = talk() ? 0 : habit(8, 3, 2), e = ebb(6), bite = 0.5 + 0.5 * S(T() * 7) * pos(ebb(4)); stand(b, w, 0.5 * ebb(13), { sway: 0.034, roll: 0.05, turn: 0.08, tip: -0.03, apart: 1.15, ahead: [0.08, -0.03], toes: [0.4, 0.26], heel: 0.1 }); glance(b, w, 1); add(b.chest, -0.06 * w); add(b.head, (-0.06 - 0.03 * g) * w, 0, 0.04 * e * w);
      rest('L', w, 'chest', [d.shX + 0.08 * size, up(0.86) + 0.012 * e, 0.25 * size], [0.75, -0.9, -0.1], [-0.05, 0.96, 0.25], [-0.9 + 0.3 * e, 0.1, 0.35], 0.03); r.hold.L.self = true; const o = b.handL.rotation; o.y += 0.25 * e * w; for (const n of ['curlL', 'pointL']) b[n].rotation.z += (0.3 * bite - b[n].rotation.z) * w;
      hang(b, w, 'R', 0.02 * e, 0.36, 0.03); if (g > 0) { rest('R2', w * g, 'chest', [d.shX + 0.05 * size, up(0.98) + 0.02 * S(T() * 8) * size, 0.26 * size], [0.7, -0.9, -0.2], [-0.1, 0.97, 0.2], [-0.9, 0, -0.3], 0.03); fist(b, w * g, 'R', 0.92, 0.0); }
    },
  });
  Object.assign(SAY, { damp: ['R', 0.12, 0.44, 0.31, [0.3, 0.14, 0.94], [0.9, 0.35, -0.2], 0.12, 1.0], blinks: ['R', 0.12, 0.6, 0.28, [0.2, 0.5, 0.82], [-0.55, 0.75, -0.3], 0.62, 1.2], braces: ['R', 0.08, 0.3, 0.33, [0.25, 0.04, 0.96], [0.85, 0.45, -0.2], 0.2, 0.45], bosun: ['R', 0.2, 0.46, 0.33, [0.45, 0.25, 0.85], [0.8, 0.5, -0.3], 0.1, 1.5], pumper: ['R', 0.14, 0.46, 0.32, [0.25, 0.22, 0.94], [0.45, 0.8, -0.2], 0.2, 1.2], late: ['R', 0.1, 0.5, 0.29, [0.35, 0.2, 0.9], [0.9, 0.35, -0.25], 0.1, 0.85], certain: ['R', 0.12, 0.72, 0.28, [0.15, 0.85, 0.45], [-0.85, 0.2, -0.35], 0.5, 1.6] });

  // ---- anybody, on their feet or on a chair
  const act = {
    pour(b, t, w) {
      const u = sm(0.05, 0.6, t), c = pos(t - 0.6) % 5, p = sm(0.6, 1.2, c) * (1 - sm(3.1, 3.6, c)), y = up(0.42); r.poured = p * u; add(b.spine, 0.04 * u * w); add(b.chest, 0.05 * u * w); add(b.neck, 0.08 * u * w); add(b.head, (0.12 + 0.08 * p) * u * w, 0.08 * u * w, 0.07 * p * u * w); b.shR.position.y += 0.018 * p * size * u * w;
      rest('L2', w * u, 'body', [0.105, y - 0.06, 0.36 * size], [0.85, -0.75, -0.2], [-0.4, 0.05, 0.92], [0.92, 0.1, 0.4], 0.055); fist(b, w * u, 'L', 0.16, 0.1);
      rest('R2', w * u, 'body', [0.19 - 0.035 * p, y + 0.11 + 0.115 * p, 0.36 * size], [0.9, -0.5 + 0.3 * p, -0.25], [-0.12, 0.02, 0.98], [-0.72 * p, 1 - 0.3 * p, 0.05], 0.05); r.hold.R2.out = 0.036; fist(b, w * u, 'R', 0.84, 0.8);
    },
    wring(b, t, w) {
      const u = sm(0.05, 0.6, t), c = t % 2.4, x = sm(0.2, 0.9, c) * (1 - sm(1.7, 2.3, c)), a = 0.9 * x, y = up(0.44), z = r.girth(up(0.44), 0) + 0.17 * size; r.wrung = x * u; add(b.spine, 0.04 * u * w); add(b.chest, (0.05 + 0.04 * x) * u * w); add(b.neck, 0.08 * u * w); add(b.head, (0.18 + 0.04 * x) * u * w, 0, 0.05 * x * u * w); lift(b, w, 0.012 * x * u);
      for (const q of LR) { const f = q === 'L' ? a : -a; hold(q + '2', w * u, 'body', [0.082, y + 0.01 * x, z], [0.95, -0.4 + 0.2 * x, -0.1], [-0.05, -0.15 + S(f), C(f)], [-1, 0, 0]); fist(b, w * u, q, 0.95, 0.92); }
    },
    lend(b, t, w) {
      const q = one || 'R', s = SIDE[q], u = sm(0.05, 0.8, t), come = pos(S(t * PI2 * 0.7)) ** 3 * sm(2.5, 3, t % 6) * (1 - sm(4, 4.6, t % 6)); add(b.spine, 0.07 * u * w, -s * 0.05 * u * w); add(b.chest, 0.04 * u * w, -s * 0.06 * u * w); add(b.neck, -0.03 * u * w); add(b.head, -0.02 * u * w, s * 0.06 * u * w, s * 0.08 * u * w);
      rest(q + '2', w * u, 'body', [0.09 * size, up(0.44) + 0.006 * ebb(5), 0.5 * size], [0.7, -0.8, -0.2], [-0.02, 0.05, 0.99], [0.95, 0.3, 0], 0.03); fist(b, w * u, q, 0.1 + 0.2 * come, 0.05 + 0.16 * come);
    },
    ask(b, t, w) {
      const u = sm(0.1, 0.9, t), n = wave(t, 0.31) * 0.5 + 0.5; add(b.spine, 0.05 * u * w); add(b.chest, (0.03 - 0.02 * n) * u * w); add(b.neck, -0.05 * u * w); add(b.head, (-0.07 + 0.05 * n) * u * w, 0, 0.12 * u * w); lift(b, w, (0.022 + 0.008 * n) * u);
      for (const q of LR) { rest(q + '2', w * u, 'body', [(0.13 + 0.012 * n) * size, up(0.44) + (q === 'L' ? 0.02 : 0) * size + 0.012 * n * size, 0.34 * size], [0.8, -0.8, -0.2], [0.22, 0.12, 0.95], [0.95, 0.15, -0.15], 0.03); fist(b, w * u, q, 0.14, 0.06); }
    },
    nearly(b, t, w) {
      const q = one || 'R', s = SIDE[q], c = t % 5.6, up1 = sm(0.3, 1.0, c) * (1 - sm(2.1, 2.9, c)), word = sm(1.0, 1.2, c) * (1 - sm(1.55, 1.75, c)), stuck = sm(1.5, 1.8, c) * (1 - sm(2.4, 3.0, c)), no = sm(2.5, 3.0, c) * (1 - sm(4.4, 5.2, c)), sh = S((c - 2.5) * 7) * no * (1 - sm(3.4, 4.0, c)); gape(0.55 * word); r.nearly = word; add(b.chest, (-0.05 * up1 + 0.06 * no) * w); lift(b, w, 0.026 * up1 - 0.012 * no); add(b.neck, 0.05 * no * w); add(b.head, (-0.05 * up1 + 0.1 * no) * w, (0.07 * sh - s * 0.18 * no) * w, (0.05 * stuck - 0.04 * no) * w);
      if (up1 > 0) { rest(q + '2', w * up1, 'body', [(0.15 + 0.03 * stuck) * size, up(0.8), 0.32 * size], [0.75, -0.85, -0.2], [0.05, 0.85, 0.52], [-0.92, 0.1, -0.3], 0.03); fist(b, w * up1, q, lerp(0.5, 0.72, stuck), lerp(0.05, 0.6, stuck)); }
    },
    fine(b, t, w) {
      const c = t % 6, u = sm(0.05, 0.45, c) * (1 - sm(4.2, 5.2, c)), wag = S(c * PI2 * 1.7) * (1 - sm(1.5, 2.1, c)), off = sm(2.0, 2.5, c); add(b.spine, -0.03 * u * w); add(b.chest, -0.05 * u * w); add(b.head, (-0.05 + 0.03 * off) * u * w, 0.13 * S(c * PI2 * 1.7 - 0.6) * (1 - sm(1.5, 2.1, c)) * u * w, 0.07 * off * u * w); lift(b, w, 0.02 * u * (1 - off)); if (off > 0.5 && c < 4.2) shut(0.45);
      for (const q of LR) { const s = SIDE[q], r1 = q === (one || 'R') ? 1 : 0.55; rest(q + '2', w * u * (1 - off * (1 - r1)), 'body', [(0.12 + 0.035 * wag * s) * size + 0.05 * off * size, up(lerp(0.76, 0.52, off)), 0.31 * size], [0.85, -0.7, -0.2], [0.05 + 0.2 * wag * s, lerp(0.97, 0.3, off), lerp(0.12, 0.9, off)], [-0.97, 0.05, lerp(0.2, -0.35, off)], 0.03); fist(b, w * u, q, lerp(0.04, 0.2, off), lerp(0.02, 0.12, off)); }
    },
    egg(b, t, w) {
      const u = sm(0.05, 0.6, t), c = pos(t - 0.7), tap = c < 1.5 ? pos(S(c * PI2 * 2)) : 0, e = c < 1.6 ? 0 : (c - 1.6) % 4.4, dip = sm(0, 0.4, e) * (1 - sm(0.7, 1.0, e)), eat = sm(0.8, 1.4, e) * (1 - sm(1.9, 2.5, e)), chew = sm(1.7, 1.9, e) * (1 - sm(3.3, 3.6, e)), y = up(0.48), z = 0.27 * size; r.eaten = eat; add(b.spine, 0.04 * u * w); add(b.chest, 0.05 * u * w); add(b.neck, 0.05 * u * w); add(b.head, (0.12 * (1 - eat) + 0.02 * S(e * 14) * chew) * u * (1 - 0.8 * r.lookW) * w, 0.05 * u * (1 - eat) * (1 - r.lookW) * w); gape(0.5 * sm(0.5, 0.9, eat) * (e < 1.8 ? 1 : 0));
      rest('L2', w * u, 'body', [0.075 * size, y - 0.035, z], [0.85, -0.75, -0.1], [-0.55, 0.05, 0.8], [0.12, 0.98, 0.1], 0.055); fist(b, w * u, 'L', 0.66, 0.58);
      const px = [0.0, y + 0.13 + 0.03 * tap - 0.016 * dip, z + 0.03], mx = [0.055, d.chin + 0.02 * d.hd, d.headZ + 0.46 * d.hd + 0.055]; rest('R2', w * u, 'body', [lerp(px[0], mx[0], eat), lerp(px[1], mx[1], eat), lerp(px[2], mx[2], eat)], [0.95, -0.55 + 0.25 * eat, -0.05], [lerp(-0.62, -0.75, eat), lerp(-0.12, 0.35, eat), lerp(0.72, 0.1, eat)], [lerp(0.3, 0.62, eat), lerp(0.92, 0.28, eat), lerp(0.2, 0.72, eat)], 0.06); fist(b, w * u, 'R', 0.62, 0.42);
    },
  };
  for (const [n, f] of Object.entries(act)) for (const [pre, under] of [['', 'idle'], ['sit', 'sit'], ['chair', 'chair']]) r.clip(pre + n, (b, t, c, w) => { r.anims[under](b, t, c, w); f(b, t, w); }, Infinity);

  // ---- the chain over the shoulder
  /** The strong arm: a fist before the shoulder, thumb to the chain, and the weight of a bell in it. */
  const onChain = (b, w) => { const j = S(T() * 31) * S(T() * 1.3) * 0.0015; add(b.spine, 0.05 * w, 0, -0.05 * w); add(b.chest, 0.05 * w, 0.03 * w, -0.03 * w); add(b.head, -0.04 * w, 0, 0.05 * w); b.shL.position.y += 0.012 * size * w; hold('L2', w, 'chest', [d.shX * 0.86, d.shY - 0.055 * size + j, 0.215 * size + j], [0.7, -0.95, 0.15], [-0.96, 0.06, 0.1], [0.02, 0.9, -0.42]); fist(b, w, 'L', 0.95, 0.92); };
  r.clip('chain', (b, t, c, w) => { stance(b, t, w); onChain(b, sm(0.05, 0.5, t) * w); }, Infinity);
  (r.early ||= []).push((n) => { const x = (r.chainK = r.chainK || 0) + ((r.chainOn && n !== 'chain' ? 1 : 0) - (r.chainK || 0)) * Math.min(1, r.wasDt * 9); r.chainK = x; if (x > 0.01) onChain(r.bones, x); });

  // ---- the pump
  r.pedalled = Math.random(); r.pedalSpeed = null; let spin = 0.9;
  const ride = (b, w, tip) => {
    const y0 = PUMP.saddle + 0.085 * size, [cy, cz] = PUMP.crank; qh.setFromEuler(E.set(tip, 0, 0.045 * C(r.pedalled * PI2))); b.hips.position.y += (y0 - d.hipY) * w; b.hips.position.z -= 0.02 * size * w; add(b.hips, tip * w, 0, 0.045 * C(r.pedalled * PI2) * w);
    for (const q of LR) { const s = SIDE[q], a = (r.pedalled + (s > 0 ? 0 : 0.5)) * PI2, heel = 0.22 + 0.2 * S(a); J.set(s * d.hipX, -0.03, 0).applyQuaternion(qh); J.y += y0 + 0.03; J.z -= 0.02 * size; place(b, w, q, J, F.set(s * Math.max(d.hipX, PUMP.pedal), cy + PUMP.r * C(a) + 0.018 + d.ankY * C(heel) + 0.12 * S(heel), cz + PUMP.r * S(a) - 0.1 * C(heel)), s * 0.1, heel, 1.5); }
  };
  const turnBy = (want) => { spin += (want - spin) * (1 - Math.exp(-1.5 * r.wasDt)); r.pedalled = (r.pedalled + spin * r.wasDt) % 1; };
  r.clip('pedal', (b, t, _c, w) => {
    turnBy(r.pedalSpeed ?? 0.9); breathe(b, T(), w, 1.5); const c = C(r.pedalled * PI2), hard = Math.min(1.4, spin); ride(b, w, 0.16); add(b.spine, 0.22 * w, 0, -0.03 * c * w); add(b.chest, 0.14 * w, 0.04 * c * hard * w, 0.03 * c * hard * w); add(b.neck, -0.12 * w); add(b.head, (-0.24 + 0.03 * Math.abs(c)) * w, 0, 0.05 * c * hard * w); lift(b, w, 0.008);
    for (const q of LR) { b['sh' + q].position.z += 0.02 * size * w; hold(q, w, 'body', [PUMP.half - 0.04, PUMP.bars[0], PUMP.bars[1]], [0.95, -0.35, -0.15], [0.05, -0.28, 0.95], [-1, 0.05, 0]); fist(b, w, q, 0.92, 0.86); }
  });
  r.clip('bars', (b, t, _c, w) => {
    const u = sm(0, 1.6, t), br = wave(T(), 0.19); turnBy(0); r.awake = 1 - u; shut(u * 1.4); ride(b, w, 0.2); add(b.spine, (0.36 * u + 0.012 * br) * w); add(b.chest, (0.36 * u - 0.03 * br) * w); b.chest.scale.z += 0.03 * br * u * w; add(b.neck, 0.1 * u * w, 0.4 * u * w); add(b.head, -0.02 * u * w, 0.75 * u * w, 0.42 * u * w);
    // her arms go round the bars, and her cheek on them
    rest('L', w, 'body', [-0.03, PUMP.bars[0] + 0.045, PUMP.bars[1] + 0.05], [0.95, -0.1, 0.35], [-0.95, -0.12, 0.2], [0.1, 0.5, 0.85], 0.03); rest('R', w, 'body', [-0.02, PUMP.bars[0] + 0.02, PUMP.bars[1] - 0.05], [0.95, -0.1, 0.3], [-0.95, -0.15, 0.1], [0.1, 0.5, 0.85], 0.03); for (const q of LR) fist(b, w, q, 0.4, 0.3);
  });

  // ---- all together
  /** How far the shoulders have to come (down, forward) so that arms of this length get to (y, z) without pulling straight. */
  const near2 = (y, z, sy, sz) => { const v = Math.hypot(y - sy, z - sz), miss = pos(v - 0.93 * (d.up + d.fo + 0.05 * d.hand)); return [miss * (sy - y) / v, miss * (z - sz) / v]; };
  r.haulSide = 1; r.clip('haul', (b, t, _c, w) => {
    const s = r.haulSide < 0 ? -1 : 1, side = s > 0 ? 'L' : 'R', far = s > 0 ? 'R' : 'L', c = pos(t - 0.2) % 2, u = sm(0, 0.4, t), p = r.hauled = sm(0.35, 1.0, c) * (1 - sm(1.35, 2.0, c)) * u, out = (1 - p), z = -ROPE.pull * p, Y = r.haulY ?? ROPE.y, stoop = pos(d.shY - Y - 0.36 * (d.up + d.fo) / 0.5), front = 0.36 * size + z + 0.03 * out; breathe(b, T(), w, 1.4);
    stand(b, w, 0, { sway: 0, roll: 0, turn: -0.42 * s, tip: lerp(0.1, -0.2, p), back: lerp(-0.05, 0.16, p) * size, dip: (0.06 + 0.05 * p) * size + 0.45 * stoop, apart: 1.25, ahead: s > 0 ? [0.27, -0.2] : [-0.2, 0.27], toes: s > 0 ? [0.0, 0.75] : [0.75, 0.0], heel: 0 }); add(b.spine, (lerp(0.1, -0.06, p) + 1.6 * stoop) * w, 0.1 * s * w); add(b.chest, lerp(0.1, -0.08, p) * w, lerp(-0.05, 0.1, p) * s * w); add(b.neck, -0.03 * w, 0.14 * s * w); add(b.head, lerp(-0.12, 0.1, p) * w, 0.22 * s * w, 0.05 * p * s * w); lift(b, w, 0.02 * p); if (p > 0.6) shut(0.4);
    hold(side, w, 'body', [ROPE.x, Y, 0.13 * size + z], [0.9, 0.1, -0.7], [-0.6, -0.72, 0.2], [0, 0.18, 1]); hold(far, w, 'body', [-ROPE.x, Y, front], [0.75, -0.75, 0.1], [-0.85, 0.35, 0.3], [0, 0.1, 1]); for (const q of LR) fist(b, w, q, 0.94, 0.92);
  }, Infinity);
  r.clip('cling', (b, t, _c, w) => {
    const u = sm(0, 0.35, t), c = t % 1.5, slip = Math.exp(-(((c - 0.5) / 0.12) ** 2)) - Math.exp(-(((c - 0.85) / 0.2) ** 2)) * 0.7, j = (S(T() * 47) + S(T() * 31)) * 0.5; breathe(b, T(), w, 1.8);
    stand(b, w, 0.2 * slip, { sway: 0.03, roll: 0.03, tip: -0.12, back: (0.2 - 0.05 * slip) * size, dip: (0.12 + 0.02 * slip) * size, apart: 1.3, ahead: [0.3 + 0.03 * slip, 0.16 - 0.03 * slip], toes: [0.18, 0.36], heel: 0, lift: [-0.3, -0.24] }); add(b.spine, (0.1 + 0.05 * slip) * w); add(b.chest, 0.12 * w); add(b.neck, 0.04 * w); add(b.head, (0.02 + 0.008 * j - 0.06 * slip) * w, 0.3 * w, 0.14 * w); lift(b, w, 0.03); if (slip > 0.4) shut(0.8);
    for (const q of LR) { b['sh' + q].position.z += 0.04 * size * w; const hi = q === 'L' ? 0.05 : -0.06; rest(q, w * u, 'body', [0.035, CLING.y + hi + 0.002 * j, CLING.z + CLING.r + 0.006], [0.98, -0.2, 0.1], [-0.96, 0.08, -0.2], [0.05, 0.98, 0.1], 0.045); r.hold[q].self = true; fist(b, w, q, 0.3, 0.24); }
  }, Infinity);
  r.wheelAt = null; r.wheelSide = 1; r.clip('crank', (b, t, _c, w) => {
    const a0 = (r.wheelAt ?? t * 0.4) * PI2, a = r.wheelSide < 0 ? Math.PI - a0 : a0, y = WHEEL.y + WHEEL.r * C(a), z = WHEEL.z + WHEEL.r * S(a), far = S(a), low = -C(a), [dn, on1] = near2(y, z, d.shY - (0.05 + 0.045 * low) * size - 0.03, 0.06 + 0.12 * far); breathe(b, T(), w, 1.3);
    stand(b, w, 0.25 * C(a), { sway: 0.02, roll: 0.03, tip: 0.08 + 0.08 * far + 0.05 * low, back: -0.05 * far * size - on1, dip: (0.05 + 0.045 * low) * size + dn, apart: 1.3, ahead: [0.2, -0.16], toes: [0.1, 0.5], heel: 0.02 }); add(b.spine, (0.12 + 0.12 * far + 0.08 * low) * w); add(b.chest, (0.06 + 0.06 * far) * w); add(b.neck, -0.04 * w); add(b.head, (-0.1 * far - 0.02) * w, 0, 0.04 * C(a) * w);
    for (const q of LR) { hold(q, w, 'body', [0.075, y, z], [0.95, -0.4, -0.2], [0.02, 0.3 * low - 0.1, 0.95], [-1, 0, 0]); fist(b, w, q, 0.94, 0.9); }
  }, Infinity);
  r.clip('swim', (b, t, _c, w) => { // arms out, round and under; the legs come in when the arms do, and kick when they go
    const c = (t / 2.6) % 1, pull = sm(0.1, 0.42, c) * (1 - sm(0.62, 0.86, c)), in_ = sm(0.38, 0.6, c) * (1 - sm(0.62, 0.86, c)), kick = sm(0.62, 0.84, c), glide = 1 - Math.max(pull, in_), bob = S(c * PI2 - 1.2), knees = sm(0.36, 0.62, c) * (1 - sm(0.64, 0.82, c)), f = wave(T(), 0.3);
    b.hips.position.y += (0.9 - d.hipY + 0.03 * bob * size) * w; b.hips.position.z -= 0.2 * size * w; add(b.hips, (1.3 - 0.1 * in_) * w, 0, 0.03 * f * w); add(b.spine, (-0.02 + 0.08 * knees) * w); add(b.chest, -0.1 * in_ * w); add(b.neck, -0.36 * w); add(b.head, (-0.5 - 0.1 * in_) * w);
    for (const q of LR) { const s = SIDE[q]; leg(b, w, q, -0.95 * knees + 0.05 * f * s * (1 - knees), 1.75 * knees + 0.14 + 0.1 * pos(f * s), 0.7 - 0.6 * knees, 0.1 + 0.5 * knees + 0.4 * Math.exp(-(((c - 0.73) / 0.07) ** 2)), 0.3 * knees);
      arm(b, w, q, lerp(lerp(-2.95, -2.2, pull), -1.05, in_), lerp(lerp(0.1, 1.35, pull), 0.32, in_), lerp(lerp(0.12, 0.3, pull), 1.75, in_), 0, lerp(0.1, -0.5, pull) * (1 - in_)); hand(b, w, q, 0.1, 0.05, 0, 0.12 * glide + 0.05 * kick); }
  });

  // ---- what is in the hands
  const mesh = {}, get = (n) => { let m = mesh[n]; if (!m) { m = mesh[n] = MAKE[n](); r.root.add(m); if (r.shadow === false) r.setShadow?.(false); } m.visible = true; return m; }; let was = false;
  const PAIR = /(pour|wring|egg|pedal|bars|haul|cling|crank)$/, B = r.bones.body, put = (m, g = 1) => { m.position.copy(_a).applyQuaternion(B.quaternion).add(B.position); m.quaternion.premultiply(B.quaternion); m.scale.setScalar(Math.max(0.001, g)); };
  /** Into a hand: x towards the palm, y along the fingers, z towards the thumb; its own up points out past the thumb. */
  const inHand = (m, q, x, y, z, g, turn = 0) => { carry(r.bones['hand' + q], B, _a.set(-SIDE[q] * x * d.hand, -y * d.hand, z * d.hand), m.quaternion); m.quaternion.multiply(_q.setFromEuler(_e.set(Math.PI / 2, 0, 0))); if (turn) m.quaternion.multiply(_q.setFromAxisAngle(UP, turn)); put(m, g); }, flat = (m) => m.quaternion.setFromEuler(_e.set(0, B.rotation.y, 0));
  let links = null; const dummy = new THREE.Object3D();
  r.after.push((n, dt) => {
    for (const q in mesh) mesh[q].visible = false; const wants = st.kind === 'blinks' && (n === 'idle' || n === 'talk') && r.cur.t > (n === 'idle' && r.fresh ? 0.5 : 0) && !r.inhand; r.bookK = Math.min(1, Math.max(0, (r.bookK || 0) + (wants ? dt / 0.35 : -dt / 0.25))); r.bones.bookB?.scale.setScalar(Math.max(0.001, 1 - r.bookK));
    const own = r.chainOn || n === 'chain' ? r.chainK > 0.4 || n === 'chain' : false; if (links) links.visible = own; if (r.meshes?.[1]?.visible === false && !own) return; // too far off to see what is in a hand (rig.setFar)
    if (r.bookK > 0.01) { const m = get('book'), y = up(0.3), z = r.girth(y, 0) + 0.12; _c.set(0, y + 0.075, z + 0.045).sub(r.abs.chest); carry(r.bones.chest, B, _a.copy(_c), m.quaternion); m.quaternion.multiply(_q.setFromEuler(_e.set(Math.PI + 0.62, 0, Math.PI, 'XYZ'))); put(m, sm(0, 1, r.bookK) * 0.86); inHand(get('pencil'), 'R', 0.03, 0.085, 0.012, r.bookK); r.bones.pencil0?.scale.setScalar(0.001); } else r.bones.pencil0?.scale.setScalar(1);
    const t = r.cur.t, on1 = sm(0.08, 0.4, t), pair = PAIR.test(n); if (pair || was) for (const c of Object.values(r.things || {})) r.bones[c]?.scale.setScalar(pair ? 0.001 : 1); was = pair;
    if (/pour$/.test(n)) {
      const cup = get('cup'); carry(r.bones.handL, B, _a.set(-0.03 * d.hand, -0.075 * d.hand, 0), cup.quaternion); flat(cup); put(cup, on1); cup.quaternion.setFromEuler(_e.set(0, B.rotation.y, 0)); const pot = get('teapot'); inHand(pot, 'R', 0.022, 0.056, 0, on1);
      if (r.poured > 0.9) { const tea = get('tea'); _b.set(0.296, 0.063, 0).applyQuaternion(pot.quaternion).add(pot.position); tea.position.copy(_b); tea.quaternion.identity(); tea.scale.set(1, Math.max(0.01, _b.y - cup.position.y - 0.045), 1); }
    }
    if (/wring$/.test(n)) { const m = get('cloth'); carry(r.bones.handL, B, _a.set(-0.036 * d.hand, -0.05 * d.hand, 0), _q); _b.copy(_a); carry(r.bones.handR, B, _a.set(0.036 * d.hand, -0.05 * d.hand, 0), _q); _a.lerp(_b, 0.5); m.quaternion.setFromEuler(_e.set(-0.9 * r.wrung, 0, 0)); put(m, on1); const c = t % 2.4, f = c - 1.0; if (f > 0 && f < 0.42 && t > 1) { const o = get('drop'); o.position.copy(m.position); o.position.y -= 0.03 + 4.5 * f * f; o.position.x += 0.03 * S(Math.floor(t / 2.4) * 2.3); } }
    if (/egg$/.test(n)) { inHand(get('eggcup'), 'L', 0.034, 0.055, 0.012, on1); inHand(get('spoon'), 'R', 0.032, 0.07, 0.0, on1); }
    if (own) { // the chain itself: a free end below the fist, over the shoulder, and up to where it hangs from
      if (!links) { links = new THREE.InstancedMesh(new THREE.TorusGeometry(0.03, 0.0088, 5, 9).scale(0.78, 1.35, 1), toon(0x8a7a6a), 150); links.frustumCulled = false; links.castShadow = true; r.root.add(links); } links.visible = true;
      const P = [V(), V(), V(), V()], step = 0.062; carry(r.bones.handL, B, P[1].set(-0.036 * d.hand, -0.05 * d.hand, 0), _q); P[1].applyQuaternion(B.quaternion).add(B.position); P[0].copy(P[1]).add(_a.set(0, -0.34 * size, 0.03)); _a.set(d.shX * 0.72, d.shY + 0.115 * size, -0.05 * size).sub(r.abs.chest); carry(r.bones.chest, B, P[2].copy(_a), _q); P[2].applyQuaternion(B.quaternion).add(B.position); if (r.chainTo) r.root.worldToLocal(P[3].copy(r.chainTo)); else P[3].copy(P[2]).add(_a.set(0.2, 2.6, -1.6));
      const cv = new THREE.CatmullRomCurve3([P[1], _b.copy(P[1]).lerp(P[2], 0.55).add(_c.set(0, 0.035, 0.035)), P[2]], false, 'centripetal'), L0 = 0.34 * size, L1 = cv.getLength(), L2 = P[2].distanceTo(P[3]), N = Math.min(150, Math.floor((L0 + L1 + L2) / step)); links.count = N;
      for (let i = 0; i < N; i++) { const s = i * step, at = dummy.position, o = _a; if (s < L0) { at.lerpVectors(P[0], P[1], s / L0); o.subVectors(P[1], P[0]); } else if (s < L0 + L1) { cv.getPointAt((s - L0) / L1, at); cv.getTangentAt((s - L0) / L1, o); } else { at.lerpVectors(P[2], P[3], (s - L0 - L1) / L2); o.subVectors(P[3], P[2]); } dummy.quaternion.setFromUnitVectors(UP, o.normalize()).multiply(_q.setFromAxisAngle(UP, i % 2 ? Math.PI / 2 : 0)); dummy.updateMatrix(); links.setMatrixAt(i, dummy.matrix); } links.instanceMatrix.needsUpdate = true;
    }
  });
}
