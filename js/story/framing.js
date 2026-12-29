// Where the lens goes when people talk. A shot names whom it must hold; the lens then backs off just far enough to keep their heads and shoulders in the
// part of the picture the words leave free, and takes whichever angle nothing stands in front of. Plain numbers only: the story also runs without a renderer.
const RAD = Math.PI / 180, HERO = 1.63, SAT = 1;       // your height, standing and sitting
const SHAPE = { // x, lo, hi: the free part of the picture (-1..1). pair: degrees off the line from you to them. one: degrees off their nose.
  tall: { x: 0.88, lo: -0.04, hi: 0.86, pair: [18, 25, 33, 12, 44], pitch: 17, one: [26, 40, 12, 58], tilt: 7 },     // upright: over your shoulder, they fill the upper half
  wide: { x: 0.84, lo: -0.12, hi: 0.86, pair: [66, 78, 54, 90, 42], pitch: 8, one: [28, 42, 14, 60], tilt: 4 },      // sideways: from beside you both
};

export function createFraming(G) {
  let p1 = null, p2 = null;
  /** The nearest lens on this heading that keeps every point inside the free part of the picture. */
  function lens(pts, yaw, pitch, f, near) {
    const c = G.camera, tv = Math.tan(((c?.isPerspectiveCamera && c.fov < 60 && c.fov) || 52) * RAD / 2), th = tv * (c?.aspect || 1.6), cp = Math.cos(pitch), sp = Math.sin(pitch), s = Math.sin(yaw), q = Math.cos(yaw);
    let l = -1e9, r = 1e9, b = -1e9, t = 1e9, z0 = 1e9;
    for (const [x, y, z] of pts) { const X = z * s - x * q, Y = (x * s + z * q) * sp + y * cp, Z = (x * s + z * q) * cp - y * sp; l = Math.max(l, X - f.x * th * Z); r = Math.min(r, X + f.x * th * Z); b = Math.max(b, Y - f.hi * tv * Z); t = Math.min(t, Y - f.lo * tv * Z); z0 = Math.min(z0, Z); }
    const Z = Math.min(z0 - near, (r - l) / (2 * f.x * th), (t - b) / ((f.hi - f.lo) * tv)), X = (l + r) / 2, Y = (b + t + (f.hi + f.lo) * tv * Z) / 2;
    return { x: -q * X + s * sp * Y + s * cp * Z, y: cp * Y - sp * Z, z: s * X + q * sp * Y + q * cp * Z, fx: s * cp, fy: -sp, fz: q * cp };
  }
  /** Points of somebody the picture has to hold, seen on heading `yaw`. */
  const hold = (w, yaw, low) => { const s = Math.sin(yaw), c = Math.cos(yaw), at = (k, y) => [w.x - c * k, w.y + y, w.z + s * k], h = w.h, r = w.r; return [at(-0.17, h + 0.1), at(0.17, h + 0.1), at(-0.17, h - 0.28), at(0.17, h - 0.28), ...(low === null ? [] : [at(-r, h - 0.4), at(r, h - 0.4), at(0, h * (1 - low))])]; };
  /** Is the sight line from a point on somebody to the lens free of walls, posts and other people? */
  function open(x, y, z, L, own) {
    const dx = L.x - x, dy = L.y - y, dz = L.z - z, len = Math.hypot(dx, dy, dz), W = G.world; if (len < 0.1) return true;
    if (p1 && W?.raycastCamera && W.raycastCamera(p1.set(x, y, z), p2.set(L.x, L.y, L.z)) < len - 0.06) return false;
    if (p1 && W?.resolve) for (let t = 0.45; t < len + 0.15; t += 0.26) { const k = t / len, X = x + dx * k, Z = z + dz * k; W.resolve(p1.set(X, y + dy * k - 0.8, Z), 0.12, -1); if (Math.hypot(p1.x - X, p1.z - Z) > 0.02) return false; }   // posts, frames and whatever stands on a table: the camera itself only minds walls
    for (const o of crowd) { if (o === own || Math.hypot(o.x - x, o.z - z) < 0.25) continue; const h2 = dx * dx + dz * dz || 1, k = Math.min(1, Math.max(0, ((o.x - x) * dx + (o.z - z) * dz) / h2)); if (Math.hypot(x + dx * k - o.x, z + dz * k - o.z) < o.r * 0.85 && y + dy * k < o.y + o.h + 0.06) return false; }
    return true;
  }
  let crowd = [];
  /** Everybody standing about, as posts of their own height, and the few real posts that are not solid. */
  function gather() {
    crowd = []; const me = G.player?.human; if (G.player?.pos) crowd.push({ x: G.player.pos.x, y: G.player.pos.y, z: G.player.pos.z, h: me?.cur?.name === 'sit' ? SAT : me?.height || HERO, r: 0.3 });
    for (const n of G.props?.live?.values?.() || []) if (n.e.kind === 'npc' && n.root.visible) { const q = n.root.position; crowd.push({ x: q.x, y: q.y, z: q.z, h: n.actor.height, r: Math.max(0.28, n.actor.radius * 0.9) }); } else if (n.e.kind === 'omen' && n.root.visible) { const q = n.root.position; crowd.push({ x: q.x, y: q.y, z: q.z, h: n.actor.height * 0.8, r: n.actor.radius * 0.8, thing: true, id: n.e.id }); }
    for (const { post } of Object.values(G.world?.layout?.NPCS || {})) if (post) { const [x, z, r, h] = post; crowd.push({ x, z, r, h, y: G.world.heightAt?.(x, z) ?? 0, thing: true }); }
    return crowd;
  }
  /** How many people stand in this picture without a head: in front of the lens, feet inside the frame, hair above it. Whoever is as big as a house may be. */
  function headless(L, not) {
    const q = Math.hypot(L.fx, L.fz) || 1e-6, c = G.camera, tv = Math.tan(((c?.isPerspectiveCamera && c.fov < 60 && c.fov) || 52) * RAD / 2), th = tv * (c?.aspect || 1.6); let n = 0;
    for (const o of crowd) { if (o.thing || o.h > 2.3 || not.some((w) => Math.hypot(o.x - w.x, o.z - w.z) < 0.4)) continue; const dx = o.x - L.x, dz = o.z - L.z, far = dx * L.fx + dz * L.fz, X = Math.abs(dx * L.fz - dz * L.fx) / q, up = (y) => { const v = y - L.y, Z = far + v * L.fy; return Z > 0.15 && (v * q - far * L.fy / q) / Z; }; if (far > 0.15 && X < th * far + o.r && up(o.y + o.h + 0.05) > tv && up(o.y + o.h * 0.45) < tv) n++; }
    return n;
  }
  /** How many people does the side of this picture cut in half? */
  function halved(L, not) {
    const q = Math.hypot(L.fx, L.fz) || 1e-6, c = G.camera, th = Math.tan(((c?.isPerspectiveCamera && c.fov < 60 && c.fov) || 52) * RAD / 2) * (c?.aspect || 1.6); let n = 0;
    for (const o of crowd) { if (o.thing || not.some((w) => Math.hypot(o.x - w.x, o.z - w.z) < 0.4)) continue; const dx = o.x - L.x, dz = o.z - L.z, Z = (dx * L.fx + dz * L.fz) / q, X = Math.abs(dx * L.fz - dz * L.fx) / q; if (Z > 0.2 && Z < 7 && Math.abs(X - th * Z) < o.r) n++; }
    return n;
  }
  const near = (p, h, not) => { let best = null, d = 0.9; for (const o of crowd) { const q = Math.hypot(o.x - p.x, o.z - p.z); if (o !== not && !o.thing && q < d && Math.abs(o.y - p.y) < 1.5) { d = q; best = o; } } return best || { x: p.x, y: p.y, z: p.z, h, r: 0.3 }; };
  /**
   * a: you. b: whom you talk to. more: others who speak in this scene. All are points; whoever stands there is looked up.
   * Returns { from, look } for G.cutscene (exact: `from` is the lens itself), or null where there is nobody to look at.
   */
  function frame(a, b, more = []) {
    if (!a || !b) return null; if (G.THREE && !p1) { p1 = new G.THREE.Vector3(); p2 = new G.THREE.Vector3(); }
    gather(); const A = near(a, HERO), B = near(b, 1.65, A), tall = (G.camera?.aspect || 1.6) < 1, f = SHAPE[tall ? 'tall' : 'wide'], others = more.filter(Boolean).map((p) => near(p, 1.2, A)), dx = B.x - A.x, dz = B.z - A.z, gap = Math.hypot(dx, dz), alone = gap > (tall ? 3.2 : 3.8) || gap < 0.2, line = gap < 0.2 ? 0 : Math.atan2(dx, dz);
    let best = null, top = -9;
    search: for (const [i, deg] of (alone ? f.one : f.pair).entries()) for (const lift of [0, 9]) for (const side of [1, -1]) {
      const yaw = line + deg * RAD * side, pitch = ((alone ? f.tilt : f.pitch) + lift) * RAD, pts = hold(B, yaw, alone ? 0.5 : 0.3); if (!alone) pts.push(...hold(A, yaw, tall ? null : 0.3)); for (const o of others) pts.push(...hold(o, yaw, 0.3));
      const L = lens(pts, yaw, pitch, f, alone ? 1.25 : 0.8); let v = 0, all = 0; const see = (o, w) => { all += 3 * w; const s = Math.sin(yaw), c = Math.cos(yaw); for (const [k, y] of [[0, o.h - 0.12], [-o.r * 0.8, o.h - 0.42], [o.r * 0.8, o.h - 0.42]]) if (open(o.x - c * k, o.y + y, o.z + s * k, L, o)) v += w; };
      see(B, 1); if (!alone) see(A, 0.5); for (const o of others) see(o, 0.7); v /= all;
      const g = G.world?.heightAt?.(L.x, L.z); if (g !== undefined && L.y < g + 0.7) v -= 0.4;                                              // half buried in a bank
      v -= headless(L, alone ? [B, ...others] : [A, B, ...others]) * 0.45 + halved(L, alone ? [B, ...others] : [A, B, ...others]) * 0.16;
      if (crowd.some((o) => !o.thing && Math.hypot(o.x - L.x, o.z - L.z) < o.r + 0.3 && L.y > o.y && L.y < o.y + o.h + 0.2)) v -= 0.6;      // inside somebody who only stands about
      if (p1 && G.world?.resolve) for (const t of [0, 0.45, 0.9]) { const X = L.x + L.fx * t, Z = L.z + L.fz * t; G.world.resolve(p1.set(X, L.y - 1.3, Z), 0.35, -1); if (Math.hypot(p1.x - X, p1.z - Z) > 0.02) { v -= 0.3; break; } }      // over a table, with its candles in the lens
      v -= i * 0.05 + lift * 0.006 + (side < 0 ? 0.01 : 0); if (v > top) { top = v; best = L; } if (v > 0.985) break search;
    }
    const d = alone ? 2.2 : Math.max(1.6, Math.hypot(best.x - (A.x + B.x) / 2, best.z - (A.z + B.z) / 2));
    return { from: { x: best.x, y: best.y, z: best.z }, look: { x: best.x + best.fx * d, y: best.y + best.fy * d, z: best.z + best.fz * d }, clear: top };
  }
  /**
   * Several at once, seen from about where `from` is. who: [{ x, y, z, h, r, low }], low: how much of them from the top down has to be in the picture (0..1).
   * The lens goes as far back as it must, and round to either side if somebody or something is in the way. free: nobody else may stand large in the picture, even beside those it is about.
   */
  frame.group = (who, from, { pitch, near: close = 1, turn = [0, 14, -14, 28, -28, 45, -45, 62, -62], free = false } = {}) => {
    if (G.THREE && !p1) { p1 = new G.THREE.Vector3(); p2 = new G.THREE.Vector3(); } gather(); const tall = (G.camera?.aspect || 1.6) < 1, f = SHAPE[tall ? 'tall' : 'wide'], n = who.length, cx = who.reduce((a, q) => a + q.x, 0) / n, cz = who.reduce((a, q) => a + q.z, 0) / n, line = Math.atan2(cx - from.x, cz - from.z), least = Math.min(...who.map((q) => q.y)) + Math.min(1.3, 0.75 * Math.max(...who.map((q) => q.h))); let best = null, top = -99;
    for (const [i, deg] of turn.entries()) {
      const yaw = line + deg * RAD, s = Math.sin(yaw), c = Math.cos(yaw), pts = []; for (const { x, y, z, h, r = 0.3, low = 0.5, over = 0 } of who) pts.push([x, y + h + 0.1 + over, z], [x - c * r, y + h * 0.75, z + s * r], [x + c * r, y + h * 0.75, z - s * r], [x, y + h * (1 - low), z]);
      let L = lens(pts, yaw, (pitch ?? f.tilt) * RAD, f, close); if (pitch === undefined && L.y < least - 0.4) for (let p = f.tilt + 3; L.y < least && p < 24; p += 3) L = lens(pts, yaw, p * RAD, f, close);      // to have somebody's feet above the words the lens would lie on the ground: it looks down on them instead
      let v = 0; for (const q of who) { const own = crowd.find((o) => Math.hypot(o.x - q.x, o.z - q.z) < 0.4) || null; for (const [k, w] of [[1, 0.6], [0.62, 0.4]]) if (open(q.x, q.y + (q.h - 0.12) * k, q.z, L, own)) v += w / n; } for (const o of crowd) if (!who.some((q) => Math.hypot(o.x - q.x, o.z - q.z) < 0.4) && Math.hypot(o.x - L.x, o.z - L.z) < o.r + 0.75 && L.y < o.y + o.h + 0.4) v -= 0.5; else if (!o.thing) for (const q of who) { const dx = q.x - L.x, dz = q.z - L.z, l2 = dx * dx + dz * dz, k = ((o.x - L.x) * dx + (o.z - L.z) * dz) / l2; if (o !== crowd.find((c) => Math.hypot(c.x - q.x, c.z - q.z) < 0.4) && !who.some((c) => Math.hypot(o.x - c.x, o.z - c.z) < 0.4) && k > 0.05 && k < 0.9 && Math.hypot(L.x + dx * k - o.x, L.z + dz * k - o.z) < o.r + (q.r || 0.3) * k * 0.9) v -= 0.3; }      // nobody's shoulder right in front of the lens
      if (free) { const D = Math.hypot(cx - L.x, cz - L.z), q = Math.hypot(L.fx, L.fz) || 1, th = Math.tan(((G.camera?.fov < 60 && G.camera.fov) || 52) * RAD / 2) * (G.camera?.aspect || 1.6); for (const o of crowd) { if (o.thing || who.some((w) => Math.hypot(o.x - w.x, o.z - w.z) < 0.4)) continue; const dx = o.x - L.x, dz = o.z - L.z, Z = (dx * L.fx + dz * L.fz) / q, X = Math.abs(dx * L.fz - dz * L.fx) / q; if (Z > 0.1 && Z < D * 0.8 && X < Z * th + o.r) v -= 1 - Z / D; } }
      L.cut = headless(L, who); v -= L.cut * 0.45 + halved(L, who) * 0.16; const g = G.world?.heightAt?.(L.x, L.z); if (g !== undefined && L.y < g + 0.6) v -= 0.6; v -= i * 0.03; if (v > top) { top = v; best = L; } if (v > 0.99) break;
    }
    const d = Math.min(4, Math.max(1.6, Math.hypot(best.x - cx, best.z - cz) * 0.5)); return { from: { x: best.x, y: best.y, z: best.z }, look: { x: best.x + best.fx * d, y: best.y + best.fy * d, z: best.z + best.fz * d }, clear: top, cut: best.cut };
  };
  return frame;
}
