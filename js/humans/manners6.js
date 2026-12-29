// The Everleaf: how its people carry themselves, and everything that goes with not being able to leave. Laid over person.js in the same way as manners.js and its fellows.
//
// Clips everybody has, held until the next one is asked for (every one of them also as 'sit...' and 'chair...', like the gestures of manners3.js):
//   mend      handwork before the chest, like knitting: two needles and a strip of something bright        hammer    a blow every 0.9 s (rig.onHammer?.() at each) on something 0.4 m in front, at the hips
//   wave      a long wave. It gets slower and lower, and starts again                                       hanky     an enormous handkerchief to one eye, to the other, and then to the whole face
//   openhand  a closed hand held out, which opens from 1.2 s to 3 s: rig.opened 0..1                          hands     looks at their own two hands, inside and out
//   holdon    both fists on a rope or a rail 0.4 m in front, breast high                                    hug       arms round somebody whose root is 0.36 m in front; rig.hugY: how high the arms go (metres)
//   kneelhug  the same on one knee, for somebody small: root 0.42 m off
//   clutch    has your one hand in both of theirs, you stand 0.8 m in front                                 shoulder  a hand on the shoulder of somebody 0.5 m in front; rig.hugY: how high that is
//   sip       cup and saucer, a sip every now and then
// What they need for it they have in their hands by themselves; what else they carry is put away for as long as it takes both.
// rig.setStiff(0..1)   idle, talk and walk as stiff as nine years in one place
import * as THREE from 'three';
import { wave } from '../creatures/rig.js';
import { V, sm, lerp } from './kit.js';
import { ONE } from './manners5.js';
import { toon, addOutline, mergeColored, xf } from '../core/toon.js';

const PI2 = Math.PI * 2, S = Math.sin, C = Math.cos, pos = (x) => Math.max(0, x), LR = ['L', 'R'], SIDE = { L: 1, R: -1 }, _q = new THREE.Quaternion(), _a = V(), _b = V(), _e = new THREE.Euler();
const PAIR = /(mend|hands|holdon|hug|clutch|sip)$/;

