// Public face of the effects system. See CONTRACT.md section 6. Everything moves in update(dt); nothing uses timers.
import * as THREE from 'three';
import { Stage, TONE } from './stage.js';
import { movesA } from './moves-a.js';
import { movesB } from './moves-b.js';
import { beyond } from '../core/yonder.js';
import { Beams, Track } from './light.js';
import { STATUS, Weather, Ties, telling, tellingAura, evolve, burst, ambientKit, arrive, depart, shift } from './states.js';
import { LOOK, BEAT, Held } from './status.js';
import { chime, ringing } from './chime.js';

export const MOVE_FX = { ...movesA, ...movesB };        // chapter two's fourteen come with js/core/yonder.js
/** Chapters three to seven: who knows which move, and the file it comes in. They are fetched when a land or a party needs them: see `load` below. */
const LATE = { d: 'snuffout inkblot strikethrough curfew floodgate bogdown wickerwall hedgerow stonecircle bluejet knockknock broadside sewnshut threeflames'.split(' '), e: 'namecall moongong crucible seventhlantern bonewing hailandfarewell pagestorm palimpsest cloudbreach forkroot plinthfall aurorafold allthedrowned'.split(' '), f: ['twelfthwave', 'washday', 'coatover'], g: 'elevenyards hottoast wholehillside runawaysledge spiralstair frostfern figureofeight squeezebox roundincircles smudge everycandle snowedin turnover kettleson'.split(' '), h: 'hookandhug thornwaltz lamplighters sporelight treerings stiltstep mothdust brassband deadletter delivered amberhour longgoodbye bigswing neverenough firstleaf'.split(' '), i: 'holdtight shoalin clapshut slowprocession housewarming bringdown fourparts undercurrent bubblewrap sixfathoms lendahand sounding followthelight manyhands'.split(' ') }, PACK = {};
const pack = (k) => PACK[k] ||= (k === 'd' ? Promise.all([import('./moves-d.js'), import('./tapersea.js'), import('./marks.js')]).then(([m, land, k]) => { Object.assign(MOVE_FX, m.movesD); PACK.city = land; PACK.marks = k; }) : k === 'g' ? Promise.all([import('./moves-g.js'), import('./rime.js'), import('./marks.js')]).then(([m, land, k]) => { Object.assign(MOVE_FX, m.movesG); PACK.rime = land; PACK.marks = k; }) : k === 'h' ? Promise.all([import('./moves-h.js'), import('./everleaf.js'), import('./marks.js'), import('./moves-d.js')]).then(([m, land, k, d]) => { Object.assign(MOVE_FX, m.movesH, d.movesD); PACK.wood = land; PACK.marks = k; }) : k === 'i' ? Promise.all([import('./moves-i.js'), import('./downwater.js'), import('./marks.js')]).then(([m, land, k]) => { Object.assign(MOVE_FX, m.movesI); PACK.deep = land; PACK.marks = k; }) : k === 'f' ? import('./moves-f.js').then((m) => Object.assign(MOVE_FX, m.movesF)) : import('./moves-e.js').then((m) => Object.assign(MOVE_FX, m.movesE))).catch((e) => { PACK[k] = null; throw e; });
const scaleOf = (o) => Math.min(3.4, Math.max(.72, Math.max(o.height, o.radius * 1.7) * .95));

