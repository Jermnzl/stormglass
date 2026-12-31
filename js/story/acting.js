// Who does what, on which line, and where the lens looks meanwhile. The words are in script2.js, the comings and goings in two.js; this is what makes a scene out of the two.
//
//   const act = createActing(t, places, lines?)      t: createTeller's; places: what two.js has worked out for itself; lines(tools): another chapter's own list instead of the one below (acting3.js)
//                              places.rest(id)  what somebody goes back to when a scene lets go of them, if not to standing about: asleep, say
//   act.onLine(text, who)      called the moment a line is said, before it is written out. The first entry of LINES whose pattern fits is played; true = the lens stays where that put it
//   act.mark(id, place|null)   somebody stands there now, whatever two.js says       act.at(id, place)  -> where they stand
//   act.pose(id, clip|null)    sitting, kneeling, asleep: held until taken back, also while they talk
//   act.walk(id, [places], { v, clip })      on foot, there and then       act.enter(id, from, [places], { v, clip })      the same, from somewhere else       act.look(id|[ids], place|null)   eyes (and feet) to a thing rather than to whoever talks
//   act.clear()                everybody back to themselves: at the end of every scene, and behind a black screen when a scene moves on
// tests/stage2.mjs says so when a pattern fits no line of the script any more.
import { OMENS } from '../data/omens.js';
import { way as round, sidestep } from '../core/ways.js';
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), PI = Math.PI;
const SIZE = { glarion: [4.4, 1.7], aeonstead: [2.5, 1.2], reflectre: [1.9, 0.6], kitelet: [0.7, 0.35], harkhare: [1.1, 0.4], brack: [1.74, 0.4], tully: [1.45, 0.3], posy: [1.6, 0.3], rhona: [1.86, 0.34] };

