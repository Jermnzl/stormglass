import * as THREE from 'three';
// Feet keep time with the ground: a walk or run plays exactly as fast as the body is being carried along, so no foot ever skates, however fast the game chooses to move it.
/** made: { walk, run }, the metres per second each clip was drawn for. Somewhere the root does not move (sheets, portraits) the clip plays as drawn. most: how much faster than drawn its legs can go. */
export function pace(rig, made, most = 1.8) {
  let x = null, z = 0, v = 0;
  rig.tick((t, dt) => {
    const p = rig.root.position, c = rig.cur, d = x === null || !(dt > 0) ? 0 : Math.hypot(p.x - x, p.z - z) / dt / (rig.root.scale.x || 1); x = p.x; z = p.z;
    if (!made[c.name]) { v = 0; return; } if (d > 0.04 && d < 9) v = v ? v + (d - v) * Math.min(1, dt * 7) : d; c.speed = v ? Math.min(most, Math.max(0.35, v / made[c.name])) : 1;
  });
}
/** Moves everything a kit has been given along z, so that the finished body stands in the middle of its own length (the battle camera makes room for the longer end on both sides). Call it just before finish(). */
export function recentre(K, dz) {
  const T = K.M.body.clone().makeTranslation(0, 0, dz); for (const [n, M] of Object.entries(K.M)) if (n !== 'body') M.premultiply(T);
  for (const [n, up] of Object.entries(K.up)) if (up === 'body') { const b = K.rig.bones[n]; b.position.z += dz; K.rig.rest.get(b).p.z += dz; }
  for (const P of K.parts) if (!P.local) P.at = P.at ? T.clone().multiply(P.at) : T;
}
/** Two-bone arms that are posed by the hand. list: [{ up, low, hand }], bone names of the left side; the right is mirrored (single: true for one alone).
 *  Hands belong to the chest: rig.hand('handL', out, up, forward) moves one in the chest's own axes, the elbow finds its place, and whatever a clip adds to
 *  the hand bone's rotation is how the hand itself is turned, wherever the arm may point. rig.elbow('handL', out, up, forward) leans the elbow that way. */
export function arms(s, list) {
  const { rig } = s, V = (a) => new THREE.Vector3(...a), swap = (n) => n.replace(/L(\d*)$/, 'R$1'), I = new THREE.Vector3(), basis = (y, z) => { z.addScaledVector(y, -z.dot(y)).normalize(); return new THREE.Matrix4().makeBasis(I.crossVectors(y, z).clone(), y, z); };
  const all = list.flatMap((l) => (l.single ? [l] : [l, { up: swap(l.up), low: swap(l.low), hand: swap(l.hand), q: -1 }])).map((l) => {
    const H = V(s.pos[l.up]), E = V(s.pos[l.low]), W = V(s.pos[l.hand]), a = E.clone().sub(H), b = W.clone().sub(E), n = W.clone().sub(H).normalize(), pole = a.clone().addScaledVector(n, -a.dot(n)).normalize(), L1 = a.length(), L2 = b.length();
    return { q: 1, ...l, reach: W.clone().sub(H), pole, L1, L2, r1: basis(a.normalize(), pole.clone()).transpose(), r2: basis(b.normalize(), pole.clone()).transpose(), u: rig.bones[l.up], l: rig.bones[l.low], h: rig.bones[l.hand], d: new THREE.Vector3(), e: new THREE.Vector3() };
  }), by = new Map(all.map((l) => [l.hand, l]));
  rig.hand = (n, x, y, z) => { const l = by.get(n); l.d.x += l.q * x; l.d.y += y; l.d.z += z; }; rig.elbow = (n, x, y, z) => { const l = by.get(n); l.e.x += l.q * x; l.e.y += y; l.e.z += z; };
  const n = new THREE.Vector3(), K = new THREE.Vector3(), p = new THREE.Vector3(), Q1 = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), T = new THREE.Vector3();
  rig.tick(() => { for (const l of all) {
    T.copy(l.reach).add(l.d); n.copy(T); let d = n.length() || 1; n.divideScalar(d); d = Math.min((l.L1 + l.L2) * 0.998, Math.max(Math.abs(l.L1 - l.L2) + 1e-3, d)); T.copy(n).multiplyScalar(d);
    p.copy(l.pole).add(l.e); p.addScaledVector(n, -p.dot(n)); if (p.lengthSq() < 1e-5) p.set(0, -1, 0).addScaledVector(n, n.y); p.normalize(); const a = (l.L1 * l.L1 - l.L2 * l.L2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l.L1 * l.L1 - a * a)); K.copy(n).multiplyScalar(a).addScaledVector(p, h);
    Q1.setFromRotationMatrix(basis(K.clone().normalize(), p.clone()).multiply(l.r1)); Q2.setFromRotationMatrix(basis(T.clone().sub(K).normalize(), p.clone()).multiply(l.r2));
    l.u.quaternion.copy(Q1); l.l.quaternion.copy(Q1).invert().multiply(Q2); l.h.quaternion.premultiply(Q2.invert()); l.d.set(0, 0, 0); l.e.set(0, 0, 0);
  } });
}
/** One billowing mass out of many balls: lobes [[x, y, z, r], ...] round c. geo.shade(dark, mid, light) colours it the way clouds are lit: bruised under every lobe and white on top of it. */
export function billow(blob, c, lobes, w = 14, h = 9) {
  const L = lobes.map(([x, y, z, r]) => [new THREE.Vector3(x, y, z), r]), p = new THREE.Vector3(), o = new THREE.Color(), reach = (d) => { let far = 0.02; for (const [q, r] of L) { const b = q.dot(d), k = b * b - q.lengthSq() + r * r; if (k > 0) far = Math.max(far, b + Math.sqrt(k)); } return far; };
  const g = blob(c, 1, { w, h, f: (v, d) => { v.copy(d).multiplyScalar(reach(d)); } });
  g.shade = (dark, mid, light) => { const S = [dark, mid, light].map((x) => new THREE.Color(x)); return (x, y, z) => { p.set(x - c[0], y - c[1], z - c[2]); let best = 9, k = 0; for (const [q, r] of L) { const e = Math.abs(p.distanceTo(q) - r); if (e < best) { best = e; k = (p.y - q.y) / r; } } return k < -0.2 ? o.copy(S[0]).lerp(S[1], Math.max(0, Math.min(1, (k + 0.8) / 0.6))) : o.copy(S[1]).lerp(S[2], Math.min(1, (k + 0.2) / 0.5)); }; };
  return g;
}
