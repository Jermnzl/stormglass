// Omens of Stormglass, chapter four: every spoken and written line of the end of the first great story. Played by js/story/four.js. Same shapes and the same house rules as script3.js:
//   Say the plain thing first, joke second. One thought to a line, under 110 characters. The first time a new word turns up somebody says what it is.
//   Every errand says where, what and why. Whatever the player answers, they hear what they need.
//
// What this chapter is about, for whoever writes the next one:
//   A lamp burns what is said and written about you. It cannot burn a promise, a dog, a hand in the wax, half a ticket, or a hole. "Ink burns. Holes don't. You hold them up to the light."
//   Nobody can tell their own story. It has to be the others, and they have to be there. The Saltmother is the same thing, four hundred years old and as big as the sky: somebody who shouts because nobody knows her name.
//   Running through it, and paid at the end: the goodnight that is left over (Finch), two of everything (Juno), "I always say two", saying hello twice (Posy), the third cup (Hester), the knot (Nan), making room for a shadow,
//   and the word that Juno cannot get at. She says "Shipwreck" once on the jetty and never again until she knows you: do not put it anywhere in between.
//
// Stage directions stand among the lines: ['@name'] (js/story/four.js, `cues`).
// Tokens of this chapter: {bit} the first half of your name, {shout} your name in capitals, {partner} the omen you have had the longest, {beast} what it was when it was small, {kite} {dive} {climb} how to fly with whatever you play on,
// {par} Isk's best time, {n} a number, {who} somebody
import * as THREE from './script3.js';

/** Everybody, all four chapters. One list, added to by each. */
export const CAST = Object.assign(THREE.CAST, {
  nan: { name: 'Nan Hollow', colour: '#4f7fc0', stamp: 'needles', voice: 1.0 },
  peggy: { name: 'Peggy Wick', colour: '#2f9a94', stamp: 'note', voice: 1.3 },
  isk: { name: 'Isk Fairweather', colour: '#d98a2a', stamp: 'hook', voice: 0.95 },
  edric: { name: 'Edric Stone', colour: '#8f8a7c', stamp: 'crown', voice: 0.5 },
  tam: { name: 'Tam', colour: '#5a8fc4', stamp: 'oars', voice: 1.7 },
  folk: { name: 'Somebody', colour: '#8a86a8', stamp: 'drop', voice: 0.95 },      // the other people of Hush. That is what they call each other
});

const ask = (who, text, choices, cond) => ({ who, text, choices, if: cond });

/* ------------------------------------------------------------------ the eleven beats */

