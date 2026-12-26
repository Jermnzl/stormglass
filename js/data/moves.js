// Every move. Numbers are our own, tuned with tests/sim.mjs and tests/usage.mjs.
// cls: p physical (might vs guard), e energy (focus vs ward), s status.  acc: percent, or null for "never misses".
// target: 'foe' or 'self'.  contact: the user touches what it hits (matters to some traits).
// effects: { status:{id,chance}, foe:{stat:n}, foeChance, self:{stat:n}, hits:[min,max], drain, recoil, heal, crit (extra stages),
//            weather, hazard, lock, steal, shield, veil, sweep, cureSelf }
// chapter two adds: peal: n        n blows, all small but the last; `power` is the whole peal
//                   pierce         the foe's raised guard and ward do not count
//                   borrow         strikes with the foe's own might or focus, whichever is higher
//                   rush: k        up to k harder, the more pace the user has over the foe
//                   wave: n        lands at the end of the nth turn after this one, on whoever is standing there
//                   snare: n       the foe cannot be switched out for n turns, or until the one that tied it leaves
//                   ache: k        the user loses this share of its own vigor afterwards

const m = (name, aspect, cls, power, acc, uses, desc, more = {}) => ({
  name, aspect, cls, power, acc, uses, priority: 0, target: cls === 's' ? 'self' : 'foe', contact: false, effects: {}, desc, ...more,
});

