// Everything that is heard on Mount Applause (chapter nine). The one list of what can be asked for:
//
// MUSIC   ktown (First Place) | kran (Also Ran: the same tune, sitting down) | kride | kroom | kkeeper | kfinal | kwell | kboss | kend
//   kwell is the heart of it, and goes at the pace of the scene:
//     music('kwell')      nothing at all, and no air either: forty thousand people hold their breath
//     sfx('well_done')    she says it. Two notes. They stay in the air
//     sfx('dog_down')     somebody lies down next to her; and then it is the whole tune, with its last bar
//   After `kwell` the town has its last bar too (ktown2): that comes by itself.
// AIR     ambience('applause') looks after itself: zone, hour, weather, flags
//
// SOUNDS  sfx(id, { pos, vol, pitch, n })
//   the crowd   cheer9  cheer_big  ooh9  gasp9  clap9 (n)  bow9  wave9
//   games       fanfare9  drumroll9  hat_draw  board_flip  first_stamp  sun_eyes  race_gun  tape9
//   cups        cup9 (n)  cup_pile  cup_roll  medal9
//   the hill    rumble9  snore9  vent9  lantern9  gate9  lava_turn  lava_cool  bowl_out  blow9 (6 s)
//   Evenso      heap_move  dog_shake  dog_step  dog_down  dog_tail  dog_sigh
//   Champyre    eye_open  sniff9  plate_off (n)  rung_five  oh9
//   the end     stories_up (8 s)  moon_out  drawer9
//   people      well_done  well_all (n)  soup9  bath9  hoof_shoe
// LOOPS   crowd9 {near, k} | lava9 {near} | snore9 {near} | springs9 {near}
// CRIES   the fifteen omens
//
// What holds it together: a tune that stops a bar too early. In First Place nobody has ever finished anything, so nobody has noticed. The bar that is missing is two notes long: B, and up to G.
import { hz, rnd as R, clamp, pick, go, voice } from './synth.js';
import { up, whisper, pulse } from './rime.js';

