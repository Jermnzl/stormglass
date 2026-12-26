// Omens of Stormglass, chapter two: every spoken and written line. Played by js/story/two.js. Same shapes and the same house rules as script.js:
//   Say the plain thing first, joke second. One thought to a line, under 110 characters. No line that only makes sense later.
//   The first time a new word turns up somebody says what it is. Every errand says where, what and why. Whatever the player answers, they hear what they need.
//
// What this chapter is about, for whoever writes the next one:
//   A lamp that BURNS a story takes it from everybody. A lamp that is TOLD a story gives it to everybody. Until vtell nobody but {name} can hold on to a burned
//   name for longer than a breath; from vtell on, a lost name stays with whoever hears it. So: Posy's four, Rhona's collar, the Tidewife, and Oda on the isle.
//   Everybody here has their own way of losing somebody. Posy writes it down. Rhona laughs. Old Brack waits. Noor counts cups. Juno shouts.
//
// Stage directions stand among the lines: ['@name'] (js/story/two.js, `cues`; a person's name alone turns the camera to them).
// More tokens than chapter one has: {board} how to get on the slipboard with whatever you play on, {steer} how to turn it, {partner} your first omen as it is called now, {par} Tully's best time
import * as ONE from './script.js';

/** Everybody, both chapters. The first chapter's list is added to, not copied: the interface reads either. */
export const CAST = Object.assign(ONE.CAST, {
  finch: { name: 'Captain Finch', colour: '#2f5f9f', stamp: 'gull', voice: 0.95 },
  noor: { name: 'Noor Halloran', colour: '#5fb4a8', stamp: 'drop', voice: 0.95 },
  tully: { name: 'Tully Spar', colour: '#7bab3a', stamp: 'stick', voice: 1.55 },
  posy: { name: 'Posy Wick', colour: '#d8a03c', stamp: 'lamp', voice: 1.4 },
  rhona: { name: 'Rhona Harrow', colour: '#c2553f', stamp: 'crown', voice: 0.65 },
  brack: { name: 'Old Brack', colour: '#8694a3', stamp: 'hook', voice: 0.7 },
  crispin: { name: 'Ambrose Crake', colour: '#c77fd0', stamp: 'crate', voice: 1.05 },
  biscuit: { name: 'Biscuit', colour: '#c9a878', stamp: 'bell', voice: 1.7 },
});

const ask = (who, text, choices, cond) => ({ who, text, choices, if: cond });

/* ------------------------------------------------------------------ the eleven beats */

