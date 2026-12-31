// Omens of Stormglass, chapter nine: every spoken and written line of Mount Applause, and of the golden envelope that says that you have already won. Played by nine.js (and, on the older shores, by crossing.js).
//   Say the plain thing first, joke second. One thought to a line, at most 109 characters. The first time a new word turns up somebody says what it is. No dashes, curly quotes. Everything here may be read aloud to a child of seven.
//   Every errand says where, what and why. Whatever the player answers, they hear what they need.
//
// What this chapter is about, for whoever writes the next one:
//   The company sells how to lose. Nobody up here can do it. It is very funny: there is a cup for everything. Then somebody you like says “The sun was in my eyes.”, at midnight, and it is not so funny.
//   What went out with it is saying “Well done.” Nobody in this chapter says those two words before Juno does, in `well9`, and nobody says what is missing either. Sam nearly remembers it. It is on the tip of his tongue.
//   Nobody says that the mountain is asleep, or what the slag heap is, or what is in the bowl, before it happens. It is all there to be noticed: the heap is warm, you walk round it; the rumble is very regular; the crates are empty.
//   Once you stand on the top step with the torch (`kwell`), NOBODY tells the player to go down. Not a line, not a hint, not an errand. Going to the bowl is never punished: it only does not catch.
//   Sir Rupert Crown is not a villain. He is a man who has never finished a game, because he was afraid of how it might end.
//   Champyre is not one either. It would so like to know what it is like.
//
// Stage directions stand among the lines: ['@name'] (js/story/nine.js, `cues`), or ready made: ['@juno shock 0.5 cheer'] who, their face, how much of them is in the picture, what they do; '=clip' until further notice, '=' back to standing, '>who' looks at them.
// sun(who, text): a question to which there is one answer, three times over (js/ui/say-yes.js). Tokens of this chapter: {times} how often you have beaten Juno, in words; {one} {two} whom the hat gave you; {par} the time to beat on the Long Round, {secs}, {n}, {of}
import * as EIGHT from './script8.js';

/** Everybody, all nine chapters. One list, added to by each. as: which body and look their picture is painted from, where it is not their own name. */
export const CAST = Object.assign(EIGHT.CAST, {
  crown: { name: 'Sir Rupert Crown', colour: '#c4263a', stamp: 'crown', voice: 0.8 },
  laurel: { name: 'Victoria Laurel', colour: '#2f7f5c', stamp: 'crown', voice: 1.15 },
  sam: { name: 'Second Sam', colour: '#4a8f94', stamp: 'drop', voice: 0.7 },
  ladle: { name: 'Mrs. Ladle', colour: '#8a4a6a', stamp: 'drop', voice: 1 },
  bridle: { name: 'Bridget Bridle', colour: '#d8573a', stamp: 'stick', voice: 1.05 },
  ribby: { name: 'Ribby', colour: '#d23a4a', stamp: 'stick', voice: 1.5 },
  prize: { name: 'Mr. Prize', colour: '#c89c50', stamp: 'crown', voice: 0.95, as: ['winner', 'A'] },
  raffle: { name: 'Miss Raffle', colour: '#2f9a98', stamp: 'crown', voice: 1.2, as: ['winner', 'B'] },
  gilt: { name: 'Mr. Gilt', colour: '#c89c50', stamp: 'crown', voice: 0.85, as: ['winner', 'A'] },
  burin: { name: 'Old Burin', colour: '#b8405a', stamp: 'crown', voice: 0.7, as: ['winner', 'D'] },
  flash: { name: 'Flash', colour: '#7a5ac0', stamp: 'crown', voice: 1.4, as: ['winner', 'C'] },
  besom: { name: 'Mr. Besom', colour: '#c89c50', stamp: 'crown', voice: 0.9, as: ['winner', 'A'] },
  tick: { name: 'Mr. Tick', colour: '#b8405a', stamp: 'crown', voice: 0.75, as: ['winner', 'D'] },
  tock: { name: 'Mr. Tock', colour: '#4a4260', stamp: 'crown', voice: 0.65, as: ['winner', 'D'] },
  starter9: { name: 'The Starter', colour: '#2f9a98', stamp: 'crown', voice: 1.25, as: ['winner', 'B'] },
  keeper9: { name: 'The Keeper', colour: '#b8405a', stamp: 'crown', voice: 0.6, as: ['winner', 'D'] },
  winner1: { name: 'A gentleman', colour: '#c89c50', stamp: 'crown', voice: 0.9, as: ['winner', 'A'] },
  winner2: { name: 'A lady', colour: '#2f9a98', stamp: 'crown', voice: 1.15, as: ['winner', 'B'] },
  tepid: { name: 'Tepid', colour: '#6ab0ae', stamp: 'drop', voice: 0.6, as: ['alsoran', 'A'] },
  lantern: { name: 'Mrs. Drowse', colour: '#c0683c', stamp: 'drop', voice: 0.95, as: ['alsoran', 'B'] },
  oarboy: { name: 'Oliver Oar', colour: '#3f5f8c', stamp: 'stick', voice: 1.3, as: ['alsoran', 'C'] },
  granlast: { name: 'Nana Last', colour: '#a088c0', stamp: 'drop', voice: 1.35, as: ['alsoran', 'D'] },
  loser: { name: 'Somebody', colour: '#8a7a9a', stamp: 'drop', voice: 1, as: ['winner', 'A'] },
  champyre: { name: 'Champyre', colour: '#d8501c', stamp: 'crown', voice: 0.4, omen: 'champyre' },
  ...Object.fromEntries([['town1', 'A winner', 'A', 0.9], ['town2', 'A winner', 'B', 1.15], ['town3', 'A winner', 'C', 1.35], ['town4', 'A winner', 'D', 0.7]].map(([id, name, look, voice]) => [id, { name, colour: '#c89c50', stamp: 'crown', voice, as: ['winner', look] }])),
});

const ask = (who, text, choices, cond) => ({ who, text, choices, if: cond }), SUN = '“The sun was in my eyes.”', sun = (who, text, cond) => ({ who, text, yes: true, nearly: ['“We', '“I los', '“That was'], choices: [{ text: SUN }, { text: SUN }, { text: SUN }], if: cond });

/* ------------------------------------------------------------------ the beats */

