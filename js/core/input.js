import { pt } from './view.js';
// One input state for keyboard, mouse, gamepad and touch. The touch UI writes into input.virtual.
const NAMES = { A: ['A', 'Cross', 'B'], X: ['X', 'Square', 'Y'], LB: ['LB', 'L1', 'L'], Start: ['Start', 'Options', '+'], View: ['View', 'Create', '\u2212'] };      // Xbox, PlayStation, Nintendo: by where they sit, not by what is printed on them
export function createInput(canvas) {
  let make = 0; const known = (id = '') => { make = /054c|sony|dualsense|dualshock/i.test(id) ? 1 : /057e|nintendo|joy-con/i.test(id) ? 2 : 0; };
  addEventListener('gamepadconnected', (e) => { known(e.gamepad.id); input.onPad?.(true); }); addEventListener('gamepaddisconnected', () => input.onPad?.(false));
  const keys = new Set(), pressed = new Set();
  const input = {
    move: { x: 0, y: 0 }, look: { x: 0, y: 0 }, jumpHeld: false, run: true, /** Asked to go faster: the left stick clicked, a direction tapped twice, the thumb far past its ring. Letting go of the stick takes it back (js/core/player.js). */ sprint: false, device: 'keyboard', enabled: true, free: false,      // free: you are walking about, so the mouse may be kept (js/main.js)
    // touch controls set x,y (-1..1, y up = forward), add to lookX/lookY in pixels, set jump (held) and call tap('interact'|'jump'|'menu'|'board')
    virtual: { x: 0, y: 0, lookX: 0, lookY: 0, jump: false },
    tap(name) { pressed.add(name); },
    hit(name) { return this.enabled && pressed.has(name); }, drop(name) { pressed.delete(name); },
    endFrame() { pressed.clear(); this.look.x = this.look.y = 0; },
    onDevice: null, onPad: null,
    /** The controller shakes in your hands: strong and weak 0..1 (the slow motor and the quick one), for so many milliseconds. Only while a controller is what you play with, and rumble() says yes (Settings, js/main.js). A browser or a pad that cannot does nothing. */
    rumble: () => true, shake(strong, weak, ms) { if (input.device !== 'gamepad' || !pad || !input.rumble()) return; let now; try { now = navigator.getGamepads?.()[pad.at]; } catch { return; } const top = (v) => Math.min(1, Math.max(0, v || 0)); try { now?.vibrationActuator?.playEffect?.('dual-rumble', { startDelay: 0, duration: Math.min(1500, ms || 0), strongMagnitude: top(strong), weakMagnitude: top(weak) })?.catch?.(() => {}); } catch { /* an old one */ } },
    /** What this button is called on the controller in your hands. */
    button: (n) => NAMES[n][make],
  };
  let drag = null;
  const MAP = { Space: 'jump', KeyE: 'interact', Enter: 'interact', KeyF: 'interact', KeyB: 'board', Escape: 'menu', KeyM: 'menu', Tab: 'menu' }; let shift = 0; const ways = {}, WAY = { KeyW: 1, KeyA: 1, KeyS: 1, KeyD: 1, ArrowUp: 1, ArrowDown: 1, ArrowLeft: 1, ArrowRight: 1 };   // Shift held walks; a tap of it is the slipboard
  const setDevice = (d) => { if (input.device !== d) { input.device = d; input.onDevice?.(d); } };
  const typing = (e) => /INPUT|TEXTAREA|SELECT/.test(e.target?.tagName || '');
  addEventListener('keydown', (e) => {
    if (typing(e) || e.ctrlKey || e.metaKey || e.altKey) return;      // browser shortcuts are not ours, and some never send their keyup
    setDevice('keyboard'); keys.add(e.code);
    if (MAP[e.code] && !e.repeat) pressed.add(MAP[e.code]); if (/^Shift/.test(e.code) && !e.repeat) shift = performance.now();
    if (WAY[e.code] && !e.repeat) { const t = performance.now(); if (t - (ways[e.code] || -1e9) < 300) input.sprint = true; ways[e.code] = t; }
    if (input.enabled && ['Space', 'Tab', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
  });
  addEventListener('keyup', (e) => { keys.delete(e.code); if (/^(Meta|OS)/.test(e.code)) keys.clear(); /* a Mac says nothing of the keys let go meanwhile */ if (/^Shift/.test(e.code) && performance.now() - shift < 240 && !typing(e)) pressed.add('board'); });
  addEventListener('blur', () => { keys.clear(); drag = null; input.virtual.jump = false; });
  // A click on the game keeps the mouse, so that moving it is enough to look round. Talks, menus and battles give it back, and take it again afterwards. Where a browser or a frame does not allow it: hold and drag.
  let kept = false, wanted = false, given = false;      // given: we let go of it ourselves
  const keep = () => { try { canvas.requestPointerLock?.()?.catch?.(() => {}); } catch { /* not in this frame */ } };
  document.addEventListener('pointerlockchange', () => {
    kept = document.pointerLockElement === canvas; if (kept) { wanted = true; given = false; if (!input.free) { given = true; document.exitPointerLock(); } return; }
    drag = null; if (given) return; wanted = input.free && document.hasFocus(); if (wanted) pressed.add('menu');      // Esc: the browser keeps that key for itself while it holds the mouse
  });
  canvas.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'touch') return setDevice('touch');
    setDevice('keyboard'); const [x, y] = pt(e); drag = { x, y }; if (input.free && !kept) keep();
  });
  addEventListener('pointermove', (e) => {
    if (kept) { const [a, b] = pt({ clientX: 0, clientY: 0 }), [x, y] = pt({ clientX: e.movementX, clientY: e.movementY }); if (Math.hypot(x - a, y - b) < 500) { input.look.x += x - a; input.look.y += y - b; } return; }      // some mice on Windows now and then report a leap across the whole desk
    if (e.pointerType === 'touch' || !drag) return; if (!e.buttons) { drag = null; return; }   // let go outside the window
    const [x, y] = pt(e); input.look.x += x - drag.x; input.look.y += y - drag.y; drag = { x, y };
  });
  addEventListener('pointerup', () => { drag = null; });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  canvas.addEventListener('wheel', (e) => { input.zoom = (input.zoom || 0) + Math.sign(e.deltaY); e.preventDefault(); }, { passive: false });
  let pad = null; const padWas = [];       // one list for each pad: some computers show a second one that nobody holds, and it must not let go of what the first one presses
  let was = false;
  input.poll = (dt = 1 / 60) => {
    if (was !== input.free) { was = input.free; if (!was && kept) { given = true; document.exitPointerLock(); } else if (was && wanted && !kept) keep(); }
    const f = Math.min(4, dt * 60);                                   // turning speed is per second, whatever the screen's rate
    const k = (...c) => c.some((x) => keys.has(x));
    let x = (k('KeyD', 'ArrowRight') ? 1 : 0) - (k('KeyA', 'ArrowLeft') ? 1 : 0), y = (k('KeyW', 'ArrowUp') ? 1 : 0) - (k('KeyS', 'ArrowDown') ? 1 : 0);
    let jump = k('Space'); input.run = !k('ShiftLeft', 'ShiftRight');
    if (k('KeyQ')) input.look.x -= 9 * f; if (k('KeyR')) input.look.x += 9 * f;
    const v = input.virtual;
    if (v.x || v.y) { x = v.x; y = v.y; if (v.far) input.sprint = true; else if (input.device === 'touch') input.sprint = false; } if (v.jump) jump = true;
    input.look.x += v.lookX; input.look.y += v.lookY; v.lookX = v.lookY = 0;
    let pads = []; try { pads = navigator.getGamepads?.() || []; } catch { /* blocked in some frames */ }
    for (const [at, p] of [...pads].entries()) {
      if (!p) continue; const padPrev = (padWas[at] ||= []);
      const dz = (n) => (Math.abs(n || 0) > 0.18 ? n : 0);
      const b = (i) => !!p.buttons[i]?.pressed, used = () => { pad = { at }; if (input.device !== 'gamepad') known(p.id); setDevice('gamepad'); }, px = (b(15) ? 1 : 0) - (b(14) ? 1 : 0), py = (b(12) ? 1 : 0) - (b(13) ? 1 : 0);
      if (dz(p.axes[0]) || dz(p.axes[1])) { x = dz(p.axes[0]); y = -dz(p.axes[1]); used(); } else if (px || py) { x = px; y = py; used(); }
      if (b(6) !== b(7)) { input.zoom = (input.zoom || 0) + (b(6) ? 6 : -6) * dt; used(); }      // the triggers: further away, closer in
      if (b(8) && !padPrev[8]) { pressed.add('map'); used(); } padPrev[8] = b(8);
      input.look.x += dz(p.axes[2]) * 12 * f; input.look.y += dz(p.axes[3]) * 9 * f; if (dz(p.axes[2]) || dz(p.axes[3])) used();
      ['jump', 'back', 'interact', 'menu', 'board'].forEach((n, i) => { const d = p.buttons[i]?.pressed; if (d && !padPrev[i]) { pressed.add(n); used(); } if (n === 'jump' && d) jump = true; padPrev[i] = d; });
      if (b(10) && !padPrev[10]) { input.sprint = !input.sprint; used(); } padPrev[10] = b(10);
      const st = p.buttons[9]?.pressed; if (st && !padPrev[9]) pressed.add('menu'); padPrev[9] = st;
    }
    const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; }
    input.move.x = input.enabled ? x : 0; input.move.y = input.enabled ? y : 0; input.jumpHeld = input.enabled && jump;
    if (!input.enabled) input.look.x = input.look.y = 0;
  };
  return input;
}