/* ------------------------------------------------------------------ music */
const REST = '-/8', WELL = 'b4/2 g5/6';
const FIRST = 'd5/1 d5 d5 g5/3 b5/2 | a5/2 g5/1 fs5 g5/4 | e5/1 e5 e5 a5/3 c6/2 | b5/2 a5/1 gs5 a5/4 | d5/1 d5 d5 g5/3 b5/2 | c6/2 b5/1 a5 b5/4 | a5/2 g5/1 e5 fs5/2 a5', CH = 'G C Am D G C D';
const CUPS = 'b5/2 b5/1 d6 b5/2 g5 | a5/2 a5/1 c6 a5/4 | g5/2 g5/1 b5 g5/2 e5 | fs5/2 a5 d6/4 | e6/2 c6/1 e6 d6/2 b5 | c6/2 a5/1 c6 b5/4 | a5/1 b5 c6 a5 g5/2 e5 | d5/2 e5 fs5/4', CUPSCH = 'G Am Em D C G Am D';
const MARCH = [['bass', 'b...f...', 0.92], ['drum', 'K...K...', 0.62], ['drum', '..S...SS', 0.46], ['drum', 'H..HH..H', 0.24]];
const FIRSTTOWN = { key: 'G major', step: 0.118, bar: 8, wet: 0.26, form: 'I A B A2 C', loop: 1, sec: {
  I: { ch: 'G D', tr: [['horn', { n: 'd5/1 d5 d5 d5/3 -/2 | d5/1 d5 d5 fs5/3 -/2' }, 1], ['drum', 'HHHHHHHH', 0.4], ['drum', { first: 'C.......' }, 0.36]] },
  // and the winner is
  A: { ch: `${CH} D`, tr: [['horn', { n: `${FIRST} | ${REST}` }, 1.12], ...MARCH, ['drum', { n: 'H', at: [57, 58, 59, 60, 61, 62, 63] }, 0.44]] },
  // another cup
  B: { ch: CUPSCH, tr: [['reed', { n: CUPS }, 0.84], ['bell', { n: CUPS }, 0.42], ['horn', { n: 'd5/8 | c5 | b4 | a4 | g4 | g4 | a4 | a4/4 c5' }, 0.6], ...MARCH] },
  A2: { ch: `${CH} D`, tr: [['horn', { n: `${FIRST} | ${REST}` }, 1.12], ['reed', { n: `d5/8 | e5 | c5 | d5 | d5 | e5 | fs5 | ${REST}` }, 0.8], ...MARCH, ['drum', { first: 'C.......' }, 0.4]] },
  // and the winner is, and the winner is; and nobody gets to the end of the sentence
  C: { ch: 'C D Em C C D D D', tr: [['clarinet', { n: 'e5/1 g5 e5 c5 e5/2 -/2 | fs5/1 a5 fs5 d5 fs5/2 -/2 | g5/1 b5 g5 e5 g5/2 -/2 | -/8 | e5/1 g5 c6 g5 e5/2 -/2 | fs5/1 a5 d6 a5 fs5/2 -/2 | a5/1 a5 a5 a5 a5/2 -/2 | -/8' }, 0.84], ['drum', { n: 'H', at: [24, 25, 26, 27, 28, 29, 30, 31, 56, 57, 58, 59, 60, 61, 62, 63] }, 0.4], ['bass', 'b.......', 0.84], ['stab', '....2.2.', 0.36]] },
} };
export const APPLAUSE = {
  ktown: FIRSTTOWN,
  ktown2: { ...FIRSTTOWN, form: 'I A B A2', sec: { ...FIRSTTOWN.sec, A: { ch: `${CH} G`, tr: [['horn', { n: `${FIRST} | ${WELL}` }, 1.1], ['bell', { n: `${up(FIRST, 12)} | b5/2 g6/6` }, 0.4], ...MARCH] }, A2: { ch: `${CH} G`, tr: [['horn', { n: `${FIRST} | ${WELL}` }, 1.1], ['reed', { n: 'd5/8 | e5 | c5 | d5 | d5 | e5 | fs5 | b4/2 g5/6' }, 0.9], ...MARCH] } } },
  // the same tune with its shoes off. Somebody is always about to remember how it ends
  kran: { key: 'G major', step: 0.172, bar: 8, wet: 0.4, form: 'A B A2 C', sec: {
    A: { ch: `${CH} G`, tr: [['clarinet', { n: `${up(FIRST, -12)} | ${REST}` }, 1], ['pluck', '0..1.2.1', 0.6], ['bass', 'b...f...', 0.74], ['drum', '..R...R.', 0.34], ['hum', { n: `-/56 | ${REST}` }, 0.3]] },
    B: { ch: CUPSCH, tr: [['reed', { n: up(CUPS, -12) }, 0.76], ['pluck', '0..1.2.1', 0.56], ['bass', 'b...f...', 0.74], ['drum', '..R...RR', 0.34], ['bell', { n: '-/6 d6/2 | -/8 | -/6 b5/2 | -/8 | -/6 g5/2 | -/8 | -/6 e6/2 | -/8' }, 0.3]] },
    A2: { ch: `${CH} Em`, tr: [['whistle', { n: `${FIRST} | ${REST}` }, 0.6], ['clarinet', { n: `b4/8 | g4 | c5 | a4 | b4 | g4 | c5 | b4/2 -/6` }, 0.66], ['pluck', '0.21.2.1', 0.56], ['bass', 'b...f...', 0.76], ['drum', 'K.R...R.', 0.3]] },
    C: { ch: 'C G Am Em C G D D', tr: [['hum', { n: 'e4/4 g4 | d4/8 | c4/4 e4 | b3/8 | e4/4 g4 | b4/8 | a4/4 fs4 | d4/8' }, 0.9], ['pluck', '0.1.2.1.', 0.5], ['bass', 'b.......', 0.66], ['glass', { n: '-/8 | -/4 b5/2 d6 | -/8 | -/4 g5/2 b5 | -/8 | -/4 d6/2 g6 | -/8 | -/8' }, 0.34]] },
  } },
  // on something with four legs, and it is quicker than you are
  kride: { key: 'E minor', step: 0.09, bar: 12, wet: 0.24, form: 'I A B A2 C', loop: 1, sec: {
    I: { ch: 'E5 E5 C D', tr: [['drum', 'K..K.KK..K.K', 0.7], ['bass', 'b..b..b..b..', 0.8], ['fiddle', { n: 'e5/3 b4/3 e5/3 g5/3 | fs5/6 b4 | g5/3 e5/3 c5/6 | d5/6 fs5' }, 0.9]] },
    A: { ch: 'Em D C G Em D C D', tr: [['fiddle', { n: 'e5/3 g5/3 b5/6 | a5/3 fs5/3 d5/6 | g5/3 e5/3 c6/3 b5/3 | b5/6 g5 | e5/3 g5/3 b5/3 e6/3 | d6/3 a5/3 fs5/6 | g5/3 a5/3 b5/3 g5/3 | a5/9 -/3' }, 1.06], ['stab', '0..0..0..0..', 0.36], ['bass', 'b..b..b..f..', 0.92], ['drum', 'K..K.KK..K.K', 0.78], ['drum', 'N.NN.NN.NN.N', 0.26]] },
    B: { ch: 'G D Em C G D Am B', tr: [['horn', { n: 'd5/3 d5/1 d5 d5 g5/6 | a5/3 fs5/3 d5/6 | e5/3 e5/1 e5 e5 b5/6 | c6/3 b5/3 g5/6 | d5/3 d5/1 d5 d5 b5/6 | a5/3 g5/3 fs5/6 | e5/3 a5/3 c6/6 | b5/6 ds5' }, 1.12], ['pluck', '012101210121', 0.44], ['bass', 'b..b..b..f..', 0.92], ['drum', 'K..K.KK..K.K', 0.8], ['drum', { first: 'C...........' }, 0.36]] },
    A2: { ch: 'Em D C G Em D C D', tr: [['fiddle', { n: up('e5/3 g5/3 b5/6 | a5/3 fs5/3 d5/6 | g5/3 e5/3 c6/3 b5/3 | b5/6 g5 | e5/3 g5/3 b5/3 e6/3 | d6/3 a5/3 fs5/6 | g5/3 a5/3 b5/3 g5/3 | a5/9 -/3', 0) }, 1], ['reed', { n: 'g4/12 | fs4 | e4 | d4 | b4 | a4 | g4 | fs4/9 -/3' }, 0.76], ['bass', 'b..b..b..f..', 0.92], ['drum', 'K..K.KK..K.K', 0.8], ['drum', 'S.....S.....', 0.36]] },
    C: { ch: 'C C D D Em Em D D', tr: [['choir', { n: 'g4/12 | e5 | a4 | fs5 | b4 | g5 | a4 | fs5' }, 0.8], ['pluck', '0120120120.2', 0.5], ['bass', 'b.....b.....', 0.8], ['drum', 'K..K.KK..K.K', 0.6]] },
  } },
  // a river that would rather go the other way, and a thousand years of being best
  kroom: { key: 'E minor', step: 0.2, bar: 8, wet: 0.56, form: 'A B A C', sec: {
    A: { ch: 'Em Em C Am Em Em F B', tr: [['low', { n: 'e3/16 | c4/8 | a3 | e3/16 | f3/8 | b3', arc: 0.2 }, 0.8], ['glass', { n: '-/4 b5/2 g5 | -/8 | -/4 e6/2 c6 | -/8 | -/4 b5/2 g5 | -/8 | -/4 a5/2 c6 | b5/4 ds6' }, 0.42], ['drum', { n: 'A', at: [12, 44] }, 0.16], ['pluck', '0..2..1.', 0.36]] },
    B: { ch: 'C G Am Em C G B B', tr: [['reed', { n: 'g4/1 g4 g4 c5/3 e5/2 | d5/4 b4 | c5/1 c5 c5 e5/3 a5/2 | g5/6 -/2 | e5/3 d5/1 c5/4 | b4/3 a4/1 g4/4 | fs4/4 a4 | b4/8' }, 0.7], ['low', { n: 'c4/8 | g3 | a3 | e3 | c4 | g3 | b3/16' }, 0.74], ['pluck', '0.1.2.1.', 0.44], ['drum', { n: 'A', at: [4, 36] }, 0.14]] },
    C: { ch: 'Am Am Em Em F F B B', tr: [['choir', { n: 'c5/8 | e5 | b4 | g4 | a4 | c5 | b4/16', arc: 0.2 }, 0.62], ['low', { n: 'a3/16 | e3 | f3 | b3', arc: 0.2 }, 0.84], ['glass', { n: '-/6 e6/2 | -/8 | -/6 b5/2 | -/8 | -/6 c6/2 | -/8 | -/6 ds6/2 | -/8' }, 0.4]] },
  } },
  // champions. They have all been beaten by you before, and all of them have an explanation
  kkeeper: { key: 'G minor', step: 0.106, bar: 16, wet: 0.2, form: 'I A B C A2 B', loop: 1, sec: {
    I: { ch: 'G5 G5 Eb D', tr: [['horn', { n: 'd5/1 d5 d5 g5/5 -/8 | d5/1 d5 d5 bb5/5 -/8 | g5/8 bb5 | a5/12 -/4' }, 1.1], ['drum', { p: 'HHHHHHHHHHHHHHHH', from: 0.2, to: 1 }, 0.42], ['drum', 'L...L...L.L.L...', 0.5], ['bass', 'b.......b.......', 0.9]] },
    A: { ch: 'Gm F Eb Bb Gm F Cm D', tr: [['fiddle', { n: 'd5/2 g5 bb5/4 a5/2 g5 d5/4 | c5/2 f5 a5/4 g5/2 f5 c5/4 | bb4/2 eb5 g5/4 bb5/2 g5 eb5/4 | d5/2 f5 bb5/8 -/4 | d5/2 g5 bb5/4 d6/2 bb5 g5/4 | c6/2 a5 f5/4 a5/2 f5 c5/4 | eb5/2 g5 c6/4 bb5/2 a5 g5/4 | fs5/2 a5 d6/8 -/4' }, 1.06], ['stab', '0.0.0.0.0.0.0.0.', 0.32], ['bass', 'bb.bb.b.bb.bb.f.', 0.94], ['drum', 'K...S...K.K.S...', 0.86], ['drum', 'N.NNN.NNN.NNN.NN', 0.26]] },
    B: { ch: 'Bb F Gm Eb Bb F Cm D', tr: [['horn', { n: 'f5/1 f5 f5 bb5/5 d6/4 bb5 | a5/3 g5/1 f5/4 c5/8 | g5/1 g5 g5 bb5/5 d6/4 bb5 | g5/12 -/4 | f5/1 f5 f5 bb5/5 d6/4 f6 | c6/3 bb5/1 a5/4 f5/8 | eb5/4 g5 c6/2 bb5 g5/4 | a5/4 fs5 d5/8' }, 1.2], ['bell', { n: 'd6/16 | c6 | bb5 | g5 | d6 | c6 | eb6 | d6' }, 0.36], ['pluck', '0121012101210121', 0.42], ['bass', 'b...f...b...f.b.', 0.94], ['drum', 'K...S...K...S.SS', 0.86], ['drum', 'L...L...L.L.L...', 0.34]] },
    // the crowd does this part by itself
    C: { ch: 'G5 G5 F5 F5 Eb5 Eb5 D D', tr: [['choir', { n: 'g4/4 -/4 g4/2 -/2 g4 -/2 | bb4/4 -/12 | a4/4 -/4 a4/2 -/2 a4 -/2 | c5/4 -/12 | bb4/4 -/4 bb4/2 -/2 bb4 -/2 | d5/4 -/12 | c5/4 -/4 c5/2 -/2 c5 -/2 | d5/12 -/4' }, 1.1], ['drum', 'L...L...L.L.L...', 0.7], ['drum', 'G.......G.......', 0.8], ['bass', 'b.......b.......', 0.84], ['fiddle', { n: '-/16 | -/8 d6/1 c6 bb5 a5 g5/4 | -/16 | -/8 c6/1 bb5 a5 g5 f5/4 | -/16 | -/8 bb5/1 a5 g5 f5 eb5/4 | -/16 | d5/1 fs5 a5 d6 a5 fs5 d5 fs5 a5 d6 fs6 d6 a5/4' }, 0.8]] },
    A2: { ch: 'Gm F Eb Bb Gm F Cm D', tr: [['reed', { n: 'd5/2 g5 bb5/4 a5/2 g5 d5/4 | c5/2 f5 a5/4 g5/2 f5 c5/4 | bb4/2 eb5 g5/4 bb5/2 g5 eb5/4 | d5/2 f5 bb5/8 -/4 | d5/2 g5 bb5/4 d6/2 bb5 g5/4 | c6/2 a5 f5/4 a5/2 f5 c5/4 | eb5/2 g5 c6/4 bb5/2 a5 g5/4 | fs5/2 a5 d6/8 -/4' }, 0.86], ['horn', { n: 'g4/16 | f4 | eb4 | d4 | g4 | a4 | c5 | d5/12 -/4' }, 0.84], ['stab', '0.0.0.0.0.0.0.0.', 0.32], ['bass', 'bb.bb.b.bb.bb.f.', 0.95], ['drum', 'K.K.S...K.K.S...', 0.86], ['drum', 'HHHHHHHHHHHHHHHH', 0.22]] },
  } },
  // the final. Two tunes that have known each other for a long time: hers goes up where yours comes down
  kfinal: { key: 'D major', step: 0.11, bar: 16, wet: 0.32, form: 'I A B C D', loop: 1, sec: {
    I: { ch: 'D5 D5 G A', tr: [['bell', { n: 'a5/1 a5 a5 d6/5 -/8 | a5/1 a5 a5 d6/5 fs6/8 | g6/8 fs6 | e6/12 -/4' }, 0.6], ['drum', { p: 'K.......K.......', from: 0.4, to: 1 }, 0.8], ['bass', 'b...............', 0.8]] },
    A: { ch: 'D Bm G A D Bm G A', tr: [['fiddle', { n: 'a5/1 a5 a5 d6/5 fs6/4 e6 | d6/3 cs6/1 b5/4 fs5/8 | g5/1 g5 g5 b5/5 d6/4 b5 | a5/12 -/4 | a5/1 a5 a5 d6/5 fs6/4 a6 | g6/3 fs6/1 e6/4 d6/8 | b5/4 d6 g6/2 fs6 e6/4 | cs6/4 e6 a5/8' }, 1.1], ['stab', '0.0.0.0.0.0.0.0.', 0.3], ['bass', 'b..b..b.b..b..f.', 0.95], ['drum', 'K..K..K.S..K..S.', 0.84], ['drum', 'N.NNN.NNN.NNN.NN', 0.24]] },
    B: { ch: 'G A Bm G Em A D D', tr: [['horn', { n: 'g4/1 g4 g4 d5/5 b4/4 g4 | a4/3 b4/1 cs5/4 e5/8 | d5/1 d5 d5 fs5/5 b5/4 fs5 | g5/12 -/4 | e5/1 e5 e5 g5/5 b5/4 g5 | a5/3 g5/1 e5/4 cs5/8 | d5/4 fs5 a5/8 | -/16' }, 1.2], ['bell', { n: 'd6/16 | cs6 | b5 | d6 | b5 | cs6 | d6 | -/16' }, 0.4], ['pluck', '0121012101210121', 0.44], ['bass', 'b..b..b.b..b..f.', 0.95], ['drum', 'K..K..K.S..K..S.', 0.86], ['drum', { first: 'C...............' }, 0.4]] },
    // how often? She has stopped counting. She has not stopped coming
    C: { ch: 'Bm Bm G G Em Em A A', tr: [['whistle', { n: 'fs5/8 d5 | b4/16 | g5/8 d5 | b4/16 | e5/8 g5 | b5/12 a5/4 | a5/16 | -/16' }, 0.9], ['pad', 'b', 0.9], ['pluck', '0...1...2...1...', 0.5], ['drum', { p: 'K...........K...', from: 0.3, to: 0.8 }, 0.7], ['low', '0', 0.6]] },
    D: { ch: 'D Bm G A D Bm G A', tr: [['fiddle', { n: 'a5/1 a5 a5 d6/5 fs6/4 e6 | d6/3 cs6/1 b5/4 fs5/8 | g5/1 g5 g5 b5/5 d6/4 b5 | a5/12 -/4 | a5/1 a5 a5 d6/5 fs6/4 a6 | g6/3 fs6/1 e6/4 d6/8 | b5/4 d6 g6/2 fs6 e6/4 | cs6/4 e6 a5/8' }, 1], ['horn', { n: 'd5/16 | b4/8 d5 | g4/16 | a4/8 cs5 | d5/16 | b4/8 d5 | g4 b4 | a4 e5' }, 0.96], ['bass', 'b.bb..b.b.bb..f.', 0.97], ['drum', 'K..K..K.S..K..SS', 0.88], ['drum', 'HHHHHHHHHHHHHHHH', 0.22], ['drum', { first: 'C...............' }, 0.4]] },
  } },
  // S: nothing. N: two notes, and they stay there. W: all of it, slowly, and it has an end. H: the hill breathes, and somebody breathes with it
  kwell: { key: 'G major', step: 0.26, bar: 8, wet: 0.56, form: 'S N W H', loop: 3, hold: { S: 'S', N: 'N', H: 'H' }, parts: { verse: 'S', note: 'N', whole: 'W', home: 'H' }, sec: {
    S: { step: 0.25, bar: 2, ch: 'G5', tr: [['drum', { n: 'Q', at: [0, 1.9] }, 0]] },
    N: { ch: 'G5 G5 G5 G5', tr: [['rim', { n: 'g4/32', from: 0.3, to: 1 }, 0.3], ['low', { n: 'g3/32', from: 0.2, to: 0.7 }, 0.44], ['glass', { n: '-/8 | b4/2 g5/6 | -/8 | -/8' }, 0.26]] },
    W: { ch: `${CH} G ${CH} G G`, tr: [['hum', { n: `${up(FIRST, -12)} | b3/2 g4/6 | b4/8 | g4 | c5 | a4 | b4 | g4 | c5 | b4/2 g4/6 | g4/8` }, 0.95], ['pad', 'b', 0.8], ['pluck', '0..1..2.', 0.4], ['fiddle', { n: `-/64 | ${FIRST} | ${WELL} | g5/8`, arc: 0.14 }, 0.8], ['choir', { n: `-/64 | d5/8 | e5 | c5 | d5 | d5 | e5 | fs5 | ${WELL} | g5/8` }, 0.66], ['bell', { n: `-/56 | b5/2 g6/6 | -/56 | b5/2 g6/6 | -/8` }, 0.5], ['bass', { n: '-/64 | g2/8 | c3 | a2 | d3 | g2 | c3 | d3 | g2 | g2' }, 0.7]] },
    H: { ch: 'G C Em C', tr: [['low', { n: 'g3/8 | c4 | e3 | c4', arc: 0.2 }, 0.5], ['glass', { n: `-/8 | -/8 | ${WELL} | -/8` }, 0.32], ['pluck', '0...1...', 0.36]] },
  } },
  // it has never lost, and it is afraid that it never will
  kboss: { key: 'C minor', step: 0.108, bar: 16, wet: 0.34, form: 'I A B C A2 B', loop: 1, sec: {
    I: { ch: 'C5 C5 Ab G', tr: [['horn', { n: 'g4/1 g4 g4 c5/13 | g4/1 g4 g4 eb5/13 | c5/1 c5 c5 ab5/5 g5/8 | g5/12 -/4' }, 1.2], ['low', { n: 'c3/32 | ab3/16 | g3' }, 0.94], ['drum', { p: 'G.......G.......', from: 0.6, to: 1 }, 0.95], ['drum', 'HHHHHHHHHHHHHHHH', 0.3]] },
    A: { ch: 'Cm Cm Ab G Cm Cm Fm G', tr: [['horn', { n: 'c5/3 g4/1 c5/4 eb5/2 d5 c5/4 | g5/3 eb5/1 c5/4 g4/8 | ab4/3 c5/1 eb5/4 ab5/2 g5 f5/4 | g5/8 d5 | c5/3 g4/1 c5/4 eb5/2 g5 c6/4 | bb5/3 ab5/1 g5/4 eb5/8 | f5/2 ab5 c6/4 ab5/2 f5 c5/4 | b4/4 d5 g5/8' }, 1.3], ['choir', { n: '-/16 | g5/12 -/4 | -/16 | b4/12 -/4 | -/16 | eb5/12 -/4 | -/16 | d5/12 -/4' }, 0.9], ['bass', 'bbb.b.bbb.b.bbf.', 0.98], ['drum', 'G...K..KG...K.K.', 0.88], ['drum', 'S...S...S...S.SS', 0.34], ['drum', 'A.......A.......', 0.14]] },
    B: { ch: 'Eb Bb Cm Ab Eb Bb Fm G', tr: [['fiddle', { n: 'g5/1 g5 g5 bb5/5 eb6/4 bb5 | f5/3 g5/1 f5/4 d5/8 | eb5/1 eb5 eb5 g5/5 c6/4 g5 | ab5/12 -/4 | g5/1 g5 g5 bb5/5 eb6/4 g6 | f6/3 eb6/1 d6/4 bb5/8 | c6/4 ab5 f5/2 ab5 c6/4 | b5/4 d6 g5/8' }, 1.1], ['horn', { n: 'eb5/16 | d5 | c5 | c5 | eb5 | d5 | c5 | b4' }, 0.84], ['bass', 'b..b..b.b..b..f.', 1], ['drum', 'K..K..K.K..K..K.', 0.88], ['drum', 'S...S...S...S...', 0.42], ['drum', { first: 'C...............' }, 0.42]] },
    // sniff. Sniff. What IS that?
    C: { ch: 'C5 C5 Ab Ab F5 F5 G G', tr: [['low', { n: 'c3/32 | ab3 | f3 | g3', arc: 0.15 }, 1], ['reed', { n: '-/8 g4/1 g4 g4 c5/5 | -/16 | -/8 ab4/1 ab4 ab4 c5/5 | -/16 | -/8 c5/1 c5 c5 f5/5 | -/16 | b4/8 d5 | g5/16' }, 0.8], ['drum', 'G.......G.......', 0.8], ['drum', { p: 'HHHHHHHHHHHHHHHH', from: 0.05, to: 0.8 }, 0.36], ['glass', { n: '-/12 g6/4 | -/16 | -/12 eb6/4 | -/16 | -/12 c6/4 | -/16 | -/12 d6/4 | -/16' }, 0.3]] },
    A2: { ch: 'Dm Dm Bb A Dm Dm Gm A', tr: [['horn', { n: up('c5/3 g4/1 c5/4 eb5/2 d5 c5/4 | g5/3 eb5/1 c5/4 g4/8 | ab4/3 c5/1 eb5/4 ab5/2 g5 f5/4 | g5/8 d5 | c5/3 g4/1 c5/4 eb5/2 g5 c6/4 | bb5/3 ab5/1 g5/4 eb5/8 | f5/2 ab5 c6/4 ab5/2 f5 c5/4 | b4/4 d5 g5/8', 2) }, 1.26], ['fiddle', { n: 'd6/16 | f6 | bb5 | cs6 | d6 | f6 | g5 | cs6' }, 0.7], ['bass', 'bbb.b.bbb.b.bbf.', 1], ['drum', 'G...K..KG...K.K.', 0.9], ['drum', 'HHHHHHHHHHHHHHHH', 0.26], ['drum', 'S...S...S...S.SS', 0.36]] },
  } },
  // everybody's story goes home. And then the moon goes out
  kend: { key: 'G major', step: 0.2, bar: 8, wet: 0.52, form: 'A B M', sec: {
    A: { ch: `${CH} G`, tr: [['whistle', { n: `${FIRST} | ${WELL}`, arc: 0.1 }, 0.7], ['bell', { n: `${up(FIRST, 12)} | b5/2 g6/6` }, 0.4], ['pluck', '0.1.2.1.', 0.5], ['low', '0.......', 0.6]] },
    B: { ch: `${CUPSCH} ${CH} G G`, tr: [['reed', { n: `${CUPS} | ${FIRST} | ${WELL} | g5/8`, arc: 0.1 }, 0.96], ['hum', { n: `d5/8 | c5 | b4 | a4 | g4 | g4 | c5 | d5 | d5 | e5 | c5 | d5 | d5 | e5 | fs5 | ${WELL} | g5/8` }, 0.9], ['bell', { n: `-/120 | b5/2 g6/6 | -/8` }, 0.4], ['bass', 'b...f...', 0.8], ['drum', 'K.......', 0.5], ['drum', { first: 'C.......' }, 0.4]] },
    // "All of them?" "There is one left, sir"
    M: { ch: 'A5 A5 F Dm Am Dm E5 E5', tr: [['glass', { n: '-/4 e5/3 f5/1 | g5/4 -/4 | -/8 | -/4 f5 | e5/8 | -/8 | b4/2 g4/6 | -/8' }, 0.66], ['low', { n: 'a3/16 | f3/8 | d3 | a3 | d3 | e3/16', arc: 0.2 }, 0.78], ['clarinet', { n: '-/32 | c5/6 b4/2 | a4/8 | gs4/7 -/1 | -/8' }, 0.46], ['air', 'b', 0.42]] },
  } },
};

