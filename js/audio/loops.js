// Sounds that last as long as something does, each with knobs to turn while it sounds, and the air of the places in the Vitrine.
// A loop is a few looping buffers and filters made once; steering it costs a handful of numbers, never a new voice.
import { clamp, pick, go, rnd as R } from './synth.js';
import { LOOPS3, FADE3, DEMO3, AIR3 } from './tapersea.js';
import { LOOPS4, FADE4, DEMO4, AIR4 } from './eye.js';
import { LOOPS5, FADE5, DEMO5, AIR5 } from './rime.js';

/* ------------------------------------------------------------------ buffers: [name, seconds, how, sample rate] */
/** Sines that all come round again exactly at the end of the buffer, so it has no seam. list: [hz, level] */
const ring = (secs, list) => function* (d, sr) {
  let p = 0; for (const [f, a] of list()) { const w = 2 * Math.PI * Math.round(f * secs) / secs / sr, c = 2 * Math.cos(w), ph = Math.random() * 6.283; let y1 = Math.sin(ph - w), y2 = Math.sin(ph - 2 * w); for (let i = 0; i < d.length; i++) { const y = c * y1 - y2; y2 = y1; y1 = y; d[i] += y * a; } yield; }
  for (let i = 0; i < d.length; i++) p = Math.max(p, Math.abs(d[i])); for (let i = 0; i < d.length; i++) d[i] *= 0.8 / p;
};
/** A board on glass sings the way a finger does on the rim of one: a few notes, each a narrow band and never quite steady. */
const SING = ['sing', 2, ring(2, () => [[196, 1, 2.5], [392, 0.46, 5], [593, 0.3, 8], [1000, 0.12, 15], [1610, 0.05, 26]].flatMap(([f, a, w]) => Array.from({ length: 13 }, (_, i) => [f + w * (i - 6) / 3, a * R(0.5, 1) * Math.exp(-(((i - 6) / 3.2) ** 2))]))), 12000];
/** Grains of sand, some of them glass. They wrap round the end like everything else here. */
const GRIT = ['grit', 1.5, function* (d, sr) {
  for (let n = 0; n < 230; n++) { const at = Math.floor(Math.random() * d.length), w = 2 * Math.PI * R(2100, 7400) / sr, k = Math.exp(-1 / (sr * R(0.0004, 0.0016))); let a = R(0.2, 1) ** 2; for (let i = 0; a > 0.002; i++, a *= k) d[(at + i) % d.length] += Math.sin(i * w) * a; if (n % 40 === 39) yield; }
}, 24000];
/** The little bell round the neck of whatever pulls a sledge. */
export const GOAT = ['goat', 0.9, function* (d, sr) {
  for (const [f, a, T] of [[1175, 0.6, 0.7], [1182, 0.3, 0.6], [1790, 0.42, 0.42], [2960, 0.3, 0.26], [4420, 0.16, 0.16], [6210, 0.08, 0.08]]) { const w = 2 * Math.PI * f / sr, k = Math.pow(0.001, 1 / (sr * T)); let g = a * 0.5; for (let i = 0; i < d.length; i++) { d[i] += Math.sin(i * w) * g; g *= k; } yield; }
  for (let i = 0; i < 15; i++) d[i] *= i / 15; for (let i = 0; i < sr * 0.05; i++) d[d.length - 1 - i] *= i / (sr * 0.05);
}, 24000];
export const LOOP_VOICES = [SING, GRIT, GOAT];

