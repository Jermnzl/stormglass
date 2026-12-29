// What chapter three's scenes need to have standing about. Nothing is made before it is wanted.
// The small folding table that two clerks carry up the Long Candle: a white cloth, a teapot, three old cups, and a grey envelope. The morning after, Mr. Blott stands at it in the square, with a bell.
// And the bucket that Marnie Sedge sits down on, upside down.
// A sheet of paper with the name on it that the lamp could not take, and what a lantern does on wet stone to those who still have a shadow.
//   const tea = createTea(G);   tea.sheet({ x, y, z, ry } | null)   tea.lantern([{ x, y, z }], from {x, z}, shadows)   tea.lantern(null)
//     tea.show('tea' | 'office' | null, { x, y, z, ry })   tea.envelope(bool)   tea.bucket({ x, y, z } | null)   tea.dispose()          top of the cloth: tea.H over the floor
// The ships and the little grey boat:   tea.fleet({ x, z } | null, 0..1)  thirty-one ships on the water about there, 0 far out, 1 on their way in       tea.boat({ x, z, to: { x, z } } | null, secs)  how long it has been gone
import * as THREE from 'three';
import { toon, glow, mergeColored, xf, addOutline } from '../core/toon.js';

const H = 0.74, WOOD = 0x4a3340, CLOTH = 0xe9e4da, HEM = 0x8f97a6, CHINA = 0xd7dce4, BLUE = 0x55618a, GREY = 0x9aa1ad, WAX = 0xb23a4a, BRASS = 0xd8a03c;
const cyl = (r0, r1, h, n = 14) => new THREE.CylinderGeometry(r0, r1, h, n), box = (x, y, z) => new THREE.BoxGeometry(x, y, z);
const solid = (parts, w = 1.6) => addOutline(Object.assign(new THREE.Mesh(mergeColored(parts), toon(0xffffff, { vertexColors: true })), { castShadow: true, receiveShadow: true }), w);
const cup = (x, z, a) => [{ geo: cyl(0.062, 0.05, 0.012), color: CHINA, matrix: xf(x, H + 0.012, z) }, { geo: cyl(0.038, 0.026, 0.055), color: CHINA, matrix: xf(x, H + 0.046, z) }, { geo: cyl(0.039, 0.038, 0.009), color: BLUE, matrix: xf(x, H + 0.069, z) }, { geo: new THREE.TorusGeometry(0.017, 0.005, 6, 10), color: CHINA, matrix: xf(x + Math.cos(a) * 0.045, H + 0.047, z - Math.sin(a) * 0.045, 0, a, 0) }];

