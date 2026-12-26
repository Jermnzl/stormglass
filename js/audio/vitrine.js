// The Vitrine's seven pieces, in the notation of music.js, and what holds them together:
//  - The sea went out and its rhythm went with it. Chapter one rocks in six; nothing in the desert does, until the Lull's song is sung.
//  - Drydock's shanty (vtown) is a jig in six that has lost the last beat of every bar (`dry: 1`). On the morning the tide comes back it gets the beat back, and the notes that were on it.
//  - "Eleven for the rocks, and one to bring you home." The Light Song of the title counts it out: eleven notes to a line, and nobody ever plays the twelfth. The whistle in vtown and the wind in vnight
//    get as far as eleven too. In vtell somebody sings it, and the twelfth note answers.
//  - Posy's tune (vkeeper) introduces itself twice, and loses a few more notes each time round. Noon (vboss) is one note that will not set. Three equal strokes in the Kiln (vkiln) are three wicks: whoever sends them.
// New voices: plank (ship's timber), rim (bowed glass), hum (somebody singing), air (a thin pad). New drums: O hull, W planking, Z sand in a tin, B bellows, V a small wave.
// New in the notation: { p: 'pattern', from, to } swells over its section, arc breathes with each four bars.

// the Lull's song: the two strains of the Light Song, now with the last note of each line in its place
export const SONG = 'a4/3 d5/2 c5/1 | b4/2 g4/1 e4/3 | f4/2 g4/1 a4/2 c5/1 | a4/3 d5/3 | a4/3 e5/2 d5/1 | c5/2 a4/1 f4/3 | g4/2 f4/1 e4/2 c4/1 | d4/3 d5/3';
export const SONG2 = 'd5/2 e5/1 f5/3 | e5/2 c5/1 g4/3 | a4/2 b4/1 c5/2 a4/1 | b4/3 g4 | a4/1 c5 e5 d5/3 | c5/2 b4/1 a4/3 | f4/2 a4/1 g4/2 e4/1 | d4/6';
export const BRIGHT = 'a4/3 d5/2 cs5/1 | b4/2 g4/1 e4/3 | b4/2 cs5/1 d5/2 b4/1 | a4/3 d5/3 | a4/3 fs5/2 e5/1 | d5/2 cs5/1 b4/3 | g4/2 b4/1 a4/2 e4/1 | d4/3 d5/3';
export const BRIGHT2 = 'd5/2 e5/1 fs5/3 | e5/2 cs5/1 a4/3 | b4/2 cs5/1 d5/2 b4/1 | a4/3 d5 | b4/1 d5 fs5 e5/3 | d5/2 cs5/1 b4/3 | g4/2 b4/1 a4/2 e4/1 | d4/6';

