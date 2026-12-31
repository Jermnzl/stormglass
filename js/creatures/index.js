// Omen factory: loads each omen's model file on demand.
import { polish } from '../core/refine.js';
import { dress } from './rare.js';
import { either } from '../region.js';
const FILES = ['drumlin', 'gorrumble', 'tollkin', 'knellhulk', 'stokit', 'hearthgar', 'gullrag', 'sulkie', 'gorselope', 'cairnling', 'fulgrub', 'anchorite', 'nettlewick', 'halcyr',
  'thundermoor', 'steepletide', 'grimforge', 'shroudsail', 'murmaw', 'tesserwing', 'tarryshell', 'aeonstead', 'mirrikin', 'reflectre', 'kitelet', 'kitewyrm', 'harkhare', 'moltumble', 'jackalamp', 'glarion',
  'brambleryx', 'cairnwright', 'shrinewing', 'hullwarden', 'douterel', 'curfewl', 'blotwink', 'redactyl', 'sluicetoad', 'sedgeotter', 'wickerwhelm', 'gaslynx', 'nobodkin', 'knockerby', 'peatwyrm', 'candelhart', 'harkenjack', 'crucibeetle', 'wayjackal', 'somebodkin', 'petrelic', 'archaeopetrel', 'hailfellow', 'errata', 'palimpseer', 'mizzle', 'cumulorca', 'strikewood', 'forgetmeknot', 'plinthwalker', 'aurorochs', 'saltmother', 'lull', 'tidewife', 'nightcoat',
  'mufflin', 'wrapscallion', 'snowdrip', 'avalanthus', 'tobogglin', 'tuskboggan', 'narwhelk', 'narwhorl', 'filigrebe', 'whitherwight', 'yakkordion', 'grimelet', 'beaconifer', 'slumberg', 'kettlewind',
  'clingle', 'briarbeau', 'mushlet', 'chanterelder', 'twigget', 'stiltimber', 'nibbet', 'motheaten', 'acornet', 'oakestra', 'posthaste', 'ambergast', 'lingerloth', 'neverwing', 'firstfall',
  'lurelorn', 'limplet', 'limpossible', 'sprattle', 'sprattalion', 'clamour', 'hansom', 'manyhands', 'seahearse', 'helmit', 'helmitage', 'prickwick', 'urchandelier', 'polypip', 'choralle',
  'millipaid', 'nonesuch', 'chuffin', 'funnelmar', 'boltergeist', 'scraphantom', 'magnettle', 'magnifig', 'boarrow', 'tuskpayer', 'stampony', 'stampede', 'pigeonhole', 'trunkcall', 'cashmere',
  'pumouse', 'enormouse', 'tantrumpet', 'equaniphant', 'applaudillo', 'ovadillo', 'marathorn', 'confyeti', 'roarsette', 'geyserene', 'smithereen', 'scorecrow', 'volcanoe', 'champyre', 'evenso'];
// Omens whose own file is not here yet, and whose body each borrows until then: id -> id. Empty when nothing is on its way; tests/region.test.mjs says when an id can move up to FILES.
const COMING = {};
const builders = {}, borrowed = {}, from = (id) => import(`./${id}.js`).then((m) => { builders[id] = m.build; });
/** Import model files up front (all by default) so makeOmen can stay synchronous. */
export async function loadOmens(ids = FILES, onProgress) {
  let n = 0; const all = [...new Set(ids.map((id) => id.replace('*', '')))];
  await Promise.all(all.map(async (id) => { if (!builders[id] && !borrowed[id]) await (COMING[id] ? either(() => from(id), async () => { const b = COMING[id]; if (!builders[b]) await from(b); borrowed[id] = b; }) : from(id)); onProgress?.(++n / all.length); }));
}
export function makeOmen(look, { quality = 'med', lite = false } = {}) {
  const id = look.replace('*', '');
  const b = borrowed[id] || id; if (!builders[b]) throw new Error('omen model not loaded: ' + id); const rig = polish(builders[b]({ quality }), b, quality, lite); if (b !== id) { rig.id = id; rig.borrowed = b; } return id === look ? rig : dress(rig, true);
}
export const OMEN_IDS = FILES, LATE_IDS = Object.keys(COMING);