function table() {
  const legs = [-1, 1].flatMap((s) => [-1, 1].map((q) => ({ geo: cyl(0.018, 0.014, H * 1.06, 7), color: WOOD, matrix: xf(s * 0.25, H * 0.49, q * 0.2, q * s * 0.36, 0, 0) })));
  return solid([...legs, { geo: box(0.84, 0.03, 0.6), color: WOOD, matrix: xf(0, H - 0.022, 0) }, { geo: box(0.9, 0.014, 0.66), color: CLOTH, matrix: xf(0, H - 0.001, 0) },
    ...[-1, 1].flatMap((s) => [{ geo: box(0.9, 0.2, 0.012), color: CLOTH, matrix: xf(0, H - 0.1, s * 0.333, s * 0.05) }, { geo: box(0.012, 0.2, 0.66), color: CLOTH, matrix: xf(s * 0.453, H - 0.1, 0, 0, 0, s * 0.05) }, { geo: box(0.9, 0.024, 0.016), color: HEM, matrix: xf(0, H - 0.19, s * 0.338, s * 0.05) }, { geo: box(0.016, 0.024, 0.66), color: HEM, matrix: xf(s * 0.458, H - 0.19, 0, 0, 0, s * 0.05) }])]);
}
/** What stands on the cloth is too small for the shadow of the sun: it has a dim ring of its own round its foot. */
const foot = (x, z, r) => ({ geo: cyl(r, r, 0.003, 18), color: 0xa9a2ad, matrix: xf(x, H + 0.0065, z) }), small = (m) => { m.castShadow = false; return m; };
function china() {
  const pot = [0.052, 0.082, 0.09, 0.078, 0.046].map((r, i) => new THREE.Vector2(r, i * 0.034));
  return small(solid([foot(-0.2, -0.08, 0.085), foot(-0.02, 0.17, 0.075), foot(0.24, 0.12, 0.075), foot(0.1, -0.17, 0.075), { geo: new THREE.LatheGeometry(pot, 16), color: CHINA, matrix: xf(-0.2, H + 0.008, -0.08) }, { geo: cyl(0.046, 0.05, 0.012), color: BLUE, matrix: xf(-0.2, H + 0.148, -0.08) }, { geo: new THREE.SphereGeometry(0.014, 8, 6), color: BLUE, matrix: xf(-0.2, H + 0.165, -0.08) },
    { geo: cyl(0.01, 0.02, 0.12, 8), color: CHINA, matrix: xf(-0.095, H + 0.095, -0.08, 0, 0, -0.85) }, { geo: new THREE.TorusGeometry(0.045, 0.009, 7, 14, Math.PI), color: CHINA, matrix: xf(-0.285, H + 0.085, -0.08, 0, 0, Math.PI / 2) }, ...cup(-0.02, 0.17, 0.4), ...cup(0.24, 0.12, 2.2), ...cup(0.1, -0.17, -0.8)], 1.2));
}
function letter() { return small(solid([{ geo: box(0.2, 0.008, 0.13), color: GREY, matrix: xf(0, 0, 0) }, { geo: cyl(0.02, 0.022, 0.008, 12), color: WAX, matrix: xf(0, 0.008, 0) }], 1.1)); }
function counter() {
  const paper = [0, 1, 2, 3].map((i) => ({ geo: box(0.2, 0.012, 0.15), color: i % 2 ? 0xf4efe2 : CLOTH, matrix: xf(-0.24, H + 0.012 + i * 0.012, 0.02, 0, i * 0.13 - 0.2) }));
  return small(solid([foot(0.24, 0.08, 0.078), foot(0.03, 0.1, 0.05), ...paper, { geo: cyl(0.055, 0.062, 0.016), color: WOOD, matrix: xf(0.24, H + 0.012, 0.08) }, { geo: new THREE.SphereGeometry(0.05, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), color: BRASS, matrix: xf(0.24, H + 0.02, 0.08) }, { geo: cyl(0.008, 0.008, 0.02, 8), color: BRASS, matrix: xf(0.24, H + 0.076, 0.08) }, { geo: cyl(0.03, 0.036, 0.03, 10), color: BLUE, matrix: xf(0.03, H + 0.02, 0.1) }], 1.2));
}

/** An iron key as long as a hand. */
const iron = () => solid([{ geo: new THREE.TorusGeometry(0.035, 0.009, 7, 14), color: BRASS, matrix: xf(0, 0.1, 0) }, { geo: cyl(0.009, 0.009, 0.16, 7), color: BRASS, matrix: xf(0, -0.01, 0) }, ...[0, 0.028].map((y) => ({ geo: box(0.04, 0.014, 0.012), color: BRASS, matrix: xf(0.022, -0.075 + y, 0) }))], 1.1);
const pail = () => solid([{ geo: cyl(0.15, 0.19, 0.4, 16), color: 0x6d7f8c, matrix: xf(0, 0.2, 0) }, { geo: cyl(0.158, 0.158, 0.03, 16), color: 0x54636e, matrix: xf(0, 0.385, 0) }, { geo: cyl(0.182, 0.186, 0.03, 16), color: 0x54636e, matrix: xf(0, 0.1, 0) }], 1.6);

