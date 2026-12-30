// Saves: this browser first, then the player's private cloud copy so PC and phone share one journey.
import { OMENS, MAX_LEVEL, STATS, makeMon, statsOf } from '../data/omens.js';
import { MOVES } from '../data/moves.js';
import { ITEMS } from '../data/items.js';
import { TRAITS } from '../data/traits.js';
import { TEMPERS } from '../data/tempers.js';
import { STATUS } from '../data/conditions.js';
import { REGIONS, freshHere } from '../region.js';

const KEY = 'oos.save.v1', ISLE = REGIONS.isle.beats, BEATS = Object.values(REGIONS).flatMap((R) => R.beats);
let cloud = null, doc = null, busy = false, queued = null, began = 0, read = false, late = null, hear = null, mine = null, wrong = '', tried = 0;   // began: when the save we play from was made. read: we know what the cloud holds. mine: when the copy in this browser was made, as far as this window knows. wrong: why the last write to the cloud did not go through
const clean = (o) => JSON.parse(JSON.stringify(o));
// Which of two copies goes on from the other? The clock cannot say: a PC that only stood open writes later than the phone you played on. So every sitting has a name, `run`, and a journey carries
// the sittings it came through: `trail`, [run, when the copy was made that the next sitting took up].
const RUN = Math.random().toString(36).slice(2, 10);
/** From here on this journey is played in this sitting. */
export function takeUp(s) { if (s && s.run !== RUN) { s.trail = [...(s.trail || []), ...(s.run ? [[s.run, s.savedAt || 0]] : [])].slice(-12); s.run = RUN; } return s; }
/** Does a go on from b, so that nothing of b is lost with it? Of copies made before sittings had names, the later one does. */
export const follows = (a, b) => !b || (!!a && (!a.run || !b.run || a.run === b.run ? a.savedAt >= b.savedAt : (a.trail || []).some(([r, t]) => r === b.run && t >= b.savedAt)));
/** `a` goes on from `b`, but perhaps in an older version of the game, left open on another device: that one drops the omens and charms it has never heard of, and levels over the highest it knows.
 *  Neither can be lost in play, so what `b` still has of them comes back. If `b` has gone on as well since they parted, only what `a` itself says it has caught and no longer has. Two journeys that have nothing to do with each other are left alone. */