export const SCENES = {
  // 0 vsail, on Lowbell's jetty
  finch1: [
    ['finch', 'You! You’re the one who lit the lamp!'],
    ['finch', 'I’m Captain Finch, of the Patient Anne. You saved my ship. Sixty people, and a dog.'],
    ['finch', 'This is the dog. His name’s Biscuit. Say thank you, Biscuit.'],
    [null, 'Biscuit bites your bootlace, and holds on.'],
    ['finch', 'That’s the most he’s ever said to anybody.'],
    ask('finch', 'Now, I pay my debts. I’ll take you anywhere you like. Where do you want to go?', [
      { text: 'To the Vitrine.', then: [['finch', 'I said anywhere. I didn’t say anywhere horrible.']] },
      { text: 'Where are you going?', then: [['finch', 'To the Vitrine. I go once a month. Nobody goes there for fun.']] },
    ]),
    ['finch', 'It’s a desert. It used to be a bay, full of ships. Then the sea went out, and it never came back.'],
    ['finch', 'Now there’s one town, one well, and a lot of broken glass. I take them flour. They give me glass.'],
    [null, 'Somebody is running down the jetty, with a bag that’s bigger than she is.'],
    ['juno', 'Shipwreck! I’ve found us a BOAT! …Oh. You’re standing next to it.'],
    ['juno', 'The Unsworn come from the Vitrine, and Cal’s one of them now. Somebody there must have seen him.'],
    ['juno', 'And he said somebody sends omens to the lamps, to be burned. Don’t you want to know who?'],
  ],
  finchAgain: [['finch', 'There you are! The wind’s good, and the dog’s ready.']],
  finchAsk: [
    ask('finch', 'It’s two days by sea. And I’ll bring you home again, any time you ask. Shall we go?', [
      { text: 'Let’s go.', id: 'go', then: [['finch', 'Cast off, Biscuit! …He can’t do it, he’s a dog. I just like to ask him.']] },
      { text: 'Not yet.', id: 'later', then: [['finch', 'No hurry. I’ve got a whole cheese to finish. I’ll be right here.']] },
    ]),
  ],
  voyage: [
    [null, 'It takes two days. On the second, the gulls give up and go home.'],
    [null, 'At night you count the waves. Every twelfth wave used to come in small. That was the Lull.'],
    [null, 'But the lamp burned the Lull. Now all twelve are loud, and only you know the difference.'],
    ['juno', '“Eleven for the rocks, and one to bring you home.” It’s still on my arm. I read it every night.', 'taught'],
    ['juno', 'But I don’t REMEMBER it, Shipwreck. I can’t hear him singing it. That’s the bit I want back.', 'taught'],
    ['juno', 'Cal wanted me to say something, and I didn’t know what. He looked as if I’d forgotten HIM.', '!taught'],
    ask('juno', 'You said you’d tell me what it was, when you understood it. Do you understand it yet?', [
      { text: 'It was a song. I’ll teach it to you.', set: 'taught', then: [
        [null, 'It takes her four tries. She writes it on her arm, so she can’t lose it.'],
        ['juno', '“Eleven for the rocks, and one to bring you home.” It’s nice. But I don’t REMEMBER it.'],
        ['juno', 'I can’t hear him singing it. That’s the bit I want back.'],
      ] },
      { text: 'Not yet.', then: [['juno', 'Then I’ll ask again tomorrow. It’s a boat. You can’t get away.']] },
    ], '!taught'),
  ],

  // 1 vland
  landing: [
    ['finch', 'Far Landing! This is where the sea stops. From here on, you walk.'],
    ['juno', 'But where’s the REST of it?'],
    ['finch', 'Nobody knows. It went out one night, sixty years ago, and it never came back in.'],
    ['finch', 'All this was the bottom of the bay. When lightning hits the sand, it melts into glass. Keep your boots on.'],
    ask('finch', 'The town’s called Drydock. It’s just up there, where you can see the upside-down ships.', [
      { text: 'Why are they upside down?', then: [['finch', 'There was no sea left to sail them on. So people turned them over, and moved in.']] },
      { text: 'Is it safe?', then: [['finch', 'No. But the soup’s very good.']] },
    ]),
    ['finch', 'Look for Noor Halloran, by the well. It’s the only well there is, so she knows everybody.'],
    ['finch', 'I’ll be here with the boat. If you want to go home, just say so.'],
    ['juno', 'Last one to the well is a HASK!'],
    [null, 'She’s already halfway there.'],
  ],

  // 2 vtown
  noor1: [
    ['noor', 'You’ll be the other one from the boat. Your friend’s been and gone. She drank four cups.'],
    ['noor', 'I’m Noor Halloran. I look after the well. It’s the only one we’ve got, so people are polite to me.'],
    [null, 'She gives you a cup of water. It’s so cold that it makes your teeth hurt.'],
    ask('noor', 'Everybody’s first cup is free. So, what brings you to a place with no sea?', [
      { text: 'We’re looking for Juno’s brother.', then: [['noor', 'A lot of people come through here. I give them water. They don’t always give me a name.']] },
      { text: 'Somebody sends omens to the lamps, to be burned.', then: [['noor', 'I’ve heard that too. People only say it quietly, and then they look behind them.']] },
    ]),
    ['noor', 'You want Posy Wick. She’s the Keeper of our lamp, the Burning Glass, and she writes everything down.'],
    ['noor', 'It’s up on the high rock in the east, across the dunes. At night, the caravans use it to find their way.'],
    ['noor', 'Without that lamp they’d walk into the soft sand, and they wouldn’t walk out again.'],
    ['noor', 'You can’t walk there either. You’d sink to your knees. You need a slipboard.'],
    ['noor', 'Tully Spar builds them, in the boatyard. Tully’s thirteen. Don’t worry. I worry enough for both of us.'],
    ask('noor', 'And be careful. There’s a woman out there who stops people on the road. She has a burning lion.', [
      { text: 'Does she hurt them?', then: [['noor', 'No. She never has. I’d understand it better if she did.']] },
      { text: 'What does she want?', then: [['noor', 'She wants to ask them something.']] },
    ]),
    ['noor', 'She laughs, and she holds up an empty collar. Then she asks if you know whose it was.'],
    ['noor', 'Nobody ever does. So she lets them go, and she waits for the next one.'],
    ['noor', 'If your omens get hurt, bring them to me. I’ll mend them for free, as often as you like.'],
    ['noor', 'A bucket from the bottom of the well puts most things right. The green flag on your map is me.'],
  ],

  // 3 vboard
  tully1: [
    ['tully', 'Hi! Mind that, it’s sharp. Are you here for a board? You look like you’re here for a board!'],
    ask('tully', 'I’m Tully Spar, and I build boats. I KNOW there’s no sea. Everybody tells me there’s no sea.', [
      { text: 'So what are the boats for?', then: [['tully', 'For when it comes back! And if it doesn’t come back, it’s good practice.']] },
      { text: 'Do they float?', then: [['tully', 'Not ONE of them has ever sunk. I think that’s what matters.']] },
    ]),
    ['tully', 'Nobody buys boats, though. So I make slipboards. A slipboard’s a boat for one person, for sand.'],
    ['tully', 'You stand on it, you point it downhill, and you try not to scream. That’s the whole lesson.'],
    ['tully', 'My practice dune’s behind the yard. It’s got five hoops on it. Ride down through all five.'],
    ['tully', 'If you can do that, you can keep the board. I don’t want money. Just tell people who made it.'],
  ],
  hoopsAsk: [
    ask('tully', 'Ready? {steer} to lean, and lean the way you want to go.', [
      { text: 'Ready!', id: 'go' },
      { text: 'In a minute.', id: 'later', then: [['tully', 'All right! Take your time! I’ll just stand here. Bouncing.']] },
    ]),
  ],
  hoopsNone: [
    ['tully', 'You missed ALL of them! That’s actually really hard to do.'],
    ['tully', 'Lean earlier. Lean before you think you need to.'],
  ],
  hoopsSome: [
    ['tully', '{n} out of five! You screamed a bit, but I’m not counting that.'],
    ['tully', 'Look at the next hoop. Don’t look at your feet. Your feet are fine.'],
  ],
  hoopsRule: [
    ['tully', '{n} out of five! …You know what? There’s a new rule. I’ve just made it up.'],
    ['tully', 'Anybody who falls off three times, and gets back on three times, can keep the board.'],
  ],
  hoopsAll: [['tully', 'FIVE! You got all FIVE! Did you see that? I saw that!']],
  board: [
    ['tully', 'It’s yours! {board} to get on, and do it again to get off.'],
    ['tully', 'It only runs on soft sand. It’s no good in town. It’s no good on water either, but who’d know?'],
    ['tully', 'If you jump off the top of a dune, you can open your cloak and FLY. I haven’t got a cloak. Please try it.'],
    ['tully', 'The gate to the dunes is just down there. Your friend’s already found it. She’s shouting at it.'],
  ],

  // 4 vjuno
  vjuno: [
    ['juno', 'Shipwreck! Cal was HERE! A man with a moustache saw him, a week ago!'],
    ['juno', 'He was asking the way to the Kiln. It’s an old glassworks, on the far side of the dunes.'],
    ['juno', 'It’s been shut for years. But every few weeks a cart comes out, full of crates. Nobody knows what’s in them.'],
    ask('juno', 'So I want to go there NOW. But Noor’s got a rule about this gate.', [
      { text: 'What’s the rule?' },
      { text: 'Since when do you follow rules?', then: [['juno', 'Since she’s in charge of the WATER.']] },
    ]),
    ['juno', 'Nobody goes out until they’ve had one proper battle, right here, where she can see.'],
    ['juno', 'It doesn’t matter who wins. She only wants to know who runs away.'],
  ],
  vjunoAsk: [
    ['juno', 'So, you and me! And I’ve got a new omen. It’s a hare that can hear lies.'],
    ask('juno', 'If you tell one, its ears ring. It’s extremely annoying. Battle?', [
      { text: 'Let’s battle.', id: 'fight', then: [['juno', 'Good. I’m not nervous at all.'], [null, 'The hare’s ears go PING.']] },
      { text: 'Not yet.', id: 'later', then: [['juno', 'Fine! I’ll wait. I’m really good at waiting.'], [null, 'The hare’s ears go PING.']] },
    ]),
  ],
  vjunoWin: [['juno', 'You won. That’s fine. I’m not even cross.'], [null, 'The hare’s ears go PING.']],
  vjunoLoss: [
    ['juno', 'I WON! …And you didn’t run away. So you pass as well. Sit still, I’ll patch your omens up.'],
  ],
  vjunoAfter: [
    ['@doors'], [null, 'Up by the well, Noor lifts her ladle. Slowly, the great ship’s doors swing open.'],
    ['@juno'],
    ['juno', 'Right! Slipboards! Watch me, Shipwreck. Watch, and learn.'],
    [null, 'She jumps on. The board leaves. Juno doesn’t.'],
    ['juno', '…You go on. I’ll catch you up. Don’t LOOK at me.'],
    ['juno', 'Find the Keeper, Posy Wick. She’s out by the rocks in the east every day, watching the road.'],
    ['juno', 'She writes everything down. So if Cal went past her, she’ll have written him down too.'],
  ],

  // 5 vposy
  posy1: [
    [null, 'Somebody small is standing by the rocks. Her coat is covered in paper notes, all held on with pins.'],
    ['posy', 'No cart. No cart. Still no c… Oh! A person!'],
    ['posy', 'Hello! I’m Posy! Posy Wick. I’m the Keeper of the Burning Glass. It’s that big shiny thing up there.'],
    [null, 'She writes something down, pins it to her coat, and looks at the road again.'],
    [null, 'Then she turns back, and sees you.'],
    ['posy', 'Oh! A person! Hello! I’m Posy!'],
    ask(null, 'She says it in exactly the same way.', [
      { text: '“We’ve only just met.”', then: [
        ['posy', 'Have we? Hang on, hang on…'],
        ['posy', '“Met somebody by the rocks. Sandy boots. Kind face.” Oh, that’s YOU! So we have!'],
      ] },
      { text: '“Hello, Posy. I’m {name}.”', then: [
        ['posy', 'What a good name! I’ll write it… oh. “Met somebody by the rocks. Sandy boots. Kind face.”'],
        ['posy', 'We’d already done hello, hadn’t we? And you just did it again. That was nice of you.'],
      ] },
    ]),
    ['posy', 'Sorry. Things fall out of my head. So I write them all down, and I pin them on.'],
    ['posy', '“Buy string.” “Don’t lick the lens.” “Caravan on Thursday, with a SCHOOL! Lamp must be BRIGHT!”'],
    [null, 'You ask her about Juno’s brother.'],
    ['posy', '“Tall man. Very sad. Lovely manners. Went to the Kiln. Came back. Left a card.” …Who for? It doesn’t say.'],
    ['posy', 'Everybody wants the Kiln! So do I. Every few weeks a cart comes from there, with crates for the lamps.'],
    ['posy', 'But it hasn’t come for a month. And one of those crates is for MY lamp. It’s getting very low.'],
    ask('posy', 'You have to feed a lamp, you know. Or it goes out.', [
      { text: 'What do you feed it?' },
      { text: 'What’s in the crates?' },
    ]),
    ['posy', 'I’ve got a note about that. “Don’t look in the crates, Posy. You’ll only cry again.”'],
    ['posy', 'It’s my writing. I don’t know what it means. So I don’t look.'],
    ask(null, 'You know what it means. The lamps burn omens, and then everybody forgets them.', [
      { text: 'Tell her.', then: [['posy', '…Yes. I know that. I mean, I’ve got it written down. It isn’t the same as knowing it.']] },
      { text: 'Say nothing.', then: [['posy', 'You’ve gone quiet. People always go quiet when I read them that one.']] },
    ]),
    ['posy', 'Would you go to the Kiln for me, and look? I’d go. But I’d forget what I saw on the way back.'],
    ['posy', 'The door opens with light. There are mirrors in the yard. Turn them, till the light lands on the lock.'],
    ['posy', 'One’s missing. That’s because I’ve got it. I use it to see if there’s ink on my nose.'],
    [null, 'She gives you a small mirror. There is ink on her nose.'],
    ['posy', 'This gap in the rocks is Echo Cut. The Kiln’s at the far end. Then come up to my lamp, and tell me!'],
    [null, 'She pins on one more note, and shows you. “{name}. Kind. Sandy boots. LET THEM IN.”'],
  ],

  // 6 vkiln
  yard: [
    [null, 'Three chimneys, leaning on each other like tired friends. This is the Kiln.'],
    [null, 'The yard is full of mirrors on stands. One stand is empty, and Posy’s mirror fits it.'],
    [null, 'There’s a note on the back of the mirror. “Turn me! Point the light at the next one! And the next! P.”'],
    [null, 'By the door is a round glass eye. That’s the lock. It wants the light.'],
  ],
  door: [
    [null, 'The light settles on the glass eye. Something heavy inside the door goes CLUNK.'], ['@unlock'],
    [null, 'It’s dark in there. You can hear breathing. A lot of breathing.'],
  ],
  hall: [
    [null, 'There are shelves up to the roof, and hundreds of crates. Most of them are open. Some of them are moving.'],
    [null, 'They all have the same label: “LIVE OMENS, FOR THE LAMPS.”'],
    ['sable', 'Hands off the boxes.'],
    ['sable', 'Oh, it’s YOU! The wet child from the cliff! You’ve dried out. It doesn’t suit you.'],
    ['sable', 'I warned you about that lamp. You lit it anyway. And now you turn up here, where the crates are.'],
    ask('sable', 'So your lamp is hungry again, and you’ve come for another box. Am I right?', [
      { text: 'No! That’s not why I’m here.', then: [['sable', 'That’s what the last one said. He had a cart.']] },
      { text: 'What is this place?', then: [['sable', 'Oh, very good. The big eyes, the little voice. As if you didn’t know.']] },
    ]),
    ['sable', 'They keep omens here, in the dark, until a lamp gets hungry. Then they send them off to be burned.'],
    ['sable', 'I’ve spent nine days opening these boxes, and letting everybody out. With THESE nails.'],
    ['sable', 'You’re not taking a single one. Places, everyone! Act two!'],
  ],
  vsableAgain: [['sable', 'You again! I’ve still got thirty boxes to open. Let’s be quick.']],
  vsableLoss: [
    ['sable', 'And that’s the end of act two. Get up. Dust yourself off. And leave my boxes alone.'],
  ],
  vsableWin: [
    ['sable', 'Stop! Stop. Nobody fights that hard for a box.'],
    ['sable', 'I found a note up my sleeve. My own writing. “Ask the wet child what the fifth stone said.”'],
    ask('sable', 'I can’t remember why. I only know that it mattered. Do you know?', [
      { text: '“When it is quiet, say who made it quiet.”', if: 'stone5', then: [
        ['sable', 'Oh, that’s good. …And who did?'],
        [null, 'You tell her about the Lull. She shuts her eyes, to listen better.'],
        ['sable', 'I knew that by heart once, didn’t I? And then the lamp took it out of me.'],
      ] },
      { text: 'It was about the Lull.', then: [
        ['sable', 'The what? …No. It’s gone again. It goes in, and it falls straight out.'],
        ['sable', 'So the lamp took that one. And I used to know it. I hate that.'],
      ] },
    ]),
    ['sable', 'But YOU still have it. Nobody who sends omens to be burned would bother to remember one.'],
    ['sable', 'So you’re not with them, and I owe you an apology. Enjoy it. I don’t do many.'],
    [null, 'Together you open the last thirty boxes. Things with wings and things with horns go rushing out past you.'],
    ['sable', 'I’ve never found out who THEY are. But there’s an order book, in that cage. It says where every box goes.'],
    ['sable', 'The lock opens with light, like the door. I’m no good with mirrors. I keep stopping to look in them.'],
  ],
  book: [
    [null, 'The order book is as thick as a doorstep. It’s a list of the great lamps on the coast. There are eight.'],
    [null, '“Saltlight, on Gannet’s Rest: send three.” Those were the three omens in your box.'],
    [null, '“The Burning Glass: send one. If there are none left, take the Keeper’s own.”'],
    [null, 'The Keeper’s own. That means they would burn an omen that belongs to Posy.'],
    [null, 'Every page has the same stamp on it: a candle with three wicks. There isn’t a name anywhere.'],
    ['sable', 'It’s on every box, too. I’ve asked everybody I know. Nobody can tell me whose it is.'],
    ['sable', 'Cal Tarrow came here last week. He cut out one page, said thank you to the book, and left.'],
    [null, 'You take the book with you. Posy has to see this.'],
    ['@knock'], [null, 'Then you hear something knock. You’ve missed one. A very small one.'],
  ],
  bookAgain: [[null, 'Eight lamps. Page after page of orders. And on every page, the candle with three wicks.']],
  kitelet: [
    [null, 'You lift the lid. A little paper kite looks up at you. Somebody has drawn a face on it.'],
    ask('sable', 'Well, say something to it. It won’t bite. It’s paper.', [
      { text: '“Come with me.”', then: [[null, 'It winds its string round your wrist, twice, and ties the knot itself.']] },
      { text: '“You’re free. Off you go.”', then: [[null, 'It flies as far as the door. Then it comes back, and ties its string round your wrist.']] },
    ]),
    ['sable', 'That’s a Kitelet. And that’s an oath. It didn’t even wait to be asked!'],
  ],
  warning: [
    ['sable', 'Now listen to me, because this isn’t acting. I’m frightened.'],
    ['sable', 'The woman with the lion is Rhona Harrow. They call her the Lioness. She’s one of us, the Unsworn.'],
    ['sable', 'When the last box is empty, she’s going to break the lamp, so it can never burn another omen.'],
    ask('sable', 'And we’ve just emptied the last box.', [
      { text: 'But the caravans need that lamp!', then: [['sable', 'I told her that. She laughed. She always laughs. That’s what frightens me.']] },
      { text: 'Can’t you stop her?', then: [['sable', 'Me? I do entrances, and I do exits. …No. I’ve tried. She just laughs.']] },
    ]),
    ['sable', 'Go and warn your Keeper. There’s a stair up the high rock, south of here. Run.'],
  ],
  lioness: [
    ['@lion'], [null, 'It’s evening outside. But the yard is hot, like an oven with its door open.'],
    [null, 'A lion is lying by the gate. It’s made of black glass, and there’s white fire inside its ribs.'],
    ['@rhona'], ['rhona', 'That’s Glarion. Don’t mind him. He only looks like the end of the world.'],
    ['rhona', 'Look at you, with a Kitelet tied to your wrist! He picked you, didn’t he? They know who’s kind.'],
    [null, 'She holds up a small leather collar. There’s nobody in it.'],
    ask('rhona', 'Do me a favour, cub. Do you know whose this was?', [
      { text: 'No. I’m sorry.', then: [['rhona', 'No. Nobody does. But thank you for being sorry. Most people just run.']] },
      { text: 'Isn’t it yours?', then: [['rhona', 'It must be! I woke up one day, and it was on my belt. I can’t tell you who used to be in it.']] },
    ]),
    [null, 'She laughs. It’s a warm, friendly laugh, and it makes the back of your neck go cold.'],
    ['rhona', 'What’s your own one called? …{partner}. Write that down, cub. Write it somewhere that isn’t your head.'],
    ['rhona', 'Now, be good, and keep away from the lamp tonight. I’m going to break it.'],
    ['rhona', 'I like you. I’d hate you to be standing underneath.'],
    ['@lion'], [null, 'The lion gets up. His mane is twelve petals of glass, and you can see yourself in every one.'],
    ['@gone'], [null, 'And then they’re gone. Where the lion was lying, the sand has melted into glass.'],
  ],

  // 7 vkeeper
  posy2: [
    ['posy', 'Hello! I’m Posy! I’m the Keeper of the… wait. Wait, wait, wait.'],
    ['posy', '“{name}. Kind. Sandy boots. LET THEM IN.” You’re {name}! You went to look! And you came BACK!'],
    ask('posy', 'So? What was in the crates?', [
      { text: 'Omens. Hundreds of them, for the lamps.' },
      { text: 'Give her the order book.', then: [[null, 'She reads it slowly, with one inky finger under the words.']] },
    ]),
    ['posy', '…Oh. Yes. I think I knew that. I think I find it out every time.'],
    [null, 'You show her the line about her own lamp. “If there are none left, take the Keeper’s own.”'],
    ['posy', 'They mean Aeonstead. He’s my tortoise. He’s two and a half metres tall, and he’s had a cold.'],
    ['posy', 'Well, they can’t have him.'],
    [null, 'You tell her that the Lioness is coming tonight, to break the lamp.'],
    ['posy', 'Oh, I know about THAT! She came and told me. She was ever so nice about it. I wrote it down.'],
    ['posy', '“The Lioness. Tonight, after tea. Get a broom, for the glass.”'],
    ['posy', 'But there’s a caravan tonight. If she breaks the lamp, they’ll be out there in the dark.'],
    ['posy', 'So we’ve got to stop her. And I need to know if you’re strong enough.'],
  ],
  posyAsk: [
    ask('posy', 'Will you battle me? I’m better than I look. I’ve got a note that says so. I wrote it for a bad day.', [
      { text: 'I’m ready.', id: 'fight', then: [['posy', '“You’re good at this. Love, Posy.” See? Right, here we go!']] },
      { text: 'Give me a minute.', id: 'later', then: [['posy', 'All right! If I say hello again when you come back, just say hello.']] },
    ]),
  ],
  posyAgain: [['posy', 'Hello! I’m P… no, I’ve got this. You’re {name}. We’re having a battle!']],
  posyLoss: [
    ['posy', 'Oh no. Oh, sorry! Sit down. Have some water. Have a fig.'],
    ['posy', 'I wrote down exactly how I did it. You can have it. Then you can use it on me.'],
  ],
  posyWin: [
    ['posy', 'You’re GOOD! You’re really, really good! Hang on, I’m writing that down.'],
    ['posy', 'Here, have this. It’s a chip off the big lens. I was dusting. I don’t want to talk about it.'], ['@gift'],
    ['posy', 'Now come inside. I want to show you something.'],
  ],
  room: [
    ['posy', 'This is my room. Mind the paper.'],
    ['@wall'], [null, 'One whole wall is covered in notes, from the floor to the roof. They’re all in Posy’s writing.'],
    ['@posy'], ['posy', 'That’s shopping. That’s birthdays. That’s how to get home. But these four are special.'],
    ['posy', 'I’ve burned four omens in this lamp. I wrote each of them down first, so I’d remember.'],
    ['@wall'], [null, 'You read them. In each one there’s a gap, where a name has disappeared.'],
    [null, '“Number one. ████ sleeps on my feet. I gave him a biscuit first.”'],
    [null, '“Number two. ████ sings when it rains. It never rains here. She sings anyway.”'],
    [null, '“Number three. I told ████ that it wouldn’t hurt. I hope that was true.”'],
    [null, '“Number four. Don’t give them names, Posy. It’s worse when they’ve got names.”'],
    ['@posy'],
    ask('posy', 'Aren’t they nice? I read them every night.', [
      { text: 'Do you remember them?', then: [['posy', 'No.']] },
      { text: 'They’re lovely.', then: [['posy', 'They are, aren’t they? I wish I knew who they were about.']] },
    ]),
    ['posy', 'I don’t remember one of them. Not even a bit. It’s like reading somebody else’s letters.'],
    ['posy', 'Everyone forgets an omen when it burns. But I LIVED with them. So I lost all those days as well.'],
    ['posy', 'That’s all it is, really. My head’s got holes in it, where they used to be.'],
    [null, 'She looks at the wall for a while. Then she turns round, with a big smile.'],
    ['posy', 'Hello! I’m Posy! I’m the Keeper of…'],
    [null, 'She stops.'],
    ['posy', '…Oh.'],
    ask(null, 'You can see her wondering how many times she has said it.', [
      { text: '“Hello, Posy. I’m {name}.”', then: [['posy', 'You’re very good at that. …Thank you.']] },
      { text: '“It’s all right. I’m still here.”', then: [['posy', 'I know you are. I’ve got it written down.']] },
    ]),
  ],
  firstBook: [
    ['posy', 'Anyway! Look at this. It’s the first Keeper’s book. It’s sixty years old. It was under my bed.'],
    ['@book'], [null, '“The lamp runs on stories,” it says. “An omen is a story that can walk. So we give it omens.”'],
    ['@posy'], ['posy', 'And here, on the last page. “Burned tonight:” and then a gap. The name’s gone. Same as mine.'],
    [null, 'But somebody shut this book while the ink was wet. There’s a smudge on the other page, back to front.'],
    ['posy', 'Ooh! We need a mirror. My omen’s made of them! Reflectre, come here! No, don’t do the face.'],
    [null, 'In the mirror you can read it. “Burned tonight: the Tidewife. The sea has gone out.”'],
    ask(null, 'So there was an omen who brought in the tide. And sixty years ago, this lamp burned her.', [
      { text: '“That’s why there’s no sea.”' },
      { text: '“And everybody forgot her.”' },
    ]),
    ['posy', 'We burned the SEA? And nobody could remember, so nobody could ever tell us why it went!'],
    ['posy', 'What was her name again? The… no. It’s gone. It won’t stay in. You’ll have to keep it for me.'],
  ],
  dust1: [['juno', 'SHIPWRECK! …Hello, you must be the Keeper. SHIPWRECK! Come and look at the SKY!']],
  dust2: [
    [null, 'Outside, half the sky has turned brown.'],
    ['@juno'], ['juno', 'It’s a dust storm! It’s right on top of the dunes, and the caravan’s still out there!'],
    ['juno', 'There are forty people! It’s a school trip! They were going to Far Landing, to see the SEA!'],
    ['@posy'], ['posy', '“Caravan on Thursday, with a SCHOOL. Lamp must be BRIGHT.”'],
    ['@lamp'], [null, 'You all look up at the lamp. It’s hardly even glowing.'],
    ['@posy'], ['posy', 'They can’t see the road without it. It has to be fed. It has to be now.'],
    ['posy', 'It’s all right. I know what to do. I just need some paper.'],
  ],

  // 8 vharrow
  readyAsk: [
    ask('posy', 'I’ll mend your omens. And will you stay here with me, for a bit?', [
      { text: 'I’m staying.', id: 'go' },
      { text: 'I’ll be back in a minute.', id: 'later', then: [['posy', 'All right. Quick, though. Please.']] },
    ]),
  ],
  paper: [
    [null, 'Posy is leaning on Aeonstead, writing as fast as she can.'],
    ['posy', '“He snores.” “He likes figs.” “There’s a tiny town inside him, and it’s always falling down, very slowly.”'],
    ['posy', '“I found him when I was nine. He was the size of a bun.”'],
    ['posy', 'Have you got any paper? I’ve run out of paper.'],
    ask(null, 'Then you understand. The lamp needs an omen, and she’s going to give it hers.', [
      { text: '“Posy, don’t.”', then: [['posy', 'There are children out there, {name}.']] },
      { text: 'Give her the order book, to write in.', then: [[null, 'She turns it over, and writes on the back. “He is scared of ducks.”']] },
    ]),
    ['posy', 'It’ll be all right. I’ll forget him. So I won’t be sad. That’s the good part, isn’t it?'],
    [null, 'Aeonstead puts his great stone head on her shoulder, and leaves it there.'],
  ],
  rhona1: [
    ['@enter'], ['rhona', 'Put the pencil down, love. I’ll save you the trouble.'],
    ['@rhona'], [null, 'The Lioness has come up the stair. The light from her lion fills the whole rock.'],
    ['rhona', 'Oh, cub. I did ask you not to be here.', 'vlioness'],
    ['rhona', 'And who’s this? You’re only a cub! I’m Rhona. Stand over there, there’ll be splinters.', '!vlioness'],
    ['rhona', 'It’s very simple. No lamp, no burning. I break the glass, and nobody ever has to do that again.'],
    ['juno', 'There are forty people out there! They’ll never find the road!'],
    ['rhona', 'I know. I can hear their bells.'],
    ['rhona', 'I was a champion, you know. I lit three lamps, and I saved three towns. This was the last one.'],
    ['rhona', 'They gave me flowers. And then I found a collar on my belt, with nobody in it.'],
    [null, 'The buckle has worn thin. Somebody must have done it up every morning, for years.'],
    ['rhona', 'I remember ten years of walking. I can’t remember who I was walking with! Ha!'],
    ask('rhona', 'You’re the one Sable told me about! You lit a lamp, and you still remember what it burned. How, cub?', [
      { text: 'I don’t know.', then: [['rhona', 'No. Nobody does. I’d give both my hands to know.']] },
      { text: 'It saved my life.', then: [['rhona', 'I expect mine did, too. You’d think I’d remember a thing like that.']] },
    ]),
    ask('rhona', 'Now step aside. There are always forty people. If I stop to count them, I’ll never do it.', [
      { text: '“No.”', then: [['rhona', 'Good for you. I’d have said the same, once.']] },
      { text: '“That fire hurts your lion. It’s on the old window.”', if: 'window5', set: 'vhurt', then: [
        [null, 'She stops laughing.'],
        ['rhona', '…He never told me that.'],
        ['rhona', 'He wouldn’t, would he? We’re as bad as each other, him and me.'],
      ] },
    ]),
    ['rhona', 'Up you get, Glarion. Show them what noon looks like.'],
  ],
  rhonaAgain: [['rhona', 'Up again? I do like you, cub. It’s such a pity.']],
  rhonaLoss: [
    ['rhona', 'Stay down, cub. It’s easier, down there. I’ve tried it.'],
    ['posy', 'Get up! Please get up! I can’t stop her by myself! I’m only little!'],
  ],
  rhonaLossAsk: [ask(null, 'Posy and Aeonstead are standing between the lion and the lamp.', [
    { text: 'Get up and fight.', id: 'fight' },
    { text: 'Go and rest first.', id: 'later', then: [['posy', 'I’ll read her my notes! ALL of them! That’ll take ages!']] },
  ])],
  rhonaWin: [
    [null, 'Glarion lies down. The fire in his ribs sinks to a glow.'],
    ['@rhona'], ['rhona', 'Ha. …Well. There it is. You’ve won, cub.'],
    ['rhona', 'I won, too. Three times. Now look up, and see what you get for it.'],
  ],

  // 9 vtell
  dark: [
    ['@lampout'], [null, 'The lamp has gone out. Nobody broke it. It just had nothing left to burn.'],
    ['@bells'], [null, 'Now there’s only the wind. And far away, the bells of the caravan. They’re going the wrong way.'],
    ['@juno'], ['juno', 'They’re lost! They can’t see! Somebody DO something!'],
    ['@posy'], ['posy', 'It wants an omen. That’s all it ever wants. …Come on, old man.'],
    [null, 'Aeonstead gets up. He walks to the lamp by himself, very slowly, and lies down in front of it.'],
    ['posy', 'I’ll read about you every night. I won’t know who you are. But I’ll read it every night. I promise.'],
    ['@rhona'], ['rhona', 'It doesn’t help, love.'],
    [null, 'She isn’t laughing now.'],
    ['rhona', 'I’ve got a collar. You’ll have some paper. It doesn’t help at all.'],
    ['@posy'],
    ask(null, 'You think of the first Keeper’s book. “The lamp runs on stories. An omen is a story that can walk.”', [
      { text: '“It doesn’t need HIM. It needs a story.”' },
      { text: '“Has anybody ever just TOLD it a story?”' },
    ]),
    ['posy', 'You mean, just TELL it one? Out loud? …Nobody’s ever tried that. I’d have written it down.'],
    ['@juno'], ['juno', 'You’ve got one, Shipwreck. You’ve got one that nobody else has got.'],
    [null, 'She’s right. In the whole world, you’re the only person who still knows it.'],
    ['@sit'], [null, 'So you sit down in front of the dark glass, and you begin.'],
  ],
  tale1: [
    ['hero', '“There was once an omen called the Lull. It had no teeth, and it had no thunder.”'],
    ['hero', '“So nobody ever made much noise about it.”'],
    [null, 'Nothing happens. The glass stays dark.'],
    ask('hero', '“Eleven waves belong to the sea, and they’re all loud. But the twelfth wave…”', [
      { text: '“…is the biggest one of all.”', then: [
        ['juno', 'No. It’s here, on my arm. “Eleven for the rocks, and ONE to bring you home.” It’s the quiet one.', 'taught'],
        ['juno', 'But you said nobody made any noise about it. So it can’t be big. It must be a SMALL one.', '!taught'],
        ['hero', '“…comes in small. It comes in small, and it carries you home.”'],
      ] },
      { text: '“…comes in small, and it carries you home.”' },
      { text: '“…never comes at all.”', then: [
        ['juno', 'It came for YOU, though. You’d have drowned. Tell it properly.'],
        ['hero', '“…comes in small. And it carries you home.”'],
      ] },
    ]),
  ],
  thread1: [
    ['@verse1'], [null, 'Deep in the glass, one thread of light wakes up. It’s blue and green, and as thin as a hair.'],
    ['posy', 'It LIKED that! Did you see? Go on! Don’t stop!'],
  ],
  tale2: [
    ['hero', '“One winter, a storm came into the harbour, and it wouldn’t leave.”'],
    ask('hero', '“Everybody was afraid. So the Lull…”', [
      { text: '“…tore the storm to pieces.”', then: [
        ['rhona', 'What with? You said it had no teeth.'],
        [null, 'Everybody looks round. She seems surprised to hear herself.'],
        ['hero', '“…lay down across the harbour mouth, and held its breath.”'],
      ] },
      { text: '“…ran away, and hid.”', then: [
        ['posy', 'It didn’t! Did it? Oh, please say it didn’t.'],
        ['hero', '“No. It lay down across the harbour mouth, and held its breath.”'],
      ] },
      { text: '“…lay down across the harbour mouth, and held its breath.”' },
    ]),
  ],
  thread2: [
    ['@verse2'], [null, 'Another thread lights up, and another. Out on the sand, the bells have stopped. They’ve seen something.'],
    ['@song'], [null, 'Beside you, Juno begins to sing, very softly. She’s reading the words off her arm.', 'taught'],
    [null, 'Beside you, Juno has begun to hum. She doesn’t seem to know that she’s doing it.', '!taught'],
    [null, 'Behind you, the Lioness has sat down on the ground. She’s listening too.'],
  ],
  tale3: [
    ['hero', '“It held its breath for three nights. And the storm went quiet, and everybody slept.”'],
    ['hero', '“In the morning, nobody asked why.”'],
    ask('hero', '“But when it is quiet…”', [
      { text: '“…say who made it quiet.”' },
      { text: '“…go back to sleep.”', then: [
        ['rhona', 'No. NO! That’s how you lose them! Somebody has to SAY it! Say who it WAS!'],
        ['hero', '“…say who made it quiet.”'],
      ] },
      { text: '“…don’t make a sound.”', then: [
        ['juno', 'No! Everybody kept quiet, and that’s how it got lost! You’ve got to SAY it, Shipwreck!'],
        ['hero', '“…say who made it quiet.”'],
      ] },
    ]),
    ['hero', '“Once, it carried me out of the sea. And I never said thank you.”'],
    [null, 'Nobody moves. The wind has dropped. The whole dark desert is waiting to hear.'],
    ask('hero', '“It was…”', [{ text: '“…the Lull.”' }]),
  ],
  caught: [
    ['@catch'], [null, 'The lamp has caught. It isn’t yellow any more. It’s blue and green, like the sea.'],
    ['@desert'], [null, 'The light rolls out across the desert, slowly, like one small wave coming in.'],
    ['@bells'], [null, 'And far out on the sand, the bells turn round.'],
  ],
  after: [
    ['@posy'], ['posy', 'He’s still here! Aeonstead! He’s STILL HERE! And I still KNOW him! He snores! He likes figs!'],
    ['posy', 'It didn’t burn anybody. It just wanted somebody to talk to it.'],
    ['@juno'], ['juno', '“Eleven for the rocks, and one to bring you home.”'],
    ['juno', 'I’m not reading it, Shipwreck. My sleeve’s down. I REMEMBER it.', 'taught'],
    ['juno', 'That’s what Cal wanted me to say! That’s OUR song! I REMEMBER it!', '!taught'],
    ['juno', 'I can hear him singing it. He had a cold. He sang the whole thing through his nose.'],
    ['@collar'], [null, 'Rhona is looking at the collar in her hands. There’s a word on it. There was never a word on it before.'],
    ['rhona', 'It says… “Dandelion”.'],
    ['rhona', 'People called me the Lioness before I ever met Glarion. I never knew why. …I had a DandeLION.'],
    [null, 'She tries to laugh. It doesn’t come out as a laugh.'],
    ['posy', 'I’ve written it down. Stand still, I’m pinning it on you. There. In case it falls out again.'],
  ],
  caravan: [
    [null, 'The caravan comes in at midnight. Forty people, all of them grey with dust, and all of them safe.'],
    [null, 'The woman driving the first cart rubs the dust from her eyes. She looks just like Tully. It’s Tully’s mum.'],
    [null, 'They all saw the light. And somehow, they all heard the story.'],
    ask(null, 'The smallest one walks right up to you. “Who’s the Lull?” she says. “Tell it again.”', [
      { text: '“There was once an omen called the Lull…”' },
      { text: '“First, you have to count to twelve.”' },
    ]),
    [null, 'So you tell it again.'],
  ],
  pageBack: [[null, 'And in your Ledger, the first page has come back. This time it’s in your handwriting.']],

  dawn: [
    [null, 'Morning. The lamp is still burning, blue and green, and nobody has fed it anything.'],
    ['@posy'], ['posy', 'Hello, {name}!'],
    [null, 'She hasn’t looked at a single note.'],
    ['posy', 'I’ve worked it out! When a lamp BURNS a story, everybody loses it.'],
    ['posy', 'But when you TELL it a story, everybody gets it!'],
    ['posy', 'So I’m going to tell it one every night. And look what it gave me back! Number one!'],
    ['posy', 'There used to be a gap. Now it says, “BUTTON sleeps on my feet.” …Hello, Button.'],
    ['@rhona'], ['rhona', 'I lit two other lamps. If this one gives names back, then maybe they will, too.'],
    ask('rhona', 'So I’m going back there, to sit in front of them and tell stories. Me! The Lioness!', [
      { text: 'What will you tell them?', then: [['rhona', 'I’ll start with “Dandelion”. It’s only one word. But it’s a good one.']] },
      { text: 'They’ll like you.', then: [['rhona', 'They’d better. I’m told I’ve got a lovely laugh.']] },
    ]),
    ['rhona', 'And him, he’s coming with me. We’ve had a talk. From now on he’s going to tell me when it hurts.', 'vhurt'],
    ['rhona', 'You find out who owns that candle, cub. When you do, send for me. I won’t be laughing.'],
    ['@posy'], ['posy', 'Oh! And I found that card! It was pinned under “Buy string”! It’s for “Juno”. Who’s Juno?'],
    ['@juno'], [null, 'Juno has been standing in front of that coat since yesterday.'],
    ['juno', 'That’s ME! That’s my name! That’s his WRITING!'],
    [null, 'It’s a postcard, with a heron on it. Somebody has crossed out “heron”, and written “kingfisher, mostly”.'],
    [null, '“Juno. If you are reading this, you did not stay at home. I did not think that you would.”'],
    [null, '“I have gone to find the candle with three wicks. Please do not follow me.”'],
    [null, '“You will follow me. So wear a scarf. Cal.”'],
    ['juno', '…I AM wearing a scarf.'],
    ['@posy'], ['posy', 'Names stay put now! So go and tell Mr Brack who used to bring the tide in. He’s waited sixty years.'],
  ],

  // 10 vend, when you have ridden down to Old Brack's boat
  sea: [
    [null, 'The whole town has come down to the old harbour. Old Brack is sitting in his boat, the same as ever.'],
    ['brack', 'Morning. Tide’s late.'],
    ['posy', 'It isn’t late, Mr Brack. My lamp burned the omen who used to bring it in. {name} knows who.'],
    ask('brack', 'Who was it, then?', [{ text: '“The Tidewife.”' }]),
    [null, 'You wait for it to fall straight out of his head. It always does.'],
    ['brack', 'The Tidewife.'],
    [null, 'It doesn’t fall out.'],
    ['brack', 'That’s HER. When the tide turned, you took off your hat, and you said good evening to her.'],
    ['brack', 'I knew there was somebody. I’ve sat here for sixty years, trying to think who it was.'],
    [null, 'He takes off his hat.'],
    ['brack', 'Evening, missus. Sorry to keep you waiting.'],
    [null, 'Nothing happens. Nobody laughs at him.'],
    ['@tide'], [null, 'Then something cold runs over your boots.'],
    ['@shore'], [null, 'It’s the sea. It’s only as deep as your hand, and it’s coming in across the sand without a sound.'],
    [null, 'Twenty-two children, who have never seen the sea before, run straight into it with their shoes on.'],
    [null, 'The old boat creaks. It lifts. And for one moment, it floats.'],
    ['@tidewife'], [null, 'And far out, where the sky stops, somebody gets up. She’s as tall as the weather.'],
    [null, 'She’s got the moon behind her, and the whole sea in her arms, like washing.'],
    ['@brack'], ['brack', 'There she is. …Only sixty years late.'],
    ['@ebb'], [null, 'Then the water slides away again. But it leaves a line on the sand, all the way up to the town.'],
    ['brack', 'She’ll be back. You’ve just got to keep on saying good evening.'],
  ],
  office: [
    [null, 'A long way away, in a quiet office, somebody is reading a list of eight lamps.'],
    [null, 'They’re wearing grey gloves. On the desk there’s a candle, with three wicks.'],
    [null, 'The glove crosses out the lamp on Gannet’s Rest. Then it crosses out the Burning Glass.'],
    [null, 'Then it turns to a clean page, and writes down one name.'],
    [null, '“{name}.”'],
  ],

  /* ---------------------------------------------------------------- side roads */
  dogLost: [
    ['finch', 'Have you seen Biscuit? The town gate opened, and he shot through it like a cork out of a bottle!'],
    ['finch', 'He’s a ship’s dog. He’s never been so far from the water. I bet he’s gone to look for some.'],
    ask('finch', 'There’s a pool out in the dunes, they say. It’s only there around noon. Would you look for him?', [
      { text: 'I’ll find him.', set: 'vdog', then: [['finch', 'Bless you! It’s south-east of the tallest dune, the one with a ship’s mast on top.']] },
      { text: 'Not now.', then: [['finch', 'He’ll be all right for a bit. He ate my breakfast. And the cook’s.']] },
    ]),
  ],
  dogNoon: [
    [null, 'A pool of blue water, in the middle of the sand. Biscuit is sitting in front of it.'],
    [null, 'He puts a paw in. The paw comes out dry. He looks at you as if it’s your fault.'],
  ],
  dogSand: [
    [null, 'An empty hollow in the sand. Biscuit is sitting in front of it, waiting for the water to come back.'],
  ],
  dogFollow: [
    [null, 'Then he sees your bootlace, and he cheers up. He’ll follow you now.'],
    [null, 'Captain Finch is waiting for him, back at Far Landing.'],
  ],
  dogBack: [
    ['finch', 'BISCUIT! You bad, bad, WONDERFUL dog!'],
    [null, 'Biscuit bites her bootlace, and holds on.'],
    ['finch', 'So now I owe you for sixty people and a dog, and then the same dog again.'],
    ['finch', 'Here. It’s off my own ship. We used it to see how deep the water was. I won’t need it here.'],
  ],
  firstWindow: [[null, 'An old window, standing all by itself in the sand. There are words in the glass.']],
  allWindows: [[null, 'That was the last of the five windows. Now you know the whole story of the lion that swallowed the noon.']],

  /* ---------------------------------------------------------------- home again, when it is over */
  homeOda: [
    ['oda', 'You’re home, love! Look at you. You’ve got sand in your ears.'],
    ['oda', 'Go on, then. Tell me that word of yours. I’ll only lose it, but I like to hear you say it.'],
    ask('oda', 'What was it again?', [{ text: '“The Lull.”' }]),
    [null, 'You wait for it to slip away from her. It always does.'],
    ['oda', 'The Lull.'],
    [null, 'She looks at the bell with no name on it. She looks at the eight marks on her door frame.'],
    ['oda', 'The LULL. It’s staying. {name}, it’s still HERE. I’ve got it. I’ve still got it.'],
    [null, 'She pulls the wool out of the bell, and she rings it.'], ['@ring'],
    [null, 'All over Lowbell, doors open.'],
    [null, 'Without thinking, you count the waves. Nine. Ten. Eleven.'],
    ['@twelfth'], [null, 'And the twelfth one comes in small.'],
  ],
  homeStone: [[null, 'Somebody has cut the words into this stone again. The edges are sharp and new.']],
  homeStone2: [[null, 'And underneath, in small letters: “It was the Lull. O. Quill.”']],
};

