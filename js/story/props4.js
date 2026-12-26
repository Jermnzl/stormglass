// What chapter four's scenes need to have standing about. Nothing is made before it is wanted.
//   const bits = createBits(G);   all places are { x, y, z, ry }
//     bits.scraps([p | null] x3)    the three pieces of your page, each turning round where the wind has left it
//     bits.sheet({ at, eye, text, name, pins, burnt } | null)   one paper held up to the lens. text: lines written on it; pins: a word that is only holes, with the light coming through
//     bits.snow(p | null)           forty-one notes coming down round somebody, once
//     bits.girl({ from, to, face, secs } | null)     the shadow of a little girl, all by itself, coming across the floor
//     bits.stone(p | null, name)    the newest stone of the Bridge of Names, with your name cut into it; p.ry: the way you walk as you read it
//     bits.dispose()
import * as THREE from 'three';

const PAPER = '#f1e7d0', INK = '#2a2440';
const roll = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;

/** A sheet with something on it. Burnt: one side eaten away. pins: dots of light in the shape of a word. */
function draw({ text = [], pins, burnt }) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 320; const x = c.getContext('2d'), r = roll(burnt ? 41 : 17); x.fillStyle = pins ? '#5c4a4e' : PAPER; x.fillRect(0, 0, 512, 320);
  x.fillStyle = pins ? '#3a2c38' : INK; x.textAlign = 'center'; x.textBaseline = 'middle'; let size = 40; const fits = () => text.every((l) => x.measureText(l).width < (burnt ? 420 : 460)); do { x.font = `600 ${size}px Georgia, serif`; } while (!fits() && (size -= 2) > 16); text.forEach((l, i) => x.fillText(l, burnt ? 268 : 256, 160 + (i - (text.length - 1) / 2) * size * 1.4 - (pins ? 78 : 0)));
  if (pins) { const m = document.createElement('canvas'); m.width = 512; m.height = 130; const q = m.getContext('2d'); let s = 120; do { q.font = `400 ${s}px Helvetica, Arial, sans-serif`; } while (q.measureText(pins).width > 450 && (s -= 4) > 24); q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(pins, 256, 66); const d = q.getImageData(0, 0, 512, 130).data, step = Math.max(4, Math.round(s * 0.075)); for (let j = 2; j < 130; j += step) for (let i = 2; i < 512; i += step) if (d[(j * 512 + i) * 4 + 3] > 90) { const a = i + (r() - 0.5) * 1.6, b = 128 + j + (r() - 0.5) * 1.6; x.fillStyle = 'rgba(255,214,130,.5)'; x.beginPath(); x.arc(a, b, step * 0.62, 0, 7); x.fill(); x.fillStyle = '#fffbe6'; x.beginPath(); x.arc(a, b, step * 0.32, 0, 7); x.fill(); } }
  if (burnt) { x.globalCompositeOperation = 'destination-out'; x.beginPath(); x.moveTo(-9, -9); for (let i = 0; i <= 16; i++) x.lineTo(24 + r() * 26, i * 20); x.lineTo(-9, 330); x.fill(); x.globalCompositeOperation = 'source-atop'; const g = x.createLinearGradient(20, 0, 110, 0); g.addColorStop(0, 'rgba(30,14,10,.95)'); g.addColorStop(0.35, 'rgba(120,64,24,.6)'); g.addColorStop(1, 'rgba(160,100,40,0)'); x.fillStyle = g; x.fillRect(0, 0, 130, 320); x.globalCompositeOperation = 'source-over'; }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
const plane = () => { const g = new THREE.PlaneGeometry(0.72, 0.45, 8, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, -0.3 * p.getX(i) ** 2); return g; }, leaf = (map) => new THREE.Mesh(plane(), new THREE.MeshBasicMaterial({ map, transparent: true, alphaTest: 0.4, side: THREE.DoubleSide, color: 0xe8e2ea }));

