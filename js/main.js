// Omens of Stormglass: boot, main loop, encounters, battles, saves. See CONTRACT.md for how the parts fit.
import { noDoors } from './core/doors.js';
import * as THREE from 'three';
import { view, layout, turn, setFull } from './core/view.js';
import { createBus } from './core/bus.js';
import { createInput } from './core/input.js';
import { takeUp, follows, loadSave, writeSave, settle, peekLocal, takeSave, account, lookAgain } from './core/save.js';
import { toCode } from './core/code.js';
import { about } from './ui/journey.js';
import { REGIONS, MEANWHILE, regionOf, hereOf, abroad, portsOf, newPort, reachOf, lastChapter } from './region.js';
import { createPlayer, createFollowCam } from './core/player.js';
import { lensNear } from './core/toon.js';
import { createWarm, roamers } from './core/warm.js';
import { createPace } from './core/pace.js';
import { createFps } from './ui/fps.js';
import { createPool } from './core/pool.js';
import { createGround } from './core/ground.js';
import { createLand } from './core/land.js';
import { oathOf } from './data/moves.js';
import { createGrow } from './core/grow.js';
import { createGlow } from './core/glow.js';
import { createRace, FOOT } from './core/race.js';
import { createMirrors } from './core/mirrors.js';
import { createSluices } from './core/sluices.js';
import { createSingers } from './core/singers.js';
import { createSlides } from './core/slides.js';
import { createRings } from './core/rings.js';
import { createHolds } from './core/holds.js';
import { createHalls } from './core/halls.js';
import { createRide } from './core/ride.js';
import { floorAt } from './core/ground.js';
import { forgetOthers } from './core/refine.js';
import { sailPage } from './core/sail.js';
import { yonder, fetchedTo } from './core/yonder.js';
import { hasHuman } from './humans/index.js';

const $ = (q) => document.querySelector(q), qs = new URLSearchParams(location.search);
const bar = (k, msg) => globalThis.oosBar?.(k <= 0.25 ? 0 : 0.3 + ((k - 0.25) / 0.75) * 0.7, msg);   // the first third, files arriving, is counted by index.html itself
const phone = matchMedia('(pointer:coarse)').matches;
const fresh = () => ({
  v: 1, name: 'Wren', look: 'A', difficulty: 'normal', beat: 'start', flags: {}, party: [], box: [], bag: {}, salt: 0, seen: {}, caught: {}, shards: [], chests: [], stones: [],
  beaten: {}, time: 7.5, weather: 'clear', pos: null, playSecs: 0, savedAt: 0,
  settings: { quality: phone ? 'med' : 'high', music: 0.6, sfx: 0.8, battleSpeed: 1, textSpeed: 2, reduceFlash: matchMedia('(prefers-reduced-motion:reduce)').matches, camera: 1 },
});

const canvas = $('#game');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.debug.checkShaderErrors = qs.has('manual');   // asking the driver after every one of 150 shaders is slow on a phone; the test pages still ask
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
const G = globalThis.G = {
  THREE, renderer, scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(52, 1, 0.1, 900), bus: createBus(), state: fresh(), input: createInput(canvas),
  quality: phone ? 'med' : 'high', time: 0, busy: false, world: null, ui: null, audio: null, vfx: null,
  /** Where you are: its row in js/region.js. */
  get region() { return REGIONS[regionOf(this.state)]; },
  /** What you have found, opened and charted where you are, and where you stood: the state itself on the isle, state.two, three, four, five, six, seven or eight elsewhere. */
  get here() { return hereOf(this.state); },
};

let pace = null, glow = null;
/** The picture, and on a PC that has the strength for it the soft light over it. */
const draw = () => { renderer.render(G.scene, G.camera); if (phone || G.quality !== 'high' || G.state.settings.glow === false || (pace?.scale ?? 1) < 1) return; (glow ||= createGlow(renderer)).draw(G, G.battles?.active ? .6 : 1); };
function resize() {
  layout(); const w = view.w, h = view.h, cap = { low: 1, med: 1.5, high: 2 }[G.quality];
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, cap) * (pace?.scale ?? 1)); renderer.setSize(w, h, false);
  G.camera.aspect = w / h; G.camera.updateProjectionMatrix(); G.bus.emit('resize', { w, h });
}
G.setQuality = (q) => {
  if (!['low', 'med', 'high'].includes(q)) q = 'med'; const same = q === G.quality; G.quality = G.state.settings.quality = q; if (same) return;
  renderer.shadowMap.enabled = q !== 'low'; pace?.reset(); G.world?.setQuality?.(q); resize(); G.warm?.();
};
addEventListener('resize', resize);

/** Every sound call the game makes, for a browser whose audio will not start at all. */
const mute = () => ({ unlock() {}, music() {}, sfx() {}, cry() {}, setVolume() {}, ambience() {}, update() {} });

