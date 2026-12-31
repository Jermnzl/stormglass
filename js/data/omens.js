// The omens, chapter by chapter (fourteen, then sixteen in each), and everything about growing one.
// A mon is plain JSON: {id,uid,name,level,xp,hp,stats,moves:[{id,uses}],known,status,trait,charm,temper,grain,tellingSeen}

import { MOVES, avgHits } from './moves.js';
import { TRAITS } from './traits.js';
import { TEMPERS, TEMPER_IDS, temperMod } from './tempers.js';

export const STATS = ['vigor', 'might', 'guard', 'focus', 'ward', 'pace'];
export const MAX_LEVEL = 90;
const b = (vigor, might, guard, focus, ward, pace) => ({ vigor, might, guard, focus, ward, pace });

/** learnset: [level, move]. evolve: {level, to}. catch: 0..1, how readily it answers a chime (0 = never).
 *  late: for the small ones that wait a long time for their next shape. Every stat gains this much a level between LATE.from and LATE.to, so that a friend from the first beach can still walk through the desert.
 *  later: the same for the desert's grown ones that have no next shape, between LATER.from and LATER.to, so that they can stand beside what lives in the fen and in the storm.
 *  nearly: for the three first friends, who wait for their last shape until chapter four: from twenty-two on they come more and more like it, and what is left comes with it.
 *  What they gained that way is written into the base of the shape that comes after, so nobody gets weaker by growing up. */