export const SCENES = {
  // 0 hsail, on any jetty. Finch means to go and get your page back
  plan: [
    ['finch', 'There you are! Come and look at this. I’ve drawn it on the back of a jam label.'],
    [null, 'It’s a map of the Long Storm. She’s drawn a very small lighthouse in the middle, and a very cross face.'],
    ['finch', 'That’s First Light, the oldest lamp there is. And that’s the Registrar. She’s still got your page.'],
    ['finch', 'If she burns it, nobody will ever have heard of you. So we’re going to go and get it back.'],
    ['finch', 'Nobody’s ever sailed into the Long Storm before. So I’ve packed two cheeses.'],
    ['@junocomes'], ['juno', 'I’ve laid the table! With the GOOD bowls! Hurry UP, Shipwreck!'],
  ],
  planAgain: [['finch', 'The cheese is packed, and the dog’s on board. We’re only waiting for you.']],
  planAsk: [
    ask('finch', 'Once we’re out there, I can’t bring you back until it’s over. Are you ready?', [
      { text: 'I’m ready.', id: 'go' },
      { text: 'Not yet.', id: 'later', then: [['finch', 'Take your time. Get your omens good and strong. She can’t have found a match yet.']] },
    ]),
  ],
  forgotten: [
    ['finch', 'Good! Then give me your hand, and mind the gap, {bit}…'],
    ['@match'], [null, 'She stops. She’s right in the middle of your name.'],
    [null, 'There’s a cold wind, from nowhere. It smells of burnt paper.'],
    [null, 'Something small and grey comes down out of the sky, and lands on your sleeve. It’s ash.'],
    ['finch', 'Sorry, love. …Do I know you?'],
    ask(null, 'She’s still holding your hand. She’s looking at it, as if she can’t think how it got there.', [
      { text: '“It’s me.”', then: [['finch', 'I’m sure it is, love.'], [null, 'She’s being kind. It’s the way you’re kind to somebody who’s lost.']] },
      { text: '“I’m {name}.”', then: [['finch', '{name}. That’s a nice name. …No. I’d have remembered a name like that.']] },
    ]),
    [null, 'So that’s it. Somewhere in the middle of the Long Storm, the Registrar has struck her match.'],
    [null, 'Your page has burned. Nobody knows you any more. Not one person, anywhere.'],
    ['@junoasks'], ['juno', 'Captain? I’ve laid the table for two. WHY have I laid the table for two?'],
    ['finch', 'For you and me, I expect.'],
    ['juno', 'You don’t LIKE soup.'],
    ['@stranger'], [null, 'Then Juno sees you. She looks at you the way she looks at people she’s never met.'],
    ['juno', 'Who’s that?'],
    ask(null, 'Your best friend is waiting for you to say something.', [
      { text: '“Juno, look at your arms.”', then: [['juno', 'How do you know my NAME? What’s wrong with my ARMS?']] },
      { text: '“You promised.”', then: [['juno', 'I promised WHAT? I don’t promise things to people I don’t KNOW!']] },
    ]),
    ['@arms'], [null, 'But she pulls up her sleeve. There’s writing on her arm. “DO NOT FORGET ████.”'],
    ['juno', 'Do not forget WHAT? There’s just a GAP! Who writes a note like THAT?'],
    [null, 'It’s on the other arm, too. It’s on both of her boots.'],
    ['@tear'], [null, 'In your Ledger, there’s a torn edge where your own page used to be.'],
    ['@partner'], [null, 'Then something leans on you, very hard. It’s {partner}. {partner} knows exactly who you are.'],
    ['@dog'], [null, 'And something small has got hold of your bootlace.'],
    ['finch', 'BISCUIT! Put it DOWN! …That’s funny. He only ever does that to one person.'],
    ['juno', 'Who?'],
    ['finch', '…I don’t know.'],
    ['finch', 'Well! I don’t know you, love. But the dog does, and he’s a better judge than I am.'],
    ['finch', 'We’re off to the Long Storm. I’ve got to find something there. It’s ever so important.'],
    ['juno', 'What is it?'],
    ['finch', 'I’ve forgotten. I thought that YOU knew.'],
    [null, 'They look at each other. Neither of them knows. But neither of them says “then let’s not go”.'],
    ask('finch', 'I could do with a deckhand. Can you tie a knot?', [
      { text: 'You taught me.', then: [['finch', 'Did I? Then I made a very good job of it.']] },
      { text: 'Yes.', then: [['finch', 'Oh, good. The last one was hopeless. …Was there a last one?']] },
    ]),
    ['juno', 'All right. But you’re not having my good bowls.'],
  ],
  voyage4: [
    [null, 'For three days, everybody on the Patient Anne is very polite to you. It’s horrible.'],
    [null, 'You know which stair creaks. You know how the captain likes her tea. She says thank you, and asks your name.'],
    [null, 'Juno tells you about her brother, because you’re a stranger. People do tell strangers things.'],
    ['juno', 'He said he’d stay with me this time. Then he woke up, and he couldn’t think WHY. So he took Halcyr, and left.'],
    ['juno', 'He’s the only person I’ve got. I always want to say “two”. “I’ve got two people.” I don’t know why.'],
    ask(null, 'She’s frowning at the second bowl.', [
      { text: '“Two is right.”', then: [['juno', 'What would YOU know about it?']] },
      { text: '“Who’s the other one?”', then: [['juno', 'If I KNEW that, I wouldn’t be talking to YOU!']] },
    ]),
    [null, 'And every night, Captain Finch walks round the ship and says goodnight to everybody.'],
    ['finch', 'Goodnight, Juno. Goodnight, dog. Goodnight, big sail. Goodnight, little sail.'],
    [null, 'Then she stops, and counts on her fingers.'],
    ['finch', 'There’s one left over. I’ve got one goodnight left over. Now, who’s that for?'],
    ask(null, 'She looks all round the deck. She looks straight past you.', [
      { text: '“Goodnight, Captain.”', then: [['finch', 'Oh! Goodnight, love. …No, it wasn’t that one. But thank you.']] },
      { text: 'Say nothing.', then: [[null, 'In the end she says it to the dark, just in case. “Goodnight.”']] },
    ]),
    [null, 'On the last day there’s no sky in front of you. There’s only a black wall, with lightning standing in it.'],
  ],

  // 1 hland
  storm4: [
    [null, 'You hold on tight, and wait for the crash.'],
    [null, 'There isn’t one.'],
    [null, 'The Long Storm picks up the Patient Anne, and opens her, very gently. It’s like somebody opening a letter.'],
    [null, 'The planks come apart, one by one. They hang there in the air, as if somebody wants to read them.'],
    ['finch', 'BISCUIT! Come HERE! Leave the CHEESE!'],
    ['juno', 'You! Deckhand! HOLD ON TO ME!'],
    [null, 'Juno’s reaching out for you, as far as she can. She doesn’t know who you are. She’s doing it anyway.'],
    [null, 'Your fingers touch.'],
  ],
  quiet4: [[null, 'Then it’s very quiet.']],
  wake4: [
    ['@deck'], [null, 'You’re lying on a piece of the deck. There’s no sea under it. There isn’t anything under it.'],
    [null, 'It’s just hanging there, in the air. So is a bucket. So is a cheese.'],
    [null, 'The last time you were in a shipwreck, somebody poked you with a stick.'],
    [null, 'You’d quite like somebody to poke you with a stick.'],
    ['@wall4'], [null, 'All round you, a long way off, is the wall of the storm. In here it’s bright, and there’s no wind at all.'],
    [null, 'This must be the very middle of it. Sailors call that the Eye.'],
    [null, 'There’s no captain, and no dog. There’s no Juno.'],
    ['@partner'], ask(null, 'There’s only {partner}, sitting beside you. It looks as if it’s been sitting there for hours.', [
      { text: '“I’ll remember you.”', if: 'vowRemember', then: [[null, 'That was your promise, on the very first day. {partner} leans on you. It means “me too”.']] },
      { text: '“I’ll keep you safe.”', if: 'vowKeep', then: [[null, 'That was your promise, on the very first day. {partner} leans on you. It means “no, I’ll keep YOU safe”.']] },
      { text: '“Don’t bite, and we’ll get on.”', if: 'vowFair', then: [[null, 'That was your promise, on the very first day. {partner} doesn’t bite. It never has.']] },
      { text: 'Hold on to it for a minute.', then: [[null, 'It’s warm, and it’s solid, and it knows you. You feel a bit better.']] },
    ]),
    ['@lights'], [null, 'Then you see some chimneys, to the north. And smoke. Somebody’s put a kettle on.'],
  ],

  // 2 hhush: Nan first, and then Peggy
  hush1: [
    ['@village'], [null, 'It’s a village. Somebody has built it out of everything that the sea has ever lost.'],
    ['@tam'], ['tam', 'Nan! NAN! There’s a NEW one! It’s got BOOTS on!'],
    ['tam', 'Is it a sad one? They’re always sad ones.'],
    ['nan', 'Of course they’re sad, Tam. Let them be sad. Go and put the kettle on.'],
    [null, 'A very small, very old lady looks up at you. Her shawl is covered in little knots.'],
    ask('nan', 'Hello, my love. You’ve got the look. Did they stop in the middle of your name?', [
      { text: '“Yes.”', then: [['nan', 'They do that. It’s always in the middle.']] },
      { text: '“How do you know that?”', then: [['nan', 'Everybody here knows it. That’s how we all got here.']] },
    ]),
    ['nan', 'I’m Nan Hollow. This is Hush. It’s where you go when a lamp has burned you.'],
    ask(null, 'You don’t want to ask. But you have to.', [
      { text: '“Am I dead?”', then: [['nan', 'Dead? No! You’re only forgotten. It does feel a bit the same, on the first day.']] },
      { text: '“Can I go home?”', then: [['nan', 'You could knock on the door, love. They’d be very polite. You’re not dead. You’re only forgotten.']] },
    ]),
    ['nan', 'When a lamp burns somebody, nobody can think of them any more. But they’ve still got to BE somewhere.'],
    ['nan', 'So the storm keeps them. It picks us up, and it puts us down here, in the middle, where it’s quiet.'],
    ['@doors'], [null, 'There are people in all the doorways now. They nod to you. Nobody asks who you are.'],
    ['nan', 'Nobody’s going to hurt you here. Nobody remembers you here, either. But we do say good morning.'],
    [null, 'You tell her about the Lull. The whole coast forgot it, and you didn’t. You’ve never known why.'],
    ['nan', 'Had you just been in the sea? …There you are, then. The storm had got hold of you. It never forgets anybody.'],
    ask('nan', 'Now, which one do you like?', [
      { text: 'The blue wool.', then: [['nan', 'Blue’s good. It goes with everything, up here.']] },
      { text: 'The red wool.', then: [['nan', 'Red! We don’t get many reds. You’re going to be trouble.']] },
    ]),
    ['@knot'], [null, 'She ties a knot in the edge of her shawl. There must be hundreds of them.'],
    ['nan', 'There. That’s you. I do one for everybody. If somebody’s tied a knot for you, then you’re not nobody.'],
    ['nan', 'And those omens still know you, don’t they? That’s because you made them a promise.'],
    ['nan', 'Nobody writes a promise down. So there’s nothing there to burn.'],
    ['nan', 'Bring them to me when they’re hurt, and I’ll mend them. I don’t charge. The green flag on your map is me.'],
    ['nan', 'Now go and talk to Peggy, by the house with all the windows. She’s been wanting to know who you are.'],
  ],
  peggy1: [
    ['@peggy'], [null, 'She’s got sandy curls, and freckles, and odd socks. For a moment, you’re sure that it’s Posy.'],
    ask(null, 'But there isn’t one single note on her.', [
      { text: '“Posy?”', then: [['peggy', 'No! But you KNOW her! You know my SISTER!']] },
      { text: '“You look like a friend of mine.”', then: [['peggy', 'Curls? Odd socks? Writes everything down? That’s my SISTER! You KNOW her!']] },
    ]),
    ['peggy', 'I’m Peggy Wick. We’re twins. Posy writes things down, and I remember them. We’ve always done it like that.'],
    ['peggy', 'Two years ago, a lady in grey gloves asked me to tea. She said that I was in ever so many stories.'],
    ask('peggy', 'So then I was here. How is she? Is she all right? Has she still got my sock?', [
      { text: '“She forgets things.”', then: [['peggy', 'POSY does? No, she doesn’t. She never forgets any… Oh.']] },
      { text: '“She doesn’t know she’s got a sister.”', then: [['peggy', 'No. No, she wouldn’t. …Does she forget other things, too?']] },
    ]),
    [null, 'You tell her about the notes on Posy’s coat. You tell her about the holes in Posy’s head.'],
    ['@peggyquiet'], [null, 'Peggy doesn’t say anything for a bit.'],
    ['peggy', 'That isn’t her head. That’s ME. Every single day that she ever had, I was in it.'],
    ['peggy', 'Then somebody took me out. And it left holes.'],
    [null, 'She’s looking at her right hand. You think somebody used to hold it.'],
    ['peggy', 'Right. Listen. I never forget anything, and THIS is important.'],
    ['peggy', 'Just before you came, three bits of paper blew past here. They were burning at the corners.'],
    ['peggy', 'They came from First Light. That’s the Registrar’s lamp. So it was somebody’s page, torn in three.'],
    ['peggy', 'And the very next thing that the wind brought was YOU.'],
    ['nan', 'A page always burns right up. In all my time here, nobody’s ever had any LEFT.'],
    [null, 'You think of what Posy found out. If a lamp burns a story, everybody loses it.'],
    [null, 'But if you TELL a lamp a story, everybody gets it.'],
    ask('peggy', 'So what would happen, if you found all three bits?', [
      { text: '“I could tell First Light who I am.”', then: [['peggy', 'And then everybody would know you again!']] },
      { text: '“I’d have a whole page.”', then: [['peggy', 'And you could tell it to the lamp! And then everybody would know you again!']] },
    ]),
    ['@doors'], [null, 'It’s gone very quiet. Everybody in Hush is listening. Nobody here has ever thought of going home.'],
    ['@islands'], ['peggy', 'I saw where they came down. One’s on the Hanging Fleet. That’s those ships in the sky, in the west.'],
    ['peggy', 'One’s at the Standing Lightning, in the east. And one’s in the Paper Wood, up in the north-west.'],
    ['nan', 'You can’t walk to any of those, my love. There’s a lot of nothing in between. You’ll have to see Isk.'],
    ['nan', 'Isk Fairweather. She’s up on her perch, just west of the houses. She’ll teach you how to fly.'],
    ['nan', 'She’s a bit much, before breakfast. But she’s never dropped anybody twice.'],
  ],

  // 3 hkite
  isk1: [
    ['@isk'], [null, 'A tall woman is standing right on the edge, and there’s nothing under it at all. She’s laughing.'],
    ['isk', 'Look at THAT! Miles and miles of nothing! Isn’t it LOVELY?'],
    ['isk', 'Isk Fairweather, best pilot on the whole coast! Nobody there’s heard of me. You’ll have to trust me.'],
    [null, 'One of her sleeves is empty. She’s pinned it up very neatly.'],
    ['isk', 'The arm? The wind had it. I wasn’t using it at the time.'],
    ask('isk', 'I flew out on a Tuesday, and nobody came to look for me. I was FURIOUS, till I found out why.', [
      { text: 'I need to get to the other islands.', then: [['isk', 'Course you do. Everybody who’s lost something wants to go UP.']] },
      { text: 'Can you teach me to fly?', then: [['isk', 'I can teach you how not to land. It’s the same thing, only longer.']] },
    ]),
    ['isk', 'This is a storm kite. It’s like your cloak, only it’s stopped being scared.'],
    ['isk', '{kite}. {dive}, and you’ll go fast. {climb}, and you’ll go up. Let go, and it’ll fly itself.'],
    ['@winds'], ['isk', 'See those long streaks in the air? They’re wind roads. Fly into one, and it’ll carry you to the next island.'],
    ['isk', 'And if you fall, you fall! The wind only brings you back. It’s ever so good about it.'],
    ['isk', 'Now, seven rings. Fly through all of them, and the kite’s yours. And don’t look bored. It hates that.'],
  ],
  ringsAsk: [
    ask('isk', 'Are you ready? It’s only air. You’ve been breathing it for years.', [
      { text: 'Ready!', id: 'go' },
      { text: 'In a minute.', id: 'later', then: [['isk', 'Suit yourself. The nothing isn’t going anywhere.']] },
    ]),
  ],
  ringsNone: [['isk', 'Not ONE! You flew all round the outside, like a moth! It was very pretty!'], ['isk', 'Look at the ring you want, not at the one you’ve just missed.']],
  ringsSome: [['isk', '{n} out of seven! And you only screamed for the first four!'], ['isk', 'Don’t pull so hard. You’re not stopping a horse. You’re asking the wind nicely.']],
  ringsRule: [['isk', '{n} out of seven! But you fell out of the sky three times, and here you are again.'], ['isk', 'It took me five goes, my first time. Don’t tell anybody. They won’t remember, but don’t tell them.']],
  ringsAll: [['isk', 'SEVEN! All SEVEN! Have you got feathers under there? Let me LOOK at you!']],
  kite: [
    ['isk', 'It’s yours! Anywhere there’s a wind road, you can fly. Just don’t stop laughing. You’ll drop like a plate.'],
    ['@fleetview'], ['isk', 'The nearest one’s the Hanging Fleet. Follow the wind road west. It’s five ships in the sky. You’ll notice it.'],
    ask('isk', 'And there’s a girl over there. She went past me yesterday, on half a mast. She was shouting at it.', [
      { text: '“That’s Juno!”', then: [['isk', 'Is it? She told the wind that it was going the wrong WAY. It turned round. I’ve never seen it do that.']] },
      { text: '“Was she all right?”', then: [['isk', 'She told the wind that it was going the wrong WAY. It turned round. I’ve never seen it do that.']] },
    ]),
  ],

  // 4 hjuno
  hjuno: [
    ['@juno'], ['juno', 'Stop right there!'],
    [null, 'It’s what she said the very first time she met you. You have to look away for a second.'],
    ['juno', 'Oh. It’s you. The deckhand.'],
    [null, 'She’s wearing the captain’s coat. It comes down to her boots.'],
    ['juno', 'I’ve looked EVERYWHERE. I can’t find the captain. I can’t find the dog. And I can’t find what I came for.'],
    ['juno', 'I don’t even know what it IS! It’s like having a stone in your shoe. Only it’s in my HEAD!'],
    ask(null, 'She’s kicking the side of the ship. The ship doesn’t deserve it.', [
      { text: '“It’s me. You came to find me.”', then: [['juno', 'I’ve never MET you! Why would I sail into a STORM for somebody I’ve never MET?']] },
      { text: '“Are you all right?”', then: [['juno', 'I’m FINE! …Why do you say it like THAT? As if you already know that I’m not?']] },
    ]),
    ['juno', 'You keep looking at me as if I’ve got something of yours. I don’t trust you.'],
  ],
  hjunoAgain: [['juno', 'You again! Good. I’ve been standing here being suspicious of you.']],
  hjunoAsk: [
    ask('juno', 'You can’t tell much about somebody from talking. But you can from a battle. So?', [
      { text: 'Let’s battle.', id: 'fight', then: [['juno', 'Ready? Too late!']] },
      { text: 'Not yet.', id: 'later', then: [['juno', 'Fine. I’ll be right here. …I say that a lot. Who do I say it TO?']] },
    ]),
  ],
  hjunoWin: [['juno', 'You knew what I was going to do. EVERY time! How did you know what I was going to DO?']],
  hjunoLoss: [['juno', 'Ha! I WON! …Why isn’t it any fun? It’s ALWAYS fun. Sit down, you’ve gone grey.']],
  hjunoAfter: [
    [null, 'She gets some medicine out of her bag. There are two bottles. She looks at the second one for a while.'],
    [null, 'Then she gives it to you, as if it was yours.'],
    ['@hum'], [null, 'She’s putting things back in her bag, and humming. You don’t think she knows that she’s doing it.'],
    ['juno', '“Eleven for the rocks, and one to…”'],
    ['@stops'], [null, 'She stops.'],
    ask('juno', 'Who taught me that?', [
      { text: '“I did.”', then: [['juno', 'That’s a LIE.']] },
      { text: '“Cal did. Then you lost it, and I gave it back.”', then: [['juno', 'That’s the worst LIE I’ve ever heard. And I tell loads.']] },
      { text: '“I don’t know.”', then: [['@ping'], [null, 'Behind you, something goes PING.'], ['juno', 'You DO know. Tell me.'], ['hero', '“It was me. I taught it to you.”'], ['juno', 'That’s a LIE.']] },
    ]),
    ['@hare'], [null, 'You both look at the hare. He’s grown. He’s as tall as a door, with a great bronze gong between his ears.'],
    [null, 'He can hear a lie from half a mile away. When he does, his ears ring.'],
    ['@nothing'], [null, 'The hare doesn’t make a sound.'],
    ['juno', '…He’s broken.'],
    ['juno', 'I am a very calm person.'],
    ['@ping'], [null, 'PING.'],
    ['juno', 'He’s not broken.'],
    ['@longlook'], [null, 'She looks at you for a long time.'],
    ['juno', 'I don’t believe you. I don’t believe HIM, either. But I’m coming with you, to keep an eye on you.'],
    ['juno', 'And don’t ask me to call you by your name. I’ve got ANOTHER word for you. I can feel it. It’s really rude.'],
    ['juno', 'I just can’t get AT it.'],
    ['@stones'], ['juno', 'See the biggest ship? There’s a bit of paper in her cabin. I can see it, but the door won’t OPEN.'],
    ['juno', 'The stones on her deck sing. I touched one, and it sang me a tune. I think it wants somebody to sing it back.'],
    ['juno', 'You try. Listen to them first, and then touch them in the same order. I’ve shouted at them. It doesn’t work.'],
  ],

  // 5 hpages
  page1: [
    ['@page'], [null, 'A piece of paper is turning round in the air, as if the wind can’t make up its mind to put it down.'],
    [null, 'You hold out your hand. And the wind lets go.'],
    [null, 'It’s burnt all along one side. The writing’s big and round, and there’s jam on it.'],
    ['@piece'], [null, '“████ lit the lamp, and sixty of us came home. And a dog.”'],
    ['juno', 'That’s the CAPTAIN’S writing! That’s the captain’s JAM! …Who lit the lamp? There’s just another gap.'],
    ask(null, 'She’s looking at the paper, and then at you, and then at the paper.', [
      { text: 'Point at yourself.', then: [['juno', 'Oh, yes? You saved sixty people, and nobody’s ever HEARD of you?'], [null, 'She hears herself say it. She goes a bit quiet.']] },
      { text: 'Say nothing.', then: [['juno', 'If I’d done that, I’d tell EVERYBODY. Unless they’d all forgotten who I was.'], [null, 'She hears herself say it. She goes a bit quiet.']] },
    ]),
  ],
  edric1: [
    ['@edric'], [null, 'It’s a statue of a very big man. There’s moss on his crown, and there’s a nest in the crook of his arm.'],
    [null, 'The plate says “EDRIC STONE. CHAMPION.” Behind him there’s a cage of lightning, with a bit of paper in it.'],
    ['@edricwakes'], [null, 'You go to walk round him. There’s a grinding noise. Then his eyes open.'],
    ['edric', 'NOT.'],
    [null, 'Quite a long time goes by.'],
    ['edric', 'PAST.'],
    [null, 'You could have had lunch.'],
    ['edric', 'HERE. …Good evening.'],
    ['@junohere'], ['juno', 'It TALKS! Who told you to stand there?'],
    ['edric', 'I forget. It was a while ago. Nobody told me to stop.'],
    ['edric', 'That paper came down on the wind. I thought, that’s somebody. So I’ve been standing in front of it.'],
    ['edric', 'The ones who get forgotten are always being blown about. I thought that somebody ought to stand still.'],
    ask(null, 'His eyes are blue. They’re the only part of him that isn’t stone.', [
      { text: '“Are you a statue, or a man?”', then: [['edric', 'I’ve wondered. …My left foot itches. Do statues have that?']] },
      { text: '“That paper’s about me.”', then: [['edric', 'Then I’m glad I kept it dry. …But anybody could say that. I’ll have to be sure.']] },
    ]),
  ],
  edricAgain: [['edric', 'You came back. …Good. I didn’t go anywhere.']],
  edricAsk: [
    ask('edric', 'If it’s about you, you’ll fight for it. People do fight, for themselves. I think I did, once.', [
      { text: 'Let’s battle.', id: 'fight', then: [['edric', 'Then give me a minute. …There. That was the minute.']] },
      { text: 'Not yet.', id: 'later', then: [['edric', 'I can wait. It’s what I do.']] },
    ]),
  ],
  edricLoss: [['edric', 'There. Lie still. …I’m told that I’m very good at it.']],
  edricWin: [
    ['edric', 'Ow.'],
    [null, 'He looks surprised.'],
    ['edric', 'That HURT. Statues don’t hurt.'],
    ['@crack'], ['edric', 'Then I’m not one! I’m a MAN! I’m a man, and my FOOT itches!'],
    [null, 'A big piece of moss falls off his head. He bends down, for the first time in years, and has a good scratch.'],
    ['edric', 'I used to hear a bell. In the evenings, a long way down. It was ever so ugly.', '!granBell'],
    ['edric', 'It stopped, one winter. I’ve been listening for it ever since. I think I was late for my tea.', '!granBell'],
    ['edric', 'I hear a bell, you know. In the evenings, a long way down. It’s ever so ugly.', 'granBell'],
    ['edric', 'It stopped, for twenty years. Then this year, it started again. And I always think, I’m late for my tea.', 'granBell'],
    ask(null, 'You know that bell. There’s an old lady in Lowbell who rang it, to call her husband home from the sea.', [
      { text: '“Her husband’s name was Edric.”' },
      { text: '“Does she hum when she’s thinking?”', then: [['edric', 'All the TIME. It’s like living with a kettle.']] },
    ]),
    ['@edricthinks'], [null, 'He stands quite still. But it’s a different sort of still.'],
    ['edric', 'That’s my WIFE. I’m Edric THRUPP. “Stone” isn’t my name. It’s only what I was like.'],
    ['edric', 'She never forgot me, did she? It was me. I forgot myself.'],
    ['edric', 'Go on. Sing to the stones by the cage, and they’ll let you have it. I’ve got to think about my tea.'],
  ],
  page2: [
    ['@page'], [null, 'This one drops straight into your hand. It’s got four pinholes in it, and one pin.'],
    ['@piece'], [null, '“████ told my lamp a story in the DARK. Forty people came home, and NOBODY got BURNED!”'],
    [null, 'You’d know those capital letters anywhere. It’s Posy.'],
    ['juno', 'I was THERE! That was the night of the dust storm! I remember it! I can see the lamp, and the lion, and…'],
    ['juno', '…and somebody’s sitting in front of it. They’ve got their back to me. Why won’t they turn ROUND?'],
  ],
  page3: [
    ['juno', 'That’s MY song. The stones just sang MY song. How do STONES know it?'],
    ['@page'], [null, 'You reach into the leaves, and there it is. The writing leans over backwards. Somebody pressed very hard.'],
    ['@piece'], [null, '“Cal always packs me two of everything. The other one’s for ████.”'],
    ['juno', 'That’s MY writing.'],
    [null, 'She reads it again. Then she reads it again.'],
    ['juno', 'I never wrote that. I’d REMEMBER if I… Who’s the other one FOR?'],
    ['@apples'], ask(null, 'She puts her hand in her bag. She takes out two apples. She looks at them.', [
      { text: 'Take one.', then: [[null, 'You take one. She lets you.']] },
      { text: 'Wait.', then: [[null, 'After a while she holds one out, without looking at you.']] },
    ]),
    ['juno', 'Don’t make a THING of it.'],
  ],
  pageNext: [
    [null, 'That’s one piece. There are two more: one at the Standing Lightning, and one in the Paper Wood.', 'hpage1 !hpage2 !hpage3'],
    [null, 'That’s one piece. There are two more: one on the Hanging Fleet, and one in the Paper Wood.', '!hpage1 hpage2 !hpage3'],
    [null, 'That’s one piece. There are two more: one on the Hanging Fleet, and one at the Standing Lightning.', '!hpage1 !hpage2 hpage3'],
    [null, 'That’s two pieces. There’s only one more, and it’s in the Paper Wood.', 'hpage1 hpage2'],
    [null, 'That’s two pieces. There’s only one more, and it’s at the Standing Lightning.', 'hpage1 hpage3'],
    [null, 'That’s two pieces. There’s only one more, and it’s on the Hanging Fleet.', 'hpage2 hpage3'],
  ],
  pagesAll: [
    ['@whole'], [null, 'You put the three pieces next to each other. The burnt edges close up, like water.'],
    [null, 'It’s a whole page. There’s only one thing missing. Everywhere it ought to say your name, there’s still a gap.'],
    ['juno', 'So now what?'],
    [null, 'You tell her. You take it to First Light, and you tell the lamp who you are.'],
    ['@bridge'], [null, 'In the north-east there’s a long, broken bridge. Right at the far end of it, there’s one small white light.'],
    ['@heron'], ['juno', 'What’s that? Something’s landed on the bridge. It’s shining. It’s… That’s HALCYR!'],
    ['juno', 'That’s CAL! He’s going to the lamp! He’s going to BREAK it! CAL!'],
    ['@junogoes'], [null, 'She’s gone. You’ve never seen a hare that big run that fast.'],
  ],

  // 6 hcal: at the foot of the bridge first
  song: [
    ['@veil'], ['juno', 'It won’t let me THROUGH! The storm’s all round the bridge, and Cal’s on the other SIDE!'],
    ['juno', 'I’ve shouted at it. I’ve KICKED it. You can’t kick a storm. Your foot just goes IN.'],
    [null, 'You think of Ottoline. “It’s older than any lamp,” she said. “Somebody used to sing it to the storm.”'],
    ask(null, 'You know the song. So do the stones. So does Juno, nearly.', [
      { text: '“Let’s sing to it.”', then: [['juno', 'SING to it? …All right. But if you laugh at me, I’ll push you off this island.']] },
      { text: 'Just start singing.', then: [[null, 'It comes out a bit wobbly. After the first line, Juno joins in. She can’t help it.']] },
    ]),
    ['@duet'], [null, 'So you sing it together. She always stops before the very end. You have to do that bit by yourself.'],
    ['@unveil'], [null, 'And the storm round the bridge folds itself up, very quietly, like somebody who’s been asked nicely.'],
    ['juno', '…It LISTENED. Why did it listen to THAT? CAL! I’m COMING!'],
  ],
  bridge1: [
    ['@names'], [null, 'Every stone of this bridge has a name cut into it. There are thousands.'],
    [null, 'They’re all the names that the lamps ever took. The storm has kept every single one.'],
  ],
  hcal: [
    ['@cal'], [null, 'Halcyr is standing right across the bridge. In front of her there’s a man, in a long coat.'],
    ['juno', 'You said you’d STAY! You PROMISED!'],
    ['caldis', 'I did. I am sorry, Juno. I woke up, and I could not find the reason.'],
    ['caldis', 'I used to put the lamps out. Then something changed my mind. It was a good reason. And it has gone.'],
    ['caldis', 'So I am back where I started. That is First Light. I am going to break it. Then nobody will burn, ever again.'],
    ['juno', 'And what about the STORM? What about all the SHIPS?'],
    ['caldis', 'I know. I have thought about it for eight nights. I have not got anything better.'],
    ['@looks'], [null, 'Then he looks at you, and he frowns, as if you were a word that he can nearly spell.'],
    ask('caldis', 'I do not think that I know you. I am sorry. You look as if I ought to.', [
      { text: '“You used to trust me.”', then: [['caldis', 'I had a reason to trust somebody. I have lost it.']] },
      { text: '“You don’t have to break it. You can tell it a story.”', then: [['caldis', 'Somebody said that to me, once. I had a reason to trust them. I have lost it.']] },
    ]),
    ['juno', 'Cal, DON’T! It’s… They’re… I don’t KNOW who they are! But DON’T!'],
  ],
  hcalAgain: [['caldis', 'You are very stubborn. I knew somebody like that. …I think that I did.']],
  hcalAsk: [
    ask('caldis', 'I would like you to go home. You are not going to, are you?', [
      { text: 'No.', id: 'fight', then: [['caldis', 'No. …I do not know why that makes me feel better.']] },
      { text: 'I need a minute.', id: 'later', then: [['caldis', 'Take it. She will not let me past in any case.'], ['juno', 'I’ve got hold of his COAT.']] },
    ]),
  ],
  hcalLoss: [['juno', 'Get UP! Get up, get UP! …Why do I CARE if you get up? GET UP!'], ['caldis', 'Let them breathe, Juno.']],
  hcalLossAsk: [ask(null, 'Juno has got hold of Caldis’s coat with both hands. He can’t go anywhere.', [
    { text: 'Get up and battle.', id: 'fight' },
    { text: 'Go and rest first.', id: 'later', then: [['juno', 'Go ON, then! I can do this all DAY!']] },
  ])],
  hcalWin: [
    ['@halcyr'], [null, 'Halcyr folds her wings. Then she walks past Caldis, and lays her great cracked beak on your shoulder.'],
    ['caldis', 'She does not do that.'],
    [null, 'Nobody says anything.'],
    ['caldis', 'She does not do that to ANYBODY.'],
    ['caldis', 'I have lost. I do not know who you are. And I am glad. That is very strange.'],
    ['caldis', 'Go on, then. …You had better be right.'],
    ['@newname'], ['juno', 'Wait. Look at this stone. It’s a new one. The edges are still sharp.'],
    [null, 'It’s the newest one of all. It says “{name}”.'],
    ask('juno', '{name}. …Is that YOU?', [
      { text: '“Yes.”', then: [[null, 'You both wait. Nothing goes PING.']] },
      { text: 'Nod.', then: [[null, 'You both wait. Even a nod can be a lie. But nothing goes PING.']] },
    ]),
    ['juno', 'It’s a good name. …I’d have looked after a name like that.'],
    ['caldis', 'May I have your page? Mr. Blott once showed me how this is done.'],
    ['@rub'], [null, 'He lays the page on the stone, and rubs it with a bit of ash. And there it is, in thin white letters.'],
    [null, '“{name}.” Now there’s nothing missing.'],
    ['caldis', 'Ink will burn. But this is not ink. It is only the place where the ash did not go.'],
    ['juno', 'You go. I’m staying here. If I take my eyes off him, he LEAVES.'],
    ['juno', 'But we’ll come after you. …“WE.” Listen to me. I don’t even KNOW you!'],
  ],

  // 7 hname: the desk
  desk: [
    ['@desk'], [null, 'It’s one big round room, with a flame in it. The flame is white, and it hardly moves.'],
    [null, 'Somebody’s writing at a desk. She gets to the end of the line before she looks up.'],
    ['registrar', 'Good evening. I’m so glad that you could come. …I’m afraid I don’t know who you are.'],
    ['registrar', 'But there’s a gap at the bottom of my list, and the ink’s still wet. So I expect that it’s you.'],
    [null, 'She’s forgotten you, too. She read your page, all the way to the end. Then she lost it, like everybody else.'],
    ['registrar', 'Do sit down. I’ve put out two cups. Do you know, that’s the first time I’ve ever got it right?'],
    ask('registrar', 'Milk? …I have the feeling that I’ve asked you that before.', [
      { text: 'You have.', then: [['registrar', 'Have I? How nice. I hardly ever see anybody twice.']] },
      { text: 'Yes, please.', then: [['registrar', 'There. One tries to keep things nice. There’s nobody to see it, but one tries.']] },
    ]),
    ['@thepage'], [null, 'You put your page on the desk. She reads it.'],
    ['registrar', 'It’s very good. I expect that I wrote it. And you’d like to tell it to the lamp. I do see.'],
    ['registrar', 'Please. Do try.'],
  ],
  tellself: [
    ['@flame'], [null, 'So you stand in front of the white flame, and you begin.'],
    ['hero', '“There was once somebody called {name}…”'],
    [null, 'Nothing happens.'],
    ask('hero', '“…and {name}…”', [
      { text: '“…lit a lamp, and sixty people came home.”' },
      { text: '“…told a lamp a story, in the dark.”' },
      { text: '“…had a friend called Juno.”' },
    ]),
    [null, 'The flame doesn’t move. It’s like talking to a picture of a flame.'],
    ['registrar', 'I’m so sorry. I ought to have said. It doesn’t work, when it’s about yourself.'],
    ['registrar', 'A story is what OTHER people say about you. And there aren’t any other people, dear. I saw to that.'],
    [null, 'You look at your page. It’s got everything on it, even your name. It’s only a piece of paper.'],
  ],
  offer: [
    ['@desk2'], ['registrar', 'Do drink your tea. I’ve been thinking. Nobody has ever come through that door before.'],
    ['registrar', 'I’d like to offer you a post. There’s a desk, and a very good view. You’d help me to choose.'],
    ['registrar', 'It’s easier, you know, when nobody knows you. Nobody’s ever cross. Nobody ever waits up for you.'],
    ['registrar', 'And I’d know your name. I’d write it down, every morning.'],
    [null, 'There’s a second chair by the desk. It’s brand new. Nobody’s ever sat in it.'],
    ask(null, 'She isn’t trying to trick you. She’s asking.', [
      { text: '“No.”', then: [['registrar', 'No. …I thought not. I had to ask.']] },
      { text: '“Come home with me instead.”', then: [['registrar', 'Where to, dear?'], [null, 'She really wants to know. She can’t think of anywhere.']] },
      { text: '“What’s YOUR name?”', then: [['registrar', 'Mine? It’s… Do you know, it’s never come up.'], [null, 'She picks up her pen. She looks at it. She puts it down again.']] },
    ]),
    ['@growl'], [null, 'Outside, the storm makes a noise like a mountain turning over. The white flame shakes.'],
    ['registrar', 'It’s never been so near. The lamp must have something tonight. And there’s nobody here but us.'],
    ['registrar', 'So I’ve chosen. I did say sorry to it. “{partner}”. It’s a lovely name.'],
    [null, 'She’s already written it down.'],
    ['@guard'], [null, '{partner} gets up. It walks round you, and it stands in front.'],
    ['registrar', '…I see. Then shall we go outside? I’d hate to break a cup.'],
  ],
  deskAgain: [ask('registrar', 'Oh, good. I kept your tea warm. Shall we go outside?', [
    { text: 'I’m ready.', id: 'fight' },
    { text: 'Not yet.', id: 'later', then: [['registrar', 'Of course, dear. I’ll put a saucer on your cup.']] },
  ])],
  hregLoss: [
    ['registrar', 'There, now. You’re tired. Everybody’s so tired. You’ve only got to let go.'],
    [null, '{partner} is standing over you, and it’s growling. She doesn’t come any closer.'],
  ],
  hregLossAsk: [ask('registrar', 'I can wait a little. I’m really very good at it.', [
    { text: 'Get up and battle.', id: 'fight' },
    { text: 'Go and rest first.', id: 'later', then: [['registrar', 'Of course, dear. I’ll put a saucer on your cup.']] },
  ])],
  hregWin: [
    ['@lost'], ['registrar', 'Oh. …I’ve never lost before. I don’t know where to write it.'],
    [null, 'Behind her, the light in the old lighthouse sinks a little. And the storm gets a little louder.'],
    ['registrar', 'You were very good. But you do see that it doesn’t help? There’s nobody here who’ll remember it.'],
    ['@right'], [null, 'She isn’t being unkind. She’s right.'],
    ['@horn'], [null, 'And then, a long way down in the clouds, there’s a noise.'],
    [null, 'It’s a ship’s horn.'],
  ],
  ship: [
    ['@ship'], [null, 'The Patient Anne comes up out of the clouds. Half of her is made of doors.'],
    ['finch', 'MIND the LIGHTHOUSE!'],
    ['tully', 'She’s FLOATING! She’s floating on NOTHING! I TOLD everybody that my boats FLOAT!'],
    ['@posy'], [null, 'Somebody small jumps off before it’s stopped. Her coat is covered in notes.'],
    ['posy', 'Hello! I’m Posy! I’m looking for somebody! It’s REALLY important! Is it any of you?'],
    [null, 'She holds out a note. “DO NOT FORGET ████.” She holds out two more. “YOU WILL FORGET.” “ASK THE DOG.”'],
    ['posy', 'There are forty-one of them, all in my writing. And I don’t know who they’re about. So I asked the dog.'],
    ['@dogruns'], [null, 'Something small comes off that ship like a cork out of a bottle. It bites your bootlace, and holds on.'],
    ['posy', 'THAT one! He says it’s THAT one!'],
    ['registrar', 'My dear, I’m so sorry. You can’t remember somebody who’s been burned.'],
    ['posy', 'I KNOW I can’t! I can’t remember ANYTHING! I’m really, really GOOD at it!'],
    ['posy', 'That’s why I didn’t write the name in ink. Ink burns. I did it with a PIN.'],
    ['@holes'], [null, 'She holds the note up, in front of the light. It’s full of tiny holes.'],
    [null, 'The light comes through them. It says “{shout}”.'],
    ['posy', 'You can’t burn a hole. There’s nothing THERE. But you can still read it, if you hold it up to the light.'],
    ['@posyknows'], ['posy', '{name}. You’re {name}. I said hello to you twice. And you didn’t mind.'],
    ['@thread'], [null, 'High up in First Light, one thread of the white flame turns gold.'],
    ['registrar', '…It’s never done that.'],
    ['@crowd'], [null, 'They’ve all come. They’re all looking at you, as if you were a word they can very nearly remember.'],
    ['posy', 'Has everybody got one? One little thing that you can’t explain? That’s not nothing! That’s a HOLE!'],
    ['posy', 'It’s all the places where {name} WAS! So come on! Hold it up to the light!'],
  ],

  // one after another. You go round them yourself, in any order
  back_finch: [
    ['finch', 'Mine’s a goodnight. I say it to everybody on the ship. And every night, there’s one left over.'],
    ['finch', 'I’ve tried saying it to the anchor. I’ve tried saying it to the jam. It isn’t for them.'],
    ask(null, 'She looks at you. She counts on her fingers. She’s got one finger left.', [{ text: '“Goodnight, Captain.”' }]),
    ['finch', 'Goodnight, {name}.'],
    [null, 'She hears herself say it.'],
    ['@back'], ['finch', 'Goodnight, {shout}! Sixty people, and a DOG! I KNEW I owed somebody!'],
    ['finch', 'And then the SAME dog! TWICE!', 'vdogDone'],
  ],
  back_rhona: [
    ['rhona', 'I’ve got two, love. The first one’s this collar. Somebody gave me the name that goes on it.'],
    ['rhona', 'I turn round to say thank you, and there’s nobody there. I know that feeling. I’ve had it before.'],
    ['rhona', 'The other one’s a word. “Cub.” I keep on saying it, and there’s nobody on the end of it.'],
    [null, 'She puts one big, burnt hand on the top of your head, to see if it fits.'],
    ['@back'], ['rhona', 'Ha! …There you are, cub.'],
    ['rhona', 'You told me that the fire hurts him. I’d never have known. He tells me himself now. He never shuts UP.', 'vhurt'],
    ['rhona', 'I said that when I met HER, I wouldn’t be laughing. And look at me. That’s you, that is. You’ve spoiled it.'],
  ],
  back_maro: [
    ['maro', 'The night that the Patient Anne came in, I couldn’t lift my hands. I just stood there, and looked at them.'],
    ['maro', 'But the lamp was lit. I’ve been over it and over it. If it wasn’t my hands, whose were they?'],
    ask(null, 'He holds them out. They’re as big as spades.', [{ text: 'Hold out yours.' }]),
    [null, 'He turns them over, very carefully, as if they might still be hot.'],
    ['@back'], ['maro', 'These. It was these ones.'],
    ['maro', 'And before you lit it, you said whose name it was. “The Lull.” You said it twice.', 'said'],
    ['maro', 'Hello, {name}. I’ve had the kettle on for a week. I didn’t know who it was for.'],
  ],
  back_oda: [
    ['oda', 'I’ve cut a new mark on my door, love. That’s nine now. And I was so CROSS about this one.'],
    ['oda', 'There were three little omens, in my yard. Somebody with no boots on made one of them a promise.'],
    ['oda', '“I’ll remember you.” I can hear it. I just can’t see who’s saying it.', 'vowRemember'],
    ['oda', '“I’ll keep you safe.” I can hear it. I just can’t see who’s saying it.', '!vowRemember vowKeep'],
    ['oda', '“Don’t bite, and we’ll get on.” I can hear it. I just can’t see who’s saying it.', '!vowRemember !vowKeep vowFair'],
    ['oda', 'I can hear them saying it. I just can’t see who it is.', '!vowRemember !vowKeep !vowFair'],
    ['@topartner'], [null, '{partner} walks up to her, and puts its head in her hand.'],
    ['oda', 'Look at the SIZE of you! You were {beast}! You used to fit in my APRON!'],
    [null, 'She looks at {partner}. Then she looks at whoever {partner} is looking at.'],
    ['@back'], ['oda', 'It’s {name}. You came out of the sea, with a box tied to your wrist, and you hadn’t any boots.'],
    ['oda', 'You look thin. Did you eat? …You didn’t eat.'],
  ],
  back_ottoline: [
    ['ottoline', 'I can’t see any of you, so I’ll do this my own way. Give me your hand.'],
    ['ottoline', 'There’s a hand in my wall, and I don’t know whose it is. I know EVERYBODY in that wall.'],
    ['ottoline', 'They burned the name, but nobody thought of the wall. It isn’t writing. It’s only where the wax isn’t.'],
    [null, 'She presses your palm with her thumb, the way you’d press a loaf to see if it’s done.'],
    ['@back'], ['ottoline', 'And there it is. That’s a very honest thumb. I’d know it anywhere. Hello, {name}.'],
    ['ottoline', 'Still dragging your boots on the third step, I notice.'],
  ],
  back_hollis: [
    [null, 'Hollis Varr came all this way asleep on his feet. There’s a note pinned to his coat.'],
    [null, '“Nobody drowned. Go back to sleep.” And then there’s a gap, where somebody signed it.'],
    ['hollis', 'Thirty-one. I’ve counted them. They’re all home. But there’s one more. There’s one who stayed up.'],
    ['hollis', 'Somebody stayed up, so that I could lie down. I never saw who it was. I was asleep.'],
    ask(null, 'He opens his eyes. You’ve never seen them properly open before.', [{ text: '“Good morning, Hollis.”' }, { text: '“Did you sleep well?”' }]),
    ['@back'], ['hollis', '{name}. It was {name}. You told me that I could stop counting, and I did.'],
    ['hollis', 'I’ve just finished a sentence. Did you hear? …I’ve done two now.'],
  ],
  back_tully: [
    ['tully', 'I’ve made a HUNDRED boards, and there’s one MISSING! And I gave it away! For FREE! I don’t DO free!'],
    ['tully', 'And I said, “If you jump off the top, you can open your cloak and FLY!” But I haven’t GOT a cloak!'],
    ['tully', 'So who was I TALKING to?'],
    ['tully', 'AND there’s a time on my wall that I can’t BEAT! On my OWN DUNE! Who DOES that?', 'vraceWon'],
    ask(null, 'Tully’s looking at your boots. There’s still some sand in them.', [
      { text: '“It’s a very good board.”' },
      { text: '“It really does fly.”' },
    ]),
    ['@back'], ['tully', 'It’s {shout}! {name}’s got my BOARD! You RODE it! You told people who MADE it!'],
  ],
  back_blott: [
    ['blott', 'Excuse me. I’ve got half a ticket. It says “SE”. I’ve looked it up, and it isn’t a word.'],
    ['blott', 'I gave the other half to somebody. They’d said thank you to me. Nobody EVER says thank you.'],
    ask(null, 'It’s still in your pocket. There’s no name on it, only a number. So nobody ever thought of burning it.', [{ text: 'Hold out your half.' }]),
    ['@ticket'], [null, '“SEEN.”'],
    ['@back'], ['blott', 'Number FOUR THOUSAND, ONE HUNDRED AND TWELVE! It’s {shout}! You said THANK YOU for your TICKET!'],
    [null, 'Then he turns round. He’s shaking. He says it anyway.'],
    ['@tohester'], ['blott', 'Ma’am? You can take this one off your list, please. They’ve been SEEN.'],
  ],
  post: [
    ['@post'], ['finch', 'And there’s the POST! Jory gave me a whole sack. It’s from everybody who wouldn’t fit on the ship.'],
    ['finch', 'They’re all the same sort of letter. Listen!'],
    [null, '“Somebody told me what a BED is! I want to hug them, and I don’t know who it is! Dorrit Finn.”'],
    [null, '“Somebody told me who brings the tide in. I’d waited sixty years. I’d like to buy them a fish. Brack.”'],
    [null, '“Somebody found my bell, and wouldn’t take a penny for it. I ring it for them, too. Mrs. Thrupp.”', 'granBell'],
    [null, '“Somebody gave me back my word. So now I’ve got one to spare. Goodnight. Old Mr. Finn.”', 'wword'],
    [null, '“SOMEBODY beat my TIME and I’ve looked for them on every ROOF and I want ANOTHER GO! J. Tamm.”', 'wraceWon'],
    [null, '“Boat’s quiet. S. Rook.”'],
    [null, 'The last one’s a drawing, by somebody small. There’s a person on a beach. There’s a person with a stick.'],
    [null, 'You have to wait a bit, before you can look at anybody.'],
  ],
  back_juno: [
    ['@junoalone'], [null, 'Juno’s standing right at the edge, with her back to everybody. Her sleeves are rolled up.'],
    ['juno', 'Everybody’s got one. Everybody’s got ONE thing. I’ve got HUNDREDS. And they won’t stand STILL.'],
    ['juno', 'I laid the table for two. I had two apples. I’ve got your name all up my arms, and it’s just a GAP!'],
    ['juno', 'I always say that I’ve got two people. TWO! And when I count them, there’s only ever ONE!'],
    ['@junocries'], [null, 'She’s crying, and she’s absolutely furious about it.'],
    ['juno', 'What if I can’t? What if everybody ELSE can, and I CAN’T?'],
    ask(null, 'You know one thing that nobody else here knows.', [
      { text: 'Sing it to her.', then: [['hero', '“Eleven for the rocks…”']] },
      { text: 'Count the waves.', then: [['hero', '“Nine. Ten. Eleven…”']] },
      { text: 'Just stand next to her.', then: [[null, 'So you do. You look at the sky together. After a while, she starts to hum.'], ['juno', '“Eleven for the rocks…”']] },
    ]),
    ['@listen'], [null, 'It goes very quiet. Even the storm is holding its breath.'],
    ['@sings'], ['juno', '“…and one to bring you home.”'],
    ['@turns'], [null, 'She turns round.'],
    ['@shipwreck'], ['juno', '…Shipwreck?'],
    ['@still'], ['juno', 'SHIPWRECK! It’s YOU! You were there the whole TIME! You were standing RIGHT THERE!'],
    ['@hit'], [null, 'She hits you on the arm.'],
    ['@hold'], [null, 'Then she holds on to you, and she doesn’t let go.'],
    ['@still'], ['juno', 'I called you “DECKHAND”.'],
    ask('juno', 'I PROMISED I wouldn’t forget you. I wrote it on my BOOTS. And I forgot you ANYWAY.', [
      { text: '“You came to find me, though.”', then: [['juno', 'I didn’t even know who you WERE!'], [null, 'No. She didn’t. She came anyway.']] },
      { text: '“You gave me the other apple.”', then: [['juno', 'Well, it was YOURS. …It was always yours, wasn’t it? Two of everything.']] },
    ]),
    ['@armfills'], [null, 'The ink on her arm is moving. The gap’s filling in, one letter at a time. “DO NOT FORGET {shout}.”'],
    ['@calsees'], ['caldis', 'So that was the reason.'],
    [null, 'He looks as if he’s put down something very heavy.'],
    ['caldis', 'It is a very short list, {name}. I am so glad to have it back.'],
    ['@goesup'], [null, 'And behind you, First Light goes up like a sunrise. It’s exactly the colour of your scarf.'],
  ],

  // Posy and Peggy, and the third name
  twins: [
    ['@kites'], ['isk', 'MIND YOUR HEADS! I’ve only got ONE ARM, and I’m carrying THREE PEOPLE!'],
    [null, 'Something enormous flops down by the lighthouse. Nan gets out of it. Then Tam. Then somebody with odd socks.'],
    ['nan', 'We saw the light change, my loves. It’s never done that before. So we thought we’d come and look.'],
    ['@posysees'], ['posy', 'Hello! I’m Posy! I’m the Keeper of the…'],
    [null, 'She stops. She doesn’t look at her coat.'],
    ['posy', 'I’ve got a hole, too. It’s the biggest one of all. I looked at it this morning, and I thought, that’s funny.'],
    ['posy', 'It’s exactly my size.'],
    ['@lefthand'], [null, 'She holds out her left hand, as if somebody ought to be holding it. She always does that.'],
    ['@taken'], [null, 'And somebody takes it.'],
    ['peggy', 'Hello, Posy.'],
    ['@still'], ['posy', '…You’ve got my SOCK.'],
    ['peggy', 'You’ve got MINE.'],
    ['@notes'], [null, 'A pin falls out of Posy’s coat. Then another one. Forty-one notes come down round her, like snow.'],
    ['blott', 'Oh! You’ve dropped your…'],
    ['posy', 'Leave them. I know what they say.'],
    ['@blottbook'], ['blott', 'I’m so sorry. It’s a lovely moment. I’ve got something in both my eyes. But there’s a BOOK in there.'],
    ['blott', 'It’s the first log of the first lamp. In all the others, somebody’s cut the names out. Not in this one!'],
    ['registrar', 'I never open that one. …I’ve never known why.'],
    ['blott', 'Would you come and look? It’s by the flame. I don’t think I ought to read it by myself.'],
  ],
  thirdname: [
    ['@book'], [null, 'They’ve all come in after you. Nobody makes a sound.'],
    [null, 'It’s four hundred years old. It’s in a child’s writing. No. It’s in three children’s writing.'],
    ['posy', '“We lit a lamp tonight, so she can see her way home. We did it all by ourselves.”'],
    ['posy', 'And then they’ve signed it! “Jonah Wick.” Wick? That’s US! “Bess Wick.” And there’s another one.'],
    ['@thirdline'], [null, 'The last name is very small, and very neat. You know that writing. It was on the first page of the register.'],
    [null, 'It was on the last page, too.'],
    ['@posyreads'], ['posy', '“Hester Wick.”'],
    ['@sits'], [null, 'There’s a small noise. The Registrar has sat down on the ground.'],
    ['registrar', '…Would you say that again, please?'],
    ask(null, 'You’ve never seen anybody look so hopeful, or so frightened.', [{ text: '“Hester.”' }, { text: '“Hester Wick.”' }]),
    ['registrar', 'There were three cups. Jonah had the blue one, and Bess had the one with the chip. And the other one…'],
    ['registrar', 'The other one was mine.'],
    ['@smallshadow'], [null, 'Something’s standing at the edge of the light. It’s small, and it’s thin, and it’s out of breath.'],
    [null, 'It’s a shadow. It’s the shadow of a little girl.'],
    ['@comes'], [null, 'It comes across the ground, very slowly. It stops, just behind her shoes. It isn’t sure.'],
    ['registrar', 'Hello. …I’ve been keeping a place for you.'],
    ['@itfits'], [null, 'And it lies down at her heels. It fits.'],
    ['@gloves'], [null, 'Her grey gloves are lying on the ground. Her hands are burned. They’re very old burns.'],
    ['registrar', 'I was holding the match.'],
    ['@rhonasits'], [null, 'Rhona Harrow has been waiting for months to shout at whoever this was. She sits down next to her.'],
    ['rhona', 'Give us a look. …Ha. We match.'],
    ask('registrar', 'I’ve done such terrible things. I was so careful about it. Why did nobody ever tell me to stop?', [
      { text: '“You can stop now, Hester.”', then: [['registrar', 'Can I? …Can I really?']] },
      { text: '“It’s somebody else’s turn now.”', then: [['registrar', 'Is it? …Oh. How very kind.']] },
    ]),
    ['@pen'], [null, 'She lays her pen on the ground, very straight. Then she gives it a little push, so that it’s crooked.'],
    ['posy', 'You’re my great, great, great… Peggy, how many greats is it?'],
    ['peggy', 'Eleven.'],
    ['posy', 'I’ve got a SISTER and an AUNT!'],
    ['caldis', 'It does not put it right, Hester.'],
    ['registrar', 'No. But I’ve got a list, you know. Everybody that I ever burned. I could go down it the other way.'],
  ],
  oldest: [
    ['@gap'], ['peggy', 'Wait. In the book. “So she can see her way home.” Who’s “she”? Who did you light it FOR?'],
    ['registrar', 'There was a lady. She lived in the sea. In the evenings she used to sing. It was ever so big, and so gentle.'],
    ['registrar', 'And one night, it was very dark. Jonah said, what if she can’t find her way home? So we lit a lamp for her.'],
    ['registrar', 'We were only little. Nobody knew what lamps did. There’d never BEEN one before. And it burned her.'],
    ['ottoline', '“Somebody used to sing it to the storm.” …So that’s who. And when she stopped singing, the storm woke up.'],
    ['nan', 'It picks up everybody who’s been forgotten, and it has a good look at us. I always thought it was searching.'],
    ['@wall'], ['juno', 'It isn’t LOOKING for her.'],
    [null, 'Everybody turns round. Juno has gone quite white.'],
    ['juno', 'It IS her! She’s forgotten who she is, and nobody will TELL her! So she’s SHOUTING! That’s what I’D do!'],
  ],

  // 8 hstorm
  falls: [
    ['@falls'], [null, 'All round the sky, the wall of the Long Storm begins to lean in.'],
    [null, 'It’s got shoulders. It’s got hair, and the hair is miles and miles of lightning.'],
    ['finch', 'That isn’t weather. That’s SOMEBODY.'],
    ['juno', 'She won’t hear us. Not like that. I never hear ANYTHING when I’m like that.'],
    ['rhona', 'Then somebody’s got to stand still in front of her, until she’s finished shouting. It worked on me.'],
  ],
  fallsAsk: [
    ask('nan', 'I’ve mended your omens, my love. This is the big one. Are you ready?', [
      { text: 'I’m ready.', id: 'go', then: [['juno', 'We’re right BEHIND you, Shipwreck! ALL of us!']] },
      { text: 'Not yet.', id: 'later', then: [['nan', 'She’s waited four hundred years. She can wait while you tie your boots.']] },
    ]),
  ],
  hstormLoss: [
    ['juno', 'Get UP, Shipwreck! She isn’t cross with YOU! She’s just LOUD! I’m loud all the TIME!'],
    ['oda', 'Up you get, love. You’ve done this before.'],
  ],
  hstormLossAsk: [ask(null, 'You’re lying on your back. Everybody you know is looking down at you, and so is the dog.', [
    { text: 'Get up and battle.', id: 'fight' },
    { text: 'Go and rest first.', id: 'later', then: [['finch', 'Take your time! We’ll sing at her! She’ll hate it!']] },
  ])],
  hstormWin: [
    ['@listens'], [null, 'You haven’t beaten her. Nobody could. But she’s stopped shouting.'],
    [null, 'A face as big as a town is looking down at you. It looks like the first face that anybody ever drew.'],
    [null, 'She’s listening.'],
  ],

  // 9 htell
  told1: [
    ['juno', 'Somebody’s got to tell her who she is. Go ON, Shipwreck. You’re GOOD at this.'],
    ask(null, 'But you’ve only just found out how it works. It can’t be only one person.', [
      { text: '“We’ll all do it.”', then: [['blott', 'One line EACH! That’s all that anybody ever has to do!']] },
      { text: 'Look at Hester.', then: [['registrar', 'By myself? No. …But if everybody did one line, dear, then I think I could do one.']] },
    ]),
    ['@round'], ['registrar', '“Once upon a time there weren’t any islands. There was only the sea, and somebody who lived in it.”'],
    ['@lamp'], [null, 'Far away, on the edge of the dark, a light comes on. That’s Saltlight. That’s home.'],
    [null, 'Gran Thrupp’s sitting under it, with Pim on her knee. She’s telling him about somebody who lived in the sea.'],
    ['@told'], ['maro', '“She thought that it looked lonely. So she lifted up some land out of the water, a bit at a time.”'],
    ['@lamp'], [null, 'Then the Burning Glass. Old Brack has walked all the way up there, with his hat in his hand.'],
    ['@told'], ['tully', '“And she put in HARBOURS! So there’d be somewhere to keep the BOATS!”'],
    ['@lamp'], [null, 'Then the Long Candle. It’s Dorrit’s turn on the rota. She’s brought soup for it.'],
  ],
  told2: [
    ['@told'], ['oda', '“And every evening the storm came home, all tired and cross. And she sang it to sleep.”'],
    ['@lamp'], [null, 'Then a lamp you’ve never seen. Sable Ninefold’s under it. She’s doing all the voices.'],
    ['@junosings'], ['juno', '“Eleven for the rocks, and one to bring you home.”'],
    [null, 'She doesn’t say it. She sings it. And up in the clouds, something enormous stops breathing.'],
    ['@lamp'], [null, 'Then another one. Marnie Sedge has made everybody sit down in rows.'],
    ['@told'], ['ottoline', '“Then there was a very dark night. And three children wanted to see her safely home.”'],
    ['@lamp'], [null, 'Then another. There’s nobody there but a man in a boat. He’s only got one line. But he’s saying it.'],
    ['@hester'], ['registrar', '“So they lit a lamp. And it burned her. They didn’t mean it to. They were only little.”'],
    ['registrar', '“And one of them has been sorry for four hundred years. And she didn’t know who to say it to.”'],
    ['registrar', '“I’m sorry. I’m so very sorry. We only wanted you to get home.”'],
    ['@lamp'], [null, 'The seventh lamp goes up. There’s only one left. It’s the one behind you.'],
  ],
  told3: [
    ['@youtell'], [null, 'Now there’s only one thing left to say. It’s the first thing that was ever burned. It’s her name.'],
    ask('hero', '“And she was called…”', [
      { text: '“…the Saltmother.”' },
      { text: '“…something nobody remembers.”', then: [['finch', 'But we DO! It’s on every chart I’ve got! What’s this whole COAST called?'], ['tully', 'The SALTMOTHER ISLES!']] },
      { text: '“…the Long Storm.”', then: [['nan', 'No, my love. That’s only what people shouted back at her. What do they call this coast?'], ['finch', 'The Saltmother Isles! It’s on every chart I’ve got!']] },
    ]),
    ['@name'], ['hero', '“…the Saltmother.”'],
    [null, 'Everybody has said it, every day, for four hundred years. And nobody ever wondered who she was.'],
    [null, 'Nobody thought that it was a name. So it never got burned.'],
    ask('hero', '“And when it was quiet…”', [
      { text: '“…we said who made it quiet.”' },
      { text: '“…we all said goodnight to her.”' },
      { text: '“…she knew the way home.”' },
    ]),
    ['@lamp8'], [null, 'And First Light burns up, gold and white. It’s the first lamp there ever was. And it doesn’t burn anybody.'],
  ],
  told4: [
    ['@eyes'], [null, 'High up in the storm, the face changes. It’s as if somebody has lit a lamp behind it.'],
    [null, '“Saltmother,” she says.'],
    [null, 'It sounds like a wave going out over stones. She says it again, to see if it still fits.'],
    ['@breath'], [null, 'Then she takes a breath. And she sings.'],
    ['@shesings'], ['juno', 'That’s our song. …Shipwreck, it’s HERS. It was always hers.'],
    ['caldis', 'I had a cold. I never did it justice.'],
    ['@allsing'], [null, 'So everybody joins in. Captain Finch can’t sing at all. Nobody minds.'],
    ['@lets'], [null, 'And out of her hair and her hands, they come. Every omen that a lamp ever burned. They’re all going home.'],
    ['@three'], [null, 'Three of them are nearly as big as she is. They look round at you, before they go.'],
    ['@sleep4'], [null, 'And the Long Storm, which hasn’t slept for four hundred years, lies down on the sea, and goes to sleep.'],
    [null, 'Without thinking, you count the waves. Nine. Ten. Eleven.'],
    ['@twelve'], [null, 'And the twelfth one comes in small.'],
  ],

  threeBells: [
    [null, 'There’s a note in your Ledger, in Oda’s writing. It smells of soot.'],
    [null, '“I’ve cast three new bells, love. One for the Lull, one for the Tidewife, and one for the Nightcoat.”'],
    [null, '“They’re hanging on their own shores, looking out to sea. Go and ring them. I think they’d like to meet you.”'],
  ],

  // 10 hend
  stars: [
    ['@stars'], [null, 'There aren’t any clouds. There’s no wall. There’s only the sky, all the way round, and it’s full of stars.'],
    ['@tamstars'], ['tam', 'What are THOSE?'],
    ['nan', 'Stars, my love.'],
    ['tam', 'Who has to feed them?'],
    ['nan', 'Nobody. They just do it.'],
    ['@untie'], [null, 'Nan’s sitting down, with her shawl in her lap. She’s undoing the knots.'],
    [null, 'Every time she undoes one, somebody on the ship shouts out a name.'],
    ['nan', 'Here’s yours. …There. You don’t need a knot, when people know who you are.'],
    ['@register'], ['blott', 'It’s all coming BACK! In the register! It’s filling in! “Button!” “Puddle!” “Hollow, N.!” …That’s funny.'],
    ['blott', 'That’s MY middle name. Percival HOLLOW Blott. It’s on my sandwich tin.'],
    ['@nanlooks'], [null, 'Nan Hollow looks at him for a long time.'],
    ['nan', 'Come here, and let me look at you. …You’re much too thin. And when did you last wash that COLLAR?'],
    ['blott', 'Are you my… Are you my NAN?'],
    ['nan', 'I knew I was SOMEBODY’S.'],
    ['@edrichome'], [null, 'There’s a grinding noise. Edric has got here at last. He says that he walked. Nobody likes to ask him how.'],
    ['edric', 'I’m going home. I’m twenty years late for my tea. …Do you think that she’ll be cross?'],
    ['oda', 'She’ll be furious, Edric. She’ll have kept it warm.'],
  ],
  tenhands: [
    ['@tenhands'], ['juno', 'Here. It’s your PAGE. The old one was HERS. So we’ve made you a new one. Everybody did a line.'],
    ['juno', 'Mine’s the last one. Don’t read it while I’m LOOKING!'],
  ],
  aboard: [
    ['@aboard'], [null, 'You sail home in the dark, with all the lamps lit. Captain Finch walks round the ship.'],
    ['finch', 'Goodnight, Juno. Goodnight, Cal. Goodnight, Posy. Goodnight, Peggy. Goodnight, Hester, love. Goodnight, dog.'],
    ['finch', 'Goodnight, {name}.'],
    [null, 'She counts on her fingers.'],
    ['finch', '…There. None left over.'],
  ],
  last4: [
    [null, 'There’s a table, by an open window. There’s a book on it, and two bowls, and an apple core.'],
    [null, 'It’s your Ledger. Sixty-five of the pages have got somebody on them.'],
    [null, 'Eighty-six are still empty.'],
    [null, 'The wind turns them over, one by one, as if it was looking for the next one.'],
  ],
};

