// Everything that is heard in the Downwater (chapter seven). The one list of what can be asked for:
//
// MUSIC   dtown (Plumb) | ddeep (the open sea bed) | dcost (Sunk Cost) | dhold (the Holds) | dkeeper (Haddow, Ballast) | dchase | dboss | dhelp | dend
//   dhelp is the heart of it: nothing; one note; everybody. It goes at the pace of the scene:
//     sfx('dhelp')       Juno says it: one note, in the silence. (Before that: music(null), ambience(null); or music('dhelp'), which is silence too, for as long as it takes, and the air is silent with it.)
//     music('dhelp')     after the word, when the first mitten takes the chain: one low voice answers; and a little later, or at the first sfx('heave'), everybody. A bar is two seconds, and they all pull on the first beat of it (the clip `haul`). It goes round until
//     sfx('anchor_out')  the anchor comes out, and the song gets to its end (16 s); then it quietly goes home by itself
//   After `dhelp` the open sea bed has its answer (ddeep2) and Plumb says yes (dtown2): that comes by itself.
// AIR     ambience('downwater') looks after itself: place, hour, weather, and whether you are in the dry. Whatever is not music is a little muffled while you are in the water (js/audio/index.js, muffle)
//
// SOUNDS  sfx(id, { pos, vol, pitch, n })
//   water       jump_water  kick_water  current_on  current_off  (js/core/player.js asks for them)  surface_up (up through the floor of a bell)  surface_down  helmet_on  helmet_off  bubble_on  bubble_pop  step_deep  step_iron
//   the Holds   hold_wheel  hold_fill  hold_drain (1.6 s)  hatch_open  hatch_shut  lamp_dry (n)  lamp_drown  crate_up  crate_down  hold_done
//   by two      wheel_two (a wheel in twos, one push)  chest_two (and it opens)  lift_bell  lift_up (4 s)  lift_stop
//   the pump    pump_stop (nobody pedals)  needle (one tick of it going down)  pump_on          the pedalling itself is loop('pump')
//   jars        jar_ask (n: somebody starts to ask, and does not; six people)  jar_mum ("TARROW, W. One. Not used.")  jars_asking (all of them, all over the sea bed: 4 s)
//   the night   mitten_up  wring  bucket (one is put straight)  bucket_drip (n: one of nineteen)  tuck  mitten_gone  spoon_hook  mitten_pat
//   the chain   chain_groan  chain_slip (a hand's breadth)  shackle_on  haul (everybody, once)  anchor_shift  anchor_out  chain_down
//   the deep    bubble  whale  quake  hill_stir (a red hill moves one arm)  warm_up (and she remembers)
//   Lurelorn    lure_breath  lure_twitch  lure_roar  lure_bite  lure_shut (for the first time in three hundred years)  lure_cough (and out comes a rung)  lure_light (it stops blinking)  far_light (it goes once over everything)  lamp_short  lamp_long
//   people      bosun_whistle  clam_shut  clam_talk  foot_out  ticket  register  tea_pour  tea_tap (help yourself)  egg_tap  knit  squeak  key  putdown (whatever they were holding)  florin_whistle  clonk  pop  pencil_short  pencil_long  wire_wrong  wire_right  lights_on  pot_snap  penny_edge (3 s)  knock_hull
// LOOPS   loop(id, {...}) every frame while it lasts, or once with hold: true and loop(id, null) at the end
//   flow {speed} by itself in a current | pump {speed 0..1, tired 0..1} | flood {k 0..1 how full, up} | chaindrag {k 0..1} it runs away with you | lurenear {near 0..1} it is behind you, and so is its light | askings {near 0..1} jars full of what nobody asked
// CRIES   the fifteen omens
//
// What holds it together: three short, three long, three short. It is in every piece, somewhere (tests/audio.test.mjs looks for it): in the drips of Plumb, in the drum of Sunk Cost, in a knuckle on the wall of the Holds, in the bass of a fight.
// And there is one tune, CALL, that asks, and stops, and waits; and in every piece it is left waiting, until dhelp.
import { hz, rnd as R, clamp, pick, go, voice } from './synth.js';
import { up, whisper, pulse, hinge } from './rime.js';

/* ------------------------------------------------------------------ music */
/** Sixteen steps of it: three short, three long, three short. every: how many steps until it comes again. */
const SHORT3 = [0, 1, 2, 4, 7, 10, 13, 14, 15], WALTZ3 = [0, 1, 2, 6, 9, 12, 18, 19, 20];
const beats = (n, vol, all, every = 16, at = SHORT3, from = 0) => ['drum', { n, at: Array.from({ length: Math.ceil((all - from) / every) }, (_, i) => at.map((a) => from + i * every + a)).flat().filter((a) => a < all) }, vol];
// somebody asks. (Two bars.) Nobody says anything. (Two bars.) Somebody asks again
const CALL = 'g4/1 g4 g4 d5/3 b4/3 c5/3 a4/1 a4 a4 -/1', CALL2 = 'b4/1 b4 b4 g5/3 e5/3 d5/3 c5/1 c5 c5 -/1', WAIT = '-/16';
/** What there is to say to that. */
const ANS = 'd5/2 e5/1 d5 b4/2 d5 | g5/6 -/2', ANS2 = 'e5/2 d5/1 c5 a4/2 fs4 | g4/8', ASKED = `${CALL} | ${ANS} | ${CALL2} | ${ANS2}`, ASKEDCH = 'G D7 G C Em Am D7 G';
const DARK = 'e4/1 e4 e4 b4/3 g4/3 a4/3 fs4/1 fs4 fs4 -/1', DARK2 = 'g4/1 g4 g4 e5/3 b4/3 c5/3 a4/1 a4 a4 -/1';
const KETTLE = 'd5/2 b4 g4 | b4/4 d5/2 | e5/2 c5 g4 | d5/6 | e5/2 d5 b4 | c5/2 e5 a4 | fs4/2 a4 c5 | b4/4 -/2', KETTLECH = 'G G C G Em Am D7 G';
const STEAM = 'g5/4 fs5/2 | e5/2 d5 b4 | c5/4 e5/2 | d5/2 b4 g4 | c5/2 b4 a4 | b4/2 g4 e4 | a4/2 b4 c5 | g4/4 -/2', STEAMCH = 'G Em C G Am Em D7 G';
const COUNTER = 'g4/1 c5 e5/2 e5/1 d5 c5/2 | d5/1 d5 g4/2 g4/4 | a4/1 b4 c5/2 c5/1 b4 a4/2 | g4/1 a4 g4 e4 g4/4 | g4/1 c5 e5/2 e5/1 f5 g5/2 | a5/1 g5 f5 e5 d5/4 | g5/2 e5/1 d5 c5/2 b4 | c5/4 -', COUNTERCH = 'C G F C C F G7 C';
const LEDGE = 'a4/2 c5 e5/1 d5 c5 b4 | a4/2 e4 a4/4 | g4/2 b4 d5/1 c5 b4 a4 | g4/2 d4 g4/4 | f4/2 a4 c5/1 b4 a4 g4 | e4/2 g4 c5/4 | d5/1 d5 d5 d5 e5 d5 c5 b4 | g4/4 b4', LEDGECH = 'Am Am G G F C D7 G7';
const PULL = 'e5/2 b4/1 e5 g5/2 fs5 e5/1 d5 b4 d5 e5/2 b4 | e5/2 b4/1 e5 g5/2 a5 b5/1 a5 g5 fs5 e5/2 g5 | c5/2 g4/1 c5 e5/2 g5 fs5/1 e5 c5 e5 g5/2 e5 | d5/2 a4/1 d5 fs5/2 a5 g5/1 fs5 d5 fs5 a5/2 fs5 | e5/2 b4/1 e5 g5/2 fs5 e5/1 d5 b4 d5 e5/2 g5 | b5/4 g5/2 d5 b4/1 d5 g5 b5 d6/2 b5 | c6/2 a5/1 c6 b5/2 a5 g5/1 fs5 e5 fs5 g5/2 a5 | b5/1 a5 g5 fs5 ds5/2 b4 e5/6 -/2', PULLCH = 'Em Em C D Em G Am B';
const PULL2 = 'd5/3 g5/1 b5/4 a5/2 g5 d5/4 | d5/3 fs5/1 a5/4 g5/2 fs5 d5/4 | e5/3 g5/1 b5/4 a5/2 g5 e5/4 | c6/2 b5 a5 g5 e5/4 g5 | d5/3 g5/1 b5/4 d6/2 b5 g5/4 | a5/3 fs5/1 d5/4 fs5/2 a5 d6/4 | c6/3 b5/1 a5/4 e5/2 a5 c6/4 | b5/1 a5 g5 fs5 ds5 fs5 b4 ds5 b5/8', PULL2CH = 'G D Em C G D Am B7';
const DOWN = 'b5/1 g5 e5 b5 g5 e5 a5/3 g5 | fs5/1 e5 d5 fs5 a5 fs5 e5/6 | c6/1 g5 e5 c6 g5 e5 b5/3 a5 | b5/1 a5 fs5 a5 fs5 d5 b4/6 | e5/1 g5 b5 e6 b5 g5 d6/3 b5 | c6/1 b5 a5 b5 a5 g5 a5/3 e5 | c6/1 a5 e5 c6 a5 e5 b5/3 g5 | fs5/1 a5 b5 ds6 b5 a5 b5/6', DOWNCH = 'Em D C Bm Em Am Am B';
const HOOK = 'b3/6 d4/4 fs4/6 | g4/8 fs4 | e4/6 g4/4 b4/6 | as4/12 -/4 | b4/6 a4/4 fs4/6 | g4/8 e4 | cs4/6 e4/4 g4/6 | fs4/12 -/4', HOOKCH = 'Bm G Em Fs Bm Em Csm Fs';

const SPOONS = ['drum', 'N..N.N', 0.3];
const PLUMB = { key: 'G major', step: 0.19, bar: 6, wet: 0.3, form: 'A B C A2 B', sec: {
  // a concertina; and nineteen buckets, and what they say if you listen
  A: { ch: KETTLECH, tr: [['reed', { n: KETTLE }, 0.86], ['pluck', '..1.2.', 0.6], ['bass', 'b.....', 0.74], beats('Y', 0.3, 48, 24, WALTZ3), SPOONS] },
  B: { ch: STEAMCH, tr: [['reed', { n: STEAM }, 0.9], ['clarinet', { n: 'b4/6 | g4 | g4 | d4 | e4 | b3 | c4 | b3/4 -/2' }, 0.44], ['pluck', '..1.2.', 0.6], ['bass', 'b.....', 0.78], ['drum', 'K..N.N', 0.36], beats('Y', 0.26, 48, 24, WALTZ3)] },
  // Is anything the matter? No, no. I'm fine. Can I? ... No, no. I'm fine
  C: { ch: 'Em Bm C G Am Em D7 D7', tr: [['clarinet', { n: 'e4/2 g4 b4 | d5/5 -/1 | -/12 | a4/2 c5 e5 | g5/5 -/1 | -/12' }, 0.72], ['reed', { n: '-/12 | c5/1 c5 -/1 d5/1 b4/2 | g4/4 -/2 | -/12 | c5/1 c5 -/1 b4/1 a4/2 | d5/4 -/2' }, 0.78], ['pluck', '0.....', 0.6], ['bass', 'b.....', 0.6], beats('Y', 0.34, 48, 24, WALTZ3)] },
  A2: { ch: KETTLECH, tr: [['plank', { n: KETTLE }, 0.8], ['reed', { n: 'b4/6 | g4 | c5 | b4 | g4 | a4 | fs4 | g4/4 -/2' }, 0.5], ['pluck', '..1.2.', 0.62], ['bass', 'b.....', 0.76], ['drum', 'N.NN.N', 0.32], beats('Y', 0.3, 48, 24, WALTZ3)] },
} };
const SEABED = { key: 'E minor', step: 0.34, bar: 8, wet: 0.72, form: 'A B C', sec: {
  // it is very big, and a long way off something blinks
  A: { ch: 'Em Em C C Am Am Bsus B', tr: [['pluck', 'b.2.3.5.', 0.78], ['low', { n: 'e3/16 | c3 | a3 | b3', arc: 0.25 }, 0.78], ['glass', { n: 'b5/1 b5 b5 b5/3 b5 b5 b5/1 b5 b5 -/1 | -/16 | e6/1 e6 e6 e6/3 e6 e6 e6/1 e6 e6 -/1 | -/16' }, 0.34], ['air', 'b', 0.6]] },
  B: { ch: 'Em Bm C G Em Am C B7', tr: [['fiddle', { n: `${DARK} | ${WAIT} | ${DARK2} | ${WAIT}` }, 0.84], ['pluck', 'b.2.3.2.', 0.72], ['low', { n: 'e3/8 | b3 | c4 | g3 | e3 | a3 | c4 | b3', arc: 0.2 }, 0.62], ['bass', 'b.......', 0.7]] },
  C: { ch: 'C D Em Em C D G B', tr: [['choir', { n: 'e5/8 | fs5 | g5/6 fs5/2 | e5/8 | e5 | d5 | b4 | ds5', arc: 0.2 }, 0.56], ['horn', { n: 'g4/8 | a4 | b4/16 | g4/8 | fs4 | d4 | fs4' }, 0.44], ['pluck', 'b123.321', 0.62], ['bass', 'b.......', 0.72], ['glass', { n: '-/32 | b5/1 b5 b5 b5/3 b5 b5 b5/1 b5 b5 -/1 | -/16' }, 0.26]] },
} };

