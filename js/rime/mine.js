// What mine5 builds on the Rime, for js/rime/build.js: Tenpenny, the company's branch, ten pillars, the ice lift with the store's two porches, and the Cold Store.
// world.show(id, value, now): claws 0..1 (pillars.js), door 1|0 the branch's door goes round (branch.js), rung, rhyme, nine true|false the rung and the two jars, boom true: jars rattle, dust falls (store.js)
import { buildTenpenny } from './tenpenny.js';
import { buildBranch } from './branch.js';
import { buildClaws } from './pillars.js';
import { buildLift } from './lift.js';
import { buildStore } from './store.js';
export const PARTS = { tenpenny: buildTenpenny, branch: buildBranch, claws: buildClaws, lift: buildLift, store: buildStore };
