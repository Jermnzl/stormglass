// Stormlit: now and then (odds: js/core/wilds.js) a wild omen has been so near the lightning that its colours never changed back. The same body in other colours, nothing else.
// A look is written as an id with a star behind it ('gullrag*'): lookOf(mon) in js/data/omens.js. makeOmen, loadOmens, the pools and the portraits all know it.
import { BufferAttribute, BufferGeometry } from 'three';

/** Per omen: how far its colours turn round the wheel (degrees), how strong they are, how much lighter; then what the greys lean to (green to red, blue to yellow), and 1 if the parts that shine by themselves turn as well. In Oklab, so that light stays light and shade stays shade. */
export const RARE = {
  drumlin: [120, 1.1, 0, 0, 0], gorrumble: [120, 1.3, 0, 0, 0], thundermoor: [120, 1.7, .05, 0, 0], tollkin: [180, 1, 0, 0, 0], knellhulk: [180, 1, 0, 0, 0], steepletide: [180, 1, 0, 0, 0], stokit: [240, 1.6, .06, 0, 0], hearthgar: [240, 1.6, .04, 0, 0], grimforge: [240, 1.5, .04, 0, 0],
  gullrag: [180, 1.5, 0, 0, 0], shroudsail: [120, 1.5, .1, 0, 0], sulkie: [120, 1, .05, 0, 0], murmaw: [120, 1, .05, 0, 0], gorselope: [240, 1.1, 0, 0, 0], brambleryx: [240, 1.1, 0, 0, 0], cairnling: [120, 1.8, 0, 0, 0], cairnwright: [120, 1.8, 0, 0, 0], fulgrub: [120, 1.4, 0, 0, 0], tesserwing: [120, 1.2, 0, 0, 0, 1],
  anchorite: [120, 1.5, 0, 0, 0], hullwarden: [120, 1.5, 0, 0, 0], nettlewick: [240, 1, 0, 0, 0], shrinewing: [240, 1.1, 0, 0, 0, 1], tarryshell: [240, 1.1, 0, 0, 0], aeonstead: [240, 1.8, 0, 0, 0], mirrikin: [120, 1.4, 0, 0, 0], reflectre: [120, 1.4, 0, 0, 0], kitelet: [180, 1.1, 0, 0, 0], kitewyrm: [180, 1.1, 0, 0, 0],
  harkhare: [180, 1.3, 0, 0, 0], harkenjack: [180, 1.3, 0, 0, 0], moltumble: [180, 1.3, .08, 0, 0], crucibeetle: [180, 1.2, .05, 0, 0], jackalamp: [240, 1.1, 0, 0, 0], wayjackal: [240, 1.1, .04, 0, 0], douterel: [120, 1.1, 0, 0, 0], curfewl: [120, 1.1, 0, 0, 0], blotwink: [120, 1, .08, 0, 0], redactyl: [120, 1.3, .08, 0, 0],
  sluicetoad: [180, 1.6, 0, 0, 0], sedgeotter: [240, 1.1, .03, 0, 0], wickerwhelm: [240, 1.1, .03, 0, 0], gaslynx: [120, 1, 0, 0, 0], nobodkin: [120, 1.4, .1, 0, 0], somebodkin: [120, 1.4, .1, 0, 0], knockerby: [180, 1, 0, 0, 0], peatwyrm: [120, 1.4, .06, 0, 0],
  petrelic: [240, 1.2, 0, 0, 0], archaeopetrel: [240, 2, 0, 0, 0], hailfellow: [120, 1.6, 0, 0, 0], errata: [180, 1.2, -.04, -.02, -.05], palimpseer: [180, 1.2, 0, 0, 0], mizzle: [120, 1.4, .06, .03, .02], cumulorca: [120, 1.4, .06, .03, .02], strikewood: [120, 1.5, .5, 0, 0], forgetmeknot: [180, 1, .05, 0, 0], plinthwalker: [0, 1, 0, .02, .11], aurorochs: [120, 1.1, .05, 0, 0, 1],
  mufflin: [180, 1.1, 0, 0, 0], wrapscallion: [180, 1.1, 0, 0, 0], tobogglin: [300, 1.2, 0, 0, 0], tuskboggan: [300, 1.2, 0, 0, 0], grimelet: [60, 1.6, 0, 0, 0],
  clingle: [180, 1.2, .04, 0, 0], briarbeau: [180, 1.1, .02, 0, 0], mushlet: [120, 1.1, 0, 0, 0, 1], chanterelder: [120, 1.1, 0, 0, 0, 1], twigget: [280, 1.3, 0, 0, 0], stiltimber: [280, 1.3, 0, 0, 0], ambergast: [180, 1.1, 0, 0, 0, 1], lingerloth: [120, 1.2, 0, 0, 0],
  snowdrip: [120, 1.2, 0, .02, 0], avalanthus: [120, 1.2, 0, .02, 0], narwhelk: [120, 1.1, 0, 0, 0], narwhorl: [120, 1.1, 0, 0, 0], filigrebe: [120, 1.2, 0, 0, 0, 1], whitherwight: [120, 1, 0, 0, 0, 1], yakkordion: [180, 1.1, 0, 0, 0], beaconifer: [180, 1.2, 0, 0, 0, 1],
  seahearse: [75, 2, .06, .02, 0], helmit: [150, 1.1, 0, 0, 0], helmitage: [150, 1.1, 0, 0, 0], prickwick: [180, 1.1, 0, 0, 0, 1], urchandelier: [180, 1.1, 0, 0, 0, 1], polypip: [180, 1.1, 0, 0, 0], choralle: [180, 1.1, 0, 0, 0],
  nibbet: [180, 1.3, 0, 0, 0], motheaten: [120, 1.3, 0, 0, 0, 1], acornet: [180, 1.1, 0, 0, 0], oakestra: [180, 1.1, 0, 0, 0], posthaste: [180, 1.2, 0, 0, 0],
  limplet: [200, 1.3, 0, 0, 0], limpossible: [200, 1.3, 0, 0, 0], sprattle: [170, 1.8, .02, 0, .06], sprattalion: [170, 1.8, .02, 0, .06], clamour: [120, 1.2, 0, 0, 0], hansom: [75, 2, .06, .02, 0],
  chuffin: [180, 1.2, 0, 0, 0], funnelmar: [180, 1.2, 0, 0, 0], boltergeist: [240, 1.1, 0, 0, 0, 1], scraphantom: [240, 1.1, 0, 0, 0, 1], magnettle: [240, 1.1, 0, 0, 0], magnifig: [240, 1.1, 0, 0, 0],
  boarrow: [180, 1.2, .04, 0, 0], tuskpayer: [120, 1.4, .05, 0, 0], stampony: [240, 1.2, 0, 0, 0], stampede: [240, 1.2, 0, 0, 0], pigeonhole: [150, 1.3, 0, 0, 0], trunkcall: [150, 1.3, 0, 0, 0], cashmere: [220, 1.3, 0, 0, 0],
  pumouse: [200, 1.4, 0, 0, 0], enormouse: [200, 1.4, 0, 0, 0], tantrumpet: [240, 1.1, .02, 0, 0], equaniphant: [240, 1.1, .02, 0, 0], applaudillo: [150, 1.2, 0, 0, 0], ovadillo: [150, 1.2, 0, 0, 0], marathorn: [170, 1.2, 0, 0, 0], confyeti: [120, 1.2, 0, 0, 0], roarsette: [200, 1.1, 0, 0, 0], geyserene: [160, 1.5, 0, 0, 0], smithereen: [120, 1.2, 0, .03, .03], scorecrow: [150, 1.3, 0, 0, 0], volcanoe: [180, 1.2, 0, 0, 0, 1],
};
const PLAIN = [150, 1, 0, 0, 0], made = new WeakMap(), { cbrt, max, min } = Math;

