// The bottom of the sea: a helmet of storm glass, and how a body moves in water.
//   rig.setHelm(on)      the helmet on (built the first time) or off. With it on, jump and fall turn into `drift` by themselves
//   rig.rise             how fast you go up (m/s, down is negative), every frame: `drift` stretches out on the way up and gets its feet ready on the way down
//   rig.paddle           0..1, 1 the moment you kick: one stroke with everything you have
//   clip 'surf'          lying in a current, as you lie on a sledge
//   rig.setDeep(on)      in the water: slower, longer, springier steps, arms a little afloat, hair and cloth that rise and trail (chains: `float` how far up, `rise` which way round). By itself with the helmet; rig.deepK 0..1
import * as THREE from 'three';
import { wave } from '../creatures/rig.js';
import { V, sm, lerp } from './kit.js';
import { toon, outline, mergeColored, xf } from '../core/toon.js';
import { rich } from '../core/rich.js';

const S = Math.sin, C = Math.cos, clamp = (x, a, b) => Math.min(b, Math.max(a, x)), LR = ['L', 'R'], SIDE = { L: 1, R: -1 };
const COPPER = 0xc4703a, DARK = 0x7d4426, BRASS = 0xe0ac44, OLD = 0xa06a26, SEAL = 0x2c2a36, LEATHER = 0x6e4228;
/** Glass, the way it is drawn: nothing in the middle, light round the edge, and the window of the sky bent over its brow. */
export const glass = () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, uniforms: { t: { value: 0 } },
  vertexShader: 'varying vec3 vN, vE; void main(){ vec4 q = vec4(position, 1.); vec3 n = normal;\n#ifdef USE_INSTANCING\n q = instanceMatrix * q; n = mat3(instanceMatrix) * n;\n#endif\n vec4 e = modelViewMatrix * q; vN = normalize(normalMatrix * n); vE = normalize(-e.xyz); gl_Position = projectionMatrix * e; }',
  fragmentShader: `varying vec3 vN, vE; void main(){ vec3 n = normalize(vN); float d = clamp(dot(n, normalize(vE)), 0., 1.), rim = pow(1. - d, 2.2);
    float a = atan(n.y, -n.x), r = length(n.xy), arc = smoothstep(.60, .635, r) * (1. - smoothstep(.835, .87, r)), pane = smoothstep(.42, .46, a) * (1. - smoothstep(1.52, 1.56, a)) * (1. - smoothstep(.022, .0, abs(a - .97)) ) ;
    float low = smoothstep(.72, .75, r) * (1. - smoothstep(.82, .85, r)) * smoothstep(-2.75, -2.6, a) * (1. - smoothstep(-2.1, -1.95, a));
    vec3 c = mix(vec3(.52, .86, .94), vec3(.93, 1., 1.), rim); float al = .05 + rim * .62; float hi = arc * pane; c = mix(c, vec3(1.), max(hi, low)); al = max(al, max(hi * .80, low * .5)); gl_FragColor = vec4(c, al); }` });