export const OMENS = {
  drumlin: {
    no: 1, name: 'Drumlin', aspects: ['storm'], height: 0.6, catch: 0.3, trait: 'tautskin', evolve: { level: 12, to: 'gorrumble' },
    base: b(56, 57, 50, 58, 48, 57),
    learnset: [[1, 'ram'], [1, 'sparkstep'], [4, 'drumroll'], [6, 'forkcall'], [10, 'thunderhide'], [14, 'staticveil'], [17, 'skybreaker']],
    entry: 'Shepherds nail their doors when the drumming starts, because it is only a lamb, and lambs should not have a heartbeat you can hear across two fields. Whatever it is keeping time for has not arrived yet.',
  },
  gorrumble: {
    no: 2, name: 'Gorrumble', aspects: ['storm', 'stone'], height: 1.7, catch: 0.1, trait: 'kettleshoulders', evolve: { level: 36, to: 'thundermoor' }, nearly: true,
    base: b(82, 86, 80, 80, 64, 54),
    learnset: [[1, 'ram'], [1, 'sparkstep'], [4, 'drumroll'], [7, 'forkcall'], [10, 'thunderhide'], [12, 'rockslip'], [15, 'staticveil'], [17, 'skybreaker'], [24, 'stormfront'], [27, 'slowquake'], [31, 'stonecircle']],
    entry: 'It walked at the head of an army that was buried where it stood, and it is still walking. On still nights the dead can be heard falling into step.',
  },
  tollkin: {
    no: 3, name: 'Knellet', aspects: ['tide', 'echo'], height: 0.5, catch: 0.3, trait: 'drownedclapper', evolve: { level: 12, to: 'knellhulk' },
    base: b(60, 50, 62, 62, 56, 42),
    learnset: [[1, 'nip'], [1, 'brinelash'], [4, 'aftersound'], [7, 'undertow'], [9, 'toll'], [11, 'hollowname'], [15, 'bellcrash']],
    entry: 'Every drowned ship\'s bell is rung once more by something, and it is kinder not to look inside. If it follows you home it is counting your household, and it will be sad when the number changes.',
  },
  knellhulk: {
    no: 4, name: 'Knellhulk', aspects: ['tide', 'echo'], height: 1.9, catch: 0.1, trait: 'threebells', evolve: { level: 36, to: 'steepletide' }, nearly: true,
    base: b(86, 80, 88, 78, 76, 40),
    learnset: [[1, 'nip'], [1, 'brinelash'], [4, 'aftersound'], [7, 'undertow'], [9, 'toll'], [11, 'hollowname'], [12, 'bellcrash'], [15, 'kingtide'], [18, 'plating'], [24, 'ninebells'], [27, 'slowquake'], [31, 'floodgate']],
    entry: 'Three wrecks went down in one night and one thing came up, wearing the best of each. The first bell is for the ship, the second is for the crew, and nobody has stayed to ask about the third.',
  },
  stokit: {
    no: 5, name: 'Stokit', aspects: ['ember', 'iron'], height: 0.55, catch: 0.3, trait: 'bankedfire', evolve: { level: 12, to: 'hearthgar' },
    base: b(55, 56, 55, 57, 46, 48),
    learnset: [[1, 'ram'], [1, 'cindercough'], [4, 'stoke'], [7, 'rivet'], [9, 'grateslam'], [14, 'plating'], [17, 'kilnburst']],
    entry: 'Leave a cold house empty for a winter and one may move into the grate, and by spring there will be a fire you did not light. Feed it coal, never letters, for it remembers what it has read.',
  },
  hearthgar: {
    no: 6, name: 'Hobgrim', aspects: ['ember', 'iron'], height: 1.6, catch: 0.1, trait: 'furnaceheart', evolve: { level: 36, to: 'grimforge' }, nearly: true,
    base: b(82, 82, 82, 82, 64, 46),
    learnset: [[1, 'ram'], [1, 'cindercough'], [4, 'stoke'], [7, 'rivet'], [9, 'grateslam'], [12, 'kilnburst'], [15, 'plating'], [18, 'anchordrop'], [24, 'anvilfall'], [27, 'slagbreath'], [31, 'knockknock']],
    entry: 'It swore to guard one hearth until the family came back, and it has kept that oath for longer than there has been a roof. Travellers who shelter there wake warm, and find the door has been held shut from the outside.',
  },
  gullrag: {
    no: 7, name: 'Gullrag', aspects: ['gale', 'gloom'], height: 0.7, catch: 0.54, trait: 'givingcloth', evolve: { level: 18, to: 'shroudsail' },
    base: b(54, 61, 47, 52, 47, 68),
    learnset: [[1, 'nip'], [2, 'sailcut'], [6, 'sulk'], [8, 'scavenge'], [10, 'gustwheel'], [12, 'featherfall'], [15, 'drownedwhisper']],
    entry: 'Sailmakers burn their offcuts, since the scraps of a drowned ship\'s sail will stitch themselves together and go looking for the crew. It only steals buttons because it is trying to finish its own face.',
  },
  sulkie: {
    no: 8, name: 'Sulkie', aspects: ['tide', 'gloom'], height: 0.5, catch: 0.42, trait: 'toomanyteeth', evolve: { level: 20, to: 'murmaw' },
    base: b(58, 55, 46, 56, 54, 47),
    learnset: [[1, 'nip'], [2, 'brinelash'], [6, 'sulk'], [8, 'toothygrin'], [11, 'borrowedskin'], [14, 'drownedwhisper']],
    entry: 'It will let you comfort it, and it will cry until you do, and the hood it wears was not made for a seal. Count its teeth from a distance; the old rhyme stops at forty, and so did the man who wrote it.',
  },
  gorselope: {
    no: 9, name: 'Gorselope', aspects: ['bloom', 'fang'], height: 0.9, catch: 0.38, trait: 'thornmane', evolve: { level: 27, to: 'brambleryx' },
    late: 1.5, base: b(55, 66, 50, 52, 47, 68),
    learnset: [[1, 'nip'], [1, 'ram'], [5, 'thornrush'], [7, 'scavenge'], [9, 'pollenhex'], [11, 'goldengorse'], [14, 'featherfall']],
    entry: 'When the gorse is in flower, kissing is in season, and when it runs, somebody has lied about it. The herds graze on graves nobody visits, and leave them tidier than they found them.',
  },
  cairnling: {
    no: 10, name: 'Cairnling', aspects: ['stone', 'echo'], height: 0.8, catch: 0.36, trait: 'restack', evolve: { level: 28, to: 'cairnwright' },
    late: 2.2, base: b(58, 62, 72, 52, 52, 32),
    learnset: [[1, 'nip'], [1, 'ram'], [5, 'cairntoss'], [7, 'standingstone'], [8, 'aftersound'], [10, 'toll'], [12, 'rockslip'], [15, 'hollowname']],
    entry: 'Add a stone as you pass and it will see you safe over the cliffs; take one, and it will see you. Each stone is a traveller\'s promise, and it knows which of them were kept.',
  },
  fulgrub: {
    no: 11, name: 'Fulgrub', aspects: ['glass', 'storm'], height: 0.6, catch: 0.34, trait: 'caughtlightning', evolve: { level: 20, to: 'tesserwing' },
    base: b(56, 40, 54, 66, 60, 44),
    learnset: [[1, 'nip'], [3, 'shardspit'], [6, 'staticveil'], [8, 'forkcall'], [11, 'mirrorskin'], [13, 'shardfield'], [15, 'prismlance']],
    entry: 'Lightning that strikes wet sand sometimes lays an egg there, and the thing that hatches is always hungry for its mother. Beachcombers who break one open for the light inside are found by the scorch marks.',
  },
  anchorite: {
    no: 12, name: 'Anchorite', aspects: ['iron', 'tide'], height: 1.8, catch: 0.12, trait: 'holdfast', evolve: { level: 30, to: 'hullwarden' },
    base: b(80, 82, 88, 58, 70, 30),
    learnset: [[1, 'ram'], [1, 'rivet'], [5, 'plating'], [8, 'undertow'], [11, 'brinelash'], [13, 'anchordrop'], [14, 'drownedwhisper'], [16, 'kingtide']],
    entry: 'A captain chained himself to his own anchor so the sea could have the ship but not the oath, and the sea has never known what to do with him. He will not say what he promised, only that he is not finished.',
  },
  nettlewick: {
    no: 13, name: 'Nettlewick', aspects: ['bloom', 'dawn'], height: 0.6, catch: 0.36, trait: 'votivelight', evolve: { level: 28, to: 'shrinewing' },
    late: 1.5, base: b(56, 38, 48, 64, 62, 62),
    learnset: [[1, 'nip'], [3, 'lampflare'], [7, 'pollenhex'], [9, 'goldengorse'], [12, 'mendlight'], [14, 'featherfall']],
    entry: 'It keeps a light for somebody at every cliff shrine, though the names on the stones wore away long ago. If its lantern turns towards you, be flattered, then be careful on the path home.',
  },
  halcyr: {
    no: 14, name: 'Halcyr', aspects: ['gale', 'glass'], height: 5, catch: 0, trait: 'crownofrods',
    base: b(92, 78, 78, 88, 82, 78),
    learnset: [[1, 'sailcut'], [1, 'gustwheel'], [1, 'prismlance'], [1, 'forkcall'], [1, 'halcyonfall'], [14, 'shardfield']],
    entry: 'Once it folded its wings over the winter sea and the storms lay down for seven days, and every ship on the coast got home. Something has been taken from the middle of that story, and it has come back to look.',
  },
  /* ---- chapter two, the Vitrine ---- */
  thundermoor: {
    no: 15, name: 'Thundermoor', aspects: ['storm', 'stone'], height: 2.6, catch: 0.08, trait: 'ownweather',
    base: b(104, 106, 100, 96, 82, 58),
    learnset: [[1, 'ram'], [1, 'sparkstep'], [4, 'drumroll'], [7, 'forkcall'], [10, 'thunderhide'], [12, 'rockslip'], [15, 'staticveil'], [17, 'skybreaker'], [24, 'stormfront'], [27, 'slowquake'], [31, 'stonecircle'], [36, 'bogdown'], [39, 'bonewing'], [43, 'plinthfall'], [47, 'wholehillside'], [51, 'cloudbreach'], [53, 'stiltstep'], [55, 'snowedin'], [58, 'amberhour'], [59, 'holdtight'], [60, 'anvilfall'], [62, 'sixfathoms'], [64, 'treerings'], [66, 'trunkroute'], [67, 'pagestorm'], [69, 'onloan'], [70, 'moongong'], [74, 'hailandfarewell'], [77, 'lendahand'], [80, 'deadletter'], [83, 'bringdown'], [86, 'standingstone'], [90, 'broadside']],
    entry: 'There is a real moor on its back, with heather, a standing stone and a small black cloud that only ever rains on it. Walkers have put a tent up there by mistake. They woke up in a different county.',
  },
  steepletide: {
    no: 16, name: 'Steepletide', aspects: ['tide', 'echo'], height: 3, catch: 0.08, trait: 'sanctuary',
    base: b(110, 92, 108, 96, 92, 40),
    learnset: [[1, 'nip'], [1, 'brinelash'], [4, 'aftersound'], [7, 'undertow'], [9, 'toll'], [11, 'hollowname'], [12, 'bellcrash'], [15, 'kingtide'], [18, 'plating'], [24, 'ninebells'], [27, 'slowquake'], [31, 'floodgate'], [36, 'curfew'], [39, 'moongong'], [43, 'namecall'], [47, 'squeezebox'], [51, 'spiralstair'], [53, 'brassband'], [55, 'mendlight'], [58, 'longgoodbye'], [59, 'fourparts'], [60, 'cloudbreach'], [62, 'undercurrent'], [64, 'amberhour'], [66, 'signhere'], [67, 'lamplighters'], [69, 'attraction'], [70, 'anvilfall'], [74, 'lendahand'], [77, 'broadside'], [80, 'deadletter'], [83, 'bringdown'], [86, 'returnpost'], [90, 'forkkick']],
    entry: 'The sea took a church one Sunday, and years later the steeple walked back out of it. Water pours from its windows and never runs dry. Its clock has no hands, so as far as it knows it is still Sunday.',
  },
  grimforge: {
    no: 17, name: 'Bellowgrim', aspects: ['ember', 'iron'], height: 2.4, catch: 0.08, trait: 'beateniron',
    base: b(98, 104, 98, 96, 78, 50),
    learnset: [[1, 'ram'], [1, 'cindercough'], [4, 'stoke'], [7, 'rivet'], [9, 'grateslam'], [12, 'kilnburst'], [15, 'plating'], [18, 'anchordrop'], [24, 'anvilfall'], [27, 'slagbreath'], [31, 'knockknock'], [36, 'bluejet'], [39, 'crucible'], [43, 'plinthfall'], [47, 'hottoast'], [51, 'runawaysledge'], [53, 'deadletter'], [55, 'everycandle'], [58, 'brassband'], [59, 'sixfathoms'], [60, 'moongong'], [62, 'holdtight'], [64, 'lamplighters'], [66, 'rubberstamp'], [67, 'stiltstep'], [69, 'spareparts'], [70, 'sunlance'], [74, 'snuffout'], [77, 'cloudbreach'], [80, 'slowquake'], [83, 'bringdown'], [86, 'wholehillside'], [90, 'hailandfarewell']],
    entry: 'It is making a sword for everybody who ever asked it for help. None of them is finished, so it carries them all on its back. Lean on it on a cold night and it will pretend not to notice.',
  },
  shroudsail: {
    no: 18, name: 'Shroudsail', aspects: ['gale', 'gloom'], height: 1.7, catch: 0.12, trait: 'givingcloth',
    later: 1, base: b(74, 92, 64, 74, 68, 94),
    learnset: [[1, 'nip'], [2, 'sailcut'], [6, 'sulk'], [8, 'scavenge'], [10, 'gustwheel'], [12, 'featherfall'], [15, 'drownedwhisper'], [18, 'longshadow'], [21, 'stringtrap'], [24, 'loopdive'], [30, 'strikethrough'], [36, 'pagestorm'], [45, 'smudge'], [50, 'elevenyards'], [52, 'bigswing'], [55, 'snowedin'], [57, 'hookandhug'], [59, 'shoalin'], [60, 'bonewing'], [62, 'clapshut'], [64, 'sporelight'], [66, 'fullsteam'], [67, 'mothdust'], [69, 'loosescrew'], [70, 'thornwaltz'], [74, 'toothygrin'], [77, 'lendahand'], [80, 'cloudbreach'], [83, 'slowquake'], [86, 'shorthop'], [90, 'bringdown']],
    entry: 'It has one button eye, and it is still looking for the other. If you see a ship\'s lamp high over a harbour with no ship under it, that is Shroudsail, going through the washing. Count your coat buttons in the morning.',
  },
  murmaw: {
    no: 19, name: 'Murmaw', aspects: ['tide', 'gloom'], height: 1.6, catch: 0.12, trait: 'toomanyteeth',
    later: 1.1, base: b(88, 84, 68, 82, 78, 56),
    learnset: [[1, 'nip'], [2, 'brinelash'], [6, 'sulk'], [8, 'toothygrin'], [11, 'borrowedskin'], [14, 'drownedwhisper'], [20, 'longshadow'], [22, 'undertow'], [25, 'kingtide'], [29, 'sewnshut'], [33, 'broadside'], [38, 'cloudbreach'], [45, 'smudge'], [50, 'spiralstair'], [52, 'longgoodbye'], [55, 'roundincircles'], [57, 'hookandhug'], [59, 'undercurrent'], [60, 'elevenyards'], [62, 'slowprocession'], [64, 'sporelight'], [66, 'payback'], [67, 'deadletter'], [69, 'fullsteam'], [70, 'slowquake'], [74, 'bellcrash'], [77, 'shoalin'], [80, 'anvilfall'], [83, 'strikethrough'], [86, 'bubblewrap'], [90, 'floodgate']],
    entry: 'It walks upright in a long cloak made of skins that it says it only borrowed. It listens to your troubles and it smiles, and the smile goes on round the side of its head. It has never once hurt anybody who said thank you.',
  },
  tesserwing: {
    no: 20, name: 'Tesserwing', aspects: ['glass', 'storm'], height: 1.4, catch: 0.2, trait: 'caughtlightning',
    later: 0.8, base: b(72, 48, 66, 100, 82, 84),
    learnset: [[1, 'nip'], [3, 'shardspit'], [6, 'staticveil'], [8, 'forkcall'], [11, 'mirrorskin'], [13, 'shardfield'], [15, 'prismlance'], [20, 'stormfront'], [23, 'featherfall'], [26, 'sunlance'], [34, 'aurorafold'], [45, 'frostfern'], [50, 'everycandle'], [52, 'mothdust'], [55, 'figureofeight'], [57, 'lamplighters'], [59, 'sounding'], [60, 'skybreaker'], [62, 'undercurrent'], [64, 'longgoodbye'], [66, 'trunkroute'], [67, 'moongong'], [69, 'attraction'], [70, 'brassband'], [74, 'pagestorm'], [77, 'fourparts'], [80, 'ninebells'], [83, 'treerings'], [86, 'hottoast'], [90, 'squeezebox']],
    entry: 'Its wings are four stained-glass windows, and lightning runs along the lead between the panes. It has no mouth, because it lives on light. If your lamp goes dim on a summer night, look up and say good evening.',
  },
  tarryshell: {
    no: 21, name: 'Tarryshell', aspects: ['stone', 'glass'], height: 0.7, catch: 0.4, trait: 'slowsand', evolve: { level: 24, to: 'aeonstead' },
    base: b(62, 56, 76, 52, 66, 18),
    learnset: [[1, 'nip'], [1, 'cairntoss'], [7, 'shardspit'], [11, 'standingstone'], [14, 'turnglass'], [16, 'rockslip'], [19, 'slowquake'], [22, 'prismlance']],
    entry: 'It set off across the bay with a message, back when there was still water in it. It is nearly there. It has forgotten the message, but it is sure that will come back.',
  },
  aeonstead: {
    no: 22, name: 'Aeonstead', aspects: ['stone', 'glass'], height: 2.5, catch: 0.08, trait: 'slowsand',
    base: b(100, 86, 108, 78, 92, 22),
    learnset: [[1, 'nip'], [1, 'cairntoss'], [7, 'shardspit'], [11, 'standingstone'], [14, 'turnglass'], [16, 'rockslip'], [19, 'slowquake'], [22, 'prismlance'], [24, 'sunlance'], [28, 'mirrorskin'], [32, 'stonecircle'], [37, 'plinthfall'], [45, 'frostfern'], [50, 'wholehillside'], [52, 'amberhour'], [55, 'hailandfarewell'], [57, 'stiltstep'], [59, 'clapshut'], [60, 'anvilfall'], [62, 'sixfathoms'], [64, 'lamplighters'], [66, 'loosescrew'], [67, 'treerings'], [69, 'payback'], [70, 'longgoodbye'], [74, 'holdtight'], [77, 'bringdown'], [80, 'deadletter'], [83, 'moongong'], [86, 'onloan'], [90, 'cloudbreach']],
    entry: 'There is a tiny town inside its hourglass, and it has been falling down for nine hundred years. Aeonstead walks slowly so as not to shake it. Look closely, and somebody in there is still hanging out the washing.',
  },
  mirrikin: {
    no: 23, name: 'Mirrikin', aspects: ['glass', 'gloom'], height: 0.6, catch: 0.34, trait: 'wrongone', evolve: { level: 23, to: 'reflectre' },
    base: b(50, 44, 46, 66, 58, 64),
    learnset: [[1, 'nip'], [1, 'shardspit'], [6, 'sulk'], [9, 'mirrorskin'], [12, 'drownedwhisper'], [15, 'wrongface'], [18, 'hollowname'], [21, 'prismlance']],
    entry: 'It holds up its mirror and copies your face, and it gets one thing wrong. It might be the ear, or the smile, or how many. It is not being rude, because it thinks you are the copy.',
  },
  reflectre: {
    no: 24, name: 'Reflectre', aspects: ['glass', 'gloom'], height: 1.9, catch: 0.1, trait: 'wrongone',
    later: 0.8, base: b(76, 56, 70, 98, 88, 74),
    learnset: [[1, 'nip'], [1, 'shardspit'], [6, 'sulk'], [9, 'mirrorskin'], [12, 'drownedwhisper'], [15, 'wrongface'], [18, 'hollowname'], [21, 'prismlance'], [23, 'sunlance'], [26, 'borrowedskin'], [30, 'inkblot'], [34, 'sewnshut'], [38, 'palimpsest'], [45, 'frostfern'], [50, 'aurorafold'], [52, 'longgoodbye'], [55, 'roundincircles'], [57, 'sporelight'], [59, 'slowprocession'], [60, 'moongong'], [62, 'undercurrent'], [64, 'lamplighters'], [66, 'signhere'], [67, 'mothdust'], [69, 'attraction'], [70, 'brassband'], [74, 'pagestorm'], [77, 'lendahand'], [80, 'ninebells'], [83, 'treerings'], [86, 'hottoast'], [90, 'kilnburst']],
    entry: 'Three mirrors on thin black legs, and something different looks out of each one. None of them is you. A dressmaker used to keep one, until a customer went home and her reflection did not.',
  },
  kitelet: {
    no: 25, name: 'Kitelet', aspects: ['gale', 'dawn'], height: 0.6, catch: 0.42, trait: 'alwaystugging', evolve: { level: 22, to: 'kitewyrm' },
    base: b(56, 54, 50, 62, 56, 74),
    learnset: [[1, 'ram'], [1, 'sailcut'], [6, 'lampflare'], [9, 'stringtrap'], [12, 'gustwheel'], [15, 'featherfall'], [17, 'loopdive'], [20, 'mendlight']],
    entry: 'A paper kite with a face that somebody drew on it, and the face changes when you are not looking. Its string goes up instead of down. Nobody has ever found out what is holding the other end.',
  },
  kitewyrm: {
    no: 26, name: 'Kitewyrm', aspects: ['gale', 'dawn'], height: 1.2, catch: 0.18, trait: 'alwaystugging',
    later: 1.2, base: b(76, 80, 64, 84, 74, 88),
    learnset: [[1, 'ram'], [1, 'sailcut'], [6, 'lampflare'], [9, 'stringtrap'], [12, 'gustwheel'], [15, 'featherfall'], [17, 'loopdive'], [20, 'mendlight'], [22, 'sunlance'], [25, 'strayfire'], [32, 'aurorafold'], [37, 'pagestorm'], [45, 'elevenyards'], [50, 'snowedin'], [52, 'lamplighters'], [55, 'everycandle'], [57, 'mothdust'], [59, 'undercurrent'], [60, 'skybreaker'], [62, 'lendahand'], [64, 'bigswing'], [66, 'fullsteam'], [67, 'sporelight'], [69, 'signhere'], [70, 'moongong'], [74, 'brassband'], [77, 'hottoast'], [80, 'ninebells'], [83, 'slowquake'], [86, 'shorthop'], [90, 'anvilfall']],
    entry: 'Nine kites that met at a festival and never went home. One string runs through all of them, and they do not agree about which way is up. Wave at it, and the beard waves back.',
  },
  harkhare: {
    no: 27, name: 'Harkhare', aspects: ['echo', 'fang'], height: 1.1, catch: 0.26, trait: 'hearslies', evolve: { level: 28, to: 'harkenjack' },
    base: b(70, 86, 58, 54, 62, 94),
    learnset: [[1, 'nip'], [1, 'ram'], [5, 'aftersound'], [9, 'drumroll'], [12, 'scavenge'], [15, 'forkkick'], [18, 'hollowname'], [21, 'sparkstep'], [24, 'thornrush']],
    entry: 'Its ears are a pair of tuning forks, and they ring when anybody tells a lie. A judge used to keep one in court, until the day it rang at him. It likes you, or you would have heard.',
  },
  moltumble: {
    no: 28, name: 'Moltumble', aspects: ['ember', 'glass'], height: 0.8, catch: 0.32, trait: 'moltenball', evolve: { level: 28, to: 'crucibeetle' },
    base: b(76, 66, 84, 84, 62, 36),
    learnset: [[1, 'ram'], [1, 'cindercough'], [6, 'shardspit'], [9, 'grateslam'], [12, 'stoke'], [15, 'slagbreath'], [18, 'shardfield'], [21, 'rockslip'], [24, 'prismlance'], [29, 'bluejet']],
    entry: 'It rolls a ball of melted glass across the desert, and it has never been seen to stop. It is trying to make one thing that is perfectly round. Nobody has had the heart to show it the moon.',
  },
  jackalamp: {
    no: 29, name: 'Jackalamp', aspects: ['ember', 'gloom'], height: 1, catch: 0.28, trait: 'falselight', evolve: { level: 28, to: 'wayjackal' },
    base: b(64, 66, 52, 82, 62, 84),
    learnset: [[1, 'nip'], [1, 'cindercough'], [5, 'sulk'], [8, 'scavenge'], [11, 'drownedwhisper'], [15, 'strayfire'], [18, 'longshadow'], [21, 'toothygrin'], [24, 'borrowedskin'], [27, 'kilnburst'], [30, 'inkblot']],
    entry: 'It will hold a lantern over your path all night and never ask for anything. That is because you are going the wrong way. It knows, and it is having a lovely evening.',
  },
  glarion: {
    no: 30, name: 'Glarion', aspects: ['ember', 'glass'], height: 4, catch: 0, trait: 'twelvepetals',
    base: b(98, 92, 84, 108, 88, 78),
    learnset: [[1, 'slagbreath'], [1, 'prismlance'], [1, 'sunlance'], [1, 'noonswallow'], [25, 'kilnburst']],
    entry: 'This is the lion that swallowed the noon, so that everybody else could have an evening. The sun is still in there, behind its ribs. It has never told anybody how much it hurts.',
  },
  /* ---- chapter three, Tapersea and the Low Reeds ---- */
  brambleryx: {
    no: 31, name: 'Brambleryx', aspects: ['bloom', 'fang'], height: 2, catch: 0.09, trait: 'thornmane',
    base: b(84, 102, 78, 72, 70, 90),
    learnset: [[1, 'nip'], [1, 'ram'], [5, 'thornrush'], [7, 'scavenge'], [9, 'pollenhex'], [11, 'goldengorse'], [14, 'featherfall'], [27, 'hedgerow'], [31, 'wickerwall'], [35, 'rockslip'], [39, 'forkroot'], [45, 'elevenyards'], [50, 'wholehillside'], [52, 'thornwaltz'], [55, 'longshadow'], [57, 'hookandhug'], [59, 'shoalin'], [60, 'slowquake'], [62, 'clapshut'], [64, 'stiltstep'], [66, 'payback'], [67, 'bigswing'], [69, 'rubberstamp'], [70, 'anvilfall'], [74, 'cloudbreach'], [77, 'knockknock'], [80, 'deadletter'], [83, 'bringdown'], [86, 'bonewing'], [90, 'broadside']],
    entry: 'It is a hedge that got tired of standing in one place. Wrens nest in its shoulders, and it walks very smoothly in spring because of the eggs. If a field near you has no hedge this morning, be patient, it will bring it back.',
  },
  cairnwright: {
    no: 32, name: 'Cairnwright', aspects: ['stone', 'echo'], height: 2.6, catch: 0.08, trait: 'restack',
    base: b(94, 92, 106, 94, 84, 59),
    learnset: [[1, 'nip'], [1, 'ram'], [5, 'cairntoss'], [7, 'standingstone'], [8, 'aftersound'], [10, 'toll'], [12, 'rockslip'], [15, 'hollowname'], [28, 'stonecircle'], [32, 'bogdown'], [36, 'curfew'], [40, 'namecall'], [45, 'squeezebox'], [50, 'plinthfall'], [52, 'amberhour'], [55, 'moongong'], [57, 'brassband'], [59, 'holdtight'], [60, 'wholehillside'], [62, 'fourparts'], [64, 'stiltstep'], [66, 'signhere'], [67, 'treerings'], [69, 'trunkroute'], [70, 'longgoodbye'], [74, 'slowquake'], [77, 'sixfathoms'], [80, 'ninebells'], [83, 'forkkick'], [86, 'onloan'], [90, 'anvilfall']],
    entry: 'Seven stones that stood in a ring for four thousand years, and then went for a walk. When it thinks hard they circle slowly and hum. It built every stone ring on the coast, and it would like a word with whoever keeps drying their washing on them.',
  },
  shrinewing: {
    no: 33, name: 'Shrinewing', aspects: ['bloom', 'dawn'], height: 1.5, catch: 0.09, trait: 'votivelight',
    base: b(80, 58, 72, 102, 94, 88),
    learnset: [[1, 'nip'], [3, 'lampflare'], [7, 'pollenhex'], [9, 'goldengorse'], [12, 'mendlight'], [14, 'featherfall'], [28, 'wickerwall'], [31, 'sunlance'], [36, 'curfew'], [40, 'aurorafold'], [45, 'everycandle'], [50, 'pagestorm'], [52, 'lamplighters'], [55, 'frostfern'], [57, 'treerings'], [59, 'housewarming'], [60, 'moongong'], [62, 'fourparts'], [64, 'mothdust'], [66, 'attraction'], [67, 'sporelight'], [69, 'trunkroute'], [70, 'longgoodbye'], [74, 'brassband'], [77, 'skybreaker'], [80, 'ninebells'], [83, 'prismlance'], [86, 'lendahand'], [90, 'squeezebox']],
    entry: 'It carries a whole little paper shrine on its back, with a candle in the door. People leave notes in it at night, and it flies very carefully so as not to lose one. It has read all of them, and it has told nobody.',
  },
  hullwarden: {
    no: 34, name: 'Hullwarden', aspects: ['iron', 'tide'], height: 2.7, catch: 0.08, trait: 'holdfast',
    base: b(100, 102, 106, 76, 82, 34),
    learnset: [[1, 'ram'], [1, 'rivet'], [5, 'plating'], [8, 'undertow'], [11, 'brinelash'], [13, 'anchordrop'], [14, 'drownedwhisper'], [16, 'kingtide'], [30, 'broadside'], [33, 'anvilfall'], [37, 'floodgate'], [41, 'cloudbreach'], [46, 'runawaysledge'], [50, 'spiralstair'], [52, 'deadletter'], [55, 'smudge'], [57, 'stiltstep'], [59, 'sixfathoms'], [60, 'slowquake'], [62, 'holdtight'], [64, 'hookandhug'], [66, 'loosescrew'], [67, 'wholehillside'], [69, 'rubberstamp'], [70, 'longgoodbye'], [74, 'bubblewrap'], [77, 'knockknock'], [80, 'bellcrash'], [83, 'snuffout'], [86, 'spareparts'], [90, 'bigswing']],
    entry: 'The hermit went back for his ship, and now nobody can say where he stops and the ship begins. He has three gunports with an eye in each. He was the last to leave, and he has not left yet.',
  },
  douterel: {
    no: 35, name: 'Douterel', aspects: ['iron', 'gloom'], height: 0.7, catch: 0.36, trait: 'lightsout', evolve: { level: 30, to: 'curfewl' },
    base: b(62, 72, 66, 54, 62, 62),
    learnset: [[1, 'nip'], [1, 'rivet'], [7, 'sulk'], [13, 'toothygrin'], [18, 'snuffout'], [22, 'featherfall'], [26, 'strikethrough']],
    entry: 'A neat little bird with a brass candle-snuffer for a hat. It goes down the street at night, puts the lights out one by one, and looks pleased after each. In Tapersea somebody always lights them again, and it has started to look tired.',
  },
  curfewl: {
    no: 36, name: 'Curfewl', aspects: ['iron', 'gloom'], height: 1.9, catch: 0.09, trait: 'lightsout',
    base: b(86, 102, 90, 74, 86, 62),
    learnset: [[1, 'nip'], [1, 'rivet'], [7, 'sulk'], [13, 'toothygrin'], [18, 'snuffout'], [22, 'featherfall'], [26, 'strikethrough'], [30, 'curfew'], [34, 'knockknock'], [38, 'anvilfall'], [45, 'smudge'], [50, 'runawaysledge'], [52, 'deadletter'], [55, 'roundincircles'], [57, 'longgoodbye'], [59, 'sixfathoms'], [60, 'bonewing'], [62, 'clapshut'], [64, 'bigswing'], [66, 'loosescrew'], [67, 'sporelight'], [69, 'fullsteam'], [70, 'slowquake'], [74, 'longshadow'], [77, 'sounding'], [80, 'cloudbreach'], [83, 'anchordrop'], [86, 'spareparts'], [90, 'wholehillside']],
    entry: 'It walks its round like a night watchman, with a brass cloak as big as a bell. When it calls, it is bedtime, and it does not care who you are. It once sent a king to bed in the middle of his own party.',
  },
  blotwink: {
    no: 37, name: 'Blotwink', aspects: ['tide', 'gloom'], height: 0.5, catch: 0.36, trait: 'wetink', evolve: { level: 31, to: 'redactyl' },
    base: b(58, 52, 54, 78, 64, 72),
    learnset: [[1, 'nip'], [1, 'brinelash'], [6, 'sulk'], [13, 'inkblot'], [19, 'drownedwhisper'], [24, 'hollowname'], [28, 'floodgate']],
    entry: 'An ink blot with four feet and one wet eye. It writes on everything with the end of its tail, and it always leaves out the important word. The last note it left said: "Whatever you do, do not open the."',
  },
  redactyl: {
    no: 38, name: 'Redactyl', aspects: ['gloom', 'gale'], height: 1.6, catch: 0.09, trait: 'wetink',
    base: b(82, 86, 72, 106, 78, 102),
    learnset: [[1, 'nip'], [1, 'brinelash'], [6, 'sulk'], [13, 'inkblot'], [19, 'drownedwhisper'], [24, 'hollowname'], [28, 'floodgate'], [31, 'gustwheel'], [31, 'strikethrough'], [35, 'sewnshut'], [38, 'pagestorm'], [42, 'featherfall'], [46, 'snowedin'], [50, 'moongong'], [52, 'mothdust'], [55, 'roundincircles'], [57, 'longgoodbye'], [59, 'slowprocession'], [60, 'skybreaker'], [62, 'undercurrent'], [64, 'sporelight'], [66, 'attraction'], [67, 'bigswing'], [69, 'signhere'], [70, 'frostfern'], [74, 'aurorafold'], [77, 'brassband'], [80, 'ninebells'], [83, 'lamplighters'], [86, 'shorthop'], [90, 'treerings']],
    entry: 'It is made of paper strips with thick black bars across the words. Where it flies over, people stop in the middle of a sentence and cannot think how it ended. Under the bars there are names, and it knows them, and it is not allowed to say.',
  },
  sluicetoad: {
    no: 39, name: 'Sluicetoad', aspects: ['tide', 'iron'], height: 1.4, catch: 0.2, trait: 'fullbasin',
    base: b(106, 86, 94, 84, 82, 30),
    learnset: [[1, 'nip'], [1, 'brinelash'], [8, 'plating'], [12, 'rivet'], [16, 'undertow'], [22, 'floodgate'], [27, 'kingtide'], [30, 'anchordrop'], [34, 'broadside'], [39, 'cloudbreach'], [45, 'spiralstair'], [50, 'runawaysledge'], [52, 'deadletter'], [55, 'slowquake'], [57, 'stiltstep'], [59, 'sixfathoms'], [60, 'wholehillside'], [62, 'undercurrent'], [64, 'longgoodbye'], [66, 'loosescrew'], [67, 'brassband'], [69, 'spareparts'], [70, 'anvilfall'], [74, 'bubblewrap'], [77, 'knockknock'], [80, 'bellcrash'], [83, 'snuffout'], [86, 'moongong'], [90, 'bringdown']],
    entry: 'A broad old toad with an iron gate for a mouth and a wheel on its back. When it gets cross, somebody has to climb up and turn it down. It has held the whole fen behind its teeth since before there was a town.',
  },
  sedgeotter: {
    no: 40, name: 'Sedgeotter', aspects: ['bloom', 'tide'], height: 0.8, catch: 0.36, trait: 'deeppockets', evolve: { level: 30, to: 'wickerwhelm' },
    base: b(60, 68, 56, 58, 56, 84),
    learnset: [[1, 'nip'], [1, 'brinelash'], [8, 'thornrush'], [12, 'scavenge'], [16, 'undertow'], [21, 'goldengorse'], [25, 'wickerwall'], [28, 'featherfall']],
    entry: 'An otter woven out of rushes, with a basket for a tummy. In the basket are a spoon, a button and somebody\'s front door key. It did not steal them, they fell in, and it was running at the time.',
  },
  wickerwhelm: {
    no: 41, name: 'Wickerwhelm', aspects: ['bloom', 'tide'], height: 2.4, catch: 0.09, trait: 'deeppockets',
    base: b(102, 98, 84, 80, 80, 56),
    learnset: [[1, 'nip'], [1, 'brinelash'], [8, 'thornrush'], [12, 'scavenge'], [16, 'undertow'], [21, 'goldengorse'], [25, 'wickerwall'], [28, 'featherfall'], [30, 'hedgerow'], [33, 'broadside'], [37, 'bogdown'], [40, 'forkroot'], [45, 'elevenyards'], [50, 'wholehillside'], [52, 'thornwaltz'], [55, 'cloudbreach'], [57, 'treerings'], [59, 'undercurrent'], [60, 'slowquake'], [62, 'sixfathoms'], [64, 'hookandhug'], [66, 'payback'], [67, 'stiltstep'], [69, 'rubberstamp'], [70, 'bigswing'], [74, 'bubblewrap'], [77, 'knockknock'], [80, 'anvilfall'], [83, 'bellcrash'], [86, 'kingtide'], [90, 'spiralstair']],
    entry: 'A great basket beast with little doors all over it, and small things look out of them. Anything that is lost in the river and frightened can live inside until it feels better. Nobody has ever counted how many have moved in, and it says there is always room for one more.',
  },
  gaslynx: {
    no: 42, name: 'Gaslynx', aspects: ['ember', 'glass'], height: 1.3, catch: 0.18, trait: 'pilotlight',
    base: b(72, 62, 62, 104, 72, 104),
    learnset: [[1, 'nip'], [1, 'cindercough'], [8, 'shardspit'], [13, 'featherfall'], [17, 'strayfire'], [23, 'bluejet'], [27, 'prismlance'], [31, 'stoke'], [35, 'mirrorskin'], [38, 'crucible'], [45, 'frostfern'], [50, 'everycandle'], [52, 'lamplighters'], [55, 'figureofeight'], [57, 'mothdust'], [59, 'undercurrent'], [60, 'aurorafold'], [62, 'fourparts'], [64, 'longgoodbye'], [66, 'trunkroute'], [67, 'moongong'], [69, 'attraction'], [70, 'brassband'], [74, 'hottoast'], [77, 'lendahand'], [80, 'skybreaker'], [83, 'kilnburst'], [86, 'slagbreath'], [90, 'ninebells']],
    entry: 'A cat made of blue gas flame that lives in a street lamp. If you look up, the lamp is only a lamp, and there is a paw print on the glass. It would like it written down that it was never here.',
  },
  nobodkin: {
    no: 43, name: 'Nobodkin', aspects: ['gloom', 'echo'], height: 0.9, catch: 0.26, trait: 'sewntoyou', evolve: { level: 34, to: 'somebodkin' },
    base: b(68, 84, 60, 72, 68, 88),
    learnset: [[1, 'nip'], [1, 'aftersound'], [7, 'sulk'], [14, 'longshadow'], [18, 'toll'], [23, 'sewnshut'], [28, 'strikethrough'], [31, 'hollowname']],
    entry: 'It is a shadow that belongs to nobody, and it carries a needle. If you stand still for long enough, it will try to sew itself to your heels. It does not want to hurt you, it only wants to go home with somebody.',
  },
  knockerby: {
    no: 44, name: 'Knockerby', aspects: ['iron', 'echo'], height: 1.9, catch: 0.16, trait: 'whoisthere',
    base: b(94, 96, 104, 64, 84, 42),
    learnset: [[1, 'ram'], [1, 'rivet'], [7, 'aftersound'], [12, 'plating'], [17, 'toll'], [22, 'knockknock'], [26, 'forkkick'], [31, 'anvilfall'], [35, 'curfew'], [39, 'namecall'], [45, 'runawaysledge'], [50, 'plinthfall'], [52, 'brassband'], [55, 'cloudbreach'], [57, 'deadletter'], [59, 'sixfathoms'], [60, 'slowquake'], [62, 'sounding'], [64, 'stiltstep'], [66, 'loosescrew'], [67, 'amberhour'], [69, 'fullsteam'], [70, 'wholehillside'], [74, 'anchordrop'], [77, 'clapshut'], [80, 'broadside'], [83, 'snuffout'], [86, 'spareparts'], [90, 'hailandfarewell']],
    entry: 'The front door of number 13 got up one night and left. It took the doorstep with it, and the people inside are still waiting for a reason. Knock politely, because what is behind it is different every time, and once it was the sea.',
  },
  peatwyrm: {
    no: 45, name: 'Peatwyrm', aspects: ['stone', 'bloom'], height: 1.3, catch: 0.16, trait: 'bogkeeps',
    base: b(108, 98, 90, 72, 76, 42),
    learnset: [[1, 'nip'], [1, 'cairntoss'], [8, 'thornrush'], [14, 'bogdown'], [19, 'rockslip'], [25, 'hedgerow'], [29, 'goldengorse'], [33, 'slowquake'], [37, 'stonecircle'], [40, 'forkroot'], [45, 'plinthfall'], [50, 'wholehillside'], [52, 'thornwaltz'], [55, 'elevenyards'], [57, 'amberhour'], [59, 'holdtight'], [60, 'anvilfall'], [62, 'sixfathoms'], [64, 'stiltstep'], [66, 'payback'], [67, 'treerings'], [69, 'rubberstamp'], [70, 'cloudbreach'], [74, 'broadside'], [77, 'hookandhug'], [80, 'deadletter'], [83, 'knockknock'], [86, 'onloan'], [90, 'bonewing']],
    entry: 'Everything the fen ever swallowed is stuck to it: shields, boots, a small boat and a great many flowers. It keeps them polished. Now and then it leaves a boot on somebody\'s doorstep, a thousand years late, and hopes it is the right house.',
  },
  candelhart: {
    no: 46, name: 'Candelhart', aspects: ['ember', 'dawn'], height: 4.4, catch: 0, trait: 'threewicks',
    base: b(106, 90, 92, 112, 98, 74),
    learnset: [[1, 'sunlance'], [1, 'bluejet'], [1, 'slagbreath'], [1, 'threeflames'], [32, 'kilnburst']],
    entry: 'A stag as big as a chapel, made of wax, with a candle burning on each antler. One is for whoever left, one is for whoever stayed, and one is for whoever is still on the way. It is always a little melted, because it has never once put them out.',
  },
  /* ---- chapter four, the Eye of the Long Storm ---- */
  harkenjack: {
    no: 47, name: 'Harkenjack', aspects: ['echo', 'storm'], height: 2.2, catch: 0.08, trait: 'hearslies',
    base: b(84, 96, 72, 92, 76, 100),
    learnset: [[1, 'nip'], [1, 'ram'], [5, 'aftersound'], [9, 'drumroll'], [12, 'scavenge'], [15, 'forkkick'], [18, 'hollowname'], [21, 'sparkstep'], [24, 'thornrush'], [34, 'moongong'], [34, 'thunderhide'], [38, 'bonewing'], [42, 'namecall'], [46, 'squeezebox'], [50, 'loopdive'], [52, 'brassband'], [55, 'elevenyards'], [57, 'bigswing'], [59, 'fourparts'], [60, 'skybreaker'], [62, 'shoalin'], [64, 'hookandhug'], [66, 'signhere'], [67, 'mothdust'], [69, 'returnpost'], [70, 'frostfern'], [74, 'ninebells'], [77, 'sounding'], [80, 'deadletter'], [83, 'stormfront'], [86, 'curfew'], [90, 'slowquake']],
    entry: 'A giant hare with a bronze gong between its ears, as round as the moon. It strikes it once when somebody tells the truth, and twice when somebody does not. Nobody in its valley has told a fib for two hundred years, and they are all very tired.',
  },
  crucibeetle: {
    no: 48, name: 'Crucibeetle', aspects: ['ember', 'glass'], height: 2, catch: 0.08, trait: 'moltenball',
    base: b(96, 76, 106, 110, 82, 40),
    learnset: [[1, 'ram'], [1, 'cindercough'], [6, 'shardspit'], [9, 'grateslam'], [12, 'stoke'], [15, 'slagbreath'], [18, 'shardfield'], [21, 'rockslip'], [24, 'prismlance'], [29, 'bluejet'], [33, 'crucible'], [37, 'stonecircle'], [41, 'hailandfarewell'], [46, 'frostfern'], [50, 'everycandle'], [52, 'lamplighters'], [55, 'slowquake'], [57, 'amberhour'], [59, 'fourparts'], [60, 'moongong'], [62, 'clapshut'], [64, 'treerings'], [66, 'trunkroute'], [67, 'longgoodbye'], [69, 'attraction'], [70, 'aurorafold'], [74, 'hottoast'], [77, 'housewarming'], [80, 'kilnburst'], [83, 'pagestorm'], [86, 'brassband'], [90, 'ninebells']],
    entry: 'Its back is a bowl of glowing glass, and when it tips, it pours. It never did make a ball that was perfectly round. So it makes flowers now, and it gives them to people who look as if they need one.',
  },
  wayjackal: {
    no: 49, name: 'Wayjackal', aspects: ['ember', 'gloom'], height: 2.1, catch: 0.08, trait: 'falselight',
    base: b(84, 76, 74, 106, 84, 92),
    learnset: [[1, 'nip'], [1, 'cindercough'], [5, 'sulk'], [8, 'scavenge'], [11, 'drownedwhisper'], [15, 'strayfire'], [18, 'longshadow'], [21, 'toothygrin'], [24, 'borrowedskin'], [27, 'kilnburst'], [30, 'inkblot'], [33, 'seventhlantern'], [37, 'bluejet'], [41, 'sewnshut'], [46, 'everycandle'], [50, 'roundincircles'], [52, 'longgoodbye'], [55, 'sunlance'], [57, 'sporelight'], [59, 'slowprocession'], [60, 'aurorafold'], [62, 'undercurrent'], [64, 'lamplighters'], [66, 'signhere'], [67, 'mothdust'], [69, 'trunkroute'], [70, 'moongong'], [74, 'hottoast'], [77, 'sounding'], [80, 'crucible'], [83, 'slagbreath'], [86, 'stoke'], [90, 'stonecircle']],
    entry: 'It used to lead people the wrong way for fun, until there was one that nobody ever found. Now it carries seven lanterns and walks lost people home. It does not talk about it, and it will not take any money.',
  },
  somebodkin: {
    no: 50, name: 'Somebodkin', aspects: ['gloom', 'echo'], height: 2, catch: 0.08, trait: 'sewntoyou',
    base: b(82, 106, 74, 86, 80, 92),
    learnset: [[1, 'nip'], [1, 'aftersound'], [7, 'sulk'], [14, 'longshadow'], [18, 'toll'], [23, 'sewnshut'], [28, 'strikethrough'], [31, 'hollowname'], [34, 'namecall'], [38, 'forkkick'], [42, 'palimpsest'], [46, 'elevenyards'], [50, 'snuffout'], [52, 'longgoodbye'], [55, 'roundincircles'], [57, 'hookandhug'], [59, 'slowprocession'], [60, 'slowquake'], [62, 'clapshut'], [64, 'brassband'], [66, 'fullsteam'], [67, 'sporelight'], [69, 'payback'], [70, 'bigswing'], [74, 'smudge'], [77, 'lendahand'], [80, 'moongong'], [83, 'toothygrin'], [86, 'returnpost'], [90, 'cloudbreach']],
    entry: 'The shadow found somebody, and it has not stopped being glad since. It is a tailor now, and it sews coats for other shadows. If you have ever felt braver in an old coat, this is who mended it.',
  },
  petrelic: {
    no: 51, name: 'Petrelic', aspects: ['storm', 'stone'], height: 0.6, catch: 0.34, trait: 'onlybones', evolve: { level: 33, to: 'archaeopetrel' },
    base: b(62, 74, 66, 52, 56, 82),
    learnset: [[1, 'nip'], [1, 'sparkstep'], [8, 'cairntoss'], [14, 'forkcall'], [19, 'rockslip'], [24, 'thunderhide'], [29, 'loopdive']],
    entry: 'A very small seabird in a very old stone. Only the bones are left, and where the bird used to be there is lightning. It still tries to come in out of the rain.',
  },
  archaeopetrel: {
    no: 52, name: 'Archaeopetrel', aspects: ['storm', 'stone'], height: 2.2, catch: 0.08, trait: 'onlybones',
    base: b(84, 108, 86, 72, 74, 96),
    learnset: [[1, 'nip'], [1, 'sparkstep'], [8, 'cairntoss'], [14, 'forkcall'], [19, 'rockslip'], [24, 'thunderhide'], [29, 'loopdive'], [33, 'bonewing'], [37, 'skybreaker'], [41, 'plinthfall'], [46, 'slowquake'], [50, 'featherfall'], [52, 'stiltstep'], [55, 'cloudbreach'], [57, 'bigswing'], [59, 'holdtight'], [60, 'anvilfall'], [62, 'shoalin'], [64, 'hookandhug'], [66, 'rubberstamp'], [67, 'amberhour'], [69, 'fullsteam'], [70, 'wholehillside'], [74, 'knockknock'], [77, 'clapshut'], [80, 'deadletter'], [83, 'bringdown'], [86, 'onloan'], [90, 'broadside']],
    entry: 'All of it got up at once: the ribs, the wings and the beak. It was the first bird that ever flew into a storm, and it went in on purpose. It has not come out yet, but it says that it is nearly finished.',
  },
  hailfellow: {
    no: 53, name: 'Hailfellow', aspects: ['glass', 'gale'], height: 1.2, catch: 0.18, trait: 'firmhandshake',
    base: b(104, 100, 82, 66, 78, 62),
    learnset: [[1, 'ram'], [1, 'shardspit'], [8, 'sailcut'], [14, 'gustwheel'], [20, 'mirrorskin'], [25, 'loopdive'], [30, 'hailandfarewell'], [34, 'featherfall'], [38, 'prismlance'], [42, 'knockknock'], [46, 'snowedin'], [50, 'elevenyards'], [52, 'bigswing'], [55, 'runawaysledge'], [57, 'hookandhug'], [59, 'clapshut'], [60, 'slowquake'], [62, 'bringdown'], [64, 'stiltstep'], [66, 'fullsteam'], [67, 'mothdust'], [69, 'shorthop'], [70, 'wholehillside'], [74, 'lendahand'], [77, 'cloudbreach'], [80, 'anvilfall'], [83, 'hedgerow'], [86, 'figureofeight'], [90, 'bonewing']],
    entry: 'A big round fellow made of hailstones, with somebody\'s scarf on. He shakes your hand too hard, he laughs too loud, and he always remembers your birthday. He would love to come in for tea, but he knows what would happen.',
  },
  errata: {
    no: 54, name: 'Errata', aspects: ['gale', 'echo'], height: 0.6, catch: 0.34, trait: 'secondthoughts', evolve: { level: 34, to: 'palimpseer' },
    base: b(62, 50, 56, 84, 70, 84),
    learnset: [[1, 'nip'], [1, 'aftersound'], [8, 'gustwheel'], [13, 'sulk'], [18, 'toll'], [23, 'featherfall'], [28, 'inkblot'], [31, 'pagestorm']],
    entry: 'It is a small deer made of torn pages, no, a wren, no, a deer. It puts itself right as it goes along. If you catch a page you can read what you were just about to say, and it is spelled better.',
  },
  palimpseer: {
    no: 55, name: 'Palimpseer', aspects: ['dawn', 'echo'], height: 1.8, catch: 0.08, trait: 'secondthoughts',
    base: b(92, 58, 82, 112, 100, 88),
    learnset: [[1, 'nip'], [1, 'aftersound'], [8, 'gustwheel'], [13, 'sulk'], [18, 'toll'], [23, 'featherfall'], [28, 'inkblot'], [31, 'pagestorm'], [34, 'palimpsest'], [34, 'sunlance'], [38, 'aurorafold'], [42, 'moongong'], [46, 'squeezebox'], [50, 'everycandle'], [52, 'lamplighters'], [55, 'curfew'], [57, 'brassband'], [59, 'fourparts'], [60, 'frostfern'], [62, 'sounding'], [64, 'longgoodbye'], [66, 'signhere'], [67, 'sporelight'], [69, 'returnpost'], [70, 'treerings'], [74, 'prismlance'], [77, 'lendahand'], [80, 'ninebells'], [83, 'namecall'], [86, 'hollowname'], [90, 'hottoast']],
    entry: 'An owl made of old pages that were written on, rubbed out and written on again. It can read what was there before. Once it read a page out loud, and a whole village remembered where it had left its harbour.',
  },
  mizzle: {
    no: 56, name: 'Mizzle', aspects: ['tide', 'storm'], height: 0.7, catch: 0.34, trait: 'allweathers', evolve: { level: 35, to: 'cumulorca' },
    base: b(76, 64, 60, 72, 68, 50),
    learnset: [[1, 'ram'], [1, 'brinelash'], [8, 'forkcall'], [14, 'undertow'], [20, 'kingtide'], [26, 'stormfront'], [31, 'floodgate']],
    entry: 'A whale calf that is mostly a small rain cloud. It follows ships about, because it thinks that they are its mother. Sailors let it, and pack another coat.',
  },
  cumulorca: {
    no: 57, name: 'Cumulorca', aspects: ['tide', 'storm'], height: 2.6, catch: 0.08, trait: 'allweathers',
    base: b(120, 100, 84, 94, 84, 50),
    learnset: [[1, 'ram'], [1, 'brinelash'], [8, 'forkcall'], [14, 'undertow'], [20, 'kingtide'], [26, 'stormfront'], [31, 'floodgate'], [35, 'cloudbreach'], [39, 'bonewing'], [43, 'skybreaker'], [47, 'spiralstair'], [51, 'snowedin'], [53, 'bigswing'], [55, 'slowquake'], [58, 'longgoodbye'], [59, 'undercurrent'], [60, 'moongong'], [62, 'sixfathoms'], [64, 'hookandhug'], [66, 'trunkroute'], [67, 'wholehillside'], [69, 'loosescrew'], [70, 'brassband'], [74, 'bubblewrap'], [77, 'broadside'], [80, 'anvilfall'], [83, 'bellcrash'], [86, 'drumroll'], [90, 'thunderhide']],
    entry: 'A cloud as big as a ship, with slow, kind eyes. It has its own weather, and seagulls live on it, and one very lost goat. When it sings at night, everybody in the harbour dreams about the same field.',
  },
  strikewood: {
    no: 58, name: 'Strikewood', aspects: ['storm', 'bloom'], height: 2.6, catch: 0.14, trait: 'greentwig',
    base: b(102, 108, 92, 80, 82, 52),
    learnset: [[1, 'ram'], [1, 'thornrush'], [8, 'forkcall'], [15, 'pollenhex'], [21, 'thunderhide'], [27, 'staticveil'], [32, 'forkroot'], [36, 'hedgerow'], [40, 'skybreaker'], [45, 'bonewing'], [50, 'wholehillside'], [52, 'thornwaltz'], [55, 'slowquake'], [57, 'treerings'], [59, 'holdtight'], [60, 'anvilfall'], [62, 'clapshut'], [64, 'stiltstep'], [66, 'payback'], [67, 'hookandhug'], [69, 'rubberstamp'], [70, 'cloudbreach'], [74, 'hailandfarewell'], [77, 'knockknock'], [80, 'deadletter'], [83, 'bigswing'], [86, 'bringdown'], [90, 'anchordrop']],
    entry: 'Lightning hit it once. It thought about that for a hundred years, and then it got up and walked. It has one green twig left, and it will show it to anybody who has a minute.',
  },
  forgetmeknot: {
    no: 59, name: 'Forgetmeknot', aspects: ['bloom', 'echo'], height: 0.5, catch: 0.26, trait: 'onemoreknot',
    base: b(70, 46, 72, 86, 90, 78),
    learnset: [[1, 'nip'], [1, 'aftersound'], [7, 'pollenhex'], [12, 'goldengorse'], [17, 'toll'], [22, 'stringtrap'], [27, 'mendlight'], [32, 'namecall'], [36, 'wickerwall'], [40, 'palimpsest'], [45, 'squeezebox'], [50, 'moongong'], [52, 'longgoodbye'], [55, 'everycandle'], [57, 'treerings'], [59, 'lendahand'], [60, 'frostfern'], [62, 'fourparts'], [64, 'sporelight'], [66, 'attraction'], [67, 'brassband'], [69, 'returnpost'], [70, 'lamplighters'], [74, 'pagestorm'], [77, 'sounding'], [80, 'ninebells'], [83, 'aurorafold'], [86, 'curfew'], [90, 'skybreaker']],
    entry: 'A knot of blue ribbon with little hands. It ties itself round your finger to remind you of something. Every time you look there is one more knot, and you still cannot think what it was.',
  },
  plinthwalker: {
    no: 60, name: 'Plinthwalker', aspects: ['stone', 'iron'], height: 2.8, catch: 0.14, trait: 'thickplinth',
    base: b(94, 88, 112, 56, 86, 30),
    learnset: [[1, 'ram'], [1, 'cairntoss'], [8, 'plating'], [14, 'rivet'], [20, 'rockslip'], [26, 'knockknock'], [32, 'plinthfall'], [36, 'bogdown'], [40, 'anvilfall'], [45, 'slowquake'], [50, 'runawaysledge'], [52, 'stiltstep'], [55, 'wholehillside'], [57, 'deadletter'], [59, 'sixfathoms'], [60, 'cloudbreach'], [62, 'holdtight'], [64, 'amberhour'], [66, 'loosescrew'], [67, 'hookandhug'], [69, 'payback'], [70, 'thornwaltz'], [74, 'clapshut'], [77, 'lendahand'], [80, 'anchordrop'], [83, 'snuffout'], [86, 'onloan'], [90, 'hailandfarewell']],
    entry: 'A statue of somebody very important, who got bored and left. It carries its own plinth on its back, with the name scratched off. It still stops in every town square, in case anybody remembers who it was.',
  },
  aurorochs: {
    no: 61, name: 'Aurorochs', aspects: ['dawn', 'glass'], height: 2.5, catch: 0.1, trait: 'coatoflights',
    base: b(104, 80, 90, 102, 98, 54),
    learnset: [[1, 'ram'], [1, 'lampflare'], [9, 'shardspit'], [16, 'featherfall'], [22, 'prismlance'], [28, 'sunlance'], [33, 'aurorafold'], [37, 'mendlight'], [41, 'moongong'], [46, 'frostfern'], [50, 'everycandle'], [52, 'lamplighters'], [55, 'snowedin'], [57, 'amberhour'], [59, 'housewarming'], [60, 'skybreaker'], [62, 'fourparts'], [64, 'longgoodbye'], [66, 'attraction'], [67, 'treerings'], [69, 'signhere'], [70, 'brassband'], [74, 'lendahand'], [77, 'stonecircle'], [80, 'ninebells'], [83, 'pagestorm'], [86, 'mirrorskin'], [90, 'bluejet']],
    entry: 'A mighty ox that wears the northern lights like a coat. When it breathes out, the whole sky rings. People who have seen it do not talk on the way home, and they hold hands, even the ones who never do.',
  },
  saltmother: {
    no: 62, name: 'Saltmother', aspects: ['tide', 'echo'], height: 12, catch: 0, trait: 'nobodysname',
    base: b(116, 90, 92, 114, 98, 72),
    learnset: [[1, 'stormfront'], [1, 'gustwheel'], [1, 'floodgate'], [1, 'allthedrowned'], [1, 'namecall'], [1, 'toll'], [1, 'moongong'], [1, 'drownedwhisper']],
    entry: 'She lifted the islands out of the sea, and every evening she sang the storm to sleep. Then a lamp burned her, and nobody sang any more, and the storm woke up. The storm was only her, looking for somebody who knew her name.',
  },
  /* ---- the three that the lamps burned, home again. one: there is only one of it, so nobody says "the wild ..." */
  lull: {
    no: 63, name: 'The Lull', aspects: ['tide', 'dawn'], height: 5.6, catch: 0.1, trait: 'heldbreath', one: true,
    base: b(122, 72, 96, 98, 112, 54),
    learnset: [[1, 'brinelash'], [1, 'undertow'], [16, 'mendlight'], [20, 'floodgate'], [28, 'lampflare'], [32, 'aurorafold'], [36, 'twelfthwave'], [45, 'moongong'], [50, 'curfew'], [52, 'lamplighters'], [55, 'frostfern'], [57, 'amberhour'], [59, 'bubblewrap'], [60, 'everycandle'], [62, 'undercurrent'], [64, 'longgoodbye'], [66, 'trunkroute'], [67, 'treerings'], [69, 'attraction'], [70, 'cloudbreach'], [74, 'housewarming'], [77, 'sunlance'], [80, 'skybreaker'], [83, 'brassband'], [86, 'kingtide'], [90, 'prismlance']],
    entry: 'It is the calm that stands up in the middle of the storm, with the twelfth wave for a crown. It has carried more people home than all the ships on this coast. It did most of that in its sleep.',
  },
  tidewife: {
    no: 64, name: 'The Tidewife', aspects: ['tide', 'glass'], height: 5.7, catch: 0.1, trait: 'freshwater', one: true,
    base: b(102, 106, 90, 104, 92, 62),
    learnset: [[1, 'brinelash'], [1, 'shardspit'], [1, 'undertow'], [20, 'floodgate'], [28, 'moongong'], [32, 'prismlance'], [36, 'washday'], [45, 'frostfern'], [50, 'spiralstair'], [52, 'bigswing'], [55, 'snowedin'], [57, 'mothdust'], [59, 'bubblewrap'], [60, 'cloudbreach'], [62, 'undercurrent'], [64, 'hookandhug'], [66, 'rubberstamp'], [67, 'lamplighters'], [69, 'fullsteam'], [70, 'brassband'], [74, 'hailandfarewell'], [77, 'housewarming'], [80, 'bellcrash'], [83, 'bringdown'], [86, 'broadside'], [90, 'clapshut']],
    entry: 'Twice a day she lifts the whole sea off the sand, gives it a good shake, and puts it back clean. The whales are used to it. The moon comes when she calls, because she washes that too.',
  },
  nightcoat: {
    no: 65, name: 'The Nightcoat', aspects: ['gloom', 'dawn'], height: 5.4, catch: 0.1, trait: 'thickcoat', one: true,
    base: b(96, 74, 84, 114, 108, 84),
    learnset: [[1, 'sulk'], [1, 'lampflare'], [10, 'drownedwhisper'], [20, 'curfew'], [28, 'seventhlantern'], [32, 'aurorafold'], [36, 'coatover'], [45, 'moongong'], [50, 'everycandle'], [52, 'longgoodbye'], [55, 'pagestorm'], [57, 'lamplighters'], [59, 'slowprocession'], [60, 'frostfern'], [62, 'housewarming'], [64, 'sporelight'], [66, 'signhere'], [67, 'mothdust'], [69, 'trunkroute'], [70, 'treerings'], [74, 'sunlance'], [77, 'lendahand'], [80, 'skybreaker'], [83, 'squeezebox'], [86, 'borrowedskin'], [90, 'stonecircle']],
    entry: 'Her wings are the night, and every evening she opens them over the city. The dreams are in the pocket, sorted by size. In the morning she leaves everybody a small piece of the coat, so that they are not alone.',
  },
  /* ---- chapter five, the Rime ---- */
  mufflin: {
    no: 66, name: 'Mufflin', aspects: ['fang', 'ember'], height: 0.6, catch: 0.32, trait: 'warmthings', evolve: { level: 42, to: 'wrapscallion' },
    base: b(74, 88, 68, 64, 68, 88),
    learnset: [[1, 'nip'], [1, 'cindercough'], [8, 'scavenge'], [14, 'featherfall'], [20, 'grateslam'], [27, 'toothygrin'], [33, 'strayfire'], [38, 'loopdive']],
    entry: 'It knitted its own winter coat into a scarf, and now it is cold. There is a dropped stitch at the back, and it would rather you did not mention it. If you find something warm in your pocket that was not there before, it was just passing.',
  },
  wrapscallion: {
    no: 67, name: 'Wrapscallion', aspects: ['fang', 'ember'], height: 1.8, catch: 0.08, trait: 'warmthings',
    base: b(88, 110, 76, 78, 76, 104),
    learnset: [[1, 'nip'], [1, 'cindercough'], [8, 'scavenge'], [14, 'featherfall'], [20, 'grateslam'], [27, 'toothygrin'], [33, 'strayfire'], [38, 'loopdive'], [42, 'elevenyards'], [46, 'longshadow'], [50, 'hottoast'], [52, 'hookandhug'], [55, 'knockknock'], [57, 'bigswing'], [59, 'shoalin'], [60, 'hedgerow'], [62, 'lendahand'], [64, 'thornwaltz'], [66, 'payback'], [67, 'lamplighters'], [69, 'loosescrew'], [70, 'stiltstep'], [74, 'anvilfall'], [77, 'clapshut'], [80, 'cloudbreach'], [83, 'slowquake'], [86, 'stoke'], [90, 'wholehillside']],
    entry: 'A thief with very good manners and eleven yards of scarf. It takes a glove from anybody who has two pairs, and by morning somebody who had none has got one. People in Muffle knit one more of everything, leave it on the fence, and say that they cannot think where it went.',
  },
  snowdrip: {
    no: 68, name: 'Snowdrip', aspects: ['bloom', 'glass'], height: 0.4, catch: 0.34, trait: 'cannothold', evolve: { level: 43, to: 'avalanthus' },
    base: b(78, 72, 72, 84, 84, 42),
    learnset: [[1, 'nip'], [1, 'shardspit'], [8, 'pollenhex'], [14, 'goldengorse'], [20, 'thornrush'], [27, 'prismlance'], [33, 'wickerwall'], [39, 'frostfern']],
    entry: 'The first flower of the year, and the first cold. It sneezes whenever it tries to be quiet, and it has one hanky, which it will lend you. Nobody in Muffle has the heart to say no.',
  },
  avalanthus: {
    no: 69, name: 'Avalanthus', aspects: ['bloom', 'glass'], height: 2.3, catch: 0.08, trait: 'cannothold',
    base: b(108, 101, 96, 86, 90, 44),
    learnset: [[1, 'nip'], [1, 'shardspit'], [8, 'pollenhex'], [14, 'goldengorse'], [20, 'thornrush'], [27, 'prismlance'], [33, 'wickerwall'], [39, 'frostfern'], [43, 'wholehillside'], [47, 'hailandfarewell'], [51, 'snowedin'], [53, 'thornwaltz'], [55, 'forkroot'], [58, 'treerings'], [59, 'bringdown'], [60, 'plinthfall'], [62, 'holdtight'], [64, 'stiltstep'], [66, 'rubberstamp'], [67, 'amberhour'], [69, 'fullsteam'], [70, 'slowquake'], [74, 'hedgerow'], [77, 'clapshut'], [80, 'anvilfall'], [83, 'cloudbreach'], [86, 'shardfield'], [90, 'knockknock']],
    entry: 'A whole meadow that lay down under the snow for the winter, and then got up without waiting for spring. There are blue flowers in its footprints. Speak softly near it, because the top of its back is only just staying on.',
  },
  tobogglin: {
    no: 70, name: 'Tobogglin', aspects: ['iron', 'fang'], height: 0.7, catch: 0.32, trait: 'nobrakes', evolve: { level: 42, to: 'tuskboggan' },
    base: b(82, 94, 90, 50, 68, 64),
    learnset: [[1, 'ram'], [1, 'rivet'], [8, 'scavenge'], [14, 'plating'], [21, 'rockslip'], [28, 'knockknock'], [34, 'loopdive'], [39, 'snuffout']],
    entry: 'It lies on its belly at the top of a slope and waits. It is not waiting for anything, and that is the best part. Children in Muffle say that it has never once gone home for supper at the first call.',
  },
  tuskboggan: {
    no: 71, name: 'Tuskboggan', aspects: ['iron', 'fang'], height: 2.1, catch: 0.08, trait: 'nobrakes',
    base: b(102, 112, 104, 56, 80, 76),
    learnset: [[1, 'ram'], [1, 'rivet'], [8, 'scavenge'], [14, 'plating'], [21, 'rockslip'], [28, 'knockknock'], [34, 'loopdive'], [39, 'snuffout'], [42, 'runawaysledge'], [46, 'elevenyards'], [50, 'slowquake'], [52, 'hookandhug'], [55, 'wholehillside'], [57, 'deadletter'], [59, 'shoalin'], [60, 'anvilfall'], [62, 'sixfathoms'], [64, 'stiltstep'], [66, 'loosescrew'], [67, 'bigswing'], [69, 'spareparts'], [70, 'cloudbreach'], [74, 'clapshut'], [77, 'broadside'], [80, 'anchordrop'], [83, 'hailandfarewell'], [86, 'plinthfall'], [90, 'strikethrough']],
    entry: 'Its tusks grew down and back and under it, until one winter it simply began to slide. It wears bells, so that people can get out of the way in time. It has been meaning to look into brakes.',
  },
  narwhelk: {
    no: 72, name: 'Narwhelk', aspects: ['tide', 'glass'], height: 0.9, catch: 0.34, trait: 'handrail', evolve: { level: 44, to: 'narwhorl' },
    base: b(86, 78, 84, 78, 74, 42),
    learnset: [[1, 'nip'], [1, 'brinelash'], [8, 'shardspit'], [14, 'plating'], [20, 'undertow'], [27, 'hailandfarewell'], [33, 'floodgate'], [39, 'prismlance']],
    entry: 'A whelk that drills up through the ice, has a look round, and goes down again. It is hard to say what it is looking for. Lately it has started to wave, so it may be you.',
  },
  narwhorl: {
    no: 73, name: 'Narwhorl', aspects: ['tide', 'glass'], height: 2.4, catch: 0.08, trait: 'handrail',
    base: b(118, 106, 96, 90, 86, 44),
    learnset: [[1, 'nip'], [1, 'brinelash'], [8, 'shardspit'], [14, 'plating'], [20, 'undertow'], [27, 'hailandfarewell'], [33, 'floodgate'], [39, 'prismlance'], [44, 'spiralstair'], [48, 'rockslip'], [52, 'cloudbreach'], [54, 'stiltstep'], [56, 'frostfern'], [58, 'longgoodbye'], [59, 'sixfathoms'], [60, 'moongong'], [62, 'undercurrent'], [64, 'hookandhug'], [66, 'payback'], [67, 'amberhour'], [69, 'rubberstamp'], [70, 'wholehillside'], [74, 'bubblewrap'], [77, 'bringdown'], [80, 'bellcrash'], [83, 'broadside'], [86, 'figureofeight'], [90, 'clapshut']],
    entry: 'Its horn is a spiral staircase of a hundred and twelve steps, with a handrail. Somebody small lives halfway up, and puts a lamp in the window when there is fog. The whale has never asked about rent, and on washing days it swims a little more carefully.',
  },
  filigrebe: {
    no: 74, name: 'Filigrebe', aspects: ['glass', 'gale'], height: 1.2, catch: 0.2, trait: 'skatingpartner',
    base: b(82, 60, 66, 106, 86, 110),
    learnset: [[1, 'sailcut'], [1, 'shardspit'], [8, 'gustwheel'], [15, 'featherfall'], [21, 'mirrorskin'], [27, 'prismlance'], [33, 'wrongface'], [38, 'figureofeight'], [43, 'frostfern'], [47, 'pagestorm'], [51, 'aurorafold'], [53, 'mothdust'], [55, 'snowedin'], [57, 'lamplighters'], [59, 'sounding'], [60, 'moongong'], [62, 'undercurrent'], [64, 'sporelight'], [66, 'attraction'], [67, 'longgoodbye'], [69, 'signhere'], [70, 'treerings'], [74, 'lendahand'], [77, 'brassband'], [80, 'ninebells'], [83, 'sunlance'], [86, 'shorthop'], [90, 'everycandle']],
    entry: 'It is made of the ferns that frost draws on a window, and it weighs about as much as a good morning. It never skates without its own reflection. They have not agreed yet which of them is leading.',
  },
  whitherwight: {
    no: 75, name: 'Whitherwight', aspects: ['gloom', 'gale'], height: 1.9, catch: 0.1, trait: 'nowherenear',
    base: b(88, 72, 80, 108, 94, 86),
    learnset: [[1, 'nip'], [1, 'sulk'], [8, 'gustwheel'], [15, 'drownedwhisper'], [22, 'longshadow'], [28, 'stringtrap'], [34, 'inkblot'], [39, 'roundincircles'], [43, 'pagestorm'], [47, 'snowedin'], [51, 'frostfern'], [53, 'longgoodbye'], [55, 'sewnshut'], [57, 'mothdust'], [59, 'slowprocession'], [60, 'moongong'], [62, 'undercurrent'], [64, 'sporelight'], [66, 'trunkroute'], [67, 'brassband'], [69, 'attraction'], [70, 'lamplighters'], [74, 'aurorafold'], [77, 'sounding'], [80, 'skybreaker'], [83, 'treerings'], [86, 'shorthop'], [90, 'ninebells']],
    entry: 'Where it stands no snow is falling, so all you can see of it is the shape of somebody. It has been walking home since the winter before last, and it always turns left. If you meet it, tell it which way the lights are.',
  },
  yakkordion: {
    no: 76, name: 'Yakkordion', aspects: ['echo', 'fang'], height: 2.2, catch: 0.16, trait: 'bellows',
    base: b(112, 100, 92, 92, 84, 42),
    learnset: [[1, 'ram'], [1, 'aftersound'], [8, 'drumroll'], [15, 'toll'], [22, 'scavenge'], [28, 'forkkick'], [34, 'rockslip'], [40, 'squeezebox'], [44, 'elevenyards'], [48, 'slowquake'], [52, 'moongong'], [54, 'brassband'], [56, 'wholehillside'], [58, 'hookandhug'], [59, 'shoalin'], [60, 'curfew'], [62, 'fourparts'], [64, 'bigswing'], [66, 'payback'], [67, 'amberhour'], [69, 'fullsteam'], [70, 'stiltstep'], [74, 'namecall'], [77, 'sounding'], [80, 'ninebells'], [83, 'anvilfall'], [86, 'returnpost'], [90, 'lamplighters']],
    entry: 'Every breath is a chord and every step is a bar, so it cannot go anywhere quietly. It once walked right through a wedding, and nobody noticed until the dancing stopped. In damp weather its left side is always a little flat.',
  },
  grimelet: {
    no: 77, name: 'Grimelet', aspects: ['gloom', 'dawn'], height: 0.35, catch: 0.26, trait: 'sootprint',
    base: b(80, 92, 74, 96, 92, 96),
    learnset: [[1, 'nip'], [1, 'lampflare'], [8, 'sulk'], [14, 'toothygrin'], [20, 'inkblot'], [26, 'mendlight'], [32, 'smudge'], [38, 'strayfire'], [42, 'sunlance'], [46, 'sewnshut'], [50, 'everycandle'], [52, 'longgoodbye'], [55, 'aurorafold'], [57, 'lamplighters'], [59, 'slowprocession'], [60, 'strikethrough'], [62, 'lendahand'], [64, 'sporelight'], [66, 'signhere'], [67, 'hookandhug'], [69, 'trunkroute'], [70, 'mothdust'], [74, 'longshadow'], [77, 'housewarming'], [80, 'moongong'], [83, 'drownedwhisper'], [86, 'roundincircles'], [90, 'slowquake']],
    entry: 'A smudge that came off the moon, as soft as soot. Somebody once rubbed two clean places on it with a thumb, and it found out that they were eyes. It leaves a mark on everything it likes, and most people keep the mark.',
  },
  beaconifer: {
    no: 78, name: 'Beaconifer', aspects: ['bloom', 'ember'], height: 2.7, catch: 0.12, trait: 'lanternheart',
    base: b(106, 78, 98, 108, 96, 38),
    learnset: [[1, 'thornrush'], [1, 'cindercough'], [8, 'goldengorse'], [15, 'strayfire'], [22, 'hedgerow'], [28, 'wickerwall'], [34, 'kilnburst'], [40, 'everycandle'], [44, 'mendlight'], [48, 'stonecircle'], [52, 'sunlance'], [54, 'treerings'], [56, 'hottoast'], [58, 'lamplighters'], [59, 'housewarming'], [60, 'moongong'], [62, 'fourparts'], [64, 'amberhour'], [66, 'attraction'], [67, 'longgoodbye'], [69, 'signhere'], [70, 'aurorafold'], [74, 'crucible'], [77, 'lendahand'], [80, 'skybreaker'], [83, 'bluejet'], [86, 'slagbreath'], [90, 'frostfern']],
    entry: 'A fir tree that lights a candle at the end of every branch when somebody is lost. It does not go and look for them. It stands where it is and shines, and so far that has always been enough.',
  },
  slumberg: {
    no: 79, name: 'Slumberg', aspects: ['stone', 'fang'], height: 7, catch: 0, trait: 'fastasleep',
    base: b(124, 112, 108, 70, 98, 36),
    learnset: [[1, 'ram'], [1, 'scavenge'], [1, 'rockslip'], [1, 'slowquake'], [1, 'plinthfall'], [1, 'wholehillside'], [1, 'snowedin'], [1, 'turnover']],
    entry: 'It lay down before there was a sea, and everybody took it for a hill. There are pines on its back and one fence, and nobody remembers what the fence was for. It sleeps best when somebody says goodnight, and it does not mind who.',
  },
  kettlewind: {
    no: 80, name: 'Kettlewind', aspects: ['gale', 'ember'], height: 2.6, catch: 0.1, trait: 'windowleftopen', one: true,
    base: b(106, 72, 88, 108, 106, 76),
    learnset: [[1, 'gustwheel'], [1, 'cindercough'], [16, 'strayfire'], [22, 'mendlight'], [28, 'pagestorm'], [34, 'bluejet'], [40, 'kettleson'], [46, 'sunlance'], [51, 'hottoast'], [53, 'mothdust'], [55, 'featherfall'], [57, 'lamplighters'], [59, 'housewarming'], [60, 'everycandle'], [62, 'undercurrent'], [64, 'longgoodbye'], [66, 'trunkroute'], [67, 'bigswing'], [69, 'attraction'], [70, 'brassband'], [74, 'aurorafold'], [77, 'lendahand'], [80, 'kilnburst'], [83, 'slagbreath'], [86, 'shorthop'], [90, 'moongong']],
    entry: 'When somebody was out late in the snow, she went and found them, and blew them home to a lit window. She smells of toast, and her hands are as warm as oven gloves. She never comes in without knocking, because she thinks it is rude.',
  },
  /* ---- chapter six, the Everleaf ---- */
  clingle: {
    no: 81, name: 'Clingle', aspects: ['bloom', 'fang'], height: 0.5, catch: 0.34, trait: 'smallhooks', evolve: { level: 50, to: 'briarbeau' },
    base: b(82, 88, 78, 66, 76, 66),
    learnset: [[1, 'nip'], [1, 'thornrush'], [8, 'scavenge'], [15, 'goldengorse'], [22, 'stringtrap'], [29, 'elevenyards'], [36, 'wickerwall'], [42, 'hedgerow'], [47, 'hookandhug']],
    entry: 'A burr with two enormous eyes that has decided it likes you. It walks by letting go and grabbing on again, and it has never liked the letting go. If you find one on your sleeve at bedtime, it has been there since breakfast.',
  },
  briarbeau: {
    no: 82, name: 'Briarbeau', aspects: ['bloom', 'fang'], height: 1.9, catch: 0.09, trait: 'smallhooks',
    base: b(96, 114, 88, 76, 84, 78),
    learnset: [[1, 'nip'], [1, 'thornrush'], [8, 'scavenge'], [15, 'goldengorse'], [22, 'stringtrap'], [29, 'elevenyards'], [36, 'wickerwall'], [42, 'hedgerow'], [47, 'hookandhug'], [50, 'thornwaltz'], [53, 'bigswing'], [54, 'longshadow'], [58, 'forkroot'], [59, 'shoalin'], [62, 'treerings'], [63, 'clapshut'], [66, 'runawaysledge'], [67, 'payback'], [69, 'loosescrew'], [70, 'wholehillside'], [74, 'knockknock'], [77, 'lendahand'], [80, 'cloudbreach'], [83, 'slowquake'], [86, 'anvilfall'], [90, 'stiltstep']],
    entry: 'A very well-dressed bramble, in a coat made of everything that ever stuck to it: gloves, spoons, half a kite and a great many love letters. It bows, takes your hand, and says what a pleasure this has been. That was on Tuesday, and you would quite like your hand back.',
  },
  mushlet: {
    no: 83, name: 'Mushlet', aspects: ['gloom', 'dawn'], height: 0.4, catch: 0.34, trait: 'underthecap', evolve: { level: 51, to: 'chanterelder' },
    base: b(82, 60, 76, 90, 90, 38),
    learnset: [[1, 'nip'], [1, 'lampflare'], [8, 'sulk'], [15, 'drownedwhisper'], [22, 'pollenhex'], [29, 'mendlight'], [36, 'strayfire'], [42, 'inkblot'], [45, 'sporelight'], [48, 'lamplighters']],
    entry: 'It carries its own cap like an umbrella, and puts it up when it is shy. The inside of the cap glows, so everybody can see exactly where it is hiding. It would be grateful if you did not mention that.',
  },
  chanterelder: {
    no: 84, name: 'Chanterelder', aspects: ['gloom', 'dawn'], height: 2.3, catch: 0.09, trait: 'underthecap',
    base: b(116, 68, 92, 108, 104, 40),
    learnset: [[1, 'nip'], [1, 'lampflare'], [8, 'sulk'], [15, 'drownedwhisper'], [22, 'pollenhex'], [29, 'mendlight'], [36, 'strayfire'], [42, 'inkblot'], [45, 'sporelight'], [48, 'lamplighters'], [51, 'longgoodbye'], [55, 'everycandle'], [59, 'treerings'], [61, 'slowprocession'], [62, 'housewarming'], [63, 'curfew'], [66, 'moongong'], [67, 'signhere'], [69, 'trunkroute'], [70, 'aurorafold'], [74, 'sunlance'], [77, 'lendahand'], [80, 'skybreaker'], [83, 'frostfern'], [86, 'mothdust'], [90, 'pagestorm']],
    entry: 'Nobody knows how old it is, because it stopped counting when it ran out of gills. There is a lamp in every fold of its robe, and small ones asleep on both of its shoulders. It never raises its voice, in case they wake up.',
  },
  twigget: {
    no: 85, name: 'Twigget', aspects: ['bloom', 'stone'], height: 0.6, catch: 0.34, trait: 'justatwig', evolve: { level: 50, to: 'stiltimber' },
    base: b(80, 86, 94, 58, 76, 38),
    learnset: [[1, 'ram'], [1, 'cairntoss'], [8, 'thornrush'], [15, 'standingstone'], [22, 'rockslip'], [29, 'hedgerow'], [36, 'wickerwall'], [43, 'plinthfall'], [47, 'thornwaltz']],
    entry: 'It is quite sure that nobody can tell it from a twig. It has a face, so it holds two leaves in front of that. Please walk past slowly, and say out loud what a nice twig it is.',
  },
  stiltimber: {
    no: 86, name: 'Stiltimber', aspects: ['bloom', 'stone'], height: 3, catch: 0.09, trait: 'justatwig',
    base: b(118, 110, 108, 66, 86, 40),
    learnset: [[1, 'ram'], [1, 'cairntoss'], [8, 'thornrush'], [15, 'standingstone'], [22, 'rockslip'], [29, 'hedgerow'], [36, 'wickerwall'], [43, 'plinthfall'], [47, 'thornwaltz'], [50, 'stiltstep'], [54, 'wholehillside'], [58, 'slowquake'], [59, 'holdtight'], [62, 'bogdown'], [63, 'sixfathoms'], [66, 'anvilfall'], [67, 'rubberstamp'], [69, 'fullsteam'], [70, 'cloudbreach'], [74, 'forkroot'], [77, 'lendahand'], [80, 'deadletter'], [83, 'knockknock'], [86, 'onloan'], [90, 'bigswing']],
    entry: 'A small wood on four long legs, going somewhere, one careful step at a time. It always looks before it puts a foot down, because somebody might live there. The birds in the bird box say that the view is different every morning.',
  },
  nibbet: {
    no: 87, name: 'Nibbet', aspects: ['dawn', 'gale'], height: 0.45, catch: 0.34, trait: 'fullofholes', evolve: { level: 52, to: 'motheaten' },
    base: b(84, 62, 68, 88, 78, 66),
    learnset: [[1, 'nip'], [1, 'sailcut'], [8, 'lampflare'], [15, 'gustwheel'], [22, 'featherfall'], [29, 'goldengorse'], [36, 'sunlance'], [43, 'pagestorm'], [48, 'mothdust']],
    entry: 'It wears a patchwork of every leaf it has ever eaten, or what was left of them. It is always chewing, and when it eats too fast it hiccups glitter. It says that it will stop after this one.',
  },
  motheaten: {
    no: 88, name: 'Motheaten', aspects: ['dawn', 'gale'], height: 1.6, catch: 0.09, trait: 'fullofholes',
    base: b(92, 66, 80, 112, 94, 90),
    learnset: [[1, 'nip'], [1, 'sailcut'], [8, 'lampflare'], [15, 'gustwheel'], [22, 'featherfall'], [29, 'goldengorse'], [36, 'sunlance'], [43, 'pagestorm'], [48, 'mothdust'], [52, 'lamplighters'], [56, 'figureofeight'], [59, 'undercurrent'], [60, 'aurorafold'], [62, 'housewarming'], [65, 'sporelight'], [66, 'attraction'], [69, 'signhere'], [70, 'everycandle'], [74, 'brassband'], [77, 'lendahand'], [80, 'moongong'], [83, 'hottoast'], [86, 'shorthop'], [90, 'skybreaker']],
    entry: 'There were holes in its wings when it first opened them, and it has darned every one with a different colour of light. Its fur collar is moth-eaten, and it would like to know by whom. It is the most dignified thing in the forest until somebody lights a lamp.',
  },
  acornet: {
    no: 89, name: 'Acornet', aspects: ['echo', 'iron'], height: 0.5, catch: 0.34, trait: 'changeoftune', evolve: { level: 51, to: 'oakestra' },
    base: b(82, 78, 90, 84, 76, 38),
    learnset: [[1, 'ram'], [1, 'aftersound'], [8, 'rivet'], [15, 'toll'], [22, 'plating'], [29, 'knockknock'], [36, 'drumroll'], [42, 'squeezebox'], [47, 'brassband']],
    entry: 'A brass acorn on two feet, with a horn where other people keep a mouth. When something startles it, it toots, and then the toot startles it. On a quiet evening this can go on until somebody gives it a hug.',
  },
  oakestra: {
    no: 90, name: 'Oakestra', aspects: ['echo', 'iron'], height: 2.6, catch: 0.09, trait: 'changeoftune',
    base: b(110, 86, 106, 104, 88, 40),
    learnset: [[1, 'ram'], [1, 'aftersound'], [8, 'rivet'], [15, 'toll'], [22, 'plating'], [29, 'knockknock'], [36, 'drumroll'], [42, 'squeezebox'], [47, 'brassband'], [51, 'treerings'], [55, 'moongong'], [59, 'anvilfall'], [61, 'fourparts'], [62, 'sixfathoms'], [63, 'ninebells'], [66, 'namecall'], [67, 'signhere'], [69, 'trunkroute'], [70, 'curfew'], [74, 'lendahand'], [77, 'sounding'], [80, 'aurorafold'], [83, 'lamplighters'], [86, 'returnpost'], [90, 'sunlance']],
    entry: 'An old oak hung all over with horns, with a drum in the hollow where the owl used to live. It conducts itself with one twig, very strictly. The owl has moved two trees along, and comes back for the slow bits.',
  },
  posthaste: {
    no: 91, name: 'Posthaste', aspects: ['iron', 'tide'], height: 1.5, catch: 0.2, trait: 'rainorshine',
    base: b(102, 98, 110, 78, 92, 30),
    learnset: [[1, 'ram'], [1, 'rivet'], [8, 'brinelash'], [15, 'undertow'], [21, 'plating'], [27, 'anchordrop'], [33, 'broadside'], [39, 'runawaysledge'], [44, 'knockknock'], [48, 'deadletter'], [52, 'spiralstair'], [56, 'floodgate'], [59, 'sixfathoms'], [60, 'cloudbreach'], [62, 'undercurrent'], [65, 'slowquake'], [66, 'loosescrew'], [69, 'spareparts'], [70, 'smudge'], [74, 'bubblewrap'], [77, 'snuffout'], [80, 'anvilfall'], [83, 'bellcrash'], [86, 'kingtide'], [90, 'wholehillside']],
    entry: 'It has been delivering one letter since before the war with the sea. It has never stopped, not for rain, not for snow and not for lunch, and it is very proud of that. The address says three doors down.',
  },
  ambergast: {
    no: 92, name: 'Ambergast', aspects: ['stone', 'dawn'], height: 1.8, catch: 0.14, trait: 'caughtinamber',
    base: b(112, 82, 110, 100, 98, 28),
    learnset: [[1, 'ram'], [1, 'lampflare'], [8, 'cairntoss'], [15, 'standingstone'], [21, 'rockslip'], [27, 'mendlight'], [33, 'stonecircle'], [39, 'sunlance'], [44, 'plinthfall'], [48, 'amberhour'], [52, 'aurorafold'], [56, 'lamplighters'], [59, 'housewarming'], [60, 'slowquake'], [62, 'holdtight'], [65, 'moongong'], [66, 'attraction'], [69, 'trunkroute'], [70, 'wholehillside'], [74, 'stiltstep'], [77, 'lendahand'], [80, 'ninebells'], [83, 'brassband'], [86, 'onloan'], [90, 'prismlance']],
    entry: 'A great slow lump of amber, and inside it, quite clear, somebody very surprised. It has a different face on every side, and all of them have just heard the news. Nobody has ever found out what the news was.',
  },
  lingerloth: {
    no: 93, name: 'Lingerloth', aspects: ['bloom', 'gloom'], height: 1.7, catch: 0.16, trait: 'notjustyet',
    base: b(120, 100, 88, 92, 94, 26),
    learnset: [[1, 'nip'], [1, 'thornrush'], [8, 'sulk'], [15, 'goldengorse'], [21, 'toothygrin'], [27, 'longshadow'], [33, 'wickerwall'], [39, 'forkroot'], [44, 'hedgerow'], [48, 'bigswing'], [52, 'longgoodbye'], [56, 'smudge'], [59, 'slowprocession'], [60, 'roundincircles'], [62, 'sixfathoms'], [65, 'hookandhug'], [66, 'attraction'], [69, 'rubberstamp'], [70, 'wholehillside'], [74, 'strikethrough'], [77, 'lendahand'], [80, 'slowquake'], [83, 'treerings'], [86, 'pollenhex'], [90, 'drownedwhisper']],
    entry: 'It has vines for arms and a garden on its back, because it has never hurried away from anywhere. It is still waving to somebody who went home last year. If you wave back, keep the whole afternoon free.',
  },
  neverwing: {
    no: 94, name: 'Neverwing', aspects: ['bloom', 'dawn'], height: 7, catch: 0, trait: 'neverfull',
    base: b(126, 112, 98, 106, 96, 44),
    learnset: [[1, 'thornrush'], [1, 'toothygrin'], [1, 'hedgerow'], [1, 'treerings'], [1, 'mothdust'], [1, 'lamplighters'], [1, 'neverenough']],
    entry: 'A caterpillar as long as a train that could not stop being one. It is always hungry, because as long as it is eating it does not have to think about what comes next. It was afraid of who would come out.',
  },
  firstfall: {
    no: 95, name: 'Firstfall', aspects: ['bloom', 'gale'], height: 2.6, catch: 0.1, trait: 'openhand', one: true,
    base: b(100, 86, 86, 110, 94, 84),
    learnset: [[1, 'gustwheel'], [1, 'goldengorse'], [16, 'featherfall'], [22, 'mendlight'], [28, 'pagestorm'], [34, 'forkroot'], [40, 'thornrush'], [46, 'mothdust'], [50, 'firstleaf'], [54, 'treerings'], [58, 'bigswing'], [59, 'undercurrent'], [62, 'aurorafold'], [63, 'lendahand'], [66, 'sporelight'], [67, 'attraction'], [69, 'shorthop'], [70, 'lamplighters'], [74, 'wholehillside'], [77, 'housewarming'], [80, 'moongong'], [83, 'kilnburst'], [86, 'snowedin'], [90, 'squeezebox']],
    entry: 'Every autumn somebody has to let go of the first leaf, and after that the others dare. She always says thank you to it first, out loud, and then she opens her hand. It takes as long as it takes, and afterwards you can see the sky.',
  },
  limplet: {
    no: 96, name: 'Limplet', aspects: ['stone', 'tide'], height: 0.4, catch: 0.34, trait: 'neverbeenmoved', evolve: { level: 57, to: 'limpossible' },
    base: b(84, 88, 104, 54, 86, 28),
    learnset: [[1, 'ram'], [1, 'cairntoss'], [8, 'undertow'], [15, 'standingstone'], [22, 'rockslip'], [29, 'broadside'], [36, 'plating'], [43, 'plinthfall'], [48, 'spiralstair'], [54, 'holdtight']],
    entry: 'It has looked at every boot in the sea with its one shy eye, and it has decided on yours. Somebody painted a tiny lighthouse on its shell, so that it would never feel lost. It does not hold on tight because it is afraid, it says, but because it likes you.',
  },
  limpossible: {
    no: 97, name: 'Limpossible', aspects: ['stone', 'tide'], height: 1.9, catch: 0.09, trait: 'neverbeenmoved',
    base: b(118, 108, 116, 62, 96, 28),
    learnset: [[1, 'ram'], [1, 'cairntoss'], [8, 'undertow'], [15, 'standingstone'], [22, 'rockslip'], [29, 'broadside'], [36, 'plating'], [43, 'plinthfall'], [48, 'spiralstair'], [54, 'holdtight'], [57, 'sixfathoms'], [61, 'bubblewrap'], [65, 'slowquake'], [66, 'fullsteam'], [69, 'cloudbreach'], [70, 'loosescrew'], [73, 'stiltstep'], [76, 'bogdown'], [80, 'anvilfall'], [83, 'bellcrash'], [86, 'onloan'], [90, 'elevenyards']],
    entry: 'As big as a shed, with moss on the roof and a door knocker that nobody has ever dared to use. Eleven ships, two storms and a very cross bishop have tried to move it, and it is still there. It is quietly proud of that, and would never bring it up.',
  },
  sprattle: {
    no: 98, name: 'Sprattle', aspects: ['fang', 'tide'], height: 0.6, catch: 0.34, trait: 'closeranks', evolve: { level: 58, to: 'sprattalion' },
    base: b(74, 92, 62, 60, 64, 96),
    learnset: [[1, 'nip'], [1, 'brinelash'], [8, 'ram'], [15, 'undertow'], [22, 'scavenge'], [29, 'loopdive'], [36, 'broadside'], [43, 'elevenyards'], [48, 'hailandfarewell'], [54, 'shoalin']],
    entry: 'Thirty sprats, swimming in the shape of one much bigger fish. They have practised every morning, and it is very nearly right. The one on the wrong side is called Kevin, and nobody has the heart to tell him.',
  },
  sprattalion: {
    no: 99, name: 'Sprattalion', aspects: ['fang', 'tide'], height: 2.6, catch: 0.09, trait: 'closeranks',
    base: b(94, 114, 82, 68, 74, 104),
    learnset: [[1, 'nip'], [1, 'brinelash'], [8, 'ram'], [15, 'undertow'], [22, 'scavenge'], [29, 'loopdive'], [36, 'broadside'], [43, 'elevenyards'], [48, 'hailandfarewell'], [54, 'shoalin'], [58, 'spiralstair'], [62, 'undercurrent'], [66, 'cloudbreach'], [67, 'payback'], [69, 'rubberstamp'], [70, 'bringdown'], [74, 'hookandhug'], [77, 'runawaysledge'], [80, 'anvilfall'], [83, 'bellcrash'], [86, 'bubblewrap'], [90, 'slowquake']],
    entry: 'Three hundred sprats in the shape of a knight on a horse, with tin lids for shields. The general is as big as your thumb, and rides in the left eye. When something breaks through them they say sorry to each other, and close up again.',
  },
  clamour: {
    no: 100, name: 'Clamour', aspects: ['echo', 'glass'], height: 1.3, catch: 0.16, trait: 'asiwassaying',
    base: b(104, 86, 112, 98, 88, 36),
    learnset: [[1, 'ram'], [1, 'aftersound'], [8, 'shardspit'], [15, 'toll'], [21, 'mirrorskin'], [27, 'squeezebox'], [33, 'prismlance'], [39, 'namecall'], [44, 'knockknock'], [48, 'brassband'], [52, 'clapshut'], [56, 'sounding'], [60, 'moongong'], [64, 'bringdown'], [66, 'signhere'], [68, 'fourparts'], [69, 'trunkroute'], [72, 'bubblewrap'], [76, 'hollowname'], [80, 'ninebells'], [83, 'hailandfarewell'], [86, 'returnpost'], [90, 'frostfern']],
    entry: 'A giant clam, lined with mother-of-pearl, that has not stopped talking since the tide before last. If somebody else begins, it shuts with a bang, and opens again when they have finished. It has a pearl on its tongue, which it thinks is a good point.',
  },
  hansom: {
    no: 101, name: 'Hansom', aspects: ['storm', 'gloom'], height: 0.9, catch: 0.3, trait: 'afteryou', evolve: { level: 58, to: 'seahearse' },
    base: b(80, 58, 78, 98, 86, 38),
    learnset: [[1, 'ram'], [1, 'sulk'], [8, 'forkcall'], [15, 'inkblot'], [22, 'staticveil'], [29, 'stormfront'], [36, 'drownedwhisper'], [43, 'roundincircles'], [48, 'longgoodbye'], [54, 'slowprocession']],
    entry: 'A young seahorse in a top hat, black and very well brushed, with one carriage lamp. It will not go anywhere until somebody hails it. Then it will not go anywhere until you have said please.',
  },
  seahearse: {
    no: 102, name: 'Seahearse', aspects: ['storm', 'gloom'], height: 2.6, catch: 0.09, trait: 'afteryou',
    base: b(110, 68, 94, 118, 102, 42),
    learnset: [[1, 'ram'], [1, 'sulk'], [8, 'forkcall'], [15, 'inkblot'], [22, 'staticveil'], [29, 'stormfront'], [36, 'drownedwhisper'], [43, 'roundincircles'], [48, 'longgoodbye'], [54, 'slowprocession'], [58, 'skybreaker'], [62, 'undercurrent'], [66, 'seventhlantern'], [67, 'trunkroute'], [69, 'signhere'], [70, 'moongong'], [74, 'curfew'], [77, 'everycandle'], [80, 'pagestorm'], [83, 'aurorafold'], [86, 'stonecircle'], [90, 'ninebells']],
    entry: 'Black plumes, silver harness, and a glass carriage that grows out of its own tail, with one flower in it. It drives very slowly, and everybody it passes takes off their hat. After you, it says, to absolutely everyone.',
  },
  helmit: {
    no: 103, name: 'Helmit', aspects: ['iron', 'dawn'], height: 0.7, catch: 0.32, trait: 'wipesitsfeet', evolve: { level: 59, to: 'helmitage' },
    base: b(84, 78, 98, 78, 84, 26),
    learnset: [[1, 'ram'], [1, 'rivet'], [8, 'lampflare'], [15, 'plating'], [22, 'knockknock'], [29, 'mendlight'], [36, 'sunlance'], [43, 'anchordrop'], [48, 'aurorafold'], [54, 'housewarming']],
    entry: 'A hermit crab who found an old diving helmet, looked in at the window and said, this will do. There is a candle on the sill. If you knock, it blows the candle out and pretends that nobody is in.',
  },
  helmitage: {
    no: 104, name: 'Helmitage', aspects: ['iron', 'dawn'], height: 2.4, catch: 0.09, trait: 'wipesitsfeet',
    base: b(112, 94, 116, 92, 94, 28),
    learnset: [[1, 'ram'], [1, 'rivet'], [8, 'lampflare'], [15, 'plating'], [22, 'knockknock'], [29, 'mendlight'], [36, 'sunlance'], [43, 'anchordrop'], [48, 'aurorafold'], [54, 'housewarming'], [59, 'sixfathoms'], [63, 'lamplighters'], [66, 'loosescrew'], [67, 'holdtight'], [69, 'fullsteam'], [71, 'lendahand'], [74, 'anvilfall'], [77, 'bubblewrap'], [80, 'everycandle'], [83, 'snuffout'], [86, 'spareparts'], [90, 'moongong']],
    entry: 'The same crab, in a whole diving bell, with curtains, a doormat and a chimney that bubbles. It wipes its feet before it goes in, all of them, and that takes a while. There is a spare room, and it has been ready for years.',
  },
  prickwick: {
    no: 105, name: 'Prickwick', aspects: ['glass', 'fang'], height: 0.5, catch: 0.34, trait: 'mindtheneedles', evolve: { level: 58, to: 'urchandelier' },
    base: b(72, 92, 74, 62, 66, 80),
    learnset: [[1, 'nip'], [1, 'shardspit'], [8, 'ram'], [15, 'scavenge'], [22, 'shardfield'], [29, 'thornrush'], [36, 'hailandfarewell'], [43, 'elevenyards'], [48, 'mirrorskin'], [54, 'clapshut']],
    entry: 'A sea urchin with needles of glass, and a small flame on the end of each. It is afraid of draughts, and asks everybody to shut the door. There are no doors on the bottom of the sea, and that worries it as well.',
  },
  urchandelier: {
    no: 106, name: 'Urchandelier', aspects: ['glass', 'fang'], height: 2.3, catch: 0.09, trait: 'mindtheneedles',
    base: b(90, 114, 88, 74, 80, 90),
    learnset: [[1, 'nip'], [1, 'shardspit'], [8, 'ram'], [15, 'scavenge'], [22, 'shardfield'], [29, 'thornrush'], [36, 'hailandfarewell'], [43, 'elevenyards'], [48, 'mirrorskin'], [54, 'clapshut'], [58, 'bringdown'], [62, 'hookandhug'], [66, 'figureofeight'], [67, 'payback'], [69, 'rubberstamp'], [70, 'runawaysledge'], [74, 'thornwaltz'], [77, 'bonewing'], [80, 'anvilfall'], [83, 'shoalin'], [86, 'cloudbreach'], [90, 'slowquake']],
    entry: 'It lit the ballroom of the Grand Dutiful, and when the ship went down it simply carried on. It sails along upside down with a hundred lights, ringing softly, looking for people who would like to dance. When it is cross, it drops things.',
  },
  polypip: {
    no: 107, name: 'Polypip', aspects: ['bloom', 'echo'], height: 0.45, catch: 0.36, trait: 'allfourvoices', evolve: { level: 57, to: 'choralle' },
    base: b(86, 54, 74, 92, 84, 52),
    learnset: [[1, 'nip'], [1, 'aftersound'], [8, 'goldengorse'], [15, 'toll'], [22, 'pollenhex'], [29, 'squeezebox'], [36, 'namecall'], [43, 'treerings'], [48, 'wickerwall'], [54, 'sounding']],
    entry: 'It has a frilly collar and one note, and it sings that note at everybody it meets. It is a good note. It has been told that there are others, and it is thinking about it.',
  },
  choralle: {
    no: 108, name: 'Choralle', aspects: ['bloom', 'echo'], height: 2.7, catch: 0.09, trait: 'allfourvoices',
    base: b(118, 64, 90, 112, 96, 54),
    learnset: [[1, 'nip'], [1, 'aftersound'], [8, 'goldengorse'], [15, 'toll'], [22, 'pollenhex'], [29, 'squeezebox'], [36, 'namecall'], [43, 'treerings'], [48, 'wickerwall'], [54, 'sounding'], [57, 'fourparts'], [61, 'brassband'], [65, 'housewarming'], [66, 'attraction'], [69, 'moongong'], [70, 'signhere'], [73, 'undercurrent'], [76, 'amberhour'], [80, 'ninebells'], [83, 'aurorafold'], [86, 'returnpost'], [90, 'everycandle']],
    entry: 'A whole reef that got up one morning and learned to walk, so that it could sing somewhere else. The soprano is on the left horn, and the bass is in the feet. When all four voices come in at once, crabs a mile away take off their shells.',
  },
  lurelorn: {
    no: 109, name: 'Lurelorn', aspects: ['gloom', 'iron'], height: 8, catch: 0, trait: 'threeshort',
    base: b(128, 108, 104, 110, 94, 40),
    learnset: [[1, 'toothygrin'], [1, 'anchordrop'], [1, 'elevenyards'], [1, 'sixfathoms'], [1, 'drownedwhisper'], [1, 'undercurrent'], [1, 'followthelight']],
    entry: 'As big as a harbour, with a drowned lighthouse on its forehead and an anchor right through its jaw. It has been blinking for three hundred years: three short, three long, three short. Everybody who saw the light swam the other way as fast as they could.',
  },
  manyhands: {
    no: 110, name: 'Manyhands', aspects: ['tide', 'ember'], height: 3.2, catch: 0.1, trait: 'onealwaysfree', one: true,
    base: b(112, 106, 92, 88, 100, 62),
    learnset: [[1, 'undertow'], [1, 'grateslam'], [16, 'broadside'], [22, 'mendlight'], [28, 'stoke'], [34, 'spiralstair'], [40, 'hottoast'], [46, 'elevenyards'], [52, 'bubblewrap'], [55, 'manyhands'], [59, 'housewarming'], [62, 'lendahand'], [66, 'cloudbreach'], [67, 'rubberstamp'], [69, 'fullsteam'], [70, 'holdtight'], [74, 'knockknock'], [77, 'sixfathoms'], [80, 'hookandhug'], [83, 'bellcrash'], [86, 'anvilfall'], [90, 'slowquake']],
    entry: 'Eight arms and eight knitted mittens: seven are always busy, and one is always free. She never comes first, because it would be rude. She waits until you say it, and then she has been there all along.',
  },
  chuffin: {
    no: 111, name: 'Chuffin', aspects: ['gale', 'iron'], height: 0.5, catch: 0.34, trait: 'gettingupsteam', evolve: { level: 66, to: 'funnelmar' },
    base: b(74, 88, 74, 60, 66, 86),
    learnset: [[1, 'nip'], [1, 'sailcut'], [8, 'rivet'], [15, 'featherfall'], [22, 'loopdive'], [29, 'knockknock'], [36, 'snuffout'], [43, 'bigswing'], [49, 'runawaysledge'], [55, 'shorthop'], [61, 'fullsteam']],
    entry: 'It has a coal in its beak, and will not say where it got it. It whistles before it goes anywhere, so that people can get out of the way. Then it walks into them.',
  },
  funnelmar: {
    no: 112, name: 'Funnelmar', aspects: ['gale', 'iron'], height: 2.3, catch: 0.09, trait: 'gettingupsteam',
    base: b(94, 112, 94, 66, 78, 96),
    learnset: [[1, 'nip'], [1, 'sailcut'], [8, 'rivet'], [15, 'featherfall'], [22, 'loopdive'], [29, 'knockknock'], [36, 'snuffout'], [43, 'bigswing'], [49, 'runawaysledge'], [55, 'shorthop'], [61, 'fullsteam'], [66, 'loosescrew'], [70, 'anvilfall'], [74, 'cloudbreach'], [78, 'lockstep'], [82, 'payback'], [86, 'spareparts'], [90, 'deadletter']],
    entry: 'Two funnels, eleven thousand rivets, and a timetable. It crosses the same sea every day and has never been late, because it leaves before anybody has asked it to. Ships set their clocks by it, and then apologise.',
  },
  boltergeist: {
    no: 113, name: 'Boltergeist', aspects: ['storm', 'iron'], height: 0.8, catch: 0.32, trait: 'nothingtohit', evolve: { level: 67, to: 'scraphantom' },
    base: b(70, 62, 72, 94, 74, 72),
    learnset: [[1, 'ram'], [1, 'rivet'], [8, 'forkcall'], [15, 'staticveil'], [22, 'plating'], [29, 'stormfront'], [36, 'knockknock'], [43, 'sounding'], [49, 'brassband'], [55, 'spareparts'], [61, 'trunkroute']],
    entry: 'Lost nuts and bolts, hanging in the air where somebody would be if there were anybody. It is one bolt short. It has asked everywhere, politely, usually at three in the morning.',
  },
  scraphantom: {
    no: 114, name: 'Scraphantom', aspects: ['storm', 'iron'], height: 2.5, catch: 0.09, trait: 'nothingtohit',
    base: b(92, 72, 94, 116, 92, 72),
    learnset: [[1, 'ram'], [1, 'rivet'], [8, 'forkcall'], [15, 'staticveil'], [22, 'plating'], [29, 'stormfront'], [36, 'knockknock'], [43, 'sounding'], [49, 'brassband'], [55, 'spareparts'], [61, 'trunkroute'], [67, 'moongong'], [71, 'lockstep'], [75, 'longgoodbye'], [79, 'skybreaker'], [83, 'loosescrew'], [87, 'returnpost'], [90, 'ninebells']],
    entry: 'A whole junk shop, in the shape of a cloak. It found the bolt that it had been looking for, and there turned out to be no place for it. So it wears it round its neck, and is very happy.',
  },
  magnettle: {
    no: 115, name: 'Magnettle', aspects: ['bloom', 'iron'], height: 0.6, catch: 0.34, trait: 'attractive', evolve: { level: 66, to: 'magnifig' },
    base: b(82, 58, 80, 90, 80, 50),
    learnset: [[1, 'nip'], [1, 'goldengorse'], [8, 'rivet'], [15, 'pollenhex'], [22, 'plating'], [29, 'wickerwall'], [36, 'treerings'], [43, 'snuffout'], [49, 'lamplighters'], [55, 'lockstep'], [61, 'attraction']],
    entry: 'Every leaf is a small red magnet, and spoons follow it about. It has never stung anybody. It only means to shake hands, and then you both have to wait until somebody comes.',
  },
  magnifig: {
    no: 116, name: 'Magnifig', aspects: ['bloom', 'iron'], height: 2.7, catch: 0.09, trait: 'attractive',
    base: b(114, 70, 100, 108, 96, 52),
    learnset: [[1, 'nip'], [1, 'goldengorse'], [8, 'rivet'], [15, 'pollenhex'], [22, 'plating'], [29, 'wickerwall'], [36, 'treerings'], [43, 'snuffout'], [49, 'lamplighters'], [55, 'lockstep'], [61, 'attraction'], [66, 'brassband'], [70, 'spareparts'], [74, 'sixfathoms'], [78, 'moongong'], [82, 'amberhour'], [86, 'aurorafold'], [90, 'anvilfall']],
    entry: 'A fig tree that walks, hung with everything that ever came flying at it. It is generous, and gives it all back. You get somebody else\'s bicycle, and somebody else gets your spoons, and everybody is really quite pleased.',
  },
  boarrow: {
    no: 117, name: 'Boarrow', aspects: ['fang', 'stone'], height: 0.9, catch: 0.32, trait: 'withinterest', evolve: { level: 67, to: 'tuskpayer' },
    base: b(84, 94, 84, 50, 66, 64),
    learnset: [[1, 'ram'], [1, 'cairntoss'], [8, 'scavenge'], [15, 'standingstone'], [22, 'rockslip'], [29, 'bogdown'], [36, 'elevenyards'], [43, 'knockknock'], [49, 'shoalin'], [55, 'onloan'], [61, 'payback']],
    entry: 'It has your umbrella, and everybody else\'s as well. It means to bring them all back on Thursday. Until then it carries them on its back, so as not to forget.',
  },
  tuskpayer: {
    no: 118, name: 'Tuskpayer', aspects: ['fang', 'stone'], height: 2.2, catch: 0.09, trait: 'withinterest',
    base: b(114, 116, 106, 56, 82, 64),
    learnset: [[1, 'ram'], [1, 'cairntoss'], [8, 'scavenge'], [15, 'standingstone'], [22, 'rockslip'], [29, 'bogdown'], [36, 'elevenyards'], [43, 'knockknock'], [49, 'shoalin'], [55, 'onloan'], [61, 'payback'], [67, 'stiltstep'], [71, 'holdtight'], [75, 'rubberstamp'], [79, 'anvilfall'], [83, 'slowquake'], [87, 'wholehillside'], [90, 'deadletter']],
    entry: 'One Thursday it brought everything back, all of it, with interest, and that was the oddest day anybody can remember. It still has the ledger on a chain. In the evenings it puts its spectacles on and reads it, for the pleasure of all those lines crossed out.',
  },
  stampony: {
    no: 119, name: 'Stampony', aspects: ['ember', 'stone'], height: 1.0, catch: 0.32, trait: 'freshwax', evolve: { level: 68, to: 'stampede' },
    base: b(78, 94, 82, 60, 66, 66),
    learnset: [[1, 'ram'], [1, 'cairntoss'], [8, 'cindercough'], [15, 'stoke'], [22, 'grateslam'], [29, 'rockslip'], [36, 'plinthfall'], [43, 'runawaysledge'], [49, 'stiltstep'], [55, 'holdtight'], [61, 'rubberstamp'], [64, 'loosescrew']],
    entry: 'Every hoof is a seal, and its mane is sealing wax and never quite sets. It leaves a tidy print wherever it goes, and is very proud of them. Most of the Mint has been signed for by a foal.',
  },
  stampede: {
    no: 120, name: 'Stampede', aspects: ['ember', 'stone'], height: 2.6, catch: 0.09, trait: 'freshwax',
    base: b(106, 118, 102, 66, 80, 66),
    learnset: [[1, 'ram'], [1, 'cairntoss'], [8, 'cindercough'], [15, 'stoke'], [22, 'grateslam'], [29, 'rockslip'], [36, 'plinthfall'], [43, 'runawaysledge'], [49, 'stiltstep'], [55, 'holdtight'], [61, 'rubberstamp'], [64, 'loosescrew'], [68, 'anvilfall'], [72, 'wholehillside'], [76, 'knockknock'], [80, 'slowquake'], [84, 'payback'], [87, 'hottoast'], [90, 'cloudbreach']],
    entry: 'Four printing presses, and a cart-horse on top. Wherever it has been, the ground says PAID, and nobody has liked to ask what for. It is the gentlest thing in the city, and must never, ever be tickled.',
  },
  pigeonhole: {
    no: 121, name: 'Pigeonhole', aspects: ['echo', 'gale'], height: 0.7, catch: 0.2, trait: 'oneforyou',
    base: b(94, 60, 82, 102, 88, 88),
    learnset: [[1, 'nip'], [1, 'aftersound'], [8, 'gustwheel'], [15, 'toll'], [22, 'featherfall'], [29, 'namecall'], [35, 'squeezebox'], [41, 'pagestorm'], [47, 'mothdust'], [53, 'brassband'], [58, 'signhere'], [63, 'returnpost'], [67, 'trunkroute'], [71, 'fourparts'], [75, 'shorthop'], [79, 'lendahand'], [83, 'inkblot'], [87, 'moongong'], [90, 'ninebells']],
    entry: 'Its chest is a chest: nine pigeonholes, with letters in them. Eight are for other people, and it will not discuss them. One is always for you, and it is always kind.',
  },
  trunkcall: {
    no: 122, name: 'Trunkcall', aspects: ['storm', 'echo'], height: 2.6, catch: 0.09, trait: 'ringsbyitself',
    base: b(120, 78, 92, 112, 90, 44),
    learnset: [[1, 'ram'], [1, 'aftersound'], [8, 'forkcall'], [15, 'toll'], [22, 'staticveil'], [29, 'stormfront'], [35, 'squeezebox'], [41, 'namecall'], [47, 'moongong'], [53, 'brassband'], [58, 'trunkroute'], [63, 'signhere'], [67, 'slowquake'], [71, 'skybreaker'], [75, 'floodgate'], [79, 'returnpost'], [83, 'longgoodbye'], [87, 'sixfathoms'], [90, 'ninebells']],
    entry: 'It never forgets a number. There is a bell on its forehead and a dial on each ear, and it trails nine miles of flex. When it rings, pick up the trunk, because it is for you.',
  },
  cashmere: {
    no: 123, name: 'Cashmere', aspects: ['dawn', 'fang'], height: 1.7, catch: 0.1, trait: 'worthnothing',
    base: b(110, 74, 90, 106, 100, 58),
    learnset: [[1, 'ram'], [1, 'lampflare'], [8, 'scavenge'], [15, 'mendlight'], [22, 'goldengorse'], [29, 'sunlance'], [35, 'elevenyards'], [41, 'aurorafold'], [47, 'lamplighters'], [53, 'treerings'], [58, 'housewarming'], [63, 'attraction'], [67, 'hookandhug'], [71, 'payback'], [75, 'signhere'], [79, 'everycandle'], [83, 'lendahand'], [87, 'mothdust'], [90, 'moongong']],
    entry: 'Its fleece is made of old banknotes, curled. They are worth nothing any more, and nobody has ever wanted to put them in a drawer since. They are used for hugging, and for that they are first class.',
  },
  millipaid: {
    no: 124, name: 'Millipaid', aspects: ['iron', 'echo'], height: 7, catch: 0, trait: 'neverbeenlate',
    base: b(130, 110, 112, 104, 96, 60),
    learnset: [[1, 'squeezebox'], [1, 'fullsteam'], [1, 'brassband'], [1, 'moongong'], [1, 'loosescrew'], [1, 'signhere'], [1, 'allaboard']],
    entry: 'Ninety-one years, and never late, or early, or off. It wears a shoe on every foot, so as not to wake anybody. Nobody has ever asked whether it is tired, and it would not dream of bringing it up.',
  },
  nonesuch: {
    no: 125, name: 'Nonesuch', aspects: ['fang', 'iron'], height: 3.4, catch: 0.1, trait: 'nobodytellsher', one: true,
    base: b(104, 114, 88, 78, 86, 98),
    learnset: [[1, 'nip'], [1, 'scavenge'], [16, 'rivet'], [22, 'loopdive'], [28, 'featherfall'], [34, 'elevenyards'], [40, 'knockknock'], [46, 'longshadow'], [52, 'snuffout'], [57, 'ninth'], [62, 'loosescrew'], [66, 'clapshut'], [70, 'bigswing'], [75, 'payback'], [80, 'thornwaltz'], [85, 'spareparts'], [90, 'anvilfall']],
    entry: 'As big as a house, and never once came when she was called. So whenever she did come, in all those thousand years, you knew that she wanted to. There is nothing else like it, and there is nobody else like her.',
  },
  pumouse: {
    no: 126, name: 'Pumouse', aspects: ['gale', 'stone'], height: 0.6, catch: 0.32, trait: 'mostlyholes', evolve: { level: 74, to: 'enormouse' },
    base: b(76, 88, 70, 56, 66, 96),
    learnset: [[1, 'nip'], [1, 'sailcut'], [8, 'cairntoss'], [15, 'featherfall'], [22, 'rockslip'], [29, 'gustwheel'], [36, 'standingstone'], [43, 'loopdive'], [49, 'plinthfall'], [55, 'bigswing'], [61, 'floataway'], [67, 'softlanding']],
    entry: 'It is made of pumice, and weighs about as much as a bun. When it breathes in too deeply it goes up, and that is what the pebble on its tail is for. Be careful with sneezing.',
  },
  enormouse: {
    no: 127, name: 'Enormouse', aspects: ['gale', 'stone'], height: 2.5, catch: 0.09, trait: 'mostlyholes',
    base: b(110, 112, 86, 60, 80, 98),
    learnset: [[1, 'nip'], [1, 'sailcut'], [8, 'cairntoss'], [15, 'featherfall'], [22, 'rockslip'], [29, 'gustwheel'], [36, 'standingstone'], [43, 'loopdive'], [49, 'plinthfall'], [55, 'bigswing'], [61, 'floataway'], [67, 'softlanding'], [71, 'mothdust'], [74, 'knockknock'], [77, 'stiltstep'], [80, 'wholehillside'], [83, 'amberhour'], [86, 'cloudbreach'], [90, 'slowquake']],
    entry: 'As tall as a house front, and still as light as a loaf. Four stones on ropes hold it down. Whenever somebody unties one for a joke, the whole of First Place spends the evening getting a mouse off the roof.',
  },
  tantrumpet: {
    no: 128, name: 'Tantrumpet', aspects: ['echo', 'ember'], height: 0.9, catch: 0.32, trait: 'badloser', evolve: { level: 75, to: 'equaniphant' },
    base: b(78, 62, 72, 100, 68, 56),
    learnset: [[1, 'ram'], [1, 'aftersound'], [8, 'cindercough'], [15, 'toll'], [22, 'stoke'], [29, 'strayfire'], [36, 'squeezebox'], [43, 'grateslam'], [49, 'slagbreath'], [55, 'brassband'], [61, 'itwasout'], [67, 'bluejet']],
    entry: 'A small elephant with a trumpet for a nose, which cannot lose. When it does, you hear it two valleys away. Afterwards it sits down with its back to you, and looks round now and then to see if you are looking.',
  },
  equaniphant: {
    no: 129, name: 'Equaniphant', aspects: ['echo', 'ember'], height: 3.8, catch: 0.09, trait: 'longview',
    base: b(116, 70, 98, 116, 94, 58),
    learnset: [[1, 'ram'], [1, 'aftersound'], [8, 'cindercough'], [15, 'toll'], [22, 'stoke'], [29, 'strayfire'], [36, 'squeezebox'], [43, 'grateslam'], [49, 'slagbreath'], [55, 'brassband'], [61, 'itwasout'], [67, 'bluejet'], [72, 'namecall'], [75, 'onelongnote'], [78, 'kettleson'], [81, 'housewarming'], [84, 'moongong'], [87, 'everycandle'], [90, 'kilnburst']],
    entry: 'It has lost more often than anybody on the mountain, and nothing upsets it any more. There is always hot water in the kettle on its head. If you have had a bad day, go and stand next to it.',
  },
  applaudillo: {
    no: 130, name: 'Applaudillo', aspects: ['echo', 'stone'], height: 0.6, catch: 0.34, trait: 'clapsforall', evolve: { level: 74, to: 'ovadillo' },
    base: b(80, 92, 94, 52, 74, 58),
    learnset: [[1, 'ram'], [1, 'cairntoss'], [8, 'aftersound'], [15, 'standingstone'], [22, 'forkkick'], [29, 'rockslip'], [36, 'toll'], [43, 'plinthfall'], [49, 'knockknock'], [55, 'holdtight'], [61, 'applause'], [67, 'shoalin']],
    entry: 'An armadillo whose armour is a pair of white gloves. It claps for the winner, and it claps for the loser, and it claps for the man who puts out the chairs. It means it every time.',
  },
  ovadillo: {
    no: 131, name: 'Ovadillo', aspects: ['echo', 'stone'], height: 1.6, catch: 0.09, trait: 'clapsforall',
    base: b(106, 116, 114, 56, 92, 60),
    learnset: [[1, 'ram'], [1, 'cairntoss'], [8, 'aftersound'], [15, 'standingstone'], [22, 'forkkick'], [29, 'rockslip'], [36, 'toll'], [43, 'plinthfall'], [49, 'knockknock'], [55, 'holdtight'], [61, 'applause'], [67, 'shoalin'], [71, 'payback'], [74, 'ovation'], [77, 'stiltstep'], [80, 'brassband'], [83, 'anvilfall'], [86, 'amberhour'], [90, 'slowquake']],
    entry: 'Three pairs of hands, one behind the other. When it gets up on its hind legs everybody else gets up too, and nobody can say afterwards who began. There are people who have been clapped home by it from the very back of a race.',
  },
  marathorn: {
    no: 132, name: 'Marathorn', aspects: ['bloom', 'fang'], height: 2.6, catch: 0.1, trait: 'untilthursday',
    base: b(110, 106, 80, 64, 76, 104),
    learnset: [[1, 'ram'], [1, 'thornrush'], [8, 'scavenge'], [15, 'goldengorse'], [22, 'hedgerow'], [29, 'elevenyards'], [36, 'runawaysledge'], [43, 'thornwaltz'], [49, 'forkroot'], [55, 'hookandhug'], [61, 'photofinish'], [67, 'secondwind'], [72, 'bigswing'], [76, 'loopdive'], [80, 'wholehillside'], [84, 'payback'], [87, 'treerings'], [90, 'cloudbreach']],
    entry: 'It has run through so many finishing ribbons that the last one stayed on. It cannot sprint at all. But if you get up on its back on a Monday, it will take you wherever you like, and it does not get tired until Thursday.',
  },
  confyeti: {
    no: 133, name: 'Confyeti', aspects: ['fang', 'gale'], height: 2.1, catch: 0.1, trait: 'getseverywhere',
    base: b(108, 112, 82, 66, 80, 86),
    learnset: [[1, 'nip'], [1, 'sailcut'], [8, 'scavenge'], [15, 'featherfall'], [22, 'loopdive'], [29, 'elevenyards'], [36, 'pagestorm'], [43, 'mothdust'], [49, 'hookandhug'], [55, 'bigswing'], [61, 'shoalin'], [67, 'confetti'], [72, 'photofinish'], [76, 'payback'], [80, 'rockslip'], [84, 'knockknock'], [87, 'floataway'], [90, 'anvilfall']],
    entry: 'Nobody has ever seen one before a party, only after. It is made of what was thrown. It is shy, it brings its own hat, and the only thing in the world that it is afraid of is a broom.',
  },
  roarsette: {
    no: 134, name: 'Roarsette', aspects: ['fang', 'storm'], height: 1.6, catch: 0.1, trait: 'jingle',
    base: b(98, 114, 80, 76, 76, 98),
    learnset: [[1, 'nip'], [1, 'sparkstep'], [8, 'scavenge'], [15, 'drumroll'], [22, 'thunderhide'], [29, 'elevenyards'], [36, 'forkcall'], [43, 'staticveil'], [49, 'hookandhug'], [55, 'bonewing'], [61, 'photofinish'], [67, 'blueribbon'], [72, 'skybreaker'], [76, 'ninth'], [80, 'payback'], [84, 'loopdive'], [87, 'stormfront'], [90, 'broadside']],
    entry: 'She won a rosette so big that she wears it for a mane. When she shakes her head all the medals touch, and there are sparks. She has forgotten what it was for, but she remembers that somebody was very pleased with her.',
  },
  geyserene: {
    no: 135, name: 'Geyserene', aspects: ['gale', 'tide'], height: 2.0, catch: 0.1, trait: 'everyeight',
    base: b(96, 58, 78, 118, 98, 90),
    learnset: [[1, 'brinelash'], [1, 'gustwheel'], [8, 'featherfall'], [15, 'undertow'], [22, 'kingtide'], [29, 'floodgate'], [36, 'mendlight'], [43, 'pagestorm'], [49, 'undercurrent'], [55, 'bubblewrap'], [61, 'oldfaithful'], [67, 'kettleson'], [72, 'washday'], [76, 'frostfern'], [80, 'onelongnote'], [84, 'spiralstair'], [87, 'mothdust'], [90, 'floataway']],
    entry: 'A heron that stood still for so long that a hot spring came up through it. Every eight minutes it goes off, as high as a house, and it does not so much as blink. People bring their towels.',
  },
  smithereen: {
    no: 136, name: 'Smithereen', aspects: ['glass', 'iron'], height: 1.4, catch: 0.1, trait: 'beendropped',
    base: b(94, 110, 112, 68, 84, 62),
    learnset: [[1, 'ram'], [1, 'rivet'], [8, 'shardspit'], [15, 'plating'], [22, 'hailandfarewell'], [29, 'snuffout'], [36, 'shardfield'], [43, 'knockknock'], [49, 'mirrorskin'], [55, 'loosescrew'], [61, 'spareparts'], [67, 'pickupthepieces'], [72, 'clapshut'], [76, 'anvilfall'], [80, 'sixfathoms'], [84, 'bringdown'], [87, 'grateslam'], [90, 'prismlance']],
    entry: 'A cup that was dropped, and put itself together again. The pieces do not quite fit, so there is an iron band here and a rivet there, and light comes out of every crack. It is much prouder of the cracks than it ever was of the cup.',
  },
  scorecrow: {
    no: 137, name: 'Scorecrow', aspects: ['gale', 'storm'], height: 1.7, catch: 0.1, trait: 'everythird',
    base: b(90, 62, 82, 114, 92, 98),
    learnset: [[1, 'nip'], [1, 'gustwheel'], [8, 'sparkstep'], [15, 'featherfall'], [22, 'forkcall'], [29, 'staticveil'], [36, 'inkblot'], [43, 'pagestorm'], [49, 'stormfront'], [55, 'strikethrough'], [61, 'trunkroute'], [67, 'finalscore'], [72, 'mothdust'], [76, 'signhere'], [80, 'skybreaker'], [84, 'sounding'], [87, 'firstleaf'], [90, 'cloudbreach']],
    entry: 'Somebody put it in a field to frighten the crows, and the crows made it one of theirs. It keeps the score, and it is never wrong. If you tell it that it is wrong, it shows you the sheet.',
  },
  volcanoe: {
    no: 138, name: 'Volcanoe', aspects: ['ember', 'stone'], height: 1.9, catch: 0.1, trait: 'stillwarm',
    base: b(116, 78, 108, 108, 84, 44),
    learnset: [[1, 'ram'], [1, 'cindercough'], [8, 'cairntoss'], [15, 'stoke'], [22, 'slagbreath'], [29, 'standingstone'], [36, 'rockslip'], [43, 'crucible'], [49, 'stonecircle'], [55, 'bluejet'], [61, 'bowwave'], [67, 'housewarming'], [72, 'kilnburst'], [76, 'everycandle'], [80, 'amberhour'], [84, 'turnglass'], [87, 'secondwind'], [90, 'slowquake']],
    entry: 'A boat that nobody ever built. It floats on lava as a duck floats on a pond, there is a bench across the middle, and it would like you to sit down. At the back it smokes a little, but only when it is pleased.',
  },
  champyre: {
    no: 139, name: 'Champyre', aspects: ['ember', 'storm'], height: 7.7, catch: 0, trait: 'neverlost',
    base: b(134, 106, 110, 116, 98, 62),
    learnset: [[1, 'slagbreath'], [1, 'stormfront'], [1, 'kilnburst'], [1, 'skybreaker'], [1, 'bluejet'], [1, 'grateslam'], [1, 'firstplace']],
    entry: 'It sleeps on a thousand years of cups, in armour of cold lava, and has never lost. The rosette says so. There is a piece of wood stuck in its breastplate, and it has been there for so long that nobody dares to mention it.',
  },
  evenso: {
    no: 140, name: 'Evenso', aspects: ['dawn', 'fang'], height: 5.4, catch: 0.1, trait: 'lyingnexttoyou', one: true,
    base: b(128, 104, 96, 96, 98, 60),
    learnset: [[1, 'ram'], [1, 'lampflare'], [16, 'scavenge'], [22, 'mendlight'], [28, 'elevenyards'], [34, 'sunlance'], [40, 'hookandhug'], [46, 'aurorafold'], [52, 'lamplighters'], [57, 'photofinish'], [62, 'housewarming'], [66, 'liedown'], [70, 'earlylight'], [75, 'payback'], [80, 'lendahand'], [85, 'softlanding'], [90, 'moongong']],
    entry: 'A dog as big as a barn, the colour of the sky just before the sun is up. He comes without being called, and lies down next to whoever has lost. He has never said anything about it, and has never needed to.',
  },
};
export const OMEN_ORDER = Object.keys(OMENS);

