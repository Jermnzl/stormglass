// The regions of the coast, and everything that changes with them: which land is built, who lives there, what is heard, where you wake after a lost battle.
// The rest of the game never asks "which chapter is this?". It asks
//   G.region   the row of this table for where you are          G.here   what you have found, charted and opened where you are
//   G.travel('isle' | 'vitrine' | 'tapersea' | 'eye' | 'rime' | 'everleaf' | 'downwater' | 'mint' | 'applause')   to sail to another one (js/main.js)          portsOf(state)   where the boat goes from here, as far as the story is
//
// A row:
//   chapter   1 to 9: which chapter is told there. js/core/yonder.js fetches what the later ones share (charts, moves, people) no earlier than it has to
//   store     where what you find there is written down: null = in the journey itself (the isle, as in every old save), otherwise G.state[store]: 'two' | 'three' | 'four' | 'five' | 'six' | 'seven' | 'eight' | 'nine'
//   beats     the chapter's flags in order          after, sailed   the flag after which Captain Finch may speak of the place, and the one that says you have agreed to go
//   held      (flags) => true while no boat leaves from there          shut   true: the land does not exist yet. Nobody sails there, and a save that says so goes on on the isle
//   world()   -> { createWorld(G) }     the land. Same interface as js/world/index.js (CONTRACT.md section 6, CONTRACT2.md section G); world.layout is its plan
//   story()   -> { createStory(G) }     the story told there. Same interface as js/story/index.js; may add dispose() and safe (a Set of flags after which
//                                       a save in the middle of a scene is a fair place to wake up)
//   title()   -> { createTitleScene }   the picture behind the title page for a journey that rests here; null = the plain page
//   zones()   -> where which omens roam, before the land itself is built (js/main.js makes some of them ready while the captain is still talking)
//   chart()   -> anything the map needs fetched before the first look at it (optional)
//   omens, people   ids that can turn up here, foes included. Their bodies are made while the loading page is up. visitors(flags): people who only come later
//   guests    omens that only ever come along with somebody you battle: their files are fetched with the rest, their bodies made when the battle begins (optional; a phone has no room for forty waiting bodies)
//   looks     { id: look } for people who dress differently here
//   landing   where the boat puts you ashore: a named point of the world, or { x, y, z, ry }
//   firm      named points that are certainly solid ground: js/core/land.js works out from these which ground is linked to them on foot
//   home      where you wake after losing to a wild omen, and who is standing there: { point, who, name, lines(lost salt) }
//   mends     who mends omens here for nothing, for the map, the notice and the prompts: { who, from (the flag after which you may know), say (the notice when your omens are in a bad way) }
//   song(zone, hour, flag), fight(foe), ambience, still    music while walking, music for a battle, the sound of the air, the sound of it under the title
//   storm     what a squall over the land is called once a battle starts in it: rain and thunder, or a wall of dust
//   hail      four short lines for the loading page, in the order the work is done          card  { title, sub } for the page you see on the way there

/** What other teams are still making: the real file if it is here, a plain one until then. tests/region.test.mjs says when a line no longer needs its second half; none may be left when the game goes out. */
export const either = (real, plain) => real().catch((e) => { if (!/failed to fetch|error loading|importing a module|imported from \S*(region|yonder|(creatures|humans)\/index)\.js/i.test(e.message)) console.error('a file is here but does not work:', e); return plain(); });