export const DOWNWATER = {
  dtown: PLUMB,
  // Yes, please. Could you? Of course I could
  dtown2: { ...PLUMB, sec: { ...PLUMB.sec, C: { ch: 'Em Bm C G Am Em D7 G', tr: [['clarinet', { n: 'e4/2 g4 b4 | d5/5 -/1 | -/12 | a4/2 c5 e5 | g5/5 -/1 | -/12' }, 0.72], ['reed', { n: '-/12 | e5/2 d5 c5 | b4/2 d5/4 | -/12 | fs5/2 e5 c5 | b4/2 g4/4' }, 0.84], ['hum', { n: '-/12 | g4/6 | g4 | -/12 | a4/6 | g4/5 -/1' }, 0.6], ['pluck', '0.1.2.', 0.62], ['bass', 'b...f.', 0.72], ['drum', 'N..N.N', 0.3], beats('Y', 0.24, 48, 24, WALTZ3)] } } },
  ddeep: SEABED,
  // the same call; and now there is somebody there
  ddeep2: { ...SEABED, key: 'G major', sec: { ...SEABED.sec, B: { ch: ASKEDCH, tr: [['fiddle', { n: `${CALL} | ${WAIT} | ${CALL2} | ${WAIT}` }, 0.84], ['hum', { n: `${WAIT} | ${ANS} | ${WAIT} | ${ANS2}` }, 0.86], ['choir', { n: '-/16 | b4/8 | e5 | -/16 | c5/8 | b4' }, 0.4], ['pluck', 'b.2.3.2.', 0.74], ['low', { n: 'g3/8 | fs3 | g3 | c4 | e3 | a3 | fs3 | g3', arc: 0.2 }, 0.6], ['bass', 'b.......', 0.74]] } } },

  // the kindest town in the world. Please take a number
  dcost: { key: 'C major', step: 0.125, bar: 8, wet: 0.2, form: 'A B A2 C', sec: {
    A: { ch: COUNTERCH, tr: [['clarinet', { n: COUNTER }, 1], ['bass', 'b...f...', 0.9], ['stab', '..0...0.', 0.4], beats('S', 0.4, 64), ['drum', 'O.......', 0.42], ['bell', { n: '-/28 c6/4 | -/28 c6/4' }, 0.4], ['drum', { n: 'J', at: [29, 61] }, 0.4]] },
    B: { ch: LEDGECH, tr: [['reed', { n: LEDGE }, 0.7], ['plank', { n: LEDGE }, 0.7], ['bass', 'b.f.b.f.', 0.86], ['stab', '..0...0.', 0.4], beats('S', 0.36, 64), ['drum', 'O...O...', 0.4], ['drum', { n: 'P', at: [12, 28, 44, 60] }, 0.34]] },
    A2: { ch: COUNTERCH, tr: [['clarinet', { n: COUNTER }, 0.92], ['whistle', { n: 'e5/8 | d5 | c5 | c5 | e5 | f5 | d5 | e5/4 -' }, 0.4], ['horn', { n: 'e4/8 | d4 | f4 | e4 | g4 | f4 | f4 | e4/4 -' }, 0.5], ['bass', 'b...f...', 0.92], ['stab', '..0...00', 0.42], beats('S', 0.44, 64), ['drum', 'O...R...', 0.42], ['bell', { n: '-/28 c6/4 | -/28 c6/4' }, 0.42], ['drum', { n: 'J', at: [29, 61] }, 0.42]] },
    // eleven cups on her desk, and she has not slept since spring
    C: { ch: 'Am Em F C Dm Am E7 E7', tr: [['clarinet', { n: 'a4/6 c5/2 | b4/8 | a4/6 g4/2 | e4/8 | f4/6 a4/2 | c5/4 a4 | gs4/8 | b4/6 -/2', arc: 0.2 }, 0.78], ['glass', { n: '-/6 e5/2 | -/8 | -/6 c5/2 | -/8 | -/6 d5/2 | -/8 | b5/1 b5 b5 b5/3 b5 b5 b5/1 b5 b5 -/1' }, 0.4], ['pluck', '0...1...', 0.56], ['bass', 'b.......', 0.74], ['drum', 'Q...Q...', 0.34], ['drum', 'O.......', 0.32]] },
  } },

  // somebody knocks on the other side of an iron wall. Not to be a bother
  dhold: { key: 'E dorian', step: 0.23, bar: 12, wet: 0.7, form: 'A B C', sec: {
    A: { ch: 'Em Em Bm Em', tr: [['plank', { n: 'e3/3 b3 e4 b3 | e3 b3 fs4 b3 | b3 fs4 d4 fs4 | e3 b3 g4 b3' }, 0.96], ['hum', { n: '-/6 b3/2 e4/3 -/1 | -/12 | -/6 b3/2 fs4/3 -/1 | -/12' }, 0.72], ['low', { n: 'e3/24 | b3/12 | e3', arc: 0.2 }, 0.66], beats('E', 0.4, 48, 24, WALTZ3)] },
    B: { ch: 'Em A Bm G Am C B7 B7', tr: [['clarinet', { n: '-/12 | cs5/6 e5/4 -/2 | -/12 | d5/6 g5/4 -/2 | -/12 | e5/6 g5/4 -/2 | -/12 | ds5/9 -/3' }, 0.6], ['plank', { n: 'e3/3 b3 e4 g4 | a3 e4 a4 cs5 | b3 fs4 b4 d5 | g3 d4 g4 b4 | a3 e4 a4 c5 | c4 g4 c5 e5 | b3 fs4 b4 ds5 | b3 ds5 b4 fs4' }, 0.9], ['bass', 'b...........', 0.7], beats('E', 0.32, 96, 24, WALTZ3)] },
    // the shelves. "Sorry to bother you, but"
    C: { ch: 'C5 G5 Am Em C5 G5 B5 B5', tr: [['hum', { n: '-/3 g4/2 c5/4 -/3 | -/12 | -/3 a4/2 e5/4 -/3 | -/12 | -/3 g4/2 e5/4 -/3 | -/12 | -/3 b4/2 fs5/4 -/3 | -/12' }, 0.7], ['hum', { n: '-/12 | -/5 d4/2 b4/3 -/2 | -/12 | -/5 b3/2 g4/3 -/2 | -/12 | -/5 d4/2 b4/3 -/2 | -/12 | -/5 b3/2 fs4/3 -/2' }, 0.62], ['glass', { n: '-/12 | -/12 | e5 | -/12 | -/12 | -/12 | fs5 | -/12' }, 0.36], ['low', { n: 'c4/12 | g3 | a3 | e3 | c4 | g3 | b3/24', arc: 0.2 }, 0.6], ['air', 'b', 0.6], beats('E', 0.36, 96, 48, WALTZ3)] },
  } },

  // champions. One cannot let go, and the other cannot stop
  dkeeper: { key: 'E minor', step: 0.1, bar: 16, wet: 0.2, form: 'I A B A2 C B', loop: 1, sec: {
    I: { ch: 'E5 E5 C B', tr: [beats('U', 0.7, 64), beats('K', 0.8, 64), ['low', { n: 'e3/32 | c4/16 | b3' }, 0.8], ['fiddle', { n: '-/32 | c5/1 e5 g5 c6 g5 e5 g5 c6 e6/8 | ds5/1 fs5 b5 ds6 b5 fs5 b5 ds6 fs6/4 b4', from: 0.7, to: 1 }, 0.9], ['bass', 'b.......b.......', 0.9]] },
    A: { ch: PULLCH, tr: [['fiddle', { n: PULL }, 1.05], ['stab', '0.0.0.0.0.0.0.0.', 0.3], ['bass', 'bbb.b..b..b..bbb', 0.92], beats('S', 0.56, 128), ['drum', 'K.......K.......', 0.8], ['drum', 'N.NNN.NNN.NNN.NN', 0.26]] },
    B: { ch: PULL2CH, tr: [['fiddle', { n: PULL2 }, 1.05], ['horn', { n: 'b4/16 | a4 | g4 | g4 | d4 | fs4 | e4 | fs4/8 ds4' }, 0.72], ['pluck', '0121012101210121', 0.46], ['bass', 'b...f...b...f.b.', 0.95], ['drum', 'K.....K.K.....K.', 0.78], ['drum', '....S.......S...', 0.64], ['drum', 'H.HHH.HHH.HHH.HH', 0.28], ['drum', { first: 'C...............' }, 0.4]] },
    A2: { ch: PULLCH, tr: [['reed', { n: PULL }, 0.84], ['fiddle', { n: 'b4/8 e5 | g5 b5 | g5 e5 | fs5 a5 | b5 g5 | d6 b5 | a5 c6 | b5/12 -/4' }, 0.66], ['stab', '0.0.0.0.0.0.0.0.', 0.32], ['bass', 'bbb.b..b..b..bbb', 0.94], beats('S', 0.6, 128), ['drum', 'K...K...K...K...', 0.74], ['drum', 'HHHHHHHHHHHHHHHH', 0.24]] },
    // only for a minute, he said. That was four years ago
    C: { ch: 'Am Em Am Em C G B B', tr: [['horn', { n: 'e4/8 a4 | b4/12 g4/4 | c5/8 a4 | b4/16 | e5/8 c5 | d5/12 b4/4 | ds5/16 | fs5/12 -/4' }, 1], ['pluck', '0120120120120121', 0.44], ['bass', 'b.......b.......', 0.84], ['drum', 'G...............', 0.46], beats('Q', 0.42, 128), ['drum', { p: 'K..K..K.K..K..KK', from: 0, to: 0.85 }, 0.6]] },
  } },

  // the last current, and that light going over you
  dchase: { key: 'E minor', step: 0.1, bar: 12, wet: 0.26, form: 'I A B C D', loop: 1, sec: {
    I: { ch: 'E5 E5', tr: [beats('U', 0.9, 24, 24, WALTZ3), ['drum', { p: 'K.....K.....', from: 0.5, to: 1 }, 0.8], ['stab', { n: 'e4/1 e4 e4 -/3 e4/3 e4 | e4/3 -/3 e4/1 e4 e4 -/3' }, 0.6]] },
    A: { ch: DOWNCH, tr: [['fiddle', { n: DOWN }, 1.05], ['stab', '0..0..0..0..', 0.4], ['bass', 'b..b..b..f..', 0.95], ['drum', 'K.....K..K..', 0.8], beats('S', 0.6, 96, 24, WALTZ3), ['drum', 'H.HH.HH.HH.H', 0.3]] },
    B: { ch: 'G D Em Bm C G Am B', tr: [['choir', { n: 'd5/12 | fs5 | g5 | fs5 | e5 | d5 | c5 | ds5' }, 0.8], ['fiddle', { n: 'g5/1 d5 b4 g5 d5 b4 g5 b5 d6 b5 g5 d5 | fs5 d5 a4 fs5 d5 a4 fs5 a5 d6 a5 fs5 d5 | g5 e5 b4 g5 e5 b4 g5 b5 e6 b5 g5 e5 | fs5 d5 b4 fs5 d5 b4 fs5 b5 d6 b5 fs5 d5 | e5 c5 g4 e5 c5 g4 e5 g5 c6 g5 e5 c5 | d5 b4 g4 d5 b4 g4 d5 g5 b5 g5 d5 b4 | c5 a4 e4 c5 a4 e4 c5 e5 a5 e5 c5 a4 | ds5 b4 fs4 ds5 b4 fs4 ds5 fs5 b5/4' }, 0.72], ['bass', 'b..b..b..f..', 0.95], ['drum', 'K..K..K..K.K', 0.76], ['drum', '...S.....S.S', 0.64], ['drum', { first: 'C...........' }, 0.4]] },
    // it has found you. White; and then it has gone by
    C: { ch: 'E5 E5 F F E5 E5 F B', tr: [['low', { n: 'e3/24 | f3 | e3 | f3/12 | b3' }, 0.95], ['rim', { n: 'b5/24 | c6 | b5 | c6/12 | ds6', arc: 0.3 }, 0.8], beats('U', 1, 96, 24, WALTZ3), ['drum', { p: 'G.....G.....', from: 0.5, to: 1 }, 0.7], ['drum', { p: 'HHHHHHHHHHHH', from: 0.05, to: 0.8 }, 0.36], ['bass', 'b..b..b..b..', 0.9]] },
    D: { ch: 'Fsm E D Csm Fsm Bm Bm Cs', tr: [['fiddle', { n: up(DOWN, 2) }, 1.02], ['reed', { n: up(DOWN, -10) }, 0.6], ['bass', 'b..b..b..f..', 0.95], ['drum', 'K..K..K..K.K', 0.8], beats('S', 0.64, 96, 24, WALTZ3), ['drum', 'N.NN.NN.NN.N', 0.32], ['drum', { first: 'C...........' }, 0.4]] },
  } },

  // three hundred years, and an anchor. In the middle it holds quite still, and shakes
  dboss: { key: 'B minor', step: 0.115, bar: 16, wet: 0.34, form: 'I A B C A2 B', loop: 1, sec: {
    I: { ch: 'B5 B5 C5 Fs', tr: [beats('U', 1, 64), ['horn', { n: 'b3/1 b3 b3 -/1 b3/3 b3 b3 b3/1 b3 b3 | -/16 | c4/1 c4 c4 -/1 c4/3 c4 c4 c4/1 c4 c4 | cs4/16' }, 1.1], ['low', { n: 'b3/32 | c4/16 | fs3' }, 0.9], ['drum', { p: 'G.......G.......', from: 0.6, to: 1 }, 0.9]] },
    A: { ch: HOOKCH, tr: [['horn', { n: HOOK }, 1.3], ['choir', { n: '-/16 | b4/12 -/4 | -/16 | cs5/12 -/4 | -/16 | b4/12 -/4 | -/16 | as4/12 -/4' }, 0.85], ['bass', 'bbb.b..b..b..bbb', 0.98], ['drum', 'G.......K.......', 0.86], beats('S', 0.54, 128), ['drum', '....U.......U...', 0.6]] },
    B: { ch: 'Bm A G Fs Bm Em C Fs', tr: [['fiddle', { n: 'fs5/3 b5/1 fs5/4 d5/2 fs5 b5/4 | e5/3 a5/1 e5/4 cs5/2 e5 a5/4 | d5/3 g5/1 d5/4 b4/2 d5 g5/4 | cs5/2 e5 fs5 as5 cs6/8 | d6/3 b5/1 fs5/4 b5/2 d6 fs6/4 | e6/3 b5/1 g5/4 b5/2 g5 e5/4 | c5/2 e5 g5 c6 e6/4 c6 | as5/2 cs6 fs6 cs6 as5/4 fs5' }, 1.05], ['horn', { n: 'd4/16 | cs4 | b3 | as3 | d4 | e4 | e4 | cs4' }, 0.85], ['bass', 'b..b..b.b..b..f.', 1], ['drum', 'K..K..K.K..K..K.', 0.76], ['drum', '....S.......S.S.', 0.62], ['drum', 'HHHHHHHHHHHHHHHH', 0.26], ['drum', { first: 'C...............' }, 0.4]] },
    // it is not hungry. It has never been hungry
    C: { ch: 'B5 B5 G5 A5 B5 B5 Em Fs', tr: [['hum', { n: 'b3/1 b3 b3 fs4/4 e4/4 d4/5 | cs4/2 cs4 cs4 -/10 | -/32 | d4/1 d4 d4 b4/4 g4/4 fs4/5 | e4/2 e4 e4 -/10 | -/32' }, 0.95], ['low', { n: 'b3/32 | g3/16 | a3 | b3/32 | e3/16 | fs3', arc: 0.15 }, 0.74], beats('Q', 0.36, 128), ['drum', 'O...........O...', 0.44], ['drum', { p: 'K..K..K.K..K..KK', from: 0, to: 0.7 }, 0.6]] },
    A2: { ch: HOOKCH, tr: [['horn', { n: HOOK }, 1.24], ['fiddle', { n: up(HOOK, 12) }, 0.8], ['choir', { n: 'fs5/16 | d5 | e5 | cs5 | d5 | e5 | e5 | cs5' }, 0.8], ['bass', 'bbb.b..b..b..bbb', 1], ['drum', 'G...K...G...K...', 0.86], beats('S', 0.62, 128), ['drum', 'U.......U.....UU', 0.6], ['drum', 'HHHHHHHHHHHHHHHH', 0.26]] },
  } },

  // S: nothing at all. The one note is Juno's own (sfx help_word). V: a heart, and the note still in the air. M: one low voice. W X: everybody, two seconds to a bar. Z: the end of the song. H: a light that goes slowly round
  dhelp: { key: 'G major', step: 0.25, bar: 8, wet: 0.55, form: 'S V M W X Z H', loop: 6, hold: { S: 'S', V: 'V', X: 'W' }, parts: { verse: 'S', note: 'V', hand: 'M', whole: 'W', out: 'Z', home: 'H' }, sec: {
    S: { bar: 2, ch: 'G5', tr: [['drum', { n: 'Q', at: [0] }, 0]] },
    V: { ch: 'G5 G5', tr: [['drum', { n: 'O', at: [0, 1.6, 8, 9.6] }, 0.22], ['glass', { n: '-/8 | -/4 d6/4' }, 0.18]] },
    // it takes hold. It does not say anything either
    M: { ch: ASKEDCH, tr: [['hum', { n: up(ASKED, -12) }, 1.15], ['low', { n: 'g3/8 | fs3 | g3 | c4 | e3 | a3 | fs3 | g3', from: 0.3, to: 1 }, 0.7], ['pluck', { p: '0...2...', from: 0.2, to: 1 }, 0.8], ['drum', { p: 'O.......', from: 0.5, to: 1 }, 0.5]] },
    W: { ch: ASKEDCH, tr: [['fiddle', { n: `${CALL} | ${WAIT} | ${CALL2} | ${WAIT}` }, 1.1], ['reed', { n: `${CALL} | ${WAIT} | ${CALL2} | ${WAIT}` }, 0.6], ['choir', { n: `${WAIT} | ${ANS} | ${WAIT} | ${ANS2}` }, 1.3], ['horn', { n: up(`${WAIT} | ${ANS} | ${WAIT} | ${ANS2}`, -12) }, 0.8], ['pluck', 'b.121.21', 0.6], ['bass', 'b...f...', 0.96], ['drum', 'G.......', 0.62], ['drum', 'K...T...', 0.6], beats('S', 0.36, 64), ['drum', { first: 'C.......' }, 0.42]] },
    // the whole of Plumb on one rope with the whole of Sunk Cost
    X: { ch: ASKEDCH, tr: [['choir', { n: ASKED }, 1.25], ['fiddle', { n: up(ASKED, 12) }, 0.72], ['reed', { n: 'b4/8 | c5 | d5 | e5 | g5 | e5 | fs5 | d5' }, 0.42], ['horn', { n: 'd4/8 | d4 | g4 | e4 | g4 | e4 | fs4 | g4' }, 0.6], ['bell', { n: 'g5/8 | a5 | b5 | g5 | e5 | a5 | fs5 | g5' }, 0.5], ['pluck', 'b1212121', 0.6], ['bass', 'b.b.f.b.', 0.98], ['drum', 'G.......', 0.68], ['drum', 'K..KT..K', 0.62], beats('S', 0.44, 64), ['drum', { first: 'C.......' }, 0.42]] },
    Z: { ch: 'C D Em C G D7 G G5', tr: [['choir', { n: 'e5/4 g5 | fs5/6 d5/2 | g5/6 fs5/2 | e5/8 | d5/4 b4 | c5/2 b4 a4/4 | g4/8 | g4', from: 1, to: 0.8 }, 1.35], ['fiddle', { n: 'g5/4 c6 | a5/6 d6/2 | b5/6 a5/2 | g5/8 | g5/4 d5 | e5/2 d5 c5/4 | b4/8 | b4', from: 1, to: 0.7 }, 0.9], ['horn', { n: 'g4/8 | a4 | b4 | g4 | g4 | fs4 | d4 | d4' }, 0.7], ['bell', { n: 'e5/8 | fs5 | g5 | c6 | b5 | a5 | g5 | d6' }, 0.62], ['pluck', 'b1212121', 0.62], ['bass', { n: 'c3/8 | d3 | e3 | c3 | g2 | d3 | g2 | g2' }, 1], ['drum', { n: 'G', at: [0, 8, 16, 24, 32, 40, 48] }, 0.7], ['drum', { n: 'C', at: [0, 16, 48] }, 0.42]] },
    H: { step: 0.32, ch: 'G D G C Em Am D7 G', tr: [['hum', { n: 'd5/6 b4/2 | a4/8 | b4/6 d5/2 | g4/8 | b4/6 g4/2 | a4/8 | a4/6 fs4/2 | g4/8', arc: 0.15 }, 0.62], ['glass', { n: 'g5/1 g5 g5 d6/3 b5 c6 a5/1 a5 a5 -/1 | -/16 | -/16 | -/16' }, 0.3], ['pluck', '0.1.2.1.', 0.74], ['low', { n: 'g3/8 | fs3 | g3 | c4 | e3 | a3 | fs3 | g3', arc: 0.2 }, 0.5], ['air', 'b', 0.5]] },
  } },

  // a table for two, a queue for the wheel, and a slow circle of light on the sea
  dend: { key: 'G major', step: 0.25, bar: 8, wet: 0.55, form: 'A B M', sec: {
    A: { ch: ASKEDCH, tr: [['hum', { n: up(`${CALL} | ${WAIT} | ${CALL2} | ${WAIT}`, -12), arc: 0.1 }, 0.9], ['whistle', { n: `${WAIT} | ${ANS} | ${WAIT} | ${ANS2}` }, 0.62], ['pluck', '0.1.2.1.', 0.74], ['bass', 'b.......', 0.66], ['air', 'b', 0.42]] },
    B: { ch: ASKEDCH + ' C D G', tr: [['fiddle', { n: `${ASKED} | e5/4 g5 | fs5/6 d5/2 | g5/8`, arc: 0.15 }, 0.88], ['reed', { n: 'd4/8 | fs4 | g4 | g4 | g4 | e4 | fs4 | d4 | g4 | a4 | b4' }, 0.34], ['rim', { n: 'b4/8 | c5 | d5 | e5 | g5 | e5 | fs5 | d5 | c5 | d5 | d5' }, 0.6], ['pluck', 'b.1.2.1.', 0.72], ['bass', 'b...f...', 0.7], ['bell', { n: '-/64 | c5/8 | d5 | g5' }, 0.42]] },
    // "They ask people, sir." A long pause. A penny, on its edge
    M: { ch: 'G5 G5 Eb Cm Gm Cm D5 D5', tr: [['glass', { n: '-/4 d5/3 bb4/1 | g4/4 -/4 | -/4 bb4/3 g4/1 | eb5/8 | -/4 d5/3 bb4/1 | c5/4 g4 | a4/8 | -' }, 0.72], ['low', { n: 'g3/16 | eb4/8 | c4 | g3 | c4 | d3/16', arc: 0.2 }, 0.75], ['clarinet', { n: '-/32 | bb4/6 a4/2 | g4/8 | fs4/7 -/1 | -/8' }, 0.5], ['air', 'b', 0.42], beats('Q', 0.34, 48, 16, SHORT3, 32), ['drum', { n: 'J', at: [57] }, 0.24]] },
  } },
};

