// Everything that is built on the Rime, in order. js/rime/index.js calls, once the plan is solid (js/rime/solids.js) and with kit from createKit (js/rime/kit.js):
//   await parts are loaded by this module itself; then  buildAll(kit); ... kit.spots into points ...; props = createProps(kit, points); bake();
const late = (f, name) => f().catch((e) => { if (!/failed to fetch|error loading|importing a module|cannot find module/i.test(e.message)) console.error('js/rime/' + name, e); return {}; });
const [T, P, M] = await Promise.all([late(() => import('./town.js'), 'town.js'), late(() => import('./props.js'), 'props.js'), late(() => import('./mine.js'), 'mine.js')]);
/** name: builder(kit). Muffle and the ice are town5's (town.js), Tenpenny, the branch, claws, lift and store mine5's (mine.js: export const PARTS = { tenpenny: buildTenpenny, ... }). */
export const PARTS = { ...T.PARTS, ...M.PARTS };
export function buildAll(kit, run = (name, f) => f()) { for (const [name, f] of Object.entries(PARTS)) run(name, () => f(kit)); }
export const createProps = P.createProps;