/** The three pieces of your page, and whose hand each is in. The Ledger shows them on the torn page while they are being found. */
export const PIECES = [
  { if: 'hpage1', who: 'finch', text: '████ lit the lamp, and sixty of us came home. And a dog.' },
  { if: 'hpage2', who: 'posy', text: '████ told my lamp a story in the DARK. Forty people came home, and NOBODY got BURNED!' },
  { if: 'hpage3', who: 'juno', text: 'Cal always packs me two of everything. The other one’s for ████.' },
];

/** Your own page in the Ledger, in ten different hands. */
export const PAGE_BACK = {
  title: '{name}',
  entry: 'Came out of the sea with a box, and no boots. Got forgotten, once. It didn’t work.',
  hand: '{name}',
  lines: [
    { who: 'oda', text: 'Never eats enough. Keeps promises.' },
    { who: 'maro', text: 'Did what I couldn’t. Then stayed for tea.' },
    { who: 'finch', text: 'Sixty people, and a DOG. Ties a very good knot.' },
    { who: 'posy', text: 'Said hello to me twice! And didn’t mind!' },
    { who: 'tully', text: '{name} rides MY board!!!' },
    { who: 'rhona', text: 'Gave me back a dandelion. Good cub.' },
    { who: 'blott', text: 'Number 4,112. SEEN. Said thank you.' },
    { who: 'ottoline', text: 'An honest thumb. Drags one boot.' },
    { who: 'hollis', text: 'Stayed up, so that I could sleep.' },
    { who: 'juno', text: 'Shipwreck. I’ve got two people. This is one of them.' },
  ],
};

