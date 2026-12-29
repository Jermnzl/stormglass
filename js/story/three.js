// Chapter three, Tapersea: beats, objectives, the people and things you can walk up to, and the scenes between them. All the words are in script3.js, who does what on which line in acting3.js;
// how a story is told, and what main.js gets from it and gives to it, is written at the top of teller.js. The grey letter that starts it all is in crossing.js.
//
//   createStory(G)     the same interface as js/story/two.js
//
// HOOKS, all optional like the others
//   await G.race.run('whook' | 'jory')   Jory's five rings, and the run round the roofs against the clock -> { hit, of, secs, quit }.   Jory's own time stands in the land's plan (RACE.secs)
//   G.world.setGate('skylight' | 'reedgate' | 'drain' | 'causeway', open)      setBeacon(bool) the Long Candle      setShadows(bool) shadows, and with them the night: lights out, no more rain
//   G.world.setAwake(bool) the windows and lanterns of the city      setLampColour(hex | null)     G.vfx.telltale(lamp, { from, hold, onCatch }) as in the Vitrine       G.vfx.shadowsHome(points, secs, { onHome }) shadows running to these places
//   await G.ui.menu.restore('tapersea')   the Nightcoat's page writes itself in your Ledger
// People who live here throw no shadow until `wtell` (rig.setShadow); the Registrar never does.
// Named places this file looks for in G.world.points, with a fair guess where one is missing: register, frameTide, frameSong, frameChild, frameTwin, lampMap, clock, finnWindow, stall, wallHands, tea, lamp
import * as BOOK from './script3.js';
import * as ITEMS from '../data/items.js';
import { createTeller } from './teller.js';
import { createActing } from './acting.js';
import { scenes3 } from './acting3.js';
import { crossing, BEATS, SAFE } from './crossing.js';
import { createTea, mud } from './props3.js';

export { BEATS, SAFE };
const { SCENES, EXTRAS, STONES, LOOKS, CARDS, ERRANDS } = BOOK, FINDS = ITEMS.FINDS?.three || {};
const COUNT = ['None', 'One', 'Two', 'Three', 'Four', 'Five'], clamp = (v) => Math.min(1, Math.max(0, v)), LOW = 0x8a5a2c;
export const TOLD = 0xb79bff;
/** They came from somewhere else, and still have theirs. */
const OUTSIDE = new Set(['finch', 'juno', 'sable', 'biscuit']);

