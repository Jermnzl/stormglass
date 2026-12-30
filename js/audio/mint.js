// Everything that is heard in the Mint (chapter eight). The one list of what can be asked for:
//
// MUSIC   mtown (Certainly) | mloose (Loose Change: the same tune, upside down) | mride | mcount | mkeeper | mcat | mback | mboss | mno | mend
//   mcat has two parts: the show, and (asked for again, or { part: 'night' }) after closing time.
//   mno is the heart of it, and goes at the pace of the scene:
//     music('mno')        the rails, far off, and nothing else. They go on through everything that follows
//     sfx('no_word')      she says it. One note. The rails come nearer, and nearer
//     sfx('mno_ask' {n})  sfx('mno_yes')  sfx('mno_letter' {n})     the platform, and the button
//     sfx('feet_down')    every foot that it has got. The rails STOP, and then there is nothing at all, no air either, for as long as it takes
//     loop('washing')     a cat
//     sfx('rung_four')    and three seconds later one very small glockenspiel, by itself
//   After `mno` the town has one chord fewer, and one word more (mtown2): that comes by itself.
// AIR     ambience('mint') looks after itself: zone, hour, weather, flags
//
// SOUNDS  sfx(id, { pos, vol, pitch, n })
//   train       train_in  train_stand  train_out  train_whistle  rail_clack  ride_door  ticket_punch  spark_brake  signal_ding  signal_by  signal_hit  funnel_hit
//   boots       boots_on  boots_off  boots_let  step_boot
//   counting    press_tick  press_down  press_up  stamped  lever8  hall_fall  typewriter  type_bell  form_long  form_sign  form_stamp
//   doors       shop_open  shop_shut  please_dont  cage_shut  cage_go  cage_stop  button8
//   iron        steam_puff  steam_long  valve  tram_bell  crane  net_bounce  hole_fall
//   the sky     bolt_mark  bolt_fall  bolt_land
//   people      gloves_clap  hat_on  hat_off (n)  hats_sway  piano_wrong  piano_right (8 s)  oil_can  lamp_oil (n)  say_no (n)  uncle_horn  fire_light
//   the wire    trunk_ring
//   thimbles    thimble_roll  thimble_open  thimble_no (n)  thimbles_home (5 s)
//   Nonesuch    cat_step  cat_sit  cat_paw  cat_wash  cat_look  cat_window  cat_purr  cat_push  collar_tag
//   the penny   penny_creak  penny_go  penny_fall (7 s)  penny_splash
// LOOPS   train {near, speed} | belt {near, speed} | cage {speed} | steam {near} | ringing {k} | queue {near} | washing {near} | purr {near} | typing {near}
// CRIES   the fifteen omens
//
// What holds it together: the clack of the rails, long, short-short. It is in every piece, somewhere (tests/audio.test.mjs looks for it), until `mno`, where it is all there is, and then it stops.
// And there is one tune, YES. E is its middle: turned upside down round that note it is the tune of Loose Change. E is also the note of the word.
import { hz, rnd as R, clamp, pick, go, voice } from './synth.js';
import { up, whisper, pulse, hinge } from './rime.js';

/* ------------------------------------------------------------------ music */
/** One joint of the rails, and then two: in twelve steps, and in sixteen. */
const CLACK12 = [0, 5, 7], CLACK16 = [0, 7, 10];
const rails = (n, vol, all, every = 12, at = every === 16 ? CLACK16 : CLACK12) => ['drum', { n, at: Array.from({ length: Math.ceil(all / every) }, (_, i) => at.map((a) => i * every + a)).flat().filter((a) => a < all) }, vol];
/** The same tune upside down: every step up is a step down, round the E in the middle. White keys only. */
const LETTERS = 'cdefgab', flip = (n) => n.split(/\s+/).map((t) => { const m = /^([a-g])(\d)(.*)$/.exec(t); if (!m) return t; const d = 74 - (7 * m[2] + LETTERS.indexOf(m[1])); return LETTERS[((d % 7) + 7) % 7] + Math.floor(d / 7) + m[3]; }).join(' ');
// Yes, of course! Yes, of course, of course!
const YES = 'e5/1 f5 g5/2 g5/1 a5 g5/2 | e5/1 f5 g5/2 c6/4 | c6/1 b5 a5/2 f5/1 g5 a5/2 | g5/1 f5 e5/2 g5/4 | e5/1 f5 g5/2 g5/1 a5 g5/2 | c6/1 b5 a5/2 e5/4 | d5/1 e5 f5/2 b5/1 a5 g5/2 | e5/2 d5 c5/4', YESCH = 'C C F C C Am G7 C', SEYCH = 'G G D G G Bm C G';
const TRIO = 'c5/1 c5 c5 a4 c5/2 f5 | e5/1 e5 e5 c5 e5/2 g5 | d5/2 b4/1 d5 g5/2 b5 | c6/2 b5/1 a5 g5/4 | e5/1 e5 e5 c5 e5/2 a5 | c6/1 b5 a5/2 f5/4 | d5/1 e5 f5 d5 g5/2 b5 | c6/2 g5/1 g5 c5/4', TRIOCH = 'F C G C Am F G7 C', OIRTCH = 'D G C G Bm D C G';
const LOW_YES = up(flip(YES), -5), LOW_TRIO = up(flip(TRIO), -5);
const WORKS = 'e5/2 a5/1 gs5 a5/2 e5 c5/4 | e5/2 a5/1 gs5 a5/2 c6 b5/4 | b5/2 gs5/1 fs5 gs5/2 e5 d5/4 | b4/2 c5/1 d5 e5/2 f5 e5/4 | d5/2 f5/1 e5 f5/2 a5 d5/4 | c5/2 e5/1 ds5 e5/2 a5 c5/4 | b4/2 d5/1 c5 b4/2 gs4 e5/4 | a4/4 c5 a4', WORKSCH = 'Am Am E7 E7 Dm Am E7 Am';
const ONTIME = 'fs5/8 g5/4 | a5/12 | b5/8 a5/4 | fs5/12 | g5/8 a5/4 | b5/8 d6/4 | cs6/12 | a5/9 -/3 | fs5/8 g5/4 | a5/8 d6/4 | cs6/8 b5/4 | fs5/12 | g5/8 b5/4 | a5/8 e5/4 | d5/12 | -/12', ONTIMECH = 'D D G D Em G A A D D G Bm G A D D';
const HATS = 'a5/2 e5/1 f5 g5/2 e5 a5/1 g5 e5 g5 a5/2 c6 | b5/2 a5/1 g5 e5/2 g5 a5/4 e5 | f5/2 c5/1 f5 a5/2 g5 f5/1 a5 c6 a5 f5/2 a5 | g5/2 d5/1 g5 b5/2 a5 g5/1 b5 d6 b5 g5/2 b5 | c6/2 a5/1 c6 e6/2 d6 c6/1 b5 a5 b5 c6/2 a5 | a5/2 f5/1 a5 c6/2 a5 f5/1 e5 f5 a5 c6/2 a5 | d6/2 a5/1 d6 f6/2 d6 a5/1 f5 d5 f5 a5/2 d6 | b5/1 a5 gs5 b5 e5/2 gs5 b5/6 -/2', HATSCH = 'Am Am F G Am F Dm E';
const SPINE = 'g5/1 a5 b5 g5 e5 b4 e5/3 g5 | a5/1 fs5 d5 a5 fs5 d5 fs5/6 | g5/1 a5 b5 c6 b5 g5 e5/3 c5 | d5/1 fs5 b5 fs5 d5 b4 d5/6 | b5/1 g5 e5 b5 g5 e5 g5/3 b5 | c6/1 b5 a5 g5 a5 b5 c6/3 g5 | a5/1 c6 e6 c6 a5 e5 c6/3 a5 | b5/1 fs5 ds5 b4 ds5 fs5 b5/6', SPINECH = 'Em D C Bm Em C Am B';
const ENGINE = 'f4/2 g4 a4/4 a4/2 bb4 a4/4 | f4/2 g4 a4/4 d5/8 | d5/2 c5 bb4/4 g4/2 a4 bb4/4 | a4/12 -/4 | f4/2 g4 a4/4 a4/2 bb4 a4/4 | bb4/2 a4 g4/4 d5/8 | d5/2 c5 bb4/4 f5/4 d5 | cs5/12 -/4', ENGINECH = 'Dm Dm Bb A Dm Gm Bb A';

const TWOSTEP = [['bass', 'b...f...', 0.9], ['drum', 'K...K...', 0.5], ['drum', '..S...S.', 0.34]];
const CITY = { key: 'C major', step: 0.13, bar: 8, wet: 0.24, form: 'A X B Y A2 Z C', sec: {
  A: { ch: YESCH, tr: [['horn', { n: YES }, 1.05], ['bell', { n: up(YES, 12) }, 0.42], ['stab', '..1...2.', 0.42], ...TWOSTEP, rails('W', 0.34, 64, 16)] },
  // and one more, because why not
  X: { ch: 'D', tr: [['horn', { n: 'fs5/2 -/6' }, 1.05], ['reed', { n: 'd5/2 -/6' }, 0.8], ['bell', { n: 'd6/1 fs6 a6/6' }, 0.5], ['bass', 'b.......', 0.95], ['drum', 'C.......', 0.4], rails('W', 0.34, 8, 16)] },
  B: { ch: TRIOCH, tr: [['bell', { n: up(TRIO, 12) }, 0.62], ['reed', { n: TRIO }, 0.62], ['horn', { n: 'a4/8 | g4 | g4 | e4/4 g4 | a4/8 | a4 | f4/4 g4 | e4/8' }, 0.5], ['stab', '..1...2.', 0.38], ...TWOSTEP, rails('W', 0.34, 64, 16)] },
  Y: { ch: 'A', tr: [['horn', { n: 'cs5/2 -/6' }, 1.05], ['reed', { n: 'e5/2 -/6' }, 0.8], ['bell', { n: 'a5/1 cs6 e6/6' }, 0.5], ['bass', 'b.......', 0.95], ['drum', 'C.......', 0.4], rails('W', 0.34, 8, 16)] },
  // everybody a little higher than before, and a little more so
  A2: { ch: 'D D G D D Bm A7 D', tr: [['horn', { n: up(YES, 2) }, 1.05], ['reed', { n: up(YES, 2) }, 0.5], ['bell', { n: up(YES, 14) }, 0.44], ...TWOSTEP, ['drum', { first: 'C.......' }, 0.36], rails('W', 0.36, 64, 16)] },
  Z: { ch: 'G', tr: [['horn', { n: 'b4/2 -/6' }, 1.05], ['reed', { n: 'g5/2 -/6' }, 0.8], ['bell', { n: 'g5/1 b5 d6/6' }, 0.5], ['bass', 'b.......', 0.95], ['drum', 'C.......', 0.4], rails('W', 0.34, 8, 16)] },
  // Would you mind? Yes, of course! Could you possibly? Yes, of course!
  C: { ch: 'C C Am F Dm G E G', tr: [['clarinet', { n: 'g4/1 c5 e5 c5 d5/2 g5 | -/8 | a4/1 c5 e5 c5 d5/2 a5 | -/8 | d5/1 f5 a5 f5 g5/2 d6 | -/8 | e5/1 gs5 b5 gs5 a5/2 e6 | -/8' }, 0.8], ['choir', { n: '-/8 | e5/1 f5 g5/2 -/4 | -/8 | f5/1 g5 a5/2 -/4 | -/8 | g5/1 a5 b5/2 -/4 | -/8 | d5/1 e5 f5/2 -/4' }, 1.05], ['bell', { n: '-/8 | e6/1 f6 g6/2 -/4 | -/8 | f6/1 g6 a6/2 -/4 | -/8 | g6/1 a6 b6/2 -/4 | -/8 | d6/1 e6 f6/2 -/4' }, 0.4], ['pluck', '0.1.2.1.', 0.4], ['bass', 'b...f...', 0.8], ['drum', '..S...S.', 0.26], rails('W', 0.34, 64, 16)] },
} };

