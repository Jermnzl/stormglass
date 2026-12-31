// createAudio(G): everything heard in the game. Silent and harmless until unlock(), and on machines with no WebAudio at all.
import { Engine } from './synth.js';
import { PIECES, Player, flatten, partAt } from './music.js';
import { SFX, SFX_IDS, SFX_NAMES, resolveId, pack, gain } from './sfx.js';
import { CRIES, CRY_IDS, CRY_LEVEL } from './cries.js';
import { HERE3, VOICES3 } from './tapersea.js';
import { HERE4 } from './eye.js';
import { HERE5, around5 } from './rime.js';
import { HERE6, around6 } from './everleaf.js';
import { HERE7, around7 } from './downwater.js';
import { HERE8, around8 } from './mint.js';
import { HERE9, around9 } from './applause.js';
import { AIR, airOf, LOOPS, LOOP_IDS, LOOP_FADE, LOOP_VOICES, LOOP_DEMO, loopOf } from './loops.js';

export const MUSIC_IDS = Object.keys(PIECES);
export const AMBIENCE_IDS = ['sea', 'wind', 'rain', 'cave', ...Object.keys(AIR)];
export { SFX_IDS, CRY_IDS, LOOP_IDS, LOOP_DEMO };
const SCENES = { storm: ['rain', 'wind', 'sea'], squall: ['rain', 'wind'], shore: ['sea', 'wind'], seacave: ['cave', 'sea'], drydock: ['dunes', 'rigging'], duststorm: ['dust', 'wind'], cityrain: ['slate', 'canal'], fen: ['reeds'], fennight: ['reeds', 'frogs'], blankroom: ['office'], drain: ['sluice'], asleep: ['snores', 'canal'], lamproom: ['firstlight'], stormwall: ['wall'], rime: ['frozen'], coldstore: ['jars', 'hillsleep'] };
/** ambience('vitrine' | 'tapersea' | 'eye' | 'rime' | 'everleaf' | 'downwater' | 'mint' | 'applause') looks after itself: the air of the place you stand in, and the hour and the weather on top. (zone, weather, night, flags, in the dry) -> beds */
const DESERT = { drydock: ['rigging'], landing: ['sea'], cut: ['canyon'], kiln: ['furnace'], glass: ['lens'] };
const AROUND = {
  isle: (z, w) => (z === 'cave' ? ['cave', 'sea'] : [...(w === 'squall' ? ['rain'] : []), ...(/meadow|shrine|saltlight/.test(z) || w === 'squall' ? ['wind'] : []), ...(/meadow|shrine/.test(z) ? [] : ['sea'])]),
  vitrine: (z, w, night) => [...(z === 'cut' || w === 'squall' ? [] : ['dunes']), ...(DESERT[z] || []), ...(w === 'squall' ? ['dust'] : night && z !== 'kiln' ? ['stars'] : [])],
  tapersea: (z, w, night, f) => (z === 'drain' ? ['sluice'] : z === 'office' ? ['office'] : [...(w === 'clear' ? [] : /reeds|marsh|chapel/.test(z) ? ['pools'] : ['slate']), ...(z === 'candle' ? ['wick'] : z === 'roofs' ? ['chimney', 'farbells'] : /reeds|marsh|chapel/.test(z) ? ['reeds', night ? 'frogs' : 'farbells'] : ['canal', f.wtell ? 'snores' : 'farbells'])]),
  // still air, until the storm has gone to sleep; then you can hear the sea
  eye: (z, w, night, f) => [w === 'squall' ? 'wall' : f.htell ? 'sea' : 'still', ...(/fleet|wreck|landing/.test(z) ? ['fleet'] : /hush/.test(z) ? ['hush'] : /strike|lightning/.test(z) ? ['strikes'] : /paper/.test(z) ? ['paperwood'] : /lamp|first|arena/.test(z) ? ['firstlight'] : []), ...(night ? ['aurorae'] : [])],
  rime: around5,
  everleaf: around6,
  downwater: around7,
  mint: around8,
  applause: around9,
};
/** Voices are made for the region you are in, and the other region's are let go. */
export const SONGS = { isle: ['title', 'town', 'route', 'battle', 'night', 'victory', 'keeper', 'forgot', 'boss'], vitrine: ['vtown', 'vroute', 'battle', 'vnight', 'vkiln', 'victory', 'vkeeper', 'vboss', 'vtell'], tapersea: ['wtown', 'wroof', 'battle', 'wfen', 'woffice', 'victory', 'wdrain', 'wkeeper', 'wboss', 'wtell'], eye: ['hisle', 'hfly', 'battle', 'htown', 'hkeeper', 'victory', 'hsail', 'hboss', 'hboss2', 'htell', 'hend'], rime: ['rtown', 'rwhite', 'battle', 'rnight', 'rpenny', 'victory', 'rkeeper', 'rstore', 'rflight', 'rboss', 'rend', 'rtown2', 'rpenny2'], everleaf: ['ftown', 'froad', 'battle', 'fmarket', 'victory', 'fring', 'fkeeper', 'fclimb', 'fboss', 'ffall', 'fend', 'ftown2'], downwater: ['dtown', 'ddeep', 'battle', 'dcost', 'victory', 'dhold', 'dkeeper', 'dchase', 'dboss', 'dhelp', 'dend', 'dtown2', 'ddeep2'], mint: ['mtown', 'mloose', 'battle', 'mride', 'mcount', 'victory', 'mkeeper', 'mcat', 'mback', 'mboss', 'mno', 'mend', 'mtown2'], applause: ['ktown', 'kran', 'battle', 'kride', 'kroom', 'victory', 'kkeeper', 'kfinal', 'kwell', 'kboss', 'kend', 'ktown2'] };
const KEPT = { vitrine: ['vtown', LOOP_VOICES], tapersea: ['wroof', VOICES3] };   // and the buffers of its loops, once that song is ready
const RESUME = new Set(['town', 'route', 'night', 'vtown', 'vroute', 'vnight', 'vkiln', 'wtown', 'wroof', 'wfen', 'woffice', 'wdrain', 'htown', 'hisle', 'hfly', 'rtown', 'rwhite', 'rpenny', 'rstore', 'rnight', 'rtown2', 'rpenny2', 'ftown', 'ftown2', 'froad', 'fmarket', 'fring', 'dtown', 'dtown2', 'ddeep', 'ddeep2', 'dcost', 'dhold', 'mtown', 'mtown2', 'mloose', 'mride', 'mcount', 'ktown', 'ktown2', 'kran', 'kroom']); // field music picks up where it left off
const FADE = { battle: [0.12, 0.35], keeper: [0.12, 0.4], boss: [0.3, 0.6], victory: [0.05, 0.3], forgot: [2.2, 1.6], title: [1.2, 1.2], vkeeper: [0.12, 0.4], vboss: [0.3, 0.6], vkiln: [1.4, 1.2], vtell: [0.6, 2.4], wkeeper: [0.12, 0.4], wboss: [0.3, 0.6], wdrain: [1.4, 1.2], woffice: [0.9, 1], wtell: [0.5, 2.4], hsail: [1.6, 1.6], hkeeper: [0.12, 0.4], hboss: [0.3, 1], hboss2: [0.8, 0.8], htell: [0.6, 2.4], hend: [0.8, 3], rnight: [2.5, 1.4], rstore: [1.2, 1], rkeeper: [0.12, 0.4], rflight: [0.1, 0.8], rboss: [0.3, 1], rend: [0.05, 3], fring: [1.4, 1.2], fkeeper: [0.12, 0.4], fclimb: [0.1, 0.8], fboss: [0.3, 1], ffall: [0.05, 3], fend: [0.8, 3], ddeep: [1.8, 1.4], ddeep2: [1.8, 1.4], dhold: [1.4, 1.2], dkeeper: [0.12, 0.4], dchase: [0.1, 0.8], dboss: [0.3, 1], dhelp: [0.05, 3], dend: [0.8, 3], mcount: [1.2, 1], mkeeper: [0.12, 0.4], mcat: [0.6, 1.4], mback: [0.1, 0.8], mboss: [0.3, 1], mno: [1.2, 2], kkeeper: [0.12, 0.4], kfinal: [0.4, 0.8], kwell: [0.6, 2.4], kboss: [0.3, 0.6], kend: [1.4, 2], mend: [0.8, 3] };
/** What a piece in stages does when it is asked for again while it is playing: it goes on to the next. */
const STAGES = { vtell: ['verse', 'whole', 'home'], wtell: ['verse', 'whole', 'sleep', 'home'], htell: ['verse', 'whole', 'home'], ffall: ['verse', 'home'], dhelp: ['verse', 'hand', 'home'], mcat: ['show', 'night'], kwell: ['verse', 'whole', 'home'] };
/** Two pieces that begin with nothing, and one that ends with it; they go on when somebody makes a sound. sound: [while you are in, go on to, at once and not at the next bar] */
const CUES = { ffall: { leaf_down: ['S', 'note'], leaves_all: ['SN', 'whole'] }, dhelp: { help_word: ['S', 'note'], help_hand: ['SV', 'hand'], help_all: ['SVM', 'whole'], haul: ['SVM', 'whole'], anchor_out: ['SVMWX', 'out'] }, mno: { no_word: ['R', 'near'], feet_down: ['RYY2', 'stop', true], rung_four: ['RYY2N2', 'small'] }, kwell: { well_done: ['S', 'note'], dog_down: ['SN', 'whole'] } };
/** Where they say nothing, and the air says nothing either. */
const QUIET = { ffall: 'S', dhelp: 'S', mno: 'N2', kwell: 'S' };
/** The song each region's lamp is told, and the sounds that go with it: a line of light, the held breath, the catching, the wave. A song has the flag of its own name. */
const TELLS = { vitrine: ['vtell', 'thread', 'lamp_lead', 'lamp_light', 'lamp_wave'], tapersea: ['wtell', 'wthread', 'wlead', 'wlight', 'shadows'], eye: ['htell', 'thread', 'lamp_lead', 'lamp_light', 'lamp_wave'] };
/** Once the city is asleep nobody plays the waltz in the streets; and when the jars are open, the rhyme has its words and the band its last bar. [flag, part, song] */
const AFTER = { wtown: ['wtell', 'home', 'wtell'], rtown: ['rend', undefined, 'rtown2'], rpenny: ['rend', undefined, 'rpenny2'], ftown: ['ffall', undefined, 'ftown2'], dtown: ['dhelp', undefined, 'dtown2'], ddeep: ['dhelp', undefined, 'ddeep2'], mtown: ['mno', undefined, 'mtown2'], ktown: ['kwell', undefined, 'ktown2'] };
/** Everyday sounds a region has its own word for. */
const HERE = { tapersea: HERE3, eye: HERE4, rime: HERE5, everleaf: HERE6, downwater: HERE7, mint: HERE8, applause: HERE9 };
const LEVEL = { title: 1.05, town: 1.15, route: 1.05, night: 1.25, battle: 0.86, keeper: 0.88, boss: 0.86, victory: 1.0, forgot: 1.25, vtown: 1, vroute: 0.88, vnight: 1.1, vkiln: 0.95, vkeeper: 0.88, vboss: 0.87, vtell: 1, wtown: 1, wroof: 1.05, wfen: 0.96, woffice: 1, wdrain: 1, wkeeper: 0.88, wboss: 0.87, wtell: 1, hsail: 1, htown: 1, hfly: 0.95, hisle: 1.05, hkeeper: 0.88, hboss: 0.84, hboss2: 0.82, htell: 0.95, hend: 0.95, rtown: 1, rtown2: 1, rwhite: 1.05, rpenny: 1, rpenny2: 1, rstore: 1, rnight: 1.1, rkeeper: 0.88, rflight: 0.88, rboss: 0.85, rend: 0.95, ftown: 1, ftown2: 1, froad: 1, fmarket: 1, fring: 1, fkeeper: 0.88, fclimb: 0.88, fboss: 0.85, ffall: 0.95, fend: 0.95, dtown: 1.1, dtown2: 1.05, ddeep: 1.25, ddeep2: 1.1, dcost: 0.95, dhold: 1.15, dkeeper: 0.82, dchase: 0.8, dboss: 0.83, dhelp: 0.95, dend: 0.95, mtown: 0.9, mtown2: 0.9, mloose: 1, mride: 1, mcount: 0.95, mkeeper: 0.85, mcat: 1, mback: 0.82, mboss: 0.84, mno: 1, mend: 0.95, ktown: 0.88, ktown2: 0.88, kran: 1, kride: 0.88, kroom: 1, kkeeper: 0.84, kfinal: 0.84, kwell: 1, kboss: 0.82, kend: 0.95 };
const AHEAD = 0.35, UI = /^ui_|^text|^tap$|^back$|^open$|^close$|^save$|^voice|^xp$|^levelup|^salt$/;

