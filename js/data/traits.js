// One passive trait per omen. The engine reads `n` for its numbers; `text` is shown when the trait acts ({x} = the omen).

export const TRAITS = {
  tautskin: { name: 'Taut Skin', desc: 'Being struck charges the drumskin: the next storm move hits 30% harder.', n: { boost: 0.3, max: 1 }, text: 'The skin on {x}\'s chest hums with the blow. It is charged!' },
  kettleshoulders: { name: 'Kettle Shoulders', desc: 'Each hit taken stores thunder, up to two. The next storm or stone move spends it, 25% harder for each.', n: { boost: 0.25, max: 2 }, text: 'Thunder gathers in {x}\'s shoulders!' },
  drownedclapper: { name: 'Drowned Clapper', desc: 'Anything that touches the bell may be dazed by the ringing.', n: { chance: 0.4 }, text: '{x}\'s bell rings out from the blow!' },
  threebells: { name: 'Three Bells', desc: 'Every third turn on the field all three bells sound, and the foe loses an eighth of its vigour.', n: { every: 3, cut: 1 / 8 }, text: 'All three of {x}\'s bells sound at once!' },
  bankedfire: { name: 'Banked Fire', desc: 'The stove gets hotter the longer it stays out: ember moves gain a tenth a turn, up to 40%.', n: { step: 0.1, max: 4 }, text: '{x}\'s stove is roaring hot!' },
  furnaceheart: { name: 'Furnace Heart', desc: 'The first time it falls below half vigour, the doors blow open: might and focus rise.', n: { at: 0.5 }, text: 'The furnace in {x}\'s chest blows its doors open!' },
  givingcloth: { name: 'Giving Cloth', desc: 'Torn sail has nothing solid to hit. Blows it is weak to are softened by a quarter.', n: { cut: 0.75 }, text: '{x} goes slack, and the blow half passes through!' },
  toomanyteeth: { name: 'Too Many Teeth', desc: 'It smiles at anything below half vigour, and hits it 30% harder.', n: { at: 0.5, boost: 0.3 }, text: '{x} smiles. There are too many teeth.' },
  thornmane: { name: 'Thorn Mane', desc: 'Whatever touches it loses a tenth of its own vigour.', n: { cut: 1 / 10 }, text: '{x}\'s mane bites back!' },
  restack: { name: 'Restack', desc: 'The first time it falls below half vigour, it puts itself back together a little.', n: { at: 0.5, heal: 0.2 }, text: '{x}\'s stones lift, turn over, and stack themselves again!' },
  caughtlightning: { name: 'Caught Lightning', desc: 'Storm moves do a fifth less harm to it, and each one makes its next glass or storm move hit 40% harder.', n: { cut: 0.8, boost: 0.4, max: 1 }, text: '{x} swallows the lightning!' },
  holdfast: { name: 'Holdfast', desc: 'Anchored. Foes cannot lower its stats, and physical blows do 15% less.', n: { cut: 0.85 }, text: '{x} is anchored, and does not give an inch!' },
  votivelight: { name: 'Votive Light', desc: 'Mends a little every turn, and one turn in three the light burns away a status.', n: { heal: 1 / 20, cure: 1 / 3 }, text: '{x}\'s lantern glows warmer.' },
  crownofrods: { name: 'Crown of Rods', desc: 'Brings a squall with it. It cannot be put to sleep or sealed in glass, and other statuses fade after two turns.', n: { fade: 2 }, text: 'Lightning finds every rod in {x}\'s crown at once!' },

  // chapter two
  ownweather: { name: 'Own Weather', desc: 'The small cloud on its back rains on it. It mends a little every turn, and twice as much in a squall.', n: { heal: 1 / 18, squall: 1 / 9 }, text: 'Rain falls on {x}, and only on {x}.' },
  sanctuary: { name: 'Sanctuary', desc: 'It is still a church. The first time it falls below half its vigour its bells ring, and everybody on its side mends a sixth.', n: { at: 0.5, heal: 1 / 6 }, text: 'All of {x}\'s bells ring for everybody on {side}!' },
  beateniron: { name: 'Beaten Iron', desc: 'Iron gets harder when you hit it. Each physical blow it takes raises its guard, twice at most.', n: { max: 2 }, text: 'The blow only hammers {x} harder!' },
  slowsand: { name: 'Slow Sand', desc: 'Time runs thick around it. A blow from anything quicker than it does a fifth less.', n: { cut: 0.8 }, text: 'Time runs thick around {x}, and the blow comes in tired.' },
  wrongone: { name: 'Wrong One', desc: 'Each time it comes out, the first blow hits its reflection instead, and does half.', n: { cut: 0.5 }, text: 'That was not {x}. That was the reflection!' },
  alwaystugging: { name: 'Always Tugging', desc: 'Something high up keeps pulling its string. Its pace rises at the end of each turn, twice at most.', n: { max: 2 }, text: 'Something a long way up gives {x}\'s string a pull!' },
  hearslies: { name: 'Hears Lies', desc: 'It knows a trick when it hears one. Whenever the foe uses a support move, its might rises.', n: { might: 1 }, text: '{x}\'s ears ring. It heard that coming!' },
  moltenball: { name: 'Molten Ball', desc: 'It is pushing a ball of melted glass. Whatever touches it is scorched.', n: { chance: 1 }, text: '{x}\'s glass has not cooled down yet!' },
  falselight: { name: 'False Light', desc: 'Foes go for the lantern and not the jackal. Their moves miss it a little more often.', n: { dodge: 0.88 }, text: 'It went for the lantern. {x} was never under it.' },
  twelvepetals: { name: 'Twelve Petals', desc: 'Its mane turns to face whatever hurt it last: the same aspect twice running does half. It cannot be put to sleep or sealed in glass, and other statuses fade after two turns.', n: { same: 0.5, fade: 2 }, text: 'All twelve petals of {x}\'s mane turn to face that blow!' },
};
