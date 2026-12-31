// An omen that reached its level in a battle you lost, or ran from, never got the chance to change shape there. It does so here instead:
// out walking, the first quiet moment that it is on its feet. And once in a journey, after the Ringwood (chapter six), the one you began with, grown, keeps its promise: from then on it can do that in battle.
import * as THREE from 'three';
import { OMENS, canEvolve, displayName, evolveMon, lookOf } from '../data/omens.js';
import { MOVES, firstOf } from '../data/moves.js';
import { floorAt } from './ground.js';

export function createGrow(G, { bodies, loadOmens }) {
  let body = null, made = null; const eye = new THREE.Vector3(), at = new THREE.Vector3(), try_ = new THREE.Vector3();
  const ready = () => G.state.party.find((m) => m.hp > 0 && canEvolve(m)) || null;
  /** The promise is due: { mon, full, vow }, or null. */
  const due = () => { if (!G.state.flags?.fwilda || G.state.flags.oathlit) return null; const f = firstOf(G.state); return f && f.mon.id === f.full && f.mon.hp > 0 && G.state.party.includes(f.mon) ? f : null; };
  const lines = async (...text) => { for (const t of text) await G.ui.dialogue.say({ who: null, name: '', text: t }); G.ui.dialogue.close(); };
  /** Open, level ground a few steps off, ahead of you if there is any. */
  function find(r) {
    const p = G.player.pos, y = G.player.yaw;
    for (const d of [r + 1.7, r + 2.6]) for (const a of [0, 0.7, -0.7, 1.4, -1.4, 2.2, -2.2, 3.14]) {
      const x = p.x + Math.sin(y + a) * d, z = p.z + Math.cos(y + a) * d, g = floorAt(G.world, x, z, p.y); if (!(Math.abs(g - p.y) < 0.5) || g < 0.02) continue;
      try_.set(x, g + 0.05, z); G.world.resolve(try_, r, -1); if (Math.hypot(try_.x - x, try_.z - z) < 0.05) return at.set(x, g, z);
    }
    return at.set(p.x + Math.sin(y) * 2.4, p.y, p.z + Math.cos(y) * 2.4);
  }
  /** Nothing thin about the lens or on the way to it: posts, fences and bent trees do not stop a lens, but close to it they hide everything. */
  const bare = (mid, k) => [[0.04, 1.1], [0.24, 0.7], [0.48, 0.4], [0.65, 0.3]].every(([t, r]) => { try_.copy(mid).lerp(eye, k - t); const x = try_.x, z = try_.z; try_.y = G.world.heightAt(x, z) + 0.05; G.world.resolve(try_, r, -1); return Math.hypot(try_.x - x, try_.z - z) < 0.05; });
  /** A lens with a clear view of the place. */
  function lens(h) {
    const back = Math.max(4.6, h * 2.9) * ((G.camera.aspect || 1.6) < 1 ? 1.3 : 1), away = Math.atan2(at.x - G.player.pos.x, at.z - G.player.pos.z), mid = new THREE.Vector3(at.x, at.y + h * 0.62, at.z); let best = null, room = 0;
    for (const a of [2.3, -2.3, 1.7, -1.7, 2.8, -2.8, 1.1, -1.1]) { eye.set(at.x + Math.sin(away + a) * back, at.y + h * 0.62 + 0.9, at.z + Math.cos(away + a) * back); let k = G.world.raycastCamera ? Math.min(1, G.world.raycastCamera(mid, eye) / mid.distanceTo(eye)) : 1; if (!bare(mid, k)) k *= 0.8; if (k > room + 0.05) { room = k; best = eye.clone(); } if (k > 0.97) break; }
    return { from: mid.clone().lerp(best || eye, Math.max(0.35, room - 0.04)), look: mid };
  }
  const stand = (id, yaw) => { const o = bodies.take(id); made = G.quality; o.root.position.copy(at); o.root.rotation.y = yaw; G.scene.add(o.root); return o; };
  const leave = () => { if (body) bodies.give(body, made); body = null; };
  async function change(mon) {
    const from = mon.id, to = canEvolve(mon), name = displayName(mon), kind = OMENS[to].name; await loadOmens([from, to]); const h = OMENS[to].height; find(Math.min(1.3, 0.45 + h * 0.4)); const s = lens(h), yaw = Math.atan2(s.from.x - at.x, s.from.z - at.z) - 0.35;
    body = stand(lookOf(mon), yaw); body.play('appear'); G.player.face(at); G.audio.cry(from); await G.cutscene({ ...s, secs: 0.7, exact: true });
    await lines(`${name} is changing. The old story isn’t big enough for it any more.`);
    G.audio.sfx('evolve'); await G.vfx.evolve(body, () => { leave(); body = stand(lookOf(mon, to), yaw); body.play('appear'); G.audio.cry(to); });
    const done = evolveMon(mon); if (!done) return; G.state.seen[to] = G.state.caught[to] = true; if (mon.rare) (G.state.rare ||= {})[to] = true; body.play('happy'); G.audio.sfx('level'); G.ui.hud.setParty(G.state.party); const now = displayName(mon);
    await lines(`${name} has become ${mon.name ? 'a ' + kind : kind}!`, ...done.learned.map((x) => (x.replaced ? `${now} learns ${MOVES[x.move].name}, and sets ${MOVES[x.replaced].name} aside.` : x.slot < 0 ? `${now} learns ${MOVES[x.move].name}. It is written in the Ledger for later.` : `${now} learns ${MOVES[x.move].name}!`)));
    await G.vfx.depart(body);
  }
  async function promise({ mon, full, vow }) {
    const name = displayName(mon), [{ oathlit, OATHLIT }] = await Promise.all([import('../creatures/oathlit.js'), loadOmens([full])]), h = OMENS[full].height; find(Math.min(1.5, 0.45 + h * 0.4)); const s = lens(h), yaw = Math.atan2(s.from.x - at.x, s.from.z - at.z) - 0.35; G.player.face(at);
    body = stand(lookOf(mon), yaw); const o = oathlit(body, { vow, quality: G.quality }); try {
      body.play('appear'); G.audio.cry(full); await G.cutscene({ ...s, secs: 0.7, exact: true });
      await lines(`${name} has stopped. It’s looking at you, and it won’t walk on.`, 'On your very first day, in Oda’s yard, you made this omen a promise.', `You’ve never said it again, out loud. You say it now: ${vow}`);
      G.playerAnim?.('command'); G.audio.sfx('evolve'); await G.vfx.oath(body, (k) => { o.set(k); if (k === 1) body.play('happy'); }); G.playerAnim?.('idle');
      await lines('The words light up. They were never gone. They go round it, and round it, and they don’t stop.', `${name} is OATHLIT. It was only waiting to be asked.`);
      for (let k = 20; k >= 0; k--) { o.set(k / 20); await G.ui.wait(0.035); } G.audio.sfx('chime_seal', { vol: 0.5 });
      await lines('And then it’s just itself again. That much light doesn’t last.', `When ${name} fights, the bond between you fills up. It fills faster when things go badly.`, 'When it’s full, press Oath. It’s your turn, no matter what, and for three turns hardly anything can hurt it.', 'It only works once in a battle. So choose your moment.');
    } finally { o.off(); } G.state.flags.oathlit = true; G.ui.toast(`${name} can keep the oath now`, { icon: 'star' }); await G.vfx.depart(body);
  }
  return {
    ready: () => ready() || due(), update(dt) { body?.update(dt); },
    /** Everybody who is due. Call with nothing else going on. */
    async run() {
      G.busy = true; G.ui.hud.prompt(null); G.ui.hud.show(false); G.ui.touch?.show?.(false);
      try { for (let m = ready(), n = 0; m && n < 6; m = ready(), n++) await change(m); const f = due(); if (f) await promise(f); }
      catch (e) { console.error('growing', e); for (let m = ready(); m; m = ready()) evolveMon(m); if (due()) G.state.flags.oathlit = true; }
      finally { leave(); G.ui.dialogue.close(); await G.cutscene(null); G.ui.hud.show(true); G.ui.touch?.show?.(true); G.ui.hud.setParty(G.state.party); G.busy = false; G.save(); }
    },
  };
}