function keepAll(a, b) {
  if (!a?.run || !b?.run || a === b || !(a.run === b.run || (a.trail || []).some(([r]) => r === b.run))) return a; const line = follows(a, b); let cut = line; const all = (s) => [...s.party, ...s.box], has = (s, k) => (s.bag[k] || 0) + all(s).filter((m) => m.charm === k).length;
  const charms = Object.keys(ITEMS).filter((k) => ITEMS[k].kind === 'charm').map((k) => [k, has(b, k) - has(a, k)]);
  for (const m of all(b)) { const n = all(a).find((q) => q.uid === m.uid); if (!n) { if (!line && (!a.caught[m.id] || all(a).some((q) => q.id === m.id))) continue; a.box.push(clean({ ...m, charm: null })); cut = true; } else if (n.level < m.level && n.xp >= m.xp) { n.level = m.level; n.stats = statsOf(n); cut = true; } }
  if (cut) for (const [k, n] of charms) if (n > 0) a.bag[k] = (a.bag[k] || 0) + n; return a;
}
const obj = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : null), num = (v, d, lo = -Infinity, hi = Infinity) => (Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : d), one = (v, of, d) => (of.includes(v) ? v : d);
/** A save that is whole goes through untouched. Anything torn, or written by a version that knew things this one does not, is put right piece by piece, so the journey goes on. */
export function mend(s) {
  if (!obj(s) || s.v !== 1 || !obj(s.flags) || !Array.isArray(s.party)) return null;
  const flags = s.flags, found = (k, n, o = s) => [...new Set((Array.isArray(o[k]) ? o[k] : []).filter((i) => Number.isInteger(i) && i >= 0 && i < n))], marks = (k) => obj(s[k]) || {}, mons = (l) => (Array.isArray(l) ? l : []).filter((m) => obj(m) && OMENS[m.id]).map(mendMon);
  Object.assign(s, { name: (typeof s.name === 'string' && s.name.trim().slice(0, 16)) || 'Wren', look: one(s.look, ['A', 'B'], 'A'), difficulty: one(s.difficulty, ['story', 'normal', 'hard'], 'normal'), beat: one(s.beat, BEATS, BEATS.findLast((b) => flags[b]) || 'start'), party: mons(s.party), box: mons(s.box) });
  while (s.party.length > 6) s.box.push(s.party.pop()); if (!s.party.length && s.box.length) s.party.push(s.box.shift());
  if (flags.oath && !s.party.length) s.party.push(makeMon(['drumlin', 'tollkin', 'stokit'].find((k) => flags['took_' + k]) || 'drumlin', 5 + 2 * ISLE.filter((b) => flags[b]).length));   // nobody goes on alone
  const bag = {}; for (const [k, n] of Object.entries(marks('bag'))) if (ITEMS[k] && n >= 1) bag[k] = Math.floor(n); s.bag = bag;
  Object.assign(s, { salt: Math.floor(num(s.salt, 0, 0)), seen: marks('seen'), caught: marks('caught'), beaten: marks('beaten'), shards: found('shards', 12), chests: found('chests', 8), stones: found('stones', 5), time: num(s.time, 7.5, 0, 24), weather: one(s.weather, ['clear', 'rain', 'squall', 'fog', 'glassfall', 'glare'], 'clear'), playSecs: num(s.playSecs, 0, 0), savedAt: num(s.savedAt, 0, 0) });
  if ('run' in s && typeof s.run !== 'string') delete s.run; if ('trail' in s) s.trail = (Array.isArray(s.trail) ? s.trail : []).filter((q) => Array.isArray(q) && typeof q[0] === 'string' && Number.isFinite(q[1])).slice(-12);
  const place = (o) => { if (!obj(o.pos) || ![o.pos.x, o.pos.y, o.pos.z].every(Number.isFinite)) o.pos = null; const c = obj(o.charted); if ('charted' in o && !(Array.isArray(c?.rows) && c.rows.every(Number.isInteger))) delete o.charted; }; place(s);
  // the other regions, each with a record of its own. A journey that has never been there says nothing about it, and goes on saying nothing
  if ('region' in s && !(Object.hasOwn(REGIONS, s.region) && !REGIONS[s.region].shut)) s.region = 'isle';
  for (const R of Object.values(REGIONS)) {
    const k = R.store; if (!k || !(k in s || s.region === R.id)) continue; const t = (s[k] = Object.assign(freshHere(), obj(s[k]))); Object.assign(t, { shards: found('shards', 12, t), chests: found('chests', 8, t), stones: found('stones', 5, t) }); place(t);
    const pairs = (q, ok) => { if (q in t) t[q] = Object.fromEntries(Object.entries(obj(t[q]) || {}).filter(([, v]) => ok(v))); }; pairs('mirrors', Number.isFinite); pairs('race', (v) => v > 0 && v < 3600);
    if ('water' in t) t.water = t.water ? 1 : 0; if ('tales' in t) t.tales = (Array.isArray(t.tales) ? t.tales : []).filter((q) => typeof q === 'string' && q.length < 24); for (const q of ['sung', 'slid', 'turned', 'holds', 'halls']) if (q in t) t[q] = [...new Set((Array.isArray(t[q]) ? t[q] : []).filter((v) => typeof v === 'string' && v.length < 24))];
  }
  const q = (s.settings = obj(s.settings) || {}), fix = (k, ok) => { if (k in q && !ok(q[k])) delete q[k]; }, within01 = (v) => v >= 0 && v <= 1; fix('quality', (v) => ['low', 'med', 'high'].includes(v)); fix('music', within01); fix('sfx', within01); fix('battleSpeed', (v) => v === 1 || v === 2); fix('textSpeed', (v) => [1, 2, 3].includes(v)); fix('camera', (v) => v >= 0.2 && v <= 3); return s;
}
function mendMon(m) {
  const o = OMENS[m.id]; m.level = Math.round(num(m.level, 5, 1, MAX_LEVEL)); const like = makeMon(m.id, m.level), moves = (Array.isArray(m.moves) ? m.moves : []).filter((x) => MOVES[x?.id]).slice(0, 4);
  m.uid ||= like.uid; m.xp = num(m.xp, like.xp, 0); m.name = typeof m.name === 'string' ? m.name : null; m.trait = TRAITS[m.trait] ? m.trait : o.trait; m.temper = TEMPERS[m.temper] ? m.temper : 'plain'; m.charm = ITEMS[m.charm] ? m.charm : null; if (!obj(m.grain)) m.grain = like.grain; m.tellingSeen = obj(m.tellingSeen) || like.tellingSeen;
  m.moves = moves.length ? moves : like.moves; for (const x of m.moves) x.uses = Math.floor(num(x.uses, MOVES[x.id].uses, 0, MOVES[x.id].uses)); m.known = (Array.isArray(m.known) ? m.known : []).filter((id) => MOVES[id]); for (const x of m.moves) if (!m.known.includes(x.id)) m.known.push(x.id);
  if (!obj(m.stats) || !STATS.every((k) => m.stats[k] > 0)) m.stats = statsOf(m); m.hp = Math.floor(num(m.hp, m.stats.vigor, 0, m.stats.vigor)); if (m.status && !STATUS[m.status]) m.status = null; m.statusTurns = num(m.statusTurns, 0, 0); return m;
}
const good = (s) => { try { return mend(s); } catch { return null; } };
// On the web edition each Google account keeps its own copy in this browser, next to the journey of whoever plays without one. `who` is the account whose copy is in use.
const SITE = !!globalThis.OOS_SITE?.firebase?.apiKey; let google = null, gone = false, who = null; try { who = (SITE && localStorage.getItem('oos.who')) || null; } catch { /* storage may be blocked */ }
const key = () => (who ? `${KEY}:${who}` : KEY), setWho = (id) => { who = id; try { if (id) localStorage.setItem('oos.who', id); else localStorage.removeItem('oos.who'); } catch { /* storage may be blocked */ } };
const readLocal = () => { try { return good(JSON.parse(localStorage.getItem(key()))); } catch { return null; } };
/** When the copy in this browser was written, or null. The game may be open in two windows: a copy that this one neither read nor wrote is the other's, and must not be written over without asking. */
const stampHere = () => { try { const t = JSON.parse(localStorage.getItem(key()))?.savedAt; return Number.isFinite(t) ? t : null; } catch { return null; } };
const elsewhere = () => { if (!hear) return null; const t = stampHere(); return t !== null && t !== mine ? readLocal() : null; };
/** A write or a look did not go through. A sign-in that Google no longer knows is a matter for the player; everything else is tried again by itself. */
const failed = (e) => { if (/token-expired|invalid-(refresh|user)-token|user-(disabled|not-found|signed-out|mismatch)|null-user/.test(e?.code || '') || /store 401|signed out/.test(e?.message || '')) { gone = true; wrong = ''; } else wrong = /store 429/.test(e?.message) ? 'full' : /store 403/.test(e?.message) ? 'refused' : 'away'; };
/** The journey kept in this browser, straight away: enough to know what to fetch first. Whether the cloud holds a newer one takes a moment longer. */
export const peekLocal = readLocal;
const within = (p, ms) => Promise.race([p, new Promise((ok) => setTimeout(() => ok(null), ms))]);