/** The omen Saltlight burns. Story only: no model, never in a battle. The Ledger strikes this page out at `forgot`. */
export const LULL = {
  no: 0, id: 'lull', name: 'the Lull', aspects: ['tide', 'dawn'], struck: true,
  entry: 'Eleven big waves come in, and then a small one. That is the Lull. It calms the sea so that people can get home. It has never hurt anybody, and children here say goodnight to it by name.',
};

/* ---------- numbers ---------- */
const growth = (level) => (8 + level) / 22;
const LATE = { from: 13, to: 25 }, LATER = { from: 27, to: 39 };
const past = (level, { from, to }) => Math.max(0, Math.min(level, to) - from);
const late = (mon) => (OMENS[mon.id].late || 0) * past(mon.level, LATE) + (OMENS[mon.id].later || 0) * past(mon.level, LATER);

/** How far somebody has come towards the shape that comes after, 0..1. */
const nearly = ({ id, level }) => (OMENS[id].nearly ? Math.min(0.6, 0.15 * Math.max(0, level - 21)) + 0.025 * Math.min(10, Math.max(0, level - 25)) : 0);

export function statsOf(mon) {
  const o = OMENS[mon.id], g = growth(mon.level), more = late(mon), near = nearly(mon), next = near && OMENS[o.evolve.to].base, out = {};
  for (const s of STATS) {
    const v = (o.base[s] + (near ? near * (next[s] - o.base[s]) : 0) + more + (mon.grain?.[s] ?? 5)) * g;
    out[s] = s === 'vigor' ? Math.floor((v + 10 + mon.level) * (mon.hpScale || 1)) : Math.max(1, Math.floor((v + 4) * temperMod(mon.temper, s)));
  }
  return out;
}

