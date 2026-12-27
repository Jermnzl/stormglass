// Omens of Stormglass, chapter three: every spoken and written line. Played by js/story/three.js. Same shapes and the same house rules as script2.js:
//   Say the plain thing first, joke second. One thought to a line, under 110 characters. No line that only makes sense later.
//   The first time a new word turns up somebody says what it is. Every errand says where, what and why. Whatever the player answers, they hear what they need.
//
// What this chapter is about, for whoever writes the next one:
//   Everybody in Tapersea is worn out, and nobody knows it, because the word went with the thing. The Registrar is polite, tired, and nearly right: "How many nights can you
//   stay awake?" The answer is Blott's: one. Then it is somebody else's turn.
//   Planted for chapter four: three cups of tea, and three people in the Registrar's dream; the first page and the last in one hand; a handbook three hundred years old; the first lamp lit by
//   three children; "Nobody's ever told me to stop"; a girl in odd socks holding hands with nobody (flag wtwin); a boat on a string (wchild); the Saltmother Isles; somebody who sang to
//   the storm before there were lamps; Biscuit, who cannot read; your hand in the wax; half a ticket that says SEEN; the note on Hollis; forty-one notes on Posy; Juno's two people.
//
// Stage directions stand among the lines: ['@name'] (js/story/three.js, `cues`; a person's name alone turns the camera to them).
// Tokens of this chapter: {jump} how to let go of a wire with whatever you play on, {brake} how to slow down on one, {par} Jory's best time
import * as TWO from './script2.js';

/** Everybody, all three chapters. One list, added to by each. */
export const CAST = Object.assign(TWO.CAST, {
  dorrit: { name: 'Dorrit Finn', colour: '#c8693a', stamp: 'drop', voice: 1.05 },
  jory: { name: 'Jory Tamm', colour: '#c2433f', stamp: 'hook', voice: 1.5 },
  blott: { name: 'Percival Blott', colour: '#5a6fb0', stamp: 'stick', voice: 1.2 },
  silas: { name: 'Silas Rook', colour: '#6b7f74', stamp: 'hook', voice: 0.6 },
  marnie: { name: 'Marnie Sedge', colour: '#7f8b94', stamp: 'crate', voice: 0.85 },
  ottoline: { name: 'Ottoline Reed', colour: '#b98a4a', stamp: 'lamp', voice: 0.8 },
  hollis: { name: 'Hollis Varr', colour: '#6d6678', stamp: 'crown', voice: 0.6 },
  registrar: { name: 'The Registrar', colour: '#8f97a6', stamp: 'lamp', voice: 1.0 },
  finn: { name: 'Old Mr. Finn', colour: '#c9a878', stamp: 'bell', voice: 0.75 },
  clerk: { name: 'A clerk', colour: '#8a93a0', stamp: 'stick', voice: 1.1 },
});

const ask = (who, text, choices, cond) => ({ who, text, choices, if: cond });

/* ------------------------------------------------------------------ the twelve beats */

