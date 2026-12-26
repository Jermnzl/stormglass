// Props and surfaces of chapter three's moves. They hang themselves up on the stage when this file arrives, so that chapters one and two never pay for them.
import * as THREE from 'three';
import { toon, glow, mergeColored, xf } from '../core/toon.js';
import { extend } from './stage.js';
import { addModes } from './shaders.js';
import { solid, swarm, jag, lathe, flipped, flatUv, washed } from './solids.js';

const V3 = THREE.Vector3, PI = Math.PI, H = PI / 2, S = Math.sin, C = Math.cos;
const box = (x, y, z) => new THREE.BoxGeometry(x, y, z), cyl = (a, b, h, n = 8) => new THREE.CylinderGeometry(a, b, h, n), ball = (r, a = 9, b = 7) => new THREE.SphereGeometry(r, a, b), hoop = (r, t, a = 6, b = 18) => new THREE.TorusGeometry(r, t, a, b), cone = (r, h, n = 6) => new THREE.ConeGeometry(r, h, n);
const tube = (pts, r, n = 14, k = 7) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new V3(...p))), n, r, k);
const paint = (o = {}) => toon(0xffffff, { vertexColors: true, ...o });
/** Parts for a see-through thing: instead of a colour each has a tone (0 dark, 1 pale) and a glow (0 or 1), kept where the texture coordinates go. [geo, tone, glow, matrix] */
export function toned(parts) {
  const out = parts.map(([geo, tone, lit = 0, m]) => { const g = geo.index ? geo.toNonIndexed() : geo.clone(), n = g.attributes.position.count; for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k); if (m) g.applyMatrix4(m); return [g, tone, lit, n]; }), N = out.reduce((a, q) => a + q[3], 0), P = new Float32Array(N * 3), R = new Float32Array(N * 3), U = new Float32Array(N * 2); let at = 0;
  for (const [g, tone, lit, n] of out) { P.set(g.attributes.position.array, at * 3); R.set(g.attributes.normal.array, at * 3); for (let i = 0; i < n; i++) { U[(at + i) * 2] = tone; U[(at + i) * 2 + 1] = lit; } at += n; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(R, 3)); g.setAttribute('uv', new THREE.BufferAttribute(U, 2)); return g;
}
/** A teardrop of fire, foot at the origin, 1 high. rows of [height, colour]. */
const tongue = (stops, n = 7) => { const g = lathe([[.02, 0], [.17, .07], [.24, .22], [.2, .42], [.11, .68], [.03, .92], [.001, 1]], n); return washed(mergeColored([{ geo: g, color: 0xffffff }]), stops); };

