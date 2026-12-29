// Omens of Stormglass, chapter one: every spoken and written line.
//
// A scene is an array of nodes, played in order by js/story/index.js:
//   [who, text]                 one line. who = a CAST id, or null for narration
//   [who, text, cond]           only when cond holds
//   { who, text, if, choices:[{ text, if, set, id, then:[nodes] }] }   a question; `set` raises flags, talk() returns the last `id`
// cond is a string of flags that must all hold: 'oath !forgot'. Tokens in text: {name} {starter} {rival} {n} {of}
// Lines stay under 110 characters so they fit a phone in two or three rows. tests/story.mjs checks this file.
//
// House rules for the words, because players said the first draft was confusing:
//   Say the plain thing first, joke second. One thought to a line. No line that only makes sense later.
//   The first time a new word turns up (omen, oath, chime, Keeper, Unsworn, the Lull) somebody says what it is.
//   Every scene that ends in a new errand says where to go, what to do there and why it matters.
//   Whatever answer the player picks, they hear what they need to know.

export const CAST = {
  hero: { name: '{name}', colour: '#7ff0dc', stamp: 'drop', voice: 1.1 },
  juno: { name: 'Juno Tarrow', colour: '#d8a03c', stamp: 'bolt', voice: 1.35 },
  oda: { name: 'Oda Quill', colour: '#c9a878', stamp: 'bell', voice: 0.85 },
  maro: { name: 'Maro Vell', colour: '#c8402f', stamp: 'lamp', voice: 0.6 },
  sable: { name: 'Sable Ninefold', colour: '#d9688a', stamp: 'fan', voice: 1.15 },
  caldis: { name: 'Caldis Tarrow', colour: '#9fd3e0', stamp: 'crown', voice: 0.7 },
  fisher: { name: 'Hask Pellow', colour: '#5f9fb4', stamp: 'hook', voice: 0.75 },
  kid: { name: 'Pim', colour: '#e8602c', stamp: 'stick', voice: 1.6 },
  salvor: { name: 'Bett Crake', colour: '#8694a3', stamp: 'crate', voice: 0.95 },
  gran: { name: 'Gran Thrupp', colour: '#c77fd0', stamp: 'needles', voice: 1.05 },
};

const ask = (who, text, choices, cond) => ({ who, text, choices, if: cond });

/* ------------------------------------------------------------------ the nine beats */