/** Thirty-one ships: a dark hull, a grey sail and a lantern each, all of them one mesh, and their lanterns one handful of points. */
function ships() {
  const sail = (h, w) => { const g = new THREE.BufferGeometry(), P = [[0, 0, 0], [0, 0, w], [0, h, 0]]; g.setAttribute('position', new THREE.Float32BufferAttribute([P[0], P[1], P[2], P[0], P[2], P[1]].flat(), 3)); g.setIndex([0, 1, 2, 3, 4, 5]); g.computeVertexNormals(); return g; };
  const g = new THREE.Group(), parts = [], lamps = [], rnd = ((s) => () => (s = (s * 16807) % 2147483647) / 2147483647)(31);
  for (let i = 0; i < 31; i++) { const a = -0.9 + 1.8 * ((i * 0.618034) % 1), d = 8 + (i % 6) * 13 + rnd() * 9, x = Math.sin(a) * d * 1.15, z = Math.cos(a) * d, k = 0.8 + rnd() * 0.7, ry = Math.PI + a * 0.5 + (rnd() - 0.5) * 0.5;
    parts.push({ geo: box(1.1, 0.7, 3.6), color: 0x232838, matrix: xf(x, 0.3, z, 0, ry, 0, k) }, { geo: new THREE.ConeGeometry(0.55, 1.2, 4), color: 0x232838, matrix: xf(x + Math.sin(ry) * 2.2 * k, 0.32 * k, z + Math.cos(ry) * 2.2 * k, Math.PI / 2, 0, -ry, k) }, { geo: cyl(0.06, 0.08, 4.2, 5), color: 0x2c3040, matrix: xf(x, 2.4 * k, z, 0, 0, 0, k) }, { geo: sail(2.7, 1.9), color: 0xd9c7a0, matrix: xf(x, 1.25 * k, z, 0, ry + 0.5, 0, k) }, { geo: sail(1.8, -1.5), color: 0xc4b08c, matrix: xf(x, 1.25 * k, z, 0, ry + 0.5, 0, k) }, { geo: box(1.2, 0.12, 3.7), color: 0x8a6f58, matrix: xf(x, 0.68 * k, z, 0, ry, 0, k) }); lamps.push(x, 1.35 * k, z); }
  const m = new THREE.Mesh(mergeColored(parts), toon(0xffffff, { vertexColors: true })), p = new THREE.BufferGeometry(); p.setAttribute('position', new THREE.Float32BufferAttribute(lamps, 3));
  const dots = new THREE.Points(p, new THREE.PointsMaterial({ color: 0xffd27a, size: 5, sizeAttenuation: false, transparent: true, opacity: 0.95, depthWrite: false })); m.frustumCulled = dots.frustumCulled = false; g.add(m, dots); return g;
}
/** One small boat, one small person in it with her back to you, sitting very straight, and a lantern in front of her. */
function dinghy() {
  const g = new THREE.Group(), GRAIN = 0x7f8794, DARK = 0x59606f, COAT = 0xb4bcc8, LIGHT = 0x8f98a8, N = 9, ring = [], at = (i) => { const k = i / (N - 1) * 2 - 1; return { z: k * 1.75, w: 0.62 * Math.pow(1 - Math.pow(Math.abs(k), k < 0 ? 5 : 2.4), 0.7) + 0.03, y: 0.46 + 0.2 * k * k }; };
  for (let i = 0; i < N; i++) ring.push(at(i)); const planks = [], hull = (y0, y1, k0, k1, c) => { const p = [], ix = []; for (let s = 0; s < 2; s++) for (const r of ring) { const q = s ? -1 : 1; p.push(q * r.w * k0, y0, r.z * 0.96, q * r.w * k1, y1 < 0 ? r.y : y1, r.z); } for (let s = 0; s < 2; s++) for (let i = 0; i < N - 1; i++) { const a = (s * N + i) * 2; ix.push(...(s ? [a, a + 1, a + 2, a + 1, a + 3, a + 2] : [a, a + 2, a + 1, a + 1, a + 2, a + 3])); } const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); geo.setIndex(ix); geo.computeVertexNormals(); planks.push({ geo, color: c }); };
  hull(-0.12, 0.24, 0.62, 0.9, DARK); hull(0.24, -1, 0.9, 1.04, GRAIN); const inner = planks.map(({ geo, color }) => { const q = geo.clone(); q.scale(0.9, 1, 0.97); q.setIndex([...q.index.array].reverse()); q.computeVertexNormals(); return { geo: q, color: color === DARK ? 0x454b58 : 0x6b7280 }; });
  for (let i = 0; i < N - 1; i++) for (const s of [1, -1]) { const a = ring[i], b = ring[i + 1], dx = (b.w - a.w) * 1.04, dz = b.z - a.z; planks.push({ geo: box(0.07, 0.06, Math.hypot(dx, dz) + 0.04), color: LIGHT, matrix: xf(s * (a.w + b.w) * 0.52, (a.y + b.y) / 2, (a.z + b.z) / 2, 0, Math.atan2(s * dx, dz), 0) }); }
  const she = [[0.27, 0], [0.29, 0.06], [0.22, 0.3], [0.2, 0.46], [0.235, 0.62], [0.2, 0.72], [0.085, 0.78], [0.075, 0.84]].map(([r, y]) => new THREE.Vector2(r, y));
  g.add(solid([...planks, ...inner, { geo: box(0.98, 0.05, 2.9), color: 0x4a505c, matrix: xf(0, 0.06, 0) }, ...[-0.55, 0.75].map((z) => ({ geo: box(1.16, 0.05, 0.3), color: 0x6a5548, matrix: xf(0, 0.36, z) })),
    { geo: new THREE.LatheGeometry(she, 12), color: COAT, matrix: xf(0, 0.38, -0.55) }, ...[1, -1].map((s) => ({ geo: new THREE.CapsuleGeometry(0.06, 0.34, 3, 8), color: COAT, matrix: xf(s * 0.24, 0.86, -0.45, 0.5, 0, s * 0.18) })), { geo: new THREE.SphereGeometry(0.125, 14, 10), color: 0xe8d3c4, matrix: xf(0, 1.32, -0.53) }, { geo: new THREE.SphereGeometry(0.142, 14, 9), color: 0xe2e6ec, matrix: xf(0, 1.355, -0.565) }, { geo: new THREE.TorusGeometry(0.075, 0.042, 7, 12), color: 0xd2d8e0, matrix: xf(0, 1.29, -0.68, 0.3) },
    { geo: cyl(0.02, 0.025, 1.15, 6), color: 0x4a3340, matrix: xf(0, 0.95, 1.3) }, { geo: cyl(0.012, 0.012, 0.3, 5), color: 0x4a3340, matrix: xf(0, 1.5, 1.42, Math.PI / 2) }], 1.8));
  const l = new THREE.Mesh(new THREE.OctahedronGeometry(0.1), glow(0xffd27a)); l.scale.y = 1.35; l.position.set(0, 1.34, 1.54); g.add(l); return g;
}