// ---------------------------------------------------------------- shells: things drawn with an effect surface
/** Candle snuffer: the cup's mouth lies at y = 0 (radius .5), the cup is about .95 high, the handle goes up and away toward +x. */
function snufferGeo() {
  const w = 0xffffff, cup = [[.5, 0], [.56, .015], [.57, .075], [.5, .1], [.45, .24], [.36, .5], [.24, .74], [.11, .9], [.001, .93]];
  return flatUv(mergeColored([{ geo: lathe(cup, 26), color: w }, { geo: flipped(lathe(cup.slice(2), 20).scale(.94, .96, .94)), color: w }, { geo: hoop(.47, .028, 6, 26), color: w, matrix: xf(0, .2, 0, H) }, { geo: hoop(.3, .024, 6, 22), color: w, matrix: xf(0, .635, 0, H) }, { geo: ball(.085), color: w, matrix: xf(0, .99, 0) },
    { geo: tube([[.3, .5, 0], [.58, .6, 0], [.88, .98, 0], [1.12, 1.55, 0], [1.42, 2, 0], [1.72, 2.1, 0]], .05, 20), color: w }, { geo: ball(.085), color: w, matrix: xf(.34, .5, 0) }, { geo: hoop(.17, .045, 6, 16), color: w, matrix: xf(1.9, 2.12, 0) }, { geo: ball(.065), color: w, matrix: xf(1.12, 1.55, 0) }]));
}
/** The side of a ship that went down long ago: bow toward +x, keel at y = 0, about 7 long and 5.6 high. Three gunports look out on both sides at x = -1.35, 0, 1.35, y = .92. */
function shipGeo() {
  const N = 26, M = 9, parts = [], half = (u, v) => (.16 + .72 * Math.pow(S(PI * Math.min(1, .2 + u * .62 + (1 - u) * .12)), .7)) * (u > .72 ? 1 - Math.pow((u - .72) / .28, 2) * .94 : 1) * (.5 + .5 * Math.pow(v, .5)), X = (u, v) => -3 + u * 6 + (u > .8 ? v * (u - .8) * 3 : 0), Y = (u, v) => v * (1.5 + .5 * Math.pow(Math.abs(u - .45) * 1.9, 2));
  for (const s of [-1, 1]) for (let j = 0; j < M; j++) { const g = new THREE.BufferGeometry(), P = []; for (let i = 0; i < N; i++) { const a = i / N, b = (i + 1) / N, c = j / M, d = (j + .93) / M, q = [[a, c], [b, c], [b, d], [a, d]].map(([u, v]) => [X(u, v), Y(u, v), half(u, v) * s]); for (const k of s > 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]) P.push(...q[k]); } g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); parts.push([g, j === 5 ? .78 : j === 8 ? .92 : .3 + .16 * (j % 2)]); }
  parts.push([box(5.3, .08, 1.1), .3, 0, xf(-.35, 1.42, 0)], [box(1.3, .8, 1.24), .42, 0, xf(-2.5, 1.95, 0)], [box(1.42, .1, 1.4), .9, 0, xf(-2.5, 2.38, 0)], [tube([[2.9, 1.9, 0], [3.6, 2.35, 0], [4.3, 2.65, 0]], .055, 6, 6), .6]);
  for (const s of [-1, 1]) { for (const x of [-1.35, 0, 1.35]) parts.push([box(.5, .42, .06), .06, 0, xf(x, .92, s * .9)], [box(.62, .09, .1), .95, 0, xf(x, 1.19, s * .93, s * -.5)], [cyl(.1, .13, .46, 9), .62, 0, xf(x, .92, s * 1.06, H)], [cyl(.055, .055, .03, 8), .4, 1, xf(x, .92, s * 1.31, H)]); for (const x of [-2.85, -2.5, -2.15]) parts.push([box(.2, .26, .04), .8, 1, xf(x, 1.98, s * .635)]); }
  // three masts, and sails that have seen better days
  for (const [x, h, w] of [[1.75, 3.5, 1.5], [.1, 4.1, 1.8], [-1.55, 3.3, 1.35]]) {
    parts.push([cyl(.045, .08, h, 7), .5, 0, xf(x, 1.4 + h / 2, 0)], [ball(.08, 7, 5), .9, 1, xf(x, 1.45 + h, 0)]);
    for (const [y, k] of [[.36, 1], [.7, .74]]) { parts.push([cyl(.028, .028, w * k * 1.12, 6), .55, 0, xf(x, 1.4 + h * (y + .16), 0, 0, 0, H)]); const g = new THREE.PlaneGeometry(w * k, h * .3, 8, 5), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) / (w * k) + .5, v = p.getY(i) / (h * .3) + .5; p.setXYZ(i, p.getX(i), p.getY(i) + (v < .05 ? .16 * Math.abs(S(u * 9 + x * 5)) + .1 * S(u * 23) : 0), .3 * S(PI * u) * S(PI * (1 - v) * .9)); } g.computeVertexNormals(); const back = flipped(g.clone()); parts.push([g, .86, 0, xf(x, 1.4 + h * y, 0)], [back, .74, 0, xf(x, 1.4 + h * y, 0)]); }
  } return toned(parts);
}

