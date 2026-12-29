// Chapter two, the Vitrine: beats, objectives, the people and things you can walk up to, and the scenes between them. All the words are in script2.js; how a story is
// told, and what main.js gets from it and gives to it, is written at the top of teller.js.
//
//   createStory(G)                     the story of the Vitrine, the same interface as js/story/index.js
//   harbour(t, book, people, things)   what this chapter adds to the isle: Captain Finch on Lowbell's jetty, the crossing, and what home says once it is over
//
// More HOOKS, all optional like the others
//   await G.race.run('practice' | 'race')   Tully's hoops, and his nine gates against the clock -> { hit, of, secs, quit }. Called when no scene is running: it takes you to the
//                                     top, lends you a board if you have none, and lets go of you at the bottom.   G.race.par  Tully's own time in seconds
//   bus 'mirror:open' {id, opens}     light has come to rest on a glass eye: opens is 'kiln' (the hall's door) or 'book' (the cage round the order book)
//   G.world.setMirage(0..1)  setLampColour(hex|null)  setTide(0..1)  setBeacon(bool)  setGate(id, open)
//   G.vfx.telltale(lamp, { from, hold }) -> { verse(text), go(), then }      the lamp listens: a line of light for every right thing said, and it catches on go()
//   await G.ui.menu.restore()         the struck page of the Ledger writes itself again, in your hand          bus 'story:restore' says the same thing
import * as BOOK from './script2.js';
import * as ITEMS from '../data/items.js';
import { displayName } from '../data/omens.js';
import { createTeller } from './teller.js';
import { createActing } from './acting.js';
import { createCaravan } from '../vfx/caravan.js';
import { crossing, BEATS as THREE, SAFE as SAFE3 } from './crossing.js';

const { SCENES, EXTRAS, STONES, LOOKS, CARDS, HOME, ERRANDS } = BOOK;
export const BEATS = ['vsail', 'vland', 'vtown', 'vboard', 'vjuno', 'vposy', 'vkiln', 'vkeeper', 'vharrow', 'vtell', 'vend'];
/** Worth a save the moment they go up, even in the middle of a scene. */
export const SAFE = ['vsail', 'vland', 'vtown', 'vboard', 'vjuno', 'vposy', 'vdoor', 'vsable', 'vkiln', 'vlioness', 'vkeeper', 'vstorm', 'metRhona', 'vharrow', 'vtell', 'vend'];
const LINES = { drumlin: ['drumlin', 'gorrumble', 'thundermoor'], tollkin: ['tollkin', 'knellhulk', 'steepletide'], stokit: ['stokit', 'hearthgar', 'grimforge'] };
const COUNT = ['None', 'One', 'Two', 'Three', 'Four', 'Five'], LAMP_LOW = 0x8a5a2c;
export const LAMP_TOLD = 0x5fe0d0;
const clamp = (v) => Math.min(1, Math.max(0, v));
/** Captain Finch's page: the chart, what is still to be found over there, and a last chance to stay. The very first crossing goes without it: she has asked you already, and the story sails on. */
const aboard = async (G, to) => (G.ui.travel ? G.ui.travel(to) : true);