async function openCloud() {
  try {
    if (SITE) { google ||= await import('./google.js'); if (!who) return null; const u = await google.start(); gone = u?.uid !== who; if (!gone) doc = google.docOf(who); return doc; }   // signed out from elsewhere: play on with the copy here, and the title says so
    if (!globalThis.claude?.use) return null;
    const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]);
    if (!db || !user) return null;
    const id = await user.id(); if (!id) return null;
    doc = db.doc(`data/users/${id}/slot1`); return doc;
  } catch { return null; }
}
/** What the cloud holds. Throws when it cannot be reached. */
async function peek() { const s = await doc.get(); return s.exists ? good(clean(s.data()).save) : null; }
/** Newest of the local and cloud saves, or null. Waits at most `ms` for the cloud; if it turns up afterwards with something newer, onLate(save) hears. */
export async function loadSave(ms = 5000, onLate) {
  const local = readLocal(); let waiting = true; mine = stampHere(); tried = Date.now(); cloud ||= openCloud(); late = hear = onLate; began = local?.savedAt || 0;
  const remote = await within(cloud.then(async (d) => {
    if (!d) return null; const r = await peek(), same = waiting && r?.run && r.run === local?.run && r.savedAt === local.savedAt; /* the very same moment: the one in the cloud is as it was written */ if (!same && follows(local, r)) { read = true; keepAll(local, r); return null; }
    if (!local || follows(r, local)) { keepAll(r, local); if (waiting) { read = true; return r; } late?.(r); }      // otherwise each has gone on without the other: the first save asks which one to keep
    return null;
  }).catch((e) => { failed(e); return null; }), ms);
  waiting = false; if (remote) { began = remote.savedAt; return remote; }
  return local;
}
/** The player answered a late cloud save: keep = go on with the journey being played, which may now replace the cloud copy. */
export function settle(keep, other, where) {
  if (keep) { if (where === 'window') mine = stampHere(); else read = true; return; } try { localStorage.setItem(key(), JSON.stringify(keepAll(other, readLocal()))); } catch { /* it is in the cloud anyway */ }
}
/** Another device has written since we last looked: ask the player before anything more goes up. */
function turnUp(s) { if (!s) { read = true; return; } read = false; late = null; hear?.(s, 'device'); }
/** Coming back to a page that has been waiting in the background: has the journey gone on somewhere else meanwhile? */
export async function lookAgain() { const o = elsewhere(); if (o) { hear(o, 'window'); return; } if (!doc?.news || busy || !read) return; try { const s = good(await within(doc.news(), 6000)); if (s) turnUp(s); } catch { /* offline */ } }