/* ------------------------------------------------------------------ the five old windows */

export const STONES = [
  { text: ['Once, the sun forgot to set.', 'It stood at noon for forty days.'] },
  { text: ['The wells dried up.', 'The sand began to melt.'] },
  { text: ['A lion came out of the rocks, and looked at the sun for a long time.'] },
  { text: ['Then it opened its mouth and swallowed the noon.', 'And there was evening.'] },
  { text: ['It has never told anybody how much it hurts.'] },
];

/** The Lull’s page in the Ledger once the lamp has been told (flag `vtell`): your own handwriting this time. Same shape as LULL_PAGE in script.js, nothing left to find. */
export const LULL_BACK = {
  title: 'The Lull',
  sub: 'The twelfth wave',
  hand: '{name}',
  entry: 'It carried me out of the sea, and nobody remembered it but me. So I told it to a lamp. Now everybody knows.',
  lines: ['It has no teeth and no thunder.', 'Eleven waves belong to the sea. The twelfth is the Lull’s. It comes in small.', 'One winter a storm came into the harbour and wouldn’t leave.', 'The Lull lay down across the harbour mouth, and held its breath for three nights.', 'When it is quiet, say who made it quiet.'],
};

/* ------------------------------------------------------------------ townsfolk: newest matching set wins, lines take turns */