/* ------------------------------------------------------------------ sounds */
/** Hands: n of them over s seconds, thickest at `mid`. */
const hands = (k, d, s, n, v, mid = 0.3) => { for (let i = 0; i < n; i++) { const u = Math.pow(Math.random(), 0.8), q = u < mid ? u / mid : (1 - u) / (1 - mid); k.noise(d + u * s, { dur: R(0.03, 0.055), f: R(900, 2300), vol: v * R(0.35, 1) * Math.max(0.12, q), q: R(0.7, 1.6), a: 0.002 }); } };
/** A great many people on one vowel: from f1 to f2 (what the mouth does), over s seconds. */
const crowd = (k, d, s, v, f1 = 620, f2 = 900, more = {}) => { k.noise(d, { dur: s, f: f1, f2, vol: v, q: 1.3, a: s * 0.22, trem: [R(6, 9), 0.25], ...more }); k.noise(d, { dur: s, f: f1 * 2.3, f2: f2 * 2.2, vol: v * 0.4, q: 1.6, a: s * 0.3 }); for (let i = 0; i < 5; i++) { const f = pick([165, 196, 247, 294, 330, 392, 440]) * R(0.97, 1.03); k.tone(d + R(0, 0.12) * s, { pts: [[0, f * 0.92], [s * 0.3, f * 1.12], [s * 0.85, f * 0.95]], dur: s * R(0.7, 0.9), type: 'sawtooth', lp: f2 * 1.8, vol: v * 0.09, a: s * 0.16, trem: [R(5, 7), 0.3] }); } };
/** A gold cup, being put down on another one. m: how small. */
const cup = (k, d, v, m = 84) => { k.bell(d, m, v); k.bell(d + 0.004, m + 7.4, v * 0.5, 'glass'); k.drum(d, 'A', v * 0.12, R(1.1, 1.5)); };
const deep = (k, d, s, v, f = 46) => { k.noise(d, { dur: s, type: 'lowpass', f: 170, f2: 70, vol: v, a: s * 0.3, trem: [R(9, 13), 0.45] }); k.tone(d, { pts: [[0, f], [s * 0.4, f * 1.18], [s, f * 0.85]], dur: s, type: 'triangle', vol: v * 0.6, a: s * 0.25, trem: [R(6, 9), 0.4] }); };
const paw = (k, d, v) => { k.noise(d, { dur: 0.34, type: 'lowpass', f: 260, f2: 80, vol: v, a: 0.025 }); k.tone(d, { f: 62, f2: 38, dur: 0.3, vol: v * 0.7, a: 0.015 }); k.noise(d + 0.03, { dur: 0.14, f: 1500, f2: 900, vol: v * 0.1, q: 0.7, a: 0.02 }); };
/** Two notes, said and not sung: up a sixth. */
const well = (k, d, f, v, type = 'triangle') => { voice(k, d, { pts: [[0, f * 0.96], [0.05, f], [0.2, f * 1.02]], dur: 0.22, type, form: [[420, 620], [900, 1700], 2500], vol: v, a: 0.03, body: 0.7 }); voice(k, d + 0.26, { pts: [[0, f * 1.24], [0.08, f * 1.5], [0.42, f * 1.12]], dur: 0.5, type, form: [[640, 480], [1150, 900], 2500], vol: v * 1.1, a: 0.03, body: 0.8 }); };
export const SFX9 = {
  // ---- the crowd
  cheer9: (k) => { crowd(k, 0, 1.6, 0.34, 640, 980); hands(k, 0.12, 2, 60, 0.11); },
  cheer_big: (k) => { k.till(5); deep(k, 0, 3, 0.3); crowd(k, 0, 3, 0.5, 600, 1080); crowd(k, 0.5, 3, 0.36, 760, 900); hands(k, 0.2, 4, 150, 0.13, 0.35); [79, 83, 86, 91].forEach((m, i) => k.bell(0.3 + i * 0.13, m, 0.16)); },
  ooh9: (k) => { crowd(k, 0, 1.5, 0.36, 420, 300); },
  gasp9: (k) => { k.noise(0, { dur: 0.5, f: 900, f2: 2300, vol: 0.3, q: 0.9, a: 0.34 }); k.noise(0.05, { dur: 0.42, f: 1700, f2: 3400, vol: 0.12, q: 1.1, a: 0.3 }); },
  /** n people, and one of them began. */
  clap9: (k) => { const n = clamp(k.n || 12, 1, 40); for (let i = 0; i < n * 3; i++) k.noise(R(0, 0.08) + Math.floor(i / n) * 0.36 + (i % n ? 0.02 : 0), { dur: 0.05, f: R(900, 1900), vol: 0.26 / Math.sqrt(n), q: 1, a: 0.002 }); },
  bow9: (k) => { k.noise(0, { dur: 0.5, f: 500, f2: 900, vol: 0.18, q: 0.7, a: 0.2 }); k.noise(0.5, { dur: 0.4, f: 900, f2: 480, vol: 0.14, q: 0.7, a: 0.12 }); for (let i = 0; i < 5; i++) k.tone(0.1 + i * 0.07, { f: R(90, 130), dur: 0.1, type: 'sawtooth', lp: 700, vol: 0.02, a: 0.02, trem: [18, 0.8, 'square'] }); },
  wave9: (k) => { k.till(3); k.noise(0, { dur: 2.4, f: 480, f2: 1300, f3: 520, vol: 0.4, q: 1, a: 1 }); hands(k, 0.6, 1.4, 50, 0.08, 0.5); },
  // ---- games
  fanfare9: (k) => { const v = 0.12, t = (d, m, s) => [1, 1.5].forEach((q, i) => k.tone(d, { f: hz(m) * q * 0.985, f2: hz(m) * q, dur: s, type: 'sawtooth', lp: 2600, vol: v / (1 + i), a: 0.014, hold: s * 0.6 })); [[0, 74, 0.1], [0.12, 74, 0.1], [0.24, 74, 0.1], [0.36, 79, 0.42], [0.84, 83, 0.9]].forEach((q) => t(...q)); k.drum(0.36, 'H', 0.5); k.drum(0.84, 'C', 0.34); },
  drumroll9: (k) => { k.till(2.4); for (let i = 0; i < 44; i++) k.drum(i * 0.045, 'H', 0.12 + i * 0.011, 1); k.drum(2.02, 'C', 0.44); k.drum(2.02, 'K', 0.8); },
  hat_draw: (k) => { for (let i = 0; i < 5; i++) k.noise(i * 0.09, { dur: 0.09, f: 1700 + (i % 2) * 600, f2: 1300, vol: 0.14, q: 0.9, a: 0.02 }); k.noise(0.56, { dur: 0.16, f: 2400, f2: 3800, vol: 0.16, q: 1.1, a: 0.03 }); k.bell(0.72, 86, 0.24); },
  board_flip: (k) => { [0, 0.07, 0.13].forEach((d, i) => { k.drum(d, 'W', 0.5 - i * 0.1, 1.2 + i * 0.1); k.noise(d, { dur: 0.05, f: 900, vol: 0.12, q: 0.8, a: 0.004 }); }); },
  /** FIRST, in gold, on whatever it was. */
  first_stamp: (k) => { k.drum(0, 'P', 1, 0.8); k.drum(0, 'O', 0.5, 1); [79, 83, 86].forEach((m, i) => k.bell(0.05 + i * 0.05, m, 0.26)); },
  /** You had something else on the tip of your tongue. */
  sun_eyes: (k) => { k.noise(0, { dur: 0.5, type: 'highpass', f: 5200, vol: 0.05, a: 0.2 }); [95, 91, 88, 83].forEach((m, i) => k.bell(i * 0.05, m, 0.16, 'glass')); k.tone(0.24, { f: 392, f2: 330, dur: 0.24, type: 'triangle', vol: 0.09, a: 0.03 }); },
  race_gun: (k) => { k.drum(0, 'G', 0.9, 1.4); k.noise(0, { dur: 0.24, f: 2600, f2: 700, vol: 0.5, q: 0.5, a: 0.001 }); crowd(k, 0.15, 1.1, 0.24); },
  tape9: (k) => { k.noise(0, { dur: 0.2, f: 1100, f2: 3000, vol: 0.3, q: 1, a: 0.03 }); k.tone(0.1, { f: 900, f2: 1500, dur: 0.08, vol: 0.1, a: 0.002 }); hands(k, 0.2, 1.2, 40, 0.1); },
  // ---- cups
  cup9: (k) => { const m = 79 + [0, 2, 4, 7, 9, 12][clamp(Math.floor(k.n || 0), 0, 5)]; cup(k, 0, 0.5, m); cup(k, 0.13, 0.2, m); },
  cup_pile: (k) => { for (let i = 0, d = 0; i < 15; i++) { cup(k, d, R(0.14, 0.4), pick([76, 79, 81, 83, 86, 88, 91])); d += R(0.03, 0.12); } k.noise(0, { dur: 1.1, f: 3200, f2: 1800, vol: 0.1, q: 0.8, a: 0.1, trem: [21, 0.7] }); },
  /** One, from the very top, and it takes its time. */
  cup_roll: (k) => { k.till(4); for (let i = 0, d = 0; i < 12; i++) { cup(k, d, 0.36 * (1 - i * 0.06), 81 + (i % 3) * 2 - i * 0.3); d += 0.34 - i * 0.017; } k.bell(3.3, 74, 0.2); },
  medal9: (k) => { [0, 0.07, 0.17].forEach((d, i) => { k.tone(d, { f: 2400 + i * 240, dur: 0.3, vol: 0.06, a: 0.001 }); k.bell(d, 90 + i * 2, 0.16, 'glass'); }); },
  // ---- the hill
  rumble9: (k) => { k.till(3.4); deep(k, 0, 3, 0.6); for (let i = 0; i < 9; i++) k.drum(0.4 + i * 0.22 + R(0, 0.1), 'W', 0.08, R(0.6, 0.9)); },
  /** What it really is, if you put your ear to it. In; and a long time; and out. */
  snore9: (k) => { k.till(5.4); k.noise(0, { dur: 1.7, type: 'lowpass', f: 220, f2: 420, vol: 0.6, a: 0.6, trem: [23, 0.9, 'square'] }); k.tone(0, { pts: [[0, 44], [1.5, 58]], dur: 1.7, type: 'sawtooth', lp: 260, vol: 0.2, a: 0.5, trem: [23, 0.8, 'square'] }); k.noise(2.5, { dur: 2.3, type: 'lowpass', f: 480, f2: 150, vol: 0.5, a: 0.4 }); k.tone(2.6, { pts: [[0, 330], [0.6, 290], [1.8, 180]], dur: 1.9, vol: 0.03, a: 0.4 }); },
  vent9: (k) => { k.noise(0, { dur: 0.9, f: 700, f2: 2600, vol: 0.44, q: 0.6, a: 0.06 }); k.noise(0.05, { dur: 0.7, type: 'highpass', f: 3000, vol: 0.12, a: 0.05 }); k.tone(0, { pts: [[0, 130], [0.2, 330], [0.6, 520]], dur: 0.7, vol: 0.14, a: 0.03 }); for (let i = 0; i < 7; i++) k.drum(0.4 + i * 0.09, 'Y', 0.2 - i * 0.02, R(0.9, 1.4)); },
  lantern9: (k) => { k.noise(0, { dur: 0.12, type: 'highpass', f: 2600, vol: 0.12, a: 0.01 }); k.bell(0.08, 83, 0.28); k.bell(0.16, 90, 0.16, 'glass'); },
  gate9: (k) => { for (let i = 0; i < 7; i++) k.drum(i * 0.1, 'W', 0.4, 0.7 + (i % 2) * 0.08); k.tone(0, { pts: [[0, 70], [0.4, 98], [0.8, 80]], dur: 0.85, type: 'sawtooth', lp: 520, vol: 0.18, a: 0.08, trem: [16, 0.8, 'square'] }); k.drum(0.84, 'O', 0.9, 0.6); k.drum(0.84, 'A', 0.12, 0.6); },
  lava_turn: (k) => { k.till(2.6); k.noise(0, { dur: 2.2, type: 'lowpass', f: 320, f2: 150, vol: 0.7, a: 0.4, trem: [3.3, 0.5] }); for (let i = 0; i < 9; i++) k.tone(0.2 + i * 0.2 + R(0, 0.1), { pts: [[0, R(70, 110)], [0.1, R(130, 190)]], dur: 0.13, vol: 0.2, a: 0.03 }); k.crackle(0.2, 16, 1.8, 0.1, 900, 2600); },
  lava_cool: (k) => { k.till(3); k.noise(0, { dur: 2.2, type: 'highpass', f: 2600, f2: 1500, vol: 0.5, a: 0.03 }); k.noise(0, { dur: 1.6, f: 1400, f2: 500, vol: 0.4, q: 0.6, a: 0.02 }); k.crackle(0.6, 26, 1.8, 0.24, 1500, 5200); k.bell(1.7, 62, 0.2); },
  /** It only ever nearly catches. */
  bowl_out: (k) => { k.noise(0, { dur: 0.6, type: 'lowpass', f: 700, f2: 1500, vol: 0.4, a: 0.2 }); k.crackle(0.1, 8, 0.5, 0.12, 1200, 3600); k.noise(0.6, { dur: 0.7, type: 'highpass', f: 2200, f2: 1200, vol: 0.12, a: 0.05 }); k.tone(0.6, { f: 220, f2: 130, dur: 0.5, vol: 0.12, a: 0.04 }); },
  blow9: (k) => { k.till(8); deep(k, 0, 2.2, 0.8, 38); k.drum(1.9, 'G', 1, 0.5); k.drum(1.9, 'K', 1, 0.5); k.noise(1.9, { dur: 4.6, type: 'lowpass', f: 3000, f2: 200, vol: 0.95, a: 0.02 }); k.noise(2.1, { dur: 4, f: 1500, f2: 3800, vol: 0.24, q: 0.6, a: 1 }); for (let i = 0; i < 34; i++) k.bell(2.4 + i * 0.13, pick([79, 81, 83, 86, 88, 91, 93]), 0.12 + 0.12 * Math.sin(i / 34 * 3.1), i % 2 ? 'glass' : undefined); },
  // ---- Evenso
  heap_move: (k) => { k.till(3); deep(k, 0, 1.6, 0.4, 40); for (let i = 0; i < 26; i++) k.drum(R(0, 1.9), pick(['W', 'Q', 'O']), R(0.08, 0.3), R(0.6, 1.3)); k.noise(0.3, { dur: 1.8, f: 600, f2: 1200, vol: 0.2, q: 0.5, a: 0.5, trem: [13, 0.6] }); },
  /** A thousand years of ash, off him. You know this sound: only it is as big as a barn. */
  dog_shake: (k) => { k.till(2.6); for (let i = 0; i < 17; i++) { const d = i * 0.085 * (1 + i * 0.02), v = 0.4 * Math.sin((i + 1) / 18 * 3.14); k.noise(d, { dur: 0.09, type: 'lowpass', f: 600 + (i % 2) * 300, f2: 260, vol: v, a: 0.02 }); k.noise(d + 0.02, { dur: 0.06, f: 1700, vol: v * 0.3, q: 0.8, a: 0.01 }); } k.noise(0.4, { dur: 2, type: 'highpass', f: 2400, vol: 0.08, a: 0.6 }); },
  dog_step: (k) => paw(k, 0, 0.7),
  /** He lies down, all of him; and then he breathes out. */
  dog_down: (k) => { k.till(4); paw(k, 0, 0.5); paw(k, 0.3, 0.6); k.noise(0.7, { dur: 0.7, type: 'lowpass', f: 300, f2: 90, vol: 0.9, a: 0.12 }); k.tone(0.8, { f: 58, f2: 34, dur: 0.5, vol: 0.6, a: 0.04 }); k.noise(1.6, { dur: 1.5, type: 'lowpass', f: 700, f2: 260, vol: 0.3, a: 0.35 }); voice(k, 1.7, { pts: [[0, 110], [0.3, 123], [1.1, 82]], dur: 1.2, type: 'triangle', form: [[420, 300], 820], vol: 0.34, a: 0.2, breath: 0.6 }); },
  dog_tail: (k) => { [0, 0.42, 0.8].forEach((d) => { k.noise(d, { dur: 0.16, type: 'lowpass', f: 420, f2: 140, vol: 0.6, a: 0.01 }); k.tone(d, { f: 78, f2: 52, dur: 0.14, vol: 0.4, a: 0.006 }); }); },
  dog_sigh: (k) => { k.noise(0, { dur: 1.4, type: 'lowpass', f: 760, f2: 240, vol: 0.4, a: 0.3 }); voice(k, 0.1, { pts: [[0, 130], [0.25, 147], [0.9, 98]], dur: 1, type: 'triangle', form: [[400, 300], 800], vol: 0.3, a: 0.15, breath: 0.6 }); },
  // ---- Champyre
  eye_open: (k) => { k.till(3.6); k.drum(0, 'A', 0.1, 0.4); k.tone(0, { pts: [[0, 52], [1.2, 70], [2.6, 48]], dur: 2.8, type: 'sawtooth', lp: 240, vol: 0.3, a: 0.6, trem: [11, 0.5] }); k.noise(0.2, { dur: 0.5, f: 700, f2: 1500, vol: 0.12, q: 2, a: 0.1 }); k.bell(0.9, 45, 0.3); },
  sniff9: (k) => { [0, 0.34, 0.6].forEach((d, i) => k.noise(d, { dur: i === 2 ? 0.7 : 0.2, f: 500, f2: 1500 + i * 300, vol: 0.4, q: 0.8, a: i === 2 ? 0.4 : 0.1 })); },
  plate_off: (k) => { const q = clamp(k.n || 0, 0, 12); k.drum(0, 'O', 1, 0.62 + q * 0.02); k.drum(0, 'A', 0.24, 0.5); k.crackle(0, 14, 0.4, 0.2, 900, 3600); k.bell(0.02, 43 + q, 0.5); k.drum(0.5, 'G', 0.6, 0.8); k.drum(0.62, 'W', 0.4, 0.7); },
  /** It has been in there for a thousand years. It comes out quite easily. */
  rung_five: (k) => { k.till(3); k.tone(0, { pts: [[0, 110], [0.5, 165], [0.9, 130]], dur: 0.95, type: 'sawtooth', lp: 700, vol: 0.18, a: 0.2, trem: [15, 0.85, 'square'] }); k.drum(0.96, 'Q', 0.8, 0.8); k.drum(1.4, 'W', 0.7, 0.95); k.bell(1.4, 91, 0.3, 'glass'); k.drum(1.62, 'W', 0.3, 1.05); },
  /** "Oh. That's NICE." */
  oh9: (k) => { voice(k, 0, { pts: [[0, 82], [0.3, 98], [1.1, 65]], dur: 1.2, form: [[460, 340], [840, 700], 2100], vol: 0.8, a: 0.12, breath: 0.4, body: 0.9 }); deep(k, 0.1, 1.3, 0.16); },
  // ---- the end
  stories_up: (k) => { k.till(9); k.noise(0, { dur: 7, f: 600, f2: 2600, f3: 1200, vol: 0.2, q: 0.5, a: 2.4 }); for (let i = 0; i < 64; i++) { const d = 0.2 + i * 0.11, m = [67, 71, 74, 79, 83, 86, 91][(i * 3) % 7]; k.bell(d, m, 0.09 + 0.08 * Math.sin(i / 64 * 3.1), i % 3 ? 'glass' : undefined); } whisper(k.e, k.o, k.t + 1, 26, 0.12); whisper(k.e, k.o, k.t + 3.4, 26, 0.1); },
  /** It does not make a sound. All the other things stop. */
  moon_out: (k) => { k.till(4); k.tone(0, { pts: [[0, 523], [1.6, 494], [3, 392]], dur: 3.2, vol: 0.07, a: 0.8 }); k.noise(0, { dur: 2.6, type: 'lowpass', f: 900, f2: 90, vol: 0.2, a: 1.4 }); },
  drawer9: (k) => { k.tone(0, { pts: [[0, 98], [0.5, 123]], dur: 0.6, type: 'sawtooth', lp: 600, vol: 0.12, a: 0.1, trem: [17, 0.85, 'square'] }); k.drum(0.62, 'W', 0.5, 0.8); k.drum(1.3, 'W', 0.5, 0.95); k.bell(1.3, 90, 0.16, 'glass'); },
  // ---- people
  /** She says it. Nobody has heard that for years. */
  well_done: (k) => { k.till(5); well(k, 0.02, hz(59), 0.7); k.e.hum(k.o, k.t + 0.3, 67, 3, 1.1, null); k.tone(0.3, { f: hz(67), dur: 3.6, type: 'triangle', vol: 0.06, a: 0.2, hold: 1.2, trem: [6, 0.2] }); k.bell(0.02, 71, 0.16, 'glass'); k.bell(0.28, 79, 0.24, 'glass'); },
  /** The next one says it, and the next one. n: how many there are by now. */
  well_all: (k) => { const n = clamp(Math.floor(k.n || 0), 0, 13), F = [247, 196, 131, 165, 220, 294, 147, 262, 175, 208, 123, 233, 185]; for (let i = Math.max(0, n - 3); i <= n; i++) well(k, (i - Math.max(0, n - 3)) * 0.03, F[i % 13], i === n ? 0.6 : 0.22, i % 3 ? 'triangle' : 'sawtooth'); k.bell(0.28, 67 + [0, 4, 7, 12][n % 4], 0.2); },
  soup9: (k) => { k.noise(0, { dur: 0.3, type: 'lowpass', f: 700, f2: 400, vol: 0.24, a: 0.06, trem: [12, 0.6] }); k.drum(0.32, 'W', 0.3, 1.5); k.bell(0.33, 88, 0.14); k.noise(0.5, { dur: 0.5, f: 1100, f2: 1700, vol: 0.05, q: 1, a: 0.2 }); },
  bath9: (k) => { k.noise(0, { dur: 0.6, type: 'lowpass', f: 1200, f2: 400, vol: 0.4, a: 0.03 }); for (let i = 0; i < 7; i++) k.drum(0.15 + i * 0.09, 'Y', 0.24 - i * 0.025, R(0.7, 1.2)); voice(k, 0.5, { pts: [[0, 220], [0.2, 247], [0.8, 165]], dur: 0.85, type: 'triangle', form: [[700, 560], 1100], vol: 0.3, a: 0.1, breath: 0.4 }); },
  hoof_shoe: (k) => { [0, 0.3].forEach((d) => { k.bell(d, 76, 0.36); k.drum(d, 'A', 0.12, 1.3); }); k.drum(0.62, 'O', 0.5, 1.2); },
};
export const GAIN9 = { cheer9: 0.9, cheer_big: 0.8, ooh9: 0.95, clap9: 1.4, bow9: 1.6, board_flip: 1.4, first_stamp: 0.85, sun_eyes: 1.2, medal9: 1.5, lantern9: 1.3, dog_step: 1, dog_tail: 1, drawer9: 1.6, soup9: 1.5, hat_draw: 1.4, snore9: 0.9 };
export const ALIAS9 = { crowd: 'cheer9', cup: 'cup9', cups: 'cup_pile', fanfare: 'fanfare9', drumroll: 'drumroll9', rumble: 'rumble9', snore: 'snore9', vent: 'vent9', bow: 'bow9', well: 'well_done', ooh: 'ooh9', gasp: 'gasp9' };
/** Everyday words that mean something else here. */
export const HERE9 = { geyser: 'vent9' };

