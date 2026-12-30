// Four legs: the bench that chapter eight's beasts are built on. bench() works in the beast's own units; legs() makes shoulder, elbow, wrist and toes of each leg, skins them, and gives clips something to walk with.
// Clips move the toes (step, put, gait), never the leg: the Kit's reach finds the knee, whatever the body above it does. Units are the beast's own; x is outwards.
import { THREE, clamp, tread, tube, lathe } from './drumlin.js';
import { M, V } from './neverwing.js';

export const smooth = (k) => k * k * (3 - 2 * k), LR = [[1, 'L'], [-1, 'R']];
/** f: metres to a unit. J a joint, put a part, stiff a frame without its scale (for bones and eyes). */
export function bench(K, f) {
  const G = M(0, 0, 0, 0, 0, 0, f), at = (m) => (m ? G.clone().multiply(m) : G);
  return { G, f, J: (j, up, x, y, z) => K.joint(j, up, x * f, y * f, z * f), put: (b, g, c, o = {}) => K.put(b, g, c, { ...o, at: at(o.at) }), stiff: (m) => { const p = V(), q = new THREE.Quaternion(); at(m).decompose(p, q, V()); return new THREE.Matrix4().compose(p, q, V(1, 1, 1)); } };
}
/** Who holds a point at u: [[bone, from], ...]; soft: how far one reaches into the next. */
export const bands = (list, soft = 0.08) => (u) => { let i = list.length - 1; while (i > 0 && u < list[i][1] - soft) i--; if (!i) return [[list[0][0], 1]]; const w = smooth(clamp((u - list[i][1] + soft) / (2 * soft))); return [[list[i - 1][0], 1 - w], [list[i][0], w]]; };
/** Where along a smooth tube through pts each of them lies, 0..1. */
export function marks(pts) { const cv = new THREE.CatmullRomCurve3(pts.map((p) => V(...p)), false, 'centripetal'); let from = 0; return pts.map((p, i) => { if (!i) return 0; if (i === pts.length - 1) return 1; let b = from, d = 1e9; const q = V(...p); for (let k = Math.ceil(from * 200); k <= 200; k++) { const e = cv.getPointAt(k / 200).distanceTo(q); if (e < d) { d = e; b = k / 200; } } return (from = b); }); }
/** list: [{ n: 'f' | 'h', up, hip, knee, hock, toe, pole, r: [four radii], seg, sides, sx, of, soft, color, ink }], given for the left. Bones n + side + 1..4; 3 and 4 stand on the ground. */
export function legs(K, B, list) {
  const L = {}, v = V(), X = V(1, 0, 0), { f } = B;
  for (const l of list) for (const [s, S] of LR) {
    const m = l.n + S, P = [l.hip, l.knee, l.hock, l.toe].map(([x, y, z]) => [s * x, y, z]); B.J(m + '1', l.up, ...P[0]); B.J(m + '2', m + '1', ...P[1]); B.J(m + '3', 'body', ...P[2]); B.J(m + '4', m + '3', ...P[3]); K.reach(m + '1', m + '2', m + '3', l.pole);
    const u = marks(P), rad = (x) => { let i = 1; while (i < 3 && x > u[i]) i++; const k = clamp((x - u[i - 1]) / (u[i] - u[i - 1])); return l.r[i - 1] + (l.r[i] - l.r[i - 1]) * k; }, hold = bands([[m + '1', 0], [m + '2', u[1]], [m + '3', u[2]]], 0.09);
    if (l.r) B.put(m + '1', tube(P, rad, { seg: K.n(l.seg || 10), sides: K.n(l.sides || 10), cap: 0.4, sx: l.sx || 1 }), l.color ?? null, { of: typeof l.of === 'function' ? l.of(s) : l.of, soft: l.soft && ((x, y, z, a, c) => l.soft(x, y, z, a, s, c)), skin: (x, y, z, a) => hold(a), ink: l.ink });
    L[m] = { s, f: l.n === 'f', toe: P[3], up: V(P[2][0] - P[3][0], P[2][1] - P[3][1], P[2][2] - P[3][2]).multiplyScalar(f), b3: K.rig.bones[m + '3'], b4: K.rig.bones[m + '4'], d: [0, 0, 0, 0, 0] };
  }
  /** The toes of one leg, moved out, up and forward; a: the heel comes up over them; p: they point down. */
  const step = (m, x = 0, y = 0, z = 0, a = 0, p = 0) => { const d = L[m].d; d[0] += x; d[1] += y; d[2] += z; d[3] += a; d[4] += p; };
  K.rig.tick(() => { for (const m in L) { const l = L[m], [x, y, z, a, p] = l.d; v.copy(l.up).applyAxisAngle(X, a).sub(l.up); l.b3.position.x += x * l.s * f + v.x; l.b3.position.y += y * f + v.y; l.b3.position.z += z * f + v.z; l.b3.rotation.x += a; l.b4.rotation.x += p - a; l.d.fill(0); } });
  return { L, step, each: (fn) => { for (const m in L) fn(m, L[m]); },
    /** The same, given as a place. */ to: (m, w, x, y, z, a = 0, p = 0) => { const l = L[m]; step(m, w * (x - l.toe[0]) * l.s, w * (y - l.toe[1]), w * (z - l.toe[2]), w * a, w * p); },
    /** One bar of walking. order: when each of hL, fL, hR, fR sets off. len: how far a foot travels while it stands. */ gait: (w, k, { len, lift, duty = 0.62, order = [0, 0.25, 0.5, 0.75], heel = 0.7, toe = 0.6, hind = 1 }) => ['hL', 'fL', 'hR', 'fR'].forEach((m, i) => { const [z, y, r] = tread(k + order[i], duty), h = L[m].f ? 1 : hind; step(m, 0, w * y * lift * h, w * z * len, w * (r > 0 ? r * heel : r * heel * 0.4), w * r * toe); }) };
}
/** How many metres a second a gait was drawn for. */
export const speed = (f, { len, duty = 0.62 }, secs) => len * f / duty / secs;
/** A cupped ear, standing up from its root: w wide each way, h high. s: which way its tip leans (0: neither). */
export const cup = (seg, w, h, s = 0, deep = 0.8) => lathe([[0, -0.22], [0.9, -0.22], [1, 0], [0.96, 0.24], [0.76, 0.52], [0.46, 0.78], [0.17, 0.96], [0, 1]], seg, (v) => { const k = clamp((v.y + 0.22) / 1.22); v.x = v.x * w + s * 0.25 * w * k; v.z = (v.z > 0 ? -v.z * 0.3 : v.z) * w * deep + 0.25 * w * (1 - k * k); v.y *= h; });
/** What every one of them does with bones core, chest, neck, head, earL, earR (and jaw, and a tail1.. if it has them). x, y, z: nod, look aside, tilt. */
export const acts = (f, tails = 0) => ({
  nod: (b, w, x, y = 0, z = 0) => { b.neck.rotation.x += w * x * 0.45; b.neck.rotation.y += w * y * 0.4; b.head.rotation.x += w * x * 0.55; b.head.rotation.y += w * y * 0.6; b.head.rotation.z += w * z; },
  ears: (b, w, back, out = 0, one = 0) => { for (const [s, S] of LR) if (!one || one === s) { b['ear' + S].rotation.x -= w * back; b['ear' + S].rotation.z -= w * s * out; } },
  low: (b, w, y, pitch = 0, roll = 0) => { b.core.position.y -= w * y * f; b.core.rotation.x += w * pitch; b.core.rotation.z += w * roll; },
  puffs: (b, w, p, a = 1) => { const q = Math.sin(p) * a * w; b.core.scale.x += 0.022 * q; b.core.scale.y += 0.016 * q; }, jaw: (b, w, x) => { b.jaw.rotation.x += w * x; },
  tail: (b, w, x, z = 0) => { for (let i = 1; i <= tails; i++) { const k = i > 1 ? 0.7 : 1; b['tail' + i].rotation.x += w * x * k; b['tail' + i].rotation.z += w * z * k; } },
});
/** What a foot leaves behind: count prints that stay where they were put (in the world), and fade. draw(put): the print, flat on the ground round 0, 0, as wide as one unit. Call before K.finish(). feet: bones whose landing makes one. */
export function prints(K, B, feet, count, draw, secs = 5) {
  const { rig } = K, b = rig.bones, P = Array.from({ length: count }, (_, i) => { const id = 'print' + i; B.J(id, 'body', 0, 0, 0); draw((g, c, m) => B.put(id, g, c, { at: m, layer: 'print' })); return { id, at: V(), age: 99, yaw: 0 }; }), up = {}, v = V(), rest = {}, I = new THREE.Matrix4(), inv = new THREE.Matrix4(); let next = 0;
  return () => rig.tick((t, dt) => { // after the legs
    rig.root.updateMatrixWorld(); inv.copy(rig.body.matrixWorld).invert(); const go = rig.cur.name === 'walk' || rig.cur.name === 'run';
    for (const m of feet) { v.setFromMatrixPosition(K.seat(b[m], rig.root, I)); rest[m] ??= v.y; const air = v.y > rest[m] + 0.012 * rig.height; if (up[m] && !air && go) { const p = P[next++ % count]; v.y = 0.006 * rig.height; p.at.copy(v.applyMatrix4(rig.root.matrixWorld)); p.age = 0; p.yaw = rig.root.rotation.y; } up[m] = air; }
    for (const p of P) { p.age += dt; const o = b[p.id], k = clamp((secs - p.age) * 1.2); o.position.copy(p.at).applyMatrix4(inv); o.rotation.set(0, p.yaw - rig.root.rotation.y - rig.body.rotation.y, 0); o.scale.setScalar(Math.max(1e-4, p.age < secs ? k : 0)); }
  });
}