/** The helmet: storm glass in front, beaten copper behind, a lamp on top, and a collar of brass that is bolted down over your shoulders. The dome turns with the head, the collar stays with the chest, and a leather bellows between them hides that. */
export function layHelm(rig) {
  const hd = rig.d.hd, r = hd * 0.9, k = hd / 0.286, tilt = 0.2, fine = rig.quality !== 'low', high = rig.quality === 'high', N = high ? 36 : fine ? 26 : 18, g = new THREE.Group(), head = new THREE.Group(), chest = new THREE.Group(), /* parts with `dry` have no line of their own: rivets, cords, what lies flat on the shell or inside it */ made = (parts, ink = 1.7) => { const mat = toon(0xffffff, { vertexColors: true, steps: 4 }), m = new THREE.Mesh(mergeColored(parts), fine ? rich(mat, 'brass', { scale: 6 / k, bump: 0.4, gloss: 0.6 }) : mat); m.add(outline(new THREE.Mesh(mergeColored(parts.filter((p) => !p.dry))), ink)); return m; };
  head.position.set(0, hd * 0.47, 0.012 * k); rig.bones.head.add(head); rig.bones.chest.add(chest); chest.position.y = -rig.d.chestY; g.userData = { r, head, chest };
  // the shell: everything behind a ring that leans forward over the brow
  const T = new THREE.Matrix4().makeRotationX(Math.PI / 2 + tilt), edge = 1.62, R = r * 1.035, prof = []; const K = high ? 14 : fine ? 10 : 7; for (let i = 0; i <= K; i++) { const a = Math.PI - i / K * (Math.PI - edge); prof.push([Math.sin(a) * R, Math.cos(a) * R]); } prof[0][0] = 0; const inner = prof.filter((_, i) => high || i % 2 === K % 2 || !i).reverse().map(([x, y]) => [x * 0.955, y * 0.955]); inner[inner.length - 1][0] = 0;
  const lath = (pts, n = N) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(Math.max(0, x), y)), n), tor = (a, b, n = N, m = high ? 8 : fine ? 6 : 5) => new THREE.TorusGeometry(a, b, m, n).rotateX(Math.PI / 2), H = [], on = (geo, color, m, dry) => H.push({ geo, color, matrix: m ? T.clone().multiply(m) : T, dry }), ry = Math.cos(edge) * R, rr = Math.sin(edge) * R;
  on(lath(prof), COPPER); on(lath(inner), 0x4a2c24, null, true); on(tor(rr * 1.0, 0.017 * k), BRASS, xf(0, ry, 0)); on(tor(rr * 0.985, 0.008 * k, N, high ? 6 : 4), OLD, xf(0, ry + 0.018 * k, 0), true); on(tor(R * Math.sin(2.35), 0.009 * k, N, high ? 6 : 4), OLD, xf(0, R * Math.cos(2.35) * 1.0, 0), true);
  for (let i = 0; i < 14; i++) { const a = (i + 0.5) / 14 * Math.PI * 2; on(new THREE.SphereGeometry(0.0085 * k, high ? 6 : 5, high ? 5 : 3), 0xfff0bc, xf(S(a) * rr * 1.055, ry - 0.004 * k, C(a) * rr * 1.055), true); }
  // ribs over the top, and a small window at the back with a cross in it
  for (const a of [-0.62, 0, 0.62, Math.PI - 0.62, Math.PI, Math.PI + 0.62]) { const pts = []; for (let i = 0; i <= 9; i++) { const b = 2.42 - i / 9 * (2.42 - edge); pts.push(new THREE.Vector3(S(a) * S(b) * R * 1.012, C(b) * R * 1.012, C(a) * S(b) * R * 1.012)); } on(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), high ? 9 : 5, 0.0085 * k, high ? 5 : 4), DARK, null, true); }
  on(new THREE.CylinderGeometry(0.074 * k, 0.08 * k, 0.03 * k, 22), BRASS, xf(0, -R * 0.995, 0)); on(new THREE.CylinderGeometry(0.054 * k, 0.054 * k, 0.032 * k, 20), 0x7fe0e8, xf(0, -R * 0.999, 0), true); for (const q of [0, Math.PI / 2]) on(new THREE.BoxGeometry(0.115 * k, 0.012 * k, 0.012 * k), OLD, xf(0, -R - 0.016 * k, 0, 0, q), true);
  // the ears: a tap on one side, the air on the other
  for (const s of [1, -1]) { const m = (y, x = 0, z = 0) => xf(s * (R * 0.985 + y), x, 0.0 + z, 0, 0, -s * Math.PI / 2), add = (geo, color, mm) => H.push({ geo, color, matrix: mm }); add(new THREE.CylinderGeometry(0.052 * k, 0.062 * k, 0.03 * k, 18), BRASS, m(0.0, 0.0, -0.045 * k)); add(new THREE.CylinderGeometry(0.03 * k, 0.034 * k, 0.026 * k, 12), OLD, m(0.024 * k, 0, -0.045 * k)); add(new THREE.BoxGeometry(0.018 * k, 0.014 * k, 0.07 * k), 0xfff0bc, m(0.042 * k, 0, -0.045 * k)); }
  { const p = (x, y, z) => new THREE.Vector3(x * k, y * k, z * k), pts = [p(-0.10, -0.10, -0.205), p(-0.13, -0.15, -0.262), p(-0.10, -0.215, -0.268), p(-0.055, -0.262, -0.225), p(-0.03, -0.285, -0.17)], c = new THREE.CatmullRomCurve3(pts); H.push({ geo: new THREE.TubeGeometry(c, high ? 16 : 8, 0.021 * k, high ? 8 : 6), color: LEATHER }); for (let i = 1; i < 9; i++) { const q = c.getPointAt(i / 9), t = c.getTangentAt(i / 9), m = new THREE.Matrix4().compose(q, new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), t), V(1, 1, 1)); H.push({ dry: true, geo: new THREE.TorusGeometry(0.0225 * k, 0.0055 * k, high ? 5 : 3, high ? 12 : 8), color: i % 8 === 1 ? BRASS : 0x4c2c1c, matrix: m }); } }
  // the lamp: a drop of storm glass in a cage
  const top = r * 1.0; H.push({ geo: new THREE.CylinderGeometry(0.036 * k, 0.05 * k, 0.03 * k, 14), color: BRASS, matrix: xf(0, top + 0.012 * k, -0.035 * k, tilt * 0.8) }); for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2 + 0.78, p = (y, q) => new THREE.Vector3(S(a) * q * k, top + y * k, C(a) * q * k - 0.04 * k); H.push({ geo: new THREE.TubeGeometry(new THREE.CatmullRomCurve3([p(0.02, 0.033), p(0.052, 0.036), p(0.086, 0.01)]), high ? 5 : 3, 0.0045 * k, high ? 4 : 3), color: OLD, dry: true }); } H.push({ geo: new THREE.SphereGeometry(0.011 * k, 8, high ? 6 : 4), color: BRASS, matrix: xf(0, top + 0.092 * k, -0.04 * k) });
  // where the neck goes in
  const y0 = -r * 0.80, nr = r * 0.66; H.push({ geo: tor(nr, 0.021 * k), color: BRASS, matrix: xf(0, y0, 0) }, { geo: tor(nr * 1.02, 0.011 * k, N, high ? 6 : 4), color: OLD, matrix: xf(0, y0 + 0.026 * k, 0), dry: true });
  head.add(made(H)); const ball = new THREE.Mesh(new THREE.SphereGeometry(r, high ? 36 : 28, high ? 26 : 16), glass()); ball.renderOrder = 6; head.add(ball); const drop = new THREE.Mesh(new THREE.SphereGeometry(0.021 * k, 10, 8).scale(1, 1.35, 1), toon(0xbff8f0, { emissive: 0x6ff0e0, emissiveIntensity: 1 })); drop.position.set(0, top + 0.05 * k, -0.04 * k); head.add(drop);
  // the collar, in the bind pose of the chest
  const d = rig.d, cy = d.shY + 0.004, BACK = -0.022 * k, B = [], oval = (rows, n = high ? 40 : N) => { const q = lath(rows.map(([a, y]) => [a, y]), n), p = q.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), f = sm(cy + 0.05 * k, cy - 0.05 * k, y); p.setX(i, p.getX(i) * lerp(1, 1.13, f)); p.setZ(i, p.getZ(i) * lerp(1.04, p.getZ(i) < 0 ? 1.06 : 0.92, f) + lerp(0, BACK, f)); } q.computeVertexNormals(); return q; };
  B.push({ geo: oval([[0.205, -0.075], [0.219, -0.07], [0.222, -0.058], [0.212, -0.05], [0.211, -0.02], [0.203, 0.008], [0.186, 0.032], [0.166, 0.05], [0.158, 0.062], [0.150, 0.064]].map(([a, y]) => [a * k, cy + y * k])), color: COPPER }); { const rim = tor(0.217 * k, 0.012 * k, high ? 44 : N, high ? 7 : 5), p = rim.attributes.position; for (let i = 0; i < p.count; i++) { p.setX(i, p.getX(i) * 1.13); p.setZ(i, p.getZ(i) * (p.getZ(i) < 0 ? 1.06 : 0.92) + BACK); } B.push({ geo: rim, color: BRASS, matrix: xf(0, cy - 0.064 * k, 0) }); } B.push({ geo: tor(0.157 * k, 0.013 * k), color: BRASS, matrix: xf(0, cy + 0.06 * k, 0) });
  for (let i = 0; i < 8; i++) { const a = (i + 0.5) / 8 * Math.PI * 2, x = S(a) * 0.212 * k * 1.09, z = C(a) * 0.212 * k * (C(a) < 0 ? 1.04 : 0.93) + BACK * 0.7; B.push({ geo: new THREE.CylinderGeometry(0.0125 * k, 0.015 * k, 0.018 * k, 6), color: BRASS, matrix: xf(x, cy - 0.024 * k, z, C(a) * 0.55, 0, -S(a) * 0.55) }, { geo: new THREE.SphereGeometry(0.008 * k, high ? 6 : 5, high ? 5 : 3), color: 0xfff0bc, matrix: xf(x * 1.03, cy - 0.013 * k, z * 1.03), dry: true }); }
  B.push({ geo: new THREE.CylinderGeometry(0.034 * k, 0.034 * k, 0.012 * k, 18), color: BRASS, matrix: xf(0, cy - 0.036 * k, 0.176 * k, 1.12) }, { geo: new THREE.CylinderGeometry(0.02 * k, 0.02 * k, 0.014 * k, 5), color: 0x7fe0e8, dry: true, matrix: xf(0, cy - 0.035 * k, 0.179 * k, 1.12) });
  B.push({ geo: new THREE.SphereGeometry(0.148 * k, high ? 20 : 14, high ? 14 : 8).scale(1, 0.8, 1), color: SEAL, matrix: xf(0, cy + 0.062 * k, 0), dry: true }); chest.add(made(B));
  g.setOn = (v) => { head.visible = chest.visible = v; }; return g;
}

