// Cairnling: beach stones that remember being stacked. One carved rune-eye does the talking, and two brow pebbles do the arguing.
import * as THREE from 'three';
import { Rig, wave, bump, ramp01, ease } from './rig.js';
import { Sculpt, blob, tube, sheet, facing, patch, stroke, mirror, settle, fade, stride } from './sulkie.js';

const C = { quartz: 0xfff4dc, carve: 0x241a3a, rune: 0xffd98a, gold: 0xffc04a, moss: 0x7fb545, mossDark: 0x3f7a48, pink: 0xf0709c };
// every stone is dark where the sea wets it and pale where the wind dries it
const BASE = [0x453c66, 0x6d6592, 0xa39cc4], WAIST = [0xb07a3c, 0xe0b066, 0xffe0a4], HEAD = [0x4f6c9c, 0x86a4cc, 0xc6d9ee], CAP = [0x22344f, 0x3f5c84, 0x7f9cc0], TOP = [0x7c4238, 0xb87460, 0xe6b49c];
const TAU = Math.PI * 2, V = (x, y, z) => new THREE.Vector3(x, y, z);
// deterministic lumps: worn by the sea, never perfect
const worn = (seed, amt) => (p, d) => { const n = Math.sin(d.x * 3.1 + seed) * Math.cos(d.z * 2.7 - seed * 1.7) + 0.6 * Math.sin(d.y * 4.3 + seed * 2.3 + d.x * 2); p.multiplyScalar(1 + n * amt); p.y *= 1 - 0.12 * Math.abs(d.y); };
const wet = (cy, ry, [lo, mid, hi]) => fade((x, y) => (y - cy) / ry, [[-0.85, lo], [-0.1, mid], [0.45, mid], [0.95, hi]]);
/** A quartz vein: a ribbon laid right round a stone, wandering a little. */
const vein = (g, el, wob, w, seed, n = 26) => { const pos = [], id = [], d = V(); for (let j = 0; j <= n; j++) { const ph = (j / n) * TAU, e = el + wob * Math.sin(ph * 2 + seed) + wob * 0.5 * Math.sin(ph * 3 - seed); for (const q of [-1, 1]) { const a = e + q * w * (0.75 + 0.35 * Math.sin(ph * 5 + seed)); g.surf(d.set(Math.cos(a) * Math.sin(ph), Math.sin(a), Math.cos(a) * Math.cos(ph)), 0.003).toArray(pos, pos.length); } } for (let j = 0; j < n; j++) { const a = j * 2; id.push(a, a + 2, a + 1, a + 2, a + 3, a + 1); } const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); o.setIndex(id); o.computeVertexNormals(); return o; };