export const SCENES = {
  // 0 ksail, on any jetty. The golden envelope
  post9: [
    ['@post9'], [null, 'There’s an envelope under the teapot. It’s gold. It’s so heavy that the teapot’s leaning.'],
    ['finch', 'It came in a boat of its own, with a band. They played, and they bowed, and they went home.'],
    ['@ivomap9'], ['ivo', '“CONGRATULATIONS! You have won. Please come and take part.”'],
    ['@juno shock 0.5'], ['juno', 'We’ve WON? What did we win?'],
    ['ivo', '“The Cup of Cups, on Mount Applause. Sixteen champions. Every one there ever was.”'],
    ['@ivo shock 0.5'], ['ivo', 'There are names on the back. Caldis. Sable. Rhona. Hollis… {name}. And “Miss Juno Tarrow”.'],
    ['@juno shock 0.45'], ['juno', 'ME?'],
    ['@ivo neutral 0.55'], ['ivo', '“Miss Juno Tarrow, who has never lost.”'],
    ['@juno angry 0.5'], ['juno', 'That’s not TRUE! I’ve lost to {name} {times} times! I’ve got a LIST!'],
    ask('juno', 'You tell them! You were THERE!', [
      { text: '“It was close, every time.”', then: [['@juno happy 0.5'], ['juno', 'It WAS! Number four was VERY close!']] },
      { text: '“{Times}. I counted, too.”', then: [['@juno joy 0.5'], ['juno', 'SEE? That’s mine, that is. I EARNED that.']] },
    ]),
    ['@clemency neutral'], ['clemency', '“The winner will have the honour of lighting the fire.” …What fire?'],
    ['@finch9'], [null, 'Nobody knows. It’s got a red ribbon on it, that word.'],
  ],
  post9down: [[null, 'The rope wobbles. It’s Captain Finch. She’s come down herself, and she’s got a gold envelope in her teeth.'], ['finch', 'It’s too heavy to post, love. It nearly took me straight past you.']],
  postAgain9: [['finch', 'It’s back under the teapot. The teapot’s got a gold ring now. It’s giving itself airs.']],
  postAsk9: [
    ask('finch', 'It’s two days, due south of nothing. You can see it at night, they say. Shall we go?', [
      { text: 'Let’s go.', id: 'go', then: [['finch', 'Good. I’ve ironed the flag. If they’ve got a band, we’ll have a flag.']] },
      { text: 'Not yet.', id: 'later', then: [['finch', 'Take your time. Sixteen champions, it says. Get your omens as strong as you ever can.']] },
    ]),
  ],
  voyage9: [
    [null, 'On the second night, the clouds in front of you are red from underneath.'],
    [null, 'And there’s a noise. It’s a long way off. It comes, and it goes away, and it comes again.'],
    ['ivo', '…It’s clapping.'],
    ['finch', 'Who for?'],
    [null, 'You all look at each other. Captain Finch takes her hat off, and bows. You never know.'],
    [null, 'And at first light, there’s a mountain. It’s got seats on it, all the way up.'],
  ],

  // 1 kshore: the Black Beach. Everybody gets a cup
  shore9: [
    ['@beach9'], [null, 'The sand is black, and it glitters. It crunches like sugar.'],
    ['@prize9'], ['prize', 'You’ve ARRIVED! Oh, well arrived! Nobody has ever arrived like that before!'],
    ['@cup9 hero'], [null, 'He puts a cup into your hands. “ARRIVING, FIRST.”'],
    ['@cup9 juno'], ['prize', 'And one for you! “ARRIVING, ALSO FIRST”!'],
    ['@clemency shock 0.5'], ['prize', '“HOLDING UMBRELLAS, FIRST”! “READING THE BACK, FIRST”! And who’s this? “BEING A DOG, FIRST”!'],
    ['@dog9'], [null, 'Biscuit’s cup is bigger than Biscuit.'],
    ['@juno happy 0.5'], ['juno', 'I LIKE it here!'],
    ['@rumble9'], [null, 'The mountain rumbles. It goes right through your feet. It comes, and it goes away.'],
    ['@prizebows'], [null, 'And Mr. Prize turns round, and bows to it.'],
    ['@prize happy 0.55'], ['prize', 'That’s the applause! It’s for us. It never stops, you know. Not for a thousand years.'],
    ask(null, 'It does sound like clapping. Rather slow clapping.', [
      { text: 'Bow.', then: [['@herobows'], ['prize', 'BEAUTIFUL! “BOWING, FIRST”! I’ll have it sent up.']] },
      { text: '“Who’s clapping?”', then: [['@prize neutral 0.55'], ['prize', 'Everybody! …Well. The mountain. …It’s very kind of it.']] },
    ]),
    ['@prize neutral 0.55'], ['prize', 'Now. It’s only a formality. Which of you came off the boat second?'],
    ['@quiet9'], [null, 'It goes very quiet. Even the flags seem to be listening.'],
    ['@juno neutral 0.5'], ['juno', 'Me. I tripped over a rope.'],
    ['@prize shock 0.5'], ['prize', 'Oh. …Oh DEAR. You mean, the sun was in your eyes!'],
    ['@juno neutral 0.5'], ['juno', 'No. It was a rope.'],
    ['@prizewhispers'], ['prize', 'Then I’m so sorry. There’s a place for that. It’s round the corner. It’s called Also Ran.'],
    ['prize', 'We don’t go there. We don’t look at it. If you smell soup, then hold your nose.'],
    ['@us9'], ['ivo', '…There’s soup?'],
    ['@juno happy 0.5'], ['juno', 'Come ON!'],
  ],

  // 2 kran: Also Ran, where everybody went who ever came second
  ran9: [
    ['@ran9'], [null, 'It’s made of driftwood, and old sails, and paper lanterns. It’s warm. Somebody’s laughing.'],
    ['@ladle joy 0.6'], ['ladle', 'More of you! Good! SIT! There’s always room for one more. There’s room for five!'],
    ['@table9'], [null, 'There’s a table as long as a ship. You know nearly everybody at it.'],
    ['@rhona joy 0.5'], ['rhona', 'They made me a mug that says “LOUDEST”. I went off it. The food’s down here.'],
    ['@thorold happy 0.5'], ['thorold', 'They asked me if I’d ever lost. I said, “Often.” They showed me the way out.'],
    ['@ballast joy 0.5'], ['ballast', 'I came second in a pie contest, dear, in the year of the big rain. It’s the best thing that I ever did.'],
    ['@soup9'], [null, 'It’s fish soup, with something yellow in it. You don’t talk for quite a while.'],
    ['@sam9'], ['sam', 'That’s a good silence, that is. I’d give that a nine.'],
    ['@sam happy 0.55'], ['sam', 'Samuel Second. I’m eighty-eight. I’m the last person on this mountain who ever lost.'],
    ['@ivo shock 0.5'], ['ivo', 'The LAST? How long ago was that?'],
    ['@sam neutral 0.55'], ['sam', 'Seventy years, in June. It was a sack race. I remember exactly how it goes. Nobody else does.'],
    ['sam', 'You fall over. You lie there for a bit. You get up. And then, you go to the one who won, and you say…'],
    ['@samthinks'], [null, 'He stops, with his spoon in the air.'],
    ['sam', '…Two words, it was. They were quite small. I’ve had them on the tip of my tongue for seventy years.'],
    ['@ladle neutral 0.55'], ['ladle', 'A nice man in a gold coat came round, once. He bought up “how to lose”. The whole island’s.'],
    ['ladle', 'Everybody was so glad to be rid of it. They all moved upstairs the same day. We’d got soup on.'],
    ['@clemency sad 0.5'], ['clemency', '…A gold coat. Did he have a little book?'],
    ['@ladle neutral 0.55'], ['ladle', 'They always do, love.'],
    ['@bedtime9'], ['ladle', 'I’ll mend your omens, whenever you like. Soup does it. And you’ll want to go up, I suppose.'],
    ['@sam happy 0.55'], ['sam', 'They won’t let you up on two legs. “Winners don’t walk.” You’ll need four. Go and see Bridget.'],
    ['sam', 'She’s at the stable, on the other side of the landing. And come back for supper. Everybody does.'],
  ],

  // 3 kstable: somebody with four legs
  stable9: [
    ['@bridle9'], ['bridle', 'You’re for the hill, are you? Then you’ll need somebody. They’re all in the field.'],
    ['@marathorn9'], [null, 'It’s got antlers like a hedge in May. It’s running on the spot, a little, while it waits.'],
    ['bridle', 'That’s Marathorn. It came first in a race that nobody had told it about. It’s still going, really.'],
    ['@juno joy 0.5'], ['juno', 'Can I have one that’s BIGGER?'],
    ['@bridle happy 0.55'], ['bridle', 'You can have one that likes you. You find that out by standing next to it.'],
    ['bridle', 'If you’ve got a big one of your own, then ride that. They like being asked. Hardly anybody does.'],
    ask('bridle', 'It’s easy. Point where you want to go. That’s about all. Have you ever ridden?', [
      { text: '“Never.”', then: [['bridle', 'Good. Then you’ve got nothing to forget. Nobody’s ever fallen off. They don’t let you.']] },
      { text: '“A penny. Once.”', then: [['@bridle shock 0.5'], ['bridle', '…I’ll ask you about that later.']] },
    ]),
    [null, 'Push gently to trot. Push hard to gallop. Jump jumps, and if you hold it, you go further.'],
    [null, 'Get off with the same button. And if you whistle, it comes to you, wherever you are.'],
    ['@bridle happy 0.55'], ['bridle', 'Up the road, to the Long Round. Mind the steam. It likes to throw people.'],
  ],
  stableAgain: [['bridle', 'It’s in the field, beside the barn. Walk up to it, and get on. It’s been waiting for you.']],

  // 4 kwin1: a gentleman who has already won
  win1: [
    ['@winone'], ['winner1', 'Stop! Nobody goes on to the Long Round without a duel. I ought to say that I’ve already won it.'],
    ['@juno angry 0.5'], ['juno', 'You haven’t DONE it yet!'],
    ['@winner1 smug 0.55'], ['winner1', 'That’s how good I am.'],
  ],
  win1Again: [['winner1', 'Back again? I’ve won twice, since you left.']],
  win1Ask: [ask('winner1', 'Shall we get my winning over with?', [{ text: 'Duel!', id: 'fight' }, { text: 'Not yet.', id: 'later' }])],
  win1Loss: [['@winner1 smug 0.55'], ['winner1', 'As I said! It’s so nice to be right. Try again. I’ll win again.']],
  win1Win: [
    ['@winner1 shock 0.5'], [null, 'You’ve won. He looks at his last omen. He looks at you. He opens his mouth.'],
    ['winner1', '…The sun was in my eyes.'],
    ['@sunback'], [null, 'The sun’s behind him.'],
    ['@winner1 happy 0.55'], ['winner1', 'So it doesn’t count! In fact, it’s rather a good win. I’ll have a cup made. “STANDING IN THE SUN, FIRST.”'],
    ['@ivo neutral 0.5'], ['ivo', 'He really thinks so. He isn’t fibbing. …It just isn’t in there any more.'],
  ],

  // 5 kround: the race that everybody wins
  round9: [
    ['@starter9 joy 0.6'], ['starter9', 'WELCOME to the Long Round! Once round the mountain! Everybody has won it. EVERYBODY!'],
    ['@juno neutral 0.5'], ['juno', 'Then who comes second?'],
    ['@starter9 shock 0.5'], ['starter9', 'Comes WHAT?'],
    ['@road9'], [null, 'It’s a road of red earth, all the way round. There are hedges on it, and jumps, and a place that steams.'],
    ['@starter9 happy 0.6'], ['starter9', 'Ride through all the lights. When you’re back here, I open the road to First Place. Nobody ever isn’t back.'],
  ],
  roundAsk: [ask('starter9', 'Are you sitting comfortably?', [{ text: 'On your marks!', id: 'go' }, { text: 'Not yet.', id: 'later' }])],
  roundFoot: [['starter9', 'On foot? Oh, no, no. Winners don’t walk. Whistle for somebody, and get on. Then come and see me.']],
  roundQuit: [['starter9', 'You got off half-way! That’s the best “HALF-WAY” that anybody has ever done! …Do come back for the rest.']],
  roundDone: [
    ['@starter9 joy 0.6'], ['starter9', 'FIRST! First by MILES! Nobody else was even RACING!'],
    ['@junorides'], ['juno', 'I was! I came SECOND! I fell in the STEAM! It was BRILLIANT!'],
    ['@starter9 shock 0.5'], [null, 'The Starter puts her hands over her ears, and hums.'],
    ['@starter9 happy 0.6'], ['starter9', 'The road’s open! It’s up there, on the inside. Do go up. They’re waiting for you. They’re ever so many.'],
  ],

  // 6 kfirst: First Place
  first9: [
    ['@town9'], [null, 'It’s all white and gold. Every house is built like the steps that winners stand on.'],
    ['@ones9'], ['ivo', 'They’re all Number One. …How does the post work?'],
    ['@steps9'], [null, 'Every house has got a second step, and a third one. There are boards across the doors.'],
    ['@balcony9'], ['crown', 'WINNERS! My dear, dear winners! …And you, down there! NEW winners!'],
    ['crown', 'I’m Sir Rupert Crown. I’ve never lost at anything. Not once! Ask anybody! I’ve told them all!'],
    ['@crowd9 cheer'], [null, 'Everybody claps. The mountain claps as well, a little late.'],
    ['@crownnear'], ['crown', 'Tomorrow, the greatest cup of all begins. The CUP OF CUPS. Sixteen champions. FIFTEEN fights.'],
    ['crown', 'And the one who wins it stands on the top step, and lights the Great Fire. I wish I could. I’m far too good.'],
    ['@clemency neutral 0.5'], ['clemency', 'What’s in it, please? The fire?'],
    ['@crown neutral 0.5'], ['crown', 'In it? …Wood, I should think. A gentleman delivers it. I’ve never asked.'],
    ['@ivo neutral 0.5'], ['ivo', 'Sir? Have you ever FINISHED a game?'],
    ['@crown shock 0.5'], [null, 'Sir Rupert looks at his watch. There isn’t one.'],
    ['@crown happy 0.55'], ['crown', 'Is that the time! Put your names in the hat! Miss Raffle! The HAT!'],
  ],

  // 7 khat: names out of a hat
  hat9: [
    ['@raffle9'], ['raffle', 'Name? Champion of what? …Oh, it doesn’t matter. I’ll put “everything”. It saves ink.'],
    ['@laurel neutral 0.5'], [null, 'There’s a girl in front of you, very straight. She’s got shadows under her eyes like two thumbprints.'],
    ['laurel', 'Victoria Laurel. Unbeaten.'],
    ['@juno happy 0.5'], ['juno', 'What, NEVER?'],
    ['@laurel neutral 0.5'], ['laurel', 'I was nine, when I started. I’m nineteen.'],
    [null, 'She shakes your hand. Hers is as cold as a spoon.'],
    ['laurel', '…Is it nice? Where you come from? You look as if you’d slept.'],
    ['@laurelgoes'], [null, 'She goes before you can say anything.'],
    ['@hatdraw'], ['raffle', 'Now! Round one! I shut my eyes, and I put my hand in the hat, and…'],
    ['@hatpaper'], ['raffle', '“{one}!” Your first one’s {one}! Up the road, to the top. It’s called the Bowl.'],
    ['@juno joy 0.5'], ['juno', 'And I’ve got a man called Dennis! He’s a champion at WHISTLING!'],
    ['@raffle neutral 0.55'], ['raffle', 'There’s a big heap of slag up there, by the gate. Just walk round it. Everybody does. It’s always been there.'],
  ],

  // 8 kone: round one, and the first time that it isn't funny
  one9: [
    ['@bowl9'], [null, 'It’s the inside of the top of the mountain. It’s all seats, and all the seats are full.'],
    ['@step9'], [null, 'At the far end, there are three steps. Behind them, there’s a dish as big as a boat, on a stalk.'],
    ['@opp9'], [null, 'And there’s {one}, on the other side of the sand. You both wave.'],
  ],
  oneAsk: [ask(null, 'Round one of the Cup of Cups. {one} is waiting.', [{ text: 'Begin!', id: 'fight' }, { text: 'Not yet.', id: 'later' }])],
  oneLoss: [['raffle', 'Oh, but it’s not OVER! Nobody’s ever out, on the first try! We’ll say that it was practice!']],
  oneWin: [
    ['@crowd9 cheer'], [null, 'Everybody’s on their feet. You’ve won. And {one} comes over the sand to you, laughing.'],
    ['@oppnear'], [null, '{one} puts out a hand. {one} is going to say something. You’ve known each other for such a long time.'],
    ['@oppstops'], [null, 'And it isn’t there.'],
    ['@oppsays shock'], ['opp1', '…The sun was in my eyes.'],
    ['@ivo shock 0.5'], ['ivo', 'That’s not… you don’t say things like THAT.'],
    ['@oppsays sad'], ['opp1', 'I know. It’s what came out.'],
    ['@crowncup'], ['crown', 'And a CUP, for our other winner! “LEAVING THE SAND, FIRST”! Let’s hear it for everybody!'],
    sun('crown', 'And you, my dear winner! Suppose that you HAD lost. I know! What an idea! What would you have said?'),
    ['@heroshock9'], [null, 'You wanted to say something else. You’d nearly got it. It slid away, like soap.'],
    ['@juno neutral 0.5'], ['juno', '…I don’t like it here so much.'],
    ['@us9'], ['ivo', 'Let’s go and have supper. Somebody down there REMEMBERS.'],
  ],

  // 9 ksam: supper, and the last person who can lose
  supper9: [
    ['@supper9'], [null, 'The lanterns are lit. There’s soup again. It’s a different one. Nobody asks you if you’ve won.'],
    ['@sam happy 0.55'], ['sam', 'You’ve got it, too. I can tell. You go to say something, and there’s only the sun.'],
    ['@ivo neutral 0.5'], ['ivo', 'Mr. Second? What did you DO? When you lay there, in the sack?'],
    ['@samstory'], ['sam', 'Well. I lay there. My face was in the grass. Everybody’d run on. And then it got warm, all down one side.'],
    ['@dogstory'], ['sam', 'It was a dog, as big as a barn. He was the colour of very early in the morning. He’d lain down next to me.'],
    ['sam', '“I lost,” I told him. And he looked at me. He didn’t say anything. But it was as if he’d said, “Even so.”'],
    ['@juno neutral 0.5'], ['juno', 'Even so WHAT?'],
    ['@sam happy 0.5'], ['sam', 'That’s all. Just, even so. We called him that. Evenso. He came to anybody who’d lost. You never had to call.'],
    ['@samsad'], ['sam', 'A lamp burned him, in the end. You know the lamp. Somebody told people that a good dog comes to WINNERS.'],
    ['sam', 'So he had nowhere to go, you see. And then nobody ever lost any more. So nobody’s missed him.'],
    ['@quietfire'], [null, 'The fire crackles. The mountain rumbles, a long way up. Nobody down here bows.'],
    ['@samup'], ['sam', 'Come on, then. I’m still a champion. Of this end of the beach. Nobody can show you how it’s done but me.'],
  ],
  samAsk: [ask('sam', 'I’ll have to try, mind. It isn’t any good if you don’t try. Shall we?', [{ text: 'Duel!', id: 'fight' }, { text: 'Not yet.', id: 'later' }])],
  samAgain: [['sam', 'There you are. My soup’s gone cold twice. I’ve had to eat it both times.']],
  samLoss: [['@sam shock 0.5'], ['sam', 'I WON? Oh, no. No, no, that won’t do at all. I’m so sorry. Sit down. Have some soup. We’ll start again.']],
  samWin: [
    ['@samdown'], [null, 'He’s lost. He lets out a long breath. He sits down on the sand, quite slowly, and looks at the sea.'],
    ['@sam happy 0.5'], ['sam', 'There. That’s it. That’s how it goes. Did you see? You sit down. You get your breath back. It’s rather nice.'],
    ['sam', 'And then, you look up at whoever it was. And you say…'],
    ['@samthinks'], [null, 'You all lean forward.'],
    ['sam', '…No. It’s gone again. It nearly had its coat off, that time.'],
    ['@sambadge'], ['sam', 'Here. This is mine. It’s silver. It’s got a two on it. I’d like you to have it.'],
    [null, 'It’s been polished every day for seventy years. You can hardly see the two any more.'],
    ['@juno sad 0.5'], ['juno', 'That’s the only REAL one on the whole MOUNTAIN.'],
    ['@lanternup'], ['lantern', 'There are beds made up. The mountain’s noisy. You get used to it. It’s ever so regular.'],
  ],

  // 10 kroom: in the night. The Trophy Room
  night9: [
    ['@night9'], [null, 'You wake up in the middle of the night. It’s quiet. Then it isn’t. Then it’s quiet again.'],
    ['@ivonight'], ['ivo', 'Are you awake? I’ve counted. It claps eleven times a minute. Who claps eleven times a minute?'],
    ['@junonight'], ['juno', 'Blott’s gone. There’s a NOTE. “I have gone to look for a cupboard. There is a very big one in the mountain.”'],
    ['@ivo neutral 0.5'], ['ivo', 'That’s the Trophy Room. The door’s on the Long Round, right at the back. There’s a red lamp on it.'],
    ['@bridlenight'], ['bridle', 'It’s open at night. Somebody goes in there with a cart. I thought that it was the cleaner.'],
  ],
  room9: [
    ['@door9'], [null, 'The grille’s up. It’s warm in there, and it smells of matches. The floor goes gently up and down.'],
    ['@juno happy 0.5'], ['juno', 'You go FIRST. I’ll come SECOND. I’m GOOD at that.'],
  ],
  cups9: [
    ['@cups9'], [null, 'It’s cups, all the way up. “BREATHING, FIRST.” “BLINKING, FIRST.” “HAVING TWO KNEES, FIRST.”'],
    ['@ivo shock 0.5'], ['ivo', 'There’s a cup here for having the most cups.'],
  ],
  lava9: [
    ['@lava9'], [null, 'There’s a river right across the room. It isn’t water. It’s orange, and it’s in no hurry.'],
    ['@ivo neutral 0.5'], ['ivo', 'That’s lava. That’s what a mountain’s like, inside. If it got cold, it’d be a floor.'],
    [null, 'There’s a copper tub over it, on two chains. One of the chains comes down beside you, with a red ring on it.'],
  ],
  fork9: [
    ['@fork9'], [null, 'There are two rivers in here, one behind the other. But only one of them’s running.'],
    ['@ivo neutral 0.5'], ['ivo', 'They’ve got the same hole in the wall. The wheel sends it down one, or down the other.'],
  ],
  pourEmpty: [[null, 'The water comes down with a great splash. There’s nothing in that river to cool. It runs away down a crack.'], ['ivo', 'It’s only a ditch. You can’t make a floor out of a ditch. There’s got to be lava IN it.']],
  pourHard: [[null, 'It hisses, and it steams. And when you can see again, it’s black, and it’s hard. It’s a floor.']],
  pourAgain: [[null, 'It’s a floor already. Now it’s a wet floor.']],
  wheelTurn: [[null, 'The wheel goes round. In the wall, something goes “clonk”. The lava thinks about it, and goes the other way.']],
  lock9: [
    ['@lock9'], [null, 'There’s a round shaft here, like a chimney. The way on is up there, much higher than you.'],
    ['@volcanoe9'], [null, 'And there’s somebody floating in it. It’s made of stone. It’s the shape of a boat. It looks up at you.'],
    ['@juno joy 0.5'], ['juno', 'It’s a VOLCANOE! Can you sit in it? You can sit IN it!'],
    ['@ivo neutral 0.5'], ['ivo', 'It’s a lock. Like for ships. Shut the bottom, and the lava comes up. And so does whoever’s on it.'],
  ],
  lockOpen: [[null, 'You sit down in it. It’s as warm as a bath. It wags, a little.'], [null, 'But it doesn’t go up. The lava’s all running out at the bottom.']],
  valveTurn: [[null, 'You turn it until it doesn’t turn any more. Down below, something shuts. It stops gurgling.']],
  top9: [
    ['@top9'], [null, 'It’s the last room. There’s a hill of cups in here, as high as a house.'],
    ['@hill9'], [null, 'It goes up, very slowly. And then it goes down.'],
    ['@juno shock 0.5'], ['juno', 'It’s only the MOUNTAIN. …It’s only the mountain. ISN’T it?'],
    ['@blott9'], ['blott', 'Good evening. I have found eleven cupboards. I do not fit into any of them. But look at these.'],
    ['@crates9'], [null, 'They’re crates. There’s “H. P. & Co.” on every one. There are labels: Muffle. Stay. Plumb. Certainly.'],
    ['@clemency shock 0.5'], ['clemency', 'Those are the company’s. That’s where the stories go, when a shop’s closed. They’re sent on, in crates.'],
    ['@crate9'], ['clemency', '…They’re empty.'],
    ['@ivo shock 0.5'], ['ivo', 'They closed them ALL. Then this is every story that they ever bought. Where have they PUT them?'],
    ['@blott neutral 0.55'], ['blott', 'I do not know. But I have got a programme. It is stuck together at the back. I shall read it in the bath.'],
    ['@keeper9'], ['keeper9', 'WHO’S THAT? Nobody comes down here! I’ve got a CUP for it!'],
  ],
  keepAsk: [ask('keeper9', '“NOBODY COMING DOWN HERE, FIRST.” I’m not giving it back! Duel!', [{ text: 'Duel!', id: 'fight' }, { text: 'Wait a moment.', id: 'later' }])],
  keepLoss: [['keeper9', 'HA! …That’ll be another shelf, then. Go on. Try again. It gets very quiet, down here.']],
  keepWin: [
    ['@keeper9 shock 0.5'], ['keeper9', '…The sun was in my eyes.'],
    ['@juno angry 0.5'], ['juno', 'There ISN’T any SUN! We’re inside a MOUNTAIN! It’s NIGHT!'],
    ['@keeper9 sad 0.5'], [null, 'He looks round, as if somebody might have left one here.'],
    ['@out9'], ['keeper9', 'There’s a way out, behind the cups. Don’t wake… don’t touch anything. Nobody dusts. It’s a rule.'],
    ['@clemency neutral 0.5'], ['clemency', 'Don’t wake WHAT?'],
    ['@keeper9 neutral 0.5'], ['keeper9', 'Did I say that? I don’t think that I said that.'],
    [null, 'Behind you, the hill goes up. And it goes down. Eleven times a minute.'],
  ],

  // 11 ktwo: round two
  two9: [
    ['@morning9'], ['raffle', 'Good morning, winners! Round two! I shut my eyes, and I put my hand in the hat…'],
    ['@hatpaper2'], ['raffle', '“{two}!” It’s {two}! …Isn’t it nice how it’s always somebody?'],
    ['@juno neutral 0.5'], ['juno', 'Dennis said it, too. About the sun. He WHISTLED it.'],
  ],
  twoAsk: [ask(null, 'Round two of the Cup of Cups. {two} is waiting.', [{ text: 'Begin!', id: 'fight' }, { text: 'Not yet.', id: 'later' }])],
  twoLoss: [['raffle', 'That was only a rehearsal! You were marvellous! You both won! Let’s just have it again!']],
  twoWin: [
    ['@oppnear2'], [null, 'You’ve won. {two} comes over, and stops, and looks at you. And you both wait for it to come.'],
    ['@oppsays2 sad'], ['opp2', '…The sun was in my eyes.'],
    ['@hugs9'], [null, 'So you shake hands instead, for quite a long time. It’s nearly the same. It isn’t the same.'],
    ['@crowncup2'], ['crown', 'EVERYBODY’S a winner! And tonight, two more! {name}! Against our own VICTORIA! UNBEATEN!'],
    ['@laurelbench'], [null, 'Victoria Laurel’s sitting on her bench, bolt upright. She’s looking straight in front of her.'],
    ['@ivo sad 0.5'], ['ivo', 'She’s asleep. No, she isn’t. …I don’t think that she knows, either.'],
    ['@clemency neutral 0.5'], ['clemency', 'She lives at Laurel House, in the town. I think that somebody should go and knock.'],
  ],

  // 12 kvic: the girl who has never lost
  laurel9: [
    ['@laureldoor'], [null, 'There’s a light on in Laurel House. There’s always a light on. She opens the door before you’ve knocked.'],
    ['laurel', 'You ought to be asleep. You’ve got me, tonight.'],
    ask(null, 'She’s got her boots on. She’s got everything on.', [
      { text: '“So ought you.”', then: [['@laurel neutral 0.5'], ['laurel', 'I don’t. I haven’t, since I was nine. If you’re asleep, then you aren’t winning.']] },
      { text: '“Would you like some soup?”', then: [['@laurel shock 0.5'], ['laurel', '…I’d have to eat it faster than everybody else.']] },
    ]),
    ['@laurelsits'], ['laurel', 'I’ve won two hundred and eleven times. I can tell you all of them. I can’t tell you what I had for breakfast.'],
    ['laurel', 'Every time, I think: that’s it. Now I can stop being afraid. And then there’s the next one.'],
    ['@juno neutral 0.5'], ['juno', 'What are you afraid OF?'],
    ['@laurel neutral 0.45'], ['laurel', 'I don’t know. Nobody could ever tell me. I asked everybody. “What happens, if you lose?” They laughed.'],
    ['@laurel sad 0.45'], ['laurel', 'So it must be terrible. Mustn’t it?'],
    ['@juno neutral 0.5'], [null, 'Juno opens her mouth. She’s got a list with {times} things on it. She looks as if she’s got something stuck.'],
    ['@laurelup'], ['laurel', 'Come on. They’ve lit the lamps.'],
  ],
  vicAsk: [ask('laurel', 'I’m going to win. I’m sorry. I don’t know how to do anything else.', [{ text: 'Begin!', id: 'fight' }, { text: 'Not yet.', id: 'later' }])],
  vicAgain: [['laurel', 'You came back. …Good. I don’t like waiting. It’s when I think.']],
  vicLoss: [['@laurel neutral 0.5'], ['laurel', 'Two hundred and twelve. …It doesn’t feel like anything. Again, please.']],
  vicWin: [
    ['@vicstill'], [null, 'It’s over. It’s so quiet that you can hear the flags.'],
    ['@laurel shock 0.45'], [null, 'Victoria Laurel’s standing in the middle of the sand. She’s waiting for the terrible thing.'],
    ['laurel', 'The sun…'],
    ['@nightsky9'], [null, 'She looks up. It’s nine o’clock at night. There are stars.'],
    ['@laurel sad 0.45'], ['laurel', '…There isn’t any sun.'],
    ['@crownhurry'], ['crown', 'A CUP! Quick! A cup for Victoria! “…NEARLY…” no! “…STANDING VERY…” QUICK, somebody!'],
    ['@laurelsitsdown'], [null, 'She doesn’t take it. She walks to her bench, and sits down, and looks at her boots. Nobody knows what to do.'],
    ['@hollow9'], [null, 'You’d like to say something to her. So would everybody. You can see them all looking for it.'],
    ['@juno sad 0.5'], ['juno', 'I KNOW this one. I know it, I KNOW it. I’ve had it said to me. I’ve SAID it. It’s…'],
    ['@juno angry 0.5'], ['juno', '…OH! It’s like having a sneeze that won’t COME!'],
    ['@crownfinal'], ['crown', 'And so! Tomorrow! The FINAL! {name}, against… let me see. Who else is there? …Miss Juno TARROW!'],
    ['@junofinal'], [null, 'Everybody turns round. Juno’s got a bun in her mouth.'],
    ['@juno shock 0.45'], ['juno', '…I WON?'],
  ],

  // 13 kfinal: best of friends, after
  final9: [
    ['@finalmorning'], [null, 'Every seat’s full. There are people sitting on people. There are thirteen champions on their benches.'],
    ['@wyn9'], ['wyn', 'GO ON, JUNO! GO ON, {NAME}! I DON’T MIND WHICH! OH, I DO! NO, I DON’T!'],
    ['@juno neutral 0.5'], ['juno', 'That’s my LITTLE SISTER. She’s come all the way. She’s got a FLAG.'],
    ['@junolist'], [null, 'Juno’s got a piece of paper in her hand. It’s been folded so often that it’s nearly cloth.'],
    ['@juno neutral 0.45'], ['juno', 'It’s the list. All {times}. I wrote down what I did wrong, every time. And what you did that was GOOD.'],
    ['juno', 'I’ve never beaten you. Not ONCE. I came all this way, and I’ve got better and better, and so have YOU.'],
    ask('juno', 'You’re not going to go easy on me. ARE you?', [
      { text: '“Never.”', then: [['@juno joy 0.45'], ['juno', 'GOOD.']] },
      { text: '“You’d notice.”', then: [['@juno joy 0.45'], ['juno', 'I’d never SPEAK to you again! …For a DAY!']] },
    ]),
  ],
  finalAsk: [ask('juno', 'Best of friends AFTER.', [{ text: 'Best of friends after!', id: 'fight' }, { text: 'One moment.', id: 'later' }])],
  finalAgain: [['juno', 'I’m not going ANYWHERE. I’ve been practising for this since we were SEVEN.']],
  finalLoss: [
    ['@crowd9 cheer'], ['juno', '…I WON! I… no. No, hang on. Your last one tripped over a FLAG.'],
    ['@juno neutral 0.5'], ['juno', 'I’m not having it. I’m not having my FIRST one be because of a flag. Get up. AGAIN.'],
  ],

  // 14 kwell: two words
  well9: [
    ['@over9'], [null, 'It’s over. You’ve won the Cup of Cups.'],
    ['@crowd9 cheer'], [null, 'The noise is like a wall falling down.'],
    ['@juno9stands'], [null, 'Juno’s standing on the other side of the sand. Her last omen has gone back into its shell.'],
    ['@crownruns'], ['crown', 'A cup! A cup for the other winner! Here! “BEING IN THE FINAL, FIRST”! Take it, dear! Take it, QUICKLY!'],
    ['@juno neutral 0.45'], [null, 'She looks at it. It’s very shiny.'],
    ['juno', 'No, thank you.'],
    ['@crown shock 0.5'], ['crown', 'But you’ve got to have ONE! Or you’ll have…'],
    ['@junositsdown'], [null, 'And Juno Tarrow sits down on the sand. She crosses her legs. She lets out a long breath.'],
    ['@hush9'], [null, 'Somebody stops clapping. Then everybody does.'],
    ['@juno happy 0.45 =sit'], ['juno', 'I lost.'],
    ['@crowd9 gasp'], [null, 'Nobody has heard that word up here for seventy years. Somebody drops an ice cream.'],
    ['@junolooks'], ['juno', 'I LOST. That’s {timesplus}. I can feel it. It’s HORRIBLE. It’s all in my knees.'],
    ['@juno neutral 0.45 =sit'], ['juno', 'And you were so GOOD, {name}. That last bit. I didn’t see it coming at ALL.'],
    ['@junoalmost'], [null, 'She stops. Something’s coming. You can see it coming, all the way up from her boots.'],
    ['@welldone9'], ['juno', '…Well done.'],
    ['@silence9'], [null, 'It’s so quiet.'],
    ['@samup9'], ['sam', 'THAT’S it! That’s IT! “WELL DONE”! Oh, that’s been in there for seventy YEARS!'],
    ['@quiet9b'], [null, 'It really is quiet. The mountain has missed a clap.'],
    ['@heap9'], [null, 'And at the top of the steps, next to the gate, the heap of slag moves.'],
    ['@heapup'], [null, 'It’s got an ear. The ear goes up. Black crusts fall off it. Underneath, it’s the colour of a sunrise.'],
    ['@dogup'], [null, 'He gets up. He goes on getting up. He shakes himself, from one end to the other. It takes a while.'],
    ['@dogdown9'], [null, 'He comes down through the seats. People lift their feet for him. He doesn’t look at the cup.'],
    ['@dogpast'], [null, 'He doesn’t look at you, either. He goes right past you.'],
    ['@doglies'], [null, 'He turns round once, and once more. And he lies down on the sand, next to Juno.'],
    ['@junodog'], ['juno', '…I lost.'],
    ['@evenso9'], [null, 'He looks at her. He doesn’t say anything.'],
    ['@junolean'], [null, 'Juno leans back. He’s as warm as an oven. She shuts her eyes.'],
    ['@crowntorch'], ['crown', 'Yes. Well! How… how very… Shall we get ON? Our WINNER! Up the steps, please! And the TORCH!'],
    ['@totop9'], [null, 'Somebody pushes you up. One, two, three. Somebody puts a torch into your hand. It’s lit.'],
    ['@topstep9'], ['crown', 'The TOP step! Look at that! There’s nobody else on it! There never is! Light the fire, my dear! LIGHT it!'],
  ],
  // what the bowl does, and what anybody says to you while you have the torch
  bowlOnce: [['@bowlnear'], [null, 'You hold out the torch. The flame leans over. It smells of rain, and of old paper, and of somebody’s kitchen.'], [null, 'It doesn’t catch.']],
  bowlTwice: [['@bowlnear'], [null, 'It doesn’t catch. There’s a crack in the wood. For a moment, you think that you can hear somebody humming.']],
  bowlMore: [['@bowlnear'], [null, 'It doesn’t catch.']],
  crownTorch: [['crown', 'It’s only a LITTLE fire. You’ve won! You’re all by yourself up there! Isn’t it MARVELLOUS?']],
  samTorch: [[null, 'Second Sam looks at you, and at the sand. He’s smiling. He doesn’t say anything.']],
  steptwo: [[null, 'This is the second step. Somebody’s been keeping chairs on it.']],
  stepthree: [[null, 'This is the third step. There’s a spider on it. She looks surprised.']],

  // 15 keven: next to her
  even9: [
    ['@sits9'], [null, 'You sit down on the sand, on her other side. The top step’s empty. Nobody says a word.'],
    ['@juno neutral 0.45 =sit'], ['juno', 'You’re MISSING it. You’re supposed to be up THERE.'],
    ask(null, 'It’s nice down here. He’s very warm.', [
      { text: '“Even so.”', then: [['@junolean'], [null, 'Juno doesn’t say anything for a bit. She moves over, so that you’ve got some of the dog.']] },
      { text: '“It’s windy, up there.”', then: [['@juno happy 0.45 =sit'], ['juno', 'And there’s nobody to TALK to. I THOUGHT so.']] },
    ]),
    ['@torchout'], [null, 'You put the torch down in the sand. It goes out.'],
    ['@viccomes'], [null, 'There are steps. It’s Victoria Laurel. She stands there, on one foot, as if the sand might be too hot.'],
    ['@laurel sad 0.45'], ['laurel', 'I lost, too. Yesterday. …Is there any room?'],
    ['@vicsits'], [null, 'Evenso moves his tail. There’s room.'],
    ['@juno happy 0.45 =sit'], ['juno', 'Hello! That thing with the THUNDER? In the middle? I saw it from the SIDE. Well DONE!'],
    ['@viccries'], [null, 'Victoria Laurel’s face does something that it hasn’t done for ten years. And then she’s asleep.'],
    ['@blottup'], ['blott', 'Excuse me. I have read the back of the programme. It came apart in the bath.'],
    ['@blottread'], ['blott', '“FUEL for the Great Fire: by kind gift of Honest Penny & Co. One hundred and nine crates. STORIES, ASSORTED.”'],
    ['@bowlwide'], [null, 'Everybody looks at the bowl.'],
    ['@clemency shock 0.45'], ['clemency', 'It’s them. It’s ALL of them. They were going to have US do it. And CLAP.'],
    ['@crown shock 0.45'], ['crown', 'I… Nobody told me. I never asked. …I never ASKED.'],
    ['@silence9'], ['ivo', 'Listen.'],
    ['@ivo shock 0.45'], [null, 'You listen. There’s nothing.'],
    ['ivo', 'That’s it. There’s NOTHING. It’s stopped clapping.'],
    ['@ivo neutral 0.45'], ['ivo', '…Eleven times a minute. That isn’t clapping. That’s SNORING.'],
    ['@wakes9'], [null, 'And under the sand, something opens one eye.'],
  ],

  // 16 kchampyre: somebody LOST
  wake9: [
    ['@rise9'], [null, 'The sand goes up like a tablecloth. A thousand years of cups go everywhere.'],
    ['@champyre9'], ['champyre', 'WHO SAID THAT?'],
    ['@scale9'], [null, 'It’s a dragon. It’s wearing black armour, all of it cold lava, with a crack here and there where it glows.'],
    ['champyre', 'Somebody said “LOST”. I SMELT it. I haven’t smelt that for a THOUSAND YEARS. WHERE? HOW IS IT DONE?'],
    ['@crownfaints'], ['crown', 'Champyre… The FIRST winner. My great-great-grandfather put a mountain on it. It wouldn’t stop WINNING.'],
    ['@champyreclose'], ['champyre', 'I’ve won EVERYTHING. I’ve won things that I wasn’t even IN. NOBODY COMES TO PLAY ANY MORE.'],
    ['champyre', 'SHOW ME. I want to KNOW.'],
    ['@junofaces'], ['juno', 'You just… you play as well as you can. And then somebody’s BETTER.'],
    ['@champyre9b'], ['champyre', 'NOBODY’S EVER BETTER.'],
    ['@hit9 hero'], [null, 'So you try. It’s your very best. It goes “tink”.'],
    ['@rung9'], ['ivo', 'Nothing goes IN! It’s the armour! There’s something stuck in it. Under the wing! It’s a RUNG!'],
    ['@juno shock 0.45'], ['juno', 'We can’t do it ALONE. You can’t. NOBODY can.'],
    ['@benches9'], [null, 'Over by the wall, a bench creaks. Somebody has stood up.'],
    ['@hit9 thorold'], ['thorold', 'I’ll have a go. I shan’t win. I don’t mind.'],
    ['@tinktwo'], [null, 'Thorold’s bell rings, once. A piece of armour as big as a door falls off.'],
    ['@done9 thorold sunniva'], ['sunniva', 'Well done, Dad! …Me next!'],
    ['@hit9 sunniva'], [null, 'Another one falls off.'],
    ['@done9 sunniva hollis'], ['hollis', 'Well done, Miss.'],
    ['@hit9 hollis'], ['wilda', 'Well done, Hollis! MIND OUT!'],
    ['@hit9 wilda'], [null, 'And then they’re all there. Rhona. Caldis. Edric. Mosswell. Sable. One blow each.'],
    ['@allhits'], [null, 'Haddow. Ballast. Miss Topping. And Gaffer Nay. And every one of them says it to the next.'],
    ['nay', 'Well done. …Did I say that? No.'],
    ['@rungout'], [null, 'There’s a crack like a tree. And the rung comes out, and falls on the sand. It hums.'],
    ['@champyrebare'], ['champyre', '…OH. THAT’S DRAUGHTY.'],
    ['@herolast'], ['juno', 'It’s OPEN, {name}! NOW! And don’t you dare go EASY on it! It would NOTICE!'],
  ],
  bossAgain: [['champyre', 'YOU CAME BACK. PEOPLE DON’T. …ARE YOU GOING TO BE BETTER?']],
  bossAsk: [ask(null, 'Champyre opens all its banners. This one has to be won.', [{ text: 'Begin!', id: 'fight' }, { text: 'Not yet.', id: 'later' }])],
  bossLoss: [['champyre', 'I WON AGAIN. …I ALWAYS DO THIS. PLEASE DON’T GO.'], ['@doglies2'], [null, 'A big warm dog lies down next to you. After a while, your omens get up again.']],
  after9boss: [
    ['@champyrefalls'], [null, 'It falls over. It goes on falling over for quite some time. It ends up on its back.'],
    ['@dust9'], [null, 'The dust comes down. The last cup rolls in a circle, and lies down, too.'],
    ['@champyre9c'], ['champyre', '…'],
    ['champyre', '…Oh.'],
    ['@juno neutral 0.45'], ['juno', 'Are you all RIGHT?'],
    ['@champyre9d'], ['champyre', 'Is this it? Is this what it’s LIKE?'],
    ['champyre', 'It’s all in my knees. …I don’t have to do anything NEXT.'],
    ['champyre', '…That’s NICE.'],
    ['@herosays9'], ask(null, 'It’s looking at you. It’s a very big eye.', [
      { text: '“Well done.”', then: [['@champyrehappy'], [null, 'Nobody has ever said that to it. They’ve only ever clapped. It puts a wing over its face.']] },
      { text: '“Same time tomorrow?”', then: [['@champyrehappy'], ['champyre', 'WOULD you? …Would you REALLY?']] },
    ]),
    ['@dogdragon'], [null, 'And a dog as big as a barn gets up, and yawns, and lies down next to a dragon.'],
    ['@crownlast'], ['crown', 'I’ve got a game of draughts upstairs. I started it when I was twelve. …I think that I’m going to lose it.'],
    ['@sam happy 0.5'], ['sam', 'I’ll come and watch.'],
  ],

  // 17 kend: what comes out of the mountain
  end9: [
    ['@rumble9b'], [null, 'Then the mountain rumbles. This time it isn’t snoring. There’s nobody asleep in it any more.'],
    ['@juno shock 0.45'], ['juno', 'It’s going to go OFF! EVERYBODY DOWN!'],
    ['@off9'], [null, 'And it does.'],
    ['@lights9'], [null, 'It isn’t lava.'],
    ['@lights9b'], ['clemency', '…Oh. Oh, LOOK.'],
    [null, 'It’s the stories. It’s every story that was ever sold. They come up out of the bowl like sparks.'],
    ['@lights9c'], ['ivo', 'They know the way. They’re going HOME.'],
    ['@over9sea'], [null, 'In Muffle, Tansy Cobb looks up from her stove. She’s remembered how her grandmother laughed.'],
    [null, 'In Stay, Barnaby’s wife says, “Do you know, there was a song about that branch.” And she sings it.'],
    [null, 'In Plumb, a boy who’d never heard of rain tells his mother all about it.'],
    [null, 'And in Certainly, Mrs. Sterling puts down her pen. There’s a tin star in her hair. She knows who made it.'],
    ['@us9end'], ['finch', 'That’s a hundred and nine crates, love. That’s a good day’s post.'],
    ['@rungfive'], ['ivo', 'And that’s five. Listen to them. There’s only one missing.'],
    ['@moon9'], [null, 'You all look up. You’re waiting for the moon.'],
    ['@nomoon9'], [null, 'It’s a clear night. There are more stars than there’s ever been. And there isn’t one.'],
  ],
  /** Words only, on black, after the names. */
  last9: [
    [null, 'There’s a chair, in a room at the top of nothing. It’s turned to the wall.'],
    [null, '“They’ve all gone home, sir.”'],
    ['@pause9'],
    [null, '“…All of them?”'],
    ['@pause9'],
    [null, '“There’s one left, sir. In the drawer. Nobody’s ever sold it.”'],
    [null, 'It’s quiet for a long time. And then, a key turns, and a drawer opens.'],
    ['@pause9'],
    [null, 'There’s a piece of wood in it. It’s humming.'],
    [null, '“Then I’ll have to go up and get it,” says somebody.'],
  ],
  after9: [
    ['@finch9b'], ['finch', 'I came up on a HORSE! It was a sort of a horse! I came last! They gave me SOUP!'],
    ['@ivo neutral 0.5'], ['ivo', 'That’s five rungs. There’s one more. I think that he’s got it. I think that he’s always had it.'],
    ['@sam happy 0.5'], ['sam', 'The dog’s about. You won’t find him if you look.'], ['sam', 'But if you see somebody who’s lost at something, then sit down with them.'],
    ['@champyre9e'], ['champyre', 'I LOST AT DRAUGHTS! TWICE! IT WAS WONDERFUL! COME AND LOSE AT SOMETHING!'],
  ],
};

