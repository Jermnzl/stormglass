// The four chimes as real bells: a blown wall you can look into with weather in it, metal crown, yoke, a tied ribbon, twelve engraved letters and a clapper that swings.
// Each is one mesh and its ink: every part carries a number that tells the shader what it is made of. Built once, kept in the pool of the stage ('solid:bell_brasschime'), warmed with everything else.
import * as THREE from 'three';
import { xf } from '../core/toon.js';
import { SOLIDS } from './solids.js';

const V2 = THREE.Vector2, V3 = THREE.Vector3, PI = Math.PI, TAU = PI * 2, CLOTH = 0, METAL = 1, WALL = 2, INNER = 3, BAND = 4, ROUGH = 5, CLAP = 6, CORD = 7;
/** Where the clapper hangs from, and how far it has to swing to meet the lip. */
export const PIVOT = .8, REACH = .57;
/** What each chime is made of. c: main, hot and deep light in the glass. */
export const BELLS = {
  chime: { n: 0, c: [0x5fe6d2, 0xf2fffb, 0x0b4658], top: .9, pitch: 1 },
  brasschime: { n: 1, c: [0xffb648, 0xfff4cf, 0x6a2f0e], top: .94, pitch: .89 },
  deepchime: { n: 2, c: [0x3f9dff, 0xe2f4ff, 0x061d3c], top: .84, pitch: .75 },
  noonchime: { n: 3, c: [0xcbd654, 0xfffbd2, 0x4e5a1a], top: .94, pitch: 1.19 },
  doorbell: { n: 1, c: [0x9fe8c8, 0xfffdf0, 0x1f6a54], top: .94, pitch: 1.12 },
};