export const TALK = {
  noor: [
    { if: 'vend', says: [
      [['noor', 'I gave everyone a cup of water last night, and I told them about the Lull. I’ve got less water now.'], ['noor', 'I’ve still got all of the story. Water doesn’t work like that.']],
      [['noor', 'I tasted that sea. It was salty. It’s no use to me at all. I cried anyway.']],
      [['noor', 'Rhona stopped for a drink on her way out. She said thank you twice. Once was for Dandelion.']],
    ] },
    { if: 'vtell', says: [
      [['noor', 'They came in at midnight. Twenty-two cups, all used. I’ve never been so happy to do the washing-up.']],
      [['noor', 'Go and see Old Brack. Somebody ought to tell him he was right.']],
    ] },
    { if: 'vstorm', says: [
      [['noor', 'We’ve put a lamp in every window. It isn’t enough. They can’t see us from out there.']],
      [['noor', 'There are twenty-two children in that caravan. I’ve put out twenty-two cups.']],
    ] },
    { if: 'vkiln', says: [
      [['noor', 'Omens? In all those crates? …Those carts always stopped here for water. And I never asked.']],
      [['noor', 'I worked at the Kiln when I was young. Then somebody bought it, and sent us all home. We never saw who.']],
    ] },
    { if: 'vposy', says: [
      [['noor', 'So you’ve met Posy. If she says hello twice, just say hello twice. It’s no trouble.']],
      [['noor', 'She used to know everybody’s birthday. She never missed one. Then one year she missed her own.']],
      [['noor', 'She came down once to ask me what her favourite colour was. We tried them all. It’s yellow.']],
    ] },
    { if: 'vjuno', says: [
      [['noor', 'You didn’t run away. I like that in a person.']],
      [['noor', 'There are five old windows out on the sand. Coloured glass, all on their own. They tell a story about a lion.'], ['noor', 'If I had to meet that woman, I’d want to have read them first.']],
      [['noor', 'If you give away a cup of water, you’ve got one cup less. That’s my whole job, that sum.']],
    ] },
    { if: 'vboard', says: [
      [['noor', 'The gate’s at the east end of town. Your friend is shouting at it. It’s a gate. It won’t mind.']],
      [['noor', 'If you give away a cup of water, you’ve got one cup less. That’s my whole job, that sum.']],
    ] },
    { if: '', says: [
      [['noor', 'The boatyard’s just north-east of here. Listen for the hammering. Tully never stops.']],
      [['noor', 'People ask me what’s at the bottom of the well. Water. I check every morning. I always feel better after.']],
    ] },
  ],
  tully: [
    { if: 'vend', says: [
      [['tully', 'I put one of my boats in that water. It FLOATED! For four whole seconds! I TOLD everyone they float!']],
      [['tully', 'If the sea’s coming back, I’ve got eleven boats to paint. I never did the bottoms. Nobody ever looked.']],
      [['tully', 'Mum took me to see the lamp. I told it a story about a boat. It went all wobbly. I think it was laughing.']],
    ] },
    { if: 'vtell', says: [
      [['tully', 'Mum’s HOME! She says they saw a blue light, and they could hear somebody telling a story. Was that YOU?']],
      [['tully', 'You can have a new board. You can have ALL the boards. You can have my HAMMER.']],
    ] },
    { if: 'vstorm', says: [
      [['tully', 'My mum drives the first cart. She says she could do that road with her eyes shut.'], ['tully', '…She’s going to have to.']],
      [['tully', 'I’d go out and get them. I’ve got a board. But Noor says one Spar out there is enough.']],
    ] },
    { if: 'vkiln', says: [
      [['tully', 'It’s Thursday! Mum’s bringing the caravan in tonight, with a whole school! I’m going to show them my boats.']],
      [['tully', 'You met the Lioness? Did the lion growl? People say it doesn’t growl. They say it TICKS.']],
    ] },
    { if: 'vposy', says: [
      [['tully', 'I made Posy a chair, for when she’s watching the road. She’s pinned a note on it. The note says “chair”.']],
      [['tully', 'You can jump further if you wait till the very top of the dune. The very, VERY top.']],
    ] },
    { if: 'vjuno', says: [
      [['tully', 'Your friend’s fallen off eleven times. I’m not laughing. I’m just writing it down.']],
      [['tully', 'My mum drives the caravan. She comes home every Thursday. She’s the best driver there is.']],
      [['tully', 'Lean before the corner. Everybody leans AFTER the corner. That’s just falling over.']],
    ] },
    { if: 'vboard', says: [
      [['tully', 'Go on! Take it out on the sand! The gate’s just past the big bell tower.']],
      [['tully', 'It’s the best board I’ve ever made. I say that about all of them. It’s always true.']],
    ] },
    { if: '', says: [[['tully', 'Have you seen Noor yet? She’s at the well. I’m not allowed to lend boards to people she hasn’t met.']]] },
  ],
  brack: [
    { if: 'vend', says: [
      [['brack', 'See that line in the sand? That’s a tide line. It’s the first one in sixty years. Don’t step on it.']],
      [['brack', 'I say good evening to her every night. It’s nice, having somebody to say it to.']],
      [['brack', 'They always said I was a daft old man, waiting for the tide. Now they bring their own chairs.']],
    ] },
    { if: 'vstorm', says: [[['brack', 'I saw a sky like that once before. In the morning, there was no sea.']]] },
    { if: 'vkiln', says: [
      [['brack', 'They think I’m a daft old man. But somebody ought to be here when she gets back.'], ['brack', '…“She”? Did I say “she”? That’s funny. I meant the tide.']],
      [['brack', 'You’ve got a kite on your arm. In my day it was parrots.']],
    ] },
    { if: 'vposy', says: [
      [['brack', 'Posy brings me soup. Some days she brings it twice. I never tell her. It’s good soup.']],
      [['brack', 'I was twenty when the sea went. I went to bed beside it, and I woke up beside this.']],
    ] },
    { if: 'vjuno', says: [
      [['brack', 'When the tide turned, you always took off your hat, and said good evening to somebody. Now who was that?']],
      [['brack', 'My boat’s called the Good Evening. I painted that on her myself. I can’t remember why.']],
    ] },
    { if: 'vboard', says: [[['brack', 'So that’s a slipboard. A boat with no water under it. …Well, I can’t talk.']]] },
    { if: '', says: [
      [['brack', 'I’m waiting for the tide. You can laugh. Everybody does. I’ve got a good seat.']],
      [['brack', 'Afternoon. No, not yet. I’d have shouted.']],
    ] },
  ],
  crispin: [
    { if: 'vend', says: [
      [['crispin', 'Three people asked me for a story today. So I gave them one. For nothing! I had to lie down.']],
      [['crispin', 'I’ve written to my sister. I told her about the Lull. She’ll say she had one first.']],
    ] },
    { if: 'vtell', says: [[['crispin', 'I said that if they came home, it was all free. So it was! All night long!'], ['crispin', '…It’s morning now.']]] },
    { if: 'vstorm', says: [
      [['crispin', 'I sold that caravan a map. It was a very pretty map.'], ['crispin', '…It wasn’t a very good map.']],
      [['crispin', 'If they come home, everything’s half price. No. If they come home, it’s FREE. Just let them come home.']],
    ] },
    { if: 'vkiln', says: [
      [['crispin', 'You met her too? And she laughed? I hear it when I’m trying to sleep. It’s such a NICE laugh.', 'vlioness'], ['crispin', 'You were at the Kiln, and you didn’t meet the Lioness? Don’t tell her I said hello.', '!vlioness']],
      [['crispin', 'A candle with three wicks? I’d remember that. I’d have sold it to somebody.']],
    ] },
    { if: 'vjuno', says: [
      [['crispin', 'She stopped me once, you know. The woman with the lion. She took my whole cart apart, laughing.'], ['crispin', 'She was looking in all the boxes. Then she held up an empty collar, and asked me whose it was.'], ['crispin', 'I said I didn’t know. So she put my cart back together. Better than before! I’ve never been so frightened.']],
      [['crispin', 'Your friend’s brother? Tall, sad, very polite. I sold him a hat. He didn’t want a hat. He was being kind.']],
    ] },
    { if: 'vboard', says: [[['crispin', 'You’re going out on the dunes? You’ll want salve. And bandages. And courage, but I’ve sold out of that.']]] },
    { if: 'vtown', says: [[['crispin', 'You want a slipboard? I’ve got a door. It’s very nearly the same thing. …No? Tully’s, then.']]] },
    { if: '', says: [[['crispin', 'Bett and I don’t compete. We don’t even speak. It works very well.']]] },
  ],
  finch: [
    { if: 'vend', says: [
      [['finch', 'I felt the Anne LIFT this morning. I thought I’d been at the cheese again.']],
      [['finch', 'Sixty people on my ship, and forty in that caravan. That’s a hundred people you’ve got home. And a dog.']],
    ] },
    { if: 'vtell', says: [[['finch', 'I saw your light from here! I counted them in, all forty. That’s twice you’ve made me cry. Go away.']]] },
    { if: 'vstorm', says: [[['finch', 'I know what it’s like out there. You look for a light, and there isn’t one.'], ['finch', 'You were our light. So go and be theirs.']]] },
    { if: 'vjuno', says: [
      [['finch', 'I bring flour in, and I take glass home. I’ve never once dropped the flour.']],
      [['finch', 'Sixty lives and a dog. I haven’t forgotten. I’ve written it on the sail.']],
    ] },
    { if: 'vboard', says: [[['finch', 'You STAND on it? With no sides? And no biscuits? …I’ll stay with the boat.']]] },
    { if: '', says: [
      [['finch', 'Drydock’s just up the old sea bed. Upside-down ships. You can’t miss it.']],
      [['finch', 'Biscuit doesn’t like it here. He keeps asking me where the sea went. Well, he looks at me.']],
    ] },
  ],
  juno: [
    { if: 'vend', says: [
      [['juno', 'I remember all of it, Shipwreck. He couldn’t say “rocks”. He had a cold. It was “wocks”.']],
      [['juno', '“You will follow me.” He KNOWS me. I’ve read it forty times. I’m keeping it in my hat.']],
      [['juno', 'Cal’s gone to find that candle. So we’re going to find Cal. We just need a map. NOT one of Ambrose’s.']],
    ] },
    { if: 'vtell', says: [
      [['juno', 'Go on, tell Brack! I’m going to walk down. I’m not nervous about the board. I just like walking.'], [null, 'The hare’s ears go PING.']],
      [['juno', 'He spelled my name right. I mean, it’s four letters. But he spelled it RIGHT.']],
    ] },
    { if: 'vstorm', says: [
      [['juno', 'I can hear the bells. That’s them, isn’t it? They’re getting further away.']],
      [['juno', 'Why does she need PAPER? …Shipwreck, go and talk to her. I don’t like it.']],
    ] },
    { if: 'vkiln', says: [
      [['juno', 'He said thank you to a BOOK? …Yes. That’s my brother. He says sorry to doors.']],
      [['juno', 'You go on up. I’m right behind you. I can stay on for nine whole seconds now.']],
    ] },
    { if: 'vposy', says: [
      [['juno', '“Very sad, lovely manners.” That’s HIM! And he left somebody a card? Who? WHO?']],
      [['juno', 'I’m not scared of the sand. I just don’t trust it.'], [null, 'The hare’s ears go PING.']],
    ] },
    { if: 'vjuno', says: [
      [['juno', 'I stayed on for four seconds! …All right, three. The hare’s looking at me.']],
      [['juno', 'Go and find the Keeper. By the rocks, in the east. I’ll catch you up. I WILL.']],
    ] },
    { if: '', says: [
      [['juno', 'Have you got a slipboard yet? Tully’s in the boatyard. Go ON, Shipwreck!']],
      [['juno', 'I tried walking on that sand. I went in up to my knees. I’m still emptying my boots.']],
    ] },
  ],
  posy: [
    { if: 'vend name4', says: [
      [['posy', 'Button, Puddle, Soup and Nobody. I say goodnight to all of them. It takes ages. I love it.']],
      [['posy', 'The lamp likes stories with food in. It went purple for the one about the pie.']],
      [['posy', 'I took some notes off my coat today. I don’t need the one that says “You live here”.']],
    ] },
    { if: 'vend', says: [
      [['posy', 'I’ve asked for people to come up and tell it stories. There’s a list. It’s a very long list.']],
      [['posy', 'Two gaps left. I look every morning, before I put my socks on.', '!name3'], ['posy', 'One gap left. I look every morning, before I put my socks on.', 'name3']],
    ] },
    { if: 'vtell', says: [
      [['posy', 'Go and tell Mr Brack! I’m coming too. I just have to find my other shoe.']],
      [['posy', 'I’ve written it down, look. “The lamp only wanted a story.” I’ve underlined “only”. Twice.']],
    ] },
  ],
  sable: [
    { if: 'vend', says: [
      [['sable', 'I’ve told the Lull’s story to six people today. With gestures. One of them fainted.']],
      [['sable', 'For years I’ve put lamps out. And all I had to do was TALK to one. Me! I never stop talking!']],
    ] },
    { if: 'vtell', says: [[['sable', 'What did you DO? The whole sky went blue! I stood here and clapped. On my own. With a broom.']]] },
    { if: 'vstorm', says: [[['sable', 'I can hear bells out there in the dust. …What are you doing HERE? Go!']]] },
    { if: '', says: [
      [['sable', 'I’m sweeping up. It’s not a very good part. But somebody has to play it.']],
      [['sable', 'No, I didn’t open that door. I came down the chimney. It was NOT one of my better entrances.']],
    ] },
  ],
  rhona: [
    { if: '', says: [
      [['rhona', 'Off you go, cub. Tell the old man. I want to see if it works.']],
      [['rhona', 'Dandelion. Dandelion. …I’m only making sure.']],
    ] },
  ],
};

