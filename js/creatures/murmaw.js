// Murmaw: Sulkie grown old and long, walking upright in a floor-length cloak of borrowed skins, with two more of them worn as a stole.
// A kind face at the back of a deep hood, and a slow smile that keeps going: under the hood, along its seam, and right the way round behind.
import { Kit, Rig, THREE, wave, bump, ramp01, clamp, lerp, xf, rings, ball, tube, tuft, disc2, strip2, frame, decal, fade } from './drumlin.js';
import { skim, settle } from './sulkie.js';

const C = { pup: 0xeef1f8, belly: 0xfff8ea, shade: 0x9d92cc, dusk: 0x3b2f70, hood: 0x54459c, dapple: 0x8d7dd2, deep: 0x2b2156, indigo: 0x3a3f8e, plum: 0x7c4597, slate: 0x46669e, silver: 0xc4c0e2, spot: 0x6a63a4, lining: 0xd9668a, rope: 0xe6ac3e, gum: 0x4a0f2e, pink: 0xe88aa0, tooth: 0xfffaf0, tooth2: 0xb99aa4, nose: 0x1c1626, thread: 0xf0ddb0, void: 0x130d22 };
const V = (x, y, z) => new THREE.Vector3(x, y, z), TAU = Math.PI * 2, LR = ['L', 'R'], sg = (s) => (s === 'L' ? 1 : -1);

// ---- the head: one surface seen from its own middle, cut in two along the smile
const HC = [0, 1.19, 0.165], LOBES = [[0, 0.012, 0, 0.15, 0.142, 0.15], [0, -0.03, 0.12, 0.1, 0.085, 0.16], [0.044, -0.046, 0.232, 0.062, 0.05, 0.058], [-0.044, -0.046, 0.232, 0.062, 0.05, 0.058]];
const far = (d) => { let s = 0; for (const [x, y, z, a, b, c] of LOBES) { const dx = d.x / a, dy = d.y / b, dz = d.z / c, ox = -x / a, oy = -y / b, oz = -z / c, A = dx * dx + dy * dy + dz * dz, B = ox * dx + oy * dy + oz * dz, D = B * B - A * (ox * ox + oy * oy + oz * oz - 1); if (D > 0) s += Math.exp(70 * (-B + Math.sqrt(D)) / A); } return Math.log(s) / 70; };
const skinAt = (f, e, lift = 0, k = 1) => { const d = V(Math.sin(f) * Math.cos(e), Math.sin(e), Math.cos(f) * Math.cos(e)); return d.multiplyScalar((far(d) + lift) * k); };
/** How high the lip runs at each turn of the head: low under the nose, up over the cheeks, level all the way to the nape. */
const lip = (f) => { const a = Math.abs(Math.atan2(Math.sin(f), Math.cos(f))); return -0.235 - 0.05 * Math.sin(Math.min(1, a / 0.5) * Math.PI) + 0.3 * ramp01(a, 0.35, 1.45); };

