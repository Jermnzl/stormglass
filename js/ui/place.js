// Where the journey is, for everything on the screen that serves every region. js/region.js has the engine's side of it.
import { NAMES } from './lore.js';
import { REGIONS, regionOf as at, hereOf, portsOf, newPort } from '../region.js';
/** 'isle', 'vitrine', 'tapersea', 'eye', 'rime', 'everleaf', 'downwater', 'mint' or 'applause'. */
export const regionOf = (G) => at(G.state);
/** The chapter told there, 1 to 9. */
export const chapterOf = (G) => REGIONS[at(G.state)].chapter;
/** What has been found and charted in the region you are in: the journey itself on the isle, its own record everywhere else. hereIn: the same for any region, or null if nobody has been there. */
export const here = (G) => G.here || hereOf(G.state);
export const hereIn = (G, id) => { const k = REGIONS[id].store; return k ? G.state[k] || null : G.state; };
export const placeName = (id) => NAMES[id] || REGIONS[id].name, nameOf = (G) => placeName(at(G.state));
/** For the page on the boat: [{ id, name, fresh }] in the order of the chapters. fresh: Captain Finch has news of it, and you have never been. */
export const ports = (G) => { const n = newPort(G.state); return [...portsOf(G.state), ...(n ? [n] : [])].map((id) => ({ id, name: placeName(id), fresh: id === n })); };
/** Whoever mends omens for nothing in this region, once you may know of them: { who, say, pos, hurt }. hurt: somebody in the party is down, or all of them together have less than a third left. */
export function mender(G) {
  const m = G.region?.mends, e = m && G.state?.flags?.[m.from] && G.story?.entities?.find((q) => q.id === m.who && q.kind === 'npc'), pos = e?.visible() && e.pos; if (!pos) return null;
  const party = (G.state.party || []).filter((q) => q.stats?.vigor), sum = (f) => party.reduce((n, q) => n + f(q), 0); return { who: m.who, say: m.say, pos, mark: e.marker?.() || null, hurt: party.length > 0 && (party.some((q) => q.hp <= 0) || sum((q) => q.hp) < sum((q) => q.stats.vigor) / 3) };
}