/* ==================================================================== the Vitrine */
export function createStory(G) {
  const book = { ...BOOK, TALK: { ...BOOK.TALK }, region: 'vitrine', beats: [...BEATS, ...THREE], objective, tick, cues: {}, tokens: { board: () => ({ touch: 'Tap the board button', gamepad: 'Press the left shoulder button' }[G.input?.device] || 'Press B'), steer: () => ({ touch: 'Push the stick', gamepad: 'Push the left stick' }[G.input?.device] || 'Press A or D'), partner, par: () => par() } };
  const t = createTeller(G, book), { flag, has, list, ui, P, v3, off, npcAt, sfx, music, say, talk, hush, scene, after, shot, two, toast, setTime, setWeather, refresh, goal, giveItem, heal, battle, duel, chat, add, trig, arm } = t;
  let falls = 0, called = true, mirage = -1, tale = null, tide = null, looking = false, telling = false, caravan = null; const shown = { hare: false, kite: null, mirror: false, free: 0 };      // looking: loose in Posy's room, with something to read. telling: they are all sitting round you. shown: who is only there for a few lines
  const par = () => Math.round(G.race?.par || 40), storming = () => flag('vstorm') && !flag('vtell');
  /** Your first omen as it is called today; if it is resting on the isle, whoever walks in front. */
  function partner() { const own = LINES[t.starter()], party = G.state.party || [], m = party.find((q) => own.includes(q.id)) || party[0]; return m ? displayName(m) : 'your first one'; }

  /* ---------------------------------------------------------------- sound and light */
  /** A sound this chapter asked for, or the nearest one the game already has. */
  const hear = (id, or, o) => sfx(!G.audio?.ids || G.audio.ids.sfx.includes(id) ? id : or, o);
  const wind = (id) => G.audio?.ambience?.(id);
  /** Back to whatever plays here when nobody is talking. */
  const air = () => { const p = G.player?.pos; music(G.region?.song?.(p && G.world?.zoneAt?.(p.x, p.z)?.id, G.state.time ?? 12, flag) || 'vroute'); wind(G.region?.ambience || 'wind'); };
  const wait = async (secs) => { await ui().wait?.(secs); };
  /** Drive something from 0 to 1 while everybody waits. */
  const over = async (secs, fn) => { for (let k = 0; k < 1 && ui().wait; k += 0.05 / secs) { fn(clamp(k)); await wait(0.05); } fn(1); };
  /** Not before this hour. If that is a long way off, the light changes behind shut eyes. */
  const evening = async (h) => { const now = G.state.time ?? 0; if (now >= h) return; const far = h - now > 0.6; if (far) await ui().fade(1, 0.35); setTime(h); if (far) { act.pose('glarion', prowling() ? 'sleep' : null); await wait(0.25); await ui().fade(0, 0.6); } };
  /** Turn to where the way goes on, and the lens behind you. */
  const outward = (p) => { const me = G.player?.pos; p = v3(p); if (!me || !p) return; G.player.face?.(p); if (G.cam) G.cam.yaw = Math.atan2(p.x - me.x, p.z - me.z) + Math.PI; };
  const lampwise = () => { G.world?.setLampColour?.(flag('vtell') ? LAMP_TOLD : flag('vstorm') ? LAMP_LOW : null); G.world?.setBeacon?.(!flag('vharrow') || flag('vtell')); };

  /* ---------------------------------------------------------------- places this chapter works out for itself */
  const rise = (p, y) => (p ? { ...v3(p), y: v3(p).y + y } : null);
  /** A point `k` of the way from one place to another. */
  const between = (a, b, k, y = 0) => { a = v3(a); b = v3(b); return a && b && { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k + y, z: a.z + (b.z - a.z) * k }; };
  /** A thing you are bending over: seen past you, from whichever side is free. up: how high the middle of it is. */
  function peek(p, up, secs = 0.7, r = 2.3) {
    const q = v3(p), me = G.player?.pos, W = G.world, T = G.THREE; if (!q || !me) return null; const a0 = Math.atan2(me.x - q.x, me.z - q.z), at = (d) => ({ x: q.x + Math.sin(a0 + d) * r, y: q.y + up + (r > 2 ? 1.1 : 0.8), z: q.z + Math.cos(a0 + d) * r }), look = { x: q.x, y: q.y + up - 0.3, z: q.z }, V = (o, y = 0) => new T.Vector3(o.x, o.y + y, o.z);
    const free = (l) => { const f = V(l, -0.3); W.resolve(f, 0.25, -9); return Math.hypot(f.x - l.x, f.z - l.z) < 0.02 && W.raycastCamera(V(l), V(look)) > r * 0.78; }; return shot(look, at((T && W.resolve && W.raycastCamera && [0.9, -0.9, 1.3, -1.3, 0.6, -0.6, 1.8, -1.8].find((d) => free(at(d)))) ?? 0.9), secs, true);
  }
  const door = () => v3(P().glassDoor) || v3(P().arena), flame = () => v3(P().lamp) || rise(door(), 17);
  const pool = () => v3(P().mirage) || off(P().topmast, 14, 20), desk = () => v3(P().book) || off(P().kilnHall, 3, -3);
  const tells = () => telling || flag('vtell'), stage = (x, z) => off(door(), -z, x);                                      // where everybody is once you sit down to tell it, and from then on. stage: metres east of her door, and south of it
  const seat = () => off(door(), 1.1, -3.4);                                                                        // where you sit to tell it: in front of the lamp, a little to one side
  const ashore = () => off(P().landing || P().spawn, -1.5, 1.7);                                                    // Juno, off the boat before anybody else
  const watcher = () => { const s = npcAt('sable', 'kilnHall'); return s && flag('vsable') ? { ...s, x: s.x - 4.3, z: s.z + 0.7 } : s; };                // Sable, once you are done with each other: in the middle of the hall, out of the way of the last mirror
  const study = () => (flag('vkeeper') && !flag('vroom') && P().room ? off(P().room, 1.3, 1.3) : { ...(tells() ? stage(-2.3, 1.5) : stage(-3.5, 3.8)), ry: door().ry + Math.PI });       // Posy among her notes; at the head of her old tortoise; or beside her lamp, looking out over the sand
  const lair = () => off(P().kilnYard, 0, -6.5), prowl = () => off(P().kilnYard, 1.9, -4);                          // the lion across your way out of the Kiln, and Rhona beside it
  const ledge = () => (tells() ? stage(-3.6, -2.8) : npcAt('junoTop', 'arena', -2, 2));                                                             // Juno, up by the lamp
  const challenger = () => { const a = tells() ? stage(-7.2, 1.8) : off(P().arena, 0, flag('vharrow') ? 3 : -2.4); return a && { ...a, ry: 1.57 }; };      // at the head of the stair; later, closer to the light
  const boat = () => { const b = v3(P().brack), n = npcAt('brack', 'landing', 16, 16); return b ? { ...n, x: b.x, y: b.y, z: b.z, ry: b.ry || n.ry } : n; };
  const strand = (side, fwd) => { const b = boat(); return { ...off(b, side, fwd) }; };                             // on the dry sand round Brack's boat
  const dogLost = () => flag('vjuno') && !flag('vdogDone'), prowling = () => (flag('vkiln') && !flag('vlioness') && !flag('vkeeper')) || (flag('vlion') && !flag('vshore'));

  /** The lens lower or higher in an upright picture, where the words take the lower third. */
  const low = (tall, wide) => ((G.camera?.aspect || 1.6) < 1 ? tall : wide); let lit1 = false;
  /** Right behind you, looking up at the glass, with room for the words. */
  const glass = (secs = 0.9) => { const s = seat(), f = flame(), k = low(1.36, 0.82); if (s && f) { const from = { x: s.x - (f.x - s.x) * k, y: s.y + 1, z: s.z - (f.z - s.z) * k }; shot(between(from, { ...f, y: s.y + (f.y - s.y) * low(0.57, 0.62) }, 0.3), from, secs, true); } return t.hold('hero'); };
  /** Things that are there for a few lines only. */
  const nearDesk = () => { const d = desk(), h = v3(P().kilnHall), a = Math.atan2(h.x - d.x, h.z - d.z), V = G.THREE; for (const [q, r] of [[0, 0], [2.4, 0.5], [-2.4, 0.5], [0, 0.6], [0.8, 1.15], [-0.8, 1.15]]) { const p = { x: d.x + Math.sin(a + q) * r, y: d.y, z: d.z + Math.cos(a + q) * r }, me = G.player?.pos; if (me && Math.hypot(me.x - p.x, me.z - p.z) < 0.7) continue; if (V && G.world.resolve) { const g = new V.Vector3(p.x, p.y + 0.2, p.z); G.world.resolve(g, 0.35, -1); if (Math.hypot(g.x - p.x, g.z - p.z) > 0.05) continue; } return p; } return off(d, 1, 1); };
  const kids = (n, f) => [...Array(n)].map((_, i) => f(i, i / Math.max(1, n - 1)));
  const places = {
    /** Out over the bows of the old boat, to where the sky stops. */
    horizon(secs) { const b = boat(); return shot({ x: b.x - 150, y: b.y + low(18, 32), z: b.z - 10 }, { x: b.x + low(9.5, 7), y: b.y + low(5.3, 5.3), z: b.z + low(0.4, 3.4) }, secs, true); },   // clear of the hats of whoever jumps for joy on the quay
    lair, notes: (k) => { const r = v3(P().room); if (!r) return null; if (k === 1.5) return { x: r.x + 3.7, y: r.y + 2.2, z: r.z }; const [a, h] = [[-0.72, 2.5], [-0.24, 2.05], [0.26, 2.55], [0.74, 2.1]][k]; return { x: r.x + Math.cos(a) * 3.74, y: r.y - 0.17 + h, z: r.z - Math.sin(a) * 3.74 }; },       // the four that matter, as js/vitrine/tower.js hangs them
    eyeAt: () => v3(G.world?.eyes?.find((e) => e.opens === 'kiln')), mirrorAt: () => v3(G.world?.mirrors?.find((m) => m.puzzle === 'yard')), glass, seat, strand,
    /** The land you have come to, over your shoulders: the dry sea bed, and the town at the end of it. */
    townward: () => { const l = v3(P().landing); return [{ x: l.x + 30, y: l.y + 3.6, z: l.z - 20.6 }, { x: l.x - low(3.4, 1.8), y: l.y + 2.5, z: l.z + low(4, 2.8) }]; },
    /** The desert at night, from the edge of the rock. */
    sea: () => { const a = v3(P().arena); return [{ x: a.x - 70, y: a.y - 7, z: a.z - 4 }, { x: a.x - 9.6, y: a.y + 2.6, z: a.z - 6.4 }]; },
    /** Old Brack's boat and everybody round it. 1: from the side, with the water coming in. */
    harbour: (k) => { const b = boat(); return k ? [{ x: b.x - 0.6, y: b.y + 0.5, z: b.z }, { x: b.x - 2.6, y: b.y + 2.3, z: b.z + low(10.5, 9) }] : [{ x: b.x + 1.2, y: b.y + low(0.5, 1), z: b.z + 1.2 }, { x: b.x - low(8.6, 7), y: b.y + 2.7, z: b.z - low(3.4, 2.8) }]; },
    stair: () => off(P().arena, 0, -5), telling: tells, dark: () => !lit1, lionUp: () => { act.play('glarion', 'roar'); hear('lion', 'halcyr', { vol: 0.6 }); },
    hare: (on) => { if (on !== undefined) { shown.hare = on; t.moved(); } return shown.hare; }, mirror: (on) => { shown.mirror = on; t.moved(); },
    kite() { shown.kite ||= nearDesk(); t.moved(); const k = shown.kite; act.look('hero', rise(k, 0.4)); peek(k, low(0.45, 0.65), 0.9, 1.5); return t.hold(); },       // close by: there is not much room in a cage
    /** The last of the crates: three of them run for the door, past the two of you and out into the sun. */
    loose() {
      const d = v3(P().kilnDoor), h = v3(P().kilnHall); if (!d || !h) return false; shown.free = 1; t.moved(); sfx('crate', { vol: 0.8 }); ui().wait?.(0.55)?.then(() => sfx('crate', { vol: 0.6, pitch: 1.15 })); ui().wait?.(1.1)?.then(() => sfx('crate_rattle', { vol: 0.8 })); act.mood('sable', 'joy');
      for (const [k, s] of [[2, 0.15], [3, 0.55], [4, 1]]) ui().wait?.(s)?.then(() => { if (shown.free) { shown.free = k; t.moved(); } });
      act.look(['sable', 'hero'], rise(d, 1)); return act.view({ x: d.x + 0.6, y: d.y + low(0.2, 0.7), z: d.z - 0.6 }, { x: h.x + 1.5, y: h.y + 1.7, z: h.z - 0.4 }, 0.9);
    },
    /** She goes over to Rhona with a pin in her hand. */
    pin: () => { const r = challenger(); act.mark('posy', { ...stage(-6.4, 2.3), ry: -1 }); return r; },
    toLamp: () => [[stage(-2.4, 4.2), { ...stage(-1.2, 2.8), ry: -1.57 }], [stage(-3.4, 2.6), { ...stage(-2.3, 1.5), ry: -1.57 }]],
    /** road: down below, coming in out of the dark. ring: up here, sitting round you. */
    caravan(how) {
      if (!G.THREE || !G.scene) return false; try { caravan ||= createCaravan(G); } catch (e) { console.warn('the caravan', e); return true; }
      if (how === 'road') { const r = G.world.layout?.RUNS?.find((q) => q.id === 'to the stair')?.pts.slice(1) || [[46, 1.4], [67, 11.4]]; caravan.road([[23, -15], ...r.map(([x, z]) => [x, z])], 8); shot(act.pt(60, 8.6, low(0.9, 1.6)), act.pt(72.6, 12.6, 2.2), 0, true); return true; }
      if (how !== 'ring') { const w = how === 'driver', p = caravan.stop(w ? 0 : 1, w), f = [Math.sin(p.yaw), Math.cos(p.yaw)], on = (a, s, y) => { const x = p.x + f[0] * a + f[1] * s, z = p.z + f[1] * a - f[0] * s; return { x, y: (w ? p.y : Math.max(p.y, G.world.heightAt(x, z))) + y, z }; }; shot(w ? on(0.6, 0.4, low(1.4, 1.62)) : on(-0.6, 0, low(0.6, 0.9)), w ? on(low(4, 3.1), low(1.9, 2), 2.3) : on(low(4.6, 3.6), low(4.4, 3.8), 1.7), 0, true); return true; }
      const s = seat(), busyAt = ['juno', 'posy', 'rhona', 'glarion', 'aeonstead'].map((id) => act.where(id)).filter(Boolean), free = ([x, z]) => busyAt.every((q, i) => Math.hypot(q.x - x, q.z - z) > (i > 2 ? 2.3 : 0.9)), ring = (r, n, w) => kids(n, (i, k) => { const a = -Math.PI / 2 + (k - 0.5) * w; return [s.x + Math.sin(a) * r, s.z + Math.cos(a) * r]; }), to = ([x, z]) => [x, z, Math.atan2(s.x - x, s.z - z), G.world.heightAt(x, z) + 0.1];
      G.movePlayer?.(s, -Math.PI / 2); G.playerAnim?.('sit'); G.player.gaze = { x: s.x - 1.4, y: s.y + 0.8, z: s.z }; const small = [[s.x - 1, s.z + 0.95], ...[...ring(2.5, 7, 2.6), ...ring(3.4, 11, 2.7), ...ring(4.3, 14, 2.7)].filter(([x, z]) => Math.abs(z - s.z) > (s.x - x) * 0.32 && Math.abs(z - s.z - 0.95) > 0.6)].filter(free).slice(0, 22), tall = [...ring(5.6, 11, 2.9), ...ring(6.6, 15, 2.9)].filter(free).filter(([, z]) => Math.abs(z - s.z) > 3.3).slice(0, 18);
      caravan.both(tall.map(to), small.map(to), true); return act.group(['hero'], act.stage(-9, -0.4), { secs: 0, low: low(0.6, 1), pitch: low(24, 17), near: low(10.5, 7), turn: [0] });
    },
    crowd() { const b = boat(), top = (z) => { const x = b.x + 6.9; return [x, b.z + z, -1.57, G.world.heightAt(x, b.z + z)]; }; if (!G.THREE || !G.scene) return; try { caravan ||= createCaravan(G); caravan.both(kids(18, (i) => [top(-1.5 + i * 0.86)[0] + (i % 3) * 0.5, ...top(-1.5 + i * 0.86).slice(1)]), kids(22, (i) => { const x = b.x - 1.4 + (i % 8) * 0.62 + (i % 3) * 0.1, z = b.z + 4.6 + Math.floor(i / 8) * 0.95; return [x, z, Math.atan2(b.x - x, b.z - z)]; })); } catch (e) { console.warn('the caravan', e); } },
    children() { const b = boat(); caravan?.splash(kids(22, (i) => [b.x - 5.6 + (i % 5) * 1.3, b.z + 2.9 + Math.floor(i / 5) * 1.05, 0.5 + (i % 3) * 0.25]), true); sfx('splash'); return shot(...places.harbour(1), 0.9, true) && t.hold(); }, afloat: () => { const b = boat(); return act.view({ x: b.x - 0.5, y: b.y + 0.9, z: b.z - low(0.9, 0.5) }, { x: b.x + 0.9, y: b.y + 4.2, z: b.z - low(4.7, 4.3) }, 1.2, 'brack'); },       // from up on the quay: the boat, him in it, and all of them out there in the water
  };
  const act = createActing({ ...t, busy: () => G.story?.busy !== false }, places); Object.assign(book, { follow: true, onLine: act.onLine, offstage: () => act.clear() });
  /** Captain Finch once this chapter is over: a grey letter, and the boat to Tapersea. */
  const finchAt = () => npcAt('finch', 'landing', 1.2, -2), waits = () => { const f = finchAt(); return { x: f.x + 1.5, y: f.y, z: f.z - 0.9, ry: -1 }; }, far = crossing(t, { act, region: 'vitrine', at: finchAt, beside: waits, from: () => { const w = waits(); return { ...w, x: w.x + 4.5 }; } });

  /* ---------------------------------------------------------------- stage directions in the script */
  Object.assign(book.cues, {
    async doors() { await hush(); const g = v3(P().slipGate); if (g) shot(rise(off(g, 0, 4), 2.4), rise(off(g, -2.2, -7), 0.4), 1); G.world?.setGate?.('slipway', true); sfx('gate'); await wait(1); },
    collar() { },       // acting.js: she is down on one knee with it
    async unlock() { await hush(); const d = v3(P().kilnDoor), y = v3(P().kilnYard); if (d && y) shot(rise(d, 1.4), between(d, y, 0.75, 0.2), 0.8); await wait(0.6); G.world?.setGate?.('kiln', true); sfx('gate'); await wait(1.3); },
    lion() { const l = lair(); if (G.mirrors) G.mirrors.dim = true; hear('lion', 'halcyr', { vol: 0.5 }); if (l) shot(rise(l, 2), between(l, G.player?.pos || P().kilnYard, 1.5), 0.9); },      // over your shoulder and far enough off for all of him
    async gone() { await hush(); await ui().fade(1, 0.35); act.clear(); flag('vlioness', true); { const y = v3(P().kilnYard); if (y) G.movePlayer?.(off(y, -1.4, 0.6), y.ry + Math.PI); } shot(rise(lair(), 0.1), between(lair(), G.player?.pos || P().kilnYard, 0.78), 0); await wait(0.5); await ui().fade(0, 0.9); },
    async gift() { await hush(); await giveItem('burninglens', 1); },
    wall() { const w = v3(P().notes), r = P().room; if (w && r) shot({ x: w.x - 0.4, y: w.y - low(0.55, 0.3), z: w.z }, { x: r.x - low(2.6, 1.2), y: w.y - 0.05, z: r.z + 0.5 }, 1.1, true); },       // the whole of it
    book() { const b = v3(P().firstBook), r = v3(P().room); if (b && r) shot(rise(b, low(-0.1, 0.02)), { x: b.x + (r.x - b.x) * 0.5, y: b.y + 0.75, z: b.z + (r.z - b.z) * 0.5 }, 1, true); },
    lamp() { const f = flame(); if (f) shot(f, rise(off(P().arena, -4.5, 4), -0.2), 1.3); },      // from the side where nobody lies about
    async enter() { await hush(); music(null); hear('lion', 'halcyr', { vol: 0.6 }); flag('vlion', true); G.bus.emit('story:refresh'); await wait(0.3); },
    async lampout() { await hush(); music(null); book.cues.lamp(); await wait(1.2); hear('lampout', 'erase'); G.world?.setBeacon?.(false); await wait(1.5); },
    bells() { hear('caravan', 'bells', { vol: 0.25 }); }, knock() { sfx('crate_rattle', { pitch: 1.2 }); },
    async sit() {
      await hush(); await ui().fade(1, 0.9); act.clear(); telling = true; t.moved(); const s = seat(), f = flame(); if (s && f) G.movePlayer?.(s, Math.atan2(f.x - s.x, f.z - s.z)); G.playerAnim?.('sit'); act.pose('aeonstead', 'sleep'); act.pose('glarion', 'sleep'); act.look('rhona', f); await wait(0.1);
      act.group(['hero', 'posy', 'aeonstead'], act.stage(-12, -4), { secs: 0, low: 0.8, pitch: 5 });       // first you, very small, with Posy and her old tortoise beside you
      const V = (p) => (G.THREE && p ? new G.THREE.Vector3(p.x, p.y, p.z) : p); tale = G.vfx?.telltale?.(V(f), { from: V(rise(s, 0.95)), hold: true }) || null; await ui().fade(0, 1.6);
    },
    /** Then the glass itself, from right behind you, where the words will go. */
    verse1() { lit1 = true; glass(0); tale?.verse?.('It comes in small, and it carries you home.'); hear('thread', 'shard', { vol: 0.5 }); },
    verse2() { act.pose('rhona', 'sit'); tale?.verse?.('It lay down across the harbour mouth, and held its breath.'); hear('thread', 'shard', { vol: 0.6, pitch: 1.12 }); },
    song() { music('vtell'); },
    async catch() {
      await hush(); glass(0.8); tale?.verse?.('The Lull.'); await wait(0.9); hear('lampcatch', 'beacon'); G.world?.setLampColour?.(LAMP_TOLD); G.world?.setBeacon?.(true); setWeather('clear'); wind('wind'); music('vtell');
      if (tale) { const all = tale; tale = null; all.go?.(); await all; } else await wait(2.5);
    },
    desert() { const [to, from] = places.sea(); act.look(['hero', 'posy', 'juno', 'rhona'], to); shot(to, from, 0, true); },       // from the edge of the rock: nobody between you and the wave
    async tide() { await hush(); await wait(1.4); sfx('wave', { vol: 0.6 }); wind('shore'); tide = over(3.4, (k) => G.world?.setTide?.(k)); await wait(0.5); },
    shore() { music('vtell'); shot(...places.harbour(1), 2.6, true); },
    /** She gets up on the horizon, over the bows of the old boat and the hat of the man in it. */
    async tidewife() { await hush(); await tide; const b = boat(); await wait(0.8); places.horizon(3.2); await wait(2.4); await t.far.show('tidewife', { x: b.x - 150, y: b.y - 9, z: b.z - 16, ry: Math.PI / 2, size: 17, rise: 8, sea: b.y - 1 }); await wait(9); },
    /** And you see her go, the way she came. */
    async ebb() { await hush(); places.horizon(0); await wait(1.8); t.far.hide('tidewife'); await wait(8); await tide; sfx('wave', { vol: 0.35 }); tide = over(6, (k) => G.world?.setTide?.(1 - k)); },
  });

  /* ---------------------------------------------------------------- the eleven beats (the first, vsail, is played on the isle: harbour() below) */
  const beats = {
    async vland() {
      await ui().fade(1, 0); setTime(9); setWeather('clear'); music(null);
      await ui().card(CARDS.vland); wind('shore'); music('vtown');
      await two(npcAt('finch', 'landing', 1.2, -2), 0, ashore()); await ui().fade(0, 1.4);
      await talk('landing'); await hush();
      await ui().fade(1, 0.5); act.clear(); flag('vland', true); air(); outward(P().cistern); await G.cutscene?.(null); await wait(0.5); await ui().fade(0, 0.7);
    },
    async vtown() { await talk('noor1'); await hush(); flag('vtown', true); await t.tend(); },
    async vboard() {
      if (!flag('metTully')) { await talk('tully1'); flag('metTully', true); }
      if ((await talk('hoopsAsk')) === 'go') after(() => ride('practice', beats.hoops));
    },
    async hoops({ hit = 5 }) {
      two(npcAt('tully', 'boatyard', 1, 1), 0); const n = COUNT[hit] || hit;
      if (hit >= 5) await talk('hoopsAll');
      else if (++falls < 3) { await talk(hit ? 'hoopsSome' : 'hoopsNone', { n }); if ((await talk('hoopsAsk')) === 'go') after(() => ride('practice', beats.hoops)); return; }
      else await talk('hoopsRule', { n });
      G.playerAnim?.('cheer'); await talk('board'); await hush(); G.playerAnim?.('idle'); flag('vboard', true); toast('board', {}, 'board');
    },
    async vjuno() {
      const j = npcAt('juno', 'slipGate'); two(j);
      if (!flag('metJunoAgain')) { await talk('vjuno'); flag('metJunoAgain', true); }
      if ((await talk('vjunoAsk')) === 'later') { arm('vjuno'); return; }
      const r = await battle('vjuno', j);
      await talk(r === 'win' ? 'vjunoWin' : 'vjunoLoss'); await heal(); await talk('vjunoAfter'); await hush(); shown.hare = false; outward(rise(off(j, 0, 0) && P().slipGate && { ...v3(P().slipGate), x: v3(P().slipGate).x + 9 }, 0));
      await giveItem('strongsalve', 2); flag('vjuno', true); toast('gate', {}, 'gate');
    },
    async vposy() {
      two(npcAt('posy', 'cutMouth')); await talk('posy1'); await hush();
      await ui().fade(1, 0.4); act.clear(); flag('vposy', true); outward({ x: 40, z: -29.5 }); await wait(0.4); await ui().fade(0, 0.7);
    },
    async vyard() {
      await talk('yard'); flag('vyard', true); outward(P().kilnDoor);
    },
    async vdoor() {
      await talk('door'); flag('vdoor', true); outward(P().kilnDoor); toast('kiln', {}, 'gate');
    },
    async vsable() {
      const s = npcAt('sable', 'kilnHall'); music('vkiln'); if (flag('metSableAgain')) two(s);
      if (!flag('metSableAgain')) { await talk('hall'); flag('metSableAgain', true); } else await talk('vsableAgain');
      const r = await battle('vsable', s);
      if (r !== 'win') { await talk('vsableLoss'); await heal(); arm('vsable'); return; }
      await talk('vsableWin'); await heal(); await hush(); await ui().fade(1, 0.35); act.clear(); shown.free = 0; flag('vsable', true); outward(desk()); await wait(0.35); await ui().fade(0, 0.7);
    },
    async vcage() { sfx('gate'); G.world?.setGate?.('book', true); flag('vcage', true); toast('book', {}, 'gate'); },
    async vbook() {
      if (!flag('vcage')) return look('cage')();
      peek(desk(), 0.95); if (flag('vkiln')) return void (await talk('bookAgain'));
      if (!flag('vbook')) { await talk('book'); flag('vbook', true); }
      if (!flag('vkitelet')) { await talk('kitelet'); await hush(); G.audio?.cry?.('kitelet'); shown.kite = null; flag('vkitelet', true); await G.giveOmen?.('kitelet', 18); }
      two(watcher(), 0.9); await talk('warning'); await heal(); flag('vkiln', true); G.world?.setGate?.('stair', true); G.player?.face?.(v3(P().kilnDoor)); toast('stair', {}, 'gate');
    },
    async vlioness() { music(null); await evening(17.8); act.pose('glarion', 'sleep'); await talk('lioness'); air(); },
    async vkeeper() {
      await evening(18.2); const p = v3(P().arenaFoe) || v3(P().arena); two(p);
      if (!flag('metPosyAgain')) { await talk('posy2'); flag('metPosyAgain', true); } else await talk('posyAgain');
      if ((await talk('posyAsk')) !== 'fight') { arm('vkeeper'); return; }
      const r = await battle('vposy', p);
      if (r !== 'win') { await talk('posyLoss'); await heal(); arm('vkeeper'); return; }
      await talk('posyWin'); await heal(); await hush(); await ui().fade(1, 0.6); flag('vkeeper', true); await beats.vroom(true);
    },
    /** Her room. Once you have seen the wall you are let loose in it: the four notes that matter are yours to go up to and read. */
    async vroom(dark) {
      const r = v3(P().room), i = SCENES.room.findIndex((n) => n[0] === '@wall'), at = SCENES.room.findIndex((n, k) => k > i && n[0] === '@wall'); await hush(); if (dark !== true) await ui().fade(1, 0.6); music('forgot'); if (r) G.movePlayer?.(r, r.ry); G.bus.emit('story:refresh');
      two(study(), 0); await ui().fade(0, 0.9); await say(SCENES.room.slice(0, at)); if (!r || !P().notes) return beats.vwall(at); looking = at; outward(P().notes);
    },
    async vwall(at = looking) {
      looking = false; await say(SCENES.room.slice(at || 0)); await talk('firstBook'); music(null); await talk('dust1'); await hush();
      const a = v3(P().arena), d = door(); await ui().fade(1, 0.5); act.clear(); shown.mirror = false; flag('vroom', true); setTime(19.6); setWeather('squall', true); wind('squall'); book.cues.bells(); G.world?.setLampColour?.(LAMP_LOW); flag('vstorm', true);
      if (a) { G.movePlayer?.(stage(-5.7, 2.6), -1.57); act.look(['hero', 'posy', 'juno'], { x: a.x - 60, y: a.y + 8, z: a.z }); shot({ x: a.x - 70, y: a.y + 1, z: a.z + 6 }, { x: a.x + 7, y: a.y + 2.3, z: a.z - 1.4 }, 0, true); }
      await ui().fade(0, 0.9); await talk('dust2'); outward(study());
    },
    async vharrow() {
      const post = challenger();
      if (!flag('metRhona')) {
        if ((await talk('readyAsk')) !== 'go') return;
        if (G.state.weather !== 'squall' || !((G.state.time ?? 20) > 18.5 || (G.state.time ?? 20) < 4)) { await hush(); await ui().fade(1, 0.5); setTime(20); setWeather('squall', true); await ui().fade(0, 0.7); }       // however long you were away: it is still that night
        await heal(); await talk('paper'); await talk('rhona1'); flag('metRhona', true);
      } else { two(post); await talk('rhonaAgain'); }
      /** The lion lies down in the middle of the floor and she stands beside him. Done while it is still dark after the battle, so that nobody is seen to jump. */
      const down = () => { if (flag('vharrow')) return; flag('vharrow', true); G.bus.emit('story:refresh'); act.pose('glarion', 'sleep'); const a = P().arena; shot({ ...off(a, 0.6, -0.9), y: a.y + 0.9 }, { ...off(a, 2.5, 8.1), y: a.y + 2 }, 0, true); };
      for (;;) {
        const won = ({ result }) => { if (result === 'win') down(); }; G.bus.on?.('battle:back', won); const r = await battle('vrhona'); G.bus.off?.('battle:back', won);
        if (r === 'win') break; two(post, 0);
        await talk('rhonaLoss'); await heal();
        if ((await talk('rhonaLossAsk')) !== 'fight') return;
      }
      down(); await talk('rhonaWin'); await beats.vtell();
    },
    async vtell() {
      await talk('dark');
      await talk('tale1'); await talk('thread1'); await talk('tale2'); await talk('thread2'); await talk('tale3');
      await talk('caught'); await hush(); lit1 = false; G.playerAnim?.('idle'); act.pose('aeonstead', null); act.look(['hero', 'posy', 'juno', 'rhona'], null); await talk('after'); await hush();
      await ui().fade(1, 1); act.clear(); act.pose('glarion', 'sleep'); setTime(0.2); hear('caravan_in', 'bells', { vol: 0.6 }); await places.caravan('road'); await wait(0.8); await ui().fade(0, 1.2); await talk('caravan'); await hush();
      G.bus.emit('story:restore'); await ui().menu?.restore?.(); await talk('pageBack'); await hush(); toast('ledger', {}, 'ledger');
      flag('vtell', true); await beats.vdawn();
    },
    /** The morning after. Then the board is yours again, and so is the whole desert between here and Old Brack. */
    async vdawn() {
      await heal(); await ui().fade(1, 0.9); act.clear(); caravan?.hide(); G.playerAnim?.('idle'); setTime(6.4); setWeather('clear'); lampwise(); music('vtell'); G.movePlayer?.(off(door(), 0.4, -3.6), 1.57); G.bus.emit('story:refresh');
      shot(flame(), rise(off(P().arena, 5, -1), 0.6), 0); await ui().fade(0, 1.6); await talk('dawn'); flag('name1', true); flag('vdawn', true); outward(P().arena); await hush(); wind('wind');
    },
    async vend() {
      const b = boat(), me = strand(-0.6, 2.6); await hush(); await ui().fade(1, 0.9); flag('vshore', true); setTime(7.3); music(null); G.movePlayer?.(me, Math.atan2(b.x - me.x, b.z - me.z)); G.bus.emit('story:refresh'); places.crowd(); shot(...places.harbour(), 0, true); await ui().fade(0, 1.2); await talk('sea'); await hush(); await tide;
      await ui().fade(1, 1.2); await ui().card(CARDS.vend); music(null); wind(null); await talk('office'); await hush();
      setTime(8); act.clear(); caravan?.dispose(); caravan = null; flag('met_brack', true); flag('vend', true); air(); outward(P().cistern); await ui().fade(0, 1.4);
    },
  };

  /* ---------------------------------------------------------------- the ride down the dune */
  /** Runs once the scene is over: the ride itself, then whatever Tully has to say about it. */
  async function ride(id, then) { const r = (await G.race?.run?.(id)) || (id === 'practice' ? { hit: 5, of: 5, secs: 20 } : { hit: 9, of: 9, secs: par() - 1 }); await scene(() => then(r)); }
  async function raced({ hit, of, secs, quit }) {
    two(npcAt('tully', 'boatyard', 1, 1), 0); const s = Math.round(secs * 10) / 10, best = G.state.two?.race?.race;
    if (quit) await talk('raceQuit'); else if (hit < of) await talk('raceMissed', { n: COUNT[of - hit]?.toLowerCase() || of - hit });
    else if (secs < par() && !flag('vraceWon')) { flag('vraceWon', true); await talk('raceFirst', { secs: s }); await hush(); await giveItem('kitestring', 1); }
    else if (secs < par()) await talk(best && secs <= best ? 'raceBest' : 'raceGood', { secs: s }); else await talk('raceSlow', { secs: s });
    if (!flag('vraceWon') && (await talk('raceAsk')) === 'go') after(() => ride('race', raced));
  }

  /* ---------------------------------------------------------------- people */
  /** The first time you stop in front of somebody they say who they are, whatever else is going on. */
  const greet = async (who) => { if (flag('met_' + who)) return chat(who); await talk(who + '1'); flag('met_' + who, true); };
  const stall = async (who, title, stock) => { await hush(); return (await ui().menu?.shop?.(ITEMS.STALLS?.[who] || stock, { who, title })) !== 0; };      // false: they only looked
  const people = {
    async finch() {
      if (flag('vdogFound') && !flag('vdogDone')) { hear('bark', 'ui_tick'); await talk('dogBack'); flag('vdogDone', true); await hush(); return void (await giveItem('leadsinker', 1)); }
      if (await far.finch()) return;
      await chat('finch');
      if (dogLost() && !flag('vdog')) return void (await talk('dogLost'));
      if ((await talk('boatHome')) === 'go') { await hush(); if (await aboard(G, 'isle')) t.sail('isle'); }
    },
    async noor() {
      if (!flag('vtown')) return beats.vtown();
      if (await t.trade([[4, 'brasschime', 5], [8, 'noonchime', 3], [12, 'pocketglass', 1]], 'glass')) return;
      await chat('noor');
      const pick = await talk('vheal');
      if (pick === 'heal') { await hush(); await heal(); toast('heal', {}, 'salve'); await talk('vhealed'); }
      else if (pick === 'buy') { if (await stall('noor', 'Noor’s shelf', ['strongsalve', 'wakebell'])) await talk('noorDone'); }
    },
    async tully() {
      if (flag('vtown') && !flag('vboard')) return beats.vboard();
      await chat('tully');
      if (!flag('vjuno') || storming()) return;
      if (!flag('raceTold')) { await talk('raceTell'); flag('raceTold', true); }
      if ((await talk('raceAsk')) === 'go') after(() => ride('race', raced));
    },
    async juno() {
      if (flag('vboard') && !flag('vjuno')) return beats.vjuno();
      await chat('juno');
      if (flag('vend') && (await talk('vjunoRematch')) === 'fight') await duel('vjuno2', null, 'vjunoRematchWin', 'vjunoRematchLoss');
    },
    async posy() {
      if (!flag('vposy')) return beats.vposy();
      if (flag('vkiln') && !flag('vkeeper')) return beats.vkeeper();
      if (looking) return void (await say(SCENES.room.slice(looking - 2, looking)));       // she says once more which ones she means
      if (flag('vkeeper') && !flag('vroom')) return beats.vroom();
      if (storming() && !flag('vharrow')) return beats.vharrow();
      const n = [2, 3, 4].find((k) => !flag('name' + k));
      if (flag('vend') && n && called) { called = false; await talk('name' + n); flag('name' + n, true); return; }       // one name a visit
      await chat('posy');
      if (flag('vend') && (await talk('posyRematch')) === 'fight') await duel('vposy2', null, 'posyRematchWin', 'posyRematchLoss');
    },
    async sable() {
      if (!flag('vsable')) return beats.vsable();
      await chat('sable');
      if (flag('vend') && (await talk('vsableRematch')) === 'fight') await duel('vsable2', null, 'vsableRematchWin', 'vsableRematchLoss');
    },
    async rhona() { if (flag('vdawn')) await chat('rhona'); else if (flag('vlion') && !flag('vharrow')) await beats.vharrow(); },
    async brack() {
      if (flag('vdawn') && !flag('vend')) return beats.vend();
      await greet('brack');
      if (flag('vtown') && !storming() && !G.state.beaten?.vbrack && (await talk('brackAsk')) === 'fight') await duel('vbrack', null, 'brackWin', 'brackLoss');
    },
    async crispin() {
      await greet('crispin');
      const pick = await talk('cart');
      if (pick === 'buy') { if (await stall('crispin', 'Rare, or old, or both', ['brasschime', 'strongsalve', 'wakebell', 'honeycomb'])) await talk('cartDone'); }
      else if (pick === 'fight') await duel('vcrispin', 'crispinFight', 'crispinWin', 'crispinLoss');
    },
    async biscuit(e) {
      if (dogLost() && !flag('vdogFound')) { await talk(mirage > 0.5 ? 'dogNoon' : 'dogSand'); hear('bark', 'ui_tick'); e.happy?.(); await talk('dogFollow'); flag('vdog', true); flag('vdogFound', true); return; }
      e.happy?.(); hear('bark', 'ui_tick'); await look('biscuit')();
    },
  };

  /* ---------------------------------------------------------------- things */
  const look = (id) => async () => { await say(LOOKS[id].find((l) => has(l.if)).says); };
  async function pane(e) {
    sfx('stone'); if (!list('stones').length) await talk('firstWindow'); for (const line of STONES[e.index].text) await say([[null, line]]);
    if (list('stones').includes(e.index)) return;
    list('stones').push(e.index); await hush(); toast('stone', { n: list('stones').length, of: 5 }, 'stone'); G.setFlag?.('window' + (e.index + 1));
    if (list('stones').length === 5) { await talk('allWindows'); await hush(); await giveItem('noonchime', 2); }
  }

  /* ---------------------------------------------------------------- the list of everything you can walk up to */
  const npc = (id, at, more) => { const e = t.npc(id, () => act.marks[id] || at(), { act: people[id], ...more }); if (!e.seated) Object.defineProperty(e, 'seated', { get: () => !!act.poses[id] }); return e; }, thing = (id, prompt, at, act, more) => add({ id, kind: 'door', prompt, at, act, ...more });
  const onSand = (id, side, fwd, at) => () => (flag('vshore') && !flag('vend') ? { ...strand(side, fwd), ry: Math.PI / 2 } : at());      // the last morning: everybody has come down to the boat
  npc('finch', onSand('finch', 4, 1.1, () => npcAt('finch', 'landing', 1.2, -2)), { marker: () => ((flag('vend') && !flag('wsail')) || far.next() ? 'story' : flag('vdogFound') && !flag('vdogDone') ? 'errand' : null) });
  npc('noor', onSand('noor', 2.6, -0.4, () => npcAt('noor', 'cistern', 0, 1.4)), { prompt: 'Talk to Noor. She mends omens', marker: () => (flag('vland') && !flag('vtown') ? 'story' : null) });
  npc('tully', onSand('tully', 3.2, 2.4, () => npcAt('tully', 'boatyard', 1, 1)), { marker: () => (flag('vtown') && !flag('vboard') ? 'story' : null) });
  npc('brack', boat, { anim: 'sit', seated: true, radius: 2.8, marker: () => (flag('vdawn') && !flag('vend') ? 'story' : null) });
  npc('crispin', onSand('crispin', 3.4, -1.5, () => npcAt('crispin', 'cistern', 8, 4)));
  npc('juno', () => (!flag('vland') ? ashore() : far.waits() ? waits() : flag('vend') ? npcAt('juno', 'slipGate') : flag('vshore') ? strand(2.4, 2.9) : flag('vstorm') ? ledge() : npcAt('juno', 'slipGate')), { look: 'B', visible: () => !far.gone(), marker: () => (flag('vboard') && !flag('vjuno') ? 'story' : null) });
  npc('posy', () => (!flag('vposy') ? npcAt('posy', 'cutMouth') : flag('vshore') && !flag('vend') ? strand(-1.9, 2) : flag('vkeeper') ? study() : v3(P().arenaFoe) || off(P().arena, 0, 6)), { visible: () => flag('vjuno'), marker: () => (!flag('vposy') || (flag('vkiln') && !flag('vharrow') && !looking) ? 'story' : null) });
  { const e = t.entities.find((q) => q.id === 'posy'); Object.defineProperty(e, 'prompt', { enumerable: true, get: () => (looking ? null : 'Talk to Posy') }); }       // with her notes to read she is in the way of nothing
  npc('sable', watcher, { visible: () => flag('vposy') && !far.gone(), marker: () => (flag('vdoor') && !flag('vsable') ? 'story' : null) });
  npc('rhona', () => (flag('vlion') ? challenger() : prowl()), { visible: prowling, marker: () => (flag('vlion') && !flag('vharrow') ? 'story' : null) });
  add({ id: 'glarion', kind: 'omen', omen: 'glarion', radius: 0, prompt: null, at: () => (tells() ? stage(-13.2, 4.6) : flag('vlion') ? off(P().arena, 1.4, flag('vharrow') ? -1.5 : -6.5) : lair()), face: () => (tells() ? door() : G.player?.pos || P().arena), visible: prowling });
  add({ id: 'aeonstead', kind: 'omen', omen: 'aeonstead', radius: 0, prompt: null, at: () => act.marks.aeonstead || (tells() ? stage(-1.2, 2.8) : stage(-2.4, 5)), face: () => P().arena, visible: () => flag('vkiln') });
  // there for a few lines only
  const extra = (id, omen, at, on, more) => add({ id, kind: 'omen', omen, radius: 0, prompt: null, at, face: () => G.player?.pos, visible: on, ...more });
  extra('hare', 'harkhare', () => { const j = npcAt('juno', 'slipGate'), me = G.player?.pos || v3(P().slipGate), d = Math.hypot(me.x - j.x, me.z - j.z) || 1, ux = (me.x - j.x) / d, uz = (me.z - j.z) / d; return { x: j.x + ux * 0.5 - uz * 1.1, y: j.y, z: j.z + uz * 0.5 + ux * 1.1 }; }, () => shown.hare);
  extra('kitelet', 'kitelet', () => shown.kite, () => !!shown.kite); extra('reflectre', 'reflectre', () => { const b = v3(P().firstBook), r = v3(P().room); return b && r && { x: r.x - 1.9, y: r.y, z: r.z + 1.5 }; }, () => shown.mirror);
  for (const [i, omen, side, back] of [[1, 'harkhare', -1, 12.5], [2, 'tesserwing', -0.7, 13.5], [3, 'moltumble', -1.15, 12]]) { const d = () => v3(P().kilnDoor), a = () => { const h = v3(P().kilnHall); return Math.atan2(d().x - h.x, d().z - h.z); }; const e = extra('free' + i, omen, () => { const q = d(), w = a(); e.way = w; return { x: q.x - Math.sin(w) * back + Math.cos(w) * side, y: q.y, z: q.z - Math.cos(w) * back - Math.sin(w) * side }; }, () => shown.free === i, { exit: 'leap', face: d }); }
  const dog = add({ id: 'biscuit', kind: 'pet', human: 'biscuit', radius: 2, prompt: 'Pat Biscuit', at: () => (dogLost() ? off(pool(), 0, 0.6) : npcAt('biscuit', 'landing', -1.4, 0.6)), follow: () => flag('vdogFound') && !flag('vdogDone'), marker: () => (dogLost() && flag('vdog') && !flag('vdogFound') ? 'errand' : null), act: people.biscuit });
  Object.defineProperty(dog, 'prompt', { enumerable: true, get: () => (dog.follow() ? null : 'Pat Biscuit') });       // at your heels he is in the way of everything else you want to press

  thing('kilnDoor', 'Look at the door', () => v3(P().kilnDoor), look('kilnDoor'), { visible: () => !flag('vdoor') });
  thing('crates', 'Look at the crates', () => off(P().kilnHall, -3.4, 2), look('crates'), { visible: () => flag('vdoor') });
  thing('orderBook', 'Look at the order book', desk, beats.vbook, { visible: () => flag('vsable'), marker: () => (flag('vcage') && !flag('vkiln') ? 'story' : null) });
  thing('stairGate', 'Read the note', () => v3(P().stairFoot), look('stairGate'));
  thing('notes', 'Read Posy’s notes', () => v3(P().notes), () => (looking ? beats.vwall() : look('notes')()), { visible: () => flag('vroom') || !!looking, marker: () => (looking ? 'story' : null) });
  thing('firstBook', 'Read the Keeper’s book', () => v3(P().firstBook), look('firstBook'), { visible: () => flag('vroom') });
  thing('raceBell', 'Look at the race bell', () => v3(P().topmast), async () => { if ((await talk('raceBell')) === 'go') { sfx('bell'); flag('raceTold', true); after(() => ride('race', raced)); } }, { visible: () => flag('vjuno') && !storming() });
  for (let i = 0; i < 5; i++) add({ id: 'window' + (i + 1), kind: 'stone', index: i, prompt: 'Look at the old window', at: () => v3(P().stones?.[i]), done: () => list('stones').includes(i), act: pane });
  t.shards(); t.chests((i) => (i === 5 ? { visible: () => mirage > 0.5 || list('chests').includes(5) } : {}));       // the sixth is only there while the pool is
  // walk-into triggers for the story's own entrances
  trig('vjuno', () => v3(P().slipGate), 5, () => flag('vboard') && !flag('vjuno'), () => beats.vjuno());
  trig('vposy', () => npcAt('posy', 'cutMouth'), 6.5, () => flag('vjuno') && !flag('vposy'), () => beats.vposy());
  trig('vyard', () => v3(P().kilnYard), 8, () => flag('vposy') && !flag('vyard'), () => beats.vyard());
  trig('vsable', () => v3(P().kilnHall), 5.5, () => flag('vdoor') && !flag('vsable'), () => beats.vsable());
  trig('vlioness', () => v3(P().kilnYard), 8, () => flag('vkiln') && !flag('vlioness') && !flag('vkeeper'), () => beats.vlioness());
  trig('vkeeper', () => v3(P().arena), 6, () => flag('vkiln') && !flag('vkeeper'), () => beats.vkeeper());
  trig('vroom', () => v3(P().glassDoor), 3, () => flag('vkeeper') && !flag('vroom') && !looking, () => beats.vroom());       // came away before she had shown it you
  trig('vend', boat, 5, () => flag('vdawn') && !flag('vend'), () => beats.vend());

  /** Light has come to rest on an eye. The yard's puzzle wants Posy's mirror, so it cannot be solved before she has lent it. */
  const lit = async ({ opens }) => {
    if (opens === 'kiln' && flag('vposy') && !flag('vdoor')) { flag('vyard', true); await scene(beats.vdoor); }
    else if (opens === 'book' && flag('vsable') && !flag('vcage')) await beats.vcage();
  };
  G.bus.on?.('mirror:open', lit);

  /** The pool is there from eleven till three, and takes a little while to come and go. */
  function tick() {
    const h = G.state.time ?? 12, k = Math.round(Math.min(clamp((h - 10.7) / 0.6), clamp((15.3 - h) / 0.6)) * 20) / 20;
    if (k !== mirage) { mirage = k; G.world?.setMirage?.(k); }
    if (looking && P().room && G.player && Math.hypot(G.player.pos.x - P().room.x, G.player.pos.z - P().room.z) > 5) looking = false;
    if (flag('vkiln') && !flag('vlioness') && !flag('vkeeper')) { const a = act.rig('glarion'); if (a?.cur?.name === 'idle') a.play('sleep'); }       // asleep across your way out, long before you see him
  }

  /* ---------------------------------------------------------------- objectives */
  /** At the foot of the stair, on it or above it: from there on the errand is at the top, and the arrow no longer turns you back down. */
  const climbing = () => { const p = G.player?.pos, f = v3(P().stairFoot), a = v3(P().arena); return !!(p && f && a) && (p.y > a.y - 3 || Math.hypot(p.x - f.x, p.z - f.z) < 5 || (p.y > f.y + 0.8 && Math.hypot(p.x - (f.x + 8), p.z - (f.z - 2)) < 11)); };
  function objective() {
    if (flag('vend')) return far.objective() || goal('vend', null);
    if (flag('vtell')) return goal('vtell', boat());
    if (flag('vharrow')) return goal('vharrow', door());
    if (flag('vstorm')) return goal('vstorm', flag('vlion') ? challenger() : study());
    if (flag('vkeeper')) return looking ? goal('vnotes', P().notes) : goal('vkeeper', study());
    if (flag('vkiln')) return goal('vkiln', climbing() ? P().arenaFoe || P().arena : P().stairFoot);
    if (flag('vsable')) return goal(flag('vcage') ? 'vcage' : 'vsable', desk());
    if (flag('vdoor')) return goal('vdoor', P().kilnHall);
    if (flag('vyard')) return goal('vyard', P().kilnYard);
    if (flag('vposy')) return goal('vposy', P().kilnYard);
    if (flag('vjuno')) return goal('vjuno', npcAt('posy', 'cutMouth'));
    if (flag('vboard')) return goal('vboard', npcAt('juno', 'slipGate'));
    if (flag('vtown')) return goal('vtown', npcAt('tully', 'boatyard', 1, 1));
    if (flag('vland')) return goal('vland', npcAt('noor', 'cistern', 0, 1.4));
    return goal('vsail', npcAt('finch', 'landing', 1.2, -2));
  }
  /** Smaller things to do, for the story page. */
  const errands = () => ERRANDS.filter((e) => has(e.if)).map((e) => ({ ...e, n: e.count ? list(e.count).length : 0 })).filter((e) => !e.count || e.n < e.of)
    .map((e) => ({ id: e.id, text: e.count ? `${e.text} (${e.n} of ${e.of})` : e.text, how: e.how }));

  /** Put the world back the way the flags say it should be (after loading, or after a debug jump). */
  function sync() {
    t.moved(); const W = G.world;
    W?.setGate?.('slipway', flag('vjuno')); W?.setGate?.('kiln', flag('vdoor')); W?.setGate?.('book', flag('vcage')); W?.setGate?.('stair', flag('vkiln')); lampwise(); W?.setTide?.(flag('hend') ? 1 : 0);
    if (G.state.time != null) W?.setTime?.(G.state.time);
    if (G.state.weather) W?.setWeather?.(G.state.weather);
    mirage = -1; tick(); refresh();
  }
  async function start() {
    sync();
    if (!flag('vland')) return scene(beats.vland);
    if (flag('vharrow') && !flag('vdawn')) return scene(async () => { if (flag('vtell')) return beats.vdawn(); G.movePlayer?.(P().arena, 1.57); await ui().fade(0, 0.8); await beats.vtell(); });
    if (flag('vkeeper') && !flag('vroom')) return scene(beats.vroom);       // the page was closed while she was showing you her room, and its door is shut to anybody outside
    t.settle([['vjuno', 'metJunoAgain'], ['vsable', 'metSableAgain'], ['vkeeper', 'metPosyAgain']]);
    await ui().fade(0, 0.8);
  }

  const story = t.story({ start, sync, errands, safe: [...SAFE, ...SAFE3] }), { onEnter, dispose } = story;
  return Object.defineProperties(story, {
    onEnter: { value(zone) { if (zone !== 'glass') called = true; onEnter(zone); } },
    acting: { value: act },
    dispose: { value() { caravan?.dispose(); G.bus.off?.('mirror:open', lit); dispose(); } },
  });
}

