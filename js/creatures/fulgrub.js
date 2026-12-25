// Fulgrub: a fat larva of storm glass, built like the insulators on a telegraph pole, with a live bolt it swallowed still loose inside.
import * as THREE from 'three';
import { glow } from '../core/toon.js';
import { Rig, bump, ramp01 } from './rig.js';
import { Sculpt, blob, tube, lathe, facing, patch, stroke, eye, lidLines, faceBones, faces, mirror, settle, halo, cells, fade, stand, touch, at } from './sulkie.js';

const C = { shine: 0xffffff, lip: 0xf2fffd, pale: 0xa6fff0, glass: 0x66ecec, deep: 0x3fb2e2, brass: 0xeeb23c, brassDark: 0xa8622a, bolt: 0xffe27a, ink: 0x145a86, dark: 0x10233c, maw: 0x3a1238, tongue: 0xff7a6a };
const TAU = Math.PI * 2;

export function build({ quality = 'med' } = {}) {
  const rig = new Rig({ id: 'fulgrub', height: 0.62, radius: 0.38, durs: { walk: 0.52, run: 0.4, attack: 0.8, energy: 1.2, faint: 1.3 } }), s = new Sculpt(rig, quality);
  const S = [[0, 0.125, -0.35], [0, 0.152, -0.235], [0, 0.17, -0.09], [0, 0.215, 0.055], [0, 0.385, 0.115]]; // tail -> head
  s.joint('seg3', 'body', S[2]).joint('seg2', 'seg3', S[1]).joint('seg1', 'seg2', S[0]).joint('seg4', 'seg3', S[3]).joint('head', 'seg4', [0, 0.29, 0.09]);
  s.pair('feelL1', 'head', [0.045, 0.525, 0.105]).pair('feelL2', 'feelL1', [0.092, 0.6, 0.13]).pair('armL', 'seg4', [0.108, 0.235, 0.12]);
  s.pair('ftA_L', 'seg4', [0.075, 0.1, 0.07]).pair('ftB_L', 'seg3', [0.085, 0.075, -0.085]).pair('ftC_L', 'seg2', [0.07, 0.07, -0.225]);
  const headG = blob(S[4], [0.172, 0.158, 0.16], { w: 18, h: 12, f: (p, d) => { p.x *= 1 + 0.1 * Math.max(0, -d.y); } }), eAz = 0.52, eEl = 0.02;
  const eF = [facing(headG, eAz, eEl), facing(headG, -eAz, eEl)], M = facing(headG, 0, -0.32); faceBones(s, 'head', eF[0], eF[1], eAz, [0.004, 0.072]); s.joint('mouth', 'head', M.origin).joint('maw', 'head', M(0, -0.004));

  // body segments: turned glass skirts strung on a brass rod. Local +y of the lathe runs toward the head.
  const seg = [[S[0], 0.082, 0.62, 'seg1'], [S[1], 0.118, 0.32, 'seg2'], [S[2], 0.145, 0.16, 'seg3'], [S[3], 0.15, 0.62, 'seg4']];
  const hoop = (r, t, n) => { const p = []; for (let i = 0; i <= 6; i++) { const a = (i / 6) * TAU; p.push([r + Math.cos(a) * t * 0.7, Math.sin(a) * t]); } return lathe(p, n); };
  const aim = (tilt) => [Math.PI / 2 - tilt, 0, 0]; // spine direction in the yz plane
  const skirt = (r) => lathe([[0, -0.44], [0.72, -0.47], [1.0, -0.45], [1.045, -0.36], [0.99, -0.16], [0.93, 0.1], [0.8, 0.36], [0.55, 0.56], [0, 0.62]].map(([a, y]) => [a * r, y * r]), 18);
  const solid = () => {
    const P = [], add = (geo, color, bone, o) => P.push({ geo, color, bone, ...o });
    // brass: ferrules between segments, collar, screw cap, spark-pin tail
    const ferrule = (c, tilt, r, bone) => add(hoop(r - 0.008, 0.016, 14), C.brass, bone, { matrix: at(c, aim(tilt)) });
    ferrule([0, 0.14, -0.295], 0.2, 0.066, 'seg1'); ferrule([0, 0.16, -0.165], 0.12, 0.09, 'seg2'); ferrule([0, 0.192, -0.015], 0.3, 0.103, 'seg3');
    add(hoop(0.104, 0.02, 16), C.brass, 'seg4', { matrix: at([0, 0.262, 0.08], [0.35, 0, 0]) });
    add(lathe([[0, 0], [0.088, -0.004], [0.094, 0.012], [0.082, 0.022], [0.086, 0.034], [0.074, 0.044], [0.076, 0.056], [0.05, 0.072], [0.02, 0.078], [0, 0.079]], 14), (x, y) => (y > 0.057 || y < 0.012 ? C.brass : y > 0.034 ? 0xc9823a : C.brassDark), 'head', { matrix: at([0, 0.518, 0.098], [-0.1, 0, 0]) });
    add(tube([[0, 0.118, -0.38], [0, 0.128, -0.43], [0, 0.155, -0.475]], [0.04, 0.026, 0.012], { seg: 3, sides: 8 }), C.brass, 'seg1'); add(blob([0, 0.172, -0.495], 0.027, { w: 9, h: 7 }), C.brass, 'seg1');
    const boot = cells(8, (r) => (r > 6 ? C.brassDark : C.brass));
    P.push(...mirror([
      // filament feelers: coil, then a bead
      { geo: tube([[0.04, 0.545, 0.1], [0.07, 0.585, 0.112], [0.105, 0.6, 0.14], [0.13, 0.57, 0.165]], [0.009, 0.008, 0.008], { seg: 7, sides: 5 }), color: C.brassDark, chain: ['feelL1', 'feelL2'] },
      { geo: blob([0.134, 0.563, 0.169], 0.021, { w: 9, h: 6 }), color: 0xffe27a, bone: 'feelL2' },
      // brass-dust booties and mitts
      { geo: tube([[0.055, 0.13, 0.065], [0.085, 0.07, 0.078], [0.094, 0.036, 0.096]], [0.03, 0.032, 0.038], { seg: 4, sides: 8 }), color: boot, bone: 'ftA_L' },
      { geo: tube([[0.062, 0.12, -0.09], [0.098, 0.065, -0.085], [0.108, 0.036, -0.07]], [0.031, 0.033, 0.038], { seg: 4, sides: 8 }), color: boot, bone: 'ftB_L' },
      { geo: tube([[0.05, 0.11, -0.235], [0.08, 0.06, -0.225], [0.09, 0.033, -0.21]], [0.026, 0.028, 0.034], { seg: 4, sides: 8 }), color: boot, bone: 'ftC_L' },
      { geo: tube([[0.095, 0.24, 0.1], [0.14, 0.215, 0.165], [0.135, 0.225, 0.2]], [0.021, 0.024, 0.026], { seg: 3, sides: 7 }), color: C.brass, bone: 'armL' },
      ...[[0.92, -0.3, 0.0085], [1.04, -0.24, 0.007], [1.0, -0.42, 0.007]].map(([az, el, r]) => ({ geo: patch(facing(headG, az, el), r, r, { lift: 0.004, seg: 7 }), color: C.brass, bone: 'head', ink: false })), // brass-dust freckles
    ]));
    for (const [q, f, L] of [[1, eF[0], 'L'], [-1, eF[1], 'R']]) {
      P.push(...eye(f, 'eye' + L, { rx: 0.046, ry: 0.057, iris: 0x159a6a, low: 0xffee5a, pupil: 0x081a2a, ink: C.dark, ps: 0.55, rim: 0.005, dome: 0.012, glint: 1.2 }), ...lidLines(f, q, 0.048, 0.052, { color: C.dark, w: 0.011 }));
      P.push({ geo: stroke(f, [[-0.024 * q, 0.072], [0, 0.08], [0.024 * q, 0.074]], [0.004, 0.014, 0.005], { lift: 0.011, seg: 5 }), color: C.dark, bone: 'brow' + L, ink: false });
    }
    add(stroke(M, [[-0.026, 0.008], [-0.013, -0.008], [0, 0.003], [0.013, -0.008], [0.026, 0.008]], [0.003, 0.0075, 0.006, 0.0075, 0.003], { lift: 0.004, seg: 12 }), C.dark, 'mouth', { ink: false }); // the little w he keeps shut
    const grin = (t) => { const c = Math.cos(t), q = Math.sin(t); return [c, q > 0 ? q * 0.18 + 0.1 * c * c : q]; }; // and the big open one
    add(patch(M, 0.039, 0.037, { lift: 0.0035, seg: 18, shape: grin }), C.dark, 'maw', { ink: false }); add(patch(M, 0.034, 0.032, { lift: 0.005, seg: 18, shape: grin }), C.maw, 'maw', { ink: false }); add(patch(M, 0.02, 0.013, { y: -0.018, lift: 0.0065, seg: 12 }), C.tongue, 'maw', { ink: false });
    // window-light painted on the glass, always upper left
    const H = facing(headG, -0.75, 0.72); add(patch(H, 0.045, 0.02, { roll: 0.65, lift: 0.004, seg: 12 }), C.shine, 'head', { ink: false }); add(patch(H, 0.012, 0.01, { x: -0.042, y: -0.05, lift: 0.004, seg: 8 }), C.shine, 'head', { ink: false });
    add(stroke(facing(headG, 2.3, -0.25), [[-0.07, -0.02], [0, -0.045], [0.07, -0.02]], [0.002, 0.014, 0.002], { lift: 0.003, seg: 8 }), C.shine, 'head', { ink: false }); add(stroke(facing(headG, -2.2, 0.3), [[-0.05, 0.03], [0, 0.04], [0.05, 0.02]], [0.002, 0.014, 0.002], { lift: 0.003, seg: 8 }), C.shine, 'head', { ink: false });
    for (const [c, r, tilt, bone] of seg) for (const a0 of [-0.85, 2.2]) { // curved glints on each skirt's shoulder
      const M4 = at(c, aim(tilt)), V = (a, y, k) => new THREE.Vector3(Math.sin(a) * r * k, y * r, -Math.cos(a) * r * k).applyMatrix4(M4), pos = [];
      const f = (a, b, l) => V(a0 + a, 0.0 + b, 0.985 + l); add(stroke(Object.assign(f, {}), [[-0.42, 0], [0, 0.03], [0.4, 0]], [0.02, 0.17, 0.02], { lift: 0.004, seg: 7 }), C.shine, bone, { ink: false });
    }
    return P;
  };
  const glassParts = () => seg.map(([c, r, tilt, bone]) => ({ geo: skirt(r), color: fade((x, y) => y / r, [[-0.45, C.lip], [-0.34, C.lip], [-0.26, C.pale], [0.05, C.glass], [0.5, C.deep]]), smooth: true, bone, matrix: at(c, aim(tilt)) })).concat({ geo: headG, color: fade((x, y) => y, [[0.23, C.deep], [0.33, C.glass], [0.47, C.pale]]), smooth: true, bone: 'head' });
  const body = s.skin(solid, { ink: 2.2 });
  // the shell: its ink hull shows through as a dark interior, so the bolt has something to light up
  const shell = s.skin(glassParts, { ink: 2.2, inkColor: C.ink, transparent: true, opacity: 0.58, depthWrite: false }), inside = shell.hull.material; // the hull is also the far wall of the glass: keep its own blue when the finishing pass would ink it black

  // live bolts: jagged three-sided ribbons re-struck a dozen times a second, skinned so they stay inside when it wriggles
  const CH = ['seg1', 'seg2', 'seg3', 'seg4', 'head'], N = 4, K = 13, line = new THREE.CatmullRomCurve3([[0, 0.12, -0.38], S[1], S[2], S[3], [0, 0.31, 0.085], S[4], [0, 0.45, 0.11]].map((p) => new THREE.Vector3(...p)));
  const spine = [], fat = [0.03, 0.055, 0.085, 0.075, 0.105, 0.09, 0.11, 0.1, 0.075, 0.105, 0.135, 0.12, 0.06]; for (let i = 0; i < K; i++) spine.push(line.getPoint(i / (K - 1)));
  const g = new THREE.BufferGeometry(), pos = new Float32Array(N * K * 9), si = new Uint16Array(N * K * 12), sw = new Float32Array(N * K * 12), id = [];
  s.pos.seg1 = S[0]; const W = s._weights({ chain: CH });
  for (let n = 0; n < N; n++) for (let i = 0; i < K; i++) { const w = W(spine[i]); for (let q = 0; q < 3; q++) { const o = (n * K + i) * 3 + q; si.set([w[0], w[1], 0, 0], o * 4); sw.set([w[2], w[3], 0, 0], o * 4); if (i < K - 1) { const a = (n * K + i) * 3, b = a + 3, r = (q + 1) % 3; id.push(a + q, b + q, a + r, b + q, b + r, a + r); } } }
  const pa = new THREE.BufferAttribute(pos, 3); pa.setUsage(THREE.DynamicDrawUsage); g.setAttribute('position', pa); g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4)); g.setIndex(id);
  const boltMat = glow(C.bolt, { side: THREE.DoubleSide, transparent: true, depthWrite: false, forceSinglePass: true }), bolts = s._add(g, boltMat); bolts.frustumCulled = false; bolts.renderOrder = 1; // drawn over the glass, so it shines through
  const phase = [0.3, 2.1, 3.9, 5.2]; let charge = 0, volts = 0, next = 0;
  const strike = (amt) => {
    for (let n = 0; n < N; n++) {
      const live = n < 1 + Math.ceil(amt * 3) || Math.random() < 0.25, len = 0.35 + 0.65 * Math.min(1, amt + Math.random() * 0.5), from = Math.random() * (1 - len); phase[n] += 0.25 + Math.random() * 0.7;
      for (let i = 0; i < K; i++) {
        const u = i / (K - 1), on = live && u >= from && u <= from + len ? 1 : 0, a = phase[n] + u * 5 + (Math.random() - 0.5) * 1.7, r = fat[i] * (n ? 0.55 + 0.4 * Math.random() : 0.35 * Math.random()), c = spine[i], w = on * (n ? 0.0056 : 0.0095) * (1 + amt * 0.7) * (0.6 + Math.random() * 0.8);
        for (let q = 0; q < 3; q++) { const b = (q / 3) * TAU, o = ((n * K + i) * 3 + q) * 3; pos[o] = c.x + Math.cos(a) * r + Math.cos(b) * w; pos[o + 1] = c.y + Math.sin(a) * r * 0.95 + Math.sin(b) * w; pos[o + 2] = c.z + (i % 2 ? w : -w); }
      }
    }
    pa.needsUpdate = true;
  };
  strike(0.4);
  const aura = halo(rig, 'seg4', 0xffe88a, 0.9, 0); aura.position.set(0, 0.06, 0);

  rig.anchor('mouth', 'mouth', 0, 0, 0.02); rig.anchor('chest', 'seg4', 0, 0.02, 0.17); rig.anchor('head', 'head', 0, 0.3, 0); rig.anchor('feet', 'body');

  const FEET = ['ftA_L', 'ftB_L', 'ftC_L'], LINE = ['seg1', 'seg2', 'seg3', 'seg4'], each = (fn) => { fn(1, 'L'); fn(-1, 'R'); };
  const lids = (b, a) => { b.eyeL.scale.y -= a; b.eyeR.scale.y -= a; }, brows = (b, tilt, y = 0) => { b.browL.rotation.z += tilt; b.browR.rotation.z -= tilt; b.browL.position.y += y; b.browR.position.y += y; };
  let say = 0, out = 0; const open = (k) => { say = Math.max(say, k); }; // how wide the mouth is, how dark the glass
  const feel = (b, x, z) => each((q, L) => { b['feel' + L + '1'].rotation.x += x; b['feel' + L + '2'].rotation.x += x * 1.4; b['feel' + L + '1'].rotation.z += q * z; b['feel' + L + '2'].rotation.z += q * z * 1.4; });
  const squish = (b, n, v) => { b[n].scale.x += v; b[n].scale.y += v; }; // fatter, not longer
  const long = (b, v) => { b.seg3.scale.z += v; b.head.scale.z -= v * 0.8; }; // the whole string of bells stretches, the head keeps its shape
  const step = (b, w, amp, p) => FEET.forEach((f, i) => { b[f].rotation.x -= w * amp * Math.sin(p - i * 1.3); b[f.replace('L', 'R')].rotation.x += w * amp * Math.sin(p - i * 1.3); });
  rig.clip('idle', (b, t, k, w) => { // a jelly breathing: the bulge rolls from tail to head, and every so often it hiccups a spark
    const p = (t / 2.4) * TAU, hic = Math.max(0, Math.sin(t * 0.9 - 1)) ** 30, peer = Math.sin(t * 0.55) * Math.max(0, Math.sin(t * 0.31)); LINE.forEach((n, i) => squish(b, n, w * (0.03 * Math.sin(p - i * 0.7) + 0.07 * hic))); b.seg4.rotation.x += w * 0.04 * Math.sin(p - 2); b.head.rotation.x += w * (0.05 * Math.sin(p - 2.8) - 0.12 * hic); b.head.rotation.z += w * (0.09 * Math.sin(p * 0.5) + 0.14 * peer); b.head.rotation.y += w * 0.3 * peer; b.head.position.y += w * (0.006 * Math.sin(p - 2.4) + 0.022 * hic); b.seg1.rotation.x -= w * (0.12 * Math.sin(p - 0.6) + 0.3 * hic); b.seg1.rotation.y += w * 0.18 * Math.sin(p * 0.5); feel(b, w * (0.12 * Math.sin(p - 3.4) - 0.5 * hic), w * 0.05 * Math.sin(p * 0.5)); b.armL.rotation.x -= w * (0.18 * Math.max(0, Math.sin(p)) + 0.6 * hic); b.armR.rotation.x -= w * (0.18 * Math.max(0, Math.sin(p - 0.6)) + 0.6 * hic); brows(b, w * 0.1 * peer, w * 0.008 * hic); open(w * hic); charge = Math.max(charge, w * 0.9 * hic);
  });
  // bunches up, springs, lands front end first, and lets the ground slide by while the back end catches up
  const inch = (amp, len) => (b, t, k, w) => {
    const up = k < 0.5 ? Math.sin((k / 0.5) * Math.PI) : 0, z = k < 0.5 ? -0.5 + ramp01(k, 0, 0.5) : 0.5 - (k - 0.5) / 0.5, land = bump(k, 0.46, 0.56, 0.8), bunch = bump(k, 0.62, 0.88, 1.0001) + bump(k, -0.12, 0, 0.14), p = k * TAU; rig.air += w * up; b.body.position.z += w * len * z; b.body.position.y += w * amp * 0.05 * up; long(b, w * amp * (0.17 * bump(k, 0.04, 0.24, 0.5) - 0.16 * bunch - 0.05 * land)); b.seg3.rotation.x += w * amp * (-0.16 * bump(k, 0, 0.18, 0.36) + 0.14 * bump(k, 0.3, 0.48, 0.7)); b.seg4.rotation.x += w * amp * (0.1 * bunch - 0.1 * up); b.seg2.rotation.x += w * amp * (-0.16 * bunch + 0.14 * up); b.seg1.rotation.x += w * amp * (-0.4 * bunch + 0.36 * bump(k, 0.1, 0.36, 0.7));
    LINE.forEach((n, i) => squish(b, n, w * amp * (0.09 * bunch - 0.05 * up + 0.08 * settle((k + 0.5) % 1, 0.02 + i * 0.03, 2.4, 6)))); b.head.rotation.x += w * amp * (0.16 * land - 0.1 * up + 0.05); step(b, w, 0.5 * amp * Math.max(up, 0.25), p); feel(b, w * amp * (-0.5 * up + 0.5 * land), 0); b.armL.rotation.x -= w * amp * 0.7 * up; b.armR.rotation.x -= w * amp * 0.7 * up; lids(b, w * 0.18 * land); charge = Math.max(charge, w * 0.25 * land);
  };
  rig.clip('walk', inch(0.9, 0.23)); rig.clip('run', inch(1.3, 0.34));
  rig.clip('attack', (b, t, k, w) => { // coils flat, then launches itself like a cork out of a bottle
    const wind = bump(k, 0, 0.3, 0.42), hit = bump(k, 0.36, 0.49, 0.9), air = bump(k, 0.33, 0.45, 0.62), r = settle(k, 0.58, 3.6, 7), sh = Math.sin(t * 60) * bump(k, 0.12, 0.3, 0.38); rig.air += w * air; b.body.position.z += w * (-0.13 * wind + 0.44 * hit); b.body.position.y += w * 0.18 * air; b.body.position.x += w * 0.005 * sh; b.body.rotation.x += w * (-0.12 * wind + 0.26 * hit); LINE.forEach((n, i) => squish(b, n, w * (0.14 * wind - 0.07 * hit + 0.09 * settle(k, 0.58 + i * 0.03, 3.6, 7)))); long(b, w * (-0.26 * wind + 0.2 * hit)); b.seg4.rotation.x += w * (-0.12 * wind + 0.42 * hit); b.head.rotation.x += w * (0.24 * wind - 0.16 * hit + 0.2 * r); b.head.scale.y += w * (-0.12 * wind - 0.13 * bump(k, 0.45, 0.51, 0.62)); b.seg1.rotation.x += w * (0.55 * wind - 0.7 * hit);
    step(b, w, 0.5 * hit, 1.2); lids(b, w * 0.34 * Math.max(wind, hit)); brows(b, w * 0.5 * Math.max(wind, hit), -w * 0.014 * Math.max(wind, hit)); feel(b, w * (0.3 * wind - 1.0 * hit + 0.5 * r), 0); charge = Math.max(charge, w * (0.6 * wind + 1.1 * hit)); open(w * hit); each((q, L) => { b['arm' + L].rotation.x -= w * (0.4 * wind + 0.7 * hit); });
  });
  rig.clip('energy', (b, t, k, w) => { // the bolt inside climbs to the head and wants OUT
    const wind = bump(k, 0, 0.38, 0.51), hit = bump(k, 0.42, 0.54, 0.94), buzz = Math.sin(t * 70) * bump(k, 0.1, 0.44, 0.9), r = settle(k, 0.56, 3, 6); LINE.forEach((n, i) => squish(b, n, w * (0.24 * bump(k, 0.02 + i * 0.085, 0.13 + i * 0.085, 0.29 + i * 0.085) + 0.006 * buzz))); long(b, w * (-0.1 * wind + 0.06 * hit)); b.head.scale.x += w * (0.12 * bump(k, 0.28, 0.44, 0.58) + 0.06 * r); b.head.scale.y += w * (0.12 * bump(k, 0.28, 0.44, 0.58) + 0.06 * r); b.head.position.x += w * 0.005 * buzz; b.head.rotation.x += w * (0.34 * wind - 0.42 * hit); b.seg4.rotation.x += w * (0.1 * wind - 0.26 * hit); b.head.position.y += w * (-0.025 * wind + 0.02 * hit); b.seg1.rotation.x -= w * 0.7 * hit;
    feel(b, w * (0.7 * wind - 0.9 * hit), w * 0.4 * hit); lids(b, w * bump(k, 0.05, 0.36, 0.45)); rig.ow += w * wind; brows(b, w * (0.3 * wind - 0.1 * hit), w * 0.012 * hit); open(w * hit); charge = Math.max(charge, w * Math.max(1.0 * ramp01(k, 0.05, 0.38) * (1 - ramp01(k, 0.55, 0.9)), 1.3 * hit)); each((q, L) => { b['arm' + L].rotation.z += w * q * 0.9 * hit; b['arm' + L].rotation.x -= w * 0.5 * hit; });
  });
  rig.clip('hurt', (b, t, k, w) => { const h = bump(k, 0, 0.16, 1), r = settle(k, 0.05, 4, 4.5); b.body.position.z -= w * 0.13 * h; b.seg4.rotation.x -= w * 0.36 * h; b.head.rotation.x -= w * (0.2 * h + 0.15 * r); b.head.rotation.z += w * 0.3 * r; LINE.forEach((n, i) => { squish(b, n, w * 0.14 * settle(k, 0.04 * i, 4, 5)); b[n].rotation.z += w * 0.1 * settle(k, 0.05 * i, 3, 5); }); lids(b, w * 1.1 * bump(k, 0, 0.08, 0.76)); rig.ow += w * h * 1.5; brows(b, w * -0.35 * h, w * 0.006 * h); feel(b, w * -0.8 * h, w * 0.3 * r); each((q, L) => { b['arm' + L].rotation.x -= w * 0.7 * h; }); charge = Math.max(charge, w * 0.8 * h); });
  rig.clip('faint', (b, t, k, w) => { // the light goes out and it rolls over, booties up
    const tip = ramp01(k, 0.14, 0.58), r = settle(k, 0.58, 3, 7), hop = bump(k, 0.1, 0.32, 0.54); rig.air += w * hop; b.body.rotation.z += w * (2.78 * tip + 0.16 * r); b.body.rotation.x -= w * 0.46 * tip; b.body.position.y += w * 0.05 * hop; b.body.position.x += w * 0.2 * Math.sin(tip * Math.PI * 0.86); b.seg4.rotation.x += w * 0.3 * tip; b.head.rotation.x += w * (0.12 * tip + 0.1 * r); b.head.rotation.y += w * 0.25 * tip; b.seg1.rotation.x -= w * 0.3 * tip; FEET.forEach((f, i) => { b[f].rotation.z -= w * (0.35 * tip - 0.3 * settle(k, 0.55 + i * 0.04, 4, 6)); b[f.replace('L', 'R')].rotation.z += w * (0.35 * tip - 0.3 * settle(k, 0.57 + i * 0.04, 4, 6)); }); each((q, L) => { b['arm' + L].rotation.x -= w * 0.9 * tip; }); lids(b, w * ramp01(k, 0, 0.16)); brows(b, w * -0.3 * tip); feel(b, w * 0.2 * tip, -w * 0.3 * tip); out = Math.max(out, w * ramp01(k, 0.1, 0.55)); charge = Math.max(charge, w * 0.7 * bump(k, 0, 0.06, 0.2));
  });
  rig.clip('happy', (b, t, k, w) => { // wiggles until it sparks
    const e = ramp01(k, 0, 0.1) * (1 - ramp01(k, 0.9, 1)), p = k * TAU * 3, hop = Math.abs(Math.sin(p)); rig.air += w * e * hop; b.seg4.rotation.x -= w * e * 0.12; b.seg4.rotation.z += w * e * 0.18 * Math.sin(p); b.head.rotation.z += w * e * 0.28 * Math.sin(p - 0.7); b.seg2.rotation.y += w * e * 0.28 * Math.sin(p + 1); b.seg1.rotation.y += w * e * 0.5 * Math.sin(p + 0.3); b.seg1.rotation.x -= w * e * 0.4; b.body.position.y += w * e * 0.07 * hop; LINE.forEach((n, i) => squish(b, n, w * e * 0.06 * Math.sin(p * 2 - i))); each((q, L) => { b['arm' + L].rotation.x -= w * e * (1.0 + 0.5 * Math.sin(p * 2)); b['arm' + L].rotation.z += w * q * e * 0.4; }); step(b, w * e, 0.4, p * 2); feel(b, w * e * 0.3 * Math.sin(p * 2 - 1), w * e * 0.25); lids(b, w * bump(k, 0.12, 0.26, 0.92)); rig.joy += w * e; brows(b, w * e * -0.15, w * e * 0.014); open(w * e); charge = Math.max(charge, w * e * 0.75);
  });
  rig.clip('appear', (b, t, k, w) => { const g0 = ramp01(k, 0, 0.42), q = 1 - g0, up = bump(k, 0, 0.22, 0.44), r = settle(k, 0.42, 3.2, 5); rig.air += w * Math.max(q, up); b.body.scale.addScalar(-w * 0.9 * q); b.body.position.y += w * 0.36 * up + w * 0.1 * q; b.body.rotation.x += w * 3 * q; LINE.forEach((n, i) => squish(b, n, w * 0.17 * settle(k, 0.42 + i * 0.04, 3.2, 5))); b.head.scale.y -= w * 0.16 * r; feel(b, w * 0.7 * r, 0); lids(b, w * (1 - ramp01(k, 0.45, 0.6))); brows(b, 0, w * 0.014 * bump(k, 0.5, 0.64, 0.95)); open(w * bump(k, 0.5, 0.64, 0.92)); charge = Math.max(charge, w * bump(k, 0.36, 0.5, 0.95)); });
  rig.clip('sleep', (b, t, k, w) => { const p = (t / 3) * TAU; b.seg4.rotation.x += w * 0.34; b.head.rotation.x += w * (0.22 + 0.03 * Math.sin(p)); b.head.rotation.z += w * 0.12; b.head.position.y -= w * 0.03; b.seg2.rotation.y += w * 0.5; b.seg1.rotation.y += w * 0.8; LINE.forEach((n, i) => squish(b, n, w * 0.03 * Math.sin(p - i * 0.4))); lids(b, w); brows(b, w * -0.12); feel(b, w * 0.55, -w * 0.2); out = Math.max(out, w * (0.55 + 0.15 * Math.sin(p))); });
  stand(s, touch(body, ['ftA_L', 'ftA_R', 'ftB_L', 'ftB_R', 'ftC_L', 'ftC_R'], 8).concat(touch(body, ['head', 'seg1'], 30, true),[['head', 0, 0.235, 0.18], ['head', 0, 0.535, 0.12], ['head', 0.15, 0.4, 0.11], ['head', -0.15, 0.4, 0.11], ['head', 0, 0.4, -0.04], ['seg3', 0, 0.03, -0.12], ['seg3', 0.145, 0.17, -0.12], ['seg3', -0.145, 0.17, -0.12], ['seg3', 0, 0.31, -0.12], ['seg4', 0.15, 0.22, 0.03], ['seg4', -0.15, 0.22, 0.03]]));
  faces(rig, { every: 3.3 });
  const hot = new THREE.Color(2.0, 1.6, 0.7), cold = new THREE.Color(0x2b7f9c); let talk = 0;
  rig.tick((t, dt, r) => {
    if (shell.hull.material !== inside) shell.hull.material = inside; volts += (charge - volts) * Math.min(1, dt * 12); next -= dt; if (next <= 0) { strike(Math.max(0, 0.3 + volts - out)); next = 0.05 + Math.random() * 0.07; } talk += (say - talk) * Math.min(1, dt * 22); const wide = talk > 0.12; r.bones.mouth.scale.setScalar(wide ? 0.001 : 1); r.bones.maw.scale.set(wide ? 0.6 + 0.4 * talk : 0.001, wide ? 0.25 + 0.75 * talk : 0.001, wide ? 1 : 0.001);
    const f = 0.8 + 0.2 * Math.sin(t * 31) * Math.sin(t * 13); boltMat.color.copy(hot).multiplyScalar(f * (0.85 + volts * 0.6)).lerp(cold, Math.min(0.95, out)); aura.material.opacity = Math.max(0, (0.1 + 0.42 * volts) * f * (1 - out)); shell.material.opacity = 0.58 - 0.14 * Math.min(1, volts); charge = out = say = 0;
  });
  return rig;
}
