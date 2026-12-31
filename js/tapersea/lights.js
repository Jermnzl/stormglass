// What makes Tapersea shine: windows with a lit room behind every one, paper lanterns, candle flames. All of them instanced, a handful of draw calls for the lot.
import * as THREE from 'three';
import { toon, mergeColored, xf } from '../core/toon.js';
import { patch, clamp } from '../world/util.js';

const lin = (h) => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; }, fract = (x) => x - Math.floor(x);
/** Hundreds of the same thing in one call, and only those in front of the lens and near enough: looked through again every few metres and every twenty degrees. extra: { name: [size, numbers] } more instanced numbers. */
class Flock {
  constructor(geo, mat, places, colours, extra, reach, name) {
    const n = places.length, m = (this.mesh = new THREE.InstancedMesh(geo, mat, Math.max(1, n))); this.n = n; this.reach = reach; this.at = places.map((M) => new THREE.Vector3().setFromMatrixPosition(M)); this.M = new Float32Array(n * 16); places.forEach((M, i) => M.toArray(this.M, i * 16)); this.C = new Float32Array(colours); m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(this.C), 3); this.X = Object.entries(extra).map(([k, [size, list]]) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(list), size); geo.setAttribute(k, a); return { size, from: new Float32Array(list), a }; });
    m.instanceMatrix.array.set(this.M); m.name = name; m.frustumCulled = false; m.matrixAutoUpdate = false; this.eye = new THREE.Vector3(1e9, 0, 0); this.look = new THREE.Vector3(); this.way = new THREE.Vector3(); this.count = n;
  }
  update(cam) {
    const E = cam.position, L = cam.getWorldDirection(this.way); if (this.eye.distanceToSquared(E) < 9 && this.look.dot(L) > 0.94) return; this.eye.copy(E); this.look.copy(L); const p = cam.projectionMatrix.elements, wide = Math.min(1.5, Math.atan(Math.hypot(1 / p[0], 1 / p[5])) + 0.42), c = Math.cos(wide), m = this.mesh; let k = 0;
    for (let i = 0; i < this.n; i++) { const a = this.at[i], x = a.x - E.x, y = a.y - E.y, z = a.z - E.z, d = Math.hypot(x, y, z); if (d > this.reach || (d > 7 && x * L.x + y * L.y + z * L.z < d * c)) continue; m.instanceMatrix.array.set(this.M.subarray(i * 16, i * 16 + 16), k * 16); m.instanceColor.array.set(this.C.subarray(i * 3, i * 3 + 3), k * 3); for (const q of this.X) q.a.array.set(q.from.subarray(i * q.size, (i + 1) * q.size), k * q.size); k++; }
    m.count = this.count = k; m.visible = k > 0; for (const a of [m.instanceMatrix, m.instanceColor, ...this.X.map((q) => q.a)]) { a.clearUpdateRanges(); a.addUpdateRange(0, k * a.itemSize); a.needsUpdate = true; }
  }
}

