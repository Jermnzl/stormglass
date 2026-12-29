// Everything that is heard on the Rime (chapter five), and what holds it together:
//  - HOME is Kettlewind's: the tune she blew people home with. Nobody remembers it. RHYME is the ice rhyme ("Blue, go on through. White, hold tight. Grey, keep away."), sold on a Tuesday. The two were made to go together, and they do so for the first time in rend.
//  - Muffle (rtown): accordion, spoons and the stove ticking; in section C they hum what is left of the rhyme, with holes where the words were. On the Long White (rwhite) its three lines lie about on the ice, one to a section, as far apart as the people who still know one.
//  - Tenpenny (rpenny) is a barrel organ, a bit too cheerful, and it always stops one bar early. When everything has been given back (the flag rend), the tune has got its last bar again (rpenny2), and the rhyme its words (rtown2).
//  - The knocking: three, soft, and in no hurry. It is in rnight, far off in the air of every night until somebody opens a window, and it is the first thing in rend, where it is answered.
//  - rboss is a hill walking in its sleep. In the middle of it it is dreaming, and what it dreams is HOME, down to the last bar but two.
// New drums: N spoons, E a knuckle on a window frame, X one step in snow.
import { hz, rnd as R, clamp, pick, go, voice } from './synth.js';

/** The same notes, k times as long. */
export const slow = (n, k) => { let d = 1; return n.split(/\s+/).map((t) => { if (t === '|') return t; const [p, l] = t.split('/'); if (l) d = +l; return `${p}/${d * k}`; }).join(' '); };
/** s semitones up. */
const NAMES = ['c', 'cs', 'd', 'eb', 'e', 'f', 'fs', 'g', 'ab', 'a', 'bb', 'b'], AT = { c: 0, cs: 1, d: 2, ds: 3, eb: 3, e: 4, f: 5, fs: 6, g: 7, gs: 8, ab: 8, a: 9, as: 10, bb: 10, b: 11 };
export const up = (n, s) => n.split(/\s+/).map((t) => { const m = /^(cs|ds|eb|fs|gs|ab|as|bb|[a-g])(\d)(\/.*)?$/.exec(t); if (!m) return t; const q = AT[m[1]] + 12 * m[2] + s; return NAMES[q % 12] + Math.floor(q / 12) + (m[3] || ''); }).join(' ');
/** Only these bars of a tune (from 0), and rests instead of the others. */
export const only = (n, bar, ...mine) => n.split('|').map((b, i) => (mine.includes(i) ? b.trim() : '-/' + bar)).join(' | ');

const HOME = 'f4/2 bb4/1 d5/3 | c5/2 bb4/1 g4/3 | g4/2 c5/1 eb5/2 g5/1 | f5/3 c5/3 | d5/2 f5/1 g5/3 | f5/2 d5/1 bb4/3 | c5/2 d5/1 c5/2 a4/1 | bb4/6', HOMECH = 'Bb Eb Cm F Gm Bb F Bb';
const HOME2 = 'g5/3 f5/2 d5/1 | eb5/3 g5/3 | f5/2 d5/1 bb4/2 d5/1 | c5/6 | g5/3 f5/2 d5/1 | eb5/2 d5/1 c5/3 | bb4/2 c5/1 d5/2 a4/1 | bb4/6', HOMECH2 = 'Eb Cm Bb F Eb Cm F Bb';
const RHYME = 'd5/3 -/1 f5/1 f5/1 | bb5/5 -/1 | c5/2 -/1 eb5/3 | g5/3 c5/2 -/1 | d5/2 -/1 d5/1 c5/1 bb4/1 | f4/5 -/1 | c5/1 d5/1 eb5/1 f5/1 g5/1 a5/1 | bb5/5 -/1';
// Muffle's own, for dancing on the roof
const ROOF = 'd5/2 f5/1 bb5/2 a5/1 | g5/2 f5/1 c5/3 | d5/2 f5/1 d5/2 bb4/1 | eb5/3 g5/2 -/1 | f5/2 d5/1 bb4/2 d5/1 | g5/2 f5/1 d5/3 | c5/2 d5/1 eb5/2 c5/1 | f5/2 a4/1 c5/2 -/1', ROOFCH = 'Bb F Bb Eb Bb Gm Cm F';
const LAMP = 'g5/3 bb5/2 a5/1 | a5/2 g5/1 f5/3 | f5/2 d5/1 a5/2 f5/1 | g5/5 -/1 | eb5/2 g5/1 bb5/2 g5/1 | f5/2 d5/1 bb4/3 | c5/1 d5 eb5 f5 g5 a5 | bb5/5 -/1', LAMPCH = 'Eb F Dm Gm Eb Bb F Bb';
// the barrel organ. Its last bar is in rpenny2, and nowhere else
const ORGAN1 = 'e5/2 g5 e5 g5 | c6/3 b5/1 a5/2 g5 | a5/2 f5 a5 c6 | g5/6 -/2 | f5/2 g5 f5 d5 | e5/2 g5 c6 g5 | fs5/2 a5 d6 c6 | b5/2 a5 g5 -', ORGAN2 = 'e5/2 g5 e5 g5 | c6/3 d6/1 c6/2 bb5 | a5/2 c6 f6 c6 | ab5/2 c6 ab5/4 | g5/2 c6 e6 c6 | a5/2 cs6 e6/4 | d6/2 c6 b5/1 a5 b5 d6';
const SKATE = 'e5/3 b4/1 e5/2 g5/3 fs5/1 e5/2 | b5/6 a5/2 g5 fs5 | g5/3 e5/1 c5/2 g5/3 a5/1 g5/2 | fs5/6 d5/2 e5 fs5 | e5/3 b4/1 e5/2 g5/3 a5/1 b5/2 | d6/6 b5/2 a5 g5 | c6/3 b5/1 a5/2 e5/3 fs5/1 g5/2 | fs5/4 ds5/2 b4/6', SKATECH = 'Em Em C D Em G Am B';
const DOWN = 'e5/2 e5 g5 e5 b5/4 a5/2 g5 | g5/2 g5 e5 c5 e5/8 | d5/2 d5 g5 b5 d6/4 b5/2 g5 | a5/6 fs5/2 d5/8 | e5/2 e5 g5 e5 b5/4 a5/2 g5 | c6/4 b5 a5 g5 | a5/2 g5 fs5 e5 c6/4 a5 | b5/6 ds5/2 fs5 a5 b5/4', DOWNCH = 'Em C G D Em C Am B';
const HILL = 'c4/6 eb4/3 g4 | c5/9 -/3 | c4/6 eb4/3 ab4 | c5/9 -/3 | ab4/6 g4/3 f4 | c5/9 ab4/3 | g4/3 b4 d5 f5 | g5/9 -/3', HILLCH = 'Cm Cm Ab Ab Fm Fm G G';

const TOWN = { key: 'Bb major', step: 0.205, bar: 6, wet: 0.3, form: 'A B C A2 B', sec: {
  A: { ch: ROOFCH, tr: [['reed', { n: ROOF }, 0.85], ['pluck', 'b.12.1', 0.62], ['bass', 'b..f..', 0.68], ['drum', 'N.NN.N', 0.34], ['drum', 'Q..Q..', 0.3], ['drum', 'K.....', 0.4]] },
  B: { ch: LAMPCH, tr: [['reed', { n: LAMP }, 0.9], ['whistle', { n: '-/6 | -/3 c6 | -/6 | bb5/3 d6 | -/6 | -/6 | -/6 | d6/5 -/1' }, 0.42], ['stab', '.12.12', 0.2], ['bass', 'b..f..', 0.72], ['drum', 'N.NN.N', 0.38], ['drum', 'K..T..', 0.44], ['drum', 'Q..Q..', 0.26]] },
  // the rhyme, and nobody has the words any more
  C: { ch: HOMECH, tr: [['hum', { n: only(RHYME, 6, 0, 2, 4), arc: 0.2 }, 0.8], ['plank', { n: only(RHYME, 6, 6, 7) }, 0.9], ['pluck', '0..2..', 0.7], ['air', 'b', 0.42], ['drum', 'Q..Q..', 0.4]] },
  A2: { ch: ROOFCH, tr: [['plank', { n: ROOF }, 0.95], ['reed', { n: 'bb4/6 | a4 | bb4 | g4 | bb4 | bb4 | g4 | f4/5 -/1' }, 0.55], ['pluck', 'b.12.1', 0.6], ['bass', 'b..f..', 0.66], ['drum', 'N.NN.N', 0.32], ['drum', 'Q..Q..', 0.3]] },
} };
const PENNY = { key: 'C major', step: 0.158, bar: 8, wet: 0.2, form: 'A B E A2 B E', sec: {
  A: { ch: 'C C F C G C D7 G', tr: [['organ', { n: ORGAN1 }, 0.85], ['organ', 'b.1.b.1.', 0.36], ['bass', 'b...f...', 0.62], ['drum', 'K...K...', 0.42], ['drum', '..S...S.', 0.2], ['drum', 'H.HHH.HH', 0.16]] },
  B: { ch: 'C C7 F Fm C A7 G', tr: [['organ', { n: ORGAN2 }, 0.88], ['organ', 'b.1.b.1.', 0.36], ['bell', { n: 'c6/8 | -/8 | f5/8 | -/8 | g5/8 | -/8 | -/8' }, 0.3], ['bass', 'b...f...', 0.64], ['drum', 'K...K...', 0.44], ['drum', '..S...S.', 0.24], ['drum', 'H.HHH.HH', 0.18], ['drum', { n: 'C', at: [0] }, 0.2]] },
  // and there it stops. The handle goes round once with nothing on it
  E: { ch: 'C', tr: [['drum', { n: 'Q', at: [0, 4] }, 0.42]] },
  A2: { ch: 'C C F C G C D7 G', tr: [['glass', { n: ORGAN1 }, 0.62], ['organ', { n: 'e4/8 | g4 | f4 | e4 | d4 | e4 | fs4 | g4/6 -/2' }, 0.6], ['pluck', 'b.12b.12', 0.55], ['bass', 'b...f...', 0.6], ['drum', 'K...K...', 0.36], ['drum', 'H.HHH.HH', 0.2]] },
} };