/* ------------------------------------------------------------------ sounds */
const st = (k) => 12 * Math.log2(k.p);
/** Iron under a load, and there is a lot of it. */
const groan = (k, d, f, s, v = 0.2) => { k.tone(d, { pts: [[0, f], [s * 0.3, f * 1.22], [s * 0.62, f * 0.96], [s, f * 1.12]], dur: s + 0.08, type: 'sawtooth', lp: f * 7, vol: v, a: s * 0.2, trem: [R(13, 19), 0.88, 'square'] }); k.tone(d, { pts: [[0, f * 2.76], [s, f * 3.1]], dur: s, type: 'triangle', vol: v * 0.22, a: s * 0.4 }); k.noise(d, { dur: s, type: 'lowpass', f: f * 5, f2: f * 3, vol: v * 0.5, a: s * 0.3, trem: [17, 0.7] }); };
/** Links going by. n of them in s seconds, one of them as big as r says. */
const links = (k, d, n, s, v, r = 1) => { for (let i = 0; i < n; i++) { const t = d + s * (i + R(0, 0.4)) / n; k.drum(t, 'A', v * R(0.6, 1), r * R(0.9, 1.1)); k.drum(t, 'W', v * 0.9, r * 0.8); } };
/** Bubbles going up: small notes that climb. It is water, and may sound like it. */
const bubbles = (k, d, n, s, v, f = 380) => { for (let i = 0; i < n; i++) { const q = f * R(0.8, 1.3) * (1 + 0.5 * i / n); k.tone(d + s * i / n + R(0, s / n * 0.6), { f: q, f2: q * R(1.4, 1.8), dur: R(0.05, 0.09), vol: v * R(0.5, 1), a: 0.008 }); } };
const rush = (k, d, s, v, f, f2, f3) => { k.noise(d, { dur: s, type: 'lowpass', f, f2, f3, vol: v, a: s * 0.25 }); k.noise(d + s * 0.05, { dur: s * 0.9, f: f2 * 1.4, vol: v * 0.12, q: 0.8, a: s * 0.4 }); };
const PEOPLE = [[1, 'triangle'], [1.62, 'triangle'], [0.66, 'sawtooth'], [2, 'triangle'], [0.8, 'sawtooth'], [1.3, 'triangle']];
/** "Sorry to bother you, but", "Could you just", "Mum?" It goes up at the end, and there it stops as if somebody had shut a door on it. */
const ask = (k, d, n, v = 0.4) => {
  const i = ((Math.floor(n) % 6) + 6) % 6, [q, type] = PEOPLE[i], f = 190 * q, say = [[[0, 1.1, 0.13], [0.16, 1, 0.12], [0.31, 1.12, 0.14], [0.5, 1.42, 0.2]], [[0, 1, 0.14], [0.18, 1.18, 0.12], [0.33, 1.5, 0.22]], [[0, 1.1, 0.34]], [[0, 1.3, 0.12], [0.16, 1.3, 0.1], [0.3, 1.62, 0.2]], [[0, 0.9, 0.2], [0.26, 1.05, 0.14], [0.44, 1.34, 0.2]], [[0, 1.2, 0.12], [0.2, 1.2, 0.12], [0.42, 1.5, 0.24]]][i];
  say.forEach(([t, r, s], j) => voice(k, d + t, { pts: [[0, f * r * 0.96], [s, f * r * (j === say.length - 1 ? 1.3 : 1.02)]], dur: s + 0.03, type, form: [[520 * q ** 0.25, 720 * q ** 0.25], [1150, 1500], 2500], vol: v, a: 0.02, q: 3.4, breath: 0.22, body: 0.5 })); const [t, , s] = say.at(-1); k.drum(d + t + s, 'R', v * 0.5, 0.7);
};
const BUCKET = [57, 60, 62, 64, 67, 69, 72, 74, 76, 79, 81, 84], BLINK = 98;