/** The web edition's account. `state`: 'out' nobody signed in, 'in', 'again' the browser has forgotten who this journey belongs to, 'away' Google cannot be reached. */
export const account = SITE && {
  get state() { return !who ? 'out' : gone || (google?.ready() && google.user()?.uid !== who) ? 'again' : doc && !wrong ? 'in' : 'away'; }, /** While 'away': 'full' Google has had enough for today, 'refused' it says no, 'away' it does not answer. */ get wrong() { return wrong; }, get name() { const u = google?.user(); return u?.displayName?.split(' ')[0] || u?.email || ''; }, get mail() { return google?.user()?.email || ''; },
  /** Fetch what the button needs, so that it can open Google's window at once. */
  prepare: async () => { google ||= await import('./google.js'); await google.start(); }, get ready() { return !!google?.ready(); }, why: (e) => google?.why(e) ?? 'Google could not be reached. Check the connection and try again.',
  /** Open Google's window. Resolves to { same, remote }: whether it is the account whose journey was already in use here, and what that account holds. Nothing has been moved yet. */
  async signIn() { google ||= await import('./google.js'); const u = await google.signIn(), same = u.uid === who, d = google.docOf(u.uid), g = await d.get(), kept = same ? null : (() => { try { return good(JSON.parse(localStorage.getItem(`${KEY}:${u.uid}`))); } catch { return null; } })(); let remote = g.exists ? good(clean(g.data()).save) : null; if (kept && !follows(remote, kept) && (follows(kept, remote) || kept.savedAt > remote.savedAt)) remote = kept; return { uid: u.uid, same, remote }; },
  /** From now on the journey in use is this account's. `save` goes there, if given; `move` takes it out of the place for players without an account. */
  async use(uid, save, move) { for (let i = 0; i < 80 && busy; i++) await new Promise((ok) => setTimeout(ok, 100)); const was = who; setWho(uid); mine = stampHere(); gone = false; wrong = ''; doc = google.docOf(uid); cloud = Promise.resolve(doc); read = true; late = null; began = save?.savedAt || 0; if (!save) return 'none'; const r = await writeSave(save); if (move && !was && r !== 'none') try { localStorage.removeItem(KEY); } catch { /* storage may be blocked */ } return r; },
  async signOut() { await google?.signOut(); setWho(null); mine = stampHere(); doc = null; cloud = null; read = false; wrong = ''; },
  /** Take the journey out of Google's keeping. It stays in this browser, as the journey of a player without an account. */
  async forget() { const mine = readLocal(); await doc.forget(); const old = key(); await this.signOut(); try { if (mine && !localStorage.getItem(KEY)) localStorage.setItem(KEY, JSON.stringify(mine)); if (mine) localStorage.removeItem(old); } catch { /* storage may be blocked */ } },
};
/** A journey brought here from another device by its code: it takes the place of the one on this device and of the cloud copy. */
export async function takeSave(save) { for (let i = 0; i < 80 && busy; i++) await new Promise((ok) => setTimeout(ok, 100)); read = true; late = null; mine = stampHere(); return writeSave(save); }
/** Returns 'cloud', 'local' or 'none' for where the save landed; 'held' when another window has gone on with the journey, and the player has to say which one counts first. */
export async function writeSave(state) {
  const o = elsewhere(); if (o) { hear(o, 'window'); return 'held'; }
  const save = clean(takeUp(state)); save.savedAt = Date.now(); state.savedAt = save.savedAt;
  let where = 'none';
  try { localStorage.setItem(key(), JSON.stringify(save)); mine = save.savedAt; where = 'local'; } catch { /* storage may be blocked */ }
  if (!doc) { if (SITE && who && !gone && Date.now() - tried > 60000) { tried = Date.now(); read = false; late = hear; cloud = openCloud(); } return where; }      // Google could not be reached when the game began: ask again now and then
  if (busy) { queued = save; return where; }
  busy = true;
  try { // never write over a journey we have not looked at
    if (!read) { const r = await within(peek().then((q) => [q]), 5000); if (r && (!r[0] || (r[0].run ? follows(save, r[0]) : r[0].savedAt <= began))) read = true; else if (r) { const f = late; late = null; f?.(r[0]); } else wrong = 'away'; }
    if (read) { if ((await within(doc.set({ save }).then(() => true), 8000)) === true) { where = 'cloud'; wrong = ''; } else wrong = 'away'; }
  } catch (e) { if (e?.code === 'moved') turnUp(good(e.save)); else failed(e); /* offline, full or view-only: the local copy stands */ }
  busy = false;
  if (queued) { const q = queued; queued = null; writeSave(q); }
  return where;
}
