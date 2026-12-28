// What the builders of Tapersea are handed: the isle's batches, with materials for a city where it always rains. Slate, brick, stained plaster, black boards, cobbles and wax,
// all wet, all in one shader (the paint id rides in the colour's alpha). Windows, lanterns and flames are instanced by the hundred.
import * as THREE from 'three';
import { toon } from '../core/toon.js';
import { Batch, Lines, patch, nearFade, thin, clamp, fadingInk, STRATA, COURSED, FLAGS, LEAF } from '../world/util.js';
import { between, seeThrough } from '../vitrine/kit.js';
import { createWindows, createLanterns, createFlames } from './lights.js';

/** Paint ids. STRATA .25, COURSED .7, FLAGS .8 and LEAF .875 are the isle's; 1 is plain paint. */
export const SLATE = 0.15, PLASTER = 0.38, BRICK = 0.5, BOARDS = 0.62, WAX = 0.94, PIGEON = 0.98, /* dressed stone, every block alike */ ASHLAR = 0.735;
export { STRATA, COURSED, FLAGS, LEAF };

/** Few and wide chunks: the sieve leaves out what is small, far or behind you part by part, so all a chunk costs is a call. City, Candle, and the fen with the Drain in it. */
class City extends Batch { bucket(x, z, layer = 'main') { const k = x < 50 && z > -12 ? (layer === 'main' && x > -8 ? 1 : 0) : x > 50 && z > -20 ? 2 : 3; return super.bucket((k + 0.5) * this.cell, 1, k === 3 && layer === 'detail' ? 'mid' : layer); } }
/** Posts, rails and stairs: one chunk for the city, one for the rest. */
class Slim extends Batch { bucket(x, z) { return super.bucket((x < 50 && z > -12 ? 0.5 : 1.5) * this.cell, 1, 'mid'); } }
/** How small a thing may get before it is left out, for the sieve (js/world/util.js): what js/tapersea/index.js hands to sift(), by quality and layer. The city is crowded and most of it hides behind the rest. */
export const FINE = {
  low: { main: { part: 0.011, line: 0.024, inked: 40, cast: 9, round: 0 }, mid: { part: 0.017, line: 0.03, inked: 24, cast: 9, round: 0 }, detail: { part: 0.024, line: 0.04, inked: 14, cast: 9, round: 0, upto: 24 } },
  med: { main: { part: 0.006, line: 0.036, inked: 34, cast: 0.6, round: 22 }, mid: { part: 0.0095, line: 0.032, inked: 26, cast: 0.6, round: 14 }, detail: { part: 0.0135, line: 0.036, inked: 16, cast: 9, round: 0, upto: 38 } },
  high: { main: { part: 0.003, line: 0.006, inked: 150, cast: 0.15, round: 44 }, mid: { part: 0.0036, line: 0.008, inked: 80, cast: 0.15, round: 40 }, detail: { part: 0.0055, line: 0.012, inked: 50, cast: 0.15, round: 36 } },
};
const PAINT = `
  vec3 an = abs(vNw), q = diffuseColor.rgb, warm = vec3(1., .52, .20); float vd = length(vViewPosition), id = vColor.a, flat_ = length(vNw.xz), wet = .10, glow = 0.; vec2 al = flat_ > .02 ? vec2(-vNw.z, vNw.x) / flat_ : vec2(1., 0.);
  float wu = dot(vP.xz, al), up = vP.y / max(.3, flat_); vec4 b = texture2D(uNoise, (an.y > .8 ? vP.xz : vec2(wu, up)) * .10), run = texture2D(uNoise, vec2(wu * .30, vP.y * .035)); // wu runs along a wall whichever way it faces, up runs up a slope, run is where the rain has run
  if (id > .91 && id < .97 || id > .99) { wu = an.x > an.z ? vP.z : vP.x; b = texture2D(uNoise, (an.y > .8 ? vP.xz : vec2(wu, vP.y)) * .10); run = b; } // round things have no one way along them
  float near = smoothstep(44., 14., vd);
  if (id < .2) { vec2 k = vec2(wu * 3.1, up * 4.0); float row = floor(k.y); k.x += .5 * mod(row, 2.) + .23 * fract(sin(row * 91.7) * 43.7); vec2 i2 = vec2(floor(k.x), row), f = fract(k); float r = fract(sin(dot(i2, vec2(12.9898, 78.233))) * 43758.5453), pw = vd * .004;
    q *= mix(1., .74 + .44 * r, .35 + .65 * near); q = mix(q, q * vec3(1.16, .92, 1.10), step(.82, fract(r * 17.))); q *= mix(1., mix(.52, 1., smoothstep(0., .16 + pw, f.y) * smoothstep(.0, .05 + pw, min(f.x, 1. - f.x))), near); q = mix(q, vec3(.075, .11, .055), smoothstep(.60, .72, b.r) * .55); wet = .34 + .5 * r * near; }
  else if (id < .31) { q *= mix(vec3(.70, .70, .78), vec3(1.12, 1.10, 1.06), smoothstep(.4, .62, b.g * .6 + fract(up * .8) * .4)); wet = .25; }
  else if (id < .45) { vec4 c = texture2D(uNoise, vec2(wu, vP.y * 1.3) * .035); float t = b.g * .55 + c.r * .45; q *= mix(vec3(1.06, 1.03, .98), vec3(.80, .78, .82), smoothstep(.42, .62, t)); q *= mix(vec3(.62, .60, .66), vec3(1.), smoothstep(.30, .52, run.r));
    if (t > .66) { vec2 k = vec2(wu * 2.6, vP.y * 6.); k.x += .5 * mod(floor(k.y), 2.); vec2 f = abs(fract(k) - .5); q = mix(vec3(.21, .055, .055), vec3(.10, .07, .075), smoothstep(.38, .45, max(f.x * .92, f.y))) * (.8 + .4 * fract(sin(dot(floor(k), vec2(12.9, 78.2))) * 43758.5)); } wet = .08; }
  else if (id < .56) { vec2 k = vec2(wu * 2.5, vP.y * 6.2); float row = floor(k.y); k.x += .5 * mod(row, 2.); vec2 i2 = vec2(floor(k.x), row), ab = abs(fract(k) - .5); float r = fract(sin(dot(i2, vec2(12.9898, 78.233))) * 43758.5453), pw = vd * .006;
    q *= mix(1., .76 + .46 * r, near); q = mix(q, q * vec3(.52, .50, .62), step(.86, fract(r * 23.)) * near); q = mix(q, q * vec3(.60, .66, .74) + .012, near * smoothstep(.43 - pw, .485 + pw, max(ab.x * .92 + .035, ab.y))); q *= mix(vec3(.58, .56, .66), vec3(1.04), smoothstep(.28, .56, run.r)); wet = .14; }
  else if (id < .66) { float k = vP.y * 4.4 + b.r * .25, row = floor(k), f = fract(k), r = fract(sin(row * 12.7 + floor(wu * .42 + row * .37) * 7.1) * 43.7); q *= mix(1., .72 + .56 * r, .4 + .6 * near); q *= mix(1., .55 + .45 * smoothstep(0., .14 + vd * .004, f), near); q *= .86 + .28 * texture2D(uNoise, vec2(wu * .05, vP.y * 1.1)).g; wet = .20; }
  else if (id < .75) { float ash = step(.72, id); vec2 k = vec2(wu * (1.05 - .25 * ash), vP.y * (1.9 - .3 * ash)) + (b.rg - .5) * .22 * (1. - ash); float row = floor(k.y); k.x += mix(fract(sin(row * 17.3) * 43.7) * 5., .5 * mod(row, 2.), ash); vec2 i2 = vec2(floor(k.x), row), fr = fract(k) - .5, ab = abs(fr); float r = fract(sin(dot(i2, vec2(12.9898, 78.233))) * 43758.5453), pw = vd * .0024;
    q *= mix(1., .82 + .34 * r, .35 + .65 * near); q *= 1. + near * (.12 * smoothstep(.18, .40, fr.y) - .12 * smoothstep(.18, .40, -fr.y)); q = mix(q, q * vec3(.52, .52, .62), near * smoothstep(.44 - pw, .50 + pw, max(ab.x + .02, ab.y - .02) + .22 * min(ab.x, ab.y) * (1. - ash))); q *= mix(vec3(.66, .66, .72), vec3(1.), smoothstep(.30, .54, run.r)); wet = .20; }
  else if (id < .84) { vec2 k = vP.xz * vec2(1.10, 1.25) + (b.rg - .5) * .16; float row = floor(k.y); k.x += .5 * mod(row, 2.); vec2 i2 = vec2(floor(k.x), row), ab = abs(fract(k) - .5); float r = fract(sin(dot(i2, vec2(12.9898, 78.233))) * 43758.5453), pw = vd * .004, pud = smoothstep(.54, .60, b.g * .6 + b.r * .4);
    q *= .82 + .30 * r; q *= mix(vec3(1.), vec3(.52, .52, .62), smoothstep(30., 10., vd) * (1. - pud * .8) * smoothstep(.44 - pw, .48 + pw, max(ab.x, ab.y))); q *= mix(1., .62, pud); wet = .30 + .15 * r + .55 * pud; }
  else if (id < .91) { float lu = an.x > an.z ? vP.z : vP.x, sk = vNw.y * .5 + .5, cl = smoothstep(44., 12., vd); vec4 l = texture2D(uNoise, vec2(lu * 1.1, vP.y * 1.3 + vP.x * .3) * .22), e = texture2D(uNoise, (an.y > .62 ? vP.xz : vec2(lu, vP.y)) * vec2(.62, .74) + l.rg * .05); q *= mix(vec3(.66, .76, .80), vec3(1.14, 1.12, .96), smoothstep(.40, .56, l.g * .6 + l.a * .15 + .25 * sk));
    q *= mix(vec3(1.), vec3(1.20, 1.17, 1.02), cl * smoothstep(.53, .56, e.g * .8 + e.a * .12 + sk * .10)); q *= mix(vec3(1.), vec3(.70, .78, .84), cl * smoothstep(.60, .63, e.b * .85 + (1. - sk) * .20)); /* single leaves, the way the isle paints them */ wet = .16; }
  else if (id < .97) { q *= mix(vec3(.90, .83, .80), vec3(1.05), smoothstep(.34, .60, b.g * .6 + texture2D(uNoise, vec2(wu * .5, vP.y * .12)).r * .4)); glow = .16; wet = .30; }
  else if (id < .99) { vec2 S = vec2(.46, .36), k = vec2(wu, vP.y) / S, i2 = floor(k), f = (fract(k) - .5) * S; float r = fract(sin(dot(i2, vec2(12.9898, 78.233))) * 43758.5453), edge = min(S.x * .5 - abs(f.x), S.y * .5 - abs(f.y)); wet = .03; // a wall of pigeonholes, each as deep as your arm
    if (edge > .022) { vec3 V = vP - cameraPosition; float dn = max(abs(dot(V, vNw)), .001); vec2 d = vec2(dot(V.xz, al), V.y) / dn * .34, o = f + d, h = S * .5 - .022; vec2 out_ = max(abs(o) - h, 0.); float t = max(out_.x / max(abs(d.x), 1e-4), out_.y / max(abs(d.y), 1e-4)); vec3 pap = mix(vec3(.80, .72, .54), mix(vec3(.62, .50, .32), vec3(.42, .10, .10), step(.93, r)), step(.6, fract(r * 13.))); vec2 at = f + d * clamp(1. - t, 0., 1.);
      if (t > 0.) q *= .42; else q = vec3(.045, .03, .028); vec2 e2 = f + d * .25; float full = (r > .22 ? S.y * (.25 + .6 * fract(r * 7.)) : 0.) - S.y * .5; if (e2.y < full && abs(e2.x) < h.x - .03 - .06 * fract(r * 5.)) q = pap * (.62 + .30 * step(.35, fract(e2.y * 46. + r))); q *= .62 + .6 * smoothstep(-.2, .16, -f.y + .1); } else q *= .9; q *= mix(1., .85, 1. - near); }
  else { q *= .90 + .18 * smoothstep(.36, .64, b.g); wet = .16; }
  float foot = vG + (b.g - .5) * .5; q *= mix(vec3(.60, .58, .68), vec3(1.), smoothstep(-.10, .7, foot)); // everything that stands on the ground gathers shade at its foot
  if (id > .3 && id < .8 && vG > -.6 && an.y < .6) q = mix(q, vec3(.045, .062, .035), smoothstep(.62, .20, foot * .8 + (b.r - .2)) * .55); // and moss, where the wall is always wet
  vec3 Vv = normalize(cameraPosition - vP), Rr = reflect(-Vv, normalize(vNw)); float Fr = pow(1. - abs(dot(Vv, normalize(vNw))), 3.), wk = wet * (.30 + .70 * uWet);
  totalEmissiveRadiance += mix(uFogColor, uSkyTint, clamp(Rr.y, 0., 1.)) * (Fr * .85 + .05 * max(vNw.y, 0.)) * wk; // the sky in every wet surface
  totalEmissiveRadiance += warm * uLight * exp(-max(vG, 0.) * .30) * (q * .42 + (Fr * .30) * wk) * smoothstep(-2., .5, vG); // and the lamplight that lies in the streets
  totalEmissiveRadiance += q * vec3(.46, .42, .62) * .15 * uLight; // a lit city never gets quite dark, not even on its roofs
  totalEmissiveRadiance += q * warm * glow * (.4 + .7 * uLight);
  q *= 1. - .22 * uWet * wet; diffuseColor.rgb = q;`;