export const SFX7 = {
  // ---- off the ground, a kick, into a current and out of it
  jump_water: (k) => { k.noise(0, { dur: 0.42, type: 'lowpass', f: 260, f2: 720, vol: 0.2, a: 0.05 }); k.tone(0, { pts: [[0, 92], [0.18, 150], [0.4, 120]], dur: 0.4, vol: 0.2, a: 0.03 }); for (let i = 0; i < 4; i++) k.tone(0.12 + i * 0.07, { f: 420 + 130 * i, f2: 640 + 170 * i, dur: 0.07, vol: 0.05 }); },
  kick_water: (k) => { k.noise(0, { dur: 0.34, type: 'lowpass', f: 900, f2: 300, vol: 0.24, a: 0.02 }); for (let i = 0; i < 7; i++) k.tone(0.03 + i * 0.045, { f: 360 + 90 * i, f2: 620 + 120 * i, dur: 0.06, vol: 0.06 }); },
  current_on: (k) => { k.noise(0, { dur: 0.9, type: 'lowpass', f: 240, f2: 1500, vol: 0.24, a: 0.3 }); k.tone(0, { pts: [[0, 110], [0.6, 220]], dur: 0.7, vol: 0.12, a: 0.2 }); },
  current_off: (k) => { k.noise(0, { dur: 0.7, type: 'lowpass', f: 1400, f2: 260, vol: 0.2, a: 0.03 }); k.tone(0, { pts: [[0, 220], [0.5, 100]], dur: 0.5, vol: 0.1, a: 0.02 }); },
  surface_up: (k) => { k.noise(0, { dur: 0.5, f: 700, f2: 2400, f3: 900, vol: 0.4, q: 0.5, a: 0.03 }); bubbles(k, 0, 6, 0.3, 0.09, 460); [0.42, 0.55, 0.72, 0.98].forEach((d, i) => k.drum(d, 'Y', 0.34 - i * 0.05, R(0.8, 1.2))); },
  surface_down: (k) => { k.noise(0, { dur: 0.36, f: 1800, f2: 420, vol: 0.42, q: 0.5, a: 0.006 }); k.tone(0.02, { f: 210, f2: 82, dur: 0.26, vol: 0.3 }); bubbles(k, 0.14, 9, 0.6, 0.08, 330); },
  /** A quarter turn, and it is shut; and your own breath is very near. */
  helmet_on: (k) => { k.drum(0, 'A', 0.3, 0.62); k.drum(0.02, 'O', 0.4, 1.5); k.noise(0.1, { dur: 0.2, f: 1300, f2: 800, vol: 0.1, q: 2.2, a: 0.04, trem: [28, 0.8] }); k.drum(0.32, 'W', 0.6, 0.8); k.bell(0.32, 81, 0.16, 'glass'); k.noise(0.45, { dur: 0.5, f: 480, f2: 820, f3: 400, vol: 0.16, q: 1.2, a: 0.2 }); },
  helmet_off: (k) => { k.drum(0, 'W', 0.5, 0.85); k.noise(0.03, { dur: 0.34, f: 1900, f2: 700, vol: 0.24, q: 0.6, a: 0.01 }); k.bell(0.05, 76, 0.18, 'glass'); k.drum(0.3, 'A', 0.18, 0.8); },
  bubble_on: (k) => { k.tone(0, { pts: [[0, 160], [0.4, 330], [0.72, 520]], dur: 0.8, vol: 0.28, a: 0.12, trem: [13, 0.3] }); k.noise(0, { dur: 0.7, type: 'lowpass', f: 300, f2: 1100, vol: 0.16, a: 0.3 }); k.tone(0.74, { f: 640, f2: 980, dur: 0.12, vol: 0.2, a: 0.004 }); k.bell(0.78, 88, 0.14, 'glass'); },
  bubble_pop: (k) => { k.tone(0, { f: 900, f2: 210, dur: 0.07, vol: 0.5, a: 0.001 }); k.noise(0, { dur: 0.05, type: 'highpass', f: 1500, vol: 0.34, a: 0.0008 }); bubbles(k, 0.05, 6, 0.24, 0.07, 620); },
  step_deep: (k) => { k.noise(0, { dur: 0.2, type: 'lowpass', f: R(420, 540), f2: 180, vol: 0.2, a: 0.03 }); k.tone(0, { f: 78, f2: 52, dur: 0.13, vol: 0.16, a: 0.01 }); if (Math.random() < 0.3) { const f = R(420, 560); k.tone(0.08, { f, f2: f * 1.6, dur: 0.06, vol: 0.03 }); } },
  step_iron: (k) => { k.drum(0, 'O', 0.4, R(1.25, 1.45)); k.tone(0, { f: R(300, 350), dur: 0.22, vol: 0.05, a: 0.002, type: 'triangle' }); k.noise(0, { dur: 0.08, type: 'lowpass', f: 900, f2: 400, vol: 0.12 }); },
  // ---- the Holds
  hold_wheel: (k) => { [0, 0.2, 0.42].forEach((d, i) => { hinge(k, d, 190 + i * 26, 0.17, 0.12); k.drum(d + 0.15, 'W', 0.44, 0.7); }); groan(k, 0.1, 88, 0.5, 0.12); k.drum(0.66, 'A', 0.24, 0.7); k.drum(0.66, 'O', 0.7, 0.95); },
  /** It comes in by the pipe, and the note of the room goes up with it. */
  hold_fill: (k) => { k.drum(0, 'O', 0.6, 0.8); rush(k, 0.05, 1.7, 0.7, 240, 1300, 700); k.tone(0.1, { pts: [[0, 98], [1.5, 262]], dur: 1.6, vol: 0.16, a: 0.4, trem: [9, 0.4] }); bubbles(k, 0.1, 22, 1.4, 0.07, 300); k.tone(1.62, { f: 330, f2: 520, dur: 0.12, vol: 0.14 }); },
  /** And out again: the note goes down, and at the end the drain has the last word. */
  hold_drain: (k) => { k.drum(0, 'O', 0.6, 0.8); rush(k, 0.05, 1.6, 0.62, 1200, 520, 180); k.tone(0.1, { pts: [[0, 262], [1.4, 92]], dur: 1.5, vol: 0.16, a: 0.2, trem: [8, 0.45] }); for (let i = 0; i < 7; i++) k.tone(1.3 + i * 0.075, { f: 150 + 20 * (i % 3), f2: 330, dur: 0.06, vol: 0.15 * (1 - i / 9) }); [1.95, 2.2].forEach((d, i) => k.drum(d, 'Y', 0.24 - i * 0.06, 1)); },
  hatch_open: (k) => { k.drum(0, 'W', 0.7, 0.62); k.noise(0.05, { dur: 0.3, f: 2200, f2: 900, vol: 0.14, q: 0.8, a: 0.01 }); groan(k, 0.12, 74, 0.9, 0.22); k.drum(1.02, 'O', 0.9, 0.7); k.drum(1.02, 'A', 0.16, 0.5); },
  hatch_shut: (k) => { groan(k, 0, 82, 0.4, 0.16); k.drum(0.4, 'O', 1, 0.62); k.drum(0.4, 'W', 0.7, 0.5); k.drum(0.62, 'W', 0.44, 0.8); },
  /** A lamp burns in the dry; every one a note further up. */
  lamp_dry: (k) => { const m = 67 + [0, 4, 7, 12, 14, 16][clamp(Math.floor(k.n), 0, 5)]; k.noise(0, { dur: 0.3, f: 900, f2: 2400, vol: 0.16, q: 0.9, a: 0.06 }); k.bell(0.1, m, 0.34); k.bell(0.14, m + 12, 0.2, 'glass'); k.tone(0.1, { f: hz(m), dur: 1.1, vol: 0.06, a: 0.15, type: 'triangle' }); },
  lamp_drown: (k) => { k.noise(0, { dur: 0.4, type: 'highpass', f: 2600, vol: 0.18, a: 0.006 }); k.tone(0, { f: 392, f2: 196, dur: 0.34, vol: 0.12, type: 'triangle' }); bubbles(k, 0.1, 6, 0.4, 0.06, 420); },
  crate_up: (k) => { k.drum(0, 'W', 0.44, 0.6); k.tone(0.04, { pts: [[0, 92], [0.4, 150], [0.7, 128]], dur: 0.75, vol: 0.2, a: 0.1 }); bubbles(k, 0.06, 7, 0.5, 0.07, 260); k.drum(0.8, 'W', 0.3, 0.72); },
  crate_down: (k) => { k.drum(0, 'O', 0.8, 0.86); k.drum(0, 'W', 0.6, 0.55); k.drum(0.09, 'W', 0.26, 0.68); k.noise(0, { dur: 0.3, type: 'lowpass', f: 700, f2: 200, vol: 0.2, a: 0.004 }); },
  hold_done: (k) => { [55, 62, 67, 71, 74].forEach((m, i) => { k.plank(i * 0.1, m, 0.8); k.bell(i * 0.1, m + 12, 0.2); }); groan(k, 0.55, 66, 1, 0.18); k.drum(1.5, 'O', 0.9, 0.66); k.drum(1.5, 'K', 0.6, 0.9); k.bell(0.6, 79, 0.3, 'glass'); },
  // ---- by two
  wheel_two: (k) => { hinge(k, 0, 128, 0.4, 0.15); hinge(k, 0.03, 171, 0.38, 0.1); for (const [d, f] of [[0.02, 150], [0.05, 262]]) voice(k, d, { pts: [[0, f], [0.18, f * 1.12], [0.34, f * 0.8]], dur: 0.36, type: 'triangle', form: [560, 1100], vol: 0.2, a: 0.03, breath: 0.6 }); [0.12, 0.24, 0.36].forEach((d) => k.drum(d, 'W', 0.36, 0.86)); k.drum(0.46, 'O', 0.5, 0.95); },
  chest_two: (k) => { [0, 0.42].forEach((d) => { hinge(k, d, 132, 0.34, 0.14); k.drum(d + 0.34, 'W', 0.5, 0.74); }); k.drum(0.9, 'O', 0.9, 0.8); k.noise(0.92, { dur: 0.4, f: 1800, f2: 700, vol: 0.16, q: 0.7 }); [67, 71, 74, 79].forEach((m, i) => k.bell(1 + i * 0.08, m, 0.3, i % 2 ? 'glass' : 'brass')); },
  lift_bell: (k) => { [0, 0.3].forEach((d) => { k.bell(d, 76, 0.6); k.drum(d, 'A', 0.12, 1.5); }); },
  /** It takes two: one to go up, and one to turn the wheel. */
  lift_up: (k) => { k.drum(0, 'O', 0.9, 0.8); k.drum(0, 'A', 0.24, 0.6); groan(k, 0.1, 58, 1.2, 0.16); links(k, 0.3, 20, 3.4, 0.2, 0.9); k.tone(0.3, { pts: [[0, 82], [3.6, 147]], dur: 3.7, type: 'sawtooth', lp: 420, vol: 0.14, a: 0.8, trem: [11, 0.5] }); rush(k, 0.4, 3.4, 0.3, 200, 700, 380); bubbles(k, 0.5, 26, 3.2, 0.05, 320); },
  lift_stop: (k) => { links(k, 0, 3, 0.3, 0.26, 0.85); k.drum(0.34, 'O', 1, 0.7); k.drum(0.34, 'A', 0.3, 0.5); k.bell(0.5, 76, 0.36); },
  // ---- the pump
  pump_stop: (k) => { [0, 0.34, 0.86].forEach((d, i) => { k.noise(d, { dur: 0.3 + i * 0.1, type: 'lowpass', f: 520 - i * 120, f2: 180, vol: 0.4 - i * 0.08, a: 0.05 }); k.drum(d, 'W', 0.4, 0.7 - i * 0.06); }); k.tone(0, { pts: [[0, 131], [1.7, 49]], dur: 1.8, type: 'triangle', vol: 0.2, a: 0.05, trem: [6, 0.6] }); k.drum(1.75, 'O', 0.7, 0.7); },
  needle: (k) => { k.drum(0, 'Q', 0.7, 0.82); k.tone(0, { f: 1180, f2: 1080, dur: 0.12, vol: 0.05, a: 0.002 }); },
  pump_on: (k) => { [0, 0.42, 0.74, 0.98].forEach((d, i) => { k.drum(d, 'W', 0.4 + i * 0.05, 0.62 + i * 0.04); k.noise(d + 0.05, { dur: 0.28, type: 'lowpass', f: 260 + i * 90, f2: 700, vol: 0.26 + i * 0.05, a: 0.1 }); }); k.tone(0.2, { pts: [[0, 62], [1.1, 131]], dur: 1.3, type: 'triangle', vol: 0.18, a: 0.3 }); k.bell(1.1, 72, 0.26); },
  // ---- jars
  jar_ask: (k) => { k.drum(0, 'R', 0.44, 1.5); k.tone(0, { f: 620, f2: 260, dur: 0.06, vol: 0.24, a: 0.001 }); ask(k, 0.14, k.n, 0.42); k.bell(0.1, 83, 0.07, 'glass'); },
  /** Loud, out of breath, in a hurry, in capitals, and it has been in there for two years: "Juno! I'm down here. Come and get me." */
  jar_mum: (k) => { k.drum(0, 'R', 0.5, 1.3); k.tone(0, { f: 520, f2: 220, dur: 0.07, vol: 0.26, a: 0.001 }); const say = (d, f, f2, s, v, o) => voice(k, d, { pts: [[0, f * 0.94], [s * 0.25, f], [s, f2]], dur: s, type: 'triangle', form: o || [[560, 820], [1150, 1500], 2600], vol: v, a: 0.025, q: 3.6, breath: 0.3, body: 0.6, trem: [5.4, 0.1] });
    k.noise(0.1, { dur: 0.2, f: 700, f2: 1500, vol: 0.12, q: 0.8, a: 0.12 }); say(0.32, 392, 440, 0.3, 0.62); say(0.64, 330, 262, 0.42, 0.6, [[620, 420], [1000, 820], 2500]); k.noise(1.12, { dur: 0.2, f: 600, f2: 1300, vol: 0.1, q: 0.8, a: 0.1 }); [[1.34, 262, 277, 0.14], [1.5, 294, 262, 0.24], [1.78, 330, 247, 0.34]].forEach(([d, f, f2, s]) => say(d, f, f2, s, 0.46)); [[2.36, 294, 311, 0.2], [2.6, 277, 262, 0.1], [2.72, 311, 330, 0.18], [2.94, 349, 220, 0.5]].forEach(([d, f, f2, s]) => say(d, f, f2, s, 0.5)); },
  /** All over the sea bed; and this time nobody shuts a door on it. */
  jars_asking: (k) => { for (let i = 0; i < 14; i++) { const d = 0.1 + i * 0.27 + R(0, 0.08); k.drum(d - 0.06, 'R', 0.2, 1.5); const [q, type] = PEOPLE[i % 6], f = 196 * q; for (const [t, r, s] of [[0, 1, 0.16], [0.2, 1.26, 0.18], [0.42, 1.5, 0.4]]) voice(k, d + t, { pts: [[0, f * r * 0.97], [s, f * r * 1.03]], dur: s, type, form: [[520, 740], [1150, 1500], 2500], vol: 0.17, a: 0.03, q: 3.4, breath: 0.2, body: 0.5 }); k.bell(d + 0.42, [67, 71, 74, 79, 83][i % 5], 0.12, 'glass'); } },
  // ---- in the night, when nobody is looking
  mitten_up: (k) => { k.noise(0, { dur: 1.1, type: 'lowpass', f: 180, f2: 460, vol: 0.24, a: 0.5 }); [0.7, 0.86, 1.2].forEach((d, i) => k.drum(d, 'Y', 0.24 - i * 0.05, R(0.7, 0.9))); k.noise(0.8, { dur: 0.36, f: 900, f2: 1400, vol: 0.05, q: 0.6, a: 0.12 }); },
  wring: (k) => { [0, 0.42].forEach((d) => { k.noise(d, { dur: 0.34, f: 620, f2: 1050, vol: 0.18, q: 1.8, a: 0.14, trem: [19, 0.6] }); for (let i = 0; i < 6; i++) k.drum(d + 0.18 + i * 0.05, 'Y', R(0.12, 0.26), R(0.9, 1.3)); }); k.drum(0.98, 'Y', 0.2, 0.9); },
  bucket: (k) => { k.tone(0, { f: 392, f2: 380, dur: 0.4, vol: 0.12, type: 'triangle', a: 0.002 }); k.drum(0, 'O', 0.4, 1.4); k.drum(0.02, 'A', 0.12, 0.7); k.noise(0.02, { dur: 0.22, type: 'lowpass', f: 700, f2: 300, vol: 0.12, a: 0.02 }); k.drum(0.26, 'A', 0.06, 0.9); },
  bucket_drip: (k) => { const m = BUCKET[((Math.floor(k.n) % 12) + 12) % 12]; k.drum(0, 'Y', 0.5, 0.75 + (m - 57) * 0.024); k.tone(0.01, { f: hz(m), dur: 0.5, vol: 0.1, type: 'triangle', a: 0.002 }); },
  tuck: (k) => { k.noise(0, { dur: 0.42, f: 700, f2: 480, vol: 0.13, q: 0.6, a: 0.16 }); k.drum(0.4, 'L', 0.16, 0.7); [0.56, 0.74].forEach((d) => { k.noise(d, { dur: 0.1, type: 'lowpass', f: 420, f2: 200, vol: 0.22, a: 0.012 }); k.tone(d, { f: 96, f2: 72, dur: 0.1, vol: 0.12 }); }); },
  mitten_pat: (k) => { [0, 0.2].forEach((d) => { k.noise(d, { dur: 0.12, type: 'lowpass', f: 480, f2: 200, vol: 0.34, a: 0.01 }); k.tone(d, { f: 118, f2: 80, dur: 0.12, vol: 0.2, a: 0.004 }); }); },
  mitten_gone: (k) => { k.noise(0, { dur: 0.7, type: 'lowpass', f: 480, f2: 170, vol: 0.24, a: 0.1 }); bubbles(k, 0.25, 4, 0.5, 0.045, 300); k.drum(0.95, 'Y', 0.2, 0.7); },
  spoon_hook: (k) => { k.tone(0, { f: 2420, dur: 0.3, vol: 0.08, a: 0.001 }); k.tone(0, { f: 3890, dur: 0.16, vol: 0.04, a: 0.001 }); [0.16, 0.27, 0.36, 0.43].forEach((d, i) => k.tone(d, { f: 2420, dur: 0.08, vol: 0.05 * 0.7 ** i, a: 0.001 })); },
  // ---- the chain
  chain_groan: (k) => { groan(k, 0, 46, 1.7, 0.34); groan(k, 0.5, 69, 1.1, 0.16); links(k, 0.2, 5, 1.3, 0.2, 0.6); k.drum(0.05, 'B', 0.5, 0.7); },
  chain_slip: (k) => { links(k, 0, 7, 0.55, 0.34, 0.62); groan(k, 0, 58, 0.6, 0.22); k.noise(0, { dur: 0.6, type: 'lowpass', f: 700, f2: 240, vol: 0.4, a: 0.02, trem: [23, 0.7] }); k.drum(0.58, 'O', 0.9, 0.62); },
  shackle_on: (k) => { k.drum(0, 'A', 0.34, 0.8); k.drum(0.02, 'W', 0.6, 0.9); hinge(k, 0.14, 240, 0.2, 0.08); hinge(k, 0.38, 262, 0.2, 0.08); k.drum(0.64, 'W', 0.8, 0.66); k.bell(0.64, 62, 0.34); },
  /** Heave. Very many people, once. */
  haul: (k) => { k.tone(0, { pts: [[0, 92], [0.3, 124], [0.8, 108]], dur: 0.85, type: 'sawtooth', lp: 700, vol: 0.2, a: 0.1, trem: [24, 0.9, 'square'] }); PEOPLE.forEach(([q, type], i) => { const f = 138 * q; voice(k, 0.03 + i * 0.022, { pts: [[0, f * 0.9], [0.16, f * 1.24], [0.5, f * 0.86]], dur: 0.54, type, form: [[460, 640], [900, 1150], 2300], vol: 0.24, a: 0.05, q: 3.2, breath: 0.5, body: 0.5 }); }); k.drum(0.1, 'O', 0.7, 0.7); [0.08, 0.13, 0.2].forEach((d) => k.drum(d, 'S', 0.24, R(0.7, 0.85))); links(k, 0.3, 3, 0.35, 0.2, 0.6); },
  anchor_shift: (k) => { groan(k, 0, 38, 1.4, 0.4); k.drum(0.2, 'G', 0.8, 0.6); k.noise(0, { dur: 1.4, type: 'lowpass', f: 160, f2: 420, f3: 120, vol: 0.6, a: 0.3, trem: [12, 0.6] }); links(k, 0.9, 4, 0.5, 0.24, 0.5); },
  /** Three hundred years, and then it is simply out. */
  anchor_out: (k) => { groan(k, 0, 44, 0.7, 0.4); k.tone(0.62, { f: 150, f2: 480, dur: 0.12, vol: 0.5, a: 0.004 }); k.drum(0.72, 'G', 1, 0.62); k.drum(0.72, 'K', 1, 0.7); k.noise(0.7, { dur: 1.7, type: 'lowpass', f: 2200, f2: 140, vol: 0.7, a: 0.006 }); links(k, 0.9, 12, 1.3, 0.34, 0.55); bubbles(k, 0.8, 24, 1.6, 0.08, 240); k.drum(2.3, 'O', 1, 0.45); k.drum(2.3, 'A', 0.4, 0.36); },
  chain_down: (k) => { links(k, 0, 24, 1.8, 0.4, 0.6); k.noise(0, { dur: 1.9, type: 'lowpass', f: 900, f2: 200, vol: 0.4, a: 0.05, trem: [19, 0.6] }); k.drum(1.9, 'O', 1, 0.55); },
  // ---- Lurelorn
  lure_twitch: (k) => { k.drum(0, 'G', 0.8, 0.55); groan(k, 0.05, 52, 0.7, 0.28); links(k, 0.1, 6, 0.6, 0.28, 0.6); k.noise(0, { dur: 0.8, type: 'lowpass', f: 420, f2: 120, vol: 0.5, a: 0.04 }); },
  /** It is only loud because it is so large. Listen to where it goes: up. */
  lure_roar: (k) => { for (const [f, v] of [[41, 0.9], [62, 0.6], [82.4, 0.4]]) voice(k, 0, { pts: [[0, f * 0.8], [0.4, f * 1.2], [1.3, f * 1.1], [2.2, f * 1.7]], dur: 2.3, form: [[240, 620], [700, 1100], 2000], vol: v, trem: [17, 0.55], breath: 0.6, a: 0.14, body: 0.8 }); k.noise(0.1, { dur: 2.1, type: 'lowpass', f: 900, f2: 160, vol: 0.6, a: 0.2, trem: [15, 0.5] }); links(k, 0.5, 9, 1.5, 0.22, 0.6); voice(k, 1.3, { pts: [[0, 262], [0.5, 330], [1, 466]], dur: 1.05, type: 'triangle', form: [[500, 760], 1300], vol: 0.18, a: 0.3, breath: 0.4 }); },
  lure_bite: (k) => { k.noise(0, { dur: 0.22, f: 300, f2: 900, vol: 0.4, q: 1, a: 0.18 }); k.drum(0.22, 'W', 1, 0.4); k.drum(0.22, 'G', 1, 0.7); for (let i = 0; i < 7; i++) k.drum(0.22 + i * 0.012, 'R', 0.4, R(1.1, 1.9)); bubbles(k, 0.3, 14, 0.6, 0.08, 260); },
  lure_shut: (k) => { groan(k, 0, 42, 1.2, 0.2); k.noise(0.1, { dur: 1.3, type: 'lowpass', f: 480, f2: 150, vol: 0.4, a: 0.5 }); k.drum(1.4, 'G', 0.7, 0.5); k.drum(1.4, 'W', 0.6, 0.36); voice(k, 1.7, { pts: [[0, 58], [0.4, 74], [1.2, 49]], dur: 1.3, form: [[260, 420], 760], vol: 0.5, a: 0.3, breath: 0.6, body: 0.9 }); },
  lure_cough: (k) => { for (const [d, f, v] of [[0, 62, 0.6], [0.44, 70, 0.9]]) { voice(k, d, { pts: [[0, f * 1.5], [0.08, f * 1.8], [0.3, f * 0.8]], dur: 0.34, form: [[420, 700], 980], vol: v, a: 0.012, breath: 0.9, body: 0.8 }); k.noise(d, { dur: 0.32, type: 'lowpass', f: 1500, f2: 260, vol: v * 0.6, a: 0.006 }); } bubbles(k, 0.6, 16, 0.8, 0.09, 300); k.bell(0.9, 79, 0.5); k.bell(1.08, 86, 0.4, 'glass'); k.drum(1.5, 'A', 0.24, 1.2); k.bell(1.5, 74, 0.34); },
  /** On, and it stays on. */
  lure_light: (k) => { k.drum(0, 'O', 0.5, 0.8); [55, 62, 67, 71, 74].forEach((m, i) => { k.tone(0.05 + i * 0.12, { f: hz(m), dur: 3 - i * 0.2, type: 'triangle', vol: 0.1, a: 0.5, hold: 1.4 }); k.bell(0.1 + i * 0.12, m + 12, 0.14, 'glass'); }); k.noise(0, { dur: 2.6, f: 500, f2: 1500, vol: 0.07, q: 0.8, a: 1.2 }); },
  far_light: (k) => { k.tone(0, { pts: [[0, 98], [1.6, 110], [3.3, 92]], dur: 3.4, type: 'triangle', vol: 0.2, a: 1.4, hold: 1.8 }); k.tone(0, { pts: [[0, 196.5], [1.6, 221], [3.3, 184]], dur: 3.4, vol: 0.1, a: 1.5, hold: 1.8 }); k.noise(0, { dur: 3.4, f: 260, f2: 1500, f3: 240, vol: 0.16, q: 0.7, a: 1.5, hold: 1.8 }); k.tone(0.9, { f: hz(BLINK - 12), dur: 1.6, vol: 0.03, a: 0.7 }); },
  lamp_short: (k) => { k.drum(0, 'Q', 0.4, 0.7); k.tone(0, { f: hz(BLINK - 24), dur: 0.2, vol: 0.2, a: 0.01, hold: 0.14, type: 'triangle' }); },
  lamp_long: (k) => { k.drum(0, 'Q', 0.4, 0.7); k.tone(0, { f: hz(BLINK - 24), dur: 0.62, vol: 0.2, a: 0.01, hold: 0.54, type: 'triangle' }); k.drum(0.6, 'Q', 0.26, 0.6); },
  // ---- and now somebody has said it. One note; it is not loud
  help_word: (k) => { k.till(5); k.e.hum(k.o, k.t + 0.01, 74 + st(k), 3.4, 1.7, null); k.tone(0.02, { f: hz(74), dur: 4.4, type: 'triangle', vol: 0.09, a: 0.3, hold: 1.6 }); k.bell(0.02, 74, 0.3, 'glass'); },
  /** Wool on iron. It has hold of it. */
  help_hand: (k) => { k.noise(0, { dur: 0.3, type: 'lowpass', f: 600, f2: 240, vol: 0.4, a: 0.03 }); k.drum(0.02, 'O', 0.7, 0.62); k.tone(0, { f: 98, f2: 73.4, dur: 0.5, vol: 0.3, a: 0.01 }); links(k, 0.06, 2, 0.2, 0.2, 0.55); groan(k, 0.15, 49, 0.9, 0.12); },
  help_all: (k) => { SFX7.haul(k); k.drum(0.02, 'G', 0.8, 0.8); },
  // ---- people
  bosun_whistle: (k) => { k.tone(0, { pts: [[0, 1320], [0.12, 1980], [0.6, 1990], [0.74, 1330], [1.1, 1320]], dur: 1.15, vol: 0.14, a: 0.02, hold: 0.95, trem: [27, 0.35] }); k.noise(0, { dur: 1.1, f: 2100, vol: 0.05, q: 2, a: 0.03 }); },
  clam_shut: (k) => { k.noise(0, { dur: 0.12, f: 500, f2: 1400, vol: 0.24, a: 0.09 }); k.drum(0.12, 'W', 1, 0.6); k.drum(0.12, 'O', 1, 0.95); k.drum(0.12, 'P', 0.7, 0.9); bubbles(k, 0.18, 8, 0.4, 0.07, 340); },
  clam_talk: (k) => { for (let i = 0, d = 0; i < 9; i++) { const f = R(250, 390); voice(k, d, { pts: [[0, f], [0.07, f * R(0.86, 1.2)]], dur: 0.09, type: 'triangle', form: [[480, 760], 1300], vol: 0.4, a: 0.012, breath: 0.2, body: 0.7 }); if (i % 3 === 2) k.drum(d + 0.05, 'W', 0.3, 1.3); d += R(0.09, 0.14); } },
  foot_out: (k) => { groan(k, 0, 120, 0.5, 0.12); k.tone(0.5, { f: 180, f2: 620, dur: 0.1, vol: 0.5, a: 0.003 }); k.noise(0.5, { dur: 0.2, f: 1100, f2: 500, vol: 0.3 }); k.drum(0.62, 'U', 0.3, 1.4); bubbles(k, 0.6, 10, 0.5, 0.08, 360); },
  ticket: (k) => { k.drum(0, 'P', 0.9, 1.1); k.noise(0.12, { dur: 0.14, f: 2600, f2: 3400, vol: 0.12, q: 1.4, trem: [52, 0.8] }); k.bell(0.3, 84, 0.3); },
  register: (k) => { [0, 0.07, 0.13].forEach((d) => k.drum(d, 'W', 0.4, 1.2)); k.bell(0.22, 88, 0.5); k.drum(0.24, 'O', 0.5, 1.2); [0.3, 0.36, 0.41].forEach((d) => k.drum(d, 'J', 0.4, R(0.9, 1.2))); },
  tea_pour: (k) => { k.noise(0, { dur: 1.2, f: 760, f2: 1500, vol: 0.12, q: 1.6, a: 0.08, hold: 0.9, trem: [15, 0.4] }); for (let i = 0; i < 9; i++) k.tone(0.1 + i * 0.12, { f: 430 + i * 46, f2: 560 + i * 60, dur: 0.07, vol: 0.05 }); k.tone(1.24, { f: 2310, dur: 0.2, vol: 0.05, a: 0.001 }); },
  tea_tap: (k) => { hinge(k, 0, 320, 0.14, 0.07); SFX7.tea_pour(k); k.drum(1.3, 'W', 0.3, 1.4); },
  egg_tap: (k) => { [0, 0.17, 0.32].forEach((d, i) => { k.drum(d, 'N', 0.4, 0.8 + i * 0.05); k.noise(d, { dur: 0.03, f: 2400, vol: 0.16 + i * 0.05, a: 0.001 }); }); k.crackle(0.34, 6, 0.14, 0.12, 1600, 4200); },
  pencil_short: (k) => { k.noise(0, { dur: 0.08, f: 3000, f2: 2500, vol: 0.2, q: 0.9, a: 0.012 }); k.drum(0, 'Q', 0.14, 0.6); },
  pencil_long: (k) => { k.noise(0, { dur: 0.3, f: 2500, f2: 3300, vol: 0.2, q: 0.9, a: 0.04, trem: [31, 0.3] }); k.drum(0, 'Q', 0.14, 0.6); },
  wire_wrong: (k) => { k.tone(0, { f: 98, dur: 0.24, type: 'sawtooth', lp: 1100, vol: 0.2, trem: [49, 0.95, 'square'] }); k.crackle(0, 9, 0.2, 0.2); k.tone(0.26, { f: 180, f2: 90, dur: 0.18, vol: 0.12 }); },
  wire_right: (k) => { k.crackle(0, 4, 0.06, 0.14); k.tone(0.05, { f: 196, f2: 392, dur: 0.3, type: 'triangle', vol: 0.12, a: 0.06 }); k.bell(0.12, 79, 0.3, 'glass'); },
  lights_on: (k) => { [67, 69, 71, 74, 76, 79, 81, 83].forEach((m, i) => { k.drum(i * 0.09, 'R', 0.14, 1.6); k.bell(i * 0.09, m, 0.22, 'glass'); }); k.tone(0.1, { pts: [[0, 98], [0.9, 196]], dur: 1.5, type: 'triangle', vol: 0.1, a: 0.5 }); },
  pot_snap: (k) => { k.drum(0, 'W', 0.6, 1.2); k.drum(0.05, 'W', 0.44, 1.5); [0.2, 0.28, 0.36].forEach((d) => k.drum(d, 'R', 0.26, 1.7)); hinge(k, 0.4, 210, 0.2, 0.06); },
  /** It turns on its edge, and turns, and has not made up its mind. */
  penny_edge: (k) => { for (let i = 0, d = 0; d < 3; i++) { const u = d / 3; k.tone(d, { f: 3100 + 260 * (i % 2), dur: 0.09, vol: 0.05 * (1 - u * 0.4), a: 0.002 }); k.tone(d, { f: 1480, dur: 0.07, vol: 0.02, a: 0.002 }); d += 0.05 + 0.055 * (1 - u); } },
  knit: (k) => { for (let i = 0; i < 7; i++) { k.drum(i * 0.13, 'N', 0.16, i % 2 ? 0.62 : 0.7); k.noise(i * 0.13 + 0.03, { dur: 0.07, f: 620, f2: 480, vol: 0.05, q: 0.7, a: 0.02 }); } },
  squeak: (k) => { [0, 0.19].forEach((d, i) => k.tone(d, { pts: [[0, 620 - i * 90], [0.08, 910 - i * 120], [0.15, 700 - i * 90]], dur: 0.16, type: 'triangle', vol: 0.16, a: 0.012, trem: [37, 0.5] })); },
  key: (k) => { [0, 0.06, 0.13].forEach((d, i) => k.tone(d, { f: 2700 + i * 420, dur: 0.14, vol: 0.07, a: 0.001 })); k.drum(0.24, 'W', 0.5, 1.3); k.drum(0.3, 'A', 0.12, 1.4); },
  bubble: (k) => { bubbles(k, 0, 9, 0.7, 0.12, 250); k.tone(0.05, { f: 120, f2: 260, dur: 0.3, vol: 0.16, a: 0.04 }); },
  pop: (k) => { k.tone(0, { f: 190, f2: 700, dur: 0.09, vol: 0.6, a: 0.002 }); k.noise(0, { dur: 0.16, f: 1200, f2: 500, vol: 0.34, a: 0.001 }); k.drum(0.1, 'U', 0.3, 1.4); bubbles(k, 0.08, 12, 0.6, 0.09, 360); },
  clonk: (k) => { k.bell(0, 62, 0.5); k.drum(0, 'O', 0.7, 1); k.bell(0.24, 62, 0.24); k.drum(0.24, 'W', 0.3, 0.9); k.bell(0.38, 74, 0.14, 'glass'); },
  /** A spoon, a rope, a hammer, a cup: they all put down what they were holding. */
  putdown: (k) => { const w = Math.floor(R(0, 4)); if (w === 0) { k.tone(0, { f: 2420, dur: 0.2, vol: 0.1, a: 0.001 }); k.drum(0, 'N', 0.3, 0.7); } else if (w === 1) { k.drum(0, 'W', 0.6, 0.72); k.drum(0.02, 'O', 0.4, 1.3); } else if (w === 2) { k.drum(0, 'A', 0.24, 0.8); k.drum(0.01, 'O', 0.5, 1.2); } else { k.noise(0, { dur: 0.2, type: 'lowpass', f: 700, f2: 240, vol: 0.34, a: 0.008 }); k.drum(0.02, 'O', 0.5, 1.5); } },
  /** For calling assistants. It has never been used. */
  florin_whistle: (k) => { [[0, 0.16], [0.24, 0.5]].forEach(([d, s]) => { k.tone(d, { pts: [[0, 2250], [0.04, 2480], [s, 2440]], dur: s + 0.05, vol: 0.13, a: 0.012, hold: s * 0.8, trem: [33, 0.55] }); k.noise(d, { dur: s, f: 2600, vol: 0.06, q: 2.4, a: 0.01 }); }); },
  whale: (k) => { k.tone(0, { pts: [[0, 110], [0.9, 165], [2, 147], [3, 208]], dur: 3.1, vol: 0.34, a: 0.6, hold: 2, trem: [4.6, 0.25] }); k.tone(0.05, { pts: [[0, 221], [0.9, 330], [2, 295], [3, 416]], dur: 2.8, vol: 0.08, a: 0.7, hold: 1.7 }); k.noise(0, { dur: 2.8, type: 'lowpass', f: 190, f2: 420, vol: 0.2, a: 1 }); },
  /** A red hill moves one arm. */
  hill_stir: (k) => { k.noise(0, { dur: 1.7, type: 'lowpass', f: 150, f2: 420, f3: 170, vol: 0.8, a: 0.5, trem: [7, 0.4] }); voice(k, 0.2, { pts: [[0, 74], [0.5, 98], [1.4, 82]], dur: 1.5, form: [[280, 420], 760], vol: 0.5, a: 0.3, body: 0.9, breath: 0.3 }); for (let i = 0; i < 5; i++) k.drum(0.3 + i * 0.21, 'O', 0.3, R(0.6, 0.8)); k.crackle(0.4, 9, 1, 0.07, 700, 1800); },
  /** And she remembers. */
  warm_up: (k) => { [55, 62, 67, 71, 74, 79].forEach((m, i) => { k.tone(i * 0.16, { f: hz(m), dur: 2.8 - i * 0.2, type: 'triangle', vol: 0.09, a: 0.5, hold: 1 }); k.bell(0.1 + i * 0.16, m + 12, 0.13, 'glass'); }); voice(k, 0.3, { pts: [[0, 147], [0.5, 196], [1.4, 185]], dur: 1.6, form: [[420, 640], 1000], vol: 0.34, a: 0.3, body: 0.9, trem: [4.6, 0.14] }); },
  quake: (k) => { k.noise(0, { dur: 2.4, type: 'lowpass', f: 120, f2: 260, f3: 90, vol: 1, a: 0.2, trem: [11, 0.7] }); [0, 0.31, 0.7, 1.2].forEach((d, i) => k.drum(d, 'G', 0.9 - i * 0.16, 0.5)); groan(k, 0.3, 40, 1.8, 0.3); links(k, 0.5, 8, 1.4, 0.2, 0.6); k.crackle(0.2, 16, 1.8, 0.12, 500, 2200); },
  /** In. ... And out. As big as a harbour, and asleep on its feet. */
  lure_breath: (k) => { k.noise(0, { dur: 1.5, type: 'lowpass', f: 140, f2: 420, vol: 0.6, a: 0.7 }); k.noise(1.6, { dur: 1.7, type: 'lowpass', f: 380, f2: 110, vol: 0.7, a: 0.25 }); voice(k, 1.65, { pts: [[0, 62], [0.5, 54], [1.4, 43]], dur: 1.5, form: [[260, 420], 720], vol: 0.6, a: 0.2, trem: [12, 0.5], breath: 0.6, body: 0.8 }); links(k, 1.9, 4, 0.8, 0.16, 0.6); },
  knock_hull: (k) => { [0, 0.22, 0.44].forEach((d) => { k.drum(d, 'E', 0.6, 0.8); k.drum(d, 'O', 0.4, 1.2); k.tone(d, { f: 262, dur: 0.4, vol: 0.05, type: 'triangle', a: 0.002 }); }); },
};
export const GAIN7 = { surface_down: 1.5, step_deep: 3, bubble_pop: 2, lamp_drown: 1.6, needle: 2.6, spoon_hook: 1.8, mitten_gone: 1.4, tuck: 1.4, pencil_short: 4.5, pencil_long: 2.4, wire_wrong: 1.9, tea_pour: 1.7, tea_tap: 1.5, penny_edge: 2, lamp_short: 0.7, lamp_long: 0.7, far_light: 0.6, lure_light: 0.75, help_word: 0.3, help_all: 0.9, hold_wheel: 0.75, hatch_shut: 0.75, hatch_open: 0.8, bosun_whistle: 0.7, hold_done: 0.8, lift_stop: 0.8, quake: 0.8, whale: 0.45, hill_stir: 0.7, warm_up: 0.75, putdown: 3, squeak: 1.5, florin_whistle: 0.7, chain_slip: 0.9, jar_ask: 0.85, clam_talk: 0.8, knock_hull: 0.8 };
export const ALIAS7 = { water_in: 'hold_fill', water_out: 'hold_drain', wheel_hold: 'hold_wheel', lift: 'lift_up', pump: 'pump_on', chain: 'chain_groan', shackle: 'shackle_on', mitten: 'mitten_up', drip: 'bucket_drip', surface: 'surface_up', whistle_bosun: 'bosun_whistle', stamp_ticket: 'ticket', cough: 'lure_cough', help: 'help_word', dhelp: 'help_word', farlight: 'far_light', cloth: 'tuck', jaropen: 'jar_open', pencil: 'pencil_short', housewarm: 'warm_up', lure_cry: 'lure_roar', chain_drag: 'chain_slip', grab: 'help_hand', whistle: 'florin_whistle', thud: 'crate_down', heave: 'haul', lamp_turn: 'lure_light', spark: 'wire_wrong', lamp_on: 'wire_right', winch: 'wheel_two' };
/** Everyday words that mean something else down here. */
export const HERE7 = { step_sand: 'step_deep', step_grass: 'step_deep', step_water: 'step_deep', step_metal: 'step_iron', step_brass: 'step_iron', wheel_turn: 'hold_wheel', water_up: 'hold_fill', water_down: 'hold_drain', door_open: 'hatch_open', door_shut: 'hatch_shut', ring_light: 'lamp_dry', ring_done: 'hold_done', hatch: 'hatch_open', ice_creak: 'chain_groan' };

