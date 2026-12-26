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
};

export const CHARM_IDS = Object.keys(ITEMS).filter((k) => ITEMS[k].kind === 'charm');
export const CHIME_IDS = ['chime', 'brasschime', 'deepchime', 'noonchime'];

/** What Mother Oda hands over with the first omen. Battle balance assumes this. */
export const STARTER_BAG = { chime: 8, salve: 3 };

/** What the two stalls in Drydock can sell. Ambrose has a bit of everything; Noor sells what heals. (Bett's stock is in js/story/index.js.) */
export const STALLS = {
  crispin: ['brasschime', 'noonchime', 'strongsalve', 'cisternmud', 'wetscarf', 'wakebell', 'honeycomb', 'kitestring', 'leadsinker', 'pocketglass', 'burninglens'],
  noor: ['strongsalve', 'cisternmud', 'wetscarf', 'wakebell'],
};