export const SCENES = {
  // 0 start
  storm: [
    [null, 'The lighthouse on Gannet’s Rest went dark at ten past nine.'],
    [null, 'At twenty past, your ship, the Marguerite Dray, hit the rocks and broke apart.'],
    [null, 'In the water you counted the waves. There was nothing else to hold on to.'],
    [null, 'Eleven big waves pushed you under.'],
    [null, 'The twelfth was small and gentle. It carried you to the shore.'],
  ],
  quiet: [[null, 'Then it was very quiet.'], [null, 'The next thing you knew, somebody was poking you with a stick.']],
  wake: [
    ['kid', 'It blinked! Oda! The drowned person blinked!'],
    ['oda', 'Then stop poking them, Pim.'],
    ['kid', 'What if they’re only pretending to be alive?'],
    ['oda', 'Then they’re very good at it. Up you get, love.'],
    ask('oda', 'You washed up with a locked box tied to your wrist. What’s your name?', [
      { text: '{name}.', then: [['oda', '{name}. Good. I had a list of names ready, and they were all worse.']] },
      { text: 'Where’s my ship?', then: [
        ['oda', 'On the beach past the town gate, in four big pieces. I’m sorry, love.'],
        ['kid', 'Five pieces.'],
        ['oda', 'Pim.'],
        [null, 'You tell them your name. It’s about the only thing you still have.'],
      ] },
    ]),
    ['oda', 'I’m Oda Quill. I make the bells here in Lowbell. This is Pim. Pim finds things.'],
    ['oda', 'Our lighthouse went dark last night, for the first time in my life. That’s why you hit the rocks.'],
    ['oda', 'And your box has been knocking since dawn. There’s something alive in it.'],
    ['kid', 'Can I poke the box?'],
    ['oda', 'No. {name}, come up to my bell-yard when you can walk. We’ll open it together.'],
    ['oda', 'It’s just up the street. Look for the big bells hanging outside.'],
  ],

  // 1 oath
  oath1: [
    ['oda', 'Hear that? There are three of them in there, and they want to come out.'],
    ask('oda', 'That’s a captain’s knot. Your captain must have tied this box to you, to save what’s inside.', [
      { text: 'What’s inside?', then: [['oda', 'Omens. Living creatures, born from old stories. Tell a story long enough and it wakes up.']] },
      { text: 'It isn’t my box.', then: [
        ['oda', 'It is now, love. The sea gave it to you.'],
        ['oda', 'There are omens in it. Living creatures, born from old stories. Tell a story long enough and it wakes up.'],
      ] },
    ]),
    ['oda', 'Left alone, an omen turns wild. But make it a promise, and it will stay and fight beside you.'],
    ['oda', 'We call that promise an oath. You can swear one today, with one of these three.'],
    ['oda', 'So choose. Gently. They’ve had a worse night than you.'],
  ],
  oathDrumlin: [['oda', 'Drumlin, the storm lamb. Put your hand on its drum. Feel that? It beats in time with your heart.']],
  oathTollkin: [['oda', 'Knellet. It’s a crab that lives in a sunken ship’s bell. Don’t ask which ship. It gets sad.']],
  oathStokit: [['oda', 'Stokit. There’s a real fire in its belly. It’ll keep your hands warm. Just don’t let it near paper.']],
  oath2: [
    ask('oda', 'Now make your promise. What will you tell it?', [
      { text: '“I’ll remember you.”', set: 'vowRemember', then: [['oda', '…That’s the oldest promise there is. I haven’t heard it since I was small.']] },
      { text: '“I’ll keep you safe.”', set: 'vowKeep', then: [['oda', 'Brave words, from somebody who nearly drowned last night.']] },
      { text: '“Don’t bite, and we’ll get on.”', set: 'vowFair', then: [['oda', 'Honest. I’ve heard worse promises at weddings.']] },
    ]),
    ['oda', 'There. Now it’s with you. The other two can stay here. They’ve already eaten my doormat.'],
    ['oda', 'Once in each battle you can retell its story. Tell it bright to hit harder, or dark to last longer.'],
    ['oda', 'And take these eight chimes. They’re little bells for making friends with wild omens.'],
    ['oda', 'Tire a wild omen out in a battle, then ring one. If it likes the sound, it joins you.'],
    ['oda', 'And three pots of salve. If an omen gets hurt, open your satchel and put some on.'],
    ['oda', 'Or bring it back to me. I mend everybody, and it’s free.'],
  ],
  oath3: [
    ['oda', 'And this is your Ledger. Every omen you meet gets a page in it.'],
    ask('oda', 'The first page is always the Lull. That’s tradition here.', [
      { text: 'What’s the Lull?', then: [
        ['oda', 'The kindest omen we have. Eleven big waves come in, and then a small one. That’s the Lull.'],
        ['oda', 'It calms the sea, so people can get home.'],
      ] },
      { text: 'I think it saved me.', set: 'met', then: [
        ['oda', 'A small wave, after eleven big ones? That was the Lull, all right.'],
        ['oda', 'It’s an omen. It calms the sea, so people can get home. Say thank you to it some time.'],
      ] },
    ]),
    ['oda', 'Its story is carved on five old stones around the island. They’re worth finding.'],
    ['oda', 'Now, the lighthouse. Maro Vell is its Keeper. He looks after the lamp, and he won’t answer his door.'],
    ['oda', 'Somebody has to go and find out why the light went out. Before another ship is lost.'],
    ['oda', 'Go out by the town gate and follow the beach. The lighthouse is at the far end.'],
  ],

  // 2 juno1
  juno1: [
    ask('juno', 'Stop right there. Are you the one from the shipwreck?', [
      { text: 'That’s me.', then: [['juno', 'I’m Juno Tarrow. Best fighter on the island. Ask anyone. Ask them slowly.']] },
      { text: 'Are you guarding this gate?', then: [['juno', 'From people who can’t fight, yes. I’m Juno Tarrow. Best fighter on the island.']] },
    ]),
    ['juno', 'I’ve begged Oda for an omen since I was eleven. You got yours by falling off a boat!'],
    ['juno', 'So I took one of the two you left behind. This is {rival}. We’re already best friends.'],
    ['juno', 'I’m going to the lighthouse too. I’m looking for my big brother, Cal.'],
    ['juno', 'He was a champion. Four years ago he went away, and nobody will tell me where.'],
    ['juno', 'All he ever sent me was one postcard, with a heron on it. The Keeper must know something.'],
  ],
  juno1Ask: [
    ask('juno', 'The beach is full of wild omens. If you can’t beat me, you won’t last out there. Battle?', [
      { text: 'Let’s battle.', id: 'fight', then: [['juno', 'Ready? Too late!']] },
      { text: 'Not yet.', id: 'later', then: [['juno', 'Fine. I’ll be right here. Come back when you’re ready.']] },
    ]),
  ],
  juno1Win: [
    ['juno', 'Fine. Good. That was fine. {rival} and I only met this morning.'],
    ['juno', 'All right, you can fight. Don’t let it go to your head.'],
  ],
  juno1Loss: [
    ['juno', 'Ha! I won! …Sit down, you’ve gone grey. Let me patch your omens up.'],
    ['juno', 'You did better than Hask, the fisherman. He once lost a fight to a normal seagull.'],
  ],
  juno1After: [
    ['juno', 'Here, take some medicine. Cal always packed me two of everything.'],
    ask('juno', 'And if you get scared out there, count the waves. Eleven loud, one quiet. It helps.', [
      { text: 'Who taught you that?', then: [
        ['juno', 'Cal did. It’s from a song. “Eleven for the rocks, and one to bring you home.”'],
        ['juno', 'He sang it when I couldn’t sleep. It’s the best thing I have left of him.'],
      ] },
      { text: 'You’re being nice.', then: [
        ['juno', 'I am not! It’s from a song Cal used to sing me. “Eleven for the rocks, and one to bring you home.”'],
        ['juno', 'I still sing it when I can’t sleep. Tell anyone and I’ll deny it.'],
      ] },
    ]),
    ['juno', 'The gate’s open. But there’s a big gap in the cliffs before the lighthouse. You can’t jump it.'],
    ['juno', 'You need a storm-cloak, so you can glide across. Ship captains have them.'],
    ['juno', 'So look in your wreck first. It’s down on the beach. You can’t miss it, it’s enormous.'],
    ['juno', 'Off you go, Shipwreck. …Yes, I’m calling you that now.'],
  ],

  // 3 cloak
  cloak: [
    [null, 'This was the captain’s cabin. The sea has been all through it, but his chest is still here.'],
    [null, 'Inside it is a storm-cloak. It’s even dry.'],
    [null, 'Now you can glide: jump, then jump again in the air to open the cloak.'],
  ],
  cloakPage: [
    [null, 'Under the cloak is a page from the ship’s cargo list. The ink has run, but you can read it.'],
    [null, '“Three live omens, for the lighthouse.” Those must be the three from your box.'],
    ask(null, 'Next to it, somebody has written: “For the lamp.” Why would a lamp need omens?', [
      { text: 'Take the page.', set: 'page', then: [[null, 'You fold it up and keep it. Somebody at the lighthouse can explain this.']] },
      { text: 'Leave it there.', then: [[null, 'You leave it. But you can’t stop thinking about it.']] },
    ]),
    ['juno', 'Oi! Shipwreck! Did you find a storm-cloak? Come outside!'],
    ['juno', 'The wind blows straight up the cliff by the wreck. Jump into it, open the cloak, and up you go!'],
    ['juno', 'There’s an old shrine at the top, and the lighthouse is just past it.'],
  ],

  // 4 sable
  sable: [
    ['sable', 'A cliff. Thick fog. And now a wet child walks in. What a scene!'],
    ask('sable', 'I’m Sable Ninefold. I was a famous champion once. Now I’m one of the Unsworn.', [
      { text: 'Who are the Unsworn?', then: [
        ['sable', 'Champions who quit. Now we travel from light to light, and we put them out.'],
        ['sable', 'We have a very good reason. You wouldn’t believe it yet.'],
      ] },
      { text: 'Did you put the light out?', then: [
        ['sable', 'I came to. That’s what we Unsworn do: we’re champions who quit, and we put out the great lights.'],
        ['sable', 'But this Keeper did it himself. Ask him why. Ask him what his lamp burns.'],
      ] },
    ]),
    ask('sable', 'One question before we fight. What does the fifth old stone say?', [
      { text: '“When it is quiet, say who made it quiet.”', if: 'stone5', set: 'told', then: [
        ['sable', '…Yes. Word for word.'],
        ['sable', 'Keep saying it out loud. When nobody tells a story any more, it dies.'],
      ] },
      { text: 'It says “no visitors”.', if: 'stone5', set: 'lied', then: [['sable', 'Very funny. One day you’ll wish you had learned it properly.']] },
      { text: 'I haven’t read it.', if: '!stone5', then: [['sable', 'Then read it tonight, while there are still words on it. It’s the one behind me.']] },
      { text: 'Why does it matter?', then: [
        ['sable', 'Because it tells the story of the Lull, and I may be the last person who reads it.'],
        ['sable', 'An omen lives as long as its story is told. One reader isn’t enough.'],
      ] },
    ]),
    ['sable', 'And now we fight. Nobody goes near that lamp until I’ve seen what they’re made of.'],
  ],
  sableAgain: [['sable', 'Back again? Lovely. From the top, and this time with feeling.']],
  sableLoss: [
    ['sable', 'And, curtain. Get up, dry off, and come back stronger.'],
    ['sable', 'I’ll be here all night. It’s a cliff. There’s nowhere to go.'],
  ],
  sableWin: [
    ['sable', 'Oh, well played. I had a whole second act ready.'],
    ['sable', 'Now listen. Maro will ask you to light the lamp. There will be a ship in danger. There always is.'],
    ['sable', 'Before you do it, say the words from the fifth stone out loud. It’s the stone right behind me.'],
    ['sable', 'It may help you remember, when everybody else forgets.'],
    ['sable', 'And now I leave. By the cliff.'],
    [null, 'She jumps. You listen for a splash. There isn’t one.'],
  ],

  // 5 maro
  doorShut: [
    [null, 'The door is barred. Somebody very big is leaning on the other side of it.'],
    ['maro', 'We’re closed.'],
    [null, 'It’s a lighthouse.'],
    [null, 'He won’t come out yet. You could have a look at the old shrine first, back across the gap.'],
  ],
  doorOpen: [[null, 'The bar lifts and the door opens. The Keeper is the biggest man you have ever seen.']],
  maro: [
    ['maro', 'You’re from the Marguerite Dray. I watched her lights go under. I’m so sorry.'],
    ask('maro', 'I’m Maro. I keep this lamp. It didn’t break last night. I let it go out. That was me.', [
      { text: 'Why?', then: [
        ['maro', 'Because it has to be fed. Every few years the flame runs low, and it burns an omen to keep going.'],
        ['maro', 'And afterwards nobody can remember that omen. I couldn’t do it again.'],
      ] },
      { text: 'People drowned.', then: [
        ['maro', 'Thirty-one people. I have all their names. I’ve been saying them since dawn.'],
        ['maro', 'But the lamp has to be fed. Every few years it burns an omen, and then everyone forgets that omen.'],
      ] },
      { text: 'Show him the cargo page.', if: 'page', set: 'shown', then: [
        ['maro', '“For the lamp.” So now they write it down. They used to be ashamed of it.'],
        ['maro', 'The lamp has to be fed, {name}. Every few years it burns an omen, and then everyone forgets it.'],
      ] },
    ]),
    ['maro', 'The three in your box were on their way here, to be burned. I had made up my mind to say no.'],
    ['maro', 'But now there’s another ship coming in, the Patient Anne. Sixty people on board. And a dog.'],
    ['maro', 'Without the light, she’ll hit the same rocks you did. So it has to be lit, tonight.'],
    ['maro', 'I can’t make my hands do it. And it’s hard on whoever lights it, so I need to know you’re strong.'],
  ],
  maroAsk: [
    ask('maro', 'So show me you’re strong enough. Will you battle me?', [
      { text: 'I’m ready.', id: 'fight', then: [['maro', 'Good. Mind the third flagstone. It wobbles.']] },
      { text: 'Give me a minute.', id: 'later', then: [['maro', 'Take it. The Anne is still an hour away. I’ll put the kettle on.']] },
    ]),
  ],
  maroAgain: [['maro', 'You came back. Good. I wouldn’t have blamed you if you hadn’t.']],
  maroLoss: [
    ['maro', 'Sit. Breathe. Drink that, it’s only tea.'],
    ['maro', 'You fell over like a chair. That’s all right. Chairs can be stood up again.'],
  ],
  maroWin: [
    ['maro', 'There you are. Steady as a rock.'],
    ['maro', 'That lever lights the lamp. The storm will move off, and the Anne will get home.'],
    ['maro', 'But it will burn an omen. Not one of yours, I’ll see to that. It will take some other one.'],
    ['maro', 'And then everyone will forget it ever lived. That’s the price. It always is.'],
  ],
  lever: [
    ask('maro', 'She’s close to the rocks now. I can see her lights. It’s time.', [
      { text: 'What will it burn?', if: '!askedBurn', set: 'askedBurn', id: 'burn', then: [
        ['maro', 'Some old omen, out there somewhere. I can’t tell you which one. I never know.'],
        ['maro', 'That’s the worst of it. Tomorrow I’ll feel that something’s missing, and I won’t know what.'],
      ] },
      { text: 'Say the fifth stone’s words, then light it.', if: 'stone5', set: 'said', id: 'light', then: [
        [null, '“When it is quiet, say who made it quiet.” You say who: the Lull. You say it twice.'],
        ['maro', 'The Lull… My mother used to tell me that one.'],
        ['maro', 'Go on, then. Light it.'],
      ] },
      { text: 'Light the lamp.', id: 'light', then: [[null, 'The lever is warm. You pull it down.']] },
    ]),
  ],

  // 6 forgot
  lit: [
    [null, 'The light comes on. The storm lets go of the island and moves out to sea.'],
    [null, 'Far out, the Patient Anne turns for home. Everyone on board is safe.'],
    [null, 'Without thinking, you count the waves.'],
    [null, 'Nine. Ten. Eleven.'],
  ],
  lull: [
    [null, 'Then the sea stands up in front of you.'],
    [null, 'It’s as big as a hill, and it’s fast asleep. It’s got the twelfth wave on its head, like a crown.'],
    [null, 'Nobody has ever seen the Lull before. Nobody ever knew how big it was.'],
    [null, 'The light turns round, and finds it.'],
  ],
  lullGone: [[null, 'And then there’s only water.']],
  twelve: [[null, 'And twelve is as loud as all the others.']],
  struck: [
    [null, 'The first page of your Ledger has crossed itself out. The lamp has burned the Lull.'],
    ['maro', 'Look at her go! Sixty people and a dog, all safe. You did that.'],
    ask('maro', '…What’s wrong? You’ve gone white.', [
      { text: 'The Lull. It’s gone.', then: [['maro', 'The what, sorry?']] },
      { text: 'The twelfth wave was loud.', then: [['maro', 'Shouldn’t it be?'], [null, 'You tell him about the Lull. He shakes his head. He has never heard of it.']] },
    ]),
    ['maro', 'I don’t know that word. Should I?'],
    ['maro', '…Oh. Then that’s the omen it burned. And it’s already gone from my head.'],
    ['maro', 'I think my mother used to tell me about it. Just now, I nearly had it.', 'said'],
    ['maro', 'But you still remember it. Nobody ever remembers. How can you?'],
    ['maro', 'The sun’s coming up. Go down to Lowbell and ask people about it. I’d like to be wrong.'],
  ],
  askFisher: [
    ['fisher', 'The light’s back! So why have I been standing here since dawn, not fishing?'],
    ask('fisher', 'I count the waves before I go out. I get to eleven, and then I wait for something. For what?', [
      { text: 'The twelfth wave. The Lull’s wave.', then: [['fisher', 'The what’s wave?'], ['fisher', 'Say it again. …No. The moment you stop talking, it’s gone.']] },
      { text: 'What do you think it is?', then: [['fisher', 'I hoped you’d know. You look like somebody who knows things.']] },
    ]),
    ['fisher', 'And I always throw my first fish back into the sea. I’ve no idea who it’s for.'],
  ],
  askKid: [
    ['kid', 'Want to play Twelve? You count to twelve, and then… then you’ve counted to twelve.'],
    ask('kid', 'It used to be better. There was another bit at the end. I can’t remember it.', [
      { text: 'On twelve you freeze, for the Lull.', then: [['kid', 'What’s a lull?'], ['kid', 'That’s not a real word. You made it up. It’s a good one, though.']] },
      { text: 'It’s called Twelve and Lull.', then: [['kid', 'No, it’s just Twelve. It’s always been just Twelve.'], ['kid', 'Why would there be an “and”?']] },
    ]),
  ],
  askGran: [
    ['gran', 'Hm hm hm, hm hm… no. There’s a bit missing.'],
    ask('gran', 'I sang this song to all four of my children. Now I can’t remember how it ends.', [
      { text: '“Eleven for the rocks…”', then: [
        ['gran', 'Yes! Eleven for the rocks, and… and what, love? That’s where I stop.'],
        [null, 'You sing her the rest, and you tell her about the Lull.'],
        ['gran', 'Oh, that’s pretty. Did you make it up?'],
      ] },
      { text: 'What was it about?', then: [['gran', 'If I knew that, love, I’d be singing it.']] },
    ]),
  ],
  askSalvor: [
    ask('salvor', 'Everyone’s strange today. They all look as if they’ve lost something.', [
      { text: 'Do you remember the Lull?', then: [
        ['salvor', 'Never heard of it. What’s it worth?'],
        ['salvor', '…Funny. For a second I was sure I used to make jokes about that.'],
      ] },
      { text: 'Ask her to count to twelve.', then: [['salvor', '…Ten, eleven, twelve. There. And now I’m waiting for something. What am I waiting for?']] },
    ]),
  ],
  odaForgotEarly: [
    ['oda', 'You look like you’ve lost something, love.'],
    ['oda', 'Ask around the town about it first. Then come back and sit with me.'],
  ],
  odaForgot: [
    [null, 'Oda is holding a bell with no name on it.'],
    ['oda', 'I’ve polished this bell for twenty years. I’ve put wool inside it, so it can’t ring.'],
    ask('oda', 'Why would I make a bell that mustn’t ring, {name}? Who is it for?', [
      { text: 'You made it for the Lull.', then: [
        ['oda', 'Say that again. Slowly.'],
        ['oda', '…No. I hear it, and then it’s gone. Like water through my fingers.'],
      ] },
      { text: 'Show her the crossed-out page.', then: [
        [null, 'She reads it three times.'],
        ['oda', 'That’s my handwriting. And I have never seen it before.'],
        [null, 'You tell her its name. A moment later she has lost it again.'],
      ] },
    ]),
    ['oda', 'See the marks on my door frame? I cut one each time I find something I loved and can’t remember.'],
    ['oda', 'Seven marks. Seven old stories gone, and I’ll never know which. Pass me that knife.'],
    [null, 'She cuts the eighth.'],
    ask('oda', 'But you still remember this one. Why you?', [
      { text: 'It saved me, in the water.', then: [['oda', 'Then it’s yours to carry. As long as you remember it, it isn’t completely gone.']] },
      { text: 'I don’t know.', then: [['oda', 'Nor do I. But as long as you remember it, it isn’t completely gone.']] },
    ]),
  ],
  bells: [
    [null, 'Every bell in the yard starts to ring. Nobody is touching them.'],
    ['oda', 'That isn’t the wind. Something huge has just landed by the lighthouse.'],
    ['juno', 'Shipwreck, look! It’s the heron! The one from my brother’s postcard!'],
  ],
  bellsAsk: [
    ask('juno', 'Cal must be with it! Are you coming, or are you going to stand there looking haunted?', [
      { text: 'Let’s go.', id: 'go', then: [['oda', 'Hold still. …There. Your omens are mended. Now go, both of you.']] },
      { text: 'I need a minute first.', id: 'later', then: [['juno', 'I’ve waited four years! …One minute. I’m counting.']] },
    ]),
  ],

  // 7 caldis
  caldis: [
    ['juno', 'Cal!'],
    ['juno', 'It’s me. I got taller. Say something about it.'],
    ['caldis', 'You did. I am sorry I missed it.'],
    ['juno', 'Four years, Cal! I had a whole speech ready!'],
    ['caldis', 'Juno. “Eleven for the rocks.” What comes next?'],
    ['juno', '…What?'],
    ['caldis', '“Eleven for the rocks.” Please. How does it go on?'],
    ['juno', 'Is that a password? Cal, I don’t know what that is.'],
    ask(null, 'It’s the song he used to sing her. She has forgotten all of it. You watch his face fall.', [
      { text: '“And one to bring you home.”', set: 'answered', then: [
        ['caldis', '…You. You still remember.'],
        ['juno', 'Remember what? What is everybody talking about?'],
      ] },
      { text: 'Say nothing.', then: [['caldis', 'Of course. The lamp has been lit, so it is gone.']] },
    ]),
  ],
  caldis2: [
    ask('caldis', 'Which of you lit the lamp?', [
      { text: 'I did.', set: 'owned', then: [['caldis', 'Thank you for not blaming Maro.']] },
      { text: 'There was a ship. Sixty people.', then: [['caldis', 'There is always a ship. That is how they get you to do it.']] },
    ]),
    ['caldis', 'When I was a champion, I lit four of these lamps. I was given a crown for it.'],
    ['caldis', 'Nobody told me the price. Each one burns an omen, and then the whole world forgets it ever lived.'],
    ['caldis', 'This time it was the one from our song. I have lost its name already. You have not.', 'answered'],
    ['caldis', 'This time it was the one from our song. I have lost its name. You have not. It shows on your face.', '!answered'],
    ['caldis', 'And the omen beside you. What did you promise it?'],
    ['caldis', '“I’ll remember you.” Then you understand me better than my sister does.', 'vowRemember'],
    ['caldis', '“I’ll keep you safe.” Then you should be on my side. One day a lamp will want that one, too.', 'vowKeep'],
    ['caldis', '“Don’t bite.” That is the most honest promise I have heard in years.', 'vowFair'],
    ['caldis', 'Step away from the lamp, please. I am going to put it out for good.'],
    ['juno', 'There are people out on that water! They’ll drown!'],
    ['caldis', 'Some will. And if it stays lit, every omen we have will burn, one after another. I have chosen.'],
    ['caldis', 'Halcyr. Gently.'],
  ],
  caldisAgain: [['caldis', 'Again, then. I would much rather you stepped aside.']],
  caldisLoss: [
    ['juno', 'Get up! Get up! If you stay down, he puts out the lamp!'],
    ['caldis', 'Let them breathe, Juno. I can wait.'],
  ],
  caldisLossAsk: [ask(null, 'Halcyr settles her wings and waits. The lamp still burns behind you.', [
    { text: 'Get up and fight.', id: 'fight' },
    { text: 'Go and rest first.', id: 'later', then: [['juno', 'I’ll keep him talking. I’ve got four years of talking saved up.']] },
  ])],
  caldisWin: [
    [null, 'Halcyr folds her wings. The glass in the air turns soft and falls as rain.'],
    ['caldis', 'Enough. She is tired, and you are not going to move.'],
    ['juno', 'You’re coming home, Cal. And you’re going to explain that heron.'],
    ['caldis', 'She is a kingfisher. Mostly.'],
    ['caldis', 'I cannot come home, Juno. I have to put right what I did.'],
    ['caldis', 'And somebody sends omens to these lamps, to be burned. I am going to find out who.'],
    ask('caldis', '{name}. The fifth stone is blank now. I copied its words down first. Do you remember them?', [
      { text: '“When it is dark, say who kept the light.”', then: [['caldis', 'Close. That is how forgetting begins. With close.']] },
      { text: '“When it is quiet, say who made it quiet.”', set: 'recalled', then: [
        ['caldis', 'Yes. Those are the words.'],
        ['caldis', 'Then it is not gone. It lives in you, and only in you. I am sorry. That is heavy.'],
      ] },
      { text: '“When it is loud, hold your breath and count.”', then: [['caldis', 'No. But you are trying, and nobody else on this island even knows to try.']] },
      { text: 'I never read it.', then: [['caldis', 'Hardly anyone did. That is usually how a story ends.']] },
    ]),
    ['caldis', 'Keep your light, for tonight. Let the ships come home.'],
    ['caldis', 'But the next time somebody asks you to light a lamp, ask them what it burns.'],
  ],
  caldisGone: [
    ['juno', 'He knew me. He knew me, and he still LEFT.'],
    ask('juno', 'He wanted me to say something. Did you see his face? What was it?', [
      { text: 'It was a song. He taught it to you.', set: 'taught', then: [
        ['juno', 'No. I’d remember a song. I’d remember anything he…'],
        ['juno', '…Teach it to me.'],
        [null, 'You do. It takes four tries. She writes it on her arm, so she can’t lose it again.'],
      ] },
      { text: 'I’ll tell you when I understand it.', then: [['juno', 'You’d better. I’m going to be extremely annoying until you do.']] },
    ]),
    ['juno', 'He’s one of the Unsworn now. The people who put the lights out. My own brother.'],
    ['juno', 'They come from the Vitrine, the glass desert across the sea. So that’s where I’m going to look.'],
    ['juno', 'And you’re coming with me, Shipwreck. As soon as I’ve found us a boat.'],
  ],

  /* ---------------------------------------------------------------- side roads */
  bellLost: [
    ['gran', 'You with the wet hair. Have you seen a hand-bell? Brass, and very loud.'],
    ['gran', 'I rang it to call my husband home from the sea. Edric always came in on the twelfth wave.', '!forgot'],
    ['gran', 'I rang it to call my husband home from the sea. Edric always came in on… well. He always came in.', 'forgot'],
    ask('gran', 'I lost it in the rocks by the sea cave, the winter he didn’t come back.', [
      { text: 'I’ll look for it.', set: 'errand', then: [['gran', 'Bless you. The cave is at the far end of the beach, under the shrine.']] },
      { text: 'Not today.', then: [['gran', 'It’s been twenty years, love. It can wait.']] },
    ]),
  ],
  bellFound: [
    [null, 'A hand-bell, green with salt. This must be the one Gran Thrupp lost.'],
    [null, 'Somebody has scratched marks on the wall behind it. Eleven and a gap. Eleven and a gap.'],
    [null, 'They must have sat here for days, counting waves.'],
    [null, 'On the rim it says: “To the Lull, with thanks, and sorry about the noise.”', '!forgot'],
    [null, 'There used to be words on the rim. They’re gone now, as if they had been rubbed away.', 'forgot'],
  ],
  bellBack: [
    ['gran', 'That’s it! Ugly as ever. Listen.'],
    [null, 'She rings it, once. Out at sea, a wave comes in small.'],
    ['gran', 'There. My Edric heard that. Don’t you tell me he didn’t.'],
  ],
  bellBackAfter: [
    ['gran', 'That’s it! Ugly as ever.'],
    ask('gran', 'There’s something written on the rim. Read it to me, love. My eyes aren’t good.', [
      { text: 'It says, “With thanks”.', then: [['gran', 'Thanks to who?'], ['gran', '…Never mind. It’s nice to be thanked.']] },
      { text: 'It’s blank.', then: [['gran', 'Is it? I must have rubbed it smooth, then. All those years.'], [null, 'She keeps her thumb on the place where the words were.']] },
    ]),
  ],
  allStones: [[null, 'That was the last of the five stones. Now you know the whole story of the Lull.']],
};