export function diving(k) {
  const { r, d, size, add, arm, leg, hand, breathe } = k; let up = 0, at = -9;
  r.clip('drift', (b, t, _k, w) => {
    const T = r.time; if (T - at > 0.4) up = 1; at = T; up += (clamp((r.rise || 0) / 4, -1, 1) - up) * (1 - Math.exp(-7 * clamp(r.wasDt, 1e-3, 0.05))); const rise = Math.max(0, up), sink = Math.max(0, -up), top = 1 - Math.min(1, Math.abs(up) * 1.6), f = wave(T, 0.42), g = wave(T, 0.36, 1), p = r.paddle || 0, pull = S(clamp(1 - p, 0, 1) * Math.PI) * (p > 0 ? 1 : 0), A = r.lead || 'L';
    breathe(b, T, w); add(b.hips, (0.1 * rise - 0.08 * sink) * w, 0.05 * f * w, 0.03 * g * w); add(b.spine, (-0.06 * rise + 0.06 * sink) * w); add(b.chest, (-0.05 + 0.02 * f) * w); add(b.neck, 0.03 * w); add(b.head, (-0.16 * rise + 0.2 * sink) * w, 0.06 * g * w, 0.04 * f * w);
    for (const q of LR) { const s = SIDE[q], lead = q === A ? 1 : 0, n = s > 0 ? f : g;      // legs trail on the way up, pedal slowly at the top, and feel for the ground on the way down
      leg(b, w, q, lead * (-0.95 * rise - 0.55 * top) + (1 - lead) * (0.34 * rise + 0.14 * top) - (0.35 + 0.2 * lead) * sink + 0.16 * n * (0.4 + top) - 0.5 * pull * (lead ? 0.4 : 1), lead * (1.25 * rise + 0.9 * top) + (1 - lead) * (0.35 * rise + 0.5 * top) + 0.55 * sink - 0.12 * n + 0.9 * pull, 0.55 * rise + 0.4 * top + 0.12 * sink, 0.07 + 0.05 * top + 0.22 * pull);
      // arms press down as you go up, spread out at the top, and float up over the shoulders as you sink
      arm(b, w, q, lerp(0.18, -0.35, top + sink) - 0.7 * pull + 0.08 * n, 0.35 + 0.5 * top + 0.95 * sink + 0.1 * n + 0.65 * pull, 0.28 + 0.2 * top + 0.12 * sink + 0.08 * (s > 0 ? g : f), -0.1, 0.25 * sink); hand(b, w, q, 0.12, 0.05, 0, 0.12 + 0.2 * sink * (0.5 + 0.5 * n)); }
  });
  r.clip('surf', (b, t, _k, w) => { // head first, arms spread low behind like wings, the legs one over the other
    const T = r.time, f = wave(T, 0.9), g = wave(T, 0.7, 1), q0 = sm(0, 0.35, t); add(b.body, 0, 0, 0.05 * g * w); b.hips.position.z -= 0.22 * size * q0 * w; b.hips.position.y += 0.06 * size * q0 * w;
    add(b.hips, (1.12 + 0.03 * f) * q0 * w); add(b.spine, -0.1 * w); add(b.chest, -0.14 * w); add(b.neck, -0.32 * q0 * w); add(b.head, -0.46 * q0 * w);
    leg(b, w, 'L', 0.12 + 0.07 * f, 0.14 + 0.08 * g, 0.85, 0.05); leg(b, w, 'R', 0.02 - 0.07 * f, 0.34 - 0.08 * g, 0.85, 0.05);
    for (const q of LR) { const n = q === 'L' ? f : g; arm(b, w, q, 0.42 + 0.05 * n, 0.95 + 0.07 * n, 0.22, 0, 0.2); hand(b, w, q, 0.1, 0.03, 0, 0.15 + 0.08 * n); }
  });
}