// ---------------------------------------------------------------- shapes
const smooth = (pts, n) => { const c = new THREE.CatmullRomCurve3(pts.map(([x, y]) => new V3(x, y, 0)), false, 'centripetal'), out = []; for (let i = 0; i <= n; i++) { const p = c.getPoint(i / n); out.push([Math.max(.001, p.x), p.y]); } return out; };
const lathe = (pts, seg) => new THREE.LatheGeometry(pts.map(([x, y]) => new V2(x, y)), seg);
/** A band of cloth or strap along points, w wide across the direction `side`, as thick as t. */
function strip(points, w, side, t = .016, n = 14) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new V3(...p))), P = [], ix = [], s = new V3(...side).normalize(), nrm = new V3(), tan = new V3(), p = new V3();
  for (let i = 0; i <= n; i++) { const u = i / n; curve.getPoint(u, p); curve.getTangent(u, tan); nrm.crossVectors(tan, s).normalize(); const ww = (typeof w === 'function' ? w(u) : w) / 2; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) P.push(p.x + s.x * a * ww + nrm.x * b * t / 2, p.y + s.y * a * ww + nrm.y * b * t / 2, p.z + s.z * a * ww + nrm.z * b * t / 2); }
  for (let i = 0; i < n; i++) for (let k = 0; k < 4; k++) { const a = i * 4 + k, b = i * 4 + (k + 1) % 4; ix.push(a, b, a + 4, b, b + 4, a + 4); } ix.push(0, 2, 1, 0, 3, 2); const e = n * 4; ix.push(e, e + 1, e + 2, e, e + 2, e + 3);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(ix); g.computeVertexNormals(); return g;
}
const _c = new THREE.Color();
/** parts: [{ geo, color, m, matrix?, flat?, sway? (x, y, z) => 0..1 }] into one geometry. aN: normals melted together at shared corners, which is what the ink is pushed out along. */
function weld(parts) {
  const L = parts.map(({ geo, matrix, flat }) => { const g = geo.index ? geo.toNonIndexed() : geo; if (matrix) g.applyMatrix4(matrix); if (flat || !g.attributes.normal) g.computeVertexNormals(); return g; }), n = L.reduce((k, g) => k + g.attributes.position.count, 0), P = new Float32Array(n * 3), N = new Float32Array(n * 3), S = new Float32Array(n * 3), C = new Float32Array(n * 3), M = new Float32Array(n * 2); let at = 0;
  parts.forEach(({ color, m, sway }, q) => {
    const p = L[q].attributes.position.array, k = p.length / 3, seen = new Map(), who = new Int32Array(k), sum = []; P.set(p, at * 3); N.set(L[q].attributes.normal.array, at * 3); _c.set(color);
    for (let i = 0; i < k; i++) { const key = ((Math.round(p[i * 3] * 900) + 4096) * 8192 + Math.round(p[i * 3 + 1] * 900) + 2048) * 8192 + Math.round(p[i * 3 + 2] * 900) + 4096; let w = seen.get(key); if (w === undefined) { seen.set(key, w = sum.length); sum.push(0, 0, 0); } who[i] = w; }
    for (let i = 0; i < k; i += 3) { const o = i * 3, ax = p[o + 3] - p[o], ay = p[o + 4] - p[o + 1], az = p[o + 5] - p[o + 2], bx = p[o + 6] - p[o], by = p[o + 7] - p[o + 1], bz = p[o + 8] - p[o + 2], x = ay * bz - az * by, y = az * bx - ax * bz, z = ax * by - ay * bx; for (let j = 0; j < 3; j++) { const w = who[i + j]; sum[w] += x; sum[w + 1] += y; sum[w + 2] += z; } }
    for (let i = 0; i < k; i++) { const w = who[i], l = Math.hypot(sum[w], sum[w + 1], sum[w + 2]) || 1, o = (at + i) * 3; S[o] = sum[w] / l; S[o + 1] = sum[w + 1] / l; S[o + 2] = sum[w + 2] / l; C[o] = _c.r; C[o + 1] = _c.g; C[o + 2] = _c.b; M[(at + i) * 2] = m; M[(at + i) * 2 + 1] = sway ? sway(p[i * 3], p[i * 3 + 1], p[i * 3 + 2]) : 0; } at += k;
  });
  const g = new THREE.BufferGeometry(), put = (k, a, z) => g.setAttribute(k, new THREE.BufferAttribute(a, z)); put('position', P, 3); put('normal', N, 3); put('aN', S, 3); put('aC', C, 3); put('aM', M, 2); return g;
}
const torus = (R, r, y, a = 6, b = 28) => ({ geo: new THREE.TorusGeometry(R, r, a, b), matrix: xf(0, y, 0, PI / 2) });
/** A ribbon tied in a bow round the ring on top, with two long tails that hang in front of the shoulder. */
function bow(y, main, dark, { tail = .62, w = .1, spread = .2, out = .36 } = {}) {
  const parts = [{ geo: new THREE.SphereGeometry(.058, 9, 7), color: dark, m: CLOTH, matrix: xf(0, y, .06, 0, 0, 0, 1.15, .95, .8) }], drag = (x, yy) => Math.max(0, Math.min(1, (y - yy) / tail));
  for (const s of [-1, 1]) {
    parts.push({ geo: strip([[s * .03, y, .06], [s * .15, y + .1, .09], [s * .27, y + .075, .07], [s * .25, y - .035, .06], [s * .12, y - .035, .07], [s * .03, y, .06]], w * .85, [0, .35, 1], .018, 16), color: main, m: CLOTH });
    parts.push({ geo: strip([[s * .03, y - .01, .07], [s * .1, y - .13, .2], [s * (spread + .02), y - .32, out], [s * (spread + .07 + (s > 0 ? .03 : 0)), y - tail * (s > 0 ? 1 : .84), out + .06]], (u) => w * (.7 + u * .55), [1, .1, -.25 * s], .016, 14), color: s > 0 ? main : dark, m: CLOTH, sway: drag });
  }
  return parts;
}
/** A cord going up and out of the picture; the shader folds it away unless the bell is hung up. */
const cord = (y, color, r = .02) => ({ geo: new THREE.CylinderGeometry(r, r, 3, 7, 1, true), color, m: CORD, matrix: xf(0, y + 1.5, 0) });
const clapper = (y, color, dark, r = .1) => [{ geo: new THREE.CylinderGeometry(.022, .03, PIVOT - y, 7).translate(0, (PIVOT + y) / 2, 0), color: dark, m: CLAP }, { geo: new THREE.SphereGeometry(r, 14, 10), color, m: CLAP, matrix: xf(0, y, 0, 0, 0, 0, 1, 1.12, 1) }, { geo: new THREE.CylinderGeometry(r * .42, r * .3, r * .7, 8), color: dark, m: CLAP, matrix: xf(0, y - r * 1.2, 0) }];
/** The wall itself, inside first and outside last, so that near glass is laid over far glass. */
const wall = (pts, seg, thick, flat) => [{ geo: lathe(pts.map(([x, y]) => [Math.max(.001, x - thick), y]).reverse(), seg), color: 0xffffff, m: INNER, flat }, { geo: lathe(pts, seg), color: 0xffffff, m: WALL, flat }];
/** The engraved band stands a little proud of the wall. */
const band = (r0, y0, r1, y1, color) => ({ geo: lathe([[r0 - .03, y0 - .006], [r0, y0], [(r0 + r1) / 2 + .002, (y0 + y1) / 2], [r1, y1], [r1 - .03, y1 + .006]], 40), color, m: BAND });
const radius = (pts, y) => { for (let i = 1; i < pts.length; i++) if (pts[i][1] >= y) { const [a, b] = [pts[i - 1], pts[i]], k = (y - a[1]) / Math.max(1e-6, b[1] - a[1]); return a[0] + (b[0] - a[0]) * k; } return pts.at(-1)[0]; };
const ring = (R, r, y, color, m = METAL, b) => ({ ...torus(R, r, y, r > .03 ? 8 : 5, b), color, m });