/* ------------------------------------------------------------------ cries */
export const CRIES7 = {
  limplet(k) { // shlup. A very small "oh". Shlup
    const shlup = (d, v) => { k.tone(d, { pts: [[0, 190], [0.05, 120], [0.11, 330]], dur: 0.13, vol: v, a: 0.006 }); k.noise(d, { dur: 0.1, f: 700, f2: 1500, vol: v * 0.4, q: 1.2, a: 0.02 }); }; shlup(0, 0.6); voice(k, 0.22, { pts: [[0, 520], [0.08, 660], [0.26, 590]], dur: 0.28, type: 'triangle', form: [[420, 620], 1000], vol: 0.6, a: 0.03, body: 0.9 }); shlup(0.62, 0.44); },
  limpossible(k) { // a door knocker, twice. Nobody gets up. "Mm"
    [0, 0.26].forEach((d) => { k.drum(d, 'A', 0.4, 0.7); k.drum(d, 'O', 0.9, 0.85); k.drum(d, 'W', 0.6, 0.6); }); voice(k, 0.62, { pts: [[0, 92], [0.3, 104], [1, 74]], dur: 1.05, form: [[240, 330], 700], vol: 0.85, a: 0.12, body: 1, breath: 0.15 }); k.noise(0.6, { dur: 1.1, type: 'lowpass', f: 240, f2: 120, vol: 0.5, a: 0.3, trem: [11, 0.6] }); k.drum(1.6, 'O', 0.7, 0.6); },
  sprattle(k) { // thirty of them say it together. One of them does not
    for (let i = 0; i < 7; i++) { const f = R(900, 1150); voice(k, i * 0.021, { pts: [[0, f], [0.06, f * 1.4], [0.13, f * 1.1]], dur: 0.14, type: 'triangle', form: [1200, 2400], vol: 0.16, a: 0.008 }); } k.noise(0.02, { dur: 0.3, f: 1600, f2: 2600, vol: 0.18, q: 0.8, a: 0.05, trem: [33, 0.8] }); voice(k, 0.4, { pts: [[0, 1050], [0.05, 1500], [0.12, 1180]], dur: 0.13, type: 'triangle', form: [1200, 2500], vol: 0.4, a: 0.008 }); },
  sprattalion(k) { // a trumpet the size of a pin; and then three hundred
    k.till(1.8); const s = st(k); [[0, 79, 0.1], [0.12, 79, 0.1], [0.24, 86, 0.28]].forEach(([d, m, l]) => k.e.sus(k.o, k.t + d, m + s, l, 0.7, 'horn')); for (let i = 0; i < 12; i++) { const f = R(420, 900); voice(k, 0.62 + R(0, 0.07), { pts: [[0, f * 0.9], [0.14, f * 1.25], [0.6, f * 0.8]], dur: 0.62, type: 'triangle', form: [[800, 1100], 2200], vol: 0.13, a: 0.03, breath: 0.3 }); } k.noise(0.6, { dur: 0.9, f: 900, f2: 2400, f3: 900, vol: 0.34, q: 0.7, a: 0.12, trem: [24, 0.7] }); [0.62, 0.78, 0.94, 1.1].forEach((d) => { k.drum(d, 'S', 0.4, 1); k.drum(d + 0.05, 'A', 0.12, 1.6); }); },
  clamour(k) { // and another thing, and another thing, and another BANG
    let d = 0; for (let i = 0; i < 8; i++) { const f = R(290, 420) * (1 + i * 0.03); voice(k, d, { pts: [[0, f], [0.07, f * R(0.9, 1.25)]], dur: 0.09, type: 'triangle', form: [[480, 820], 1400], vol: 0.5, a: 0.01, body: 0.7, breath: 0.15 }); d += 0.105 - i * 0.004; } k.drum(d, 'W', 1, 0.55); k.drum(d, 'O', 1, 0.8); k.drum(d, 'P', 0.7, 0.85); k.bell(d + 0.12, 83, 0.24, 'glass'); [0.3, 0.42].forEach((q) => voice(k, d + q, { pts: [[0, 180], [0.08, 150]], dur: 0.1, type: 'triangle', form: [300, 640], vol: 0.24, a: 0.01, body: 1 })); },
  hansom(k) { // hooves, very small ones, on nothing at all. "Ahem?"
    [0, 0.12, 0.3, 0.42].forEach((d, i) => k.drum(d, 'W', 0.5, i % 2 ? 1.7 : 1.45)); [[0.6, 392, 420, 0.1], [0.74, 440, 587, 0.24]].forEach(([d, f, f2, s]) => voice(k, d, { pts: [[0, f], [s, f2]], dur: s + 0.02, type: 'triangle', form: [[520, 700], 1500], vol: 0.8, a: 0.015, breath: 0.25, body: 0.6 })); k.bell(1, 81, 0.16); },
  seahearse(k) { // one bell. After you. No, no. After you
    k.bell(0, 57, 0.5); k.till(2.4); [0.34, 0.62, 1.02, 1.3].forEach((d, i) => k.drum(d, 'W', 0.34, i % 2 ? 1.1 : 0.92)); [[0.3, 220, 0.5], [0.95, 196, 0.42], [1.45, 165, 0.85]].forEach(([d, f, s], i) => { voice(k, d, { pts: [[0, f * 0.94], [s * 0.35, f * 1.08], [s, f * (i === 2 ? 0.88 : 0.98)]], dur: s, form: [[380, 560], [860, 1080], 2300], vol: 0.52, a: 0.06, breath: 0.2, body: 0.7, trem: [5, 0.16] }); }); k.noise(0.3, { dur: 1.9, f: 420, f2: 260, vol: 0.12, q: 0.7, a: 0.5 }); k.bell(1.5, 81, 0.14, 'glass'); },
  helmit(k) { // claws on copper; it looks out; it is only you
    [0, 0.05, 0.11, 0.15].forEach((d) => { k.drum(d, 'R', 0.4, 1.8); k.tone(d, { f: 1250, dur: 0.12, vol: 0.05, a: 0.001 }); }); hinge(k, 0.26, 420, 0.16, 0.12); voice(k, 0.48, { pts: [[0, 300], [0.07, 440], [0.2, 350]], dur: 0.24, type: 'square', form: [[620, 440], 1150], vol: 0.6, a: 0.02, q: 7, body: 0.5 }); k.bell(0.56, 74, 0.2); },
  helmitage(k) { // the bell of a whole house; feet being wiped, all of them; "Come in, then"
    k.bell(0, 62, 0.55); for (let i = 0; i < 6; i++) k.noise(0.24 + i * 0.09, { dur: 0.08, f: 900 + (i % 2) * 300, vol: 0.26, q: 1.1, a: 0.02 }); [[0.86, 131, 0.26], [1.14, 165, 0.2], [1.36, 110, 0.62]].forEach(([d, f, s]) => voice(k, d, { pts: [[0, f], [s * 0.4, f * 1.12], [s, f * 0.92]], dur: s, form: [[440, 300], [900, 700], 1900], vol: 0.66, a: 0.03, q: 6, body: 0.7 })); k.bell(1.4, 50, 0.3); bubbles(k, 1.3, 7, 0.6, 0.05, 260); },
  prickwick(k) { // three little flames; a draught; eek
    [76, 79, 83].forEach((m, i) => { k.noise(i * 0.08, { dur: 0.08, f: 1500 + i * 400, f2: 2600, vol: 0.12, q: 1, a: 0.02 }); k.bell(i * 0.08 + 0.02, m, 0.24, 'glass'); }); k.noise(0.34, { dur: 0.3, f: 500, f2: 1500, f3: 500, vol: 0.24, q: 0.8, a: 0.14 }); voice(k, 0.5, { pts: [[0, 880], [0.06, 1320], [0.2, 1180]], dur: 0.24, type: 'triangle', form: [1300, 2600], vol: 0.4, a: 0.008, trem: [29, 0.6] }); },
  urchandelier(k) { // it sails in, ringing, and is cross about it
    [86, 81, 83, 79, 88, 76, 84].forEach((m, i) => k.bell(i * 0.09 + R(0, 0.02), m, 0.26 - i * 0.014, 'glass')); k.shatter(0.05, 14, 1.2, 0.08); voice(k, 0.5, { pts: [[0, 294], [0.25, 440], [0.8, 392], [1.2, 277]], dur: 1.25, type: 'triangle', form: [[700, 1000], 1900, 3000], vol: 0.7, a: 0.08, trem: [9, 0.35], body: 0.4 }); k.bell(0.5, 57, 0.4); k.drum(1.6, 'A', 0.2, 1.7); },
  polypip(k) { // it has one note. LA
    voice(k, 0, { pts: [[0, 640], [0.05, 784], [0.5, 784]], dur: 0.56, type: 'triangle', form: [[640, 880], [1250, 1500], 2900], vol: 0.44, a: 0.02, body: 0.9, trem: [6.5, 0.2] }); k.tone(0, { f: 1568, dur: 0.5, vol: 0.05, a: 0.04, hold: 0.3 }); voice(k, 0.7, { pts: [[0, 784], [0.16, 784]], dur: 0.18, type: 'triangle', form: [820, 1450], vol: 0.33, a: 0.012, body: 0.9 }); },
  choralle(k) { // soprano on the left horn, bass in the feet, and one of them is late
    [[0, 98, 0.42], [0.12, 196, 0.31], [0.24, 294, 0.25], [0.44, 494, 0.21]].forEach(([d, f, v], i) => voice(k, d, { pts: [[0, f * 0.95], [0.12, f], [1, f], [1.4, f * (i === 3 ? 1.06 : 1)], [2 - d, f * (i === 3 ? 1.06 : 0.99)]], dur: 2.05 - d, type: i ? 'triangle' : 'sawtooth', form: [[480, 720], [900, 1250], 2700], vol: v, a: 0.08, trem: [5.2, 0.16], body: 0.7, breath: 0.12 })); k.drum(0, 'O', 0.8, 0.6); k.drum(0.1, 'O', 0.6, 0.55); },
  lurelorn(k) { // it is as big as a harbour, and there is an anchor in it; and at the end it goes up, like a question
    for (const [f, v] of [[38, 1], [57, 0.66], [76, 0.42]]) voice(k, 0, { pts: [[0, f * 0.8], [0.5, f * 1.25], [1.6, f], [2.6, f * 1.8]], dur: 2.7, form: [[230, 640], [680, 1080], 1900], vol: v, trem: [14, 0.55], breath: 0.6, a: 0.2, body: 0.8 }); groan(k, 0.4, 44, 1.6, 0.26); links(k, 0.5, 8, 1.6, 0.24, 0.55); voice(k, 1.5, { pts: [[0, 247], [0.6, 311], [1.1, 440]], dur: 1.15, type: 'triangle', form: [[480, 760], 1300], vol: 0.24, a: 0.3, breath: 0.4 }); [0, 0.13, 0.26, 0.5, 0.86, 1.22, 1.6, 1.73, 1.86].forEach((d) => k.tone(d + 0.5, { f: 1976, dur: 0.1, vol: 0.035, a: 0.01 })); },
  manyhands(k) { // eight pats, a very large lap, and "There, now"
    for (let i = 0; i < 8; i++) { k.noise(i * 0.085, { dur: 0.09, type: 'lowpass', f: 520, f2: 220, vol: 0.4 - (i % 2) * 0.1, a: 0.008 }); k.tone(i * 0.085, { f: 104 + (i % 3) * 14, f2: 76, dur: 0.09, vol: 0.22 }); } [[0.8, 147, 0.5], [1.34, 110, 1]].forEach(([d, f, s]) => { voice(k, d, { pts: [[0, f * 1.02], [s * 0.3, f * 1.16], [s, f * 0.94]], dur: s, form: [[420, 640], [820, 1050], 2300], vol: 0.72, a: 0.08, body: 0.8, breath: 0.2, trem: [4.6, 0.14] }); voice(k, d, { pts: [[0, f * 2.04], [s, f * 1.9]], dur: s, type: 'triangle', form: [560, 1100], vol: 0.2, a: 0.1 }); }); bubbles(k, 1.4, 8, 0.8, 0.05, 280); k.bell(1.36, 74, 0.2); },
};