export const MINT = {
  mtown: CITY,
  // Would you mind? No! Oh. ... Thank you!
  mtown2: { ...CITY, form: 'A B C A2 Z', sec: { ...CITY.sec, C: { ch: 'C C Am F Dm G C G', tr: [['clarinet', { n: 'g4/1 c5 e5 c5 d5/2 g5 | -/8 | a4/1 c5 e5 c5 d5/2 a5 | -/8 | d5/1 f5 a5 f5 g5/2 d6 | -/8 | -/8 | g5/1 b5 d6/2 -/4' }, 0.8], ['choir', { n: '-/8 | -/2 e5 -/4 | -/8 | -/2 e5 -/4 | -/8 | -/2 e5 -/4 | -/8 | -/8' }, 1.05], ['reed', { n: '-/8 | -/8 | -/8 | -/8 | -/8 | -/8 | e5/1 d5 c5 d5 e5/2 g5 | -/8' }, 0.7], ['pluck', '0.1.2.1.', 0.46], ['bass', 'b...f...', 0.8], ['drum', '..S...S.', 0.24], rails('W', 0.34, 64, 16)] } } },

  // the roofs point at the sea, the smoke goes down, and then it changes its mind
  mloose: { key: 'G major', step: 0.155, bar: 8, wet: 0.42, form: 'A B C A2', sec: {
    A: { ch: SEYCH, tr: [['reed', { n: LOW_YES }, 0.95], ['pluck', '..1...2.', 0.62], ['bass', 'b...f...', 0.8], ['drum', '..N...NN', 0.22], rails('W', 0.32, 64, 16)] },
    B: { ch: OIRTCH, tr: [['reed', { n: LOW_TRIO }, 0.8], ['clarinet', { n: LOW_TRIO }, 0.4], ['hum', { n: 'fs4/8 | g4 | e4 | d4 | fs4 | a4 | g4 | d4/6 -/2' }, 0.5], ['pluck', '..1...2.', 0.62], ['bass', 'b...f...', 0.8], ['drum', '..N...NN', 0.24], rails('W', 0.32, 64, 16)] },
    // there's no way up, dear, but nobody's ever minded
    C: { ch: 'Em Bm C G Am Em C D', tr: [['fiddle', { n: 'b4/6 g4/2 | fs4/8 | e4/4 g4 | d4/8 | e4/2 g4 c5/4 | b4/6 g4/2 | e4/4 g4 | a4/8', arc: 0.2 }, 0.86], ['pluck', '0.1.2.1.', 0.62], ['bass', 'b.......', 0.72], ['glass', { n: '-/6 b5/2 | -/8 | -/6 g5/2 | -/8 | -/6 a5/2 | -/8 | -/8 | fs5/1 e5 d5 a4 d5 fs5 a5/2' }, 0.4], rails('W', 0.3, 64, 16)] },
    A2: { ch: SEYCH, tr: [['reed', { n: LOW_YES }, 0.95], ['clarinet', { n: 'd5/1 c5 b4 a4 g4/4 | g4/1 a4 b4 c5 d5/4 | a4/8 | b4/4 d5 | d5/1 c5 b4 a4 g4/4 | fs4/1 g4 a4 b4 d5/4 | e5/4 c5 | b4/6 -/2' }, 0.5], ['pluck', '0.1.2.1.', 0.58], ['bass', 'b...f...', 0.84], ['drum', 'K.N...NN', 0.28], rails('W', 0.34, 64, 16)] },
  } },

  // ninety-one years, and not once late. (There is something in its works that ticks, and is not a wheel)
  mride: { key: 'D major', step: 0.11, bar: 12, wet: 0.4, form: 'A B', sec: {
    A: { ch: ONTIMECH, tr: [['whistle', { n: ONTIME, arc: 0.12 }, 0.72], ['pluck', '0.12.1.21.1.', 0.5], ['bass', 'b.....f.....', 0.8], ['low', '0', 0.44], ['glass', { n: Array(16).fill('-/3 a6/1 -/8').join(' | ') }, 0.16], rails('O', 0.5, 192), rails('W', 0.34, 192)] },
    B: { ch: 'Bm Bm G G D D A A Bm Bm G G Em Em A A', tr: [['horn', { n: 'd5/8 e5/4 | fs5/12 | g5/8 fs5/4 | d5/12 | fs5/8 a5/4 | d6/8 a5/4 | b5/8 a5/4 | e5/12 | d5/8 e5/4 | fs5/8 b5/4 | a5/8 g5/4 | d5/12 | e5/8 g5/4 | b5/8 a5/4 | a5/12 | -/12', arc: 0.12 }, 0.86], ['bell', { n: '-/12 | fs6/2 d6 b5 -/6 | -/12 | d6/2 b5 g5 -/6 | -/12 | a6/2 fs6 d6 -/6 | -/12 | e6/2 cs6 a5 -/6 | -/12 | fs6/2 d6 b5 -/6 | -/12 | d6/2 b5 g5 -/6 | -/12 | g6/2 e6 b5 -/6 | -/12 | a5/2 cs6 e6 a6/6' }, 0.36], ['pluck', '012101210121', 0.46], ['bass', 'b.....f.....', 0.84], ['glass', { n: Array(16).fill('-/3 a6/1 -/8').join(' | ') }, 0.14], rails('O', 0.54, 192), rails('W', 0.36, 192)] },
  } },

  // a waltz for adding machines. They have been asked to work late since spring
  mcount: { key: 'A minor', step: 0.15, bar: 12, wet: 0.3, form: 'A B C', sec: {
    A: { ch: WORKSCH, tr: [['clarinet', { n: WORKS }, 0.95], ['stab', '....1...2...', 0.4], ['bass', 'b...........', 0.95], ['drum', 'K...........', 0.8], ['drum', 'P...........', 0.5], ['drum', 'N.NNN.NN.NN.', 0.24], rails('W', 0.4, 96), ['bell', { n: '-/44 e6/4 | -/44 e6/4' }, 0.36], ['drum', { n: 'L', at: [46, 94] }, 0.5]] },
    // "Nearly done." "Yes, of course"
    B: { ch: 'C G F C F C Dm E7', tr: [['hum', { n: 'g4/8 e4/4 | d4/12 | a4/8 f4/4 | e4/12 | f4/8 a4/4 | g4/8 e4/4 | f4/8 d4/4 | e4/9 -/3' }, 0.86], ['plank', { n: 'c5/2 e5 g5 e5 c5 e5 | b4 d5 g5 d5 b4 d5 | c5 f5 a5 f5 c5 f5 | c5 e5 g5 e5 c5 e5 | a4 c5 f5 c5 a4 c5 | g4 c5 e5 c5 g4 c5 | a4 d5 f5 d5 a4 d5 | gs4 b4 e5 b4 gs4 e5' }, 0.56], ['bass', 'b.......f...', 0.84], ['drum', 'K...........', 0.7], ['drum', 'N..N.NN.N.N.', 0.2], rails('W', 0.38, 96), ['drum', { n: 'J', at: [20, 44, 68, 92] }, 0.4]] },
    C: { ch: WORKSCH, tr: [['plank', { n: WORKS }, 0.8], ['reed', { n: WORKS }, 0.5], ['horn', { n: 'c5/12 | c5 | b4 | b4 | a4 | a4 | gs4 | a4/8 -/4' }, 0.5], ['stab', '....1...2...', 0.44], ['bass', 'b...f...f...', 0.95], ['drum', 'K.......K...', 0.8], ['drum', 'P...........', 0.6], ['drum', 'NNNNN.NNNNN.', 0.24], rails('W', 0.42, 96), ['bell', { n: '-/44 e6/4 | -/44 e6/4' }, 0.38], ['drum', { n: 'L', at: [46, 94] }, 0.5]] },
  } },

  // champions. She changes hats in the middle of a sentence; and he says No
  mkeeper: { key: 'A minor', step: 0.103, bar: 16, wet: 0.2, form: 'I A B C A2 B', loop: 1, sec: {
    I: { ch: 'A5 A5 F E', tr: [rails('U', 0.8, 64, 16), rails('K', 0.8, 64, 16), ['horn', { n: 'e4/2 f4 g4/12 | e4/2 f4 g4/12 | a4/2 g4 f4/12 | gs4/2 a4 b4/12' }, 1], ['drum', { p: 'HHHHHHHHHHHHHHHH', from: 0.1, to: 0.9 }, 0.36], ['bass', 'b.......b.......', 0.9]] },
    A: { ch: HATSCH, tr: [['fiddle', { n: HATS }, 1.05], ['stab', '0.0.0.0.0.0.0.0.', 0.3], ['bass', 'bbb.b..b..b..bbb', 0.92], ['drum', 'K.......K.......', 0.8], rails('S', 0.56, 128, 16), ['drum', 'N.NNN.NNN.NNN.NN', 0.26]] },
    B: { ch: 'C G Am Em F C Dm E', tr: [['horn', { n: 'e5/2 f5 g5/4 g5/2 a5 g5/4 | d5/2 e5 d5/4 b4/8 | c5/2 d5 e5/4 e5/2 a5 e5/4 | b4/8 g4/4 b4 | a4/2 c5 f5/4 a5/2 g5 f5/4 | g5/2 e5 c5/4 e5/8 | f5/2 e5 d5/4 a5/2 f5 d5/4 | e5/4 gs5 b5/8' }, 1.15], ['bell', { n: 'g5/8 c6 | b5 d6 | a5 c6 | g5 b5 | a5 f5 | g5 e6 | d6 a5 | b5 e6' }, 0.4], ['pluck', '0121012101210121', 0.44], ['bass', 'b...f...b...f.b.', 0.95], ['drum', 'K...K...K...K...', 0.76], rails('S', 0.56, 128, 16), ['drum', 'H.HHH.HHH.HHH.HH', 0.28], ['drum', { first: 'C...............' }, 0.4]] },
    // Would you? "No." Could we? "No." Then shall we? "...No"
    C: { ch: 'Am Am Dm Dm E E Am E', tr: [['fiddle', { n: 'a5/1 b5 c6 b5 a5 e5 c5 e5 a5/2 -/6 | -/16 | d6/1 e6 f6 e6 d6 a5 f5 a5 d6/2 -/6 | -/16 | b5/1 c6 d6 c6 b5 gs5 e5 gs5 b5/2 -/6 | -/16 | c6/1 a5 e5 a5 c6 a5 e5 a5 c6 a5 e5 a5 c6 a5 e5 a5 | b5/1 gs5 e5 gs5 b5 gs5 e5 gs5 b5 gs5 b5 d6 e6/4' }, 1], ['horn', { n: '-/16 | a3/4 -/12 | -/16 | a3/4 -/12 | -/16 | -/8 a3/4 -/4 | -/16 | -/16' }, 1.2], ['drum', { n: 'G', at: [16, 48, 88] }, 0.9], ['pluck', { n: 'a4/16 | -/16 | d4/16 | -/16 | e4/16 | -/16 | a4/16 | e4/16' }, 0.4], rails('Q', 0.5, 128, 16), ['drum', { p: 'K..K..K.K..K..KK', from: 0, to: 0.5 }, 0.5]] },
    A2: { ch: HATSCH, tr: [['reed', { n: HATS }, 0.84], ['fiddle', { n: 'c5/8 e5 | g5 e5 | a5 f5 | b5 g5 | e6 c6 | a5 c6 | f5 a5 | gs5/12 -/4' }, 0.66], ['stab', '0.0.0.0.0.0.0.0.', 0.32], ['bass', 'bbb.b..b..b..bbb', 0.94], ['drum', 'K...K...K...K...', 0.74], rails('S', 0.6, 128, 16), ['drum', 'HHHHHHHHHHHHHHHH', 0.24]] },
  } },

  // a circus that has forgotten why. Every fourth bar nobody comes in
  mcat: { key: 'C major', step: 0.2, bar: 6, wet: 0.5, form: 'A B A2 N', loop: 0, hold: { A2: 'A', N: 'N' }, parts: { show: 'A', night: 'N' }, sec: {
    A: { ch: 'C C F C C Am G7 C', tr: [['organ', { n: 'e5/1 f5 g5/2 g5 | e5/1 f5 g5/2 -/2 | c6/1 b5 as5 a5 gs5/2 | g5/4 -/2 | e5/1 f5 g5/2 g5 | gs5/1 a5 e5/2 -/2 | d5/1 ds5 e5 f5 fs5 g5 | c5/4 -/2' }, 0.9], ['bass', { n: 'c3/6 | g2/6 | f3/6 | -/6 | c3/6 | a2/6 | g2/6 | -/6' }, 0.8], ['stab', { n: '-/2 e4 e4 | -/2 e4 e4 | -/2 a4 a4 | -/6 | -/2 e4 e4 | -/2 e4 e4 | -/2 f4 f4 | -/6' }, 0.44], ['drum', { n: 'K', at: [0, 6, 12, 24, 30, 36] }, 0.4], ['drum', { n: 'H', at: [2, 4, 8, 10, 14, 16, 26, 28, 32, 34, 38, 40] }, 0.24], rails('N', 0.26, 48)] },
    // SIT. And the drum goes on rolling, a bar too long
    B: { ch: 'Am E7 Am Dm Am E7 F E7', tr: [['organ', { n: 'c5/1 b4 a4/2 -/2 | gs4/1 a4 b4/2 -/2 | c5/1 d5 e5/2 -/2 | f5/4 -/2 | e5/1 d5 c5/2 -/2 | b4/1 c5 b4/2 -/2 | a4/6 | gs4/4 -/2' }, 0.72], ['glass', { n: '-/6 | -/6 | -/4 e6/2 | -/6 | -/6 | -/6 | -/4 c6/2 | b5/6' }, 0.4], ['pluck', '0.1.2.', 0.44], ['bass', 'b.....', 0.62], ['drum', { n: 'HHHHHH', at: [18, 19, 20, 21, 22, 23, 42, 43, 44, 45, 46, 47] }, 0.2], rails('N', 0.26, 48)] },
    A2: { ch: 'C C F C C Am G7 C', tr: [['bell', { n: 'e5/1 f5 g5/2 g5 | e5/1 f5 g5/2 -/2 | -/6 | -/6 | e5/1 f5 g5/2 g5 | gs5/1 a5 e5/2 -/2 | -/6 | -/6' }, 0.55], ['organ', { n: '-/6 | -/6 | c5/1 b4 as4 a4 gs4/2 | g4/4 -/2 | -/6 | -/6 | d4/1 ds4 e4 f4 fs4 g4 | c4/4 -/2' }, 0.72], ['bass', { n: 'c3/6 | g2/6 | f3/6 | -/6 | c3/6 | a2/6 | g2/6 | -/6' }, 0.7], ['stab', { n: '-/2 e4 e4 | -/2 e4 e4 | -/2 a4 a4 | -/6 | -/2 e4 e4 | -/2 e4 e4 | -/6 | -/6' }, 0.38], ['drum', { n: 'K', at: [0, 6, 12, 24, 30] }, 0.36], rails('N', 0.26, 48)] },
    // after closing time. Two hundred chairs, and one window
    N: { step: 0.33, ch: 'Am Am F F C C E5 E5', tr: [['glass', { n: 'e5/1 f5 g5/4 | -/6 | -/6 | c6/1 b5 a5/4 | -/6 | -/6 | e5/6 | -/6' }, 0.5], ['low', { n: 'a3/12 | f3 | c4 | b3', arc: 0.2 }, 0.44], ['air', 'b', 0.44], rails('E', 0.16, 48)] },
  } },

  // along its back, and it is a hundred feet longer than you thought
  mback: { key: 'E minor', step: 0.098, bar: 12, wet: 0.26, form: 'I A B C A2', loop: 1, sec: {
    I: { ch: 'E5 E5 C B', tr: [rails('U', 0.9, 48), ['horn', { n: 'e4/2 fs4/1 g4/9 | e4/2 fs4/1 g4/9 | a4/2 b4/1 c5/9 | b4/12' }, 1], ['drum', { p: 'K.....K.....', from: 0.5, to: 1 }, 0.8], ['bass', 'b.....b.....', 0.9]] },
    A: { ch: SPINECH, tr: [['fiddle', { n: SPINE }, 1.05], ['stab', '0..0..0..0..', 0.4], ['bass', 'b..b..b..f..', 0.95], ['drum', 'K.....K..K..', 0.8], rails('S', 0.6, 96), ['drum', 'H.HH.HH.HH.H', 0.3]] },
    B: { ch: 'G D Em C G D Am B', tr: [['horn', { n: 'b4/2 c5/1 d5/3 d5/2 e5/1 d5/3 | a4/2 b4/1 a4/3 fs4/6 | g5/2 fs5/1 e5/3 b4/6 | e5/2 d5/1 c5/3 g5/6 | b4/2 c5/1 d5/3 g5/2 a5/1 b5/3 | a5/2 g5/1 fs5/3 d5/6 | c5/2 d5/1 e5/3 a5/2 b5/1 c6/3 | b5/6 ds5/3 fs5' }, 1.1], ['pluck', '012101210121', 0.46], ['bass', 'b..b..b..f..', 0.95], ['drum', 'K..K..K..K.K', 0.76], rails('S', 0.6, 96), ['drum', { first: 'C...........' }, 0.4]] },
    // a signal! And round the side of it, and up again
    C: { ch: 'E5 E5 F F E5 E5 F B', tr: [['low', { n: 'e3/24 | f3 | e3 | f3/12 | b3' }, 0.95], ['reed', { n: '-/6 b5/3 b5 | b5/6 -/6 | -/6 c6/3 c6 | c6/6 -/6 | -/6 b5/3 b5 | b5/6 -/6 | c6/3 a5 f5 a5 | b5/1 a5 fs5 ds5 fs5 a5 b5/6' }, 0.8], rails('U', 1, 96), ['drum', { p: 'G.....G.....', from: 0.5, to: 1 }, 0.7], ['drum', { p: 'HHHHHHHHHHHH', from: 0.05, to: 0.8 }, 0.36], ['bass', 'b..b..b..b..', 0.9]] },
    A2: { ch: 'Fsm E D Csm Fsm D Bm Cs', tr: [['fiddle', { n: up(SPINE, 2) }, 1.02], ['reed', { n: up(SPINE, -10) }, 0.6], ['bass', 'b..b..b..f..', 0.95], ['drum', 'K..K..K..K.K', 0.8], rails('S', 0.64, 96), ['drum', 'N.NN.NN.NN.N', 0.32], ['drum', { first: 'C...........' }, 0.4]] },
  } },

  // Yes, of course, eleven thousand times. In the middle you can hear what it is really thinking: that it must not be late
  mboss: { key: 'D minor', step: 0.112, bar: 16, wet: 0.34, form: 'I A B C A2 B', loop: 1, sec: {
    I: { ch: 'D5 D5 Eb A', tr: [rails('U', 1, 64, 16), ['horn', { n: 'd4/2 e4 f4/12 | d4/2 e4 f4/12 | g4/2 f4 eb4/12 | e4/16' }, 1.1], ['low', { n: 'd3/32 | eb3/16 | a3' }, 0.9], ['drum', { p: 'G.......G.......', from: 0.6, to: 1 }, 0.9], ['drum', 'Q...Q...Q...Q...', 0.5]] },
    A: { ch: ENGINECH, tr: [['horn', { n: ENGINE }, 1.3], ['choir', { n: '-/16 | f5/12 -/4 | -/16 | e5/12 -/4 | -/16 | g5/12 -/4 | -/16 | e5/12 -/4' }, 0.85], ['bass', 'bbb.b..b..b..bbb', 0.98], ['drum', 'G.......K.......', 0.86], rails('S', 0.58, 128, 16), ['drum', 'Q...Q...Q...Q...', 0.5]] },
    B: { ch: 'F C Dm Bb F C Gm A', tr: [['fiddle', { n: 'a5/3 f5/1 c5/4 f5/2 a5 c6/4 | g5/3 e5/1 c5/4 e5/2 g5 c6/4 | f5/3 d5/1 a4/4 d5/2 f5 a5/4 | bb5/2 a5 g5 f5 d5/8 | a5/3 f5/1 c5/4 f5/2 a5 c6/4 | e6/3 c6/1 g5/4 c6/2 e6 g5/4 | bb5/3 g5/1 d5/4 g5/2 bb5 d6/4 | cs6/2 a5 e5 a5 cs6/8' }, 1.05], ['horn', { n: 'c5/16 | g4 | a4 | bb4 | c5 | g4 | bb4 | a4' }, 0.8], ['bass', 'b..b..b.b..b..f.', 1], ['drum', 'K..K..K.K..K..K.', 0.76], rails('S', 0.6, 128, 16), ['drum', 'HHHHHHHHHHHHHHHH', 0.26], ['drum', { first: 'C...............' }, 0.4]] },
    C: { ch: 'D5 D5 G5 D5 Bb Bb A A', tr: [['hum', { n: 'fs4/8 g4 | a4/16 | b4/8 a4 | fs4/16 | f4/8 g4 | bb4/12 -/4 | a4/16 | -/16' }, 0.95], ['low', { n: 'd3/32 | g3/16 | d3 | bb3/32 | a3', arc: 0.15 }, 0.74], ['glass', { n: Array(8).fill('-/4 a6/1 -/11').join(' | ') }, 0.24], ['drum', 'Q...Q...Q...Q...', 0.6], rails('O', 0.44, 128, 16), ['drum', { p: 'K..K..K.K..K..KK', from: 0, to: 0.7 }, 0.6]] },
    A2: { ch: ENGINECH, tr: [['horn', { n: ENGINE }, 1.24], ['fiddle', { n: up(ENGINE, 12) }, 0.8], ['choir', { n: 'a5/16 | f5 | d5 | e5 | f5 | g5 | f5 | e5' }, 0.8], ['bass', 'bbb.b..b..b..bbb', 1], ['drum', 'G...K...G...K...', 0.86], rails('S', 0.62, 128, 16), ['drum', 'U.......U.....UU', 0.6], ['drum', 'HHHHHHHHHHHHHHHH', 0.26]] },
  } },

  // R: rails, and nothing else. Y Y2: nearer; it does not stop, but it has heard. N N2: nothing. G: one glockenspiel, very small
  mno: { key: 'C major', step: 0.085, bar: 12, wet: 0.4, form: 'R Y Y2 N N2 G', loop: 5, hold: { R: 'R', Y2: 'Y2', N2: 'N2', G: 'G' }, parts: { verse: 'R', near: 'Y', stop: 'N2', small: 'G' }, sec: {
    R: { ch: 'E5 E5 E5 E5', tr: [rails('O', 0.5, 48), rails('W', 0.34, 48), rails('A', 0.05, 48)] },
    Y: { ch: 'E5 E5 E5 E5 E5 E5 E5 E5 E5 E5 E5 E5', tr: [['drum', { p: 'O....O.O....', from: 0.55, to: 1 }, 0.9], ['drum', { p: 'W....W.W....', from: 0.45, to: 0.9 }, 0.8], ['drum', { p: 'A....A.A....', from: 0.3, to: 1 }, 0.18], ['drum', { p: 'K...........', from: 0, to: 0.8 }, 0.7], ['rim', { n: 'e5/144', from: 0.3, to: 0.6 }, 0.24], ['low', { n: 'e3/144', from: 0.1, to: 1 }, 0.4]] },
    Y2: { ch: 'E5 E5 E5 E5 E5 E5 E5 E5', tr: [rails('O', 1, 96), rails('W', 0.8, 96), rails('A', 0.22, 96), rails('G', 0.3, 96), ['drum', 'K.....K.....', 0.6], ['rim', { n: 'e5/96' }, 0.24], ['low', { n: 'e3/96' }, 0.44]] },
    N: { step: 0.25, bar: 2, ch: 'E5', tr: [['drum', { n: 'Q', at: [0] }, 0]] }, N2: { step: 0.25, bar: 2, ch: 'E5', tr: [['drum', { n: 'Q', at: [0, 1.9] }, 0]] }, // twice: notes are laid out a third of a second ahead, and while it goes round it seems to stand that much further back
    G: { step: 0.3, bar: 8, ch: 'C5 C C F C C Am G7 C C5 C5', tr: [['bell', { n: `-/8 | ${up(YES, 12)} | -/8 | -/8` }, 0.34], ['drum', { n: 'Q', at: [0] }, 0]] },
  } },

  // Would you like a? No! ... Thank you! Not at all! The two halves of one tune, one after the other, and then at once
  mend: { key: 'C major', step: 0.215, bar: 8, wet: 0.5, form: 'A B M', sec: {
    A: { ch: 'C C C C F C G C C Am C Em G7 C F C', tr: (() => { const t = YES.split(' | '), f = flip(YES).split(' | '), rest = '-/8 | -/8', two = (a, i) => `${a[i]} | ${a[i + 1]}`; return [['bell', { n: [0, 2, 4, 6].map((i) => `${two(t, i)} | ${rest}`).join(' | ') }, 0.6], ['whistle', { n: [0, 2, 4, 6].map((i) => `${two(t, i)} | ${rest}`).join(' | ') }, 0.5], ['reed', { n: [0, 2, 4, 6].map((i) => `${rest} | ${two(f, i)}`).join(' | ') }, 0.8]]; })().concat([['pluck', '0.1.2.1.', 0.7], ['bass', 'b.......', 0.7], rails('W', 0.18, 128, 16)]) },
    B: { ch: 'C C F C C Am G7 C F G C C', tr: [['fiddle', { n: `${YES} | a5/4 c6 | b5/6 g5/2 | c6/8 | c6`, arc: 0.12 }, 0.86], ['bell', { n: `${YES} | f5/8 | g5 | e6 | c6` }, 0.4], ['reed', { n: `${flip(YES).split(' | ').map((b, i) => ([2, 5, 6].includes(i) ? ['c5/4 a4', 'c5/8', 'b4/8'][[2, 5, 6].indexOf(i)] : b)).join(' | ')} | c5/8 | d5 | e5 | e5` }, 0.7], ['hum', { n: 'e4/8 | e4 | f4 | e4 | e4 | e4 | f4 | e4 | f4 | g4 | g4 | g4' }, 0.5], ['pluck', 'b.1.2.1.', 0.7], ['bass', 'b...f...', 0.76], ['drum', 'K.......', 0.3], rails('W', 0.2, 96, 16)] },
    // a room at the top of nothing. "Four." A long pause. "Light the fire"
    M: { ch: 'A5 A5 F Dm Am Dm E5 E5', tr: [['glass', { n: '-/4 e5/3 f5/1 | g5/4 -/4 | -/4 c5/3 a4/1 | f5/8 | -/4 e5/3 c5/1 | d5/4 a4 | b4/8 | -' }, 0.72], ['low', { n: 'a3/16 | f3/8 | d3 | a3 | d3 | e3/16', arc: 0.2 }, 0.75], ['clarinet', { n: '-/32 | c5/6 b4/2 | a4/8 | gs4/7 -/1 | -/8' }, 0.5], ['air', 'b', 0.42], rails('Q', 0.3, 48, 16), ['drum', { n: 'Z', at: [56, 58, 59, 61, 62] }, 0.4]] },
  } },
};

