// Omen factory: loads each omen's model file on demand.
import { polish } from '../core/refine.js';
import { either } from '../region.js';
const FILES = ['drumlin', 'gorrumble', 'tollkin', 'knellhulk', 'stokit', 'hearthgar', 'gullrag', 'sulkie', 'gorselope', 'cairnling', 'fulgrub', 'anchorite', 'nettlewick', 'halcyr',
  'thundermoor', 'steepletide', 'grimforge', 'shroudsail', 'murmaw', 'tesserwing', 'tarryshell', 'aeonstead', 'mirrikin', 'reflectre', 'kitelet', 'kitewyrm', 'harkhare', 'moltumble', 'jackalamp', 'glarion',
  'brambleryx', 'cairnwright', 'shrinewing', 'hullwarden', 'douterel', 'curfewl', 'blotwink', 'redactyl', 'sluicetoad', 'sedgeotter', 'wickerwhelm', 'gaslynx', 'nobodkin', 'knockerby', 'peatwyrm', 'candelhart'];
// Chapter four. Its files arrive one by one: an omen whose own is not here yet borrows the body named here, so that everything round it can be tried. Once js/creatures/<id>.js is in, that is what you see.
// When all sixteen are in, move their ids up to FILES: tests/region.test.mjs says when.
const COMING = {
  harkenjack: 'harkhare', crucibeetle: 'moltumble', wayjackal: 'jackalamp', somebodkin: 'reflectre', petrelic: 'gullrag', archaeopetrel: 'halcyr', hailfellow: 'cairnling', errata: 'kitelet', palimpseer: 'tesserwing', mizzle: 'sulkie', cumulorca: 'murmaw', strikewood: 'gorselope', forgetmeknot: 'nettlewick', plinthwalker: 'aeonstead', aurorochs: 'thundermoor', saltmother: 'glarion',
};
const builders = {}, borrowed = {}, from = (id) => import(`./${id}.js`).then((m) => { builders[id] = m.build; });
/** Import model files up front (all by default) so makeOmen can stay synchronous. */
export async function loadOmens(ids = FILES, onProgress) {
  let n = 0; const all = [...new Set(ids)];
  await Promise.all(all.map(async (id) => { if (!builders[id] && !borrowed[id]) await (COMING[id] ? either(() => from(id), async () => { const b = COMING[id]; if (!builders[b]) await from(b); borrowed[id] = b; }) : from(id)); onProgress?.(++n / all.length); }));
}
export function makeOmen(id, { quality = 'med', lite = false } = {}) {
  const b = borrowed[id] || id; if (!builders[b]) throw new Error('omen model not loaded: ' + id); const rig = polish(builders[b]({ quality }), b, quality, lite); if (b !== id) { rig.id = id; rig.borrowed = b; } return rig;
}
export const OMEN_IDS = FILES, LATE_IDS = Object.keys(COMING);
