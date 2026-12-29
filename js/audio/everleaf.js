// Everything that is heard in the Everleaf (chapter six). The one list of what can be asked for:
//
// MUSIC   ftown (Stay) | froad (the vines, the floor) | fmarket (Underleaf) | fring (the Ringwood) | fkeeper (Wilda, Mosswell) | fclimb | fboss | ffall | fend
//   ffall is one piece: music('ffall') is silence, and the air goes silent with it. sfx('leaf_down'), the moment the first leaf touches the ground, is the one note, and the music goes on from there by itself: one more, then everything. Asked for again, it goes on to its quiet end.
//   After `ffall` the tune of Stay has got its last bar (ftown2): that comes by itself. The Evening Song is that tune, and the singing mushrooms have the five notes that end it: sfx('stone_note', { n: 0..4 }), as in the Eye (SINGERS in js/everleaf/layout.js sings them in the order 4 2 3 1 0).
// AIR     ambience('everleaf') looks after itself: place, hour, weather. Somewhere something chews, until `fnever`; after `ffall` leaves fall
//
// SOUNDS  sfx(id, { pos, vol, pitch, n })
//   swinging    vine_on  vine_off  vine_creak (at the end of a big swing)  cap  cap_soft (a small one)  rope (a bridge takes your weight)  basket_go  basket_stop  seed_go (a maple key lets go)
//   steps       step_moss  step_leaves  step_plank  step_cap
//   the rings   capstan (one click of it)  ring_turn (1.6 s: the floor goes round by a step)  ring_stop  ring_fit (a gap has met a gap)  ring_light (n)  ring_done (the way in is open)  ring_reset (the bell)  ring_stuck
//   jars        jar_open  jar_shut  jar_whisper (as in chapter five)  goodbye (n: a cork, and somebody says it; six people)  greatjar_open (one autumn, complete)  jars_all (all over the forest)
//   chewing     chew (one bite, a long way off)  munch (one, close to)  chew_stop (and you notice)
//   the leaf    leaf_go (a hand opens)  leaf_down (it touches the ground: one note)  leaf_next (n: one more)  leaves_all (3.5 s: all of them)  leaf_catch (one of the twenty)
//   Neverwing   never_wake (a root lifts its head)  never_roar  never_move (ten metres of it over bark)  never_bite  never_spin  cocoon (the last one over its head)  cocoon_open  moth_wing (one beat)  bark_crack
//   people      hammer_wood  saw_wood  carve (a mark in the stair)  teacup  hanky (Mr. Farthing)  sob  snip (Wilda's scissors)  moss_tear (they stand up)  robin  goodbyes (many, near and far)
// LOOPS   loop(id, {...}) every frame while it lasts, or once with hold: true and loop(id, null) at the end
//   vine {speed} by itself | ringturn {speed 0..1} | chewing {near 0..1} | nevernear {near 0..1} it is coming up behind you | greatjar {near 0..1, up 0..1} | leaffall {k 0..1} | basket {speed 0..1} | seed {speed} | murmurs {near 0..1} jars full of goodbyes
// CRIES   the fifteen omens
//
// What holds it together: EVE is the Evening Song, and it is in D, and in ftown it comes as far as its last note but one and starts again. Nobody in the forest ever lands on the last D until the first leaf does.
// Loops are made of wind, wood and breath only: nothing in them drips, pings or slides up at random, because that is what running water does (tests/audio.test.mjs watches it).
import { hz, rnd as R, clamp, pick, go, voice } from './synth.js';
import { up, whisper, pulse, hinge } from './rime.js';

/* ------------------------------------------------------------------ music */
const EVE = 'd5/2 fs5 a5/3 fs5/1 | b5/2 a5 g5 e5 | cs5/2 e5 g5/3 e5/1 | fs5/2 e5/1 d5 a4/4 | b4/2 d5 fs5/3 d5/1 | g5/2 fs5/1 e5 d5/2 b4 | e5/2 g5/1 fs5 e5/2 d5 | cs5/1 d5 e5 fs5 e5/2 a4', EVECH = 'D G A D Bm G Em A7';
const EVE2 = 'b5/3 a5/1 g5/2 b5 | a5/3 g5/1 fs5/4 | g5/2 fs5/1 g5 b5/2 g5 | a5/2 e5 cs5/4 | d6/3 b5/1 fs5/2 b5 | b5/2 a5/1 g5 d5/2 g5 | e5/2 fs5/1 g5 b5/2 g5 | a5/1 g5 fs5 e5 cs5/2 a4', EVECH2 = 'G D G A Bm G Em A7';
/** How it ends: five notes. The mushrooms know them. */
const FIVE = [74, 76, 78, 81, 83], LAST = 'b5/4 fs5 | a5/6 e5/2 | d5/8';
// two people at one table, and neither of them waits for the other
const TALK = 'fs5/2 e5/1 fs5 d5/4 | -/4 cs5/2 a4 | b4/2 a4/1 b4 g4/4 | -/4 a4/2 d5 | e5/2 d5/1 e5 b4/4 | -/4 d5/2 fs5 | g5/2 fs5/1 e5 d5/2 b4 | cs5/4 e5', BACK = '-/8 | cs5/1 cs5 fs5 e5 cs5/4 | -/8 | a5/1 a5 fs5 d5 a5/4 | -/8 | fs5/1 fs5 b5 a5 fs5/4 | -/8 | -/4 a5/1 g5 fs5 e5';
// up, and it hangs there; and back
const SWING = 'g4/1 b4 d5 g5/3 | a5/2 e5/1 cs5/3 | b4/1 d5 fs5 b5/3 | a5/2 g5/1 d5/3 | c5/1 e5 g5 c6/3 | b5/2 a5/1 g5/3 | a5/1 g5 e5 c5/3 | d5/5 -/1', SWINGCH = 'G A Bm G C G Am D';
const SWING2 = 'e5/2 g5/1 b5/2 g5/1 | c6/3 g5/2 e5/1 | d5/2 g5/1 b5/2 a5/1 | a5/3 fs5 | e5/2 g5/1 b5/2 d6/1 | e6/3 c6/2 g5/1 | a5/1 b5 c6 e6/2 c6/1 | d6/3 a5/2 fs5/1', SWINGCH2 = 'Em C G D Em C Am D';
const LAMPS = 'd4/2 f4/1 a4/3 gs4/2 a4/1 f4/3 | d4/2 e4/1 f4/2 d4/1 a3/6 | g4/2 bb4/1 d5/3 cs5/2 d5/1 bb4/3 | a4/2 gs4/1 a4/2 f4/1 d4/6 | bb4/2 d5/1 f5/3 e5/2 d5/1 bb4/3 | g4/2 bb4/1 d5/2 g5/1 f5/3 d5 | cs5/2 e5/1 g5/2 e5/1 cs5/2 bb4/1 a4/3 | a4/9 -/3', LAMPSCH = 'Dm Dm Gm Dm Bb Gm A7 A7';
const BARGAIN = 'c5/3 a4 f4/2 a4/1 c5/3 | e5/3 d5/2 c5/1 g4/6 | f5/3 e5/2 d5/1 a4/2 d5/1 f5/3 | e5/9 cs5/3 | d5/3 bb4 f4/2 bb4/1 d5/3 | c5/3 a4/2 f4/1 c5/6 | bb4/2 a4/1 g4/2 bb4/1 d5/2 g5/1 f5/3 | e5/3 cs5 a4 -', BARGAINCH = 'F C Dm A7 Bb F Gm A7';
const ROPE = 'a4/2 c5/1 d5 e5/2 a5 g5/1 e5 d5 c5 d5/2 e5 | g5/2 d5/1 b4 g4/2 b4 d5/1 e5 d5 b4 g4/2 b4 | a4/2 d5/1 e5 fs5/2 a5 b5/1 a5 fs5 e5 d5/2 fs5 | e5/4 c5/2 a4 e5/1 d5 c5 b4 a4/2 e5 | a5/2 e5/1 d5 c5/2 e5 a5/1 b5 c6 b5 a5/2 e5 | f5/2 c5/1 f5 a5/2 c6 a5/1 g5 f5 e5 f5/2 a5 | gs5/2 e5/1 b4 e5/2 gs5 b5/1 a5 gs5 fs5 e5/2 d5 | c5/1 d5 e5 a5 b5 gs5 e5 b4 a4/6 -/2', ROPECH = 'Am G D Am Am F E Am';
const ROPE2 = 'e5/3 g5/1 c6/4 b5/2 g5 e5/4 | d5/3 g5/1 b5/4 a5/2 g5 d5/4 | c5/3 e5/1 a5/4 g5/2 e5 c5/4 | a5/2 g5 f5 e5 f5/4 a5 | g5/3 c6/1 e6/4 d6/2 c6 g5/4 | b5/3 d6/1 g6/4 d6/2 b5 g5/4 | gs5/2 b5 e6 b5 gs5 e5 b4 e5 | fs5/1 gs5 a5 b5 c6 d6 e6/2 gs5/4 e5', ROPECH2 = 'C G Am F C G E E';
const CLIMB = 'e5/1 g5 b5 e5 g5 b5 a5/3 g5 | b5/1 a5 g5 a5 g5 fs5 e5/6 | e5/1 g5 c6 e5 g5 c6 b5/3 a5 | fs5/1 a5 d6 c6 b5 a5 b5/6 | g5/1 b5 e6 g5 b5 e6 d6/3 b5 | d6/1 c6 b5 c6 b5 a5 b5/3 g5 | a5/1 c6 e6 a5 c6 e6 d6/3 c6 | b5/1 a5 fs5 ds5 fs5 a5 b5/6';
const MAW = 'd4/3 f4 a4/2 gs4 | a4/7 -/3 | g4/3 bb4 eb5/2 d5 | a4/7 -/3 | bb4/3 d5 f5/2 e5 | g5/5 d5/3 bb4/2 | eb5/3 g5 bb5/2 a5 | a5/3 e5 cs5/2 a4', MAWCH = 'Dm Dm Eb Dm Bb Gm Eb A';
/** One ring of a tree: a note every k steps, all the way round. 60 steps later the rings of 3, 4 and 5 meet again. */
const round = (k, notes, all = 60) => { const n = notes.split(' '); return Array.from({ length: all / k }, (_, i) => `${n[i % n.length]}/1 -/${k - 1}`).join(' '); };

const SPOONS = ['drum', 'N..NN.N.', 0.32], FEET = ['drum', 'S...S...', 0.3];
const EVENING = { key: 'D major', step: 0.16, bar: 8, wet: 0.28, form: 'A B E C A2 B2 E', sec: {
  A: { ch: EVECH, tr: [['fiddle', { n: EVE }, 0.95], ['pluck', 'b.1.b.2.', 0.6], ['bass', 'b...f...', 0.7], SPOONS, ['drum', 'K...K...', 0.36]] },
  B: { ch: EVECH2, tr: [['fiddle', { n: EVE2 }, 0.98], ['clarinet', { n: 'g4/8 | fs4 | b4 | a4/4 g4 | fs4/8 | g4 | b4 | a4/4 g4' }, 0.42], ['pluck', 'b.1.b.2.', 0.6], ['bass', 'b...f...', 0.74], ['drum', 'N.NNN.NN', 0.34], ['drum', 'K...K...', 0.42], FEET] },
  // well, I will not keep you. Did I tell you about my knee?
  E: { ch: 'G A7 A7', tr: [['fiddle', { n: 'b5/4 fs5 | a5/6 e5/2 | -/5 a4/1 b4 cs5' }, 0.95], ['pluck', { n: 'g4/2 b4 d5 b4 | a4 cs5 g5 cs5 | -/8' }, 0.55], ['bass', { n: 'g2/4 d3 | a2/8 | -/8' }, 0.75], ['drum', { n: 'N', at: [0, 4, 6, 8, 12, 17, 19] }, 0.34]] },
  C: { ch: 'Bm Fsm G D Em Bm G A7', tr: [['clarinet', { n: TALK }, 0.72], ['plank', { n: BACK }, 0.8], ['pluck', '0...2...', 0.62], ['bass', 'b.......', 0.62], ['drum', '....N..N', 0.22], ['drum', { n: 'J', at: [22, 55] }, 0.16]] },
  // everybody has the tune by now
  A2: { ch: EVECH, tr: [['hum', { n: up(EVE, -12) }, 0.8], ['hum', { n: 'fs4/8 | g4 | e4 | fs4 | fs4 | d4 | g4 | e4' }, 0.42], ['fiddle', { n: 'a5/8 | -/4 b5 | g5/8 | -/4 fs5 | d5/8 | -/4 b4 | b5/8 | g5/6 -/2' }, 0.42], ['pluck', '0.1.2.1.', 0.6], ['bass', 'b...f...', 0.66], SPOONS] },
  B2: { ch: EVECH2, tr: [['fiddle', { n: EVE2 }, 1], ['plank', { n: EVE2 }, 0.6], ['reed', { n: 'd4/8 | d4 | d4 | cs4 | d4 | d4 | e4 | e4' }, 0.36], ['pluck', 'b.1.b.2.', 0.56], ['bass', 'b.f.b.f.', 0.72], ['drum', 'N.NNN.NN', 0.36], ['drum', 'K..KK...', 0.42], FEET] },
} };