/* ------------------------------------------------------------------ building kit */
function kit(e, out) {
  const c = e.ctx, src = [];
  return {
    e, out, src, G: (v, to = out) => e.G(v, to), buf: (r) => e.buf(...r),
    filter(type, f, q, to) { const l = c.createBiquadFilter(); l.type = type; l.frequency.value = f; l.Q.value = q; l.connect(to); return l; },
    loop(b, to, rate = 1) { const s = c.createBufferSource(); s.buffer = b; s.loop = true; s.playbackRate.value = rate; for (const x of [].concat(to)) s.connect(x); s.start(c.currentTime, Math.random() * b.duration); src.push(s); return s; },
    osc(f, to, type = 'sine') { const o = c.createOscillator(); if (typeof type === 'string') o.type = type; else o.setPeriodicWave(type); o.frequency.value = f; for (const x of [].concat(to)) o.connect(x); o.start(); src.push(o); return o; },
    /** A slow wobble on any parameter. */
    sway(f, amt, param) { const o = c.createOscillator(), d = e.G(amt); o.frequency.value = f; o.connect(d).connect(param); o.start(); src.push(o); return d.gain; },
    /** Wind, water, rain: looped noise through a filter that breathes. */
    hiss(type, f, q, v, sway = []) { const g = e.G(v, out), l = this.filter(type, f, q, g); this.loop(e.white, l, R(0.9, 1.1)); for (const [hz, amt, what] of sway) this.sway(hz, amt, what === 'f' ? l.frequency : g.gain); return g; },
    stop() { for (const s of src) { try { s.stop(); } catch { /* already */ } } out.disconnect(); },
  };
}

