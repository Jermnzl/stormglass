// The caravan: five wagons with sails, eighteen grown-ups and twenty-two children, all of them made for a look from some way off. Seen coming up the road at night, sitting round you for a story,
// and one morning down at the old harbour. A handful of draw calls, built the first time anybody asks.
//
//   const c = createCaravan(G)
//   c.road(points, secs)       they come along this line, [x, z] by [x, z], lanterns lit; the first wagon is at the end of it after so many seconds
//   c.both(grownups, children)     [[x, z, facing, y?]...] so many of each stand here and look that way, shifting from foot to foot
//   c.splash([[x, z, r, y?]...], stay)   children race about in shallow water, each round a spot of its own
//   c.hide()   c.dispose()
import * as THREE from 'three';
import { toon, addOutline, mergeColored, xf } from '../core/toon.js';

const ADULTS = 18, KIDS = 22, ALL = ADULTS + KIDS, CARTS = 5, PI = Math.PI, S = Math.sin, C = Math.cos;
const CLOTH = [0xb5654a, 0x3f7f86, 0xd8a03c, 0x7a6a8c, 0x8f9a5a, 0xc98062, 0x4f7f9c, 0xd9b48a, 0xa8506a, 0x6f8f7a], SAIL = [0xf1e2c0, 0xe2a27a, 0xcfe0d6, 0xf0cf86, 0xe6c0b4], SKIN = [0xffffff, 0xd8a888, 0xa87858, 0xf0c8a8];
const lathe = (p, n = 9) => new THREE.LatheGeometry(p.map(([x, y]) => new THREE.Vector2(x, y)), n), ball = (r, a = 8, b = 6) => new THREE.SphereGeometry(r, a, b), box = (x, y, z) => new THREE.BoxGeometry(x, y, z), cyl = (a, b, h, n = 7) => new THREE.CylinderGeometry(a, b, h, n);
const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(0, 0, 0, 'YXZ'), P = new THREE.Vector3(), Z = new THREE.Vector3(), K = new THREE.Color(), rnd = (i, k = 0) => { const v = S(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };

export function createCaravan(G) {
  const group = new THREE.Group(); group.name = 'caravan'; group.visible = false; const mat = () => toon(0xffffff, { vertexColors: true }), many = (geo, n, ink = 1.6) => { const m = new THREE.InstancedMesh(geo, mat(), n); m.frustumCulled = false; m.castShadow = true; if (ink) addOutline(m, ink); group.add(m); return m; };
  const tint = (m, f) => { for (let i = 0; i < m.count; i++) m.setColorAt(i, K.set(f(i))); m.instanceColor.needsUpdate = true; };
  // ---- people: a coat to the shins, a scarf, a face; everything that is dyed is one mesh, everything that is not another
  const grown = many(mergeColored([{ geo: lathe([[0.27, 0.14], [0.3, 0.17], [0.25, 0.6], [0.2, 0.98], [0.16, 1.2], [0.06, 1.3]]), color: 0xffffff }, ...[-1, 1].map((s) => ({ geo: cyl(0.055, 0.085, 0.6), color: 0xf0f0f0, matrix: xf(s * 0.235, 0.92, 0.04, 0.12, 0, s * 0.2) })), { geo: ball(0.185), color: 0xdedede, matrix: xf(0, 1.51, -0.025, 0, 0, 0, 1, 1.02, 1) }]), ADULTS);
  const face = (y, r, z = 0) => [{ geo: ball(r), color: 0xe8b48c, matrix: xf(0, y, z) }, ...[-1, 1].map((s) => ({ geo: ball(0.02, 5, 4), color: 0x2a2024, matrix: xf(s * r * 0.4, y + 0.01, z + r * 0.93, 0, 0, 0, 1, 1.7, 0.6) }))];
  const bare = many(mergeColored([...face(1.48, 0.155, 0.045), { geo: cyl(0.17, 0.2, 0.13, 9), color: 0xf3e2bd, matrix: xf(0, 1.27, 0.01) }, ...[-1, 1].map((s) => ({ geo: ball(0.06, 6, 5), color: 0xe8b48c, matrix: xf(s * 0.3, 0.63, 0.08) })), ...[-1, 1].map((s) => ({ geo: ball(0.1, 6, 5), color: 0x4a3328, matrix: xf(s * 0.11, 0.07, 0.05, 0, 0, 0, 0.8, 0.75, 1.4) })), { geo: box(0.3, 0.42, 0.18), color: 0x8a6244, matrix: xf(0, 1, -0.27) }, { geo: cyl(0.08, 0.08, 0.36), color: 0xd8c49a, matrix: xf(0, 1.25, -0.27, 0, 0, PI / 2) }]), ADULTS);
  // children: arms out, hair every which way
  const small = many(mergeColored([{ geo: lathe([[0.2, 0.2], [0.22, 0.23], [0.17, 0.5], [0.12, 0.72], [0.05, 0.78]]), color: 0xffffff }, ...[-1, 1].map((s) => ({ geo: cyl(0.04, 0.055, 0.32), color: 0xf0f0f0, matrix: xf(s * 0.24, 0.72, 0.02, 0, 0, s * -1.05) }))]), KIDS);
  const kid = many(mergeColored([...face(0.93, 0.155), { geo: ball(0.172, 8, 6), color: 0x4a3024, matrix: xf(0, 0.975, -0.035, 0, 0, 0, 1, 0.98, 1) }, { geo: ball(0.07, 6, 5), color: 0x4a3024, matrix: xf(0, 1.15, -0.05) }, { geo: cyl(0.11, 0.13, 0.08, 8), color: 0xf0cf86, matrix: xf(0, 0.76, 0) }, ...[-1, 1].map((s) => ({ geo: ball(0.045, 6, 5), color: 0xe8b48c, matrix: xf(s * 0.4, 0.815, 0.02) })), ...[-1, 1].map((s) => ({ geo: cyl(0.05, 0.055, 0.2), color: 0x5a4038, matrix: xf(s * 0.08, 0.13, 0) })), ...[-1, 1].map((s) => ({ geo: ball(0.07, 6, 5), color: 0x4a3328, matrix: xf(s * 0.08, 0.05, 0.035, 0, 0, 0, 0.9, 0.75, 1.35) }))]), KIDS);
  tint(grown, (i) => CLOTH[(i * 7) % 10]); tint(bare, (i) => SKIN[i % 4]); tint(small, (i) => CLOTH[(i * 3 + 2) % 10]); tint(kid, (i) => SKIN[(i * 3) % 4]);
  // ---- wagons: half a boat on four wheels, a hooped cover, a mast with a patched sail, and a lantern swinging from it
  const sail = new THREE.BufferGeometry(); { const a = [0, 1.5, 0.95, 0, 3.7, 0.95, 0.12, 1.5, -0.75], v = []; for (const s of [0, 1]) for (const i of s ? [0, 2, 1] : [0, 1, 2]) v.push(a[i * 3] + (s ? 0.02 : -0.02), a[i * 3 + 1], a[i * 3 + 2]); sail.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); sail.computeVertexNormals(); }
  const wagon = many(mergeColored([{ geo: box(1.3, 0.34, 2.7), color: 0x3f7f86, matrix: xf(0, 0.78, 0) }, { geo: box(1.42, 0.1, 2.8), color: 0xf0e2c4, matrix: xf(0, 0.98, 0) }, { geo: box(1.05, 0.2, 2.4), color: 0x9c3f33, matrix: xf(0, 0.56, 0) }, { geo: cyl(0.045, 0.06, 3), color: 0x7a5236, matrix: xf(0, 2.4, 1) }, { geo: box(0.05, 0.05, 1.8), color: 0x7a5236, matrix: xf(0, 1.48, 0.15) }, { geo: box(0.07, 0.07, 1.1), color: 0x7a5236, matrix: xf(0, 0.62, 1.75, -0.12) }, { geo: box(0.05, 0.05, 0.5), color: 0x5a4a40, matrix: xf(0, 2.55, 1.25) }, { geo: box(0.18, 0.24, 0.18), color: 0xffe2a0, matrix: xf(0, 2.35, 1.48) }]), CARTS, 2);
  const cover = many(mergeColored([{ geo: new THREE.CylinderGeometry(0.64, 0.64, 1.7, 10, 1, false, 0, PI), color: 0xffffff, matrix: xf(0, 1.02, -0.42, PI / 2, PI / 2, 0) }, { geo: sail, color: 0xffffff, matrix: new THREE.Matrix4().makeTranslation(0, 0, 0.95).multiply(new THREE.Matrix4().makeRotationY(0.85)).multiply(new THREE.Matrix4().makeTranslation(0, 0, -0.95)) }]), CARTS, 2); tint(cover, (i) => SAIL[i]);
  const spokes = [{ geo: new THREE.TorusGeometry(0.42, 0.055, 5, 14), color: 0x5a3d2c, matrix: xf(0, 0, 0, 0, PI / 2) }, ...[0, 1, 2].map((k) => ({ geo: box(0.05, 0.84, 0.06), color: 0x8a6244, matrix: xf(0, 0, 0, k * PI / 3) }))], wheel = many(mergeColored(spokes), CARTS * 4, 1.4);
  // ---- lanterns: a soft light round each
  const cv = globalThis.document?.createElement('canvas'); let dot = null; if (cv?.getContext) { cv.width = cv.height = 64; const x = cv.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.18, 'rgba(255,240,205,.75)'); g.addColorStop(0.5, 'rgba(255,205,130,.2)'); g.addColorStop(1, 'rgba(255,190,110,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); dot = new THREE.CanvasTexture(cv); }
  const LN = CARTS + 9, lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(LN * 3), 3)); const lights = new THREE.Points(lg, new THREE.PointsMaterial({ map: dot, color: 0xffd9a0, size: 2.6, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, toneMapped: false })); lights.frustumCulled = false; lights.renderOrder = 5; group.add(lights);
  G.scene.add(group);

  let mode = null, t0 = 0, line = null, spots = [], dur = 10; const now = () => G.time || 0, high = (x, z) => G.world?.heightAt?.(x, z) ?? 0;
  const put = (m, i, x, y, z, yaw, tip = 0, roll = 0, s = 1) => { E.set(tip, yaw, roll); m.setMatrixAt(i, M.compose(P.set(x, y, z), Q.setFromEuler(E), Z.setScalar(s))); }, away = (m, i) => m.setMatrixAt(i, M.makeScale(0, 0, 0));
  const body = (i, ...a) => { if (i < ADULTS) { put(grown, i, ...a); put(bare, i, ...a); } else { put(small, i - ADULTS, ...a); put(kid, i - ADULTS, ...a); } }, gone = (i) => { if (i < ADULTS) { away(grown, i); away(bare, i); } else { away(small, i - ADULTS); away(kid, i - ADULTS); } }, L = (i, x, y, z) => lg.attributes.position.setXYZ(i, x, y, z);
  /** A point so many metres along the road, and the way it goes there. */
  const along = (s) => { let i = 1; for (; i < line.length - 1 && line[i].at < s; i++); const a = line[i - 1], b = line[i], k = (s - a.at) / (b.at - a.at || 1); return { x: a.x + (b.x - a.x) * k, z: a.z + (b.z - a.z) * k, yaw: Math.atan2(b.x - a.x, b.z - a.z) }; };
  function update() {
    if (!group.visible) return; const t = now() - t0, all = [grown, bare, small, kid, wagon, cover, wheel];
    if (mode === 'road') {
      const k = Math.min(1, t / dur), went = dur * 1.25 * (k < 0.8 ? k : 0.8 + (k - 0.8) * (1 - (k - 0.8) * 2.5)), head = line.at(-1).at - dur * 1.25 * 0.9 + went, go = k < 1 ? 1 : 0;
      for (let i = 0; i < CARTS; i++) { const p = along(head - i * 7.4), f = along(head - i * 7.4 + 1), y = high(p.x, p.z), tip = -Math.atan2(high(f.x, f.z) - y, 1), rock = S(t * 2.2 + i * 2) * 0.035 * go; put(wagon, i, p.x, y, p.z, p.yaw, tip, rock); put(cover, i, p.x, y, p.z, p.yaw, tip, rock); for (let w = 0; w < 4; w++) { const a = w & 1 ? 0.74 : -0.74, b = w & 2 ? 0.85 : -0.85, x = p.x + C(p.yaw) * a + S(p.yaw) * b, z = p.z - S(p.yaw) * a + C(p.yaw) * b; put(wheel, i * 4 + w, x, high(x, z) + 0.44, z, p.yaw, went / 0.44); } L(i, p.x + S(p.yaw) * 1.5, y + 2.35, p.z + C(p.yaw) * 1.5); }
      let n = CARTS; for (let i = 0; i < ALL; i++) { const cart = i % CARTS, row = Math.floor(i / CARTS), side = (row % 2 ? 1 : -1) * (row < 4 ? 1.35 : 0.5) + (rnd(i) - 0.5) * 0.4, p = along(head - cart * 7.4 + (row < 4 ? 0.6 - row * 1 : -2.4 - (row - 4) * 0.62)), x = p.x + C(p.yaw) * side, z = p.z - S(p.yaw) * side, h = t * (i < ADULTS ? 6.4 : 8.6) + i * 1.7, y = high(x, z); body(i, x, y + Math.abs(S(h)) * 0.045 * go, z, p.yaw + S(i) * 0.15, 0.05 * go, S(h) * 0.06 * go, i < ADULTS ? 0.96 + rnd(i, 2) * 0.12 : 0.92 + rnd(i, 2) * 0.25); if (i < ADULTS && i % 2 && n < LN) L(n++, x + C(p.yaw) * 0.3 * Math.sign(side), y + 0.75, z); }
    } else for (let i = 0; i < ALL; i++) {
      const q = spots[i]; if (!q) { gone(i); continue; } const h = t * (1.3 + rnd(i)) + i * 2.1, s = i < ADULTS ? 0.96 + rnd(i, 2) * 0.12 : 0.92 + rnd(i, 2) * 0.25;
      if (mode === 'splash' && i >= ADULTS) { const w = (rnd(i, 4) < 0.5 ? -1 : 1) * (1.3 + rnd(i, 5) * 0.8), a = t * w + i * 1.9, r = q.r * (0.75 + 0.25 * S(t * 0.7 + i)), x = q.x + S(a) * r, z = q.z + C(a) * r * 0.8, hop = Math.abs(S(t * 7.5 + i)); body(i, x, (q.y ?? high(x, z)) + hop * 0.13, z, a + (w > 0 ? PI / 2 : -PI / 2), 0.16, S(t * 7.5 + i) * 0.12, s); if (hop < 0.12 && rnd(i, Math.floor(t * 4)) < 0.06) drop(x, z, q.y); } else body(i, q.x, q.y ?? high(q.x, q.z), q.z, q.yaw + S(h * 0.31) * 0.16, 0.02 + S(h * 0.7) * 0.012, S(h) * 0.028, s);
    }
    if (mode !== 'road') { for (let i = 0; i < CARTS; i++) { away(wagon, i); away(cover, i); } for (let i = 0; i < CARTS * 4; i++) away(wheel, i); }
    for (const m of all) m.instanceMatrix.needsUpdate = true; lights.visible = mode === 'road'; lg.attributes.position.needsUpdate = true;
  }
  const at = new THREE.Vector3(); function drop(x, z, y) { G.vfx?.ambient?.splash?.(at.set(x, (y ?? high(x, z)) + 0.2, z), 0.22); }
  // turned over once a picture, before anything is drawn
  const was = G.scene.onBeforeRender, tick = (...a) => { was?.apply(G.scene, a); update(); }; G.scene.onBeforeRender = tick;
  const show = (m) => { mode = m; t0 = now(); group.visible = true; for (const q of [wagon, cover, wheel]) q.visible = m === 'road'; };
  return {
    group,
    road(points, secs = 12) { let at = 0; line = points.map(([x, z], i) => { if (i) at += Math.hypot(x - points[i - 1][0], z - points[i - 1][1]); return { x, z, at }; }); dur = secs; show('road'); },
    both(tall, small) { spots = []; tall.forEach(([x, z, yaw, y], i) => { spots[i] = { x, z, yaw, y }; }); small.forEach(([x, z, yaw, y], i) => { spots[ADULTS + i] = { x, z, yaw, y }; }); show('stand'); },
    /** stay: the grown-ups go on standing where they are */
    splash(list, stay) { spots = stay ? spots.slice(0, ADULTS) : []; list.forEach(([x, z, r, y], i) => { spots[ADULTS + i] = { x, z, r, y }; }); show('splash'); },
    hide() { group.visible = false; },
    dispose() { if (G.scene.onBeforeRender === tick) G.scene.onBeforeRender = was || (() => {}); group.removeFromParent(); group.traverse((o) => { o.geometry?.dispose?.(); if (o.isInstancedMesh) o.dispose(); }); lights.material.dispose(); dot?.dispose(); },
  };
}
