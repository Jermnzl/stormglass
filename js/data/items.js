// The satchel. kind: 'heal' | 'cure' | 'wake' (from fainted) | 'uses' | 'chime' | 'charm'.  price in salt (0 = not sold).

export const ITEMS = {
  salve: { name: 'Thrift Salve', kind: 'heal', heal: 30, price: 40, desc: 'Pink flowers and lard. Mends 30 vigour. Smells like somebody\'s nan.' },
  strongsalve: { name: 'Keeper\'s Salve', kind: 'heal', heal: 70, price: 110, desc: 'What the beacon keepers use on their own hands. Mends 70 vigour.' },
  broth: { name: 'Gran\'s Broth', kind: 'heal', heal: 9999, cure: 'all', price: 0, desc: 'Mends everything. Nobody has been told what is in it, and nobody has asked twice.' },
  sootbalm: { name: 'Soot Balm', kind: 'cure', cure: ['scorch'], price: 25, desc: 'Cools a scorch.' },
  earthwire: { name: 'Earthing Wire', kind: 'cure', cure: ['jolt'], price: 25, desc: 'Touch one end to the omen and one to the ground. Cures a jolt.' },
  sweetwater: { name: 'Sweetwater', kind: 'cure', cure: ['saltrot'], price: 25, desc: 'From the one well on Gannet\'s Rest that never went brackish. Washes out salt-rot.' },
  smellingsalt: { name: 'Smelling Salt', kind: 'cure', cure: ['drowse', 'daze'], price: 25, desc: 'Sharp enough to wake the drowned. Ends a drowse or a daze.' },
  tapspoon: { name: 'Tapping Spoon', kind: 'cure', cure: ['vitrify'], price: 25, desc: 'Three gentle taps and the glaze comes off. Works on puddings too.' },
  wakebell: { name: 'Wake Bell', kind: 'wake', heal: 0.5, price: 160, desc: 'Rung beside a fainted omen until it remembers itself. Brings it back at half vigour.' },
  honeycomb: { name: 'Wreck Honey', kind: 'uses', price: 90, desc: 'The bees live in a dead ship\'s wheelhouse. Restores half the uses of every move.' },
  chime: { name: 'Stormglass Chime', kind: 'chime', ring: 1, price: 30, desc: 'A small bell that asks an omen a question. Ring it well.' },
  brasschime: { name: 'Brass Chime', kind: 'chime', ring: 1.4, price: 75, desc: 'Oda\'s second-best work. A steadier note that is harder to refuse.' },
  deepchime: { name: 'Deep Chime', kind: 'chime', ring: 1.9, price: 0, desc: 'Cast from a bell that went down with its ship. It has been waiting to be answered.' },
  noonchime: { name: 'Noonglass Chime', kind: 'chime', ring: 2.3, price: 140, desc: 'Blown from green desert glass by somebody with very steady breath. Not much says no to it.' },
  cisternmud: { name: 'Cistern Mud', kind: 'heal', heal: 140, price: 210, desc: 'From the bottom of Drydock\'s well. Cold, grey, and it works. Mends 140 vigour.' },
  wetscarf: { name: 'Wet Scarf', kind: 'cure', cure: ['scorch', 'jolt', 'saltrot', 'drowse', 'vitrify', 'daze'], price: 60, desc: 'Wrung out in well water and wrapped round whatever hurts. Cures any status.' },
  sleeplesstea: { name: 'Sleepless Tea', kind: 'heal', heal: 220, price: 320, desc: 'Dorrit makes it black, with six sugars. Mends 220 vigour, and you can hear colours for an hour.' },
  vesperchime: { name: 'Vesper Chime', kind: 'chime', ring: 2.9, price: 200, desc: 'An evening bell, from a city that forgot what evenings are for. Hardly anything says no to it.' },
  nansknot: { name: 'Nan\'s Knot', kind: 'wake', heal: 1, price: 420, desc: 'Blue wool. Nan ties one for everybody who has fallen. A fainted omen gets up with all of its vigour back.' },

  pocketpotato: { name: 'Pocket Potato', kind: 'heal', heal: 340, price: 460, desc: 'Straight out of Tansy\'s oven. First it keeps your hands warm, and then you eat it. Mends 340 vigour.' },
  toffee: { name: 'Company Toffee', kind: 'heal', heal: 180, cure: 'all', price: 260, desc: 'From Miss Pound\'s paper bag. It takes all evening to chew, and nobody can feel sorry for themselves meanwhile. Mends 180 vigour and cures any status.' },
  honeycake: { name: 'One More Slice', kind: 'heal', heal: 500, price: 640, desc: 'Auntie Burr\'s honey cake. She has cut it before you have finished saying no. Mends 500 vigour.' },
  amberdrop: { name: 'Amber Drop', kind: 'heal', heal: 320, cure: 'all', price: 480, desc: 'Tree sap and honey, boiled until it stands still. Whatever is wrong stands still too, and then it forgets. Mends 320 vigour and cures any status.' },
  strongtea: { name: 'Strong Tea', kind: 'uses', full: true, price: 240, desc: 'Stewed since breakfast. The spoon stands up in it by itself. Restores all the uses of every move.' },
  hotwaterbottle: { name: 'Hot-Water Bottle', kind: 'heal', heal: 9999, cure: 'all', price: 820, desc: 'It has a knitted cover with ears on. Mends everything and cures any status, and nobody has ever given one back.' },
  doorbell: { name: 'Front-Door Bell', kind: 'chime', ring: 3.6, price: 280, desc: 'Brass, polished every morning. You press it once, and then you wait. Almost everything is too polite not to answer.' },
  // held charms: the engine reads `n`
  tidecord: { name: 'Tide Cord', kind: 'charm', price: 220, n: { mend: 1 / 20 }, desc: 'A knotted cord, never quite dry. The holder mends a little each turn.' },
  aspectpin: { name: 'Namesake Pin', kind: 'charm', price: 240, n: { main: 1.15 }, desc: 'Stamped with the holder\'s own rune. Moves of its first aspect hit 15% harder.' },
  gullfeather: { name: 'Gull Feather', kind: 'charm', price: 180, n: { pace: 1.2 }, desc: 'Stolen fair and square. The holder\'s pace rises by a fifth.' },
  coffinnail: { name: 'Coffin Nail', kind: 'charm', price: 200, n: { crit: 1 }, desc: 'From a coffin that came ashore empty. The holder hits weak spots more often.' },
  saltpouch: { name: 'Salt Pouch', kind: 'charm', price: 160, n: { ward: 1 }, desc: 'Thrown over the shoulder just in time. Stops the first status each battle.' },
  lastwick: { name: 'Last Wick', kind: 'charm', price: 260, n: { at: 1 / 3 }, desc: 'Once a battle, if the holder has at least a third of its vigour, no blow can put it out completely.' },
  hagstone: { name: 'Hagstone', kind: 'charm', price: 200, n: { soft: 0.75 }, desc: 'Look through the hole and see the blow coming. Strong match-ups against the holder do a quarter less.' },
  eeltooth: { name: 'Eel Tooth', kind: 'charm', price: 240, n: { drain: 0.125 }, desc: 'Still hungry. The holder takes back an eighth of the harm it does.' },
  // chapter two's
  burninglens: { name: 'Burning Lens', kind: 'charm', price: 280, n: { strong: 1.15 }, desc: 'A chip off the great lamp. The holder\'s strong hits do 15% more.' },
  pocketglass: { name: 'Pocket Hourglass', kind: 'charm', price: 280, n: { at: 1 / 3, heal: 1 / 4 }, desc: 'It turns itself over once a battle. When the holder drops below a third of its vigour, it mends a quarter.' },
  kitestring: { name: 'Kite String', kind: 'charm', price: 200, n: { pace: 1.1 }, desc: 'Held by nobody, so nobody can hold you. The holder is a tenth quicker. No foe can slow it or tie it down, and loose glass does not cut it.' },
  leadsinker: { name: 'Lead Sinker', kind: 'charm', price: 240, n: { pace: 0.6, hit: 1.2 }, desc: 'Very heavy for its size. The holder is two fifths slower, and every blow it lands does a fifth more.' },
  // chapter three's
  waxseal: { name: 'Wax Seal', kind: 'charm', price: 300, n: { cut: 0.4 }, desc: 'Stamped, signed and very thick. Once a battle, the first blow on the holder does less than half.' },
  spareglasses: { name: 'Spare Glasses', kind: 'charm', price: 260, n: { miss: 0.4 }, desc: 'Somebody has written BLOTT inside the case. The holder misses less than half as often.' },
  // chapter four's
  candleend: { name: 'Candle End', kind: 'charm', price: 320, n: { turns: 2 }, desc: 'Just enough left for one more chapter. When the holder is the one a legend is told about, the telling lasts two turns longer.' },
  hummingshell: { name: 'Humming Shell', kind: 'charm', price: 320, n: { step: 0.12, max: 3 }, desc: 'It only knows one tune. Each time the holder uses the same attack again it hits an eighth harder, three times at most.' },
  // chapter five's
  oddskate: { name: 'Odd Skate', kind: 'charm', price: 340, n: { first: 1 }, desc: 'The left one. Nobody has seen the right one since Thursday. Each time the holder comes out, its first move goes before everybody else\'s.' },
  teacosy: { name: 'Tea Cosy', kind: 'charm', price: 340, n: { soft: 0.9 }, desc: 'Knitted by somebody in Muffle, for a very large pot. Everything that hits the holder does a tenth less.' },
  holedpenny: { name: 'Holed Penny', kind: 'charm', price: 340, n: { weak: 1.5 }, desc: 'Look through the hole, and there is always a way. The holder\'s weak hits do half as much again.' },
  // chapter six's
  pressedleaf: { name: 'Pressed Leaf', kind: 'charm', price: 360, n: { up: { might: 1, focus: 1 } }, desc: 'Somebody said thank you to it. When the holder falls, whoever comes out next remembers that, and its might and focus rise.' },
  mossyhat: { name: 'Mossy Hat', kind: 'charm', price: 360, n: { step: 0.04, max: 5 }, desc: 'It has been in the same battle for nine years. For every turn the holder has been out there, whatever hits it does a little less, a fifth less at most.' },
  vinehook: { name: 'Vine Hook', kind: 'charm', price: 360, n: { soft: 0.6 }, desc: 'Wilda has eleven, and uses them for everything. In the first turn after the holder comes out, whatever hits it does two fifths less.' },
  // chapter seven's
  sparemitten: { name: 'Spare Mitten', kind: 'charm', price: 380, n: { heal: 1 / 6 }, desc: 'There was only ever one of it. When the holder steps back, it mends a sixth of its vigour and any status comes off.' },
  unusedwhistle: { name: 'Unused Whistle', kind: 'charm', price: 380, n: { first: 1 }, desc: 'For calling somebody. Nobody ever has. The holder\'s support moves go before everybody else\'s ordinary moves.' },
  barnacle: { name: 'Stubborn Barnacle', kind: 'charm', price: 380, n: { at: 0.5, boost: 1.2 }, desc: 'The worse it gets, the harder it holds on. Below half its vigour, the holder hits a fifth harder.' },
  // chapter eight's
  overtimeslip: { name: 'Overtime Slip', kind: 'charm', price: 400, n: { hit: 1.25, cost: 1 / 16 }, desc: '"Could you just." The holder hits a quarter harder, and every blow it lands costs it a sixteenth of its own vigour.' },
  magnetsole: { name: 'Magnet Sole', kind: 'charm', price: 400, n: {}, desc: 'One is enough. The holder stands where it stands: no foe can lower any of its stats.' },
  goodbrolly: { name: 'Good Umbrella', kind: 'charm', price: 400, n: { soft: 0.84 }, desc: 'Borrowed, and always meant to be brought back. Energy blows do a sixth less to the holder.' },
};