/** A church candle, foot at y = 0, 1 high to the wick, wax run down its sides. Not a solid: it has to keep its own light when the rest of the picture goes dark. */
function taperGeo() {
  const w = 0xffffff, parts = [{ geo: cyl(.13, .15, .94, 12), color: w, matrix: xf(0, .5, 0) }, { geo: hoop(.12, .035, 6, 14), color: w, matrix: xf(0, .965, 0, H) }, { geo: cyl(.013, .016, .09, 5), color: w, matrix: xf(0, 1.01, 0) }, { geo: cyl(.2, .24, .07, 12), color: w, matrix: xf(0, .035, 0) }]; for (let i = 0; i < 9; i++) { const a = i * 2.4, l = .12 + (i * .37 % 1) * .42; parts.push({ geo: new THREE.CapsuleGeometry(.03, l, 3, 6), color: w, matrix: xf(S(a) * .135, .94 - l / 2, C(a) * .135) }, { geo: ball(.042, 6, 5), color: w, matrix: xf(S(a) * .145, .92 - l, C(a) * .145) }); } return flatUv(mergeColored(parts));
}
// ---------------------------------------------------------------- solids
const solids = {
  /** Sluice gate, foot of the frame at y = 0, water leaves toward +z. userData.plate slides up (0 to 1.35), userData.wheel turns about z. */
  sluice() {
    const iron = 0x5f707e, pale = 0x93a6b3, rust = 0x8a5638, parts = [{ geo: box(2.5, .22, .5), color: iron, matrix: xf(0, .11, 0) }, { geo: box(2.62, .3, .46), color: iron, matrix: xf(0, 2.1, 0) }, { geo: box(2.72, .1, .56), color: pale, matrix: xf(0, 2.28, 0) }, { geo: box(.34, .6, .3), color: rust, matrix: xf(0, 2.55, 0) }];
    for (const s of [-1, 1]) { parts.push({ geo: box(.32, 2.1, .42), color: iron, matrix: xf(s * 1.1, 1.15, 0) }, { geo: box(.1, 2, .5), color: pale, matrix: xf(s * .93, 1.15, 0) }, { geo: ball(.16, 8, 6), color: rust, matrix: xf(s * 1.1, 2.4, 0) }); for (let i = 0; i < 4; i++) parts.push({ geo: ball(.055, 6, 4), color: pale, matrix: xf(s * 1.14, .45 + i * .44, .22) }); }
    const m = solid(parts, { ink: 3 }), plate = solid([{ geo: box(1.8, 1.62, .13), color: 0x71838f }, ...[-.5, 0, .5].map((y) => ({ geo: box(1.8, .12, .24), color: iron, matrix: xf(0, y, 0) })), ...[-.55, .55].map((x) => ({ geo: box(.13, 1.62, .22), color: iron, matrix: xf(x, 0, 0) })), { geo: box(1.8, .2, .15), color: 0x5f7d3a, matrix: xf(0, -.74, .012) }], { ink: 2.4 }), wheel = solid([{ geo: hoop(.42, .055, 6, 20), color: 0xc8402f }, ...[0, 1, 2].map((i) => ({ geo: box(.8, .06, .05), color: 0xa03426, matrix: xf(0, 0, 0, 0, 0, i * PI / 3) })), { geo: cyl(.1, .1, .16, 8), color: 0xd8a03c, matrix: xf(0, 0, 0, H) }], { ink: 2.4 });
    wheel.position.set(0, 2.62, .28); plate.position.set(0, 1.03, 0); m.add(plate, wheel); Object.assign(m.userData, { plate, wheel }); return m;
  },
  /** Bog plants: a bulrush with two blades, foot at the origin, 1 high. */
  rushes() { const parts = [{ geo: cyl(.018, .026, .8, 5), color: 0x7d8f45, matrix: xf(0, .4, 0) }, { geo: new THREE.CapsuleGeometry(.055, .2, 3, 8), color: 0x6a4028, matrix: xf(0, .84, 0) }, { geo: cone(.014, .16, 5), color: 0xcdb36a, matrix: xf(0, 1.04, 0) }]; for (const [s, h, t] of [[1, .8, -.25], [-1, .62, .34]]) parts.push({ geo: cone(.05, h, 4).translate(0, h / 2, 0), color: s > 0 ? 0x8aa84a : 0x5f7d3a, matrix: xf(s * .03, 0, 0, 0, 0, t, 1, 1, .4) }); return swarm(mergeColored(parts), paint(), 12, 2, 0x1c2412); },
  /** Mud coming up in bubbles. */
  mud() { return swarm(washed(mergeColored([{ geo: new THREE.SphereGeometry(.5, 12, 7, 0, PI * 2, 0, H), color: 0xffffff }, { geo: ball(.09, 6, 5).scale(1, .7, 1), color: 0xffffff, matrix: xf(-.16, .4, .16) }]), [[0, 0x3a2e18], [.3, 0x6b5630], [.5, 0xb09a5c]]), paint({ rim: 1.6 }), 10, 2.2, 0x1a1408); },
  /** Pointed stakes a wall is woven round, 1 high. */
  stakes() { return swarm(mergeColored([{ geo: cyl(.045, .06, .88, 7), color: 0x8a6a42, matrix: xf(0, .44, 0) }, { geo: cone(.05, .14, 7), color: 0xe0c48c, matrix: xf(0, .95, 0) }, { geo: hoop(.055, .012, 4, 8), color: 0x5a4228, matrix: xf(0, .5, 0, H) }]), paint(), 11, 2, 0x2a1c10); },
  /** A bush of a running hedge: dark roots, leaves in lumps, may blossom and thorns. Foot at y = 0, 1.1 high. */
  hedge() {
    const parts = []; for (const [x, y, z, s] of [[0, .5, 0, .46], [.3, .42, .12, .34], [-.3, .44, -.1, .36], [.06, .86, -.02, .3], [-.12, .34, .28, .32], [.14, .36, -.28, .32]]) parts.push({ geo: jag(new THREE.IcosahedronGeometry(s, 1), s * .42, 3 + x * 9), color: 0xffffff, matrix: xf(x, y, z) }); const g = washed(mergeColored(parts), [[.05, 0x1d3a1e], [.4, 0x3f6b2c], [.75, 0x7aa83a], [1.1, 0xb4d25a]]), more = [];
    for (let i = 0; i < 9; i++) { const a = i * 2.4, y = .34 + (i % 4) * .19, r = .5 - Math.max(0, y - .6) * .5; more.push(i % 3 ? { geo: ball(.055, 6, 5), color: i % 2 ? 0xfff2f6 : 0xffb8cf, matrix: xf(S(a) * r, y, C(a) * r) } : { geo: cone(.035, .24, 5).translate(0, .12, 0), color: 0xe8d8a0, matrix: xf(S(a) * r * .92, y, C(a) * r * .92, C(a) * 1.1, 0, -S(a) * 1.1) }); } const extra = mergeColored(more), all = new THREE.BufferGeometry();
    for (const [k, n] of [['position', 3], ['normal', 3], ['color', g.attributes.color.itemSize]]) { const a = g.attributes[k].array, b = extra.attributes[k].array, q = new Float32Array(a.length + b.length); q.set(a); q.set(b, a.length); all.setAttribute(k, new THREE.BufferAttribute(q, n)); } return swarm(all, paint({ flat: true }), 26, 2.2, 0x12240f);
  },
  /** Seven standing stones, foot at y = 0, 2 high, a worn face toward +z. */
  menhirs() { const slab = jag(cyl(.26, .44, 2, 6, 1).scale(1, 1, .62), .12, 5).translate(0, 1, 0); return swarm(mergeColored([{ geo: slab, color: 0x9c8d76 }, { geo: jag(new THREE.IcosahedronGeometry(.24, 0), .09, 4), color: 0x6f6350, matrix: xf(.34, .1, .16) }, { geo: jag(new THREE.IcosahedronGeometry(.2, 0), .08, 8), color: 0x82745e, matrix: xf(-.34, .07, .12) }, { geo: ball(.28, 8, 5).scale(1, .4, .66), color: 0x64803c, matrix: xf(0, 1.94, 0) }]), paint({ flat: true }), 7, 2.6, 0x201a14); },
  /** What is cut into them: a ring over three strokes, in light. */
  carvings() { const w = 0xffffff, im = swarm(mergeColored([{ geo: hoop(.11, .024, 5, 14), color: w, matrix: xf(0, 1.48, 0) }, { geo: box(.04, .62, .02), color: w, matrix: xf(0, 1.02, 0) }, { geo: box(.26, .04, .02), color: w, matrix: xf(0, 1.16, 0, 0, 0, .5) }, { geo: box(.32, .04, .02), color: w, matrix: xf(0, .96, 0, 0, 0, -.5) }]), glow(0xffe9b0, { transparent: true }), 7, 0); im.renderOrder = 26; return im; },
  /** Gas flames: deep blue at the foot, pale in the middle, a yellow lick at the tip. */
  gas() { const im = swarm(tongue([[0, 0x2438d8], [.2, 0x2f7cff], [.5, 0x7fd8ff], [.8, 0xe8fbff], [1, 0xffc85a]]), glow(0xffffff, { vertexColors: true, transparent: true }), 18, 0); im.renderOrder = 26; return im; },
  /** The front door of number 13. Stands on y = 0, 2 high and 1.06 wide, looks toward +z. userData.leaf swings about its hinge (rotation.y). */
  door() {
    const red = 0xa22f3c, deep = 0x6d1c2a, stone = 0xcfc4b0, brass = 0xe0a83c, m = solid([{ geo: box(.18, 2.1, .26), color: stone, matrix: xf(-.62, 1.02, 0) }, { geo: box(.18, 2.1, .26), color: stone, matrix: xf(.62, 1.02, 0) }, { geo: box(1.5, .2, .3), color: stone, matrix: xf(0, 2.1, 0) }, { geo: box(1.62, .09, .38), color: 0xa99d88, matrix: xf(0, 2.24, 0) }, { geo: box(1.5, .1, .34), color: 0xa99d88, matrix: xf(0, -.02, .02) }], { ink: 2.8 }), parts = [{ geo: box(1.04, 2, .09), color: red, matrix: xf(.52, 1, 0) }];
    for (const s of [-1, 1]) for (const [x, y, h] of [[.28, .48, .62], [.76, .48, .62], [.28, 1.5, .62], [.76, 1.5, .62]]) parts.push({ geo: box(.34, h, .03), color: deep, matrix: xf(x, y, s * .05) }); for (const s of [-1, 1]) parts.push({ geo: box(.34, .07, .03), color: brass, matrix: xf(.52, .98, s * .06) }, { geo: ball(.06), color: brass, matrix: xf(.93, .98, s * .09) });
    // thirteen, in brass, and a knocker with a ring in its mouth
    const y = 1.72; parts.push({ geo: box(.045, .26, .03), color: brass, matrix: xf(.42, y, .07) }, ...[-.11, 0, .11].map((d) => ({ geo: box(.14, .042, .03), color: brass, matrix: xf(.58, y + d, .07) })), { geo: box(.045, .26, .03), color: brass, matrix: xf(.64, y, .07) }, { geo: ball(.09).scale(1, 1.15, .6), color: brass, matrix: xf(.52, 1.36, .08) }, { geo: hoop(.1, .024, 5, 14), color: brass, matrix: xf(.52, 1.24, .12) });
    const leaf = solid(parts, { ink: 2.4 }); leaf.position.x = -.52; m.add(leaf); m.userData.leaf = leaf; return m;
  },
  /** A sailmaker's needle, point at the origin, eye at y = 1.5. */
  needle() { return solid([{ geo: cyl(.045, .002, .62, 8), color: 0xf4f8fb, matrix: xf(0, .31, 0) }, { geo: cyl(.05, .045, .68, 8), color: 0xb8c6d2, matrix: xf(0, .94, 0) }, { geo: hoop(.075, .032, 6, 14).scale(1, 1.8, 1), color: 0xe8eef4, matrix: xf(0, 1.4, 0) }], { ink: 2.6, inkColor: 0x140b24 }); },
  /** Their flames. Coloured one by one: gold, white, violet. */
  wicks() { const g = lathe([[.02, 0], [.15, .08], [.2, .22], [.16, .42], [.09, .66], [.03, .9], [.001, 1]], 12), im = swarm(g, glow(0xffffff, { transparent: true }), 3, 0); [0xffc23a, 0xffffff, 0xb06cff].forEach((c, i) => im.setColorAt(i, new THREE.Color(c))); im.renderOrder = 26; return im; },
  /** Windows of a street at night: frames, and the light in them. 1 high, on the xy plane. */
  casements() { const d = 0x2a2338, parts = [{ geo: box(.76, .08, .08), color: d, matrix: xf(0, .5, 0) }, { geo: box(.86, .1, .14), color: 0x4a3f5c, matrix: xf(0, -.5, .02) }, { geo: box(.05, 1, .06), color: d }, { geo: box(.7, .05, .06), color: d, matrix: xf(0, .08, 0) }, { geo: box(.7, 1, .02), color: 0x181428, matrix: xf(0, 0, -.05) }]; for (const s of [-1, 1]) parts.push({ geo: box(.08, 1, .08), color: d, matrix: xf(s * .36, 0, 0) }); return swarm(mergeColored(parts), paint(), 9, 2, 0x0c0a18); },
  lights() { const im = swarm(new THREE.PlaneGeometry(.68, .96).translate(0, 0, -.03), glow(0xffc764, { transparent: true }), 9, 0); im.renderOrder = 4; return im; },
  /** A nightcap. Brim at y = 0, radius .5. */
  nightcap() { const w = 0xf6efe2, b = 0x5c7fc0, parts = [{ geo: hoop(.42, .12, 7, 18), color: w, matrix: xf(0, .05, 0, H) }, { geo: ball(.13, 9, 7), color: w, matrix: xf(.86, .28, 0) }], P = [[0, .05, 0], [.02, .4, 0], [.2, .72, 0], [.52, .74, 0], [.8, .42, 0]], R = [.42, .34, .23, .13, .05], cv = new THREE.CatmullRomCurve3(P.map((p) => new V3(...p))); for (let i = 0; i < 8; i++) { const a = cv.getPoint(i / 8), c = cv.getPoint((i + 1) / 8), d = c.clone().sub(a), l = d.length(), r = (u) => { const x = u * 4, k = Math.min(3, Math.floor(x)); return R[k] + (R[k + 1] - R[k]) * (x - k); }; parts.push({ geo: cyl(r((i + 1) / 8), r(i / 8), l * 1.12, 12), color: i % 2 ? w : b, matrix: new THREE.Matrix4().compose(a.add(c).multiplyScalar(.5), new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), d.normalize()), new V3(1, 1, 1)) }); } return solid(parts, { ink: 2.4 }); },
};