/** Total xp a mon of this level has earned. Past twenty, where chapter one ended, every level takes a good deal longer: the desert's foes are worth more,
 *  and somebody who arrives at fifteen and somebody who arrives at twenty should both stand before the Keeper at about twenty-three.
 *  Past fifty, foes would no longer keep up with that: from there on a level costs what about thirteen fair fights with one omen pay, however far it goes (checked to a hundred), so every chapter is worth about eight. */
const STEEP = { from: 20, a: 220, b: 55 }, GENTLE = { from: 50, b: 20 };
export function xpFor(level) {
  const lv = Math.min(Math.max(1, level), MAX_LEVEL), l = lv - 1, k = Math.max(0, lv - STEEP.from), g = Math.max(0, lv - GENTLE.from);
  return Math.round(4.2 * l * l + 14 * l + STEEP.a * k + STEEP.b * k * k - GENTLE.b * g * g);
}
/** Progress through the current level, 0..1, for the xp bar. */
export function xpProgress(mon) {
  if (mon.level >= MAX_LEVEL) return 1;
  const a = xpFor(mon.level), z = xpFor(mon.level + 1);
  return Math.min(1, Math.max(0, (mon.xp - a) / (z - a)));
}
/** Xp for beating `foe`, as earned by `mon`. Beating something above your level pays more, bullying pays less. */
export function xpYield(foe, mon, { duel = false } = {}) {
  const o = OMENS[foe.id].base, size = STATS.reduce((n, s) => n + o[s], 0) / 320;
  const over = foe.level - mon.level, gap = over >= 0 ? Math.min(1.6, 1 + 0.12 * over) : Math.max(0.12, 1 + 0.15 * over);
  return Math.max(1, Math.round((9 + 5.8 * foe.level) * size * gap * (duel ? 1.3 : 1) * (foe.hpScale ? 1.6 : 1)));
}