export const EVERLEAF = {
  ftown: EVENING,
  // and now it has got its last bar
  ftown2: { ...EVENING, sec: { ...EVENING.sec, E: { ch: 'G A7 D D', tr: [['fiddle', { n: LAST + ' | -' }, 1], ['hum', { n: up(LAST, -12) + ' | -' }, 0.6], ['pluck', { n: 'g4/2 b4 d5 b4 | a4 cs5 g5 cs5 | d5/1 a4 fs4 d4 -/4 | -/8' }, 0.6], ['bell', { n: '-/16 | d5/8 | -/8' }, 0.4], ['bass', { n: 'g2/4 d3 | a2/8 | d3/4 d3/2 -/2 | -/8' }, 0.8], ['drum', { n: 'N', at: [0, 4, 6, 8, 12, 16, 18, 19, 20] }, 0.36], ['drum', { n: 'K', at: [0, 8, 16, 20] }, 0.42]] } } },

  // the vines, and the floor under them
  froad: { key: 'G major', step: 0.2, bar: 6, wet: 0.42, form: 'I A B C A2 D', loop: 1, sec: {
    I: { ch: 'G G', tr: [['pluck', '0.2.3.', 0.8], ['drum', 'W.....', 0.24]] },
    A: { ch: SWINGCH, tr: [['whistle', { n: SWING }, 0.76], ['pluck', 'b.1.2.', 0.72], ['bass', 'b.....', 0.7], ['drum', 'W..W.W', 0.2], ['air', 'b', 0.4]] },
    B: { ch: SWINGCH2, tr: [['fiddle', { n: SWING2 }, 0.8], ['whistle', { n: 'b4/6 | e5 | b4 | a4 | g5 | g5 | e5 | fs5/5 -/1' }, 0.42], ['pluck', '012321', 0.66], ['bass', 'b..f..', 0.72], ['drum', 'W..W.W', 0.26], ['drum', 'K.....', 0.36]] },
    // down here it is always evening
    C: { ch: 'Em Em C C Am Am B B', tr: [['plank', { n: 'e4/2 b4/1 g4/3 | -/6 | e4/2 c5/1 g4/3 | -/3 b4/2 a4/1 | a4/2 e5/1 c5/3 | -/6 | fs4/2 b4/1 ds5/3 | -/6' }, 1], ['clarinet', { n: '-/6 | e4/6 | -/6 | g4/3 e4 | -/6 | c5/3 a4 | -/6 | b4/5 -/1' }, 0.5], ['low', { n: 'e3/12 | c4 | a3 | b3', arc: 0.2 }, 0.62], ['pluck', '0.....', 0.6], ['air', 'b', 0.5]] },
    A2: { ch: SWINGCH, tr: [['plank', { n: SWING }, 0.95], ['clarinet', { n: up(SWING, -12) }, 0.46], ['pluck', '0.2.3.', 0.66], ['bass', 'b..f..', 0.7], ['drum', 'W..W.W', 0.24], ['drum', '...N.N', 0.18]] },
    // and if you look up, they do not stop
    D: { ch: 'C G Am Em C G Am D', tr: [['choir', { n: 'e5/6 | d5 | c5 | b4 | e5 | g5 | c6 | a5/5 -/1' }, 0.7], ['horn', { n: 'g4/6 | g4 | e4 | e4 | g4 | b4 | c5 | a4/5 -/1' }, 0.4], ['pluck', 'b12321', 0.72], ['bass', 'b.....', 0.74], ['drum', 'K.....', 0.36]] },
  } },

  // open day and night, because it is always night there
  fmarket: { key: 'D minor', step: 0.165, bar: 12, wet: 0.3, form: 'A B A2 C', sec: {
    A: { ch: LAMPSCH, tr: [['clarinet', { n: LAMPS }, 1], ['bass', 'b..f..b..f..', 0.95], ['pluck', '...1.....2..', 0.5], ['drum', '...R.....R..', 0.34], ['drum', 'H....HH....H', 0.26]] },
    B: { ch: BARGAINCH, tr: [['clarinet', { n: BARGAIN }, 1], ['plank', { n: '-/9 c5/1 a4 f4 | -/9 g4/1 c5 e5 | -/9 a4/1 d5 f5 | -/12 | -/9 f4/1 bb4 d5 | -/9 a4/1 c5 f5 | -/12 | -/9 e5/1 cs5 a4' }, 0.72], ['bass', 'b..f..b..f..', 0.95], ['pluck', '..1..2..1..2', 0.42], ['drum', '...R.....R..', 0.36], ['drum', 'H.HH.HH.HH.H', 0.2], ['drum', { n: 'J', at: [20, 45, 46, 68, 92] }, 0.2]] },
    A2: { ch: LAMPSCH, tr: [['pluck', { n: LAMPS.replace('a3', 'd4'), b: 0.8 }, 1.15], ['clarinet', { n: 'a4/12 | -/6 d5/3 a4 | bb4/12 | -/6 a4/3 d5 | d5/12 | -/6 bb4/3 d5 | e5/6 g5 | cs5/9 -/3' }, 0.55], ['bass', 'b..f..b..f..', 0.92], ['drum', '...R..N..R.N', 0.34], ['drum', 'H....HH....H', 0.26]] },
    // the tent with the two chairs. He means it every time
    C: { ch: 'Bb F Gm Dm Bb F E7 A7', tr: [['clarinet', { n: 'd5/6 f5/3 e5 | c5/9 a4/3 | bb4/6 d5/3 c5 | a4/12 | d5/6 f5/3 g5 | a5/9 f5/3 | e5/6 d5/3 b4 | cs5/9 -/3', arc: 0.2 }, 0.85], ['glass', { n: '-/9 f5/3 | -/12 | -/9 g5/3 | -/3 f5 a5/6 | -/12 | -/9 c6/3 | -/12 | -/3 e5 a5/6' }, 0.4], ['low', { n: 'bb3/12 | a3 | g3 | f3 | bb3 | a3 | gs3 | a3' }, 0.6], ['bass', 'b.....f.....', 0.8], ['drum', '...R.....R..', 0.18]] },
  } },

  // it is all wood in here, and it goes round
  fring: { key: 'A minor', step: 0.25, bar: 12, wet: 0.62, form: 'A B C D', sec: {
    A: { ch: 'Am Am F F E5', tr: [['plank', { n: round(5, 'a3 e4 c4 b3') }, 1], ['hum', { n: '-/12 | e4/3 c4/6 -/3 | -/12 | f4/3 d4/6 -/3 | -/12' }, 0.5], ['low', { n: 'a3/24 | f3 | e3/12', arc: 0.2 }, 0.62], ['drum', { n: 'O', at: [0] }, 0.4]] },
    B: { ch: 'Am C F Dm E5', tr: [['plank', { n: round(5, 'a3 e4 c4 b3') }, 0.95], ['plank', { n: round(4, 'e4 a4 g4 c5 b4') }, 0.85], ['rim', { n: 'e5/12 | g5 | f5 | d5 | b4' }, 0.6], ['pluck', '0...........', 0.8], ['drum', { n: 'O', at: [0] }, 0.4]] },
    C: { ch: 'Am G F Dm E', tr: [['plank', { n: round(5, 'a3 e4 c4 b3') }, 0.92], ['plank', { n: round(4, 'e4 a4 g4 c5 b4') }, 0.85], ['hammer', { n: round(3, 'c5 e5 a5 d5 g5') }, 0.6], ['low', { n: 'a3/12 | g3 | f3 | d3 | e3', arc: 0.2 }, 0.7], ['bass', 'b...........', 0.7], ['drum', { n: 'O', at: [0, 30] }, 0.42]] },
    // the shelves. Mind how you go. Safe home
    D: { ch: 'F5 C5 Dm Am E5', tr: [['hum', { n: '-/3 c5/3 a4/6 | -/12 | -/3 d5 a4/6 | -/12 | -/3 b4 gs4/6' }, 0.55], ['hum', { n: '-/12 | -/3 g4 e4/6 | -/12 | -/3 e4 c4/6 | -/12' }, 0.6], ['glass', { n: 'a5/12 | -/12 | f5 | -/12 | e5' }, 0.4], ['air', 'b', 0.6], ['plank', { n: 'a3/6 -/6 | g3/6 -/6 | f3/6 -/6 | a3/6 -/6 | e3/6 -/6' }, 0.8]] },
  } },

  // champions. One of them cannot finish a sentence without starting the next, and the other has not been able to stop for nine years
  fkeeper: { key: 'A minor', step: 0.098, bar: 16, wet: 0.2, form: 'I A B A2 C B', loop: 1, sec: {
    I: { ch: 'Am Am F E', tr: [['fiddle', { n: 'a4/1 a4 a4 a4 b4 b4 b4 b4 c5 c5 c5 c5 d5 d5 d5 d5 | e5/1 e5 e5 e5 fs5 fs5 g5 g5 a5/8 | -/8 c5/1 f5 a5 c6 f6/4 | e6/2 b5 gs5 e5 b4/4 gs4', from: 0.6, to: 1 }, 0.95], ['stab', 'b..b..b.b..b..b.', 0.5], ['drum', { p: 'S.SSS.SSS.SSS.SS', from: 0.2, to: 0.9 }, 0.5], ['drum', { p: 'K...............', from: 0.7, to: 1 }, 0.8], ['bass', 'b...............', 0.9]] },
    A: { ch: ROPECH, tr: [['fiddle', { n: ROPE }, 1.05], ['stab', '0..0..0.0..0..0.', 0.42], ['bass', 'b..b..f.b..b..f.', 0.95], ['drum', 'K..K..K.K..K..K.', 0.7], ['drum', '....S.......S..S', 0.6], ['drum', 'N.NNN.NNN.NNN.NN', 0.3]] },
    B: { ch: ROPECH2, tr: [['fiddle', { n: ROPE2 }, 1.05], ['horn', { n: 'c4/16 | b3 | c4 | a3 | g4 | g4 | e4 | b3/8 gs3' }, 0.7], ['pluck', '0.12.12.0.12.12.', 0.5], ['bass', 'b...f...b...f.b.', 0.95], ['drum', 'K.....K.K.....K.', 0.78], ['drum', '....S.......S...', 0.66], ['drum', 'H.HHH.HHH.HHH.HH', 0.3], ['drum', { first: 'C...............' }, 0.4]] },
    // two voices, one on top of the other
    A2: { ch: ROPECH, tr: [['reed', { n: ROPE }, 0.8], ['fiddle', { n: '-/12 e5/1 a5 c6 e6 | d6/6 b5/2 g5/8 | -/12 d5/1 fs5 a5 d6 | c6/6 a5/2 e5/8 | -/12 e5/1 a5 c6 e6 | f6/6 c6/2 a5/8 | -/12 b4/1 e5 gs5 b5 | c6/6 a5/2 e5/6 -/2' }, 0.72], ['bass', 'b..b..f.b..b..f.', 0.95], ['drum', 'K..K..K.K..K..K.', 0.74], ['drum', '....S.......S.SS', 0.66], ['drum', 'NNN.NNN.NNN.NNN.', 0.3]] },
    // is it Tuesday?
    C: { ch: 'Dm Am Dm Am F C E E', tr: [['horn', { n: 'd4/6 f4/2 a4/8 | g4/6 e4/2 c4/8 | d4/6 f4/2 a4/8 | c5/4 b4 a4/8 | f4/6 a4/2 c5/8 | e5/6 d5/2 c5/8 | b4/8 gs4 | e4/12 -/4' }, 1], ['clarinet', { n: 'a4/2 d5 a4 d5 a4 d5 a4 d5 | a4 c5 a4 c5 a4 c5 a4 c5 | a4 d5 a4 d5 a4 d5 a4 d5 | a4 c5 a4 c5 a4 c5 a4 c5 | a4 c5 a4 c5 a4 c5 a4 c5 | g4 c5 g4 c5 g4 c5 g4 c5 | gs4 b4 gs4 b4 gs4 b4 gs4 b4 | gs4 b4 gs4 b4 gs4 b4 d5 e5' }, 0.42], ['bass', 'b.......f.......', 0.8], ['drum', 'G...............', 0.46], ['drum', 'Q...Q...Q...Q...', 0.4], ['drum', { p: 'K..K..K.K..K..KK', from: 0, to: 0.85 }, 0.62]] },
  } },

  // round and round the tallest tree there is, and every time round it is a tone higher, and so is what is behind you
  fclimb: { key: 'E minor', step: 0.1, bar: 12, wet: 0.24, form: 'I A B C D', loop: 1, sec: {
    I: { ch: 'E5 E5', tr: [['drum', { p: 'U..U..U..U..', from: 0.5, to: 1 }, 0.8], ['drum', { p: 'K.....K.....', from: 0.5, to: 1 }, 0.8], ['stab', { n: 'e4/1 -/2 e4/1 -/2 e4/1 -/2 e4/1 -/2 | e4/1 fs4 g4 a4 b4 d5 e5/6' }, 0.6]] },
    A: { ch: 'Em Em C D Em G Am B', tr: [['fiddle', { n: CLIMB }, 1.05], ['stab', '0..0..0..0..', 0.42], ['bass', 'b..b..b..f..', 0.95], ['drum', 'K.....K..K..', 0.8], ['drum', '...S.....S..', 0.64], ['drum', 'N.NN.NN.NN.N', 0.32]] },
    B: { ch: 'Fsm Fsm D E Fsm A Bm Cs', tr: [['fiddle', { n: up(CLIMB, 2) }, 1.05], ['horn', { n: 'fs4/12 | cs4 | d4 | e4 | fs4 | a4 | b4 | gs4/6 cs5' }, 0.72], ['pluck', '012012012012', 0.5], ['bass', 'b..b..b..f..', 0.95], ['drum', 'K..K..K..K.K', 0.76], ['drum', '...S.....S.S', 0.66], ['drum', 'HHHHHHHHHHHH', 0.26], ['drum', { first: 'C...........' }, 0.4]] },
    // it is right underneath, it is not in any hurry, and it is looking up
    C: { ch: 'Gs5 Gs5 E Fs Gs5 Gs5 E Ds', tr: [['low', { n: 'gs3/12 | gs3 | e3 | fs3 | gs3 | gs3 | e3 | ds3' }, 0.9], ['choir', { n: 'ds5/12 | -/12 | b4/12 | cs5 | ds5/12 | -/12 | e5/12 | g5' }, 0.75], ['drum', { p: 'U..U..U.....', from: 0.4, to: 1 }, 1], ['drum', { p: 'G.....G.....', from: 0.5, to: 1 }, 0.7], ['drum', { p: 'HHHHHHHHHHHH', from: 0.05, to: 0.8 }, 0.36], ['bass', 'b..b..b..b..', 0.9]] },
    D: { ch: 'Bbm Bbm Fs Ab Bbm Cs Ebm F', tr: [['fiddle', { n: up(CLIMB, -6) }, 0.95], ['reed', { n: up(CLIMB, -6) }, 0.6], ['choir', { n: 'f5/12 | f5 | gb5 | ab5 | bb5 | ab5 | gb5 | a5'.replace(/gb/g, 'fs') }, 0.85], ['bass', 'b..b..b..f..', 0.95], ['drum', 'K..K..K..K.K', 0.8], ['drum', '...S.....S.S', 0.7], ['drum', 'N.NN.NN.NN.N', 0.34], ['drum', { first: 'C...........' }, 0.4]] },
  } },

  // a train that is all stomach. In the middle it begins to spin, and does not want to: somebody else might come out
  fboss: { key: 'D minor', step: 0.14, bar: 10, wet: 0.32, form: 'I A B C A2 B', loop: 1, sec: {
    I: { ch: 'D5 D5 Eb A', tr: [['drum', { n: 'U', at: [0, 3, 6, 8, 10, 13, 16, 18, 20, 23, 26, 28, 30, 32, 34, 36, 38] }, 0.9], ['low', { n: 'd3/18 -/2 | eb3/10 | a3' }, 0.95], ['drum', { p: 'G.....K...', from: 0.5, to: 1 }, 0.9]] },
    A: { ch: MAWCH, tr: [['horn', { n: MAW }, 1.3], ['choir', { n: '-/10 | a4/7 -/3 | -/10 | d5/7 -/3 | -/10 | g5/7 -/3 | -/10 | e5/7 -/3' }, 0.85], ['bass', 'b..b..b.b.', 1], ['stab', '0..0..0.0.', 0.42], ['drum', 'G..K..K.K.', 0.8], ['drum', '...U..U..U', 0.6], ['drum', '......S.S.', 0.6]] },
    B: { ch: 'Dm C Bb A Dm Gm Eb A', tr: [['fiddle', { n: 'a5/1 d6 a5 f5 a5 f5 d5/2 f5 | g5/1 c6 g5 e5 g5 e5 c5/2 e5 | f5/1 bb5 f5 d5 f5 d5 bb4/2 d5 | e5/3 cs5 a4/4 | d5/1 f5 a5 d6 a5 f5 a5/2 d6 | g5/1 bb5 d6 bb5 g5 d5 g5/2 bb5 | bb5/3 g5 eb5/2 g5 | a5/3 cs6 e6/2 cs6' }, 1.05], ['horn', { n: 'd4/10 | c4 | bb3 | a3 | d4 | bb3 | eb4 | cs4/5 e4' }, 0.85], ['bass', 'b..b..b.f.', 1], ['drum', 'K..K..K.K.', 0.76], ['drum', '...S...S.S', 0.62], ['drum', 'HHHHHHHHHH', 0.28], ['drum', { first: 'C.........' }, 0.4]] },
    // it knows this one too. Not the end of it: nobody does
    C: { ch: 'D5 Bb Gm A7 D5 Bb Eb A7', tr: [['hammer', '0231202312', 0.62], ['hum', { n: '-/20 | bb4/5 f4 | a4/7 e4/3 | -/20 | bb4/5 g4 | a4/7 e4/3', arc: 0.1 }, 0.85], ['low', { n: 'd3/10 | bb3 | g3 | a3 | d3 | bb3 | eb3 | a3' }, 0.7], ['drum', 'G.........', 0.6], ['drum', { p: 'K..K..K.K.', from: 0, to: 0.8 }, 0.6], ['bass', 'b.........', 0.8]] },
    A2: { ch: MAWCH, tr: [['horn', { n: MAW }, 1.25], ['fiddle', { n: up(MAW, 12) }, 0.8], ['choir', { n: 'd5/10 | a4 | eb5 | d5 | f5 | d5 | g5 | e5' }, 0.8], ['bass', 'b.bb.bb.b.', 1], ['drum', 'G..K..K.K.', 0.85], ['drum', 'U..U..U.UU', 0.6], ['drum', '......S.SS', 0.7], ['drum', 'HHHHHHHHHH', 0.28]] },
  } },

  // S: nothing at all, for as long as it takes. The one note is the leaf's own (sfx leaf_down). N: one more. W M: all of them, and the Evening Song gets to its end. H: afterwards
  ffall: { key: 'D major', step: 0.27, bar: 2, wet: 0.6, form: 'S N W M H', loop: 4, hold: { S: 'S' }, parts: { verse: 'S', note: 'N', whole: 'W', home: 'H' }, sec: {
    S: { ch: 'D5', tr: [['drum', { n: 'Q', at: [0] }, 0]] },
    N: { bar: 8, ch: 'D5 D5 G5 A7', tr: [['glass', { n: '-/4 a5 | -/8 | fs5/4 -/2 b5 | a5/2 -/6' }, 0.8], ['pluck', { n: '-/16 | -/4 g4/2 d5 | a4/1 cs5 e5 g5 a4 cs5 e5 g5', from: 0.4, to: 1 }, 0.9], ['air', { p: 'b', from: 0, to: 1 }, 0.6], ['choir', { n: '-/16 | -/4 b4/4 | cs5/8', from: 0, to: 1 }, 0.7], ['drum', { n: 'V', at: [22] }, 0.6]] },
    W: { bar: 8, ch: EVECH, tr: [['choir', { n: EVE }, 1.2], ['fiddle', { n: EVE }, 0.72], ['bell', { n: 'd5/8 | b5 | a5 | fs5 | b5 | g5 | e5 | a5' }, 0.6], ['horn', { n: 'd4/8 | d4 | cs4 | d4 | b3 | d4 | e4 | cs4/4 e4' }, 0.42], ['hammer', '0.1.2.1.', 0.62], ['bass', 'b...f...', 0.9], ['drum', 'K...T...', 0.6], ['drum', { first: 'C.......' }, 0.42]] },
    M: { bar: 8, ch: EVECH2 + ' G A7 D D', tr: [['choir', { n: EVE2 + ' | ' + LAST + ' | -' }, 1.22], ['fiddle', { n: EVE2 + ' | ' + LAST + ' | -' }, 0.8], ['reed', { n: 'd5/8 | d5 | d5 | cs5 | fs5 | d5 | e5 | g5 | d5 | cs5 | fs4 | -' }, 0.4], ['horn', { n: 'g4/8 | fs4 | g4 | e4 | fs4 | g4 | g4 | e4 | g4 | e4 | d4/8 | -' }, 0.5], ['bell', { n: 'g5/8 | fs5 | b5 | a5 | d6 | b5 | g5 | a5 | b5/4 fs5 | a5/6 e5/2 | d5/8 | -' }, 0.62], ['hammer', '0121212.', 0.6], ['bass', { n: 'g2/4 d3 | d3 a2 | g2 d3 | a2 e3 | b2 fs3 | g2 d3 | e3 b2 | a2 e3 | g2 d3 | a2/8 | d3/8 | -' }, 0.95], ['drum', { n: 'K', at: [0, 8, 16, 24, 32, 40, 48, 56, 64, 72, 80] }, 0.7], ['drum', { n: 'T', at: [4, 12, 20, 28, 36, 44, 52, 60, 68] }, 0.6], ['drum', { n: 'C', at: [0, 80] }, 0.42]] },
    H: { bar: 8, step: 0.34, ch: 'D G D A7 G A7 D D5', tr: [['hum', { n: 'a4/4 fs4 | b4/6 a4/2 | fs4/8 | e4/4 cs4 | b4 fs4 | a4/6 e4/2 | d4/8 | -', arc: 0.15 }, 0.6], ['glass', { n: '-/8 | -/4 d6 | -/8 | -/4 a5 | -/16 | -/4 fs5/2 a5 | d6/8' }, 0.36], ['pluck', '0...2...', 0.76], ['air', 'b', 0.46]] },
  } },

  // the moon comes up half black, with one moth across it
  fend: { key: 'D major', step: 0.25, bar: 8, wet: 0.55, form: 'A B M', sec: {
    A: { ch: EVECH, tr: [['hum', { n: up(EVE, -12), arc: 0.15 }, 0.85], ['pluck', '0.1.2.1.', 0.72], ['bass', 'b.......', 0.62], ['air', 'b', 0.42]] },
    B: { ch: EVECH2 + ' G A7 D', tr: [['fiddle', { n: EVE2 + ' | ' + LAST, arc: 0.15 }, 0.85], ['rim', { n: 'd5/8 | d5 | d5 | cs5 | fs5 | d5 | e5 | cs5 | d5 | cs5 | fs5' }, 0.6], ['pluck', 'b.1.2.1.', 0.7], ['bass', 'b...f...', 0.68], ['bell', { n: '-/64 | b5/4 fs5 | a5/6 e5/2 | d5/8' }, 0.4]] },
    // two short, says somebody
    M: { ch: 'D5 D5 Bb Gm Dm Gm A5 A5', tr: [['glass', { n: '-/4 a5/3 f5/1 | d5/4 -/4 | -/4 f5/3 d5/1 | bb5/8 | -/4 a5/3 f5/1 | g5/4 d5 | e5/8 | -' }, 0.7], ['low', { n: 'd3/16 | bb3/8 | g3 | d3 | g3 | a3/16', arc: 0.2 }, 0.75], ['clarinet', { n: '-/32 | f4/6 e4/2 | d4/8 | cs4/7 -/1 | -/8' }, 0.5], ['air', 'b', 0.42], ['drum', { n: 'Q', at: [32, 36, 40, 44, 48, 52] }, 0.34], ['drum', { n: 'J', at: [57, 58] }, 0.24]] },
  } },
};