export const REGIONS = {
  isle: {
    id: 'isle', name: 'Gannet’s Rest', chapter: 1, store: null, beats: ['start', 'oath', 'juno1', 'cloak', 'sable', 'maro', 'forgot', 'caldis', 'end'], after: null, sailed: null,
    world: () => import('./world/index.js'),
    story: () => import('./story/index.js'),
    title: () => import('./ui/title-scene.js'), zones: () => import('./world/layout.js').then((m) => m.ZONES),
    omens: ['drumlin', 'gorrumble', 'tollkin', 'knellhulk', 'stokit', 'hearthgar', 'gullrag', 'sulkie', 'gorselope', 'cairnling', 'fulgrub', 'anchorite', 'nettlewick', 'halcyr'],
    people: ['hero', 'juno', 'oda', 'maro', 'caldis', 'sable', 'fisher', 'kid', 'salvor', 'gran'], visitors: (f) => (f.end ? ['finch', 'biscuit'] : []), looks: {},
    landing: { x: -90, y: 1.6, z: 60, ry: Math.PI }, firm: ['spawn', 'odaYard', 'townGate', 'wreck', 'shrine', 'arena', 'saltlightDoor'],
    mends: { who: 'oda', from: 'oath', say: 'Your omens are hurt. Oda mends them for free, in her bell-yard in Lowbell.' },
    home: { point: 'odaYard', who: 'oda', name: 'Oda Quill', lines: (lost) => ['Juno carried you in. You are heavier than you look.', lost ? `Your omens are mended. You dropped ${lost} salt on the way.` : 'Your omens are mended. Go gently.'] },
    song: (zone, hour, flag) => (flag('forgot') && !flag('caldis') ? 'forgot' : hour < 6 || hour > 19.5 ? 'night' : zone === 'lowbell' || zone === 'town' ? 'town' : 'route'),
    fight: (foe) => (foe.kind === 'boss' ? 'boss' : foe.human === 'maro' ? 'keeper' : 'battle'), ambience: 'isle', still: 'shore', storm: 'squall',
    stranded: 'No way up from here. Step into the sea and it carries you back.',
    hail: ['Waking the legends', 'Raising the lighthouse', 'Reading the tide tables', 'Trimming the wicks'], card: { title: 'Gannet’s Rest', sub: 'The Patient Anne, bound for Lowbell' },
  },
  vitrine: {
    id: 'vitrine', name: 'The Vitrine', chapter: 2, store: 'two', beats: ['vsail', 'vland', 'vtown', 'vboard', 'vjuno', 'vposy', 'vkiln', 'vkeeper', 'vharrow', 'vtell', 'vend'], after: 'end', sailed: 'vsail',
    world: () => import('./vitrine/index.js'),
    story: () => import('./story/two.js'),
    title: () => import('./ui/title-sands.js'), zones: () => import('./vitrine/layout.js').then((m) => m.ZONES),
    omens: ['tarryshell', 'aeonstead', 'gullrag', 'shroudsail', 'sulkie', 'murmaw', 'kitelet', 'kitewyrm', 'harkhare', 'moltumble', 'jackalamp', 'mirrikin', 'reflectre', 'fulgrub', 'tesserwing', 'cairnling', 'nettlewick', 'anchorite', 'glarion', 'gorrumble', 'knellhulk', 'hearthgar'],
    people: ['hero', 'juno', 'sable', 'posy', 'rhona', 'finch', 'tully', 'noor', 'brack', 'crispin', 'biscuit'], visitors: () => [], looks: { juno: 'B' },
    landing: 'landing', firm: ['spawn', 'landing', 'cistern', 'slipGate', 'topmast', 'cutMouth', 'kilnYard', 'stairFoot', 'arena'],
    mends: { who: 'noor', from: 'vland', say: 'Your omens are hurt. Noor mends them for free, by the well in Drydock.' },
    home: { point: 'cistern', who: 'noor', name: 'Noor Halloran', lines: (lost) => ['Tully found you in the sand and pulled you home on the board.', lost ? `Your omens are mended. You dropped ${lost} salt out there.` : 'Your omens are mended. Drink something before you go out again.'] },
    song: (zone, hour, flag) => (zone === 'kiln' ? 'vkiln' : hour < 6 || hour > 19.5 ? 'vnight' : zone === 'drydock' || zone === 'landing' ? 'vtown' : 'vroute'),
    fight: (foe) => (foe.kind === 'boss' ? 'vboss' : foe.human === 'posy' ? 'vkeeper' : 'battle'), ambience: 'wind', still: 'wind', storm: 'dust',
    stranded: 'No way up from here. Settings has a button that carries you back.',
    hail: ['Waking the legends', 'Digging the road out of the sand', 'Asking where the sea went', 'Polishing the glass'], card: { title: 'The Vitrine', sub: 'The Patient Anne, bound for Far Landing' },
  },
  tapersea: {
    id: 'tapersea', name: 'Tapersea', chapter: 3, store: 'three', beats: ['wsail', 'wland', 'wcity', 'whook', 'wjuno', 'woffice', 'wfen', 'wcal', 'wkeeper', 'wboss', 'wtell', 'wend'], after: 'vend', sailed: 'wsail',
    world: () => import('./tapersea/index.js'),
    story: () => import('./story/three.js'),
    title: () => import('./ui/title-tapersea.js'), zones: () => import('./tapersea/layout.js').then((m) => m.ZONES),
    omens: ['blotwink', 'douterel', 'gaslynx', 'nobodkin', 'knockerby', 'sedgeotter', 'sluicetoad', 'peatwyrm', 'wickerwhelm', 'shrinewing', 'gullrag', 'sulkie', 'gorselope', 'cairnling', 'nettlewick', 'shroudsail', 'harkhare', 'brambleryx', 'hullwarden', 'curfewl', 'cairnwright', 'redactyl', 'candelhart', 'thundermoor', 'steepletide', 'grimforge'],
    people: ['hero', 'juno', 'finch', 'biscuit', 'dorrit', 'jory', 'blott', 'silas', 'marnie', 'sable', 'caldis', 'ottoline', 'hollis', 'registrar', 'clerk', 'finn'], visitors: () => [], looks: { juno: 'C', caldis: 'B' },
    landing: 'landing', firm: ['spawn', 'square', 'loft', 'officeWindow', 'eelrow', 'southQuay', 'reedLane', 'punt', 'wheel1', 'wheel3', 'drainYard', 'stairFoot', 'arena'],
    mends: { who: 'dorrit', from: 'wland', say: 'Your omens are hurt. Dorrit mends them for free, at the Sleepless Arms on Candle Square.' },
    home: { point: 'inn', who: 'dorrit', name: 'Dorrit Finn', lines: (lost) => ['Two clerks carried you in out of the rain. We have no beds, so you had the table.', lost ? `Your omens are mended. You dropped ${lost} salt on the way.` : 'Your omens are mended. Mind the wet steps.'] },
    song: (zone, hour, flag) => (zone === 'roofs' ? 'wroof' : zone === 'office' ? 'woffice' : zone === 'drain' ? 'wdrain' : ['reeds', 'marsh', 'chapel'].includes(zone) ? 'wfen' : 'wtown'),
    fight: (foe) => (foe.kind === 'boss' ? 'wboss' : foe.human === 'ottoline' ? 'wkeeper' : 'battle'), ambience: 'tapersea', still: 'tapersea', storm: 'squall',
    stranded: 'No way on from here. Step into the water and it carries you back.',
    hail: ['Waking the legends', 'Counting the chimneys', 'Hanging out the lanterns', 'Taking a number'], card: { title: 'Tapersea', sub: 'The Patient Anne, bound for Eelgate Stairs' },
  },
  eye: {
    id: 'eye', name: 'The Eye', chapter: 4, store: 'four', beats: ['hsail', 'hland', 'hhush', 'hkite', 'hjuno', 'hpages', 'hcal', 'hname', 'hstorm', 'htell', 'hend'], after: 'wend', sailed: 'hsail', held: (f) => !f.hname,
    world: () => import('./eye/index.js'),
    story: () => import('./story/four.js'),
    title: () => either(() => import('./ui/title-eye.js'), () => ({ createTitleScene: () => null })), zones: () => import('./eye/layout.js').then((m) => m.ZONES),
    omens: ['harkenjack', 'crucibeetle', 'wayjackal', 'somebodkin', 'petrelic', 'archaeopetrel', 'hailfellow', 'errata', 'palimpseer', 'mizzle', 'cumulorca', 'strikewood', 'forgetmeknot', 'plinthwalker', 'aurorochs', 'shroudsail', 'brambleryx', 'kitewyrm', 'hullwarden', 'tesserwing', 'halcyr', 'curfewl', 'redactyl', 'knockerby', 'saltmother', 'thundermoor', 'steepletide', 'grimforge'],
    people: ['hero', 'juno', 'finch', 'biscuit', 'nan', 'peggy', 'tam', 'isk', 'edric', 'caldis', 'registrar'], visitors: (f) => (f.hcal ? ['posy', 'rhona', 'maro', 'oda', 'ottoline', 'hollis', 'tully', 'blott'] : []), looks: { juno: 'D', registrar: 'B' },          // Caldis wears his coat again
    landing: 'landing', firm: ['landing', 'hush', 'perch', 'fleet', 'strikes', 'paperwood', 'bridge', 'arena'],
    mends: { who: 'nan', from: 'hhush', say: 'Your omens are hurt. Nan Hollow mends them for free, in the middle of Hush.' },
    home: { point: 'hush', who: 'nan', name: 'Nan Hollow', lines: (lost) => ['The wind set you down on my step. It does that, with people it likes.', lost ? `Your omens are mended. ${lost} salt fell out of your pocket. It is still falling.` : 'Your omens are mended. Sit a while, if you want to.'] },
    song: (zone) => (zone === 'hush' ? 'htown' : zone === 'air' ? 'hfly' : 'hisle'),
    fight: (foe) => (foe.id === 'saltmother2' ? 'hboss2' : foe.kind === 'boss' ? 'hboss' : foe.human === 'registrar' ? 'hkeeper' : 'battle'), ambience: 'eye', still: 'eye', storm: 'squall',
    stranded: 'No way on from here. Step off the edge, and the wind carries you back.',
    hail: ['Waking the legends', 'Asking the storm to wait', 'Hanging the islands up', 'Finding your feet'], card: { title: 'The Eye', sub: 'The Patient Anne, bound for the Long Storm' },
  },
  rime: {
    id: 'rime', name: 'The Rime', chapter: 5, store: 'five', beats: ['rsail', 'rland', 'rnight', 'rskate', 'rsunni', 'rwhite', 'rpenny', 'rstore', 'rthor', 'rclem', 'rhill', 'rwindow', 'rend'], after: 'hend', sailed: 'rsail',
    world: () => import('./rime/index.js'),
    story: () => import('./story/five.js'),
    title: () => import('./ui/title-rime.js'), zones: () => import('./rime/layout.js').then((m) => m.ZONES),
    omens: ['mufflin', 'wrapscallion', 'snowdrip', 'avalanthus', 'tobogglin', 'tuskboggan', 'narwhelk', 'narwhorl', 'filigrebe', 'whitherwight', 'yakkordion', 'grimelet', 'beaconifer', 'slumberg', 'kettlewind', 'hailfellow', 'gullrag', 'mirrikin', 'reflectre', 'tesserwing', 'aurorochs', 'gaslynx', 'knockerby', 'shroudsail', 'harkenjack', 'brambleryx', 'kitewyrm', 'thundermoor', 'steepletide', 'grimforge', 'sluicetoad', 'redactyl', 'curfewl', 'somebodkin', 'cairnwright', 'plinthwalker', 'hullwarden', 'palimpseer', 'forgetmeknot', 'cumulorca', 'gorrumble'],
    guests: ['aurorochs', 'tesserwing', 'shroudsail', 'harkenjack', 'brambleryx', 'kitewyrm', 'knockerby', 'gaslynx', 'blotwink', 'sluicetoad', 'cairnwright', 'plinthwalker', 'hullwarden', 'reflectre', 'palimpseer', 'somebodkin', 'forgetmeknot', 'mizzle', 'thundermoor', 'steepletide', 'grimforge'],
    people: ['hero', 'juno', 'finch', 'biscuit', 'blott', 'tansy', 'odd', 'tunn', 'sunniva', 'thorold', 'clemency', 'orrin', 'buyer', 'rimer'], visitors: () => [], looks: { juno: 'E', blott: 'B' },
    landing: 'landing', firm: ['landing', 'square', 'laneTop', 'meadow', 'iceGateOut', 'chimneys', 'junoWhite', 'tenSquare', 'backdoor', 'ears', 'sledEnd'],
    mends: { who: 'tansy', from: 'rland', say: 'Your omens are hurt. Tansy mends them for free, by the big stove in the middle of Muffle.' },
    home: { point: 'square', who: 'tansy', name: 'Tansy Cobb', lines: (lost) => ['Odd pulled you home on the sledge. You were humming.', lost ? `Your omens are mended. You dropped ${lost} salt in the snow. It melted a hole.` : 'Your omens are mended. Stand by the stove until you can feel your nose.'] },
    song: (zone, hour, flag) => (zone === 'store' ? 'rstore' : zone === 'tenpenny' ? 'rpenny' : zone === 'muffle' || zone === 'rink' ? (hour < 6 || hour > 20 ? 'rnight' : 'rtown') : 'rwhite'),
    fight: (foe) => (foe.kind === 'boss' ? 'rboss' : foe.human === 'sunniva' || foe.human === 'thorold' ? 'rkeeper' : 'battle'), ambience: 'rime', still: 'rime', storm: 'squall',
    stranded: 'No way on from here. Settings has a button that carries you back.',
    hail: ['Waking the legends', 'Packing three hats', 'Freezing the sea', 'Lighting the stove'], card: { title: 'The Rime', sub: 'The Patient Anne, bound for wherever the sea stops' },
  },
  everleaf: {
    id: 'everleaf', name: 'The Everleaf', chapter: 6, store: 'six', beats: ['fsail', 'fland', 'fstay', 'fvine', 'fwilda', 'funder', 'fmoss', 'fring', 'ffar', 'ffirst', 'fnever', 'ffall', 'fbye', 'fend'], after: 'rend', sailed: 'fsail',
    world: () => import('./everleaf/index.js'),
    story: () => import('./story/six.js'),
    title: () => import('./ui/title-everleaf.js'), zones: () => import('./everleaf/layout.js').then((m) => m.ZONES),
    omens: ['clingle', 'briarbeau', 'mushlet', 'chanterelder', 'twigget', 'stiltimber', 'nibbet', 'motheaten', 'acornet', 'oakestra', 'posthaste', 'ambergast', 'lingerloth', 'neverwing', 'firstfall', 'grimelet', 'mirrikin', 'forgetmeknot', 'kitewyrm', 'blotwink', 'filigrebe', 'peatwyrm', 'sluicetoad'],
    guests: ['brambleryx', 'shroudsail', 'harkenjack', 'wrapscallion', 'thundermoor', 'steepletide', 'grimforge', 'knockerby', 'gaslynx', 'avalanthus', 'strikewood', 'whitherwight', 'palimpseer', 'yakkordion', 'beaconifer'],
    people: ['hero', 'juno', 'finch', 'biscuit', 'blott', 'clemency', 'ivo', 'bram', 'burr', 'wilda', 'mosswell', 'nettie', 'farthing', 'mab', 'buyer', 'stayer', 'underer'], visitors: () => [], looks: { juno: 'F', clemency: 'B', blott: 'C' },
    landing: 'landing', firm: ['landing', 'stairFoot', 'square', 'practice', 'nearly', 'market', 'arena', 'bark'],
    mends: { who: 'burr', from: 'fstay', say: 'Your omens are hurt. Auntie Burr mends them for free, at the guest house in Stay.' },
    home: { point: 'square', who: 'burr', name: 'Auntie Burr', lines: (lost) => ['Bram found you in the ferns and carried you up. All those steps, love.', lost ? `Your omens are mended. You dropped ${lost} salt on the way down.` : 'Your omens are mended. Stay a bit. No? Just one more cup, then.'] },
    song: (zone) => (zone === 'stay' ? 'ftown' : zone === 'underleaf' ? 'fmarket' : zone === 'ringwood' ? 'fring' : 'froad'),
    fight: (foe) => (foe.kind === 'boss' ? 'fboss' : foe.human === 'wilda' || foe.human === 'mosswell' ? 'fkeeper' : 'battle'), ambience: 'everleaf', still: 'everleaf', storm: 'squall',
    stranded: 'No way on from here. Look for a mushroom: it throws you up again.',
    hail: ['Waking the legends', 'Climbing the stair', 'Hanging the vines', 'Counting the leaves'], card: { title: 'The Everleaf', sub: 'The Patient Anne, bound up the Tea River' },
  },
  downwater: {
    id: 'downwater', name: 'The Downwater', chapter: 7, store: 'seven', beats: ['dsail', 'dland', 'dplumb', 'dcurrent', 'dhaddow', 'dsunk', 'dballast', 'dwreck', 'dflorin', 'dmany', 'dlurelorn', 'dhelp', 'dbreakfast', 'dend'], after: 'fend', sailed: 'dsail',
    world: () => import('./downwater/index.js'),
    story: () => import('./story/seven.js'),
    title: () => import('./ui/title-downwater.js'), zones: () => import('./downwater/layout.js').then((m) => m.ZONES),
    omens: ['limplet', 'limpossible', 'sprattle', 'sprattalion', 'clamour', 'hansom', 'seahearse', 'helmit', 'helmitage', 'prickwick', 'urchandelier', 'polypip', 'choralle', 'lurelorn', 'manyhands', 'clingle', 'lingerloth', 'mirrikin', 'knockerby', 'blotwink', 'hullwarden', 'sluicetoad', 'posthaste', 'narwhelk'],
    guests: ['anchorite', 'steepletide', 'shroudsail', 'harkenjack', 'briarbeau', 'motheaten', 'thundermoor', 'grimforge', 'gaslynx', 'acornet', 'crucibeetle', 'tuskboggan', 'oakestra', 'palimpseer', 'redactyl', 'plinthwalker', 'knellhulk', 'narwhorl', 'cumulorca', 'reflectre'],
    people: ['hero', 'juno', 'finch', 'biscuit', 'blott', 'clemency', 'ivo', 'plimsoll', 'pip', 'haddow', 'crabb', 'ballast', 'florin', 'fathom', 'wyn', 'buyer', 'plumber', 'coster'], visitors: () => [], looks: { juno: 'G', clemency: 'B', blott: 'D' },
    landing: 'landing', firm: ['landing', 'square', 'clam', 'downStop', 'gangway', 'garden'],
    mends: { who: 'plimsoll', from: 'dplumb', say: 'Your omens are hurt. Mrs. Plimsoll mends them for free, in the Dry Kettle in Plumb.' },
    home: { point: 'kettleRoom', who: 'plimsoll', name: 'Mrs. Plimsoll', lines: (lost) => ['Two Plumbers carried you up through my floor. You dripped. We put a bucket under you.', lost ? `Your omens are mended. You dropped ${lost} salt out there. The sea has plenty already.` : 'Your omens are mended. There’s tea. There’s always tea.'] },
    song: (zone) => (zone === 'plumb' ? 'dtown' : zone === 'sunkcost' ? 'dcost' : zone === 'holds' ? 'dhold' : 'ddeep'),
    fight: (foe) => (foe.kind === 'boss' ? 'dboss' : foe.human === 'haddow' || foe.human === 'ballast' ? 'dkeeper' : 'battle'), ambience: 'downwater', still: 'downwater', storm: 'squall',
    stranded: 'No way on from here. Look for bubbles: they lift you up again.',
    hail: ['Waking the legends', 'Blowing the glass', 'Hanging the bells', 'Counting the bubbles'], card: { title: 'The Downwater', sub: 'The Patient Anne, and then straight down' },
  },
  mint: {
    id: 'mint', name: 'The Mint', chapter: 8, store: 'eight', beats: ['msail', 'mland', 'mcertain', 'mtrain', 'mtopping', 'mloose', 'mnay', 'mcount', 'msecond', 'mcat', 'msterling', 'mmillipaid', 'mno', 'mend'], after: 'dend', sailed: 'msail',
    world: () => import('./mint/index.js'),
    story: () => import('./story/eight.js'),
    title: () => import('./ui/title-mint.js'), zones: () => import('./mint/layout.js').then((m) => m.ZONES),
    omens: ['chuffin', 'funnelmar', 'boltergeist', 'scraphantom', 'magnettle', 'magnifig', 'boarrow', 'tuskpayer', 'stampony', 'stampede', 'pigeonhole', 'trunkcall', 'cashmere', 'millipaid', 'nonesuch', 'limplet', 'limpossible', 'knockerby', 'forgetmeknot', 'clamour', 'posthaste'],
    guests: ['helmitage', 'sprattalion', 'hullwarden', 'urchandelier', 'redactyl', 'palimpseer', 'reflectre', 'plinthwalker', 'shroudsail', 'harkenjack', 'briarbeau', 'seahearse', 'thundermoor', 'steepletide', 'grimforge'],
    people: ['hero', 'juno', 'finch', 'biscuit', 'blott', 'clemency', 'ivo', 'topping', 'nay', 'sterling', 'tuppence', 'oyler', 'overy', 'inspector', 'bertie', 'buyer', 'certain', 'changer'], visitors: () => [], looks: { juno: 'H', clemency: 'C', blott: 'E' },
    landing: 'landing', firm: ['landing', 'square', 'yesStreet'],
    mends: { who: 'oyler', from: 'mloose', say: 'Your omens are hurt. Mrs. Oyler mends them for free, in the Halfway House, half way down the hole.' },
    home: { point: 'halfwayRoom', who: 'oyler', name: 'Mrs. Oyler', lines: (lost) => ['You came down past my window, dear, so I put a hand out. A drop of oil, and you’re as good as new.', lost ? `Your omens are mended. ${lost} salt went on down without you.` : 'Your omens are mended. Mind the edge. Nobody ever does.'] },
    song: (zone) => (zone === 'plughole' || zone === 'loosechange' || zone === 'undercity' ? 'mloose' : zone === 'counting' ? 'mcount' : 'mtown'),
    fight: (foe) => (foe.kind === 'boss' ? 'mboss' : foe.human === 'topping' || foe.human === 'nay' || foe.human === 'sterling' ? 'mkeeper' : 'battle'), ambience: 'mint', still: 'mint', storm: 'squall',
    stranded: 'No way on from here. Look for the yellow way: it leads up again.',
    hail: ['Waking the legends', 'Polishing the penny', 'Oiling the lifts', 'Counting the change'], card: { title: 'The Mint', sub: 'The Patient Anne, bound for a penny on legs' },
  },
  applause: {
    id: 'applause', name: 'Mount Applause', chapter: 9, store: 'nine', beats: ['ksail', 'kland', 'kran', 'kstable', 'kround', 'kfirst', 'kone', 'ksam', 'kroom', 'ktwo', 'kvic', 'kfinal', 'kwell', 'kchampyre', 'kend'], after: 'mend', sailed: 'ksail',
    world: () => import('./applause/index.js'),
    story: () => import('./story/nine.js'),
    title: () => import('./ui/title-applause.js'), zones: () => import('./applause/layout.js').then((m) => m.ZONES),
    omens: ['pumouse', 'enormouse', 'tantrumpet', 'equaniphant', 'applaudillo', 'ovadillo', 'marathorn', 'confyeti', 'roarsette', 'geyserene', 'smithereen', 'scorecrow', 'volcanoe', 'champyre', 'evenso', 'stampony', 'stampede', 'knockerby'],
    guests: ['tesserwing', 'cumulorca', 'aurorochs', 'halcyr', 'murmaw', 'clamour', 'reflectre', 'harkenjack', 'crucibeetle', 'glarion', 'curfewl', 'redactyl', 'seahearse', 'candelhart', 'hullwarden', 'archaeopetrel', 'stiltimber', 'plinthwalker', 'narwhorl', 'filigrebe', 'tuskboggan', 'avalanthus', 'yakkordion', 'kitewyrm', 'lingerloth', 'briarbeau', 'ambergast', 'oakestra', 'chanterelder', 'limpossible', 'sprattalion', 'helmitage', 'sluicetoad', 'urchandelier', 'pigeonhole', 'cashmere', 'tuskpayer', 'funnelmar', 'magnifig', 'scraphantom', 'shroudsail', 'thundermoor', 'steepletide', 'grimforge'],
    people: ['hero', 'juno', 'finch', 'biscuit', 'blott', 'clemency', 'ivo', 'wyn', 'caldis', 'sable', 'rhona', 'hollis', 'edric', 'sunniva', 'thorold', 'wilda', 'mosswell', 'haddow', 'ballast', 'topping', 'nay', 'crown', 'laurel', 'sam', 'ladle', 'bridle', 'ribby', 'winner', 'alsoran'], visitors: () => [], looks: { juno: 'H', clemency: 'C', blott: 'E' },
    landing: 'landing', firm: ['landing', 'ranSquare', 'raceStart', 'square', 'gate'],
    mends: { who: 'ladle', from: 'kran', say: 'Your omens are hurt. Mrs. Ladle mends them for free, in Also Ran. She does it with soup.' },
    home: { point: 'sleepRoom', who: 'ladle', name: 'Mrs. Ladle', lines: (lost) => ['Somebody carried you down, dear. Somebody always does, here. There’s soup.', lost ? `Your omens are mended. You dropped ${lost} salt on the hill. It’ll be a prize for somebody.` : 'Your omens are mended. Stay as long as you like. Nobody’s counting.'] },
    song: (zone, hour, flag) => (zone === 'trophy' ? (flag?.('kroom') ? 'kran' : 'kroom') : zone === 'round' ? 'kride' : ['firstplace', 'laurels', 'bowl', 'rim'].includes(zone) ? (flag?.('kwell') ? 'ktown2' : 'ktown') : 'kran'),
    fight: (foe) => (foe.kind === 'boss' ? 'kboss' : foe.human === 'juno' ? 'kfinal' : ['caldis', 'sable', 'rhona', 'hollis', 'edric', 'sunniva', 'thorold', 'wilda', 'mosswell', 'haddow', 'ballast', 'topping', 'nay', 'laurel', 'sam'].includes(foe.human) ? 'kkeeper' : 'battle'), ambience: 'applause', still: 'applause', storm: 'squall',
    stranded: 'No way on from here. The ring road goes all the way round, so go on, and you’ll come back.',
    hail: ['Waking the legends', 'Polishing the cups', 'Lighting the lanterns', 'Finding everybody a seat'], card: { title: 'Mount Applause', sub: 'The Patient Anne, two days due south of nothing' },
  },
};

