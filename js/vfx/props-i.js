// Props and surfaces of chapter seven's moves: limpets, a shoal, a clam, a procession, a street, a chandelier, horns of coral, a lead weight, a hand of light, jaws, eight mittens; and the skin of a bubble, which js/vfx/downwater.js borrows.
// They hang themselves up on the stage when this file arrives. A builder is told the quality (0 low, 1 medium, 2 high): from 1 on, whatever is big in the picture says what it is made of (js/core/rich.js).
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { toon, glow, mergeColored, xf, addOutline } from '../core/toon.js';
import { rich } from '../core/rich.js';
import { extend } from './stage.js';
import { addModes, PREMULT, V_OVERLAY } from './shaders.js';
import { solid, swarm, jag, lathe, washed, flatUv } from './solids.js';

const V3 = THREE.Vector3, PI = Math.PI, H = PI / 2, S = Math.sin, C = Math.cos, W = 0xffffff, UP = new V3(0, 1, 0);
const box = (x, y, z) => new THREE.BoxGeometry(x, y, z), cyl = (a, b, h, n = 8) => new THREE.CylinderGeometry(a, b, h, n), ball = (r, a = 9, b = 7) => new THREE.SphereGeometry(r, a, b), hoop = (r, t, a = 6, b = 18, arc = PI * 2) => new THREE.TorusGeometry(r, t, a, b, arc), cone = (r, h, n = 6) => new THREE.ConeGeometry(r, h, n);
const tube = (pts, r, n = 14, k = 6) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new V3(...p))), n, r, k), paint = (o = {}) => toon(0xffffff, { vertexColors: true, ...o });
const made = (q, mat, kind, o) => (q ? rich(mat, kind, o) : mat), along = (dir, at) => new THREE.Matrix4().compose(at, new THREE.Quaternion().setFromUnitVectors(UP, dir), new V3(1, 1, 1));
/** Lights shine through the night of a move: drawn after it. */
const lamplit = (parts, n) => { const m = glow(0xffffff, { vertexColors: true, transparent: true }), g = mergeColored(parts), o = n ? swarm(g, m, n, 0) : new THREE.Mesh(g, m); o.renderOrder = 26; o.frustumCulled = false; if (!n) o.userData.fx = true; return o; };
const thing = (parts, mat, ink = 2.4, inkColor = 0x14181f) => { const m = solid(parts, { ink, inkColor }); m.material.dispose(); m.material = mat; return m; };