/* ------------------------------------------------------------------ sounds */
/** Steam: it starts sharp and goes soft. s seconds; f: how small the hole is. */
const hiss = (k, d, s, v, f = 3200) => { k.noise(d, { dur: s, f, f2: f * 0.45, vol: v, q: 0.45, a: Math.min(0.03, s * 0.1) }); k.noise(d, { dur: s * 0.8, type: 'highpass', f: f * 1.6, vol: v * 0.3, a: 0.01 }); k.noise(d, { dur: s * 0.9, type: 'lowpass', f: 500, f2: 180, vol: v * 0.5, a: 0.02 }); };
/** A steam whistle: three pipes, a little out, and the breath that blows them. */
const pipe = (k, d, s, f, v = 0.1) => { [1, 1.26, 1.5].forEach((q, i) => k.tone(d, { pts: [[0, f * q * 0.9], [0.09, f * q], [s * 0.85, f * q * 1.004], [s, f * q * 0.93]], dur: s + 0.04, type: 'triangle', vol: v * (1 - i * 0.22), a: 0.05, hold: s * 0.75, trem: [6.3, 0.1] })); k.noise(d, { dur: s, f: f * 3, vol: v * 0.9, q: 0.8, a: 0.03, hold: s * 0.7 }); };
/** Iron on iron, big and flat. r: how big (smaller is bigger). */
const slab = (k, d, v, r = 0.7) => { k.drum(d, 'O', v, r); k.drum(d, 'A', v * 0.3, r * 0.8); k.drum(d, 'W', v * 0.6, r * 0.7); };
const squeal = (k, d, s, v, f = 2300) => { k.tone(d, { pts: [[0, f * 0.8], [s * 0.2, f], [s * 0.7, f * 0.96], [s, f * 0.7]], dur: s, type: 'sawtooth', lp: 5200, vol: v * 0.5, a: s * 0.15, trem: [R(58, 74), 0.5] }); k.noise(d, { dur: s, f: f * 1.5, f2: f, vol: v, q: 3, a: s * 0.15 }); };
/** Eight people. One vowel each, and the mouth closes on it: "No". p[0] pitch, p[1] voice, p[2] how it goes: down, flat, up. */
const NOS = [[330, 'triangle', 0.8], [196, 'sawtooth', 0.72], [466, 'triangle', 1.12], [131, 'sawtooth', 0.86], [262, 'triangle', 0.7], [392, 'triangle', 0.94], [165, 'sawtooth', 1.06], [294, 'triangle', 0.84]];
const say = (k, d, i, v = 0.5, s = 0.26) => { const [f, type, to] = NOS[((Math.floor(i) % 8) + 8) % 8]; voice(k, d, { pts: [[0, f * 0.94], [0.05, f * 0.96], [0.1, f * 1.08], [s, f * to]], dur: s, type, form: [[300, 540], [1500, 900], 2500], vol: v, a: 0.03, q: 4, breath: 0.1, body: 0.75 }); };
/** Yes, of course: short, short, long, and it goes up. The person does not matter. */
const yes = (k, d, i, v = 0.3) => { const [f, type] = NOS[((Math.floor(i) % 8) + 8) % 8]; [[0, 1, 1, 0.13], [0.16, 1.1, 1.08, 0.09], [0.26, 1.26, 1.4, 0.26]].forEach(([t, a, b, s], j) => voice(k, d + t, { pts: [[0, f * a], [s, f * b]], dur: s + 0.02, type, form: [j === 2 ? [560, 460] : [440, 620], [1500, 1150], 2600], vol: v, a: 0.02, q: 3.6, breath: 0.16, body: 0.55 })); };
const wood = (k, d, s, v, f = 90) => { k.tone(d, { pts: [[0, f], [s * 0.4, f * 1.3], [s, f * 0.9]], dur: s, type: 'sawtooth', lp: f * 8, vol: v, a: s * 0.2, trem: [R(13, 19), 0.88, 'square'] }); };
/** The word itself. E: the note that stays where it is when you turn the tune over. */
const WORD = 76, st = (k) => 12 * Math.log2(k.p);
const NOT_A_WHEEL = 93;

