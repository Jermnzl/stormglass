// The caravan: five wagons with sails, eighteen grown-ups and twenty-two children. Seen coming up the road at night, sitting round you for a story, and one morning down at the old harbour.
// Built the first time anybody asks. The people of chapter two (js/humans/cast2.js) have to be loaded by then.
//
//   const c = createCaravan(G)
//   c.road(points, secs)       they come along this line, [x, z] by [x, z], lanterns lit; the first wagon is at the end of it after so many seconds
//   c.both(grownups, children, sit)     [[x, z, facing, y?]...] so many of each stand here and look that way; sit: the children sit on the ground, all but the first
//   c.splash([[x, z, r, y?]...], stay)   children race about in shallow water, each round a spot of its own
//   c.hide()   c.dispose()
import * as THREE from 'three';
import { toon, addOutline, mergeColored, xf } from '../core/toon.js';
import { makeHuman } from '../humans/index.js';
import { afar } from '../core/refine.js';

const ADULTS = 18, KIDS = 22, ALL = ADULTS + KIDS, CARTS = 5, PI = Math.PI, S = Math.sin, C = Math.cos;
const SAIL = [0xf1e2c0, 0xe2a27a, 0xcfe0d6, 0xf0cf86, 0xe6c0b4];
const lathe = (p, n = 9) => new THREE.LatheGeometry(p.map(([x, y]) => new THREE.Vector2(x, y)), n), ball = (r, a = 8, b = 6) => new THREE.SphereGeometry(r, a, b), box = (x, y, z) => new THREE.BoxGeometry(x, y, z), cyl = (a, b, h, n = 7) => new THREE.CylinderGeometry(a, b, h, n);
const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(0, 0, 0, 'YXZ'), P = new THREE.Vector3(), Z = new THREE.Vector3(), K = new THREE.Color(), rnd = (i, k = 0) => { const v = S(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };

export function createCaravan(G) {
  const group = new THREE.Group(); group.name = 'caravan'; group.visible = false; const mat = () => toon(0xffffff, { vertexColors: true }), many = (geo, n, ink = 1.6) => { const m = new THREE.InstancedMesh(geo, mat(), n); m.frustumCulled = false; m.castShadow = true; if (ink) addOutline(m, ink); group.add(m); return m; };
  const xf0 = (g, x, y, z) => g.applyMatrix4(xf(x, y, z)); const tint = (m, f) => { for (let i = 0; i < m.count; i++) m.setColorAt(i, K.set(f(i))); m.instanceColor.needsUpdate = true; };
  // ---- people: a woman, a man and a child (js/humans/cast2.js), each in three sets of colours, and each of those drawn as many times as there are places for. Real people, who walk and breathe, but only one set of bones for all who look the same
  const troop = (id, look, n, late) => {
    const r = makeHuman(id, { look, quality: 'low' }); for (let i = 0; i < late; i++) r.update(0.05); const list = []; r.root.updateMatrixWorld(true);
    r.root.traverse((o) => { if (!o.isMesh) return; for (const far of o.material.side === THREE.BackSide ? [false] : [false, true]) { const m = new THREE.InstancedMesh(far ? afar(o.geometry, 0.07) : o.geometry, o.material, n); m.far = far; m.frustumCulled = false; m.renderOrder = o.renderOrder; if (o.isSkinnedMesh) Object.assign(m, { isSkinnedMesh: true, bindMode: 'attached', skeleton: o.skeleton, bindMatrix: o.bindMatrix, bindMatrixInverse: new THREE.Matrix4() }); m.of = o; m.ink = o.material.side === THREE.BackSide; group.add(m); list.push(m); } });
    return { r, list, n, who: [], late: 0 };
  };
  const troops = [...['A', 'B', 'C'].flatMap((l, i) => [troop('wayfarer', l, 3, 9 + i * 14), troop('drover', l, 3, 16 + i * 11)]), troop('pupil', 'A', 1, 5), ...['A', 'B', 'C'].map((l, i) => troop('pupil', l, 7, 12 + i * 17)), troop('wayfarer', 'D', 1, 3)], SMALL = 6, DRIVER = 10;
  /** Which troop somebody belongs to. The first grown-up drives the first cart, and the first child is the smallest one: each of the two has bones of her own. */
  const troopOf = (i) => (!i ? troops[DRIVER] : i < ADULTS ? troops[i % 6] : i === ADULTS ? troops[SMALL] : troops[SMALL + 1 + ((i - ADULTS) % 3)]); for (let i = 0; i < ALL; i++) troopOf(i).who.push(i);
  // what throws their shadows: a bell with a ball on it, drawn into the shadows and nowhere else
  const shade = new THREE.InstancedMesh(mergeColored([{ geo: lathe([[0.24, 0.08], [0.26, 0.2], [0.17, 0.85], [0.17, 1.25], [0.05, 1.32]], 7), color: 0 }, { geo: ball(0.2, 7, 5), color: 0, matrix: xf(0, 1.5, 0) }]), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }), ALL); shade.frustumCulled = false; shade.castShadow = true; group.add(shade);
  const stands = Array.from({ length: ALL }, () => ({ on: false, m: new THREE.Matrix4(), d: 0 })), eye = new THREE.Vector3(), ahead = new THREE.Vector3();
  /** Everybody in their places: those in the picture, nearest first. Ink only for the near ones. */
  function people(cam, dt) {
    let wide = 0;
    if (cam) { eye.setFromMatrixPosition(cam.matrixWorld); ahead.set(0, 0, -1).transformDirection(cam.matrixWorld); wide = Math.cos(Math.atan(Math.tan((cam.fov || 50) * PI / 360) * Math.hypot(1, cam.aspect || 1))); }
    for (const g of troops) {
      const seen = g.who.filter((i) => { const q = stands[i]; if (!q.on) return false; P.setFromMatrixPosition(q.m).sub(eye); P.y += 0.7; q.d = P.length(); return !cam || P.dot(ahead) > wide * q.d - 1.3; }).sort((a, b) => stands[a].d - stands[b].d), near = seen.filter((i) => stands[i].d < 10).length; g.late += dt;
      for (const m of g.list) m.count = m.far ? seen.length - near : near; if (!seen.length) continue;
      for (let left = g.late; left > 0; left -= 0.1) g.r.update(Math.min(0.1, left)); g.late = 0; g.r.root.updateMatrixWorld(true);
      for (const m of g.list) { (m.far ? seen.slice(near) : seen.slice(0, near)).forEach((i, k) => m.setMatrixAt(k, m.isSkinnedMesh ? stands[i].m : M.multiplyMatrices(stands[i].m, m.of.matrixWorld))); m.instanceMatrix.needsUpdate = true; }
    }
    let n = 0; for (const q of stands) if (q.on) shade.setMatrixAt(n++, q.m); shade.count = n; shade.instanceMatrix.needsUpdate = true;
  }
  const act = (g, name, pace) => { if (g.r.cur.name !== name) g.r.play(name); g.r.pace = pace; };
  // ---- wagons: half a boat on four wheels, a hooped cover, a mast with a patched sail, and a lantern swinging from it
  const sail = new THREE.BufferGeometry(); { const a = [0, 1.5, 0.95, 0, 3.7, 0.95, 0.12, 1.5, -0.75], v = []; for (const s of [0, 1]) for (const i of s ? [0, 2, 1] : [0, 1, 2]) v.push(a[i * 3] + (s ? 0.02 : -0.02), a[i * 3 + 1], a[i * 3 + 2]); sail.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); sail.computeVertexNormals(); }
  const wagon = many(mergeColored([{ geo: box(1.3, 0.34, 2.7), color: 0x3f7f86, matrix: xf(0, 0.78, 0) }, { geo: box(1.42, 0.1, 2.8), color: 0xf0e2c4, matrix: xf(0, 0.98, 0) }, { geo: box(1.05, 0.2, 2.4), color: 0x9c3f33, matrix: xf(0, 0.56, 0) }, { geo: cyl(0.045, 0.06, 3), color: 0x7a5236, matrix: xf(0, 2.4, 1) }, { geo: box(0.05, 0.05, 1.8), color: 0x7a5236, matrix: xf(0, 1.48, 0.15) }, { geo: box(0.07, 0.07, 1.1), color: 0x7a5236, matrix: xf(0, 0.62, 1.75, -0.12) }, { geo: box(0.05, 0.05, 0.5), color: 0x5a4a40, matrix: xf(0, 2.55, 1.25) }]), CARTS, 2);
  const lamp = new THREE.InstancedMesh(xf0(box(0.18, 0.24, 0.18), 0, 2.35, 1.48), new THREE.MeshBasicMaterial({ color: 0xffe9b4, toneMapped: false }), CARTS); lamp.frustumCulled = false; addOutline(lamp, 2); group.add(lamp);      // lit from inside, whatever the night does
  const cover = many(mergeColored([{ geo: new THREE.CylinderGeometry(0.64, 0.64, 1.7, 10, 1, false, 0, PI), color: 0xffffff, matrix: xf(0, 1.02, -0.42, PI / 2, PI / 2, 0) }, { geo: sail, color: 0xffffff, matrix: new THREE.Matrix4().makeTranslation(0, 0, 0.95).multiply(new THREE.Matrix4().makeRotationY(0.85)).multiply(new THREE.Matrix4().makeTranslation(0, 0, -0.95)) }]), CARTS, 2); tint(cover, (i) => SAIL[i]);
  const spokes = [{ geo: new THREE.TorusGeometry(0.42, 0.055, 5, 14), color: 0x5a3d2c, matrix: xf(0, 0, 0, 0, PI / 2) }, ...[0, 1, 2].map((k) => ({ geo: box(0.05, 0.84, 0.06), color: 0x8a6244, matrix: xf(0, 0, 0, k * PI / 3) }))], wheel = many(mergeColored(spokes), CARTS * 4, 1.4);
  // ---- lanterns: a soft light round each. It hangs in front of its lantern, towards the eye: in the middle of it, it went on and off as the wagon rocked
  const cv = globalThis.document?.createElement('canvas'); let dot = null; if (cv?.getContext) { cv.width = cv.height = 64; const x = cv.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.18, 'rgba(255,240,205,.75)'); g.addColorStop(0.5, 'rgba(255,205,130,.2)'); g.addColorStop(1, 'rgba(255,190,110,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); dot = new THREE.CanvasTexture(cv); }
  const LN = CARTS, lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(LN * 3), 3)); const lights = new THREE.Points(lg, new THREE.PointsMaterial({ map: dot, color: 0xffd9a0, size: 2.6, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, toneMapped: false })); lights.frustumCulled = false; lights.renderOrder = 5; group.add(lights);
  G.scene.add(group);

  let lens = null, mode = null, t0 = 0, last = 0, seated = false, rub = false, line = null, spots = [], dur = 10; const now = () => G.time || 0, high = (x, z) => G.world?.heightAt?.(x, z) ?? 0;
  const put = (m, i, x, y, z, yaw, tip = 0, roll = 0, s = 1) => { E.set(tip, yaw, roll); m.setMatrixAt(i, M.compose(P.set(x, y, z), Q.setFromEuler(E), Z.setScalar(s))); }, away = (m, i) => m.setMatrixAt(i, M.makeScale(0, 0, 0));
  const body = (i, x, y, z, yaw, tip = 0, roll = 0, k = 1) => { E.set(tip, yaw, roll); stands[i].on = true; stands[i].m.compose(P.set(x, y, z), Q.setFromEuler(E), Z.setScalar(k)); }, gone = (i) => { stands[i].on = false; }, L = (i, x, y, z) => { P.set(x, y, z); if (lens) { Z.setFromMatrixPosition(lens.matrixWorld).sub(P); P.addScaledVector(Z, Math.min(0.35, 0.3 * Z.length()) / (Z.length() || 1)); } lg.attributes.position.setXYZ(i, P.x, P.y, P.z); };
  /** A point so many metres along the road, and the way it goes there. */
  const along = (s) => { let i = 1; for (; i < line.length - 1 && line[i].at < s; i++); const a = line[i - 1], b = line[i], k = (s - a.at) / (b.at - a.at || 1); const yaw = Math.atan2(b.x - a.x, b.z - a.z), j = clamp01(s / (line.at(-1).at || 1)) * (bend.length - 1), o = bend.length ? bend[Math.floor(j)] + ((bend[Math.ceil(j)] ?? 0) - bend[Math.floor(j)]) * (j % 1) : 0; return { x: a.x + (b.x - a.x) * k + C(yaw) * o, z: a.z + (b.z - a.z) * k - S(yaw) * o, yaw }; };
  /** The road keeps off the foot of the cliffs: how far to the side it goes, metre by metre. */
  let bend = []; const clamp01 = (v) => Math.min(1, Math.max(0, v)); const survey = () => {
    bend = []; const n = Math.round(line.at(-1).at), out = Array.from({ length: n + 1 }, (_, s) => { const p = along(s), y = (o) => high(p.x + C(p.yaw) * o, p.z - S(p.yaw) * o); let best = 0, cost = 1e9; for (let o = -4; o <= 4; o += 0.5) { let c = Math.abs(o) * 0.12; for (const w of [-2, -1, 1, 2]) c += Math.max(0, Math.abs(y(o + w) - y(o)) - 0.3) * 2; if (c < cost) { cost = c; best = o; } } return best; });
    bend = out.map((_, i) => { let a = 0, m = 0; for (let k = -4; k <= 4; k++) if (out[i + k] !== undefined) { a += out[i + k]; m++; } return a / m; });
  };
  /** Up on the first cart, beside the mast. */
  const seat = (p) => ({ x: p.x + S(p.yaw) * 0.62 + C(p.yaw) * 0.4, y: high(p.x, p.z) + 1.07, z: p.z + C(p.yaw) * 0.62 - S(p.yaw) * 0.4, yaw: p.yaw }), end = (k) => along(line.at(-1).at - dur * 1.25 * 0.9 + dur * 1.25 * (0.8 + 0.2 * 0.5) - k * 7.4);
  const size = (i) => (i === ADULTS ? 0.86 : i < ADULTS ? 0.96 + rnd(i, 2) * 0.09 : 0.92 + rnd(i, 2) * 0.2), races = (i) => troops.indexOf(troopOf(i)) % 2 === 1;      // half of the children race about in the water, the others jump up and down in it
  function update(cam) {
    if (!group.visible) return; lens = cam; const t = now() - t0, all = [wagon, cover, wheel, lamp], dt = Math.min(1.5, Math.max(0, now() - last)); last = now();
    if (mode === 'road') {
      const k = Math.min(1, t / dur), went = dur * 1.25 * (k < 0.8 ? k : 0.8 + (k - 0.8) * (1 - (k - 0.8) * 2.5)), head = line.at(-1).at - dur * 1.25 * 0.9 + went, go = k < 1 ? 1 : 0;
      for (let i = 0; i < CARTS; i++) { const p = along(head - i * 7.4), f = along(head - i * 7.4 + 1), y = high(p.x, p.z), tip = -Math.atan2(high(f.x, f.z) - y, 1), rock = S(t * 2.2 + i * 2) * 0.035 * go; put(wagon, i, p.x, y, p.z, p.yaw, tip, rock); put(cover, i, p.x, y, p.z, p.yaw, tip, rock); put(lamp, i, p.x, y, p.z, p.yaw, tip, rock); for (let w = 0; w < 4; w++) { const a = w & 1 ? 0.74 : -0.74, b = w & 2 ? 0.85 : -0.85, x = p.x + C(p.yaw) * a + S(p.yaw) * b, z = p.z - S(p.yaw) * a + C(p.yaw) * b; put(wheel, i * 4 + w, x, high(x, z) + 0.44, z, p.yaw, went / 0.44); } L(i, p.x + S(p.yaw) * 1.5, y + 2.35, p.z + C(p.yaw) * 1.5); }
      for (let i = 0; i < ALL; i++) { const cart = i % CARTS, row = Math.floor(i / CARTS), side = (row % 2 ? 1 : -1) * (row < 4 ? 1.45 : 0.6) + (rnd(i) - 0.5) * 0.4, p = along(head - cart * 7.4 + (row < 4 ? 0.6 - row * 1 : -2.4 - (row - 4) * 0.62)), x = p.x + C(p.yaw) * side, z = p.z - S(p.yaw) * side, y = high(x, z); if (i) body(i, x, y, z, p.yaw + S(i) * 0.15 * (go ? 0.4 : 1), 0, 0, size(i)); else { const q = seat(along(head)); body(0, q.x, q.y, q.z, q.yaw); } }
    } else for (let i = 0; i < ALL; i++) {
      const q = spots[i]; if (!q) { gone(i); continue; }
      if (mode === 'splash' && i >= ADULTS && races(i)) { const w = (rnd(i, 4) < 0.5 ? -1 : 1) * 2.2 / (q.r * 1.7), a = t * w + i * 1.9, r = q.r * (1.6 + 0.2 * S(t * 0.7 + i)), x = q.x + S(a) * r, z = q.z + C(a) * r * 0.8; body(i, x, q.y ?? high(x, z), z, a + (w > 0 ? PI / 2 : -PI / 2), 0, 0, size(i)); if (rnd(i, Math.floor(t * 5)) < 0.05) drop(x, z, q.y); }
      else { body(i, q.x, q.y ?? high(q.x, q.z), q.z, (q.yaw ?? i * 2.4) + S(t * (0.4 + rnd(i) * 0.3) + i * 2.1) * 0.1, 0, 0, size(i)); if (mode === 'splash' && i >= ADULTS && rnd(i, Math.floor(t * 4)) < 0.05) drop(q.x, q.z, q.y); }
    }
    if (mode !== 'road') { for (let i = 0; i < CARTS; i++) { away(wagon, i); away(cover, i); away(lamp, i); } for (let i = 0; i < CARTS * 4; i++) away(wheel, i); }
    troops.forEach((g, k) => { const child = k >= SMALL && k < DRIVER, go = mode === 'road' && t < dur * 0.98; if (mode === 'road' && k === DRIVER) act(g, rub ? 'sitwipe' : 'sit', 0); else if (go) act(g, 'walk', 1.25); else if (mode === 'splash' && child) act(g, k % 2 ? 'run' : 'cheer', k % 2 ? 2.6 : 0); else act(g, seated && child && k > SMALL ? 'sit' : 'idle', 0); }); people(cam, dt);
    for (const m of all) m.instanceMatrix.needsUpdate = true; lights.visible = mode === 'road'; lg.attributes.position.needsUpdate = true;
  }
  const at = new THREE.Vector3(); function drop(x, z, y) { G.vfx?.ambient?.splash?.(at.set(x, (y ?? high(x, z)) + 0.2, z), 0.22); }
  // turned over once a picture, before anything is drawn
  const was = G.scene.onBeforeRender, tick = (...a) => { was?.apply(G.scene, a); update(a[2]); }; G.scene.onBeforeRender = tick;
  const show = (m) => { mode = m; t0 = now(); group.visible = true; for (const q of [wagon, cover, wheel, lamp]) q.visible = m === 'road'; };
  return {
    group,
    road(points, secs = 12) { let at = 0; seated = false; line = points.map(([x, z], i) => { if (i) at += Math.hypot(x - points[i - 1][0], z - points[i - 1][1]); return { x, z, at }; }); survey(); dur = secs; show('road'); },
    both(tall, small, sit) { seated = !!sit; spots = []; tall.forEach(([x, z, yaw, y], i) => { spots[i] = { x, z, yaw, y }; }); small.forEach(([x, z, yaw, y], i) => { spots[ADULTS + i] = { x, z, yaw, y }; }); show('stand'); },
    /** stay: the grown-ups go on standing where they are */
    splash(list, stay) { seated = false; spots = stay ? spots.slice(0, ADULTS) : []; list.forEach(([x, z, r, y], i) => { spots[ADULTS + i] = { x, z, r, y }; }); show('splash'); },
    /** Where cart k comes to a stop, and which way it points; rub: the driver of the first one rubs her eyes */
    stop(k, rubs) { rub = !!rubs; t0 = Math.min(t0, now() - dur * 0.82); /* nearly there, however quickly you read */ const p = end(k); return { ...p, y: high(p.x, p.z) }; },
    hide() { group.visible = false; },
    dispose() { if (G.scene.onBeforeRender === tick) G.scene.onBeforeRender = was || (() => {}); group.removeFromParent(); for (const g of troops) { for (const m of g.list) { if (m.far) m.geometry.dispose(); m.dispose(); m.removeFromParent(); } g.r.dispose(); } group.traverse((o) => { o.geometry?.dispose?.(); if (o.isInstancedMesh) o.dispose(); }); lights.material.dispose(); dot?.dispose(); },
  };
}