/** Window kinds: how many panes across and down. */
export const CASEMENT = 0, TALL = 1, SHOP = 2, OFFICE = 3, ATTIC = 4, BLIND = 5;
const GLASS = `
  vec3 q = diffuseColor.rgb; float awake = smoothstep(vW.w - .04, vW.w + .02, uAwake * 1.06), sd = vW.w, vd = length(vViewPosition);
  if (vF > .5) { vec2 S = vW.xy, n = vW.z < .5 ? vec2(2., 3.) : vW.z < 1.5 ? vec2(2., 4.) : vW.z < 2.5 ? vec2(4., 2.) : vW.z < 3.5 ? vec2(3., 6.) : vec2(2., 2.), e2 = S * .5 - abs(vL.xy), g = (.5 - abs(fract((vL.xy / S + .5) * n) - .5)) * S / n; float thick = .024 + vd * .0009;
    if (min(e2.x, e2.y) > .075 && min(g.x, g.y) > thick * .5 && vW.z < 4.5) {
      vec3 r = normalize(vRay), warm = mix(vec3(1., .50, .15), vec3(1., .66, .30), fract(sd * 7.3)), c; if (vW.z > 2.5 && vW.z < 3.5) warm = vec3(.74, .78, .70);
      if (vd < 46.) { float W = max(S.x * .8, .9), hi = S.y * .5 + .35, lo = -S.y * .5 - .55, D = 2.1; vec3 ir = 1. / (abs(r) + 1e-4) * sign(r); float tz = D / max(-r.z, .05), tx = (sign(r.x) * W - vL.x) * ir.x, ty = ((r.y > 0. ? hi : lo) - vL.y) * ir.y, t = min(tz, min(tx, ty)); vec3 h = vec3(vL.xy, 0.) + r * t;
        c = ty < min(tx, tz) ? (r.y > 0. ? vec3(.80, .66, .48) : vec3(.20, .11, .08)) : mix(vec3(.62, .30, .22), vec3(.44, .46, .34), fract(sd * 13.7)) * (.86 + .14 * step(.5, fract((h.x + h.z) * 3.2)));
        if (t == tz && fract(sd * 5.1) > .42) { float sh = fract(h.y * 2.3), bk = fract(sin(floor(h.x * 11.) * 7.3 + floor(h.y * 2.3) * 3.1) * 91.7); c = sh < .10 ? vec3(.12, .06, .05) : sh < .45 + .4 * bk ? mix(vec3(.50, .12, .10), mix(vec3(.15, .30, .32), vec3(.72, .56, .30), step(.6, bk)), step(.33, bk)) : vec3(.10, .055, .05); }
        vec3 lp = vec3((fract(sd * 3.7) - .5) * W, S.y * .18, -1.15), k = lp - vec3(vL.xy, 0.); float near = length(k - r * max(dot(k, r), 0.)), d2 = dot(h - lp, h - lp); c *= warm * (.30 + 2.0 / (1. + d2 * 1.5)); c += warm * (exp(-near * near * 90.) * 2.4 + exp(-near * near * 7.) * .35);
        if (fract(sd * 9.1) > .45) { vec2 o = vL.xy + r.xy / max(-r.z, .05) * .75, m = vec2(sin(uTime * (.12 + .2 * fract(sd * 11.)) + sd * 50.) * W * .7, lo + 1.45); o -= m; float man = min(length(o) - .125, max(abs(o.x) - .24 + .5 * max(0., o.y + .16), o.y + .13)); c = mix(vec3(.085, .035, .03) + warm * .04, c, smoothstep(-.012, .012, man)); } // somebody is always up
        float cu = S.x * (.5 - .10 - .16 * fract(sd * 17.)); if (vW.z < 1.5 && fract(sd * 21.) > .3) { vec3 cc = mix(vec3(.46, .10, .10), mix(vec3(.60, .40, .14), vec3(.12, .28, .30), step(.5, fract(sd * 31.))), step(.4, fract(sd * 29.))); float a = abs(vL.x) - r.x * sign(vL.x) * .06; if (a > cu + .05 * sin(vL.y * 2.4)) c = cc * warm * (.95 + .5 * sin(vL.x * 58.)); }
      } else c = warm * (.62 + .3 * fract(sd * 3.7));
      float F = pow(1. - abs(r.z), 4.); c *= .74 + .42 * uLight; vec3 off = vec3(.016, .026, .044) + c * vec3(.10, .13, .17); { float up = clamp(vL.y / S.y + .5, 0., 1.), gl = vL.x + vL.y * .62 + r.x * 1.3, s1 = smoothstep(.10, .085, abs(fract(gl * .55 + sd) - .5)), s2 = smoothstep(.028, .018, abs(fract(gl * .55 + sd - .17) - .5)); off += uSkyTint * (.05 + .15 * up * up + (s1 * .13 + s2 * .10) * (.35 + .65 * up)); } /* nobody at home: the room lies in the dusk, and the glass has the sky in it */
      c = mix(off, c, awake * (.94 + .06 * sin(uTime * 7. + sd * 90.) * step(.7, fract(sd * 6.)))); totalEmissiveRadiance += mix(c, uSkyTint * .5, F * .5); q = vec3(0.); }
    else if (vW.z < 4.5) totalEmissiveRadiance += q * vec3(1., .5, .2) * .35 * awake; } // the bars catch the light behind them
  diffuseColor.rgb = q;`;

