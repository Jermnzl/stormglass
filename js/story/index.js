// Chapter one, Gannet's Rest: beats, objectives, the people and things you can walk up to, and the scenes between them.
// How a story is told, and what main.js gets from it and gives to it, is written at the top of teller.js.
//
// Two more BUS events of this chapter
//   'story:strike'          the Lull has just been struck out          'story:stone-blank' {index:4}
// and one more optional hook: G.world.stoneBlank(4)   wipe the carving from stone five
import * as SCRIPT from './script.js';
import { createTeller } from './teller.js';
import { harbour, withHome, BEATS as TWO, SAFE as SAFE2 } from './two.js';
import { BEATS as THREE, SAFE as SAFE3 } from './crossing.js';

const { STONES, STONE_BLANK, LOOKS, CARDS, SCENES } = SCRIPT;
export const BEATS = ['start', 'oath', 'juno1', 'cloak', 'sable', 'maro', 'forgot', 'caldis', 'end'];
const STARTERS = ['drumlin', 'tollkin', 'stokit'];
const STOCK = ['chime', 'brasschime', 'salve', 'strongsalve', 'wakebell', 'honeycomb', 'sootbalm', 'earthwire', 'sweetwater', 'smellingsalt', 'tapspoon', 'gullfeather', 'saltpouch', 'aspectpin'];
/** Worth a save the moment they go up. */
const SAFE = ['juno1', 'cloak', 'sable', 'maro', 'called', 'metCaldis', 'caldis', 'end'];

