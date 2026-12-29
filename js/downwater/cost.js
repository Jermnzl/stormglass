// What cost7 builds, by name, for js/downwater/build.js: Sunk Cost, and what is inside the Holds.
import { buildShip } from './ship.js';
import { buildTown, buildSigns } from './sunkcost.js';
import { buildShop } from './shop.js';
import { buildOffice } from './office.js';
import { buildPump } from './pumproom.js';
import { buildHolds } from './holds-look.js';
import { buildStrongroom } from './strongroom.js';
export const PARTS = { ship: buildShip, sunkcost: buildTown, shop: buildShop, office: buildOffice, pumproom: buildPump, holds: buildHolds, strongroom: buildStrongroom, boards: buildSigns };
