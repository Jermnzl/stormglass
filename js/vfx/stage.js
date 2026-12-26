// The effects stage: pools, clock, hit-stop, shake, overlay and the Act timeline that every move is written on.
import * as THREE from 'three';
import { fxMaterial, OVERLAY_FRAG, V_OVERLAY, PREMULT, allModes, INK_FRAG, INK_STYLE, V_INK, cutoutMaterial } from './shaders.js';
import { noiseTexture, atlasTexture, makeRng } from './textures.js';
import { Particles } from './particles.js';
import { floorAt } from '../core/ground.js';
import { addOutline } from '../core/toon.js';
import { SOLIDS, swarm, hideAll, crystalGeo, splinterGeo, prismGeo, facetGeo, bellGeo, waveGeo, anvilGeo, hammerGeo, petalGeo, bulbsGeo, haliteGeo } from './solids.js';

const V3 = THREE.Vector3;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, k) => a + (b - a) * k;
export const eOut = (k) => 1 - Math.pow(1 - k, 3), eIn = (k) => k * k * k, eIO = (k) => k * k * (3 - 2 * k), eBack = (k) => 1 + 2.7 * Math.pow(k - 1, 3) + 1.7 * Math.pow(k - 1, 2);
/** Main, hot and deep tones per aspect: hot = core, deep = ink edge. */
export const TONE = {
  storm: [0xf4d03f, 0xfffbe2, 0x2b2a63], tide: [0x2f8fc4, 0xe2f6f2, 0x0b3354], ember: [0xe8602c, 0xffe07a, 0x5c1620], bloom: [0x86b83e, 0xfbe678, 0x23421d], stone: [0xa08a6c, 0xf0e2c4, 0x3a3028], gale: [0x9fd3e0, 0xffffff, 0x2f6078],
  glass: [0x7ff0dc, 0xf6fffc, 0x11606a], iron: [0x8694a3, 0xf4f8fb, 0x27313d], gloom: [0x7a52a6, 0xd9b8ff, 0x150b26], dawn: [0xffd98a, 0xfffcf2, 0xb0642c], echo: [0xc77fd0, 0xffeaff, 0x431c5c], fang: [0xc2553f, 0xfff0de, 0x46121a],
};

/** Multi-strand camera-facing ribbon; points are written straight into its buffers. */
export class Ribbon extends THREE.Mesh {
  constructor(mat, strands, pts) {
    const n = strands * pts * 2, g = new THREE.BufferGeometry(), ix = [];
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('aTan', new THREE.BufferAttribute(new Float32Array(n * 3), 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('aS', new THREE.BufferAttribute(new Float32Array(n * 4), 4).setUsage(THREE.DynamicDrawUsage));
    for (let s = 0; s < strands; s++) for (let i = 0; i < pts - 1; i++) { const a = (s * pts + i) * 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    g.setIndex(ix); super(g, mat); this.strands = strands; this.pts = pts; this.frustumCulled = false;
  }
  /** fn(out, u, strand, i) sets the point; width(u, strand) returns half-width in metres. */
  shape(s, fn, width) {
    const { pts } = this, P = this.geometry.attributes.position.array, W = this.geometry.attributes.aS.array;
    for (let i = 0; i < pts; i++) { const u = i / (pts - 1), a = (s * pts + i) * 2; fn(_o, u, s, i); const w = width(u, s); for (let k = 0; k < 2; k++) { const p = (a + k) * 3, q = (a + k) * 4; P[p] = _o.x; P[p + 1] = _o.y; P[p + 2] = _o.z; W[q] = u; W[q + 1] = k ? 1 : -1; W[q + 2] = this.strands > 1 ? s / (this.strands - 1) : 0; W[q + 3] = w; } }
  }
  /** Recompute tangents and upload; call once after shaping strands. */
  commit() {
    const { pts, strands } = this, at = this.geometry.attributes, P = at.position.array, T = at.aTan.array;
    for (let s = 0; s < strands; s++) for (let i = 0; i < pts; i++) { const a = (s * pts + Math.min(i + 1, pts - 1)) * 6, b = (s * pts + Math.max(i - 1, 0)) * 6, c = (s * pts + i) * 6; const x = P[a] - P[b], y = P[a + 1] - P[b + 1], z = P[a + 2] - P[b + 2]; T[c] = T[c + 3] = x; T[c + 1] = T[c + 4] = y; T[c + 2] = T[c + 5] = z; }
    at.position.needsUpdate = at.aTan.needsUpdate = at.aS.needsUpdate = true;
  }
  hide(s) { this.shape(s, (o) => o.set(0, -99, 0), () => 0); }
}
/** A second skin moves with the bones of the first and is taken to be the same size: left to itself, three would bend every point of the body to measure it, right in the middle of a blow. */
const wear = (m, o) => { m.bindMode = o.bindMode; m.bind(o.skeleton, o.bindMatrix); m.boundingSphere = o.boundingSphere || o.geometry.boundingSphere || new THREE.Sphere(new V3(), 1); };
const _bm = new THREE.Matrix4(), _o = new V3(), _v = new V3(), _c = new THREE.Color(), Z = new V3(0, 0, 1);

const SHELL_GEO = {
  cyl: () => new THREE.CylinderGeometry(1, 1, 1, 28, 6, true).translate(0, .5, 0), flare: () => new THREE.CylinderGeometry(1.5, .8, 1, 30, 6, true).translate(0, .5, 0), funnel: () => { const g = new THREE.CylinderGeometry(1, 1, 1, 30, 10, true).translate(0, .5, 0), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), r = .28 + .95 * Math.pow(y, 1.35); p.setX(i, p.getX(i) * r); p.setZ(i, p.getZ(i) * r); } g.computeVertexNormals(); return g; },
  flame: () => { const g = new THREE.CylinderGeometry(1, 1, 1, 36, 14, true).translate(0, .5, 0), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), r = .92 + .3 * Math.sin(Math.min(1, y * 2.6) * 3.14) - .52 * Math.pow(y, 1.5); p.setX(i, p.getX(i) * r); p.setZ(i, p.getZ(i) * r); } g.computeVertexNormals(); return g; },
  dome: () => new THREE.SphereGeometry(1, 32, 14, 0, Math.PI * 2, 0, Math.PI / 2), ball: () => new THREE.SphereGeometry(1, 28, 18), cone: () => { const g = new THREE.CylinderGeometry(1, .09, 1, 24, 6, true).translate(0, .5, 0).rotateX(Math.PI / 2); return g; }, horn: () => new THREE.ConeGeometry(1, 1.6, 26, 5, true).rotateX(Math.PI / 2),
  bell: () => bellGeo(), wave: () => waveGeo(), sheet: () => new THREE.PlaneGeometry(1, 1, 1, 1).rotateX(-Math.PI / 2), prism: () => prismGeo(), facet: () => facetGeo(), crystal: () => crystalGeo(), splinter: () => splinterGeo(),
  // chapter two: wall runs from x = 0 to 1 and stands on y = 0; pane is the oval glass of a mirror
  wall: () => new THREE.PlaneGeometry(1, 1, 1, 1).translate(.5, .5, 0), pane: () => new THREE.CircleGeometry(1, 40), anvil: () => anvilGeo(), hammer: () => hammerGeo(), petal: () => petalGeo(), bulbs: () => bulbsGeo(),
  // the statuses: a flat picture with its foot at the origin, and a lump of rock salt
  card: () => new THREE.PlaneGeometry(1, 1).translate(0, .5, 0), halite: () => haliteGeo(),
};
/** Effect surfaces that get an ink outline of their own, and in what colour; and the order the see-through ones are drawn in. */
const INKED = { molten: 0x1c0c10, salt: 0x3c4630 }, ORDER = { glass: 8, molten: 8, salt: 8, sheet: 4, looking: 19, double: 22, curtain: 21, lens: 24 };

