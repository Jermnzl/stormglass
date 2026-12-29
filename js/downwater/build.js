// Everything that is built in the Downwater. js/downwater/index.js calls, once the plan is solid (js/downwater/solids.js) and with kit from createKit (js/downwater/kit.js, plumb7):  buildAll(kit); ... kit.spots into points ...; props = createProps(kit, points); bake();  and every frame the sift() that bake gave.
// plumb7 exports PARTS { name: builder(kit) } from town.js, cost7 from cost.js, and props.js (plumb7) createProps(kit, points). As long as one of them is not there, the plain boxes of its solids are (HERE says who has come).
const late = (f, name) => f().catch((e) => { if (!/failed to fetch|error loading|importing a module|cannot find module/i.test(e.message)) console.error('js/downwater/' + name, e); return {}; });
const [K, T, N, P] = await Promise.all([late(() => import('./kit.js'), 'kit.js'), late(() => import('./town.js'), 'town.js'), late(() => import('./cost.js'), 'cost.js'), late(() => import('./props.js'), 'props.js')]);
export const createKit = K.createKit, createProps = P.createProps, HERE = { plumb: !!(K.createKit && T.PARTS), cost: !!(K.createKit && N.PARTS) };
export const PARTS = { ...T.PARTS, ...N.PARTS };
export function buildAll(kit, run = (name, f) => f()) { for (const [name, f] of Object.entries(PARTS)) run(name, () => f(kit)); }
