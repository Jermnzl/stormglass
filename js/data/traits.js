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

  // chapter three
  lightsout: { name: 'Lights Out', desc: 'It puts lights out for a living. Ember and dawn moves do a third less to it, and it cannot be scorched.', n: { cut: 0.66 }, text: '{x} puts most of that out before it lands.' },
  wetink: { name: 'Wet Ink', desc: 'It is never quite dry. Whatever touches it gets ink in its eyes, and misses more often for two turns.', n: { turns: 2 }, text: '{x} is still wet!' },
  fullbasin: { name: 'Full Basin', desc: 'Somebody left the tap running. Every third blow it takes, it spills over, and the foe loses a sixth of its vigour.', n: { every: 3, cut: 1 / 6 }, text: '{x} is full to the brim, and over it goes!' },
  deeppockets: { name: 'Deep Pockets', desc: 'There is always something useful in the basket. When a foe falls in front of it, it mends a quarter of its vigour.', n: { heal: 1 / 4 }, text: '{x} finds something useful in its basket.' },
  pilotlight: { name: 'Pilot Light', desc: 'It never quite goes out. The first time it falls below two fifths of its vigour, its focus rises, and its pace rises sharply.', n: { at: 0.4, up: { focus: 1, pace: 2 } }, text: 'Something small and blue catches again inside {x}!' },
  sewntoyou: { name: 'Sewn to You', desc: 'It is sewn to somebody\'s heels, and just now they are yours. Whoever hurts it takes a sixth of the harm as well.', n: { back: 1 / 6 }, text: '{x} is sewn to whoever hit it. That hurts them both!' },
  whoisthere: { name: 'Who Is There', desc: 'What is behind the door is never the same twice. Each time it comes out, one of its stats rises, and nobody knows which.', n: { by: 1 }, text: '{x} opens. This time there is something new behind the door!' },
  bogkeeps: { name: 'The Bog Keeps', desc: 'Things stick to it. Whatever touches it loses pace, twice at most.', n: { max: 2 }, text: '{x} would like to keep that.' },
  threewicks: { name: 'Three Wicks', desc: 'It burns with three flames. Each strong hit puts one out, and then it strikes an eighth softer. It lights them all again before Three Flames. It cannot be put to sleep or sealed in glass, and other statuses fade after two turns.', n: { soft: 0.125, max: 3, fade: 2 }, text: 'One of {x}\'s flames goes out!' },

  // chapter four
  onlybones: { name: 'Only Bones', desc: 'There is not much of it to hit. Weak hits go through its ribs and do half of what little they do.', n: { cut: 0.5 }, text: 'Most of that went straight through {x}\'s ribs.' },
  firmhandshake: { name: 'Firm Handshake', desc: 'It means well. Each time it comes out it shakes the foe\'s hand, much too hard, and the foe\'s guard drops.', n: { by: -1 }, text: '{x} shakes hands. Something goes crunch.' },
  secondthoughts: { name: 'Second Thoughts', desc: 'It corrects itself as it goes. When a move of its own misses, it crosses that out and tries again at once.', n: {}, text: '{x} crosses that out, and tries again.' },
  allweathers: { name: 'All Weathers', desc: 'There is no bad weather, only weather. Whenever there is any on the field, its moves hit a fifth harder.', n: { boost: 0.2 }, text: '{x} is enjoying the weather.' },
  greentwig: { name: 'One Green Twig', desc: 'It was struck once and went on growing. Below half its vigour it mends a twelfth every turn.', n: { at: 0.5, heal: 1 / 12 }, text: 'The green twig on {x} puts out a leaf.' },
  onemoreknot: { name: 'One More Knot', desc: 'When it steps back or falls, it leaves a knot behind. The next one out remembers, and its might and focus rise.', n: { up: { might: 1, focus: 1 } }, text: '{x} leaves a blue knot behind for the next one.' },
  thickplinth: { name: 'Thick Plinth', desc: 'It was built to stay put. No single blow can take more than two fifths of its vigour.', n: { cap: 0.4 }, text: '{x} does not even wobble.' },
  coatoflights: { name: 'Coat of Lights', desc: 'It wears the northern lights, and light and fire and sound bend round it. Energy moves do a fifth less to it.', n: { cut: 0.8 }, text: 'The lights round {x} bend, and most of it goes past.' },
  // the three that came home. like: works as that older trait does
  heldbreath: { name: 'Held Breath', like: 'sanctuary', desc: 'The first time it falls below half its vigour it holds its breath, and everything goes quiet. Everybody on its side mends a sixth.', n: { at: 0.5, heal: 1 / 6 }, text: '{x} holds its breath. For a moment nothing hurts anybody on {side}.' },
  freshwater: { name: 'Fresh Water', like: 'votivelight', desc: 'She rinses everything twice, herself too. She mends a little every turn, and one turn in three a status is washed off.', n: { heal: 1 / 20, cure: 1 / 3 }, text: '{x} gives herself a good rinse.' },
  thickcoat: { name: 'Thick Coat', like: 'coatoflights', desc: 'It is a very thick coat, and there is a whole night in it. Energy moves do a fifth less to her.', n: { cut: 0.8 }, text: 'The coat takes most of that. {x} hardly feels it.' },
  nobodysname: { name: 'Nobody\'s Name', desc: 'Nobody has called her by her name for four hundred years. Once she can hear you, any legend you tell makes her stop and listen, and her guard and ward drop. She cannot be put to sleep or sealed in glass, and other statuses fade after two turns.', n: { fade: 2, down: { guard: -1, ward: -1 } }, text: '{x} stops, and listens.' },

  // chapter five
  warmthings: { name: 'Warm Things', desc: 'It takes something warm from whoever falls, and gives it to whoever is coldest. When a foe falls in front of it, the one on its side with the least vigour left mends a quarter.', n: { heal: 1 / 4 }, text: '{x} takes a scarf from the one who has two, and gives it to the one who has none.' },
  cannothold: { name: 'Cannot Hold It In', desc: 'It has been trying very hard not to. The first time it falls below half its vigour it all comes out at once, and the foe loses a fifth of its vigour.', n: { at: 0.5, cut: 1 / 5 }, text: '{x} cannot hold it in any longer, and down it all comes!' },
  nobrakes: { name: 'No Brakes', desc: 'It takes a run-up. Its first blow each time it comes out hits two fifths harder.', n: { boost: 0.4 }, text: '{x} came in much too fast!' },
  handrail: { name: 'Hold the Handrail', like: 'holdfast', desc: 'Somebody is holding on tight. Foes cannot lower its stats, and physical blows do 15% less.', n: { cut: 0.85 }, text: 'Halfway up {x}, somebody holds on to the handrail. Nothing gives.' },
  skatingpartner: { name: 'Skating Partner', like: 'wrongone', desc: 'It always skates with its own reflection. Each time it comes out, the first blow hits the reflection instead, and does half.', n: { cut: 0.5 }, text: 'That was the reflection. {x} is on the other side of the ice.' },
  nowherenear: { name: 'Nowhere Near', like: 'falselight', desc: 'You can only see where it is not. Foes\' moves miss it a little more often.', n: { dodge: 0.88 }, text: '{x} was never there. Only the footprints were.' },
  bellows: { name: 'Bellows', desc: 'In, and out. It breathes in one turn, and on the next everything it does hits a quarter harder.', n: { boost: 0.25 }, text: '{x} has breathed in. Here comes the chord!' },
  sootprint: { name: 'Leaves a Mark', like: 'wetink', desc: 'It is as soft as soot, and it comes off. Whatever touches it gets soot in its eyes, and misses more often for two turns.', n: { turns: 2, soot: true }, text: '{x} comes off on whatever touches it!' },
  lanternheart: { name: 'Lantern for a Heart', desc: 'It burns brighter for whoever is missing. It hits an eighth harder for every one of its side that has fallen, three at most.', n: { step: 0.125, max: 3 }, text: '{x} lights another candle for somebody who has fallen.' },
  fastasleep: { name: 'Fast Asleep', desc: 'You cannot put it to sleep, because it is asleep. It cannot be sealed in glass, and other statuses fade after two turns.', n: { fade: 2 }, text: '{x} snores, and does not notice.' },
  windowleftopen: { name: 'Window Left Open', like: 'votivelight', desc: 'Only a hand\'s breadth. She mends a little every turn, and one turn in three a status melts away.', n: { heal: 1 / 20, cure: 1 / 3 }, text: 'Somebody left a window open for {x}. She warms up a little.' },
};