/* ---------- moves ---------- */
const slot = (id) => ({ id, uses: MOVES[id].uses });
const moveWorth = (id, aspects) => {
  const v = MOVES[id];
  return v.power * avgHits(v) * ((v.acc ?? 100) / 100) * (aspects.includes(v.aspect) || v.effects.parts ? 1.3 : 1) + (v.priority > 0 ? 14 : 0) + (v.priority < 0 ? -10 : 0);
};
/** Which attack to give up for a new one, or null to stay as it is: one good blow of each aspect is worth more than two of the same. */
function sortOut(mon, hits, id) {
  const o = OMENS[mon.id], best = Math.max(o.base.might, o.base.focus), one = (m, set) => {
    const v = MOVES[m], fx = v.effects, sky = m === 'skybreaker' && set.some((x) => MOVES[x].effects.weather === 'squall');
    return v.power * avgHits(v) * (sky ? 1 : (v.acc ?? 100) / 100) * (o.aspects.includes(v.aspect) || fx.parts ? 1.3 : 1) * (fx.borrow ? Math.max(1, 90 / best) : (v.cls === 'p' ? o.base.might : o.base.focus) / best) * (fx.rush && o.base.pace > 70 ? 1.2 : 1) * (fx.again ? 1 + fx.again.step : 1) * (fx.wave > 1 ? 0.6 : 1)
      + (v.priority > 0 ? 14 : 0) + (fx.weather ? 10 : 0) + (fx.status ? fx.status.chance * (fx.status.id === 'vitrify' ? 60 : 25) : 0);
  };
  const worth = (set) => {
    const list = set.map((m) => ({ v: MOVES[m], w: one(m, set) })).sort((a, z) => z.w - a.w), met = [];
    return list.reduce((n, { v, w }) => { const same = met.filter((q) => q.aspect === v.aspect); met.push(v); return n + w * (!same.length ? 1 : same.some((q) => q.cls === v.cls) ? 0.35 : 0.5); }, 0);
  };
  const now = hits.map((x) => x.id); let top = worth(now) * 1.01, give = null;
  for (const x of hits) { const w = worth(now.map((m) => (m === x.id ? id : m))); if (w > top) { top = w; give = x; } }
  return give;
}
/**
 * Teach a move. It always joins mon.known; it also takes a slot if one is free or if it plainly beats the weakest attack.
 * Returns null if already known, else {move, slot (or -1), replaced (or null)}.
 */
