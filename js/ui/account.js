// The web edition's own parts: signing in with Google, putting the game on the Home screen, sharing it. js/main.js (G.google) does the work, this is only what you see of it.
import { h, clear } from './dom.js';
import { icon } from './icons.js';

let offer = null; const heard = new Set();   // the browser's own offer to install the game, kept until somebody asks for it
const tell = () => { for (const f of heard) f(); }, installed = () => matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches && !document.fullscreenElement;
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); offer = e; tell(); }); addEventListener('appinstalled', () => { offer = null; tell(); });
async function install(kit) { const o = offer; if (!o) return; kit.sfx('ui_ok'); offer = null; o.prompt(); const r = await o.userChoice.catch(() => null); if (r?.outcome !== 'accepted') offer = o; tell(); }

/** A button that signs in. `say` hears the line that comes out of it. */
function signButton(kit, say, cls = '') {
  const { G } = kit; let busy = false; G.google.prepare().catch(() => {});
  return h('button.btn.cut' + cls, { onclick: async () => { if (busy) return; busy = true; kit.sfx('ui_ok'); say('Waiting for Google’s window…'); const line = await G.google.signIn(); busy = false; say(line); } }, G.google.state === 'again' ? 'Sign in with Google again' : 'Sign in with Google');
}
/** On the title: the way in, for as long as nobody is signed in, and the way onto the Home screen. What comes of it is said in the line under the buttons. */
export function titlePart(kit) {
  const { G } = kit, row = h('div.pair.acct'), say = (t) => { const v = kit.root.querySelector('.title:not(.leaving) .ver'); if (v) { was ??= v.textContent; clear(v, t || was); v.classList.toggle('loud', !!t); } }; let was = null;
  const draw = () => { const out = G.google && ['out', 'again'].includes(G.google.state), kids = [out && signButton(kit, say, '.dark'), offer && !installed() && h('button.btn.cut.dark', { onclick: () => install(kit) }, 'Add to Home screen')].filter(Boolean); row.hidden = !kids.length; row.classList.toggle('one', kids.length === 1); clear(row, kids); };
  draw(); heard.add(function again() { if (row.isConnected) draw(); else heard.delete(again); }); return row;
}
export const titleLine = (kit) => (kit.G.google.state === 'in' ? `. Signed in${kit.G.google.name ? ` as ${kit.G.google.name}` : ''}` : null);

/** On the Save page: who is signed in, and what can be done about it. */
export function accountPart(kit) {
  const { G } = kit, g = G.google, part = h('div.acct'), line = h('p', { role: 'status' }), say = (t) => { clear(line, t); if (g.state !== was) draw(); }; let was = '';
  const draw = () => {
    was = g.state; const inn = was === 'in';
    clear(part, h('h3.grp', 'Your Google account'),
      h('p', { in: `Signed in${g.mail ? ` as ${g.mail}` : ''}. This journey is saved with Google: sign in on another device and press Continue.`, out: 'Sign in, and your journey follows you to every phone and computer where you do the same.', again: 'This browser has forgotten your sign-in. The journey is safe here; sign in again to keep saving it with Google.', away: `${{ full: 'Google has taken all the saves it will take today.', refused: 'Google will not take this save just now.' }[g.wrong] || 'Google cannot be reached just now.'} The journey is saved on this device, and is sent to Google as soon as it can be.` }[was]),
      h('div.acts', inn ? [h('button.btn.cut', { onclick: () => out() }, 'Sign out'), h('button.btn.cut.quiet', { onclick: () => wipe() }, 'Delete it from Google')] : was !== 'away' && signButton(kit, say)), line);
  };
  const out = async () => { if (await kit.ask('Sign out?', 'The journey stays in your Google account. On this device, the next player starts without it.', ['Stay signed in', 'Sign out'])) { clear(line, 'Signing out…'); g.signOut(); } };
  const wipe = async () => { if (!(await kit.ask('Delete the journey from Google?', 'It is taken out of your account and you are signed out. A copy stays in this browser only.', ['Leave it', 'Delete it']))) return; clear(line, 'Deleting…'); try { await g.forget(); } catch { clear(line, 'Google could not be reached. Nothing was deleted.'); } };
  draw(); return part;
}
/** In Settings: the Home screen, and a link to send. */
export function installPart(kit, set) { if (installed() || !offer) return null; return set('On your Home screen', 'Opens like an app, with no bars round it', h('button.btn.cut', { onclick: () => install(kit) }, 'Add it')); }
export function sharePart(kit, set) {
  const link = location.origin + location.pathname, b = h('button.btn.cut', { onclick: async () => { kit.sfx('ui_ok'); if (navigator.share) try { await navigator.share({ title: 'Omens of Stormglass', url: link }); return; } catch (e) { if (e?.name === 'AbortError') return; } try { await navigator.clipboard.writeText(link); clear(b, 'Link copied'); } catch { clear(b, link); } } }, 'Share the link'); return set('Play with somebody', 'Sends them the address of the game', b);
}
