// The lamp catches on a story. Lines of handwriting wind themselves round the dead lamp, one thread after another; the light holds its breath;
// it catches, blue-green; and the words come down to the ground and go out over the desert as one slow wave, the twelfth one, the small one that brings people home.
//
//   await G.vfx.telltale(lampPos)                                      all of it, about 14 seconds, plays by itself
//   const t = G.vfx.telltale(lampPos, { from, hold: true })            from = the mouth of whoever tells it (Vector3)
//   t.verse()  or  t.verse('other words')                              after each thing said: the next line writes itself round the lamp
//   t.go()                                                             the held breath, the catching, the wave (with no words of your own said, the rest of the legend first)
//   await t                                                            the wave is far out; what is left of it goes on by itself
// options: lines [strings], size (1 = a lens nine metres across), reach (how far the wave goes), dark (0..1, how far the picture dims while it is told),
//   look (what another land makes of it: NIGHTCOAT in tapersea.js; its colours, its dust, and a cloth that lies down over everything instead of the wave), stay (seconds the cloth lies there; done.lift() takes it off sooner),
//   onCatch() the instant it catches: light the lamp of the world here; onWave() the wave leaves: look out over the desert now
import * as THREE from 'three';
import { clamp, lerp, eOut, eIn, eIO, eBack } from './stage.js';
import { SHAPE as S } from './textures.js';
import { PREMULT } from './shaders.js';

const V3 = THREE.Vector3, ROWS = 12, SEG = 64, NA = 160, TA = 128, TR = 72, PI2 = Math.PI * 2, win = (t, a, b) => clamp((t - a) / (b - a));
/** The words stand SHADE metres out from the light, the first of them TOP metres below it, LEAD metres from line to line; WIDE metres of text fill one row of the sheet. */
const SHADE = 7, TOP = 3, LEAD = 1.62, TALL = .56, SHEET = [2048, 1024], WIDE = TALL * 2 * SHEET[0] * ROWS / SHEET[1];
/** What the stones on Gannet's Rest said, and what only one person remembers. */
export const LULL = ['It has no teeth and no thunder.', 'Eleven waves belong to the sea. The twelfth is the Lull’s.', 'One winter a storm came into the harbour and stayed.', 'The Lull held its breath for three nights, and the storm went quiet.', 'When it is quiet, say who made it quiet.'];

// ---- the words: strips bent round the lamp like the shade of a lamp, later laid round the foot of the tower and carried off by the wave.
// uLine = distance out, height, azimuth, metres long; uShow = written so far, afterglow, azimuth on the wave, how far it has come down; uRow = its row on the sheet, how large, how much of the row it fills
const WORD_V = `
attribute vec3 aL; uniform vec3 uAt; uniform vec4 uLine[${ROWS}], uShow[${ROWS}]; uniform vec3 uRow[${ROWS}]; uniform float uT, uR, uSize, uCrest, uCalm, uRmax, uLean, uFlip, uGrow; uniform sampler2D uLand; varying vec4 vW; varying vec3 vR; varying float vN;
void main(){ int i = int(aL.x + .5); vec4 L = uLine[i], O = uShow[i]; vec3 B = uRow[i]; float f = O.w, u = aL.y, s = aL.z, grow = mix(1., uGrow, f), tall = ${TALL.toFixed(2)} * uSize * B.y * grow, R = mix(L.x, uR, f), span = L.w * grow / R, a = mix(L.z, O.z, f) + (u - .5) * span * mix(1., uFlip, step(.5, f));
  float swell = sin(a * 3. - uT * 1.1 + L.y * .9) * .15 * uSize * uCalm * (1. - f); vec3 o = vec3(sin(a), 0., cos(a)); float land = textureLod(uLand, vec2(a / 6.2831853, R / uRmax), 0.).r, y = mix(uAt.y + L.y + swell, land + uCrest + tall * 1.15, f);
  vec3 p = vec3(uAt.x + o.x * R, y + s * tall, uAt.z + o.z * R) + o * s * tall * mix(uLean, -.25, f); vW = vec4(u, s, O.x, O.y); vR = vec3(B.x, B.z, dot(normalize(vec3(cameraPosition.x - p.x, 0., cameraPosition.z - p.z)), o) * mix(1., uFlip, f)); vN = smoothstep(2., 6.5, distance(cameraPosition, p)); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`;