export function learnMove(mon, id) {
  if (mon.known.includes(id)) return null;
  mon.known.push(id);
  if (mon.moves.length < 4) { mon.moves.push(slot(id)); return { move: id, slot: mon.moves.length - 1, replaced: null }; }
  const asp = OMENS[mon.id].aspects, hits = mon.moves.filter((x) => MOVES[x.id].cls !== 's');
  const weakest = hits.reduce((a, x) => (!a || moveWorth(x.id, asp) < moveWorth(a.id, asp) ? x : a), null);
  const isStatus = MOVES[id].cls === 's';
  const spare = weakest && !asp.includes(MOVES[weakest.id].aspect);
  const sorted = OMENS[mon.id].no > 14 && !isStatus ? sortOut(mon, hits, id) : undefined; // the newer omens think about the whole set
  const take = sorted !== undefined ? !!sorted : isStatus ? hits.length === 4 || (hits.length === 3 && spare) : weakest && moveWorth(id, asp) > moveWorth(weakest.id, asp);
  if (!take) return { move: id, slot: -1, replaced: null };
  const gone = sorted || weakest, i = mon.moves.indexOf(gone), replaced = gone.id;
  mon.moves[i] = slot(id);
  return { move: id, slot: i, replaced };
}
/** Swap a known move into a slot (menu use, outside battle). A swapped-in move arrives with half its uses. */
export function swapMove(mon, slotIndex, id) {
  if (!mon.known.includes(id) || mon.moves.some((x) => x.id === id) || !mon.moves[slotIndex]) return false;
  mon.moves[slotIndex] = { id, uses: Math.ceil(MOVES[id].uses / 2) };
  return true;
}