/** The credits: a slow flight over the mountain, and who is doing what tonight. */
export const CREDITS = [
  'And that night, on Mount Applause…',
  { title: 'First Place', names: ['Sir Rupert Crown finished a game. He lost it. He asked if there were any more.', 'Miss Raffle put the hat on. It suited her.', 'Mr. Tick and Mr. Tock shook hands. It had been thirty-one years.', 'Somebody moved into a second step. It gets the evening sun.'] },
  { title: 'Also Ran', names: ['Mrs. Ladle needed a longer table.', 'Second Sam said it to everybody. He said it to a gull.', 'Tepid got the water right.', 'Victoria Laurel slept until Thursday.'] },
  { title: 'The Bowl', names: ['Champyre came fourth in an egg and spoon race. It has kept the egg.', 'Thirteen champions sat in a row, and compared what they’d done wrong.', 'Nobody lit anything.'] },
  { title: 'The Patient Anne', names: ['Captain Finch hung up a cup. “ARRIVING.” She’d scratched off the rest.', 'Percival Hollow Blott fits into a trophy cupboard. It was the twelfth one.', 'Miss Clemency Pound counted a hundred and nine crates, out loud, and then she cried a bit.', 'Ivo Treadgold wrote down two words, so that they can’t get lost again.', 'Biscuit slept on somebody much bigger.', 'Juno Tarrow wrote down number {timesplus}.'] },
  { title: 'Somewhere', names: ['Somebody lost at something. It got warm, all down one side.'] },
  'You were good.',
  'Even so.',
];