/* ------------------------------------------------------------------ cries */
export const CRIES9 = {
  pumouse(k) { // breathes in, and in; and squeaks because it has gone up
    k.noise(0, { dur: 0.4, f: 1400, f2: 3000, vol: 0.2, q: 1.4, a: 0.3 }); [0.44, 0.56].forEach((d, i) => voice(k, d, { pts: [[0, 1300 + i * 200], [0.05, 1750 + i * 250], [0.12, 1400]], dur: 0.13, type: 'triangle', form: [2100, 3200], vol: 0.6, a: 0.01, body: 0.5 })); k.drum(0.9, 'W', 0.24, 1.5); },
  enormouse(k) { // the same squeak, three floors lower, and four stones knock together
    k.noise(0, { dur: 0.7, type: 'lowpass', f: 500, f2: 1300, vol: 0.4, a: 0.5 }); voice(k, 0.74, { pts: [[0, 294], [0.12, 440], [0.7, 330]], dur: 0.75, type: 'triangle', form: [[700, 1000], 1900], vol: 0.8, a: 0.04, trem: [11, 0.35], body: 0.8 }); [1.4, 1.52, 1.62].forEach((d) => k.drum(d, 'W', 0.4, R(0.7, 0.9))); },
  tantrumpet(k) { // it was OUT
    [[0, 0.09, 466], [0.13, 0.09, 466], [0.28, 0.75, 622]].forEach(([d, s, f]) => k.tone(d, { pts: [[0, f * 0.94], [s * 0.2, f], [s * 0.8, f * 1.03], [s, f * 0.86]], dur: s + 0.03, type: 'sawtooth', lp: 3000, vol: 0.2, a: 0.012, trem: [27, 0.4] })); voice(k, 0.32, { pts: [[0, 520], [0.3, 640], [0.7, 440]], dur: 0.72, form: [[800, 1000], 1700], vol: 0.36, a: 0.05, trem: [19, 0.5] }); [1.1, 1.22].forEach((d) => k.drum(d, 'O', 0.6, 1)); },
  equaniphant(k) { // one note, for as long as it takes; and the lid of the kettle
    k.tone(0, { pts: [[0, 96], [0.3, 98], [1.9, 97]], dur: 2.1, type: 'sawtooth', lp: 760, vol: 0.26, a: 0.35, hold: 1 }); k.tone(0, { f: 147, dur: 2, type: 'triangle', vol: 0.12, a: 0.4, hold: 0.9 }); [1.9, 1.97, 2.03].forEach((d) => k.bell(d, 88, 0.12)); },
  applaudillo(k) { for (let i = 0; i < 9; i++) k.noise(i * 0.09 + (i > 4 ? 0.05 : 0), { dur: 0.05, f: R(1200, 1700), vol: 0.5, q: 1, a: 0.002 }); voice(k, 0.3, { pts: [[0, 660], [0.08, 880], [0.28, 720]], dur: 0.3, type: 'triangle', form: [[800, 1100], 2300], vol: 0.5, a: 0.02 }); }, // clap clap clap, for you
  ovadillo(k) { for (let r2 = 0; r2 < 3; r2++) for (let i = 0; i < 7; i++) k.noise(r2 * 0.16 + i * 0.13, { dur: 0.06, f: R(700, 1200) + r2 * 200, vol: 0.42, q: 0.9, a: 0.002 }); voice(k, 0.9, { pts: [[0, 165], [0.3, 247], [0.9, 196]], dur: 0.95, form: [[560, 780], [1100, 1400], 2500], vol: 0.76, a: 0.08, trem: [9, 0.35] }); }, // the wave goes round
  marathorn(k) { for (let i = 0; i < 8; i++) k.drum(i * 0.075 + (i % 4 === 3 ? 0.03 : 0), 'W', 0.34, 1 + (i % 2) * 0.1); voice(k, 0.62, { pts: [[0, 262], [0.12, 392], [0.6, 330]], dur: 0.62, type: 'triangle', form: [[640, 860], 1500, 2500], vol: 0.76, a: 0.04, trem: [15, 0.4], body: 0.7 }); }, // hooves, and not even out of breath
  confyeti(k) { k.tone(0, { pts: [[0, 330], [0.1, 660], [0.5, 700]], dur: 0.55, type: 'square', lp: 2200, vol: 0.12, a: 0.03, trem: [33, 0.5] }); k.noise(0.5, { dur: 0.7, f: 2600, f2: 1500, vol: 0.2, q: 0.8, a: 0.05, trem: [17, 0.6] }); voice(k, 0.72, { pts: [[0, 165], [0.16, 247], [0.5, 175]], dur: 0.55, form: [[380, 640], 1100], vol: 0.8, a: 0.05, body: 0.8 }); }, // a paper horn; paper; and "oh! hello"
  roarsette(k) { for (let i = 0; i < 9; i++) k.tone(i * 0.035, { f: 2300 + (i * 470) % 1400, dur: 0.2, vol: 0.06, a: 0.001 }); voice(k, 0.24, { pts: [[0, 131], [0.2, 220], [0.8, 165], [1.2, 104]], dur: 1.25, form: [[620, 900], [1200, 1600], 2600], vol: 0.95, a: 0.06, trem: [31, 0.55], breath: 0.35 }); k.crackle(0.9, 9, 0.4, 0.2, 2500, 6500); }, // she shakes them, and roars, and there are sparks
  geyserene(k) { k.noise(0, { dur: 0.5, type: 'lowpass', f: 300, f2: 700, vol: 0.24, a: 0.3, trem: [9, 0.6] }); [[0.4, 587, 0.3], [0.78, 440, 0.55]].forEach(([d, f, s]) => voice(k, d, { pts: [[0, f * 0.95], [s * 0.4, f], [s, f * 0.94]], dur: s, type: 'triangle', form: [900, 1700], vol: 0.6, a: 0.06, body: 0.8 })); k.noise(1.2, { dur: 0.9, f: 900, f2: 3200, vol: 0.3, q: 0.6, a: 0.1 }); }, // it is quite calm; and then it goes off
  smithereen(k) { [0, 0.24, 0.44].forEach((d, i) => { k.bell(d, 76 + i * 3, 0.44); k.drum(d, 'A', 0.24, 1.1); }); for (let i = 0; i < 10; i++) k.bell(0.62 + i * 0.05, pick([88, 91, 93, 96, 98]), 0.16, 'glass'); k.tone(1.1, { pts: [[0, 196], [0.5, 220]], dur: 0.55, type: 'triangle', vol: 0.12, a: 0.1, trem: [7, 0.3] }); }, // tap, tap, tap; it all falls down; and it hums
  scorecrow(k) { [0, 0.09].forEach((d) => k.drum(d, 'W', 0.5, 1.2)); [0.24, 0.5, 0.74].forEach((d, i) => voice(k, d, { pts: [[0, 460 - i * 20], [0.05, 560], [0.18, 380]], dur: 0.2, form: [[900, 1200], 1900, 2900], vol: 0.72, a: 0.012, trem: [44, 0.6], breath: 0.3 })); k.noise(1, { dur: 0.16, f: 2600, vol: 0.12, q: 1.2, a: 0.03 }); }, // flip, flip. Three-nil. Written down
  volcanoe(k) { k.noise(0, { dur: 0.8, type: 'lowpass', f: 260, f2: 140, vol: 0.5, a: 0.2, trem: [5, 0.6] }); [0.3, 0.52].forEach((d) => k.tone(d, { pts: [[0, 82], [0.1, 165]], dur: 0.13, vol: 0.34, a: 0.03 })); voice(k, 0.74, { pts: [[0, 175], [0.16, 262], [0.6, 220], [0.9, 233]], dur: 0.95, type: 'triangle', form: [[480, 700], 1100, 2200], vol: 0.84, a: 0.06, trem: [7, 0.25], body: 0.9 }); }, // blub, blub: get in!
  champyre(k) { deep(k, 0, 2.6, 0.5, 40); voice(k, 0.2, { pts: [[0, 62], [0.5, 98], [1.3, 82], [2.2, 49]], dur: 2.3, form: [[520, 760], [900, 1300], 2300], vol: 1, a: 0.12, trem: [19, 0.55], breath: 0.6, body: 0.9 }); k.tone(0.3, { pts: [[0, 196], [0.6, 294], [1.8, 147]], dur: 1.9, type: 'sawtooth', lp: 1500, vol: 0.12, a: 0.15, trem: [13, 0.5] }); cup(k, 1.9, 0.3, 79); cup(k, 2.1, 0.2, 83); k.crackle(1.4, 12, 0.8, 0.2, 1800, 6000); }, // a whole crater, and two cups fall off
  evenso(k) { k.noise(0, { dur: 0.5, type: 'lowpass', f: 420, f2: 260, vol: 0.4, a: 0.2 }); voice(k, 0.36, { pts: [[0, 98], [0.12, 147], [0.5, 110]], dur: 0.55, form: [[460, 620], [900, 1100], 2200], vol: 1, a: 0.04, body: 1 }); k.noise(1.1, { dur: 1.2, type: 'lowpass', f: 700, f2: 260, vol: 0.28, a: 0.3 }); }, // once, quite quietly: "Wuff." Even so
};