/* ------------------------------------------------------------------ the loops: (kit) => { set(knobs, t), tick?(until, knobs, t) } */
export const LOOPS = {
  /** Riding. speed in metres a second (14 is flat out), turn -1..1, air: off the ground, slick 0..1. The note climbs with the speed; a hard turn leans on it. */
  board(k) {
    const TRIM = 0.62; // loud enough to ride on, quiet enough to hear the tune you ride to
    const hg = k.G(0), band = k.filter('bandpass', 700, 0.55, hg), wg = k.G(0), low = k.filter('lowpass', 420, 0.5, wg); k.loop(k.e.white, [band, low], 0.9);
    const sg = k.G(0), sing = k.loop(k.buf(SING), sg, 0.6), gg = k.G(0), grit = k.loop(k.buf(GRIT), gg, 0.8);
    return { set({ speed = 0, turn = 0, air = false, slick = 1 }, t) {
      const s = clamp(speed / 14, 0, 1.25), lean = clamp(Math.abs(turn)), on = (air ? 0 : TRIM) * clamp(speed / 1.2), quick = air ? 0.05 : 0.06;
      go(sing.playbackRate, 0.6 * Math.pow(2, 1.75 * s + (air ? 0.12 : 0.1 * lean)), t, 0.09); go(sg.gain, on * (0.035 + 0.16 * s + 0.09 * lean * s) * (0.35 + 0.65 * slick), t, air ? 0.16 : quick);
      go(band.frequency, 520 + 2900 * s + 1500 * lean * s, t); go(hg.gain, on * (0.05 + 0.3 * s * s + 0.24 * lean * s), t, quick); go(grit.playbackRate, 0.55 + 0.9 * s, t); go(gg.gain, on * (0.1 + 0.26 * s), t, quick);
      go(low.frequency, 240 + 620 * s, t); go(wg.gain, ((air ? 0.62 : 0.2) * s * s + (air ? 0.1 : 0)) * TRIM, t, 0.12);
    } };
  },
  /** Light passing along mirrors. n: how many it has reached; every one adds a note to the chord, and beam_lock finishes it. */
  beam(k) {
    const all = [277.2, 415.3, 554.4, 659.3, 830.6].map((f, i) => { const g = k.G(0); k.osc(f * (i % 2 ? 1.0015 : 0.9988), g, i < 3 ? k.e.rimWave : 'sine'); return g; }), hg = k.G(0), band = k.filter('bandpass', 4200, 1.2, hg); k.loop(k.e.white, band, 1.1); k.sway(0.6, 0.006, all[2].gain);
    return { set({ n = 1, near = 1 }, t) { all.forEach((g, i) => go(g.gain, i < n + 1 ? [0.05, 0.036, 0.034, 0.022, 0.018][i] * near : 0, t, 0.25)); go(hg.gain, 0.01 * near, t, 0.2); } };
  },
  /** A caravan: near 0 is a few bells lost in the wind, 1 is forty people coming in at the gate. */
  caravan(k) {
    const g = k.G(0), cut = k.filter('lowpass', 700, 0.4, g), room = k.e.G(0, k.e.revIn); g.connect(room); const rg = k.G(0), run = k.filter('bandpass', 1100, 0.6, rg); k.loop(k.e.white, run, 0.7); const goat = k.buf(GOAT), t0 = k.e.ctx.currentTime;
    const herd = [62, 69, 67, 74, 71, 64, 76, 81, 79].map((m, i) => ({ rate: Math.pow(2, (m - 74) / 12), gap: R(0.86, 1.24), next: t0 + i * 0.13, i, ph: R(0, 6) })); let foot = t0, near = 0;
    return {
      set(q, t) { near = clamp(q.near ?? 0.5); go(g.gain, 0.14 + 0.62 * near ** 1.4, t, 0.3); go(cut.frequency, 620 + 7400 * near ** 1.7, t, 0.3); go(room.gain, (0.34 - 0.2 * near) * (q.wet ?? 1), t, 0.3); go(rg.gain, 0.05 * Math.max(0, near - 0.3) ** 1.3, t, 0.3); },
      tick(until, now) {
        for (const b of herd) { if (b.next < now - 1) b.next = now; while (b.next < until) { const t = b.next; b.next += b.gap * R(0.93, 1.07); if (b.i < 2 + near * 7.5) { const gust = near + (1 - near) * (0.5 + 0.5 * Math.sin(t * 0.7 + b.ph)); k.e.shot(goat, cut, Math.max(t, now), { rate: b.rate * R(0.997, 1.003), vol: R(0.2, 0.4) * gust }); if (Math.random() < 0.3) k.e.shot(goat, cut, Math.max(t, now) + R(0.11, 0.17), { rate: b.rate, vol: 0.16 * gust }); } } }
        if (foot < now - 1) foot = now; while (foot < until) { if (near > 0.35) k.e.drum(cut, Math.max(foot, now), Math.random() < 0.4 ? 'O' : 'Z', (near - 0.3) * R(0.16, 0.3), R(0.42, 0.6)); foot += R(0.2, 0.32); }
      },
    };
  },
  /** The dust storm. near 0..1: on the horizon, on top of you. */
  dust(k) {
    const rg = k.G(0), roar = k.filter('lowpass', 210, 0.4, rg), hg = k.G(0), howl = k.filter('bandpass', 460, 3.2, hg), sg = k.G(0), sand = k.filter('highpass', 3600, 0.3, sg), gg = k.G(0); k.loop(k.e.white, [roar, sand], 0.83); k.loop(k.e.white, howl, 1); const grit = k.loop(k.buf(GRIT), gg, 1);
    const a = k.sway(0.13, 0, rg.gain), b = k.sway(0.21, 0, hg.gain), c = k.sway(0.34, 0, sg.gain), d = k.sway(0.27, 0, gg.gain); k.sway(0.09, 170, howl.frequency); k.sway(0.05, 90, roar.frequency); let near = 0, ping = k.e.ctx.currentTime + 1;
    return {
      set(q, t) { near = clamp(q.near ?? 0.8); go(rg.gain, 0.5 * near, t, 0.4); go(a, 0.24 * near, t, 0.4); go(hg.gain, 0.34 * near ** 1.3, t, 0.4); go(b, 0.22 * near ** 1.3, t, 0.4); go(sg.gain, 0.075 * near ** 1.6, t, 0.4); go(c, 0.05 * near ** 1.6, t, 0.4); go(gg.gain, 0.24 * near ** 2, t, 0.4); go(d, 0.17 * near ** 2, t, 0.4); go(grit.playbackRate, 0.85 + 0.35 * near, t, 0.4); go(howl.frequency, 380 + 170 * near, t, 0.5); },
      tick(until, now) { if (ping < now - 1) ping = now; while (ping < until) { if (near > 0.4) k.e.tone(k.out, Math.max(ping, now), { f: R(2300, 5200), dur: R(0.05, 0.16), vol: 0.035 * near * Math.random(), a: 0.001 }); ping += R(0.05, 0.7); } },
    };
  },
  /** The great lamp. life 1: fed and steady; towards 0 it flutters, coughs and forgets to burn. */
  lamp(k) {
    const fg = k.G(0), low = k.filter('lowpass', 420, 0.5, fg); k.loop(k.e.white, low, 0.55); const flut = k.sway(8.3, 0, fg.gain), slow = k.sway(1.7, 0, fg.gain), hum = [73.4, 110, 220.3].map((f, i) => { const g = k.G(0); k.osc(f, g, i ? 'sine' : k.e.hollowWave); return g; }); let life = 1, spark = k.e.ctx.currentTime;
    return {
      set(q, t) { life = clamp(q.life ?? 1); const u = life > 0 ? 0.25 + 0.75 * life : 0, f = 0.34 * u; go(fg.gain, f, t, 0.15); go(flut, f * (0.12 + 0.62 * (1 - life)), t, 0.15); go(slow, f * 0.5 * (1 - life), t, 0.15); go(low.frequency, 260 + 420 * life, t, 0.2); hum.forEach((g, i) => go(g.gain, [0.12, 0.08, 0.022][i] * life ** 1.4, t, 0.3)); },
      tick(until, now) { if (spark < now - 1) spark = now; while (spark < until) { if (life > 0) k.e.noise(k.out, Math.max(spark, now), { dur: R(0.008, 0.026), f: R(900, 3600), q: 2, vol: R(0.02, 0.09), a: 0.001 }); spark += R(0.05, 0.5) * (1.6 - life); } },
    };
  },
};
/** How long each takes to come and to go, in seconds, and how much of the room it has. */
export const LOOP_FADE = { board: [0.08, 0.22, 0.05], beam: [0.3, 0.5, 0.5], caravan: [1.2, 1.6, 0], dust: [2.5, 2.5, 0.1], lamp: [0.6, 0.8, 0.25] };
Object.assign(LOOPS, LOOPS3, LOOPS4, LOOPS5); Object.assign(LOOP_FADE, FADE3, FADE4, FADE5);
export const LOOP_IDS = Object.keys(LOOPS);
/** For the test pages: the knobs over a demonstration that goes from u = 0 to 1. */
export const LOOP_DEMO = { board: (u) => ({ speed: 14 * Math.sin(Math.PI * Math.min(1, u * 1.05)), turn: u > 0.3 && u < 0.45 ? 1 : 0, air: u > 0.56 && u < 0.68 }), beam: (u) => ({ n: 1 + Math.floor(u * 5) }), caravan: (u) => ({ near: Math.min(1, u * 1.15) }), dust: (u) => ({ near: Math.sin(Math.PI * u) }), lamp: (u) => ({ life: 1 - Math.min(1, u * 1.1) }), ...DEMO3, ...DEMO4, ...DEMO5 };

