// What chapter five's scenes need to have about them that is not part of the land. Nothing is made before it is wanted.
//   const bits = createFinds(G);     all places are { x, y, z, ry }
//     bits.bottle(p | null, eye)         a bottle with a letter frozen into it, held up to the lens
//     bits.picture(id | null, at, eye)   something seen through a telescope: 'moon', 'marks' (closer, with two dents at the edge), 'gap' (stars with a hole in them); it fills the whole view
//     bits.hat(rig | null)               Juno's third hat, on somebody's head: it goes where the head goes
//     bits.hat2(p | null)               the same one, in somebody's hand
//     bits.sledge(p | null)              Odd's sledge          bits.pole(p | null)  his pole, lying across the hole
//     bits.toast(p | null)               a slice of it         bits.rung(p | null, eye)  the first rung of the ladder, held up at arm's length
//     bits.soup(p | null)               a bowl of it, as high as Odd holds it: p is the ground under it
//     bits.note(p | null)               Tansy's note, on the table, with butter on it
//     bits.dispose()
import * as THREE from 'three';
import { mergeColored, toon, addOutline, xf } from '../core/toon.js';

const TAU = Math.PI * 2, roll = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
const box = (x, y, z, color, matrix) => ({ geo: new THREE.BoxGeometry(x, y, z), color, matrix }), rod = (r, l, color, matrix, r2 = r) => ({ geo: new THREE.CylinderGeometry(r2, r, l, 8), color, matrix });
const solid = (parts, ink = 1.6) => { const m = new THREE.Mesh(mergeColored(parts), toon(0xffffff, { vertexColors: true })); m.castShadow = true; return addOutline(m, ink); };