/* ------------------------------------------------------------------ five old score cards. Each has something kind written on the back */
export const STONES = [
  { text: ['“NIL. NINE.”', 'You turn it over. Somebody has written on the back, in pencil: “You never once stopped running.”'] },
  { text: ['“TWO. NINETEEN.”', 'On the back: “That second one, though! I told my mum about it.”'] },
  { text: ['“LAST.”', 'On the back: “I waited for you at the end. I had your coat.”'] },
  { text: ['“OUT, FIRST BALL.”', 'On the back: “It was a very good ball. I ought to know. I threw it. Same again tomorrow?”'] },
  { text: ['“LOST.” It’s the oldest one. The cup next to it says “FIRST”, and it’s got nobody’s name on it.', 'On the back, there’s only the print of a paw. It’s as big as a plate.'] },
];

/* ------------------------------------------------------------------ townsfolk: newest matching set wins, lines take turns */

const T = (who, ...l) => l.map((x) => [[who, x]]);
export const TALK = {
  juno: [
    { if: 'kend', says: [
      ...T('juno', 'I’ve got a dog hair on my JUMPER. It’s as long as my ARM.', 'I’m going to beat you ONE day. And you’re going to say it. And I’m going to CRY.', 'Champyre asked me what I’m best at. I said, “Getting up.” It wrote that DOWN.', 'I tried lying down next to Wyn, when she lost at marbles. She said I was SQUASHING her.'),
    ] },
    { if: 'kwell', says: T('juno', 'You don’t have to DO anything. You can go and be a winner. I’m FINE. I’ve got a DOG.') },
    { if: 'kvic', says: T('juno', 'It’s ME and YOU. In the FINAL. I’ve been SICK. Only a bit.') },
    { if: 'kroom', says: T('juno', 'Eleven times a minute. Now I can’t stop COUNTING it.', 'It’s Dennis’s sister, next. She’s a champion at SITTING DOWN.') },
    { if: 'kone', says: T('juno', 'I beat Dennis, and he said it was the SUN. It was RAINING.') },
    { if: 'kfirst', says: T('juno', 'I asked for the TOILET. They’ve only got a FIRST one.') },
    { if: 'kran', says: T('juno', 'I had THREE bowls. Nobody COUNTED. It was so RESTFUL.') },
    { if: '', says: T('juno', 'I’ve got a CUP! It’s for ARRIVING! I only got off a BOAT!') },
  ],
  ivo: [
    { if: 'kend', says: T('ivo', 'I wrote it on a card, and I put the card in a tin. “Well done.” Nobody’s ever getting that again.', 'Five rungs. When I put them side by side, they lean over a bit. They’re all leaning the same way.') },
    { if: 'kwell', says: T('ivo', 'I’m not going to say anything. It’s yours, this one.') },
    { if: 'kroom', says: T('ivo', 'All those crates, and nothing in them. You don’t send for a hundred empty crates.') },
    { if: 'kone', says: T('ivo', 'You go to say something, and it’s gone. It’s not like forgetting. It’s like a shelf with nothing on it.') },
    { if: 'kfirst', says: T('ivo', 'Every house has got a second step, with a door in it. Somebody used to live there.') },
    { if: '', says: T('ivo', 'It claps, and then it stops, and then it claps. I’m going to count it.') },
  ],
  clemency: [
    { if: 'kend', says: T('clemency', 'I packed some of those crates, you know. I remember the string. I’m glad that I used the good string.', 'I came last in the egg and spoon race. I dropped it straight away. I laughed so much.') },
    { if: 'kroom', says: T('clemency', '“Sent on.” That’s what it said, in the book. I never once asked where to.') },
    { if: 'kone', says: T('clemency', 'I tried to say something nice to Mr. Hollis. It came out as the weather.') },
    { if: '', says: T('clemency', '“HOLDING UMBRELLAS, FIRST.” I’ve never won anything before. …It’s a bit cold, isn’t it?') },
  ],
  finch: [
    { if: 'kend', says: T('finch', 'I was fourth in the regatta, once. Out of four. I’ve never told anybody. …That feels better.') },
    { if: '', says: T('finch', 'They gave me a cup for tying up. I’ve put the soap in it.') },
  ],
  blott: [
    { if: 'kend', says: T('blott', 'I have been given a cupboard. It is number twelve. I do not know what to do with my elbows.') },
    { if: 'kroom', says: T('blott', 'The programme is still stuck. I have put it next to the soap.') },
    { if: '', says: T('blott', 'A gentleman gave me a cup for being the thinnest. I live in it now, as far as the knees.') },
  ],
  prize: [
    { if: 'kend', says: T('prize', 'Welcome! Welcome! …You were third off the boat. I saw you. Well done!') },
    { if: '', says: T('prize', 'Still here! “STILL BEING HERE, FIRST”!', 'I’ve given out nine hundred cups today. I’ve had to give myself one for it.') },
  ],
  sam: [
    { if: 'kend', says: T('sam', 'Well done! …I’m only saying it. I’ve got seventy years of them saved up.', 'He lay on my feet, last night. Just for a bit. He’s got a lot of people to get round, now.') },
    { if: 'kwell', says: T('sam', 'Well, now.') },
    { if: 'ksam', says: T('sam', 'It’s two words. One of them’s got a W in it. I’m nearly sure.') },
    { if: '', says: T('sam', 'I’ve lost at sacks, spoons, cards, boats and marrows. It’s kept me very fit.') },
  ],
  ladle: [
    { if: 'kend', says: T('ladle', 'They’re all coming down for supper! They want to know what second helpings ARE!') },
    { if: '', says: T('ladle', 'I came second at the great cook-off. The one who won had a swan, made of ice. Mine got eaten.', 'It’s the yellow bits that do it. That’s broom. It grows all over the beach.') },
  ],
  tepid: [
    { if: 'kbathDone', says: T('tepid', 'That’s it. That’s exactly it. You don’t even notice that you’re in it.') },
    { if: '', says: T('tepid', 'I came second in a swimming race. I liked it in there. So I stayed.') },
  ],
  lantern: [
    { if: 'kend', says: T('lantern', 'It’s so quiet at night, now. I keep waking up, to listen to it.') },
    { if: '', says: T('lantern', 'There’s a bed for you, whenever you like. The one by the wall’s the warmest. I don’t know why.') },
  ],
  oarboy: [
    { if: 'kend', says: T('oarboy', 'I raced a man from First Place. I was third. There were two of us. We’re still working it out.') },
    { if: '', says: T('oarboy', 'I came third with this oar. It’s the oar. It’s definitely the oar.') },
  ],
  granlast: [
    { if: '', says: T('granlast', 'I’ve come last in everything, dear! You meet EVERYBODY, on the way!', 'When you’re last, they’ve all gone home. So you get the band to yourself.') },
  ],
  bridle: [
    { if: 'kround', says: T('bridle', 'I never race. I like them best when they’re just standing about, thinking about grass.') },
    { if: '', says: T('bridle', 'If it’s big enough, and it likes you, then you can ride it. That’s all there is to know.') },
  ],
  starter9: [{ if: 'kend', says: T('starter9', 'We’ve got a SECOND place now! It’s got its own LITTLE FLAG!') }, { if: '', says: T('starter9', 'Everybody wins! That’s nine thousand and four, this week!') }],
  winner1: [{ if: 'kend', says: T('winner1', 'You beat me. On the road. Do you remember? …That was a very good duel. I thought that I’d tell you.') }, { if: '', says: T('winner1', 'I’m having the cup engraved. It’s going to be rather a long one.') }],
  winner2: [{ if: 'kend', says: T('winner2', 'I lost my other hat! In a bet! Isn’t it LOVELY?') }, { if: '', says: T('winner2', 'I’ve won at hats, at standing, and at not looking at the beach.') }],
  crown: [
    { if: 'kend', says: T('crown', 'I’m playing noughts and crosses with a boy of nine. I’m doing dreadfully. I’ve sent out for more paper!', 'My statue? It’s holding a teapot now. I lost a bet.') },
    { if: 'kwell', says: T('crown', 'It’s only a little fire…') },
    { if: '', says: T('crown', 'Chess? I’d love to! You begin! …Oh, is that the time?', 'I’m in the middle of forty-one games. I’m winning ALL of them. So far.') },
  ],
  raffle: [{ if: 'kend', says: T('raffle', 'I drew my own name, out of the hat! I came THIRD!') }, { if: '', says: T('raffle', 'I’ve won at drawing names since I was six. It’s the shutting your eyes that’s hard.') }],
  gilt: [{ if: 'kend', says: T('gilt', 'I’ve sold a cup that says “TRIED”. I’ve sold four hundred of them.') }, { if: '', says: T('gilt', 'A cup for everything! What did you do today? …You came IN! “COMING IN, FIRST”!') }],
  burin: [{ if: 'kcupsDone', says: T('burin', 'I’m eighty, and I’ve learned a new word to engrave. It’s got two L’s in it.') }, { if: '', says: T('burin', 'F, I, R, S, T. I can do it in my sleep. I do do it in my sleep.') }],
  flash: [{ if: 'kphotoDone', says: T('flash', 'I’ve put you on the wall! You’ve got your eyes shut in ALL of them! They’re the best ones!') }, { if: '', says: T('flash', 'I only do winners! So, everybody! It’s EVER such a lot of work!') }],
  besom: [{ if: 'kwd1', says: T('besom', 'I swept the whole square again. I was whistling.') }, { if: '', says: T('besom', 'It’s the confetti. It comes down faster than I can sweep. Nobody’s noticed that it’s gone in the morning.') }],
  tick: [{ if: 'kchessDone', says: T('tick', 'I lost! It’s his turn to carry the board!') }, { if: '', says: T('tick', 'Don’t talk to me. It’s his move.') }],
  tock: [{ if: 'kchessDone', says: T('tock', 'I WON. And he said… well. You know what he said.') }, { if: '', says: T('tock', 'Don’t talk to me. It’s his move.') }],
  ribby: [{ if: 'kribbyDone', says: T('ribby', 'It’s my BEST one! It says LAST! Nobody else has GOT one!') }, { if: '', says: T('ribby', 'I’ve got every ribbon there IS. A hundred and four. Nobody ever wants to swap. They’ve all got them, too.') }],
  laurel: [
    { if: 'kend', says: T('laurel', 'I had porridge for breakfast. It was lumpy. I remember all of the lumps.', 'I came eleventh in a sack race. ELEVENTH. I’ve written home about it.') },
    { if: 'kwell', says: [[[null, 'She’s asleep. She’s snoring a little. Nobody would dream of telling her.']]] },
    { if: 'kvic', says: [[[null, 'Victoria Laurel’s looking at her boots. You’d like to say something. It isn’t there.']]] },
    { if: '', says: T('laurel', 'I’m practising standing. I’m very nearly the best at it.') },
  ],
  wyn: [{ if: 'kend', says: T('wyn', 'I SHOUTED so much that I can only WHISPER! …THIS IS ME WHISPERING!') }, { if: '', says: T('wyn', 'I’ve got the best SEAT! I’ve got a FLAG! I’ve got a BUN! WHO ARE WE SHOUTING FOR?') }],
  ...Object.fromEntries([['town1', ['“SMILING, FIRST.” It took me a week. My cheeks hurt.', 'Nobody lives at Number Two. There isn’t one. Why? Did you see one?'], ['I moved down a step. You get the sun until seven!']], ['town2', ['That noise? It’s for me. …It’s for all of us. But mostly it’s for me.', 'I’ve won at gardens. I don’t like gardening. I’d never dare to stop.'], ['My marrow came second. I’ve been to look at the other one. It’s a BEAUTY.']], ['town3', ['Last one to the statue’s a… Oh. There isn’t a word for it.', 'I’ve got a cup for skipping. I’ve got a cup for not skipping.'], ['Last one to the statue’s a ROTTEN EGG! That’s ME! I’m the EGG!']], ['town4', ['I’ve never been to the beach. They say that there’s soup.', 'Smell that? Don’t smell that.'], ['I had soup! I had it DOWN there! I’ve been hungry since I was thirty!']]].map(([id, a, b]) => [id, [{ if: 'kend', says: T(id, ...b) }, { if: '', says: T(id, ...a) }]])),
  biscuit: [{ if: 'kend', says: [[[null, 'Biscuit’s got a friend. He looks at you, to make sure that you’ve seen how big he is.']]] }, { if: '', says: [[[null, 'Biscuit has buried the cup. He looks relieved.']], [[null, 'Biscuit puts his ear on the ground. He listens. He growls, a very little.']]] }],
  evenso: [{ if: '', says: [[[null, 'He opens one eye. He moves over.']], [[null, 'You tell him about it. It takes a while. He’s got all day.']]] }],
  champyre: [{ if: '', says: T('champyre', 'I CAME FOURTH! There were only THREE of us! ISN’T THAT GOOD?', 'Somebody let me WIN yesterday. I NOTICED. I made him do it again.', 'I’ve never had a Tuesday before. I was always asleep.') }],
  // the thirteen, about the place
  caldis: [{ if: 'kend', says: T('caldis', 'I lost, and I said it, and I’d have liked to lose again straight away.') }, { if: '', says: T('caldis', 'They’ve put me down as “champion of the harbour”. I sweep it, mostly.') }],
  sable: [{ if: 'kend', says: T('sable', 'I saw all of that coming. I still cried.') }, { if: '', says: T('sable', 'I’ve looked at the end of this one. I’m not telling. …Bring a cushion.') }],
  rhona: [{ if: 'kend', says: T('rhona', 'One blow each! Did you SEE that door come off? Did you hear that TINK?') }, { if: '', says: T('rhona', 'It’s hot, this. It’s the only place that I’ve ever been that’s hot ENOUGH.') }],
  hollis: [{ if: 'kend', says: T('hollis', 'You can put a fire out with the best of intentions, sir. I was glad to see one not lit.') }, { if: '', says: T('hollis', 'They’ve got nine hundred lamps up there. I’ve been round them all. Habit.') }],
  edric: [{ if: 'kend', says: T('edric', 'I built a wall to keep a storm out, once. I’d sooner have had a dog.') }, { if: '', says: T('edric', 'I’ve been standing here for two days. They gave me a cup for it. I was only thinking.') }],
  sunniva: [{ if: 'kend', says: T('sunniva', 'My dad said “well done” to me. In front of EVERYBODY.') }, { if: '', says: T('sunniva', 'I came to see if you can skate on black sand. You CAN’T. My knees know.') }],
  thorold: [{ if: 'kend', says: T('thorold', 'I went first because I’m slow. Somebody had to.') }, { if: '', says: T('thorold', 'They’ve no word for second. In Tenpenny, second’s the one who carries the flask.') }],
  wilda: [{ if: 'kend', says: T('wilda', 'I’ve asked it to Stay! The dragon! It’d have to mind the ROPES!') }, { if: '', says: T('wilda', 'There’s only one tree up here, and it’s been cut into a “ONE”.') }],
  mosswell: [{ if: 'kend', says: T('mosswell', 'The heap had moss on it. Dog moss. I’d said so to nobody.') }, { if: '', says: T('mosswell', 'That heap by the gate’s warm on the north side. Moss doesn’t like that. Odd, that is.') }],
  haddow: [{ if: 'kend', says: T('haddow', 'I’d a crew of nine. I ought to have said it to them every single day. I’m writing to them.') }, { if: '', says: T('haddow', 'It’s dry, up here. I keep feeling that I’ve left something running.') }],
  ballast: [{ if: 'kend', says: T('ballast', 'There, dear. Wasn’t that better than a cup?') }, { if: '', says: T('ballast', 'A cup for everything, and not a drop in any of them. It’s a waste of cups.') }],
  topping: [{ if: 'kend', says: T('topping', 'I’ve only brought the one hat. It’s got a dog hair on it. I’m keeping it.') }, { if: '', says: T('topping', 'They asked me if I’d judge the cakes. I said no! I just SAID it!') }],
  nay: [{ if: 'kend', says: T('nay', 'Was I moved? No.') }, { if: '', says: T('nay', 'Is it nice up here? No. Is the soup good? …I’m not saying no to that.') }],
};