export const RIME = {
  rtown: TOWN,
  rtown2: { ...TOWN, sec: { ...TOWN.sec, C: { ch: HOMECH, tr: [['hum', { n: RHYME }, 0.85], ['reed', { n: HOME }, 0.62], ['plank', { n: RHYME }, 0.7], ['pluck', '0.2.3.', 0.7], ['bass', 'b..f..', 0.6], ['drum', 'N.NN.N', 0.24], ['drum', 'Q..Q..', 0.3]] } } },

  // nothing for thirty kilometres. Then one line of something you nearly know
  rwhite: { key: 'D major', step: 0.44, bar: 8, wet: 0.8, form: 'A B C D', sec: {
    A: { ch: 'D5 D5 G D Bm G A5 A5', tr: [['glass', { n: 'fs5/6 a5/1 a5 | d6/8 | -/8 | -/4 a5/2 fs5 | -/16 | e5/4 a5 | -/8' }, 0.95], ['low', { n: 'd3/16 | g3/8 | fs3 | b3/16 | a3', arc: 0.3 }, 0.85], ['air', 'b', 0.5], ['pluck', '0.......', 0.6]] },
    B: { ch: 'Em Em G D5 A Bm G G', tr: [['rim', { n: 'e5/5 g5/3 | b5/5 e5/3 | -/8 | -/8 | cs6/6 b5/2 | fs5/8 | -/16', arc: 0.2 }, 1.05], ['low', { n: 'e3/16 | g3/8 | fs3 | a3 | b3 | g3/16', arc: 0.3 }, 0.8], ['air', 'b', 0.5], ['glass', { n: '-/20 b5/2 d6 g6/8 | -/24 | -/2 d6 b5/4' }, 0.55]] },
    C: { ch: 'Bm Bm D D G Em A5 A5', tr: [['whistle', { n: 'fs5/4 fs5/1 e5 d5/2 | a4/8 | -/8 | -/8 | b4/2 d5 g5/4 | fs5/4 e5 | a4/7 -/1 | -/8', arc: 0.2 }, 0.75], ['low', { n: 'b3/16 | d3 | g3/8 | e3 | a3/16', arc: 0.3 }, 0.8], ['pluck', '0...2...', 0.7], ['air', 'b', 0.45]] },
    // the ice, booming, a long way down
    D: { ch: 'D5 D5 D5 D5', tr: [['low', { n: 'd3/32' }, 0.7], ['drum', { n: 'G', at: [2, 21] }, 0.3], ['glass', { n: '-/12 a6/4 | -/8 | -/6 fs6/2' }, 0.35]] },
  } },

  rpenny: PENNY,
  // the band has remembered how it goes
  rpenny2: { ...PENNY, sec: { ...PENNY.sec, E: { ch: 'C', tr: [['organ', { n: 'c6/2 g5 c6/1 -/3' }, 0.95], ['organ', { n: 'e5/2 e5 e5/1 -/3' }, 0.6], ['bell', { n: 'c6/4 c5' }, 0.5], ['bass', 'b.f.b...', 0.8], ['drum', 'K.K.K...', 0.6], ['drum', { n: 'C', at: [4] }, 0.36]] } } },

  // ten thousand jars. Nobody is humming; it is only that some of the lids do not fit
  rstore: { key: 'A minor', step: 0.27, bar: 8, wet: 0.62, form: 'A B A2 C', sec: {
    A: { ch: 'Am Am F E5 Am Am Dm E', tr: [['pluck', '0..1..2.', 0.72], ['plank', { n: 'e5/1 -/6 c5/1 | -/8 | -/3 a4/1 -/4 | -/8 | e5/1 -/6 g5/1 | -/8 | -/3 d5/1 a4 -/3 | gs4/1 -/7' }, 0.7], ['low', { n: 'a3/12 c4/4 | f3/8 | e3 | a3/12 e4/4 | d4/8 | b3', arc: 0.2 }, 0.6], ['drum', 'Q...Q...', 0.32], ['drum', { n: 'Y', at: [11, 30, 47, 58] }, 0.3]] },
    // a lid comes off, and it is somebody's Sunday. And another
    B: { ch: 'C G G5 G C5 F Am E', tr: [['hum', { n: 'e5/2 d5/1 e5 g5/4 | d5/5 b4/2 -/1 | -/8 | g4/1 a4 b4/2 d5/4 | -/8 | c5/2 f5 a5/3 g5/1 | e5/3 -/5 | -/8' }, 0.58], ['rim', { n: '-/16 | b4/6 -/2 | -/8 | g5/8 | -/16 | b4/8' }, 0.6], ['air', 'b', 0.42], ['drum', { n: 'W', at: [15, 16, 32, 33, 51] }, 0.34], ['drum', 'Q...Q...', 0.26]] },
    A2: { ch: 'Am Am F E5 Dm Am E Am', tr: [['glass', { n: '-/4 e6/1 c6 a5/2 | -/8 | -/4 c6/1 a5 f5/2 | -/8 | -/4 f6/1 d6 a5/2 | -/8 | e5/1 gs5 b5 d6 e6/4 | -/8' }, 0.55], ['pluck', '0..1..2.', 0.72], ['bass', 'b.......', 0.66], ['drum', 'Q...Q...', 0.32], ['drum', '......W.', 0.18]] },
    // the back wall
    C: { ch: 'A5 A5 A5 A5 F5 F5 E5 E5', tr: [['low', { n: 'a3/28 -/4 | f3/12 -/4 | e3/12 -/4' }, 0.8], ['drum', { n: 'B', at: [0, 16, 32, 48] }, 0.5], ['drum', 'Q...Q...', 0.24], ['rim', { n: '-/8 | e5 | -/8 | c5 | -/8 | a4 | -/8 | b4' }, 0.6]] },
  } },

  // almost nothing. It goes round the village, window by window, and at yours it stays the longest
  rnight: { key: 'G minor', step: 0.52, bar: 8, wet: 0.85, form: 'A B C', sec: {
    A: { ch: 'G5 G5 G5 G5', tr: [['air', 'b', 0.42], ['drum', { n: 'E', at: [6, 7, 8] }, 0.24], ['rim', { n: '-/16 f5/4 d5 | -/8' }, 0.5], ['drum', { n: 'E', at: [27, 28, 29] }, 0.32]] },
    B: { ch: 'Eb Eb Gm Gm', tr: [['air', 'b', 0.42], ['glass', { n: 'f4/3 bb4/1 d5/4 | -/8 | c5/3 bb4/1 g4/4 | -/8' }, 0.42], ['drum', { n: 'E', at: [12, 13, 14] }, 0.46]] },
    C: { ch: 'D5 D5 G5 G5', tr: [['air', 'b', 0.4], ['drum', { n: 'E', at: [4, 5, 6] }, 0.7], ['drum', { n: 'E', at: [17, 18, 19] }, 0.62], ['rim', { n: '-/8 | a5/4 -/4 | -/16' }, 0.42]] },
  } },

  // champions. One of them cannot stand still, and the other holds the door for you while he wins
  rkeeper: { key: 'E minor', step: 0.1, bar: 12, wet: 0.2, form: 'I A B A2 C B', loop: 1, sec: {
    I: { ch: 'Em Em C B', tr: [['pluck', '0.1.2.3.2.1.', 0.9], ['drum', { p: 'J.JJ.JJ.JJ.J', from: 0.2, to: 0.9 }, 0.5], ['reed', { n: '-/12 | -/6 b4/1 e5 g5 b5 e6/2 | -/12 | ds6/2 b5 fs5 ds5 b4/4' }, 0.7], ['drum', { p: 'K.....K.....', from: 0.4, to: 1 }, 0.8], ['bass', 'b...........', 0.85]] },
    A: { ch: SKATECH, tr: [['reed', { n: SKATE }, 1], ['pluck', '0.1.2.0.1.2.', 0.6], ['bass', 'b..b..b..f..', 0.92], ['drum', 'K.....K..K..', 0.82], ['drum', '...S.....S..', 0.62], ['drum', 'J.JJ.JJ.JJ.J', 0.34]] },
    B: { ch: 'C D Bm Em C D B B', tr: [['reed', { n: 'e5/3 g5/1 c6/2 b5/3 a5/1 g5/2 | fs5/3 a5/1 d6/2 c6/3 b5/1 a5/2 | b5/6 fs5/2 d5 fs5 | g5/6 e5 | e5/3 g5/1 c6/2 e6/3 d6/1 c6/2 | d6/3 c6/1 b5/2 a5/3 g5/1 fs5/2 | ds5/2 fs5 b5 ds6 b5 fs5 | b5/10 -/2' }, 0.98], ['horn', { n: 'c4/12 | d4 | b3 | e4 | c4 | d4 | b3 | b3/6 ds4' }, 0.66], ['bass', 'b..b..b..f..', 0.95], ['drum', 'K..K..K..K.K', 0.78], ['drum', '...S.....S.S', 0.66], ['drum', 'HHHHHHHHHHHH', 0.24], ['drum', { first: 'C...........' }, 0.4]] },
    A2: { ch: SKATECH, tr: [['horn', { n: up(SKATE, -12) }, 1.05], ['hammer', '3.2.1.2.1.0.', 0.85], ['bass', 'b..b..b..f..', 0.92], ['drum', 'K.....K..K..', 0.84], ['drum', '...S.....S..', 0.66], ['drum', 'J.JJ.JJ.JJ.J', 0.36]] },
    // after you. No, please. After you
    C: { ch: 'Am Em C G Am Em B B', tr: [['horn', { n: 'a3/6 c4 | b3/12 | g3/6 c4 | d4/12 | e4/6 c4 | b3/12 | a3/6 fs3 | b3/12' }, 0.85], ['glass', { n: '-/12 | e5/2 g5 b5/8 | -/12 | d5/2 g5 b5/8 | -/12 | g5/2 b5 e6/8 | -/24' }, 0.85], ['air', 'b', 0.55], ['drum', 'G...........', 0.5], ['drum', 'E..E..E.....', 0.4], ['bass', 'b.....f.....', 0.7], ['drum', { p: 'K..K..K.KK.K', from: 0, to: 0.9 }, 0.6]] },
  } },

  // the whole length of a bear, on a sledge, with the snow behind you
  rflight: { key: 'G major', step: 0.09, bar: 16, wet: 0.24, form: 'I A B C A2 B', loop: 1, sec: {
    I: { ch: 'E5 B', tr: [['drum', { p: 'G...G...G.G.GGGG', from: 0.5, to: 1 }, 0.8], ['drum', { p: 'J.J.J.J.J.J.J.J.', from: 0.2, to: 1 }, 0.55], ['stab', { n: '-/16 | b4/2 b4 ds5 ds5 fs5 fs5 a5 b5' }, 0.5]] },
    A: { ch: DOWNCH, tr: [['reed', { n: DOWN }, 0.98], ['hammer', '0.1.2.1.0.1.2.1.', 0.7], ['bass', 'b.b.f.b.b.b.f.b.', 0.95], ['drum', 'K..KK...K..KK.K.', 0.8], ['drum', '....S.......S...', 0.7], ['drum', 'J.J.J.J.J.J.J.J.', 0.4]] },
    B: { ch: 'C D G Em C D G G', tr: [['choir', { n: 'e5/6 d5/2 c5/4 g4 | d5/6 c5/2 a4/4 fs4 | b4/6 a4/2 g4/4 d5 | e5/4 g5 b5/8 | c5/8 e5 | d5/4 e5 fs5 d5 | g5/8 d5/4 b4 | g4/12 -/4' }, 1.05], ['whistle', { n: 'e6/6 d6/2 c6/4 g5 | d6/6 c6/2 a5/4 fs5 | b5/6 a5/2 g5/4 d5 | e5/4 g5 b5/8 | c6/2 b5 c6 d6 e6/4 c6 | d6/2 c6 d6 e6 fs6/4 d6 | g6/8 d6/4 b5 | g5/12 -/4' }, 0.62], ['horn', { n: 'c4/16 | d4 | g3 | e4 | c4 | d4 | g3/32' }, 0.6], ['bass', 'b.b.f.b.b.b.f.b.', 0.95], ['drum', 'K..KK...K..KK.K.', 0.78], ['drum', '....S.......S.S.', 0.66], ['drum', 'J.JJJ.JJJ.JJJ.JJ', 0.42], ['drum', { first: 'C...............' }, 0.42]] },
    // it is very near now, and quite quiet, as a thing is that has got its breath
    C: { ch: 'Em Em F F Em Em B B', tr: [['choir', { n: 'e5/12 b4/4 | g5/12 -/4 | a5/8 f5 | c5/12 -/4 | b5/12 g5/4 | e6/12 -/4 | ds6/8 b5 | fs5/12 -/4' }, 1], ['low', '0...0...0...0...', 0.7], ['bass', 'b..b..b.b..b..b.', 0.95], ['drum', { p: 'G...G...G...G.GG', from: 0.4, to: 1 }, 0.9], ['drum', { p: 'HHHHHHHHHHHHHHHH', from: 0.1, to: 0.9 }, 0.36], ['drum', { n: 'V', at: [0, 64] }, 0.6]] },
    A2: { ch: DOWNCH, tr: [['horn', { n: up(DOWN, -12) }, 1.05], ['reed', { n: DOWN }, 0.6], ['hammer', { n: 'b5/2 g5 e5 g5 b5 g5 e5 b4 | c6 g5 e5 g5 c6 g5 e5 c5 | d6 b5 g5 b5 d6 b5 g5 d5 | a5 fs5 d5 fs5 a5 d6 a5 fs5 | b5 g5 e5 g5 b5 g5 e5 b4 | c6 g5 e5 g5 c6 g5 e5 c5 | c6 a5 e5 a5 c6 a5 e5 a4 | b5 fs5 ds5 fs5 b5 ds6 b5 fs5' }, 0.75], ['bass', 'b.b.f.b.b.b.f.b.', 0.95], ['drum', 'K..KK...K..KK.K.', 0.82], ['drum', '....S.......S...', 0.72], ['drum', 'J.J.J.J.J.J.J.J.', 0.44]] },
  } },

  // a hill, walking in its sleep
  rboss: { key: 'C minor', step: 0.14, bar: 12, wet: 0.36, form: 'I A B C A2 B', loop: 1, sec: {
    I: { ch: 'C5 C5 Ab G', tr: [['drum', { n: 'B', at: [0, 12, 24, 36] }, 1.5], ['low', { n: 'c3/20 -/4 | ab3/12 | g3' }, 1], ['drum', { p: 'G...........', from: 0.6, to: 1 }, 1], ['drum', { p: '......K.....', from: 0.2, to: 1 }, 0.7]] },
    A: { ch: HILLCH, tr: [['horn', { n: HILL }, 1.35], ['choir', { n: '-/12 | g5/9 -/3 | -/12 | ab5/9 -/3 | -/12 | f5/9 -/3 | -/12 | b5/9 -/3' }, 0.8], ['low', '0.....0.....', 0.62], ['bass', 'b..b..b..b.f', 1], ['drum', 'G.....G.....', 1], ['drum', '......S.....', 0.7], ['drum', 'K..K..K..K..', 0.55]] },
    B: { ch: 'Cm Bb Ab G Cm Bb Fm G', tr: [['reed', { n: 'c6/3 bb5/1 ab5 g5 eb5/6 | d5/3 f5/1 g5 ab5 bb5/6 | c6/3 ab5/1 g5 f5 eb5/3 c5 | d5/3 eb5/1 f5 g5 b4/6 | c5/1 eb5 g5 c6/3 bb5/1 ab5 g5 eb5/3 | f5/1 ab5 bb5 d6/3 c6/1 bb5 ab5 f5/3 | eb5/3 f5 ab5 c6 | b5/3 g5/1 f5 d5 g5/6' }, 1.15], ['horn', { n: 'c4/9 g3/3 | bb3/12 | ab3/9 eb4/3 | g3/12 | c4/9 g3/3 | bb3/12 | f3 | g3' }, 0.9], ['stab', '0..0..0..0..', 0.4], ['bass', 'b.bb.bb.bb.f', 1], ['drum', 'G.....G.....', 0.9], ['drum', 'K..K..K..K.K', 0.66], ['drum', '...S.....S..', 0.6], ['drum', 'HHHHHHHHHHHH', 0.3], ['drum', { first: 'C...........' }, 0.4]] },
    // it is dreaming. There was something it always went to sleep to. How did it end?
    C: { ch: 'Eb Ab Fm Bb Cm Eb Bb Bb', tr: [['glass', { n: slow(only(up(HOME, 5), 6, 0, 1, 2, 3, 4, 5), 2) }, 1.15], ['hum', { n: slow('-/24 | g4/2 bb4/1 c5/3 | bb4/2 g4/1 eb4/3 | -/12', 2), arc: 0.2 }, 0.8], ['air', 'b', 0.7], ['drum', { n: 'B', at: [0, 24, 48, 72] }, 1.5], ['drum', { n: 'G', at: [0, 24, 48, 72, 84, 90, 93] }, 0.6], ['bass', 'b...........', 0.75]] },
    A2: { ch: HILLCH, tr: [['horn', { n: HILL }, 1.3], ['choir', { n: up(HILL, 12) }, 1.1], ['stab', '0..0.00..0.0', 0.42], ['bass', 'b.bb.bb.bb.f', 1], ['drum', 'G..G..G..G..', 0.9], ['drum', 'K..K..K..K..', 0.6], ['drum', '......S...SS', 0.76], ['drum', 'HHHHHHHHHHHH', 0.32]] },
  } },

  // K: three knocks, and somebody opens. V: she says it, because she thinks nobody knows it. W: window after window. M N: everybody, and the rhyme on top of it; they were made for each other. H: the hill turns round three times, like a dog, and lies down
  rend: { key: 'Bb major', step: 0.3, bar: 6, wet: 0.5, form: 'K V W M N H', loop: 5, parts: { knock: 'K', verse: 'V', whole: 'W', home: 'H' }, sec: {
    K: { ch: 'Bb5 Bb5', tr: [['drum', { n: 'E', at: [0, 2, 4] }, 1], ['air', 'b', 0.3]] },
    V: { ch: HOMECH, tr: [['hum', { n: HOME, arc: 0.2 }, 0.9], ['air', 'b', 0.42], ['pluck', '0..2..', 0.75]] },
    W: { ch: HOMECH2, tr: [['hum', { n: HOME2 }, 0.75], ['reed', { n: HOME2, from: 0.3, to: 1 }, 0.62], ['bell', { n: 'bb4/3 g5 | c5 eb5 | d5 f5 | c5 a5 | g5 bb5 | eb5 g5 | f5 a5 | bb5/6', from: 0.4, to: 1 }, 0.7], ['pluck', { p: '012321', from: 0.6, to: 1 }, 0.85], ['bass', { p: 'b..f..', from: 0.3, to: 1 }, 0.8], ['drum', { p: 'N.NN.N', from: 0, to: 0.8 }, 0.3], ['air', 'b', 0.42]] },
    M: { ch: HOMECH, tr: [['choir', { n: HOME }, 1.25], ['reed', { n: HOME }, 0.62], ['plank', { n: RHYME }, 0.95], ['whistle', { n: RHYME }, 0.42], ['hammer', '012321', 0.62], ['bass', 'b..f..', 0.88], ['drum', 'K..T.H', 0.62], ['drum', 'N.NN.N', 0.3], ['drum', { first: 'C.....' }, 0.3]] },
    N: { ch: HOMECH2, tr: [['choir', { n: HOME2 }, 1.2], ['reed', { n: HOME2 }, 0.65], ['horn', { n: 'eb4/6 | c4 | d4/3 bb3 | c4/6 | eb4 | g3 | f3 | bb3' }, 0.7], ['bell', { n: 'g5/6 | eb5 | f5 | c6 | bb5 | g5 | d5/3 a5 | bb5/6' }, 0.55], ['hammer', 'b12321', 0.7], ['bass', 'b..f..', 0.9], ['drum', 'K..T.H', 0.64], ['drum', 'N.NN.N', 0.34], ['drum', 'G.....', 0.4]] },
    H: { step: 0.36, ch: HOMECH, tr: [['hum', { n: HOME, arc: 0.2 }, 0.55], ['glass', { n: only(RHYME, 6, 0, 1, 6, 7) }, 0.5], ['pluck', '0.2.3.', 0.8], ['air', 'b', 0.4], ['drum', { n: 'B', at: [0, 12, 24, 36] }, 0.8]] },
  } },
};