/* ------------------------------------------------------------------ what lasts */
const wheel = (k, f, amt, param, type = 'sine') => { const g = k.G(amt, param), o = k.osc(f, g, type); return [o.frequency, g.gain]; };
/** Somewhere behind glass somebody starts to ask. */
const asking = (e, out, t, v) => { const f = pick([128, 150, 205, 236, 262]), n = 1 + Math.floor(R(0, 3)); let d = 0; for (let i = 0; i <= n; i++) { const s = R(0.1, 0.18), q = f * (1 + 0.14 * i); e.tone(out, t + d, { f: q, f2: q * (i === n ? 1.3 : 1.02), dur: s, type: 'triangle', lp: 1100, vol: v, a: 0.02, hold: s * 0.6 }); d += s + 0.03; } };
export const LOOPS7 = {
  /** You lie in it, and it takes you to work. speed in metres a second (13 is its pace). */
  flow(k) {
    const g = k.G(0), low = k.filter('lowpass', 420, 0.5, g), hg = k.G(0), high = k.filter('bandpass', 1300, 0.6, hg), t1 = k.G(0); k.loop(k.e.white, [low, high], 0.9); k.osc(98, t1); k.osc(147.4, t1); wheel(k, 0.7, 0.05, g.gain); wheel(k, 1.9, 0.02, hg.gain); let sp = 0;
    return { set({ speed = 0 }, t) { sp = clamp(speed / 13, 0, 1.3); go(g.gain, 0.08 + 0.24 * sp, t, 0.2); go(low.frequency, 260 + 420 * sp, t, 0.2); go(hg.gain, 0.01 + 0.045 * sp * sp, t, 0.2); go(high.frequency, 900 + 700 * sp, t, 0.2); go(t1.gain, 0.02 * sp, t, 0.3); }, tick: pulse(k, 0.1, (t) => { const f = R(340, 620); k.e.tone(k.out, t, { f, f2: f * 1.6, dur: 0.07, vol: 0.035 * sp, a: 0.01 }); return R(0.12, 0.34); }) };
  },
  /** Minna Ballast's six years. speed 0..1, tired 0..1: breath in, breath out, and a chain that wants oil. */
  pump(k) {
    let sp = 1, tired = 0, i = 0; const g = k.G(0), hum = k.filter('lowpass', 210, 0.7, g); k.loop(k.e.white, hum, 0.7); k.osc(65.4, k.G(0.05, g));
    return { set(q, t) { sp = clamp(q.speed ?? 1); tired = clamp(q.tired ?? 0); go(g.gain, 0.3 + 0.3 * sp, t, 0.3); }, tick: pulse(k, 0.05, (t) => { const o = i++ % 2, gap = 1.05 - 0.55 * sp + tired * 0.2 * (i % 3 === 0 ? 1 : 0); if (sp < 0.04) return 0.3; k.e.noise(k.out, t, { dur: gap * 0.9, type: 'lowpass', f: o ? 380 : 240, f2: o ? 260 : 760, vol: 0.3, a: gap * 0.35 }); k.e.drum(k.out, t, 'W', 0.34, o ? 0.7 : 0.62); k.e.drum(k.out, t + 0.02, 'O', 0.34, o ? 0.9 : 0.8); if (!o) k.e.tone(k.out, t + gap * 0.4, { pts: [[0, 610], [0.12, 760 + 120 * tired]], dur: 0.15, type: 'sawtooth', lp: 2200, vol: 0.02 + 0.03 * tired, a: 0.03, trem: [41, 0.9, 'square'] }); return gap; }) };
  },
  /** A room is filling, or emptying. k 0..1 how full; up: true or false. The note is the note of the air that is left. */
  flood(k) {
    const g = k.G(0), low = k.filter('lowpass', 700, 0.6, g), rg = k.G(0), ring = k.filter('bandpass', 300, 5, rg); k.loop(k.e.white, [low, ring], 0.95); wheel(k, 7, 0.05, g.gain); let full = 0, on = 1;
    return { set(q, t) { full = clamp(q.k ?? 0.5); on = q.up === false ? 0.7 : 1; go(g.gain, 0.4 * on, t); go(low.frequency, 500 + 900 * full, t, 0.1); go(rg.gain, 0.5 * on, t); go(ring.frequency, 170 + 520 * full * full, t, 0.1); }, tick: pulse(k, 0.05, (t) => { const f = 240 + 420 * full + R(-60, 60); k.e.tone(k.out, t, { f, f2: f * 1.5, dur: 0.06, vol: 0.06 * on, a: 0.006 }); return R(0.04, 0.11); }) };
  },
  /** It is running out over the edge, and you with it. k 0..1: how fast. */
  chaindrag(k) {
    let v = 0; const g = k.G(0), low = k.filter('lowpass', 300, 0.7, g), cut = k.G(0.5, g), o = k.osc(46, k.filter('lowpass', 340, 1, cut), 'sawtooth'); k.loop(k.e.white, low, 0.7); wheel(k, 15, 0.5, cut.gain, 'square'); void o;
    return { set(q, t) { v = clamp(q.k ?? 0.5); go(g.gain, 0.16 + 0.3 * v, t, 0.15); go(low.frequency, 200 + 340 * v, t, 0.15); }, tick: pulse(k, 0.05, (t) => { if (v > 0.03) { const r = R(0.52, 0.66); k.e.drum(k.out, t, 'A', 0.16 + 0.2 * v, r); k.e.drum(k.out, t, 'W', 0.4 + 0.3 * v, r); k.e.drum(k.out, t, 'O', 0.3, 0.7); } return 0.62 - 0.5 * v; }) };
  },
  /** It is behind you, and it is not even looking. near 0..1. Water that is pushed, a very slow heart, and iron. */
  lurenear(k) {
    const g = k.G(0), low = k.filter('lowpass', 130, 0.7, g), hg = k.G(0); k.loop(k.e.white, low, 0.7); k.osc(41.2, hg); k.osc(61.9, hg); wheel(k, 0.55, 0.12, g.gain); let near = 0.5, i = 0;
    return { set(q, t) { near = clamp(q.near ?? 0.5); go(g.gain, 0.2 + 0.55 * near, t, 0.3); go(low.frequency, 90 + 170 * near, t, 0.3); go(hg.gain, 0.05 + 0.13 * near, t, 0.3); }, tick: pulse(k, 0.1, (t) => { k.e.drum(k.out, t, 'O', 0.4 + 0.5 * near, 0.52); if (i++ % 3 === 2) { k.e.tone(k.out, t + 0.3, { pts: [[0, 58], [0.4, 74], [0.9, 62]], dur: 0.95, type: 'sawtooth', lp: 420, vol: 0.1 + 0.14 * near, a: 0.2, trem: [16, 0.9, 'square'] }); if (near > 0.4) for (let j = 0; j < 3; j++) k.e.drum(k.out, t + 0.5 + j * 0.16, 'A', 0.12 * near, 0.6); } return 1.5 - 0.6 * near; }) };
  },
  /** Thousands of jars, and in every one of them somebody was only going to ask. near 0..1. */
  askings(k) {
    let near = 0.5; const g = k.G(1), hg = k.G(0), hiss = k.filter('bandpass', 1500, 2.2, hg); k.loop(k.e.white, hiss, 0.9); return { set(q, t) { near = clamp(q.near ?? 0.5); go(g.gain, 0.25 + 0.75 * near, t, 0.3); go(hg.gain, 0.01 + 0.015 * near, t, 0.3); }, tick: pulse(k, 0.1, (t) => { asking(k.e, g, t, R(0.05, 0.12)); if (Math.random() < 0.5) whisper(k.e, g, t + R(0.1, 0.4), 3, 0.05); if (Math.random() < 0.12) k.e.bell(g, t, pick([79, 83, 86]), 0.03, { kind: 'glass', len: 2.4 }); return R(0.24, 0.8) * (1.6 - near); }) };
  },
};
export const FADE7 = { flow: [0.25, 0.5, 0.12], pump: [0.6, 0.5, 0.18], flood: [0.15, 0.4, 0.25], chaindrag: [0.2, 0.5, 0.2], lurenear: [0.8, 1, 0.25], askings: [0.8, 1, 0.5] };
export const DEMO7 = { flow: (u) => ({ speed: 13 * Math.min(1, u * 3) }), pump: (u) => ({ speed: 1 - u * 0.7, tired: u }), flood: (u) => ({ k: u, up: true }), chaindrag: (u) => ({ k: u }), lurenear: (u) => ({ near: u }), askings: (u) => ({ near: u }) };

