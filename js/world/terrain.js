// Ground mesh: chunks of the height grid, painted per pixel with brushed grass, wind-combed sand, rutted paths, whole cobbles and ledged rock.
import * as THREE from 'three';
import { toon, groundRamp, outlineMaterial } from '../core/toon.js';
import { patch, clamp } from './util.js';
import { caveSdf, caveFloor, caveHead, WAYS, TRAILS } from './layout.js';

export const lit = (hex) => { const c = new THREE.Color(hex); return `vec3(${c.r.toFixed(4)},${c.g.toFixed(4)},${c.b.toFixed(4)})`; };
export const GRASS_GLSL = `
  vec3 grassTone(float a, float b){ vec3 c = mix(${lit(0x66875a)}, ${lit(0x7f9c5a)}, smoothstep(.36, .52, a * .65 + b * .35)); c = mix(c, ${lit(0xa2b56a)}, smoothstep(.52, .68, a * .45 + b * .55)); return mix(c, ${lit(0x6c906a)}, smoothstep(.42, .26, a) * .6); }`;
/** Ledged rock for cliffs and big stones. y: height bent by noise, w: how much of it one pixel covers. Each ledge has a lit lip, a face and a line of shade under it. */
export const ROCK_GLSL = `
  vec3 ledges(float y, float w){ float b = fract(y), k = fract(sin(floor(y) * 12.7) * 43.7), t = b < .5 ? b / .5 : b < .84 ? (b - .5) / .34 : (b - .84) / .16;
    vec3 c = mix(${lit(0x7c848c)}, ${lit(0x99988e)}, smoothstep(.5 - w, .5 + w, b)); c = mix(c, ${lit(0xbdb39c)}, smoothstep(.84 - w, .84 + w, b)); c *= mix(vec3(.95, .98, 1.04), vec3(1.05, 1.01, .95), k);
    float f = smoothstep(.5, .08, w); return c * (1. + f * (.15 * smoothstep(.72, .98, t) - .20 * smoothstep(.22, .0, t))); }`;

/** Packs what the shaders need: R height, G distance to shore, B lawn density, A tall grass (+) or thrift (-). */
export function fieldTexture(f) {
  const n = f.W * f.H, d = new Uint16Array(n * 4), half = THREE.DataUtils.toHalfFloat;
  for (let i = 0; i < n; i++) { d[i * 4] = half(f.h[i]); d[i * 4 + 1] = half(Math.max(-60, Math.min(60, f.shore[i]))); d[i * 4 + 2] = half(f.lawn[i]); d[i * 4 + 3] = half(f.tall[i] > 0.02 ? f.tall[i] : -f.flower[i]); }
  const t = new THREE.DataTexture(d, f.W, f.H, THREE.RGBAFormat, THREE.HalfFloatType); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
}