/** The credits: a slow flight home round the coast, and who is doing what tonight. G.ui.credits(CREDITS): [{ title, names }] or a plain line. */
export const CREDITS = [
  'And all round the coast, that night…',
  { title: 'Lowbell', names: ['Oda Quill rang all the bells.', 'Pim held the stick.', 'Hask threw the first fish back, and said who it was for.', 'Bett wanted to know what it was worth.'] },
  { title: 'Saltlight', names: ['Maro Vell put the kettle on, and three cups out.', 'Gran Thrupp kept the tea warm.', 'Edric Thrupp was late for it.'] },
  { title: 'Drydock', names: ['The sea came in, properly, all the way up to the well.', 'Old Brack took his hat off.', 'Tully Spar counted a hundred boats, and they all floated.', 'Noor Halloran said that the well was still hers.', 'Rhona Harrow laughed.'] },
  { title: 'The Burning Glass', names: ['Posy Wick told it a story about a goat.', 'Peggy Wick said no, it was a TUESDAY.'] },
  { title: 'Tapersea', names: ['Dorrit Finn shut the inn at ten.', 'Old Mr. Finn said goodnight.', 'Jory Tamm was still running at eleven.', 'Marnie Sedge gave back an umbrella.', 'Silas Rook said “Huh”.'] },
  { title: 'The Long Candle', names: ['Ottoline Reed listened to all of them.', 'Hollis Varr slept in.', 'Percival Hollow Blott kept the rota.', 'Nan Hollow washed his collar.'] },
  { title: 'First Light', names: ['Hester Wick had the night off.', 'Isk Fairweather flew past, upside down.', 'Tam stayed up to look at the stars.'] },
  { title: 'The Patient Anne', names: ['Captain Finch sailed everybody home.', 'Biscuit never forgot anybody.', 'Caldis Tarrow wrote to the crab.', 'Juno Tarrow was right behind you.'] },
  'And somebody sang.',
  'Thank you for remembering, {name}.',
];

