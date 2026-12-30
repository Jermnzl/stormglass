// Iron boots and the yellow way: strips of iron that you can run on wherever they go, up a wall, along a ceiling, round a loop. Built like the vines (js/core/vines.js): a toy, and nothing on it can hurt you.
//   step on to one, jump against one on a wall, or jump up to one overhead, and your boots click on. The stick runs you along it and from side to side, and nobody falls off its sides where it is steep; jump is a hop, and the boots pull you back
//   jump again in the air, or the button of the hook, and the boots let go: you fall towards the ground that everybody else has. Run over a gap and you fall as well, so hop it
// The land lists them: world.strips [{ id, pts: [[x, y, z, ux, uy, uz], ...], w, gaps: [[from, to], ...], view: [[at, yaw, pitch, far, over], ...] }]. pts: the middle of the strip, and which way is up on it; w: half its width; gaps: in metres along it; view: where the lens stands from there on, in degrees, how many times as far off as usual, and how high over the iron it looks. Two strips whose ends meet are one way.
//   may also have  need: '<flag>' not before that flag   live: 'a' | 'b' only while world.live is that; it lets go of you when that changes ('dead')   drift: (d) => metres a second, a belt that carries you along (js/core/halls.js)   drop: true its gaps count where it lies flat as well   turn: { x, z, a } the whole strip goes round that middle, by the angle a (js/core/spine.js)
// player.js owns the body; this file only knows about iron. For the picture and the sound, live in G.player.boots: on (id | null), up, dir (where you run), speed, high (over the strip), way (1 | -1: which way along it is onwards), list [{ c, len, at(d) }].
import * as THREE from 'three';
/** Every number that decides how it feels. Metres, seconds. */
export const FEEL = {
  run: 6.4, sprint: 8, start: 24, stop: 30, side: 0.8, middle: 0.03,      // along it, how much of that you have across it, and how much the middle pulls while you run straight on
  hop: 6.3, pull: 19,                                       // off the iron, and back to it
  reach: 0.5, wall: 0.8, over: 0.75,                        // how near your feet, your belt or your head have to come to one on the ground, on a wall, overhead
  turn: 9,                                                  // how soon your body has turned to where you run
  throw: 3.2,                                               // away from it, when the boots let go
};
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), STEP = 0.2, HIP = 0.9, HEAD = 1.6;