/* ------------------------------------------------------------------ the five stones */

// `gap` is how the stone reads once the name is gone. Stone five has nothing left at all.
export const STONES = [
  { text: ['The Lull has no teeth and no thunder.', 'So nobody ever made much noise about it.'],
    gap: ['████ has no teeth and no thunder.', 'So nobody ever made much noise about it.'] },
  { text: ['Eleven waves belong to the sea.', 'The twelfth belongs to the Lull. It comes in small.'],
    gap: ['Eleven waves belong to the sea.', 'The twelfth belongs to ████. It comes in small.'] },
  { text: ['In the winter of forty nets, a storm came into the harbour and would not leave.'],
    gap: ['In the winter of forty nets, a storm came into the harbour and would not leave.'] },
  { text: ['So the Lull lay down across the harbour mouth, and held its breath for three nights.', 'The storm went quiet. Everyone slept. Nobody asked why.'],
    gap: ['So ████ lay down across the harbour mouth, and held ███ breath for three nights.', 'The storm went quiet. Everyone slept. Nobody asked why.'] },
  { text: ['When it is quiet, say who made it quiet.'], gap: [] },
];
export const STONE_BLANK = [
  [null, 'The stone is blank.'],
  [null, 'It isn’t worn or broken. The words are gone, as if nobody had ever carved them.'],
  [null, 'You know what it said. You whisper it, to be sure.', 'stone5'],
  [null, 'You never read it. You were going to.', '!stone5'],
];

