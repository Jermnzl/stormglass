// Ringing the chime: a hanging bell swings three times. Tap as the ring closes, which is the moment the clapper meets the lip of the bell.
//   createChimeGame(kit) -> play(difficulty, kind) -> Promise<0..1>
//   ringSpot(w, h) -> { x, y, r }  where the ring closes in a picture of that size: js/battle/scene.js keeps the omen clear of it
// The bell itself hangs in the battle's own picture (js/vfx/chime.js). Without one, on a test page, a cut-paper bell takes its place.
import { h, clear, every, clamp } from './dom.js';
import { view } from '../core/view.js';

/** Upright: over the omen's head. On its side: next to it, on the left. */
export const ringSpot = (w, h) => (w < h * 0.95 ? { x: w * 0.5, y: h * 0.385, r: Math.min(w * 0.3, h * 0.18) } : { x: w * (h < 320 ? 0.41 : 0.35), y: h * (h < 320 ? 0.53 : 0.5), r: Math.min(h * (h < 320 ? 0.33 : 0.27), w * 0.15) });
const LOOK = { vesperchime: ['#a98fe0', '#3d2a66', '#f1e8ff', '#d8a03c'], chime: ['#7ff0dc', '#0f5a6b', '#e9fffb', '#d8a03c'], brasschime: ['#f0b040', '#8a4a14', '#fff0c0', '#d8a03c'], deepchime: ['#4f8a7c', '#163a36', '#a8d8ff', '#3f6a60'], noonchime: ['#cbd654', '#5a661e', '#fffbd2', '#f0c75a'], doorbell: ['#f3e6c8', '#3f7f6c', '#ffffff', '#ef7f6a'] };
const LIT = { vesperchime: '#cbb4ff', chime: '#8ff5e4', brasschime: '#ffd36b', deepchime: '#7fbcff', noonchime: '#e6f07a', doorbell: '#cffbe6' }, PITCH = { vesperchime: 0.75, brasschime: 0.89, deepchime: 0.75, noonchime: 1.19, doorbell: 1.12 };
const paper = ([a, b, c, d]) => `<g class="sw"><path d="M-9-150h18v34H-9z" fill="#16202b"/><path d="M0-132C40-132 52-104 56-58 59-22 66 8 92 34L-92 38C-66 10-59-20-56-58-52-104-40-132 0-132z" fill="${a}" stroke="#16202b" stroke-width="9" stroke-linejoin="round"/><path d="M-30-104C-44-84-42-40-58 14L-38 13C-26-30-28-78-14-108z" fill="${c}"/><path d="M38-70L20-32 36-34 10 18 18-18 4-14z" fill="${b}"/><path d="M-96 34L96 30 92 48-92 52z" fill="${d}" stroke="#16202b" stroke-width="8" stroke-linejoin="round"/></g><g class="cl"><path d="M-5 40h10v34H-5z" fill="#16202b"/><circle cy="84" r="19" fill="${d}" stroke="#16202b" stroke-width="8"/></g>`;
const poly = (r) => Array.from({ length: 72 }, (_, i) => { const a = (i / 72) * 6.2832; return `${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r).toFixed(1)}`; }).join(' ');
const RAYS = Array.from({ length: 24 }, (_, i) => { const a = (i / 24) * 6.2832 + 0.13, w = i % 2 ? 0.04 : 0.06, R = i % 2 ? 140 : 166; return `M${(Math.cos(a - w) * 116).toFixed(1)} ${(Math.sin(a - w) * 116).toFixed(1)}L${(Math.cos(a) * R).toFixed(1)} ${(Math.sin(a) * R).toFixed(1)}L${(Math.cos(a + w) * 116).toFixed(1)} ${(Math.sin(a + w) * 116).toFixed(1)}z`; }).join('');