export function createVfx(G) {
  const fx = new Stage(G), weather = new Weather(fx), ties = new Ties(fx), beams = new Beams(fx), track = new Track(fx), loops = new Map(), body = { x: 0, y: 0, z: 0, s: 1 }, hazards = new Map(), rot = new WeakMap();
  const loop = (omen) => { let l = loops.get(omen); if (!l) loops.set(omen, l = { omen, id: null, tell: null, held: null, st: {} }); return l; };
  const drop = (l) => { l.held?.end(); l.held = null; }, tidy = (l) => { if (!l.id && !l.tell && !l.held) loops.delete(l.omen); };
  let town = null; /* what the city needs, once its file has come: js/vfx/tapersea.js */ const city = () => { const M = beyond.lands3?.City ? beyond.lands3 : PACK.city; return (town ||= M?.City ? new M.City(fx) : null); };
  let ice = null; /* and what the frozen sea needs: js/vfx/rime.js */ const rime = () => (ice ||= PACK.rime ? new PACK.rime.Rime(fx) : null), tried = new WeakMap(); let wood = null; /* and the Everleaf: js/vfx/everleaf.js */ const leaf = () => (wood ||= PACK.wood ? new PACK.wood.Everleaf(fx) : null); let sea = null; /* and the Downwater: js/vfx/downwater.js */ const deep = () => (sea ||= PACK.deep ? new PACK.deep.Downwater(fx) : null); let marks = null, bog = null; /* the last thing that tied somebody down was mud or snow, not string */ const marker = () => (marks ||= PACK.marks ? new PACK.marks.Marks(fx) : null);
  let asking = null, story = null; const tale = () => (story ||= beyond.Tale ? new beyond.Tale(fx) : null);
  /** It rains in Tapersea, also while you fight there, but not in the Office and not in the Drain. world.rain (0..1), if the land has it, says how it is out there. */
  const mid = new THREE.Vector3(), wet = () => { const M = G.battles?.active && G.battles.models, w = G.world; if (!M?.mine || !M.foe || G.region?.id !== 'tapersea' || (w?.rain ?? 1) < .05) return null; const a = M.mine.root.position, b = M.foe.root.position, L = w?.layout, q = mid.addVectors(a, b).multiplyScalar(.5); q.y = Math.min(a.y, b.y); if (w?.indoors) return w.indoors(q.x, q.z, q.y) ? null : 'rain'; const O = L?.OFFICE, D = L?.DRAIN; return O && Math.abs(q.x - O.x) < O.w / 2 && Math.abs(q.z - O.z) < O.d / 2 && q.y < O.top - 1 || D && Math.hypot(q.x - D.x, q.z - D.z) < D.r && q.y < D.top - 1 ? null : 'rain'; };
  const dry = ambientKit(fx), api = {
    stage: fx,
    /** Plays one move. Also accepts aspect and mode ('bright' | 'dark') for legendstrike. Resolves when the action is readable as finished. */
    playMove(id, o = {}) { if (id === 'bogdown') bog = 'bog'; else if (id === 'snowedin') bog = 'snow'; else if (id === 'stringtrap') bog = null; if ((id === 'runawaysledge' || id === 'thornwaltz') && o.again === undefined && o.fromOmen) { const was = tried.get(o.fromOmen); o.again = was?.id === id ? was.n : 0; tried.set(o.fromOmen, { id, n: o.again + 1 }); } else if (o.fromOmen) tried.delete(o.fromOmen); const late = !MOVE_FX[id] && !beyond.moves?.[id] && !beyond.movesC?.[id] && (Object.keys(LATE).find((k) => LATE[k].includes(id))); if (late) return pack(late).then(() => api.playMove(id, o), () => { o.onImpact?.(0); }); const fn = MOVE_FX[id] || beyond.moves?.[id] || beyond.movesC?.[id] || MOVE_FX.ram; const a = fx.act(o, fn); return a.promise.then(() => { if (!a.hit && !o.miss && a.o.onImpact && !a.wasCleared) a.o.onImpact(0); }); },
    /** Hold (or with null, lift) a looping status look on an omen. level 1..5 = how far the salt rot has come; without it, as far as it was. */
    status(omen, id, level) { if (!omen) return; if (id === 'charge') id = { glarion: 'noon', candelhart: 'wicks', saltmother: 'calling', slumberg: 'slumber', lurelorn: STATUS.lure && 'lure' }[omen.id] || id; const l = loop(omen); if (l.id === id && !l.held?.going) return tidy(l); if (LOOK[id]) { drop(l); if (id === 'saltrot') rot.set(omen, level || rot.get(omen) || 1); l.held = new Held(fx, omen, id, id === 'saltrot' ? rot.get(omen) : 1); } else l.held?.leave(); l.id = LOOK[id] || STATUS[id] ? id : null; l.st = {}; tidy(l); },
    /** One moment of a status: how = 'on' | 'hurt' | 'stop' | 'off'. Call 'off' before status(omen, null), so that it can still see what is there. */
    beat(omen, id, how) { const fn = BEAT[id]?.[how]; if (!omen || !fn) return; if (how === 'on') rot.delete(omen); const h = loops.get(omen)?.held, l = h?.id === id ? h : null; fx.act({ fromOmen: omen, toOmen: omen }, fn(l)); if (l && id === 'saltrot') rot.set(omen, l.level); },
    /** Lasting aura while a telling is active; null ends it. */
    aura(omen, mode) { if (!omen) return; const l = loop(omen); l.tell = mode || null; tidy(l); },
    /** Battle weather: squall, kingtide, glare, glassfall, fog, dust, snow; null clears the sky. */
    weather(id, center) { weather.set(id, center); },
    /** Kite string round an omen for as long as it cannot be called back (stringtrap). */
    bind(omen, on = true) { if (!omen) return; if (on && bog && marker()) { marks.set(omen, bog, true); return; } if (!on) { marks?.set(omen, 'bog', false); marks?.set(omen, 'snow', false); marks?.set(omen, 'burr', false); } ties.set(omen, !!on); },
    /** What a move leaves on somebody for a few turns: 'bog', 'wall', 'sewn', 'yawn', 'snow', 'burr', 'bubble'. See marks.js. */
    mark(omen, id, on = true) { if (omen) marker()?.set(omen, id, !!on); },
    /** A beam of light for the mirror puzzles through points [{x,y,z}, ...]. Returns { set(points), lock(on), off() }: see light.js. */
    beam(points, o) { return beams.add(points, o); },
    /** The lamp catches on a story: see tale.js for the way to play it line by line. Resolves when the wave is far out. */
    telltale(lampPos, o = {}) { const look = o.look ?? (G.region?.id === 'tapersea' ? city()?.look : null); return tale()?.start(lampPos, look ? { ...o, look } : o) || null; },
    /** Chapter three; see js/vfx/tapersea.js. Safe to call before its file has come: then nothing is seen, and shadowsHome still gives everybody their shadow back. */
    shadowsHome(points, secs, o = {}) { const c = city(); if (c) return c.home.start(points, secs, o); points?.forEach((_, i) => o.onHome?.(i)); return Promise.resolve(); }, fenrise(o) { city()?.fenrise(o); }, blankroom(frames) { city()?.lost.set(frames); },
    get weatherId() { const id = weather.pend !== undefined ? weather.pend : weather.id; return id === 'rain' ? null : id === 'swell' ? 'squall' : id; },
    telling(omen, mode) { return fx.act({ fromOmen: omen, toOmen: omen }, telling(mode)).promise.then(() => api.aura(omen, mode)); },
    /** pos = Vector3 at the foe's feet. Pass the omen as fourth argument to have it drawn into the bell. */
    chime(pos, rings, caught, omen, more) { return fx.act({ fromOmen: omen, from: pos, to: pos }, chime(rings, caught, omen, more)).promise; },
    /** The bell of the ringing game, close to the lens. Returns { on, place(x, y, size), pose(rock, clapper), strike(quality, i), lay(), off() }: see chime.js. */
    ringing(kind, pos, omen) { const h = {}; fx.act({ fromOmen: omen, from: pos, to: pos }, ringing(kind, h)); return h; },
    evolve(omen, onSwap) { return fx.act({ fromOmen: omen, toOmen: omen }, evolve(onSwap)).promise; },
    /** onShow fires when the light opens: make the omen visible there. depart hides it at the end. */
    arrive(omen, aspect, onShow) { return fx.act({ fromOmen: omen, toOmen: omen }, arrive(aspect, onShow)).promise; }, depart(omen, aspect, fallen) { return fx.act({ fromOmen: omen, toOmen: omen }, depart(aspect, fallen)).promise; }, shift(omen, up, colour) { return fx.act({ fromOmen: omen, toOmen: omen }, shift(up, colour)).promise; },
    /** Call before disposing an omen. */
    release(omen) { if (!omen) return; const l = loops.get(omen); if (l) drop(l); omen.still = false; loops.delete(omen); rot.delete(omen); ties.forget(omen); marks?.forget(omen); fx.forget(omen); },
    burst(pos, aspect) { fx.act({ from: pos.clone(), to: pos.clone() }, burst(aspect)); },
    /** Low glass left on a side after shardfield; pass null to sweep it. */
    hazard(side, id, pos, r = 1.6) { const old = hazards.get(side); if (old) { fx.give(old); hazards.delete(side); } if (!id || !pos) return; const im = fx.take('shell:crystal:glass:30'), u = im.material.uniforms, T = TONE.glass; u.uC1.value.set(T[0]); u.uC2.value.set(T[1]); u.uC3.value.set(T[2]); u.uP.value.set(.05, 0, 0, 0); const m = new THREE.Matrix4(), q = new THREE.Quaternion(), d = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0); for (let i = 0; i < 18; i++) { const a = i * 2.39996, rr = r * (.75 + .35 * Math.sqrt(i / 18)), s = .2 + fx.rnd() * .24; const x = pos.x + Math.cos(a) * rr, z = pos.z + Math.sin(a) * rr; q.setFromUnitVectors(up, d.set(Math.cos(a) * .4, 1, Math.sin(a) * .4).normalize()); im.setMatrixAt(i, m.compose(d.set(x, fx.heightAt(x, z, pos.y) - .02, z), q, new THREE.Vector3(s, s, s))); } im.instanceMatrix.needsUpdate = true; hazards.set(side, im); },
    /** boardspray(pos, vel, lean, dt) every frame on the slipboard; boardland(pos, impact) when it comes down. */
    ambient: { ...dry, dust: (q, n = 3, c) => deep()?.dust(q, n) || dry.dust(q, n, c), wirespark: (q, vel, dt, brake) => city()?.wirespark(q, vel, dt, brake), boardspray: (q, vel, lean, dt) => track.spray(q, vel, lean, dt), boardland: (q, impact) => track.land(q, impact),
      /** On the frozen sea; see rime.js. */ skate: (l, r, o, dt) => rime()?.skate(l, r, o, dt), skatespray: (q, vel, edge, dt) => rime()?.skatespray(q, vel, edge, dt), icecrack: (q, k) => rime()?.icecrack(q, k), icebreak: (q, kind) => rime()?.icebreak(q, kind), snowslide: (k, dt) => rime()?.snowslide(k, dt),
      /** In the Everleaf; see everleaf.js. */ barkdust: (q, size) => leaf()?.barkdust(q, size), ringdust: (q, r, dt) => leaf()?.ringdust(q, r, dt), crumbs: (q, n) => leaf()?.crumbs(q, n), mothdust: (q, vel, dt) => leaf()?.mothdust(q, vel, dt),
      /** At the bottom of the sea; see downwater.js. */ breath: (q, n) => deep()?.breath(q, n), sand: (q, size) => deep()?.sand(q, size), flood: (room, dt) => deep()?.flood(room, dt), chaingroan: (a, b, size) => deep()?.chaingroan(a, b, size) },
    farlight: (o) => deep()?.farlight(o) || Promise.resolve(), hail: (q, o) => deep()?.hail(q, o) || Promise.resolve(),
    jaropen: (q, size, n) => leaf()?.jaropen(q, size, n), leafland: (q) => leaf()?.leafland(q), leafcloak: (q, o) => leaf()?.leafcloak(q, o) || Promise.resolve(), amber: (on, center) => leaf()?.amber(on, center), blast: (q, size) => rime()?.blast(q, size),
    shake: (amount, secs) => fx.shake(amount, secs), applyShake: (cam) => fx.applyShake(cam), lines: (...a) => fx.lines(...a), flash: (...a) => fx.flash(...a), mood: (...a) => fx.mood(...a),
    /** Fetch what a land ('tapersea', 'eye', 'rime', 'everleaf', 'downwater') and the omens of the party need beyond chapter two. Await it before `warm`; if nobody does, warm() and playMove() see to it themselves. */
    load(region = G.region?.id) { const know = new Set(region === 'tapersea' ? ['d'] : region === 'eye' ? ['d', 'e'] : region === 'rime' ? ['d', 'e', 'g'] : region === 'everleaf' ? ['d', 'e', 'g', 'h'] : region === 'downwater' ? ['d', 'e', 'g', 'h', 'i'] : []); for (const m of G.state?.party || []) for (const q of m?.moves || []) for (const k in LATE) if (LATE[k].includes(q.id)) know.add(k); return Promise.all([...know].map(pack)); },
    /** Compile all shaders behind a loading screen or fade. With a side it is something else entirely: the event `warm`, the street of Housewarming (downwater.js). */
    warm: (side, on, pos) => { if (side) { deep()?.warm(side, on, pos); return; }
      if (!asking) { const n = MOVE_FX.snuffout ? 1 : 0, m = MOVE_FX.namecall ? 1 : 0, g = PACK.rime ? 1 : 0, w = PACK.wood ? 1 : 0, s = PACK.deep ? 1 : 0; asking = api.load().then(() => { asking = null; if ((MOVE_FX.snuffout ? 1 : 0) > n || (MOVE_FX.namecall ? 1 : 0) > m || (PACK.rime ? 1 : 0) > g || (PACK.wood ? 1 : 0) > w || (PACK.deep ? 1 : 0) > s) api.warm(); }, () => { asking = null; }); }
      const t = story || (G.region?.id !== 'isle' ? tale() : null), c = G.region?.id === 'tapersea' ? city() : null; t?.warm(); if (c) { c.warm(); t?.cloth(c.look); } beams.warm(); track.warm(); weather.warm(); if (G.region?.id === 'rime') rime()?.warm(); fx.warm();
      if (t && !t.sent || c && !c.sent) { if (t) t.sent = true; if (c) c.sent = true; G.renderer?.compile?.(fx.group, G.camera, G.scene); } /* they came later than the rest */
    }, onCue(fn) { fx.cues = fn; }, set bars(k) { fx.bars = k; }, get bars() { return fx.bars || 0; }, set speed(k) { fx.speed = k; }, get speed() { return fx.speed; },
    /** Seconds the last update actually advanced, after battle speed and hit-stop: drive omens with this so they freeze together. */
    get dt() { return fx.lastDt || 0; }, get busy() { return fx.acts.length; },
    update(dt) {
      dt = Math.min(dt, .05); fx.update(dt); const d = fx.lastDt; if (weather.base || G.region?.id === 'tapersea') weather.under(wet(), mid); weather.update(d); beams.update(d); track.update(d); story?.update(d); (G.region?.id === 'tapersea' ? city() : town)?.update(d); ties.update(d, fx.shared.uT.value); marks?.update(d); (G.region?.id === 'rime' ? rime() : ice)?.update(d); (G.region?.id === 'everleaf' ? leaf() : wood)?.update(d); (G.region?.id === 'downwater' || G.battles?.active ? deep() : sea)?.update(d);
      for (const l of loops.values()) { const o = l.omen, r = o.root; if (!r.parent) { drop(l); loops.delete(o); continue; } if (!r.visible || r.scale.x < .3) { l.held?.show(false); continue; } body.x = r.position.x; body.y = r.position.y; body.z = r.position.z; body.s = scaleOf(o); const t = fx.shared.uT.value; if (l.held && !l.held.update(body, d, t)) { drop(l); tidy(l); } if (STATUS[l.id]) STATUS[l.id].tick(fx, o, body, d, t, l.st); if (l.tell) tellingAura(fx, o, body, d, l.tell); }
      fx.settle(); fx.p.flush();
    },
    clear() { for (const s of [...hazards.keys()]) api.hazard(s, null); for (const l of loops.values()) drop(l); loops.clear(); ties.clear(); marks?.clear(); ice?.clear(); wood?.clear(); sea?.clear(); bog = null; weather.base = null; track.clear(); story?.stop(); town?.clear(); for (const a of fx.acts) a.wasCleared = true; fx.clear(); weather.set(null); weather.level = 0; if (weather.pend !== undefined) weather._swap(); },
    dispose() { api.clear(); beams.dispose(); track.dispose(); story?.dispose(); town?.dispose(); ice?.dispose(); wood?.dispose(); sea?.dispose(); fx.dispose(); },
  };
  return api;
}
