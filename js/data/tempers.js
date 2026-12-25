// Temperaments. `up` gains a tenth, `down` loses a tenth. Even tempers change nothing.

export const TEMPERS = {
  plain: { name: 'Plain-spoken', up: null, down: null, desc: 'Says what it means.' },
  evenkeel: { name: 'Even-keeled', up: null, down: null, desc: 'Hard to tip over.' },
  bullish: { name: 'Bullish', up: 'might', down: 'ward', desc: 'Walks through things instead of round them.' },
  spoiling: { name: 'Spoiling', up: 'might', down: 'focus', desc: 'Wants a fight, not a discussion.' },
  dogged: { name: 'Dogged', up: 'guard', down: 'pace', desc: 'Will still be here tomorrow.' },
  flinty: { name: 'Flinty', up: 'guard', down: 'focus', desc: 'Gives nothing away.' },
  brooding: { name: 'Brooding', up: 'focus', down: 'might', desc: 'Thinks about it for days, then does it.' },
  feverish: { name: 'Feverish', up: 'focus', down: 'guard', desc: 'Burns a bit too bright.' },
  watchful: { name: 'Watchful', up: 'ward', down: 'might', desc: 'Heard you before you knocked.' },
  devout: { name: 'Devout', up: 'ward', down: 'pace', desc: 'Keeps old promises to the letter.' },
  skittish: { name: 'Skittish', up: 'pace', down: 'might', desc: 'Already over there.' },
  headlong: { name: 'Headlong', up: 'pace', down: 'guard', desc: 'Arrives before its good sense does.' },
  windblown: { name: 'Windblown', up: 'pace', down: 'ward', desc: 'Goes where the evening goes.' },
};
export const TEMPER_IDS = Object.keys(TEMPERS);

export function temperMod(temper, stat) {
  const t = TEMPERS[temper];
  if (!t) return 1;
  return t.up === stat ? 1.1 : t.down === stat ? 0.9 : 1;
}