/* ------------------------------------------------------------------ what lasts */
export const LOOPS9 = {
  /** Forty thousand of them. near 0..1; k 0 (they talk) .. 1 (they are on their feet). */
  crowd9(k) {
    const g = k.G(0), mid = k.filter('bandpass', 640, 0.9, g), hg = k.G(0), hi = k.filter('bandpass', 1500, 0.8, hg); k.loop(k.e.white, [mid, hi], 0.9); k.sway(0.23, 0.03, g.gain); k.sway(0.41, 90, mid.frequency); let near = 0, u = 0;
    return { set(q, t) { near = clamp(q.near ?? 1); u = clamp(q.k ?? 0.3); go(g.gain, near * (0.07 + 0.22 * u), t, 0.4); go(hg.gain, near * (0.012 + 0.08 * u), t, 0.4); go(mid.frequency, 520 + 380 * u, t, 0.5); }, tick: pulse(k, 0.05, (t) => { if (near > 0.05) { for (let i = 0; i < 2 + u * 5; i++) k.e.noise(k.out, t + R(0, 0.16), { dur: 0.045, f: R(900, 2200), vol: near * (0.012 + 0.05 * u), q: 1, a: 0.002 }); if (Math.random() < 0.05 + 0.1 * u) k.e.tone(k.out, t, { pts: [[0, R(300, 420)], [0.3, R(420, 560)], [0.6, R(300, 380)]], dur: 0.62, type: 'sawtooth', lp: 1500, vol: 0.014 * near, a: 0.1 }); } return R(0.1, 0.22) / (0.5 + u); }) };
  },
  lava9(k) { const g = k.G(0), low = k.filter('lowpass', 190, 0.8, g); k.loop(k.e.white, low, 0.7); k.sway(0.31, 0.08, g.gain); k.osc(41, k.G(0.12, g), 'triangle'); let near = 0; return { set(q, t) { near = clamp(q.near ?? 1); go(g.gain, 0.6 * near, t, 0.3); }, tick: pulse(k, 0.2, (t) => { if (near > 0.08) { const f = R(58, 120); k.e.tone(k.out, t, { pts: [[0, f], [0.1, f * 1.9]], dur: 0.13, vol: 0.12 * near, a: 0.03 }); if (Math.random() < 0.5) k.e.noise(k.out, t + 0.12, { dur: 0.08, f: R(900, 2200), vol: 0.05 * near, q: 1, a: 0.002 }); } return R(0.18, 0.9); }) }; },
  /** The hill, asleep. Everybody thinks that it is applause. */
  snore9(k) { let near = 1; return { set(q) { near = clamp(q.near ?? 1); }, tick: pulse(k, 0.4, (t) => { k.e.noise(k.out, t, { dur: 1.8, type: 'lowpass', f: 200, f2: 380, vol: 0.34 * near, a: 0.6, trem: [22, 0.9, 'square'] }); k.e.noise(k.out, t + 2.7, { dur: 2.4, type: 'lowpass', f: 420, f2: 140, vol: 0.28 * near, a: 0.4 }); return R(6.2, 7.4); }) }; },
  springs9(k) { const g = k.G(0), mid = k.filter('bandpass', 900, 0.5, g); k.loop(k.e.white, mid, 0.9); k.sway(3.1, 0.02, g.gain); let near = 0; return { set(q, t) { near = clamp(q.near ?? 1); go(g.gain, 0.07 * near, t, 0.3); }, tick: pulse(k, 0.1, (t) => { if (near > 0.05) k.e.drum(k.out, t, 'Y', R(0.05, 0.16) * near, R(0.6, 1.3)); return R(0.06, 0.3); }) }; },
};
export const FADE9 = { crowd9: [0.8, 1, 0.3], lava9: [0.6, 0.8, 0.2], snore9: [0.8, 1.4, 0.4], springs9: [0.5, 0.6, 0.25] };
export const DEMO9 = { crowd9: (u) => ({ near: 1, k: u }), lava9: () => ({ near: 1 }), snore9: () => ({ near: 1 }), springs9: () => ({ near: 1 }) };

