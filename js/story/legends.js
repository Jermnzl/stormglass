// The three great ones that the lamps burned: the Lull (Saltlight), the Tidewife (the Burning Glass), the Nightcoat (the Long Candle).
// You see each of them once from far away, in the chapter that says her name, as tall as the weather and gone in a breath. When the story is over they are home,
// and Oda has cast a bell for each of them. Ring it, and somebody gets up out of the sea.
//
//   const far = legends(t)        once per story, after the teller. Adds the three to the stage (nobody sees them until they are asked for) and the bell of this shore
//   await far.show(id, { x, y, z, ry, size, how })      there it stands, `size` times as big as in a battle; how: 'sink' or 'burn', the way it will go      far.hide(id)
//   ERRANDS                       where the three bells hang, for the story page
import { loadOmens } from '../creatures/index.js';
import { ITEMS } from '../data/items.js';

const IDS = ['lull', 'tidewife', 'nightcoat'], BELL = { isle: 'lull', vitrine: 'tidewife', tapersea: 'nightcoat' }, ask = (text, choices) => ({ who: null, text, choices });
export const ERRANDS = [
  { id: 'lullBell2', omen: 'lull', text: 'Ring Oda’s bell for the Lull', how: 'It hangs at the end of the jetty in Lowbell, looking out to sea. Captain Finch can take you there. Bring some chimes.' },
  { id: 'tidewifeBell', omen: 'tidewife', text: 'Ring Oda’s bell for the Tidewife', how: 'It hangs in the Vitrine, next to Old Brack’s boat. Captain Finch can take you there. Bring some chimes.' },
  { id: 'nightcoatBell', omen: 'nightcoat', text: 'Ring Oda’s bell for the Nightcoat', how: 'It hangs in Tapersea, on the quay where the boat comes in. Captain Finch can take you there. Bring some chimes.' },
];
/** And the four great ones of the story, which Tam wants to hear about: told and fought in Hush (js/story/four.js, monsters), counted in state.four.tales, once for every win. */
const TALE = { id: 'tales', text: 'Tell Tam about the four great ones', of: 4, how: 'Tam is at the pond in Hush, up in the Eye. He wants the VOICES. A story grows: each of them comes back stronger every time you tell it.' };
/** hour: when it comes. size, out, up: how big, how far out over the water and how high its feet are. say: before, chosen words, after; and how the evening may end. */
const MEET = {
  lull: { name: 'the Lull', hour: 20.2, size: 7, out: 74, up: -2.5, music: 'night',
    call: [[null, 'It says “FOR THE LULL” on the bell. You ring it once. Then you count the waves.'], [null, 'Nine. Ten. Eleven.']],
    rise: [[null, 'And the harbour stands up.'], [null, 'It’s as big as a hill, and it’s fast asleep. Eleven green floats go round behind its head, and one gold one.'], ask('It bends down, until you can feel it breathing. Then it opens one eye.', [{ text: '“You carried me home. Thank you.”' }, { text: '“I said your name. I said it twice.”' }, { text: '“Shh. Go back to sleep.”' }]), [null, 'It knows you. It lies down in the shallow water in front of you, very carefully, to see what you’re made of.']],
    caught: [[null, 'It puts its chin on the jetty, right next to your boots, and sighs.'], [null, 'It isn’t as big as a harbour any more. It’s just the right size to come with you.']],
    win: [[null, 'It yawns, and lies down on the sea again. It isn’t cross. It has never been cross in its life.'], [null, 'You can ring the bell again whenever you like.']],
    fled: [[null, 'It waits a little, in case you change your mind. Then the water closes over it, without a sound.']],
    loss: [[null, 'You wake up on the shore. Something small and gentle has put you there. Again.']] },
  tidewife: { name: 'the Tidewife', hour: 18.9, size: 7.4, out: 84, up: -1.5, music: 'vnight',
    call: [[null, 'It says “FOR THE TIDEWIFE” on the bell. You take off your hat. You haven’t got a hat, but you do it anyway.'], [null, '“Good evening, missus,” you say, and you ring it.']],
    rise: [[null, 'First the moon comes up. Then somebody gets up underneath it, and shakes the sea off her arms.'], ask('She looks at you, and at your boots, and at the sand on your boots.', [{ text: '“Sorry about the sand.”' }, { text: '“We waited sixty years for you.”' }, { text: '“Can I help with the washing?”' }]), [null, 'She laughs. It sounds like a hundred buckets. Then she rolls up her sleeves, all eight of them.']],
    caught: [[null, 'She ties a knot in her headscarf, and picks up her buckets. She’s ready to go when you are.'], [null, 'The tide will be fine. She’s left it a note.']],
    win: [[null, 'She wrings herself out, and pats you on the head with something wet.'], [null, 'She has the whole sea to do by morning. You can ring the bell again whenever you like.']],
    fled: [[null, 'She gives you a wave. It’s a real one. It fills both your boots.']],
    loss: [[null, 'You wake up clean. Your clothes are clean too, and folded, and there’s a peg on your nose.']] },
  nightcoat: { name: 'the Nightcoat', hour: 22.5, size: 8.5, out: 66, up: 3, music: 'wtown',
    call: [[null, 'It says “FOR THE NIGHTCOAT” on the bell. You ring it very softly, because people are asleep.'], [null, '“Goodnight,” you say to all of Tapersea.']],
    rise: [[null, 'And somebody opens her coat.'], [null, 'It’s full of stars. There’s a moon on each side of it, and the hem goes over all the roofs at once.'], ask('She holds one finger in front of her mouth. Then she looks down at you.', [{ text: 'Whisper: “Does anybody say goodnight to YOU?”' }, { text: 'Whisper: “I had your coat on my shoulders once.”' }, { text: 'Whisper: “Aren’t you tired?”' }]), [null, 'She thinks about it. Nobody has asked her that in a thousand years. She steps down on to the quay, without a sound.']],
    caught: [[null, 'She folds up the night, and puts it over her arm. Then she yawns. It’s her very first one.'], [null, 'She’ll still do the city every evening. But now she has somewhere to go afterwards.']],
    win: [[null, 'She tucks you in, on the stones, where you’re sitting. It’s the warmest you’ve ever been.'], [null, 'You can ring the bell again whenever you like. Softly.']],
    fled: [[null, 'She bows, and shuts her coat. There’s only the street again, and all the lamps in it.']],
    loss: [[null, 'You wake up in the morning. Your shadow is there already. It has been waiting for you.']] },
};
/** Where the bells hang: the end of the jetty at Lowbell; on the sand by Old Brack's boat; the landing stage at Tapersea, turned round to face the city. sit: where somebody who comes along sits down; eye: from which side you see that. side -1: she gets up seen from the left of the bell (on the right there is a red boat). */
const AT = { isle: { x: -93.1, y: 1.6, z: 68.4, ry: 0.3, sit: { x: -94.8, y: 0.35, z: 71.4 }, eye: 1, side: -1 }, vitrine: { x: -96.9, y: 1.5, z: 10, ry: -Math.PI / 2, sit: { x: -94, y: 1.5, z: 12 }, eye: -1 }, tapersea: { x: -5.4, y: 0.9, z: 78, ry: Math.PI + 0.1, sit: { x: -7, y: 0.9, z: 75.4 }, eye: -1 } };
const NO_CHIMES = [[null, 'You feel in your pockets. You haven’t got a single chime.'], ask('Without a chime you can only say hello.', [{ text: 'Say hello', id: 'go' }, { text: 'Come back with chimes', id: 'later' }])];