export const MOVES = {
  // storm
  sparkstep: m('Sparkstep', 'storm', 'p', 40, 100, 24, 'Gone from here, arrived there, and something in between got hit. Usually strikes first.', { priority: 1, contact: true }),
  thunderhide: m('Thunderhide', 'storm', 'p', 76, 92, 12, 'A charged shoulder with a whole sky behind it. May jolt.', { contact: true, effects: { status: { id: 'jolt', chance: 0.2 } } }),
  forkcall: m('Forkcall', 'storm', 'e', 64, 96, 15, 'Calls one bolt by name. May jolt.', { effects: { status: { id: 'jolt', chance: 0.15 } } }),
  skybreaker: m('Anvilcloud', 'storm', 'e', 112, 78, 5, 'The sky takes a breath, then comes down. Lands last, never misses in a squall, may jolt.', { priority: -2, effects: { status: { id: 'jolt', chance: 0.3 } } }),
  drumroll: m('Drumroll', 'storm', 's', 0, null, 12, 'A rising beat that quickens the blood. Sharply raises might and focus, and raises pace.', { effects: { self: { might: 2, focus: 2, pace: 1 } } }),
  staticveil: m('Static Veil', 'storm', 's', 0, null, 10, 'A crackling dome. Sharply raises focus, and raises ward. For three turns anything that touches the user may be jolted.', { effects: { self: { focus: 2, ward: 1 }, veil: 3 } }),
  // tide
  brinelash: m('Brinelash', 'tide', 'e', 50, 100, 22, 'A whip of cold salt water.', {}),
  undertow: m('Undertow', 'tide', 'p', 62, 95, 15, 'The water takes the foe by the ankles. Often slows it.', { effects: { foe: { pace: -1 }, foeChance: 0.5 } }),
  bellcrash: m('Bellcrash', 'tide', 'p', 92, 86, 8, 'A drowned bell the size of a boat comes down ringing. May daze.', { effects: { status: { id: 'daze', chance: 0.25 } } }),
  kingtide: m('King Tide', 'tide', 's', 0, null, 6, 'Calls the highest water of the year over the field, and lifts the user\'s might and focus.', { effects: { weather: 'kingtide', self: { might: 1, focus: 1 } } }),
  // ember
  cindercough: m('Cindercough', 'ember', 'e', 46, 100, 22, 'A rude faceful of soot and sparks. May scorch.', { effects: { status: { id: 'scorch', chance: 0.18 } } }),
  grateslam: m('Grateslam', 'ember', 'p', 70, 95, 14, 'A red-hot grate, applied firmly. May scorch.', { contact: true, effects: { status: { id: 'scorch', chance: 0.25 } } }),
  kilnburst: m('Kilnburst', 'ember', 'e', 94, 86, 8, 'Opens the kiln door all at once. May scorch.', { effects: { status: { id: 'scorch', chance: 0.2 } } }),
  stoke: m('Stoke', 'ember', 's', 0, null, 12, 'Feeds the inner fire. Sharply raises might and focus, raises ward, and burns off drowse or glaze.', { effects: { self: { might: 2, focus: 2, ward: 1 }, cureSelf: ['drowse', 'vitrify'] } }),
  // bloom
  thornrush: m('Thornrush', 'bloom', 'p', 62, 98, 15, 'A path of thorns runs up to the foe and does not stop. Often hits a weak spot.', { effects: { crit: 1 } }),
  pollenhex: m('Pollenhex', 'bloom', 's', 0, 72, 8, 'Gold dust and an old lullaby. Puts the foe into a drowse.', { target: 'foe', effects: { status: { id: 'drowse', chance: 1 } } }),
  goldengorse: m('Goldengorse', 'bloom', 'e', 58, 100, 10, 'A storm of yellow petals that brings some of the foe\'s strength home with it.', { effects: { drain: 0.45 } }),
  // stone
  cairntoss: m('Cairntoss', 'stone', 'p', 20, 94, 15, 'Throws itself at the foe one stone at a time. Two to four hits.', { effects: { hits: [2, 4] } }),
  standingstone: m('Standing Stone', 'stone', 's', 0, null, 12, 'Raises a stone nobody has moved in a thousand years. Sharply raises guard and might.', { effects: { self: { guard: 2, might: 2 } } }),
  rockslip: m('Rockslip', 'stone', 'p', 74, 92, 12, 'The cliff lets go. May slow the foe.', { effects: { foe: { pace: -1 }, foeChance: 0.3 } }),
  // gale
  sailcut: m('Sailcut', 'gale', 'p', 58, 97, 20, 'Wind folded thin enough to cut. Often hits a weak spot.', { effects: { crit: 1 } }),
  gustwheel: m('Gustwheel', 'gale', 'e', 66, 95, 14, 'A wheel of wind that also sweeps shards from the user\'s side.', { effects: { sweep: true } }),
  featherfall: m('Quickfeather', 'gale', 's', 0, null, 12, 'Lighter than it has any right to be. Sharply raises pace, and blows land softer: guard and ward rise.', { effects: { self: { pace: 2, guard: 1, ward: 1 } } }),
  // glass
  shardspit: m('Shardspit', 'glass', 'e', 19, 96, 15, 'Two to five splinters, spat with real feeling.', { effects: { hits: [2, 5] } }),
  shardfield: m('Shardfield', 'glass', 's', 0, null, 6, 'Grows glass underfoot. Whatever is sent out onto it gets cut.', { target: 'foe', effects: { hazard: 'shardfield' } }),
  prismlance: m('Prismlance', 'glass', 'e', 88, 92, 8, 'White light in, every colour of harm out. May lower ward.', { effects: { foe: { ward: -1 }, foeChance: 0.2 } }),
  mirrorskin: m('Mirrorskin', 'glass', 's', 0, null, 8, 'Acts first. Turns aside most of this turn\'s harm and throws nearly half of it back. Cannot be held two turns running.', { priority: 4, effects: { shield: { keep: 0.3, back: 0.45 } } }),
  // iron
  anchordrop: m('Anchordrop', 'iron', 'p', 98, 82, 5, 'Something very large, on a chain, from very high up. May slow the foe.', { effects: { foe: { pace: -1 }, foeChance: 0.3 } }),
  rivet: m('Rivet', 'iron', 'p', 22, 96, 18, 'Two or three hot rivets, fired in a neat row.', { effects: { hits: [2, 3] } }),
  plating: m('Plating', 'iron', 's', 0, null, 10, 'Locks plate over plate. Sharply raises guard and ward.', { effects: { self: { guard: 2, ward: 2 } } }),
  // gloom
  sulk: m('Sulk', 'gloom', 's', 0, 100, 14, 'A small wet cloud of misery. Lowers the foe\'s might and focus.', { target: 'foe', effects: { foe: { might: -1, focus: -1 } } }),
  toothygrin: m('Toothygrin', 'gloom', 'p', 68, 95, 14, 'It smiles, and the smile arrives first. May lower guard.', { contact: true, effects: { foe: { guard: -1 }, foeChance: 0.25 } }),
  drownedwhisper: m('Drowned Whisper', 'gloom', 'e', 72, 95, 10, 'Black hands rise from water that was not there. May leave salt-rot.', { effects: { status: { id: 'saltrot', chance: 0.25 } } }),
  borrowedskin: m('Borrowed Skin', 'gloom', 's', 0, null, 5, 'Folds up inside a skin that is not its own, and mends there.', { effects: { heal: 0.42 } }),
  // dawn
  lampflare: m('Lampflare', 'dawn', 'e', 60, 100, 15, 'A lighthouse sweep, once, right in the eyes. May daze.', { effects: { status: { id: 'daze', chance: 0.12 } } }),
  mendlight: m('Mendlight', 'dawn', 's', 0, null, 5, 'Soft motes that remember what whole felt like. Heals, and more so in glare.', { effects: { heal: 0.42 } }),
  // echo
  toll: m('Toll', 'echo', 'e', 62, null, 15, 'One note, in every direction. It never misses.', {}),
  aftersound: m('Aftersound', 'echo', 'e', 40, 100, 22, 'The blow lands before the noise that made it. Usually strikes first.', { priority: 1 }),
  hollowname: m('Hollow Name', 'echo', 's', 0, null, 8, 'Strikes one word out of the foe\'s legend. It cannot repeat its last move for three turns, and its guard and ward drop.', { target: 'foe', effects: { lock: 3, foe: { guard: -1, ward: -1 } } }),
  // fang
  ram: m('Ram', 'fang', 'p', 44, 100, 28, 'Head down. No further plan.', { contact: true }),
  nip: m('Nip', 'fang', 'p', 38, 100, 30, 'Quick, mean, and mostly ankle. May lower guard.', { contact: true, effects: { foe: { guard: -1 }, foeChance: 0.15 } }),
  scavenge: m('Scavenge', 'fang', 'p', 48, 100, 14, 'A swipe that comes away with something. May lift a charm, or turn up a little salt.', { contact: true, effects: { steal: 0.4 } }),
  // chapter two
  stormfront: m('Thunderwalk', 'storm', 'e', 72, 95, 8, 'A wall of black cloud walks over the foe on legs of lightning. It leaves a squall behind it.', { effects: { weather: 'squall' } }),
  ninebells: m('Nine Bells', 'echo', 'e', 90, 92, 6, 'Nine bells swing at the foe, one after another. Eight are small. The ninth is not.', { effects: { peal: 9 } }),
  anvilfall: m('Anvilfall', 'iron', 'p', 104, 88, 6, 'A white-hot anvil comes down, and then the hammer does. May scorch.', { effects: { status: { id: 'scorch', chance: 0.3 } } }),
  slagbreath: m('Slagbreath', 'ember', 'e', 78, 95, 10, 'A stream of melted glass that sets hard where it lands. Now and then it seals the foe in glass.', { effects: { status: { id: 'vitrify', chance: 0.12 } } }),
  sunlance: m('Sunthread', 'dawn', 'e', 84, 92, 8, 'A beam as thin as a hair draws a burning line up to the foe and over it. May scorch.', { effects: { status: { id: 'scorch', chance: 0.2 } } }),
  longshadow: m('Long Shadow', 'gloom', 'p', 72, 100, 12, 'The user\'s shadow gets up behind the foe and hits it from there. Raised guard and mirrors do not help.', { effects: { pierce: true } }),
  wrongface: m('Wrong Face', 'glass', 'e', 74, 100, 10, 'The foe\'s own reflection steps out and hits it. The stronger the foe is, the harder this lands.', { effects: { borrow: true } }),
  turnglass: m('Turn the Glass', 'stone', 's', 0, null, 5, 'Turns the hourglass over. Mends half of the user\'s vigour, and slows it down.', { effects: { heal: 0.5, self: { pace: -1 } } }),
  slowquake: m('Slowquake', 'stone', 'p', 106, null, 6, 'One foot comes down. The wave arrives at the end of the next turn, and it hits whoever is standing there.', { effects: { wave: 1 } }),
  loopdive: m('Loop-the-Loop', 'gale', 'p', 66, 95, 14, 'Three loops and a dive. The more pace the user has over the foe, the harder it lands.', { contact: true, effects: { rush: 0.6 } }),
  stringtrap: m('Stringtrap', 'gale', 's', 0, 92, 10, 'Winds kite string round the foe. Its pace drops sharply and its guard drops too, and it cannot be switched out for three turns.', { target: 'foe', effects: { foe: { pace: -2, guard: -1 }, snare: 3 } }),
  forkkick: m('Forkkick', 'echo', 'p', 36, 96, 14, 'Two kicks on the same note, and the air shivers. May daze.', { contact: true, effects: { hits: [2, 2], status: { id: 'daze', chance: 0.15 } } }),
  strayfire: m('Strayfire', 'ember', 'e', 60, null, 14, 'Three lantern lights lead the foe round in circles. Never misses, and may daze.', { effects: { status: { id: 'daze', chance: 0.3 } } }),
  noonswallow: m('Swallow the Noon', 'ember', 'e', 150, null, 5, 'Breathes all the light in. A turn later it comes out again, white, and it hurts them both.', { priority: -3, effects: { charge: 1, ache: 0.05 } }),
  // special
  halcyonfall: m('Halcyonfall', 'glass', 'e', 150, null, 5, 'The rain stops in the air. A turn later, it all comes down as glass.', { priority: -3, effects: { charge: 1 } }),
  legendstrike: m('Legend Strike', 'storm', 'p', 100, null, 1, 'The omen does, for one moment, exactly what the legend said it did.', { effects: {} }),
};

/** Numbers for the once-a-battle telling. Legend Strike takes the teller's own first aspect. */
export const TELLING = {
  turns: 3,
  bright: { name: 'Bright telling', offence: 1.3, main: 1.2, strike: 126 },
  dark: { name: 'Dark telling', defence: 1.15, drain: 0.12, strike: 66 },
};

/** Which status a dark Legend Strike leaves behind, by aspect. */
export const DARK_MARK = {
  storm: 'jolt', tide: 'saltrot', ember: 'scorch', bloom: 'drowse', stone: 'daze', gale: 'jolt',
  glass: 'vitrify', iron: 'daze', gloom: 'saltrot', dawn: 'daze', echo: 'daze', fang: 'saltrot',
};

/** Average number of hits for a move. (A peal counts as one: its power is already the whole of it.) */
export const avgHits = (mv) => (mv.effects.hits ? (mv.effects.hits[0] + mv.effects.hits[1]) / 2 : 1);