/* ------------------------------------------------------------------ sounds */
/** Wood under a load: it holds, and slips, and holds. */
const creak = (k, d, f, s, v = 0.12) => { k.tone(d, { pts: [[0, f], [s * 0.35, f * 1.32], [s * 0.7, f * 1.12], [s, f * 1.44]], dur: s + 0.06, type: 'sawtooth', lp: f * 6.5, vol: v, a: s * 0.12, trem: [R(21, 31), 0.92, 'square'] }); k.noise(d, { dur: s, f: f * 5, vol: v * 0.22, q: 3, a: s * 0.3, trem: [27, 0.8] }); };
/** A lot of leaves, or a few. */
const rustle = (k, d, s, v, f = 2600) => { k.noise(d, { dur: s, f: f * 0.8, f2: f * 1.25, f3: f * 0.7, vol: v, q: 0.6, a: s * 0.35, trem: [R(13, 19), 0.7] }); k.drum(d + s * 0.2, 'F', v * 2.2, R(0.85, 1.2)); };
/** One bite. r: how small the mouth is. */
const bite = (k, d, v, r = 1) => { k.drum(d, 'U', v, r); k.tone(d, { f: 96 * r, f2: 62 * r, dur: 0.13, vol: v * 0.3, a: 0.004 }); };
const PEOPLE = [[1, 'triangle'], [1.62, 'triangle'], [0.66, 'sawtooth'], [2, 'triangle'], [0.8, 'sawtooth'], [1.3, 'triangle']];
/** Somebody says it. Two notes going down, and everybody has their own: "bye-bye", "so long", "see you", "mind how you go". */
const bye = (k, d, n, v = 0.4) => {
  const i = ((Math.floor(n) % 6) + 6) % 6, [q, type] = PEOPLE[i], f = 196 * q, say = [[[0, 1.26, 0.2], [0.26, 1, 0.42]], [[0, 1.5, 0.16], [0.22, 1.2, 0.5]], [[0, 1, 0.24], [0.34, 0.84, 0.5]], [[0, 1.34, 0.14], [0.17, 1.34, 0.12], [0.34, 1, 0.4]], [[0, 1.12, 0.2], [0.24, 1.2, 0.14], [0.42, 1, 0.13], [0.58, 0.84, 0.44]], [[0, 1.2, 0.3], [0.42, 0.95, 0.6]]][i];
  for (const [t, r, s] of say) voice(k, d + t, { pts: [[0, f * r * 1.05], [s * 0.3, f * r * 1.08], [s, f * r * 0.94]], dur: s + 0.05, type, form: [[640 * q ** 0.25, 460 * q ** 0.25], [1500, 980], 2500], vol: v, a: 0.03, q: 3.4, breath: 0.22, body: 0.5, trem: [5.4, 0.12] });
};
const DOWN = [90, 86, 83, 81, 78, 76, 74], note = (n) => FIVE[Math.max(0, Math.min(4, n))];