/* ------------------------------------------------------------------ five stones with pieces of old songs on them: one for each lamp that Hester lit */

export const STONES = [
  { text: ['“Eleven for the rocks, and one to bring you home.”', 'That’s the Lull’s.'] },
  { text: ['“Hats off, hats off, the lady’s at the door. Good evening, missus, and wet us up the shore.”', 'That must be the Tidewife’s.'] },
  { text: ['“Bags I the corner, the corner with the pocket. Coat over, light out, and nobody can knock it.”', 'That’s the Nightcoat’s.'] },
  { text: ['“Up goes the ladder, and up goes the pail. Somebody’s washing the face of the moon.”', 'You’ve never heard of anybody who washes the moon. It does look a bit grubby.'] },
  { text: ['“Who’s that at the window, and smelling of toast? Open it, open it, Kettlewind’s home.”', 'You’ve never heard of a Kettlewind. But you’re suddenly very hungry. And you miss it.'] },
];

/* ------------------------------------------------------------------ townsfolk: newest matching set wins, lines take turns */

export const TALK = {
  nan: [
    { if: 'hend', says: [
      [['nan', 'I went to stay with my Percival. It was lovely. But who’s going to mind the kettle, if I’m not here?']],
      [['nan', 'People come up here on purpose, now. For the quiet. I’ve had to put up a sign that says “SHH”.']],
      [['nan', 'I’ve got all this wool left over. So I’m making him a scarf. It’s going to be a very long scarf.']],
    ] },
    { if: 'hship', says: [[['nan', 'She’s been up there all this time, on her own. I used to shake my fist at her. I feel awful.']]] },
    { if: 'hcal', says: [[['nan', 'First Light’s at the far end of the Bridge. She’s up there, that Registrar. Mind the tea.']]] },
    { if: 'hpages', says: [[['nan', 'You found all THREE? …I’m going to sit down, my love. I’ve gone all funny. I think it’s hope.']]] },
    { if: 'hjuno', says: [
      [['nan', 'That girl with the big hare came by. She asked me nine times who you were. NINE. She’s nearly there.']],
      [['nan', 'Things come back, in here. The storm’s got hold of it all, you see. It only wants a bit of a push.']],
      [['nan', 'Edric’s the only one of us who was never burned. HE isn’t forgotten. He just forgot himself, the silly man.']],
    ] },
    { if: 'hkite', says: [
      [['nan', 'Follow the wind roads, my love. The Hanging Fleet’s in the west. And put a scarf on.']],
      [['nan', 'I must have been somebody’s nan, once. That’s all that I’ve got left of it. So now I’m everybody’s.']],
    ] },
    { if: 'hhush', says: [
      [['nan', 'Isk’s just up there, on the perch. If she offers to do a loop, say no.']],
      [['nan', 'Can you hear the storm? It’s always calling out like that. I never can make out the words.']],
    ] },
    { if: '', says: [[['nan', 'Peggy’s over there, my love. The one with the socks.']]] },
  ],
  peggy: [
    { if: 'hend', says: [
      [['peggy', 'She’s stopped saying hello twice. So I’ve started doing it, to annoy her.']],
      [['peggy', 'We’ve still each got one of the other one’s socks. We talked about it. We’re keeping them.']],
      [['peggy', 'I’ve been telling Posy everything she missed. We’ve got as far as when we were seven. There was a goat.']],
    ] },
    { if: 'hname', says: [[['peggy', 'She hasn’t let go of my hand. I haven’t told her that it’s gone numb.']]] },
    { if: 'hpages', says: [[['peggy', 'All three! I KNEW it! The Bridge of Names is up in the north-east. There’s a light at the end of it.']]] },
    { if: 'hhush hpage1', says: [
      [['peggy', 'One at the Lightning, and one in the Paper Wood! I’m counting them for you!', '!hpage2 !hpage3'], ['peggy', 'Only ONE more! It’s in the Paper Wood! I’m counting them for you!', 'hpage2'], ['peggy', 'Only ONE more! It’s at the Standing Lightning! I’m counting them for you!', '!hpage2 hpage3']],
      [['peggy', 'I write to her every week. I put it in a bottle, and I drop it off the edge. She’s never written back.'], [null, 'You think about Old Brack’s new tide line. You wonder what’s washing up on it.']],
    ] },
    { if: 'hhush', says: [
      [['peggy', 'Fleet, Lightning, Paper Wood. That’s the order I saw them land in. But you can’t get there without a kite.', '!hkite'], ['peggy', 'Fleet, Lightning, Paper Wood. That’s the order I saw them land in. The Fleet’s nearest.', 'hkite']],
      [['peggy', 'Ask me something! Anything! What did I have for tea, nine years ago last Friday? …Beans!']],
      [['peggy', 'Posy used to wake up in the night, and ask me what day it was. I hope there’s somebody there to tell her.']],
    ] },
    { if: '', says: [[['peggy', 'Nan first! Everybody has to see Nan first! Then ME!']]] },
  ],
  folk: [
    { if: 'hend', says: [
      [['folk', 'I went home. My coat was still on its hook. They never knew whose it was. They just didn’t like to move it.']],
      [['folk', 'I walked into the baker’s, and he said “You’re LATE.” Forty years! I’ve never been so happy.']],
      [['folk', 'I’m only back for my slippers. …And the quiet. And the view. I might stay till Sunday.']],
    ] },
    { if: 'hpages', says: [[['folk', 'You’ve got a whole PAGE? With writing on? Could I look at it? I won’t touch.']]] },
    { if: '', says: [
      [['folk', 'Good morning. …That’s all. We always say it. It’s nice when somebody says it back.']],
      [['folk', 'I wake up at four, every morning, and I put my apron on. I think that I must have been a baker.']],
      [['folk', 'My name’s Annie. I say it out loud once a day, so that somebody does.']],
      [['folk', 'I had a dog. A dog doesn’t forget. I expect he’s still sitting by the gate, the silly thing.']],
    ] },
  ],
  tam: [
    { if: 'hend htam', says: [
      [['tam', 'I’m going to be eight, in the summer. I’ve told EVERYBODY.']],
      [['tam', 'My boat went in the SEA! The real one! It got all WET!']],
    ] },
    { if: 'hend', says: [[['tam', 'Those stars are still there. I checked. I got up four times.']]] },
    { if: 'hname', says: [[['tam', 'That lady’s got a little shadow. It’s the same size as mine. We waved.']]] },
    { if: 'htam', says: [[['tam', 'I’m SEVEN. Did you know? I’m seven.']], [['tam', 'When you’re seven you can count to a hundred. I couldn’t do it yesterday.']]] },
    { if: '', says: [
      [['tam', 'This is my boat. I’m not allowed to put it in the pond. The water goes UP.']],
      [['tam', 'Nan says I’m six. I’ve been six for ages.']],
    ] },
  ],
  isk: [
    { if: 'hend', says: [
      [['isk', 'I flew home! Right over the harbour, upside down! And somebody pointed, and said “That’s ISK!”']],
      [['isk', 'There’s no storm to come back to, now. But the wind roads are still here. I think she left them for me.']],
    ] },
    { if: 'hname', says: [[['isk', 'Did you SEE that landing? THREE passengers! I only hit ONE lighthouse!']]] },
    { if: 'hpages', says: [[['isk', 'To the Bridge? The roads start from the Paper Wood, and from the Lightning. They’ve only just begun to blow!']]] },
    { if: 'hkite', says: [
      [['isk', 'West for the Fleet. East for the Lightning. North-west for the Paper Wood. Down for DOWN.']],
      [['isk', 'If you’re low, look for a place where the wind goes straight up. It’ll take you to the top.']],
      [['isk', 'I had a co-pilot. He held the map. …I expect he thinks he’s always flown alone.']],
    ] },
    { if: '', says: [[['isk', 'You want Nan, down in the middle. I only do UP.']]] },
  ],
  juno: [
    { if: 'hend', says: [
      [['juno', 'I’ve written you on the INSIDE of my boots, Shipwreck. Let’s see anybody burn THAT.']],
      [['juno', 'Cal’s got a room. It’s next to mine. He’s put up a SHELF. People who are leaving don’t put up shelves.']],
      [['juno', 'I had this dream where I didn’t know you. I woke up, and I came and looked. You were just asleep. Good.']],
      [['juno', 'So there are eighty-six pages left in that book. When do we start?']],
    ] },
    { if: 'hname', says: [[['juno', 'She’s only lost, Shipwreck. She’s just very BIG and lost.']], [['juno', 'Shipwreck. Shipwreck. Shipwreck. …I’m just making up for it.']]] },
    { if: 'hship', says: [[['juno', 'Go and see the others first. I’m thinking. …It isn’t WORKING.']]] },
    { if: 'hcal', says: [[['juno', 'I’ve got hold of him. Go ON. Go and tell your lamp.']], [['juno', 'I’ve been thinking about that word. The rude one. It’s got water in it.']]] },
    { if: 'hpages', says: [[['juno', 'He’s on the other SIDE of that! Come on, come ON!']]] },
    { if: 'hpage1', says: [
      [['juno', 'How did I get here before you? On the hare. Don’t ask. He won’t talk about it, either.']],
      [['juno', 'You hum when you’re flying. You do! You hum MY song. It’s very annoying. …Don’t stop.']],
      [['juno', 'I had a dream about you. You were lying on a beach. That’s all. I didn’t want to wake up, though.']],
    ] },
    { if: 'hjuno', says: [
      [['juno', 'Those stones. Listen to the tune, then touch them in the same order. I’m going to stand here and watch you.']],
      [['juno', 'I am NOT being nice to you. I’m keeping an EYE on you. It’s completely different.'], ['@ping'], [null, 'PING.']],
    ] },
    { if: '', says: [[['juno', 'I’m looking for something. I’ll know it when I see it. Stop LOOKING at me.']]] },
  ],
  edric: [
    { if: 'hend', says: [
      [['edric', 'She’d kept it warm. TWENTY YEARS. It was a bit dry. I ate all of it.']],
      [['edric', 'She rang that bell at me for a solid hour. It’s the most beautiful noise in the world. It’s horrible.']],
      [['edric', 'I come back up here on Thursdays. You can’t just stop standing still, all at once. You’d hurt yourself.']],
    ] },
    { if: 'hedricWon', says: [
      [['edric', 'I was champion for one summer. I didn’t like the hat. So after that, it was herring.']],
      [['edric', 'Edric Thrupp. Edric THRUPP. …It’s got a nice thump on the end of it.']],
    ] },
    { if: '', says: [[[null, 'It’s a statue. You’re nearly sure that it’s a statue.']]] },
  ],
  finch: [
    { if: 'hend', says: [
      [['finch', 'She’s half doors now, the Anne. People keep on knocking. I’ve got very good at “Come in!”']],
      [['finch', 'There’s no Long Storm on my chart any more. I had to draw something else there. So I drew the dog.']],
      [['finch', 'I’ve had the jam label framed. It’s over my bunk. It was a very good plan, for a jam label.']],
    ] },
    { if: 'hname', says: [[['finch', 'The storm took her to bits, and laid them all out in order. Tully and I only had to put them back!']]] },
    { if: '', says: [[['finch', 'I had it on the tip of my TONGUE, love. For a WEEK. It’s a wonder I didn’t bite it.']]] },
  ],
  posy: [
    { if: 'hend', says: [
      [['posy', 'I took my coat off! It’s ever so light! I keep on thinking I’m going to blow away!']],
      [['posy', 'We tell the lamp things together, now. I start, and Peggy says “No, it was a TUESDAY.”']],
      [['posy', 'Hello, {name}! …I only said it once. Did you notice?']],
    ] },
    { if: 'hname', says: [[['posy', 'I’ve got twenty-two years all coming back at once. There’s such a lot of JAM in it.']]] },
    { if: '', says: [[['posy', 'Go round everybody! They’ve all got one! I can see it on their faces! It’s that itchy sort of look!']]] },
  ],
  rhona: [
    { if: 'hend', says: [
      [['rhona', 'She writes to me, you know. Hester. Four pages, very neat. I send her back a drawing of the lion.']],
      [['rhona', 'Glarion’s asleep on the lighthouse steps. He says it’s the first good warm stone he’s found all year.']],
    ] },
    { if: 'hname', says: [[['rhona', 'I had a whole speech ready for her. It had some very good words in it. …Oh, well.']]] },
    { if: '', says: [[['rhona', 'Go on, cub. Don’t stand about with me. There are people over there who’ve lost you.']]] },
  ],
  maro: [
    { if: 'hend', says: [[['maro', 'I told my lamp about a man who couldn’t lift his hands. It has a good ending. I didn’t use to know that.']]] },
    { if: 'hname', says: [[['maro', 'I say thirty-one names, every morning. I’d like to say hers, too. The old one’s, out there. When we know it.']]] },
    { if: '', says: [[['maro', 'I put a sign on my door. “Gone to look for somebody.” I didn’t know who. It just seemed true.']]] },
  ],
  oda: [
    { if: 'hend', says: [[['oda', 'I’ve filled in all the marks on my door, love. With a bit of brass. It looks ever so smart.']]] },
    { if: 'hname', says: [[['oda', 'That poor woman hasn’t had a proper meal in four hundred years. I’ve got sandwiches.']]] },
    { if: '', says: [[['oda', 'I don’t hold with flying. But that little one had your name on her coat, love. So I got my hat.']]] },
  ],
  ottoline: [
    { if: 'hend', says: [[['ottoline', 'She walks differently, now. Hester. She’s stopped looking for whatever it was. I can hear it in her heels.']]] },
    { if: 'hname', says: [[['ottoline', 'Hear that? Under all the noise? That isn’t a roar. That’s somebody asking a question.']]] },
    { if: '', says: [[['ottoline', 'I’m told that there’s nothing at all under this island. Nobody’s to tell me anything else about it.']]] },
  ],
  hollis: [
    { if: 'hend', says: [
      [['hollis', 'I keep watch on Tuesdays. Only Tuesdays. The rest of the week, I’m asleep. I recommend it.']],
      [['hollis', 'Candelhart says good morning. He says it by standing on my foot.']],
    ] },
    { if: 'hname', says: [[['hollis', 'She’s got me counting again. But I only have to count to one. There’s one lady, and she’s lost.']]] },
    { if: '', says: [[['hollis', 'There’s a lot of sky here. I’ve been awake for a whole hour. I’m enjoying it.']]] },
  ],
  tully: [
    { if: 'hend', says: [[['tully', 'I’m going to build a boat that’s ALL doors! You’d never be stuck for a way OUT!']]] },
    { if: 'hname', says: [[['tully', 'The storm’s got SHOULDERS! …Is that a normal thing for a storm to have?']]] },
    { if: '', says: [[['tully', 'I used every spare door in Tapersea! They didn’t mind! They were all in BED!']]] },
  ],
  blott: [
    { if: 'hend', says: [
      [['blott', 'I’ve got a NAN. She’s sent my collar back to me THREE times. It’s so clean that I’m scared of it.']],
      [['blott', 'I’ve written a new handbook. It’s only got one page in it. It says “Ask if they’re all right.”']],
    ] },
    { if: 'hname', says: [[['blott', 'I’ve worked for her for eleven years. I never once asked what her name was. That should be on page ONE.']]] },
    { if: '', says: [[['blott', 'I told the Registrar to take you off her LIST. Out LOUD. I think my knees have gone.']]] },
  ],
  caldis: [
    { if: 'hend', says: [
      [['caldis', 'I have put up a shelf. I had nothing to put on it. So Juno gave me the crab.']],
      [['caldis', 'I still wake up, and look for the reason. Then I hear Juno shouting at the hare. It takes about a second.']],
      [['caldis', 'I am going round the lamps that I put out, to light them again. I bring biscuits. I say that I am sorry.']],
    ] },
    { if: 'hname', says: [[['caldis', 'I would have broken that lamp, with all of them still in it. I shall think about that for some time.']]] },
    { if: '', says: [[['caldis', 'Juno has tied my sleeve to a rock. I have not mentioned it.']]] },
  ],
  registrar: [
    { if: 'hend', says: [
      [['registrar', 'I’m on page nine of my list. I go and find them, and I say that I’m sorry. Some of them give me tea.']],
      [['registrar', 'I had a lie-in on Sunday. I woke up at seven, and I felt very wicked. It was wonderful.']],
      [['registrar', 'I’ve put out nine cups. I don’t know how many are coming. Isn’t that nice?']],
    ] },
    { if: 'hname', says: [[['registrar', 'Hester. Hester Wick. …I’m so sorry. I just like to hear it.']]] },
    { if: '', says: [[['registrar', 'Don’t mind me, dear. I’m only watching the flame. It’s never been that colour.']]] },
  ],
};

