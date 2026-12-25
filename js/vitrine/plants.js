// What grows in a desert that used to be a bay: marram in thin gold tufts, taller stands of it with silk heads where omens hide, and salt roses on the old sea bed.
import { createFoliage } from '../world/foliage.js';
import { lit, sunGate } from './terrain.js';

export const createPlants = (G, U, F) => createFoliage(G, U, F, {
  id: 'dune',
  tone: `vec3 grassTone(float a, float b){ vec3 c = mix(${lit(0xb8a878)}, ${lit(0xd8c088)}, smoothstep(.36, .52, a * .65 + b * .35)); c = mix(c, ${lit(0xecd69c)}, smoothstep(.52, .68, a * .45 + b * .55)); return mix(c, ${lit(0x9fb08c)}, smoothstep(.46, .28, a) * .7); }`,
  col: [
    `vCol = mix(gt * .80, mix(gt * 1.12, ${lit(0xfdebc0)}, .20 + .25 * smoothstep(.45, .7, gust)), aT);`,
    `vec3 lo = ${lit(0x9c8a62)}, hi = mix(${lit(0xd0b478)}, ${lit(0xefd79c)}, aOff.w); vCol = aC > .5 ? mix(${lit(0xf6e2c6)}, ${lit(0xf7cdb8)}, step(.55, aOff.z / max(dens, .2))) : mix(lo, hi, aT * (.75 + .35 * smoothstep(.45, .7, gust)));`,
    `vec3 pk = mix(${lit(0xf58fa4)}, ${lit(0xffc4bc)}, step(.5, aOff.w)); pk = mix(pk, ${lit(0xfff4ea)}, step(.80, aOff.z / max(dens, .2))); vCol = aC > .5 ? mix(pk, pk * 1.12, step(1.5, aC)) : mix(${lit(0x7fae9c)}, ${lit(0xa9c9a8)}, aT);`,
  ],
  shapes({ blade, octa, rng }) {
    const r = rng(9), short = [], tall = [], rose = [];
    for (let i = 0; i < 5; i++) short.push(blade(r, 0.26, 0.026, 0.52, 0.34));
    for (let i = 0; i < 8; i++) { const b = blade(r, 0.34, 0.034, 1.12, 0.42); tall.push(b); if (i < 4) { const [x, y, z] = b.p.slice(6); tall.push({ p: [x - 0.05, y - 0.26, z, x + 0.05, y - 0.26, z + 0.03, x + 0.07, y + 0.16, z], t: [0.85, 0.85, 1], c: 1 }); } }
    for (let i = 0; i < 6; i++) { const a = i * 1.05, c = Math.cos(a), s = Math.sin(a), w = 0.075; rose.push({ p: [c * 0.05 - s * w, 0.02, s * 0.05 + c * w, c * 0.05 + s * w, 0.02, s * 0.05 - c * w, c * 0.30, 0.13 + (i % 2) * 0.06, s * 0.30], t: [0.2, 0.2, 0.7], c: 0 }); }
    for (let i = 0; i < 3; i++) { const a = i * 2.1 + r(), q = i ? 0.17 : 0; rose.push(...octa(Math.cos(a) * q, 0.24 + r() * 0.08 - q * 0.3, Math.sin(a) * q, 0.095 + r() * 0.03, 0.62, i % 2 ? 1 : 2)); }
    return [short, tall, rose];
  },
  finish(s) { // grass in the shadow of a dune is in shadow too
    for (const k of ['uHz0', 'uHz1', 'uHw0', 'uHw1', 'uSunTan']) s.uniforms[k] = U[k];
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform sampler2D uHz0, uHz1; uniform vec4 uHw0, uHw1; varying float vHz;').replace('vec3 transformed = vec3(gp.x', 'vHz = dot(textureLod(uHz0, (gp - uRect.xy) * uRect.zw, 0.), uHw0) + dot(textureLod(uHz1, (gp - uRect.xy) * uRect.zw, 0.), uHw1); vec3 transformed = vec3(gp.x');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vHz; uniform float uSunTan; float gSun = 1.;').replace('diffuseColor.rgb = vCol;', 'diffuseColor.rgb = vCol; gSun = smoothstep(-.03, .03, uSunTan - vHz);').replace('#include <lights_fragment_begin>', sunGate());
  },
});
