// Neverwing on the Eldest. Wound round it four times from the ground to the crown it has been taken for a root for so long that moss and ferns have settled on it; whoever looks closely sees that the root has rings, and that it breathes.
//   set('coiled' | 'up' | 'gone', now)   up: the bark comes off it from the top to the bottom, it creeps, and before the crown its head rises out of the leaves (points.headTop), about six seconds; gone: only the print it has left in the bark, and the second rung, pressed in deep
//   climb(k | null)   its face on the way up behind you: layout.climbAt(k)          rig   the thing itself (js/creatures/neverwing.js, stretched out), there from the first 'up' or climb: rig.play('watch') ...          rung   a mesh, to be shown or hidden
import * as THREE from 'three';
import { toon } from '../core/toon.js';
import { clamp, lerp, smooth } from '../world/util.js';
import { Picked, pipe, BARKPAINT } from './trees.js';
import { woody } from './sky.js';
import { LAMPLIGHT } from './kit.js';
import { NEVER, ELDEST, PLACES, climbAt } from './layout.js';

const TAU = Math.PI * 2, RING = 2.5, SIZE = 1.85, TALL = 2.7, HEAD = [0, 4.85, 0.75];
/** Where its middle lies at t (0 the ground .. 1 the top): against the way of the climb, over the company's door and under the crown. */
export const coilAt = (t) => { const a = NEVER.a0 - t * NEVER.turns * TAU, r = NEVER.r + 0.15 * Math.sin(t * 40); return [ELDEST.x + Math.cos(a) * r, lerp(NEVER.y0, NEVER.y1, t) + 0.2 * Math.sin(t * 23), ELDEST.z + Math.sin(a) * r]; };
const SKIN = `{ float s = vT.y * ${(3 / RING).toFixed(3)}, k = fract(s), n = floor(s), e = min(k, 1. - k), a = vT.x / 4., come = smoothstep(0., .06, uNever * 1.1 - (1. - vT.y * 3. / uLong) + (texture2D(uNoise, vP.xz * .2 + vP.y * .1).g - .5) * .10);
  if (come > 0.) { vec3 N = normalize(vNw); vec2 rad = normalize(vP.xz - vec2(${ELDEST.x.toFixed(1)}, ${ELDEST.z.toFixed(1)})); float out_ = dot(N.xz, rad), up = N.y; vec3 c = mix(vec3(.13, .40, .08), vec3(.42, .72, .07), smoothstep(-.7, .3, up + out_ * .4)); c = mix(c, vec3(.62, .84, .16), smoothstep(.3, .9, up)); if (mod(n, 3.) < .5) c = mix(c, vec3(1., .68, .06), smoothstep(.30, .26, abs(k - .5)) * .92); c = mix(c, vec3(.05, .18, .07), smoothstep(.13, .07, e) * .8);
    float d = length(vec2((k - .5) * ${RING.toFixed(1)}, (up - .12) * 1.7)); if (out_ > 0.) { c = mix(c, vec3(.90, .28, .05), smoothstep(.36, .32, d)); c = mix(c, vec3(1., .86, .42), smoothstep(.17, .14, d)); } c *= .92 + .16 * texture2D(uNoise, vP.xz * .4 + vP.y * .3).r; totalEmissiveRadiance = mix(totalEmissiveRadiance, c * uLeaf * (.20 + .5 * dapple(vP)), come); diffuseColor.rgb = mix(diffuseColor.rgb, c, come); }
  else diffuseColor.rgb *= mix(1., .55, smoothstep(.10, .02, e) * .8); }`;