/** The Lull’s page in the Ledger (entry text is LULL.entry in js/data/omens.js). Each line appears once its stone is read; the last
 *  one survives the strike if the player said it aloud at the lever (flag `said`). */
export const LULL_PAGE = {
  title: 'The Lull',
  sub: 'The twelfth wave',
  hand: 'O. Quill',
  lines: ['It has no teeth and no thunder.', 'Eleven waves belong to the sea. The twelfth is the Lull’s.', 'One winter a storm came into the harbour and stayed.', 'The Lull held its breath for three nights, and the storm went quiet.', 'When it is quiet, say who made it quiet.'],
  unread: 'A stone you haven’t read yet',
};

/* ------------------------------------------------------------------ townsfolk: newest matching set wins, lines take turns */

export const TALK = {
  oda: [
    { if: 'end taught', says: [
      [['oda', 'Juno’s been singing in my yard since six. The same song, over and over.'], ['oda', 'I’m sure I used to know that tune.']],
      [['oda', 'Eight marks on my door frame now. I’d like there never to be a ninth.']],
    ] },
    { if: 'end', says: [
      [['oda', 'Eight marks on my door frame now. I’d like there never to be a ninth.']],
      [['oda', 'Tell me that word of yours again tomorrow. I’ll keep forgetting it, and you keep telling me.']],
    ] },
    { if: 'forgot', says: [[['oda', 'Something huge is up at the lighthouse. Go, love. Quickly.']]] },
    { if: 'sable', says: [
      [['oda', 'So you’ve met one of the Unsworn. They were all champions once. Something broke their hearts.']],
      [['oda', 'Maro is a good man in a bad job. Glide across to the lighthouse and talk to him.']],
    ] },
    { if: 'cloak', says: [
      [['oda', 'That’s your captain’s cloak. He’d want somebody to use it. Wear it well.']],
      [['oda', 'Omens “for the lamp”? …I don’t like the sound of that at all. Ask Maro about it.', 'page']],
    ] },
    { if: 'juno1', says: [
      [['oda', 'Juno came by to not say sorry about the omen she took. She brought cake.']],
      [['oda', 'Look for a storm-cloak in your wreck. Out of the gate and along the beach.']],
    ] },
    { if: 'oath', says: [
      [['oda', 'The town gate is down past the pump. If there’s a girl standing in it, that’s Juno.']],
      [['oda', 'If an omen of yours gets hurt, bring it to me. I’ll mend it, and I won’t charge you.']],
    ] },
    { if: '', says: [[['oda', 'Come in, love. Mind the big bell. It swings.']]] },
  ],
  fisher: [
    { if: 'end', says: [
      [['fisher', 'The cook on the Anne gave me a whole cheese. That’s all my news.']],
      [['fisher', 'The sea feels rougher than it used to. I couldn’t tell you what’s different.']],
    ] },
    { if: 'forgot', says: [
      [['fisher', 'Nine. Ten. Eleven. …See? Then I stop. Every time.']],
      [['fisher', 'Something’s missing, and I can’t even tell you what.']],
    ] },
    { if: 'sable', says: [
      [['fisher', 'Unsworn, on our cliffs? They were champions once. Now they go around putting lights out.']],
      [['fisher', 'If that lamp’s lit by tonight, I’ll eat this hat. It’s mostly fish already.']],
    ] },
    { if: 'cloak', says: [
      [['fisher', 'To get up to the shrine, find where the wind blows up the cliff. Jump in and open your cloak.']],
      [['fisher', 'I lost a hat in that wind once. It went straight up. It’s probably still going.']],
    ] },
    { if: 'oath', says: [
      [['fisher', 'Always count the waves. Eleven big ones, then a small one. That’s when I push my boat out.']],
      [['fisher', 'I throw my first fish back, for the Lull. It’s only polite. My uncle forgot once. Only once.']],
    ] },
    { if: '', says: [[['fisher', 'You’re the one from the shipwreck. I’d offer you fish, but you’ve probably had enough sea.']]] },
  ],
  kid: [
    { if: 'end', says: [
      [['kid', 'The Anne’s dog bit the harbour master! Best day of my life!']],
      [['kid', 'If you count to twelve and nothing happens, did you win?']],
    ] },
    { if: 'forgot', says: [[['kid', 'Sixty people AND a dog! I counted them off the boat. I kept stopping at eleven.']]] },
    { if: 'sable', says: [[['kid', 'Did she really jump off the cliff? Did she go splat? You can tell me. I’m eight.']]] },
    { if: 'cloak', says: [
      [['kid', 'Can I try the cloak? I’d only jump off small things. And medium things.']],
      [['kid', 'My friend Dob stood still for the Lull for a whole hour once. He’d fallen asleep, but it counts.']],
    ] },
    { if: 'oath', says: [
      [['kid', 'We play Twelve and Lull. Count to twelve, then freeze! The Lull is watching, so no cheating.']],
      [['kid', 'Is it true your ship’s bell still rings, down there under the water?']],
    ] },
    { if: '', says: [[['kid', 'I found you! So I get first pick of whatever’s in your pockets.']]] },
  ],
  gran: [
    { if: 'end taught', says: [[['gran', 'Juno sang me a song today. “And one to bring you home.” I had to sit down.']]] },
    { if: 'end', says: [
      [['gran', 'That word you keep telling people. Tell me, too, love. …No, it won’t stay. Come back tomorrow.']],
      [['gran', 'I’ve started sweeping the step every night. I feel as if somebody’s coming home.']],
    ] },
    { if: 'forgot', says: [[['gran', 'Hm hm hm, hm hm. It’s on the tip of my tongue. It’s been there all day.']]] },
    { if: 'sable', says: [[['gran', 'Maro was a lovely baby. Enormous. They had to build a bigger pram.']]] },
    { if: 'oath', says: [
      [['gran', '“Eleven for the rocks, and one to bring you home.” That’s the Lull’s song, that is.']],
      [['gran', 'I sang it to all four of my children. It works on sheep, too.']],
    ] },
    { if: '', says: [[['gran', 'You’re dripping, love. No, stay there. Drip on that side.']]] },
  ],
  salvor: [
    { if: 'end !boot', set: 'boot', says: [[['salvor', 'I’ve finished with your wreck. I found one boot, with a gull feather in it. Both yours.'], ['salvor', 'No charge. Tell anyone, and I’ll say you stole it.']]] },
    { if: 'end', says: [[['salvor', 'A lit lamp means no more wrecks. I’m happy for everyone. Look at my happy face.']]] },
    { if: 'forgot', says: [[['salvor', 'I stood on the beach for an hour today, waiting. I never wait. What was I waiting for?']]] },
    { if: 'sable', says: [[['salvor', 'I bought a lamp off one of the Unsworn once. Lovely lamp. It has never once lit.']]] },
    { if: 'cloak', says: [[['salvor', 'That cloak was in the wreck? I searched that wreck! With a crowbar!']]] },
    { if: 'oath', says: [
      [['salvor', 'I’m Bett. I sell what I find on wrecks. Medicine, chimes, that sort of thing.']],
      [['salvor', 'Your ship’s just along the beach. The captain’s cabin is right at the back, inside.']],
    ] },
    { if: '', says: [[['salvor', 'The law says I can keep whatever washes up here. I’ve decided not to keep you.']]] },
  ],
  juno: [
    { if: 'end taught', says: [
      [['juno', '“Eleven for the rocks, and one to bring you home.” See? It’s on my arm. It’s staying there.']],
      [['juno', 'I sang it to {rival}. It fell asleep on my foot. I’ve been stuck here for two hours.']],
    ] },
    { if: 'end', says: [
      [['juno', 'There’s something you’re not telling me. I can see it on your face.']],
      [['juno', 'A kingfisher, “mostly”. What’s the rest of it, then? What’s the REST of it?']],
    ] },
    { if: 'forgot', says: [
      [['juno', 'You lit the lamp without ME? I was putting my boots on!']],
      [['juno', 'I couldn’t sleep last night. I used to have a trick for that. I can’t think what it was.']],
    ] },
    { if: 'sable', says: [[['juno', 'You fought one of the Unsworn without me? Did she say anything about my brother?']]] },
    { if: 'cloak', says: [
      [['juno', 'Jump into the wind by the wreck, then open the cloak. You’ll go up like a kite.']],
      [['juno', 'Or take the path with the red and white posts, if you’re scared of heights. It’s longer.']],
    ] },
    { if: 'juno1', says: [
      [['juno', 'First your wreck, for the cloak. Then up to the shrine. Then across to the lighthouse.']],
      [['juno', 'If you get lost, open your map. The red flag is where you’re meant to go.']],
    ] },
    { if: '', says: [[['juno', 'I’m guarding this gate from people without omens. So, from you.']]] },
  ],
  maro: [
    { if: 'end', says: [
      [['maro', 'The Anne came in. Sixty people and a dog. I counted every one of them.']],
      [['maro', 'I keep trying to remember what the lamp burned. It’s like a room with the door gone.']],
      [['maro', 'I write everybody’s name down now, so nobody gets lost. Yours is in there. Spelled right.']],
    ] },
    { if: 'forgot', says: [[['maro', 'Go and ask the people in town. I’ll stay with the lamp.']]] },
    { if: '', says: [[['maro', 'The kettle’s on. It’s been on for a while.']]] },
  ],
};