const MAKE = {
  /** Stormglass: teal glass, brass, a lighthouse-red ribbon. The bell on the title and in the Ledger. */
  chime() {
    const P = smooth([[.63, .02], [.6, .07], [.535, .14], [.49, .22], [.465, .32], [.45, .44], [.432, .56], [.395, .68], [.33, .785], [.23, .86], [.1, .9]], 18), br = 0xe0a63c, dk = 0x9a6420, wood = 0x5a3426, [In, Out] = wall(P, 36, .035);
    return [In, ...clapper(-.1, br, dk), ring(.625, .045, .025, br), ring(.655, .016, .075, dk), band(radius(P, .16) + .022, .16, radius(P, .31) + .022, .31, br), ring(radius(P, .15) + .02, .018, .145, dk), ring(radius(P, .325) + .02, .018, .325, dk),
      { geo: lathe([[.29, .815], [.3, .835], [.27, .87], [.2, .925], [.135, .965], [.12, 1.02], [.001, 1.03]], 28), color: br, m: METAL }, ring(.285, .02, .83, dk), { geo: new THREE.TorusGeometry(.085, .03, 7, 16), color: br, m: METAL, matrix: xf(0, 1.07, 0, 0, PI / 2, 0) },
      { geo: new THREE.CapsuleGeometry(.05, .46, 4, 10).rotateZ(PI / 2), color: wood, m: ROUGH, matrix: xf(0, 1.15, 0, 0, 0, 0, 1, 1, .85) }, ...[-1, 1].flatMap((s) => [{ geo: new THREE.CylinderGeometry(.062, .062, .05, 10).rotateZ(PI / 2), color: br, m: METAL, matrix: xf(s * .19, 1.15, 0) }, { geo: new THREE.SphereGeometry(.045, 9, 7), color: br, m: METAL, matrix: xf(s * .315, 1.15, 0) }]),
      { geo: new THREE.TorusGeometry(.075, .022, 7, 16), color: br, m: METAL, matrix: xf(0, 1.255, 0) }, ...bow(1.33, 0xd8483a, 0xa02c26), cord(1.33, 0xc8402f), Out];
  },
  /** Oda's second-best work: tall, straight-shouldered, all polished brass, pierced with six pointed windows like a lantern. */
  brasschime() {
    const P = smooth([[.6, .02], [.575, .07], [.5, .14], [.455, .22], [.435, .33], [.43, .48], [.43, .64], [.425, .74], [.39, .83], [.29, .905], [.12, .94]], 18), br = 0xeeb040, dk = 0xa8681c, pale = 0xffd98a, [In, Out] = wall(P, 36, .04);
    return [In, ...clapper(-.1, pale, dk, .105), ring(.605, .055, .03, br), ring(.565, .02, .1, pale), band(radius(P, .16) + .024, .16, radius(P, .315) + .024, .315, br), ring(radius(P, .145) + .02, .018, .145, dk), ring(radius(P, .33) + .02, .02, .333, pale), ring(.44, .02, .755, dk), ring(.425, .028, .8, br),
      { geo: lathe([[.2, .925], [.21, .945], [.15, .98], [.1, 1.0], [.1, 1.05], [.001, 1.06]], 24), color: br, m: METAL }, ...[0, 1, 2, 3].map((i) => ({ geo: new THREE.TorusGeometry(.1, .026, 6, 12, PI), color: i % 2 ? br : dk, m: METAL, matrix: xf(Math.cos(i * PI / 4) * .0, 1.03, 0, 0, i * PI / 4, 0) })),
      { geo: new THREE.TorusGeometry(.2, .036, 8, 20, PI), color: br, m: METAL, matrix: xf(0, 1.1, 0) }, { geo: new THREE.CapsuleGeometry(.036, .36, 3, 9).rotateZ(PI / 2), color: dk, m: METAL, matrix: xf(0, 1.11, 0) }, ...[-1, 1].map((s) => ({ geo: new THREE.SphereGeometry(.05, 9, 7), color: pale, m: METAL, matrix: xf(s * .21, 1.11, 0) })), ...bow(1.33, 0x2f5a86, 0x1d3a5c, { tail: .7, w: .1, spread: .26, out: .4 }), cord(1.33, 0x2a5078), Out];
  },
  /** From a bell that went down with its ship: broad, sea-green bronze, round ports, barnacles, a tarred rope through a shackle. */
  deepchime() {
    const P = smooth([[.69, .02], [.655, .075], [.6, .14], [.565, .22], [.55, .33], [.54, .45], [.505, .57], [.43, .68], [.31, .77], [.2, .815], [.08, .84]], 18), bz = 0x2f5f54, dk = 0x1a3833, pale = 0x5f9a86, iron = 0x4a5660, rope = 0x8a6b46, [In, Out] = wall(P, 36, .05), out = [In, ...clapper(-.1, 0x6f8c86, dk, .115), ring(.695, .062, .03, bz, METAL, 34), ring(.665, .02, .1, pale), band(radius(P, .16) + .026, .16, radius(P, .315) + .026, .315, bz), ring(radius(P, .145) + .02, .02, .145, dk), ring(radius(P, .33) + .02, .02, .333, pale), ring(radius(P, .66) + .012, .024, .665, dk),
      { geo: lathe([[.2, .81], [.215, .835], [.16, .875], [.11, .9], [.11, .97], [.001, .98]], 22), color: bz, m: METAL }, { geo: new THREE.TorusGeometry(.13, .04, 7, 18), color: iron, m: METAL, matrix: xf(0, 1.05, 0) }, { geo: new THREE.CylinderGeometry(.034, .034, .4, 8).rotateZ(PI / 2), color: iron, m: METAL, matrix: xf(0, .985, 0) }, ...[-1, 1].map((s) => ({ geo: new THREE.SphereGeometry(.05, 8, 6), color: iron, m: METAL, matrix: xf(s * .2, .985, 0) }))];
    // rope: three turns through the shackle, a knot, two frayed ends
    for (let i = 0; i < 3; i++) out.push({ geo: new THREE.TorusGeometry(.075, .03, 6, 12), color: i % 2 ? 0x6f5436 : rope, m: ROUGH, matrix: xf((i - 1) * .055, 1.17, 0, 0, PI / 2 + (i - 1) * .14, 0) }); out.push({ geo: new THREE.SphereGeometry(.085, 9, 7), color: rope, m: ROUGH, matrix: xf(0, 1.27, .01, 0, 0, .3, 1.15, .9, 1) });
    for (const s of [-1, 1]) out.push({ geo: new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[s * .03, 1.26, .05], [s * .14, 1.16, .2], [s * .27, .96, .36], [s * .33, s > 0 ? .7 : .8, .47]].map((p) => new V3(...p))), 12, .026, 6), color: s > 0 ? rope : 0x6f5436, m: CLOTH, sway: (x, y) => Math.max(0, Math.min(1, (1.26 - y) / .6)) });
    // barnacles sit in two crusts, low on the left and high on the right
    const spot = (a, y, s) => { const r = radius(P, y) + .008, n = new V3(Math.sin(a), .12, Math.cos(a)).normalize(), m = new THREE.Matrix4().compose(new V3(Math.sin(a) * r, y, Math.cos(a) * r), new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), n), new V3(s, s, s)); out.push({ geo: new THREE.CylinderGeometry(.028, .058, .055, 7, 1, true).translate(0, .02, 0), color: 0xd9dfcc, m: ROUGH, matrix: m, flat: true }, { geo: new THREE.CircleGeometry(.03, 7).rotateX(-PI / 2).translate(0, .034, 0), color: 0x2a3a3c, m: ROUGH, matrix: m }); };
    for (const [a, y, s] of [[-.62, .4, 1.15], [-.78, .45, .85], [-.5, .46, .7], [-.74, .355, .7], [-.92, .39, 1], [.98, .6, 1], [.84, .56, .75], [1.12, .545, .8], [.2, .74, .8], [.34, .71, .6], [2.6, .5, 1.2], [2.9, .42, .9], [-2.4, .6, 1]]) spot(a, y, s);
    out.push(cord(1.27, 0x7a5e3c, .03), Out); return out;
  },
  /** From a very good address: polished every morning, with a button to press. */
  doorbell() {
    const all = MAKE.brasschime(), red = new Set([0x2f5a86, 0x1d3a5c, 0x2a5078]), at = (z, r, d, color, m = METAL) => ({ geo: new THREE.CylinderGeometry(r * .92, r, d, 22).rotateX(PI / 2), color, m, matrix: xf(0, .5, z) });
    for (const p of all) if (red.has(p.color)) p.color = 0xc8342e; return [...all.slice(0, -1), at(.45, .15, .05, 0xeeb040), at(.475, .115, .04, 0xa8681c), { geo: new THREE.SphereGeometry(.085, 16, 10).scale(1, 1, .6), color: 0xfdf6e4, m: ROUGH, matrix: xf(0, .5, .495) }, all.at(-1)];
  },
  /** Desert glass from the Vitrine, blown and then ground flat: nine long faces, a lip of points, pale gold, a coral cord. */
  noonchime() {
    const P = [[.585, .035], [.6, .07], [.5, .16], [.445, .3], [.43, .48], [.4, .64], [.33, .78], [.21, .885], [.1, .94]], gold = 0xf0c75a, dk = 0xb07a2a, seg = 9, [In, Out] = wall(P, seg, .035, true), out = [In, ...clapper(-.1, gold, dk, .095)];
    for (let i = 0; i < seg; i++) { const a = (i / seg) * TAU, x = Math.sin(a) * .592, z = Math.cos(a) * .592; out.push({ geo: new THREE.OctahedronGeometry(.075).scale(.8, 1.35, .55), color: i % 3 ? gold : 0xfff0b8, m: METAL, matrix: xf(x, .03, z, 0, a, 0), flat: true }); }
    out.push({ geo: lathe([[.555, .02], [.6, .03], [.612, .06], [.6, .09], [.555, .1], [.555, .02]], seg), color: gold, m: METAL, flat: true }, band(.505, .165, .468, .295, gold), { geo: lathe([[.215, .865], [.235, .885], [.2, .92], [.12, .965], [.1, 1.02], [.001, 1.04]], seg), color: gold, m: METAL, flat: true },
      { geo: new THREE.OctahedronGeometry(.085).scale(1, 1.25, 1), color: 0xfff0b8, m: METAL, matrix: xf(0, 1.11, 0), flat: true }, { geo: new THREE.TorusGeometry(.17, .026, 6, 12), color: gold, m: METAL, matrix: xf(0, 1.13, 0, 0, 0, PI / 12), flat: true });
    for (let i = 0; i < 6; i++) { const a = (i / 5) * PI * .9 + PI * .05; if (i < 6) out.push({ geo: new THREE.ConeGeometry(.026, i % 2 ? .1 : .15, 4), color: gold, m: METAL, matrix: xf(Math.cos(a) * (i % 2 ? .235 : .255), 1.13 + Math.sin(a) * (i % 2 ? .235 : .255), 0, 0, 0, a - PI / 2), flat: true }); }
    out.push(...bow(1.4, 0xe8674e, 0xb23c3a, { tail: .8, w: .075, spread: .24, out: .4 }), cord(1.4, 0xd85a46, .017), Out); return out;
  },
};

