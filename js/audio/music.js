// Every piece as compact note data: nine here, the Vitrine's seven in vitrine.js, Tapersea's eight in tapersea.js, the Eye's nine in eye.js, the Rime's nine (two of them twice) in rime.js, the Everleaf's nine (one twice) in everleaf.js, the Downwater's nine (two of them twice) in downwater.js, the Mint's ten (one twice) in mint.js, Mount Applause's nine (one twice) in applause.js. One tune, the Light Song (title), is hidden in most of the others; `forgot` is that tune losing its notes.
// Melody: "a4/3 d5/2 c5" = pitch/steps (length sticks), "-" rest, "|" ignored. Chord patterns: one character per step, digits are chord
// tones (0 root, 1 third, 2 fifth, 3+ an octave up), "b" bass root, "f" bass fifth, "." rest or let ring. Drums: K T R S H C A. A section may have its own bar and step (the credits do: every town keeps its own time).
import { VITRINE } from './vitrine.js';
import { TAPERSEA } from './tapersea.js';
import { EYE } from './eye.js';
import { RIME } from './rime.js';
import { EVERLEAF } from './everleaf.js';
import { DOWNWATER } from './downwater.js';
import { MINT } from './mint.js';
import { APPLAUSE } from './applause.js';
const N = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
export function pitch(s) { const m = /^([a-g])(s|b(?=\d))?(\d)$/.exec(s); if (!m) throw new Error('note ' + s); return 12 * (+m[3] + 1) + N[m[1]] + (m[2] === 's' ? 1 : m[2] === 'b' ? -1 : 0); }
function chord(s) { const m = /^([A-G])(s|b)?(m|5|sus|M7|m7|7|dim)?$/.exec(s); if (!m) throw new Error('chord ' + s); const r = N[m[1].toLowerCase()] + (m[2] === 's' ? 1 : m[2] === 'b' ? -1 : 0), q = { undefined: [0, 4, 7], m: [0, 3, 7], 5: [0, 7, 12], sus: [0, 5, 7], M7: [0, 4, 11], m7: [0, 3, 10], 7: [0, 4, 10], dim: [0, 3, 6] }[m[3]]; return { r, q }; }

// The Light Song, in its three states of memory
const LIGHT = 'a4/3 d5/2 c5/1 | b4/2 g4/1 e4/3 | f4/2 g4/1 a4/2 c5/1 | a4/6 | a4/3 e5/2 d5/1 | c5/2 a4/1 f4/3 | g4/2 f4/1 e4/2 c4/1 | d4/6';
const LIGHT2 = 'd5/2 e5/1 f5/3 | e5/2 c5/1 g4/3 | a4/2 b4/1 c5/2 a4/1 | b4/3 g4 | a4/1 c5 e5 d5/3 | c5/2 b4/1 a4/3 | f4/2 a4/1 g4/2 e4/1 | d4/6';
const LCH = 'Dm Em F Am Am F C Dm', LCH2 = 'Dm C F G Am Am F Dm';