export function build({ quality = 'med' } = {}) {
  const rig = new Rig({ id: 'cairnling', height: 0.9, radius: 0.36, durs: { walk: 0.56, run: 0.4, attack: 0.8, energy: 1.2, faint: 1.3 } }), s = new Sculpt(rig, quality), hi = quality !== 'low';
  // every stone is its own bone hanging from the body, so the stack can come apart
  s.joint('base', 'body', [0, 0.145, 0]).joint('waist', 'body', [0.012, 0.29, 0.005]).joint('head', 'body', [-0.008, 0.485, 0.012]).joint('cap', 'body', [0.014, 0.672, 0.0]).joint('top', 'body', [-0.02, 0.76, 0.0]);
  s.pair('handL', 'body', [0.285, 0.31, 0.085]).pair('footL', 'body', [0.105, 0.04, 0.115]).joint('chips', 'waist', [0.012, 0.31, 0.005]).joint('moss', 'cap', [0.014, 0.665, -0.08]);
  const headG = blob([-0.008, 0.485, 0.012], [0.212, 0.166, 0.186], { w: 20, h: 13, rot: [0, 0, 0.06], f: worn(2.2, 0.035) }), F = facing(headG, 0, 0.0), HC = [-0.008, 0.485, 0.012];
  s.joint('eye', 'head', F.origin).joint('iris', 'head', HC).joint('lidU', 'head', HC).joint('lidD', 'head', HC).pair('browL', 'head', [0.076, 0.61, 0.186]).joint('sprig', 'top', [-0.02, 0.8, 0]); // iris and lids turn about the middle of the stone, so they slide along it

  const D = { dome: [0.005, 0.15, 0.13] }, almond = (t) => [Math.cos(t), Math.sin(t) * (0.9 + 0.12 * Math.cos(2 * t))];
  s.skin(() => {
    const P = [], add = (geo, color, bone, o) => P.push({ geo, color, bone, ...o }), S = { smooth: true }, flat = { ink: false };
    const base = blob([0, 0.145, 0], [0.205, 0.098, 0.178], { w: 20, h: 11, rot: [0.03, 0.3, -0.05], f: worn(0.4, 0.04) }); add(base, wet(0.145, 0.09, BASE), 'base', S); add(vein(base, 0.34, 0.09, 0.075, 1), C.quartz, 'base', flat);
    const waist = blob([0.012, 0.29, 0.005], [0.132, 0.064, 0.12], { w: 16, h: 9, rot: [-0.04, 0.8, 0.09], f: worn(5.1, 0.04) }); add(waist, wet(0.29, 0.058, WAIST), 'waist', S);
    add(headG, wet(0.485, 0.155, HEAD), 'head', S);
    const cap = blob([0.014, 0.672, 0.0], [0.18, 0.047, 0.16], { w: 18, h: 9, rot: [0.05, 0.4, -0.12], f: worn(3.6, 0.04) }); add(cap, wet(0.672, 0.044, CAP), 'cap', S); add(vein(cap, 0.12, 0.12, 0.11, 4), C.quartz, 'cap', flat);
    const top = blob([-0.02, 0.76, 0.0], [0.076, 0.052, 0.07], { w: 12, h: 8, rot: [0, 0, 0.15], f: worn(7.3, 0.05) }); add(top, wet(0.76, 0.048, TOP), 'top', S); add(vein(top, -0.12, 0.14, 0.17, 2, 16), C.quartz, 'top', flat);
    P.push(...mirror([
      { geo: blob([0.285, 0.31, 0.085], [0.052, 0.064, 0.054], { w: 11, h: 8, rot: [0.2, 0.3, 0.35], f: worn(1.2, 0.05) }), color: wet(0.31, 0.06, BASE), smooth: true, bone: 'handL' },
      { geo: blob([0.282, 0.348, 0.14], [0.021, 0.03, 0.021], { w: 8, h: 6 }), color: C.quartz, bone: 'handL' }, // limpet thumb
      { geo: blob([0.105, 0.04, 0.115], [0.068, 0.0455, 0.08], { w: 12, h: 8, f: worn(4.4, 0.05) }), color: wet(0.04, 0.04, WAIST), smooth: true, bone: 'footL' },
      { geo: blob([0.076, 0.61, 0.186], [0.054, 0.0195, 0.023], { w: 9, h: 6, rot: [0, 0.3, -0.12], f: worn(9.1, 0.05) }), color: C.quartz, bone: 'browL' }, // brow pebbles, hovering
    ]));
    // three chips that never found their place in the stack, going round and round the waist
    for (const [a, r, y, q, c] of [[0.4, 0.185, 0.012, 0.018, TOP[1]], [2.6, 0.175, -0.006, 0.014, C.quartz], [4.5, 0.19, 0.004, 0.016, HEAD[1]]]) add(blob([0.012 + Math.sin(a) * r, 0.352 + y, 0.005 + Math.cos(a) * r], [q, q * 0.75, q * 1.1], { w: 7, h: 5, f: worn(a * 3, 0.07) }), c, 'chips');
    // carved socket, and the lids of stone that close over it
    add(patch(F, 0.142, 0.12, { lift: 0.0025, seg: 28, rings: 1, hole: 0.82, ...D, shape: almond }), C.quartz, 'eye', flat); add(patch(F, 0.127, 0.105, { lift: 0.0045, seg: 28, rings: 3, ...D, shape: almond }), C.carve, 'eye', flat);
    for (const [b, q] of [['lidU', 1], ['lidD', -1]]) add(patch(F, 0.143, 0.112, { lift: 0.021, seg: 24, rings: 3, ...D, shape: (t) => { const [x, y] = almond(t); return [x, q * y > 0 ? y : y * 0.05]; } }), wet(0.485, 0.155, [0x456091, 0x7391bd, 0xaec4e0]), b, S);
    // cracks and flecks give the stones age
    const line = (g, az, el, pts, w, b, c = C.carve) => add(stroke(facing(g, az, el), pts, w, { lift: 0.0025 }), c, b, flat);
    line(base, 0.75, -0.1, [[-0.03, 0.045], [-0.008, 0.012], [-0.022, -0.012], [0.004, -0.045]], [0.003, 0.009, 0.006, 0.001], 'base'); line(waist, 2.4, 0.1, [[-0.03, 0.02], [0.0, 0.004], [0.02, -0.02]], [0.001, 0.007, 0.002], 'waist'); line(cap, 0.5, 0.1, [[-0.02, 0.02], [0, 0.0], [0.008, -0.024]], [0.006, 0.007, 0.001], 'cap');
    for (const [g, b, c, L] of [[headG, 'head', HEAD[0], [[1.5, 0.1, 0.012], [1.25, -0.45, 0.009], [-1.4, 0.35, 0.011], [-1.7, -0.05, 0.008], [2.4, -0.5, 0.01], [-2.3, -0.45, 0.012]]], [waist, 'waist', WAIST[0], [[0.3, 0.2, 0.008], [-0.9, -0.1, 0.006], [2.0, 0.3, 0.007]]]]) for (const [az, el, r] of L) add(patch(facing(g, az, el), r * 1.3, r, { lift: 0.0025, seg: 6 }), c, b, flat);
    // barnacles and limpets
    const cone = (g, az, el, r, b) => { const f = facing(g, az, el), n = f(0, 0, 1).sub(f(0, 0, 0)); const a = f(0, 0, -0.004), e = a.clone().addScaledVector(n, r * 1.1); add(tube([a, e], [r, r * 0.45], { seg: 1, sides: 7, round: false }), C.quartz, b); add(patch(f, r * 0.3, r * 0.3, { lift: r * 1.1 - 0.002, seg: 6 }), 0xa8927c, b, flat); };
    cone(base, 1.5, -0.12, 0.024, 'base'); cone(base, 1.8, -0.2, 0.017, 'base'); cone(base, -2.4, -0.1, 0.021, 'base'); cone(headG, -1.55, -0.32, 0.018, 'head'); cone(headG, -1.85, -0.2, 0.013, 'head');
    // moss hanging off the back of the hat like a fringe nobody has cut
    const strand = (az, len, wid) => { const o = V(0.014 + Math.sin(az) * 0.155, 0.672, Math.cos(az) * 0.138), out = V(Math.sin(az), 0, Math.cos(az)), side = V(Math.cos(az), 0, -Math.sin(az)); return sheet((u, v) => o.clone().addScaledVector(out, 0.028 * Math.sin(Math.min(1, u * 2.4) * Math.PI / 2) + (1 - v * v) * 0.008).addScaledVector(side, v * wid * (0.55 + 0.5 * Math.sin(Math.PI * Math.min(0.97, 0.12 + u * 0.86))) * (u > 0.97 ? 0.2 : 1)).add(V(0, 0.018 - len * u, 0)), 0.006, 3, 2); };
    for (let i = 0; i < 7; i++) add(strand(1.75 + i * 0.47, 0.082 + 0.034 * ((i * 5) % 3) / 2, 0.034), i % 2 ? C.mossDark : C.moss, 'moss');
    // thrift sprig, the only soft thing on it
    const frond = (x, z, h, bend, w) => sheet((u, v) => V(-0.02 + x * u + v * w * Math.sin(Math.PI * Math.pow(u + 0.06, 0.6)), 0.797 + h * u - 0.02 * u * u, z * u + bend * u * u), 0.004, 4, 2);
    add(frond(0.055, 0.03, 0.085, 0.01, 0.0145), C.moss, 'sprig'); add(frond(-0.06, 0.0, 0.07, 0.015, 0.0135), C.moss, 'sprig'); add(frond(0.0, -0.05, 0.075, -0.01, 0.0135), C.mossDark, 'sprig'); add(tube([[-0.02, 0.797, 0], [-0.018, 0.845, 0.004], [-0.008, 0.88, 0.012]], 0.0055, { seg: 3, sides: 4 }), C.moss, 'sprig');
    for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; add(blob([-0.006 + Math.sin(a) * 0.017, 0.893, 0.014 + Math.cos(a) * 0.017], [0.0125, 0.0135, 0.0125], { w: 5, h: 4 }), C.pink, 'sprig'); } add(blob([-0.006, 0.903, 0.014], [0.014, 0.012, 0.014], { w: 6, h: 4 }), 0xffa8c0, 'sprig', flat);
    return P;
  }, { ink: 2.3 });

  // everything that hums: the lens and its chevrons, light in the cracks, and round the back a carved border of twelve waves, eleven tall and one small
  const rune = s.skin(() => {
    const P = [], lens = (t) => { const c = Math.cos(t), q = Math.sin(t), r = 1 / (Math.abs(c) ** 1.25 + Math.abs(q) ** 1.25) ** 0.8; return [c * r, q * r]; }, o = F(0, 0), far = (x, y) => Math.hypot((x - o.x) / 0.056, (y - o.y) / 0.084);
    P.push({ geo: patch(F, 0.056, 0.084, { lift: 0.0095, seg: 24, rings: 3, ...D, shape: lens }), color: fade(far, [[0.3, 0xfffbe8], [0.62, 0xffdf7a], [0.98, 0xf5922c]]), smooth: true, bone: 'iris' }, { geo: patch(F, 0.0185, 0.03, { lift: 0.0125, seg: 14, ...D }), color: 0x34162a, bone: 'iris' }, { geo: patch(F, 0.0125, 0.0125, { x: -0.013, y: 0.018, lift: 0.0145, seg: 9, ...D }), color: 0xffffff, bone: 'iris' }, { geo: patch(F, 0.006, 0.006, { x: 0.012, y: -0.02, lift: 0.0145, seg: 6, ...D }), color: 0xffffff, bone: 'iris' });
    for (const q of [-1, 1]) P.push({ geo: stroke(F, [[0.066 * q, 0.052], [0.102 * q, 0.0], [0.066 * q, -0.052]], [0.004, 0.0165, 0.004], { lift: 0.0072, seg: 6, ...D }), color: C.gold, bone: 'eye' });
    const crack = (g, az, el, pts, w, bone) => P.push({ geo: stroke(facing(g, az, el), pts, w, { lift: 0.004 }), color: C.gold, bone });
    crack(headG, 0.95, 0.05, [[-0.03, 0.0], [0.0, 0.016], [0.022, 0.002], [0.056, 0.022]], [0.008, 0.008, 0.007, 0.001], 'head'); crack(headG, 1.02, 0.12, [[0.0, 0.0], [0.014, 0.026], [0.01, 0.046]], [0.006, 0.005, 0.001], 'head'); crack(headG, -0.98, -0.12, [[0.034, 0.012], [0.004, -0.004], [-0.014, 0.012], [-0.05, 0.0]], [0.008, 0.008, 0.006, 0.001], 'head');
    for (let i = 0; i < 12; i++) { // a running border from one side of the stone round to the other
      const h = i === 7 ? 0.45 : 1, f = facing(headG, Math.PI + (5.5 - i) * 0.262, 0.0); P.push({ geo: stroke(f, [[-0.031, -0.02], [-0.014, -0.014], [0.0, 0.012 * h], [0.012, 0.03 * h], [0.026, 0.022 * h], [0.021, 0.006 * h]], [0.007, 0.0145, 0.0135, 0.0105, 0.007, 0.002], { lift: 0.004, seg: 8 }), color: C.gold, bone: 'head' });
    }
    for (const y of [-0.036, 0.05]) for (let i = 0; i < 5; i++) { const f = facing(headG, Math.PI + (2 - i) * 0.6, y > 0 ? 0.33 : -0.24); P.push({ geo: stroke(f, [[-0.052, 0], [0, 0.001], [0.052, 0]], [0.002, 0.006, 0.002], { lift: 0.004, seg: 4 }), color: C.gold, bone: 'head' }); }
    return P;
  }, { ink: 0, unlit: true });

  // echo rings humming in the gaps between stones
  const ringG = new THREE.RingGeometry(0.07, 0.125, hi ? 28 : 18, 1); ringG.rotateX(-Math.PI / 2);
  const rings = [['waist', -0.072, 1.15], ['head', -0.15, 0.85], ['cap', -0.05, 1.0]].map(([b, y, sc]) => { const m = rig.glow(b, ringG.clone(), C.rune, { transparent: true, opacity: 0.0, side: THREE.DoubleSide, forceSinglePass: true, blending: THREE.AdditiveBlending, depthWrite: false }); m.position.y = y; m.scale.setScalar(sc); m.userData.sc = sc; return m; });

  rig.anchor('mouth', 'head', 0, 0, 0.18); rig.anchor('chest', 'waist', 0, 0.02, 0.14); rig.anchor('head', 'cap', 0, 0.12, 0); rig.anchor('feet', 'body');

  const STACK = ['base', 'waist', 'head', 'cap', 'top'], each = (fn) => { fn(1, 'L'); fn(-1, 'R'); };
  let gap = 0, power = 0, dull = 0, up = 0, low = 0; // how far apart the stones float; how hard the rune burns; how dead it is; the two lids
  const lift = (b, g) => { STACK.forEach((n, i) => { b[n].position.y += g * i * 0.036; }); b.handL.position.y += g * 0.05; b.handR.position.y += g * 0.05; gap = Math.max(gap, g); };
  const hands = (b, x, y, z) => each((q, L) => { b['hand' + L].position.x += q * x; b['hand' + L].position.y += y; b['hand' + L].position.z += z; });
  const look = (b, x, y) => { b.iris.rotation.y += x * 0.16; b.iris.rotation.x -= y * 0.1; };
  const lids = (u, d) => { up += u; low += d; }; // 0 open .. 1 shut
  const brows = (b, tilt, y = 0) => each((q, L) => { b['brow' + L].rotation.z += q * tilt; b['brow' + L].position.y += y; });
  const hover = (b, t, w, a = 1) => STACK.forEach((n, i) => { b[n].position.y += w * a * 0.006 * wave(t, 1 / 2.4, -i * 0.8); b[n].rotation.y += w * a * 0.05 * (i % 2 ? 1 : -1) * wave(t, 1 / 4.8, i); });
  rig.clip('idle', (b, t, k, w) => { // looks about in jumps, the way stones would; now and then the hat slips and gets put back
    lift(b, w * (0.42 + 0.14 * wave(t, 1 / 2.4))); hover(b, t, w); const slip = bump((t * 0.115) % 1, 0.7, 0.86, 0.9); b.cap.rotation.z += w * (0.05 * wave(t, 1 / 4.8, 1) - 0.2 * slip); b.cap.position.x += w * 0.03 * slip; b.top.position.x += w * 0.035 * slip; b.top.rotation.z -= w * 0.3 * slip; b.head.rotation.z += w * 0.035 * wave(t, 1 / 4.8);
    const g = Math.floor(t / 1.4), e = ease(Math.min(1, (t % 1.4) * 5)), h = (i) => [Math.sin(i * 12.9), Math.cos(i * 7.3)], p = h(g - 1), q = h(g), x = p[0] + (q[0] - p[0]) * e, y = p[1] + (q[1] - p[1]) * e; look(b, w * x, w * (0.7 * y + 0.8 * slip)); b.head.rotation.y += w * 0.12 * x; brows(b, w * (0.1 * wave(t, 1 / 4.8, 2) - 0.25 * slip), w * (0.004 * y + 0.012 * slip + 0.003 * wave(t, 1 / 2.4, -2)));
    each((qq, L) => { const c = b['hand' + L]; c.position.y += w * 0.016 * wave(t, 1 / 2.4, qq > 0 ? -1 : -1.6); c.rotation.y += w * qq * 0.25 * wave(t, 1 / 4.8); }); b.handR.position.y += w * 0.2 * slip; b.handR.position.x += w * 0.09 * slip; b.moss.rotation.x += w * 0.06 * wave(t, 1 / 2.4, -1.5);
  });
  const shuffle = (amp, dur, v) => (b, t, k, w) => { // short quick steps, each stone a beat behind the one below, like a waiter with too many plates
    const p = k * TAU, a = Math.sin(p); [['footL', 0], ['footR', 0.5]].forEach(([n, ph]) => { const [z, y, u] = stride(k + ph, 0.56, v * dur * 0.56, 0.06 * amp); b[n].position.z += w * z; b[n].position.y += w * y; b[n].rotation.x += w * 0.5 * Math.sin(Math.PI * u) * (1 - u); });
    lift(b, w * (0.35 + 0.3 * amp * Math.abs(Math.cos(p)))); STACK.forEach((n, i) => { b[n].position.x += w * amp * 0.014 * i * Math.sin(p - i * 0.55); b[n].rotation.z -= w * amp * 0.08 * Math.sin(p - i * 0.55); b[n].position.z += w * amp * 0.012 * i * (amp > 1 ? 1 : 0.4); b[n].rotation.x += w * 0.05 * amp; b[n].position.y += w * 0.012 * amp * Math.abs(Math.sin(p - i * 0.4)); });
    b.handL.position.z -= w * 0.08 * amp * a; b.handR.position.z += w * 0.08 * amp * a; b.handL.position.y += w * 0.03 * Math.abs(a); look(b, 0, w * -0.2); brows(b, w * 0.12 * amp); b.moss.rotation.x += w * (0.12 * amp + 0.1 * Math.sin(p * 2)); b.moss.rotation.z += w * 0.12 * Math.sin(p - 2);
  };
  rig.clip('walk', shuffle(0.9, 0.56, 0.95)); rig.clip('run', shuffle(1.6, 0.4, 2.0));
  rig.clip('attack', (b, t, k, w) => { // cocks the whole stack back and whips it, stone by stone
    const wind = bump(k, 0, 0.3, 0.43), r = settle(k, 0.58, 3, 7); lift(b, w * (0.25 + 0.5 * wind)); b.body.position.z += w * (-0.08 * wind + 0.13 * bump(k, 0.38, 0.53, 0.9));
    STACK.forEach((n, i) => { const h = bump(k, 0.34 + i * 0.022, 0.48 + i * 0.022, 0.86); b[n].position.z += w * i * (-0.05 * wind + 0.13 * h); b[n].position.y -= w * i * i * 0.012 * h; b[n].rotation.x += w * (-0.12 * wind * i * 0.5 + 0.32 * h * i * 0.4 + 0.12 * r); b[n].rotation.y += w * (i % 2 ? 1 : -1) * (0.6 * wind + 1.2 * h) * 0.25 * i * (n === 'head' ? 0.25 : 1); });
    const pL = bump(k, 0.32, 0.46, 0.7), pR = bump(k, 0.4, 0.54, 0.8), hit = Math.max(pL, pR); b.handL.position.z += w * (-0.14 * wind + 0.46 * pL); b.handR.position.z += w * (-0.14 * wind + 0.46 * pR); b.handL.position.x += w * (0.05 * wind - 0.13 * pL); b.handR.position.x -= w * (0.05 * wind - 0.13 * pR); b.handL.scale.addScalar(w * 0.35 * pL); b.handR.scale.addScalar(w * 0.35 * pR);
    lids(w * 0.4 * Math.max(wind, hit), w * 0.16 * Math.max(wind, hit)); brows(b, w * 0.6 * Math.max(wind, hit), -w * 0.012 * Math.max(wind, hit)); b.cap.rotation.x += w * 0.25 * wind; b.moss.rotation.x += w * (-0.4 * wind + 0.8 * hit); power = Math.max(power, w * Math.max(wind, hit * 0.8));
  });
  rig.clip('energy', (b, t, k, w) => { // stones fly into orbit, the rune opens wide
    const rise = ramp01(k, 0.05, 0.4) * (1 - ramp01(k, 0.76, 0.95)), hit = bump(k, 0.42, 0.54, 0.92), r = settle(k, 0.9, 3, 9); lift(b, w * 1.5 * rise); b.head.scale.addScalar(w * 0.1 * hit); b.eye.scale.addScalar(w * 0.1 * hit); b.iris.scale.addScalar(w * 0.05 * hit); b.head.position.z += w * 0.06 * hit; b.head.rotation.x -= w * 0.1 * hit;
    ['waist', 'cap', 'top'].forEach((n, i) => { const a = k * TAU; b[n].rotation.y += w * (i % 2 ? -1 : 1) * TAU * ramp01(k, 0.05, 0.92); b[n].position.x += w * 0.045 * rise * Math.sin(a * 2 + i * 2); b[n].position.z += w * 0.045 * rise * Math.cos(a * 2 + i * 2); });
    const o = ramp01(k, 0.05, 0.9) * TAU, rad = 0.05 * rise; hands(b, w * rad, w * 0.17 * rise, 0); b.handL.position.z += w * 0.2 * rise * Math.sin(o); b.handR.position.z -= w * 0.2 * rise * Math.sin(o); b.chips.scale.addScalar(w * 0.55 * rise); b.chips.rotation.y += w * TAU * 1.5 * ramp01(k, 0.05, 0.95); b.sprig.rotation.z += w * 0.3 * Math.sin(t * 30) * rise; b.moss.rotation.x += w * 0.7 * rise;
    lids(w * 0.6 * bump(k, 0.05, 0.3, 0.44), w * 0.4 * bump(k, 0.05, 0.3, 0.44)); brows(b, w * (0.3 * bump(k, 0.05, 0.3, 0.44) - 0.25 * hit), w * 0.035 * hit); power = Math.max(power, w * Math.max(rise * 0.7, hit)); b.body.position.y -= w * 0.004 * Math.max(0, r);
  });
  rig.clip('hurt', (b, t, k, w) => { const h = bump(k, 0, 0.16, 1), r = settle(k, 0.06, 3.4, 5); lift(b, w * 0.7 * h); STACK.forEach((n, i) => { b[n].position.x += w * (i % 2 ? 1 : -1) * 0.05 * h; b[n].position.z -= w * 0.035 * i * h; b[n].rotation.z += w * (i % 2 ? -1 : 1) * (0.22 * h + 0.16 * r); }); hands(b, w * 0.09 * h, w * 0.1 * h, -w * 0.05 * h); const c = w * bump(k, 0, 0.1, 0.8); lids(c * 0.98, c * 0.98); brows(b, w * -0.5 * h, w * 0.012 * h); b.chips.scale.addScalar(w * 0.4 * h); b.moss.rotation.x += w * 0.7 * r; });
  rig.clip('faint', (b, t, k, w) => { // the hum stops; it becomes a heap of stones
    const q = (a, c) => { const x = Math.min(1, Math.max(0, (k - a) / (c - a))); return x * x; }, r = settle(k, 0.62, 3.5, 9), dead = ramp01(k, 0, 0.3); lift(b, w * 0.4 * (1 - dead));
    const f = q(0.2, 0.6), g = ramp01(k, 0.2, 0.75); b.waist.position.y -= w * 0.216 * f; b.waist.position.x -= w * 0.215 * g; b.waist.position.z -= w * 0.09 * g; b.waist.rotation.z += w * 0.22 * g; b.head.position.y -= w * (0.2 * f - 0.02 * r); b.head.position.z += w * 0.09 * g; b.head.rotation.z += w * (0.42 * g + 0.1 * r); b.head.rotation.x += w * 0.14 * g;
    b.cap.position.y -= w * 0.542 * q(0.25, 0.68); b.cap.position.x += w * 0.27 * g; b.cap.position.z += w * 0.05 * g; b.cap.rotation.z -= w * (0.35 * g + 0.1 * r); b.top.position.y -= w * 0.69 * q(0.28, 0.74); b.top.position.x -= w * 0.18 * g; b.top.position.z += w * 0.3 * g; b.top.rotation.z += w * (1.75 * g + 0.2 * settle(k, 0.72, 3, 8)); hands(b, w * 0.03 * g, -w * 0.252 * f, w * 0.09 * g); b.chips.position.y -= w * 0.1 * f; b.chips.scale.addScalar(-w * 0.9 * g); b.moss.rotation.x -= w * 0.5 * g;
    lids(w * ramp01(k, 0.05, 0.28), w * ramp01(k, 0.05, 0.28)); brows(b, w * -0.35 * dead, w * (0.01 * dead - 0.035 * f)); dull = Math.max(dull, w * dead);
  });
  rig.clip('happy', (b, t, k, w) => { // juggles itself
    const e = ramp01(k, 0, 0.12) * (1 - ramp01(k, 0.88, 1)), p = k * TAU * 3; lift(b, w * e * (0.55 + 0.4 * Math.sin(p))); STACK.forEach((n, i) => { b[n].position.y += w * e * 0.03 * Math.max(0, Math.sin(p - i * 0.7)); b[n].rotation.z += w * e * 0.12 * Math.sin(p * 0.5 - i * 0.6); }); b.top.position.y += w * e * 0.12 * Math.abs(Math.sin(p * 0.5)); b.top.rotation.y += w * k * TAU * 2; const hop = Math.max(0, Math.sin(p)); each((q, L) => { b['foot' + L].position.y += w * e * 0.045 * hop; }); b.body.position.y += w * e * 0.02 * hop; hands(b, w * e * -0.02, w * e * (0.2 + 0.05 * Math.sin(p * 2)), w * e * 0.03); lids(0, w * e * 0.58); brows(b, w * e * -0.22, w * e * (0.014 + 0.012 * hop)); look(b, 0, w * e * 0.9); b.moss.rotation.x += w * e * 0.4 * Math.sin(p - 1); b.chips.rotation.y += w * k * TAU; power = Math.max(power, w * e * 0.4); });
  rig.clip('appear', (b, t, k, w) => { // stones drop in one at a time and settle with a clack
    STACK.forEach((n, i) => { const a = 0.04 + i * 0.12, g = Math.min(1, Math.max(0, (k - a) / 0.2)), q = 1 - g * g, r = settle(k, a + 0.2, 4, 14); b[n].position.y += w * (q * 0.75 - 0.03 * r); b[n].scale.addScalar(-w * (k < a ? 0.98 : 0.35 * q)); b[n].rotation.z += w * (q * (i % 2 ? 1 : -1) * 0.8 + 0.18 * r); }); const h = 1 - ramp01(k, 0.6, 0.82); hands(b, w * 0.2 * h, 0, 0); each((q, L) => { b['hand' + L].scale.addScalar(-w * 0.95 * h); }); lids(w * (1 - ramp01(k, 0.7, 0.84)), w * (1 - ramp01(k, 0.7, 0.84))); brows(b, 0, w * 0.03 * bump(k, 0.7, 0.8, 1)); b.moss.rotation.x += w * 0.6 * settle(k, 0.6, 3, 8); power = Math.max(power, w * bump(k, 0.7, 0.85, 1)); });
  rig.clip('sleep', (b, t, k, w) => { const br = wave(t, 1 / 3); lift(b, w * (0.05 + 0.05 * br)); b.head.rotation.x += w * 0.1; b.cap.rotation.x += w * 0.16; b.cap.position.z += w * 0.03; b.top.rotation.z += w * 0.2; hands(b, -w * 0.03, -w * 0.2, w * 0.05); lids(w * 0.98, w * 0.98); brows(b, w * -0.2, -w * 0.006); dull = Math.max(dull, w * 0.5); b.chips.scale.addScalar(-w * 0.3); });

  const hot = new THREE.Color(1.25, 1.15, 1.05), dim = new THREE.Color(0x4a3a52), seed = Math.random() * 4; let pw = 0, op = 0, off = 0;
  rig.tick((t, dt, r) => {
    const B = r.bones, x = (t + seed) % 4.1, bl = x < 0.18 ? Math.sin((x / 0.18) * Math.PI) : 0, U = Math.min(1, Math.max(bl, up)), L = Math.min(1, Math.max(bl, low)); // lids ride up over the brow of the stone when open, and vanish there
    for (const [n, q, sg] of [['lidU', U, -1], ['lidD', L, 1]]) { B[n].rotation.x += sg * 0.5 * (1 - q); B[n].scale.multiplyScalar(q < 0.02 ? 0.001 : 0.985 + 0.015 * q); }
    B.chips.rotation.y += t * 0.7; B.sprig.rotation.z += 0.06 * wave(t, 0.7); pw += (power - pw) * Math.min(1, dt * 14); off += (dull - off) * Math.min(1, dt * 14); const beat = 0.8 + 0.2 * wave(t, 0.6); rune.material.color.copy(hot).multiplyScalar(beat + pw * 0.5).lerp(dim, off);
    op += (gap - op) * Math.min(1, dt * 12); rings.forEach((m, i) => { const f = (t * 0.7 + i * 0.33) % 1; m.material.opacity = Math.min(0.75, op * 0.55) * (1 - f) * (1 - off); m.scale.setScalar(m.userData.sc * (0.75 + f * 0.75)); m.visible = m.material.opacity > 0.01; });
    gap = power = dull = up = low = 0;
  });
  return rig;
}
