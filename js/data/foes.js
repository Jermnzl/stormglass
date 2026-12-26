// Who stands against you, and with what.
// Levels are what somebody arriving on time meets. par: the best level they expect you to bring; past it they rise with you by
// four levels in five, `rise` at most, so wandering the island helps without making the fight a formality. Short of it they ease off:
// `steep` levels for each one missing (two on the isle, 1.2 in the desert), down to SINK plus the foe's own `sink`. In story mode nobody
// rises, and they ease off further. The biggest step in a starter's life is its first change of shape, so Maro eases off fastest.
// starter = the omen the player chose. Juno takes one that is neutral against it.
// sharp: thinks a turn ahead on Normal too (on Hard everybody does, in Story nobody).

import { OMENS, makeMon } from './omens.js';

export const JUNO_PICK = { drumlin: 'stokit', tollkin: 'drumlin', stokit: 'drumlin' };
const GROWN = { drumlin: 'gorrumble', tollkin: 'knellhulk', stokit: 'hearthgar' };
const FINAL = { drumlin: 'thundermoor', tollkin: 'steepletide', stokit: 'grimforge' };

/** What the great ones do in a boss battle. every: turns between one signature move and the next, before and after the half-way line. */
export const BOSSES = {
  halcyr: { signature: 'halcyonfall', every: [5, 4], weather: ['glassfall', 6], enter: '{x} comes down out of the storm.',
    phase: '{x} screams, and the cracks in its wings open like shutters.', fall: '{x} folds its broken wings.' },
  glarion: { signature: 'noonswallow', every: [5, 4], weather: ['glare', 6], enter: '{x} gets up, and its ribs are full of light.',
    phase: '{x} roars, and it is noon. All twelve petals of its mane come loose and turn to look for you.', fall: '{x} lies down, and puts its head on its paws.' },
};
/** A move that takes a turn to gather says what is coming, and what to do about it. at: the share of its vigor that spoils it. */
export const GATHER = {
  halcyonfall: { says: ['{x} lifts its cracked wings. Every drop of rain stops where it is.', 'Light is running down the cracks. One hard blow, before the sky falls, might break its hold.'],
    crack: 'A crack runs the length of {x}\'s wing. Half the light goes out!', at: 0.1 },
  noonswallow: { says: ['{x} breathes in, and all the light goes with it. It is getting very dark.', 'Next turn it all comes out. One hard blow now, while the petals are lined up, would send half of it wide.'],
    crack: 'A petal is knocked out of line. Half the light will go wide!', at: 0.14 },
};