// ---------------------------------------------------------------- paint
const VERT = `attribute vec3 aC, aN; attribute vec2 aM; uniform float uT, uSwing, uSway, uCord, uGone; varying vec3 vC, vN, vE, vO, vD; varying float vM;
/** What bursts: everything below the shoulder. The crown, the yoke, the ribbon and the clapper stay in one piece. */
bool lost(){ return aM.x > 1.5 && aM.x < 4.5 || position.y < .81 && aM.x < 5.5 && aM.x > .5; }
void place(inout vec3 p, inout vec3 n){
  if (aM.x > 5.5 && aM.x < 6.5) { float c = cos(uSwing), s = sin(uSwing); mat2 r = mat2(c, s, -s, c); p.xy = r * (p.xy - vec2(0., ${PIVOT.toFixed(2)})) + vec2(0., ${PIVOT.toFixed(2)}); n.xy = r * n.xy; }
  else if (aM.y > 0.) { float w = aM.y * aM.y; p.x += w * (sin(uT * 2.3 + p.y * 5.) * .035 + uSway); p.z += w * (cos(uT * 1.9 + p.y * 4. + p.x * 3.) * .04 + abs(uSway) * .4); }
  if (aM.x > 6.5 && uCord < .5 || uGone > .5 && lost()) p = vec3(0., 1.1, 0.);
}`;
const V_BELL = VERT + `
void main(){ vec3 p = position, n = normal; place(p, n); vC = aC; vM = aM.x; vO = p; vec4 w = modelMatrix * vec4(p, 1.); vec3 e = cameraPosition - w.xyz; vD = e * mat3(modelMatrix); vN = normalize(mat3(viewMatrix) * mat3(modelMatrix) * n); vec4 mv = viewMatrix * w; vE = -mv.xyz; gl_Position = projectionMatrix * mv; }`;
const V_INK = VERT + `uniform float uW;
void main(){ vec3 p = position, n = aN; place(p, n); vC = aC; vM = aM.x; vO = p; vN = n; vE = vD = vec3(0.); gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(p, 1.); vec4 q = projectionMatrix * vec4(mat3(viewMatrix) * mat3(modelMatrix) * n, 0.); gl_Position.xy += normalize(q.xy + 1e-5) * vec2(projectionMatrix[0][0] / projectionMatrix[1][1], 1.) * uW * 2. * clamp(gl_Position.w, 0., 26.);
  if (aM.x > 2.5 && aM.x < 3.5 || uGone > .5 && lost()) gl_Position = vec4(2., 2., 2., 1.); }`;