export function legends(t) {
  const { G, flag } = t, on = {}, how = {}, mine = (id) => !!G.state.caught?.[id], tell = () => { t.moved(); G.bus.emit('story:refresh'); };
  // from the day the story has said her name, her page is in the Ledger: also for a journey that was past it before there were any pictures of her
  const known = () => { for (const [id, f] of [['lull', 'vtell'], ['tidewife', 'vend'], ['nightcoat', 'wtell']]) if (flag(f)) (G.state.seen ||= {})[id] = true; };
  for (const id of IDS) t.add({ id: id + 'Far', kind: 'omen', omen: id, giant: true, fixed: true, exit: 'giant', how: () => how[id], radius: 0, prompt: null, at: () => on[id], visible: () => !!on[id] });
  const show = async (id, p) => { try { await loadOmens([id]); } catch { return false; } how[id] = p.how || 'sink'; on[id] = p; tell(); G.audio?.cry?.(id); return true; }, hide = (id, now) => { if (!on[id]) return; if (now) how[id] = 'now'; on[id] = null; tell(); };
  known();

  /* ---------------------------------------------------------------- the bell of this shore */
  const id = BELL[t.book.region], M = MEET[id];
  if (M) {
    const place = () => AT[t.book.region];
    const meet = async () => {
      if (!Object.keys(G.state.bag || {}).some((k) => ITEMS[k]?.kind === 'chime' && G.state.bag[k] > 0) && (await t.say(NO_CHIMES)) !== 'go') return;
      const { ui, hush, say, sfx } = t, b = place(), s = Math.sin(b.ry), c = Math.cos(b.ry), tall = (G.camera?.aspect || 1.6) < 1, side = 1.6 * (b.side || 1), was = G.state.time;
      await loadOmens([id]).catch(() => 0); sfx('bell'); await say(M.call); await hush(); await ui().fade(1, 0.8);
      const you = { x: b.x + 1.7 * c, z: b.z - 1.7 * s }; you.y = b.y; G.movePlayer?.(you, b.ry); t.setTime(M.hour); t.setWeather('clear', true); t.music(null); G.player.gaze = null;
      const at = { x: b.x + s * M.out, y: b.y + M.up, z: b.z + c * M.out, ry: b.ry + Math.PI, size: M.size }, high = at.y + 5.6 * M.size * (tall ? 0.36 : 0.42);
      t.shot({ x: at.x, y: high, z: at.z }, { x: b.x - s * (tall ? 9 : 7) - c * side, y: b.y + 1.5, z: b.z - c * (tall ? 9 : 7) + s * side }, 0, true); await ui().fade(0, 1); await ui().wait?.(0.5);
      sfx('wave', { vol: 1 }); G.bus.emit('shake', { amount: 0.35, secs: 2.6 }); await show(id, { ...at, ...(id !== 'nightcoat' && { rise: 6, sea: b.y - 1.2 }) }); t.music(M.music); G.player.gaze = { x: at.x, y: at.y + 30, z: at.z }; await ui().wait?.(id === 'nightcoat' ? 3.4 : 7);
      await say(M.rise); await hush(); await ui().fade(1, 0.6); hide(id, true); await ui().wait?.(0.2);
      const r = await t.battle('x' + id); G.player.gaze = null; if (r === 'loss') { await ui().fade(1, 0.5); await t.heal(); t.setTime(7.5); await ui().fade(0, 0.8); } else if (r !== 'caught') await ui().fade(0, 0.5);
      if (r === 'caught') { // and there it sits, as big as a cart horse, between you and the water
        t.music('hend'); sfx('bells'); const p = b.sit, a = Math.atan2(p.x - you.x, p.z - you.z), far = (tall ? 6.4 : 4.8) * b.eye; G.movePlayer?.(you, a); await show(id, { ...p, ry: a + Math.PI * 0.88 * b.eye, size: 0.5 }); const k = tall ? 0.78 : 0.5; t.shot({ x: you.x + (p.x - you.x) * k, y: b.y + (tall ? 0.7 : 1), z: you.z + (p.z - you.z) * k }, { x: you.x + Math.cos(a) * far, y: b.y + 2.1, z: you.z - Math.sin(a) * far }, 0, true); await ui().fade(0, 0.7);
      }
      await say(M[r] || M.win); await hush(); if (on[id]) { await ui().fade(1, 0.4); hide(id, true); await G.cutscene?.(null); await ui().fade(0, 0.5); } if (r !== 'loss') t.setTime(was); t.music(G.region.song?.('', G.state.time, flag) || null);
    };
    t.add({ id: id + 'Call', kind: 'bell', prompt: 'Ring the bell', radius: 2.4, at: place, visible: () => !!flag('hend'), marker: () => (mine(id) ? null : 'errand'), act: () => (mine(id) ? t.say([[null, `It rings, a long way out over the water. But ${M.name} is with you now.`]]) : meet()) });
  }
  return { show, hide, known, errands: () => (flag('hend') ? [...ERRANDS.filter((e) => !mine(e.omen)), { ...TALE, n: new Set(G.state.four?.tales).size }].filter((e) => !e.of || e.n < e.of) : []) };
}
