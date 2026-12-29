// Captain Finch, once chapter two is over: the grey letter, the way to Tapersea, and from then on the boat to anywhere. Used on the isle (harbour() in two.js), in the Vitrine and in Tapersea.
// The words of chapter three are fetched only when chapter two is done, so that nobody waits for them before.
//   const far = crossing(t, { act, region, at, beside, from })     at() where she stands, beside() where Juno waits, from() where Juno comes running from
//   await far.finch()   -> true if there was nothing left for the older chapter to say        far.objective()  -> the errand once chapter two is done, or null        far.gone()  is Juno away with you?
// Once chapter four is over, a letter comes in a bottle, from somebody in the north who needs help (js/story/script5.js, `bottle`): the way to the Rime. That boat goes both ways, whenever you like.
// Once chapter five is over, a postcard comes from a forest in the south (js/story/script6.js, `postcard`): the way to the Everleaf. That boat goes both ways, too.
// Once chapter three is over she means to take you to First Light. She gets as far as the middle of your name (js/story/script4.js, `plan` and `forgotten`); after that there is no way back until chapter four lets you go.
import { REGIONS } from '../region.js';
import { OMENS } from '../data/omens.js';

/** Juno comes running to the two of you: seen from wherever neither the captain nor you stand in front of the lens. */
const ROUND = { secs: 0.7, low: 0.6, free: true, turn: [0, 28, -28, 62, -62, 84, -84, 110, -110, 135, -135, 160, -160] };
/** Chapter three's flags in order, and those worth a save the moment they go up, even in the middle of a scene. */
export const BEATS = ['wsail', 'wland', 'wcity', 'whook', 'wjuno', 'woffice', 'wfen', 'wcal', 'wkeeper', 'wboss', 'wtell', 'wend'];
export const SAFE = ['wsail', 'wland', 'wdorrit', 'wcity', 'whook', 'wjuno', 'whall', 'wblank', 'wregister', 'woffice', 'wqueue', 'wfen', 'wsable', 'wmarnie', 'wcal', 'wkeeper', 'warrive', 'wmet', 'wboss', 'wtell', 'wdawn', 'wend'];

/** The omen you have had the longest, and what it was when it was small: the one you chose in Oda's yard, if it still travels with you, or whoever goes first. */
const LINES = { drumlin: ['drumlin', 'gorrumble', 'thundermoor'], tollkin: ['tollkin', 'knellhulk', 'steepletide'], stokit: ['stokit', 'hearthgar', 'grimforge'] }, SMALL = { drumlin: 'only a lamb, with a drum on', tollkin: 'only a crab, in a bell', stokit: 'only a cub, with a hot tummy' };
export function partnerOf(G) {
  const f = G.state.flags || {}, l = G.state.party || [], own = Object.keys(LINES).find((k) => f['took_' + k]), m = l.find((q) => LINES[own]?.includes(q.id)), a = m || l[0], id = a?.id || own || 'drumlin';
  return { id, first: !!m, small: m ? SMALL[own] : 'only little', name: a?.name || OMENS[id]?.name || 'your omen' };
}
/** What chapter four's words need filled in, wherever they are spoken. */
export const tokens4 = (G) => { const name = () => G.state.name || 'Wren'; return { bit: () => name().slice(0, Math.max(1, Math.ceil(name().length / 2))), shout: () => name().toUpperCase(), partner: () => partnerOf(G).name, beast: () => partnerOf(G).small }; };