const WORD_F = `
precision highp float; uniform sampler2D uWords; uniform float uA, uHush; uniform vec3 uC1, uC2, uC3; varying vec4 vW; varying vec3 vR; varying float vN;
void main(){ float u = vW.x, head = vW.z, after = vW.w; if (u > head + .004 || head <= 0.) discard; vec4 m = texture2D(uWords, vec2(u * vR.y, 1. - (vR.x + .5 - vW.y * .5) / ${ROWS}.));
  float lit = 1. - clamp((head - u) * 6., 0., 1.), k = smoothstep(.34, .62, m.r), halo = smoothstep(.03, .7, m.g); vec3 col = mix(uC1, uC2, clamp(lit + after + .18, 0., 1.)); col = mix(col, uC1 * .5, uHush * .85); float a = max(k, halo * (.24 + .5 * lit + .4 * after) * (1. - uHush * .7));
  float tip = smoothstep(.014, .0, abs(u - head)) * step(head, .999) * (1. - abs(vW.y)); col = mix(col, vec3(1.), tip); a = max(a, tip); a *= uA * vN * mix(.22, 1., smoothstep(-.25, .3, vR.z)) * smoothstep(0., .02, u) * smoothstep(1., .98, u); if (a < .01) discard; gl_FragColor = vec4(col, 1.);
  #include <colorspace_fragment>
  gl_FragColor = vec4(gl_FragColor.rgb * a, a * (1. - mix(.75, .3, k))); }`;

// ---- the wave: a ring of water-light that follows the land. aW = angle, metres before (+) or behind (-) the crest, height there 0..1
const WAVE_V = `
attribute vec3 aW; uniform vec3 uAt; uniform float uR, uCrest, uRmax, uWide, uT; uniform sampler2D uLand; varying vec4 vP; varying float vD;
void main(){ float a = aW.x, d = aW.y * uWide, R = max(uR + d, .5); float land = textureLod(uLand, vec2(a / 6.2831853, clamp(R / uRmax, 0., 1.)), 0.).r; float lap = sin(a * 24. + uT * .7) * .06 + sin(a * 61. - uT * 1.1) * .03; vec3 p = vec3(uAt.x + sin(a) * R, land + aW.z * uCrest * (1. + lap * 3.) + .10 + .0016 * R, uAt.z + cos(a) * R);
  vP = vec4(a * uR, aW.y, aW.z, uR); vec4 v = viewMatrix * vec4(p, 1.); vD = -v.z; gl_Position = projectionMatrix * v; gl_Position.z -= .0006 * gl_Position.w; }`;
const WAVE_F = `
precision highp float; uniform sampler2D uNoise; uniform float uT, uA; uniform vec3 uC1, uC2, uC3; varying vec4 vP; varying float vD;
float st(float e, float x){ float w = fwidth(x) * .75 + 1e-5; return smoothstep(e - w, e + w, x); }
void main(){ float s = vP.x, d = vP.y, h = vP.z, soft = clamp(vD / 160., 0., 1.); vec4 n = textureLod(uNoise, vec2(s * .021, d * .05 - uT * .05), 0.), m = textureLod(uNoise, vec2(s * .075 + .3, d * .16 + uT * .04), 0.); float e = d + (n.r - .5) * 1.5 + (m.a - .5) * .5;
  float front = smoothstep(2.1, .2, d), back = 1. - smoothstep(0., 30., -d); vec3 col = mix(uC3, uC1, st(.42, h * .8 + n.b * .3)); float a = front * (d > 0. ? .82 : mix(.74, .0, pow(1. - back, .55)));
  float foam = (1. - st(.34, abs(e - .1))) + (1. - st(.11, abs(e + 1.25 + m.r * .8))) * .8 + (1. - st(.08, abs(e + 3.1 + n.r * 1.6))) * .55; foam = clamp(foam, 0., 1.);
  float line = abs(fract(-d * .16 + n.r * .9) - .5), swell = (1. - smoothstep(.02, .05 + soft * .05, line)) * back * back * step(d, -4.); col = mix(col, uC2, clamp(foam + swell * .75, 0., 1.)); a = max(a, max(foam * .96, swell * .42 * back));
  vec2 g = vec2(s * .9, d * 1.4 + vP.w * 1.4), id = floor(g); float r = fract(sin(dot(id, vec2(127.1, 311.7))) * 43758.5453), tw = step(.965, r) * (1. - smoothstep(.05, .32, length(fract(g) - .5))) * (.5 + .5 * sin(uT * (2. + r * 3.) + r * 40.)) * step(d, -1.) * back; col = mix(col, vec3(1.), tw); a = max(a, tw * (1. - soft * .6));
  a *= uA; if (a < .008) discard; gl_FragColor = vec4(col, 1.);
  #include <colorspace_fragment>
  gl_FragColor = vec4(gl_FragColor.rgb * a, a * .62); }`;