export const CHARM_IDS = Object.keys(ITEMS).filter((k) => ITEMS[k].kind === 'charm');
export const CHIME_IDS = ['chime', 'brasschime', 'deepchime', 'noonchime', 'vesperchime', 'doorbell'];

/** What Mother Oda hands over with the first omen. Battle balance assumes this. */
export const STARTER_BAG = { chime: 8, salve: 3 };

/** What the stalls sell. In Drydock, Ambrose has a bit of everything and Noor sells what heals. In Tapersea, Dorrit sells what heals over the bar, and the market in Eel Row has the rest. In Hush, Nan sells whatever the sea lost. In Muffle, Tansy sells what heals from beside the stove, and in Tenpenny the gold-painted shop on the square has everything else. In Stay, Auntie Burr sells what heals over the tea table, and in Underleaf Mab Toadflax has everything else, second-hand. In Plumb, Mrs. Plimsoll sells what heals over the buckets, and in Sunk Cost everything else is under HELP YOURSELF. In the Mint, the counter in Certainly has everything, and Mrs. Oyler of the Halfway House sells what heals. On Mount Applause, Mr. Gilt in First Place has everything, and Mrs. Ladle in Also Ran sells what heals. (Bett's stock is in js/story/index.js.) */
export const STALLS = {
  crispin: ['brasschime', 'noonchime', 'strongsalve', 'cisternmud', 'wetscarf', 'wakebell', 'honeycomb', 'kitestring', 'leadsinker', 'pocketglass', 'burninglens'],
  noor: ['strongsalve', 'cisternmud', 'wetscarf', 'wakebell'],
  dorrit: ['cisternmud', 'sleeplesstea', 'wetscarf', 'wakebell', 'honeycomb'],
  eelrow: ['noonchime', 'vesperchime', 'strongsalve', 'cisternmud', 'sleeplesstea', 'wetscarf', 'wakebell', 'honeycomb', 'waxseal', 'spareglasses', 'aspectpin', 'hagstone', 'lastwick'],
  tansy: ['sleeplesstea', 'pocketpotato', 'nansknot', 'wetscarf', 'wakebell', 'honeycomb'],
  tenpenny: ['vesperchime', 'sleeplesstea', 'pocketpotato', 'toffee', 'nansknot', 'wetscarf', 'wakebell', 'honeycomb', 'oddskate', 'teacosy', 'holedpenny', 'candleend', 'hummingshell', 'waxseal', 'burninglens', 'pocketglass'],
  nan: ['cisternmud', 'sleeplesstea', 'nansknot', 'wetscarf', 'wakebell', 'honeycomb', 'vesperchime', 'candleend', 'hummingshell', 'waxseal', 'eeltooth'],
  burr: ['pocketpotato', 'honeycake', 'nansknot', 'wetscarf', 'wakebell', 'honeycomb'],
  mab: ['vesperchime', 'pocketpotato', 'amberdrop', 'nansknot', 'wetscarf', 'wakebell', 'honeycomb', 'vinehook', 'mossyhat', 'pressedleaf', 'oddskate', 'teacosy', 'holedpenny', 'candleend', 'hummingshell', 'waxseal', 'lastwick', 'hagstone'],
  plimsoll: ['strongtea', 'hotwaterbottle', 'nansknot', 'wetscarf', 'wakebell'],
  helpyourself: ['vesperchime', 'honeycake', 'hotwaterbottle', 'strongtea', 'nansknot', 'wetscarf', 'wakebell', 'unusedwhistle', 'sparemitten', 'barnacle', 'vinehook', 'mossyhat', 'pressedleaf', 'oddskate', 'teacosy', 'holedpenny', 'candleend', 'hummingshell', 'waxseal', 'lastwick', 'hagstone', 'burninglens'],
  certainly: ['doorbell', 'vesperchime', 'honeycake', 'hotwaterbottle', 'strongtea', 'nansknot', 'wetscarf', 'wakebell', 'overtimeslip', 'magnetsole', 'goodbrolly', 'unusedwhistle', 'sparemitten', 'barnacle', 'vinehook', 'mossyhat', 'pressedleaf', 'oddskate', 'teacosy', 'holedpenny', 'candleend', 'hummingshell', 'waxseal', 'lastwick', 'hagstone', 'burninglens'],
  ladle: ['strongtea', 'hotwaterbottle', 'honeycake', 'nansknot', 'wetscarf', 'wakebell', 'doorbell'],
  gilt: ['doorbell', 'vesperchime', 'honeycake', 'hotwaterbottle', 'strongtea', 'nansknot', 'wetscarf', 'wakebell', 'overtimeslip', 'magnetsole', 'goodbrolly', 'unusedwhistle', 'sparemitten', 'barnacle', 'vinehook', 'mossyhat', 'pressedleaf', 'oddskate', 'teacosy', 'holedpenny', 'candleend', 'hummingshell', 'waxseal', 'lastwick', 'hagstone', 'burninglens'],
  oyler: ['strongtea', 'hotwaterbottle', 'honeycake', 'nansknot', 'wetscarf', 'wakebell', 'doorbell'],
};