export function createActing(t, places, make) {
  const { G, P, v3, off, sfx, shot, hold, two, frame, flag } = t, marks = {}, poses = {}, goals = {}, moods = new Set(), eyes = new Set(); let fresh = new Set(), given = new Set(), before = null, to = null, aimed = '';
  const live = (id) => G.props?.get?.(id), rig = (id) => (id === 'hero' ? G.player?.human : live(id)?.actor), each = (ids, f) => (Array.isArray(ids) ? ids : [ids]).forEach(f);
  const pt = (x, z, up = 0) => ({ x, y: (G.world?.heightAt?.(x, z) ?? 0) + up, z }), up = (p, y) => (p ? { x: p.x, y: p.y + y, z: p.z } : null);
  /** Where somebody is, feet on the floor, or will be once they have got there. */
  const where = (id) => { if (id === 'hero') return G.player?.pos; if (goals[id]) return goals[id]; const n = live(id); if (n?.bound || marks[id]) return n?.bound || marks[id]; return n?.at?.y !== undefined && n.at.x < 1e8 ? n.at : t.entities.find((e) => e.id === id && e.kind !== 'trigger')?.pos; };

  /** Your first omen may still be a lamb with a drum on, or as big as a cart by now: far enough from you for its horns, clear of everybody, on ground that holds it. */
  function room(p) {
    const h = OMENS[t.entities.find((q) => q.id === 'partner')?.omen]?.height || 1, r = h * 0.43, me = G.player?.pos; SIZE.partner = [h, r]; if (!me || h < 1.2 || !G.THREE) return p;
    const dx = p.x - me.x, dz = p.z - me.z, d = Math.hypot(dx, dz); if (d > 7) return p; const from = Math.atan2(dx, dz), far = Math.max(d, r * 1.75 + 0.7), v = new G.THREE.Vector3(), folk = [...(G.props?.live?.values?.() || [])].filter((n) => n.e?.id !== 'partner' && n.at?.x < 1e8).map((n) => goals[n.e.id] || marks[n.e.id] || n.at);
    const free = (x, z) => folk.every((q) => Math.abs((q.y ?? p.y) - p.y) > 3 || Math.hypot(q.x - x, q.z - z) > r + 0.8) && [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]].every(([a, b]) => { v.set(x + a, p.y + 0.05, z + b); const g = G.world?.resolve?.(v, 0.3, 0); return !g || (!g.water && Math.abs(g.ground - p.y) < 0.45 && Math.hypot(v.x - x - a, v.z - z - b) < 0.2); });
    for (const k of [far, far + 0.9]) for (const a of [0, 0.4, -0.4, 0.8, -0.8, 1.2, -1.2, 1.6, -1.6, 2.1, -2.1, 2.6, -2.6, 3.1]) { const x = me.x + Math.sin(from + a) * k, z = me.z + Math.cos(from + a) * k; if (free(x, z)) return { x, y: p.y, z, ry: Math.atan2(me.x - x, me.z - z) }; }
    return { ...p, x: me.x + Math.sin(from) * far, z: me.z + Math.cos(from) * far };
  }
  const mark = (id, p) => { if (p) marks[id] = id === 'partner' ? room(p) : p; else delete marks[id]; t.moved(); };
  const mood = (id, m) => { rig(id)?.setExpression?.(m || null); if (m) { moods.add(id); given.add(id); } else moods.delete(id); };
  const play = (id, clip) => rig(id)?.play?.(clip);
  const pose = (id, what) => { const [clip, held] = (what || '').split(':'), a = rig(id); if (a) a.held = held || null; if (clip) poses[id] = clip; else if (!poses[id]) return; else delete poses[id]; play(id, clip || places.rest?.(id) || 'idle'); };
  const look = (ids, p) => each(ids, (id) => {
    if (id === 'hero') { if (G.player) { G.player.gaze = p || null; if (p && G.player.human?.cur?.name !== 'sit') G.player.face?.(p); } } else { const n = live(id); if (n) n.gaze = p || null; }
    if (p) { eyes.add(id); fresh.add(id); } else eyes.delete(id);
  });
  function walk(id, stops, { v = 1.5, clip = 'walk', then = null, through = false } = {}) {
    const n = live(id), end = v3(stops.at(-1)); let way = stops; if (!n?.actor || !n.at) { mark(id, end); then?.(); return; }
    // round whatever stands in between: walls, tables, people. through: on purpose (a hatch, a gap in a fence). Where there is no way round, straight on as the scene says
    if (!through && (clip === 'walk' || clip === 'run') && G.THREE) { way = []; let p = n.at; const big = (SIZE[id]?.[1] || 0.3) > 0.5, folk = big ? [] : [G.player?.pos, ...[...(G.props?.live?.values?.() || [])].filter((o) => o !== n && o.e.kind === 'npc' && !o.drive && o.root.visible && o.at.x < 1e8).map((o) => o.at)].filter(Boolean); for (const s of stops) { const l = Math.hypot(s.x - p.x, s.z - p.z), r = l > 0.6 && round(G.world, p, s, { folk: folk.filter((q) => Math.hypot(q.x - s.x, q.z - s.z) > 0.85 && Math.hypot(q.x - p.x, q.z - p.z) > 0.6), r: big ? 0.4 : 0.24 }); way.push(...(r && (r.len || l) < l * 1.7 + 1.5 ? r : [s])); p = s; } }
    /** Whoever walks can be heard walking. Beyond three metres nobody can say what is under them but you: it is the same floor. */
    const heavy = (SIZE[id]?.[0] || 0) > 2.3, run = v > 2.8, stride = clip === 'skate' ? 3 : heavy ? 1.9 : run ? 1.2 : 0.72; let gone = stride / 2;
    const tread = () => { const p = n.at, h = G.player?.pos, q = h && Math.abs(h.y - p.y) < 1.2 && Math.abs(h.x - p.x) + Math.abs(h.z - p.z) > 3 ? h : p; sfx(clip === 'skate' ? 'skate_push' : 'step_' + (G.world?.surfaceAt?.(q.x, q.z) || 'sand'), { pos: { x: p.x, y: p.y, z: p.z }, vol: heavy ? 0.6 : run ? 0.28 : 0.17, pitch: heavy ? 0.62 : 1 }); };
    let i = 0, begun = 0; n.homing = n.flit = null; n.actor.setGone?.(0); n.bound = end; n.sx = n.sz = 0; n.step = n.round = false; n.actor.play(clip);
    n.drive = (dt) => {
      const q = way[i], dx = q.x - n.at.x, dz = q.z - n.at.z, d = Math.hypot(dx, dz), going = clip === 'walk' || clip === 'run' ? v * Math.min(1, 0.45 + (begun += dt) * 2.6) * (i === way.length - 1 ? Math.min(1, 0.5 + d * 1.3) : 1) : v, s = going * dt, r = n.root.rotation; n.actor.pace = going; if (n.actor.cur?.name !== clip) n.actor.play(clip); if (clip !== 'fall' && (gone += Math.min(d, s)) > stride) { gone -= stride; tread(); } if (d > 0.05) r.y += wrap(Math.atan2(dx, dz) - r.y) * Math.min(1, dt * 6);
      if (d > s) { n.at.x += dx / d * s; n.at.z += dz / d * s; } else { n.at.x = q.x; n.at.z = q.z; if (++i >= way.length) { n.drive = n.bound = null; mark(id, { x: q.x, y: n.at.y, z: q.z, ry: end.ry || r.y }); n.actor.play(poses[id] || 'idle'); then?.(); return; } }
      if (!through && going === going) sidestep(n.at, end, [G.player?.pos, ...[...(G.props?.live?.values?.() || [])].filter((o) => o !== n && o.e.kind === 'npc' && o.root.visible && o.at.x < 1e8).map((o) => o.at)].filter(Boolean), dt);
      if (G.THREE) { const p = new G.THREE.Vector3(n.at.x, n.at.y + 0.3, n.at.z), g = G.world.resolve(p, 0.05, -1).ground; if (Math.abs(g - n.at.y) < 2) n.at.y += (g - n.at.y) * Math.min(1, dt * 12); }
    };
  }
  /** Somebody comes in from over there: put there first, and on their way once they really stand there (their body may still have to be made). */
  function enter(id, from, way, o) {
    mark(id, from); goals[id] = v3(way.at(-1)); const go = (k) => { if (marks[id] !== from) return void delete goals[id]; const n = live(id); if (n?.actor && n.at && Math.hypot(n.at.x - from.x, n.at.z - from.z) < 2.5) { delete goals[id]; walk(id, way, o); } else if (k < 24 && G.ui?.wait) G.ui.wait(0.05)?.then(() => go(k + 1)); else { delete goals[id]; mark(id, v3(way.at(-1))); o?.then?.(); } }; go(0);
  }
  function clear() {
    for (const n of G.props?.live?.values?.() || []) { if (n.drive) n.actor?.play(n.e.anim || 'idle'); /* cut short on the way: or they run on the spot from now on */ n.drive = n.bound = null; n.gaze = null; } if (G.player) G.player.gaze = null; eyes.clear();
    again = null; for (const id of [...moods]) mood(id, null); for (const id in poses) pose(id, null); for (const id in marks) delete marks[id]; for (const id in goals) delete goals[id]; t.moved();
  }

  /* ---------------------------------------------------------------- pictures */
  /** The lens itself at `from`, looking at `to`; ids: who is in it. */
  let again = null; G.bus.on?.('resize', () => { if (again && t.busy()) again(); });      // the phone was turned in the middle of a line: the same people, as this shape of picture wants them
  const view = (to, from, secs = 1, ...ids) => { if (!to || !from) return false; aimed = ''; again = null; shot(to, past(to, from), secs, true); return hold(...ids); };
  /** A picture set up beforehand, and you happen to stand with your head right in it: the lens steps round you, if there is room. */
  function past(to, from) {
    const h = G.player?.pos, W = G.world, V = G.THREE?.Vector3, dx = to.x - from.x, dz = to.z - from.z, d = Math.hypot(dx, dz); if (!h || !V || !W?.raycastCamera || d > 9) return from;
    const blocked = (l) => { const x = to.x - l.x, z = to.z - l.z, f = ((h.x - l.x) * x + (h.z - l.z) * z) / d, y = l.y + (to.y - l.y) * (f / d); return f > 0 && f < Math.min(1.9, d - 0.5) && Math.abs((h.x - l.x) * z - (h.z - l.z) * x) / d < 0.4 && y > h.y && y < h.y + 1.8; };
    const folk = [...(G.props?.live?.values?.() || [])].filter((n) => n.e.kind === 'npc' && n.root.visible).map((n) => n.root.position).concat(Object.keys(marks).map(where).filter(Boolean));
    if (blocked(from)) for (const a of [0.25, -0.25, 0.4, -0.4, 0.6, -0.6, 0.8, -0.8]) { const s = Math.sin(a), c = Math.cos(a), l = { x: to.x - dx * c - dz * s, y: from.y, z: to.z - dz * c + dx * s }; if (!blocked(l) && W.raycastCamera(new V(to.x, to.y, to.z), new V(l.x, l.y, l.z)) > d - 0.1 && !folk.some((p) => Math.hypot(p.x - l.x, p.z - l.z) < 0.8 && Math.abs(p.y - l.y) < 2.2)) return l; }
    return from;
  }
  /** Whoever speaks, seen from where they are looking: past you if they talk to you, from beside the one they answer if they do not. */
  const close = (id, secs = 0.9) => {
    const key = id + '>' + (to || 'hero'); if (t.held(id) && (!aimed || aimed === key)) return true; const p = where(id); if (!p) return false;
    const h = G.player?.pos; if (to && where(to)) group([id], where(to), { secs, low: 0.55, near: 1.3, free: true }); else if (h && Math.hypot(h.x - p.x, h.z - p.z) > 3.6) group([id], h, { secs, low: 0.55, near: 1.3, free: true }); else if (h && places.low?.(id)) group([id], h, { secs, low: 0.95, near: 1.35, free: true }); /* somebody who sits: the picture of two would only have the hat */ else { again = null; two(p, secs); } aimed = key; return true;
  };
  /** Is somebody's back, yours or anybody else's, between the lens and whoever is speaking, or so near that only a coat without a head can be seen? */
  const behind = ({ from: l, look: to }, ids) => ['hero', ...Object.keys(marks)].some((id) => {
    const m = !ids.includes(id) && (id === 'hero' ? G.player?.pos : where(id)); if (!m) return false; const dx = to.x - l.x, dz = to.z - l.z, d = Math.hypot(dx, dz) || 1, f = ((m.x - l.x) * dx + (m.z - l.z) * dz) / d, off = Math.abs((m.x - l.x) * dz - (m.z - l.z) * dx) / d;
    return f > 0.1 && f < d - 0.5 && Math.abs(m.y + 1 - l.y) < 2.2 && off < (f < d * 0.6 ? 0.35 + f * (G.camera?.aspect > 1 ? 0.55 : 0.2) : 0.35 + f * 0.05);
  });
  /** These people together, from about there. low: how much of each, from the top down. */
  const group = (ids, from, { secs = 1, low = 0.5, over = 0, pitch, near, turn, free } = {}) => {
    const who = ids.map((id) => { const p = where(id), [h, r] = SIZE[id] || [1.66, 0.3], sit = id !== 'brack' && ['sit', 'defeat'].includes(poses[id] || rig(id)?.cur?.name); return p && { x: p.x, y: p.y, z: p.z, h: poses[id] === 'sleep' ? h * 0.66 : sit ? (poses[id] === 'defeat' ? 1.5 : 1.05) : h, r, low, over }; }).filter(Boolean);
    if (!who.length || !from) return false; aimed = ''; let s = frame.group(who, from, { pitch, near, turn, free }); if (!turn && behind(s, ids)) { const q = frame.group(who, from, { pitch, near, turn: [36, -36, 48, -48, 64, -64, 84, -84], free }); if (!behind(q, ids)) s = q; }
    if (s.cut && who.length === 1 && ids[0] !== 'hero' && Math.hypot(who[0].x - G.player.pos.x, who[0].z - G.player.pos.z) < 3.5) { two(where(ids[0]), secs); return hold(...ids); }      // you would be in it without your head: then it is a picture of you both
    shot(s.look, s.from, secs, true); const mine = t.shots(); again = () => { if (t.shots() !== mine) return; const was = aimed; group(ids, from, { secs: 0.25, low, over, pitch, near, turn, free }); aimed = was; }; return hold(...ids);
  };

  /* ---------------------------------------------------------------- what happens on which line */
  G.bus.on?.('story:line', ({ who }) => { if (!who || who === 'hero') return; to = before && before !== who ? before : null; before = who; }); G.bus.on?.('story:scene', () => { before = to = null; aimed = ''; });      // whom they answer: the same sum as in js/core/props.js
  const door = () => v3(P().glassDoor) || v3(P().arena), stage = (x, z, y = 0) => { const d = door(); return { x: d.x + x, y: d.y + y, z: d.z + z }; };      // on the mesa: metres east of Posy's door, and south of it
  const { lair, desk, townward, sea, notes, eyeAt, mirrorAt, kite, seat, strand } = places, couple = (o) => group(['posy', 'aeonstead'], stage(-10, 1.5), { low: 0.45, turn: [0, 14, -14, 28, -28, 45, -45, 62, -62, 80, -80], ...o }), pride = (o) => group(['rhona', 'glarion'], stage(-3, -1), { low: 0.6, ...o }), glass = () => places.glass();
  const everybody = ['hero', 'posy', 'juno', 'rhona'], note = (k) => { const n = notes(k); return n && view(up(n, -0.28), { x: n.x + (P().room.x - n.x) * 0.42, y: n.y - 0.12, z: n.z + (P().room.z - n.z) * 0.42 }, 0.9); };
  const quake = () => { play('glarion', 'roar'); sfx(G.audio?.ids?.sfx?.includes('lion') ? 'lion' : 'halcyr', { vol: 0.6 }); };
  const LINES = [
    // ---- far landing
    [/^But where.s the REST/, () => { mood('juno', 'shock'); two(where('juno'), 0.9); return hold('juno'); }],
    [/bottom of the bay|you can see the upside-down ships/, () => view(...townward(), 1.1, 'finch')],
    [/^Look for Noor Halloran|^No\. But the soup/, () => { two(where('finch'), 0.9); return hold('finch'); }], [/^Last one to the well/, () => { mood('juno', 'joy'); }],
    [/already halfway there/, () => { walk('juno', [pt(-101.5, 20.6), pt(-98, 16.6), pt(-93, 10.6), pt(-89.5, 8.7)], { v: 5.2, clip: 'run' }); look('hero', pt(-92, 10, 1)); return view(...townward(), 0.7); }],
    // ---- drydock
    [/^Hi! Mind that/, () => { mood('tully', 'joy'); }],
    [/^You missed ALL of them/, () => { play('tully', 'laugh'); }], [/^FIVE! You got all/, () => { play('tully', 'cheer'); mood('tully', 'joy'); }],
    [/^Shipwreck! Cal was HERE/, () => { mood('juno', 'shock'); }],
    [/a hare that can hear lies/, () => { places.hare(true); mood('juno', 'smug'); return group(['juno', 'hare'], G.player?.pos, { low: 0.9 }); }], [/^The hare.s ears go PING/, () => { if (!places.hare()) return; sfx('chime', { pitch: 1.7, vol: 0.35 }); mood('juno', 'shock'); return group(['juno', 'hare'], G.player?.pos, { low: 0.9 }); }],
    [/^Right! Slipboards!/, () => { mood('juno', 'smug'); places.hare(false); rig('juno')?.setBoard?.(true); play('juno', 'idle'); return group(['juno'], v3(P().slipGate), { low: 1 }); }],
    [/^She jumps on\. The board leaves/, () => { spill(); return hold('juno'); }],
    [/^…You go on\. I.ll catch you up/, () => { mood('juno', 'angry'); return hold('juno'); }],
    // ---- by the rocks
    [/^Somebody small is standing by the rocks/, () => { look('posy', pt(8, -8, 1)); }], [/Oh! A person!/, () => { look('posy', null); mood('posy', 'joy'); }], [/and looks at the road again/, () => { mood('posy', null); look('posy', pt(8, -8, 1)); }], [/^Then she turns back, and sees you/, () => { look('posy', null); }],
    [/^Sorry\. Things fall out of my head/, () => { mood('posy', 'sad'); }], [/^I.ve got a note about that/, () => { mood('posy', 'sad'); }], [/^…Yes\. I know that\./, () => { mood('posy', 'sad'); }],
    [/^This gap in the rocks is Echo Cut/, () => { look('hero', pt(44, -34, 2)); return view(pt(46, -35, 5), pt(27.6, -15.6, 3), 1.1, 'posy'); }],
    // ---- the kiln
    [/^Three chimneys/, () => view({ x: 74, y: 13, z: -66 }, { x: 31, y: 34, z: -20 }, 0)], [/^The yard is full of mirrors/, () => view(pt(72.4, -66.4, 1.3), pt(63.2, -59, 3), 0)],
    [/on the back of the mirror/, () => { const m = mirrorAt(); return m && view(up(m, -0.1), { x: m.x + 1.2, y: m.y + 0.5, z: m.z - 1.9 }, 0.9); }], [/^By the door is a round glass eye|^The light settles on the glass eye/, () => { const e = eyeAt(); return e && view(up(e, 0.1), { x: e.x - 3.6, y: e.y + 0.7, z: e.z + 2.6 }, 1); }],
    [/^There are shelves up to the roof|^They all have the same label/, () => { const h = P().kilnHall; return h && view({ x: h.x + 3.4, y: h.y + 2.5, z: h.z - 4 }, { x: h.x - 3.9, y: h.y + 2.7, z: h.z + 3.7 }, 1.2); }],
    [/^Oh, it.s YOU!/, () => { mood('sable', 'shock'); }], [/^You.re not taking a single one/, () => { mood('sable', 'fierce'); }], [/^Stop! Stop\./, () => { mood('sable', 'shock'); }], [/^The what\? …No/, () => { mood('sable', 'sad'); }],
    [/^Together you open the last thirty boxes/, () => places.loose()], [/^That.s a Kitelet/, () => { mood('sable', 'joy'); }], [/^Now listen to me/, () => { mood('sable', 'sad'); }], [/^Me\? I do entrances|^I told her that/, () => { mood('sable', 'sad'); }],
    [/^You lift the lid|^It winds its string|^It flies as far as the door/, () => kite(true)], [/^Well, say something to it/, () => kite(true) && hold('sable')],
    // ---- the lioness in the yard
    [/^A lion is lying by the gate/, () => { const l = lair(), y = v3(P().kilnYard); return l && view(up(l, 1.5), { x: l.x + (y.x - l.x) * 1.25, y: l.y + 1.5, z: l.z + (y.z - l.z) * 1.25 }, 0.9); }],
    [/^She holds up a small leather collar/, () => { pose('rhona', 'offer'); }], [/^She laughs\. It.s a warm/, () => { pose('rhona', null); play('rhona', 'cheer'); }], [/^No\. Nobody does\. But thank you|^It must be! I woke up/, () => { mood('rhona', 'sad'); }], [/^What.s your own one called/, () => { mood('rhona', 'happy'); }],
    [/^The lion gets up/, () => { play('glarion', 'idle'); pose('glarion', null); places.lionUp(); return true; }],
    // ---- up at the glass
    [/^“\w.*LET THEM IN.” You.re/, () => { play('posy', 'cheer'); mood('posy', 'joy'); }], [/^…Oh\. Yes\. I think I knew/, () => { mood('posy', 'sad'); }], [/^They mean Aeonstead/, () => group(['aeonstead'], stage(-11, 1), { low: 1, pitch: 6 }) && hold('posy')], [/^Well, they can.t have him/, () => { mood('posy', 'angry'); two(where('posy'), 0.9); return hold('posy'); }],
    [/^You.re GOOD!/, () => { play('posy', 'cheer'); mood('posy', 'joy'); }], [/^Oh no\. Oh, sorry! Sit down/, () => { mood('posy', 'shock'); }],
    // ---- her room
    [/^You read them\. In each one/, () => { const n = notes(1.5); return n && view(up(n, -0.35), { x: P().room.x + 0.25, y: n.y - 0.1, z: P().room.z + 0.2 }, 1); }], [/^“Number one\./, () => note(0)], [/^“Number two\./, () => note(1)], [/^“Number three\./, () => note(2)], [/^“Number four\./, () => note(3)],
    [/^Aren.t they nice/, () => { mood('posy', 'happy'); }], [/^No\.$/, () => { mood('posy', 'sad'); }], [/^I don.t remember one of them|^That.s all it is, really/, () => { mood('posy', 'sad'); }],
    [/^She looks at the wall for a while/, () => { look('posy', v3(P().notes)); later(1.5, () => { look('posy', null); mood('posy', 'joy'); }); }], [/^Hello! I.m Posy! I.m the Keeper of…$/, () => { look('posy', null); mood('posy', 'joy'); }], [/^She stops\.$/, () => { mood('posy', 'shock'); }], [/^…Oh\.$/, () => { mood('posy', 'sad'); }], [/^You.re very good at that/, () => { mood('posy', 'happy'); }],
    [/^Anyway! Look at this/, () => { mood('posy', 'joy'); }], [/^But somebody shut this book/, () => bookShot()], [/^Ooh! We need a mirror/, () => { mood('posy', 'joy'); }], [/^In the mirror you can read it/, () => { places.mirror(true); const r = P().room; return group(['reflectre'], { x: r.x + 2.4, z: r.z - 1.6 }, { low: 0.65, near: 1.2 }); }], [/^We burned the SEA/, () => { mood('posy', 'shock'); places.mirror(false); }],
    [/^SHIPWRECK! …Hello, you must/, () => { const d = door(); mood('juno', 'shock'); mark('juno', { x: d.x + 0.35, y: d.y, z: d.z - 0.1, ry: PI / 2 }); look(['hero', 'posy'], { x: d.x + 0.35, y: d.y + 1.5, z: d.z }); const r = P().room; return view({ x: r.x - 1.2, y: d.y + 1.4, z: r.z + 0.6 }, { x: r.x + 1.1, y: r.y + 1.75, z: r.z + 1.3 }, 0.9, 'juno'); }],
    // ---- the storm
    [/^It.s a dust storm!/, () => { mood('juno', 'shock'); }], [/^You all look up at the lamp/, () => { look(everybody, v3(P().lamp)); return true; }], [/^It.s all right\. I know what to do\. I just need/, () => { mood('posy', 'sad'); }],
    [/^Posy is leaning on Aeonstead/, () => { look('aeonstead', null); return couple({ secs: 1.1 }); }], [/^“He snores\.”/, () => { mood('posy', 'happy'); return couple(); }], [/^“I found him when I was nine/, () => { mood('posy', 'happy'); return hold('posy'); }], [/^There are children out there/, () => { mood('posy', 'sad'); }], [/^It.ll be all right\. I.ll forget him/, () => { mood('posy', 'sad'); return couple(); }],
    [/^Aeonstead puts his great stone head/, () => { look('posy', up(where('aeonstead'), 1.2)); return group(['posy', 'aeonstead'], stage(-9, 8.5), { low: 0.35, near: 0.8 }); }],
    [/^Put the pencil down/, () => { look(['hero', 'posy', 'juno'], up(places.stair(), 1.6)); return true; }], [/^The Lioness has come up the stair/, () => pride()], [/^There are forty people out there/, () => { mood('juno', 'angry'); }],
    [/^And then I found a collar on my belt|^They gave me flowers/, () => { pose('rhona', 'offer'); }], [/^The buckle has worn thin/, () => { pose('rhona', 'offer'); }], [/^I remember ten years of walking/, () => { pose('rhona', null); play('rhona', 'laugh'); }], [/^She stops laughing/, () => { mood('rhona', 'shock'); }], [/^…He never told me that|^He wouldn.t, would he/, () => { mood('rhona', 'sad'); }],
    [/^Up you get, Glarion/, () => { quake(); return pride(); }], [/^Get up! Please get up/, () => { mood('posy', 'sad'); }],
    [/^Glarion lies down\. The fire/, () => { pose('glarion', 'sleep'); return pride({ secs: 0, low: 0.7 }); }], [/^Ha\. …Well\. There it is/, () => { mood('rhona', 'sad'); }],
    // ---- the dark
    [/^Now there.s only the wind/, () => { look(everybody, pt(40, 10, 4)); return view(...sea(), 1.6); }], [/^They.re lost! They can.t see/, () => { look(everybody, null); mood('juno', 'shock'); }], [/^It wants an omen\. That.s all/, () => { mood('posy', 'sad'); return couple(); }],
    [/^Aeonstead gets up\. He walks to the lamp/, () => { const [a, b] = places.toLamp(); pose('aeonstead', null); walk('aeonstead', a, { v: 0.95, then: () => pose('aeonstead', 'sleep') }); walk('posy', b, { v: 0.9 }); look(['hero', 'juno'], up(a.at(-1), 1.2)); return view({ ...up(a.at(-1), 1.6) }, { x: a[0].x - 8.6, y: a[0].y + 2.1, z: a[0].z - 5 }, 1.2, 'posy'); }],
    [/^I.ll read about you every night/, () => { look(['hero', 'juno'], null); mood('posy', 'sad'); return couple(); }], [/^It doesn.t help, love/, () => { mood('rhona', 'sad'); }], [/^She isn.t laughing now/, () => { mood('rhona', 'sad'); }], [/^I.ve got a collar\. You.ll have some paper/, () => { mood('rhona', 'sad'); }],
    [/^You think of the first Keeper.s book/, () => { const p = where('hero'), y = G.player?.yaw || 0; return group(['hero'], { x: p.x + Math.sin(y + 0.4) * 3, z: p.z + Math.cos(y + 0.4) * 3 }, { low: 0.45 }); }], [/^You mean, just TELL it/, () => { mood('posy', 'shock'); }], [/^You.ve got one, Shipwreck/, () => { mood('juno', 'happy'); }],
    // ---- the telling
    [/^“There was once an omen called the Lull\. It/, () => face(1.4)], [/^“So nobody ever made much noise/, () => hold('hero')], [/^Nothing happens\. The glass stays dark/, () => glass()], [/^“Eleven waves belong to the sea, and they.re all/, () => face(1)],
    [/^What with\? You said it had no teeth/, () => { mood('rhona', 'shock'); }], [/^Everybody looks round\. She seems surprised/, () => { look(['hero', 'posy', 'juno'], up(where('rhona'), 1)); return hold('rhona'); }], [/^It didn.t! Did it\?/, () => { mood('posy', 'shock'); }], [/^No\. NO! That.s how you lose them/, () => { mood('rhona', 'sad'); }],
    [/^Beside you, Juno/, () => { mood('juno', 'happy'); look('juno', v3(P().lamp)); return group(['juno', 'hero'], stage(-0.4, -1.6), { low: 0.7 }); }], [/^Behind you, the Lioness has sat down/, () => { look('rhona', v3(P().lamp)); return group(['rhona', 'glarion'], stage(-2, -1), { low: 0.7 }); }],
    [/^“Once, it carried me out of the sea/, () => face(1)], [/^Nobody moves\. The wind has dropped/, () => { look(everybody, v3(P().lamp)); return view(stage(-13, -2, 3.2), stage(-17, -2.6, 2.4), 1.2); }],
    [/./, (who) => who === 'hero' && places.telling() && !flag('vtell') && (places.dark() ? face(0.9) : glass())],
  ];
  const AFTER = [
    [/^He.s still here! Aeonstead/, () => { play('aeonstead', 'happy'); play('posy', 'cheer'); mood('posy', 'joy'); return group(['posy', 'aeonstead'], stage(-8, -3), { low: 0.6 }); }], [/^It didn.t burn anybody/, () => { mood('posy', 'joy'); return hold('posy'); }], [/^I.m not reading it, Shipwreck|^That.s what Cal wanted me to say/, () => { mood('juno', 'joy'); }], [/^I can hear him singing it/, () => { mood('juno', 'happy'); }],
    [/^Rhona is looking at the collar/, () => { pose('rhona', 'defeat'); return group(['rhona'], front('rhona', 0.25, true), { secs: 0, low: 0.9, pitch: 4 }); }], [/^It says… “Dandelion”/, () => { pose('rhona', 'offer'); mood('rhona', 'shock'); return group(['rhona'], front('rhona', -0.3), { low: 0.5 }); }], [/^People called me the Lioness before/, () => { pose('rhona', null); mood('rhona', 'happy'); }], [/^She tries to laugh/, () => { mood('rhona', 'sad'); return group(['rhona'], front('rhona', 0.3), { low: 0.6 }); }],
    [/^I.ve written it down\. Stand still/, () => { mood('posy', 'happy'); places.pin(); return group(['posy', 'rhona'], stage(-4, -4), { secs: 0, low: 0.6 }); }],
    [/^The caravan comes in at midnight/, () => places.caravan('road')], [/^The woman driving the first cart/, () => places.caravan('driver')], [/^They all saw the light/, () => places.caravan('walkers')], [/^The smallest one walks right up|^So you tell it again/, () => places.caravan('ring')],
    [/^Hello, \w+!$/, () => { mood('posy', 'joy'); }], [/^But when you TELL it a story/, () => { mood('posy', 'joy'); }], [/^So I.m going back there, to sit/, () => { mood('rhona', 'happy'); }], [/^They.d better\. I.m told/, () => { play('rhona', 'laugh'); }], [/^You find out who owns that candle/, () => { mood('rhona', 'fierce'); }],
    [/^That.s ME! That.s my name/, () => { mood('juno', 'shock'); }], [/^It.s a postcard, with a heron|^“Juno\. If you are reading this|^“I have gone to find the candle|^“You will follow me\. So wear/, () => { const j = where('juno'), n = live('juno'); if (n) look('juno', { x: j.x + Math.sin(n.root.rotation.y) * 0.5, y: j.y + 1, z: j.z + Math.cos(n.root.rotation.y) * 0.5 }); mood('juno', 'sad'); return hold('juno'); }], [/^…I AM wearing a scarf/, () => { look('juno', null); mood('juno', 'happy'); }],
    // ---- the last morning
    [/^The whole town has come down/, () => view(...places.harbour(), 0)], [/^Nothing happens\. Nobody laughs at him/, () => { look(['noor', 'tully', 'crispin', 'finch', 'posy', 'juno'], up(where('brack'), 1)); return view(...places.harbour(), 1.2); }], [/^The Tidewife\.$/, (who) => { mood('brack', 'shock'); }], [/^That.s HER\. When the tide turned/, () => { mood('brack', 'happy'); }], [/^You wait for it to fall straight out of his|^It doesn.t fall out|^He takes off his hat/, () => { const b = where('brack'); const tall = (G.camera?.aspect || 1.6) < 1; return view(up(b, tall ? 0.85 : 1.15), { x: b.x - 3.4, y: b.y + 1.8, z: b.z + 0.9 }, 0.9, 'brack'); }], [/^There she is\. …Only sixty/, () => { mood('brack', 'joy'); }], [/^Then something cold runs over your boots/, () => { look('hero', null); }],
    [/^Twenty-two children, who have never/, () => places.children()], [/^The old boat creaks/, () => places.afloat()], [/^Then the water slides away/, () => view(...places.harbour(), 1.4)],
  ];
  LINES.splice(-1, 0, ...AFTER);
  const lines = make ? make({ t, places, mark, mood, play, pose, look, walk, enter, view, group, close, hold, later, front, where, pt, up, live, rig, SIZE, poses }) : LINES;

  /** A few steps in front of somebody, a little to one side. They turn your way for it and bow their head over what they hold, so that the lens knows where their front will be. */
  function front(id, side = 0, cut = false) { const p = where(id), me = where('hero'); if (!p || !me) return p; const a = Math.atan2(me.x - p.x, me.z - p.z), b = a + side; look(id, { x: p.x + Math.sin(a) * 1.4, y: p.y + 0.9, z: p.z + Math.cos(a) * 1.4 }); const n = live(id); if (cut && n?.root) { n.root.rotation.y = a; n.turn = 0; n.round = false; } return { x: p.x + Math.sin(b) * 3, z: p.z + Math.cos(b) * 3 }; }
  /** Your face as you tell it, from in front and a little to one side. */
  function face(secs) { const l = v3(P().lamp), s = where('hero'); if (l && s) look('hero', { x: l.x, y: s.y + 3.4, z: l.z }); return group(['hero'], stage(0.4, -3.4), { secs, low: 0.75, near: 1.5 }); }
  function bookShot() { const b = v3(P().firstBook), r = v3(P().room); return b && r && view(up(b, 0.02), { x: b.x + (r.x - b.x) * 0.38, y: b.y + 0.55, z: b.z + (r.z - b.z) * 0.38 }, 0.9); }
  /** Something a moment later, by the clock of the game. */
  function later(secs, fn) { const w = G.ui?.wait?.(secs); if (w?.then) w.then(() => t.busy() && fn()); else fn(); }
  /** One foot on the board, then the other, then neither. */
  function spill() {
    const a = rig('juno'), n = live('juno'); mood('juno', 'shock'); if (!a?.bones || !n) return; a.play('fall'); const b = a.bones.board, rest = b && a.rest?.get(b)?.p; if (!rest) { pose('juno', 'sit'); return; }
    const g = P().slipGate, to = Math.atan2(g.x + 7 - n.at.x, g.z - n.at.z), ry = n.root.rotation.y, turn = a.rest.get(b).r, x0 = rest.x, z0 = rest.z, y0 = turn.y; let s = 0; a.setBoard(false); poses.juno = 'sit'; a.play('sit'); turn.y = to - ry;
    n.drive = (dt) => { s += dt; const d = 6 * s * s; a.boardK = 1.3; rest.x = x0 + Math.sin(to - ry) * d; rest.z = z0 + Math.cos(to - ry) * d; if (s > 1.4) { rest.x = x0; rest.z = z0; turn.y = y0; a.boardK = 0; n.drive = null; } }; sfx('step_sand', { vol: 0.5 });
  }

  return {
    LINES: lines, marks, poses, mark, pose, mood, play, look, walk, enter, clear, view, group, close, later, where, pt, stage, up, live, rig,
    at: (id, p) => marks[id] || p,
    async onLine(text, w) {
      if (w && !(places.cues && given.has(w))) mood(w, null); /* unless the stage direction just before it gave them this face for it */ const was = [...eyes].filter((id) => !places.cues || !fresh.has(id)); fresh = new Set();      // a look lasts as long as the line it goes with; where places.cues is set, one that a stage direction gave lasts through the line that follows it
      for (const id in poses) { const a = rig(id); if (a && a.cur?.name !== poses[id] && !live(id)?.drive) a.play(poses[id]); }
      const m = lines.find(([re]) => re.test(text)), kept = m ? !!(await m[1](w)) : false; given = new Set(); for (const id of was) if (!fresh.has(id)) look(id, null); fresh = new Set();
      if (kept || !w || w === 'hero') return kept; return close(w);
    },
  };
}