export function createStory(G) {
  const by3 = (k) => ({ touch: { jump: 'Tap jump', brake: 'Pull the stick back' }, gamepad: { jump: `Press ${G.input?.button?.('A') || 'A'}`, brake: 'Pull the stick back' } }[G.input?.device] || { jump: 'Press Space', brake: 'Press S' })[k];
  const book = { ...BOOK, TALK: { ...BOOK.TALK }, CHESTS: BOOK.CHESTS.map((c, i) => ({ ...c, ...FINDS.chests?.[i] })), region: 'tapersea', beats: BEATS, objective, tick, cues: {}, tokens: { jump: () => by3('jump'), brake: () => by3('brake'), par: () => par() } };
  const t = createTeller(G, book), { flag, has, list, ui, P, v3, off, sfx, music, say, talk, hush, scene, after, shot, two, toast, setTime, setWeather, refresh, goal, giveItem, heal, battle, duel, chat, add, trig, arm } = t;
  let falls = 0, tale = null, shots3 = null, telling = false, dim = true, stag = false, rode = 0, off1 = false, came = false, muddy = false, coat = null, opened = false, beat = 0; const risen = new Set(), homed = new Set(); const tea = G.THREE && G.scene ? createTea(G) : null;      // telling: they are all sitting round you. rode: for so many more lines the lens is somewhere else in the city, and you are behind it. dim: not one thread of light yet. stag: Candelhart has come out of the wall. risen: who has got up in the middle of a scene. homed: whose shadow has come back already, while the others are still running. came: Mr. Blott has run up the stairs
  const par = () => Math.round(G.world?.layout?.RACE?.secs || G.race?.par || 100);

  /* ---------------------------------------------------------------- sound and light */
  const wind = (id) => G.audio?.ambience?.(id), air = () => { const p = G.player?.pos; music(G.region?.song?.(p && G.world?.zoneAt?.(p.x, p.z, p.y)?.id, G.state.time ?? 12, flag) || 'wtown'); wind(G.region?.ambience || 'tapersea'); };
  const wait = async (secs) => { await ui().wait?.(secs); };
  const evening = async (h) => { const now = G.state.time ?? 0; if (now >= h || now < 4) return; const far = h - now > 0.6; if (far) await ui().fade(1, 0.35); setTime(h); if (far) { await wait(0.25); await ui().fade(0, 0.6); } };
  /** It rains until the city sleeps. */
  const sky = () => (flag('wtell') ? 'clear' : 'rain');
  const lampwise = () => { const told = flag('wtell'); G.world?.setLampColour?.(told ? TOLD : flag('wboss') ? LOW : null); G.world?.setBeacon?.(!flag('wboss') || told); G.world?.setShadows?.(told); G.world?.setAwake?.(!told); };
  const outward = (p) => { const me = G.player?.pos; p = v3(p); if (!me || !p) return; G.player.face?.(p); if (G.cam) G.cam.yaw = Math.atan2(p.x - me.x, p.z - me.z) + Math.PI; };

  /* ---------------------------------------------------------------- places this chapter works out for itself */
  const rise = (p, y) => (p ? { ...v3(p), y: v3(p).y + y } : null), at = (p, q) => ({ ...v3(p), ry: Math.atan2(v3(q).x - v3(p).x, v3(q).z - v3(p).z) });
  /** off(), but on the same floor: for roofs, halls and the top of the Candle, where the ground is somewhere else. side: to its left, fwd: in front. */
  const by = (p, side = 0, fwd = 0, ry) => { p = v3(p); if (!p) return null; const s = Math.sin(p.ry), c = Math.cos(p.ry); return { x: p.x + side * c + fwd * s, y: p.y, z: p.z - side * s + fwd * c, ry: ry ?? p.ry }; };
  /** The same, down on the paving of the city. */
  const paved = (p, side, fwd) => ({ ...by(p, side, fwd), y: v3(P().square).y });
  const npc3 = (id, spot, side, fwd) => v3(P().npc?.[id]) || by(P()[spot] || P().spawn, side, fwd);
  /** The arena on the Candle's shoulder, in metres from the middle of it: f towards the great flame, s to the right of that. */
  const hung = (id) => v3(P()[id]);
  const axis = () => { const a = v3(P().arena), b = v3(P().arenaFoe) || by(a, 0, 7), d = Math.hypot(b.x - a.x, b.z - a.z) || 1; return { x: (a.x + b.x) / 2, y: a.y, z: (a.z + b.z) / 2, ux: (b.x - a.x) / d, uz: (b.z - a.z) / d }; };
  const deck = (f, s, y = 0) => { const A = axis(); return { x: A.x + A.ux * f - A.uz * s, y: A.y + y, z: A.z + A.uz * f + A.ux * s, ry: Math.atan2(-A.ux, -A.uz) }; };
  const flame = () => { const f = v3(P().lamp); if (f) return f; const c = G.world?.layout?.CANDLE?.flame; return c ? { ...c } : deck(13, 0, 14); }, seat = () => deck(-0.6, 0), stairHead = () => deck(-1.2, -8), stairs = (k) => { const p = G.world?.layout?.candleStair?.(k); return p ? { x: p[0], y: p[2], z: p[1] } : deck(-1.2, -9); },      // stairs: on the last turn of the Candle's stair, 1 = the top
    table = () => v3(P().tea) || { ...deck(1.6, 5.2), ry: Math.atan2(axis().ux, axis().uz) + 0.35 };
  const spot = { registrar: () => { const q = table(), c = deck(0, 0), d = Math.hypot(q.x - c.x, q.z - c.z) || 1, ux = (q.x - c.x) / d, uz = (q.z - c.z) / d; return at({ ...q, x: q.x + ux * 1.05, z: q.z + uz * 1.05 }, c); }, hollis: () => at(deck(6.4, 4.2), deck(2, 16)), foe: () => at(deck(4.2, 3), deck(-3, 0)), after: () => at(deck(3.6, 3.9), deck(-1, 0)), stag: () => at(deck(6.3, 1.4), deck(-3, 0)), ring: () => at(deck(5.4, 4.9), deck(1, 1)), ottoline: () => at(deck(5, -3.6), deck(0, 0)), juno: () => at(deck(-1.7, -2), deck(4, 1)), caldis: () => at(deck(-1.9, -3), deck(4, 1)), blott: () => at(deck(-2.6, 1.9), deck(3, 0)) };
  const inn = (side, fwd) => { const i = v3(P().inn); return { x: i.x + side, y: i.y, z: i.z + fwd, ry: 0 }; };                              // side: metres east of the door, fwd: out into the square. The inn looks south
  const hall = (f, s) => { const d = v3(P().drainHall), q = v3(P().drainDoor) || by(d, 0, -8), a = Math.atan2(d.x - q.x, d.z - q.z); return by({ ...d, ry: a }, -s, f); };      // inside the Drain: f metres further in than its middle, s to the right as you come in
  const jetty = () => { const p = v3(P().drainLanding), b = G.world?.layout?.BOARDWALKS?.find((q) => q.id === 'drain jetty'); return p || (b ? { x: b.pts.at(-1)[0] + 0.7, y: b.y, z: b.pts.at(-1)[1] + 0.4, ry: 1 } : by(P().drainYard, -2.4, -2.4)); };       // where Silas ties up at the Drain
  const seat2 = () => at(hall(0.4, 3.8), hall(-3, 0));                                                                             // Marnie's bucket
  /** Where you stand to put your hand in the wall, and the wall itself. */
  const hands = () => deck(5.8, -5.95), wax = () => deck(6.6, -6.8, 1.3);
  const register = () => v3(P().register) || by(P().blankRoom, 0, 3.4), away = () => flag('wland') && !flag('whook') && !flag('wjuno'), prisoner = () => v3(P().npc?.caldis) || hall(4.4, 0);
  const top = () => flag('wmet') && !flag('wend'), asleep = () => flag('wtell') && !flag('wend') && !flag('wshore'), burned = () => flag('wmet') && !flag('wboss');
  const tall = (a, b) => ((G.camera?.aspect || 1.6) < 1 ? a : b);
  /** What somebody goes back to when nobody is directing them. */
  const REST = { dorrit: 'sleepsit', jory: 'sleep', marnie: 'sleepsit', silas: 'sleep', finch: 'sleepsit', sable: 'sleep', clerk1: 'sleep', clerk2: 'sleep', clerk3: 'sleep', clerk4: 'sleep', clerk5: 'sleep' };
  const rest = (id) => (risen.has(id) ? null : id === 'hollis' ? (flag('wtell') ? 'sleep' : null) : id === 'candelhart' ? (flag('wtell') ? 'sleep' : null) : id === 'juno' && flag('wland') && !flag('wjuno') ? 'chair' : id === 'caldis' && !flag('wcal') ? 'cell' : id === 'marnie' && flag('wmarnie') && !flag('wtell') ? 'chair' : /^guard/.test(id) && flag('wnet') && !flag('wend') ? 'sit' : id === 'blott' && asleep() && !flag('wdawn') ? 'sleepsit' : asleep() ? REST[id] || null : null);

  /* ---------------------------------------------------------------- what acting3.js asks for */
  const view = (to, from, secs = 1, ...ids) => (to && from ? act.view(to, from, secs, ...ids) : false), L = () => G.world?.layout || {}, sound = () => ({ x: axis().x - 40, y: 0.5, z: axis().z + 78 }), harbourmouth = () => ({ x: axis().x - 8, y: 0, z: axis().z + 62 });
  /** The lens somewhere else in the city, and you out of sight behind it, so that whoever lives there wakes up in time to fall asleep. */
  const elsewhere = (to, from, ...ids) => { const a = Math.atan2(from.x - to.x, from.z - to.z), h = { x: from.x + Math.sin(a) * 1.3, y: v3(P().square).y, z: from.z + Math.cos(a) * 1.3 }; if (G.player) G.movePlayer?.({ ...h, ry: 0 }, a + Math.PI); rode = 1; return view(to, from, 0, ...ids); };
  /** At the office window: past your head, not through it. */
  const round = (z) => { const h = G.player?.pos; return h && Math.abs(h.z - z) < 0.85 ? h.z + (h.z > z ? -0.95 : 0.95) : z; };
  const places = {
    by, deck, seat, flame, table, tall, rest, register, stairHead, telling: () => telling, dark: () => dim, envelope: (on) => tea?.envelope(on),
    // eelgate stairs
    picture: (p, low = 0) => { const r = v3(P().blankRoom); if (!p || !r) return false; const sx = Math.sin(p.ry), sz = Math.cos(p.ry), k = Math.sign((r.x - p.x) * sz - (r.z - p.z) * sx) || 1; G.movePlayer?.({ x: p.x - sx * 0.25 - sz * 1.0 * k, y: p.y, z: p.z - sz * 0.25 + sx * 1.0 * k }, p.ry); return view({ x: p.x + sx, y: p.y + tall(1.35, 1.7) - low, z: p.z + sz }, { x: p.x - sx * 0.9 + sz * 1.25 * k, y: p.y + 1.75, z: p.z - sz * 0.9 - sx * 1.25 * k }, 0.8); },
    /** People with somewhere to be, across the top of Eelgate Stairs. */
    passers: () => { const L = P().landing; for (const [id, a, b, v] of [['clerk2', [-4.6, 10.5], [5.4, 9.4], 2.3], ['clerk3', [5.4, 12.6], [-2.8, 12.2], 2.6]]) act.enter(id, paved(L, ...a), [paved(L, ...b)], { v }); },
    /** Two people from above, with the ground round their feet. */
    floor: (a, b) => { const p = act.where(a), q = act.where(b); if (!p || !q) return false; const m = { x: (p.x + q.x) / 2, y: p.y + 0.2, z: (p.z + q.z) / 2 }, w = Math.atan2(q.x - p.x, q.z - p.z) + tall(0, Math.PI / 2), r = tall(4.4, 3.9), at = (d) => ({ x: m.x + Math.sin(w + d) * r, y: m.y + tall(3.7, 3), z: m.z + Math.cos(w + d) * r }); return view(m, at([0, Math.PI, 0.5, -0.5, 2.6, 3.7].find((d) => places.free(at(d), rise(m, 0.6))) ?? 0), 0.9, a, b); },
    /** The thing you are reading about: [its point, how high up it is, how far back and to the side the lens stands, and how high]. */
    see: (id) => { const q = { officeDoor: ['officeDoor', 1.9, 4.4, 1.6, 2], clock: ['clock', 5.6, 6.4, 1.4, 1.8], lamps: ['lampMap', 1.9, 1.9, 0.7, 2.1], stall: ['stall', 1, 2.6, 1, 2], chapel: ['chapel', 1, 3.4, 1.1, 2.3] }[id], p = q && v3(P()[q[0]]); if (id === 'innSign') { const i = v3(P().innSign); return view({ x: i.x - 0.7, y: i.y + tall(5, 5.2), z: i.z - 2.1 }, { x: i.x + tall(4.4, 3.4), y: i.y + 4.9, z: i.z + tall(1.2, 0) }, 0.8); } if (id === 'registerAgain') return places.book(1); if (id === 'cups') { const q = table(); return view(rise(q, tall(0.5, 0.65)), { x: q.x + tall(1.9, 1.5), y: q.y + 1.6, z: q.z + tall(1.9, 1.5) }, 0.8); } if (!p) return false; const x = Math.sin(p.ry), z = Math.cos(p.ry), [, h, b, c, y] = q; G.movePlayer?.(p, p.ry); return view({ x: p.x + x, y: p.y + h, z: p.z + z }, { x: p.x - x * b + z * c, y: p.y + y, z: p.z - z * b - x * c }, 0.8); },
    counter: (k) => { const w = v3(P().officeWindow), wx = L().OFFICE?.window?.x ?? w.x - 2, b = act.where('blott'); if (!w || !b) return false; const z = round(b.z + (k ? 0.5 : 0.26)); return view(rise(b, k ? 1.12 : tall(1.25, 1.36)), { x: k ? w.x - Math.sin(w.ry) * tall(2.6, 2) : wx + tall(1.15, 0.95), y: w.y + (k ? 1.9 : 1.6), z }, 0.8, 'blott'); }, post: (on) => { const w = v3(P().officeWindow), b = act.where('blott'); tea?.post(on && w && b ? { x: b.x + 1.05, y: w.y + 1.14, z: b.z + 0.12, ry: 1.3 } : null); },
    name: (on) => { const r = register(); tea?.entry(on ? { x: r.x + 0.33, y: r.y + 1.31, z: r.z + 0.3, rx: 0.3 } : null, G.state.name || 'Wren'); },
    gone: () => { const o = v3(P().officeWindow), x = L().OFFICE.window.x; return view({ x: x + 2.7, y: o.y + tall(0.4, 0.9), z: o.z - 10 }, { x: x + tall(3.6, 4.1), y: o.y + 1.9, z: o.z + 5.6 }, 0); },
    comes: () => { const c = act.where('caldis') || prisoner(), d = hall(-5, 0), a = Math.atan2(d.x - c.x, d.z - c.z), p = (w, r, y) => ({ x: c.x + Math.sin(a + w) * r, y: c.y + y, z: c.z + Math.cos(a + w) * r }); return view(p(0.7, 4.4, tall(0.7, 0.9)), p(1.5, 1.2, 1.35), 0.5, 'juno'); },
    /** Somebody from the front, whichever way they look. */
    /** Somebody on the way here: a few steps ahead of where they are now. */
    coming: (id) => { const n = act.live(id), g = act.where(id), h = G.player?.pos; if (!n?.at || !g || !h) return false; const d = Math.hypot(g.x - n.at.x, g.z - n.at.z), k = d > 0.1 ? Math.min(1, 1.9 / d) : 0, p = { x: n.at.x + (g.x - n.at.x) * k, y: n.at.y, z: n.at.z + (g.z - n.at.z) * k }, a = Math.atan2(h.x - p.x, h.z - p.z); return view(rise(p, tall(0.7, 0.95)), { x: p.x + Math.sin(a) * tall(3.6, 3), y: p.y + 1.45, z: p.z + Math.cos(a) * tall(3.6, 3) }, 0.6, id); },
    front: (id, to, r = 2.6) => { const p = act.where(id); if (!p || !to) return false; const a = Math.atan2(to.x - p.x, to.z - p.z), R = tall(r * 1.2, r), at = (d) => ({ x: p.x + Math.sin(a + d) * R, y: p.y + 1.45, z: p.z + Math.cos(a + d) * R }), d = [0.45, -0.45, 0.85, -0.85, 1.25, -1.25].find((q) => places.free(at(q), rise(p, 1.1))); return d === undefined ? false : view(rise(p, 1.05), at(d), 0.8, id); },
    close: (id, da = 0.35, r = 2, y = 1.1) => { const p = act.where(id), h = G.player?.pos; if (!p || !h) return false; const a = Math.atan2(h.x - p.x, h.z - p.z) + da; return view(rise(p, y), { x: p.x + Math.sin(a) * tall(r * 1.25, r), y: p.y + y + 0.35, z: p.z + Math.cos(a) * tall(r * 1.25, r) }, 0.7, id); },
    punt: (on) => { const b = G.world?.layout?.BOARDWALKS?.find((q) => q.id === 'drain jetty')?.pts; if (!b) return; const [e, f] = [b.at(-1), b.at(-2)], l = Math.hypot(e[0] - f[0], e[1] - f[1]), x = e[0] + (e[0] - f[0]) / l * 2.5, z = e[1] + (e[1] - f[1]) / l * 2.5; tea?.punt(on ? { x, y: Math.max(G.world.waterAt?.(x, z) ?? 0, G.world.heightAt?.(x, z) ?? 0) - 0.12, z, ry: Math.atan2(e[0] - f[0], e[1] - f[1]) + 0.35 } : null); },
    jetty: () => by(P().landing, -1.2, -3.4), up1: () => rise(by(P().landing, 0, 9), 3), street: (secs = 1.1) => view(rise(by(P().landing, 0, 13), 5), rise(by(P().landing, tall(-1.4, -2.6), tall(-4.2, -3.4)), tall(2.4, 2)), secs),
    off1: () => { const c = act.where('clerk1'); if (c) act.walk('clerk1', [paved(P().landing, 0.6, 5.4), paved(P().landing, -2.4, 9.6)], { v: 2.6 }); off1 = true; }, juno1: () => { act.mood('juno', 'fierce'); act.walk('juno', [by(P().landing, 0.4, 2.4), paved(P().landing, 0.2, 6), paved(P().landing, 0.8, 11.4)], { v: 5.4, clip: 'run' }); act.look('hero', rise(by(P().landing, 0, 12), 2)); },
    lantern: (ids, on) => tea?.lantern(ids.map((id) => act.where(id)).filter(Boolean), by(P().landing, 0, 7), on),
    /** Blott's big sheet, held out in front of somebody; close: near enough to read it. */
    sheet: (id, close) => { const p = act.where(id), q = id === 'hero' ? act.where('caldis') : G.player?.pos; if (!p || !q || !tea) return false; const a = Math.atan2(q.x - p.x, q.z - p.z), s = { x: p.x + Math.sin(a) * 0.5, y: p.y + 1.12, z: p.z + Math.cos(a) * 0.5 }; if (id === 'hero') { /* you hold it, and he reads it: the lens looks past his shoulder, on the side where nobody stands */ const o = act.where('juno'), l = (k) => ({ x: s.x + Math.sin(a + 0.7 * k) * tall(1.75, 1.25), y: s.y + 0.22, z: s.z + Math.cos(a + 0.7 * k) * tall(1.75, 1.25) }), far = (k) => (o ? Math.hypot(l(k).x - o.x, l(k).z - o.z) : 9), k = far(1) > far(-1) ? 1 : -1; act.look('caldis', { ...s }); tea.sheet({ ...s, ry: a + 0.2 * k }); return view({ ...s, y: s.y + 0.06 }, l(k), 0.9); } tea.sheet({ ...s, ry: a }); return !close || view({ ...s, y: s.y - tall(0.12, 0.06) }, { x: s.x + Math.sin(a + 0.2) * tall(1.75, 1.1), y: s.y + 0.2, z: s.z + Math.cos(a + 0.2) * tall(1.75, 1.1) }, 0.9); },
    // the office from the street, the wires from Jory's roof
    pane: (k) => { const w = v3(P().officeWindow), b = act.where('blott') || by(w, 0, 3); return k ? { x: w.x - Math.sin(w.ry) * tall(1.4, 0.7), y: w.y + 1.75, z: round(w.z - Math.cos(w.ry) * tall(1.4, 0.7) + 0.7) } : rise(b, 1.35); },
    wire1: () => { const w = L().WIRES?.[0]; return w ? { x: w.b[0], y: w.b[1], z: w.b[2] } : rise(P().square, 9); }, wires: () => { const w = L().WIRES?.[0], p = G.player?.pos; if (!w || !p) return false; const b = { x: (w.a[0] + w.b[0]) / 2, y: (w.a[1] + w.b[1]) / 2, z: (w.a[2] + w.b[2]) / 2 }; return view(b, { x: p.x - 2.4, y: p.y + 2.6, z: p.z + 2.2 }, 1); },
    // the highest roof
    afar: () => ({ x: v3(P().square).x, y: v3(P().exchange).y - 3, z: v3(P().square).z + 8 }), ledge: () => ({ ...by(P().exchange, -1, 4.12), y: v3(P().exchange).y - 0.42, ry: 0, fixed: true }),      // on the very edge, where the chain is down, her boots over the city: the seat of 'chair' is as high as the roof
    beside: () => by(P().exchange, tall(-2.2, -2.9), 2.2), stands: () => { const s = by(P().exchange, -0.8, 3.1), b = places.beside(); act.mark('juno', at(s, b)); places.up('juno'); }, sits: () => { risen.delete('juno'); act.pose('juno', null); act.mark('juno', null); act.play('juno', 'chair'); },
    edge: (k) => { const e = v3(P().exchange), j = { ...places.ledge(), y: e.y }; act.mood('hero', 'sad'); if (!k) G.player?.walkTo?.(places.beside(), j); return k ? view({ x: j.x - tall(0.25, 0.45), y: j.y + tall(0.5, 0.62), z: j.z - 0.3 }, { x: j.x + tall(0.9, 1.25), y: j.y + 1.2, z: j.z + tall(3.1, 2.5) }, 1.1, 'juno') : view({ x: j.x - tall(0.65, 0.5), y: j.y + tall(0.35, 0.62), z: j.z - tall(1, 0.4) }, { x: j.x + tall(0.5, 2.7), y: j.y + tall(2, 1.65), z: j.z - tall(6.4, 2.9) }, 0.9, 'juno'); },
    below: () => { const y = v3(P().square).y, c = L().SQUARE.clock; for (const [id, x, z] of [['clerk1', -6.6, -4.4], ['clerk2', 5.6, -4.6]]) act.walk(id, [{ x: c.x + x, y, z: c.z + z }], { v: 1.6 }); return view({ x: c.x + tall(1.1, -1), y: y + 0.3, z: c.z - 4.1 }, { x: c.x + 8.6, y: y + tall(6.4, 5), z: c.z - 5.4 }, 0); }, chimneys: () => { const o = L().OFFICE; return o ? { x: o.x + 6, y: o.top + 2, z: o.z } : rise(P().skylight, 1); }, west: () => { const c = places.chimneys(), n = act.live('juno'), j = act.where('juno') || v3(P().exchange), m = G.player.pos; act.pose('juno', 'point'); if (n) n.root.rotation.y = Math.atan2(c.x - j.x, c.z - j.z); act.look(['juno', 'hero'], c); return view({ x: c.x, y: c.y - tall(12, 6), z: (c.z + j.z) / 2 }, { x: j.x + tall(3, 2.7), y: j.y + tall(2.1, 2), z: (j.z + m.z) / 2 }, 0); },
    // the Office
    hall: (k) => { const h = v3(P().officeHall), b = v3(P().blankRoom); return h && b && view(...[[{ x: h.x, y: h.y + 4, z: h.z - 14 }, { x: h.x + tall(3, 5), y: h.y + 2.8, z: h.z + 5 }, 0.6], [{ x: h.x - 8, y: h.y + 3.4, z: h.z - 5 }, { x: h.x + 2.4, y: h.y + 1.8, z: h.z + 1 }, 1.2], [rise(by(P().blankRoom, 0, -4), 1.8), { x: h.x + 0.6, y: h.y + 2.1, z: h.z - 5 }, 1.4]][k]); },
    frames: (k) => { const b = v3(P().blankRoom); return b && view(...(k ? [{ x: b.x - 7, y: b.y + 1.5, z: b.z - 1 }, { x: b.x - 3.4, y: b.y + 1.7, z: b.z + 0.8 }, 1] : [{ x: b.x - 4, y: b.y + 2.6, z: b.z - 3 }, { x: b.x + tall(5, 7), y: b.y + 2.6, z: b.z + 2.6 }, 0.9])); },
    book: (k) => { const r = register(), b = v3(P().blankRoom), a = Math.atan2(b.x - r.x, b.z - r.z), d = [3.4, 1.7, 0.95][k]; if (k === 2) return view({ x: r.x + 0.26, y: r.y + tall(1.12, 1.24), z: r.z + 0.16 }, { x: r.x + 0.34, y: r.y + tall(2.25, 2.02), z: r.z + tall(1.35, 1) }, 1); return view(rise(r, [1.2, 1.05, 1.02][k]), { x: r.x + Math.sin(a + 0.35) * d, y: r.y + [2, 1.9, 1.75][k], z: r.z + Math.cos(a + 0.35) * d }, 1); }, juno5: () => { const o = v3(P().officeWindow); act.mood('juno', 'fierce'); act.walk('juno', [[2.8, 1], [2.8, -8], [2.8, -14]].map(([x, z]) => ({ x: L().OFFICE.window.x + x, y: o.y, z: o.z + z, ry: Math.PI })), { v: 5.2, clip: 'run' }); },
    // the fen
    wheel: () => { const w = v3(P().wheel1); return rise(w, 1.4); }, wheels: () => { const p = v3(P().punt), w = v3(P().wheel1); return p && w && view(rise(w, tall(0.7, 1)), { x: w.x + tall(4.2, 3.4), y: w.y + 2.4, z: w.z + tall(6.6, 4.6) }, 0); },
    free: (l, to) => { const T = G.THREE, W = G.world; if (!T || !W?.resolve) return true; const q = new T.Vector3(l.x, l.y - 0.3, l.z); W.resolve(q, 0.2, -9); return Math.hypot(q.x - l.x, q.z - l.z) < 0.04 && W.raycastCamera(new T.Vector3(to.x, to.y, to.z), new T.Vector3(l.x, l.y, l.z)) > Math.hypot(l.x - to.x, l.y - to.y, l.z - to.z) - 0.1; }, balcony: () => { const w = hung('finnWindow') || inn(-5.9, 6.7); return { x: w.x + 0.86, y: w.y + 3.46, z: w.z - 1.74, ry: 0, fixed: true }; }, window: () => { const f = places.balcony(), w = hung('finnWindow') || inn(-5.9, 6.7); G.movePlayer?.(w, Math.atan2(f.x - w.x, f.z - w.z)); act.look('hero', rise(f, 1.3)); act.look('finn', { x: f.x - 0.3, y: f.y + 0.2, z: f.z + 3 }); view({ x: f.x + tall(0, 0.35), y: f.y + tall(0.45, 0.86), z: f.z }, { x: f.x + tall(0.1, 0.5), y: f.y + 0.55, z: f.z + tall(4.2, 2.9) }, 0.8, 'finn'); return t.hold('finn'); },
    /** At the Drain's door: x metres to the right of its middle as you face it, out metres in front of the wall, and how high. */
    drain: (x, out, y = 0) => { const D = L().DRAIN; if (!D) return rise(by(P().drainDoor, -x, 0.5 - out), y); const c = Math.cos(D.door.a), s = Math.sin(D.door.a), r = D.r + D.wall + out; return { x: D.x + c * r + s * x, y: D.floor + 0.02 + y, z: D.z + s * r - c * x }; },
    /** Somebody is standing there from one picture to the next, and has already turned to where they look. */
    put: (id, p, to) => { const a = Math.atan2(to.x - p.x, to.z - p.z); if (id === 'hero') return void G.movePlayer?.(p, a); act.mark(id, { ...p, ry: a, fixed: true }); const n = act.live(id); if (n?.root) { n.home = a; n.root.rotation.y = a; } },
    lock: () => places.drain(0.32, -0.25, 0.95), handle: () => places.drain(0.42, -0.2, 1.22), open: () => { if (G.world?.gates?.drain?.open || opened) return; opened = true; sfx('unlock'); later3(0.55, () => sfx('door_open')); G.world?.setGate?.('drain', true); },
    kneels: () => { opened = false; const p = places.drain(0.3, 0.36), q = places.drain(1.7, 3.1); places.put('sable', p, places.lock()); act.pose('sable', 'kneel'); act.look('sable', places.lock()); places.put('hero', q, p); act.look('hero', rise(p, 1)); return view(places.drain(0.1, 0, tall(1.3, 1.05)), places.drain(tall(-0.6, -1.6), tall(6.8, 5.2), 1.95), 0); },
    picks: () => view(places.drain(tall(0.22, 0.3), tall(0.12, 0.05), tall(0.72, 0.82)), places.drain(tall(1.75, 1.42), tall(1.75, 0.8), 1.12), 0, 'sable'),
    /** Up she gets, and the two of you face each other in front of the door. */
    stands3: () => { beat++; const s = places.drain(-0.35, 0.7), h = places.drain(1.25, 1.95); act.pose('sable', null); places.put('sable', s, h); act.look('sable', rise(h, 1.4)); places.put('hero', h, s); act.look('hero', rise(s, 1.4)); return view(places.drain(tall(0.1, 0.15), 0.6, tall(1.05, 1.16)), places.drain(tall(0.9, 1.2), tall(5, 3.9), 1.62), 0, 'sable'); },
    /** The handle. Who: the one who turns it; the other looks on. First her face and the handle, then the hand, then the whole door. */
    turns: (who) => {
      const o = who === 'sable' ? 'hero' : 'sable', a = places.drain(0.08, 0.3), b = places.drain(-1.05, 1.15); places.put(who, a, places.drain(0.08, -2)); places.put(o, b, places.handle()); act.pose(who, null); act.look([who, o], places.handle()); act.mood('sable', who === 'sable' ? 'shock' : 'happy');
      const n = ++beat, then = (secs, fn) => later3(secs, () => n === beat && fn());      // reading on faster than she can turn a handle: never(), below
      then(1.1, () => act.pose(who, 'turn')); then(1.75, places.open); then(2.6, () => { view(places.drain(0.15, 0, tall(1.4, 1.35)), places.drain(tall(-1.9, -2.7), tall(6, 4.7), 1.9), 0, 'sable'); act.look(o, places.drain(0, -3, 1.3)); }); then(3.7, () => { act.pose(who, null); act.look('sable', rise(who === 'sable' ? b : a, 1.4)); act.mood('sable', 'dry'); });
      return view(places.drain(0.2, 0.08, tall(1.18, 1.24)), places.drain(tall(1.45, 1.42), tall(0.72, 0.52), 1.42), 0, 'sable');
    },
    never: () => { beat++; places.open(); act.pose('sable', null); act.pose('hero', null); const s = places.drain(-0.3, 0.7), h = places.drain(0.7, 1.9); places.put('sable', s, h); places.put('hero', h, s); act.look('sable', rise(h, 1.4)); act.look('hero', rise(s, 1.4)); return view(rise(s, tall(1.32, 1.4)), places.drain(tall(0.45, 0.4), tall(2.5, 2.35), 1.55), 0, 'sable'); }, juno6: () => { muddy = true; sfx('crashing'); for (const s of [0.1, 0.4, 0.9]) later3(s, shades); const q = act.where('sable'); if (q) act.mark('sable', q); /* the lens goes round whoever is marked */ return act.enter('juno', by(P().drainYard, 3.4, -5.4), [by(P().drainDoor, 1.7, -2.2)], { v: 5.4, clip: 'run' }); },
    pump: () => { const m = hall(1.4, -0.3), f = hall(-3.6, tall(1.3, 1.8)); return view(rise(m, tall(1, 1.4)), rise(f, 2.1), 0.9, 'marnie'); }, up: (id) => { risen.add(id); act.pose(id, null); act.play(id, 'idle'); }, inside: () => hall(-3, 0.6), bucket: () => { sfx('bucket'); const b = seat2(); tea?.bucket(b); act.mark('marnie', b); act.pose('marnie', 'chair'); },
    him: (k) => { const c = act.where('caldis') || prisoner(), m = G.player?.pos, a = Math.atan2(m.x - c.x, m.z - c.z); if (k < 2) { const w = a - 0.62, d = tall(2.8, 2); return view(rise(c, tall(0.55, 0.75)), { x: c.x + Math.sin(w) * d, y: c.y + 1.25, z: c.z + Math.cos(w) * d }, k ? 0 : 1.6, 'caldis'); } const j = act.where('juno'), w = Math.atan2(j.x - c.x, j.z - c.z) - 1.45; return act.group(['juno', 'caldis'], { x: c.x + Math.sin(w) * 4, z: c.z + Math.cos(w) * 4 }, { low: [0, 0, 0.8, 0.5][k], near: k > 2 ? 1.5 : 1.9, secs: [0, 0, 0, 2.2][k], turn: [0, 14, -14, 28, -28, 45, 180, 165, 195, 150] }); }, facing: () => { const c = act.where('caldis') || prisoner(), d = hall(-5, 0), a = Math.atan2(d.x - c.x, d.z - c.z), p = (r, ry) => ({ x: c.x + Math.sin(a) * r, y: c.y, z: c.z + Math.cos(a) * r, ry }); act.mark('caldis', p(0.55, a)); act.mark('juno', p(1.35, a + Math.PI)); G.movePlayer?.({ x: c.x + Math.sin(a + 0.35) * 3.2, y: c.y, z: c.z + Math.cos(a + 0.35) * 3.2 }, a + 0.35 + Math.PI); },
    junoIn: () => { const c = act.where('caldis') || prisoner(), d = hall(-5, 0), a = Math.atan2(d.x - c.x, d.z - c.z), p = (w, r) => ({ x: c.x + Math.sin(a + w) * r, y: c.y, z: c.z + Math.cos(a + w) * r }); act.enter('juno', p(0.62, 6.4), [p(0.85, 2.6), { ...p(0.6, 1.05), ry: a + 0.6 + Math.PI }], { v: 1.35 }); }, embrace: () => { const c = act.where('caldis') || prisoner(), j = act.where('juno'), a = Math.atan2(j.x - c.x, j.z - c.z); act.walk('juno', [{ x: c.x + Math.sin(a) * 0.4, y: c.y, z: c.z + Math.cos(a) * 0.4, ry: a + Math.PI }], { v: 1.2 }); act.look('juno', rise(c, 1.1)); act.look('caldis', rise(j, 1.2)); },
    key: () => { places.up('marnie'); act.mark('marnie', at(hall(0.6, 2.6), G.player.pos)); act.look('marnie', rise(G.player.pos, 1.2)); act.play('marnie', 'talk'); tea?.key(act.rig('marnie')); }, outside: () => { const s = jetty(); act.mark('silas', { ...s, ry: 1 }); places.punt(true); return view({ x: s.x - tall(1.7, 1.9), y: s.y + tall(0.1, 0.5), z: s.z - 1.2 }, { x: s.x + tall(3.6, 2.9), y: s.y + tall(3.3, 3), z: s.z + tall(0.3, -0.2) }, 0, 'silas'); },
    // up the Candle
    asideO: () => act.walk('ottoline', [spot.ottoline()], { v: 1.4 }),
    wax, wall: (k) => { const w = wax(), m = G.player.pos; act.look(['ottoline', 'hero'], w); const a = Math.atan2(m.x - w.x, m.z - w.z) - (k ? 0.95 : 0.8), d = k ? 1.5 : 2.2; return view(rise(w, k ? tall(-0.35, 0) : tall(-0.3, 0)), { x: w.x + Math.sin(a) * d, y: w.y + 0.3, z: w.z + Math.cos(a) * d }, k ? 1.4 : 0.9); },
    city: (k) => (k ? { x: axis().x - 90, y: 8, z: axis().z + 20 } : { x: v3(P().exchange).x - 6, y: 3, z: v3(P().exchange).z + 30 }), sea: sound, storm: () => ({ x: axis().x + 20, y: 30, z: axis().z + 300 }), stairHead: () => rise(stairHead(), 1.2),
    overCity: (secs = 1.2) => view({ x: axis().x - 78, y: 7, z: axis().z + 16 }, deck(-9.6, 1.5, tall(4, 3.2)), secs), stormView: () => view({ x: axis().x - 10, y: 24, z: axis().z + 200 }, deck(-2.5, 2.6, 2.6), 1.2), ships: (k) => { const s = harbourmouth(); if (k) { coat?.lift?.(); coat = null; } /* the coat has gone by, and there is the sea again */ tea?.fleet(s, k ? 1 : 0); return view({ x: s.x, y: 1, z: s.z + 26 }, deck(k ? -3 : -2, 6.9, 2.6), k ? 1.6 : 1.2); },
    glass: (secs = 0.9) => { const s = v3(G.player?.pos) || seat(), f = flame(), k = tall(0.34, 0.2); act.look('hero', f); view({ x: s.x + (f.x - s.x) * 0.4, y: s.y + (f.y - s.y) * tall(0.42, 0.44), z: s.z + (f.z - s.z) * 0.4 }, { x: s.x - (f.x - s.x) * k, y: s.y + 1.1, z: s.z - (f.z - s.z) * k }, secs); return t.hold('hero'); },
    carriers: () => { const h = stairHead(), q = table(); for (const [i, id] of [[0, 'bearer1'], [1, 'bearer2']]) { act.enter(id, { ...stairs(1 - i * 0.03), ry: 0 }, [deck(-1.2 - i * 0.8, -7), { ...deck(1 - i * 0.6, -2) }, { ...q, x: q.x + (i ? -0.9 : 0.9), z: q.z - 0.7, ry: 0 }], { v: 2.9, then: i ? null : () => sfx('setdown') }); } (async () => { for (let i = 0; i < 260 && tea?.as !== 'tea'; i++) { const a = act.live('bearer1')?.at, b = act.live('bearer2')?.at; if (a && b && a.x < 1e8 && b.x < 1e8) tea?.show('bare', { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 + 0.3, z: (a.z + b.z) / 2, ry: Math.atan2(b.x - a.x, b.z - a.z) + Math.PI / 2 }); await wait(0.02); } })(); act.look(['hero', 'ottoline'], rise(h, 1)); return act.view(rise(h, 1.1), deck(1.6, 1.4, 2), 0.9); },
    laid: () => { const q = table(); tea?.show('tea', q); for (const [i, id] of [[0, 'bearer1'], [1, 'bearer2']]) act.mark(id, at({ ...q, x: q.x + (i ? -0.95 : 0.95), z: q.z - 0.7 }, q)); },
    toTable: () => { const q = table(), r = spot.registrar(); act.walk('registrar', [deck(0.1, 1.6), { ...r, x: r.x - 1.3 }, r], { v: 1.5 }); },
    enters: () => { act.enter('registrar', stairs(0.985), [stairs(1), stairHead(), at(deck(-0.6, -3.2), G.player.pos)], { v: 1.5 }); act.look(['hero', 'ottoline'], null); sfx('pole', { vol: 0.2 }); return act.view(rise(stairHead(), 1), deck(-3.6, 1.2, tall(1.9, 1.7)), 1.1, 'registrar'); },
    rush: () => { for (const q of [0.05, 0.2, 0.5]) later3(q, shades); for (const [id, s, v] of [['juno', at(deck(-0.6, 1.4), table()), 5.6], ['caldis', at(deck(-2.6, -2.6), table()), 1.7]]) { act.enter(id, id === 'juno' ? deck(-0.9, -5.4) : stairHead(), [s], { v, clip: id === 'juno' ? 'run' : 'walk' }); }  },
    steps: () => { act.walk('hollis', [spot.foe()], { v: 1.2 }); }, rises: () => { stag = true; t.moved(); sfx('lampout', { vol: 0.5 }); G.audio?.cry?.('candelhart'); return act.view(rise(spot.stag(), tall(1.7, 2)), deck(tall(-4.2, -3.6), tall(0.2, 0.4), 1.3), 0.9); }, antlers: () => act.view(rise(spot.stag(), tall(2.7, 3.2)), deck(-0.6, -1.4, 1.7), 1),
    blottRuns: () => { came = true; act.enter('blott', deck(-1.6, -5.4), [spot.blott()], { v: 4.6, clip: 'run' }); }, everybody: () => act.group(['hero', 'juno', 'caldis', 'blott'], deck(7.4, 1.6), { low: 0.9, secs: 1.6, pitch: 9 }), streets: () => { const a = act.where('clerk1'); return elsewhere(rise(a, tall(0.6, 0.9)), { x: a.x - 2.6, y: a.y + 1.9, z: a.z + 4.8 }); },
    running: (k) => { const b = L().BRIDGES?.[k ? 2 : 0], a = b ? { x: b.a[0], y: b.top, z: b.a[1] } : v3(P().square), e = b ? { x: b.b[0], y: 2, z: b.b[1] } : by(P().square, 0, 8), w = Math.atan2(e.x - a.x, e.z - a.z), m = { x: (a.x + e.x) / 2, y: 3.4, z: (a.z + e.z) / 2 }; const l = Math.hypot(e.x - a.x, e.z - a.z) || 1, ux = (e.x - a.x) / l, uz = (e.z - a.z) / l, on = (f, s) => [a.x + ux * f - uz * s, a.z + uz * f + ux * s], runs = Array.from({ length: b ? 26 : 0 }, (_, i) => { const s = ((i * 0.618) % 1 - 0.5) * (b.w - 1.5), q = on(l + 12, s * 2.4); return { x: q[0], z: q[1], via: [on(-13, s * 2.6), on(-0.5, s), on(l + 0.5, s)] }; }); const crowd = (L().CROWD || []).map(([x, z]) => ({ x, y: 2, z })).sort((p, q) => Math.hypot(p.x - m.x, p.z - m.z) - Math.hypot(q.x - m.x, q.z - m.z)).slice(0, 12), pts = [...runs, ...crowd]; runHome(pts, { onHome: (i) => { if (i >= runs.length) for (const n of G.props?.live?.values?.() || []) if (n.e.kind === 'npc' && n.e.id !== 'registrar' && Math.hypot(n.e.pos.x - pts[i].x, n.e.pos.z - pts[i].z) < 1.5) shade(n.e.id, true); }, around: m, from: b ? { x: b.a[0] * 2 - b.b[0], z: b.a[1] * 2 - b.b[1] } : undefined }, 6.5); const q = k ? 0.24 : 0.1; return elsewhere(m, { x: m.x + Math.sin(w + q) * 9, y: k ? 6 : 5.6, z: m.z + Math.cos(w + q) * 9 }); },
    back: () => { rode = 0; const s = seat(), f = flame(); G.movePlayer?.(s, Math.atan2(f.x - s.x, f.z - s.z)); G.playerAnim?.('sit'); }, atHeels: () => { const c = act.where('caldis'); return { x: c.x, y: c.y, z: c.z + 0.6 }; }, his: () => { const who = ['caldis', 'ottoline', 'hollis', 'blott'].filter((id) => act.where(id)); runHome(who.map((id) => { const p = act.where(id); return { x: p.x, y: p.y, z: p.z, size: id === 'caldis' ? 1.1 : 1 }; }), { from: deck(-9, 6), more: 0, onHome: (i) => { shade(who[i], true); if (!i) sfx('shadow_home'); } }); }, home: () => { shade('caldis', true); tea?.lantern([act.where('caldis')], flame(), true); }, shy: (secs) => { const c = act.where('caldis'); return view(rise(c, tall(0.1, 0.45)), { x: c.x - axis().ux * 3.7 + axis().uz * 1.5, y: c.y + 2.1, z: c.z - axis().uz * 3.7 + axis().ux * 1.5 }, secs, 'caldis'); },
    dorritDown: () => { act.pose('dorrit', 'sleepsit'); sfx('snore'); const d = act.where('dorrit') || inn(-2, 0); return elsewhere(rise(d, tall(0.35, 0.6)), { x: d.x - 2.4, y: d.y + 1.3, z: d.z + 2.5 }, 'dorrit'); }, joryUp: () => { const j = act.where('jory') || v3(P().loftTop); act.pose('jory', null); act.mood('jory', 'joy'); act.play('jory', 'talk'); if (G.player) G.movePlayer?.({ ...by(P().loft, 0, 1), ry: 0 }, 0); rode = 2; return view(rise(j, 1.1), { x: j.x + tall(1.6, 2.6), y: j.y + 1.7, z: j.z + tall(3.2, 2.6) }, 0, 'jory'); },
    eel: () => { act.pose('clerk3', 'sleep'); sfx('snore', { pitch: 0.75 }); const c = act.where('clerk3') || v3(P().eelrow); const a = (c.ry || 0) + 0.35, r = tall(3.8, 3.4); return elsewhere(rise(c, 1), { x: c.x + Math.sin(a) * r, y: c.y + 1.6, z: c.z + Math.cos(a) * r }, 'clerk3'); },
    shoulder: () => { const j = spot.juno(), c = at(deck(-1.75, -2.52), deck(4, 0.4)); act.mark('juno', { ...j, ry: c.ry }); act.mark('caldis', c); act.pose('juno', 'sit'); act.pose('caldis', 'sleepsit'); act.look('juno', null); }, lightsOut: () => { night(true); wind('asleep'); }, stars: () => { music('wtell'); G.world?.setShadows?.(true, false, 2.5); return view({ x: axis().x - 30, y: 70, z: axis().z + 40 }, deck(-6, 2, 1.8), 2.4); },
    ring: () => { act.pose('candelhart', null); act.walk('candelhart', [spot.ring()], { v: 0.9, then: () => act.pose('candelhart', 'sleep') }); return act.group(['hollis', 'candelhart'], deck(-2.6, 0.6), { low: 0.9, secs: 1.6 }); },
    toes: () => { const p = act.where('registrar'), r = act.live('registrar')?.root.rotation.y ?? p.ry ?? 0; return { x: p.x + Math.sin(r) * 0.4, y: p.y, z: p.z + Math.cos(r) * 0.4 }; }, heels: (secs) => { const p = act.where('registrar'), r = (act.live('registrar')?.root.rotation.y ?? p.ry ?? 0) + 2, d = tall(4.2, 3.4); return view(rise(p, tall(0.5, 0.7)), { x: p.x + Math.sin(r) * d, y: p.y + 1.5, z: p.z + Math.cos(r) * d }, secs, 'registrar'); }, makeRoom: () => { const r = spot.registrar(), q = table(), d = Math.hypot(r.x - q.x, r.z - q.z) || 1; act.walk('registrar', [{ x: r.x + (r.z - q.z) / d * 0.55, y: r.y, z: r.z - (r.x - q.x) / d * 0.55, ry: r.ry }], { v: 0.5 }); },
    greyBoat: () => { const b = { x: axis().x + 9, z: axis().z + 36, to: { x: axis().x + 40, z: axis().z + 200 } }, t0 = shots3 = {}; tea?.fleet(null); const row = (s) => { if (shots3 !== t0) return; tea?.boat(b, s); if (s < 40) ui().wait?.(0.04)?.then(() => row(s + 0.04)); }; if (G.THREE && G.scene) row(0); sfx('splash', { vol: 0.2 }); return view({ x: b.x + 2.4, y: 1.4, z: b.z + 14 }, { x: b.x - 2.6, y: 3.4, z: b.z - tall(9, 7) }, 0); },
    morning: () => (tall(1, 0) ? act.group(['hero', 'juno', 'caldis'], deck(7, -0.6), { low: 1, secs: 0, pitch: 7 }) : view({ x: axis().x - 70, y: 14, z: axis().z + 12 }, deck(1.4, -1.6, 2.2), 0)), pairAt: () => inn(5.7, 11), byBed: () => inn(5.3, 4.4), clearing: () => setWeather('clear'), noon: (k) => { const s = v3(P().square), i = v3(P().inn); return k ? view(rise(act.where('clerk2') || s, 0.4), { x: (act.where('clerk2') || s).x + 2.4, y: s.y + 1.7, z: (act.where('clerk2') || s).z + 3 }, 0.9, ...(tea?.lantern([act.where('clerk2')].filter(Boolean), { x: (act.where('clerk2') || s).x + 6, z: (act.where('clerk2') || s).z + 20 }, true), [])) : view({ x: i.x + 2, y: i.y + 3.4, z: i.z - 1 }, { x: s.x + tall(6.6, 8), y: s.y + tall(2.3, 3.2), z: s.z + tall(3.4, 4) }, 0); },
  };
  const act = createActing({ ...t, busy: () => G.story?.busy !== false }, places, scenes3(places)); Object.assign(book, { follow: true, onLine: (text, who) => { tea?.sheet(null); tea?.lantern(null); tea?.post(null); shades(); rests(); if (rode && !--rode && telling) places.back(); return act.onLine(text, who); }, offstage: () => { tea?.sheet(null); tea?.lantern(null); tea?.key(null); tea?.post(null); places.name(false); risen.clear(); act.clear(); } });
  const far = crossing(t, { act, region: 'tapersea', at: () => npc3('finch', 'landing', 2.6, -2.6), beside: () => at(by(P().landing, 0.4, -3), npc3('finch', 'landing', 2.6, -2.6)), from: () => by(P().landing, 0, 0) });

  /** Shadows on people, one or all. */
  function shade(id, on) { if (on) homed.add(id); else homed.delete(id); shades(); }
  function shades() { const home = flag('wtell'); for (const n of G.props?.live?.values?.() || []) if (n.e.kind === 'npc') { if (n.e.id === 'juno') mud(n.actor, (muddy || flag('wsable')) && !flag('wcal')); const on = OUTSIDE.has(n.e.id) || homed.has(n.e.id) || (home && n.e.id !== 'registrar'); if (n.shaded !== on) { n.shaded = on; n.actor?.setShadow?.(on); } } }
  const runHome = (points, o, secs = 8) => { sfx('shadows'); try { G.vfx?.shadowsHome?.(points, secs, { away: flame(), ...o }); } catch (e) { console.warn('the shadows', e); } };
  /** Lights out, all over the city, and stars. */
  function night() { G.world?.setShadows?.(true); G.world?.setAwake?.(false); setWeather('clear'); }
  const later3 = (secs, fn) => { const w = ui().wait?.(secs); if (w?.then) w.then(fn); else fn(); }, catches = () => { G.world?.setLampColour?.(TOLD); G.world?.setBeacon?.(true); };

  /* ---------------------------------------------------------------- stage directions in the script */
  const none = () => {}; for (const k of ['street', 'noshadow', 'edge', 'hat', 'office', 'hall', 'juno-outside', 'frames', 'book', 'line', 'hallway', 'junostops', 'cal', 'junocomes', 'hit', 'hold', 'below', 'table', 'enters', 'envelope', 'hollis', 'stag', 'down', 'ships', 'ships2', 'shadows', 'calshadow', 'blottyawn', 'yawn', 'inn', 'roof', 'joryoff', 'market', 'top', 'calsleeps', 'dark', 'stars', 'hollis2', 'hollisoff', 'ring', 'registrar2', 'room', 'waits', 'takes', 'boat', 'morning', 'cups', 'hollis3', 'square', 'hit2', 'listen', 'junoruns', 'seated']) book.cues[k] = none;      // acting3.js plays these with the line that follows
  /** The coat itself, over all of Tapersea. She stays until the stars are out. */
  book.cues.nightcoat = async () => { await hush(); const a = axis(), q = { x: a.x - 104, y: 0, z: a.z + 22, size: 12 }, tall = (G.camera?.aspect || 1.6) < 1; q.ry = Math.atan2(a.x - q.x, a.z - q.z); sfx('glide', { vol: 0.7 }); act.view({ x: q.x, y: tall ? 20 : 29, z: q.z }, deck(-9.6, 1.5, 3.4), 1.8); await t.far.show('nightcoat', q); await wait(3.4); }; book.cues.hollis2 = () => t.far.hide('nightcoat');
  Object.assign(book.cues, {
    /** The two of them have bowed, and gone. */
    async leave() { await hush(); await ui().fade(1, 0.3); act.mark('bearer1', null); act.mark('bearer2', null); act.view(rise(stairHead(), 1), deck(-3.6, 1.2, tall(1.9, 1.7)), 0); await wait(0.3); await ui().fade(0, 0.5); },
    /** Over to the wall, the two of you. */
    async hand() { await hush(); await ui().fade(1, 0.3); const h = hands(), w = wax(); G.movePlayer?.(h, Math.atan2(w.x - h.x, w.z - h.z)); act.mark('ottoline', at(deck(6.7, -4.6), w)); places.wall(); await wait(0.3); await ui().fade(0, 0.4); },
    async ticket() { await hush(); sfx('stamp'); toast('ticket', {}, 'gate'); await wait(0.5); }, key() { places.key(); sfx('clink', { pitch: 0.9 }); }, pair() { act.group(['caldis', 'juno'], places.pairAt(), { low: 0.6 }); }, both() { act.group(['juno', 'caldis'], G.player?.pos, { low: 0.6, secs: 1.4 }); }, async still() { await hush(); await wait(2.2); }, bell() { const n = P().square; act.mark('blott', at({ ...bell(), z: bell().z - 0.8 }, rise(n, 0))); sfx('desk_bell'); }, stamp() { sfx('stamp'); },
    async rubbing() { await hush(); sfx('papers'); await wait(0.3); }, async lever() { await hush(); act.play('blott', 'command'); sfx('lever'); await wait(0.6); G.world?.setGate?.('reedgate', true); sfx('gate', { vol: 0.5 }); await wait(0.8); },
    async gutter() { await hush(); music(null); sfx('snuffer', { vol: 0.6 }); G.world?.setLampColour?.(LOW); G.world?.setBeacon?.(false); await wait(0.8); }, blottruns() { sfx('door_open', { vol: 0.5 }); },
    'juno-top': () => { act.look(['hero', 'registrar', 'ottoline'], rise(stairHead(), 1.3)); },
    async sit() {
      await hush(); await ui().fade(1, 0.9); for (const id of ['juno', 'caldis', 'blott']) act.mark(id, spot[id]()); telling = true; dim = true; t.moved(); const s = seat(), f = flame(); if (s && f) G.movePlayer?.(s, Math.atan2(f.x - s.x, f.z - s.z)); G.playerAnim?.('sit'); act.pose('caldis', 'sit'); act.look(['juno', 'caldis', 'ottoline', 'blott', 'hollis', 'registrar'], rise(s, 1)); await wait(0.1);
      act.group(tall(true, false) ? ['hero', 'juno'] : ['hero', 'juno', 'caldis'], deck(-7, 4.4), { secs: 0, low: 0.9, pitch: 6 }); const V = (p) => (G.THREE && p ? new G.THREE.Vector3(p.x, p.y, p.z) : p); tale = G.vfx?.telltale?.(V(f), { from: V(rise(s, 0.95)), hold: true, size: tall(0.72, 1), onCatch: catches }) || null; await ui().fade(0, 1.6);
    },
    verse1() { dim = false; places.glass(0); tale?.verse?.('She laid it over the houses, and everybody slept.'); sfx('wthread', { vol: 0.5 }); music('wtell'); },
    verse2() { tale?.verse?.('She kept the dreams in the corner with the pocket.'); sfx('wthread', { vol: 0.6, pitch: 1.12 }); music('wtell'); },
    async catch() {
      await hush(); places.glass(0.8); tale?.verse?.('Goodnight.'); await wait(0.9); music('wtell'); if (tale) { const all = coat = tale; tale = null; all.go?.(); await all; } else { sfx('wlight'); await wait(2.2); } catches();
    },
    async note() { await hush(); sfx('quill'); await wait(0.6); },
  });
  const bell = () => { const s = v3(P().square), i = v3(P().inn); return { x: (s.x + i.x) / 2 - 3.6, y: s.y, z: (s.z + i.z) / 2, ry: 0 }; };

  /* ---------------------------------------------------------------- the twelve beats (the first, wsail, is played on the way here: crossing.js) */
  const beats = {
    async wland() {
      await ui().fade(1, 0); setTime(1); setWeather('rain', true); music(null); await ui().card(CARDS.wland); air(); off1 = false; await two(npc3('finch', 'landing', 2.6, -2.6), 0); await ui().fade(0, 1.4);
      await talk('landing'); await hush(); await ui().fade(1, 0.5); act.clear(); flag('wland', true); off1 = true; air(); outward(by(P().landing, 0, 9)); await G.cutscene?.(null); await wait(0.5); await ui().fade(0, 0.7);
    },
    async wdorrit() { await talk('dorrit1'); await hush(); flag('wdorrit', true); await t.tend(); },
    async wcity() { await talk('blott1'); await hush(); flag('wcity', true); outward(P().square); },
    async whook() {
      if (!flag('metJory')) { await talk('jory1'); flag('metJory', true); }
      if ((await talk('ringsAsk')) === 'go') after(() => ride('whook', beats.rings));
    },
    async rings({ hit = 5 }) {
      const n = COUNT[hit] || hit, there = hit >= 5 || falls >= 2; await ui().fade(1, 0.3); if (there) { const e = { x: 1.4, y: 12, z: 33.4 }; act.mark('jory', { x: 3.1, y: 12, z: 33, ry: -1.4 }); G.movePlayer?.(e, 1.6); } else { const j = v3(act.where('jory')); G.movePlayer?.(by(j, 0, 1.7), j.ry + Math.PI); } two(act.where('jory'), 0); await ui().fade(0, 0.4);
      if (hit >= 5) await talk('ringsAll');
      else if (++falls < 3) { await talk(hit ? 'ringsSome' : 'ringsNone', { n }); if ((await talk('ringsAsk')) === 'go') after(() => ride('whook', beats.rings)); return; }
      else await talk('ringsRule', { n });
      G.playerAnim?.('cheer'); await talk('hook'); await hush(); await ui().fade(1, 0.4); act.clear(); G.playerAnim?.('idle'); flag('whook', true); outward(P().exchange); await wait(0.2); await ui().fade(0, 0.5); toast('hook', {}, 'hook');
    },
    async wjuno() {
      if (!flag('metJunoRoof')) { await talk('wjuno'); flag('metJunoRoof', true); } else await talk('wjunoAgain');
      if ((await talk('wjunoAsk')) === 'later') { arm('wjuno'); return; }
      const r = await battle('wjuno', act.where('juno')); places.stands(); await talk(r === 'win' ? 'wjunoWin' : 'wjunoLoss'); await heal(); await talk('wjunoAfter'); await hush();
      await ui().fade(1, 0.5); act.clear(); const gift = giveItem(...(FINDS.juno || ['strongsalve', 2])); flag('wjuno', true); G.world?.setGate?.('skylight', true); G.world?.setGate?.('chain', true); outward(places.chimneys()); await wait(0.4); await ui().fade(0, 0.7);
      await gift; sfx('skylight', { vol: 0.6 }); toast('skylight', {}, 'gate');
    },
    async whall() { music('woffice'); sfx('skylight'); await talk('hall'); flag('whall', true); outward(P().blankRoom); },
    async wblank() { music(null); wind('blankroom'); await talk('blank'); flag('wblank', true); outward(register()); },
    async woffice() {
      if (!flag('wregister')) { const r = register(); G.player?.face?.(r); await talk('register'); flag('wregister', true); }
      const door = by(P().blankRoom, 0, -3.4), post = at(by(P().blankRoom, 0.4, -1.2), register()); sfx('door_open'); act.enter('blott', door, [post], { v: 3.4, clip: 'run' }); await hush(); await wait(0.9);
      await talk('blott2'); const r = await battle('wblott', post); act.mark('blott', post);
      await talk(r === 'win' ? 'blottWin' : 'blottLoss'); await heal(); await talk('blottAfter'); await hush();
      await ui().fade(1, 0.6); act.clear(); flag('woffice', true); G.world?.setGate?.('reedgate', true); const o = v3(P().officeWindow); G.movePlayer?.(by(o, -0.2, -1.4), o.ry + Math.PI); air(); toast('rubbing', {}, 'ledger'); await wait(0.4); await beats.wqueue(true);
    },
    async wqueue(dark) {
      two(act.where('juno'), dark ? 0 : 0.8); if (dark) await ui().fade(0, 0.8); await talk('queue'); await hush(); await wait(0.6); await ui().fade(1, 0.5); act.clear(); flag('wqueue', true); outward(P().reedgate); await wait(0.3); await ui().fade(0, 0.6); toast('reedgate', {}, 'gate');
    },
    async wfen() { await talk('silas1'); await hush(); flag('wfen', true); outward(P().wheel1); },
    async wsable() { await talk('drain1'); await hush(); await ui().fade(1, 0.4); act.clear(); flag('wsable', true); G.world?.setGate?.('drain', true); outward(P().drainDoor); await wait(0.3); await ui().fade(0, 0.6); toast('drain', {}, 'gate'); },
    async wmarnie() {
      const m = act.where('marnie'); if (!flag('metMarnie')) { await talk('marnie1'); flag('metMarnie', true); } else await talk('marnieAgain');
      const won = ({ result }) => { if (result === 'win') { flag('wnet', true); G.bus.emit('story:refresh'); } }; G.bus.on?.('battle:back', won); const r = await battle('wmarnie', m); G.bus.off?.('battle:back', won); if (r === 'win') flag('wnet', true); if (r !== 'win') { await talk('marnieLoss'); await heal(); arm('wmarnie'); return; }
      await talk('marnieWin'); await heal(); await hush(); flag('wmarnie', true); music(null); wind('drain'); outward(prisoner());
    },
    async wcal() {
      music(null); act.mark('juno', hall(-6.4, 0)); act.mark('sable', hall(-4.6, 3)); await talk('cal'); await hush(); await ui().fade(1, 0.8);
      const c = prisoner(), d = hall(-5, 0), a = Math.atan2(d.x - c.x, d.z - c.z); places.up('caldis'); act.look(['juno', 'caldis', 'sable'], null); act.mark('caldis', { x: c.x + Math.sin(a) * 0.7, y: c.y, z: c.z + Math.cos(a) * 0.7, ry: a }); act.mark('juno', { x: c.x + Math.sin(a + 0.9) * 1.5, y: c.y, z: c.z + Math.cos(a + 0.9) * 1.5, ry: a }); act.mark('sable', hall(-1, -4.4));
      G.movePlayer?.(hall(-0.6, 0.6), a + Math.PI); music('wdrain'); act.group(['juno', 'caldis'], G.player?.pos, { secs: 0, low: 0.7 }); await wait(0.3); await ui().fade(0, 0.8); await talk('cal2'); const back = await talk('silasBack'); await hush();
      await ui().fade(1, 0.6); act.clear(); flag('wcal', true); G.world?.setGate?.('causeway', true); if (back === 'back') landed(); air(); await heal(); await wait(0.4); await ui().fade(0, 0.8); toast('causeway', {}, 'gate');
    },
    async wkeeper() {
      await evening(20.2); const o = act.where('ottoline'); two(o);
      if (!flag('metOttoline')) { await talk('ottoline1'); flag('metOttoline', true); } else await talk('ottolineAgain');
      if ((await talk('ottolineAsk')) !== 'fight') { arm('wkeeper'); return; }
      const r = await battle('wottoline', o); if (r !== 'win') { await talk('ottolineLoss'); await heal(); arm('wkeeper'); return; }
      await talk('ottolineWin'); await heal(); await hush(); flag('wkeeper', true); refresh();
    },
    /** She comes up the stair, she says good evening, and then she waits until you sit down. */
    async warrive() {
      if ((await talk('readyAsk')) !== 'go') return; await G.healParty?.(); music(null); if ((G.state.time ?? 0) < 19 && (G.state.time ?? 0) > 4) { await hush(); await ui().fade(1, 0.4); setTime(21); await ui().fade(0, 0.6); }
      await talk('arrive'); await hush(); places.toTable(); act.group(['registrar'], deck(-3, 1.6), { low: 1, secs: 1.6 }); await wait(4.6); act.clear(); flag('warrive', true); outward(table()); refresh();
    },
    async tea() {
      const q = table(), r = spot.registrar(), a = { ...q, x: q.x * 2.3 - r.x * 1.3 - 0.35, z: q.z * 2.3 - r.z * 1.3 }; await hush(); await ui().fade(1, 0.4); G.movePlayer?.(a, Math.atan2(r.x - a.x, r.z - a.z)); two(r, 0); tea?.show('tea', q); await ui().fade(0, 0.6); await talk('tea'); await talk('burst'); await hush(); flag('wmet', true); await beats.wboss(true);
    },
    async wboss(fresh) {
      if (!fresh) { two(act.where('hollis')); await talk('hollisAgain'); } stag = true;
      const down = () => { if (flag('wboss')) return; act.clear(); stag = true; flag('wboss', true); act.pose('candelhart', 'sleep'); G.bus.emit('story:refresh'); act.view(rise(spot.stag(), 1.6), deck(-4, 2.6, 1.9), 0, 'hollis', 'candelhart'); };      // while it is still dark after the battle, so that nobody is seen to jump
      for (;;) {
        const won = ({ result }) => { if (result === 'win') down(); }; G.bus.on?.('battle:back', won); const r = await battle('whollis'); G.bus.off?.('battle:back', won);
        if (r === 'win') break; two(act.where('hollis'), 0); await talk('hollisLoss'); await heal(); if ((await talk('hollisLossAsk')) !== 'fight') return;
      }
      down(); await talk('hollisWin'); await beats.wtell();
    },
    async wtell() {
      { const h = G.state.time ?? 21; if (h > 4 && h < 19) setTime(21); }      // always at night: that is when stars are out
      homed.clear(); await talk('dark'); await talk('tale1'); await talk('thread1'); await talk('tale2'); await talk('thread2'); await talk('tale3'); await talk('caught'); dim = true; act.pose('juno', null); act.look(['juno', 'caldis', 'ottoline', 'blott', 'hollis', 'registrar'], null);
      await talk('shadows'); await talk('asleep'); await talk('quiet'); await talk('awake'); await hush(); await wait(1.4); await ui().fade(1, 2.2); act.clear(); telling = false; music(null); await wait(0.8); await talk('pageBack'); await hush(); G.bus.emit('story:restore', { id: 'tapersea' }); await ui().menu?.restore?.('tapersea'); toast('ledger', {}, 'ledger');
      flag('wtell', true); await beats.wdawn();
    },
    /** The morning after. Then the stairs are yours, and the whole sleeping city between here and the inn. */
    async wdawn() {
      await heal(); await ui().fade(1, 0.6); act.clear(); telling = false; setTime(6.6); setWeather('clear', true); lampwise(); came = false; shots3 = null; tea?.boat(null); tea?.fleet(null); G.playerAnim?.('idle'); tea?.show('tea', table()); tea?.envelope(false); music('wtell'); wind('tapersea'); G.movePlayer?.(deck(-0.2, 1), Math.atan2(-axis().ux, -axis().uz)); G.bus.emit('story:refresh'); places.morning(); await ui().fade(0, 1.8);
      await talk('dawn'); await hush(); flag('wnote', true); flag('wdawn', true); outward(stairHead()); air();
    },
    async wend() {
      await hush(); await ui().fade(1, 0.9); act.clear(); flag('wshore', true); setTime(11.6); setWeather('clear', true); music('wtell'); tea?.show('office', bell()); G.movePlayer?.(inn(5.6, 9.2), Math.PI); G.bus.emit('story:refresh'); act.mark('blott', at({ ...bell(), z: bell().z - 0.7 }, { ...bell(), z: bell().z + 3 })); await wait(0.3); places.noon(0); await ui().fade(0, 1.2);
      await talk('square'); await hush(); await ui().fade(1, 1.2); await ui().card(CARDS.wend); music(null); wind(null); await talk('first'); await hush(); await wait(1.2);
      act.clear(); setTime(12.4); flag('wend', true); air(); outward(P().square); await ui().fade(0, 1.4);
    },
  };
  /** Off Silas's boat, by the Reedgate. */
  const landed = () => { const p = v3(P().punt); G.movePlayer?.(p, 0); outward(P().reedgate); };

  /* ---------------------------------------------------------------- the rings on the wires */
  async function ride(id, then) { const r = (await G.race?.run?.(id)) || (id === 'whook' ? { hit: 5, of: 5, secs: 20 } : { hit: 11, of: 11, secs: par() - 1 }); await scene(() => then(r)); }
  async function raced({ hit, of, secs, quit }) {
    two(act.where('jory'), 0); const s = Math.round(secs * 10) / 10, best = G.here?.race?.jory;
    if (quit) await talk('raceQuit'); else if (hit < of) await talk('raceMissed', { n: COUNT[of - hit]?.toLowerCase() || of - hit });
    else if (secs < par() && !flag('wraceWon')) { flag('wraceWon', true); await talk('raceFirst', { secs: s }); await hush(); await giveItem(...(FINDS.race || ['gullfeather', 1])); }
    else if (secs < par()) await talk(best && secs <= best ? 'raceBest' : 'raceGood', { secs: s }); else await talk('raceSlow', { secs: s });
    if (!flag('wraceWon') && (await talk('raceAsk')) === 'go') after(() => ride('jory', raced));
  }

  /* ---------------------------------------------------------------- people */
  const stall = async (who, title, stock) => { await hush(); return (await ui().menu?.shop?.(ITEMS.STALLS?.[who] || stock, { who, title })) !== 0; };      // false: they only looked
  const again = async (id, key) => { if (!flag('wend') || (await talk(key + 'Rematch')) !== 'fight') return; const r = await battle(id, act.where(FOES[id])); await talk(key + (r === 'win' ? 'RematchWin' : 'RematchLoss')); if (r !== 'win') await heal(); };
  const FOES = { wjuno2: 'juno', wblott2: 'blott', wmarnie2: 'marnie', wottoline2: 'ottoline' }, people = {
    async finch() { await far.finch(); },
    async dorrit() {
      if (!flag('wdorrit')) return beats.wdorrit();
      if (asleep()) return void (await chat('dorrit'));
      if (await t.trade(FINDS.shards || [[4, 'noonchime', 4], [8, 'noonchime', 4], [12, 'lastwick', 1]], 'panes')) return;
      await chat('dorrit'); const pick = await talk('wheal');
      if (pick === 'heal') { await hush(); await heal(); toast('heal', {}, 'salve'); await talk('whealed'); }
      else if (pick === 'buy') { if (await stall('dorrit', 'Behind Dorrit’s bar', ['strongsalve', 'cisternmud', 'wakebell'])) await talk('dorritDone'); }
    },
    async blott() {
      if (flag('wdorrit') && !flag('wcity')) return beats.wcity();
      if (!flag('wcity')) return void (await say(LOOKS.officeWindow[0].says));
      if (!flag('wmet')) { places.counter(); t.hold('blott'); }
      if (flag('wnine') && !flag('wnineDone') && !(flag('wkeeper') && !flag('wend'))) { await talk('nine'); await hush(); flag('wnineDone', true); return void (await giveItem('aspectpin', 1)); }
      await chat('blott'); await again('wblott2', 'blott');
    },
    async jory() {
      if (flag('wcity') && !flag('whook')) return beats.whook();
      await chat('jory'); if (!flag('wjuno') || asleep()) return;
      if (!flag('jumpTold')) { await talk('raceTell'); flag('jumpTold', true); }
      if ((await talk('raceAsk')) === 'go') after(() => ride('jory', raced));
    },
    async juno() {
      if (flag('whook') && !flag('wjuno')) return beats.wjuno();
      if (flag('woffice') && !flag('wqueue')) return beats.wqueue();
      if (burned()) return beats.wboss(); if (!flag('wjuno')) return void (await talk('wjunoAgain'));
      await chat('juno'); await again('wjuno2', 'wjuno');
    },
    async silas() {
      if (flag('wqueue') && !flag('wfen')) return beats.wfen();
      await chat('silas'); if (asleep()) return;
      if (flag('wcal') && (await talk('silasLift')) === 'drain') { await hush(); await ui().fade(1, 0.5); sfx('splash', { vol: 0.4 }); G.movePlayer?.(P().drainYard, 0); outward(P().drainDoor); await wait(0.5); await ui().fade(0, 0.7); return; }
      if (flag('wfen') && (await talk('silasAsk')) === 'fight') await duel('wsilas', null, 'silasWin', 'silasLoss');
    },
    async sable() { if (flag('wfen') && !flag('wsable')) return beats.wsable(); await chat('sable'); },
    async marnie() { if (flag('wsable') && !flag('wmarnie')) return beats.wmarnie(); await chat('marnie'); await again('wmarnie2', 'marnie'); },
    async caldis() { if (flag('wmarnie') && !flag('wcal')) return beats.wcal(); if (burned()) return beats.wboss(); await chat('caldis'); },
    async ottoline() {
      if (!flag('wkeeper')) return beats.wkeeper(); if (!flag('warrive')) return beats.warrive();
      if (burned()) { await chat('ottoline'); return void (await t.tend()); } await chat('ottoline'); await again('wottoline2', 'ottoline');
    },
    async registrar() { if (burned()) return beats.wboss(); await beats.tea(); },
    async hollis() { if (burned()) return beats.wboss(); if (flag('wtell')) return chat('hollis'); await say(LOOKS.statue[0].says); },
    async clerk() { await chat('clerk'); },
    async biscuit(e) { if (!asleep()) { e.happy?.(); sfx('bark'); } else { const f = npc3('finch', 'landing', 2.6, -2.6), a = (f?.ry || 0) + 0.8; if (f) view(rise(e.pos, tall(0.1, 0.35)), { x: f.x + Math.sin(a) * tall(4.2, 3.4), y: f.y + 1.5, z: f.z + Math.cos(a) * tall(4.2, 3.4) }, 0.8, 'finch'); } await look('biscuit')(); },
    async finn() {
      places.window();
      if (asleep()) return void (await talk('finnAsleep')); if (!flag('wfinn')) { await talk('finn1'); flag('wfinn', true); return; }
      if (flag('wword')) return void (await talk('finnAfter')); if (!flag('wend')) return void (await talk('finnWaits'));
      await talk('finnWord'); await hush(); flag('wword', true); await giveItem(...(FINDS.goodnight || ['hagstone', 1]));
    },
  };

  /* ---------------------------------------------------------------- things */
  const look = (id) => async () => { places.see(id); await say(LOOKS[id].find((l) => has(l.if)).says); };
  async function plaque(e) {
    sfx('stone'); if (!list('stones').length) await talk('firstPlaque'); for (const line of STONES[e.index].text) await say([[null, line]]);
    if (list('stones').includes(e.index)) return;
    list('stones').push(e.index); await hush(); toast('stone', { n: list('stones').length, of: 5 }, 'stone'); G.setFlag?.('plaque' + (e.index + 1));
    if (list('stones').length === 5) { await talk('allPlaques'); await hush(); await giveItem(...(FINDS.stones || ['noonchime', 3])); }
  }

  /* ---------------------------------------------------------------- the list of everything you can walk up to */
  const npc = (id, where, more = {}) => { const e = t.npc(more.like || id, () => act.marks[id] || where(), { act: people[more.like || id], ...more, id }); if (!e.seated) Object.defineProperty(e, 'seated', { get: () => !!(act.poses[id] || rest(id)) }); Object.defineProperty(e, 'anim', { get: () => rest(id) || 'idle' }); return e; };
  const thing = (id, prompt, where, does, more) => add({ id, kind: 'door', prompt, at: where, act: does, ...more }), lit = (f) => () => (f() ? 'story' : null);
  npc('finch', () => npc3('finch', 'landing', 2.6, -2.6), { marker: lit(far.next) });
  add({ id: 'biscuit', kind: 'pet', human: 'biscuit', radius: 2, prompt: 'Pat Biscuit', at: () => { if (!asleep()) return npc3('biscuit', 'landing', 3.4, 0.6); const f = npc3('finch', 'landing', 2.6, -2.6), r = (f.ry || 0) + 1; return { ...f, x: f.x + Math.sin(r) * 0.95, z: f.z + Math.cos(r) * 0.95, ry: r + 2 }; }, act: people.biscuit });
  Object.defineProperty(t.entities.find((e) => e.id === 'biscuit'), 'asleep', { get: asleep });
  { const e = npc('dorrit', () => npc3('dorrit', 'inn', 2, 0), { marker: lit(() => flag('wland') && !flag('wdorrit')) }); Object.defineProperty(e, 'prompt', { enumerable: true, get: () => (asleep() ? 'Look at Dorrit' : 'Talk to Dorrit. She mends omens') }); }
  npc('blott', () => (top() && came && !flag('wshore') ? spot.blott() : flag('wshore') && !flag('wend') ? at({ ...bell(), z: bell().z - 0.7 }, { ...bell(), z: bell().z + 3 }) : flag('wend') ? at({ ...bell(), z: bell().z - 0.7 }, { ...bell(), z: bell().z + 3 }) : npc3('blott', 'officeWindow', 0, 1.9)), { prompt: 'Talk to Percival Blott', radius: 3.6, visible: () => !(flag('rsail') && !flag('rend')) && !(flag('fsail') && !flag('fend')) && (!flag('wmet') || (came && !flag('wdawn')) || flag('wend') || flag('wshore')), marker: lit(() => flag('wdorrit') && !flag('wcity')) });
  Object.defineProperty(t.entities.find((e) => e.id === 'blott'), 'fixed', { get: () => !flag('wmet') });      // in his little bay, which is solid to everybody else
  npc('jory', () => npc3('jory', 'loftTop', 0, 1), { marker: lit(() => flag('wcity') && !flag('whook')) });
  npc('juno', () => (!flag('wland') ? npc3('juno', 'landing', -2.4, 0.6) : far.waits() ? at(by(P().landing, 0.4, -3), npc3('finch', 'landing', 2.6, -2.6)) : flag('wend') || flag('wshore') ? inn(5, 6.4) : top() ? spot.juno() : flag('wcal') ? inn(4.4, 1.2) : flag('wmarnie') ? hall(-6.4, 0) : flag('wsable') ? hall(-6.2, 1.2) : flag('wjuno') ? by(P().officeWindow, 1.4, -1.3) : places.ledge()), { look: 'C', prompt: 'Talk to Juno', visible: () => !!act.marks.juno || (!(flag('wqueue') && !flag('wsable')) && !away() && !(flag('rsail') && !flag('rend'))), marker: lit(() => (flag('whook') && !flag('wjuno')) || (flag('woffice') && !flag('wqueue'))) });
  npc('caldis', () => (!flag('wcal') ? prisoner() : flag('wend') || flag('wshore') ? inn(6.4, 6.2) : top() ? spot.caldis() : inn(5.8, 0.8)), { look: 'B', visible: () => flag('wsable'), marker: lit(() => flag('wmarnie') && !flag('wcal')) });
  npc('sable', () => (flag('wend') || flag('wshore') ? inn(-7.4, 6) : flag('wsable') && !flag('wcal') ? hall(-5.4, 3.2) : at(by(P().drainDoor, 0.6, -0.1), by(P().drainDoor, 0, 3))), { visible: () => flag('wqueue'), marker: lit(() => flag('wfen') && !flag('wsable')) });
  npc('marnie', () => (flag('wend') ? by(P().reedgate, 2, -1.6, 0) : flag('wmarnie') ? seat2() : at(hall(0.6, -0.6), hall(-8, 0))), { visible: () => flag('wsable'), marker: lit(() => flag('wsable') && !flag('wmarnie')) });
  for (const [i, f, s] of [[1, 1.4, -3], [2, 2.4, -1.6], [3, 2.2, 1.8]]) npc('guard' + i, () => at(flag('wnet') ? hall(-0.6 + i * 1.1, -6) : hall(f, s), hall(-8, 0)), { like: 'clerk', human: 'clerk', look: i % 2 ? 'B' : 'A', prompt: null, radius: 0, visible: () => flag('wsable') && !flag('wtell') });
  npc('silas', () => npc3('silas', 'punt', -2.4, 0.6), { marker: lit(() => flag('wqueue') && !flag('wfen')) });
  npc('ottoline', () => (flag('wkeeper') ? spot.ottoline() : at(P().arenaFoe, P().arena)), { visible: () => flag('wcal'), marker: lit(() => !flag('warrive')) });
  npc('registrar', spot.registrar, { prompt: 'Sit down', radius: 2.6, visible: () => (flag('warrive') || !!act.marks.registrar) && !flag('wtell'), marker: lit(() => flag('warrive') && !flag('wmet')) });
  { const e = npc('hollis', () => (flag('wboss') ? spot.after() : flag('wmet') ? spot.foe() : spot.hollis()), { visible: () => flag('wcal'), marker: lit(burned) }); Object.defineProperty(e, 'prompt', { enumerable: true, get: () => (flag('wtell') ? 'Look at Hollis' : flag('wmet') ? 'Talk to Hollis' : 'Look at the tall man') }); }
  add({ id: 'candelhart', kind: 'omen', omen: 'candelhart', radius: 0, prompt: null, at: () => act.marks.candelhart || (flag('wtell') ? spot.ring() : spot.stag()), face: () => deck(0, 0), visible: () => stag || flag('wmet') });
  for (const i of [1, 2]) npc('bearer' + i, () => deck(-1.2 - i, -8), { like: 'clerk', human: 'clerk', look: i % 2 ? 'A' : 'B', prompt: null, radius: 0, visible: () => !!act.marks['bearer' + i] });
  // the streets: a few clerks who have read the same page nine times. The first of them stops on Eelgate Stairs while you are looking at his feet
  const crowd = (i) => { const c = L().CROWD?.[i]; return c ? { x: c[0], y: v3(P().square).y, z: c[1], ry: c[2] || 0 } : by(P().square, (i % 5) * 2.4 - 5, 4 + (i % 3)); };
  for (const [i, k] of [[1, 3], [2, 4], [3, 5], [4, 8], [5, 15]]) npc('clerk' + i, () => (i === 1 && !flag('wland') && !off1 ? by(P().landing, 2.2, 1.1, 0) : crowd(k)), { like: 'clerk', human: 'clerk', look: i % 2 ? 'A' : 'B', prompt: 'Talk to the clerk' });
  npc('finn', places.balcony, { prompt: null, radius: 0, fixed: true, visible: () => flag('wdorrit') && !asleep() });
  thing('finnCall', 'Call up to Mr. Finn', () => hung('finnWindow') || inn(-5.9, 6.7), people.finn, { marker: () => (flag('wend') && flag('wfinn') && !flag('wword') ? 'errand' : null), visible: () => flag('wdorrit') });

  thing('officeDoor', 'Look at the door', () => v3(P().officeDoor), look('officeDoor')); thing('clock', 'Look at the clock', () => v3(P().clock) || by(P().square, 0, 2.2), look('clock'), { radius: 2.6 }); thing('innSign', 'Read the sign', () => v3(P().innSign) || inn(-4.6, 0.4), look('innSign'));
  thing('stall', 'Look at the stall', () => v3(P().stall) || by(P().eelrow, 1.6, 2), async () => { places.see('stall'); if ((await talk('stall')) === 'buy' && (await stall('eelrow', 'Take what you want', ['noonchime', 'strongsalve', 'cisternmud', 'wakebell']))) await talk('stallDone'); }, { visible: () => !asleep() });
  thing('register', 'Read the big book', register, async () => (flag('woffice') ? look('registerAgain')() : beats.woffice()), { visible: () => flag('wblank'), marker: lit(() => !flag('woffice')) });
  for (const [id, s, f, up] of [['frameTide', 6.6, 0, 'wide'], ['frameSong', 6.4, 2.6], ['frameChild', -6.4, 0.4], ['frameTwin', -6.4, 3]]) thing(id, 'Look at the frame', () => hung(id) || by(P().blankRoom, s, f), async () => { places.picture(hung(id), id === 'frameChild' ? 0.95 : 0); await look(id)(); if (id === 'frameTwin') flag('wtwin', true); if (id === 'frameChild') flag('wchild', true); }, { visible: () => flag('wblank') });
  thing('lampMap', 'Look at the map', () => hung('lampMap') || by(P().officeHall, 7.6, 2), look('lamps'), { visible: () => flag('whall') });
  thing('chapel', 'Look round the chapel', () => v3(P().chapel), look('chapel'), { radius: 1.8 }); thing('wallHands', 'Feel the wall', hands, look('wallHands'), { visible: () => flag('wend') });
  thing('cups', 'Look at the cups', () => table(), look('cups'), { radius: 1.5, visible: () => (flag('warrive') && !flag('wmet')) || flag('wdawn') && !flag('wend') });
  thing('silasBoat', 'Call Silas', jetty, async () => { const s = jetty(); G.movePlayer?.({ x: s.x + 1.45, y: s.y, z: s.z + 0.88 }, s.ry); places.outside(); act.look('silas', rise(G.player.pos, 1.3)); view({ x: s.x + tall(0.85, 0.3), y: s.y + tall(0.4, 0.75), z: s.z + tall(0.5, 0.2) }, { x: s.x + tall(3.9, 2.7), y: s.y + 1.9, z: s.z - tall(3.6, 2.4) }, 0.6, 'silas'); t.hold('silas'); const go = await talk('silasBack'); act.mark('silas', null); if (go === 'back') { await hush(); await ui().fade(1, 0.5); sfx('splash', { vol: 0.4 }); landed(); await wait(0.5); await ui().fade(0, 0.7); } }, { visible: () => flag('wcal') && !asleep() });
  thing('raceBell', 'Look at the bell', () => v3(P().raceBell) || by(P().exchange, 2.6, -2.8), async () => { if ((await talk('raceBell')) === 'go') { sfx('bell'); flag('jumpTold', true); after(() => ride('jory', raced)); } }, { visible: () => flag('wjuno') && !asleep() });
  for (let i = 0; i < 5; i++) add({ id: 'plaque' + (i + 1), kind: 'stone', index: i, prompt: 'Read the old paving', at: () => v3(P().stones?.[i]), done: () => list('stones').includes(i), act: plaque });
  /** A chest stands on the quay, not on the bed of the canal underneath it. */
  const found = [], quay = (i) => { if (found[i]) return found[i]; const p = v3(P().chests?.[i]); if (!p || !G.THREE || !G.world?.resolve) return p; const q = new G.THREE.Vector3(p.x, p.y + 3.2, p.z), g = G.world.resolve(q, 0.2, -1).ground; return (found[i] = g > p.y + 0.5 && g < p.y + 3.3 ? { ...p, y: g } : p); };
  t.shards(); t.chests((i) => ({ at: () => quay(i), ...(i === 3 ? { act: async (e) => { await t.openChest(e); flag('wnine', true); } } : {}) }));
  // walk-into triggers for the story's own entrances
  trig('wjuno', () => v3(P().exchange), 4, () => flag('whook') && !flag('wjuno'), () => beats.wjuno());
  trig('whall', () => v3(P().officeHall), 7, () => flag('wjuno') && !flag('whall'), () => beats.whall());
  trig('wblank', () => v3(P().blankRoom), 4, () => flag('whall') && !flag('wblank'), () => beats.wblank());
  trig('wfen', () => v3(P().punt), 4.5, () => flag('wqueue') && !flag('wfen'), () => beats.wfen());
  trig('wsable', () => v3(P().drainYard), 6, () => flag('wfen') && !flag('wsable'), () => beats.wsable());
  trig('wmarnie', () => hall(-3.4, 0), 3.6, () => flag('wsable') && !flag('wmarnie'), () => beats.wmarnie());
  trig('wcal', prisoner, 2.7, () => flag('wmarnie') && !flag('wcal'), () => beats.wcal());
  trig('wkeeper', () => v3(P().arena), 6.5, () => flag('wcal') && !flag('wkeeper'), () => beats.wkeeper());
  trig('wend', () => v3(P().inn), 6.5, () => flag('wdawn') && !flag('wend'), () => beats.wend());

  /** Who has a shadow, and who is asleep. */
  function rests() { for (const n of G.props?.live?.values?.() || []) { if (!n.actor || n.drive || act.poses[n.e.id] || (n.e.kind !== 'npc' && n.e.id !== 'candelhart')) continue; const want = rest(n.e.id), now = n.actor.cur?.name; if (want ? now !== want : /^sleep|^cell|^chair/.test(now || '')) n.actor.play(want || 'idle'); } }
  function tick() { shades(); rests(); }
  G.bus.on?.('story:refresh', shades);

  /* ---------------------------------------------------------------- objectives */
  /** On the Candle's stair or above it: from there on the errand is at the top. */
  const climbing = () => { const p = G.player?.pos, f = v3(P().stairFoot); return !!(p && f) && ((p.y > f.y + 0.6 && Math.hypot(p.x - axis().x, p.z - axis().z) < 27) || Math.hypot(p.x - f.x, p.z - f.z) < 4); }, inOffice = () => { const p = G.player?.pos, b = v3(P().officeHall); return !!(p && b) && Math.abs(p.y - b.y) < 6 && Math.hypot(p.x - b.x, p.z - b.z) < 24; };
  /** On the way to the Drain: the next wheel to turn, or the next place to get to with the water as it is; null once nothing lies between you and it any more. */
  function across() {
    const p = G.player?.pos, F = L().CHANNELS?.find((c) => c.id === 'fleet')?.pts; if (!p || !F || p.x > 46) return null; if (p.z > -9) return v3(P().punt); const up = (G.sluices?.level ?? G.here?.water) === 1; let west = p.z > -30;
    for (let i = 1; i < F.length; i++) { const [x0, z0] = F[i - 1], [x1, z1] = F[i]; if (p.z <= z0 && p.z > z1) west = p.x < x0 + (x1 - x0) * (z0 - p.z) / (z0 - z1); }
    if (west) return v3(up ? P().wheel2 : P().wheel1); return up ? (p.z < -61 ? null : v3(P().wheel2)) : v3(P().wheel3);
  }
  function objective() {
    if (flag('wend')) return (far.next() || flag('hsail')) && far.objective() || goal('wend', null);
    if (flag('wtell')) return goal('wtell', P().inn);
    if (flag('wboss')) return goal('wboss', flame());
    if (flag('wmet')) return goal('wmet', spot.foe());
    if (flag('warrive')) return goal('warrive', table());
    if (flag('wkeeper')) return goal('wkeeper', climbing() ? spot.ottoline() : P().stairFoot);
    if (flag('wcal')) return goal('wcal', climbing() ? (flag('metOttoline') && act.where('ottoline')) || P().arena : P().stairFoot);
    if (flag('wmarnie')) return goal('wmarnie', prisoner());
    if (flag('wsable')) return goal('wsable', across() || P().drainHall);
    if (flag('wfen')) return goal('wfen', across() || P().drainYard);
    if (flag('wqueue')) return goal('woffice', P().punt);
    if (flag('woffice')) return goal('woffice', act.where('juno') || P().reedgate);
    if (flag('wblank')) return goal('wblank', register());
    if (flag('whall') && inOffice()) return goal('whall', P().blankRoom);
    if (flag('wjuno')) { const p = G.player?.pos, k = v3(P().skylight); return goal('wjuno', p && ((p.x < -49 && p.y > 4 && p.y < k.y - 0.3) || (Math.hypot(p.x - k.x, p.z - k.z) < 3.4 && p.y > k.y - 1)) ? P().officeHall : k); }      // at the skylight it points down the ladder
    if (flag('whook')) return goal('whook', P().exchange);
    if (flag('wcity')) return goal('wcity', act.where('jory') || P().loft);
    if (flag('wdorrit')) return goal('wdorrit', P().officeWindow);
    if (flag('wland')) return goal('wland', P().inn);
    return goal('wsail', npc3('finch', 'landing', 2.6, -2.6));
  }
  /** Smaller things to do, for the story page. */
  const errands = () => ERRANDS.filter((e) => has(e.if)).map((e) => ({ ...e, n: e.count ? list(e.count).length : 0 })).filter((e) => !e.count || e.n < e.of)
    .map((e) => ({ id: e.id, text: e.count ? `${e.text} (${e.n} of ${e.of})` : e.text, how: e.how }));

  /** Put the world back the way the flags say it should be (after loading, or after a debug jump). */
  function sync() {
    { const i = SAFE.findLastIndex((k) => flag(k)), f = (G.state.flags ||= {}); for (const k of SAFE.slice(0, i)) f[k] = true; if (i >= SAFE.indexOf('wmarnie')) f.wnet = true; }      // whatever comes before something that has happened has happened too: nobody plays a scene twice
    t.moved(); const W = G.world; for (const [g, f] of [['skylight', 'wjuno'], ['chain', 'wjuno'], ['reedgate', 'woffice'], ['drain', 'wsable'], ['causeway', 'wcal']]) W?.setGate?.(g, flag(f));
    lampwise(); if (G.state.time != null) W?.setTime?.(G.state.time); setWeather(sky()); stag = flag('wmet'); tea?.bucket(flag('wmarnie') && !flag('wend') ? seat2() : null); places.punt(flag('wcal') && !asleep());
    if (flag('warrive') && !flag('wend')) { tea?.show('tea', table()); tea?.envelope(flag('wmet') && !flag('wtell')); } else if (flag('wend')) tea?.show('office', bell()); else tea?.show(null);
    refresh();
  }
  async function start() {
    sync(); if (!flag('wland')) return scene(beats.wland);
    if (flag('wboss') && !flag('wdawn')) return scene(async () => { if (flag('wtell')) return beats.wdawn(); G.movePlayer?.(seat(), 1.57); await ui().fade(0, 0.8); await beats.wtell(); });
    if (flag('wshore') && !flag('wend')) return scene(beats.wend);
    t.settle([['wjuno', 'metJunoRoof'], ['wmarnie', 'metMarnie'], ['wkeeper', 'metOttoline']]);
    await ui().fade(0, 0.8);
  }

  const story = t.story({ start, sync, errands, safe: SAFE }), { dispose } = story;
  return Object.defineProperties(story, { acting: { value: act }, tea: { value: tea }, dispose: { value() { G.bus.off?.('story:refresh', shades); tea?.dispose(); dispose(); } } });
}
