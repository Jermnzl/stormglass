// What every chapter shares: flags and conditions, talk with choices, the camera, gifts, battles, small talk, and the list of things you can walk up to.
//
//   const t = createTeller(G, book);     book = { region, beats, CAST, SCENES, EXTRAS, TALK, CHESTS, OBJECTIVES, HOW, TOASTS, tokens?, cues?, follow?, tick?, objective }
//   ...a chapter adds its scenes and people with t.add / t.npc / t.trig, then hands main.js   t.story({ start, sync })
//
// WHAT main.js GETS (the same for every chapter)
//   await story.start()            // new game: intro. Loaded game, or just off the boat: puts the world back as it was.
//   story.update(dt, playerPos)    every frame while exploring      // fires walk-into triggers and keeps the HUD objective fresh
//   story.interact(entityOrId)     when the player presses interact // resolves when the scene is over
//   story.nearest(pos)             -> the entity in reach, or null  // its .prompt is the text for G.ui.hud.prompt()
//   story.busy                     true while a scene runs          // keep the player and wild omens still
//   story.objective()              -> { id, text, how, target:{x,y,z}|null }
//   story.errands()                -> [{ id, text, how }]            // smaller things somebody has asked for, for the story page
//   story.flag(id) / flag(id,true), story.has('juno1 !forgot'), story.sync(), story.onEnter(zoneId)
//   story.safe                     Set of flags worth a save the moment they go up, even in the middle of a scene
//   book.onLine(text, who)         a chapter may do something the moment a line is said, before it is written out; if it returns true the lens stays where that left it
//   story.dispose()                when the boat leaves: stop listening to the bus
//
// ENTITIES  story.entities is a fixed list; each frame show the ones whose visible() is true, at e.pos facing e.yaw.
//   { id, kind, pos, yaw, radius, prompt, visible(), done(), marker }   kinds:
//   'npc'   human: cast id for makeHuman, look?: 'B', anim: loop to play, seated: never gets up        'omen'  omen: id for makeOmen (enter:'sky' comes down from above)
//   'chest' 'stone' 'shard' 'locker' 'bell' 'door' 'cloak' index?: which one   'trigger'  invisible, fired by update()   ('door': something to press with no model of its own)
//   When an entity stops being visible, play its `exit` first if it has one ('leap' off the cliff that lies along `way`, 'fly' away on Halcyr).
//
// HOOKS main.js provides on G (each is optional: without it the scene still runs, only plainer)
//   await G.startBattle(id) -> 'win'|'loss'|'fled'   ids are those of js/data/foes.js
//   G.giveOmen(id, level)            put it in the party and mark it caught     (fallback: does nothing)
//   G.giveItem(id, n)  G.giveSalt(n)                                            (fallback: writes G.state directly)
//   G.healParty()                    mend everything
//   G.setFlag(id)                    told after every flag is written to G.state.flags (and beat to G.state.beat): autosave here
//   await G.cutscene({ look:{x,y,z}, from:{x,y,z}, secs, exact })   glide the camera; `from` is where somebody would stand, or with exact the lens itself.
//                                    G.cutscene(null) hands it back to the player
//   G.movePlayer({x,y,z}, yaw)       place the player (always called behind a black fade)
//   G.playerAnim(name)               'cheer' | 'ring' | 'sit' | 'idle' ...
//   await G.travel(regionId)         the boat. Called after the scene that asked for it has ended
//   G.here                           the record of the region you are in: { shards, chests, stones }
//
// BUS events this file emits
//   'story:scene' {on}      'story:flag' {id}      'story:objective' {id,text,how,target}      'story:refresh'  entity visibility changed
//   'story:line' {who}      somebody is speaking (play 'talk', turn the camera); who is null for narration          'story:cue' {name}   a stage direction
import { passers } from './passers.js';
import { createFraming } from './framing.js';
import { gesture, gestureFor } from './gestures.js';
import { noisesFor } from './noises.js';
import { legends } from './legends.js';

