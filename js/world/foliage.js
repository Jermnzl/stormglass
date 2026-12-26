// Grass, tall grass and thrift: a window of tufts that wraps around the camera. The CPU keeps only the ones that grow here and can be seen; the GPU plants them.
import * as THREE from 'three';
import { toon, groundRamp } from '../core/toon.js';
import { patch, rng } from './util.js';
import { GRASS_GLSL, lit } from './terrain.js';

function blades(list) { // [{p:[9 floats], t:[3], c:n}] -> geometry with aT (height fraction) and aC (part id)
  const g = new THREE.InstancedBufferGeometry(), pos = [], tt = [], cc = [], nn = [];
  for (const b of list) { pos.push(...b.p); tt.push(...b.t); cc.push(b.c, b.c, b.c); if (b.n) nn.push(...b.n, ...b.n, ...b.n); else nn.push(0, 1, 0, 0, 1, 0, 0, 1, 0); }
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nn, 3)); g.setAttribute('aT', new THREE.Float32BufferAttribute(tt, 1)); g.setAttribute('aC', new THREE.Float32BufferAttribute(cc, 1));
  return g;
}
const blade = (r, rad, w, h, lean) => { const a = r() * 6.283, q = rad * Math.sqrt(r()), x = Math.cos(a) * q, z = Math.sin(a) * q, f = r() * 6.283, hx = Math.cos(f) * w, hz = Math.sin(f) * w, k = h * (0.7 + r() * 0.5), l = lean * (0.4 + r()); return { p: [x - hx, 0, z - hz, x + hx, 0, z + hz, x + Math.cos(a) * l, k, z + Math.sin(a) * l], t: [0, 0, 1], c: 0 }; };
function octa(cx, cy, cz, r, sq, c) { const v = [[1, 0, 0], [0, 0, 1], [-1, 0, 0], [0, 0, -1]], out = []; for (let i = 0; i < 4; i++) for (const s of [1]) { const a = v[i], b = v[(i + 1) % 4], n = [a[0] + b[0], s * 1.2, a[2] + b[2]], l = Math.hypot(...n); const A = [cx + a[0] * r, cy, cz + a[2] * r], B = [cx + b[0] * r, cy, cz + b[2] * r], T = [cx, cy + s * r * sq, cz]; out.push({ p: s > 0 ? [...A, ...T, ...B] : [...A, ...B, ...T], t: [1, 1, 1], c, n: n.map((q) => q / l) }); } return out; }