const F_INK = `precision highp float; uniform vec3 uInk; varying vec3 vO; void main(){ gl_FragColor = vec4(uInk, 1.);
#include <colorspace_fragment>
}`;
const F_BELL = `precision highp float; uniform sampler2D uNoise, uMap; uniform float uT, uKind, uWake, uLit, uCrack, uGlow, uDim, uSoul; uniform vec3 uC1, uC2, uC3; varying vec3 vC, vN, vE, vO, vD; varying float vM;
#define TAU 6.2831853
vec4 nz(vec2 p){ return textureLod(uNoise, p, 0.); } float h1(float n){ return fract(sin(n * 127.1) * 43758.5453); }
float st(float e, float x){ float w = fwidth(x) * .75 + 1e-5; return smoothstep(e - w, e + w, x); } float line(float d, float w){ return 1. - st(w, abs(d)); }
/** Polished metal: ground below, a dark horizon, sky above, one hot gleam. */
vec3 metal(vec3 c, vec3 n, vec3 v, float gloss){ vec3 r = reflect(-v, n); float t = r.y * .86 + r.x * .34; vec3 dk = c * c * .3 + c * .07, lt = mix(c * 1.35, vec3(1., .96, .82), gloss); vec3 o = mix(dk * 1.5, c * .62, st(-.42, t)); o = mix(o, dk, st(-.12, t)); o = mix(o, c, st(.1, t)); o = mix(o, lt, st(.5, t)); o = mix(o, vec3(1.), st(.88, t) * (gloss + .2)); return o; }
/** Weather inside the glass, seen along d from a point on the wall. */
vec3 storm(vec3 o, vec3 d, out float lit){
  float den = 0.; for (int i = 0; i < 3; i++) { float f = float(i); vec3 q = o + d * (.14 + .22 * f); float a = atan(q.x, q.z) / TAU, r = length(q.xz); den += nz(vec2(a * 2. + r * (1.3 - f * .2) - uT * (.045 + .1 * uWake) * (1. - f * .22), q.y * .85 - r * .5 + f * .31 - uT * .03)).r * (.46 - f * .12); }
  float core = 1. - smoothstep(.0, .62, length(vec2(length(o.xz + d.xz * dot(-o.xz, d.xz)), (o.y - .42) * .8))); float k = uWake * (.1 + .3 * core) + uGlow * .2 + (vO.y - .45) * -.16; float e = den + k - uSoul * .16; vec3 c = mix(uC3 * .3, uC3 * 1.05, st(.42, e)); c = mix(c, mix(uC3, uC1, .55), st(.62, e)); c = mix(c, uC1, st(.82, e)); c = mix(c, mix(uC1, uC2, .65), st(1.0, e)); c = mix(c, uC1, uSoul * (.26 * st(.24, core) + .26 * st(.58, core)));
  // small lightning: two crooked threads that jump nine times a second, more of them the more it is awake
  vec3 q = o + d * .34; float a = atan(q.x, q.z) / TAU, fr = floor(uT * 9.); lit = 0.; for (int i = 0; i < 2; i++) { float f = float(i), s = fr * 1.37 + f * 5.1, on = step(h1(s), uWake * .85 + uGlow * .5); float w = (h1(s + 2.) - .5) * .42 + (nz(vec2(q.y * .42 + s * .31, .13 + f * .4)).r - .5) * .3 + (nz(vec2(q.y * 1.7 + s, .7)).a - .5) * .07; float g = abs(a - w) * TAU * max(.12, length(q.xz)), ends = st(h1(s + 4.) * .3 + .1, q.y) ; lit = max(lit, (1. - st(.011, g)) * on * ends); c = mix(c, uC1, (1. - st(.034, g)) * on * ends * .8); }
  return mix(c, uC2, lit); }
void main(){
  vec3 n = normalize(vN), v = normalize(vE); float an = atan(vO.x, vO.z) / TAU, rim = 1. - abs(dot(n, v)); vec3 col = vC; float a = 1., self = 0., shine = uKind > 1.5 && uKind < 2.5 ? .07 : .46;
  if (vM < .5 || vM > 4.5 && vM < 5.5 || vM > 6.5) { float l = dot(n, normalize(vec3(-.42, .8, .5))) * .5 + .5; col = mix(vC * vec3(.42, .44, .58), vC * .82, st(.42, l)); col = mix(col, vC * 1.08 + .03, st(.7, l)); if (vM > 6.5) col = mix(col, vC * .5, line(fract(vO.y * 9. + an * 2.) - .5, .12)); }
  else if (vM > 5.5) { col = metal(vC, n, v, shine); col += uC1 * uWake * .1; }
  else if (vM < 1.5) { col = metal(vC, n, v, shine); if (uKind > 1.5 && uKind < 2.5) { float p = nz(vec2(an * 2., vO.y * 1.3)).r; col = mix(col, vec3(.30, .62, .52) * (.45 + .6 * st(0., n.y)), st(.72, p) * .7); } col += uC1 * (uWake * .12 + uGlow * .3) * st(0., -n.y); }
  else if (vM > 3.5) { // the engraved band
    col = metal(vC, n, v, shine); float c12 = an * 12. + .5, i = floor(c12); vec2 q = vec2(fract(c12) - .5, (vO.y - .2375) / .15); float mid = i / 12.; vec4 g = vec4(0.), g2 = vec4(0.); float cell = 14. + mod(i * 5. + 24., 4.); vec2 o = vec2(mod(cell, 8.), floor(cell / 8.)), s = vec2(q.x * .92, q.y * .8);
    if (abs(s.x) < .5 && abs(s.y) < .5) { g = textureLod(uMap, (o + vec2(s.x + .5, .5 - s.y)) / vec2(8., 4.), 0.); vec2 t = clamp(s + vec2(.05, -.05), -.5, .5); g2 = textureLod(uMap, (o + vec2(t.x + .5, .5 - t.y)) / vec2(8., 4.), 0.); }
    col = mix(col, mix(vC, vec3(1.), .55), g2.r * .8); col = mix(col, vC * vC * .16, g.r); float on = smoothstep(mid - .015, mid + .03, -.34 + .7 * uLit) * step(.004, uLit); float halo = (1. - smoothstep(.0, .62, length(q * vec2(.9, .9)))) * on; col = mix(col, uC3 * .5 + uC1 * .05, st(.10, halo) * .92 * on); col = mix(col, uC1 * .75, st(.30, halo) * .35 * on); col = mix(col, uC1, st(.16, g.r) * on); col = mix(col, uC2, st(.52, g.r) * on); self = max(g.r * on, halo * .6); }
  else { // the wall
    vec3 d = -normalize(vD), no = normalize(vec3(vO.x, .12, vO.z)); bool far = vM > 2.5; float lit = 0., open = 1., edge = 1.; if (far) { no = -no; }
    vec3 gl = storm(vO, normalize(d - no * .3), lit); float R = max(.1, length(vO.xz));
    if (uKind > .5 && uKind < 1.5) { float x = (fract(an * 6. + .5) - .5) / 6. * TAU * .43, y = vO.y, hw = .165 * (y < .56 ? 1. : sqrt(max(0., 1. - pow((y - .56) / .17, 1.5)))); edge = max(abs(x) - hw, .4 - y); edge = y > .73 ? 1. : edge; }
    else if (uKind > 1.5 && uKind < 2.5) { float x = (fract(an * 7. + .5) - .5) / 7. * TAU * .54; edge = length(vec2(x, vO.y - .5)) - .122; }
    if (uKind > .5 && uKind < 2.5) open = 1. - st(0., edge);
    if (uKind > 2.5) { float f = floor((atan(vO.x, vO.z) / TAU) * 9. + 9.), t = h1(f * 1.7 + 3.); gl = mix(gl, mix(uC3, uC1, .3 + .7 * t), .30 + .25 * t); float sun = st(.93, sin(uT * .8 + f * 2.4)); gl = mix(gl, uC2, sun * .6); float fx = fract((atan(vO.x, vO.z) / TAU) * 9. + 9.); gl = mix(gl, uC2, max(1. - st(.045, fx), st(.955, fx)) * .85); gl = mix(gl, uC2, line(fract(fx * .5 + vO.y * .9 + t) - .5, .05) * .55); }
    col = gl; a = far ? .92 : .46 + .3 * lit;
    if (!far) { // the skin of the glass: a bright edge, a long gleam on the left, a small one on the right
      a = max(a, st(.62, rim) * .95); col = mix(col, uC1 * .9, st(.58, rim)); col = mix(col, uC2, st(.8, rim) * .9); float up = st(.34, vO.y) * (1. - st(.84, vO.y)); float hl = max(line(n.x + .56 - n.y * .12, .085) * up, line(n.x + .3 - n.y * .12, .02) * st(.42, vO.y) * (1. - st(.72, vO.y))); hl = max(hl, line(n.x - .74, .035) * st(.4, vO.y) * (1. - st(.66, vO.y)) * .7); if (uKind > 2.5) hl = 0.; col = mix(col, uC2, hl); a = max(a, hl); a = mix(a, .16, uSoul * (1. - st(.5, rim)) * (1. - hl) * .8); }
    if (open < .999) { vec3 br = uKind < 1.5 ? vec3(.86, .43, .055) : vec3(.030, .105, .085); vec3 m = metal(br, far ? -n : n, v, shine); if (uKind > 1.5) { float p = nz(vec2(an * 3., vO.y * 1.6)).r; m = mix(m, vec3(.13, .36, .28) * (.55 + .5 * st(.1, n.y + n.x * -.4)), st(.64, p) * .8); m = mix(m, vec3(.24, .52, .42), st(.86, p) * .7); }
      else { float y = (vO.y - .37) / .1; float wv = .5 + .34 * abs(sin(an * TAU * 6.)); m = mix(m, br * br * .35, line(vO.y - .845 - .012 * sin(an * TAU * 12.), .006)); m = mix(m, br * br * .35, line(edge - .035, .006)); }
      if (far) m = m * .3 + uC1 * (uWake * .34 + uGlow * .3) * (.4 + .6 * st(.5, nz(vec2(an * 2. - uT * .1, vO.y - uT * .06)).r)); float lipd = 1. - st(.018, abs(edge - .012)); m = mix(m, far ? br * .3 : mix(br, vec3(1., .95, .75), uKind < 1.5 ? .55 : .3), lipd); m += uC1 * (uWake * .5 + uGlow * .4) * (1. - smoothstep(0., .07, edge)); if (!far) m = mix(m, vec3(1., .97, .86), line(n.x + .62, .03) * .5); col = mix(m, col, open); a = mix(1., a, open); }
    if (!far && uCrack > .001) { vec2 q = vec2(an * 2., vO.y * .8 + .13); q += (nz(q * .7).rg - .5) * .07; float c = nz(q).g, gone = nz(vec2(an * 1. + .2, vO.y * .5)).r * .55 + abs(vO.y - .45) * .8; float w = .085 * uCrack * st(gone - .12, uCrack * .9); float ln = (1. - st(max(w, .0001), c)) * step(.0002, w); col = mix(col, uC3 * .25, (1. - st(max(w * 2.1, .0001), c)) * step(.0002, w)); col = mix(col, mix(uC1, vec3(1.), .8), ln); a = max(a, ln); self = max(self, ln); }
    col += uC1 * uGlow * (far ? .5 : .22); self = max(self, max(lit, .55 * open)); }
  col *= mix(uDim, 1., clamp(self + uGlow * .4, 0., 1.)); gl_FragColor = vec4(max(col, 0.), 1.);
  #include <colorspace_fragment>
  gl_FragColor = vec4(gl_FragColor.rgb * a, a); }`;

