// Omens roaming the land: spawn around the player, wander, notice, charge or bolt.
import * as THREE from 'three';
import { OMENS, lookOf } from '../data/omens.js';
import { wildLevel, isleLevel } from '../data/foes.js';
import { regionOf } from '../region.js';
import { afar } from './refine.js';
const NATURE = { drumlin: 'bold', gorrumble: 'bold', gullrag: 'bold', fulgrub: 'calm', sulkie: 'curious', gorselope: 'shy', cairnling: 'calm', nettlewick: 'shy', tollkin: 'curious', stokit: 'curious',
  tarryshell: 'calm', kitelet: 'shy', kitewyrm: 'calm', harkhare: 'shy', moltumble: 'calm', jackalamp: 'bold', mirrikin: 'curious', tesserwing: 'shy', shroudsail: 'bold', murmaw: 'curious',
  blotwink: 'curious', douterel: 'shy', gaslynx: 'shy', nobodkin: 'curious', knockerby: 'calm', sedgeotter: 'shy', sluicetoad: 'calm', peatwyrm: 'bold', wickerwhelm: 'calm', shrinewing: 'shy',
  harkenjack: 'shy', crucibeetle: 'calm', wayjackal: 'curious', petrelic: 'bold', archaeopetrel: 'bold', hailfellow: 'bold', errata: 'shy', palimpseer: 'calm', mizzle: 'curious', cumulorca: 'calm', strikewood: 'calm', forgetmeknot: 'curious', plinthwalker: 'calm', aurorochs: 'shy',
  mufflin: 'curious', wrapscallion: 'curious', snowdrip: 'shy', avalanthus: 'calm', tobogglin: 'bold', tuskboggan: 'bold', narwhelk: 'curious', narwhorl: 'calm', filigrebe: 'shy', whitherwight: 'curious', yakkordion: 'calm', grimelet: 'shy', beaconifer: 'calm',
  clingle: 'bold', briarbeau: 'curious', mushlet: 'shy', chanterelder: 'calm', twigget: 'calm', stiltimber: 'calm', nibbet: 'curious', motheaten: 'shy', acornet: 'shy', oakestra: 'calm', posthaste: 'calm', ambergast: 'calm', lingerloth: 'calm' };
