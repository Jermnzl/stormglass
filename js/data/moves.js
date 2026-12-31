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
// chapter three adds: snuff        puts out the foe's telling
//                   blot: n        the foe aims worse for n turns (blotChance: how often)
//                   pent: {step,max}   that much harder for every turn the user has been out
//                   selfChance     how often an attack also does what `self` says
//                   yawn: n        the foe falls asleep at the end of the nth turn after this one, unless it has left
//                   both           with snare: nobody can be switched out, on either side
//                   wall           the next blow on the user does only a fifth
//                   sew: n         no support moves for the foe for n turns
// chapter four adds: plainly      whatever the foe has raised goes back to normal
//                   stand          strikes with the user's guard instead of its might
//                   clears         ends any weather that somebody called up
//                   bench: k       everybody waiting on the user's side mends this share
//                   rewind         back to the vigor of two turns ago, once a battle
//                   hazard on an attack: it is left behind if there is anybody still to come out onto it
// chapter five adds: again: {step,max}   that much harder every time it is used once more in a row
//                   dark: k        up to k harder at night, or in weather that hides the sun
//                   slip: n        for n turns the foe's moves miss the user more often
//                   party: k       an attack that also mends everybody on the user's side by this share
// chapter six adds:  snare on an attack: whoever is hit has a burr on it, and cannot be switched out for n turns
//                   sight: n       for n turns the user misses less than half as often
//                   dust           with blot: it is moth dust that is in the foe's eyes
//                   wave: 2        Special Delivery: posted now, there at the end of the second turn after this one
//                   amber: n       for n turns nothing that was raised or lowered counts, on either side, and no status hurts
//                   settles        whatever anybody has raised or lowered goes back to normal, and the ground is swept on both sides
// chapter seven adds: cling       nothing can make the user fall for the rest of this turn (not two turns running)
//                   shut           what the foe did last this turn it cannot do in the next one
//                   mourn: k       k harder for every one of the user's side that has fallen
//                   warm: n        for n turns whoever stands on the user's side mends a tenth at the end of the turn
//                   parts          strikes with whichever of the user's own aspects hurts the foe more
//                   lead           the user goes first next turn, among moves of the same haste
//                   bubble         the next blow only bursts the bubble (not two turns running)
//                   weight: k      up to k harder, the more pace the foe has over the user
//                   lend           the user goes back at the end of the turn, and whoever comes out next gets all it had raised
//                   show           says which moves the foe knows
//                   pat: k         an attack that also mends the user by this share
// chapter eight adds: lead: n on a support move: for n turns the user goes first, among moves of the same haste
//                   spare          only once each time the user comes out
//                   metal: k       that much harder against iron
//                   owed: {step,max}   that much harder for every blow the user has taken in this battle
//                   loan           whatever the foe has raised, the user has now
//                   sign           next turn the foe can only use what it used last (not two turns running)
//                   post           the next energy blow at the user goes back to its sender (not two turns running)
//                   likes          lands now, or at the end of the next turn, or both: nobody knows
//                   push           whatever the foe has raised most goes back to normal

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
  // chapter three
  snuffout: m('Snuff Out', 'iron', 'p', 76, 95, 12, 'A brass snuffer as big as a house comes down over the foe. If the foe is in the middle of a telling, that goes out too.', { effects: { snuff: true } }),
  inkblot: m('Inkblot', 'gloom', 'e', 64, 100, 12, 'A wave of ink. It gets in the foe\'s eyes, and for three turns the foe misses more often.', { effects: { blot: 3 } }),
  strikethrough: m('Strike Through', 'gloom', 'p', 41, 95, 10, 'Two thick black lines cross the foe out. Raised guard, mirrors and walls do not help.', { effects: { hits: [2, 2], pierce: true } }),
  curfew: m('Curfew', 'echo', 's', 0, null, 6, 'One slow bell. At the end of the next turn the foe falls asleep, unless it has left the field by then.', { target: 'foe', effects: { yawn: 1 } }),
  floodgate: m('Floodgate', 'tide', 'e', 70, 95, 8, 'An iron gate goes up and the water comes out. The longer the user has been out there, the more water is waiting.', { effects: { pent: { step: 0.16, max: 3 } } }),
  bogdown: m('Bog Down', 'stone', 's', 0, null, 8, 'The ground goes soft. The foe\'s pace drops sharply, its might and guard drop, and for three turns nobody can be switched out, on either side.', { target: 'foe', effects: { foe: { pace: -2, might: -1, guard: -1 }, snare: 3, both: true } }),
  wickerwall: m('Wicker Wall', 'bloom', 's', 0, null, 6, 'A wall weaves itself in front of the user and takes most of the next blow. It also mends a fifth of the user\'s vigour.', { effects: { heal: 0.2, wall: true } }),
  hedgerow: m('Hedgerow', 'bloom', 'p', 82, 95, 10, 'A whole hedge comes racing over the ground. Some of it may stay and raise the user\'s guard.', { effects: { self: { guard: 1 }, selfChance: 0.3 } }),
  stonecircle: m('Stone Circle', 'stone', 'e', 84, 94, 10, 'Seven stones rise round the foe and hum one note. May daze.', { effects: { status: { id: 'daze', chance: 0.15 } } }),
  bluejet: m('Blue Jet', 'ember', 'e', 80, 96, 10, 'A ring of blue gas flames closes and shoots up. Often hits a weak spot.', { effects: { crit: 1 } }),
  knockknock: m('Knock Knock', 'iron', 'p', 45, 95, 10, 'A front door opens under the foe. Then it opens again. Always two hits.', { effects: { hits: [2, 2] } }),
  broadside: m('Broadside', 'tide', 'p', 32, 92, 8, 'The side of a ghost ship slides past and fires three guns, one after the other.', { effects: { hits: [3, 3] } }),
  sewnshut: m('Sewn Shut', 'gloom', 's', 0, 95, 8, 'Black thread, neatly done. The foe can use no support moves for three turns, and its focus and ward drop.', { target: 'foe', effects: { sew: 3, foe: { focus: -1, ward: -1 } } }),
  threeflames: m('Three Flames', 'dawn', 'e', 50, null, 5, 'Gold, white and violet. The user gathers all three flames, and a turn later they come down one after the other. The wax slows the foe.', { priority: -3, effects: { charge: 1, hits: [3, 3], foe: { pace: -1 } } }),
  // chapter four
  namecall: m('Call by Name', 'echo', 'e', 72, null, 10, 'Says the foe\'s name out loud, all of it. Never misses, and anything the foe has raised goes back to normal.', { effects: { plainly: true } }),
  moongong: m('Moon Gong', 'echo', 'e', 104, 88, 5, 'One stroke on a gong as wide as the moon. May daze.', { effects: { status: { id: 'daze', chance: 0.25 } } }),
  crucible: m('Pour', 'ember', 'e', 74, 97, 8, 'Tips out a whole pot of glowing glass. What is left over sets hard and sharp, and cuts whatever comes out next.', { effects: { hazard: 'shardfield' } }),
  seventhlantern: m('The Seventh Lantern', 'gloom', 's', 0, null, 6, 'Holds up the lantern that shows the way home. Sharply raises focus, raises pace, and everybody who is waiting on the user\'s side mends a sixth.', { effects: { self: { focus: 2, pace: 1 }, bench: 1 / 6 } }),
  bonewing: m('Bonewing', 'storm', 'p', 92, 93, 8, 'Two stone wings come down with the lightning still in them. May jolt.', { contact: true, effects: { status: { id: 'jolt', chance: 0.2 } } }),
  hailandfarewell: m('Hail and Farewell', 'glass', 'p', 23, 95, 10, 'Hailstones as big as fists, and all of them friendly. Three to five hits.', { effects: { hits: [3, 5] } }),
  pagestorm: m('Page Storm', 'gale', 'e', 86, 95, 8, 'Every page of a very thick book, all at once. Some of it may stick to the foe\'s eyes, and then it misses more often.', { effects: { blot: 2, blotChance: 0.3 } }),
  palimpsest: m('Rub Out', 'echo', 's', 0, null, 3, 'Rubs out the last two turns. The user has the vigour back that it had then. It only works once a battle.', { effects: { rewind: true } }),
  cloudbreach: m('Cloudbreach', 'tide', 'p', 98, 92, 6, 'Something the size of a ship jumps out of the clouds and lands on the foe. The splash ends any weather that somebody called up.', { effects: { clears: true } }),
  forkroot: m('Forkroot', 'bloom', 'p', 74, 97, 10, 'Roots like lightning run under the ground and come up under the foe. They bring some of its strength home.', { effects: { drain: 0.33 } }),
  plinthfall: m('Plinthfall', 'stone', 'p', 80, 93, 8, 'The user drops what it was standing on. The better its guard, the harder this lands.', { effects: { stand: true } }),
  aurorafold: m('Aurora', 'dawn', 'e', 84, 96, 8, 'The northern lights fold up round the foe and shut. Some may stay and raise the user\'s ward.', { effects: { self: { ward: 1 }, selfChance: 0.3 } }),
  allthedrowned: m('All the Drowned', 'tide', 'e', 150, null, 5, 'She calls everybody the sea ever kept. A turn later they come, all together, like a wave.', { priority: -3, effects: { charge: 1 } }),
  // the three that came home
  twelfthwave: m('The Twelfth Wave', 'tide', 'e', 96, 95, 6, 'Eleven waves go past, very loud. Then a small one comes, and that is the one that hits. Afterwards it is quiet: any weather that somebody called up is over.', { effects: { clears: true } }),
  washday: m('Washing Day', 'tide', 'e', 92, 95, 6, 'The whole sea comes in like a sheet, goes over the foe, and is pulled out again. Whatever the foe has raised comes out in the wash.', { effects: { plainly: true } }),
  coatover: m('Coat Over', 'gloom', 'e', 88, 96, 8, 'The night comes down over the foe, and somebody tucks it in at the sides. The foe may fall into a drowse.', { effects: { status: { id: 'drowse', chance: 0.25 } } }),
  // chapter five
  elevenyards: m('Eleven Yards', 'fang', 'p', 78, 96, 10, 'Eleven yards of scarf go round the foe three times, and then somebody pulls. The foe\'s pace drops.', { effects: { foe: { pace: -1 } } }),
  hottoast: m('Hot Toast', 'ember', 'e', 30, 95, 8, 'Slices of toast as big as doors come down flat: one, two, three. May scorch.', { effects: { hits: [3, 3], status: { id: 'scorch', chance: 0.15 } } }),
  wholehillside: m('Whole Hillside', 'bloom', 'p', 102, 88, 6, 'The slope behind the user lets go, with the snow and the flowers still on it. May slow the foe.', { effects: { foe: { pace: -1 }, foeChance: 0.3 } }),
  runawaysledge: m('Runaway Sledge', 'iron', 'p', 62, 95, 12, 'It comes past once, with no brakes. Use it again straight away and it comes past harder, three times at most.', { contact: true, effects: { again: { step: 0.3, max: 3 } } }),
  spiralstair: m('Spiral Stair', 'tide', 'p', 80, 96, 10, 'A horn drills up out of the ground under the foe. Raised guard, mirrors and walls do not help.', { effects: { pierce: true } }),
  frostfern: m('Frost Fern', 'glass', 'e', 82, 95, 9, 'Ferns of frost grow over the ground and up the foe, and shut. Now and then they seal it in glass.', { effects: { status: { id: 'vitrify', chance: 0.12 } } }),
  figureofeight: m('Figure of Eight', 'glass', 's', 0, null, 8, 'Skates one figure of eight round the foe, without a wobble. Sharply raises pace, and for three turns the user is harder to hit.', { effects: { self: { pace: 2 }, slip: 3 } }),
  squeezebox: m('Squeezebox', 'echo', 'e', 44, 96, 10, 'In, and out. Two waves of the same chord, and the second has been waiting for the first.', { effects: { hits: [2, 2] } }),
  roundincircles: m('Round in Circles', 'gloom', 's', 0, 90, 8, 'A ring of footprints closes round the foe, and it forgets which way it was going. The foe is dazed.', { target: 'foe', effects: { status: { id: 'daze', chance: 1 } } }),
  smudge: m('Smudge', 'gloom', 'p', 70, 97, 12, 'A thumb as big as a cart wipes across the foe. For two turns the foe misses more often.', { effects: { blot: 2, soot: true } }),
  everycandle: m('Every Candle', 'ember', 'e', 78, 97, 8, 'A hundred small lights come on, one after another, and close in. A third stronger at night, or when the weather hides the sun.', { effects: { dark: 0.33 } }),
  snowedin: m('Snowed In', 'gale', 's', 0, null, 5, 'Snow up to the shoulders, on both sides. For three turns nobody can be switched out, and while it snows gale and glass moves hit harder.', { target: 'foe', effects: { weather: 'snow', snare: 3, both: true } }),
  turnover: m('Turn Over', 'stone', 'p', 150, null, 5, 'The hill turns over in its sleep. A turn later everything jumps.', { priority: -3, effects: { charge: 1 } }),
  kettleson: m('The Kettle\'s On', 'gale', 'e', 86, 97, 6, 'Somewhere a window opens. Warm light, steam, and a smell of toast. It hurts the foe, and everybody on the user\'s side mends a little.', { effects: { party: 1 / 12 } }),
  // chapter six
  hookandhug: m('Hook and Hug', 'fang', 'p', 72, 98, 10, 'A burr flies across and holds on. For three turns the foe cannot be switched out, because somebody is hugging it.', { contact: true, effects: { snare: 3 } }),
  thornwaltz: m('Thorn Waltz', 'bloom', 'p', 64, 97, 12, 'Once round the foe, coat flying. Ask for the same dance again straight away and it hits harder, three times at most.', { contact: true, effects: { again: { step: 0.28, max: 3 } } }),
  lamplighters: m('Lamplighters', 'dawn', 'e', 86, 96, 9, 'Mushrooms come up round the foe and light, one after another. The last one goes off.', { effects: { peal: 5 } }),
  sporelight: m('Spore Light', 'gloom', 's', 0, 92, 8, 'A slow, glittering cloud. The foe is dazed, and the user sees better by it: for four turns it misses less than half as often.', { target: 'foe', effects: { status: { id: 'daze', chance: 1 }, sight: 4 } }),
  treerings: m('Tree Rings', 'bloom', 'e', 30, 97, 9, 'Rings run out through the ground, a year at a time: one, two, three. Always three hits.', { effects: { hits: [3, 3] } }),
  stiltstep: m('Stilt Step', 'stone', 'p', 88, null, 9, 'One leg like a ship\'s mast comes down, very carefully. It never misses, but it goes last.', { priority: -1 }),
  mothdust: m('Moth Dust', 'gale', 'e', 76, 97, 10, 'Gold dust off a wing. For two turns the foe misses more often.', { effects: { blot: 2, dust: true } }),
  brassband: m('Brass Band', 'echo', 'e', 84, 97, 9, 'A whole marching band goes straight through the foe, and does not stop playing. Raised ward, mirrors and walls do not help.', { effects: { pierce: true } }),
  deadletter: m('Special Delivery', 'iron', 'p', 132, null, 5, 'Nothing happens. Two turns later it arrives, and whoever is standing there has to sign for it.', { effects: { wave: 2 } }),
  amberhour: m('Amber Hour', 'stone', 's', 0, null, 5, 'Everything stands still in honey light. For three turns nothing that was raised or lowered counts, on either side, and no status hurts. The user mends a fifth.', { effects: { heal: 0.2, amber: 3 } }),
  longgoodbye: m('Long Goodbye', 'gloom', 'e', 70, 97, 9, 'Well, I must be off. Did I tell you about my knee? The longer the user has been out there, the harder it lands, five turns at most.', { effects: { pent: { step: 0.11, max: 5 } } }),
  bigswing: m('Big Swing', 'gale', 'p', 45, 95, 10, 'Comes past on a vine, and once more on the way back. Always two hits.', { contact: true, effects: { hits: [2, 2] } }),
  neverenough: m('Never Enough', 'bloom', 'p', 150, null, 5, 'It opens its mouth, and goes on opening it. A turn later it takes a bite out of everything.', { priority: -3, effects: { charge: 1 } }),
  firstleaf: m('First Leaf', 'gale', 'e', 96, null, 6, 'One leaf comes down, and nobody makes a sound. When it touches the ground, everything does. Weather, shards, and all that was raised or lowered are over.', { effects: { clears: true, settles: true } }),
  // chapter seven
  holdtight: m('Hold Tight', 'stone', 'p', 64, 98, 6, 'Usually strikes first, and holds on. For the rest of the turn nothing at all can make the user fall. It cannot hold on two turns running.', { priority: 2, contact: true, effects: { cling: true } }),
  shoalin: m('All Together Now', 'fang', 'p', 22, 96, 12, 'A whole shoal goes straight through the foe, every time from another side. Two to five hits.', { effects: { hits: [2, 5] } }),
  clapshut: m('Clap Shut', 'glass', 'p', 72, 97, 9, 'Bang. Whatever the foe did last, it cannot do next turn.', { contact: true, effects: { shut: true } }),
  slowprocession: m('Slow Procession', 'gloom', 'e', 68, 97, 9, 'It always goes last, and nobody is in a hurry. It hits a fifth harder for every one of the user\'s side that has fallen.', { priority: -4, effects: { mourn: 0.2 } }),
  housewarming: m('Housewarming', 'dawn', 's', 0, null, 4, 'The windows light up, one after another. For three turns, whoever stands on the user\'s side mends a tenth at the end of the turn.', { effects: { warm: 3 } }),
  bringdown: m('Bring the House Down', 'glass', 'p', 114, 92, 6, 'The whole chandelier, all at once. Some of it lands on the user too.', { effects: { ache: 0.08 } }),
  fourparts: m('In Four Parts', 'echo', 'e', 18, 97, 9, 'Four rings of sound, each a third higher than the last. It is sung in whichever of the user\'s own aspects hurts the foe more. Always four hits.', { effects: { hits: [4, 4], parts: true } }),
  undercurrent: m('Undercurrent', 'tide', 'e', 62, 97, 10, 'Pulls the foe\'s feet away. Its pace drops, and next turn the user usually goes first.', { effects: { foe: { pace: -1 }, lead: true } }),
  bubblewrap: m('Bubble Wrap', 'tide', 's', 0, null, 6, 'A bubble closes round the user. The next blow only bursts the bubble. It cannot be blown two turns running.', { effects: { bubble: true } }),
  sixfathoms: m('Six Fathoms', 'iron', 'p', 74, 95, 9, 'The weight of the sea comes down on the foe. The slower the user is than the foe, the harder it lands.', { effects: { weight: 0.5 } }),
  lendahand: m('Lend a Hand', 'dawn', 's', 0, null, 6, 'At the end of the turn the user goes back to its vial, and whoever comes out next gets everything it had raised.', { effects: { lend: true } }),
  sounding: m('Sounding', 'echo', 's', 0, null, 8, 'One ping, and it comes back. You hear every move the foe knows, and its guard and ward drop.', { target: 'foe', effects: { foe: { guard: -1, ward: -1 }, show: true } }),
  followthelight: m('Follow the Light', 'gloom', 'e', 150, null, 5, 'Everything goes dark, except for one lamp. A turn later there are teeth.', { priority: -3, effects: { charge: 1 } }),
  manyhands: m('Many Hands', 'tide', 'p', 14, 97, 6, 'Eight mittens, one after another. Seven of them hit, and the eighth pats the user on the head, and mends it a little.', { effects: { hits: [7, 7], pat: 1 / 12 } }),
  // chapter eight
  fullsteam: m('Full Steam', 'gale', 'p', 64, 96, 12, 'Head down, funnels up. Use it again straight away and it comes in harder, three times at most.', { contact: true, effects: { again: { step: 0.3, max: 3 } } }),
  shorthop: m('Whistle Stop', 'gale', 's', 0, null, 8, 'One blast on the whistle, and everybody stands back. The user\'s might and focus rise, and for three turns it usually goes first.', { effects: { self: { might: 1, focus: 1 }, lead: 3 } }),
  loosescrew: m('Loose Screw', 'iron', 'p', 72, 97, 10, 'Something small falls off the foe, and rolls away. The foe\'s guard drops.', { effects: { foe: { guard: -1 } } }),
  spareparts: m('Spare Parts', 'iron', 's', 0, null, 4, 'The user puts itself together again, out of whatever is lying about. Mends half of its vigour. It only works once each time the user comes out.', { effects: { heal: 0.5, spare: true } }),
  attraction: m('Attraction', 'bloom', 'e', 80, 96, 9, 'Everything metal comes flying: first the spoons, and then the foe. Half as hard again against iron.', { effects: { metal: 0.5 } }),
  lockstep: m('Stuck Fast', 'iron', 's', 0, null, 6, 'The ground turns into one big magnet. For three turns nobody can be switched out, on either side. The user stands the firmer for it: its might and guard rise.', { target: 'foe', effects: { snare: 3, both: true, self: { might: 1, guard: 1 } } }),
  payback: m('Pay Back', 'fang', 'p', 60, 97, 10, 'It has kept a list. It hits an eighth harder for every blow that the user has taken in this battle, six at most.', { contact: true, effects: { owed: { step: 0.125, max: 6 } } }),
  onloan: m('On Loan', 'stone', 's', 0, null, 8, 'Takes everything that the foe has raised, and wears it. The user\'s guard and ward rise as well.', { target: 'foe', effects: { loan: true, self: { guard: 1, ward: 1 } } }),
  rubberstamp: m('Rubber Stamp', 'ember', 'p', 76, 96, 10, 'PAID, in hot red wax, right across the foe. May scorch.', { contact: true, effects: { status: { id: 'scorch', chance: 0.3 } } }),
  signhere: m('Sign Here', 'echo', 'e', 64, 97, 9, 'Here, and here, and once more here. Next turn the foe can only use the move that it used last. It cannot be made to sign two turns running.', { effects: { sign: true } }),
  returnpost: m('Return to Sender', 'echo', 's', 0, null, 6, 'The user is not at home. The next energy blow at it goes back to whoever sent it. It cannot be posted two turns running.', { effects: { post: true } }),
  trunkroute: m('Long Distance', 'storm', 'e', 60, null, 10, 'It rings, and the foe picks up. It never misses, and it usually strikes first.', { priority: 1 }),
  allaboard: m('All Aboard', 'iron', 'p', 31, null, 5, 'The whistle blows. A turn later the whole train goes through, carriage by carriage: five of them.', { priority: -3, effects: { charge: 1, hits: [5, 5] } }),
  ninth: m('Because I Like', 'fang', 'p', 84, 98, 8, 'She does it when she likes: now, or next turn, or both. And whatever the foe has raised the most, she pushes off the edge.', { contact: true, effects: { likes: true, push: true } }),
  // chapter nine
  floataway: m('Up and Away', 'gale', 's', 0, null, 8, 'The user breathes in too deeply, and goes up. Its pace rises, and for three turns the foe\'s moves miss it more often.', { effects: { self: { pace: 1 }, slip: 3 } }),
  softlanding: m('Soft Landing', 'stone', 'p', 86, 96, 9, 'Comes down from very high up, and lands like a loaf of bread. It is hard to stay cross after that: the foe\'s might may drop.', { contact: true, effects: { foe: { might: -1 }, foeChance: 0.5 } }),
  itwasout: m('It Was Out!', 'echo', 'e', 62, 97, 11, 'It was out. It was CLEARLY out. Use it again straight away and it gets louder, three times at most.', { effects: { again: { step: 0.3, max: 3 } } }),
  onelongnote: m('One Long Note', 'echo', 'e', 82, null, 8, 'One long, low note, until everybody has calmed down. Whatever the foe has raised goes back to normal.', { effects: { plainly: true } }),
  applause: m('Round of Applause', 'echo', 'p', 24, 96, 12, 'It claps, and the foe is in between. Two to five hits.', { contact: true, effects: { hits: [2, 5] } }),
  ovation: m('Standing Ovation', 'echo', 's', 0, null, 5, 'Everybody gets up, and nobody remembers who began. The user\'s might, guard and ward rise.', { effects: { self: { might: 1, guard: 1, ward: 1 } } }),
  secondwind: m('Second Wind', 'bloom', 's', 0, null, 5, 'Just when you thought that it was tired. The user mends three tenths, any status goes, and its pace rises.', { effects: { heal: 0.3, cureSelf: ['scorch', 'jolt', 'saltrot', 'drowse', 'vitrify', 'daze'], self: { pace: 1 } } }),
  photofinish: m('Photo Finish', 'fang', 'p', 64, null, 10, 'By the length of a nose. It never misses, it usually strikes first, and it often finds the right spot.', { priority: 1, contact: true, effects: { crit: 1 } }),
  confetti: m('Confetti', 'gale', 'p', 78, 97, 10, 'A whole party, straight in the face. For two turns the foe misses more often.', { effects: { blot: 2 } }),
  blueribbon: m('Blue Ribbon', 'storm', 'p', 84, 97, 10, 'She shakes her mane, and all the medals touch. May jolt.', { contact: true, effects: { status: { id: 'jolt', chance: 0.3 } } }),
  oldfaithful: m('Old Faithful', 'tide', 'e', 122, null, 6, 'Nothing happens yet. At the end of the next turn it goes up right under whoever is standing there, as it always does.', { effects: { wave: 1 } }),
  pickupthepieces: m('Pick Up the Pieces', 'glass', 'p', 74, 97, 9, 'It throws itself at the foe, all of it. It picks up most of the pieces afterwards. The others stay lying about on the foe\'s side.', { effects: { hazard: 'shardfield' } }),
  finalscore: m('Final Score', 'storm', 'e', 62, null, 10, 'It has written everything down. It hits an eighth harder for every blow that the user has taken in this battle, six at most.', { effects: { owed: { step: 0.125, max: 6 } } }),
  bowwave: m('Bow Wave', 'ember', 'e', 84, 97, 9, 'It sets off across a sea of lava, and the foe is in the way. It sweeps the user\'s side clear, and may scorch.', { effects: { sweep: true, status: { id: 'scorch', chance: 0.2 } } }),
  firstplace: m('First Place', 'storm', 'e', 150, null, 5, 'It gets up on the top step. A turn later, the whole sky agrees.', { priority: -3, effects: { charge: 1 } }),
  liedown: m('Next to You', 'dawn', 's', 0, null, 5, 'He lies down next to you. He does not say anything. He mends a quarter, any status goes, and everybody who is waiting mends a quarter as well.', { effects: { heal: 0.25, cureSelf: ['scorch', 'jolt', 'saltrot', 'drowse', 'vitrify', 'daze'], bench: 0.25 } }),
  earlylight: m('Early Light', 'dawn', 'e', 94, null, 7, 'It gets light. It does that every morning, whoever won. Everybody on the user\'s side mends a tenth.', { effects: { party: 0.1 } }),
  // special: what an omen does while it is Oathlit, once (OATH, further down). Nobody learns these
  oneheartbeat: m('One Heartbeat', 'storm', 'p', 140, null, 1, 'Its heart, and yours, and then the whole sky, all in the same beat. The foe is jolted.', { effects: { pierce: true, status: { id: 'jolt', chance: 1 } } }),
  mondaymorning: m('Monday Morning', 'echo', 'e', 140, null, 1, 'All nine bells ring at once, for the first time since the sea came in. Everybody on your side mends a fifth.', { effects: { pierce: true, party: 0.2 } }),
  everysword: m('Every Last Sword', 'iron', 'p', 19, null, 1, 'Nine swords, for nine people who once asked for help. All of them hit, one after another.', { effects: { pierce: true, hits: [9, 9] } }),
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