/** Tunes the sound team has not delivered yet, and what plays meanwhile. Only ids the sound engine does not know are looked up here. */
export const MEANWHILE = { wtown: 'vtown', wroof: 'vroute', wfen: 'night', woffice: 'vkiln', wdrain: 'vkiln', wkeeper: 'keeper', wboss: 'boss', wtell: 'vtell', hsail: 'title', htown: 'vtown', hfly: 'vroute', hisle: 'vnight', hkeeper: 'keeper', hboss: 'boss', hboss2: 'boss', htell: 'vtell', hend: 'title', rtown: 'htown', rwhite: 'hisle', rpenny: 'vtown', rstore: 'woffice', rnight: 'night', rkeeper: 'wkeeper', rflight: 'hfly', rboss: 'wboss', rend: 'hend', ftown: 'rtown', froad: 'hisle', fmarket: 'rpenny', fring: 'rstore', fkeeper: 'rkeeper', fclimb: 'rflight', fboss: 'rboss', ffall: 'htell', fend: 'hend', dtown: 'ftown', ddeep: 'hisle', dcost: 'rpenny', dhold: 'rstore', dkeeper: 'fkeeper', dchase: 'fclimb', dboss: 'fboss', dhelp: 'ffall', dend: 'fend', mtown: 'dtown', mloose: 'dcost', mride: 'fclimb', mcount: 'dhold', mkeeper: 'dkeeper', mcat: 'vtown', mback: 'dchase', mboss: 'dboss', mno: 'dhelp', mend: 'dend', ktown: 'mtown', kran: 'mloose', kride: 'mride', kroom: 'mcount', kkeeper: 'mkeeper', kfinal: 'mkeeper', kwell: 'mno', kboss: 'mboss', kend: 'mend' };

