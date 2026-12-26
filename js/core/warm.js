// Shader warm-up. Builds one of every omen and person of the region out of sight and compiles them with its own lights and fog, so the first battle,
// the first glide and the first impact never stop the game to do it. The materials are kept for good: three throws a program away with its last user.
// The bodies are kept as well: they wait in the pools (pool.js) and are the ones that walk on first.
import * as THREE from 'three';
import { allModes } from '../vfx/shaders.js';

const breathe = () => new Promise((ok) => setTimeout(ok, 0)), after = (ms) => new Promise((ok) => setTimeout(ok, ms));

/** How many of each kind might well roam about at once in a land with these zones: id -> number of light bodies worth having ready. */
export function roamers(zones, omens, grade) {
  const share = new Map(), about = { low: 3, med: 5, high: 7 }[grade] || 5; for (const z of zones || []) { const l = (z.spawns || []).filter((s) => omens.includes(s.omen)), t = l.reduce((n, s) => n + s.weight, 0); for (const s of l) share.set(s.omen, Math.max(share.get(s.omen) || 0, s.weight / t)); }
  return new Map([...share].map(([id, k]) => [id, Math.ceil(about * k) + 1]));
}

/** pool: the light bodies that roam. bodies: the full ones that fight. people: the cast. who() -> { omens, humans }: the ids to have ready where you are. */
export function createWarm(G, { who, pool, bodies, people }) {
  let kept = [], turn = 0;
  /** onProgress(0..1). show: the loading screen is up, so also draw one hidden frame (shadow shaders, the driver's own last-minute work) and paint the portraits. */
  return async function warm({ onProgress, show = false, ms = 9000 } = {}) {
    const { omens, humans } = who(), me = ++turn, group = new THREE.Group(), made = [], all = omens.length + humans.length, old = kept, r = G.renderer, grade = G.quality; let whole = false; kept = [];
    const keep = (m) => { if (m && !kept.includes(m)) { kept.push(m); m._free ??= m.dispose; m.dispose = () => {}; } };
    const send = (o) => r.compile(o, G.camera, G.scene);              // hands the shaders to the driver and goes on: it works through them on threads of its own while the next body is being built
    try {
      if (show) { send(G.scene); G.vfx.warm(); await breathe(); }
      G.player?.human.root.traverse((o) => { if (o.isMesh && !o.userData.isOutline) for (const m of [o.material].flat()) keep(m); });      // the body you are wearing was made last time, and stays
      for (const [i, id] of [...omens, ...humans].entries()) {
        const person = i >= omens.length, rig = (person ? people : bodies).take(id); made.push(rig); rig._who = id;      // one that came along from the last region is ready already
        if (id === 'hero') { rig.setCloak?.(true); rig.play('ring'); }
        rig.update(0.2); group.add(rig.root); send(rig.root); onProgress?.((i / all) * 0.6); await (show ? breathe() : after(60)); if (me !== turn) return;
      }
      G.vfx.warm(); if (r.extensions.has('KHR_parallel_shader_compile')) await Promise.race([r.compileAsync(group, G.camera, G.scene), after(ms)]); if (me !== turn) return;
      // the skins that statuses and tellings lay over a body: one of each, on the two ways a body can be built
      const st = G.vfx.stage, skins = allModes().filter(([f]) => f === 'skin').map(([, m]) => m), kinds = [made.find((m) => has(m, 'isSkinnedMesh')), made.find((m) => !has(m, 'isSkinnedMesh')), made.find((m) => has(m, 'isInstancedMesh'))];
      for (const rig of new Set(kinds.filter(Boolean))) { for (const m of skins) { const s = st.skin(rig, m, 'storm'); send(rig.root); Object.values(s.mats).forEach(keep); } st.forget(rig); }
      onProgress?.(0.8); await breathe();
      if (show) {
        const cam = G.camera, at = new THREE.Vector3(0, 0, -14).applyMatrix4(cam.matrixWorld); G.scene.add(group);
        made.forEach((m, i) => { m.root.position.set(at.x + ((i % 6) - 2.5) * 0.8, at.y + (Math.floor(i / 6) - 2) * 0.8, at.z); m.root.scale.setScalar(0.4); });
        // the whole island is in it too, far side and all: what has once been drawn is on the graphics card, and walking into town does not have to stop and carry it there. Drawn the size of a pea, since nobody is looking
        const was = [], port = r.getViewport(new THREE.Vector4()); group.traverse((o) => { was.push([o, o.visible, o.frustumCulled, o.castShadow]); o.frustumCulled = false; }); G.world.group.traverse((o) => { if (o.isLight) return; was.push([o, o.visible, o.frustumCulled, o.castShadow]); o.visible = true; o.frustumCulled = false; if (o.isMesh && o.material.isMeshToonMaterial && !o.userData.isOutline) o.castShadow = true; });        // whatever may throw a shadow some day throws one now: that takes a shader of its own as well
        try { r.setViewport(0, 0, 8, 8); r.render(G.scene, cam); } finally { r.setViewport(port); for (const [o, v, f, c] of was) { o.visible = v; o.frustumCulled = f; o.castShadow = c; } G.scene.remove(group); } await breathe();
        for (const [i, m] of made.entries()) { m.root.position.set(0, 0, 0); m.root.scale.setScalar(1); if (m._who === 'hero') m.setCloak(false); await G.ui?.pics?.prime(i < omens.length ? 'omen' : 'person', m._who, m); group.add(m.root); onProgress?.(0.8 + (i / all) * 0.2); }
        for (const p of r.info.programs) p.getUniforms();              // three asks the driver for these the first time each is drawn with, one slow question after another: better now than in the first battle
      }
      whole = true;
    } catch (e) { console.warn('warm-up skipped:', e.message); } finally {
      group.traverse((o) => { if (o.isMesh) for (const m of [o.material].flat()) if (!o.userData.isOutline) keep(m); });
      made.forEach((m, i) => { const to = whole && me === turn ? (i < omens.length ? bodies : people) : null; if (to) to.give(m, grade); else m.dispose(); });
      if (show && pool) { // roaming omens wear the light finish; battles get the full one. As many of each as might well be about at once
        for (const [id, n] of roamers(G.world.zones, omens, grade)) { pool.stock(id, n); await breathe(); }
      }
      const still = new Set(kept); for (const m of old) if (m._free && !still.has(m)) m._free.call(m); onProgress?.(1);
    }
  };
}
const has = (rig, kind) => { let y = false; rig.root.traverse((o) => { if (o[kind] && !o.userData.isOutline) y = true; }); return y; };
