// Models for the things you can walk up to: shards, chests, legend stones, bells, the wreck's locker. Built once, shared geometry.
import * as THREE from 'three';
import { toon, addOutline, mergeColored, glow, xf, veil } from './toon.js';
import { floorAt } from './ground.js';
import { hasHuman, loadHumans } from '../humans/index.js';
import { makeOmen as giant } from '../creatures/index.js';
import { way, sidestep } from './ways.js';
import { createFolk } from './folk.js';
import { createDoors } from './doors.js';

const cache = {};
const geo = (k, make) => (cache[k] ||= make());
const vc = (opts) => toon(0xffffff, { vertexColors: true, ...opts });
const solid = (k, parts, ink = 2) => addOutline(new THREE.Mesh(geo(k, () => mergeColored(parts())), cache[k + 'm'] ||= vc()), ink);

function rune(i) { // five hand-drawn carvings, one per legend stone; stroke lists on a 0..1 square
  const S = [[[.2, .8, .5, .2, .8, .8], [.35, .6, .65, .6]], [[.2, .3, .5, .5, .8, .3], [.5, .5, .5, .9], [.3, .75, .7, .75]], [[.5, .1, .5, .9], [.2, .35, .8, .65], [.8, .35, .2, .65]],
    [[.25, .2, .25, .8, .75, .8], [.25, .5, .75, .2]], [[.2, .5, .5, .2, .8, .5, .5, .8, .2, .5], [.5, .4, .5, .6]]][i];
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  x.strokeStyle = '#fff'; x.lineWidth = 9; x.lineCap = x.lineJoin = 'round';
  for (const s of S) { x.beginPath(); for (let j = 0; j < s.length; j += 2) x[j ? 'lineTo' : 'moveTo'](s[j] * 128, s[j + 1] * 128); x.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

/** The ring that spreads on the ground under something small you can pick up. */
function halo(g) {
  const h = new THREE.Mesh(geo('halo', () => new THREE.RingGeometry(0.34, 0.39, 24)), cache.haloM ||= glow(0xdff3ee, { transparent: true, opacity: 0.7, side: THREE.DoubleSide, depthWrite: false }));
  h.rotation.x = -Math.PI / 2; h.position.y = 0.06; g.add(h); return (t) => h.scale.setScalar(1 + (t % 1.4) * 0.5);
}

const make = {
  shard() {
    const g = new THREE.Group(), m = new THREE.Mesh(geo('shard', () => { const a = new THREE.OctahedronGeometry(0.26, 0); a.scale(0.62, 1.55, 0.45); return a; }), cache.shardM ||= toon(0x7ff0dc, { emissive: 0x2aa79a, emissiveIntensity: 0.7, flat: true }));
    addOutline(m, 1.8); g.add(m);
    const pulse = halo(g); return { root: g, update(t) { m.position.y = 0.85 + Math.sin(t * 2.2) * 0.12; m.rotation.y = t * 1.6; pulse(t); } };
  },
  chest() {
    const g = new THREE.Group();
    g.add(solid('chestB', () => [{ geo: new THREE.BoxGeometry(0.95, 0.46, 0.6), color: 0x7a5236, matrix: xf(0, 0.23, 0) }, { geo: new THREE.BoxGeometry(0.1, 0.45, 0.64), color: 0xd8a03c, matrix: xf(-0.3, 0.225, 0) }, { geo: new THREE.BoxGeometry(0.1, 0.45, 0.64), color: 0xd8a03c, matrix: xf(0.3, 0.225, 0) }, /* the dark inside, seen once the lid is up */ { geo: new THREE.BoxGeometry(0.83, 0.02, 0.48), color: 0x2b1d18, matrix: xf(0, 0.46, 0) }]));
    const lid = new THREE.Group(); lid.position.set(0, 0.46, -0.3); g.add(lid);
    lid.add(solid('chestL', () => [{ geo: new THREE.CylinderGeometry(0.3, 0.3, 0.95, 12, 1, false, 0, Math.PI), color: 0x8c6242, matrix: xf(0, 0, 0.3, 0, 0, Math.PI / 2) }, { geo: new THREE.BoxGeometry(0.98, 0.06, 0.63), color: 0x5e3d28, matrix: xf(0, 0.012, 0.3) /* a lip all round: flush with the box below, the two flickered */ }, { geo: new THREE.BoxGeometry(0.16, 0.2, 0.08), color: 0x24384a, matrix: xf(0, 0.02, 0.6) }]));
    let open = 0; return { root: g, update(t, dt, e) { open += ((e.done() ? 1 : 0) - open) * Math.min(1, dt * 5); lid.rotation.x = -open * 1.9; } };
  },
  cloak() { const c = make.chest(); c.root.scale.setScalar(1.35); return c; },
  stone(e) {
    const g = new THREE.Group();
    g.add(solid('stone', () => { const s = new THREE.DodecahedronGeometry(0.62, 1), p = s.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setXYZ(i, p.getX(i) * (0.95 - y * 0.35), y * 1.75 + 0.85, p.getZ(i) * 0.42); } s.computeVertexNormals(); return [{ geo: s, color: 0x8d8f86 }, { geo: new THREE.DodecahedronGeometry(0.4), color: 0x5f7d3a, matrix: xf(0.2, 0.02, 0.1, 0, 0, 0, 1.4, 0.35, 1) }]; }, 2.4));
    const mat = glow(0x7ff0dc, { map: rune(e.index), transparent: true, depthWrite: false }), face = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.62), mat);
    face.position.set(0, 1.05, 0.31); g.add(face);
    return { root: g, update(t, dt) { const want = e.blank?.() ? 0 : e.done() ? 0.95 : 0.45 + 0.25 * Math.sin(t * 2); mat.opacity += (want - mat.opacity) * Math.min(1, dt * 2); } };
  },
  /** Gran's hand-bell, lost on the cave floor: on its side, resting on its lip and the end of its handle. */
  handbell() {
    const g = new THREE.Group(), v = (a) => a.map(([x, y]) => new THREE.Vector2(x, y)), m = solid('handbell', () => [{ geo: new THREE.LatheGeometry(v([[0.37, -0.72], [0.44, -0.74], [0.42, -0.67], [0.28, -0.45], [0.24, -0.16], [0.16, -0.02], [0, 0]]), 16), color: 0xd09a3c }, { geo: new THREE.LatheGeometry(v([[0, -0.08], [0.17, -0.14], [0.24, -0.45], [0.39, -0.73]]), 16), color: 0x5a3d1c },
      { geo: new THREE.SphereGeometry(0.09, 8, 6), color: 0x24384a, matrix: xf(0.13, -0.6, 0) }, { geo: new THREE.CylinderGeometry(0.085, 0.06, 0.42, 8), color: 0x7a4a30, matrix: xf(0, 0.2, 0) }, { geo: new THREE.SphereGeometry(0.1, 8, 6), color: 0x7a4a30, matrix: xf(0, 0.42, 0) }]);
    m.scale.setScalar(0.42); m.rotation.z = 1.85; m.position.set(0.06, 0.092, 0); const lie = new THREE.Group(), pulse = halo(lie); lie.rotation.y = -0.9; lie.position.y = 0.12; /* the sand at the cave mouth is drawn that much above the floor you walk on */ lie.add(m); g.add(lie);
    return { root: g, update(t) { m.rotation.y = Math.sin(t * 2.6) * 0.16; pulse(t); } };
  },
  bell(e) {
    if (e.id === 'granBell') return make.handbell();
    const g = new THREE.Group(), hang = new THREE.Group(); hang.position.y = 1.25; g.add(hang);
    hang.add(solid('bell', () => [{ geo: new THREE.LatheGeometry([[0, 0], [0.16, -0.02], [0.24, -0.16], [0.28, -0.45], [0.42, -0.68], [0.44, -0.74], [0.36, -0.72]].reverse().map(([x, y]) => new THREE.Vector2(x, y)), 20), color: 0xb98a3a }, { geo: new THREE.SphereGeometry(0.1, 10, 8), color: 0x24384a, matrix: xf(0, -0.72, 0) }, { geo: new THREE.TorusGeometry(0.08, 0.03, 6, 12), color: 0x24384a, matrix: xf(0, 0.06, 0) }]));
    g.add(solid('bellF', () => [{ geo: new THREE.BoxGeometry(0.12, 1.5, 0.12), color: 0x6a4a33, matrix: xf(-0.62, 0.75, 0) }, { geo: new THREE.BoxGeometry(0.12, 1.5, 0.12), color: 0x6a4a33, matrix: xf(0.62, 0.75, 0) }, { geo: new THREE.BoxGeometry(1.5, 0.13, 0.16), color: 0x7a5236, matrix: xf(0, 1.42, 0) }]));
    return { root: g, update(t) { hang.rotation.z = Math.sin(t * 1.3) * 0.07; } };
  },
  locker(e) {
    const g = new THREE.Group(), box = solid('locker', () => [{ geo: new THREE.BoxGeometry(1.5, 0.7, 0.8), color: 0x3f5f6b, matrix: xf(0, 0.35, 0) }, { geo: new THREE.BoxGeometry(1.56, 0.12, 0.86), color: 0x2c4550, matrix: xf(0, 0.72, 0) }, { geo: new THREE.TorusGeometry(0.13, 0.035, 6, 14), color: 0xd8a03c, matrix: xf(0, 0.42, 0.42) }, { geo: new THREE.CylinderGeometry(0.17, 0.17, 0.06, 14), color: 0x7ff0dc, matrix: xf(0.45, 0.42, 0.4, Math.PI / 2) }]);
    g.add(box); return { root: g, update(t) { const k = e.done() ? 0 : Math.max(0, Math.sin(t * 1.7)) ** 12; box.rotation.z = Math.sin(t * 60) * 0.03 * k; box.position.y = k * 0.05; } };
  },
};