addModes({
  flat: {
    // one stroke of a broad brush full of ink, laid from left to right along x; P = seed, how far it has got 0..1, torn away 0..1. C1 the sheen in it, C2 its lit edge, C3 the ink
    stroke: `float e = abs(p.y) + (nz(vec2(p.x * .8 + uP.x, p.y * .22)).r - .5) * .42, tip = uP.y * 2.3 - 1.12 - p.x + (nz(vec2(p.y * .7, uP.x)).r - .5) * .34, tail = p.x + 1. + (nz(vec2(p.y * .9 + .4, uP.x)).r - .5) * .16; float dry = st(mix(.1, .62, smoothstep(.2, 1., p.x)), nz(vec2(p.x * .12 + uP.x, p.y * 1.5)).r + .12);
      a = (1. - st(.8, e)) * st(0., tip) * st(.06, tail) * dry; col = mix(uC3, uC1, line(fract(p.y * 2.6 + nz(vec2(p.x * .3, uP.x)).b * 1.4) - .5, .09) * .75); col = mix(col, uC2, max(st(.68, e), 1. - st(.07, tip))); float n = nz(p * vec2(.5, .2) + uP.x).g; a *= st(uP.z * .7, n + .001); col = mix(col, uC2, line(n - uP.z * .7, .03) * step(.01, uP.z));`,
  },
  shell: {
    // what is on the other side of a door: C3 below, C1 in the middle, C2 the brightest thing there; P = how many stars, how it drifts
    behind: `float n = nz(vec2(x * .6, y * .8 - uT * uP.y)).r; col = mix(uC3, uC1, st(.42, (1. - y) * .7 + n * .4)); col = mix(col, uC2, st(.92, (1. - y) * .75 + n * .5)); vec2 g = vec2(x * 7., y * 13. - uT * uP.y * 3.), id = floor(g); float r1 = h1(id.x + id.y * 57.), s = length(fract(g) - .5 - (vec2(h1(r1 * 9.), h1(r1 * 17.)) - .5) * .6); col = mix(col, uC2, (1. - st(.05 + .11 * h1(r1 * 5.), s)) * step(1. - uP.x, r1)); a = 1.;`,
    // a thing that is not quite there any more: flat bands of its own tones, lit from inside, gone at the edges; uv = tone, glow; P = lines a metre, how solid 0..1, dissolve 0..1
    spectre: `vec3 L = normalize(vec3(.35, .85, .4)); float l = dot(n3, L) * .5 + .5, q = x * .72 + l * .34, rim = 1. - fc; col = mix(uC3, uC1, st(.38, q)); col = mix(col, mix(uC1, uC2, .62), st(.72, q)); col = mix(col, uC2, st(.8, rim) * .8); col = mix(col, uC2, line(fract(vW.y * uP.x - uT * .5) - .5, .05) * .35); col = mix(col, vec3(1.), y); float n = nz(vec2(vW.x + vW.z, vW.y - uT * .08) * .22).r; a = mix(uP.y, 1., max(y, st(.8, rim) * .6)) * st(uP.z * 1.02, n + .001); col = mix(col, uC2, line(n - uP.z, .035) * step(.01, uP.z));`,
  },
}, ['spectre']);
extend({ geos: { snuffer: snufferGeo, ship: shipGeo, taper: taperGeo, quad: () => new THREE.PlaneGeometry(1, 1) }, solids, warm: { behind: 'shell:quad:behind', spectre: 'shell:ship:spectre' }, order: { behind: 3, spectre: 9 }, cut: ['snuffer', 'taper'] });
