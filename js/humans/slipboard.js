// The slipboard: Tully Spar's answer to a harbour with no sea. A boat's bottom plank by itself: lapped planks, a stem that curls up, rope to put your feet in and a runner of lightning-glass under it.
import * as THREE from 'three';
import { wave } from '../creatures/rig.js';
import { V, sm, lerp, table, Sculpt } from './kit.js';

/** Each rider has their own colours: two for the planks, one for the rail, one for the rope. */
export const BOARDS = { hero: [0xe0bd86, 0x2f8f8c, 0xd8a03c, 0xc9a878], juno: [0x2f4a78, 0xe9aa2a, 0xf0e6d0, 0xd9c7a0], tully: [0xc8452f, 0xf0e2c4, 0x3a5a78, 0xc9a878], rest: [0xd2ac74, 0x7a9a5a, 0xd8a03c, 0xc9a878] };
export const LONG = 0.67, FEET = [0.27, -0.25], DECK = 0.052; // half length; where the feet go, front and back, along it; how high the deck lies over the sand

const PLAN = table([[-1, 0.108], [-0.8, 0.134], [-0.2, 0.158], [0.3, 0.15], [0.62, 0.112], [0.84, 0.056], [1, 0.012]]), RISE = table([[-1, 0.042], [-0.72, 0.008], [-0.45, 0], [0.45, 0], [0.66, 0.022], [0.84, 0.085], [1, 0.19]]);
/** Height of the deck's bend and half its width at u (-1 stern .. 1 stem). */
export const rise = (u) => RISE(u)[0], wide = (u) => PLAN(u)[0];
/** Adds a board to a sculpt. put(x across, y up, z along) places a point; w: its bone. */
export function buildBoard(sc, put, w, [a, b, rail, rope], { feet = true } = {}) {
  const Z = [-1, -0.8, -0.45, 0, 0.45, 0.66, 0.84, 1], X = [-1, -0.62, -0.2, 0.2, 0.62, 1, 0.86, 0.1, -0.1, -0.86], lap = [0, 0.004, 0.009, 0.009, 0.004, 0]; let deck = 0;
  sc.grid(Z.length, X.length, (i, j) => { const u = Z[i], h = wide(u) * X[j], y = rise(u) + (j < 6 ? DECK - 0.004 - lap[j] * 0.8 : j === 6 || j === 9 ? 0.021 + 0.004 * (1 - Math.abs(u)) : 0.002) * (u > 0.9 ? 0.75 : 1); return put(h, y, u * LONG + (u > 0.9 && j > 5 ? 0.012 : 0)); }, {
    w, col: (i, j) => (j === 5 || j === 9 ? rail : j < 5 ? (i === 0 || i === 6 ? rail : j % 2 ? b : a) : j === 7 ? 0x7ff0dc : 0x5a4030), out: (i, j) => { const o = put(0, 0, 0), n = put(j === 5 ? 0.6 : j === 0 ? -0.6 : 0, j < 6 ? 1 : -1, 0).sub(o); return n; } }); deck = sc.mark();
  // stem and stern boards, so neither end is open
  for (const [i, s] of [[0, -1], [Z.length - 1, 1]]) { const u = Z[i], P = X.map((x, j) => put(wide(u) * x, rise(u) + (j < 6 ? DECK - 0.004 : j === 6 || j === 9 ? 0.021 : 0.002) * (u > 0.9 ? 0.75 : 1), u * LONG + (u > 0.9 && j > 5 ? 0.012 : 0))), c = V(); for (const p of P) c.add(p); c.divideScalar(P.length); sc.grid(2, P.length, (r, j) => (r ? c : P[j]), { col: rail, w, ink: false, out: () => put(0, 0, s).sub(put(0, 0, 0)) }); }
  if (feet) for (const z of FEET) sc.tube([-1, -0.6, 0, 0.6, 1].map((x) => put(x * 0.112, DECK + 0.082 * Math.sqrt(1 - Math.min(0.999, x * x)) - 0.012, z + 0.05 * x * (z > 0 ? 1 : -1))), [0.0115, 0.012, 0.012, 0.012, 0.0115], { n: 4, col: (i) => (i % 2 ? rope : 0x9c7748), w, cap: [0, 0] });
  // rope whipping round the stem
  for (const u of [0.76, 0.8]) { const h = wide(u) * 1.06, y = rise(u); sc.tube([-1, -0.3, 0.3, 1].map((x) => put(h * x, y + DECK * (Math.abs(x) > 0.9 ? 0.6 : 0.99), u * LONG)), [0.009, 0.01, 0.01, 0.009], { n: 3, col: rope, w, cap: [0, 0], ink: false }); }
  return deck;
}