/** team(ctx) -> [omen, level, opts]. opts as for makeMon, and ace (sent out last), only: {move: n} (it has just n uses left of that, so that nobody mends for ever). ctx = {starter, pick (Juno's omen), grown, final (its later forms), hard, story} */
export const FOES = {
  juno1: {
    name: 'Juno', human: 'juno', kind: 'duel', telling: null, salt: 120,
    intro: 'Juno plants her feet in the gateway. "Best of friends after. Not during."',
    // the stove shrugs off both of hers, so against it she has had her pick up since dawn; otherwise it has not learnt its third trick yet
    team: ({ starter, pick, story, hard }) => [
      ['gullrag', hard ? 3 : 2, { temper: 'skittish' }],
      [pick, { drumlin: story ? 2 : 3, tollkin: 3, stokit: 4 }[starter] + (hard ? 1 : 0), { ace: true, temper: hard ? 'headlong' : 'plain', ...(starter !== 'stokit' && { moves: ['ram', pick === 'stokit' ? 'cindercough' : 'sparkstep'] }) }],
    ],
  },
  sable: {
    name: 'Sable', human: 'sable', kind: 'duel', telling: 'dark', salt: 260, weather: 'fog', par: 11, rise: 3,
    intro: 'Sable bows to an audience that is not there. "Do try to be memorable. So little is, lately."',
    team: ({ starter }) => [
      ['nettlewick', starter === 'tollkin' ? 10 : 11, { temper: 'watchful' }], // both of hers are what a bell fears most
      ['sulkie', starter === 'tollkin' ? 11 : 12, { ace: true, temper: 'spoiling' }],
    ],
    bag: { normal: { salve: 1 }, hard: { salve: 1 } },
  },
  maro: {
    name: 'Maro', human: 'maro', kind: 'duel', telling: 'bright', salt: 520, weather: null, par: 13, rise: 2, sink: 5, steep: 2.5,
    intro: 'Maro sets his lantern down as if it weighs more than he does. "Right. Show me you can carry this."',
    // a drowned bell is the one thing an anchor has no answer to: against that he has had his up a little longer
    team: ({ starter, story, hard }) => [
      ['fulgrub', 15, { temper: 'brooding', charm: story ? null : 'hagstone' }],
      ['cairnling', hard || story ? 15 : 16, { temper: 'dogged', charm: 'hagstone', moves: ['cairntoss', 'toll', 'standingstone', 'aftersound'] }],
      ['anchorite', { drumlin: 18, tollkin: 20, stokit: 17 }[starter] - (hard ? 1 : story ? 2 : 0), { ace: true, temper: 'bullish', charm: 'hagstone', moves: ['anchordrop', 'brinelash', 'plating', 'drownedwhisper'] }],
    ],
    bag: { normal: { strongsalve: 1 }, hard: { strongsalve: 1 } },
  },
  caldis: {
    name: 'Caldis', human: 'caldis', kind: 'boss', telling: 'dark', salt: 0, par: 16, rise: 2, sink: 2, steep: 2.6,
    intro: 'Caldis does not raise his voice. "I am sorry. She remembers what this light has forgotten."',
    team: ({ story, hard }) => [
      ['halcyr', story ? 16 : 19, { ace: true, temper: 'brooding', hpScale: story ? 2.6 : 3.1, moves: ['gustwheel', 'prismlance', 'forkcall', 'halcyonfall'] }],
    ],
  },
  juno2: {
    name: 'Juno', human: 'juno', kind: 'duel', telling: 'bright', salt: 320, rematch: 15,
    intro: 'Juno cracks her knuckles. "He got away. So I practise. So you practise. Come on."',
    // she has been thinking about how to beat yours
    team: ({ starter, grown, hard }) => [
      ['gullrag', 14, { temper: 'headlong', charm: 'gullfeather' }],
      [starter === 'tollkin' ? 'cairnling' : starter === 'drumlin' && hard ? 'sulkie' : 'gorselope', 14, { temper: 'bullish', charm: hard && starter !== 'tollkin' ? 'coffinnail' : null }],
      ['fulgrub', 14, { temper: 'feverish' }],
      [grown, 16, { ace: true, temper: 'plain', charm: 'lastwick' }],
    ],
    bag: { normal: { strongsalve: 1 }, hard: { strongsalve: 2 } },
  },
  maro2: {
    name: 'Maro', human: 'maro', kind: 'duel', telling: 'bright', salt: 420, rematch: 16, tempo: [1.6, 2.2, 2.4], weather: 'glare', // the lamp is lit now, right overhead
    intro: 'Maro looks better rested, and somehow sadder. "Again? Good. I like the company up here."',
    team: ({ starter, story, hard }) => [
      starter === 'drumlin' && hard ? ['sulkie', 14, { temper: 'spoiling' }] : ['fulgrub', 14, { temper: 'brooding', charm: 'gullfeather' }],
      ['nettlewick', story ? 12 : 14, { temper: 'devout', moves: ['lampflare', 'goldengorse', 'pollenhex', 'featherfall'] }],
      ['cairnling', story ? 13 : 15, { temper: 'flinty', charm: 'hagstone', moves: ['cairntoss', 'toll', 'standingstone', 'aftersound'], only: { standingstone: 1 } }],
      ['anchorite', story ? 14 : 16, { ace: true, temper: 'bullish', charm: 'tidecord', moves: ['anchordrop', 'brinelash', 'plating', 'drownedwhisper'], only: { plating: 1 } }],
    ],
    bag: { normal: { strongsalve: 1 }, hard: { strongsalve: 1 } },
  },
  salvor: {
    name: 'Bett', human: 'salvor', kind: 'duel', telling: null, salt: 180, again: true,
    intro: 'Bett Crake wipes her hands on something worse. "Finders keepers. Winners keepers. Same rule."',
    team: () => [['cairnling', 11, { temper: 'dogged', moves: ['cairntoss', 'aftersound', 'standingstone'] }], ['fulgrub', 12, { ace: true, temper: 'plain', moves: ['shardspit', 'forkcall', 'nip'] }]],
  },
  fisher: {
    name: 'Hask', human: 'fisher', kind: 'duel', telling: null, salt: 150,
    intro: 'Hask Pellow reels in, unhurried. "Nothing biting today but me."',
    team: () => [['gullrag', 6, { temper: 'windblown' }], ['sulkie', 9, { ace: true, temper: 'plain', moves: ['nip', 'brinelash', 'sulk'] }]],
  },
  /* ---- chapter two, the Vitrine ---- */
  vjuno: {
    sharp: true, name: 'Juno', human: 'juno', kind: 'duel', telling: 'bright', salt: 420, par: 20, rise: 3, tempo: [2.3, 1.88, 2],
    intro: 'Juno shakes the sand out of her sleeves. "You had all that way to think about it. So did I."',
    // its shadow would swallow a bell whole, and she thinks that is cheating
    team: ({ starter, grown }) => [
      ['shroudsail', starter === 'drumlin' ? 21 : 20, { temper: 'spoiling', charm: 'gullfeather', moves: [starter === 'tollkin' ? 'scavenge' : 'longshadow', 'sailcut', 'stringtrap', 'loopdive'] }],
      ['harkhare', starter === 'tollkin' ? 20 : 21, { temper: 'bullish', charm: 'coffinnail', moves: ['forkkick', 'scavenge', 'sparkstep', 'drumroll'] }],
      [grown, { drumlin: 24, tollkin: 21, stokit: 22 }[starter], { ace: true, temper: 'plain', charm: starter === 'tollkin' ? null : 'aspectpin' }],
    ],
    bag: { hard: { strongsalve: 1 } },
  },
  vbrack: {
    name: 'Old Brack', human: 'brack', kind: 'duel', telling: null, salt: 260, par: 20, rise: 3, tempo: [1.3, 2.3, 2.35],
    intro: 'Old Brack gets one leg out of his boat, and then the other. "Mind the tide," he says. There is no tide.',
    team: ({ starter }) => [['tarryshell', { drumlin: 20, tollkin: 23, stokit: 21 }[starter], { temper: 'dogged', charm: 'hagstone', moves: ['cairntoss', 'slowquake', 'shardspit', 'turnglass'], only: { turnglass: 2 } }], ['anchorite', starter === 'drumlin' ? 22 : 23, { ace: true, temper: 'evenkeel', charm: 'aspectpin', moves: ['anchordrop', 'undertow', 'plating', 'brinelash'] }]],
  },
  vcrispin: {
    name: 'Ambrose', human: 'crispin', kind: 'duel', telling: null, salt: 280, again: true, par: 21, rise: 3, tempo: [1.5, 2.3, 2.5],
    intro: 'Ambrose Crake smooths both ends of his moustache. "I hear you fight like a wet cat. Show me the cat."',
    team: ({ starter }) => [['moltumble', starter === 'drumlin' ? 24 : 22, { temper: 'flinty', charm: 'burninglens', moves: ['slagbreath', 'rockslip', 'shardspit', 'stoke'], only: { stoke: 1 } }], ['jackalamp', starter === 'drumlin' ? 26 : 25, { ace: true, temper: 'plain', charm: 'pocketglass', moves: ['strayfire', 'drownedwhisper', 'scavenge', 'toothygrin'] }]],
  },
  vsable: {
    sharp: true, name: 'Sable', human: 'sable', kind: 'duel', telling: 'dark', salt: 560, par: 22, rise: 3, tempo: [2.4, 2.1, 2.3],
    intro: 'Sable spreads all nine coat-tails in front of the boxes. "Not one. You are not taking a single one."',
    // a bell suits her badly: both of her gloom omens eat it alive, so against the other two she has brought them on a little further
    team: ({ starter, story }) => [
      ['nettlewick', starter === 'stokit' ? 23 : 22, { grain: story ? 4 : 10, temper: 'feverish', charm: 'saltpouch', moves: ['lampflare', 'goldengorse', 'pollenhex', 'featherfall'], only: { pollenhex: 2 } }],
      ['mirrikin', 22, { grain: story ? 4 : 10, temper: 'headlong', charm: 'lastwick', moves: ['wrongface', 'drownedwhisper', 'shardspit', 'sulk'] }],
      ['murmaw', starter === 'tollkin' ? 24 : 26, { grain: story ? 4 : 10, ace: true, temper: 'spoiling', charm: 'coffinnail', moves: ['longshadow', 'undertow', 'drownedwhisper', 'borrowedskin'], only: { borrowedskin: 1 } }],
    ],
    bag: { hard: { strongsalve: 1 } },
  },
  vposy: {
    sharp: true, name: 'Posy', human: 'posy', kind: 'duel', telling: 'bright', salt: 900, weather: 'glare', par: 23, rise: 3, tempo: [2.3, 2.28, 2.25],
    intro: 'Posy reads the note on her sleeve. "Stand up straight. Smile. Do not hold back." She does all three.',
    // under her own lamp a sunbeam goes straight through a storm or a fire, and dark water drowns a bell, so she holds a little back
    team: ({ starter }) => [
      ['moltumble', starter === 'drumlin' ? 23 : 22, { temper: 'feverish', charm: 'burninglens', moves: ['slagbreath', starter === 'stokit' ? 'grateslam' : 'rockslip', 'shardfield', 'shardspit'] }],
      ['tesserwing', 23, { temper: 'feverish', charm: 'gullfeather', moves: ['stormfront', 'prismlance', 'forkcall', 'staticveil'] }],
      ['reflectre', 23, { temper: 'brooding', charm: 'hagstone', moves: [starter === 'tollkin' ? 'sunlance' : 'drownedwhisper', 'prismlance', 'wrongface', 'mirrorskin'] }],
      ['aeonstead', starter === 'tollkin' ? 24 : 25, { ace: true, temper: 'dogged', charm: starter === 'drumlin' ? 'aspectpin' : 'hagstone', moves: ['slowquake', starter === 'stokit' ? 'shardspit' : 'sunlance', 'turnglass', 'prismlance'], only: { turnglass: 2 } }],
    ],
    bag: { normal: { strongsalve: 1 }, hard: { cisternmud: 1 } },
  },
  vrhona: {
    sharp: true, name: 'Rhona', human: 'rhona', kind: 'boss', telling: 'dark', salt: 0, weather: 'dust', par: 24, rise: 3, tempo: [2.4, 1.9, 1.95],
    intro: 'Rhona laughs as if you had told her a good joke. "You are standing in front of a lion, cub. I do like you."',
    // a storm is what a glass lion likes least, and then bells: against them it holds on for longer. A forge has nothing it is afraid of, so there it holds back the sun
    team: ({ starter, story }) => [
      ['jackalamp', 25, { temper: 'windblown', charm: 'burninglens', moves: ['drownedwhisper', 'strayfire', 'longshadow', 'toothygrin'] }],
      ['harkhare', 25, { temper: 'headlong', charm: 'coffinnail', moves: ['forkkick', 'scavenge', 'thornrush', 'sparkstep'] }],
      ['glarion', story ? 25 : 26, { ace: true, temper: 'brooding', hpScale: (story ? 2.4 : 3) + { drumlin: 0.3, tollkin: 0.2, stokit: 0 }[starter], moves: ['slagbreath', 'prismlance', starter === 'stokit' ? 'kilnburst' : 'sunlance', 'noonswallow'] }],
    ],
  },
  vjuno2: {
    sharp: true, name: 'Juno', human: 'juno', kind: 'duel', telling: 'bright', salt: 640, rematch: 24, tempo: [2.2, 2, 2.15],
    intro: 'Juno has drawn a line in the sand. "New rule. If I win, you tell me I was always going to."',
    team: ({ starter, final }) => [
      ['shroudsail', 23, { temper: 'headlong', charm: 'gullfeather' }],
      ['harkhare', 23, { temper: 'skittish', charm: 'coffinnail' }],
      ['gorselope', 23, { temper: 'bullish' }],
      [final, starter === 'stokit' ? 26 : 25, { ace: true, temper: 'plain', charm: 'lastwick' }],
    ],
    bag: { normal: { strongsalve: 1 }, hard: { cisternmud: 1 } },
  },
  vsable2: {
    sharp: true, name: 'Sable', human: 'sable', kind: 'duel', telling: 'dark', salt: 640, rematch: 24, weather: 'fog', tempo: [2.4, 2, 2.2],
    intro: 'Sable counts her coat-tails. All nine are there. "I let you win, you know. That is how I tell it."',
    team: () => [
      ['nettlewick', 23, { temper: 'watchful', charm: 'saltpouch' }],
      ['jackalamp', 23, { temper: 'windblown' }],
      ['reflectre', 24, { temper: 'brooding' }],
      ['murmaw', 25, { ace: true, temper: 'spoiling', charm: 'eeltooth' }],
    ],
    bag: { normal: { strongsalve: 1 }, hard: { cisternmud: 1 } },
  },
  vposy2: {
    sharp: true, name: 'Posy', human: 'posy', kind: 'duel', telling: 'bright', salt: 820, rematch: 25, weather: 'glare', tempo: [2.3, 1.85, 1.85],
    intro: 'Posy has a new note pinned over her heart. It says REMATCH, underlined twice, and your name.',
    team: () => [
      ['moltumble', 24, { temper: 'flinty', charm: 'burninglens' }],
      ['tesserwing', 24, { temper: 'feverish', charm: 'gullfeather' }],
      ['reflectre', 25, { temper: 'brooding', charm: 'pocketglass' }],
      ['aeonstead', 26, { ace: true, temper: 'dogged', charm: 'hagstone', moves: ['slowquake', 'sunlance', 'turnglass', 'prismlance'] }],
    ],
    bag: { normal: { strongsalve: 1 }, hard: { cisternmud: 1 } },
  },
};
export const FOE_IDS = Object.keys(FOES);
/** In story order, for anything that wants one chapter's battles and not the other's. */
export const CHAPTER_TWO = FOE_IDS.filter((id) => id[0] === 'v');