export const createChimeGame = (kit) => (difficulty = 'normal', kind = 'chime') => {
  const { G, root, nav } = kit, wide = { story: 1.5, normal: 1, hard: 0.72 }[difficulty] || 1, look = LOOK[kind] || LOOK.chime, lit = LIT[kind] || LIT.chime, band = (15 * wide).toFixed(1);
  return new Promise((ok) => {
    const foe = G.battles?.models?.foe, bell = foe && G.battles.active ? G.vfx?.ringing?.(kind, foe.root.position, foe) : null;
    // the pale band is the true size of a clear strike
    const box = h('div.ring' + (bell ? '.live' : ''), { role: 'dialog', 'aria-label': 'Ring the chime. Tap each time the ring closes on the bell.', svg: `<svg class="ringdial" viewBox="-200 -200 400 400">${bell ? '' : paper(look)}<circle r="104" fill="none" stroke="#16202b" stroke-width="${+band + 9}" opacity=".5"/><circle class="mk" r="104" fill="none" stroke="${lit}" stroke-width="${band}" opacity=".42"/><circle r="104" fill="none" stroke="#dff3ee" stroke-width="${+band + 5}" stroke-dasharray="2.600 24.627" stroke-dashoffset="1.300" opacity=".9"/><path class="rays" d="${RAYS}" fill="${lit}" stroke="#16202b" stroke-width="2.500" stroke-linejoin="round" opacity="0"/><circle class="halo" r="104" fill="none" stroke="${lit}" stroke-width="0"/>
      <polygon class="under" fill="none" stroke="#16202b" stroke-width="17" stroke-linejoin="round"/><polygon class="close" fill="none" stroke="#c8402f" stroke-width="8" stroke-linejoin="round"/></svg><svg class="ringtally" viewBox="-80 -20 160 40"><g class="pips"></g></svg>` });
    const verdict = h('div.verdict'), tip = h('p', nav.device === 'touch' ? 'Tap as the ring closes. Three strikes.' : 'Press Space as the ring closes. Three strikes.'); box.append(verdict, tip);
    const q = (s) => box.querySelector(s), sw = q('.sw'), cl = q('.cl'), ring = q('.close'), under = q('.under'), halo = q('.halo'), mk = q('.mk'), rays = q('.rays'), pips = q('.pips');
    const beats = [1.15, 1.0, 0.86], score = []; let i = 0, t = -0.55, hit = null, shake = 0, done = false, laid = '';
    const drawPips = () => { pips.innerHTML = [0, 1, 2].map((k) => `<path transform="translate(${(k - 1) * 46} 0)" d="M-9-14h18l8 26h-34z" fill="${score[k] == null ? '#16202b' : score[k] > 0.8 ? '#ffd36b' : score[k] > 0.4 ? '#7ff0dc' : '#6f8290'}" stroke="#dff3ee" stroke-width="4"/>`).join(''); }; drawPips();
    const mark = (s) => { hit = s; score.push(s); shake = 1; bell?.strike(s, i); clear(verdict, s > 0.8 ? 'Clear' : s > 0.4 ? 'Ringing' : s > 0 ? 'Dull' : 'Missed'); verdict.dataset.how = s > 0.8 ? 'clear' : s > 0.4 ? 'ringing' : 'dull'; kit.sfx(s > 0.4 ? 'chime' : 'chime_dull', { pitch: (1 + i * 0.12) * (PITCH[kind] || 1), vol: 0.5 + s * 0.5 }); if (s > 0.6) navigator.vibrate?.(18); drawPips(); };
    const strike = () => { if (done || hit != null || t < 0.1) return; const err = Math.abs(t - beats[i]) / wide; mark(err < 0.05 ? 1 : clamp(1 - (err - 0.05) / 0.24, 0, 0.98)); };
    box.addEventListener('pointerdown', (e) => { e.preventDefault(); strike(); });
    const shut = nav.open({ el: box, confirm: strike, key: (e) => { if (['Space', 'Enter', 'KeyE'].includes(e.code)) { if (!e.repeat) strike(); return true; } return false; }, pad: (n) => { if (n === 'a') { strike(); return true; } return false; } }, false);
    root.insertBefore(box, root.lastChild);
    box.freeze = (at, k = 0) => { t = at; i = k; paint(0); };
    /** The ring and the bell share one place in the picture, also when the phone is turned over half way. */
    function lay() { const w = view.w, H = view.h, key = w + 'x' + H; if (key === laid) return; laid = key; const s = ringSpot(w, H); for (const [k, v] of [['--rx', s.x], ['--ry', s.y], ['--rr', s.r]]) box.style.setProperty(k, v.toFixed(1) + 'px'); box.classList.toggle('wide', w >= H * 0.95); bell?.place((s.x / w) * 2 - 1, 1 - (s.y / H) * 2, (s.r * 2.36) / H); }
    function paint(dt) {
      lay(); shake = Math.max(0, shake - dt * 2.2); const b = beats[i] ?? 1, k = t / b, side = i % 2 ? -1 : 1, a = -Math.cos(clamp(k, -0.4, 1.35) * Math.PI) * 15 * side + Math.sin(shake * 30) * shake * 5, away = b - t;
      // the clapper falls from the far side and is on the lip exactly when the ring is on its mark
      const run = k <= 0 ? -1 : k < 1 ? -1 + 2 * Math.pow(k, 1.7) : 1 - 0.3 * Math.abs(Math.sin((k - 1) * 9)) * Math.exp((1 - k) * 2);
      if (bell) bell.pose((a * Math.PI) / 180 * 0.8 * (hit != null && hit <= 0.4 ? 0.4 : 1), side * run + (hit != null ? Math.sin(shake * 34) * shake * 0.2 : 0));
      else { sw.setAttribute('transform', `rotate(${a.toFixed(2)} 0 -150)`); cl.setAttribute('transform', `rotate(${(-a * 1.35 + (hit != null ? Math.sin(shake * 34) * shake * 12 : 0)).toFixed(2)} 0 -150)`); }
      const r = 104 + Math.max(-26, away * 150), p = poly(Math.max(20, r)), op = hit != null ? 0 : clamp((t + 0.4) * 2.2, 0, 1), near = Math.abs(away) / wide; ring.setAttribute('points', p); under.setAttribute('points', p); ring.style.opacity = op; under.style.opacity = op * 0.85;
      ring.setAttribute('stroke', near < 0.055 ? '#ffffff' : near < 0.2 ? '#ffc23c' : '#e8513c'); ring.setAttribute('stroke-width', (8 + 4 * clamp(1 - near / 0.2, 0, 1)).toFixed(1)); mk.setAttribute('opacity', (0.42 + 0.4 * clamp(1 - near / 0.25, 0, 1) * (hit == null ? 1 : 0)).toFixed(2));
      const good = hit > 0.4 ? hit : 0; halo.setAttribute('stroke-width', (shake * 17 * (hit || 0)).toFixed(1)); halo.setAttribute('r', 104 + (1 - shake) * 70); rays.setAttribute('opacity', (good * clamp((shake - 0.3) * 3, 0, 1)).toFixed(2)); rays.setAttribute('transform', `rotate(${i * 9}) scale(${(0.86 + (1 - shake) * 0.5).toFixed(3)})`);
    }
    every((dt) => {
      if (box.frozen) return box.isConnected; t += dt; paint(dt);
      if (hit == null && t > beats[i] + 0.3 * wide) mark(0);
      if (hit != null && shake < 0.35) { i++; hit = null; t = -0.12; clear(verdict); if (i >= 3) { done = true; bell?.lay(); shut(); box.remove(); ok(clamp(score.reduce((x, y) => x + y, 0) / 3, 0, 1)); return false; } }
      return true;
    });
  });
};