/** Looping weather beds; each returns { out, tick(t) , stop() }. */
const due = (c, every, until) => { for (const q of every) { let n = 0; if (q.next < c.currentTime - 1) q.next = c.currentTime; while (q.next < until && n++ < 12) { q.fn(Math.max(q.next, c.currentTime + 0.01)); q.next += q.gap[0] + Math.random() * (q.gap[1] - q.gap[0]); } } };
function bed(e, id) {
  if (AIR[id]) { const out = e.G(0, e.amb), { k, every, more } = airOf(e, id, out); return { id, out, tick(until) { due(e.ctx, every, until); more?.(until, e.ctx.currentTime); }, stop: k.stop }; }
  const c = e.ctx, out = e.G(0, e.amb), src = [], every = [];
  const noise = (type, f, q, v, lfo = []) => { const s = c.createBufferSource(), l = c.createBiquadFilter(), g = e.G(v); s.buffer = e.white; s.loop = true; s.playbackRate.value = 0.93 + Math.random() * 0.14; l.type = type; l.frequency.value = f; l.Q.value = q; s.connect(l).connect(g).connect(out); s.start(0, Math.random() * 2); src.push(s); for (const [hz, amt, what] of lfo) { const o = c.createOscillator(), d = e.G(amt); o.frequency.value = hz; o.connect(d).connect(what === 'f' ? l.frequency : g.gain); o.start(); src.push(o); } return g; };
  const now = (gap, fn) => every.push({ next: c.currentTime + Math.random() * gap[1], gap, fn });
  if (id === 'sea') { noise('lowpass', 420, 0.3, 0.3, [[0.085, 0.17], [0.085, 190, 'f']]); noise('bandpass', 1300, 0.5, 0.07, [[0.11, 0.055], [0.031, 0.02]]); noise('highpass', 3800, 0.4, 0.012, [[0.085, 0.011]]); now([9, 26], (t) => { const p = 0.86 + Math.random() * 0.3, n = 2 + Math.floor(Math.random() * 3); for (let i = 0; i < n; i++) e.tone(out, t + i * 0.34, { pts: [[0, 980 * p], [0.07, 1330 * p], [0.28, 820 * p]], dur: 0.3, type: 'triangle', vol: 0.028, a: 0.03 }); }); } else if (id === 'wind') { noise('bandpass', 380, 1.3, 0.34, [[0.07, 0.17], [0.113, 170, 'f']]); noise('bandpass', 1050, 7, 0.09, [[0.053, 0.075], [0.089, 420, 'f']]); noise('lowpass', 160, 0.4, 0.3, [[0.041, 0.14]]); } else if (id === 'rain') { noise('highpass', 2300, 0.3, 0.1, [[0.09, 0.025]]); noise('bandpass', 850, 0.4, 0.1, [[0.13, 0.03]]); now([0.03, 0.16], (t) => e.tone(out, t, { f: 1500 + Math.random() * 2600, f2: 900, dur: 0.025, vol: 0.02 * Math.random() })); } else if (id === 'cave') { noise('lowpass', 140, 2, 0.42, [[0.05, 0.16]]); const h = c.createOscillator(), g = e.G(0.035, out); h.frequency.value = 55; h.connect(g); h.start(); src.push(h); now([0.7, 3.6], (t) => { const f = 900 + Math.random() * 1300; for (let i = 0; i < 3; i++) e.tone(out, t + i * 0.24, { f: f * 0.8, f2: f * 1.35, dur: 0.07, vol: 0.09 * 0.45 ** i }); }); }
  return { id, out, tick: (until) => due(c, every, until), stop() { for (const s of src) { try { s.stop(); } catch { /* already stopped */ } } out.disconnect(); } };
}