/** Oathlit: the omen that you began with, fully grown, keeps the promise from the first page (js/battle/engine.js). A bond fills while the two of you fight. Then, once in a battle, it is your turn, whatever is going on.
 *  fill: at the start; every turn it stands there; for all of its vigor lost, in proportion; for a blow of its own; when somebody else on your side falls.
 *  hit, pace: might and focus, and pace, times this. takes: the share of a blow that gets through. mend: how much of its vigor comes back at once. strike: the one move it has for it, once. */
export const OATH = {
  turns: 3, firm: 0.92 /* sworn foes know about it: whoever brings an oath hits them this much softer all the time */, hit: 1.4, pace: 1.5, takes: 0.4, mend: 0.4, fill: { start: 0.15, turn: 0.17, hurt: 0.9, blow: 0.08, fall: 0.3 },
  strike: { thundermoor: 'oneheartbeat', steepletide: 'mondaymorning', grimforge: 'everysword' },
  words: { vowRemember: '“I’ll remember you.”', vowKeep: '“I’ll keep you safe.”', vowFair: '“Don’t bite, and we’ll get on.”' },
};

/** The three you can begin with, small to grown. */
const FIRST = { drumlin: ['drumlin', 'gorrumble', 'thundermoor'], tollkin: ['tollkin', 'knellhulk', 'steepletide'], stokit: ['stokit', 'hearthgar', 'grimforge'] };
/** The omen that this journey began with, whatever it has become since, with you or resting; its last shape; and what you promised it. */
export function firstOf({ flags = {}, party = [], box = [] }) {
  const id = Object.keys(FIRST).find((k) => flags['took_' + k]); if (!id) return null; const kin = [...party, ...box].filter((m) => FIRST[id].includes(m?.id)); if (!kin.length) return null;
  return { mon: kin.find((m) => m.uid?.startsWith(id + '-')) || kin.sort((a, b) => b.level - a.level)[0], full: FIRST[id][2], vow: OATH.words[Object.keys(OATH.words).find((k) => flags[k])] || OATH.words.vowRemember };
}
/** For a battle: { uid, vow } once the two of you have found out about it and it is there and grown, or null. */
export function oathOf(state) { const f = state.flags?.oathlit && firstOf(state); return f && f.mon.id === f.full && state.party.includes(f.mon) ? { uid: f.mon.uid, vow: f.vow } : null; }

/** Which status a dark Legend Strike leaves behind, by aspect. */
export const DARK_MARK = {
  storm: 'jolt', tide: 'saltrot', ember: 'scorch', bloom: 'drowse', stone: 'daze', gale: 'jolt',
  glass: 'vitrify', iron: 'daze', gloom: 'saltrot', dawn: 'daze', echo: 'daze', fang: 'saltrot',
};

/** Average number of hits for a move. (A peal counts as one: its power is already the whole of it.) */
export const avgHits = (mv) => (mv.effects.hits ? (mv.effects.hits[0] + mv.effects.hits[1]) / 2 : 1);
