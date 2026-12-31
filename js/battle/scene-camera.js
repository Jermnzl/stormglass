// Battle camera director. Every shot names an angle, the things it must hold and the part of the screen left free by the interface;
// the distance is then solved exactly, so omens stay framed on a tall phone, a wide monitor, and beside a five-metre boss.
import * as THREE from 'three';
import { view } from '../core/view.js';
import { Sight } from './scene-sight.js';

const V3 = THREE.Vector3, UP = new V3(0, 1, 0), clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const RAYS = [[0, .5], [-1, .5], [1, .5], [0, .95], [0, .12], [-1, .95], [1, .95], [-.8, .15], [.8, .15]];
/** How far a body really reaches to its sides and front to back, and how tall it stands, from the boxes of its parts at rest. Wings and legs go well past the radius that omens are spaced by. */
const box = new THREE.Box3(), part = new THREE.Box3(), inv = new THREE.Matrix4(), own4 = new THREE.Matrix4(), NONE = { x: 0, z: 0, top: 0 };
/** Not put away, as the wings that Neverwing does not know of yet. */
const shown = (rig, o) => { for (; o && o !== rig.root; o = o.parent) if (!o.visible) return false; return true; };
function span(rig) {
  if (rig._span) return rig._span; rig.root.updateWorldMatrix(true, true); if (Math.abs(rig.root.matrixWorld.determinant()) < 1e-6) return NONE; /* still growing out of nothing */ inv.copy(rig.root.matrixWorld).invert(); box.makeEmpty();
  rig.root.traverse((o) => { if (!o.isMesh || o.isInstancedMesh || o.userData.isOutline || o.material?.transparent || !shown(rig, o)) return; const g = o.geometry; if (!g.boundingBox) g.computeBoundingBox(); box.union(part.copy(g.boundingBox).applyMatrix4(own4.multiplyMatrices(inv, o.matrixWorld))); /* in one step: a box carried into the world and back grows up to twice as wide when the pair stands at a slant */ });
  return (rig._span = box.isEmpty() ? NONE : { x: Math.max(-box.min.x, box.max.x), z: Math.max(-box.min.z, box.max.z), top: box.max.y });
}
/** The same, but measured on the skin as its bones hold it, not on boxes: for the picture of somebody coming in or going, which has to show all of them. A kite's string may run out of the top. */
const spot = new V3();
function reach(rig) {
  if (rig._reach) return rig._reach; rig.root.updateWorldMatrix(true, false); rig.root.updateMatrixWorld(true); /* this one: only it tells a skin where its body has gone */ if (Math.abs(rig.root.matrixWorld.determinant()) < 1e-6) return span(rig); inv.copy(rig.root.matrixWorld).invert(); box.makeEmpty();
  rig.root.traverse((o) => { const p = o.isMesh && !o.isInstancedMesh && !o.userData.isOutline && o.geometry.attributes.position; if (!p || !shown(rig, o)) return; for (let i = 0, n = Math.max(1, Math.floor(p.count / 500)); i < p.count; i += n) { spot.fromBufferAttribute(p, i); if (o.isSkinnedMesh) o.applyBoneTransform(i, spot); box.expandByPoint(spot.applyMatrix4(o.matrixWorld).applyMatrix4(inv)); } });
  return (rig._reach = box.isEmpty() ? NONE : { x: Math.max(-box.min.x, box.max.x), z: Math.max(-box.min.z, box.max.z), top: Math.min(box.max.y, rig.height * 1.25) });
}
const f = new V3(), r = new V3(), u = new V3(), want = new V3(), mid = new V3(), near1 = new V3(), look = new V3(), m4 = new THREE.Matrix4(), qWant = new THREE.Quaternion();