/* ==================================================================== the isle, once chapter one is over */
/** Chapter one's book with this chapter's news in it. None of it shows before you have sailed: the small talk in front of the old sets waits for its flags. */
export const withHome = (one) => ({ ...one, TALK: Object.fromEntries(Object.entries(one.TALK).map(([who, sets]) => [who, [...(HOME[who] || []), ...sets]])), cues: {} });

/** Adds Captain Finch to Lowbell's jetty, takes the crossing, and lets a few people and things on the isle say what is new. Call it before the isle's own people are put
 *  on the list. Returns { objective } for everything after `end`. */
export function harbour(t, people, things) {
  const { G, book, flag, ui, P, v3, npcAt, sfx, music, say, hush } = t;
  const at = () => v3(P().npc?.finch) || { x: -91, y: 1.6, z: 57, ry: 0.9 }, wait = async (s) => { await ui().wait?.(s); };
  Object.assign(book.cues, {
    async ring() { await hush(); sfx('bell'); await wait(1); sfx('bells'); await wait(0.6); },
    async twelfth() { await hush(); await wait(0.9); sfx('wave', { vol: 0.3 }); music(G.audio?.ids?.music?.includes('vtell') ? 'vtell' : 'town'); await wait(0.6); },
  });
  // Juno comes running down the jetty while the captain is still talking, and waits by the boat from then on
  const act = createActing({ ...t, busy: () => G.story?.busy !== false }, {}), beside = () => { const f = at(); return { x: f.x + 1.1, y: f.y, z: f.z - 1.9, ry: 0.2 }; };
  const runs = (text) => {
    if (!/^Somebody is running down the jetty/.test(text)) return false; const b = beside(), from = { ...b, z: b.z - 9.5 }; act.mark('juno', from); act.mood('juno', 'joy');
    G.ui?.wait?.(0.1)?.then(() => { if (G.story?.busy) act.walk('juno', [{ ...b, z: b.z - 3 }, b], { v: 5, clip: 'run' }); }); return act.view({ x: b.x, y: b.y + 1, z: b.z - 3 }, { x: b.x + 0.5, y: b.y + 2, z: b.z + 5.4 }, 0.7);
  };
  const far = crossing(t, { act, region: 'isle', at, beside, from: () => { const b = beside(); return { ...b, z: b.z - 4.5 }; } });
  people.finch = async () => {
    if (await far.finch()) return;
    if (!flag('vsail')) {
      if (!flag('metFinch')) { book.onLine = (text, who) => (runs(text) || (who === 'juno' && !t.held(who) ? act.group(['juno'], G.player?.pos, { low: 0.6 }) : false)); try { await say(SCENES.finch1); } finally { book.onLine = null; } flag('metFinch', true); act.clear(); t.two(at(), 0.9); } else await say(SCENES.finchAgain);
      if ((await say(SCENES.finchAsk)) !== 'go') return; G.ahead?.('vitrine', true);
      await hush(); await ui().fade(1, 1.2); music(null); G.audio?.ambience?.('sea+wind'); await say(SCENES.voyage); await hush();
      flag('vsail', true); t.sail('vitrine');
    } else if ((await say(EXTRAS.boatOut)) === 'go') { await hush(); if (await aboard(G, 'vitrine')) t.sail('vitrine'); }
  };
  const { oda } = people, { stone, lullBell } = things;
  people.oda = async () => {
    if (!flag('vend') || flag('odaTold')) return oda();
    await say(SCENES.homeOda); for (const k of ['Fisher', 'Kid', 'Gran', 'Salvor']) flag('asked' + k, true); flag('odaTold', true);       // nobody is asked about it any more: they know
  };
  things.stone = async (e) => {
    const fresh = e.index === 4 && flag('odaTold') && !flag('recut'); if (fresh) { flag('recut', true); await say(SCENES.homeStone); }
    await stone(e); if (fresh) await say(SCENES.homeStone2);
  };
  things.lullBell = async () => (flag('odaTold') ? say(LOOKS.lullBell[0].says) : lullBell());
  t.npc('finch', at, { act: () => people.finch(), visible: () => flag('end'), marker: () => (!flag('vsail') || (flag('vend') && !flag('wsail')) || far.next() ? 'story' : null) });
  t.add({ id: 'biscuit', kind: 'pet', human: 'biscuit', radius: 2, prompt: 'Pat Biscuit', at: () => { const f = at(); return { ...f, x: f.x + 1.7, z: f.z + 1.1 }; }, visible: () => flag('end') && (!flag('vjuno') || flag('vdogDone') || flag('hsail')), act: async (e) => { e.happy?.(); await say(LOOKS.biscuit[0].says); } });
  return {
    juno: () => act.marks.juno || ((flag('metFinch') && !flag('vsail')) || far.waits() ? beside() : null), away: far.gone, cal: far.cal,
    objective() {
      if (!flag('vsail')) return t.goal('end', at());                       // chapter one's own last errand: it still says the chapter is done, and now it says where the next one starts
      if (!flag('vend')) return t.goal('vhome', at(), {}, BOOK);
      return flag('odaTold') || flag('wsail') ? far.objective() || t.goal('vhomeEnd', null, {}, BOOK) : t.goal('vhomeOda', npcAt('oda', 'odaYard'), {}, BOOK);
    },
  };
}