const MARK = { story: 0xc8402f, ask: 0x7ff0dc, errand: 0xd8a03c };
/** A little bell that hangs in the air over whoever matters next, and swings: red, the story; sea green, a question; gold, a favour. Close to the lens it thins away instead of filling the picture. */
const BELL = [[0.001, 0.36], [0.07, 0.355], [0.115, 0.32], [0.135, 0.25], [0.15, 0.15], [0.18, 0.06], [0.235, 0], [0.245, -0.035]], LATHE = (a, n = 22) => new THREE.LatheGeometry([...a].reverse().map(([x, y]) => new THREE.Vector2(x, y)), n);
function pennant() {
  const g = new THREE.Group(), hang = new THREE.Group(), mat = veil(toon(0xffffff, { emissive: 0xffffff, emissiveIntensity: 0.22 }), 0), gold = veil(toon(0xe2b04a, { emissive: 0xe2b04a, emissiveIntensity: 0.25 }), 0); gold.userData.gone = mat.userData.gone; hang.position.y = 0.3; g.add(hang);
  const m = new THREE.Mesh(geo('penBell', () => LATHE(BELL.map(([x, y]) => [x, y - 0.4]))), mat), rim = new THREE.Mesh(geo('penRim', () => mergeColored([{ geo: new THREE.TorusGeometry(0.236, 0.026, 8, 24), color: 0xffffff, matrix: xf(0, -0.425, 0, Math.PI / 2) }, { geo: new THREE.TorusGeometry(0.158, 0.014, 6, 22), color: 0xffffff, matrix: xf(0, -0.27, 0, Math.PI / 2) }, { geo: new THREE.TorusGeometry(0.05, 0.019, 7, 16), color: 0xffffff, matrix: xf(0, 0.0, 0) }])), gold), drop = new THREE.Group(), clap = new THREE.Mesh(geo('penClap', () => new THREE.SphereGeometry(0.066, 12, 9)), gold);
  addOutline(m, 1.7); addOutline(clap, 1.4); clap.position.y = -0.46; drop.add(clap); hang.add(m, rim, drop); return { g, hang, drop, mat };
}
/** At this distance from the lens: never bigger on the screen than a hand, never too small to be found. */
function ring(q, t, colour, far, at) {
  const k = Math.min(1, Math.max(0, (far - 2.6) / 1.5)); q.g.visible = k > 0.02; if (!q.g.visible) return; q.mat.userData.gone.value = 1 - k; q.hang.traverse((o) => { if (o.userData.isOutline) o.visible = k > 0.85; }); if (q.colour !== colour) { q.colour = colour; q.mat.color.setHex(colour); q.mat.emissive.setHex(colour); }
  const s = Math.sin(t * 3.1 + at); q.hang.rotation.z = s * 0.26; q.drop.rotation.z = -Math.sin(t * 3.1 + at - 0.9) * 0.34; q.g.scale.setScalar(Math.min(2.1, Math.max(0.8, far / 11))); q.g.position.y += Math.sin(t * 1.9 + at) * 0.05;
}