export function createAudio(G = {}) {
  let e = null, dead = false, work = null, cur = null, wantMusic = null, wantAmb = new Set(), timer = null, unlocked = false, lastPrune = 0;
  const old = [], beds = new Map(), loops = new Map(), left = {}, vol = { master: 1, music: 0.8, sfx: 0.9, ambience: 0.7 }, last = new Map(); let still = false, creaked = 0, swung = 0, live = 0, made = null, wantPart = null, alive = false, looked = 0, veil = null, said = -999;
  const tale = { n: 0, at: -9, due: 0, wave: 0, lit: -99, told: false };
  const AC = typeof window !== 'undefined' ? window.AudioContext || window.webkitAudioContext : null;
  const safe = (fn) => { try { return fn(); } catch (err) { if (G.debugAudio) console.log('audio', err); return undefined; } };
  const ready = () => !!e && !dead;
  const applyVol = () => { if (!ready()) return; const t = e.ctx.currentTime; for (const [k, n] of [['master', e.master], ['music', e.music], ['sfx', e.sfx], ['sfx', e.ui], ['ambience', e.amb]]) n.gain.setTargetAtTime(vol[k] * vol[k], t, 0.04); };

  function pump() {
    if (!ready() || e.ctx.state === 'closed') return; const t = e.ctx.currentTime, until = t + (typeof document !== 'undefined' && document.hidden ? 1.4 : AHEAD);
    cur?.pump(until); if (t - lastPrune > 0.5) { lastPrune = t; for (let i = old.length - 1; i >= 0; i--) if (old[i].dead) { old[i].free(); old.splice(i, 1); } for (const [k, b] of beds) if (b.off && t > b.off) { b.stop(); beds.delete(k); } } for (const p of old) p.pump(until); for (const b of beds.values()) if (!b.off) b.tick(until);
    for (const [id, l] of loops) { if (!l.off && !l.hold && t - l.seen > 0.34) hush(id, l); if (l.off && t > l.off) { l.k.stop(); l.free(); loops.delete(id); } else l.tick?.(until, t); } if (alive && t - looked > 1) { looked = t; around(); }
    if (tale.due && t > tale.due) light(t, true); if (tale.wave && t > tale.wave) { tale.wave = 0; api.sfx(tell()[4]); }
  }
  const region = () => (SONGS[G.state?.region] ? G.state.region : 'isle'), tell = () => TELLS[region()] || TELLS.vitrine, tideIn = () => !!G.state?.flags?.vend;
  /** Every voice the interface, the music and a battle will ask for, in about the order they will. A gap (null) is a frame's rest. */
  function* wanted(place) {
    yield e._white(); yield e._skin('R'); for (const m of [81, 74, 69, 86, 76]) yield e._string(m, 0.5);
    const seen = new Set(); for (const id of SONGS[place]) { yield null; for (const q of flatten(id, tideIn()).ev) { const k = q.inst + q.m + (q.o || ''); if (seen.has(k)) continue; seen.add(k); if (q.inst === 'bell') yield e._metal(q.m); else if (q.inst === 'glass') yield e._metal(q.m, 'glass', 2.4); else if (q.inst === 'drum') yield e._skin(q.m); else if (q.inst === 'pluck') yield e._string(q.m, q.o || 0.5); else if (q.inst === 'bass') yield e._string(q.m, 0.3); else if (q.inst === 'plank') yield e._plank(q.m); else if (q.inst === 'hammer') yield e._struck(q.m); else if (q.inst === 'wax') yield e._metal(q.m, 'wax', 0.9); } if (KEPT[place]?.[0] === id) yield* KEPT[place][1]; if (id === 'battle') for (let m = 50; m <= 90; m += 5) { yield e._metal(m); if (m >= 60) yield e._metal(m, 'glass', 2.4); } }
  }
  function* prepare(place) { const names = new Set(['dT', 'dS', 'dC', 'dA', 'dH', 'dK']); function* noted() { for (const r of wanted(place)) { if (r) names.add(r[0]); yield r; } } yield* e.soon(noted()); e.keep(names); }
  function startMusic(id, part) {
    if (AFTER[id] && G.state?.flags?.[AFTER[id][0]]) { [, part, id] = AFTER[id]; if (cur?.id === id) return; }
    if (tale.due && id === tell()[0]) return;   // the lamp is holding its breath: the song comes in with the light
    const tide = tideIn() && !!PIECES[id]?.dry, st = STAGES[id]; if (cur?.id === id && cur.tide === tide) { if (hushed()) { if (part && part !== 'verse') cur.cue(part); return; } if (st && !part) { if (tale.n || e.ctx.currentTime - tale.lit < 6) return; part = st[cur.stage = Math.min(cur.stage + 1, st.length - 1)]; if (partAt(id, part, tide) <= cur.position) return; } if (part) cur.cue(part); return; }   // while it is being told only the light moves it on, and it never goes back
    if (st && !part) part = G.state?.flags?.[id] ? 'home' : id === 'dhelp' && e.ctx.currentTime - said < 150 ? 'hand' : 'verse'; /* once she has said it, there is no more waiting */ const [fin, fout] = FADE[id] || [0.9, 0.9]; if (cur) { if (RESUME.has(cur.id)) left[cur.id] = cur.position; cur.stop(id ? fout : 1.4); old.push(cur); cur = null; }
    if (id && PIECES[id]) { const back = (part && partAt(id, part, tide)) || (RESUME.has(id) && left[id] ? left[id] % flatten(id, tide).len : 0); cur = new Player(e, id, { at: back, tide, fade: fin, vol: LEVEL[id] || 1 }); cur.stage = Math.max(0, st ? st.indexOf(part) : 0); pump(); }
  }
  function syncAmb() { const t = e.ctx.currentTime; for (const id of AMBIENCE_IDS) { const on = wantAmb.has(id); let b = beds.get(id); if (on && !b) beds.set(id, b = bed(e, id)); if (!b) continue; if (on === !b.off && b.on) continue; b.on = on; b.off = on ? 0 : t + 2.2; b.out.gain.cancelScheduledValues(t); b.out.gain.setValueAtTime(b.out.gain.value, t); b.out.gain.linearRampToValueAtTime(on ? 1 : 0, t + (on ? 2.2 : 1.6)); } }

  /** From the camera to a place: left or right, and how much of it gets here. */
  function hear(pos) { if (!pos || !G.camera?.matrixWorld) return [0, 1]; const m = G.camera.matrixWorld.elements, dx = pos.x - m[12], dy = (pos.y || 0) - m[13], dz = pos.z - m[14], d = Math.hypot(dx, dy, dz) || 1; return [Math.max(-0.85, Math.min(0.85, (dx * m[0] + dy * m[1] + dz * m[2]) / d)) * Math.min(1, d / 5), Math.min(1, 9 / (9 + Math.max(0, d - 7) * 1.3)) * (d > 70 ? 0 : 1)]; }
  /** Output for one effect: optional panning and distance from the camera, plus a touch of room. done(secs) says when the last of it will have died away, and everything is unplugged then. */
  function place(pos, v, wet, ui) {
    const c = e.ctx, [pan, near] = hear(pos), g = e.G(v * near, null); let n = g; if (pan && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = pan; g.connect(p); n = p; } n.connect(ui ? e.ui : e.sfx); const w = e.G(wet * vol.sfx, null); n.connect(w).connect(ui ? e.revIn : veil?.rev || e.revIn);
    live++; const end = () => { live--; n.disconnect(); w.disconnect(); g.disconnect(); }; return { g, done(secs) { const s = c.createConstantSource?.(); if (!s) { setTimeout(end, secs * 1000); return; } s.offset.value = 0; s.connect(g); s.onended = end; s.start(); s.stop(c.currentTime + secs); } };
  }
  const play = (fn, pos, v, wet, pitch, n, late = 0, ui) => { const o = place(pos, v, wet, ui), k = pack(e, o.g, e.ctx.currentTime + 0.004 + late, pitch, n); try { fn(k); } finally { o.done(k.end + 0.12 + late); } };
  /** In the water whatever is not music comes through a wall of water: the sounds, the air, and their echo. The interface and the voices of a talk are on this side of the glass. */
  function muffle() {
    const f = G.world?.deep && !G.player?.deep?.dry ? (G.battles?.active ? 5200 : 3200) : 19000; if (veil ? veil.f === f : f > 9000) return; const c = e.ctx, thin = (to) => { const l = c.createBiquadFilter(); l.type = 'lowpass'; l.Q.value = 0.2; l.frequency.value = 19000; l.connect(to); return l; };
    if (!veil) { veil = { sfx: thin(e.master), amb: thin(e.master), rev: thin(e.revIn) }; for (const k of ['sfx', 'amb']) { e[k].disconnect(); e[k].connect(veil[k]); } } veil.f = f; for (const k of ['sfx', 'amb', 'rev']) veil[k].frequency.setTargetAtTime(f, c.currentTime, 0.1);
  }
  function hush(id, l) { const t = e.ctx.currentTime, s = LOOP_FADE[id][1]; l.off = t + s + 0.1; const g = l.out.gain; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(0, t + s); }
  function sustain(id, q) {
    let l = loops.get(id); const c = e.ctx, t = c.currentTime; if (!q) { if (l && !l.off) hush(id, l); return; }
    if (!l) { const [, , wet] = LOOP_FADE[id], out = e.G(0, null), p = c.createStereoPanner?.() || null, w = e.G(wet, veil?.rev || e.revIn); let n = out; if (p) { out.connect(p); n = p; } n.connect(e.sfx); n.connect(w); loops.set(id, l = { ...loopOf(e, id, out), out, p, at: -1, off: 1, near: 1, free() { n.disconnect(); w.disconnect(); } }); }
    if (l.off) { l.off = 0; const g = l.out.gain; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime((q.vol ?? 1) * l.near, t + LOOP_FADE[id][0]); } l.seen = t; l.hold = !!q.hold; if (t - l.at < 0.04) return; l.at = t; l.set(q, t);
    if (q.pos) { const [pan, near] = hear(q.pos); l.p?.pan.setTargetAtTime(pan, t, 0.1); if (Math.abs(near - l.near) > 0.01) { l.near = near; l.out.gain.setTargetAtTime((q.vol ?? 1) * near, t, 0.15); } }
  }
  /** The first leaf is on its way down, or Juno is out of arms: no music, and no air either. */
  const hushed = () => !!cur && !!QUIET[cur.id]?.includes(cur.where);
  function around() { const s = G.state || {}, p = G.player?.pos, z = p && G.world?.zones?.find((q) => q.contains(p.x, p.z, p.y))?.id, l = hushed() ? [] : (AROUND[region()]?.(z || '', s.weather || 'clear', s.time < 5.5 || s.time > 19.5, s.flags || {}, !!G.player?.deep?.dry) || []).filter((x) => !(still && x === 'nibbling')); if (l.length !== wantAmb.size || l.some((x) => !wantAmb.has(x))) { wantAmb = new Set(l); syncAmb(); } }

  /** The telling. Five lines of light go up round the dead lamp (js/vfx/tale.js says when). The first four write out the eleven notes of the song between them, the fifth is a held breath, and the lamp catches on the twelfth. */
  function line(i, told) { const t = e.ctx.currentTime; if (t - tale.at > 240) tale.n = 0; if (t - tale.lit < 8 || (t - tale.at < 1 && tale.told !== !!told && tale.n > (i ?? 0))) return; i ??= tale.n; tale.n = i + 1; tale.at = t; tale.told = !!told; play(SFX[tell()[1]], null, told ? 0.6 : 0.75, 0.5, 1, Math.min(i, 4)); }
  function breath() { const t = e.ctx.currentTime; tale.due = t + 4.7; play(SFX[tell()[2]], null, 0.9, 0.4, 1); if (cur?.id === tell()[0]) { cur.stop(2.8); old.push(cur); cur = null; } }
  function light(t, alone) { if (t - tale.lit < 8) { play(SFX.flame, null, 0.7, 0.3, 1); return; } tale.lit = t; tale.due = tale.n = 0; tale.at = -999; tale.wave = alone ? t + 1.75 : 0; play(SFX[tell()[3]], null, 1, 0.4, 1); if (wantMusic === tell()[0]) { if (cur) { cur.stop(0.5); old.push(cur); cur = null; } startMusic(wantMusic, 'whole'); } }
  const told = (q) => { if (!ready() || e.ctx.state !== 'running') return; safe(() => { if (q.at === 'verse') line(q.i, true); else if (q.at === 'catch') light(e.ctx.currentTime); else if (q.at === 'wave') { tale.wave = 0; api.sfx(tell()[4]); } }); };
  /** The fen goes up or down as the wheel turns, and what floats on it knocks. */
  const water = (q) => { if (ready() && e.ctx.state === 'running') safe(() => { play(SFX[q.to ? 'water_up' : 'water_down'], null, 0.8, 0.28, 1, 0, 0.3); }); };
  /** Lightning (js/world/atmos.js and the skies like it say when), and a while later its thunder: less of it than there is lightning, and none where nobody would hear it. The Eye has its own, in the air. */
  let rolled = 0; const thunder = ({ near }) => {
    if (!ready() || e.ctx.state !== 'running' || !wantAmb.size || hushed() || G.battles?.active || region() === 'eye' || (region() === 'tapersea' && G.state?.flags?.wtell)) return; const t = e.ctx.currentTime, p = G.player?.pos, z = p && G.world?.zones?.find((q) => q.contains(p.x, p.z, p.y))?.id; if (t < rolled || /^(cave|office|drain)$/.test(z || '')) return;
    rolled = t + (near ? 7 : 24) + Math.random() * 8; safe(() => play(SFX[near ? 'thunder' : 'thunder_far'], null, near ? 0.3 : 0.55, 0.3, near ? 0.8 : 1, 0, near ? 0.4 + Math.random() : 2.2 + Math.random() * 1.5));
  };
  G.bus?.on?.('tale', told); G.bus?.on?.('water', water); G.bus?.on?.('world:lightning', thunder);
  /** The board under your feet, the wire over your head, the vine, the open cloak and the kite need nobody to call for them. */
  const follow = () => { const p = G.player, b = p?.board, w = p?.wire, q = p?.kite, V = p?.vines, now = e.ctx.currentTime; if (V?.on) { const s = V.speed || 0; sustain('vine', { speed: s }); swung = Math.max(swung, s); if (s < swung * 0.35 && swung > 6 && now - creaked > 1.2) { creaked = now; swung = 0; api.sfx('vine_creak', { vol: 0.7 }); } } else swung = 0; const on = b?.sledge || G.world?.sledge ? 'sledge' : 'board'; if (p?.gliding && !q?.on && !p.locked) sustain('kite', { speed: 8, lift: -0.2 }); if (p?.deep?.on) sustain('flow', { speed: p.deep.speed || 0 }); if (q?.on && !p.locked) sustain('kite', { speed: q.speed ?? 10, lift: q.lift, turn: q.turn }); if (w?.on && !p.locked) sustain('wire', { speed: w.speed ?? 6, brake: w.brake }); if (b?.on && !p.locked && !p.gliding && b.speed > 0.4) sustain(on, { speed: b.speed, turn: b.lean, air: b.air, slick: b.slick }); };

  const api = {
    get ready() { return ready() && e.ctx.state === 'running'; }, get current() { return wantMusic; }, ids: { music: MUSIC_IDS, sfx: SFX_NAMES, ambience: AMBIENCE_IDS, cries: CRY_IDS, loops: LOOP_IDS },
    /** Call inside a tap, click or key handler. Safe to call many times. */
    unlock() {
      if (dead) return; if (!AC) { dead = true; return; }
      safe(() => {
        if (!e) { let c; try { c = new AC({ latencyHint: matchMedia('(pointer: coarse)').matches ? 0.06 : 'interactive' }); /* a phone that is busy needs a moment in hand, or the sound breaks up */ } catch { c = new AC(); } e = new Engine(c, { reverb: G.quality === 'low' ? 1.1 : 1.9, later: true }); e.ui = e.G(1, e.master); work = prepare(made = region()); applyVol(); }
        if (e.ctx.state !== 'running') e.ctx.resume?.()?.catch?.(() => {});
        if (unlocked) return; unlocked = true; timer = setInterval(() => safe(pump), 80); // the audio clock schedules notes; this only keeps the queue topped up
        document.addEventListener('visibilitychange', api._vis); syncAmb(); if (wantMusic) startMusic(wantMusic, wantPart);
      });
    },
    _vis: () => safe(() => { if (!e) return; if (document.hidden) e.ctx.suspend?.()?.catch?.(() => {}); else e.ctx.resume?.()?.catch?.(() => {}); }),
    /** Crossfade to a piece, or to silence with null. Remembered if called before unlock(). part: begin there ('dark' | 'verse' | 'whole' | 'home' in vtell). */
    music(id, { part } = {}) { wantMusic = id && PIECES[id] ? id : null; wantPart = part; if (ready()) safe(() => startMusic(wantMusic, part)); },
    /** Move the piece that is playing on to another part at its next bar line, with no break. */
    cue(part) { wantPart = part; return !!(ready() && safe(() => cur?.cue(part))); },
    /** opts: pos {x,y,z}, pitch (multiplier), vol, n (which one of a row: hoops, gates, mirrors climb a scale) */
    sfx(id, { pos, pitch = 1, vol: v = 1, n = 0 } = {}) {
      id = resolveId(id); id = HERE[region()]?.[id] || id; if (!ready() || !id || e.ctx.state !== 'running') return; const [, thread, , lit] = tell(); if (id === 'thread' || id === thread) { safe(() => line(n || undefined)); return; } if (id === 'lamp_catch' && tale.n) { safe(breath); return; } if (id === lit && region() !== 'vitrine') { safe(() => light(e.ctx.currentTime)); return; } if (live > 26 || (id === 'rail_clack' && cur?.id === 'mno')) return;
      if (id === 'help_word') said = e.ctx.currentTime; const on = CUES[cur?.id]?.[id]; if (on?.[0].includes(cur.where)) { safe(() => { if (on[2]) { const was = cur; was.stop(0.12); old.push(was); cur = new Player(e, was.id, { at: partAt(was.id, on[1]), fade: 0.02, vol: LEVEL[was.id] || 1 }); } else cur.cue(on[1]); }); looked = -9; } else if (id === 'chew_stop') { still = true; looked = -9; } else if (id === 'step_moss' && G.state.flags?.ffall) id = 'step_leaves';   // it touches the ground, and the music goes on from there; after that the ground is all leaves
      if (id === 'jump' && G.player?.board?.on) id = 'hop'; else if (id === 'step_stone' && G.world?.glassAt && G.player && G.world.glassAt(G.player.pos.x, G.player.pos.z) < 0) id = 'step_glass'; if ((id === 'hoop' || id === 'wire_ring' || id === 'air_ring') && !n && pitch > 1) { n = Math.round((pitch - 1) / 0.07); pitch = 1; }   // hoops climb a scale, not a ruler
      const t = e.ctx.currentTime; if (t - (last.get(id) ?? -9) < (/^(shadows|city_yawn)$/.test(id) ? 3 : 0.03)) return; last.set(id, t);
      safe(() => play(SFX[id], pos, v * gain(id), /^step|^ui_|^tap|^back|^text|^voice/.test(id) ? 0.06 : 0.28, pitch * (/^step|^hit|^land|^hop|^board_land|^bark|^crate/.test(id) ? 0.95 + Math.random() * 0.1 : 1), n, 0, UI.test(id)));
    },
    cry(omen, { pos, pitch = 1, vol: v = 1 } = {}) { if (!ready() || !CRIES[omen] || e.ctx.state !== 'running') return; safe(() => play(CRIES[omen], pos, v * 0.95 * (CRY_LEVEL[omen] || 1), 0.34, pitch)); },
    /** Sounds that last. 'board' {speed (m/s), turn -1..1, air, slick} | 'beam' {n mirrors reached} | 'caravan' {near 0..1} | 'dust' {near 0..1} | 'lamp' {life 0..1} | 'wire' {speed, brake 0..1} | 'wheel' {speed 0..1} | 'candle' {life 0..1} | 'shadows' {n 0..1} | 'kite' {speed, lift -1..1, turn} | 'windroad' {near 0..1, speed} | 'upfall' {near 0..1} | 'skate' {speed, edge 0..1, brake 0..1} | 'sledge' {speed, turn, air} | 'snowslide' {near 0..1} | 'whispers' {near 0..1} | 'jar' {who 0..5} | 'hillbreath' {near 0..1, up 0..1} | those of the Everleaf, in the head of everleaf.js; all take pos and vol.
     *  Call it every frame while it lasts: a third of a second after the last call it fades by itself. With hold: true one call keeps it going until loop(id, null). loop(null) stops them all. */
    loop(id, q) { if (!ready() || (id === 'train' && q && cur?.id === 'mno')) return; if (!id) { safe(() => { for (const k of loops.keys()) sustain(k, null); }); return; } if (LOOPS[id] && (q ? e.ctx.state === 'running' : true)) safe(() => sustain(id, q)); },
    /** kind: master | music | sfx | ambience, v 0..1 */
    setVolume(kind, v) { if (kind === 'amb') kind = 'ambience'; if (!(kind in vol)) return; vol[kind] = Math.max(0, Math.min(1, +v || 0)); if (kind === 'sfx') vol.ambience = vol.sfx * 0.875; safe(applyVol); },      // the wind and the sea have no slider of their own: they go with the sounds, down to nothing
    getVolume: (kind) => vol[kind],
    /** 'sea' | 'wind' | 'rain' | 'cave' | null, several joined with '+', or a scene: storm squall shore seacave drydock duststorm cityrain fen fennight blankroom drain asleep lamproom stormwall coldstore. 'vitrine', 'tapersea', 'eye' and 'rime' follow you about by themselves: place, hour and weather */
    ambience(id) { alive = !!AROUND[id] || (id === 'wind' && !!AROUND[region()]); looked = -9; if (alive) { if (ready()) safe(around); return; } if (id === 'squall' && region() === 'vitrine') id = 'duststorm'; wantAmb = new Set(String(id || '').split('+').flatMap((x) => SCENES[x] || x).filter((x) => AMBIENCE_IDS.includes(x))); if (ready()) safe(syncAmb); },
    /** Call from the main loop, once a frame: tighter scheduling, and a millisecond's work on the voices that will be wanted next. */
    update() { if (!unlocked) return; safe(pump); if (ready() && e.ctx.state === 'running') { safe(follow); safe(muffle); } if (e && made !== region()) { made = region(); work = prepare(made); } if (work && safe(() => work.next().done) !== false) work = null; },
    /** For the tests. */
    get _engine() { return e; }, _loops: loops, _beds: () => [...beds].filter(([, b]) => !b.off).map(([id]) => id), _live: () => live, _rate: () => loops.get('board')?.k.src[1].playbackRate.value, _veil: () => veil?.f, _now: () => cur && { id: cur.id, sec: cur.where },
    dispose() { clearInterval(timer); G.bus?.off?.('world:lightning', thunder);G.bus?.off?.('tale', told); G.bus?.off?.('water', water); if (typeof document !== 'undefined') document.removeEventListener('visibilitychange', api._vis); safe(() => e?.ctx.close?.()); e = null; dead = true; },
  };
  return api;
}