/** skin: another climate for the same plants. tone: GLSL for grassTone; col: GLSL that sets vCol for each kind; shapes({ blade, octa, rng }): [lawn, tall, flowers]; finish(shader): last word on the material. */
export function createFoliage(G, U, F, skin = {}) {
  const group = new THREE.Group(), LEVELS = { low: [2400, 600, 240, 40], med: [5200, 1250, 640, 50], high: [11000, 3000, 1400, 72] }, Q = LEVELS.high, beds = []; let size = 50; group.name = 'foliage';
  const uCenter = { value: new THREE.Vector2() }, uSize = { value: size }, uLens = { value: new THREE.Vector2(2.8, 6) }, uRing = { value: new THREE.Vector3(0, 0, 0) };
  const make = (geo, count, seed, kind) => {
    const r = rng(seed), off = new Float32Array(count * 4), n = Math.ceil(Math.sqrt(count)); // jittered grid keeps cover even
    const order = Array.from({ length: n * n }, (_, i) => i); for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
    for (let i = 0; i < count; i++) { const c = order[i]; off[i * 4] = ((c % n) + r()) / n; off[i * 4 + 1] = (Math.floor(c / n) + r()) / n; off[i * 4 + 2] = r(); off[i * 4 + 3] = r(); }
    const live = new THREE.InstancedBufferAttribute(new Float32Array(count * 4), 4).setUsage(THREE.DynamicDrawUsage); geo.setAttribute('aOff', live); geo.instanceCount = 0; const grow = [F.lawn, F.tall, F.flower][kind], most = new Float32Array(F.nx * F.nz); for (let j = 0, k = 0; j < F.nz; j++) for (let a = 0; a < F.nx; a++, k++) { const q = j * F.W + a; most[k] = (Math.max(grow[q], grow[q + 1], grow[q + F.W], grow[q + F.W + 1]) - 0.04) / [0.72, 0.55, 0.55][kind]; }
    beds.push({ geo, off, live, n: count, most }); // most: the thickest it grows anywhere in a cell, as the highest dice roll that still sprouts there
    const mat = patch(toon(0xffffff, { rim: 0, side: THREE.DoubleSide, gradientMap: groundRamp() }), 'leaf' + (skin.id || '') + kind, (s) => {
      Object.assign(s.uniforms, { uNoise: U.uNoise, uField: U.uField, uRect: U.uRect, uTime: U.uTime, uPlayer: U.uPlayer, uGust: U.uGust, uDay: U.uDay, uCenter, uSize, uLens, uRing });
      s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
        attribute vec4 aOff; attribute float aT, aC; varying vec3 vCol; uniform sampler2D uNoise, uField; uniform vec4 uRect; uniform float uTime, uSize, uGust, uDay; uniform vec2 uCenter, uLens; uniform vec3 uPlayer, uRing; ${skin.tone || GRASS_GLSL}`)
        .replace('#include <begin_vertex>', `
        vec2 base = aOff.xy * uSize, gp = base + uSize * floor((uCenter - base) / uSize + .5); vec4 fd = textureLod(uField, (gp - uRect.xy) * uRect.zw, 0.0);
        float dens = ${kind === 0 ? 'fd.b' : kind === 1 ? 'max(fd.a, 0.)' : 'max(-fd.a, 0.)'}; vec2 ed = abs(gp - uCenter) / uSize;
        float sc = smoothstep(.0, .2, dens - aOff.z * ${kind === 0 ? '.72' : '.55'} - .04) * smoothstep(.5, .40, max(ed.x, ed.y)) * (.60 + aOff.w * .50) * smoothstep(uLens.x, uLens.y, distance(gp, cameraPosition.xz)); /* nothing sprouts against the lens */ if (uRing.z > 0.) sc *= mix(${kind === 1 ? '.12' : '.4'}, 1., smoothstep(uRing.z - 1.4, uRing.z + .8, distance(gp, uRing.xy))); /* trodden down where a battle is fought: tall stalks would hide whoever is small */ ${kind === 0 ? 'sc *= 1. - .6 * smoothstep(.1, .5, fd.a);' : ''}
        float nA = textureLod(uNoise, gp * .013, 1.0).r, nB = textureLod(uNoise, gp * .06, 1.0).g; sc *= ${kind === 0 ? '.62 + .85 * smoothstep(.36, .62, nB)' : '1.'}; /* thick here, thin there */ float an = aOff.w * 40.0, ca = cos(an), sa = sin(an); vec3 q = position * sc; q.xz = mat2(ca, sa, -sa, ca) * q.xz;
        float gust = textureLod(uNoise, gp * .010 - uTime * vec2(.045, .018) * min(uGust, 1.6), 0.0).r, wv = (sin(uTime * (2.1 + uGust * .5) + gp.x * .42 + gp.y * .3 + aOff.z * 2.) * .10 + smoothstep(.4, .75, gust) * .42) * uGust;
        float bend = q.y * aT * ${kind === 0 ? '1.' : '.75'}; q.xz += vec2(.92, .38) * wv * bend; 
        vec2 away = gp - uPlayer.xz; float al = length(away), pu = (1. - smoothstep(.25, 1.25, al)) * step(abs(fd.r - uPlayer.y), 1.4); q.xz += away / (al + .05) * pu * q.y * .9; q.y *= 1. - pu * .5;
        vec3 transformed = vec3(gp.x + q.x, fd.r - .05 + q.y, gp.y + q.z);
        vec3 gt = grassTone(nA, nB);
        ${skin.col ? skin.col[kind] : kind === 0 ? `vCol = mix(gt * .90, mix(gt * 1.16, ${lit(0xc4c488)}, .16 + .22 * smoothstep(.45, .7, gust)), aT * (.62 + .4 * smoothstep(.45, .7, gust)));`
          : kind === 1 ? `vec3 lo = ${lit(0x4a6e55)}, hi = mix(${lit(0x7fa066)}, ${lit(0xb0bd78)}, aOff.w); vCol = aC > .5 ? mix(${lit(0xd9b877)}, ${lit(0xf0dca0)}, aOff.z) : mix(lo, hi, aT * (.7 + .4 * smoothstep(.45, .7, gust)));`
          : `vec3 pk = mix(${lit(0xd9688a)}, ${lit(0xf29ab4)}, step(.5, aOff.w)); pk = mix(pk, ${lit(0xfff0e4)}, step(.88, aOff.z / max(dens, .2))); vCol = aC > .5 ? mix(pk, pk * 1.12, step(1.5, aC)) : gt * .8;`}
        float cs = textureLod(uNoise, gp * .0045 + uTime * vec2(.0022, .0011), 0.0).r; vCol *= mix(vec3(1.), vec3(.76, .82, .92), uDay * smoothstep(.55, .62, cs));`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vCol;').replace('#include <color_fragment>', 'diffuseColor.rgb = vCol;').replace('#include <normal_fragment_begin>', 'float faceDirection = 1.0; vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;'); skin.finish?.(s);
    });
    const m = new THREE.Mesh(geo, mat); m.frustumCulled = false; m.receiveShadow = true; m.matrixAutoUpdate = false; m.name = ['lawn', 'tallgrass', 'thrift'][kind]; group.add(m); return m;
  };
  let short = [], tall = [], thrift = []; const r = rng(4);
  for (let i = 0; i < 5; i++) short.push(blade(r, 0.36, 0.062, 0.37, 0.2));
  for (let i = 0; i < 8; i++) { const b = blade(r, 0.36, 0.06, 1.05, 0.34); tall.push(b); if (i < 3) { const [x, y, z] = b.p.slice(6); tall.push({ p: [x - 0.045, y - 0.2, z, x + 0.045, y - 0.2, z + 0.02, x + 0.03, y + 0.1, z], t: [0.85, 0.85, 1], c: 1 }); } }
  for (let i = 0; i < 3; i++) { const b = blade(r, 0.32, 0.02, 0.34, 0.1); thrift.push(b); const [x, y, z] = b.p.slice(6); thrift.push(...octa(x, y, z, 0.085 + r() * 0.03, 0.75, i % 2 ? 1 : 2)); }
  if (skin.shapes) [short, tall, thrift] = skin.shapes({ blade, octa, rng });
  make(blades(short), Q[0], 11, 0); make(blades(tall), Q[1], 12, 1); make(blades(thrift), Q[2], 13, 2);
  const fwd = new THREE.Vector3(), was = { x: 1e9, z: 0, a: 0, w: 0 }; let level = LEVELS.med;
  const setQuality = (q) => { level = LEVELS[q] || LEVELS.med; uSize.value = size = level[3]; was.x = 1e9; }; setQuality(G.quality);
  /** Hand the GPU only the tufts that grow where they would stand and fall inside the picture (with room for a step or a turn before the next look). */
  function gather(cx, cz, ex, ez, fx, fz, wide) {
    const { nx, nz, cell, x0, z0 } = F, S = size, iS = 1 / S, iC = 1 / cell, slack = 2.6 * Math.sqrt(1 + wide * wide), hx = cx * iS + 0.5, hz = cz * iS + 0.5;
    for (let kind = 0; kind < 3; kind++) {
      const { geo, off, live, most } = beds[kind], out = live.array, end = Math.min(beds[kind].n, level[kind]) * 4; let n = 0;
      for (let o = 0; o < end; o += 4) {
        const u = off[o], v = off[o + 1], x = (u + Math.floor(hx - u)) * S, z = (v + Math.floor(hz - v)) * S, vx = x - ex, vz = z - ez, d = vx * fx + vz * fz; if (d < -1.5) continue;
        const s = vx * fz - vz * fx, e = d * wide + slack; if (s > e || s < -e) continue; const a = Math.floor((x - x0) * iC), c = Math.floor((z - z0) * iC); if (a < 0 || c < 0 || a >= nx || c >= nz || most[c * nx + a] <= off[o + 2]) continue;
        out[n] = u; out[n + 1] = v; out[n + 2] = off[o + 2]; out[n + 3] = off[o + 3]; n += 4;
      }
      geo.instanceCount = n / 4; group.children[kind].visible = n > 0; live.clearUpdateRanges(); live.addUpdateRange(0, n); live.needsUpdate = true;
    }
  }
  return { group, setQuality, update(camera, p) {
    camera.getWorldDirection(fwd); const l = Math.hypot(fwd.x, fwd.z) || 1, fx = fwd.x / l, fz = fwd.z / l, k = size * 0.3, c = p || camera.position, e = camera.position, a = Math.atan2(fx, fz), wide = Math.tan((camera.fov * Math.PI) / 360) * camera.aspect; uCenter.value.set(c.x + fx * k, c.z + fz * k); const ring = G.battles?.ring; if (ring) uRing.value.set(ring.x, ring.z, ring.r); else uRing.value.z = 0; if (G.battles?.active) uLens.value.set(1, 2.4); else uLens.value.set(2.8, 6); // battles look from close by
    if (Math.abs(e.x - was.x) + Math.abs(e.z - was.z) < 1.2 && Math.abs(Math.atan2(Math.sin(a - was.a), Math.cos(a - was.a))) < 0.06 && Math.abs(wide - was.w) < 0.02) return; was.x = e.x; was.z = e.z; was.a = a; was.w = wide; gather(uCenter.value.x, uCenter.value.y, e.x, e.z, fx, fz, wide);
  } };
}