/** What is said in the older regions once the storm has gone to sleep. These come before what those chapters say themselves. */
export const HOME = {
  isle: {
    oda: [{ if: 'hend', says: [[['oda', 'There’s an old man in Gran Thrupp’s kitchen, having his tea. I took her a cake. I didn’t stop for long.']], [['oda', 'I’ve filled in all nine marks on my door frame, love. With brass. Come and see.']]] }],
    maro: [{ if: 'hend', says: [[['maro', 'There’s no storm to keep off, now. I light it anyway. It’s so that people can find us. It’s nicer, like that.']]] }],
    gran: [{ if: 'hend', says: [[['gran', 'He’s in the kitchen. Twenty YEARS! I’ve told him, if he’s ever late again, I’m giving it to the cat.'], [null, 'She’s humming. She’s got all the bits.']], [['gran', 'He says he was a statue. I said, “You were always a statue, Edric. Lift your feet.”']]] }],
    kid: [{ if: 'hend', says: [[['kid', 'Did you get my DRAWING? That’s me, with the stick. I found you FIRST. Before ANYBODY.']]] }],
    fisher: [{ if: 'hend', says: [[['fisher', 'I went out last night, right out, where the storm used to be. It was so still that I forgot to fish.']]] }],
    salvor: [{ if: 'hend', says: [[['salvor', 'No more storms means no more wrecks. I’m ruined. …I’ve never slept so well in my life.']]] }],
  },
  vitrine: {
    posy: [{ if: 'hend', says: [[['posy', 'Peggy’s upstairs! She’s telling the lamp about the goat! There’s a LOT about the goat!']], [['posy', 'I woke up this morning, and there was somebody holding my hand. It was so NICE.']]] }],
    noor: [{ if: 'hend', says: [[['noor', 'So now I’ve got a desert with a harbour in it. I’ve been round and told everybody. The WELL is still mine.']]] }],
    tully: [{ if: 'hend', says: [[['tully', 'They FLOAT! All of them! They’re all out there, FLOATING! I’ve been sick with HAPPINESS!']]] }],
    brack: [{ if: 'hend', says: [[['brack', 'All the way in. She stopped at my boat, and she said good evening FIRST.']], [['brack', 'There were eleven bottles on the tide line, with letters in. All for young Posy. I dried them on my hat.']]] }],
    crispin: [{ if: 'hend', says: [[['crispin', 'A harbour! With customers in it! And they’ve all brought their own FISH!']]] }],
  },
  tapersea: {
    dorrit: [{ if: 'hend', says: [[['dorrit', 'I told that lamp the one about the big fish, love. I was the fish. It laughed so hard that it dripped.']]] }],
    jory: [{ if: 'hend', says: [[['jory', 'I looked for you for a WEEK, on every ROOF, and I didn’t know who I was LOOKING for! Don’t do that AGAIN!']]] }],
    blott: [{ if: 'hend', says: [[['blott', 'My nan came to the window. MY NAN! She said that the queue was very nicely kept.']]] }],
    silas: [{ if: 'hend', says: [[['silas', 'You’re back.'], [null, 'He moves over a bit, to make room in the boat.'], ['silas', 'Good.']]] }],
    marnie: [{ if: 'hend', says: [[['marnie', 'I had a gap in Lost Property all week. I couldn’t say what was in it. It was you.']]] }],
    ottoline: [{ if: 'hend', says: [[['ottoline', 'I’ve got another hand in my wall. A small, neat, burned one. She asked me first. I said, there’s always room.']]] }],
    hollis: [{ if: 'hend', says: [[['hollis', 'Good morning, {name}. I went to bed at nine o’clock. On PURPOSE.']]] }],
    sable: [{ if: 'hend', says: [[['sable', 'I told a lamp the ENTIRE Saltmother, darling. All nine parts. I was particularly good as the Sea.']]] }],
    caldis: [{ if: 'hend', says: [[['caldis', 'I have put up a shelf. I had nothing to put on it. So Juno gave me the crab.']]] }],
    juno: [{ if: 'hend', says: [[['juno', 'So there are eighty-six pages left in that book, Shipwreck. When do we start?']]] }],
    clerk: [{ if: 'hend', says: [[['clerk', 'We’re the Office of Lost Names, now. We send them BACK. I’ve posted eleven today. One of them was a goose.']]] }],
  },
};