/** Cross-section: metres from the crest and height there. A steep face, a long back. */
const CUT = [[2.3, 0], [1.3, .16], [.62, .62], [.1, 1], [-.5, .98], [-1.4, .8], [-2.8, .56], [-5, .34], [-8.5, .17], [-13.5, .07], [-21, .02], [-31, 0]];

/** Break a line where a hand would, so that no row is longer than `most` letters: at commas and full stops if it can, else between words, the parts about as long as one another. */
export function breakLine(text, most) {
  if (text.length <= most) return [text]; const words = text.split(' '), parts = Math.ceil(text.length / most), aim = text.length / parts, out = []; let row = '';
  for (const w of words) { const next = row ? row + ' ' + w : w; if (row && (next.length > most || (row.length >= aim * .72 && /[.,;:]$/.test(row)) || (row.length >= aim && next.length > aim + 10))) { out.push(row); row = w; } else row = next; } if (row) out.push(row);
  for (let i = 0; i < out.length - 1; i++) { const m = out[i].match(/^(.+) (and|the|a|an|of|is|it|its|to|at|in|for)$/); if (m && out[i + 1].length + m[2].length < most + 3) { out[i] = m[1]; out[i + 1] = m[2] + ' ' + out[i + 1]; } } return out;   // no line ends on a word that belongs to the next
}

