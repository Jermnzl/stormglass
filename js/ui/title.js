// The title page: whose journey it is, where it stands, and the log a new traveller signs. The picture behind it is js/ui/title-scene.js.
// The name is drawn once, as shapes, in index.html (#oos-*): the loading screen shows the same drawing in the same place, so one hands over to the other.
import { h, clear, clock, calm, clamp, tween, every } from './dom.js';
import { icon } from './icons.js';
import { view, rect } from '../core/view.js';
import { turnButton } from './turn.js';
import { enterCode } from './journey.js';
import { titlePart, titleLine } from './account.js';
import { hereOf, lastChapter, regionOf } from '../region.js';
import { landOf, NAMES } from './lore.js';

export const VERSION = `Chapters one to ${['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'][lastChapter() - 1]}, version 17.2`;
const BOX = 'viewBox="0 0 2400 690" aria-hidden="true" focusable="false"', use = (id) => `<use href="#oos-${id}"/>`;
/** The name at rest, and the light that runs along its split. Same markup as the loading screen's. */
export const MARK = `<svg ${BOX}>${use('back')}<g class="face">${use('face')}</g></svg><div class="run"><div><svg ${BOX}>${use('lit')}</svg></div></div>`;
const MODES = [['story', 'Story', 'Gentler foes and wider timing. For the mystery first.'], ['normal', 'Normal', 'Foes fight sensibly. Plan ahead and you’ll be fine.'], ['hard', 'Hard', 'Foes hit harder and think further. They know their own legends.']];
const LOOKS = [['A', 'Cropped'], ['B', 'Braided']];