/** One valve of a great clam: hinge at the origin, the lip about 1 away toward +z, bulging toward +y (dir 1) or -y (dir -1). Ribs outside, mother-of-pearl inside, and a lip in zigzag that fits the other one. */
function valve(dir) {
  const NA = 40, NR = 9, grid = (off, col) => {
    const pos = [], cl = [], ix = [], c = new THREE.Color(), d = new THREE.Color(); for (let j = 0; j <= NR; j++) for (let i = 0; i <= NA; i++) {
      const r = j / NR, u = i / NA * 2 - 1, a = u * 1.5, rib = C(u * PI * 7), len = (1.02 + .1 * C(a * 1.2)) * (1 + .045 * rib * r), x = S(a) * len * r * .98, z = C(a) * len * r * .92 + .1 * r, y = (.5 * Math.pow(S(PI * Math.min(1, r * .84 + .1)), .8) - .075) * (1 - .35 * u * u * r) + .05 * rib * r * (1 - r * .4) + dir * .06 * rib * r ** 4 - off;
      pos.push(x, Math.max(0, y) * dir + (r > .98 ? dir * .0 : 0), z); col(c, d, r, rib); cl.push(c.r, c.g, c.b); if (i < NA && j < NR) { const k = j * (NA + 1) + i; ix.push(k, k + NA + 1, k + 1, k + 1, k + NA + 1, k + NA + 2); }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3)); g.setIndex(ix); return g;
  };
  const out = grid(0, (c, d, r, rib) => c.set(0x2f7f86).lerp(d.set(rib > 0 ? 0xbfeee0 : 0x4aa6a4), Math.min(1, r * 1.1 + rib * .12)).lerp(d.set(0xfff0d8), Math.max(0, r - .88) * 5)), inn = grid(.05, (c, d, r) => c.set(0xffd8e6).lerp(d.set(0xc8f2ff), .5 + .5 * S(r * 9)).lerp(d.set(0xfff8e8), Math.max(0, r - .7) * 2.4)), turn = (g, flip) => { if (flip) { const a = g.index.array; for (let i = 0; i < a.length; i += 3) { const t = a[i]; a[i] = a[i + 1]; a[i + 1] = t; } } g.computeVertexNormals(); return g; };
  return mergeGeometries([turn(out, dir < 0), turn(inn, dir > 0)], false);
}
/** A hand that is held out, palm up: wrist toward -z, fingers toward +z and a little up, about 1 long. */
function openHand() {
  const parts = [], limb = (p, r) => { for (let i = 0; i + 1 < p.length; i++) { const a = new V3(...p[i]), b = new V3(...p[i + 1]), d = b.clone().sub(a), l = d.length(); parts.push({ geo: cyl(r[i + 1], r[i], l, 9), color: W, matrix: along(d.normalize(), a.clone().add(b).multiplyScalar(.5)) }); } p.forEach((q, i) => parts.push({ geo: ball(r[i], 10, 8), color: W, matrix: xf(...q) })); };
  parts.push({ geo: ball(.3, 14, 10), color: W, matrix: xf(0, 0, 0, 0, 0, 0, 1, .42, 1.06) }); limb([[0, -.04, -.62], [0, -.02, -.2]], [.13, .17]);
  for (const [x, l, r] of [[-.23, .4, .062], [-.085, .5, .068], [.07, .48, .068], [.215, .36, .06]]) limb([[x, .0, .2], [x * 1.3, .02, .2 + l * .5], [x * 1.5, .09, .2 + l * .84], [x * 1.55, .2, .2 + l * 1.05]], [r * 1.08, r, r * .92, r * .72]); limb([[.2, .02, -.12], [.42, .09, .02], [.5, .2, .16], [.49, .31, .24]], [.1, .085, .074, .058]); return flatUv(mergeColored(parts));
}
const hat = (y, k = 1) => [{ geo: lathe([[.001, 0], [.14, 0], [.13, .12], [.128, .26], [.16, .4], [.155, .42], [.001, .425]].map(([a, b]) => [a * k, b * k]), 14), color: 0x2a2436, matrix: xf(0, y, 0) }, { geo: lathe([[.001, .012], [.25, .045], [.29, .02], [.25, -.004], [.001, 0]].map(([a, b]) => [a * k, b * k]), 16), color: 0x2a2436, matrix: xf(0, y, 0) }, { geo: lathe([[.14, .03], [.15, .05], [.146, .12], [.135, .12]].map(([a, b]) => [a * k, b * k]), 14), color: 0x9a78d8, matrix: xf(0, y, 0) }];
/** The front of one small house, 1 high to the ridge: windows and door are lit by `windows`. */
const PANES = [[-.17, .5, .11, .13], [.17, .5, .11, .13], [.2, .2, .12, .14], [0, .76, .07, .08]];
const brass = 0xe0a63c, brassD = 0x9a6420, brassL = 0xffe7a0, WOOL = [0x2f8a86, 0xd8502c, 0x7a4a9a, 0xe0a23c, 0x3f6fa8, 0xc84a6a, 0x3f7a4a, 0xf08a5a];