const MAKE = {
  bottle: () => { const g = new THREE.Group(), v = (l) => l.map(([x, y]) => new THREE.Vector2(x, y)); g.add(solid([{ geo: new THREE.LatheGeometry(v([[0, -0.15], [0.06, -0.15], [0.068, -0.13], [0.068, 0.03], [0.05, 0.075], [0.022, 0.1], [0.022, 0.15], [0, 0.15]]), 14), color: 0x9fd4e2 }, rod(0.02, 0.035, 0xb98a5a, xf(0, 0.165, 0)), { geo: new THREE.CylinderGeometry(0.03, 0.03, 0.13, 8, 1, true), color: 0xf4ead2, matrix: xf(0, -0.05, 0.052, 0, 0, 0.35, 1, 1, 0.55) }, ...[[-0.05, -0.12, 0.05], [0.045, 0.02, 0.05], [0.055, -0.09, 0.03], [-0.04, 0.05, 0.03]].map(([x, y, z], i) => ({ geo: new THREE.OctahedronGeometry(0.022 + i * 0.003), color: 0xeaf7ff, matrix: xf(x, y, z, i, i, 0) }))], 1.4)); g.scale.setScalar(0.9); return g; },
  hat: () => { const r = [0xd23c34, 0xb42c2a], v = [[0.115, 0], [0.12, 0.03], [0.112, 0.036], [0.1, 0.08], [0.06, 0.12], [0, 0.132]].map(([x, y]) => new THREE.Vector2(x, y)), g = new THREE.Group(); g.add(solid([{ geo: new THREE.LatheGeometry(v, 16), color: r[0] }, { geo: new THREE.TorusGeometry(0.113, 0.02, 6, 18).rotateX(Math.PI / 2), color: 0xf6eedd, matrix: xf(0, 0.012, 0) }, { geo: new THREE.IcosahedronGeometry(0.042, 1), color: 0xf6eedd, matrix: xf(0, 0.155, 0) }], 1.4)); return g; },
  sledge: () => { const g = new THREE.Group(), P = 0xb8452f, W = 0xd8ab6c; g.add(solid([...[-1, 1].flatMap((s) => [box(0.035, 0.035, 1.1, P, xf(s * 0.2, 0.03, -0.05)), box(0.035, 0.03, 0.3, P, xf(s * 0.2, 0.12, 0.58, -0.8)), ...[-0.36, 0, 0.3].map((z) => box(0.03, 0.16, 0.03, W, xf(s * 0.19, 0.11, z)))]), ...[-0.16, -0.055, 0.05, 0.155].map((x) => box(0.09, 0.025, 0.95, W, xf(x, 0.2, -0.05))), box(0.44, 0.03, 0.04, W, xf(0, 0.225, 0.64))])); return g; },
  pole: () => { const g = new THREE.Group(); g.add(solid([rod(0.022, 3, 0x9a6a40, xf(0, 0, 0, 0, 0, Math.PI / 2)), rod(0.028, 0.2, 0xd23c34, xf(1.25, 0, 0, 0, 0, Math.PI / 2)), rod(0.028, 0.2, 0xd23c34, xf(-1.25, 0, 0, 0, 0, Math.PI / 2))])); return g; },
  toast: () => { const s = new THREE.Shape(); s.moveTo(-0.06, -0.06); s.lineTo(0.06, -0.06); s.lineTo(0.06, 0.03); s.bezierCurveTo(0.09, 0.08, 0.03, 0.085, 0, 0.075); s.bezierCurveTo(-0.03, 0.085, -0.09, 0.08, -0.06, 0.03); const g = new THREE.Group(), cut = (k, d) => { const e = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); e.scale(k, k, 1); return e; }; g.add(solid([{ geo: cut(1.12, 0.022), color: 0x7a4322 }, { geo: cut(1, 0.03), color: 0xe0a456, matrix: xf(0, 0, -0.004) }, { geo: cut(0.45, 0.032), color: 0xffd98a, matrix: xf(0, 0.01, -0.005) }], 1.2)); g.scale.setScalar(1.25); return g; },
  soup: () => { const g = new THREE.Group(), v = [[0, 0], [0.05, 0], [0.09, 0.05], [0.1, 0.085], [0.09, 0.085], [0.08, 0.06]].map(([x, y]) => new THREE.Vector2(x, y)); g.add(solid([{ geo: new THREE.LatheGeometry(v, 14), color: 0xc8553f, matrix: xf(0, 0.86, 0) }, rod(0.084, 0.006, 0xe8c25a, xf(0, 0.925, 0)), rod(0.008, 0.15, 0xb98a5a, xf(0.05, 0.97, 0, 0, 0, -0.7))])); return g; },
  note: () => { const g = new THREE.Group(); g.add(solid([box(0.24, 0.006, 0.17, 0xfaf3df), ...[0, 1, 2, 3, 4].map((i) => box(i === 4 ? 0.1 : 0.17 + (i % 2) * 0.02, 0.002, 0.007, 0x3b3550, xf(i === 4 ? -0.045 : 0, 0.004, -0.055 + i * 0.027))), box(0.045, 0.008, 0.04, 0xf6cf5a, xf(0.08, 0.004, 0.05, 0, 0.5, 0))], 1)); return g; },
  rung: () => { const g = new THREE.Group(), v = [[0.02, -0.3], [0.03, -0.29], [0.032, -0.2], [0.022, -0.08], [0.018, 0], [0.022, 0.08], [0.032, 0.2], [0.03, 0.29], [0.02, 0.3]].map(([x, y]) => new THREE.Vector2(x, y)); g.add(solid([{ geo: new THREE.LatheGeometry(v, 10).rotateZ(Math.PI / 2), color: 0xe8dfc8 }, ...[-0.27, 0.27].map((x) => rod(0.034, 0.03, 0xbfae8c, xf(x, 0, 0, 0, 0, Math.PI / 2)))], 1.4)); return g; },
};
MAKE.hat2 = () => { const g = MAKE.hat(); g.scale.setScalar(1.35); return g; };      // the same one, in somebody's hand
/** What the telescope shows, painted: a round window in the dark. */
function paint(id) {
  const c = document.createElement('canvas'), S = 1024, r = roll(id === 'gap' ? 77 : 31); c.width = c.height = S; const x = c.getContext('2d'), M = S / 2, R = 330; x.fillStyle = '#06050c'; x.fillRect(0, 0, S, S); x.save(); x.beginPath(); x.arc(M, M, R, 0, TAU); x.clip();
  { const g = x.createLinearGradient(0, M - R, 0, M + R); g.addColorStop(0, '#182252'); g.addColorStop(1, '#33447f'); x.fillStyle = g; x.fillRect(0, 0, S, S); }
  const star = (a, b, q, t = 1) => { x.globalAlpha = t; x.fillStyle = '#fff6da'; x.beginPath(); for (let i = 0; i < 8; i++) { const w = i * TAU / 8, l = i % 2 ? q * 0.35 : q; x[i ? 'lineTo' : 'moveTo'](a + Math.cos(w) * l, b + Math.sin(w) * l); } x.fill(); x.globalAlpha = 1; };
  if (id === 'gap') {      // somebody on a ladder, with a pail, where no star is
    const fig = (px, py) => { const a = px - M, b = py - M; return Math.hypot(a + 8, b + 118) < 44 || (Math.abs(a + 4) < 46 && b > -90 && b < 60) || (a > 20 && a < 120 && Math.abs(b + 60 + (a - 20) * 0.3) < 18) || (Math.hypot(a - 128, b + 52) < 40) || (Math.abs(a + 26 + b * 0.05) < 20 && b >= 60 && b < 190) || (Math.abs(a - 22) < 19 && b >= 60 && b < 130) || (Math.abs(Math.abs(a + 60 + b * 0.16) - 34) < 7 && b > -60) || (b > -60 && Math.abs(a + 60 + b * 0.16) < 34 && Math.abs(((b + 600) % 62) - 31) < 6); };
    x.fillStyle = 'rgba(9,12,36,.42)'; for (let a = M - 160; a < M + 190; a += 3) for (let b = M - 180; b < M + R; b += 3) if (fig(a, b)) x.fillRect(a, b, 3, 3);
    for (let i = 0; i < 9000; i++) { const a = M - 190 + r() * 400, b = M - 200 + r() * 420; if (!fig(a, b) && [[9, 0], [-9, 0], [0, 9], [0, -9]].some(([p, q]) => fig(a + p, b + q))) star(a, b, 1.4 + r() * 2.4, 0.75); }      // the smallest ones crowd up to the edge of it
    for (let i = 0; i < 1500; i++) { const a = M + (r() - 0.5) * 2 * R, b = M + (r() - 0.5) * 2 * R; if (!fig(a, b)) star(a, b, 1.6 + r() ** 5 * 11, 0.5 + r() * 0.5); }
  } else {
    for (let i = 0; i < 60; i++) star(M + (r() - 0.5) * 2 * R, M + (r() - 0.5) * 2 * R, 1.5 + r() * 4, 0.7);
    const near = id === 'marks', q = near ? 620 : 250, mx = near ? M - 400 : M, my = near ? M + 190 : M; { const g = x.createRadialGradient(mx - q * 0.2, my - q * 0.2, q * 0.2, mx, my, q); g.addColorStop(0, '#fffbe8'); g.addColorStop(0.8, '#f1e5c4'); g.addColorStop(1, '#d8c79c'); x.fillStyle = g; x.beginPath(); x.arc(mx, my, q, 0, TAU); x.fill(); x.save(); x.clip(); }
    for (let i = 0; i < 26; i++) { const a = r() * TAU, d = r() * q * 0.9, w = q * (0.03 + r() * 0.1); x.fillStyle = `rgba(196,176,132,${0.25 + r() * 0.3})`; x.beginPath(); x.ellipse(mx + Math.cos(a) * d, my + Math.sin(a) * d, w, w * 0.8, a, 0, TAU); x.fill(); }
    // the smudge: somebody ought to wash it. Thumb over thumb, soft at the edge
    for (let i = 0; i < 170; i++) { const a = 0.35 + (r() - 0.5) * 1.7, d = q * (0.52 + r() * 0.5), w = q * (0.05 + r() * 0.13); x.fillStyle = `rgba(20,16,30,${0.1 + r() * 0.16})`; x.beginPath(); x.ellipse(mx + Math.cos(a) * d, my + Math.sin(a) * d, w * 1.5, w * 0.7, a + 0.9, 0, TAU); x.fill(); } x.restore();
    if (near) for (const a of [-0.62, -0.53]) { const X = mx + Math.cos(a) * q, Y = my + Math.sin(a) * q; x.save(); x.translate(X, Y); x.rotate(a); x.fillStyle = '#243063'; x.beginPath(); x.moveTo(8, -13); x.lineTo(-24, -11); x.lineTo(-24, 11); x.lineTo(8, 13); x.fill(); x.strokeStyle = '#8d7a50'; x.lineWidth = 4; x.beginPath(); x.moveTo(6, -14); x.lineTo(-25, -12); x.lineTo(-25, 12); x.lineTo(6, 14); x.stroke(); x.restore(); }
  }
  x.restore(); x.lineWidth = 16; x.strokeStyle = '#c69a4a'; x.beginPath(); x.arc(M, M, R + 7, 0, TAU); x.stroke(); x.lineWidth = 4; x.strokeStyle = '#1b1520'; for (const q of [R - 1, R + 15]) { x.beginPath(); x.arc(M, M, q, 0, TAU); x.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

export function createFinds(G) {
  const made = {}, put = (o) => { G.scene.add(o); return o; }, bare = typeof document === 'undefined'; let seen = null;
  const free = (o) => { o?.removeFromParent(); o?.traverse((q) => { q.geometry?.dispose?.(); if (!q.userData.isOutline) for (const m of [q.material].flat()) { m?.map?.dispose?.(); m?.dispose?.(); } }); };
  const thing = (id) => (p, eye) => { const o = made[id]; if (!p) { if (o) o.visible = false; return; } if (bare) return; const m = o || (made[id] = MAKE[id]()); if (m.parent !== G.scene) put(m); /* it was in somebody's hand */ m.visible = true; m.position.set(p.x, p.y, p.z); m.rotation.set(0, eye ? Math.atan2(eye.x - p.x, eye.z - p.z) : p.ry || 0, p.tilt || 0); return m; };
  return {
    bottle: thing('bottle'), sledge: thing('sledge'), pole: thing('pole'), toast: thing('toast'), rung: thing('rung'), note: thing('note'), soup: thing('soup'), hat2: thing('hat2'),
    picture(id, at, eye) { if (seen) { free(seen); seen = null; } if (!id || bare) return; seen = put(new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: paint(id), fog: false, depthTest: false }))); seen.renderOrder = 60; const d = Math.hypot(eye.x - at.x, eye.y - at.y, eye.z - at.z), tv = Math.tan(((G.camera?.fov < 60 && G.camera.fov) || 52) * Math.PI / 360) * d, a = G.camera?.aspect || 1.6, k = 2 * Math.min(tv, tv * a) / 0.68; seen.position.set(at.x, at.y, at.z); seen.scale.setScalar(k); seen.lookAt(eye.x, eye.y, eye.z); { const far = 2 * tv * Math.max(1, a) / k; const rim = new THREE.Mesh(new THREE.RingGeometry(0.49, Math.max(0.5, far * 1.4), 4, 1, Math.PI / 4), new THREE.MeshBasicMaterial({ color: 0x06050c, fog: false, depthTest: false })); rim.renderOrder = 59; seen.add(rim); rim.position.z = -0.001; } },
    hat(rig) {
      if (!rig) { if (made.hat) { made.hat.removeFromParent(); made.hat.visible = false; } return; } if (bare) return; const m = (made.hat ||= MAKE.hat()), b = rig.bones?.lid || rig.bones?.head; m.visible = true; if (!b) return;
      // on top of whatever she has for hair: as high as the head goes, a little to one side, as if she had put it on herself
      b.updateWorldMatrix(true, false); const w = new THREE.Vector3().setFromMatrixScale(b.matrixWorld), k = (rig.root?.scale.x || 1) / (w.x || 1), top = rig.bones.lid ? 0.05 : 0.3; b.add(m); m.position.set(0.05 * k, top * k, 0.02 * k); m.rotation.set(-0.05, 0, -0.16); m.scale.setScalar(1.9 * k);
    },
    dispose() { for (const o of Object.values(made)) free(o); free(seen); },
  };
}
