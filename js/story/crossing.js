// Captain Finch, once chapter two is over: the grey letter, the way to Tapersea, and from then on the boat to anywhere. Used on the isle (harbour() in two.js), in the Vitrine and in Tapersea.
// The words of chapter three are fetched only when chapter two is done, so that nobody waits for them before.
//   const far = crossing(t, { act, region, at, beside, from })     at() where she stands, beside() where Juno waits, from() where Juno comes running from
//   await far.finch()   -> true if there was nothing left for the older chapter to say        far.objective()  -> the errand once chapter two is done, or null        far.gone()  is Juno away with you?
/** Chapter three's flags in order, and those worth a save the moment they go up, even in the middle of a scene. */
export const BEATS = ['wsail', 'wland', 'wcity', 'whook', 'wjuno', 'woffice', 'wfen', 'wcal', 'wkeeper', 'wboss', 'wtell', 'wend'];
export const SAFE = ['wsail', 'wland', 'wdorrit', 'wcity', 'whook', 'wjuno', 'whall', 'wblank', 'wregister', 'woffice', 'wqueue', 'wfen', 'wsable', 'wmarnie', 'wcal', 'wkeeper', 'warrive', 'wmet', 'wboss', 'wtell', 'wdawn', 'wend'];

export function crossing(t, { act, region, at, beside, from }) {
  const { G, flag, ui, say, hush, music } = t; let BOOK = null, coming = null;
  const load = () => (coming ||= import('./script3.js').then((m) => {
    BOOK = m; const T = t.book.TALK; for (const [who, sets] of Object.entries(m.HOME[region] || {})) T[who] = [...sets, ...(T[who] || [])];
    if (flag('vend')) t.refresh();
  }).catch((e) => { coming = null; console.warn('the words of chapter three', e.message); }));
  t.book.cues ||= {};
  /** Juno has seen the stamp from the other end of the jetty. */
  t.book.cues.runs = () => {
    const to = beside?.(); if (!to || !act) return; act.mood('juno', 'shock'); act.enter('juno', from(), [to], { v: 5, clip: 'run' });
    act.look('hero', { ...to, y: to.y + 1.3 }); return act.group(['juno'], G.player?.pos, { secs: 0.7, low: 0.7 });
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
    load, get words() { return BOOK; }, gone: () => flag('wsail') && !flag('wend'), waits: () => flag('metLetter') && !flag('wsail'),
    async finch() {
      if (!flag('vend')) return false; await load(); if (!BOOK) return false;
      if (!flag('wsail')) { await letter(); return true; }
      if (t.book.TALK.finch) await t.chat('finch');
      if ((await say(BOOK.EXTRAS.boat)) === 'go') { await hush(); const to = await G.ui.travel?.(); if (to && to !== region) t.sail(to); }      // the captain's own page asks where to
      return true;
    },
    objective() {
      if (!flag('vend')) return null; if (!BOOK) { load(); return null; }
      return flag('wend') ? t.goal('whomeEnd', null, {}, BOOK) : t.goal(flag('wsail') ? 'whome' : 'wletter', at(), {}, BOOK);
    },
  };
}