const solids = {
  // ---- hold tight: a limpet, 1 across, its foot at y = 0 and its tip toward +y
  limpets(q) {
    const g = lathe([[.5, 0], [.505, .03], [.44, .17], [.33, .36], [.2, .54], [.09, .64], [.001, .67]], 44), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), k = 1 + .075 * C(a * 11) * (1 - y * 1.1) + .02 * S(a * 3 + 1); p.setXYZ(i, x * k + y * y * .16, y + (y < .02 ? .03 * C(a * 11) : 0), z * k); } g.computeVertexNormals();
    const body = mergeColored([{ geo: g, color: W }]); { const P = body.attributes.position, A = body.attributes.color, a = new THREE.Color(), b = new THREE.Color(); for (let i = 0; i < P.count; i++) { const y = P.getY(i), t = Math.atan2(P.getZ(i), P.getX(i)), str = C(t * 11) > .1; a.set(str ? 0xf6e8c8 : 0x7a5a48).lerp(b.set(0xe8a878), Math.max(0, .12 - y) * 5).lerp(b.set(0x6fa08a), Math.max(0, y - .46) * 4); A.setXYZ(i, a.r, a.g, a.b); } } const foot = mergeColored([{ geo: lathe([[.001, .05], [.4, .04], [.46, -.005], [.4, -.045], [.001, -.05]], 26), color: 0xffa88a }, ...[-1, 1].map((s) => ({ geo: tube([[s * .12, .04, .42], [s * .15, .1, .56], [s * .2, .17, .62]], .02, 6, 5), color: 0xffb89a })), ...[-1, 1].map((s) => ({ geo: ball(.036, 7, 5), color: 0x2a1c14, matrix: xf(s * .2, .18, .625) }))]);
    return swarm(mergeGeometries([body, foot], false), made(q, paint(), 'stone', { scale: 3, bump: .7 }), 4, 2.4, 0x241c14);
  },
  // ---- all together now: one sprat, nose toward +z, 1 long
  sprats() {
    const body = new THREE.SphereGeometry(.5, 10, 8), p = body.attributes.position; for (let i = 0; i < p.count; i++) { const z = p.getZ(i), k = z < 0 ? 1 - .72 * Math.min(1, -z * 2) ** 1.6 : 1; p.setXYZ(i, p.getX(i) * .3 * k, p.getY(i) * .52 * k, z * .92 + .06); } body.computeVertexNormals(); const g = mergeColored([{ geo: body, color: W }]), a = g.attributes.color, P = g.attributes.position, c = new THREE.Color(), d = new THREE.Color(); for (let i = 0; i < a.count; i++) { const y = P.getY(i) / .26; c.set(0xf4fbff).lerp(d.set(0x5f8fb4), Math.min(1, Math.max(0, y * 1.6))).lerp(d.set(0x22405f), Math.max(0, y * 2 - 1)); a.setXYZ(i, c.r, c.g, c.b); }
    const red = 0xe0603c, more = mergeColored([...[-1, 1].map((s) => ({ geo: cone(.13, .32, 4), color: red, matrix: xf(0, s * .12, -.5, -H + s * .55, 0, 0, .34, 1, 1) })), { geo: cone(.14, .24, 4), color: red, matrix: xf(0, .24, -.02, -.7, 0, 0, .3, 1, 1) }, ...[-1, 1].flatMap((s) => [{ geo: ball(.075, 8, 6), color: 0xfffbe8, matrix: xf(s * .105, .06, .36, 0, 0, 0, .6, 1, 1) }, { geo: ball(.04, 6, 5), color: 0x101820, matrix: xf(s * .145, .06, .375, 0, 0, 0, .6, 1, 1) }, { geo: cone(.055, .16, 4), color: red, matrix: xf(s * .15, -.08, .1, -.9, 0, s * .9, 1, 1, .4) }])]);
    return swarm(mergeGeometries([g, more], false), paint({ emissive: 0x9ad0ff, emissiveIntensity: .12 }), 40, 1.7, 0x16222e);
  },
  // ---- clap shut: hinge at the origin, the open side toward +z, about 1 deep and 2 wide. userData.top turns up round the hinge
  clam(q) {
    const mat = () => made(q, paint({ side: THREE.DoubleSide, emissive: 0x7ff0dc, emissiveIntensity: .06 }), 'bone', { scale: 2, bump: .6, gloss: .5 }), g = new THREE.Group(), half = (d) => { const m = addOutline(new THREE.Mesh(valve(d), mat()), 2.6, 0x0c2c30); m.frustumCulled = false; return m; };
    const low = half(-1), top = new THREE.Group(), lid = half(1); top.add(lid); const dark = thing([{ geo: hoop(.11, .05, 6, 14, PI).rotateY(H), color: 0x1c5a60, matrix: xf(0, -.02, -.02, 0, 0, 0, 1.2, 1, 1) }], paint(), 2, 0x0c2c30); g.add(low, top, dark); g.userData.top = top; g.userData.low = low; return g;
  },
  // ---- slow procession: a hat, a long black coat and a lamp on a crook, and nobody at all in between; it walks toward +z, 1.6 high
  mourners() {
    const N = 28, coat = lathe([[.13, 1.2], [.2, 1.13], [.215, 1], [.2, .72], [.27, .4], [.35, .05], [.3, .08], [.16, .5]], N), p = coat.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), a = Math.atan2(p.getX(i), p.getZ(i)), k = 1 + Math.max(0, .9 - y) * .16 * C(a * 6), drag = Math.max(0, .55 - y); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k * .86 - drag * drag * 1.2); } coat.computeVertexNormals();
    const cloth = washed(mergeColored([{ geo: coat, color: W }]), [[.04, 0xc8b4f0], [.09, 0x3a2f5a], [.3, 0x1c1730], [1.0, 0x262040], [1.2, 0x463a68]]), arm = (s) => [{ geo: tube([[s * .19, 1.08, 0], [s * .25, .92, .1], [.27 - (s < 0 ? .09 : 0), .92 - s * .03, .27]], .055, 8, 7), color: 0x262040 }, { geo: ball(.05, 8, 6), color: 0xf0e8ff, matrix: xf(.29 - (s < 0 ? .03 : 0), .93 - s * .035, .3) }];
    const rest = mergeColored([...hat(1.36), { geo: lathe([[.14, 1.16], [.17, 1.25], [.12, 1.24], [.1, 1.17]], 14), color: 0xf0e8ff }, ...arm(1), ...arm(-1), { geo: tube([[.3, .06, .33], [.3, 1.3, .33], [.3, 1.62, .36], [.3, 1.66, .52], [.3, 1.56, .6]], .02, 14, 5), color: 0x9aa4b8 }, { geo: cone(.12, .1, 8), color: 0x9aa4b8, matrix: xf(.3, 1.52, .6) }, { geo: cyl(.1, .12, .045, 8), color: 0x9aa4b8, matrix: xf(.3, 1.2, .6) }, ...[0, 1, 2, 3].map((i) => ({ geo: cyl(.011, .011, .28, 4), color: 0x9aa4b8, matrix: xf(.3 + S(i * H + .7) * .1, 1.35, .6 + C(i * H + .7) * .1) })), ...[0, 1, 2, 3, 4].map((i) => ({ geo: ball(1, 7, 6), color: i % 2 ? 0x6a5498 : 0x9a82cc, matrix: xf(.02, 1.62 + [.13, .22, .24, .17, .04][i], -.1 - i * .085, -.35 - i * .42, 0, 0, .035 + .012 * i, .1, .06 + .008 * i) }))]);
    return swarm(mergeGeometries([cloth, rest], false), paint({ emissive: 0x8a6ae0, emissiveIntensity: .1, side: THREE.DoubleSide }), 6, 2, 0x0a0614);
  },
  mournlamps() { return lamplit([{ geo: ball(.082, 10, 8), color: 0xffe6a0, matrix: xf(.3, 1.35, .6, 0, 0, 0, 1, 1.35, 1) }, { geo: ball(.05, 8, 6), color: W, matrix: xf(.3, 1.34, .6, 0, 0, 0, 1.75, 1.6, 1.75) }], 6); },
  // ---- housewarming: a street
  houses(q) {
    const wall = 0xc89a7a, parts = [{ geo: box(.74, .6, .42), color: wall, matrix: xf(0, .3, 0) }, { geo: new THREE.CylinderGeometry(.001, .37, .4, 4, 1).rotateY(PI / 4).scale(1.414, 1, .8), color: wall, matrix: xf(0, .8, 0) }, { geo: box(.8, .05, .48), color: 0x6a4436, matrix: xf(0, .025, 0) }, { geo: box(.13, .34, .13), color: 0x8a5a4a, matrix: xf(.22, .88, -.04) }, { geo: cyl(.05, .065, .12, 8), color: 0xd87a4a, matrix: xf(.22, 1.1, -.04) }, { geo: box(.19, .34, .03), color: 0x3f7f8a, matrix: xf(-.12, .18, .215) }, { geo: ball(.018, 6, 5), color: brassL, matrix: xf(-.06, .18, .24) }, { geo: box(.27, .03, .1), color: 0xe8d0a8, matrix: xf(-.12, .03, .25) }];
    for (const s of [-1, 1]) parts.push({ geo: box(.62, .055, .56), color: 0xb0503a, matrix: xf(s * .2, .8, 0, 0, 0, s * -.82) }, ...[0, 1, 2].map((i) => ({ geo: box(.62, .02, .02), color: 0xe08a5a, matrix: xf(s * .2 + s * .016, .82, -.2 + i * .2, 0, 0, s * -.82) }))); for (const [x, y, w, h] of PANES) parts.push({ geo: box(w + .05, h + .05, .03), color: 0xf6e4c4, matrix: xf(x, y, .215) }, { geo: box(w, h, .03), color: 0x3a2a3e, matrix: xf(x, y, .222) }, { geo: box(w + .08, .025, .06), color: 0xf6e4c4, matrix: xf(x, y - h / 2 - .02, .23) }); return swarm(mergeColored(parts), made(q, paint({ emissive: 0xffa04a, emissiveIntensity: .07 }), 'wood', { scale: 3, bump: .5 }), 8, 2.2, 0x2a1820);
  },
  windows() { return lamplit([...PANES.flatMap(([x, y, w, h]) => [{ geo: box(w, h, .012), color: 0xffd76a, matrix: xf(x, y, .245) }, { geo: box(w * .5, h * .62, .014), color: 0xfffbe0, matrix: xf(x - w * .1, y - h * .06, .246) }, { geo: box(.012, h, .012), color: 0x9a5a34, matrix: xf(x, y, .252) }, { geo: box(w, .012, .012), color: 0x9a5a34, matrix: xf(x, y, .252) }]), { geo: ball(.03, 7, 5), color: 0xfff2b0, matrix: xf(.04, .34, .26) }], 8); },
  // ---- bring the house down: the ring it hangs by at the origin, 1.5 across, 1.35 deep
  chandelier(q) {
    const parts = [{ geo: hoop(.07, .022, 6, 12), color: brassL, matrix: xf(0, -.05, 0) }, { geo: lathe([[.001, -.1], [.06, -.12], [.045, -.2], [.1, -.28], [.05, -.36], [.05, -.5], [.15, -.62], [.2, -.74], [.13, -.86], [.05, -.92], [.07, -.98], [.001, -1.04]], 18), color: brass }]; const tier = (n, r, y, k) => { parts.push({ geo: hoop(r * .99, .026 * k, 7, 34).rotateX(H), color: brass, matrix: xf(0, y - .02, 0) }); for (let i = 0; i < n; i++) { const a = i / n * PI * 2 + (k < 1 ? .3 : 0), x = S(a), z = C(a); parts.push({ geo: tube([[x * .07, y + .06, z * .07], [x * r * .5, y - .16 * k, z * r * .5], [x * r * .95, y - .1 * k, z * r * .95], [x * r, y + .05, z * r]], .02 * k, 10, 5), color: i % 2 ? brass : brassD }, { geo: lathe([[.001, 0], [.07, .02], [.085, .05], [.05, .045], [.001, .04]].map(([p, u]) => [p * k, u * k]), 10), color: brassL, matrix: xf(x * r, y + .05, z * r) }, { geo: cyl(.03 * k, .032 * k, .17 * k, 8), color: 0xfff4dc, matrix: xf(x * r, y + .05 + .125 * k, z * r) }); } };
    tier(10, .74, -.7, 1); tier(6, .4, -.38, .85); const g = new THREE.Group(), frame = thing(parts, made(q, paint(), 'brass', { scale: 3 }), 2.4, 0x2a1a08), drops = [], drop = (x, y, z, s) => drops.push({ geo: new THREE.OctahedronGeometry(.5, 0).scale(.38, 1, .38), color: W, matrix: xf(x, y - s * .5, z, 0, x * 9, 0, s) });
    for (let i = 0; i < 20; i++) { const a = i / 20 * PI * 2; drop(S(a) * .74, -.75, C(a) * .74, i % 2 ? .24 : .17); if (i % 2) drop(S(a) * .4, -.43, C(a) * .4, .15); } drop(0, -1.04, 0, .34); for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2 + .3; for (let k = 1; k < 4; k++) drop(S(a) * (.74 - k * .15), -.62 + k * .02 - .11 * S(k * .8), C(a) * (.74 - k * .15), .085); }
    const glass = new THREE.Mesh(flatUv(mergeColored(drops)), paint({ emissive: 0x7ff0dc, emissiveIntensity: .34, flat: true })); { const c = glass.geometry.attributes.color, col = new THREE.Color(); for (let i = 0; i < c.count; i++) { col.set([0xe8fffa, 0x7ff0dc, 0xbffcf0][Math.floor(i / 3) % 3]); c.setXYZ(i, col.r, col.g, col.b); } } glass.frustumCulled = false; g.add(frame, glass); return g;
  },
  chandlights() { const parts = []; for (const [n, r, y, k, o] of [[10, .74, -.7, 1, 0], [6, .4, -.38, .85, .3]]) for (let i = 0; i < n; i++) { const a = i / n * PI * 2 + o; parts.push({ geo: ball(.036 * k, 7, 6), color: 0xfff3b0, matrix: xf(S(a) * r, y + .05 + .25 * k, C(a) * r, 0, 0, 0, 1, 1.9, 1) }, { geo: ball(.02 * k, 6, 5), color: W, matrix: xf(S(a) * r, y + .035 + .25 * k, C(a) * r, 0, 0, 0, 1, 1.7, 1.2) }); } return lamplit(parts); },
  // ---- in four parts: a horn of coral, its foot at y = 0, 1 high, its mouth toward +z. Soprano to bass by colour
  corals(q) {
    const parts = [{ geo: tube([[0, 0, 0], [.04, .26, -.05], [-.02, .54, -.1], [0, .74, -.02], [0, .8, .12]], .085, 16, 9), color: 0xf4f0f4 }, { geo: lathe([[.08, 0], [.095, .06], [.15, .16], [.27, .25], [.3, .26], [.29, .285], [.2, .25], [.09, .14], [.001, .1]], 22).rotateX(H), color: W, matrix: xf(0, .8, .08) }, { geo: jag(ball(.2, 9, 6), .05, 3), color: 0xd8c8d0, matrix: xf(0, 0, 0, 0, 0, 0, 1.2, .5, 1.2) }], a = [];
    for (let i = 0; i < 16; i++) { const t = i / 16 * PI * 2; a.push({ geo: ball(.042, 6, 5), color: 0xfff6e0, matrix: xf(S(t) * .295, .8 + C(t) * .295, .355, 0, 0, 0, 1, 1, 1.5) }); } for (const [x, y, z, s] of [[.1, .3, -.05, .1], [-.12, .46, -.06, .08], [.09, .6, -.1, .07]]) parts.push({ geo: cone(s, s * 2.4, 6), color: 0xf4e8f0, matrix: xf(x, y, z, 0, 0, x > 0 ? -1 : 1) }); for (const s of [-1, 1]) parts.push({ geo: hoop(.05, .016, 5, 8, PI), color: 0x40203a, matrix: xf(s * .11, .99, .16, -.5, 0, 0) });
    return swarm(mergeColored([...parts, ...a]), made(q, paint({ emissive: 0xffc0f0, emissiveIntensity: .1 }), 'skin', { scale: 5, bump: .5 }), 4, 2.3, 0x2a1030);
  },
  // ---- six fathoms: the lead at the end of the line. The ring at the origin, 1.4 long, six rings cut into it
  leadweight(q) {
    const P = [[.001, -1.42], [.3, -1.4], [.46, -1.32], [.5, -1.18]]; for (let i = 0; i < 6; i++) { const y = -1.08 + i * .14, r = .49 - i * .045; P.push([r, y], [r - .05, y + .03], [r - .05, y + .055], [r - .012, y + .085]); } P.push([.17, -.18], [.1, -.13], [.001, -.12]); const parts = [{ geo: lathe(P, 26), color: 0x6c7a88 }, { geo: hoop(.12, .045, 8, 18), color: 0x9aa8b4, matrix: xf(0, -.02, 0) }, { geo: lathe([[.32, -1.36], [.485, -1.3], [.52, -1.2], [.49, -1.13], [.4, -1.13]], 26), color: 0x4a5662 }]; for (const [a, y, s] of [[.4, -.9, .07], [2.2, -1.14, .09], [4.1, -.62, .06], [5.2, -1.2, .08]]) parts.push({ geo: cone(s, s * 1.2, 7), color: 0xf2ecd8, matrix: xf(S(a) * (.3 - y * .16), y, C(a) * (.3 - y * .16), H, 0, -a, 1, 1, 1) });
    return thing(parts, made(q, paint(), 'rust', { scale: 2.2, bump: .8 }), 3, 0x10161c);
  },
  /** The marks on the line, so that you can feel in the dark how deep it is: leather, rag, leather with a hole... */
  tags() { return swarm(mergeColored([{ geo: cyl(.055, .055, .08, 8), color: 0x6a4630, matrix: xf(0, 0, 0) }, { geo: box(.34, .12, .03), color: 0xe8604a, matrix: xf(.2, -.05, 0, 0, 0, -.35) }, { geo: box(.32, .1, .03), color: 0xfff0d0, matrix: xf(.18, .05, .02, 0, 0, .2) }]), paint(), 6, 2, 0x20140e); },
  // ---- follow the light: one jaw, its teeth toward -y, open side toward +z, about 2 wide; the lower one is the same, turned over
  jaws(q) {
    const g = new THREE.Group(), N = 13, arc = (u) => [S(u * 1.5) * 1.05, .16 * C(u * 1.5), C(u * 1.5) * .9 - .45], bow = (dy, k, r) => tube(Array.from({ length: 15 }, (_, i) => { const p = arc(i / 7 - 1); return [p[0] * k, p[1] + dy, p[2] * k]; }), r, 40, 9), teeth = [], more = [];
    for (let i = 0; i < N; i++) { const u = (i + .5) / N * 2 - 1, p = arc(u), L = [.62, .98, .7, 1.12, .56, .86, 1.2, .74, 1.05, .6, .92, .68, .5][i] * (1 - .25 * u * u), t = cone(.085 + .02 * (i % 2), L, 8), P = t.attributes.position; for (let k = 0; k < P.count; k++) { const h = .5 - P.getY(k) / L; P.setZ(k, P.getZ(k) - (1 - h) * (1 - h) * .2 + h * .06); } t.computeVertexNormals(); teeth.push({ geo: t, color: i % 3 ? 0xfff6dc : 0xeadcb0, matrix: xf(p[0] * .99, p[1] - L / 2 + .08, p[2], PI, u * 1.5, 0) }); more.push({ geo: ball(.12, 7, 5), color: 0x9a3450, matrix: xf(p[0], p[1] + .06, p[2], 0, 0, 0, 1, .7, 1) }); }
    for (let i = 0; i < 11; i++) { const p = arc(i / 5 - 1); more.push({ geo: ball(.045 + .035 * (i % 3), 7, 5), color: 0x6a4aa0, matrix: xf(p[0] * 1.13, p[1] + .26 + .1 * (i % 2), p[2] * 1.12 + .05) }, ...(i % 2 ? [{ geo: cone(.035, .34, 5), color: 0x8a6ac0, matrix: xf(p[0] * 1.12, p[1] + .5, p[2] * 1.05, -.3, 0, -p[0] * .5) }] : [])); }
    const up = made(q, paint({ transparent: true, emissive: 0x3a2480, emissiveIntensity: .3 }), 'hide', { scale: 2 }), ivory = paint({ transparent: true, emissive: 0xffe0a0, emissiveIntensity: .26 }), a = thing([{ geo: bow(.26, 1.04, .21), color: 0x33245c }, { geo: bow(.09, .97, .1), color: 0xa04060 }, ...more], up, 2.6, 0x05030c), b = thing(teeth, ivory, 2.4, 0x100814); g.add(a, b); g.traverse((o) => { if (o.isMesh) o.renderOrder = o.userData.isOutline ? 26 : 27; }); return g;
  },
  // ---- many hands: a mitten, wrist at the origin, fingers toward +y, palm toward +z, 1.5 high; one wool each, and white for the pattern
  mittens(q) {
    const fist = new THREE.SphereGeometry(1, 16, 12), p = fist.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), x = p.getX(i) * .46 * (1 + .12 * Math.max(-1, y)); p.setXYZ(i, x, y * .54 + .72, p.getZ(i) * .29 + .07 * Math.max(0, y) ** 2); } fist.computeVertexNormals(); const thumb = new THREE.SphereGeometry(1, 10, 8).scale(.165, .31, .165), cuff = lathe([[.26, -.12], [.36, -.09], [.4, .05], [.375, .2], [.28, .28]], 22).scale(1, 1, .84), c = cuff.attributes.position; for (let i = 0; i < c.count; i++) { const a = Math.atan2(c.getX(i), c.getZ(i)), k = 1 + .035 * C(a * 14); c.setX(i, c.getX(i) * k); c.setZ(i, c.getZ(i) * k); } cuff.computeVertexNormals();
    const hand = swarm(mergeColored([{ geo: fist, color: W }, { geo: thumb, color: W, matrix: xf(.45, .56, .1, .1, 0, -.62) }, { geo: cuff, color: 0xd8d8d8 }]), made(q, paint(), 'knit', { scale: 1.6, second: 0xfff2d4 }), 8, 2.4, 0x2a1420), col = new THREE.Color(); for (let i = 0; i < 8; i++) hand.setColorAt(i, col.set(WOOL[i])); return hand;
  },
  // ---- the far light, going once over everything. P: where the lamp is in the picture (x, y), how far round the beam has come (-1.25 .. 1.25; 0 is straight at you), 1 or less when the lamp is behind you
  sweep() {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ vertexShader: V_OVERLAY, uniforms: { uA: { value: 0 }, uK: { value: 1 }, uP: { value: new THREE.Vector4() } }, ...PREMULT, depthTest: false, fragmentShader: `precision highp float; uniform vec4 uP; uniform float uA; varying vec2 vUv;
      float g(float x){ return exp(-x * x); }
      void main(){ float asp = abs(dFdy(vUv.y) / dFdx(vUv.x)); vec2 p = (vUv * 2. - 1.) * vec2(asp, 1.), l = uP.xy * vec2(asp, 1.), q = p - l; float r = length(q), sw = uP.z, at = g(sw * 2.4);
        float mid = l.x + sw * 1.3 * asp, low = clamp((l.y - p.y) * .6 + .5, 0., 1.6), band = g((p.x - mid - q.x * .18 * low) / (.34 + .42 * low)) * (.35 + .65 * low);
        float an = atan(q.x, -q.y), rays = .72 + .28 * sin(an * 17. + sw * 9.) * sin(an * 7. - sw * 5.);
        float core = (g(r * 7.) * .34 + g(r * 2.2) * .12) * uP.w * smoothstep(.0, 1., at + .15), a = band * rays * .42 + core + at * .06;
        vec3 c = mix(vec3(1., .80, .42), vec3(1., .97, .86), clamp(core + at * .5, 0., 1.)); a = clamp(a * uA, 0., 1.); gl_FragColor = vec4(c, 1.);
        #include <colorspace_fragment>
        gl_FragColor = vec4(gl_FragColor.rgb * a, a * .12); }` })); m.renderOrder = 984; m.frustumCulled = false; m.userData.fx = true; return m;
  },
};

