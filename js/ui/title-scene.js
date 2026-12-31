// The picture behind the title: somebody at the broken end of the causeway, a small legend beside them, and across the gap a light that is out.
// Built from the game's own island and people when the title opens, and thrown away when the journey starts.
//
//   const scene = createTitleScene(G, { makeHuman, makeOmen });
//   scene.open({ save })                 build it. With a save, the traveller, their omen and the state of the lamp are the player's own
//   scene.place({ menu, join })          where things should stand on the screen, in fractions of it (y from the top). title.js measures the page
//   scene.page('menu' | 'join')          join: the two looks turn round to be chosen between        scene.look('A' | 'B')
//   scene.before(dt), scene.after(dt)    either side of world.update: people and camera first, then storm light over the island's own
//   scene.onStrike = fn()                lightning is about to run through the name: it reaches the tower STRIKE seconds later
//   scene.leave(), scene.close()         a last push toward the tower; everything given back
// Another region gives its own SET to createScene (js/ui/title-sands.js): where they stand, which light it is, and what the weather does.
import { lookOf } from '../data/omens.js';
import * as THREE from 'three';
import { toonUniforms } from '../core/toon.js';
import { Batch } from '../world/util.js';
import { loadOmens } from '../creatures/index.js';
import { makeCoat } from './title-coat.js';
import { calm } from './dom.js';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t, ease = (k) => k * k * (3 - 2 * k), part = (k, a, b) => ease(clamp((k - a) / (b - a)));
const turn = (a, b, k, way = 0) => { let d = Math.atan2(Math.sin(b - a), Math.cos(b - a)); if (d * way < 0) d += way * 2 * Math.PI; return a + d * k; };   // way: 1 round to the left, -1 to the right; without it, a goal that wanders past the far side turns them round in a blink
const DECK = { x: 70, z: -22.6, ux: 0.9348, uz: 0.3552, s: 9.2 }, TIP = 49.5, TOWER = [124.5, -9]; // the near half of the causeway and how far along it they stand; the crystal on the tower's roof
const TALL = 1.7;                                                                                  // the hero, hair and all
/** Omens that are never on their feet: how wide they are, wings and all, and how high above the ground the middle of them hangs by itself, in metres. They keep to the open sky between somebody's
 *  head and the tower; the wide ones further out over the gap, so that they fit. */
const WINGS = { gullrag: [1.15, 0.46], nettlewick: [0.75, 0.45], kitelet: [0.7, 0.45], kitewyrm: [2.1, 0.95], tesserwing: [2.3, 1.0], shroudsail: [3.5, 1.05], halcyr: [9.4, 2.9], shrinewing: [3, 0.95], redactyl: [3.4, 1], petrelic: [0.8, 0.45], archaeopetrel: [4.6, 1.2], palimpseer: [2.6, 0.95], mizzle: [1.1, 0.4], cumulorca: [7, 1.500], errata: [0.8, 0.4], somebodkin: [1.5, 1], forgetmeknot: [0.6, 0.35], motheaten: [2.2, 0.95] };
/** Too tall for the end of a causeway. One of the others in the party stands there; if there is nobody else, they come at the height of a tall person. */
const GIANTS = ['thundermoor', 'steepletide', 'grimforge', 'aeonstead', 'glarion', 'cairnwright', 'hullwarden', 'wickerwhelm', 'peatwyrm', 'candelhart', 'harkenjack', 'crucibeetle', 'wayjackal', 'strikewood', 'plinthwalker', 'aurorochs', 'saltmother', 'avalanthus', 'tuskboggan', 'narwhorl', 'yakkordion', 'beaconifer', 'slumberg', 'kettlewind', 'chanterelder', 'stiltimber', 'oakestra', 'neverwing', 'firstfall', 'stampede', 'trunkcall', 'tuskpayer', 'funnelmar', 'magnifig', 'scraphantom', 'nonesuch', 'enormouse', 'equaniphant', 'marathorn', 'confyeti', 'geyserene', 'champyre', 'evenso'], ROOM = 1.7;
/** How far round somebody turns toward their person, where the usual profile would show only an edge: paper, glass and spread wings show their faces instead (radians). */
const FACE = { kitelet: 2.1, mirrikin: 2.15, nettlewick: 2.2, gullrag: 1.9, tesserwing: 2.2, shroudsail: 2.2, halcyr: 0.8, kitewyrm: 1.5, shrinewing: 2.2, redactyl: 2 };
export const STRIKE = 0.5;
/** How far somebody who has dropped off sits turned from what they were looking at, toward whoever is beside them (radians): so that one sees the face, and the hands. */
const NAP = 1.85;

// Last light from behind us, and the whole east gone dark. The first colours are the title as it opens, the second a minute of weather later.
const DUSK = { top: 0x0b131f, mid: 0x1f384a, hor: 0xe2ad78, lit: 0x8a98a3, shade: 0x1a2938, light: 0xffdfba, hs: 0x9dc0dd, hg: 0x4c4549, rim: 0xffe4c4, sea: 0x8fa8ad, fog: 0x8d9793 };
const DARK = { top: 0x080e18, mid: 0x182c3c, hor: 0xc08d68, lit: 0x6f7f8c, shade: 0x131f2c, light: 0xf6cfa6, hs: 0x86a9c8, hg: 0x413c42, rim: 0xe6d6c4, sea: 0x74909a, fog: 0x75848a };
// The same evening with the lamp burning, for a journey that has seen it lit: the storm stands off, stars and all.
const CALM = { top: 0x0c1630, mid: 0x29446c, hor: 0xf0a97c, lit: 0x9a93a8, shade: 0x26304c, light: 0xffd3a6, hs: 0x93aede, hg: 0x453f50, rim: 0xffd9b0, sea: 0x8c9cb8, fog: 0x8a8a9c };
const WHITE = 0xd8fff7;

/** One stone is missing beside the last whole row of the deck, just where a companion wants to stand. While the title is up it lies there again: the same rock, the same paint. */
function mend(w, group) {
  const s = 9.24, n = 1.26, f = new Batch({ cell: Infinity }), like = w.group.children.find((o) => /^static_.*_main$/.test(o.name)); if (!like) return [];
  f.frame(DECK.x + DECK.ux * s - DECK.uz * n, 16.728, DECK.z + DECK.uz * s + DECK.ux * n, Math.atan2(DECK.ux, DECK.uz)).rock(0x8f958f, 'slab', 4, 1.5, 0.62, 1.16, 0, -0.27, 0, 0, 0, 0, { top: 0xb3b5a6 });
  return f.build(like.material).flatMap((c) => [c.mesh, c.hull]).filter(Boolean).map((o) => { group.add(o); o.updateMatrixWorld(true); return o; });
}
/** What changes from one region to the next. at: where they stand, and the way across which they may step aside; high: a height to look down for the ground from; room: how far back the lens may go;
 *  tower and tip: what they look at, and how high it goes; heart: where the lightning lands; own: storm light of our own over the island's; stones(world, group): stones of our own; where there are any, feet are set on the rock as it is drawn; firm: how high that lies, if the land knows nothing of it; lamp(flags): its glow, or null while it is out; calm(flags): nothing strikes any more; sound(flags): what is heard instead; rain(flags): it comes down instead of past; helm: they wear their helmets; menu(marks): this place's own say in where things stand on the page; asleep(flags): the two of them are, until a new journey is signed */
