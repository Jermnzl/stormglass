// Everything that is built in the Everleaf. js/everleaf/index.js calls, once the plan is solid (js/everleaf/solids.js) and with kit from createKit (js/everleaf/kit.js, town6):  buildAll(kit); ... kit.spots into points ...; props = createProps(kit, points); bake();
// town6 exports PARTS { name: builder(kit) } from town.js, under6 from under.js, and props.js (town6) createProps(kit, points). As long as one of them is not there, the plain boxes of its solids are (HERE says who has come).
const late = (f, name) => f().catch((e) => { if (!/failed to fetch|error loading|importing a module|cannot find module/i.test(e.message)) console.error('js/everleaf/' + name, e); return {}; });
const [K, T, N, P] = await Promise.all([late(() => import('./kit.js'), 'kit.js'), late(() => import('./town.js'), 'town.js'), late(() => import('./under.js'), 'under.js'), late(() => import('./props.js'), 'props.js')]);
export const createKit = K.createKit, createProps = P.createProps, HERE = { stay: !!(K.createKit && T.PARTS), under: !!(K.createKit && N.PARTS) };
export const PARTS = { ...T.PARTS, ...N.PARTS };
export function buildAll(kit, run = (name, f) => f()) { for (const [name, f] of Object.entries(PARTS)) run(name, () => f(kit)); }