addModes({
  flat: {
    // light that has come through water: a net of it, that never lies still. P = scale, how much of it, drift
    caustic: `vec2 q = p * uP.x + uP.z; q += (nz(q * .3 + uT * .02).rg - .5) * .3; float a1 = nz(q + uT * .035).g, a2 = nz(q * 1.3 - uT * .028).g, e = min(a1, a2 * 1.1); float n1 = 1. - smoothstep(0., uP.y, e); a = n1 * n1 * n1 * .34 * (1. - smoothstep(.4, 1., r)) * uK; col = mix(uC1, uC2, n1 * .6); add = 1.;`,
    // one ping: a hard bright edge that runs outward, what it has passed is hatched for a moment, and the marks of the scale. P = echo coming back 0..1 (0: none), degrees to each side it is open, which way
    sonar: `float R = uK * .96, d = abs(r - R) / .02, behind = clamp(1. - (R - r) / .3, 0., 1.) * step(r, R); a = 1. - st(1., d); col = mix(uC2, uC1, st(.4, d)); float hatch = step(.5, fract(r * 26.)) * behind * behind * .5; a = max(a, hatch); col = mix(col, uC1, step(a, hatch + .001));
      float tick = (1. - st(.012, abs(fract(an * 36. + .5) - .5) / 36. * TAU * r)) * step(.9, r) * step(r, .96); float scale = max(max(line(r - .32, .004), line(r - .64, .004)), max(line(r - .965, .006), tick)) * st(1. - uK, .999 - r * .3) * .55; a = max(a, scale); float E = 1. - uP.x, b = abs(r - E * .96) / .016 + step(uP.x, .001) * 9.; col = mix(col, uC2, 1. - st(1., b)); a = max(a, (1. - st(1., b)) * step(.3, fract(an * 40.))); a *= 1. - st(.985, r); add = .35;`,
  },
  ribbon: {
    // an arm under water: round, rosy, paler toward the hand, with a row of suckers down one side. P = tail, head, how many
    arm: `float b = sqrt(max(0., 1. - s * s)), l = .5 + .5 * (-s * .55 + b * .6); a = (1. - st(.97, d)) * vis; vec3 sk = mix(uC1, uC2, u * u); col = mix(sk * .55, sk, st(.42, l)); col = mix(col, min(sk * 1.25 + .06, 1.), st(.8, l + (nz(vec2(u * 5., s * .4)).r - .5) * .2)); vec2 c = vec2((fract(u * uP.z) - .5) * 1.5, (s - .42) * 2.4); float o = length(c) / .52; col = mix(col, vec3(1., .86, .76), 1. - st(1., o)); col = mix(col, uC3 * 1.6 + .1, 1. - st(.45, o)); col = mix(col, uC3, st(.84, d));`,
    // water that is in a hurry: long pale threads in a clear body, thin at both ends. P = tail, head, repeats
    stream: `float k = clamp((u - uP.x) / max(uP.y - uP.x, .001), 0., 1.), w = sin(k * 3.1416), n = nz(vec2(u * uP.z - uT * 1.5, s * .3 + vI * .7)).b, m = nz(vec2(u * uP.z * 2.2 - uT * 2.3, s * .5 + vI)).r; a = (1. - smoothstep(.55, 1., d)) * w * vis * (.22 + .78 * st(.52, n)); col = mix(uC1, uC2, st(.56, m)); a *= .85; add = .3;`,
    // what goes out from somebody who has asked: one bright line, white in the middle, with light standing on it
    hail: `float n = nz(vec2(u * 9. + uT * .1, vI * .4)).b, w = exp(-d * d * 5.); a = (w + .8 * (1. - st(.16, d))) * (.7 + .3 * n) * (1. - vI * .55); col = mix(uC1, uC2, clamp(1.2 - d * 2.2, 0., 1.)); col = mix(col, uC3, vI * .6); add = .75;`,
  },
  shell: {
    // the same, overhead: a dome of light that is only its own edge
    hail: `float rim = pow(1. - fc, 3.), low = 1. - smoothstep(0., .5, y); a = rim * .5 + low * low * .16; col = mix(uC1, uC2, rim); a *= uK; add = 1.;`,
    // the skin of a bubble: next to nothing in the middle, rainbow where it is thin, a hard rim, a window in it. P = how fast it swims, how near to bursting
    film: `float rim = 1. - fc; vec3 q = normalize(n3); float t = nz(vec2(q.y * .5 + uT * .05 * (1. + uP.x), q.x * .4 + uT * .03)).r, b = q.y * 1.1 + t * 1.4 + uT * .07; vec3 sp = .5 + .5 * cos(TAU * (b + vec3(0., .33, .67))); col = mix(uC1, sp * .55 + .5, .6 * st(.38, rim + (t - .5) * .3)); float edge = st(.8, rim); col = mix(col, uC2, edge); a = .15 + .34 * smoothstep(.2, .8, rim) + .5 * edge; col = mix(col, uC3, st(.955, rim)); a = max(a, .85 * st(.955, rim));
      vec3 v = normalize(vV), up = vec3(0., 1., 0.), rt = normalize(cross(up, v)); vec2 g = vec2(dot(q, rt), q.y - v.y * .2); vec2 wn = abs(g - vec2(-.42, .5) - vec2(0., .1 * g.x)) - vec2(.13, .12); float w = 1. - st(0., max(wn.x, wn.y)); w *= step(.018, abs(g.x + .42)) * step(.018, abs(g.y - .5 - .1 * g.x)); col = mix(col, vec3(1.), w); a = max(a, w * .9); float w2 = 1. - st(1., length((g - vec2(.5, -.52)) / vec2(.1, .05))); a = max(a, w2 * .6); col = mix(col, uC2, w2); a *= uK; if (!gl_FrontFacing) a *= .35; add = .15;`,
    // a weight of water standing on something: bands that press down, dark at the edges. P = repeats, how dense
    press: `float n = nz(vec2(x * uP.x, y * .3 + uT * .5)).b, e = fc + (n - .5) * .4, bd = line(fract(y * 6. + uT * 2.4) - .5, .07); col = mix(uC3, uC1, st(.4, e)); col = mix(col, uC2, bd * .7); a = (uP.y + .3 * bd + .25 * st(.72, 1. - fc)) * smoothstep(0., .1, y) * (1. - smoothstep(.55, 1., y)) * uK;`,
  },
});
extend({ geos: { openhand: openHand }, solids, warm: { hail: 'shell:dome:hail', film: 'shell:ball:film', press: 'shell:cyl:press' }, order: { hail: 23, film: 27, press: 21 }, cut: ['openhand'] });
export { WOOL };