export const SFX8 = {
  // ---- the train
  train_in: (k) => { pipe(k, 0, 0.5, 520, 0.09); for (let i = 0, d = 0.2; i < 7; i++) { const g = 0.16 + i * 0.045; k.drum(d, 'O', 0.6 - i * 0.03, 0.8 - i * 0.02); k.drum(d + g * 0.42, 'W', 0.34, 0.8); k.noise(d, { dur: g * 0.9, type: 'lowpass', f: 900 - i * 70, f2: 260, vol: 0.3, a: 0.03 }); d += g * 1.4; } squeal(k, 1.3, 1.3, 0.05); hiss(k, 2.65, 1.1, 0.3); slab(k, 2.62, 0.6, 0.62); for (let i = 0; i < 9; i++) k.drum(2.7 + i * 0.045, 'W', 0.2 - i * 0.014, R(1, 1.5)); /* and it puts down its feet */ },
  train_stand: (k) => { hiss(k, 0, 0.7, 0.16, 2400); k.drum(0.5, 'A', 0.08, 0.7); k.drum(0.78, 'A', 0.05, 0.75); k.tone(0.2, { pts: [[0, 62], [0.5, 74], [1.3, 55]], dur: 1.35, type: 'triangle', vol: 0.16, a: 0.3, trem: [9, 0.4] }); },
  train_out: (k) => { pipe(k, 0, 0.22, 560, 0.09); pipe(k, 0.32, 0.42, 560, 0.1); hiss(k, 0.7, 0.5, 0.3, 2600); for (let i = 0, d = 0.8; i < 8; i++) { const g = 0.42 - i * 0.032; k.noise(d, { dur: g * 0.75, type: 'lowpass', f: 1500, f2: 300, vol: 0.4, a: 0.012 }); k.drum(d, 'O', 0.5, 0.74 + i * 0.02); k.drum(d + g * 0.5, 'W', 0.26, 0.85); d += g; } },
  train_whistle: (k) => { pipe(k, 0, 0.34, 560, 0.11); pipe(k, 0.46, 1, 560, 0.12); },
  rail_clack: (k) => { k.drum(0, 'O', 0.7, 0.92); k.drum(0.004, 'W', 0.6, 0.78); k.drum(0.01, 'A', 0.08, 0.6); k.drum(0.05, 'W', 0.24, 0.9); },
  ride_door: (k) => { [0, 0.09].forEach((d) => k.drum(d, 'W', 0.4, 1.2)); hinge(k, 0.1, 210, 0.22, 0.05); slab(k, 0.42, 0.6, 0.95); k.bell(0.56, 81, 0.24); },
  ticket_punch: (k) => { k.drum(0, 'Q', 0.6, 0.8); k.drum(0.07, 'W', 0.7, 1.3); k.tone(0.07, { f: 1850, f2: 1500, dur: 0.06, vol: 0.14, a: 0.001 }); k.drum(0.16, 'Q', 0.4, 0.95); k.noise(0.24, { dur: 0.12, f: 2600, f2: 1800, vol: 0.06, q: 0.8, a: 0.02 }); /* he blows on it */ },
  spark_brake: (k) => { squeal(k, 0, 0.7, 0.1, 2600); k.crackle(0, 26, 0.7, 0.16, 2400, 7000); },
  /** Every foot that it has got; and the rails, slower and slower, and then not. */
  feet_down: (k) => { k.till(4.4); squeal(k, 0, 2.5, 0.16, 2100); squeal(k, 0.1, 2.2, 0.1, 1480); k.noise(0, { dur: 2.6, type: 'lowpass', f: 1200, f2: 160, vol: 0.6, a: 0.05, trem: [21, 0.5] }); k.crackle(0, 60, 2.2, 0.14, 2000, 6500); for (let i = 0; i < 34; i++) k.drum(0.05 + i * 0.045, i % 3 ? 'W' : 'O', 0.5, R(0.7, 1.1));
    [[0.2, 0], [0.62, 1], [0.8, 1], [1.3, 0], [1.86, 1], [2.1, 1], [2.75, 0]].forEach(([d, s]) => { k.drum(d, 'O', 0.95, s ? 1 : 0.86); k.drum(d, 'W', 0.7, s ? 0.86 : 0.72); k.drum(d, 'A', 0.14, 0.55); }); hiss(k, 2.8, 0.9, 0.24, 1800); },
  /** It falls out of the works on to the sleepers. It is small, and quite clear; and it rolls half a turn. */
  rung_four: (k) => { k.drum(0, 'Q', 0.4, 0.8); k.bell(0.3, NOT_A_WHEEL, 0.6, 'glass'); k.bell(0.3, NOT_A_WHEEL - 12, 0.34); k.tone(0.3, { f: hz(NOT_A_WHEEL - 24), dur: 1.8, vol: 0.05, a: 0.004, type: 'triangle' }); k.bell(0.52, NOT_A_WHEEL, 0.2, 'glass'); k.bell(0.66, NOT_A_WHEEL, 0.09, 'glass'); },
  /** On its back: a signal is coming. Ding, ding, ding, and then it goes by over your head, or it does not. */
  signal_ding: (k) => { [0, 0.16, 0.32].forEach((d) => { k.bell(d, 84, 0.5); k.drum(d, 'A', 0.08, 1.6); }); },
  signal_by: (k) => { k.noise(0, { dur: 0.34, f: 700, f2: 2100, f3: 600, vol: 0.3, q: 0.9, a: 0.13 }); k.tone(0, { pts: [[0, 170], [0.14, 240], [0.32, 130]], dur: 0.34, type: 'triangle', vol: 0.1, a: 0.12 }); },
  signal_hit: (k) => { slab(k, 0, 0.7, 0.9); k.bell(0.01, 72, 0.5); k.tone(0.05, { f: 392, f2: 384, dur: 0.6, type: 'triangle', vol: 0.08, a: 0.002, trem: [19, 0.7] }); },
  funnel_hit: (k) => { k.bell(0, 52, 0.5); k.drum(0, 'O', 0.9, 0.9); hiss(k, 0.05, 0.6, 0.24, 2000); },
  // ---- iron boots
  boots_on: (k) => { k.tone(0, { f: 150, f2: 420, dur: 0.07, type: 'triangle', vol: 0.16, a: 0.03 }); k.drum(0.06, 'O', 0.7, 1.15); k.drum(0.06, 'A', 0.24, 0.9); k.drum(0.12, 'W', 0.5, 1.1); k.tone(0.06, { f: 98, dur: 0.3, type: 'sawtooth', lp: 500, vol: 0.07, a: 0.01, trem: [49, 0.4] }); },
  boots_off: (k) => { k.tone(0, { pts: [[0, 330], [0.1, 180], [0.16, 90]], dur: 0.17, type: 'triangle', vol: 0.2, a: 0.004 }); k.drum(0.02, 'W', 0.4, 1.4); k.drum(0, 'A', 0.12, 1.3); },
  /** A strip that has gone dead: the hum drops from under you. */
  boots_let: (k) => { k.tone(0, { pts: [[0, 196], [0.3, 62]], dur: 0.36, type: 'sawtooth', lp: 900, vol: 0.16, a: 0.006, trem: [38, 0.6] }); k.drum(0, 'Q', 0.6, 0.6); k.drum(0.05, 'W', 0.4, 0.9); },
  step_boot: (k) => { k.drum(0, 'O', 0.3, R(1.35, 1.5)); k.drum(0.003, 'A', 0.1, R(1, 1.15)); k.drum(0.03, 'W', 0.16, R(1.2, 1.4)); },
  // ---- the Counting House
  press_tick: (k) => { k.drum(0, 'Q', 0.6, 0.7); k.drum(0.06, 'W', 0.34, 1.05); hiss(k, 0.02, 0.16, 0.12, 2600); },
  press_down: (k) => { k.drum(0, 'G', 0.8, 0.95); slab(k, 0, 0.95, 0.52); k.drum(0, 'P', 0.9, 0.62); k.noise(0, { dur: 0.3, type: 'lowpass', f: 1500, f2: 160, vol: 0.4, a: 0.003 }); k.drum(0.1, 'A', 0.1, 0.5); },
  press_up: (k) => { hiss(k, 0, 0.36, 0.2, 2100); hinge(k, 0.03, 150, 0.26, 0.05); k.drum(0.32, 'W', 0.34, 0.8); },
  /** You; and there is a word on you now. */
  stamped: (k) => { k.noise(0, { dur: 0.05, f: 900, vol: 0.2, q: 0.7 }); k.drum(0.02, 'P', 1, 0.6); k.drum(0.02, 'G', 0.7, 0.9); slab(k, 0.02, 0.7, 0.6); voice(k, 0.05, { pts: [[0, 460], [0.05, 300], [0.12, 210]], dur: 0.13, type: 'triangle', form: [[700, 420], 1200], vol: 0.4, a: 0.006, body: 0.8 }); k.noise(0.2, { dur: 0.3, f: 1400, f2: 700, vol: 0.1, q: 1.4, a: 0.05 }); k.bell(0.62, 88, 0.24); },
  lever8: (k) => { hinge(k, 0, 160, 0.16, 0.08); k.drum(0.15, 'W', 0.6, 0.72); slab(k, 0.18, 0.75, 0.85); k.tone(0.24, { pts: [[0, 98], [0.4, 147]], dur: 0.5, type: 'sawtooth', lp: 700, vol: 0.08, a: 0.06, trem: [24, 0.5] }); k.bell(0.22, 76, 0.16); },
  hall_fall: (k) => { k.noise(0, { dur: 0.3, f: 500, f2: 1600, vol: 0.14, q: 0.8, a: 0.12 }); for (let i = 0; i < 16; i++) k.noise(0.28 + i * 0.03 + R(0, 0.02), { dur: R(0.06, 0.16), f: R(1400, 3000), f2: R(900, 1500), vol: R(0.06, 0.14), q: 0.7, a: 0.008 }); k.noise(0.28, { dur: 0.4, type: 'lowpass', f: 700, f2: 180, vol: 0.4, a: 0.01 }); },
  typewriter: (k) => { let d = 0; for (let i = 0; i < 9; i++) { k.drum(d, 'N', R(0.3, 0.5), R(0.8, 1)); k.drum(d + 0.012, 'W', 0.2, 1.6); d += R(0.07, 0.13) + (i % 4 === 3 ? 0.1 : 0); } },
  type_bell: (k) => { k.bell(0, 88, 0.5); k.drum(0.22, 'W', 0.3, 1); k.noise(0.24, { dur: 0.3, f: 1300, f2: 2600, vol: 0.12, q: 1.6, a: 0.02, trem: [44, 0.8, 'square'] }); k.drum(0.55, 'W', 0.6, 0.9); },
  /** All the way down to the floor, and on to somebody's shoes. */
  form_long: (k) => { k.noise(0, { dur: 0.12, f: 2400, vol: 0.16, q: 0.8, a: 0.01 }); for (let i = 0; i < 15; i++) k.noise(0.12 + i * 0.075, { dur: 0.09, f: 1700 + (i % 3) * 300, f2: 1200, vol: 0.13 * (1 - i * 0.03), q: 0.9, a: 0.02 }); k.noise(1.32, { dur: 0.16, type: 'lowpass', f: 900, f2: 400, vol: 0.2, a: 0.01 }); k.noise(1.5, { dur: 0.3, f: 1500, f2: 800, vol: 0.06, q: 0.8, a: 0.08 }); },
  form_sign: (k) => { let d = 0; for (const s of [0.12, 0.08, 0.2, 0.09, 0.14]) { k.noise(d, { dur: s, f: R(3000, 3800), f2: R(2400, 3200), vol: 0.12, q: 1.3, a: 0.015 }); d += s + 0.02; } for (let i = 0; i < 5; i++) k.noise(d + 0.14 + i * 0.055, { dur: 0.045, f: 3400, f2: 4000, vol: 0.09, q: 1.6, a: 0.01 }); /* the flower */ k.drum(d + 0.5, 'Q', 0.4, 0.7); },
  form_stamp: (k) => { k.drum(0, 'L', 0.2, 1); k.drum(0.12, 'P', 0.95, 0.9); k.drum(0.12, 'W', 0.4, 0.7); k.noise(0.3, { dur: 0.14, f: 1800, f2: 1200, vol: 0.08, q: 0.8, a: 0.03 }); },
  // ---- doors and lifts
  shop_open: (k) => { k.drum(0, 'W', 0.3, 1.2); hinge(k, 0.03, 260, 0.2, 0.03); [84, 88, 91].forEach((m, i) => k.bell(0.06 + i * 0.07, m, 0.3 - i * 0.05)); },
  shop_shut: (k) => { k.noise(0, { dur: 0.16, type: 'lowpass', f: 600, f2: 260, vol: 0.2, a: 0.05 }); k.drum(0.15, 'O', 0.5, 1.2); k.drum(0.16, 'W', 0.4, 0.9); k.bell(0.18, 91, 0.2); k.bell(0.27, 84, 0.12); },
  /** You try the handle. It says please; you are too polite. */
  please_dont: (k) => { [0, 0.13].forEach((d) => k.drum(d, 'W', 0.44, 1.05)); [79, 76, 79].forEach((m, i) => k.bell(0.3 + i * 0.13, m, 0.26, 'glass')); },
  cage_shut: (k) => { for (let i = 0; i < 9; i++) k.drum(i * 0.036, 'W', 0.2 + i * 0.03, 1.5 - i * 0.05); k.noise(0, { dur: 0.36, f: 2400, f2: 1600, vol: 0.09, q: 1, trem: [28, 0.8, 'square'] }); slab(k, 0.36, 0.6, 1); k.drum(0.45, 'Q', 0.5, 0.9); },
  cage_go: (k) => { k.bell(0, 81, 0.4); slab(k, 0.2, 0.5, 0.8); k.tone(0.2, { pts: [[0, 55], [0.8, 110], [1.4, 116]], dur: 1.5, type: 'sawtooth', lp: 620, vol: 0.13, a: 0.2, trem: [17, 0.4] }); wood(k, 0.25, 0.5, 0.05, 130); },
  cage_stop: (k) => { k.tone(0, { pts: [[0, 114], [0.5, 60]], dur: 0.55, type: 'sawtooth', lp: 560, vol: 0.12, a: 0.03, trem: [15, 0.4] }); slab(k, 0.5, 0.6, 0.85); k.drum(0.6, 'W', 0.3, 0.9); k.bell(0.62, 88, 0.42); },
  button8: (k) => { k.drum(0, 'Q', 0.5, 0.6); k.drum(0.05, 'W', 0.4, 1.4); k.tone(0.08, { f: 660, dur: 0.14, vol: 0.05, a: 0.004, type: 'triangle' }); },
  // ---- steam and iron
  steam_puff: (k) => hiss(k, 0, R(0.3, 0.44), 0.26, R(2300, 3000)),
  steam_long: (k) => { k.drum(0, 'W', 0.4, 0.9); hiss(k, 0.03, 2.2, 0.26, 2800); k.tone(0.05, { f: 2900, f2: 2500, dur: 1.8, vol: 0.012, a: 0.1 }); },
  valve: (k) => { [0, 0.24, 0.5].forEach((d) => hinge(k, d, 330, 0.17, 0.05)); hiss(k, 0.72, 0.5, 0.2, 2200); k.drum(0.7, 'O', 0.4, 1.3); },
  tram_bell: (k) => { [0, 0.2].forEach((d) => { k.bell(d, 79, 0.6); k.drum(d, 'A', 0.1, 1.5); }); },
  crane: (k) => { slab(k, 0, 0.5, 0.75); for (let i = 0; i < 14; i++) k.drum(0.15 + i * 0.09, 'W', 0.24, 0.85 + (i % 2) * 0.1); k.tone(0.1, { pts: [[0, 73], [0.5, 98], [1.4, 92]], dur: 1.5, type: 'sawtooth', lp: 480, vol: 0.14, a: 0.2, trem: [22, 0.5] }); wood(k, 1.3, 0.5, 0.08, 74); },
  net_bounce: (k) => { k.tone(0, { pts: [[0, 96], [0.12, 62], [0.4, 150], [0.62, 108]], dur: 0.66, vol: 0.34, a: 0.02 }); for (let i = 0; i < 5; i++) wood(k, 0.02 + i * 0.07, 0.12, 0.06, 150 + i * 20); k.noise(0, { dur: 0.3, type: 'lowpass', f: 800, f2: 260, vol: 0.24, a: 0.01 }); },
  /** "Yes, of course" and down. The air goes by, and somebody's cup of tea with it. */
  hole_fall: (k) => { k.noise(0, { dur: 2.2, f: 420, f2: 1500, f3: 260, vol: 0.4, q: 0.7, a: 0.5 }); k.tone(0, { pts: [[0, 620], [2, 150]], dur: 2.1, vol: 0.06, a: 0.2, trem: [7, 0.3] }); k.tone(0.9, { f: 2350, dur: 0.24, vol: 0.05, a: 0.001 }); k.tone(1.24, { f: 2350, dur: 0.2, vol: 0.02, a: 0.001 }); },
  // ---- bolts out of the sky
  bolt_mark: (k) => { [0, 0.24, 0.42, 0.56].forEach((d, i) => { k.tone(d, { f: 740, dur: 0.09, type: 'square', lp: 2400, vol: 0.07 + i * 0.012, a: 0.002 }); k.drum(d, 'W', 0.3, 1.2); }); },
  bolt_fall: (k) => { k.tone(0, { pts: [[0, 2300], [0.6, 620]], dur: 0.62, vol: 0.1, a: 0.12, trem: [31, 0.4] }); k.noise(0, { dur: 0.6, f: 2600, f2: 700, vol: 0.2, q: 1.2, a: 0.4 }); },
  bolt_land: (k) => { slab(k, 0, 1, 0.62); k.drum(0, 'K', 0.9, 0.9); k.crackle(0, 12, 0.3, 0.16, 1500, 5000); [0.12, 0.2, 0.26].forEach((d, i) => k.drum(d, 'A', 0.16 - i * 0.04, 0.9)); k.tone(0.01, { f: 466, f2: 452, dur: 0.8, type: 'triangle', vol: 0.09, a: 0.002, trem: [27, 0.7] }); /* it goes on shaking */ },
  // ---- people
  /** In white gloves, and for exactly as long as is polite. */
  gloves_clap: (k) => { for (let i = 0; i < 26; i++) { const d = 0.05 + i * 0.075 + R(0, 0.05); k.noise(d, { dur: 0.05, f: R(700, 1100), vol: 0.2 * Math.min(1, i / 5, (26 - i) / 6), q: 0.8, a: 0.004 }); k.drum(d, 'L', 0.12, R(0.8, 1.2)); } },
  hat_on: (k) => { k.noise(0, { dur: 0.12, f: 900, f2: 500, vol: 0.13, q: 0.8, a: 0.04 }); k.noise(0.13, { dur: 0.09, type: 'lowpass', f: 700, f2: 260, vol: 0.36, a: 0.006 }); k.tone(0.13, { f: 165, f2: 120, dur: 0.1, vol: 0.18, a: 0.004 }); k.bell(0.24, 86, 0.12, 'glass'); },
  hat_off: (k) => { const m = [93, 91, 88, 86, 84, 81, 79, 76, 72][clamp(Math.floor(k.n), 0, 8)]; k.noise(0, { dur: 0.1, f: 600, f2: 1300, vol: 0.16, q: 0.8, a: 0.03 }); k.tone(0.06, { f: 260, f2: 520, dur: 0.06, vol: 0.2, a: 0.003 }); k.bell(0.09, m, 0.28); },
  hats_sway: (k) => { [0, 0.34, 0.6].forEach((d, i) => { wood(k, d, 0.24, 0.04, 210 + i * 30); k.noise(d, { dur: 0.2, f: 700, f2: 1000, vol: 0.05, q: 0.8, a: 0.08 }); }); k.bell(0.2, 91, 0.07); k.bell(0.62, 88, 0.06); },
  piano_wrong: (k) => { [60, 61, 66, 67].forEach((m) => k.plank(R(0, 0.02), m, 0.7)); k.drum(0, 'O', 0.4, 0.9); k.drum(0.4, 'W', 0.4, 0.8); },
  /** It has stood in the street for a year. He sits down; and it is a waltz, and it is his. */
  piano_right: (k) => { k.till(9); const s = st(k), key = (d, m, v) => { k.e.hammer(k.o, k.t + d, m + s, v, 0.9); }; [[48, 64, 67], [47, 62, 67], [45, 60, 64], [43, 59, 62], [41, 57, 60], [48, 60, 64], [43, 59, 65], [48, 60, 64]].forEach(([b, x, y], i) => { key(i, b, 0.5); key(i + 0.33, x, 0.26); key(i + 0.33, y, 0.26); key(i + 0.66, x, 0.24); key(i + 0.66, y, 0.24); }); [[0, 76], [0.66, 77], [1, 79], [2, 76], [2.66, 74], [3, 71], [4, 69], [4.33, 72], [4.66, 77], [5, 76], [5.66, 72], [6, 74], [6.33, 71], [6.66, 67], [7, 72]].forEach(([d, m]) => key(d, m, 0.62)); },
  oil_can: (k) => { [0, 0.22, 0.44].forEach((d) => { k.tone(d, { pts: [[0, 330], [0.05, 520], [0.1, 300]], dur: 0.11, type: 'triangle', vol: 0.12, a: 0.004 }); k.drum(d, 'Q', 0.3, 0.6); }); k.tone(0.6, { f: 420, f2: 260, dur: 0.12, vol: 0.12, a: 0.02 }); hinge(k, 0.74, 240, 0.12, 0.02); },
  lamp_oil: (k) => { const m = 64 + [0, 3, 5, 7, 10, 12, 15][clamp(Math.floor(k.n), 0, 6)]; k.drum(0, 'Q', 0.4, 0.8); k.noise(0.05, { dur: 0.3, f: 800, f2: 2200, vol: 0.16, q: 0.9, a: 0.06 }); k.bell(0.14, m, 0.36); k.bell(0.18, m + 12, 0.18, 'glass'); k.tone(0.14, { f: hz(m), dur: 1.2, vol: 0.05, a: 0.15, type: 'triangle' }); },
  say_no: (k) => say(k, 0.02, k.n, 0.62),
  uncle_horn: (k) => { [0, 0.2].forEach((d, i) => k.tone(d, { pts: [[0, 180], [0.05, i ? 262 : 220], [i ? 0.5 : 0.14, i ? 254 : 214]], dur: i ? 0.55 : 0.16, type: 'sawtooth', lp: 1700, vol: 0.13, a: 0.02, trem: [31, 0.4] })); k.crackle(0.8, 5, 0.3, 0.08, 2000, 4000); },
  fire_light: (k) => { k.noise(0, { dur: 0.3, type: 'highpass', f: 2600, vol: 0.16, a: 0.01 }); k.noise(0.2, { dur: 1.6, type: 'lowpass', f: 300, f2: 900, f3: 500, vol: 0.4, a: 0.5 }); k.crackle(0.4, 18, 1.6, 0.14, 900, 3200); },
  // ---- the platform, the button, and the word
  /** She says it. It is not loud. */
  no_word: (k) => { k.till(5); k.e.hum(k.o, k.t + 0.01, WORD + st(k), 3, 1.7, null); k.tone(0.02, { f: hz(WORD), dur: 4, type: 'triangle', vol: 0.09, a: 0.12, hold: 1.4, trem: [6.5, 0.22] }); k.bell(0.02, WORD, 0.28, 'glass'); },
  /** "Would you mind?" There are more of them every time, and they are kinder every time. */
  mno_ask: (k) => { const n = clamp(Math.floor(k.n), 0, 5); for (let i = 0; i <= n * 2; i++) { const [f, type] = NOS[(i * 3 + n) % 8], d = i * 0.05 + R(0, 0.03), v = 0.4 / Math.sqrt(1 + n * 1.4); [[0, 1, 1.05, 0.14], [0.17, 1.08, 1.02, 0.12], [0.32, 1.1, 1.42, 0.34]].forEach(([t, a, b, s]) => voice(k, d + t, { pts: [[0, f * a], [s, f * b]], dur: s + 0.02, type, form: [[440, 600], [1150, 1500], 2500], vol: v, a: 0.03, q: 3.4, breath: 0.25, body: 0.55 })); } k.bell(0.02, 84, 0.12, 'glass'); },
  mno_yes: (k) => { [72, 76, 79].forEach((m, i) => k.bell(i * 0.06, m, 0.3)); k.noise(0.3, { dur: 0.24, type: 'lowpass', f: 500, f2: 260, vol: 0.2, a: 0.06 }); k.drum(0.5, 'O', 0.4, 1.3); /* one step to the side */ },
  mno_letter: (k) => { k.drum(0, 'Q', 0.4, 0.55 + (k.n % 5) * 0.05); k.tone(0.02, { f: 520 - (k.n % 13) * 22, f2: 300 - (k.n % 13) * 12, dur: 0.16, type: 'triangle', vol: 0.09, a: 0.004 }); k.drum(0.3, 'N', 0.12, 0.7); },
  // ---- it rings; it is for you
  trunk_ring: (k) => { [0, 0.27].forEach((d) => { k.tone(d, { f: 1180, dur: 0.2, vol: 0.1, a: 0.003, hold: 0.17, trem: [24, 0.95, 'square'] }); for (let i = 0; i < 5; i++) k.bell(d + i * 0.042, 86, 0.14); }); k.drum(0.56, 'W', 0.5, 1); },
  // ---- thimbles
  thimble_roll: (k) => { for (let i = 0, d = 0; i < 13; i++) { k.tone(d, { f: 2700 + (i % 2) * 240, dur: 0.05, vol: 0.05 * (1 - i * 0.05), a: 0.001 }); k.drum(d, 'N', 0.08, 1); d += 0.05 + i * 0.012; } },
  thimble_open: (k) => { k.drum(0, 'Q', 0.4, 0.9); k.tone(0.05, { f: 880, f2: 1760, dur: 0.06, vol: 0.1, a: 0.002 }); [83, 88, 95].forEach((m, i) => k.bell(0.09 + i * 0.09, m, 0.3 - i * 0.05, 'glass')); k.noise(0.06, { dur: 0.7, f: 2200, f2: 4200, vol: 0.03, q: 0.8, a: 0.2 }); },
  thimble_no: (k) => { k.tone(0, { f: 880, f2: 1760, dur: 0.05, vol: 0.06, a: 0.002 }); say(k, 0.1, [2, 1, 4, 3, 5, 6][clamp(Math.floor(k.n), 0, 5)], 0.42, 0.3); k.bell(0.12, 88, 0.08, 'glass'); },
  /** Out of the windows, over the roofs, and upside down: No! No. No, thank you. No! */
  thimbles_home: (k) => { for (let i = 0; i < 22; i++) { const d = 0.1 + i * 0.21 + R(0, 0.1); k.bell(d, [76, 79, 83, 84, 88, 91][i % 6], 0.12, 'glass'); say(k, d + 0.06, i * 5 + (i >> 3), 0.16 + 0.1 * Math.sin(i / 22 * 3.1), R(0.2, 0.32)); } },
  // ---- Nonesuch. As big as a house, and you hardly hear her
  cat_step: (k) => { k.noise(0, { dur: 0.26, type: 'lowpass', f: 240, f2: 90, vol: 0.7, a: 0.03 }); k.tone(0, { f: 58, f2: 40, dur: 0.22, vol: 0.36, a: 0.02 }); k.drum(0.16, 'L', 0.05, 0.6); },
  cat_sit: (k) => { k.noise(0, { dur: 0.6, type: 'lowpass', f: 300, f2: 110, vol: 0.6, a: 0.2 }); k.tone(0.25, { f: 52, f2: 36, dur: 0.4, vol: 0.5, a: 0.04 }); k.noise(0.7, { dur: 0.4, f: 700, f2: 380, vol: 0.06, q: 0.6, a: 0.15 }); /* and the tail, round */ },
  cat_paw: (k) => { k.noise(0, { dur: 0.24, type: 'lowpass', f: 420, f2: 160, vol: 0.4, a: 0.08 }); k.tone(0.16, { f: 82, f2: 60, dur: 0.16, vol: 0.3, a: 0.01 }); },
  cat_wash: (k) => { k.noise(0, { dur: 0.34, f: 1500, f2: 2500, vol: 0.24, q: 0.8, a: 0.05, trem: [46, 0.75, 'square'] }); k.noise(0.02, { dur: 0.3, type: 'lowpass', f: 520, f2: 300, vol: 0.3, a: 0.05 }); k.drum(0.33, 'L', 0.16, 0.7); },
  /** She looks straight at everybody. There is no sound for that; a chair creaks. */
  cat_look: (k) => { wood(k, 0, 0.3, 0.04, 170); k.tone(0.5, { pts: [[0, 392], [0.12, 440], [0.3, 370]], dur: 0.32, type: 'triangle', vol: 0.05, a: 0.05 }); },
  cat_window: (k) => { k.noise(0, { dur: 0.9, type: 'lowpass', f: 260, f2: 620, f3: 200, vol: 0.4, a: 0.35 }); wood(k, 0.2, 0.5, 0.06, 120); k.bell(0.5, 91, 0.1, 'glass'); k.bell(0.62, 95, 0.06, 'glass'); SFX8.cat_step({ ...k }); },
  cat_purr: (k) => { for (const [d, s, f] of [[0, 1, 27], [1.08, 1.2, 24]]) { k.noise(d, { dur: s, type: 'lowpass', f: 300, f2: 220, vol: 0.9, a: 0.15, hold: s * 0.6, trem: [f, 0.95, 'square'] }); k.tone(d, { f: 62, dur: s, type: 'triangle', vol: 0.3, a: 0.2, hold: s * 0.5, trem: [f, 0.9, 'square'] }); } },
  /** One paw. A little. And a little more. */
  cat_push: (k) => { [[0, 0.4], [0.8, 0.5], [1.7, 1]].forEach(([d, s], i) => { groan8(k, d, 52 + i * 5, s, 0.22 + i * 0.05); k.noise(d, { dur: s, f: 1100, f2: 800, vol: 0.1, q: 3, a: 0.05, trem: [23, 0.7] }); }); },
  collar_tag: (k) => { [0, 0.09, 0.22].forEach((d, i) => { k.tone(d, { f: 2850 - i * 130, dur: 0.3, vol: 0.07, a: 0.001 }); k.bell(d, 93 - i * 2, 0.12, 'glass'); }); k.drum(0.05, 'L', 0.12, 0.8); },
  // ---- the great penny
  penny_creak: (k) => { groan8(k, 0, 41, 1.9, 0.3); groan8(k, 0.5, 62, 1.1, 0.14); k.e.bell(k.o, k.t + 0.2, 41, 0.3); },
  penny_go: (k) => { groan8(k, 0, 55, 0.5, 0.3); slab(k, 0.44, 0.9, 0.5); k.bell(0.46, 38, 0.8); k.noise(0.4, { dur: 1.2, type: 'lowpass', f: 700, f2: 130, vol: 0.5, a: 0.1 }); },
  /** It turns as it comes; you hear every turn. At 3.1 s it is in the hole, and rings on the wall of it; and then it is a long way down. */
  penny_fall: (k) => { k.till(7.6); for (let i = 0; i < 9; i++) { const d = i * 0.36; k.noise(d, { dur: 0.32, type: 'lowpass', f: 260 + i * 60, f2: 120, vol: 0.2 + i * 0.045, a: 0.13 }); k.tone(d, { pts: [[0, 82 + i * 3], [0.16, 110 + i * 3], [0.32, 82 + i * 3]], dur: 0.33, type: 'triangle', vol: 0.05 + i * 0.012, a: 0.1 }); }
    [[3.1, 1, 38], [3.52, 0.8, 41], [3.98, 0.62, 38], [4.5, 0.44, 43]].forEach(([d, v, m]) => { k.bell(d, m, v); k.drum(d, 'G', v * 0.8, 0.8); k.drum(d, 'A', v * 0.24, 0.45); }); k.noise(4.6, { dur: 2.4, f: 900, f2: 260, vol: 0.18, q: 0.7, a: 0.8 }); k.tone(4.6, { pts: [[0, 330], [2.3, 110]], dur: 2.4, vol: 0.035, a: 0.4 }); },
  penny_splash: (k) => { k.till(5); k.drum(0, 'G', 1, 0.6); k.drum(0, 'K', 1, 0.6); k.noise(0, { dur: 2.6, type: 'lowpass', f: 3200, f2: 240, vol: 0.9, a: 0.02 }); k.noise(0.25, { dur: 2, f: 2600, f2: 1200, vol: 0.3, q: 0.4, a: 0.5 }); for (let i = 0; i < 16; i++) k.drum(1 + i * 0.11 + R(0, 0.06), 'Y', 0.3 - i * 0.014, R(0.6, 1.3)); k.bell(0.05, 38, 0.3); },
};
/** Iron that would rather not. */
const groan8 = (k, d, f, s, v = 0.2) => { k.tone(d, { pts: [[0, f], [s * 0.3, f * 1.24], [s * 0.62, f * 0.95], [s, f * 1.14]], dur: s + 0.08, type: 'sawtooth', lp: f * 7, vol: v, a: s * 0.2, trem: [R(13, 19), 0.88, 'square'] }); k.noise(d, { dur: s, type: 'lowpass', f: f * 5, f2: f * 3, vol: v * 0.5, a: s * 0.3, trem: [17, 0.7] }); };
export const GAIN8 = { train_in: 0.75, train_stand: 1.3, train_out: 0.8, train_whistle: 0.75, ride_door: 0.8, ticket_punch: 1.5, spark_brake: 2.5, boots_on: 0.9, boots_off: 4, boots_let: 2.8, step_boot: 2.4, press_tick: 2.6, press_down: 0.8, press_up: 1.4, stamped: 0.8, lever8: 0.8, hall_fall: 2, form_long: 3, form_sign: 2.4, shop_open: 1.2, cage_shut: 0.75, cage_go: 0.85, cage_stop: 0.8, button8: 3, steam_puff: 2.4, steam_long: 1.1, net_bounce: 1.6, bolt_mark: 1.5, bolt_fall: 1.5, bolt_land: 0.85, gloves_clap: 2, hat_on: 2.6, hat_off: 1.7, hats_sway: 3.5, oil_can: 1.6, lamp_oil: 1.4, say_no: 0.8, uncle_horn: 3.2, fire_light: 1.4, piano_right: 1.5, no_word: 0.3, rung_four: 0.6, signal_ding: 0.8, signal_by: 1.6, mno_ask: 0.8, mno_letter: 3, thimble_roll: 3, thimble_no: 0.7, thimbles_home: 0.8, cat_step: 4.5, cat_paw: 1.6, cat_wash: 3, cat_look: 3, cat_window: 1.8, cat_push: 1.3, collar_tag: 1.4, penny_creak: 1.3 };
export const ALIAS8 = { train: 'train_in', train_stop: 'feet_down', punch_ticket: 'ticket_punch', punch: 'ticket_punch', boots: 'boots_on', steam: 'steam_puff', press: 'press_down', sign: 'form_sign', cage: 'cage_go', bolt: 'bolt_land', piano: 'piano_right', oil: 'oil_can', no: 'say_no', rung: 'rung_four', thimble: 'thimble_open', wash: 'cat_wash', purr: 'cat_purr', please: 'please_dont', splash_penny: 'penny_splash', city_crane: 'crane' };
/** Everyday words that mean something else here. */
export const HERE8 = { lever: 'lever8', door_open: 'shop_open', door_shut: 'shop_shut', wire_on: 'boots_on', wire_off: 'boots_off', step_metal: 'step_boot', step_brass: 'step_boot', lift_bell: 'tram_bell', lift_up: 'cage_go', lift_stop: 'cage_stop' };

