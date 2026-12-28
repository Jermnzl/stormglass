// Statuses, weather and hazards: names, short help text and the numbers the engine uses.

export const STATUS = {
  scorch: { name: 'Scorched', colour: '#e8602c', desc: 'Burns a little each turn and saps might.', tick: 1 / 14, might: 0.7, immune: ['ember'],
    on: '{x} is scorched!', off: '{x} is no longer scorched.', hurt: 'The scorch bites at {x}.' },
  jolt: { name: 'Jolted', colour: '#f4d03f', desc: 'Pace is halved, and muscles may lock for a turn.', pace: 0.5, skip: 0.22, immune: ['storm'],
    on: '{x} is jolted!', off: 'The jolt leaves {x}.', stop: '{x} locks up and cannot move!' },
  saltrot: { name: 'Salt-rotted', colour: '#9fb7a8', desc: 'The rot takes more each turn it is left.', tick: 1 / 20, grow: true, cap: 5, immune: ['tide'],
    on: 'Salt-rot creeps into {x}!', off: 'The salt-rot flakes away from {x}.', hurt: 'The salt-rot spreads through {x}.' },
  drowse: { name: 'Drowsing', colour: '#6b7fb0', desc: 'Asleep for one to three turns.', turns: [1, 3], immune: ['dawn'],
    on: '{x} drops into a deep drowse!', off: '{x} wakes!', stop: '{x} is fast asleep.' },
  vitrify: { name: 'Glazed', colour: '#7ff0dc', desc: 'Glazed solid: cannot act until cracked, and the hit that cracks it lands hard.', thaw: 0.34, max: 3, immune: ['glass'],
    on: '{x} is glazed over with stormglass!', off: 'The glaze on {x} cracks and falls away.', stop: '{x} is sealed under glass.' },
  daze: { name: 'Dazed', colour: '#c77fd0', desc: 'Moves may misfire for two to four turns.', turns: [2, 4], misfire: 0.3, immune: ['echo'],
    on: '{x} is dazed!', off: '{x} shakes its head clear.', stop: '{x} swings at the wrong shape and hits itself!' },
};

/** boost / cut: damage multipliers by move aspect. chip: turn-end loss for anything without one of `safe`. */
export const WEATHER = {
  squall: { name: 'Squall', desc: 'Storm moves hit harder, ember moves gutter. Anvilcloud cannot miss.', boost: { storm: 1.25 }, cut: { ember: 0.8 },
    on: 'A squall comes down on the field!', off: 'The squall blows itself out.' },
  kingtide: { name: 'King Tide', desc: 'Tide moves hit harder, ember moves drown.', boost: { tide: 1.3 }, cut: { ember: 0.65 },
    on: 'The king tide rolls in over the field!', off: 'The water draws back.' },
  glare: { name: 'Glare', desc: 'Dawn and ember moves hit harder, gloom moves thin out.', boost: { dawn: 1.25, ember: 1.15 }, cut: { gloom: 0.75 },
    on: 'A hard white glare settles on the field.', off: 'The glare softens.' },
  glassfall: { name: 'Glassfall', desc: 'Glass moves hit harder. Falling slivers cut anything not made of glass, iron or stone.', boost: { glass: 1.2 }, cut: {}, chip: 1 / 18, safe: ['glass', 'iron', 'stone'],
    on: 'The rain hardens. Glass begins to fall.', off: 'The last of the glass comes down.', hurt: 'Falling glass cuts {x}.' },
  fog: { name: 'Sea Fog', desc: 'Gloom and echo moves hit harder. Everything else is a little easier to miss with.', boost: { gloom: 1.2, echo: 1.2 }, cut: {}, blur: 0.95,
    on: 'Fog comes in off the water. Moves miss a little more often in it.', off: 'The fog lifts.' },
  dust: { name: 'Dust Storm', desc: 'Gale and stone moves hit harder, and dawn moves are smothered. Everything else is a little easier to miss with.', boost: { gale: 1.2, stone: 1.15 }, cut: { dawn: 0.8 }, blur: 0.92,
    on: 'A wall of dust rolls over the field!', off: 'The dust settles.' },
  snow: { name: 'Deep Snow', desc: 'Gale and glass moves hit harder. You cannot see the sun for it.', boost: { gale: 1.2, glass: 1.2 }, cut: {},
    on: 'It begins to snow, and it means it.', off: 'It stops snowing.' },
};
export const WEATHER_TURNS = 5;
/** Weather you cannot see the sun through: Every Candle likes it. */
export const DIM = ['squall', 'fog', 'dust', 'snow'];

export const HAZARDS = {
  shardfield: { name: 'Shardfield', desc: 'Anything sent out onto it is cut, worse if glass suits it badly.', cut: 0.125,
    on: 'Shards of glass push up through the ground around {side}!', hurt: 'The shardfield cuts {x}!', off: 'The shards around {side} are swept away.' },
};