/* ------------------------------------------------------------------ sounds */
/** One knuckle on a window frame. */
const tap = (k, d, v, r = 1) => { k.drum(d, 'E', v, r); k.noise(d + 0.012, { dur: 0.1, f: 3400, vol: 0.02 * v, q: 3, a: 0.004 }); };
/** What a sheet of ice says when it cracks a long way off: the high notes get here first. */
const chirp = (k, d, f, s, v) => { k.tone(d, { pts: [[0, f * 5.5], [s * 0.06, f * 2.4], [s * 0.3, f * 1.25], [s, f]], dur: s, vol: v, a: 0.001 }); k.tone(d + 0.004, { pts: [[0, f * 8], [s * 0.08, f * 3], [s * 0.4, f * 1.6]], dur: s * 0.45, vol: v * 0.4, a: 0.001 }); };
/** A hinge. */
export const hinge = (k, d, f, s, v = 0.09) => k.tone(d, { pts: [[0, f], [s * 0.4, f * 1.42], [s * 0.7, f * 1.24], [s, f * 1.6]], dur: s + 0.05, type: 'sawtooth', lp: 1900, vol: v, a: 0.03, trem: [R(34, 46), 0.9, 'square'] });
/** Somebody saying something, too quietly for you. */
export const whisper = (e, out, t, n, v, f = 1) => { for (let i = 0; i < n; i++) { const d = t + i * R(0.11, 0.19), a = pick([[620, 1500], [900, 1250], [420, 2100], [1300, 2500], [760, 1050]]); e.noise(out, d, { dur: R(0.07, 0.15), f: a[0] * f, f2: a[1] * f, vol: v * R(0.5, 1), q: 4.5, a: 0.02 }); if (i % 3 === 1) e.noise(out, d + 0.05, { dur: 0.07, type: 'highpass', f: 5200, vol: v * 0.22, a: 0.01 }); } };
/** The lamps along the ice: they climb. */
const RINGS = [70, 72, 74, 77, 79, 82, 84, 86, 89, 91, 94], ring = (n) => RINGS[Math.min(n, RINGS.length - 1)];
/** Every window that opens has the next note of HOME in it. */
const TUNE = [65, 70, 74, 72, 70, 67, 67, 72, 75, 79, 77, 72, 74, 77, 79, 77, 74, 70, 72, 74, 72, 69, 70];
const ICICLES = [70, 72, 74, 77, 79];