/* ------------------------------------------------------------------ cries */
export const CRIES8 = {
  chuffin(k) { // a very small train. And it is a bird after all
    hiss(k, 0, 0.12, 0.3, 3400); pipe(k, 0.1, 0.26, 1180, 0.16); [0.42, 0.52].forEach((d) => hiss(k, d, 0.08, 0.26, 3000)); voice(k, 0.64, { pts: [[0, 700], [0.06, 960], [0.16, 760]], dur: 0.18, type: 'triangle', form: [[800, 1100], 2100], vol: 0.6, a: 0.01, body: 0.6 }); },
  funnelmar(k) { // two funnels, a chord apart, and it is exactly on time
    pipe(k, 0, 0.3, 196, 0.2); pipe(k, 0.4, 1.15, 196, 0.24); pipe(k, 0.44, 1.05, 294, 0.12); voice(k, 1.2, { pts: [[0, 520], [0.15, 740], [0.6, 430]], dur: 0.65, type: 'triangle', form: [[900, 1300], 2300], vol: 0.42, a: 0.05, trem: [11, 0.4] }); hiss(k, 1.5, 0.5, 0.24, 1900); },
  boltergeist(k) { // it counts itself. One short. Ooh
    for (let i = 0; i < 9; i++) { k.drum(i * 0.055, 'N', 0.36, 0.7 + (i % 4) * 0.1); k.tone(i * 0.055, { f: 1500 + (i * 370) % 900, dur: 0.1, vol: 0.05, a: 0.001 }); } voice(k, 0.62, { pts: [[0, 340], [0.2, 520], [0.6, 300]], dur: 0.62, type: 'triangle', form: [[340, 440], 800], vol: 0.7, a: 0.08, trem: [7, 0.4], body: 0.8 }); k.tone(1.24, { f: 1900, dur: 0.12, vol: 0.1, a: 0.001 }); },
  scraphantom(k) { // the whole junk shop moans, and something goes on turning
    voice(k, 0.05, { pts: [[0, 98], [0.5, 147], [1.6, 82]], dur: 1.7, form: [[300, 520], [700, 900], 2100], vol: 0.8, a: 0.2, trem: [6.5, 0.4], breath: 0.4 }); for (let i = 0; i < 16; i++) k.drum(R(0, 0.06) + i * 0.09, pick(['A', 'W', 'N', 'O']), R(0.14, 0.34), R(0.7, 1.4)); for (let i = 0; i < 12; i++) k.drum(1 + i * (0.05 + i * 0.008), 'Q', 0.4 - i * 0.025, 0.9); k.bell(0.4, 62, 0.26); },
  magnettle(k) { // three spoons come. Tink, tink, tink. "Hee"
    k.tone(0, { pts: [[0, 110], [0.3, 180]], dur: 0.34, type: 'sawtooth', lp: 700, vol: 0.16, a: 0.08, trem: [44, 0.6] }); [0.3, 0.4, 0.47].forEach((d, i) => { k.tone(d, { f: 2300 + i * 260, dur: 0.24, vol: 0.16, a: 0.001 }); k.drum(d, 'N', 0.3, 0.9); }); [0.64, 0.76].forEach((d) => voice(k, d, { pts: [[0, 780], [0.05, 980], [0.1, 860]], dur: 0.11, type: 'triangle', form: [420, 2300], vol: 0.5, a: 0.01, body: 0.4 })); },
  magnifig(k) { // boughs, and everything on them; and a deep, kind, puzzled hum: was this yours?
    wood(k, 0, 0.8, 0.2, 58); k.noise(0.1, { dur: 0.9, f: 1500, f2: 900, vol: 0.18, q: 0.6, a: 0.25 }); for (let i = 0; i < 9; i++) k.tone(0.2 + i * 0.08, { f: 1400 + (i * 530) % 1500, dur: 0.24, vol: 0.05, a: 0.001 }); [[0.7, 110, 123, 0.42], [1.2, 104, 165, 0.7]].forEach(([d, f, f2, s]) => voice(k, d, { pts: [[0, f], [s, f2]], dur: s, form: [[360, 480], [760, 900], 2200], vol: 0.8, a: 0.08, body: 0.9 })); },
  boarrow(k) { // snuffle, snuffle. The clock on its back strikes the wrong hour
    [0, 0.13, 0.24].forEach((d) => k.noise(d, { dur: 0.09, type: 'lowpass', f: 700, f2: 300, vol: 0.5, a: 0.02, trem: [38, 0.8, 'square'] })); voice(k, 0.4, { pts: [[0, 220], [0.08, 330], [0.24, 190]], dur: 0.26, form: [[600, 380], 1300], vol: 0.72, a: 0.02, trem: [33, 0.5] }); [0.7, 0.92].forEach((d) => k.bell(d, 79, 0.24)); k.drum(0.5, 'W', 0.3, 1.2); },
  tuskpayer(k) { // he clears his throat, turns a page, and it is a very large throat. STAMP
    [0, 0.24].forEach((d) => voice(k, d, { pts: [[0, 74], [0.08, 98], [0.18, 66]], dur: 0.2, form: [[420, 300], 900], vol: 0.9, a: 0.02, trem: [24, 0.7], breath: 0.5 })); k.noise(0.56, { dur: 0.18, f: 1800, f2: 1100, vol: 0.2, q: 0.8, a: 0.05 }); voice(k, 0.82, { pts: [[0, 82], [0.3, 110], [0.8, 65]], dur: 0.85, form: [[520, 340], [1000, 760], 2100], vol: 0.95, a: 0.06, trem: [19, 0.5], breath: 0.3 }); k.drum(1.72, 'P', 1, 0.7); k.drum(1.72, 'O', 0.9, 0.7); },
  stampony(k) { // four seals, one after another, very neatly; and it is proud of them
    [0, 0.1, 0.26, 0.36].forEach((d, i) => { k.drum(d, 'P', 0.5, 1.3 + (i % 2) * 0.12); k.noise(d + 0.02, { dur: 0.05, f: 1800, vol: 0.08, q: 1 }); }); voice(k, 0.54, { pts: [[0, 520], [0.1, 780], [0.3, 640], [0.5, 480]], dur: 0.52, type: 'triangle', form: [[700, 950], 1900], vol: 0.66, a: 0.02, trem: [15, 0.45] }); },
  stampede(k) { // PAID. PAID. And the ground says it back
    [0, 0.34, 0.6].forEach((d, i) => { k.drum(d, 'G', 0.9, 0.9 - i * 0.05); k.drum(d, 'P', 1, 0.6); k.drum(d, 'O', 0.9, 0.62); }); voice(k, 0.72, { pts: [[0, 165], [0.25, 262], [0.8, 220], [1.3, 131]], dur: 1.35, form: [[640, 860], [1200, 1500], 2500], vol: 0.8, a: 0.05, trem: [13, 0.5], breath: 0.25 }); hiss(k, 1.7, 0.4, 0.2, 1500); },
  pigeonhole(k) { // croo-croo. A little door. It is for you
    [[0, 0.24], [0.3, 0.42]].forEach(([d, s]) => voice(k, d, { pts: [[0, 330], [s * 0.4, 440], [s, 350]], dur: s, type: 'triangle', form: [440, 780], vol: 0.8, a: 0.04, trem: [27, 0.65], body: 0.9 })); hinge(k, 0.8, 420, 0.1, 0.05); k.drum(0.94, 'W', 0.44, 1.5); k.noise(1, { dur: 0.14, f: 2200, f2: 1500, vol: 0.14, q: 0.9, a: 0.02 }); },
  trunkcall(k) { // ring ring. Ring ring. And then you wish that you had not picked up
    [0, 0.5].forEach((d) => k.tone(d, { f: 1180, dur: 0.36, vol: 0.12, a: 0.004, hold: 0.3, trem: [22, 0.95, 'square'] })); [0, 0.5].forEach((d) => { for (let i = 0; i < 8; i++) k.bell(d + i * 0.045, 86, 0.12); }); k.drum(0.94, 'W', 0.5, 1); voice(k, 1.05, { pts: [[0, 196], [0.2, 392], [0.7, 440], [1.2, 294]], dur: 1.25, form: [[700, 1100], [1700, 2100], 3000], vol: 0.66, a: 0.06, trem: [25, 0.35], breath: 0.2 }); k.noise(1.05, { dur: 1.2, f: 1900, vol: 0.08, q: 4, trem: [50, 0.8] }); },
  cashmere(k) { // soft paper, soft wool; "Me-e-eh", and it means it kindly
    for (let i = 0; i < 6; i++) k.noise(i * 0.05, { dur: 0.08, f: 1700 + (i % 2) * 500, vol: 0.1, q: 0.8, a: 0.02 }); voice(k, 0.26, { pts: [[0, 294], [0.12, 370], [0.8, 330], [1, 294]], dur: 1.02, type: 'triangle', form: [[560, 760], 1700, 2600], vol: 0.8, a: 0.05, trem: [7.4, 0.55], body: 0.6 }); k.drum(1.2, 'J', 0.16, 1); },
  millipaid(k) { // forty shoes, one whistle, and under it, very low, somebody who is only trying to be on time
    for (let i = 0; i < 26; i++) k.drum(i * 0.032, 'W', 0.2 + i * 0.012, R(0.7, 1.1)); pipe(k, 0.7, 0.5, 330, 0.16); pipe(k, 1.3, 1.5, 330, 0.2); voice(k, 1.2, { pts: [[0, 55], [0.6, 73], [1.8, 62]], dur: 1.9, form: [[260, 480], [640, 900], 1900], vol: 1, a: 0.2, trem: [12, 0.5], breath: 0.5, body: 0.9 }); [[0, 0], [0.5, 1], [0.7, 1], [1.2, 0], [1.7, 1], [1.9, 1]].forEach(([d, s]) => { k.drum(1 + d, 'O', 0.8, s ? 0.95 : 0.8); k.drum(1 + d, 'A', 0.12, 0.5); }); hiss(k, 2.7, 0.8, 0.3, 1700); },
  nonesuch(k) { // she looks at you for a while. Then, because she feels like it, once: "Mrr?"
    k.noise(0, { dur: 0.7, type: 'lowpass', f: 260, f2: 150, vol: 0.5, a: 0.25, trem: [25, 0.9, 'square'] }); voice(k, 0.62, { pts: [[0, 123], [0.2, 165], [0.5, 247], [0.9, 196]], dur: 0.95, form: [[420, 760], [1100, 1700], 2600], vol: 0.9, a: 0.1, q: 4, trem: [24, 0.35], body: 0.7 }); k.noise(1.5, { dur: 0.5, type: 'lowpass', f: 240, f2: 140, vol: 0.4, a: 0.12, trem: [25, 0.9, 'square'] }); },
};

