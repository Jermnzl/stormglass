// What people do while the line about it is read out. [the line, who, what]: read, write (on the arm), give (hold something out), bow, shake (the head), wipe (a sleeve across the eyes), laugh, letter (read, with the paper in the hands), holding, reach (out of a coat), point.
// The poses are laid over standing or sitting: js/humans/manners3.js. A chapter's own acting (acting*.js) comes first; this is for the lines that would otherwise say one thing and show another.
export const GESTURES = [
  // chapter one
  [/^You tell him about the Lull\. He shakes/, 'maro', 'shake'], [/^She reads it three times/, 'oda', 'letter'], [/^You do\. It takes four tries\. She writes/, 'juno', 'write'],
  // chapter two
  [/^It takes her four tries\. She writes/, 'juno', 'write'], [/^She gives you a cup of water/, 'noor', 'give'], [/^She writes something down, pins/, 'posy', 'write'], [/^She gives you a small mirror/, 'posy', 'give'], [/^She laughs\. It.s a warm/, 'rhona', 'laugh'], [/^She reads it slowly, with one inky/, 'posy', 'letter'], [/^She turns it over, and writes/, 'posy', 'write'],
  // chapter three
  [/^He gives you a ticket/, 'blott', 'give'], [/^She.s wiping her face/, 'juno', 'wipe'], [/^She takes out a piece of paper, and reads/, 'marnie', 'letter'], [/^Marnie Sedge is holding out a key/, 'marnie', 'give'], [/^She stops, with her mouth open/, 'dorrit', 'shake'],
  // chapter four
  [/^But she pulls up her sleeve/, 'juno', 'read'], [/^She reads it again\. Then/, 'juno', 'read'], [/^You put your page on the desk\. She reads/, 'registrar', 'letter'], [/^She holds out a note/, 'posy', 'give'], [/^She.s crying, and she.s absolutely/, 'juno', 'wipe'], [/^She holds out her left hand/, 'registrar', 'give'],
  // before a battle (js/data/foes.js, intro)
  [/^Juno wipes the rain/, 'juno', 'wipe'], [/^Sable bows to/, 'sable', 'bow'], [/^Posy reads the note/, 'posy', 'letter'], [/^Rhona (Harrow )?laughs/, 'rhona', 'laugh'], [/^Percival Blott finds the page/, 'blott', 'letter'], [/^Marnie Sedge, officer/, 'marnie', 'idle'], [/^(Caldis does not|Maro (sets|looks)|Silas|Ottoline|Hollis|Blott leaves|The Registrar moves|Caldis has a clean)/, '', 'idle'],
];
export const gestureFor = (text) => GESTURES.find(([re]) => re.test(text || '')) || null;
/** Somebody does it, sitting down if they are. Returns how to stop, or null. */
export function gesture(actor, what) {
  const was = actor?.cur?.name, clip = ({ sit: 'sit', chair: 'chair' }[was] || '') + what; if (!actor || !actor.anims?.[clip] || /sleep|cell|defeat/.test(was)) return null;
  actor.play(clip); return () => { if (actor.cur?.name === clip) actor.play(clip === what ? 'idle' : was); };
}
