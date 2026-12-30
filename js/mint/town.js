// Everything of the Mint that hangs underneath, and what lies apart: js/mint/index.js calls buildTown(kit) before kit.bake(), and createProps(kit, points) afterwards (js/mint/things.js says what comes back).
//   HERE: what is drawn, so that js/mint/index.js leaves out the plain boxes of it          kit.town: solids that are not in layout.js (benches, posts, a stove), as phys.box takes them; put straight into kit.phys if there is one
//   kit.show ids: 'secondPage', 'secondThimble', 'thimbles' (js/mint/pages.js), 'liftman' (false: the somebody in the window of the lift is gone, when the story puts the real one there)
//   The door of the Halfway House, the sheds and the halls look at world.gateOpen by themselves.          kit.halls: for world.halls (js/core/halls.js), each with its draw; it draws the strips of the halls too, so do not send them through buildWays
import { T0, createSigns, createGlows, createFine } from './bits.js';
import * as L from './layout.js';
import * as U from './under.js';
import * as H from './halfway.js';

export const HERE = ['floors', 'planks', 'hung', 'nay', 'bertie', 'halfway', 'nets', 'chandelier', 'lifthouse', 'tanks', 'doors'];
/** js/core/halls.js may not be there yet. */ const N = await import('./counting.js').catch((e) => { console.warn('js/mint/counting.js', e.message); return null; }); if (N) HERE.push('halls', 'pages'); const Pg = N && await import('./pages.js');

export function buildTown(kit0) {
  kit0.town ||= []; const kit = createFine(kit0);
  const T = Object.assign(kit0.townTools = {}, T0, { signs: createSigns(kit), glow: createGlows(kit), wash: U.createWash(kit), mouths: [] });
  for (const f of [U.lifthouse, H.drain, H.outside, H.inside, U.floors, U.planks, U.railings, U.hung, U.tanks, U.nets, U.square, U.chandelier, U.nay, U.bertie, U.corners, U.lines]) { const t = performance.now(); f(kit, T); T.each?.(f.name, performance.now() - t); }
  U.smoke(kit, T); T.wash.done(); T.signs.done(null, 'town-signs'); T.glow.done(null, 'town-glows'); kit.fine(); kit0.halls = N ? N.buildHalls(kit0, L.HALLS) : []; Pg?.buildPages(kit0); 
}
export { createProps } from './things.js';
