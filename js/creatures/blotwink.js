// Blotwink: a drop of ink that fell out of somebody's sentence and grew newt's feet. It writes on everything with the nib at the end of its tail, in a very good hand, and always leaves out the word that matters.
// Also home of what redactyl grew out of: the ink, the nib, the wet eye, the toes, the handwriting.
import { Kit, Rig, THREE, wave, bump, ramp01, clamp, lerp, puff, xf, ball, tube, sheet, disc2, strip2, frame, decal, fade } from './drumlin.js';
import { boltGeometry } from './sulkie.js';
import { pace, recentre } from './gait.js';

export const I = { ink: 0x22235c, ink2: 0x100f2e, ink3: 0x3b479c, ink4: 0x6482d8, sea: 0x2f9db4, foam: 0x9ff2ea, paper: 0xf6eed8, paper2: 0xd8c8ae, paper3: 0xb3a0a8, line: 0x11122e, gold: 0xe6ab3e, gold2: 0x9a6424, gold3: 0xffe294, steel: 0xdfe8f2, iris: 0x2fc4c8, iris2: 0xc4fff0, iris0: 0x3b2a86, stamp: 0xc23f52 };
export const LR = ['L', 'R'], sg = (s) => (s === 'L' ? 1 : -1), TAU = Math.PI * 2;
/** Ink with light on it: black-blue below, a blue sheen up, a green edge where it is thinnest. */
export const inky = fade(0, I.ink2, 0.45, I.ink, 0.8, I.ink3, 1, I.ink4), thin = fade(0, I.ink, 0.5, I.ink3, 0.85, I.sea, 1, I.foam), gilt = fade(0, I.gold2, 0.3, I.gold, 0.55, 0xf4c55e, 0.68, I.gold3, 0.8, 0xf0ba50, 1, I.gold);
export const peer = (t, rate, seed) => { const g = t * rate + seed, i = Math.floor(g), h = (q) => { const f = Math.sin(q * 91.7 + seed * 7) * 4375.85; return (f - Math.floor(f)) * 2 - 1; }; return lerp(h(i - 1), h(i), ramp01(g - i, 0, 0.14)); };
/** A pen nib in its own space: the point at the end of +y, the round side facing +z. Returns the plate, for things to be laid on. */
export function nib(K, bone, at, L, W, { nu = 9, hole = true, slit = 0.36, bow = 0.32, layer = 'flat' } = {}) {
  const w = (u) => (u < 0.42 ? lerp(0.62, 1, Math.sin((u / 0.42) * 1.5708)) : Math.max(0.015, 1 - ((u - 0.42) / 0.58) ** 0.86 * 0.985)), g = sheet((u, v) => { const q = (v - 0.5) * 2, x = q * W * w(u); return [x, u * L, W * bow * (1 - q * q) * (0.35 + 0.65 * w(u)) - 0.12 * L * u * u]; }, nu, 4, W * 0.14);
  K.put(bone, g, null, { at, soft: (x, y, z, u, v) => { const e = Math.abs(v - 0.5) * 2; return e < 0.6 && u > 0.1 && u < 0.62 ? steely(0.5 + (x / W) * 0.8) : gilt(clamp(0.5 + (x / W) * 0.55 + 0.12 * Math.sin(u * 7))); } });
  const F = frame(0, 0); K.put(bone, decal(g, F, strip2([[0, L * slit], [0, L * (slit + 0.32)], [0, L * 0.985]], [W * 0.1, W * 0.075, W * 0.03], 5), { lift: W * 0.05 }), I.line, { at, layer }); if (hole) K.put(bone, decal(g, F, disc2(W * 0.17, W * 0.17, { cy: L * 0.36, seg: 10, rows: 1 }), { lift: W * 0.06 }), I.line, { at, layer }); return g;
}
const steely = fade(0, 0x9fb0c6, 0.5, I.steel, 0.7, 0xffffff, 1, 0xb9c6d8);
/** A line of handwriting: loops nobody can read. */
export const scrawl = (x0, x1, y, h, seed = 0) => { const n = Math.max(3, Math.round((x1 - x0) / h / 0.62)), P = []; for (let i = 0; i <= n; i++) P.push([lerp(x0, x1, i / n), y + h * (i % 2 ? 0.5 : -0.4) * (0.6 + 0.4 * Math.sin(i * 2.7 + seed)) + (i % 5 === 3 ? h * 0.5 : 0)]); return [P, n * 2]; };
/** A newt's hand: soft toes with a round pad at the end of each. */
export function toes(K, bone, p, r, len, list, aim = 0) { for (const [a, l] of list) { const c = Math.sin(a + aim), d = Math.cos(a + aim), e = [p[0] + c * len * l, r * 0.75, p[2] + d * len * l]; K.put(bone, tube([[p[0], p[1], p[2]], [p[0] + c * len * l * 0.5, r * 1.05, p[2] + d * len * l * 0.5], e], [r * 1.1, r * 0.75, r * 0.62], { seg: 2, sides: 4, cap: 0.2 }), I.ink); K.put(bone, ball(r * 1.25, r * 0.72, r * 1.25, 6, 3), I.sea, { at: xf(...e) }); } }
/** The crown a drop throws up when it lands, and never let fall again: a wall of ink that runs up into points, a bead on every point. at: where it stands, y up; r: how wide; h: how high; lean: how far it opens. */
export function coronet(K, bone, at, r, h, n, lean, bead, tone = thin, o = {}) {
  const T = (a, v) => { const c = Math.abs(Math.cos(a * n / 2)), up = (0.24 + 0.76 * c ** 3.2) * (1 - 0.34 * Math.cos(a) + 0.26 * Math.sin(a * 2 + 1) + 0.12 * Math.sin(a * 5)), R = r * (1 + lean * v * up * (0.5 + 0.5 * v) * (1 - 0.25 * Math.cos(a))); return [Math.sin(a) * R, h * v * up, Math.cos(a) * R, up]; };
  K.put(bone, sheet((u, v) => T(-u * TAU, v).slice(0, 3), n * 4, 2, r * 0.1), null, { at, ...o, soft: (x, y) => tone(clamp(y / h)) }); for (let i = 0; i < n; i++) { const p = T(-(i / n) * TAU, 1); K.put(bone, ball(bead * (0.8 + 0.4 * ((i * 3) % n) / n), undefined, undefined, 5, 4), null, { at: at.clone().multiply(xf(p[0] * 1.03, p[1] + bead * 0.55, p[2] * 1.03)), ...o, soft: (x, y) => tone(0.9) }); }
}
/** A newt's tail with a ragged fin along the top of it. */
export function inkTail(K, path, radii, chain, seg, fin, shade) {
  K.put(chain[0], tube(path, radii, { seg, sides: 9, cap: 0 }), null, { chain, soft: (x, y, z, u) => inky(clamp(shade(u))) }); const c = new THREE.CatmullRomCurve3(path.map((p) => new THREE.Vector3(...p)), false, 'centripetal'), m = chain.length;
  K.put(chain[0], sheet((u, v) => { const q = 0.16 + 0.74 * u, p = c.getPointAt(q), t = c.getTangentAt(q), r = lerp(radii[0] * 0.82, radii.at(-1), q), h = r * 0.8 + v * (fin * Math.sin(Math.PI * clamp(u * 0.96 + 0.04)) + fin * 0.08) * (1 + 0.32 * Math.sin(u * 24)); return [0, p.y - t.z * h, p.z + t.y * h]; }, seg, 1, fin * 0.08), null, { chain, skin: (x, y, z, u) => { const s = clamp((0.16 + 0.74 * u) * m - 0.5, 0, m - 1), j = Math.min(m - 2, s | 0), f = s - j; return f > 0.5 ? [[chain[j + 1], f], [chain[j], 1 - f]] : [[chain[j], 1 - f], [chain[j + 1], f]]; }, soft: (x, y, z, u, v) => thin(0.25 + 0.7 * v) });
}
/** Ink that stays in the air where the pen has been. */
export function trail(rig, tip, width, color = 0x7a6cf0) {
  const N = 26, g = boltGeometry(1, N), m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color, toneMapped: false, transparent: true })), P = Array.from({ length: N }, () => new THREE.Vector3()), v = new THREE.Vector3(), m4 = new THREE.Vector3(); m.frustumCulled = false; rig.root.add(m); let first = true, ink = 0; m.visible = false;
  return (on, dt) => { tip(v); if (first) { for (const p of P) p.copy(v); first = false; } ink += ((on ? 1 : 0) - ink) * Math.min(1, dt * (on ? 22 : 5)); if (ink < 0.02) { m.visible = false; for (const p of P) p.copy(v); return; } m.visible = true; if (on) { if (P[0].distanceTo(v) > width * 1.4) { for (let i = N - 1; i > 0; i--) P[i].copy(P[i - 1]); } P[0].copy(v); } for (let i = 1; i < N - 1; i++) P[i].lerp(m4.copy(P[i - 1]).add(P[i + 1]).multiplyScalar(0.5), 0.3); for (let i = 0; i < N; i++) g.put(0, i, P[i].x, P[i].y, P[i].z, width * ink * (1 - i / (N - 1)) ** 0.7); g.done(); };
}

