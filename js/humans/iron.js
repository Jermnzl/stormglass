// The Mint: iron boots, strapped on over whatever people came in, and which way things fall.
//
//   rig.setBoots(true | false)   a yellow sole and a brass toe-cap under every shoe. 490 triangles a pair, ink and all.
//   rig.setDown(v | null)        v: where things fall, in the world. The root is turned by somebody else (js/core/boots.js); this lets hair, coats and hats hang that way.
//                                Every frame or once, whichever is easier. Chains (hair tails, scarves, coat tails) follow by themselves, `fall` in their options says how far (0.92; hoods and bags 0.3).
//                                Locks of hair without a chain move with one bone, `mane`, that every tip hangs from (body.js, lock).
import * as THREE from 'three';
import { V, Sculpt } from './kit.js';

const TAU = Math.PI * 2, S = Math.sin, C = Math.cos, pos = (x) => Math.max(0, x), LR = ['L', 'R'], SIDE = { L: 1, R: -1 }, YELLOW = 0xffc928, BRASS = 0xd9a441, GLINT = 0xf6d37a;
/** How far they lift their owner. */
export const IRON = 0.018;
export function layIron(rig) {
  const sc = new Sculpt(rig), d = rig.d, g = new THREE.Group(), pw = (x, e) => Math.sign(x) * Math.abs(x) ** e;
  for (const q of LR) {
    const F = rig.sole?.[q] || { len: 0.25, x: () => SIDE[q] * d.hipX * 1.045, half: () => 0.044, top: () => 0.06 }, w = 'iron' + q, z = (u) => -0.06 + (u + 1) / 2 * F.len; rig.joint(w, 'foot' + q, F.x(0), 0.006, z(0));
    // the sole stands out all round, so that it is seen from above; dark iron underneath
    sc.grid(4, 10, (i, j) => { const a = (j + 0.5) / 10 * TAU, u = C(a), k = [1.05, 1.2, 1.2, 1.05][i]; return V(F.x(u) + Math.sign(S(a)) * F.half(u * 0.99) * k, [0.012, 0.008, -0.013, -IRON][i], z(u * (i % 3 ? 1.05 : 1.0))); }, { col: (i) => (i === 2 ? 0xc78a12 : YELLOW), w });
    sc.grid(2, 6, (i, j) => { const a = (j + 0.5) / 6 * TAU, u = C(a) * (i ? 0 : 1); return V(F.x(u) + (i ? 0 : Math.sign(S(a)) * F.half(u) * 1.05), -IRON, z(u)); }, { col: 0x4a4038, w, ink: false, out: () => V(0, -1, 0) });
    // the cap: over the toes, a rolled edge behind
    const U = [0.34, 0.36, 0.7, 1.02, 1.09], K = [0.86, 1.13, 1.17, 1.28, 0.05]; /* the last row shuts it */ sc.grid(5, 6, (i, j) => { const u = U[i], v = Math.min(0.96, u), a = (j / 5 - 0.5) * Math.PI, h = F.top(v) * (K[i] + (i ? 0.06 : 0)) + (i ? 0.008 : 0); return V(F.x(v) + pw(S(a), 0.72) * F.half(v) * K[i], (i ? 0.004 : 0.012) + h * pos(C(a)) ** 0.72, z(u)); }, { closed: false, col: (i) => (i ? BRASS : GLINT), w });
    // one strap over the instep
    sc.tube(Array.from({ length: 5 }, (_, i) => { const a = (i / 4 - 0.5) * Math.PI, h = F.top(-0.15); return V(F.x(-0.15) + pw(S(a), 0.72) * (F.half(-0.15) + 0.004), (i % 4 ? 0.02 : 0) + (h - 0.012) * pos(C(a)) ** 0.72, z(-0.15)); }), Array(5).fill([0.0035, 0.012]), { n: 4, front: V(0, 0, 1), col: 0x6b4632, w, cap: [0, 0], ink: false });
  }
  rig.root.add(g); sc.build(g, { sphere: new THREE.Sphere(V(0, 0.2, 0), 1.2) }); const was = rig.setFar; let far = false; g.setOn = (v) => { g.on = v; g.visible = v && !far; }; if (was) rig.setFar = (v) => { far = !!v; was(v); g.setOn(g.on); }; g.tris = sc.tris; return g;
}

const _q = new THREE.Quaternion(), _g = V(), SHARE = { 1: [1], 2: [0.62, 0.38], 3: [0.5, 0.3, 0.2] };
/** Called once a frame before the pose is eased: how far, and which way, things have swung from where they usually hang. */
export function hanging(rig, dt) {
  const h = rig.sag ||= { x: 0, y: 0, z: 0, a: 0, b: 0, c: 0, on: 0 }; if (!rig.fall && !h.on) return;
  if (rig.fall) _g.copy(rig.fall).normalize().applyQuaternion(rig.root.getWorldQuaternion(_q).invert()); else _g.set(0, -1, 0);
  const th = Math.acos(Math.max(-1, Math.min(1, -_g.y))), n = 1 / Math.max(0.35, Math.hypot(_g.x, _g.z)), e = 1 - Math.exp(-4.5 * (dt || 0)), to = { x: _g.x, y: _g.y + 1, z: _g.z, a: th * _g.x * n, b: th * _g.z * n }; to.c = Math.max(0, th - Math.hypot(to.a, to.b)); for (const k in to) h[k] += (to[k] - h[k]) * e; // c: straight up, and no telling which way round
  h.on = Math.abs(h.x) + Math.abs(h.y) + Math.abs(h.z) > 0.004 ? 1 : 0; const B = rig.bones, u = pos(h.y - 1), s = rig.d.hd / 0.27;
  for (const c of rig.chains) { const m = c.names.length; c.way ??= rig.abs[c.names[0]].z > 0.045 ? -1 : 1; const k = c.fall ?? (/^(hood|bag|muff)/.test(c.names[0]) ? 0.3 : 0.92); c.names.forEach((name, i) => { const f = k * (SHARE[m]?.[i] ?? (m - i) / (m * (m + 1) / 2)), r = B[name].rotation; r.x += f * (c.way * h.c - h.b); r.z += f * h.a; }); }
  B.mane.position.x += 0.034 * s * h.x; B.mane.position.y += 0.034 * s * h.y; B.mane.position.z += 0.034 * s * h.z; if (B.hat) { B.hat.position.y += 0.007 * h.y; B.hat.position.z += 0.012 * h.z; B.hat.rotation.z -= 0.05 * h.x; }
  const f = 0.85 * pos(h.z) + 1.1 * u, b = 0.85 * pos(-h.z) + 1.1 * u; h.f = f; h.k = b; h.u = u;
}
/** The skirts of a coat, and of a dress, which keeps its manners. Called by the ticks that move them (body.js). */
export const flapped = (rig, B) => { const h = rig.sag; if (!h?.on) return; if (B.cfL) for (const q of LR) { const s = SIDE[q]; B['cf' + q].rotation.x -= h.f; B['cb' + q].rotation.x += h.k; B['cf' + q + '2'].rotation.x -= 0.25 * h.f; B['cb' + q + '2'].rotation.x += 0.25 * h.k; for (const n of ['cf', 'cb']) B[n + q].rotation.z += s * 0.35 * h.u + 0.5 * h.x; } if (B.skF) { B.skF.rotation.x -= 0.5 * h.f; B.skB.rotation.x += 0.5 * h.k; for (const n of ['skF', 'skB']) { B[n].rotation.z += 0.4 * h.x; B[n].scale.x *= 1 + 0.3 * h.u; } } };