export const SFX6 = {
  // ---- swinging. The rope itself is audio.loop('vine')
  vine_creak: (k) => { creak(k, 0, 104, 0.42, 0.15); rustle(k, 0.1, 0.5, 0.07); },
  cap_soft: (k) => { const f = R(196, 214); k.tone(0, { pts: [[0, f * 1.4], [0.05, f * 0.85], [0.2, f * 2.2]], dur: 0.28, vol: 0.26, a: 0.004 }); k.noise(0, { dur: 0.08, type: 'lowpass', f: 800, f2: 340, vol: 0.14 }); },
  rope: (k) => { creak(k, 0, R(118, 142), 0.3, 0.12); k.drum(0.02, 'W', 0.2, R(0.5, 0.62)); k.noise(0.04, { dur: 0.22, f: 900, f2: 620, vol: 0.05, q: 1.6, a: 0.05 }); },
  basket_go: (k) => { k.drum(0, 'A', 0.16, 1.4); k.drum(0.03, 'W', 0.6, 0.72); creak(k, 0.1, 132, 0.5, 0.13); [0.4, 0.62, 0.8, 0.95].forEach((d) => k.drum(d, 'W', 0.34, 1.15)); k.noise(0.2, { dur: 0.9, type: 'lowpass', f: 300, f2: 620, vol: 0.24, a: 0.4 }); },
  basket_stop: (k) => { [0, 0.16, 0.36].forEach((d, i) => k.drum(d, 'W', 0.36 - i * 0.05, 1.1 - i * 0.06)); k.drum(0.52, 'O', 0.9, 0.9); k.drum(0.52, 'S', 0.4, 0.75); creak(k, 0.6, 120, 0.4, 0.1); k.bell(0.54, 74, 0.2); },
  /** A maple key lets go, and takes hold of the air. */
  seed_go: (k) => { k.drum(0, 'R', 0.3, 1.9); for (let i = 0; i < 9; i++) k.noise(0.06 + 0.72 * (1 - (1 - i / 9) ** 1.7), { dur: 0.07, f: 1200 + i * 120, vol: 0.12 + i * 0.012, q: 1.2, a: 0.02 }); k.tone(0.2, { pts: [[0, 392], [0.7, 784]], dur: 0.8, type: 'triangle', vol: 0.05, a: 0.3, trem: [17, 0.7] }); },
  // ---- underfoot
  step_moss: (k) => { k.noise(0, { dur: 0.15, type: 'lowpass', f: R(480, 620), f2: 220, vol: 0.2, a: 0.018 }); k.tone(0, { f: 84, f2: 56, dur: 0.09, vol: 0.12 }); if (Math.random() < 0.35) k.drum(0.03, 'F', 0.1, R(1.3, 1.6)); },
  step_leaves: (k) => { k.drum(0, 'U', 0.13, R(1.25, 1.6)); k.drum(0, 'F', 0.6, R(1.4, 1.8)); k.noise(0, { dur: 0.16, f: R(2700, 3600), f2: 1900, vol: 0.07, q: 0.6, a: 0.012 }); },
  step_plank: (k) => { k.tone(0, { f: R(150, 176), f2: 104, dur: 0.12, vol: 0.26 }); k.drum(0, 'W', 0.26, R(0.62, 0.78)); if (Math.random() < 0.16) creak(k, 0.03, R(150, 190), 0.16, 0.035); },
  step_cap: (k) => { const f = R(170, 200); k.tone(0, { pts: [[0, f], [0.03, f * 0.8], [0.1, f * 1.5]], dur: 0.13, vol: 0.24, a: 0.004 }); k.noise(0, { dur: 0.07, type: 'lowpass', f: 600, f2: 300, vol: 0.1, a: 0.008 }); },
  // ---- the Ringwood. The turning itself is audio.loop('ringturn')
  capstan: (k) => { k.drum(0, 'W', 0.8, 0.78); k.drum(0.004, 'O', 0.45, 1.5); k.drum(0.06, 'W', 0.34, 1.12); k.noise(0, { dur: 0.06, f: 1700, vol: 0.12, q: 1, a: 0.001 }); },
  ring_turn: (k) => { k.noise(0, { dur: 1.6, type: 'lowpass', f: 180, f2: 420, f3: 200, vol: 0.8, a: 0.3, trem: [13, 0.55] }); k.tone(0.05, { pts: [[0, 62], [0.6, 87], [1.4, 66]], dur: 1.5, type: 'sawtooth', lp: 420, vol: 0.2, a: 0.25, trem: [19, 0.8, 'square'] }); for (let i = 0; i < 8; i++) k.drum(0.08 + i * 0.18, 'W', 0.34, 0.8); k.drum(1.5, 'O', 0.7, 0.8); },
  ring_stop: (k) => { k.drum(0, 'O', 0.7, 0.8); k.drum(0, 'W', 1, 0.62); k.noise(0, { dur: 0.3, type: 'lowpass', f: 1100, f2: 220, vol: 0.4, a: 0.003 }); k.drum(0.13, 'W', 0.42, 0.78); },
  /** Two gaps in one line: a clean fifth, struck on wood. */
  ring_fit: (k) => { k.plank(0, 69, 0.9); k.plank(0.09, 76, 0.9); k.bell(0.09, 88, 0.22, 'glass'); k.drum(0, 'O', 0.5, 1.2); },
  ring_light: (k) => { const m = 69 + [0, 4, 7, 12, 16][Math.max(0, Math.min(4, k.n))]; k.bell(0, m, 0.36); k.bell(0.05, m + 12, 0.26, 'glass'); k.noise(0, { dur: 0.7, f: 900, f2: 2600, vol: 0.08, q: 1.2, a: 0.3 }); k.tone(0, { f: hz(m), dur: 1.4, vol: 0.06, a: 0.2, type: 'triangle' }); },
  ring_done: (k) => { [57, 64, 69, 73, 76].forEach((m, i) => { k.plank(i * 0.11, m, 0.9); k.plank(i * 0.11 + 0.055, m + 12, 0.5); }); k.bell(0.55, 69, 0.4); k.bell(0.55, 81, 0.3, 'glass'); k.noise(0.7, { dur: 1.4, type: 'lowpass', f: 170, f2: 430, vol: 0.7, a: 0.3, trem: [12, 0.7] }); creak(k, 0.8, 82, 0.9, 0.12); k.drum(2, 'K', 0.8, 0.8); k.drum(2, 'O', 0.7, 0.75); },
  ring_reset: (k) => { [0, 0.34].forEach((d, i) => { k.bell(d, 69, 0.55 - i * 0.12); k.bell(d + 0.01, 74, 0.2); }); for (let i = 0; i < 9; i++) k.drum(0.5 + i * 0.085, 'W', 0.4 - i * 0.02, 1.15 - i * 0.045); k.noise(0.5, { dur: 0.9, type: 'lowpass', f: 420, f2: 170, vol: 0.5, a: 0.1, trem: [15, 0.6] }); k.drum(1.32, 'O', 0.8, 0.75); },
  ring_stuck: (k) => { k.drum(0, 'O', 0.6, 1.05); k.drum(0.12, 'W', 0.45, 0.66); creak(k, 0.06, 92, 0.36, 0.13); k.drum(0.42, 'O', 0.5, 0.85); },
  // ---- jars, and what was said into them. n: who
  goodbye: (k) => { k.tone(0, { f: 340, f2: 1080, dur: 0.06, vol: 0.26, a: 0.002 }); k.drum(0, 'W', 0.34, 1.9); k.noise(0.04, { dur: 0.7, f: 700, f2: 1700, vol: 0.05, q: 1.4, a: 0.25 }); k.bell(0.1, 86 + (Math.max(0, k.n) % 4) * 2, 0.12, 'glass'); bye(k, 0.2, k.n, 0.42); },
  /** One autumn, complete. */
  greatjar_open: (k) => { creak(k, 0, 74, 1, 0.16); k.noise(0.2, { dur: 0.9, f: 420, f2: 900, vol: 0.2, q: 2, a: 0.5 }); k.drum(1.1, 'K', 1, 0.55); k.tone(1.1, { f: 96, f2: 330, dur: 0.22, vol: 0.5, a: 0.004 }); k.drum(1.1, 'G', 0.8, 0.8); k.noise(1.14, { dur: 3.6, type: 'lowpass', f: 420, f2: 3400, f3: 900, vol: 0.62, a: 1, trem: [9, 0.3] }); k.noise(1.2, { dur: 3.4, f: 3200, f2: 4600, f3: 2600, vol: 0.18, q: 0.6, a: 0.9, trem: [17, 0.75] }); [50, 57, 62, 66, 69, 74].forEach((m, i) => { k.tone(1.2 + i * 0.12, { f: hz(m), dur: 3.3, vol: 0.09, a: 0.7, hold: 1.6, type: 'triangle', trem: [4 + i * 0.2, 0.2] }); k.bell(1.3 + i * 0.14, m + 12, 0.24); }); for (let i = 0; i < 9; i++) k.drum(1.5 + i * 0.3 + R(0, 0.1), 'F', R(0.4, 0.8), R(0.7, 1.2)); },
  /** All over the forest, near and then further. */
  jars_all: (k) => { for (let i = 0; i < 16; i++) { const d = 2.7 * (i / 16) ** 0.8 + R(0, 0.08), v = 1 - i * 0.045; k.tone(d, { f: R(280, 420), f2: R(900, 1250), dur: 0.06, vol: 0.2 * v, a: 0.002 }); k.bell(d + 0.02, pick([74, 78, 81, 83, 86, 90]), 0.16 * v, 'glass'); } [0, 3, 1, 5, 2, 4].forEach((n, i) => bye(k, 0.25 + i * 0.46, n, 0.24 - i * 0.018)); },
  // ---- somewhere, something is chewing
  chew: (k) => { [0, 0.24].forEach((d, i) => { k.noise(d, { dur: 0.15, type: 'lowpass', f: 1500, f2: 420, vol: 0.9 - i * 0.2, a: 0.004, trem: [44, 0.85, 'square'] }); k.tone(d, { f: 84, f2: 58, dur: 0.14, vol: 0.3, a: 0.006 }); }); },
  munch: (k) => { bite(k, 0, 0.9, 0.72); bite(k, 0.34, 0.7, 0.8); k.drum(0.3, 'F', 0.5, 0.8); },
  /** Munch, munch, mun. And then you hear how quiet it is. */
  chew_stop: (k) => { bite(k, 0, 0.62, 0.62); bite(k, 0.46, 0.62, 0.64); k.drum(0.92, 'U', 0.34, 0.9); k.noise(1.3, { dur: 2.2, type: 'lowpass', f: 260, f2: 130, vol: 0.09, a: 1 }); k.drum(1.9, 'F', 0.18, 0.8); },
  // ---- the leaf
  leaf_go: (k) => { k.drum(0, 'R', 0.1, 1.8); k.drum(0.05, 'F', 0.42, 0.9); k.noise(0.05, { dur: 0.8, f: 1500, f2: 2300, vol: 0.05, q: 1, a: 0.3 }); },
  /** It touches the ground. This is the note that everybody's song has been missing. */
  leaf_down: (k) => { k.drum(0, 'F', 0.16, 1.2); k.bell(0, 74, 0.62); k.hammer(0, 62, 0.72); k.tone(0, { f: hz(62), dur: 5, vol: 0.12, a: 0.01, hold: 0.6, type: 'triangle' }); k.tone(0, { f: hz(74), dur: 4.4, vol: 0.09, a: 0.006, hold: 0.3 }); k.bell(0.004, 86, 0.2, 'glass'); },
  leaf_next: (k) => { const m = DOWN[Math.max(0, k.n) % DOWN.length]; k.drum(0, 'F', 0.34, R(0.95, 1.3)); k.hammer(0.12, m - 12, 0.4); k.bell(0.12, m, 0.26, 'glass'); },
  leaves_all: (k) => { k.noise(0, { dur: 3.5, f: 1700, f2: 3600, f3: 2200, vol: 0.34, q: 0.5, a: 1.4, trem: [15, 0.55] }); k.noise(0, { dur: 3.4, type: 'lowpass', f: 240, f2: 900, f3: 320, vol: 0.5, a: 1.5, trem: [5, 0.3] }); for (let i = 0; i < 20; i++) k.drum(0.2 + 2.8 * (i / 20) ** 0.8 + R(0, 0.07), 'F', R(0.4, 0.9), R(0.7, 1.4)); },
  leaf_catch: (k) => { k.drum(0, 'F', 0.6, 1.5); k.pluck(0.03, 78, 0.6, 0.8); k.pluck(0.11, 83, 0.6, 0.8); k.bell(0.11, 90, 0.2, 'glass'); },
  // ---- Neverwing
  bark_crack: (k) => { k.noise(0, { dur: 0.05, type: 'highpass', f: 900, vol: 1, a: 0.0008 }); k.drum(0, 'W', 1.2, 0.8); k.drum(0.004, 'O', 0.45, 0.95); [0.05, 0.09, 0.16, 0.21, 0.33].forEach((d, i) => k.noise(d, { dur: 0.03, f: R(1100, 2600), vol: 0.9 * 0.8 ** i, q: 1, a: 0.0008 })); k.noise(0.02, { dur: 0.5, type: 'lowpass', f: 520, f2: 150, vol: 0.42, a: 0.01 }); },
  /** The root you have been walking past for days lifts its head. */
  never_wake: (k) => { creak(k, 0, 88, 1.3, 0.42); for (let i = 0; i < 7; i++) { const d = 0.5 + i * 0.22 + R(0, 0.06); k.drum(d, i % 2 ? 'O' : 'W', 0.5 + i * 0.05, R(0.42, 0.6)); k.noise(d, { dur: 0.05, f: R(900, 1900), vol: 0.5, q: 0.8, a: 0.001 }); } k.noise(0.4, { dur: 2.6, type: 'lowpass', f: 120, f2: 560, f3: 160, vol: 0.6, a: 1.2, trem: [8, 0.5] }); voice(k, 1.7, { pts: [[0, 44], [0.5, 66], [1.4, 50]], dur: 1.5, form: [[210, 420], 640, 1200], vol: 0.6, trem: [14, 0.6], breath: 0.6, a: 0.3, body: 0.8 }); k.drum(1.7, 'G', 0.5, 0.6); },
  never_roar: (k) => { k.noise(0, { dur: 0.5, f: 300, f2: 900, vol: 0.3, q: 1, a: 0.4 }); k.drum(0.45, 'K', 1, 0.5); for (const [f, v] of [[52, 0.8], [79, 0.6], [104, 0.34]]) voice(k, 0.45, { pts: [[0, f * 0.8], [0.25, f * 1.5], [0.9, f * 1.24], [1.9, f * 0.66]], dur: 2, form: [[300, 760], [900, 1200], 2300], vol: v, trem: [21, 0.65], fm: { f: 37, d: 24 }, breath: 0.6, a: 0.08, body: 0.8 }); k.noise(0.5, { dur: 2, type: 'lowpass', f: 1900, f2: 130, vol: 0.8, a: 0.08, trem: [19, 0.5] }); voice(k, 0.9, { pts: [[0, 440], [0.4, 620], [1.2, 390]], dur: 1.3, type: 'triangle', form: [900, 1900], vol: 0.12, a: 0.3, trem: [7, 0.4] }); },
  never_move: (k) => { for (let i = 0; i < 14; i++) { const d = i * 0.105; k.drum(d, 'O', 0.5 * Math.sin(Math.PI * (i + 1) / 15), 0.62 + (i % 3) * 0.07); k.drum(d + 0.04, 'W', 0.34 * Math.sin(Math.PI * (i + 1) / 15), 0.55); } k.noise(0, { dur: 1.7, f: 520, f2: 760, f3: 420, vol: 0.36, q: 0.8, a: 0.5, trem: [11, 0.7] }); k.noise(0, { dur: 1.7, type: 'lowpass', f: 160, f2: 280, vol: 0.6, a: 0.5 }); },
  never_bite: (k) => { bite(k, 0, 1.2, 0.42); k.drum(0, 'K', 1, 0.6); k.drum(0.004, 'O', 0.8, 0.6); k.noise(0.05, { dur: 0.5, f: 1400, f2: 500, vol: 0.34, q: 0.7, a: 0.03, trem: [31, 0.8, 'square'] }); [0.18, 0.26, 0.35].forEach((d) => k.drum(d, 'U', 0.44, R(0.7, 1))); },
  /** Thread, and more thread, round and round. */
  never_spin: (k) => { for (let i = 0; i < 9; i++) { const d = i * 0.21; k.noise(d, { dur: 0.24, f: 1300 + (i % 3) * 200, f2: 2700, vol: 0.13, q: 2.2, a: 0.1 }); k.pluck(d + 0.1, [62, 69, 74, 69][i % 4], 0.22, 0.3); } k.tone(0, { pts: [[0, 147], [1.9, 220]], dur: 2, type: 'triangle', vol: 0.08, a: 0.4, trem: [9.5, 0.7] }); },
  cocoon: (k) => { for (let i = 0; i < 12; i++) k.drum(i * 0.12, 'F', 0.8 - i * 0.05, 0.8 - i * 0.025); k.noise(0, { dur: 1.7, f: 2400, f2: 700, vol: 0.2, q: 0.7, a: 0.3, trem: [12, 0.6] }); k.noise(1.2, { dur: 0.9, type: 'lowpass', f: 420, f2: 120, vol: 0.4, a: 0.12 }); voice(k, 1.7, { pts: [[0, 72], [0.4, 80], [1.6, 48]], dur: 1.7, form: [300, 700], vol: 0.36, breath: 1, a: 0.4, body: 0.8 }); [62, 66, 69].forEach((m, i) => k.hammer(2.2 + i * 0.3, m, 0.28)); },
  cocoon_open: (k) => { [0, 0.3, 0.52, 0.68].forEach((d, i) => { k.drum(d, 'F', 0.6, 1.2); k.noise(d, { dur: 0.12, f: 2400 + i * 300, f2: 1500, vol: 0.2, q: 0.8, a: 0.004 }); }); k.noise(0.9, { dur: 2.6, type: 'lowpass', f: 200, f2: 1700, f3: 420, vol: 0.6, a: 1 }); [50, 57, 62, 66, 69, 74, 78, 81].forEach((m, i) => { k.tone(0.9 + i * 0.13, { f: hz(m), dur: 3 - i * 0.14, vol: 0.075, a: 0.5, hold: 1.4, type: 'triangle', trem: [4.6, 0.16] }); k.bell(0.95 + i * 0.13, m + 12, 0.24, i % 2 ? 'glass' : 'brass'); }); },
  moth_wing: (k) => { k.noise(0, { dur: 1, type: 'lowpass', f: 150, f2: 620, f3: 110, vol: 0.9, a: 0.4 }); k.noise(0.1, { dur: 0.8, f: 2800, f2: 1800, vol: 0.06, q: 0.7, a: 0.35, trem: [23, 0.7] }); k.bell(0.42, pick([81, 86, 90]), 0.06, 'glass'); },
  // ---- people
  hammer_wood: (k) => { k.drum(0, 'W', 0.95, 0.72); k.drum(0.003, 'O', 0.6, 1.2); k.tone(0, { f: 1420, dur: 0.06, vol: 0.05, a: 0.001 }); k.noise(0, { dur: 0.03, type: 'highpass', f: 2200, vol: 0.24, a: 0.0008 }); },
  saw_wood: (k) => { [0, 0.36, 0.72].forEach((d) => { k.noise(d, { dur: 0.2, f: 1500, f2: 2500, vol: 0.32, q: 1.5, a: 0.03, trem: [63, 0.8, 'square'] }); k.noise(d + 0.19, { dur: 0.16, f: 1900, f2: 1100, vol: 0.18, q: 1.5, a: 0.03, trem: [63, 0.8, 'square'] }); }); },
  carve: (k) => { [0, 0.2].forEach((d, i) => { k.noise(d, { dur: 0.17, f: 2300, f2: 3300 - i * 500, vol: 0.22, q: 2, a: 0.04, trem: [49, 0.6] }); k.drum(d + 0.15, 'R', 0.2, 1.5); }); k.drum(0.46, 'W', 0.4, 1.3); k.noise(0.6, { dur: 0.4, f: 1700, f2: 2500, vol: 0.06, q: 0.8, a: 0.12 }); },
  teacup: (k) => { k.tone(0, { f: 2850, dur: 0.22, vol: 0.09, a: 0.001 }); k.tone(0, { f: 4400, dur: 0.12, vol: 0.05, a: 0.001 }); k.tone(0.05, { f: 2310, dur: 0.18, vol: 0.06, a: 0.001 }); k.drum(0, 'N', 0.2, 1.2); },
  /** An enormous handkerchief is taken out, and used. */
  hanky: (k) => { k.drum(0, 'M', 0.3, 1.1); k.drum(0.14, 'F', 0.5, 1.3); voice(k, 0.5, { pts: [[0, 150], [0.12, 196], [0.5, 172], [0.72, 236]], dur: 0.76, type: 'sawtooth', form: [640, 1250, 2100], vol: 0.4, trem: [37, 0.8, 'square'], breath: 0.7, a: 0.04 }); k.noise(1.34, { dur: 0.16, f: 1500, f2: 2500, vol: 0.1, q: 1.3, a: 0.08 }); },
  sob: (k) => { [0, 0.22, 0.4].forEach((d, i) => k.noise(d, { dur: 0.15, f: 900 + i * 160, f2: 1700, vol: 0.2, q: 1.4, a: 0.08 })); voice(k, 0.62, { pts: [[0, 236], [0.1, 292], [0.4, 214], [0.66, 176]], dur: 0.7, type: 'triangle', form: [[620, 480], 1100], vol: 0.44, trem: [7.5, 0.5], breath: 0.4, a: 0.05, body: 0.5 }); },
  /** Loud, quick, and it surprises her as well. */
  laugh: (k) => { [0, 0.15, 0.29, 0.42, 0.56, 0.72].forEach((d, i) => voice(k, d, { pts: [[0, 330 - i * 14], [0.04, 440 - i * 22], [0.12, 300 - i * 14]], dur: i === 5 ? 0.3 : 0.135, form: [[820, 700], 1350, 2700], vol: 0.36 - i * 0.03, a: 0.012, breath: 0.5, q: 3.6 })); },
  /** Forty people, all at the same thing. */
  laughs: (k) => { for (let i = 0; i < 8; i++) { const f = [330, 175, 262, 392, 147, 294, 220, 349][i], at = R(0, 0.35) + i * 0.06, n = 5 + (i % 3); for (let j = 0; j < n; j++) voice(k, at + j * R(0.14, 0.17), { pts: [[0, f * (1 - j * 0.03)], [0.04, f * (1.3 - j * 0.05)], [0.12, f * (0.9 - j * 0.03)]], dur: 0.14, form: [[820, 700], 1350, 2700], vol: 0.15 * (1 - j * 0.1), a: 0.012, breath: 0.3 }); } },
  knot: (k) => { creak(k, 0, 190, 0.22, 0.1); k.noise(0, { dur: 0.24, f: 1500, f2: 2600, vol: 0.14, q: 1.4, a: 0.05, trem: [42, 0.6] }); k.drum(0.24, 'M', 0.4, 1.2); k.drum(0.25, 'W', 0.34, 1.2); },
  /** Down you go: all the air there is, past both ears. */
  whoosh: (k) => { k.noise(0, { dur: 0.9, f: 420, f2: 1900, f3: 700, vol: 0.4, q: 0.9, a: 0.3 }); k.noise(0.05, { dur: 0.8, type: 'lowpass', f: 260, f2: 620, vol: 0.4, a: 0.3 }); },
  snip: (k) => { k.noise(0, { dur: 0.1, f: 4200, f2: 5600, vol: 0.2, q: 2, a: 0.03 }); k.drum(0.1, 'A', 0.24, 2.1); k.noise(0.1, { dur: 0.03, type: 'highpass', f: 3000, vol: 0.3, a: 0.001 }); k.pluck(0.13, 45, 0.7, 0.4); },
  /** They stand up. Nine years of moss come with them. */
  moss_tear: (k) => { for (let i = 0; i < 15; i++) k.noise(1.1 * (i / 15) ** 0.9 + R(0, 0.03), { dur: R(0.04, 0.09), f: R(700, 1500), vol: R(0.14, 0.32), q: 1, a: 0.004 }); k.noise(0, { dur: 1.2, type: 'lowpass', f: 380, f2: 760, vol: 0.34, a: 0.3, trem: [23, 0.7] }); creak(k, 0.3, 96, 0.8, 0.08); [1.2, 1.32].forEach((d) => k.drum(d, 'O', 0.4, 0.9)); },
  robin: (k) => { let d = 0; for (const [f, g, s] of [[3300, 4300, 0.09], [4300, 3700, 0.07], [3000, 3900, 0.12], [4700, 4700, 0.05], [4700, 4700, 0.05], [3500, 2700, 0.16], [3900, 4500, 0.1]]) { k.tone(d, { f, f2: g, dur: s, vol: 0.09, a: 0.012, trem: [31, 0.35] }); d += s + R(0.02, 0.05); } },
  /** Many people, near and far, all at the end of the same evening. */
  goodbyes: (k) => { for (let i = 0; i < 9; i++) bye(k, i * 0.42 + R(0, 0.12), [0, 2, 1, 4, 3, 5, 0, 2, 3][i], 0.4 * (i % 3 ? 0.55 : 1)); },
  /** A singing mushroom. n 0..4: the five notes the Evening Song ends on. */
  cap_song: (k) => { const m = note(k.n), f = hz(m); voice(k, 0, { pts: [[0, f * 0.97], [0.07, f], [1.2, f]], dur: 1.3, type: 'triangle', form: [[620, 860], 1700], vol: 0.42, a: 0.05, body: 0.8, q: 2, trem: [5.2, 0.16] }); k.tone(0, { f: f / 2, dur: 1.3, vol: 0.14, a: 0.05 }); k.tone(0, { pts: [[0, 260], [0.05, 190], [0.12, 330]], dur: 0.14, vol: 0.12, a: 0.004 }); k.plank(0, m, 0.4); },
  caps_wrong: (k) => { [62, 61].forEach((m, i) => voice(k, i * 0.2, { pts: [[0, hz(m)], [0.4, hz(m) * 0.93]], dur: 0.45, type: 'triangle', form: [420, 900], vol: 0.4, a: 0.03, body: 0.8 })); k.noise(0, { dur: 0.2, type: 'lowpass', f: 420, f2: 200, vol: 0.2, a: 0.02 }); },
  caps_wake: (k) => { [0, 0.16, 0.3, 0.42, 0.52].forEach((d, i) => { const f = 150 + i * 22; k.tone(d, { pts: [[0, f * 1.3], [0.04, f * 0.8], [0.16, f * 2]], dur: 0.2, vol: 0.26, a: 0.004 }); }); FIVE.forEach((m, i) => k.tone(0.7 + i * 0.05, { f: hz(m - 12), dur: 0.8, vol: 0.05, a: 0.1, type: 'triangle' })); },
  /** So that is how it ends. */
  caps_done: (k) => { [83, 78, 81, 76, 74].forEach((m, i) => { const d = [0, 0.28, 0.56, 0.98, 1.2][i], s = i === 4 ? 1.8 : 0.6; for (const o of [0, -12]) voice(k, d, { pts: [[0, hz(m + o) * 0.98], [0.05, hz(m + o)], [s, hz(m + o)]], dur: s, type: 'triangle', form: [[640, 860], 1700], vol: 0.3, a: 0.04, body: 0.8, q: 2 }); k.plank(d, m, 0.6); }); [50, 57, 62, 66].forEach((m) => k.bell(1.2, m, 0.3)); },
};
export const GAIN6 = { cap_soft: 1.5, rope: 1.7, vine_creak: 1.3, basket_go: 1.5, basket_stop: 0.75, seed_go: 1.8, step_moss: 5.5, step_leaves: 0.42, step_plank: 2, step_cap: 2.6, ring_fit: 0.8, ring_done: 0.8, ring_stuck: 0.8, goodbye: 0.85, munch: 0.75, leaves_all: 0.9, saw_wood: 2.6, carve: 1.6, teacup: 1.7, robin: 1.6, snip: 1.2, cap_song: 0.42, caps_wrong: 0.5, caps_done: 0.42, caps_wake: 1.2 };
export const ALIAS6 = { chewing: 'chew', leaf: 'leaf_down', leaf_fall: 'leaf_go', capstan_click: 'capstan', ring_clunk: 'ring_stop', ring_bell: 'ring_reset', ring_open: 'ring_done', basket: 'basket_go', seed: 'seed_go', hammer: 'hammer_wood', saw: 'saw_wood', scissors: 'snip', cup: 'teacup', sobbing: 'sob', cap_note: 'cap_song', step_vine: 'step_plank', neverwing: 'never_roar', moth: 'moth_wing', bye: 'goodbye' };
/** What the everyday sounds are here. */
export const HERE6 = { stone_note: 'cap_song', stone_wrong: 'caps_wrong', stone_wake: 'caps_wake', stones_done: 'caps_done', step_grass: 'step_moss', step_sand: 'step_moss', step_wood: 'step_plank', step_board: 'step_plank' };