/** What is said back on the isle once you have been away. These come before chapter one's own sets, and none of them shows until you have sailed. */
export const HOME = {
  oda: [
    { if: 'odaTold', says: [
      [['oda', 'The Lull. The Lull. The Lull. See? I say it to the kettle every morning, just to be sure.']],
      [['oda', 'There are seven more marks on that door frame. Seven more names out there, somewhere. …Imagine.']],
    ] },
    { if: 'vsail !vend', says: [
      [['oda', 'Back already, love? My yard’s so quiet without Juno. I don’t like it. Don’t tell her I said so.']],
      [['oda', 'So the sea just went out, and nobody knows why? …Nobody remembers? Oh, I don’t like that at all.']],
    ] },
  ],
  kid: [
    { if: 'odaTold', says: [
      [['kid', 'It’s Twelve and LULL! I KNEW there was another bit! I froze for so long that a bird sat on me!']],
      [['kid', 'Did you really tell a story to a LAMP? What did it say?']],
    ] },
    { if: 'vsail !vend', says: [[['kid', 'Is it true the houses are upside down? Do they sleep on the CEILING?']]] },
  ],
  fisher: [
    { if: 'odaTold', says: [
      [['fisher', 'It’s for the LULL! My first fish! That’s who it’s for! I told everybody. I told the fish.']],
      [['fisher', 'Nine. Ten. Eleven. …And then the small one. I stood there and cried like a gull.']],
    ] },
    { if: 'vsail !vend', says: [[['fisher', 'A place with no sea? What do they fish for? …Oh. Oh, that’s awful.']]] },
  ],
  gran: [
    { if: 'vend !odaTold', says: [[['gran', 'You’ve got news, love, I can tell. Go and see Oda first. She’s been listening for you.']]] },
    { if: 'odaTold', says: [
      [['gran', 'I got to the end of my song today, love. I’d forgotten what it feels like, to get to the end.']],
      [['gran', 'My Edric always came home on the twelfth wave. I’d lost that bit. Fancy losing that bit.']],
    ] },
    { if: 'vsail !vend', says: [[['gran', 'You’re dry, love. It doesn’t look right.']]] },
  ],
  salvor: [
    { if: 'odaTold', says: [
      [['salvor', 'I’ve remembered my joke about the Lull. …It isn’t very good. I’m so happy.']],
      [['salvor', 'My brother wrote to me. Four pages, and two of them are about his moustache.']],
    ] },
    { if: 'vsail !vend', says: [[['salvor', 'You met Ambrose? Has he still got that thing on his face? …I don’t miss him. Is he eating?']]] },
  ],
  maro: [
    { if: 'odaTold', says: [
      [['maro', 'You just told it a story? …I’ve sat beside this lamp for twenty years.']],
      [['maro', 'I read mine a story last night. It was about a bear. I think it enjoyed it. It went a bit pink.']],
      [['maro', 'I’ll never have to do that again. I sat down on the stairs, and I couldn’t get up for an hour.']],
    ] },
    { if: 'vsail !vend', says: [[['maro', 'The light’s steady. Go and find your answers. I’ll keep the kettle on.']]] },
  ],
  juno: [
    { if: 'odaTold', says: [
      [['juno', 'I sang it to Gran Thrupp, and she sang it back. ALL of it. Then we both had to sit down.']],
      [['juno', 'I’ve told everybody that Cal wrote to me. I’ve told the seagull twice.']],
    ] },
    { if: 'vend', says: [[['juno', 'Go and see Oda! Tell her the Lull’s name! What if it STAYS this time?']]] },
  ],
};