/* ------------------------------------------------------------------ small dealings */

export const EXTRAS = {
  heal: [
    ask('oda', 'Are your omens hurt? I can mend them.', [
      { text: 'Yes, please.', id: 'heal', then: [['oda', 'Put them by the furnace, then. Not that one, it’ll melt.']] },
      { text: 'No, we’re fine.', id: 'no' },
    ]),
  ],
  healed: [['oda', 'There. Good as new.']],
  shards4: [['oda', 'Four shards of stormglass! That’s glass made by lightning. I can turn it into chimes for you.']],
  shards8: [['oda', 'Eight shards. I can make you something better with those. Where are my long gloves?']],
  shards12: [
    ['oda', 'All twelve! I’ve only ever seen twelve together once, and that was in a church window.'],
    ['oda', 'This is the best chime I’ll ever make. Save it for an omen that deserves it.'],
  ],
  shop: [
    ask('salvor', 'Everything here came off a shipwreck. What do you need?', [
      { text: 'Show me what you have.', id: 'buy' },
      { text: 'Let’s battle.', id: 'fight', if: 'juno1' },
      { text: 'How do I heal my omens?', id: 'heal' },
      { text: 'Just looking.', id: 'no', then: [['salvor', 'Looking’s free. Touching costs two salt.']] },
    ]),
  ],
  // on the beach, the first time you come near her: nobody goes on without having heard this
  bettStop: [
    ['salvor', 'Hey! You, off the shipwreck! Stop right there a minute.'],
    ['salvor', 'I’m Bett. I sell what I find on wrecks. And I can see you’re new to omens, so listen.'],
  ],
  bettGift: [['salvor', 'Here. Two pots of salve, on me. After that, you pay like everybody else.']],
  bettShip: [['salvor', 'Your ship’s right there. The captain’s cabin is at the back, inside.']],
  // the first time you come out of the wreck with the cloak on: what charms are, and the first one goes on an omen there and then
  bettCharm: [
    ['salvor', 'Nice cloak. Come here a second. I’ve got one more thing for you.'],
    ['salvor', 'This is a charm. An omen can hold one, and it helps by itself in every battle. It never runs out.'],
    ['salvor', 'This one’s a Salt Pouch. If something burns your omen, or sends it to sleep, the pouch stops it.'],
    ['salvor', 'It does that once in each battle.'],
    ['salvor', 'Go on. Pick who gets to hold it.'],
  ],
  bettCharmOn: [['salvor', 'There. To swap it later, open your party and tap the omen. Its charm is on that page.']],
  bettCharmOff: [['salvor', 'Not now? Fine, it’s in your satchel. Tap it in there when you’ve made up your mind.']],
  bettCharmMore: [['salvor', 'You’ll find more in chests, and I sell a few. One each, mind. No omen needs two.']],
  healHelp: [
    ['salvor', 'Omen hurt? Thrift Salve mends a little. Keeper’s Salve mends a lot more.'],
    ['salvor', 'Omen fainted? Salve won’t help. You need a Wake Bell to get it up again.'],
    ['salvor', 'Burned, dizzy or sleepy? There’s a cheap little cure for each. The label says which.'],
    ['salvor', 'It all goes in your satchel. You can open that in the middle of a battle, too.'],
    ['salvor', 'Or walk back to Oda. She mends everybody for nothing. It’s terrible for business.'],
  ],
  shopDone: [['salvor', 'Nice doing business with you.']],
  shopPoor: [['salvor', 'Not enough salt. That’s what we use for money here. Come back with more.']],
  salvorFight: [['salvor', 'Loser pays. I’ve never paid yet.']],
  salvorWin: [['salvor', 'That was my dinner money! Go on, take it, before I change my mind.']],
  salvorLoss: [['salvor', 'And that’s business.']],
  fisherAsk: [
    ask('fisher', 'An omen followed me home once, and she never left. Want to battle her?', [
      { text: 'All right.', id: 'fight', then: [['fisher', 'This is Duchess. If she smiles, take a step back.']] },
      { text: 'Maybe later.', id: 'no', then: [['fisher', 'No hurry. There’s never any hurry, with fishing.']] },
    ]),
  ],
  fisherWin: [['fisher', 'Well fought. She’s not even cross. She’s smiling. Do step back, though.']],
  fisherLoss: [['fisher', 'Oh. Sorry. That’s never happened before. I need to sit down.']],
  junoRematch: [
    ask('juno', 'Again! You and me. I’ve worked out what I did wrong last time, which was losing.', [
      { text: 'Let’s go.', id: 'fight' },
      { text: 'Not now.', id: 'no', then: [['juno', 'Fine. I’ll allow it. Once.']] },
    ]),
  ],
  junoRematchWin: [['juno', 'Best of nine! I can still win this!']],
  junoRematchLoss: [['juno', 'HA! I’m telling everyone. I’m telling the seagull.']],
  maroRematch: [
    ask('maro', 'I sleep now. Six whole hours. I feel strong again. Would you like a battle?', [
      { text: 'Show me.', id: 'fight' },
      { text: 'Another time.', id: 'no', then: [['maro', 'Any time. I’m not going anywhere.']] },
    ]),
  ],
  maroRematchWin: [['maro', 'Still steady as a rock. Good. Somebody ought to be.']],
  maroRematchLoss: [['maro', 'Up you come. Tea?']],
};