export function createKit(G, U, phys, field, group, layout) {
  U.uLight ||= { value: 0 }; U.uWet ||= { value: 0 }; U.uAwake ||= { value: 1 };   // how brightly the lamps burn; whether the city is still up
  const solidWith = (key, extra) => patch(toon(0xffffff, { vertexColors: true, rim: 0.5 }), key, (s) => {
    for (const k of ['uNoise', 'uField', 'uRect', 'uPlayer', 'uWet', 'uLight', 'uFogColor', 'uSkyTint']) s.uniforms[k] = U[k];
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP, vNw; varying float vG; uniform sampler2D uField; uniform vec4 uRect;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvP = position; vNw = normal; vG = position.y - textureLod(uField, (position.xz - uRect.xy) * uRect.zw, 0.).r;'); // vG: height above the ground
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vP, vNw; varying float vG; uniform sampler2D uNoise; uniform float uWet, uLight; uniform vec3 uPlayer, uFogColor, uSkyTint;').replace('#include <color_fragment>', `#include <color_fragment>\n${extra}${PAINT}`);
  });
  const solidMat = solidWith('t-solid', ''), thinMat = solidWith('t-solidnear', nearFade()), slimMat = solidWith('t-slim', between('1.15', '.55'));
  const slimInk = (mat) => { const m = mat.clone(), k = mat.customProgramCacheKey; m.onBeforeCompile = (s, r) => { mat.onBeforeCompile(s, r); s.uniforms.uPlayer = U.uPlayer; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP = position;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vP; uniform vec3 uPlayer;').replace('#include <color_fragment>', '#include <color_fragment>\n' + between('1.5', '.9')); }; m.customProgramCacheKey = () => k.call(mat) + '-slim'; return m; };
  const clothMat = patch(toon(0xffffff, { vertexColors: true, rim: 0.3, side: THREE.DoubleSide }), 'cloth', (s) => {
    Object.assign(s.uniforms, { uTime: U.uTime, uGust: U.uGust });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aSway; uniform float uTime, uGust;')
      .replace('#include <begin_vertex>', 'vec3 transformed = position; { float ph = uTime * 2.6 + position.x * .9 + position.z * .7 + position.y * .8; transformed += aSway * vec3(.55 * sin(ph) + .35 * uGust, .18 * sin(ph * 1.7), .45 * cos(ph * .8)) * (.6 + .4 * uGust); }');
    thin(s);
  });
  const LIT = new THREE.Color(0xffb75c), OUT = new THREE.Color(0x3a3a44), paneMat = seeThrough(new THREE.MeshBasicMaterial({ vertexColors: true, color: 0xffb75c }), U), roomPane = new THREE.MeshBasicMaterial({ vertexColors: true, color: 0xffb75c }), glowMat = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }), out = new THREE.Group(); out.name = 'outdoors'; group.add(out);
  const kit = {
    G, U, phys, field, layout, group, /* everything of ours that stands in the open; put away while you are in a closed room */ outdoors: out, rooms: {}, solidMat, paneMat,
    solid: new City({ cell: 46, sieved: true }), thin: new Batch({ cell: Infinity, sieved: true }), /* whatever may stand between the lens and you: posts, rails, stairs, lamps */ slim: new Slim({ cell: 46, sieved: true }), cloth: new Batch({ cell: Infinity, sway: true }), pane: new Batch({ cell: Infinity }), glow: new Batch({ cell: Infinity }), lines: new Lines(),
    windows: createWindows(U), lanterns: createLanterns(U), flames: createFlames(U),
    lamps: [], halos: [], gates: {}, tickers: [], smoke: [], spots: {}, marks: [], shy: [], wheels: [], floats: [], wires: [], sieved: [], blocks: [], /* flames, lamps and smoke waiting to be put where their house has bent to */ pending: [],
    y: (x, z) => phys.terrain(x, z), v: (x, y, z) => new THREE.Vector3(x, y, z),
    /** A closed room with its own meshes, drawn only while the lens or the player is in it. */
    room(name, inside) { const B = new Batch({ cell: Infinity }), G2 = new THREE.Group(); G2.name = 'room_' + name; G2.visible = false; group.add(G2); return (kit.rooms[name] = { name, inside, solid: B, pane: new Batch({ cell: Infinity }), group: G2 }); },
    inHold(p) { for (const k in kit.rooms) if (kit.rooms[k].inside(p)) return k; return null; },
    /** The closed room the picture is of. You may be on the stair already and the lens still over the roof (room.roof): then it is a picture of the city. */
    roomOf(cam, p) { const at = kit.inHold(cam), me = !at && kit.inHold(p); return at || (me && !(cam.y > kit.rooms[me].roof) ? me : null); },
    setWater() {}, setBeacon() {}, setLampColour() {},
    /** How much of the city is up, 0..1 (or false, true). After the telling, 0: windows and lanterns go out one by one. A city that sleeps like other cities has about .3 lit in the evening. */
    setAwake(on, now) { kit.awake = clamp(+on); if (now) U.uAwake.value = kit.awake; }, awake: 1,
  };
  /** Bakes every batch into the few big meshes the game draws. */
  const bake = () => {
    const chunks = kit.solid.build(solidMat), put = (o) => out.add(o); for (const c of kit.thin.build(thinMat)) { c.layer = 'mid'; if (c.hull) c.hull.material = fadingInk(c.hull.material); chunks.push(c); } for (const c of kit.slim.build(slimMat)) { if (c.hull) c.hull.material = slimInk(c.hull.material); chunks.push(c); }
    for (const c of chunks) { put(c.mesh); if (c.hull) put(c.hull); }
    const flags = kit.cloth.build(clothMat, { ink: 0, receive: false }); for (const c of flags) put(c.mesh);
    for (const c of kit.pane.build(paneMat, { ink: 0, cast: false, receive: false })) put(c.mesh); for (const c of kit.glow.build(glowMat, { ink: 0, cast: false, receive: false })) put(c.mesh);
    for (const R of Object.values(kit.rooms)) { for (const c of R.solid.build(solidMat, { cast: false })) { R.group.add(c.mesh); if (c.hull) R.group.add(c.hull); } for (const c of R.pane.build(roomPane, { ink: 0, cast: false, receive: false })) R.group.add(c.mesh); }
    for (const L of [kit.windows, kit.lanterns, kit.flames]) L.build(kit); put(kit.lines.build());
    kit.tickers.unshift((dt, t, dark, p, cam) => {
      U.uLight.value = (0.30 + 0.70 * clamp(dark * 1.4)) * (0.25 + 0.75 * U.uAwake.value); const w = kit.awake, a = U.uAwake.value; if (a !== w) U.uAwake.value = Math.abs(w - a) < dt / 9 ? w : a + Math.sign(w - a) * dt / 9;
      paneMat.color.copy(OUT).lerp(LIT, 0.12 + 0.88 * U.uAwake.value); const at = kit.roomOf(cam.position, p); for (const k in kit.rooms) kit.rooms[k].group.visible = k === at || !!kit.rooms[k].glimpse?.(cam.position); out.visible = !at || !!kit.rooms[at].open?.(cam.position);
      for (const L of [kit.windows, kit.lanterns, kit.flames]) L.update(cam, dark);
    });
    return { chunks, flags, shards: [] };
  };
  return { kit, bake, windows: () => {} };
}
