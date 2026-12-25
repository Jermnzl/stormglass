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
  const book = { ...BOOK, region: 'vitrine', beats: BEATS, objective, tick, cues: {}, tokens: { board: () => ({ touch: 'Tap the board button', gamepad: 'Press the left shoulder button' }[G.input?.device] || 'Press B'), partner, par: () => par() } };
  const t = createTeller(G, book), { flag, has, list, ui, P, v3, off, npcAt, sfx, music, say, talk, hush, scene, after, shot, two, toast, setTime, setWeather, refresh, goal, giveItem, heal, battle, duel, chat, add, trig, arm } = t;
  let falls = 0, called = true, mirage = -1, tale = null, tide = null;
  const par = () => Math.round(G.race?.par || 40), storming = () => flag('vstorm') && !flag('vtell');
  /** Your first omen as it is called today; if it is resting on the isle, whoever walks in front. */
  function partner() { const own = LINES[t.starter()], party = G.state.party || [], m = party.find((q) => own.includes(q.id)) || party[0]; return m ? displayName(m) : 'your first one'; }

  /* ---------------------------------------------------------------- sound and light */
  /** A sound this chapter asked for, or the nearest one the game already has. */
  const hear = (id, or, o) => sfx(!G.audio?.ids || G.audio.ids.sfx.includes(id) ? id : or, o);
  const wind = (id) => G.audio?.ambience?.(id);
  /** Back to whatever plays here when nobody is talking. */
  const air = () => { const p = G.player?.pos; music(G.region?.song?.(p && G.world?.zoneAt?.(p.x, p.z)?.id, G.state.time ?? 12, flag) || 'vroute'); wind(G.region?.ambience || 'wind'); };
  const act = (id, clip) => G.props?.get?.(id)?.actor?.play?.(clip);
  const wait = async (secs) => { await ui().wait?.(secs); };
  /** Drive something from 0 to 1 while everybody waits. */
  const over = async (secs, fn) => { for (let k = 0; k < 1 && ui().wait; k += 0.05 / secs) { fn(clamp(k)); await wait(0.05); } fn(1); };
  const evening = (h) => setTime(Math.max(G.state.time ?? 0, h));
  const lampwise = () => { G.world?.setLampColour?.(flag('vtell') ? LAMP_TOLD : flag('vstorm') ? LAMP_LOW : null); G.world?.setBeacon?.(!flag('vharrow') || flag('vtell')); };

  /* ---------------------------------------------------------------- places this chapter works out for itself */
  const rise = (p, y) => (p ? { ...v3(p), y: v3(p).y + y } : null);
  /** A point `k` of the way from one place to another. */
  const between = (a, b, k, y = 0) => { a = v3(a); b = v3(b); return a && b && { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k + y, z: a.z + (b.z - a.z) * k }; };
  /** A thing you are bending over: seen past you, from whichever side is free. up: how high the middle of it is. */
  function peek(p, up, secs = 0.7) {
    const q = v3(p), me = G.player?.pos, W = G.world, T = G.THREE; if (!q || !me) return null; const a0 = Math.atan2(me.x - q.x, me.z - q.z), at = (d) => ({ x: q.x + Math.sin(a0 + d) * 2.3, y: q.y + up + 1.1, z: q.z + Math.cos(a0 + d) * 2.3 }), look = { x: q.x, y: q.y + up - 0.3, z: q.z }, V = (o, y = 0) => new T.Vector3(o.x, o.y + y, o.z);
    const free = (l) => { const f = V(l, -0.3); W.resolve(f, 0.25, -9); return Math.hypot(f.x - l.x, f.z - l.z) < 0.02 && W.raycastCamera(V(l), V(look)) > 1.8; }; return shot(look, at((T && W.resolve && W.raycastCamera && [0.9, -0.9, 1.3, -1.3, 0.6, -0.6, 1.8, -1.8].find((d) => free(at(d)))) ?? 0.9), secs, true);
  }
  const door = () => v3(P().glassDoor) || v3(P().arena), flame = () => v3(P().lamp) || rise(door(), 17);
  const pool = () => v3(P().mirage) || off(P().topmast, 14, 20), desk = () => v3(P().book) || off(P().kilnHall, 3, -3);
  const seat = () => off(door(), 1.1, -3.4);                                                                        // where you sit to tell it: in front of the lamp, a little to one side
  const ashore = () => off(P().landing || P().spawn, -1.5, 1.7);                                                    // Juno, off the boat before anybody else
  const watcher = () => { const s = npcAt('sable', 'kilnHall'); return s && flag('vsable') ? { ...s, x: s.x - 4.3, z: s.z + 0.7 } : s; };                // Sable, once you are done with each other: in the middle of the hall, out of the way of the last mirror
  const study = () => (flag('vkeeper') && !flag('vroom') && P().room ? off(P().room, 0.4, 1.2) : { ...off(door(), -0.4, -1.5), ry: door().ry + Math.PI });       // Posy among her notes, or beside her lamp, looking out over the sand
  const lair = () => off(P().kilnYard, 0, -6.5), prowl = () => off(P().kilnYard, 1.9, -4);                          // the lion across your way out of the Kiln, and Rhona beside it
  const ledge = () => npcAt('junoTop', 'arena', -2, 2);                                                             // Juno, up by the lamp
  const challenger = () => { const a = off(P().arena, 0, flag('vharrow') ? 3 : -2.4); return a && { ...a, ry: 1.57 }; };      // at the head of the stair; later, closer to the light
  const boat = () => { const b = v3(P().brack), n = npcAt('brack', 'landing', 16, 16); return b ? { ...n, x: b.x, y: b.y, z: b.z, ry: b.ry || n.ry } : n; };
  const strand = (side, fwd) => { const b = boat(); return { ...off(b, side, fwd) }; };                             // on the dry sand round Brack's boat
  const dogLost = () => flag('vjuno') && !flag('vdogDone'), prowling = () => (flag('vkiln') && !flag('vlioness') && !flag('vkeeper')) || (flag('vlion') && !flag('vshore'));

  /* ---------------------------------------------------------------- stage directions in the script */
  Object.assign(book.cues, {
    async doors() { await hush(); const g = v3(P().slipGate); if (g) shot(rise(off(g, 0, 4), 2.4), rise(off(g, -2.2, -7), 0.4), 1); G.world?.setGate?.('slipway', true); sfx('gate'); await wait(1); },
    /** She has stopped looking at the others: she looks at what is in her hands, and then at you. */
    collar() { for (let i = 0; i < 2; i++) G.bus.emit('story:line', { who: 'rhona' }); two(challenger(), 0.9); },
    async unlock() { await hush(); G.world?.setGate?.('kiln', true); sfx('gate'); await wait(1); },
    lion() { const l = lair(); if (G.mirrors) G.mirrors.dim = true; hear('lion', 'halcyr', { vol: 0.5 }); if (l) shot(rise(l, 2), between(l, G.player?.pos || P().kilnYard, 1.5), 0.9); },      // over your shoulder and far enough off for all of him
    async gone() { await hush(); await ui().fade(1, 0.35); flag('vlioness', true); shot(rise(lair(), 0.1), between(lair(), G.player?.pos || P().kilnYard, 0.78), 0); await wait(0.5); await ui().fade(0, 0.9); },
    async gift() { await hush(); await giveItem('burninglens', 1); },
    wall() { const w = v3(P().notes), r = P().room; if (w && r) shot({ ...off(r, 1.7, 3.25), y: w.y - 0.1 }, { ...off(r, -1.6, 0.3), y: w.y - 0.3 }, 1.1, true); },       // two of the four, the last one with nothing on it, past the two of you
    book() { const b = v3(P().firstBook), r = v3(P().room); if (b && r) shot(rise(b, 0.2), between(b, r, 0.5, -0.1), 1); },
    lamp() { const f = flame(); if (f) shot(f, rise(off(P().arena, -4.5, 4), -0.2), 1.3); },      // from the side where nobody lies about
    async enter() { await hush(); music(null); hear('lion', 'halcyr', { vol: 0.6 }); flag('vlion', true); G.bus.emit('story:refresh'); await wait(0.3); },
    async lampout() { await hush(); music(null); book.cues.lamp(); await wait(1.2); hear('lampout', 'erase'); G.world?.setBeacon?.(false); await wait(1.5); },
    bells() { hear('caravan', 'bells', { vol: 0.25 }); }, knock() { sfx('knock'); },
    async sit() {
      const s = seat(), f = flame(); await hush(); await ui().fade(1, 0.9); if (s && f) G.movePlayer?.(s, Math.atan2(f.x - s.x, f.z - s.z)); G.playerAnim?.('sit');
      const d = door(); if (d) shot({ ...off(d, -1.2, -3.75), y: d.y + 1.95 }, { ...off(d, -6.5, -12.25), y: d.y + 1.05 }, 0, true);       // first you, very small, with Posy and her old tortoise behind you
      const V = (p) => (G.THREE && p ? new G.THREE.Vector3(p.x, p.y, p.z) : p); tale = G.vfx?.telltale?.(V(f), { from: V(rise(s, 0.95)), hold: true }) || null; await ui().fade(0, 1.6);
    },
    /** Then the glass itself, from right behind you, where the words will go. */
    verse1() { const s = seat(), f = flame(); if (s && f) shot({ ...f, y: s.y + (f.y - s.y) * 0.62 }, { x: s.x - (f.x - s.x) * 0.8, y: s.y - 0.7, z: s.z - (f.z - s.z) * 0.8 }, 0); tale?.verse?.('It comes in small, and it carries you home.'); hear('thread', 'shard', { vol: 0.5 }); },
    verse2() { tale?.verse?.('It lay down across the harbour mouth, and held its breath.'); hear('thread', 'shard', { vol: 0.6, pitch: 1.12 }); },
    song() { music('vtell'); },
    async catch() {
      await hush(); tale?.verse?.('The Lull.'); await wait(0.9); hear('lampcatch', 'beacon'); G.world?.setLampColour?.(LAMP_TOLD); G.world?.setBeacon?.(true); setWeather('clear'); wind('wind'); music('vtell');
      if (tale) { const all = tale; tale = null; all.go?.(); await all; } else await wait(2.5);
    },
    desert() { const f = flame(), d = door(); if (f) shot({ x: f.x - 90, y: d.y - 9, z: f.z + 4 }, rise(off(P().arena, -3.5, -4.4), 1.9), 2.6); },       // from the head of the stair: nobody between you and the wave
    async tide() { await hush(); await wait(1.4); sfx('wave', { vol: 0.6 }); wind('shore'); tide = over(3.4, (k) => G.world?.setTide?.(k)); await wait(0.5); },
    shore() { music('vtell'); const b = boat(); shot(rise(b, 0.5), rise(off(b, 7, 3.4), 1.6), 2.6); },
    async ebb() { await tide; sfx('wave', { vol: 0.35 }); tide = over(4, (k) => G.world?.setTide?.(1 - k)); },
  });

  /* ---------------------------------------------------------------- the eleven beats (the first, vsail, is played on the isle: harbour() below) */
  const beats = {
    async vland() {
      await ui().fade(1, 0); setTime(9); setWeather('clear'); music(null);
      await ui().card(CARDS.vland); wind('shore'); music('vtown');
      await two(npcAt('finch', 'landing', 1.2, -2), 0, ashore()); await ui().fade(0, 1.4);
      await talk('landing'); await hush();
      await ui().fade(1, 0.5); flag('vland', true); await G.cutscene?.(null); await wait(0.5); await ui().fade(0, 0.7);
    },
    async vtown() { await talk('noor1'); await hush(); flag('vtown', true); },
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
      await talk(r === 'win' ? 'vjunoWin' : 'vjunoLoss'); await heal(); await talk('vjunoAfter'); await hush();
      await giveItem('strongsalve', 2); flag('vjuno', true); toast('gate', {}, 'gate');
    },
    async vposy() {
      two(npcAt('posy', 'cutMouth')); await talk('posy1'); await hush();
      await ui().fade(1, 0.4); flag('vposy', true); await wait(0.4); await ui().fade(0, 0.7);
    },
    async vyard() {
      const d = v3(P().kilnDoor), y = v3(P().kilnYard); if (d && y) shot(rise(d, 2), between(d, y, 1.5, 1.2), 1.2);
      await talk('yard'); flag('vyard', true);
    },
    async vdoor() {
      const d = v3(P().kilnDoor), y = v3(P().kilnYard); if (d && y) shot(rise(d, 1.4), between(d, y, 0.6, 0.2), 0.9);
      await talk('door'); flag('vdoor', true); toast('kiln', {}, 'gate');
    },
    async vsable() {
      const s = npcAt('sable', 'kilnHall'); two(s); music('vkiln');
      if (!flag('metSableAgain')) { await talk('hall'); flag('metSableAgain', true); } else await talk('vsableAgain');
      const r = await battle('vsable', s);
      if (r !== 'win') { await talk('vsableLoss'); await heal(); arm('vsable'); return; }
      await talk('vsableWin'); await heal(); await hush(); await ui().fade(1, 0.35); flag('vsable', true); await wait(0.35); await ui().fade(0, 0.7);
    },
    async vcage() { sfx('gate'); G.world?.setGate?.('book', true); flag('vcage', true); toast('book', {}, 'gate'); },
    async vbook() {
      if (!flag('vcage')) return look('cage')();
      peek(desk(), 0.95); if (flag('vkiln')) return void (await talk('bookAgain'));
      if (!flag('vbook')) { await talk('book'); flag('vbook', true); }
      if (!flag('vkitelet')) { await talk('kitelet'); await hush(); G.audio?.cry?.('kitelet'); flag('vkitelet', true); await G.giveOmen?.('kitelet', 18); }
      two(watcher(), 0.9); await talk('warning'); await heal(); flag('vkiln', true); G.world?.setGate?.('stair', true); toast('stair', {}, 'gate');
    },
    async vlioness() { evening(17.8); music(null); await talk('lioness'); air(); },
    async vkeeper() {
      evening(18.2); const p = v3(P().arenaFoe) || v3(P().arena); two(p);
      if (!flag('metPosyAgain')) { await talk('posy2'); flag('metPosyAgain', true); } else await talk('posyAgain');
      if ((await talk('posyAsk')) !== 'fight') { arm('vkeeper'); return; }
      const r = await battle('vposy', p);
      if (r !== 'win') { await talk('posyLoss'); await heal(); arm('vkeeper'); return; }
      await talk('posyWin'); await heal(); await hush(); await ui().fade(1, 0.6); flag('vkeeper', true); await beats.vroom(true);
    },
    async vroom(dark) {
      const r = v3(P().room); await hush(); if (dark !== true) await ui().fade(1, 0.6); music('forgot'); if (r) G.movePlayer?.(r, r.ry); G.bus.emit('story:refresh');
      two(study(), 0); await ui().fade(0, 0.9); await talk('room'); await talk('firstBook'); flag('vroom', true); music(null); await talk('dust1'); await hush();
      const a = v3(P().arena); await ui().fade(1, 0.5); setTime(19.6); setWeather('squall', true); wind('squall'); book.cues.bells(); G.world?.setLampColour?.(LAMP_LOW);
      if (a) { G.movePlayer?.(off(door(), 1.4, -3), -1.57); shot({ x: a.x - 70, y: a.y + 3, z: a.z + 6 }, rise(door(), 1.2), 0); }
      flag('vstorm', true); await ui().fade(0, 0.9); await talk('dust2');
    },
    async vharrow() {
      const post = challenger();
      if (!flag('metRhona')) {
        if ((await talk('readyAsk')) !== 'go') return;
        if (G.state.weather !== 'squall' || !((G.state.time ?? 20) > 18.5 || (G.state.time ?? 20) < 4)) { await hush(); await ui().fade(1, 0.5); setTime(20); setWeather('squall', true); await ui().fade(0, 0.7); }       // however long you were away: it is still that night
        await heal(); await talk('paper'); await talk('rhona1'); flag('metRhona', true);
      } else { two(post); await talk('rhonaAgain'); }
      /** The lion lies down in the middle of the floor and she stands beside him. Done while it is still dark after the battle, so that nobody is seen to jump. */
      const down = () => { if (flag('vharrow')) return; flag('vharrow', true); G.bus.emit('story:refresh'); act('glarion', 'sleep'); const a = P().arena; shot({ ...off(a, 0.6, -0.9), y: a.y + 0.9 }, { ...off(a, 2.5, 8.1), y: a.y + 2 }, 0, true); };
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
      await talk('caught'); await hush(); G.playerAnim?.('idle'); await talk('after'); await hush();
      await ui().fade(1, 1); setTime(0.2); book.cues.bells(); two(study(), 0); await wait(0.8); await ui().fade(0, 1.2); await talk('caravan'); await hush();
      G.bus.emit('story:restore'); await ui().menu?.restore?.(); await talk('pageBack'); await hush(); toast('ledger', {}, 'ledger');
      flag('vtell', true); await beats.vdawn();
    },
    /** The morning after. Then the board is yours again, and so is the whole desert between here and Old Brack. */
    async vdawn() {
      await heal(); await ui().fade(1, 0.9); setTime(6.4); setWeather('clear'); lampwise(); music('vtell'); G.movePlayer?.(off(door(), 0.4, -3.6), 1.57); G.bus.emit('story:refresh');
      shot(flame(), rise(off(P().arena, -3, -2), 0.6), 0); await ui().fade(0, 1.6); await talk('dawn'); flag('name1', true); flag('vdawn', true); await hush(); wind('wind');
    },
    async vend() {
      const b = boat(), me = strand(-0.6, 2.6); await hush(); await ui().fade(1, 0.9); flag('vshore', true); setTime(7.3); music(null); G.movePlayer?.(me, Math.atan2(b.x - me.x, b.z - me.z)); G.bus.emit('story:refresh');
      two(b, 0); await ui().fade(0, 1.2); await talk('sea'); await hush(); await tide;
      await ui().fade(1, 1.2); await ui().card(CARDS.vend); music(null); wind(null); await talk('office'); await hush();
      setTime(8); flag('vend', true); air(); await ui().fade(0, 1.4);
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
  const stall = async (who, title, stock) => { await hush(); await ui().menu?.shop?.(ITEMS.STALLS?.[who] || stock, { who, title }); };
  const people = {
    async finch() {
      if (flag('vdogFound') && !flag('vdogDone')) { hear('bark', 'ui_tick'); await talk('dogBack'); flag('vdogDone', true); await hush(); return void (await giveItem('leadsinker', 1)); }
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
      else if (pick === 'buy') { await stall('noor', 'Noor’s shelf', ['strongsalve', 'wakebell']); await talk('noorDone'); }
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
      if (pick === 'buy') { await stall('crispin', 'Rare, or old, or both', ['brasschime', 'strongsalve', 'wakebell', 'honeycomb']); await talk('cartDone'); }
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
  const npc = (id, at, more) => t.npc(id, at, { act: people[id], ...more }), thing = (id, prompt, at, act, more) => add({ id, kind: 'door', prompt, at, act, ...more });
  npc('finch', () => npcAt('finch', 'landing', 1.2, -2), { marker: () => (flag('vdogFound') && !flag('vdogDone') ? 'errand' : null) });
  npc('noor', () => npcAt('noor', 'cistern', 0, 1.4), { marker: () => (flag('vland') && !flag('vtown') ? 'story' : null) });
  npc('tully', () => npcAt('tully', 'boatyard', 1, 1), { marker: () => (flag('vtown') && !flag('vboard') ? 'story' : null) });
  npc('brack', boat, { anim: 'sit', seated: true, radius: 2.8, marker: () => (flag('vdawn') && !flag('vend') ? 'story' : null) });
  npc('crispin', () => npcAt('crispin', 'cistern', 8, 4));
  npc('juno', () => (!flag('vland') ? ashore() : flag('vend') ? npcAt('juno', 'slipGate') : flag('vshore') ? strand(1.6, 2.2) : flag('vstorm') ? ledge() : npcAt('juno', 'slipGate')), { look: 'B', marker: () => (flag('vboard') && !flag('vjuno') ? 'story' : null) });
  npc('posy', () => (!flag('vposy') ? npcAt('posy', 'cutMouth') : flag('vshore') && !flag('vend') ? strand(-1.9, 2) : flag('vkeeper') ? study() : v3(P().arenaFoe) || off(P().arena, 0, 6)), { visible: () => flag('vjuno'), marker: () => (!flag('vposy') || (flag('vkiln') && !flag('vharrow')) ? 'story' : null) });
  npc('sable', watcher, { visible: () => flag('vposy'), marker: () => (flag('vdoor') && !flag('vsable') ? 'story' : null) });
  npc('rhona', () => (flag('vlion') ? challenger() : prowl()), { visible: prowling, marker: () => (flag('vlion') && !flag('vharrow') ? 'story' : null) });
  add({ id: 'glarion', kind: 'omen', omen: 'glarion', radius: 0, prompt: null, at: () => (flag('vlion') ? off(P().arena, 1.4, flag('vharrow') ? -1.5 : -6.5) : lair()), face: () => G.player?.pos || P().arena, visible: prowling });
  add({ id: 'aeonstead', kind: 'omen', omen: 'aeonstead', radius: 0, prompt: null, at: () => off(door(), -3.4, -1.2), face: () => P().arena, visible: () => flag('vstorm') });
  const dog = add({ id: 'biscuit', kind: 'pet', human: 'biscuit', radius: 2, prompt: 'Pat Biscuit', at: () => (dogLost() ? off(pool(), 0, 0.6) : npcAt('biscuit', 'landing', -1.4, 0.6)), follow: () => flag('vdogFound') && !flag('vdogDone'), marker: () => (dogLost() && flag('vdog') && !flag('vdogFound') ? 'errand' : null), act: people.biscuit });
  Object.defineProperty(dog, 'prompt', { enumerable: true, get: () => (dog.follow() ? null : 'Pat Biscuit') });       // at your heels he is in the way of everything else you want to press

  thing('kilnDoor', 'Look at the door', () => v3(P().kilnDoor), look('kilnDoor'), { visible: () => !flag('vdoor') });
  thing('crates', 'Look at the crates', () => off(P().kilnHall, -3.4, 2), look('crates'), { visible: () => flag('vdoor') });
  thing('orderBook', 'Look at the order book', desk, beats.vbook, { visible: () => flag('vsable'), marker: () => (flag('vcage') && !flag('vkiln') ? 'story' : null) });
  thing('stairGate', 'Read the note', () => v3(P().stairFoot), look('stairGate'));
  thing('notes', 'Read Posy’s notes', () => v3(P().notes), look('notes'), { visible: () => flag('vroom') });
  thing('firstBook', 'Read the first Keeper’s book', () => v3(P().firstBook), look('firstBook'), { visible: () => flag('vroom') });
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
  }

  /* ---------------------------------------------------------------- objectives */
  function objective() {
    if (flag('vend')) return goal('vend', null);
    if (flag('vtell')) return goal('vtell', boat());
    if (flag('vharrow')) return goal('vharrow', door());
    if (flag('vstorm')) return goal('vstorm', flag('vlion') ? challenger() : study());
    if (flag('vkeeper')) return goal('vkeeper', study());
    if (flag('vkiln')) return goal('vkiln', (G.player?.pos?.y ?? 0) > (v3(P().arena)?.y ?? 20) - 3 ? P().arenaFoe || P().arena : P().stairFoot);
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
    W?.setGate?.('slipway', flag('vjuno')); W?.setGate?.('kiln', flag('vdoor')); W?.setGate?.('book', flag('vcage')); W?.setGate?.('stair', flag('vkiln')); lampwise(); W?.setTide?.(0);
    if (G.state.time != null) W?.setTime?.(G.state.time);
    if (G.state.weather) W?.setWeather?.(G.state.weather);
    mirage = -1; tick(); refresh();
  }
  async function start() {
    sync();
    if (!flag('vland')) return scene(beats.vland);
    if (flag('vharrow') && !flag('vdawn')) return scene(async () => { if (flag('vtell')) return beats.vdawn(); G.movePlayer?.(P().arena, 1.57); await ui().fade(0, 0.8); await beats.vtell(); });
    t.settle([['vjuno', 'metJunoAgain'], ['vsable', 'metSableAgain'], ['vkeeper', 'metPosyAgain']]);
    await ui().fade(0, 0.8);
  }

  const story = t.story({ start, sync, errands, safe: SAFE }), { onEnter, dispose } = story;
  return Object.defineProperties(story, {
    onEnter: { value(zone) { if (zone !== 'glass') called = true; onEnter(zone); } },
    dispose: { value() { G.bus.off?.('mirror:open', lit); dispose(); } },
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
  people.finch = async () => {
    if (!flag('vsail')) {
      if (!flag('metFinch')) { await say(SCENES.finch1); flag('metFinch', true); } else await say(SCENES.finchAgain);
      if ((await say(SCENES.finchAsk)) !== 'go') return;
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
  t.npc('finch', at, { act: () => people.finch(), visible: () => flag('end'), marker: () => (!flag('vsail') ? 'story' : null) });
  t.add({ id: 'biscuit', kind: 'pet', human: 'biscuit', radius: 2, prompt: 'Pat Biscuit', at: () => { const f = at(); return { ...f, x: f.x + 1.7, z: f.z + 1.1 }; }, visible: () => flag('end') && (!flag('vjuno') || flag('vdogDone')), act: async (e) => { e.happy?.(); await say(LOOKS.biscuit[0].says); } });
  return {
    objective() {
      if (!flag('vsail')) return t.goal('end', at());                       // chapter one's own last errand: it still says the chapter is done, and now it says where the next one starts
      if (!flag('vend')) return t.goal('vhome', at(), {}, BOOK);
      return flag('odaTold') ? t.goal('vhomeEnd', null, {}, BOOK) : t.goal('vhomeOda', npcAt('oda', 'odaYard'), {}, BOOK);
    },
  };
}