/** The board under a rider's feet, on a bone of its own. Built in the bind pose, once, the first time it is asked for. */
export function layBoard(rig) {
  rig.joint('board', 'body', 0, 0, 0); const sc = new Sculpt(rig), g = new THREE.Group(); buildBoard(sc, (x, y, z) => V(x, y, z), 'board', BOARDS[rig.id] || BOARDS.rest);
  rig.root.add(g); sc.build(g, { sphere: new THREE.Sphere(V(0, 0.2, 0), 1.4) }); g.visible = false; return g;
}

const S = Math.sin, C = Math.cos, clamp = (x, a, b) => Math.min(b, Math.max(a, x)), LR = ['L', 'R'], SIDE = { L: 1, R: -1 }, Z1 = V(0, 0, 1), X1 = V(1, 0, 0), Y1 = V(0, 1, 0), rot = () => new THREE.Quaternion();
/** Riding: left foot in front, body turned side-on to the right, eyes where the board is going.
 *  The rig works out speed and slope from how its root moves; rig.lean (-1 right .. 1 left, the way the turn goes) is the only thing it has to be told.
 *  rig.rush (0..1), rig.slope (radians, nose up +) and rig.climb (metres a second, up +) may be set to overrule that. */
export function riding(k) {
  const { r, d, size, thigh, shin, leg0, add, arm, hand, rest, breathe, twoBone, aim } = k, M = { v: 0, vy: 0, lean: 0, slope: 0, sL: 0, sR: 0 /* how far each hand is down at the sand */, at: V(), seen: false, t: 0 }, qb = rot(), qh = rot(), ql = rot(), qf = rot(), q1 = rot(), J = V(), F = V(), up = V(), out = V(), dir = V(), E = new THREE.Euler();
  /** How we are moving, from where the root was last time. */
  const sense = (ride) => {
    const p = r.root.position, dt = clamp(r.wasDt, 1e-3, 0.1); if (M.seen && r.time - M.t < 0.3) { const x = p.x - M.at.x, y = p.y - M.at.y, z = p.z - M.at.z, far = Math.hypot(x, y, z); if (far < 2) { const e = 1 - Math.exp(-7 * dt); M.v += (Math.hypot(x, z) / dt - M.v) * e; M.vy += (y / dt - M.vy) * e; } } else M.v = M.vy = M.slope = 0;
    if (r.climb !== undefined) M.vy = r.climb; M.at.copy(p); M.seen = true; M.t = r.time; const e = 1 - Math.exp(-9 * dt); M.lean += (clamp(r.lean || 0, -1, 1) - M.lean) * e; const s = r.slope ?? (ride ? (M.v > 0.8 ? Math.atan2(M.vy, M.v) : 0) : clamp(M.vy * 0.07, -0.42, 0.34)); M.slope += (clamp(s, -0.7, 0.7) - M.slope) * (1 - Math.exp(-(ride ? 12 : 5) * dt)); return r.rush ?? clamp(M.v / 11, 0, 1);
  };
  /** Put a leg between hip and deck: ankle over its rope, sole flat on the plank, knee over the toes. */
  const step = (b, w, q, z, yaw, hx, hy, hz) => {
    const s = SIDE[q]; J.set(s * d.hipX, -0.03, 0).applyQuaternion(qh); J.x += hx; J.y += hy; J.z += hz; F.set(0.012, DECK + d.ankY - 0.004, z).applyQuaternion(qb); F.y += b.board.position.y; up.set(S(yaw), 0.12, C(yaw)).applyQuaternion(qb);
    const bend = twoBone(J, F, thigh, shin, up, out, dir); aim(ql, out, dir); E.setFromQuaternion(qf.copy(qh).invert().multiply(ql)); add(b['leg' + q], E.x * w, E.y * w, E.z * w); add(b['shin' + q], bend * w); ql.multiply(q1.setFromAxisAngle(X1, bend)); qf.copy(qb).multiply(q1.setFromAxisAngle(Y1, yaw)); E.setFromQuaternion(ql.invert().multiply(qf)); add(b['foot' + q], E.x * w, E.y * w, E.z * w);
  };
  /** However the body is still easing out of its last pose, the feet stay in their ropes. k: 0..1 while stepping on. */
  const YAW = { L: -0.95, R: -1.6 }, H = V();
  r.lock = (k) => {
    const b = r.bones; for (const [i, q] of LR.entries()) {
      const z = FEET[i], yaw = YAW[q], leg = b['leg' + q], shin1 = b['shin' + q], foot = b['foot' + q]; H.copy(leg.position).applyQuaternion(b.hips.quaternion).add(b.hips.position); F.set(0.012, DECK + d.ankY - 0.004, z).applyQuaternion(b.board.quaternion).add(b.board.position); up.set(S(yaw), 0.12, C(yaw)).applyQuaternion(b.board.quaternion);
      const bend = twoBone(H, F, thigh, shin, up, out, dir); aim(ql, out, dir); leg.quaternion.slerp(q1.copy(b.hips.quaternion).invert().multiply(ql), k); shin1.quaternion.slerp(q1.setFromAxisAngle(X1, bend), k); ql.multiply(q1); qf.copy(b.board.quaternion).multiply(q1.setFromAxisAngle(Y1, yaw)); foot.quaternion.slerp(ql.invert().multiply(qf), k);
    }
  };
  /** o: high (hips above the ankles, share of the leg), side-on turn, tip and roll of the hips, shift x and z of the hips, roll and pitch of the board, lift of the whole */
  const mount = (b, w, o) => {
    const wd = 0.15; qb.setFromEuler(E.set(-o.pitch, 0, o.roll)); b.board.position.y = Math.abs(S(o.roll)) * wd * 0.82 + 0.004; b.board.quaternion.copy(qb); // the low edge stays in the sand
    qh.setFromAxisAngle(Z1, o.tilt).multiply(q1.setFromAxisAngle(Y1, o.turn)).multiply(q1.setFromAxisAngle(X1, o.tip)); let hy = b.board.position.y + DECK + d.ankY + o.high * leg0; const hx = o.x * size, hz = o.z * size;
    for (const [i, q] of LR.entries()) { J.set(SIDE[q] * d.hipX, -0.03, 0).applyQuaternion(qh); F.set(0.012, DECK + d.ankY - 0.004, FEET[i]).applyQuaternion(qb); hy = Math.min(hy, F.y + b.board.position.y - J.y + Math.sqrt(Math.max(0.01, (leg0 * 0.985) ** 2 - (F.x - hx - J.x) ** 2 - (F.z - hz - J.z) ** 2))); } // no higher than the legs reach
    b.hips.position.x += hx * w; b.hips.position.y += (hy - (d.hipY + 0.03)) * w; b.hips.position.z += hz * w; E.setFromQuaternion(qh); add(b.hips, E.x * w, E.y * w, E.z * w);
    step(b, w, 'L', FEET[0], YAW.L, hx, hy, hz); step(b, w, 'R', FEET[1], YAW.R, hx, hy, hz);
  };
  r.clip('ride', (b, t, _k, w) => {
    if (!b.board) return; const go = sense(true), L = M.lean, A = Math.abs(L), toe = Math.max(0, -L), heel = Math.max(0, L), live = 0.35 + 0.65 * go, bob = wave(r.time, 0.9) * 0.012 * live + wave(r.time, 2.3, 1) * 0.006 * go, low = clamp(0.2 * go + 0.25 * A * (0.4 + 0.6 * go) + 0.42 * r.thud, 0, 0.52);
    mount(b, w, { high: 0.9 - low + bob, turn: lerp(-0.82, -1.12, go), tip: 0.12 + 0.2 * go + 0.14 * toe - 0.24 * heel + 0.3 * r.thud, tilt: -0.34 * L * (0.5 + 0.5 * go), x: 0.19 * heel - 0.07 * toe + 0.02, z: -0.02 - 0.05 * go, roll: -0.46 * L + 0.012 * wave(r.time, 1.3) * go, pitch: M.slope }); breathe(b, r.time, w);
    // the upper body comes round to look where the board is going, and further into a turn
    add(b.spine, (0.08 + 0.12 * go + 0.18 * toe - 0.16 * heel) * w, (0.16 + 0.1 * L) * w, 0.1 * L * w); add(b.chest, (0.05 + 0.08 * go + 0.1 * toe - 0.1 * heel) * w, (0.24 + 0.14 * L) * w, 0.05 * L * w); add(b.neck, (-0.06 - 0.1 * go) * w, (0.2 + 0.08 * L) * w); add(b.head, (-0.1 - 0.16 * go - 0.12 * toe + 0.2 * heel) * w, (0.24 + 0.14 * L) * w, 0.12 * L * w);
    const f = 0.06 * wave(r.time, 0.7) * live, g = 0.06 * wave(r.time, 0.83, 1.4) * live; arm(b, w, 'L', -0.18 - 0.1 * go + 0.25 * heel, lerp(0.42, 0.98 - 0.62 * heel, go) + f + 0.35 * toe, 0.42 - 0.1 * go + 0.3 * toe - 0.15 * heel, -0.2); arm(b, w, 'R', 0.1 - 0.5 * toe, lerp(0.42, 1.02 - 0.7 * toe, go) + g + 0.34 * heel, lerp(0.5, 0.86, go) - 0.3 * heel - 0.5 * toe, 0.1); // the inside arm drops, the outside one goes up hand(b, w, 'L', 0.12, 0.04, 0, 0.18 + f); hand(b, w, 'R', 0.16, 0.08, 0, 0.26 + g);
    // laid over hard, the inside hand draws a line in the sand
    const want = sm(0.55, 0.95, A) * sm(0.25, 0.6, go), y = 0.075 + 0.012 * wave(r.time, 3.1), ek = 1 - Math.exp(-8 * r.wasDt); M.sR += ((toe ? want : 0) - M.sR) * ek; M.sL += ((heel ? want : 0) - M.sL) * ek; for (const [q, skim] of [['R', M.sR], ['L', M.sL]]) if (skim > 0.01) { if (q === 'R') { rest('R', w * skim, 'body', [0.5 * size, y, 0.0], [0, -0.4, -0.7], [0.75, -0.5, -0.4], [-0.3, 0.6, 0.6], 0.04); r.hold.R.self = true; } else { rest('L', w * skim, 'body', [0.56 * size, y, 0.1 * size], [0, 0.3, -1], [0.72, -0.5, -0.45], [-0.4, -0.4, 0.7], 0.04); r.hold.L.self = true; } }
  });
  // Off a ridge: everything long and wide, nose of the board up, then down to meet the ground with bent knees
  r.clip('rideair', (b, t, _k, w) => {
    if (!b.board) return; sense(false); const L = M.lean, fall = clamp(-M.vy / 7, 0, 1), rise1 = clamp(M.vy / 5, 0, 1), long = sm(0, 0.22, t) * (1 - 0.35 * fall), f = wave(t, 1.1) * 0.05, g = wave(t, 1.3, 1) * 0.05;
    mount(b, w, { high: lerp(0.72, 0.97, long) - 0.1 * fall, turn: -1.0, tip: 0.1 - 0.12 * long + 0.16 * fall, tilt: -0.16 * L, x: 0.02, z: -0.02 + 0.05 * rise1, roll: -0.3 * L + f, pitch: 0.12 + M.slope });
    add(b.spine, (-0.06 * long + 0.14 * fall) * w, 0.2 * w, 0.05 * L * w); add(b.chest, (-0.12 * long + 0.08 * fall) * w, 0.26 * w); add(b.neck, 0, 0.2 * w); add(b.head, (0.02 + 0.2 * fall - 0.12 * long) * w, 0.26 * w, 0.06 * w);
    arm(b, w, 'L', -0.12, 1.32 + 0.3 * long + f, 0.16 + 0.2 * fall, -0.05); arm(b, w, 'R', 0.18, 1.5 + 0.36 * long + g, 0.22 + 0.25 * fall, 0.05); hand(b, w, 'L', 0.02, 0, 0, 0.12); hand(b, w, 'R', 0.02, 0, 0, 0.12);
  });
  // The storm-cloak open over a board: bent forward under it like a gull, a fist on each batten, the board hanging level below
  r.clip('rideglide', (b, t, _k, w) => {
    if (!b.board) return; sense(false); const f = wave(t, 0.55), g = wave(t, 0.38, 1), L = M.lean;
    mount(b, w, { high: 0.74 + 0.02 * f, turn: -0.42, tip: 0.62, tilt: -0.12 * L + 0.04 * g, x: 0.0, z: -0.14, roll: -0.2 * L + 0.05 * g, pitch: 0.14 + 0.04 * f }); add(b.spine, 0.2 * w, 0.14 * w); add(b.chest, 0.2 * w, 0.12 * w); add(b.neck, -0.28 * w, 0.06 * w); add(b.head, (-0.42 - 0.03 * f) * w, 0.1 * w);
    for (const q of LR) { arm(b, w, q, 0.1, 1.5, 0.25); hand(b, w, q, 1); if (r.cloak) { const x = d.shX + (d.up + d.fo) * 0.9, a = x / 1.34; rest(q, w * r.cloakK, 'ck' + q, [x, d.shY + 0.05 + 0.1 * S(a * 2.6), -0.115], [0.25, -0.9, 0.3], [0.45, 0.65, -0.35], [0.85, -0.45, 0.1]); r.hold[q].self = true; } }
  });
}