export const SCENES = {
  // 0 wsail, on Lowbell's jetty or at Far Landing
  letter: [
    [null, 'Four months have gone by since you told the lamp a story. The whole coast is still talking about you.'],
    ['finch', 'There you are! I’ve got a letter for you.'],
    ['finch', 'A grey boat brought it in the night. The man on it didn’t say one word. He only looked at his watch.'],
    [null, 'It’s a grey envelope. There’s a stamp in the wax on the back: a candle, with three wicks.'],
    [null, 'You know that stamp. It was on every crate in the Kiln. It’s whoever sends omens to be burned.'],
    ['@runs'], [null, 'Juno has come to look over your shoulder. She doesn’t say hello. She’s looking at the stamp.'],
    ['@letter'], ask(null, 'You don’t know who they are. But they know who you are. It’s got your name on it.', [
      { text: 'Open it.', then: [[null, 'It’s very good paper. It hardly makes a sound.']] },
      { text: 'Let Finch open it.', then: [['finch', 'Me? All right. …It didn’t go bang. I think you’re safe.']] },
    ]),
    [null, '“Dear {name}. The Office of Lights, in Tapersea, would like to thank you in person.”'],
    [null, '“You lit two lamps, and they need nothing more from us. Please bring the way you did it.”'],
    ['juno', 'It’s a trap.'],
    ['finch', 'It’s a trap with a very nice envelope.'],
    ['juno', 'Cal went to look for that candle. So that’s where he went. …So that’s where we’re going.'],
  ],
  letterAgain: [
    ask('finch', 'I’ve kept your letter dry. I’ve only read it four times. Where shall we go?', [
      { text: 'To Tapersea.', id: 'go', then: [['finch', 'Then find a hat. Biscuit! Off the bed, we’re sailing!']] },
      { text: 'To Gannet’s Rest.', id: 'isle', then: [['finch', 'Home it is! The letter can have a little holiday.']] },
      { text: 'To the Vitrine.', id: 'vitrine', then: [['finch', 'Sand it is! The letter won’t mind. It’s paper.']] },
      { text: 'Nowhere yet.', id: 'later', then: [['finch', 'No hurry. It’s got your name on it. It’s not going to anybody else.']] },
    ]),
  ],
  letterAsk: [
    ask('finch', 'Tapersea’s three days north of here. It’s a big city, and it never stops raining. Shall we go?', [
      { text: 'Let’s go.', id: 'go', then: [['finch', 'Then find a hat. Biscuit! Off the bed, we’re sailing!']] },
      { text: 'Not yet.', id: 'later', then: [['finch', 'It’s your letter. It’ll keep. Come back when your omens are good and strong.']] },
    ]),
  ],
  voyage3: [
    [null, 'It takes three days. On the first evening it starts to rain, and it doesn’t stop.'],
    [null, 'Every night, Captain Finch walks round the ship and says goodnight to everybody.'],
    ['finch', 'Goodnight, {name}. Goodnight, Juno. Goodnight, dog. Goodnight, big sail. Goodnight, little sail.'],
    [null, 'Juno has got some letters inside her raincoat. When you look at her, she buttons it up.'],
    [null, 'On the last night there’s a black line along the edge of the sea, with lightning standing in it.'],
    ['finch', 'That’s the Long Storm. It’s been out there for four hundred years, and it’s never moved.'],
    ['finch', '…I say never. I don’t like to frighten anybody. But it’s nearer than it was.'],
    ask('juno', 'What happens if it comes all the way in?', [
      { text: 'The lamps keep it out.', then: [['finch', 'That’s right. That’s what they’re for. All eight of them.'], ['juno', 'So if the lamps go out… Oh. I don’t like this any more.']] },
      { text: 'Ask Captain Finch.', then: [['finch', 'It won’t. That’s what the great lamps are for. They keep it out there.'], ['juno', 'And if the lamps go out? …No. Don’t tell me.']] },
    ]),
    [null, 'Then the wind turns, and brings you a smell of candles. Thousands and thousands of candles.'],
  ],

  // 1 wland
  landing: [
    ['finch', 'Tapersea! Mind the steps. They’re called Eelgate Stairs. You’ll soon find out why.'],
    ['@street'], ['juno', 'It’s one o’clock in the morning. Why is everybody UP?'],
    [null, 'Every window is lit. People with umbrellas are hurrying past, as if it was the middle of the day.'],
    ['finch', 'They’re always up. I’ve been coming here for twenty years, and I’ve never seen anybody go to bed.'],
    ['finch', 'I always thought it was the coffee.'],
    ['juno', '{name}.'],
    [null, 'She never calls you {name}.'],
    ['juno', 'Look at the ground. Look at OUR ground. Now look at THEIR ground.'],
    [null, 'There’s a lantern over the steps. Under it, you’ve got a shadow. So has Juno. So has the dog.'],
    ['@noshadow'], [null, 'The people walking past haven’t. There’s nothing at their feet but wet stone.'],
    ask(null, 'A clerk stops, with his arms full of paper. He’s noticed you staring.', [
      { text: '“Excuse me. Where’s your shadow?”', then: [['clerk', 'My what, dear? …No, I don’t think we have those here. Have you tried the market?']] },
      { text: '“Are you all right?”', then: [['clerk', 'Me? Never better! Never stopped! Can’t stop! Good morning!']] },
    ]),
    [null, 'He hurries away. His eyes are as red as bricks.'],
    ['finch', 'Twenty years, and I never noticed. …I don’t like it that I never noticed.'],
    ['finch', 'Go and get dry. Up the street is Candle Square, and an inn called the Sleepless Arms.'],
    ['finch', 'Dorrit Finn runs it. She mends omens, and she knows everybody. Ask her about that Office.'],
    ['finch', 'I’ll stay with the boat. If you have to leave in a hurry, I’ll already be in a hurry.'],
    ['juno', 'You ask nicely, Shipwreck. I’m going to look for Cal from somewhere HIGH.'],
    [null, 'And she’s gone, up the steps, three at a time.'],
  ],

  // 2 wcity: the inn, then the window
  dorrit1: [
    [null, 'A broad woman is carrying four things at once, and looking for somewhere to put a fifth.'],
    ['dorrit', 'In you come! You’re dripping! Don’t say sorry, love. Everything drips.'],
    ['dorrit', 'I’m Dorrit Finn, and this is the Sleepless Arms. It’s the best inn in Tapersea. What can I get you?'],
    ask(null, 'You’ve been up all night. You know exactly what you want.', [
      { text: 'A bed, please.', then: [['dorrit', 'A what, love?']] },
      { text: 'Somewhere to sleep.', then: [['dorrit', 'Somewhere to do WHAT, love?']] },
    ]),
    [null, 'So you explain it. You lie down, you shut your eyes, and nothing happens until the morning.'],
    ['dorrit', 'What, on PURPOSE?'],
    [null, 'Every night, you say. For about eight hours.'],
    ['dorrit', 'EIGHT? With your eyes shut? But what if somebody needs you?'],
    ['dorrit', 'No, we don’t do that here. I’ve got soup, and I’ve got chairs, and I’ve got four hundred things to do.'],
    [null, 'She laughs. But her eyes are red, and her hands won’t quite keep still.'],
    ['dorrit', 'Now, your omens I CAN help with. Bring them to my stove, and I’ll mend them. I don’t charge.'],
    ['dorrit', 'Come as often as you like. I’m always up. The green flag on your map is me.'],
    [null, 'You ask her about Juno’s brother.'],
    ['dorrit', 'Tall? Sad? Said sorry to my doorstep? He was here two months ago. He went to the Office of Lights.'],
    ['dorrit', 'He never came back for his soup. …I’ve kept it warm.'],
    [null, 'You show her the grey envelope.'],
    ['dorrit', 'That’s them. It’s the long grey place with the forty chimneys, at the west end.'],
    ['dorrit', 'They look after all the great lamps on the coast. They’ve got a list. Nobody’s ever seen it.'],
    ['dorrit', 'Go to the little window, and ask for Mr. Blott. He’ll give you a number. He gives everybody a number.'],
  ],
  blott1: [
    [null, 'A long grey wall, and one small window. Behind it is a young man with ink on both his ears.'],
    ['blott', 'Good morning! Welcome to the Office of Lights! Please take a number.'],
    ['@ticket'], [null, 'He gives you a ticket. It says 4,112.'],
    ['blott', 'We’re now serving number nine.'],
    [null, 'You look round. There’s nobody else here.'],
    ask('blott', 'If you’d like to wait… it might be a little while.', [
      { text: 'How long?', then: [['blott', 'It’s been number nine since I started. That’s eleven years. I’d bring a book.']] },
      { text: 'Where is number nine?', then: [['blott', 'I don’t know! I’ve called them every morning for eleven years. I do hope they’re all right.']] },
    ]),
    [null, 'You put the grey envelope on the counter. He sees the stamp in the wax, and he stops smiling.'],
    ['blott', 'That’s from the Registrar. She runs the Office. She keeps the list of what gets burned.'],
    ['blott', 'She doesn’t write TO people. She writes them DOWN. …I shouldn’t have said that.'],
    [null, 'You ask him where Caldis Tarrow is.'],
    ['blott', 'I can’t tell you. That’s on page twelve. I can’t even tell you that there’s a page twelve.'],
    ['blott', 'And I can’t let you in. The door doesn’t open until your number’s called.'],
    ['blott', 'There’s only the skylight, up on the roof, and nobody ever locks it. …I shouldn’t have said that, either.'],
    ['blott', 'And I’ve certainly never heard of Jory Tamm, who runs messages over the roofs, all day long.'],
    ['blott', 'And who lives in the loft, south-west of Candle Square. Good morning! NEXT!'],
    [null, 'There’s still nobody there. He rings his little bell anyway.'],
  ],

  // 3 whook
  jory1: [
    ['jory', 'Are you a parcel? No, you’ve got legs. I had a parcel with legs once. We don’t talk about it.'],
    ['jory', 'I’m Jory Tamm, I run messages, I’m the fastest there is, anywhere in the city in four minutes!'],
    ask('jory', 'What do you need? Quick, quick, I’ve got nine more to do before I’ve got nine more to do.', [
      { text: 'I need to get to the Office roof.', then: [['jory', 'The OFFICE? But nobody goes in there on PURPOSE! …That’s brilliant. I’ll help.']] },
      { text: 'I’m looking for a yellow raincoat.', then: [['jory', 'Very loud? Asked every chimney if it had seen her brother? She went up ages ago.']] },
    ]),
    ['jory', 'You can’t get to the Office roof by street. You’ve got to go by wire. See those ropes, up there?'],
    ['jory', 'They go from roof to roof. You hang a hook on one, you hang on to the hook, and you GO.'],
    [null, 'A wire-hook is a big iron hook with a handle. This one has been mended a lot. That’s a bit worrying.'],
    ['jory', 'I’ve got a spare one. But I can’t just give it to you. If you fall off, you’ll land on my aunt.'],
    ['jory', 'So go up the stair to the roof. There are five rings along the wires. Go through all five, and it’s yours.'],
    ['jory', 'Walk into the top end of a wire, and you’ll hook on. {brake} to slow down. {jump} to let go.'],
  ],
  ringsAsk: [
    ask('jory', 'Don’t look down. I always look down. It’s great. Are you ready?', [
      { text: 'Ready!', id: 'go' },
      { text: 'In a minute.', id: 'later', then: [['jory', 'A whole MINUTE? What are you going to do with it all?']] },
    ]),
  ],
  ringsNone: [
    ['jory', 'You missed ALL of them! You went under every single one! I didn’t know that was possible!'],
    ['jory', 'Stay on till the end of the wire, then jump for the next one. Don’t think. Thinking’s heavy.'],
  ],
  ringsSome: [
    ['jory', '{n} out of five! And you did the screaming really well!'],
    ['jory', 'Stay on till the end of the wire, then jump for the next one. The roof will still be there.'],
  ],
  ringsRule: [
    ['jory', '{n} out of five! But you fell off three times, and you went back up three times.'],
    ['jory', 'Nobody EVER goes back up. And you missed my aunt every time. That’s good enough for me.'],
  ],
  ringsAll: [['jory', 'FIVE! All FIVE! The first time I did that, I was sick in a chimney!']],
  hook: [
    ['jory', 'It’s yours! Any wire, any roof, any time you like. If you get lost, just go up.'],
    ['jory', 'You look funny, though. Your eyes keep closing all by themselves. Is that catching?'],
    [null, 'You’ve been awake since yesterday. Jory has been awake since they were born.'],
    ['jory', 'Your yellow friend’s on top of the Wire Exchange. It’s the highest roof we’ve got, up at the north end.'],
    ['jory', 'All the wires meet there. So that’s where you get the wire to the Office. Go on, go, go, GO!'],
  ],

  // 4 wjuno
  wjuno: [
    ['@edge'], [null, 'Juno is sitting on the edge of the highest roof in Tapersea, with her boots hanging over.'],
    ['juno', 'I can see everybody from here. I’ve looked at every single person. I’ve been looking for hours.'],
    ['juno', 'He’s really easy to find, Shipwreck. You just look for somebody saying sorry to a lamp-post.'],
    [null, 'Her voice goes a bit wrong at the end.'],
    ask(null, 'She’s wiping her face with her sleeve.', [
      { text: '“Are you all right?”', then: [['juno', 'I’m FINE. It’s RAINING. My face is allowed to be wet.']] },
      { text: '“We’ll find him.”', then: [['juno', 'You don’t KNOW that! You can’t just SAY it!']] },
    ]),
    ['juno', 'Battle me.'],
  ],
  wjunoAgain: [['juno', 'I’m still here. I’m still not thinking about it.']],
  wjunoAsk: [
    ask('juno', 'When I’m battling, I’m not thinking. I don’t want to think any more. Please, Shipwreck.', [
      { text: 'Let’s battle.', id: 'fight', then: [['juno', 'Thank you. …Don’t go easy on me. I’ll know.']] },
      { text: 'Give me a minute.', id: 'later', then: [['juno', 'All right. I’ll sit here. I’ll count chimneys.']] },
    ]),
  ],
  wjunoWin: [['juno', 'You won. And I don’t even mind. I ALWAYS mind.']],
  wjunoLoss: [['juno', 'I won. …It didn’t help. It always helps! Come here, I’ll patch your omens up.']],
  wjunoAfter: [
    ['@hat'], [null, 'She reaches inside her raincoat. There are eight letters in there, folded up very small.'],
    ['juno', 'He’s been writing to me, every Friday. I didn’t tell you. I thought you’d think I was being soft.'],
    ['juno', 'And then he stopped. This is the last one. It came from here.'],
    [null, '“Juno. It rains here, and nobody sleeps. I have found the door with the candle on it.”'],
    [null, '“I am going in tomorrow. I will write to you on Friday. Cal.”'],
    ['juno', 'That was nine Fridays ago.'],
    ['juno', 'He ALWAYS writes back. When I was six, I sent him a drawing of a crab. He wrote back to the CRAB.'],
    ask(null, 'Down in the streets, the clerks go hurrying by. Not one of them has a shadow.', [
      { text: '“He’ll be behind that door.”', then: [['juno', 'I know he is. That’s what I’m scared of.']] },
      { text: '“Then we’re going in, too.”', then: [['juno', '…Yes. Yes! We are! Right.']] },
    ]),
    ['@office'], ['juno', 'See those chimneys? That’s the Office. There’s a big window in the roof, and it’s open.'],
    ['juno', 'You take the wire. I’ll go to the front, and be LOUD. Then they’ll all be looking at me.'],
    ['juno', 'And if you find him first… don’t tell him I cried. Tell him I was furious.'],
  ],

  // 5 woffice
  hall: [
    ['@hall'], [null, 'It’s a long, high hall. The walls are made of little wooden boxes, right up to the roof.'],
    [null, 'There’s a piece of paper in every box. Somewhere a hundred pens are scratching, like mice.'],
    ['@juno-outside'], [null, 'And far away, at the front, somebody is shouting. “I WANT TO SEE SOMEBODY! NO, SOMEBODY ELSE!”'],
    [null, 'Everything in here has got a label on it. Everything except the archway, at the far end.'],
  ],
  blank: [
    ['@frames'], [null, 'This room is full of picture frames. There must be a hundred. And in every one there’s only an outline.'],
    [null, 'Under each one is a little brass plate. Somebody has filed the names off, very neatly.'],
    ['@book'], [null, 'At the far end, a big book is lying open on a stand.'],
  ],
  register: [
    ['@book'], [null, 'It’s a register. That’s a list of everything that has happened, in order.'],
    [null, 'At the top it says “BURNED”. There are pages and pages. And where every name should be, there’s a gap.'],
    [null, 'So that’s what the frames are for. Every one of them was an omen, once.'],
    [null, 'The first page is four hundred years old. The last page is from this morning.'],
    [null, 'They’re both in the same handwriting.'],
    [null, 'The last line on the last page isn’t a gap. That one hasn’t been burned yet.'],
    [null, 'It isn’t an omen, either.'],
    ['@line'], [null, '“{name}.”'],
    ask(null, 'The ink is still wet.', [
      { text: 'Read it again.', then: [[null, 'It still says {name}.']] },
      { text: 'Shut the book.', then: [[null, 'You shut it. You can still see it.']] },
    ]),
  ],
  blott2: [
    ['blott', 'You’re not supposed to be in here!'],
    [null, 'It’s Mr. Blott. He’s holding a rubber stamp in front of him, like a sword.'],
    ['blott', 'Nobody’s supposed to be in here! I’M not supposed to be in here! I heard a page turn!'],
    ['blott', 'I have to stop you. It’s in the handbook. Page forty: “If anybody gets in, battle them.”'],
    ask('blott', 'I’ve never got as far as page forty before. Do I go first, or do you?', [
      { text: 'After you.', then: [['blott', 'That’s very kind of you. Thank you. Oh dear.']] },
      { text: 'You don’t have to do this.', then: [['blott', 'I do, though. It says “must”. It’s underlined.']] },
    ]),
  ],
  blottWin: [['blott', 'Oh, thank GOODNESS.']],
  blottLoss: [
    ['blott', 'I WON? Oh no. Page forty-one says I’ve got to arrest you. …I’m not going to read page forty-one.'],
  ],
  blottAfter: [
    [null, 'He looks at the book, and then at you. He puts the stamp down on the floor, very carefully.'],
    ['blott', 'I saw your name this morning. I’d only just given you a ticket.'],
    ['blott', 'It’s always been omens. We send one to a lamp, it burns, and nobody remembers it. So nobody’s upset.'],
    ['blott', 'But that’s a PERSON. You said thank you for your ticket. Nobody ever says thank you for a ticket.'],
    ['blott', 'I’ve got something for you. I should have thrown it away. I’ve kept it in my sandwich tin for two years.'],
    ['@rubbing'], [null, 'He unfolds a big sheet of paper. It’s covered in black wax.'],
    [null, 'Somebody laid it on a paving stone, and rubbed it with a candle. It makes a picture of the words.'],
    ['blott', 'When something burns, its name goes from everywhere. Every book. Every stone. Everybody’s head.'],
    ['blott', 'But nobody WROTE this. The letters are only the places where the wax didn’t go. So it got missed.'],
    [null, 'You can read it, in thin white letters. “THE NIGHTCOAT.”'],
    ['blott', 'I don’t know what it is. But when I look at it, I feel all… I don’t know. What’s the word?'],
    ask(null, 'His eyes are red, and he’s swaying a little. He doesn’t seem to know he’s doing it.', [
      { text: '“Sleepy?”', then: [['blott', 'What’s “sleepy”?']] },
      { text: '“Tired?”', then: [['blott', 'What’s “tired”?']] },
    ]),
    ['blott', 'And there’s page twelve. It’s the Held list. That’s people we’re keeping.'],
    [null, 'It’s a very short list. “Tarrow, C. The Drain.”'],
    ['blott', 'He was ever so polite. He said sorry to the door, when they shut it on him.'],
    ['blott', 'The Drain’s an old pumping station, out in the Low Reeds. That’s the marsh, on the north side.'],
    ['blott', 'You get there through the Reedgate, in the north wall. I can open it from here. There’s a lever.'],
    ['@lever'], ['blott', 'I’ve wanted to pull that for eleven years.'],
    ask('blott', 'What shall I say, if she asks me?', [
      { text: 'Say you followed the handbook.', then: [['blott', 'I did! I got as far as page forty!']] },
      { text: 'Say you never saw me.', then: [['blott', 'I’m a terrible liar. I’ll say I was at lunch. I’ll go and have some lunch.']] },
    ]),
    ['blott', 'Now quick, out through my window. It’s a bit small. Mind the stamps.'],
  ],
  queue: [
    ['@juno'], ['juno', 'I’ve been shouting at that window for an HOUR! And do you know what they gave me? A NUMBER!'],
    [null, 'It’s 4,113.'],
    [null, 'You tell her where Caldis is.'],
    ['juno', 'In the DRAIN? Who puts a person in a DRAIN?'],
    ask('juno', '…What else? You’ve got a face on. There’s something else.', [
      { text: 'My name’s on their list.', set: 'wtold', then: [
        ['juno', 'YOUR name? On the BURNING list? …No. No! They can’t have you!'],
        ['juno', 'I’ve only got two people, Shipwreck. You and Cal. That’s ALL of them.'],
      ] },
      { text: 'Nothing.', then: [
        ['juno', 'You’re a rotten liar. My hare isn’t even out, and I heard it go PING.'],
        ['juno', 'Tell me when you’re ready. …But tell me. I’ve only got two people.'],
      ] },
    ]),
    ['juno', 'The marsh is through the Reedgate, on the north side. I’m not waiting. I can’t.'],
    [null, 'She’s already running. You’ve never seen anybody run like that.'],
  ],

  // 6 wfen
  silas1: [
    [null, 'A long, thin man is standing by a long, thin boat. There’s a pipe in his mouth. It isn’t lit.'],
    ['silas', 'Evening.'],
    [null, 'You tell him you have to get to the Drain.'],
    ['silas', 'Can’t.'],
    ask('silas', 'Water’s wrong.', [
      { text: 'What’s wrong with it?', then: [['silas', 'Too high. Or too low. Depends.']] },
      { text: 'Can’t you take me in your boat?', then: [['silas', 'Small boat.'], [null, 'It really isn’t.']] },
    ]),
    ['silas', 'See that wheel? Sluice wheel. Turn it, and the water goes down. Turn it again, it comes up.'],
    ['silas', 'What floats, floats.'],
    [null, 'He thinks about that for a while.'],
    ['silas', 'What doesn’t, doesn’t.'],
    [null, 'That seems to be all of it.'],
    ['silas', 'Three wheels. High water, the boats make a bridge. Low water, there’s a path. Drain’s north-east.'],
    ['silas', 'Girl in yellow went by. Loud.'],
    ['silas', 'Get stuck, shout. I’ll fetch you.'],
    [null, 'He looks worn out. You don’t think he’s said that much since the spring.'],
  ],

  // 7 wcal
  drain1: [
    [null, 'Somebody is kneeling at the door of the Drain, being very rude to the lock, in a beautiful voice.'],
    ['@sable'], ['sable', 'Open, you rusty, ungrateful, miserable little… Oh! It’s the wet child! And you’re wet again! It suits you.'],
    ['sable', 'Hold this hairpin. No, the other end. Don’t let anybody see me kneeling.'],
    ['sable', 'Cal’s in there. He told me that if he wasn’t back in a week, I shouldn’t come. So of course I came.'],
    ask('sable', 'I’ve been at this lock for two days. I’ve broken nine hairpins.', [
      { text: 'Have you tried the handle?', then: [[null, 'She looks at the handle. She turns it. The door opens.']] },
      { text: 'Let me have a go.', then: [[null, 'You turn the handle. The door opens. It wasn’t locked.']] },
    ]),
    ['sable', '…We will never speak of this.'],
    ['@junoruns'], [null, 'Something yellow comes crashing out of the reeds. It’s covered in mud, right up to the ears.'],
    ['juno', 'I took the short way! There ISN’T a short way! Is he in there? CAL!'],
  ],
  marnie1: [
    ['@hallway'], [null, 'It’s a big round room, with an old pump in it. Four grey uniforms turn round, all at the same time.'],
    ['@marnie'], ['marnie', 'That’s far enough. This is Office property. Have you got a form?'],
    ['sable', 'The door was OPEN!'],
    ['marnie', 'It’s always open. There’s a sign that says “Do not leave.” And there are four of us. Same thing.'],
    ['marnie', 'I’m Officer Marnie Sedge, Collections. If a thing’s on the list, I go and collect it.'],
    [null, 'She takes out a piece of paper, and reads it. Then she looks at you. Then she reads it again.'],
    ['marnie', 'Well. You’re on the list. That saves me a walk.'],
    ask('marnie', 'Will you come quietly? It’s quicker. There’s a box you can tick.', [
      { text: 'No.', then: [['marnie', 'No. Nobody’s ever ticked that box.']] },
      { text: 'Where’s Caldis?', then: [['marnie', 'He’s held. You can only see him if you’re a relative.'], ['juno', 'I’M A RELATIVE!']] },
    ]),
    ['sable', 'I’ll take the three on the left. Juno, darling, you take whatever’s behind me.'],
  ],
  marnieAgain: [['marnie', 'Still here? Good. I don’t like leaving a thing half done.']],
  marnieLoss: [
    ['marnie', 'That’s that, then. Now stand still, and I’ll… Where’s my net?'],
    ['sable', 'THIS net? I’ve tied your clerks up in it. Get up, child! Go and get your breath, and hit her again!'],
  ],
  marnieWin: [
    ['marnie', 'I’ve never lost before. I don’t think there’s a form for it.'],
    [null, 'She sits down, all at once, on an upside-down bucket.'],
    ['marnie', 'I only collect what’s on the list. I don’t write the list. I’ve always said that.'],
    ['marnie', '…It used to sound better.'],
    ['marnie', 'He’s over there, by the cells. He’s been no trouble. He keeps asking if WE’RE all right.'],
    ['@junostops'], ['juno', 'You go first.'],
    [null, 'She’s stopped by the door. She isn’t shouting any more.'],
    ['juno', 'I can’t. …What if it isn’t him?'],
  ],
  cal: [
    ['@cal'], [null, 'There’s a man sitting on the floor, in front of the cells. He looks up.'],
    ['@junocomes'], [null, 'Juno comes in behind you. The last time she saw him, he was flying away.'],
    [null, 'She doesn’t say anything.'],
    ['@both'], ['caldis', '…You wore a scarf.'],
    ['@hit'], [null, 'She hits him on the arm.'],
    ['@hold'], [null, 'Then she holds on to him, and she doesn’t let go.'],
    ['@still'], ['juno', 'You said FRIDAY.'],
    ['caldis', 'I know.'],
    ['@still'], [null, 'Sable is looking very hard at the ceiling.'],
    ['sable', 'It’s damp in here. That’s all it is. It’s extremely damp.'],
  ],
  cal2: [
    ['@both'], ['juno', 'Cal. Where’s your shadow?'],
    ['caldis', 'It left, on the first night. I have not slept since then. Nobody can, in this city.'],
    ['caldis', '{name}. I am very glad to see you. I wish that you had stayed at home.'],
    ['caldis', 'Tapersea has a great lamp. It is called the Long Candle. Tonight, they are going to feed it.'],
    ['juno', 'What with?'],
    [null, 'He doesn’t answer her. He looks at you.'],
    ['caldis', 'You are in every story on the coast now. That is all a lamp needs.'],
    ask(null, 'You think of the last line in the register. The ink was still wet.', [
      { text: '“But I’m not an omen.”', then: [['caldis', 'It does not need an omen. It needs a story that everybody knows. That is you.']] },
      { text: '“What would happen to me?”', then: [['caldis', 'The same as happens to an omen.']] },
    ]),
    ['caldis', 'The Registrar writes down everything that people say about you, on one page. Then she burns the page.'],
    ['caldis', 'After that, nobody has ever heard of you. Not Oda. Not me. Not Juno.'],
    ['juno', 'No.'],
    [null, 'She says it quite quietly. That’s how you know.'],
    ['juno', 'We tell the Candle a story FIRST. Like last time! {name} knows how!'],
    ['caldis', 'It would have to be the right one. This lamp burned somebody, long ago. I can feel the hole.'],
    [null, 'You show him Blott’s big sheet of paper. “THE NIGHTCOAT.”'],
    ['caldis', '…I do not know that name. But it is exactly the size of the hole.'],
    ['caldis', 'There are five old paving stones, with words on them. Four are in the streets. They all tell one story.'],
    ['caldis', 'I think that it is hers. Read them, if you can. Then get to the Candle before the Registrar does.'],
    ['@key'], ['marnie', 'You’ll need this.'],
    [null, 'Marnie Sedge is holding out a key. It opens the Eastgate, and the causeway to the Long Candle.'],
    ['marnie', 'I’ll say you took it.'],
    [null, 'She thinks about that.'],
    ['marnie', '…No. I’ll say I gave it to you.'],
    ['caldis', 'Go. We will come after you, as fast as I can walk. It is not very fast.'],
    [null, 'Outside, a long, thin man is waiting on the jetty. His long, thin boat is tied up at the end of it.'],
    ['silas', 'Heard shouting. Thought, that’ll be them.'],
  ],

  // 8 wkeeper
  ottoline1: [
    ['@ottoline'], [null, 'An old woman is standing by the wall of wax, with a very long pole. Her eyes are shut.'],
    ['ottoline', 'Stop there. …You’re tired.'],
    ['ottoline', 'I can hear it in your boots. They drag, on every third step. Nobody who lives here walks like that.'],
    ['ottoline', 'I’m Ottoline Reed. I’m the Keeper of the Long Candle. I’m blind, so don’t wave. Everybody waves.'],
    ask('ottoline', 'And you’ve climbed all those stairs, so you want something. What is it?', [
      { text: 'I want to tell the Candle a story.', then: [['ottoline', 'Do you? They’ve put a lot of things into it, over the years. Nobody ever thought of TALKING to it.']] },
      { text: 'They’re going to burn my name tonight.', then: [['ottoline', '…YOUR name? They told me it was a moth.']] },
    ]),
    ['ottoline', 'They send me a box, and I light it. I asked what was in it, once. They were very polite. They didn’t say.'],
    ['ottoline', 'But I don’t let people near the flame because I feel sorry for them. Sorry people fall in.'],
  ],
  ottolineAsk: [
    ask('ottoline', 'I only let steady people up there. So battle me. If you wobble, I’ll hear it.', [
      { text: 'I’m ready.', id: 'fight', then: [['ottoline', 'Good. Mind the edge. I always do.']] },
      { text: 'I need to sit down first.', id: 'later', then: [['ottoline', 'Sit, then. Not there. That’s hot. …Not there, either.']] },
    ]),
  ],
  ottolineAgain: [['ottoline', 'There are those boots again. A bit quicker, this time.']],
  ottolineLoss: [['ottoline', 'You wobbled. Everybody does. Give me your omens, and catch your breath. Then come back and don’t.']],
  ottolineWin: [
    ['ottoline', 'Steady as a doorstep. You’ll do. Now give me your hand.'],
    ['@hand'], [null, 'She takes your hand, and presses it into the wall. The wax is as warm as bread.'],
    ['ottoline', 'There. Everybody who’s ever been up here is in this wall. That’s how I know people.'],
    ['ottoline', 'I’ve got you now, whatever happens. …Feel the one next to yours. It’s been here for thirty years.'],
    ask(null, 'It isn’t a hand. It’s big, and very soft, with folds in it. It feels like…', [
      { text: '“…a sleeve?”' },
      { text: '“…a coat?”' },
    ]),
    ['ottoline', 'That’s what I think. I lit her, on my first night as Keeper. And in the morning, nobody knew what I’d lit.'],
    ['ottoline', 'But something was gone. Everybody was cross. Then everybody was busy. It’s been like that ever since.'],
    ['ottoline', 'They’re worn OUT, child, the whole city. They think that’s just what being alive feels like.'],
    [null, 'You read her the name on the big sheet of paper. “The Nightcoat.”'],
    ['ottoline', 'Say it again. …No. It goes through me like a draught. But that’s her. I’d know that draught anywhere.'],
    ['ottoline', 'Then stay by me. That flame needs to hear your story. …Hush, now. Listen.'],
    ['@below'], [null, 'Far below, a door shuts. There are people on the stair. They’re carrying something that rattles.'],
    ['ottoline', 'That’s the Registrar. It’s a long way up, and she never hurries. Get your omens ready.'],
  ],

  // 9 wboss
  readyAsk: [
    ask('ottoline', 'They’re nearly at the top. I’ve mended your omens. Are you ready?', [
      { text: 'I’m ready.', id: 'go' },
      { text: 'Not yet.', id: 'later', then: [['ottoline', 'I’ll ask her to wipe her feet. She’ll do it, too.']] },
    ]),
  ],
  arrive: [
    ['@table'], [null, 'First two clerks come up the stair, with a small table. They put it down, and make sure it’s straight.'],
    [null, 'Then they fetch a teapot, and three cups. Then they bow, and go away again.'], ['@leave'],
    ['@enters'], [null, 'Then a small woman in a grey coat walks up the last few stairs. She isn’t even out of breath.'],
    ['registrar', 'Good evening, {name}. I’m so glad you could come. I’m the Registrar.'],
    ['registrar', 'Do come and have some tea, whenever you’re ready. You must be so tired.'],
    [null, 'Nobody in this city knows that word. She does.'],
  ],
  tea: [
    ['@seated'], ask('registrar', 'There you are. Milk?', [
      { text: 'Yes, please.', then: [[null, 'It’s very good tea. That makes it worse.']] },
      { text: 'No, thank you.', then: [['registrar', 'Quite right. I’d be careful, too. But it’s only tea.']] },
    ]),
    ['registrar', 'I always bring three cups. I’ve never known why.'],
    ['registrar', 'You told a lamp a story, and it burned all night. I think that’s wonderful. I really do.'],
    ['registrar', 'I so wanted it to be the answer. So I sat down, and I did the sum.'],
    ['registrar', 'A story lasts a night. An omen lasts seven years.'],
    ask('registrar', 'So somebody has to tell it a story every night, for ever. How many nights can YOU stay awake?', [
      { text: 'As many as it takes.', then: [['registrar', 'That’s very brave. The best I ever saw was eleven.']] },
      { text: 'I don’t know.', then: [['registrar', 'Thank you. That’s the first honest answer I’ve had in years.']] },
      { text: 'I wouldn’t be on my own.', then: [['registrar', 'People do promise that. They promise it in the daytime.']] },
    ]),
    ['registrar', 'Because one night, somebody nods off. The storm comes in. And there’s a ship, with children on it.'],
    ['registrar', 'So I choose one omen. I write it down. I say sorry to it. And for seven years, nobody drowns.'],
    ['registrar', 'Is that so very wicked? I do ask myself.'],
    [null, 'She waits. She really wants to know.'],
    ['registrar', 'But the storm’s getting bigger. The omens don’t last as long as they did. I can’t think why.'],
    ['registrar', 'So this time I looked for a bigger story. And there you were, in every harbour on the coast.'],
    ['@envelope'], [null, 'She puts a grey envelope on the table. It’s got your name on it.'],
    ['registrar', 'It’s only one page. It’s everything that anybody ever said about you. I made it as kind as I could.'],
    ['registrar', 'It won’t hurt. Nobody will be sad. They won’t know that there’s anything to be sad about.'],
    ['registrar', 'And you won’t be the first. Nobody remembers the others, of course. That’s rather the point.'],
    ask('registrar', 'I did hope that you might say yes.', [
      { text: 'No.', then: [['registrar', 'No. They never do. But I do always ask.']] },
      { text: 'You could just stop.', then: [['registrar', 'Could I? …Nobody’s ever told me to stop.'], [null, 'For a moment she looks quite lost. Then she puts a teaspoon straight.']] },
    ]),
  ],
  burst: [
    ['@juno-top'], ['juno', 'GET AWAY FROM MY BEST FRIEND!'],
    [null, 'Juno has run up every one of those stairs. Caldis is behind her, getting his breath back.'],
    ['registrar', 'You must be Juno. I’ve heard so much about you. Caldis, you ought to be lying down.'],
    ['caldis', 'So ought you.'],
    ['registrar', '…I’m sorry you had to see this, dear. Hollis? I’m afraid that we do need you, after all.'],
    ['@hollis'], [null, 'The tall man by the wall turns his head. He’s been standing there so still that you’d forgotten him.'],
    ['hollis', 'I was a champion. I had a… there was a gold thing. For your head. I gave it back.'],
    ['hollis', 'There was a night when the lamp went out. Only one night. I was on the beach, in the morning.'],
    ['hollis', 'I counted them. I always lose count. So I start again.'],
    [null, 'He hasn’t slept for nine years. He’s still counting.'],
    ask('hollis', 'I can’t have one more. Not even one. Do you see?', [
      { text: 'I see.', then: [['hollis', 'Thank you. Nobody ever… What was I saying?']] },
      { text: 'You need to sleep.', then: [['hollis', 'Somebody has to stay awake. It’s me. …I think it’s me.']] },
    ]),
    ['hollis', 'Candelhart. One more, old friend. And then we can… No. There’s always one more.'],
    ['@stag'], [null, 'Behind him, the wall of wax moves. A stag lifts its head out of it, as big as a chapel.'],
    [null, 'It has three antlers. They catch fire. Gold. White. Violet.'],
  ],
  hollisAgain: [['hollis', 'You came back. …Did you go away? I’m sorry. I lose bits.']],
  hollisLoss: [
    ['hollis', 'That’s it. Stay down. It’s nice, down there. I remember that.'],
    ['juno', 'Get UP! Shipwreck, get UP! She’s picking up the envelope!'],
  ],
  hollisLossAsk: [ask(null, 'Ottoline puts her long pole across the way to the flame. “Not yet, madam,” she says.', [
    { text: 'Get up and battle.', id: 'fight' },
    { text: 'Go and rest first.', id: 'later', then: [['ottoline', 'Take your time. I’ve got all night. I’ve had nothing but nights.']] },
  ])],
  hollisWin: [
    ['@down'], [null, 'Candelhart goes down on his knees. The three flames shake.'],
    ['hollis', 'You won. …Then who’s going to keep watch?'],
    [null, 'He looks round, as if somebody might tell him.'],
  ],

  // 10 wtell
  dark: [
    ['@gutter'], [null, 'High above you, the great flame gives a jump. Then it starts to shrink.'],
    ['ottoline', 'It’s going out. I can feel it on my face. It’s never been this cold.'],
    ['@ships'], [null, 'Far out on the black water there are little lights. They’re ships. They’re all coming this way.'],
    ['registrar', 'Thirty-one ships. I know all their names. Without this light, they’ll come in on the rocks.'],
    [null, 'She picks up the envelope. She does it very gently.'],
    ['registrar', 'I’m so sorry, {name}. There isn’t any more time.'],
    ['@blottruns'], ['blott', 'STOP! Stop, in the name of… in the name of ME!'],
    [null, 'It’s Mr. Blott, with a huge book in his arms. He’s run up every stair there is, and he can hardly stand.'],
    ['blott', 'The handbook! Page… ninety-nine! “The lamp may be given ANYTHING THAT WILL BURN.” Anything!'],
    ['blott', 'It doesn’t say omens! It doesn’t say people! So {name} gets a turn first! It’s in the RULES!'],
    ['registrar', 'I wrote the rules, Mr. Blott.'],
    ['blott', 'Yes, ma’am. They’re very well written.'],
    [null, 'Nobody breathes. She looks at the envelope. She looks at you.'],
    ['registrar', '…One story, then. But I’m afraid you’ll have to be quick.'],
    ask(null, 'Everybody looks at you. Your mouth has gone dry.', [
      { text: 'Look at Juno.', then: [['juno', 'You’ve done this before. You just talk to it. You’re GOOD at this, Shipwreck.']] },
      { text: 'Look at Caldis.', then: [['caldis', 'You do not have to be loud. You only have to mean it.']] },
    ]),
  ],
  tale1: [
    ['@sit'], [null, 'So you sit down on the warm wax, under the last of the light, and you begin.'],
    ['hero', '“There was once somebody who looked after a whole city. She was called the Nightcoat.”'],
    [null, 'Nothing happens. The flame gets a little smaller.'],
    ask('hero', '“Every evening she walked down the street, and over her arm she had…”', [
      { text: '“…a coat.”' },
      { text: '“…a lantern.”', then: [['ottoline', 'No, child. What would SHE want with a lantern? You felt it yourself. It had a sleeve.']] },
      { text: '“…a ladder.”', then: [['ottoline', 'A ladder? Think, child. What did your hand feel, in my wall? It had a sleeve.']] },
    ]),
    ['hero', '“…a coat. She laid it over the houses, one by one. And every house went dark.”'],
    ['hero', '“And everybody in it slept.”'],
  ],
  thread1: [
    ['@verse1'], [null, 'Deep down in the flame, something turns violet. It’s one thread, as thin as a hair.'],
    ['hollis', '…Slept.'],
    [null, 'He says it slowly, like a man who’s found a key in his pocket, and can’t think which door it’s for.'],
  ],
  tale2: [
    ['hero', '“The coat had a pocket. All the children wanted the corner with the pocket.”'],
    ask('hero', '“Because that was where she kept…”', [
      { text: '“…the dreams.”' },
      { text: '“…the sweets.”', then: [['blott', 'I don’t think so! I looked into it. It was something that you see when your eyes are SHUT.']] },
      { text: '“…the matches.”', then: [['blott', 'No matches! I looked into it! It was something that you see when your eyes are SHUT.']] },
    ]),
    ['hero', '“…the dreams. She shook them out over the beds. She gave the best ones to whoever was sad.”'],
  ],
  thread2: [
    ['@verse2'], [null, 'Another thread, and another. Down in the city, all the hurrying feet have stopped. They’re listening.'],
    ['registrar', 'I used to have one of those. There were three of us in it, and a boat.'],
    [null, 'She looks surprised that she said it.'],
  ],
  tale3: [
    ['hero', '“In the morning she folded up the coat. But she always left everybody one small piece of it.”'],
    ['hero', '“It was to keep them company, until she came back.”'],
    ask('hero', '“And that was…”', [
      { text: '“…their shadow.”' },
      { text: '“…a button.”', then: [['caldis', 'Look down, {name}. Look at my feet. What is it that I have not got?']] },
      { text: '“…a blanket.”', then: [['caldis', 'It went wherever they went. Look at my feet. What is it that I have not got?']] },
    ]),
    ['hero', '“…their shadow.”'],
    ['@listen'], [null, 'The flame bends down towards you, as if it wants to hear the end.'],
    ['hero', '“She put everybody to bed, every night. And nobody ever saw HER sleep.”'],
    ['hero', '“And nobody ever asked.”'],
    [null, 'It’s so quiet that you can hear the rain.'],
    ask('hero', '“So this is from all of us, to the Nightcoat. It’s thirty years late. It’s…”', [{ text: '“…goodnight.”' }]),
  ],
  caught: [
    ['@catch'], [null, 'And the flame goes up. It’s violet and gold, and as tall as a ship, and it’s warm.'],
    ['@ships2'], [null, 'Out on the black water, thirty-one ships turn towards the light.'],
  ],
  shadows: [
    ['@shadows'], [null, 'Then something starts to move, down in the streets. It’s pouring out of the drains and the doorways.'],
    [null, 'It’s shadows. There are thousands of them. They’re running home.'],
    [null, 'They run over the bridges and up the walls, and every one of them finds the right feet.'],
    ['@calshadow'], [null, 'A long, thin one comes up over the edge, and stops in front of Caldis. It looks a bit shy.'],
    ['caldis', '…Hello. I am sorry that I was out.'],
    [null, 'It lies down at his heels, as if it had never been away.'],
    ['@blottyawn'], [null, 'And then Mr. Blott’s face does something very strange.'],
    ['blott', 'Aaaaaaaah. …What was THAT? My whole HEAD opened!'],
    ['caldis', 'It is only a yawn, Mr. Blott. There is no need to be afraid of it. They are just very ca… aaaaah.'],
    ['caldis', '…Catching.'],
    ['@yawn'], [null, 'And then all of Tapersea yawns. Eleven thousand people, all at once. It makes the bells hum.'],
  ],
  asleep: [
    ['@inn'], [null, 'In the Sleepless Arms, Dorrit puts down one thing, and another, and another. Then she puts down Dorrit.'],
    ['@roof'], ['jory', 'I’m not even tired, I could go all night, I could go twice round the whole city, I’ll never st'],
    ['@joryoff'], [null, 'Jory is asleep.'],
    ['@market'], [null, 'In Eel Row, a man falls asleep standing up, in the middle of buying an eel. The eel looks surprised.'],
    ['@top'], ['blott', 'I’ll just… rest my… handbook.'],
    [null, 'He puts his head down on it. It’s the most useful that book has ever been.'],
    ['@calsleeps'], [null, 'Caldis has gone to sleep on Juno’s shoulder. She’s sitting very, very straight, so he won’t wake up.'],
    [null, '“He’s dribbling on my COAT,” she whispers. “If anybody wakes him, I’ll push them off the edge.”'],
  ],
  quiet: [
    ['@dark'], [null, 'And down below, the windows start to go dark. One, and then another, and then a whole street.'],
    ['@nightcoat'], [null, 'It looks as if somebody is laying a coat over the houses.'],
    [null, 'Somebody is.'],
    ['@stars'], [null, 'The rain has stopped. Nobody here has seen the stars for thirty years. There are a lot of them.'],
    ['@hollis2'], ['hollis', 'Somebody has to… somebody ought to stay…'],
    ['@hollisoff'], [null, 'He doesn’t get to the end of it. He’s asleep on his feet, with his hands still round the pole.'],
    ['@ring'], [null, 'Candelhart gets up. He walks over, very softly, and lies down all the way round him, so he can’t fall.'],
    ['ottoline', 'Listen to that. …You can’t hear a thing, can you? Oh, that’s lovely.'],
  ],
  awake: [
    ['@registrar2'], [null, 'Only one person is still awake.'],
    [null, 'The Registrar is standing by her table. She’s looking at the floor, just behind her shoes.'],
    ['@room'], [null, 'She moves over a little, to make room.'],
    ['@waits'], [null, 'She waits for quite a long time. Nothing comes.'],
    ['registrar', 'How very kind that must be.'],
    ['@takes'], [null, 'She picks up the envelope with your name on it.'],
    [null, 'You try to get up. But something has settled on your shoulders. It’s soft, and warm, and very heavy.'],
    [null, 'It feels like a coat.'],
    ['@boat'], [null, 'The last thing you see is a small grey boat, going out, all by itself, towards the storm.'],
  ],
  pageBack: [[null, 'And while you’re asleep, somebody turns the pages of your Ledger, and tucks one back in.']],

  // 11 wend: up by the flame, then down in the square
  dawn: [
    ['@morning'], [null, 'Morning. There are birds. And there’s a long, low, rumbling noise, coming from everywhere at once.'],
    ['juno', 'Is that the storm?'],
    [null, 'It isn’t the storm. It’s a whole city, snoring.'],
    ['@cups'], [null, 'Then you remember. There are three cups on the table. There’s no envelope.'],
    ['juno', 'She TOOK it? She took your PAGE?'],
    ['ottoline', 'I heard a boat go, in the night. I thought I’d dreamed it. I haven’t had a dream for thirty years.'],
    ['caldis', 'Then she must find another lamp. We will write to every Keeper on the coast. Nobody will light it for her.'],
    ['@hollis3'], [null, 'Hollis Varr is still asleep on his feet. Candelhart opens one eye. Then he shuts it again.'],
    ask(null, 'What do you want to do about him?', [
      { text: 'Wake him up.', then: [[null, 'You try. “Five more minutes,” he says. He sounds about six years old.']] },
      { text: 'Leave him a note.', then: [[null, 'You’ve still got one of Posy’s pins. It’s been in your boot since the desert.']] },
    ]),
    ['@note'], [null, 'So you write: “Nobody drowned. Go back to sleep. {name}.” And you pin it on his coat.'],
    ['ottoline', 'I’ll sit with him. You go down to the Sleepless Arms, and see what you’ve done to my city.'],
  ],
  square: [
    ['@square'], [null, 'It’s nearly noon, and the sun’s out. All over the square, people are sitting up and looking at the sky.'],
    [null, 'They look at their feet. They wave. Their shadows wave back.'],
    ['@dorrit'], ['dorrit', 'BEDS! I’ve ordered forty BEDS! And there’s a thing called a PILLOW! Why did nobody TELL me?'],
    ask('dorrit', 'I went down like a sack of potatoes, love. Eleven hours. ELEVEN! And nobody needed me at all!', [
      { text: 'I did tell you.', then: [['dorrit', 'You did. You stood right there, and you told me. I thought you weren’t very well.']] },
      { text: 'Where did you sleep?', then: [['dorrit', 'Under the table, with the mop. It was the best night of my whole life.']] },
    ]),
    ['@pair'], ['caldis', 'Good morning, {name}. I have been told that I can stay with Juno from now on. If she stops hitting me.'],
    ['juno', 'I’m thinking about it.'],
    ['@hit2'], [null, 'She hits him. But not very hard.'],
    ['@bell'], ['blott', 'Number FOUR THOUSAND, ONE HUNDRED AND TWELVE!'],
    [null, 'Mr. Blott has set up a table in the middle of the square. He’s got a bell, and a very big smile.'],
    ask('blott', 'That’s you! I’ve done all the others. Nobody came, so it was quick. How can I help you?', [
      { text: 'I think you already have.', then: [['blott', 'Oh. …Nobody’s ever said that at the window. Excuse me. I’ve got something in both my eyes.']] },
      { text: 'I’d like to complain about a letter.', then: [['blott', 'That’s window two. I’ve GOT a window two! I opened it this morning! It’s this end of the table!']] },
    ]),
    ['@stamp'], [null, 'He stamps your ticket: “SEEN”. Then he tears it in two. He keeps one half, and you keep the other.'],
    ['blott', 'And I’ve thought about her question. “How many nights can you stay awake?” I’ve worked it out. It’s ONE!'],
    ['blott', 'One EACH! There are eleven thousand people in this city. I’ve made a ROTA!'],
    ['blott', 'You tell the Candle one story. Then it’s somebody else’s turn, for thirty years. I can do sums, too.'],
    ['@juno'], [null, 'Everybody cheers. Juno doesn’t. She’s looking at you.'],
    ['juno', 'She’s still got your page, Shipwreck.'],
    ['blott', 'She can’t use it! We’re writing to all the Keepers. There’s only… Well, there’s the eighth lamp.'],
    ['blott', 'It’s called First Light. It’s the oldest one. It’s in the middle of the Long Storm. Nobody can get there.'],
    ['caldis', 'She went out in a very small boat.'],
    ask('juno', 'Nobody’s going to forget you. I won’t LET them. I’ll write you on BOTH my arms.', [
      { text: '“Promise?”', then: [['juno', 'Promise.']] },
      { text: '“You could write it on your boots.”', then: [['juno', 'I’ve ALREADY written it on my boots.']] },
    ]),
    ['dorrit', 'SOUP! Everybody sit! And afterwards we’re all going to have a lie-down. On PURPOSE!'],
  ],
  first: [
    [null, 'Far out, in the middle of the Long Storm, there’s an old, old lighthouse. It’s only on one map.'],
    [null, 'A small woman in grey gloves puts the kettle on. She sets out three cups. She doesn’t know why.'],
    [null, 'Then she opens an envelope, and takes out one page. She reads it, all the way to the end.'],
    [null, '“It’s very good,” she says. There’s nobody there to say it to. “I’m so sorry.”'],
    [null, 'She folds it, once. Then she takes out a match.'],
  ],
};