export function build({ quality } = {}) {
  const rig = new Rig({ id: 'murmaw', height: 1.6, radius: 0.55, durs: { idle: 5, walk: 0.7, run: 0.52, attack: 1.05, energy: 1.7, hurt: 0.6, faint: 1.9, happy: 1.6, appear: 1.7, sleep: 4.2 } }), K = new Kit(rig, quality), n = (x) => K.n(x);
  K.joint('hips', 'body', 0, 0.45, -0.02); K.joint('base', 'body', 0, 0.05, 0.03); K.joint('chest', 'hips', 0, 0.84, -0.04); K.joint('neck', 'chest', 0, 1.02, 0.0); K.joint('head', 'neck', 0, 1.13, 0.1); K.joint('jaw', 'head', 0, 1.19, 0.04);
  K.joint('hood', 'head', 0, 1.29, 0.0); K.joint('brim', 'hood', 0, 1.48, 0.16); K.joint('brim2', 'brim', 0, 1.53, 0.35); K.joint('stole', 'chest', 0, 0.98, -0.02); K.joint('upper', 'head', 0, 1.135, 0.165); K.joint('lower', 'jaw', 0, 1.135, 0.165);
  for (const s of [1, -1]) {
    const S = s > 0 ? 'L' : 'R'; K.joint('arm' + S, 'chest', s * 0.25, 0.95, 0.04); K.joint('fore' + S, 'arm' + S, s * 0.31, 0.7, 0.15); K.joint('hand' + S, 'fore' + S, s * 0.09, 0.72, 0.36); K.joint('mask' + S, 'stole', s * 0.24, 0.95, 0.2); K.joint('foot' + S, 'body', s * 0.1, 0.03, 0.12);
  }

  // ---- cloak: hangs open down the front, trails behind, and is made of five people's skins
  const ROW = [[0.022, 0.53], [0.06, 0.505], [0.15, 0.455], [0.28, 0.405], [0.43, 0.365], [0.58, 0.338], [0.73, 0.325], [0.87, 0.318], [0.98, 0.28], [1.05, 0.17]], NR = ROW.length - 1, NC = n(24);
  const A0 = (v) => 0.13 + 0.27 * v, cw = ROW.map(([y, r], i) => Array.from({ length: NC + 1 }, (_, j) => {
    const v = 1 - i / NR, a = A0(v) + (TAU - 2 * A0(v)) * j / NC, c = Math.cos(a), back = Math.max(0, -c), low = clamp((v - 0.35) / 0.65), fold = low * Math.cos(a * 8 + 0.4), R = r * (1 + 0.075 * fold);
    return V(Math.sin(a) * R * (1 - 0.1 * back), y + 0.012 * fold * low + 0.05 * back * Math.exp(-(((v - 0.12) / 0.14) ** 2)), c * R * (c > 0 ? 0.84 : 1.0) - 0.02 - 0.07 * back * Math.exp(-(((v - 0.2) / 0.2) ** 2)) - 0.24 * back ** 2 * clamp((v - 0.5) / 0.5) ** 2);
  }));
  /** A point on the cloak: u round it from the left front edge, v from throat to hem. */
  const on = (u, v, lift = 0) => { const q = clamp((1 - v) * NR, 0, NR - 1e-6), i = q | 0, f = q - i, p = clamp(u * NC, 0, NC - 1e-6), j = p | 0, g = p - j, a = cw[i][j], b = cw[i][j + 1], c = cw[i + 1][j], d = cw[i + 1][j + 1], P = a.clone().multiplyScalar((1 - f) * (1 - g)).addScaledVector(b, (1 - f) * g).addScaledVector(c, f * (1 - g)).addScaledVector(d, f * g); if (lift) P.addScaledVector(b.clone().sub(a).cross(c.clone().sub(a)).normalize(), lift); return P; };
  // five chains of bones hang from the shoulders, at the two front edges, the two sides and down the back; every thread is carried by the nearest two
  const CH = [['edgeL', 0], ['sideL', 0.25], ['back', 0.5], ['sideR', 0.75], ['edgeR', 1]], VJ = [0.15, 0.44, 0.74]; for (const [c, u] of CH) VJ.forEach((v, i) => K.joint(c + (i + 1), i ? c + i : 'chest', ...on(u, v).toArray()));
  const hang = (u, v) => {
    const top = 1 - ramp01(v, 0.04, 0.2), q = clamp(u * 4, 0, 3.9999), c = q | 0, f = q - c, i = v < (VJ[0] + VJ[1]) / 2 + 0.145 ? 0 : 1, m = ramp01(v, VJ[i + 1] - 0.13, VJ[i + 1] + 0.13); if (top > 0.98) return [['chest', 1]];
    if (top > 0) return [['chest', top], [CH[c][0] + '1', (1 - top) * (1 - f)], [CH[c + 1][0] + '1', (1 - top) * f]]; return [[CH[c][0] + (i + 1), (1 - f) * (1 - m)], [CH[c][0] + (i + 2), (1 - f) * m], [CH[c + 1][0] + (i + 1), f * (1 - m)], [CH[c + 1][0] + (i + 2), f * m]];
  };
  const drape = (x, y, z, al, ac) => hang(ac, 1 - al), lay = (u, v) => ({ skin: () => hang(u, v), ink: false });
  const PELTS = [C.plum, C.hood, C.indigo, C.slate, C.hood], CUT = [5, 10, 14, 19].map((q) => q / 24);
  K.put('chest', open(cw), (x, y, z, al, t) => { const j = Math.floor((t % (NC * 2)) / 2) / NC, row = Math.floor(t / (NC * 2)), i = CUT.filter((c) => j >= c - 1e-6).length; return row < 1 ? C.dapple : row < 4 + (i % 2) ? PELTS[(i + 2) % 5] : PELTS[i]; }, { skin: drape });
  // seams, and cream thread put in by somebody in a hurry
  const quad = (a, b, c, d) => { const g = new THREE.BufferGeometry().setFromPoints([a, b, c, d]); g.setIndex([0, 1, 2, 1, 3, 2]); g.computeVertexNormals(); return g; };
  for (const [q, c] of CUT.entries()) {
    const VS = [0.17, 0.3, 0.43, 0.56, 0.7, 0.84, 0.97], w = 0.0055; for (let i = 0; i < VS.length - 1; i++) K.put('chest', quad(on(c - w, VS[i], 0.008), on(c - w, VS[i + 1], 0.008), on(c + w, VS[i], 0.008), on(c + w, VS[i + 1], 0.008)), C.deep, { ink: false, skin: (x, y, z) => hang(c, Math.abs(y - on(c, VS[i]).y) < Math.abs(y - on(c, VS[i + 1]).y) ? VS[i] : VS[i + 1]) });
    for (let i = 0; i < 7; i++) { const v = 0.22 + i * 0.108 + (q % 2) * 0.03, tl = (i % 2 ? 1 : -1) * 0.01, du = 0.017; K.put('chest', quad(on(c - du, v - tl - 0.008, 0.013), on(c - du, v - tl + 0.008, 0.013), on(c + du, v + tl - 0.008, 0.013), on(c + du, v + tl + 0.008, 0.013)), C.thread, lay(c, v)); }
  }
  for (let i = 0; i < 5; i++) { const a = [0, ...CUT][i] + 0.008, b = [...CUT, 1][i] - 0.008, v = 1 - (4 + (i % 2)) / NR; for (let q = 0; q < 3; q++) { const u0 = lerp(a, b, q / 3), u1 = lerp(a, b, (q + 1) / 3), m = (u0 + u1) / 2; K.put('chest', quad(on(u0, v + 0.005, 0.008), on(u0, v - 0.005, 0.008), on(u1, v + 0.005, 0.008), on(u1, v - 0.005, 0.008)), C.deep, { ink: false, skin: (x, y, z) => hang(Math.abs(on(u0, v).distanceTo(V(x, y, z))) < 0.03 ? u0 : u1, v) }); K.put('chest', quad(on(m - 0.004, v + 0.022, 0.013), on(m - 0.004 + 0.007 * (q - 1), v - 0.022, 0.013), on(m + 0.004, v + 0.022, 0.013), on(m + 0.004 + 0.007 * (q - 1), v - 0.022, 0.013)), C.thread, lay(m, v)); } }
  // dapples: ovals on one skin, rings on the next
  for (const [u, v, r, k] of [[0.31, 0.3, 0.036, 0], [0.265, 0.44, 0.044, 0], [0.37, 0.5, 0.034, 0], [0.14, 0.4, 0.034, 1], [0.7, 0.3, 0.04, 1], [0.745, 0.47, 0.046, 1], [0.65, 0.48, 0.036, 1], [0.5, 0.32, 0.036, 0], [0.545, 0.48, 0.044, 0], [0.46, 0.7, 0.052, 1], [0.55, 0.8, 0.052, 1], [0.29, 0.76, 0.054, 0], [0.34, 0.88, 0.044, 0], [0.71, 0.76, 0.054, 0], [0.87, 0.42, 0.036, 0], [0.9, 0.57, 0.04, 0]]) {
    const o = on(u, v, 0.01), du = on(u + 0.01, v).sub(on(u - 0.01, v)).normalize(), dv = on(u, v - 0.02).sub(on(u, v + 0.02)).normalize(), P = Array.from({ length: 7 }, (_, i) => { const a = (i / 7) * TAU; return o.clone().addScaledVector(du, Math.cos(a) * r * 0.8).addScaledVector(dv, Math.sin(a) * r * 1.15); }), up = on(u, v, 0.015); K.put('chest', fan(P, o, true), k ? C.deep : C.dapple, lay(u, v)); if (k) K.put('chest', fan(P.map((p) => p.clone().lerp(o, 0.45).add(up).sub(o)), up, true), C.dapple, lay(u, v));
  }
  // piping in the same rose as the hood's lining, from throat to hem
  for (const e of [0, NC]) K.put('chest', tube([9, 7, 5, 3, 1, 0].map((i) => cw[i][e].toArray()), 0.016, { seg: n(8), sides: 4 }), C.lining, { ink: false, skin: (x, y, z, al) => hang(e ? 1 : 0, al) });
  // paws still on the skins, dragging at the hem
  for (const [a, hi, l] of [[0.1, 0.72, 0.16], [0.27, 0.8, 0.2], [0.4, 0.66, 0.1], [0.9, 0.76, 0.2], [0.76, 0.68, 0.13], [0.61, 0.8, 0.22]]) {
    const p = on(a, hi, 0.008), q = on(a, 0.97), o = V(q.x, 0, q.z + 0.05).normalize(), e = q.clone().addScaledVector(o, l * 0.5).setY(0.036), f = e.clone().addScaledVector(o, l * 0.5).setY(0.028), sk = (x, y) => hang(a, y > 0.12 ? 0.8 : 1);
    K.put('chest', tube([p.toArray(), q.clone().addScaledVector(o, 0.02).setY(0.12).toArray(), e.toArray(), f.toArray()], [0.03, 0.05, 0.064, 0.05], { seg: 3, sides: 6, up: [0, 1, 0.01], sy: 0.34, cap: 0.4 }), (x, y, z, al) => (al > 0.62 ? C.dapple : PELTS[(Math.round(a * 10) + 3) % 5]), { skin: sk });
    for (const d of [-0.5, 0, 0.5]) { const w = V(o.z, 0, -o.x).multiplyScalar(d), g = o.clone().add(w.clone().multiplyScalar(0.6)); K.put('chest', tuft(f.clone().addScaledVector(o, 0.01).addScaledVector(w, 0.075).toArray(), [g.x, -0.08, g.z], 0.07, 0.015, [0, 0, 0], { seg: 2, sides: 3 }), C.deep, { skin: sk, ink: false }); }
  }
  for (const s of [1, -1]) K.put('back3', tube([[s * 0.03, 0.05, -0.68], [s * 0.1, 0.045, -0.8], [s * 0.19, 0.04, -0.89]], [0.045, 0.075, 0.05, 0.01], { seg: 4, sides: 6, up: [0, 1, 0], sy: 0.34 }), C.dapple);
  // the long velvet seal inside it, and its own two feet
  K.put('hips', tube([[0, 0.03, 0.03], [0, 0.4, 0.05], [0, 0.8, 0.02], [0, 1.02, 0.04]], [0.25, 0.215, 0.19, 0.1], { seg: 4, sides: 10, up: [0, 0, 1], cap: 0 }), null, { ink: false, skin: (x, y) => { const q = ramp01(y, 0.05, 0.8); return [['chest', q], ['base', 1 - q]]; }, soft: (x, y, z) => velvet(clamp(z / 0.2)) });
  for (const s of [1, -1]) { K.put('foot' + (s > 0 ? 'L' : 'R'), tube([[s * 0.08, 0.05, 0.1], [s * 0.1, 0.045, 0.28], [s * 0.125, 0.032, 0.41]], [0.05, 0.075, 0.06], { seg: 3, sides: 6, up: [0, 1, 0], sy: 0.5 }), C.pup); for (const d of [-1, 0, 1]) K.put('foot' + (s > 0 ? 'L' : 'R'), tuft([s * 0.125 + d * 0.035, 0.032, 0.42], [d * 0.3 + s * 0.15, -0.1, 1], 0.06, 0.015, [0, 0, 0], { seg: 2, sides: 3 }), C.deep, { ink: false }); }

  // ---- stole: a pale spotted pair, heads and all, hollow-eyed. They lie over the shoulders and cross behind
  const strap = (pts, rad, thick, seg, sides) => { const c = new THREE.CatmullRomCurve3(pts.map((p) => V(...p)), false, 'centripetal'), rs = []; for (let j = 0; j <= seg; j++) { const u = j / seg, p = c.getPointAt(u), T = c.getTangentAt(u), N = V(p.x, 0.12, p.z + 0.03).normalize(); N.addScaledVector(T, -N.dot(T)).normalize(); const B = T.clone().cross(N), q = u * (rad.length - 1), i = Math.min(rad.length - 2, q | 0), r = lerp(rad[i], rad[i + 1], q - i); rs.push(Array.from({ length: sides }, (_, k) => { const a = (k / sides) * TAU; return p.clone().addScaledVector(N, Math.cos(a) * r * thick).addScaledVector(B, Math.sin(a) * r); })); } return rings(rs, c.getPointAt(0), c.getPointAt(1)); };
  const pinned = (x, y, z) => { const w = clamp((z - 0.06) / 0.14); return w > 0 ? [['stole', 1 - w], ['mask' + (x > 0 ? 'L' : 'R'), w]] : [['stole', 1]]; };
  for (const s of [1, -1]) {
    const lift = s > 0 ? 0.03 : 0, roll = strap([[s * 0.24, 0.93, 0.22], [s * 0.32, 0.985, 0.07], [s * 0.3, 1.02, -0.13], [s * 0.13, 1.03, -0.345 - lift], [s * -0.06, 0.92, -0.425 - lift], [s * -0.18, 0.76, -0.415 - lift]], [0.062, 0.088, 0.1, 0.095, 0.075, 0.04], 0.5, n(9), 6);
    K.put('stole', roll, null, { soft: (x, y) => fur((y - 0.78) / 0.28), skin: pinned });
    for (const [yaw, pit, x, y, r] of [[2.75, 0.1, 0.0, 0.01, 0.034], [2.2, 0.15, 0.03, 0.02, 0.03], [1.75, 0.2, 0.02, 0, 0.034], [1.2, 0.2, 0, 0.01, 0.026], [3.35, 0.0, 0.0, -0.06, 0.026]]) K.put('stole', decal(roll, frame(s * yaw, pit, [0, 0.99, -0.03]), disc2(r * 1.1, r * 0.85, { cx: x, cy: y, seg: 7, rows: 1 }), { lift: 0.007, side: s }), C.spot, { ink: false, skin: pinned });
    for (const q of [1, -1]) K.put('stole', tuft([s * -0.18, 0.77, -0.42 - lift], [s * -0.35 + q * 0.4, -1, -0.12], 0.15, 0.044, [q * 0.12, 0, 0], { sides: 4, seg: 3, flat: 0.36 }), C.silver);
  }
  for (const s of [1, -1]) {
    const S = s > 0 ? 'L' : 'R', M = xf(s * 0.25, 0.89 - (s > 0 ? 0 : 0.03), 0.26, 0.5, s * 0.3, s * 0.12), skull = ball(0.08, 0.072, 0.095, n(10), n(7), (v) => { if (v.z > 0) { v.x *= 1 - 3.2 * v.z; v.y -= 0.18 * v.z; } });
    K.put('mask' + S, skull, null, { at: M, soft: (x, y) => fur(0.55 + y * 5) }); K.put('mask' + S, ball(0.019, 0.014, 0.012, 6, 4), C.nose, { at: M.clone().multiply(xf(0, -0.006, 0.094)), ink: false });
    for (const q of [1, -1]) { K.put('mask' + S, ball(0.024, 0.02, 0.022, 6, 3), 0xffffff, { at: M.clone().multiply(xf(q * 0.044, 0.026, 0.045)), layer: 'sock' }); K.put('mask' + S, ball(0.028, 0.02, 0.026, 6, 4), C.pup, { at: M.clone().multiply(xf(q * 0.018, -0.03, 0.074)), ink: false }); }
    K.put('mask' + S, tuft([s * 0.27, 0.93, 0.18], [s * 0.5, -1, 0.1], 0.2, 0.035, [0, 0, 0], { sides: 4, seg: 3, flat: 0.4 }), C.silver); // one flipper hanging down
  }

  // ---- hood: a cave with a rose-lined mouth
  const AX = V(0, -0.2, 1).normalize(), AY = V(0, 1, 0.2).normalize(), HO = V(0, 1.29, 0.04), HP = [[-0.27, 0.13], [-0.19, 0.215], [-0.06, 0.262], [0.08, 0.272], [0.19, 0.262], [0.235, 0.245], [0.222, 0.212], [0.13, 0.2], [0.0, 0.17]], NH = n(18);
  const hood = rings(HP.map(([s, r]) => Array.from({ length: NH }, (_, i) => { const t = (i / NH) * TAU, y = -Math.cos(t), up = Math.max(0, y); return V(Math.sin(t) * r * (0.93 - 0.12 * up), 0, 0).addScaledVector(AY, r * (y < 0 ? y * 0.98 : y * (1 + 0.16 * up))).addScaledVector(AX, s + (s > 0.1 ? 0.05 * up - 0.05 * Math.max(0, -y) : 0)).add(HO); })), HO.clone().addScaledVector(AX, -0.31), HO.clone().addScaledVector(AX, -0.05));
  K.put('hood', hood, (x, y, z, al, t) => { const row = Math.floor(t / (NH * 2)); return t >= NH * 17 ? C.void : t >= NH * 16 ? C.hood : row > 6 ? C.void : row > 5 ? C.gum : row > 3 ? C.lining : C.hood; });
  // the smile goes on along the hood: one seam, stitched like teeth
  const O = [0, 1.29, 0.04], seam = (yaw, s, pts, N) => { const art = strip2(pts, 0.013, 8), F = frame(yaw, 0, O); K.put('hood', decal(hood, F, art, { lift: 0.007, side: s }), C.deep, { ink: false }); const c = new THREE.CatmullRomCurve3(pts.map(([x, y]) => V(x, y, 0))); for (let i = 0; i < N; i++) { const p = c.getPoint((i + 0.5) / N), h = 0.019 - 0.004 * (i % 2); K.put('hood', decal(hood, F, strip2([[p.x - 0.006, p.y - h], [p.x + 0.006, p.y + h]], 0.012, 1, true), { lift: 0.011, side: s }), C.thread, { ink: false }); } };
  for (const s of [1, -1]) seam(s * Math.PI / 2, s, [[-0.215, -0.082], [-0.1, -0.05], [0.03, -0.022], [0.14, -0.012], [0.215, -0.012]], 7); seam(Math.PI, 1, [[-0.215, -0.012], [-0.14, -0.05], [-0.06, -0.085], [0, -0.092], [0.06, -0.085], [0.14, -0.05], [0.215, -0.012]], 9);
  // the first elder's snout still flops over the brow
  K.put('brim', tube([[0, 1.5, -0.04], [0, 1.595, 0.12], [0, 1.592, 0.3], [0, 1.505, 0.45]], [0.13, 0.126, 0.098, 0.074], { seg: 7, sides: 9, up: [0, 1, 0], sy: 0.74 }), C.hood, { chain: ['brim', 'brim', 'brim2'] });
  K.put('brim2', ball(0.042, 0.029, 0.026, 8, 5), C.nose, { at: xf(0, 1.51, 0.508) });
  for (const s of [1, -1]) {
    K.put('brim2', ball(0.048, 0.036, 0.044, 8, 5), C.dapple, { at: xf(s * 0.037, 1.463, 0.47) }); K.put('brim', ball(0.036, 0.02, 0.045, 7, 4), 0xffffff, { at: xf(s * 0.094, 1.612, 0.17, 0.3, s * 0.45, -s * 0.8), layer: 'sock' });
    for (const [y, dy] of [[1.47, 0.02], [1.455, -0.03]]) K.put('brim2', tube([[s * 0.06, y, 0.48], [s * 0.15, y + dy * 0.4, 0.495], [s * 0.235, y + dy - 0.035, 0.455]], [0.0065, 0.0055, 0.001], { seg: 3, sides: 3 }), 0xd9d0f4, { ink: false });
  }

  // ---- the head, in two halves, hinged at the nape
  const HM = xf(...HC), NF = n(20), ring = (e, k = 1) => Array.from({ length: NF }, (_, j) => { const f = (j / NF) * TAU; return skinAt(f, e(f), 0, k); }), U = [0, 0.13, 0.3, 0.5, 0.72, 0.9], D = [0.86, 0.6, 0.34, 0.14, 0], P = { at: HM, ink: false };
  const over = rings(U.map((u) => ring((f) => lerp(lip(f), Math.PI / 2, u))), null, skinAt(0, Math.PI / 2)), under = rings(D.map((u) => ring((f) => lerp(lip(f), -Math.PI / 2, u))), skinAt(0, -Math.PI / 2), null), look = (x, y, z) => lit(clamp((z - 0.02) / 0.3) + 0.5 * clamp(-y / 0.12));
  K.put('head', over, null, { at: HM, soft: look }); K.put('jaw', under, null, { at: HM, soft: look });
  K.put('head', fan(ring(lip, 0.985), V(0, 0.045, 0.06)), C.gum, P); K.put('jaw', fan(ring(lip, 0.985), V(0, -0.07, 0.06), true), C.gum, P); K.put('jaw', tube([[0, -0.052, -0.02], [0, -0.056, 0.1], [0, -0.075, 0.22]], [0.05, 0.062, 0.03], { seg: 4, sides: 6, up: [0, 1, 0], sy: 0.3 }), C.pink, P);
  // lip line, from the nose back as far as anybody has cared to look
  const line = []; for (let i = 0; i <= 28; i++) { const f = (i / 28 - 0.5) * 5.4, w = 0.028 * (1 - 0.5 * Math.abs(i / 14 - 1)); line.push([skinAt(f, lip(f) + 0.012 - w, 0.004), skinAt(f, lip(f) + 0.012 + w, 0.004)]); } K.put('head', open([line.map((q) => q[0]), line.map((q) => q[1])]), C.nose, P); K.put('head', open([-0.13, -0.24].map((e) => [-0.012, 0.012].map((f) => skinAt(f, e, 0.004))).reverse()), C.nose, P);
  // crab-eater's teeth, three points to each, and a dimmer row behind the first
  const teeth = (bone, N, span, h, up, k, col) => { const pos = [], idx = []; for (let i = 0; i < N; i++) { const f0 = span * ((i + 0.5) / N * 2 - 1), a = pos.length / 3; for (const [u, v] of [[-1.02, 0], [-0.7, 0.62], [-0.48, 0.5], [0, 1], [0.48, 0.5], [0.7, 0.62], [1.02, 0]]) { const f = f0 + u * span / N, p = skinAt(f, lip(f), 0, k); pos.push(p.x, p.y + (up ? 1 : -1) * v * h * (1 - 0.35 * (f0 / span) ** 2), p.z); } for (let j = 1; j < 6; j++) idx.push(...(up ? [a, a + j + 1, a + j] : [a, a + j, a + j + 1])); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); const N2 = g.attributes.normal; for (let i = 0; i < N2.count; i++) { const v = V(N2.getX(i), 0, N2.getZ(i)).normalize().multiplyScalar(0.7); N2.setXYZ(i, v.x, 0.65, v.z + 0.3); } K.put(bone, g, col, P); };
  teeth('upper', 17, 2.0, 0.044, false, 0.955, C.tooth); teeth('lower', 16, 1.9, 0.038, true, 0.94, C.tooth); teeth('upper', 13, 1.7, 0.05, false, 0.86, C.tooth2);
  K.put('head', ball(0.03, 0.02, 0.016, 9, 5, (v) => { v.x *= 1 + 12 * v.y; }), C.nose, { at: HM.clone().multiply(xf(0, -0.012, 0.29)) }); K.put('head', ball(0.008, 0.0045, 0.004, 5, 3), 0xffffff, { at: HM.clone().multiply(xf(-0.008, -0.002, 0.304)), layer: 'flat' });
  for (const s of [1, -1]) {
    for (const [y, dy] of [[-0.036, 0.012], [-0.052, -0.022]]) K.put('head', tube([[s * 0.08, y, 0.25], [s * 0.15, y + dy * 0.5, 0.262], [s * 0.21, y + dy - 0.035, 0.24]], [0.0042, 0.0034, 0.001], { seg: 3, sides: 3 }), C.deep, P);
    K.put('head', decal(over, frame(s * 0.95, -0.12), disc2(0.026, 0.016, { seg: 9 }), { lift: 0.004 }), 0xe7a0b6, P);
  }
  K.eyes({ at: HM, target: over, yaw: 0.54, pitch: 0.16, x: 0.0, y: 0.028, rx: 0.049, ry: 0.052, tilt: -0.05, lid: [0.5, -0.06], lash: C.nose, line: C.nose, white: 0x1b1540, shade: 0x120d2a, iris: 0x2f2a66, iris2: 0x4fd6da, iris0: 0x150f30, pupil: 0x0b0818, pw: 0.42, ph: 0.46, iw: 0.93, ih: 0.95, hi: 1, brow: { y: 1.42, w: 0.3, slope: -0.12, color: C.deep }, gaze: 0.08 });

  // ---- arms in borrowed sleeves, paws folded
  for (const s of [1, -1]) {
    const S = s > 0 ? 'L' : 'R', y = s > 0 ? 0.018 : -0.018; K.put('arm' + S, tube([[s * 0.2, 0.96, 0.03], [s * 0.32, 0.76, 0.15], [s * 0.22, 0.69 + y, 0.3], [s * 0.05, 0.725 + y, 0.385]], [0.06, 0.078, 0.066, 0.052, 0.056], { seg: 6, sides: 7 }), (x, yy, z, al) => (al > 0.82 ? C.dapple : C.hood), { chain: ['arm' + S, 'fore' + S, 'fore' + S, 'hand' + S] });
    for (let i = 0; i < 4; i++) K.put('hand' + S, tuft([s * (0.03 - i * 0.012), 0.762 + y - i * 0.026, 0.4 + 0.012 * Math.sin(i)], [-s * 0.95, -0.25, 0.42], 0.088, 0.0165, [0, -0.25, -0.1], { seg: 2, sides: 4 }), C.deep, { ink: i % 2 === 0 });
  }
  // rope at the throat, with the same driftwood toggle
  K.put('chest', tube([[-0.2, 1.03, 0.08], [-0.08, 0.96, 0.24], [0, 0.945, 0.26], [0.08, 0.96, 0.24], [0.2, 1.03, 0.08]], 0.012, { seg: 7, sides: 4 }), C.rope, { ink: false }); K.put('chest', tube([[-0.036, 0.935, 0.27], [0.036, 0.948, 0.27]], 0.017, { seg: 1, sides: 6 }), C.belly);

  rig.anchor('mouth', 'head', 0, 0.02, 0.36); rig.anchor('chest', 'chest', 0, -0.02, 0.36); rig.anchor('head', 'head', 0, 0.5, 0); rig.anchor('feet', 'body', 0, 0, 0);
  K.floor(['head', 'jaw', 'hood', 'brim2', 'maskL', 'maskR', 'armL', 'armR', 'foreL', 'foreR', 'handL', 'handR'], 'hips');

  // ---- clips: gentle in everything it does. Now and then the smile comes open, and it turns out to go all the way round
  let haunt = 0, beam = 0; // how far the hollow eyes are lit; how hard it is smiling
  const each = (fn) => { fn(1, 'L'); fn(-1, 'R'); };
  const lean = (b, x, z) => { b.hips.rotation.x += x * 0.45; b.chest.rotation.x += x * 0.55; b.hips.rotation.z += z * 0.45; b.chest.rotation.z += z * 0.55; };
  const nod = (b, x, y = 0, z = 0) => { b.neck.rotation.x += x * 0.4; b.head.rotation.x += x * 0.6; b.head.rotation.y += y; b.head.rotation.z += z; };
  const smile = (b, a) => { b.jaw.rotation.x += a * 0.62; b.head.rotation.x -= a * 0.38; }; // the top of the head lifts as much as the jaw falls
  const cloth = (b, S, x, z, i = 1) => { for (const c of ['side', 'edge']) { const o = b[c + S + i].rotation; o.x += x; o.z += z; } };
  const cape = (b, out, back) => each((q, S) => { cloth(b, S, back, q * out); cloth(b, S, back * 0.4, q * out * 0.3, 2); cloth(b, S, 0, q * out * 0.25, 3); });
  const train = (b, x, z = 0) => { b.back1.rotation.x += x * 0.6; b.back2.rotation.x += x * 0.8; b.back3.rotation.x += x * 0.6; b.back1.rotation.z += z * 0.5; b.back2.rotation.z += z * 0.7; b.back3.rotation.z += z; };
  const part = (b, a) => each((q, S) => { b['fore' + S].rotation.y += q * a; }); // paws come apart
  const masks = (b, x, z) => each((q, S) => { b['mask' + S].rotation.x += x; b['mask' + S].rotation.z += q * z; });

  rig.clip('idle', (b, t, k, w) => { // rocks as if there were a child on its arm, taps its claws, tilts its head at you; and then that smile
    const p = k * TAU, s1 = Math.sin(p * 2), look = Math.sin(p) * (1 - bump(k, 0.44, 0.62, 0.86)), grin = ramp01(k, 0.5, 0.58) * (1 - ramp01(k, 0.74, 0.82)), tap = Math.max(0, Math.sin(p * 9)) * bump(k, 0.08, 0.2, 0.36);
    b.hips.position.x += w * 0.018 * Math.sin(p); lean(b, w * 0.02 * s1, -w * 0.035 * Math.sin(p)); b.chest.scale.y += w * 0.012 * s1; b.chest.scale.z += w * 0.02 * s1; nod(b, w * (0.03 + 0.03 * Math.sin(p * 2 - 0.8) + 0.03 * grin), w * 0.18 * look, w * (0.05 * Math.sin(p - 0.4) + 0.3 * grin)); smile(b, w * (0.3 * grin + 0.03 * grin * Math.sin(t * 13))); beam = Math.max(beam, w * grin);
    b.handL.rotation.z += w * 0.22 * tap; b.handR.rotation.z += w * 0.2 * Math.max(0, Math.sin(p * 9 - 1)) * bump(k, 0.08, 0.2, 0.36); each((q, S) => { b['arm' + S].rotation.x += w * 0.03 * Math.sin(p * 2 - 0.5); }); cape(b, w * 0.02 * Math.sin(p * 2 - 0.9), 0); masks(b, w * 0.05 * Math.sin(p * 2 - 1.2), w * 0.04 * Math.sin(p * 2 - 1)); train(b, 0, w * 0.05 * Math.sin(p - 0.8));
  });
  const tread2 = (b, w, k, o) => K.stride(w, k, [['footL', 0], ['footR', 0.5]], o);
  rig.clip('walk', (b, t, k, w) => { // short shuffling steps out of sight; from the waist up it glides
    const p = k * TAU; tread2(b, w, k, { len: 0.378, lift: 0.04, duty: 0.6, pitch: 0.3, toe: 0.3, heel: 0.05 }); b.hips.position.y += w * (-0.008 + 0.009 * Math.cos(p * 2 - 0.6)); b.hips.position.x += w * 0.022 * Math.sin(p + 0.4); lean(b, w * 0.07, w * 0.045 * Math.sin(p + 0.4)); nod(b, w * (-0.02 + 0.03 * Math.sin(p * 2 - 1.2)), 0, -w * 0.05 * Math.sin(p - 0.2)); each((q, S) => { cloth(b, S, w * (0.05 - q * 0.13 * Math.cos(p)), w * q * 0.03); cloth(b, S, w * (0.08 - q * 0.1 * Math.cos(p - 0.6)), 0, 2); }); train(b, w * 0.13, w * 0.09 * Math.sin(p - 0.7)); masks(b, w * 0.09 * Math.sin(p * 2 - 1), w * 0.08 * Math.sin(p));
  });
  rig.clip('run', (b, t, k, w) => { // bounds, both feet together, like somebody in a sack race who means to win it; arms out, mouth open
    const p = k * TAU, air = Math.sin(clamp((k - 0.34) / 0.66) * Math.PI), land = bump(k, -0.08, 0.05, 0.3) + bump(k, 0.94, 1.05, 1.3); tread2(b, w, k, { len: 0.62, lift: 0.17, duty: 0.36, pitch: 0.7, toe: 0.3, heel: 0.05 }); b.footR.position.copy(b.footL.position).setX(b.footR.position.x); b.footR.rotation.copy(b.footL.rotation); const f = b.footL.position; b.base.position.z += (f.z - 0.12) * 0.85; b.base.position.y += f.y - 0.03; b.base.rotation.x += w * 0.5 * (f.z - 0.12);
    b.hips.position.y += w * (0.17 * air - 0.1 * land); b.hips.position.z += w * 0.06 * air; lean(b, w * (0.34 + 0.12 * land - 0.1 * air), 0); nod(b, w * (-0.34 - 0.08 * land), 0, w * 0.05 * Math.sin(p * 0.5)); smile(b, w * (0.42 + 0.1 * Math.sin(p - 1))); b.hood.rotation.x -= w * 0.08; b.brim.rotation.x -= w * 0.16; b.brim2.rotation.x -= w * (0.2 + 0.22 * Math.sin(p - 0.9));
    each((q, S) => { b['arm' + S].rotation.x -= w * (1.0 + 0.16 * Math.sin(p - 0.6 + q * 0.3)); b['fore' + S].rotation.y += w * q * 0.7; b['fore' + S].rotation.x += w * 0.35; b['hand' + S].rotation.x -= w * 0.4; cloth(b, S, w * (0.26 + 0.1 * Math.sin(p - 0.4)), w * q * (0.1 + 0.1 * land)); cloth(b, S, w * (0.2 + 0.2 * Math.sin(p - 1.4)), 0, 2); }); train(b, w * (0.42 + 0.26 * Math.sin(p - 1.2)), 0); masks(b, w * (0.3 - 0.4 * air), w * 0.15 * air);
  });
  rig.clip('attack', (b, t, k, w) => { // bends down to say something kind, and it is not a word that comes out
    const kind = ramp01(k, 0, 0.16) * (1 - ramp01(k, 0.24, 0.34)), rear = ramp01(k, 0.24, 0.38) * (1 - ramp01(k, 0.42, 0.5)), go = ramp01(k, 0.41, 0.5) * (1 - ramp01(k, 0.76, 1)), wide = ramp01(k, 0.26, 0.4) * (1 - ramp01(k, 0.485, 0.52)), again = bump(k, 0.53, 0.59, 0.635), hit = bump(k, 0.48, 0.53, 0.72), r = settle(k, 0.52, 3.6, 7), worry = Math.sin(t * 42) * bump(k, 0.62, 0.68, 0.84);
    b.body.position.z += w * (0.52 * go - 0.1 * rear); b.hips.position.y += w * (-0.05 * kind + 0.03 * rear - 0.05 * hit); lean(b, w * (0.3 * kind - 0.34 * rear + 0.52 * go), 0); nod(b, w * (0.16 * kind - 0.34 * rear - 0.3 * go + 0.1 * r), w * 0.16 * worry, w * (0.28 * kind + 0.1 * worry)); b.neck.position.z += w * (0.03 * kind - 0.04 * rear + 0.13 * go); b.head.scale.addScalar(w * (0.12 * rear + 0.24 * go)); smile(b, w * (0.04 * kind + 1.65 * wide + 0.75 * again)); b.jaw.scale.y += w * 0.12 * wide;
    b.hood.rotation.x -= w * (0.34 * wide + 0.24 * go - 0.12 * r); b.hood.position.z -= w * 0.05 * go; b.brim.rotation.x -= w * (0.25 * rear + 0.3 * go); b.brim2.rotation.x -= w * (0.3 * go - 0.45 * r); each((q, S) => { b['arm' + S].rotation.x -= w * (0.25 * rear + 0.75 * go); b['fore' + S].rotation.y += w * q * (0.5 * rear + 0.95 * go); b['hand' + S].rotation.x -= w * 0.5 * go; }); cape(b, w * (0.12 * rear + 0.3 * go), w * (-0.1 * rear + 0.35 * go + 0.1 * r)); train(b, w * (0.3 * go - 0.12 * rear), 0); masks(b, w * (-0.3 * rear + 0.5 * hit + 0.3 * r), 0); haunt = Math.max(haunt, w * 0.6 * wide);
  });
  rig.clip('energy', (b, t, k, w) => { // folds itself away; then the cloak opens like a door, and all the ones who used to wear it are looking out
    const tuck = ramp01(k, 0, 0.24) * (1 - ramp01(k, 0.34, 0.46)), openUp = ramp01(k, 0.35, 0.47) * (1 - ramp01(k, 0.8, 1)), r = settle(k, 0.47, 2.6, 5), sh = Math.sin(t * 50) * 0.006 * bump(k, 0.1, 0.32, 0.42), wv = Math.sin(t * 9);
    b.hips.position.y += w * (-0.12 * tuck + 0.13 * openUp + 0.02 * r); b.hips.position.x += w * sh; lean(b, w * (0.32 * tuck - 0.2 * openUp), 0); nod(b, w * (0.42 * tuck - 0.12 * openUp), 0, 0); b.hood.rotation.x += w * (0.34 * tuck - 0.1 * openUp); b.brim.rotation.x += w * (0.3 * tuck - 0.4 * openUp); b.brim2.rotation.x += w * (0.3 * tuck - 0.3 * openUp + 0.3 * r); smile(b, w * 0.16 * openUp);
    each((q, S) => { b['arm' + S].rotation.z += w * q * (1.5 * openUp - 0.1 * tuck); b['arm' + S].rotation.x += w * 0.3 * openUp; b['fore' + S].rotation.z += w * q * (1.6 * openUp + 0.12 * r); b['fore' + S].rotation.y += w * q * 0.5 * openUp; b['hand' + S].rotation.z += w * q * 0.3 * openUp; cloth(b, S, w * 0.1 * openUp, w * q * (0.95 * openUp + 0.12 * r)); cloth(b, S, 0, w * q * (0.14 + 0.07 * wv) * openUp, 2); cloth(b, S, 0, w * q * (0.26 + 0.12 * Math.sin(t * 9 - 1)) * openUp, 3); b['edge' + S + '1'].rotation.z += w * q * 0.2 * openUp; });
    train(b, w * 0.25 * openUp, w * 0.08 * wv * openUp); masks(b, w * (0.4 * tuck - 0.3 * openUp), w * 0.3 * openUp); haunt = Math.max(haunt, w * Math.max(0.35 * tuck, 1.15 * openUp));
  });
  rig.clip('hurt', (b, t, k, w) => { // paws to its mouth, hood down over its eyes
    const h = bump(k, 0, 0.18, 1), r = settle(k, 0.08, 3.4, 5); b.body.position.z -= w * 0.1 * h; b.hips.position.y -= w * 0.06 * h; lean(b, -w * 0.24 * h, w * 0.12 * r); nod(b, w * 0.42 * h, w * 0.3 * r, w * 0.12 * r); b.hood.rotation.x += w * 0.26 * h; b.brim.rotation.x += w * 0.2 * h; b.brim2.rotation.x -= w * 0.7 * r; each((q, S) => { b['arm' + S].rotation.x -= w * 0.8 * h; b['fore' + S].rotation.x -= w * 0.55 * h; b['hand' + S].rotation.x -= w * 0.4 * h; }); cape(b, w * (0.14 * h + 0.1 * r), -w * 0.12 * h); train(b, -w * 0.12 * h, w * 0.16 * r); masks(b, w * 0.7 * r, w * 0.3 * r);
  });
  rig.clip('faint', (b, t, k, w) => { // whoever was in there goes out of it; it comes down as a heap of furs, still smiling
    const sway = Math.sin(k * 16) * bump(k, 0, 0.12, 0.34), sag = ramp01(k, 0.08, 0.34), d = clamp((k - 0.28) / 0.34) ** 1.7, b2 = bump(k, 0.6, 0.67, 0.8), last = ramp01(k, 0.62, 0.86); b.hips.position.y -= w * (0.05 * sag + 0.62 * d - 0.03 * b2); b.hips.position.x += w * 0.05 * sway; lean(b, w * (0.12 * sag + 0.62 * d - 0.05 * b2), w * (0.14 * sway - 0.14 * d)); nod(b, w * (0.3 * sag - 0.72 * d - 0.05 * last + 0.08 * b2), w * 0.2 * d, w * (0.18 * sway + 0.24 * d)); b.neck.position.z += w * 0.05 * d; b.hood.rotation.x += w * (0.12 * sag + 0.3 * last); b.hood.position.y -= w * 0.03 * last; b.brim.rotation.x += w * 0.25 * d; b.brim2.rotation.x += w * (0.35 * d + 0.3 * b2);
    each((q, S) => { b['arm' + S].rotation.x -= w * (0.05 * sag + 1.25 * d); b['fore' + S].rotation.y += w * q * (0.25 * sag + 0.75 * d); b['fore' + S].rotation.x += w * (0.25 * sag + 0.42 * d); b['arm' + S].rotation.z += w * q * 0.55 * d; }); cape(b, w * (0.1 * sag + 0.3 * d), 0); train(b, w * 0.2 * d, 0); masks(b, w * (0.3 * d + 0.4 * b2), w * 0.15 * d); b.chest.scale.y -= w * 0.12 * d; b.chest.scale.x += w * 0.08 * d; b.chest.scale.z += w * 0.05 * d; K.rest = Math.max(K.rest, w * ramp01(k, 0.5, 0.66));
  });
  rig.clip('happy', (b, t, k, w) => { // pats its paws together and laughs with its entire head
    const e = ramp01(k, 0, 0.1) * (1 - ramp01(k, 0.88, 1)), p = k * TAU * 4, clap = 0.5 + 0.5 * Math.cos(p), ha = Math.max(0, Math.sin(p - 0.6)); b.hips.position.y += w * e * (0.02 * ha - 0.012); lean(b, w * e * (0.05 - 0.09 * ha), w * e * 0.08 * Math.sin(p * 0.5)); nod(b, w * e * (0.04 - 0.1 * ha), 0, w * e * 0.2 * Math.sin(p * 0.5 - 0.5)); smile(b, w * e * (0.12 + 0.34 * ha)); each((q, S) => { b['arm' + S].rotation.x -= w * e * (0.35 + 0.08 * ha); b['fore' + S].rotation.y += w * q * e * 0.5 * clap; cloth(b, S, 0, w * q * e * 0.07 * ha); }); b.hood.rotation.x -= w * e * 0.12 * ha; b.brim.rotation.x -= w * e * 0.1 * ha; b.brim2.rotation.x += w * e * 0.3 * Math.sin(p - 1.8); masks(b, w * e * 0.3 * Math.sin(p - 1.4), w * e * 0.12 * Math.sin(p * 0.5)); train(b, 0, w * e * 0.16 * Math.sin(p * 0.5 - 0.8)); beam = Math.max(beam, w * e);
  });
  rig.clip('appear', (b, t, k, w) => { // an empty cloak comes down out of the air and lies there. Then it stands up
    const f = clamp(k / 0.24), fall = 1 - f * f, land = bump(k, 0.22, 0.29, 0.42), up = ramp01(k, 0.38, 0.66), o = settle(k, 0.62, 2.2, 6), q = 1 - up, eyes = ramp01(k, 0.62, 0.7); b.body.position.y += 1.5 * fall; b.body.scale.addScalar(-0.45 * (1 - ramp01(k, 0, 0.14))); b.hips.position.y += -0.55 * q - 0.04 * land + 0.04 * o; lean(b, 0.5 * q - 0.05 * o, 0.12 * Math.sin(k * 30) * land); nod(b, 0.55 * (1 - ramp01(k, 0.5, 0.72)) - 0.08 * o, 0.5 * Math.sin((k - 0.46) * 14) * bump(k, 0.46, 0.56, 0.7), 0); b.hood.rotation.x += 0.3 * (1 - ramp01(k, 0.52, 0.7)); b.brim2.rotation.x += 0.5 * q + 0.3 * o; b.chest.scale.y -= 0.16 * q; b.chest.scale.x += 0.12 * q;
    cape(b, 0.75 * fall * (0.6 + 0.4 * f) + 0.24 * q + 0.1 * o, 0); each((z, S) => { b['arm' + S].rotation.x -= 0.2 * q; b['fore' + S].rotation.y += z * 0.5 * q; cloth(b, S, 0, z * 0.5 * fall, 2); }); train(b, 0.5 * fall + 0.1 * q, 0); masks(b, -0.7 * fall + 0.5 * land + 0.2 * o, 0); smile(b, 0.2 * bump(k, 0.72, 0.82, 0.96)); haunt = Math.max(haunt, bump(k, 0.3, 0.46, 0.66)); if (k > 0.23) K.rest = Math.max(K.rest, q * 0.9); if (eyes < 0.5) shut = true;
  });
  rig.clip('sleep', (b, t, k, w) => { // cheek on its paws. The other ones keep watch
    const p = k * TAU, s1 = Math.sin(p); b.hips.position.y -= w * (0.36 - 0.008 * s1); lean(b, w * (0.3 + 0.015 * s1), w * 0.06); b.chest.scale.y += w * 0.02 * s1; b.chest.scale.z += w * 0.03 * s1; nod(b, w * (0.3 + 0.03 * Math.sin(p - 0.6)), 0, w * 0.32); b.hood.rotation.x += w * 0.1; b.brim2.rotation.x += w * (0.3 + 0.06 * Math.sin(p - 1)); each((q, S) => { b['arm' + S].rotation.x -= w * 0.28; b['fore' + S].rotation.x -= w * 0.12; }); cape(b, w * 0.14, 0); train(b, w * 0.1, 0); haunt = Math.max(haunt, w * 0.5 * Math.max(0, Math.sin(p * 0.5 + 0.4)) ** 6 * (t > 1.5 ? 1 : 0));
  });

  // ---- what hangs from it follows late
  K.lag((b) => b.chest.rotation.x + b.hips.rotation.x + b.head.rotation.x * 0.6 + b.body.position.y * 1.2 + b.hips.position.y * 1.5, (b, d) => { b.brim2.rotation.x += clamp(d * 0.7, -0.6, 0.6); b.brim.rotation.x += clamp(d * 0.25, -0.25, 0.25); for (const S of LR) { b['mask' + S].rotation.x += clamp(d * 0.8, -0.7, 0.7); cloth(b, S, clamp(d * 0.3, -0.25, 0.25), 0); cloth(b, S, clamp(d * 0.4, -0.3, 0.3), 0, 2); } b.back2.rotation.x += clamp(d * 0.4, -0.3, 0.3); }, 60, 6);
  K.lag((b) => b.chest.rotation.z + b.hips.rotation.z + b.head.rotation.z * 0.4 + b.hips.position.x * 3, (b, d) => { b.brim2.rotation.z += clamp(d * 0.6, -0.4, 0.4); for (const S of LR) { b['mask' + S].rotation.z += clamp(d * 0.8, -0.6, 0.6); cloth(b, S, 0, clamp(d * 0.5, -0.3, 0.3), 2); } b.back2.rotation.z += clamp(d * 0.6, -0.4, 0.4); b.back3.rotation.z += clamp(d * 0.8, -0.5, 0.5); }, 50, 5);
  K.lag((b) => b.body.position.z, (b, d) => { for (const S of LR) { cloth(b, S, -clamp(d * 0.8, -0.35, 0.35), 0); cloth(b, S, -clamp(d * 0.7, -0.3, 0.3), 0, 2); } b.back2.rotation.x -= clamp(d * 0.8, -0.3, 0.3); }, 60, 7);
  K.finish({ ink: 2.4 }); let shut = false;
  // the cloth lies along the floor instead of going through it
  const s = { rig, pos: Object.fromEntries(Object.keys(K.M).map((q) => [q, V(0, 0, 0).setFromMatrixPosition(K.M[q]).toArray()])) };
  for (const [c, u] of CH) skim(s, [c + '1', c + '2', c + '3'], on(u, 1).setY(0.035).toArray(), [0.12, 0.06, 0.035]);
  // and rides up on its own paws where they touch first
  const G = K.lit.geometry.attributes, names = Object.keys(rig.bones), rests = new Map(CH.flatMap(([c]) => [[c + '2', []], [c + '3', []]])), m4 = new THREE.Matrix4(), v3 = V(0, 0, 0);
  for (let i = 0; i < G.position.count; i++) { let k = 0; for (let j = 1; j < 4; j++) if (G.skinWeight.getComponent(i, j) > G.skinWeight.getComponent(i, k)) k = j; rests.get(names[G.skinIndex.getComponent(i, k)])?.push(V(G.position.getX(i), G.position.getY(i), G.position.getZ(i))); }
  const props = [...rests].map(([q, all]) => { const I = K.M[q].clone().invert(), pick = new Set(); for (const [x, y, z] of [[0, -1, 0], [1, -0.6, 0], [-1, -0.6, 0], [0, -0.6, 1], [0, -0.6, -1], [1, -0.3, 1], [-1, -0.3, 1], [1, -0.3, -1], [-1, -0.3, -1], [1, 0.4, 0], [-1, 0.4, 0], [0, 0.4, 1], [0, 0.4, -1]]) { let best = null, far2 = -1e9; for (const p of all) { const d = p.x * x + p.y * y + p.z * z; if (d > far2) { far2 = d; best = p; } } if (best) pick.add(best); } return { b: rig.bones[q], p: [...pick].map((p) => p.clone().applyMatrix4(I)) }; }).sort((a, b) => (a.b.name.at(-1) < b.b.name.at(-1) ? -1 : 1));
  rig.tick(() => { for (const { b, p } of props) { const e = K.seat(b, rig.root, m4).elements; let low = 0; for (const q of p) low = Math.min(low, e[1] * q.x + e[5] * q.y + e[9] * q.z + e[13]); if (low < -0.002) { K.seat(b.parent, rig.root, m4).setPosition(0, 0, 0).invert(); b.position.add(v3.set(0, -low * 1.35, 0).applyMatrix4(m4)); } } });
  const dark = new THREE.Color(0x120d1e), glow = new THREE.Color(0xb58cff); let lamp = 0;
  rig.tick((t, dt, r) => {
    const b = r.bones, a = b.jaw.rotation.x; b.upper.scale.y = b.lower.scale.y = Math.max(1e-3, clamp(a / 0.11) * (1 + 0.55 * ramp01(a, 0.4, 1))); // teeth fold away behind the lips
    for (const S of LR) { if (beam > 0.5 && r.cur.name === 'idle') { b['eye' + S].scale.setScalar(1e-4); b['joy' + S].scale.setScalar(1); } else if (r.cur.name === 'attack') b['eye' + S].scale.multiplyScalar(1 + 0.45 * ramp01(a, 0.3, 0.9)); if (shut && b['eye' + S].scale.x > 0.5) { b['eye' + S].scale.setScalar(1e-4); b['shut' + S].scale.setScalar(1); } }
    lamp += (Math.max(haunt, r.telling === 'dark' ? 0.65 + 0.25 * wave(t, 0.7) : 0) - lamp) * Math.min(1, dt * 12); K.mats.sock.color.copy(dark).lerp(glow, Math.min(1, lamp)); haunt = beam = 0; shut = false;
  });
  return rig;
}
/** Single-sided cloth through rows of points; its far side shows the ink, which is dark enough for the inside of a cloak. */
function open(rows) {
  const m = rows[0].length, pos = [], al = [], ac = [], idx = []; rows.forEach((r, j) => r.forEach((p, i) => { pos.push(p.x, p.y, p.z); al.push(j / (rows.length - 1)); ac.push(i / (m - 1)); }));
  for (let j = 0; j < rows.length - 1; j++) for (let i = 0; i < m - 1; i++) { const a = j * m + i, b = a + 1, c = a + m, d = c + 1; idx.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('along', new THREE.Float32BufferAttribute(al, 1)); g.setAttribute('across', new THREE.Float32BufferAttribute(ac, 1)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
/** Triangles from a ring to a point: the roof of a mouth, or (up) the floor of one. */
function fan(ring, p, up = false) { const g = new THREE.BufferGeometry().setFromPoints([p, ...ring]), ix = []; for (let i = 0; i < ring.length; i++) { const a = 1 + i, b = 1 + (i + 1) % ring.length; up ? ix.push(0, a, b) : ix.push(0, b, a); } g.setIndex(ix); g.computeVertexNormals(); return g; }
const velvet = fade(0, C.shade, 0.6, C.pup, 1, C.belly), lit = fade(0, C.dusk, 0.25, 0x6f63ab, 0.5, C.pup, 1, C.belly), fur = fade(0, 0x8f89bd, 0.5, C.silver, 1, 0xe2dff2);
