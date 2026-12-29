// The guide in the menu: which element beats which and why, what the numbers on an omen mean, and what can befall one. The match-ups, reasons and conditions are read from the tables the battles use.
import { h, clear } from './dom.js';
import { icon } from './icons.js';
import { ASPECTS, ASPECT_IDS, STRONG, NOTHING, pairing } from '../data/aspects.js';
import { STATUS } from '../data/conditions.js';
import { OMENS } from '../data/omens.js';

const NUMBERS = [
  ['Vigor', 'How much it can take. When it runs out, your omen is out of the fight.'],
  ['Might', 'How hard its might moves hit: claws, horns, shells and shoves.'],
  ['Guard', 'Protects it from might moves.'],
  ['Focus', 'How hard its focus moves hit: lightning, light, water and song.'],
  ['Ward', 'Protects it from focus moves.'],
  ['Pace', 'The higher one usually goes first. It also helps you get away from wild omens.'],
  ['Power', 'How strong a move is. Next to it stands whether the move uses might or focus, so give might moves to an omen with a lot of might.'],
  ['Temper', 'Most tempers lift one number by 10% and lower another by 10%.'],
  ['Trait', 'Something it does by itself, in every battle.'],
];

export function createGuide(kit) {
  let chosen = null;
  const chips = (ids) => h('span.chips', ids.length ? ids.map((id) => kit.aspect(id)) : 'nothing');
  const line = (cls, sign, name, times, ids, why) => ids.length ? h('div.pair', h('b.eff.' + cls, { svg: icon(sign) + `<span>${name}</span>` }), h('span.x', times), why ? h('ul', ids.map((id) => h('li', kit.aspect(id), ' ', why[id]))) : chips(ids)) : null;
  function about(id) {
    const n = (/^[aeiou]/.test(id) ? 'an ' : 'a ') + ASPECTS[id].name, hits = (k) => ASPECT_IDS.filter((q) => pairing(id, q) === k), takes = (k) => ASPECT_IDS.filter((q) => pairing(q, id) === k);
    return [h('section', h('h4', `When you use ${n} move`), line('s', 'up1', 'Strong', 'Hits twice as hard', hits(2), STRONG[id]), line('w', 'down1', 'Weak', 'Hits half as hard', hits(0.5)), line('n', 'cross', 'No effect', 'Does nothing at all', hits(0), NOTHING[id])),
      h('section', h('h4', `When ${n} omen gets hit`), line('w', 'up1', 'Look out', 'Hurts twice as much', takes(2)), line('s', 'down1', 'Safe', 'Hurts half as much', takes(0.5)), line('n', 'cross', 'No effect', 'Does nothing at all', takes(0)))];
  }
  function page() {
    chosen ||= OMENS[kit.G.state.party?.[0]?.id]?.aspects[0] || ASPECT_IDS[0];
    const told = h('div.gtold', { role: 'status' }), els = h('div.gels', ASPECT_IDS.map((id) => h('button.gel.cut', { 'aria-pressed': 'false', onclick: () => { choose(id); told.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }, onfocus: () => kit.nav.device !== 'touch' && choose(id) }, kit.aspect(id))));
    const choose = (id) => { chosen = id; [...els.children].forEach((b, i) => b.setAttribute('aria-pressed', String(ASPECT_IDS[i] === id))); clear(told, about(id)); }; choose(chosen);
    const rows = (list) => h('dl.facts.gtable', list.map(([name, text]) => h('div', { tabindex: 0 }, h('dt', name), h('dd', text))));      // each can be reached, so that the keys and the pad scroll the page
    return [h('header', h('h2', 'Guide')), h('div.body', h('div.stack.guided',
      h('h3.grp', 'Elements'), h('p', 'Every move has one element, and every omen has one or two. Pick an element to see what it beats.'), els, told,
      h('p', 'If an omen has two elements, both count. A move that is strong against both hits three times as hard, and a strong and a weak one cancel out. A move also hits harder when the omen using it has the same element.'),
      h('p', 'In battle, each of your moves says Strong, Weak or No effect before you pick it.'),
      h('h3.grp', 'What the numbers mean'), rows(NUMBERS),
      h('h3.grp', 'What can happen to an omen'), rows(Object.values(STATUS).map((s) => [s.name, `${s.desc} ${s.immune.map((id) => ASPECTS[id].name).join(' and ')} omens never get it.`])),
      h('p', { tabindex: 0 }, 'On Story and Normal, an omen in good health never goes down in one hit. On Hard, it can.')))];
  }
  return { page };
}