/** What is found, won and given in the later chapters, so that the story and the walks in tests/ hand out the same things. chests: one row a chest, in the order of the land's own list.
 *  shards: [how many, item, how many of it]. stones: for all five. The rest: errands, by the name of the errand. */
export const FINDS = {
  three: {
    chests: [{ items: { cisternmud: 2 } }, { items: { wetscarf: 2, honeycomb: 1 } }, { salt: 420 }, { items: { vesperchime: 3 } }, { items: { sleeplesstea: 1, wakebell: 1 } }, { salt: 360, items: { noonchime: 2 } }, { items: { gullfeather: 1, cisternmud: 1 } }, { items: { sleeplesstea: 2, honeycomb: 1 } }],
    shards: [[4, 'noonchime', 4], [8, 'vesperchime', 4], [12, 'waxseal', 1]], stones: ['vesperchime', 3], race: ['spareglasses', 1], goodnight: ['pocketglass', 1], juno: ['cisternmud', 2],
  },
  four: {
    chests: [{ items: { sleeplesstea: 2 } }, { items: { nansknot: 1, honeycomb: 1 } }, { salt: 480 }, { items: { vesperchime: 4 } }, { items: { sleeplesstea: 2, wetscarf: 2 } }, { salt: 520, items: { wakebell: 1 } }, { items: { aspectpin: 1, sleeplesstea: 1 } }, { items: { nansknot: 2 } }],
    shards: [[4, 'vesperchime', 5], [8, 'nansknot', 2], [12, 'candleend', 1]], stones: ['hummingshell', 1], race: ['sleeplesstea', 3], tam: ['lastwick', 1], nan: ['nansknot', 1], juno: ['sleeplesstea', 2],
  },
  // sleigh: what Miss Pound hands you at `rnight`. breakfast: for getting it back; selling it pays SOLD_BREAKFAST salt
  five: {
    chests: [{ items: { pocketpotato: 1, sleeplesstea: 1 } }, { items: { nansknot: 1, wetscarf: 2 } }, { salt: 560 }, { items: { vesperchime: 4 } }, { items: { toffee: 3 } }, { salt: 600, items: { honeycomb: 1 } }, { items: { burninglens: 1, pocketpotato: 1 } }, { items: { nansknot: 2, pocketpotato: 1 } }],
    shards: [[4, 'vesperchime', 5], [8, 'pocketpotato', 3], [12, 'teacosy', 1]], stones: ['oddskate', 1], sleigh: ['toffee', 1], juno: ['pocketpotato', 2],
    post: ['pocketpotato', 2], snowman: ['vesperchime', 3], figure: ['gullfeather', 1], run: ['pocketpotato', 3], band: ['hummingshell', 1], firs: ['candleend', 1], moon: ['vesperchime', 5], jars: ['holedpenny', 1], tunn: ['aspectpin', 1], breakfast: ['pocketpotato', 1],
  },
  // burr: what she puts in your hand when you arrive, whether you want it or not. The ten from `guests` on are the side quests
  six: {
    chests: [{ items: { pocketpotato: 2 } }, { items: { nansknot: 1, amberdrop: 1 } }, { salt: 620 }, { items: { vesperchime: 5 } }, { items: { amberdrop: 2 } }, { salt: 680, items: { honeycomb: 1 } }, { items: { eeltooth: 1, honeycake: 1 } }, { items: { nansknot: 2, honeycake: 1 } }],
    shards: [[4, 'vesperchime', 5], [8, 'honeycake', 2], [12, 'mossyhat', 1]], stones: ['pressedleaf', 1], burr: ['honeycake', 1], juno: ['amberdrop', 2],
    guests: ['honeycake', 2], lost: ['amberdrop', 3], bridge: ['vinehook', 1], swing: ['gullfeather', 1], caps: ['vesperchime', 5], marks: ['honeycake', 2], song: ['hummingshell', 1], seed: ['nansknot', 2], nettie: ['aspectpin', 1], leaves: ['lastwick', 1],
  },
  // plimsoll: what she gives you with the first cup. The ten from `leaks` on are the side quests
  seven: {
    chests: [{ items: { honeycake: 1, strongtea: 1 } }, { items: { nansknot: 1, wetscarf: 2 } }, { salt: 700 }, { items: { vesperchime: 5 } }, { items: { hotwaterbottle: 1 } }, { salt: 760, items: { strongtea: 1 } }, { items: { gullfeather: 1, honeycake: 1 } }, { items: { nansknot: 2, hotwaterbottle: 1 } }],
    shards: [[4, 'vesperchime', 5], [8, 'hotwaterbottle', 2], [12, 'barnacle', 1]], stones: ['sparemitten', 1], plimsoll: ['strongtea', 1], juno: ['hotwaterbottle', 1],
    leaks: ['hotwaterbottle', 2], boot: ['unusedwhistle', 1], sparks: ['candleend', 1], pots: ['vesperchime', 6], dline: ['kitestring', 1], tables: ['vinehook', 1], code: ['aspectpin', 1], rota: ['strongtea', 3], letters: ['honeycake', 3], florin: ['lastwick', 1],
  },
  // basket: what everybody is given on arriving in Certainly, with the soap and the map. oyler: from her, with the first cup. The ten from `hats` on are the side quests
  eight: {
    chests: [{ items: { honeycake: 1, strongtea: 1 } }, { items: { nansknot: 1, wetscarf: 2 } }, { salt: 780 }, { items: { doorbell: 4 } }, { items: { hotwaterbottle: 1, strongtea: 1 } }, { salt: 900, items: { doorbell: 1 } }, { items: { goodbrolly: 1, hotwaterbottle: 1 } }, { items: { nansknot: 2, hotwaterbottle: 2 } }],
    shards: [[4, 'doorbell', 4], [8, 'hotwaterbottle', 3], [12, 'overtimeslip', 1]], stones: ['magnetsole', 1], basket: ['honeycake', 1], oyler: ['strongtea', 1], juno: ['hotwaterbottle', 1],
    hats: ['strongtea', 3], pianos: ['hummingshell', 1], queue: ['honeycake', 3], uncle: ['pressedleaf', 1], lamps: ['doorbell', 5], mroofs: ['gullfeather', 1], mdrain: ['kitestring', 1], thimbles: ['aspectpin', 1], letters: ['hotwaterbottle', 2], sterling: ['lastwick', 1],
  },
  // the nine from `klap` on are the side quests; the tenth ends with somebody sitting down next to you
  nine: {
    chests: [{ items: { honeycake: 1, strongtea: 1 } }, { items: { nansknot: 1, wetscarf: 2 } }, { salt: 860 }, { items: { doorbell: 5 } }, { items: { hotwaterbottle: 2 } }, { salt: 1000, items: { doorbell: 1 } }, { items: { strongtea: 2, hotwaterbottle: 1 } }, { items: { nansknot: 2, honeycake: 2 } }],
    shards: [[4, 'doorbell', 5], [8, 'hotwaterbottle', 4], [12, 'unusedwhistle', 1]], stones: ['sparemitten', 1],
    klap: ['gullfeather', 1], bath: ['spareglasses', 1], soup: ['honeycake', 3], chess: ['aspectpin', 1], cups: ['holedpenny', 1], photo: ['burninglens', 1], ribby: ['pressedleaf', 1], wd: ['lastwick', 1],
  },
};
/** What Honest Penny & Co. pay for what you had for breakfast. */
export const SOLD_BREAKFAST = 500;
