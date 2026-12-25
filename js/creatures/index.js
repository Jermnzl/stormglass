// Omen factory: loads each omen's model file on demand.
import { polish } from '../core/refine.js';
const FILES = ['drumlin', 'gorrumble', 'tollkin', 'knellhulk', 'stokit', 'hearthgar', 'gullrag', 'sulkie', 'gorselope', 'cairnling', 'fulgrub', 'anchorite', 'nettlewick', 'halcyr',
  'thundermoor', 'steepletide', 'grimforge', 'shroudsail', 'murmaw', 'tesserwing', 'tarryshell', 'aeonstead', 'mirrikin', 'reflectre', 'kitelet', 'kitewyrm', 'harkhare', 'moltumble', 'jackalamp', 'glarion'];
const builders = {};
/** Import model files up front (all by default) so makeOmen can stay synchronous. */
export async function loadOmens(ids = FILES, onProgress) {
  let n = 0; const all = [...new Set(ids)];
  await Promise.all(all.map(async (id) => { if (!builders[id]) builders[id] = (await import(`./${id}.js`)).build; onProgress?.(++n / all.length); }));
}
export function makeOmen(id, { quality = 'med', lite = false } = {}) {
  if (!builders[id]) throw new Error('omen model not loaded: ' + id); return polish(builders[id]({ quality }), id, quality, lite);
}
export const OMEN_IDS = FILES;