/* ------------------------------------------------------------------ the five plaques */

/** Cut into the paving, and worn. The name was the first thing to go. */
export const STONES = [
  { text: ['Every evening, somebody tall walked down the street, with a coat over her arm.'] },
  { text: ['She put it over the houses, one by one.', 'And each house went dark, and everybody in it slept.'] },
  { text: ['The children always asked for the corner with the pocket.', 'She kept the dreams in it.'] },
  { text: ['In the morning she folded the coat up. She left everybody one small piece of it, to keep them company.', 'It was their shadow.'] },
  { text: ['Nobody ever saw her sleep.', 'Nobody ever asked.'] },
];

/** The Nightcoat's page in the Ledger, once the Candle has been told (flag `wtell`). Same shape as LULL_BACK in script2.js. */
export const PAGE_BACK = {
  title: 'The Nightcoat',
  sub: 'Who put a city to bed',
  hand: '{name}',
  entry: 'She came down the street in the evening, with a coat over her arm. We said goodnight, thirty years late.',
  lines: ['She put it over the houses, one by one, and everybody slept.', 'There was a pocket in it. She kept the dreams there.', 'In the morning she left everybody a small piece, to keep them company. It was their shadow.', 'Nobody ever saw her sleep. Nobody ever asked.', 'So ask. And say goodnight.'],
};

