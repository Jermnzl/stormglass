// The picture behind the title for a journey that rests in the Vitrine: somebody and a small legend on the crest of a dune at sunset. Far off on its rock the Burning Glass has turned to look at the sun, and so at them.
// Same people, same storm coat, same lens as the isle's (js/ui/title-scene.js); the sky, the light and the sand are the land's own.
import { createScene } from './title-scene.js';
import { LAMP } from '../vitrine/layout.js';

const GOLD = 0xffd68f, SEA = 0x7ff0dc, EMBER = 0xc87a4a, LENS = 34.4;          // how high the middle of the glass stands
const out = (f) => f.vharrow && !f.vtell;
const SANDS = {
  at: { x: 47, z: 15.4, ux: 0.9937, uz: -0.1114 }, high: 20, room: 8, tower: [LAMP.x, LAMP.z], tip: 39.6, heart: LENS, hour: 18.35, own: false, sea: false, bird: false, spray: 0xffe2b8, mate: 'kitelet',
  lamp: (f) => (out(f) ? null : { y: LENS, colour: f.vtell ? SEA : f.vstorm ? EMBER : GOLD }), calm: (f) => !!f.vtell,
  dress(w, f) { w.setLampColour?.(f.vtell ? 0x5fe0d0 : f.vstorm ? 0x8a5a2c : null); if (f.vtell) w.setTime(18.75); }, undress(w) { w.setLampColour?.(null); },
  /** Struck, she throws the light on over their heads and out across the desert. */
  answer(S) { const u = S.beam?.material.uniforms.uB, k = Math.max(0, S.pulse || 0); if (u && k > 0.01) { u.value = Math.max(u.value, 0.5 * k * k); S.beam.visible = true; } },
};
export const createTitleScene = (G, tools) => createScene(G, tools, SANDS);