export const SFX5 = {
  // ---- skates. The gliding is audio.loop('skate')
  skate_on: (k) => { [0, 0.11].forEach((d, i) => { k.drum(d, 'W', 0.5, 1.5 + i * 0.2); k.tone(d + 0.01, { f: 2900 + i * 420, dur: 0.24, vol: 0.05, a: 0.001 }); }); k.noise(0.2, { dur: 0.3, f: 2600, f2: 5200, vol: 0.16, q: 1.4, a: 0.05 }); k.bell(0.26, 82, 0.14, 'glass'); },
  skate_off: (k) => { k.noise(0, { dur: 0.16, f: 4200, f2: 1700, vol: 0.14, q: 1.2, a: 0.01 }); [0.12, 0.23].forEach((d) => k.drum(d, 'W', 0.5, 1.15)); k.drum(0.24, 'X', 0.7, 1); },
  skate_push: (k) => { k.noise(0, { dur: 0.24, f: 2100, f2: 4700, vol: 0.34, q: 1.6, a: 0.05 }); k.noise(0.02, { dur: 0.16, type: 'lowpass', f: 700, f2: 300, vol: 0.2, a: 0.02 }); k.tone(0.04, { f: 1750, f2: 2300, dur: 0.16, vol: 0.02, a: 0.03 }); },
  skate_stop: (k) => { k.noise(0, { dur: 0.62, f: 5400, f2: 1500, vol: 0.5, q: 0.9, a: 0.02, trem: [47, 0.35] }); k.noise(0.04, { dur: 0.5, type: 'lowpass', f: 900, f2: 260, vol: 0.34, a: 0.03 }); for (let i = 0; i < 9; i++) k.tone(0.28 + R(0, 0.35), { f: R(2600, 5400), dur: 0.05, vol: 0.035, a: 0.001 }); },
  skate_land: (k) => { k.drum(0, 'W', 0.6, 1.3); k.drum(0.004, 'O', 0.5, 1.5); k.noise(0, { dur: 0.2, f: 3800, f2: 2200, vol: 0.24, q: 1.1, a: 0.002 }); k.tone(0.002, { f: 3140, dur: 0.4, vol: 0.035, a: 0.001 }); },
  ice_creak: (k) => { k.tone(0, { pts: [[0, 118], [0.25, 172], [0.5, 141], [0.9, 206]], dur: 0.95, type: 'sawtooth', lp: 900, vol: 0.2, a: 0.08, trem: [27, 0.92, 'square'] }); k.noise(0.1, { dur: 0.7, f: 480, f2: 760, vol: 0.12, q: 4, a: 0.2, trem: [23, 0.8] }); chirp(k, 0.55, 210, 0.5, 0.07); },
  /** pitch: high for the first hairline, low when it is about to go. */
  ice_crack: (k) => { k.noise(0, { dur: 0.05, type: 'highpass', f: 1900, vol: 0.6, a: 0.0008 }); k.drum(0, 'W', 0.7, 0.8); chirp(k, 0.004, 260, 0.75, 0.24); for (let i = 0; i < 6; i++) k.noise(0.05 + i * R(0.03, 0.07), { dur: 0.018, f: R(2400, 5600), vol: 0.3 * 0.82 ** i, q: 1.4, a: 0.0008 }); k.noise(0.02, { dur: 0.7, type: 'lowpass', f: 420, f2: 120, vol: 0.34, a: 0.01 }); },
  ice_break: (k) => { k.noise(0, { dur: 0.09, type: 'highpass', f: 1300, vol: 0.8, a: 0.0008 }); k.drum(0, 'K', 1, 0.8); k.drum(0.01, 'O', 0.9, 0.7); k.shatter(0.01, 18, 0.7, 0.16, 1300, 5200); [0.05, 0.13, 0.24].forEach((d) => { k.drum(d, 'W', 0.7, R(0.55, 0.8)); k.noise(d, { dur: 0.05, f: R(1500, 3000), vol: 0.4, q: 1, a: 0.001 }); }); chirp(k, 0.02, 120, 1.1, 0.2); k.noise(0.18, { dur: 1, type: 'lowpass', f: 1500, f2: 260, vol: 0.6, a: 0.04 }); for (let i = 0; i < 9; i++) k.tone(0.4 + i * 0.07 + R(0, 0.04), { f: R(260, 520), f2: R(620, 1000), dur: 0.09, vol: 0.12 * 0.9 ** i }); },
  // ---- the sliding floors
  slide_go: (k) => { k.noise(0, { dur: 0.7, f: 900, f2: 2600, f3: 1700, vol: 0.2, q: 2.2, a: 0.12 }); k.tone(0, { f: 392, f2: 622, dur: 0.6, vol: 0.05, a: 0.1, type: 'triangle' }); k.drum(0, 'X', 0.5, 1.4); },
  slide_stop: (k) => { k.drum(0, 'O', 0.6, 1.1); k.drum(0.004, 'W', 0.5, 0.7); k.noise(0, { dur: 0.13, f: 2300, f2: 900, vol: 0.2, q: 0.9, a: 0.002 }); },
  /** A block of ice as big as a cupboard gets the message. */
  slide_push: (k) => { k.drum(0, 'O', 0.95, 0.85); k.drum(0, 'W', 0.7, 0.55); k.tone(0, { f: 640, f2: 590, dur: 0.22, vol: 0.12, a: 0.001 }); k.noise(0.04, { dur: 0.9, f: 620, f2: 1500, vol: 0.22, q: 1.6, a: 0.12, trem: [19, 0.3] }); k.shatter(0.01, 5, 0.12, 0.06, 2400, 5200); },
  slide_bell: (k) => { [0, 0.16, 0.32].forEach((d, i) => { k.bell(d, 82, 0.5 - i * 0.1); k.bell(d + 0.08, 86, 0.3 - i * 0.07); }); k.noise(0.4, { dur: 0.9, f: 700, f2: 1700, vol: 0.12, q: 1.4, a: 0.4 }); [0.75, 0.88, 1.02].forEach((d) => k.drum(d, 'O', 0.4, 0.8)); },
  plate_down: (k) => { k.drum(0, 'O', 0.8, 0.7); k.noise(0, { dur: 0.22, type: 'lowpass', f: 420, f2: 180, vol: 0.5, a: 0.01, trem: [31, 0.6] }); k.drum(0.19, 'A', 0.24, 0.8); k.drum(0.19, 'W', 0.6, 0.6); k.bell(0.21, 70, 0.26); },
  plate_up: (k) => { k.drum(0, 'A', 0.2, 1); k.noise(0.02, { dur: 0.24, type: 'lowpass', f: 220, f2: 520, vol: 0.44, a: 0.08, trem: [31, 0.6] }); k.drum(0.24, 'W', 0.5, 0.95); k.bell(0.05, 65, 0.2); },
  slide_done: (k) => { [65, 70, 74, 77, 82].forEach((m, i) => { k.bell(i * 0.1, m, 0.36); k.bell(i * 0.1 + 0.03, m + 12, 0.2, 'glass'); }); k.noise(0.4, { dur: 1.3, type: 'lowpass', f: 190, f2: 460, vol: 0.55, a: 0.25, trem: [15, 0.7] }); k.drum(1.6, 'K', 0.8, 0.75); k.drum(1.6, 'W', 0.6, 0.6); },
  lamp_melt: (k) => { k.noise(0, { dur: 1.1, type: 'highpass', f: 3600, vol: 0.12, a: 0.08, trem: [13, 0.4] }); k.noise(0, { dur: 0.8, f: 1500, f2: 2700, vol: 0.12, q: 1.2, a: 0.1 }); for (let i = 0; i < 9; i++) k.drum(0.25 + i * 0.1 + R(0, 0.05), 'Y', R(0.25, 0.6), R(0.8, 1.5)); k.tone(0.5, { f: 720, f2: 240, dur: 0.6, vol: 0.05, a: 0.1 }); },
  // ---- the sledge. The run itself is audio.loop('sledge')
  sledge_on: (k) => { k.drum(0, 'O', 0.7, 1.05); k.drum(0.05, 'X', 0.9, 0.8); [0.03, 0.12, 0.2].forEach((d) => k.drum(d, 'J', 0.6, R(0.85, 1.1))); k.noise(0.12, { dur: 0.5, f: 900, f2: 2100, vol: 0.2, q: 0.8, a: 0.15 }); },
  sledge_off: (k) => { k.noise(0, { dur: 0.4, f: 1900, f2: 600, vol: 0.24, q: 0.8, a: 0.02 }); k.drum(0.05, 'X', 1, 0.7); k.drum(0.24, 'O', 0.5, 0.9); k.drum(0.1, 'J', 0.5, 0.8); },
  sledge_land: (k) => { k.drum(0, 'O', 0.95, 0.75); k.drum(0.004, 'X', 1.2, 0.6); k.drum(0, 'J', 0.9, 0.9); k.drum(0.09, 'J', 0.5, 1.05); k.noise(0, { dur: 0.35, type: 'lowpass', f: 1100, f2: 300, vol: 0.5, a: 0.004 }); k.drum(0.02, 'W', 0.4, 0.8); },
  /** A brass lamp goes by. n climbs. */
  lamp_ring: (k) => { const m = ring(k.n); k.bell(0, m, 0.5); k.bell(0.04, m + 12, 0.24, 'glass'); k.noise(0, { dur: 0.3, type: 'lowpass', f: 500, f2: 1500, vol: 0.2, a: 0.05 }); k.drum(0, 'J', 0.4, 1.1); },
  /** Whump. It has got you, and it is quite soft, and very dark. */
  snow_caught: (k) => { k.noise(0, { dur: 1.3, type: 'lowpass', f: 1500, f2: 110, vol: 1, a: 0.03 }); k.drum(0.06, 'K', 0.9, 0.6); k.drum(0.05, 'G', 0.8, 0.7); for (let i = 0; i < 5; i++) k.drum(0.3 + i * 0.13, 'X', 0.6 - i * 0.09, R(0.5, 0.8)); k.noise(0.7, { dur: 0.9, type: 'lowpass', f: 300, f2: 120, vol: 0.3, a: 0.2 }); },
  /** The whole slope lets go, somewhere above you. */
  snowslide: (k) => { k.noise(0, { dur: 0.08, type: 'highpass', f: 900, vol: 0.5, a: 0.001 }); k.drum(0, 'K', 1, 0.5); k.noise(0.1, { dur: 4.2, type: 'lowpass', f: 120, f2: 900, f3: 240, vol: 1, a: 1.5, trem: [7, 0.35] }); k.noise(0.5, { dur: 3.4, f: 900, f2: 2600, f3: 1200, vol: 0.22, q: 0.6, a: 1.4 }); for (let i = 0; i < 10; i++) k.drum(0.6 + i * 0.27 + R(0, 0.1), i % 3 ? 'X' : 'O', R(0.4, 0.8), R(0.4, 0.7)); },
  // ---- in the hill
  blast: (k) => { k.noise(0, { dur: 0.1, type: 'highpass', f: 900, vol: 1, a: 0.0008 }); k.drum(0, 'K', 1.2, 0.5); k.drum(0, 'G', 1.2, 0.5); k.tone(0, { f: 92, f2: 28, dur: 1.2, vol: 0.6, a: 0.003 }); k.noise(0, { dur: 2.6, type: 'lowpass', f: 2200, f2: 70, vol: 1, a: 0.005 }); k.shatter(0.12, 20, 1.3, 0.13, 1100, 4600); [0.55, 1.05, 1.7].forEach((d, i) => k.noise(d, { dur: 1.4, type: 'lowpass', f: 300 - i * 60, f2: 70, vol: 0.5 * 0.6 ** i, a: 0.06, trem: [6, 0.5] })); for (let i = 0; i < 8; i++) k.drum(0.4 + i * 0.14 + R(0, 0.08), pick(['R', 'W', 'O']), 0.5 * 0.85 ** i, R(0.45, 0.9)); },
  /** The same, from the town: a cup moves on its saucer. */
  blast_far: (k) => { k.noise(0, { dur: 2, type: 'lowpass', f: 190, f2: 55, vol: 0.9, a: 0.02 }); k.drum(0, 'G', 0.7, 0.45); [0.2, 0.26, 0.33, 0.41].forEach((d, i) => k.tone(d, { f: 2700 + (i % 2) * 340, dur: 0.12, vol: 0.05 * 0.8 ** i, a: 0.001 })); },
  // ---- it goes from house to house. n: which window
  window_knock: (k) => { const r = 0.94 + ((k.n * 0.37) % 1) * 0.14; [[0, 0.86], [0.56, 0.78], [1.14, 0.66]].forEach(([d, v]) => tap(k, d + R(0, 0.012), v, r * R(0.985, 1.015))); k.noise(1.5, { dur: 1.5, f: 520, f2: 380, vol: 0.035, q: 2.4, a: 0.7 }); },
  /** It has turned round. It comes back. Three more, and then it is not sure it should have. */
  window_knock_last: (k) => { [[0, 0.7], [0.6, 0.6], [1.35, 0.4]].forEach(([d, v]) => tap(k, d, v, 0.97)); k.noise(1.7, { dur: 1.8, f: 460, f2: 300, vol: 0.05, q: 2.4, a: 0.8 }); k.bell(2.1, 77, 0.05, 'glass'); },
  /** Only one of the three. For the glass that is yours. */
  knock_one: (k) => { tap(k, 0, 0.9, 0.95); k.noise(0.4, { dur: 1.1, f: 500, f2: 380, vol: 0.03, q: 2.4, a: 0.5 }); },
  /** Painted shut for three hundred years, and somebody pulls. */
  stuck: (k) => { hinge(k, 0, 128, 0.5, 0.17); k.noise(0.04, { dur: 0.46, f: 620, f2: 900, vol: 0.1, q: 2, a: 0.1, trem: [23, 0.8] }); [0.1, 0.22, 0.31, 0.42].forEach((d) => { k.drum(d, 'W', R(0.3, 0.5), R(0.6, 0.8)); k.tone(d, { f: R(1700, 2300), dur: 0.05, vol: 0.05, a: 0.001 }); }); },
  /** An old nail comes out of the wood, and lands on the step. */
  nail: (k) => { hinge(k, 0, 520, 0.5, 0.09); hinge(k, 0.6, 610, 0.34, 0.09); k.drum(0.98, 'W', 0.6, 1.5); for (const [d, v] of [[1.36, 0.12], [1.5, 0.07], [1.58, 0.04]]) { k.tone(d, { f: 3150, dur: 0.16, vol: v, a: 0.001 }); k.tone(d, { f: 5240, dur: 0.09, vol: v * 0.5, a: 0.001 }); } },
  window_open: (k) => { k.drum(0, 'A', 0.16, 1.7); k.drum(0.08, 'W', 0.4, 1.1); hinge(k, 0.2, 300, 0.55, 0.075); k.noise(0.3, { dur: 2.2, type: 'lowpass', f: 420, f2: 1400, f3: 360, vol: 0.34, a: 0.7 }); k.noise(0.6, { dur: 1.7, type: 'highpass', f: 4200, vol: 0.03, a: 0.5 }); [70, 77].forEach((m, i) => k.bell(0.75 + i * 0.2, m, 0.12, 'glass')); },
  /** Window after window, a hand's breadth each. n: how many before this one; together they have the tune. */
  windows: (k) => { const m = TUNE[k.n % TUNE.length]; k.drum(0, 'W', 0.32, R(0.95, 1.25)); hinge(k, 0.02, R(330, 460), 0.18, 0.045); k.hammer(0.1, m, 0.72); k.bell(0.1, m + 12, 0.24, 'glass'); k.tone(0.1, { f: hz(m), dur: 1.5, vol: 0.05, a: 0.12, type: 'triangle' }); k.noise(0.08, { dur: 0.5, type: 'lowpass', f: 900, f2: 400, vol: 0.09, a: 0.08 }); },
  shutters: (k) => { [0, 0.24].forEach((d) => { k.drum(d, 'O', 0.8, 1); k.drum(d, 'W', 0.7, 0.7); }); [0.5, 0.68, 0.86].forEach((d) => { k.drum(d, 'A', 0.3, 0.9); k.drum(d, 'W', 0.5, 0.9); }); },
  // ---- her
  frost: (k) => { for (let i = 0; i < 16; i++) k.tone(1.6 * (i / 16) ** 1.3 + R(0, 0.04), { f: R(2600, 6800), dur: R(0.06, 0.22), vol: 0.045, a: 0.002 }); [82, 86, 89, 94].forEach((m, i) => k.bell(0.3 + i * 0.32, m, 0.1, 'glass')); k.noise(0, { dur: 1.7, f: 5200, f2: 7600, vol: 0.04, q: 2, a: 0.8, trem: [21, 0.8] }); },
  /** She remembers who she is: a cold draught, and then not. */
  warm_wind: (k) => { k.noise(0, { dur: 4, type: 'lowpass', f: 300, f2: 1500, f3: 420, vol: 0.5, a: 1.5 }); [58, 65, 70, 74, 77].forEach((m, i) => k.tone(0.5 + i * 0.22, { f: hz(m), dur: 3 - i * 0.2, vol: 0.07, a: 0.7, hold: 1.2, type: 'triangle', trem: [4 + i * 0.3, 0.2] })); k.tone(1.7, { pts: [[0, 1180], [0.7, 1570], [1.6, 1560]], dur: 1.9, vol: 0.022, a: 0.7 }); [70, 74, 72, 70, 67].forEach((m, i) => k.hammer(1.4 + i * 0.26, m, 0.4)); },
  kettle: (k) => { k.noise(0, { dur: 2.2, type: 'lowpass', f: 420, f2: 900, vol: 0.22, a: 0.9, trem: [17, 0.6] }); k.tone(0.5, { pts: [[0, 900], [0.8, 1480], [1.7, 1560]], dur: 1.9, vol: 0.09, a: 0.8, trem: [6, 0.15] }); k.tone(0.6, { pts: [[0, 1800], [0.8, 2960], [1.6, 3120]], dur: 1.7, vol: 0.025, a: 0.8 }); k.noise(0.8, { dur: 1.5, type: 'highpass', f: 3800, vol: 0.06, a: 0.6 }); },
  toast: (k) => { k.drum(0, 'A', 0.24, 1.4); k.drum(0.01, 'W', 0.7, 1.2); k.tone(0.01, { f: 380, f2: 760, dur: 0.12, vol: 0.14, a: 0.003 }); k.noise(0.26, { dur: 0.09, f: 2700, vol: 0.2, q: 0.9, a: 0.002 }); for (let i = 0; i < 6; i++) k.noise(0.5 + i * 0.07, { dur: 0.05, f: R(2100, 3400), vol: 0.13, q: 1.2, a: 0.006 }); },
  // ---- jars. n: who
  jar_open: (k) => { [0, 0.13].forEach((d, i) => k.tone(d, { pts: [[0, 1250 + i * 200], [0.09, 1750 + i * 200]], dur: 0.11, type: 'sawtooth', lp: 3400, vol: 0.04, a: 0.01, trem: [61, 0.85, 'square'] })); k.tone(0.3, { f: 300, f2: 980, dur: 0.07, vol: 0.28, a: 0.002 }); k.noise(0.31, { dur: 0.9, f: 700, f2: 2300, vol: 0.13, q: 1.1, a: 0.2 }); [74, 77, 82, 86].forEach((m, i) => k.bell(0.42 + i * 0.12, m, 0.22, 'glass')); whisper(k.e, k.o, k.t + 0.5, 6, 0.09); k.till(1.8); },
  jar_shut: (k) => { k.drum(0, 'W', 0.6, 1.4); k.tone(0, { f: 1950, dur: 0.35, vol: 0.07, a: 0.001 }); k.tone(0.12, { pts: [[0, 1700], [0.1, 1150]], dur: 0.12, type: 'sawtooth', lp: 3200, vol: 0.035, a: 0.01, trem: [58, 0.85, 'square'] }); },
  jar_whisper: (k) => { const f = [1, 1.35, 0.72, 1.6, 0.88, 1.15][Math.max(0, k.n) % 6]; whisper(k.e, k.o, k.t, 7 + (k.n % 3), 0.2, f); voice(k, 0.12, { pts: [[0, 180 * f], [0.3, 226 * f], [0.62, 190 * f], [1, 158 * f]], dur: 1.1, type: 'triangle', form: [600, 1400], vol: 0.07, breath: 0.9, a: 0.1, trem: [6, 0.5] }); k.bell(0, 86 + (k.n % 4) * 2, 0.1, 'glass'); k.till(2); },
  /** Honest Penny & Co. A pen, a stamp, and the salt counted out. And you feel lighter. */
  sold: (k) => { for (let i = 0; i < 5; i++) k.noise(i * 0.085, { dur: 0.08, f: R(2600, 4000), f2: R(3000, 4600), vol: 0.16, q: 2, a: 0.012 }); k.drum(0.62, 'P', 1); k.drum(0.62, 'A', 0.16, 1.3); for (let i = 0; i < 6; i++) k.drum(0.95 + i * 0.075, 'J', 0.6, R(1, 1.35)); k.tone(1.5, { f: 587.3, f2: 1174.7, dur: 0.9, vol: 0.05, a: 0.3 }); k.noise(1.45, { dur: 0.9, f: 2400, f2: 6000, vol: 0.05, q: 1.6, a: 0.4 }); },
  penny: (k) => { k.tone(0, { f: 2640, dur: 0.5, vol: 0.1, a: 0.001 }); k.tone(0, { f: 4310, dur: 0.3, vol: 0.05, a: 0.001 }); let d = 0.22; for (let i = 0; i < 15; i++) { k.tone(d, { f: 2380 + i * 26, dur: 0.06, vol: 0.055 * (1 - i / 18), a: 0.001 }); d += 0.105 * 0.86 ** i; } k.drum(d + 0.03, 'R', 0.3, 1.3); },
  toffee: (k) => { for (let i = 0; i < 9; i++) k.noise(i * 0.055 + R(0, 0.02), { dur: R(0.02, 0.05), type: 'highpass', f: R(3000, 5600), vol: R(0.1, 0.22), a: 0.002 }); k.tone(0.62, { f: 520, f2: 300, dur: 0.08, vol: 0.1 }); },
  // ---- the hill
  hill_breath: (k) => { k.noise(0, { dur: 2.3, type: 'lowpass', f: 90, f2: 330, vol: 0.9, a: 1.5, hold: 1.7 }); k.noise(2.5, { dur: 2.8, type: 'lowpass', f: 380, f2: 75, vol: 1, a: 0.5, trem: [11, 0.35] }); k.tone(2.55, { pts: [[0, 62], [0.6, 54], [2.4, 40]], dur: 2.5, type: 'sawtooth', lp: 260, vol: 0.2, a: 0.4, trem: [13, 0.6] }); k.tone(0.4, { f: 33, f2: 41, dur: 1.7, vol: 0.3, a: 0.9 }); },
  /** Ten nails come out of the ground, and flex. */
  hill_claws: (k) => { for (let i = 0; i < 10; i++) { const d = 0.1 + i * 0.03; k.drum(d, 'O', 0.6, 0.5 + i * 0.02); k.noise(d, { dur: 0.4, type: 'lowpass', f: 700, f2: 180, vol: 0.4, a: 0.004 }); } k.noise(0, { dur: 2.2, type: 'lowpass', f: 160, f2: 480, f3: 120, vol: 1, a: 0.5, trem: [12, 0.8] }); k.tone(0.7, { pts: [[0, 72], [0.7, 118], [1.4, 90]], dur: 1.5, type: 'sawtooth', lp: 620, vol: 0.24, a: 0.3, trem: [19, 0.9, 'square'] }); for (let i = 0; i < 9; i++) k.drum(1.3 + i * 0.1 + R(0, 0.05), 'R', 0.5 - i * 0.04, R(0.45, 0.8)); },
  /** Old Nod gets up. First the snow, then the trees, then everything else. */
  hill_up: (k) => { k.noise(0, { dur: 7, type: 'lowpass', f: 70, f2: 420, f3: 110, vol: 1.1, a: 2.2, trem: [5, 0.4] }); k.noise(0.8, { dur: 5, f: 700, f2: 2100, f3: 800, vol: 0.2, q: 0.6, a: 1.6 }); k.tone(0, { pts: [[0, 28], [2.5, 46], [5.5, 34]], dur: 6, vol: 0.5, a: 1.8 }); [1, 1.6, 2.1, 2.5, 2.8, 3.2].forEach((d, i) => { k.drum(d, 'S', 0.7, 0.42 + i * 0.05); k.crackle(d, 6, 0.3, 0.2, 900, 3000); }); [[2.2, 78], [2.24, 52]].forEach(([d, f]) => voice(k, d, { pts: [[0, f * 0.7], [0.9, f * 1.35], [1.9, f * 1.15], [3.2, f * 0.6]], dur: 3.3, form: [[260, 520], [600, 820], 1300], vol: 0.8, trem: [14, 0.45], breath: 0.5, a: 0.5, body: 0.85 })); [4.2, 5].forEach((d) => { k.drum(d, 'G', 1.2, 0.5); k.drum(d, 'K', 1.1, 0.5); k.noise(d, { dur: 1.4, type: 'lowpass', f: 700, f2: 80, vol: 0.9, a: 0.01 }); }); },
  hill_step: (k) => { k.drum(0, 'G', 1.3, 0.48); k.drum(0, 'K', 1.2, 0.5); k.tone(0, { f: 58, f2: 26, dur: 0.9, vol: 0.5, a: 0.004 }); k.noise(0, { dur: 1.3, type: 'lowpass', f: 900, f2: 80, vol: 0.8, a: 0.008 }); for (let i = 0; i < 5; i++) k.drum(0.12 + i * 0.09, 'X', 0.6 - i * 0.09, R(0.4, 0.7)); chirp(k, 0.1, 80, 1.6, 0.08); },
  /** It turns round three times, like a dog, and lies down. */
  hill_down: (k) => { [0, 0.8, 1.6].forEach((d, i) => { k.noise(d, { dur: 0.9, type: 'lowpass', f: 160, f2: 420, f3: 130, vol: 0.7, a: 0.3 }); k.drum(d + 0.35, 'G', 0.8 - i * 0.12, 0.5); }); k.drum(2.7, 'G', 1.2, 0.42); k.drum(2.7, 'K', 1, 0.45); k.noise(2.7, { dur: 2.6, type: 'lowpass', f: 1100, f2: 80, vol: 0.9, a: 0.02 }); k.noise(3.6, { dur: 3, type: 'lowpass', f: 420, f2: 70, vol: 0.8, a: 0.5 }); voice(k, 3.6, { pts: [[0, 92], [0.8, 74], [2.2, 44]], dur: 2.4, form: [[420, 260], 700], vol: 0.5, breath: 0.7, a: 0.4, body: 0.8 }); [70, 65, 58].forEach((m, i) => k.bell(4.6 + i * 0.5, m, 0.16, i ? 'brass' : 'glass')); },
  // ---- about the place
  stove: (k) => { hinge(k, 0, 210, 0.24, 0.09); k.drum(0.28, 'A', 0.5, 0.5); k.drum(0.28, 'O', 0.6, 0.9); k.noise(0.3, { dur: 1.3, type: 'lowpass', f: 300, f2: 900, f3: 260, vol: 0.5, a: 0.3, trem: [14, 0.4] }); k.crackle(0.35, 12, 1, 0.16, 1000, 3600); },
  hatch: (k) => { k.drum(0, 'X', 0.8, 0.9); hinge(k, 0.05, 190, 0.35, 0.1); k.drum(0.45, 'O', 0.9, 0.85); k.drum(0.46, 'W', 0.6, 0.7); k.noise(0.45, { dur: 0.5, type: 'lowpass', f: 600, f2: 200, vol: 0.3, a: 0.01 }); },
  ladder_down: (k) => { for (let i = 0; i < 5; i++) { k.drum(i * 0.17, 'W', 0.55, 1.05 - i * 0.07); k.drum(i * 0.17 + 0.03, 'O', 0.25, 1.3); } },
  shiver: (k) => { for (let i = 0; i < 11; i++) k.drum(i * 0.052, 'N', 0.34, R(0.75, 0.9)); voice(k, 0, { pts: [[0, 260], [0.2, 330], [0.5, 270]], dur: 0.56, type: 'triangle', form: [700, 1500], vol: 0.12, breath: 0.8, trem: [19, 0.9], a: 0.05 }); },
  spoons: (k) => { [0, 0.1, 0.16, 0.3, 0.4, 0.46, 0.6].forEach((d, i) => k.drum(d, 'N', i % 3 ? 0.6 : 0.95, i % 2 ? 1.1 : 1)); },
  icelift: (k) => { for (let i = 0; i < 9; i++) k.drum(i * 0.16, 'A', 0.18, 0.62 + (i % 2) * 0.08); k.noise(0, { dur: 1.8, type: 'lowpass', f: 260, f2: 420, vol: 0.5, a: 0.3, trem: [6.2, 0.7] }); k.tone(0.1, { pts: [[0, 130], [1, 175], [1.7, 210]], dur: 1.7, type: 'sawtooth', lp: 700, vol: 0.09, a: 0.2, trem: [25, 0.9, 'square'] }); chirp(k, 1.2, 180, 0.6, 0.06); },
  icewall: (k) => { k.noise(0, { dur: 2.2, type: 'lowpass', f: 200, f2: 520, vol: 0.8, a: 0.3, trem: [13, 0.75] }); chirp(k, 0.1, 130, 1.3, 0.14); [0.5, 0.9, 1.3].forEach((d) => k.drum(d, 'O', 0.6, 0.6)); k.shatter(1.6, 9, 0.5, 0.08); k.drum(2, 'K', 0.9, 0.7); },
  /** One of the icicles the band plays on. n 0..4. */
  icicle: (k) => { const m = ICICLES[Math.max(0, Math.min(4, k.n))]; k.bell(0, m + 12, 0.5, 'glass'); k.tone(0, { f: hz(m), dur: 1.5, vol: 0.16, a: 0.004 }); k.tone(0, { f: hz(m) * 2.76, dur: 0.5, vol: 0.05, a: 0.001 }); k.drum(0, 'N', 0.2, 1.4); },
  snowfall: (k) => { k.noise(0, { dur: 2.6, type: 'lowpass', f: 420, f2: 1100, f3: 300, vol: 0.36, a: 1 }); [89, 86, 82, 91, 84].forEach((m, i) => k.bell(0.3 + i * 0.28, m, 0.1, 'glass')); k.noise(0.2, { dur: 2.2, type: 'highpass', f: 5200, vol: 0.025, a: 0.8 }); },
  /** The moon comes up, and there is less of it. */
  moon_dark: (k) => { [50, 57, 62].forEach((m, i) => k.bell(i * 0.02, m, 0.4 - i * 0.08)); for (const [f, v] of [[146.8, 0.08], [220, 0.06], [311.1, 0.05]]) k.tone(0.1, { f, dur: 3.4, vol: v, a: 0.9, hold: 1.2, type: 'triangle', trem: [2.6, 0.3] }); k.bell(1.6, 81, 0.14, 'glass'); k.bell(2.3, 80, 0.1, 'glass'); },
  step_snow: (k) => { k.drum(0, 'X', 0.9, R(0.9, 1.15)); k.noise(0.03, { dur: 0.09, type: 'lowpass', f: 700, vol: 0.12, a: 0.02 }); },
  step_ice: (k) => { k.drum(0, 'W', 0.3, R(1.1, 1.35)); k.noise(0, { dur: 0.06, f: 3600, f2: 2400, vol: 0.09, q: 1, a: 0.002 }); k.tone(0, { f: R(1500, 1900), dur: 0.07, vol: 0.03, a: 0.001 }); },
};
export const GAIN5 = { step_snow: 0.55, step_ice: 3.2, toast: 2.4, lamp_ring: 1.6, ice_crack: 1.6, skate_stop: 1.5, skate_push: 2.8, skate_on: 1.8, skate_off: 1.6, skate_land: 1.7, slide_go: 2.2, window_knock: 1.35, knock_one: 1.4, window_knock_last: 1.3, frost: 1.9, jar_whisper: 2, toffee: 1.8, shiver: 1.1, spoons: 0.9, windows: 1.2, blast: 0.8, hill_up: 0.8, hill_step: 0.85, hill_claws: 0.85, ice_creak: 1.7, plate_up: 1.3, jar_shut: 2.6, nail: 1.5, lamp_melt: 1.05, penny: 1.7, sledge_off: 0.95 };
export const ALIAS5 = { knocking: 'window_knock', knock_window: 'window_knock', knock_soft: 'window_knock', knock_last: 'window_knock_last', open_window: 'window_open', window: 'window_open', windows_open: 'windows', nail_shutters: 'shutters', frost_grow: 'frost', kettlewind_warm: 'warm_wind', warm: 'warm_wind', kettle_boil: 'kettle', jar: 'jar_open', jar_close: 'jar_shut', whisper: 'jar_whisper', whispers: 'jar_whisper', sell: 'sold', sale: 'sold', blasting: 'blast', explosion: 'blast', boom_far: 'blast_far', avalanche: 'snowslide', hill: 'hill_up', hill_wake: 'hill_up', nod_up: 'hill_up', claws: 'hill_claws', nod_down: 'hill_down', hill_sleep: 'hill_down', breath: 'hill_breath', hill_breathe: 'hill_breath', ladder: 'ladder_down', chatter: 'shiver', ice_lift: 'icelift', ice_wall: 'icewall', moon: 'moon_dark', ice: 'ice_crack', creak: 'ice_creak', skate: 'skate_push', sledge: 'sledge_on', step_fur: 'step_snow' };
/** What the everyday sounds are here. */
export const HERE5 = { knock: 'window_knock', hoop: 'lamp_ring', race_gate: 'lamp_ring', board_land: 'sledge_land', board_on: 'sledge_on', board_off: 'sledge_off', stone_note: 'icicle', step_sand: 'step_snow', step_slate: 'step_snow' };