/* ------------------------------------------------------------------ things you can look at */

export const LOOKS = {
  lullBell: [
    { if: 'forgot', says: [[null, 'A bell with no name on it. There is wool inside, so it can’t ring. Nobody can tell you why.']] },
    { if: '', says: [[null, '“FOR THE LULL.” There is wool inside, so it can’t ring. Nobody wants to wake the Lull.']] },
  ],
  locker: [
    { if: 'oath', says: [[null, 'Your box, empty now. The doormat next to it has been mostly eaten.']] },
    { if: '', says: [[null, 'Something inside knocks. You knock back. It goes quiet, as if it’s thinking.']] },
  ],
};

/** Eight chests: what you find, and a line about it. */
export const CHESTS = [
  { line: 'Somebody’s emergency supplies. This isn’t really an emergency. You take them anyway.', items: { chime: 3 } },
  { line: 'A tin marked “NOT BISCUITS”. You check. It is not biscuits.', items: { salve: 2, smellingsalt: 1 } },
  { line: 'A purse of salt, and a note: “Back in five minutes.” The note is very old.', salt: 120 },
  { line: 'A knotted cord, still wet, and a letter that starts: “Dear all, do not panic.”', items: { tidecord: 1 } },
  { line: 'Oda’s mark is burned into the lid. She must have hidden these here years ago.', items: { brasschime: 2 } },
  { line: 'Two tins of salve, and a child’s drawing of a very big man holding a lamp.', items: { strongsalve: 2 } },
  { line: 'Somebody packed this for two people. Only one half has been used.', items: { wakebell: 1, salve: 2 } },
  { line: 'That was a hard climb. The chest seems pleased that somebody finally made it.', items: { hagstone: 1, brasschime: 1 } },
];