/* ------------------------------------------------------------------ small dealings */

export const EXTRAS = {
  // the boat, both ways
  boatOut: [
    ['finch', 'The wind’s good. And the dog’s already on board.', '!vjuno'],
    ['finch', 'The wind’s good. And the dog’s already on board.', 'vdogDone'],
    ['finch', 'The wind’s good. But I still haven’t got my dog back. He’s out in that desert somewhere.', 'vjuno !vdogDone'],
    ask('finch', 'Shall I take you back to the Vitrine?', [
      { text: 'Yes, let’s go.', id: 'go', then: [['finch', 'Mind the third plank. And the cook.']] },
      { text: 'Not yet.', id: 'later', then: [['finch', 'Whenever you like. The desert isn’t going anywhere.']] },
    ]),
  ],
  boatHome: [
    ask('finch', 'Do you want to go home to Gannet’s Rest? I can bring you back here any time.', [
      { text: 'Yes, take me home.', id: 'go', then: [['finch', 'Home it is! Your friend says she’ll wait here. She’s not finished with that board.', '!vend'], ['finch', 'Home it is! Your friend’s already asleep on the flour sacks.', 'vend']] },
      { text: 'No, I’m staying.', id: 'later' },
    ]),
  ],
  // Noor
  vheal: [
    ask('noor', 'Are your omens hurt? I can mend them.', [
      { text: 'Yes, please.', id: 'heal', then: [['noor', 'Stand them by the bucket. BY it. Not in it.']] },
      { text: 'Have you got any medicine?', id: 'buy' },
      { text: 'No, we’re fine.', id: 'no' },
    ]),
  ],
  vhealed: [['noor', 'There. Good as wet.']],
  noorDone: [['noor', 'Use it before you need it. That’s my advice about most things.']],
  glass4: [['noor', 'Four shards of stormglass! Oda Quill makes chimes out of those. I’ve got some of hers. I’ll swap you.']],
  glass8: [
    ['noor', 'Eight! I used to blow glass, when the Kiln was open. My hands still remember how.'],
    ['noor', 'These are noonglass chimes. Not many omens say no to one of those.'],
  ],
  glass12: [
    ['noor', 'All twelve. I haven’t held this much good glass since I was twenty.'],
    ['noor', 'I’ve made you an hourglass. It gives you a little time back, just when you need it.'],
  ],
  // Ambrose's cart
  crispin1: [
    ['crispin', 'Ambrose Crake! Yes, Bett is my sister. She sells what’s been in the sea. I sell what’s DRY.'],
    ['crispin', 'And you’ve noticed the moustache. Everybody does. It took nine years. This side took ten.'],
  ],
  cart: [
    ask('crispin', 'Everything on this cart is rare, or old, or both. What can I sell you?', [
      { text: 'Show me what you have.', id: 'buy' },
      { text: 'Let’s battle.', id: 'fight', if: 'vtown' },
      { text: 'Just looking.', id: 'no', then: [['crispin', 'Look at the moustache as well. There’s no charge.']] },
    ]),
  ],
  cartDone: [['crispin', 'A pleasure! Tell my sister I said so. No, don’t. …Yes, do.']],
  crispinFight: [['crispin', 'Very well! If I win, you buy something. If you win, I shall be brave about it.']],
  crispinWin: [['crispin', 'I’m not crying. It’s the sand. It’s the SAND.']],
  crispinLoss: [['crispin', 'I won? I WON! …May I interest you in a bandage?']],
  // Old Brack
  brack1: [
    [null, 'A very old man is sitting in a rowing boat. The boat is sitting on dry sand.'],
    ['brack', 'Afternoon. Tide’s late.'],
    ['brack', 'Sixty years late. She’s never been this late before.'],
  ],
  brackAsk: [
    ask('brack', 'I’ve got an old shipmate here, with an anchor on his back. He’d like some exercise. Battle?', [
      { text: 'All right.', id: 'fight', then: [['brack', 'Help me out of the boat, then. No, the other leg.']] },
      { text: 'Maybe later.', id: 'no', then: [['brack', 'I’ll be here. I’m good at that.']] },
    ]),
  ],
  brackWin: [['brack', 'Well sailed! You’d have made a good deckhand, when we had decks.']],
  brackLoss: [['brack', 'You’ll find your sea legs. One day there might even be a sea to go with them.']],
  // Tully's race
  raceTell: [
    ['tully', 'Want to race? You start at the top of the Topmast. That’s the biggest dune there is.'],
    ['tully', 'You ride down through nine gates, all the way to the town. And I time you! With a clock!'],
    ['tully', 'My best is {par} seconds. Nobody’s ever beaten it. All right, nobody else has ever tried.'],
  ],
  raceAsk: [
    ask('tully', 'I’ve got a flag up there. Shall we?', [
      { text: 'Let’s race!', id: 'go' },
      { text: 'Not now.', id: 'no', then: [['tully', 'All right! If you’re up there on your own, just ring the bell by the mast.']] },
    ]),
  ],
  raceBell: [
    ask(null, 'There’s a bell on the mast, and a label: “RING FOR RACE. (Then go down. Quickly.) T. Spar”.', [
      { text: 'Ring it.', id: 'go' },
      { text: 'Leave it.', id: 'no' },
    ]),
  ],
  raceFirst: [
    ['tully', '{secs} seconds! You beat me! YOU BEAT ME! That’s the best thing I’ve ever seen!'],
    ['tully', 'You have to have a prize. It’s kite string. It doesn’t look like much, but nothing can hold you back with it.'],
  ],
  raceBest: [['tully', '{secs} seconds! That’s your best EVER! I’ve got to go and make a faster board.']],
  raceGood: [['tully', '{secs} seconds! Still faster than me. I’m fine about it. I’m FINE.']],
  raceSlow: [['tully', '{secs} seconds! Mine’s {par}. Keep pushing forward, and don’t turn so much. Again?']],
  raceMissed: [['tully', 'You missed {n} of the gates! You have to go THROUGH them. That’s sort of the point.']],
  raceQuit: [['tully', 'You stopped! Did you fall off? Did it hurt? Can I see?']],
  // battles again, for fun
  posyRematch: [
    ask('posy', 'I wrote down how you beat me. Shall we see if I can read my own writing?', [
      { text: 'Let’s battle.', id: 'fight' },
      { text: 'Not now.', id: 'no', then: [['posy', 'All right! I’ll write “later”.']] },
    ]),
  ],
  posyRematchWin: [['posy', 'You did the SAME THING! I had it written down! I was holding it upside down!']],
  posyRematchLoss: [['posy', 'I won? …“You won.” It says so here! I WROTE it! I WON!']],
  vjunoRematch: [
    ask('juno', 'Battle me! I can stay on the board now, AND be cross, both at once.', [
      { text: 'Let’s go.', id: 'fight' },
      { text: 'Not now.', id: 'no', then: [['juno', 'Fine. I’m not disappointed.'], [null, 'The hare’s ears go PING.']] },
    ]),
  ],
  vjunoRematchWin: [['juno', 'I let you win.'], [null, 'The hare’s ears go PING. PING. PING.']],
  vjunoRematchLoss: [['juno', 'YES! Write that down! Somebody get Posy! I want it written DOWN!']],
  vsableRematch: [
    ask('sable', 'My boxes are empty, and I’m bored. Will you battle me? Do make it dramatic.', [
      { text: 'Curtain up.', id: 'fight' },
      { text: 'Another time.', id: 'no', then: [['sable', 'Then I shall sweep. With feeling.']] },
    ]),
  ],
  vsableRematchWin: [['sable', 'Wonderful! I died beautifully. Did you see how I fell?']],
  vsableRematchLoss: [['sable', 'And the crowd goes wild! …Pretend there’s a crowd.']],
  // Posy's other three, one each time you call
  name2: [
    ['posy', 'Another one came back! Number two, the one who sang! She was called PUDDLE!'],
    ['posy', '“Puddle sings when it rains. It never rains here. She sings anyway.” Oh, I LIKE her.'],
  ],
  name3: [
    ['posy', 'Number three’s back! “I told Soup that it wouldn’t hurt.” He was called SOUP! I must have been hungry.'],
    ['posy', 'I asked the lamp if it hurt. It went very soft and warm. I think that means no.'],
  ],
  name4: [
    ['posy', 'I had the last one wrong. Number four DID have a name. I’d called him Nobody.'],
    ['posy', 'I must have thought that wouldn’t count. …It counted.'],
  ],
};