export function createBoots(G, pos, vel) {
  let W = null, list = [], on = null, slowed = 0, angle = 0, d = 0, q = 0, h = 0, vh = 0, v = 0, w = 0, cool = 0; const P = new THREE.Vector3(), T = new THREE.Vector3(), U = new THREE.Vector3(0, 1, 0), S = new THREE.Vector3(), a = new THREE.Vector3(), f = new THREE.Vector3(), r = new THREE.Vector3(), off = new THREE.Vector3();
  /** Not there just now, as far as your boots are concerned. */
  const dead = (c) => !!((c.need && !G.state.flags[c.need]) || (c.live && c.live !== (G.world.live || 'a')));
  const YY = new THREE.Vector3(0, 1, 0), spun = (v, c, k = 1) => { v.x -= c.turn.x; v.z -= c.turn.z; v.applyAxisAngle(YY, c.turn.a * k); v.x += c.turn.x; v.z += c.turn.z; return v; }, me = new THREE.Vector3();
  /** The strips as rows of little frames: where, forwards, up. */
  function attach() {
    W = G.world; on = null; list = (W?.strips || []).map((c) => { const n0 = c.pts.length - 1, cv = new THREE.CatmullRomCurve3(c.pts.map((p) => new THREE.Vector3(p[0], p[1], p[2])), false, 'centripetal'); cv.arcLengthDivisions = 400; const len = cv.getLength(), n = Math.ceil(len / STEP), row = []; for (let i = 0; i <= n; i++) { const u = i / n, k = cv.getUtoTmapping(u) * n0, j = Math.min(n0 - 1, Math.floor(k)), e = k - j, A = c.pts[j], B = c.pts[j + 1], t = cv.getTangentAt(u), up = new THREE.Vector3(A[3] + (B[3] - A[3]) * e, A[4] + (B[4] - A[4]) * e, A[5] + (B[5] - A[5]) * e); up.addScaledVector(t, -up.dot(t)).normalize(); row.push({ p: cv.getPointAt(u), t, u: up }); }
      return { c, len, n, row, w: c.w ?? 1, gaps: c.gaps || [], at(d, p, t, u) { const x = clamp(d / len, 0, 1) * n, i = Math.min(n - 1, x | 0), e = x - i, A = row[i], B = row[i + 1]; p.lerpVectors(A.p, B.p, e); t.lerpVectors(A.t, B.t, e).normalize(); u.lerpVectors(A.u, B.u, e); u.addScaledVector(t, -u.dot(t)).normalize(); if (c.turn) { spun(p, c); t.applyAxisAngle(YY, c.turn.a); u.applyAxisAngle(YY, c.turn.a); } } }; }); b.list = list;
  }
  /** What the stick means. On flat iron with the lens behind you it is what the lens sees, as anywhere else. Where the lens looks on from the side there are three ways to say onwards, and all of them hold: up; where the picture goes; and whatever it was a moment ago, for as long as you keep your thumb still. hold = { s: which way along the strip, th: where on the stick that is }, b.way: which way is onwards. Answers how far to the right of straight on you push. */
  let hold = null; const lens = { yaw: 0, pitch: 0, far: 1, over: 1.2 }, wrap = (x) => Math.atan2(Math.sin(x), Math.cos(x));
  /** Flat iron, and the lens behind you or before you. Leaves in f where the lens looks. */
  const plain = () => (G.camera.getWorldDirection(f), U.y > 0.8 && Math.abs(f.dot(T)) > 0.8);
  function steer(mx, my) {
    const th = Math.atan2(mx, my); let k = 9;
    if (plain()) { b.way = f.dot(T) > 0 ? 1 : -1; k = hold ? wrap(th - hold.th) : 9; if (Math.abs(k) > 0.9) { f.addScaledVector(U, -f.dot(U)).normalize(); r.crossVectors(f, U); a.copy(f).multiplyScalar(my).addScaledVector(r, mx); const s = a.dot(T) >= 0 ? 1 : -1; k = Math.atan2(a.dot(S) * s, a.dot(T) * s); hold = { s, th: th - k }; } }
    else {
      const g = G.camera.matrixWorld.elements, tx = T.x * g[0] + T.y * g[1] + T.z * g[2], ty = T.x * g[4] + T.y * g[5] + T.z * g[6], seen = Math.hypot(tx, ty) > 0.6 ? Math.atan2(tx, ty) : null; let least = 9, way = 1;
      for (const s of [1, -1]) { const i = wrap(th - (s === b.way ? 0 : Math.PI)), j = seen === null ? i : wrap(th - (s > 0 ? seen : seen + Math.PI)), was = hold?.s === s ? wrap(th - hold.th) : 9; let e = i * j < 0 && Math.abs(i - j) < 2.2 ? 0 : Math.abs(i) < Math.abs(j) ? i : j, n = Math.abs(e); if (Math.abs(was) - 0.3 < n) { e = was; n = Math.abs(was) - 0.3; } if (n < least) { least = n; k = e; way = s; } }      // anywhere between up and where the picture goes is straight on
      hold = { s: way, th: th - k };
    }
    return Math.abs(k) < 0.6 ? k * 0.25 : k;      // nearly straight on is straight on
  }
  /** Is there something to step down on, on this side of a flat strip? */
  const floor = (s) => { a.copy(P).addScaledVector(S, s * (on.w + 0.5)); a.y += 0.4; return G.world.resolve(a, 0.05, -1).ground > P.y - 1; };
  const hole = (L, d) => L.gaps.some(([x, y]) => d > x && d < y);
  const here = () => { on.at(d, P, T, U); S.crossVectors(T, U); };
  /** The one within reach of a body here, if there is one: [strip, along, across]. lean: which way it pushes. */
  function seek(grounded, lean, at = pos) {
    let best = null, near = 9; for (const L of list) { if (dead(L.c)) continue; const pos = L.c.turn ? spun(me.copy(at), L.c, -1) : at; let i = -1, m = 2.4 * 2.4; for (let k = 0; k <= L.n; k++) { const p = L.row[k].p, x = p.x - pos.x, y = p.y - pos.y - HIP, z = p.z - pos.z, e = x * x + y * y + z * z; if (e < m) { m = e; i = k; } } if (i < 0) continue;
      const o = L.row[i], flat = o.u.y > 0.7, up = o.u.y < -0.6; a.copy(pos); a.y += flat ? 0 : up ? HEAD : HIP; a.sub(o.p); const over = a.dot(o.u), along = a.dot(o.t), across = a.dot(r.crossVectors(o.t, o.u)), D = i / L.n * L.len + along; if (Math.abs(along) > STEP * 2 || Math.abs(across) > L.w + (flat ? 0 : 0.15) || D < 0 || D > L.len || hole(L, D)) continue;
      if (flat ? Math.abs(over) > FEEL.reach || (!grounded && vel.y > 0.5) : up ? over < -0.4 || over > FEEL.over || vel.y < -4 : over < -0.4 || over > FEEL.wall || lean.dot(o.u) > -0.35) continue;
      if (Math.abs(over) < near) { near = Math.abs(over); best = [L, D, clamp(across, -L.w + 0.3, L.w - 0.3)]; } } return best;
  }
  const b = {
    get on() { return on?.c.id ?? null; }, get any() { return list.length > 0; }, up: U, tan: T, dir: new THREE.Vector3(0, 0, 1), way: 1, get speed() { return Math.hypot(v, w); }, get high() { return h; }, get along() { return d; }, get side() { return w; }, /** How far to the right of its middle. */ get across() { return q; }, off, list, /** Somebody has given them to you. */ get owned() { return !!(G.state.flags.boots || G.state.flags.mbasket || G.state.flags.mcertain); },
    /** Called every frame while you are off them. */
    feel(dt, { grounded, hx, hz }) { if (G.world !== W) attach(); if ((cool -= dt) > 0 || !list.length || !b.owned) return null; return seek(grounded, f.set(hx, 0, hz)); },
    attach, /** How far, and by what angle, a strip that goes round has taken you in this step. */ moved: new THREE.Vector3(), turned: 0,
    take([L, D, Q], look) { on = L; angle = L.c.turn?.a || 0; d = D; q = Q; vh = h = 0; hold = null; here(); v = vel.dot(T); w = vel.dot(S); off.copy(pos).sub(P).addScaledVector(S, -q); b.way = Math.abs(look.dot(T)) > 0.3 ? Math.sign(look.dot(T)) : v < -0.5 ? -1 : 1; b.dir.copy(vel).addScaledVector(U, -vel.dot(U)); if (b.dir.lengthSq() < 0.5) b.dir.copy(T).multiplyScalar(b.way); b.dir.normalize(); },
    /** One frame on the iron. mx, my: the stick, as the lens sees it. 'on', or why it is over: 'end' | 'side' | 'gap'. */
    step(dt, mx, my, fast) {
      if (dead(on.c)) return 'dead'; slowed -= dt; b.turned = 0; if (on.c.turn) { const da = on.c.turn.a - angle; angle = on.c.turn.a; b.turned = Math.atan2(Math.sin(da), Math.cos(da)); me.copy(pos); me.x -= on.c.turn.x; me.z -= on.c.turn.z; me.applyAxisAngle(YY, b.turned); me.x += on.c.turn.x; me.z += on.c.turn.z; b.moved.subVectors(me, pos); pos.copy(me); b.dir.applyAxisAngle(YY, b.turned); off.applyAxisAngle(YY, b.turned); }
      const m = Math.min(1, Math.max(0, (Math.hypot(mx, my) - 0.12) / 0.7)), e = m * m * (3 - 2 * m), top = m ? (1.4 + ((fast ? FEEL.sprint : FEEL.run) - 1.4) * e) * (slowed > 0 ? 0.45 : 1) : 0; let ta = 0, tb = 0; if (m) { const k = steer(mx, my); ta = Math.cos(k) * hold.s; tb = Math.sin(k) * hold.s; const g = G.camera.matrixWorld.elements, c = S.x * g[0] + S.y * g[1] + S.z * g[2]; if (Math.abs(c) > 0.35) tb = Math.sin(k) * Math.sign(c) * (Math.cos(hold.th) < 0 ? -1 : 1); }      // to the right is to the right of the picture, upside down as well else hold = null;
      const dv = ta * top - v, dw = tb * top * FEEL.side - (Math.abs(tb) < 0.2 ? q * v * v * FEEL.middle : 0) - w, l = Math.hypot(dv, dw), acc = (h > 0 ? 0.35 : 1) * (m ? FEEL.start : FEEL.stop) * dt, s = l > 1e-5 ? Math.min(1, acc / l) : 0; v += dv * s; w += dw * s;
      d += (v + (on.c.drift?.(d) || 0)) * dt; q += w * dt; const rim = on.w - 0.28, steep = !plain() || (Math.abs(q) > rim && !floor(Math.sign(q))); if (steep || h > 0) { if (Math.abs(q) > rim) { q = clamp(q, -rim, rim); w = 0; } } else if (Math.abs(q) > on.w + 0.1) return 'side';
      if (h > 0 || vh > 0) { vh -= FEEL.pull * dt; h += vh * dt; if (h <= 0) { b.landed = -vh; h = vh = 0; } }
      if (d < 0 || d > on.len) { const past = d < 0 ? -d : d - on.len, end = d < 0 ? 0 : on.len; d = end; here(); const L = join(); if (!L) return 'end'; const back = L[1] > 0; if (T.dot(L[0].row[back ? L[0].n : 0].t) * (end ? 1 : -1) * (back ? -1 : 1) < 0) return 'end'; const same = back === !!end ? -1 : 1; on = L[0]; d = back ? on.len - past : past; v *= same; w *= same; q *= same; b.way *= same; if (hold) hold.s *= same; }
      here(); if (h <= 0 && hole(on, d) && (U.y < 0.8 || on.c.drop)) return 'gap';
      off.multiplyScalar(Math.exp(-14 * dt)); if (off.lengthSq() < 1e-5) off.set(0, 0, 0); a.copy(pos); pos.copy(P).addScaledVector(S, q).addScaledVector(U, h).add(off); vel.copy(T).multiplyScalar(v).addScaledVector(S, w).addScaledVector(U, vh);
      if (b.speed > 0.4) { f.copy(T).multiplyScalar(v).addScaledVector(S, w).normalize(); b.dir.lerp(f, 1 - Math.exp(-FEEL.turn * dt)); } b.dir.addScaledVector(U, -b.dir.dot(U)); if (b.dir.lengthSq() < 1e-3) b.dir.copy(T).multiplyScalar(b.way); b.dir.normalize(); return 'on';
    },
    /** Where the lens stands for this stretch, and how high over the iron it looks: { yaw, pitch, far, over }, as the land wrote it down (view), or null. It never tips over: the horizon stays where it is, and it is you who is upside down. */
    get lens() { const V = on?.c.view; if (!V) return null; let i = 0; while (i < V.length - 2 && d > V[i + 1][0]) i++; const A = V[i], B = V[i + 1], k = clamp((d - A[0]) / (B[0] - A[0])), e = k * k * (3 - 2 * k), R = Math.PI / 180; lens.yaw = (A[1] + (B[1] - A[1]) * e) * R + (on.c.turn?.a || 0); lens.pitch = (A[2] + (B[2] - A[2]) * e) * R; lens.far = A[3] + (B[3] - A[3]) * e; const p = A[4] ?? 1.2; lens.over = p + ((B[4] ?? 1.2) - p) * e; return lens; },
    /** Off the iron for a moment; the boots pull you back. */
    hop() { if (h > 0 || vh > 0) return false; vh = FEEL.hop; h = 1e-3; return true; },
    /** They let go. thrown: with a push away from the iron. Your body keeps its middle where it was, so the feet that `pos` stands for go somewhere else. */
    leave(thrown) { const flat = U.y > 0.8; if (!flat) { a.copy(U).multiplyScalar(HIP); a.y -= HIP; pos.add(a); } vel.copy(T).multiplyScalar(v + (on.c.drift?.(d) || 0)).addScaledVector(S, w); if (thrown && !flat) { vel.multiplyScalar(0.7).addScaledVector(U, FEEL.throw); vel.y = Math.max(vel.y, U.y < -0.5 ? -2 : 1.5); } on = null; off.set(0, 0, 0); cool = flat ? 0.12 : 0.55; },
    /** Something has hit you: slower for a moment, and that is all. */ slow(k = 0.4, secs = 0.8) { v *= k; w *= k; slowed = secs; }, /** So many metres further along, whatever you do. */ shift(x) { d = clamp(d + x, 0, on ? on.len : 0); }, /** Is it there just now? */ dead,
    forget() { on = null; off.set(0, 0, 0); cool = 0.2; }, landed: 0,
  };
  /** The end of another strip that carries on from the end of this one: [strip, how far along it that end is]. */
  function join() { for (const L of list) if (L !== on && !dead(L.c) && !L.c.turn) for (const i of [0, L.n]) { const o = L.row[i]; if (o.p.distanceToSquared(P) < 0.7 && o.u.dot(U) > 0.6) return [L, i ? L.len : 0]; } return null; }
  return b;
}