/** What people on the older shores say about it. */
export const HOME = {
  isle: {
    gran: [{ if: 'kend', says: [[['gran', 'I woke up in the night, love, and I’d remembered a story. It’s about you. I’ll tell you when you’re older.']]] }],
    wyn: [{ if: 'kend', says: [[['wyn', 'WELL DONE! WELL DONE! I’ve said it to EVERYBODY! I said it to the PUMP!']]] }],
  },
};

/* ------------------------------------------------------------------ the ten things beside the way, and smaller words */

export const EXTRAS = {
  boat9: [
    ask('finch', 'Where to, {name}? That’s nine places on the chart now. One of them’s stopped snoring.', [
      { text: 'Show me the chart.', id: 'go', then: [['finch', 'Mind the soap. It’s in the cup.']] },
      { text: 'I’m staying here for a bit.', id: 'later' },
    ]),
  ],
  // Oliver Oar, who is making an oar out of glass
  kglass4: [['oarboy', 'Is that sea glass? You’ve got FOUR! I’m making an oar out of it. You’ll be able to see the fish.'], ['oarboy', 'Here, have these bells. I got them for coming fourth.']],
  kglass8: [['oarboy', 'EIGHT! That’s all of the handle! It’s too slippery to hold. It’s BRILLIANT.'], ['oarboy', 'Mrs. Drowse says that you’re to have these. She’s got one for every bed, and some over.']],
  kglass12: [['oarboy', 'TWELVE! It’s DONE! It doesn’t float, and you can’t row with it. Isn’t it LOVELY?'], ['oarboy', 'You have the whistle. It was for starting the next race. I’d rather just go out in the boat.']],
  // Mrs. Ladle
  kheal: [
    ask('ladle', 'What’ll it be, love?', [
      { text: 'Soup for everybody, please.', id: 'heal', if: 'kran' },
      { text: 'Something to take with me.', id: 'buy', if: 'kran' },
      { text: '“What’s in it?”', id: 'soup', if: 'kran !ksoup' },
      { text: '“I’ve got the broom.”', id: 'soup', if: 'ksoupAll !ksoupDone' },
      { text: 'Nothing, thank you.', id: 'later' },
    ]),
  ],
  khealed: [['ladle', 'There! Look at that one! It’s licking the bowl! …It’s eating the bowl.']],
  ladleDone: [['ladle', 'Mind that. It’s hot.']],
  sleep9: [ask('lantern', 'Would you like to lie down until morning, or until it’s dark?', [{ text: 'Until morning.', id: 'dawn' }, { text: 'Until it’s dark.', id: 'dusk' }, { text: 'I’m wide awake.', id: 'later' }])],
  slept9: [['lantern', 'There you are. You talked. You said, “Second.”']],
  // the shop
  gilt9: [ask('gilt', 'It isn’t only cups! I’ve got everything that a winner needs!', [{ text: 'Let me see.', id: 'buy' }, { text: 'Not today.', id: 'later' }])],
  giltDone: [['gilt', '“BUYING THINGS, FIRST”!']],
  // 1 the Long Round, against the clock
  lapAsk: [ask('bridle', 'I don’t race. But I had a stopwatch once. It said {par}. Would you like to see what you can do?', [{ text: 'On your marks!', id: 'go' }, { text: 'Not now.', id: 'later' }])],
  lapFoot: [['bridle', 'You’ll want to be sitting on somebody. Whistle. They come.']],
  lapSlow: [['bridle', '{secs}. That’s a good, honest time. It enjoyed itself. Look at its ears.']],
  lapFast: [['bridle', '{secs}! That’s faster than my watch! Look how pleased it is! Here. This was on its first saddle.']],
  lapFastAgain: [['bridle', '{secs}! Look at that! It’s showing off!']],
  lapQuit: [['bridle', 'You got off. That’s all right. It’s a nice day for walking, too.']],
  // 2 the baths
  bathAsk: [['tepid', 'That one’s too hot. That one’s too cold. And that one’s got a crab in it.'], ask('tepid', 'There are three taps, up by the rocks. I can’t get out to turn them. I’ve been in for nine years.', [{ text: '“I’ll do it.”', id: 'yes' }, { text: 'Not now.', id: 'later' }])],
  tap1: [[null, 'You turn it. Somewhere underneath, something says “gloop”. The first bath stops boiling.']],
  tap2: [[null, 'It’s stiff. Then it isn’t. The second bath starts to steam, very gently.']],
  tap3: [[null, 'You turn it. The crab gets out, by itself. It’s got a towel.']],
  bathBack: [['tepid', 'Ooh. …Oooh. That’s it. That’s all three.'], [null, 'He goes under, until there’s only his towel. Then he comes up again, with something in his hand.'], ['tepid', 'I’ve been sitting on this for nine years. I thought that it was a stone.']],
  // 3 soup
  soupAsk: [['ladle', 'I’m not supposed to tell. …It’s broom. The yellow flowers. It’s got to be the tall ones, from the empty side.'], ask('ladle', 'My knees won’t go that far. Would you get me six sprigs? They shine a bit.', [{ text: '“Six. All right.”', id: 'yes' }, { text: 'Not now.', id: 'later' }])],
  sprig1: [[null, 'It smells of honey, and a little of coconut. A bee was using it. It says that it’s all right.']],
  soupBack: [['ladle', 'Six! Oh, they’re beauties. Stand back.'], [null, 'She throws them in, and shuts the lid, and sits on it. It goes “whump”.'], ['ladle', 'There. That’s the one that came second. Take some. And you never saw what I did with the lid.']],
  // 4 chess
  chessAsk: [['tick', 'Thirty-one years, we’ve been at this. It’s a very good game.'], ['tock', 'I could win it. I could’ve won it in the first week.'], ['tick', 'Then he’d have WON. And I’d have…'], [null, 'They both look at the board. There’s dust on the queens.'], ['tock', 'So I’m thinking about my move. Off you go.']],
  chessEnd: [['tick', 'We heard. What she said, down there in the Bowl.'], ['tock', 'We’ve been practising. When nobody’s about.'], [null, 'Mr. Tock moves a horse. It takes him quite a long time to let go of it.'], ['tick', '…That’s it, isn’t it? I’ve lost.'], ['tock', 'I’m sorry, old man.'], ['tick', 'No. No, no. That was beautiful. That was… Well done.'], [null, 'And they both laugh, until somebody has to hold the board. Then they set it up again.'], ['tick', 'This is for you. It’s the black king. He’s been standing up for thirty-one years. He’d like a lie-down.']],
  // 5 four cups
  cupsAsk: [['burin', 'Four cups, all finished, and I can’t remember who they’re for. My legs won’t do the stairs.'], ask('burin', 'It’s on the cups. Would you take them round?', [{ text: '“Of course.”', id: 'yes' }, { text: 'Not now.', id: 'later' }]), ['burin', '“KEEPING THINGS TIDY.” “CATCHING LIGHT.” “DRAWING NAMES.” And “SOUP”. I don’t know what came over me.']],
  cup1: [['besom', '“KEEPING THINGS TIDY.” …Somebody NOTICED?'], [null, 'He puts it down very carefully, in the middle of a clean bit.']],
  cup2: [['flash', '“CATCHING LIGHT”! It doesn’t say FIRST! It just says that I DO it!']],
  cup3: [['raffle', '“DRAWING NAMES.” Well! I shall draw one out of it.']],
  cup4: [['ladle', '“SOUP.” From up THERE? For ME?'], [null, 'She looks at it for a while. Then she puts the big spoons in it.']],
  cupsBack: [['burin', 'They liked them? I left the “FIRST” off. I ran out of room. And then I thought, it looks better.'], ['burin', 'Here. I made this one for myself, when I was a boy. It hasn’t got anything on it at all.']],
  // 6 photographs
  photoAsk: [['flash', 'I need THREE more, for the wall! There’s a red spot on the ground, everywhere that’s good!'], ['flash', 'One’s right round the back of the top. One’s in the Laurels. One’s on the beach, past the stable.'], ask('flash', 'You stand there, and I SNAP! Will you?', [{ text: '“I’ll stand there.”', id: 'yes' }, { text: 'Not now.', id: 'later' }])],
  shot1: [[null, 'You stand on the spot. You can see right across the sea. There’s a click. It’s Flash. She must have run.'], ['flash', 'GOT it! You blinked!']],
  shot2: [[null, 'You stand on the spot. A Scorecrow lands on your head. Click.'], ['flash', 'GOT it! You BOTH blinked!']],
  shot3: [[null, 'You stand on the spot, and you don’t blink. You don’t blink at all. You sneeze. Click.'], ['flash', 'PERFECT!']],
  photoBack: [['flash', 'Look! That’s you, and that’s you, and that’s your NOSE! I’m going to call it “SOMEBODY HAVING A NICE TIME”!'], ['flash', 'It isn’t FIRST at anything! Have a print! And this was in the pocket of the camera!']],
  // 7 a ribbon that he hasn't got
  ribbyAsk: [['ribby', 'I’ve got all hundred and four. But I had a dream, and there was a hundred and FIFTH one.'], ask('ribby', 'It was BLUE, and it said a word that I couldn’t read. Have you ever seen one like that? Down THERE?', [{ text: '“I’ll have a look.”', id: 'yes' }, { text: 'Not now.', id: 'later' }])],
  ribbonAsk: [['granlast', 'A blue one? That’ll be one of MINE, dear. You used to get one, if you came last. So that you’d get home.'], [null, 'She goes through her pockets. There are a lot of pockets.'], ['granlast', 'Here. That’s from the big race. I was so late that they’d put the chairs away. Give him my love.']],
  ribbyBack: [['ribby', '“LAST.” …That’s what it says. It says LAST!'], [null, 'He reads it eleven times. He holds it up to the light.'], ['ribby', 'And you only get it if you go all the WAY! Nobody up here’s GOT that!'], ['ribby', 'You can have one of mine. You can have TEN of mine!']],
  // 8 two words, to five people who haven't had them
  wdAsk: [['sam', 'Now that we’ve got it back, it wants using. It’s like a gate. It goes stiff.'], ['sam', 'There are five people up and down this hill who do a good job every day. And nobody’s ever said it to them.'], ['sam', 'I’d go myself. But I’ve only got the one pair of slippers.']],
  wd1: [[null, 'You say it. The broom stops.'], ['besom', '…The square? You mean, the SWEEPING? …I do the corners, you know. Every night. I do all the corners.']],
  wd2: [[null, 'You say it. She puts down her little flag.'], ['starter9', 'Me? But I only say “go”. …I do say it rather well, don’t I?']],
  wd3: [[null, 'You say it. Mrs. Drowse looks at the beds.'], ['lantern', 'I warm the feet end first. With a brick. I never thought that anybody could tell.']],
  wd4: [[null, 'You say it. She stops brushing.'], ['bridle', 'They’re not mine. I only look after them. …Thank you. That’s the nicest thing that anybody’s said about hay.']],
  wd5: [[null, 'You say it. Mr. Prize has got a cup in each hand.'], ['prize', 'But I’m the one who… I GIVE them. Nobody ever… Oh. Oh, that’s MUCH better than a cup.']],
  wdBack: [['sam', 'All five? And did they go pink? They go pink. It’s the ears, mostly.'], ['sam', 'Well done. …There. That’s six.']],
  // 9 Victoria would like to lose again
  friendAsk: [['laurel', 'Would you play me again? I’d like to see if I can lose on PURPOSE. …No. No, that’s cheating.'], ask('laurel', 'I’d like to see if I can NOT.', [{ text: 'Duel!', id: 'fight' }, { text: 'Not now.', id: 'later' }])],
  friendWin: [['@laurel joy 0.5'], ['laurel', 'That’s twice! TWICE! Well done! …It doesn’t kill you! It doesn’t do ANYTHING! It just HURTS!'], ['laurel', 'I’m going to go and have a nap. In the DAYTIME.']],
  friendLoss: [['@laurel shock 0.5'], ['laurel', 'Oh! I won! …It’s different, when you didn’t have to. Well PLAYED, {name}!']],
  // 10 the dog, afterwards: sit down with somebody who has lost
  lost1: [['tick', 'Lost again. Eleven to ten. I’d got a horse in my hand, and I forgot what it did.']],
  lost2: [['oarboy', 'I lost. It WASN’T the oar. I had a different oar.']],
  lost3: [['town3', 'I was the egg again. Three times. I’m sick of being the egg.']],
  lost4: [['winner1', 'I lost at croquet, to a goat.']],
  lost5: [['ribby', 'I swapped my best one. And then he didn’t want to swap BACK.']],
  sitAsk: [ask(null, 'There’s some room next to them.', [{ text: 'Sit down with them.', id: 'sit' }, { text: 'Leave them alone.', id: 'later' }])],
  sat9: [[null, 'You sit down. You don’t say anything. Neither do they.'], [null, 'The sea comes in, and goes out.'], [null, 'And then it gets warm, all down one side.']],
  dogNoChimes: [ask(null, 'He’s here. But you haven’t got anything to ring, if he’d like to come along.', [{ text: 'Just sit with him.', id: 'later' }, { text: 'Get up, and see if he’ll play.', id: 'go' }])],
  dogPlay: [ask(null, 'He looks at you. He puts his front legs down flat, and leaves the rest of him standing up.', [{ text: 'Play!', id: 'fight' }, { text: 'Just sit with him.', id: 'later' }])],
  dogCaught: [[null, 'He looks at the chime. He looks at you. He goes in, quite slowly, backwards.'], [null, 'It’s got very warm, that chime.']],
  dogWin: [[null, 'He lies down. He’s had a lovely time. He’ll be back. There’s always somebody.']],
  dogLoss: [[null, 'You’ve lost. And he comes over, straight away, and lies down next to you.']],
  // rematches
  hatAgain: [ask('raffle', 'We’re doing friendly ones now! There’s a SECOND place, and everything! Who’d you like to play?', [{ text: 'Shut your eyes, and pull one out.', id: 'go' }, { text: 'Nobody, just now.', id: 'later' }])],
  friendly: [['raffle', '“{who}!” They’re up in the Bowl already. They’re doing stretches.']],
  friendlyWin: [['raffle', 'Well done! And well done, {who}! I LOVE saying that!']],
  friendlyLoss: [['raffle', '{who} won! And you were GOOD! Say it! Go on! Say it!'], [null, '“Well done,” you say. It’s true. It’s surprising how nice that is.']],
  samRematch: [ask('sam', 'Shall I show you again? I’ve got better at it.', [{ text: 'Duel!', id: 'fight' }, { text: 'Not now.', id: 'later' }])],
  samRematchWin: [['sam', 'Did you see that? Straight down, and not a word about the sun! Well done, you.']], samRematchLoss: [['sam', 'I’ve WON. How embarrassing. Well played, though. Well PLAYED.']],
  junoRematch: [ask('juno', 'Number {timesplus}? Or is this the one where I WIN?', [{ text: 'Best of friends after!', id: 'fight' }, { text: 'Not now.', id: 'later' }])],
  junoRematchWin: [['juno', 'WELL DONE! ARGH! WELL DONE! I’m going to go and lie on a DOG!']], junoRematchLoss: [['juno', 'I WON! I WON! …Say it. SAY it!'], [null, '“Well done,” you say.'], ['juno', '…Oh, that’s LOVELY. I see why you do it.']],
  win2Ask: [ask('winner2', 'You’ll want to duel me, of course. Everybody does. I’ve won already, it’s on my hat.', [{ text: 'Duel!', id: 'fight' }, { text: 'Not now.', id: 'later' }])],
  win2Win: [['winner2', 'The sun was in my… The HAT was in my eyes!'], [null, 'She writes it on the hat.']], win2Loss: [['winner2', 'As it says! On the hat!']],
  win2End: [['winner2', 'You won? You really WON? …Well done! Oh, I’ve been wanting to try that!']],
  // small things
  firstCard: [['ivo', 'It’s an old score card. There’s writing on the back. Who writes on the BACK?']],
  cardHint: [['ivo', 'That’s nice. There might be more of them. People must have kept them for something.']],
  allCards: [[null, 'Five score cards. You’ve put them side by side, with their backs up. Nobody won any of these.'], ['ivo', 'That’s what I’d keep, too. If I had to keep one side.']],
};