/** What only the finished island knows, painted at 25 cm: R soft shade where things stand and cliffs meet the ground, G distance to the middle of a path (4 m = 1), B cobbles. */
export function paintMap(f, phys, marks) {
  const S = 0.25, x0 = f.x0, z0 = f.z0, w = Math.round((f.nx * f.cell) / S), h = Math.round((f.nz * f.cell) / S), px = new Uint8Array(w * h * 4), Wg = f.W;
  // shade from the land itself: how much of the sky the higher ground around takes away
  const ao = new Float32Array(f.h.length), DIR = [[1, 0], [0, 1], [-1, 0], [0, -1], [1, 1], [-1, 1], [-1, -1], [1, -1]];
  for (let j = 0, i = 0; j < f.H; j++) for (let a = 0; a < Wg; a++, i++) { if (f.h[i] < -2) continue; let o = 0; for (const [dx, dz] of DIR) { let top = 0; for (const k of [1, 2, 4]) { const x = a + dx * k, z = j + dz * k; if (x < 0 || z < 0 || x >= Wg || z >= f.H) break; const t = (f.h[z * Wg + x] - f.h[i]) / (k * f.cell * (dx && dz ? 1.414 : 1)); if (t > top) top = t; } o += top / Math.sqrt(1 + top * top); } ao[i] = clamp((o / 8 - 0.12) * 1.5, 0, 0.8); }
  new Uint32Array(px.buffer).fill(0xff00); const N = Math.round(f.cell / S); // open ground: no shade, far from any path, no stones
  for (let j = 0; j < f.nz; j++) for (let a = 0; a < f.nx; a++) { const k = j * Wg + a, k2 = k + Wg, c = f.cobble; if (!(ao[k] || ao[k + 1] || ao[k2] || ao[k2 + 1] || c[k] || c[k + 1] || c[k2] || c[k2 + 1])) continue;
    for (let y = 0; y < N; y++) { const q = (y + 0.5) / N, L = ao[k] * (1 - q) + ao[k2] * q, R = ao[k + 1] * (1 - q) + ao[k2 + 1] * q, Lc = c[k] * (1 - q) + c[k2] * q, Rc = c[k + 1] * (1 - q) + c[k2 + 1] * q; for (let x = 0, i = ((j * N + y) * w + a * N) * 4; x < N; x++, i += 4) { const p = (x + 0.5) / N; px[i] = (L + (R - L) * p) * 255; px[i + 2] = Lc + (Rc - Lc) * p; } } }
  const box = (x, z, r, fn) => { const a0 = Math.max(0, ((x - r - x0) / S) | 0), a1 = Math.min(w - 1, ((x + r - x0) / S) | 0), b0 = Math.max(0, ((z - r - z0) / S) | 0), b1 = Math.min(h - 1, ((z + r - z0) / S) | 0); for (let j = b0; j <= b1; j++) for (let a = a0; a <= a1; a++) fn(x0 + (a + 0.5) * S - x, z0 + (j + 0.5) * S - z, (j * w + a) * 4); };
  /** Soft shade round a footprint: hx,hz half sizes (hz 0 for a round one), k strength, r how far it spreads. */
  const stand = (x, z, hx, hz, c, s, k, r) => box(x, z, Math.hypot(hx, hz) + r, (dx, dz, i) => { const d = hz ? Math.hypot(Math.max(0, Math.abs(dx * c - dz * s) - hx), Math.max(0, Math.abs(dx * s + dz * c) - hz)) : Math.max(0, Math.hypot(dx, dz) - hx); if (d >= r) return; const t = 1 - d / r, v = t * t * k * 255; if (v > px[i]) px[i] = v; });
  for (const c of phys.solids) { const y = phys.terrain(c.x, c.z), tall = Math.max(c.y1, c.y1b) + (c.roof || 0) - y; if (c.clear || c.y0 > y + 0.7 || tall < 0.25) continue; stand(c.x, c.z, c.box ? c.hx : c.r, c.box ? c.hz : 0, c.c, c.s, clamp(0.45 + tall * 0.1, 0, 0.8), clamp(0.3 + tall * 0.22, 0.35, 1.5)); }
  for (const [x, z, r, k = 0.55, sp = 0.5] of marks) stand(x, z, r, 0, 1, 0, k, sp);
  for (const { pts } of [...WAYS, ...TRAILS].filter((t) => t.paint === 'dirt')) for (let q = 0; q < pts.length - 1; q++) { const [ax, az] = pts[q], [bx, bz] = pts[q + 1], ex = bx - ax, ez = bz - az, l2 = ex * ex + ez * ez; const mx = (ax + bx) / 2, mz = (az + bz) / 2, r = Math.sqrt(l2) / 2 + 4; box(mx, mz, r, (dx, dz, i) => { const x = mx + dx - ax, z = mz + dz - az, t = clamp((x * ex + z * ez) / l2), d = Math.hypot(x - ex * t, z - ez * t) * 63.75; if (d < px[i + 1]) px[i + 1] = d; }); }
  const t = new THREE.DataTexture(px, w, h, THREE.RGBAFormat); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
}