export class Tale {
  constructor(fx) { this.fx = fx; this.now = null; }
  /** The pen. Row n of the sheet: red = the letters, green = their glow. Returns [how large it stands, how much of the row it fills]. */
  _write(n, s, alone) {
    const [W, H] = SHEET.map((q) => q * this.sharp), h = H / ROWS, x = this.pen, font = (f) => { x.font = `italic 500 ${f.toFixed(1)}px "Alegreya Sans", "Segoe UI", sans-serif`; return x.measureText(s).width * 1.05; }; x.globalCompositeOperation = 'source-over'; x.shadowBlur = 0; x.fillStyle = '#000'; x.fillRect(0, n * h, W, h);
    let f = h * .64, w = font(f); if (w > W - 24) { f *= (W - 24) / w; w = font(f); } x.save(); x.beginPath(); x.rect(0, n * h, W, h); x.clip();
    // letter by letter, none of them quite level: a hand, not a printer
    for (const [glow, col] of [[true, '#0f0'], [false, '#f00']]) { let px = 12 * this.sharp; x.globalCompositeOperation = 'lighter'; x.shadowBlur = glow ? h * .16 : 0; x.shadowColor = glow ? '#0f0' : 'transparent'; x.fillStyle = col; for (let j = 0; j < s.length; j++) { const e = Math.sin(j * 12.9898 + n * 78.233) * 43758.5453, r = e - Math.floor(e) - .5; x.save(); x.translate(px, h * (n + .52) + r * h * .05 + Math.sin(j * .55 + n) * h * .025); x.rotate(r * .09); x.fillText(s[j], 0, 0); x.restore(); px += (x.measureText(s.slice(0, j + 1)).width - x.measureText(s.slice(0, j)).width) * 1.05; } }
    x.restore(); this.tex.needsUpdate = true; return [alone && s.length < 14 ? 1.7 : 1, Math.min(1, (w + 24 * this.sharp) / W)];   // a name on its own is written large
  }
  _sheet() {
    if (!this.tex) { this.sharp = this.fx.q ? 1 : .5; const cv = document.createElement('canvas'); cv.width = SHEET[0] * this.sharp; cv.height = SHEET[1] * this.sharp; this.pen = cv.getContext('2d'); this.pen.textBaseline = 'middle'; const t = this.tex = new THREE.CanvasTexture(cv); t.colorSpace = THREE.NoColorSpace; t.format = THREE.RGFormat; t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 4; }
    this.words.material.uniforms.uWords.value = this.tex;
  }
  _make() {
    const sh = this.fx.shared, pal = this.pal = { uC1: { value: new THREE.Color(0x4fe0cc) }, uC2: { value: new THREE.Color(0xeafffa) }, uC3: { value: new THREE.Color(0x0e6a78) } }, many = (C) => ({ value: Array.from({ length: ROWS }, () => new C(0, 0, 0)) });
    // height of the land round the lamp, by angle and distance: read a little at a time while the words are being written
    this.land = new THREE.DataTexture(new Uint16Array(TA * TR), TA, TR, THREE.RedFormat, THREE.HalfFloatType); this.land.wrapS = THREE.RepeatWrapping; this.land.wrapT = THREE.ClampToEdgeWrapping; this.land.minFilter = this.land.magFilter = THREE.LinearFilter; this.land.needsUpdate = true;
    const g = new THREE.BufferGeometry(), a = [], ix = []; for (let i = 0; i < ROWS; i++) for (let j = 0; j <= SEG; j++) { const n = a.length / 3; a.push(i, j / SEG, 1, i, j / SEG, -1); if (j < SEG) ix.push(n, n + 1, n + 2, n + 1, n + 3, n + 2); } g.setAttribute('aL', new THREE.Float32BufferAttribute(a, 3)); g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(a.length), 3)); g.setIndex(ix);
    this.words = new THREE.Mesh(g, new THREE.ShaderMaterial({ vertexShader: WORD_V, fragmentShader: WORD_F, side: THREE.DoubleSide, ...PREMULT, uniforms: { ...pal, uWords: { value: null }, uLand: { value: this.land }, uAt: { value: new V3() }, uLine: many(THREE.Vector4), uShow: many(THREE.Vector4), uRow: many(V3), uT: sh.uT, uR: { value: 1 }, uRmax: { value: 260 }, uSize: { value: 1 }, uCrest: { value: 0 }, uCalm: { value: 1 }, uHush: { value: 0 }, uA: { value: 1 }, uLean: { value: 0 }, uFlip: { value: 1 }, uGrow: { value: 1 } } }));
    const w = new THREE.BufferGeometry(), b = [], jx = [], K = CUT.length; for (let i = 0; i <= NA; i++) for (let j = 0; j < K; j++) { b.push(i / NA * PI2, CUT[j][0], CUT[j][1]); if (i < NA && j < K - 1) { const n = i * K + j; jx.push(n, n + 1, n + K, n + 1, n + K + 1, n + K); } } w.setAttribute('aW', new THREE.Float32BufferAttribute(b, 3)); w.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(b.length), 3)); w.setIndex(jx);
    this.wave = new THREE.Mesh(w, new THREE.ShaderMaterial({ vertexShader: WAVE_V, fragmentShader: WAVE_F, side: THREE.DoubleSide, ...PREMULT, uniforms: { ...pal, uNoise: sh.uNoise, uLand: { value: this.land }, uAt: this.words.material.uniforms.uAt, uR: { value: 0 }, uRmax: this.words.material.uniforms.uRmax, uCrest: { value: 0 }, uWide: { value: 1 }, uT: sh.uT, uA: { value: 0 } } }));
    for (const [m, o] of [[this.words, 46], [this.wave, 6]]) { m.frustumCulled = false; m.renderOrder = o; m.visible = false; this.fx.group.add(m); }
  }
  /** Built behind the loading screen, so that its shaders are ready. The sheet waits until there is something to write. */
  warm() { if (!this.words) this._make(); }
  start(lampPos, o = {}) {
    this.stop(); if (!this.words) this._make(); this._sheet(); const fx = this.fx, look = o.look || LOOK, at = new V3(lampPos.x, lampPos.y, lampPos.z), z = o.size || 1, W = this.words.material.uniforms, cam = fx.G.camera; W.uAt.value.copy(at); W.uSize.value = z; W.uRmax.value = o.reach || look.reach; look.pal.forEach((c, i) => this.pal['uC' + (i + 1)].value.set(c)); const wave = !look.cloth ? this.wave : this.cloth(look); let ok; const done = new Promise((r) => { ok = r; });
    const from = o.from ? new V3(o.from.x, o.from.y, o.from.z) : new V3(at.x - 9 * z, at.y - 13 * z, at.z + 2 * z);
    const T = this.now = { o, look, wave, dust: Object.fromEntries(Object.entries(DUST).map(([k, v]) => [k, { ...v, ...look.dust?.[k] }])), rest: 0, lift: false, z, at, from, ok, done, t: 0, lines: (o.lines || look.lines).slice(), most: cam && cam.aspect < .95 ? 24 : 38, said: 0, own: false, going: !o.hold, queue: [], n: 0, begin: new Float32Array(ROWS).fill(-1), secs: new Float32Array(ROWS), y: new Float32Array(ROWS), len: new Float32Array(ROWS), head: new Float32Array(ROWS), low: -TOP * z, last: -9, until: 0, breath: -1, caught: -1, waved: -1, cell: 0, yaw: cam ? Math.atan2(cam.position.x - at.x, cam.position.z - at.z) : 0, seed: 0, near: 0, over: false, passed: false, lit: false, main: 0, things: [], side: new V3() };
    const fx1 = at.x - from.x, fz1 = at.z - from.z, flat = Math.hypot(fx1, fz1) || 1; T.side.set(fz1 / flat, 0, -fx1 / flat); for (let i = 0; i < ROWS; i++) { W.uLine.value[i].set(1, 0, 0, 0); W.uShow.value[i].set(0, 0, 0, 0); }
    this.words.visible = true; this.wave.visible = wave.visible = false; W.uHush.value = 0; W.uA.value = W.uCalm.value = W.uFlip.value = 1; W.uR.value = 7 * z;
    // the light itself: borrowed from the pool, pushed a little toward the eye so that the glass of the lamp does not cut it
    const take = (key, tones, p) => { const m = fx.take(key), u = m.material.uniforms; u.uC1.value.set(tones[0]); u.uC2.value.set(tones[1]); u.uC3.value.set(tones[2]); u.uP.value.set(...p); u.uA.value = 0; m.position.copy(at); T.things.push(m); return m; }, G = look.sun;
    T.halo = take('bill:beacon', G, [0, 0, 0, 0]); T.sun = take('bill:beacon', G, [1, 1, 0, 0]); T.thread = take(`rib:trail:${ROWS}:22`, G, [0, 1, 1.6, 0]); T.sun.renderOrder = 44; T.halo.renderOrder = 43;
    done.verse = (words) => { if (this.now === T && T.caught < 0) { if (words) T.own = true; const s = words || T.lines[T.said + T.queue.length]; if (s) T.queue.push(String(s)); } return done; }; done.go = () => { T.going = true; return done; }; done.lift = () => { T.lift = true; return done; }; return done;
  }
  /** The cloth another land's look brings, made once. */
  cloth(look) { this.cloths ||= new Map(); const had = this.cloths.get(look); if (had) return had; const W = this.words.material.uniforms, m = look.cloth({ uLand: W.uLand, uAt: W.uAt, uRmax: W.uRmax, uR: { value: 0 }, uCrest: { value: 0 }, uWide: { value: 1 }, uIn: { value: 0 }, uA: { value: 0 } }); m.visible = false; this.fx.group.add(m); this.cloths.set(look, m); return m; }
  /** One more thing has been said: give it its rows. */
  _say(T, text) {
    const rows = breakLine(text, T.most); let when = T.t + .5; T.last = T.t; T.said++;
    for (const s of rows) { if (T.n >= ROWS) break; const i = T.n++, [big, fill] = this._write(i, s, rows.length === 1), u = this.words.material.uniforms; u.uRow.value[i].set(i, big, fill); T.len[i] = fill * WIDE * big * T.z; if (big > 1) T.low -= .42 * T.z; T.y[i] = T.low; T.low -= LEAD * T.z * (big > 1 ? 1.4 : 1); T.begin[i] = when; T.secs[i] = clamp(s.length * .034, .55, 1.7); when += T.secs[i] * .9; } T.until = when;
    this.fx.G.bus?.emit?.('tale', { at: 'verse', i: T.said - 1 });
  }
  /** Read a few more points of the land. */
  _survey(T, n) { const w = T.look.height || this.fx.G.world?.heightAt, D = this.land.image.data, R = this.words.material.uniforms.uRmax.value; if (T.cell >= TA * TR) return; for (; n-- && T.cell < TA * TR; T.cell++) { const i = T.cell % TA, j = Math.floor(T.cell / TA), a = i / TA * PI2, r = (j + .5) / TR * R; let h = w ? w(T.at.x + Math.sin(a) * r, T.at.z + Math.cos(a) * r) : 0; if (!(h > -50 && h < 200)) h = 0; D[T.cell] = THREE.DataUtils.toHalfFloat(h); } if (T.cell >= TA * TR) { for (let q = 0; q < (T.look.smooth || 0); q++) this._ease(D); this.land.needsUpdate = true; } }
  /** Cloth does not go round a corner as sharply as a house does: every point takes something of its neighbours. */
  _ease(D) { const f = THREE.DataUtils.fromHalfFloat, c = Float32Array.from(D, f); for (let j = 0; j < TR; j++) for (let i = 0; i < TA; i++) { const a = j * TA, l = a + (i + TA - 1) % TA, r = a + (i + 1) % TA, u = Math.max(0, j - 1) * TA + i, d = Math.min(TR - 1, j + 1) * TA + i, m = a + i; D[m] = THREE.DataUtils.toHalfFloat(Math.max(c[m] * .72 + (c[l] + c[r] + c[u] + c[d]) * .07, (c[l] + c[r] + c[u] + c[d]) * .25)); } }
  update(dt) {
    const T = this.now; if (!T) return; const fx = this.fx, t = T.t += dt, z = T.z, W = this.words.material.uniforms, V = T.wave.material.uniforms, D = T.dust, p = fx.p, at = T.at, cam = fx.G.camera; this._survey(T, T.look.height ? 420 : 260);
    // who speaks next. By itself one line follows another; told to hold, it waits to be asked
    if (T.caught < 0 && t > .35 && t - T.last > 1.1) { if (T.queue.length) this._say(T, T.queue.shift()); else if (T.going && !T.own && T.said < T.lines.length && T.n < ROWS) this._say(T, T.lines[T.said]); }
    if (cam && T.waved < 0) { const y = Math.atan2(cam.position.x - at.x, cam.position.z - at.z), e = Math.atan2(Math.sin(y - T.yaw), Math.cos(y - T.yaw)); T.yaw += e * Math.min(1, dt * (Math.abs(e) > 1.2 ? 60 : 1.4)); }
    const n = Math.max(1, T.n); let full = 0; for (let i = 0; i < T.n; i++) full += T.head[i] = eIO(win(t, T.begin[i], T.begin[i] + T.secs[i])); full /= n; const some = T.n ? Math.min(1, T.said / 3) * full : 0;
    if (T.going && T.breath < 0 && T.n && !T.queue.length && (T.own || T.said >= T.lines.length || T.n >= ROWS) && t > T.until + .15) T.breath = t; if (T.breath >= 0 && T.caught < 0 && t - T.breath > 1.05) { T.caught = t; T.o.onCatch?.(); fx.cue('catch'); fx.G.bus?.emit?.('tale', { at: 'catch' }); fx.shake(.05, 1.2); }
    if (T.caught >= 0 && T.waved < 0 && t - T.caught > 1.8) { this._survey(T, 1e6); T.waved = t; T.wave.visible = true; T.o.onWave?.(); fx.G.bus?.emit?.('tale', { at: 'wave' }); }
    const hush = T.breath < 0 ? 0 : T.caught < 0 ? eIO(win(t, T.breath, T.breath + .7)) : 1 - eOut(win(t, T.caught, T.caught + .5)), open = T.caught < 0 ? 0 : eOut(win(t, T.caught, T.caught + 1.5)), w = T.waved < 0 ? 0 : t - T.waved, R = Math.min(T.look.cloth ? W.uRmax.value : 1e9, 7 * z + (T.waved < 0 ? 0 : T.look.pace[0] * w + T.look.pace[1] * w * w)), out = cam ? Math.hypot(cam.position.x - at.x, cam.position.z - at.z) : 1e9;
    // the shade of words. When it comes down the lowest line goes first, and the same words fill the whole ring, so that they leave in every direction
    const swell = clamp((R - 7 * z) / 40), after = T.caught < 0 ? 0 : Math.exp(-(t - T.caught) * 1.3); W.uHush.value = hush; W.uCalm.value = 1 - hush; W.uR.value = R; W.uCrest.value = V.uCrest.value = lerp(.25, 2.6, eIO(swell)) * (.7 + .3 * z); W.uA.value = 1 - win(R, 46 * z, 96 * z); W.uFlip.value = R > out ? -1 : 1; if (cam) W.uLean.value = clamp((at.y - 4 * z - cam.position.y) / Math.max(4, out - SHADE * z) * .75, -.4, .85);
    // on the wave they run on as one sentence along the crest, over the middle of what the eye is looking at, and begin again on both sides until the ring is full
    if (cam) { let m = T.yaw; if (R > out) { cam.getWorldDirection(_w); m = Math.atan2(_w.x, _w.z); } const e = Math.atan2(Math.sin(m - T.main), Math.cos(m - T.main)); T.main = T.caught < 0 || Math.abs(e) > .9 ? m : T.main + e * Math.min(1, dt * 1.5); }
    const grow = W.uGrow.value = 1 + .011 * (R - 7 * z) / z, gap = 2 * z * grow; let all = 0; for (let j = 0; j < T.n; j++) all += T.len[j] * grow + gap;
    let run = -all / 2; for (let i = 0; i < ROWS && T.n; i++) { const L = W.uLine.value[i], O = W.uShow.value[i], j = i % n, set = (i / n) | 0; if (!j) run = -all / 2; const wide = T.len[j] * grow, x = run + wide / 2 + (set & 1 ? 1 : -1) * ((set + 1) >> 1) * all; run += wide + gap; if (set) W.uRow.value[i].copy(W.uRow.value[j]);
      const f = T.caught < 0 ? 0 : eIO(win(t, T.caught + .55 + (n - 1 - j) * .07, T.caught + 1.7 + (n - 1 - j) * .07)); L.set((SHADE + .3 * Math.sin(i * 2.1) + open * .8) * z, T.y[j] + Math.sin(t * .5 + i) * .05 * z * (1 - hush), T.yaw + Math.sin(i * 1.7) * .05, T.len[j]); O.set(set ? (f > .99 && Math.abs(x) + wide / 2 < Math.PI * R ? 1 : 0) : T.head[i], after, T.main + (W.uFlip.value < 0 ? -1 : 1) * x / R, f); } this.words.visible = T.n > 0 && W.uA.value > .005;
    // a thread from the teller's mouth to the first letter of each line, then the pen runs on ahead of the light
    let busy = false; for (let i = 0; i < ROWS; i++) { const a = i < T.n ? t - T.begin[i] + .55 : -1; _i = i; _u0 = eIn(win(a, .5, 1.5)); _u1 = eOut(win(a, 0, .58)); _T = T; const on = a >= 0 && a < 1.55; busy ||= on; T.thread.shape(i, on ? strand : gone, on ? fine : none); const h = T.head[i]; if (i < T.n && h > 0 && h < 1) { const L = W.uLine.value[i], q = L.z + (h - .5) * L.w / L.x; T.near += dt * 46; while (T.near > 1) { T.near--; p.emit(1, at.x + Math.sin(q) * L.x, at.y + L.y, at.z + Math.cos(q) * L.x, D.INK, z * 1.5); } } }
    T.thread.visible = busy; if (busy) { T.thread.commit(); T.thread.material.uniforms.uA.value = .9; }
    // letters come loose from the ground round the teller while the story is being told
    if (T.caught < 0 && t > .2 && !(cam && cam.position.distanceTo(T.from) < 4.2) /* never across the face of whoever tells it */ && fx.rnd() < dt * (7 + some * 14) * (1 - hush)) p.emit(1, T.from.x, T.from.y - .8, T.from.z, D.GLYPH);
    // the light: an ember that every line feeds, almost out while the breath is held, and then a sun with twelve rays
    const ember = (.16 + some * .8) * (1 - hush * .8), beat = 1 + Math.sin(t * 3.1) * .05, gone1 = T.waved < 0 ? 0 : win(w, 5.2, 8.6), H = T.halo.material.uniforms, U = T.sun.material.uniforms;
    T.halo.scale.setScalar(Math.max(.01, z * (lerp(T.n ? .6 + 3.4 * ember : .01, 15, open) * beat))); H.uPush.value = U.uPush.value = 5.5 * z; H.uK.value = 1; H.uA.value = (T.n ? win(t, T.begin[0], T.begin[0] + .5) * (.5 - .12 * open) : 0) * (1 - gone1); T.sun.scale.setScalar(z * (T.caught < 0 ? .01 : lerp(40, 34, eIO(win(t, T.caught + 1.8, T.caught + 4))) * eBack(win(t, T.caught, T.caught + 1.15)))); T.sun.visible = T.caught >= 0; { const c = t - T.caught; U.uK.value = 1 + .5 * Math.exp(-c * 2.2) + .04 * Math.sin(t * 2.3); U.uP.value.x = eOut(win(c, .1, 1.3)); U.uP.value.y = eOut(win(c, .5, 1.6)); U.uP.value.z = Math.exp(-c * 1.6); U.uA.value = 1 - gone1; }
    if (T.n && T.caught < 0) { T.seed += dt * (5 + some * 26) * (1 - hush); while (T.seed > 1) { T.seed--; p.emit(1, at.x, at.y, at.z, D.FEED, z * 1.6); } }
    if (T.caught >= 0 && t - T.caught < 2.4) { T.seed += dt * 70; while (T.seed > 1) { T.seed--; p.emit(1, at.x, at.y, at.z, D.SHED, z * 1.8); } } if (T.caught >= 0 && !T.lit) { T.lit = true; fx.flash(T.look.flash[0], 1.5, .34); p.emit(30, at.x, at.y, at.z, D.BLOOM, z * 1.8); }
    // the wave
    if (T.waved >= 0) {
      V.uR.value = R; V.uWide.value = lerp(.55, 1.55, eIO(swell)); if (T.look.cloth) { V.uIn.value = T.look.inner * eIO(win(w, .5, 3.4)); if (R >= W.uRmax.value || T.lift) T.rest += dt; } V.uA.value = win(w, 0, .8) * (T.look.cloth ? 1 - eIO(win(T.rest, T.lift ? 0 : T.o.stay ?? 3, (T.lift ? 0 : T.o.stay ?? 3) + 2.6)) : 1 - win(R, W.uRmax.value * .82, W.uRmax.value));
      if (cam && !T.passed && R > out) { T.passed = true; fx.flash(T.look.flash[1], 1.6, .26); p.emit(26, cam.position.x, cam.position.y - 1.2, cam.position.z, D.DEW); } if (cam && T.passed && R < out + 60 && fx.rnd() < dt * 26) p.emit(1, cam.position.x, cam.position.y - 1.4, cam.position.z, D.DEW);
      if (!T.over && w > 4.6) { T.over = true; T.ok(); } if (T.look.cloth ? V.uA.value <= 0 && T.rest > 0 : R >= W.uRmax.value) { this.stop(); return; }
    }
    // the picture behind it goes dark while the story is told, and comes back with the light
    const night = (T.o.dark ?? .4) * eIO(win(t, 0, 1.2)) * (1 - eIO(T.waved < 0 ? open * .45 : .45 + .55 * win(w, 0, 3.5))) + hush * .22; if (night > .004) fx.darken(night, T.look.night);
  }
  stop() { const T = this.now; if (!T) return; this.now = null; for (const m of T.things) this.fx.give(m); this.words.visible = this.wave.visible = T.wave.visible = false; T.ok(); }
  dispose() { this.stop(); for (const m of [this.words, this.wave, ...(this.cloths?.values() || [])]) if (m) { m.removeFromParent(); m.geometry.dispose(); m.material.dispose(); } this.tex?.dispose(); this.land?.dispose(); this.words = this.wave = this.tex = this.pen = this.land = null; }
}
// the thread now being drawn, so that nothing has to be made for it: which line, how much of it shows
let _i = 0, _u0 = 0, _u1 = 0, _T = null; const _w = new V3();
function strand(q, k) { const T = _T, u = lerp(_u0, _u1, k), e = 1 - u, z = T.z, i = _i, y1 = T.at.y + T.y[i], a = T.yaw - .5 * T.len[i] / (SHADE * z), ex = T.at.x + Math.sin(a) * SHADE * z, ez = T.at.z + Math.cos(a) * SHADE * z; _w.copy(T.from).lerp(q.set(ex, y1, ez), .5).addScaledVector(T.side, (i % 2 ? 1 : -1) * (1.6 + i * .5) * z); _w.y += 1.5 * z; q.set(T.from.x * e * e + 2 * _w.x * e * u + ex * u * u, T.from.y * e * e + 2 * _w.y * e * u + y1 * u * u + Math.sin(u * 9 + T.t * 2 + i) * .16 * z * Math.sin(u * 3.14), T.from.z * e * e + 2 * _w.z * e * u + ez * u * u); }
const fine = (k) => .05 * _T.z * (.25 + .75 * k), gone = (q) => q.set(0, -99, 0), none = () => 0, RUNES = [S.runeA, S.runeB, S.runeC, S.runeD];
const INK = { s: [S.mote, S.spark, S.soft], r: .12, v: [.2, .9], g: .5, life: [.5, 1.1], sz: [.08, .24], grow: .2, c: 0xffffff, c2: 0x4fe0cc, add: .5, rot: 0 }, GLYPH = { s: [...RUNES, S.soft], r: 1.1, flat: 1, d: [0, 1, 0], cone: .1, v: [.35, .9], life: [1.4, 2.4], sz: [.06, .13], c: 0xcffff4, c2: 0x4fe0cc, add: .45, rot: [-.25, .25] };
const FEED = { s: [S.mote, S.soft], orbit: { r0: [1.6, 2.6], r1: [.05, .3], w: [1.2, 2.6], h: [-.8, .8], vy: 0 }, life: [.8, 1.5], sz: [.08, .2], c: 0x4fe0cc, c2: 0xffffff, add: .5, rot: 0 }, SHED = { s: [S.soft, S.mote, ...RUNES], r: 2.4, edge: 1, v: [.3, 1.4], g: .5, drag: .5, life: [1, 2], sz: [.1, .28], c: 0xeafffa, c2: 0x4fe0cc, add: .5, rot: [-.3, .3] };
const BLOOM = { s: [S.mote, S.spark], r: .6, v: [1.6, 5], drag: 1.1, g: .3, life: [1, 2.2], sz: [.14, .4], grow: .2, c: 0xffffff, c2: 0x4fe0cc, add: .5, rot: 0 }, DEW = { s: [S.soft, S.mote, S.spark], r: 7, flat: 1, box: [0, 1.6, 0], d: [0, 1, 0], cone: .3, v: [.15, .7], life: [1.6, 3], sz: [.06, .18], c: 0xeafffa, c2: 0x4fe0cc, add: .55, rot: 0 };
/** The way it was told on the isle and in the Vitrine: blue-green, and a wave. */
const DUST = { INK, GLYPH, FEED, SHED, BLOOM, DEW }, LOOK = { lines: LULL, pal: [0x4fe0cc, 0xeafffa, 0x0e6a78], sun: [0x49dcc8, 0xf0fffb, 0x0f6f7c], flash: [0x9ff5e6, 0x8ff0de], night: 0x22405a, reach: 250, pace: [5.5, 2.7] };
