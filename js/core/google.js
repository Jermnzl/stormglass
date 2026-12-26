// The web edition's account: signing in with Google (Firebase Authentication), and the one save that belongs to it (Cloud Firestore, spoken to directly).
// Only loaded where the page sets OOS_SITE (site/config.js). The save is kept as text, with a note of the device that wrote it; a write only goes through if nobody else has written since
// this device last looked, so two devices never quietly write over each other.
const SITE = globalThis.OOS_SITE || {}, FB = SITE.firebase || {}, HOST = SITE.store || 'https://firestore.googleapis.com';
let sdk = null, auth = null, settled = false, stamp;   // stamp: when the copy we last saw was written, null when there was none, undefined when we have not looked
const me = (() => { let id = ''; try { id = localStorage.getItem('oos.device') || ''; if (!id) localStorage.setItem('oos.device', (id = Math.random().toString(36).slice(2, 12))); } catch { id = Math.random().toString(36).slice(2, 12); } return id; })();

/** Fetch the sign-in code and see whether somebody is signed in on this browser already. Resolves to that user or null. */
export const start = () => (sdk ||= (async () => {
  const [app, a] = await Promise.all([import('../../lib/firebase-app.js'), import('../../lib/firebase-auth.js')]);
  auth = a.initializeAuth(app.initializeApp({ apiKey: FB.apiKey, authDomain: FB.authDomain, projectId: FB.projectId, appId: FB.appId }), { persistence: [a.indexedDBLocalPersistence, a.browserLocalPersistence], popupRedirectResolver: a.browserPopupRedirectResolver });
  if (SITE.authTest) a.connectAuthEmulator(auth, SITE.authTest, { disableWarnings: true }); await auth.authStateReady(); settled = true; return a;
})().catch((e) => { sdk = null; throw e; })).then(() => auth.currentUser);
export const user = () => auth?.currentUser || null;
/** Everything is here and we know who is signed in, so pressing the button can open Google's window in the same breath. Without that, browsers block it. */
export const ready = () => settled;
export async function signIn() {
  const a = (await start(), await sdk), g = new a.GoogleAuthProvider(); g.setCustomParameters({ prompt: 'select_account' }); stamp = undefined;
  return (SITE.testUser ? await a.signInWithCredential(auth, a.GoogleAuthProvider.credential(JSON.stringify(SITE.testUser))) : await a.signInWithPopup(auth, g)).user;
}
export async function signOut() { const a = await sdk; await a?.signOut(auth); stamp = undefined; }
/** What went wrong, in words. An empty string when the player simply closed the window. */
export function why(e) {
  const c = String(e?.code || ''); if (/popup-closed|cancelled-popup|user-cancelled/.test(c)) return '';
  if (/popup-blocked/.test(c)) return 'The browser held back Google’s window. Press the button once more, and allow pop-ups if it asks.';
  if (/unauthorized-domain/.test(c)) return 'This web address is not on the game’s list yet. (Firebase, Authentication, Settings, Authorized domains.)';
  if (/operation-not-allowed|configuration-not-found/.test(c)) return 'Google sign-in is not switched on yet. (Firebase, Authentication, Sign-in method.)';
  if (/store 40[34]/.test(e?.message)) return 'Google knows you now, but the game is not allowed to save there yet. (Firebase, Firestore, Rules.)';
  if (/store 429/.test(e?.message)) return 'Google has taken all the saves it will take today. This journey is safe on this device: try again tomorrow.';
  if (/store 5\d\d/.test(e?.message)) return 'Google could not be reached. Check the connection and try again.';
  if (/network|timeout|internal-error/.test(c) || e instanceof TypeError) return 'Google could not be reached. Check the connection and try again.';
  return `Signing in did not work (${c || e?.message || 'no reason given'}). Try again.`;
}

const url = (uid, q = '') => `${HOST}/v1/projects/${FB.projectId}/databases/(default)/documents/saves/${encodeURIComponent(uid)}${q}`;
async function ask(uid, method, q, body, keepalive) {
  const u = user(); if (!u || u.uid !== uid) throw new Error('signed out'); const token = await u.getIdToken();
  return fetch(url(uid, q), { method, headers: { Authorization: `Bearer ${token}`, ...(body ? { 'Content-Type': 'application/json' } : {}) }, body, keepalive });
}
/** The save of one account, in the shape js/core/save.js wants: get() and set(). A set() that finds somebody else's newer writing throws { code: 'moved', save }. */
export function docOf(uid) {
  async function get() {
    const r = await ask(uid, 'GET', ''); if (r.status === 404) { stamp = null; return { exists: false, data: () => null }; } if (!r.ok) throw new Error('store ' + r.status);
    const d = await r.json(), f = d.fields || {}; stamp = d.updateTime; let save = null; try { save = JSON.parse(f.save?.stringValue); } catch { /* torn: mend() says so */ } return { exists: true, by: f.by?.stringValue, data: () => ({ save }) };
  }
  async function put(text, at) {
    const body = JSON.stringify({ fields: { save: { stringValue: text }, savedAt: { integerValue: String(at) }, by: { stringValue: me } } }), r = await ask(uid, 'PATCH', stamp ? `?currentDocument.updateTime=${encodeURIComponent(stamp)}` : '?currentDocument.exists=false', body, body.length < 60000);
    if (r.ok) { stamp = (await r.json()).updateTime; return true; } if (r.status === 409 || r.status === 412 || r.status === 404 || (r.status === 400 && /PRECONDITION/.test(await r.text()))) return false; throw new Error('store ' + r.status);
  }
  return {
    get,
    async set({ save }) {
      const text = JSON.stringify(save); if (stamp === undefined) await get(); if (await put(text, save.savedAt || 0)) return;
      const now = await get(); if (now.exists && now.by !== me) throw Object.assign(new Error('moved'), { code: 'moved', save: now.data().save }); if (!(await put(text, save.savedAt || 0))) throw new Error('store busy');   // our own writing, whose answer got lost on the way
    },
    /** Somebody else's writing since we last looked, or null. */
    async news() { const was = stamp; if (was === undefined) return null; const now = await get(); if (now.exists && stamp !== was && now.by !== me) return now.data().save; return null; },
    async forget() { const r = await ask(uid, 'DELETE', ''); if (!r.ok && r.status !== 404) throw new Error('store ' + r.status); stamp = null; },
  };
}