/** add(matrix, w, h, kind, seed, frame colour): the matrix turns and places the middle of its face, no scale; its back is .16 m behind that. */
export function createWindows(U) {
  const list = []; let flock = null;
  return {
    list, add(m, w, h, kind = 0, seed = 0, frame = 0x241d22) { list.push({ m: m.clone(), w, h, kind, seed: 0.02 + 0.96 * fract(seed), frame, p: new THREE.Vector3().setFromMatrixPosition(m) }); },
    build(kit) {
      const mat = patch(toon(0xffffff, { rim: 0.3 }), 't-window', (s) => {
        for (const k of ['uTime', 'uLight', 'uAwake', 'uSkyTint']) s.uniforms[k] = U[k];
        s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aW; varying vec4 vW; varying vec3 vL, vRay; varying float vF;')
          .replace('#include <begin_vertex>', 'vec3 transformed = position * vec3(aW.xy, .16) - vec3(0., 0., .08); { vW = aW; vL = vec3(transformed.xy, 0.); vF = normal.z; mat3 m = mat3(instanceMatrix); vRay = transformed - (cameraPosition - instanceMatrix[3].xyz) * m; }');
        s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vW; varying vec3 vL, vRay; varying float vF; uniform float uTime, uLight, uAwake; uniform vec3 uSkyTint;').replace('#include <color_fragment>', '#include <color_fragment>\n' + GLASS);
      });
      const g0 = new THREE.BoxGeometry(1, 1, 1).toNonIndexed(), cut = (a, n) => { const s = a.array, o = []; for (let i = 0; i < 36; i++) if (i < 30) o.push(...s.slice(i * n, i * n + n)); return new THREE.Float32BufferAttribute(o, n); }; // no back
      const col = new THREE.Color(), g = new THREE.BufferGeometry(); g.setAttribute('position', cut(g0.attributes.position, 3)); g.setAttribute('normal', cut(g0.attributes.normal, 3)); { flock = new Flock(g, mat, list.map((w) => w.m), list.flatMap((w) => { col.set(w.frame); return [col.r, col.g, col.b]; }), { aW: [4, list.flatMap((w) => [w.w, w.h, w.kind, w.seed])] }, 190, 'windows'); const m = flock.mesh; kit.outdoors.add(m);
        const F = lin(0xffb45e), C = lin(0xbcc4b0); m.userData.look = (x, y, z, nx, ny, nz, e) => { const [w, h, kind, sd] = e.size, [u, v] = e.uv, n = [[2, 3], [2, 4], [4, 2], [3, 6], [2, 2], [1, 1]][kind], a = Math.min(w / 2 - Math.abs(u), h / 2 - Math.abs(v)), gx = (0.5 - Math.abs(fract((u / w + 0.5) * n[0]) - 0.5)) * w / n[0], gy = (0.5 - Math.abs(fract((v / h + 0.5) * n[1]) - 0.5)) * h / n[1]; if (!e.front || kind === 5 || a < 0.075 || Math.min(gx, gy) < 0.02) return e.c.map((q) => q * 0.5); const q = kind === 3 ? C : F, k2 = 0.45 + 0.6 * fract(sd * 3.7) + 0.35 * (v / h); return q.map((o) => o * k2); }; } // look: for the renderer without a browser
    },
    update(cam) { flock?.update(cam); }, get flock() { return flock; },
  };
}

