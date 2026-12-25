// The twelve aspects and how they press on one another.
// Every aspect is strong against exactly three others and held off by exactly three, both when striking and when struck,
// so no aspect is a better pick than another on paper. Three of the held-off pairs are complete (x0).

export const ASPECTS = {
  storm: { name: 'Storm', colour: '#f4d03f' },
  tide: { name: 'Tide', colour: '#2f8fc4' },
  ember: { name: 'Ember', colour: '#e8602c' },
  bloom: { name: 'Bloom', colour: '#7bab3a' },
  stone: { name: 'Stone', colour: '#a08a6c' },
  gale: { name: 'Gale', colour: '#9fd3e0' },
  glass: { name: 'Glass', colour: '#7ff0dc' },
  iron: { name: 'Iron', colour: '#8694a3' },
  gloom: { name: 'Gloom', colour: '#6b4a8c' },
  dawn: { name: 'Dawn', colour: '#ffd98a' },
  echo: { name: 'Echo', colour: '#c77fd0' },
  fang: { name: 'Fang', colour: '#c2553f' },
};
export const ASPECT_IDS = Object.keys(ASPECTS);

/** attacker -> defender -> why it hurts (x2) */
export const STRONG = {
  storm: {
    tide: 'Salt water carries the strike to every corner of itself.',
    iron: 'Every mast and railing is an invitation.',
    gale: 'The wind runs ahead of the storm, and is always caught.',
  },
  tide: {
    ember: 'The sea has never lost an argument with a fire.',
    stone: 'Give the water long enough and any cliff is sand.',
    echo: 'Fill a bell with water, then try to ring it.',
  },
  ember: {
    bloom: 'Dry gorse only needs asking once.',
    glass: 'Glass remembers being soft, and goes back to it.',
    iron: 'The forge decides what shape iron is.',
  },
  bloom: {
    tide: 'Marsh roots drink a bay down to mud.',
    stone: 'A seed in a crack will open the whole wall.',
    gloom: 'What is buried in the dark comes up green.',
  },
  stone: {
    ember: 'A shovel of earth, and the fire is a memory.',
    glass: 'Everybody knows about stones and windows.',
    storm: 'The bolt that meets a cliff goes to ground and stays there.',
  },
  gale: {
    bloom: 'One night of wind and the orchard is bare.',
    fang: 'Nobody has ever managed to bite the wind.',
    storm: 'A strong enough wind makes it somebody else\'s weather.',
  },
  glass: {
    fang: 'A bare paw on a broken pane learns quickly.',
    dawn: 'One good edge splits the light into pieces.',
    gale: 'Fill the wind with slivers and it cuts itself to ribbons.',
  },
  iron: {
    gloom: 'Cold iron over the door. It has always worked.',
    stone: 'Every quarry is proof.',
    bloom: 'The scythe does not ask what the flowers were for.',
  },
  gloom: {
    dawn: 'Every lamp is losing, only slowly.',
    fang: 'The oldest thing a beast knows is fear of the dark.',
    echo: 'Call into deep enough dark and nothing calls back.',
  },
  dawn: {
    gloom: 'Morning has never needed to raise its voice.',
    storm: 'Every storm in every story ends at sunrise.',
    ember: 'Nobody notices a candle once the sun is up.',
  },
  echo: {
    glass: 'Find its note, hold it, and wait for the crack.',
    iron: 'Struck iron cannot help but answer, until it rings apart.',
    tide: 'Sound runs further and harder under water than over it.',
  },
  fang: {
    gale: 'Every gull has to land somewhere.',
    echo: 'A throat can be closed.',
    dawn: 'First light is when the hunting is best.',
  },
};

/** attacker -> defenders that shrug it off (x0.5) */
export const WEAK = {
  storm: ['glass', 'echo', 'ember'],
  tide: ['tide', 'bloom', 'gale'],
  ember: ['ember', 'tide', 'stone'],
  bloom: ['ember', 'iron', 'fang'],
  stone: ['bloom', 'fang'],
  gale: ['stone', 'dawn', 'echo'],
  glass: ['storm', 'tide', 'iron'],
  iron: ['dawn', 'storm'],
  gloom: ['gloom', 'storm', 'gale'],
  dawn: ['dawn', 'gale'],
  echo: ['fang', 'bloom', 'gloom'],
  fang: ['iron', 'glass', 'stone'],
};

/** attacker -> defender -> why it does nothing at all (x0) */
export const NOTHING = {
  stone: { gloom: 'A stone thrown into the dark just keeps going.' },
  dawn: { glass: 'Light goes in one side and out the other.' },
  iron: { echo: 'You cannot hit a sound with a hammer.' },
};

/** Multiplier for one aspect against one aspect. */
export function pairing(att, def) {
  if (STRONG[att]?.[def]) return 2;
  if (NOTHING[att]?.[def]) return 0;
  if (WEAK[att]?.includes(def)) return 0.5;
  return 1;
}

/** Strong against both aspects at once: three times, not four, so that no single match-up settles a fight. */
export const TWICE = 3;
/** Multiplier for an attacking aspect against a defender's aspect list. */
export function effectiveness(att, defs) {
  let m = 1;
  for (const d of defs) m *= pairing(att, d);
  return m > 2 ? TWICE : m;
}