/* ------------------------------------------------------------------ cries */
export const CRIES5 = {
  mufflin(k) { // from inside the scarf; then a nose comes out
    [[0, 520], [0.15, 610]].forEach(([d, f]) => { voice(k, d, { pts: [[0, f * 0.8], [0.05, f * 1.25], [0.13, f * 0.85]], dur: 0.15, type: 'triangle', form: [420, 640], vol: 0.6, a: 0.02, body: 0.8 }); k.noise(d, { dur: 0.12, type: 'lowpass', f: 520, vol: 0.22, a: 0.03 }); }); k.noise(0.33, { dur: 0.1, f: 1700, f2: 2900, vol: 0.1, q: 1, a: 0.03 }); voice(k, 0.42, { pts: [[0, 700], [0.05, 1290], [0.16, 1020], [0.34, 1180]], dur: 0.38, form: [1150, 2300], vol: 0.34, a: 0.012, breath: 0.3, trem: [17, 0.35] }); [0.86, 0.94].forEach((d) => k.drum(d, 'N', 0.32, 1.5)); },
  wrapscallion(k) { // the same two yips, a good deal lower, and very pleased with themselves; needles
    [[0, 250], [0.16, 300]].forEach(([d, f]) => voice(k, d, { pts: [[0, f * 0.8], [0.06, f * 1.35], [0.17, f * 0.85]], dur: 0.19, form: [[560, 820], 1500], vol: 0.5, a: 0.015, breath: 0.4, body: 0.5 })); [0.36, 0.42, 0.5, 0.56].forEach((d, i) => { k.drum(d, 'N', 0.6, 1.2 + (i % 2) * 0.25); k.tone(d, { f: 3100 + (i % 2) * 500, dur: 0.09, vol: 0.035, a: 0.001 }); }); voice(k, 0.62, { pts: [[0, 330], [0.12, 560], [0.3, 470], [0.5, 640], [0.95, 280]], dur: 1, form: [[640, 1000], 1700, 2700], vol: 0.44, trem: [11, 0.35], breath: 0.3, a: 0.04, body: 0.4 }); k.tone(0.7, { pts: [[0, 1180], [0.2, 1570], [0.5, 1320]], dur: 0.55, vol: 0.035, a: 0.06 }); k.noise(0.6, { dur: 0.7, type: 'lowpass', f: 700, f2: 300, vol: 0.2, a: 0.15 }); },
  snowdrip(k) { // sniff. Sniff. A drop falls off
    [0, 0.2].forEach((d, i) => k.noise(d, { dur: 0.13, f: 1500, f2: 2700 + i * 300, vol: 0.42, q: 1.3, a: 0.07 })); voice(k, 0.4, { pts: [[0, 820], [0.1, 990], [0.22, 760]], dur: 0.26, type: 'triangle', form: [620, 1100], vol: 0.62, a: 0.03, body: 0.6 }); k.noise(0.66, { dur: 0.09, f: 3100, f2: 1900, vol: 0.32, q: 0.9, a: 0.003 }); voice(k, 0.66, { pts: [[0, 1350], [0.07, 900]], dur: 0.11, form: [1300, 2600], vol: 0.42, breath: 0.6, a: 0.004 }); k.drum(0.9, 'Y', 0.95, 1.3); k.bell(0.94, 89, 0.36, 'glass'); },
  avalanthus(k) { // a slope makes up its mind; and somewhere on it, flowers
    k.noise(0, { dur: 0.09, type: 'highpass', f: 1100, vol: 0.34, a: 0.001 }); k.drum(0, 'K', 0.8, 0.6); voice(k, 0.14, { pts: [[0, 88], [0.35, 124], [0.9, 112], [1.6, 66]], dur: 1.7, form: [[300, 540], [780, 960], 1900], vol: 0.72, trem: [6, 0.25], breath: 0.4, a: 0.15, body: 0.75 }); voice(k, 0.2, { pts: [[0, 176], [0.35, 249], [1.4, 140]], dur: 1.45, type: 'triangle', form: [620, 1300], vol: 0.24, a: 0.2 }); k.noise(0.2, { dur: 2, type: 'lowpass', f: 260, f2: 900, f3: 160, vol: 0.6, a: 0.6, trem: [9, 0.35] }); for (let i = 0; i < 5; i++) k.drum(0.5 + i * 0.17, 'X', 0.6, R(0.55, 0.8)); [82, 86, 89, 86, 94].forEach((m, i) => k.bell(0.8 + i * 0.13, m, 0.16, 'glass')); },
  tobogglin(k) { // honk; down it goes; bump
    [[0, 230], [0.15, 280]].forEach(([d, f]) => voice(k, d, { pts: [[0, f * 0.85], [0.04, f * 1.2], [0.13, f * 0.9]], dur: 0.14, form: [[520, 760], 1200, 2300], vol: 0.5, fm: { f: 71, d: 40 }, a: 0.01, breath: 0.3 })); k.noise(0.3, { dur: 0.5, f: 900, f2: 2700, vol: 0.24, q: 1.1, a: 0.15 }); k.tone(0.3, { f: 420, f2: 980, dur: 0.46, vol: 0.09, a: 0.08, type: 'triangle' }); k.drum(0.8, 'O', 0.8, 1.25); k.drum(0.8, 'A', 0.26, 1.2); voice(k, 0.84, { pts: [[0, 330], [0.05, 250]], dur: 0.1, form: [560, 1200], vol: 0.34, a: 0.005 }); },
  tuskboggan(k) { // the same, without the brakes
    [0, 0.09, 0.19].forEach((d) => k.drum(d, 'J', 0.8, R(0.7, 0.9))); voice(k, 0.05, { pts: [[0, 92], [0.1, 148], [0.3, 128], [0.45, 168], [1.1, 74]], dur: 1.2, form: [[420, 700], 1050, 2100], vol: 0.66, fm: { f: 43, d: 40, d2: 12 }, a: 0.03, breath: 0.45, body: 0.7 }); k.noise(0.35, { dur: 1.3, f: 700, f2: 2500, f3: 1100, vol: 0.32, q: 0.9, a: 0.4 }); k.tone(0.4, { pts: [[0, 196], [0.7, 392], [1.1, 294]], dur: 1.2, type: 'sawtooth', lp: 1500, vol: 0.06, a: 0.2, trem: [37, 0.5] }); for (let i = 0; i < 9; i++) k.drum(0.4 + i * 0.11, 'J', 0.6 - i * 0.04, R(0.75, 1.05)); [0, 0.03].forEach((d) => k.bell(1.35 + d, 58, 0.5)); k.drum(1.35, 'K', 0.9, 0.7); },
  narwhelk(k) { // brrr, all the way up; pop; and it blows its own shell
    k.tone(0, { pts: [[0, 210], [0.4, 420]], dur: 0.44, type: 'sawtooth', lp: 2200, vol: 0.12, a: 0.03, trem: [41, 0.95, 'square'] }); k.noise(0, { dur: 0.42, f: 2300, f2: 4300, vol: 0.14, q: 1.4, a: 0.05, trem: [41, 0.9] }); k.shatter(0.42, 7, 0.16, 0.1, 2000, 5200); k.tone(0.44, { f: 320, f2: 900, dur: 0.08, vol: 0.26, a: 0.002 }); voice(k, 0.58, { pts: [[0, 330], [0.06, 440], [0.3, 440], [0.5, 392]], dur: 0.55, type: 'triangle', form: [[520, 760], 1300], vol: 0.52, a: 0.035, body: 0.6, breath: 0.25 }); k.drum(1.1, 'Y', 0.4, 1.1); },
  narwhorl(k) { // a whale's song that goes up one step at a time, all the way round and round
    k.tone(0, { pts: [[0, 49], [0.8, 65], [2.2, 44]], dur: 2.3, vol: 0.34, a: 0.4 }); [58, 62, 65, 67, 70, 74, 77, 79].forEach((m, i) => { const f = hz(m); voice(k, 0.12 + i * 0.17, { pts: [[0, f * 0.94], [0.05, f], [0.3, f * 1.01]], dur: 0.36, type: 'triangle', form: [[420, 700], 1100], vol: 0.36 - i * 0.02, a: 0.05, body: 0.65, breath: 0.2 }); k.drum(0.12 + i * 0.17, 'W', 0.22, 0.8 + i * 0.07); }); voice(k, 1.5, { pts: [[0, 784], [0.3, 700], [1, 330]], dur: 1.1, type: 'sine', form: [900, 1700], vol: 0.4, trem: [5, 0.25], a: 0.08 }); k.noise(0.3, { dur: 2.2, type: 'lowpass', f: 500, f2: 160, vol: 0.4, a: 0.6 }); k.bell(1.5, 91, 0.2, 'glass'); },
  filigrebe(k) { // it calls; the one in the ice calls back, the other way up
    voice(k, 0, { pts: [[0, 880], [0.14, 1318], [0.34, 1175], [0.5, 1480]], dur: 0.55, type: 'triangle', form: [[1100, 1600], 2700], vol: 0.36, trem: [16, 0.4], a: 0.03, breath: 0.2 }); voice(k, 0.46, { pts: [[0, 1480], [0.14, 988], [0.34, 1108], [0.6, 880]], dur: 0.66, type: 'sine', form: [1300, 2600], vol: 0.36, trem: [16, 0.6], a: 0.05, body: 0.5 }); [94, 89, 86, 91, 98].forEach((m, i) => k.bell(0.2 + i * 0.14, m, 0.15, 'glass')); k.noise(0, { dur: 1, f: 4300, f2: 6100, vol: 0.05, q: 1.6, a: 0.2, trem: [23, 0.8] }); },
  whitherwight(k) { // wind; the wind goes round something; nothing; two steps
    k.noise(0, { dur: 0.95, f: 420, f2: 1100, vol: 0.36, q: 2, a: 0.6, hold: 0.9 }); voice(k, 0.98, { pts: [[0, 392], [0.3, 440], [0.8, 330]], dur: 0.9, type: 'sine', form: [520, 1100], vol: 0.36, a: 0.2, breath: 1, trem: [4, 0.3], q: 3 }); voice(k, 1.04, { pts: [[0, 262], [0.3, 294], [0.8, 220]], dur: 0.85, type: 'triangle', form: [420, 900], vol: 0.22, a: 0.25, breath: 0.8 }); [1.95, 2.35].forEach((d, i) => k.drum(d, 'X', 0.9 - i * 0.25, 0.8)); k.noise(2.4, { dur: 0.8, f: 700, f2: 400, vol: 0.12, q: 2, a: 0.3 }); },
  yakkordion(k) { // in, and out, with a good low yak underneath
    const st = 12 * Math.log2(k.p), chord = (d, s, notes, v) => notes.forEach((m) => k.e.sus(k.o, k.t + d, m + st, s, v, 'reed')); chord(0, 0.42, [58, 65, 70, 74], 0.62); chord(0.5, 0.85, [53, 65, 69, 75], 0.8); k.till(1.6); k.noise(0, { dur: 0.4, type: 'lowpass', f: 400, f2: 900, vol: 0.2, a: 0.2 }); k.noise(0.5, { dur: 0.8, type: 'lowpass', f: 900, f2: 300, vol: 0.26, a: 0.1 }); voice(k, 0.52, { pts: [[0, 87], [0.3, 117], [0.95, 70]], dur: 1.05, form: [[360, 620], 980, 1900], vol: 0.62, trem: [15, 0.4], a: 0.06, body: 0.7, breath: 0.35 }); [0.48, 1.36].forEach((d) => { k.drum(d, 'O', 0.7, 0.9); k.drum(d, 'X', 0.6, 0.7); }); [0.06, 0.56, 0.7].forEach((d) => k.drum(d, 'N', 0.2, 1.3)); },
  grimelet(k) { // a thumb on a clean window, and a very small question
    k.tone(0, { pts: [[0, 1450], [0.1, 1900], [0.17, 1560], [0.27, 2150]], dur: 0.28, type: 'sawtooth', lp: 3600, vol: 0.05, a: 0.02, trem: [66, 0.8, 'square'] }); k.noise(0.3, { dur: 0.16, type: 'lowpass', f: 900, f2: 300, vol: 0.3, a: 0.01 }); voice(k, 0.4, { pts: [[0, 560], [0.07, 720], [0.24, 1080]], dur: 0.28, type: 'triangle', form: [900, 1800], vol: 0.4, a: 0.02, body: 0.6, breath: 0.3 }); k.bell(0.72, 86, 0.1, 'glass'); },
  beaconifer(k) { // it creaks; its candles come on; somebody is home
    k.tone(0, { pts: [[0, 92], [0.25, 131], [0.55, 104]], dur: 0.6, type: 'sawtooth', lp: 720, vol: 0.2, a: 0.08, trem: [21, 0.92, 'square'] }); [0.45, 0.58, 0.69, 0.78, 0.86, 0.93, 0.99].forEach((d, i) => { k.noise(d, { dur: 0.09, f: 1100 + i * 160, f2: 2300 + i * 200, vol: 0.16, q: 1.1, a: 0.006 }); k.bell(d + 0.02, [70, 74, 77, 82, 86, 89, 94][i], 0.17, 'glass'); }); for (const [f, v] of [[116.5, 0.6], [174.6, 0.36]]) voice(k, 0.7, { pts: [[0, f * 0.96], [0.3, f], [1.3, f * 0.97]], dur: 1.5, form: [[380, 600], 950], vol: v, a: 0.25, body: 0.7, breath: 0.2, trem: [4.5, 0.2] }); k.noise(0.8, { dur: 1.3, f: 3000, f2: 2400, vol: 0.05, q: 0.8, a: 0.3, trem: [13, 0.7] }); },
  slumberg(k) { // a snore the size of a valley. It stops. It does not mean anything by it
    k.noise(0, { dur: 1.2, type: 'lowpass', f: 110, f2: 520, vol: 0.9, a: 0.8, trem: [17, 0.7] }); k.tone(0, { pts: [[0, 38], [1, 58]], dur: 1.15, type: 'sawtooth', lp: 340, vol: 0.32, a: 0.4, trem: [17, 0.9] }); for (const [f, v] of [[61, 0.85], [92, 0.5], [41, 0.7]]) voice(k, 1.25, { pts: [[0, f * 0.8], [0.35, f * 1.3], [0.9, f * 1.12], [2, f * 0.62]], dur: 2.1, form: [[260, 560], [640, 900], 1700], vol: v, trem: [13, 0.5], breath: 0.55, a: 0.12, body: 0.8 }); k.drum(1.25, 'G', 1, 0.5); k.noise(1.3, { dur: 2, type: 'lowpass', f: 900, f2: 80, vol: 0.7, a: 0.06 }); for (let i = 0; i < 7; i++) k.drum(1.9 + i * 0.14, i % 2 ? 'X' : 'R', 0.5 - i * 0.05, R(0.4, 0.7)); },
  kettlewind(k) { // three knocks. And then, for once, she is let in
    [0, 0.3, 0.6].forEach((d, i) => tap(k, d, 0.8 - i * 0.08)); k.noise(0.75, { dur: 2, type: 'lowpass', f: 240, f2: 1500, f3: 300, vol: 0.5, a: 0.6 }); [[233.1, 0.44], [293.7, 0.3], [349.2, 0.26], [116.5, 0.4]].forEach(([f, v], i) => voice(k, 0.95 + i * 0.05, { pts: [[0, f * 0.88], [0.4, f], [1, f * 1.02], [1.6, f * 0.96]], dur: 1.7, type: i === 3 ? 'sawtooth' : 'triangle', form: [[520, 820], [980, 1250], 2500], vol: v, a: 0.3, breath: 0.6, trem: [4.6, 0.2], body: 0.55 })); k.tone(1.4, { pts: [[0, 1050], [0.5, 1397], [1.2, 1390]], dur: 1.3, vol: 0.05, a: 0.4 }); [82, 86, 89].forEach((m, i) => k.bell(1.5 + i * 0.16, m, 0.18, 'glass')); },
};

