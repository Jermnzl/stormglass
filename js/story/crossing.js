// Captain Finch, once chapter two is over: the grey letter, the way to Tapersea, and from then on the boat to anywhere. Used on the isle (harbour() in two.js), in the Vitrine and in Tapersea.
// The words of chapter three are fetched only when chapter two is done, so that nobody waits for them before.
//   const far = crossing(t, { act, region, at, beside, from })     at() where she stands, beside() where Juno waits, from() where Juno comes running from
//   await far.finch()   -> true if there was nothing left for the older chapter to say        far.objective()  -> the errand once chapter two is done, or null        far.gone()  is Juno away with you?
// Once chapter four is over, a letter comes in a bottle, from somebody in the north who needs help (js/story/script5.js, `bottle`): the way to the Rime. That boat goes both ways, whenever you like.
// Once chapter five is over, a postcard comes from a forest in the south (js/story/script6.js, `postcard`): the way to the Everleaf. That boat goes both ways, too.
// Once chapter six is over, something comes up with the anchor (js/story/script7.js, `pot7`): the way to the Downwater. That boat goes both ways, too. When chapter seven is over, Wyn Tarrow and Cal are at home on the isle.
// Once chapter seven is over, there is an envelope under the teapot (js/story/script8.js, `post8`): the way to the Mint. That boat goes both ways, too.
// And once chapter eight is over there is a gold one (js/story/script9.js, `post9`): the way to Mount Applause.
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
  const { G, flag, ui, say, hush, music } = t; let BOOK = null, coming = null, FOUR = null, last = null, FIVE = null, last5 = null, SIX = null, last6 = null, SEVEN = null, last7 = null, own7 = null, EIGHT = null, last8 = null, own8 = null, NINE = null, last9 = null, own9 = null, bits = null, finds = null, own6 = null;
  /** Is there anywhere to go after Tapersea yet? */
  const further = () => flag('wend') && !REGIONS.eye.shut, north = () => flag('hend') && !REGIONS.rime?.shut, south = () => flag('rend') && !REGIONS.everleaf?.shut, under = () => flag('fend') && !REGIONS.downwater?.shut, mint = () => flag('dend') && !REGIONS.mint?.shut, applause = () => flag('mend') && !REGIONS.applause?.shut, next = () => (further() && !flag('hsail')) || (north() && !flag('rsail')) || (south() && !flag('fsail')) || (under() && !flag('dsail')) || (mint() && !flag('msail')) || (applause() && !flag('ksail'));
  const load4 = () => (last ||= import('./script4.js').then((m) => {
    FOUR = m; const T = t.book.TALK; for (const [who, sets] of Object.entries(m.HOME[region] || {})) T[who] = [...sets, ...(T[who] || [])]; t.book.tokens = { ...tokens4(G), ...t.book.tokens }; t.refresh();
  }).catch((e) => { last = null; console.warn('the words of chapter four', e.message); }));
  const load5 = () => (last5 ||= Promise.all([import('./script5.js'), import('./props4.js'), import('./props5.js')]).then(([m, p4, p5]) => {
    FIVE = m; const T = t.book.TALK; for (const [who, sets] of Object.entries(m.HOME[region] || {})) T[who] = [...sets, ...(T[who] || [])]; t.book.tokens = { ...tokens4(G), ...t.book.tokens }; if (G.THREE && G.scene && !flag('rsail')) { bits ||= p4.createBits(G); finds ||= p5.createFinds(G); } t.refresh();
  }).catch((e) => { last5 = null; console.warn('the words of chapter five', e.message); }));
  const load6 = () => (last6 ||= Promise.all([import('./script6.js'), import('./props6.js')]).then(([m, p6]) => {
    SIX = m; const T = t.book.TALK; for (const [who, sets] of Object.entries(m.HOME[region] || {})) T[who] = [...sets, ...(T[who] || [])]; if (G.THREE && G.scene && !flag('fsail')) { own6 ||= p6.createFinds6(G); import('../humans/index.js').then((h) => h.loadHumans(['clemency', 'ivo'])).catch(() => {}); } t.refresh();
  }).catch((e) => { last6 = null; console.warn('the words of chapter six', e.message); }));
  const load7 = () => (last7 ||= Promise.all([import('./script7.js'), import('./props7.js')]).then(([m, p7]) => {
    SEVEN = m; const T = t.book.TALK; for (const [who, sets] of Object.entries(m.HOME[region] || {})) T[who] = [...sets, ...(T[who] || [])]; if (G.THREE && G.scene && !flag('dsail')) { own7 ||= p7.createFinds7(G); import('../humans/index.js').then((h) => h.loadHumans(['ivo'])).catch(() => {}); } t.moved(); t.refresh();
  }).catch((e) => { last7 = null; console.warn('the words of chapter seven', e.message); }));
  const load8 = () => (last8 ||= Promise.resolve(region === 'isle' ? load7() : null).then(() => Promise.all([import('./script8.js'), import('./props8.js')])).then(([m, p8]) => {      // on the isle Wyn and her brother live by chapter seven's words as well
    EIGHT = m; const T = t.book.TALK; for (const [who, sets] of Object.entries(m.HOME[region] || {})) T[who] = [...sets, ...(T[who] || [])]; if (G.THREE && G.scene && !flag('msail')) { own8 ||= p8.createFinds8(G); import('../humans/index.js').then((h) => h.loadHumans(['clemency', 'ivo', 'finch'])).catch(() => {}); } t.moved(); t.refresh();
  }).catch((e) => { last8 = null; console.warn('the words of chapter eight', e.message); }));
  const load9 = () => (last9 ||= Promise.resolve(region === 'isle' ? load8() : null).then(() => Promise.all([import('./script9.js'), import('./props9.js'), import('./nine.js')])).then(([m, p9, nine]) => {
    NINE = m; const T = t.book.TALK; for (const [who, sets] of Object.entries(m.HOME[region] || {})) T[who] = [...sets, ...(T[who] || [])]; t.book.tokens = { ...tokens4(G), ...nine.tokens9(G), ...t.book.tokens }; if (G.THREE && G.scene && !flag('ksail')) { own9 ||= p9.createFinds9(G); import('../humans/index.js').then((h) => h.loadHumans(['clemency', 'ivo', 'finch'])).catch(() => {}); } t.moved(); t.refresh();
  }).catch((e) => { last9 = null; console.warn('the words of chapter nine', e.message); }));
  if (region === 'downwater') t.add({ id: 'finch', kind: 'npc', human: 'finch', radius: 0, prompt: null, at: () => act?.marks.finch, face: () => G.player?.pos, visible: () => !!act?.marks.finch });      // down the rope herself, with the envelope
  if (!['everleaf', 'downwater', 'mint', 'applause'].includes(region)) t.add({ id: 'ivo', kind: 'npc', human: 'ivo', radius: 0, prompt: null, at: () => act?.marks.ivo, face: () => G.player?.pos, visible: () => !!act?.marks.ivo });      // the ship's boy, wherever the captain happens to be
  const byGran = (side, fwd) => (flag('dend') && SEVEN ? t.off(t.v3(t.P().npc?.gran) || t.npcAt('gran', 'odaYard', -7, 3), side, fwd) : null);      // home, beside whoever swept the step for them. (Cal is chapter one's own Cal: two people with one name, and nobody could reach the first)
  if (region === 'isle') t.add({ id: 'wyn', kind: 'npc', human: 'wyn', prompt: 'Talk to Wyn', at: () => byGran(1.7, -0.5), face: () => G.player?.pos, visible: () => !!byGran(1.7, -0.5), act: () => t.chat('wyn') });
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
  /** A lobster pot, with a note in it. Everybody laughs, except one. */
  async function lobsterpot() {
    four(); const S = SEVEN.SCENES, was = t.book.onLine, kept = t.book.follow, wait = async (s) => { await ui().wait?.(s); }, line = was || act?.onLine; let paper = 0, go = null; t.book.follow = true;
    t.book.onLine = (text, who) => { if (paper && !--paper) own7?.paper(null); return line?.(text, who); };
    const me = () => G.player.pos, held = () => { const m = me(), y = G.player.yaw || 0, p = { x: m.x + Math.sin(y) * 0.62, y: m.y + 1.3, z: m.z + Math.cos(y) * 0.62 }, d = (G.camera?.aspect || 1.6) < 1 ? 1.86 : 0.92; return [p, { x: p.x - Math.sin(y - 1.15) * d, y: p.y + 0.24, z: p.z - Math.cos(y - 1.15) * d }]; };
    const side = (a, r) => { const p = me(), q = at(), w = Math.atan2(q.x - p.x, q.z - p.z) + a, z = { x: p.x + Math.sin(w) * r, y: p.y, z: p.z + Math.cos(w) * r }; return { ...z, ry: Math.atan2(p.x - z.x, p.z - z.z) }; }, ground = side(0.42, 1.15), all = (m) => { for (const id of ['finch', 'ivo']) act.mood(id, m); }, dog = () => t.entities.find((e) => e.id === 'biscuit');
    const near = (p, secs = 0.8) => act.view({ x: p.x, y: p.y + 0.2, z: p.z }, { x: p.x + (me().x - p.x) * 0.9 + 0.5, y: p.y + 1.15, z: p.z + (me().z - p.z) * 0.9 + 0.5 }, secs);
    const come = () => { const q = beside?.() || side(1.2, 1.6), b = side(-0.75, 1.5); act.mark('juno', q); act.mark('ivo', b); };
    Object.assign(t.book.cues, {
      pot7() { own7?.pot(ground); act.look(['hero', 'finch'], { ...ground, y: ground.y + 0.2 }); return near(ground); }, note7() { paper = 2; const [p, e] = held(); own7?.paper('note', p, e); t.sfx('papers'); return act.view({ ...p, y: p.y - 0.1 }, e, 0.5); },
      ivodown() { own7?.paper(null); come(); return act.group(['ivo'], me(), { low: 0.6 }); }, async laugh7() { await hush(); all('laugh'); for (const id of ['finch', 'ivo']) act.play(id, 'laugh'); act.group(['finch', 'ivo'], me(), { low: 0.8, secs: 1 }); await wait(0.8); },
      junoreads() { all(null); act.pose('juno', 'letter'); act.mood('juno', 'neutral'); return act.group(['juno'], me(), { low: 0.55, near: 1.2, secs: 1.2 }); }, finchturns() { act.mood('finch', 'neutral'); return act.group(['finch'], me(), { low: 0.5 }); }, junogoing() { act.pose('juno', null); act.mood('juno', 'neutral'); return act.group(['juno'], me(), { low: 0.42, near: 1.1, secs: 1 }); },
      parcel7() { own7?.pot(null); own7?.parcel(ground); act.look('hero', { ...ground, y: ground.y + 0.2 }); return near(ground); }, helmets7() { own7?.parcel(null); for (const id of ['juno', 'ivo']) { const e = t.entities.find((q) => q.id === id && q.visible()); if (e) e.helm = true; } G.player.human?.setHelm?.(true); act.look('hero', null); { const m = me(), f = at(), a = Math.atan2(f.x - m.x, f.z - m.z) + (act.where('juno') && Math.sin(Math.atan2(act.where('juno').x - m.x, act.where('juno').z - m.z) - Math.atan2(f.x - m.x, f.z - m.z)) > 0 ? -0.55 : 0.55), d = (G.camera?.aspect || 1.6) < 1 ? 3.6 : 2.7; /* your own face in it, with Juno behind you */ return act.view({ x: m.x, y: m.y + 1.36, z: m.z }, { x: m.x + Math.sin(a) * d, y: m.y + 1.62, z: m.z + Math.cos(a) * d }, 0.9); } },
      biscuit7() { const e = dog(); if (!e) return; e.helm = true; e.happy?.(); t.sfx('bark'); const p = G.props?.get?.('biscuit')?.root?.position || e.pos; const folk = ['juno', 'ivo', 'finch', 'hero'].map((id) => act.where(id)).filter(Boolean); const far = (G.camera?.aspect || 1.6) < 1 ? 1.8 : 1.25, w = Math.atan2(me().x - p.x, me().z - p.z); let best = null, room = -1; for (const i of [-1.25, -0.9, 0.9, 1.25]) { const a = Math.atan2(me().x - p.x, me().z - p.z) + i /* he looks at you: his face, not his tail */, q = { x: p.x + Math.sin(a) * far, y: p.y + 0.75, z: p.z + Math.cos(a) * far }, k = Math.min(...folk.map((f) => Math.hypot(f.x - q.x, f.z - q.z))); if (k > room) { room = k; best = q; } } /* where nobody stands */ return act.view({ x: p.x + Math.sin(w) * 0.16, y: p.y + 0.3, z: p.z + Math.cos(w) * 0.16 }, best, 0.9); }, ivohelm() { act.mood('ivo', 'happy'); return act.group(['ivo'], me(), { low: 0.6 }); },
    });
    { /* a step back, if you stand on her toes: the note has to go in between */ const q = G.props?.get?.('finch')?.root?.position || at(), p = me(), d = q ? Math.hypot(p.x - q.x, p.z - q.z) : 9; if (d < 1.35 && d > 0.05) { const w = Math.atan2(p.x - q.x, p.z - q.z), z = { x: q.x + Math.sin(w) * 1.45, y: p.y, z: q.z + Math.cos(w) * 1.45 }, v = p.clone?.().set(z.x, z.y, z.z), g = v && G.world?.resolve?.(v, 0.3, 0); if (g && !g.water && Math.abs(g.ground - p.y) < 0.4 && Math.hypot(v.x - z.x, v.z - z.z) < 0.2) G.movePlayer?.(z, w + Math.PI); } }
    try {
      if (!flag('metPot')) { await say(S.pot7); flag('metPot', true); } else await say(S.potAgain); own7?.paper(null); go = await say(S.potAsk);
      if (go === 'go') { G.ahead?.('downwater', true); await hush(); await ui().fade(1, 1.4); act.clear(); music(null); G.audio?.ambience?.('sea+wind'); await say(S.voyage7); await hush(); }
    } finally { for (const k of ['paper', 'pot', 'parcel']) own7?.[k](null); for (const e of t.entities) if (e.helm && e.kind !== 'trigger') e.helm = false; G.player.human?.setHelm?.(false); t.book.onLine = was; t.book.follow = kept; act.mark('ivo', null); }
    if (go === 'go') { flag('dsail', true); t.sail('downwater'); }
  }
  /** The mustard envelope. Everybody has an opinion about it. */
  async function envelope() {
    four(); const S = EIGHT.SCENES, was = t.book.onLine, kept = t.book.follow, line = was || act?.onLine, me = () => G.player.pos, deep = region === 'downwater'; let paper = 0, go = null; t.book.follow = true; t.book.onLine = (text, who) => { if (paper && !--paper) own8?.paper(null); return line?.(text, who); };
    const side = (a, r) => { const p = me(), q = act.marks.finch || at(), w = Math.atan2(q.x - p.x, q.z - p.z) + a, z = { x: p.x + Math.sin(w) * r, y: p.y, z: p.z + Math.cos(w) * r }; return { ...z, ry: Math.atan2(p.x - z.x, p.z - z.z) }; }, dog = () => t.entities.find((e) => e.id === 'biscuit');
    Object.assign(t.book.cues, {
      post8() { paper = 2; if (from && !deep) act.mark('juno', from()); /* she is made by the time she comes */ const m = me(), y = G.player.yaw || 0, p = { x: m.x + Math.sin(y) * 0.62, y: m.y + 1.3, z: m.z + Math.cos(y) * 0.62 }, d = (G.camera?.aspect || 1.6) < 1 ? 1.86 : 0.92, e = { x: p.x - Math.sin(y - 1.15) * d, y: p.y + 0.24, z: p.z - Math.cos(y - 1.15) * d }; own8?.paper('invite', p, e); t.sfx('papers'); return act.view({ ...p, y: p.y - 0.1 }, e, 0.6); },
      junoruns8() { own8?.paper(null); const q = side(1.5, 2.1); act.mood('juno', 'shock'); if (from && !deep) { const a = from(), k = Math.min(1, 2.6 / (Math.hypot(a.x - q.x, a.z - q.z) || 1)); act.enter('juno', { x: q.x + (a.x - q.x) * k, y: q.y, z: q.z + (a.z - q.z) * k }, [q], { v: 5, clip: 'run' }); } /* the last steps only: she is there before anybody has read what she says */ else act.mark('juno', q); return act.group(['juno', 'hero'], at(), ROUND); }, ivomap8() { act.mark('ivo', side(-0.8, 1.6)); act.pose('ivo', 'letter'); return act.group(['ivo'], me(), { low: 0.6 }); },
      dog8() { act.pose('ivo', null); const e = dog(), p = G.props?.get?.('biscuit')?.root?.position || e?.pos; if (!p) return; e.happy?.(); t.sfx('bark'); const w = Math.atan2(me().x - p.x, me().z - p.z) + 0.9, d = (G.camera?.aspect || 1.6) < 1 ? 1.8 : 1.3; return act.view({ x: p.x, y: p.y + 0.3, z: p.z }, { x: p.x + Math.sin(w) * d, y: p.y + 0.8, z: p.z + Math.cos(w) * d }, 0.9); },
      pound8() { act.mark('pound', side(2.35, 2)); act.pose('pound', 'hands'); act.look('hero', side(2.35, 2)); return act.group(['pound'], me(), { low: 0.6, free: true }); }, finch8() { act.pose('pound', null); act.look('hero', null); act.mood('finch', 'neutral'); return act.group(['finch'], me(), { low: 0.5 }); },
    });
    try {
      if (deep) { act.mark('finch', side(0, 1.9)); if (!flag('metPost')) await say(S.post8down); } if (!flag('metPost')) { await say(S.post8); flag('metPost', true); } else await say(S.postAgain); own8?.paper(null); go = await say(S.postAsk);
      if (go === 'go') { G.ahead?.('mint', true); await hush(); await ui().fade(1, 1.4); act.clear(); music(null); G.audio?.ambience?.('sea+wind'); await say(S.voyage8); await hush(); }
    } finally { own8?.paper(null); t.book.onLine = was; t.book.follow = kept; for (const id of ['ivo', 'pound', ...(deep ? ['finch'] : [])]) { act.pose(id, null); act.mark(id, null); } }
    if (go === 'go') { flag('msail', true); t.sail('mint'); }
  }
  /** The gold envelope. It has a band of its own, but the band has gone home. */
  async function golden() {
    four(); const S = NINE.SCENES, was = t.book.onLine, kept = t.book.follow, line = was || act?.onLine, me = () => G.player.pos, deep = region === 'downwater'; let paper = 0, go = null; t.book.follow = true; t.book.onLine = (text, who) => { if (paper && !--paper) own9?.paper(null); return line?.(text, who === 'clemency' ? clem : who); };
    const side = (a, r) => { const p = me(), q = act.marks.finch || at(), w = Math.atan2(q.x - p.x, q.z - p.z) + a, z = { x: p.x + Math.sin(w) * r, y: p.y, z: p.z + Math.cos(w) * r }; return { ...z, ry: Math.atan2(p.x - z.x, p.z - z.z) }; }, clem = region === 'mint' ? 'clemency' : 'pound';
    const show = (id) => { paper = 2; const m = me(), y = G.player.yaw || 0, p = { x: m.x + Math.sin(y) * 0.62, y: m.y + 1.3, z: m.z + Math.cos(y) * 0.62 }, d = (G.camera?.aspect || 1.6) < 1 ? 1.86 : 0.92, e = { x: p.x - Math.sin(y - 1.15) * d, y: p.y + 0.24, z: p.z - Math.cos(y - 1.15) * d }; own9?.paper(id, p, e); t.sfx('papers'); return act.view({ ...p, y: p.y - 0.1 }, e, 0.6); };
    Object.assign(t.book.cues, {
      post9() { if (from && !deep) act.mark('juno', from()); act.mark('ivo', side(-0.8, 1.6)); act.mark(clem, side(2.35, 2)); t.sfx('fanfare9', { vol: 0.4 }); return show('gold'); },
      ivomap9() { own9?.paper(null); const q = side(1.5, 2.1); if (from && !deep) { const a = from(), k = Math.min(1, 2.6 / (Math.hypot(a.x - q.x, a.z - q.z) || 1)); act.enter('juno', { x: q.x + (a.x - q.x) * k, y: q.y, z: q.z + (a.z - q.z) * k }, [q], { v: 5, clip: 'run' }); } else act.mark('juno', q); act.pose('ivo', 'letter'); return act.group(['ivo'], me(), { low: 0.6 }); },
      finch9() { for (const id of ['ivo', clem]) act.pose(id, null); act.mood('finch', 'neutral'); return act.group(['finch'], me(), { low: 0.5 }); },
    }); { const cues = t.book.cues, plain = (id, words) => { const m = words.find((w) => /^(neutral|happy|joy|sad|shock|angry|fierce|smug|pain)$/.test(w)), low = +words.find((w) => +w) || 0.55; if (m) act.mood(id, m); act.look(id, { ...me(), y: me().y + 1.4 }); return act.group([id], me(), { low, secs: 1 }); }; for (const n of [...S.post9, ...S.postAgain9, ...S.postAsk9]) (function dig(o) { if (typeof o === 'string' && o[0] === '@') { const [id, ...more] = o.slice(1).split(' '); if (more.length || !Object.hasOwn(cues, id)) if (['juno', 'ivo', 'clemency', 'finch'].includes(id)) cues[o.slice(1)] = () => plain(id === 'clemency' ? clem : id, more); } else if (o && typeof o === 'object') Object.values(o).forEach(dig); })(n); }
    try {
      if (deep) { act.mark('finch', side(0, 1.9)); if (!flag('metPost9')) await say(S.post9down || NINE.EXTRAS.post9down); } if (!flag('metPost9')) { await say(S.post9); flag('metPost9', true); } else await say(S.postAgain9 || NINE.EXTRAS.postAgain9); own9?.paper(null); go = await say(S.postAsk9 || NINE.EXTRAS.postAsk9);
      if (go === 'go') { G.ahead?.('applause', true); await hush(); await ui().fade(1, 1.4); act.clear(); music(null); G.audio?.ambience?.('sea+wind'); await say(S.voyage9); await hush(); }
    } finally { own9?.paper(null); t.book.onLine = was; t.book.follow = kept; for (const id of ['ivo', clem, ...(deep ? ['finch'] : [])]) { act.pose(id, null); act.mark(id, null); } }
    if (go === 'go') { flag('ksail', true); t.sail('applause'); }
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
    cal: () => byGran(3.1, 0.7),
    load, get words() { return BOOK; }, gone: () => (flag('wsail') && !flag('wend')) || (flag('hsail') && !flag('hend')) || (flag('rsail') && !flag('rend')) || (flag('fsail') && !flag('fend')) || (flag('dsail') && !flag('dend')) || (flag('msail') && !flag('mend')) || (flag('ksail') && !flag('kend')), waits: () => (flag('metPost9') && !flag('ksail')) || (flag('metPost') && !flag('msail')) || (flag('metPot') && !flag('dsail')) || (flag('metCard') && !flag('fsail')) || (flag('metBottle') && !flag('rsail')) || (flag('metLetter') && !flag('wsail')) || (flag('metPlan') && !flag('hsail')), next,
    async finch() {
      if (!flag('vend')) return false; await load(); if (!BOOK) return false;
      if (!flag('wsail')) { await letter(); return true; }
      if (further()) { await load4(); if (FOUR && !flag('hsail')) { await plan(); return true; } if (flag('hsail') && !flag('hland')) { t.sail('eye'); return true; } }
      if (north()) { await load5(); if (FIVE && !flag('rsail')) { await bottle(); return true; } }
      if (south()) { await load6(); if (SIX && !flag('fsail')) { await postcard(); return true; } }
      if (under()) { await load7(); if (SEVEN && !flag('dsail')) { await lobsterpot(); return true; } }
      if (mint()) { await load8(); if (EIGHT && !flag('msail')) { await envelope(); return true; } }
      if (applause()) { await load9(); if (NINE && !flag('ksail')) { await golden(); return true; } }
      if (t.book.TALK.finch) await t.chat('finch'); if (region === 'tapersea' && flag('wtell') && !flag('wend')) return true;      // fast asleep, like everybody
      if ((await say(flag('kend') && NINE ? NINE.EXTRAS.boat9 : flag('mend') && EIGHT ? EIGHT.EXTRAS.boat8 : flag('dend') && SEVEN ? SEVEN.EXTRAS.boat7 : flag('fend') && SIX ? SIX.EXTRAS.boat6 : flag('rend') && FIVE ? FIVE.EXTRAS.boat5 : (flag('hend') && FOUR ? FOUR : BOOK).EXTRAS.boat)) === 'go') { await hush(); const to = await G.ui.travel?.(); if (to && to !== region) t.sail(to); }      // the captain's own page asks where to
      return true;
    },
    objective() {
      if (!flag('vend')) return null; if (!BOOK) { load(); return null; }
      if (applause()) { if (!NINE) { load9(); return null; } return flag('kend') ? t.goal('khomeEnd', null, {}, NINE) : t.goal(flag('ksail') ? 'khome' : 'kready', at(), {}, NINE); }
      if (mint()) { if (!EIGHT) { load8(); return null; } return flag('mend') ? t.goal('mhomeEnd', null, {}, EIGHT) : t.goal(flag('msail') ? 'mhome' : 'mready', at(), {}, EIGHT); }
      if (under()) { if (!SEVEN) { load7(); return null; } return flag('dend') ? t.goal('dhomeEnd', null, {}, SEVEN) : t.goal(flag('dsail') ? 'dhome' : 'dready', at(), {}, SEVEN); }
      if (south()) { if (!SIX) { load6(); return null; } return flag('fend') ? t.goal('fhomeEnd', null, {}, SIX) : t.goal(flag('fsail') ? 'fhome' : 'fready', at(), {}, SIX); }
      if (north()) { if (!FIVE) { load5(); return null; } return flag('rend') ? t.goal('rhomeEnd', null, {}, FIVE) : t.goal(flag('rsail') ? 'rhome' : 'rready', at(), {}, FIVE); }
      if (further()) { if (!FOUR) { load4(); return null; } return flag('hend') ? t.goal('hhomeEnd', null, {}, FOUR) : t.goal(flag('hsail') ? 'hhome' : 'hready', at(), {}, FOUR); }
      return flag('wend') ? t.goal('whomeEnd', null, {}, BOOK) : t.goal(flag('wsail') ? 'whome' : 'wletter', at(), {}, BOOK);
    },
  };
}