/* ------------------------------------------------------------------ the air of each place: (kit, now) with now(gap, fn) for things that happen now and then */
const noise = (k, ...a) => k.hiss(...a);
export const AIR = {
  // warm wind over glass; now and then the glass answers
  dunes(k, now) { noise(k, 'bandpass', 300, 0.7, 0.2, [[0.06, 0.11], [0.083, 90, 'f']]); noise(k, 'bandpass', 5200, 0.6, 0.014, [[0.09, 0.011], [0.023, 0.003]]); now([7, 24], (t) => { const m = pick([83, 85, 88, 90]); k.e.bell(k.out, t, m, 0.05, { kind: 'glass', len: 2.4 }); if (Math.random() < 0.4) k.e.bell(k.out, t + 0.5, m + pick([-5, 7]), 0.028, { kind: 'glass', len: 2.4 }); }); },
  // Drydock: ropes, canvas, wind-bells, and water a long way down
  rigging(k, now) {
    now([4, 13], (t) => k.e.tone(k.out, t, { pts: [[0, 96], [0.3, R(128, 150)], [0.8, 104]], dur: 0.85, type: 'sawtooth', lp: 760, vol: 0.09, a: 0.12, trem: [R(20, 29), 0.9, 'square'] }));
    now([5, 15], (t) => { for (let i = 0, n = 2 + Math.floor(Math.random() * 4); i < n; i++) k.e.bell(k.out, t + i * R(0.12, 0.3), pick([81, 83, 85, 88, 90]), R(0.06, 0.14), i % 2 ? { kind: 'glass', len: 2.4 } : {}); });
    now([3, 11], (t) => k.e.noise(k.out, t, { dur: R(0.1, 0.22), type: 'lowpass', f: 620, f2: 260, vol: 0.15, a: 0.02 }));
    now([2.5, 9], (t) => { const f = R(520, 760); for (let i = 0; i < 3; i++) k.e.tone(k.out, t + i * 0.31, { f: f * 0.8, f2: f * 1.4, dur: 0.08, vol: 0.075 * 0.42 ** i }); });
  },
  // the Kiln: embers, cooling glass, and something shifting its weight in a crate
  furnace(k, now) {
    noise(k, 'lowpass', 130, 0.8, 0.42, [[0.07, 0.14], [7.1, 0.05]]); noise(k, 'bandpass', 620, 0.8, 0.045, [[0.19, 0.03], [5.3, 0.014]]); now([0.5, 3], (t) => k.e.tone(k.out, t, { f: R(2600, 5400), dur: R(0.03, 0.09), vol: R(0.01, 0.035), a: 0.001 }));
    now([7, 18], (t) => { for (let i = 0, n = 2 + Math.floor(Math.random() * 3); i < n; i++) k.e.drum(k.out, t + i * R(0.09, 0.2), 'W', R(0.05, 0.12), R(0.6, 0.85)); if (Math.random() < 0.5) k.e.tone(k.out, t + 0.7, { pts: [[0, 420], [0.1, 560], [0.3, 380]], dur: 0.34, type: 'triangle', vol: 0.03, a: 0.03, trem: [17, 0.6] }); });
  },
  // Echo Cut: the wind has found a gap, and everything is said three times
  canyon(k, now) { noise(k, 'bandpass', 640, 8, 0.22, [[0.071, 0.12], [0.043, 190, 'f']]); noise(k, 'lowpass', 190, 0.5, 0.26, [[0.05, 0.12]]); now([4, 14], (t) => { const f = R(1500, 2600); for (let i = 0; i < 3; i++) k.e.noise(k.out, t + i * 0.38, { dur: 0.05, f, q: 3, vol: 0.12 * 0.4 ** i, a: 0.001 }); }); },
  // the Burning Glass: a lens nine metres across, humming, and the clockwork that turns it with the sun
  lens(k, now) { [[146.8, 0.05], [147.4, 0.035], [220.2, 0.03], [329.6, 0.012]].forEach(([f, v]) => k.osc(f, k.G(v))); noise(k, 'bandpass', 420, 0.8, 0.12, [[0.08, 0.07]]); now([2, 2.02], (t) => k.e.drum(k.out, t, 'A', 0.03, 2.4)); },
  // night: whatever sings in the sand, two by two
  stars(k, now) { noise(k, 'lowpass', 240, 0.4, 0.14, [[0.05, 0.07]]); now([0.9, 3.6], (t) => { const f = R(3500, 4100), v = R(0.004, 0.014); for (const d of [0, 0.26]) k.e.tone(k.out, t + d, { f, dur: 0.2, vol: v, a: 0.03, hold: 0.1, trem: [31, 0.95] }); }); },
  dust(k, now, t) { const l = LOOPS.dust(k); l.set({ near: 0.8 }, t); return l.tick; },
};
Object.assign(AIR, AIR3, AIR4, AIR5);
export const airOf = (e, id, out) => { const k = kit(e, out), c = e.ctx, every = [], now = (gap, fn) => every.push({ next: c.currentTime + Math.random() * gap[1], gap, fn }), more = AIR[id](k, now, c.currentTime); return { k, every, more }; };
export const loopOf = (e, id, out) => { const k = kit(e, out); return { k, ...LOOPS[id](k) }; };