/* ------------------------------------------------------------------ things you can look at: the first that matches */

export const LOOKS = {
  kilnDoor: [{ if: '', says: [[null, 'A heavy door, shut tight. There’s no handle, and no keyhole. Only a round eye of glass beside it.']] }],
  stairGate: [
    { if: 'vend', says: [[null, 'There’s a note on the gate. “Open! Come up! Bring a story!”']] },
    { if: 'vkiln', says: [[null, 'There’s a note on the gate. “{name} is coming, so LEAVE IT OPEN. Love, Posy. To Posy.”']] },
    { if: 'vposy', says: [[null, 'The gate’s shut. There’s a note on it. “Asleep. {name} is at the Kiln, for ME. Don’t forget {name}!”']] },
    { if: '', says: [[null, 'The gate’s shut. There’s a note on it. “Back soon. If I’m not back soon, I’ve forgotten. Posy.”']] },
  ],
  notes: [
    { if: 'vend', says: [[null, 'There’s a new note in the middle of the wall. “It’s all right to forget where you put the string.”']] },
    { if: '', says: [[null, '“You live here.” “That noise is only Aeonstead.” “You’ve had lunch.” “People like you. Really. They do.”']] },
  ],
  firstBook: [{ if: '', says: [[null, '“The lamp runs on stories. An omen is a story that can walk. So we give it omens.”']] }],
  crates: [
    { if: 'vend', says: [[null, 'Empty crates, all the way up to the roof. Somebody has drawn a happy face on each one.']] },
    { if: 'vsable', says: [[null, 'Hundreds of little boxes, all open. There are scratches on the inside of the lids.']] },
    { if: '', says: [[null, 'The label says “LIVE OMENS, FOR THE LAMPS”. Something in the nearest crate sneezes.']] },
  ],
  cage: [{ if: '', says: [[null, 'An iron cage, with a big book inside it. The lock is a round glass eye, like the one on the door.']] }],
  biscuit: [{ if: '', says: [[null, 'Biscuit leans on your leg, with his whole weight. Then he bites your bootlace.']] }],
  lullBell: [{ if: 'odaTold', says: [[null, '“FOR THE LULL.” Oda has painted the words back on. The wool is gone. She rings it every evening now.']] }],
};

