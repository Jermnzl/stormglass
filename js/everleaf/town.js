// town6's part of the Everleaf, in order: what js/everleaf/build.js runs. What the story may call afterwards is said in the heads of burr.js (ivochest, guests, burrChair), bridge.js and basket.js (gates, kit.setBasket).
import { buildStay } from './stay.js';
import { buildStair } from './stair.js';
import { buildHuts } from './huts.js';
import { buildBurr } from './burr.js';
import { buildBridge } from './bridge.js';
import { buildBasket } from './basket.js';
import { buildLanding } from './landing.js';
export const PARTS = { stay: buildStay, stair: buildStair, huts: buildHuts, burr: buildBurr, bridge: buildBridge, basket: buildBasket, landing: buildLanding };