/** Nobody brings an omen that is too young for the shape it is in, or too old for it. */
const inShape = (id, lv) => Math.min((OMENS[id].evolve?.level ?? 99) - 1, Math.max(Object.values(OMENS).find((o) => o.evolve?.to === id)?.evolve.level || 1, lv));
/** Five omens against three or four would take all evening. In chapter two's sworn fights every blow lands harder, yours most of all: [on them, on you, on you on Hard]. */
const TEMPO = [2.2, 1.7, 1.75];
/** The shape an omen has at this level. */
const grownUp = (id, lv) => { while (OMENS[id].evolve?.level <= lv) id = OMENS[id].evolve.to; return id; };
const SINK = { story: 7, normal: 5, hard: 4 };
const GRAIN = { story: 3, normal: 5, hard: 7 }, SECOND = { story: 4, normal: 7, hard: 10 }; // chapter two's people have been at this for longer

/**
 * Build a foe ready for createBattle: createBattle({mine, foe: makeFoe('maro', {...}), kind: foe.kind, weather: foe.weather, ...}).
 * opts: {difficulty, starter, level (player's best level: see par, and rematches rise all the way to meet it), rng}
 */
export function makeFoe(id, { difficulty = 'normal', starter = 'drumlin', level = 0, rng } = {}) {
  const f = FOES[id];
  if (!f) throw new Error('unknown foe: ' + id);
  const pick = JUNO_PICK[starter] || 'stokit';
  // the island's people keep practising while you are away: once you are past what chapter one asked of anybody, a rematch meets you where you are, in the shapes that go with it
  const later = f.rematch && level > (id[0] === 'v' ? 0 : 20);
  const lift = f.rematch ? Math.max(0, later ? level - f.rematch + (id === 'maro2' ? 1 : 0) : Math.min(4, level - f.rematch))
    : f.par && level ? Math.max(-SINK[difficulty] - (f.sink || 0), Math.min(difficulty === 'story' ? 0 : f.rise, Math.round((level - f.par) * (level >= f.par ? 0.8 : f.steep || (id[0] === 'v' ? 1.2 : 2))))) : 0;
  const team = f.team({ starter, pick, grown: GROWN[pick], final: FINAL[pick], hard: difficulty === 'hard', story: difficulty === 'story' });
  const party = team.map(([omen, lv, { ace, only, ...opts }]) => {
    const two = id[0] === 'v' || later, mon = makeMon(later ? grownUp(omen, lv + lift) : omen, two && !later ? inShape(omen, lv + lift) : lv + lift, { grain: (two ? SECOND : GRAIN)[difficulty], rng, ...opts });
    if (ace) mon.ace = true;
    for (const m of mon.moves) if (only?.[m.id]) m.uses = only[m.id];
    return mon;
  });
  // somebody who will fight you all day bets less each time you turn up stronger
  const ace = Math.max(...party.map((m) => m.level)), salt = f.again && level ? Math.round(f.salt * Math.min(1, Math.max(0.2, 1 - 0.15 * (level - ace - 2)))) : f.salt;
  const tempo = f.tempo || TEMPO;
  return { id, name: f.name, human: f.human, kind: f.kind, party, ai: f.sharp && difficulty === 'normal' ? 'keen' : null, telling: f.telling, bag: { ...(f.bag?.[difficulty] || {}) }, salt, intro: f.intro, weather: f.weather || null, lasting: id[0] === 'v', par: f.par || 0, tempo: id[0] === 'v' || later ? [tempo[0], tempo[difficulty === 'hard' ? 2 : 1]] : null };
}

/** What level a wild omen of the Vitrine stands at. `s` is a line of ZONES ({omen, min, max}), `best` the player's best level. Somebody who comes late, or strong,
 *  finds the desert up to four levels stronger, so what they catch there can walk beside the omens they already have. It never outgrows its own shape. */
export function wildLevel(s, best = 0, rnd = Math.random) {
  const lift = Math.max(0, Math.min(4, best - 2 - s.max));
  return Math.min((OMENS[s.omen].evolve?.level ?? 99) - 1, s.min + lift + Math.floor(rnd() * (s.max - s.min + 1)));
}

/** A wild omen ready for createBattle. One in twelve is carrying a charm (`find`: it goes to whichever omen is standing there if the caller swaps the party). */
export function makeWild(omen, level, { rng = Math.random, charm } = {}) {
  const find = ['tidecord', 'gullfeather', 'saltpouch', 'coffinnail', 'hagstone', 'eeltooth'];
  const held = charm !== undefined ? charm : rng() < 1 / 12 ? find[Math.floor(rng() * find.length)] : null;
  return { id: 'wild', name: null, kind: 'wild', party: [makeMon(omen, level, { rng, charm: held })], find: held, ai: null, bag: {}, telling: null, intro: null, weather: null };
}