/* ------------------------------------------------------------------ what lasts */
const murmur8 = (k, t, v, f = pick([131, 165, 196, 262, 294, 330])) => { [[0, 1, 0.12], [0.15, 1.1, 0.09], [0.26, 1.28, 0.24]].forEach(([d, q, s]) => k.e.tone(k.out, t + d, { f: f * q, f2: f * q * 1.06, dur: s, type: 'sawtooth', lp: 720, vol: v, a: 0.03, hold: s * 0.5 })); };
const nope = (k, t, v, f = pick([131, 165, 196, 262, 294, 330])) => k.e.tone(k.out, t, { pts: [[0, f * 0.95], [0.08, f * 1.08], [0.26, f * 0.78]], dur: 0.28, type: 'sawtooth', lp: 640, vol: v, a: 0.03 });
const licks = (k, t, v) => { k.e.noise(k.out, t, { dur: 0.34, f: 1500, f2: 2500, vol: v, q: 0.8, a: 0.05, trem: [46, 0.75, 'square'] }); k.e.noise(k.out, t, { dur: 0.3, type: 'lowpass', f: 520, f2: 300, vol: v * 1.2, a: 0.05 }); };
export const LOOPS8 = {
  /** Wheels, and what they roll on. near 0..1 (1: you are on it), speed in metres a second (about 10; 27 when nobody says stop). */
  train(k) {
    const g = k.G(0), low = k.filter('lowpass', 200, 0.6, g), hg = k.G(0), hi = k.filter('bandpass', 1500, 0.7, hg), wg = k.G(0), hum = k.osc(58, k.filter('lowpass', 420, 0.8, wg), 'sawtooth'); k.loop(k.e.white, [low, hi], 0.9); k.sway(5.2, 0.05, g.gain); k.sway(0.5, 0.03, hg.gain); let near = 0, v = 0;
    return { set(q, t) { near = clamp(q.near ?? 1); v = clamp((q.speed ?? 10) / 27, 0, 1.1); go(g.gain, near * (0.14 + 0.5 * v), t, 0.2); go(low.frequency, 150 + 420 * v, t, 0.2); go(hg.gain, near * near * (0.012 + 0.09 * v), t, 0.2); go(hi.frequency, 1000 + 1700 * v, t, 0.2); go(wg.gain, near * (0.03 + 0.09 * v), t, 0.2); go(hum.frequency, 46 + 74 * v, t, 0.2); },
      tick: pulse(k, 0.1, (t) => { if (near > 0.1 && v > 0.02) { k.e.noise(k.out, t, { dur: 0.16, type: 'lowpass', f: 1500, f2: 420, vol: near * (0.05 + 0.1 * v), a: 0.02 }); if (v > 0.5 && Math.random() < 0.12) k.e.tone(k.out, t, { pts: [[0, 1900], [0.3, 2300], [0.7, 1700]], dur: 0.7, type: 'sawtooth', lp: 4200, vol: 0.018 * near, a: 0.15, trem: [61, 0.5] }); } return clamp(0.42 - 0.3 * v, 0.1, 0.5); }) };
  },
  /** Leather that goes round and round, and a roller that wants oil. */
  belt(k) {
    const g = k.G(0), low = k.filter('lowpass', 420, 0.6, g), cut = k.G(0.6, low); k.loop(k.e.white, cut, 0.8); k.sway(6.5, 0.4, cut.gain); k.osc(74, k.G(0.1, g), 'triangle'); let near = 0, v = 4, i = 0;
    return { set(q, t) { near = clamp(q.near ?? 1); v = Math.max(0.5, Math.abs(q.speed ?? 4)); go(g.gain, 0.34 * near, t, 0.2); go(low.frequency, 260 + 50 * v, t, 0.2); }, tick: pulse(k, 0.05, (t) => { k.e.drum(k.out, t, 'W', 0.12 * near, i % 2 ? 0.9 : 0.8); if (i++ % 6 === 0) k.e.tone(k.out, t + 0.05, { pts: [[0, 700], [0.09, 860]], dur: 0.12, type: 'triangle', vol: 0.02 * near, a: 0.02, trem: [39, 0.8, 'square'] }); return clamp(1.2 / v, 0.12, 0.8); }) };
  },
  /** Up, or down: speed in metres a second, below 0 down. Every floor goes by with a tick. */
  cage(k) {
    const g = k.G(0), hum = k.osc(92, k.filter('lowpass', 520, 0.8, g), 'sawtooth'), ng = k.G(0), low = k.filter('lowpass', 500, 0.5, ng); k.loop(k.e.white, low, 0.8); k.sway(13, 0.02, g.gain); let v = 0;
    return { set(q, t) { v = q.speed ?? 3; const a = clamp(Math.abs(v) / 6); go(g.gain, 0.05 + 0.08 * a, t, 0.2); go(hum.frequency, (v < 0 ? 66 : 82) + 44 * a, t, 0.3); go(ng.gain, 0.06 + 0.14 * a, t, 0.2); }, tick: pulse(k, 0.2, (t) => { if (Math.abs(v) > 0.2) { k.e.drum(k.out, t, 'W', 0.2, 1); k.e.drum(k.out, t + 0.04, 'A', 0.04, 0.9); } return clamp(4 / Math.max(0.6, Math.abs(v)), 0.4, 2); }) };
  },
  steam(k) {
    const g = k.G(0), hi = k.filter('bandpass', 2700, 0.5, g), lg = k.G(0.5, g), low = k.filter('lowpass', 420, 0.5, lg); k.loop(k.e.white, [hi, low], 1); k.sway(0.7, 0.03, g.gain); k.sway(0.31, 500, hi.frequency); return { set(q, t) { go(g.gain, 0.12 * clamp(q.near ?? 1), t, 0.15); } };
  },
  /** The whole city, like a glass with a wet finger on it. k 0..1. */
  ringing(k) {
    const all = [329.6, 330.9, 494, 659.3, 988.6].map((f, i) => { const g = k.G(0); return [k.osc(f, g, i < 2 ? k.e.rimWave : 'sine'), g, f]; }), lg = k.G(0); k.osc(41.2, lg); k.osc(41.9, lg); k.sway(4.4, 0.02, all[0][1].gain); let u = 0;
    return { set(q, t) { u = clamp(q.k ?? 0.5); all.forEach(([o, g, f], i) => { go(g.gain, u * [0.07, 0.07, 0.05, 0.035, 0.02][i] * clamp(u * 5 - i * 0.7), t, 0.4); go(o.frequency, f * (1 + 0.03 * u), t, 0.5); }); go(lg.gain, 0.14 * u, t, 0.4); }, tick: pulse(k, 0.4, (t) => { if (u > 0.25) k.e.drum(k.out, t, 'A', 0.05 * u, R(0.8, 1.6)); return R(0.2, 0.9) / (0.4 + u); }) };
  },
  /** People who are waiting for something, and do not mind. */
  queue(k) { let near = 0; return { set(q) { near = clamp(q.near ?? 1); }, tick: pulse(k, 0.1, (t) => { murmur8(k, t, 0.08 * near); if (Math.random() < 0.3) whisper(k.e, k.out, t + 0.3, 4, 0.05 * near); return R(0.35, 1.1); }) }; },
  /** Slowly, and without looking up. */
  washing(k) { let near = 1, i = 0; return { set(q) { near = clamp(q.near ?? 1); }, tick: pulse(k, 0.2, (t) => { licks(k, t, 0.32 * near); i++; return i % 5 === 0 ? 1.7 : R(0.62, 0.76); }) }; },
  purr(k) {
    const g = k.G(0), cut = k.G(0.5, g), low = k.filter('lowpass', 300, 0.6, cut); k.loop(k.e.white, low, 0.8); k.osc(61, k.G(0.3, cut), 'triangle'); k.sway(25.5, 0.5, cut.gain); const slow = k.sway(0.46, 0, g.gain); return { set(q, t) { const n = clamp(q.near ?? 1); go(g.gain, 0.5 * n, t, 0.4); go(slow, 0.2 * n, t, 0.4); } };
  },
  typing(k) { let near = 1, i = 0; return { set(q) { near = clamp(q.near ?? 1); }, tick: pulse(k, 0.05, (t) => { k.e.drum(k.out, t, 'N', R(0.1, 0.24) * near, R(0.75, 1)); if (Math.random() < 0.3) k.e.drum(k.out, t + 0.02, 'W', 0.1 * near, 1.6); if (++i % 40 === 0) { k.e.bell(k.out, t + 0.1, 88, 0.16 * near); return 0.7; } return R(0.05, 0.16); }) }; },
};
export const FADE8 = { train: [0.4, 0.6, 0.18], belt: [0.4, 0.5, 0.2], cage: [0.3, 0.4, 0.2], steam: [0.15, 0.4, 0.25], ringing: [1.2, 1.4, 0.5], queue: [0.8, 0.8, 0.3], washing: [0.1, 0.5, 0.5], purr: [0.8, 1, 0.2], typing: [0.4, 0.4, 0.25] };
export const DEMO8 = { train: (u) => ({ near: 1, speed: 27 * u }), belt: () => ({ near: 1, speed: 4 }), cage: (u) => ({ speed: 1 + 4 * u }), steam: () => ({ near: 1 }), ringing: (u) => ({ k: u }), queue: () => ({ near: 1 }), washing: () => ({ near: 1 }), purr: () => ({ near: 1 }), typing: () => ({ near: 1 }) };

