// Sound kit: every instrument and noise is computed here. Works on a live or an offline AudioContext.
export const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
export const rnd = (a, b) => a + Math.random() * (b - a), clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x), pick = (a) => a[Math.floor(Math.random() * a.length)];
/** Steer a parameter without a step in it. */
export const go = (p, v, t, tc = 0.07) => p.setTargetAtTime(v, t, tc);
/** One dying sine added to what is there. It stops where nobody could hear it any more. */
const partial = (d, w, g, k) => { const c2 = 2 * Math.cos(w), n = Math.min(d.length, Math.ceil(Math.log(1e-6) / Math.log(k))); let y1 = 0, y2 = -Math.sin(w); for (let i = 0; i < n; i++) { const y = c2 * y1 - y2; y2 = y1; y1 = y; d[i] += y * g; g *= k; } };

/** Struck things: seconds, the sample at a given second (or a maker of one that remembers), and a lower sample rate where there is nothing high in them. */
const SKINS = {
  K: [0.55, (i, s) => Math.sin(2 * Math.PI * (46 * i + 9 * (1 - Math.exp(-i * 26)))) * Math.exp(-i * 7.5) * 1.05 + (Math.random() * 2 - 1) * Math.exp(-i * 220) * 0.3], // deep hide drum
  T: [0.4, (i) => Math.sin(2 * Math.PI * (104 * i + 5 * (1 - Math.exp(-i * 30)))) * Math.exp(-i * 10) * 0.85 + (Math.random() * 2 - 1) * Math.exp(-i * 120) * 0.25],
  R: [0.16, (i) => (Math.sin(2 * Math.PI * 330 * i) * 0.4 + (Math.random() * 2 - 1) * 0.5) * Math.exp(-i * 45)], // rim / tipper
  S: [0.3, (i) => ((Math.random() * 2 - 1) * 0.65 * Math.exp(-i * 17) + Math.sin(2 * Math.PI * 185 * i) * 0.5 * Math.exp(-i * 24)) * (i < 0.012 ? 0.6 + 0.4 * Math.sin(i * 2600) : 1)], // boots on planks
  H: [0.09, (i) => (Math.random() * 2 - 1) * 0.4 * Math.min(1, i * 160) * Math.exp(-i * 42)],
  C: [1.6, (i) => (Math.random() * 2 - 1) * 0.5 * Math.exp(-i * 3.2) * (0.7 + 0.3 * Math.sin(i * 7000 * 2.1) * Math.sin(i * 11300))],
  A: [0.7, (i) => (Math.sin(i * 2 * Math.PI * 812) + 0.7 * Math.sin(i * 2 * Math.PI * 1391) + 0.5 * Math.sin(i * 2 * Math.PI * 2273) + 0.35 * Math.sin(i * 2 * Math.PI * 3541)) * 0.26 * Math.exp(-i * 9)], // anvil
  // ---- the Vitrine's: hulls, planking, sand in a tin, bellows, and one small wave
  O: [0.75, (i) => Math.sin(2 * Math.PI * (78 * i + 3.5 * (1 - Math.exp(-i * 34)))) * Math.exp(-i * 8.5) * 0.82 + Math.sin(2 * Math.PI * 171 * i) * Math.exp(-i * 17) * 0.32 + Math.sin(2 * Math.PI * 263 * i) * Math.exp(-i * 26) * 0.18 + (Math.random() * 2 - 1) * Math.exp(-i * 190) * 0.2, null, 24000],
  W: [0.17, (i) => Math.sin(2 * Math.PI * 392 * i) * Math.exp(-i * 44) * 0.6 + Math.sin(2 * Math.PI * 655 * i) * Math.exp(-i * 62) * 0.36 + Math.sin(2 * Math.PI * 1120 * i) * Math.exp(-i * 95) * 0.2 + (Math.random() * 2 - 1) * Math.exp(-i * 420) * 0.32],
  Z: [0.15, null, () => { let p = 0; return (i) => { const n = Math.random() * 2 - 1, y = n - p; p = n; return y * 0.3 * Math.min(1, i / 0.018) * Math.exp(-Math.max(0, i - 0.018) * 38); }; }],
  B: [0.95, null, (sr) => { let l = 0, q = 0; const k = (f) => 1 - Math.exp(-6.283 * f / sr); return (i) => { const u = Math.sin(Math.PI * i / 0.95), c = k(130 + 420 * u); l += (Math.random() * 2 - 1 - l) * c; q += (l - q) * c; return q * 3.5 * u * u; }; }, 12000],
  V: [2.7, null, (sr) => { let l = 0, q = 0; const k = (f) => 1 - Math.exp(-6.283 * f / sr); return (i) => { const u = Math.min(1, i / 1.05), w = u * u * (3 - 2 * u) * Math.exp(-Math.max(0, i - 1.05) * 1.9) * Math.min(1, (2.7 - i) * 3), c = k(90 + 1500 * w * w); l += (Math.random() * 2 - 1 - l) * c; q += (l - q) * k(180 + 2400 * w); return q * 1.78 * w; }; }, 12000],
  // ---- Tapersea's: a rubber stamp, a clock, a drop into deep water, rings on a wire
  P: [0.34, (i) => Math.sin(2 * Math.PI * (92 * i + 3 * (1 - Math.exp(-i * 60)))) * Math.exp(-i * 19) * 0.8 + Math.sin(2 * Math.PI * 236 * i) * Math.exp(-i * 40) * 0.3 + (Math.random() * 2 - 1) * Math.exp(-i * 95) * 0.34 + (i > 0.07 ? Math.sin(2 * Math.PI * 520 * (i - 0.07)) * Math.exp(-(i - 0.07) * 130) * 0.16 : 0), null, 24000],
  Q: [0.07, (i) => (Math.sin(2 * Math.PI * 1870 * i) * 0.5 + Math.sin(2 * Math.PI * 3110 * i) * 0.3) * Math.exp(-i * 130) + (Math.random() * 2 - 1) * Math.exp(-i * 700) * 0.35],
  Y: [0.3, (i) => Math.sin(2 * Math.PI * (560 * i + 1500 * i * i)) * Math.min(1, i * 500) * Math.exp(-i * 21) * 0.55 + Math.sin(2 * Math.PI * 2900 * i) * Math.exp(-i * 240) * 0.18, null, 24000],
  J: [0.24, null, () => { let p = 0; return (i) => { const n = Math.random() * 2 - 1, y = n - p; p = n; return ((Math.sin(i * 2 * Math.PI * 5210) + Math.sin(i * 2 * Math.PI * 6870) + 0.7 * Math.sin(i * 2 * Math.PI * 8130)) * 0.13 + y * 0.12) * Math.min(1, i * 300) * Math.exp(-i * 24); }; }],
  // ---- the Eye's: a great drum, sailcloth, a page
  G: [1.5, (i) => (Math.sin(2 * Math.PI * (73.4 * i + 2.2 * (1 - Math.exp(-i * 40)))) * 0.8 + Math.sin(2 * Math.PI * 110.6 * i) * 0.34 * Math.exp(-i * 1.4) + Math.sin(2 * Math.PI * 146.4 * i) * 0.2 * Math.exp(-i * 3)) * Math.exp(-i * 3) + (Math.random() * 2 - 1) * Math.exp(-i * 130) * 0.3, null, 12000],
  M: [0.3, null, (sr) => { let l = 0; const k = 1 - Math.exp(-6.283 * 1500 / sr); return (i) => { l += (Math.random() * 2 - 1 - l) * k; return (l * 1.5 * Math.min(1, i * 260) + Math.sin(2 * Math.PI * (118 * i - 90 * i * i)) * 0.5) * Math.exp(-i * 19); }; }, 24000],
  L: [0.2, null, () => { let p = 0, q = 0; return (i) => { const n = Math.random() * 2 - 1; p += (n - p) * 0.4; q += (p - q) * 0.4; return (p - q) * 1.1 * Math.sin(Math.PI * Math.min(1, i / 0.19)) * (0.55 + 0.45 * Math.sin(2 * Math.PI * 31 * i)); }; }],
  // ---- the Rime's: two spoons, a knuckle on a window frame (wood, and then the pane), one step in dry snow
  N: [0.1, (i) => (Math.sin(2 * Math.PI * 1640 * i) * 0.5 + Math.sin(2 * Math.PI * 2510 * i) * 0.32 + Math.sin(2 * Math.PI * 3890 * i) * 0.14) * Math.exp(-i * 78) + (Math.random() * 2 - 1) * Math.exp(-i * 620) * 0.4],
  E: [0.4, (i) => Math.sin(2 * Math.PI * (198 * i + 1.1 * (1 - Math.exp(-i * 70)))) * Math.min(1, i * 900) * Math.exp(-i * 30) * 0.8 + Math.sin(2 * Math.PI * 417 * i) * Math.exp(-i * 52) * 0.26 + (Math.random() * 2 - 1) * Math.exp(-i * 240) * 0.14 + (i > 0.007 ? (Math.sin(2 * Math.PI * 1730 * (i - 0.007)) * 0.05 + Math.sin(2 * Math.PI * 2615 * (i - 0.007)) * 0.03) * Math.exp(-(i - 0.007) * 30) : 0), null, 24000],
  X: [0.2, null, (sr) => { let l = 0, p = 0, g = 0, e = 0; const k = 1 - Math.exp(-6.283 * 2100 / sr); return (i) => { if (Math.random() < 260 / sr) g = 0.35 + Math.random() * 0.65; g *= 1 - 190 / sr; e = Math.min(1, i / 0.02) * Math.exp(-Math.max(0, i - 0.03) * 21); l += (Math.random() * 2 - 1 - l) * k; const y = l - p * 0.72; p = l; return y * (0.35 + 1.5 * g) * e * 0.8; }; }, 24000],
  // ---- the Everleaf's: one bite out of a leaf as big as a door (it goes in, and then it tears), and one dry leaf turning over
  U: [0.36, null, (sr) => { let g = 0, y1 = 0, y2 = 0, z1 = 0, z2 = 0, p = 0; const r = Math.exp(-900 / sr), a = 2 * r * Math.cos(6.283 * 1250 / sr), b = 2 * r * Math.cos(6.283 * 2900 / sr); return (i) => { const env = Math.min(1, i / 0.004) * Math.exp(-i * 26) + (i > 0.1 ? 0.75 * Math.min(1, (i - 0.1) / 0.02) * Math.exp(-(i - 0.12) * 17) : 0); if (Math.random() < 1500 / sr) g = 0.3 + Math.random() * 0.7; g *= 1 - 520 / sr; const x = (Math.random() * 2 - 1) * g * env, y = x + a * y1 - r * r * y2, z = x + b * z1 - r * r * z2; y2 = y1; y1 = y; z2 = z1; z1 = z; p += (x - p) * 0.12; return (y * 0.16 + z * 0.13 + p * 1.1) * 0.8 + Math.sin(2 * Math.PI * 128 * i) * Math.exp(-i * 34) * 0.34; }; }, 24000],
  F: [0.42, null, (sr) => { let b = 0, l = 0, g = 0, h = 0; const kb = 1 - Math.exp(-6.283 * 850 / sr), kl = 1 - Math.exp(-6.283 * 2600 / sr); return (i) => { if (Math.random() < 38 / sr) h = 0.2 + Math.random() * 0.8; g += (h - g) * 0.006; h *= 1 - 26 / sr; const n = Math.random() * 2 - 1; b += (n - b) * kb; l += (n - b - l) * kl; return l * 2.1 * g * Math.sin(Math.PI * Math.min(1, i / 0.41)) ** 2; }; }, 24000],
};