/* ------------------------------------------------------------------ errands, signs and cards */

export const OBJECTIVES = {
  start: 'Find Oda in the bell-yard',
  oath: 'Leave town by the gate',
  juno1: 'Find a storm-cloak in your wreck',
  cloak: 'Get up to the cliff shrine',
  sable: 'Glide to the lighthouse and see Maro',
  maro: 'Light the lamp',
  forgotAsk: 'Ask in town about the Lull ({n} of {of})',
  forgotOda: 'Sit with Oda in the bell-yard',
  forgotUp: 'Hurry back to the lighthouse',
  caldis: 'Go down to Lowbell',
  end: 'See Captain Finch on the jetty',
};
/** The same errands, with how and where. Shown on the story page and under a new errand. */
export const HOW = {
  start: 'Her yard is just up the street, where the big bells hang.',
  oath: 'Go down past the pump. The gate is on the far side of town from the bell-yard.',
  juno1: 'Your ship lies on the beach, outside the gate. Go inside and look for the captain’s chest at the back.',
  cloak: 'By the wreck, the wind blows up the cliff. Jump into it, then jump again in the air to open your cloak. Or follow the red and white posts on foot.',
  sable: 'The lighthouse stands on the rock past the shrine. Run off the edge, open your cloak and glide across the gap. Then knock on the door.',
  maro: 'Talk to Maro at the lighthouse, and pull the lever.',
  forgotAsk: 'Talk to Pim, Hask, Gran Thrupp or Bett. Does anybody still remember the Lull?',
  forgotOda: 'Tell her what you found out.',
  forgotUp: 'Talk to Oda when you’re ready: she mends your omens, and you go straight up. Or walk there. It’s the hardest battle yet.',
  caldis: 'Walk back to town.',
  end: 'Captain Finch is at the end of the jetty in Lowbell. She owes you a favour. Chapter two starts there.',
};