export function createNever(G, U, points) {
  const low = G.quality === 'low', group = new THREE.Group(), pieces = [], N = 20, long = Math.hypot(NEVER.turns * TAU * NEVER.r, NEVER.y1 - NEVER.y0), rings = Math.round(long / RING / N) * N; group.name = 'never'; U.uNever = { value: 0 }; U.uLong = { value: long };
  for (let i = 0; i < N; i++) { const make = (per, sides) => { const p = [], m = (rings / N) * per; for (let j = 0; j <= m; j++) { const s = (i + j / m) / N, k = (j / per) % 1, ends = Math.min(1, s * 22 + 0.25) * Math.min(1, (1 - s) * 26 + 0.12); p.push([...coilAt(s), NEVER.thick * ends * (per > 2 ? (k < 0.01 || k > 0.99 ? 0.88 : 1.02) : 0.98)]); } const g = pipe(p, sides, { tint: 0x7c9a5c, kind: 0.72, wob: 0.012, seed: i, turns: 4 }), T = g.attributes.uv, w = sides + 1; for (let j = 0; j < T.count; j++) T.setY(j, ((i + Math.floor(j / w) / m) / N) * long / 3); return g; }; pieces.push({ lods: [make(4, 12), make(1, 7)], to: [46] }); }
  const mat = woody(toon(0xffffff, { vertexColors: true, rim: 0.7 }), U, 'never', { more: ['uNever', 'uLong', 'uMark', 'uGlow', 'uGlowRect', 'uLight'], vhead: 'varying vec2 vT; uniform float uNever;', vertex: 'vT = uv; { float w = sin(uv.y * 2.6 + uTime * 2.4); transformed += normal * (uNever * (.10 + .16 * w) + .035 * sin(uTime * .7 + uv.y * .4)); }', head: `varying vec2 vT; uniform float uNever, uLong, uMark;\n${LAMPLIGHT}`, paint: BARKPAINT + SKIN });
  const coil = new Picked(pieces, mat, { ink: low ? 0 : 2.8, inkFar: 34, name: 'coil' }); group.add(coil.mesh);

  // the second rung: silver, as long as a forearm, and it fits into a hand
  const p = points.rung, rung = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.62, 4, 10).rotateZ(Math.PI / 2), toon(0xdfeaff, { emissive: 0x8fa8e0, emissiveIntensity: 0.5 })); rung.position.set(p.x, p.y + 1.35, p.z + 0.02); rung.rotation.z = 0.12; rung.name = 'rung'; rung.visible = false; group.add(rung);

  let state = 'coiled', want = 0, k = 0, on = null, high = 0, rig = null, coming = false; const at = points.headTop;
  /** Built when it is first needed: until then it is a root. */
  const wake = () => { if (rig || coming) return; coming = true; import('../creatures/neverwing.js').then((m) => { rig = m.build({ quality: G.quality, long: true }); rig.root.scale.setScalar(SIZE); rig.root.name = 'neverhead'; group.add(rig.root); rig.play('idle'); api.rig = rig; }).catch((e) => console.error('neverwing', e)); };
  const api = {
    group, coil, rung, rig: null, get state() { return state; },
    set(how, now) { state = ['coiled', 'up', 'gone'].includes(how) ? how : 'coiled'; want = state === 'coiled' ? 0 : 1; if (state !== 'coiled') wake(); if (now) { k = want; high = state === 'up' ? 1 : 0; } coil.mesh.visible = state !== 'gone'; U.uMark.value = state === 'gone' ? 1 : 0; rung.visible = state === 'gone'; },
    climb(v) { if (v === null || v === undefined) { on = null; return; } on = clamp(+v, -0.15, 1.02); wake(); if (k < 0.4) want = 1; },
    pack(f, e, reach, most) { if (state !== 'gone') coil.pack(f, e, reach, most); },
    update(dt, t) {
      if (k !== want) k = want > k ? Math.min(want, k + dt / 5) : Math.max(want, k - dt / 5); U.uNever.value = k; high += clamp((state === 'up' ? 1 : 0) - high, -dt / 6, dt / 6); if (!rig) return; const R = rig.root; R.visible = on !== null || high > 0.002; if (!R.visible) return;
      if (on !== null) { R.scale.setScalar(SIZE); const [x, y, z, ry] = climbAt(on, 19.5), c = Math.cos(ry), s = Math.sin(ry), lean = -0.2, h = (HEAD[1] * Math.cos(lean) - HEAD[2] * Math.sin(lean)) * SIZE, f = (HEAD[1] * Math.sin(lean) + HEAD[2] * Math.cos(lean)) * SIZE; R.rotation.set(lean, ry, 0.10 * Math.sin(t * 2.2), 'YXZ'); R.position.set(x - s * f, y + 1.6 - h + 0.35 * Math.sin(t * 4.4), z - c * f); if (rig.cur.name !== 'run') rig.play('run'); }
      else { const e = smooth(0, 1, high), top = at.y - 6.2; R.scale.setScalar(TALL); R.rotation.set(0, at.ry || 0, 0.05 * Math.sin(t * 0.6), 'YXZ'); R.position.set(at.x, lerp(top - 22, top, e), at.z - 4.4); if (rig.cur.name === 'run') rig.play('idle'); }
      rig.update(dt);
    },
  };
  return api;
}
