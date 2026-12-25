// Saves: this browser first, then the player's private cloud copy so PC and phone share one journey.
import { OMENS, MAX_LEVEL, STATS, makeMon, statsOf } from '../data/omens.js';
import { MOVES } from '../data/moves.js';
import { ITEMS } from '../data/items.js';
import { TRAITS } from '../data/traits.js';
import { TEMPERS } from '../data/tempers.js';
import { STATUS } from '../data/conditions.js';
import { REGIONS, freshTwo } from '../region.js';

const KEY = 'oos.save.v1', ISLE = ['start', 'oath', 'juno1', 'cloak', 'sable', 'maro', 'forgot', 'caldis', 'end'], BEATS = [...ISLE, 'vsail', 'vland', 'vtown', 'vboard', 'vjuno', 'vposy', 'vkiln', 'vkeeper', 'vharrow', 'vtell', 'vend'];
let cloud = null, doc = null, busy = false, queued = null, began = 0, read = false, late = null, hear = null;   // began: when the save we play from was made. read: we know what the cloud holds
const clean = (o) => JSON.parse(JSON.stringify(o));
const obj = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : null), num = (v, d, lo = -Infinity, hi = Infinity) => (Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : d), one = (v, of, d) => (of.includes(v) ? v : d);
/** A save that is whole goes through untouched. Anything torn, or written by a version that knew things this one does not, is put right piece by piece, so the journey goes on. */
export function mend(s) {
  if (!obj(s) || s.v !== 1 || !obj(s.flags) || !Array.isArray(s.party)) return null;
  const flags = s.flags, found = (k, n, o = s) => [...new Set((Array.isArray(o[k]) ? o[k] : []).filter((i) => Number.isInteger(i) && i >= 0 && i < n))], marks = (k) => obj(s[k]) || {}, mons = (l) => (Array.isArray(l) ? l : []).filter((m) => obj(m) && OMENS[m.id]).map(mendMon);
  Object.assign(s, { name: (typeof s.name === 'string' && s.name.trim().slice(0, 16)) || 'Wren', look: one(s.look, ['A', 'B'], 'A'), difficulty: one(s.difficulty, ['story', 'normal', 'hard'], 'normal'), beat: one(s.beat, BEATS, BEATS.findLast((b) => flags[b]) || 'start'), party: mons(s.party), box: mons(s.box) });
  while (s.party.length > 6) s.box.push(s.party.pop()); if (!s.party.length && s.box.length) s.party.push(s.box.shift());
  if (flags.oath && !s.party.length) s.party.push(makeMon(['drumlin', 'tollkin', 'stokit'].find((k) => flags['took_' + k]) || 'drumlin', 5 + 2 * ISLE.filter((b) => flags[b]).length));   // nobody goes on alone
  const bag = {}; for (const [k, n] of Object.entries(marks('bag'))) if (ITEMS[k] && n >= 1) bag[k] = Math.floor(n); s.bag = bag;
  Object.assign(s, { salt: Math.floor(num(s.salt, 0, 0)), seen: marks('seen'), caught: marks('caught'), beaten: marks('beaten'), shards: found('shards', 12), chests: found('chests', 8), stones: found('stones', 5), time: num(s.time, 7.5, 0, 24), weather: one(s.weather, ['clear', 'squall', 'fog', 'glassfall', 'glare'], 'clear'), playSecs: num(s.playSecs, 0, 0), savedAt: num(s.savedAt, 0, 0) });
  const place = (o) => { if (!obj(o.pos) || ![o.pos.x, o.pos.y, o.pos.z].every(Number.isFinite)) o.pos = null; const c = obj(o.charted); if ('charted' in o && !(Array.isArray(c?.rows) && c.rows.every(Number.isInteger))) delete o.charted; }; place(s);
  // the second region. A journey that has never left the isle says nothing about it, and goes on saying nothing
  if ('region' in s && !Object.hasOwn(REGIONS, s.region)) s.region = 'isle';
  if ('two' in s || s.region === 'vitrine') {
    const t = (s.two = Object.assign(freshTwo(), obj(s.two))); Object.assign(t, { shards: found('shards', 12, t), chests: found('chests', 8, t), stones: found('stones', 5, t) }); place(t);
    if ('mirrors' in t) t.mirrors = Object.fromEntries(Object.entries(obj(t.mirrors) || {}).filter(([, v]) => Number.isFinite(v))); if ('race' in t) t.race = Object.fromEntries(Object.entries(obj(t.race) || {}).filter(([, v]) => v > 0 && v < 3600));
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
  const local = readLocal(); let waiting = true; cloud ||= openCloud(); late = hear = onLate; began = local?.savedAt || 0;
  const remote = await within(cloud.then(async (d) => {
    if (!d) return null; const r = await peek(); if (waiting) { read = true; return r; }
    if (r && r.savedAt > began) late?.(r); else read = true; return null;
  }).catch(() => null), ms);
  waiting = false; if (remote && remote.savedAt > began) { began = remote.savedAt; return remote; }
  return local;
}
/** The player answered a late cloud save: keep = go on with the journey being played, which may now replace the cloud copy. */
export function settle(keep, other) {
  if (keep) { read = true; return; } try { localStorage.setItem(key(), JSON.stringify(other)); } catch { /* it is in the cloud anyway */ }
}
/** Another device has written since we last looked: ask the player before anything more goes up. */
function turnUp(s) { if (!s) { read = true; return; } read = false; late = null; hear?.(s); }
/** Coming back to a page that has been waiting in the background: has the journey gone on somewhere else meanwhile? */
export async function lookAgain() { if (!doc?.news || busy || !read) return; try { const s = good(await within(doc.news(), 6000)); if (s) turnUp(s); } catch { /* offline */ } }

/** The web edition's account. `state`: 'out' nobody signed in, 'in', 'again' the browser has forgotten who this journey belongs to, 'away' Google cannot be reached. */
export const account = SITE && {
  get state() { return !who ? 'out' : doc ? 'in' : gone ? 'again' : 'away'; }, get name() { const u = google?.user(); return u?.displayName?.split(' ')[0] || u?.email || ''; }, get mail() { return google?.user()?.email || ''; },
  /** Fetch what the button needs, so that it can open Google's window at once. */
  prepare: async () => { google ||= await import('./google.js'); await google.start(); }, get ready() { return !!google?.ready(); }, why: (e) => google?.why(e) ?? 'Google could not be reached. Check the connection and try again.',
  /** Open Google's window. Resolves to { same, remote }: whether it is the account whose journey was already in use here, and what that account holds. Nothing has been moved yet. */
  async signIn() { google ||= await import('./google.js'); const u = await google.signIn(), same = u.uid === who, d = google.docOf(u.uid), g = await d.get(), kept = same ? null : (() => { try { return good(JSON.parse(localStorage.getItem(`${KEY}:${u.uid}`))); } catch { return null; } })(); let remote = g.exists ? good(clean(g.data()).save) : null; if (kept && !(remote?.savedAt >= kept.savedAt)) remote = kept; return { uid: u.uid, same, remote }; },
  /** From now on the journey in use is this account's. `save` goes there, if given; `move` takes it out of the place for players without an account. */
  async use(uid, save, move) { for (let i = 0; i < 80 && busy; i++) await new Promise((ok) => setTimeout(ok, 100)); const was = who; setWho(uid); doc = google.docOf(uid); cloud = Promise.resolve(doc); read = true; late = null; began = save?.savedAt || 0; if (!save) return 'none'; const r = await writeSave(save); if (move && !was && r !== 'none') try { localStorage.removeItem(KEY); } catch { /* storage may be blocked */ } return r; },
  async signOut() { await google?.signOut(); setWho(null); doc = null; cloud = null; read = false; },
  /** Take the journey out of Google's keeping. It stays in this browser, as the journey of a player without an account. */
  async forget() { const mine = readLocal(); await doc.forget(); const old = key(); await this.signOut(); try { if (mine && !localStorage.getItem(KEY)) localStorage.setItem(KEY, JSON.stringify(mine)); if (mine) localStorage.removeItem(old); } catch { /* storage may be blocked */ } },
};
/** A journey brought here from another device by its code: it takes the place of the one on this device and of the cloud copy. */
export async function takeSave(save) { for (let i = 0; i < 80 && busy; i++) await new Promise((ok) => setTimeout(ok, 100)); read = true; late = null; return writeSave(save); }
/** Returns 'cloud', 'local' or 'none' for where the save landed. */
export async function writeSave(state) {
  const save = clean(state); save.savedAt = Date.now(); state.savedAt = save.savedAt;
  let where = 'none';
  try { localStorage.setItem(key(), JSON.stringify(save)); where = 'local'; } catch { /* storage may be blocked */ }
  if (!doc) return where;
  if (busy) { queued = save; return where; }
  busy = true;
  try { // never write over a journey we have not looked at
    if (!read) { const r = await within(peek().then((q) => [q]), 5000); if (r && (!r[0] || r[0].savedAt <= began)) read = true; else if (r) { const f = late; late = null; f?.(r[0]); } }
    if (read && (await within(doc.set({ save }).then(() => true), 8000)) === true) where = 'cloud';
  } catch (e) { if (e?.code === 'moved') turnUp(good(e.save)); /* otherwise offline or view-only: the local copy stands */ }
  busy = false;
  if (queued) { const q = queued; queued = null; writeSave(q); }
  return where;
}