const cyl = (a, b, h, n = 7) => new THREE.CylinderGeometry(a, b, h, n), box = (x, y, z) => new THREE.BoxGeometry(x, y, z), lathe = (p, n = 10) => new THREE.LatheGeometry(p.map(([x, y]) => new THREE.Vector2(x, y)), n);
const made = (parts, ink = 1.6) => addOutline(new THREE.Mesh(mergeColored(parts), toon(0xffffff, { vertexColors: true, side: THREE.DoubleSide })), ink);
/** A big piece of cotton, bunched at the top, where the hand is: its folds fan out below. */
export function hankyGeometry(w = 0.2, l = 0.37, col = 0xfdf9f0, edge = 0x5f8fc4) {
  const n = 20, T = [0, 0.18, 0.4, 0.66, 0.84, 0.84, 1], m = T.length - 1, p = [], c = [], idx = [], K = new THREE.Color(), corner = (a) => 0.8 + 0.28 * Math.abs(C(a * 2)) ** 2;
  for (let i = 0; i <= m; i++) for (let j = 0; j < n; j++) { const t = T[i], a = j / n * PI2, r = lerp(0.012, w * 0.5, t ** 0.8) * (1 + 0.34 * t * S(a * 5)); p.push(S(a) * r * 1.15, 0.045 * (1 - t) ** 3 - l * t * corner(a), C(a) * r * 0.6); K.set(i > 4 ? edge : col); c.push(K.r, K.g, K.b); }
  for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) { const a = i * n + j, b = i * n + (j + 1) % n; idx.push(a, a + n, b, b, a + n, b + n); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
const MAKE = {
  hammer: () => made([{ geo: cyl(0.0105, 0.0135, 0.3), color: 0xb07a44, matrix: xf(0, 0.07, 0) }, { geo: box(0.05, 0.046, 0.075), color: 0x59616c, matrix: xf(0, 0.22, 0.02) }, { geo: box(0.036, 0.034, 0.05), color: 0x8a95a2, matrix: xf(0, 0.22, 0.075) }, { geo: box(0.036, 0.012, 0.055), color: 0x59616c, matrix: xf(0, 0.226, -0.04, 0.3) }]),
  needle: () => made([{ geo: cyl(0.0042, 0.0042, 0.25, 5), color: 0xf0d890, matrix: xf(0, 0.05, 0) }, { geo: new THREE.SphereGeometry(0.011, 6, 4), color: 0xd9342f, matrix: xf(0, -0.075, 0) }], 1.2),
  /** What it is going to be is anybody's guess, but it is getting longer. */
  strip: () => made([0xe0563f, 0xf2c14a, 0x2f8f8c, 0xf4ead4, 0x8a5ab0].map((color, i) => ({ geo: box(0.13 + 0.006 * S(i * 2.1), 0.044, 0.014), color, matrix: xf(0.004 * S(i * 3), -0.03 - i * 0.043, 0.006 * S(i * 1.7), 0.05 * S(i * 2), 0, 0.03 * S(i * 5)) }))),
  hanky: () => addOutline(new THREE.Mesh(hankyGeometry(), toon(0xffffff, { vertexColors: true, side: THREE.DoubleSide })), 1.4),
  cup: () => made([{ geo: lathe([[0.001, 0], [0.018, 0], [0.032, 0.014], [0.04, 0.046], [0.036, 0.046], [0.034, 0.04], [0.001, 0.04]]), color: 0xfaf4e6 }, { geo: lathe([[0.0395, 0.026], [0.0415, 0.034], [0.041, 0.04]]), color: 0xd9563f }, { geo: new THREE.CircleGeometry(0.034, 10).rotateX(-Math.PI / 2), color: 0xa85a22, matrix: xf(0, 0.0405, 0) }, { geo: new THREE.TorusGeometry(0.014, 0.004, 4, 8), color: 0xfaf4e6, matrix: xf(0, 0.024, -0.044, 0, Math.PI / 2) }], 1.2),
  saucer: () => made([{ geo: lathe([[0.001, 0], [0.028, 0], [0.058, 0.012], [0.06, 0.016], [0.026, 0.006], [0.001, 0.006]], 12), color: 0xfaf4e6 }, { geo: lathe([[0.05, 0.0115], [0.0575, 0.0155]], 12), color: 0xd9563f }], 1.2),
};

export function leaving(k) {
  const { r, st, d, size, belt, POSE, SAY, add, arm, hand, stand, glance, habit, ebb, rest, on, hang, carry } = k, up = (t) => lerp(d.hipY, d.neckY, t), T = () => r.time, talk = () => r.cur.name === 'talk';
  const fist = (b, w, q, c, p = c) => { const s = SIDE[q]; for (const [n, x] of [['curl', c], ['point', p]]) { const o = b[n + q].rotation; o.z += (-s * x * 2.05 - o.z) * w; } }, shut = (v) => { if (r.face) r.face.lid = Math.max(r.face.lid, v); };
  const one = ONE[st.kind] ?? 'R';
  Object.assign(POSE, {
    /** Ivo: one hand on the satchel strap, a thumb in the belt by the hammer. Every so often he measures himself with a flat hand, against nothing at all. */
    prentice(b, t, w) {
      const g = talk() ? 0 : habit(12, 3, 2), bob = pos(wave(T(), 0.4)) * g; stand(b, w, 0.55 * ebb(8), { sway: 0.026, roll: 0.05, turn: 0.06 * wave(T(), 0.13), apart: 1.3, ahead: [0.03, -0.03], toes: [0.22, 0.32], heel: 0.12, lift: [0.3 * g, 0.3 * g] }); glance(b, w, 1.3); add(b.chest, -0.03 * w); add(b.head, (0.01 - 0.12 * g) * w, 0, 0.05 * ebb(6) * w);
      const s = r.abs.strap, y = up(0.62); rest('L', w, 'chest', s ? [s.x, s.y, s.z + 0.03] : [0.05, y, r.girth(y, 0.2) + 0.03], [0.85, -0.75, 0.05], [-0.62, 0.7, 0.2], [0.2, 0.3, 0.9], 0.05); hand(b, w, 'L', 0.62, 0.55);
      rest('R', w, 'hips', on('R', belt - 0.03 * size, 0.85, 0.014), [0.95, 0.1, -0.5], [-0.15, -0.92, 0.3], [-0.72, 0.1, 0.6]); hand(b, w, 'R', 0.36, 0.24); if (g > 0) { rest('R2', w * g, 'body', [0.05 * size, d.H + 0.075 + 0.012 * bob, d.headZ + 0.12 * size], [0.95, -0.2, 0.1], [-0.95, 0.02, -0.2], [-0.1, 0.05, 1], 0.03); fist(b, w * g, 'R', 0.04, 0.02); }
    },
    /** Bram: a thumb in the bib of the apron and one arm heavy. When he has something to say he feels for the pencil behind his ear first, and then it is too late. */
    joiner(b, t, w) {
      const g = talk() ? 0 : habit(13, 3.6, 3), sigh = pos(S(T() * PI2 / 19)) ** 12; stand(b, w, 0.35 * ebb(20), { sway: 0.03, roll: 0.035, apart: 1.35, ahead: [0.04, -0.02], toes: [0.3, 0.34], heel: 0.04 }); glance(b, w, 0.6); add(b.chest, (0.02 - 0.05 * sigh) * w); add(b.head, (0.06 + 0.04 * sigh) * w, 0.12 * g * w, 0.03 * w); for (const q of LR) b['sh' + q].position.y += (0.018 * sigh - 0.008) * size * w;
      const y = up(0.66); rest('L', w, 'chest', on('L', y, 0.5, 0.02), [0.85, -0.5, -0.15], [-0.62, -0.55, 0.45], [-0.35, 0.8, 0.4], 0.06); hand(b, w, 'L', 0.5, 0.36); hang(b, w, 'R', 0.02 * ebb(15), 0.38, 0.03, 0.36);
      if (g > 0) { arm(b, w * g, 'R', -0.6, 0.7, 1.9); rest('R2', w * sm(0.3, 1, g), 'head', [0.42 * d.hd * (d.fw || 1) + 0.055, d.chin + 0.52 * d.hd, d.headZ + 0.04], [0.85, -0.3, 0.3], [-0.35, 0.85, -0.3], [-0.1, -0.35, 0.9], 0.06); fist(b, w * g, 'R', 0.4, 0.12); }
    },
    /** Auntie Burr: leaning towards you, both hands ready for one of yours. */
    dear(b, t, w) {
      const pat = pos(S(T() * PI2 * 1.3)) * habit(8, 2.6, 1); stand(b, w, 0.5 * ebb(11), { sway: 0.03, roll: 0.05, apart: 1.2, toes: [0.34, 0.34], heel: 0.05 }); glance(b, w, 0.8); add(b.spine, 0.05 * w); add(b.chest, 0.04 * w); add(b.head, (-0.05 + 0.05 * pat) * w, 0, (0.09 + 0.05 * ebb(7)) * w);
      const y = up(0.4), z = r.girth(y, 0) + 0.085; rest('L', w, 'chest', [0.012, y, z], [0.9, -0.5, 0.1], [-0.86, 0.02, 0.42], [0.1, 0.55, 0.8], 0.045); rest('R', w, 'chest', [0.01, y + 0.036 + 0.024 * pat, z + 0.012], [0.9, -0.5, 0.1], [-0.86, -0.08, 0.36], [-0.1, 0.75, 0.6], 0.05); hand(b, w, 'L', 0.24, 0.16); hand(b, w, 'R', 0.2, 0.12);
    },
    /** Wilda: never on both feet. One hand up on the strap of the harness, the other at her hooks; a look up, where the ropes are, and a shoulder rolled. */
    rigger(b, t, w) {
      const see = talk() ? 0 : habit(9, 2.8, 2) * (1 - 0.7 * r.lookW), k0 = 0.85 * ebb(6.4), c = T() * PI2 * 0.8, roll = habit(14, 2.4, 7); stand(b, w, k0, { sway: 0.05, roll: 0.09, turn: 0.12 * ebb(9), apart: 1.4, ahead: [0.05, 0.04], toes: [0.34, 0.34], heel: 0.3 }); glance(b, w, 1.4); add(b.chest, -0.05 * w, 0, 0.03 * k0 * w); add(b.neck, -0.08 * see * w); add(b.head, (-0.04 - 0.26 * see) * w, -0.18 * see * w, 0.05 * w);
      b.shR.position.y += 0.02 * size * roll * S(c) * w; b.shR.position.z += 0.018 * size * roll * C(c) * w; const s = r.abs.strap, y = up(0.78); rest('L', w, 'chest', s ? [s.x, s.y, s.z + 0.03] : on('L', y, 0.6, 0.03), [0.9, -0.7, -0.1], [-0.5, 0.78, 0.2], [0.05, 0.3, 0.95], 0.05); hand(b, w, 'L', 0.8, 0.7);
      rest('R', w, 'hips', on('R', belt - 0.035 * size, 1.25, 0.02), [0.95, 0.1, -0.5], [-0.15, -0.8, 0.55], [-0.4, 0.55, 0.7]); hand(b, w, 'R', 0.5 + 0.1 * S(T() * 9) * pos(ebb(5)), 0.36);
    },
    /** Mosswell: as he stood when the battle began. One hand at his lapel, one behind his back; he turns his head a little, and it takes a while. */
    moss(b, t, w) {
      const x = T() / 4.1, g = Math.floor(x) + sm(0, 0.22, x % 1), nod = habit(15, 3.4, 3); stand(b, w, 0.12 * S(g * 1.7), { sway: 0.014, roll: 0.015, apart: 1.0, ahead: [0.03, -0.02], toes: [0.26, 0.26], heel: 0 }); add(b.spine, 0.12 * nod * w); add(b.chest, -0.02 * w); add(b.neck, 0, 0.05 * S(g * 2.3) * (1 - r.lookW) * w); add(b.head, (0.03 + 0.12 * nod) * w, 0.13 * S(g * 2.3) * (1 - r.lookW) * w, 0.05 * S(g * 1.3) * w);
      const y = up(0.7); rest('L', w, 'chest', on('L', y, 0.36, 0.026), [0.85, -0.55, 0.1], [-0.72, 0.58, 0.22], [0.15, 0.4, 0.85], 0.06); hand(b, w, 'L', 0.52, 0.34); hang(b, w, 'R', 0.02 * S(g), 0.26, 0.01, 0.28);
    },
    /** Nettie: both fists on her hips, feet where she put them. Now and then a look up under the brim: is she still sitting? */
    boots(b, t, w) {
      const up1 = talk() ? 0 : habit(11, 2.8, 2), k0 = 0.4 * ebb(16); stand(b, w, k0, { sway: 0.03, roll: 0.045, apart: 1.6, ahead: [0.05, -0.02], toes: [0.42, 0.42], heel: 0.02 }); glance(b, w, 0.8); add(b.chest, -0.05 * w); add(b.neck, -0.06 * up1 * w); add(b.head, (0.0 - 0.1 * up1) * w, 0, (0.02 + 0.03 * up1) * w);
      for (const q of LR) { rest(q, w, 'hips', on(q, belt - 0.02 * size, 1.4, 0.02), [0.95, 0.1, -0.5], [-0.25, -0.6, 0.75], [-0.05, 0.8, 0.55]); hand(b, w, q, 0.9); }
    },
    /** Mr. Farthing: the handkerchief in both hands, wrung a little; and then, about anything, an eye. */
    sorry(b, t, w) {
      const g = talk() ? 0 : habit(8.5, 3.2, 2), c = T() * PI2 * 0.45, sigh = pos(S(T() * PI2 / 13)) ** 8; stand(b, w, 0.35 * ebb(15), { sway: 0.022, roll: 0.03, apart: 0.95, toes: [0.12, 0.12], heel: 0.03 }); glance(b, w, 0.7); add(b.spine, 0.03 * w); add(b.chest, (0.06 - 0.09 * sigh) * w); add(b.neck, 0.06 * w); add(b.head, (0.06 + 0.1 * g) * w, 0.05 * g * w, (0.1 + 0.03 * ebb(9)) * w); for (const q of LR) b['sh' + q].position.y += (0.022 * sigh - 0.006) * size * w;
      const y = up(0.44), z = r.girth(y, 0) + 0.07; rest('L', w, 'chest', [0.02, y - 0.03, z], [0.9, -0.5, 0], [-0.75, 0.2, 0.55], [0.1, 0.9, 0.3], 0.04); rest('R', w, 'chest', [0.024, y + 0.035 + 0.006 * S(c), z], [0.9, -0.5, 0], [-0.75, 0.2, 0.55], [0.1, 0.9, 0.3], 0.04); hand(b, w, 'L', 0.62 + 0.08 * S(c), 0.55); hand(b, w, 'R', 0.7, 0.62); if (g > 0) { dab(b, w * g, 'R2', 'R', S(T() * 5) * 0.012, 0.16); shut(0.55 * g); }
    },
    /** Mab: one hand holds a lamp up to have a look at you. The other has its thumb in a pocket, one of many. */
    lamps(b, t, w) {
      const e = ebb(8), look = talk() ? 0 : habit(10, 3, 2), y = up(0.84) + 0.02 * size * look; stand(b, w, 0.55 * ebb(12), { sway: 0.036, roll: 0.055, turn: 0.1, apart: 1.25, ahead: [-0.02, 0.07], toes: [0.28, 0.4], heel: 0.1 }); glance(b, w, 0.9); add(b.spine, 0.04 * look * w); add(b.chest, 0.02 * w, -0.05 * w); add(b.neck, 0.05 * look * w); add(b.head, (0.03 + 0.06 * look) * w, 0.06 * w, (-0.06 - 0.05 * look) * w);
      rest('R', w, 'body', [d.shX + (0.12 + 0.01 * e) * size, y, 0.24 * size], [0.8, -0.8, -0.3], [-0.25, 0.42, 0.85], [-0.75, 0.55, -0.1], 0.03); r.hold.R.self = true; hand(b, w, 'R', 0.86, 0.8); rest('L', w, 'hips', on('L', belt - 0.03 * size, 1.05, 0.018), [0.95, 0.1, -0.55], [-0.12, -0.9, 0.36], [-0.7, 0.2, 0.6]); hand(b, w, 'L', 0.34, 0.22);
    },
    /** A best man who has had his suitcase in his hand for eleven years. He looks at the watch he has not got. */
    case(b, t, w) {
      const g = talk() ? 0 : habit(9, 2.6, 3); stand(b, w, -0.3 + 0.3 * ebb(13), { sway: 0.028, roll: 0.045, apart: 1.05, ahead: [0.05, -0.02], toes: [0.14, 0.28], heel: 0.14 }); glance(b, w, 1.1 * (1 - g)); add(b.spine, 0, 0, 0.025 * w); add(b.head, (0.02 + 0.22 * g) * w, 0.14 * g * w, 0.05 * w); b.shR.position.y -= 0.012 * size * w; hang(b, w, 'R', 0.01 * ebb(6), 0.12, 0.05, 0.9);
      hang(b, w, 'L', 0.03 * ebb(9), 0.34, 0.02); if (g > 0) { rest('L2', w * g, 'chest', [0.05 * size, up(0.66), r.girth(up(0.66), 0.2) + 0.13], [0.9, -0.55, 0], [-0.95, 0.12, 0.1], [0, 0.8, 0.55], 0.03); fist(b, w * g, 'L', 0.6, 0.6); }
    },
    /** Somebody with a shopful on his back: both thumbs under the straps, a hitch of it every so often. */
    porter(b, t, w) {
      const h = talk() ? 0 : habit(8, 1.3, 3); stand(b, w, 0.35 * ebb(14), { sway: 0.03, roll: 0.03, tip: 0.05, apart: 1.45, ahead: [0.05, -0.03], toes: [0.32, 0.36], heel: 0.03, dip: 0.02 * h * size }); glance(b, w, 0.8); add(b.spine, 0.06 * w); add(b.chest, (0.05 - 0.09 * h) * w); add(b.neck, -0.07 * w); add(b.head, -0.05 * w); for (const q of LR) { b['sh' + q].position.y += 0.025 * h * size * w; const s = r.abs.strap; rest(q, w, 'chest', s ? [s.x, s.y, s.z + 0.03] : on(q, up(0.72), 0.5, 0.03), [0.85, -0.8, -0.1], [-0.38, 0.85, 0.1], [-0.3, 0.1, 0.95], 0.05); hand(b, w, q, 0.78, 0.7); }
    },
    /** A lad with three hats on: one hand keeps them where they are. */
    hatter(b, t, w) {
      const tilt = 0.09 * ebb(5.5), g = talk() ? 0.35 : 0.6 + 0.4 * ebb(9, 2); stand(b, w, 0.6 * ebb(7), { sway: 0.036, roll: 0.06, apart: 1.1, ahead: [0.05, 0.02], toes: [0.12, 0.34], heel: 0.2 }); glance(b, w, 1.2); add(b.head, 0.02 * w, 0, tilt * w); hang(b, w, 'R', 0.04 * ebb(5), 0.36, 0.02);
      const u = sm(0.1, 0.9, g), p = r.abs.brim; hang(b, w * (1 - u), 'L', 0, 0.34, 0.02); if (p) { rest('L', w * u, 'head', [Math.abs(p.x), p.y, p.z], [0.95, -0.1, 0.1], [-0.25, 0.9, 0.2], [-0.15, 0.1, 0.95], 0.04); fist(b, w * u, 'L', 0.55, 0.3); }
    },
  });
  Object.assign(SAY, { prentice: ['R', 0.13, 0.56, 0.27, [0.3, 0.45, 0.82], [0.4, 0.7, -0.45], 0.06, 1.4], joiner: ['R', 0.12, 0.34, 0.33, [0.25, 0.05, 0.96], [0.85, 0.45, -0.2], 0.16, 0.55], dear: ['R', 0.08, 0.5, 0.32, [0.25, 0.1, 0.96], [0.92, 0.35, -0.15], 0.1, 1.2], rigger: ['R', 0.22, 0.64, 0.3, [0.62, 0.42, 0.66], [0.45, 0.6, -0.6], 0.05, 1.9], moss: ['R', 0.1, 0.36, 0.32, [0.3, 0.12, 0.94], [0.85, 0.45, -0.25], 0.14, 0.45], boots: ['R', 0.14, 0.5, 0.32, [0.2, 0.3, 0.92], [0.4, 0.85, -0.2], 0.1, 1.2],
    sorry: ['L', 0.1, 0.4, 0.3, [0.35, 0.12, 0.92], [0.85, 0.45, -0.3], 0.14, 0.7], lamps: ['L', 0.12, 0.46, 0.3, [0.35, 0.2, 0.9], [0.4, 0.85, -0.3], 0.3, 1.2], case: ['L', 0.14, 0.52, 0.29, [0.4, 0.35, 0.82], [0.65, 0.65, -0.4], 0.08, 1.1], porter: ['R', 0.12, 0.3, 0.33, [0.3, 0.04, 0.95], [0.85, 0.45, -0.25], 0.18, 0.7], hatter: ['R', 0.18, 0.6, 0.28, [0.55, 0.4, 0.72], [0.5, 0.6, -0.55], 0.06, 1.5] });

  // ---- anybody
  /** The bunched end of a handkerchief to an eye. x: which way it rubs; side: how far out (share of a head). */
  const dab = (b, w, slot, q, x, side) => { rest(slot, w, 'head', [side * d.hd + x, d.chin + 0.33 * d.hd, d.headZ + 0.47 * d.hd], [0.9, -0.55, 0.1], [-0.55, 0.8, -0.05], [0.05, 0.1, -0.95], 0.075); fist(b, w, q, 0.6, 0.5); };
  const act = {
    mend(b, t, w) {
      const u = sm(0.05, 0.6, t), see = habit(9, 2.2, 4), c = T() * PI2 * 1.25, y = up(0.46), z = r.girth(y, 0.15) + 0.12 * size; add(b.spine, 0.03 * u * w); add(b.chest, 0.05 * u * w); add(b.neck, 0.08 * u * (1 - see) * w); add(b.head, (0.2 - 0.18 * see) * u * w, 0.03 * S(c * 0.5) * u * w, 0.04 * u * w);
      rest('L2', w * u, 'chest', [0.05 * size, y + 0.006 * S(c), z], [0.85, -0.7, -0.1], [-0.62, 0.05, 0.75], [-0.3, 0.9, 0.05], 0.04); rest('R2', w * u, 'chest', [(0.052 + 0.014 * C(c)) * size, y + 0.018 * S(c) * size, z + 0.012 * C(c)], [0.85, -0.7, -0.1], [-0.62, 0.05, 0.75], [-0.3, 0.9, 0.05], 0.04); fist(b, w * u, 'L', 0.72, 0.6 + 0.12 * pos(S(c))); fist(b, w * u, 'R', 0.72, 0.52 + 0.2 * pos(C(c)));
    },
    hammer(b, t, w) {
      const q = one || 'R', o = q === 'R' ? 'L' : 'R', s = SIDE[q], u = sm(0.05, 0.5, t), x = pos(t - 0.5) / 0.9 % 1, m = t < 0.5 ? 0 : x < 0.52 ? sm(0, 0.5, x) : 1 - sm(0.52, 0.68, x), jolt = t < 0.5 ? 0 : Math.exp(-(((x - 0.7) / 0.05) ** 2)); r.blow6 = Math.floor((t - 0.5) / 0.9 + 0.32);
      add(b.hips, 0.12 * u * w); add(b.spine, (0.16 - 0.1 * m) * u * w, s * 0.12 * m * u * w); add(b.chest, (0.1 - 0.08 * m + 0.02 * jolt) * u * w, s * 0.1 * m * u * w); add(b.neck, 0.04 * u * w); add(b.head, (0.16 + 0.05 * m) * u * w); b['sh' + q].position.y += 0.025 * m * size * u * w;
      rest(q + '2', w * u, 'chest', [lerp(0.05, d.shX * 1.15, m), lerp(up(0.22), up(1.18), m) + 0.012 * jolt * size, lerp(0.36, 0.2, m) * size], [0.85, -0.5 + 0.4 * m, -0.3], [lerp(-0.12, -0.1, m), lerp(-0.35, 0.55, m), lerp(0.92, 0.3, m)], [-0.1, lerp(0.75, 0.55, m), lerp(0.55, -0.7, m)], 0.03); fist(b, w * u, q, 0.86, 0.8);
      if (one) { rest(o + '2', w * u, 'chest', [0.045, up(0.06), 0.36 * size], [0.85, -0.6, -0.1], [-0.4, -0.45, 0.8], [-0.55, 0.6, 0.4], 0.04); fist(b, w * u, o, 0.5, 0.32); }
    },
    wave(b, t, w) {
      const q = one || 'R', s = SIDE[q], k = t % 7.5, u = sm(0.05, 0.6, t), tired = sm(2.6, 5.6, k) * (1 - sm(6.6, 7.4, k)), a = lerp(1, 0.35, tired), c = S(t * PI2 * 1.25 - 1.1 * tired), hi = lerp(0.62, 0.16, tired); add(b.chest, -0.03 * u * w, 0, s * 0.05 * u * w); add(b.head, (-0.05 + 0.05 * tired) * u * w, 0, (s * 0.05 + 0.03 * c * a) * u * w); b['sh' + q].position.y += 0.022 * size * u * w;
      rest(q + '2', w * u, 'body', [d.shX + (0.17 + 0.075 * c * a) * size, d.chin + hi * d.hd, 0.15 * size], [0.9, -0.4, -0.2], [0.05 + 0.62 * c * a, 0.95, 0.12], [-0.95, 0.05 + 0.5 * c * a, 0.1], 0.03); fist(b, w * u, q, 0.06 + 0.14 * tired, 0.03 + 0.1 * tired);
    },
    hanky(b, t, w) {
      const q = one || 'R', s = SIDE[q], k = t % 6.4, u = sm(0.05, 0.55, t), left = sm(1.6, 1.95, k) * (1 - sm(3.0, 3.3, k)), all = sm(3.1, 3.5, k) * (1 - sm(5.7, 6.3, k)), sob = all * pos(S(t * PI2 * 1.7)), rub = S(t * 9) * (1 - all) * 0.01; shut(u * 1.4);
      add(b.spine, 0.05 * u * w); add(b.chest, (0.08 + 0.05 * sob) * u * w); add(b.neck, 0.1 * u * w); add(b.head, (0.14 + 0.14 * all + 0.03 * sob) * u * w, -s * (0.14 - 0.3 * left - 0.14 * all) * u * w, -s * 0.06 * u * w); for (const p of LR) b['sh' + p].position.y += (0.012 + 0.02 * sob) * size * u * w; if (r.face && all > 0.5) r.face.talking = sob > 0.6;
      dab(b, w * u, q + '2', q, rub, lerp(lerp(0.17, -0.15, left), 0.02, all));
      if (one) { const o = q === 'R' ? 'L' : 'R'; if (all > 0) { rest(o + '2', w * u * all, 'head', [0.07 * d.hd, d.chin + 0.2 * d.hd, d.headZ + 0.5 * d.hd], [0.9, -0.6, 0.1], [-0.6, 0.75, 0], [0.05, 0.1, -0.95], 0.075); fist(b, w * u * all, o, 0.5, 0.4); } }
    },
    openhand(b, t, w) {
      const q = one || 'R', s = SIDE[q], u = sm(0.05, 0.7, t), o = r.opened = sm(1.2, 3, t), y = up(0.74); add(b.chest, 0.04 * u * w); add(b.neck, 0.08 * u * (1 - 0.8 * o) * w); add(b.head, (0.2 - 0.26 * o) * u * w, -s * 0.06 * u * w, 0.04 * u * w);
      rest(q + '2', w * u, 'body', [0.07 * size, y + 0.02 * o * size, 0.36 * size], [0.7, -0.8, -0.1], [-0.12, 0.12 - 0.1 * o, 0.98], [0.96, 0.2, 0.05], 0.03); fist(b, w * u, q, lerp(0.95, -0.03, o), lerp(0.9, -0.05, sm(0, 0.7, o)));
    },
    hands(b, t, w) {
      const u = sm(0.1, 0.9, t), a = Math.PI * (0.5 - 0.5 * C(pos(t - 1.4) * 1.05)), bend = 0.5 + 0.5 * S(pos(t - 0.9) * 1.7); add(b.chest, 0.05 * u * w); add(b.neck, 0.14 * u * w); add(b.head, 0.24 * u * w, 0.05 * wave(T(), 0.13) * u * w, 0.04 * u * w);
      for (const q of LR) { rest(q + '2', w * u, 'body', [0.085 * size, up(0.7), 0.3 * size], [0.8, -0.75, -0.2], [-0.28, 0.3, 0.9], [C(a), S(a) * 0.95, -0.3 * C(a)], 0.02); fist(b, w * u, q, 0.06 + 0.3 * bend * u, 0.03 + 0.22 * bend * u); }
    },
    holdon(b, t, w) {
      const u = sm(0.05, 0.5, t), j = S(T() * 47) * 0.5 + S(T() * 31) * 0.5, y = up(0.66); add(b.hips, -0.03 * u * w); add(b.spine, 0.05 * u * w); add(b.chest, 0.06 * u * w); add(b.neck, 0.04 * u * w); add(b.head, (0.04 + 0.006 * j) * u * w, 0.12 * ebb(9) * u * w, 0.05 * u * w);
      for (const q of LR) { b['sh' + q].position.y += 0.016 * u * size * w; rest(q + '2', w * u, 'body', [(q === 'L' ? 0.1 : 0.075) * size, y + 0.0015 * j, 0.4 * size], [0.8, -0.85, -0.15], [0.02, 0.35, 0.93], [-1, 0.05, 0], 0.03); fist(b, w * u, q, 0.93, 0.9); }
    },
    /** Whoever is the taller one bends; whoever is not goes up on their toes. */
    hug(b, t, w, drop = 0) {
      const u = sm(0.05, 0.9, t), y = r.hugY ?? up(0.62), low = sm(0, 0.6 * size, d.shY - drop - y), tall = sm(0, 0.5 * size, y + drop - up(0.55)), pat = pos(S(t * PI2 * 0.9)) * sm(1.6, 2, t) * (1 - sm(3.8, 4.2, t)), L = d.up + d.fo + 0.07 * d.hand; add(b.hips, 0.14 * low * u * w); add(b.spine, (0.04 + 0.26 * low) * u * w); add(b.chest, (0.04 + 0.2 * low) * u * w); add(b.neck, (0.02 + 0.1 * low) * u * w, 0.16 * u * w); add(b.head, (-0.06 * tall + 0.05) * u * w, 0.42 * u * w, -0.16 * u * w); shut(sm(0.7, 1.4, t) * 1.4);
      for (const q of LR) { b['sh' + q].position.z += 0.035 * size * u * w; b['sh' + q].position.y += 0.02 * size * tall * u * w; const hi = q === 'R' ? 0.05 : -0.05; rest(q + '2', w * u, 'body', [lerp(0.13, 0.05, sm(0.45, 0.62, L)), y + hi * size, Math.min(0.5, 0.86 * L) - 0.012 * (q === 'R' ? 1 - pat : 0)], [0.95, -0.35, 0.05], [-0.72, hi * 3, 0.5], [0.1, 0.95, 0.1], 0.05); fist(b, w * u, q, 0.2, 0.14); }
    },
    clutch(b, t, w) {
      const u = sm(0.05, 0.6, t), c = t * PI2 * 1.5, sh = S(c) * sm(0.7, 1, t) * (0.35 + 0.65 * sm(-0.2, 0.4, wave(t, 0.17, 1))), y = up(0.5); add(b.spine, 0.09 * u * w); add(b.chest, 0.05 * u * w); add(b.head, (-0.04 + 0.03 * sh) * u * w, 0, 0.09 * u * w);
      rest('L2', w * u, 'body', [0.012, y - 0.024 + 0.022 * sh * size, 0.4 * size], [0.85, -0.7, -0.1], [-0.6, 0.02, 0.8], [0.8, 0.1, 0.6], 0.03); rest('R2', w * u, 'body', [0.012, y + 0.034 + 0.022 * sh * size, 0.41 * size], [0.85, -0.6, -0.1], [-0.6, -0.04, 0.8], [-0.8, 0.25, -0.55], 0.03); fist(b, w * u, 'L', 0.34, 0.24); fist(b, w * u, 'R', 0.3, 0.22);
    },
    shoulder(b, t, w) {
      const q = one || 'R', s = SIDE[q], u = sm(0.05, 0.8, t), y = r.hugY ?? d.shY, pat = pos(S(t * PI2 * 1.1)) * sm(1.4, 1.6, t) * (1 - sm(3.1, 3.3, t)); add(b.spine, 0.03 * u * w, -s * 0.06 * u * w); add(b.chest, 0.02 * u * w, -s * 0.12 * u * w); add(b.head, (0.05 + 0.1 * sm(0.2, 0.7, d.H - y)) * u * w, s * 0.1 * u * w, -s * 0.05 * u * w);
      rest(q + '2', w * u, 'body', [0.05, y + 0.075 * d.hand + 0.02 * pat * size, 0.42 * size], [0.7, -0.75, -0.2], [0.0, -0.14, 0.98], [-0.98, 0, 0.05], 0.02); fist(b, w * u, q, 0.26, 0.16);
    },
    sip(b, t, w) {
      const u = sm(0.05, 0.6, t), k = t % 7, up1 = sm(1.5, 2.2, k) * (1 - sm(3.4, 4.1, k)), ah = sm(3.9, 4.5, k) * (1 - sm(5.4, 6.2, k)), y = up(0.5), z = r.girth(y, 0.2) + 0.13 * size; add(b.chest, -0.03 * ah * u * w); add(b.neck, -0.03 * up1 * u * w); add(b.head, (0.05 - 0.13 * up1 - 0.06 * ah) * u * w, 0, 0.05 * ah * u * w); shut((up1 * 0.7 + ah) * u * 1.2); for (const q of LR) b['sh' + q].position.y -= 0.012 * ah * size * u * w; r.sipping = up1;
      rest('L2', w * u, 'chest', [0.045 * size, y - 0.012, z], [0.85, -0.7, -0.1], [-0.55, 0.05, 0.83], [0.83, 0.1, 0.5], 0.03); fist(b, w * u, 'L', 0.12, 0.06); rest('R2', w * u * (1 - up1), 'chest', [0.02 * size, y + 0.065 * size, z + 0.005], [0.85, -0.6, -0.1], [-0.75, 0.0, 0.55], [0.15, 0.97, 0.1], 0.05); if (up1 > 0) rest('R2', w * u, 'chest', [lerp(0.02 * size, 0.055, up1), lerp(y + 0.065 * size, d.chin + 0.055 * d.hd, up1), lerp(z + 0.005, d.headZ + 0.38 * d.hd + 0.055, up1)], [0.85, -0.6, -0.1], [lerp(-0.75, -0.85, up1), lerp(0, 0.1, up1), 0.5], [0.15, 0.97, lerp(0.1, -0.2, up1)], 0.05); fist(b, w * u, 'R', 0.7, 0.55);
    },
  };
  for (const [n, f] of Object.entries(act)) for (const [pre, under] of [['', 'idle'], ['sit', 'sit'], ['chair', 'chair']]) r.clip(pre + n, (b, t, c, w) => { r.anims[under](b, t, c, w); f(b, t, w); }, Infinity);
  r.clip('kneelhug', (b, t, c, w) => { r.anims.kneel(b, t, c, w); act.hug(b, t, w, d.kneeY - 0.06 * size); }, Infinity);

  // ---- as stiff as a gate: knees that will not, a back that has been one shape for years, the whole man tipping from side to side to get a foot off the ground
  r.stiff = 0; r.setStiff = (v = 1) => { r.stiff = Math.min(1, Math.max(0, v)); };
  for (const n of ['idle', 'talk', 'walk']) { const was = r.anims[n]; r.clip(n, (b, t, c, w) => {
    was(b, t, c, w); const u = r.stiff * w; if (!u) return; add(b.spine, 0.16 * u); add(b.chest, 0.08 * u); add(b.neck, -0.1 * u); add(b.head, -0.08 * u); if (n !== 'walk') { const e = S(T() * 1.1) ** 5; add(b.spine, 0, 0.03 * e * u); add(b.neck, 0, 0.05 * e * u); return; }
    for (const q of LR) { const o = b['shin' + q].rotation, give = o.x * 0.55 * u; o.x -= give; b['foot' + q].rotation.x += give; b['arm' + q].rotation.x *= 1 - 0.6 * u; b['fore' + q].rotation.x *= 1 - 0.5 * u; } const s = S(c * PI2); add(b.hips, 0, 0, 0.075 * s * u); add(b.spine, 0, 0, -0.03 * s * u); b.hips.position.x += 0.025 * size * s * u; add(b.head, 0, 0, -0.04 * s * u);
  }, r.durs[n]); }

  // ---- what is in the hands
  const mesh = {}, get = (n, key = n) => { let m = mesh[key]; if (!m) { m = mesh[key] = MAKE[n](); r.root.add(m); if (r.shadow === false) r.setShadow?.(false); } m.visible = true; return m; }, keepHanky = st.kind === 'sorry'; let was = false, blows = 0;
  /** Into a hand: x toward the palm, y along the fingers, z toward the thumb; its own up points out past the thumb. */
  const inHand = (m, q, x, y, z, grow, tilt = 0) => { carry(r.bones['hand' + q], r.bones.body, _a.set(-SIDE[q] * x, -y * d.hand, z), m.quaternion); m.quaternion.multiply(_q.setFromEuler(_e.set(Math.PI / 2 + tilt, 0, 0))); body(m, grow); };
  const body = (m, grow) => { const B = r.bones.body; m.position.copy(_a).applyQuaternion(B.quaternion).add(B.position); m.quaternion.premultiply(B.quaternion); m.scale.setScalar(Math.max(0.001, grow)); };
  /** The same, but it hangs, whatever the hand does. */
  const level = (m, q, x, y, z, grow, tilt = 0) => { inHand(m, q, x, y, z, grow); m.quaternion.setFromEuler(_e.set(tilt, r.bones.body.rotation.y, 0.05 * wave(T(), 0.7) + r.turn * 0.4)); };
  r.after.push((n) => {
    for (const key in mesh) mesh[key].visible = false; if (r.meshes?.[1]?.visible === false) return; /* too far off to see what is in a hand (rig.setFar) */ const t = r.cur.t, on1 = sm(0.08, 0.4, t), pair = PAIR.test(n), q = one || 'R';
    if (pair || was) { for (const c of Object.values(r.things || {})) r.bones[c]?.scale.setScalar(pair ? 0.001 : 1); if (r.bones.sheet0) for (let i = 0; i < 6; i++) r.bones['sheet' + i].scale.setScalar(pair ? 0.001 : 1); } was = pair;
    if (r.carries === 'hammer' && !/hammer$/.test(n)) inHand(get('hammer'), q, 0.026, 0.068, 0.0, 1); /* rig.carries: 'hammer' in his hand whatever he does, false: he has put his handkerchief away */
    if (/hammer$/.test(n)) { inHand(get('hammer'), q, 0.026, 0.068, 0.0, on1); if (r.blow6 !== blows) { blows = r.blow6; if (blows > 0) r.onHammer?.(); } } else blows = r.blow6 = 0;
    if (/mend$/.test(n)) { for (const p of LR) inHand(get('needle', 'needle' + p), p, 0.028, 0.075, 0.01, on1, SIDE[p] * 0.1); const m = get('strip'); carry(r.bones.handL, r.bones.body, _a.set(-0.028, -0.09 * d.hand, 0.05), _q); _b.copy(_a); carry(r.bones.handR, r.bones.body, _a.set(0.028, -0.09 * d.hand, 0.05), _q); _a.lerp(_b, 0.55); m.quaternion.setFromEuler(_e.set(0.04 * wave(T(), 0.6), 0, 0.03 * wave(T(), 0.43))); body(m, on1); }
    if (/hanky$/.test(n) || (keepHanky && r.carries !== false && !pair && !/hammer$/.test(n))) level(get('hanky'), keepHanky && !/hanky$/.test(n) ? 'R' : q, 0.035, 0.08, 0.0, keepHanky ? 1 : on1);
    if (/sip$/.test(n)) { level(get('saucer'), 'L', 0.03, 0.07, 0.0, on1); inHand(get('cup'), 'R', 0.05, 0.075, -0.006, on1, 0); const m = mesh.cup; m.quaternion.setFromEuler(_e.set(-0.55 * (r.sipping || 0), r.bones.body.rotation.y - 0.7, 0, 'YXZ')); m.position.y -= 0.012; }
  });
}