/* ------------------------------------------------------------------ small dealings */

export const EXTRAS = {
  // the boat, when it is all over
  boat: [
    ask('finch', 'Where to, {name}? The sea’s flat calm, and the whole coast’s got its lights on.', [
      { text: 'Show me the chart.', id: 'go', then: [['finch', 'Mind the jam. That isn’t an island, either.']] },
      { text: 'I’m staying here for a bit.', id: 'later' },
    ]),
  ],
  // Nan
  hheal: [
    ask('nan', 'Shall I mend your omens, my love?', [
      { text: 'Yes, please.', id: 'heal', then: [['nan', 'Sit them down in a row, then. Smallest at the front.']] },
      { text: 'Have you got anything I can take with me?', id: 'buy' },
      { text: 'No, we’re fine.', id: 'no' },
    ]),
  ],
  hhealed: [['nan', 'There. Good as new. Better. I’ve sewn that button on.']],
  nanDone: [['nan', 'And take a biscuit. They’ve been here for sixty years. They’re very good biscuits.']],
  slivers4: [['nan', 'Four bits of stormglass! They ring so prettily. My chimes are only string and wishing. Here, love.']],
  slivers8: [['nan', 'Eight! I’ll hang them over the door. …And you have these. They’re the best knots I ever tied.']],
  slivers12: [['nan', 'Twelve. That’s one for every wave.'], ['nan', 'I came here with the end of a candle in my pocket. I must have been reading something. You finish it.']],
  // Tam, whose story stopped
  tam1: [
    ['tam', 'Do you know how mine goes on?'],
    [null, 'You ask him what he means.'],
    ['tam', 'My mum used to tell me a story, every night. It was about ME. And then one night, she stopped in the middle.'],
    ['tam', 'I’ve been waiting for the next bit. Nan says it’s been ninety years. I’m six.'],
    [null, 'You ask him where it stopped.'],
    ['tam', '“And then Tam’s boat came to the end of its string, and…”'],
    ['tam', 'And WHAT?'],
  ],
  tamAsk: [
    ask('tam', 'Will you tell me? You’ve got to do it properly. You’ve got to do the VOICES.', [
      { text: 'All right. Sit down.', id: 'go' },
      { text: 'Not now, Tam.', id: 'no', then: [['tam', 'That’s what everybody says.']] },
    ]),
  ],
  tamTale: [
    ['@tamsits'], ask('hero', '“And then Tam’s boat came to the end of its string. And the string…”', [
      { text: '“…broke.”', then: [['tam', 'Oh NO! Did it float AWAY?'], ['hero', '“It did. So Tam went after it.”']] },
      { text: '“…was longer than he thought.”', then: [['tam', 'How MUCH longer?'], ['hero', '“It went right off the edge of the map. So Tam went, too.”']] },
      { text: '“…had somebody on the other end.”', then: [['tam', 'WHO?'], ['hero', '“He didn’t know. So he went to find out.”']] },
    ]),
    ask('hero', '“On the way, he met…”', [
      { text: '“…a very small whale.”', then: [['tam', 'Could it TALK?'], ['hero', '“Only about the weather.”']] },
      { text: '“…a man who was made of hail.”', then: [['tam', 'Was he nice?'], ['hero', '“Very. But he shook hands too hard.”']] },
      { text: '“…a girl who shouted.”', then: [['tam', 'Was she CROSS?'], ['hero', '“Only when she was scared.”']] },
    ]),
    ask('hero', '“And when he got to the very end, there was…”', [
      { text: '“…his mum.”', then: [[null, 'Tam doesn’t say anything for a bit.'], ['tam', 'Was she cross, because he was late?'], ['hero', '“No. She’d kept him the best chair.”']] },
      { text: '“…a much bigger boat.”', then: [['tam', 'How big?'], ['hero', '“Big enough for Tam, and anybody else who wanted to come.”']] },
      { text: '“…the sea.”', then: [['tam', 'The REAL one? With the WATER in?'], ['hero', '“All of it. And it had been waiting for him.”']] },
    ]),
    ['tam', 'And THEN what?'],
    ask('hero', '“And then…”', [{ text: '“…he was seven.”' }]),
    [null, 'He thinks about it. Then he stands up, very straight.'],
    ['@seven'], ['tam', 'I’m SEVEN.'],
    [null, 'You’re almost sure that he’s taller.'],
    ['tam', 'Seven’s HUGE! What happens when I’m eight?'],
    ['hero', '“Nobody’s told that bit yet. You’ll have to do it yourself.”'],
    ['tam', '…All right. I will. You can have this. It’s my candle, for the dark. I don’t need it. I’m SEVEN.'],
  ],
  // Isk: a battle for a pudding, and the great race
  iskAsk: [
    ask('isk', 'Do you want to fly, or do you want to fight? I’m good at both. I’m only MODEST about one of them.', [
      { text: 'Let’s race.', id: 'race', if: 'hcal' },
      { text: 'Let’s battle.', id: 'fight' },
      { text: 'Not now.', id: 'no', then: [['isk', 'Just here for the view? Good. It’s a good one.']] },
    ]),
  ],
  iskWin: [['isk', 'HA! That’s a pudding I owe you! I haven’t got one! I haven’t seen a pudding since I got here!']],
  iskLoss: [['isk', 'That’s a pudding you owe ME! Write it down! I can’t write and hold on at the same time!']],
  raceTell: [
    ['isk', 'Once round the whole Eye. It starts at First Light, and it stops at my perch. Mind the lightning.'],
    ['isk', 'I do it in {par} seconds. And I’ve got one hand on the kite, and none on the map.'],
  ],
  raceAsk: [ask('isk', 'Well? Shall we show them how it’s done?', [{ text: 'Let’s race!', id: 'go' }, { text: 'Not now.', id: 'no', then: [['isk', 'It’s all right. The sky’s open all night.']] }])],
  raceFirst: [['isk', '{secs} seconds! You BEAT me! I’ve waited YEARS for somebody to beat me! I hate it! It’s WONDERFUL!'], ['isk', 'Here. I was keeping these for a special occasion. I’ve never had one before.']],
  raceBest: [['isk', '{secs} seconds! That’s your best yet! You went past me so fast that my hat turned round!']],
  raceGood: [['isk', '{secs} seconds! Still quicker than me! I taught you that! I’m going to tell EVERYBODY that I taught you that!']],
  raceSlow: [['isk', '{secs} seconds! Mine’s {par}. Dive for the low ones, and don’t stop to say hello to the whales. Again?']],
  raceMissed: [['isk', 'You missed {n} of them! You waved at them! I SAW you wave!']],
  raceQuit: [['isk', 'You stopped for a rest? In the AIR? …How?']],
  // battles again, for fun
  hjunoRematch: [ask('juno', 'I remember every single battle we’ve ever had. ALL of them. And I want another one.', [{ text: 'Let’s go.', id: 'fight' }, { text: 'Not now.', id: 'no', then: [['juno', 'Fine! I’ll write it on my ARM!']] }])],
  hjunoRematchWin: [['juno', 'I’ll remember THAT one, too. I’m going to remember it LOUDLY.']],
  hjunoRematchLoss: [['juno', 'I WON! Write it DOWN! In INK!']],
  hedricRematch: [ask('edric', 'I’ve been practising. I can move BOTH arms now. Shall we?', [{ text: 'Let’s battle.', id: 'fight' }, { text: 'Not now.', id: 'no', then: [['edric', 'I’ll stand here, then. I’m very good at it.']] }])],
  hedricRematchWin: [['edric', 'Ow! …I’ll never get tired of that.']],
  hedricRematchLoss: [['edric', 'I won! She’ll never believe me. Would you write me a note?']],
  hcaldisRematch: [ask('caldis', 'Juno says that I should do something for fun. I have made a list. This is the only thing on it.', [{ text: 'Let’s battle.', id: 'fight' }, { text: 'Not now.', id: 'no', then: [['caldis', 'Then I shall go home and look at my shelf.']] }])],
  hcaldisRematchWin: [['caldis', 'You were right, you know. On the bridge. I am still pleased about it.']],
  hcaldisRematchLoss: [['caldis', 'I have won. I feel that I ought to apologise. …No. Juno says not.']],
  // the four great ones, told to Tam (four.js, monsters). Each telling is a battle, and each one is stronger than the last
  taleAsk: [ask('tam', 'Will you tell me one with a MONSTER in? Nan does them too quiet.', [{ text: 'Which one would you like?', id: 'go' }, { text: 'Not now, Tam.', id: 'no', then: [['tam', 'That’s what Nan says. And then SHE falls asleep.']] }])],
  taleWhich: [ask('tam', 'The scary one! No. The BIG one! No. YOU choose.', [{ text: 'The bird with the broken wings', id: 'hbird2' }, { text: 'The lion who swallowed noon', id: 'hlion2' }, { text: 'The stag with three candles', id: 'hstag2' }, { text: 'The Long Storm', id: 'hstorm2' }])],
  taleGrew: [['tam', 'It wasn’t THAT big last time!'], ['hero', '“It’s grown. Stories do.”']],
  hbird2Tale: [
    ['@tamsits'], ['hero', '“It was the middle of the night, and something was coming down out of the storm.”'],
    ['tam', 'How BIG was it?'], ['hero', '“You know the lighthouse? Bigger.”'],
    [null, 'You take a deep breath, and you do the VOICE. And there she is.'],
  ],
  hbird2Win: [['tam', 'And then she folded her wings up, and she wasn’t cross any more. That’s my BEST bit.']],
  hlion2Tale: [
    ['@tamsits'], ['hero', '“It was noon. It had been noon for ages, because a lion had swallowed it.”'],
    ['tam', 'Did it taste NICE?'], ['hero', '“It burned. He did it so that everybody else could have an evening.”'],
    [null, 'You do the ROAR. It comes out much louder than you meant it to.'],
  ],
  hlion2Win: [['tam', 'And now he sleeps on the steps, and he’s all WARM. I know, because I sat on him.']],
  hstag2Tale: [
    ['@tamsits'], ['hero', '“At the top of all the stairs, somebody stood up. He had a candle on every antler.”'],
    ['tam', 'Was he ALLOWED? Indoors?'], ['hero', '“Nobody had ever dared to ask him.”'],
    [null, 'You put both hands up for antlers. Your shadow does it, too. Then your shadow gets a lot bigger.'],
  ],
  hstag2Win: [['tam', 'I met him. He stood on my FOOT. It’s the best thing that’s ever happened to me.']],
  hstorm2Tale: [
    ['@tamsits'], ['hero', '“And then the whole sky bent down. And it had a face.”'],
    ['tam', 'I’m not scared. YOU’RE scared.'], ['hero', '“She was lost, and she’d been shouting for four hundred years.”'],
    [null, 'You don’t have to do the voice for this one. Something up there does it for you.'],
  ],
  hstorm2Win: [['tam', 'And then somebody said her NAME. So she stopped.'], ['tam', '…I’d have stopped, too.']],
  taleLoss: [['tam', 'And then you fell OVER? That’s not how it GOES! You’ve got to do it AGAIN!']],
  taleMore: [['tam', 'Do it AGAIN! But make it BIGGER!']],
  taleAll: [
    ['tam', 'That’s all four. I’ve heard ALL of them.'],
    ['tam', 'You can have this. It’s my OTHER candle. It’s only the end. I’m going to be up all night now, anyway.'],
    ['tam', 'You can still tell me them again. But they’ve got to be BIGGER.'],
  ],
  hregistrarRematch: [ask('registrar', 'Would you care for a battle? It’s so nice to do it when nothing depends on it.', [{ text: 'I’d love to.', id: 'fight', then: [['registrar', 'How kind. I’ll just roll my sleeves up.']] }, { text: 'Not now.', id: 'no', then: [['registrar', 'Quite right, dear. Have a scone.']] }])],
  hregistrarRematchWin: [['registrar', 'I LOST. Oh, how lovely. I must tell Posy.']],
  hregistrarRematchLoss: [['registrar', 'Oh dear. I’ve won. I do beg your pardon.']],
  hrhonaRematch: [ask('rhona', 'Himself wants to stretch his legs. What do you say, cub?', [{ text: 'Let’s battle.', id: 'fight' }, { text: 'Not now.', id: 'no', then: [['rhona', 'He’ll sulk. It’s all right. He looks like a sunset when he sulks.']] }])],
  hrhonaRematchWin: [['rhona', 'Ha! He says that you’ve got better. He says it hurt, too. He’s very good about that now.']],
  hrhonaRematchLoss: [['rhona', 'There! Up you get, cub. He’s sorry. No, he isn’t.']],
  hhollisRematch: [ask('hollis', 'I’m completely awake. Would you like to see? It might not happen again until Tuesday.', [{ text: 'Let’s battle.', id: 'fight' }, { text: 'Not now.', id: 'no', then: [['hollis', 'Then I’ll have a nap.']] }])],
  hhollisRematchWin: [['hollis', 'You won, and I finished every single sentence. That’s a very good day.']],
  hhollisRematchLoss: [['hollis', 'I won. Nobody drowned. And it’s only half past ten.']],
  // the first and the last of the five song stones
  firstSong: [[null, 'A flat grey stone, with some words cut into it, and some dots. The dots go up and down. It’s a tune.']],
  allSongs: [
    [null, 'That’s all five. You hum them, one after the other. And they fit. It isn’t five songs. It’s one.'],
    [null, 'Somebody must have taught it to all of them. Somebody older.', '!htell'],
    [null, 'She must have taught it to all of them.', 'htell'],
  ],
};

