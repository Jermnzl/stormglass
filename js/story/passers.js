// People who only happen to live there. Nobody needs them for anything: they go about their day (js/core/folk.js), and now and then you hear a bit of it.
// Each group: at [x, z, y?] and r, where they are at home; who [body, look]; when: only then; greet: said to you as you come by; pairs: said to each other, first one, then the other; after [flag, greet, pairs]: said from then on instead.
// Nothing here gives anything away, and nothing here may be needed: whoever plays without reading a word of it has missed only the weather.
import { free } from '../core/ways.js';

export const PASSERS = {
  isle: [
    { at: [-91, 21], r: 15, who: [['drover', 'A'], ['wayfarer', 'A'], ['drover', 'C'], ['pupil', 'B'], ['wayfarer', 'C'], ['pupil', 'A']],
      greet: ['Morning. If it is morning.', 'Mind the wet bit.', 'That’s a big coat for a small person.', 'You’re one of Oda’s, aren’t you?', 'A gull’s gone off with my hat.', 'Lovely day. It won’t last.'],
      pairs: [['Did you hear a bell?', 'There’s ALWAYS a bell.'], ['I’ve lost my left boot.', 'You’re wearing it.'], ['Fish again tonight.', 'It’s an island, love.'], ['What does that cloud look like?', 'Rain.'], ['He says he saw a wave as big as a church.', 'He says that about puddles.'], ['Is the kettle on?', 'It’s been on since Tuesday.']] },
    { at: [-88, 58, 1.6], r: 7, who: [['drover', 'B']], greet: ['They’re not biting.', 'Stand still. You’re scaring the bucket.'], pairs: [] },
  ],
  vitrine: [
    { at: [-74, -3], r: 16, when: (f) => f('vland'), who: [['drover', 'B'], ['wayfarer', 'D'], ['drover', 'A'], ['wayfarer', 'B'], ['pupil', 'C'], ['drover', 'C']],
      greet: ['Shake your boots out. Always.', 'It used to be a sea, you know.', 'Don’t lick the wall. Everybody tries it once.', 'Is it hot, or is it me?', 'If you find a blue bit, it’s mine.'],
      pairs: [['I can see my house from here.', 'You’re standing in it.'], ['It rained in my gran’s day.', 'Your gran made things up.'], ['Did you shut the porthole?', 'Which one? We live in a SHIP.'], ['There’s sand in my tea.', 'That’s the sugar.'], ['What time is it?', 'Hot.']] },
  ],
  tapersea: [
    { at: [-9, 34], r: 15, when: (f) => f('wland'), who: [['wayfarer', 'C'], ['drover', 'C'], ['wayfarer', 'A'], ['drover', 'A'], ['pupil', 'A'], ['wayfarer', 'B']],
      greet: ['Is it Tuesday? I’ve got to be somewhere on a Tuesday.', 'Don’t lean on that. It’s wax.', 'The queue starts over there. I think.', 'Got a light?', 'Keep left. No, the other left.'],
      pairs: [['I’ve filled in the form.', 'There’s another form.'], ['What are you queueing for?', 'I was hoping that you’d know.'], ['Is that rain?', 'It’s the canal, going up.'], ['That’s a lot of chimneys.', 'Somebody went in to count them. He’s still in there.'], ['My candle’s gone out.', 'It does that. It’s got friends.']] },
    { at: [25, 40], r: 9, when: (f) => f('wland'), who: [['drover', 'B'], ['wayfarer', 'D']], greet: ['Eels! Fresh eels! Fresh-ish.', 'You’re not from the Office, are you?'], pairs: [['Two eels, please.', 'They only come in ones. They don’t get on.'], ['Are those fresh?', 'They were very polite this morning.']] },
  ],
  eye: [
    { at: [-4, 52, 8], r: 14, when: (f) => f('hland') && (!f('hship') || f('hend')), who: [['wayfarer', 'B'], ['drover', 'A'], ['pupil', 'C'], ['wayfarer', 'D']],
      greet: ['Mind the edge. It’s further than it looks.', 'We don’t shout here. It carries.', 'You get used to the clouds being underneath.', 'If you drop something, it’s gone.'],
      pairs: [['I dropped a spoon on Monday.', 'It’ll be nearly there by now.'], ['It’s windy.', 'It’s always windy.'], ['Did you hear that?', 'No. That’s what I like about it.'], ['My hat’s blown off.', 'Somebody down there’s got four of yours.']] },
  ],
  rime: [
    { at: [-64, 56, 3.2], r: 9, when: (f) => f('rnight') && !(f('rclem') && !f('rend')), who: [['rimer', 'C'], ['rimer', 'D'], ['rimer', 'A']],
      greet: ['Shut the door! Oh. We’re outside.', 'Are those your WARM socks?', 'Don’t stand still. You’ll stick.', 'Have you had soup?'],
      pairs: [['It’s warmer than yesterday.', 'Your beard broke yesterday.'], ['I’ve knitted you a scarf.', 'This is a blanket.'], ['Is there any soup?', 'There’s ALWAYS soup.'], ['I slipped on the rink.', 'We heard.']] },
    { at: [66, -46], r: 11, when: (f) => f('rtown') && !(f('rclem') && !f('rend')), who: [['rimer', 'B'], ['wayfarer', 'C'], ['rimer', 'D'], ['wayfarer', 'A']],
      greet: ['Is my hat straight? It cost a lot.', 'I used to know a good story about this street.', 'Don’t touch that. It’s gold. Everything’s gold.'],
      pairs: [['What did you buy?', 'I don’t know. It’s gold.'], ['I had a brother, I think.', 'That’s me.'], ['Is this my house?', 'It’s the bank.']] },
  ],
  everleaf: [
    { at: [-70, 20, 24.5], r: 8, when: (f) => f('fstay') && !(f('ffar') && !f('ffall')) && !(f('ftea') && !f('fend')), who: [['stayer', 'C'], ['wayfarer', 'B'], ['stayer', 'D']],
      greet: ['Oh, you’re not going, are you?', 'Have another bun. Have two.', 'I was just leaving. On Thursday.', 'Careful, that step’s new.'],
      pairs: [['Well, I’d better be going.', 'You said that at breakfast.'], ['Mind the leaves.', 'WHICH leaves?'], ['It’s higher than yesterday.', 'It’s always higher than yesterday.'], ['My slippers fell off the edge.', 'They’ll be back. Everybody comes back.']], after: ['ffall', ['Goodbye! …That’s a lovely word.', 'It’s all come down! Isn’t it grand?'], [['Well, I’d better be going.', 'Goodbye, then. …Ooh.'], ['I’ve swept the deck.', 'You’ll have to do it again. Isn’t it LOVELY?']]] },
    { at: [60, 60], r: 13, when: (f) => f('fmarket') && !(f('ffar') && !f('ffall')), who: [['underer', 'B'], ['drover', 'C'], ['underer', 'D'], ['wayfarer', 'C']],
      greet: ['Keep your hand on your pockets.', 'Is it always dark, or is it late?', 'Mind the soup.'], pairs: [['How much is the lamp?', 'It isn’t a lamp. It’s a mushroom.'], ['It says one careful owner.', 'It doesn’t say which one was careful.'], ['I’ll give you two buttons for it.', 'It IS two buttons.']] },
  ],
  downwater: [
    { at: [-66, 52], r: 13, when: (f) => f('dland'), who: [['plumber', 'C'], ['plumber', 'A'], ['plumber', 'D'], ['plumber', 'B']],
      greet: ['No, no. I’m fine.', 'I’m not stuck. I like it here.', 'Is your helmet on straight?'], pairs: [['Do you need a hand?', 'No, no. I’m fine.'], ['There’s a crab on your head.', 'I know. He’s fine, too.'], ['What’s the weather like up there?', 'Dry, they say.'], ['I’ve had this rope since Monday.', 'What’s on the other end?']],
      after: ['dhelp', ['Could you pull this strap? Thank you!', 'I asked somebody the time today. It was WONDERFUL.'], [['Could you help me with this?', 'YES. I’ve been waiting for years.'], ['There’s a crab on my head.', 'Shall I take him?']]] },
    { at: [79, 36], r: 8, when: (f) => f('dcost'), who: [['coster', 'D'], ['coster', 'B']], greet: ['Staff only. Oh, you ARE staff.', 'It’s all for sale. Don’t ask what it is.'], pairs: [['What does this do?', 'It goes at the back.'], ['Where did you find that?', 'Under this.']] },
  ],
  mint: [
    { at: [4, 56, 60], r: 17, full: true /* the square is full as it is: on a telephone only one of them comes */, when: (f) => f('mcertain') && !(f('msterling') && !f('mend')), who: [['certain', 'A'], ['certain', 'C'], ['certain', 'B'], ['certain', 'D'], ['wayfarer', 'C']],
      greet: ['Yes, of course!', 'What a lovely coat! Is it for sale?', 'After you! No, after YOU!', 'Would you mind if I said good morning?'], pairs: [['Would you hold my umbrella?', 'Yes, of course. I’ve got nine.'], ['Do you like my hat?', 'Yes, of course.'], ['Is this the queue?', 'Yes, of course. …What for?'], ['Could you look after my piano?', 'Yes, of course.']],
      after: ['mend', ['No! …Oh, that’s better.', 'I’m not going anywhere today. I said so.'], [['Would you hold my umbrella?', 'No. …Ooh. Ask me again.'], ['Do you like my hat?', 'No. …I like YOU.']]] },
  ],
  applause: [
    { at: [0, 81, 34], r: 15, full: true, when: (f) => f('kfirst'), who: [['winner', 'C'], ['winner', 'A'], ['winner', 'B'], ['winner', 'D']],
      greet: ['Congratulations! …What on?', 'I won at breakfast. You should’ve seen me.', 'I’m Number One. So’s she. So’s he.', 'Have you got your cup for today?', 'Is that the applause? I must bow.'],
      pairs: [['I won!', 'So did I!'], ['What did you win at?', 'Standing here.'], ['Lovely hat.', 'It’s a cup.'], ['Shall we race to the statue?', 'Let’s not. Let’s say that we did.'], ['You look tired.', 'I look FIRST.']],
      after: ['kend', ['I lost at skittles! Ask me about it!', 'I came ninth. There were nine of us. LOVELY.', 'Good morning! I’m Number Four!'], [['Well done!', 'You, too!'], ['I lost.', 'Even so.'], ['Shall we race to the statue?', 'Go on, then! …Oh, well done!'], ['What’s that on your head?', 'Nothing! Isn’t it LIGHT?']]] },
    { at: [-97, 101, 1.6], r: 11, when: (f) => f('kran'), who: [['alsoran', 'A'], ['alsoran', 'C'], ['alsoran', 'B']],
      greet: ['Nearly!', 'Take your shoes off. It’s that sort of a beach.', 'Seventh. I’m not complaining. It was a good seventh.', 'Is it soup time yet?'],
      pairs: [['What did you come?', 'Late.'], ['Is the water warm?', 'It’s been warm for a thousand years.'], ['I had a stitch.', 'It’s always the stitch.'], ['Were you close?', 'I could hear them clapping.'], ['Same again next year?', 'Same again next year.']],
      after: ['kend', ['They’ve been DOWN here! They wanted to know how it’s done!', 'I said “well done” to somebody, and she cried on my towel.', 'Is it soup time yet?'], [['Who’s that in the bath?', 'He’s a champion. He’s ever so bad at floating.'], ['Did you see the dog?', 'I didn’t LOOK for him. I just sat down.'], ['What did you come?', 'Second! And nobody minded!']]] },
  ],
};