export const PIECES = {
  title: { step: 0.31, bar: 6, wet: 0.5, form: 'I A B C A', sec: {
    I: { ch: 'Dm Dm Am Dm', tr: [['pluck', '0.2.3.', 0.8], ['pad', 'b', 1], ['bell', { n: 'd5/6 | -/6 | a4/6 | -/6' }, 0.5]] },
    A: { ch: LCH, tr: [['reed', { n: LIGHT }, 0.85], ['pluck', '012321', 0.65], ['pad', 'b', 0.9], ['drum', 'K.....', 0.5]] },
    B: { ch: LCH2, tr: [['reed', { n: LIGHT2 }, 0.9], ['low', '0', 0.6], ['pluck', 'b12b21', 0.7], ['pad', 'b', 0.9], ['drum', 'K..T.H', 0.55]] },
    C: { ch: 'F C Dm Am F C Am Am', tr: [['bell', { n: 'c5/3 a4 | g4/6 | f4/3 d5 | c5/6 | a4/3 c5 | e5/6 | b4/3 c5 | a4/6' }, 0.7], ['whistle', { n: '-/12 | -/6 | -/3 e5/2 g5/1 | f5/6 | -/6 | -/3 d5 | e5/6', o: 0 }, 0.6], ['pluck', 'b.2321', 0.6], ['pad', 'b', 1]] },
  } },
  town: { step: 0.225, bar: 6, wet: 0.28, form: 'A B C B', sec: {
    A: { ch: 'G G Em D Em G D7 G', tr: [['pluck', { n: 'g4/2 b4/1 d5 c5/2 | b4 a4 g4 | e4 g4/1 a4 b4/2 | a4/4 -/2 | g4 b4/1 d5 e5/2 | d5 b4 g4 | a4 c5/1 b4 a4 fs4 | g4/4 -/2', b: 0.8 }, 1], ['pluck', 'b.1.2.', 0.5], ['low', '..1.1.', 0.42], ['drum', '....R.', 0.35]] },
    B: { ch: 'C G Am Em D7 Em D G', tr: [['reed', { n: 'e5/2 d5/1 e5 g5/2 | d5/4 b4/2 | c5 b4/1 c5 e5/2 | b4/4 g4/2 | a4 b4/1 c5 d5 c5 | b4/2 g4 e4 | a4 g4/1 fs4 e4 fs4 | g4/5 -/1' }, 0.8], ['pluck', 'b.12.1', 0.62], ['bass', 'b...f.', 0.6], ['drum', 'K.H.RH', 0.42]] },
    C: { ch: 'Em Bm C G Am Em D G', tr: [['bell', { n: 'g5/4 e5/2 | fs5 d5/4 | e5/2 c5 g4 | b4/6 | c5/2 e5/4 | b4/2 g4/4 | a4/2 d5 fs5 | g5/6' }, 0.55], ['whistle', { n: '-/6 | -/4 b4/2 | c5/4 e5/2 | d5/6 | -/6 | -/4 b4/2 | a4/3 b4/1 a4/2 | g4/5 -/1' }, 0.6], ['pluck', 'b2121.', 0.55], ['bass', 'b.....', 0.6], ['drum', '..H.H.', 0.35]] },
  } },
  route: { step: 0.25, bar: 8, wet: 0.3, form: 'I A B A C B', sec: {
    I: { ch: 'Em D', tr: [['pluck', 'b.21.2.1', 0.8], ['drum', 'K.HRK.RH', 0.5]] },
    A: { ch: 'Em A G D Em G D Em', tr: [['reed', { n: 'e4/2 b4/3 a4/1 b4/2 | d5 cs5/1 b4 a4/4 | g4/2 a4/1 b4/2 a4/1 g4/2 | fs4/3 e4/1 d4/4 | e4/2 b4/3 cs5/1 d5/2 | e5/3 d5/1 b4/4 | a4/1 b4 a4 g4 fs4/2 d4 | e4/7 -/1', o: 0 }, 0.85], ['pluck', 'b.21.212', 0.7], ['bass', 'b..b..f.', 0.75], ['drum', 'K.HRK.RH', 0.6]] },
    B: { ch: 'G Em Am Em Em Bm A Bm', tr: [['reed', { n: 'g4/1 a4 b4/2 d5/4 | e5/2 d5 b4/4 | c5/3 b4/1 a4/2 c5 | b4/6 a4/2 | g4/1 a4 b4/2 e5/4 | fs5/2 e5/1 d5 b4/4 | a4/2 d5 cs5 a4 | b4/7 -/1' }, 0.9], ['whistle', { n: '-/8 | -/4 g5/2 fs5 | e5/8 | -/8 | -/8 | -/4 fs5/2 g5 | a5/4 e5 | fs5/8' }, 0.45], ['stab', '0.0.0.00', 0.3], ['pluck', '3212.212', 0.65], ['bass', 'b.b.f.b.', 0.75], ['drum', 'KHHSKHRH', 0.6]] },
    C: { ch: 'C D Em G C D B B', tr: [['bell', { n: 'g5/4 e5 | fs5 d5 | e5/2 b4 g5/4 | d5/8 | c5/4 e5 | d5 fs5 | ds5/8 | -/8' }, 0.5], ['pluck', { n: 'e4/1 g4 c5 g4 e4 g4 c5 g4 | fs4 a4 d5 a4 fs4 a4 d5 a4 | g4 b4 e5 b4 g4 b4 e5 b4 | g4 b4 d5 b4 g4 b4 d5 b4 | e4 g4 c5 g4 e4 g4 c5 g4 | fs4 a4 d5 a4 fs4 a4 d5 a4 | fs4 b4 ds5 b4 fs4 b4 ds5 b4 | fs4/2 b4 ds5 fs5' }, 0.7], ['pad', 'b', 0.8], ['bass', 'b.......', 0.7], ['drum', 'K...H.H.', 0.45]] },
  } },
  night: { step: 0.4, bar: 8, wet: 0.65, form: 'A B', sec: {
    A: { ch: 'Am Em F Em C G Am Am', tr: [['whistle', { n: 'e5/6 d5/2 | b4/8 | c5/4 b4/2 a4 | e4/8 | g4/4 a4 | b4/5 c5/1 b4/2 | a4/8 | -' }, 0.65], ['pluck', '0.2.3...', 0.5], ['pad', 'b', 0.9], ['glass', { n: '-/8 | -/4 g5/2 b5 | -/8 | -/6 e6/2 | -/8 | d6/2 -/6 | -/4 c6/2 e6 | b5/8' }, 0.35]] },
    B: { ch: 'Dm Am F C Dm Am Esus E', tr: [['bell', { n: 'd5/6 f5/2 | e5/8 | a4/4 c5 | g4/8 | f4/3 g4/1 a4/4 | c5/2 b4 a4/4 | b4/8 | -' }, 0.45], ['low', { n: '-/16 | -/8 | e4/4 g4 | a4/8 | -/8 | e4/6 fs4/2 | gs4/8' }, 0.35], ['pluck', '0..2..3.', 0.45], ['pad', 'b', 0.9]] },
  } },
  battle: { step: 0.0985, bar: 16, wet: 0.16, form: 'I A B A2 B', sec: {
    I: { ch: 'D5 D5 D5 A5', tr: [['stab', '0.0.3.0.0.3.0.2.', 0.8], ['drum', 'K.....K...S.....', 0.9], ['drum', '..............TT', 0.7], ['bell', { n: 'd5/16 | -/16 | d5/16 | cs5' }, 0.5]] },
    A: { ch: 'Dm C Dm Am Gm Dm Gm A', tr: [['reed', { n: 'd5/6 a4/2 c5/4 d5 | f5/6 e5/2 c5/8 | d5/3 e5 f5/2 e5/3 d5 c5/2 | a4/12 g4/4 | bb4/6 a4/2 g4/4 bb4 | a4/6 f4/2 d4/8 | g4/3 a4 bb4/2 c5/3 d5 e5/2 | cs5/8 a4/4 cs5' }, 0.95], ['stab', '0.0.3.0.2.0.1.2.', 0.55], ['bass', 'b..b..b.b..b..f.', 0.95], ['drum', 'K..K..K.S..K..S.', 0.8], ['drum', 'H.H.H.H.H.H.H.HH', 0.45]] },
    A2: { ch: 'Dm C Dm Am Gm Dm Gm A', tr: [['pluck', { n: 'd5/2 a4 d5 a4 c5 a4 d5 f5 | e5 c5 e5 c5 g4 c5 e5 c5 | d5 f5 a5 f5 d5 f5 e5 d5 | c5 a4 e4 a4 c5 a4 g4 e4 | g4 bb4 d5 bb4 g4 bb4 d5 g5 | f5 d5 a4 d5 f5 d5 a4 f4 | g4 a4 bb4 c5 d5 e5 f5 g5 | a5/4 e5 cs5 a4', b: 0.8 }, 1], ['low', '0...0...0...0...', 0.5], ['bass', 'b..b..b.b..b..f.', 0.95], ['drum', 'K..K..K.S..K..S.', 0.8], ['drum', 'R.RRR.RRR.RRR.RR', 0.35]] },
    B: { ch: 'F C Bb A Gm C Bb A', tr: [['reed', { n: 'f5/4 e5/2 f5 a5/8 | g5/4 f5/2 g5 e5/8 | f5/3 d5 bb4/2 d5/4 f5 | e5/6 cs5/2 a4/8 | d5/2 d5 f5 d5 g5/4 f5 | e5 c5 g4/8 | bb4/3 c5 d5/2 e5/3 f5 g5/2 | a5/8 a4' }, 1], ['bell', { n: 'a5/16 | g5 | f5 | e5 | d5 | e5 | f5 | cs5' }, 0.4], ['stab', '0.2.3.2.0.2.3.2.', 0.6], ['bass', 'b.b.b.b.f.b.b.f.', 0.95], ['drum', 'K...S..KK...S.TT', 0.85], ['drum', 'H.HHH.HHH.HHH.HH', 0.45], ['drum', { first: 'C...............' }, 0.4]] },
  } },
  keeper: { step: 0.158, bar: 6, wet: 0.24, form: 'I A B A C B', sec: {
    I: { ch: 'Gm Gm F D', tr: [['drum', 'K..S..', 1], ['drum', 'A.....', 0.3], ['low', '0.00.0', 0.8], ['bass', 'b..b..', 0.9]] },
    A: { ch: 'Gm F Gm D Eb Bb F Gm', tr: [['reed', { n: 'g4/2 d4/1 g4/2 bb4/1 | a4/2 f4/1 c5/3 | bb4/1 a4 g4 a4/2 f4/1 | d4/6 | g4/2 d4/1 g4/2 c5/1 | d5/3 f5/2 d5/1 | c5 bb4 a4 bb4/2 a4/1 | g4/6' }, 1], ['stab', '0..0.0', 0.5], ['bass', 'b.bf.b', 0.95], ['drum', 'K..S..', 1], ['drum', '..H.HH', 0.5], ['bell', { n: 'g4/24 | g4' }, 0.6]] },
    B: { ch: 'Gm F Eb Bb Gm Cm F D', tr: [['reed', { n: 'd5/2 eb5/1 d5/3 | c5/2 a4/1 f4/3 | eb5/2 d5/1 c5/2 bb4/1 | d5/6 | g5/3 f5/2 d5/1 | eb5/2 c5/1 g4/3 | a4/2 bb4/1 c5/2 a4/1 | fs4/3 d4' }, 1], ['low', '0..0..', 0.75], ['pluck', '321321', 0.6], ['bass', 'b.bf.b', 0.95], ['drum', 'K.KS.T', 1], ['drum', 'H.HH.H', 0.5], ['drum', { first: 'C.....' }, 0.45]] },
    C: { ch: 'Eb Eb F F Gm Gm D D', tr: [['bell', { n: 'g4/6 | bb4 | a4 | c5 | bb4 | d5 | fs4 | a4' }, 0.8], ['stab', '012321', 0.6], ['low', { n: 'g3/12 | f3 | g3 | fs3/6 a3' }, 0.8], ['drum', 'K.....', 1], ['drum', 'TTTTTT', 0.35], ['drum', 'A..A..', 0.22]] },
  } },
  boss: { step: 0.168, bar: 7, wet: 0.3, form: 'I A B C A2 B', sec: {
    I: { ch: 'A5 A5 Bb A5', tr: [['pad', 'b', 1.2], ['drum', 'K...K..', 1], ['glass', { n: 'a5/1 e6 bb5 a5 e5 f5 gs5 | a5 e6 bb5 a5 e5 f5 gs5 | bb5 f6 d6 bb5 f5 d5 f5 | e5 gs5 b5 e6 b5 gs5 e5' }, 0.6]] },
    A: { ch: 'Am Dm Bb Am Dm E Bb E', tr: [['reed', { n: 'a4/4 e5/3 | f5/2 e5 d5/3 | c5/4 bb4/3 | a4/7 | a4/4 f5/3 | e5/2 gs5 a5/3 | f5/2 d5 bb4/3 | e5/7' }, 1], ['stab', '0.0.030', 0.7], ['bass', 'b.b.bbf', 1], ['drum', 'K.S.K.S', 0.95], ['drum', 'HHHHHHH', 0.42], ['glass', '3..5..4', 0.4]] },
    A2: { ch: 'Am Dm Bb Am Dm E Bb E', tr: [['stab', { n: 'a4/4 e5/3 | f5/2 e5 d5/3 | c5/4 bb4/3 | a4/7 | a4/4 f5/3 | e5/2 gs5 a5/3 | f5/2 d5 bb4/3 | e5/7' }, 1.3], ['low', '0.0.0.0', 0.7], ['bell', { n: 'a4/14 | bb4 | d5 | f5/7 e5' }, 0.7], ['bass', 'b.b.bbf', 1], ['drum', 'K.S.KTT', 1], ['drum', 'H.H.H.H', 0.4]] },
    B: { ch: 'Am Dm Am Bb C F E Am', tr: [['reed', { n: 'a5/2 gs5 a5/3 | f5/4 d5/3 | e5/2 d5 c5/3 | bb4/7 | c5/2 d5 e5/3 | f5/4 a5/3 | gs5/2 e5 b4/3 | a4/7' }, 1], ['whistle', { n: '-/7 | a5 | -/7 | f5 | -/7 | c6 | b5 | -' }, 0.5], ['stab', '0230230', 0.65], ['bass', 'b.b.b.f', 1], ['drum', 'K.SK.S.', 1], ['drum', 'HHHHHHH', 0.45], ['drum', { first: 'C......' }, 0.5]] },
    C: { ch: 'F Dm Bb E F Dm Bb E', tr: [['glass', { n: 'a5/2 c6 f5/3 | a5/2 d6 f5/3 | f5/2 bb5 d5/3 | e5/2 gs5 b5/3 | c6/2 a5 f5/3 | f6/2 d6 a5/3 | d6/2 bb5 f5/3 | gs5/7' }, 0.8], ['low', { n: 'f3/7 | d3 | bb3 | e3 | f3 | a3 | bb3 | b3' }, 1], ['pad', 'b', 1.2], ['drum', 'K......', 1], ['drum', '....TTT', 0.4]] },
  } },
  victory: { step: 0.175, bar: 6, wet: 0.35, form: 'F A B', loop: 1, sec: {
    F: { ch: 'D G D A', tr: [['reed', { n: 'a4/1 d5 fs5 a5/3 | g5/2 e5/1 b4/3 | d5/1 e5 fs5 a5/2 fs5/1 | e5/6' }, 1], ['low', '0..0..', 0.7], ['bell', { n: 'd5/6 | g5 | fs5 | a5' }, 0.7], ['bass', 'b..b..', 0.9], ['drum', 'K.TS.T', 0.9], ['drum', { first: 'C.....' }, 0.4]] },
    A: { ch: 'D Em G A D Bm G D', tr: [['pluck', { n: 'a4/3 d5/2 cs5/1 | b4/2 g4/1 e4/3 | b4/2 cs5/1 d5/2 b4/1 | a4/6 | a4/3 fs5/2 e5/1 | d5/2 cs5/1 b4/3 | g4/2 b4/1 a4/2 e4/1 | d4/6', b: 0.8 }, 1], ['pluck', 'b12b21', 0.55], ['low', '0', 0.45], ['drum', 'K..R.H', 0.45]] },
    B: { ch: 'G D Em A G D A D', tr: [['whistle', { n: 'd5/2 e5/1 g5/3 | fs5/2 d5/1 a4/3 | b4/2 d5/1 e5/2 g5/1 | e5/6 | d5/2 b4/1 g5/3 | fs5/1 e5 d5 a4/3 | cs5/2 e5/1 a4/2 cs5/1 | d5/6' }, 0.8], ['pluck', '012321', 0.6], ['bass', 'b..f..', 0.7], ['drum', 'K..R.H', 0.45]] },
  } },
  // same bars, same harp: but the singer keeps losing her place
  forgot: { step: 0.36, bar: 6, wet: 0.7, form: 'A B C D', sec: {
    A: { ch: LCH, tr: [['bell', { n: 'a4/3 d5/2 -/1 | b4/2 -/1 e4/3 | f4/2 g4/1 -/3 | a4/6 | a4/3 -/3 | c5/2 a4/1 -/3 | -/2 f4/1 e4/2 -/1 | -/6' }, 0.75], ['pluck', '0.2.1.', 0.42], ['pad', 'b', 0.8]] },
    B: { ch: 'Dm C F G Am Am F Bb', tr: [['whistle', { n: 'd5/2 e5/1 -/3 | -/2 c5/1 g4/3 | -/6 | b4/3 -/3 | a4/1 -/2 d5/3 | -/6 | f4/2 -/1 g4/2 -/1 | -/6' }, 0.6], ['pluck', '0..2..', 0.36], ['pad', 'b', 0.8], ['drum', { first: 'K.....' }, 0.4]] },
    C: { ch: 'Dm Dm F F Am Am Bb Bb', tr: [['bell', { n: 'a4/3 -/3 | -/6 | f4/2 -/4 | -/6 | -/3 e5/2 -/1 | -/6 | -/6 | -/6' }, 0.6], ['pluck', '0.....', 0.4], ['pad', 'b', 0.9]] },
    D: { ch: 'Dm Dm Dm Dm', tr: [['glass', { n: 'a5/3 -/3 | -/6 | -/3 d6/3 | -/6' }, 0.35], ['pad', 'b', 0.7]] },
  } },
};
Object.assign(PIECES, VITRINE, TAPERSEA, EYE, RIME, EVERLEAF, DOWNWATER, MINT, APPLAUSE);
const PAN = { reed: 0.05, pluck: -0.28, bell: 0.3, glass: 0.4, whistle: -0.12, stab: 0.24, low: -0.2, pad: 0, bass: 0, drum: 0.06, plank: 0.18, rim: -0.06, hum: 0, air: 0, hammer: -0.16, organ: 0.34, wax: 0.12, choir: -0.04, horn: 0.16, fiddle: 0.1, clarinet: -0.14 }, WET = { reed: 0.5, pluck: 0.55, bell: 0.9, glass: 1, whistle: 0.9, stab: 0.35, low: 0.4, pad: 0.5, bass: 0.08, drum: 0.25, plank: 0.4, rim: 0.9, hum: 0.7, air: 0.6, hammer: 0.45, organ: 1.1, wax: 0.5, choir: 0.85, horn: 0.6, fiddle: 0.6, clarinet: 0.55 };
const LOW = { bass: 36, pad: 36, air: 36, low: 48, glass: 72 };