const tmp = new THREE.Vector3(), BODY = 0.35, WIND = 0.8;      // seconds a bold one stands and glares, with the warning over its head (js/ui/hud.js), before it comes for you
const plains = new WeakMap();
/** From a few steps away nobody sees the small corners of an omen, nor misses more shadow than the dark patch at its feet. */
function plainer(rig, on) {
  rig.root.traverse((o) => { if (!o.isSkinnedMesh || !(o.geometry.index?.count > 1500 || o.userData.fine)) return; const g = (o.userData.fine ||= o.geometry); if (on && !plains.has(g)) plains.set(g, afar(g, (rig.height || 1) * 0.028)); o.geometry = on ? plains.get(g) : g; if (o.userData.casts ??= o.castShadow) o.castShadow = !on; });
}
export const TILT = { gullrag: 0, nettlewick: 0, cairnling: 0.35, drumlin: 0.5, tollkin: 0.8, stokit: 0.5, kitelet: 0, kitewyrm: 0, tesserwing: 0, shroudsail: 0, mirrikin: 0.3, murmaw: 0.3, harkhare: 0.6, douterel: 0.2, nobodkin: 0, knockerby: 0.2, shrinewing: 0, cairnwright: 0.35, petrelic: 0, archaeopetrel: 0, errata: 0.3, mizzle: 0, cumulorca: 0, hailfellow: 0.2, forgetmeknot: 0.3, plinthwalker: 0.2, whitherwight: 0, beaconifer: 0, filigrebe: 0.2, snowdrip: 0.3 };      // how far a body leans with the hill: things on wing or on two legs less than things on four
export function createWilds(G, makeMon, pool) {
  const list = []; let cool = 2, hold = 0;
  const zoneAt = (x, z, y) => (G.world.zones || []).find((q) => q.contains(x, z, y));      // y: a cellar has another zone than the hill over it
  const night = () => G.state.time < 6 || G.state.time > 19;
  /** Once the chapter is over, the two legends left in Oda's locker turn up now and then on open ground. */
  const strays = (z) => {
    const f = G.state.flags; if (!f.end || !['meadow', 'wrackline'].includes(z.id) || Math.random() >= 0.05) return null;
    const left = ['drumlin', 'tollkin', 'stokit'].filter((id) => !f['took_' + id]); return left.length && left.length < 3 ? { omen: left[Math.floor(Math.random() * left.length)], min: 8, max: 11 } : null;
  };
  const pick = (z) => {
    const s = strays(z); if (s) return s;
    const ok = z.spawns.filter((s) => OMENS[s.omen] && (!s.when || (s.when === 'night') === night())); let r = Math.random() * ok.reduce((a, s) => a + s.weight, 0);
    return ok.find((s) => (r -= s.weight) <= 0) || ok[0];
  };
  /** Stormlit (js/creatures/rare.js): it glitters, so that you see it from afar, and the first time you come near there is a sound and a word about it. */
  function glitter(w, d, dt) {
    if (d > 38 || G.busy) return; if (!w.told && d < 30) { w.told = true; G.audio?.sfx('shard', { vol: 0.8 }); G.ui?.toast?.(`Look, a stormlit ${OMENS[w.id].name}! You hardly ever see one.`, { icon: 'star', secs: 3.5 }); }
    if ((w.gleam = (w.gleam ?? 0) - dt) > 0) return; w.gleam = 2.2; const q = w.model.root.position; G.vfx?.burst(tmp.set(q.x, q.y + w.model.height * 0.7, q.z), 'dawn');
  }
  /** Now and then one of the calm ones nearby says something, softly, from where it stands. One at a time. */
  let quiet = 4; function chatter(dt, p) {
    if ((quiet -= dt) > 0) return; const near = list.filter((w) => w.alert <= 0.5 && w.model.root.visible && w.model.root.position.distanceTo(p.pos) < 20), w = near[Math.floor(Math.random() * near.length)]; quiet = w ? 7 + Math.random() * 9 : 1.5;
    if (w) G.audio?.cry?.(w.id, { pos: w.model.root.position, vol: 0.65, pitch: 0.97 + Math.random() * 0.06 });
  }
  function drop(w) { if (w.made) pool.give(w.model, w.made); else w.model.dispose(); const i = list.indexOf(w); if (i >= 0) list.splice(i, 1); }
  /** Going too fast on the slipboard to meet anybody: they hear it coming and jump clear. */
  const rushing = (p) => !!p.board?.on && !p.gliding && Math.hypot(p.vel.x, p.vel.z) > 5.5;
  function spawn(p) {
    const rush = rushing(p), ahead = rush ? Math.atan2(p.vel.z, p.vel.x) : 0;      // at that pace, only what appears well ahead will still be there when you pass
    for (let i = 0; i < 8; i++) {
      const a = rush ? ahead + (Math.random() - 0.5) * 2.2 : Math.random() * 6.283, d = rush ? 24 + Math.random() * 14 : 14 + Math.random() * 16, x = p.x + Math.cos(a) * d, z = p.z + Math.sin(a) * d, h = G.world.heightAt(x, z), zone = zoneAt(x, z, h);
      if (!zone?.spawns?.length || h < 0.25 || Math.abs(h - p.y) > 9 || G.slides?.bare(x, h, z) || G.rings?.bare(x, h, z) || G.holds?.bare(x, h, z)) continue;
      const g = G.world.resolve(tmp.set(x, h + 0.1, z), BODY, -1), y = g.ground; if (g.water || g.steep || Math.hypot(tmp.x - x, tmp.z - z) > 0.05) continue;      // not inside a boulder, not on a cliff face
      let s = pick(zone); for (let k = 0; s && k < 5 && !pool.count(s.omen); k++) s = pick(zone); if (!s) return;      // somebody whose body is ready, if there is one: making a new one stops the game for a moment
      const level = (regionOf(G.state) === 'isle' ? isleLevel : wildLevel)(s, Math.max(0, ...G.state.party.map((m) => m.level))), mon = makeMon(s.omen, level); if (Math.random() < api.odds) mon.rare = true; const model = pool.take(lookOf(mon));
      model.root.position.set(x, y, z); model.root.rotation.y = Math.random() * 6.283; G.scene.add(model.root); model.play('appear');
      list.push({ id: s.omen, mon, model, made: G.quality, mood: NATURE[s.omen] || 'calm', t: 1 + Math.random() * 3, dir: 0, go: 0, alert: 0, shut: 0, full: undefined }); return;
    }
  }
  /** Lie with the ground: nose up on the way uphill, all four feet on it. The contact shadow has already felt which way it leans. */
  function lean(w, k) {
    const m = G.ground?.under(w.model), f = TILT[w.id] ?? 0.9, r = w.model.root.rotation; if (!m || !f) return; r.order = 'YXZ';
    r.x += (-Math.max(-0.42, Math.min(0.42, m.up)) * f - r.x) * k; r.z += (Math.max(-0.42, Math.min(0.42, m.side)) * f - r.z) * k;
  }
  const turn = (w, dt) => { const r = w.model.root.rotation; r.y += Math.atan2(Math.sin(w.dir - r.y), Math.cos(w.dir - r.y)) * Math.min(1, dt * 8); };
  const api = {
    list, drop, /** How many are stormlit. Anybody who only runs about meets 1500 omens an hour (400 in ordinary play), so this is about one an hour. */ odds: 1 / 400,
    /** kept: a stormlit one stays where it is. */ clear(kept) { for (const w of [...list]) if (!(kept && w.mon.rare)) drop(w); },
    /** The water has moved: whoever it has caught slips away. */ drown() { for (const w of [...list]) { const q = w.model.root.position, g = G.world.resolve(tmp.set(q.x, q.y, q.z), 0.1, -1); if (g.water || g.ground - q.y > 0.6) drop(w); } },
    /** Returns the omen that touched the player this frame, or null. */
    update(dt, p, active) {
      const cap = { low: 3, med: 5, high: 7 }[G.quality], rush = rushing(p), talk = !!G.story?.busy; cool -= dt; let touch = null; if (talk) hold = 3; else if (active) hold -= dt; active &&= hold <= 0;      // whoever has just been talking gets a moment to look round
      if (active && !G.busy) chatter(dt, p);
      if (active && cool <= 0 && list.length < cap && G.state.flags.juno1) { cool = 1.2; spawn(p.pos); }
      for (let i = list.length - 1; i >= 0; i--) {
        const w = list[i];
        const q = w.model.root.position, dx = p.pos.x - q.x, dz = p.pos.z - q.z, d = Math.hypot(dx, dz);
        if (d > (w.mon.rare ? 90 : 46)) { drop(w); continue; }
        w.t -= dt; w.model.update(dt); if (w.mon.rare) glitter(w, d, dt);
        const near = active && d < (w.mood === 'shy' ? 7 : 8) && Math.abs(p.pos.y - q.y) < 2.5; w.alert = near ? Math.min(1, w.alert + dt * 2) : Math.max(0, w.alert - dt);
        let sp = 0; const over = rush && active && d < 6.5 && (p.vel.x * -dx + p.vel.z * -dz) > 0;
        if (over) { const side = p.vel.x * -dz + p.vel.z * dx > 0 ? 1 : -1; w.dir = Math.atan2(-p.vel.z * side, p.vel.x * side); w.alert = 1; w.shut = 0; sp = 5.2; }      // straight out of the way, whichever side is nearer
        else if (w.alert > 0.5 && w.mood === 'bold') { w.dir = Math.atan2(dx, dz); if (!w.hunt) { w.hunt = true; w.wind = WIND; G.audio?.cry(w.id, { pos: q, vol: 0.8 }); } sp = (w.wind -= dt) > 0 ? 0 : 3.9; }
        else if (w.alert > 0.5 && w.mood === 'shy') { w.dir = Math.atan2(-dx, -dz); sp = 4.4; }
        else if (w.alert > 0.5 && w.mood === 'curious') { w.dir = Math.atan2(dx, dz); sp = d > 3 ? 1.3 : 0; }
        else if (w.t <= 0) { w.t = 1.5 + Math.random() * 3.5; w.go = Math.random() < 0.6 ? 0.9 : 0; w.dir += (Math.random() - 0.5) * 3; } 
        if (w.alert <= 0.5 || over) w.hunt = false; if (w.alert <= 0.5 && !over) sp = w.go; if (talk && d < 5) { w.hunt = false; if (w.shut <= 0) w.dir = Math.atan2(-dx, -dz); sp = 1.6; }      /* nobody wild stands about in the middle of a talk */ if ((w.shut -= dt) > 0) sp = 0;
        if (w.hunt && w.wind > 0) turn(w, dt);
        if (sp) {
          // the same step a walker would take: round whatever is solid, up kerbs and decks, never off a ledge or into the sea
          const g = G.world.resolve(tmp.set(q.x + Math.sin(w.dir) * sp * dt, q.y, q.z + Math.cos(w.dir) * sp * dt), BODY, -1), made = Math.hypot(tmp.x - q.x, tmp.z - q.z);
          const go = g.ground > 0.2 && !g.water && !g.steep && Math.abs(g.ground - q.y) < 0.6 && zoneAt(tmp.x, tmp.z, g.ground) && !G.slides?.bare(tmp.x, g.ground, tmp.z) && !G.rings?.bare(tmp.x, g.ground, tmp.z) && !G.holds?.bare(tmp.x, g.ground, tmp.z); if (go) q.set(tmp.x, g.ground, tmp.z);
          turn(w, dt);
          if (!go || made < sp * dt * 0.35) { w.shut = 0.6; w.dir += 1.5 + Math.random(); w.t = 1.2; }      // no way on: stand and think again, never run on the spot
        }
        lean(w, 1 - Math.exp(-10 * dt));
        const a = sp > 2 ? 'run' : sp > 0 ? 'walk' : 'idle'; if (w.anim !== a) { w.anim = a; w.model.play(a); }
        w.model.root.visible = d < (w.mon.rare ? 70 : 42); const full = d < (w.full ? 17 : 14); if (full !== w.full) { w.full = full; if (G.world.deep && G.quality !== 'high') plainer(w.model, !full); }
        if (active && !rush && d < 0.7 + w.model.radius && Math.abs(p.pos.y - q.y) < 1.6) touch = w;
      }
      return touch;
    },
  };
  return api;
}