/* ------------------------------------------------------------------ cries */
export const CRIES6 = {
  clingle(k) { // two hooks, two squeaks, and it has you
    [0, 0.07].forEach((d) => k.noise(d, { dur: 0.06, f: 3300, f2: 4600, vol: 0.2, q: 1.4, a: 0.004, trem: [71, 0.9, 'square'] })); [[0.14, 620], [0.29, 760]].forEach(([d, f]) => voice(k, d, { pts: [[0, f * 0.8], [0.05, f * 1.5], [0.12, f * 1.1]], dur: 0.14, form: [1000, 2300], vol: 0.36, a: 0.01, breath: 0.25 })); voice(k, 0.48, { pts: [[0, 560], [0.1, 720], [0.38, 610]], dur: 0.42, type: 'triangle', form: [[520, 380], 1100], vol: 0.5, a: 0.03, body: 0.8, trem: [13, 0.3] }); k.noise(0.46, { dur: 0.16, f: 2600, f2: 1500, vol: 0.18, q: 0.9, a: 0.006, trem: [58, 0.9, 'square'] }); },
  briarbeau(k) { // a sweep of the coat; "Delighted"; the spoons
    k.noise(0, { dur: 0.5, f: 900, f2: 2400, f3: 1100, vol: 0.2, q: 0.7, a: 0.2, trem: [15, 0.5] }); k.drum(0.04, 'F', 0.6, 0.8); [[0.16, 165, 0.16], [0.36, 247, 0.3], [0.7, 196, 0.62]].forEach(([d, f, s], i) => { voice(k, d, { pts: [[0, f * 0.9], [s * 0.3, f * 1.16], [s, f * (i === 2 ? 0.8 : 1)]], dur: s, form: [[520, i === 1 ? 900 : 640], [1100, 1500], 2500], vol: 0.52, a: 0.03, breath: 0.2, body: 0.6, trem: [6.5, i === 2 ? 0.35 : 0.1] }); }); [0.98, 1.06, 1.17, 1.3].forEach((d, i) => { k.drum(d, 'N', 0.44 - i * 0.07, 1 + (i % 2) * 0.2); k.tone(d, { f: 2900 + i * 260, dur: 0.12, vol: 0.03, a: 0.001 }); }); },
  mushlet(k) { // the umbrella goes up; somebody hums inside it
    k.tone(0, { pts: [[0, 240], [0.04, 170], [0.12, 460]], dur: 0.15, vol: 0.34, a: 0.004 }); k.noise(0, { dur: 0.09, type: 'lowpass', f: 900, f2: 380, vol: 0.2, a: 0.004 }); [[0.24, 523], [0.46, 659]].forEach(([d, f], i) => voice(k, d, { pts: [[0, f * 0.95], [0.06, f], [0.24, f * (i ? 1.12 : 0.98)]], dur: 0.26, type: 'triangle', form: [420, 900], vol: 0.6, a: 0.04, body: 0.9, breath: 0.15 })); [86, 90, 93].forEach((m, i) => k.bell(0.62 + i * 0.09, m, 0.16, 'glass')); },
  chanterelder(k) { // a very old choir of one, and three small ones on its shoulders who are not quite asleep
    k.noise(0, { dur: 1.9, type: 'lowpass', f: 180, f2: 520, f3: 150, vol: 0.5, a: 0.7, trem: [5, 0.4] }); for (const [f, v] of [[73.4, 0.62], [110, 0.42], [146.8, 0.26]]) voice(k, 0.12, { pts: [[0, f * 0.92], [0.4, f], [1.1, f * 1.02], [1.8, f * 0.88]], dur: 1.9, form: [[300, 520], [700, 920], 2300], vol: v, a: 0.3, body: 0.7, trem: [4.6, 0.2], breath: 0.25 }); [[1.2, 587], [1.42, 659], [1.62, 494]].forEach(([d, f]) => voice(k, d, { pts: [[0, f], [0.18, f * 0.97]], dur: 0.2, type: 'triangle', form: [460, 1000], vol: 0.3, a: 0.04, body: 0.9 })); [74, 81, 86, 90].forEach((m, i) => k.bell(0.3 + i * 0.2, m, 0.13, 'glass')); },
  twigget(k) { // snap. Nobody here. ... Well
    k.noise(0, { dur: 0.03, type: 'highpass', f: 1800, vol: 0.4, a: 0.0008 }); k.drum(0, 'W', 0.5, 1.6); k.drum(0.02, 'R', 0.34, 1.3); voice(k, 0.52, { pts: [[0, 740], [0.05, 880], [0.12, 690]], dur: 0.13, type: 'square', form: [1200, 2500], vol: 0.3, a: 0.01, trem: [44, 0.6] }); [0.74, 0.8].forEach((d) => k.drum(d, 'W', 0.3, 1.9)); k.drum(0.72, 'F', 0.3, 1.5); },
  stiltimber(k) { // one careful step, one long creak, and whoever lives in the box
    k.drum(0, 'O', 0.9, 0.62); k.drum(0, 'W', 0.5, 0.42); creak(k, 0.12, 64, 0.8, 0.24); voice(k, 0.3, { pts: [[0, 66], [0.4, 92], [0.9, 80], [1.3, 58]], dur: 1.35, form: [[260, 460], 800, 1500], vol: 0.66, a: 0.2, trem: [8, 0.4], breath: 0.4, body: 0.8 }); k.drum(1.35, 'O', 0.7, 0.7); k.drum(0.5, 'F', 0.5, 0.7); [[1.12, 3100, 3900], [1.24, 3700, 3300], [1.38, 3300, 4300]].forEach(([d, f, f2]) => k.tone(d, { f, f2, dur: 0.09, vol: 0.055, a: 0.01 })); },
  nibbet(k) { // munch munch munch. Hic. (Glitter)
    [0, 0.13, 0.26].forEach((d, i) => k.drum(d, 'U', 0.6, 1.5 + i * 0.1)); voice(k, 0.44, { pts: [[0, 480], [0.05, 1080], [0.09, 900]], dur: 0.1, type: 'triangle', form: [1100, 2200], vol: 0.6, a: 0.004 }); [93, 98, 95, 100].forEach((m, i) => k.bell(0.5 + i * 0.05, m, 0.2, 'glass')); voice(k, 0.68, { pts: [[0, 620], [0.12, 700], [0.26, 560]], dur: 0.28, type: 'triangle', form: [600, 1300], vol: 0.4, a: 0.03, body: 0.7 }); },
  motheaten(k) { // wings like old curtains; it clears its throat; terribly dignified, with holes in it
    k.noise(0, { dur: 0.7, type: 'lowpass', f: 700, f2: 380, vol: 0.44, a: 0.06, trem: [17, 0.95] }); [0.42, 0.56].forEach((d) => voice(k, d, { pts: [[0, 196], [0.08, 174]], dur: 0.1, form: [560, 1200], vol: 0.36, a: 0.01, breath: 0.6 })); voice(k, 0.82, { pts: [[0, 330], [0.2, 494], [0.5, 440], [1, 294]], dur: 1.05, form: [[620, 860], 1500, 2700], vol: 0.44, a: 0.05, trem: [11, 0.85, 'square'], breath: 0.2, body: 0.45 }); [83, 78, 90, 86, 81].forEach((m, i) => k.bell(0.9 + i * 0.17, m, 0.13, 'glass')); },
  acornet(k) { // toot! That was me? Toot!!
    const st = 12 * Math.log2(k.p), toot = (d, m, s, v) => { k.till(d + s + 0.3); k.e.sus(k.o, k.t + d, m + st, s, v, 'horn'); k.e.sus(k.o, k.t + d, m + 12 + st, s, v * 0.4, 'reed'); }; k.drum(0, 'A', 0.12, 2); toot(0, 70, 0.14, 1.3); k.drum(0.28, 'W', 0.34, 1.7); toot(0.4, 77, 0.1, 1.3); toot(0.52, 82, 0.24, 1.2); [0.82, 0.9].forEach((d) => k.drum(d, 'N', 0.3, 1.3)); },
  oakestra(k) { // tap, tap, tap. And
    [0, 0.17, 0.34].forEach((d) => k.drum(d, 'R', 0.6, 1.3)); const st = 12 * Math.log2(k.p); k.till(2.4); [46, 53, 58, 62, 65].forEach((m, i) => { k.e.sus(k.o, k.t + 0.55, m + st, 0.34, 1.1 - i * 0.1, 'horn'); k.e.sus(k.o, k.t + 0.98, m + [0, 0, 2, 3, 5][i] + st, 0.95, 1.2 - i * 0.1, 'horn'); }); [0.55, 0.98].forEach((d) => { k.drum(d, 'G', 0.9, 0.8); k.drum(d, 'J', 0.6, 0.8); }); k.drum(0.98, 'C', 0.24); creak(k, 1.2, 74, 0.7, 0.14); k.bell(0.98, 58, 0.4); },
  posthaste(k) { // clack goes the flap. It has been on its way since before the war, and it has nearly arrived
    [0, 0.1].forEach((d, i) => { k.drum(d, 'A', 0.4 - i * 0.14, 1.2); k.drum(d, 'W', 0.4, 0.9); }); voice(k, 0.28, { pts: [[0, 130], [0.5, 174], [1.1, 156], [1.5, 220]], dur: 1.55, form: [[330, 620], [820, 1150], 2300], vol: 0.6, a: 0.2, trem: [5, 0.2], body: 0.7, breath: 0.15 }); k.noise(0.3, { dur: 1.3, type: 'lowpass', f: 420, f2: 260, vol: 0.2, a: 0.5 }); k.drum(1.9, 'P', 0.9, 1); k.bell(2, 79, 0.24); },
  ambergast(k) { // whatever it was, it is still surprised, on every side
    [[0, 392], [0.34, 349], [0.62, 440], [0.86, 415]].forEach(([d, f], i) => voice(k, d, { pts: [[0, f], [0.05, f * 1.5], [0.24, f * 1.42]], dur: 0.27, type: 'triangle', form: [[400, 620], 760], vol: 0.6 - i * 0.1, a: 0.02, body: 0.9, breath: 0.35 })); for (const [f, v] of [[98, 0.16], [147, 0.11], [196.6, 0.09], [294.4, 0.05]]) k.tone(0, { f, dur: 2, vol: v, a: 0.3, hold: 0.9, trem: [3.1, 0.35] }); k.drum(0.02, 'O', 0.6, 0.6); k.bell(1.15, 74, 0.26, 'glass'); },
  lingerloth(k) { // "Bye..." Still waving. "Bye..."
    [[0, 233, 0.62], [0.95, 208, 0.42], [1.8, 185, 0.24]].forEach(([d, f, v]) => { voice(k, d, { pts: [[0, f * 1.26], [0.22, f * 1.3], [0.42, f], [0.8, f * 0.92]], dur: 0.82, type: 'triangle', form: [[720, 430], [1250, 900], 2300], vol: v, a: 0.08, trem: [4.4, 0.25], body: 0.7, breath: 0.25 }); voice(k, d, { pts: [[0, f * 0.63], [0.42, f * 0.5], [0.8, f * 0.46]], dur: 0.8, form: [360, 760], vol: v * 0.5, a: 0.1, body: 0.8 }); k.drum(d + 0.3, 'F', v, 0.75); }); },
  neverwing(k) { // munch. Munch. Everything there is. And very high up in the middle of it, somebody who is afraid
    [0, 0.3].forEach((d) => { k.drum(d, 'U', 1, 0.5); k.drum(d, 'K', 0.7, 0.7); }); k.noise(0.5, { dur: 0.5, f: 260, f2: 900, vol: 0.34, q: 1, a: 0.4 }); for (const [f, v] of [[49, 0.9], [74, 0.6], [98, 0.4]]) voice(k, 0.95, { pts: [[0, f * 0.8], [0.3, f * 1.5], [0.9, f * 1.3], [2, f * 0.62]], dur: 2.1, form: [[280, 720], [820, 1150], 2200], vol: v, trem: [19, 0.6], breath: 0.6, a: 0.1, body: 0.8 }); k.noise(1, { dur: 2, type: 'lowpass', f: 1500, f2: 110, vol: 0.7, a: 0.08, trem: [17, 0.5] }); for (let i = 0; i < 9; i++) k.drum(1.4 + i * 0.13, 'O', 0.5 - i * 0.04, 0.55); voice(k, 1.5, { pts: [[0, 740], [0.5, 988], [1.3, 698]], dur: 1.4, type: 'triangle', form: [1000, 2100], vol: 0.2, a: 0.4, trem: [6.5, 0.4] }); },
  firstfall(k) { // a chirr, a leaf let go, and one clear note that takes its time coming down
    for (let i = 0; i < 6; i++) voice(k, i * 0.055, { pts: [[0, 700 + i * 60], [0.03, 980 + i * 70], [0.05, 760 + i * 60]], dur: 0.055, form: [1200, 2400], vol: 0.3, a: 0.006, breath: 0.3 }); k.drum(0.4, 'F', 0.6, 0.9); voice(k, 0.5, { pts: [[0, 1175], [0.25, 1109], [0.8, 880], [1.7, 587.3]], dur: 1.8, type: 'triangle', form: [[1100, 700], 2200], vol: 0.23, a: 0.08, trem: [5.2, 0.22], breath: 0.2, body: 0.7 }); voice(k, 0.55, { pts: [[0, 587], [0.8, 440], [1.7, 293.7]], dur: 1.7, type: 'triangle', form: [[620, 460], 1200], vol: 0.15, a: 0.2, body: 0.8 }); k.noise(0.4, { dur: 1.9, f: 1700, f2: 2900, f3: 1500, vol: 0.09, q: 0.7, a: 0.6, trem: [13, 0.5] }); [86, 81, 78, 74].forEach((m, i) => k.bell(0.7 + i * 0.36, m, 0.2, i === 3 ? 'brass' : 'glass')); },
};