function turned(from, [turn, strong, light, ga, gb]) {
  const c = Math.cos(turn * Math.PI / 180) * strong, s = Math.sin(turn * Math.PI / 180) * strong, a = from.array, to = new Float32Array(a.length);
  for (let i = 0; i < a.length; i += 3) {
    const R = a[i], G = a[i + 1], B = a[i + 2], l = cbrt(.4122214708 * R + .5363325363 * G + .0514459929 * B), m = cbrt(.2119034982 * R + .6806995451 * G + .1073969566 * B), n = cbrt(.0883024619 * R + .2817188376 * G + .6299787005 * B);
    const L0 = .2104542553 * l + .793617785 * m - .0040720468 * n, A0 = 1.9779984951 * l - 2.428592205 * m + .4505937099 * n, B0 = .0259040371 * l + .7827717662 * m - .808675766 * n;
    const L = L0 * (1 + light), A = A0 * c - B0 * s + ga * L0, Y = A0 * s + B0 * c + gb * L0, x = (L + .3963377774 * A + .2158037573 * Y) ** 3, y = (L - .1055613458 * A - .0638541728 * Y) ** 3, z = (L - .0894841775 * A - 1.291485548 * Y) ** 3;
    to[i] = max(0, 4.0767416621 * x - 3.3077115913 * y + .2309699292 * z); to[i + 1] = max(0, -1.2684380046 * x + 2.6097574011 * y - .3413193965 * z); to[i + 2] = max(0, -.0041960863 * x - .7034186147 * y + 1.707614701 * z);
    const top = max(to[i], to[i + 1], to[i + 2]), lid = max(1, R, G, B); if (top > lid) for (let k = 0; k < 3; k++) to[i + k] = min(to[i + k], lid);
  }
  return new BufferAttribute(to, 3);
}
/** The same shape in the other colours. Everything but the paint is shared with the plain one. */
function other(g, r) {
  const had = made.get(g); if (had?.userData.look === r) return had; const o = new BufferGeometry(); for (const [k, v] of Object.entries(g.attributes)) o.setAttribute(k, k === 'color' ? turned(v, r) : v);
  o.index = g.index; o.boundingSphere = g.boundingSphere; o.boundingBox = g.boundingBox; o.drawRange = { ...g.drawRange }; o.userData = { ...g.userData, look: r, plain: g }; made.set(g, o); return o;
}
/** Put the storm's colours on a finished body, or take them off again. */
export function dress(rig, on) {
  if (!!rig.rare === on) return rig; rig.rare = on;
  const r = RARE[rig.id] || PLAIN;
  rig.root.traverse((o) => { if (o.isMesh && o.geometry.attributes.color?.itemSize === 3 && (o.userData.isOutline || r[5] || !o.material.isMeshBasicMaterial)) o.geometry = on ? other(o.geometry, r) : o.geometry.userData.plain || o.geometry; });
  return rig;
}
/** Any other row of colours, for a while (js/creatures/oathlit.js); null: back to what it wears. */
export function tint(rig, row) { const r = row || (rig.rare ? RARE[rig.id] || PLAIN : null); rig.root.traverse((o) => { if (o.isMesh && o.parent?.name !== 'oath' && o.parent?.parent?.name !== 'oath' && o.geometry.attributes.color?.itemSize === 3 && (o.userData.isOutline || !o.material.isMeshBasicMaterial)) { const g = o.geometry.userData.plain || o.geometry; o.geometry = r ? other(g, r) : g; } }); }