const ISLE = { at: { x: DECK.x + DECK.ux * DECK.s, z: DECK.z + DECK.uz * DECK.s, ux: DECK.ux, uz: DECK.uz }, high: 18.4, room: 3.95, tower: TOWER, tip: TIP, heart: TIP, hour: 18.2, own: true, sea: true, bird: true, spray: 0xdff3ee, mate: 'drumlin', stones: mend, lamp: (f) => (f.forgot ? { y: 41.8, colour: 0xffd68f } : null), calm: (f) => !!f.forgot };
export const createTitleScene = (G, tools) => createScene(G, tools, ISLE);
/** SETS: one of them, or (flags) => the one for this journey. */
export function createScene(G, { makeHuman, makeOmen }, SETS) {
  const choose = (f) => (typeof SETS === 'function' ? SETS(f) : SETS); let SET = choose({});
  let S = null; const cam = G.camera, v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), c1 = new THREE.Color(), c2 = new THREE.Color(), tint = {};
  for (const k in DUSK) tint[k] = [DUSK, DARK, CALM].map((p) => new THREE.Color(p[k]));
  const still = () => calm(), soft = () => calm() || !!G.state.settings.reduceFlash;

  /* ---------------------------------------------------------------- building */
  function open({ save = null } = {}) {
    if (S) close(); SET = choose(save?.flags || {}); const w = G.world, P = w.points, find = (n) => w.group.getObjectByName(n), group = new THREE.Group(), { x, z } = SET.at, flags = save?.flags || {}, lamp = SET.lamp(flags); group.name = 'title';
    const F = new THREE.Vector3(SET.tower[0] - x, 0, SET.tower[1] - z), far = F.length(); F.normalize();
    S = { t: 0, group, F, R: new THREE.Vector3(-F.z, 0, F.x), far, tower: new THREE.Vector3(SET.tower[0], SET.heart, SET.tower[1]), foot: new THREE.Vector3(x, 17, z), yaw: Math.atan2(F.x, F.z), people: {}, tails: {}, mate: null, look: save?.look === 'B' ? 'B' : 'A', pick: null,
      lamp: lamp && makeLamp(lamp.colour), calm: SET.calm(flags), rain: !!SET.rain?.(flags), doze: SET.asleep?.(flags) ? 1 : 0, beam: find('beam'), sound: SET.sound?.(flags) || 'bells', page: 'menu', k: 0, marks: {}, wind: 1, gust: 1, whip: 0, flash: 0, far1: 0, next: 0.35, sheet: 2.4, hits: 0, rings: [], bolt: null, plume: null, spray: null, bird: null, out: -1, charge: -1,
      sky: find('sky')?.material.uniforms, sea: find('sea')?.material.uniforms, sun: w.group.children.find((o) => o.isDirectionalLight), hemi: w.group.children.find((o) => o.isHemisphereLight), hidden: [find('updrafts'), find('shaft')].filter(Boolean) };
    for (const o of S.hidden) o.visible = false; w.props?.setCollectiblesVisible?.(false); S.shard = P.shards.findIndex((q) => Math.hypot(q.x - x, q.z - z) < 3); if (S.shard >= 0) w.props?.setShard?.(S.shard, false);   // one hangs just where they stand
    if (SET.stones) { S.stones = SET.stones(w, group); S.rock = feel(w, x, z); } person(S.look); const party = save?.party || [], mate = party.find((m) => !GIANTS.includes(m.id)) || party[0]; beside(mate ? lookOf(mate) : SET.mate);
    S.shade = [0, 1, 2].map(() => { const m = makeShade(); group.add(m); return m; });
    S.bolt = makeBolt(); S.spray = makeSpray(); group.add(S.bolt.mesh, S.spray); if (SET.sea) group.add((S.plume = makePlume())); if (SET.bird) group.add((S.bird = makeBird()).rig.root); if (S.lamp) { group.add(S.lamp); S.lamp.position.set(SET.tower[0], lamp.y, SET.tower[1]); } G.scene.add(group);
    w.setWeather('clear', true); w.setTime(SET.hour); w.setBeacon(!!S.lamp); SET.dress?.(w, flags);
  }
  function person(look) {
    if (S.people[look]) return S.people[look]; const h = makeHuman('hero', { look, quality: G.quality }); if (SET.helm) h.setHelm?.(true); S.people[look] = h; S.tails[look] = makeCoat(h, look); S.group.add(h.root); return h;
  }

  /** Whoever comes along. A journey that has only just arrived from the cloud may bring somebody whose model is not here yet: they turn up a moment later. */
  function beside(id) {
    let o; try { o = makeOmen(id, { quality: G.quality }); } catch { const now = S; loadOmens([id]).then(() => { if (S === now) beside(id); }).catch(() => {}); return; }
    const wing = WINGS[id] || null; S.mate = o; S.kin = { wing, half: wing ? wing[0] / 2 : (o.radius || 0.3) * 0.95, size: GIANTS.includes(id) ? ROOM / o.height : 1, at: null }; S.kin.half *= S.kin.size; o.root.scale.setScalar(S.kin.size); S.group.add(o.root);
  }

  /* ---------------------------------------------------------------- the ground */
  /** The tops of the stones round the place, as they are drawn. What the game walks on is a smooth slope laid over them, up to a hand's width off. */
  function feel(w, x, z) {
    const out = [], y0 = SET.high, near = (P) => { for (let i = 0; i < P.length; i += 9) {
      if (Math.abs(P[i] - x) > 5 || Math.abs(P[i + 2] - z) > 5 || Math.abs(P[i + 1] - y0) > 3) continue; const ax = P[i + 3] - P[i], ay = P[i + 4] - P[i + 1], az = P[i + 5] - P[i + 2], bx = P[i + 6] - P[i], by = P[i + 7] - P[i + 1], bz = P[i + 8] - P[i + 2], ny = az * bx - ax * bz; if (ny < 0.5 * Math.hypot(ay * bz - az * by, ny, ax * by - ay * bx)) continue;
      out.push([P[i], P[i + 2], ax, az, bx, bz, P[i + 1], ay, by, 1 / (ax * bz - bx * az)]); } };
    for (const o of w.group.children) if (/^static_/.test(o.name) && (v1.set(x, y0, z), o.geometry.boundingSphere.distanceToPoint(v1) < 5)) near(o.geometry.attributes.position.array); for (const o of S.stones) if (!o.userData.isOutline) near(o.geometry.attributes.position.array); return out;
  }
  /** How high the rock is at a spot; NaN over a hole or against a wall. */
  function top(x, z) {
    let y = -Infinity; for (const [px, pz, ax, az, bx, bz, h, ay, by, q] of S.rock) { const dx = x - px, dz = z - pz, u = (dx * bz - bx * dz) * q, v = (ax * dz - dx * az) * q; if (u < 0 || v < 0 || u + v > 1) continue; const t = h + ay * u + by * v; if (t > y && t < S.low + 0.35) y = t; } return y > S.low - 0.22 ? y : NaN;
  }
  /** The height to stand at with these spots under one's feet, and how uneven they are. */
  function rests(spots) { let sum = 0, n = 0, a = Infinity, b = -Infinity; for (const [x, z] of spots) { const y = top(x, z); if (y !== y) continue; sum += y; n++; a = Math.min(a, y); b = Math.max(b, y); } return n ? { y: sum / n * 0.5 + b * 0.5, rough: b - a + (spots.length - n) * 0.12 } : { y: S.low, rough: 9 }; }
  const ring = (x, z, r, n = 8) => Array.from({ length: n + 1 }, (_, i) => (i ? [x + Math.cos((i / n) * 6.283) * r, z + Math.sin((i / n) * 6.283) * r] : [x, z]));
  /** The evenest place within a step or so of (x, z), for feet that need a circle this wide. */
  function footing(x, z, r, reach) { if (!S.rock) { v2.set(x, SET.high, z); return { x, z, y: G.world.resolve(v2, 0.2, -1).ground }; } let best = null; for (let i = -reach; i <= reach + 0.01; i += 0.06) for (let j = -reach; j <= reach + 0.01; j += 0.06) { const q = rests(ring(x + i, z + j, r)), s = q.rough + 0.07 * Math.hypot(i, j); if (!best || s < best.s) best = { x: x + i, z: z + j, y: q.y, s }; } return best; }
  const under = (x, z, r = 0.14) => (S.rock ? rests(ring(x, z, r, 5)).y : S.foot.y);
  /** The soft dark patch under whoever stands there; the sun's own shadow starts a hand's width away. */
  function makeShade() {
    const g = new THREE.PlaneGeometry(2, 2); g.rotateX(-Math.PI / 2); const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { uK: { value: 0 } }, transparent: true, depthWrite: false, toneMapped: false, blending: THREE.CustomBlending, blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcColorFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
      vertexShader: 'varying vec2 vP; void main(){ vP = position.xz; vec4 w = modelMatrix * vec4(position, 1.), v = viewMatrix * w; float d = length(v.xyz), s = max(abs(normalize(cameraPosition - w.xyz).y), .07); v.xyz *= 1. - min(.045 / (s * d), .3); gl_Position = projectionMatrix * v; }',   // it wins against four centimetres of rough stone, measured along the line of sight, as in js/core/ground.js
      fragmentShader: 'varying vec2 vP; uniform float uK; void main(){ float r = dot(vP, vP); if (r > 1.) discard; float q = 1. - r; gl_FragColor = vec4(mix(vec3(1.), vec3(.13, .17, .3), uK * q * (.5 + .5 * q)), 1.); }' })); m.frustumCulled = false; m.renderOrder = -3; return m;
  }

  /** The stroke from the lettering to the tower. Drawn straight on the glass of the screen, as deep as the sky, so the tower stands in front of it. */
  function makeBolt() {
    const N = 132, p = new Float32Array(N * 3), a = new Float32Array(N * 2), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('aA', new THREE.BufferAttribute(a, 2)); g.setDrawRange(0, 0);
    const u = { uB: { value: 0 }, uS: { value: 0 } }, m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide,
      vertexShader: 'attribute vec2 aA; varying vec2 vA; void main(){ vA = aA; gl_Position = vec4(position.xy, 0.99995, 1.0); }',
      fragmentShader: 'varying vec2 vA; uniform float uB, uS; void main(){ float star = step(1.5, vA.y), a = vA.x * mix(uB, uS, star); if (a < .004) discard; gl_FragColor = vec4(mix(vec3(.50,.94,.86), vec3(.97,1.,.985), clamp(vA.y - star * 1.6, 0., 1.)), a); }' })); m.frustumCulled = false; m.renderOrder = 1;
    let n = 0; const tri = (ax, ay, bx, by, cx, cy, s, t, q, k) => { if (n > N - 3) return; for (const [x, y, z] of [[ax, ay, s], [bx, by, t], [cx, cy, q]]) { p[n * 3] = x; p[n * 3 + 1] = y; a[n * 2] = z; a[n * 2 + 1] = k; n++; } };
    /** from, to: clip space. asp: width over height. */
    const draw = (A, B, asp) => {
      n = 0; const ribbon = (P, w0, w1, al, k) => { for (let i = 0; i < P.length - 1; i++) { const [x0, y0] = P[i], [x1, y1] = P[i + 1], l = Math.hypot((x1 - x0) * asp, y1 - y0) || 1, nx = -(y1 - y0) / l / asp, ny = ((x1 - x0) * asp) / l, a0 = lerp(w0, w1, i / (P.length - 1)), a1 = lerp(w0, w1, (i + 1) / (P.length - 1)); tri(x0 + nx * a0, y0 + ny * a0, x0 - nx * a0, y0 - ny * a0, x1 + nx * a1, y1 + ny * a1, al, al, al, k); tri(x0 - nx * a0, y0 - ny * a0, x1 - nx * a1, y1 - ny * a1, x1 + nx * a1, y1 + ny * a1, al, al, al, k); } };
      const steps = 6, P = [A], dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx * asp, dy) || 1; for (let i = 1; i < steps; i++) { const k = i / steps, j = (Math.random() - 0.5) * 0.16 * L + (i % 2 ? 1 : -1) * 0.055 * L; P.push([A[0] + dx * (k + (Math.random() - 0.5) * 0.05) - (dy / L / asp) * j, A[1] + dy * k + (dx * asp / L) * j]); } P.push(B);
      ribbon(P, 0.02, 0.013, 0.3, 0); ribbon(P, 0.0065, 0.0035, 1, 1); const f = P[2 + (Math.random() * 2 | 0)], s = Math.random() < 0.5 ? 1 : -1; ribbon([f, [f[0] + s * 0.05 / asp, f[1] - 0.06], [f[0] + s * 0.035 / asp, f[1] - 0.085], [f[0] + s * 0.12 / asp, f[1] - 0.17]], 0.004, 0.001, 0.9, 1);
      for (let i = 0; i < 8; i++) { const b = (i / 8) * 6.283 + 0.2, r = i % 2 ? 0.05 : 0.11, w = 0.0085; tri(B[0] + Math.cos(b) * r / asp, B[1] + Math.sin(b) * r, B[0] - Math.sin(b) * w / asp, B[1] + Math.cos(b) * w, B[0] + Math.sin(b) * w / asp, B[1] - Math.cos(b) * w, 0, 1, 1, 2.4); }
      g.setDrawRange(0, n); g.attributes.position.needsUpdate = g.attributes.aA.needsUpdate = true;
    };
    return { mesh: m, u, draw };
  }

  const quads = (n, seed = 1) => { const g = new THREE.InstancedBufferGeometry(), r = new Float32Array(n * 4); let s = seed * 7919; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647); for (let i = 0; i < r.length; i++) r[i] = rnd(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('aR', new THREE.InstancedBufferAttribute(r, 4)); g.instanceCount = n; return g; };
  const flat = (g, uniforms, vertexShader, fragmentShader) => { const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms, transparent: true, depthWrite: false, toneMapped: false, vertexShader, fragmentShader })); m.frustumCulled = false; return m; };
  /** Salt water going past sideways: bright flecks, and thin veils of it. */
  function makeSpray() {
    return flat(quads((G.quality === 'low' ? 60 : 100) * (S.rain ? 3 : 1), 3), { uL: { value: S.rain ? 5 : 1 }, uP: { value: 0 }, uAt: { value: new THREE.Vector3() }, uGo: { value: new THREE.Vector3() }, uDir: { value: new THREE.Vector3(1, 0, 0) }, uCol: { value: new THREE.Color(SET.spray) }, uK: { value: 1 } },
      `attribute vec4 aR; varying vec2 vQ; varying float vA, vP; uniform vec3 uAt, uGo, uDir; uniform float uK, uL, uP;
       void main(){ vP = step(uL > 2. ? .97 : .74, aR.w); vec3 s = vec3(15., 6.5, 13.), q = mod(aR.xyz * s + uGo * mix(1., .45, vP) * (.75 + .5 * aR.x), s) - s * .5, p = uAt + q; p.y += sin(uGo.x * .8 + aR.z * 20.) * .15;
         vec4 v = viewMatrix * vec4(p, 1.), d = viewMatrix * vec4(uDir, 0.); vec2 a = normalize(d.xy + 1e-4), b = vec2(-a.y, a.x); vQ = position.xy; vec2 sz = mix(vec2((.05 + .11 * aR.y) * uL, (.0045 + .004 * aR.z) * (uL > 2. ? .5 : 1.)), vec2(1.7, .55) * (.6 + aR.z), vP); sz.y = max(sz.y, -v.z * uP);   // never thinner than a dot of the screen, or it falls to pieces
        
         v.xy += a * position.x * sz.x + b * position.y * sz.y; float e = (1. - smoothstep(.34, .5, abs(q.x) / s.x)) * (1. - smoothstep(.32, .5, abs(q.y) / s.y)) * smoothstep(2. + .4 * uL, 4.3 + .7 * uL, -v.z); vA = e * mix(.5, .07, vP) * uK; gl_Position = projectionMatrix * v; }`,
      'varying vec2 vQ; varying float vA, vP; uniform vec3 uCol; void main(){ float l = length(vQ), a = vA * mix(step(l, 1.), smoothstep(1., .1, l), vP); if (a < .004) discard; gl_FragColor = vec4(uCol, a);\n#include <colorspace_fragment>\n}');
  }
  /** A sea breaking on the pier below, painted the way the sky's clouds are, in rounds that run together. Every tongue of water is a string of them thrown up one after another, drawn out
      long while they fly and slim at the head. One dark edge goes round the lot; then each tongue gets its shade and its light, back to front. Falling, the strings part into drops. */
  function makePlume() {
    const low = G.quality === 'low', T = low ? 8 : 13, K = low ? 8 : 10, drops = low ? 18 : 40, N = T * K, n = N * 3 + drops, g = quads(n, 9), J = new Float32Array(n * 4), R = g.attributes.aR.array, r0 = R.slice(0, N * 4); let i = 0;
    const put = (j, k, coat) => { const o = (j * K + k) * 4; R.set(r0.subarray(o, o + 4), i * 4); J.set([(((j * 3) % T) / (T - 1)) * 2 - 1 + (r0[j * 4 + 2] - 0.5) * 0.24, k / (K - 1), coat, r0[j * 4 + 1]], i++ * 4); };
    for (let j = 0; j < T; j++) for (let k = 0; k < K; k++) put(j, k, 0); for (let j = 0; j < T; j++) for (const coat of [1, 2]) for (let k = K - 1; k >= 0; k--) put(j, k, coat);
    for (; i < n; i++) J.set([R[i * 4] * 2 - 1, 0, 3, R[i * 4 + 1]], i * 4); g.setAttribute('aJ', new THREE.InstancedBufferAttribute(J, 4));
    return flat(g, { uAt: { value: new THREE.Vector3() }, uSide: { value: new THREE.Vector3(1, 0, 0) }, uT: { value: 9 }, uW: { value: new THREE.Vector3() } },
      `#define GAP ${(1.35 / (K - 1)).toFixed(4)}
       attribute vec4 aR, aJ; varying vec2 vQ; varying vec3 vC; uniform vec3 uAt, uW, uSide; uniform float uT;   // GAP: how far a round must reach to run into the next one
       void main(){ float fan = aJ.x, s = aJ.y, coat = aJ.z, q = aJ.w, drop = step(2.5, coat); vec3 vel = uSide * fan * (2.1 + q) + vec3(0., (9.3 - 2.6 * fan * fan + (q - .4) * 2.4 + drop * (aR.z - .15) * 1.8) * (1. - .13 * s), 0.);
         float t = uT - abs(fan) * .1 - q * .08 - drop * .04, len = .36 + .2 * q, tau = max(0., t - s * len); vec3 p = uAt + uSide * fan * .8 + vel * tau - vec3(0., 4.7, 0.) * tau * tau + uW * tau * tau + (uSide * (aR.x - .5) + vec3(0., aR.y - .5, 0.)) * mix(.05, .36, s) * (1. - drop);
         float r = mix(.075 + .05 * q, .32, s) * (.82 + .36 * aR.z); r = mix(r * (1. - smoothstep(.72 + .45 * aR.w - .14 * s, 1.24 + .55 * aR.w - .2 * s, t)), (.014 + .036 * aR.w * aR.w) * (1. - smoothstep(1.3, 1.85, t)), drop) * smoothstep(0., .2, t);
         vec3 d = vel - vec3(0., 9.4, 0.) * tau + uW * 2. * tau; vec4 v = viewMatrix * vec4(p, 1.); vec2 a = normalize((viewMatrix * vec4(d, 0.)).xy + 1e-4); float v0 = length(d), hold = 1. - smoothstep(.78, 1.12, t + .3 * (aR.w - .5)); vQ = position.xy;
         vec2 z = vec2(mix(max(r * (1.05 + .03 * v0), v0 * len * GAP * hold * smoothstep(0., .06, r)), r * (1. + .1 * v0), drop), r) + (coat < .5 ? .02 : 0.) * step(.01, r); if (coat > 1.5 && coat < 2.5) { z *= vec2(.93, .7); v.xy += vec2(-.2, .06) * r + a * r * .1; }
         v.xy += a * position.x * z.x + vec2(-a.y, a.x) * position.y * z.y; vC = coat < .5 ? vec3(.24, .42, .49) : coat < 1.5 ? vec3(.60, .77, .80) : vec3(.93, .975, .955); gl_Position = r < .004 ? vec4(2., 2., 2., 1.) : projectionMatrix * v; }`,
      'varying vec2 vQ; varying vec3 vC; void main(){ float l = length(vQ), a = 1. - smoothstep(1. - fwidth(l) * 1.4, 1., l); if (a < .01) discard; gl_FragColor = vec4(vC, a); }');
  }
  /** The lamp's own glow, seen from across the water. */
  function makeLamp(colour) {
    const g = new THREE.PlaneGeometry(2, 2), m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { uK: { value: 0 }, uC: { value: new THREE.Vector3(...[16, 8, 0].map((b) => ((colour >> b) & 255) / 255)) } }, transparent: true, depthWrite: false, depthTest: false, toneMapped: false, blending: THREE.AdditiveBlending,
      vertexShader: 'varying vec2 vQ; uniform float uK; void main(){ vQ = position.xy; vec4 p = modelViewMatrix * vec4(0., 0., 0., 1.); p.xy += position.xy * (9. + 5. * uK); gl_Position = projectionMatrix * p; }',
      fragmentShader: 'varying vec2 vQ; uniform float uK; uniform vec3 uC; void main(){ float l = length(vQ); if (l > 1.) discard; float a = pow(1. - l, 2.4) * (.55 + .45 * uK) + smoothstep(.17, .12, l) * .8 + smoothstep(.05, .0, abs(vQ.y)) * pow(1. - l, 3.) * .5; gl_FragColor = vec4(uC * a, 1.); }' })); m.frustumCulled = false; m.renderOrder = 3; return m;
  }
  /** Something with a crown of rods, a very long way off, that the storm goes round. */
  function makeBird() {
    const rig = makeOmen('halcyr', { quality: 'low', lite: true }), dark = new THREE.MeshBasicMaterial({ fog: false, transparent: true, opacity: 0 }), veil = new THREE.MeshBasicMaterial({ fog: false, transparent: true, opacity: 0, side: THREE.DoubleSide }), lit = new THREE.MeshBasicMaterial({ fog: false, transparent: true, opacity: 0, color: 0xc8fff2, side: THREE.DoubleSide, depthWrite: false });
    const skins = [], off = []; rig.root.traverse((o) => { if (o.isSprite || (o.isMesh && (!o.isSkinnedMesh || o.userData.isOutline))) off.push(o); else if (o.isSkinnedMesh) { skins.push(o); o.castShadow = false; } }); if (skins[3]) off.push(skins[3]); // body, panes, cracks, eyes, tail
    const own = skins.map((o) => o.material), shade = skins.map((o, i) => (i === 0 ? dark : i === 2 ? lit : veil)), dress = (m) => { skins.forEach((o, i) => { o.material = m[i]; }); for (const o of off) o.visible = false; }; dress(shade); rig.root.visible = false;
    // he colours his own body as he moves: hand it back to him for that, and put the shadow on again to be drawn
    return { rig, own, dark, veil, lit, t: -7, len: 11, way: 1, update(dt) { dress(own); rig.update(dt); dress(shade); } };
  }

  /* ---------------------------------------------------------------- camera */
  /** Where to stand so that the traveller and the tower land where the page wants them. */
  function solve(m) {
    const A = cam.aspect, tall = m.feet - m.head, e = m.eye ?? 0.45, up = TALL * e, Q = TALL / tall, hy = m.feet - e * tall; let T = m.lens;
    if (!T) T = clamp(((SET.tip - S.foot.y - up) / Math.max(0.05, hy - m.tip) - Q) / S.far, Q / SET.room, 1.9);
    const back = Q / T, side = (m.tower - m.x) * A * Q, hx = m.lens ? m.x : m.tower + side / ((S.far + back) * T * A); return { back, side: m.lens ? 0 : side, up, T, hx, hy, veer: m.veer || 0 };
  }
  function aim(a, b, k) {
    const m = {}; for (const q in a) m[q] = lerp(a[q], b ? b[q] : a[q], k); const live = still() ? 0 : 1, d = S.t * 0.23, come = live * (1 - part(S.t, 0, 6.5)) * (1 - k), go = S.out < 0 ? 0 : live * part(S.out, 0, 1);
    const cs = Math.cos(m.veer), sn = Math.sin(m.veer), f = v1.copy(S.F).multiplyScalar(cs).addScaledVector(S.R, sn), rx = -f.z, rz = f.x, back = m.back * (1 + (cam.aspect < 1 ? 0.24 : 0.06) * come - 0.2 * go), side = m.side + Math.sin(d) * 0.13 * live * (1 - 0.8 * k);
    cam.position.set(S.foot.x - f.x * back + rx * side, S.foot.y + m.up + 0.3 * come + Math.sin(d * 0.7 + 1) * 0.04 * live, S.foot.z - f.z * back + rz * side); v2.copy(cam.position).add(f); cam.up.set(0, 1, 0); cam.lookAt(v2);
    const W = 1000 * cam.aspect, H = 1000; cam.fov = Math.atan(m.T / 2) * 114.592; cam.setViewOffset(W, H, (0.5 - m.hx) * W, (0.5 - m.hy) * H, W, H); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); (S.axis ||= new THREE.Vector3()).copy(f); S.m = m;
  }
  const show = (p, out) => { v2.copy(p).project(cam); out[0] = v2.x; out[1] = v2.y; return out; };

  /* ---------------------------------------------------------------- one frame */
  function before(dt) {
    if (!S) return; S.t += dt; const M = S.marks.menu || { x: 0.33, feet: 0.72, head: 0.44, tower: 0.64, tip: 0.18, mate: 0.5, wind: 1, step: -0.55 }, J = S.marks.join || { x: 0.5, feet: 0.66, head: 0.24, lens: 1, gap: 0.46 };
    const goal = S.page === 'join' ? 1 : 0; S.k = still() ? goal : clamp(S.k + Math.sign(goal - S.k) * dt / 1.25); if (Math.abs(S.k - goal) < dt) S.k = goal; const k = ease(S.k);
    const st = M.step || 0; if (S.step !== st) { S.step = st; const fx = SET.at.x - SET.at.uz * st, fz = SET.at.z + SET.at.ux * st; v2.set(fx, SET.high, fz); S.low = SET.firm ?? G.world.resolve(v2, 0.2, -1).ground; const f = footing(fx, fz, 0.17, 0.24); S.foot.set(f.x, f.y, f.z); if (S.kin) S.kin.at = null; }
    const gap = ((J.gap ?? 0.46) * cam.aspect * TALL) / Math.max(0.1, J.feet - J.head) / 2, mid = clamp(st + (S.look === 'A' ? gap : -gap), -0.9, 0.9) - st, near = solve(J), wideView = solve(M); near.side = mid; if (S.out >= 0) S.out += dt; aim(wideView, S.k > 0 ? near : null, k);   // the one who was here turns round where they stand; the other walks up beside them. Once a journey is chosen, the lens leans in toward the tower

    // wind: a steady lean with gusts in it, and one hard shove after every strike
    S.wind = M.wind ?? 1; S.whip = Math.max(0, S.whip - dt * 0.8); const t = S.t, g = S.gust = 0.72 + 0.2 * Math.sin(t * 0.83) + 0.13 * Math.sin(t * 1.97 + 1) + 0.55 * S.whip * (1 - k * 0.6), away = S.wind;
    const R = v1.set(-S.axis.z, 0, S.axis.x), cx = -S.axis.x, cz = -S.axis.z, toCam = Math.atan2(cx, cz);
    for (const id of ['A', 'B']) {
      const own = id === S.look; if (!own && S.k === 0) { if (S.people[id]) S.people[id].root.visible = false; S.shade[id === 'A' ? 0 : 1].visible = false; continue; } const h = person(id), s = id === 'A' ? -1 : 1, on = S.pick === id ? 1 : 0; h.root.visible = true; h._on = (h._on ?? 0) + (on - (h._on ?? 0)) * Math.min(1, dt * 7); const fwd = 0.24 * h._on, wide = mid + s * gap * (1 - fwd / near.back);   // the chosen one steps up, without drifting off its name
      const mx = S.foot.x + R.x * wide + cx * fwd, mz = S.foot.z + R.z * wide + cz * fwd, ox = own ? S.foot.x : mx + R.x * s * 2.4, oz = own ? S.foot.z : mz + R.z * s * 2.4, q = part(S.k, 0, 0.92);
      const px = h.root.position.x, pz = h.root.position.z; { const x = lerp(ox, mx, q), z = lerp(oz, mz, q); h.root.position.set(x, own && !S.k ? S.foot.y : under(x, z), z); if (pz === 0) h.lift_ = h.root.position.y; h.lift_ += (h.root.position.y - h.lift_) * (own && !S.k ? 1 : Math.min(1, dt * 9)); h.root.position.y = h.lift_; shade(id === 'A' ? 0 : 1, x, h.lift_, z, 0.34, 0.31, 0.62); } const pace = S.k > 0 && S.k < 1 ? Math.hypot(h.root.position.x - px, h.root.position.z - pz) / Math.max(dt, 1e-3) : 0;
      const nap = own && S.doze > 0 && S.page !== 'join' && !S.k; if (h.nap !== nap) { h.nap = nap; h.setExpression?.(nap ? 'asleep' : null); S.tails[id].o.visible = !nap; } /* the long coat is cut for standing: sitting, the short one under it does */
      if (!h._busy) { const want = nap ? 'sleepsit' : pace > 0.35 ? 'walk' : 'idle'; h.pace = pace; h.play(want); } const face = toCam - s * 0.16, start = own ? S.yaw + (S.doze ? NAP * (Math.sign((M.mate ?? 1) - M.x) || 1) * -1 : 0) : Math.atan2(-R.x * s, -R.z * s); h.root.rotation.y = turn(start, face, part(S.k, own ? 0.1 : 0.62, own ? 0.75 : 1), own ? ((M.mate ?? 1) > M.x ? -1 : 1) : 0);
      if (nap) h.lookAt?.(null); else if (k < 0.3) h.lookAt?.(S.tower); else h.lookAt?.(v2.copy(cam.position)); const blow = away * Math.cos(h.root.rotation.y - toCam - Math.PI);   // the wind keeps its side of the picture whichever way they face
      h.flow = 0.34 * g; h.blow = blow * 0.5 * g; h.update(dt); S.tails[id].update(dt, blow, clamp(0.34 + 0.72 * g, 0, 1.35) * lerp(1, 0.62, k));
    }
    if (S.mate) { // the omen stands beside them on the stone, or hangs in the air at their shoulder; half turned to its person, so that there is a face to see. It watches the tower, looks up at them now and then, and jumps when the thunder comes
      const o = S.mate, q = S.kin, side = Math.sign((M.mate ?? 1) - M.x) || 1, nap = S.doze > 0 && S.page !== 'join' && !S.k, look = !nap && Math.sin(t * 0.37) > 0.55 && k < 0.05 ? 1 : 0; if (S.napped !== nap) { S.napped = nap; o.play(nap ? 'sleep' : 'idle'); } S.glance = (S.glance || 0) + (look - (S.glance || 0)) * Math.min(1, dt * 2.6); let mx, my, mz, h0;
      if (q.wing && !(nap && q.wing[0] < 1.5)) { const [span, mid0] = q.wing, far = Math.max(0.12, wideView.back * (span / 1.45 - 1)), z = (wideView.back + far) / wideView.back, off = wideView.side + (side * Math.max(0.84, 0.3 + Math.min(1.45, span) / 2) - wideView.side) * z; mx = S.foot.x + S.R.x * off + S.F.x * far; mz = S.foot.z + S.R.z * off + S.F.z * far; h0 = S.foot.y; my = S.foot.y + wideView.up + (1.2 - wideView.up) * z - mid0 * o.root.scale.x + (0.05 * Math.sin(t * 1.1) + 0.025 * Math.sin(t * 2.3 + 1)) * z; mx += S.R.x * 0.05 * Math.sin(t * 0.7) * z; mz += S.R.z * 0.05 * Math.sin(t * 0.7) * z; }
      else { if (!q.at || q.lain !== nap) { q.lain = nap; const off = side * (Math.max(0.9, 0.42 + q.half * (q.half > 0.5 ? 1.4 : 1.2)) + (nap ? 0.1 : 0)), on = nap ? 0.5 : 0.06; /* asleep, a little further back: somebody's legs lie in front */ q.at = footing(S.foot.x + S.R.x * off + S.F.x * on, S.foot.z + S.R.z * off + S.F.z * on, Math.min(0.42, q.half * 0.8), 0.12); } ({ x: mx, y: my, z: mz } = q.at); h0 = my; }
      const big = q.half > 0.62, jx = big ? mx + S.R.x * side * 4 : S.foot.x + R.x * mid + cx * 0.22, jz = big ? mz + S.R.z * side * 4 : S.foot.z + R.z * mid + cz * 0.22, jy = big ? my : under(jx, jz, 0.2), p = o.root.position; p.set(lerp(mx, jx, k), lerp(my, q.wing && !big ? jy + 0.25 + 0.05 * Math.sin(t * 1.1) : jy, k), lerp(mz, jz, k)); o.root.visible = !big || k < 0.7;   // two people and a log to sign: there is no room for a big one, who steps out of the picture
      const to = S.pick ? (S.pick === 'A' ? -1 : 1) * 0.55 : 0; S.nod = (S.nod || 0) + (to - (S.nod || 0)) * Math.min(1, dt * 5); o.root.rotation.y = turn(S.yaw + side * (nap ? Math.max(1.9, FACE[o.id] || 0) : (FACE[o.id] ?? (big ? 0.35 : 1.1)) + (big ? 0.25 : 0.5) * S.glance), toCam - S.nod, part(S.k, 0.1, 0.8), side); o.update(dt); const wd = Math.min(0.8, q.half * 1.15); if (o.root.visible && (!q.wing || q.wing[0] < 1.5)) shade(2, p.x, q.wing ? under(p.x, p.z) : lerp(h0, jy, k), p.z, wd, wd, q.wing ? 0.3 : 0.6); else S.shade[2].visible = false;
    }
    weather(dt, k);
  }

  function shade(i, x, y, z, rx, rz, k) { const m = S.shade[i]; m.visible = true; m.position.set(x, y + 0.015, z); m.scale.set(rx, 1, rz); m.material.uniforms.uK.value = k; }

  function weather(dt, k) {
    const f = soft(), asp = cam.aspect;
    // now and then the whole cloud bank lights from inside; every so often one runs down through the name and finds the tower
    if ((S.sheet -= dt) <= 0) { S.sheet = 3.2 + Math.random() * 4.5; S.far1 = S.calm ? 0.22 : 0.5 + Math.random() * 0.3; S.sky?.uBolt?.value?.set?.(0.02 + Math.random() * 0.12, Math.random()); if (S.t > 3 && !S.calm && Math.random() < 0.5) G.audio?.sfx('thunder', { vol: 0.16, pitch: 0.7 }); }
    if (k < 0.02 && S.out < 0 && (S.next -= dt) <= 0) { S.next = 11 + Math.random() * 7; S.charge = 0; api.onStrike?.(S.hits); }
    if (S.charge >= 0 && (S.charge += dt) >= (S.hits ? STRIKE : STRIKE * 0.68)) { S.charge = -1; hit(); }
    S.far1 = Math.max(0, S.far1 - dt * 1.7); S.flash = Math.max(0, S.flash - dt * (f ? 0.5 : 1.9)); const b = S.bolt.u, age = 1 - S.flash; b.uB.value = f ? 0 : (age > 0.1 && age < 0.2 ? 0.4 : 1) * clamp((S.flash - 0.3) * 2.2); b.uS.value = clamp(S.flash * 1.25) * (f ? 0.6 : 1); S.bolt.mesh.visible = b.uB.value > 0.01 || b.uS.value > 0.01;
    for (let i = S.rings.length - 1; i >= 0; i--) if ((S.rings[i][0] -= dt) <= 0) { const [, fn] = S.rings.splice(i, 1)[0]; fn(); }
    if (S.lamp) { const was = S.pulse; S.pulse = Math.max(0, (S.pulse || 0) - dt * 0.9); const b = G.world.group.getObjectByName('beam'), facing = b ? Math.pow(Math.abs(Math.cos(b.rotation.y - Math.atan2(S.F.x, S.F.z))), 24) : 0; S.lamp.material.uniforms.uK.value = clamp(Math.max(facing, ease(S.pulse)) * (soft() ? 0.5 : 1)); SET.answer?.(S, was); }
    // spray, and the sea coming up past the edge
    const w = S.spray.material.uniforms, bl = -S.wind * S.gust; v1.set(-S.axis.z, 0, S.axis.x); w.uAt.value.copy(S.foot).addScaledVector(S.axis, 2.5); w.uAt.value.y += 1.6; w.uDir.value.copy(v1).multiplyScalar(bl).addScaledVector(S.axis, -0.35); w.uDir.value.y = 0.16; if (S.rain) { w.uDir.value.multiplyScalar(0.16); w.uDir.value.y = -1; } w.uGo.value.addScaledVector(w.uDir.value, dt * (S.rain ? 11 : 7.5)); if (S.rain) w.uP.value = (S.m.T / (G.renderer.domElement.height || 720)) * 0.62; w.uK.value = (0.7 + 0.5 * S.gust) * (S.doze ? 0.2 : 1);
    if (S.plume) { const p = S.plume.material.uniforms; p.uT.value += dt; if ((S.wave = (S.wave ?? 1.6) - dt) <= 0) { S.wave = 6.5 + Math.random() * 4; p.uT.value = 0; const m = S.m, fw = 4.6 + Math.random() * 1.4, x = k > 0.5 ? 0.3 + Math.random() * 0.5 : S.wind > 0 ? 0.06 + Math.random() * 0.14 : 0.9 + Math.random() * 0.08; p.uAt.value.copy(S.foot).addScaledVector(S.axis, fw).addScaledVector(v1, (x - m.hx) * asp * m.T * (m.back + fw) + m.side); p.uAt.value.y -= 4.3; if (S.t > 1) G.audio?.sfx('wave', { vol: 0.3 }); } p.uSide.value.copy(v1); p.uW.value.copy(v1).multiplyScalar(bl * 1.3); S.plume.visible = p.uT.value < 2; }
    // Halcyr, crossing
    if (!S.bird) return; const d = S.bird; d.t += dt; const on = d.t > 0 && d.t < d.len && !still(); d.rig.root.visible = on;
    if (on) {
      const u = d.t / d.len, m = S.m, [x0, x1, y] = S.marks.menu?.air || [-0.15, 1.15, 0.27], x = d.way > 0 ? lerp(x0, x1, u) : lerp(x1, x0, u), D = 300, big = (0.17 * D * m.T) / 9, o = d.rig.root; o.scale.setScalar(big);
      o.position.copy(cam.position).addScaledVector(S.axis, D).addScaledVector(v1, D * (x - m.hx) * asp * m.T); o.position.y += D * (m.hy - y - 0.025 * Math.sin(u * 5)) * m.T - 2.6 * big; o.rotation.y = Math.atan2(v1.x * d.way, v1.z * d.way) - d.way * 0.4; o.rotation.z = -d.way * 0.1;
      const a = part(u, 0, 0.12) * (1 - part(u, 0.88, 1)); d.dark.opacity = a; d.veil.opacity = a * 0.8; d.lit.opacity = a * clamp(0.1 + S.far1 * 1.3 + S.flash); d.update(dt * 0.42); if (d.t > 1.6 && d.t - dt <= 1.6) G.audio?.cry('halcyr', { vol: 0.14, pitch: 0.8 });
    } else if (d.t >= d.len) { d.t = -20 - Math.random() * 14; d.way = -d.way; }
  }
  function hit() {
    S.hits++; if (S.lamp) S.pulse = 1; if (S.calm) { S.rings.push([1.4, () => G.audio?.sfx(S.sound, { vol: 0.16 })]); return; }          // nothing strikes a lit lamp: it answers instead
    S.flash = soft() ? 0.35 : 1; const B = show(S.tower, [0, 0]), from = S.marks.menu?.from; S.bolt.draw(from ? [from[0] * 2 - 1, 1 - from[1] * 2] : [B[0] + 0.5, 1.2], B, cam.aspect); S.sky?.uBolt?.value?.set?.(0.035, Math.random()); S.far1 = 0.6;
    S.rings.push([0.35, () => { S.whip = 1; }], [0.85, () => { G.audio?.sfx('thunder', { vol: 0.55 }); if (S.hits % 2 && S.page === 'menu') { S.mate?.play('happy'); if (S.mate) G.audio?.cry(S.mate.id, { vol: 0.3 }); } }], [2.3, () => G.audio?.sfx('bells', { vol: 0.16 })]);
  }

  /** A land whose evening is good as it is: only the lightning is ours. */
  function flare() {
    const f = S.flash * (soft() ? 0.35 : 1); if (S.sky?.uFlash) S.sky.uFlash.value = soft() ? Math.max(f, S.far1 * 0.3) * 0.4 : Math.max(f, S.far1); if (!f) return;
    if (S.sun) S.sun.intensity *= 1 - 0.3 * f; if (S.hemi) { S.hemi.color.lerp(c2.set(WHITE), f * 0.6); S.hemi.intensity *= 1 + 0.6 * f; } toonUniforms.uRimColor.value.lerp(c2.set(WHITE), Math.min(1, f * 1.4)); toonUniforms.uRimPower.value += 1.6 * f;
  }
  /** Storm light. The island paints its own sky and lamps every frame; this goes over the top. */
  function after() {
    if (!S) return; if (!SET.own) return flare(); const w = 0.5 - 0.5 * Math.cos((Math.min(S.t, 50) / 50) * Math.PI), mix = (n) => (S.calm ? c1.copy(tint[n][2]) : c1.copy(tint[n][0]).lerp(tint[n][1], w)), f = S.flash * (soft() ? 0.35 : 1), put = (u, n) => u?.[n]?.value, sky = S.sky, sea = S.sea, fog = G.scene.fog;
    for (const [u, n] of [['uTop', 'top'], ['uMid', 'mid'], ['uHor', 'hor'], ['uLit', 'lit'], ['uShade', 'shade']]) put(sky, u)?.copy(mix(n)); if (sky?.uCover) sky.uCover.value = S.calm ? 0.18 : lerp(0.72, 0.95, w); if (sky?.uStars) sky.uStars.value = S.calm ? 0.7 : 0; if (sky?.uFlash) sky.uFlash.value = soft() ? Math.max(f, S.far1 * 0.3) * 0.4 : Math.max(f, S.far1);
    if (S.sun) { S.sun.color.copy(mix('light')); S.sun.intensity = lerp(2.95, 2.5, w) * (1 - 0.35 * f); } if (S.hemi) { S.hemi.color.copy(mix('hs')).lerp(c2.set(WHITE), f * 0.7); S.hemi.groundColor.copy(mix('hg')); S.hemi.intensity = lerp(1.35, 1.2, w) * (1 + 0.75 * f); }
    toonUniforms.uRimColor.value.copy(mix('rim')).lerp(c2.set(WHITE), Math.min(1, f * 1.4)); toonUniforms.uRimPower.value = 0.85 + 2 * f;
    if (sea) { put(sea, 'uSea')?.copy(mix('sea')); put(sea, 'uFogColor')?.copy(mix('fog')); put(sea, 'uFogNF')?.set(46, 560); put(sea, 'uSkyTint')?.copy(mix('mid')); if (sea.uGust) sea.uGust.value = 1.2 + S.gust; }
    if (fog) { fog.color.copy(mix('fog')); fog.near = 46; fog.far = 560; } S.bird.dark.color.copy(mix('shade')).multiplyScalar(0.8); S.bird.veil.color.copy(S.bird.dark.color).lerp(c2.set(WHITE), 0.05 + 0.2 * f);
  }

  function close() {
    if (!S) return; const s = S; S = null; for (const q of Object.values(s.tails)) q.dispose(); for (const h of Object.values(s.people)) h.dispose(); s.mate?.dispose(); for (const o of s.stones || []) { o.removeFromParent(); o.geometry.dispose(); }
    if (s.bird) { s.bird.rig.dispose(); s.bird.own.forEach((m) => m.dispose()); } for (const m of [s.bolt.mesh, s.spray, s.plume, s.lamp, ...s.shade].filter(Boolean)) { m.geometry.dispose(); m.material.dispose(); } s.group.removeFromParent();
    for (const o of s.hidden) o.visible = true; const w = G.world; w.props?.setCollectiblesVisible?.(true); if (s.shard >= 0) w.props?.setShard?.(s.shard, true); SET.undress?.(w); w.setBeacon(false); w.setWeather(G.state.weather || 'clear', true); w.setTime(G.state.time); cam.clearViewOffset(); cam.fov = 52; cam.updateProjectionMatrix();
  }
  const api = {
    open, close, before, after, onStrike: null, get active() { return !!S; }, get focus() { return S?.foot; }, get state() { return S; },
    place(m) { if (S) Object.assign(S.marks, m, m.menu && SET.menu && { menu: SET.menu(m.menu) }); }, page(p) { if (S) { S.page = p; S.pick = p === 'join' ? S.pick || S.look : null; } },
    look(v) { if (!S || S.pick === v) return; S.pick = v; const h = person(v); h._busy = true; h.play('ring').then(() => { h._busy = false; }); G.audio?.sfx('bell', { vol: 0.5, pitch: v === 'A' ? 1 : 1.12 }); },
    leave() { if (S) { S.out = 0; S.whip = 1; } },
    /** One hidden frame with everything in it, so nothing has to be compiled once the curtain is up. */
    prime() { if (!S) return; person(S.look === 'A' ? 'B' : 'A'); before(1 / 60); G.world.update(1 / 60, cam, S.foot); after(); for (const h of Object.values(S.people)) h.root.visible = true; if (S.bird) S.bird.rig.root.visible = true; if (S.plume) S.plume.visible = true; S.bolt.mesh.visible = true; G.renderer.render(G.scene, cam); S.t = 0; },
  };
  return api;
}
