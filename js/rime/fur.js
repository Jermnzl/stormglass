// The back wall of the last hall, where they have blasted once too often. It is not ice and it is not rock. It goes in and out.
// buildFur(S, H, FUR) -> { breath 0..1 (0 out, 1 full), rate, set(on) }          rate: breaths a minute, 12 asleep (as js/audio/rime.js breathes); the story may make it quicker, or let it hold its breath (0)
import * as THREE from 'three';
import { STORE as Y } from './layout.js';
import { rng, lerp, smooth, clamp } from '../world/util.js';
import { coldMaterial, light, BLOCKS } from './cold.js';

const DARK = new THREE.Color(0x2b2633), FUR_ = new THREE.Color(0x4f4049), MID = new THREE.Color(0x75616a), PALE = new THREE.Color(0xc4ac9c);
export function buildFur(S, H, F) {
  const { U } = S, r = rng(77), P = [], C = [], K = [], tmp = new THREE.Color(), z0 = F.z - F.w / 2 - 1.2, z1 = F.z + F.w / 2 + 1.2, top = Y + H.room.h + 3.6, uB = { value: 0 }, uP = { value: 0 };
  /** How far the wall comes into the room. */
  const belly = (z, y) => { const a = clamp((z - z0) / (z1 - z0)), b = clamp((y - Y) / (top - Y)); return F.x - 0.5 + 1.15 * Math.sin(a * Math.PI) ** 0.6 * (0.55 + 0.45 * Math.sin((0.12 + b * 0.8) * Math.PI)); };
  const put = (x, y, z, c, k) => { P.push(x, y, z); C.push(c.r, c.g, c.b, 1); K.push(k); };
  // underneath: a dark quilt, so that nothing shows through
  { const nz = 26, ny = 16; for (let j = 0; j < ny; j++) for (let i = 0; i < nz; i++) { const q = (a, b) => { const z = lerp(z0, z1, a / nz), y = lerp(Y - 0.3, top, b / ny); return [belly(z, y) - 0.12, y, z]; }, A = q(i, j), B = q(i + 1, j), D = q(i + 1, j + 1), E = q(i, j + 1); for (const v of [A, D, B, A, E, D]) put(...v, DARK, 0); } }
  // locks: rows like thatch, from below upwards, each a bent blade with a ridge down its middle
  const rows = 30, wide = 0.42; for (let j = 0; j < rows; j++) { const y0 = lerp(Y + 0.35, top + 0.4, j / (rows - 1)); for (let z = z0 + (j % 2) * wide * 0.5; z < z1; z += wide) {
    const zz = z + (r() - 0.5) * 0.2, y = y0 + (r() - 0.5) * 0.2, swirl = 0.35 * Math.sin(zz * 0.55 + 1) + 0.25 * Math.sin(y * 0.7 + zz * 0.2), len = 0.95 + r() * 0.45, w = 0.3 + r() * 0.1, x = belly(zz, y), n = 3, tone = r(), base = tmp.copy(FUR_).lerp(MID, tone * 0.8).clone(), tip = base.clone().lerp(PALE, 0.35 + 0.4 * r()), side = (t) => { const s = w * (1 - t) ** 0.7 * (0.75 + 0.6 * Math.sin(Math.min(1, t * 1.6 + 0.2) * Math.PI) * 0.5), yy = y - len * t * Math.cos(swirl * t), zc = zz + len * t * Math.sin(swirl * t), out = x + 0.07 + 0.32 * Math.sin(t * 2.3) * (0.8 + 0.4 * tone) - 0.1 * t; return [[out - 0.1, yy, zc - s], [out + 0.07, yy, zc], [out - 0.1, yy, zc + s]]; };
    for (let i = 0; i < n; i++) { const a = side(i / n), b = side((i + 1) / n), ca = base.clone().lerp(tip, smooth(0.1, 1, i / n)).multiplyScalar(i ? 1 : 0.62), cb = base.clone().lerp(tip, smooth(0.1, 1, (i + 1) / n)), ka = i / n, kb = (i + 1) / n; for (const [p, q] of [[0, 1], [1, 2]]) { if (i < n - 1) { put(...a[p], ca, ka); put(...b[q], cb, kb); put(...b[p], cb, kb); put(...a[p], ca, ka); put(...a[q], ca, ka); put(...b[q], cb, kb); } else { put(...a[p], ca, ka); put(...a[q], ca, ka); put(...b[1], cb, kb); } } }
  } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 4)); g.setAttribute('aTip', new THREE.Float32BufferAttribute(K, 1)); g.computeVertexNormals(); H.lamps.push({ x: F.x + 2.6, y: Y + 1.6, z: F.z, k: 0.55 });
  const mat = coldMaterial(U, { key: 'fur', side: THREE.DoubleSide, uniforms: { uBreath: uB, uPet: uP }, vertex: `{ float a = clamp((position.z - ${z0.toFixed(2)}) / ${(z1 - z0).toFixed(2)}, 0., 1.), b = clamp((position.y - ${Y}.) / ${(top - Y).toFixed(2)}, 0., 1.), k = sin(a * 3.1416) * (.35 + .65 * sin((.15 + b * .7) * 3.1416)); transformed.x += (uBreath - .5) * .62 * k; transformed.y += uBreath * .10 * k; float w = sin(uTime * 1.1 + position.z * .8 + position.y * .5); transformed.z += aTip * (.035 * w + (uBreath - .5) * .10); transformed.x += aTip * (.05 * (uBreath - .5)); }`,
    more: `outc = q * (vec3(.20, .22, .36) + vec3(.10, .09, .12) * vNw.y + warm * .85 + vec3(.17, .07, .03)) * mix(.8, 1., sh) + q * vec3(.5, .35, .3) * pow(1. - abs(dot(V, normalize(vNw))), 2.) * .5;` });
  { const v0 = mat.onBeforeCompile; mat.onBeforeCompile = (s) => { v0(s); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aTip;'); }; }
  const m = new THREE.Mesh(g, mat); m.name = 'fur'; m.receiveShadow = true; m.matrixAutoUpdate = false; H.group.add(m); const bake = H.bake.bind(H); H.bake = (mm) => { light(g, H.lamps); return bake(mm); };
  // the ice round it, broken off: blocks still sticking out, and what fell
  for (const [zc, s] of [[z0 + 0.7, -1], [z1 - 0.7, 1]]) for (let i = 0; i < 9; i++) { const y = Y + i * 1.15, q = 0.75 + r() * 0.75; H.f.box(i % 2 ? 0x7fbfe4 : 0x9ad2ee, 1.5 + r() * 0.9, 1.05, q * 1.6, F.x + 0.35, y + 0.55, zc + s * (0.5 - q * 0.45), 0, (r() - 0.5) * 0.24, (r() - 0.5) * 0.1, { paint: BLOCKS, ao: 0 }); }
  for (let i = 0; i < 12; i++) H.f.box(i % 2 ? 0x7fbfe4 : 0x9ad2ee, 1.6 + r() * 0.8, 1.1 + r() * 0.9, 1.3, F.x + 0.3, Y + H.room.h + 2.4 - Math.abs(i - 5.5) * 0.28 + r() * 0.7, lerp(z0 + 1.6, z1 - 1.6, i / 11), 0, (r() - 0.5) * 0.2, (r() - 0.5) * 0.2, { paint: BLOCKS, ao: 0 });
  const fur = { mesh: m, rate: 12, get breath() { return uB.value; }, set(on) { m.visible = !!on; } }; let ph = 0; S.tick.push((dt) => { ph = (ph + (dt * fur.rate) / 60) % 1; const a = ph < 0.42 ? smooth(0, 0.42, ph) : 1 - smooth(0.5, 0.94, ph); uB.value = a; }); return fur;
}