/** They count as people of the land: js/story/teller.js puts them on the list with everybody else. */
export function passers(t) {
  const { G, flag, add } = t, had = [];
  for (const [g, q] of (PASSERS[G.state?.region || 'isle'] || []).entries()) for (const [i, [human, look]] of q.who.entries()) {
    let home = null, off = false; const said = () => (q.after && flag(q.after[0]) ? q.after : null);
    /** A free spot of his own, the same one every time. */
    const at = () => { if (home || !G.world?.resolve || !G.player) return home; const base = q.at[2] ?? G.world.heightAt(q.at[0], q.at[1]); for (let k = 0; k < 40 && !home; k++) { const a = (i * 2.399 + g + k * 1.7) % 6.283, d = q.r * Math.sqrt((i + 0.6 + (k % 7) * 0.37) / (q.who.length + 2)), x = q.at[0] + Math.sin(a) * Math.min(d, q.r), z = q.at[1] + Math.cos(a) * Math.min(d, q.r), y = q.at[2] ?? G.world.heightAt(x, z), o = free(G.world, { x, y, z }, { r: 0.6 }); if (Math.abs(o - y) < 0.7 && Math.abs(o - base) < 4.5 && !had.some((p) => Math.hypot(p.x - x, p.z - z) < 2.2) && !t.entities.some((e) => e.kind !== 'trigger' && !e.passer && e.prompt && e.pos && Math.hypot(e.pos.x - x, e.pos.z - z) < 2)) { home = { x, y: o, z, ry: a + i }; had.push(home); } } return home; };
    add({ id: `pass${g}${i}`, kind: 'npc', human, look, anim: 'idle', prompt: null, radius: 0, passer: true, roam: Math.min(9, q.r * 0.8), at, face: () => null, greet: () => said()?.[1] || q.greet, pairs: () => said()?.[2] || q.pairs,
      // A scene that has once gone to black has the place to itself. On a small telephone every other one of them stays at home
      visible() { if (!t.talking()) off = false; else if ((G.ui?.dark ?? 0) > 0.6) off = true; return !off && !(G.quality === 'low' ? i > 0 : G.quality !== 'high' && (q.full ? i > 0 : i % 2)) && (!q.when || q.when(flag)) && !!at() && Math.hypot(home.x - G.player.pos.x, home.z - G.player.pos.z) < 62; } });
  }
}
