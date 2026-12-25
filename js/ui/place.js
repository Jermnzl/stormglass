// Where the journey is, for everything on the screen that serves both regions. js/region.js has the engine's side of it.
import { NAMES } from './lore.js';
/** 'isle' or 'vitrine'. */
export const regionOf = (G) => (G.state?.region === 'vitrine' ? 'vitrine' : 'isle');
/** What has been found and charted in the region you are in: the journey itself on the isle, its own record in the Vitrine. */
export const here = (G) => G.here || (regionOf(G) === 'vitrine' ? (G.state.two ||= { shards: [], chests: [], stones: [] }) : G.state);
export const nameOf = (G) => NAMES[regionOf(G)];