/* ------------------------------------------------------------------ townsfolk: newest matching set wins, lines take turns */

export const TALK = {
  dorrit: [
    { if: 'wend', says: [
      [['dorrit', 'I had a dream, love! I was a very big fish! Nobody warned me about THAT!']],
      [['dorrit', 'Beds in every room, and all of them full. I shut the door at ten, and I turned the sign round.'], ['dorrit', 'We’re still called the Sleepless Arms. I just think it’s funny now.']],
      [['dorrit', 'I’m down to three things at once. My shadow carries the fourth.']],
    ] },
    { if: 'wtell', says: [[[null, 'Dorrit is asleep, sitting on the floor. She’s snoring louder than all her guests put together.']]] },
    { if: 'wkeeper', says: [
      [['dorrit', 'The Candle’s jumping about tonight. It’s never done that. …It’s only a draught. Isn’t it?']],
      [['dorrit', 'The Registrar went by, with a tea table. She said “good evening” so nicely that I dropped four plates.']],
    ] },
    { if: 'wcal', says: [
      [['dorrit', 'He had the soup! Two months old! He said it was delicious. I’ve never met such a liar. I like him.']],
      [['dorrit', 'They kept him in the DRAIN? I sent them BISCUITS at midwinter! I want those biscuits back.']],
    ] },
    { if: 'wfen', says: [
      [['dorrit', 'My sister moved out to the Reeds. It was too noisy here. She said she couldn’t hear herself… something.']],
      [['dorrit', 'You’ve got mud on you, love. No, don’t wipe it. There’s only more floor underneath.']],
    ] },
    { if: 'woffice', says: [
      [['dorrit', 'You got INTO the Office? What do they do in there? …Paper? With forty chimneys? What’s it all FOR?']],
      [['dorrit', 'The Reedgate’s just north of here, under the Exchange. Take a coat. Everybody ought to have a…'], [null, 'She stops, with her mouth open. Then she shakes her head, and picks something up.']],
    ] },
    { if: 'whook', says: [
      [['dorrit', 'One of those HOOKS? Jory’s aunt won’t go outside any more, you know. Not without a saucepan on.']],
      [['dorrit', 'I shut my eyes for a second this morning. It was only to sneeze. It was so NICE in there.']],
    ] },
    { if: 'wcity', says: [
      [['dorrit', 'Four thousand, one hundred and twelve! That’s a good one. Mine’s number sixty-three. I’ve had it for years.']],
      [['dorrit', 'Jory’s loft is south-west of the square. Look up. If something red goes over, that’s Jory.']],
    ] },
    { if: '', says: [
      [['dorrit', 'The Office of Lights is at the west end. Long, and grey, and no fun. You can’t miss it.']],
      [['dorrit', 'I’m perfectly all right, love. I only cry when I’m washing up. And when I’m not.']],
    ] },
  ],
  jory: [
    { if: 'wend', says: [
      [['jory', 'I fell asleep in the middle of a SENTENCE and when I woke up it was TUESDAY!']],
      [['jory', 'I had a dream, I was going over the roofs, and there weren’t any wires! I just WENT!']],
      [['jory', 'Have you SEEN my shadow? It’s nearly as fast as me! Nearly!']],
    ] },
    { if: 'wtell', says: [
      [[null, 'Jory is asleep in the middle of a step. You move them away from the edge of the roof.']],
      [[null, '“…op,” says Jory, in their sleep. That must be the end of the sentence.']],
    ] },
    { if: 'wkeeper', says: [[['jory', 'I took a message to the harbour, thirty-one ships coming in tonight, and the Candle’s gone all SMALL.']]] },
    { if: 'wcal', says: [
      [['jory', 'He was in the DRAIN? But I wave at it! Every day! I didn’t know there was anybody in there to wave BACK!']],
      [['jory', 'You’ve got to go out by the Eastgate for the Long Candle. No wires out there. It’s all stairs. Sorry.']],
    ] },
    { if: 'woffice', says: [
      [['jory', 'You went IN? You went in and you came OUT? You’re the first one! Can I touch your sleeve?']],
      [['jory', 'The Reedgate? That’s right under the Exchange. Jump off the north side. Use your cloak, though. Use it EARLY.']],
    ] },
    { if: 'wjuno', says: [
      [['jory', 'There’s a wire from the Exchange, going west, it’s long, it’s steep, it’s my favourite thing in the world.']],
      [['jory', 'I’ve got notes in my pocket that say where to put my feet. When you go fast you forget your feet.']],
    ] },
    { if: 'whook', says: [
      [['jory', 'If you stand still up here you start to think. So don’t stand still. That’s what I do.']],
      [['jory', 'The Wire Exchange is the big one, up at the north end. Just keep going UP.']],
    ] },
    { if: 'wcity', says: [[['jory', 'Go on, up the stair, five rings, I’ve got to be in four places, I’ll meet you back here!']]] },
    { if: '', says: [[['jory', 'Can’t stop, can’t stop! …I’ve stopped. What? You want a ticket from the Office first. Everybody does.']]] },
  ],
  blott: [
    { if: 'wend', says: [
      [['blott', 'I’ve shut the register. I wrote “THE END” in it. In INK. Then I had to go and have a little sit-down.']],
      [['blott', 'I’ve been reading the old books. The first lamp of all was lit by three children. Isn’t that nice?'], ['blott', 'It doesn’t say who. The names have been cut out, ever so neatly. With scissors.']],
      [['blott', 'She said that SHE wrote the handbook. But it’s three hundred years old. …I expect she meant another one.']],
      [['blott', 'Four hundred people have signed the rota. My turn’s in March. I’m doing one about a stamp.']],
    ] },
    { if: 'wkeeper', says: [
      [['blott', 'She’s gone up to the Candle, with the tea table. She never goes out. …I think I’ll just look something up.']],
      [['blott', 'I’m on page ninety-one. I’ve never read this fast in my life. There must be SOMETHING.']],
    ] },
    { if: 'woffice', says: [
      [['blott', 'I told her that I was at lunch. She looked at my sandwiches. She said “How nice.” I’ve never been so scared.']],
      [['blott', 'The Reedgate’s open. It’s in the north wall. I’ve never met you before. Good luck!']],
    ] },
    { if: 'wjuno', says: [
      [['blott', 'There’s a girl here, shouting. I’ve given her a number. It’s made it worse. …Oh, is it you? Shh!']],
    ] },
    { if: 'wcity', says: [
      [['blott', 'Number NINE! …No? Number NINE! …I’ll try again tomorrow.']],
      [['blott', 'I said I’ve NEVER heard of Jory Tamm. South-west of the square. That’s where I’ve never heard of them.']],
    ] },
  ],
  finch: [
    { if: 'wend', says: [
      [['finch', 'I wrote to Posy about that envelope. She’s written your name on forty-one notes. She’s wearing all of them.']],
      [['finch', 'Biscuit never forgets anybody, you know. He can’t read. So you can’t cross anybody out of him.']],
      [['finch', 'I said goodnight to the harbour master last night. He said it BACK. Then we both had a bit of a cry.']],
    ] },
    { if: 'wtell', says: [[[null, 'Captain Finch is asleep, next to a coil of rope. Biscuit is asleep, next to Captain Finch.']]] },
    { if: 'wkeeper', says: [[['finch', 'Thirty-one ships, and the light’s nearly gone. I’ve lit every lamp on the Anne. It’s all I’ve got.']]] },
    { if: 'wcal', says: [
      [['finch', 'You FOUND him! Is he thin? He looks thin from here. I’ve got a ham. It’s got his name on it.']],
      [['finch', 'Your name? On a burning list? …I had a list once. I threw it at somebody.']],
    ] },
    { if: 'woffice', says: [[['finch', 'Forty chimneys, and I’ve never once seen them buy any coal. What do you suppose they burn?']]] },
    { if: 'wjuno', says: [[['finch', 'I can see your friend from here, up on that roof. She waved. I think she waved. She might have been shouting.']]] },
    { if: 'whook', says: [[['finch', 'You HANG from it? By your HANDS? Over the STREET? …I’ll stay with the boat.']]] },
    { if: '', says: [
      [['finch', 'Straight up the steps, and keep going north. If you get to a clock that’s covered in wax, that’s the square.']],
      [['finch', 'Biscuit won’t go up the steps. He sniffs at them all, and then he sneezes. He says there’s something missing.']],
    ] },
  ],
  juno: [
    { if: 'wend', says: [
      [['juno', 'I’ve written to the Lioness. “We’ve found out whose candle it is. Come quickly. Bring the lion.”']],
      [['juno', 'He slept till TWO in the afternoon, Shipwreck. I sat there, and I listened to him snore. It was brilliant.']],
      [['juno', 'If she wants to burn your page, she’s got to get past me. And Cal. And the hare. And the crab.'], [null, 'She’s still got the drawing of the crab.']],
    ] },
    { if: 'wtell', says: [[['juno', 'You go on down. I’m going to walk behind Cal, in case he falls asleep again. On the STAIRS.']]] },
    { if: 'wcal', says: [
      [['juno', 'He keeps looking at the door. He’s not going ANYWHERE. I’ve hidden his coat.']],
      [['juno', 'Go to the Candle! We’re right behind you. He’s just slow. He’s so SLOW, Shipwreck. He weighs nothing.']],
    ] },
    { if: 'wjuno', says: [
      [['juno', 'I’m being LOUD, Shipwreck! It’s the PLAN! Get up on that ROOF!']],
      [['juno', 'HELLO! I’VE LOST A BROTHER! HE’S VERY POLITE! …Am I doing it right?']],
    ] },
  ],
  caldis: [
    { if: 'wend', says: [
      [['caldis', 'I have slept in a bed. I had forgotten that they have two sides.']],
      [['caldis', 'For years I thought that the only answer was to put the lamps out. You keep giving me a better one.']],
      [['caldis', 'I trust very few people, {name}. It is a short list. You are on it, and it is not for burning.']],
    ] },
    { if: 'wtell', says: [[['caldis', 'I would like to come down with you. My legs would like to stay here a little longer.']]] },
    { if: 'wcal', says: [
      [['caldis', 'The lady here kept my soup warm for two months. I ate all of it. It was the least that I could do.']],
      [['caldis', 'I lie down, and I shut my eyes, and nothing comes. It is like knocking at an empty house.']],
      [['caldis', 'Halcyr is on the roof. She does not fit in the inn. She did try.']],
    ] },
  ],
  sable: [
    { if: 'wend', says: [
      [['sable', 'I’m putting on a play about the Nightcoat. I shall be playing the coat.']],
      [['sable', 'Nine hours, darling. In a bath, full of cushions. I have never been so well rested or so uncomfortable.']],
    ] },
    { if: 'wtell', says: [[[null, 'Sable is asleep in a very good pose. She must have practised it.']]] },
    { if: '', says: [
      [['sable', 'I’m guarding the prisoners. They’re filling in a form about it. They seem quite happy.']],
      [['sable', 'If anybody asks, I picked that lock. With style. And one hand.']],
    ] },
  ],
  marnie: [
    { if: 'wend', says: [
      [['marnie', 'I still collect things. Lost things. Umbrellas, mostly. Then I take them back. People are ever so surprised.']],
      [['marnie', 'I slept on the rule book. There’s a rule against it. I looked it up, and then I crossed it out.']],
    ] },
    { if: 'wtell', says: [[[null, 'Marnie Sedge is asleep, sitting up. There’s a rule against lying down. She must have checked.']]] },
    { if: '', says: [
      [['marnie', 'I’m writing my report. “I lost.” I can’t think what else to put.']],
      [['marnie', 'The Eastgate’s on the east side of the city. The key sticks. Give it a kick. That’s not in the rules.']],
    ] },
  ],
  silas: [
    { if: 'wend', says: [
      [['silas', 'Slept.'], [null, 'He thinks about it.'], ['silas', 'Good.']],
      [['silas', 'Had a dream. Was in a boat.'], [null, 'He’s in a boat most of the time.']],
      [['silas', 'Got a shadow. Doesn’t say much. I like it.']],
    ] },
    { if: 'wtell', says: [[[null, 'Silas is asleep on his feet, holding on to his pole. He looks just the same, but he’s snoring.']]] },
    { if: 'wcal', says: [
      [['silas', 'That your friend? The thin one?'], ['silas', 'Said thank you to my boat.']],
      [[null, 'You ask him what this whole coast is called.'], ['silas', 'Saltmother Isles.'], [null, 'You ask him who the Saltmother was.'], ['silas', '…Huh.'], [null, 'He’s still thinking about it when you leave.']],
    ] },
    { if: '', says: [
      [['silas', 'Drain. North-east. Mind the soft bits.']],
      [['silas', 'Blue lights, at night. Don’t follow them.'], [null, 'You ask him why not.'], ['silas', 'Did, once.']],
      [['silas', 'Low water, there’s a chapel. West side. Go in and out quick.']],
    ] },
  ],
  ottoline: [
    { if: 'wmet !wboss', says: [[['ottoline', 'He’s dead on his feet, that boy. I can hear it from here. Do him a kindness, and win.']]] },
    { if: 'warrive !wmet', says: [[['ottoline', 'She walks like somebody who’s put something down, and can’t think where. …Go on. It’s only tea.']]] },
    { if: 'wend', says: [
      [['ottoline', 'A baker came up last night, and told it about a loaf. The flame went the colour of crust. I could smell it.']],
      [['ottoline', '“Eleven for the rocks.” I know that tune. It’s older than any lamp. Somebody used to sing it to the storm.'], ['ottoline', 'That’s what the old Keepers said. They didn’t know who. Funny. Somebody ought to have written that down.']],
      [['ottoline', 'I go and feel your hand in the wall, some mornings. It’s still there. You’ve got a very honest thumb.']],
    ] },
    { if: 'wtell', says: [[['ottoline', 'I dreamed that I could see. It was only the kitchen. It was the best kitchen I ever saw.']]] },
  ],
  hollis: [
    { if: '', says: [
      [[null, 'Hollis Varr is asleep on his feet. Your note is still pinned to his coat.'], ['hollis', 'Five more minutes.']],
      [[null, 'He’s smiling. You don’t think he knows. Candelhart opens one eye, and shuts it again.']],
      [['hollis', '…thirty-one. All thirty-one.'], [null, 'He’s got to the end of the counting. He turns his head, and goes on sleeping.']],
    ] },
  ],
  clerk: [
    { if: 'wend', says: [
      [['clerk', 'I had eight hours. I’ve just read my work from last year. It’s all about ducks. I don’t work with ducks.']],
      [['clerk', 'What are you supposed to do after you wake up? Is it just yesterday again? …Oh, it’s a NEW one? Lovely!']],
      [['clerk', 'It keeps doing whatever I do. Look! And it isn’t being rude. It’s being FRIENDLY.']],
    ] },
    { if: 'wtell', says: [
      [[null, 'He’s fast asleep, standing up. You’ve never seen anybody look so comfortable.']],
      [[null, 'He’s snoring very quietly, in an official sort of way.']],
    ] },
    { if: 'wcal', says: [
      [['clerk', 'Is the Candle lower than usual? I’d write a note about it, but my hand keeps writing “please”.']],
      [['clerk', 'I put my letter in the teapot, and I posted my tea. That’s the third time today. It’s always the third time.']],
    ] },
    { if: '', says: [
      [['clerk', 'Good morning! It’s always good morning here. What else would it be?']],
      [['clerk', 'I’ve read this page nine times. It’s a very good page. I think. What was I saying?']],
      [['clerk', 'I’m not crying. It’s just my eyes. They do it by themselves. It’s quite normal. Everybody’s do.']],
    ] },
  ],
};

