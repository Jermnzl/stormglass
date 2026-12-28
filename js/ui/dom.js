// Small DOM kit for the interface: element builder, one shared clock, cut-paper shapes. No timers: everything runs off frames.

/** The rules, the battles and the names of things are written with typewriter quotes; on the page they are all set as proper ones. */
export const curl = (s) => { s = String(s ?? ''); return /['"]/.test(s) ? s.replace(/(^|[\s([“])"/g, '$1“').replace(/"/g, '”').replace(/(^|[\s([“])'(?=\S)/g, '$1‘').replace(/'/g, '’') : s; };
/** h('div.cut.big', {onclick, title, ...attrs}, ...children). Strings become text nodes, so typed names are always safe. */
export function h(spec, attrs, ...kids) {
  if (attrs == null || typeof attrs !== 'object' || attrs.nodeType || Array.isArray(attrs)) { if (attrs != null) kids.unshift(attrs); attrs = null; }
  const [tag, ...cls] = spec.split('.'), el = document.createElement(tag || 'div');
  if (cls.length) el.className = cls.join(' ');
  if (tag === 'button') el.type = 'button';
  for (const k in attrs || {}) {
    const v = attrs[k];
    if (v == null || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'style' && typeof v === 'object') for (const p in v) el.style.setProperty(p, v[p]);
    else if (k === 'svg') el.innerHTML = v;                       // only ever our own icon strings
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const c of kids.flat(3)) if (c != null && c !== false) el.append(c.nodeType ? c : document.createTextNode(curl(c)));
  return el;
}
/** A button that also answers a second finger: browsers send no click while another thumb is down. Taps act on touch, everything else on click. */
export function quick(el, act) {
  el.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });        // no late click to land on whatever opens next
  el.addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch') act(e); }); el.addEventListener('click', act); return el;
}
export const clear = (el, ...kids) => { el.replaceChildren(...kids.flat(3).filter((k) => k != null && k !== false).map((k) => (k.nodeType ? k : curl(k)))); return el; };

/* ---------- one clock for all interface motion ---------- */
const running = new Set();
let last = 0, raf = 0;
function frame(t) {
  const real = (t - last) / 1000 || 0.016, dt = Math.min(0.05, real); last = t;
  for (const fn of [...running]) if (fn(dt, real) === false) running.delete(fn);
  raf = running.size ? requestAnimationFrame(frame) : 0;
}
/** Run fn(dt, real) every frame until it returns false; dt is never more than 0.05, real is how long it was. Returns a stop function. */
export function every(fn) { running.add(fn); if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } return () => running.delete(fn); }
export const wait = (secs) => new Promise((ok) => { let t = 0; every((dt) => ((t += dt) >= secs ? (ok(), false) : true)); });
export function tween(secs, fn, ease = (k) => 1 - (1 - k) ** 3) {
  return new Promise((ok) => { let t = 0; fn(0); every((dt) => { t += dt; const k = secs <= 0 ? 1 : Math.min(1, t / secs); fn(ease(k)); if (k >= 1) { ok(); return false; } return true; }); });
}

export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

/** Torn sailcloth outline as a clip-path. edges: any of 't','r','b','l'. Same seed, same tear. */
export function torn(edges = 'b', seed = 1, bite = 9, step = 5) {
  let s = seed * 9301 + 49297; const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  const pts = [], n = Math.round(100 / step);
  const px = () => (rnd() * rnd() * bite).toFixed(1) + 'px', inv = (v) => `calc(100% - ${v})`;
  for (let i = 0; i <= n; i++) pts.push(`${((i / n) * 100).toFixed(1)}% ${edges.includes('t') ? px() : '0px'}`);
  for (let i = 1; i < 6; i++) pts.push(`${edges.includes('r') ? inv(px()) : '100%'} ${(i / 6) * 100}%`);
  for (let i = n; i >= 0; i--) pts.push(`${((i / n) * 100).toFixed(1)}% ${edges.includes('b') ? inv(px()) : '100%'}`);
  for (let i = 5; i > 0; i--) pts.push(`${edges.includes('l') ? px() : '0px'} ${(i / 6) * 100}%`);
  return `polygon(${pts.join(',')})`;
}
/** 73 -> '1 min', 4000 -> '1 h 6 min' */
export const clock = (secs = 0) => { const m = Math.max(1, Math.round(secs / 60)); return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${m % 60} min`; };
export const plain = (s) => String(s ?? '');