export function createStory(G) {
  const book = { ...withHome(SCRIPT), region: 'isle', beats: [...BEATS, ...TWO, ...THREE], objective };      // once you have sailed, home has news of its own
  const t = createTeller(G, book), { flag, has, list, ui, P, v3, off, npcAt, sfx, music, say, talk, scene, shot, two, toast, setTime, setWeather, refresh, goal, giveItem, heal, battle, duel, chat, add, trig, arm } = t;
  let gone = false;
  /** Before anything else they are both bent over you on the cobbles. */
  const waking = { oda: () => off(P().spawn, 0.75, 1.45), kid: () => off(P().spawn, -0.55, 1.2) };

  /* ---------------------------------------------------------------- the nine beats */
  const beats = {
    async start() {
      await ui().fade(1, 0); setTime(7.5); setWeather('clear'); music(null); G.audio?.ambience?.('storm');
      await talk('storm'); await ui().dialogue.close?.();
      G.audio?.ambience?.(null); await talk('quiet'); await ui().dialogue.close?.();
      await ui().card(CARDS.start);
      G.audio?.ambience?.('isle'); music('town');
      await two(waking.oda(), 0, waking.kid());
      await ui().fade(0, 1.4);
      await talk('wake'); await ui().dialogue.close?.();
      await ui().fade(1, 0.5); flag('start', true); await G.cutscene?.(null); await ui().wait?.(0.5); await ui().fade(0, 0.7);      // the two of them go on ahead while your eyes are shut
    },
    async oath() {
      two(npcAt('oda', 'odaYard'));
      await talk('oath1'); sfx('knock');
      await ui().dialogue.close?.();
      const id = await (ui().pickOmen ? ui().pickOmen(STARTERS) : 'drumlin');
      flag('took_' + id, true); await G.giveOmen?.(id, 5);
      await talk('oath' + id[0].toUpperCase() + id.slice(1));   // scenes are keyed by id: the names on show may change
      G.playerAnim?.('sit'); two(npcAt('oda', 'odaYard'), 0.9);
      await talk('oath2'); await ui().dialogue.close?.();
      await giveItem('chime', 8); await giveItem('salve', 3);
      await talk('oath3'); await ui().dialogue.close?.();
      toast('ledger', {}, 'ledger'); G.playerAnim?.('idle'); flag('oath', true);
    },
    async juno1(again) {
      const j = npcAt('juno', 'townGate'); two(j);
      if (!flag('metJuno')) { await talk('juno1'); flag('metJuno', true); }
      if ((await talk('juno1Ask')) === 'later') { arm('juno1'); return; }
      const r = await battle('juno1', j);
      await talk(r === 'win' ? 'juno1Win' : 'juno1Loss'); await heal();
      await talk('juno1After'); await ui().dialogue.close?.();
      await giveItem('salve', 2); await giveItem('tapspoon', 1);
      flag('juno1', true); G.world?.setGate?.('town', true); sfx('gate'); toast('gate', {}, 'gate');
    },
    async bett() {
      await ui().fade(1, 0.35); const b = npcAt('salvor', 'wreck', -5, 4), at = { x: b.x - 2.1, y: b.y, z: b.z + 0.5 }; G.movePlayer?.(at, Math.atan2(b.x - at.x, b.z - at.z)); two(b, 0); await ui().fade(0, 0.35);
      await talk('bettStop'); await talk('healHelp'); await talk('bettGift'); await ui().dialogue.close?.(); await giveItem('salve', 2);
      flag('toldHeal', true); await talk('bettShip');
    },
    async bettCharm() {
      await ui().fade(1, 0.35); const b = npcAt('salvor', 'wreck', -5, 4), at = { x: b.x - 2.1, y: b.y, z: b.z + 0.5 }; G.movePlayer?.(at, Math.atan2(b.x - at.x, b.z - at.z)); two(b, 0); await ui().fade(0, 0.35);
      await talk('bettCharm'); await ui().dialogue.close?.(); await giveItem('saltpouch', 1); flag('toldCharm', true);
      await talk((await ui().menu?.hold?.('saltpouch')) ? 'bettCharmOn' : 'bettCharmOff'); await talk('bettCharmMore');
    },
    async cloak() {
      sfx('chest'); await talk('cloak'); G.playerAnim?.('cheer');
      flag('cloak', true); await ui().dialogue.close?.(); toast('glide', {}, 'cloak');
      await talk('cloakPage');
    },
    async sable() {
      setTime(Math.max(G.state.time ?? 0, 17.5)); setWeather('fog'); music('night');
      two(npcAt('sable', 'shrine'));
      if (!flag('metSable')) { await talk('sable'); flag('metSable', true); } else await talk('sableAgain');
      const r = await battle('sable', npcAt('sable', 'shrine'));
      if (r !== 'win') { await talk('sableLoss'); await heal(); arm('sable'); return; }
      await say(SCENES.sableWin.slice(0, -1)); await ui().dialogue.close?.();
      const her = v3(npcAt('sable', 'shrine')); gone = true;      // she makes her exit along the cliff; you watch her go, then count the splashes
      shot({ x: her.x + 9, y: her.y + 0.9, z: her.z }, { x: her.x - 3.4, y: her.y - 0.2, z: her.z + 0.9 }, 0.7); await ui().wait?.(3);
      await say(SCENES.sableWin.slice(-1)); await heal(); setWeather('squall'); setTime(20);
      flag('sable', true); gone = false; G.world?.setGate?.('saltlight', true); music('route');
    },
    async maro() {
      if (!flag('sable')) return void (await talk('doorShut'));
      if (!flag('metMaro')) {
        two(P().arenaFoe || P().arena);
        await talk('doorOpen'); await talk('maro'); flag('metMaro', true);
      } else await talk('maroAgain');
      if ((await talk('maroAsk')) !== 'fight') return;
      const r = await battle('maro', P().arenaFoe);
      if (r !== 'win') { await talk('maroLoss'); await heal(); return; }
      flag('maro', true); await talk('maroWin'); await beats.forgot();
    },
    async forgot() {
      let id; do id = await talk('lever'); while (id !== 'light');
      G.playerAnim?.('ring'); await ui().dialogue.close?.();
      const a = v3(P().arena) || v3(P().saltlightDoor);
      const lamp = v3(P().saltlightDoor);
      sfx('lever'); if (a && lamp) await shot({ ...lamp, y: lamp.y + 24 }, { ...off(a, -4, -5), y: a.y - 0.6 }, 1.6);
      G.world?.setBeacon?.(true); sfx('beacon'); await ui().wait?.(1.7); setWeather('clear'); setTime(4.6);
      if (a) shot({ x: a.x, y: a.y - 6, z: a.z + 60 }, { x: a.x, y: a.y + 5, z: a.z - 6 }, 3.5);
      await talk('lit');
      music(null); G.audio?.ambience?.(null); await ui().dialogue.close?.();
      if (a) { // the only time anybody saw it: between the eleventh wave and the twelfth
        const q = { x: a.x + 6, y: -4, z: a.z + 104, ry: Math.PI, size: 14, how: 'burn' }, tall = (G.camera?.aspect || 1.6) < 1; shot({ x: q.x, y: q.y + (tall ? 24 : 34), z: q.z }, { x: a.x - 1, y: a.y + 3.4, z: a.z - 5 }, 2.2, true); sfx('wave', { vol: 1 }); G.bus.emit('shake', { amount: 0.4, secs: 3 });
        if (await t.far.show('lull', q)) { await ui().wait?.(3.6); await talk('lull'); await ui().dialogue.close?.(); sfx('beacon'); t.far.hide('lull'); await ui().wait?.(4.4); await talk('lullGone'); await ui().dialogue.close?.(); }
      }
      sfx('wave', { vol: 1 }); await talk('twelve'); await ui().dialogue.close?.();
      G.bus.emit('story:strike'); await ui().menu.strike?.({ said: flag('said') });
      flag('forgot', true); blankStone(); music('forgot');
      two(P().arenaFoe || a, 1); G.audio?.ambience?.('isle');
      await talk('struck'); setTime(6.2); await heal(); await giveItem('lastwick', 1);
    },
    async odaForgot() {
      if (askCount() < 3) { await talk('odaForgotEarly'); await ui().dialogue.close?.(); return void (await t.tend()); }
      two(npcAt('oda', 'odaYard'));
      await talk('odaForgot'); await ui().dialogue.close?.();
      sfx('bells'); G.bus.emit('shake', { amount: 0.4, secs: 1.6 }); setTime(19.5); music('night');
      flag('called', true); await talk('bells'); await beats.goUp();
    },
    async goUp() {
      if ((await talk('bellsAsk')) !== 'go') return;
      await ui().dialogue.close?.(); await heal(); await ui().fade(1, 0.7);
      const a = v3(P().arena); if (a) G.movePlayer?.(a, a.ry);
      await beats.caldis();
    },
    async caldis() {
      setTime(21); setWeather('clear'); music(null);
      flag('arrived', true); G.bus.emit('story:refresh');
      const a = v3(P().arena), f = v3(P().arenaFoe) || a;
      if (!flag('metCaldis')) {
        if (f) await shot({ ...f, y: f.y + 1.6 }, off(a, 2.6, -4.6), 0);      // the whole heron, and him under it, above the words
        await ui().fade(0, 0.8); sfx('halcyr'); G.audio?.cry?.('halcyr');
        await talk('caldis'); two(f);
        await talk('caldis2'); flag('metCaldis', true);
      } else { await ui().fade(0, 0.5); await talk('caldisAgain'); }
      for (;;) {
        const r = await battle('caldis', f);
        if (r === 'win') break;
        await talk('caldisLoss'); await heal();
        if ((await talk('caldisLossAsk')) !== 'fight') return;
      }
      two(f, 0.6); await talk('caldisWin'); await ui().dialogue.close?.();
      flag('caldis', true); G.bus.emit('story:refresh'); G.audio?.cry?.('halcyr');
      two(npcAt('junoTop', 'arena', -1.3, 2.6)); await talk('caldisGone'); await beats.end();
    },
    async end() {
      await ui().dialogue.close?.(); await heal(); await ui().fade(1, 1.2); music('forgot');
      await ui().card(CARDS.end); setTime(7); setWeather('clear'); flag('end', true); music('town');
      await ui().fade(0, 1.4);
    },
  };
  const askCount = () => ['Fisher', 'Kid', 'Gran', 'Salvor'].filter((k) => flag('asked' + k)).length;
  const blankStone = () => { G.world?.stoneBlank?.(4); G.bus.emit('story:stone-blank', { index: 4 }); };

  /* ---------------------------------------------------------------- townsfolk */
  const askLull = async (who, Key) => { await talk('ask' + Key); flag('asked' + Key, true); };
  const people = {
    async oda() {
      if (!flag('oath')) return beats.oath();
      if (flag('forgot') && !flag('called')) return beats.odaForgot();
      if (flag('called') && !flag('caldis')) return beats.goUp();
      if (await t.trade([[4, 'chime', 6], [8, 'brasschime', 4], [12, 'deepchime', 1]], 'shards')) return;
      await chat('oda');
      if ((await talk('heal')) === 'heal') { await ui().dialogue.close?.(); await heal(); toast('heal', {}, 'salve'); await talk('healed'); }
    },
    async juno() {
      if (flag('oath') && !flag('juno1')) return beats.juno1();
      if (flag('arrived') && !flag('caldis')) return beats.caldis();
      await chat('juno');
      if (flag('end') && (await talk('junoRematch')) === 'fight') await duel('juno2', null, 'junoRematchWin', 'junoRematchLoss');
    },
    async maro() {
      if (!flag('maro')) return beats.maro();
      if (!flag('forgot')) return beats.forgot();
      await chat('maro');
      if (flag('end') && (await talk('maroRematch')) === 'fight') await duel('maro2', null, 'maroRematchWin', 'maroRematchLoss');
    },
    async sable() { await beats.sable(); },
    async caldis() { if (jetty.cal()) return t.chat('caldis'); await beats.caldis(); },
    async kid() { if (flag('forgot') && !flag('askedKid')) return askLull('kid', 'Kid'); await chat('kid'); },
    async fisher() {
      if (flag('forgot') && !flag('askedFisher')) return askLull('fisher', 'Fisher');
      await chat('fisher');
      if (flag('juno1') && !G.state.beaten?.fisher && (await talk('fisherAsk')) === 'fight') await duel('fisher', null, 'fisherWin', 'fisherLoss');
    },
    async gran() {
      if (flag('granBell') && !flag('errandDone')) {
        await talk(flag('forgot') ? 'bellBackAfter' : 'bellBack'); flag('errandDone', true); await ui().dialogue.close?.(); if (flag('forgot')) sfx('bell'); await giveItem('broth', 2);
        if (!flag('forgot') || flag('askedGran')) return;
      }
      if (flag('forgot') && !flag('askedGran')) return askLull('gran', 'Gran');
      await chat('gran');
      if (flag('oath') && !flag('errand') && !flag('errandDone')) await talk('bellLost');
    },
    async salvor() {
      if (flag('forgot') && !flag('askedSalvor')) return askLull('salvor', 'Salvor');
      const first = flag('end') && !flag('boot');
      await chat('salvor');
      if (first) { await ui().dialogue.close?.(); return void (await giveItem('gullfeather', 1)); }
      if (!flag('oath')) return;
      let pick = await talk('shop'); if (pick === 'heal') { await talk('healHelp'); pick = await talk('shop'); } if (pick === 'heal') await talk('healHelp');
      if (pick === 'buy') { await ui().dialogue.close?.(); if ((await ui().menu.shop?.(STOCK, { who: 'salvor' })) !== 0) await talk('shopDone'); }
      else if (pick === 'fight') await duel('salvor', 'salvorFight', 'salvorWin', 'salvorLoss');
    },
  };

  /* ---------------------------------------------------------------- things */
  const things = {
    async locker() { if (flag('start') && !flag('oath')) return beats.oath(); await say(LOOKS.locker.find((l) => has(l.if)).says); },
    async lullBell() { await say(LOOKS.lullBell.find((l) => has(l.if)).says); },
    async granBell() { sfx('bell'); await talk('bellFound'); flag('granBell', true); flag('errand', true); },
    async cloak() { await beats.cloak(); },
    async door() { await people.maro(); },
    async stone(e) {
      const i = e.index, gone = flag('forgot') && !flag('odaTold');
      if (gone && i === 4) return say(STONE_BLANK);
      sfx('stone');
      for (const line of STONES[i][gone ? 'gap' : 'text']) await say([[null, line]]);
      if (!list('stones').includes(i)) {
        list('stones').push(i); await ui().dialogue.close?.(); toast('stone', { n: list('stones').length, of: 5 }, 'stone'); G.setFlag?.('stone' + (i + 1));
        if (!gone && list('stones').length === 5) { await talk('allStones'); await ui().dialogue.close?.(); await giveItem('aspectpin', 1); }
      }
    },
  };

  const jetty = harbour(t, people, things);       // Captain Finch, the boat to chapter two, and what home says once you have been there

  /* ---------------------------------------------------------------- the list of everything you can walk up to */
  const awake = () => flag('start');
  const upTop = () => flag('arrived') && !flag('caldis');
  const npc = (id, at, more) => t.npc(id, at, { act: people[id], ...more });

  const oda = npc('oda', () => (awake() ? npcAt('oda', 'odaYard', 0.8, 0.4) : waking.oda()), { marker: () => (!flag('oath') || (flag('forgot') && askCount() >= 3 && !flag('called')) ? 'story' : null) });
  Object.defineProperty(oda, 'prompt', { enumerable: true, get: () => (flag('oath') ? 'Talk to Oda. She mends omens' : 'Talk to Oda') });
  npc('kid', () => (awake() ? npcAt('kid', 'spawn', 3, -2) : waking.kid()), { marker: () => (flag('forgot') && !flag('askedKid') ? 'ask' : null) });
  npc('fisher', () => npcAt('fisher', 'spawn', -6, 4), { marker: () => (flag('forgot') && !flag('askedFisher') ? 'ask' : null) });
  npc('gran', () => npcAt('gran', 'odaYard', -7, 3), { marker: () => (flag('forgot') && !flag('askedGran') ? 'ask' : flag('granBell') && !flag('errandDone') ? 'errand' : null) });
  npc('salvor', () => npcAt('salvor', 'wreck', -5, 4), { marker: () => (flag('forgot') && !flag('askedSalvor') ? 'ask' : null) });
  npc('juno', () => jetty.juno() || (flag('arrived') && !flag('end') ? off(P().arena, -1.3, 2.6) : npcAt('juno', 'townGate')), { visible: () => awake() && (!flag('vsail') || flag('vend')) && !jetty.away(), marker: () => (flag('oath') && !flag('juno1') ? 'story' : null) });       // she sails with you, and comes home when it is over
  npc('sable', () => npcAt('sable', 'shrine', 0, 1.6), { visible: () => flag('cloak') && !flag('sable') && !gone, exit: 'leap', way: 1.55, marker: () => 'story' });
  npc('maro', () => v3(P().arenaFoe) || npcAt('maro', 'arena'), { visible: () => flag('sable') && (!flag('arrived') || flag('end')), marker: () => (!flag('forgot') ? 'story' : null) });
  npc('caldis', () => jetty.cal() || v3(P().arenaFoe) || off(P().arena, 0, 6), { visible: () => upTop() || !!jetty.cal(), exit: 'fly', marker: () => (upTop() ? 'story' : null) });
  add({ id: 'halcyr', kind: 'omen', omen: 'halcyr', enter: 'sky', exit: 'fly', radius: 0, prompt: null, at: () => off(P().arenaFoe || P().arena, 0, -4.2), face: () => P().arena, visible: upTop });

  add({ id: 'locker', kind: 'locker', prompt: 'Knock on the locker', at: () => v3(P().locker), done: () => flag('oath'), marker: () => null, act: things.locker, visible: awake });
  add({ id: 'lullBell', kind: 'bell', prompt: 'Read the bell', at: () => v3(P().lullBell) || off(P().odaYard, 2.6, -1.4), done: () => flag('forgot'), act: things.lullBell });
  add({ id: 'granBell', kind: 'bell', prompt: 'Pick up the hand-bell', at: () => v3(P().seaCave), visible: () => !flag('granBell'), act: things.granBell });
  add({ id: 'cloakChest', kind: 'cloak', prompt: 'Open the captain’s chest', at: () => v3(P().cloakChest), visible: () => true, done: () => flag('cloak'), marker: () => (flag('juno1') && !flag('cloak') ? 'story' : null), act: things.cloak });
  add({ id: 'door', kind: 'door', prompt: 'Knock at Saltlight', at: () => v3(P().saltlightDoor), visible: () => !flag('metMaro'), act: things.door });
  for (let i = 0; i < 5; i++) add({ id: 'stone' + (i + 1), kind: 'stone', index: i, prompt: 'Read the stone', at: () => v3(P().stones?.[i]), done: () => list('stones').includes(i), blank: () => i === 4 && flag('forgot') && !flag('odaTold'), act: things.stone });
  t.shards(); t.chests();
  // walk-into triggers for the story's own entrances
  trig('juno1', () => v3(P().townGate), 5, () => flag('oath') && !flag('juno1'), () => beats.juno1());
  trig('bett', () => npcAt('salvor', 'wreck', -5, 4), 24, () => flag('juno1') && !flag('toldHeal') && !flag('cloak'), () => beats.bett());
  const outside = () => { const a = v3(P().cloakChest), b = G.player?.pos; return !a || !b || Math.hypot(a.x - b.x, a.z - b.z) > 9; };   // never while you are still in the wreck
  trig('bettCharm', () => npcAt('salvor', 'wreck', -5, 4), 24, () => flag('cloak') && !flag('toldCharm') && !flag('sable') && outside(), () => beats.bettCharm());
  trig('sable', () => v3(P().shrine), 6, () => flag('cloak') && !flag('sable'), () => beats.sable());
  trig('caldis', () => v3(P().arena), 8, () => flag('called') && !flag('arrived'), async () => { await ui().fade(1, 0.5); await beats.caldis(); });

  /* ---------------------------------------------------------------- objectives */
  function objective() {
    if (flag('end')) return jetty.objective();
    if (flag('caldis')) return goal('caldis', P().spawn);
    if (flag('called')) return goal('forgotUp', P().arena);
    if (flag('forgot')) { const n = askCount(); return n < 3 ? goal('forgotAsk', P().odaYard, { n, of: 3 }) : goal('forgotOda', P().odaYard); }
    if (flag('maro')) return goal('maro', P().arenaFoe || P().arena);
    if (flag('sable')) return goal('sable', P().saltlightDoor);
    if (flag('cloak')) return goal('cloak', P().shrine);
    if (flag('juno1')) return goal('juno1', P().cloakChest || P().wreck);
    if (flag('oath')) return goal('oath', P().townGate);
    return goal('start', P().odaYard);
  }

  /** Put the world back the way the flags say it should be (after loading, or after a debug jump). */
  function sync() {
    t.moved();
    if (flag('juno1')) G.world?.setGate?.('town', true);
    if (flag('sable')) G.world?.setGate?.('saltlight', true);
    G.world?.setBeacon?.(flag('forgot')); if (flag('forgot') && !flag('odaTold')) blankStone();
    if (G.state.time != null) G.world?.setTime?.(G.state.time);
    if (G.state.weather) G.world?.setWeather?.(G.state.weather);
    refresh();
  }
  async function start() {
    if (!flag('start')) { G.world?.setBeacon?.(false); return scene(beats.start); }
    sync();
    if (flag('caldis') && !flag('end')) return scene(beats.end);
    t.settle([['juno1', 'metJuno'], ['sable', 'metSable']]);
    await ui().fade(0, 0.8);
  }

  return t.story({ start, sync, safe: [...SAFE, ...SAFE2, ...SAFE3] });
}
