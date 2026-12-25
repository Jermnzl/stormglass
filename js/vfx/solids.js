// Inked cel props the moves are built from: anchor, bell, standing stone, thorns, crystals, grin, hands... Each builder returns an Object3D made once and pooled.
import * as THREE from 'three';
import { toon, glow, addOutline, mergeColored, outline, xf } from '../core/toon.js';
import { makeRng } from './textures.js';

const V3 = THREE.Vector3;
const solid = (parts, { ink = 2.4, inkColor, ...o } = {}) => { const m = new THREE.Mesh(mergeColored(parts), toon(0xffffff, { vertexColors: true, ...o })); if (ink) addOutline(m, ink, inkColor); m.frustumCulled = false; return m; };
/** Instanced toon mesh with a shared outline; hide an instance by scaling it to 0. */
export function swarm(geo, mat, n, ink = 2, inkColor) {
  const im = new THREE.InstancedMesh(geo, mat, n); im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); im.frustumCulled = false;
  if (ink) { const o = outline(im, ink, inkColor); o.frustumCulled = false; im.add(o); } im.userData.n = n; hideAll(im); return im;
}
const ZERO = new THREE.Matrix4().makeScale(0, 0, 0);
export function hideAll(im) { for (let i = 0; i < im.count; i++) im.setMatrixAt(i, ZERO); im.instanceMatrix.needsUpdate = true; }
const _p = new V3(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new V3(), _m = new THREE.Matrix4(), UP = new V3(0, 1, 0);
/** Write one instance: position, euler, scale. */
export function put(im, i, x, y, z, rx, ry, rz, sx, sy = sx, sz = sx) { _m.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz)), _s.set(sx, sy, sz)); im.setMatrixAt(i, _m); im.instanceMatrix.needsUpdate = true; }
/** Write one instance pointing its +y along a direction. */
export function aim(im, i, x, y, z, dir, sx, sy = sx, sz = sx) { _m.compose(_p.set(x, y, z), _q.setFromUnitVectors(UP, dir), _s.set(sx, sy, sz)); im.setMatrixAt(i, _m); im.instanceMatrix.needsUpdate = true; }

const jag = (geo, amt, seed) => { const r = makeRng(seed), p = geo.attributes.position, seen = new Map(); for (let i = 0; i < p.count; i++) { const k = [p.getX(i), p.getY(i), p.getZ(i)].map((v) => v.toFixed(3)).join(); if (!seen.has(k)) seen.set(k, [r() - .5, r() - .5, r() - .5]); const d = seen.get(k); p.setXYZ(i, p.getX(i) + d[0] * amt, p.getY(i) + d[1] * amt, p.getZ(i) + d[2] * amt); } geo.computeVertexNormals(); return geo; };
/** Crystal: six-sided shard standing on y = 0, height 1, leaning tip. */
export function crystalGeo() { const g = new THREE.CylinderGeometry(.13, .19, .68, 6, 1).translate(0, .34, 0), t = new THREE.ConeGeometry(.13, .32, 6, 1).translate(0, .84, 0); const p = t.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) > .95) p.setX(i, p.getX(i) + .05); return flatUv(mergeColored([{ geo: g, color: 0xffffff }, { geo: t, color: 0xffffff }])); }
function flatUv(g) { g.computeVertexNormals(); const p = g.attributes.position, uv = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { uv[i * 2] = p.getX(i) + .5; uv[i * 2 + 1] = p.getY(i); } g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); return g; }
export function splinterGeo() { return flatUv(new THREE.OctahedronGeometry(.5, 0).scale(.34, 1, .2)); }
export function prismGeo() { return flatUv(new THREE.CylinderGeometry(.5, .5, 1, 3, 1).toNonIndexed()); }
export function facetGeo() { return flatUv(new THREE.IcosahedronGeometry(1, 1)); }

const lathe = (pts, seg = 24) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg);
/** Bell profile with a flared lip and crown, mouth at y = 0, height 1. */
export const bellGeo = (seg = 28) => lathe([[.62, 0], [.6, .04], [.5, .14], [.44, .3], [.41, .5], [.36, .7], [.24, .86], [.1, .93], [.001, .95]], seg);