/** Eight chests: what you find, and a line about it. */
export const CHESTS = [
  { line: 'A sailor’s chest, from the night the sea went out. Inside there’s an umbrella. He was an optimist.', items: { strongsalve: 2 } },
  { line: 'Twelve odd socks. They’ve all got “POSY” sewn inside. There’s something rolled up in the last one.', items: { wetscarf: 2 } },
  { line: 'It’s full of sand. Under the sand there’s more sand. Under that, there’s money.', salt: 320 },
  { line: 'A note on the lid says: “Dear Lioness, please don’t melt this one.” She didn’t.', items: { cisternmud: 1, honeycomb: 1 } },
  { line: 'The captain’s chest, on a ship that’s been stuck in a crack for sixty years. Don’t open the sandwiches.', items: { coffinnail: 1, strongsalve: 1 } },
  { line: 'A chest that’s only here at noon. You grab what you can, before it changes its mind.', items: { noonchime: 3 } },
  { line: 'A pair of clean grey gloves, and somebody’s wages. Whoever packed the crates left in a hurry.', salt: 260, items: { wakebell: 1 } },
  { line: 'The label says “Emergency figs”. Posy has drawn a tortoise, with an arrow. You leave the figs.', items: { cisternmud: 1, eeltooth: 1 } },
];

/* ------------------------------------------------------------------ errands, signs and cards */

export const OBJECTIVES = {
  // on the isle
  vhome: 'Sail back to the Vitrine',
  vhomeOda: 'Tell Oda about the Lull',
  vhomeEnd: 'Explore the island',
  // in the Vitrine
  vsail: 'Talk to Captain Finch',
  vland: 'Find Noor, by the well in Drydock',
  vtown: 'Get a slipboard from Tully',
  vboard: 'Meet Juno at the gate to the dunes',
  vjuno: 'Ride east, and find Posy Wick',
  vposy: 'Go through Echo Cut to the Kiln',
  vyard: 'Open the Kiln with the mirrors',
  vdoor: 'Go into the Kiln',
  vsable: 'Open the cage with the mirrors',
  vcage: 'Read the order book',
  vkiln: 'Warn Posy, up at the Burning Glass',
  vkeeper: 'See what Posy wants to show you',
  vnotes: 'Read the four notes on the wall',
  vstorm: 'Stand by Posy, next to the lamp',
  vharrow: 'Tell the lamp a story',
  vtell: 'Tell Old Brack about the Tidewife',
  vend: 'Explore the Vitrine',
};
/** The same errands, with how, where and why. */
export const HOW = {
  vhome: 'Captain Finch is on the jetty in Lowbell. Chapter two goes on where you left it.',
  vhomeOda: 'She’s in her bell-yard. She forgot the Lull, but lost names are coming back. Maybe this one will stay.',
  vhomeEnd: 'You’ve finished both chapters! Captain Finch can take you back to the Vitrine whenever you like.',
  vsail: 'She’s right here, on Far Landing.',
  vland: 'Follow the dry sea bed to the town of upside-down ships. Ask Noor, at the well, where to look for Cal.',
  vtown: 'The boatyard is just north-east of the well. You need a board to cross the soft sand to Posy’s lamp.',
  vboard: 'Go to the east end of town, and look for two huge ship’s doors. The dunes are on the other side.',
  vjuno: 'Ride over the dunes to the rocks in the east. She writes everything down. Ask her where Cal went.',
  vposy: 'Echo Cut is the gap in the eastern rocks. Go through to the three chimneys, and look in the crates.',
  vyard: 'Stand by a mirror and turn it. Pass the light from mirror to mirror, to the glass eye by the door.',
  vdoor: 'The door is open. Go in, and find out what’s in the crates.',
  vsable: 'The order book is in the cage, at the back of the Kiln. Turn the mirrors to light up its glass eye.',
  vcage: 'The cage is open, at the back of the Kiln. The book says where every crate goes.',
  vkiln: 'The Lioness is going to break the lamp tonight! Go back through Echo Cut. The stair up the high rock is south-east of there.',
  vkeeper: 'Talk to Posy, at the top of the stair.',
  vnotes: 'They’re on the far wall of Posy’s room. Walk up to them, and have a look.',
  vstorm: 'Talk to Posy when you’re ready. She mends your omens first. It’s the hardest battle yet.',
  vharrow: 'The lamp is out, and the caravan is lost in the dark.',
  vtell: 'He’s in his boat on the dry sea bed, just west of Drydock. Tell him why the sea went out.',
  vend: 'You’ve finished chapter two! Ride, race, and find more omens. Captain Finch can take you home to Oda, too.',
};

/** Smaller things somebody has asked for, or that are there to be found. Shown on the story page while `if` holds. {n} of {of} where there is something to count. */
export const ERRANDS = [
  { id: 'dog', if: 'vdog !vdogFound', text: 'Find Biscuit, the ship’s dog', how: 'He’s gone to look for water. There’s a pool south-east of the Topmast, the tallest dune. It’s only there around noon.' },
  { id: 'dogHome', if: 'vdogFound !vdogDone', text: 'Take Biscuit back to Captain Finch', how: 'He’ll follow you. She’s at Far Landing, by the boat.' },
  { id: 'windows', if: 'vtown', count: 'stones', of: 5, text: 'Read the five old windows', how: 'They stand out on the sand by themselves, made of coloured glass. They tell the story of a lion.' },
  { id: 'race', if: 'vjuno !vraceWon', text: 'Beat Tully’s time', how: 'Talk to Tully in the boatyard, or ring the bell on top of the Topmast, the highest dune.' },
  { id: 'shards', if: 'vtown', count: 'shards', of: 12, text: 'Find stormglass shards', how: 'Noor used to blow glass. Take her four, eight or twelve, and see what she makes.' },
  { id: 'oda', if: 'vend !odaTold', text: 'Tell Oda about the Lull', how: 'Captain Finch can sail you home to Gannet’s Rest. Oda is in her bell-yard.' },
  { id: 'names', if: 'vend !name4', text: 'Visit Posy', how: 'She’s up at the Burning Glass. Now and then the lamp gives her back a lost name, so look in more than once.' },
];

export const STORY = [
  { if: 'vsail', text: 'Captain Finch, whose ship you saved, took you and Juno across the sea to the Vitrine. Juno wants to find her brother Cal. You want to know who sends omens to the lamps, to be burned.' },
  { if: 'vtown', text: 'The Vitrine used to be a bay. Sixty years ago the sea went out and never came back, and nobody knows why. Now it’s a desert of sand and glass, with one town, Drydock, round one deep well.' },
  { if: 'vjuno', text: 'Tully gave you a slipboard for the dunes. Juno heard that Cal had been there a week before, asking about the Kiln, an old glassworks that sends out crates.' },
  { if: 'vposy', text: 'You met Posy Wick, who looks after the great lamp called the Burning Glass. Things fall out of her head, so she writes them down and pins them to her coat. Her lamp was running low, and no crates had come from the Kiln for a month. She asked you to look.' },
  { if: 'vkiln', text: 'The crates were full of live omens, waiting to be burned. Sable had come to let them out. In the order book every page is stamped with a candle with three wicks, and nobody knows whose stamp it is. A Kitelet tied itself to your wrist.' },
  { if: 'vlioness', text: 'Outside you met Rhona Harrow, the Lioness. A lamp once burned her own omen, and all she has left is an empty collar. She doesn’t know whose it was. She wants to break the Burning Glass.' },
  { if: 'vroom', text: 'Posy has burned four omens in her lamp, and lost every day she ever spent with them. In the first Keeper’s book you found out where the sea went: this lamp burned the Tidewife, the omen who brought in the tide.' },
  { if: 'vstorm', text: 'A dust storm caught the caravan out on the dunes: forty people, and more than half of them children. The lamp was nearly out. Posy was ready to burn her own Aeonstead to save them.' },
  { if: 'vharrow', text: 'The Lioness came to break the lamp. You beat her, but then the lamp went dark.' },
  { if: 'vtell', text: 'You told the lamp the story of the Lull. It lit again, and it didn’t burn anybody. The caravan came home. Juno remembered her song, and Rhona’s collar has its name back: Dandelion.' },
  { if: 'vend', text: 'So a lamp only wants a story, and a lost name can be found. When Old Brack said good evening to the Tidewife, the sea came back for a moment. But somebody is still sending omens to the other lamps. Cal has gone to find out who.' },
  { if: 'odaTold', text: 'You went home, and told Oda about the Lull. This time the name stayed.' },
];
export const PEOPLE = [
  { id: 'finch', if: 'metFinch', text: 'Captain of the Patient Anne. You saved her ship, so she takes you wherever you like.' },
  { id: 'noor', if: 'vtown', text: 'Looks after the well in Drydock. Mends your omens for free.' },
  { id: 'tully', if: 'metTully', text: 'Thirteen. Builds boats in a town with no sea, and slipboards for the dunes.' },
  { id: 'brack', if: 'vtown', text: 'Eighty years old. Sits in his boat on the sand, waiting for the tide.' },
  { id: 'crispin', if: 'vtown', text: 'Bett Crake’s brother. Sells things from a cart. Proud of his moustache.' },
  { id: 'posy', if: 'vposy', text: 'Keeper of the Burning Glass. Forgets things, so she writes everything down.' },
  { id: 'rhona', if: 'vlioness', text: 'The Lioness, one of the Unsworn. Used to be a champion.' },
];
export const WORDS = [
  { word: 'Healing', if: 'vland', text: 'In the Vitrine, Noor mends your omens for free, by the well in Drydock. On Gannet’s Rest, Oda does. Look for the green flag on your map.' },
  { word: 'The Vitrine', if: 'vsail', text: 'The desert of sand and glass. It used to be a bay.' },
  { word: 'Slipboard', if: 'vtown', text: 'A board for riding on soft sand. It’s fastest downhill. It won’t run in town, or on rock.' },
  { word: 'Stormglass', if: 'vland', text: 'Glass made by lightning. In the Vitrine, take the shards to Noor. On Gannet’s Rest, take them to Oda.' },
  { word: 'The Burning Glass', if: 'vtown', text: 'The great lamp of the Vitrine. At night, the caravans steer by it.' },
  { word: 'The Kiln', if: 'vjuno', text: 'An old glassworks. Crates of omens were sent from there to all the lamps.' },
  { word: 'The candle with three wicks', if: 'vbook', text: 'The stamp on every crate and every order. Nobody knows whose it is.' },
  { word: 'The Tidewife', if: 'vroom', text: 'The omen who brought in the tide. The Burning Glass burned her sixty years ago, and the sea went out.' },
  { word: 'The great lamps', if: 'vtell', text: 'They run on stories. Burn an omen, and everyone loses the story. Tell the lamp the story instead, and everyone gets it.' },
  { word: 'The Lull', if: 'vtell', text: 'The gentle omen behind every twelfth wave. You told its story to a lamp, and now people know it again.' },
];

export const CARDS = {
  vland: { title: 'The Vitrine', sub: 'Chapter two' },
  vend: { title: 'End of chapter two', sub: 'One lamp is fed on stories now. There are seven more' },
};
export const TOASTS = {
  shard: 'Stormglass shard, {n} of {of}', stone: 'Old window, {n} of {of}', heal: 'Everyone is mended', salt: '{n} salt', item: '{name} x{n}',
  gate: 'The gate to the dunes is open', board: 'The slipboard is yours', kiln: 'The Kiln is open', book: 'The cage is open', stair: 'The stair to the Burning Glass is open', ledger: 'The Lull is back in your Ledger',
};