/* ------------------------------------------------------------------ the air */
export const AIR8 = {
  // wind in four hundred metres of girders, and every one of them has a note
  girders(k, now) { k.hiss('bandpass', 420, 1.6, 0.13, [[0.07, 0.07], [0.043, 130, 'f']]); k.hiss('lowpass', 170, 0.5, 0.18, [[0.05, 0.08]]); now([4, 13], (t) => { const f = pick([82.4, 110, 123.5, 164.8]); k.e.tone(k.out, t, { f, f2: f * 1.01, dur: 3, type: 'triangle', vol: 0.03, a: 1.1, hold: 0.8, trem: [R(4, 7), 0.4] }); }); now([9, 26], (t) => k.e.bell(k.out, t, pick([40, 45, 47, 52]), 0.05)); },
  // valves that open and shut by themselves, all day
  steamair(k, now) { now([2.4, 7], (t) => k.e.noise(k.out, t, { dur: R(0.3, 1.2), f: R(2000, 3200), f2: 1100, vol: R(0.03, 0.09), q: 0.5, a: 0.02 })); now([5, 16], (t) => { const f = pick([660, 784, 988]); for (const d of [0, 0.3]) k.e.tone(k.out, t + d, { f, f2: f * 0.97, dur: 0.24, type: 'triangle', vol: 0.014, a: 0.03 }); }); },
  // the ring line, a long way round: long, short-short; and a tram bell
  fartrams(k, now) { now([6, 15], (t) => { for (let j = 0; j < 3; j++) [0, 0.52, 0.73].forEach((d, i) => { k.e.drum(k.out, t + j * 1.22 + d, 'O', 0.09 * Math.sin((j + 1) / 4 * 3.14), i ? 1 : 0.86); k.e.drum(k.out, t + j * 1.22 + d, 'W', 0.05, 0.8); }); }); now([8, 22], (t) => { for (const d of [0, 0.2]) k.e.bell(k.out, t + d, 79, 0.05); }); },
  worksair(k, now) { k.hiss('lowpass', 210, 0.6, 0.2, [[1.67, 0.06], [0.06, 0.05]]); now([0.6, 0.6], (t) => k.e.drum(k.out, t, 'O', 0.1, 0.62)); now([2.4, 2.4], (t) => { k.e.drum(k.out, t, 'G', 0.14, 0.9); k.e.drum(k.out, t, 'A', 0.04, 0.5); k.e.noise(k.out, t + 0.3, { dur: 0.6, f: 2200, f2: 1000, vol: 0.05, q: 0.5, a: 0.02 }); }); now([3, 9], (t) => { for (let i = 0; i < 3; i++) k.e.drum(k.out, t + i * 0.26, 'A', 0.07, 1.1); }); },
  // under glass: a fountain, palms, and two hundred chairs that creak
  glasshouse(k, now) { k.hiss('bandpass', 2100, 0.6, 0.02, [[0.4, 0.006]]); k.hiss('lowpass', 260, 0.5, 0.1, [[0.06, 0.03]]); now([0.5, 1.8], (t) => k.e.drum(k.out, t, 'Y', R(0.03, 0.09), R(0.8, 1.5))); now([5, 14], (t) => k.e.tone(k.out, t, { pts: [[0, 180], [0.14, 220], [0.3, 170]], dur: 0.32, type: 'sawtooth', lp: 1200, vol: 0.02, a: 0.05, trem: [21, 0.8, 'square'] })); now([6, 18], (t) => { for (let i = 0; i < 3; i++) k.e.tone(k.out, t + i * 0.14, { pts: [[0, 2300], [0.05, 2750]], dur: 0.08, vol: 0.012, a: 0.01 }); }); },
  // everything here hangs on something else, and says so; and people talk, a floor above you, upside down
  undertown(k, now) { k.hiss('lowpass', 240, 0.5, 0.16, [[0.08, 0.06]]); now([2, 6], (t) => { const f = R(92, 170); k.e.tone(k.out, t, { pts: [[0, f], [0.2, f * 1.3], [0.6, f * 0.95]], dur: 0.64, type: 'sawtooth', lp: 700, vol: 0.05, a: 0.12, trem: [R(14, 20), 0.88, 'square'] }); }); now([3, 9], (t) => murmur8(k, t, 0.014)); now([2.5, 8], (t) => k.e.noise(k.out, t, { dur: 0.3, f: 700, f2: 1100, vol: 0.05, q: 0.6, a: 0.1 })); /* washing */ now([5, 15], (t) => { k.e.tone(k.out, t, { f: 2310, dur: 0.16, vol: 0.012, a: 0.001 }); k.e.tone(k.out, t + 0.07, { f: 2850, dur: 0.14, vol: 0.009, a: 0.001 }); }); now([9, 24], (t) => { for (let i = 0; i < 4; i++) k.e.sus(k.out, t + i * 0.32, 67 - [0, 2, 3, 5][i], 0.3, 0.05, 'reed'); }); },
  // a hole that you could drop a church through. It breathes
  holeair(k, now) { k.hiss('lowpass', 150, 0.8, 0.34, [[0.09, 0.16]]); k.hiss('bandpass', 520, 2.4, 0.08, [[0.09, 0.05], [0.07, 120, 'f']]); now([1.2, 4], (t) => k.e.drum(k.out, t, 'Y', R(0.08, 0.2), R(0.6, 1))); now([7, 18], (t) => [0, 0.5, 1].forEach((d, i) => k.e.bell(k.out, t + d, 47, 0.09 * 0.45 ** i))); },
  // the machines never stop, and somebody is still at a desk
  countingair(k, now) { k.hiss('lowpass', 170, 0.6, 0.24, [[1.67, 0.05]]); now([0.6, 0.6], (t) => k.e.drum(k.out, t, 'W', 0.045, 0.7)); now([1.5, 5], (t) => { for (let i = 0, n = 4 + Math.floor(R(0, 9)), d = 0; i < n; i++) { k.e.drum(k.out, t + d, 'N', R(0.03, 0.08), 0.85); d += R(0.06, 0.15); } }); now([6, 15], (t) => k.e.bell(k.out, t, 88, 0.05)); now([4, 12], (t) => k.e.noise(k.out, t, { dur: 0.5, f: 1500, f2: 900, vol: 0.05, q: 0.8, a: 0.1, trem: [12, 0.5] })); },
  // yes, of course
  yeses(k, now) { now([2.2, 6], (t) => murmur8(k, t, R(0.024, 0.045))); now([7, 18], (t) => { for (let i = 0; i < 7; i++) k.e.noise(k.out, t + i * 0.11 + R(0, 0.04), { dur: 0.05, f: 900, vol: 0.03, q: 0.8, a: 0.004 }); }); },
  // no! ... Thank you!
  noes(k, now) { now([1.6, 5], (t) => { nope(k, t, R(0.035, 0.06)); if (Math.random() < 0.5) nope(k, t + R(0.4, 0.7), 0.035); if (Math.random() < 0.4) for (let i = 0; i < 3; i++) nope(k, t + 0.9 + i * 0.13, 0.022, 330); }); },
  // ten thousand windows, and somebody puts one of them out
  pennynight(k, now) { [[164.8, 0.01], [246.9, 0.007]].forEach(([f, v], i) => { const g = k.G(v); k.osc(f, g, k.e.rimWave); k.sway(0.08 + i * 0.05, v * 0.7, g.gain); }); now([3, 9], (t) => k.e.drum(k.out, t, 'Q', 0.05, 0.7)); now([8, 22], (t) => k.e.bell(k.out, t, pick([76, 83, 88]), 0.025, { kind: 'glass', len: 2.4 })); },
  // the wind that rings them all
  ringwind(k, now) { k.hiss('bandpass', 620, 2.6, 0.34, [[0.11, 0.2], [0.083, 260, 'f']]); k.hiss('lowpass', 220, 0.5, 0.4, [[0.07, 0.2]]); now([1.6, 5], (t) => k.e.bell(k.out, t, pick([40, 45, 47, 52, 57]), R(0.05, 0.14))); now([3, 8], (t) => k.e.drum(k.out, t, 'A', 0.06, R(0.4, 0.7))); },
};
export const around8 = (z, w, night, f) => { if (z === 'counting') return ['countingair']; const wind = w === 'squall' ? 'ringwind' : 'girders', people = f.mno ? 'noes' : 'yeses'; return [...(z === 'landing' ? ['sea', wind] : z === 'plughole' ? ['holeair'] : z === 'loosechange' || z === 'undercity' ? ['undertown', wind] : z === 'works' ? ['worksair', 'steamair'] : z === 'wintergarden' ? ['glasshouse', 'steamair'] : z === 'roofs' ? [wind, 'fartrams'] : ['steamair', 'fartrams', ...(w === 'squall' ? ['ringwind'] : []), people]), ...(w === 'squall' && (z === 'works' || z === 'wintergarden') ? ['ringwind'] : []), ...(night && z !== 'plughole' ? ['pennynight'] : [])]; };