/** Flatten a piece into time-sorted events: { t, inst, m, d, v, o }. Times in seconds. tide: a piece that has lost beats (`dry`) gets them back. */
export function flatten(id, tide = false) {
  const p = PIECES[id], dry = tide ? 0 : p.dry || 0, as = p.dry && tide ? 'flatTide' : 'flat'; if (p[as]) return p[as]; const ev = [], marks = []; let T = 0, loopAt = 0;
  const left = p.bar - dry, at = (s) => { if (!dry) return s; const b = Math.floor(s / p.bar + 1e-9); return b * left + Math.min(s - b * p.bar, left); };   // where a step falls once the lost beats are out
  p.form.split(' ').forEach((name, si) => {
    const s = p.sec[name], chords = s.ch.split(' ').map(chord), len = chords.length, bar = s.bar || p.bar, step = s.step || p.step, all = len * bar; if (si === (p.loop || 0)) loopAt = T; marks.push([name, T]);
    for (const [inst, src, vol = 1] of s.tr) {
      const { from, to = 1, arc = 0 } = src, swell = (st, d) => (from === undefined ? 1 : from + (to - from) * Math.min(1, st / all)) * (arc ? 1 - arc + arc * Math.sin(Math.PI * Math.min(1, (st % (4 * bar) + d / 2) / (4 * bar))) : 1);
      const push = (st, d, m, v, o) => { const a = at(st); if (dry && st % bar >= left) return; ev.push({ t: T + a * step, d: (dry ? at(st + d) - a : d) * step, inst, m, v: v * vol * swell(st, d), o }); };
      if (inst === 'drum') { if (src.n) { for (const st of src.at) push(st, 1, src.n, 1); continue; } const f = src.first, q = f || src.p || src; for (let b = 0; b < len; b++) { if (f && b) break; for (let i = 0; i < bar; i++) { const k = q[i % q.length]; if (k !== '.') push(b * bar + i, 1, k, (i === 0 ? 1 : 0.78) * (0.92 + 0.08 * Math.sin(i * 7 + b * 3))); } } } else if (src.n) {
        let st = 0, d = 1, was = 0; for (const tok of src.n.split(/\s+/)) { if (tok === '|') continue; const [a, l] = tok.split('/'); if (l) d = +l; if (a !== '-') push(st, d, pitch(a), 0.9 + (st % bar === 0 ? 0.1 : 0), inst === 'hum' ? was : src.b); was = a === '-' ? 0 : pitch(a); st += d; }
        if (st > all + 1e-6) throw new Error(`${id}.${name}.${inst}: ${st} steps, expected ${all}`);
      } else for (let b = 0; b < len; b++) {
        const { r, q } = chords[b], lo = LOW[inst] || 57, root = lo + ((r - lo) % 12 + 12) % 12, line = src.p || src, pat = line.length < bar ? line.padEnd(bar, '.') : line;
        for (let i = 0; i < bar; i++) {
          const k = pat[i]; if (k === '.') continue; let e = i + 1; while (e < bar && pat[e] === '.') e++; const d = (e - i) * (inst === 'stab' || inst === 'low' ? 0.86 : 1), v = i === 0 ? 1 : 0.8;
          if (inst === 'pad' || inst === 'air') { push(b * bar, bar, root, 1); push(b * bar, bar, root + q[2 % q.length] + 0, 0.7); push(b * bar, bar, root + 12 + q[1], 0.55); } else if (inst === 'low') for (const x of q) push(b * bar + i, d, root + x, v * 0.62); else {
            const n = k === 'b' ? (inst === 'bass' ? root : root - 12) : k === 'f' ? root + 7 - (inst === 'bass' ? (root > 41 ? 12 : 0) : 12) : root + q[+k % 3] + 12 * Math.floor(+k / 3); push(b * bar + i, inst === 'pluck' ? Math.max(d, 2.5) : d, n, v, src.b);
          }
        }
      }
    }
    T += at(all) * step;
  });
  ev.sort((a, b) => a.t - b.t); const len = T, first = (t) => { const i = ev.findIndex((q) => q.t >= t - 1e-6); return i < 0 ? ev.length : i; };
  // hold: { S: 'V' } means that after S comes V again, and what follows S is only reached by cue()
  const turns = Object.entries(p.hold || {}).map(([a, b]) => { const i = marks.findIndex((m) => m[0] === a), end = marks[i + 1]?.[1] ?? len, back = marks.find((m) => m[0] === b)[1]; return { i: first(end), by: end - back, to: first(back) }; });
  return (p[as] = { ev, len, loopAt, step: p.step, beat: left * p.step, marks, turns });
}
/** Where a named part of a piece begins, in seconds: its name in `parts`, or a section's letter. */
export const partAt = (id, part, tide) => flatten(id, tide).marks.find((m) => m[0] === (PIECES[id].parts?.[part] || part))?.[1];