/* ------------------------------------------------------------------ sounds that last, and the air */
/** Calls fn(t) again and again; fn answers how long until the next one. */
export const pulse = (k, lead, fn) => { let next = k.e.ctx.currentTime + lead; return (until, now) => { if (next < now - 1) next = now; while (next < until) next += fn(Math.max(next, now)); }; };
export const LOOPS5 = {
  /** On the ice. speed in metres a second (11 is flat out), edge 0..1 how hard you lean on it, brake 0..1. Every stroke is a breath of steel; a deep edge sings, and the stop is a wall of snow. */
  skate(k) {
    const hg = k.G(0), hiss = k.filter('bandpass', 2400, 0.8, hg), lg = k.G(0), low = k.filter('lowpass', 340, 0.5, lg), cg = k.G(0), carve = k.filter('bandpass', 3200, 5, cg), sg = k.G(0), snow = k.filter('bandpass', 1500, 0.5, sg); k.loop(k.e.white, [hiss, low, carve, snow], 1.05); const strokes = k.sway(1.6, 0, hg.gain), rg = k.G(0), sings = k.osc(1180, rg); k.sway(5.3, 14, sings.frequency);
    return { set({ speed = 0, edge = 0, brake = 0 }, t) { const s = clamp(speed / 11, 0, 1.15), e = clamp(Math.abs(edge)), on = 0.8 * clamp(speed / 1.5); go(hiss.frequency, 1500 + 2300 * s, t); go(hg.gain, on * (0.035 + 0.12 * s) * (1 - 0.6 * brake), t); go(strokes, on * (0.025 + 0.05 * s) * (1 - e) * (1 - brake), t); go(low.frequency, 180 + 260 * s, t); go(lg.gain, on * (0.1 + 0.16 * s), t); go(carve.frequency, 2300 + 2100 * s + 700 * e, t); go(cg.gain, on * 0.62 * e * (0.25 + 0.75 * s) * (1 - brake), t, 0.05); go(sings.frequency, 820 + 620 * s + 180 * e, t, 0.12); go(rg.gain, on * 0.016 * e * s, t, 0.1); go(sg.gain, on * 0.5 * brake * (0.3 + 0.7 * s), t, 0.04); go(snow.frequency, 900 + 1700 * s, t, 0.05); } };
  },
  /** Two steel runners and a bell. speed in metres a second (18 is much too fast), turn -1..1, air: off the ground */
  sledge(k) {
    const hg = k.G(0), hiss = k.filter('bandpass', 900, 0.6, hg), lg = k.G(0), low = k.filter('lowpass', 260, 0.7, lg), wg = k.G(0), wind = k.filter('bandpass', 620, 1.1, wg); k.loop(k.e.white, [hiss, low, wind], 0.92); const rattle = k.sway(11, 0, lg.gain); let sp = 0, up = false;
    return { set({ speed = 0, turn = 0, air = false }, t) { const s = clamp(speed / 18, 0, 1.2), lean = clamp(Math.abs(turn)), on = (air ? 0 : 0.78) * clamp(speed / 1.2); sp = s; up = !!air; go(hiss.frequency, 700 + 1900 * s + 900 * lean, t); go(hg.gain, on * (0.07 + 0.22 * s + 0.2 * lean * s), t, air ? 0.1 : 0.06); go(low.frequency, 140 + 200 * s, t); go(lg.gain, on * (0.16 + 0.3 * s), t, 0.06); go(rattle, on * 0.2 * s, t); go(wg.gain, (air ? 0.24 : 0.1) * s * s, t, 0.12); go(wind.frequency, 420 + 900 * s, t, 0.15); },
      tick: pulse(k, 0, (t) => { if (sp > 0.08) { k.e.drum(k.out, t, 'J', R(0.14, 0.3) * (0.5 + sp), R(0.85, 1.12)); if (!up && Math.random() < 0.3 * sp) k.e.drum(k.out, t, 'W', R(0.1, 0.24), R(0.5, 0.8)); } return R(0.1, 0.2) / (0.45 + sp); }) };
  },
  /** What is coming down behind you. near 0..1. js/core/race.js calls it on rflight. */
  snowslide(k) {
    const g = k.G(0), low = k.filter('lowpass', 160, 0.4, g), mg = k.G(0), mid = k.filter('bandpass', 700, 0.5, mg), hg = k.G(0), top = k.filter('highpass', 3000, 0.3, hg); k.loop(k.e.white, low, 0.7); k.loop(k.e.white, [mid, top], 1); k.sway(5.1, 0.05, g.gain); k.sway(0.37, 60, low.frequency); let near = 0;
    return { set(q, t) { near = clamp(q.near ?? 0.6); go(g.gain, 0.25 + 0.75 * near, t, 0.2); go(low.frequency, 110 + 190 * near, t, 0.25); go(mg.gain, 0.4 * near ** 1.5, t, 0.2); go(hg.gain, 0.07 * near ** 2, t, 0.2); }, tick: pulse(k, 0, (t) => { k.e.drum(k.out, t, pick(['X', 'O', 'K', 'X']), R(0.25, 0.7) * (0.35 + 0.65 * near), R(0.38, 0.62)); return R(0.07, 0.26) / (0.5 + near); }) };
  },
  /** Shelves and shelves of jars. near 0..1. You can make out that it is words. */
  whispers(k) {
    const g = k.G(0), bed = k.filter('bandpass', 1300, 1.4, g); k.loop(k.e.white, bed, 0.9); k.sway(0.9, 500, bed.frequency); k.sway(2.7, 0.006, g.gain); let near = 0.6;
    return { set(q, t) { near = clamp(q.near ?? 0.6); go(g.gain, 0.03 + 0.05 * near, t, 0.4); }, tick: pulse(k, 0, (t) => { whisper(k.e, k.out, t, 2 + Math.floor(R(0, 6)), 0.18 + 0.4 * near * Math.random(), pick([0.7, 0.9, 1, 1.25, 1.5])); if (Math.random() < 0.2) k.e.tone(k.out, t, { pts: [[0, R(180, 420)], [0.3, R(200, 480)], [0.6, R(160, 380)]], dur: 0.7, type: 'triangle', vol: 0.035 * near, a: 0.15, trem: [6, 0.5] }); return R(0.25, 1.1) / (0.4 + near); }) };
  },
  /** One jar, held to your ear. who 0..5: whose voice. Hold it as long as you like. */
  jar(k) {
    let who = 0; const g = k.G(0.12), sea = k.filter('bandpass', 520, 1.2, g); k.loop(k.e.white, sea, 0.8); k.sway(0.4, 0.05, g.gain);
    return { set(q) { who = Math.max(0, Math.floor(q.who ?? 0)) % 6; }, tick: pulse(k, 0.15, (t) => { const f = [1, 1.4, 0.72, 1.65, 0.85, 1.15][who], m = pick([[0.3, 0.6], [0.22, 0.5], [0.4, 0.8]]), b = 190 * f; whisper(k.e, k.out, t, 4 + Math.floor(R(0, 5)), 0.62, f); k.e.tone(k.out, t, { pts: [[0, b * R(0.9, 1.1)], [m[0], b * R(1.05, 1.35)], [m[1], b * R(0.8, 1)]], dur: m[1] + 0.15, type: 'triangle', lp: 1200, vol: 0.17, a: 0.06, trem: [5.5, 0.6] }); return R(0.9, 1.7); }) };
  },
  /** The back wall of the last hall. near 0..1, up 0..1 how nearly it is awake. In, and out. */
  hillbreath(k) {
    const g = k.G(0), low = k.filter('lowpass', 130, 0.5, g); k.loop(k.e.white, low, 0.6); let near = 0.7, wake = 0;
    return { set(q, t) { near = clamp(q.near ?? 0.7); wake = clamp(q.up ?? 0); go(g.gain, 0.12 * near, t, 0.4); }, tick: pulse(k, 0.1, (t) => { const s = 1 - 0.35 * wake, v = near * (1.15 + 0.5 * wake); k.e.noise(k.out, t, { dur: 2 * s, type: 'lowpass', f: 90, f2: 320, vol: 0.7 * v, a: 1.4 * s }); k.e.noise(k.out, t + 2.3 * s, { dur: 2.5 * s, type: 'lowpass', f: 360, f2: 75, vol: 0.85 * v, a: 0.5, trem: [11, 0.3 + 0.4 * wake] }); k.e.tone(k.out, t + 2.3 * s, { f: 58, f2: 40, dur: 2.2 * s, type: 'sawtooth', lp: 240, vol: 0.13 * v, a: 0.5, trem: [13, 0.7] }); return 5.6 * s; }) };
  },
};
export const FADE5 = { skate: [0.08, 0.25, 0.06], sledge: [0.1, 0.25, 0.06], snowslide: [1, 1.2, 0.2], whispers: [0.8, 0.8, 0.4], jar: [0.25, 0.4, 0.25], hillbreath: [1, 1.4, 0.25] };
export const DEMO5 = { skate: (u) => ({ speed: 11 * Math.sin(Math.PI * Math.min(1, u * 1.1)), edge: u > 0.35 && u < 0.6 ? 1 : 0.1, brake: u > 0.85 ? 1 : 0 }), sledge: (u) => ({ speed: 18 * Math.sin(Math.PI * u), turn: u > 0.3 && u < 0.45 ? 1 : 0, air: u > 0.6 && u < 0.68 }), snowslide: (u) => ({ near: u }), whispers: () => ({ near: 0.8 }), jar: () => ({ who: 1 }), hillbreath: (u) => ({ near: 0.9, up: u }) };

