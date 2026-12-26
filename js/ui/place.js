// Where the journey is, for everything on the screen that serves both regions. js/region.js has the engine's side of it.
import { NAMES } from './lore.js';
/** 'isle' or 'vitrine'. */
export const regionOf = (G) => (G.state?.region === 'vitrine' ? 'vitrine' : 'isle');
/** What has been found and charted in the region you are in: the journey itself on the isle, its own record in the Vitrine. */
export const here = (G) => G.here || (regionOf(G) === 'vitrine' ? (G.state.two ||= { shards: [], chests: [], stones: [] }) : G.state);
export const nameOf = (G) => NAMES[regionOf(G)];
/** Whoever mends omens for nothing in this region, once you may know of them: { who, say, pos, hurt }. hurt: somebody in the party is down, or all of them together have less than a third left. */
export function mender(G) {
  const m = G.region?.mends, e = m && G.state?.flags?.[m.from] && G.story?.entities?.find((q) => q.id === m.who && q.kind === 'npc'), pos = e?.visible() && e.pos; if (!pos) return null;
  const party = (G.state.party || []).filter((q) => q.stats?.vigor), sum = (f) => party.reduce((n, q) => n + f(q), 0); return { who: m.who, say: m.say, pos, mark: e.marker?.() || null, hurt: party.length > 0 && (party.some((q) => q.hp <= 0) || sum((q) => q.hp) < sum((q) => q.stats.vigor) / 3) };
}