export const LOOKS = {
  statue9: [{ if: 'kend', says: [[null, '“SIR RUPERT CROWN. HE’S LOST ELEVEN TIMES SINCE TUESDAY.” Somebody has given the statue a teapot.']] }, { if: '', says: [[null, '“SIR RUPERT CROWN. NEVER LOST. NOT ONCE.” He’s standing on a one, on a one, on a one.']] }],
  heap9: [{ if: '', says: [[null, 'It’s a big heap of slag. It’s as warm as a loaf. Everybody walks round it. You walk round it, too.']] }],
  boards9: [{ if: 'kend', says: [[null, '“WINNERS: SOME. LOSERS: SOME. WELL DONE.” It’s in chalk. There’s a paw print on it.']] }, { if: '', says: [[null, '“WINNERS: EVERYBODY. LOSERS: NOT ONE.”']] }],
  second9: [{ if: 'kend', says: [[null, 'There are curtains in the second step. There’s somebody at the window, with a cup of tea. A real one.']] }, { if: '', says: [[null, 'It’s the second step of somebody’s house. You can still see a “2”, through the paint.']] }],
  trophydoor: [{ if: 'kend', says: [[null, '“TROPHY ROOM.” It’s open. You can take one home, if you like. Nobody has.']] }, { if: '', says: [[null, '“TROPHY ROOM.” There’s a grille across it. It’s warm. You can hear it breathing. …You can hear the wind.']] }],
  table9: [{ if: '', says: [[null, 'It’s laid all day. Somebody has carved into it: “SAT HERE. HAD SECONDS.” There are four hundred of them.']] }],
  rules9: [{ if: '', says: [[null, '“1. GET IN. 2. THAT’S ALL.”']] }],
  photos9: [{ if: 'kphotoDone', says: [[null, '“SOMEBODY HAVING A NICE TIME.” It’s you. You’ve got your eyes shut.']] }, { if: '', says: [[null, 'It’s a wall of photographs. They’re all winners. They’re all smiling. After a while, it’s a bit much.']] }],
  arch9: [{ if: 'kend', says: [[null, '“WELCOME.” Somebody has painted over the rest.']] }, { if: '', says: [[null, '“WELCOME, WINNERS.” On the other side, it says the same. Nobody’s ever supposed to leave.']] }],
  crates9: [{ if: '', says: [[null, '“H. P. & Co. THIS WAY UP.” It’s empty. There’s a bit of straw, and one word. It says “once”.']] }],
  thecup9: [{ if: 'kend', says: [[null, 'The Cup of Cups. Mrs. Ladle asked if she could have it for the big spoons.']] }, { if: '', says: [[null, 'It’s the Cup of Cups. There’s a card in front of it. “DO NOT TOUCH. WE’VE NEVER KNOWN WHERE TO PUT IT.”']] }],
};

