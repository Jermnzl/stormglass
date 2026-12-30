// The Mint: how its people carry themselves. Laid over person.js in the same way as manners7.js and its fellows. (Boots, and hanging the other way up: iron.js.)
//
// Clips everybody has, held until the next one is asked for.
// Two hands, and each also as 'sit...' and 'chair...':
//   crossed    arms crossed                      clap      politely; stops; claps again              punch     a ticket: click, and blows the bit away (rig.punched 0..1)
//   longform   a very long form, down to the floor and along it; and back to the top, because of a word
// On their feet, or sitting:
//   ladder     both hands on the rails, a foot on the bottom rung, and a look up                       wash      breath on the pane, and round, and round
//   pegup      washing that hangs up: two pegs, both palms up the cloth, and the line runs on          button    presses, waits, looks where the lift is, presses again (rig.pressed 0..1)
//   armsout    on the line, arms out: this far and no farther. rig.fear 0..1 (0.5)
//   chandelier one arm round the chain, a cup in the other hand, legs dangling                         piano     rig.playing 0..1 how wildly (0.5)
// rig.no 0..1: on top of any clip, shakes the head: no.
// Topping: hatchange (the next hat to the top: rig.setHat(name) while it plays decides which) and hatoff (one more on to the arm).
//
// Where things have to be (metres, in front of whoever does it; the same for everybody, however tall):
import * as THREE from 'three';
import { wave } from '../creatures/rig.js';
import { V, sm, lerp } from './kit.js';
import { ONE } from './manners5.js';
import { MAKE as CUPS, cyl, tube, made } from './manners7.js';
import { toon, addOutline, xf } from '../core/toon.js';