/** What each surface is really drawn on in the moves: one of many, or alone, are two programs to the graphics card. */
const WARM = { glass: ['shell:crystal:glass:30', 'shell:prism:glass'], beam: 'shell:cone:beam', wave: 'shell:wave:wave', sheet: 'shell:sheet:sheet', ghost: ['shell:cyl:ghost', 'ghost'], molten: ['shell:crystal:molten:24', 'shell:anvil:molten'], light: 'shell:hammer:light', shade: 'ghost:shade', double: 'ghost:double', looking: 'shell:pane:looking', lens: ['shell:petal:lens:12', 'shell:bulbs:lens'], curtain: 'shell:wall:curtain', lick: 'shell:card:lick:14', dream: 'shell:card:dream:8', glyph: 'shell:card:glyph:8', salt: 'shell:halite:salt:26' };
/** What stands in an impact panel as a cut-out, besides everything that is solid. */
const CUT = new Set(['bell', 'crystal', 'splinter', 'prism', 'horn', 'anvil', 'hammer']);
/** A later chapter brings its own props and surfaces (props-d.js, props-e.js) and hangs them up here. */
export const extend = ({ geos, solids, warm, inked, order, cut = [] }) => { Object.assign(SHELL_GEO, geos); Object.assign(SOLIDS, solids); Object.assign(WARM, warm); Object.assign(INKED, inked); Object.assign(ORDER, order); for (const g of cut) CUT.add(g); };