export function wading(k) {
  const { r, d, size, add } = k, T = () => r.time, base = { walk: r.durs.walk, run: r.durs.run }; r.deepK = 0;
  (r.early ||= []).push((_n, dt) => { r.deepK += ((r.deepOn ? 1 : 0) - r.deepK) * (1 - Math.exp(-3 * dt)); if (!r.deepOn && r.deepK < 0.004) r.deepK = 0; r.durs.walk = base.walk * (1 + 0.45 * r.deepK); r.durs.run = base.run * (1 + 0.24 * r.deepK); });
  const laid = (name, f) => { const was = r.anims[name]; r.clip(name, (b, t, c, w) => { was(b, t, c, w); if (r.deepK > 0) f(b, t, c, w * r.deepK); }, r.durs[name]); }, afloat = (b, w, out, still) => { for (const q of LR) { const s = SIDE[q], n = wave(T(), 0.21, s * 1.2); b['arm' + q].rotation.z += s * (out + 0.05 * n) * w; b['arm' + q].rotation.x *= 1 - still * w; b['fore' + q].rotation.x -= (0.18 + 0.05 * n) * w; } };
  // off both feet for a moment at every change of them, and down slowly on to the next
  laid('walk', (b, t, c, w) => { const up = Math.max(0, C((c * 2 - 0.08) * Math.PI * 2)) ** 1.5; b.body.position.y += 0.065 * size * up * w; afloat(b, w, 0.2 + 0.06 * up, 0.35); add(b.spine, 0.06 * w, 0, 0.02 * wave(T(), 0.17) * w); add(b.chest, 0.03 * w); add(b.head, -0.07 * w); });
  laid('run', (b, t, c, w) => { const up = Math.max(0, C((c * 2 - 0.73) * Math.PI * 2)); b.body.position.y += 0.06 * size * up * w; afloat(b, w, 0.26 + 0.1 * up, 0.3); add(b.hips, 0.05 * w); add(b.head, -0.05 * w); });
  for (const n of ['idle', 'talk']) laid(n, (b, t, c, w) => { const f = wave(T(), 0.13), g = wave(T(), 0.17, 1); add(b.spine, 0.015 * g * w, 0.02 * f * w, 0.025 * f * w); add(b.chest, 0.012 * f * w, 0, -0.012 * g * w); add(b.head, 0, 0.02 * g * w, -0.02 * f * w); for (const q of LR) { const s = SIDE[q]; b['arm' + q].rotation.z += s * (0.07 + 0.03 * wave(T(), 0.15, s)) * w; } });
}