/** Offline bounce for tests: kind 'music' | 'sfx' | 'cry' | 'ambience' | 'loop'. Resolves to an AudioBuffer. */
export async function bounce(kind, id, secs = 12, { at = 0, rate = 32000, solo, part, tide, n = 0 } = {}) {
  const c = new OfflineAudioContext(2, Math.ceil(secs * rate), rate), e = new Engine(c); e.music.gain.value = 0.64; e.sfx.gain.value = 0.81; e.amb.gain.value = 0.49;
  if (kind === 'music') { if (part) at += partAt(id, part, tide) || 0; const p = new Player(e, id, { at, tide, start: 0, fade: 0.05, vol: LEVEL[id] || 1 }); if (solo) { p.flat = { ...p.flat, ev: p.flat.ev.filter((q) => q.inst === solo) }; p.i = Math.max(0, p.flat.ev.findIndex((q) => q.t >= at)); } p.pump(secs); } else if (kind === 'ambience') { const b = bed(e, id); b.out.gain.value = 1; b.tick(secs); } else if (kind === 'loop') { const o = e.G(1, e.sfx), l = loopOf(e, id, o); o.connect(e.G(LOOP_FADE[id][2], e.revIn)); for (let t = 0; t < secs; t += 0.05) { l.set(LOOP_DEMO[id](t / secs), t); l.tick?.(t + 0.05, t); } } else { const o = e.G(kind === 'sfx' ? gain(id) : CRY_LEVEL[id] || 1, e.sfx), w = e.G(0.28, e.revIn); o.connect(w); (kind === 'cry' ? CRIES : SFX)[id](pack(e, o, 0.01, 1, n)); }
  return c.startRendering();
}