const STARTERS = ['drumlin', 'tollkin', 'stokit'];
export const RIVAL = { drumlin: 'stokit', tollkin: 'drumlin', stokit: 'drumlin' };       // even both ways on the aspect chart
export const NAMES = { drumlin: 'Drumlin', tollkin: 'Knellet', stokit: 'Stokit' };
/** People who are called by more than their first name. */
const FULL = /^(Gran|Captain|Old|Mother|Auntie|Miss|Mrs?\.) /;

export function createTeller(G, book) {
  const { CAST, SCENES, EXTRAS, TALK, CHESTS, TOASTS } = book;
  const flags = () => (G.state.flags ||= {});
  /** The record this region keeps for itself: the isle's is the save, the Vitrine's lies inside it. */
  const here = () => G.here || (book.region === 'vitrine' ? (G.state.two ||= { shards: [], chests: [], stones: [] }) : G.state);
  const list = (k) => (here()[k] ||= []);
  const ui = () => G.ui;
  const turns = {};                       // which line of small talk each person is on
  let busy = false, /** The lens is the story's: from the start of a scene until it is handed back. */ rolling = false, armed = null, lastVisible = 0, rev = 0, stale = 0, next = null, leaving = false;

  /* ---------------------------------------------------------------- flags and conditions */
  const flag = (id, on) => {
    if (on === undefined) {
      const st = /^(stone|window|plaque)(\d)$/.exec(id);       // the isle's old stones, the desert's old windows and the city's old paving, wherever you are now
      return st ? ((st[1] === 'stone' ? G.state.stones : st[1] === 'window' ? G.state.two?.stones : G.state.three?.stones) || []).includes(st[2] - 1) : !!flags()[id];
    }
    if (on && !flags()[id]) {
      flags()[id] = true; rev++;
      if (book.beats.includes(id)) G.state.beat = id;
      G.setFlag?.(id); G.bus.emit('story:flag', { id });
    }
    return on;
  };
  const has = (cond) => !cond || cond.split(' ').every((c) => (c[0] === '!' ? !flag(c.slice(1)) : flag(c)));
  const starter = () => STARTERS.find((s) => flag('took_' + s)) || 'drumlin';
  const token = (k) => ({ name: G.state.name || 'Wren', starter: NAMES[starter()], rival: NAMES[RIVAL[starter()]] }[k]);
  const fill = (t, more = {}) => t.replace(/\{(\w+)\}/g, (_, k) => more[k] ?? book.tokens?.[k]?.() ?? token(k) ?? '');

  /* ---------------------------------------------------------------- places */
  const P = () => G.world?.points || {};
  const v3 = (p) => (!p ? null : Array.isArray(p) ? { x: p[0], y: p[1], z: p[2], ry: 0 } : { x: p.x, y: p.y ?? 0, z: p.z, ry: p.ry || 0 });
  /** A point beside another, in the direction that one faces: `side` metres to its left, `fwd` metres in front. */
  const off = (p, side, fwd) => {
    p = v3(p); if (!p) return null;
    const s = Math.sin(p.ry), c = Math.cos(p.ry), x = p.x + side * c + fwd * s, z = p.z - side * s + fwd * c;
    return { x, y: G.world.heightAt?.(x, z) ?? p.y, z, ry: p.ry };
  };
  const npcAt = (id, fallback, side = 0, fwd = 0) => v3(P().npc?.[id]) || off(P()[fallback] || P().spawn, side, fwd);

  /* ---------------------------------------------------------------- stage management */
  const sfx = (id, o) => G.audio?.sfx?.(id, o);
  const music = (id) => G.audio?.music?.(id);
  let nth = 0, still = null; const rested = () => { still?.(); still = null; };      // whoever was doing something because a line said so
  const say = async (nodes, more) => {
    let last = null;
    for (const n of nodes) {
      if (n.fine) { await nearlySaid(n); continue; }
      const node = Array.isArray(n) ? { who: n[0], text: n[1], if: n[2] } : n;
      if (!has(node.if)) continue;
      if (node.who?.[0] === '@') { await cue(node.who.slice(1)); continue; }
      const opts = node.choices?.filter((c) => has(c.if));
      G.bus.emit('story:line', { who: node.who });
      const kept = await book.onLine?.(fill(node.text, more), node.who); if (!kept && book.follow && node.who) follow(node.who);
      { const g = (!node.who && gestureFor(fill(node.text, more))) || null, key = g?.[1] && g[1] + g[2]; if (!key || still?.key !== key) { rested(); if (key) still = gesture(g[1] === 'hero' ? G.player?.human : [...(G.props?.live?.values?.() || [])].find((q) => q.e.id === g[1] && q.root.visible)?.actor, g[2]); if (still) still.key = key; } }      // the same thing over two lines: once
      const mine = ++nth; for (const [id, vol = 1, after = 0, pitch = 1] of noisesFor(fill(node.text, more))) { const play = () => sfx(id, { vol, pitch }); if (after) ui().wait?.(after)?.then?.(() => mine === nth && busy && play()); else play(); }
      const i = node.yes && ui().sayYes ? await ui().sayYes({ who: node.who, name: node.who ? fill(CAST[node.who].name) : '', text: fill(node.text, more), rows: opts.map((c) => c.text), nearly: node.nearly }) : await ui().dialogue.say({ who: node.who, name: node.who ? fill(CAST[node.who].name) : '', text: fill(node.text, more), choices: opts?.map((c) => fill(c.text, more)) });
      if (!opts) continue;
      const c = opts[i ?? 0]; if (!c) continue;
      if (c.set) flag(c.set, true);
      if (c.id) last = c.id;
      if (c.then) last = (await say(c.then, more)) || last;
    }
    return last;
  };
  /** { ask, fine: [four things you nearly say], help? }: whatever you choose comes out as “No, no. I’m fine.” With help, the one of that number comes out as “Help.”, and you are asked until you have said it. */
  const FINE = '“No, no. I’m fine.”', nearlySaid = async ({ ask, fine, help = null }) => {
    for (;;) { rested(); await hush(); G.bus.emit('story:line', { who: null }); await book.onLine?.(ask, null); const u = ui(), i = u.sayFine ? await u.sayFine({ ask, nearly: fine, ...(help !== null && { help }) }) : await u.dialogue.say({ who: null, name: '', text: ask, choices: fine.map((_, k) => (k === help ? '“Help.”' : FINE)) }); if (help === null || i === help) return; }
  };
  /** A stage direction written among the lines, ['@name']: book.cues says what it does. Without an entry there, the camera goes to whoever is called that. */
  const cue = async (name) => {
    G.bus.emit('story:cue', { name }); const own = book.cues?.[name]; if (own) return own();
    const e = entities.find((q) => q.id === name && q.kind !== 'trigger'); if (e?.pos) two(e.pos, 0.9); else console.error('nobody and nothing on stage is called', name);
  };
  const talk = (key, more) => say(SCENES[key] || EXTRAS[key] || (console.error('no such scene:', key), []), more);
  const hush = () => ui().dialogue.close?.();
  const scene = async (fn) => {
    if (busy) return false;
    busy = rolling = true; G.bus.emit('story:scene', { on: true }); ui().hud?.prompt?.(null);
    try { await fn(); } finally {
      rested(); await hush(); rolling = false; shots++; await book.offstage?.(); await G.cutscene?.(null);
      busy = false; G.bus.emit('story:scene', { on: false }); if (!leaving) refresh();
    }
    if (next) { const go = next; next = null; await go(); }
    return true;
  };
  /** What happens as soon as this scene is over and you can move again: a ride down the dune, say. */
  const after = (fn) => { next = fn; };
  /** Leave for another region as soon as this scene is over. The boat takes this whole story away with it. */
  const sail = (region) => { leaving = true; after(async () => { await G.travel?.(region); leaving = false; }); };
  let held = [], shots = 0; const hold = (...ids) => { held = ids; return true; }, holds = (id) => held.includes(id) || !!framed && [framed[0], ...framed[1]].some((q) => { const p = entities.find((e) => e.id === id && e.kind === 'npc' && e.visible())?.pos; return q && p && Math.hypot(q.x - p.x, q.z - p.z) < 0.6; });      // whom a picture of a chapter's own making already shows
  /** The other way round (more than 100 degrees) is a cut as well: swept there in a second, it shows the ground, the backs of coats, and makes you dizzy. */
  const about = (look, from) => { const e = G.camera?.matrixWorld?.elements, x = look.x - from.x, z = look.z - from.z; return !!e && -e[8] * x - e[10] * z < -0.17 * Math.hypot(e[8], e[10]) * Math.hypot(x, z); };
  /** From one room into another the lens never slides: it would go through the wall. */
  const shot = (look, from, secs = 1.2, exact = false) => { if (!rolling) return null; /* the scene is over: a picture that was still following somebody does not take the lens away from you again */ framed = null; held = []; shots++; return look && from ? G.cutscene?.({ look: v3(look), from: v3(from), secs: G.world?.apart?.(G.camera?.position, v3(from)) || about(v3(look), v3(from)) ? 0 : secs, exact }) : null; };
  /** You and somebody in one picture (and whoever else is named), faces clear of the words; far apart, it shows only them. See framing.js. */
  const frame = createFraming(G); let framed = null;
  const two = (b, secs = 1.2, ...more) => { const s = frame(G.player?.pos, v3(b), more.map(v3)); if (!s) return null; const done = shot(s.look, s.from, secs, true); framed = [b, more]; return done; };
  /** Whoever speaks is in the picture: the lens goes to them, unless it is already holding them. (Chapters that set book.follow.) */
  const follow = (who) => { if (held.includes(who)) return; const p = entities.find((q) => q.id === who && q.kind === 'npc' && q.visible())?.pos; if (p && !(framed && [framed[0], ...framed[1]].some((q) => q && Math.hypot(q.x - p.x, q.z - p.z) < 0.6))) two(p, 0.9); };
  const turned = () => { if (busy && framed) two(framed[0], 0.25, ...framed[1]); };
  G.bus.on?.('resize', turned);   // the phone was turned in the middle of a talk
  /** News of something that is yours to keep, and has no noise of its own where it is given. */
  const KEPT = /^(board|hook|kite|sledge|rung|nine|line|fir|jars|carry|lost|guest)$/;
  const toast = (key, more, icon) => { if (KEPT.test(key)) sfx('gift'); ui().toast(fill(TOASTS[key], more), { icon }); };
  const setTime = (h) => { G.state.time = h; G.world?.setTime?.(h); };
  const setWeather = (w, now) => { G.state.weather = w; G.world?.setWeather?.(w, now); };       // now: it has already come over, behind a black screen
  const refresh = () => {
    const o = book.objective(); ui().hud?.setObjective?.({ text: o.text, how: o.how });
    G.bus.emit('story:objective', o); G.bus.emit('story:refresh');
  };
  const goal = (id, target, more, from = book) => ({ id, text: fill(from.OBJECTIVES[id], more), how: from.HOW[id] && fill(from.HOW[id], more), target: v3(target) });
  const ITEM_NAMES = {};
  import('../data/items.js').then((m) => { for (const k in m.ITEMS) ITEM_NAMES[k] = m.ITEMS[k].name; }).catch(() => {});
  const giveItem = async (id, n = 1) => {
    if (G.giveItem) await G.giveItem(id, n); else { const b = (G.state.bag ||= {}); b[id] = (b[id] || 0) + n; }
    sfx('gift'); ui().toast(`${ITEM_NAMES[id] || id}${n > 1 ? ' ×' + n : ''}`, { icon: id });
  };
  const giveSalt = async (n) => {
    if (G.giveSalt) await G.giveSalt(n); else G.state.salt = (G.state.salt || 0) + n;
    sfx('coin', { vol: 0.6 }); toast('salt', { n }, 'salt');
  };
  const heal = async () => { await G.healParty?.(); sfx('heal'); };
  /** Mends whoever is hurt without being asked, and says so. */
  const tend = async () => { if ((G.state.party || []).some((m) => m.status || m.hp < (m.stats?.vigor ?? 0))) { await heal(); toast('heal', {}, 'mend'); } };

  /* ---------------------------------------------------------------- battles */
  /** `at`: who you were talking to, so the two of you are framed again the moment the battle is over. */
  const battle = async (id, at) => {
    await hush(); shots++; await G.cutscene?.(null);
    const r = G.startBattle ? await G.startBattle(id) : 'win';
    if (r === 'win') (G.state.beaten ||= {})[id] = true;
    if (at) two(at, 0);
    return r;
  };
  const duel = async (id, intro, win, loss) => {
    if (intro) await talk(intro);
    const r = await battle(id, framed?.[0]); await talk(r === 'win' ? win : loss); if (r !== 'win') await heal();
    return r;
  };

  /* ---------------------------------------------------------------- small talk: the first set that matches, its lines taking turns */
  const chat = async (who) => {
    const set = TALK[who].find((q) => has(q.if)); if (!set) return;
    const k = who + '|' + set.if, n = turns[k] || 0; turns[k] = n + 1;
    if (set.set) flag(set.set, true);
    await say(set.says[n % set.says.length]);
  };

  /* ---------------------------------------------------------------- things every region has */
  async function openChest(e) {
    const c = CHESTS[e.index]; list('chests').push(e.index); sfx('chest'); G.bus.emit('story:refresh');
    await say([[null, c.line]]); await hush();
    if (c.salt) await giveSalt(c.salt);
    for (const [id, n] of Object.entries(c.items || {})) await giveItem(id, n);
    G.setFlag?.('chest' + e.index);
  }
  const takeShard = (e) => {
    list('shards').push(e.index); sfx('shard'); const p = e.pos; if (p && G.THREE) G.vfx?.burst?.(new G.THREE.Vector3(p.x, p.y, p.z), 'glass');
    toast('shard', { n: list('shards').length, of: 12 }, 'shard'); G.setFlag?.('shard' + e.index); G.bus.emit('story:refresh');
  };
  /** Shards into chimes: [how many, what for, how many of those], each once. Returns true if something changed hands. */
  const trade = async (deals, key) => {
    const n = list('shards').length;
    for (const [need, item, count] of deals) if (n >= need && !flag(key + need)) { await talk(key + need); flag(key + need, true); await hush(); await giveItem(item, count); return true; }
    return false;
  };

  /* ---------------------------------------------------------------- the list of everything you can walk up to */
  const entities = [];
  const add = (e) => {
    const { at, face, ...rest } = e;
    const out = { radius: 2.2, prompt: 'Look', marker: null, visible: () => true, done: () => false, ...rest }, live = Object.getOwnPropertyDescriptor(e, 'omen'); if (live?.get) Object.defineProperty(out, 'omen', live);      // whoever it is by now
    // where things stand changes only when the story does, so work it out once per change instead of forty times a frame
    let p = null, seen = -1; Object.defineProperty(out, 'pos', { enumerable: true, get() { if (seen !== rev) { seen = rev; p = out.put || at(); if (out.stray) { if (p && Math.hypot(p.x - out.stray.from.x, p.z - out.stray.from.z) < 0.4 && Math.abs((p.y ?? 0) - (out.stray.from.y ?? 0)) < 1) p = out.stray; else out.stray = null; } } return p; } });
    /** Gone for a little walk (js/core/folk.js): that is where he is now, until the story wants him somewhere else. null: back where he belongs. */ out.wander = (q) => { const was = out.stray?.from || out.pos; out.stray = q && was ? Object.assign(q, { from: was }) : null; seen = -1; };      // put: a scene has set it down somewhere else for a moment
    Object.defineProperty(out, 'yaw', { enumerable: true, get() {
      const f = typeof face === 'function' ? face() : null, p = out.pos; return f && p ? Math.atan2(f.x - p.x, f.z - p.z) : (typeof face === 'number' ? face : 0);
    } });
    entities.push(out); return out;
  };
  const npc = (id, at, more) => add({ id, kind: 'npc', human: id, anim: 'idle', prompt: 'Talk to ' + (FULL.test(CAST[id].name) ? CAST[id].name : CAST[id].name.split(' ')[0]), at, face: () => G.player?.pos || P().spawn, ...more });
  const shards = () => { for (let i = 0; i < 12; i++) add({ id: 'shard' + (i + 1), kind: 'shard', index: i, prompt: null, radius: 1.5, auto: true, at: () => v3(P().shards?.[i]), visible: () => !list('shards').includes(i) }); };
  const chests = (more = () => ({})) => { for (let i = 0; i < 8; i++) add({ id: 'chest' + (i + 1), kind: 'chest', index: i, prompt: 'Open the chest', at: () => v3(P().chests?.[i]), done: () => list('chests').includes(i), act: openChest, ...more(i) }); };
  /** Fires when somebody walks into it while `when` holds: the story's own entrances. */
  const trig = (id, at, radius, when, act) => add({ id, kind: 'trigger', prompt: null, auto: true, radius, at, visible: when, act });

  const find = (q) => (typeof q === 'string' ? entities.find((e) => e.id === q && e.kind !== 'trigger') : q);
  const usable = (e) => e.visible() && e.pos && !(e.done() && ['chest', 'cloak'].includes(e.kind));

  async function interact(target) {
    const e = find(target); if (!e || busy || !usable(e)) return false;
    if (e.kind === 'shard') { takeShard(e); return true; }
    if (!e.act) return false;
    return scene(() => { if (e.kind === 'npc') two(e.pos, 0.8); return e.act(e); });   // scenes with a camera of their own simply take over
  }
  const reach = (e, pos) => { const p = e.pos; return p && Math.hypot(p.x - pos.x, p.z - pos.z) < e.radius && Math.abs(p.y - pos.y) < 3 ? Math.hypot(p.x - pos.x, p.z - pos.z) : Infinity; };
  function nearest(pos) {
    let best = null, d = Infinity;
    for (const e of entities) if (e.prompt && usable(e)) { const r = reach(e, pos) - (e.kind === 'npc' ? 0.6 : 0); if (r < d) { d = r; best = e; } }      // people before the things beside them
    return best;
  }
  function update(dt, pos) {
    if (busy || !pos) return;
    book.tick?.(dt, pos); if (busy || G.race?.on) return;      // it may just have begun something
    for (const e of entities) {
      if (!e.auto || !e.visible()) continue;
      const near = reach(e, pos) < Infinity;
      if (armed === e.id) { if (!near) armed = null; continue; }     // said "not yet": must walk away before it asks again
      if (near) { if (e.kind === 'shard') { takeShard(e); continue; } scene(e.act); return; }
    }
    let s = 0; for (const e of entities) s = (Math.imul(s, 31) + (e.visible() ? 2 : 1)) | 0;
    if ((stale += dt) > 0.5) { stale = 0; rev++; }
    if (s !== lastVisible) { lastVisible = s; G.bus.emit('story:refresh'); }
  }
  function onEnter(zoneId) {
    const z = (G.world?.zones || []).find((q) => q.id === zoneId); if (z?.name) ui().hud?.setZone?.(z.name);
  }
  /** A trigger they said "not yet" to. It waits until they have walked away and come back. */
  const arm = (id) => { armed = id; };
  /** Woke up in the middle of an ambush already met once: walk away and back, or talk to them, to start it again. */
  const settle = (pairs) => { for (const [id, met] of pairs) { const e = entities.find((q) => q.id === id && q.kind === 'trigger'); if (flag(met) && G.player && e.visible() && reach(e, G.player.pos) < Infinity) armed = id; } };
  const moved = () => { rev++; };

  const story = ({ start, sync, errands: own = () => [], safe = [] }) => { passers(t); return {
    errands: () => [...t.far.errands(), ...own()],
    flag, has, start, interact, nearest, update, onEnter, objective: () => book.objective(), entities, sync, talk, safe: new Set(safe), get busy() { return busy; },
    dispose() { G.bus.off?.('resize', turned); },
  }; };
  const t = {
    G, book, flag, has, list, ui, fill, starter, P, v3, off, npcAt, sfx, music, say, talk, hush, scene, after, sail, shot, hold, held: holds, shots: () => shots, frame, two, toast, setTime, setWeather, refresh, goal, giveItem, giveSalt, heal, tend, battle, duel, chat,
    openChest, takeShard, trade, entities, add, npc, trig, shards, chests, arm, settle, moved, story, talking: () => busy,
  };
  /** The three great ones, far off, and the bell that calls the one of this shore: see legends.js. */
  t.far = legends(t); return t;
}