/* ---------- making and growing ---------- */
let serial = 0;
/** opts: {moves, temper, charm, name, trait, grain, rng, hpScale, hpFrac, uid}. rng (0..1 function) makes the result repeatable. */
export function makeMon(id, level, opts = {}) {
  const o = OMENS[id];
  if (!o) throw new Error('unknown omen: ' + id);
  const rng = opts.rng || Math.random;
  const mon = {
    id, uid: opts.uid || `${id}-${Math.floor(rng() * 2 ** 32).toString(36)}-${(serial++).toString(36)}`,
    name: opts.name || null, level: Math.min(MAX_LEVEL, Math.max(1, Math.round(level))), xp: 0, hp: 1, stats: null,
    moves: [], known: [], status: null, statusTurns: 0, trait: opts.trait || o.trait, charm: opts.charm || null,
    temper: TEMPERS[opts.temper] ? opts.temper : TEMPER_IDS[Math.floor(rng() * TEMPER_IDS.length)],
    grain: {}, tellingSeen: { bright: false, dark: false },
  };
  for (const s of STATS) mon.grain[s] = opts.grain?.[s] ?? (typeof opts.grain === 'number' ? opts.grain : Math.floor(rng() * 11));
  if (opts.hpScale) mon.hpScale = opts.hpScale;
  mon.xp = xpFor(mon.level);
  if (opts.moves) { mon.moves = opts.moves.slice(0, 4).map(slot); mon.known = [...opts.moves]; }
  else for (const [lv, mv] of o.learnset) if (lv <= mon.level) learnMove(mon, mv);
  mon.stats = statsOf(mon);
  mon.hp = Math.max(1, Math.round(mon.stats.vigor * (opts.hpFrac ?? 1)));
  return mon;
}