export class Engine {
  /** later: leave the echo of the room out for now; it is the first thing soon() makes. */
  constructor(ctx, { reverb = 1.9, later = false } = {}) {
    this.ctx = ctx; this.sr = ctx.sampleRate; this.cache = new Map();
    const c = ctx, G = (v, to) => { const g = c.createGain(); g.gain.value = v; if (to) g.connect(to); return g; };
    // master -> gentle glue -> soft ceiling just under full scale
    const shaper = c.createWaveShaper(), n = 1025, curve = new Float32Array(n);
    for (let i = 0; i < n; i++) { const x = i / 512 - 1, a = Math.abs(x); curve[i] = Math.sign(x) * (a < 0.7 ? a : 0.7 + 0.25 * Math.tanh((a - 0.7) / 0.25)); }
    shaper.curve = curve; shaper.connect(c.destination);
    const comp = c.createDynamicsCompressor(); comp.threshold.value = -15; comp.knee.value = 12; comp.ratio.value = 5; comp.attack.value = 0.004; comp.release.value = 0.18; const trim = G(1.0, shaper); comp.connect(trim); this.trim = trim;
    this.master = G(1, comp); this.music = G(1, this.master); this.sfx = G(1, this.master); this.amb = G(1, this.master);
    this.rev = c.createConvolver(); this.echo = this._impulse(reverb); if (!later) for (const _ of this.echo); this.revIn = G(1, this.rev); this.rev.connect(G(0.55, this.master)); this.G = G;
    this.sfxWet = G(0.35, this.revIn); // sfx reverb send follows no volume of its own; voices scale into it
  }
  *_impulse(secs) {
    const n = Math.floor(this.sr * secs), b = this.ctx.createBuffer(2, n, this.sr), some = (d, i, end, lp) => { for (; i < end; i++) { const k = i / n, a = 0.75 - 0.6 * k; lp += (Math.random() * 2 - 1 - lp) * a; d[i] = lp * Math.pow(1 - k, 2.6) * (i < 400 ? i / 400 : 1) * 0.5; } return lp; };
    for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); let lp = 0; for (let i = 0; i < n; i += 9000) { lp = some(d, i, Math.min(n, i + 9000), lp); yield; } }
    this.rev.buffer = b;
  }
  /** Cached mono buffer rendered by fn(data, sampleRate), a generator that stops for breath now and then. Asked for in a hurry, it is finished on the spot. */
  buf(key, secs, fn, sr) { const j = this._job(key, secs, fn, sr); while (j.run) if (j.run.next().done) j.run = null; return j.b; }
  _job(key, secs, fn, sr = this.sr) { let j = this.cache.get(key); if (!j) { const b = this.ctx.createBuffer(1, Math.max(1, Math.floor(secs * sr)), sr); this.cache.set(key, j = { b, run: fn(b.getChannelData(0), sr) }); } return j; }
  /** Let go of every voice that is not on the list. One that is sounding stays with its note until that ends. */
  keep(names) { for (const [k, j] of this.cache) if (!names.has(k) && !j.run) this.cache.delete(k); }
  /** The same thing ahead of time: every next() is a millisecond or so of work. */
  *make(recipe) { const j = this._job(...recipe); while (j.run) { if (j.run.next().done) j.run = null; yield; } }
  /** Voices that will be wanted before long, made a little a frame so that the first bell of a battle is not a stutter. want(): recipes, most urgent first. */
  *soon(want) { yield* this.echo; for (const r of want) if (r) yield* this.make(r); else yield; }
  get white() { return this.buf(...this._white()); }
  _white() { return ['white', 2.5, function* (d) { for (let i = 0; i < d.length; i++) { d[i] = Math.random() * 2 - 1; if (i % 30000 === 29999) yield; } }]; }
  /** One-shot of a cached buffer. */
  shot(b, out, t, { rate = 1, vol = 1, off = 0, dur, fade = 0.04, a = 0.002, loop = false } = {}) {
    const s = this.ctx.createBufferSource(), g = this.ctx.createGain(), end = t + (dur ?? (b.duration - off) / rate); s.buffer = b; s.playbackRate.value = rate; s.loop = loop;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + a); if (dur !== undefined) { g.gain.setValueAtTime(vol, Math.max(t + a, end - fade)); g.gain.linearRampToValueAtTime(0, end); }
    s.connect(g).connect(out); s.start(t, off); s.stop(end + 0.02); return { s, g };
  }
  /** Oscillator with pitch contour [[sec,freq],...] or f->f2, percussive or sustained envelope. */
  tone(out, t, { f = 440, f2, pts, dur = 0.3, type = 'sine', vol = 0.3, a = 0.005, hold = 0, wave, fm, lp, lp2, q = 0.7, detune = 0, trem } = {}) {
    const c = this.ctx, o = c.createOscillator(), g = c.createGain(); if (wave) o.setPeriodicWave(wave); else o.type = type; o.detune.value = detune;
    if (pts) { o.frequency.setValueAtTime(pts[0][1], t); for (const [x, y] of pts.slice(1)) o.frequency.exponentialRampToValueAtTime(Math.max(1, y), t + x); } else { o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(Math.max(1, f2), t + dur); }
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + a); if (hold) g.gain.setValueAtTime(vol, t + Math.max(a, hold)); g.gain.exponentialRampToValueAtTime(0.0003, t + dur);
    let node = o; const stop = [o];
    if (fm) { const m = c.createOscillator(), mg = c.createGain(); m.type = fm.type || 'sine'; m.frequency.setValueAtTime(fm.f ?? (pts ? pts[0][1] : f) * (fm.r || 1), t); mg.gain.setValueAtTime(fm.d, t); if (fm.d2 !== undefined) mg.gain.exponentialRampToValueAtTime(Math.max(0.01, fm.d2), t + dur); m.connect(mg).connect(o.frequency); stop.push(m); }
    if (lp) { const l = c.createBiquadFilter(); l.type = 'lowpass'; l.Q.value = q; l.frequency.setValueAtTime(lp, t); if (lp2) l.frequency.exponentialRampToValueAtTime(lp2, t + dur); node.connect(l); node = l; }
    if (trem) { const tg = c.createGain(), tl = c.createOscillator(), td = c.createGain(); tg.gain.value = 1 - trem[1] / 2; tl.type = trem[2] || 'sine'; tl.frequency.value = trem[0]; td.gain.value = trem[1] / 2; tl.connect(td).connect(tg.gain); node.connect(tg); node = tg; stop.push(tl); }
    node.connect(g).connect(out); for (const s of stop) { s.start(t); s.stop(t + dur + 0.03); } return g;
  }
  /** Filtered noise burst or sweep. */
  noise(out, t, { dur = 0.3, vol = 0.3, type = 'bandpass', f = 1000, f2, f3, q = 1, a = 0.004, hold = 0, rate = 1, trem } = {}) {
    const c = this.ctx, s = c.createBufferSource(), l = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.white; s.loop = true; s.playbackRate.value = rate; l.type = type; l.Q.value = q; l.frequency.setValueAtTime(f, t);
    if (f3) { l.frequency.exponentialRampToValueAtTime(f2, t + dur * 0.45); l.frequency.exponentialRampToValueAtTime(f3, t + dur); } else if (f2) l.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + a); if (hold) g.gain.setValueAtTime(vol, t + Math.max(a, hold)); g.gain.exponentialRampToValueAtTime(0.0003, t + dur);
    let node = s.connect(l); if (trem) { const tg = c.createGain(), tl = c.createOscillator(), td = c.createGain(); tg.gain.value = 1 - trem[1] / 2; tl.type = trem[2] || 'sine'; tl.frequency.value = trem[0]; td.gain.value = trem[1] / 2; tl.connect(td).connect(tg.gain); node = node.connect(tg); tl.start(t); tl.stop(t + dur + 0.03); }
    node.connect(g).connect(out); s.start(t, Math.random() * 2); s.stop(t + dur + 0.03); return g;
  }
  // ---- rendered voices, one buffer per few semitones, repitched
  _zone(m, step, lo, hi) { return Math.max(lo, Math.min(hi, Math.round(m / step) * step)); }
  pluck(out, t, m, vel = 1, { bright = 0.5, body = 1, len = 2.2, dur } = {}) { // plucked string (Karplus-Strong)
    const z = this._zone(m, 4, 28, 92), b = this.buf(...this._string(m, bright, len));
    this.shot(b, out, t, { rate: Math.pow(2, (m - z) / 12), vol: vel * 0.55 * body, dur: dur ? Math.min(dur, len * 0.9) : undefined, fade: 0.09 });
  }
  _string(m, bright = 0.5, len = 2.2) {
    const z = this._zone(m, 4, 28, 92), k = bright > 0.7 ? 'pb' : bright < 0.35 ? 'pd' : 'pm';
    return [k + z, len, function* (d, sr) {
      const s = 0.5 + 0.42 * bright, N = sr / hz(z) - (1 - s), L = Math.floor(N), fr = N - L, line = new Float32Array(L + 1); let lp = 0; for (let i = 0; i <= L; i++) { lp += (Math.random() * 2 - 1 - lp) * (0.25 + bright * 0.7); line[i] = lp; }
      for (let i = L; i >= Math.floor(L * 0.18); i--) line[i] -= line[i - Math.floor(L * 0.18)] * 0.7; const damp = Math.pow(0.001, 1 / (hz(z) * (len * (z < 45 ? 1.1 : 0.85)))); let p = 0, prev = 0, pk = 0;
      for (let i = 0; i < d.length; i++) { const q = (p + 1) % (L + 1), x = line[p] * fr + line[q] * (1 - fr), y = (x * s + prev * (1 - s)) * damp; prev = x; d[i] = line[p]; line[p] = y; p = q; pk = Math.max(pk, Math.abs(d[i])); if (i % 30000 === 29999) yield; }
      yield; let hp = 0, w = 0; for (let i = 0; i < d.length; i++) { hp += (d[i] - hp) * 0.004; w = d[i] - hp; d[i] = w / pk * 0.8 * Math.min(1, (d.length - i) / (sr * 0.2)); }
    }];
  }
  bell(out, t, m, vel = 1, { kind = 'brass', len = 3.2 } = {}) { const z = this._zone(m, 5, 35, 100); this.shot(this.buf(...this._metal(m, kind, len)), out, t, { rate: Math.pow(2, (m - z) / 12), vol: vel * 0.42 }); } // struck metal or stormglass
  _metal(m, kind = 'brass', len = 3.2) {
    const z = this._zone(m, 5, 35, 100), P = kind === 'glass' ? [[1, 1, 1], [2.76, 0.45, 0.55], [5.4, 0.25, 0.3], [8.93, 0.12, 0.16], [1.003, 0.6, 0.9]] : kind === 'wax' ? [[0.5, 0.5, 1], [1, 1, 0.8], [1.21, 0.22, 0.4], [1.99, 0.4, 0.42], [2.74, 0.2, 0.26], [4.1, 0.09, 0.12]] : [[0.5, 0.42, 1.25], [1, 1, 1], [1.183, 0.26, 0.6], [1.506, 0.38, 0.6], [2, 0.6, 0.55], [2.514, 0.22, 0.4], [2.662, 0.2, 0.35], [3.011, 0.24, 0.3], [4.166, 0.14, 0.2], [5.43, 0.08, 0.12]];
    return ['b' + kind + z, len, function* (d, sr) { let sum = 0; for (const p of P) sum += p[1]; for (const [r, a, l] of P) { const w = 2 * Math.PI * hz(z) * r / sr; if (w > 2.9) continue; partial(d, w, a / sum * 1.5, Math.pow(0.001, 1 / (sr * len * l * 0.85))); yield; } for (let i = 0; i < 90; i++) d[i] *= i / 90; for (let i = 0; i < sr * 0.1; i++) d[d.length - 1 - i] *= i / (sr * 0.1); }, z <= 65 || kind === 'wax' ? 24000 : undefined];   // nothing up there in a low one
  }
  drum(out, t, k, vel = 1, rate = 1) { const j = this.cache.get('d' + k); if (j && !j.run) return this.shot(j.b, out, t, { vol: vel, rate }); const r = this._skin(k); if (r) this.shot(this.buf(...r), out, t, { vol: vel, rate }); }
  _skin(k) {
    const D = SKINS[k]; if (!D) return null;
    return ['d' + k, D[0], function* (d, sr) { const f = D[2] ? D[2](sr) : D[1]; let hp = 0; for (let i = 0; i < d.length; i++) { let x = f(i / sr); if (k === 'H' || k === 'C') { hp += (x - hp) * 0.45; x -= hp; } d[i] = x * Math.min(1, (d.length - i) / 400); if (i % 6000 === 5999) yield; } }, D[3]];
  }
  plank(out, t, m, vel = 1) { const z = this._zone(m, 5, 40, 95); this.shot(this.buf(...this._plank(m)), out, t, { rate: Math.pow(2, (m - z) / 12), vol: vel * 0.6 }); } // a bar of ship's timber under a wool mallet
  _plank(m) {
    const z = this._zone(m, 5, 40, 95);
    return ['w' + z, 1, function* (d, sr) {
      const f = hz(z), T = Math.min(1.25, 0.95 * Math.pow(440 / f, 0.4)); for (const [r, a, l] of [[1, 0.6, 1], [2.02, 0.05, 0.5], [3.93, 0.2, 0.27], [9.1, 0.07, 0.09]]) { const w = 2 * Math.PI * f * r / sr; if (w > 2.9) continue; partial(d, w, a, Math.pow(0.001, 1 / (sr * T * l))); yield; }
      let lp = 0; for (let i = 0; i < sr * 0.02; i++) { lp += (Math.random() * 2 - 1 - lp) * 0.22; d[i] += lp * 0.3 * Math.exp(-i / sr * 330); } for (let i = 0; i < 20; i++) d[i] *= i / 20; for (let i = 0; i < sr * 0.12; i++) d[d.length - 1 - i] *= i / (sr * 0.12);
    }, 24000];
  }
  /** Two strings to a note and a small felt hammer: they never quite agree. */
  hammer(out, t, m, vel = 1, dur) { const z = this._zone(m, 4, 36, 84); this.shot(this.buf(...this._struck(m)), out, t, { rate: Math.pow(2, (m - z) / 12), vol: vel * 0.6, dur: dur && dur < 1.4 ? dur : undefined, fade: 0.1 }); }
  _struck(m) {
    const z = this._zone(m, 4, 36, 84);
    return ['h' + z, 1.7, function* (d, sr) {
      const f = hz(z), T = 1.9 * Math.pow(220 / f, 0.42); let pk = 0; for (const [det, a0] of [[0.9991, 1], [1.0011, 0.8]]) for (let n = 1; n <= 11; n++) { const w = 2 * Math.PI * f * det * n * Math.sqrt(1 + 0.00035 * n * n) / sr; if (w > 2.8) break; partial(d, w, a0 * Math.abs(Math.sin(n * Math.PI * 0.137)) / Math.pow(n, 0.62), Math.pow(0.001, 1 / (sr * T / (1 + 0.2 * (n - 1))))); }  yield;
      let lp = 0; for (let i = 0; i < sr * 0.014; i++) { lp += (Math.random() * 2 - 1 - lp) * 0.4; d[i] += lp * 0.8 * Math.exp(-i / sr * 420); } for (let i = 0; i < d.length; i++) pk = Math.max(pk, Math.abs(d[i])); for (let i = 0; i < d.length; i++) d[i] *= 0.62 / pk * Math.min(1, i / 24, (d.length - i) / (sr * 0.2));
    }, 24000];
  }
  get reedWave() { return this._reed || (this._reed = this._wave([0, 1, 0.55, 0.72, 0.3, 0.42, 0.2, 0.24, 0.1, 0.13, 0.07, 0.07, 0.04, 0.04])); }
  get hollowWave() { return this._hollow || (this._hollow = this._wave([0, 1, 0.08, 0.34, 0.05, 0.12, 0.02, 0.05])); }
  get rimWave() { return this._rim || (this._rim = this._wave([0, 1, 0.13, 0.05, 0.02, 0.015])); } // a wet finger on the edge of a glass
  get pipeWave() { return this._pipe || (this._pipe = this._wave([0, 1, 0.42, 0.22, 0.3, 0.05, 0.1, 0.02, 0.09])); } // wooden pipes, blown by a handle
  _wave(a) { return this.ctx.createPeriodicWave(new Float32Array(a.length), new Float32Array(a)); }
  /** Somebody humming a tune to themselves: one throat, a vowel that opens and shuts, a small slide into each note and a shake that comes late. from: the note before, if it was sung in the same breath. */
  hum(out, t, m, dur, vel, vib, from) {
    const c = this.ctx, o = c.createOscillator(), f = c.createBiquadFilter(), g = c.createGain(), fr = hz(m), e = t + dur, v = vel * 0.2; o.setPeriodicWave(this._vowel(m)); o.frequency.value = fr;
    o.detune.setValueAtTime(from ? Math.max(-200, Math.min(200, (from - m) * 55)) : -70, t); o.detune.linearRampToValueAtTime(0, t + 0.075); f.type = 'lowpass'; f.Q.value = 0.3; f.frequency.setValueAtTime(420 + fr * 0.9, t); f.frequency.linearRampToValueAtTime(900 + fr * 1.9, t + Math.min(0.22, dur * 0.5)); f.frequency.linearRampToValueAtTime(420 + fr, e);
    if (vib && dur > 0.45) { const d = c.createGain(); d.gain.setValueAtTime(0, t); d.gain.setValueAtTime(0, t + 0.28); d.gain.linearRampToValueAtTime(3.2, t + Math.min(0.9, dur)); vib.connect(d).connect(o.detune); }
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + (from ? 0.05 : 0.09)); g.gain.linearRampToValueAtTime(v * 0.84, t + Math.max(0.1, dur * 0.75)); g.gain.linearRampToValueAtTime(0, e + 0.1); o.connect(f).connect(g).connect(out); o.start(t); o.stop(e + 0.12);
  }
  /** The harmonics of a sung "oh" (or, wide open, "ah") at this pitch: the mouth stays where it is while the note moves under it. */
  _vowel(m, wide) {
    const all = this.vowels ||= new Map(), at = wide ? m + 0.5 : m; let w = all.get(at); if (w) return w; const f = hz(m), a = [0];
    for (let n = 1; n <= 22 && n * f < 6000; n++) { let r = 0.05; for (const [F, b, k] of wide ? [[740, 140, 1], [1160, 160, 0.75], [2800, 300, 0.24], [3700, 380, 0.13]] : [[540, 120, 1], [930, 140, 0.6], [2750, 260, 0.2], [3650, 340, 0.1]]) { const x = n * f / F; r += k / Math.hypot(1 - x * x, x * b / F); } a.push(r / Math.pow(n, 1.35)); }
    all.set(at, w = this._wave(a)); return w;
  }
  /** The harmonics of a bowed string at this pitch: the wooden box stays the same size while the note moves over it. */
  _bow(m) { const all = this.vowels ||= new Map(), at = 'bow' + m; let w = all.get(at); if (w) return w; const f = hz(m), a = [0]; for (let n = 1; n <= 26 && n * f < 7600; n++) { let r = 0.25; for (const [F, b, k] of [[285, 90, 0.3], [470, 110, 0.32], [580, 120, 0.24], [1150, 500, 0.3], [2600, 1300, 0.5]]) { const x = n * f / F; r += k / Math.hypot(1 - x * x, x * b / F); } a.push(r / n); } all.set(at, w = this._wave(a)); return w; }
  get stickWave() { return this._stick || (this._stick = this._wave([0, 1, 0.03, 0.62, 0.05, 0.3, 0.07, 0.2, 0.09, 0.11, 0.07, 0.05, 0.03])); } // a clarinet: every other harmonic, and the rest creep in higher up
  /** Sustained voices. kind: reed whistle pad stab low rim air organ choir horn fiddle clarinet */
  sus(out, t, m, dur, vel, kind, vib) {
    const c = this.ctx, g = c.createGain(), f = c.createBiquadFilter(); f.type = 'lowpass'; f.connect(g).connect(out); const fr = hz(m), os = [];
    const osc = (type, det, v) => { const o = c.createOscillator(); if (typeof type === 'string') o.type = type; else o.setPeriodicWave(type); o.frequency.value = fr; o.detune.value = det; if (vib) vib.connect(o.detune); if (v === 1) o.connect(f); else { const q = c.createGain(); q.gain.value = v; o.connect(q).connect(f); } os.push(o); };
    let a = 0.03, r = 0.09, v = vel, s = 0.8; const o0 = (o, at, cents) => { o.detune.setValueAtTime(cents, at); o.detune.linearRampToValueAtTime(0, at + 0.06); };   // slides into the note
    if (kind === 'reed') { osc(this.reedWave, -7, 1); osc(this.reedWave, 6, 1); f.frequency.setValueAtTime(900, t); f.frequency.linearRampToValueAtTime(1500 + fr * 2.2, t + 0.07); f.frequency.linearRampToValueAtTime(1200 + fr * 1.6, t + dur); v *= 0.16; a = 0.035; } else if (kind === 'low') { osc(this.reedWave, -5, 1); osc(this.hollowWave, 5, 1); f.frequency.value = 700 + fr * 1.5; v *= 0.078; a = 0.05; r = 0.12; } else if (kind === 'whistle') { osc(this.hollowWave, 0, 1); osc('sine', 4, 0.5); f.frequency.value = 5200; v *= 0.14; a = 0.06; r = 0.16; s = 0.9; this.noise(out, t, { dur: Math.min(0.25, dur), vol: vel * 0.02, f: fr * 2, q: 3 }); } else if (kind === 'stab') { osc('sawtooth', -9, 1); osc('sawtooth', 8, 1); f.Q.value = 1.4; f.frequency.setValueAtTime(700 + 2600 * vel, t); f.frequency.exponentialRampToValueAtTime(500 + fr, t + Math.min(0.22, dur)); v *= 0.18; a = 0.008; r = 0.06; s = 0.55; } else if (kind === 'rim') { osc(this.rimWave, -2.6, 1); osc('sine', 2.7, 0.8); f.frequency.value = 5600; v *= 0.075; a = Math.min(0.32, dur * 0.3); r = Math.min(0.9, 0.25 + dur * 0.3); s = 0.9; } else if (kind === 'organ') { osc(this.pipeWave, -4, 1); osc(this.pipeWave, 5, 0.55); f.frequency.value = 900 + fr * 2.4; v *= 0.115; a = 0.022; r = 0.07; s = 0.92; } else if (kind === 'choir') { osc(this._vowel(m, true), -11, 1); osc(this._vowel(m, true), 9, 0.9); osc(this._vowel(m), 0, 0.7); f.frequency.setValueAtTime(700 + fr, t); f.frequency.linearRampToValueAtTime(1500 + fr * 3, t + Math.min(0.5, dur * 0.5)); v *= 0.088; a = Math.min(0.16, dur * 0.35); r = 0.2; s = 0.88; } else if (kind === 'horn') { osc('sawtooth', -6, 1); osc('sawtooth', 5, 0.8); f.Q.value = 0.8; f.frequency.setValueAtTime(260 + fr * 0.8, t); f.frequency.linearRampToValueAtTime(520 + fr * 3.1, t + Math.min(0.16, dur * 0.5)); f.frequency.linearRampToValueAtTime(380 + fr * 1.5, t + dur); v *= 0.12; a = 0.05; r = 0.14; s = 0.75; } else if (kind === 'fiddle') { osc(this._bow(m), 0, 1); o0(os[0], t, dur > 0.24 ? -45 : -18); f.Q.value = 0.4; f.frequency.setValueAtTime(1500 + fr, t); f.frequency.linearRampToValueAtTime(3000 + fr * 2.4, t + Math.min(0.12, dur * 0.5)); f.frequency.linearRampToValueAtTime(2200 + fr * 1.4, t + dur); v *= 0.155; a = Math.min(0.045, dur * 0.3); r = 0.08; s = 0.86; this.noise(out, t, { dur: Math.min(0.09, dur), vol: vel * 0.035, f: 2300, q: 0.9 }); } else if (kind === 'clarinet') { osc(this.stickWave, 0, 1); o0(os[0], t, dur > 0.3 ? -70 : 0); f.Q.value = 0.3; f.frequency.setValueAtTime(600 + fr, t); f.frequency.linearRampToValueAtTime(1300 + fr * 2.6, t + Math.min(0.16, dur * 0.5)); f.frequency.linearRampToValueAtTime(800 + fr * 1.5, t + dur); v *= 0.17; a = 0.035; r = 0.07; s = 0.84; this.noise(out, t, { dur: Math.min(0.12, dur), vol: vel * 0.012, f: fr * 3, q: 2 }); } else if (kind === 'air') { osc('triangle', -6, 1); osc(this.hollowWave, 6, 0.6); f.frequency.setValueAtTime(320 + fr * 0.8, t); f.frequency.linearRampToValueAtTime(520 + fr * 1.8, t + dur * 0.5); f.frequency.linearRampToValueAtTime(320 + fr * 0.8, t + dur); v *= 0.085; a = Math.min(0.8, dur * 0.35); r = Math.min(1, dur * 0.4); s = 1; } else { osc('sawtooth', -8, 1); osc('sawtooth', 7, 1); osc('sine', 0, 0.9); f.frequency.setValueAtTime(260 + fr * 0.8, t); f.frequency.linearRampToValueAtTime(420 + fr * 1.5, t + dur * 0.5); f.frequency.linearRampToValueAtTime(260 + fr * 0.8, t + dur); v *= 0.05; a = Math.min(0.9, dur * 0.35); r = Math.min(1.1, dur * 0.4); s = 1; }
    const e = t + dur; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.linearRampToValueAtTime(v * s, t + Math.min(dur * 0.7, a + 0.18) + 0.001); g.gain.setValueAtTime(v * s, Math.max(t + a + 0.002, e - r * 0.3)); g.gain.linearRampToValueAtTime(0, e + r); for (const o of os) { o.start(t); o.stop(e + r + 0.02); }
  }
}
/** Throat, for whoever has one: glide contour through a few vowel formants. pts [[sec,hz]...] */
export function voice(k, d, { pts, type = 'sawtooth', dur, vol = 0.3, form = [700, 1200], q = 5, trem, fm, breath = 0, a = 0.02, body = 0.25 }) {
  const c = k.e.ctx, bus = c.createGain(), end = k.t + d + dur; bus.gain.value = 1; k.till(d + dur);
  for (const [i, f] of form.entries()) { const b = c.createBiquadFilter(), g = c.createGain(); b.type = 'bandpass'; b.Q.value = q; b.frequency.value = (Array.isArray(f) ? f[0] : f) * k.p; if (Array.isArray(f)) { b.frequency.setValueAtTime(f[0] * k.p, k.t + d); b.frequency.linearRampToValueAtTime(f[1] * k.p, end); } g.gain.value = [1.5, 1, 0.6, 0.4][i] ?? 0.4; bus.connect(b).connect(g).connect(k.o); }
  if (body) { const l = c.createBiquadFilter(), g = c.createGain(); l.type = 'lowpass'; l.frequency.value = form[0]?.[0] || form[0]; g.gain.value = body; bus.connect(l).connect(g).connect(k.o); }
  k.e.tone(bus, k.t + d, { pts: pts.map(([x, y]) => [x, y * k.p]), dur, type, vol, a, hold: dur * 0.55, trem, fm }); if (breath) k.e.noise(bus, k.t + d, { dur, f: form[0]?.[0] || form[0], q: 0.5, vol: vol * breath * 2, a, hold: dur * 0.4, trem });
}