export function createTerrain(G, U, f) {
  const group = new THREE.Group(), { W, H, nx, nz, cell, x0, z0, h } = f; group.name = 'terrain';
  const mat = patch(toon(0xffffff, { rim: 0, gradientMap: groundRamp() }), 'ground', (s) => {
    for (const k of ['uNoise', 'uTime', 'uDay', 'uGust', 'uPaint', 'uRect', 'uSkyTint', 'uWet']) s.uniforms[k] = U[k];
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aW; varying vec4 vW; varying vec3 vP; varying vec3 vNw; varying vec2 vSky; uniform sampler2D uNoise; uniform float uTime, uGust;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vW = aW; vP = position; vNw = normal; // cloud shadow and gusts drift so slowly over so much ground that a corner lookup is plenty
        vSky = vec2(textureLod(uNoise, position.xz * .0045 + uTime * vec2(.0022, .0011), 0.).r, textureLod(uNoise, position.xz * .010 - uTime * vec2(.045, .018) * min(uGust, 1.6), 0.).r);`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec4 vW; varying vec3 vP; varying vec3 vNw; varying vec2 vSky; uniform sampler2D uNoise, uPaint; uniform float uDay, uWet; uniform vec4 uRect; uniform vec3 uSkyTint; ${GRASS_GLSL} ${ROCK_GLSL}
      float hash1(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      float cut(float x, float e){ return clamp((x - e) / max(fwidth(x) * 1.6, .004) + .5, 0., 1.); } // a brush edge: one soft pixel wide, near or far`)
      .replace('#include <color_fragment>', `
        vec2 P = vP.xz, uvP = (P - uRect.xy) * uRect.zw; float vd = length(vViewPosition), fine = 1. - smoothstep(9., 24., vd), upw = normalize(vNw).y;
        vec4 nA = texture2D(uNoise, P * .013), nB = texture2D(uNoise, P * .06), nC = texture2D(uNoise, vec2(P.x * .92 + P.y * .38, P.y * .92 - P.x * .38) * vec2(.16, .40)), pt = texture2D(uPaint, uvP); // nC is brushed along the wind
        float tear = (nB.g - .5) * .55 + (nC.g - .5) * .45, road = pt.g * 4.;
        // dry sand: two close tones, combed ripples, pale crests, a scatter of shell
        float comb = sin((P.x * .92 + P.y * .38) * 8. + (nB.r - .5) * 30.), combed = smoothstep(.44, .60, nA.b * .5 + nB.g * .5);
        vec3 col = mix(${lit(0xe4ce9f)}, ${lit(0xd3b88c)}, smoothstep(.40, .60, nA.g * .5 + nB.r * .3 + nC.r * .2)); col = mix(col, ${lit(0xf0dfb8)}, smoothstep(.60, .70, nA.r * .55 + nC.g * .45) * .55);
        col *= 1. + fine * combed * (.06 * smoothstep(.35, .95, comb) - .09 * smoothstep(-.25, -.9, comb)); col = mix(col, ${lit(0xfff2dc)}, smoothstep(.985, .99, nC.a) * .6 * fine);
        // the tide's edge: damp, then wet enough to hold the sky, with last night's foam line above
        float wl = vP.y + (nB.r - .5) * .42 + (nC.r - .5) * .16, damp = smoothstep(.78, .50, wl), wet = smoothstep(.46, .20, wl);
        col = mix(col, ${lit(0xb89a74)}, damp * .85); col = mix(col, ${lit(0x8f7c66)}, wet * .8); col = mix(col, ${lit(0xf4ead6)}, smoothstep(.030, .012, abs(wl - .74)) * .45 * step(.4, nB.g)); col = mix(col, ${lit(0x6f9c8c)}, smoothstep(-.02, -.7, vP.y));
        // grass laid over it, with a shadow under its torn lip
        float g = vW.g + tear * 1.1, gm = cut(g, .51); vec3 gc = grassTone(nA.r, nB.g); gc *= .93 + .14 * smoothstep(.35, .65, nC.r); gc = mix(gc, ${lit(0xb7ba78)}, smoothstep(.50, .74, vSky.y) * .30); gc = mix(gc, ${lit(0xc2b572)}, smoothstep(.62, .50, g) * .45);
        col = mix(col, col * vec3(.68, .66, .72), smoothstep(.455, .505, g) * (1. - gm)); col = mix(col, gc, gm);
        // trodden ways: worn pale down the middle, two ruts where they are wide, grit and small stones
        float dd = vW.b + tear * .7, dm = mix(smoothstep(.30, .70, dd), cut(dd, .49), gm); vec3 dc = mix(${lit(0xc3a87c)}, ${lit(0xae9269)}, smoothstep(.42, .60, nB.b * .5 + nC.r * .5)); float mid = road + (nB.r - .5) * .5, rut = abs(mid - .66);
        dc = mix(dc, ${lit(0xdac79c)}, smoothstep(1.3, .30, mid) * (.40 + .35 * nC.g));
        if (fine * dm > .01) { vec2 q = P * 2.7, id = floor(q); float h = hash1(id), r = .09 + .15 * fract(h * 71.); vec2 o = fract(q) - .5 - (vec2(h, fract(h * 17.)) - .5) * .55; float l = length(o * vec2(1., 1.25)), on = step(.74, fract(h * 43.)) * fine; dc *= 1. - .30 * on * smoothstep(r + .07, r, length(o * vec2(1., 1.25) - vec2(.02, .05))); dc = mix(dc, mix(${lit(0x9fa09a)}, ${lit(0xcfc5ae)}, smoothstep(.05, -.10, o.y)), on * smoothstep(r, r - .03, l)); }
        col = mix(col, col * vec3(.70, .68, .74), smoothstep(.40, .47, dd) * (1. - dm) * gm); col = mix(col, mix(${lit(0xdcc598)}, dc, .30 + .70 * gm), dm * (.50 + .50 * gm)); float track = smoothstep(.10, .35, vW.b) * smoothstep(.40, .47, nC.r + nB.b * .25) * (1. - .6 * smoothstep(12., 40., vd)), rw = rut + (nC.g - .5) * .16; col *= 1. + track * (.09 * smoothstep(.035, .015, abs(rw - .145)) - .19 * smoothstep(.115, .095, rw)); // two ruts, broken where the ground is hard
        // cobbles: a stone is either there or not, so the edge of a paved place breaks up stone by stone
        if (max(vW.a, pt.b) > .02) {
          vec2 sc = vec2(1.62, 2.0), q = P * sc + (nB.rg - .5) * .9; float row = floor(q.y); q.x += .5 * mod(row, 2.) + fract(sin(row * 12.7) * 43.) * .4; vec2 id = vec2(floor(q.x), row), fr = fract(q) - .5, ab; float r = hash1(id), r2 = fract(r * 57.3), pw = vd * .0024; ab = abs(fr + (vec2(r2, fract(r * 91.7)) - .5) * .10 + (nC.rg - .5) * .16) * (vec2(.94, .90) + .18 * vec2(fract(r * 23.1), r2));
          float laid = texture2D(uPaint, (P - fr / sc - uRect.xy) * uRect.zw).b, on = step(.40 + .34 * (r2 - .5), laid), edge = sqrt(sqrt(ab.x * ab.x * ab.x * ab.x + ab.y * ab.y * ab.y * ab.y)), stone = on * (1. - smoothstep(.405 - pw, .445 + pw, edge)), far = smoothstep(10., 34., vd);
          vec3 cc = mix(${lit(0x99a2a0)}, ${lit(0xb3b7ad)}, r); cc = mix(cc, ${lit(0xb0a591)}, step(.80, r2) * .8); cc *= .90 + .20 * smoothstep(.35, .65, nA.g * .4 + nB.g * .6); float lean = dot(fr, vec2(-.55, -.83)); cc *= 1. + fine * (.12 * smoothstep(.14, .40, lean) - .15 * smoothstep(.14, .40, -lean));
          vec3 gap = mix(col * .78, mix(${lit(0x6d7a74)}, ${lit(0x7c8a68)}, smoothstep(.45, .62, nB.r)), smoothstep(.40, .85, pt.b + tear * .5)); vec3 paved = mix(gap, cc, stone); paved = mix(paved, mix(col, ${lit(0x9aa29b)}, pt.b) * (.94 + .12 * r), far * .8); col = mix(col, paved, max(stone, smoothstep(.22, .42, pt.b + tear * .45))); }
        // rock where the ground stands up
        float rk = smoothstep(.80, .74, upw + tear * .16) * smoothstep(-1.6, -.6, vP.y);
        if (rk > .004) { float y = vP.y * .46 + nA.r * 1.7 + nB.g * .35 + (nC.r - .5) * .10; vec3 rc = ledges(y, vd * .0011); vec4 ck = textureLod(uNoise, vec2((vP.x - vP.z) * .07, vP.y * .021 + nA.g * .3), clamp(log2(vd * .03), 0., 6.)); rc *= mix(vec3(1.), vec3(.62, .66, .76), smoothstep(.62, .65, ck.g)); rc *= 1. - fine * .22 * smoothstep(.055, .02, abs(nC.g - .5)); rc = mix(rc, ${lit(0xdcd9cc)}, smoothstep(.68, .72, ck.r) * smoothstep(6., 11., vP.y) * .30);
          rc = mix(rc, ${lit(0x4a6468)}, smoothstep(2.1 + tear, 1.3 + tear, vP.y)); rc = mix(rc, ${lit(0x86955f)} * (.86 + .3 * nC.r), smoothstep(.635, .655, nB.r + (nC.g - .5) * .16) * smoothstep(8., 14., vP.y) * .70); col = mix(col, col * vec3(.58, .60, .68), smoothstep(.0, .5, rk) * (1. - smoothstep(.5, 1., rk)) * gm); col = mix(col, rc, rk); }
        col *= mix(vec3(1.), vec3(.42, .47, .62), pt.r); col *= mix(vec3(1.), vec3(.76, .82, .92), uDay * smoothstep(.55, .62, vSky.x)); col *= 1. - .20 * uWet;
        // wet ground answers the sky at a low angle; it is light of its own, not paint
        float fres = pow(1. - clamp(dot(normalize(vViewPosition), normalize(vNormal)), 0., 1.), 3.), film = max(wet * smoothstep(-.12, .02, vP.y), uWet * (.62 - .5 * gm) * smoothstep(.34, .52, nB.g * .6 + nC.r * .4)) * (1. - rk); totalEmissiveRadiance += uSkyTint * film * (.05 + .55 * fres); col *= 1. - film * .45 * fres;
        diffuseColor.rgb = col;`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        vec3 fN = normalize(cross(dFdx(vViewPosition), dFdy(vViewPosition))); normal = normalize(mix(normal + vec3(nB.r - .5, 0., nB.g - .5) * .18, fN, rk * .75));`);
  });
  const nor = new Float32Array(W * H * 3);
  for (let j = 0, i = 0; j < H; j++) for (let a = 0; a < W; a++, i++) { const l = h[a ? i - 1 : i], r = h[a < nx ? i + 1 : i], u = h[j ? i - W : i], d = h[j < nz ? i + W : i], nxv = (l - r) / (2 * cell), nzv = (u - d) / (2 * cell), q = 1 / Math.hypot(nxv, 1, nzv); nor[i * 3] = nxv * q; nor[i * 3 + 1] = q; nor[i * 3 + 2] = nzv * q; }
  const mouth = (i) => { const x = x0 + (i % W) * cell; return x > 66 && caveSdf(x, z0 + Math.floor(i / W) * cell) < 2.4; };
  const CX = 6, CZ = 4, qx = nx / CX, qz = nz / CZ; let tris = 0;
  for (let cz = 0; cz < CZ; cz++) for (let cx = 0; cx < CX; cx++) {
    const remap = new Map(), pos = [], nr = [], wt = [], idx = [], ink = [];
    const vert = (i) => { let k = remap.get(i); if (k === undefined) { k = pos.length / 3; remap.set(i, k); pos.push(x0 + (i % W) * cell, h[i], z0 + Math.floor(i / W) * cell); nr.push(nor[i * 3], nor[i * 3 + 1], nor[i * 3 + 2]); wt.push(f.sand[i], f.grass[i], f.dirt[i], f.cobble[i]); } return k; };
    // Where the cave comes out, the cliff is cut along the tunnel itself. Leaving out whole triangles tore a hole as high as the cliff, and the sky showed through it from inside.
    const clear = (p) => { const s = caveSdf(p[0], p[2]); if (s > -0.3) return s + 0.3; const up = p[1] - caveFloor(p[0], p[2]); return Math.max(up - caveHead(p[0], p[2], s) + 0.3, 0.02 - up); };   // above 0: solid ground, not tunnel. The cliff laps a hand's breadth over the lining, so no light comes in between
    /** Draws what is left of a triangle that the tunnel runs through. false: it does not. */
    const trim = (a, b, c) => {
      const N = 9, P = [a, b, c].map((i) => [x0 + (i % W) * cell, h[i], z0 + Math.floor(i / W) * cell, nor[i * 3], nor[i * 3 + 1], nor[i * 3 + 2], f.sand[i], f.grass[i], f.dirt[i], f.cobble[i]]), at = (u, v) => P[0].map((q, k) => q + ((P[1][k] - q) * u + (P[2][k] - q) * v) / N), T = [];
      for (let u = 0; u < N; u++) for (let v = 0; u + v < N; v++) { T.push([at(u, v), at(u + 1, v), at(u, v + 1)]); if (u + v < N - 1) T.push([at(u + 1, v), at(u + 1, v + 1), at(u, v + 1)]); }
      if (!T.some((t) => t.some((p) => clear(p) <= 0))) return false;
      const put = (p) => { const k = pos.length / 3; pos.push(p[0], p[1], p[2]); nr.push(p[3], p[4], p[5]); wt.push(p[6], p[7], p[8], p[9]); return k; };
      for (const t of T) {
        const g = t.map(clear), out = []; if (g.every((v) => v <= 0)) continue;
        for (let i = 0; i < 3; i++) { const j = (i + 1) % 3, up = g[i] > 0; if (up) out.push(t[i]); if (up === g[j] > 0) continue; let lo = t[i], hi = t[j]; for (let n = 0; n < 7; n++) { const m = lo.map((q, k) => (q + hi[k]) / 2); if (clear(m) > 0 === up) lo = m; else hi = m; } out.push(lo); }
        const k = out.map(put); for (let i = 2; i < k.length; i++) idx.push(k[0], k[i - 1], k[i]);
      }
      return true;
    };
    const tri = (a, b, c) => { if (Math.max(h[a], h[b], h[c]) < -2.6) return; if (Math.min(h[a], h[b], h[c]) < 9 && Math.max(h[a], h[b], h[c]) > 1 && (mouth(a) || mouth(b) || mouth(c)) && trim(a, b, c)) return; const A = vert(a), B = vert(b), D = vert(c); idx.push(A, B, D); if (Math.min(nor[a * 3 + 1], nor[b * 3 + 1], nor[c * 3 + 1]) < 0.6 && Math.max(h[a], h[b], h[c]) > 2) ink.push(A, B, D); };
    for (let j = cz * qz; j < (cz + 1) * qz; j++) for (let a = cx * qx; a < (cx + 1) * qx; a++) { const i = j * W + a, b = i + 1, c = i + W, d = c + 1; if (Math.abs(h[i] - h[d]) < Math.abs(h[b] - h[c])) { tri(i, d, b); tri(i, c, d); } else { tri(i, c, b); tri(b, c, d); } }
    if (!idx.length) continue;
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nr, 3)); g.setAttribute('aW', new THREE.Uint8BufferAttribute(wt, 4, true)); g.setIndex(idx); g.computeBoundingSphere(); g.computeBoundingBox(); tris += idx.length / 3;
    const m = new THREE.Mesh(g, mat); m.receiveShadow = true; m.matrixAutoUpdate = false; m.name = `ground_${cx}_${cz}`; group.add(m);
    if (ink.length) { const o = new THREE.BufferGeometry(); o.setAttribute('position', g.attributes.position); o.setAttribute('normal', g.attributes.normal); o.setIndex(ink); o.boundingSphere = g.boundingSphere; const om = new THREE.Mesh(o, outlineMaterial(2)); om.matrixAutoUpdate = false; om.name = 'ground_ink'; group.add(om); }
  }
  group.userData.tris = tris; return group;
}