/* ---- people ---- */
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), eye = new THREE.Vector3(), spot = new THREE.Vector3(), fl = new THREE.Vector3(), fr = new THREE.Vector3();
const AWARE = 7.5, CLOSE = 3.6, NECK = 1.15, ROUND = 2.1;      // metres at which they notice you and turn to you; how far a head turns (radians); the quickest anybody turns round (radians a second)
const ROOM = 0.62;                                             // you cannot walk through somebody

export function createProps(G, story, makeHuman, makeOmen) {
  let rival = null; const live = new Map(), told = {}, line = { who: null, to: null }, NPCS = G.world.layout?.NPCS || {}; let t = 0, pal = null, packed = 0, round = 0, indoors = false;
  // who is speaking, and whom they answer: whoever spoke just before, or you once they have the floor to themselves
  const [, deaf] = G.bus.during(() => {
    G.bus.on('story:line', ({ who }) => { if (!who || who === 'hero') return; line.to = line.who && line.who !== who ? line.who : null; line.who = who; });
    G.bus.on('story:scene', () => { line.who = line.to = null; });
  });
  const rigOf = (id) => { const n = id && live.get(id + 'npc'); return n?.root.visible && !n.leaving ? n.actor : null; };
  const headOf = (rig, out) => { rig.bones.head.getWorldPosition(out).y += 0.09; return out; };

  /** Put somebody on the floor you could stand on there, clear of anything solid. The story hands out a new point only when something may have changed. */
  function stand(n, pos, p) {
    if (n.e.fixed || pos.fixed) { const moved = Math.hypot(pos.x - n.at.x, pos.z - n.at.z) > 0.5; n.pos = pos; n.at.set(pos.x, pos.y, pos.z); n.home = pos.ry ?? n.e.yaw; if (moved) n.root.rotation.y = n.home; return; }      // exactly where the story puts them, walls or no walls: Blott in his window
    spot.set(pos.x, pos.y + 0.3, pos.z); const g = G.world.resolve(spot, n.e.kind === 'npc' ? 0.28 : 0.05, -1); let floor = g.ground; if (Math.hypot(spot.x - pos.x, spot.z - pos.z) > 1.6) { spot.set(pos.x, pos.y, pos.z); floor = pos.y; } /* behind a shut gate: Posy waits up at her lamp before the stair is open */ const far = Math.hypot(spot.x - n.at.x, spot.z - n.at.z);
    n.pos = pos; n.at.set(spot.x, floor, spot.z); n.home = n.e.kind === 'npc' ? pos.ry ?? n.e.yaw : n.e.yaw;
    if (far > 0.5) { n.turn = n.hold = n.sx = n.sz = 0; n.round = false; const dx = p.x - n.at.x, dz = p.z - n.at.z; n.root.rotation.y = n.e.kind === 'npc' && Math.hypot(dx, dz) < CLOSE ? Math.atan2(dx, dz) : n.home; }
  }
  /* ---- nobody is suddenly somewhere else. If the story moves somebody while you are looking, they walk there; if it is too far, they thin away and come up again over there; and whoever comes or goes in plain sight does it softly.
     Behind a black screen, or together with a cut of the lens, things are simply put where they belong: for that everything waits two pictures first. */
  const ball = new THREE.Sphere(), sight = new THREE.Frustum(), M4 = new THREE.Matrix4(); let cut = true, black = true, age = 0;
  const hard = () => cut || black || age < 1.2 || !G.camera;
  const inSight = (p, h = 1.6) => { ball.center.set(p.x, p.y + h * 0.55, p.z); ball.radius = h * 0.4; const c = G.camera, d = ball.center.distanceTo(c.position); return d < 40 && sight.intersectsSphere(ball) && !G.world.hides?.(c.position, ball.center); };
  const others = (n, p) => { const l = []; for (const o of live.values()) if (o !== n && o.e.kind === 'npc' && !o.drive && o.at.x < 1e8 && Math.hypot(o.at.x - p.x, o.at.z - p.z) > 0.9) l.push(o.at); const h = G.player?.pos; if (h && Math.hypot(h.x - p.x, h.z - p.z) > 0.9) l.push(h); return l; };
  const all = (n) => { const l = []; for (const o of live.values()) if (o !== n && o.e.kind === 'npc' && o.root.visible && o.at.x < 1e8) l.push(o.at); if (G.player) l.push(G.player.pos); return l; };
  /** On foot to where the story wants them. */
  function send(n, pos, v = 0) {
    const from = n.at, l = Math.hypot(pos.x - from.x, pos.z - from.z); if (l > 24 || Math.abs((pos.y ?? from.y) - from.y) > 6 || n.e.kind === 'pet' || n.actor.busy) return false; const r = way(G.world, from, pos, { folk: others(n, pos), r: n.e.kind === 'npc' ? 0.26 : 0.32 }); if (!r || (r.len || l) > l * 2 + 4) return false;
    trot(n, r, v || Math.max(1.5, Math.min(4.6, (r.len || l) / 2.4)), () => { n.homing = null; stand(n, pos, G.player.pos); n.actor.play(n.e.anim || 'idle'); }); n.homing = pos; n.pos = pos; return true;
  }
  /** Along these points, starting and stopping like somebody with a weight. */
  function trot(n, pts, v, then) {
    let i = 0, t0 = 0, gone = 0; const run = v > 2.8, clip = run ? 'run' : 'walk'; n.step = n.round = false; n.sx = n.sz = 0; n.actor.play(clip);
    n.drive = (dt) => {
      const q = pts[i], dx = q.x - n.at.x, dz = q.z - n.at.z, d = Math.hypot(dx, dz); t0 += dt; const u = v * Math.min(1, 0.4 + t0 * 2.4) * (i === pts.length - 1 ? Math.min(1, 0.45 + d * 1.2) : 1), s = u * dt, r = n.root.rotation; n.actor.pace = u; if (n.actor.cur?.name !== clip) n.actor.play(clip);
      if (d > 0.05) { const a = wrap(Math.atan2(dx, dz) - r.y); r.y += Math.max(-7 * dt, Math.min(7 * dt, a * Math.min(1, dt * 9))); } if (d > s) { n.at.x += dx / d * s; n.at.z += dz / d * s; } else { n.at.x = q.x; n.at.z = q.z; if (++i >= pts.length) { n.drive = null; then?.(); return; } }
      sidestep(n.at, pts.at(-1), all(n), dt); spot.set(n.at.x, n.at.y + 0.3, n.at.z); const g = G.world.resolve(spot, 0.05, -1).ground; if (Math.abs(g - n.at.y) < 1.2) n.at.y += (g - n.at.y) * Math.min(1, dt * 12);
      if ((gone += u * dt) > (run ? 1.2 : 0.72)) { gone = 0; const h = G.player?.pos; if (h && Math.hypot(h.x - n.at.x, h.z - n.at.z) < 14) G.audio?.sfx?.('step_' + (G.world.surfaceAt?.(n.at.x, n.at.z) || 'sand'), { pos: { x: n.at.x, y: n.at.y, z: n.at.z }, vol: run ? 0.24 : 0.13 }); }
    };
  }
  /** Out here, in again over there. */
  function flit(n, pos) { n.flit = { t: 0, pos }; n.pos = pos; }
  function flitting(n, dt) { const f = n.flit; f.t += dt; if (hard()) { n.flit = null; n.actor.setGone?.(0); stand(n, f.pos, G.player.pos); return; } if (f.t < 0.28) { n.actor.setGone?.(f.t / 0.28); return; } if (!f.there) { f.there = true; stand(n, f.pos, G.player.pos); } n.actor.setGone?.(Math.max(0, 1 - (f.t - 0.28) / 0.3)); if (f.t > 0.58) n.flit = null; }
  /** The story has a new place for somebody. */
  function place(n, pos, p) {
    if (n.homing) { if (n.drive && Math.hypot(pos.x - n.homing.x, pos.z - n.homing.z) < 0.4 && !hard()) return; n.homing = n.drive = null; n.actor.play(n.e.anim || 'idle'); } if (n.drive || n.flit || n.pos === pos) return;
    const far = Math.hypot(pos.x - n.at.x, pos.z - n.at.z); if (!n.pos || far < 0.75 || hard() || n.e.kind === 'pet' || n.e.giant || n.hidden) { n.late = 0; return stand(n, pos, p); } const was = n.root.visible && inSight(n.at, n.actor.height), will = inSight(pos, n.actor.height); if (!was && !will) { n.late = 0; return stand(n, pos, p); }
    if ((n.late = (n.late || 0) + 1) <= 2) return; n.late = 0; if (!was) { if (n.actor.setGone) { flit(n, pos); n.flit.t = 0.28; } else stand(n, pos, p); return; } if (pos.fixed || n.e.fixed || n.e.seated || !send(n, pos)) { if (n.actor.setGone) flit(n, pos); else stand(n, pos, p); }
  }
  /** The head goes first; the body follows if it has to, a step at a time, and only as far as it needs to. */
  function mind(n, d, dt) {
    if (n.drive) return; const a = n.actor, id = n.e.id, r = n.root.rotation, on = story.busy && line.who === id; n.near = on || d < (n.near ? AWARE + 1.5 : AWARE); n.close = on || d < (n.close ? CLOSE + 0.8 : CLOSE);
    const other = !story.busy || !line.who ? null : on ? line.to || (id === 'juno' && story.flag('arrived') && !story.flag('metCaldis') ? 'caldis' : null) : line.who, who = (n.near && rigOf(other)) || (n.near ? G.player.human : null); let want = n.home; const see = n.gaze;      // the story may point somebody at a thing: see
    if (see || who) {
      const q = see || who.root.position, to = Math.atan2(q.x - n.at.x, q.z - n.at.z), off = wrap(to - n.home); want = see || on || (n.close && who === G.player.human) ? to : n.home + Math.sign(off) * Math.max(0, Math.abs(off) - 1);
      // in a conversation the head goes from one to the other and the body stays where it is, as long as the neck can manage: nobody shuffles round at every line
      if (story.busy && line.who && !see) { const rel = wrap(to - r.y), far = Math.abs(rel); want = far > (on ? 0.75 : 1.15) ? to - Math.sign(rel) * (on ? 0.3 : 0.95) : r.y; }
      if (see) eye.set(see.x, see.y, see.z); else headOf(who, eye); const rel = wrap(to - r.y); if (Math.abs(rel) > NECK) { const k = r.y + Math.sign(rel) * NECK, l = Math.hypot(eye.x - n.at.x, eye.z - n.at.z); eye.x = n.at.x + Math.sin(k) * l; eye.z = n.at.z + Math.cos(k) * l; } a.lookAt?.(eye);
    } else { const own = NPCS[id], at = own?.see && Math.hypot(own.x - n.at.x, own.z - n.at.z) < 1 ? own.see : null; a.lookAt?.(at ? eye.set(at[0], n.at.y + at[1], at[2]) : null); }      // alone: back to the flowers, the fire, the water
    if (n.e.seated) return;                                                      // only the head comes round
    const err = wrap(want - r.y), wide = Math.abs(err);
    if (n.round) { if (wide < 0.05 && Math.abs(n.turn) < 0.3) n.round = false; } else if (wide > (on ? 0.3 : n.close ? 0.55 : 0.3)) { if ((n.hold += dt) > (on ? 0.15 : 0.4)) { n.round = true; n.hold = 0; } } else n.hold = 0;
    n.turn += ((n.round ? Math.max(-ROUND, Math.min(ROUND, err * 4)) : 0) - n.turn) * (1 - Math.exp(-9 * dt)); r.y += n.turn * dt;
    // feet: small steps on the spot while the body comes round, never a slide
    const clip = a.cur?.name; if (n.step && clip !== 'walk') n.rest = clip === 'talk' ? 'talk' : 'idle';
    if (a.busy && !n.step) return;      // in the middle of something (js/story/gestures.js): the body comes round, the hands go on
    if (n.round && (n.step || wide > 0.4) && wide > 0.14) { if (clip !== 'walk') { if (!n.step) n.rest = clip === 'talk' ? 'talk' : n.e.anim || 'idle'; a.play('walk'); } a.pace = 0.02; a.cur.speed = 1.25; n.step = true; } else if (n.step) { n.step = false; a.play(n.rest); }
  }
  /** While somebody comes round, the foot that carries the weight stays exactly where it is and the body swings about it. */
  function plant(n, dt) {
    const o = n.root.position, b = n.actor.bones; if (!n.step) { n.foot = 0; if (!n.near && (n.sx || n.sz)) { const k = Math.exp(-0.5 * dt); n.sx = Math.abs(n.sx) < 1e-3 ? 0 : n.sx * k; n.sz = Math.abs(n.sz) < 1e-3 ? 0 : n.sz * k; } return; }      // back to the exact spot once nobody is looking
    b.footL.getWorldPosition(fl); b.footR.getWorldPosition(fr); const foot = fl.y < fr.y ? 1 : 2, f = foot === 1 ? fl : fr; if (foot !== n.foot) { n.foot = foot; n.fx = f.x; n.fz = f.z; return; }
    const x = Math.max(-0.16, Math.min(0.16, n.sx + n.fx - f.x)), z = Math.max(-0.16, Math.min(0.16, n.sz + n.fz - f.z)); o.x += x - n.sx; o.z += z - n.sz; n.sx = x; n.sz = z;
  }
  /** A dog. It watches you and wags; while e.follow() says so it trots after you, never on your heels and never far behind. e.happy() makes it jump for joy, e.asleep and it lies there. */
  function pet(n, p, dt) {
    const held = n.e.asleep ? 'sleep' : n.e.busy; if (held) { if (n.clip !== held) n.actor.play(n.clip = held); if (n.e.busy) n.root.rotation.y = Math.atan2(p.x - n.at.x, p.z - n.at.z); return; }
    const a = n.actor, q = n.at, r = n.root.rotation, dx = p.x - q.x, dz = p.z - q.z, away = Math.hypot(dx, dz), on = !!n.e.follow?.(); let v = 0, want = n.home; if (away < AWARE || on) want = Math.atan2(dx, dz);
    if (on && (away > 24 || Math.abs(p.y - q.y) > 7)) { const s = G.player.yaw + Math.PI; spot.set(p.x + Math.sin(s) * 3, p.y + 0.4, p.z + Math.cos(s) * 3); q.y = G.world.resolve(spot, 0.2, -1).ground; q.x = spot.x; q.z = spot.z; }      // lost you altogether: comes panting up from behind
    else if (on && (n.trot = away > (n.trot ? 1.8 : 2.8))) { v = Math.min(8.4, 1.4 + (away - 1.6) * 1.9); spot.set(q.x + dx / away * v * dt, q.y + 0.1, q.z + dz / away * v * dt); const g = G.world.resolve(spot, 0.2, -1); if (!g.water) { q.x = spot.x; q.z = spot.z; sidestep(q, p, all(n).slice(0, -1), dt); q.y += (g.ground - q.y) * Math.min(1, dt * 14); } }
    r.y += wrap(want - r.y) * Math.min(1, dt * (on ? 9 : 4)); if (a.cur?.name === 'happy' && a.cur.k !== 1 && (n.joy -= dt) > 0) return; const clip = v > 3.4 ? 'run' : v > 0 ? 'walk' : on || away < 12 ? 'idle' : n.e.anim || 'idle'; if (n.clip !== clip) a.play(n.clip = clip); if (v && a.cur) a.pace = v;
  }
  /** Exit, by cliff: a run-up along e.way for as long as there is ground, one jump, and gone. */
  function leap(n, dt) {
    const a = n.actor, q = n.root.position, r = n.root.rotation, w = n.e.way || 0, v = Math.min(8, n.out * 16); r.y += wrap(w - r.y) * Math.min(1, dt * 10); q.x += Math.sin(w) * v * dt; q.z += Math.cos(w) * v * dt;
    const g = n.air ? 0 : floorAt(G.world, q.x, q.z, q.y); if (!n.air && g > q.y - 1.2) { q.y = g; a.pace = v; a.play('run'); return; }
    if (!n.air) { n.air = true; a.play('jump'); } n.vy -= 21 * dt; q.y += n.vy * dt; if (n.vy < -3) a.play('fall'); if (q.y < n.at.y - 15) n.out = 99;
  }
  /** Chests, shards and stones belong to the world model: tell it only when one changes. */
  function worldly(e) {
    const w = G.world.props; if (!w) return false;
    const st = e.kind === 'shard' ? e.visible() : e.kind === 'stone' ? (e.blank?.() ? 'blank' : e.done() ? 'read' : 'idle') : e.done();
    if (told[e.id] !== st) { told[e.id] = st; if (e.kind === 'shard') w.setShard(e.index, st); else if (e.kind === 'stone') w.setStone(e.index, st); else w.setChest(e.kind === 'cloak' ? 'cloak' : e.index, st); }
    return true;
  }
  /** How much of somebody is worth drawing from where the lens is. d: metres to you. On a phone people further off are made of fewer and fewer pieces. */
  function measure(n, pos, big, d) {
    const a = n.actor, o = G.camera?.position, lens = o ? Math.hypot(pos.x - o.x, pos.z - o.z) / big : d, near = story.busy ? Math.min(d, lens) : d, high = G.quality === 'high', full = near < (n.full ? 17 : 14), crowd = packed > (G.world.deep ? (high ? 3 : 1) : high ? 6 : 3); if (full) round++;
    const shade = !G.world.within?.(n.at) /* no sun gets in there */ && (high || (full && (!crowd || near < (n.shade ? 9.5 : 8.2)))); if (shade !== n.shade) { n.shade = shade; a.setShade?.(shade); } if (full !== n.full) n.full = full;
    const fine = full && (high || !G.world.deep || !(a.height < 0.8) || lens < 5.5) /* a fox: a thumb high from there */ && (!crowd || lens < (n.fine ? 1 : 0) + (high ? 7.5 : packed > 5 ? 4 : G.world.deep /* helmets */ ? 4.6 : 6)); /* a whole crowd at once: only those close to the lens are rounded off */ if (fine !== n.fine) { n.fine = fine; a.setDetail?.(fine); }
    if (high) return a.setCoarse?.(near > 45 ? 0.045 : G.world.deep && near > 20 ? 0.03 : 0); const c = n.cell || 0, k = full && !crowd ? 0 : lens < (c ? 5.5 : 6.5) ? 0 : lens < (c > 0.03 ? 8.5 : 9.7) ? 0.03 : lens < (c > 0.05 ? 25 : 27) ? 0.045 : lens < (c > 0.08 ? 37 : 40) ? 0.07 : lens < (c > 0.12 ? 47 : 50) || !G.world.deep ? 0.1 : 0.15; if (k !== n.cell) a.setCoarse?.((n.cell = k)); a.setFar?.(near > (n.dim ? 34 : 37) && (n.dim = true) || (n.dim = false));
  }
  /** Is there a house or a hill between the lens and somebody? Asked of everybody in turn, a few a frame, and of all at once after a cut. Three rays, two of them a step to either side, so that they are there before they come out from behind the corner. */
  const from = new THREE.Vector3(1e9, 0, 0), to = new THREE.Vector3(); let turnOf = 0;
  function covered(n, i, cut) {
    if (!cut && i % 6 !== turnOf) return n.behind; const o = G.camera.position, q = n.at, dx = q.x - o.x, dz = q.z - o.z, l = Math.hypot(dx, dz); if (l < 8 || n.leaving || n.drive) return (n.behind = false); const at = (k, up) => G.world.hides(o, to.set(q.x - dz / l * k, q.y + up, q.z + dx / l * k)); return (n.behind = at(0, 1.9) && at(-1, 1.3) && at(1, 1.3));
  }
  function build(e) {
    const n = { e, made: G.quality, gone: 0, out: 0, at: new THREE.Vector3(1e9, 0, 0), pos: null, home: 0, turn: 0, hold: 0, sx: 0, sz: 0, foot: 0 };
    if (e.kind === 'npc') { n.actor = makeHuman(e.human, { quality: G.quality, look: e.look }); n.root = n.actor.root; n.actor.play(e.anim || 'idle'); }
    else if (e.kind === 'pet') { n.actor = makeHuman(e.human, { quality: G.quality }); n.root = n.actor.root; e.happy = () => { n.joy = 1.2; n.clip = ''; n.actor.play('happy'); }; }
    else if (e.kind === 'omen') { n.actor = (e.giant ? giant : makeOmen)(e.omen, { quality: G.quality, lite: e.giant }); n.root = n.actor.root; if (e.giant) { n.root.scale.setScalar(e.pos.size); const k = Math.min(1, Math.max(0, G.world.dark ?? 0)); n.root.traverse((o) => { const u = o.material?.userData; if (u?.lift) u.lift.value = 0.5 * k; if (e.pos.size > 1) o.castShadow = false; }); /* no shadow from so far out; bright enough to be seen at night from as far off as that */ } n.actor.play('appear'); if (e.pos.rise) { for (let i = 0; i < 12; i++) n.actor.update(0.03); n.actor.cur.t = 0; n.actor.update(0.001); /* already bent down in the first picture */ breach(n, e.pos, e.pos.rise); } n.drop = e.enter === 'sky' ? 1 : 0; }
    else if (make[e.kind]) { n.prop = make[e.kind](e); n.root = n.prop.root; }
    else n.root = new THREE.Group();
    G.scene.add(n.root); live.set(e.id + e.kind, n); return n;
  }
  /** Out of the sea, or back into it, as slowly as somebody as big as that ought to. pos.rise: in how many seconds; pos.sea: the level of the water. */
  function breach(n, pos, secs, down) { n.slow = pos; const q = new THREE.Vector3(pos.x, pos.sea ?? pos.y, pos.z), R = n.actor.radius * pos.size * 0.85; G.vfx?.ambient?.breach?.(q, R, secs, down); G.audio?.sfx?.('wave', { vol: 0.8, pitch: 0.7 }); const wait = (s, fn) => { (n.due ||= []).push([s, fn]); }; wait(down ? secs * 0.34 : 1.4, () => { G.audio?.sfx?.('splash', { vol: 1, pitch: 0.45 }); G.audio?.sfx?.('wave', { vol: 1, pitch: 0.55 }); G.bus.emit('shake', { amount: 0.35, secs: 2.8 }); }); if (down) wait(secs * 0.34 + 1.5, () => G.audio?.sfx?.('splash', { vol: 0.8, pitch: 0.6 })); }
  const late = (n, dt) => { if (n.due) n.due = n.due.filter((q) => (q[0] -= dt) > 0 || (q[1](), false)); };
  /** How a giant goes: 'now' (behind a black screen), 'sink' (back down where it came from), or 'burn': it is only light, for a moment, and then it is not even that. */
  function vanish(n, dt) {
    const k = Math.min(1, n.out / 4.6), o = n.root, how = n.e.how?.(); if (how === 'now') { n.out = 99; return; } if (how !== 'burn') { if (n.slow && !n.under) { n.under = 1; breach(n, n.slow, n.slow.rise, true); } o.position.y -= n.actor.height * o.scale.x * dt / (n.slow ? n.slow.rise * 0.8 : 4) * Math.min(1, n.out * (n.slow ? 0.5 : 1.5)); return; }
    if (!n.pale) { n.pale = new THREE.MeshBasicMaterial({ color: 0xfff1c0, transparent: true, fog: false, depthWrite: false }); o.traverse((m) => { if (m.isMesh) { if (m.userData.isOutline) m.visible = false; else { m.material.dispose(); m.material = n.pale; } } }); }
    n.pale.opacity = (1 - k) ** 1.5; o.position.y += 2.2 * k * dt; o.scale.multiplyScalar(1 + 0.05 * dt);
  }
  function kill(k, n) { n.life = null; if (n.actor) n.actor.dispose(); else n.root.removeFromParent(); n.pen?.g.removeFromParent(); live.delete(k); }
  const doors = createDoors(G), folk = createFolk(G, { story, live, trot, others, inSight, wrap, doors });
  return {
    live, folk, doors,
    /** Everything here leaves with the region it belongs to. give(body, person?, quality it was made at) takes the bodies back, to be used again. */
    dispose(give) { deaf(); doors.dispose(); for (const [k, n] of [...live]) if (n.actor && give && !n.e.giant) { give(n.actor, n.e.kind !== 'omen', n.made); n.pen?.g.removeFromParent(); live.delete(k); } else kill(k, n); G.player?.human.lookAt?.(null); pal = null; },
    /** Clear the stage for a battle: story creatures, markers and bystanders (except `keep`) step out of sight. */
    stage(on, keep) { G.player?.human.lookAt?.(null); for (const n of live.values()) { n.actor?.lookAt?.(null); if (n.actor && n.actor !== keep) { n.hidden = on; n.root.visible = !on; } if (n.pen) n.pen.g.visible = false; if (!on && n.actor && n.actor === rival && (n.e.anim || 'idle') !== 'idle') n.actor.play(n.e.anim); /* whoever got up to fight you sits down again */ } rival = on ? keep : null; },
    get: (id) => [...live.values()].find((n) => n.e.id === id),
    update(dt, p) {
      t += dt; age += dt; let mate = null, i = 0; round = 0; const lens = G.camera?.position; cut = !!lens && lens.distanceToSquared(from) > 1.4; black = (G.ui?.dark ?? 0) > 0.6; if (lens) { from.copy(lens); turnOf = (turnOf + 1) % 6; G.camera.updateMatrixWorld?.(); sight.setFromProjectionMatrix(M4.multiplyMatrices(G.camera.projectionMatrix, G.camera.matrixWorldInverse)); }
      for (const e of story.entities) {
        if (e.kind === 'trigger' || e.kind === 'door' || e.kind === 'locker') continue;
        if (['chest', 'shard', 'stone', 'cloak'].includes(e.kind) && worldly(e)) continue;
        const k = e.id + e.kind, vis = e.visible(), pos = vis ? e.pos : null; let n = live.get(k);
        if (vis && pos && !n) { const d = Math.hypot(pos.x - p.x, pos.z - p.z) / (pos.size || 1); if (d < 95 && (e.kind === 'omen' || !e.human || hasHuman(e.human) || (loadHumans([e.human]).catch(() => null), false))) n = build(e); }      // somebody new, whose file is still on its way, comes when it is here
        if (!n) continue;
        if (!vis) {
          if (e.exit && !n.leaving && n.root.visible) { n.leaving = 1; n.vy = 6; n.actor?.lookAt?.(null); if (n.pen) n.pen.g.visible = false; }
          if (!n.leaving && n.actor?.setGone && e.kind === 'npc' && n.root.visible && !n.hidden && (n.thin || (!hard() && inSight(n.at)))) { n.thin = (n.thin || 0) + dt; if (n.thin > 0.07) n.actor.setGone(Math.min(1, (n.thin - 0.07) / 0.35)); if (n.thin < 0.42 && !hard()) { n.drive?.(dt, n); n.root.position.set(n.at.x, n.at.y, n.at.z); n.actor.update(dt); if (n.pen) n.pen.g.visible = false; continue; } }
          if (!n.leaving && e.kind === 'omen' && !e.giant && n.root.visible && !n.hidden && (n.thin || (!hard() && inSight(n.at, n.actor.height)))) { n.thin = (n.thin || 0) + dt; const k = Math.max(0, n.thin - 0.07) / 0.32; if (k < 1 && !hard()) { if (k > 0) { if (!n.lit) { n.lit = true; G.vfx?.ambient?.dust?.(spot.set(n.at.x, n.at.y + 0.1, n.at.z), 9, 0xfff3d0); } n.root.scale.setScalar(Math.max(0.01, 1 - k * k)); } n.actor.update(dt); continue; } }
          if (!n.leaving || (n.out += dt) > (e.exit === 'fly' ? 2.6 : n.slow ? n.slow.rise + 2 : 5)) { kill(k, n); continue; } late(n, dt);
          if (e.exit === 'leap') leap(n, dt); else if (e.giant) vanish(n, dt); else { n.root.position.y += 7 * dt; n.root.position.z += 6 * dt; } n.actor?.update(dt); continue;
        }
        if (n.thin) { n.thin = 0; n.lit = false; if (e.kind === 'omen') n.root.scale.setScalar(1); else n.actor.setGone(0); } const big = pos.size || 1, d = Math.hypot(pos.x - p.x, pos.z - p.z) / big; n.root.visible = d < 90 && !n.hidden && !n.indoors;
        if (n.actor && n.root.visible) { if (lens && G.world.hides && e.kind !== 'omen' && n.pos && covered(n, i++, cut)) n.root.visible = false; else measure(n, pos, big, d); }
        n.drive?.(dt, n); if (n.actor) { if (!n.pos && e.kind === 'npc' && n.actor.setGone && !hard() && inSight(pos)) n.come = 0.001; if ((n.pos !== pos || n.homing) && !(e.kind === 'pet' && e.follow?.() && n.pos)) place(n, pos, p); if (n.flit) flitting(n, dt); else if (n.come) { n.come += dt; n.actor.setGone(hard() ? 0 : Math.max(0, 1 - n.come / 0.4)); if (n.come > 0.4 || hard()) n.come = 0; } n.root.position.set(n.at.x + n.sx, n.at.y, n.at.z + n.sz); } else n.root.position.set(pos.x, pos.y, pos.z);
        if (n.actor?.setHelm && (G.world.deep || n.actor.helmOn || e.helm)) { const o = n.root.position, on = e.helm ?? (!!G.world.deep && !G.world.dryAt?.(o.x, o.y + 0.9, o.z)); if (on !== !!n.actor.helmOn) n.actor.setHelm(on); }      // at the bottom of the sea everybody in the water wears a helmet, and nobody in the dry. A scene that knows better says so: `helm` on the entity
        if (n.drop > 0) { n.drop = Math.max(0, n.drop - dt * 0.6); n.root.position.y += n.drop * n.drop * 26; }
        if (d < 60) {
          if (n.actor) {
            if (e.kind === 'pet') pet(n, p, dt); else if (e.kind === 'npc') { folk.live(n, d, dt, p); mind(n, d, dt); if (d < 2.8 && (!mate || d < mate.d)) { mate = n; n.d = d; } } else if (!n.drive) n.root.rotation.y += wrap(n.home - n.root.rotation.y) * Math.min(1, dt * 5);
            if (e.giant) { n.age = (n.age || 0) + dt; late(n, dt); } n.actor.update(e.giant ? dt * (n.slow && n.age < n.slow.rise ? 2.4 / n.slow.rise : 0.62) : dt); if (e.kind === 'npc') plant(n, dt);
          } else { n.root.rotation.y = e.yaw || n.root.rotation.y; n.prop?.update?.(t, dt, e); }
        }
        const mark = G.race?.on ? null : typeof e.marker === 'function' ? e.marker() : e.marker;
        if (mark && !G.busy) {
          if (!n.pen) { n.pen = pennant(); G.scene.add(n.pen.g); }
          const q = n.actor ? n.at : pos; n.pen.g.position.set(q.x, q.y + (n.actor?.height || 1.2) + 0.5, q.z); if (d < 60 && lens) ring(n.pen, t, MARK[mark] || 0xffffff, n.pen.g.position.distanceTo(lens), (n.home || 0) + pos.x); else n.pen.g.visible = false;
        } else if (n.pen) n.pen.g.visible = false;
      }
      // whoever walks right up to a front door, or out of one, has it opened for them
      if (doors.list.length) for (const n of live.values()) if (n.drive && n.actor && n.e.kind === 'npc' && n.root.visible) for (const q of doors.list) { const dx = n.at.x - q.x, dz = n.at.z - q.z; if (Math.abs(dx) + Math.abs(dz) > 2.4 || Math.abs(n.at.y - q.y) > 1.2) continue; const s = Math.sin(q.ry), c = Math.cos(q.ry), out = dx * s + dz * c, side = Math.abs(dx * c - dz * s); if (side < 0.5 && out < 0.62 && out > -1.2) doors.want(q, 0.5); }
      doors.update(dt); folk.tick(dt, p); packed = round;
      // and you look at them: at whoever is speaking, or at the person you have stopped in front of
      const me = G.player?.human, v = G.player?.vel; if (me) { const roof = !!G.world.within?.(), far = story.busy && packed > 3 && G.quality !== 'high' && G.camera.position.distanceToSquared(me.root.position) > 49; if (roof !== indoors) me.setShade?.(!(indoors = roof)); me.setDetail?.(!far); } pal = story.busy ? rigOf(line.who) || pal : mate && v && Math.hypot(v.x, v.z) < 0.4 ? mate.actor : null; me?.lookAt?.(G.player.gaze ? eye.set(G.player.gaze.x, G.player.gaze.y, G.player.gaze.z) : pal && pal.root.visible ? headOf(pal, eye) : null);
    },
    /** Keep a walker from passing through people. */
    apart(q) {
      let hit = false; for (const n of live.values()) { if (n.e.kind !== 'npc' || !n.root.visible || n.leaving) continue; const dx = q.x - n.at.x, dz = q.z - n.at.z, d = Math.hypot(dx, dz); if (d < ROOM && Math.abs(q.y - n.at.y) < 1.4) { const k = d > 1e-3 ? ROOM / d : 0; q.x = n.at.x + (k ? dx * k : ROOM); q.z = n.at.z + dz * k; hit = true; } } return hit;
    },
  };
}