/** What is said in the older regions once you have been to Tapersea. These come before what those chapters say themselves, and none of them shows until you have sailed. */
export const HOME = {
  isle: {
    oda: [
      { if: 'wend', says: [
        [['oda', 'A whole city that couldn’t sleep! And I complain about the gulls.']],
        [['oda', 'So she’s written a page about you? Then I’ll write one, too. It starts: “{name} came out of the sea.”']],
      ] },
      { if: 'wsail', says: [[['oda', 'Tapersea? In this weather? …Did you eat? You didn’t eat. Sit down.']]] },
    ],
    maro: [
      { if: 'wend', says: [[['maro', 'I got your letter about her. If she brings that page to MY door, I’ll put the kettle on. And lock it.']]] },
      { if: 'wsail', says: [[['maro', 'A candle with three wicks? It was on every letter they ever sent me. I never asked who “they” were.']]] },
    ],
    gran: [{ if: 'wend', says: [[['gran', 'Goodnight, love. …I know it’s the morning. I just like to say it.']]] }],
    kid: [{ if: 'wend', says: [[['kid', 'Did EVERYBODY fall asleep? Even the policemen? Even the PIGEONS?']]] }],
    fisher: [{ if: 'wend', says: [[['fisher', 'Thirty-one ships, all in one night! I’d have brought them a fish. I’d have brought them thirty-one fish.']]] }],
    salvor: [{ if: 'wend', says: [[['salvor', 'A city with no beds, and I’ve got nine mattresses out the back! NOBODY tells me anything!']]] }],
  },
  vitrine: {
    posy: [
      { if: 'wend !wposy', set: 'wposy', says: [
        [['posy', '{name}! Captain Finch told me about the page. So I’ve written you down. Forty-one times. I ran out of coat.'], ['posy', 'This one says “DO NOT FORGET {name}.” This one says “YOU WILL FORGET.” And this one says “ASK THE DOG.”']],
      ] },
      { if: 'wtwin !wsister', set: 'wsister', says: [
        [[null, 'You ask her if she’s ever had a sister.'], ['posy', 'Me? No! I’d have written that down!'], [null, 'She holds out her left hand, as if somebody ought to be holding it. Then she puts it in her pocket.']],
      ] },
      { if: 'wend', says: [
        [['posy', 'I’ve told the lamp all about you. It went the colour of your scarf.']],
        [['posy', 'I read all forty-one of you every night. Then I read them again, in case I skipped one.']],
      ] },
    ],
    noor: [{ if: 'wend', says: [[['noor', 'A cup of water, and eight hours’ sleep. I’ve been saying it for years. There isn’t much it won’t mend.']]] }],
    tully: [{ if: 'wend', says: [[['tully', 'You slid along a ROPE? Over a CITY? How long’s the rope? How big’s the hook? I need some rope!']]] }],
    brack: [{ if: 'wend', says: [[['brack', 'I say goodnight to her as well, now. She likes it. She came in as far as the rudder.']]] }],
    crispin: [{ if: 'wend', says: [[['crispin', 'Eleven thousand people, all wanting a pillow? On the same DAY? …And I was HERE. I need to sit down.']]] }],
  },
};

