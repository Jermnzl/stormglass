// Small painted pictures of omens and people, taken from the real models with one shared off-screen camera and kept as canvases.
// Anything not available yet falls back to a foundry stamp, so the interface never waits on a model. Only what is on the screen gets painted, and one picture a frame at most: a Ledger of thirty pages opens at once.
import { h, every } from './dom.js';
import { icon, stamp } from './icons.js';
import { CAST, stampOf } from './lore.js';

export function createPortraits(G) {
  const cache = new Map(); let kit = null, omens = null, humans = null;
  const mods = Promise.allSettled([import('../creatures/index.js'), import('../humans/index.js')]).then(([a, b]) => { omens = a.value; humans = b.value; });

  async function studio() {
    if (kit) return kit;
    const THREE = G.THREE || (await import('three')), { testLights } = await import('../core/toon.js');
    const scene = new THREE.Scene(); testLights(scene);
    let r = G.renderer; if (!r) { r = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true }); }
    kit = { THREE, scene, r, cam: new THREE.PerspectiveCamera(24, 1, 0.05, 60) };
    return kit;
  }
  async function paint(key, make, frame, size = 256, lent = false) {
    const { THREE, scene, r, cam } = await studio(), obj = make(), off = [];
    obj.root.traverse((m) => { if (m.visible && (m.isSprite || m.material?.blending === THREE.AdditiveBlending)) { m.visible = false; off.push(m); } });   // glows turn into grey boxes on paper
    if (obj.face) obj.face.blinkAt = Infinity;                       // nobody is caught mid-blink
    scene.add(obj.root); obj.play?.('idle'); obj.update?.(0.4); obj.root.updateMatrixWorld(true);
    frame(obj, cam, THREE); cam.updateMatrixWorld(true); cam.updateProjectionMatrix();
    const px = size, rt = new THREE.WebGLRenderTarget(px, px, { samples: 4, colorSpace: THREE.SRGBColorSpace }), buf = new Uint8Array(px * px * 4);
    const keep = { t: r.getRenderTarget(), c: r.getClearColor(new THREE.Color()).clone(), a: r.getClearAlpha(), s: r.shadowMap.enabled, x: r.xr?.enabled };
    r.shadowMap.enabled = false; r.setRenderTarget(rt); r.setClearColor(0, 0); r.clear(); r.render(scene, cam); r.readRenderTargetPixels(rt, 0, 0, px, px, buf);
    r.setRenderTarget(keep.t); r.setClearColor(keep.c, keep.a); r.shadowMap.enabled = keep.s;
    scene.remove(obj.root); if (lent) { for (const m of off) m.visible = true; if (obj.face) obj.face.blinkAt = 1; } else obj.dispose?.(); rt.dispose();
    const c = document.createElement('canvas'); c.width = c.height = px; const g = c.getContext('2d'), im = g.createImageData(px, px);
    let ink = 0; for (let y = 0; y < px; y++) for (let x = 0; x < px; x++) { const s = ((px - 1 - y) * px + x) * 4, d = (y * px + x) * 4, q = buf[s + 3], a = q < 24 ? 0 : q; ink += a; for (let k = 0; k < 3; k++) im.data[d + k] = buf[s + k]; im.data[d + 3] = a; }
    if (!ink) return null; g.putImageData(im, 0, 0); return c;
  }
  const frameOmen = (o, cam, T) => {
    const box = new T.Box3(), at = [[], [], []], [a, b, c3] = [new T.Vector3(), new T.Vector3(), new T.Vector3()], n = new T.Vector3(); let all = 0;
    o.root.traverse((m) => {
      if (!m.isMesh || m.userData.isOutline || !m.visible) return; box.expandByObject(m); if (m.material.transparent) return; const ix = m.geometry.index, tris = Math.floor((ix ? ix.count : m.geometry.attributes.position.count) / 3), step = Math.max(1, Math.floor(tris / 700)), v = (i, to) => m.getVertexPosition(ix ? ix.getX(i) : i, to).applyMatrix4(m.matrixWorld);
      for (let t = 0; t < tris; t += step) { v(t * 3, a); v(t * 3 + 1, b); v(t * 3 + 2, c3); const w = n.subVectors(b, a).cross(c3.clone().sub(a)).length() * step; if (!(w > 0)) continue; a.add(b).add(c3).divideScalar(3); at[0].push([a.x, w]); at[1].push([a.y, w]); at[2].push([a.z, w]); all += w; }
    });
    // a kite's string, a glow or a long tail is no reason to make the rest of them small: where nearly all of what there is to see fills much less room than its farthest tips, the picture is of that
    if (all > 0) {
      const ends = at.map((l) => { l.sort((p, q) => p[0] - q[0]); let s = 0, lo = l[0][0], hi = l.at(-1)[0], in_ = false; for (const [x, w] of l) { s += w; if (!in_ && s > all * 0.015) { lo = x; in_ = true; } if (s > all * 0.985) { hi = x; break; } } const pad = (hi - lo) * 0.08; return [lo - pad, hi + pad]; }), big = (q) => Math.max(q.max.y - q.min.y, Math.hypot(q.max.x - q.min.x, q.max.z - q.min.z) * 0.78), body = new T.Box3(new T.Vector3(...ends.map((e) => e[0])), new T.Vector3(...ends.map((e) => e[1])));
      if (big(box) > big(body) * 1.35) box.copy(body);
    }
    const c = box.getCenter(new T.Vector3()), s = box.getSize(new T.Vector3()), d = Math.max(s.y, Math.hypot(s.x, s.z) * 0.78) / (2 * Math.tan((cam.fov * Math.PI) / 360)) * 1.2;
    cam.position.set(c.x + d * 0.5, c.y + d * 0.2, c.z + d * 0.86); cam.lookAt(c);
  };
  const frameHead = (o, cam, T) => {
    const H = o.height || 1.7, y = H * 0.855, d = H * 0.98; cam.position.set(d * 0.4, y + 0.03, d); cam.lookAt(0, y, 0.02);
  };
  const turns = [], turn = () => new Promise((ok) => { if (turns.push(ok) === 1) every(() => { turns.shift()(); return turns.length > 0; }); });
  /** now: do not wait for a frame of its own. The loading screen has none to give. */
  /** A picture that came out empty is not remembered (a phone may still be busy with its shaders): the next to ask tries again. */
  const keep = (key, work) => { const p = work.catch((e) => { console.warn('picture', key, e?.message); return null; }).then((c) => { if (!c && cache.get(key) === p) cache.delete(key); return c; }); cache.set(key, p); return p; };
  const get = ({ key, make, frame, first }, now) => {
    if (!cache.has(key)) keep(key, mods.then(async () => { if (key[0] === 'o') await omens.loadOmens([key.slice(2).replace(/!$/, '')]); else await humans.loadHumans([key.slice(2, -1)]); await first?.(); if (!now) await turn(); return paint(key, make, frame); }));
    return cache.get(key);
  };
  let waiting = [], since = 0; const seen = (el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.bottom > -60 && r.top < innerHeight + 60 && r.right > 0 && r.left < innerWidth; };
  function glance() { // whoever has come into view gets painted; whoever never made it on to the page is forgotten
    for (const q of waiting) if (q.el.isConnected && seen(q.el)) { q.gone = true; q.put(); } else if (!q.el.isConnected) q.gone = ++q.lost > 20;
    waiting = waiting.filter((q) => !q.gone); return waiting.length > 0;
  }
  const fit = (el, pic, fallback) => {
    el.append(fallback);
    let tries = 0; const put = () => get(pic).then((c) => { if (!c) { setTimeout(queue, Math.min(2000, 300 * ++tries)); return; } /* for as long as it is on the page: it used to give up after five, and the stamp stayed */ const k = document.createElement('canvas'); k.width = k.height = Math.min(256, Math.round((el.clientWidth || 128) * Math.min(2, devicePixelRatio || 1) * 1.25)); const g = k.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, k.width, k.height); el.replaceChildren(k); el.classList.add('painted'); });
    const queue = () => { if (waiting.push({ el, put, lost: 0 }) === 1) every((dt) => ((since += dt) < 0.07 ? true : ((since = 0), glance()))); };
    if (cache.has(pic.key)) put(); else queue();
    return el;
  };
  const mark = (svg) => h('span.mark', { svg });
  /** The hero comes in two looks, and so does whoever dresses for the desert. */
  const faceKey = (who, look) => 'h:' + who + look, dressed = (who, look) => (who === 'hero' ? look : G.region?.looks?.[who] || G.story?.entities?.find?.((e) => (e.human || e.id) === who && e.look)?.look || 'A'), head = (who, look) => ({ key: faceKey(who, look), make: () => humans.makeHuman(who, { look, quality: 'med' }), frame: frameHead });
  return {
    /** A framed picture of an omen. unseen: solid ink silhouette. */
    omen(id, { unseen = false, cls = '' } = {}) {
      const el = h('span.pic' + (cls ? '.' + cls : '') + (unseen ? '.unseen' : ''), { 'aria-hidden': true });
      return fit(el, { key: 'o:' + id, make: () => omens.makeOmen(id, { quality: 'med' }), frame: frameOmen }, mark(stamp(unseen ? 'none' : 'bell', unseen ? '#8694a3' : '#7ff0dc')));
    },
    /** The one you began with, as it is when it keeps its promise. Until you have seen that, ink. */
    oath(id, { unseen = false } = {}) {
      const el = h('span.pic' + (unseen ? '.unseen' : ''), { 'aria-hidden': true }); let dress = null;
      return fit(el, { key: 'o:' + id + '!', make: () => { const m = omens.makeOmen(id, { quality: 'med' }), o = dress.oathlit(m, { quality: 'low' }); o.set(1); m.root.getObjectByName('vow').visible = false; return m; }, frame: frameOmen, first: async () => { dress = await import('../creatures/oathlit.js'); } }, mark(stamp('none', '#8694a3')));
    },
    /** The same, to be tapped: then you hear it. key: how it looks (lookOf). */
    voiced(id, key = id) { return h('button.heard', { 'aria-label': 'Hear its voice', title: 'Hear its voice', onclick: () => G.audio?.cry?.(id) }, this.omen(key), h('span.ear', { svg: icon('voice') })); },
    person(who, { look = G.state?.look || 'A' } = {}) {
      const c = CAST[who] || CAST.hero; if (c.omen) return this.omen(c.omen); const [body, as] = c.as || [who, dressed(who, look)];
      return fit(h('span.pic.person', { 'aria-hidden': true, style: { '--c': c.colour } }), head(body, as), mark(stamp(CAST[who] ? stampOf(who) : c.stamp, c.colour)));
    },
    /** Paint a model somebody else has built, while the loading screen is up. It is given back as it was. */
    async prime(kind, id, model, look = model.look_ || 'A') { const key = kind === 'omen' ? 'o:' + id : faceKey(id, look); if (!cache.has(key)) keep(key, paint(key, () => model, kind === 'omen' ? frameOmen : frameHead, 256, true)); await cache.get(key); if (id === 'hero') await get(head('hero', look === 'A' ? 'B' : 'A'), true); return cache.get(key); },
    forget() { cache.clear(); },
  };
}