export class Stage {
  constructor(G) {
    this.G = G; this.rnd = makeRng(1234); this.q = { low: 0, med: 1, high: 2 }[G.quality] ?? 1; this.count = [.45, .8, 1.25][this.q];
    this.group = new THREE.Group(); this.group.name = 'vfx'; G.scene.add(this.group);
    this.shared = { uNoise: { value: noiseTexture() }, uMap: { value: atlasTexture(this.q ? 128 : 64) }, uT: { value: 0 } };
    this.p = new Particles([700, 1500, 2800][this.q], this.shared, this.rnd); this.p.scale = this.count; this.group.add(this.p.mesh);
    this.pools = new Map(); this.geos = new Map(); this.acts = []; this.skins = new WeakMap(); this.skinList = []; this.speed = 1; this.stop = 0; this.stopRate = 1; this.flashCool = 0; this.cues = null;
    this.shakeAmt = 0; this.shakeT = 0; this.shakeDur = 1; this.shakeOffset = new V3(); this.shakeRoll = 0; this.shakeClock = 0; this._applied = true;
    this._overlay();
  }
  get calm() { return !!this.G.state?.settings?.reduceFlash || this._rm; }
  _overlay() {
    this._rm = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches; const g = new THREE.PlaneGeometry(1, 1);
    this.ov = { uC: { value: new THREE.Vector2() }, uAspect: { value: 1 }, uLines: { value: 0 }, uDir: { value: 0 }, uFlash: { value: 0 }, uVig: { value: 0 }, uBars: { value: 0 }, uHaze: { value: 0 }, uStep: { value: 0 }, uLineCol: { value: new THREE.Color(1, 1, 1) }, uFlashCol: { value: new THREE.Color(1, 1, 1) }, uVigCol: { value: new THREE.Color(0x10182a) }, uHazeCol: { value: new THREE.Color().setRGB(.62, .73, .76) } };
    const u = { ...this.shared, uK: { value: 0 }, uA: { value: 1 }, uC1: { value: new THREE.Color() }, uC2: { value: new THREE.Color() }, uC3: { value: new THREE.Color() }, uP: { value: new THREE.Vector4() }, ...this.ov };
    const flat = { ...PREMULT, depthTest: false }; this.over = new THREE.Mesh(g, new THREE.ShaderMaterial({ vertexShader: V_OVERLAY, fragmentShader: OVERLAY_FRAG, uniforms: u, ...flat }));
    // white minus the picture = a photographic negative: the first beat of an impact frame, with no post-processing pass
    this.neg = new THREE.Mesh(g, new THREE.ShaderMaterial({ vertexShader: V_OVERLAY, fragmentShader: 'uniform vec3 uN; void main(){ gl_FragColor = vec4(uN, 1.); }', uniforms: { uN: { value: new THREE.Color(1, 1, 1) } }, transparent: true, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendEquation: THREE.SubtractEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendEquationAlpha: THREE.AddEquation, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor }));
    // the inked panel of an impact frame wipes colour and depth; cutouts of the fighters are then drawn into it
    const iu = this.iu = { ...this.shared, uC: this.ov.uC, uAspect: this.ov.uAspect, uStep: this.ov.uStep, uStyle: { value: 0 }, uC1: { value: new THREE.Color() }, uC2: { value: new THREE.Color() }, uC3: { value: new THREE.Color() }, uSun: { value: new V3(0, 1, 0) } };
    this.ink = new THREE.Mesh(g, new THREE.ShaderMaterial({ vertexShader: V_INK, fragmentShader: INK_FRAG, uniforms: iu, transparent: true, blending: THREE.NoBlending, depthTest: true, depthFunc: THREE.AlwaysDepth, depthWrite: true })); this.ink.renderOrder = 990;
    this.cutMat = [cutoutMaterial(false, iu, .3), cutoutMaterial(true, iu), cutoutMaterial(false, iu, .95)]; this.cuts = new WeakMap(); this.cutOn = [];
    // night behind the effects: it multiplies the finished picture and is drawn before any effect, so beams and sparks keep their full light. uGlow = a pocket left bright: x, y, radius, strength
    this.duskU = { uTint: { value: new THREE.Color(0x2a3050) }, uDusk: { value: 0 }, uAspect: this.ov.uAspect, uGlow: { value: new THREE.Vector4(0, 0, 1, 0) } };
    this.duskMesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ vertexShader: V_OVERLAY, fragmentShader: `uniform vec3 uTint; uniform float uDusk, uAspect; uniform vec4 uGlow; varying vec2 vUv; void main(){ vec2 p = (vUv * 2. - 1. - uGlow.xy) * vec2(uAspect, 1.); float g = (1. - smoothstep(uGlow.z * .2, uGlow.z, length(p))) * uGlow.w; gl_FragColor = vec4(mix(vec3(1.), uTint, uDusk * (1. - g)), 1.); }`, uniforms: this.duskU, transparent: true, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcColorFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor }));
    this.duskMesh.renderOrder = 2; this.duskK = 0; this.duskMesh.frustumCulled = false; this.duskMesh.visible = false; this.group.add(this.duskMesh);
    this.over.renderOrder = 1000; this.neg.renderOrder = 999; for (const m of [this.over, this.neg, this.ink]) { m.frustumCulled = false; m.visible = false; this.group.add(m); }
    this.linesT = this.flashT = this.vigT = this.impT = this.barsT = 0; this.linesDur = this.flashDur = this.vigDur = 1; this.linesAmt = this.flashAmt = this.vigAmt = 0; this.impOn = false; this.focus = new V3();
  }
  /** How far low paving (the arena, a deck) lies over the earth here; effects belong on top of it. */
  lift(x, z, y) { const w = this.G.world; if (!w?.resolve || !w.heightAt) return 0; const d = floorAt(w, x, z, y, true) - w.heightAt(x, z); return d > 0 && d < .15 ? d : 0; }
  heightAt(x, z, y, up = this.lift(x, z, y)) { const h = this.G.world?.heightAt?.(x, z); return h === undefined || !isFinite(h) || Math.abs(h - y) > 1.3 ? y : h + up; }
  // ---- screen language
  /** Speed lines: dir 0 radial from the focus point, 1 / -1 sideways. */
  lines(secs = .4, amt = .8, color = 0xffffff, dir = 0) { this.linesT = this.linesDur = secs; this.linesAmt = amt * (this.calm ? .45 : 1); this.ov.uLineCol.value.set(color); this.ov.uDir.value = dir; }
  flash(color = 0xffffff, secs = .22, amt = .8) { if (this.flashCool > 0 && this.flashT > 0) return; this.flashT = this.flashDur = secs * (this.calm ? 1.6 : 1); this.flashAmt = amt * (this.calm ? .22 : 1); this.ov.uFlashCol.value.set(color); }
  mood(color = 0x10182a, secs = 1, amt = .8) { this.vigT = this.vigDur = secs; this.vigAmt = amt; this.ov.uVigCol.value.set(color); }
  /** Impact frame: two frames of negative, then a flat inked panel in the aspect's own pattern with the fighters cut out of it, then a short
   *  local flash. tones = an aspect id or [main, hot, deep]. At most one every 0.4 s; calm mode gets a faint glow instead. */
  impact(pos, tones = 'gloom', act = null, style = null) {
    if (this.flashCool > 0) return; this.flashCool = .4; if (pos) this.focus.copy(pos); if (this.calm) { this.flash(0xffffff, .18, .8); return; } this.impOn = true; this.impT = 0; const T = Array.isArray(tones) ? tones : TONE[tones] || TONE.gloom, u = this.iu;
    u.uC1.value.set(T[0]); u.uC2.value.set(T[1]); u.uC3.value.set(T[2]); u.uStyle.value = INK_STYLE[style || (Array.isArray(tones) ? 'iron' : tones)] ?? 0; this.flashTone = T[1]; this._cut(act);
  }
  /** Collect the bodies and solid props that belong in the panel. Cutouts are children of what they copy and are kept for next time. */
  _cut(act) {
    this._uncut(); if (!act) return; const src = []; for (const b of act.B === act.A ? [act.A] : [act.A, act.B]) if (b.omen?.root.visible) src.push(...bodyMeshes(b.omen, true)); for (const o of act.things) if (o.visible && (/^(solid|ghost:)/.test(o.userData.key) || CUT.has(o.userData.key.split(':')[1]))) o.traverse((q) => { if (q.isMesh && !q.userData.isOutline && !q.userData.fx) src.push(q); });
    for (const o of src) {
      let m = this.cuts.get(o); if (!m) { const mc = o.material.color, mat = this.cutMat[o.geometry.attributes.color ? 1 : mc && mc.r + mc.g + mc.b > 1.1 ? 2 : 0]; m = o.isSkinnedMesh ? new THREE.SkinnedMesh(o.geometry, mat) : o.isInstancedMesh ? new THREE.InstancedMesh(o.geometry, mat, o.count) : new THREE.Mesh(o.geometry, mat); if (o.isInstancedMesh) m.instanceMatrix = o.instanceMatrix; if (o.isSkinnedMesh) wear(m, o); m.userData.fx = m.userData.isOutline = true; m.renderOrder = 991; m.frustumCulled = false; m.visible = false; o.add(m); this.cuts.set(o, m); }
      if (o.isInstancedMesh) m.count = o.count; this.cutOn.push(m);
    }
  }
  _uncut() { for (const m of this.cutOn) m.visible = false; this.cutOn.length = 0; }
  /** Darken everything behind the effects, for this frame only: acts call it every frame, the darkest one wins. tint = what white becomes, as seen on screen. */
  darken(k, tint = 0x2a3050) { if (k <= this.duskK) return; this.duskK = k; const c = this.duskU.uTint.value; c.r = (tint >> 16 & 255) / 255; c.g = (tint >> 8 & 255) / 255; c.b = (tint & 255) / 255; }
  /** What colour the air at the edges of the picture is; null for sea fog. */
  hazeCol(hex) { const c = this.ov.uHazeCol.value; if (hex == null) c.setRGB(.62, .73, .76); else c.set(hex); }
  /** Leave a pocket of light in the dark round a point in the world: radius as a share of half the picture's height. */
  pocket(pos, radius = 1, k = 1) { const cam = this.G.camera, u = this.duskU.uGlow.value; if (!cam) return; _v.copy(pos).project(cam); if (_v.z < 1) u.set(clamp(_v.x, -1.5, 1.5), clamp(_v.y, -1.5, 1.5), radius, k); }
  /** The last thing in a frame, when everybody has said how dark they want it. */
  settle() { this.duskU.uDusk.value = clamp(this.duskK); this.duskMesh.visible = this.duskK > .004; }
  hitStop(secs = .07, rate = .04) { this.stop = Math.max(this.stop, secs); this.stopRate = rate; }
  shake(amt = .2, secs = .35) { amt *= this.calm ? .3 : 1; if (amt >= this.shakeAmt * (this.shakeT / this.shakeDur)) { this.shakeAmt = amt; this.shakeT = this.shakeDur = secs; } }
  applyShake(cam) { if (this._applied) return; this._applied = true; if (this.shakeT <= 0) return; cam.position.add(_v.copy(this.shakeOffset).applyQuaternion(cam.quaternion)); cam.rotateZ(this.shakeRoll); cam.updateMatrixWorld(); }
  // ---- pools
  geo(k) { let g = this.geos.get(k); if (!g) this.geos.set(k, g = SHELL_GEO[k]()); return g; }
  /** Borrow a pooled object. Keys: decal:mode, bill:mode, shell:geo:mode[:instances], rib:mode:strands:points, solid:name, ghost[:mode]. */
  take(key) {
    let pool = this.pools.get(key); if (!pool) this.pools.set(key, pool = []); let o = pool.pop(); if (!o) { o = this._make(key); o.userData.key = key; }
    o.visible = o.matrixAutoUpdate = true; if (INKED[key.split(':')[2]]) for (const q of o.children) q.visible = !q.userData.fx; /* its ink, not the flat cut-out that an impact once hung on it */ o.position.set(0, 0, 0); o.rotation.set(0, 0, 0); o.scale.set(1, 1, 1); if (o.parent !== this.group) this.group.add(o); if (o.isInstancedMesh) hideAll(o);
    if (key[0] === 's' && key[1] === 'o') { const k = clamp(this.G.world?.dark ?? 0) * .7; o.traverse((q) => { const l = q.material?.userData?.lift; if (l) l.value = k; }); } // props carry their own light after dark
    const u = o.material?.uniforms; if (u?.uK) { u.uK.value = 1; u.uA.value = 1; u.uP.value.set(0, 0, 0, 0); if (u.uRot) { u.uRot.value = 0; u.uPush.value = 0; u.uStretch.value.set(1, 1); u.uOff.value.set(0, 0); } }
    return o;
  }
  give(o) { if (!o.userData.key || !o.visible && this.pools.get(o.userData.key).includes(o)) return; o.visible = false; if (o.parent !== this.group) this.group.add(o); this.pools.get(o.userData.key).push(o); }
  _make(key) {
    const [fam, a, b, c] = key.split(':'), mat = (f, m) => fxMaterial(f, m, this.shared); let m;
    if (fam === 'decal') { const g = new THREE.PlaneGeometry(1, 1, 12, 12).rotateX(-Math.PI / 2); g.setAttribute('aH', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count), 1)); m = new THREE.Mesh(g, mat('decal', a)); m.renderOrder = 5; }
    else if (fam === 'bill') { m = new THREE.Mesh(this.geo2 ??= new THREE.PlaneGeometry(1, 1), mat('bill', a)); m.renderOrder = 45; if (a === 'crescent' || a === 'rune') m.material.depthTest = false; }
    else if (fam === 'shell') { const mt = mat('shell', b); m = c ? swarm(this.geo(a), mt, +c, b === 'glass' || INKED[b] ? 2 : 0, INKED[b] || 0x0d4a55) : new THREE.Mesh(this.geo(a), mt); if (!c && INKED[b]) addOutline(m, 2.6, INKED[b]); m.renderOrder = ORDER[b] || 20; }
    else if (fam === 'rib') { m = new Ribbon(mat('ribbon', a), +b, +c); m.renderOrder = 30; }
    else if (fam === 'solid') m = SOLIDS[a]();
    else if (fam === 'ghost') { const g = new THREE.BufferGeometry(); g.boundingSphere = new THREE.Sphere(new V3(0, .6, 0), 2); /* only used to sort by distance: measuring ten thousand points for that costs a frame */ this._ghostBuf(g, 9000); m = new THREE.Mesh(g, mat('shell', a || 'ghost')); m.renderOrder = ORDER[a] || 18; }
    m.frustumCulled = false; return m;
  }
  _ghostBuf(g, n) { g.dispose(); for (const k of ['position', 'normal']) g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(n * 3), 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2), 2)); g.userData.cap = n; }
  /** Freeze a copy of an omen's current pose into one mesh (one draw call). Stored relative to its feet. */
  snapshot(omen, m) {
    if (!omen) return m; omen.root.updateWorldMatrix(true, true); const list = bodyMeshes(omen).filter((o) => !o.isInstancedMesh); let n = 0; for (const o of list) n += Math.min(o.geometry.drawRange.count, o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count); if (n > m.geometry.userData.cap) this._ghostBuf(m.geometry, Math.ceil(n * 1.1));
    const P = m.geometry.attributes.position, N = m.geometry.attributes.normal, R = omen.root.position; let w = 0;
    for (const o of list) {
      const at = o.geometry.attributes, sp = at.position, sn = at.normal, ix = o.geometry.index, c = Math.min(o.geometry.drawRange.count, ix ? ix.count : sp.count), sk = o.isSkinnedMesh ? o.skeleton : null; if (sk) sk.update(); const e = _bm.elements;
      let last = -1; if (!sk) _bm.copy(o.matrixWorld);
      for (let i = 0; i < c; i++) {
        const j = ix ? ix.getX(i) : i;
        // afterimages only need the heaviest bone per vertex: cheap enough to bake in one frame on a phone
        if (sk) { let b = at.skinIndex.getX(j), bw = at.skinWeight.getX(j); for (let q = 1; q < 4; q++) { const w2 = at.skinWeight.getComponent(j, q); if (w2 > bw) { bw = w2; b = at.skinIndex.getComponent(j, q); } } if (b !== last) { last = b; _bm.fromArray(sk.boneMatrices, b * 16).multiply(o.bindMatrix); } }
        const x = sp.getX(j), y = sp.getY(j), z = sp.getZ(j), a = sn.getX(j), b = sn.getY(j), d = sn.getZ(j);
        P.array[w] = e[0] * x + e[4] * y + e[8] * z + e[12] - R.x; P.array[w + 1] = e[1] * x + e[5] * y + e[9] * z + e[13] - R.y; P.array[w + 2] = e[2] * x + e[6] * y + e[10] * z + e[14] - R.z;
        N.array[w] = e[0] * a + e[4] * b + e[8] * d; N.array[w + 1] = e[1] * a + e[5] * b + e[9] * d; N.array[w + 2] = e[2] * a + e[6] * b + e[10] * d; w += 3;
      }
    }
    m.geometry.setDrawRange(0, n); P.needsUpdate = N.needsUpdate = true; return m;
  }
  /** Body overlay: one extra pass over each body mesh with a skin shader. Returns {u, on(bool)}; one per omen, re-used. */
  skin(omen, mode, tones, seed = 0) {
    if (!omen) return null; let s = this.skins.get(omen);
    if (!s) { s = { omen, mats: {}, meshes: [], use: 0 }; for (const o of bodyMeshes(omen)) { const m = o.isSkinnedMesh ? new THREE.SkinnedMesh(o.geometry, null) : o.isInstancedMesh ? new THREE.InstancedMesh(o.geometry, null, o.count) : new THREE.Mesh(o.geometry, null); if (o.isInstancedMesh) m.instanceMatrix = o.instanceMatrix; if (o.isSkinnedMesh) wear(m, o); m.userData.fx = m.userData.isOutline = true; m.renderOrder = 10; m.visible = false; m.frustumCulled = false; o.add(m); s.meshes.push(m); } this.skins.set(omen, s); this.skinList.push(s); }
    const mat = s.mats[mode] ??= fxMaterial('skin', mode, this.shared), u = mat.uniforms; for (const m of s.meshes) { m.material = mat; m.visible = true; } s.u = u; s.mode = mode; const t = Array.isArray(tones) ? tones : TONE[tones]; u.uC1.value.set(t[0]); u.uC2.value.set(t[1]); u.uC3.value.set(t[2]); u.uPuff.value = .008 + omen.height * .008; u.uFace.value.w = u.uKick.value = 0; u.uK.value = 0; u.uA.value = 1; u.uP.value.set(omen.root.position.y, omen.height, 1, seed); s.token = {}; return s;
  }
  unskin(s, token) { if (!s || (token && s.token !== token)) return; for (const m of s.meshes) m.visible = false; s.mode = null; }
  /** Drop everything tied to an omen that is about to be disposed. */
  forget(omen) { const s = this.skins.get(omen); if (!s) return; for (const m of s.meshes) m.removeFromParent(); for (const m of Object.values(s.mats)) m.dispose(); this.skins.delete(omen); const i = this.skinList.indexOf(s); if (i >= 0) this.skinList.splice(i, 1); }
  heights(m) { const a = m.geometry.attributes.aH, p = m.geometry.attributes.position; if (!a) return; const w = this.G.world?.heightAt, up = w ? this.lift(m.position.x, m.position.z, m.position.y) : 0; for (let i = 0; i < a.count; i++) a.array[i] = w ? this.heightAt(m.position.x + p.getX(i) * m.scale.x, m.position.z + p.getZ(i) * m.scale.z, m.position.y, up) - m.position.y : 0; a.needsUpdate = true; }
  /** Compile every shader up front so no move hitches the first time it is seen. Called again when a later chapter has brought more. */
  warm() { if (!this.G.renderer) return; const first = !this.sent, sent = this.sent ||= new Set(), made = [], fresh = (q) => { if (!sent.has(q)) { sent.add(q); made.push(this.take(q)); } }; for (const [f, m] of allModes()) { const k = f === 'shell' ? WARM[m] || `shell:cyl:${m}` : f === 'ribbon' ? `rib:${m}:1:12` : f === 'skin' ? null : `${f}:${m}`; if (k) for (const q of [k].flat()) fresh(q); } for (const k of Object.keys(SOLIDS)) fresh('solid:' + k); if (!first) { if (made.length) this.G.renderer.compile(this.group, this.G.camera, this.G.scene); for (const o of made) this.give(o); return; } const g = new THREE.BoxGeometry(.01, .01, .01), n = g.attributes.position.count; g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('skinIndex', new THREE.BufferAttribute(new Uint16Array(n * 4), 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(new Float32Array(n * 4).fill(.25), 4)); const bone = new THREE.Bone(), sk = new THREE.SkinnedMesh(g, this.cutMat[1]); sk.add(bone); sk.bind(new THREE.Skeleton([bone])); const temp = [sk]; this.worn ??= ['char', 'numb', 'rot', 'dusk', 'glaze', 'twin'].map((m) => fxMaterial('skin', m, this.shared)); /* kept, so that the first status of a battle does not wait for its shader */ for (const m of this.worn) { const s2 = new THREE.SkinnedMesh(g, m); s2.bind(sk.skeleton, new THREE.Matrix4()); temp.push(s2); } for (const m of this.cutMat) { const dyed = new THREE.InstancedMesh(g, m, 1); dyed.setColorAt(0, new THREE.Color()); temp.push(new THREE.Mesh(g, m), new THREE.InstancedMesh(g, m, 1), dyed); if (m !== this.cutMat[1]) { const s2 = new THREE.SkinnedMesh(g, m); s2.bind(sk.skeleton, new THREE.Matrix4()); temp.push(s2); } } for (const o of temp) this.group.add(o);
    const v = this.over.visible; this.over.visible = this.neg.visible = this.ink.visible = this.duskMesh.visible = true; this.G.renderer.compile(this.group, this.G.camera, this.G.scene); this.over.visible = this.neg.visible = this.ink.visible = v; this.duskMesh.visible = false; for (const o of made) this.give(o); for (const o of temp) o.removeFromParent(); sk.skeleton.dispose(); g.dispose(); }
  act(o, fn) { const a = new Act(this, o); fn(a); a.start(); this.acts.push(a); return a; }
  update(dt) {
    this.duskK = 0; this.duskU.uGlow.value.w = 0; const real = dt; dt *= this.speed; if (this.stop > 0) { this.stop -= real; dt *= this.stopRate; } this.lastDt = dt; this.shared.uT.value += dt; this.flashCool -= real;
    for (let i = this.acts.length - 1; i >= 0; i--) { const a = this.acts[i]; a.update(dt); if (a.dead) this.acts.splice(i, 1); }
    this._screen(real); this.p.flush();
  }
  _screen(dt) {
    const o = this.ov, cam = this.G.camera; this.linesT -= dt; this.flashT -= dt; this.vigT -= dt; const step = Math.floor(this.shared.uT.value * 14); o.uStep.value = step % 97; if (cam) o.uAspect.value = cam.aspect || 1;
    o.uLines.value = this.linesT > 0 ? this.linesAmt * Math.min(1, this.linesT / this.linesDur * 2.5) : 0; o.uFlash.value = this.flashT > 0 ? this.flashAmt * Math.pow(this.flashT / this.flashDur, 1.4) : 0; const vk = this.vigT / this.vigDur; o.uVig.value = this.vigT > 0 ? this.vigAmt * Math.min(1, vk * 4, (1 - vk) * 6 + .02) : 0; let neg = false, ink = false;
    if (this.impOn) { this.impT += dt; const f = this.impT * 60; neg = f < 2; ink = f >= 2 && f < 7; if (f >= 7) { this.impOn = false; this.flash(this.flashTone, .13, .5); } }
    if (cam && (ink || neg || o.uLines.value || o.uFlash.value)) { _v.copy(this.focus).project(cam); if (_v.z < 1) o.uC.value.set(clamp(_v.x, -1, 1), clamp(_v.y, -1, 1)); }
    if (ink !== this.ink.visible) { this.ink.visible = ink; for (const m of this.cutOn) m.visible = ink; if (ink && cam) this.iu.uSun.value.set(-.55, .75, .4).applyQuaternion(cam.quaternion).normalize(); if (!ink) this._uncut(); }
    o.uBars.value = this.bars || 0; o.uHaze.value = this.haze || 0; this.neg.visible = neg; this.over.visible = o.uLines.value > .01 || o.uFlash.value > .004 || o.uVig.value > .004 || o.uBars.value > .001 || o.uHaze.value > .01;
    this._applied = false; this.shakeT -= dt; if (this.shakeT > 0) { this.shakeClock += dt; const k = this.shakeAmt * Math.pow(this.shakeT / this.shakeDur, 1.5), t = this.shakeClock; this.shakeOffset.set(Math.sin(t * 71) * .7 + Math.sin(t * 113) * .3, Math.sin(t * 83 + 1) * .7 + Math.sin(t * 127) * .3, 0).multiplyScalar(k); this.shakeRoll = Math.sin(t * 61) * k * .05; } else this.shakeOffset.set(0, 0, 0);
  }
  clear() { this.haze = this.duskK = 0; this.duskMesh.visible = false; for (const a of this.acts.slice()) a.kill(); this.acts.length = 0; this.p.clear(); for (const s of this.skinList.slice()) this.forget(s.omen); this.linesT = this.flashT = this.vigT = this.shakeT = this.stop = 0; this.flashCool = 0; this.impOn = false; this._uncut(); this.ink.visible = false; this.shakeAmt = 0; }
  dispose() { this.clear(); this.group.removeFromParent(); for (const l of this.pools.values()) for (const o of l) o.traverse((c) => { if (c.isMesh && !c.userData.isOutline) { c.geometry.dispose(); c.material.dispose(); } }); for (const m of this.worn || []) m.dispose(); this.p.dispose(); this.shared.uNoise.value.dispose(); this.shared.uMap.value.dispose(); }
}
/** all = true also returns unlit but solid parts such as eyes. */
export function bodyMeshes(omen, all = false) { const out = []; omen.root.traverse((o) => { if (o.isMesh && !o.userData.isOutline && !o.userData.fx && o.geometry?.attributes.normal && (all ? o.visible && !(o.material?.isMeshBasicMaterial && o.material.transparent) : !o.material?.isMeshBasicMaterial) && !o.material?.isShaderMaterial) out.push(o); }); return out; }