/** One playing piece: its own fader, per-instrument channels, and a cursor through the loop. */
export class Player {
  constructor(e, id, { at = 0, start, fade = 0.8, vol = 1, tide = false } = {}) {
    const c = e.ctx, p = PIECES[id]; Object.assign(this, { e, id, tide, chan: {}, stopAt: Infinity, jump: null }); this.flat = flatten(id, tide); this.t0 = (start ?? c.currentTime + 0.06) - at; this.cycle = 0; this.i = 0; while (this.i < this.flat.ev.length && this.flat.ev[this.i].t < at) this.i++; this.upTo = this.t0 + at; this.new = true; this.stage = 0;
    const s = start ?? c.currentTime; this.out = e.G(0, e.music); this.wet = e.G(0, e.revIn); this.wetVol = p.wet * 0.8 * vol; this.vol = vol; for (const [g, v] of [[this.out, vol], [this.wet, this.wetVol]]) { g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(v, s + fade); }
    this.lfo = c.createOscillator(); this.lfo.frequency.value = 5.1; this.vib = e.G(7); this.lfo.connect(this.vib); this.lfo.start(s);
  }
  _ch(inst) { let g = this.chan[inst]; if (!g) { const c = this.e.ctx; g = this.chan[inst] = this.e.G(1); if (c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = PAN[inst] || 0; g.connect(p).connect(this.out); p.connect(this.e.G(WET[inst] ?? 0.4, this.wet)); } else { g.connect(this.out); g.connect(this.e.G(WET[inst] ?? 0.4, this.wet)); } } return g; }
  get position() { const span = this.flat.len - this.flat.loopAt, x = this.e.ctx.currentTime - this.t0; return x < this.flat.len ? Math.max(0, x) : this.flat.loopAt + (x - this.flat.len) % span; }
  /** The section you are hearing. */
  get where() { const x = this.position; let w = null; for (const [n, t] of this.flat.marks) if (t <= x + 1e-6) w = n; return w; }
  /** Schedule everything due before `until` (context time). */
  pump(until) {
    const { ev, len, loopAt } = this.flat, now = this.e.ctx.currentTime; until = Math.min(until, this.stopAt); this.upTo = Math.max(this.upTo, until);
    for (let guard = 0; guard < 4000; guard++) {
      const q = ev[this.i], j = this.jump, t = this.t0 + (q ? q.t : len); if (j && t >= j.at - 1e-4) { if (j.at > until) return; this.t0 = j.at - j.from; this.i = j.i; this.jump = null; this.new = true; continue; }
      const turn = !this.new && this.flat.turns.find((x) => x.i === this.i); if (turn) { this.t0 += turn.by; this.i = turn.to; this.new = true; continue; }
      if (!q) { this.i = ev.findIndex((q) => q.t >= loopAt - 1e-6); if (this.i < 0) { this.i = ev.length; return; } this.t0 += len - loopAt; this.cycle++; continue; }
      if (t > until) return; this.i++; this.new = false; if (t < now - 0.05) continue; this._fire(q, Math.max(t, now + 0.01) /* a note begun in the past loses its beginning: a click */ + (q.inst === 'pluck' ? Math.random() * 0.006 : 0));
    }
  }
  /** Carry on from another part, at the next bar line and without a break. */
  cue(part) {
    const from = partAt(this.id, part, this.tide); if (from === undefined || this.stopAt < Infinity) return false; const { ev, beat } = this.flat, at = this.t0 + Math.ceil((this.upTo - this.t0) / beat + 1e-6) * beat;
    this.jump = { at, from, i: Math.max(0, ev.findIndex((q) => q.t >= from - 1e-6)) }; return true;
  }
  _fire(q, t) {
    const e = this.e, o = this._ch(q.inst);
    switch (q.inst) {
      case 'drum': return e.drum(o, t, q.m, q.v * 0.62, q.m === 'T' ? 0.96 + Math.random() * 0.08 : 1);
      case 'pluck': return e.pluck(o, t, q.m, q.v * 0.62, { bright: q.o || 0.5, dur: Math.max(q.d * 1.4, 0.5) });
      case 'bass': return e.pluck(o, t, q.m, q.v * 0.95, { bright: 0.3, dur: Math.max(q.d * 1.2, 0.3) });
      case 'bell': return e.bell(o, t, q.m, q.v * 0.9);
      case 'glass': return e.bell(o, t, q.m, q.v * 0.72, { kind: 'glass', len: 2.4 });
      case 'hammer': return e.hammer(o, t, q.m, q.v * 0.8, q.d * 2.2);
      case 'wax': return e.bell(o, t, q.m, q.v * 1.1, { kind: 'wax', len: 0.9 });
      case 'plank': return e.plank(o, t, q.m, q.v * 0.9);
      case 'hum': return e.hum(o, t, q.m, q.d * 0.97, q.v, this.vib, q.o);
      default: return e.sus(o, t, q.m, q.d * (q.inst === 'pad' || q.inst === 'air' ? 1.05 : 0.95), q.v, q.inst, q.inst === 'reed' || q.inst === 'whistle' || q.inst === 'choir' || q.inst === 'fiddle' ? this.vib : null);
    }
  }
  stop(fade = 1) {
    const c = this.e.ctx, t = c.currentTime; if (this.stopAt < Infinity) return; this.stopAt = t + fade; for (const g of [this.out, this.wet]) { const v = g.gain.value; g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(v, t); g.gain.linearRampToValueAtTime(0, t + fade); } this.lfo.stop(t + fade + 1.5);
  }
  get dead() { return this.e.ctx.currentTime > this.stopAt + 1.6; }
  free() { this.out.disconnect(); this.wet.disconnect(); }
}
