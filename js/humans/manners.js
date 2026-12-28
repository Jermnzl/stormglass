// How the people of the Vitrine carry themselves: a stance for each, what they hold in their hands, how they talk.
// clips() in person.js hands over its toolbox at the end; everything here is added to it or laid over its clips.
import * as THREE from 'three';
import { wave, ramp01, bump } from '../creatures/rig.js';
import { V, sm, lerp } from './kit.js';
import { riding } from './slipboard.js';

const LR = ['L', 'R'], SIDE = { L: 1, R: -1 }, PI2 = Math.PI * 2, S = Math.sin, C = Math.cos, pos = (x) => Math.max(0, x), clamp = (x, a, b) => Math.min(b, Math.max(a, x));

const _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _p = V(), _e = new THREE.Euler(), wrap = (a) => Math.atan2(S(a), C(a));

export function manners(k) {
  const { r, st, d, size, belt, thigh, POSE, SAY, THROW, add, arm, hand, stand, glance, habit, ebb, rest, on, hang, place, breathe, posture, speak, stance, qh, J, F, E } = k, up = (t) => lerp(d.hipY, d.neckY, t);
  Object.assign(POSE, {
    /** Posy: pad in one hand, pencil in the other, up on her toes; now and then she pats herself down for something she is sure she wrote. */
    notes(b, t, w) {
      const jot = Math.max(habit(7.5, 4.4), 0), k0 = 0.3 + 0.35 * ebb(9), hop = pos(wave(r.time, 0.55)) * (1 - jot); stand(b, w, k0, { sway: 0.026, roll: 0.045, turn: 0.05, apart: 1.1, ahead: [-0.01, 0.05], toes: [0.12, 0.34], heel: 0.2, lift: [0.1 * hop, 0.1 * hop] }); glance(b, w, 1.2);
      add(b.head, 0.3 * jot * (1 - 0.7 * r.lookW) * w, -0.05 * w, 0.06 * w); const y = up(0.6), z = r.girth(y, 0) + 0.13 * size, c = r.time * PI2 * 2.6, scrib = jot * S(c) * (0.6 + 0.4 * S(c * 0.31));
      rest('L', w, 'chest', [0.035, y, z], [0.75, -0.75, -0.2], [-0.95, 0.05, 0.28], [0, 0.62, 0.78], 0.05); hand(b, w, 'L', 0.34, 0.2);
      rest('R', w, 'chest', [0.03 - 0.02 * jot + 0.012 * scrib, y + lerp(0.15, 0.062, jot) + 0.004 * S(c * 2) * jot, z + 0.02 - 0.012 * jot], [0.85, -0.7, -0.15], [-0.62, lerp(0.35, -0.42, jot), 0.66], [-0.5, 0.75, -0.35], 0.05); hand(b, w, 'R', 0.62, 0.46);
    },
    /** Rhona: feet apart, all her weight down through the floor, one burnt hand resting on the empty collar. */
    lioness(b, t, w) {
      const k0 = -0.45 + 0.2 * ebb(23), roll = habit(15, 3, 2); stand(b, w, k0, { sway: 0.05, roll: 0.075, turn: 0.16, apart: 1.55, ahead: [0.13, -0.05], toes: [0.5, 0.26], heel: 0.05 }); glance(b, w, 0.75);
      add(b.chest, -0.05 * w, 0.03 * w); add(b.head, 0.075 * w, 0.02 * w, 0.05 * w); hang(b, w, 'R', 0.02 * wave(t, 0.19), 0.36, 0.05, 0.5);
      const c = r.abs.collar0; if (c) rest('L', w, 'hips', [Math.abs(c.x) + 0.035, c.y + 0.015, c.z + 0.05], [0.9, 0.1, -0.6], [-0.42, -0.62, 0.6], [-0.3, 0.6, 0.7]); else rest('L', w, 'hips', on('L', belt, 1.1, 0.02), [0.75, 0.1, -0.75], [-0.35, -0.75, 0.45], [-0.3, 0.45, 0.8]); hand(b, w, 'L', 0.42, 0.3);
    },
    /** Finch: feet wide as if the ground rolled, fist on her hip, the spyglass against her shoulder; every so often she has a look at the horizon. */
    captain(b, t, w) {
      const deck = wave(r.time, 0.11), see = r.cur.name === 'talk' ? 0 : habit(16, 4.6, 3) * (1 - 0.8 * r.lookW); stand(b, w, 0.55 * deck, { sway: 0.03, roll: 0.045, turn: -0.06, tip: -0.045, back: -0.02, apart: 1.45, ahead: [0.03, 0.05], toes: [0.4, 0.34], heel: 0.05 }); glance(b, w, 1 - see); add(b.chest, -0.03 * w); add(b.head, -0.02 * w, 0.2 * see * w, (0.05 - 0.04 * see) * w);
      rest('L', w, 'hips', on('L', belt - 0.01 * size, 1.3, 0.016), [0.9, 0.1, -0.55], [-0.2, -0.6, 0.78], [-0.05, 0.8, 0.55]); hand(b, w, 'L', 0.92);
      const a = V(d.shX + 0.02, up(0.62), 0.21), e = V(0.07, d.chin + 0.36 * d.hd, 0.4); a.lerp(e, see); rest('R', w, see > 0.5 ? 'chest' : 'chest', [a.x, a.y, a.z], [0.8, -0.6, -0.25], [lerp(-0.62, -0.86, see), lerp(0.55, 0.45, see), lerp(0.5, 0.12, see)], [lerp(0.35, 0.1, see), lerp(0.85, 0.06, see), lerp(-0.1, 1, see)], 0.05); hand(b, w, 'R', 0.72, 0.62);
    },
    /** Tully: never both feet still. One hand on the strap of the board, the other rubbing the back of the neck, wiping on trousers, pointing at things. */
    fidget(b, t, w) {
      const k0 = 0.75 * ebb(5.2), jig = pos(ebb(11, 2)), tap = jig * pos(S(r.time * PI2 * 2.3)), rub = r.cur.name === 'talk' ? 0 : habit(9.5, 2.6, 4); stand(b, w, k0, { sway: 0.036, roll: 0.065, turn: 0.08 * ebb(8.1), apart: 1.35, ahead: [0.04, -0.02], toes: [0.3, 0.2], heel: 0.2, lift: [0.21 * tap * pos(-k0), 0.21 * tap * pos(k0)] }); glance(b, w, 1.6); add(b.head, -0.03 * w, 0, 0.05 * ebb(6.3) * w); add(b.chest, 0.02 * rub * w); add(b.head, 0.1 * rub * w, 0.12 * rub * w);
      rest('L', w, 'chest', [0.052, up(0.84), r.girth(up(0.84), 0.5) + 0.03], [0.85, -0.5, 0.1], [-0.55, 0.75, 0.3], [0.2, 0.55, 0.8], 0.045); hand(b, w, 'L', 0.8, 0.6);
      hang(b, w * (1 - rub), 'R', 0.05 * ebb(7), 0.42 + 0.1 * ebb(4.7), 0.02); if (rub > 0) { const u = r.time * PI2 * 1.6; arm(b, w * rub, 'R', -0.25, 1.75, 2.25, 0, 0); rest('R', w * sm(0.4, 1, rub), 'neck', [0.035, d.neckY + 0.045 + 0.012 * S(u), -0.075 - 0.02], [0.75, 0.35, -0.55], [-0.75, 0.25, -0.45], [0.1, -0.95, 0.1], 0.05); r.hold.R.self = true; hand(b, w * rub, 'R', 0.1, 0.1); }
    },
    /** Noor: hip out, one hand on the long ladle, the other thumb-deep in her sash. She has all day; wells do not hurry. */
    well(b, t, w) {
      const k0 = 0.78 + 0.12 * ebb(24), look = habit(18, 4, 5); stand(b, w, k0, { sway: 0.058, roll: 0.085, turn: -0.12, apart: 1.1, ahead: [-0.02, 0.1], aside: [0, -0.02], toes: [0.22, 0.42], heel: 0.14 }); glance(b, w, 0.6); add(b.head, -0.045 * w, 0.04 * w, -0.07 * w); add(b.head, 0.16 * look * (1 - r.lookW) * w, 0.12 * look * w);
      const y = 1.04 * size + 0.01 * ebb(24); rest('R', w, 'body', [d.shX + 0.12 * size, y, 0.17 * size], [0.7, -0.6, -0.45], [-0.42, -0.08, 0.9], [0.05, 1, 0.1]); r.hold.R.self = true; hand(b, w, 'R', 0.8, 0.72);
      rest('L', w, 'hips', on('L', belt + 0.012 * size, 0.62, 0.02), [0.95, 0.05, -0.6], [-0.4, -0.88, 0.25], [-0.8, 0.25, 0.4]); hand(b, w, 'L', 0.26, 0.2);
    },
    /** Ambrose: weight on his heels, thumb in a waistcoat pocket, and the moustache to see to. */
    showman(b, t, w) {
      const tw = r.cur.name === 'talk' ? 0 : habit(8.2, 4.4, 1) * (1 - 0.35 * r.lookW), c = r.time * PI2 * 1.7; stand(b, w, -0.35 + 0.55 * ebb(13), { sway: 0.032, roll: 0.05, turn: 0.1, tip: -0.05, back: -0.015, apart: 1.2, ahead: [0.09, -0.02], toes: [0.52, 0.42], heel: 0.05 }); glance(b, w); add(b.chest, -0.05 * w); add(b.head, -0.05 * tw * w, 0.1 * tw * w, (0.05 + 0.07 * tw) * w);
      rest('L', w, 'hips', on('L', belt + 0.03 * size, 0.62, 0.014), [0.95, 0.12, -0.5], [-0.16, -0.92, 0.3], [-0.72, 0.1, 0.6]); hand(b, w, 'L', 0.34, 0.24);
      hang(b, w, 'R', 0.02 * ebb(8), 0.4, 0.02); if (tw > 0) { rest('R', w * tw, 'head', [0.112 + 0.006 * S(c), d.chin + 0.24 * d.hd - 0.076 + 0.006 * C(c), d.headZ + 0.36 * d.hd + 0.056], [0.85, -0.7, 0.05], [-0.46, 0.84, -0.26], [-0.5, -0.05, -0.86], 0.02); r.hold.R.self = true; hand(b, w * tw, 'R', 0.42, 0.34); } // finger and thumb at the very tip of it
    },
    /** Brack: sitting in his boat, one hand on the oar, watching for the tide. He turns on his seat to look at you, and only shuffles round if you go behind him. */
    seated(b, t, w) {
      const root = r.root, yaw = root.rotation.y, Y = st.seat, y0 = Y + 0.082 * size, see = r.cur.name === 'talk' ? 0 : habit(17, 5, 4), nod = pos(S(r.time * PI2 / 41 + 2)) ** 20;
      if (r.satYaw === undefined || r.satAt.distanceToSquared(root.position) > 0.25) { r.satYaw = yaw; (r.satAt ??= V()).copy(root.position); } let off = wrap(yaw - r.satYaw); const far = pos(Math.abs(off) - 1.05), dt = r.wasDt; r.shuffle = far > 0.02 ? 1 : (r.shuffle || 0) * Math.exp(-3 * dt); if (r.shuffle > 0.05) { r.satYaw = wrap(r.satYaw + off * (1 - Math.exp(-2.4 * dt))); off = wrap(yaw - r.satYaw); } // round on the box, feet stepping
      add(b.body, 0, -off * w, 0); add(b.spine, 0, off * 0.3 * w); add(b.chest, 0, off * 0.34 * w); add(b.neck, 0, off * 0.16 * w); add(b.head, 0, off * 0.2 * w);
      const tip = -0.1, sway = 0.02 * wave(r.time, 0.07), step = r.shuffle > 0.05 ? r.shuffle : 0; qh.setFromEuler(E.set(tip, 0, sway)); b.hips.position.y += (y0 - d.hipY) * w; b.hips.position.z -= 0.09 * size * w; add(b.hips, tip * w, 0, sway * w); add(b.spine, 0.12 * w, 0, -sway * w); add(b.chest, 0.07 * w); add(b.neck, 0.02 * w); add(b.head, (-0.06 + 0.32 * nod * (1 - r.lookW)) * w);
      for (const [i, a] of LR.entries()) { const s = SIDE[a], lift = 0.05 * step * pos(S(r.time * PI2 * 1.6 + i * Math.PI)); J.set(s * d.hipX, -0.03, 0).applyQuaternion(qh); J.y += y0 + 0.03; J.z -= 0.09 * size; place(b, w, a, J, F.set(s * d.hipX * (1.75 + 0.15 * i), d.ankY + 0.002 + lift, (0.29 - 0.07 * i) * size), s * (0.24 + 0.06 * i), 0, 2.2); }
      glance(b, w, 0.8 * (1 - see));
      rest('R', w, 'body', [d.shX + 0.09 * size, 0.79 * size + 0.006 * wave(r.time, 0.27), 0.19 * size], [0.8, -0.55, -0.35], [-0.5, -0.05, 0.85], [0.05, 1, 0.1]); r.hold.R.self = true; hand(b, w, 'R', 0.82, 0.74);
      rest('L', w, 'legL', [d.hipX + 0.012, d.kneeY + 0.12 * size, 0.092 * size], [0.9, -0.1, -0.5], [-0.12, -0.95, 0.2], [-0.95, 0.05, 0.2], 0.05); r.hold.L.self = true; hand(b, w, 'L', 0.34, 0.26);
      if (see > 0) { rest('L2', w * see, 'head', [0.035, d.chin + 0.72 * d.hd, d.headZ + 0.52 * d.hd], [0.95, -0.25, 0.1], [-0.97, 0.12, 0.1], [0, -0.1, -1], 0.02); add(b.head, -0.05 * see * w, -0.12 * see * (1 - r.lookW) * w); hand(b, w * see, 'L', -0.24, -0.2); }
    },
  });
  Object.assign(THROW, { claw: [[-0.1, 0.35, 1], [-0.75, 0.6, 0], 0.3, 0.16, 1, 0.16] });
  Object.assign(SAY, { well: ['L', 0.14, 0.4, 0.29, [0.5, 0.08, 0.88], [0.8, 0.5, -0.35], 0.14, 0.6], showman: ['R', 0.18, 0.6, 0.29, [0.6, 0.45, 0.66], [0.5, 0.5, -0.7], 0.04, 1.4], seated: ['L', 0.06, 0.55, 0.32, [0.1, 0.55, 0.85], [-0.6, 0.7, -0.35], 0.5, 0.8], fidget: ['R', 0.13, 0.62, 0.27, [0.4, 0.5, 0.75], [-0.4, 0.8, -0.35], 0.06, 1.9], captain: ['L', 0.2, 0.5, 0.3, [0.6, 0.3, 0.72], [0.55, 0.65, -0.5], 0.06, 1.6], lioness: ['R', 0.16, 0.34, 0.34, [0.42, 0.05, 0.92], [0.75, 0.55, -0.3], 0.2, 0.8], notes: ['R', 0.1, 0.62, 0.28, [0.25, 0.62, 0.72], [-0.6, 0.6, -0.45], 0.62, 1.5] });
  /** Laid over a clip another file made: before(b, t, k, w) runs first, or the old one if it returns nothing. */
  const over = (name, fn, dur) => { const was = r.anims[name]; r.clip(name, (b, t, c, w) => fn(b, t, c, w, was), dur); };

  // ---- a laugh, for anybody; Rhona's comes easily and is worse than shouting
  r.durs.laugh = 1.9; const laugh = (b, t, c, w, deep = 1) => {
    const on1 = ramp01(c, 0.02, 0.2) * (1 - ramp01(c, 0.8, 1)), ha = pos(S(t * PI2 * 4.2)) * on1 * (1 - 0.5 * ramp01(c, 0.5, 0.95)); stance(b, t, w); add(b.spine, (-0.08 * on1 + 0.03 * ha) * deep * w); add(b.chest, (-0.12 * on1 + 0.05 * ha) * deep * w); add(b.neck, -0.1 * on1 * deep * w); add(b.head, (-0.3 * on1 + 0.08 * ha) * deep * w); for (const q of LR) b['sh' + q].position.y += 0.022 * size * ha * w; b.hips.position.y -= 0.006 * size * ha * w;
  };
  r.clip('laugh', (b, t, c, w) => laugh(b, t, c, w));
  if (st.kind === 'lioness') {
    r.durs.cheer = 2.2; r.clip('cheer', (b, t, c, w) => { laugh(b, t, c, w, 1.35); const u = ramp01(c, 0.08, 0.28) * (1 - ramp01(c, 0.8, 1)); if (u > 0) { arm(b, w * u, 'R', 0.3, 0.42, 0.7, 0.2, 0.9); hand(b, w * u, 'R', -0.2, -0.3); } });
    // beaten: down on one knee, the empty collar held in both hands
    over('defeat', (b, t, c, w, was) => { was(b, t, c, w); const u = ramp01(Math.min(1, t / 1.3), 0.5, 1), a = r.abs.collar0; if (!a || u <= 0) return; add(b.head, 0.22 * u * w, 0.1 * u * w); rest('L2', w * u, 'body', [0.06, 0.86 * size, 0.46 * size], [0.85, -0.5, -0.1], [-0.55, -0.1, 0.8], [0.1, 1, 0.1], 0.05); for (const n of ['curl', 'point']) { const o = b[n + 'L']; o.rotation.z += (-0.72 * 2.05 - o.rotation.z) * w * u; } r.grasp = u * w; r.hung = Math.max(r.hung || 0, r.grasp); });
    // the empty collar held up in front of her for you to look at, until she is asked for something else
    r.clip('offer', (b, t, c, w) => { stance(b, t, w); const u = ramp01(Math.min(1, t / 0.7), 0, 1); add(b.head, 0.08 * u * w, 0.12 * u * w); rest('L2', w * u, 'body', [0.22, 1.25 * size, 0.47 * size], [0.9, -0.5, -0.15], [-0.3, 0.12, 0.94], [0.1, 1, 0.05], 0.05); for (const n of ['curl', 'point']) { const o = b[n + 'L']; o.rotation.z += (-0.72 * 2.05 - o.rotation.z) * w * u; } r.grasp = u * w; r.hung = Math.max(r.hung || 0, r.grasp); }, Infinity);
    // the ring leaves her belt and hangs from her fist for as long as she holds it up
    r.after.push((_n, dt) => { const g = r.grasp || 0, c = r.bones.collar0, hp = r.bones.hips; r.grasp = 0; r.hung = g ? g : (r.hung || 0) * Math.exp(-7 * dt); const u = r.hung; if (u < 0.005 || !c) return; k.carry(r.bones.handL, r.bones.body, _p.set(-0.02, -0.075 * d.hand, 0.0), _q); c.position.lerp(_p.sub(hp.position).applyQuaternion(_q.copy(hp.quaternion).invert()), u); c.quaternion.slerp(_q.multiply(_q2.setFromEuler(_e.set(0.1, -0.5, 0))), u); });
  }

  // ---- sitting for good: everything Brack does, he does from his box. Asked to go anywhere he gets up, and the box stays out of the picture
  if (st.seat) {
    r.height = d.H - (d.hipY - st.seat) + 0.02; r.seated = true; const sat = (b, t, w) => POSE.seated(b, t, w);
    r.clip('sit', (b, t, c, w) => { breathe(b, r.time, w); sat(b, t, w); });
    r.clip('command', (b, t, c, w) => { const m = ramp01(c, 0.14, 0.32), jolt = S(t * 46) * m * (1 - ramp01(c, 0.32, 0.6)); breathe(b, r.time, w); sat(b, t, w); r.hold.L2.w = 0; add(b.spine, (-0.1 + 0.3 * m) * w, -0.16 * m * w); add(b.chest, 0.06 * m * w, -0.2 * m * w); add(b.head, (-0.16 * m + 0.012 * jolt) * w, 0.24 * m * w); rest('L2', w * ramp01(c, 0, 0.3), 'body', [lerp(0.2, 0.1, m) * size, lerp(0.95, 1.0, m) * size, lerp(0.2, 0.8, m) * size], [0.7, -0.7, -0.2], [0, lerp(0.7, 0.04, m), 1], [-0.4, 0.9, 0], 0.03); const u = w * ramp01(c, 0, 0.3); hand(b, u, 'L', 0.62, -0.26); });
    r.clip('cheer', (b, t, c, w) => { const on1 = ramp01(c, 0, 0.14) * (1 - ramp01(c, 0.84, 1)), p = Math.abs(S(t * PI2 * 1.6)); breathe(b, r.time, w); sat(b, t, w); r.hold.L2.w = 0; b.hips.position.y += 0.03 * p * on1 * size * w; add(b.spine, -0.14 * on1 * w); add(b.chest, -0.1 * on1 * w); add(b.head, -0.16 * on1 * w); rest('L2', w * on1, 'chest', [d.shX + 0.12, d.chin + (0.34 + 0.05 * p) * size, 0.12 * size], [0.9, -0.3, -0.2], [-0.1, 1, 0.05], [-0.3, 0, 0.95], 0.03); hand(b, w * on1, 'L', 0.75, 0.7); r.hold.R.at.y += 0.16 * p * on1 * size; });
    r.clip('defeat', (b, t, _c, w) => { const u = ramp01(Math.min(1, t / 1.3), 0.05, 0.7); breathe(b, r.time, w); sat(b, t, w); r.hold.L2.w *= 1 - u; add(b.spine, 0.2 * u * w); add(b.chest, 0.16 * u * w); add(b.head, 0.34 * u * w, 0.05 * u * w); });
    r.clip('ring', (b, t, c, w) => r.anims.cheer(b, t, c, w));
    over('walk', (b, t, c, w, was) => { if ((r.pace || 0) < 0.3) { breathe(b, r.time, w); sat(b, t, w); } else was(b, t, c, w); });
    r.tick((_t, dt, { bones: b, cur }) => { r.seated = !(cur.name === 'run' || cur.name === 'skate' || cur.name.startsWith('sledge') || cur.name === 'jump' || cur.name === 'fall' || cur.name === 'glide' || (cur.name === 'walk' && (r.pace || 0) >= 0.3)); r.boxK = clamp((r.boxK ?? 1) + (r.seated ? dt / 0.2 : -dt / 0.12), 0, 1); if (b.seat) { b.seat.scale.setScalar(Math.max(0.001, r.boxK)); b.seat.position.y -= b.body.position.y; } });
  }
  riding(k);
}