/* ------------------------------------------------------------------ sounds that last, and the air */
/** One hand on a steady wheel: an oscillator you can speed up, wobbling a parameter. [how fast, how much] */
const wheel = (k, f, amt, param, type = 'sine') => { const g = k.G(amt, param), o = k.osc(f, g, type); return [o.frequency, g.gain]; };
export const LOOPS6 = {
  /** The vine you hang on. speed in metres a second (13 is as fast as it gets). Leaves in the wind of it, and the rope taking your weight; slow swings creak more than fast ones. */
  vine(k) {
    const lg = k.G(0), leaves = k.filter('bandpass', 2300, 0.6, lg), tg = k.G(0), taut = k.filter('lowpass', 460, 0.8, tg), cut = k.G(0.5, taut), o = k.osc(86, cut, 'sawtooth'); k.loop(k.e.white, leaves, 0.94); wheel(k, 24, 0.5, cut.gain, 'square'); const [ff, fa] = wheel(k, 14, 0, lg.gain);
    return { set({ speed = 0 }, t) { const s = clamp(speed / 13, 0, 1.15); go(lg.gain, 0.02 + 0.13 * s * s, t); go(fa, 0.012 + 0.08 * s * s, t); go(ff, 10 + 9 * s, t); go(leaves.frequency, 1000 + 1300 * s, t); go(tg.gain, 0.05 * (1 - s) ** 2, t, 0.2); go(o.frequency, 78 + 26 * s, t, 0.2); } };
  },
  /** The floor goes round, and you with it. speed 0..1. Wood on wood, and a pawl that drops into every tooth. */
  ringturn(k) {
    const g = k.G(0), low = k.filter('lowpass', 170, 0.6, g), mg = k.G(0), mid = k.filter('bandpass', 540, 1.1, mg), og = k.G(0), wood = k.filter('lowpass', 330, 0.8, og), cut = k.G(0.55, wood); k.loop(k.e.white, [low, mid], 0.7); const a = k.osc(55, cut, 'sawtooth'), b = k.osc(82.8, cut, 'sawtooth'), [cf] = wheel(k, 14, 0.45, cut.gain, 'square'), [rf, ra] = wheel(k, 5, 0, g.gain); let sp = 0;
    return { set(q, t) { sp = clamp(q.speed ?? 1); go(g.gain, 0.55 * sp, t); go(ra, 0.2 * sp, t); go(rf, 3 + 5 * sp, t); go(low.frequency, 110 + 120 * sp, t); go(mg.gain, 0.12 * sp, t); go(og.gain, 0.16 * sp, t); go(cf, 9 + 10 * sp, t); go(a.frequency, 46 + 14 * sp, t, 0.15); go(b.frequency, 69 + 21 * sp, t, 0.15); },
      tick: pulse(k, 0.05, (t) => { if (sp > 0.05) { k.e.drum(k.out, t, 'W', 0.3 + 0.16 * sp, 0.86); k.e.drum(k.out, t, 'O', 0.2 * sp, 1.3); } return 0.13 + 0.1 * (1 - sp); }) };
  },
  /** Something is eating a leaf, and then the next one. near 0..1. Five bites, and it swallows. */
  chewing(k) {
    const g = k.G(1), cut = k.filter('lowpass', 700, 0.3, g); let near = 0.5, n = 0;
    return { set(q, t) { near = clamp(q.near ?? 0.5); go(g.gain, 0.12 + 0.88 * near ** 1.5, t, 0.3); go(cut.frequency, 480 + 6500 * near ** 2, t, 0.3); }, tick: pulse(k, 0.1, (t) => { if (n++ % 6 === 5) { k.e.tone(cut, t + 0.1, { f: 92, f2: 58, dur: 0.22, vol: 0.4, a: 0.03 }); return 0.95; } k.e.drum(cut, t, 'U', R(0.75, 0.95), 0.66 + (n % 2) * 0.07); k.e.tone(cut, t, { f: 74, f2: 52, dur: 0.12, vol: 0.34, a: 0.005 }); return 0.4; }) };
  },
  /** It is coming up the tree behind you. near 0..1. Very many feet, one long body over the bark, and its breath when it is close. */
  nevernear(k) {
    const g = k.G(0), low = k.filter('lowpass', 120, 0.5, g), sg = k.G(0), bark = k.filter('bandpass', 620, 0.8, sg); k.loop(k.e.white, [low, bark], 0.8); wheel(k, 2.3, 0.12, g.gain); const [, sa] = wheel(k, 11, 0, sg.gain); let near = 0.5, i = 0, br = 0;
    return { set(q, t) { near = clamp(q.near ?? 0.5); go(g.gain, 0.12 + 0.34 * near, t, 0.25); go(low.frequency, 100 + 150 * near, t, 0.25); go(sg.gain, 0.08 + 0.36 * near ** 1.5, t, 0.25); go(sa, 0.05 + 0.22 * near ** 1.5, t, 0.25); },
      tick: pulse(k, 0.05, (t) => { const f = i++ % 8, v = (0.2 + 0.62 * near) * (0.55 + 0.45 * Math.sin(Math.PI * (f + 0.5) / 8)); k.e.drum(k.out, t, 'O', v * 0.7, 0.66 + (f % 3) * 0.07); if (near > 0.2) k.e.drum(k.out, t + 0.03, 'W', v * near, 0.62); if (near > 0.45 && f === 7 && ++br % 2) { k.e.noise(k.out, t, { dur: 1.1, type: 'lowpass', f: 240, f2: 900, f3: 160, vol: 0.8 * near, a: 0.4, trem: [15, 0.5] }); k.e.drum(k.out, t + 1, 'U', 0.8 * near, 0.5); } return f === 7 ? 0.24 : 0.12 - 0.035 * near; }) };
  },
  /** A whole autumn behind glass. near 0..1, up 0..1: how nearly it is out. It hums, and it wants to be somewhere else. */
  greatjar(k) {
    const all = [73.4, 110, 146.8, 220.2, 293.7, 370].map((f, i) => { const g = k.G(0); k.osc(f, g, i < 4 ? k.e.rimWave : 'sine'); k.osc(f * (1.0035 + i * 0.0004), g, 'sine'); return g; }), hg = k.G(0), high = k.filter('bandpass', 1500, 2.4, hg); k.loop(k.e.white, high, 0.9); const [, sa] = wheel(k, 0.42, 0, all[1].gain), [tf, ta] = wheel(k, 6, 0, all[3].gain);
    return { set(q, t) { const near = clamp(q.near ?? 0.7), up = clamp(q.up ?? 0), v = 0.2 + 0.8 * near; all.forEach((g, i) => go(g.gain, [0.045, 0.055, 0.055, 0.038, 0.024, 0.016][i] * v * (1 + up * [0, 0.2, 0.5, 1.2, 2, 2.4][i]), t, 0.4)); go(sa, 0.03 * v, t, 0.4); go(ta, 0.022 * v * (0.3 + up), t, 0.3); go(tf, 5 + 6 * up, t, 0.4); go(hg.gain, 0.02 * v * (1 + 3 * up), t, 0.4); go(high.frequency, 1100 + 900 * up, t, 0.5); } };
  },
  /** Leaves coming down. k 0..1: how many. Dry, soft, and each for itself: long swishes, no patter. */
  leaffall(k) {
    const g = k.G(0), air = k.filter('bandpass', 2100, 0.5, g), lg = k.G(0), low = k.filter('lowpass', 420, 0.4, lg); k.loop(k.e.white, [air, low], 0.88); k.sway(0.11, 500, air.frequency); const [, sa] = wheel(k, 0.23, 0, g.gain), [, fa] = wheel(k, 12.5, 0, g.gain); let n = 0.5;
    return { set(q, t) { n = clamp(q.k ?? 0.5); go(g.gain, 0.012 + 0.075 * n, t, 0.5); go(sa, 0.006 + 0.035 * n, t, 0.5); go(fa, 0.028 * n, t, 0.5); go(lg.gain, 0.05 + 0.12 * n, t, 0.5); }, tick: pulse(k, 0.1, (t) => { k.e.drum(k.out, t, 'F', R(0.2, 0.55) * (0.5 + 0.5 * n), R(0.55, 1)); return R(0.35, 0.9) / (0.35 + 1.5 * n); }) };
  },
  /** Up or down in the basket. speed 0..1. A wheel that wants oil, once every time round, and the rope running over it. */
  basket(k) {
    const g = k.G(0), run = k.filter('bandpass', 760, 0.8, g), lg = k.G(0), low = k.filter('lowpass', 210, 0.5, lg); k.loop(k.e.white, [run, low], 0.85); const [rf, ra] = wheel(k, 9, 0, g.gain); let sp = 0, n = 0;
    return { set(q, t) { sp = clamp(q.speed ?? 1); go(g.gain, 0.1 * sp, t, 0.15); go(ra, 0.05 * sp, t, 0.15); go(rf, 4 + 7 * sp, t); go(lg.gain, 0.22 * sp, t, 0.15); }, tick: pulse(k, 0.1, (t) => { if (sp > 0.05) { k.e.drum(k.out, t, 'W', 0.2, n % 4 ? 1.1 : 0.9); if (n++ % 4 === 0) k.e.tone(k.out, t, { pts: [[0, 268], [0.12, 330], [0.26, 292]], dur: 0.3, type: 'sawtooth', lp: 1300, vol: 0.05 * (0.4 + 0.6 * sp), a: 0.05, trem: [38, 0.85, 'square'] }); } return 0.2 / (0.35 + 0.65 * sp); }) };
  },
  /** A maple key, flown. speed in metres a second (8 is quick). One wing, round and round. */
  seed(k) {
    const g = k.G(0), wing = k.filter('bandpass', 1250, 0.9, g), beat = k.G(0.5, wing), lg = k.G(0), low = k.filter('lowpass', 380, 0.5, lg), thrum = k.G(0.5, low); k.loop(k.e.white, [beat, thrum], 0.9); const [f1] = wheel(k, 15, 0.5, beat.gain), [f2] = wheel(k, 15, 0.5, thrum.gain);
    return { set({ speed = 5 }, t) { const s = clamp(speed / 8, 0, 1.3); go(g.gain, 0.14 + 0.16 * s, t, 0.12); go(lg.gain, 0.2 + 0.2 * s, t, 0.12); go(f1, 10 + 11 * s, t, 0.15); go(f2, 10 + 11 * s, t, 0.15); go(wing.frequency, 850 + 750 * s, t, 0.15); } };
  },
  /** Shelves of jars with a goodbye in each. near 0..1. All of them at once, very quietly, and they mean it. */
  murmurs(k) {
    const g = k.G(0), bed = k.filter('bandpass', 760, 1.1, g); k.loop(k.e.white, bed, 0.8); k.sway(0.31, 160, bed.frequency); k.sway(0.17, 0.008, g.gain); let near = 0.6;
    return { set(q, t) { near = clamp(q.near ?? 0.6); go(g.gain, 0.02 + 0.03 * near, t, 0.4); }, tick: pulse(k, 0, (t) => { const m = pick([57, 60, 62, 64, 67, 69, 52]), v = (0.12 + 0.34 * near) * R(0.5, 1), s = R(0.24, 0.36); k.e.hum(k.out, t, m, s, v); k.e.hum(k.out, t + s, m - pick([3, 4, 5]), s * 2, v * 0.85, null, m); if (Math.random() < 0.5) whisper(k.e, k.out, t + s, 3, 0.1 + 0.16 * near, pick([0.8, 1, 1.3])); return R(0.5, 1.5) / (0.4 + near); }) };
  },
};
export const FADE6 = { vine: [0.1, 0.3, 0.06], ringturn: [0.1, 0.3, 0.2], chewing: [0.6, 0.5, 0.25], nevernear: [0.8, 1, 0.2], greatjar: [1.2, 1.6, 0.35], leaffall: [2, 2.5, 0.12], basket: [0.3, 0.5, 0.15], seed: [0.15, 0.35, 0.06], murmurs: [0.8, 1, 0.5] };
export const DEMO6 = { vine: (u) => ({ speed: 13 * Math.abs(Math.sin(Math.PI * 2 * u)) }), ringturn: (u) => ({ speed: Math.min(1, u * 3, (1 - u) * 4) }), chewing: (u) => ({ near: u }), nevernear: (u) => ({ near: u }), greatjar: (u) => ({ near: 1, up: Math.max(0, u * 2 - 1) }), leaffall: (u) => ({ k: u }), basket: (u) => ({ speed: Math.min(1, u * 4) }), seed: (u) => ({ speed: 3 + 6 * Math.sin(Math.PI * u) }), murmurs: () => ({ near: 0.8 }) };