/* ------------------------------------------------------------------ the air */
export const AIR9 = {
  // flags, thousands of them, and people a long way up
  flagair(k, now) { k.hiss('bandpass', 520, 0.9, 0.1, [[0.09, 0.05], [0.05, 120, 'f']]); now([0.25, 1.1], (t) => k.e.noise(k.out, t, { dur: R(0.05, 0.14), f: R(500, 1200), f2: R(300, 700), vol: R(0.03, 0.09), q: 0.8, a: 0.012 })); now([6, 17], (t) => { for (let i = 0; i < 16; i++) k.e.noise(k.out, t + R(0, 1.3), { dur: 0.04, f: R(900, 1900), vol: 0.02, q: 1, a: 0.002 }); }); },
  // somebody has won something. Somebody always has
  winners(k, now) { k.hiss('bandpass', 700, 1, 0.05, [[0.16, 0.03]]); now([5, 13], (t) => { [74, 74, 74, 79].forEach((m, i) => k.e.tone(k.out, t + i * 0.11, { f: hz(m), dur: i === 3 ? 0.4 : 0.09, type: 'sawtooth', lp: 1500, vol: 0.018, a: 0.012 })); for (let i = 0; i < 12; i++) k.e.noise(k.out, t + 0.6 + R(0, 0.9), { dur: 0.045, f: R(900, 2100), vol: 0.026, q: 1, a: 0.002 }); }); now([4, 11], (t) => k.e.bell(k.out, t, pick([79, 83, 86, 91]), 0.05)); },
  // hot water, spoons, and somebody who is telling how he came second
  bathair(k, now) { k.hiss('lowpass', 420, 0.5, 0.08, [[0.12, 0.03]]); now([0.2, 0.9], (t) => k.e.drum(k.out, t, 'Y', R(0.04, 0.12), R(0.6, 1.2))); now([4, 12], (t) => { [0, 0.16, 0.3].slice(0, 1 + Math.floor(R(0, 3))).forEach((d) => { k.e.drum(k.out, t + d, 'W', 0.06, 1.6); k.e.bell(k.out, t + d, 90, 0.02); }); }); now([5, 14], (t) => { for (let i = 0; i < 4; i++) k.e.tone(k.out, t + i * 0.15, { pts: [[0, 196], [0.06, 247 - i * 12], [0.12, 180]], dur: 0.13, type: 'sawtooth', lp: 900, vol: 0.022, a: 0.02 }); }); },
  lavaair(k, now) { k.hiss('lowpass', 140, 0.8, 0.34, [[0.07, 0.12]]); now([0.7, 2.6], (t) => { const f = R(55, 100); k.e.tone(k.out, t, { pts: [[0, f], [0.12, f * 1.9]], dur: 0.15, vol: 0.09, a: 0.04 }); }); now([3, 9], (t) => k.e.bell(k.out, t, pick([76, 79, 83, 88]), 0.045)); },
  // up on the edge, where the wind comes from both sides
  rimair(k, now) { k.hiss('bandpass', 380, 1.4, 0.2, [[0.08, 0.1], [0.05, 120, 'f']]); k.hiss('lowpass', 160, 0.6, 0.2, [[0.06, 0.08]]); now([7, 20], (t) => { k.e.noise(k.out, t, { dur: 1.7, type: 'lowpass', f: 180, f2: 320, vol: 0.2, a: 0.6, trem: [22, 0.9, 'square'] }); k.e.noise(k.out, t + 2.6, { dur: 2, type: 'lowpass', f: 340, f2: 140, vol: 0.16, a: 0.4 }); }); },
};
export const around9 = (z, w, night, f) => { const gone = f.kboss; return z === 'trophy' ? ['lavaair'] : z === 'bowl' ? ['rimair', 'lavaair'] : [...(z === 'landing' || z === 'alsoran' || z === 'broom' ? ['sea'] : []), ...(z === 'alsoran' ? ['bathair'] : z === 'firstplace' ? ['flagair', 'winners'] : z === 'rim' ? ['rimair', 'flagair'] : ['flagair']), ...(w === 'squall' ? ['wind'] : []), ...(night && !gone && z !== 'firstplace' ? [] : [])]; };
void whisper;
