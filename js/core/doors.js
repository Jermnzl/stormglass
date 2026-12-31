// Front doors that open. The houses of every land have theirs painted on in one piece with the wall; whoever builds one says so here (note), and when somebody goes in or comes out, a leaf of the same colour swings out in front of it, with the dark of the hall behind.
//   note(f, x, y, z, { w, h, c, front })   f: a frame (js/world/util.js) that the door stands in, x y z the middle of its threshold, looking along the frame's +z; front: how far before that its paint stands     noteAt(x, y, z, ry, o)   the same without a frame
//   const doors = createDoors(G)       from js/core/props.js      doors.list [{ x, y, z, ry, w, h, c }]      doors.near(p, r) -> the ones you could walk to      doors.front(d, far) -> a point before it (behind it: far < 0)
//   doors.update(dt, walkers)          walkers [{ x, y, z }] everybody on foot: a door opens for whoever comes up to it to go through (say so: doors.want(d)), and shuts behind them
import * as THREE from 'three';
import { toon, addOutline, mergeColored, xf } from './toon.js';

const noted = [], a = new THREE.Vector3(), b = new THREE.Vector3(), u = new THREE.Vector3();
export function note(f, x, y, z, { w = 1, h = 2.05, c = 0x8a5a3c, front = 0.12 } = {}) {
  f.point(x, y, z, a); f.point(x, y, z + 1, b).sub(a); f.point(x, y + 1, z, u).sub(a); if (u.y < 0.93 || Math.hypot(b.x, b.z) < 0.9) return; const s = u.length();      // a door that hangs upside down is nobody's front door
  noted.push({ x: a.x, y: a.y, z: a.z, ry: Math.atan2(b.x, b.z), w: w * s, h: h * s, c, front });
}
/** A new land is about to be built: the doors of the last one do not come along (js/main.js). */
export const noDoors = () => { noted.length = 0; };
export const noteAt = (x, y, z, ry, { w = 1, h = 2.05, c = 0x8a5a3c, front = 0.12 } = {}) => { noted.push({ x, y, z, ry, w, h, c, front }); };

const dark = () => { const g = new THREE.PlaneGeometry(1, 1, 1, 6), p = g.attributes.position, c = new Float32Array(p.count * 3), lo = new THREE.Color(0x7a4a26), hi = new THREE.Color(0x1c1418), q = new THREE.Color(); for (let i = 0; i < p.count; i++) { const k = Math.min(1, Math.max(0, p.getY(i) + 0.5)) ** 0.7; q.copy(lo).lerp(hi, k); c.set([q.r, q.g, q.b], i * 3); } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.translate(0, 0.5, 0); return g; };
const leaf = (w, h, c) => { const d = new THREE.Color(c).multiplyScalar(0.72).getHex(), box = (x, y, z, X, Y, Z, col) => ({ geo: new THREE.BoxGeometry(X, Y, Z), color: col, matrix: xf(x, y, z) }), l = [box(w / 2, h / 2, 0, w, h, 0.07, c)]; for (const s of [1, -1]) for (const [px, py, pw, ph] of [[0.27, 0.27, 0.34, 0.36], [0.73, 0.27, 0.34, 0.36], [0.27, 0.72, 0.34, 0.4], [0.73, 0.72, 0.34, 0.4]]) l.push(box(px * w, py * h, s * 0.036, pw * w, ph * h, 0.02, d)); for (const s of [1, -1]) l.push({ geo: new THREE.SphereGeometry(0.05, 10, 8), color: 0xd8a03c, matrix: xf(w * 0.9, h * 0.47, s * 0.08) }); return mergeColored(l); };

export function createDoors(G) {
  const list = (G.world.doors ||= noted.splice(0)), made = new Map(); let plane = null, mat = null, black = null;
  function build(d) {
    plane ||= dark(); mat ||= toon(0xffffff, { vertexColors: true }); black ||= new THREE.MeshBasicMaterial({ vertexColors: true, fog: true }); const g = new THREE.Group(), hall = new THREE.Mesh(plane, black), hinge = new THREE.Group(), l = addOutline(new THREE.Mesh(leaf(d.w, d.h, d.c), mat), 1.6);
    g.position.set(d.x, d.y, d.z); g.rotation.y = d.ry; hall.scale.set(d.w, d.h, 1); hall.position.z = d.front + 0.03; hinge.position.set(-d.w / 2, 0, d.front + 0.075); l.castShadow = true; hinge.add(l); g.add(hall, hinge); G.scene.add(g); const m = { g, hinge, l, k: 0, hold: 0 }; made.set(d, m); return m;
  }
  const front = (d, far = 0.9) => ({ x: d.x + Math.sin(d.ry) * (d.front + far), y: d.y, z: d.z + Math.cos(d.ry) * (d.front + far) });
  function drop(d, m) { m.g.removeFromParent(); m.l.geometry.dispose(); made.delete(d); }
  return {
    list, front, near: (p, r) => list.filter((d) => Math.hypot(d.x - p.x, d.z - p.z) < r && Math.abs(d.y - p.y) < 1.5),
    want(d, secs = 0.9) { const m = made.get(d) || build(d); if (m.k < 0.02 && !m.hold) G.audio?.sfx?.('gate', { pos: { x: d.x, y: d.y + 1, z: d.z }, vol: 0.14, pitch: 1.7 }); m.hold = Math.max(m.hold, secs); return m.k > 0.55; },
    update(dt) { for (const [d, m] of made) { m.hold = Math.max(0, m.hold - dt); m.k = Math.min(1, Math.max(0, m.k + (m.hold > 0 ? dt * 2.2 : -dt * 1.7))); const k = m.k, e = k * k * (3 - 2 * k); m.hinge.rotation.y = -e * 1.9; if (!m.hold && m.k === 0) drop(d, m); } },
    dispose() { for (const [d, m] of [...made]) drop(d, m); plane?.dispose(); mat?.dispose(); black?.dispose(); },
  };
}