/* ------------------------------------------------------------------ things you can look at: the first that matches */

export const LOOKS = {
  wreckTable: [
    { if: 'hend', says: [[null, 'It’s still laid for two. Somebody’s eaten both the soups. There’s a drawing of a hare on the tablecloth.']] },
    { if: '', says: [[null, 'It’s Juno’s table, from the ship. It’s come down the right way up. It’s still laid for two.'], [null, 'She used the good bowls.']] },
  ],
  hushSign: [
    { if: 'hend', says: [[null, '“HUSH.” Under it, in new paint: “VISITORS WELCOME. NO SHOUTING. (THIS MEANS YOU, JUNO.)”']] },
    { if: '', says: [[null, '“HUSH.” Under it: “You are here.” Somebody has underlined “are”.']] },
  ],
  knots: [
    { if: 'hend', says: [[null, 'There’s only one knot left, right at the end. There’s a label on it. “Me. N. Hollow. Nearly done.”']] },
    { if: '', says: [[null, 'A tall pole, with a long, long string round it. There’s a knot for everybody who ever came here.'], [null, 'You find yours. It’s the last one. It’s very neat.']] },
  ],
  hushEdge: [
    { if: 'hend', says: [[null, 'An empty shelf. Posy’s got all of them now. She’s read them so often that they’re going soft.']] },
    { if: '', says: [[null, 'A row of bottles, with a letter in each one. They all say “For Posy”. They’re waiting for a good wind.']] },
  ],
  names: [
    { if: 'hend', says: [[null, 'They’ve all been crossed out, one after another. And beside each one, somebody has written “Gone home”.']] },
    { if: '', says: [[null, 'You find the Lull, and the Tidewife, and the Nightcoat. They’re crossed out. It says “Gone home” beside them.'], [null, 'That’s only three. There are thousands.']] },
  ],
  yourName: [
    { if: 'hb_juno', says: [[null, '“{name}.” Somebody has crossed it out very hard. “Gone HOME.” The writing leans over backwards.']] },
    { if: '', says: [[null, '“{name}.” The edges are still sharp.']] },
  ],
  threeCups: [
    { if: 'hend', says: [[null, 'Nine cups, and three of them are very old. One’s blue. One’s got a chip in it. And one’s just been used.']] },
    { if: '', says: [[null, 'Two cups on the tea table. The third one’s been put away, right at the back of a shelf.'], [null, 'There’s a letter scratched underneath it. It’s an H.']] },
  ],
  firstBook: [
    { if: 'hname', says: [[null, '“Jonah Wick. Bess Wick. Hester Wick.” There’s a drawing of a boat, with three people in it. They’re smiling.']] },
    { if: '', says: [[null, 'A small, fat, very old book. There’s dust on it. Everything else in this room has been dusted.']] },
  ],
  biscuit: [{ if: '', says: [[null, 'Biscuit bites your bootlace, and holds on. He never forgot you. He just can’t say so with his mouth full.']] }],
};

/** What is said over each of the eight chests, in the order of js/eye/layout.js. What is in them stands in FINDS.four (js/data/items.js). */
export const CHESTS = [
  { line: 'It’s the captain’s own chest. There’s some tea in it, and a note. “For whoever it is that I’m missing.”' },
  { line: 'A chest full of birthday presents, all wrapped up. The labels say “To”, and then there’s a gap.' },
  { line: 'A champion’s chest: some prize money, a very silly hat, and forty tins of herring.' },
  { line: 'A pilot’s chest. “IF FOUND, PLEASE THROW IT BACK UP.” It’s full of little bells.' },
  { line: 'Somebody has packed a scarf and some tea, in case anybody ever came. They’ve packed it for two.' },
  { line: 'This one’s been struck by lightning so often that the lock’s just a puddle. The money’s still warm.' },
  { line: 'A chest made out of a book. The first page says “Once upon a time”. The rest of it’s useful things.' },
  { line: 'Right at the top of everything, a small blue chest. There’s blue wool in it. Nan’s been here before you.' },
];

/* ------------------------------------------------------------------ errands, signs and cards */

export const OBJECTIVES = {
  // in the older regions
  hready: 'Talk to Captain Finch',
  hhome: 'Sail back to the Eye',
  hhomeEnd: 'Explore the coast',
  // in the Eye
  hsail: 'Find out where you are',
  hland: 'Find out who lives here',
  hnan: 'Talk to Peggy Wick',
  hhush: 'Learn to fly, from Isk Fairweather',
  hkite: 'Fly to the Hanging Fleet',
  hjuno: 'Sing with the stones on the biggest ship',
  htake: 'Take the piece of paper',
  hpage2: 'Fly to the Standing Lightning',
  hedric: 'Sing with the stones by the cage',
  hpage3: 'Find the piece in the Paper Wood',
  hpages: 'Go to the Bridge of Names',
  hsong: 'Stop Caldis',
  hcal: 'Take your page to First Light',
  hdesk: 'Get past the Registrar',
  hship: 'Talk to everybody by the lighthouse',
  hbackjuno: 'Go to Juno',
  htwins: 'Read the first book, in First Light',
  hname: 'Stand in front of the storm',
  hstorm: 'Tell her who she is',
  htell: 'Look up',
  hend: 'Explore the Eye',
};
/** The same errands, with how, where and why. */
export const HOW = {
  hready: 'She’s by the boat. The Registrar took your page out to First Light, and the captain means to go and get it back.',
  hhome: 'Captain Finch is by the boat. Chapter four goes on where you left it.',
  hhomeEnd: 'You’ve finished all four chapters! Captain Finch can take you anywhere you like.',
  hsail: 'You’re on a piece of the Patient Anne. Have a look round.',
  hland: 'There’s a village on the next island, to the north. Somebody there has put a kettle on.',
  hnan: 'She’s in Hush, by the house with all the windows, and she looks just like Posy. She saw something blow past, just before you came.',
  hhush: 'She’s on her perch, just west of the houses. Your page was torn in three, and you can only reach the pieces by flying.',
  hkite: 'Follow the wind road west, to the five ships in the sky. The first piece of your page came down there. And so did Juno.',
  hjuno: 'It’s at the west end of the Hanging Fleet. Touch a stone, and they’ll sing you a tune. Then touch them in the same order. They light up, too. Your page is behind the cabin door.',
  htake: 'It’s open now. The wind has been keeping it for you.',
  hpage2: 'Take the wind road east from Hush. A piece of your page came down there, and there’s a statue in front of it.',
  hedric: 'He’s let you by. Touch a stone, listen to the tune, and touch them in the same order.',
  hpage3: 'Take the wind road north-west from Hush, to the trees that are made of books. There’s another ring of stones there. It’s the longest tune, but you know it already.',
  hpages: 'It’s in the north-east, in front of First Light. The wind roads to it start from the Paper Wood, and from the Standing Lightning. Caldis has come to break the lamp.',
  hsong: 'He’s halfway along the bridge, on his way to break First Light. Get your omens ready first.',
  hcal: 'It’s at the far end of the bridge. Go in by the big door. Get your omens ready first.',
  hdesk: 'She means to burn {partner}. She’s waiting for you at her desk, in First Light. Nan mends your omens, if you need it.',
  hship: 'Each of them has one small thing that they can’t explain. It’s you. {n} of 8 know you again.',
  hbackjuno: 'She’s standing at the edge, by herself. She’s the last one.',
  htwins: 'It’s on a stand, near the flame. It’s the only log with the names still in it.',
  hname: 'Talk to Nan when you’re ready. She mends your omens first. This is the biggest battle of all.',
  hstorm: 'She’s listening. Everybody can tell one line.',
  htell: 'It’s the first starry night that anybody has ever seen.',
  hend: 'You’ve finished the first great story! Tell Tam a story, race Isk, find more omens, or sail anywhere with Captain Finch.',
};

/** Smaller things somebody has asked for, or that are there to be found. Shown on the story page while `if` holds. */
export const ERRANDS = [
  { id: 'tam', if: 'hnan !htam', text: 'Tell Tam how his story goes on', how: 'He’s in Hush, with a boat on a string. His story stopped in the middle, ninety years ago.' },
  { id: 'songs', if: 'hhush', count: 'stones', of: 5, text: 'Find the five song stones', how: 'Flat grey stones, with a bit of an old song on each. They’re on different islands, all over the Eye.' },
  { id: 'race', if: 'hcal !hraceWon', text: 'Beat Isk’s time', how: 'Talk to Isk, on her perch in Hush. It’s once round the whole Eye.' },
  { id: 'pudding', if: 'hkite !hpudding', text: 'Battle Isk for a pudding', how: 'Talk to Isk, on her perch in Hush. She hasn’t actually got a pudding.' },
  { id: 'shards', if: 'hhush', count: 'shards', of: 12, text: 'Find stormglass shards', how: 'Nan likes the way they ring. Take her four, eight or twelve.' },
];

export const STORY = [
  { if: 'hsail', text: 'Captain Finch was going to take you to First Light, to get your page back. She got as far as the middle of your name. Then the Registrar burned it, and nobody knew you any more. Only your omens did, and the dog. Finch and Juno sailed for the Long Storm anyway, to look for something. They couldn’t remember what.' },
  { if: 'hland', text: 'The storm took the Patient Anne to pieces, very gently. You woke up in the Eye, the quiet place in the middle, on a bit of deck that was hanging in the air.' },
  { if: 'hhush', text: 'People who are burned don’t die. They’re only forgotten, and the storm keeps them, in a village called Hush. Nan Hollow ties a knot for each of them. Peggy Wick is Posy’s twin. She saw your page go by, torn in three, and she knows where the pieces came down.' },
  { if: 'hkite', text: 'Isk Fairweather, who was once the best pilot on the coast, taught you to fly the storm kite.' },
  { if: 'hjuno', text: 'Juno was on the Hanging Fleet. She didn’t know you, and she battled you. Then she hummed your song, and asked who taught it to her. She didn’t believe you. But the hare did. So she’s coming with you, to keep an eye on you.' },
  { if: 'hpages', text: 'You found all three pieces of your page: one in Captain Finch’s writing, one in Posy’s, and one in Juno’s. The statue who was guarding one of them turned out to be Edric Thrupp, who’s twenty years late for his tea.' },
  { if: 'hcal', text: 'Cal had come to break First Light, because he couldn’t find his reason not to. You beat him. Your name was on the newest stone of the bridge, and he rubbed it on to your page with a bit of ash. Now the page was whole.' },
  { if: 'hdesk', text: 'You told First Light your own story, and nothing happened. A story is what other people say about you. The Registrar offered you a job. Then she chose {partner} for the lamp, so you battled her.' },
  { if: 'hname', text: 'Then the Patient Anne came up out of the clouds, half of her made of doors, with everybody on board. Each of them had one small thing that they couldn’t explain. It was you. They came back to you one by one, and Juno was the last. Posy found Peggy. And in the first log of the first lamp there were three names. The third one was the Registrar’s. She’s Hester Wick.' },
  { if: 'hstorm', text: 'Four hundred years ago, three children lit the first lamp, to see somebody safely home. It burned her. The Long Storm is what’s left of her. She’s been shouting ever since, because nobody could tell her who she was. You stood in front of her until she stopped.' },
  { if: 'htell', text: 'Everybody told her one line of her own story, and all round the coast the lamps came on. She’s the Saltmother. She lifted the islands out of the sea, and she sang the storm to sleep. She remembered. She sang. The Lull’s song was hers all along. And the Long Storm lay down.' },
  { if: 'hend', text: 'The people of Hush can go home. Nobody has to be burned, ever again. And your page is back in your Ledger, in ten different hands.' },
];
export const PEOPLE = [
  { id: 'nan', if: 'hnan !hend', text: 'The oldest person in Hush. Ties a knot for everybody who comes. Mends your omens for free.' },
  { id: 'nan', if: 'hend', text: 'The oldest person in Hush. She’s Percival Blott’s nan. Mends your omens for free, and washes his collars.' },
  { id: 'peggy', if: 'hhush', text: 'Posy’s twin. Remembers everything. Hasn’t got a single note on her.' },
  { id: 'tam', if: 'hnan', text: 'Was six for ninety years. Has a boat on a string.' },
  { id: 'isk', if: 'hkite', text: 'The best pilot on the coast. Laughs at heights. Bets puddings that she hasn’t got.' },
  { id: 'edric', if: 'hedricWon', text: 'Forgot that he wasn’t a statue. He’s Gran Thrupp’s husband, and he’s late for his tea.' },
];
export const WORDS = [
  { word: 'Healing', if: 'hland', text: 'In Hush, Nan Hollow mends your omens for free. In Tapersea, Dorrit does. In the Vitrine, Noor does. On Gannet’s Rest, Oda does. Look for the green flag on your map.' },
  { word: 'Your page', if: 'hsail', text: 'Everything that anybody ever said about you. The Registrar burned it, but the wind has three pieces of it.' },
  { word: 'Your page', if: 'hend', text: 'Everything that anybody has ever said about you. It’s in your Ledger, in ten different hands.' },
  { word: 'The Eye', if: 'hland', text: 'The quiet place in the middle of the Long Storm. Whoever is forgotten ends up here.' },
  { word: 'Hush', if: 'hnan', text: 'The village in the Eye. Everybody who lives there has been burned in a lamp. They’re not dead. They’re only forgotten.' },
  { word: 'Storm kite', if: 'hkite', text: 'Like your storm-cloak, but it really flies. Jump, and jump again in the air.' },
  { word: 'Wind roads', if: 'hkite', text: 'Long streaks of wind, from one island to the next. Fly into one, and it carries you along.' },
  { word: 'Singing stones', if: 'hjuno', text: 'Rings of stones that sing you a tune. Touch them in the same order, and something happens. They light up, too.' },
  { word: 'The Bridge of Names', if: 'hpages', text: 'A long broken bridge. Every name that a lamp ever took is cut into its stones.' },
  { word: 'First Light', if: 'hhush', text: 'The first lamp there ever was, lit by three children. It’s in the middle of the Long Storm.' },
  { word: 'The Long Storm', if: 'hname', text: 'It isn’t weather. It’s somebody who was burned in the first lamp, and forgot who she was.' },
  { word: 'The Saltmother', if: 'htell', text: 'She lifted the islands out of the sea, and she sang the storm to sleep every evening. The whole coast is named after her.' },
];

export const CARDS = {
  hland: { title: 'The Eye', sub: 'Chapter four' },
  hend: { title: 'The end', sub: 'of the first great story' },
};
export const TOASTS = {
  shard: 'Stormglass shard, {n} of {of}', stone: 'Song stone, {n} of {of}', heal: 'Everyone is mended', salt: '{n} salt', item: '{name} x{n}',
  threeBells: 'Three new bells: see your Ledger', kite: 'The storm kite is yours', piece: 'A piece of your page, {n} of 3', whole: 'Your page is whole', bridge: 'The way to the Bridge of Names is open', firstlight: 'The way to First Light is open', back: '{who} knows you again', ledger: 'Your page is in your Ledger', knot: 'Nan has tied a knot for you',
};