export const AIR5 = {
  // the frozen sea: next to nothing, and it is enormous
  frozen(k, now) { k.hiss('lowpass', 120, 0.6, 0.16, [[0.041, 0.07]]); k.hiss('bandpass', 3400, 0.5, 0.008, [[0.06, 0.005]]); const far = { tone: (d, o) => k.e.tone(k.out, d, o) }; now([7, 21], (t) => { chirp(far, t, R(60, 150), R(1.2, 2.4), R(0.05, 0.13)); if (Math.random() < 0.4) chirp(far, t + R(0.5, 1.2), R(70, 180), 1.2, 0.045); }); now([9, 26], (t) => k.e.noise(k.out, t, { dur: R(2, 3.4), type: 'lowpass', f: 150, f2: 55, vol: R(0.2, 0.42), a: 0.15 })); now([6, 18], (t) => k.e.tone(k.out, t, { pts: [[0, R(90, 130)], [0.3, R(140, 180)], [0.7, R(95, 130)]], dur: 0.8, type: 'sawtooth', lp: 520, vol: 0.035, a: 0.1, trem: [R(18, 28), 0.9, 'square'] })); },
  // Muffle: wind over the chimney pots, each with its own note; a stove; a spoon in a bowl under your feet
  chimneys(k, now) { [[174.6, 0.036], [220, 0.027], [261.6, 0.018]].forEach(([f, v], i) => { const g = k.G(v), l = k.filter('bandpass', f, 26, g); k.loop(k.e.white, l, 1); k.sway(0.07 + i * 0.043, v * 0.8, g.gain); }); k.hiss('bandpass', 420, 0.8, 0.05, [[0.08, 0.035], [0.05, 130, 'f']]); now([1.1, 1.1], (t) => k.e.drum(k.out, t, 'Q', 0.05, 0.62)); now([7, 19], (t) => { for (let i = 0, n = 2 + Math.floor(Math.random() * 3); i < n; i++) k.e.drum(k.out, t + i * R(0.2, 0.34), 'N', R(0.05, 0.12), 0.7); }); now([11, 28], (t) => k.e.noise(k.out, t, { dur: 0.7, type: 'lowpass', f: 420, f2: 140, vol: 0.16, a: 0.02 })); },
  // Tenpenny: somebody is always counting
  tenpenny(k, now) { k.hiss('lowpass', 210, 0.5, 0.12, [[0.06, 0.05]]); now([2.5, 9], (t) => { for (let i = 0, n = 2 + Math.floor(Math.random() * 5); i < n; i++) k.e.drum(k.out, t + i * R(0.07, 0.12), 'J', R(0.06, 0.15), R(1, 1.4)); }); now([5, 15], (t) => { for (let i = 0; i < 3; i++) k.e.drum(k.out, t + i * 0.52, 'A', 0.055, R(0.8, 0.95)); }); now([16, 38], (t) => { k.e.noise(k.out, t, { dur: 1.8, type: 'lowpass', f: 170, f2: 50, vol: 0.4, a: 0.02 }); k.e.drum(k.out, t, 'G', 0.22, 0.45); }); now([8, 22], (t) => k.e.bell(k.out, t, pick([79, 84]), 0.05)); },
  // the Cold Store: drops, ropes, and all of them talking at once, very quietly
  jars(k, now) { k.hiss('lowpass', 130, 1.2, 0.26, [[0.05, 0.08]]); now([0.5, 2.2], (t) => whisper(k.e, k.out, t, 2 + Math.floor(R(0, 5)), R(0.02, 0.055), pick([0.7, 0.9, 1.1, 1.4]))); now([1.6, 6], (t) => k.e.drum(k.out, t, 'Y', R(0.08, 0.2), R(0.9, 1.5))); now([6, 16], (t) => k.e.bell(k.out, t, pick([82, 86, 89, 91]), 0.04, { kind: 'glass', len: 2.4 })); now([9, 24], (t) => k.e.tone(k.out, t, { pts: [[0, 104], [0.4, 140], [0.9, 110]], dur: 1, type: 'sawtooth', lp: 480, vol: 0.05, a: 0.15, trem: [22, 0.9, 'square'] })); },
  // the firs in the fog: needles, and snow letting go of a branch
  firs(k, now) { k.hiss('bandpass', 2100, 0.5, 0.03, [[0.09, 0.02], [0.031, 0.009]]); k.hiss('lowpass', 260, 0.5, 0.12, [[0.07, 0.06]]); now([4, 13], (t) => { k.e.noise(k.out, t, { dur: 0.6, type: 'highpass', f: 2600, vol: 0.04, a: 0.15 }); k.e.drum(k.out, t + 0.5, 'X', R(0.14, 0.3), 0.6); }); now([5, 16], (t) => k.e.tone(k.out, t, { pts: [[0, 120], [0.3, 165], [0.7, 130]], dur: 0.8, type: 'sawtooth', lp: 620, vol: 0.05, a: 0.1, trem: [R(17, 25), 0.9, 'square'] })); },
  // it snows sideways
  blizzard(k, now) { k.hiss('bandpass', 520, 1.8, 0.3, [[0.11, 0.14], [0.07, 200, 'f']]); k.hiss('bandpass', 1350, 5, 0.09, [[0.083, 0.07], [0.12, 420, 'f']]); k.hiss('highpass', 4200, 0.3, 0.035, [[0.17, 0.018]]); now([3, 9], (t) => k.e.noise(k.out, t, { dur: 1.6, type: 'lowpass', f: 300, f2: 700, f3: 200, vol: 0.34, a: 0.6 })); },
  // knock, knock, knock. Not your window. Not yet
  knocking(k, now) { let n = 0; now([9, 19], (t) => { const w = 0.5 * (0.35 + 0.65 * Math.abs(Math.sin(++n * 1.9))), r = 0.92 + ((n * 0.37) % 1) * 0.16; [0, 0.56, 1.14].forEach((d, i) => k.e.drum(k.out, t + d + R(0, 0.012), 'E', w * (1 - i * 0.12), r)); }); },
  // Old Nod, asleep. You do not notice it until you have noticed it
  hillsleep(k, now) { now([6.4, 6.4], (t) => { k.e.noise(k.out, t, { dur: 2.4, type: 'lowpass', f: 60, f2: 190, vol: 0.34, a: 1.6 }); k.e.noise(k.out, t + 2.8, { dur: 2.8, type: 'lowpass', f: 210, f2: 55, vol: 0.38, a: 0.7 }); }); },
  // and when she has been let in: every kettle there is, just before it boils
  kettles(k, now) { k.hiss('lowpass', 420, 0.5, 0.1, [[0.13, 0.05], [7.3, 0.02]]); now([6, 17], (t) => k.e.tone(k.out, t, { pts: [[0, 900], [1.2, R(1300, 1560)], [2, R(1280, 1500)]], dur: 2.1, vol: 0.012, a: 0.9 })); now([9, 24], (t) => [70, 74, 72, 70, 67].slice(0, 3 + Math.floor(R(0, 3))).forEach((m, i) => k.e.hum(k.out, t + i * 0.42, m, 0.42, 0.13))); },
};
/** What is heard where: (zone, weather, night, flags) -> beds. Until she has been let in, somebody knocks all night. */
export const around5 = (z, w, night, f) => { if (z === 'store') return ['jars', 'hillsleep']; const town = /muffle|rink/.test(z); return [w === 'squall' ? 'blizzard' : town ? 'chimneys' : z === 'tenpenny' || z === 'firs' ? z : 'frozen', ...(/nod|ears|tenpenny/.test(z) && (!f.rhill || f.rwindow) ? ['hillsleep'] : []), ...(z === 'landing' ? ['sea'] : []), ...(!night ? [] : [f.rwindow && (town || z === 'tenpenny') ? 'kettles' : !f.rwindow && town && f.rland ? 'knocking' : 'aurorae'])]; };