export function build({ quality } = {}) {
  const rig = new Rig({ id: 'blotwink', height: 0.5, radius: 0.27, durs: { idle: 2.6, walk: 0.7, run: 0.38, attack: 0.9, energy: 1.4, hurt: 0.6, faint: 1.8, happy: 1.7, appear: 1.3, sleep: 3.8 } }), K = new Kit(rig, quality), n = (x) => K.n(x);
  K.joint('trunk', 'body', 0, 0.03, 0); K.joint('dome', 'trunk', 0, 0.16, 0.02); K.joint('crown', 'dome', 0, 0.3, -0.03); K.joint('tear', 'dome', 0.034, 0.186, 0.145);
  const TAIL = [[0, 0.12, -0.08], [0, 0.085, -0.22], [0, 0.12, -0.35], [0, 0.26, -0.42], [0, 0.4, -0.37], [0, 0.45, -0.27]]; TAIL.slice(0, 5).forEach((p, i) => K.joint('t' + i, i ? 't' + (i - 1) : 'trunk', ...p)); const chain = ['t0', 't1', 't2', 't3', 't4'];
  const FT = [['fL', 1, 0.075, 0.12, 0.09, 0.17], ['fR', -1, 0.075, 0.12, 0.09, 0.17], ['hL', 1, 0.085, -0.075, 0.075, 0.165], ['hR', -1, 0.085, -0.075, 0.075, 0.165]]; for (const [k, s, x, z, y, fx] of FT) { const fz = k[0] === 'f' ? 0.135 : -0.115; K.joint('u' + k, 'trunk', s * x, y, z * 0.75); K.joint('p' + k, 'body', s * fx, 0.014, fz); K.hose('u' + k, 'p' + k, 0.8); }

  // ---- the drop
  const inside = (x, y) => { const k = clamp((y - 0.055) / 0.05); return k > 0.98 ? [['dome', 1]] : k > 0.5 ? [['dome', k], ['trunk', 1 - k]] : [['trunk', 1 - k], ['dome', k]]; };
  const drop = ball(0.148, 0.156, 0.152, n(20), n(14), (v) => { const u = v.y / 0.156; if (u < 0) { const q = 1 + 0.16 * -u; v.x *= q; v.z *= q * 1.02; v.y *= 0.86; } else { v.x *= 1 - 0.16 * u * u; v.z *= 1 - 0.12 * u * u; v.y *= 1.04; } if (v.z < -0.05 && u < 0.3) v.z *= 1.12; }), DM = xf(0, 0.178, 0.0); K.put('trunk', drop, null, { at: DM, skin: (x, y, z) => inside(x, y + 0.178, z), soft: (x, y, z) => inky(clamp(0.42 + y * 3.4 + 0.12 * Math.sin(Math.atan2(x, z) * 3 + 1) * clamp(0.6 - y * 5))) });
  const on = { at: DM, ink: false, skin: (x, y, z) => inside(x, y + 0.178, z) }, gl = { ...on, layer: 'flat' };
  // blotting paper: somebody tried to clean it up, and it liked the paper
  const B = frame(0, -0.52); K.put('trunk', decal(drop, B, disc2(0.094, 0.042, { seg: 20, cy: -0.02, shape: (a) => 1 + 0.05 * Math.sin(a * 7) + 0.035 * Math.sin(a * 11 + 1) }), { lift: 0.004 }), null, { ...on, soft: (x, y) => leaf(clamp(0.9 + (y + 0.06) * 7)) });
  for (const [a, b, y, sd] of [[-0.066, 0.0, -0.007, 1], [0.016, 0.064, -0.007, 4], [-0.066, -0.026, -0.033, 2], [0.032, 0.066, -0.033, 6]]) { const [P, seg] = scrawl(a, b, y, 0.012, sd); K.put('trunk', decal(drop, B, strip2(P, 0.0042, seg), { lift: 0.0065 }), I.ink, gl); } K.put('trunk', decal(drop, B, strip2([[-0.017, -0.04], [0.024, -0.039]], 0.005, 2), { lift: 0.0065 }), I.stamp, gl); // the word that matters goes there
  for (const [M, p, w] of [[frame(0.75, 0.62), [[-0.035, -0.02], [-0.02, 0.02], [0.014, 0.036]], [0.004, 0.017, 0.004]], [frame(1.0, 0.2), [[-0.004, -0.016], [0.004, 0.012]], [0.006, 0.01]], [frame(-1.5, 0.45), [[-0.03, -0.024], [-0.012, 0.014], [0.02, 0.028]], [0.003, 0.012, 0.003]]]) K.put('dome', decal(drop, M, strip2(p, w, 6), { lift: 0.0035 }), 0xc9dcff, gl); // wet
  // the splash it made when it landed. It has never settled
  coronet(K, 'crown', xf(0, 0.29, -0.036, -0.24), 0.062, 0.086, 7, 1.15, 0.0125);
  for (const [x, y, z, r] of [[0.1, 0.435, -0.03, 0.0115], [-0.045, 0.462, -0.08, 0.0135], [-0.13, 0.41, -0.02, 0.0085]]) K.put('crown', ball(r, r * 1.15, r, 6, 4), null, { at: xf(x, y, z), soft: () => thin(0.92) });

  // ---- one wet eye, and a mouth that is about to say something
  K.eyes({ bone: 'dome', at: DM, target: drop, yaw: 0, pitch: 0.3, y: 0.027, rx: 0.064, ry: 0.068, sides: [1], iris: I.iris, iris2: I.iris2, iris0: I.iris0, pupil: 0x0d0e2a, pw: 0.4, ph: 0.46, iw: 0.76, ih: 0.8, look: 0, line: I.line, lash: I.line, flick: 0.1, gaze: 0.16, lift: 0.004, brow: { bare: true } });
  K.put('browL', decal(drop, frame(0, 0.3), strip2([[-0.045, 0.104], [0.0, 0.114], [0.045, 0.104]], [0.006, 0.014, 0.006], 6), { lift: 0.006 }), I.ink4, { at: DM, layer: 'flat' });
  K.mouth({ bone: 'dome', at: DM, target: drop, look: frame(0, -0.12), y: -0.021, w: 0.036, h: 0.024, calm: [[-0.03, 0.001], [-0.014, -0.006], [0, 0.0], [0.014, -0.006], [0.03, 0.001]], thick: 0.15, line: 0xbcd0ff, inside: 0x0c0d28, tongue: I.sea, lift: 0.005 });
  K.put('tear', ball(0.0125, 0.017, 0.007, 7, 6, (v) => { if (v.y > 0) { const q = 1 - (v.y / 0.017) * 0.8; v.x *= q; v.y *= 1.35; } }), 0xd6fbff, { at: xf(0.034, 0.18, 0.149), layer: 'flat' });

  // ---- tail, fin and pen
  inkTail(K, TAIL, [0.085, 0.058, 0.042, 0.033, 0.027, 0.021], chain, 13, 0.052, (u) => 0.62 - 0.35 * Math.sin(u * 3) + 0.2 * u);
  const PEN = xf(0, 0.452, -0.262, 2.05); K.put('t4', tube([[0, 0.437, -0.31], [0, 0.45, -0.268]], [0.026, 0.027], { seg: 2, sides: 9, cap: 0.4 }), null, { soft: (x, y, z) => gilt(0.5 + x * 16) }); nib(K, 't4', PEN, 0.125, 0.036); K.boneAt('nib', 't4', PEN.clone().multiply(xf(0, 0.125, -0.012)));

  // ---- newt's feet
  for (const [k, s, x, z, y, fx] of FT) { const fz = k[0] === 'f' ? 0.135 : -0.115, p = [s * fx, 0.02, fz]; K.put('u' + k, tube([[s * x * 0.7, y, z * 0.7], [s * (x + fx) * 0.54, y * 0.86, (z + fz) * 0.5], [s * fx, 0.022, fz]], [0.036, 0.027, 0.019], { seg: 4, sides: 6, cap: 0.3 }), null, { chain: ['u' + k, 'p' + k], soft: (a, b, c, u) => inky(0.55 - 0.3 * u) }); toes(K, 'p' + k, p, 0.0125, 0.052, [[-0.85, 0.85], [0, 1.05], [0.85, 0.85]], s * (k[0] === 'f' ? 0.35 : 1.25)); }
  // what comes off it when it is cross
  const NB = 5; for (let i = 0; i < NB; i++) { K.joint('b' + i, 'body', 0, 0.2, 0); K.put('b' + i, ball(0.028, 0.028, 0.028, 7, 5), null, { at: xf(0, 0.2, 0), soft: (x, y) => inky(0.5 + y * 14) }); }

  rig.anchor('mouth', 'dome', 0, -0.03, 0.17); rig.anchor('chest', 'trunk', 0, 0.12, 0.14); rig.anchor('head', 'dome', 0, 0.28, 0); rig.anchor('feet', 'body', 0, 0, 0);
  K.floor(['trunk', 'dome', 't0', 't1', 't2', 't3', 't4'], 'trunk');

  // ---- clips: a drop with a great deal to say and no way of finishing it
  const FEET = [['pfL', 0], ['phR', 0.06], ['pfR', 0.5], ['phL', 0.56]]; let write = 0, wet = 0, fling = -1, look = 0;
  /** Squash (minus) or stretch, keeping the ink the same amount. */
  const squash = (b, w, a) => { b.trunk.scale.y += w * a; b.trunk.scale.x -= w * a * 0.55; b.trunk.scale.z -= w * a * 0.55; };
  /** Tail: up curls the pen over towards the face, side swings it, out straightens it behind. */
  const tail = (b, w, up, side = 0, end = up) => { b.t0.rotation.x += w * up * 0.15; b.t1.rotation.x += w * up * 0.3; b.t2.rotation.x += w * up * 0.3; b.t3.rotation.x += w * up * 0.3; b.t4.rotation.x += w * end * 0.3; b.t0.rotation.y += w * side * 0.4; b.t1.rotation.y += w * side * 0.35; b.t2.rotation.z += w * side * 0.3; b.t3.rotation.z += w * side * 0.3; };
  /** The tail laid down flat behind it (k), and curled round to one side by `round` a joint. */
  const lay = (b, k, round = 0) => { let c = 0; TILT.forEach((A, i) => { const q = b['t' + i].rotation; q.x -= (A - c) * k; c = A; q.y += round * Math.cos(A); q.z += round * Math.sin(A); }); }, TILT = [-0.24, 0.26, 1.1, 1.9, 2.6];
  rig.clip('idle', (b, t, k, w) => { // breathes like a drop about to fall. Every so often it writes you something on the ground, and looks up to see if you noticed
    const s = Math.sin(k * TAU), T = rig.time, q = (T + 1) % 7.2, wr = ramp01(q, 3.2, 3.6) * (1 - ramp01(q, 5.4, 5.7)), up = ramp01(q, 5.6, 5.75) * (1 - ramp01(q, 6.8, 7)); squash(b, w, 0.022 * s + 0.05 * bump(q, 5.55, 5.75, 6.1)); b.dome.rotation.z += w * 0.04 * Math.sin(T * 1.1); b.dome.rotation.y += w * (0.34 * peer(T, 0.55, 2) * (1 - wr) * (1 - up) + 0.62 * wr); b.dome.rotation.x += w * (0.16 * wr - 0.08 * up); b.crown.rotation.x += w * 0.05 * Math.sin(k * TAU - 1);
    tail(b, w, 0.12 * s * (1 - wr), 0.25 * Math.sin(T * 0.8) * (1 - wr)); const g = T * 9; lay(b, w * wr * 0.96, -w * wr * (0.5 + 0.05 * Math.sin(T * 1.9))); b.t1.rotation.x += w * wr * 0.62; b.t2.rotation.x -= w * wr * 0.3; b.t3.rotation.x -= w * wr * (0.6 + 0.07 * Math.sin(g * 1.3)); b.t4.rotation.x -= w * wr * (0.55 + 0.1 * Math.cos(g)); write = Math.max(write, w * (wr > 0.98 ? 1 : 0)); b.trunk.rotation.y += w * wr * 0.12; wet = Math.max(wet, w * up); look = Math.max(look, w * wr);
  });
  const gait = (b, w, k, o) => { K.stride(w, k, FEET, o); const q = k * TAU; b.trunk.rotation.y += w * o.wag * Math.cos(q); b.trunk.rotation.z += w * 0.05 * Math.sin(q); b.dome.rotation.y -= w * o.wag * 0.7 * Math.cos(q - 0.3); b.trunk.position.y += w * o.bob * (1 + Math.cos(q * 2 - 0.5)); b.dome.rotation.z -= w * 0.08 * Math.sin(q - 0.5); tail(b, w, 0.1 * Math.sin(q * 2), 0); for (let i = 0; i < 4; i++) b['t' + i].rotation.y -= w * o.wag * 1.3 * Math.cos(q - 0.6 - i * 0.7); };
  rig.clip('walk', (b, t, k, w) => { gait(b, w, k, { len: 0.11, lift: 0.035, duty: 0.6, pitch: 0.5, toe: 0.05, heel: 0.03, wag: 0.17, bob: 0.004 }); squash(b, w, 0.03 * Math.cos(k * TAU * 2)); });
  rig.clip('run', (b, t, k, w) => { gait(b, w, k, { len: 0.17, lift: 0.05, duty: 0.45, pitch: 0.7, toe: 0.05, heel: 0.03, wag: 0.24, bob: 0.007 }); b.trunk.rotation.x += w * 0.1; b.dome.rotation.x += w * 0.12; b.crown.rotation.x -= w * 0.4; squash(b, w, -0.08 + 0.05 * Math.cos(k * TAU * 2)); tail(b, w, -0.55, 0); });
  rig.clip('attack', (b, t, k, w) => { // looks at you, thinks of the word, jumps, turns on its heel and strikes you through
    const a = ramp01(k, 0, 0.24) * (1 - ramp01(k, 0.29, 0.37)), go = ramp01(k, 0.28, 0.46) * (1 - ramp01(k, 0.7, 0.94)), hop = bump(k, 0.28, 0.45, 0.64), st = ramp01(k, 0.3, 0.4) * (1 - ramp01(k, 0.6, 0.72)), turn = ramp01(k, 0.36, 0.63), land = bump(k, 0.6, 0.66, 0.78), back = bump(k, 0.74, 0.84, 0.95);
    b.body.position.z += w * (-0.06 * a + 0.3 * go); b.body.position.y += w * (0.13 * hop + 0.07 * back); b.body.rotation.y += turn >= 1 ? 0 : TAU * turn; squash(b, w, -0.26 * a + 0.12 * hop - 0.2 * land + 0.1 * back); b.trunk.rotation.x += w * (-0.14 * a); b.trunk.rotation.z += w * 0.22 * st; tail(b, w, 0.55 * a, 0.2 * a); lay(b, w * 0.72 * st, w * -0.1 * st); for (const [f] of FEET) { b[f].rotation.x += w * 0.6 * (hop + back); b[f].position.x *= 1 - w * 0.2 * hop; } write = Math.max(write, w * (k > 0.36 && k < 0.62 ? 1 : 0));
  });
  rig.clip('energy', (b, t, k, w) => { // lets itself go flat, thinks of something terrible to say, and says it
    const f = ramp01(k, 0, 0.3) * (1 - ramp01(k, 0.38, 0.44)), o = bump(k, 0.38, 0.46, 0.66), sh = Math.sin(k * 90) * f, wob = Math.sin((k - 0.46) * 40) * Math.exp(-Math.max(0, k - 0.46) * 9) * (k > 0.46 ? 1 : 0); squash(b, w, -0.52 * f + 0.55 * o + 0.14 * wob); b.trunk.position.x += w * 0.004 * sh; b.dome.rotation.x += w * (0.3 * f - 0.36 * o); b.crown.scale.addScalar(w * (-0.45 * f + 0.3 * o)); b.crown.rotation.x += w * 0.3 * wob; b.body.position.y += w * 0.07 * o; tail(b, w, 0.5 * f - 0.8 * o, 0.3 * Math.sin(k * 60) * f); for (const [m] of FEET) { b[m].position.x *= 1 + w * (0.18 * f); b[m].position.y += w * 0.03 * o; } if (w > 0.5) fling = ramp01(k, 0.41, 0.98) || -1; look = Math.max(look, w * f * 0.7);
  });
  rig.clip('hurt', (b, t, k, w) => { const r = bump(k, 0, 0.14, 1), s = Math.sin(k * 26) * (1 - k); b.body.position.z -= w * 0.09 * r; squash(b, w, -0.36 * r + 0.14 * s); b.dome.rotation.x -= w * 0.36 * r; b.dome.rotation.z += w * 0.22 * s; b.crown.rotation.x -= w * 0.5 * r; b.crown.scale.y += w * 0.5 * r; tail(b, w, -0.9 * r, 0.7 * s); for (const f of ['pfL', 'pfR']) { b[f].position.y += w * 0.06 * r; b[f].rotation.x -= w * 0.7 * r; } wet = Math.max(wet, w); });
  rig.clip('faint', (b, t, k, w) => { // runs. The pen is the last thing to go down, and it writes a full stop
    const wob = Math.sin(k * 24) * bump(k, 0, 0.14, 0.34), f = ramp01(k, 0.16, 0.56), rip = Math.sin((k - 0.5) * 34) * Math.exp(-Math.max(0, k - 0.5) * 10) * (k > 0.5 ? 1 : 0), d = ramp01(k, 0.42, 0.66), tap = bump(k, 0.64, 0.68, 0.78); b.dome.rotation.z += w * 0.2 * wob; b.trunk.scale.y -= w * (0.74 * f - 0.05 * rip); b.trunk.scale.x += w * (0.5 * f + 0.05 * rip); b.trunk.scale.z += w * (0.42 * f + 0.05 * rip); b.trunk.position.y -= w * 0.012 * f; b.crown.scale.addScalar(-w * 0.5 * f); b.dome.rotation.x -= w * 0.32 * f; for (const [m] of FEET) { b[m].position.x *= 1 + w * 0.32 * f; b[m].position.z *= 1 + w * 0.28 * f; b[m].scale.y -= w * 0.35 * f; }
    tail(b, w, 0.35 * bump(k, 0.1, 0.4, 0.6), 0.4 * wob); lay(b, w * d, w * 0.22 * d); b.t3.rotation.x += w * 0.4 * tap; { const c = 1 / Math.max(0.2, 1 - w * 0.74 * f); b.t0.scale.y *= lerp(1, c, 0.62); b.t0.scale.x *= 1 - w * 0.3 * f; b.t0.scale.z *= 1 - w * 0.26 * f; } wet = Math.max(wet, w * (1 - f));
  });
  rig.clip('happy', (b, t, k, w) => { // jumps for joy and signs its name in the air, nearly
    const e = ramp01(k, 0, 0.08) * (1 - ramp01(k, 0.9, 1)), q = (k * 3) % 1, air = Math.sin(Math.PI * clamp((q - 0.2) / 0.6)), sq = bump(q, 0, 0.1, 0.24) + bump(q, 0.76, 0.86, 1); b.body.position.y += w * e * 0.1 * air; squash(b, w * e, 0.16 * air - 0.22 * sq); b.dome.rotation.z += w * e * 0.2 * Math.sin(k * TAU * 1.5); b.crown.scale.y += w * e * 0.3 * sq; for (const [f] of FEET) { b[f].rotation.x += w * e * 0.7 * air; b[f].position.x *= 1 + w * e * 0.14 * air; } const g = k * TAU * 3; tail(b, w * e, 0.45 + 0.5 * Math.sin(g), 1.5 * Math.cos(g * 0.5), 0.3 + 0.5 * Math.cos(g)); write = Math.max(write, w * (k > 0.08 && k < 0.86 ? 1 : 0)); });
  rig.clip('appear', (b, t, k, w) => { // drip. Splat. Oh, it has a face
    const fall = clamp(k / 0.2) ** 2, sp = ramp01(k, 0.19, 0.25), up = ramp01(k, 0.42, 0.62), wob = Math.sin((k - 0.58) * 34) * Math.exp(-Math.max(0, k - 0.58) * 8) * (k > 0.58 ? 1 : 0), sc = lerp(0.34, 1, sp); b.trunk.position.y += 0.7 * (1 - fall); const sy = lerp(lerp(0.42, 0.14, sp), 1, up) + 0.14 * wob, sx = lerp(lerp(0.24, 1.35, sp), 1, up) - 0.08 * wob; b.trunk.scale.set(sx, sy, sx); const tl = ramp01(k, 0.5, 0.72); b.t0.scale.multiplyScalar(lerp(0.02, 1, tl)); tail(b, 1, 1.2 * (1 - tl) - 0.5 * bump(k, 0.62, 0.74, 0.9)); for (const [f] of FEET) { b[f].scale.multiplyScalar(lerp(0.02, 1, ramp01(k, 0.46, 0.62))); b[f].position.x *= lerp(0.3, 1, up); b[f].position.z *= lerp(0.3, 1, up); if (k < 0.2) b[f].position.y += 0.7 * (1 - fall); } b.crown.scale.set(sc, lerp(0.05, 1, ramp01(k, 0.2, 0.26)) * (1 + 3.4 * bump(k, 0.2, 0.27, 0.42)), sc); if (k > 0.2 && k < 0.5) fling = (k - 0.2) / 0.3 * 0.6; });
  rig.clip('sleep', (b, t, k, w) => { // a puddle with a tail round it
    const s = Math.sin(k * TAU), c = Math.sin(k * TAU - 1); squash(b, w, -0.3 + 0.03 * s); b.trunk.position.y -= w * 0.008; b.dome.rotation.x += w * (0.1 + 0.02 * s); b.dome.rotation.z += w * 0.05 * c; b.crown.scale.addScalar(-w * (0.25 - 0.03 * s)); lay(b, w, -w * 0.6); for (const [f] of FEET) b[f].position.x *= 1 + w * 0.1; });

  const V = new THREE.Vector3(), M = new THREE.Matrix4(); let eyeOn = 1;
  rig.tick((t, dt, r) => {
    const b = r.bones, a = r.cur.name, still = a === 'faint' || a === 'sleep' ? 0.3 : 1, tell = r._tell; for (let i = 1; i < 5; i++) { b['t' + i].rotation.y += still * 0.05 * wave(t, 0.7, -i); b['t' + i].rotation.x += still * 0.03 * wave(t, 0.9, -i * 0.8); }
    b.crown.rotation.z += still * 0.05 * wave(t, 0.8, 1); b.crown.scale.y += 0.05 * wave(t, 1.3) * still + 0.5 * tell; b.tear.scale.setScalar(clamp(0.72 + 0.12 * wave(t, 0.4) + 0.55 * wet, 0, 1.4)); b.tear.position.y -= 0.004 * wave(t, 0.4) + 0.012 * wet; if (a === 'sleep' || a === 'faint' || a === 'happy' || (a === 'appear' && r.cur.t < 0.7)) b.tear.scale.setScalar(1e-3); wet = 0;
    for (let i = 0; i < NB; i++) { const o = b['b' + i]; if (fling <= 0 || fling >= 1) { o.scale.setScalar(1e-4); o.position.set(0, b.trunk.position.y, b.trunk.position.z); continue; } const q = (i / NB) * 2.6 - 1.3, R = 0.75 * fling, s = clamp(fling * 9) * (1 - fling * 0.75); o.position.set(Math.sin(q) * R, Math.max(0.02, 0.24 + (0.9 + 0.15 * (i % 2)) * fling - 1.25 * fling * fling), 0.1 + Math.cos(q) * R); o.scale.set(s, s * 1.15, s * (1 + fling)); } fling = -1;
    if (look > 0.5) { b.irisL.position.y -= 0.016; b.irisL.position.x += 0.012; } look = 0;
  });
  K.lag((b) => (b.body.position.y + b.trunk.position.y) * 4 + b.trunk.scale.y * 0.8 + b.body.position.z * 2, (b, d) => { b.dome.scale.y -= clamp(d * 0.35, -0.2, 0.2); b.crown.scale.y -= clamp(d * 0.9, -0.6, 0.8); b.crown.rotation.x += clamp(d * 0.5, -0.4, 0.4); b.t2.rotation.x += clamp(d * 0.25, -0.3, 0.3); b.t3.rotation.x += clamp(d * 0.35, -0.4, 0.4); b.t4.rotation.x += clamp(d * 0.35, -0.4, 0.4); }, 120, 6); // it wobbles
  K.lag((b) => b.dome.rotation.z + b.dome.rotation.y * 0.4 + b.trunk.rotation.y, (b, d) => { b.crown.rotation.z += clamp(d * 0.7, -0.4, 0.4); }, 120, 6);
  pace(rig, { walk: 0.26, run: 1.0 }); recentre(K, 0.1); K.finish({ ink: 2 });
  const draw = trail(rig, (v) => v.set(0, 0, 0).applyMatrix4(K.seat(rig.bones.nib, rig.root, M)), 0.009); rig.tick((t, dt) => { draw(write > 0.5, dt); write = 0; }); return rig;
}
export const leaf = fade(0, I.paper3, 0.5, I.paper2, 1, I.paper);
