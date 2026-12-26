// Mizzle: a whale calf that is mostly a small rain cloud. It has a face, two flippers and a tail, and the middle has not made up its mind yet.
// It rains when it is thinking. Also keeps the rain and the way of swimming that it will still have when it is the size of a ship (cumulorca.js).
import * as THREE from 'three';
import { glow } from '../core/toon.js';
import { Rig, wave, bump, ramp01 } from './rig.js';
import { Sculpt, blob, tube, sheet, facing, patch, stroke, eye, lidLines, faceBones, faces, mirror, settle, fade, boltGeometry, stand, touch } from './sulkie.js';
import { billow } from './gait.js';

export const W = { back: 0x59608f, dark: 0x3d436e, side: 0x8389b6, chin: 0xf0ecf4, storm: 0x747ba8, mist: 0xbcc4e0, cloud: 0xf5f7fc, ink: 0x1c1c33, water: 0xaef0ff, bolt: 0xffe27a };
const TAU = Math.PI * 2, V = (x, y, z) => new THREE.Vector3(x, y, z), clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const rnd = (n) => { const x = Math.sin(n * 91.7 + 4.3) * 43758.5453; return x - Math.floor(x); };

/** Rain that falls out of the creature and ends at its feet. from(i) -> [x, y, z] where drop i starts. Returns { fall, hush } to be moved on every frame: hush 1 rains, 0 has stopped. */
export function rainfall(rig, bone, N, from, w = 0.006, len = 0.09) {
  const p = [], f = [], id = []; for (let i = 0; i < N; i++) { const [x, y, z] = from(i), h = len * (0.7 + 0.8 * rnd(i * 11)), q = w * (0.8 + 0.5 * rnd(i * 13)); for (const [dx, dz] of [[1, 0], [0, 1]]) { const b = p.length / 3; for (const [a, k] of [[-1, 0], [1, 0], [0, 1]]) { p.push(x + a * dx * q, y + k * h, z + a * dz * q); f.push(rnd(i * 17), y); } id.push(b, b + 1, b + 2); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('aFall', new THREE.Float32BufferAttribute(f, 2)); g.setIndex(id);
  const m = glow(0xc4f2ff, { transparent: true, opacity: 0.85, side: THREE.DoubleSide, forceSinglePass: true, depthWrite: false }), fall = { value: rnd(N) }, hush = { value: 1 };
  m.onBeforeCompile = (s) => { s.uniforms.uRain = fall; s.uniforms.uHush = hush; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aFall; uniform float uRain; uniform float uHush;').replace('#include <begin_vertex>', '#include <begin_vertex>\nfloat fk = fract(aFall.x + uRain * (0.75 + 0.5 * aFall.x)); transformed.y -= fk * fk * aFall.y; transformed.y = mix(-0.5, transformed.y, step(aFall.x, uHush));'); };
  m.customProgramCacheKey = () => 'mizzle-rain'; const o = new THREE.Mesh(g, m); o.frustumCulled = false; rig.bones[bone].add(o); return { fall, hush, mesh: o };
}
/** A whale swims up and down, not from side to side: the wave starts behind the eyes and is largest at the tail. */
export const undulate = (b, names, p, a) => names.forEach((n, i) => { b[n].rotation.x += a * (0.35 + 0.4 * i) * Math.sin(p - i * 0.85); });

export function build({ quality = 'med' } = {}) {
  const rig = new Rig({ id: 'mizzle', height: 0.7, radius: 0.42, durs: { idle: 5, walk: 1.3, run: 0.8, attack: 0.95, energy: 1.5, hurt: 0.6, faint: 1.8, happy: 1.7, appear: 1.4, sleep: 4 } }), s = new Sculpt(rig, quality), hi = quality !== 'low';
  s.joint('core', 'body', [0, 0.38, -0.04]).joint('head', 'core', [0, 0.38, 0.08]).joint('curl', 'head', [0, 0.53, 0.2]).joint('spout', 'head', [0, 0.545, 0.07]).joint('gape', 'head', [0, 0.27, 0.4]).joint('puffT', 'core', [0, 0.46, -0.08]).joint('puffB', 'core', [0, 0.3, -0.1]);
  const TAIL = s.chain('tail', 'core', [[0, 0.38, -0.24], [0, 0.42, -0.38], [0, 0.49, -0.5]]); s.pair('flipL1', 'core', [0.17, 0.3, 0.1]).pair('flipL2', 'flipL1', [0.29, 0.23, 0.05]);
  const headG = blob([0, 0.375, 0.17], [0.2, 0.185, 0.25], { w: 18, h: 12, f: (p, d) => { p.x *= 1 + 0.12 * Math.max(0, -d.y) * Math.max(0, d.z + 0.3); p.y *= d.y < 0 ? 1.04 : 1 - 0.12 * Math.max(0, d.z); p.z *= 1 + 0.06 * Math.max(0, -d.y); } }), eL = facing(headG, 0.64, 0.09), eR = facing(headG, -0.64, 0.09), M = facing(headG, 0, -0.3);
  faceBones(s, 'head', eL, eR, 0.64, [0.0, 0.085]);

  const top = billow(blob, [0, 0.43, -0.09], [[0, 0.05, 0, 0.19], [0.14, 0.0, 0.04, 0.125], [-0.14, 0.02, 0.02, 0.13], [0.03, 0.14, -0.05, 0.13], [-0.08, 0.1, 0.1, 0.105], [0.1, 0.09, 0.08, 0.09], [0.05, 0.02, -0.17, 0.13], [-0.09, 0.03, -0.14, 0.13]], hi ? 20 : 14, hi ? 13 : 9), low = billow(blob, [0, 0.28, -0.09], [[0, 0, 0, 0.15], [0.13, 0.01, 0.02, 0.1], [-0.13, 0.01, 0.03, 0.1], [0.05, -0.03, -0.12, 0.1], [-0.07, -0.02, -0.1, 0.1], [0, -0.05, 0.05, 0.1]], hi ? 16 : 12, 8);
  const body = s.skin(() => {
    const P = [], add = (geo, color, bone, o) => P.push({ geo, color, bone, ...o }), S = { smooth: true };
    add(headG, fade((x, y, z) => y + 0.03 * Math.cos(x * 14) - 0.22 * Math.max(0, z - 0.3), [[0.26, W.chin], [0.3, W.chin], [0.335, W.side], [0.44, W.back]]), 'head', S);
    add(top, top.shade(W.storm, W.mist, W.cloud), 'puffT', S); add(low, low.shade(0x565d8c, W.storm, W.mist), 'puffB', S);
    P.push({ geo: tube([[0, 0.37, -0.18], [0, 0.39, -0.32], [0, 0.45, -0.45], [0, 0.5, -0.53]], [0.125, 0.085, 0.045, 0.03], { seg: 7, sides: 9, up: [1, 0, 0] }), color: fade((x, y, z) => y + z * 0.35, [[0.22, W.side], [0.29, W.back]]), chain: ['core', ...TAIL], ...S });
    const c2 = billow(blob, [0, 0.4, -0.3], [[0, 0, 0, 0.09], [0.06, 0.03, 0.02, 0.06], [-0.06, 0.02, 0, 0.065], [0, 0.05, -0.02, 0.06]], 10, 7); add(c2, c2.shade(W.storm, W.mist, W.cloud), 'tail1', S);
    // a curl of cloud on the forehead that will not lie down
    P.push({ geo: tube([[0, 0.5, 0.17], [0.0, 0.575, 0.2], [0.012, 0.61, 0.265], [0.0, 0.575, 0.315], [-0.008, 0.545, 0.29]], [0.05, 0.045, 0.034, 0.024, 0.012], { seg: 9, sides: 7, up: [1, 0, 0] }), color: fade((x, y) => y, [[0.5, W.mist], [0.57, W.cloud]]), bone: 'curl', ...S });
    P.push(...mirror([
      { geo: sheet((u, v) => { const w = 0.075 * Math.sin(Math.PI * Math.pow(0.16 + 0.8 * u, 0.8)) * (1 + (v > 0 ? 0.16 * Math.abs(Math.sin(u * 11)) : 0)); return V(0.15 + 0.29 * u, 0.315 - 0.13 * u - 0.05 * u * u + 0.02 * (1 - v * v), 0.11 - 0.1 * u * u + v * w); }, 0.018, 7, 4), color: fade((x) => x, [[0.2, W.back], [0.36, W.side], [0.44, W.cloud]]), chain: ['core', 'flipL1', 'flipL2'], ...S },
      { geo: sheet((u, v) => { const w = 0.075 * Math.sin(Math.PI * Math.pow(0.24 + 0.72 * u, 0.9)); return V(0.012 + 0.2 * u, 0.505 + 0.05 * u - 0.03 * u * u + 0.01 * (1 - v * v), -0.52 - 0.08 * u - v * w + 0.03 * u * u); }, 0.014, 5, 3), color: fade((x) => x, [[0.04, W.back], [0.14, W.side], [0.21, W.cloud]]), bone: 'tail3', ...S },
      { geo: patch(facing(headG, 1.0, -0.34), 0.026, 0.017, { lift: 0.003, seg: 10 }), color: 0xf2a6bb, bone: 'head', ink: false },
      ...[[1.25, 0.42, 0.012], [1.42, 0.16, 0.009], [1.12, 0.62, 0.008]].map(([a, e, r]) => ({ geo: patch(facing(headG, a, e), r, r, { lift: 0.003, seg: 7 }), color: W.mist, bone: 'head', ink: false })),
      ...[0.026, 0.066].map((x) => ({ geo: stroke(M, [[x, -0.055], [x * 1.1, -0.1], [x * 1.05, -0.145]], [0.002, 0.007, 0.002], { lift: 0.003, seg: 5 }), color: 0xb9b2cf, bone: 'head', ink: false })),
    ]));
    for (const [q, f, L] of [[1, eL, 'L'], [-1, eR, 'R']]) { P.push(...eye(f, 'eye' + L, { rx: 0.044, ry: 0.052, iris: 0x2c3a78, low: 0x8fd8f0, pupil: 0x11142c, ps: 0.58, rim: 0.005, dome: 0.011, glint: 1.15 }), ...lidLines(f, q, 0.047, 0.05, { color: W.ink, w: 0.011 }), { geo: stroke(f, [[-0.024, 0.076], [0, 0.088], [0.026, 0.078]].map(([x, y]) => [x * q, y]), [0.004, 0.013, 0.004], { lift: 0.008, seg: 6 }), color: W.dark, bone: 'brow' + L, ink: false }); }
    add(stroke(M, [[-0.165, 0.055], [-0.13, 0.012], [-0.07, -0.022], [0, -0.034], [0.07, -0.022], [0.13, 0.012], [0.165, 0.055]], [0.003, 0.008, 0.009, 0.009, 0.009, 0.008, 0.003], { lift: 0.004, seg: 18 }), W.ink, 'head', { ink: false });
    add(patch(M, 0.06, 0.042, { y: -0.05, lift: 0.006, seg: 16 }), W.ink, 'gape', { ink: false }); add(patch(M, 0.04, 0.02, { y: -0.068, lift: 0.009, seg: 12 }), 0xf08fa4, 'gape', { ink: false });
    return P;
  }, { ink: 2.2 });

  // the spout: a small palm tree of water
  const jet = s.skin(() => [{ geo: tube([[0, 0.54, 0.07], [0, 0.66, 0.06], [0, 0.78, 0.055]], [0.014, 0.02, 0.026], { seg: 3, sides: 6 }), color: W.water, bone: 'spout' }, ...Array.from({ length: 6 }, (_, i) => { const a = (i / 6) * TAU, r = (k) => [Math.sin(a) * k, 0, Math.cos(a) * k], q = (k, y) => { const [x, , z] = r(k); return [x, y, 0.055 + z]; }; return [{ geo: tube([q(0, 0.77), q(0.06, 0.82), q(0.115, 0.79), q(0.14, 0.7)], [0.02, 0.017, 0.013, 0.003], { seg: 5, sides: 5 }), color: 0xd9fbff, bone: 'spout' }, { geo: blob(q(0.145, 0.655), [0.012, 0.02, 0.012], { w: 5, h: 4 }), color: W.water, bone: 'spout' }]; }).flat()], { ink: 1.6, inkColor: 0x3a5a90, unlit: true });
  const rain = rainfall(rig, 'body', hi ? 34 : 20, (i) => { const a = rnd(i * 3) * TAU, r = 0.2 * Math.sqrt(rnd(i * 5)); return [Math.sin(a) * r, 0.24, -0.09 + Math.cos(a) * r]; });
  const boltG = boltGeometry(3, 6), bolt = new THREE.Mesh(boltG, glow(W.bolt, { side: THREE.DoubleSide })); bolt.frustumCulled = false; rig.bones.body.add(bolt);
  const zap = () => { for (let k = 0; k < 3; k++) { const x0 = (k - 1) * 0.1, x1 = x0 + (Math.random() - 0.5) * 0.24; for (let i = 0; i < 6; i++) { const u = i / 5; boltG.put(k, i, x0 + (x1 - x0) * u + (i % 2 ? 0.03 : -0.03) * (i > 0 && i < 5), 0.24 * (1 - u) + 0.005, -0.08 + 0.02 * k, 0.012 * (1 - 0.6 * u)); } } boltG.done(); }; zap();

  rig.anchor('mouth', 'head', 0, -0.06, 0.36); rig.anchor('chest', 'core', 0, 0.02, 0.2); rig.anchor('head', 'head', 0, 0.26, 0.1); rig.anchor('feet', 'body');
  const each = (fn) => { fn(1, 'L'); fn(-1, 'R'); }, ask = { gape: 0, spout: 0, dry: 0, zap: 0, dark: 0 }, more = (k, x) => { ask[k] = Math.max(ask[k], x); };
  const flip = (b, up, back = 0, tip = up * 0.6) => each((q, L) => { b['flip' + L + '1'].rotation.z += q * up; b['flip' + L + '1'].rotation.y += q * back; b['flip' + L + '2'].rotation.z += q * tip; }), puff = (b, t, l = t) => { b.puffT.scale.addScalar(t); b.puffB.scale.addScalar(l); }, lids = (b, a) => each((q, L) => { b['eye' + L].scale.y -= a; }), brows = (b, y, z) => each((q, L) => { b['brow' + L].position.y += y; b['brow' + L].rotation.z += q * z; });
  const swim = (b, w, p, a) => { undulate(b, TAIL, p, w * a); b.head.rotation.x += w * a * -0.25 * Math.sin(p + 0.6); b.body.position.y += w * a * 0.06 * Math.sin(p - 0.4); b.core.rotation.x += w * a * 0.14 * Math.cos(p - 0.4); };
  rig.clip('idle', (b, t, k, w) => { // treads the air, looks about for its mother, gets an idea, and rains a little
    const p = t * TAU / 2.5; swim(b, w, p, 0.45); flip(b, w * 0.2 * Math.sin(p - 0.6), w * 0.14 * Math.cos(p)); const look = bump(k, 0.08, 0.2, 0.36) - bump(k, 0.36, 0.48, 0.62), idea = bump(k, 0.66, 0.78, 0.97); b.head.rotation.y += w * 0.4 * look; b.core.rotation.y += w * 0.12 * look; b.head.rotation.z += w * 0.1 * look; b.head.rotation.x -= w * 0.16 * idea; brows(b, w * (0.006 * Math.abs(look) + 0.014 * idea), 0); puff(b, w * (0.03 * Math.sin(p) + 0.09 * idea)); b.curl.rotation.x -= w * 0.4 * idea; more('gape', w * 0.45 * idea); more('spout', w * 0.45 * bump(k, 0.72, 0.8, 0.94)); more('dry', w * (0.7 - 0.7 * idea));
  });
  const go = (a) => (b, t, k, w) => { const p = k * TAU; swim(b, w, p, a); b.core.rotation.x += w * 0.1 * a; flip(b, w * (0.1 + 0.42 * a * Math.sin(p - 0.7)), w * -0.35 * a); b.head.rotation.x -= w * 0.08 * a; puff(b, w * 0.05 * Math.sin(p)); b.puffT.position.z -= w * 0.03 * a; more('dry', w * 0.35); };
  rig.clip('walk', go(0.6)); rig.clip('run', go(1.0));
  rig.clip('attack', (b, t, k, w) => { // backs off, spins up like a wet dog, and arrives forehead first
    const wind = ramp01(k, 0, 0.34) * (1 - ramp01(k, 0.38, 0.46)), hit = ramp01(k, 0.38, 0.48) * (1 - ramp01(k, 0.62, 0.95)), r = settle(k, 0.48, 3.2, 6); b.body.position.z += w * (-0.22 * wind + 0.62 * hit); b.body.position.y += w * (0.1 * wind - 0.05 * hit); b.core.rotation.x += w * (-0.4 * wind + 0.34 * hit); b.core.rotation.z += w * TAU * ramp01(k, 0.3, 0.5) * (k < 0.98 ? 1 : 0); b.head.rotation.x += w * (0.25 * wind + 0.3 * hit); for (const n of TAIL) b[n].rotation.x += w * (0.4 * wind - 0.3 * hit + 0.15 * r); flip(b, w * (0.5 * wind - 0.2 * hit), w * (0.2 * wind - 0.9 * hit)); puff(b, w * (0.12 * wind - 0.1 * hit + 0.1 * r)); brows(b, w * -0.012 * (wind + hit), w * 0.4 * (wind + hit)); lids(b, w * 0.35 * wind); more('gape', w * 0.5 * hit);
  });
  rig.clip('energy', (b, t, k, w) => { // breathes in until it is nearly all cloud, goes dark, and lets everything out at both ends
    const inn = ramp01(k, 0, 0.4) * (1 - ramp01(k, 0.48, 0.55)), out = ramp01(k, 0.48, 0.56) * (1 - ramp01(k, 0.8, 1)), sh = Math.sin(t * 52) * bump(k, 0.15, 0.44, 0.52); puff(b, w * (0.42 * inn - 0.12 * out), w * (0.5 * inn + 0.1 * out)); b.body.position.y += w * (0.12 * inn + 0.1 * out); b.body.position.x += w * 0.006 * sh; b.core.rotation.x += w * (-0.2 * inn + 0.14 * out); b.head.scale.addScalar(w * -0.06 * inn); b.head.rotation.x += w * (-0.12 * inn + 0.2 * out); flip(b, w * (0.7 * inn - 0.3 * out + 0.1 * sh), 0); for (const n of TAIL) b[n].rotation.x += w * (0.26 * inn - 0.2 * out); lids(b, w * 0.94 * bump(k, 0.12, 0.4, 0.52)); brows(b, w * (0.012 * out - 0.01 * inn), w * 0.2 * inn); more('gape', w * out); more('spout', w * 1.15 * out); more('zap', w * out); more('dark', w * Math.max(inn, 0.6 * out)); b.curl.rotation.x -= w * 0.6 * out;
  });
  rig.clip('hurt', (b, t, k, w) => { const h = bump(k, 0, 0.18, 1), r = settle(k, 0.05, 3.4, 5); b.body.position.z -= w * 0.14 * h; b.core.rotation.x -= w * 0.35 * h; b.core.rotation.z += w * 0.25 * r; b.head.scale.y -= w * 0.12 * h; puff(b, w * (-0.22 * h + 0.12 * r)); flip(b, w * 0.6 * h, w * 0.4 * h); for (const n of TAIL) b[n].rotation.x -= w * 0.4 * h; lids(b, w * 0.98 * bump(k, 0, 0.1, 0.8)); rig.ow += w * bump(k, 0, 0.1, 0.8) * 2; more('spout', w * 0.5 * bump(k, 0.04, 0.2, 0.6)); brows(b, 0, w * -0.3 * h); });
  rig.clip('faint', (b, t, k, w) => { // rains itself out, and what is left comes down to the ground like a wet towel
    const out = ramp01(k, 0, 0.45), dn = clamp((k - 0.12) / 0.45) ** 2, lie = ramp01(k, 0.5, 0.75), r = settle(k, 0.57, 3, 8); puff(b, w * -0.24 * out, w * -0.4 * out); rig.lie += w * dn; b.body.position.y -= w * 0.22 * dn; b.core.rotation.z += w * (0.42 * lie + 0.06 * r); b.core.rotation.x += w * 0.14 * out * (1 - lie); b.head.rotation.x += w * 0.1 * lie; b.head.scale.y -= w * 0.06 * bump(k, 0.55, 0.6, 0.75); flip(b, w * (0.3 * out - 0.2 * lie), w * -0.4 * lie); TAIL.forEach((n, i) => { b[n].rotation.x -= w * (0.35 * out + (i ? 0.12 : 0) * lie); }); b.curl.rotation.x += w * 0.9 * lie; lids(b, w * ramp01(k, 0.2, 0.42)); brows(b, w * -0.006 * out, w * -0.35 * out); more('dry', w * ramp01(k, 0.3, 0.6)); more('dark', w * 0.4 * out);
  });
  rig.clip('happy', (b, t, k, w) => { // goes right over backwards, with a fountain at the top
    const g = ramp01(k, 0.1, 0.7), a = Math.sin(Math.PI * clamp((k - 0.1) / 0.6)), e = ramp01(k, 0, 0.12) * (1 - ramp01(k, 0.88, 1)), p = k * TAU * 3; b.core.rotation.x -= w * (g * TAU * (k < 0.995 ? 1 : 0)); b.body.position.y += w * (0.32 * a + 0.03 * Math.sin(p)); b.body.position.z -= w * 0.1 * a; for (const n of TAIL) b[n].rotation.x += w * e * (0.24 * a + 0.2 * Math.sin(p)); flip(b, w * e * (0.3 + 0.5 * Math.sin(p)), 0); lids(b, w * 0.97 * e); rig.joy += w * e * 2; more('gape', w * 0.9 * e); more('spout', w * bump(k, 0.62, 0.76, 0.98)); puff(b, w * 0.08 * Math.sin(p)); b.head.rotation.z += w * 0.14 * Math.sin(p / 2) * (1 - a); brows(b, w * 0.014 * e, 0);
  });
  rig.clip('appear', (b, t, k, w) => { // first it is only weather. Then the weather sneezes and has a face
    const c = ramp01(k, 0, 0.36), f = ramp01(k, 0.42, 0.56), r = settle(k, 0.56, 3.4, 6), sn = bump(k, 0.34, 0.42, 0.5); puff(b, w * (-0.95 * (1 - c) + 0.35 * bump(k, 0.2, 0.42, 0.56) + 0.12 * r)); b.head.scale.addScalar(-w * (1 - f) * 0.98); b.head.position.z -= w * 0.12 * (1 - f); TAIL.forEach((n) => b[n].rotation.x += w * 0.2 * r); b.tail1.scale.addScalar(-w * (1 - ramp01(k, 0.46, 0.6)) * 0.98); each((q, L) => b['flip' + L + '1'].scale.addScalar(-w * (1 - ramp01(k, 0.48, 0.64)) * 0.98)); b.body.position.y += w * (0.3 * (1 - ramp01(k, 0, 0.5)) + 0.05 * r); b.core.rotation.x += w * (0.3 * sn - 0.2 * r); flip(b, w * 0.6 * bump(k, 0.5, 0.66, 0.95)); more('gape', w * bump(k, 0.52, 0.64, 0.9)); more('spout', w * bump(k, 0.52, 0.62, 0.85)); lids(b, w * bump(k, 0.4, 0.5, 0.62)); brows(b, w * 0.014 * bump(k, 0.55, 0.7, 1), 0);
  });
  rig.clip('sleep', (b, t, k, w) => { const p = k * TAU; b.body.position.y += w * (-0.1 + 0.018 * Math.sin(p)); puff(b, w * (0.03 + 0.05 * Math.sin(p))); b.core.rotation.x += w * 0.08; b.core.rotation.z += w * 0.12; b.head.rotation.x += w * 0.16; b.curl.rotation.x += w * (0.3 + 0.12 * Math.sin(p)); TAIL.forEach((n, i) => { b[n].rotation.x -= w * (0.3 + 0.04 * Math.sin(p - i)); b[n].rotation.y += w * 0.3; }); flip(b, w * (-0.25 + 0.05 * Math.sin(p)), w * -0.3); lids(b, w); more('gape', w * 0.22 * Math.max(0, Math.sin(p))); more('dry', w * 0.8); });

  stand(s, touch(body, ['head', 'tail2', 'tail3', 'puffB', 'flipL2', 'flipR2'], 14, true), true); faces(rig, { every: 3.7 });
  const now = { gape: 0, spout: 0, dry: 0, zap: 0, dark: 0 }, wet = rig.mats[0]; let nx = 0;
  rig.tick((t, dt, r) => {
    const e = Math.min(1, dt * 14), B = r.bones; for (const k in ask) { now[k] += (ask[k] - now[k]) * e; ask[k] = 0; } const g = now.gape; B.gape.scale.set(g > 0.08 ? 0.5 + 0.6 * g : 0.001, g > 0.08 ? 0.25 + 0.95 * g : 0.001, g > 0.08 ? 1 : 0.001); const j = now.spout; B.spout.scale.set(j > 0.05 ? 0.4 + 0.7 * j : 0.001, j > 0.05 ? j * (1 + 0.08 * wave(t, 7)) : 0.001, j > 0.05 ? 0.4 + 0.7 * j : 0.001); B.spout.rotation.y += t * 1.4;
    B.curl.rotation.x += 0.07 * wave(t, 0.9); B.puffT.scale.y += 0.015 * wave(t, 0.6); B.puffB.scale.x += 0.02 * wave(t, 0.5, 1); rain.fall.value += dt * 1.7; rain.hush.value = clamp(1 - now.dry + now.zap); nx -= dt; if (nx <= 0) { zap(); nx = 0.05 + Math.random() * 0.05; } bolt.visible = now.zap > 0.25 && Math.random() < 0.8; wet.color.setRGB(1 - 0.42 * now.dark, 1 - 0.4 * now.dark, 1 - 0.24 * now.dark); jet.visible = j > 0.05;
  });
  return rig;
}