export function crossing(t, { act, region, at, beside, from }) {
  const { G, flag, ui, say, hush, music } = t; let BOOK = null, coming = null, FOUR = null, last = null, FIVE = null, last5 = null, SIX = null, last6 = null, bits = null, finds = null, own6 = null;
  /** Is there anywhere to go after Tapersea yet? */
  const further = () => flag('wend') && !REGIONS.eye.shut, north = () => flag('hend') && !REGIONS.rime?.shut, south = () => flag('rend') && !REGIONS.everleaf?.shut, next = () => (further() && !flag('hsail')) || (north() && !flag('rsail')) || (south() && !flag('fsail'));
  const load4 = () => (last ||= import('./script4.js').then((m) => {
    FOUR = m; const T = t.book.TALK; for (const [who, sets] of Object.entries(m.HOME[region] || {})) T[who] = [...sets, ...(T[who] || [])]; t.book.tokens = { ...tokens4(G), ...t.book.tokens }; t.refresh();
  }).catch((e) => { last = null; console.warn('the words of chapter four', e.message); }));
  const load5 = () => (last5 ||= Promise.all([import('./script5.js'), import('./props4.js'), import('./props5.js')]).then(([m, p4, p5]) => {
    FIVE = m; const T = t.book.TALK; for (const [who, sets] of Object.entries(m.HOME[region] || {})) T[who] = [...sets, ...(T[who] || [])]; t.book.tokens = { ...tokens4(G), ...t.book.tokens }; if (G.THREE && G.scene && !flag('rsail')) { bits ||= p4.createBits(G); finds ||= p5.createFinds(G); } t.refresh();
  }).catch((e) => { last5 = null; console.warn('the words of chapter five', e.message); }));
  const load6 = () => (last6 ||= Promise.all([import('./script6.js'), import('./props6.js')]).then(([m, p6]) => {
    SIX = m; const T = t.book.TALK; for (const [who, sets] of Object.entries(m.HOME[region] || {})) T[who] = [...sets, ...(T[who] || [])]; if (G.THREE && G.scene && !flag('fsail')) { own6 ||= p6.createFinds6(G); import('../humans/index.js').then((h) => h.loadHumans(['clemency', 'ivo'])).catch(() => {}); } t.refresh();
  }).catch((e) => { last6 = null; console.warn('the words of chapter six', e.message); }));
  t.add({ id: 'pound', kind: 'npc', human: 'clemency', look: 'B', radius: 0, prompt: null, at: () => act?.marks.pound, face: () => G.player?.pos, visible: () => !!act?.marks.pound });      // Miss Pound without her hat, wherever the captain happens to be
  t.add({ id: 'partner', kind: 'omen', get omen() { return partnerOf(G).id; }, radius: 0, prompt: null, at: () => act.marks.partner, face: () => G.player?.pos, visible: () => !!act?.marks.partner });
  /** Captain Finch has the chart out. Then somebody, a long way off, strikes a match. */
  const four = () => {
    const wait = async (s) => { await ui().wait?.(s); }, me = () => G.player?.pos, f = () => at(), sfx = t.sfx, near = (d, r) => { const p = me(), q = f(), a = Math.atan2(q.x - p.x, q.z - p.z) + d; return { x: p.x + Math.sin(a) * r, y: p.y, z: p.z + Math.cos(a) * r, ry: a + Math.PI }; }, none = () => {};
    Object.assign(t.book.cues, {
      junocomes() { const to = beside?.(); if (!to) return; act.mood('juno', 'joy'); act.enter('juno', from(), [to], { v: 5, clip: 'run' }); return act.group(['juno', 'hero'], f(), ROUND); },
      async match() { await hush(); music(null); G.audio?.ambience?.('wind+canal'); sfx('match', { vol: 0.8 }); sfx('forget'); act.mood('finch', null); await wait(1.4); act.group(['finch'], me(), { secs: 1.6, low: 0.4, near: 1.1 }); },
      async junoasks() { await hush(); sfx('page_tear', { vol: 0.25 }); music('hsail'); act.look('juno', f()); act.group(['juno', 'finch'], near(-0.7, 2.4), { low: 0.6 }); }, stranger() { act.look('juno', { ...me(), y: me().y + 1.4 }); act.mood('juno', 'neutral'); act.group(['juno'], me(), { secs: 1.2, low: 0.4, near: 1.1 }); },
      arms() { const j = act.where('juno'); act.look('juno', { x: j.x + Math.sin(j.ry || 0) * 0.4, y: j.y + 0.9, z: j.z + Math.cos(j.ry || 0) * 0.4 }); act.mood('juno', 'shock'); act.group(['juno'], me(), { low: 0.6 }); }, tear() { sfx('page_tear'); act.group(['hero'], f(), { low: 0.5 }); },
      async partner() { await hush(); act.mark('partner', near(2.2, 2)); sfx('pages', { vol: 0.2 }); await wait(0.3); act.play('partner', 'happy'); act.group(['hero', 'partner'], f(), { low: 0.7, secs: 1.2 }); },
      /* down at your boots: by the time the lens comes up again, the big one has gone back where it lives, or it would stand in every picture */ dog() { const p = me(), q = near(0.7, 0.62), a = Math.atan2(q.x - p.x, q.z - p.z) + 1.15; const dog = t.entities.find((e) => e.id === 'biscuit'); if (dog) { dog.put = q; dog.busy = 'dig'; } act.mark('partner', null); sfx('bark', { vol: 0.7 }); act.view({ x: (p.x + q.x) / 2, y: p.y + 0.3, z: (p.z + q.z) / 2 }, { x: p.x + Math.sin(a) * 1.7, y: p.y + 0.72, z: p.z + Math.cos(a) * 1.7 }, 0); }, wind: none,
    });
  };
  /** A bottle out of the north, with a letter frozen into it. */
  async function bottle() {
    four(); const S = FIVE.SCENES, was = t.book.onLine, kept = t.book.follow, wait = async (s) => { await ui().wait?.(s); }, held = () => { const m = G.player.pos, y = G.player.yaw || 0, p = { x: m.x + Math.sin(y) * 0.62, y: m.y + 1.3, z: m.z + Math.cos(y) * 0.62 }, d = (G.camera?.aspect || 1.6) < 1 ? 1.5 : 1; return [p, { x: p.x - Math.sin(y - 1.15) * d, y: p.y + 0.3, z: p.z - Math.cos(y - 1.15) * d }]; }; let paper = 0; const line = was || act?.onLine; t.book.onLine = (text, who) => { if (paper && !--paper) { bits?.sheet(null); finds?.bottle(null); } return line?.(text, who); }; t.book.follow = true; let go = null;
    Object.assign(t.book.cues, {
      async bottle() { paper = 2; await hush(); const [p, e] = held(); finds?.bottle(p, e); t.sfx('ice_creak', { vol: 0.3 }); act.view({ ...p, y: p.y - 0.05 }, { x: p.x + (e.x - p.x) * 0.62, y: p.y + 0.2, z: p.z + (e.z - p.z) * 0.62 }, 0.8); await wait(0.4); },
      letter5() { finds?.bottle(null); paper = 2; const [p, e] = held(); bits?.sheet({ text: ['PLEASE SEND ANYBODY', 'WHO KNOWS ABOUT WINDOWS.', 'SOMETHING IS KNOCKING.'], at: p, eye: e }); t.sfx('papers'); act.view({ ...p, y: p.y - 0.12 }, e, 0.7); },
      junocomes() { bits?.sheet(null); const to = beside?.(); if (!to) return; act.mood('juno', 'joy'); act.enter('juno', from(), [to], { v: 5, clip: 'run' }); return act.group(['juno', 'hero'], at(), ROUND); },
    });
    try {
      if (!flag('metBottle')) { await say(S.bottle); flag('metBottle', true); } else await say(S.bottleAgain); bits?.sheet(null); go = await say(S.bottleAsk);
      if (go === 'go') { G.ahead?.('rime', true); await hush(); await ui().fade(1, 1.4); act.clear(); music(null); G.audio?.ambience?.('sea+wind'); await say(S.voyage5); await hush(); }
    } finally { bits?.sheet(null); finds?.bottle(null); t.book.onLine = was; t.book.follow = kept; }
    if (go === 'go') { flag('rsail', true); t.sail('rime'); }
  }
  /** A postcard with a bite out of it, and nineteen more pages. */
  async function postcard() {
    four(); const S = SIX.SCENES, was = t.book.onLine, kept = t.book.follow, held = () => { const m = G.player.pos, y = G.player.yaw || 0, p = { x: m.x + Math.sin(y) * 0.62, y: m.y + 1.3, z: m.z + Math.cos(y) * 0.62 }, d = (G.camera?.aspect || 1.6) < 1 ? 1.35 : 0.92; return [p, { x: p.x - Math.sin(y - 1.15) * d, y: p.y + 0.24, z: p.z - Math.cos(y - 1.15) * d }]; }, card = (id) => { paper = 2; const [p, e] = held(); own6?.paper(id, p, e); t.sfx('papers'); return act.view({ ...p, y: p.y - 0.1 }, e, 0.6); }; let paper = 0; const line = was || act?.onLine; t.book.onLine = (text, who) => { if (paper && !--paper) own6?.paper(null); return line?.(text, who); }; t.book.follow = true; let go = null;
    const side = (a, r) => { const p = G.player.pos, q = at(), w = Math.atan2(q.x - p.x, q.z - p.z) + a, z = { x: p.x + Math.sin(w) * r, y: p.y, z: p.z + Math.cos(w) * r }; return { ...z, ry: Math.atan2(p.x - z.x, p.z - z.z) }; };
    Object.assign(t.book.cues, {
      postcard: () => card('front'), pages19: () => card('pages'),
      poundcomes() { own6?.paper(null); const q = beside?.() ? side(1.5, 1.7) : side(1.5, 1.7); act.enter('pound', side(2.2, 3.4), [q], { v: 1.2 }); act.look('hero', { ...q, y: q.y + 1.4 }); return act.group(['pound'], at(), ROUND); }, poundasks() { act.mood('pound', 'sad'); return act.group(['pound'], G.player.pos, { low: 0.6 }); },
      junopacked() { const q = beside?.(); if (!q) return; act.mood('juno', 'joy'); act.enter('juno', from(), [q], { v: 5, clip: 'run' }); return act.group(['juno', 'hero'], at(), ROUND); }, junoup() { act.mood('juno', 'smug'); return act.group(['juno'], G.player.pos, { low: 0.6 }); },
    });
    try {
      if (!flag('metCard')) { await say(S.postcard); flag('metCard', true); } else await say(S.postcardAgain); own6?.paper(null); go = await say(S.postcardAsk);
      if (go === 'go') { G.ahead?.('everleaf', true); await hush(); await ui().fade(1, 1.4); act.clear(); music(null); G.audio?.ambience?.('sea+wind'); await say(S.voyage6); await hush(); }
    } finally { own6?.paper(null); t.book.onLine = was; t.book.follow = kept; act.mark('pound', null); }
    if (go === 'go') { flag('fsail', true); t.sail('everleaf'); }
  }
  async function plan() {
    four(); const S = FOUR.SCENES, was = t.book.onLine, kept = t.book.follow; t.book.onLine ||= act?.onLine; t.book.follow = true; let go = null;
    try {
      if (!flag('metPlan')) { await say(S.plan); flag('metPlan', true); } else await say(S.planAgain); go = await say(S.planAsk);
      if (go === 'go') { act.mark('juno', act.where('juno')); G.ahead?.('eye', true); await say(S.forgotten); await hush(); await ui().fade(1, 1.4); act.clear(); await say(S.voyage4); await hush(); }
    } finally { t.book.onLine = was; t.book.follow = kept; }
    if (go === 'go') { flag('hsail', true); t.sail('eye'); }
  }
  const load = () => (coming ||= import('./script3.js').then((m) => {
    BOOK = m; const T = t.book.TALK; for (const [who, sets] of Object.entries(m.HOME[region] || {})) T[who] = [...sets, ...(T[who] || [])];
    if (flag('vend')) t.refresh();
  }).catch((e) => { coming = null; console.warn('the words of chapter three', e.message); }));
  t.book.cues ||= {};
  /** The letter in your hands, and Juno behind you: from where Captain Finch stands. */
  t.book.cues.letter = () => { const f = at(), m = G.player?.pos; if (!f || !m || !act) return; act.look('hero', { ...f, y: f.y + 0.9 }); const a = Math.atan2(f.x - m.x, f.z - m.z); return act.group(['hero'], { x: m.x + Math.sin(a) * 3, z: m.z + Math.cos(a) * 3 }, { low: 0.6, near: 1.4, secs: 0.8, free: true, turn: [40, -40, 55, -55, 70, -70, 25, -25] }); };
  /** Juno has seen the stamp from the other end of the jetty. */
  t.book.cues.runs = () => {
    const to = beside?.(); if (!to || !act) return; act.mood('juno', 'shock'); act.enter('juno', from(), [to], { v: 5, clip: 'run' });
    act.look('hero', { ...to, y: to.y + 1.3 }); return act.group(['juno', 'hero'], at(), ROUND);
  };
  async function letter() {
    const { SCENES } = BOOK, was = t.book.onLine; t.book.onLine ||= act?.onLine; let to = null;
    try {
      if (!flag('metLetter')) { await say(SCENES.letter); flag('metLetter', true); to = await say(SCENES.letterAsk); }
      else { if (t.book.TALK.finch) await t.chat('finch'); to = await say(SCENES.letterAgain.map((n) => ({ ...n, choices: n.choices.filter((c) => c.id !== region) }))); }
      if (to === 'go') { G.ahead?.('tapersea', true); await hush(); await ui().fade(1, 1.2); music(null); G.audio?.ambience?.('sea+wind'); await say(SCENES.voyage3); await hush(); }
    } finally { t.book.onLine = was; }
    if (to === 'go') { flag('wsail', true); t.sail('tapersea'); }
    else if (to && to !== 'later') { await hush(); if (G.ui.travel ? await G.ui.travel(to) : true) t.sail(to); }
  }
  return {
    load, get words() { return BOOK; }, gone: () => (flag('wsail') && !flag('wend')) || (flag('hsail') && !flag('hend')) || (flag('rsail') && !flag('rend')) || (flag('fsail') && !flag('fend')), waits: () => (flag('metCard') && !flag('fsail')) || (flag('metBottle') && !flag('rsail')) || (flag('metLetter') && !flag('wsail')) || (flag('metPlan') && !flag('hsail')), next,
    async finch() {
      if (!flag('vend')) return false; await load(); if (!BOOK) return false;
      if (!flag('wsail')) { await letter(); return true; }
      if (further()) { await load4(); if (FOUR && !flag('hsail')) { await plan(); return true; } if (flag('hsail') && !flag('hland')) { t.sail('eye'); return true; } }
      if (north()) { await load5(); if (FIVE && !flag('rsail')) { await bottle(); return true; } }
      if (south()) { await load6(); if (SIX && !flag('fsail')) { await postcard(); return true; } }
      if (t.book.TALK.finch) await t.chat('finch'); if (region === 'tapersea' && flag('wtell') && !flag('wend')) return true;      // fast asleep, like everybody
      if ((await say(flag('fend') && SIX ? SIX.EXTRAS.boat6 : flag('rend') && FIVE ? FIVE.EXTRAS.boat5 : (flag('hend') && FOUR ? FOUR : BOOK).EXTRAS.boat)) === 'go') { await hush(); const to = await G.ui.travel?.(); if (to && to !== region) t.sail(to); }      // the captain's own page asks where to
      return true;
    },
    objective() {
      if (!flag('vend')) return null; if (!BOOK) { load(); return null; }
      if (south()) { if (!SIX) { load6(); return null; } return flag('fend') ? t.goal('fhomeEnd', null, {}, SIX) : t.goal(flag('fsail') ? 'fhome' : 'fready', at(), {}, SIX); }
      if (north()) { if (!FIVE) { load5(); return null; } return flag('rend') ? t.goal('rhomeEnd', null, {}, FIVE) : t.goal(flag('rsail') ? 'rhome' : 'rready', at(), {}, FIVE); }
      if (further()) { if (!FOUR) { load4(); return null; } return flag('hend') ? t.goal('hhomeEnd', null, {}, FOUR) : t.goal(flag('hsail') ? 'hhome' : 'hready', at(), {}, FOUR); }
      return flag('wend') ? t.goal('whomeEnd', null, {}, BOOK) : t.goal(flag('wsail') ? 'whome' : 'wletter', at(), {}, BOOK);
    },
  };
}