export const CHESTS = [
  { line: 'A chest like a drum, out in the broom. “WINNER OF HIDE AND SEEK.” Nobody ever came to look for it.' },
  { line: 'A chest on the empty beach. It’s full of somebody’s second prizes. They’d been hidden very carefully.' },
  { line: 'A chest at the back of the Long Round. “FOR WHOEVER GETS THIS FAR.” It’s in very small writing.' },
  { line: 'A chest between the laurels. The gardener used to sit on it. It’s got the shape of him.' },
  { line: 'A chest under a hedge. “BEST CHEST”, it says. You’ve seen better. But it’s nice inside.' },
  { line: 'A chest on the rim, in the wind. There’s a kite in it, too, that never came down anywhere but here.' },
  { line: 'A chest beside the lava. The lid’s warm. Everything in it’s been kept at a very good temperature.' },
  { line: 'A chest at the top of the shaft. “WELL FOUND”, it says on the lid. Then somebody has crossed out “WELL”.' },
];

/* ------------------------------------------------------------------ the slip in the corner, and the story page */
export const OBJECTIVES = {
  kready: 'Talk to Captain Finch', khome: 'Sail back to Mount Applause', khomeEnd: 'Explore the coast',
  ksail: 'Look around', kshore: 'Find Also Ran', kran: 'Go to the stable', kstable: 'Ride up to the Long Round', kwin1: 'Ride round the mountain', kround: 'Ride up to First Place', kfirst: 'Put your name in the hat', khat: 'Go up to the Bowl', kone: 'Go down for supper', ksam: 'Find Mr. Blott', kdoor: 'Get through the Trophy Room',
  kroom: 'Round two, in the Bowl', ktwo: 'Knock at Laurel House', klaurel: 'The third round', kvic: 'The final', kwell: 'The Great Fire', keven: 'Champyre', kchampyre: 'Look up', kend: 'Do as you like',
};
export const HOW = {      // what stands before the | is on the slip while you walk (four lines on a phone); the story page has it all
  kready: 'She’s by the boat. There’s a gold envelope under the teapot. | Sixteen champions, it says. Get your omens as strong as you can first.',
  khome: 'Captain Finch is by the boat. Chapter nine goes on where you left it.',
  khomeEnd: 'You’ve finished all nine chapters! Captain Finch can take you anywhere. | There’s no moon.',
  ksail: 'You’re on your way.',
  kshore: 'It’s round the corner, to the left, along the beach. Follow the smell of soup.',
  kran: 'It’s on the other side of the landing, along the beach. It’s the red barn. | Winners don’t walk. You’ll need somebody with four legs.',
  kstable: 'Marathorn’s in the field, beside the barn. Get on, and take the road up. | Whistle, and it comes to you, wherever you are.',
  kwin1: 'The Starter’s under the blue arch, on the Long Round. You’ll need to be riding.',
  kround: 'The road goes up on the inside of the Long Round, near the blue arch.',
  kfirst: 'Miss Raffle’s got the hat. It’s the house with “ENTER HERE” on it, on the square.',
  khat: 'Take the road at the east end of First Place, right up to the rim. | There’s a heap of slag by the gate. Everybody walks round it.',
  kone: 'Go back down to Also Ran. Second Sam’s at the long table. He remembers.',
  ksam: 'There’s a door at the very back of the Long Round, with a red lamp on it. | He’s gone to look for a cupboard.',
  kdoor: 'Water makes lava into a floor. Pull the red ring. Turn a wheel, and the lava goes the other way.',
  kroom: 'Go up to the Bowl. They’re waiting for you.',
  ktwo: 'It’s in First Place, on the square, with the orange door. The light’s always on.',
  klaurel: 'It’s dark, and they’ve lit the lamps. Go up to the Bowl.',
  kvic: 'It’s in the Bowl. It’s you and Juno.',
  kwell: 'You’re on the top step. You’ve got the torch.',
  keven: 'It’s in the Bowl. It’s got its banners open.',
  kchampyre: 'Something’s going to happen.',
  kend: 'You’ve finished chapter nine! There’s still plenty to do. | If somebody’s lost at something, sit down with them.',
};