export function createBits(G) {
  let scraps = null, stone = null, sheet = null, girl = null, snow = null, run = null; const put = (o) => { G.scene?.add(o); return o; }, tick = (f) => { const me = (run = {}); let t = 0; const go = (dt) => { if (run !== me && !f.always) return; t += dt; if (f(t, dt) !== false) G.ui?.wait?.(0.03)?.then(() => go(0.03)); }; go(0); };
  const free = (o) => { if (!o) return; o.removeFromParent(); o.traverse((q) => { q.geometry?.dispose?.(); for (const m of [q.material].flat()) m?.map?.dispose?.(); }); };
  return {
    scraps(at) {
      if (!scraps) { if (!at.some(Boolean) || typeof document === 'undefined') return; const map = draw({ burnt: true, text: ['~~~~~ ~~ ~~~~', '~~~ ~~~~~~ ~~', '~~~~ ~~ ~~~'] }); scraps = [0, 1, 2].map(() => { const m = put(leaf(map)); m.onBeforeRender = () => { const t = performance.now() / 1000 + m.id; m.rotation.set(0.25 * Math.sin(t * 1.3), t * 0.9, 0.2 * Math.sin(t * 0.9)); m.position.y = m.userData.y + 0.12 * Math.sin(t * 1.1); }; return m; }); }
      scraps.forEach((m, i) => { const p = at[i]; m.visible = !!p; if (p) { m.position.set(p.x, p.y + 1.35, p.z); m.userData.y = p.y + 1.35; } });
    },
    sheet(o) { free(sheet); sheet = null; if (!o || typeof document === 'undefined') return; const { at, eye } = o; sheet = put(leaf(draw(o))); sheet.position.set(at.x, at.y, at.z); sheet.rotation.set(-0.12, Math.atan2(eye.x - at.x, eye.z - at.z), 0, 'YXZ'); },
    snow(p) {
      if (!p) { if (snow) snow.visible = false; return; } if (!snow) { snow = put(new THREE.InstancedMesh(new THREE.PlaneGeometry(0.13, 0.16), new THREE.MeshBasicMaterial({ color: 0xf6ecd2, side: THREE.DoubleSide }), 41)); snow.frustumCulled = false; }
      const r = roll(41), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), S = new THREE.Vector3(1, 1, 1), l = Array.from({ length: 41 }, (_, i) => ({ a: r() * 6.28, d: 0.3 + r() * 1.1, y: 0.7 + r() * 0.75, at: i * 0.09 + r() * 0.2, w: 1 + r() * 2 })); snow.visible = true;
      tick((t) => { l.forEach((q, i) => { const u = Math.max(0, t - q.at), y = Math.max(0.02 + i * 0.0006, q.y - u * 0.42), down = y < 0.05, d = 0.24 + (q.d - 0.24) * Math.min(1, u * 0.6), sw = down ? 0 : Math.sin(u * q.w * 2) * 0.12; P.set(p.x + Math.sin(q.a) * d + sw, p.y + y, p.z + Math.cos(q.a) * d); E.set(down ? -Math.PI / 2 : u * q.w, q.a, down ? q.a : 0); S.setScalar(u > 0 ? 1 : 0.001); snow.setMatrixAt(i, M.compose(P, Q.setFromEuler(E), S)); }); snow.instanceMatrix.needsUpdate = true; return t < 8; });
    },
    girl(o) {
      if (!o) { if (girl) girl.visible = false; return; }
      if (!girl) { const b = new THREE.Shape(); b.moveTo(-0.07, 0); b.lineTo(-0.1, 0.34); b.lineTo(-0.27, 0.36); b.quadraticCurveTo(-0.15, 0.62, -0.1, 0.82); b.lineTo(-0.23, 0.58); b.lineTo(-0.27, 0.62); b.lineTo(-0.1, 0.92); b.lineTo(-0.05, 0.95); b.absarc(0, 1.1, 0.16, -1.9, -1.24, true); b.lineTo(0.05, 0.95); b.lineTo(0.1, 0.92); b.lineTo(0.27, 0.62); b.lineTo(0.23, 0.58); b.lineTo(0.1, 0.82); b.quadraticCurveTo(0.15, 0.62, 0.27, 0.36); b.lineTo(0.1, 0.34); b.lineTo(0.07, 0); b.closePath(); girl = put(new THREE.Mesh(new THREE.ShapeGeometry(b, 14).rotateX(-Math.PI / 2).rotateY(Math.PI), new THREE.MeshBasicMaterial({ color: 0x1a1430, transparent: true, opacity: 0.66, depthWrite: false }))); girl.renderOrder = 4; }
      const { from, to, face, secs = 4 } = o; girl.visible = true; const walk = (t) => { const k = Math.min(1, t / secs), e = k * k * (3 - 2 * k), x = from.x + (to.x - from.x) * e, z = from.z + (to.z - from.z) * e; girl.position.set(x, from.y + (to.y - from.y) * e + 0.05, z); girl.rotation.y = Math.atan2(face.x - x, face.z - z) + Math.PI; girl.scale.set(1 + 0.05 * Math.sin(t * 9) * (1 - k), 1, 1 + 0.04 * Math.sin(t * 9 + 1) * (1 - k)); return k < 1; }; tick(walk);
    },
    stone(p, name) {
      if (stone) stone.visible = !!p; if (!p || stone || typeof document === 'undefined') return; const c = document.createElement('canvas'); c.width = 512; c.height = 208; const x = c.getContext('2d'); let s = 104; x.fillStyle = '#f4ecdc'; x.fillRect(0, 0, 512, 208); x.fillStyle = '#4e4660'; x.textAlign = 'center'; x.textBaseline = 'middle'; do { x.font = `700 ${s}px Helvetica, Arial, sans-serif`; } while (x.measureText(name.toUpperCase()).width > 440 && (s -= 4) > 24); x.fillText(name.toUpperCase(), 256, 108);
      const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4; const box = new THREE.BoxGeometry(2.4, 0.08, 0.98), side = new THREE.MeshLambertMaterial({ color: 0xcfc4b4 }); stone = put(new THREE.Mesh(box, [side, side, new THREE.MeshLambertMaterial({ map }), side, side, side])); stone.add(new THREE.LineSegments(new THREE.EdgesGeometry(box), new THREE.LineBasicMaterial({ color: 0x2a2440 }))); stone.position.set(p.x, p.y + 0.05, p.z); stone.rotation.y = p.ry + Math.PI;
    },
    dispose() { run = null; for (const o of [stone, sheet, girl, snow, ...(scraps || [])]) free(o); },
  };
}