const flipped = (g) => { const h = g.index ? g : g.clone(), ix = h.index?.array; if (ix) for (let i = 0; i < ix.length; i += 3) { const t = ix[i]; ix[i] = ix[i + 1]; ix[i + 1] = t; } h.computeVertexNormals(); return h; };
/** Paint a merged body from its feet up: stops = [[y, colour], ...]. */
const washed = (g, stops) => { const p = g.attributes.position, a = g.attributes.color, c = new THREE.Color(), d = new THREE.Color(); for (let i = 0; i < p.count; i++) { const y = p.getY(i); let j = 0; while (j < stops.length - 2 && y > stops[j + 1][0]) j++; const [y0, c0] = stops[j], [y1, c1] = stops[j + 1], k = Math.min(1, Math.max(0, (y - y0) / (y1 - y0))); c.set(c0).lerp(d.set(c1), k); a.setXYZ(i, c.r, c.g, c.b); } return g; };
/** Smith's anvil: sole at y = 0, face at y = 1, horn toward +x. */
export function anvilGeo() {
  const horn = new THREE.ConeGeometry(.21, .74, 10, 3).rotateZ(-Math.PI / 2).translate(.98, .84, 0), p = horn.attributes.position; for (let i = 0; i < p.count; i++) { const u = (p.getX(i) - .61) / .74; p.setY(i, p.getY(i) + u * u * .13); }
  const w = 0xffffff, square = (r0, r1, h) => new THREE.CylinderGeometry(r0, r1, h, 4, 1).rotateY(Math.PI / 4);
  return flatUv(mergeColored([{ geo: new THREE.BoxGeometry(1.3, .26, .5), color: w, matrix: xf(-.03, .87, 0) }, { geo: horn, color: w }, { geo: new THREE.BoxGeometry(.3, .16, .42), color: w, matrix: xf(-.76, .9, 0) }, { geo: square(.40, .27, .2), color: w, matrix: xf(0, .66, 0, 0, 0, 0, 1.25, 1, .72) }, { geo: square(.27, .33, .26), color: w, matrix: xf(0, .43, 0, 0, 0, 0, 1.25, 1, .72) }, { geo: square(.33, .66, .16), color: w, matrix: xf(0, .22, 0, 0, 0, 0, 1.12, 1, .62) }, { geo: new THREE.BoxGeometry(1.06, .15, .6), color: w, matrix: xf(0, .075, 0) }]));
}
/** Two-faced hammer: the hand at the origin, haft along +x, the head's middle at x = 1 with its faces up and down. */
export function hammerGeo() {
  const w = 0xffffff, parts = [{ geo: new THREE.CylinderGeometry(.034, .044, 1.06, 7).rotateZ(Math.PI / 2), color: w, matrix: xf(.5, 0, 0) }, { geo: new THREE.CylinderGeometry(.07, .06, .1, 7).rotateZ(Math.PI / 2), color: w, matrix: xf(-.02, 0, 0) }, { geo: new THREE.CylinderGeometry(.17, .17, .3, 8), color: w, matrix: xf(1, 0, 0) }];
  for (const s of [-1, 1]) parts.push({ geo: new THREE.CylinderGeometry(s < 0 ? .17 : .235, s < 0 ? .235 : .17, .1, 8), color: w, matrix: xf(1, s * .2, 0) }, { geo: new THREE.CylinderGeometry(.235, .235, .07, 8), color: w, matrix: xf(1, s * .285, 0) }); return flatUv(mergeColored(parts));
}
/** One lens petal, root at the origin, tip at y = 1, thin along z. */
export function petalGeo() { const g = new THREE.SphereGeometry(.5, 14, 12).translate(0, .5, 0), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = Math.min(1, Math.max(0, p.getY(i))), w = Math.sin(Math.PI * Math.pow(y, .72)), r = Math.sqrt(y * (1 - y)) || 1; p.setXYZ(i, p.getX(i) / r * .27 * w, y, p.getZ(i) / r * .07 * w); } g.computeVertexNormals(); return g; }
/** The two bulbs of an hourglass, waist at the origin, 1.7 high. */
export const bulbsGeo = () => lathe([[.02, -.85], [.34, -.83], [.46, -.64], [.43, -.38], [.22, -.13], [.055, 0], [.22, .13], [.43, .38], [.46, .64], [.34, .83], [.02, .85]], 22);