const share = () => ({ uT: { value: 0 }, uSwing: { value: 0 }, uSway: { value: 0 }, uCord: { value: 0 }, uGone: { value: 0 } });
export function buildBell(kind) {
  const B = BELLS[kind], g = weld(MAKE[kind]()), s = share(), u = { ...s, uNoise: { value: null }, uMap: { value: null }, uKind: { value: B.n }, uWake: { value: 0 }, uLit: { value: 0 }, uCrack: { value: 0 }, uGlow: { value: 0 }, uDim: { value: 1 }, uSoul: { value: 0 }, uC1: { value: new THREE.Color(B.c[0]) }, uC2: { value: new THREE.Color(B.c[1]) }, uC3: { value: new THREE.Color(B.c[2]) } };
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ vertexShader: V_BELL, fragmentShader: F_BELL, uniforms: u, transparent: true, depthWrite: true, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor }));
  const ink = new THREE.Mesh(g, new THREE.ShaderMaterial({ vertexShader: V_INK, fragmentShader: F_INK, side: THREE.BackSide, uniforms: { ...s, uW: { value: 3.2 / 720 }, uInk: { value: new THREE.Color([0x08222e, 0x2a1408, 0x04141f, 0x1c2a10][B.n]) } } }));
  ink.userData.isOutline = true; ink.frustumCulled = m.frustumCulled = false; m.renderOrder = 21; m.add(ink); m.userData.bell = kind; return m;
}
for (const k of Object.keys(BELLS)) SOLIDS['bell_' + k] = () => buildBell(k);