export const VITRINE = {
  // Drydock: a harbour town that kept its harbour habits
  vtown: { key: 'A mixolydian', step: 0.25, bar: 6, dry: 1, wet: 0.3, form: 'A B C A2 B', sec: {
    A: { ch: 'A A G A A D E A', tr: [['plank', { n: 'a4/2 cs5/1 e5/2 cs5/1 | fs5/1 e5 cs5 e5/2 cs5/1 | b4/2 d5/1 g5/2 d5/1 | fs5/1 e5 d5 e5/3 | a5/2 e5/1 cs5/2 a4/1 | fs5/1 e5 d5 fs5/2 d5/1 | b4/1 cs5 d5 b4/2 gs4/1 | a4/5 -/1' }, 1], ['pluck', 'b.12.1', 0.5], ['drum', 'O..W.W', 0.5], ['drum', 'Z.ZZ.Z', 0.32]] },
    B: { ch: 'D A Bm Fsm G D E A', tr: [['reed', { n: 'a5/3 fs5/2 d5/1 | e5/2 fs5/1 e5/2 cs5/1 | d5/3 b4/2 cs5/1 | cs5/2 b4/1 a4/3 | b4/2 d5/1 g5/2 fs5/1 | fs5/1 e5 d5 a4/2 a4/1 | b4/1 cs5 d5 gs4/2 b4/1 | a4/5 -/1' }, 0.8], ['plank', '..2.12', 0.42], ['pluck', 'b12.12', 0.55], ['bass', 'b..f..', 0.7], ['drum', 'O..W.W', 0.6], ['drum', 'Z.ZZZZ', 0.36]] },
    // the whistle knows eleven notes of something
    C: { ch: 'Bm Csm D Fsm G D E E', tr: [['whistle', { n: 'fs5/3 b5/2 a5/1 | gs5/2 e5/1 cs5/3 | d5/2 e5/1 fs5/2 a5/1 | fs5/5 b5/1 | -/24', arc: 0.2 }, 0.95], ['glass', { n: '-/24 | b5/3 d6/2 -/1 | a5/5 -/1 | gs5/3 b5/2 -/1 | e5/5 -/1' }, 0.8], ['pluck', '0.2.3.', 0.7], ['air', 'b', 0.55], ['drum', 'O.....', 0.4], ['drum', '...Z..', 0.25]] },
    A2: { ch: 'A A G A A D E A', tr: [['plank', { n: 'a4/2 cs5/1 e5/2 cs5/1 | fs5/1 e5 cs5 e5/2 cs5/1 | b4/2 d5/1 g5/2 d5/1 | fs5/1 e5 d5 e5/3 | a5/2 e5/1 cs5/2 a4/1 | fs5/1 e5 d5 fs5/2 d5/1 | b4/1 cs5 d5 b4/2 gs4/1 | a4/5 -/1' }, 0.95], ['reed', { n: '-/6 | cs5/6 | d5/6 | cs5/3 a4 | e5/6 | d5/3 a4 | gs4/3 b4 | cs5/5 -/1' }, 0.5], ['bell', { n: 'a5/6 | -/6 | -/6 | e5/6 | -/6 | -/6 | -/6 | a5/6' }, 0.75], ['pluck', 'b.12.1', 0.55], ['bass', 'b..f..', 0.65], ['drum', 'O..W.W', 0.6], ['drum', 'Z.ZZ.Z', 0.36], ['drum', '..R..R', 0.22]] },
  } },

  // the Slipsands: up the dune, over the top, hang there, down
  vroute: { key: 'E mixolydian', step: 0.107, bar: 16, wet: 0.28, form: 'I A B A2 C D B', sec: {
    I: { ch: 'E5 E5', tr: [['pluck', 'b.2.3.2.b.2.3.2.', 0.9], ['drum', 'K.....K.....K...', 0.6], ['drum', { p: 'Z.ZZZ.ZZZ.ZZZ.ZZ', from: 0.4, to: 1 }, 0.42]] },
    A: { ch: 'E E D A E Csm A B', tr: [['reed', { n: 'e4/6 b4 cs5/4 | b4/6 e5 fs5/4 | a5/12 fs5/4 | e5/2 d5 cs5 b4 a4/8 | e4/6 b4 cs5/4 | e5/6 gs5 a5/4 | b5/4 a5 e5/8 | fs5/6 ds5 b4/4' }, 0.9], ['pluck', 'b.2.3.2.b.2.3.2.', 0.8], ['bass', 'b..b..b.b..b..f.', 0.85], ['drum', 'K.....K.....K...', 0.68], ['drum', '....S.......S...', 0.4], ['drum', 'Z.ZZZ.ZZZ.ZZZ.ZZ', 0.4]] },
    B: { ch: 'A B Gsm Csm A B E D', tr: [['reed', { n: 'cs5/6 e5 a5/4 | gs5/4 fs5 ds5/8 | b4/6 ds5 gs5/4 | fs5/4 e5 cs5/8 | a4/2 b4 cs5/4 e5/8 | fs5/6 gs5/2 fs5/4 ds5 | gs5/6 b5 gs5/4 | a5/12 fs5/4' }, 0.95], ['whistle', { n: '-/16 | -/8 b5 | -/16 | -/8 gs5 | -/16 | -/8 b5 | -/8 e6 | d6/16' }, 0.6], ['stab', '0..0..0.....0...', 0.34], ['pluck', '3.2.1.2.3.2.1.2.', 0.8], ['bass', 'b.b.b.f.b.b.f.b.', 0.85], ['drum', 'K..K..K.K..K..K.', 0.6], ['drum', '....S.......S..S', 0.42], ['drum', 'ZZZZZZZZZZZZZZZZ', 0.3], ['drum', { first: 'C...............' }, 0.32]] },
    A2: { ch: 'E E D A E Csm A B', tr: [['plank', { n: 'e5/2 b4 gs4 b4 e5 b4 fs5 b4 | gs5/2 e5 b4 e5 gs5 e5 a5 gs5 | fs5/2 d5 a4 d5 fs5 d5 a5 fs5 | e5/2 cs5 a4 cs5 e5 cs5 b4 a4 | e5/2 b4 gs4 b4 e5 b4 fs5 b4 | gs5/2 e5 cs5 e5 gs5 e5 a5 gs5 | a5/2 e5 cs5 e5 b5 a5 gs5 e5 | fs5/2 ds5 b4 ds5 fs5/4 b5' }, 0.66], ['whistle', { n: '-/16 | b5/16 | a5/12 fs5/4 | e5/16 | -/16 | gs5/12 a5/4 | b5/8 cs6 | b5/16', arc: 0.2 }, 0.75], ['bass', 'b.....b.b.....f.', 0.8], ['drum', 'K.....K.....K...', 0.66], ['drum', 'O...W...O...W.W.', 0.4], ['drum', 'Z.ZZZ.ZZZ.ZZZ.ZZ', 0.36]] },
    // in the air
    C: { ch: 'C G D E C G D B', tr: [['bell', { n: 'e5/8 g5 | d5/12 b4/4 | fs5/8 a5 | gs5/16 | g5/8 e5 | b5/12 a5/4 | a5/8 fs5 | ds5/16' }, 0.95], ['pluck', 'b...2...3...2...', 0.9], ['air', 'b', 0.62], ['glass', '0...2...1...2...', 0.34], ['drum', 'K...............', 0.5], ['drum', '....Z.......Z...', 0.3]] },
    D: { ch: 'B5 B5 B5 B5', tr: [['whistle', { n: 'b4/16 | ds5 | fs5 | a5', from: 0.5, to: 1 }, 0.8], ['drum', { p: 'T.T.T.T.T.TTT.TT', from: 0.12, to: 0.9 }, 0.65], ['drum', { p: 'K...K...K...K...', from: 0.35, to: 1 }, 0.7], ['stab', { p: '0.0.0.0.0.0.0.0.', from: 0.15, to: 0.8 }, 0.5], ['bass', { p: 'b.b.b.b.b.b.b.b.', from: 0.4, to: 1 }, 0.75]] },
  } },

  // stars, and the glass glowing under the sand; then the wind tries to remember something
  vnight: { key: 'B minor', step: 0.42, bar: 8, wet: 0.7, form: 'A B', sec: {
    A: { ch: 'Bm G D A Em Bm G Fsm', tr: [['rim', { n: 'fs5/4 d5/2 e5 | d5/3 b4/5 | a4/4 d5/2 fs5 | e5/8 | g5/4 e5/2 fs5 | d5/3 b4/5 | a4/2 b4 d5 b4 | cs5/8', arc: 0.25 }, 1.45], ['pluck', '0..2..3.', 1.05], ['air', 'b', 0.52], ['glass', { n: '-/8 | -/5 b5/1 -/2 | -/8 | -/3 e6/1 cs6/4 | -/8 | -/6 fs6/2 | -/8 | -/2 cs6 -/4' }, 0.55]] },
    B: { ch: 'Bm Csm D Fsm G D Em Fssus', tr: [['whistle', { n: 'fs5/4 b5/2 a5 | gs5/3 e5/1 cs5/4 | d5/2 e5/1 fs5/3 a5/2 | fs5/8 | -/32', arc: 0.3 }, 1.0], ['pluck', '0..2....', 1.0], ['air', 'b', 0.52], ['glass', { n: '-/32 | -/2 d6 -/4 | -/8 | -/4 e6/2 b5 | -/8' }, 0.55], ['low', { n: '-/32 | g3/8 | fs3 | e3 | cs4' }, 0.55]] },
  } },

  // the Kiln: a machine with a tooth missing, still breathing
  vkiln: { key: 'C# phrygian', step: 0.235, bar: 7, wet: 0.5, form: 'A B A2 C', sec: {
    A: { ch: 'Csm Csm D Csm A Csm D Gs', tr: [['bass', 'b..bf..', 0.85], ['pluck', '..2.3.1', 0.8], ['bell', { n: '-/21 | cs5/2 cs5 cs5/3 | -/21 | -/7' }, 1.25], ['drum', 'B...B..', 0.2], ['drum', 'A......', 0.13], ['drum', 'W..W.W.', 0.26], ['drum', 'O......', 0.5]] },
    B: { ch: 'Fsm Csm D A Fsm Csm Gs Gs', tr: [['reed', { n: 'cs5/2 a4 fs4/3 | gs4/4 e4/3 | fs4/2 a4 d5/3 | cs5/7 | cs5/2 a4 fs4/3 | e5/4 cs5/3 | ds5/2 c5 gs4/3 | c5/7', arc: 0.2 }, 0.75], ['bass', 'b..bf..', 0.85], ['pluck', '..2.3.1', 0.75], ['drum', 'B...B..', 0.17], ['drum', 'W..W.W.', 0.3], ['drum', 'O...O..', 0.5]] },
    A2: { ch: 'Csm Csm D Csm A Csm D Gs', tr: [['bass', 'b..bf..', 0.85], ['pluck', '..2.3.1', 0.8], ['plank', { n: 'gs4/1 -/2 a4/1 -/3 | gs4/1 -/2 e4/1 -/3 | fs4/1 a4 -/5 | -/7 | cs5/1 -/2 b4/1 -/3 | gs4/1 -/2 e4/1 -/3 | d5/1 a4 fs4 -/4 | gs4/1 c5 ds5 -/4' }, 0.85], ['bell', { n: '-/21 | cs5/2 cs5 cs5/3 | -/28' }, 1.25], ['drum', 'B...B..', 0.2], ['drum', 'A......', 0.13], ['drum', '..H..HH', 0.4], ['drum', 'O......', 0.5]] },
    // what is in the crates
    C: { ch: 'A Csm D Csm A Csm D D', tr: [['glass', { n: 'cs6/4 e6/3 | gs5/7 | a5/4 fs5/3 | gs5/7 | e6/4 cs6/3 | b5/4 gs5/3 | a5/7 | -' }, 0.75], ['air', 'b', 0.58], ['pluck', '0.2.3..', 0.8], ['bell', { n: '-/49 | d5/2 d5 d5/3' }, 1.2], ['drum', 'B......', 0.24], ['drum', { p: 'WWWWWWW', from: 0.1, to: 0.7 }, 0.3]] },
  } },

  // Posy Wick, who has met you before
  vkeeper: { key: 'E minor', step: 0.0925, bar: 16, wet: 0.18, form: 'I A B A2 C B', sec: {
    I: { ch: 'Em Em C B', tr: [['stab', '0..0..0.0..0..0.', 0.75], ['drum', 'K..K..K.K..K..K.', 0.9], ['drum', '............STSS', 0.6], ['plank', { n: 'e5/2 g5 fs5/1 e5 b4/2 -/8 | e5/2 g5 fs5/1 e5 b4/2 -/8 | e5/1 fs5 g5 a5 g5 fs5 e5 d5 c5/8 | b4/1 cs5 ds5 e5 fs5 g5 a5 b5 ds5/8' }, 0.8]] },
    A: { ch: 'Em Em C D Em G Am B', tr: [['plank', { n: 'e5/2 g5 fs5/1 e5 b4/2 e5/4 -/4 | e5/2 g5 fs5/1 e5 b4/2 e5 fs5 g5 a5 | b5/4 g5/2 e5 g5/4 c5 | a5/4 fs5/2 d5 fs5/8 | e5/2 g5 fs5/1 e5 b4/2 e5/4 -/4 | d5/2 g5 fs5/1 g5 b5/2 a5 g5 fs5 d5 | e5/3 c5 a4/2 c5/4 e5 | ds5/6 fs5/2 b4/8' }, 1], ['pluck', { n: 'e4/2 g4 fs4/1 e4 b3/2 e4/4 -/4 | e4/2 g4 fs4/1 e4 b3/2 e4 fs4 g4 a4 | b4/4 g4/2 e4 g4/4 c4 | a4/4 fs4/2 d4 fs4/8 | e4/2 g4 fs4/1 e4 b3/2 e4/4 -/4 | d4/2 g4 fs4/1 g4 b4/2 a4 g4 fs4 d4 | e4/3 c4 a3/2 c4/4 e4 | ds4/6 fs4/2 b3/8' }, 0.75], ['stab', '....0.......0...', 0.5], ['bass', 'b.b.f.b.b.b.f.b.', 0.95], ['drum', 'K..K..K.S..K..S.', 0.8], ['drum', 'HHHHHHHHHHHHHHHH', 0.34]] },
    B: { ch: 'C D Bm Em C D G B', tr: [['reed', { n: 'g5/6 e5/2 c5/8 | a5/6 fs5/2 d5/8 | b5/4 a5 fs5 d5 | e5/12 -/4 | e5/2 e5 g5/4 c5 e5 | fs5/2 fs5 a5/4 d5 fs5 | g5/6 a5/2 b5/4 g5 | a5/4 fs5 ds5/8' }, 1], ['plank', '3.2.3.2.3.2.3.23', 0.42], ['stab', '0..0..0.0..0..0.', 0.42], ['bass', 'b.bbb.b.b.bbf.f.', 0.95], ['drum', 'K...S..KK.K.S...', 0.85], ['drum', 'H.HHH.HHH.HHH.HH', 0.42], ['drum', { first: 'C...............' }, 0.4]] },
    // again, from the top; now, where was she
    A2: { ch: 'Em Em C D Em G Am B', tr: [['plank', { n: 'e5/2 g5 -/4 e5 -/4 | e5/2 g5 fs5/1 e5 b4/2 -/4 g5/2 a5 | b5/4 -/4 g5 c5 | -/4 fs5/2 d5 fs5/8 | e5/2 g5 -/12 | d5/2 g5 fs5/1 g5 b5/2 -/4 fs5/2 d5 | e5/3 c5 -/2 c5/4 -/4 | ds5/6 fs5/2 b4/8' }, 1], ['bell', { n: 'e5/16 | -/16 | g5 | fs5 | e5 | -/16 | c5 | ds5' }, 0.42], ['stab', '0.....0...0.....', 0.55], ['bass', 'b.b.f.b.b.b.f.b.', 0.95], ['drum', 'K..K..K.S..K..S.', 0.8], ['drum', 'R.RRR.RRR.RRR.RR', 0.3]] },
    // the wall of notes, all in her own handwriting
    C: { ch: 'C G Am Em C G B B', tr: [['glass', { n: 'e5/4 g5 fs5/2 e5 b4/4 | d5/4 g5 b5/8 | a5/4 e5 c5/2 e5 a5/4 | g5/16 | e5/4 g5 fs5/2 e5 b4/4 | d5/4 g5 -/8 | fs5/4 b5 a5/2 fs5 ds5/4 | -/16' }, 0.75], ['air', 'b', 0.62], ['bass', 'b.......f.......', 0.7], ['pluck', '0...2...3...2...', 0.95], ['drum', 'K.........K.....', 0.6], ['drum', { p: 'H...H...H...H.HH', from: 0.3, to: 1 }, 0.5]] },
  } },

  // Rhona Harrow and the lion that swallowed the noon. The long high G is the sun: it stands there until section C, where it is breathed in
  vboss: { key: 'C minor', step: 0.102, bar: 16, wet: 0.3, form: 'I A B C A2 B', sec: {
    I: { ch: 'C5 C5 Ab G', tr: [['rim', { n: 'g5/64' }, 0.8], ['drum', 'K.....K.........', 1], ['drum', { p: 'O.O.O.O.O.O.O.O.', from: 0.1, to: 0.7 }, 0.6], ['bass', 'b...............', 0.9], ['bell', { n: 'c4/16 | -/16 | c4 | b3' }, 0.7]] },
    A: { ch: 'Cm Cm Ab Bb Cm Fm G G', tr: [['reed', { n: 'c5/6 g4/2 c5/4 d5 | eb5/6 d5/2 c5/8 | eb5/4 c5 ab4 c5 | d5/6 f5/2 bb4/8 | g5/6 f5/2 eb5/4 d5 | c5/4 ab4 f4 ab4 | b4/6 d5/2 g4/8 | b4/4 d5 f5 d5' }, 1], ['rim', { n: 'g5/128' }, 0.9], ['stab', '0..0..0...0.0...', 0.62], ['bass', 'b..b..b.b..b.bf.', 1], ['drum', 'K.....K...K.....', 0.9], ['drum', '....S.......S...', 0.8], ['drum', 'H.H.H.H.H.H.H.HH', 0.4]] },
    // she calls somebody. Two notes, the way you call an animal home, and then she waits
    B: { ch: 'Ab Bb Cm Cm Ab Bb G G', tr: [['reed', { n: 'c5/4 eb5 ab5/8 | g5/4 f5 d5/8 | g4/4 c5 -/8 | g4/4 c5 -/8 | c5/4 eb5 ab5/6 g5/2 | f5/4 g5 bb5/8 | b5/6 g5/2 d5/8 | g4/4 b4 d5/8' }, 1], ['rim', { n: 'g5/128' }, 0.9], ['low', '0.....0.0.....0.', 0.6], ['bass', 'b.b.b.b.b.b.b.f.', 1], ['drum', 'K..K..K.S..K....', 0.85], ['drum', 'T.....T.....T.TT', 0.35], ['drum', 'HHHHHHHHHHHHHHHH', 0.36], ['drum', { first: 'C...............' }, 0.45]] },
    // the noon goes in at its mouth, and there is evening
    C: { ch: 'Fm Db Cm G Fm Db G G', tr: [['glass', { n: 'c6/8 ab5 | f5/8 db5 | eb5/8 c5 | d5/8 b4 | f5/8 ab5 | ab5/8 f5 | g5/16 | -/16' }, 0.95], ['low', { n: 'f3/16 | db3 | c3 | g3 | f3 | ab3 | b3 | b3' }, 1.25], ['air', 'b', 0.7], ['bass', 'b...............', 0.9], ['drum', 'K.........K.....', 0.9], ['drum', { p: 'O...O...O...O.O.', from: 0.2, to: 1 }, 0.6]] },
    A2: { ch: 'Cm Cm Ab Bb Cm Fm G G', tr: [['stab', { n: 'c5/6 g4/2 c5/4 d5 | eb5/6 d5/2 c5/8 | eb5/4 c5 ab4 c5 | d5/6 f5/2 bb4/8 | g5/6 f5/2 eb5/4 d5 | c5/4 ab4 f4 ab4 | b4/6 d5/2 g4/8 | b4/4 d5 f5 d5' }, 1.15], ['bell', { n: 'c5/32 | c5/32 | c5/16 | ab4 | g4 | b4' }, 0.6], ['rim', { n: 'g5/128' }, 0.85], ['rim', { n: '-/64 | g6/64' }, 0.32], ['low', '0...0...0...0...', 0.6], ['bass', 'b..b..b.b..b.bf.', 1], ['drum', 'K.....K...K...K.', 0.9], ['drum', '....S.......S.TT', 0.8], ['drum', 'HHHHHHHHHHHHHHHH', 0.38]] },
  } },

  // The lamp is out. N: dark, the last two notes `forgot` had left. V: one voice, eleven notes, and something small answers; S, the second strain; and those two go round, very softly, for as long as the telling takes.
  // W X: it has caught (cue 'whole'). M: the same song in the major, with Rhona's call in it, all four notes. H: home, everybody quiet. M and H go round for as long as anybody wants to stay.
  vtell: { key: 'D dorian', step: 0.33, bar: 6, wet: 0.6, form: 'N V S W X M H', loop: 5, hold: { S: 'V' }, parts: { dark: 'N', verse: 'V', whole: 'W', home: 'H' }, sec: {
    N: { ch: 'D5 D5 D5 D5', tr: [['air', 'b', 0.65], ['glass', { n: 'a5/3 -/3 | -/6 | -/3 d6/3 | -/6' }, 0.9]] },
    V: { ch: 'D5 D5 F D5 Am F C D5', tr: [['hum', { n: 'a4/3 d5/2 c5/1 | b4/2 g4/1 e4/3 | f4/2 g4/1 a4/2 c5/1 | a4/3 -/3 | a4/3 e5/2 d5/1 | c5/2 a4/1 f4/3 | g4/2 f4/1 e4/2 c4/1 | d4/3 -/3', arc: 0.2 }, 0.78], ['glass', { n: '-/21 d6/3 | -/21 d6/3' }, 0.85], ['air', 'b', 0.55], ['pluck', { n: '-/24 | a3/1 -/1 e4/1 -/1 a4/1 -/1 | f3/1 -/1 c4/1 -/1 a4/1 -/1 | c4/1 -/1 g4/1 -/1 e4/1 -/1 | d4/1 -/1 a4/1 -/1 d5/1 -/1' }, 1.05]] },
    S: { ch: 'Dm C F G Am Am F Dm', tr: [['hum', { n: SONG2, arc: 0.2 }, 0.82], ['whistle', { n: '-/6 | -/3 e5 | f5/6 | d5/3 b4 | c5/6 | e5/3 c5 | -/6 | -/3 a4', arc: 0.2 }, 0.38], ['pluck', '012321', 0.8], ['air', 'b', 0.6], ['drum', { p: 'O.....', from: 0.3, to: 0.8 }, 0.45], ['drum', { n: 'V', at: [18, 42] }, 0.3]] },
    W: { ch: 'Dm Em F Dm Am F C Dm', tr: [['reed', { n: SONG }, 0.85], ['hum', { n: SONG, arc: 0.15 }, 0.6], ['bell', { n: '-/21 d5/3 | -/21 d5/3' }, 1.2], ['pluck', 'b12321', 0.8], ['air', 'b', 0.65], ['bass', 'b..f..', 0.6], ['drum', 'K..O..', 0.6], ['drum', '..Z.ZZ', 0.2], ['drum', { n: 'V', at: [0, 21, 45] }, 0.34]] },
    X: { ch: 'Dm C F G Am Am F Dm', tr: [['reed', { n: SONG2 }, 0.9], ['whistle', { n: 'a5/3 f5 | g5/6 | f5/3 c5 | d5/6 | e5/3 a5 | g5/6 | f5/3 d5 | a5/6', arc: 0.2 }, 0.5], ['bell', { n: '-/18 | g5/3 d5 | -/18 | d5/6' }, 0.9], ['pluck', 'b12b21', 0.8], ['air', 'b', 0.65], ['bass', 'b..f..', 0.7], ['drum', 'K..T.H', 0.62], ['drum', { n: 'V', at: [18, 42] }, 0.34]] },
    M: { ch: 'D Em G D D Bm G D', tr: [['reed', { n: BRIGHT }, 0.85], ['hum', { n: BRIGHT, arc: 0.15 }, 0.62], ['bell', { n: 'd5/6 | b4 | g5 | a5/3 d6 | fs5/6 | d5 | b4 | a5/3 d6' }, 0.9], ['pluck', 'b12b21', 0.8], ['air', 'b', 0.68], ['bass', 'b..f..', 0.75], ['drum', 'K..T.H', 0.66], ['drum', '..Z.ZZ', 0.22], ['drum', { n: 'V', at: [0, 21, 45] }, 0.38], ['drum', { first: 'C.....' }, 0.25]] },
    H: { ch: 'D A G D Bm G A D', tr: [['hum', { n: BRIGHT2, arc: 0.2 }, 0.75], ['rim', { n: 'a5/6 | e5 | g5 | fs5 | d5 | b4 | cs5 | d5' }, 0.7], ['pluck', '0.2.3.', 0.9], ['air', 'b', 0.6], ['drum', { n: 'V', at: [0, 24] }, 0.34]] },
  } },
};
