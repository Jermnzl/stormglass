// The picture behind the title for a journey that rests in the Eye: somebody and a small legend at the edge of the Needle, the highest crumb of land there is before the Bridge, with nothing at all in front of their feet. Across the gap First Light burns, and behind it stands the wall of the Long Storm.
// Once she has been told her own story the wall has lain down: stars, all the lamps of the coast alight along the horizon, and somebody who does not have to go anywhere tonight.
// Same people, same storm coat as the isle's (js/ui/title-scene.js); the islands, the light and the weather are the land's own.
import * as THREE from 'three';
import { createScene } from './title-scene.js';
import { LAMP, LAMPS, isle } from '../eye/layout.js';

const N = isle('needle').lobes[0], far = Math.hypot(LAMP.x - N[0], LAMP.z - N[1]), ux = (LAMP.x - N[0]) / far, uz = (LAMP.z - N[1]) / far, GLOW = LAMP.top - 3, GOLD = 0xffc57a, SEA = 0x9ff5e2;
const told = (f) => !!f.htell, out = (f) => !!f.hstorm && !f.htell;                    // between the story and the song First Light has let go
const at = { x: N[0] + ux * (N[2] - 2.1), z: N[1] + uz * (N[2] - 2.1), ux, uz };
/** The other lamps, as the title sees them: a small warm star each, low over the cloud, in a ring much wider than the Eye. The land's own eight (world.setLamps) stand all round it, and only one of them would be in the picture. */
let lamps = null; const kindle = (w) => { const g = new THREE.BufferGeometry(), y = isle('needle').y; g.setAttribute('position', new THREE.Float32BufferAttribute(LAMPS.flatMap((_, i) => { const a = Math.atan2(uz, ux) + (i - 3.5) * 0.105 + (i % 2) * 0.03; return [at.x + Math.cos(a) * 430, y + 4 + ((i * 5) % 3) * 5, at.z + Math.sin(a) * 430]; }), 3));
  lamps = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending, vertexShader: 'void main(){ vec4 p = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * p; gl_PointSize = 18000. / -p.z; }', fragmentShader: 'void main(){ vec2 q = gl_PointCoord * 2. - 1.; float l = length(q); if (l > 1.) discard; float a = pow(1. - l, 3.) * .8 + smoothstep(.2, .1, l) + smoothstep(.07, 0., abs(q.y)) * pow(1. - l, 4.) * .7; gl_FragColor = vec4(vec3(1., .6, .24) * a, 1.); }' })); lamps.frustumCulled = false; w.group.add(lamps); };

const NEEDLE = {
  at, high: isle('needle').y + 1.6, room: 9.6, tower: [LAMP.x, LAMP.z], tip: LAMP.crown.y + 1, heart: GLOW, hour: 16.6, own: false, sea: false, bird: false, spray: 0xf3f0ff, mate: 'errata',
  lamp: (f) => (out(f) ? null : { y: GLOW, colour: told(f) ? SEA : GOLD }), calm: told,
  dress(w, f) { w.setGate?.('bridge', true); if (told(f)) { w.setTime(23.4); w.setCalm?.(1); kindle(w); } },
  undress(w) { w.setCalm?.(0); if (lamps) { lamps.removeFromParent(); lamps.geometry.dispose(); lamps.material.dispose(); lamps = null; } },
};
export const createTitleScene = (G, tools) => createScene(G, tools, NEEDLE);