export const LADDER = { x: 0.22, z: 0.42, rung: 0.26 }, PANE = { y: 1.25, z: 0.55 }, LINE = { y: 1.0, z: 0.42 }, BUTTON = { x: -0.24, y: 1.12, z: 0.5 }, RING = { seat: 0.42, chain: [0.24, 0.02] }, PIANO = { seat: 0.42, keys: [0.72, 0.42] };
const PI2 = Math.PI * 2, S = Math.sin, C = Math.cos, pos = (x) => Math.max(0, x), LR = ['L', 'R'], SIDE = { L: 1, R: -1 }, _a = V(), _q = new THREE.Quaternion(), _e = new THREE.Euler();
Object.assign(ONE, { topping: 'R', liftboy: 'R', oiler: 'L', gracious: 'R', buttons: 'R', greet: 'R', rail: 'L' });
/** What the hands have for it. Origins lie where the fist closes, the thumb points up. */
const MAKE = {
  cup: CUPS.cup,
  rag: () => { const p = [], idx = [], n = 9; p.push(0, 0, 0.012); for (let k = 1; k <= 3; k++) for (let i = 0; i < n; i++) { const a = i / n * PI2, r = [0, 0.035, 0.06, 0.078][k] * (1 + 0.14 * S(a * 3 + k)); p.push(C(a) * r, S(a) * r, [0, 0.013, 0.006, 0.014][k] + 0.006 * S(a * 4 + k)); } for (let i = 0; i < n; i++) { idx.push(0, 1 + i, 1 + (i + 1) % n); for (let k = 0; k < 2; k++) { const a = 1 + k * n + i, b = 1 + k * n + (i + 1) % n; idx.push(a, a + n, b, b, a + n, b + n); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(idx); g.computeVertexNormals(); return addOutline(new THREE.Mesh(g, toon(0xf2c94e, { side: THREE.DoubleSide })), 1.3); },
  /** Its lower edge is on the line. It stands up from there as other washing hangs down. */
  washing: () => { const p = [], c = [], idx = [], n = 10, m = 9, K = new THREE.Color(); for (let i = 0; i <= m; i++) for (let j = 0; j <= n; j++) { const v = i / m, u = j / n - 0.5; p.push(u * 0.5 * (1 - 0.04 * S(v * 3)), v * 0.56, 0.02 * v * S(u * 9 + v * 2) + 0.03 * v * v * S(v * 5)); K.set(i % 3 === 1 ? 0xe8788a : 0xfaf4e6); c.push(K.r, K.g, K.b); } for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) { const a = i * (n + 1) + j; idx.push(a, a + 1, a + n + 1, a + 1, a + n + 2, a + n + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(idx); g.computeVertexNormals(); return new THREE.Mesh(g, toon(0xffffff, { vertexColors: true, side: THREE.DoubleSide })); },
  peg: () => made([{ geo: new THREE.BoxGeometry(0.008, 0.055, 0.011), color: 0xe0b878, matrix: xf(-0.0055, 0, 0, 0, 0, 0.05) }, { geo: new THREE.BoxGeometry(0.008, 0.055, 0.011), color: 0xe0b878, matrix: xf(0.0055, 0, 0, 0, 0, -0.05) }, { geo: new THREE.BoxGeometry(0.022, 0.007, 0.014), color: 0x8a95a2, matrix: xf(0, 0.006, 0) }], 1),
  ticket: () => made([{ geo: new THREE.BoxGeometry(0.115, 0.052, 0.0024), color: 0xf6e3a8, matrix: xf(0.052, 0, 0) }, { geo: new THREE.BoxGeometry(0.115, 0.012, 0.003), color: 0xd8473a, matrix: xf(0.052, 0.014, 0) }, { geo: new THREE.BoxGeometry(0.05, 0.006, 0.003), color: 0x4a4038, matrix: xf(0.04, -0.01, 0) }], 1),
  /** Brass pliers: the jaws are 0.13 over the thumb. */
  clipper: () => made([{ geo: tube([[0.012, -0.06, 0], [0.016, -0.02, 0], [0.012, 0.03, 0], [0.002, 0.06, 0]], 0.0062), color: 0xd9a441 }, { geo: tube([[-0.014, -0.062, 0], [-0.02, -0.02, 0], [-0.014, 0.03, 0], [-0.002, 0.06, 0]], 0.0062), color: 0xd9a441 }, { geo: cyl(0.011, 0.011, 0.016, 9).rotateX(Math.PI / 2), color: 0xf6dc8a, matrix: xf(0, 0.06, 0) }, { geo: new THREE.BoxGeometry(0.018, 0.06, 0.013), color: 0xb8c2cc, matrix: xf(0.011, 0.098, 0, 0, 0, -0.08) }, { geo: new THREE.BoxGeometry(0.014, 0.06, 0.013), color: 0x9aa4b0, matrix: xf(-0.011, 0.098, 0, 0, 0, 0.08) }], 1.2),
  bit: () => new THREE.Mesh(cyl(0.006, 0.006, 0.002, 7).rotateX(Math.PI / 2), toon(0xf6e3a8)),
  /** The form, as long as it has to be for these hands: from the top edge (y 0) down `tall` metres and along the floor. */
  form: (tall) => { const L = [], n = 34, long = tall + 0.72, p = [], c = [], idx = [], K = new THREE.Color(), w = 0.115; const at = (s) => { const bend = tall - 0.1; if (s < bend) return [-s, 0.035 * S(s * 5) * (s / bend)]; const a = Math.min(Math.PI / 2, (s - bend) / 0.16 * Math.PI / 2 * 0.64), r = s - bend; if (r < 0.16 * 1.0) return [-bend - 0.1 * S(a), 0.1 * (1 - C(a)) + 0.0]; const f = r - 0.16; return [-tall + 0.004 + 0.018 * pos(S(f * 14)), 0.1 + f]; };
    for (let i = 0; i <= n; i++) { const s = i / n * long, [y, z] = at(s); L.push([y, z]); for (const x of [-w, w]) { p.push(x, y, z); K.set(0xfaf4e2); c.push(K.r, K.g, K.b); } if (i) { const a = i * 2; idx.push(a - 2, a - 1, a, a - 1, a + 1, a); } } const lines = []; for (let i = 0; i < 46; i++) { const s = 0.05 + i * (long - 0.1) / 46, [y, z] = at(s), [y1, z1] = at(s + 0.006), dy = y1 - y, dz = z1 - z, m = Math.hypot(dy, dz) || 1, ny = -dz / m, nz = dy / m, k = i % 7 === 0 ? 0.045 : 0.09 - 0.012 * ((i * 5) % 4), back = [1, -1]; for (const sd of back) { const base = p.length / 3; for (const [x, o] of [[-0.095, 0], [-0.095 + 2 * k, 0], [-0.095, 1], [-0.095 + 2 * k, 1]]) { p.push(x * sd, y + dy * o + ny * 0.0022 * sd, z + dz * o + nz * 0.0022 * sd); K.set(i % 7 === 0 ? 0xb4566a : 0x6a7488); c.push(K.r, K.g, K.b); } idx.push(base, base + 1, base + 2, base + 1, base + 3, base + 2); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(idx); g.computeVertexNormals(); const m = new THREE.Mesh(g, toon(0xffffff, { vertexColors: true, side: THREE.DoubleSide })), roll = made([{ geo: cyl(0.02, 0.02, w * 2, 10).rotateZ(Math.PI / 2), color: 0xf0e6cc, matrix: xf(0, -tall + 0.02, long - tall + 0.03) }], 1.2); m.add(roll); return m; },
};

export function minting(k) {
  const { r, st, d, size, thigh, POSE, SAY, add, arm, hand, leg, stand, breathe, glance, habit, ebb, rest, on, hang, stance, carry, clasped, belt, behind } = k, up = (t) => lerp(d.hipY, d.neckY, t), T = () => r.time, talk = () => r.cur.name === 'talk';
  const fist = (b, w, q, c, p = c) => { const s = SIDE[q]; for (const [n, x] of [['curl', c], ['point', p]]) { const o = b[n + q].rotation; o.z += (-s * x * 2.05 - o.z) * w; } }, shut = (v) => { if (r.face) r.face.lid = Math.max(r.face.lid, v); }, gape = (v) => { if (r.face) r.face.gape = Math.max(r.face.gape, v); }, lift = (b, w, y) => { for (const q of LR) b['sh' + q].position.y += y * size * w; };
  const hold = (slot, w, bone, p, elbow, fingers, thumb) => { rest(slot, w, bone, p, elbow, fingers, thumb, 0.05); r.hold[slot].out = 0.036; };
  /** One arm over the other on the breast: the left hand is out of sight under the right arm, the right one lies on the left. slots: which holds to use. */
  const cross = (b, w, L = 'L', R = 'R') => {
    const y = up(0.62), z = Math.max(r.girth(y, 0), r.girth(up(0.5), 0)); b.shL.position.z += 0.02 * size * w; b.shR.position.z += 0.03 * size * w;
    rest(L, w, 'chest', [-d.shX * 0.52, y - 0.028 * size, z + 0.034], [0.85, -0.55, 0.25], [-0.93, 0.16, -0.22], [0.1, 0.95, 0.2], 0.05); r.hold[L].self = true; fist(b, w, 'L', 0.22, 0.18);
    rest(R, w, 'chest', [-d.shX * 0.74, y + 0.03 * size, z + 0.052 + 0.03 * d.hand], [0.85, -0.5, 0.35], [-0.9, 0.24, -0.3], [0.12, 0.93, 0.25], 0.05); r.hold[R].self = true; fist(b, w, 'R', 0.3, 0.24);
  };
  Object.assign(POSE, {
    /** Miss Topping: heels together, up on her toes, and a hand to the tower. It has never fallen. She has never quite believed it. */
    topping(b, t, w) {
      const g = talk() || r.pile ? 0 : habit(7.5, 2.4, 2), tip = habit(5.2, 1.0, 4); stand(b, w, 0.35 * ebb(7), { sway: 0.022, roll: 0.035, apart: 0.95, toes: [0.34, 0.34], heel: 0.04, lift: [0.5 * tip, 0.5 * tip] }); glance(b, w, 1.2 * (1 - g)); add(b.chest, -0.06 * w); add(b.head, (-0.03 - 0.08 * g) * w, 0, 0.02 * ebb(5) * w);
      const y = up(0.3), z = r.girth(y, 0) + 0.03; for (const q of LR) { rest(q, w, 'spine', [0.03, y + (q === 'L' ? 0.014 : 0), z + (q === 'L' ? 0.034 : 0)], [0.95, -0.35, 0.1], [-0.82, -0.52, 0.12], [0.05, 0.72, 0.66], 0.05); hand(b, w, q, 0.2, 0.14); }
      if (g > 0) { b.shR.position.y += 0.03 * size * g * w; rest('R2', w * g, 'head', [0.17, d.chin + 0.93 * d.hd + 0.006 * S(T() * 9), d.headZ + 0.02], [0.9, 0.15, -0.2], [-0.25, 0.96, 0.1], [0.05, -0.1, 0.99], 0.06); fist(b, w * g, 'R', 0.16, 0.1); }
    },
    /** Gaffer Nay: arms crossed, chin up, a good firm stand on whatever other people call it. Every so often he shakes his head at something he has thought of, and it does him good. */
    nay(b, t, w) {
      const g = talk() ? 0 : habit(8, 2.2, 1), rock = wave(T(), 0.23); stand(b, w, 0.2 * ebb(15), { sway: 0.018, roll: 0.03, tip: 0.02 * rock, back: -0.01 * rock, apart: 1.5, toes: [0.42, 0.42], heel: 0, lift: [0.14 * pos(rock), 0.14 * pos(rock)] }); glance(b, w, 0.7 * (1 - g)); add(b.spine, -0.03 * w); add(b.chest, -0.05 * w); add(b.neck, -0.05 * w); add(b.head, -0.05 * w, 0.24 * S(T() * PI2 * 0.95) * g * w, 0.03 * ebb(9) * w); cross(b, w); if (g > 0.3) shut(0.5);
    },
    /** Mrs. Sterling: leaning a little towards you, whoever you are, and nodding before you have said it. */
    gracious(b, t, w) {
      const n = pos(S(T() * PI2 * 0.62)) * (0.4 + 0.6 * sm(-0.2, 0.5, wave(T(), 0.13))); stand(b, w, 0.4 * ebb(16), { sway: 0.026, roll: 0.04, tip: 0.05, apart: 0.95, ahead: [0.06, -0.02], toes: [0.2, 0.28], heel: 0.08 }); glance(b, w, 0.5); add(b.spine, 0.07 * w); add(b.chest, 0.05 * w); add(b.neck, 0.02 * w); add(b.head, (-0.08 + 0.13 * n) * w, 0.04 * w, 0.12 * w);
      const y = up(0.46), z = r.girth(y, 0) + 0.04; rest('L', w, 'spine', [0.03, y - 0.02, z], [0.9, -0.5, 0.1], [-0.86, -0.18, 0.45], [0.35, 0.3, 0.85], 0.05); rest('R', w, 'spine', [0.02, y + 0.012, z + 0.03], [0.9, -0.5, 0.1], [-0.8, -0.35, 0.45], [0.1, 0.72, 0.65], 0.05); hand(b, w, 'L', 0.24, 0.16); hand(b, w, 'R', 0.26, 0.2);
    },
    /** Tuppence: at his post. One hand behind him, the gloved one where the lever would be; and he looks up at the floors. */
    liftboy(b, t, w) {
      const g = talk() ? 0 : habit(6.5, 2.8, 1), tip = habit(9, 1.2, 5); stand(b, w, 0.2 * ebb(12), { sway: 0.016, roll: 0.025, tip: -0.02, apart: 1.05, toes: [0.36, 0.36], heel: 0, lift: [0.5 * tip, 0.5 * tip] }); glance(b, w, 0.8 * (1 - g)); add(b.chest, -0.07 * w); add(b.head, (-0.05 - 0.26 * g) * w, 0.12 * g * w, -0.05 * w); behind(b, w, 'L', 1, belt + 0.02, 0.03); hand(b, w, 'L', 0.4);
      rest('R', w, 'chest', [d.shX + 0.05 * size, up(0.52) + 0.012 * ebb(4), 0.25 * size], [0.8, -0.8, -0.3], [-0.05, 0.1, 0.98], [-0.86, 0.45, 0.1], 0.04); r.hold.R.self = true; fist(b, w, 'R', 0.7, 0.62);
    },
    /** Mrs. Oyler: the can on her right, a fist in her side, and she listens. Something squeaks. Two drops, and it does not. */
    oiler(b, t, w) {
      const g = talk() ? 0 : habit(9.5, 3.4, 3), l = habit(9.5, 2.2, 5.6); stand(b, w, -0.3 + 0.35 * ebb(17), { sway: 0.03, roll: 0.05, apart: 1.25, toes: [0.3, 0.34], heel: 0.08 }); glance(b, w, 0.8 * (1 - l) * (1 - g)); add(b.chest, -0.03 * w); add(b.head, (0.02 + 0.12 * g) * w, (0.28 * l - 0.12 * g) * w, (0.05 + 0.14 * l) * w); r.oiled = g;
      rest('L', w, 'hips', on('L', belt - 0.01, 1.3, 0.016), [0.9, 0.1, -0.55], [-0.2, -0.6, 0.78], [-0.05, 0.8, 0.55]); hand(b, w, 'L', 0.9);
      hang(b, w * (1 - g), 'R', 0.02 * ebb(17), 0.42, 0.06, 0.95); if (g > 0) { rest('R2', w * g, 'body', [0.2 * size, up(0.5), 0.3 * size], [0.85, -0.6, -0.3], [0.1, 0.12, 0.98], [-0.5, 0.86, 0], 0.05); } fist(b, w, 'R', 0.95, 0.92);
    },
    /** Clemency at the Mint: she goes over her buttons, one after another, with a thumb. They are quite clean. */
    buttons(b, t, w) {
      const c = (T() * 0.16) % 1, i = Math.min(4, Math.floor(c * 5)), f = sm(0, 0.3, c * 5 - i), v = [0.74, 0.62, 0.5, 0.38, 0.26], y = up(lerp(i ? v[i - 1] : 0.26, v[i], f)), rub = 0.007 * S(T() * 11) * f, u = talk() ? 0.4 : 1; stand(b, w, 0.45 * ebb(18), { sway: 0.024, roll: 0.04, apart: 0.95, ahead: [0.04, -0.02], toes: [0.16, 0.24], heel: 0.1 }); glance(b, w, 0.6); add(b.neck, 0.05 * w); add(b.head, 0.09 * u * (1 - 0.8 * r.lookW) * w, 0, 0.05 * w);
      const z = r.girth(y, 0) + 0.02, y1 = up(0.26), z1 = r.girth(y1, 0) + 0.022; rest('R', w, 'chest', [-0.012 + rub, y, z], [0.9, -0.5, 0.1], [-0.72, -0.15, -0.45], [-0.1, 0.8, 0.3], 0.082); fist(b, w, 'R', 0.42, 0.3); rest('L', w, 'spine', [0.03, y1, z1], [0.95, -0.25, 0], [-0.9, -0.3, 0.05], [0, 0.6, 0.8], 0.05); hand(b, w, 'L', 0.2, 0.14);
    },
    /** Mr. Overy: his fingers play on anything. Just now, on himself. */
    keys(b, t, w) {
      const s = 0.5 * ebb(23); stand(b, w, s, { sway: 0.034, roll: 0.05, apart: 1.0, ahead: [0.05, -0.03], toes: [0.2, 0.3], heel: 0.14 }); glance(b, w, 0.5); add(b.spine, 0.04 * w); add(b.neck, 0.06 * w); add(b.head, (0.08 + 0.03 * wave(T(), 0.5)) * w, 0, (0.09 + 0.05 * wave(T(), 0.25)) * w); const y = up(0.34);
      for (const [i, q] of LR.entries()) { const run = S(T() * 5.2 + i * 2) * pos(wave(T(), 0.21, i * 1.4)); rest(q, w, 'spine', on(q, y + 0.012 * wave(T(), 0.4, i), 0.42 + 0.1 * wave(T(), 0.17, i * 2), 0.03), [0.9, -0.3, -0.1], [-0.5, -0.45, 0.62], [-0.55, 0.75, 0.2], 0.06); hand(b, w, q, 0.34 + 0.2 * run, 0.24 - 0.2 * run); }
    },
    /** Mr. Punch: upright. One hand behind his back, the punch in the other; click, click, in time with the rails. */
    punctual(b, t, w) {
      const g = talk() ? 0 : habit(11, 2.2, 3), c = (T() * 1.1) % 2.6; r.nip = pos(S(sm(0, 0.35, c) * Math.PI)) + pos(S(sm(0.5, 0.85, c) * Math.PI)); stand(b, w, 0.12 * ebb(20), { sway: 0.012, roll: 0.016, apart: 0.95, toes: [0.32, 0.32], heel: 0 }); glance(b, w, 0.7 * (1 - g)); add(b.chest, -0.05 * w); add(b.spine, 0.14 * g * w); add(b.neck, 0.1 * g * w); add(b.head, (-0.03 + 0.12 * g) * w); behind(b, w, 'L', 1, belt + 0.02, 0.03); hand(b, w, 'L', 0.36);
      rest('R', w, 'chest', [0.09 * size, up(0.5), r.girth(up(0.5), 0.3) + 0.07], [0.85, -0.7, -0.2], [-0.35, 0.02, 0.92], [-0.75, 0.6, -0.3], 0.04); fist(b, w, 'R', 0.8 + 0.12 * r.nip, 0.76 + 0.12 * r.nip);
    },
    /** Bertie Small, five today: the jumper pulled down over his hands, one foot on the other, and he can't wait. */
    five(b, t, w) {
      const g = habit(4.4, 1.3, 1), h = Math.abs(S(T() * PI2 * 1.6)) * g, s = wave(T(), 0.33); stand(b, w, 0.4 * s, { sway: 0.03, roll: 0.05, turn: 0.22 * s, apart: 1.15, toes: [-0.08, 0.1], heel: 0.05, lift: [0.5 * h, 0.5 * h] }); r.hop += 0.03 * h * w; glance(b, w, 1.3); add(b.head, -0.06 * w, -0.1 * s * w, 0.07 * s * w); const y = up(0.12); lift(b, w, 0.03 + 0.02 * h);
      for (const q of LR) { rest(q, w, 'hips', [0.055, y - 0.012 * h, r.girth(y, 0.3) + 0.02], [0.95, -0.2, -0.2], [-0.35, -0.9, 0.05], [-0.2, 0.1, 0.95], 0.05); hand(b, w, q, 0.85, 0.8); }
    },
    /** Certainly: one white glove shows you the way, wherever you were going; the other is behind his back. A small bow, for nothing. */
    greet(b, t, w) {
      const g = talk() ? 0 : habit(7, 2.4, 2); stand(b, w, 0.3 * ebb(13), { sway: 0.024, roll: 0.035, tip: 0.03 + 0.08 * g, apart: 0.95, ahead: [0.07, -0.02], toes: [0.34, 0.24], heel: 0.05 }); glance(b, w, 0.8 * (1 - g)); add(b.spine, 0.14 * g * w); add(b.chest, (-0.04 + 0.08 * g) * w); add(b.neck, -0.04 * g * w); add(b.head, (0.02 - 0.08 * g) * w, 0, 0.09 * w); behind(b, w, 'L', 1, belt + 0.03, 0.03); hand(b, w, 'L', 0.3);
      rest('R', w, 'chest', [d.shX + (0.12 + 0.06 * g) * size, up(0.36), 0.28 * size], [0.7, -0.85, -0.35], [0.62, 0.06, 0.78], [0.72, 0.42, -0.55], 0.03); r.hold.R.self = true; fist(b, w, 'R', 0.08, 0.02);
    },
    /** A tray round the neck, both hands under its corners; a sample is always just being offered. */
    tray(b, t, w) {
      const s = wave(T(), 0.4), y = up(0.34); stand(b, w, 0.5 * s, { sway: 0.028, roll: 0.045, turn: 0.1 * s, apart: 1.05, toes: [0.2, 0.2], heel: 0.1 }); glance(b, w, 1.1); add(b.head, -0.02 * w, 0, 0.08 * s * w); for (const q of LR) { hold(q, w, 'spine', [0.155 * size, y, r.girth(y, 0) + 0.105 * size], [0.95, -0.4, -0.35], [-0.12, 0.1, 0.95], [0.4, 0.9, -0.1]); fist(b, w, q, 0.72, 0.66); }
    },
    /** All bows. Both hands on the knob of a stick, and there he goes again. */
    bows(b, t, w) {
      const c = (T() + 1) % 4.2, g = sm(0, 0.7, c) * (1 - sm(1.5, 2.5, c)) * (talk() ? 0.4 : 1); stand(b, w, 0.2 * ebb(11), { sway: 0.014, roll: 0.02, tip: 0.04 + 0.14 * g, back: 0.05 * g, apart: 0.95, toes: [0.3, 0.3], heel: 0 }); glance(b, w, 0.7 * (1 - g)); add(b.spine, 0.2 * g * w); add(b.chest, 0.1 * g * w); add(b.neck, -0.02 * w); add(b.head, (-0.04 + 0.05 * g) * w, 0, 0.04 * w);
      const y = up(0.5), z = r.girth(y, 0) + 0.03; rest('R', w, 'chest', [0.0, y, z], [0.9, -0.4, 0.2], [-0.94, 0.12, -0.1], [0.05, 0.92, 0.3], 0.05); hand(b, w, 'R', 0.12, 0.06); behind(b, w, 'L', 1, belt + 0.03, 0.03); hand(b, w, 'L', 0.32);
    },
    /** Loose Change: a hand on the rope over the shoulder, and always a look at what is above, because that is where it will come from. */
    rail(b, t, w) {
      const g = talk() ? 0 : habit(8.5, 2.6, 2); stand(b, w, -0.35 + 0.35 * ebb(14), { sway: 0.036, roll: 0.055, apart: 1.2, ahead: [0.06, -0.03], toes: [0.3, 0.24], heel: 0.14 }); glance(b, w, 1 - g); add(b.chest, -0.05 * g * w); add(b.head, -0.3 * g * w, 0.12 * g * w, 0.04 * w); hang(b, w, 'L', 0.03 * ebb(9), 0.34);
      rest('R', w, 'chest', [d.shX * 0.62, up(0.82), r.girth(up(0.82), 0.5) + 0.03], [0.8, -0.85, 0], [-0.35, 0.86, -0.15], [-0.8, -0.3, 0.3], 0.05); hand(b, w, 'R', 0.86, 0.82);
    },
  });
  Object.assign(SAY, { topping: ['R', 0.13, 0.66, 0.27, [0.25, 0.8, 0.5], [-0.75, 0.4, -0.35], 0.3, 2.1], nay: ['R', 0.06, 0.6, 0.28, [0.02, 0.9, 0.4], [-0.95, 0.1, 0.1], 0.9, 0.7], gracious: ['R', 0.1, 0.42, 0.32, [0.25, 0.14, 0.95], [0.92, 0.3, -0.15], 0.1, 0.9], liftboy: ['R', 0.14, 0.74, 0.25, [0.15, 0.9, 0.35], [-0.9, 0.1, -0.2], 0.62, 1.5], oiler: ['L', 0.14, 0.42, 0.31, [0.4, 0.2, 0.9], [0.85, 0.45, -0.25], 0.14, 1.2], buttons: ['R', 0.08, 0.44, 0.3, [0.2, 0.2, 0.95], [0.9, 0.35, -0.2], 0.12, 0.8], keys: ['R', 0.12, 0.5, 0.33, [0.3, 0.05, 0.95], [0.3, 0.9, -0.2], 0.2, 1.1], punctual: ['L', 0.08, 0.4, 0.3, [0.15, 0.2, 0.96], [0.88, 0.42, -0.2], 0.1, 0.6], five: ['L', 0.2, 0.72, 0.24, [0.5, 0.7, 0.45], [0.4, 0.5, -0.7], 0.05, 2.0], greet: ['R', 0.16, 0.42, 0.32, [0.45, 0.14, 0.88], [0.8, 0.45, -0.35], 0.06, 1.2], tray: ['R', 0.1, 0.6, 0.3, [0.2, 0.35, 0.9], [0.85, 0.4, -0.25], 0.2, 1.3], bows: ['R', 0.1, 0.5, 0.28, [0.25, 0.3, 0.9], [0.85, 0.45, -0.25], 0.08, 0.9], rail: ['L', 0.15, 0.46, 0.3, [0.4, 0.2, 0.88], [0.7, 0.6, -0.3], 0.14, 1.3] });

  // ---- anybody, on their feet or on a chair
  const act = {
    crossed(b, t, w) { const u = sm(0.05, 0.6, t); add(b.chest, -0.03 * u * w); add(b.neck, -0.02 * u * w); add(b.head, -0.03 * u * w, 0, 0.04 * u * w); cross(b, w * u, 'L2', 'R2'); },
    clap(b, t, w) {
      const u = sm(0.05, 0.5, t), c = t % 4.4, go = 1 - sm(2.6, 2.9, c), x = go * (0.5 + 0.5 * C(c * PI2 * 2.3)), y = up(0.64), z = r.girth(up(0.64), 0) + 0.16 * size; r.clapped = 1 - x; add(b.spine, 0.02 * u * w); add(b.head, (0.03 + 0.03 * x) * u * w, 0, 0.09 * u * w); lift(b, w, 0.012 * u);
      rest('L2', w * u, 'chest', [0.012, y - 0.012 * size, z], [0.85, -0.7, -0.15], [-0.42, 0.62, 0.66], [0.3, 0.72, -0.62], 0.05); rest('R2', w * u, 'chest', [-0.004 + 0.085 * size * x, y + (0.004 + 0.02 * x) * size, z + 0.006], [0.85, -0.65, -0.15], [-0.62 + 0.3 * x, 0.52, 0.58], [0.12, 0.74, -0.66], 0.06); for (const q of LR) fist(b, w * u, q, 0.1, 0.05);
    },
    punch(b, t, w) {
      const u = sm(0.05, 0.6, t), c = pos(t - 0.6) % 3.6, come = sm(0.1, 0.6, c) * (1 - sm(1.2, 1.7, c)), nip = sm(0.7, 0.85, c) * (1 - sm(0.95, 1.1, c)), blow = sm(1.8, 2.1, c) * (1 - sm(2.5, 2.8, c)), y = up(0.6), z = 0.33 * size; r.punched = c > 0.8 ? 1 : 0; r.nip = nip; add(b.spine, 0.03 * u * w); add(b.chest, 0.04 * u * w); add(b.neck, (0.08 + 0.05 * blow) * u * w); add(b.head, (0.16 + 0.03 * come - 0.02 * blow) * u * w, 0.03 * u * w, 0.04 * u * w); gape(0.35 * blow);
      rest('L2', w * u, 'chest', [0.085, y + 0.02 * blow, z], [0.85, -0.7, -0.15], [-0.62, 0.32, 0.7], [-0.35, 0.92, -0.1], 0.075); fist(b, w * u, 'L', 0.62, 0.5); hold('R2', w * u, 'chest', [lerp(0.24, 0.128, come), y + lerp(-0.07, 0.004, come), z + 0.004], [0.9, -0.55, -0.25], [0.12, 0.0, 0.99], [-0.98, 0.18 + 0.12 * (1 - come), 0.1]); fist(b, w * u, 'R', 0.8 + 0.12 * nip, 0.78 + 0.12 * nip);
    },
    longform(b, t, w) {
      const u = sm(0.05, 0.7, t), c = pos(t - 0.7) % 9, down = sm(0.3, 6.2, c) * (1 - sm(6.8, 7.8, c)), sigh = sm(6.3, 6.8, c) * (1 - sm(7.4, 8.4, c)), y = up(0.7), z = 0.35 * size, tick = 0.05 * S(c * 7) * (down < 0.98 ? 1 : 0); r.reading = down; add(b.spine, (0.02 + 0.14 * down) * u * w); add(b.chest, (0.03 + 0.14 * down - 0.08 * sigh) * u * w); add(b.neck, 0.08 * down * u * w); add(b.head, (0.06 + 0.3 * down - 0.2 * sigh) * u * w, tick * u * (1 - r.lookW) * w, 0.05 * sigh * u * w); lift(b, w, 0.02 * sigh * u);
      for (const q of LR) { rest(q + '2', w * u, 'chest', [0.108, y, z], [0.85, -0.75, -0.2], [-0.45, 0.42, 0.72], [-0.6, 0.55, -0.45], 0.085); fist(b, w * u, q, 0.6, 0.5); }
    },
  };
  for (const [n, f] of Object.entries(act)) for (const [pre, under] of [['', 'idle'], ['sit', 'sit'], ['chair', 'chair']]) r.clip(pre + n, (b, t, c, w) => { r.anims[under](b, t, c, w); f(b, t, w); if (pre === 'sit' && n !== 'crossed') for (const q of ['L2', 'R2']) r.hold[q].at.y += 0.11 * size; /* over the knees */ }, Infinity);

  // ---- on their feet, each at its own thing
  r.clip('ladder', (b, t, _c, w) => {
    const u = sm(0, 0.5, t), g = sm(0, 0.12, S(t * PI2 / 6.5)) * S(t * PI2 * 1.4) * 0.5, y = Math.min(1.5, up(0.86)), near = pos(LADDER.z - Math.sqrt(Math.max(0.01, (0.93 * (d.up + d.fo)) ** 2 - (LADDER.x - d.shX) ** 2 - (0.12 * size) ** 2)) - 0.03) /* short arms stand closer */; b.body.position.z += near * w; breathe(b, T(), w); stand(b, w, 0.15 * g, { sway: 0.02, roll: 0.02, tip: 0.03, back: -0.02 * size, apart: 1.35, ahead: [0.18, -0.16], toes: [0.1, 0.36], heel: 0.02 }); add(b.spine, 0.02 * w); add(b.chest, -0.06 * u * w); add(b.neck, -0.12 * u * w); add(b.head, (-0.36 + 0.05 * wave(t, 0.2)) * u * w, 0.1 * wave(t, 0.13) * w, 0.04 * g * w);
    for (const q of LR) { hold(q, w * u, 'body', [LADDER.x + 0.004 * g, y + (q === 'L' ? 0.12 : -0.1) * size, LADDER.z - near], [0.9, -0.6, -0.3], [-0.4, 0.04, 0.92], [0.04, 1, 0.02]); fist(b, w * u, q, 0.92, 0.9); }
  }, Infinity);
  r.clip('wash', (b, t, _c, w) => {
    const u = sm(0.05, 0.5, t), c = pos(t - 0.4) % 6, huff = sm(0.1, 0.5, c) * (1 - sm(1.0, 1.4, c)), rub = sm(1.3, 1.6, c), a = c * PI2 * 0.85, y0 = Math.min(PANE.y, d.shY + 0.04), wide = lerp(0.06, 0.15, 0.5 + 0.5 * S(c * 1.1)) * size, near = pos(PANE.z - 0.86 * (d.up + d.fo) - 0.02), x = 0.07 * size + wide * C(a) * rub, y = y0 + wide * 0.8 * S(a) * rub; r.rubbed = rub;
    breathe(b, T(), w); stand(b, w, -0.35 * C(a) * rub, { sway: 0.025, roll: 0.03, tip: 0.05, back: -near - 0.06 * huff * size, apart: 1.2, ahead: [0.1, -0.12], toes: [0.12, 0.36], heel: 0.1 }); add(b.spine, 0.04 * w, -0.05 * C(a) * rub * w); add(b.chest, 0.03 * w, -0.06 * C(a) * rub * w); add(b.head, (-0.02 - 0.06 * S(a) * rub) * w, (0.08 - 0.12 * C(a) * rub) * w, 0.07 * huff * w); gape(0.7 * huff); b.shR.position.z += 0.03 * size * w;
    rest('R', w * u, 'body', [x, y, PANE.z - 0.022], [0.75, -0.8, -0.1], [-0.12, 0.98, 0.06], [-0.98, -0.1, 0.02], 0.05); fist(b, w * u, 'R', 0.04, 0.0); hang(b, w, 'L', 0, 0.4, 0.04, 0.4);
  }, Infinity);
  r.clip('pegup', (b, t, _c, w) => {
    const c = t % 6, near = pos(LINE.z - 0.8 * (d.up + d.fo)), p1 = sm(0.0, 0.5, c) * (1 - sm(1.8, 2.3, c)), p2 = sm(1.0, 1.25, c), st1 = sm(1.9, 2.4, c), rise = sm(2.2, 3.7, c), away = sm(4.3, 5.2, c), nip = Math.max(S(sm(0.55, 0.95, c) * Math.PI), S(sm(1.35, 1.75, c) * Math.PI)), top = LINE.y + 0.5 * size * rise; r.pegged = { c, rise, away }; const eye = lerp(0.24, -0.16, rise * (1 - away));
    breathe(b, T(), w); stand(b, w, lerp(0.4, -0.4, p2) * (1 - st1), { sway: 0.03, roll: 0.04, tip: 0.06, back: -near, apart: 1.2, ahead: [0.06, -0.05], toes: [0.2, 0.3], heel: 0.1 + 0.3 * rise * (1 - away) }); add(b.spine, 0.05 * (1 - rise) * w); add(b.chest, lerp(0.06, -0.05, rise) * w); add(b.head, eye * w, lerp(0.12, -0.12, p2) * (1 - st1) * w + 0.3 * away * (1 - sm(5.3, 5.9, c)) * w);
    // two pegs, then both palms up the cloth, then the line runs on to the left and there is the next one
    const x = lerp(0.17, -0.17, p2) * size; for (const q of LR) { const s = SIDE[q], down = sm(4.2, 4.6, c), sx = s * lerp(0.15, 0.17, rise) * size; const px = lerp(x + s * 0.028, sx, st1) * s + (away * (q === 'L' ? 0.1 : 0) * (1 - sm(5.2, 5.8, c))), y = lerp(LINE.y + 0.02, top, st1 * (1 - down)); rest(q, w, 'body', [px, y, LINE.z - 0.03 - 0.02 * down], [0.85, -0.65, -0.15], [lerp(-0.5, -0.05, st1), lerp(0.25, 0.92, st1), lerp(0.8, 0.35, st1)], [lerp(-0.6, -0.98, st1), 0.3, -0.1], lerp(0.085, 0.05, st1)); fist(b, w, q, lerp(0.55 + 0.12 * nip, 0.08, st1 * (1 - down)), lerp(0.42 + 0.14 * nip, 0.04, st1 * (1 - down))); }
  }, Infinity);
  r.clip('button', (b, t, _c, w) => {
    const c = t % 7, one = sm(0.15, 0.6, c) * (1 - sm(1.0, 1.5, c)), two = sm(4.2, 4.5, c) * (1 - sm(5.4, 5.8, c)), tap = two * pos(S((c - 4.5) * PI2 * 1.6)), on1 = Math.max(one, two), press = Math.max(sm(0.5, 0.65, c) * (1 - sm(0.85, 1.0, c)), tap), wait = sm(1.5, 2.1, c) * (1 - sm(3.8, 4.2, c)), near = pos(BUTTON.z - 0.95 * (d.up + d.fo)) * on1; r.pressed = press; breathe(b, T(), w);
    stand(b, w, -0.25 - 0.2 * on1 + 0.5 * wait, { sway: 0.03, roll: 0.045, turn: -0.12 * on1, back: -near - 0.02 * on1 * size, apart: 1.1, ahead: [0.02, 0.06 * on1], toes: [0.24, 0.24], heel: 0.1, lift: [0.4 * wait * pos(S(T() * PI2 * 1.5)), 0] }); add(b.chest, 0, -0.1 * on1 * w); add(b.neck, -0.08 * wait * w); add(b.head, (0.08 * on1 - 0.3 * wait) * w, -0.2 * on1 * w, 0.05 * wait * w); hang(b, w, 'L', 0, 0.34); hang(b, w, 'R', 0, 0.34);
    if (on1 > 0) { rest('R2', w * on1, 'body', [-BUTTON.x, Math.min(BUTTON.y, d.shY + 0.16), BUTTON.z - 0.03 + 0.022 * press], [0.75, -0.8, -0.2], [-0.05, 0.05, 0.99], [-0.97, 0.12, 0.05], 0.118); fist(b, w * on1, 'R', 0.9, 0.02); }
  }, Infinity);
  r.fear = 0.5; r.clip('armsout', (b, t, _c, w) => { // this far and no farther
    const u = sm(0.05, 0.9, t), f = r.fear * u, j = (h) => (S(T() * (37 + h * 5)) * 0.6 + S(T() * (23 + h * 7) + h) * 0.4) * f; breathe(b, T(), w, 1 + 2 * f); stand(b, w, 0.08 * ebb(5), { sway: 0.015, roll: 0.02, dip: (0.02 + 0.016 * f + 0.003 * j(1)) * size, apart: 1.75, toes: [0.2, 0.2], heel: 0, ahead: [0.05, -0.05] }); add(b.spine, -0.03 * u * w, 0, 0.008 * j(2) * w); add(b.chest, -0.06 * u * w, 0, 0.01 * j(3) * w); add(b.neck, -0.03 * w); add(b.head, (-0.04 - 0.04 * u) * w, 0, 0.012 * j(4) * w); lift(b, w, (0.02 + 0.014 * f) * u);
    for (const [i, q] of LR.entries()) { arm(b, w * u, q, -0.12 + 0.016 * j(5 + i), 1.42 + 0.03 * j(7 + i) - 0.06 * f, 0.16, 0, -0.1); hand(b, w * u, q, 0.05, 0.0, 0, -0.1 + 0.03 * j(9 + i)); arm(b, w * (1 - u), q, 0.05, 0.15, 0.3); }
  }, Infinity);

  // ---- sitting where one should not, and where one should
  r.clip('chandelier', (b, t, _c, w) => {
    const sw = wave(T(), 0.31), c = t % 7, sip = sm(2.2, 3.0, c) * (1 - sm(4.0, 4.8, c)), y0 = RING.seat + 0.085 * size; r.sipped = sip; breathe(b, T(), w); b.hips.position.y += (y0 - d.hipY) * w; b.hips.position.z -= 0.03 * size * w; add(b.hips, (-0.06 + 0.02 * sw) * w); add(b.spine, 0.1 * w); add(b.chest, 0.03 * w, 0, 0.05 * w); glance(b, w, 1 - sip); add(b.head, (-0.02 - 0.1 * sm(3.0, 3.4, c) * sip) * w, 0, 0.05 * w); shut(0.8 * sm(3, 3.3, c) * sip);
    for (const [i, q] of LR.entries()) leg(b, w, q, -1.42 + 0.05 * S(T() * 1.9 + i * 2.2), 1.28 + 0.3 * S(T() * 1.9 + i * 2.2), 0.35 + 0.15 * S(T() * 1.9 + i * 2.2 - 0.6), 0.07);
    hold('L', w, 'body', [RING.chain[0], y0 + d.shY - d.hipY + 0.04 * size, RING.chain[1] + 0.02], [0.8, -0.6, -0.5], [-0.35, 0.1, 0.9], [0.05, 1, 0.05]); fist(b, w, 'L', 0.92, 0.9); const m = y0 + d.chin - d.hipY; rest('R', w, 'body', [lerp(0.11, 0.045, sip) * size, lerp(y0 + 0.2 * size, m + 0.02 * d.hd, sip), lerp(0.3 * size, d.headZ + 0.56 * d.hd, sip)], [0.85, -0.7, -0.1], [-0.55, 0.05, 0.82], [0.1, 0.98, -0.1 * sip], 0.06); fist(b, w, 'R', 0.6, 0.5);
  }, Infinity);
  r.playing = 0.5; let score = 0; r.clip('piano', (b, t, c, w) => {
    const p = r.playing, v = 0.35 + 0.65 * p; score += r.wasDt * (0.7 + 0.8 * p); const s = score * PI2; r.anims.chair(b, t, c, w); add(b.spine, (0.08 + 0.08 * p * S(s * 0.25)) * w, 0, 0.05 * v * S(s * 0.125) * w); add(b.chest, 0.06 * w, 0.06 * v * S(s * 0.125) * w); add(b.neck, 0.05 * w); add(b.head, (0.1 + 0.07 * v * S(s * 0.5) - 0.3 * p * sm(0.6, 1, S(s * 0.0625))) * w, 0.1 * S(s * 0.125) * w, 0.1 * v * S(s * 0.125 + 1) * w); if (p < 0.7 && S(s * 0.0625) > 0.3) shut(0.8);
    for (const [i, q] of LR.entries()) { const go = S(s * 0.125 + i * 2.1), hit = pos(S(s * (i ? 1 : 0.5) + i)) ** 2, x = (0.17 + 0.13 * v * go) * size; rest(q, w, 'body', [x, PIANO.keys[0] + 0.035 + (0.012 + 0.07 * p * p) * hit, PIANO.keys[1] - 0.06], [0.85, -0.35, -0.4], [-0.06, -0.22, 0.97], [-0.98, 0.05, 0], 0.05); r.hold[q].self = true; fist(b, w, q, 0.26 + 0.12 * S(s * 2 + i), 0.26 - 0.14 * S(s * 2 + i)); }
  }, Infinity);

  // ---- no
  let no = 0; (r.early ||= []).push((_n, dt) => { no += ((r.no || 0) - no) * (1 - Math.exp(-6 * dt)); if (no > 0.01) { add(r.bones.neck, 0, 0.1 * S(T() * PI2 * 1.05) * no); add(r.bones.head, 0, 0.2 * S(T() * PI2 * 1.05 - 0.25) * no); } });

  // ---- nine hats
  if (st.kind === 'topping') {
    const tap = (b, t, w, a, z) => { const g = sm(0.1, a, t) * (1 - sm(z - 0.4, z, t)); b.shR.position.y += 0.035 * size * g * w; rest('R2', w * g, 'head', [0.16, d.chin + 0.98 * d.hd, d.headZ + 0.05], [0.9, 0.2, -0.2], [-0.3, 0.94, 0.15], [0.05, -0.1, 0.99], 0.07); fist(b, w * g, 'R', 0.3, 0.12); return g; };
    r.clip('hatchange', (b, t, c, w) => { r.anims.idle(b, t, c, w); const g = tap(b, t, w, 0.42, 1.7), hop = S(Math.PI * sm(0.36, 0.62, t)); add(b.head, 0.05 * g * w, 0, -0.1 * hop * w); add(b.spine, 0, 0, 0.03 * hop * w); if (t > 0.42 && !r.tossed) { r.tossed = true; if (r.nextHat) r.setHat(r.nextHat); else r.setHat(r.hatOrder?.()[1] || 'lift'); r.nextHat = null; } if (t < 0.3) r.tossed = false; }, 1.8);
    r.clip('hatoff', (b, t, c, w) => { r.anims.idle(b, t, c, w); const g = tap(b, t, w, 0.45, 1.4); add(b.neck, 0.1 * g * w, 0, 0.1 * g * w); add(b.head, 0.12 * g * w, 0, 0.12 * g * w); if (t > 0.5 && !r.tossed) { r.tossed = true; r.hatOff(); } if (t < 0.3) r.tossed = false; }, 1.5);
    /** With hats on it, the left arm is a hat stand. */
    r.early.push((n) => { const x = r.pileK = (r.pileK || 0) + (((r.pile || (n === 'hatoff' && r.cur.t > 0.1)) && !r.hookOn && !r.kiteOn ? 1 : 0) - (r.pileK || 0)) * Math.min(1, r.wasDt * 7); if (x > 0.01) { rest('L2', x, 'body', [0.26 * size, up(0.3), 0.27 * size], [0.7, -0.85, -0.2], [0.05, 0.02, 0.99], [0.98, 0.05, 0], 0.05); fist(r.bones, x, 'L', 0.1, 0.05); } });
  }

  // ---- what is in the hands
  const mesh = {}, get = (n, key = n, ...a) => { let m = mesh[key]; if (!m) { m = mesh[key] = MAKE[n](...a); r.root.add(m); if (r.shadow === false) r.setShadow?.(false); } m.visible = true; return m; }; let was = false;
  const PAIR = /(crossed|clap|punch|longform|ladder|wash|pegup|armsout|chandelier|piano)$/, B = r.bones.body, put = (m, g = 1) => { m.position.copy(_a).applyQuaternion(B.quaternion).add(B.position); m.quaternion.premultiply(B.quaternion); m.scale.setScalar(Math.max(0.001, g)); };
  const inHand = (m, q, x, y, z, g, turn = 0) => { carry(r.bones['hand' + q], B, _a.set(-SIDE[q] * x * d.hand, -y * d.hand, z * d.hand), m.quaternion); m.quaternion.multiply(_q.setFromEuler(_e.set(Math.PI / 2, 0, 0))); if (turn) m.quaternion.multiply(_q.setFromAxisAngle(_b.set(0, 1, 0), turn)); put(m, g); }, _b = V(), _c = V();
  r.after.push((n) => {
    for (const q in mesh) mesh[q].visible = false; if (r.meshes?.[1]?.visible === false) return; const t = r.cur.t, on1 = sm(0.08, 0.4, t), pair = PAIR.test(n) && !(st.kind === 'punctual' && /punch$/.test(n)) && n !== 'piano'; if (pair || was) for (const c of Object.values(r.things || {})) r.bones[c]?.scale.setScalar(pair ? 0.001 : 1); was = pair;
    if (n === 'chandelier') { const m = get('cup'); carry(r.bones.handR, B, _a.set(0.03 * d.hand, -0.075 * d.hand, 0), _q); _a.y -= 0.028; m.quaternion.setFromEuler(_e.set(-0.7 * r.sipped, 0, 0)); put(m, on1); }
    if (n === 'wash') { const m = get('rag'); carry(r.bones.handR, B, _a.set(0.03 * d.hand, -0.06 * d.hand, 0), _q); m.quaternion.identity(); _a.z -= 0.008; put(m, on1); m.rotation.z = r.time * 0.6; }
    if (n === 'pegup' && r.pegged) { const { c, rise, away } = r.pegged, m = get('washing'), x = 0.95 * away, g = sm(0.05, 0.4, c) * (1 - sm(4.9, 5.3, c)); m.position.set(x, LINE.y, LINE.z); m.quaternion.identity(); m.scale.set(Math.max(0.001, g) * size, Math.max(0.05, lerp(0.16, 1, rise)) * size * Math.max(0.01, g), size * (1 + 0.6 * S(r.time * 2) * rise)); for (const [i, a] of [[0, 0.7], [1, 1.5]]) { if (c < a - 0.15 || g < 0.3) continue; const p = get('peg', 'peg' + i); p.position.set(x + (i ? -0.17 : 0.17) * size, LINE.y + 0.004, LINE.z); p.quaternion.identity(); p.scale.setScalar(g); } }
    if (/punch$/.test(n)) {
      const own = st.kind === 'punctual', tk = get('ticket'); carry(r.bones.handL, B, _a.set(-0.03 * d.hand, -0.082 * d.hand, 0.012 * d.hand), _q); tk.quaternion.setFromEuler(_e.set(-0.35, 0, 0.06)); _c.copy(_a); _a.x -= 0.105; _a.y += 0.01; put(tk, on1); if (!own) inHand(get('clipper'), 'R', 0.034, 0.05, 0.004, on1);
      const c = pos(t - 0.6) % 3.6, f = c - 1.9; if (c > 0.85) { const o = get('bit'); o.position.copy(_c); o.position.x -= 0.09; o.position.z += 0.014; if (f > 0) { o.position.z += 0.5 * f; o.position.y += 0.1 * f - 1.2 * f * f; o.visible = f < 0.9; } o.position.applyQuaternion(B.quaternion).add(B.position); }
    }
    if (/longform$/.test(n)) { carry(r.bones.handL, B, _a.set(-0.032 * d.hand, -0.084 * d.hand, 0.01), _q); _b.copy(_a); carry(r.bones.handR, B, _a.set(0.032 * d.hand, -0.084 * d.hand, 0.01), _q); _a.lerp(_b, 0.5); _a.y += 0.035; _a.applyQuaternion(B.quaternion).add(B.position); const m = get('form', 'form', up(0.7) + 0.03); m.position.copy(_a); m.quaternion.identity(); const k0 = up(0.7) + 0.03; m.scale.set(on1, Math.max(0.05, _a.y / k0) * on1, on1); }
  });
}