/** A bird a long way up: it has one thing to say, and says it. */
const BIRDS = [[[3400, 4100, 0.09], [3400, 4100, 0.09], [2900, 2700, 0.2]], [[2300, 2350, 0.14], [1850, 1840, 0.26]], [[4200, 3300, 0.07], [4400, 3500, 0.07], [4600, 3700, 0.07], [4800, 3900, 0.07], [3000, 3000, 0.22]], [[2700, 3300, 0.16], [3600, 3500, 0.1], [2700, 3300, 0.16], [3600, 3500, 0.1]]];
const bird = (k, t, v) => { let d = 0; const p = R(0.88, 1.12); for (const [f, f2, s] of pick(BIRDS)) { k.e.tone(k.out, t + d, { f: f * p, f2: f2 * p, dur: s, vol: v, a: 0.015, hold: s * 0.5, type: 'sine' }); d += s + 0.05; } };
/** Even the cuckoo cannot leave: goodbye, it says, and goodbye. */
const cuckoo = (k, t, v) => { for (let i = 0, n = 3 + Math.floor(R(0, 4)); i < n; i++) [[0, 659, 0.16], [0.24, 523, 0.26]].forEach(([d, f, s]) => k.e.tone(k.out, t + i * 1.15 + d, { f, f2: f * 0.985, dur: s, type: 'triangle', lp: 1500, vol: v, a: 0.03, hold: s * 0.5 })); };
const bough = (k, t, v) => k.e.tone(k.out, t, { pts: [[0, R(70, 104)], [0.4, R(110, 146)], [1, R(76, 100)]], dur: 1.1, type: 'sawtooth', lp: 520, vol: v, a: 0.2, trem: [R(16, 26), 0.92, 'square'] });
/** Somebody talking on the other side of a wall. */
const mumble = (k, t, v) => { const b = pick([118, 142, 196, 224, 255]); let d = 0; for (let i = 0, n = 3 + Math.floor(R(0, 6)); i < n; i++) { const s = R(0.09, 0.2), f = b * R(0.9, 1.22) * (1 - 0.18 * i / n); k.e.tone(k.out, t + d, { f, f2: f * R(0.86, 1.08), dur: s, type: 'sawtooth', lp: R(480, 900), vol: v, a: 0.03, hold: s * 0.5 }); d += s + R(0.01, 0.05); } };
export const AIR6 = {
  // half-way up: wind in more leaves than anybody has counted, birds, and boughs that carry a village
  canopy(k, now) { k.hiss('bandpass', 1900, 0.4, 0.045, [[0.083, 0.024], [0.053, 420, 'f'], [0.19, 0.008]]); k.hiss('lowpass', 260, 0.5, 0.13, [[0.06, 0.06]]); now([2.5, 9], (t) => bird(k, t, R(0.006, 0.02))); now([24, 60], (t) => cuckoo(k, t, 0.028)); now([7, 20], (t) => bough(k, t, R(0.03, 0.06))); now([5, 14], (t) => k.e.drum(k.out, t, 'F', R(0.08, 0.2), R(0.6, 0.9))); },
  // the floor: a very large, very quiet room. One drop; a woodpecker, three trees away
  underwood(k, now) { k.hiss('lowpass', 150, 0.7, 0.2, [[0.05, 0.07]]); k.hiss('bandpass', 1500, 0.5, 0.008, [[0.07, 0.004]]); now([4, 12], (t) => k.e.drum(k.out, t, 'Y', R(0.08, 0.18), R(0.7, 1))); now([14, 36], (t) => { for (let i = 0; i < 11; i++) k.e.drum(k.out, t + i * 0.062, 'W', 0.13 * Math.sin(Math.PI * (i + 1) / 12), 1.1); }); now([8, 22], (t) => bough(k, t, R(0.04, 0.075))); now([9, 26], (t) => bird(k, t, 0.005)); },
  // the Tea River. It is water, so it may sound like it: broad, brown and slow
  teariver(k, now) { k.hiss('lowpass', 380, 0.4, 0.22, [[0.09, 0.08], [0.07, 90, 'f']]); k.hiss('bandpass', 900, 0.6, 0.035, [[0.13, 0.02]]); now([2.4, 7], (t) => { const f = R(260, 420); k.e.tone(k.out, t, { f, f2: f * 1.7, dur: 0.1, vol: R(0.02, 0.045) }); }); },
  // Stay: ropes, cups, forty people who are just leaving, and Bram, four blows at a time
  staying(k, now) { now([3, 10], (t) => { const f = R(112, 138); k.e.tone(k.out, t, { pts: [[0, f], [0.14, f * 1.3], [0.32, f * 1.1]], dur: 0.36, type: 'sawtooth', lp: 760, vol: 0.08, a: 0.05, trem: [R(24, 32), 0.9, 'square'] }); }); now([3, 9], (t) => { mumble(k, t, 0.045); if (Math.random() < 0.6) mumble(k, t + R(0.7, 1.1), 0.038); }); now([6, 17], (t) => { k.e.tone(k.out, t, { f: 2850, dur: 0.16, vol: 0.011, a: 0.001 }); k.e.tone(k.out, t + 0.06, { f: 2310, dur: 0.14, vol: 0.008, a: 0.001 }); }); now([12, 28], (t) => { for (let i = 0; i < 4; i++) { k.e.drum(k.out, t + i * 0.62, 'W', 0.11, 0.74); k.e.drum(k.out, t + i * 0.62, 'O', 0.07, 1.2); } }); },
  // Underleaf: lamps, bargains, and everybody hoarse
  underlamps(k, now) { k.hiss('bandpass', 2600, 0.5, 0.012, [[0.11, 0.004], [7.7, 0.002]]); k.hiss('lowpass', 210, 0.6, 0.16, [[0.06, 0.05]]); now([1.2, 4], (t) => mumble(k, t, R(0.018, 0.036))); now([4, 13], (t) => { for (let i = 0, n = 2 + Math.floor(R(0, 4)); i < n; i++) k.e.drum(k.out, t + i * R(0.08, 0.13), 'J', R(0.05, 0.12), R(1, 1.4)); }); now([11, 26], (t) => [[0, 294, 0.18], [0.22, 392, 0.2], [0.46, 330, 0.4]].forEach(([d, f, s]) => k.e.tone(k.out, t + d, { f, f2: f * 0.94, dur: s, type: 'sawtooth', lp: 950, vol: 0.026, a: 0.03, hold: s * 0.5, trem: [27, 0.35] }))); now([9, 24], (t) => k.e.bell(k.out, t, pick([74, 79]), 0.04)); },
  // inside the tallest tree there is: sap, and a hundred rings under load
  heartwood(k, now) { k.hiss('lowpass', 130, 1, 0.14, [[0.045, 0.05]]); [[82.5, 0.026], [110, 0.02], [165, 0.011]].forEach(([f, v], i) => { const g = k.G(v); k.osc(f, g); k.sway(0.07 + i * 0.05, v * 0.6, g.gain); }); now([5, 15], (t) => bough(k, t, R(0.09, 0.16))); },
  // and on its shelves they are all saying it, until somebody lets them out (`fbye`)
  bottled(k, now) { now([1.5, 6], (t) => { const m = pick([60, 62, 64, 67, 69]), v = R(0.07, 0.16); k.e.hum(k.out, t, m, 0.3, v); k.e.hum(k.out, t + 0.3, m - pick([3, 4]), 0.6, v, null, m); }); now([4, 12], (t) => whisper(k.e, k.out, t, 3 + Math.floor(R(0, 4)), R(0.02, 0.045), pick([0.8, 1, 1.3]))); },
  // somewhere, something is chewing. What noise?
  nibbling(k, now) { const g = k.G(0.15), cut = k.filter('lowpass', 760, 0.4, g); now([4, 11], (t) => { const v = R(0.35, 0.8), n = 4 + Math.floor(R(0, 4)); for (let i = 0; i < n; i++) { k.e.drum(cut, t + i * 0.42, 'U', v, 0.6 + (i % 2) * 0.05); k.e.tone(cut, t + i * 0.42, { f: 72, f2: 50, dur: 0.12, vol: v * 0.3, a: 0.006 }); } }); },
  // and afterwards: they come down in ones and twos, all day, and nobody minds
  leafdrift(k, now) { k.hiss('bandpass', 2300, 0.5, 0.014, [[0.07, 0.01]]); now([0.7, 2.6], (t) => k.e.drum(k.out, t, 'F', R(0.12, 0.34), R(0.55, 1))); now([3, 9], (t) => bird(k, t, R(0.012, 0.026))); },
  // night, among the leaves
  owls(k, now) { now([13, 34], (t) => [[0, 0.34], [0.7, 0.14], [0.92, 0.7]].forEach(([d, s]) => k.e.tone(k.out, t + d, { pts: [[0, 372], [s * 0.4, 392], [s, 366]], dur: s, vol: 0.05, a: 0.05, hold: s * 0.5, trem: [s > 0.5 ? 9 : 5, 0.3] }))); now([1.4, 4.4], (t) => { const f = R(3300, 3700), v = R(0.002, 0.006); for (let i = 0; i < 3; i++) k.e.tone(k.out, t + i * 0.09, { f, dur: 0.06, vol: v, a: 0.01 }); }); },
  // a storm in the tops of the trees. Wind, and wood: nothing in it drips
  treestorm(k, now) { k.hiss('lowpass', 240, 0.5, 0.36, [[0.09, 0.16], [0.21, 0.08]]); k.hiss('bandpass', 620, 0.9, 0.2, [[0.11, 0.13], [0.067, 190, 'f']]); k.hiss('bandpass', 2500, 0.5, 0.08, [[0.13, 0.055], [0.29, 0.02], [0.08, 700, 'f']]); now([2.5, 7], (t) => k.e.noise(k.out, t, { dur: R(1.4, 2.4), f: 900, f2: 1900, f3: 700, q: 0.6, vol: R(0.1, 0.2), a: 0.7, trem: [R(9, 13), 0.35] })); now([3, 10], (t) => bough(k, t, R(0.1, 0.18))); },
};
/** What is heard where: (zone, weather, night, flags) -> beds. The chewing goes on until she has been asked to let go; after that there are leaves in the air. */
export const around6 = (z, w, night, f) => { const n = f.ffirst || f.fnever || f.ffall ? [] : ['nibbling']; if (z === 'ringwood') return ['heartwood', ...(f.fbye ? [] : ['bottled']), ...n]; return [w === 'squall' ? 'treestorm' : /stay|longswing|crown/.test(z) || f.ffall ? 'canopy' : 'underwood', ...(z === 'stay' ? ['staying'] : z === 'underleaf' ? ['underlamps'] : z === 'river' ? ['teariver'] : []), ...(night && z !== 'underleaf' ? ['owls'] : []), ...(f.ffall ? ['leafdrift'] : n)]; };
