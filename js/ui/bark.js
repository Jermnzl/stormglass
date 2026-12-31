// A word in passing: a scrap of paper over somebody's head, gone again before you have quite read it. Nothing waits for it, and nothing can be clicked.
//   const bark = createBark(G, root)      bark(text, () => ({ x, y, z }) of the top of their head, secs)
import * as THREE from 'three';
import { h, every } from './dom.js';

const v = new THREE.Vector3(), up = [];
export function createBark(G, root) {
  return (text, at, secs = 1.4 + text.length * 0.055) => {
    if (up.length > 2) return false; const el = h('div.bark', { 'aria-hidden': true }, h('span.cut', text)); root.prepend(el); up.push(el); let t = 0;
    every((dt) => {
      const p = at(), c = G.camera; t += dt; const quiet = G.story?.busy || G.battles?.active || G.busy; if (quiet) t = Math.max(t, secs); if (!p || !c || t > secs + 0.25) { el.remove(); up.splice(up.indexOf(el), 1); return false; }
      v.set(p.x, p.y, p.z).project(c); const W = root.clientWidth, H = root.clientHeight, far = Math.hypot(p.x - c.position.x, p.y - c.position.y, p.z - c.position.z), off = v.z > 1 || Math.abs(v.x) > 1.05 || Math.abs(v.y) > 1.1 || far > 17, half = el.offsetWidth / 2 + 8;
      const x = Math.min(W - half, Math.max(half, (v.x + 1) / 2 * W)), y = Math.max(el.offsetHeight + 8, (1 - v.y) / 2 * H); el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -100%) scale(${Math.max(0.78, Math.min(1, 7.5 / far)).toFixed(3)})`; el.style.opacity = off ? 0 : Math.min(1, t * 7, (secs + 0.25 - t) * 5); return true;
    }); return true;
  };
}