/** The story so far, in plain words, for anybody who has been away or lost the thread. Each part shows once its flag is up. */
export const STORY = [
  { if: 'start', text: 'The lighthouse on Gannet’s Rest went dark, and your ship was wrecked on the rocks. A small, gentle wave carried you to shore.' },
  { if: 'oath', text: 'Oda, the bell-maker, helped you open the box you washed up with. There were three omens inside, and you made a promise to {starter}. She asked you to find out why the light went out.' },
  { if: 'juno1', text: 'Juno battled you at the town gate. She is looking for her brother Cal, a champion who went away four years ago.' },
  { if: 'cloak', text: 'In the wreck you found a storm-cloak, which lets you glide. The ship had been carrying your three omens to the lighthouse, “for the lamp”.' },
  { if: 'sable', text: 'At the shrine you met Sable, one of the Unsworn: champions who quit, and who now put lighthouses out. She told you to ask what the lamp burns.' },
  { if: 'maro', text: 'Maro, the Keeper, had let the light go out on purpose. The lamp has to be fed: every few years it burns an omen, and then everyone forgets that omen. But a ship with sixty people was heading for the rocks.' },
  { if: 'forgot', text: 'You lit the lamp and saved the ship. The lamp burned the Lull, the omen who saved your life. Now nobody remembers it except you.' },
  { if: 'end', text: 'Juno’s brother, Caldis, came to put the lamp out for good. He wants to save the omens, even if ships are lost. You stopped him, and he flew away.' },
  { if: 'end', text: 'The light is safe for now. But somebody has been sending omens to the lamps, to be burned, and nobody knows who. Juno wants to follow her brother to the Vitrine, the glass desert across the sea.' },
];
/** Who is who. Shown once you have met them. */
export const PEOPLE = [
  { id: 'oda', if: 'start', text: 'Bell-maker in Lowbell. Mends your omens for free, and makes chimes.' },
  { id: 'kid', if: 'start', text: 'Eight years old. Found you on the beach.' },
  { id: 'juno', if: 'metJuno !wcal', text: 'Your rival. Looking for her big brother, Cal.' },
  { id: 'juno', if: 'wcal', text: 'Used to be your rival. She found her big brother, Cal. Now she comes with you, and she’s always packed first.' },
  { id: 'sable', if: 'metSable', text: 'One of the Unsworn. Used to be a famous champion.' },
  { id: 'maro', if: 'metMaro', text: 'Keeper of the lighthouse. Big, kind and very tired.' },
  { id: 'caldis', if: 'metCaldis', text: 'Juno’s brother, “Cal”. A champion who joined the Unsworn.' },
  { id: 'fisher', if: 'start', text: 'Fisherman. Usually on the jetty.' },
  { id: 'gran', if: 'start', text: 'Lives by the flowers. Knows all the old songs.' },
  { id: 'salvor', if: 'juno1', text: 'Sells what she finds on shipwrecks. Camps on the beach.' },
];
/** What the words mean. */
export const WORDS = [
  { word: 'Omen', text: 'A living creature, born from an old story. Some are wild, and some travel with people.' },
  { word: 'Oath', text: 'The promise between you and an omen. After that, it is on your side.' },
  { word: 'Chime', text: 'A small bell. Ring one at a tired wild omen, and it may join you.' },
  { word: 'Bright and Dark', text: 'Once in a battle you can retell an omen’s story. Bright makes it hit harder. Dark makes it tougher, and its hits heal it.' },
  { word: 'The Lull', if: '!forgot', text: 'The gentle omen behind every twelfth wave. It calms the sea, so people can get home.' },
  { word: 'The Lull', if: 'forgot !vtell', text: 'The omen that the lamp burned. Everyone has forgotten it, except you.' },
  { word: 'Keeper', text: 'Somebody who looks after a great lamp.' },
  { word: 'The great lamps', if: 'metMaro !vtell', text: 'They have to be fed. Every few years each lamp burns an omen, and everyone forgets that omen.' },
  { word: 'The Unsworn', if: 'metSable', text: 'Champions who quit. They put lighthouses out, to save the omens.' },
  { word: 'Stormglass', text: 'Glass made by lightning. Bring the shards to Oda, and she makes chimes from them.' },
  { word: 'Salt', text: 'Money. You win it in battles, and you can buy medicine and chimes with it.' },
  { word: 'Healing', if: 'oath', text: 'Oda mends everybody for free, at the green flag on your map. Out there, open your satchel: salve for a hurt omen, a Wake Bell for one that has fainted.' },
  { word: 'Charm', if: 'oath', text: 'Something for an omen to hold. It helps by itself in every battle, and never runs out. Open your party and tap an omen to give it one. Each omen can hold one.' },
  { word: 'Vigour', text: 'How much strength an omen has left. When it’s all gone, the omen falls.' },
  { word: 'Might and guard', text: 'Might is for hitting with claws, horns and rocks. Guard makes those blows hurt less.' },
  { word: 'Focus and ward', text: 'Focus is for hitting with light, sound, fire and water. Ward makes those blows hurt less.' },
  { word: 'Pace', text: 'How quick an omen is. The quicker one goes first.' },
  { word: 'The Wrackline', text: 'The long beach between the town and the lighthouse.' },
];

export const CARDS = {
  start: { title: 'Gannet’s Rest', sub: 'Chapter one' },
  end: { title: 'End of chapter one', sub: 'The light is back. The Lull is gone, and only you know' },
};
export const TOASTS = {
  ledger: 'The Ledger is yours', glide: 'Storm-cloak: jump again in the air to glide', shard: 'Stormglass shard, {n} of {of}',
  stone: 'Old stone, {n} of {of}', heal: 'Everyone is mended', salt: '{n} salt', gate: 'The town gate is open', item: '{name} x{n}',
};