export function createTitle(kit) {
  const { G, root, nav, pics } = kit; let now = null, away = null;
  return {
    /** A save that turned up late: offer it, unless the player has already gone past the first page. */
    update(o) { now?.(o); },
    show({ hasSave = false, save = null } = {}) {
      return new Promise((ok) => {
        const stage = G.titleScene && G.world?.group ? G.titleScene : null, mark = h('h1.wordmark', { 'aria-label': 'Omens of Stormglass', svg: MARK }), front = h('div.front'), veil = h('div.veil'), light = mark.querySelector('.run'), face = mark.querySelector('.face');
        const el = h('div.title' + (stage ? '.clear' : ''), { style: { '--in': 0 } }, veil, h('div.scrim'), mark, front); let shut = null, page = '', form = null, pick = null;
        const layer = (o) => { shut?.(); shut = nav.open({ el, ...o }); };
        const done = (r) => { if (page === 'gone') return; page = 'gone'; now = null; kit.sfx('ui_ok'); if (r.action === 'continue') kit.sfx('bell', { vol: 0.5 }); if (stage) { stage.onStrike = null; stage.leave(); } shut(); front.inert = true; el.classList.add('leaving'); ok(r); };

        // Loading has filled the split in the name with light. The first stroke lets it go: it runs out of the lettering and down to the tower, the picture comes up out of the
        // dark behind it, and after that a new stroke comes through now and then. On the shared clock, so it keeps step with the scene however slowly that is running.
        const wake = (k) => { face.style.opacity = 0.4 + 0.6 * clamp((k - 0.06) / 0.35, 0, 1); veil.style.opacity = 0.55 * (1 - clamp((k - 0.28) / 0.3, 0, 1)); veil.hidden = k >= 0.6; }, at = (v) => light.style.setProperty('--a', v.toFixed(1) + '%');
        function strike(n) {
          const first = !n, secs = first ? 0.42 : 0.8; if (calm()) { wake(1); at(-101); return; } let t = 0;
          every((dt) => { t += dt; if (!el.isConnected) return false; if (first && page === 'menu') wake(t); const k = clamp(t / secs, 0, 1), e = first ? k * k * (1.6 - 0.6 * k) : k * k * (3 - 2 * k) * 0.6 + k * 0.4; at(k < 1 ? (first ? 0 : -101) + (first ? 101 : 202) * e : -101); return t < Math.max(secs, first ? 0.7 : 0); });
        }

        /** Measure the page and tell the picture where there is room for it. */
        function frame() {
          if (!stage?.active) return; const W = view.w, H = view.h, tall = W < H || el.classList.contains('typing'), m = rect(mark), at = (x, y) => [x / W, y / H];
          if (page === 'menu' && pick) {
            const p = rect(pick), top = m.bottom / H, b = p.top / H;
            if (tall) { const feet = b - 0.034, size = clamp((b - top) * 0.5, 0.16, 0.34); stage.place({ menu: { x: 0.33, feet, head: feet - size, tower: 0.645, tip: top + 0.014, mate: 0.5, wind: 1, step: -1.1, air: [-0.18, 1.18, top + 0.085], from: at(m.left + m.width * 0.625, m.bottom) } }); }
            else { const x0 = Math.max(m.right, p.right) / W, w = 1 - x0, low = H <= 480; stage.place({ menu: { x: x0 + w * 0.66, feet: low ? 0.965 : 0.95, head: low ? 0.47 : 0.53, tower: x0 + w * 0.23, tip: low ? 0.1 : 0.15, mate: x0 + w * 0.45, wind: -1, step: 0.8, air: [x0 - 0.06, 1.12, low ? 0.3 : 0.27], from: at(m.left + m.width * 0.985, m.top + m.height * 0.44) } }); }
          } else if (page === 'join' && form) {
            const s = rect(form.sign), t = rect(form.terms), g = rect(form.tag);
            if (tall) { const feet = g.top / H - 0.008, head = Math.min(feet - 0.12, Math.max(s.bottom / H + 0.028, feet - Math.min(0.5, (0.9 * W) / H))); stage.place({ join: { x: 0.5, feet, head, lens: 1.05, gap: 0.47, veer: 0.3 } }); }
            else { const x0 = Math.max(s.right, t.right) / W, low = H <= 480; stage.place({ join: { x: (x0 + 1) / 2, feet: g.top / H - 0.012, head: low ? 0.1 : 0.17, lens: low ? 0.66 : 0.74, gap: (1 - x0) * 0.5, veer: 0.3 } }); }
          }
        }
        function rise() { el.style.setProperty('--in', 0); return calm() ? el.style.setProperty('--in', 1) : tween(0.7, (k) => el.style.setProperty('--in', k.toFixed(3)), (k) => k); }

        function menu() {
          const at = regionOf(save), spot = save && hereOf(save)?.pos, place = hasSave && ((landOf(G) === at && spot && G.world?.zoneAt?.(spot.x, spot.z, spot.y)?.name) || (at !== 'isle' && NAMES[at])), who = [save?.name, place, save?.playSecs && clock(save.playSecs)].filter(Boolean).join(', ');
          const cont = hasSave && h('button.btn.cut.go.big', { onclick: () => done({ action: 'continue' }) }, 'Continue', who && h('small', who));
          const fresh = h('button.btn.cut' + (hasSave ? '' : '.go.big'), { onclick: hasSave ? warn : join }, 'New game'), sets = h('button.btn.cut.dark', { onclick: settings }, h('span', { svg: icon('settings') }), 'Settings');
          page = 'menu'; el.dataset.page = page; form = null; const bring = h('button.btn.cut' + (hasSave ? '' : '.dark'), { onclick: async () => { const s = await enterCode(kit, hasSave ? save : null); if (s) await G.takeJourney(s); } }, 'Journey code'); pick = h('div.pick', cont, hasSave ? h('div.pair', fresh, bring) : [fresh, bring], G.site && titlePart(kit), h('div.more', sets, turnButton(kit, true)), h('p.ver', VERSION, G.google && titleLine(kit)));
          clear(front, pick); layer({ first: () => cont || fresh }); stage?.page('menu'); frame(); rise();
        }
        function settings() {
          const from = document.activeElement, end = () => { kit.sfx('close'); off(); leaf.remove(); G.setQuality?.(G.state.settings.quality); frame(); nav.refocus(from); };
          const leaf = h('div.sheet.in.only', { role: 'dialog', 'aria-label': 'Settings' }, h('section.page.cut.ruled', G.ui.menu.settings(), h('button.iconbtn.cut.shut', { 'aria-label': 'Close settings', svg: icon('close'), onclick: end })));
          kit.sfx('open'); root.insertBefore(leaf, root.lastChild); const off = nav.open({ el: leaf, back: end, first: () => leaf.querySelector('.sets [aria-checked=true]') || leaf.querySelector('.body button') });
        }
        /** There is only one log, so starting over writes on top of it. Say whose journey that is first. */
        async function warn() {
          const s = save || {}, when = s.savedAt ? `, last saved ${new Date(s.savedAt).toLocaleString([], { weekday: 'long', day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit' })}` : '';
          if (await kit.ask('Write over this journey?', `The log already holds ${s.name || 'Wren'}’s journey${s.playSecs ? ` (${clock(s.playSecs)}${when})` : when}. A new game takes its place, and it cannot be brought back.`, ['Keep it', 'Start over'])) join(); else menu();
        }
        function join() {
          page = 'join'; el.dataset.page = page; wake(1); pick = null; let look = stage?.state?.look || 'A', mode = 'normal'; kit.sfx('ui_ok');
          const name = h('input', { type: 'text', maxlength: 12, id: 'oos-name', autocomplete: 'off', autocapitalize: 'words', spellcheck: 'false', value: 'Wren', enterkeyhint: 'done' }); name.addEventListener('focus', () => name.select()); name.addEventListener('blur', () => typing());   // done typing, whatever the keyboard says
          const radio = (list, cls, cur, set) => list.map(([id, ...kids]) => h('button.opt' + cls, { role: 'radio', 'aria-checked': String(id === cur), 'data-v': id, onclick: (e) => { const b = e.currentTarget; for (const s of b.parentNode.children) s.setAttribute('aria-checked', String(s === b)); kit.sfx('ui_move'); set(id); } }, kids));
          const hint = h('p.hint', MODES[1][2]), go = h('button.btn.cut.go', { onclick: () => done({ action: 'new', name: name.value.replace(/\s+/g, ' ').trim().slice(0, 12) || 'Wren', look, difficulty: mode }) }, 'Begin'), back = h('button.btn.cut.quiet', { onclick: menu }, 'Back');
          const sign = h('div.sign.cut.ruled', h('h2', 'Sign the log'), h('div', h('label', { for: 'oos-name' }, 'Your name'), name));
          const looks = h('div.looks', { role: 'radiogroup', 'aria-label': 'Your look' }, radio(LOOKS.map(([id, t]) => [id, stage ? null : pics.person('hero', { look: id }), h('span.tag.cut', h('i'), t)]), '.figure', look, (v) => { look = v; stage?.look(v); }));
          const terms = h('div.terms.cut.ruled', h('span.lab', 'Difficulty'), h('div.three', { role: 'radiogroup', 'aria-label': 'Difficulty' }, radio(MODES.map(([id, t]) => [id, t]), '.cut', mode, (v) => { mode = v; clear(hint, MODES.find((m) => m[0] === v)[2]); })), hint, h('div.foot', back, go));
          form = { sign, terms, tag: looks.querySelector('.tag') }; clear(front, h('div.join', { role: 'form', 'aria-label': 'Sign the log' }, sign, looks, terms));
          layer({ first: () => go, back: menu, key: (e) => { if (e.key === 'Enter' && e.target === name && matchMedia('(pointer: coarse)').matches) { name.blur(); return true; } return false; } }); stage?.page('join'); frame(); rise();
        }

        // A phone's keyboard takes the lower half of the screen away. While it is up, only the name and the two faces stay. It always comes up the phone's own way round, so a game that has been
        // turned by hand stands up with it, and lies down again once the keyboard has gone.
        let full = innerHeight, wide = innerWidth; const typing = () => {
          const H = Math.min(innerHeight, globalThis.visualViewport?.height || innerHeight); if (view.hold) { frame(); return; } if (wide !== innerWidth) { wide = innerWidth; full = 0; } full = Math.max(full, H); const up = page === 'join' && document.activeElement?.id === 'oos-name' && full - H > 110;
          if (view.side && view.upright !== up) { view.upright = up; dispatchEvent(new Event('resize')); return; } el.style.setProperty('--seen', H + 'px'); el.classList.toggle('typing', !view.turned && up); el.classList.toggle('slim', H < 140); frame();
        };
        const ears = [[globalThis, typing], ...(globalThis.visualViewport ? [[visualViewport, typing]] : [])]; for (const [t, f] of ears) t.addEventListener('resize', f);

        away = () => { for (const [t, f] of ears) t.removeEventListener('resize', f); if (view.upright) { view.upright = false; dispatchEvent(new Event('resize')); } if (stage) stage.onStrike = null; now = null; shut?.(); el.remove(); };
        root.insertBefore(el, root.lastChild); stage?.open({ save }); menu();
        if (stage) { stage.onStrike = strike; stage.prime(); frame(); document.fonts?.ready.then(() => el.isConnected && frame()); } else { wake(1); light.style.setProperty('--a', '-101%'); }
        now = (o) => { hasSave = o.hasSave; save = o.save; if (page !== 'menu' || document.querySelector('.asks, .sheet')) return; if (stage) { stage.open({ save }); stage.prime(); } menu(); };
      });
    },
    /** Take the page away. main.js calls this once the screen is black. */
    shut() { away?.(); away = null; G.titleScene?.close(); },
    icon,
  };
}