const bodyInfo = (omen, pos) => { const r = omen ? omen.root.position : pos, h = omen?.height ?? 1, rad = omen?.radius ?? h * .5; const b = { omen, feet: r.clone(), h, r: rad, chest: r.clone(), mouth: r.clone(), head: r.clone(), s: clamp(Math.max(h, rad * 1.7) * .95, .72, 3.4) }; b.chest.y += h * .5; b.mouth.y += h * .65; b.head.y += h * .95; if (omen?.anchors) { omen.root.updateWorldMatrix(true, true); for (const k of ['chest', 'mouth', 'head']) omen.anchors[k]?.getWorldPosition(b[k]); } return b; };

/** One effect in flight: a small timeline (at / tween / every) plus the pooled things it borrowed. */
export class Act {
  constructor(fx, o = {}) {
    this.fx = fx; this.p = fx.p; this.o = o; this.t = 0; this.events = []; this.tweens = []; this.things = []; this.homes = []; this.skinned = []; this.ends = 0; this.dur = 1; this.dead = false; this.hit = 0; this.rnd = fx.rnd;
    const origin = new V3(); this.A = bodyInfo(o.fromOmen, o.from || o.toOmen?.root.position || origin); this.B = o.toOmen || o.to ? bodyInfo(o.toOmen, o.to || origin) : this.A; this.dir = new V3().subVectors(this.B.feet, this.A.feet); this.dir.y = 0; this.dist = this.dir.length(); if (this.dist < .01) { this.dir.set(0, 0, 1); if (o.fromOmen) this.dir.applyQuaternion(o.fromOmen.root.quaternion); this.dist = 0; } this.dir.normalize(); this.right = new V3(-this.dir.z, 0, this.dir.x); this.yaw = Math.atan2(this.dir.x, this.dir.z);
    this.promise = new Promise((ok) => { this.ok = ok; });
    if (o.miss) { const m = this.right.clone().multiplyScalar(this.B.r * 1.4 + .8); for (const k of ['feet', 'chest', 'mouth', 'head']) this.B[k] = this.B[k].clone().add(m); }
  }
  at(t, fn) { this.events.push({ t, fn }); this.ends = Math.max(this.ends, t); return this; }
  /** fn(k 0..1 eased, dt, raw k) runs every frame between t0 and t1, and once at k = 1. */
  tw(t0, t1, fn, ease) { this.tweens.push({ t0, t1, fn, ease, on: false, done: false }); this.ends = Math.max(this.ends, t1); return this; }
  /** Emit steadily: fn() is called `rate` times a second. */
  every(t0, t1, rate, fn) { let acc = 0; return this.tw(t0, t1, (k, dt) => { acc += dt * rate; while (acc >= 1) { acc--; fn(k); } }); }
  end(t) { this.dur = t; return this; }
  start() { this.events.sort((a, b) => a.t - b.t); this.next = 0; this.ends = Math.max(this.ends, this.dur); }
  take(key, tones, p) { const o = this.fx.take(key); this.things.push(o); if (tones) tint(o, tones); if (p) o.material.uniforms.uP.value.set(p[0] || 0, p[1] || 0, p[2] || 0, p[3] || 0); return o; }
  drop(o) { const i = this.things.indexOf(o); if (i >= 0) { this.things.splice(i, 1); this.fx.give(o); } }
  decal(mode, pos, size, tones, p, t0, t1, fn) { this.at(t0, () => { const d = this.take('decal:' + mode, tones, p); d.position.copy(pos); d.position.y += .035; d.scale.set(size, 1, size); d.rotation.y = 0; this.fx.heights(d); d.material.uniforms.uK.value = 0; this._drive(d, t0, t1, fn); }); this.ends = Math.max(this.ends, t1); return this; }
  bill(mode, pos, size, tones, p, t0, t1, fn, push = 0) { this.at(t0, () => { const d = this.take('bill:' + mode, tones, p); d.position.copy(pos); d.scale.setScalar(size); d.material.uniforms.uK.value = 0; d.material.uniforms.uPush.value = push; this._drive(d, t0, t1, fn); }); this.ends = Math.max(this.ends, t1); return this; }
  shell(geo, mode, pos, tones, p, t0, t1, fn) { this.at(t0, () => { const d = this.take(`shell:${geo}:${mode}`, tones, p); if (pos) d.position.copy(pos); this._drive(d, t0, t1, fn); }); this.ends = Math.max(this.ends, t1); return this; }
  _drive(d, t0, t1, fn) { const u = d.material.uniforms, tw = { t0, t1, fn: (k, dt) => { if (fn) fn(d, k, u, dt); else u.uK.value = k; if (k >= 1) this.drop(d); }, on: true, done: false }; this.tweens.push(tw); tw.fn(0, 0); }
  /** The usual impact: star, ring, sparks, hit-stop, shake, impact frame. */
  boom(t, pos, aspect, size = 1, o = {}) {
    const T = TONE[aspect] || aspect, fx = this.fx, seed = this.rnd() * 20;
    this.at(t, () => { fx.focus.copy(pos); if (o.frame !== false) fx.impact(pos, aspect, this, o.style); fx.shake(.09 * size * (o.shake ?? 1), .34); fx.hitStop(o.stop ?? .07); fx.cue('impact'); if (!o.quiet) this.strike(o.i ?? 0); const n = o.n ?? 1; this.p.emit(16 * n, pos.x, pos.y, pos.z, { s: 12, v: [5, 11], life: [.18, .42], drag: 4, sz: [.12, .24], str: .16, c: T[1], c2: T[0] }, size); this.p.emit(9 * n, pos.x, pos.y, pos.z, { s: 0, v: [1, 4], life: [.25, .55], drag: 3, sz: [.25, .6], grow: .1, c: T[1], c2: T[0], add: .4 }, size); });
    if (o.star !== false) this.bill('burst', pos, 2.7 * size, T, [o.spikes ?? 15, Math.floor(seed), .32], t, t + (o.len ?? .34), (d, k, u) => { u.uK.value = eOut(k) * .98; u.uRot.value = seed; }, o.push ?? .3 * size);
    if (o.ring !== false) this.bill('ring', pos, 4.4 * size, T, [.075, .12, 4, seed], t + .03, t + .46, (d, k, u) => { u.uK.value = eOut(k); }, .1); return this;
  }
  strike(i = 0) { if (this.o.miss) return; this.hit++; this.o.onImpact?.(i); }
  dust(t, pos, size = 1, n = 10, c = 0xd9cbb0) { return this.at(t, () => this.p.emit(n, pos.x, pos.y + .1 * size, pos.z, { s: 7, r: .4, flat: 1, out: 1, v: [1.4, 3.4], up: [.3, 1.3], drag: 3.2, life: [.45, .95], sz: [.45, .95], grow: 1.5, bite: 1, c, rv: [0, 1] }, size)); }
  /** Move an omen: k 0..1 path from home by offset; always returned home when the act ends. */
  home(b) { let h = this.homes.find((x) => x.o === b.omen); if (!h && b.omen) this.homes.push(h = { o: b.omen, p: b.omen.root.position.clone(), s: b.omen.root.scale.clone(), r: b.omen.root.rotation.y, rx: b.omen.root.rotation.x, rz: b.omen.root.rotation.z }); return h; }
  move(b, t0, t1, off, ease = eIO, arc = 0) { if (!b.omen) return this; const h = this.home(b), a = new V3(); return this.at(t0, () => a.copy(b.omen.root.position)).tw(t0, t1, (k) => { b.omen.root.position.set(lerp(a.x, h.p.x + off.x, k), lerp(a.y, h.p.y + off.y, k) + Math.sin(k * Math.PI) * arc, lerp(a.z, h.p.z + off.z, k)); }, ease); }
  skin(b, mode, tones, seed) { const s = this.fx.skin(b.omen, mode, tones, seed); if (s) this.skinned.push([s, s.token]); return s; }
  /** Night behind the effects from t0 to t1, k deep. */
  dusk(t0, t1, k = .6, tint = 0x2a3050, inS = .35, outS = .4) { return this.tw(t0, t1, () => this.fx.darken(k * clamp(Math.min((this.t - t0) / inS, (t1 - this.t) / outS)), tint)); }
  /** Light caught on the edges of a body, so that nobody is lost in the dark. */
  lit(b, t0, t1, tones, k = 1, inS = .3, outS = .3) { if (!b.omen) return this; return this.at(t0, () => { const s = this.skin(b, 'lit', tones); if (!s) return; s.big ??= s.meshes.map((m) => { const g = m.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); return g.boundingSphere.radius > b.h * .16; }); for (let i = 0; i < s.meshes.length; i++) s.meshes[i].visible = s.big[i]; s.u.uK.value = 1; this.tw(t0, t1, () => { if (s.mode === 'lit') s.u.uP.value.z = k * clamp(Math.min((this.t - t0) / inS, (t1 - this.t) / outS)); }); }); }
  /** Which side of the line between the two the camera stands on: 1 = the side `right` points to. */
  get lens() { const cam = this.fx.G.camera; return cam && (cam.position.x - this.A.feet.x) * this.right.x + (cam.position.z - this.A.feet.z) * this.right.z < 0 ? -1 : 1; }
  /** Yaw that turns a prop's front toward the camera. */
  face(q) { const cam = this.fx.G.camera; return cam ? Math.atan2(cam.position.x - q.x, cam.position.z - q.z) : this.yaw + 1.57; }
  cam(t, name) { return this.at(t, () => this.fx.cue(name, this)); }
  ground(x, z, out) { return out.set(x, this.fx.heightAt(x, z, lerp(this.A.feet.y, this.B.feet.y, .5)), z); }
  update(dt) {
    this.t += dt; while (this.next < this.events.length && this.events[this.next].t <= this.t) this.events[this.next++].fn();
    for (let i = 0; i < this.tweens.length; i++) { const w = this.tweens[i]; if (w.done || this.t < w.t0) continue; let k = w.t1 > w.t0 ? (this.t - w.t0) / (w.t1 - w.t0) : 1; if (k >= 1) { k = 1; w.done = true; } w.fn(w.ease ? w.ease(k) : k, dt, k); }
    if (this.ok && this.t >= this.dur) { this._home(); const f = this.ok; this.ok = null; f(); }
    if (this.t >= this.ends && this.next >= this.events.length) this.kill();
  }
  _home() { for (const h of this.homes) { h.o.root.position.copy(h.p); h.o.root.scale.copy(h.s); h.o.root.rotation.set(h.rx, h.r, h.rz); } this.homes.length = 0; }
  kill() { if (this.dead) return; this.dead = true; this._home(); for (const o of this.things) this.fx.give(o); this.things.length = 0; for (const [s, k] of this.skinned) this.fx.unskin(s, k); const f = this.ok; this.ok = null; f?.(); }
}
Stage.prototype.cue = function (name, act) { this.cues?.(name, act); };
export function tint(o, tones) { const t = Array.isArray(tones) ? tones : TONE[tones], u = o.material.uniforms; u.uC1.value.set(t[0]); u.uC2.value.set(t[1]); u.uC3.value.set(t[2]); }
void _c; void Z;
