// What people do while the line about it is read out. [the line, who, what]: read, write (on the arm), give (hold something out), bow, shake (the head), wipe (a sleeve across the eyes), laugh, letter (read, with the paper in the hands), holding, reach (out of a coat), point. After a colon: what is in the hand (envelope, ticket, stamp).
// The poses are laid over standing or sitting: js/humans/manners3.js. A chapter's own acting (acting*.js) comes first; this is for the lines that would otherwise say one thing and show another.
export const GESTURES = [
  // chapter one
  [/^You tell him about the Lull\. He shakes/, 'maro', 'shake'], [/^She reads it three times/, 'oda', 'letter'], [/^You do\. It takes four tries\. She writes/, 'juno', 'write'],
  // chapter two
  [/^It takes her four tries\. She writes/, 'juno', 'write'], [/^She gives you a cup of water/, 'noor', 'give'], [/^She writes something down, pins/, 'posy', 'write'], [/^She gives you a small mirror/, 'posy', 'give'], [/^She laughs\. It.s a warm/, 'rhona', 'laugh'], [/^She reads it slowly, with one inky/, 'posy', 'letter'], [/^She turns it over, and writes/, 'posy', 'write'],
  // chapter three
  [/^It.s a grey envelope\. There|^You know that stamp\. It was on/, 'finch', 'give:envelope'], [/^You don.t know who they are\. But/, 'hero', 'holding:envelope'], [/^It.s very good paper\. It|^“Dear .*The Office of Lights|^“You lit two lamps, and/, 'hero', 'letter'],
  [/^You show her the grey envelope/, 'hero', 'give:envelope'], [/^It.s 4,113/, 'juno', 'give:ticket'], [/^It.s Mr\. Blott\. He.s holding a rubber/, 'blott', 'point:stamp'], [/^He looks at the book, and then at you\. He puts/, 'blott', 'bow'], [/^It.s a very short list\. “Tarrow/, 'blott', 'letter'],
  [/^You read her the name on the big sheet/, 'hero', 'letter'], [/^She picks up the envelope/, 'registrar', 'letter:envelope'], [/^He stamps your ticket: “SEEN”/, 'blott', 'give:ticket'], [/^So you write: “Nobody drowned/, 'hero', 'write'],
  [/^He gives you a ticket/, 'blott', 'give:ticket'], [/^She.s wiping her face/, 'juno', 'wipe'], [/^She takes out a piece of paper, and reads/, 'marnie', 'letter'], [/^She stops, with her mouth open/, 'dorrit', 'shake'],
  // chapter four
  [/^But she pulls up her sleeve/, 'juno', 'read'], [/^She reads it again\. Then/, 'juno', 'read'], [/^You put your page on the desk\. She reads/, 'registrar', 'letter'], [/^She holds out a note/, 'posy', 'give'], [/^She.s crying, and she.s absolutely/, 'juno', 'wipe'], [/^She holds out her left hand/, 'registrar', 'give'], [/^You do the ROAR|^You put both hands up for antlers/, 'hero', 'antlers'], [/^You take a deep breath, and you do the VOICE/, 'hero', 'point'],
  // before a battle (js/data/foes.js, intro)
  [/^Juno wipes the rain/, 'juno', 'wipe'], [/^Sable bows to/, 'sable', 'bow'], [/^Posy reads the note/, 'posy', 'letter'], [/^Rhona (Harrow )?laughs/, 'rhona', 'laugh'], [/^Percival Blott finds the page/, 'blott', 'letter'], [/^Marnie Sedge, officer/, 'marnie', 'idle'], [/^(Caldis does not|Maro (sets|looks)|Silas|Ottoline|Hollis|Blott leaves|The Registrar moves|Caldis has a clean)/, '', 'idle'],
];
export const gestureFor = (text) => GESTURES.find(([re]) => re.test(text || '')) || null;
/** Somebody does it, sitting down if they are. Returns how to stop, or null. */
export function gesture(actor, what) {
  const [does, held] = what.split(':'), was = actor?.cur?.name, clip = ({ sit: 'sit', chair: 'chair' }[was] || '') + does; if (!actor || !actor.anims?.[clip] || /sleep|cell|defeat/.test(was)) return null;
  actor.held = held || null; actor.busy = true; actor.play(clip); return () => { actor.held = null; actor.busy = false; if (actor.cur?.name === clip) actor.play(clip === does ? 'idle' : was); };
}
