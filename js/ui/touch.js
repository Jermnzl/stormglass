// Thumbs: a floating stick on the left, drag to look on the right, jump and interact under the right thumb, and over jump the slipboard, once you have one and the sand is soft enough.
import { h, clamp, every } from './dom.js';
import { icon } from './icons.js';
import { pt, rect } from '../core/view.js';
import { here as found } from './place.js';

export function createTouch(kit) {
  const { G } = kit, v = () => G.input?.virtual || {};
  const base = h('div.base', { svg: '<svg viewBox="0 0 120 120"><polygon points="60,2 78,10 101,18 110,42 118,60 110,79 101,102 79,110 60,118 41,110 18,102 10,79 2,60 10,41 18,18 41,10" fill="#16202b" fill-opacity=".5" stroke="#dff3ee" stroke-width="3"/><path d="M60 9l6 13H54zM60 111l-6-13h12zM9 60l13-6v12zM111 60l-13 6V54z" fill="#dff3ee"/><g class="nub"><polygon points="60,32 82,40 88,60 80,82 60,88 38,80 32,60 40,39" fill="#dff3ee" stroke="#16202b" stroke-width="4"/><path d="M60 44l5 16-5 16-5-16z" fill="#c8402f"/></g></svg>' });
  const nub = base.querySelector('.nub'), stick = h('div.stickzone'), look = h('div.look');
  const btn = (cls, ic, label, down, up) => { const b = h('button.tb.cut.' + cls, { 'aria-label': label, tabindex: '-1', svg: icon(ic) }); const off = (e) => { if (!b.classList.contains('down')) return; b.classList.remove('down'); up?.(e); };
    b.addEventListener('pointerdown', (e) => { e.preventDefault(); b.setPointerCapture?.(e.pointerId); b.classList.add('down'); down(); }); b.addEventListener('pointerup', off); b.addEventListener('pointercancel', off); return b; };
  const jump = btn('jump', 'jump', 'Jump, or open the cloak in the air', () => { v().jump = true; G.input?.tap('jump'); }, () => { v().jump = false; });
  const act = btn('act', 'interact', 'Interact', () => G.input?.tap('interact'));
  // On or off at a glance: slate and "Ride" while you walk, brass and "Get off" while you ride, with the rim filling up as you gather speed. js/core/board.js hears the tap.
  const board = btn('board', 'board', 'Slipboard', () => G.input?.tap('board')), say = h('b', 'Ride'); board.append(say); board.setAttribute('aria-pressed', 'false');
  let tick = 0, near = 0, far = 9, shown = false, was = null, told = false; every((dt) => {
    if ((tick += dt) < 0.1) return true; const d = tick, p = G.player, b = p?.board, on = !!b?.on, here = on || (!!b?.owned && (G.world?.slick?.(p.pos.x, p.pos.z) ?? 0) > 0.25); tick = 0; near = here ? near + d : 0; far = here ? 0 : far + d; shown = on || (!!b?.owned && (shown ? far < 1.2 : near > 0.12));   // it does not flicker along the edge of the sand
    if (shown && !told) { told = true; if (!on && !found(G).rode) kit.hints?.board(); } if (on && !found(G).rode) found(G).rode = true; kit.root.classList.toggle('boards', shown); kit.root.classList.toggle('riding', on); if (on !== was) { was = on; say.textContent = on ? 'Get off' : 'Ride'; board.classList.toggle('on', on); board.setAttribute('aria-pressed', String(on)); board.setAttribute('aria-label', on ? 'Get off the slipboard' : 'Ride the slipboard'); }
    board.style.setProperty('--v', on && p.vel ? clamp(Math.hypot(p.vel.x, p.vel.z) / 14, 0, 1).toFixed(2) : 0); return true;
  });
  const el = h('div.touch', look, stick, base, act, board, jump);
  el.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });   // a thumb on the controls never turns into a click on what opens under it
  let sid = null, ox = 0, oy = 0; const R = 46;
  const nudge = (x, y) => nub.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
  const rest = () => { base.classList.remove('gripped'); sid = null; v().x = v().y = 0; base.style.transform = ''; nudge(0, 0); };
  stick.addEventListener('pointerdown', (e) => {
    if (sid !== null) return; kit.nav.setDevice('touch'); base.classList.add('gripped'); sid = e.pointerId; stick.setPointerCapture(sid);
    base.style.transform = ''; const b = rect(base); [ox, oy] = pt(e); base.style.transform = `translate(${ox - b.left - b.width / 2}px,${oy - b.top - b.height / 2}px)`;
  });
  stick.addEventListener('pointermove', (e) => {
    if (e.pointerId !== sid) return; const q = pt(e); let x = q[0] - ox, y = q[1] - oy; const l = Math.hypot(x, y), k = l > R ? R / l : 1; x *= k; y *= k; nudge(x * 0.95, y * 0.95);
    const m = Math.min(1, l / R), live = m < 0.16 ? 0 : 1; v().x = live * clamp(x / R, -1, 1); v().y = live * clamp(-y / R, -1, 1);
  });
  for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) stick.addEventListener(t, (e) => e.pointerId === sid && rest());
  const looks = new Map();
  look.addEventListener('pointerdown', (e) => { kit.nav.setDevice(e.pointerType === 'touch' ? 'touch' : 'keyboard'); looks.set(e.pointerId, pt(e)); look.setPointerCapture(e.pointerId); });
  look.addEventListener('pointermove', (e) => { const p = looks.get(e.pointerId); if (!p) return; const [x, y] = pt(e); v().lookX += x - p[0]; v().lookY += y - p[1]; p[0] = x; p[1] = y; });
  for (const t of ['pointerup', 'pointercancel']) look.addEventListener(t, (e) => looks.delete(e.pointerId));
  addEventListener('blur', rest);
  const api = { el, show(on) { el.classList.toggle('on', !!on); if (!on) { rest(); looks.clear(); v().jump = false; } }, lit(on) { act.classList.toggle('lit', !!on); }, demo(x, y) { nudge(x, y); } };
  kit.touch = api; return api;
}
