// Who stands against you, and with what.
// Levels are what somebody arriving on time meets. par: the best level they expect you to bring; past it they rise with you by
// four levels in five, `rise` at most, so wandering the island helps without making the fight a formality. Short of it they ease off:
// `steep` levels for each one missing (two on the isle, 1.2 in the desert), down to SINK plus the foe's own `sink`. In story mode nobody
// rises, and they ease off further. The biggest step in a starter's life is its first change of shape, so Maro eases off fastest.
// starter = the omen the player chose. Juno takes one that is neutral against it.
// sharp: thinks a turn ahead on Normal too (on Hard everybody does, in Story nobody).

import { OMENS, MAX_LEVEL, makeMon } from './omens.js';
import { MOVES } from './moves.js';

export const JUNO_PICK = { drumlin: 'stokit', tollkin: 'drumlin', stokit: 'drumlin' };
const GROWN = { drumlin: 'gorrumble', tollkin: 'knellhulk', stokit: 'hearthgar' };
const FINAL = { drumlin: 'thundermoor', tollkin: 'steepletide', stokit: 'grimforge' };

/** What the great ones do in a boss battle. every: turns between one signature move and the next, before and after the half-way line.
 *  rise: a boss in two parts. The first part goes on to the last of its vigor and not to the half-way line; then it gets up again, whole, with these moves and this name (null: its own). */
