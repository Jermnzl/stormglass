// Battle scene: plays the engine's events with models, camera, effects, interface and sound. It never decides anything itself.
//   createBattleScene(G) -> { run({setup, spot, foeHuman?}) -> Promise<result>, update(dt), active, last }
import * as THREE from 'three';
import { gestureFor } from '../story/gestures.js';
import { createBattle } from './engine.js';
import { Director } from './scene-camera.js';
import { makeOmen, loadOmens } from '../creatures/index.js';
import { OMENS, lookOf } from '../data/omens.js';
import { STATUS } from '../data/conditions.js';
import { MOVES } from '../data/moves.js';
import { oathlit, OATHLIT } from '../creatures/oathlit.js';
import { floorAt } from '../core/ground.js';
import { hang } from '../vfx/chime.js';
import { BELLS } from '../vfx/chime-bell.js';
import { ringSpot } from '../ui/chime.js';
import { view as pane } from '../core/view.js';
import { TILT } from '../core/wilds.js';

/** What the bell over an omen sounds like between its rings. */
const CHIME = { wind: ['chime_wind'], crack: ['chime_crack'], seal: ['chime_seal'], land: ['chime_land'] };
const V3 = THREE.Vector3, PI = Math.PI, wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
/** What a status sounds like, over the word itself. */
const AILS = { scorch: 'cast_ember', jolt: 'cast_storm', saltrot: 'salt', drowse: 'cast_gloom', vitrify: 'cast_glass', daze: 'cast_echo' };
/** Moves with a sound of their own on top of their aspect's: [which, how many seconds into the move (js/vfx/moves-*.js)] */
const OWN = { legendstrike: ['legendstrike', .98, 1], snuffout: ['snuffer', .32], curfew: ['curfew', .55], knockknock: ['knockknock', .44], broadside: ['broadside', .92], sewnshut: ['sewing', .4], noonswallow: ['noonswallow', .66], moongong: ['gong', 1.24], hailandfarewell: ['hailstones', .5], allthedrowned: ['drowned', 1.6], aurorafold: ['aurora', .2], snowedin: ['snowfall', .2], pagestorm: ['pages', .3], deadletter: ['stamp', .46], bigswing: ['whoosh', .4], mothdust: ['moth_wing', .3], runawaysledge: ['sledge_land', .82], fullsteam: ['train_whistle', .1, .6], shorthop: ['train_whistle', .6], loosescrew: ['thimble_roll', 1.2], spareparts: ['lever8', .8, .7], attraction: ['boots_on', 1.3], lockstep: ['boots_on', .74, 1], payback: ['type_bell', .4], onloan: ['hat_on', .92, 1], rubberstamp: ['form_stamp', .94, 1], signhere: ['form_sign', .7, 1], returnpost: ['form_stamp', .9], trunkroute: ['trunk_ring', .12], allaboard: ['train_out', .1, .9], ninth: ['cat_push', 1.45, .8], floataway: ['vent9', .6, .6], softlanding: ['bow9', .5], itwasout: ['race_gun', .75, .5], applause: ['clap9', .6], ovation: ['cheer9', .7, 1], photofinish: ['tape9', .4, 1], confetti: ['cheer9', .8], blueribbon: ['medal9', .3, 1], geyser: ['vent9', .45, 1], pickupthepieces: ['cup_pile', .8, .6], finalscore: ['board_flip', .4, 1], bowwave: ['lava_turn', .3, 1], firstplace: ['drumroll9', .1, .9], liedown: ['dog_down', .4, .8], earlylight: ['lamp_lead', .4, .6] };
const HEAVY = new Set(['skybreaker', 'halcyonfall', 'legendstrike', 'anchordrop', 'bellcrash', 'kilnburst', 'thunderhide', 'kingtide', 'prismlance', 'forkcall', 'stormfront', 'ninebells', 'anvilfall', 'sunlance', 'quakewave', 'noonswallow', 'snuffout', 'floodgate', 'stonecircle', 'broadside', 'threeflames', 'moongong', 'cloudbreach', 'forkroot', 'plinthfall', 'allthedrowned', 'hottoast', 'wholehillside', 'spiralstair', 'everycandle', 'turnover', 'kettleson', 'lamplighters', 'stiltstep', 'brassband', 'delivered', 'neverenough', 'firstleaf', 'slowprocession', 'bringdown', 'sixfathoms', 'followthelight', 'manyhands', 'rubberstamp', 'attraction', 'allaboard', 'ninth', 'oneheartbeat', 'mondaymorning', 'everysword', 'softlanding', 'geyser', 'firstplace', 'earlylight', 'bowwave']), LATE = new Set(['quakewave', 'delivered']);
const STAT = { might: 'Might', guard: 'Guard', focus: 'Focus', ward: 'Ward', pace: 'Pace' }, HARM = { status: 'ember', weather: 'gale', hazard: 'glass', shield: 'glass', recoil: 'fang', post: 'echo', misfire: 'echo', trait: 'bloom' };

