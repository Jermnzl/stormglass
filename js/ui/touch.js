// Thumbs: a floating stick on the left, drag to look on the right, jump and interact under the right thumb, and over jump the slipboard, once you have one and the sand is soft enough, or the wire-hook, near a wire.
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
  // What your feet or your hands can catch from here: the slipboard on soft sand, the wire-hook near a wire. One place for both, because no land has both. On or off at a glance: slate and "Ride" while you
  // walk, brass and "Get off" while you ride, with the rim filling up as you gather speed. One press for both as well ('board'), as on the keys: js/core/board.js and js/core/wires.js hear it.
  const RIDES = {
    board: { icon: 'board', of: (p) => (G.world?.sledge ? null : p.board), near: (p) => (G.world?.slick?.(p.pos.x, p.pos.z) ?? 0) > 0.25, on: 'Ride', off: 'Get off', tells: ['Ride the slipboard', 'Get off the slipboard'], top: 14, seen: 'rode', hint: 'board' },
    sledge: { icon: 'sledge', of: (p) => (G.world?.sledge ? p.board : null), near: (p) => (G.world?.slick?.(p.pos.x, p.pos.z) ?? 0) > 0.25 && !p.skates?.on, on: 'Ride', off: 'Get off', tells: ['Ride the sledge', 'Get off the sledge'], top: 18, seen: 'rode', hint: 'ride' },
    mount: { icon: 'mount', of: (p) => p.mount, near: (p) => !!p.mount.near, on: 'Get on', off: 'Get off', tells: ['Get on its back', 'Get off'], top: 12, seen: 'mounted', hint: 'mount' },
    call: { icon: 'mount', of: (p) => (p.mount?.on ? null : p.mount), near: (p) => !p.mount.near && !!p.mount.id, on: 'Call', off: 'Get off', tells: ['Call the omen you rode', 'Get off'], top: 12, seen: 'called', hint: 'call' },
    hook: { icon: 'wirehook', of: (p) => p.wire, near: (p) => !!p.wire.near, on: 'Hook on', off: 'Let go', tells: ['Hook on to the wire', 'Let go of the wire'], top: 13, seen: 'hooked', hint: 'hook' },
  };
  let kind = 'board'; const board = btn('board', 'board', 'Slipboard', () => G.input?.tap('board')), say = h('b', 'Ride'); board.append(say); board.setAttribute('aria-pressed', 'false');
  let sky = 'jump', tick = 0, near = 0, far = 9, shown = false, was = '', told = {}; every((dt) => {
    if ((tick += dt) < 0.1) return true; const d = tick, p = G.player, now = p && Object.keys(RIDES).find((k) => { const b = RIDES[k].of(p); return b && (b.on || (b.owned && RIDES[k].near(p))); }); tick = 0; if (now && now !== kind) { kind = now; near = 0; far = 9; shown = false; }
    const R = RIDES[kind], b = p && R.of(p), on = !!b?.on; near = now ? near + d : 0; far = now ? 0 : far + d; shown = on || (!!b?.owned && (shown ? far < (kind === 'hook' ? 0.5 : 1.2) : near > 0.12));   // it does not flicker along the edge of the sand
    if (shown && !told[kind]) { told[kind] = true; if (!on && !found(G)[R.seen]) kit.hints?.[R.hint]?.(); } if (on && !found(G)[R.seen]) found(G)[R.seen] = true; kit.root.classList.toggle('boards', shown); kit.root.classList.toggle('riding', on);
    if (was !== kind + on) { was = kind + on; board.firstChild.outerHTML = icon(R.icon); say.textContent = on ? R.off : R.on; board.classList.toggle('on', on); board.setAttribute('aria-pressed', String(on)); board.setAttribute('aria-label', R.tells[+on]); kit.ride?.(kind, R); }
    { // under the kite, or in the air with one on your back, the same thumb opens and folds it
      const k = p?.kite, s = k?.on ? 'fold' : k?.ready && !p.grounded && p.airborne !== false ? 'kite' : 'jump'; if (s !== sky) { sky = s; jump.innerHTML = icon(s); jump.classList.toggle('sky', s !== 'jump'); jump.setAttribute('aria-label', { fold: 'Fold the kite', kite: 'Open the kite', jump: 'Jump, or open the cloak in the air' }[s]); kit.root.classList.toggle('flying', s === 'fold'); } }
    board.style.setProperty('--v', on && p.vel ? clamp(Math.hypot(p.vel.x, p.vel.y * (kind === 'hook'), p.vel.z) / R.top, 0, 1).toFixed(2) : 0); return true;
  });
  const el = h('div.touch', look, stick, base, act, board, jump);
  el.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });   // a thumb on the controls never turns into a click on what opens under it
  let sid = null, ox = 0, oy = 0; const R = 46;
  const nudge = (x, y) => nub.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
  const rest = () => { base.classList.remove('gripped', 'far'); sid = null; v().x = v().y = 0; v().far = false; base.style.transform = ''; nudge(0, 0); };
  stick.addEventListener('pointerdown', (e) => {
    if (sid !== null) return; kit.nav.setDevice('touch'); base.classList.add('gripped'); sid = e.pointerId; stick.setPointerCapture(sid);
    base.style.transform = ''; const b = rect(base); [ox, oy] = pt(e); base.style.transform = `translate(${ox - b.left - b.width / 2}px,${oy - b.top - b.height / 2}px)`;
  });
  stick.addEventListener('pointermove', (e) => {
    if (e.pointerId !== sid) return; const q = pt(e); let x = q[0] - ox, y = q[1] - oy; const l = Math.hypot(x, y), k = l > R ? R / l : 1; x *= k; y *= k; nudge(x * 0.95, y * 0.95); const far = l > R * (v().far ? 1.6 : 2.1); if (far !== !!v().far) { v().far = far; base.classList.toggle('far', far); }      // far past the ring: a sprint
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