export const ERRANDS = [
  { id: 'cards5', if: 'kran', count: 'stones', of: 5, text: 'Find the five old score cards', how: 'Somebody kept them. They’re on the beach, in the town, on the rim, and one’s inside the mountain. The front says who lost. Look at the back.' },
  { id: 'lap', if: 'kround !klapBest', text: 'Ride the Long Round in good time', how: 'Ask Bridget Bridle, at the stable. She’s got a stopwatch. Ride through all the lights, once round the mountain.' },
  { id: 'bathAsk', if: 'kran !kbath', text: 'Ask Tepid about the baths', how: 'He’s in the big bath, in Also Ran. He’s been in it for nine years.' },
  { id: 'bath', if: 'kbath !kbathAll', sub: 'ktap', of: 3, text: 'Turn the three taps', how: 'They’re in Also Ran, one beside each bath, between the rocks. They’ve got red wheels on.' },
  { id: 'bathBack', if: 'kbathAll !kbathDone', text: 'Ask Tepid how the water is', how: 'He’s in the big bath, in Also Ran.' },
  { id: 'soup', if: 'ksoup !ksoupAll', sub: 'ksprig', of: 6, text: 'Pick six sprigs of broom', how: 'They’re for Mrs. Ladle. The tall ones grow on the empty side of the beach, past the baths, and past the stable. They shine a little.' },
  { id: 'soupBack', if: 'ksoupAll !ksoupDone', text: 'Take the broom to Mrs. Ladle', how: 'She’s in the open kitchen, in Also Ran.' },
  { id: 'chess', if: 'kfirst !kchess', text: 'Watch the chess', how: 'Mr. Tick and Mr. Tock are at the west end of First Place. They’ve been playing for thirty-one years.' },
  { id: 'chessEnd', if: 'kchess kend !kchessDone', text: 'See how the chess is going', how: 'Mr. Tick and Mr. Tock are at the west end of First Place. Something’s different.' },
  { id: 'cupsAsk', if: 'kfirst !kcups', text: 'Ask Old Burin about the cups', how: 'He engraves them. His shop’s on the west side of the square in First Place.' },
  { id: 'cups', if: 'kcups !kcupsAll', sub: 'kcup', of: 4, text: 'Take four cups round', how: '“KEEPING THINGS TIDY” is for whoever sweeps the square. “CATCHING LIGHT” is for the photographer. “DRAWING NAMES” is for Miss Raffle. And “SOUP” is down in Also Ran.' },
  { id: 'cupsBack', if: 'kcupsAll !kcupsDone', text: 'Tell Old Burin that they’re delivered', how: 'His shop’s on the west side of the square in First Place.' },
  { id: 'photoAsk', if: 'kfirst !kphoto', text: 'Ask Flash about the wall', how: 'She’s on the square in First Place, with a camera. She needs somebody.' },
  { id: 'photo', if: 'kphoto !kphotoAll', sub: 'kshot', of: 3, text: 'Stand on three red spots', how: 'One’s right at the back of the rim. One’s in the Laurels, behind First Place. One’s on the beach, past the stable.' },
  { id: 'photoBack', if: 'kphotoAll !kphotoDone', text: 'See the photographs', how: 'Flash is on the square in First Place.' },
  { id: 'ribbyAsk', if: 'kfirst !kribby', text: 'Ask Ribby about his ribbons', how: 'He’s on the square in First Place. He’s got all of them. Nearly.' },
  { id: 'ribbon', if: 'kribby !kribbon', text: 'Find a blue ribbon', how: 'Ribby dreamed about it. If there is one, then it’s down in Also Ran. Ask the one who came last.' },
  { id: 'ribbyBack', if: 'kribbon !kribbyDone', text: 'Take the blue ribbon to Ribby', how: 'He’s on the square in First Place.' },
  { id: 'wd', if: 'kend !kwd', text: 'Ask Second Sam what’s left to do', how: 'He’s in Also Ran, outside his door.' },
  { id: 'wds', if: 'kwd !kwdAll', sub: 'kwd', of: 5, text: 'Say “Well done” to five people', how: 'Whoever sweeps the square. Whoever says “go”. Whoever makes the beds in Also Ran. Whoever feeds Marathorn. And whoever gives out the cups on the beach.' },
  { id: 'wdBack', if: 'kwdAll !kwdDone', text: 'Tell Second Sam that they went pink', how: 'He’s in Also Ran, outside his door.' },
  { id: 'friend', if: 'kend !kfriendWon', text: 'Play Victoria Laurel again', how: 'She’s outside Laurel House, in First Place. She’d like to see what it’s like, now.' },
  { id: 'dog', if: 'kend !kdog', text: 'Sit down with somebody', how: 'You won’t find Evenso by looking. But there’s always somebody who’s just lost at something. They’ve got their head in their hands. Sit down next to them.' },
];

export const STORY = [
  { if: 'ksail', text: 'There was a gold envelope under the teapot. “CONGRATULATIONS! You have won. Please come and take part.” It’s the Cup of Cups, on Mount Applause. There are sixteen champions, and Juno’s one of them. It says that she’s never lost. She was very cross about it.' },
  { if: 'kshore', text: 'Everybody gets a cup here, for everything. You got one for arriving. The mountain rumbles, and everybody bows, because it’s the applause. Then Mr. Prize asked who’d come off the boat second. “Me,” said Juno. “I tripped over a rope.”' },
  { if: 'kran', text: 'Also Ran is where they went, all the people who ever came second. There are hot baths, and the best soup in the world. Second Sam’s eighty-eight. He’s the last person here who ever lost. The company bought “how to lose”, and something small went with it. He’s got it on the tip of his tongue.' },
  { if: 'kround', text: 'Winners don’t walk. So you rode, once round the mountain, on somebody with antlers like a hedge. Everybody wins that race. A gentleman lost a duel to you, on the way, and he told you that the sun was in his eyes. It was behind him.' },
  { if: 'kfirst', text: 'First Place is white and gold, and every house in it is Number One. Sir Rupert Crown has never lost at anything. He’s never finished anything, either. And there’s a girl called Victoria Laurel, who’s unbeaten. She hasn’t slept since she was nine.' },
  { if: 'kone', text: 'You won the first round against {one}, who’s known you for such a long time. “The sun was in my eyes,” said {one}, and looked as surprised as you did. And when Sir Rupert asked you what you’d say, if you ever lost, there was only one thing left to say.' },
  { if: 'ksam', text: 'Second Sam told you about Evenso. He was a dog as big as a barn. He came to anybody who’d lost, and lay down next to them, and didn’t say anything. A lamp burned him. And now nobody loses, so nobody’s missed him. Sam gave you his medal. It’s silver.' },
  { if: 'kroom', text: 'Mr. Blott went to look for a cupboard. So you went into the Trophy Room, in the middle of the night, over lava that you’d turned into a floor. There’s a hill of cups in there that goes up and down. And there are a hundred and nine crates from all the company’s shops. They’re empty.' },
  { if: 'kvic', text: 'Victoria Laurel lost, for the first time in her life. She stood on the sand, and waited for the terrible thing. Nobody knew what to say to her. You could see them all looking for it. And then Sir Rupert read out who’s in the final. It’s you, and Juno.' },
  { if: 'kwell', text: 'You won the Cup of Cups. And Juno didn’t want the other cup. She sat down on the sand, and said, “I lost.” And then she said, “Well done.” Nobody had said that for seventy years. And the heap of slag by the gate got up, and it was a dog. He lay down next to her.' },
  { if: 'keven', text: 'They gave you a torch, on the top step. You didn’t light the fire. You went down, past two, and past three, and sat next to Juno. It was only then that Mr. Blott read the back of the programme. It was all of the stories, in that bowl. And then the mountain stopped snoring.' },
  { if: 'kchampyre', text: 'Champyre had won everything for a thousand years, and it so wanted to know what the other thing’s like. You couldn’t get through its armour alone. So thirteen champions had one go each, and every one of them said “Well done” to the next. Then you beat it. “…Oh,” it said. “That’s NICE.”' },
  { if: 'kend', text: 'The mountain went off, and it wasn’t lava. It was every story that was ever sold, and they all went home. You’ve got five rungs of the Moon Ladder. There’s only one more. And there isn’t any moon.' },
];
export const PEOPLE = [
  { id: 'sam', if: 'kran !kwell', text: 'He’s eighty-eight, and he’s the last person on the mountain who ever lost. He remembers all of it, except for two words.' },
  { id: 'sam', if: 'kwell', text: 'He’s eighty-eight. He came second in a sack race, seventy years ago. He’s got his two words back, and he’s using them.' },
  { id: 'ladle', if: 'kran', text: 'She cooks in Also Ran, and mends your omens for free. She came second at the great cook-off. Hers was the one that got eaten.' },
  { id: 'bridle', if: 'kstable', text: 'She looks after the stable. She’s never raced. She likes them best when they’re standing about.' },
  { id: 'crown', if: 'kfirst !kend', text: 'He’s never lost at anything. He’s in the middle of forty-one games.' },
  { id: 'crown', if: 'kend', text: 'He finished a game of draughts that he’d begun when he was twelve. He lost. He’s been losing ever since, and he looks ten years younger.' },
  { id: 'laurel', if: 'khat !kwell', text: 'She’s nineteen, and she’s unbeaten. She’s so frightened of losing that she hasn’t slept since she was nine.' },
  { id: 'laurel', if: 'kwell', text: 'She lost, and nothing terrible happened. She slept until Thursday.' },
  { id: 'ribby', if: 'kfirst', text: 'He’s nine, and he’s got every ribbon that there is. He’d like somebody to swap with.' },
  { id: 'evenso', if: 'ksam !kwell', text: 'He was a dog as big as a barn. He came to whoever had lost, and lay down next to them. A lamp burned him, a long time ago.' },
  { id: 'evenso', if: 'kwell', text: 'He doesn’t come if you call. He comes if somebody’s lost. He doesn’t say anything. But it’s as if he’d said, “Even so.”' },
  { id: 'champyre', if: 'kchampyre', text: 'A dragon who’d never lost. It’s tried draughts, croquet, and egg and spoon. It’s dreadful at all of them. It’s so happy.' },
];
export const WORDS = [
  { word: 'Healing', if: 'kran', text: 'On Mount Applause, Mrs. Ladle mends your omens for free, with soup, in Also Ran. In the Mint, Mrs. Oyler does. In Plumb, Mrs. Plimsoll does. In Stay, Auntie Burr does. In Muffle, Tansy Cobb does. In Hush, Nan Hollow does. In Tapersea, Dorrit does. In the Vitrine, Noor does. On Gannet’s Rest, Oda does. Look for the green flag on your map.' },
  { word: 'Mount Applause', if: 'kshore', text: 'A mountain with seats on it, all the way up. It claps, eleven times a minute. Everybody bows.' },
  { word: 'Riding', if: 'kstable', text: 'Walk up to Marathorn, and get on. Push gently to trot, and hard to gallop. Jump jumps, and if you hold it, you go further. The same button gets you off. If you whistle, it comes to you. And if you’ve got a big omen of your own, you can ride that.' },
  { word: 'Also Ran', if: 'kran', text: 'The town on the beach, where everybody went who ever came second. It’s warm, there’s soup, and nobody asks.' },
  { word: 'The Long Round', if: 'kround', text: 'A road, all the way round the mountain. There are hedges on it, and jumps, and three holes in the ground that throw you in the air.' },
  { word: 'First Place', if: 'kfirst', text: 'The town half-way up. Every house is Number One. Nobody lives on the lower steps.' },
  { word: 'The Cup of Cups', if: 'kfirst', text: 'Sixteen champions, and four rounds. Whom you meet in the first two is drawn out of a hat. The winner lights the Great Fire.' },
  { word: 'The sun', if: 'kone !kwell', text: 'It was in everybody’s eyes. Even at night. It’s the only thing that’s left to say.' },
  { word: '“Well done”', if: 'kwell', text: 'Two words. You say them to somebody who was better than you. They only work if you mean them.' },
  { word: 'Score cards', if: 'kran', text: 'Five old ones. The front says who lost. The back’s nicer.' },
  { word: 'Lava', if: 'kdoor', text: 'It’s what a mountain’s like, inside. If you pour water on it, then it’s a floor. If there isn’t any lava there, then it’s only a wet ditch.' },
  { word: 'A lock', if: 'kroom', text: 'Like the ones for ships. Shut the bottom, and the lava comes up, and so does whoever’s floating on it.' },
  { word: 'Stormglass', if: 'kran', text: 'Broken bits of old storms. They shine. On Mount Applause, Oliver Oar swaps good things for them.' },
  { word: 'The Moon Ladder', if: 'kend', text: 'Somebody used to go up to the moon, every month. The company bought the ladder, in six pieces. You’ve got five of them.' },
  { word: 'The moon', if: 'kend', text: 'It’s gone. There isn’t even a line left of it.' },
];

export const CARDS = { kshore: { title: 'Mount Applause', sub: 'Chapter nine' }, kend: { title: 'Even so', sub: 'The end of chapter nine' } };
export const TOASTS = {
  shard: 'Stormglass shard, {n} of {of}', stone: 'Score card, {n} of {of}', heal: 'Everyone is mended', salt: '{n} salt', item: '{name} x{n}',
  ride: 'You can ride now. Whistle, and somebody comes', road: 'The road to First Place is open', bowl: 'The Bowl is open', room: 'The Trophy Room is open', medal: 'You have Second Sam’s medal', cupwon: 'You have won the Cup of Cups', rung: 'The fifth rung of the Moon Ladder', floor: 'It’s a floor now', wayout: 'There’s a way out',
  tap: 'Taps turned, {n} of 3', sprig: 'Sprigs of broom, {n} of 6', cup: 'Cups delivered, {n} of 4', shot: 'Photographs, {n} of 3', ribbon: 'You have a blue ribbon', wd: 'People who went pink, {n} of 5', loser: 'Somebody’s got their head in their hands', dog: 'It’s got warm, all down one side',
};