export function createBattleScene(G) {
  const cam = new Director(G), timers = [], dirv = new V3(), tmp = new V3();
  let /** What the omen that keeps its oath is wearing, while it is out. */ lit = null; let b = null, model = { mine: null, foe: null }, view = { mine: null, foe: null }, spots = null, humans = [], fast = 1, heroHuman = null, foeHuman = null, acting = null, back = null, storm = false;
  const rung = { n: 0, kind: 'chime' };   // how often the bell over the omen has rung, and which bell it is
  const ui = () => G.ui.battle, sfx = (id, o) => { try { G.audio?.sfx?.(id, o); } catch { /* sound must never stop a battle */ } }, cry = (id) => { try { G.audio?.cry?.(id); } catch { /* same */ } };
  /** Seconds of battle time; advanced only by update(). */
  const wait = (s) => new Promise((ok) => timers.push({ t: s, ok }));
  const other = (s) => (s === 'mine' ? 'foe' : 'mine'), groundAt = (x, z, y) => { const h = G.world?.heightAt?.(x, z); return h === undefined || !isFinite(h) || Math.abs(h - y) > 1.3 ? y : h; };
  /** Where a body stands: the arena's paving or a low deck rather than the earth under it, never the top of a rock or a fence. */
  const standAt = (x, z, y) => { const g = groundAt(x, z, y), h = G.world?.resolve ? floorAt(G.world, x, z, g, true) : g; return h > g && h < g + 0.15 && Math.abs(h - y) < 1.3 ? h : g; };
  const big = () => Math.max(model.mine?.height || 0, model.foe?.height || 0) > 3;

  // ---------------------------------------------------------------- shots
  const both = (hk = 1) => (d) => { d.hold('mine', hk); d.hold('foe', hk); };
  const SHOT = {
    // wide arrival: high and slow, from beside the line between them
    wide: () => ({ off: 1.25, pitch: cam.tall ? .42 : .24, fov: 42, min: 3, ui: 'say', orbit: -.09, who: (d) => { d.hold('mine', 1.5); d.hold('foe', big() ? 1.05 : 1.5); for (const h of [heroHuman, foeHuman]) if (h && !model.mine) { const p = h.root.position; d.add(p.x, p.y, p.z); d.add(p.x, p.y + 1.9, p.z); } } }),
    // over the shoulder while choosing: mine near and left, the foe beyond it on the right
    command: () => { const B = big(), gap = Math.min(.42, Math.max(0, ((model.mine?.height || 1) / (model.foe?.height || 1) - 1.4) * .3)); /* a small foe gets a more side-on view, so it is not lost behind a big friend */ return { off: cam.tall ? (B ? .22 : .26 + gap * .5) : (B ? .4 : .46 + gap), pitch: cam.tall ? (B ? .02 : .36) : (B ? (model.foe?.id === 'slumberg' ? -.2 : -.02) : .2), fov: B ? 70 : cam.tall ? 50 : 38, min: B ? 1.1 : 1.5, ui: 'command', cut: false, rate: 2.6, drift: .07, who: both(1.06) }; },
    duel: (s) => big() ? { off: cam.tall ? .22 : s === 'foe' ? .5 : .62, pitch: cam.tall ? .02 : -.04 /* upright as while choosing: that view is known to have room */, fov: 70, min: 1.1, drift: .03, push: .03, who: both(1.05) } : ({ off: cam.tall ? (s === 'foe' ? PI - .42 : .42) : (s === 'foe' ? 1.95 : 1.15), pitch: cam.tall ? .3 : .16, fov: cam.tall ? 46 : 38, min: 2, drift: .03, push: .04, who: (d) => { d.hold('mine', 1.35, 1.35); d.hold('foe', 1.35, 1.35); } }),
    sky: (s) => big() ? { off: cam.tall ? .22 : .55, pitch: cam.tall ? .02 : -.1, fov: 72, min: 1.2, push: .02, who: (d) => { d.hold('mine'); d.hold('foe'); const a = d.actors.foe; if (a) d.add(a.spot.x, a.spot.y + a.h + 1.6, a.spot.z); } } : ({ off: cam.tall ? (s === 'foe' ? PI - .5 : .5) : (s === 'foe' ? 2.05 : 1.05), pitch: cam.tall ? .06 : -.03, fov: 50, min: 2.4, push: .03, who: (d) => { d.hold('mine'); d.hold('foe'); const a = d.actors[other(s)]; if (a) d.add(a.spot.x, a.spot.y + a.h + Math.max(2.4, Math.min(5.5, a.h * 1.4)), a.spot.z); } }),
    cast: (s) => ({ off: s === 'foe' ? .42 : PI - .55, pitch: .05, fov: 34, min: 1.1, push: .1, who: (d) => d.hold(s, 1.45, 1.35) }),
    self: (s) => ({ off: s === 'foe' ? .5 : PI - .62, pitch: .13, fov: 38, min: 1.4, orbit: s === 'foe' ? .1 : -.1, who: (d) => d.hold(s, 1.7, 2.1) }),
    impact: (s) => ({ off: s === 'mine' ? PI - .8 : .72, pitch: .12, fov: 36, min: 1.4, push: .08, who: (d) => d.hold(s, 1.5, 1.7) }),
    hero: (s) => ({ off: s === 'foe' ? .15 : PI - .1, pitch: s === 'foe' && cam.far && big() ? .2 /* over your own omen's back: from the side Neverwing bows its face out of the picture */ : -.02, fov: 40, min: 1.5, orbit: s === 'foe' ? .3 : -.3, who: (d) => { d.hold(s, 2.1, 1.9); if (s === 'foe' && cam.far && big()) { const p = d.actors.foe?.spot; if (p) d.add(p.x - dirv.x * 5, p.y + .2, p.z - dirv.z * 5); } /* and where its face comes down */ } }),
    faint: (s) => ({ off: s === 'foe' ? .6 : PI - .75, pitch: .22, fov: 34, min: 1.2, push: .06, who: (d) => d.hold(s, 1.1, 1.5) }),
    // the bell over the omen: room for it from the ground to the bow on top, and for its lip to both sides
    chime: () => ({ off: .32, pitch: .04, fov: 42, min: 1.6, push: .03, who: (d) => { if (!cam.tall) { const F = d.free; F.x0 = -.42; F.x1 = .42; F.y1 = .86; } /* up between the two plates */ d.hold('foe', 1, 1.1); const a = d.actors.foe, b = hang(a.h, a.w), p = a.spot; d.add(p.x, p.y + b.top, p.z); for (const s of [-1, 1]) d.add(p.x + Math.cos(cam.axis) * s * b.sz * .85, p.y + b.up, p.z - Math.sin(cam.axis) * s * b.sz * .85); } }),
    // ringing it: the bell hangs before the lens, so the omen gets the part of the picture that the ring leaves free
    ringing: () => ({ off: .32, pitch: .05, fov: 42, min: 1.6, push: .015, who: (d) => { const w = pane.w, h = pane.h, s = ringSpot(w, h), F = d.free; if (w < h * .95) { F.y1 = 1 - 2 * (s.y + s.r * 1.06) / h; F.y0 = -1 + 2 * Math.max(110, h * .215) / h; } else { F.x0 = 2 * (s.x + s.r * 1.12) / w - 1; F.x1 = .9; } d.hold('foe', 1.04, 1.1); } }),
    meet: (s) => ({ off: s === 'foe' ? .3 : PI - .4, pitch: .08, fov: 36, min: 1.5, orbit: .08, who: (d) => d.hold(s, 1.35, 1.3) }),
    person: (h) => ({ off: .28, pitch: .03, fov: 32, min: 1.6, push: .05, who: (d) => { const p = h.root.position; for (const [x, y] of [[-.55, .75], [.55, .75], [-.55, 1.95], [.55, 1.95]]) d.add(p.x + x, p.y + y, p.z); } }),
    // won: you and your omen side by side, from the front and a little below, with room over your head for a leap
    glory: () => ({ off: PI - .3, pitch: -.03, fov: 38, min: 2, ui: 'clear', orbit: .16, push: .02, who: (d) => { const F = d.free, m = model.mine?.root.visible && model.mine, q = spots.mine, p = heroHuman?.root.position; F.y0 = -.84; F.y1 = .9; if (m) { const g = lit?.k ? OATHLIT[m.id] * 1.2 : 1; d.held.mine = true; for (const x of [-m.radius * g, m.radius * g]) for (const y of [0, m.height * g]) d.add(q.x + x * Math.cos(cam.axis), q.y + y, q.z - x * Math.sin(cam.axis)); } if (p) for (const [x, y] of [[-.5, .02], [.5, .02], [-.5, 2.3], [.5, 2.3]]) d.add(p.x + x * Math.cos(cam.axis), p.y + y, p.z - x * Math.sin(cam.axis)); } }),
  };
  let took = null; const shoot = (name, who, extra) => { took = [name, who, extra]; cam.play({ name, ...SHOT[name](who), ...extra }); };
  /** The phone was turned over in the middle of a picture: take it again for the new shape. */
  const again = () => { if (api.active && took && cam.shot && (took[0] !== 'person' || took[1])) shoot(took[0], took[1], { ...took[2], cut: true }); };
  // effects ask for angles by name while a move is running
  const onCue = (name) => {
    if (name === 'impact') { cam.punch(acting?.heavy ? .16 : .09); return; } if (name === 'ring') { sfx('chime_ring', { pitch: (1 + ++rung.n * .06) * (BELLS[rung.kind]?.pitch || 1) }); cam.punch(.05); return; } if (name === 'caught') return sfx('catch'); if (name === 'escape') return sfx('chime_fail'); if (CHIME[name]) return sfx(...CHIME[name]);
    if (!acting || name === acting.shot) return; if (name === 'cast' && (fast > 1 || acting.quick)) name = 'duel'; if (name === 'wide') name = 'sky'; if (name === acting.shot || !SHOT[name]) return; acting.shot = name; shoot(name, acting.side);
  };

  // ---------------------------------------------------------------- people and omens
  const seat = (side, m) => { cam.actors[side] = m ? { spot: spots[side], h: Math.max(.45, m.height), w: Math.max(.25, m.radius) } : null; };
  function space() {
    // stand the pair as far apart as their sizes need, sliding along the line the world gave us
    const sizes = ['mine', 'foe'].map((s) => { const m = model[s]; return m ? [m.height, m.radius] : [1, .5]; }), giant = Math.max(sizes[0][0], sizes[1][0]) > 3, D = giant ? 2.1 + sizes[0][1] + Math.min(1.8, sizes[1][1]) + Math.max(sizes[0][0], sizes[1][0]) * .26 : Math.max(3.1, 1.95 + sizes[0][1] + sizes[1][1] + (sizes[0][0] + sizes[1][0]) * .5); for (const [s, k] of [['mine', -1], ['foe', 1]]) { const q = spots[s], c = spots.center; q.set(c.x + dirv.x * D * .5 * k, c.y, c.z + dirv.z * D * .5 * k); q.y = standAt(q.x, q.z, spots.base[s]); const m = model[s], sea = m?.id === 'saltmother' && G.world?.points?.sea; if (sea) q.set(sea.x, sea.y, sea.z); /* she stands in the cloud beside the island, not on it */ if (m && !m._moving) m.root.position.copy(q); }
    cam.ground = Math.min(spots.mine.y, spots.foe.y); people(); cam.sight.people = [heroHuman, foeHuman];
  }
  /** Room for a person: nothing solid within a shoulder's width and no ledge. PLACE lists the spots tried, as shares of the side step and extra steps back; the first is the usual one and also the last resort. Where there is no room behind (a roof, a jetty) they stand beside their omen. */
  const probe = new V3(), PLACE = [[1, 0], [.7, .5], [1.35, .3], [1, 1], [.5, 1.1], [1.7, .9], [-1, .2], [1.6, -1.2], [-1.6, -1.2], [1.5, -2.2], [-1.5, -2.2], [1.5, -2.9], [-1.5, -2.9], [1, 0]], room = (x, z, y) => { if (!G.world?.resolve) return true; probe.set(x, y + .25, z); const g = G.world.resolve(probe, .28, -1).ground; if (Math.abs(probe.x - x) + Math.abs(probe.z - z) > .01 || Math.abs(g - y) > .9 || g > standAt(x, z, y) + .16 /* a bench: nobody stands in the middle of one */) return false; for (const [a, c] of [[.45, 0], [-.45, 0], [0, .45], [0, -.45]]) if (G.world.resolve(probe.set(x + a, y + .25, z + c), .05, -1).ground < y - .9) return false; return true; };
  function people() { const right = tmp.set(-dirv.z, 0, dirv.x); for (const [h, s, k] of [[heroHuman, 'mine', -1], [foeHuman, 'foe', 1]]) { if (!h) continue; const m = model[s], q = spots[s], r = (m?.back || m?.radius || .5) + (s === 'foe' && m?.height > 3 ? 1 : 1.5), side = s === 'foe' && m?.height > 3 ? 3 : 1.5, p = h.root.position; for (const [a, e] of PLACE) { p.set(q.x + dirv.x * (r + e) * k - right.x * side * a, q.y, q.z + dirv.z * (r + e) * k - right.z * side * a); if (room(p.x, p.z, q.y)) break; } p.y = standAt(p.x, p.z, q.y); h.root.rotation.y = cam.axis + (s === 'mine' ? 0 : PI); h.root.visible = true; } }
  /** Stage light: after dark every fighter gets fill and a brighter edge, so nobody fights as a silhouette. */
  function light(m) { const k = Math.min(1, Math.max(0, G.world?.dark ?? 0, storm ? 1 : 0)); m?.root.traverse((o) => { const u = o.material?.userData; if (u?.lift) { u.lift.value = (storm ? 1.15 : .62) * k; u.rim0 ??= u.rim.value; u.rim.value = u.rim0 * (1 + 1.6 * k); } }); }
  /** Fighters lean with the hill as they do out walking, so that nobody has two feet in the sand and two in the air. */
  function lean(m, dt) { const u = m && G.ground?.under?.(m), f = m && (TILT[m.id] ?? .85); if (!u || !f) return; const r = m.root.rotation, k = dt ? 1 - Math.exp(-dt * 10) : 1, at = (v) => Math.max(-.3, Math.min(.3, v || 0)) * f; r.order = 'YXZ'; r.x += (-at(u.up) - r.x) * k; r.z += (at(u.side) - r.z) * k; }
  function lift(side) { const m = model[side]; if (!m) return; if (side === 'mine') undress(); if (tucked === m) tucked = null; G.vfx.status(m, null); G.vfx.aura(m, null); G.vfx.release(m); m.root.rotation.x = m.root.rotation.z = 0; if (G.bodies) G.bodies.give(m, m._grade); else m.dispose(); model[side] = null; cam.actors[side] = null; }
  /** The three that you can begin with, in the light of their oath: put on ready for it, or as it happens. */
  function clad(m) { if (lit || !m || !OATHLIT[m.id]) return lit; lit = oathlit(m, { vow: b.state.mine.oath?.vow, quality: G.quality }); return lit; }
  function undress() { lit?.off(); lit = null; }
  /** Bigger while it lasts, for the lens as well. */
  const sized = (m, on) => { m._span = m._reach = null; const k = on ? OATHLIT[m.id] : 1; seat('mine', { height: Math.max(m.height, Math.min(2.95, m.height * k)) /* past three metres the lens takes it for a colossus */, radius: m.radius * k }); };
  /** A legend is as big as a house until it is yours; then it is the right size to stand beside you, and you can see past it. */
  function fit(m, k) { m._full ||= [m.height, m.radius]; m.rest.get(m.body).s.setScalar(k); m.height = m._full[0] * k; m.radius = m._full[1] * k; m._span = m._reach = null; /* measured at the size it had before */ }
  function put(side, id, rare) { lift(side); const look = lookOf({ id, rare }), m = G.bodies ? G.bodies.take(look) : makeOmen(look, { quality: G.quality }); m._grade = G.quality; if (OMENS[id].one) fit(m, side === 'mine' ? .5 : 1); model[side] = m; m.root.rotation.y = cam.axis + (side === 'mine' ? 0 : PI); light(m); G.scene.add(m.root); space(); seat('mine', model.mine); seat('foe', model.foe); m.root.position.copy(spots[side]); m.update(0); return m; }
  const aspectOf = (id) => OMENS[id]?.aspects?.[0] || 'dawn', chest = (m) => { const p = m.anchors?.chest ? m.anchors.chest.getWorldPosition(new V3()) : m.root.position.clone(); return p; }, above = (m) => { const p = m.root.position.clone(); p.y += m.height * 1.05; return p; };
  const command = (side) => { const h = side === 'mine' ? heroHuman : foeHuman; try { h?.play?.('command'); } catch { /* no such clip */ } };

  // ---------------------------------------------------------------- small beats
  /** An omen is heard once in a battle, the first time it comes out, and never again: more than that gets on your nerves. */
  let met = new Set(); const greet = (e) => { const k = e.side + e.index; if (!met.has(k)) { met.add(k); cry(e.omen); } };
  const word = (m, text, kind) => m && ui().floater(text, above(m), kind);
  function harm(e, i = 0) { // one damage event landing: numbers, plate, and a flinch if a move did it
    const m = model[e.side], v = view[e.side]; if (v) v.hp = e.hp; const p = ui().hp(e.side, e.hp, e.max); if (!m) return p; if (e.amount > 0) word(m, String(e.amount), e.crit ? 'crit' : e.eff < 1 ? 'weak' : 'hit');
    if (e.source === 'move' || !e.source) { m.flash(e.crit ? 0xfff2b0 : 0xffffff, .22); m.play('hurt'); if (acting?.aspect) sfx('hit_' + acting.aspect, { pitch: 1 + i * .06, vol: .8 }); sfx(e.crit ? 'crit' : e.eff > 1 ? 'strong' : e.eff < 1 ? 'weak' : 'hit', { pitch: 1 + i * .05, vol: .8 }); if (e.crit) { G.vfx.lines(.3, .7); cam.punch(.14); } }
    else { m.flash(0xc8402f, .2); if (e.source === 'status' && v?.status) G.vfx.beat(m, v.status, 'hurt'); else G.vfx.burst(chest(m), HARM[e.source] || 'fang'); sfx('weak'); } return p;
  }

  /** The engine only says it when a status costs somebody the turn: find out who, and show it. */
  function halted(text) { for (const side of ['mine', 'foe']) { const v = view[side], end = STATUS[v?.status]?.stop?.replace('{x}', ''), m = model[side]; if (!end || !m || !text?.endsWith(end)) continue; const both = view[other(side)]?.status === v.status, name = view.mine?.name || OMENS[view.mine?.id]?.name; if (both && (text.toLowerCase() === (name + end).toLowerCase()) !== (side === 'mine')) continue; if (cam.actors[side]) shoot('impact', side); G.vfx.beat(m, v.status, 'stop'); return; } }

  // ---------------------------------------------------------------- event players
  const EV = {
    async say(e, next) {
      const sun = model.foe?.id === 'glarion', stuff = sun ? 'ember' : 'glass';
      if (e.phase === 2 && model.foe) { G.vfx.lines(.9, .9, sun ? 0xfff0c0 : 0xbffcf0); G.vfx.flash(sun ? 0xfff6dc : 0xe2ffff, .3, .6); G.vfx.shake(.22, .9); shoot('hero', 'foe'); acting = null; model.foe.play('energy'); G.vfx.burst(chest(model.foe), stuff); }
      if (e.charge && model.foe) { if (e.broken) { G.vfx.status(model.foe, view.foe?.status || null); G.vfx.burst(chest(model.foe), 'glass'); G.vfx.shake(.12, .4); sfx('hit_glass'); shoot('impact', 'foe'); } else { shoot('hero', 'foe'); model.foe.play('energy'); G.vfx.status(model.foe, 'charge'); G.vfx.mood(sun ? 0x0d0612 : 0x061c30, sun ? 3 : 2.4, .9); sfx('cast_' + stuff); } }
      halted(e.text); const p = ui().message(e.text); // lines that announce something run underneath it
      if (next && ['move', 'telling', 'oath', 'send', 'recall', 'chime', 'faint', 'evolve'].includes(next.t)) { if (next.t === 'move' && !LATE.has(next.move)) command(next.side); await wait(next.t === 'move' ? .42 : .3); } else await p;
    },
    async send(e) {
      const boss = !!e.boss, wild = boss || b.state.kind === 'wild' && e.side === 'foe', first = !view[e.side]; view[e.side] = { ...(e.mon || {}), id: e.omen, index: e.index, boss }; const snap = e.mon || b.state[e.side].party[e.index], m = put(e.side, e.omen, snap.rare); m.root.visible = false; if (e.part) { m.setPart?.(1, true); if (e.part > 1) m.setPart?.(2); } if (!wild) command(e.side);
      if (wild) { m.root.visible = true; if (boss) shoot('hero', 'foe', { orbit: .12, off: .35, pitch: cam.far ? .2 : -.24, fov: 58 }); else shoot('meet', 'foe'); m.play('appear'); greet(e); if (snap.rare) { G.vfx.burst(chest(m), 'dawn'); sfx('shard', { vol: .8 }); } G.vfx.stage?.focus.copy(chest(m)); G.vfx.lines(boss ? 1.1 : .45, .42, boss ? 0xbfeef0 : 0xffffff); if (boss) { G.vfx.shake(.2, 1.1); G.vfx.mood(0x061c30, 2.4, .9); } sfx(boss ? 'thunder' : 'cast_' + aspectOf(e.omen), { vol: .6 }); await wait(boss ? 2 : first ? 1.15 : .8); }
      else { shoot('meet', e.side); sfx('send'); await G.vfx.arrive(m, aspectOf(e.omen), () => { m.root.visible = true; m.play('appear'); greet(e); }); await wait(.3); }
      ui().refresh(e.side, snap); G.vfx.status(m, snap.status || null, b.state[e.side].party[e.index]?.statusTurns); if (b.hazards[e.side]) G.vfx.hazard(e.side, b.hazards[e.side], spots[e.side], m.radius + .9);
    },
    async recall(e) { const m = model[e.side]; if (!m) return; shoot('meet', e.side); sfx('recall'); G.vfx.status(m, null); G.vfx.aura(m, null); await G.vfx.depart(m, aspectOf(m.id)); lift(e.side); },
    async move(e, next, events, i) {
      const late = LATE.has(e.move), user = model[e.side], tgt = model[e.target] || user, base = MOVES[e.from || e.move] || MOVES[e.move], hits = []; let j = i + 1; while (hits.length < (e.hits || 0) && events[j]?.t === 'damage' && (events[j].source || 'move') === 'move' && events[j].side === e.target) hits.push(events[j++]);
      if (!tgt || !user && !late) return j - 1; if (e.later) { shoot('self', e.side); try { user.play('wash'); } catch { user.play('happy'); } await wait(.9); return j - 1; /* Because I Like: not now */ } if (base?.effects.charge) G.vfx.status(user, view[e.side]?.status || null); const self = e.target === e.side; acting = { side: e.side, shot: null, heavy: HEAVY.has(e.move) || e.halved === false, quick: base?.priority > 0, aspect: e.miss ? null : e.aspect || base?.aspect }; shoot(late ? 'impact' : self ? 'self' : 'duel', late ? e.target : e.side, { cut: true }); acting.shot = self ? 'self' : 'duel';
      if (!late) user.play(base?.cls === 'p' ? 'attack' : self && base?.effects?.heal ? 'happy' : 'energy'); sfx(e.move === 'firstleaf' ? 'leaf_go' : 'cast_' + (e.aspect || base?.aspect || 'fang')); if (OWN[e.move]) wait(OWN[e.move][1]).then(() => sfx(OWN[e.move][0], { vol: OWN[e.move][2] || .8 })); let done = 0; const bars = [], land = (k) => { while (done <= k && done < hits.length) bars.push(harm(hits[done], done++)); };
      await G.vfx.playMove(e.move, { from: late ? spots[e.side] : user.root.position, to: tgt.root.position, fromOmen: user || tgt, toOmen: self ? user : tgt, miss: !!e.miss, hits: hits.length || undefined, aspect: e.aspect, mode: e.mode, onImpact: land }); land(99); acting = null; if (e.miss) { word(tgt, 'Miss', 'word'); sfx('miss'); } await Promise.all(bars); await wait(e.miss ? .15 : .22); return j - 1;
    },
    async damage(e) { if (cam.actors[e.side]) shoot('impact', e.side); await wait(.12); await harm(e); await wait(.18); },
    async heal(e) { const m = model[e.side]; if (view[e.side]) view[e.side].hp = e.hp; if (m) { word(m, '+' + e.amount, 'heal'); G.vfx.ambient.sparkle(chest(m), 0x9ff0c8, 10); m.flash(0x9ff0c8, .35); } sfx('heal'); await ui().hp(e.side, e.hp, e.max); },
    async status(e) { const m = model[e.side], was = view[e.side]?.status; if (view[e.side]) view[e.side].status = e.status; ui().status(e.side, e.status); if (!m) return; if (e.status) { shoot('impact', e.side); sfx('status'); if (AILS[e.status]) sfx(AILS[e.status], { vol: .45 }); if (e.status === 'jolt') G.vfx.burst(chest(m), 'storm'); else G.vfx.beat(m, e.status, 'on'); } else { G.vfx.beat(m, was, 'off'); if (was) sfx('status_off'); } G.vfx.status(m, e.status || null); await wait(e.status ? .45 : .15); },
    async stage(e, next) { const m = model[e.side]; if (!m) return; word(m, `${STAT[e.stat] || e.stat} ${e.delta > 0 ? 'up' : 'down'}${Math.abs(e.delta) > 1 ? ' sharply' : ''}`, e.delta > 0 ? 'heal' : 'weak'); if (next?.t === 'stage') { await wait(.16); return; } sfx(e.delta > 0 ? 'buff' : 'debuff'); await Promise.race([G.vfx.shift(m, e.delta > 0), wait(.55)]); },
    async weather(e) { storm = e.id === 'dust'; light(model.mine); light(model.foe); shoot('wide'); G.vfx.weather(e.id || null, spots.center); if (e.id) sfx({ squall: 'thunder', kingtide: 'splash', glassfall: 'cast_glass', glare: 'cast_dawn', fog: 'cast_gale', snow: 'snowfall' }[e.id] || 'cast_gale'); await wait(e.id ? .8 : .35); },
    async hazard(e) { b.hazards[e.side] = e.id || null; G.vfx.hazard(e.side, e.id || null, spots[e.side], (model[e.side]?.radius || .5) + .9); await wait(.25); },
    async snare(e) { const m = model[e.side]; if (!m) return; const tie = { bogdown: 'bog', snowedin: 'snow', hookandhug: 'burr', lockstep: 'magnet' }[e.by]; if (tie) G.vfx.mark(m, tie, e.on); else G.vfx.bind?.(m, e.on); sfx(e.on ? 'status' : tie === 'burr' ? 'snip' : 'cast_gale', { vol: .5 }); await wait(e.on ? .3 : .1); },
    async wall(e) { G.vfx.mark(model[e.side], e.t, e.on); await wait(e.on ? .2 : .1); }, async sewn(e) { await this.wall(e); }, async amber(e) { shoot('wide'); G.vfx.amber?.(e.on, spots.center); sfx(e.on ? 'cast_dawn' : 'cast_gale', { vol: .5 }); await wait(e.on ? .8 : .35); }, async yawn(e) { await this.wall(e); }, async post(e) { sfx(e.on ? 'cast_echo' : 'chime_throw', { vol: .5 }); await this.wall(e); }, async signed(e) { await this.wall(e); }, async bubble(e) { sfx(e.on ? 'cast_tide' : 'chime_throw', { vol: .5 }); await this.wall(e); }, async warm(e) { G.vfx.warm?.(e.side, e.on, spots[e.side]); if (e.on) sfx('cast_dawn', { vol: .5 }); await wait(e.on ? .5 : .2); },
    async telling(e) { const m = model[e.side]; ui().telling(e.side, e.mode); if (!m) return; if (!e.mode) { m.setTelling(null); G.vfx.aura(m, null); sfx('debuff', { vol: .5 }); await wait(.3); return; } command(e.side); acting = { side: e.side, shot: 'hero', heavy: true }; shoot('hero', e.side); sfx('telling_' + e.mode); m.play('energy'); wait(1.5).then(() => { m.setTelling(e.mode); m.play('happy'); }); await G.vfx.telling(m, e.mode); acting = null; await wait(.15); },
    /** The bond fills: it shows on its button. Full: whatever it is going to wear is made now, while there are words on the screen. */
    async bond(e) { if (e.fill >= 1) { sfx('chime_seal', { vol: .6 }); const m = model.mine; if (m) { clad(m); G.vfx.ambient.sparkle(chest(m), 0xffcf5a, 14); m.flash(0xffe9a0, .5); } } },
    async oath(e, next, events, i) {
      const m = model.mine; if (!m) return; if (!e.on) { if (!lit?.k || events.slice(i).some((q) => q.t === 'end')) return; /* won: it stays as it is for the picture of the two of you */ sfx('status_off'); for (let k = 12; k >= 0; k--) { lit?.set(k / 12); await wait(.05); } sized(m, false); undress(); return; }
      const o = clad(m); if (!o) return; ui().telling('mine', null); m.setTelling(null); G.vfx.aura(m, null); command('mine'); acting = { side: 'mine', shot: 'hero', heavy: true }; shoot('hero', 'mine', { orbit: -.05, front: true }); sfx('evolve'); m.play('energy'); wait(2.05).then(() => sfx('bells', { vol: .8 })); await G.vfx.oath(m, (k) => o.set(k)); o.set(1); sized(m, true); acting = null; m.play('happy'); await wait(.55);
    },
    async trait(e) { const m = model[e.side]; if (m) { m.flash(0xffd98a, .4); G.vfx.ambient.sparkle(above(m), 0xffd98a, 6); } sfx('cast_' + aspectOf(m?.id), { vol: .35 }); await ui().message(e.text); },
    async faint(e) { const m = model[e.side]; if (!m) return; G.vfx.status(m, null); G.vfx.aura(m, null); m.setTelling(null); shoot('faint', e.side); sfx('faint'); await Promise.race([m.play('faint'), wait(1.8)]); if (!view[e.side]?.boss) { await G.vfx.depart(m, null, true); m.root.visible = false; const o = other(e.side); if (model[o] && (view[o]?.hp ?? 1) > 0) { if (tucked === model[o]) { tucked.root.visible = true; tucked = null; } shoot('self', o); } /* whoever is still standing, not the paving */ } else await wait(.6); },
    async chime(e) { const m = model.foe; if (!m) return; try { heroHuman?.play?.('ring'); } catch { /* no such clip */ } shoot('chime'); sfx('chime_throw'); rung.n = 0; rung.kind = e.chime; G.vfx.status(m, null); await G.vfx.chime(spots.foe, e.rings, e.caught, m, { kind: e.chime, aspect: aspectOf(m.id) }); if (e.caught) { m.root.visible = false; try { heroHuman?.play?.('cheer'); } catch { /* same */ } } else { m.play('happy'); G.vfx.status(m, view.foe?.status || null); } ui().chimeResult?.(e.rings, e.caught); await wait(.2); },
    async xp(e) { const v = view.mine; if (!v || e.index !== v.index) return; if (e.progress !== undefined) { if (e.level) await ui().xp?.(1); if (e.level) { v.level = e.level; v.hp = e.hp ?? v.hp; v.max = e.max ?? v.max; v.xp = e.progress; ui().refresh('mine', v); const m = model.mine; if (m) { shoot('self', 'mine'); m.play('happy'); G.vfx.burst(chest(m), aspectOf(m.id)); G.vfx.shift(m, true, 0x7ff0dc); } sfx('level'); await wait(.35); } await ui().xp?.(e.progress); v.xp = e.progress; } },
    async evolve(e) { await ui().message(null); const rare = b.state.mine.party[e.index]?.rare; let m = model.mine; if (!m || m.id !== e.from || !m.root.visible) m = put('mine', e.from, rare); G.vfx.status(m, null); m.setTelling(null); acting = { side: 'mine', shot: 'hero', heavy: true }; shoot('hero', 'mine', { orbit: -.22 }); sfx('evolve'); cry(e.from); await G.vfx.evolve(m, () => { const n = put('mine', e.to, rare); n.play('appear'); cry(e.to); }); acting = null; const live = b.state.mine.party[e.index]; if (view.mine) Object.assign(view.mine, { id: e.to, index: e.index }); if (live) ui().refresh('mine', live); model.mine?.play('happy'); await wait(.9); },
    async end(e) { if (e.result === 'win' || e.result === 'caught') await triumph(e.result === 'win'); else await wait(.5); },
  };
  /** Won. Whoever lost first, on one knee; then the two of you, side by side and turned to the lens: you leap, you land, you hold it. Nothing is cut off half way: run() goes dark before anybody is put back. */
  async function triumph(beaten) {
    if (tucked && tucked === model.mine) { tucked.root.visible = true; tucked = null; } const m = model.mine?.root.visible ? model.mine : null, h = heroHuman; await ui().message(null); ui().plate?.('mine', false); ui().plate?.('foe', false); if (m) { G.vfx.status(m, null); G.vfx.aura(m, null); m.setTelling(null); }
    if (beaten && foeHuman) { shoot('person', foeHuman, { ui: 'clear', min: 1.4, who: (d) => { const o = foeHuman.root.position; d.free.y0 = -.84; d.free.y1 = .88; for (const x of [-.55, .55]) for (const y of [.02, 1.7]) d.add(o.x + x, o.y + y, o.z); } }); foeHuman.play('defeat'); await wait(1.25); }
    if (!h) { if (m) { shoot('self', 'mine'); m.play('happy'); } return wait(1.2); }
    const q = spots.mine, r = m ? Math.max(m.radius, (m._span?.x || 0) * .9) : 0, p = h.root.position, was = p.clone(), rx = -dirv.z, rz = dirv.x; let ok = !m;
    if (m) for (const [side, fwd] of [[-1, .35], [1, .35], [-1, .9], [1, .9], [-1, 1.4], [1, 1.4], [-.7, 1.7], [.7, 1.7], [-1, -.3], [1, -.3]]) { const x = q.x + rx * (r + .62) * side + dirv.x * r * fwd, z = q.z + rz * (r + .62) * side + dirv.z * r * fwd; if (room(x, z, q.y)) { p.set(x, standAt(x, z, q.y), z); ok = true; break; } }
    if (!ok) p.copy(was); shoot(ok ? 'glory' : 'self', 'mine'); tuck(); const to = (o) => Math.atan2(cam.pos.x - o.x, cam.pos.z - o.z);
    h.root.rotation.y = to(p); h.play('victory'); if (m) { m.root.rotation.y = cam.axis + wrap(to(q) - cam.axis) * .7; m.play('happy').then?.(() => { if (model.mine === m && api.active) m.play('happy'); }); await wait(.55); G.vfx.burst(chest(m), aspectOf(m.id)); }
    await wait(foeHuman ? 1.95 : 1.55);
  }
  async function play(events) { for (let i = 0; i < events.length; i++) { const e = events[i]; try { const to = await EV[e.t]?.(e, events[i + 1], events, i); if (e.t === 'move' && to > i) i = to; } catch (err) { console.error('battle event', e.t, err); acting = null; } } }

  // ---------------------------------------------------------------- the battle
  async function run({ setup, spot, foeHuman: rival = null }) {
    b = api.last = createBattle({ night: (G.world?.dark ?? 0) > 0.5, ...setup }); b.hazards = { mine: null, foe: null }; met = new Set(); storm = false; fast = G.state?.settings?.battleSpeed || 1; G.vfx.speed = fast; G.vfx.clear(); G.vfx.onCue(onCue); back = { fov: G.camera.fov, humans: [] }; const at = (p) => new V3(p.x, p.y || 0, p.z); spots = { mine: at(spot.mine), foe: at(spot.foe), center: at(spot.center || spot.mine).lerp(at(spot.center || spot.foe), .5) }; spots.base = { mine: spots.mine.y, foe: spots.foe.y };
    dirv.subVectors(spots.foe, spots.mine).setY(0); if (dirv.lengthSq() < .01) dirv.set(0, 0, 1); dirv.normalize(); cam.axis = wrap(Math.atan2(dirv.x, dirv.z)); cam.flip = 1; cam.far = spot.far || 0; heroHuman = G.player?.human || null; foeHuman = rival; view = { mine: null, foe: null }; for (const h of [heroHuman, foeHuman]) if (h) { const o = h.root; back.humans.push([h, o.position.clone(), o.rotation.y, o.visible, o.parent]); if (!o.parent) G.scene.add(o); try { h.play('idle'); } catch { /* same */ } }
    const ids = new Set([...setup.mine.party.flatMap((m) => [m.id, OMENS[m.id]?.evolve?.to]), ...setup.foe.party.map((m) => m.id)].filter(Boolean)); cam.actors.mine = cam.actors.foe = { spot: spots.mine, h: 1, w: .5 }; cam.actors.foe = { spot: spots.foe, h: 1, w: .5 }; space(); G.scene.updateMatrixWorld(); cam.calls = 0; G.world?.unveil?.(spots.center); cam.sight.build(G.world?.group, spots.center, (x, z) => groundAt(x, z, spots.center.y), G.world?.heightAt); shoot('wide'); api.active = true; let result = 'fled';
    try {
      await loadOmens([...ids]); G.vfx.warm(); const events = b.start(); if (['slumberg', 'neverwing'].includes(setup.foe.party[0].id)) { const i = events.findIndex((e) => e.t === 'send' && e.side === 'foe'); if (i > 0) events.unshift(...events.splice(i, 1)); } /* a hill cannot come in after the words about it: it stands there while they are said */ ui().open({ mine: b.state.mine, foe: b.state.foe, kind: setup.kind || 'wild' }); ui().plate?.('mine', false); ui().plate?.('foe', false); await wait(.35);
      if (foeHuman) { shoot('person', foeHuman); { const does = gestureFor(setup.foe.intro)?.[2] || 'command'; try { foeHuman.play(foeHuman.anims?.[does] ? does : 'command'); } catch { /* same */ } } await wait(.5); } await play(events);
      while (!b.over) {
        if (b.state.mustSwitch) { shoot('command'); await ui().message(null); const index = await ui().chooseSwitch(b.state.mine.party, true, b.state.mine.active); if (index != null) await play(b.choose({ type: 'switch', index })); continue; }
        await ui().message(null); const pick = ui().commands(b); shoot('command'); model.mine?.play('idle'); let a = await pick; if (!a) continue; if (a.type === 'chime' && a.quality == null) { shoot('ringing'); a = { ...a, quality: await ui().chimeGame(setup.difficulty, a.id) }; } fast = G.state?.settings?.battleSpeed || 1; G.vfx.speed = fast; await play(b.choose(a));
      }
      result = b.result; await ui().message(null); await G.ui.fade?.(1, .35);
    } catch (err) { console.error('battle scene', err); result = b.result || 'fled'; } finally { leave(); }
    return result;
  }
  function leave() { ui().close(); lift('mine'); lift('foe'); G.vfx.onCue(null); G.vfx.clear(); G.vfx.speed = 1; for (const [h, p, ry, vis, parent] of back.humans) { h.root.position.copy(p); h.root.rotation.y = ry; h.root.visible = vis; if (!parent) h.root.removeFromParent(); try { h.play('idle'); for (let i = 0; i < 10; i++) h.update(.05); /* arms down before the light is back */ } catch { /* same */ } } G.camera.fov = back.fov; G.camera.updateProjectionMatrix(); cam.shot = null; acting = null; timers.length = 0; api.active = false; }
  /** The two people step out of the picture while the lens is right behind one of them: the back of a head never hides an omen. */
  let tucked = null; const SOLO = new Set(['meet', 'self', 'hero', 'faint', 'cast', 'glory']);
  /** While the picture is about one omen, the other one is not in it if it would stand between them and the lens: no top of a head along the lower edge. */
  function tuck() {
    if (tucked && !cam.held.mine && !cam.held.foe) return; /* it has gone and the next is on its way: the picture is still about them */ const one = cam.held.mine !== cam.held.foe && SOLO.has(cam.shot?.name), s = one ? model[cam.held.mine ? 'mine' : 'foe'] : null, o = one ? model[cam.held.mine ? 'foe' : 'mine'] : null, e = G.camera.matrixWorld.elements, deep = (m) => (G.camera.position.x - m.root.position.x) * e[8] + (G.camera.position.y - m.root.position.y - m.height / 2) * e[9] + (G.camera.position.z - m.root.position.z) * e[10], hide = s && o && deep(o) < deep(s) - s.radius ? o : null;
    if (tucked && tucked !== hide) { if (tucked === model.mine || tucked === model.foe) tucked.root.visible = true; tucked = null; } if (hide && hide.root.visible) { hide.root.visible = false; tucked = hide; }
  }
  function aside() { const c = G.camera, e = c.matrixWorld.elements, fl = Math.hypot(e[8], e[10]) || 1; for (const h of [heroHuman, foeHuman]) { if (!h) continue; const p = h.root.position, dx = p.x - c.position.x, dz = p.z - c.position.z, l = Math.hypot(dx, dz); h.root.visible = cam.shot?.name === 'person' || (cam.shot?.name === 'glory' && h === heroHuman) || cam.shot?.name === 'wide' || l > (h.root.visible ? 2.7 : 3) || -(dx * e[8] + dz * e[10]) / fl < -.3; } }
  function update(dt) {
    if (!api.active) return; const d = G.vfx.dt, t = dt * fast; for (let i = timers.length - 1; i >= 0; i--) if ((timers[i].t -= t) <= 0) { const q = timers[i]; timers.splice(i, 1); q.ok(); }
    model.mine?.update(d); model.foe?.update(d); lean(model.mine, d); lean(model.foe, d); heroHuman?.update(t); foeHuman?.update(t); cam.update(dt); aside(); tuck(); G.vfx.applyShake(G.camera);
  }
  const api = { run, update, active: false, last: null, director: cam, again, /** The ground they fight on, for whatever grows there. */ get ring() { return api.active && spots ? { x: spots.center.x, z: spots.center.z, r: spots.mine.distanceTo(spots.foe) / 2 + 2.6 } : null; }, get models() { return model; }, shoot };
  return api;
}