export const SOLIDS = {
  // ---- chapter two
  /** Nine bells that swing out of nothing: lilac metal, a dark mouth, eleven tall waves and a small one round the waist. Mouth at y = 0, height 1. */
  bells() {
    const lilac = 0xb488d2, pale = 0xf4e0ff, dark = 0x4a2468, H = Math.PI / 2, parts = [{ geo: bellGeo(16), color: lilac }, { geo: flipped(bellGeo(16).scale(.94, .97, .94)), color: 0x241034 }, { geo: new THREE.TorusGeometry(.605, .05, 6, 20), color: pale, matrix: xf(0, .035, 0, H) }, { geo: new THREE.TorusGeometry(.45, .024, 5, 18), color: dark, matrix: xf(0, .27, 0, H) }, { geo: new THREE.TorusGeometry(.405, .024, 5, 18), color: dark, matrix: xf(0, .54, 0, H) }, { geo: new THREE.TorusGeometry(.12, .042, 5, 10), color: pale, matrix: xf(0, 1.02, 0) }, { geo: new THREE.CylinderGeometry(.02, .02, .5, 5), color: dark, matrix: xf(0, .2, 0) }, { geo: new THREE.SphereGeometry(.12, 9, 7), color: pale, matrix: xf(0, -.05, 0) }];
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, h = i === 11 ? .07 : .17; parts.push({ geo: new THREE.ConeGeometry(.075, h, 4), color: pale, matrix: xf(Math.sin(a) * .43, .31 + h / 2, Math.cos(a) * .43, 0, a, 0, 1, 1, .4) }); }
    return swarm(mergeColored(parts), toon(0xffffff, { vertexColors: true, rim: 1.7, emissive: 0x7a3a9c, emissiveIntensity: .12 }), 9, 2.4, 0x2a1038);
  },
  /** Lumps of thunderhead: light on top, nearly black below. */
  storm() { const w = 0xffffff, g = mergeColored([{ geo: new THREE.IcosahedronGeometry(.5, 2), color: w }, { geo: new THREE.IcosahedronGeometry(.3, 1), color: w, matrix: xf(.34, .16, .1) }, { geo: new THREE.IcosahedronGeometry(.27, 1), color: w, matrix: xf(-.32, .2, -.12) }]); return swarm(washed(g, [[-.4, 0x0e1024], [-.02, 0x1e2240], [.22, 0x39426a], [.48, 0x7684b4]]), toon(0xffffff, { vertexColors: true, rim: 1.3, emissive: 0x8f9cff, emissiveIntensity: 0 }), 40, 2.4, 0x07081a); },
  /** A colossal foot of carved stone, broken off above the ankle, toes toward +z, sole at y = 0, about 2.5 high. */
  foot() {
    const parts = [{ geo: new THREE.CylinderGeometry(.5, .56, 1.6, 14), color: 0x6f6350, matrix: xf(0, 1.5, 0) }, { geo: new THREE.CylinderGeometry(.8, .84, .17, 18), color: 0xe6d8bc, matrix: xf(0, .74, 0) }, { geo: new THREE.CylinderGeometry(.72, .72, .1, 18), color: 0x7d6e58, matrix: xf(0, .87, 0) }, { geo: jag(new THREE.CylinderGeometry(.8, 1.0, .62, 14, 2), .05, 5), color: 0xb3a084, matrix: xf(0, .33, .04) }, { geo: jag(new THREE.IcosahedronGeometry(.3, 0), .1, 3), color: 0x8f8068, matrix: xf(.2, 2.3, -.1) }];
    // a bundle of reeds in stone, snapped off at different heights
    for (let i = 0; i < 11; i++) { const a = i / 11 * 6.283, h = 1.5 + .28 * Math.sin(i * 2.7) + (i % 3) * .1; parts.push({ geo: new THREE.CylinderGeometry(.155, .175, h, 7).translate(0, h / 2, 0), color: i % 4 ? 0xcbb994 : 0xbda986, matrix: xf(Math.sin(a) * .53, .88, Math.cos(a) * .53, Math.cos(a) * -.04, 0, Math.sin(a) * .04) }); }
    for (let i = 0; i < 4; i++) { const a = (i - 1.5) * .56; parts.push({ geo: new THREE.SphereGeometry(.4, 11, 8), color: 0xc4b190, matrix: xf(Math.sin(a) * .98, .3, Math.cos(a) * .98 + .04, 0, a, 0, .84, .8, 1.2) }, { geo: new THREE.SphereGeometry(.22, 8, 6), color: 0xf6ead0, matrix: xf(Math.sin(a) * 1.36, .23, Math.cos(a) * 1.36 + .04, 0, a, 0, 1, .95, .8) }); }
    for (let i = 0; i < 7; i++) { const a = i * 2.4; parts.push({ geo: new THREE.SphereGeometry(.2, 7, 5), color: i % 2 ? 0x6d8a45 : 0x5f7d3a, matrix: xf(Math.sin(a) * .74, .88 + (i % 3) * .07, Math.cos(a) * .74, 0, a, 0, 1, .42, .6) }); } return solid(parts, { ink: 3 });
  },
  /** Slabs of desert floor thrown up by the quake: sand on top, dark rock below, a lit seam between. */
  slabs() { return swarm(mergeColored([{ geo: jag(new THREE.BoxGeometry(1, .62, .66, 2, 1, 1), .13, 21), color: 0x7d6452 }, { geo: jag(new THREE.BoxGeometry(1.02, .13, .68, 2, 1, 1), .07, 9), color: 0xe9c79c, matrix: xf(0, .33, 0) }, { geo: new THREE.BoxGeometry(.99, .045, .65), color: 0xffd98a, matrix: xf(0, .245, 0) }]), toon(0xffffff, { vertexColors: true, flat: true }), 27, 2.4, 0x33241e); },
  /** Hourglass frame with its sand; waist at the origin, 2.1 high. children: 0 ink, then upper sand, lower sand, the falling thread. */
  hourglass() {
    const brass = 0xd8a03c, dark = 0x8a5f22, stone = 0xb9a68a, parts = []; for (const s of [-1, 1]) parts.push({ geo: new THREE.CylinderGeometry(.7, .74, .11, 12), color: stone, matrix: xf(0, s, 0, s < 0 ? 0 : Math.PI) }, { geo: new THREE.CylinderGeometry(.6, .6, .07, 12), color: brass, matrix: xf(0, s * .91, 0) }, { geo: new THREE.CylinderGeometry(.5, .5, .06, 12), color: dark, matrix: xf(0, s * 1.08, 0) });
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4, x = Math.sin(a) * .57, z = Math.cos(a) * .57; parts.push({ geo: new THREE.CylinderGeometry(.045, .045, 1.8, 6), color: dark, matrix: xf(x, 0, z) }, { geo: new THREE.SphereGeometry(.085, 8, 6), color: brass, matrix: xf(x, 0, z) }); for (const s of [-1, 1]) parts.push({ geo: new THREE.CylinderGeometry(.075, .06, .1, 6), color: brass, matrix: xf(x, s * .82, z) }); }
    parts.push({ geo: new THREE.TorusGeometry(.12, .045, 6, 14), color: brass, matrix: xf(0, 0, 0, Math.PI / 2) }); const m = solid(parts, { ink: 2.6 }), sand = toon(0xf0c46a, { emissive: 0xffb84a, emissiveIntensity: .4 });
    const up = new THREE.Mesh(new THREE.ConeGeometry(.4, .62, 16).rotateX(Math.PI).translate(0, .31, 0), sand), low = new THREE.Mesh(new THREE.ConeGeometry(.43, .62, 16).translate(0, .31, 0), sand), fall = new THREE.Mesh(new THREE.CylinderGeometry(.018, .028, .8, 6).translate(0, -.4, 0), glow(0xffe6a0)); up.position.y = .06; low.position.y = -.82; for (const q of [up, low, fall]) q.userData.fx = true; m.add(up, low, fall); return m;
  },
  /** Three stolen lanterns. */
  lanterns() { const parts = [{ geo: new THREE.CylinderGeometry(.24, .3, .12, 8), color: 0x4a2f2a, matrix: xf(0, -.32, 0) }, { geo: new THREE.CylinderGeometry(.27, .27, .05, 8), color: 0xd8a03c, matrix: xf(0, -.24, 0) }, { geo: new THREE.ConeGeometry(.32, .24, 8), color: 0x4a2f2a, matrix: xf(0, .36, 0) }, { geo: new THREE.CylinderGeometry(.28, .28, .05, 8), color: 0xd8a03c, matrix: xf(0, .23, 0) }, { geo: new THREE.TorusGeometry(.13, .028, 5, 12), color: 0xd8a03c, matrix: xf(0, .58, 0) }]; for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + .4; parts.push({ geo: new THREE.BoxGeometry(.04, .48, .04), color: 0x6a4630, matrix: xf(Math.sin(a) * .23, 0, Math.cos(a) * .23) }); } return swarm(mergeColored(parts), toon(0xffffff, { vertexColors: true, emissive: 0xff8a30, emissiveIntensity: .22 }), 3, 2.4, 0x25141a); },
  flames() { const g = new THREE.SphereGeometry(.2, 10, 9), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y > 0) { const k = 1 - Math.pow(y / .2, 1.5) * .8; p.setXYZ(i, p.getX(i) * k, y * 1.7, p.getZ(i) * k); } } const im = swarm(g, glow(0xfff0b8, { transparent: true }), 3, 0); im.renderOrder = 26; /* drawn after the dusk, or the dark would put them out */ return im; },
  /** Two round holes with light behind them: for things that open their eyes. */
  eyes() { const im = swarm(new THREE.SphereGeometry(.2, 12, 9), glow(0xfbf2ff, { transparent: true }), 2, 0); im.renderOrder = 26; return im; },
  /** A standing looking-glass without its glass: oval frame 1.3 by 2, two bowed feet, middle of the oval at the origin. */
  mirror() {
    const pale = 0xa9bcc4, dark = 0x33505c, parts = [{ geo: new THREE.TorusGeometry(1, .085, 8, 44), color: pale, matrix: xf(0, 0, 0, 0, 0, 0, .66, 1.02, 1) }, { geo: new THREE.TorusGeometry(1, .05, 6, 44), color: dark, matrix: xf(0, 0, .055, 0, 0, 0, .605, .96, 1) }, { geo: new THREE.CylinderGeometry(.05, .07, .42, 7), color: dark, matrix: xf(0, -1.24, 0) }];
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, h = i === 11 ? .11 : .22, x = Math.sin(a), y = Math.cos(a); parts.push({ geo: new THREE.ConeGeometry(.085, h, 4), color: i % 2 ? pale : 0xd8a03c, matrix: xf(x * (.76 + h * .3), y * (1.12 + h * .3), 0, 0, 0, -a, 1, 1, .5) }); }
    for (const s of [-1, 1]) parts.push({ geo: new THREE.TorusGeometry(.34, .055, 6, 12, Math.PI * .8), color: dark, matrix: xf(s * .3, -1.62, 0, 0, 0, s > 0 ? .25 : Math.PI * .2 - .25) }); parts.push({ geo: new THREE.SphereGeometry(.09, 8, 6), color: 0xd8a03c, matrix: xf(0, -1.42, 0) }); return solid(parts, { ink: 2.6 });
  },
  /** A patched paper kite, nose toward +y, face toward +z. Too thin for a hull, so its ink is a larger dark kite between the two faces. */
  kite() {
    const P = [[0, .7], [.46, .14], [0, -.78], [-.46, .14]], cols = [0xfff0d0, 0xc8402f, 0xf0b63a, 0x3a7f9c], parts = [], pane = (i, k, z, up) => { const a = P[i], b = P[(i + 1) % 4], g = new THREE.BufferGeometry(), A = [a[0] * k, a[1] * k, z], B = [b[0] * k, b[1] * k, z], M = [0, .14, .1 + z]; g.setAttribute('position', new THREE.Float32BufferAttribute(up ? [...M, ...B, ...A] : [...M, ...A, ...B], 3)); g.computeVertexNormals(); return g; };
    for (let i = 0; i < 4; i++) parts.push({ geo: pane(i, 1.13, 0, false), color: 0x2a1a1c }, { geo: pane(i, 1.13, 0, true), color: 0x2a1a1c }, { geo: pane(i, 1, .016, true), color: cols[i] }, { geo: pane(i, 1, -.016, false), color: cols[i] });
    parts.push({ geo: new THREE.CylinderGeometry(.018, .018, 1.5, 5), color: 0x6a4630, matrix: xf(0, -.04, .07) }, { geo: new THREE.CylinderGeometry(.018, .018, .94, 5), color: 0x6a4630, matrix: xf(0, .14, .08, 0, 0, Math.PI / 2) }, { geo: new THREE.SphereGeometry(.045, 7, 5), color: 0xd8a03c, matrix: xf(0, .14, .13) }); return solid(parts, { ink: 0 });
  },
  bows() { const parts = [{ geo: new THREE.SphereGeometry(.055, 6, 5), color: 0x8a2a24 }]; for (const s of [-1, 1]) parts.push({ geo: new THREE.ConeGeometry(.13, .24, 4).rotateZ(s * Math.PI / 2), color: s > 0 ? 0xc8402f : 0xe06a4a, matrix: xf(s * .12, 0, 0, 0, 0, 0, 1, 1, .45) }); return swarm(mergeColored(parts), toon(0xffffff, { vertexColors: true, flat: true }), 9, 2.2, 0x3a1418); },
  // ---- chapter one
  anchor() {
    const iron = 0x55636f, rust = 0x8a5638, pale = 0x8ea0ac, parts = [
      { geo: new THREE.CylinderGeometry(.1, .15, 2.3, 8), color: iron, matrix: xf(0, 1.35, 0) }, { geo: new THREE.TorusGeometry(.2, .065, 8, 18), color: pale, matrix: xf(0, 2.72, 0) },
      { geo: new THREE.CylinderGeometry(.075, .075, 1.5, 8), color: rust, matrix: xf(0, 2.28, 0, 0, 0, Math.PI / 2) }, { geo: new THREE.SphereGeometry(.13, 10, 8), color: pale, matrix: xf(.75, 2.28, 0) }, { geo: new THREE.SphereGeometry(.13, 10, 8), color: pale, matrix: xf(-.75, 2.28, 0) },
      { geo: new THREE.TorusGeometry(.95, .14, 8, 26, Math.PI * .84), color: iron, matrix: xf(0, 1.12, 0, 0, 0, Math.PI * 1.08) }, { geo: new THREE.ConeGeometry(.2, .42, 6), color: iron, matrix: xf(0, .08, 0, Math.PI, 0, 0) }];
    for (const s of [-1, 1]) parts.push({ geo: new THREE.ConeGeometry(.33, .74, 4), color: iron, matrix: xf(s * .98, .95, 0, 0, Math.PI / 4, s * -.42, 1, 1, .5) }, { geo: new THREE.BoxGeometry(.2, .07, .33), color: rust, matrix: xf(s * .5, .32, 0, 0, 0, s * .55) });
    const r = makeRng(3); for (let i = 0; i < 12; i++) { const a = r() * 6.28; parts.push({ geo: new THREE.ConeGeometry(.055, .08, 6), color: 0xdfe6dc, matrix: xf(Math.cos(a) * .13, .5 + r() * 1.3, Math.sin(a) * .13, 0, -a, -Math.PI / 2) }); }
    return solid(parts, { ink: 3 });
  },
  chain() { const g = mergeColored([{ geo: new THREE.TorusGeometry(.13, .045, 6, 12), color: 0x74838f, matrix: xf(0, 0, 0, 0, 0, 0, 1, 1.45, 1) }]); return swarm(g, toon(0xffffff, { vertexColors: true }), 26, 2); },
  monolith() {
    const g = new THREE.Group(), slab = jag(new THREE.CylinderGeometry(.42, .66, 2.7, 6, 5), .13, 8).scale(1, 1, .66).translate(0, 1.35, 0);
    g.add(solid([{ geo: slab, color: 0x9a8a72 }, { geo: jag(new THREE.IcosahedronGeometry(.36, 0), .1, 4), color: 0x6f6350, matrix: xf(.62, .14, .2) }, { geo: jag(new THREE.IcosahedronGeometry(.28, 0), .1, 6), color: 0x837660, matrix: xf(-.6, .1, .28) }, { geo: new THREE.SphereGeometry(.44, 10, 4, 0, 6.3, 0, 1.1), color: 0x5f7d3a, matrix: xf(0, 2.5, 0, 0, 0, .1, 1, .55, .75) }], { ink: 3, flat: true }));
    const mark = [{ geo: new THREE.TorusGeometry(.17, .03, 6, 20), color: 0xffffff, matrix: xf(0, 1.95, .4) }, { geo: new THREE.BoxGeometry(.05, .8, .04), color: 0xffffff, matrix: xf(0, 1.25, .46) }];
    for (const [y, l, t] of [[1.45, .36, .4], [1.2, .44, -.4], [.98, .3, .4]]) mark.push({ geo: new THREE.BoxGeometry(l, .05, .04), color: 0xffffff, matrix: xf(0, y, .47, 0, 0, t) });
    const rune = new THREE.Mesh(mergeColored(mark), glow(0xffd98a)); rune.position.z = .02; g.add(rune); g.userData.rune = rune; return g;
  },
  rocks() { const a = jag(new THREE.IcosahedronGeometry(.5, 0), .2, 12); return swarm(mergeColored([{ geo: a, color: 0xa08a6c }]), toon(0xffffff, { vertexColors: true, flat: true }), 16, 2.4); },
  stones() { const g = mergeColored([{ geo: jag(new THREE.SphereGeometry(.5, 9, 6), .07, 2).scale(1, .62, .88), color: 0xb5a184 }, { geo: new THREE.TorusGeometry(.46, .025, 5, 20), color: 0xe8dcc0, matrix: xf(0, .02, 0, Math.PI / 2, 0, 0, 1, .9, 1) }]); return swarm(g, toon(0xffffff, { vertexColors: true }), 6, 2.4); },
  thorns() {
    const pts = []; for (let i = 0; i <= 7; i++) pts.push(new V3(Math.sin(i / 7 * 1.5) * .26, i / 7, 0)); const curve = new THREE.CatmullRomCurve3(pts), geo = new THREE.TubeGeometry(curve, 9, .15, 6); const p = geo.attributes.position, c = new V3();
    for (let i = 0; i < p.count; i++) { const u = Math.floor(i / 7) / 9; curve.getPointAt(Math.min(1, u), c); const k = Math.pow(1 - u, .75); p.setXYZ(i, c.x + (p.getX(i) - c.x) * k, c.y + (p.getY(i) - c.y) * k, c.z + (p.getZ(i) - c.z) * k); } geo.computeVertexNormals();
    const parts = [{ geo, color: 0x6a9a38 }]; for (const [y, a, s] of [[.25, 0, .2], [.42, 2.4, .17], [.6, 4.4, .13], [.75, 1.2, .1]]) { curve.getPointAt(y, c); parts.push({ geo: new THREE.ConeGeometry(.05, 1, 5).translate(0, .5, 0), color: 0xffd23a, matrix: xf(c.x, c.y, 0, 0, a, -1.15, s * 1.1, s * 1.9, s * 1.1) }); }
    return swarm(mergeColored(parts), toon(0xffffff, { vertexColors: true }), 34, 2.2);
  },
  /** Two jaws of a floating seal's smile: children 0 = upper, 1 = lower, 2 = whiskers. Three-lobed teeth like a leopard seal's, and no face at all. */
  grin() {
    const g = new THREE.Group(), jaw = (dir) => {
      const parts = [], N = 11; for (let i = 0; i < N; i++) { const u = i / (N - 1) * 2 - 1, x = u * 1.25, y = u * u * .62, z = -u * u * .55, L = (.46 + .3 * (1 - u * u)) * (i % 2 ? 1 : .78); for (const [ox, k, w] of [[0, 1, .12], [-.105, .58, .085], [.105, .58, .085]]) parts.push({ geo: new THREE.ConeGeometry(w, L * k, 5).translate(ox, -L * k / 2, 0), color: i % 3 ? 0xfffaf0 : 0xf0e2c4, matrix: xf(x, y * (dir > 0 ? 1 : .55) + (dir > 0 ? .02 : 0), z, dir > 0 ? 0 : Math.PI, -u * .5, dir * -u * .25) }); }
      const lip = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 9 }, (_, i) => { const u = i / 4 - 1; return new V3(u * 1.42, (u * u * .62 + Math.pow(Math.abs(u), 6) * .25) * (dir > 0 ? 1 : .6) + dir * .06, -u * u * .55 - .04); })), 24, .15, 7); parts.push({ geo: lip, color: 0xc8587a }); return solid(parts, { ink: 3, inkColor: 0x12081e, rim: 1.6 });
    };
    g.add(jaw(1), jaw(-1)); const wh = []; for (const s of [-1, 1]) for (let i = 0; i < 3; i++) wh.push({ geo: new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new V3(s * .95, .28 + i * .16, -.2), new V3(s * (1.7 + i * .08), .62 + i * .26, .05), new V3(s * (2.25 - i * .16), .18 + i * .5, .1)), 8, .028, 4), color: 0xe9dcff }); const w = new THREE.Mesh(mergeColored(wh), glow(0xffffff, { vertexColors: true })); g.add(w); return g;
  },
  /** Long wet hands, palm toward +z, wrist at y = 0, height about 1. */
  hands() {
    const parts = [], b = 0x1b1030, limb = (x0, y0, x1, y1, z1, r0, r1) => { const a = new V3(x0, y0, 0), c = new V3(x1, y1, z1), d = c.clone().sub(a), l = d.length(); const m = new THREE.Matrix4().compose(a.clone().add(c).multiplyScalar(.5), new THREE.Quaternion().setFromUnitVectors(UP, d.normalize()), new V3(1, 1, 1)); parts.push({ geo: new THREE.CylinderGeometry(r1, r0, l, 7), color: b, matrix: m }, { geo: new THREE.SphereGeometry(r1, 7, 5), color: b, matrix: xf(x1, y1, z1) }); };
    limb(0, -.5, 0, .42, 0, .15, .085); parts.push({ geo: new THREE.SphereGeometry(.14, 10, 8), color: b, matrix: xf(0, .52, 0, 0, 0, 0, 1.05, 1.15, .5) });
    for (const [x, x1, y1, x2, y2] of [[-.1, -.17, .78, -.17, .96], [-.035, -.055, .84, -.045, 1.06], [.035, .055, .83, .06, 1.03], [.1, .16, .76, .19, .92]]) { limb(x, .6, x1, y1, .02, .038, .034); const n = parts.length; void n; const a = new V3(x1, y1, .02), c = new V3(x2, y2, .13), d = c.clone().sub(a), l = d.length(); parts.push({ geo: new THREE.CylinderGeometry(.012, .034, l, 6), color: 0x4a2f6e, matrix: new THREE.Matrix4().compose(a.add(c).multiplyScalar(.5), new THREE.Quaternion().setFromUnitVectors(UP, d.normalize()), new V3(1, 1, 1)) }); }
    limb(.1, .5, .26, .66, .06, .045, .03); return swarm(mergeColored(parts), toon(0xffffff, { vertexColors: true, rim: 2.4 }), 9, 2.4, 0x8a5cc0);
  },
  plates() { const s = new THREE.Shape(); [[-.32, .3], [0, .42], [.32, .3], [.28, -.2], [0, -.42], [-.28, -.2]].forEach(([x, y], i) => s[i ? 'lineTo' : 'moveTo'](x, y)); s.closePath(); const parts = [{ geo: new THREE.ExtrudeGeometry(s, { depth: .05, bevelEnabled: true, bevelSize: .035, bevelThickness: .03, bevelSegments: 1 }), color: 0x8694a3 }]; for (const [x, y] of [[-.2, .2], [.2, .2], [0, -.26]]) parts.push({ geo: new THREE.SphereGeometry(.05, 7, 5), color: 0xd8a03c, matrix: xf(x, y, .1) }); return swarm(mergeColored(parts), toon(0xffffff, { vertexColors: true, flat: true }), 14, 2.2); },
  rivets() { return swarm(mergeColored([{ geo: new THREE.CylinderGeometry(.1, .1, .52, 8).translate(0, -.05, 0), color: 0xff8a34 }, { geo: new THREE.SphereGeometry(.21, 10, 6).scale(1, .5, 1).translate(0, -.33, 0), color: 0xa9b8c6 }, { geo: new THREE.SphereGeometry(.1, 8, 5, 0, 6.3, 0, 1.6).translate(0, .2, 0), color: 0xfff2c0 }]), toon(0xffffff, { vertexColors: true }), 8, 2.2); },
  /** Stove grate for grateslam, lying in the xy plane, radius 1. */
  grate() { const parts = [{ geo: new THREE.TorusGeometry(1, .13, 8, 28), color: 0xffffff }]; for (let i = -2; i <= 2; i++) { const x = i * .36, h = Math.sqrt(1 - x * x) * 2; parts.push({ geo: new THREE.BoxGeometry(.13, h, .13), color: 0xffffff, matrix: xf(x, 0, 0) }); } parts.push({ geo: new THREE.BoxGeometry(1.96, .15, .15), color: 0xffffff }, { geo: new THREE.CylinderGeometry(.075, .075, 1.2, 8), color: 0x777777, matrix: xf(0, 1.65, 0) }, { geo: new THREE.TorusGeometry(.16, .05, 6, 14), color: 0x777777, matrix: xf(0, 2.35, 0) }); return solid(parts, { ink: 3.2, color: 0xffffff }); },
  /** Puffy sulking cloud. */
  cloud() { const parts = [], r = makeRng(12); for (const [x, y, z, s] of [[0, 0, 0, .62], [.55, -.06, .05, .46], [-.56, -.04, 0, .48], [.26, .28, -.1, .44], [-.24, .32, .05, .46], [.95, -.16, 0, .28], [-.96, -.14, .05, .3], [.1, -.05, .4, .42], [-.3, -.08, -.4, .4]]) parts.push({ geo: new THREE.IcosahedronGeometry(s, 2), color: y > .1 ? 0x7a5a9c : 0x54397a, matrix: xf(x, y, z, r(), r(), 0) }); return solid(parts, { ink: 3, inkColor: 0x160c26 }); },
  /** Seal-hide hood: open cowl hanging from its crown, mouth toward +z. */
  hood() {
    const geo = new THREE.SphereGeometry(1, 22, 16, Math.PI * .5 + .62, Math.PI * 2 - 1.24, 0, 2.15); const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); const f = y < 0 ? 1 + y * y * .35 + Math.sin(i * .9) * .04 : 1; p.setXYZ(i, p.getX(i) * f, y * 1.25 + (y > .8 ? (y - .8) * 1.4 : 0), p.getZ(i) * f - (y > .3 ? (y - .3) * .35 : 0)); } geo.computeVertexNormals();
    const inner = geo.clone(); inner.scale(.96, .96, .96); { const ix = inner.index.array; for (let i = 0; i < ix.length; i += 3) { const t = ix[i]; ix[i] = ix[i + 1]; ix[i + 1] = t; } inner.computeVertexNormals(); }
    const parts = [{ geo, color: 0x7a68b4 }, { geo: inner, color: 0xc8587a }]; const r = makeRng(9); for (let i = 0; i < 12; i++) { const a = Math.PI * (.72 + r() * 1.56) + Math.PI, y = r() * 1.1 - .3; const q = Math.sqrt(Math.max(.05, 1 - y * y)); parts.push({ geo: new THREE.SphereGeometry(.07 + r() * .06, 7, 5), color: 0x4a3c80, matrix: xf(-Math.cos(a) * q, y * 1.25, -Math.abs(Math.sin(a) * q), 0, 0, 0, 1, 1, .5) }); }
    return solid(parts, { ink: 3, inkColor: 0x140d20 });
  },
  /** Brass lamp-room lens for lampflare, beam leaves along +z. */
  lamp() { const parts = [{ geo: new THREE.CylinderGeometry(.42, .5, .2, 12), color: 0x8a5f22, matrix: xf(0, -.52, 0) }, { geo: new THREE.CylinderGeometry(.5, .42, .16, 12), color: 0xd8a03c, matrix: xf(0, .5, 0) }, { geo: new THREE.ConeGeometry(.46, .36, 12), color: 0xc8402f, matrix: xf(0, .76, 0) }, { geo: new THREE.SphereGeometry(.09, 8, 6), color: 0xd8a03c, matrix: xf(0, .98, 0) }]; for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283 + .5; parts.push({ geo: new THREE.BoxGeometry(.05, .92, .05), color: 0xd8a03c, matrix: xf(Math.sin(a) * .42, 0, Math.cos(a) * .42) }); } const m = solid(parts, { ink: 2.6 }); const core = new THREE.Mesh(new THREE.SphereGeometry(.34, 14, 10).scale(1, 1.15, 1), glow(0xfff4cf)); m.add(core); return m; },
  /** Hanging stormglass chime bell: brass crown, glass skirt is added as an fx shell by the caller. */
  chimeCap() { const parts = [{ geo: new THREE.CylinderGeometry(.15, .27, .1, 16), color: 0xd8a03c, matrix: xf(0, .92, 0) }, { geo: new THREE.TorusGeometry(.1, .03, 8, 16), color: 0xd8a03c, matrix: xf(0, 1.05, 0) }, { geo: new THREE.TorusGeometry(.615, .035, 8, 32), color: 0xd8a03c, matrix: xf(0, .015, 0, Math.PI / 2, 0, 0) }, { geo: new THREE.TorusGeometry(.42, .018, 6, 30), color: 0xf0c668, matrix: xf(0, .44, 0, Math.PI / 2, 0, 0) }]; return solid(parts, { ink: 2.2 }); },
  clapper() { return solid([{ geo: new THREE.CylinderGeometry(.018, .018, .62, 6), color: 0x8a5f22, matrix: xf(0, -.31, 0) }, { geo: new THREE.SphereGeometry(.1, 12, 9), color: 0xf0c668, matrix: xf(0, -.64, 0) }, { geo: new THREE.SphereGeometry(.05, 8, 6), color: 0xd8a03c, matrix: xf(0, -.76, 0) }], { ink: 2 }); },
  /** Loose storybook pages, curled. */
  pages() { const g = new THREE.PlaneGeometry(.62, .86, 6, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.pow(p.getX(i) / .31, 2) * .09 + p.getX(i) * .1); g.computeVertexNormals(); const back = g.clone(), ix = back.index.array; for (let i = 0; i < ix.length; i += 3) { const t = ix[i]; ix[i] = ix[i + 1]; ix[i + 1] = t; } back.computeVertexNormals(); back.translate(0, 0, -.008); const parts = [{ geo: g, color: 0xfff0c8 }, { geo: back, color: 0xf0d79c }]; const r = makeRng(31); for (let i = 0; i < 6; i++) parts.push({ geo: new THREE.BoxGeometry(.3 + r() * .14, .028, .012), color: 0x8a5f22, matrix: xf(-.02, .27 - i * .105, .03) }); return swarm(mergeColored(parts), toon(0xffffff, { vertexColors: true, emissive: 0xffc060, emissiveIntensity: .35 }), 16, 2, 0x5a3a18); },
};
/** Curling breaker: uv.y runs trough 0 to lip 1; wave faces +z, width 1 (scaled), height 1. */
export function waveGeo() { const prof = [[-1.25, .0], [-.8, .12], [-.42, .34], [-.18, .62], [-.02, .86], [.18, 1.0], [.42, .98], [.58, .84], [.6, .68], [.5, .6], [.4, .66]]; const nx = 28, pts = [], uv = [], ix = [], curve = new THREE.CatmullRomCurve3(prof.map(([z, y]) => new V3(0, y, z))), ny = 20; const face = [[.95, 0], [.6, .05], [.36, .2], [.22, .42], [.2, .6], [.3, .78], [.46, .86]]; const f2 = new THREE.CatmullRomCurve3(face.map(([z, y]) => new V3(0, y, z))); let base = 0; const c = new V3();
  for (const [cv, v0, v1] of [[curve, .3, 1], [f2, 0, .86]]) { for (let j = 0; j <= ny; j++) { cv.getPoint(j / ny, c); for (let i = 0; i <= nx; i++) { const u = i / nx, e = Math.sin(u * Math.PI), h = .35 + .65 * Math.pow(e, .55) * (1 + .1 * Math.sin(u * 17)); pts.push((u - .5), c.y * h, c.z * (.6 + .4 * e) - (1 - e) * .8); uv.push(u, v0 + (v1 - v0) * j / ny); } } for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = base + j * (nx + 1) + i, b = a + nx + 1; ix.push(a, b, a + 1, b, b + 1, a + 1); } base += (ny + 1) * (nx + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); return g; }