/** Blott's rubbing: black wax all over a sheet, and the letters only where the wax did not go. */
function rubbing() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 340; const x = c.getContext('2d'); let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  x.fillStyle = '#ece4d2'; x.fillRect(0, 0, 512, 340); x.lineCap = 'round'; for (let i = 0; i < 520; i++) { const a = 18 + r() * 460, b = 14 + r() * 300; x.strokeStyle = `rgba(${22 + r() * 16},${18 + r() * 14},${30 + r() * 20},${0.5 + r() * 0.4})`; x.lineWidth = 7 + r() * 10; x.beginPath(); x.moveTo(a, b); x.lineTo(a + 40 + r() * 40, b - 26 - r() * 18); x.stroke(); }
  x.fillStyle = x.strokeStyle = '#efe8d8'; x.textAlign = 'center'; x.font = '700 40px Georgia, serif'; x.fillText('THE', 256, 128); x.font = '700 62px Georgia, serif'; x.fillText('NIGHTCOAT', 256, 206); x.lineWidth = 3; x.strokeRect(34, 46, 444, 248); for (let i = 0; i < 90; i++) { x.fillStyle = 'rgba(26,22,36,.55)'; x.fillRect(40 + r() * 430, 90 + r() * 130, 2 + r() * 7, 1.500); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const g = new THREE.Group(), m = new THREE.Mesh(new THREE.PlaneGeometry(0.84, 0.56, 6, 1), new THREE.MeshBasicMaterial({ map: t, side: THREE.DoubleSide, color: 0xc9c4d2 })), p = m.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, -0.35 * p.getX(i) ** 2); g.add(m); return g;
}
/** A pool of lantern light on the ground, and in it, for whoever has one, a long shadow running away from the lantern. */
function light() {
  const round = new THREE.RingGeometry(0, 2.5, 36, 5).rotateX(-Math.PI / 2), fade = round.attributes.position.array.map((_, i, a) => { const k = i - (i % 3); return Math.max(0, 1 - (a[k] ** 2 + a[k + 2] ** 2) / 6.25) ** 1.6; }); round.setAttribute('color', new THREE.BufferAttribute(fade, 3)); /* bright under the lantern and nothing at the rim */
  const pool = new THREE.Mesh(round, new THREE.MeshBasicMaterial({ color: 0xffb85a, vertexColors: true, transparent: true, opacity: 0.46, depthWrite: false, blending: THREE.AdditiveBlending })), body = new THREE.Shape(); body.moveTo(-0.2, 0); body.quadraticCurveTo(-0.3, 1, -0.24, 1.55); body.quadraticCurveTo(-0.08, 1.72, -0.07, 1.78); body.absarc(0, 1.98, 0.19, -2.0, -1.14 + Math.PI * 0, true); body.quadraticCurveTo(0.08, 1.72, 0.24, 1.55); body.quadraticCurveTo(0.3, 1, 0.2, 0); body.closePath();
  const dark = new THREE.Mesh(new THREE.ShapeGeometry(body, 16).rotateX(-Math.PI / 2).rotateY(Math.PI), new THREE.MeshBasicMaterial({ color: 0x0b0e1c, transparent: true, opacity: 0.72, depthWrite: false })); pool.position.y = 0.03; dark.position.y = 0.045; pool.renderOrder = 3; dark.renderOrder = 4; const g = new THREE.Group(); g.add(pool, dark); g.userData.dark = dark; return g;
}