const after = (ms) => new Promise((ok) => setTimeout(ok, ms));
async function boot() {
  bar(0.05); resize(); let save = null, heard = false, late = null; const loading = loadSave(5000, (s, where) => late?.(s, where)).then((s) => { save = s; heard = true; });
  const likely = regionOf(peekLocal()); REGIONS[likely].world().catch(() => {}); REGIONS[likely].story().catch(() => {});   // the files of the region last played in come along with the rest; if one of them does not, raise() asks again and says so
  const [{ loadOmens, makeOmen }, { makeHuman, loadHumans, forgetPeople }, { createAudio }, { createVfx }, { createBattleScene }, { createUI }, data, foes, { createProps }, { createWilds }] = await Promise.all([
    import('./creatures/index.js'), import('./humans/index.js'), import('./audio/index.js'), import('./vfx/index.js'), import('./battle/scene.js'),
    import('./ui/index.js'), import('./data/omens.js'), import('./data/foes.js'), import('./core/props.js'), import('./core/wilds.js'), import('./data/items.js')]);
  const known = (l) => [...new Set(l)].filter((id) => data.OMENS[id]);
  bar(0.25, REGIONS[likely].hail[0]); await Promise.all([loadOmens(known(REGIONS[likely].omens), (k) => bar(0.25 + k * 0.3)), Promise.race([loading, after(900)])]);   // the cloud may know that the journey has moved on to the other region
  try { G.audio = createAudio(G); } catch (e) { console.warn('no sound:', e.message); G.audio = mute(); }
  G.ui = createUI(G, { mount: $('#stage') });
  for (const ev of ['pointerdown', 'keydown', 'touchend']) addEventListener(ev, () => G.audio.unlock(), { passive: true });

  /* ---- a region: its land, and whoever may turn up in it ---- */
  let built = null, tell = null, afloat = false, going = null, begun = false, playing = false;      // built: the region that stands. afloat: none does, the page between them is up. begun: a journey has been chosen on the title
  /** bodies: omens made ready while the loading page is up. files: those that only have to be at hand, because you might swap them in. people: as bodies. */
  const cast = (id) => {
    const R = REGIONS[id], s = begun ? G.state : save, kin = (l) => (l || []).flatMap((m) => [m.id, data.OMENS[m.id]?.evolve?.to]), bodies = known([...R.omens, ...kin(s?.party)]);
    return { bodies, files: known([...bodies, ...(R.guests || []), ...kin(s?.box)]), people: [...R.people, ...R.visitors(s?.flags || {})].filter((p) => p !== 'hero' || !G.player) };
  };
  const fetchRegion = async (id, say) => { const R = REGIONS[id], c = cast(id), [land, tale] = await Promise.all([R.world(), R.story(), R.chart?.(), loadOmens(c.files, say), loadHumans(c.people), yonder(Math.max(R.chapter, reachOf(begun ? G.state : save)))]); return [land, tale]; };
  /** Take a land down, and with it the picture of its shadows, which three.js keeps for every sun there has ever been. */
  const raze = () => { G.world.group.traverse((o) => { if (o.isLight) o.dispose(); }); G.world.dispose(); };
  /** Build the land of a region. Whatever stood before must be gone. */
  async function raise(id, say = () => {}) {
    const [land, tale] = await fetchRegion(id); say(0, REGIONS[id].hail[1]); await after(30);
    noDoors(); G.world = land.createWorld(G); G.land = createLand(G.world, REGIONS[id].firm); G.scene.add(G.world.group); built = id; tell = tale.createStory; say(1, REGIONS[id].hail[2]); await G.ui.survey?.(id);
  }
  await raise(heard ? regionOf(save) : likely, (k, msg) => bar(0.6 + k * 0.15, msg));
  G.vfx = createVfx(G); { const was = G.vfx.shake; if (was) G.vfx.shake = (k, secs, ...more) => { G.input.shake(k * 2.4, k * 1.5, (secs || 0.25) * 700); return was.call(G.vfx, k, secs, ...more); }; } G.input.rumble = () => G.state.settings.shake !== false; const battles = createBattleScene(G), pool = createPool(G, (id, o) => makeOmen(id, { ...o, lite: true })), wilds = createWilds(G, (id, lv) => data.makeMon(id, lv), pool); G.wilds = wilds; G.battles = battles; G.ground = createGround(G);
  // the bodies built behind the loading screen are the ones that walk on first. Only the hero has two looks: the other one is made to order
  const bodies = (G.bodies = createPool(G, makeOmen, 2, 18)), people = createPool(G, (id, o) => { const h = makeHuman(id, { ...o, look: REGIONS[built].looks[id] }); if (built === 'downwater' && id !== 'hero') h.setHelm?.(true); /* made now, not at the first step outside */ return h; }, 1), body = (id) => bodies.take(id), person = (id, o = {}) => (o.look && o.look !== (REGIONS[built].looks[id] || 'A') ? makeHuman(id, o) : people.take(id)), grow = createGrow(G, { bodies, loadOmens });

  let player, cam, story, props, silence = null, inBattle = false, fighting = false, zone = '', autosave = 0, talker = null, calm = 0; await loading;
  const adopt = () => { if (save) { G.state.settings = { ...G.state.settings, ...save.settings }; G.state.difficulty = save.difficulty || 'normal'; } };   // the title's Settings page shows the journey's own
  /** The title shows another journey than it opened with. Whoever leads its party may be somebody nobody here has met: a journey from the Vitrine, on a device that stands on the isle. */
  const retitle = async () => { const s = save; try { await loadOmens(known((s?.party || []).map((m) => m.id))); } catch (e) { console.warn('the title', e.message); } if (s === save && !begun) try { G.ui.title.update?.({ hasSave: !!save, save }); } catch (e) { console.error('the title', e); } };
  let other = null, otherAt = '', forgot = false; late = (s, where) => { if (playing || begun) { other = s; otherAt = where; } else { save = s; settle(true, s, where); adopt(); retitle(); } };   // the cloud answered after we stopped waiting
  const fps = createFps(G, () => pace?.scale ?? 1); pace = createPace(G, { rescale: resize, busy: () => inBattle || !playing }); if (save?.settings?.quality) G.setQuality(save.settings.quality);
  const warm = createWarm(G, { who: () => { const c = cast(built); bodies.keep(c.bodies, c.bodies.length + 4); return { omens: c.bodies, humans: c.people.filter(hasHuman) }; }, pool, bodies, people });
  /** Make everybody ready, and draw the whole place once where nobody sees it. */
  /** The storm kite is made while the page is up, too, not at the first leap over nothing. */
  const rig = (h) => { if (built === 'mint') { h?.setBoots?.(true); h?.update(0.1); h?.setBoots?.(false); return; } if (built === 'downwater') { h?.setHelm?.(true); h?.update(0.1); h?.setHelm?.(false); return; } if (built === 'rime') { for (const k of ['setSkates', 'setSledge']) { h?.[k]?.(true); h?.update(0.1); h?.[k]?.(false); } h?.update(0.4); return; } if (!h?.setKite) return; h.setKite(true); h.update(0.1); h.setKite(false); h.update(0.4); };
  const GEARED = ['eye', 'rime', 'downwater', 'mint'];
  const furnish = async (say) => { if (GEARED.includes(built)) rig(player?.human); G.world.setTime(7.5); G.world.update(0.01, G.camera, G.world.points.arena); G.camera.updateMatrixWorld(); say(0, REGIONS[built].hail[3]); await warm({ show: true, onProgress: say }); };
  if (regionOf(save) !== built) { raze(); await raise(regionOf(save), (k, msg) => bar(0.7 + k * 0.08, msg)); }     // the cloud took its time to say so
  await furnish((k, msg) => bar(0.8 + k * 0.16, msg)); G.warm = warm;
  const v = (p) => new THREE.Vector3(p.x, p.y, p.z);

  /* ---- hooks the story calls ---- */
  const markCaught = ({ id, rare }) => { G.state.seen[id] = G.state.caught[id] = true; if (rare) (G.state.rare ||= {})[id] = true; };
  const addMon = (m) => { markCaught(m); if (G.state.party.length < 6) G.state.party.push(m); else { data.restMon(m); G.state.box.push(m); G.ui.toast(`Your party is full, so ${data.displayName(m)} is resting with ${G.region.home.name.split(' ')[0]}.`, { icon: 'party', secs: 6 }); } G.ui.hud.setParty(G.state.party); };
  G.giveOmen = (id, level) => addMon(data.makeMon(id, level));
  G.giveItem = (id, n = 1) => { G.state.bag[id] = (G.state.bag[id] || 0) + n; };
  G.giveSalt = (n) => { G.state.salt += n; };
  G.healParty = () => { for (const m of [...G.state.party, ...G.state.box]) data.restMon(m); G.ui.hud.setParty(G.state.party); };
  // Half a scene is no place to wake up. While a scene or a wild battle runs, saving writes `point`: the last moment it is safe to come back to.
  const SAFE = new Set(['juno1', 'cloak', 'sable', 'maro', 'called', 'metCaldis', 'caldis', 'end']); let point = null, told = false, flown = false;
  const mark = () => { const at = player.grounded && !(player.boots.on && player.boots.up.y < 0.8) && !player.stranded && !player.skates.thin() && !player.polished ? player.pos : player.safe; if (story.flag('start')) G.here.pos = { x: at.x, y: at.y, z: at.z, yaw: player.yaw }; return (point = JSON.parse(JSON.stringify(G.state))); };
  /** Coming back to `point` never takes away what your omens have learned since. */
  const learned = () => { const now = [...G.state.party, ...G.state.box]; for (const m of [...point.party, ...point.box]) { const n = now.find((q) => q.uid === m.uid); if (!n || n.xp <= m.xp) continue; const { hp, status, statusTurns, charm, moves } = m, up = n.stats.vigor - m.stats.vigor; Object.assign(m, JSON.parse(JSON.stringify(n)), { hp: hp && hp + up, status, statusTurns, charm }); for (const x of m.moves) x.uses = moves.find((y) => y.id === x.id)?.uses ?? x.uses; } return point; };
  /** Has anything happened since the last save? A page that only stands open, while you play on another device, must not claim to know better. */
  let was = '', landed = ''; const stirred = () => { const { playSecs, time, weather, savedAt, ...s } = G.state, is = JSON.stringify([s, player.pos.x.toFixed(1), player.pos.z.toFixed(1)]), n = is !== was; was = is; return n; };
  /** auto: nobody asked for it, so it is only done if there is something new to keep. */
  G.save = async (auto) => {
    if (!playing) return 'none'; const held = going || story.busy || inBattle || fighting; if (held && !point) return 'none'; if (!stirred() && auto && landed === 'cloud') return landed;
    const s = held ? learned() : mark(), where = (landed = await writeSave(s)); G.state.savedAt = Math.max(G.state.savedAt || 0, s.savedAt || 0);
    if (where === 'none' && !told) { told = true; G.ui.toast('This browser won’t keep saves. The journey lasts until you close the page.', { icon: 'save', secs: 7 }); }
    if (account && !forgot && account.state === 'again' && account.ready) { forgot = true; G.ui.toast('Google has forgotten your sign-in. The journey is safe here; sign in again on the Save page.', { icon: 'save', secs: 8 }); }
    return where;
  };
  /** The journey as it is now, as a line of text; and the way in for one from another device. On the title it is simply the one to continue, in the middle of a game the page starts over with it. */
  G.journeyCode = async () => { const s = JSON.parse(JSON.stringify(story.busy || inBattle || fighting ? point || G.state : mark())); s.savedAt = Date.now(); return toCode(s); };
  G.takeJourney = async (s) => { const on = playing; playing = false; await takeSave(s); if (on) { location.reload(); return; } save = s; adopt(); await retitle(); };
  /* The web edition: a Google account that carries the journey from device to device. The buttons are js/ui/account.js. */
  G.site = !!globalThis.OOS_SITE; G.google = account && {
    get state() { return account.state; }, get name() { return account.name; }, get mail() { return account.mail; }, get ready() { return account.ready; }, get wrong() { return account.wrong; }, prepare: account.prepare,
    /** Sign in, and settle which journey the account keeps. Resolves to a line to show, or '' when the player closed the window. */
    async signIn() { try { return await this.enter(); } catch (e) { console.error('sign in', e); return 'You are signed in, but something came loose on the way. Reload the page: the journey is safe.'; } },
    async enter() {
      let r; try { r = await account.signIn(); } catch (e) { console.warn('sign in', e); return account.why(e); }
      const on = playing, mine = on ? JSON.parse(JSON.stringify(story.busy || inBattle || fighting ? point || G.state : mark())) : save, { uid, same, remote } = r, tell = (s) => about(s) + (s.savedAt ? `, saved ${new Date(s.savedAt).toLocaleString([], { weekday: 'long', day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit' })}` : ''); const loose = account.state === 'out', hi = `Signed in${account.name ? ` as ${account.name}` : ''}`;   // loose: the journey here belongs to no account yet
      let keep = mine && (same || loose) ? mine : null;
      if (keep && remote && !(same && follows(keep, remote)) && remote.savedAt !== keep.savedAt) keep = same && !on && follows(remote, keep) ? null : (await G.ui.ask('Which journey should your Google account keep?', `On this device: ${tell(keep)}. In your Google account: ${tell(remote)}. The one you leave behind ${loose ? 'here stays on this device, for when nobody is signed in' : 'is written over'}.`, ['The one from my Google account', 'The one on this device'])) === 1 ? keep : null;
      else if (keep && !remote && loose) keep = (await G.ui.ask('Keep this journey in your Google account?', `${tell(keep)}. Then it follows you to every device where you sign in.`, ['Yes, keep it', 'No, start a new one'])) === 0 ? keep : null;
      if (keep) { const w = await account.use(uid, keep, true); if (!on) { save = keep; adopt(); await retitle(); } else G.state.savedAt = keep.savedAt; return w === 'cloud' ? `${hi}. Your journey is saved with Google now.` : `${hi}. Google cannot be reached just now, so the journey is saved here until it can.`; }
      if (on) playing = false; await account.use(uid, remote, false); if (on) { location.reload(); return ''; }
      save = remote; adopt(); await retitle(); return remote ? `${hi}. ${remote.name || 'Wren'}’s journey is here.` : `${hi}. New journeys are saved with Google now.`;
    },
    async signOut() { if (playing) await G.save(); playing = false; await account.signOut(); location.reload(); },
    async forget() { if (playing) await G.save(); playing = false; await account.forget(); location.reload(); },
  };
  G.setFlag = (id) => { if (story.busy && !going && (SAFE.has(id) || story.safe?.has(id))) { mark(); G.save(); } autosave = Math.min(autosave || 9, 1.5); };
  G.movePlayer = (p, yaw = 0) => { player.place(v(p), yaw); player.human.root.updateMatrixWorld(true); player.human.root.traverse((o) => o.skeleton?.update()); /* three only does this by itself for whoever threw a shadow in the picture before: without it you are missing from the first one in a dark room */ cam.yaw = yaw + Math.PI; cam.snap(player); wilds.clear(); };
  /** For anybody who has wedged themselves somewhere: back to the nearest open ground. */
  G.unstick = async () => { if (G.busy || going || story.busy || inBattle || !playing) return; G.busy = true; await G.ui.fade(1, 0.35); G.movePlayer(G.land.near(player.safe.x, player.safe.z), player.yaw); await G.ui.fade(0, 0.5); G.busy = false; G.save(); };
  G.bus.on('stranded', ({ pos }) => { if (!G.world.updrafts.some((u) => Math.hypot(u.x - pos.x, u.z - pos.z) < u.r + 9)) G.ui.toast(G.region.stranded, { icon: 'tide', secs: 6 }); });
  G.playerAnim = (n) => { player.scripted = n !== 'idle'; player.human.play(n); if (n === 'idle') player.setAnim('idle'); };
  G.cutscene = async (s) => {
    if (!s) { cam.release(); return; }
    const from = v(s.from), look = v(s.look); if (!s.exact) { from.y = Math.max(from.y + 1.7, (G.world.heightAt(from.x, from.z) || 0) + 0.8); if (Math.abs(s.look.y - (G.world.heightAt(look.x, look.z) || 0)) < 0.6) look.y += 1.25; }   // exact: framing.js has worked the lens out to the centimetre
    if (!s.secs) { cam.play({ from, to: from, look, secs: 0.01 }); return; }
    await cam.play({ to: from, look, secs: s.secs });
  };
  /** Tully's hoops and his race, Jory's rings on the wires, the rings on the wind, the figure on the ice and the ways down Old Nod: js/core/race.js. */
  const GEAR = { wire: 'wire', kite: 'kite', skate: 'skates' }, race = (G.race = createRace(G, {      // what a course lends you; nothing here: the board, or the sledge
    place(p, yaw, kind) { const g = GEAR[kind]; if (kind === 'mount') { G.movePlayer(p, yaw); player.saddle(); player.stand(kind); return; } if (g) player[g].lent = true; else if (!FOOT[kind]) player.board.lent = !player.board.owned; G.movePlayer(p, yaw); player.stand((g || FOOT[kind]) && kind); }, free: () => (race.kind === 'glide' ? player.soar(player.pos.clone(), player.yaw, 9) : player.letGo()), ease: (quit, kind) => { if (!quit && kind !== 'wire' && kind !== 'kite' && kind !== 'mount' && !FOOT[kind]) player.ease(); }, onBoard: (kind) => (kind === 'mount' ? player.mount.on : player.board.on), grounded: () => player.grounded,
    /** The snow had you: dark for a moment, and on again a little further up. */ async caught(p, yaw, kind) { await G.ui.fade(1, 0.14); if (race.on && p.strip) { player.clip(p.strip, p.d, p.way); cam.snap(player); if (player.boots.lens) cam.yaw = player.boots.lens.yaw; } else if (race.on && kind === 'glide') { player.soar(v(p), yaw); cam.yaw = yaw + Math.PI; cam.snap(player); } else if (race.on) { G.movePlayer(p, yaw); if (!FOOT[kind]) { player.stand(); player.letGo(6); } } G.ui.fade(0, 0.3); },
    back(r, kind) { const g = GEAR[kind]; if (g) player[g].lent = false; if (player.board.lent) { player.alight('lent'); player.board.lent = false; } player.hold = false; autosave = 0.5; },
  }));
  /** Light and mirrors: js/core/mirrors.js. Neither puzzle counts before the story has got to it. */
  const mirrors = (G.mirrors = createMirrors(G, { ready: (puzzle) => !G.busy && !story.busy && !going && story.flag({ yard: 'vposy', hall: 'vsable' }[puzzle]) }));
  /** The wheels that move the water of the fen: js/core/sluices.js. */
  const sluices = (G.sluices = createSluices(G));
  /** The singing stones of the Eye: js/core/singers.js. */
  const singers = (G.singers = createSingers(G));
  /** The polished floors of the Cold Store: js/core/slides.js. */
  const slides = (G.slides = createSlides(G));
  /** The turning floors of the Ringwood: js/core/rings.js. */
  const rings = (G.rings = createRings(G));
  /** The rooms of the Grand Dutiful, with water in them or without: js/core/holds.js. */
  const holds = (G.holds = createHolds(G));
  /** The Counting House, its belts, presses and levers: js/core/halls.js. The train that goes round the Mint: js/core/ride.js. */
  const halls = (G.halls = createHalls(G)), train = (G.ride = createRide(G));
  G.bus.on('story:scene', ({ on }) => { G.busy = on; if (on) { race.quit(); player.alight('talk'); mark(); } if (!on) { calm = 0.4; mirrors.dim = false; player.scripted = false; talker?.play('idle'); talker = null; } });
  G.bus.on('story:line', ({ who }) => {
    const n = who && props?.get(who), a = n?.actor, sits = !!n?.e.seated || (n?.e.kind === 'omen' && ['faint', 'sleep'].includes(a?.cur?.name)); if (talker && talker !== a) talker.play('idle'); talker = (!sits && a) || null; if (!sits) a?.play('talk');      // whoever is sitting down for good, and a beast that lies there, talks from there
    if (!a || !player || player.human.cur?.name === 'sit') return; const q = a.root.position, to = Math.atan2(q.x - player.pos.x, q.z - player.pos.z), rel = Math.atan2(Math.sin(to - player.yaw), Math.cos(to - player.yaw)); if (Math.abs(rel) > 0.9) player.yaw = to - Math.sign(rel) * 0.35;      // a small way round is for the head alone
  });
  G.bus.on('story:strike', () => { G.audio.sfx('erase'); G.vfx.shake(0.25, 1.4); });
  G.bus.on('settings', ({ key, value }) => { if (key === 'turn') turn(value === 'side'); if (key === 'full') setFull(value); });
  G.bus.on('shake', ({ amount, secs }) => G.vfx.shake(amount, secs));

  /* ---- battles ---- */
  async function battle(setup, spot, foeHuman, music) {
    inBattle = true; G.input.enabled = false; player.locked = true; G.ui.hud.prompt(null); G.ui.hud.show(false); G.ui.touch?.show?.(false);
    G.audio.sfx('battle'); tune(music);
    for (const m of setup.foe.party) G.state.seen[m.id] = true;
    await G.ui.fade(1, 0.35); for (const w of wilds.list) w.model.root.visible = false; props.stage(true, foeHuman);
    const back = player.pos.clone(), yaw = player.yaw, carryOn = player.fold(); let result = 'fled';
    try {
      const run = battles.run({ setup, spot, foeHuman }); G.ui.fade(0, 0.45); result = await run;
    } finally { inBattle = false; props.stage(false); }
    await G.ui.fade(1, 0.05); /* it already is: the scene goes dark before it puts anybody back */ player.place(back, yaw); carryOn(); cam.snap(player);
    const st = battles.last?.state; if (st?.caught) { const m = st.caught; if (m.hpScale) { const k = m.hp / m.stats.vigor; delete m.hpScale; delete m.ace; m.stats = data.statsOf(m); m.hp = Math.max(1, Math.round(m.stats.vigor * k)); } /* a legend is only that big until it is yours */ addMon(m); }
    if (st?.gain) G.state.salt += st.gain;
    for (const m of G.state.party) markCaught(m);
    G.ui.hud.setParty(G.state.party); G.ui.hud.show(true); G.ui.touch?.show?.(true); player.locked = false; G.input.enabled = true; calm = 0.4;
    G.bus.emit('battle:back', { result }); tune(songNow()); await G.ui.fade(0, 0.4); autosave = 1;      // still dark: the story may move people about
    return result;
  }
  const bagOf = () => ({ name: G.state.name, party: G.state.party, bag: G.state.bag, oath: oathOf(G.state) });
  const songNow = () => G.region.song(zone, G.state.time, story.flag), tune = (id) => G.audio.music(G.audio.ids && !G.audio.ids.music.includes(id) ? MEANWHILE[id] || id : id);
  const falls = () => (G.state.falls ||= {});      // how often somebody has just beaten you, one time after another. Kept with the journey: whoever tries again tomorrow does not start over
  G.startBattle = (id) => {
    if (!foes.FOES[id]) { console.error('nobody called ' + id + ' in js/data/foes.js: taken as won'); return 'win'; }
    const best = Math.max(...G.state.party.map((m) => m.level)), starter = ['drumlin', 'tollkin', 'stokit'].find((s) => story.flag('took_' + s)) || 'drumlin';
    const foe = foes.makeFoe(id, { difficulty: G.state.difficulty, starter, level: best, falls: falls()[id], told: (G.state.four?.tales || []).filter((k) => k === id).length }), who = foes.FOES[id].human, off = (n) => n.root.position.distanceToSquared(player.pos), actor = ([...props.live.values()].filter((n) => who && n.actor && n.e.kind === 'npc' && n.root.visible && (n.e.id === who || n.e.human === who)).sort((a, b) => off(a) - off(b))[0] || props.get(who))?.actor || null;      // of two buyers, the one you have been talking to
    const p = battle({ mine: bagOf(), foe, kind: foe.kind, difficulty: G.state.difficulty, weather: foe.weather }, G.world.battleSpot(player.pos.x, player.pos.z), actor, G.region.fight(foes.FOES[id].song ? { kind: foes.FOES[id].song } : foe)); p.then((r) => { const f = falls(); if (r !== 'loss') { delete f[id]; return; } f[id] = (f[id] || 0) + 1; if (f[id] === 3 && G.state.difficulty !== 'story') G.ui.toast('A fight too hard? Menu, Settings, Difficulty: change it whenever you like, and back again.', { icon: 'settings', secs: 8 }); }); return p;
  };
  async function wildBattle(w) {
    G.busy = true; mark(); fighting = true; const foe = foes.makeWild(w.id, w.mon.level); foe.party = [w.mon]; wilds.drop(w);
    const r = await battle({ mine: bagOf(), foe, kind: 'wild', difficulty: G.state.difficulty, weather: { squall: G.region.storm, fog: 'fog', glassfall: 'glassfall', glare: 'glare' }[G.state.weather] || null }, G.world.battleSpot(player.pos.x, player.pos.z, true), null, 'battle');
    if (r === 'loss') await washedUp();
    wilds.clear(r !== 'loss'); G.busy = fighting = false; calm = 0.4; autosave = 0.5;
  }
  async function washedUp() {
    const home = G.region.home; await G.ui.fade(1, 0.4); const lost = Math.floor(G.state.salt * 0.1); G.state.salt -= lost; G.healParty(); G.movePlayer(G.world.points[home.point], 0); await G.ui.fade(0, 0.8);
    await G.ui.dialogue.run(home.lines(lost).map((text) => ({ who: home.who, name: home.name, text })));
  }

  /* ---- menus ---- */
  async function openMenu(page) {
    if (G.busy || going || inBattle || !playing) return; G.busy = true; G.input.enabled = false; player.locked = true; G.audio.sfx('open');
    await G.ui.menu.open(page); G.setQuality(G.state.settings.quality); applyVolumes(); calm = 0.3; G.ui.hud.setParty(G.state.party);
    G.busy = false; G.input.enabled = true; player.locked = false;
  }
  G.openMenu = openMenu;
  /** A newer journey from another device turned up while this one was being played. */
  async function twoJourneys() {
    const o = other, at = otherAt; other = null; G.busy = true; let k, t; do { t = performance.now(); k = await G.ui.ask('Another journey has come in', `Here: ${about(G.state)}. ${at === 'window' ? 'In another window of this browser' : 'On another device'}: ${about(o)}. Which should the Ledger keep?`, ['Keep playing this one', 'Switch to the other']); } while (!k && performance.now() - t < 700);      // the page comes up in the middle of running and jumping: a key that was on its way down has not decided anything
    settle(k !== 1, o, at); other = null; if (k === 1) { playing = false; location.reload(); return; } G.busy = false; calm = 0.3; G.save();
  }
  const applyVolumes = () => { G.audio.setVolume('music', G.state.settings.music); G.audio.setVolume('sfx', G.state.settings.sfx); };

  /* ---- from one region to the other ---- */
  /** Where the boat puts you ashore in the region that stands. */
  const ashore = () => { const l = G.region.landing, p = typeof l === 'string' ? G.world.points[l] : l, top = floorAt(G.world, p.x, p.z, p.y ?? G.world.heightAt(p.x, p.z)); return { x: p.x, y: top, z: p.z, yaw: p.ry || 0 }; };
  /** The story of the region, its people and things, and you among them. */
  function settleIn(s) {
    sluices.attach(); halls.attach(); train.attach(); [story, silence] = G.bus.during(() => tell(G)); G.story = story; props = G.props = createProps(G, story, person, body);
    if (built === 'isle' && story.flag('end')) for (const id of ['drumlin', 'tollkin', 'stokit']) if (!story.flag('took_' + id)) pool.stock(id);   // the two left in Oda's locker may turn up anywhere by now
    if (!G.land.linked(s) || player.skates.thin(s.x, s.z)) s = { ...G.land.near(s.x, s.z), yaw: s.yaw }; /* saved on a rock in the surf */ player.place(v(s), s.yaw || 0); cam.yaw = (s.yaw || 0) + Math.PI; cam.snap(player);
    zone = ''; hudT = 0; G.ui.hud.setParty(G.state.party); G.ui.hud.show(true); G.ui.touch?.show?.(true); playing = true; G.audio.ambience(G.region.ambience); tune(songNow());
  }
  /** Take down the region that stands and build another, behind a page that says how far along it is. The screen is black before and after. */
  async function swap(to) {
    const page = sailPage(G, { from: built, to, ...REGIONS[to].card }), say = (a, b) => (k, msg) => page.progress(a + (b - a) * (k || 0), msg);
    try {
      say(0, 0.05)(1, REGIONS[to].hail[0]); await fetchRegion(to, say(0.05, 0.3));       // while the old land still stands: if the files do not come, nothing has happened
      afloat = true; talker = null; wilds.clear(); props?.dispose((body, someone, made) => (someone ? people : bodies).give(body, made)); story?.dispose?.(); silence?.(); story = props = silence = G.story = G.props = null; G.vfx.clear();
      const c = cast(to), same = (id) => REGIONS[built].looks[id] === REGIONS[to].looks[id]; pool.keep([...roamers(await REGIONS[to].zones(), c.bodies, G.quality).keys()]); bodies.keep(c.bodies); people.keep(c.people.filter(same)); forgetOthers([...c.bodies, ...c.people, 'hero']); forgetPeople([...c.people, 'hero']);
      mirrors.drop(); sluices.drop(); singers.drop(); slides.forget(); rings.forget(); holds.forget(); halls.forget(); train.forget(); race.forget(); raze(); G.world = G.land = null; G.ground.forget(); renderer.renderLists.dispose(); await after(30);
      await raise(to, say(0.32, 0.5)); await furnish(say(0.5, 1));
    } finally { afloat = false; lastT = performance.now(); await page.done(); }
  }
  /** Sail to the other region. From inside a scene it answers as soon as the screen is black, so that the scene can end: the crossing begins when it has. Otherwise it answers once you are ashore. */
  G.travel = async (to) => {
    if (!REGIONS[to] || REGIONS[to].shut || to === built || going || !playing || inBattle || fighting) return false;
    going = to; race.quit(); G.ui.hud.prompt(null); await G.ui.fade(1, 0.6); const trip = cross(to); return story?.busy ? true : trip;
  };
  /** The crossing is the longest wait in the game, so it begins early. At Captain Finch's first word the files of the other shore are fetched. Once it is settled that you sail (sure), whoever turns up over there is made
   *  as well, one body at a time between two of her words, while the screen is black. What is not ready when she has finished is made on the way, as ever. */
  const fetched = new Set(); let making = false; Object.defineProperty(G, 'making', { get: () => making });
  G.ahead = async (to, sure = false) => {
    if (!REGIONS[to] || REGIONS[to].shut || to === built || !playing || inBattle) return; const from = built, stop = () => afloat || built !== from;
    if (!fetched.has(to)) { fetched.add(to); try { await fetchRegion(to); } catch { fetched.delete(to); return; } } if (!sure || making || stop()) return; making = true;
    try {
      const c = cast(to), same = (id) => id !== 'hero' && hasHuman(id) && REGIONS[from].looks[id] === REGIONS[to].looks[id], zones = await REGIONS[to].zones(); if (stop()) return; bodies.keep(c.bodies, c.bodies.length + 4);
      const jobs = [...c.bodies.map((id) => () => bodies.stock(id)), ...c.people.filter(same).map((id) => () => people.stock(id)), ...[...roamers(zones, c.bodies, G.quality)].flatMap(([id, n]) => Array.from({ length: n }, (_, i) => () => pool.stock(id, i + 1)))];
      for (const job of jobs) { const t = Date.now(); job(); await after(Math.max(40, (Date.now() - t) * 1.5)); if (stop()) return; }
    } catch (e) { console.warn('made on the way instead:', e.message); } finally { making = false; }
  };
  /** What she is most likely to be talking about: the place she has news of. Otherwise wherever she sails, one after the other. */
  G.bus.on('story:line', async ({ who }) => { if (who !== 'finch') return; const n = newPort(G.state); for (const to of n ? [n] : portsOf(G.state)) if (!fetched.has(to)) await G.ahead(to); });
  async function cross(to) {
    const from = built, weather = G.state.weather; while (story.busy) await G.ui.wait(0.03);
    G.busy = player.locked = true; G.input.enabled = false; G.ui.hud.show(false); G.ui.touch?.show?.(false); G.audio.ambience('sea'); G.audio.music(null);
    // from here on the journey belongs over there: close the page at any moment, and it goes on from the landing
    G.here.pos = ashore(); G.state.region = to; G.here.pos = null; G.state.weather = 'clear'; point = JSON.parse(JSON.stringify(G.state)); G.save();
    try { await swap(to); } catch (e) {
      console.error('the crossing', e); if (built !== from || !G.world) { G.ui.notice('The boat came to a stop', 'The other shore did not load. Your journey is safe: reload to go on from the landing.'); return false; }
      G.state.region = from; G.state.weather = weather; going = null; point = JSON.parse(JSON.stringify(G.state)); G.busy = false; G.ui.hud.show(true); G.ui.touch?.show?.(true); G.audio.ambience(G.region.ambience); tune(songNow()); G.ui.toast('No wind today: the way across did not load. Check the connection and try again.', { icon: 'tide', secs: 6 }); await G.ui.fade(0, 0.6); G.save(); return false;
    }
    settleIn(ashore()); G.busy = false; going = null; await story.start(); G.save(); return true;
  }

  /* ---- begin ---- */
  const tweaks = {}; G.bus.on('settings', ({ key, value }) => { if (!playing) tweaks[key] = value; });   // settings changed on the title count for the journey being continued
  async function begin(choice) {
    if (choice.action === 'continue' && save) { const f = fresh(), { difficulty, ...more } = tweaks; G.state = takeUp({ ...f, ...save, ...(difficulty && { difficulty }), settings: { ...f.settings, ...save.settings, ...more } }); }
    else { G.state = takeUp({ ...fresh(), settings: G.state.settings, name: (choice.name || 'Wren').slice(0, 16), look: choice.look || 'A', difficulty: choice.difficulty || 'normal' }); }
    if (choice.state) Object.assign(G.state, choice.state); begun = true;      // state: for tests, a journey already some way along
    G.ui.title.shut(); G.setQuality(G.state.settings.quality); applyVolumes(); if (regionOf(G.state) !== built) await swap(regionOf(G.state)); else await yonder(reachOf(G.state)).catch(() => {});   // a new journey starts on the isle, wherever the last one was
    const hero = person('hero', { look: G.state.look, quality: G.quality }); if (!hero.cloak) { hero.setCloak?.(true); hero.play('ring'); hero.update(0.1); hero.setCloak?.(false); hero.play('idle'); hero.update(0.4); } if (GEARED.includes(built)) rig(hero);   // cloak and bell are sewn now, while it is dark, not at the first jump
    player = G.player = createPlayer(G, hero); G.scene.add(player.human.root); cam = G.cam = createFollowCam(G);
    if (G.state.party.length && G.state.party.every((m) => m.hp <= 0)) G.healParty();
    const p0 = G.here.pos; settleIn(p0 && [p0.x, p0.y, p0.z].every(Number.isFinite) ? p0 : abroad(G.state) ? ashore() : { ...G.world.points.spawn, yaw: 0 });
    flown = story.flag('sable'); const first = !story.flag('start'); await story.start(); G.save(); if (first) G.ui.hints.controls(); G.ui.hints.sprint?.();
    G.bus.on('story:scene', ({ on }) => { if (!on && story.flag('cloak') && !flown) { flown = true; G.ui.hints.glide(); } });
  }

  /* ---- loop ---- */
  let lastT = performance.now(), hudT = 0, stumbles = 0, yonT = 0;
  function step(dt) {
    G.time += dt; G.input.free = playing && !afloat && G.input.enabled && !G.busy && !story?.busy; G.input.poll(dt); if (afloat) { G.input.zoom = 0; G.audio.update?.(dt); G.ui.update?.(dt); G.input.endFrame(); return; }   // between two lands there is nothing to stand on
    if (playing) {
      if (inBattle) lensNear.value = 0; const frozen = G.busy || story.busy || !!going; player.locked = frozen || inBattle; G.input.enabled = !frozen && !inBattle; if (calm > 0 && G.input.device !== 'touch' && G.input.hit('jump')) { calm = 0.4; G.input.drop('jump'); } /* the button that closed the last thing jumps as well: not until it has been let alone */ if (player.locked) G.input.zoom = 0;   // a wheel turned during a talk or a battle is not saved up for afterwards
      if ((yonT += dt) > 15) { yonT = -1e9; const next = Math.min(lastChapter(), reachOf(G.state) + 1); if (fetchedTo() < next) yonder(next).then(() => { yonT = 0; }, () => { yonT = 0; }); else yonT = -45; }        // what the next chapter shares, once the game is well under way
      G.state.playSecs += dt;      // battles are play as well
      if (!inBattle) {
        if (!frozen) { G.state.time = (G.state.time + dt / 55) % 24; G.world.setTime(G.state.time); }
        { const on = built === 'mint' && player.boots.owned; if (on !== player.booted) { player.booted = on; player.human.setBoots?.(on); } } train.update(dt); race.follow(); player.update(dt, cam); cam.update(dt, player); if (!frozen) race.update(dt, player.pos); mirrors.update(dt, player.pos); sluices.update(dt); singers.update(dt, player.pos); slides.update(dt); rings.update(dt); holds.update(dt); halls.update(dt); G.vfx.applyShake?.(G.camera); props.update(dt, player.pos); grow.update(dt);
        const w = wilds.update(dt, player, !frozen && !race.on && !slides.on && !rings.on && !holds.on && !halls.on && !train.on && !(player.mount.on && player.mount.speed > 7)); /* at a gallop nobody catches you */ if (!frozen) calm -= dt;
        if (w && !frozen) wildBattle(w);                                  // one thing at a time: a story trigger waits for the next frame
        else if (!frozen && calm <= 0 && player.grounded && !player.stranded && !race.on && !train.on && !halls.on && player.board.speed < 2 && !(player.mount.on && player.mount.speed > 0.5) && grow.ready()) { player.alight('grow'); grow.run(); }   // due since a battle that was lost
        else if (!frozen) {
          if (train.on) story.ride?.(dt, train); else if (!race.on) story.update(dt, player.pos); const near = race.on || train.on ? null : story.nearest(player.pos), m = race.on ? null : mirrors.near(player.pos), away = (q) => Math.hypot(q.x - player.pos.x, q.z - player.pos.z), glass = m && (!near || away(m) < away(near.pos)) ? m : null, wh = race.on || glass || sluices.moving ? null : sluices.near(player.pos), wheel = wh && (!near || away(wh) < away(near.pos)) ? wh : null, st = race.on || glass || wheel ? null : singers.near(player.pos), song = st && (!near || away(st.stone) < away(near.pos)) ? st : null, rope = race.on || near || glass || wheel || song ? null : slides.near(player.pos), post = race.on || near || rope ? null : rings.near(player.pos), valve = race.on || near ? null : holds.near(player.pos), lever = race.on || near ? null : halls.near(player.pos), step_ = race.on ? null : train.near(player.pos, near ? away(near.pos) : 99); G.ui.hud.prompt(step_ ? step_.prompt : lever ? 'Pull the lever' : valve ? 'Turn this wheel' : post ? 'Push the capstan' : rope ? 'Ring the bell, and start again' : glass ? 'Turn the mirror' : wheel ? 'Turn the wheel' : song ? 'Touch the stone' : near?.prompt || (race.on ? null : player.wire.near && !player.wire.on ? 'Hook on' : null));
          if (G.busy) { /* walked into a scene */ } else if (calm > 0) { if (G.input.hit('interact')) calm = 0.4; /* still hammering the button that closed the last thing: do not let it open the next */ } else if (glass && G.input.hit('interact')) { player.face(glass); mirrors.turn(glass); } else if (wheel && G.input.hit('interact')) { player.face(wheel); sluices.turn(wheel); } else if (song && G.input.hit('interact')) { player.face(song.stone); singers.touch(song); } else if (rope && G.input.hit('interact')) { player.face(rope.bell); slides.ring(rope); } else if (step_ && G.input.hit('interact')) train.go(step_); else if (lever && G.input.hit('interact')) { player.face(lever); halls.pull(lever); } else if (valve && G.input.hit('interact')) { player.face(valve); holds.turn(valve); } else if (post && G.input.hit('interact')) { player.face(post); rings.push(post, player.pos, player.yaw); } else if (near && G.input.hit('interact')) { player.face(near.pos); story.interact(near); } else if (player.wire.near && !player.wire.on && G.input.hit('interact')) player.grab();
          else if (G.input.hit('menu')) openMenu(); else if (G.input.hit('map')) openMenu('map');
          const z = (G.world.zones || []).find((q) => q.contains(player.pos.x, player.pos.z, player.pos.y)); if (z && z.id !== zone) { zone = z.id; story.onEnter(zone); tune(songNow()); }
          if ((hudT -= dt) <= 0) { hudT = 0.12; const o = story.objective(); G.ui.hud.minimap(player.pos, player.yaw, { objective: race.on ? race.goal : o.target, entities: race.on ? [] : story.entities, wilds: wilds.list.map((q) => q.model.root.position) }); }
          if (autosave > 0 && (autosave -= dt) <= 0) { autosave = 45; G.save(true); }
          if (other && !G.busy) twoJourneys();
        }
      } else battles.update(dt);
    } else { G.input.zoom = 0; G.titleScene?.before(dt); }
    G.world.update(dt, G.camera, player?.pos || G.titleScene?.focus || G.camera.position); if (!playing) G.titleScene?.after(dt); G.ground.update(); G.vfx.update(dt); G.audio.update?.(dt); G.ui.update?.(dt); G.input.endFrame();
  }
  function frame() {
    const now = performance.now(), raw = (now - lastT) / 1000, dt = Math.min(raw, 1 / 15); lastT = now; if (lost) return; fps(raw);
    try { step(dt); if (!afloat) draw(); stumbles = 0; } catch (e) { // one bad frame must not stop the clock
      if (stumbles++ % 60 === 0) console.error(e); if (stumbles === 240) { G.save(); G.ui.notice('Something came loose', 'The game hit a problem it could not shake off. Your last save is safe.'); } return;
    }
    if (!afloat && !going && (playing || G.time > 4)) pace.frame(raw);
  }
  G.step = step; G.begin = begin; G.render = draw; G.wildBattle = wildBattle;
  addEventListener('visibilitychange', () => { if (document.hidden) G.save(true); else lookAgain(); });      // the title may have stood open since yesterday, too
  addEventListener('pagehide', () => G.save(true));
  // phones take the graphics away from pages they think are idle: hold the game still and say so until they come back
  let lost = false, sorry = null;
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); lost = G.lost = true; G.save(); sorry = G.ui.notice('The picture dropped out', 'Your phone or browser took the graphics back for a moment. The game is waiting, and nothing is lost.'); });
  canvas.addEventListener('webglcontextrestored', () => { lost = G.lost = false; lastT = performance.now(); resize(); sorry?.(); sorry = null; });
  G.titleScene = REGIONS[built].title ? (await REGIONS[built].title()).createTitleScene(G, { makeHuman, makeOmen }) : null; const unveil = () => { bar(1, 'Ready'); $('#boot')?.classList.add('gone'); setTimeout(() => $('#boot')?.remove(), 900); };
  G.title = async () => {
    G.audio.music('title'); G.audio.ambience(REGIONS[built].still); adopt(); applyVolumes(); const choice = G.ui.title.show({ hasSave: !!save, save }); unveil();
    const c = await choice; await G.ui.fade(1, 0.6); await begin(c);
  };
  if (qs.has('manual')) { unveil(); G.world.setTime(+(qs.get('time') || 7.5)); window.__ready = true; return; } // test harness steps the clock itself
  await globalThis.oosNew; renderer.setAnimationLoop(frame); await G.title();      // site/start.js: a new version may be on its way
}
boot().catch((e) => { console.error(e); const m = $('#bootmsg'); if (m) m.textContent = 'The game could not start: ' + e.message + '. Reload to try again.'; });