const refresh = (mon) => {
  const before = mon.stats.vigor;
  mon.stats = statsOf(mon);
  if (mon.hp > 0) mon.hp = Math.min(mon.stats.vigor, mon.hp + mon.stats.vigor - before);
};

/** Add xp in place. Returns [{level, learned:[{move,slot,replaced}]}], one entry per level gained. */
export function gainXp(mon, amount) {
  const out = [];
  if (mon.level >= MAX_LEVEL) return out;
  mon.xp += Math.max(0, Math.round(amount));
  while (mon.level < MAX_LEVEL && mon.xp >= xpFor(mon.level + 1)) {
    mon.level++;
    refresh(mon);
    out.push({ level: mon.level, learned: OMENS[mon.id].learnset.filter(([l]) => l === mon.level).map(([, v]) => learnMove(mon, v)).filter(Boolean) });
  }
  if (mon.level >= MAX_LEVEL) mon.xp = xpFor(MAX_LEVEL);
  return out;
}

/** Which body to show for it: its id, with a star behind it if it is stormlit (js/creatures/rare.js). */
export const lookOf = (mon, id = mon.id) => (mon.rare ? id + '*' : id);

/** The id it would become now, or null. */
export const canEvolve = (mon) => { const e = OMENS[mon.id].evolve; return e && mon.level >= e.level ? e.to : null; };

/** Evolve in place. Returns {from, to, learned:[...]} or null. */
export function evolveMon(mon) {
  const to = canEvolve(mon);
  if (!to) return null;
  const from = mon.id, at = OMENS[from].evolve.level;
  mon.id = to;
  mon.trait = OMENS[to].trait;
  refresh(mon);
  const learned = OMENS[to].learnset.filter(([l]) => l >= at && l <= mon.level).map(([, v]) => learnMove(mon, v)).filter(Boolean);
  return { from, to, learned };
}

/** Full rest: vigor, uses and status. */
export function restMon(mon) {
  mon.stats = statsOf(mon);
  mon.hp = mon.stats.vigor;
  mon.status = null; mon.statusTurns = 0;
  for (const s of mon.moves) s.uses = MOVES[s.id].uses;
  return mon;
}
export const displayName = (mon) => mon.name || OMENS[mon.id].name;
export const traitOf = (mon) => TRAITS[mon.trait];