/* ------------------------------------------------------------------ small dealings */

export const EXTRAS = {
  // the boat, from anywhere to anywhere, once you know the way to Tapersea
  boat: [
    ask('finch', 'The Anne’s ready when you are. Shall we go somewhere?', [
      { text: 'Yes. Show me the chart.', id: 'go', then: [['finch', 'Mind the jam. That isn’t an island.']] },
      { text: 'No, I’m staying here.', id: 'later' },
    ]),
  ],
  // Dorrit
  wheal: [
    ask('dorrit', 'Do your omens want mending, love?', [
      { text: 'Yes, please.', id: 'heal', then: [['dorrit', 'In front of the stove, all of them. Not ON it. I said NOT on it.']] },
      { text: 'Have you got any medicine?', id: 'buy' },
      { text: 'No, we’re fine.', id: 'no' },
    ]),
  ],
  whealed: [['dorrit', 'There! Good as new, and a bit toasted.']],
  dorritDone: [['dorrit', 'And have a bun. No, have two. I’ve been baking since one o’clock. I don’t know which one.']],
  panes4: [['dorrit', 'Is that stormglass? Dad used to make lamp glasses out of it! He’s only upstairs. Give me four.']],
  panes8: [
    ['dorrit', 'Eight! Dad’s hands shake now. But not when there’s glass in them. You ought to see it.'],
    ['dorrit', 'He says that you have to ring these ones softly. I don’t know what he means. I’ve never done anything softly.'],
  ],
  panes12: [
    ['dorrit', 'Twelve! He’s up there humming. I’ve never heard him hum.'],
    ['dorrit', 'He says you’re to have his old wax seal. It was on the first lamp he ever made. Nothing gets through it.'],
  ],
  // Old Mr. Finn, up on his balcony
  finn1: [
    [null, 'Somebody whistles at you. There’s a very old man up there, on the balcony of the inn.'],
    ['finn', 'You’re from outside, aren’t you? Good. Have you got a minute? I’ve lost a word.'],
    ['finn', 'I’m Dorrit’s dad. I had it when I was married. We used it every day. I don’t know where I put it.'],
    ['finn', 'It’s what you say last thing of all, when it gets dark. Then you blow out the lamp.'],
    ask(null, 'You think you know this one.', [
      { text: '“Goodnight?”', then: [
        [null, 'He watches your mouth very carefully.'],
        ['finn', 'No good. I can see you saying something. But there’s nothing in it, by the time it gets up here.'],
      ] },
      { text: '“Goodbye?”', then: [
        ['finn', 'No, no. That’s for when you’re going. This was for when you were staying.'],
        [null, 'You try “goodnight”, too. He shakes his head. It’s as if he can’t hear it at all.'],
      ] },
    ]),
    ['finn', 'Never mind. If it ever turns up, will you come and tell me? I only want to say it once more.'],
  ],
  finnWaits: [['finn', 'Any sign of it? …No. No hurry. I’ll be up.']],
  finnAsleep: [[null, 'The balcony’s empty. You can hear somebody snoring. It’s a very old snore. It’s had a long rest.']],
  finnWord: [
    ['finn', 'I’ve been asleep! In my CHAIR! And I dreamed about my Nell. She had her yellow hat on.'],
    ask('finn', 'She said it to me, in the dream! That word! And then I woke up, and it was gone. What WAS it?', [{ text: '“Goodnight, Mr. Finn.”' }]),
    [null, 'He doesn’t say anything for a moment. His glasses have gone all misty.'],
    ['finn', 'Goodnight. That’s it. That’s the very one.'],
    ['finn', 'We said it every night for nineteen years. Then one night we didn’t. And neither of us knew what was wrong.'],
    [null, 'He looks round, in through the window. There’s a picture in there, of somebody in a hat.'],
    ['finn', 'Goodnight, Nell.'],
    ['finn', '…There. Now, hold out your hands, I’m going to drop something. Don’t tell Dorrit. She thinks I’ve lost it.'],
  ],
  finnAfter: [['finn', 'Goodnight! Goodnight! …I know it’s the middle of the day. I’ve got thirty years to catch up on.']],
  // the eel stall that keeps itself
  stall: [
    [null, 'A stall, with nobody at it. There’s a tin for the money, and a sign.'],
    ask(null, '“Take what you want. Pay the tin. I am round here somewhere. I can’t remember where.”', [
      { text: 'See what there is.', id: 'buy' },
      { text: 'Leave it.', id: 'no' },
    ]),
  ],
  stallDone: [[null, 'You put your money in the tin. Behind you, a voice says “Thank you!” There’s nobody there.']],
  // Number nine: the ticket in the chapel
  nine: [
    [null, 'You give Mr. Blott the wet ticket from the chapel. He looks at the number on it.'],
    ['blott', 'NINE. It’s number NINE! Oh, I’m so HAPPY! How can I help you?'],
    [null, 'Behind you, the whole square claps. You have no idea what to ask for.', 'wend'],
    [null, 'You have no idea what to ask for.', '!wend'],
    ['blott', 'Then have this. It’s from lost property. I’ve had it ready for number nine since my first day.'],
  ],
  // Silas
  silasLift: [
    ask('silas', 'Lift?', [
      { text: 'To the Drain, please.', id: 'drain', then: [['silas', 'Sit.']] },
      { text: 'No, thank you.', id: 'no', then: [['silas', 'Right.']] },
    ]),
  ],
  silasBack: [ask(null, 'Silas’s boat is tied up here. He looks at you, and then he looks at the empty seat.', [
    { text: 'Back to the city, please.', id: 'back', then: [['silas', 'Sit.']] },
    { text: 'Not yet.', id: 'no', then: [['silas', 'Right.']] },
  ])],
  silasAsk: [
    ask('silas', 'Got an omen. Long. Likes a battle.', [
      { text: 'All right.', id: 'fight', then: [['silas', 'Good.']] },
      { text: 'Not now.', id: 'no', then: [['silas', 'Right.']] },
    ]),
  ],
  silasWin: [['silas', 'Huh. Good.'], [null, 'From him, that’s a parade.']],
  silasLoss: [['silas', 'Huh. …Sorry.']],
  // Jory's race
  raceTell: [
    ['jory', 'Want a race? Off the top of the Exchange, all round the roofs, through every ring, back to my loft.'],
    ['jory', 'I do it in {par} seconds. I’ve done it asleep. That’s a new joke, I can do that joke now!', 'wend'],
    ['jory', 'I do it in {par} seconds. That was once. But it COUNTS.', '!wend'],
  ],
  raceAsk: [
    ask('jory', 'So? Shall we? I’ve got a clock!', [
      { text: 'Let’s race!', id: 'go' },
      { text: 'Not now.', id: 'no', then: [['jory', 'All right! There’s a bell on top of the Exchange! Ring it, and I’ll start the clock!']] },
    ]),
  ],
  raceBell: [
    ask(null, 'There’s a bell up here, with a label: “RING FOR RACE. HOLD ON TO YOUR HAT. J. Tamm.”', [
      { text: 'Ring it.', id: 'go' },
      { text: 'Leave it.', id: 'no' },
    ]),
  ],
  raceFirst: [
    ['jory', '{secs} seconds! You BEAT me! Nobody beats me! Do it again! No, don’t! YES, do!'],
    ['jory', 'So you get my lucky glasses! I found them on a chimney. They say “BLOTT” inside. I don’t know why.'],
  ],
  raceBest: [['jory', '{secs} seconds! That’s your best EVER! I’ve got to go and grease my hook!']],
  raceGood: [['jory', '{secs} seconds! Still faster than me! I’m not cross! I’m just going round again!']],
  raceSlow: [['jory', '{secs} seconds! Mine’s {par}! Don’t brake, and don’t land unless you have to! Again?']],
  raceMissed: [['jory', 'You missed {n} of the rings! You can’t just go NEAR them!']],
  raceQuit: [['jory', 'You stopped! Did you land on my aunt? She’s all right, she’s got her saucepan on.']],
  // battles again, for fun
  wjunoRematch: [
    ask('juno', 'Battle me! Cal’s watching, so I’m going to be AMAZING.', [
      { text: 'Let’s go.', id: 'fight' },
      { text: 'Not now.', id: 'no', then: [['juno', 'Fine! Cal, stop smiling!']] },
    ]),
  ],
  wjunoRematchWin: [['juno', 'You weren’t supposed to WIN! Not in front of CAL!'], ['caldis', 'You were very good. Your left foot was asleep. It is that sort of city now.']],
  wjunoRematchLoss: [['juno', 'Did you SEE that? Cal! Did you SEE?'], ['caldis', 'I saw. I am going to write to the crab.']],
  ottolineRematch: [
    ask('ottoline', 'I hear steady boots. Shall we find out if they’re still steady?', [
      { text: 'Let’s battle.', id: 'fight' },
      { text: 'Not now.', id: 'no', then: [['ottoline', 'Suit yourself. I’m not going anywhere. There are too many stairs.']] },
    ]),
  ],
  ottolineRematchWin: [['ottoline', 'Ha! You stamped on that last one. I felt it in my teeth.']],
  ottolineRematchLoss: [['ottoline', 'Beaten by a blind old woman. Don’t worry. I shan’t tell a soul. I’ll tell the Candle.']],
  marnieRematch: [
    ask('marnie', 'I’ve written a new form. It’s for asking somebody to battle. You sign here.', [
      { text: 'Sign it.', id: 'fight', then: [['marnie', 'And here. And here. Thank you. Go.']] },
      { text: 'Not now.', id: 'no', then: [['marnie', 'There’s a form for that, as well.']] },
    ]),
  ],
  marnieRematchWin: [['marnie', 'Lost again. I’ve got a form for it now. I’ve got a whole pad.']],
  marnieRematchLoss: [['marnie', 'I won. I’ll need to print a different form.']],
  blottRematch: [
    ask('blott', 'I’ve got as far as page forty again. Would you… I mean, only if you’ve got time?', [
      { text: 'After you.', id: 'fight', then: [['blott', 'You remembered! Oh, you ARE nice.']] },
      { text: 'Another time.', id: 'no', then: [['blott', 'Of course! I’ll put you down for Thursday.']] },
    ]),
  ],
  blottRematchWin: [['blott', 'Well done, you! I’m going to stamp something.']],
  blottRematchLoss: [['blott', 'I won! And I’m not even sorry! …I’m a bit sorry.']],
  // the first and the last of the five plaques
  firstPlaque: [[null, 'There’s a picture cut into the paving, and some words. They’re so worn that you read them with your fingers.']],
  allPlaques: [
    [null, 'That’s all five. It’s one story, and somebody has walked on it for thirty years without looking down.', '!wtell'],
    [null, 'That’s all five. It’s one story. People walk round it now, instead of over it.', 'wtell'],
  ],
};