const ALL = Object.values(REGIONS);
/** The id of the region a save or a running state is in. Every save from chapter one says nothing, and means the isle. */
export const regionOf = (s) => (s && Object.hasOwn(REGIONS, s.region) && !REGIONS[s.region].shut ? s.region : 'isle');
/** A region's own counters on a new journey. charted, mirrors, race, splits, water and sung turn up when there is something to write in them. */
export const freshHere = () => ({ shards: [], chests: [], stones: [], pos: null });
/** Where the counters of the region you are in are kept: the state itself on the isle (as in every old save), state.two, three, four, five, six, seven, eight or nine elsewhere. */
export const hereOf = (s, id = regionOf(s)) => (REGIONS[id].store ? (s[REGIONS[id].store] ||= freshHere()) : s);
/** Has this journey ever been anywhere but the isle? */
export const abroad = (s) => ALL.some((R) => R.store && s?.[R.store]);
/** Where the boat goes from here, in the order of the chapters: every place you have sailed to before. The first voyage to each belongs to the story. Empty: no boat (nowhere to go yet, or it cannot leave). */
export const portsOf = (s) => { const f = s?.flags || {}, at = regionOf(s); return REGIONS[at].held?.(f) ? [] : ALL.filter((R) => R.id !== at && !R.shut && (R.sailed ? f[R.sailed] : ALL.some((q) => q.sailed && f[q.sailed]))).map((R) => R.id); };
/** The place Captain Finch has news of: you may go there, and never have. null: none. */
export const newPort = (s) => { const f = s?.flags || {}; return ALL.find((R) => R.after && !R.shut && f[R.after] && !f[R.sailed])?.id || null; };
/** The last chapter this journey can get to without coming back to the title page. */
export const reachOf = (s) => Math.max(REGIONS[regionOf(s)].chapter, ...ALL.filter((R) => R.after && !R.shut && s?.flags?.[R.after]).map((R) => R.chapter));
/** The last chapter there is. */
export const lastChapter = () => Math.max(...ALL.filter((R) => !R.shut).map((R) => R.chapter));