export class Director {
  constructor(G) {
    this.G = G; this.pts = new Float32Array(3 * 40); this.zone = new Uint8Array(40); this.own = null; this.n = 0; this.shot = null; this.t = 0; this.free = { x0: -.86, x1: .86, y0: -.45, y1: .74 }; this.pos = new V3(); this.quat = new THREE.Quaternion(); this.fov = 40; this.kick = 0; this.side = 1; this.flip = 1; this.pull = 1;
    this.sight = new Sight(); this.lim = [{}, {}]; this.held = { mine: false, foe: false }; this.ground = 0; this.axis = 0; this.actors = { mine: null, foe: null }; this.ease = 0;
  }
  get tall() { return this.G.camera.aspect < .95; }
  /** Read how much of the picture the interface covers right now (NDC, y up). mode: 'command' | 'say' | 'clear'. */
  measure(mode) {
    // name plates are slim strips along the top edge and the commands one bar along the bottom, so the middle belongs to the omens
    this.own = null; const H = view.h || 1, ui = this.G.ui?.el, cmd = parseFloat(ui?.style?.getPropertyValue('--cmdh')) || 0, F = this.free, tall = this.tall; this.low = -1 + 2 * (mode === 'command' ? cmd || 100 : tall ? 66 : 62) / H; const top = clamp((tall ? 104 : 84) / H, .08, .24); F.x0 = tall ? -.85 : -.74; F.x1 = -F.x0;
    if (mode === 'command') { F.y0 = -1 + 2 * clamp(((cmd || (tall ? 170 : 102)) + (tall ? 34 : H < 320 ? 12 : 24)) / H, .1, .46); F.y1 = 1 - 2 * top; }
    else if (mode === 'say') { F.y0 = -1 + 2 * clamp((tall ? 130 : 76) / H, .1, .26); F.y1 = 1 - 2 * top; } else { F.y0 = -.62; F.y1 = .8; }
  }
  /** zone 1 = your omen, which may use its own column beside the menu (this.own); 0 = everything else. */
  add(x, y, z, zone = 0) { if (this.n >= 40) return; this.zone[this.n] = zone; const i = this.n++ * 3; this.pts[i] = x; this.pts[i + 1] = y; this.pts[i + 2] = z; }
  /** Box round an omen; hk stretches it upward, pad widens it. */
  hold(side, hk = 1, pad = 1) { const a = this.actors[side]; if (!a) return; this.held[side] = true; if (this.tight && side === 'mine') return; const giant = a.h > 3, fw = this._crop(side, a, giant); let lo = (1 - fw) * .8; if (giant) { hk = Math.min(hk, 1.04); pad = Math.min(pad, .4); lo = this.shot?.ui === 'command' ? .46 : .12; }
    const rig = this.G.battles?.models?.[side], whole = this.shot?.name === 'meet', q = rig ? (whole ? reach(rig) : span(rig)) : null, own = q && (!giant || this.tall || whole), p = a.spot, wx = whole && q ? q.x * 1.05 : fw * Math.max(a.w * pad, .2, own ? q.x * (giant ? .68 : 1.05) : 0), wz = whole && q ? q.z * 1.05 : fw * Math.max(a.w * pad, .2, own ? (giant ? (this.shot?.ui === 'command' ? 0 : q.z * .62) : q.z * 1.05) : 0), h = Math.max(a.h * hk, own && !giant ? q.top * 1.03 : q && giant && view.h <= 480 ? q.top * 1.06 : 0), cs = Math.cos(this.axis), sn = Math.sin(this.axis);   // on an upright phone even a giant keeps its wings in the picture, tip to tip
    for (let i = 0; i < 4; i++) { const s = i & 1 ? wx : -wx, t = i & 2 ? wz : -wz, x = p.x + s * cs + t * sn, z = p.z - s * sn + t * cs; this.add(x, p.y + a.h * lo, z, side === 'mine' ? 1 : 0); this.add(x, p.y + h, z, side === 'mine' ? 1 : 0); } }
  /** Choosing a move with a great beast beside you and something small in front of it: your own may run out of the picture on its side, so that the lens gets near enough to see what you are fighting. */
  _crop(side, a, giant) { const o = this.actors.foe; return side === 'mine' && !giant && o && this.shot?.ui === 'command' ? clamp(1.3 * o.h / a.h, .42, 1) : 1; }
  /** Exact fit: the nearest camera on this heading that keeps every point inside the free rectangle. */
  solve(yaw, pitch, fov, minDist, out) {
    const tv = Math.tan(fov * Math.PI / 360), th = tv * this.G.camera.aspect, F = this.free, O = this.own || F, cp = Math.cos(pitch), S = this.lim; f.set(Math.sin(yaw) * cp, -Math.sin(pitch), Math.cos(yaw) * cp); r.crossVectors(f, UP).normalize(); u.crossVectors(r, f);
    // for each area: a, c = tightest lower bounds and b, d = tightest upper bounds on the camera's offset, as lines in its depth
    for (let k = 0; k < 2; k++) { const q = k ? O : F, s = S[k]; s.L = q.x0 * th; s.R = q.x1 * th; s.B = q.y0 * tv; s.T = q.y1 * tv; s.a = s.c = -1e9; s.b = s.d = 1e9; } let near = 1e9;
    for (let i = 0; i < this.n; i++) { const s = S[this.zone[i]], x = this.pts[i * 3], y = this.pts[i * 3 + 1], z = this.pts[i * 3 + 2], X = x * r.x + y * r.y + z * r.z, Y = x * u.x + y * u.y + z * u.z, Z = x * f.x + y * f.y + z * f.z; s.a = Math.max(s.a, X - s.R * Z); s.b = Math.min(s.b, X - s.L * Z); s.c = Math.max(s.c, Y - s.T * Z); s.d = Math.min(s.d, Y - s.B * Z); near = Math.min(near, Z); }
    let cz = near - minDist; for (const p of S) for (const q of S) { if (p.a > -1e8 && q.b < 1e8 && p.R - q.L > .02) cz = Math.min(cz, (q.b - p.a) / (p.R - q.L)); if (p.c > -1e8 && q.d < 1e8 && p.T - q.B > .02) cz = Math.min(cz, (q.d - p.c) / (p.T - q.B)); }
    let x0 = -1e9, x1 = 1e9, y0 = -1e9, y1 = 1e9; for (const p of S) { if (p.a > -1e8) { x0 = Math.max(x0, p.a + p.R * cz); x1 = Math.min(x1, p.b + p.L * cz); y0 = Math.max(y0, p.c + p.T * cz); y1 = Math.min(y1, p.d + p.B * cz); } }
    return out.set(0, 0, 0).addScaledVector(r, (x0 + x1) / 2).addScaledVector(u, (y0 + y1) / 2).addScaledVector(f, cz);
  }
  /**
   * Start a shot. o: { off: heading in radians measured from the line mine -> foe (0..PI keeps the foe screen-right), pitch, fov, min nearest distance,
   *   who: (director) => holds, ui: 'command'|'say'|'clear', cut, drift radians per second, orbit, push metres-fraction per second }
   */
  play(o) {
    this.shot = { off: .5, pitch: .2, fov: 38, min: 1.1, ui: 'say', drift: 0, push: 0, cut: true, rate: 3.2, ...o }; if (this.tall && this.shot.fov >= 66) this.shot.fov = 78; else if (view.h < 320 && this.shot.fov < 60) this.shot.fov *= 1.28; /* a colossus needs the width, and a sliver of a screen a wider lens than a step back */ this.t = 0; this.pull = 1; this.tight = false; this.measure(this.shot.ui); const s = this.shot; this._rise(s);
    this._gather(s); if (!this.n) { s.cut = false; want.copy(this.pos); qWant.copy(this.quat); return; }
    if (this.far) for (let i = 0; i < 2; i++) { this.solve(this.axis + s.off, s.pitch, s.fov, s.min, want); this._mid(); const L = want.distanceTo(mid); if (L > this.far) s.fov = Math.min(84, Math.atan(Math.tan(s.fov * Math.PI / 360) * L / this.far) * 360 / Math.PI); }      // high up among the trees: the same picture from nearer by, through a wider lens
    const off0 = s.off, pitch0 = s.pitch; this._choose(s);
    // a great beast in a small room: nothing shows the pair of them. Then the foe comes first, seen from beside your own
    if (s.name === 'command' && (this.hidden > (this.tall ? .5 : .34) || this.clarity < .2) && this.actors.foe?.h < 3 && this.actors.mine?.h > 1.2) { const c0 = this.clarity, keep = [this.flip, s.off, s.pitch, s.near, s.min]; this.tight = true; s.min = Math.max(3.6, this.actors.foe.h * 2.4); s.off = off0; s.pitch = pitch0; s.near = 0; this._choose(s); if (this.clarity < c0 + .15) { this.tight = false; [this.flip, s.off, s.pitch, s.near, s.min] = keep; this.clarity = c0; } }
    // no good view with your omen in its own column: let both use the whole width instead
    if (this.own && this.clarity < .6) { const c0 = this.clarity, keep = [this.flip, s.off, s.pitch, s.near], own = this.own; this.own = null; this.free.x0 = -.72; s.off = off0; s.pitch = pitch0; this._choose(s); if (this.clarity < c0) { this.own = own; this.free.x0 = -.4; [this.flip, s.off, s.pitch, s.near] = keep; this.clarity = c0; } }
    this._place(0); this.calls = (this.calls || 0) + 1;
    // never glide through people or half-way round the pair: a big change of angle is a cut
    if (!s.cut && (this.calls === 1 || this.quat.angleTo(qWant) > .8 || this.pos.distanceTo(want) > 5)) s.cut = true;
    if (s.cut) { this.pos.copy(want); this.quat.copy(qWant); this.fov = s.fov; this.apply(); }
  }
  /** On a phone's side there is little height to spare. Try standing the pair under the name plates or up in the gap between them, seen from over the shoulder or more from the side, and keep whichever shows the smaller of the two largest. */
  _rise(s) {
    if (this.tall || view.h > 480 || s.ui === 'clear') return; this._gather(s); if (!this.held.mine || !this.held.foe) return; const F = this.free, w = view.w, gap = Math.max(.2, 1 - (2 * ((view.h < 320 ? 204 : Math.min(270, w * .36)) + 14)) / w), low = { ...F }, high = { ...F, x0: -gap, x1: gap, y1: 1 - 28 / view.h }; let best = 0, pick = null;
    for (const off of s.off < .9 ? [s.off, .75, 1, 1.2] : [s.off]) for (const area of [low, high]) { Object.assign(F, area); this.solve(this.axis + off, s.pitch, s.fov, s.min, want); let v = 1e9; for (const k of ['mine', 'foe']) { const a = this.actors[k], q = a.spot; v = Math.min(v, a.h / Math.max(.1, (q.x - want.x) * f.x + (q.y - want.y) * f.y + (q.z - want.z) * f.z)); } if (off === s.off) v *= 1.12; if (v > best) { best = v; pick = [off, area]; } }
    s.off = pick[0]; Object.assign(F, pick[1]);
  }
  /** Share of sight lines from the held omens to a camera position that are open, 0..1, worst omen counts. */
  _open(c) {
    let worst = 1; r.subVectors(c, mid).setY(0).normalize(); const sx = -r.z, sz = r.x; for (const k of ['mine', 'foe']) { const a = this.actors[k]; if (!a || !this.held[k] || (this.tight && k === 'mine')) continue; const q = a.spot, rig = a.h < 3 && this.G.battles?.models?.[k], w = rig ? Math.max(a.w * .75, Math.min(span(rig).x, span(rig).z) * .8) : a.w * .75; let ok = 0; for (const [side, up] of RAYS) if (this.sight.clear(q.x + sx * w * side, q.y + a.h * up + .06, q.z + sz * w * side, c, Math.min(1.2, a.w * .9 + .15))) ok++; worst = Math.min(worst, ok / RAYS.length); }
    return worst;
  }
  /** Has stepping closer pushed part of a held omen out of the picture? */
  _lost(c, fov) {
    const tv = Math.tan(fov * Math.PI / 360), th = tv * this.G.camera.aspect, rl = Math.hypot(f.x, f.z) || 1, rx = -f.z / rl, rz = f.x / rl, ux = -rz * f.y, uy = rz * f.x - rx * f.z, uz = rx * f.y;
    for (const k of ['mine', 'foe']) { const a = this.actors[k]; if (!a || !this.held[k] || (this.tight && k === 'mine')) continue; const whole = this.shot?.name === 'meet', rig = (a.h < 3 || whole) && this.G.battles?.models?.[k], q = rig ? (whole ? reach(rig) : span(rig)) : NONE, cs = Math.cos(this.axis), sn = Math.sin(this.axis), half = Math.max(a.w * .5, q.x * Math.abs(rx * cs - rz * sn) + q.z * Math.abs(rx * sn + rz * cs) * .9); /* from the side it is as wide as it is long */ for (const h of [k === 'mine' && this.shot?.ui === 'command' ? .45 : .1, 1.06] /* your own may stand behind the buttons up to its middle, no deeper */) { const x = a.spot.x - c.x, y = a.spot.y + a.h * h - c.y, z = a.spot.z - c.z, d = x * f.x + y * f.y + z * f.z, v = x * ux + y * uy + z * uz; if (d < .4 || Math.abs(x * rx + z * rz) + half > d * th || v > d * tv || v < d * tv * (h < .5 ? this.low : -1)) return true; } } return false;
  }
  /** 0 when the two omens stand apart in the picture, up to .8 when one hides the other. */
  _stack(c) { const a = this.actors.mine, b = this.actors.foe; if (!a || !b || a.h > 3 || b.h > 3) return 0; const ax = a.spot.x - c.x, az = a.spot.z - c.z, bx = b.spot.x - c.x, bz = b.spot.z - c.z, la = Math.hypot(ax, az) || 1, lb = Math.hypot(bx, bz) || 1, ang = Math.acos(clamp((ax * bx + az * bz) / la / lb, -1, 1)), need = Math.atan(a.w * 1.15 / la) + Math.atan(b.w * 1.15 / lb); return ang < need ? .8 * (1 - ang / need) : 0; }
  /** Things standing right in front of the lens, though they hide nobody, and the other omen when the picture is about one of them: 0..1, the share of the picture they fill. */
  _clutter(c, fov) {
    const one = this.held.mine !== this.held.foe, a = one ? this.actors[this.held.mine ? 'foe' : 'mine'] : null, rig = a && this.G.battles?.models?.[this.held.mine ? 'foe' : 'mine'], q = rig ? span(rig) : null /* a colossus as well: its wing is a wall before the lens */, cs = Math.cos(this.axis), sn = Math.sin(this.axis), body = (x, y, z) => { if (!q || y < a.spot.y || y > a.spot.y + q.top) return false; x -= a.spot.x; z -= a.spot.z; return Math.abs(x * cs - z * sn) < q.x * .8 && Math.abs(x * sn + z * cs) < q.z * .8; };
    if (!this.sight.on && !q) return 0; const tv = Math.tan(fov * Math.PI / 360), th = tv * this.G.camera.aspect, l = Math.hypot(f.x, f.z) || 1, rx = -f.z / l, rz = f.x / l, ux = -rz * f.y, uy = rz * f.x - rx * f.z, uz = rx * f.y; let n = 0;
    for (const i of [-.85, -.45, 0, .45, .85]) for (const j of [-.25, .15, .55]) { const x = f.x + rx * i * th + ux * j * tv, y = f.y + uy * j * tv, z = f.z + rz * i * th + uz * j * tv; for (let t = .35; t < 4; t += .26) { const X = c.x + x * t, Y = c.y + y * t, Z = c.z + z * t; if ((t < 2.7 && this.sight.solid(X, Y, Z)) || body(X, Y, Z)) { n++; break; } } } return n / 15;
  }
  /** How much of the foe your own omen hides from here, 0..1: lines from the lens to nine places on it, against the box your omen really fills, wings, horns and all. */
  _hide(c, front = 'mine', back = 'foe') {
    const a = this.actors[front], b = this.actors[back]; if (!a || !b || (b.h > 3 && a.h < 2.2)) return 0; /* hardly anybody hides a colossus: only another great beast does */ const rm = this.G.battles?.models, qa = rm?.[front] && span(rm[front]), qb = rm?.[back] && span(rm[back]), ax = Math.max(a.w, qa ? qa.x : 0) * .84, az = Math.max(a.w, qa ? qa.z : 0) * .84, at = Math.max(a.h, qa ? qa.top : 0) * .95, bw = Math.max(b.w, qb ? Math.min(qb.x, b.w * 1.6) : 0) * .75, cs = Math.cos(this.axis), sn = Math.sin(this.axis);
    const dx = b.spot.x - c.x, dz = b.spot.z - c.z, l = Math.hypot(dx, dz) || 1, px = -dz / l * bw, pz = dx / l * bw, ox = c.x - a.spot.x, oz = c.z - a.spot.z, X = ox * cs - oz * sn, Z = ox * sn + oz * cs, Y = c.y - a.spot.y; let n = 0;
    for (let i = -1; i <= 1; i++) for (const up of [.15, .55, .95]) {
      const ex = dx + px * i, ey = b.spot.y + b.h * up - c.y, ez = dz + pz * i, ux = ex * cs - ez * sn, uz = ex * sn + ez * cs; let t0 = 0, t1 = 1;
      for (const [o, d, lo, hi] of [[X, ux, -ax, ax], [Y, ey, 0, at], [Z, uz, -az, az]]) { if (Math.abs(d) < 1e-6) { if (o < lo || o > hi) t0 = 2; continue; } const p = (lo - o) / d, q = (hi - o) / d; t0 = Math.max(t0, Math.min(p, q)); t1 = Math.min(t1, Math.max(p, q)); } if (t0 < t1) n++;
    } return n / 9;
  }
  /** A picture of one omen must not be taken through the other: 0 when it is out of the way, up to 1 when it stands right in front of the lens. */
  _blocked(c) {
    const a = this.held.mine ? this.actors.mine : this.actors.foe, o = this.held.mine ? this.actors.foe : this.actors.mine; if (!a || !o) return 0;
    const dx = a.spot.x - c.x, dz = a.spot.z - c.z, L = Math.hypot(dx, dz) || 1, ox = o.spot.x - c.x, oz = o.spot.z - c.z, t = (ox * dx + oz * dz) / L; if (t < -o.w || t > L) return 0;
    if (c.y + (a.spot.y + a.h * .2 - c.y) * Math.max(0, t) / L > o.spot.y + o.h) return 0; /* looking over its head */
    const gap = Math.abs(ox * dz - oz * dx) / L, rig = this.G.battles?.models?.[this.held.mine ? 'foe' : 'mine'], q = rig ? span(rig) : NONE, along = Math.min(1, Math.abs(dx * Math.sin(this.axis) + dz * Math.cos(this.axis)) / L), need = Math.max(o.w * 1.25, (q.x * along + q.z * Math.sqrt(1 - along * along)) * .88 /* spread wings count at their full width from behind, a long body at its full length from the side */) + a.w * Math.max(0, t) / L + .15; return gap < need ? .25 + .75 * (1 - gap / need) : 0;
  }
  /** Try both sides of the line, wider and narrower, then steeper, then nearer, and keep the clearest view. */
  _choose(s) {
    const BOTH = [1, .6, 1.4, 2.1], ONE = [1, .6, 1.4, 2.1, 3.2], FRONT = [1, .92, .84, .78] /* side by side: from beside them one hides the other */; this._gather(s); let best = -9, pick = null; const w = this.G.world, off = s.off, pitch = s.pitch;
    for (const near of [0, .3, .5]) { for (const dp of [0, .2, .42]) for (const m of s.name === 'glory' || s.front ? FRONT : this.held.mine === this.held.foe && !this.tight ? BOTH : ONE) for (const fl of [1, -1]) {
      const o = clamp(off * m, .1, s.name === 'command' ? 1.45 : Math.PI - .1); /* you choose from your own side of the field */ this.solve(this.axis + (o + (s.orbit || 0) * .8) * fl, pitch + dp, s.fov, s.min, want); this._mid(); want.lerp(mid, near); if (this.actors.foe?.h > 3 && Math.abs((w?.heightAt?.(want.x, want.z) ?? 1e9) - this.ground) < 4) want.y = Math.max(want.y, w.heightAt(want.x, want.z) + .3); /* looking up at a colossus: from the ground, not from under it */ let v = 1, at = want, hid = 0; if (w?.raycastCamera) { const L = want.distanceTo(mid), q = w.raycastCamera(mid, want) / Math.max(.1, L); v = Math.min(v, q); if (q < .98) { at = near1.copy(want).lerp(mid, 1 - Math.max(.25, q)); if (this._lost(at, s.fov)) v -= .6; } } v -= 1 - this._open(at); /* from where the lens will really be */
      if (near && this._lost(want, s.fov)) v -= .7; if (!this.sight.room(want)) v -= .5; v -= this._clutter(at, s.fov); if (this.held.mine !== this.held.foe) { for (const q of this.sight.people) if (q) { const dx = q.root.position.x - mid.x, dz = q.root.position.z - mid.z, l = Math.hypot(dx, dz); if (l > .4 && l < 6 && (dx * f.x + dz * f.z) / l / Math.max(.2, Math.hypot(f.x, f.z)) > .93) v -= .3; } /* nobody stands growing out of an omen's head */ v -= this._blocked(want); } else { hid = s.name === 'command' ? this._hide(at) : s.name === 'wide' ? 0 : Math.max(this._hide(at), this.actors.foe?.h > 3 ? 0 : this._hide(at, 'foe', 'mine')); /* while one of them strikes, neither may stand in front of the other */ v -= Math.max(this._stack(want), hid); } if (this.actors.foe?.h < 3) v -= clamp((want.distanceTo(mid) - (this.tall ? 11 + Math.max(0, (this.actors.mine?.w || 0) + this.actors.foe.w - 1.4) * 3 /* two great beasts one above the other on an upright phone are still big from further off, and that beats leaving yours out */ : (view.h < 320 ? 9 : 7.5) + ((this.actors.mine?.w || 0) + this.actors.foe.w) * .7)) * .08, 0, 3); /* never solve a tight corner by backing off into the sky */ else if (this.actors.foe) v -= clamp((want.distanceTo(mid) - 20) * .035, 0, 1.5); /* nor with a colossus: on the crown both were ants on a plate */ v -= (this.held.mine && this.held.foe ? (fl === 1 ? 0 : .3) : fl === this.flip ? 0 : .05) + (m === 1 ? 0 : .06) + dp * .3 + near * .5; if (v > best + 1e-4) { best = v; pick = [fl, o, dp, near]; this.hidden = hid; } if (v > .985) break; } if (best > .8) break; }
    if (pick) { this.flip = pick[0]; s.off = pick[1]; s.pitch += pick[2]; s.near = pick[3]; } this.clarity = best;
  }
  _gather(s) { this.n = 0; this.held.mine = this.held.foe = false; s.who(this); }
  _mid() { mid.set(0, 0, 0); for (let i = 0; i < this.n; i++) { mid.x += this.pts[i * 3]; mid.y += this.pts[i * 3 + 1]; mid.z += this.pts[i * 3 + 2]; } mid.multiplyScalar(1 / Math.max(1, this.n)); const g = this.sight.land?.(mid.x, mid.z); if (g > mid.y - .45 && g < mid.y + 1.2) mid.y = g + .45; /* a swell between the two: look over it, not from inside it */ }
  _place() {
    const s = this.shot, yaw = this.axis + (s.off + clamp((s.orbit || 0) * this.t, -.5, .5) /* half way round to the side at most, however long the words take to read */ + Math.sin(this.t * .45) * s.drift) * this.flip, pitch = s.pitch + Math.sin(this.t * .31) * s.drift * .3; this._gather(s); if (!this.n) return; /* the omen it was about has just been called back: stay, there is nothing to work out a place from */ this.solve(yaw, pitch, s.fov, s.min, want); this._mid();
    look.set(Math.sin(yaw) * Math.cos(pitch), -Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)); const dist = Math.max(.1, look.dot(mid) - look.dot(want)); const go = this.tall && this.held.mine && this.held.foe ? Math.min(.02, s.push * this.t) : s.push * this.t, near = s.near || 0; want.lerp(mid, near); /* the way _choose measured it */ want.addScaledVector(look, dist * clamp(go, 0, .62 - near)); const w = this.G.world;
    if (w?.raycastCamera) { const len = want.distanceTo(mid), got = w.raycastCamera(mid, want); if (got < len * .98) want.lerp(mid, 1 - Math.max(.25, got / len)); } const floor = w?.heightAt ? w.heightAt(want.x, want.z) : 0; if (isFinite(floor) && Math.abs(floor - this.ground) < 4) want.y = Math.max(want.y, floor + .3); else want.y = Math.max(want.y, this.ground + .25);
    m4.lookAt(want, r.copy(want).add(look), UP); qWant.setFromRotationMatrix(m4);
  }
  punch(k = .1) { this.kick = Math.max(this.kick, k); }
  update(dt) {
    if (!this.shot) return; this.t += dt; const s = this.shot; this._place(); const k = s.cut && this.t < .05 ? 1 : 1 - Math.exp(-dt * (s.cut ? 9 : s.rate)); this.pos.lerp(want, k); const g = this.sight.land?.(this.pos.x, this.pos.z); if (g > this.pos.y - .2 && g < this.ground + 4) this.pos.y = g + .2; /* gliding from one picture to the next, over a rise */ this.quat.slerp(qWant, k); this.fov += (s.fov - this.fov) * k; this.kick *= Math.exp(-dt * 5.5); this.apply();
  }
  apply() { const c = this.G.camera, fov = this.fov * (1 - this.kick); c.position.copy(this.pos); c.quaternion.copy(this.quat); if (Math.abs(c.fov - fov) > .001) { c.fov = fov; c.updateProjectionMatrix(); } c.updateMatrixWorld(); }
}