/** Paper lanterns that swing a little. add(p, size, colour): p is where it hangs from. */
/** plain: with a third fewer corners, for a town that has a hundred of them in one picture on a phone. */
export function createLanterns(U, plain = false) {
  const list = []; let flock = null;
  return {
    list, add(p, s = 1, c = 0xffa64d) { list.push({ p: p.clone(), s, c }); },
    build(kit) {
      const lathe = (pts, n = 6) => { const g = new THREE.LatheGeometry(pts.map(([a, b]) => new THREE.Vector2(a, b)), n); return g; }, g = mergeColored([{ geo: plain ? lathe([[0.10, -0.63], [0.225, -0.54], [0.272, -0.39], [0.23, -0.24], [0.10, -0.12]], 7) : lathe([[0.10, -0.63], [0.20, -0.57], [0.245, -0.50], [0.25, -0.47], [0.272, -0.385], [0.25, -0.28], [0.236, -0.25], [0.18, -0.165], [0.10, -0.12]], 8), color: 0xffffff }, { geo: new THREE.CylinderGeometry(0.08, 0.12, 0.07, 5), color: 0x1c1518, matrix: xf(0, -0.09, 0) }, { geo: new THREE.CylinderGeometry(0.11, 0.06, 0.05, 5, 1, true), color: 0x1c1518, matrix: xf(0, -0.65, 0) }, { geo: new THREE.BoxGeometry(0.015, 0.09, 0.015), color: 0x1c1518, matrix: xf(0, -0.03, 0) }]);
      const mat = patch(toon(0xffffff, { vertexColors: true, rim: 0.4 }), 't-lantern', (s) => { Object.assign(s.uniforms, { uTime: U.uTime, uLight: U.uLight, uAwake: U.uAwake });
        s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime; varying float vLit, vId;').replace('#include <begin_vertex>', 'vec3 transformed = position; { float ph = uTime * 1.5 + instanceMatrix[3].x * 2.1 + instanceMatrix[3].z * 1.3, a = .13 * sin(ph), b = .09 * cos(ph * .8); transformed.x -= position.y * a; transformed.z -= position.y * b; transformed *= smoothstep(1.7, 3.7, distance(cameraPosition, instanceMatrix[3].xyz)); vLit = step(.5, color.r) * (.62 + .9 * exp(-pow((position.y + .40) * 5., 2.))); vId = fract(instanceMatrix[3].x * .37 + instanceMatrix[3].z * .71); }');
        s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uLight, uAwake; varying float vLit, vId;').replace('#include <color_fragment>', '#include <color_fragment>\n{ float on = max(smoothstep(vId - .04, vId + .02, uAwake * 1.06), step(vId, .10)); totalEmissiveRadiance += diffuseColor.rgb * vLit * (.55 + .55 * uLight) * on; diffuseColor.rgb *= mix(.8, .35, step(.1, vLit) * on); }'); });
      const col = new THREE.Color(); for (const w of list) kit.flames.add(w.p.clone().setY(w.p.y - 0.38 * w.s), w.s * 1.5, w.c, false); flock = new Flock(g, mat, list.map((w, i) => new THREE.Matrix4().makeRotationY(i * 1.7).scale(new THREE.Vector3(w.s, w.s, w.s)).setPosition(w.p)), list.flatMap((w) => { col.set(w.c); return [col.r, col.g, col.b]; }), {}, 48, 'lanterns'); flock.mesh.userData.look = (x, y, z, nx, ny, nz, e) => (e.c[0] > 0.1 ? e.c.map((q) => q * 1.15) : e.c); kit.outdoors.add(flock.mesh);
    },
    /** Further off than this a lantern is only its light (js createFlames draws a dot in the middle of it). */ update(cam) { flock?.update(cam); }, get flock() { return flock; },
  };
}

/** Candle flames, and the soft light round lanterns: one draw call. add(p, size, colour, flame): the size is how far its light reaches; flame false leaves out the flame itself. A flame is about a sixth of that. */
export function createFlames(U) {
  const list = []; let mesh = null;
  return {
    list, add(p, s = 1, c = 0xffb050, flame = true, keep = 0) { list.push([p.x, p.y, p.z, s, ...lin(c), (flame ? 1 : -1) * (0.05 + fract(p.x * 3.1 + p.z * 7.7) * 0.9), keep]); },
    build(kit) {
      if (!list.length) return; const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('aP', new THREE.InstancedBufferAttribute(new Float32Array(list.flatMap((a) => a.slice(0, 4))), 4)); g.setAttribute('aC', new THREE.InstancedBufferAttribute(new Float32Array(list.flatMap((a) => a.slice(4, 8))), 4)); g.setAttribute('aK', new THREE.InstancedBufferAttribute(new Float32Array(list.map((a) => a[8])), 1)); g.instanceCount = list.length;
      mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, /* light on light never gets brighter than white: a hundred lanterns glow, they do not burn out */ blending: THREE.CustomBlending, blendSrc: THREE.OneMinusDstColorFactor, blendDst: THREE.OneFactor, toneMapped: false, uniforms: { uTime: U.uTime, uLight: U.uLight, uAwake: U.uAwake, uFogNF: U.uFogNF },
        vertexShader: 'attribute vec4 aP, aC; attribute float aK; varying vec2 vQ; varying vec4 vC; varying float vD; uniform float uTime, uLight, uAwake; uniform vec2 uFogNF; void main(){ vQ = position.xy; float id = abs(aC.w), on = max(aK, smoothstep(id - .04, id + .02, uAwake * 1.06)); vec4 p = viewMatrix * vec4(aP.xyz, 1.); float d = -p.z; vD = smoothstep(42., 48., d); float k = (.45 + .75 * uLight) * (.93 + .07 * sin(uTime * 9. + id * 60.)) * on * (1. - .85 * smoothstep(uFogNF.x, uFogNF.y, d)); vC = vec4(aC.rgb * k, aC.w); p.xyz *= 1. - min(min(aP.w * .3, .5) / length(p.xyz), .4); p.xy += position.xy * aP.w; gl_Position = on < .01 || d < .3 ? vec4(2., 2., 2., 1.) : projectionMatrix * p; vC.rgb *= aC.w > 0. ? smoothstep(.9, 2.6, d) : smoothstep(1., 4., d); }',
        fragmentShader: `varying vec2 vQ; varying vec4 vC; varying float vD; uniform float uTime; void main(){ float l = length(vQ), a = (vC.w > 0. ? .15 : .085) * pow(max(0., 1. - l), 2.2); vec3 c = vC.rgb * a; if (vC.w > 0.) { vec2 f = vQ * vec2(9., 5.2); f.x += (sin(uTime * 6. + vC.w * 40. + f.y * 1.9) * .13 + sin(uTime * 11.3 + vC.w * 70. - f.y * 3.1) * .05) * max(f.y + .15, 0.); f.y *= 1. - .10 * sin(uTime * 7.7 + vC.w * 90.); float w = f.y < 0. ? length(f * vec2(1., 1.5)) : length(vec2(f.x / max(.05, 1. - f.y * .62), f.y * .25)); vec3 hot = vec3(1., .95, .74), own = vC.rgb / max(.35, max(vC.r, max(vC.g, vC.b))), deep = own * own * vec3(1., .62, .52) * 1.15, mid = mix(own, vec3(1., .80, .36) * max(own.r, .4), .30); float core = length(vec2(f.x * 1.9, (f.y + .22) * 1.5)); c += mix(deep, mix(mid, hot, smoothstep(.80, .30, core)), smoothstep(.96, .60, w)) * smoothstep(1., .90, w) * step(f.y, 1.6); /* a small bright heart low down, then yellow, and its own deep colour towards the edge and the tip: a flame, and no white leaf */ } else c += vC.rgb * vD * smoothstep(.20, .15, l); gl_FragColor = vec4(c, 1.);
          #include <colorspace_fragment>
        }` })); mesh.name = 'flames'; mesh.frustumCulled = false; mesh.renderOrder = 6; mesh.userData.look = null; kit.group.add(mesh); kit.flameList = list;
    },
    update() {}, get mesh() { return mesh; },
  };
}