/* ------------------------------------------------------------------ things you can look at: the first that matches */

export const LOOKS = {
  officeDoor: [
    { if: 'wend', says: [[null, 'A new sign: “OPEN. ALSO SHUT, FROM TEN AT NIGHT TILL EIGHT IN THE MORNING. WE’RE ASLEEP. P. Blott.”']] },
    { if: '', says: [[null, 'A huge grey door, with no handle. “THE OFFICE OF LIGHTS. PLEASE DO NOT KNOCK. WE ARE NEVER OUT.”']] },
  ],
  officeWindow: [{ if: '', says: [[null, 'The window’s shut. There’s a little card in it: “BACK IN FIVE MINUTES.” It’s very dusty.']] }],
  clock: [
    { if: 'wend', says: [[null, 'Somebody has been at the clock with a butter knife. You can read it now. It’s still wrong. But it’s a start.']] },
    { if: '', says: [[null, 'The clock in the square is covered in wax. Nobody’s cleaned it. Nobody here ever needs to know if it’s late.']] },
  ],
  innSign: [
    { if: 'wend', says: [[null, '“THE SLEEPLESS ARMS.” Under it, in wet paint: “BEDS!” Under that: “Shh.”']] },
    { if: '', says: [[null, '“THE SLEEPLESS ARMS. SOUP, CHAIRS. OMENS MENDED FREE.” Somebody has painted over a word. It might be “BEDS”.']] },
  ],
  // in the Blank Room
  frameTide: [{ if: '', says: [[null, 'This frame’s as wide as a cart. There’s a label on the back: “Brought in the tide. Always on time.”'], [null, 'You know who that was.']] }],
  frameSong: [{ if: '', says: [[null, 'There’s a label on the back: “Sang at weddings. Liked plums.”'], [null, 'That’s all there is left of somebody.']] }],
  frameChild: [{ if: '', says: [[null, 'This one’s hung very low down. The label says: “Small. Cheerful. Always had a boat on a string.”'], [null, 'That doesn’t sound like an omen.']] }],
  frameTwin: [{ if: '', says: [[null, 'This one isn’t quite empty. There’s a girl in it, with sandy curls and odd socks.'], [null, 'She’s holding hands with nobody. …You know those socks.']] }],
  registerAgain: [
    { if: 'wend', says: [[null, 'After the last line, in very large letters, it says “THE END”. There’s a tea stain. It looks like a smile.']] },
    { if: '', says: [[null, 'Pages and pages of gaps. And then you.']] },
  ],
  lamps: [{ if: '', says: [[null, 'A map of the coast, with eight lamps on it. Seven are by the sea.'], [null, 'The eighth is a long way out, in the middle of the Long Storm. It’s called First Light.']] }],
  // elsewhere
  chapel: [
    { if: 'wtell', says: [[null, 'It’s very quiet. The benches are made like beds, with pillows of stone. Now you know why.']] },
    { if: '', says: [[null, 'A chapel, green with weed. The benches are made like beds, with pillows of stone. Nobody would know why.']] },
  ],
  wallHands: [{ if: '', says: [[null, 'Hundreds of hands, in the warm wax. You find your own, and put your hand in it. It still fits.']] }],
  biscuit: [{ if: 'wtell !wend', says: [[null, 'Biscuit is fast asleep. One of his back legs is still running somewhere.']] }, { if: '', says: [[null, 'Biscuit sniffs your hand, all over, as if he’s learning it. Then he bites your bootlace.']] }],
  // while the Registrar waits for you to sit down
  cups: [{ if: '', says: [[null, 'Three old cups. Somebody has scratched a letter under each of them. J. B. H.']] }],
  statue: [{ if: '', says: [[null, 'A tall man in a long black coat. He’s looking at the sea. His lips are moving. He’s counting.']] }],
};

/** What is said over each of the eight chests, in the order of js/tapersea/layout.js: Tallowside, Reedside, the Office, the drowned chapel (with number nine's ticket in it), the dyke, the deep fen,
 *  wheel three, the Candle. What is in them stands in FINDS.three (js/data/items.js). */