/** Silas's punt, for where he ties up at the Drain: long, thin and black, with a red seat. */
function punt() {
  const half = (k, c, up) => { const g = new THREE.SphereGeometry(1, 20, 7, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2); g.scale(2.8 * k, 0.5 * k, 0.72 * k); if (up) { g.setIndex([...g.index.array].reverse()); g.computeVertexNormals(); } return { geo: g, color: c, matrix: xf(0, 0.34, 0) }; }, rim = new THREE.TorusGeometry(1, 0.045, 5, 28).rotateX(Math.PI / 2); rim.scale(2.8, 1, 0.72);
  return solid([half(1, 0x2b2932), half(0.94, 0x4a3f3c, true), { geo: rim, color: 0x4a4450, matrix: xf(0, 0.34, 0) }, { geo: box(0.55, 0.07, 1.2), color: 0x7a2f3a, matrix: xf(-0.9, 0.2, 0) }, { geo: box(0.4, 0.06, 1.1), color: 0x5a4438, matrix: xf(1.1, 0.2, 0) }], 2);
}
/** Mud, right up to the ears: painted on to the colours of a coat, and off again. */
export function mud(actor, on) {
  if (!actor?.root) return; const H = actor.d?.H || 1.66;
  actor.root.traverse((o) => {
    const g = o.geometry, c = g?.attributes.color, p = g?.attributes.position; if (!o.isSkinnedMesh || !c || !p || o.userData.isOutline) return; if (!!g.userData.mud === !!on) return; g.userData.mud = !!on; /* bodies are made once and used again: it is the coat that remembers */ g.userData.clean ||= c.array.slice(); if (!on) { c.array.set(g.userData.clean); c.needsUpdate = true; return; }
    const top = c.array instanceof Uint8Array || c.array instanceof Uint8ClampedArray ? 255 : 1, S = Math.sin, dirt = [0.105, 0.062, 0.03];
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = S(x * 23 + y * 11) * S(y * 19 - z * 17 + 1) + 0.6 * S(x * 41 + z * 37) * S(y * 43 + 2), k = Math.min(1, Math.max(0, (n * 0.5 + 0.62 - y / H * 0.72) * 5)); if (k) for (let j = 0; j < 3; j++) c.array[i * c.itemSize + j] += (dirt[j] * top - c.array[i * c.itemSize + j]) * k * 0.9; }
    c.needsUpdate = true;
  });
}
/** The last line of the register, in ink that is still wet. */
function entry(name) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 64; const x = c.getContext('2d'); x.fillStyle = '#1b2440'; x.font = 'italic 700 46px Georgia, serif'; x.textAlign = 'center'; x.fillText(name.slice(0, 12), 128, 46, 244);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 }));
}

