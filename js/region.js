// The regions of the coast, and everything that changes with them: which land is built, who lives there, what is heard, where you wake after a lost battle.
// The rest of the game never asks "which chapter is this?". It asks
//   G.region   the row of this table for where you are          G.here   what you have found, charted and opened where you are
//   G.travel('isle' | 'vitrine')   to sail to the other one (js/main.js)
//
// A row:
//   world()   -> { createWorld(G) }     the land. Same interface as js/world/index.js (CONTRACT.md section 6, CONTRACT2.md section G); world.layout is its plan
//   story()   -> { createStory(G) }     the story told there. Same interface as js/story/index.js; may add dispose() and safe (a Set of flags after which
//                                       a save in the middle of a scene is a fair place to wake up)
//   title()   -> { createTitleScene }   the picture behind the title page for a journey that rests here; null = the plain page
//   zones()   -> where which omens roam, before the land itself is built (js/main.js makes some of them ready while the captain is still talking)
//   chart()   -> anything the map needs fetched before the first look at it (optional)
//   omens, people   ids that can turn up here, foes included. Their bodies are made while the loading page is up. visitors(flags): people who only come later
//   looks     { id: look } for people who dress differently here
//   landing   where the boat puts you ashore: a named point of the world, or { x, y, z, ry }
//   firm      named points that are certainly solid ground: js/core/land.js works out from these which ground is linked to them on foot
//   home      where you wake after losing to a wild omen, and who is standing there: { point, who, name, lines(lost salt) }
//   mends     who mends omens here for nothing, for the map, the notice and the prompts: { who, from (the flag after which you may know), say (the notice when your omens are in a bad way) }
//   song(zone, hour, flag), fight(foe), ambience, still    music while walking, music for a battle, the sound of the air, the sound of it under the title
//   storm     what a squall over the land is called once a battle starts in it: rain and thunder, or a wall of dust
//   hail      four short lines for the loading page, in the order the work is done          card  { title, sub } for the page you see on the way there
export const REGIONS = {
  isle: {
    id: 'isle', name: 'Gannet’s Rest',
    world: () => import('./world/index.js'),
    story: () => import('./story/index.js'),
    title: () => import('./ui/title-scene.js'), zones: () => import('./world/layout.js').then((m) => m.ZONES),
    omens: ['drumlin', 'gorrumble', 'tollkin', 'knellhulk', 'stokit', 'hearthgar', 'gullrag', 'sulkie', 'gorselope', 'cairnling', 'fulgrub', 'anchorite', 'nettlewick', 'halcyr'],
    people: ['hero', 'juno', 'oda', 'maro', 'caldis', 'sable', 'fisher', 'kid', 'salvor', 'gran'], visitors: (f) => (f.end ? ['finch', 'biscuit'] : []), looks: {},
    landing: { x: -90, y: 1.6, z: 60, ry: Math.PI }, firm: ['spawn', 'odaYard', 'townGate', 'wreck', 'shrine', 'arena', 'saltlightDoor'],
    mends: { who: 'oda', from: 'oath', say: 'Your omens are hurt. Oda mends them for free, in her bell-yard in Lowbell.' },
    home: { point: 'odaYard', who: 'oda', name: 'Oda Quill', lines: (lost) => ['Juno carried you in. You are heavier than you look.', lost ? `Your omens are mended. You dropped ${lost} salt on the way.` : 'Your omens are mended. Go gently.'] },
    song: (zone, hour, flag) => (flag('forgot') && !flag('caldis') ? 'forgot' : hour < 6 || hour > 19.5 ? 'night' : zone === 'lowbell' || zone === 'town' ? 'town' : 'route'),
    fight: (foe) => (foe.kind === 'boss' ? 'boss' : foe.human === 'maro' ? 'keeper' : 'battle'), ambience: 'sea', still: 'shore', storm: 'squall',
    stranded: 'No way up from here. Step into the sea and it carries you back.',
    hail: ['Waking the legends', 'Raising the lighthouse', 'Reading the tide tables', 'Trimming the wicks'], card: { title: 'Gannet’s Rest', sub: 'The Patient Anne, bound for Lowbell' },
  },
  vitrine: {
    id: 'vitrine', name: 'The Vitrine',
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
};

/** Tunes the sound team has not delivered yet, and what plays meanwhile. Empty: they all have their own now. Unknown ids that are not here are simply silent. */
export const MEANWHILE = {};

/** 'isle' | 'vitrine' for a save or a running state. Every save from chapter one says nothing, and means the isle. */
export const regionOf = (s) => (s && Object.hasOwn(REGIONS, s.region) ? s.region : 'isle');
/** The Vitrine's own counters on a new journey. charted, mirrors and race turn up when there is something to write in them. */
export const freshTwo = () => ({ shards: [], chests: [], stones: [], pos: null });
/** Where the counters of the region you are in are kept: the state itself on the isle (as in every old save), state.two in the Vitrine. */
export const hereOf = (s) => (regionOf(s) === 'isle' ? s : (s.two ||= freshTwo()));