export const CHESTS = [
  { line: 'A messenger’s chest. Inside there are nine letters that say “URGENT”. They’re from before you were born.' },
  { line: 'An umbrella, inside an umbrella, inside an umbrella. The last one’s got something wrapped up in it.' },
  { line: 'Lost property. It’s full of alarm clocks, all set for seven, and some very old money.' },
  { line: 'A very wet hymn book, some very good chimes, and a ticket from the Office of Lights. It says 9.' },
  { line: 'Somebody has packed for a journey: tea, a map, and a list that says “1. Tea. 2. Map. 3.”' },
  { line: 'A pair of slippers, quite dry. Somebody must have wondered for years what they were for.' },
  { line: 'Everything that has ever come up in the nets here: a boot, a spoon, and a very small door.' },
  { line: 'A Keeper’s chest, full of candle ends. Each one’s got a name on it. Ottoline never throws anybody away.' },
];

/* ------------------------------------------------------------------ errands, signs and cards */

export const OBJECTIVES = {
  // in the older regions
  wletter: 'Talk to Captain Finch',
  whome: 'Sail back to Tapersea',
  whomeEnd: 'Explore the coast',
  // in Tapersea
  wsail: 'Talk to Captain Finch',
  wland: 'Find the inn on Candle Square',
  wdorrit: 'Take your letter to the Office of Lights',
  wcity: 'Find Jory Tamm, who knows the roofs',
  whook: 'Find Juno, on the highest roof',
  wjuno: 'Get into the Office, by the skylight',
  whall: 'Find out what the Office is hiding',
  wblank: 'Read the big book',
  woffice: 'Go through the Reedgate to the marsh',
  wfen: 'Cross the Low Reeds to the Drain',
  wsable: 'Go into the Drain, and find Caldis',
  wmarnie: 'Go to the man by the wall',
  wcal: 'Climb the Long Candle',
  wkeeper: 'Stand by Ottoline',
  warrive: 'Have tea with the Registrar',
  wmet: 'Get past Hollis Varr',
  wboss: 'Tell the Long Candle a story',
  wtell: 'Go down to the Sleepless Arms',
  wend: 'Explore Tapersea',
};
/** The same errands, with how, where and why. */
export const HOW = {
  wletter: 'She’s by the boat. She has a letter for you, and it’s from whoever owns that candle.',
  whome: 'Captain Finch is by the boat. Chapter three goes on where you left it.',
  whomeEnd: 'You’ve finished all three chapters! Captain Finch can take you anywhere you like.',
  wsail: 'She’s right here, at the bottom of Eelgate Stairs.',
  wland: 'Go up the steps, and north to the square with the big clock. Ask Dorrit Finn, at the Sleepless Arms, about the Office of Lights.',
  wdorrit: 'It’s the long grey building at the west end, with forty chimneys. Ask at the little window for Mr. Blott.',
  wcity: 'The loft is south-west of Candle Square. The only way into the Office is the skylight, so you need to get on the roofs.',
  whook: 'She’s on top of the Wire Exchange, at the north end of the city. Go up to the roofs, and take the wires.',
  wjuno: 'Take the long wire west, from the top of the Wire Exchange to the grey roof with the chimneys. The skylight’s open.',
  whall: 'Go through the archway at the end of the long hall. It’s the only thing in there with no label.',
  wblank: 'It’s on a stand, at the far end of the room with the empty frames.',
  woffice: 'It’s in the north wall, under the Wire Exchange. Caldis is being held in the Drain, out in the marsh. Look for a man with a boat.',
  wfen: 'The Drain is the round brick building in the north-east. Turn the big wheels to move the water. High water lifts the boats into a bridge. Low water shows the paths.',
  wsable: 'The door’s open. There are Office clerks inside, so get your omens ready first.',
  wmarnie: 'He’s on the far side of the pump.',
  wcal: 'Go out by the Eastgate, along the causeway, and up the stair. Tonight they’re going to burn your page. You have to get there first.',
  wkeeper: 'Talk to Ottoline when you’re ready. She mends your omens first. It’s the hardest battle yet.',
  warrive: 'She’s waiting at the little table. She won’t start without you.',
  wmet: 'He’s between you and the Registrar. Ottoline mends your omens, if you need it.',
  wboss: 'The great flame is going out, and thirty-one ships are coming in.',
  wtell: 'It’s on Candle Square. Mind the people. They’re asleep.',
  wend: 'You’ve finished chapter three! Take the wires, race Jory, and find more omens. Captain Finch can take you anywhere.',
};

/** Smaller things somebody has asked for, or that are there to be found. Shown on the story page while `if` holds. */
export const ERRANDS = [
  { id: 'plaques', if: 'wdorrit', count: 'stones', of: 5, text: 'Read the five old paving stones', how: 'They’re set in the streets, nearly worn away. Four are in the city, and one’s in the drowned chapel, out in the marsh. They all tell one story.' },
  { id: 'word', if: 'wfinn !wtell', text: 'Find Old Mr. Finn’s lost word', how: 'It’s the last thing you say when it gets dark. You know it. But something in this city won’t let him hear it.' },
  { id: 'wordBack', if: 'wfinn wend !wword', text: 'Tell Old Mr. Finn his lost word', how: 'He’s on the balcony of the Sleepless Arms. This time, he might hear it.' },
  { id: 'race', if: 'whook !wraceWon', text: 'Beat Jory’s time', how: 'Talk to Jory at the loft, or ring the bell on top of the Wire Exchange.' },
  { id: 'nine', if: 'wnine !wnineDone', text: 'Take ticket number nine to Mr. Blott', how: 'You found it in a chest in the drowned chapel. He’s been calling that number for eleven years.' },
  { id: 'chapel', if: 'wfen !wnine', text: 'Look inside the drowned chapel', how: 'It’s in the west of the Low Reeds. You can only get in when the water’s low.' },
  { id: 'shards', if: 'wdorrit', count: 'shards', of: 12, text: 'Find stormglass shards', how: 'Dorrit’s dad used to make lamp glasses. Take her four, eight or twelve, and see what he makes.' },
];

export const STORY = [
  { if: 'wsail', text: 'A letter came, with a candle with three wicks on it. The Office of Lights, in the city of Tapersea, wanted to thank you in person. You and Juno sailed there with Captain Finch. Cal had gone to look for that same candle.' },
  { if: 'wdorrit', text: 'In Tapersea it always rains, and nobody ever sleeps. They don’t even know what it means. And nobody who lives there has a shadow. Dorrit Finn, at the Sleepless Arms, had seen Cal two months before, on his way to the Office.' },
  { if: 'wcity', text: 'Percival Blott, at the Office window, gave you ticket number 4,112. They were serving number nine. He let slip that there was a skylight on the roof.' },
  { if: 'whook', text: 'Jory Tamm, who runs messages over the roofs, gave you a wire-hook, so that you can slide along the ropes between the houses.' },
  { if: 'wjuno', text: 'On the highest roof, Juno told you that Cal had written to her every Friday. Then the letters stopped, nine Fridays ago. The last one came from Tapersea.' },
  { if: 'woffice', text: 'You got into the Office through the roof. In a room full of empty picture frames there’s a list of everything that has ever been burned. The last name on it is yours. Mr. Blott gave you a sheet of paper with a lost name on it: the Nightcoat. And he told you that Cal was held in the Drain.' },
  { if: 'wfen', text: 'Out in the Low Reeds, Silas Rook showed you how the big wheels move the water up and down.' },
  { if: 'wcal', text: 'Sable was at the Drain already. You beat Marnie Sedge, and Juno found her brother. Cal told you the rest: the Registrar means to burn your page in the Long Candle, and then nobody will ever have heard of you. Marnie gave you the key to the causeway.' },
  { if: 'wkeeper', text: 'Ottoline Reed, the blind Keeper, pressed your hand into the wax beside an old, soft shape like a sleeve. Something was burned here thirty years ago. The whole city has been worn out ever since.' },
  { if: 'wboss', text: 'The Registrar came with tea, and a sum. A story lasts a night, and an omen lasts seven years. “How many nights can you stay awake?” Between you and her stood Hollis Varr, who hadn’t slept for nine years, and Candelhart. You beat them. Then the great flame began to go out.' },
  { if: 'wtell', text: 'You told the Candle about the Nightcoat, who put the city to bed every evening, and you said goodnight to her. The shadows came running home. Then all of Tapersea yawned, and fell asleep. Only the Registrar stayed awake. She took the envelope with your page in it, and went out to sea.' },
  { if: 'wend', text: 'Cal is staying with Juno. Mr. Blott has worked out how many nights each person has to stay awake: one. But the Registrar still has your page, and there is one lamp that nobody can reach. It’s called First Light, and it’s in the middle of the Long Storm.' },
];
export const PEOPLE = [
  { id: 'dorrit', if: 'wdorrit', text: 'Runs the Sleepless Arms, on Candle Square. Always carries four things. Mends your omens for free.' },
  { id: 'finn', if: 'wfinn', text: 'Dorrit’s dad. Used to make lamp glasses. Lives on the balcony of the inn, more or less.' },
  { id: 'blott', if: 'wcity', text: 'Clerk at the Office of Lights. Knows the handbook. Braver than he thinks.' },
  { id: 'jory', if: 'whook', text: 'Fifteen. Runs messages along the wires. Talks as fast as they run.' },
  { id: 'silas', if: 'wfen', text: 'Has a boat in the Low Reeds. Doesn’t say much.' },
  { id: 'marnie', if: 'wmarnie', text: 'Used to collect things for the Office. Gave you the key to the causeway.' },
  { id: 'ottoline', if: 'wkeeper', text: 'Keeper of the Long Candle. Blind. Knows people by their boots, and by their hands.' },
  { id: 'hollis', if: 'wboss', text: 'The Snuffer. A champion who gave back his crown, so that nobody else would drown.' },
  { id: 'registrar', if: 'wboss', text: 'Runs the Office of Lights, and keeps the list. Very polite. Nobody knows her name.' },
];
export const WORDS = [
  { word: 'Healing', if: 'wland', text: 'In Tapersea, Dorrit mends your omens for free, at the Sleepless Arms. In the Vitrine, Noor does. On Gannet’s Rest, Oda does. Look for the green flag on your map.' },
  { word: 'Tapersea', if: 'wsail', text: 'A big city on canals, three days up the coast. It always rained there, and nobody ever slept.' },
  { word: 'The Office of Lights', if: 'wsail', text: 'The people who look after the great lamps. They decide what gets burned.' },
  { word: 'The candle with three wicks', if: 'wsail', text: 'The stamp of the Office of Lights, in Tapersea.' },
  { word: 'Wire-hook', if: 'whook', text: 'An iron hook with a handle. Hang it on a wire, and slide from roof to roof.' },
  { word: 'The register', if: 'woffice', text: 'The list of everything that has been burned in the lamps. The last name on it is yours.' },
  { word: 'Sluice wheels', if: 'wfen', text: 'Big wheels in the Low Reeds. Turn one, and the water goes up or down. High water lifts the boats into a bridge. Low water shows the paths.' },
  { word: 'The Long Candle', if: 'wcal', text: 'The great lamp of Tapersea: a mountain of wax, out in the lagoon.' },
  { word: 'The Nightcoat', if: 'woffice !wtell', text: 'A lost name, on Blott’s sheet of paper. The Long Candle burned her, thirty years ago.' },
  { word: 'The Nightcoat', if: 'wtell', text: 'Every evening she laid her coat over the houses, and everybody slept. In the morning she left each of them a piece of it: their shadow.' },
  { word: 'The Long Storm', if: 'wsail', text: 'A storm far out at sea. It has been there for four hundred years. The great lamps keep it away.' },
  { word: 'Your page', if: 'wcal', text: 'Everything anybody has ever said about you, written on one page. If the Registrar burns it, nobody will remember you.' },
  { word: 'First Light', if: 'wend', text: 'The oldest of the eight lamps. It’s in the middle of the Long Storm, and nobody can get there.' },
];

export const CARDS = {
  wland: { title: 'Tapersea', sub: 'Chapter three' },
  wend: { title: 'End of chapter three', sub: 'A whole city is asleep. One page is missing' },
};
export const TOASTS = {
  shard: 'Stormglass shard, {n} of {of}', stone: 'Old paving stone, {n} of {of}', heal: 'Everyone is mended', salt: '{n} salt', item: '{name} x{n}',
  hook: 'The wire-hook is yours', skylight: 'The skylight is open', reedgate: 'The Reedgate is open', drain: 'The Drain is open', causeway: 'The Eastgate is open. The causeway leads to the Long Candle', ledger: 'The Nightcoat is in your Ledger', ticket: 'Ticket number 4,112', rubbing: 'A lost name: the Nightcoat',
};