export function createTea(G) {
  const root = new THREE.Group(), made = {}; let can = null, all = null, one = null, page = null, key = null, pole = null, line = null, post = null; const lights = [],  make = { table, china, letter, counter }; root.visible = false; G.scene?.add(root);
  const part = (k) => { if (!made[k]) { made[k] = make[k](); root.add(made[k]); } return made[k]; };
  return {
    H, root, get on() { return root.visible ? this.as : null; }, as: null,
    show(as, p) {
      this.as = as; root.visible = !!as; if (!as) return; part('table'); if (p) { root.position.set(p.x, p.y, p.z); root.rotation.y = p.ry || 0; }
      if (as === 'tea') part('china'); else if (as === 'office') part('counter'); if (made.china) made.china.visible = as === 'tea'; if (made.counter) made.counter.visible = as === 'office'; if (as !== 'tea' && made.letter) made.letter.visible = false;
    },
    envelope(on) { const l = part('letter'); l.visible = !!on; l.position.set(0.02, H + 0.012, 0.02); l.rotation.y = 0.35; },
    /** An envelope lying somewhere else than on the tea table; Silas's boat; your name in the register. null: away. */
    post(p) { if (p && !post) G.scene?.add(post = letter()); if (post) { post.visible = !!p; if (p) { post.position.set(p.x, p.y, p.z); post.rotation.y = p.ry || 0; } } },
    punt(p) { if (p && !pole) G.scene?.add(pole = punt()); if (pole) { pole.visible = !!p; if (p) { pole.position.set(p.x, p.y, p.z); pole.rotation.y = p.ry || 0; } } },
    entry(p, name) { if (p && !line && typeof document !== 'undefined') G.scene?.add(line = entry(name)); if (line) { line.visible = !!p; if (p) { line.position.set(p.x, p.y, p.z); line.rotation.set(p.rx || 0, p.ry || 0, 0, 'YXZ'); } } },
    bucket(p) { if (p && !can) G.scene?.add(can = pail()); if (can) { can.visible = !!p; if (p) can.position.set(p.x, p.y, p.z); } },
    /** In somebody's right hand; null: put away. */
    key(rig) { if (rig?.grasp) rig.grasp(key ||= iron(), { at: [0.03, 0.05, 0.01] }); else if (key) key.visible = false; },
    fleet(at, k = 0) { if (at && !all) G.scene?.add(all = ships()); if (all) { all.visible = !!at; if (at) { all.position.set(at.x, 0, at.z - 30 * k); all.scale.setScalar(1 + 0.25 * k); all.children[0].material.color.setScalar(k ? 1.6 : 0.45); /* in the dark, and then in the light */ } } },
    boat(at, secs = 0) { if (at && !one) G.scene?.add(one = dinghy()); if (one) { one.visible = !!at; if (at) { const a = Math.atan2(at.to.x - at.x, at.to.z - at.z), d = secs * 1.15; one.position.set(at.x + Math.sin(a) * d, 0.02 + Math.sin(secs * 1.3) * 0.05, at.z + Math.cos(a) * d); one.rotation.set(Math.sin(secs * 1.1) * 0.03, a, Math.sin(secs * 1.7) * 0.05); } } },
    sheet(at) { if (at && !page && typeof document !== 'undefined') G.scene?.add(page = rubbing()); if (page) { page.visible = !!at; if (at) { page.position.set(at.x, at.y, at.z); page.rotation.set(-0.16, at.ry || 0, 0, 'YXZ'); } } },
    lantern(list, from, on = true) { for (const l of lights) l.visible = false; (list || []).forEach((p, i) => { if (!lights[i]) G.scene?.add(lights[i] = light()); const l = lights[i]; l.visible = true; l.position.set(p.x, p.y, p.z); l.rotation.y = Math.atan2(p.x - from.x, p.z - from.z); l.userData.dark.visible = on; }); },
    dispose() { for (const o of [root, can, all, one, page, key, pole, line, post, ...lights]) { o?.removeFromParent(); o?.traverse((q) => { q.geometry?.dispose?.(); }); } },
  };
}