/* ------------------------------------------------------------------ the air. Water, a long way off; and it may sound like water */
const rise = (k, t, n, v, f = R(260, 420)) => { let d = 0; for (let i = 0; i < n; i++) { const q = f * (1 + 0.09 * i) * R(0.94, 1.06); k.e.tone(k.out, t + d, { f: q, f2: q * 1.5, dur: R(0.05, 0.09), vol: v * R(0.5, 1), a: 0.01 }); d += R(0.05, 0.13); } };
const drop = (k, t, v) => { const m = pick(BUCKET); k.e.drum(k.out, t, 'Y', v, 0.75 + (m - 57) * 0.024); k.e.tone(k.out, t + 0.01, { f: hz(m), dur: 0.4, vol: v * 0.2, type: 'triangle', a: 0.002 }); };
const murmur = (k, t, v) => { const b = pick([118, 142, 196, 224, 255]); let d = 0; for (let i = 0, n = 3 + Math.floor(R(0, 5)); i < n; i++) { const s = R(0.09, 0.2), f = b * R(0.9, 1.22); k.e.tone(k.out, t + d, { f, f2: f * R(0.86, 1.08), dur: s, type: 'sawtooth', lp: R(380, 700), vol: v, a: 0.03, hold: s * 0.5 }); d += s + R(0.01, 0.05); } };
export const AIR7 = {
  // the sea, from underneath
  seabed(k, now) { k.hiss('lowpass', 130, 0.5, 0.34, [[0.05, 0.12], [0.031, 40, 'f']]); k.hiss('bandpass', 420, 0.6, 0.05, [[0.09, 0.025], [0.06, 140, 'f']]); now([2.5, 9], (t) => rise(k, t, 2 + Math.floor(R(0, 5)), R(0.02, 0.05))); now([7, 20], (t) => k.e.noise(k.out, t, { dur: 2.2, type: 'lowpass', f: 160, f2: 380, f3: 140, vol: 0.1, a: 0.9 })); },
  // somebody very large, a very long way off, and nobody that we know
  farsong(k, now) { now([13, 34], (t) => { const f = R(98, 150), up = Math.random() < 0.5; k.e.tone(k.out, t, { pts: [[0, f], [0.9, f * (up ? 1.5 : 1.12)], [2.2, f * (up ? 1.34 : 0.75)], [3.2, f * (up ? 1.9 : 0.7)]], dur: 3.3, vol: 0.05, a: 0.7, hold: 2, trem: [4.6, 0.25] }); k.e.tone(k.out, t + 0.05, { pts: [[0, f * 2.01], [0.9, f * (up ? 3 : 2.2)], [2.2, f * (up ? 2.7 : 1.5)]], dur: 2.8, vol: 0.018, a: 0.8 }); }); },
  // eleven bells on eleven chains
  chains(k, now) { now([5, 15], (t) => { const f = R(58, 92); k.e.tone(k.out, t, { pts: [[0, f], [0.4, f * 1.24], [1.1, f * 0.98]], dur: 1.2, type: 'sawtooth', lp: 460, vol: 0.075, a: 0.25, trem: [R(13, 20), 0.9, 'square'] }); if (Math.random() < 0.5) k.e.drum(k.out, t + R(0.4, 1), 'A', 0.05, R(0.55, 0.75)); }); now([9, 26], (t) => k.e.bell(k.out, t, pick([43, 45, 48, 50]), 0.05)); },
  // Plumb: tea, spoons, nineteen buckets, and people who are fine
  plumbers(k, now) { now([1.4, 4.4], (t) => drop(k, t, R(0.08, 0.18))); now([4, 12], (t) => murmur(k, t, 0.02)); now([6, 17], (t) => { k.e.tone(k.out, t, { f: 2310, dur: 0.16, vol: 0.01, a: 0.001 }); k.e.tone(k.out, t + 0.07, { f: 2850, dur: 0.14, vol: 0.008, a: 0.001 }); }); now([8, 20], (t) => rise(k, t, 6, 0.03, 200)); },
  // inside a bell: the sea is on the other side of a wall, and drips
  belldry(k, now) { k.hiss('lowpass', 210, 0.6, 0.24, [[0.07, 0.08]]); k.hiss('bandpass', 700, 3, 0.02, [[0.11, 0.008]]); now([0.8, 2.6], (t) => drop(k, t, R(0.14, 0.32))); now([3, 9], (t) => rise(k, t, 4, 0.03, 180)); now([9, 24], (t) => k.e.tone(k.out, t, { pts: [[0, 74], [0.5, 96], [1.2, 80]], dur: 1.25, type: 'sawtooth', lp: 420, vol: 0.06, a: 0.25, trem: [15, 0.9, 'square'] })); },
  // Sunk Cost: take a ticket, stamp it yourself. And under it, all day and all night, somebody pedals
  selfserve(k, now) { now([1.18, 1.2], (t) => { k.e.noise(k.out, t, { dur: 1, type: 'lowpass', f: 180, f2: 320, vol: 0.12, a: 0.4 }); k.e.drum(k.out, t, 'O', 0.13, 0.75); }); now([2.4, 7], (t) => k.e.drum(k.out, t, 'P', R(0.08, 0.16), R(0.95, 1.2))); now([5, 14], (t) => { k.e.bell(k.out, t, 88, 0.05); k.e.drum(k.out, t + 0.1, 'J', 0.1, 1); }); now([6, 16], (t) => murmur(k, t, 0.016)); },
  // the Holds: water that has not decided, a knuckle on an iron wall, and the shelves
  holdair(k, now) { k.hiss('lowpass', 170, 0.7, 0.24, [[0.06, 0.09]]); now([2, 6], (t) => k.e.noise(k.out, t, { dur: 0.5, type: 'lowpass', f: 320, f2: 640, f3: 260, vol: 0.12, a: 0.2 })); now([3, 9], (t) => asking(k.e, k.out, t, R(0.014, 0.03))); now([4, 12], (t) => drop(k, t, R(0.08, 0.16))); now([14, 32], (t) => [0, 1, 2, 4, 7, 10, 13, 14, 15].forEach((s) => k.e.drum(k.out, t + s * 0.2, 'E', 0.09, 0.7))); now([10, 26], (t) => k.e.tone(k.out, t, { pts: [[0, 50], [0.7, 66], [1.7, 54]], dur: 1.8, type: 'sawtooth', lp: 320, vol: 0.09, a: 0.4, trem: [12, 0.88, 'square'] })); },
  // the Trench: it goes down, and does not say how far
  trenchair(k, now) { [[41.2, 0.06], [61.8, 0.035], [82.7, 0.018]].forEach(([f, v], i) => { const g = k.G(v); k.osc(f, g); k.sway(0.06 + i * 0.04, v * 0.6, g.gain); }); now([6, 16], (t) => k.e.noise(k.out, t, { dur: 3.4, type: 'lowpass', f: 90, f2: 260, f3: 80, vol: 0.17, a: 1.5 })); now([11, 28], (t) => { const f = R(44, 60); k.e.tone(k.out, t, { pts: [[0, f], [0.8, f * 1.3], [2, f]], dur: 2.1, type: 'sawtooth', lp: 300, vol: 0.09, a: 0.5, trem: [11, 0.88, 'square'] }); }); },
  // small lights that nobody has counted
  plankton(k, now) { now([0.5, 2.2], (t) => k.e.tone(k.out, t, { f: hz(pick([91, 93, 95, 98, 100])), dur: R(0.3, 0.7), vol: R(0.002, 0.007), a: 0.05 })); },
  // a ground swell: it all goes by, and then a little way back
  swell(k, now) { k.hiss('lowpass', 260, 0.5, 0.4, [[0.14, 0.24], [0.14, 120, 'f']]); k.hiss('bandpass', 760, 0.6, 0.07, [[0.14, 0.05], [0.33, 0.015]]); now([1.6, 5], (t) => rise(k, t, 6, 0.04)); now([6, 15], (t) => { k.e.drum(k.out, t, 'A', 0.08, 0.6); k.e.drum(k.out, t + 0.2, 'A', 0.05, 0.62); }); },
  // afterwards: lamps, and corals that have opened, and people who ask each other for things
  lamplit(k, now) { [[196, 0.01], [294, 0.007]].forEach(([f, v], i) => { const g = k.G(v); k.osc(f, g, k.e.rimWave); k.sway(0.09 + i * 0.05, v * 0.7, g.gain); }); now([2.5, 8], (t) => k.e.bell(k.out, t, pick([79, 83, 86, 91]), R(0.02, 0.045), { kind: 'glass', len: 2.4 })); },
};
/** dry: you are inside something with air in it. */
export const around7 = (z, w, night, f, dry) => { if (z === 'holds') return ['holdair', ...(dry ? [] : ['chains'])]; if (dry) return ['belldry', ...(z === 'sunkcost' ? ['selfserve'] : z === 'plumb' ? ['plumbers'] : [])]; return [w === 'squall' ? 'swell' : 'seabed', ...(z === 'plumb' ? ['plumbers', 'chains'] : z === 'sunkcost' ? ['selfserve'] : z === 'trench' ? ['trenchair'] : ['farsong']), ...(night ? ['plankton'] : []), ...(f.dhelp && z !== 'sunkcost' ? ['lamplit'] : [])]; };