export const BOSSES = {
  champyre: { signature: 'firstplace', every: [5, 4], weather: [null, 0], enter: '{x} opens one eye. A cup rolls down the heap, all the way, and it is very quiet when it stops.',
    phase: '{x} looks at the crack in its armour. Then it looks at you. This has never happened before.', fall: '{x} sits down on the heap. It does not know what comes now. It has never got this far.',
    rise: { name: null, moves: ['stormfront', 'bluejet', 'skybreaker', 'firstplace'], enter: '{x} gets up on the top of the heap, and all of its banners open. It has never lost, and it is afraid of it.', again: 'The whole mountain has stopped cheering, and listens. You can tell a legend once more.' } },
  millipaid: { signature: 'allaboard', every: [5, 4], weather: [null, 0], enter: '{x} comes round the bend, and all of its lamps are on. It lifts its hat to you, and does not slow down.',
    phase: 'Somebody on the platform says: "A little faster, if it is no trouble?" {x} has never once said that it was.', fall: '{x} is not beaten. It never noticed that there was a fight. It is only trying to be on time.',
    rise: { name: null, moves: ['loosescrew', 'signhere', 'moongong', 'allaboard'], enter: '{x} goes faster. Every rail in the city sings, and it says sorry to all of them.', again: 'One lamp has turned round to look at you. You can tell a legend once more.' } },
  halcyr: { signature: 'halcyonfall', every: [5, 4], weather: ['glassfall', 6], enter: '{x} comes down out of the storm.',
    phase: '{x} screams, and the cracks in its wings open like shutters.', fall: '{x} folds its broken wings.' },
  glarion: { signature: 'noonswallow', every: [5, 4], weather: ['glare', 6], enter: '{x} gets up, and its ribs are full of light.',
    phase: '{x} roars, and it is noon. All twelve petals of its mane come loose and turn to look for you.', fall: '{x} lies down, and puts its head on its paws.' },
  candelhart: { signature: 'threeflames', every: [5, 4], weather: ['glare', 5], enter: '{x} stands up, and wax runs down the walls.',
    phase: '{x} lowers its head. The wax runs hot, and all three flames burn blue at the root.', fall: '{x} folds its legs, and its flames burn low and quiet.' },
  saltmother: { signature: 'allthedrowned', every: [5, 4], weather: ['kingtide', 6], enter: 'The wall of the storm leans in. It has a face, and there is nothing on it.',
    phase: 'The wind stops. Something very old has heard you.', fall: '{x} is quiet. She is listening.',
    rise: { name: null, moves: ['moongong', 'floodgate', 'namecall', 'allthedrowned'], enter: '{x} stands up out of the cloud. She has eyes now, and they are looking for you.', again: 'She can hear you. You can tell a legend once more.' } },
  slumberg: { signature: 'turnover', every: [5, 4], weather: ['snow', 6], enter: 'The hill leans over you. It is fast asleep, and it is on its feet.',
    phase: 'The snoring stops. That is much worse.', fall: '{x} sways, and yawns. It is not beaten. It never noticed that there was a fight.',
    rise: { name: null, moves: ['snowedin', 'plinthfall', 'scavenge', 'turnover'], enter: '{x} opens one eye. It is as big as a front door, and it is still dreaming.', again: 'The eye has found you. You can tell a legend once more.' } },
  neverwing: { signature: 'neverenough', every: [5, 4], weather: [null, 0], enter: 'It looks down at you. Most of it is face, and most of that is mouth.',
    phase: '{x} hiccups, and a thread comes out. It looks at the thread for a long time.', fall: '{x} looks at you, and goes on chewing. It is not beaten. You were only a snack that answered back.',
    rise: { name: null, moves: ['treerings', 'mothdust', 'lamplighters', 'neverenough'], enter: '{x} has begun to spin. It does not want to, and it would like that to be your fault.', again: 'It has stopped chewing to listen. You can tell a legend once more.' } },
  lurelorn: { signature: 'followthelight', every: [5, 4], weather: [null, 0], enter: '{x} comes up out of the Trench, and goes on coming up. All of it is afraid.',
    phase: 'The chain pulls tight, and {x} stops. It has an anchor through its jaw.', fall: '{x} is not beaten. It did not really notice you. Something hurts, and it is holding on.',
    rise: { name: null, moves: ['sixfathoms', 'drownedwhisper', 'undercurrent', 'followthelight'], enter: '{x} holds quite still now, and shakes. Only the light goes on: three short, three long, three short.', again: 'The light has found you, and stays. You can tell a legend once more.' } },
};
/** A move that takes a turn to gather says what is coming, and what to do about it. at: the share of its vigor that spoils it. */
export const GATHER = {
  firstplace: { says: ['{x} climbs on to the top step, and lifts its chin. Lightning walks from one horn to the other.', 'Next turn the whole sky agrees with it. One hard blow now, and it would have to look where it puts its feet.'],
    crack: 'The top step wobbles! {x} looks down, and half of the sky misses you.', at: 0.1 },
  allaboard: { says: ['The whistle blows. "All aboard!" Every shoe on {x} comes down at the same moment.', 'Next turn the whole train goes through, carriage by carriage. One hard blow now would uncouple half of it.'],
    crack: 'A coupling jumps off its hook! Half the carriages stay behind.', at: 0.1 },
  halcyonfall: { says: ['{x} lifts its cracked wings. Every drop of rain stops where it is.', 'Light is running down the cracks. One hard blow, before the sky falls, might break its hold.'],
    crack: 'A crack runs the length of {x}\'s wing. Half the light goes out!', at: 0.1 },
  noonswallow: { says: ['{x} breathes in, and all the light goes with it. It is getting very dark.', 'Next turn it all comes out. One hard blow now, while the petals are lined up, would send half of it wide.'],
    crack: 'A petal is knocked out of line. Half the light will go wide!', at: 0.14 },
  threeflames: { says: ['{x} lifts its head, and all three of its flames stand up straight.', 'Next turn they all come down at once. One hard blow now would shake them, and half of it would miss you.'],
    crack: 'The flames shake! Half of them will miss.', at: 0.12 },
  allthedrowned: { says: ['{x} lifts both arms. Far below, the whole sea lifts with them.', 'Next turn it all comes down. One hard blow now would make her drop half of it.'],
    crack: 'Her arms come down too soon. Half the wave falls back!', at: 0.1 },
  turnover: { says: ['{x} stops snoring. All along its back, the trees lean over.', 'Next turn it turns over, and everything jumps. One hard blow now, and it will only turn halfway.'],
    crack: '{x} grunts, and settles down again. It will only turn halfway!', at: 0.1 },
  neverenough: { says: ['{x} opens its mouth, and goes on opening it.', 'Next turn it takes a bite out of everything. One hard blow now, and it will only get half a mouthful.'],
    crack: '{x} bites its own tongue! It will only get half a mouthful.', at: 0.1 },
  followthelight: { says: ['Everything goes dark, except for one lamp. It is a very friendly lamp.', 'Next turn there are teeth. One hard blow now would knock the lamp aside, and half of them would miss.'],
    crack: 'The lamp swings away! Half the teeth will miss.', at: 0.1 },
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
    name: 'Sable', human: 'sable', kind: 'duel', telling: 'dark', salt: 260, weather: 'fog', par: 12, steep: 1.5, rise: 3,
    intro: 'Sable bows to an audience that is not there. "Do try to be memorable. So little is, lately."',
    team: ({ starter }) => [
      ['nettlewick', starter === 'tollkin' ? 10 : 11, { temper: 'watchful' }], // both of hers are what a bell fears most
      ['sulkie', starter === 'tollkin' ? 11 : 12, { ace: true, temper: 'spoiling', only: { borrowedskin: 1 } }],
    ],
    bag: { normal: { salve: 1 }, hard: { salve: 1 } },
  },
  maro: {
    name: 'Maro', human: 'maro', kind: 'duel', telling: 'bright', salt: 520, weather: null, par: 14, rise: 0, sink: 5, steep: 1.8,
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
    name: 'Caldis', human: 'caldis', kind: 'boss', telling: 'dark', salt: 0, par: 17, rise: 2, sink: 2, steep: 1,
    intro: 'Caldis does not raise his voice. "I am sorry. She remembers what this light has forgotten."',
    team: ({ story, hard }) => [
      ['halcyr', story ? 16 : hard ? 19 : 16, { ace: true, temper: 'brooding', hpScale: story ? 2.6 : hard ? 3.1 : 2.9, moves: ['gustwheel', 'prismlance', 'forkcall', 'halcyonfall'] }],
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
    sharp: true, name: 'Posy', human: 'posy', kind: 'duel', telling: 'bright', salt: 900, weather: 'glare', par: 23, rise: 3, tempo: [2.3, 1.95, 2.25],
    intro: 'Posy reads the note on her sleeve. "Stand up straight. Smile. Do not hold back." She does all three.',
    // under her own lamp a sunbeam goes straight through a storm or a fire, and dark water drowns a bell, so she holds a little back
    team: ({ starter }) => [
      ['moltumble', starter === 'drumlin' ? 23 : 22, { temper: 'feverish', charm: 'burninglens', moves: ['slagbreath', starter === 'stokit' ? 'grateslam' : 'rockslip', 'shardfield', 'shardspit'] }],
      ['tesserwing', 23, { temper: 'plain', charm: 'gullfeather', moves: ['forkcall', 'shardspit', 'stormfront', 'staticveil'], only: { stormfront: 1, staticveil: 1 } }],
      ['reflectre', 23, { temper: 'brooding', charm: 'hagstone', moves: [starter === 'tollkin' ? 'sunlance' : 'drownedwhisper', 'shardspit', 'wrongface', 'mirrorskin'] }],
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
  /* ---- chapter three, Tapersea ---- */
  wjuno: {
    sharp: true, name: 'Juno', human: 'juno', kind: 'duel', telling: 'bright', salt: 430, par: 27, rise: 3, tempo: [2.35, 1.8, 1.95],
    intro: 'Juno wipes the rain off her face. At least she says it is rain. "Don\'t talk. Just fight me."',
    // the forge has little to fear from any of hers, so against it she has been up since before it got dark
    team: ({ starter, final }) => [
      ['shroudsail', starter === 'stokit' ? 29 : 27, { temper: 'spoiling', charm: 'gullfeather', moves: [starter === 'tollkin' ? 'scavenge' : 'longshadow', 'sailcut', 'stringtrap', 'loopdive'] }],
      ['harkhare', { drumlin: 26, tollkin: 27, stokit: 29 }[starter], { temper: 'bullish', charm: 'coffinnail', moves: ['forkkick', 'scavenge', 'sparkstep', 'drumroll'] }],
      ['brambleryx', starter === 'stokit' ? 30 : 27, { temper: 'bullish', charm: 'hagstone', moves: ['hedgerow', 'scavenge', 'goldengorse', 'featherfall'] }],
      [final, { drumlin: 28, tollkin: 28, stokit: 31 }[starter], { ace: true, temper: 'plain', charm: starter === 'stokit' ? 'aspectpin' : null }],
    ],
    bag: { hard: { cisternmud: 1 } },
  },
  wsilas: {
    name: 'Silas', human: 'silas', kind: 'duel', telling: null, salt: 290, again: true, par: 28, rise: 3, tempo: [1.2, 2.7, 2.7],
    intro: 'Silas Rook puts his pole down, and thinks for a bit. "Fight, then," he says.',
    team: () => [
      ['sedgeotter', 28, { temper: 'skittish', charm: 'gullfeather', moves: ['thornrush', 'undertow', 'scavenge', 'wickerwall'], only: { wickerwall: 1 } }],
      ['peatwyrm', 30, { ace: true, temper: 'dogged', charm: 'hagstone', moves: ['rockslip', 'hedgerow', 'bogdown', 'cairntoss'] }],
    ],
  },
  wblott: {
    name: 'Blott', human: 'blott', kind: 'duel', telling: null, salt: 310, par: 28, rise: 3, tempo: [1.75, 2.6, 2.6],
    intro: 'Percival Blott finds the page in his handbook. "Page forty. Battle the intruder. Oh dear. Sorry."',
    team: () => [
      ['blotwink', 28, { temper: 'brooding', moves: ['inkblot', 'drownedwhisper', 'brinelash', 'sulk'] }],
      ['douterel', 28, { temper: 'headlong', charm: 'coffinnail', moves: ['snuffout', 'toothygrin', 'strikethrough', 'rivet'] }],
      ['knockerby', 29, { ace: true, temper: 'plain', charm: 'hagstone', moves: ['knockknock', 'toll', 'aftersound', 'plating'], only: { plating: 1 } }],
    ],
    bag: { hard: { cisternmud: 1 } },
  },
  wmarnie: {
    sharp: true, name: 'Marnie', human: 'marnie', kind: 'duel', telling: 'dark', salt: 490, par: 29, rise: 3, tempo: [2.2, 2, 2.15],
    intro: 'Marnie Sedge, officer of the collectors, straightens her cap. "Stand still. You are to be collected."',
    team: () => [
      ['sluicetoad', 30, { temper: 'dogged', charm: 'tidecord', moves: ['floodgate', 'undertow', 'rivet', 'kingtide'] }],
      ['curfewl', 30, { temper: 'bullish', charm: 'coffinnail', moves: ['snuffout', 'strikethrough', 'toothygrin', 'curfew'], only: { curfew: 2 } }],
      ['hullwarden', 31, { ace: true, temper: 'bullish', charm: 'hagstone', moves: ['broadside', 'anchordrop', 'drownedwhisper', 'plating'], only: { plating: 1 } }],
    ],
    bag: { normal: { cisternmud: 1 }, hard: { sleeplesstea: 1 } },
  },
  wottoline: {
    sharp: true, name: 'Ottoline', human: 'ottoline', kind: 'duel', telling: 'bright', salt: 840, par: 30, rise: 3, tempo: [2.45, 2, 2.3],
    intro: 'Ottoline Reed leans her long taper on the wall. "I cannot see you. I can hear you shaking. Begin."',
    // water puts a forge out, and nobody hears a storm better than she does
    team: ({ starter }) => [
      ['gaslynx', 31, { temper: 'feverish', charm: 'burninglens', moves: ['bluejet', 'prismlance', 'strayfire', 'shardspit'] }],
      ['shrinewing', 31, { temper: 'feverish', charm: 'pocketglass', moves: ['sunlance', 'goldengorse', 'lampflare', 'wickerwall'], only: { wickerwall: 2 } }],
      ['wickerwhelm', 31, { temper: 'bullish', charm: 'tidecord', moves: ['hedgerow', starter === 'stokit' ? 'thornrush' : 'brinelash', 'featherfall', 'scavenge'] }],     // no golden gorse: with it nothing on this shore stood up to the basket
      ['cairnwright', starter === 'tollkin' ? 32 : 33, { ace: true, temper: 'dogged', charm: 'hagstone', moves: ['stonecircle', 'toll', 'rockslip', 'standingstone'], only: { standingstone: 1 } }],
    ],
    bag: { normal: { cisternmud: 1 }, hard: { sleeplesstea: 1 } },
  },
  whollis: {
    sharp: true, name: 'Hollis', human: 'hollis', kind: 'boss', telling: 'dark', salt: 0, par: 32, rise: 2, tempo: [2.35, 1.95, 1.95],
    intro: 'Hollis Varr looks at you for a long time. "I am sorry," he says. "What was I going to say? Oh yes. No."',
    // all three of the small ones know how to hush a bell. He thinks that is too sad, so against a bell they leave most of it out
    team: ({ story, starter }) => [
      ['curfewl', starter === 'tollkin' ? 31 : 32, { temper: 'bullish', charm: 'coffinnail', moves: starter === 'tollkin' ? ['snuffout', 'nip', 'curfew', 'sulk'] : ['snuffout', 'strikethrough', 'curfew', 'toothygrin'], only: { curfew: 1, sulk: 2 } }],
      ['redactyl', starter === 'tollkin' ? 31 : 32, { temper: 'headlong', charm: 'gullfeather', moves: ['gustwheel', 'inkblot', ...(starter === 'tollkin' ? ['brinelash', 'sulk'] : ['drownedwhisper', 'strikethrough'])] }],
      ['knockerby', starter === 'tollkin' ? 31 : 32, { temper: 'dogged', charm: 'hagstone', moves: ['knockknock', starter === 'tollkin' ? 'ram' : 'toll', 'aftersound', 'plating'], only: { plating: 1 } }],
      ['candelhart', story ? 32 : 33, { ace: true, temper: 'brooding', hpScale: (story ? 2 : 2.45) + { drumlin: 0.3, tollkin: -0.1, stokit: -0.35 }[starter], moves: ['sunlance', 'bluejet', 'slagbreath', 'threeflames'] }],
    ],
  },
  wjuno2: {
    sharp: true, name: 'Juno', human: 'juno', kind: 'duel', telling: 'bright', salt: 530, rematch: 32, tempo: [2.1, 2.25, 2.25],
    intro: 'Juno looks at Cal, and then at you. "He\'s keeping score. I told him he\'s allowed to cheat for me."',
    team: ({ final }) => [
      ['shroudsail', 31, { temper: 'headlong', charm: 'gullfeather' }],
      ['harkhare', 31, { temper: 'skittish', charm: 'coffinnail' }],
      ['brambleryx', 32, { temper: 'bullish', charm: 'hagstone' }],
      [final, 33, { ace: true, temper: 'plain', charm: 'lastwick' }],
    ],
    bag: { normal: { cisternmud: 1 }, hard: { sleeplesstea: 1 } },
  },
  wblott2: {
    name: 'Blott', human: 'blott', kind: 'duel', telling: null, salt: 360, rematch: 32, tempo: [1.9, 2.3, 2.3],
    intro: 'Blott leaves the handbook shut. "I know page forty by heart now," he says. "Shall I go first, or you?"',
    team: () => [
      ['redactyl', 32, { temper: 'headlong' }],
      ['curfewl', 32, { temper: 'bullish', charm: 'coffinnail' }],
      ['knockerby', 33, { ace: true, temper: 'plain', charm: 'hagstone' }],
    ],
    bag: { normal: { cisternmud: 1 }, hard: { cisternmud: 1 } },
  },
  wmarnie2: {
    sharp: true, name: 'Marnie', human: 'marnie', kind: 'duel', telling: 'dark', salt: 530, rematch: 32, tempo: [2.2, 2, 2.15],
    intro: 'Marnie has slept all night. She looks ten years younger. "Best of three," she says. "It is in the rules."',
    team: () => [
      ['sluicetoad', 32, { temper: 'dogged', charm: 'tidecord' }],
      ['peatwyrm', 32, { temper: 'flinty' }],
      ['curfewl', 32, { temper: 'bullish', charm: 'coffinnail' }],
      ['hullwarden', 33, { ace: true, temper: 'bullish', charm: 'hagstone' }],
    ],
    bag: { normal: { cisternmud: 1 }, hard: { sleeplesstea: 1 } },
  },
  wottoline2: {
    sharp: true, name: 'Ottoline', human: 'ottoline', kind: 'duel', telling: 'bright', salt: 770, rematch: 33, tempo: [2.1, 2.45, 2.4],
    intro: 'Ottoline has wax in her hair and does not mind. "I had a dream last night. You lost. Let us see."',
    team: () => [
      ['gaslynx', 32, { temper: 'feverish', charm: 'burninglens' }],
      ['shrinewing', 33, { temper: 'feverish', charm: 'pocketglass' }],
      ['wickerwhelm', 33, { temper: 'bullish', charm: 'tidecord' }],
      ['cairnwright', 34, { ace: true, temper: 'dogged', charm: 'hagstone', moves: ['stonecircle', 'toll', 'rockslip', 'standingstone'], only: { standingstone: 1 } }],
    ],
    bag: { normal: { sleeplesstea: 1 }, hard: { sleeplesstea: 1 } },
  },
  /* ---- chapter four, the Eye ---- */
  hjuno: {
    sharp: true, name: 'Juno', human: 'juno', kind: 'duel', telling: 'bright', salt: 560, par: 34, rise: 3, tempo: [2.35, 1.8, 1.88],
    intro: 'Juno looks you up and down. "I don\'t know you. I don\'t like that I nearly do. Fight me."',
    team: ({ starter, final }) => [
      ['shroudsail', 34, { temper: 'spoiling', charm: 'gullfeather', moves: [starter === 'tollkin' ? 'scavenge' : 'strikethrough', 'sailcut', 'stringtrap', 'loopdive'] }],
      ['kitewyrm', 34, { temper: 'feverish', moves: ['gustwheel', 'sunlance', 'loopdive', 'featherfall'] }],
      ['harkenjack', 34, { temper: 'bullish', charm: 'coffinnail', moves: ['forkkick', 'thunderhide', 'moongong', 'sparkstep'] }],
      ['brambleryx', 34, { temper: 'bullish', charm: 'hagstone', moves: ['hedgerow', 'scavenge', 'goldengorse', 'rockslip'] }],
      [final, starter === 'tollkin' ? 34 : 35, { ace: true, temper: 'plain', charm: starter === 'tollkin' ? null : 'lastwick' }],
    ],
    bag: { hard: { sleeplesstea: 1 } },
  },
  hisk: {
    name: 'Isk', human: 'isk', kind: 'duel', telling: null, salt: 430, again: true, par: 35, rise: 3, tempo: [1.9, 2.05, 2.2],
    intro: 'Isk Fairweather hangs upside down from her kite to look at you. "Bet you a pudding," she says.',
    team: () => [
      ['mizzle', 34, { temper: 'skittish', charm: 'gullfeather', moves: ['stormfront', 'brinelash', 'floodgate', 'undertow'] }],
      ['kitewyrm', 35, { temper: 'feverish', moves: ['gustwheel', 'aurorafold', 'strayfire', 'featherfall'] }],
      ['archaeopetrel', 36, { ace: true, temper: 'headlong', charm: 'coffinnail', moves: ['bonewing', 'rockslip', 'loopdive', 'sparkstep'] }],
    ],
  },
  hedric: {
    sharp: true, name: 'Edric', human: 'edric', kind: 'duel', telling: 'dark', salt: 630, par: 35, rise: 3, tempo: [2.1, 2.25, 2.25],
    intro: 'The statue opens its mouth, and some moss falls out. "I was told to stand here. Nobody told me to stop."',
    // stone and iron have never liked bells, so against one he takes his time to wake up properly
    team: ({ starter }) => [
      ['hullwarden', starter === 'tollkin' ? 38 : 36, { temper: 'dogged', charm: 'tidecord', moves: ['broadside', 'anvilfall', 'plating', 'drownedwhisper'], only: { plating: 1 } }],
      ['archaeopetrel', starter === 'tollkin' ? 38 : 36, { temper: 'headlong', charm: 'coffinnail', moves: ['bonewing', 'rockslip', 'loopdive', 'sparkstep'] }],
      ['plinthwalker', { drumlin: 36, tollkin: 40, stokit: 37 }[starter], { ace: true, temper: 'dogged', charm: 'hagstone', moves: ['plinthfall', 'knockknock', 'bogdown', 'rockslip'] }],
    ],
    bag: { normal: { sleeplesstea: 1 }, hard: { sleeplesstea: 1 } },
  },
  hcaldis: {
    sharp: true, name: 'Caldis', human: 'caldis', kind: 'boss', telling: 'dark', salt: 0, par: 37, rise: 1, tempo: [2.35, 2.12, 2.12],
    intro: 'Caldis does not know your face. "I had a reason to trust somebody," he says. "I have lost it. Stand aside."',
    team: ({ story, starter }) => [
      ['tesserwing', 37, { temper: 'feverish', charm: 'gullfeather', moves: ['stormfront', 'prismlance', 'aurorafold', 'forkcall'] }],
      ['cumulorca', 37, { temper: 'bullish', charm: 'tidecord', moves: ['cloudbreach', 'stormfront', 'floodgate', 'undertow'] }],
      ['halcyr', story ? 38 : 39, { ace: true, temper: 'brooding', hpScale: (story ? 2.4 : 3.15) + { drumlin: -0.05, tollkin: 0.7, stokit: -0.05 }[starter], moves: ['gustwheel', 'prismlance', 'forkcall', 'halcyonfall'] }],
    ],
  },
  hregistrar: {
    sharp: true, name: 'The Registrar', human: 'registrar', kind: 'duel', telling: 'dark', salt: 0, par: 39, rise: 1, tempo: [2.6, 1.72, 1.98],
    intro: 'The Registrar moves her cup to one side. "I did hope that we would not have to," she says, and she means it.',
    // she has read what bells are afraid of, and thinks that it would not be polite
    team: ({ starter }) => [
      ['curfewl', 38, { temper: 'bullish', charm: 'coffinnail', moves: starter === 'tollkin' ? ['snuffout', 'nip', 'sulk', 'curfew'] : ['snuffout', 'strikethrough', 'toothygrin', 'curfew'], only: { curfew: 1, sulk: 2 } }],
      ['knockerby', 38, { temper: 'dogged', charm: 'hagstone', moves: ['knockknock', 'toll', 'forkkick', 'aftersound'] }],
      ['redactyl', 38, { temper: 'headlong', charm: 'gullfeather', moves: ['pagestorm', starter === 'tollkin' ? 'floodgate' : 'drownedwhisper', 'inkblot', 'sewnshut'], only: { sewnshut: 1 } }],
      ['somebodkin', 38, { temper: 'bullish', charm: 'eeltooth', moves: ['longshadow', 'namecall', 'forkkick', 'strikethrough'] }],
      ['palimpseer', 39, { ace: true, temper: 'brooding', charm: 'waxseal', moves: ['sunlance', 'aurorafold', 'toll', 'palimpsest'] }],
    ],
    bag: { normal: { sleeplesstea: 1 }, hard: { sleeplesstea: 1 } },
  },
  hsaltmother: {
    sharp: true, name: 'The Long Storm', human: null, kind: 'boss', telling: 'bright', salt: 0, weather: 'squall', par: 39, rise: 1, tempo: [2.75, 2.1, 2.05],
    intro: 'All round the sky the storm takes one breath. It has been shouting the same thing for four hundred years.',
    // a bell knows her song already, so she takes longer to believe it; a storm is what she is, and a fire is what she fears least
    team: ({ story, hard, starter }) => [
      ['saltmother', story ? 39 : 41, { ace: true, name: 'Long Storm', temper: 'brooding', hpScale: (story ? 1.8 : hard ? 2.5 : 4.4) + { drumlin: -0.05, tollkin: story || hard ? 1.25 : 0.3, stokit: -0.2 }[starter], moves: ['stormfront', 'gustwheel', 'floodgate', 'allthedrowned'] }],
    ],
  },
  hjuno2: {
    sharp: true, name: 'Juno', human: 'juno', kind: 'duel', telling: 'bright', salt: 630, rematch: 40, tempo: [2.35, 1.95, 2],
    intro: 'Juno grins from ear to ear. "I remember every single time I beat you. All of them. Want one more?"',
    team: ({ starter, final }) => [
      ['shroudsail', 39, { temper: 'headlong', charm: 'gullfeather', ...(starter === 'tollkin' && { moves: ['scavenge', 'loopdive', 'pagestorm', 'stringtrap'] }) }],
      ['kitewyrm', 39, { temper: 'feverish' }],
      ['harkenjack', 39, { temper: 'bullish', charm: 'coffinnail' }],
      ['brambleryx', 40, { temper: 'bullish', charm: 'hagstone' }],
      [final, starter === 'tollkin' ? 39 : 41, { ace: true, temper: 'plain', charm: starter === 'tollkin' ? null : 'lastwick' }],
    ],
    bag: { normal: { sleeplesstea: 1 }, hard: { sleeplesstea: 2 } },
  },
  hedric2: {
    sharp: true, name: 'Edric', human: 'edric', kind: 'duel', telling: 'dark', salt: 630, rematch: 40, tempo: [2.35, 1.95, 2.1],
    intro: 'Edric has scrubbed off most of the moss. "I have been a statue," he says. "It is not for me. Shall we?"',
    team: () => [
      ['hullwarden', 39, { temper: 'dogged', charm: 'tidecord' }],
      ['archaeopetrel', 40, { temper: 'headlong', charm: 'coffinnail' }],
      ['strikewood', 40, { temper: 'bullish' }],
      ['plinthwalker', 41, { ace: true, temper: 'dogged', charm: 'hagstone', moves: ['plinthfall', 'anvilfall', 'bogdown', 'rockslip'] }],
    ],
    bag: { normal: { sleeplesstea: 1 }, hard: { sleeplesstea: 1 } },
  },
  hcaldis2: {
    sharp: true, name: 'Caldis', human: 'caldis', kind: 'duel', telling: 'dark', salt: 630, rematch: 40, tempo: [2.05, 2.5, 2.4],
    intro: 'Caldis has a clean shirt on. Juno made him. "I promised her that I would only do this for fun," he says.',
    team: () => [
      ['tesserwing', 40, { temper: 'feverish', charm: 'gullfeather' }],
      ['aurorochs', 40, { temper: 'dogged' }],
      ['cumulorca', 41, { temper: 'bullish', charm: 'tidecord' }],
      ['halcyr', 42, { ace: true, temper: 'brooding', charm: 'pocketglass', moves: ['gustwheel', 'prismlance', 'forkcall', 'shardfield'] }],
    ],
    bag: { normal: { sleeplesstea: 1 }, hard: { sleeplesstea: 1 } },
  },
  hhollis2: {
    sharp: true, name: 'Hollis', human: 'hollis', kind: 'duel', telling: 'dark', salt: 630, rematch: 40, tempo: [2.3, 1.95, 2.1],
    intro: 'Hollis Varr has slept for a week. He finishes every sentence now, and it still surprises him. "Good morning!"',
    team: () => [
      ['curfewl', 39, { temper: 'bullish', charm: 'coffinnail' }],
      ['redactyl', 39, { temper: 'headlong', charm: 'gullfeather' }],
      ['knockerby', 40, { temper: 'dogged', charm: 'hagstone' }],
      ['candelhart', 41, { ace: true, temper: 'brooding', charm: 'pocketglass', moves: ['sunlance', 'bluejet', 'slagbreath', 'kilnburst'] }],
    ],
    bag: { normal: { sleeplesstea: 1 }, hard: { sleeplesstea: 1 } },
  },
  hrhona2: {
    sharp: true, name: 'Rhona', human: 'rhona', kind: 'duel', telling: 'dark', salt: 630, rematch: 40, tempo: [2.1, 2.2, 2.2],
    intro: 'Rhona Harrow laughs, and this time it is only a laugh. "Mind the lion, cub. She has not had her breakfast."',
    team: () => [
      ['harkenjack', 39, { temper: 'headlong', charm: 'coffinnail' }],
      ['wayjackal', 40, { temper: 'windblown', charm: 'burninglens' }],
      ['crucibeetle', 40, { temper: 'flinty' }],
      ['glarion', 41, { ace: true, temper: 'brooding', charm: 'pocketglass', moves: ['slagbreath', 'prismlance', 'sunlance', 'kilnburst'] }],
    ],
    bag: { normal: { sleeplesstea: 1 }, hard: { sleeplesstea: 1 } },
  },
  hregistrar2: {
    sharp: true, name: 'Hester', human: 'registrar', kind: 'duel', telling: 'dark', salt: 630, rematch: 41, tempo: [2.35, 1.9, 2],
    intro: 'Hester Wick rolls up her sleeves. "I would like to lose at something today," she says. "Slowly."',
    team: ({ starter }) => [
      ['curfewl', 40, { temper: 'bullish', charm: 'coffinnail', ...(starter === 'tollkin' && { moves: ['anvilfall', 'nip', 'sulk', 'curfew'] }) }],
      ['knockerby', 40, { temper: 'dogged', charm: 'hagstone' }],
      ['redactyl', 40, { temper: 'headlong', charm: 'gullfeather' }],
      ['somebodkin', 41, { temper: 'bullish', charm: 'eeltooth' }],
      ['palimpseer', 42, { ace: true, temper: 'brooding', charm: 'waxseal' }],
    ],
    bag: { normal: { sleeplesstea: 1 }, hard: { sleeplesstea: 2 } },
  },
  // the four great ones once more, the way you tell them to Tam when the story is over. A story grows each time it is told: see `told` in makeFoe. big: how much vigor; bite: how hard they hit
  ...Object.fromEntries([
    ['hbird2', 'Halcyr', 'halcyr', 5, 3.2, { drumlin: 0.8 }, ['gustwheel', 'prismlance', 'forkcall', 'halcyonfall'], 'Halcyr comes down out of the story, and there is a good deal more of her than you remember.'],
    ['hlion2', 'Glarion', 'glarion', 4.5, 2.4, { tollkin: 1, stokit: -1 }, ['slagbreath', 'prismlance', 'sunlance', 'noonswallow'], 'All of a sudden it is noon, and there is a lion in the middle of it.'],
    ['hstag2', 'Candelhart', 'candelhart', 3.8, 2.4, { tollkin: 1.2, stokit: -0.5 }, ['sunlance', 'bluejet', 'slagbreath', 'threeflames'], 'Somebody very big stands up in the dark, and three flames stand up with him.'],
    ['hstorm2', 'The Long Storm', 'saltmother', 1.9, 2.1, { tollkin: 1.15, stokit: -0.25 }, ['stormfront', 'gustwheel', 'floodgate', 'allthedrowned'], 'The whole sky bends down to listen. You may have told it a little too well.'],
  ].map(([id, name, omen, big, bite, suits, moves, intro]) => [id, {
    sharp: true, name, human: null, kind: 'boss', telling: 'bright', salt: 630, rematch: 40, grows: 0.05, tempo: [2.5, bite, bite], weather: id === 'hstorm2' ? 'squall' : null, intro,
    team: ({ story, hard, starter, told }) => [[omen, story ? 40 : 42, { ace: true, temper: 'brooding', moves, ...(omen === 'saltmother' && { name: 'Long Storm' }), hpScale: (big + (suits[starter] || 0)) * (1 + 0.04 * told) * (story ? 0.75 : 1) }]],
  }])),
  // chapter five, the Rime. Juno, the ladies, the gentlemen in mustard yellow, and a hill
  rodd: {
    name: 'Odd', human: 'odd', kind: 'duel', telling: null, salt: 240, par: 40, rise: 3, tempo: [2.1, 1.85, 2],
    intro: 'Odd pushes his hat up so that he can see. "I am nearly ten," he says. "Do not go easy."',
    team: () => [
      ['narwhelk', 40, { temper: 'dogged' }],
      ['tobogglin', 41, { temper: 'headlong', charm: 'gullfeather' }],
      ['mufflin', 41, { ace: true, temper: 'plain', charm: 'lastwick' }],
    ],
  },
  rsunniva: {
    sharp: true, name: 'Sunniva', human: 'sunniva', kind: 'duel', telling: 'bright', salt: 700, par: 41, rise: 2, tempo: [2.36, 1.42, 1.46],
    intro: 'Sunniva goes round you once, backwards. "I have eleven medals," she says. "I would love to earn one."',
    team: () => [
      ['tesserwing', 41, { temper: 'feverish', charm: 'gullfeather', moves: ['stormfront', 'prismlance', 'aurorafold', 'forkcall'] }],
      ['narwhorl', 42, { temper: 'dogged', charm: 'hagstone', moves: ['spiralstair', 'hailandfarewell', 'floodgate', 'undertow'] }],
      ['wrapscallion', 42, { temper: 'headlong', charm: 'coffinnail', moves: ['elevenyards', 'grateslam', 'toothygrin', 'loopdive'] }],
      ['aurorochs', 42, { temper: 'brooding', charm: 'waxseal', moves: ['prismlance', 'sunlance', 'aurorafold', 'moongong'] }],
      ['filigrebe', 43, { ace: true, temper: 'skittish', charm: 'oddskate', moves: ['frostfern', 'gustwheel', 'prismlance', 'figureofeight'], only: { figureofeight: 1 } }],
    ],
    bag: { normal: { sleeplesstea: 1 }, hard: { sleeplesstea: 1 } },
  },
  rbuyer1: {
    name: 'The Company', human: 'buyer', kind: 'duel', telling: 'bright', salt: 420, par: 43, rise: 3, tempo: [1.7, 1.95, 2],
    intro: 'The buyer lifts his hat, and you can see the sky through it. "Nothing personal! We pay for damage, too!"',
    team: () => [
      ['tobogglin', 41, { temper: 'headlong' }],
      ['gaslynx', 44, { temper: 'feverish', moves: ['bluejet', 'prismlance', 'featherfall', 'crucible'] }],
      ['knockerby', 44, { temper: 'dogged', charm: 'hagstone', moves: ['knockknock', 'toll', 'anvilfall', 'forkkick'] }],
      ['grimelet', 45, { ace: true, temper: 'plain', charm: 'holedpenny', moves: ['smudge', 'sunlance', 'strayfire', 'sulk'], only: { sulk: 1 } }],
    ],
    bag: { normal: { sleeplesstea: 1 }, hard: { sleeplesstea: 1 } },
  },
  rjuno: {
    sharp: true, name: 'Juno', human: 'juno', kind: 'duel', telling: 'bright', salt: 420, par: 44, rise: 3, tempo: [2.4, 1.42, 1.48],
    intro: 'Juno stamps her feet. "I am cold, I am cross, and you are standing right there. Come on."',
    team: ({ starter, final }) => [
      ['shroudsail', 43, { temper: 'headlong', charm: 'gullfeather', ...(starter === 'tollkin' && { moves: ['scavenge', 'loopdive', 'pagestorm', 'stringtrap'] }) }],
      ['harkenjack', 43, { temper: 'bullish', charm: 'coffinnail' }],
      ['brambleryx', 44, { temper: 'bullish', charm: 'hagstone' }],
      ['kitewyrm', 44, { temper: 'feverish' }],
      ['wrapscallion', 44, { temper: 'headlong', moves: ['elevenyards', 'grateslam', 'toothygrin', 'scavenge'] }],
      [final, starter === 'drumlin' ? 44 : 45, { ace: true, temper: 'plain', charm: starter === 'tollkin' ? null : 'lastwick' }],
    ],
    bag: { normal: { sleeplesstea: 1 }, hard: { sleeplesstea: 1 } },
  },
  rbuyer2: {
    name: 'The Company', human: 'buyer', kind: 'duel', telling: 'dark', salt: 420, par: 45, rise: 3, tempo: [1.95, 1.62, 1.68],
    intro: 'A buyer looks up from her list. "Oh! Customers are at the front," she says, and puts the list away.',
    team: () => [
      ['snowdrip', 43, { temper: 'dogged', moves: ['frostfern', 'goldengorse', 'pollenhex', 'thornrush'], only: { pollenhex: 1 } }],
      ['sluicetoad', 45, { temper: 'dogged', charm: 'tidecord', moves: ['cloudbreach', 'anchordrop', 'floodgate', 'undertow'] }],
      ['reflectre', 45, { temper: 'feverish', moves: ['prismlance', 'sunlance', 'inkblot', 'wrongface'] }],
      ['redactyl', 46, { ace: true, temper: 'headlong', charm: 'waxseal', moves: ['pagestorm', 'inkblot', 'floodgate', 'strikethrough'] }],
    ],
    bag: { normal: { sleeplesstea: 1 }, hard: { sleeplesstea: 1 } },
  },
  rbuyer3: {
    name: 'The Company', human: 'buyer', kind: 'duel', telling: 'bright', salt: 420, par: 46, rise: 3, tempo: [1.52, 2.05, 2.1],
    intro: 'The buyer puts down a crate, very gently. "Mind the jars, please," he says. "Somebody lives in those."',
    team: () => [
      ['hailfellow', 46, { temper: 'bullish', moves: ['hailandfarewell', 'loopdive', 'knockknock', 'gustwheel'] }],
      ['curfewl', 46, { temper: 'dogged', charm: 'coffinnail', moves: ['snuffout', 'strikethrough', 'anvilfall', 'knockknock'] }],
      ['somebodkin', 46, { temper: 'headlong', charm: 'eeltooth', moves: ['longshadow', 'namecall', 'forkkick', 'strikethrough'] }],
      ['yakkordion', 47, { ace: true, temper: 'plain', charm: 'holedpenny', moves: ['squeezebox', 'elevenyards', 'rockslip', 'toll'] }],
    ],
    bag: { normal: { sleeplesstea: 1 }, hard: { sleeplesstea: 1 } },
  },
  rthorold: {
    sharp: true, name: 'Thorold', human: 'thorold', kind: 'duel', telling: 'dark', salt: 740, par: 46, sink: 2, rise: 2, tempo: [2.27, 1.58, 1.62],
    intro: 'Thorold takes off one white glove. "I am so sorry," he says. "I do not know how to do this." Then he does it.',
    team: ({ starter }) => [
      ['tuskboggan', 46, { temper: 'headlong', charm: 'coffinnail', moves: ['runawaysledge', 'elevenyards', 'rockslip', 'loopdive'] }],
      ['cairnwright', starter === 'tollkin' ? 45 : 46, { temper: 'flinty', charm: 'hagstone', moves: ['stonecircle', 'namecall', 'rockslip', 'bogdown'], only: { bogdown: 1 } }],
      ['avalanthus', 46, { temper: 'bullish', charm: 'tidecord', moves: ['wholehillside', 'frostfern', 'goldengorse', 'thornrush'] }],
      ['plinthwalker', 46, { temper: 'dogged', charm: 'waxseal', moves: ['plinthfall', 'anvilfall', 'knockknock', 'rockslip'] }],
      ['hullwarden', 46, { temper: 'dogged', moves: ['cloudbreach', 'anvilfall', 'broadside', 'drownedwhisper'] }],
      ['yakkordion', starter === 'tollkin' ? 46 : 47, { ace: true, temper: 'bullish', charm: 'lastwick', moves: ['squeezebox', 'elevenyards', 'rockslip', 'drumroll'], only: { drumroll: 1 } }],
    ],
    bag: { normal: { sleeplesstea: 1 }, hard: { sleeplesstea: 2 } },
  },
  rclemency: {
    sharp: true, name: 'Miss Pound', human: 'clemency', kind: 'duel', telling: 'dark', salt: 0, par: 47, sink: 2, rise: 2, tempo: [2.4, 1.36, 1.42],
    intro: 'Miss Pound holds up a thick bundle of paper. "Every one of them SIGNED!" she says. Her voice shakes.',
    team: () => [
      ['knockerby', 47, { temper: 'dogged', charm: 'hagstone', moves: ['knockknock', 'toll', 'anvilfall', 'namecall'] }],
      ['reflectre', 47, { temper: 'feverish', moves: ['prismlance', 'sunlance', 'inkblot', 'sewnshut'], only: { sewnshut: 1 } }],
      ['somebodkin', 47, { temper: 'headlong', charm: 'eeltooth', moves: ['longshadow', 'namecall', 'forkkick', 'strikethrough'] }],
      ['palimpseer', 48, { temper: 'brooding', charm: 'waxseal', moves: ['sunlance', 'aurorafold', 'moongong', 'palimpsest'] }],
      ['whitherwight', 48, { temper: 'feverish', charm: 'gullfeather', moves: ['pagestorm', 'drownedwhisper', 'inkblot', 'roundincircles'], only: { roundincircles: 1 } }],
      ['grimelet', 49, { ace: true, temper: 'plain', charm: 'holedpenny', moves: ['smudge', 'sunlance', 'strayfire', 'toothygrin'] }],
    ],
    bag: { normal: { sleeplesstea: 1 }, hard: { sleeplesstea: 2 } },
  },
  rslumberg: {
    sharp: true, name: 'Old Nod', human: null, kind: 'boss', telling: 'dark', salt: 0, weather: 'snow', par: 48, rise: 2, sink: 2, tempo: [2.27, 2.75, 2.75],
    intro: 'The hill turns round. It has pines on its shoulders, and it is looking for its bed.',
    team: ({ story, starter }) => [
      ['slumberg', story ? 47 : 49, { ace: true, name: 'Old Nod', temper: 'dogged', hpScale: (story ? 2.9 : 4.6) + { drumlin: -0.3, tollkin: 0.6, stokit: 0.1 }[starter], moves: ['wholehillside', 'rockslip', 'scavenge', 'turnover'] }],
    ],
  },
  rtunn: {
    sharp: true, name: 'Granny Tunn', human: 'tunn', kind: 'duel', telling: 'dark', salt: 900, par: 48, rise: 4, tempo: [2.2, 2.2, 2.2],
    intro: 'Granny Tunn straightens her tiara. "If you win, you have to take the chandelier," she says. "Sit up, child."',
    team: () => [
      ['forgetmeknot', 48, { temper: 'watchful', charm: 'saltpouch', moves: ['namecall', 'goldengorse', 'stringtrap', 'aftersound'], only: { stringtrap: 1 } }],
      ['cumulorca', 48, { temper: 'bullish', charm: 'tidecord', moves: ['cloudbreach', 'stormfront', 'bonewing', 'floodgate'] }],
      ['aurorochs', 49, { temper: 'brooding', charm: 'waxseal', moves: ['prismlance', 'sunlance', 'aurorafold', 'moongong'] }],
      ['yakkordion', 49, { temper: 'bullish', charm: 'coffinnail', moves: ['squeezebox', 'elevenyards', 'rockslip', 'moongong'] }],
      ['beaconifer', 50, { ace: true, temper: 'brooding', charm: 'teacosy', moves: ['everycandle', 'goldengorse', 'stonecircle', 'kilnburst'] }],
    ],
    bag: { normal: { sleeplesstea: 1 }, hard: { sleeplesstea: 2 } },
  },
  rjuno2: {
    sharp: true, name: 'Juno', human: 'juno', kind: 'duel', telling: 'bright', salt: 760, rematch: 48, tempo: [2.6, 1.75, 1.8],
    intro: 'Juno has got all three hats on. "I am not cold any more," she says. "So now you have no excuse."',
    team: ({ starter, final }) => [
      ['shroudsail', 47, { temper: 'headlong', charm: 'gullfeather', ...(starter === 'tollkin' && { moves: ['scavenge', 'loopdive', 'pagestorm', 'stringtrap'] }) }],
      ['harkenjack', 47, { temper: 'bullish', charm: 'coffinnail' }],
      ['brambleryx', 48, { temper: 'bullish', charm: 'hagstone' }],
      ['kitewyrm', 48, { temper: 'feverish' }],
      ['wrapscallion', 48, { temper: 'headlong', charm: 'oddskate' }],
      [final, starter === 'drumlin' ? 48 : 49, { ace: true, temper: 'plain', charm: starter === 'tollkin' ? null : 'lastwick' }],
    ],
    bag: { normal: { sleeplesstea: 1 }, hard: { sleeplesstea: 2 } },
  },
  rsunniva2: {
    sharp: true, name: 'Sunniva', human: 'sunniva', kind: 'duel', telling: 'bright', salt: 760, rematch: 48, tempo: [2.45, 1.86, 1.9],
    intro: 'Sunniva has taken off all her medals to skate faster. There is quite a pile. "Ready? I was BORN ready!"',
    team: () => [
      ['tesserwing', 47, { temper: 'feverish', charm: 'gullfeather' }],
      ['narwhorl', 48, { temper: 'dogged', charm: 'tidecord' }],
      ['wrapscallion', 48, { temper: 'headlong', charm: 'coffinnail' }],
      ['aurorochs', 48, { temper: 'brooding', charm: 'waxseal' }],
      ['filigrebe', 50, { ace: true, temper: 'skittish', charm: 'oddskate', moves: ['frostfern', 'pagestorm', 'prismlance', 'figureofeight'], only: { figureofeight: 1 } }],
    ],
    bag: { normal: { sleeplesstea: 1 }, hard: { sleeplesstea: 1 } },
  },
  rthorold2: {
    sharp: true, name: 'Thorold', human: 'thorold', kind: 'duel', telling: 'dark', salt: 760, rematch: 48, tempo: [2.45, 1.92, 1.96],
    intro: 'Thorold has a coat that fits. "I remember all of them now," he says softly. "I would like one more, please."',
    team: () => [
      ['tuskboggan', 48, { temper: 'headlong', charm: 'coffinnail' }],
      ['cairnwright', 47, { temper: 'flinty', charm: 'hagstone' }],
      ['avalanthus', 48, { temper: 'bullish', charm: 'tidecord' }],
      ['plinthwalker', 47, { temper: 'dogged', charm: 'waxseal' }],
      ['hullwarden', 48, { temper: 'dogged' }],
      ['yakkordion', 50, { ace: true, temper: 'bullish', charm: 'lastwick' }],
    ],
    bag: { normal: { sleeplesstea: 1 }, hard: { sleeplesstea: 2 } },
  },
  rclemency2: {
    sharp: true, name: 'Clemency', human: 'clemency', kind: 'duel', telling: 'dark', salt: 760, rematch: 48, tempo: [2.55, 1.83, 1.88],
    intro: 'Clemency Pound has no hat on, and she keeps reaching for it. "No receipts," she says. "Just for once."',
    team: () => [
      ['knockerby', 47, { temper: 'dogged', charm: 'hagstone' }],
      ['reflectre', 47, { temper: 'feverish' }],
      ['somebodkin', 48, { temper: 'headlong', charm: 'eeltooth' }],
      ['palimpseer', 48, { temper: 'brooding', charm: 'waxseal' }],
      ['whitherwight', 48, { temper: 'feverish', charm: 'gullfeather' }],
      ['grimelet', 49, { ace: true, temper: 'plain', charm: 'teacosy' }],
    ],
    bag: { normal: { sleeplesstea: 1 }, hard: { sleeplesstea: 2 } },
  },
  // chapter six, the Everleaf. Ivo and his hammer, three champions, people who cannot stop, a kind man, and a mouth
  fivo: {
    name: 'Ivo', human: 'ivo', kind: 'duel', telling: null, salt: 260, par: 48, rise: 3, tempo: [2.1, 1.7, 1.85],
    intro: 'Ivo puts his hammer down, very neatly. "I have work in ten minutes," he says. "Do your best."',
    team: () => [
      ['twigget', 47, { temper: 'dogged' }],
      ['acornet', 48, { temper: 'plain', charm: 'hagstone' }],
      ['nibbet', 48, { ace: true, temper: 'skittish', charm: 'lastwick' }],
    ],
  },
  fwilda: {
    sharp: true, name: 'Wilda', human: 'wilda', kind: 'duel', telling: 'bright', salt: 780, par: 49, rise: 2, tempo: [2.4, 1.4, 1.46],
    intro: 'Wilda drops three ropes at once. "Right, first you bow, no, first I, oh, never mind," she says. "Go!"',
    team: () => [
      ['kitewyrm', 49, { temper: 'feverish', charm: 'gullfeather', moves: ['gustwheel', 'sunlance', 'lamplighters', 'loopdive'] }],
      ['lingerloth', 49, { temper: 'dogged', charm: 'mossyhat', moves: ['bigswing', 'longshadow', 'forkroot', 'hedgerow'] }],
      ['brambleryx', 49, { temper: 'headlong', charm: 'coffinnail', moves: ['thornwaltz', 'elevenyards', 'rockslip', 'hedgerow'] }],
      ['stiltimber', 50, { temper: 'flinty', charm: 'hagstone', moves: ['stiltstep', 'hedgerow', 'rockslip', 'plinthfall'] }],
      ['briarbeau', 50, { ace: true, temper: 'bullish', charm: 'vinehook', moves: ['hookandhug', 'thornwaltz', 'bigswing', 'elevenyards'] }],
    ],
    bag: { normal: { pocketpotato: 1 }, hard: { pocketpotato: 1 } },
  },
  fbuyer1: {
    name: 'The Company', human: 'buyer', kind: 'duel', telling: 'bright', salt: 460, par: 50, rise: 3, tempo: [1.66, 1.28, 1.4],
    intro: 'The buyer coughs. "I own the end of every joke in this market," he says. "This is not one of them."',
    team: () => [
      ['mushlet', 49, { temper: 'dogged', moves: ['lamplighters', 'drownedwhisper', 'strayfire', 'sporelight'], only: { sporelight: 1 } }],
      ['knockerby', 50, { temper: 'dogged', charm: 'hagstone', moves: ['knockknock', 'brassband', 'anvilfall', 'forkkick'] }],
      ['acornet', 50, { temper: 'bullish', moves: ['brassband', 'knockknock', 'squeezebox', 'toll'] }],
      ['gaslynx', 51, { ace: true, temper: 'feverish', charm: 'holedpenny', moves: ['bluejet', 'prismlance', 'lamplighters', 'crucible'] }],
    ],
    bag: { normal: { pocketpotato: 1 }, hard: { pocketpotato: 1 } },
  },
  fjuno: {
    sharp: true, name: 'Juno', human: 'juno', kind: 'duel', telling: 'bright', salt: 460, par: 51, rise: 3, tempo: [2.6, 1.22, 1.3],
    intro: 'Juno looks at the ground. "I am fine," she says. "Stop asking me. Pick somebody, and fight."',
    team: ({ starter, final }) => [
      ['shroudsail', 50, { temper: 'headlong', charm: 'gullfeather', moves: ['bigswing', 'longshadow', 'loopdive', 'elevenyards'] }],
      ['harkenjack', 50, { temper: 'bullish', charm: 'coffinnail', moves: ['brassband', 'bonewing', 'squeezebox', 'thunderhide'] }],
      ['briarbeau', 51, { temper: 'bullish', charm: 'hagstone', moves: ['hookandhug', 'thornwaltz', 'longshadow', 'hedgerow'] }],
      ['wrapscallion', 51, { temper: 'headlong', moves: ['hookandhug', 'hottoast', 'longshadow', 'loopdive'] }],
      ['motheaten', 52, { temper: 'feverish', charm: 'teacosy', moves: ['mothdust', 'lamplighters', 'pagestorm', 'goldengorse'] }],
      [final, starter === 'drumlin' ? 51 : 52, { ace: true, temper: 'plain', charm: starter === 'tollkin' ? null : 'lastwick' }],
    ],
    bag: { normal: { pocketpotato: 1 }, hard: { pocketpotato: 1 } },
  },
  fmosswell: {
    sharp: true, name: 'Barnaby Mosswell', human: 'mosswell', kind: 'duel', telling: 'dark', salt: 820, par: 52, sink: 2, rise: 2, tempo: [2.7, 1.47, 1.48],
    intro: 'Barnaby Mosswell takes off his hat, and the moss stays where it was. "Forgive me," he says. "My turn?"',
    team: () => [
      ['ambergast', 52, { temper: 'dogged', charm: 'mossyhat', moves: ['stonecircle', 'sunlance', 'plinthfall', 'amberhour'], only: { amberhour: 1 } }],
      ['strikewood', 52, { temper: 'bullish', charm: 'coffinnail', moves: ['bonewing', 'thornwaltz', 'forkroot', 'thunderhide'] }],
      ['avalanthus', 52, { temper: 'bullish', charm: 'tidecord', moves: ['wholehillside', 'frostfern', 'thornwaltz', 'hailandfarewell'] }],
      ['oakestra', 52, { temper: 'brooding', charm: 'hagstone', moves: ['brassband', 'treerings', 'knockknock', 'moongong'] }],
      ['chanterelder', 52, { temper: 'watchful', moves: ['lamplighters', 'longgoodbye', 'drownedwhisper', 'strayfire'] }],
      ['stiltimber', 53, { ace: true, temper: 'flinty', charm: 'lastwick', moves: ['stiltstep', 'hedgerow', 'thornwaltz', 'wholehillside'] }],
    ],
    bag: { normal: { pocketpotato: 1 }, hard: { pocketpotato: 2 } },
  },
  fbuyer2: {
    name: 'The Company', human: 'buyer', kind: 'duel', telling: 'dark', salt: 460, par: 53, rise: 3, tempo: [1.75, 1.58, 1.62],
    intro: 'The buyer hides a jar behind her back. "Safe home!" says the jar. The buyer coughs, loudly.',
    team: () => [
      ['clingle', 49, { temper: 'headlong', charm: 'waxseal' }],
      ['reflectre', 53, { temper: 'feverish', moves: ['prismlance', 'longgoodbye', 'sunlance', 'wrongface'] }],
      ['curfewl', 53, { temper: 'dogged', charm: 'coffinnail', moves: ['snuffout', 'strikethrough', 'anvilfall', 'deadletter'] }],
      ['grimelet', 54, { ace: true, temper: 'plain', charm: 'holedpenny', moves: ['smudge', 'sunlance', 'longgoodbye', 'everycandle'] }],
    ],
    bag: { normal: { pocketpotato: 1 }, hard: { pocketpotato: 1 } },
  },
  ffarthing: {
    sharp: true, name: 'Mr. Farthing', human: 'farthing', kind: 'duel', telling: 'dark', salt: 200, par: 54, sink: 2, rise: 2, tempo: [2.45, 1.32, 1.3],
    intro: 'Mr. Farthing is crying already. "Please," he says. "I have counted them. I have COUNTED them."',
    team: () => [
      ['forgetmeknot', 53, { temper: 'watchful', charm: 'waxseal', moves: ['longgoodbye', 'namecall', 'goldengorse', 'squeezebox'] }],
      ['posthaste', 54, { temper: 'dogged', charm: 'hagstone', moves: ['deadletter', 'spiralstair', 'knockknock', 'runawaysledge'] }],
      ['whitherwight', 54, { temper: 'feverish', charm: 'gullfeather', moves: ['longgoodbye', 'pagestorm', 'inkblot', 'frostfern'] }],
      ['chanterelder', 54, { temper: 'brooding', charm: 'tidecord', moves: ['lamplighters', 'longgoodbye', 'everycandle', 'drownedwhisper'] }],
      ['palimpseer', 54, { temper: 'brooding', moves: ['brassband', 'sunlance', 'lamplighters', 'moongong'] }],
      ['motheaten', 55, { ace: true, temper: 'feverish', charm: 'pressedleaf', moves: ['mothdust', 'lamplighters', 'pagestorm', 'figureofeight'], only: { figureofeight: 1 } }],
    ],
    bag: { normal: { pocketpotato: 1 }, hard: { pocketpotato: 2 } },
  },
  fneverwing: {
    sharp: true, name: 'Neverwing', human: null, kind: 'boss', telling: 'dark', salt: 0, par: 55, rise: 2, sink: 2, tempo: [2.5, 1.9, 1.74],
    intro: 'It has eaten its way up the whole tree. There is one leaf left, and you are standing in front of it.',
    team: ({ story, starter }) => [
      ['neverwing', story ? 54 : starter === 'stokit' ? 57 : 56, { ace: true, temper: 'dogged', hpScale: (story ? 2.7 : 3.65) + { drumlin: 0, tollkin: 0, stokit: 2.7 }[starter], moves: ['thornrush', 'hedgerow', 'toothygrin', 'neverenough'] }],
    ],
  },
  fnettie: {
    sharp: true, name: 'Nettie', human: 'nettie', kind: 'duel', telling: 'bright', salt: 980, par: 56, rise: 4, tempo: [2.2, 1.48, 1.55],
    intro: 'Nettie stretches until her back goes crack. "One battle, one rule," she says. "Home by supper."',
    team: () => [
      ['yakkordion', 56, { temper: 'bullish', charm: 'coffinnail', moves: ['squeezebox', 'elevenyards', 'brassband', 'rockslip'] }],
      ['lingerloth', 56, { temper: 'dogged', charm: 'mossyhat', moves: ['bigswing', 'longshadow', 'forkroot', 'smudge'] }],
      ['beaconifer', 56, { temper: 'brooding', charm: 'teacosy', moves: ['everycandle', 'treerings', 'stonecircle', 'lamplighters'] }],
      ['oakestra', 57, { temper: 'brooding', charm: 'hagstone', moves: ['brassband', 'treerings', 'moongong', 'knockknock'] }],
      ['stiltimber', 58, { ace: true, temper: 'flinty', charm: 'lastwick', moves: ['stiltstep', 'thornwaltz', 'wholehillside', 'hedgerow'] }],
    ],
    bag: { normal: { honeycake: 1 }, hard: { honeycake: 1 } },
  },
  fwilda2: {
    sharp: true, name: 'Wilda', human: 'wilda', kind: 'duel', telling: 'bright', salt: 840, rematch: 56, tempo: [2.35, 1.66, 1.72],
    intro: 'Wilda rubs her hands. "I finished a bridge! And a sandwich!" she says. "And now I am finishing this!"',
    team: () => [
      ['kitewyrm', 55, { temper: 'feverish', charm: 'gullfeather' }],
      ['lingerloth', 55, { temper: 'dogged', charm: 'mossyhat' }],
      ['brambleryx', 56, { temper: 'headlong', charm: 'coffinnail' }],
      ['stiltimber', 56, { temper: 'flinty', charm: 'hagstone' }],
      ['briarbeau', 57, { ace: true, temper: 'bullish', charm: 'vinehook' }],
    ],
    bag: { normal: { honeycake: 1 }, hard: { honeycake: 1 } },
  },
  fmosswell2: {
    sharp: true, name: 'Barnaby Mosswell', human: 'mosswell', kind: 'duel', telling: 'dark', salt: 840, rematch: 56, tempo: [2.85, 1.78, 1.84],
    intro: 'Barnaby Mosswell has brushed his hat. "I have looked up which day it is," he says. "Shall we?"',
    team: () => [
      ['ambergast', 55, { temper: 'dogged', charm: 'mossyhat' }],
      ['strikewood', 55, { temper: 'bullish', charm: 'coffinnail' }],
      ['avalanthus', 56, { temper: 'bullish', charm: 'tidecord' }],
      ['oakestra', 56, { temper: 'brooding', charm: 'hagstone' }],
      ['chanterelder', 56, { temper: 'watchful' }],
      ['stiltimber', 57, { ace: true, temper: 'flinty', charm: 'lastwick' }],
    ],
    bag: { normal: { honeycake: 1 }, hard: { honeycake: 2 } },
  },
  ffarthing2: {
    sharp: true, name: 'Ferdinand', human: 'farthing', kind: 'duel', telling: 'dark', salt: 840, rematch: 56, tempo: [2.6, 1.36, 1.44],
    intro: 'Ferdinand Farthing has a dry handkerchief. "I only cry at the good ones now," he says. "Do your best."',
    team: () => [
      ['forgetmeknot', 55, { temper: 'watchful', charm: 'waxseal' }],
      ['posthaste', 55, { temper: 'dogged', charm: 'hagstone' }],
      ['whitherwight', 56, { temper: 'feverish', charm: 'gullfeather' }],
      ['chanterelder', 56, { temper: 'brooding', charm: 'tidecord' }],
      ['palimpseer', 56, { temper: 'brooding' }],
      ['motheaten', 57, { ace: true, temper: 'feverish', charm: 'pressedleaf' }],
    ],
    bag: { normal: { honeycake: 1 }, hard: { honeycake: 2 } },
  },
  // chapter seven, the Downwater. A man who holds a chain, a woman who pedals, a manager who has not slept, and a light. Anchorites and knellhulks would long have grown up at these levels, so they have
  dhaddow: {
    sharp: true, name: 'Cor Haddow', human: 'haddow', kind: 'duel', telling: 'dark', salt: 860, par: 57, rise: 2, tempo: [3.35, 1.3, 1.33],
    intro: 'Cor Haddow keeps hold of the chain with one hand. "Only for a minute," he says. "Go on, then."',
    team: () => [
      ['limpossible', 57, { temper: 'flinty', charm: 'mossyhat', moves: ['holdtight', 'rockslip', 'spiralstair', 'broadside'] }],
      ['cumulorca', 57, { temper: 'bullish', charm: 'hagstone', moves: ['spiralstair', 'bonewing', 'bigswing', 'stormfront'] }],
      ['hullwarden', 57, { temper: 'dogged', moves: ['broadside', 'spiralstair', 'runawaysledge', 'smudge'] }],
      ['steepletide', 57, { temper: 'brooding', charm: 'tidecord', moves: ['fourparts', 'floodgate', 'brassband', 'moongong'] }],
      ['sprattalion', 58, { temper: 'headlong', charm: 'coffinnail', moves: ['shoalin', 'spiralstair', 'elevenyards', 'loopdive'] }],
      ['helmitage', 59, { ace: true, temper: 'dogged', charm: 'lastwick', moves: ['sixfathoms', 'sunlance', 'knockknock', 'aurorafold'] }],
    ],
    bag: { normal: { pocketpotato: 1 }, hard: { pocketpotato: 1 } },
  },
  dcrabb: {
    name: 'Bosun Crabb', human: 'crabb', kind: 'duel', telling: 'bright', salt: 520, par: 58, rise: 4, tempo: [1.7, 2.4, 1.65],
    intro: 'Bosun Crabb does not get up. "I am having a sit," he says. "I can do this perfectly well from here."',
    team: () => [
      ['limpossible', 57, { temper: 'dogged', charm: 'mossyhat', moves: ['rockslip', 'plinthfall', 'spiralstair', 'holdtight'] }],
      ['steepletide', 58, { temper: 'brooding', moves: ['moongong', 'floodgate', 'brassband', 'undertow'] }],
      ['hullwarden', 58, { temper: 'flinty', moves: ['spiralstair', 'runawaysledge', 'anchordrop', 'smudge'] }],
      ['clamour', 59, { ace: true, temper: 'plain', charm: 'hagstone', moves: ['clapshut', 'brassband', 'prismlance', 'squeezebox'] }],
    ],
    bag: { normal: { pocketpotato: 1 }, hard: { pocketpotato: 1 } },
  },
  dbuyer1: {
    name: 'The Company', human: 'buyer', kind: 'duel', telling: 'bright', salt: 520, par: 58, rise: 3, tempo: [1.22, 2.45, 1.5],
    intro: 'The buyer stamps his own ticket. "One battle," he reads out. "Self-service. Please begin."',
    team: () => [
      ['posthaste', 58, { temper: 'dogged', moves: ['deadletter', 'spiralstair', 'knockknock', 'sixfathoms'] }],
      ['sprattle', 57, { temper: 'headlong', charm: 'coffinnail', moves: ['shoalin', 'elevenyards', 'broadside', 'loopdive'] }],
      ['helmit', 58, { temper: 'dogged', charm: 'mossyhat', moves: ['knockknock', 'aurorafold', 'anchordrop', 'sunlance'] }],
      ['gaslynx', 59, { ace: true, temper: 'feverish', charm: 'holedpenny', moves: ['bluejet', 'prismlance', 'lamplighters', 'crucible'] }],
    ],
    bag: { normal: { pocketpotato: 1 }, hard: { pocketpotato: 1 } },
  },
  djuno: {
    sharp: true, name: 'Juno', human: 'juno', kind: 'duel', telling: 'bright', salt: 520, par: 59, rise: 3, tempo: [3, 1.3, 1.28],
    intro: 'Juno stands in front of the wage board, with her arms out. "I\'m FINE," she says. "FIGHT me."',
    team: ({ starter, final }) => [
      ['shroudsail', 58, { temper: 'headlong', charm: 'gullfeather', moves: ['shoalin', 'longshadow', 'bigswing', 'loopdive'] }],
      ['harkenjack', 59, { temper: 'bullish', charm: 'coffinnail', moves: ['brassband', 'bonewing', 'fourparts', 'elevenyards'] }],
      ['briarbeau', 59, { temper: 'bullish', charm: 'hagstone', moves: ['hookandhug', 'thornwaltz', 'shoalin', 'longshadow'] }],
      ['motheaten', 59, { temper: 'feverish', charm: 'teacosy', moves: ['mothdust', 'lamplighters', 'pagestorm', 'goldengorse'] }],
      ['seahearse', 59, { temper: 'brooding', charm: 'mossyhat', moves: ['slowprocession', 'stormfront', 'longgoodbye', 'forkcall'] }],
      [final, starter === 'drumlin' ? 59 : 60, { ace: true, temper: 'plain', charm: 'lastwick' }],
    ],
    bag: { normal: { pocketpotato: 1 }, hard: { pocketpotato: 1 } },
  },
  dballast: {
    sharp: true, name: 'Minna Ballast', human: 'ballast', kind: 'duel', telling: 'bright', salt: 900, par: 60, rise: 2, sink: 1, tempo: [2.65, 1.68, 1.45],
    intro: 'Minna Ballast goes on pedalling. "If I stop, they all stop," she says. "So be quick, or be good."',
    team: () => [
      ['tuskboggan', 60, { temper: 'headlong', charm: 'coffinnail', moves: ['runawaysledge', 'elevenyards', 'shoalin', 'anvilfall'] }],
      ['sluicetoad', 60, { temper: 'dogged', charm: 'tidecord', moves: ['sixfathoms', 'floodgate', 'spiralstair', 'deadletter'] }],
      ['crucibeetle', 60, { temper: 'feverish', charm: 'teacosy', moves: ['fourparts', 'crucible', 'lamplighters', 'bluejet'] }],
      ['helmitage', 60, { temper: 'flinty', charm: 'mossyhat', moves: ['knockknock', 'sunlance', 'sixfathoms', 'housewarming'] }],
      ['urchandelier', 60, { temper: 'bullish', charm: 'burninglens', moves: ['clapshut', 'elevenyards', 'hailandfarewell', 'thornrush'] }],
      ['oakestra', 61, { ace: true, temper: 'brooding', charm: 'lastwick', moves: ['brassband', 'fourparts', 'treerings', 'knockknock'] }],
    ],
    bag: { normal: { pocketpotato: 1 }, hard: { pocketpotato: 2 } },
  },
  dbuyer2: {
    name: 'The Company', human: 'buyer', kind: 'duel', telling: 'dark', salt: 520, par: 61, rise: 3, tempo: [1.65, 2.2, 1.55],
    intro: 'The buyer looks at the water, and then at the ladder. "Everything is under control," she says.',
    team: () => [
      ['prickwick', 57, { temper: 'headlong', charm: 'waxseal', moves: ['clapshut', 'elevenyards', 'hailandfarewell', 'thornrush'] }],
      ['reflectre', 61, { temper: 'feverish', charm: 'gullfeather', moves: ['prismlance', 'slowprocession', 'sunlance', 'longgoodbye'] }],
      ['limpossible', 61, { temper: 'flinty', charm: 'mossyhat', moves: ['plinthfall', 'spiralstair', 'broadside', 'holdtight'] }],
      ['oakestra', 62, { ace: true, temper: 'plain', charm: 'hagstone', moves: ['brassband', 'treerings', 'moongong', 'knockknock'] }],
    ],
    bag: { normal: { pocketpotato: 1 }, hard: { pocketpotato: 1 } },
  },
  dflorin: {
    sharp: true, name: 'Miss Florin', human: 'florin', kind: 'duel', telling: 'dark', salt: 940, par: 62, rise: 2, sink: 2, tempo: [3.35, 1.54, 1.42],
    intro: 'Miss Florin puts down her eleventh cup. "Nobody has to ask," she says. "That is all I ever wanted."',
    team: () => [
      ['clamour', 61, { temper: 'flinty', charm: 'waxseal', moves: ['moongong', 'clapshut', 'squeezebox', 'namecall'] }],
      ['palimpseer', 62, { temper: 'brooding', charm: 'hagstone', moves: ['fourparts', 'sunlance', 'lamplighters', 'aurorafold'] }],
      ['redactyl', 62, { temper: 'feverish', charm: 'gullfeather', moves: ['moongong', 'strikethrough', 'undercurrent', 'inkblot'] }],
      ['plinthwalker', 62, { temper: 'dogged', charm: 'mossyhat', moves: ['stiltstep', 'rockslip', 'holdtight', 'deadletter'] }],
      ['urchandelier', 62, { temper: 'bullish', charm: 'coffinnail', moves: ['bringdown', 'elevenyards', 'clapshut', 'hailandfarewell'] }],
      ['seahearse', 63, { ace: true, temper: 'brooding', charm: 'lastwick', moves: ['slowprocession', 'stormfront', 'longgoodbye', 'forkcall'] }],
    ],
    bag: { normal: { pocketpotato: 1 }, hard: { pocketpotato: 2 } },
  },
  dlurelorn: {
    sharp: true, name: 'Lurelorn', human: null, kind: 'boss', telling: 'dark', salt: 0, par: 63, rise: 2, sink: 2, tempo: [2.12, 2.22, 1.6],
    intro: 'The light goes over you, and stops, and comes back. Behind it there are a great many teeth.',
    team: ({ story, starter }) => [
      ['lurelorn', story ? 62 : 64, { ace: true, temper: 'dogged', hpScale: story ? 2.7 : { drumlin: 3.8, tollkin: 3.6, stokit: 4.4 }[starter], moves: ['toothygrin', 'anchordrop', 'elevenyards', 'followthelight'] }],
    ],
  },
  dwyn: {
    sharp: true, name: 'Wyn Tarrow', human: 'wyn', kind: 'duel', telling: 'bright', salt: 1080, par: 64, rise: 4, tempo: [2.3, 1.45, 1.25],
    intro: 'Wyn Tarrow rolls up her sleeves. "Best of friends AFTER," she says, very loudly. "Not DURING."',
    team: () => [
      ['sprattalion', 63, { temper: 'headlong', charm: 'coffinnail', moves: ['shoalin', 'spiralstair', 'elevenyards', 'loopdive'] }],
      ['narwhorl', 63, { temper: 'bullish', charm: 'tidecord', moves: ['sixfathoms', 'spiralstair', 'cloudbreach', 'frostfern'] }],
      ['tuskboggan', 63, { temper: 'headlong', charm: 'barnacle', moves: ['runawaysledge', 'shoalin', 'anvilfall', 'elevenyards'] }],
      ['hullwarden', 63, { temper: 'flinty', charm: 'hagstone', moves: ['sixfathoms', 'spiralstair', 'anchordrop', 'smudge'] }],
      ['choralle', 64, { ace: true, temper: 'brooding', charm: 'lastwick', moves: ['fourparts', 'treerings', 'goldengorse', 'brassband'] }],
    ],
    bag: { normal: { honeycake: 1 }, hard: { honeycake: 1 } },
  },
  dhaddow2: {
    sharp: true, name: 'Cor Haddow', human: 'haddow', kind: 'duel', telling: 'dark', salt: 920, rematch: 64, tempo: [3.3, 1.4, 1.46],
    intro: 'Cor Haddow holds up both his hands, and looks at them. "Two, today," he says. "Mind yourself."',
    team: () => [
      ['limpossible', 63, { temper: 'flinty', charm: 'mossyhat', moves: ['holdtight', 'rockslip', 'spiralstair', 'broadside'] }],
      ['cumulorca', 63, { temper: 'bullish', charm: 'hagstone', moves: ['spiralstair', 'bonewing', 'bigswing', 'stormfront'] }],
      ['hullwarden', 63, { temper: 'dogged', moves: ['broadside', 'spiralstair', 'runawaysledge', 'smudge'] }],
      ['steepletide', 64, { temper: 'brooding', charm: 'tidecord', moves: ['fourparts', 'floodgate', 'brassband', 'moongong'] }],
      ['sprattalion', 64, { temper: 'headlong', charm: 'coffinnail', moves: ['shoalin', 'spiralstair', 'elevenyards', 'loopdive'] }],
      ['helmitage', 65, { ace: true, temper: 'dogged', charm: 'lastwick', moves: ['sixfathoms', 'sunlance', 'knockknock', 'aurorafold'] }],
    ],
    bag: { normal: { honeycake: 1 }, hard: { honeycake: 1 } },
  },
  dballast2: {
    sharp: true, name: 'Minna Ballast', human: 'ballast', kind: 'duel', telling: 'bright', salt: 920, rematch: 64, tempo: [2.6, 1.8, 1.52],
    intro: 'Minna Ballast has slept for nine hours. "It is somebody else\'s turn," she says. "So I have all day."',
    team: () => [
      ['tuskboggan', 63, { temper: 'headlong', charm: 'coffinnail' }],
      ['sluicetoad', 63, { temper: 'dogged', charm: 'tidecord' }],
      ['crucibeetle', 64, { temper: 'feverish', charm: 'teacosy' }],
      ['helmitage', 64, { temper: 'flinty', charm: 'mossyhat' }],
      ['urchandelier', 64, { temper: 'bullish', charm: 'burninglens' }],
      ['oakestra', 65, { ace: true, temper: 'brooding', charm: 'lastwick' }],
    ],
    bag: { normal: { honeycake: 1 }, hard: { honeycake: 2 } },
  },
  dflorin2: {
    sharp: true, name: 'Cordelia Florin', human: 'florin', kind: 'duel', telling: 'dark', salt: 920, rematch: 64, tempo: [3.35, 1.54, 1.42],
    intro: 'Miss Florin has a piece of paper. "Would you, if you have a moment," she reads out, "fight me. Please."',
    team: () => [
      ['clamour', 63, { temper: 'flinty', charm: 'waxseal', moves: ['moongong', 'clapshut', 'squeezebox', 'namecall'] }],
      ['palimpseer', 63, { temper: 'brooding', charm: 'hagstone', moves: ['fourparts', 'sunlance', 'lamplighters', 'aurorafold'] }],
      ['redactyl', 64, { temper: 'feverish', charm: 'gullfeather', moves: ['moongong', 'strikethrough', 'undercurrent', 'inkblot'] }],
      ['plinthwalker', 64, { temper: 'dogged', charm: 'mossyhat', moves: ['stiltstep', 'rockslip', 'holdtight', 'deadletter'] }],
      ['urchandelier', 64, { temper: 'bullish', charm: 'coffinnail', moves: ['bringdown', 'elevenyards', 'clapshut', 'hailandfarewell'] }],
      ['seahearse', 65, { ace: true, temper: 'brooding', charm: 'lastwick', moves: ['slowprocession', 'stormfront', 'longgoodbye', 'forkcall'] }],
    ],
    bag: { normal: { honeycake: 1 }, hard: { honeycake: 2 } },
  },
  // chapter eight, the Mint. Nine hats, one No, a lady who agrees with you, and a train that is only trying to be on time. Funnelmars and the rest change shape at 66 to 68, so Topping's lost property is still a boarrow
  mbuyer1: {
    name: 'The Company', human: 'buyer', kind: 'duel', telling: 'bright', salt: 560, par: 64, rise: 3, tempo: [1.44, 2.35, 1.5],
    intro: 'The buyer would love to. "Yes, of course," he says. "And afterwards you will sign for it. Lovely."',
    team: () => [
      ['stampony', 63, { temper: 'bullish', charm: 'teacosy', moves: ['rubberstamp', 'cairntoss', 'loosescrew', 'rockslip'] }],
      ['chuffin', 64, { temper: 'headlong', charm: 'coffinnail', moves: ['fullsteam', 'runawaysledge', 'bigswing', 'loopdive'] }],
      ['posthaste', 64, { temper: 'dogged', charm: 'hagstone', moves: ['deadletter', 'spiralstair', 'knockknock', 'sixfathoms'] }],
      ['urchandelier', 65, { ace: true, temper: 'bullish', charm: 'burninglens', moves: ['bringdown', 'shardspit', 'clapshut', 'hookandhug'] }],
    ],
    bag: { normal: { honeycake: 1 }, hard: { honeycake: 1 } },
  },
  mtopping: {
    sharp: true, name: 'Dorothea Topping', human: 'topping', kind: 'duel', telling: 'bright', salt: 1000, par: 65, rise: 2, sink: 1, tempo: [3.34, 1.22, 1.36],
    intro: 'Miss Topping takes off one hat and puts on another. "Champion," she says. "Until ten past. Then it is cakes."',
    team: () => [
      ['pigeonhole', 64, { temper: 'feverish', charm: 'gullfeather', moves: ['signhere', 'pagestorm', 'brassband', 'squeezebox'] }],
      ['boarrow', 65, { temper: 'bullish', charm: 'coffinnail', moves: ['payback', 'shoalin', 'rockslip', 'cairntoss'] }],
      ['cashmere', 65, { temper: 'brooding', charm: 'mossyhat', moves: ['lamplighters', 'attraction', 'elevenyards', 'sunlance'] }],
      ['helmitage', 65, { temper: 'dogged', charm: 'hagstone', moves: ['anchordrop', 'lampflare', 'knockknock', 'aurorafold'] }],
      ['trunkcall', 65, { temper: 'brooding', charm: 'tidecord', moves: ['trunkroute', 'moongong', 'stormfront', 'signhere'] }],
      ['funnelmar', 66, { ace: true, temper: 'headlong', charm: 'lastwick', moves: ['fullsteam', 'loosescrew', 'bigswing', 'knockknock'] }],
    ],
    bag: { normal: { honeycake: 1 }, hard: { honeycake: 1 } },
  },
  mbuyer2: {
    name: 'The Company', human: 'buyer', kind: 'duel', telling: 'dark', salt: 560, par: 66, rise: 3, tempo: [1.49, 2.38, 1.55],
    intro: 'The buyer holds on to his hat, because it wants to fall upwards. "No trouble at all," he says.',
    team: () => [
      ['magnettle', 65, { temper: 'brooding', charm: 'mossyhat', moves: ['attraction', 'treerings', 'lamplighters', 'snuffout'] }],
      ['boltergeist', 66, { temper: 'feverish', charm: 'gullfeather', moves: ['trunkroute', 'stormfront', 'brassband', 'knockknock'] }],
      ['boarrow', 66, { temper: 'bullish', charm: 'coffinnail', moves: ['payback', 'shoalin', 'cairntoss', 'elevenyards'] }],
      ['clamour', 67, { ace: true, temper: 'plain', charm: 'hagstone', moves: ['clapshut', 'signhere', 'prismlance', 'moongong'] }],
    ],
    bag: { normal: { honeycake: 1 }, hard: { honeycake: 1 } },
  },
  mjuno: {
    sharp: true, name: 'Juno', human: 'juno', kind: 'duel', telling: 'bright', salt: 560, par: 66, rise: 3, tempo: [3.07, 1.3, 1.3],
    intro: 'Juno is standing on the ceiling, and it suits her. "Best of friends AFTER," she says. "And mind my hat."',
    team: ({ starter, final }) => [
      ['shroudsail', 65, { temper: 'headlong', charm: 'gullfeather', moves: ['fullsteam', 'clapshut', 'bigswing', 'shoalin'] }],
      ['harkenjack', 66, { temper: 'bullish', charm: 'coffinnail', moves: ['brassband', 'bonewing', 'fourparts', 'elevenyards'] }],
      ['briarbeau', 66, { temper: 'bullish', charm: 'hagstone', moves: ['payback', 'thornwaltz', 'shoalin', 'longshadow'] }],
      ['seahearse', 66, { temper: 'brooding', charm: 'mossyhat', moves: ['slowprocession', 'stormfront', 'longgoodbye', 'trunkroute'] }],
      ['funnelmar', 66, { temper: 'headlong', charm: 'barnacle', moves: ['fullsteam', 'loosescrew', 'loopdive', 'knockknock'] }],
      [final, starter === 'drumlin' ? 66 : 67, { ace: true, temper: 'plain', charm: 'lastwick' }],
    ],
    bag: { normal: { honeycake: 1 }, hard: { honeycake: 1 } },
  },
  mnay: {
    sharp: true, name: 'Gaffer Nay', human: 'nay', kind: 'duel', telling: 'dark', salt: 1040, par: 67, rise: 2, sink: 1, tempo: [3.5, 1.22, 1.4],
    intro: 'Gaffer Nay folds his arms the other way up. "Will I go easy on you?" he says. "No."',
    team: () => [
      ['magnifig', 67, { temper: 'brooding', charm: 'tidecord', moves: ['attraction', 'brassband', 'lamplighters', 'treerings'] }],
      ['limpossible', 67, { temper: 'flinty', charm: 'mossyhat', moves: ['holdtight', 'rockslip', 'spiralstair', 'loosescrew'] }],
      ['sprattalion', 67, { temper: 'headlong', charm: 'coffinnail', moves: ['shoalin', 'spiralstair', 'payback', 'loopdive'] }],
      ['hullwarden', 67, { temper: 'dogged', charm: 'hagstone', moves: ['sixfathoms', 'floodgate', 'loosescrew', 'undertow'] }],
      ['tuskpayer', 68, { temper: 'bullish', charm: 'barnacle', moves: ['payback', 'stiltstep', 'elevenyards', 'rockslip'] }],
      ['scraphantom', 68, { ace: true, temper: 'feverish', charm: 'lastwick', moves: ['trunkroute', 'stormfront', 'moongong', 'brassband'] }],
    ],
    bag: { normal: { honeycake: 1 }, hard: { honeycake: 1 } },
  },
  mclerk: {
    name: 'The Night Clerk', human: 'buyer', kind: 'duel', telling: 'bright', salt: 580, par: 68, rise: 3, tempo: [1.92, 2.05, 1.55],
    intro: 'The clerk has been asked to work late since spring. "One battle," he says. "Then I must do the W\'s."',
    team: () => [
      ['stampony', 67, { temper: 'bullish', charm: 'teacosy', moves: ['rubberstamp', 'stiltstep', 'runawaysledge', 'rockslip'] }],
      ['redactyl', 67, { temper: 'feverish', charm: 'gullfeather', moves: ['moongong', 'strikethrough', 'pagestorm', 'inkblot'] }],
      ['palimpseer', 68, { temper: 'brooding', charm: 'waxseal', moves: ['signhere', 'sunlance', 'lamplighters', 'fourparts'] }],
      ['pigeonhole', 68, { ace: true, temper: 'feverish', charm: 'hagstone', moves: ['signhere', 'pagestorm', 'trunkroute', 'brassband'] }],
    ],
    bag: { normal: { honeycake: 1 }, hard: { honeycake: 1 } },
  },
  msterling: {
    sharp: true, name: 'Mrs. Sterling', human: 'sterling', kind: 'duel', telling: 'dark', salt: 1100, par: 69, rise: 2, sink: 2, tempo: [3.77, 1.34, 1.4],
    intro: 'Mrs. Sterling nods at everything you say. "Of course you may, my dears," she says. "Do go first."',
    team: () => [
      ['cashmere', 68, { temper: 'brooding', charm: 'mossyhat', moves: ['hookandhug', 'attraction', 'aurorafold', 'treerings'] }],
      ['reflectre', 69, { temper: 'feverish', charm: 'gullfeather', moves: ['prismlance', 'slowprocession', 'sunlance', 'longgoodbye'] }],
      ['plinthwalker', 69, { temper: 'dogged', charm: 'hagstone', moves: ['stiltstep', 'loosescrew', 'holdtight', 'deadletter'] }],
      ['magnifig', 69, { temper: 'brooding', charm: 'tidecord', moves: ['attraction', 'snuffout', 'treerings', 'spareparts'] }],
      ['trunkcall', 69, { temper: 'brooding', charm: 'waxseal', moves: ['trunkroute', 'squeezebox', 'signhere', 'stormfront'] }],
      ['stampede', 70, { ace: true, temper: 'bullish', charm: 'lastwick', moves: ['rubberstamp', 'stiltstep', 'anvilfall', 'wholehillside'] }],
    ],
    bag: { normal: { honeycake: 1 }, hard: { honeycake: 2 } },
  },
  mmillipaid: {
    sharp: true, name: 'Millipaid', human: null, kind: 'boss', telling: 'dark', salt: 0, par: 70, rise: 2, sink: 2, tempo: [2.4, 1.92, 1.6],
    intro: 'All its lamps are white. It is not looking at you. It is looking at the clock.',
    team: ({ story, starter }) => [
      ['millipaid', story ? 69 : 71, { ace: true, temper: 'dogged', hpScale: story ? 2.7 : { drumlin: 3.7, tollkin: 4.3, stokit: 4 }[starter], moves: ['squeezebox', 'brassband', 'fullsteam', 'allaboard'] }],
    ],
  },
  mpunch: {
    sharp: true, name: 'Percival Punch', human: 'inspector', kind: 'duel', telling: 'bright', salt: 1160, par: 71, rise: 4, tempo: [2.52, 1.13, 1.4],
    intro: 'Mr. Punch looks at his watch, and puts it away. "I have never had an afternoon before," he says.',
    team: () => [
      ['tuskpayer', 71, { temper: 'bullish', charm: 'hagstone', moves: ['payback', 'stiltstep', 'elevenyards', 'holdtight'] }],
      ['funnelmar', 70, { temper: 'headlong', charm: 'coffinnail', moves: ['fullsteam', 'loosescrew', 'bigswing', 'anvilfall'] }],
      ['stampede', 70, { temper: 'bullish', charm: 'teacosy', moves: ['rubberstamp', 'stiltstep', 'loosescrew', 'plinthfall'] }],
      ['scraphantom', 70, { temper: 'feverish', charm: 'gullfeather', moves: ['trunkroute', 'knockknock', 'stormfront', 'forkcall'] }],
      ['trunkcall', 71, { ace: true, temper: 'brooding', charm: 'lastwick', moves: ['trunkroute', 'signhere', 'squeezebox', 'stormfront'] }],
    ],
    bag: { normal: { honeycake: 1 }, hard: { honeycake: 1 } },
  },
  mtopping2: {
    sharp: true, name: 'Dorothea Topping', human: 'topping', kind: 'duel', telling: 'bright', salt: 1060, rematch: 71, tempo: [3.88, 1.46, 1.46],
    intro: 'Miss Topping has no hat on at all. "I have only the one job today," she says. "It is you."',
    team: () => [
      ['pigeonhole', 70, { temper: 'feverish', charm: 'gullfeather', moves: ['signhere', 'fourparts', 'brassband', 'namecall'] }],
      ['tuskpayer', 70, { temper: 'bullish', charm: 'coffinnail', moves: ['payback', 'stiltstep', 'rockslip', 'elevenyards'] }],
      ['cashmere', 70, { temper: 'brooding', charm: 'mossyhat', moves: ['lamplighters', 'attraction', 'treerings', 'sunlance'] }],
      ['helmitage', 71, { temper: 'dogged', charm: 'hagstone', moves: ['anchordrop', 'lampflare', 'knockknock', 'aurorafold'] }],
      ['trunkcall', 71, { temper: 'brooding', charm: 'tidecord', moves: ['trunkroute', 'moongong', 'stormfront', 'signhere'] }],
      ['funnelmar', 72, { ace: true, temper: 'headlong', charm: 'lastwick', moves: ['fullsteam', 'loosescrew', 'bigswing', 'knockknock'] }],
    ],
    bag: { normal: { honeycake: 1 }, hard: { honeycake: 1 } },
  },
  mnay2: {
    sharp: true, name: 'Gaffer Nay', human: 'nay', kind: 'duel', telling: 'dark', salt: 1060, rematch: 71, tempo: [3.7, 1.3, 1.46],
    intro: '"Do you want another go?" you ask. "No," says Gaffer Nay, and he is out of his chair already.',
    team: () => [
      ['magnifig', 70, { temper: 'brooding', charm: 'tidecord', moves: ['attraction', 'brassband', 'lamplighters', 'treerings'] }],
      ['limpossible', 70, { temper: 'flinty', charm: 'mossyhat', moves: ['holdtight', 'rockslip', 'plinthfall', 'loosescrew'] }],
      ['sprattalion', 70, { temper: 'headlong', charm: 'coffinnail', moves: ['shoalin', 'spiralstair', 'payback', 'loopdive'] }],
      ['hullwarden', 71, { temper: 'dogged', charm: 'hagstone', moves: ['sixfathoms', 'floodgate', 'loosescrew', 'undertow'] }],
      ['tuskpayer', 71, { temper: 'bullish', charm: 'barnacle', moves: ['payback', 'stiltstep', 'elevenyards', 'rockslip'] }],
      ['scraphantom', 72, { ace: true, temper: 'feverish', charm: 'lastwick', moves: ['trunkroute', 'stormfront', 'moongong', 'brassband'] }],
    ],
    bag: { normal: { honeycake: 1 }, hard: { honeycake: 2 } },
  },
  msterling2: {
    sharp: true, name: 'Augusta Sterling', human: 'sterling', kind: 'duel', telling: 'dark', salt: 1060, rematch: 71, tempo: [3.77, 1.42, 1.46],
    intro: '"May we go first?" you ask. Mrs. Sterling thinks about it, and she goes quite pink. "No," she says.',
    team: () => [
      ['magnifig', 71, { temper: 'brooding', charm: 'tidecord', moves: ['attraction', 'snuffout', 'brassband', 'spareparts'] }],
      ['cashmere', 70, { temper: 'brooding', charm: 'mossyhat', moves: ['treerings', 'attraction', 'aurorafold', 'payback'] }],
      ['reflectre', 70, { temper: 'feverish', charm: 'gullfeather', moves: ['prismlance', 'slowprocession', 'aurorafold', 'longgoodbye'] }],
      ['plinthwalker', 71, { temper: 'dogged', charm: 'hagstone', moves: ['wholehillside', 'loosescrew', 'holdtight', 'deadletter'] }],
      ['trunkcall', 71, { temper: 'brooding', charm: 'waxseal', moves: ['trunkroute', 'namecall', 'signhere', 'stormfront'] }],
      ['stampede', 72, { ace: true, temper: 'bullish', charm: 'lastwick', moves: ['rubberstamp', 'stiltstep', 'anvilfall', 'wholehillside'] }],
    ],
    bag: { normal: { honeycake: 1 }, hard: { honeycake: 2 } },
  },
  // chapter nine, Mount Applause. The Cup of Cups: whom you meet in the first two rounds is drawn out of a hat, six for the first and seven for the second; whoever was not drawn will have a friendly one with you afterwards
  kcaldis: {
    sharp: true, name: 'Caldis', human: 'caldis', kind: 'duel', telling: 'dark', salt: 1080, par: 73, rise: 4, sink: 1, tempo: [1.8, 1.35, 1.5],
    intro: 'Caldis has got a new coat for it. "I practised losing, on the boat," he says. "I was no good at it."',
    team: () => [
      ['tesserwing', 72, { temper: 'feverish', charm: 'gullfeather' }],
      ['cumulorca', 72, { temper: 'bullish', charm: 'tidecord' }],
      ['confyeti', 72, { temper: 'headlong', charm: 'coffinnail' }],
      ['aurorochs', 73, { temper: 'dogged', charm: 'waxseal' }],
      ['halcyr', 74, { ace: true, temper: 'brooding', charm: 'lastwick', moves: ['gustwheel', 'prismlance', 'forkcall', 'shardfield'] }],
    ],
    bag: { normal: { honeycake: 1 }, hard: { honeycake: 1 } },
  },
  ksable: {
    sharp: true, name: 'Sable', human: 'sable', kind: 'duel', telling: 'dark', salt: 1080, par: 73, rise: 4, sink: 1, tempo: [2.19, 1.42, 1.5],
    intro: 'Sable polishes one of her lenses. "I\'ve seen how this ends," she says. "It is a good one."',
    team: () => [
      ['murmaw', 72, { temper: 'watchful', charm: 'eeltooth' }],
      ['confyeti', 72, { temper: 'headlong', charm: 'coffinnail' }],
      ['smithereen', 72, { temper: 'flinty', charm: 'hagstone' }],
      ['clamour', 73, { temper: 'bullish', charm: 'mossyhat' }],
      ['reflectre', 74, { ace: true, temper: 'brooding', charm: 'lastwick' }],
    ],
    bag: { normal: { honeycake: 1 }, hard: { honeycake: 1 } },
  },
  krhona: {
    sharp: true, name: 'Rhona', human: 'rhona', kind: 'duel', telling: 'dark', salt: 1080, par: 73, rise: 4, sink: 1, tempo: [1.85, 1.29, 1.5],
    intro: 'Rhona has still got a spoon in her pocket. "Quick," she says. "The soup is getting cold."',
    team: () => [
      ['volcanoe', 72, { temper: 'brooding', charm: 'hagstone' }],
      ['harkenjack', 72, { temper: 'headlong', charm: 'coffinnail' }],
      ['crucibeetle', 72, { temper: 'flinty', charm: 'mossyhat' }],
      ['stampede', 73, { temper: 'bullish', charm: 'barnacle' }],
      ['glarion', 74, { ace: true, temper: 'brooding', charm: 'lastwick', moves: ['slagbreath', 'prismlance', 'sunlance', 'kilnburst'] }],
    ],
    bag: { normal: { honeycake: 1 }, hard: { honeycake: 1 } },
  },
  khollis: {
    sharp: true, name: 'Hollis', human: 'hollis', kind: 'duel', telling: 'dark', salt: 1080, par: 73, rise: 4, sink: 1, tempo: [2.08, 1.32, 1.5],
    intro: 'Hollis puts out his lamp, so that it is fair. "After you," he says.',
    team: () => [
      ['curfewl', 72, { temper: 'bullish', charm: 'coffinnail' }],
      ['redactyl', 72, { temper: 'feverish', charm: 'gullfeather' }],
      ['knockerby', 72, { temper: 'dogged', charm: 'hagstone' }],
      ['seahearse', 73, { temper: 'brooding', charm: 'mossyhat' }],
      ['candelhart', 74, { ace: true, temper: 'brooding', charm: 'lastwick', moves: ['sunlance', 'bluejet', 'slagbreath', 'kilnburst'] }],
    ],
    bag: { normal: { honeycake: 1 }, hard: { honeycake: 1 } },
  },
  kedric: {
    sharp: true, name: 'Edric', human: 'edric', kind: 'duel', telling: 'dark', salt: 1080, par: 73, rise: 4, sink: 1, tempo: [2.12, 1.29, 1.5],
    intro: 'Edric looks at the seats for a long time. "I built walls for less than this," he says.',
    team: () => [
      ['hullwarden', 72, { temper: 'dogged', charm: 'tidecord' }],
      ['archaeopetrel', 72, { temper: 'headlong', charm: 'coffinnail' }],
      ['ovadillo', 72, { temper: 'bullish', charm: 'barnacle' }],
      ['stiltimber', 73, { temper: 'flinty', charm: 'mossyhat' }],
      ['plinthwalker', 74, { ace: true, temper: 'dogged', charm: 'lastwick' }],
    ],
    bag: { normal: { honeycake: 1 }, hard: { honeycake: 1 } },
  },
  ksunniva: {
    sharp: true, name: 'Sunniva', human: 'sunniva', kind: 'duel', telling: 'bright', salt: 1080, par: 73, rise: 4, sink: 1, tempo: [2, 1.35, 1.5],
    intro: 'Sunniva has brought her skates. There is no ice. She has brought them anyway.',
    team: () => [
      ['tesserwing', 72, { temper: 'feverish', charm: 'gullfeather' }],
      ['narwhorl', 72, { temper: 'dogged', charm: 'tidecord' }],
      ['confyeti', 72, { temper: 'headlong', charm: 'coffinnail' }],
      ['aurorochs', 73, { temper: 'brooding', charm: 'waxseal' }],
      ['filigrebe', 74, { ace: true, temper: 'skittish', charm: 'lastwick' }],
    ],
    bag: { normal: { honeycake: 1 }, hard: { honeycake: 1 } },
  },
  kthorold: {
    sharp: true, name: 'Thorold', human: 'thorold', kind: 'duel', telling: 'dark', salt: 1120, par: 74, rise: 4, sink: 1, tempo: [2.27, 1.2, 1.5],
    intro: 'Thorold rings his bell once. "Fair and square," he says. "And then a sit down."',
    team: () => [
      ['tuskboggan', 73, { temper: 'headlong', charm: 'coffinnail' }],
      ['ovadillo', 73, { temper: 'flinty', charm: 'hagstone' }],
      ['avalanthus', 74, { temper: 'bullish', charm: 'tidecord' }],
      ['plinthwalker', 74, { temper: 'dogged', charm: 'waxseal' }],
      ['yakkordion', 75, { ace: true, temper: 'bullish', charm: 'lastwick' }],
    ],
    bag: { normal: { honeycake: 1 }, hard: { honeycake: 1 } },
  },
  kwilda: {
    sharp: true, name: 'Wilda', human: 'wilda', kind: 'duel', telling: 'bright', salt: 1120, par: 74, rise: 4, sink: 1, tempo: [2.17, 1.26, 1.5],
    intro: 'Wilda comes down out of the top row on a rope. "Sorry!" she says. "I was watching a bird."',
    team: () => [
      ['kitewyrm', 73, { temper: 'feverish', charm: 'gullfeather' }],
      ['lingerloth', 73, { temper: 'dogged', charm: 'mossyhat' }],
      ['marathorn', 74, { temper: 'headlong', charm: 'coffinnail' }],
      ['stiltimber', 74, { temper: 'flinty', charm: 'hagstone' }],
      ['briarbeau', 75, { ace: true, temper: 'bullish', charm: 'lastwick' }],
    ],
    bag: { normal: { honeycake: 1 }, hard: { honeycake: 1 } },
  },
  kmosswell: {
    sharp: true, name: 'Barnaby Mosswell', human: 'mosswell', kind: 'duel', telling: 'dark', salt: 1120, par: 74, rise: 4, sink: 1, tempo: [2.15, 1.32, 1.5],
    intro: 'Barnaby Mosswell has got moss on his number. "It grew," he says. "I hadn\'t the heart."',
    team: () => [
      ['ambergast', 73, { temper: 'dogged', charm: 'mossyhat' }],
      ['avalanthus', 73, { temper: 'bullish', charm: 'tidecord' }],
      ['oakestra', 74, { temper: 'brooding', charm: 'hagstone' }],
      ['chanterelder', 74, { temper: 'watchful', charm: 'teacosy' }],
      ['stiltimber', 75, { ace: true, temper: 'flinty', charm: 'lastwick' }],
    ],
    bag: { normal: { honeycake: 1 }, hard: { honeycake: 1 } },
  },
  khaddow: {
    sharp: true, name: 'Cor Haddow', human: 'haddow', kind: 'duel', telling: 'dark', salt: 1120, par: 74, rise: 4, sink: 1, tempo: [2.22, 1.32, 1.5],
    intro: 'Cor Haddow has taken off his helmet. It is very bright up here, and he likes it.',
    team: () => [
      ['limpossible', 73, { temper: 'flinty', charm: 'mossyhat', moves: ['holdtight', 'rockslip', 'spiralstair', 'slowquake'] }],
      ['cumulorca', 73, { temper: 'bullish', charm: 'hagstone' }],
      ['geyserene', 74, { temper: 'brooding', charm: 'tidecord' }],
      ['sprattalion', 74, { temper: 'headlong', charm: 'coffinnail' }],
      ['helmitage', 75, { ace: true, temper: 'dogged', charm: 'lastwick', moves: ['sixfathoms', 'sunlance', 'anvilfall', 'aurorafold'] }],
    ],
    bag: { normal: { honeycake: 1 }, hard: { honeycake: 1 } },
  },
  kballast: {
    sharp: true, name: 'Minna Ballast', human: 'ballast', kind: 'duel', telling: 'bright', salt: 1120, par: 74, rise: 4, sink: 1, tempo: [1.89, 1.35, 1.5],
    intro: 'Minna Ballast is selling programmes on the way in. "One each," she says. "No, keep your money."',
    team: () => [
      ['tuskboggan', 73, { temper: 'headlong', charm: 'coffinnail' }],
      ['sluicetoad', 73, { temper: 'dogged', charm: 'tidecord' }],
      ['smithereen', 74, { temper: 'flinty', charm: 'mossyhat' }],
      ['urchandelier', 74, { temper: 'bullish', charm: 'burninglens' }],
      ['oakestra', 75, { ace: true, temper: 'brooding', charm: 'lastwick' }],
    ],
    bag: { normal: { honeycake: 1 }, hard: { honeycake: 1 } },
  },
  ktopping: {
    sharp: true, name: 'Dorothea Topping', human: 'topping', kind: 'duel', telling: 'bright', salt: 1120, par: 74, rise: 4, sink: 1, tempo: [2.16, 1.35, 1.5],
    intro: 'Miss Topping takes off the cake hat and puts on the champion\'s. It still fits.',
    team: () => [
      ['pigeonhole', 73, { temper: 'feverish', charm: 'gullfeather', moves: ['signhere', 'fourparts', 'brassband', 'pagestorm'] }],
      ['cashmere', 73, { temper: 'brooding', charm: 'mossyhat', moves: ['lamplighters', 'attraction', 'treerings', 'sunlance'] }],
      ['scorecrow', 74, { temper: 'headlong', charm: 'tidecord', moves: ['finalscore', 'stormfront', 'trunkroute', 'pagestorm'] }],
      ['tuskpayer', 74, { temper: 'bullish', charm: 'coffinnail', moves: ['payback', 'stiltstep', 'rockslip', 'elevenyards'] }],
      ['funnelmar', 75, { ace: true, temper: 'headlong', charm: 'lastwick', moves: ['fullsteam', 'loosescrew', 'bigswing', 'anvilfall'] }],
    ],
    bag: { normal: { honeycake: 1 }, hard: { honeycake: 1 } },
  },
  knay: {
    sharp: true, name: 'Gaffer Nay', human: 'nay', kind: 'duel', telling: 'dark', salt: 1120, par: 74, rise: 4, sink: 1, tempo: [2.84, 1.29, 1.5],
    intro: '"Is it hard," you ask, "the right way up?" "No," says Gaffer Nay. He looks a bit green.',
    team: () => [
      ['magnifig', 73, { temper: 'brooding', charm: 'tidecord', moves: ['attraction', 'brassband', 'lamplighters', 'treerings'] }],
      ['limpossible', 73, { temper: 'flinty', charm: 'mossyhat', moves: ['holdtight', 'rockslip', 'plinthfall', 'loosescrew'] }],
      ['ovadillo', 74, { temper: 'bullish', charm: 'barnacle', moves: ['applause', 'shoalin', 'rockslip', 'payback'] }],
      ['hullwarden', 74, { temper: 'dogged', charm: 'hagstone', moves: ['sixfathoms', 'floodgate', 'loosescrew', 'undertow'] }],
      ['scraphantom', 75, { ace: true, temper: 'feverish', charm: 'lastwick', moves: ['trunkroute', 'stormfront', 'moongong', 'brassband'] }],
    ],
    bag: { normal: { honeycake: 1 }, hard: { honeycake: 1 } },
  },
  kwin1: {
    name: 'A winner', human: 'winner', kind: 'duel', telling: 'bright', salt: 600, par: 71, rise: 3, tempo: [1.42, 2.3, 1.5],
    intro: 'The gentleman gives himself a cup before you have started. "To save time," he says.',
    team: () => [
      ['tantrumpet', 70, { temper: 'bullish', charm: 'teacosy', moves: ['brassband', 'itwasout', 'slagbreath', 'bluejet'] }],
      ['pumouse', 71, { temper: 'headlong', charm: 'gullfeather', moves: ['floataway', 'rockslip', 'bigswing', 'plinthfall'] }],
      ['roarsette', 71, { temper: 'headlong', charm: 'coffinnail', moves: ['photofinish', 'blueribbon', 'bonewing', 'elevenyards'] }],
      ['scorecrow', 72, { ace: true, temper: 'feverish', charm: 'hagstone', moves: ['stormfront', 'trunkroute', 'pagestorm', 'finalscore'] }],
    ],
    bag: { normal: { honeycake: 1 }, hard: { honeycake: 1 } },
  },
  kwin2: {
    name: 'A winner', human: 'winner', kind: 'duel', telling: 'bright', salt: 620, par: 72, rise: 3, tempo: [2.2, 1.9, 1.25],
    intro: '"I should tell you," says the lady, "that I have already won." She has. It says so on her hat.',
    team: () => [
      ['applaudillo', 72, { temper: 'bullish', charm: 'coffinnail', moves: ['applause', 'shoalin', 'rockslip', 'plinthfall'] }],
      ['confyeti', 72, { temper: 'headlong', charm: 'gullfeather', moves: ['confetti', 'shoalin', 'bigswing', 'photofinish'] }],
      ['smithereen', 72, { temper: 'flinty', charm: 'mossyhat', moves: ['pickupthepieces', 'loosescrew', 'clapshut', 'snuffout'] }],
      ['equaniphant', 73, { ace: true, temper: 'brooding', charm: 'burninglens', moves: ['brassband', 'onelongnote', 'bluejet', 'namecall'] }],
    ],
    bag: { normal: { honeycake: 1 }, hard: { honeycake: 1 } },
  },
  ksam: {
    sharp: true, name: 'Second Sam', human: 'sam', kind: 'duel', telling: 'dark', salt: 1100, par: 73, rise: 3, sink: 1, tempo: [3.3, 1.25, 1.36],
    intro: 'Second Sam puts down his spoon. "I should tell you how this ends," he says. "I lose. Watch closely."',
    team: () => [
      ['geyserene', 72, { temper: 'brooding', charm: 'tidecord', moves: ['oldfaithful', 'floodgate', 'pagestorm', 'undercurrent'] }],
      ['enormouse', 72, { temper: 'dogged', charm: 'mossyhat', moves: ['softlanding', 'rockslip', 'bigswing', 'plinthfall'] }],
      ['volcanoe', 73, { temper: 'brooding', charm: 'burninglens', moves: ['bowwave', 'bluejet', 'rockslip', 'kilnburst'] }],
      ['cashmere', 73, { temper: 'brooding', charm: 'hagstone', moves: ['attraction', 'treerings', 'lamplighters', 'payback'] }],
      ['marathorn', 74, { ace: true, temper: 'dogged', charm: 'lastwick', moves: ['secondwind', 'thornwaltz', 'photofinish', 'bigswing'] }],
    ],
    bag: { normal: { honeycake: 1 }, hard: { honeycake: 1 } },
  },
  kkeep: {
    name: 'The Keeper of the Cups', human: 'winner', kind: 'duel', telling: 'dark', salt: 640, par: 74, rise: 3, tempo: [1.8, 2.1, 1.5],
    intro: '"Nobody comes down here," says the Keeper. "I have got a cup for that as well."',
    team: () => [
      ['smithereen', 73, { temper: 'flinty', charm: 'hagstone', moves: ['pickupthepieces', 'anvilfall', 'clapshut', 'loosescrew'] }],
      ['volcanoe', 74, { temper: 'brooding', charm: 'burninglens', moves: ['bowwave', 'kilnburst', 'bluejet', 'rockslip'] }],
      ['ovadillo', 74, { temper: 'bullish', charm: 'coffinnail', moves: ['ovation', 'shoalin', 'rockslip', 'payback'] }],
      ['equaniphant', 75, { ace: true, temper: 'brooding', charm: 'lastwick', moves: ['onelongnote', 'brassband', 'bluejet', 'slagbreath'] }],
    ],
    bag: { normal: { honeycake: 1 }, hard: { honeycake: 1 } },
  },
  kvic: {
    sharp: true, name: 'Victoria Laurel', human: 'laurel', kind: 'duel', telling: 'bright', salt: 1300, par: 75, rise: 2, sink: 1, tempo: [2.74, 1.16, 1.4],
    intro: 'Victoria Laurel stands very straight. "I have never lost," she says. Her hands are cold.',
    team: () => [
      ['scorecrow', 74, { temper: 'headlong', charm: 'gullfeather', moves: ['finalscore', 'stormfront', 'trunkroute', 'pagestorm'] }],
      ['ovadillo', 74, { temper: 'bullish', charm: 'hagstone', moves: ['ovation', 'shoalin', 'rockslip', 'payback'] }],
      ['geyserene', 75, { temper: 'brooding', charm: 'tidecord', moves: ['oldfaithful', 'washday', 'undercurrent', 'pagestorm'] }],
      ['equaniphant', 75, { temper: 'brooding', charm: 'mossyhat', moves: ['onelongnote', 'brassband', 'bluejet', 'slagbreath'] }],
      ['confyeti', 75, { temper: 'headlong', charm: 'coffinnail', moves: ['confetti', 'photofinish', 'shoalin', 'bigswing'] }],
      ['roarsette', 76, { ace: true, temper: 'headlong', charm: 'lastwick', moves: ['blueribbon', 'photofinish', 'skybreaker', 'bonewing'] }],
    ],
    bag: { normal: { honeycake: 1 }, hard: { honeycake: 1 } },
  },
  kfriend: {
    sharp: true, name: 'Victoria Laurel', human: 'laurel', kind: 'duel', telling: 'bright', salt: 1300, par: 77, rise: 3, sink: 1, tempo: [3.27, 1.35, 1.4],
    intro: '"I might lose," says Victoria Laurel. She tries how it sounds. "I might LOSE!" She has never looked so awake.',
    team: () => [
      ['scorecrow', 76, { temper: 'headlong', charm: 'gullfeather', moves: ['finalscore', 'stormfront', 'trunkroute', 'signhere'] }],
      ['marathorn', 76, { temper: 'dogged', charm: 'hagstone', moves: ['secondwind', 'photofinish', 'loopdive', 'bigswing'] }],
      ['geyserene', 77, { temper: 'brooding', charm: 'tidecord', moves: ['oldfaithful', 'washday', 'undercurrent', 'frostfern'] }],
      ['equaniphant', 77, { temper: 'brooding', charm: 'mossyhat', moves: ['onelongnote', 'brassband', 'bluejet', 'namecall'] }],
      ['confyeti', 77, { temper: 'headlong', charm: 'coffinnail', moves: ['confetti', 'photofinish', 'shoalin', 'payback'] }],
      ['roarsette', 78, { ace: true, temper: 'headlong', charm: 'lastwick', moves: ['blueribbon', 'photofinish', 'skybreaker', 'ninth'] }],
    ],
    bag: { normal: { honeycake: 1 }, hard: { honeycake: 2 } },
  },
  ksam2: {
    sharp: true, name: 'Second Sam', human: 'sam', kind: 'duel', telling: 'dark', salt: 1160, par: 77, rise: 3, sink: 1, tempo: [3, 1.31, 1.23],
    intro: '"Oh, go on," says Second Sam. "I have not lost since Tuesday."',
    team: () => [
      ['geyserene', 76, { temper: 'brooding', charm: 'tidecord', moves: ['oldfaithful', 'washday', 'frostfern', 'undercurrent'] }],
      ['enormouse', 76, { temper: 'dogged', charm: 'mossyhat', moves: ['softlanding', 'rockslip', 'knockknock', 'plinthfall'] }],
      ['volcanoe', 77, { temper: 'brooding', charm: 'burninglens', moves: ['bowwave', 'everycandle', 'rockslip', 'kilnburst'] }],
      ['cashmere', 77, { temper: 'brooding', charm: 'hagstone', moves: ['attraction', 'signhere', 'treerings', 'payback'] }],
      ['marathorn', 78, { ace: true, temper: 'dogged', charm: 'lastwick', moves: ['secondwind', 'thornwaltz', 'photofinish', 'loopdive'] }],
    ],
    bag: { normal: { honeycake: 1 }, hard: { honeycake: 2 } },
  },
  kjuno: {
    sharp: true, name: 'Juno', human: 'juno', kind: 'duel', telling: 'bright', salt: 1400, par: 77, rise: 2, sink: 1, tempo: [2.32, 1.23, 1.35],
    intro: 'Juno looks at all those people, and then at you. Then she looks only at you. "Best of friends AFTER," she says.',
    team: ({ final }) => [
      ['harkenjack', 75, { temper: 'bullish', charm: 'coffinnail', moves: ['brassband', 'bonewing', 'fourparts', 'elevenyards'] }],
      ['shroudsail', 75, { temper: 'headlong', charm: 'gullfeather', moves: ['fullsteam', 'clapshut', 'bigswing', 'shoalin'] }],
      ['briarbeau', 76, { temper: 'bullish', charm: 'hagstone', moves: ['payback', 'thornwaltz', 'shoalin', 'longshadow'] }],
      ['seahearse', 76, { temper: 'brooding', charm: 'mossyhat', moves: ['slowprocession', 'stormfront', 'longgoodbye', 'trunkroute'] }],
      ['funnelmar', 76, { temper: 'headlong', charm: 'barnacle', moves: ['fullsteam', 'loosescrew', 'anvilfall', 'bigswing'] }],
      [final, 77, { ace: true, temper: 'plain', charm: 'lastwick' }],
    ],
    bag: { normal: { honeycake: 1 }, hard: { honeycake: 2 } },
  },
  kjuno2: {
    sharp: true, name: 'Juno', human: 'juno', kind: 'duel', telling: 'bright', salt: 1400, rematch: 78, tempo: [2.68, 1.3, 1.35],
    intro: '"That\'s one more," says Juno. She has a list. She is quite proud of it.',
    team: ({ final }) => [
      ['harkenjack', 76, { temper: 'bullish', charm: 'coffinnail', moves: ['brassband', 'bonewing', 'fourparts', 'elevenyards'] }],
      ['shroudsail', 76, { temper: 'headlong', charm: 'gullfeather', moves: ['fullsteam', 'clapshut', 'bigswing', 'shoalin'] }],
      ['briarbeau', 77, { temper: 'bullish', charm: 'hagstone', moves: ['payback', 'thornwaltz', 'shoalin', 'longshadow'] }],
      ['seahearse', 77, { temper: 'brooding', charm: 'mossyhat', moves: ['slowprocession', 'stormfront', 'curfew', 'trunkroute'] }],
      ['confyeti', 77, { temper: 'headlong', charm: 'barnacle', moves: ['confetti', 'photofinish', 'shoalin', 'payback'] }],
      [final, 78, { ace: true, temper: 'plain', charm: 'lastwick' }],
    ],
    bag: { normal: { honeycake: 1 }, hard: { honeycake: 2 } },
  },
  /** The first of the big ones that really has to be beaten. */
  kchampyre: {
    sharp: true, name: 'Champyre', human: null, kind: 'boss', telling: 'dark', salt: 0, par: 78, rise: 2, sink: 2, tempo: [1.6, 1.9, 1.6],
    intro: 'All of its cups are looking at you. "Go on," says the whole of it. "Show me how it is DONE."',
    team: ({ story, starter }) => [
      ['champyre', story ? 76 : 78, { ace: true, temper: 'dogged', hpScale: story ? 2.5 : { drumlin: 3.4, tollkin: 3.8, stokit: 3.6 }[starter] || 3.6, moves: ['stormfront', 'kilnburst', 'bluejet', 'firstplace'] }],
    ],
  },
  // the four that came home, one that lets go, one that waits to be asked, and one that comes when she likes. Wild, so a chime can be rung; song: they have the big music all the same. at: the level they stand at; par, sink and rise do the rest
  ...Object.fromEntries([['xlull', 'lull', 42, 'dogged', 2.3, 2.5, ['floodgate', 'lampflare', 'aurorafold', 'twelfthwave']], ['xtidewife', 'tidewife', 42, 'bullish', 2.4, 1.75, ['undertow', 'moongong', 'prismlance', 'washday']], ['xnightcoat', 'nightcoat', 42, 'brooding', 2.2, 2.1, ['curfew', 'drownedwhisper', 'aurorafold', 'coatover']], ['xkettlewind', 'kettlewind', 50, 'brooding', 2.3, 2, ['pagestorm', 'bluejet', 'sunlance', 'kettleson']], ['xfirstfall', 'firstfall', 57, 'brooding', 2.3, 1.8, ['pagestorm', 'goldengorse', 'treerings', 'firstleaf']], ['xmanyhands', 'manyhands', 64, 'bullish', 2.3, 2.12, ['hottoast', 'spiralstair', 'elevenyards', 'manyhands']], ['xnonesuch', 'nonesuch', 71, 'headlong', 4.8, 2.55, ['loosescrew', 'clapshut', 'elevenyards', 'ninth']], ['xevenso', 'evenso', 78, 'brooding', 3, 2, ['liedown', 'earlylight', 'aurorafold', 'photofinish']]].map(([id, omen, at, temper, big, bite, moves]) => [id, {
    name: null, human: null, kind: 'wild', song: 'boss', telling: null, salt: 0, par: at, rise: 6, sink: 3, steep: 1, intro: null, sharp: true, wild: [1, bite, bite + 0.2],      // wild: how much harder they hit than a wild omen does
    team: ({ story, hard }) => [[omen, story ? at - 2 : at, { ace: true, temper, moves, hpScale: big + (story ? -0.4 : hard ? 0.3 : 0) }]],
  }])),
};
/** Everybody who gives their word before a fight: not the seven great ones, who are wild. */
export const FOE_IDS = Object.keys(FOES).filter((id) => id[0] !== 'x');
/** Chapter two and everything after it: people who have been at this for longer, in fights with a tempo of their own. */
const far = (id) => 'vwhrfdmk'.includes(id[0]) && id !== 'fisher' && !id.startsWith('maro'); // the fisher of the isle and Maro came before the letters did
/** In story order, for anything that wants one chapter's battles and not the other's. */
export const CHAPTER_TWO = FOE_IDS.filter((id) => id[0] === 'v'), CHAPTER_THREE = FOE_IDS.filter((id) => id[0] === 'w'), CHAPTER_FOUR = FOE_IDS.filter((id) => id[0] === 'h'), CHAPTER_FIVE = FOE_IDS.filter((id) => id[0] === 'r'), CHAPTER_SIX = FOE_IDS.filter((id) => id[0] === 'f' && far(id)), CHAPTER_SEVEN = FOE_IDS.filter((id) => id[0] === 'd'), CHAPTER_EIGHT = FOE_IDS.filter((id) => id[0] === 'm' && far(id)), CHAPTER_NINE = FOE_IDS.filter((id) => id[0] === 'k' && far(id));

/** Nobody brings an omen that is too young for the shape it is in, or too old for it. */
const inShape = (id, lv) => Math.min((OMENS[id].evolve?.level ?? 99) - 1, Math.max(Object.values(OMENS).find((o) => o.evolve?.to === id)?.evolve.level || 1, lv));
/** In the Downwater and the Mint the grown shapes are so new that somebody who hurries would meet one four levels above his own: then it is still the small one. */
const notYet = (id, lv) => { const small = Object.keys(OMENS).find((k) => OMENS[k].evolve?.to === id); return small && lv < OMENS[small].evolve.level - 1 ? small : id; };
/** Five omens against three or four would take all evening. In chapter two's sworn fights every blow lands harder, yours most of all: [on them, on you, on you on Hard]. */
const TEMPO = [2.2, 1.7, 1.75];
/** The shape an omen has at this level. */
const grownUp = (id, lv) => { while (OMENS[id].evolve?.level <= lv) id = OMENS[id].evolve.to; return id; };
const SINK = { story: 7, normal: 5, hard: 4 };
const GRAIN = { story: 3, normal: 5, hard: 7 }, SECOND = { story: 4, normal: 7, hard: 10 }; // chapter two's people have been at this for longer

/**
 * Build a foe ready for createBattle: createBattle({mine, foe: makeFoe('maro', {...}), kind: foe.kind, weather: foe.weather, ...}).
 * opts: {told: how often you have won this one already, for the four that grow (four times at most: more vigor, and harder blows; nobody can be above fifty, so past that they grow instead), falls: how often it has beaten you in a row (from the second time on it comes a level lower each time, three at most, and after chapter one from the fourth time on its blows grow softer and yours harder, so that no team is stuck for ever; not on Hard), difficulty, starter, level (player's best level: see par, and rematches rise all the way to meet it), rng}
 */
export function makeFoe(id, { difficulty = 'normal', starter = 'drumlin', level = 0, falls = 0, told = 0, rng } = {}) {
  const f = FOES[id];
  if (!f) throw new Error('unknown foe: ' + id);
  const pick = JUNO_PICK[starter] || 'stokit';
  // the island's people keep practising while you are away: once you are past what chapter one asked of anybody, a rematch meets you where you are, in the shapes that go with it
  const later = f.rematch && level > (far(id) ? 0 : 20);
  const kind = difficulty === 'hard' ? 0 : Math.min(3, Math.max(0, falls - 1)), lift = -kind + (f.rematch ? Math.max(0, later ? level - f.rematch + (id === 'maro2' ? 1 : 0) : Math.min(4, level - f.rematch))
    : f.par && level ? Math.max(-SINK[difficulty] - (f.sink || 0), Math.min(difficulty === 'story' ? 0 : f.rise, Math.round((level - f.par) * (level >= f.par ? 0.8 : f.steep || (far(id) ? 1.2 : 2))))) : 0);
  const grown = f.grows ? Math.min(4, told) + Math.max(0, 42 + lift - MAX_LEVEL) : 0;
  const team = f.team({ starter, pick, grown: GROWN[pick], final: FINAL[pick], hard: difficulty === 'hard', story: difficulty === 'story', told: grown });
  const party = team.map(([omen, lv, { ace, only, ...opts }]) => {
    if ('dm'.includes(id[0]) && far(id) && !f.rematch) omen = notYet(omen, lv + lift);
    if (omen === FINAL[pick]) omen = notYet(omen, lv + lift);      // Juno's grows up when yours does
    const two = far(id) || later, mon = makeMon(later ? grownUp(omen, lv + lift) : omen, two && !later ? inShape(omen, lv + lift) : lv + lift, { grain: (two ? SECOND : GRAIN)[difficulty], rng, ...opts });
    if (ace) mon.ace = true;
    for (const m of mon.moves) if (only?.[m.id]) m.uses = only[m.id]; else if (MOVES[m.id].effects.heal || MOVES[m.id].effects.warm) m.uses = Math.min(m.uses, 2);      // a foe that mends turn after turn is a wall, not a fight
    return mon;
  });
  // somebody who will fight you all day bets less each time you turn up stronger
  const ace = Math.max(...party.map((m) => m.level)), salt = f.again && level ? Math.round(f.salt * Math.min(1, Math.max(0.2, 1 - 0.15 * (level - ace - 2)))) : f.salt;
  const ease = difficulty === 'hard' ? 0 : Math.min(4, Math.max(0, falls - 3)), tempo = (f.tempo || TEMPO).map((x, i) => x * (i ? (1 - 0.08 * ease) * (1 + (f.grows || 0) * grown) : (1 + 0.08 * ease) * (difficulty === 'normal' && far(id) && f.kind === 'duel' ? 0.84 : 1)));      // 0.84: they no longer fell anybody healthy in one blow (js/battle/engine.js, ONE_BLOW), so they stand a little longer themselves
  return { id, name: f.name, human: f.human, kind: f.kind, party, ai: f.sharp && difficulty === 'normal' ? 'keen' : null, telling: f.telling, bag: { ...(f.bag?.[difficulty] || {}) }, salt, intro: f.intro, weather: f.weather || null, lasting: far(id), par: f.par ? f.par + (far(id) ? { f: 2, d: 2, m: 4 }[id[0]] || 0 : 0) : 0, /* only for what is learnt: the Everleaf, the Downwater and the Mint teach a little faster, or nobody would leave them at fifty-six, sixty-three and seventy-one */ crew: far(id) && id[0] !== 'v' ? 6 : 5, tempo: f.wild ? [f.wild[0], difficulty === 'story' ? 1.5 : f.wild[difficulty === 'hard' ? 2 : 1]] : far(id) || later ? [tempo[0], tempo[difficulty === 'hard' ? 2 : 1]] : null };
}

/** What level a wild omen stands at, anywhere but on the isle (isleLevel). `s` is a line of ZONES ({omen, min, max}), `best` the player's best level. Somebody who comes late, or strong,
 *  finds the land up to four levels stronger, so what they catch there can walk beside the omens they already have. It never outgrows its own shape, nor is it too young for it.
 *  along (the Everleaf): it keeps up with you for good, the best of them one level behind.
 *  If the land itself asks for a small one that is older than that (a gullrag of the fen, at twenty-five), it is one that nobody ever swore an oath with: it changes shape after its first win beside you. */
export function wildLevel(s, best = 0, rnd = Math.random) {
  const lift = Math.max(0, s.along ? best - 1 - s.max : Math.min(4, best - 2 - s.max)), next = OMENS[s.omen].evolve?.level ?? 99, born = Object.values(OMENS).find((o) => o.evolve?.to === s.omen)?.evolve.level || 1;
  return Math.max(born, Math.min(s.min >= next ? 99 : next - 1, s.min + lift + Math.floor(rnd() * (s.max - s.min + 1))));
}

/** The same for the isle, where they stay as small as they are, but for one in three: once you have outgrown a place, it stands about where your best one does,
 *  so that there is always somebody left who can take a blow and be won over. */
export function isleLevel(s, best = 0, rnd = Math.random) {
  return best - 2 > s.max && rnd() < 1 / 3 ? wildLevel({ ...s, min: best - 2, max: best + 1 }, 0, rnd) : wildLevel(s, 0, rnd);
}

/** Who roams where in the Everleaf: js/everleaf/layout.js hands these to its ZONES, and tests/chapter6.mjs walks them. The small ones change shape at 50 to 52, so wherever people come later than that somebody grown stands with them:
 *  every place has something near your own level that can be won over. */
const roams = (omen, weight, min, max, when) => ({ omen, weight, min, max, along: true, ...(when && { when }) });
export const EVERLEAF = {
  river: [roams('posthaste', 3, 47, 48), roams('clingle', 4, 47, 48), roams('sluicetoad', 1.5, 47, 49)],
  longswing: [roams('twigget', 4, 47, 49), roams('nibbet', 4, 48, 50), roams('acornet', 3, 48, 50), roams('lingerloth', 2.5, 49, 51), roams('kitewyrm', 1, 49, 51)],
  underleaf: [roams('mushlet', 5, 48, 50), roams('clingle', 2, 47, 49), roams('grimelet', 4, 49, 51), roams('blotwink', 1, 48, 50)],
  mossring: [roams('twigget', 2, 48, 49), roams('acornet', 3, 49, 50), roams('peatwyrm', 3, 51, 52), roams('forgetmeknot', 2, 51, 52)],
  deepwood: [roams('stiltimber', 3, 50, 52), roams('briarbeau', 3, 50, 52), roams('peatwyrm', 3, 51, 53), roams('forgetmeknot', 1.5, 51, 53), roams('ambergast', 1.6, 51, 53), roams('chanterelder', 0.8, 51, 53)],
  eldest: [roams('nibbet', 3, 49, 51), roams('forgetmeknot', 3, 51, 53), roams('lingerloth', 2, 51, 53), roams('grimelet', 2, 51, 53, 'night')],
  ringwood: [roams('mushlet', 3, 49, 50), roams('nibbet', 2, 50, 51), roams('mirrikin', 4, 52, 54), roams('forgetmeknot', 3, 52, 54)],
  crown: [roams('kitewyrm', 3, 53, 55), roams('filigrebe', 2, 53, 55), roams('forgetmeknot', 1.5, 53, 55), roams('motheaten', 1.2, 53, 55, 'night')],
};
/** The same for the Downwater: js/downwater/layout.js hands these to its ZONES. The small ones there change shape at 57 to 59, so from Sunk Cost on somebody grown stands with them. */
export const DOWNWATER = {
  landing: [roams('limplet', 4, 55, 56), roams('polypip', 4, 55, 56), roams('posthaste', 2.5, 56, 58)],
  plumb: [roams('helmit', 4, 55, 57), roams('limplet', 2, 55, 56), roams('sluicetoad', 2.5, 57, 59)],
  tables: [roams('polypip', 4, 55, 56), roams('sprattle', 4, 56, 57), roams('limplet', 2, 55, 56), roams('hansom', 1, 56, 57), roams('narwhelk', 3.5, 57, 59)],
  kelpwood: [roams('hansom', 3, 56, 57), roams('sprattle', 2, 56, 57), roams('clingle', 3, 57, 59), roams('lingerloth', 1.2, 57, 59)],
  sunkcost: [roams('helmit', 3, 57, 58), roams('prickwick', 2, 56, 57), roams('mirrikin', 3, 58, 60), roams('knockerby', 1.5, 58, 60)],
  holds: [roams('prickwick', 2, 57, 57), roams('helmit', 2, 58, 58), roams('knockerby', 3, 60, 62), roams('mirrikin', 2, 60, 62)],
  garden: [roams('clamour', 3, 60, 62), roams('choralle', 1.2, 60, 62), roams('prickwick', 2, 57, 57), roams('sluicetoad', 2, 60, 62)],
  potground: [roams('clamour', 5, 61, 63), roams('hullwarden', 1.5, 61, 63), roams('sprattalion', 1.2, 61, 63), roams('helmit', 1.5, 58, 58)],
  trench: [roams('blotwink', 5, 61, 63), roams('urchandelier', 1.2, 61, 63), roams('seahearse', 1.2, 61, 63, 'night'), roams('hullwarden', 1.5, 61, 63), roams('prickwick', 1, 57, 57)],
};

/** The same for the Mint: js/mint/layout.js hands these to its ZONES. The small ones there change shape at 66 to 68, so wherever people come later than that somebody grown stands with them. */
export const MINT = {
  landing: [roams('chuffin', 4, 62, 64), roams('limpossible', 2, 62, 64), roams('posthaste', 3, 62, 64)],
  certainly: [roams('pigeonhole', 4, 62, 64), roams('chuffin', 4, 63, 64)],
  roofs: [roams('chuffin', 3, 63, 65), roams('pigeonhole', 4, 63, 65), roams('funnelmar', 0.9, 66, 67)],
  works: [roams('boltergeist', 3, 63, 65), roams('magnettle', 3, 63, 65), roams('stampony', 3, 63, 65), roams('knockerby', 2, 64, 66)],
  wintergarden: [roams('magnettle', 3, 64, 65), roams('cashmere', 1.2, 66, 68), roams('forgetmeknot', 4, 66, 68)],
  plughole: [roams('boltergeist', 4, 64, 66), roams('pigeonhole', 4, 65, 67)],
  loosechange: [roams('boarrow', 3, 65, 66), roams('magnettle', 2, 64, 65), roams('boltergeist', 3, 65, 66), roams('clamour', 3, 66, 68)],
  undercity: [roams('boarrow', 3, 65, 66), roams('scraphantom', 1, 67, 69, 'night'), roams('trunkcall', 1, 67, 69), roams('knockerby', 5, 67, 69)],
  counting: [roams('stampony', 3, 66, 67), roams('pigeonhole', 4, 67, 69), roams('boltergeist', 2, 66, 66)],
};

export const APPLAUSE = {
  broom: [roams('pumouse', 4, 70, 72), roams('applaudillo', 3, 70, 72), roams('marathorn', 1.6, 71, 73), roams('tantrumpet', 2, 70, 72), roams('smithereen', 1.4, 72, 74)],
  round: [roams('marathorn', 3, 71, 73), roams('confyeti', 2, 72, 74), roams('applaudillo', 2, 71, 73), roams('stampony', 1, 71, 73)],
  laurels: [roams('roarsette', 2, 73, 75), roams('scorecrow', 3, 72, 74), roams('confyeti', 2, 73, 75), roams('tantrumpet', 2, 72, 74), roams('enormouse', 0.9, 75, 76)],
  trophy: [roams('volcanoe', 3, 73, 75), roams('smithereen', 3, 73, 75), roams('geyserene', 1, 74, 76), roams('knockerby', 1, 73, 75)],
};

/** A wild omen ready for createBattle. One in twelve is carrying a charm (`find`: it goes to whichever omen is standing there if the caller swaps the party). */
export function makeWild(omen, level, { rng = Math.random, charm } = {}) {
  const find = ['tidecord', 'gullfeather', 'saltpouch', 'coffinnail', 'hagstone', 'eeltooth'];
  const held = charm !== undefined ? charm : rng() < 1 / 12 ? find[Math.floor(rng() * find.length)] : null;
  return { id: 'wild', name: null, kind: 'wild', party: [makeMon(omen, level, { rng, charm: held })], find: held, ai: null, bag: {}, telling: null, intro: null, weather: null };
}
