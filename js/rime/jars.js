// Ten thousand jars. Each holds what somebody sold: a small light that wanders about in it. From afar every jar is two triangles that turn to you (and lean back a little when you look down on them), with the whole jar painted on them; the shelves of a hall are one draw call, and their reflection in the polished floor is a second.
//   createJars(U, list, floor) -> { mesh, mirror }     list: [x, y (its bottom), z, size, seed, kind]     kind 0 a story in it, 1 empty and dusty
//   jar(U, colour) -> { group, light(k) }     one real jar, for a table, a shelf, a hand; about 0.36 high
import * as THREE from 'three';
import { mergeColored, xf, outline, toon } from '../core/toon.js';
import { HUE_GLSL } from './cold.js';

const VERT = `attribute vec3 aAt; attribute vec3 aJ; uniform vec3 uPlayer; uniform float uFlip, uFloor, uBoom, uTime; varying vec2 vQ; varying vec3 vJ; varying float vD, vWake;
  void main() { vec3 at = aAt; vec2 r = normalize(cameraPosition.xz - at.xz + 1e-4); vec3 v = normalize(vec3(cameraPosition.x, mix(cameraPosition.y, 2. * uFloor - cameraPosition.y, uFlip), cameraPosition.z) - at), p = at + vec3(r.y, 0., -r.x) * position.x * .34 * aJ.x + normalize(vec3(0., 1., 0.) - v * v.y * .85) * (position.y + .5) * .46 * aJ.x + vec3(r.x, 0., r.y) * .1;
    p += vec3(sin(uTime * 61. + aJ.y * 90.), abs(sin(uTime * 47. + aJ.y * 50.)), cos(uTime * 53. + aJ.y * 70.)) * .035 * uBoom; vWake = smoothstep(4.6, 1.2, distance(at, uPlayer + vec3(0., 1., 0.))); if (uFlip > .5) p.y = 2. * uFloor - p.y; vQ = vec2(position.x * .34, (position.y + .5) * .46); vJ = aJ; vec4 mv = viewMatrix * vec4(p, 1.); vD = -mv.z; gl_Position = projectionMatrix * mv; }`;
// a jar .28 wide and .36 high, cork and cloth on top: its shape as a distance, so that the ink round it is always as thick
const FRAG = `precision highp float; uniform float uTime, uFlip; varying vec2 vQ; varying vec3 vJ; varying float vD, vWake; ${HUE_GLSL}
  float bx(vec2 p, vec2 b, float r) { vec2 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
  void main() { vec2 p = vQ; float s = vJ.y, px = max(vD * .0011, .0022), body = bx(p - vec2(0., .145), vec2(.118, .135), .05), neck = bx(p - vec2(0., .295), vec2(.075, .03), .012), lid = bx(p - vec2(0., .345), vec2(.092, .032), .018), d = min(min(body, neck), lid);
    if (d > px * 1.5) discard; if (vD < 2.2) { vec2 nc = mod(floor(gl_FragCoord.xy), 4.), nh = floor(nc * .5); if (fract(nc.x * .5 + nc.y * nc.y * .75) + .25 * fract(nh.x * .5 + nh.y * nh.y * .75) + .03 > (vD - 1.) / 1.2) discard; } vec3 hue = jarHue(fract(s * 7.13)), c; float t = uTime * (.35 + s * .5) + s * 60., beat = .82 + .18 * sin(t * 2.3); float full = 1. - vJ.z;
    vec2 w = vec2(sin(t) * .045, .13 + sin(t * 1.37) * .045); float g = length(p - w), halo = smoothstep(.17, .0, g), core = smoothstep(.040 + .01 * beat, .024, g);
    if (lid < 0.) { c = mix(vec3(.30, .16, .07), jarHue(fract(s * 3.77)) * .30, step(.45, fract(s * 19.3))); c *= .45 + .4 * smoothstep(.33, .37, p.y); }
    else { c = mix(vec3(.018, .040, .085), vec3(.045, .09, .16), smoothstep(-.12, .12, p.x)); hue *= hue; c += full * hue * (halo * .95 + .13) * beat * (1. + .9 * vWake); c = mix(c, vec3(1., .97, .88) * .55 + hue * .8, core * full); c = mix(c, vec3(.34, .36, .36) * (.7 + .3 * p.y * 3.), (1. - full) * .35);
      if (fract(s * 11.7) > .56) { float tag = bx(p - vec2(.012, .085), vec2(.06, .030), .006); c = mix(c, vec3(.42, .34, .20) * (.55 + .6 * halo), smoothstep(px * .5, -px * .5, tag)); c = mix(c, vec3(.16, .10, .10), smoothstep(px * .5, -px * .5, bx(p - vec2(.008, .088), vec2(.04, .004), .002)) * step(vD, 9.)); }
      c += (vec3(.20, .30, .40) + hue * .25) * (smoothstep(.014, .007, abs(p.x + .085)) * smoothstep(.045, .075, p.y) * smoothstep(.25, .21, p.y) * smoothstep(16., 7., vD) + .22 * smoothstep(-.02, .0, body)); }
    c = mix(c, vec3(.012, .022, .045), smoothstep(-px * .9, -px * .1, d) * (vD < 14. ? 1. : 14. / vD)); if (uFlip > .5) c *= .62; gl_FragColor = vec4(c, 1.); 
    #include <colorspace_fragment>
  }`;

export function createJars(U, list, floor = 0) {
  const n = list.length, at = new Float32Array(n * 3), j = new Float32Array(n * 3), box = new THREE.Box3(), p = new THREE.Vector3(); list.forEach(([x, y, z, size, seed, kind], i) => { at.set([x, y, z], i * 3); j.set([size, seed, kind], i * 3); box.expandByPoint(p.set(x, y, z)); });
  const make = (flip) => { const q = new THREE.PlaneGeometry(1, 1), g = new THREE.InstancedBufferGeometry(); g.index = q.index; g.setAttribute('position', q.attributes.position); g.setAttribute('aAt', new THREE.InstancedBufferAttribute(at, 3)); g.setAttribute('aJ', new THREE.InstancedBufferAttribute(j, 3)); g.instanceCount = n; g.boundingSphere = box.getBoundingSphere(new THREE.Sphere()); g.boundingSphere.radius += 0.6; if (flip) g.boundingSphere.center.y = 2 * floor - g.boundingSphere.center.y;
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: { uTime: U.uTime, uPlayer: U.uPlayer, uFlip: { value: flip ? 1 : 0 }, uFloor: { value: floor }, uBoom: (U.uBoom ||= { value: 0 }) }, side: THREE.DoubleSide })); m.name = flip ? 'jars_mirror' : 'jars'; m.matrixAutoUpdate = false; return m; };
  return { mesh: make(false), mirror: make(true) };
}

/** A soft round light about something small, size metres across. */
export function glow(colour, size = 1) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uC: { value: new THREE.Color(colour) }, uS: { value: size } }, vertexShader: 'uniform float uS; varying vec2 vQ; void main() { vQ = position.xy * 2.; vec4 m = modelViewMatrix * vec4(0., 0., 0., 1.); m.xy += position.xy * uS; m.z += .12; gl_Position = projectionMatrix * m; }', fragmentShader: 'uniform vec3 uC; varying vec2 vQ; void main() { gl_FragColor = vec4(uC * .55 * pow(max(0., 1. - length(vQ)), 2.), 1.);\n#include <colorspace_fragment>\n}' })); m.renderOrder = 6; m.name = 'glow'; return m; }

const L = (pts, n = 10) => new THREE.LatheGeometry(pts.map(([a, b]) => new THREE.Vector2(a, b)), n);
let parts = null;
/** One real jar with a light in it. light(k): how brightly it burns, 0 for an empty one. */
export function jar(U, colour = 0xffb648) {
  parts ||= { glass: L([[0, 0], [0.1, 0.005], [0.118, 0.03], [0.118, 0.22], [0.09, 0.268], [0.075, 0.28], [0.075, 0.315]], 14), lid: mergeColored([{ geo: L([[0, 0.31], [0.088, 0.31], [0.094, 0.33], [0.09, 0.37], [0, 0.38]], 12), color: 0x9a6a3c }, { geo: new THREE.TorusGeometry(0.08, 0.012, 5, 14).rotateX(Math.PI / 2), color: 0xd8a03c, matrix: xf(0, 0.3, 0) }, { geo: new THREE.BoxGeometry(0.09, 0.055, 0.006), color: 0xeadbb4, matrix: xf(0, 0.1, 0.116) }]), ball: new THREE.IcosahedronGeometry(0.03, 1) };
  const g = new THREE.Group(), glass = new THREE.Mesh(parts.glass, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uC: { value: new THREE.Color(colour) }, uK: { value: 1 } }, vertexShader: 'varying vec3 vN, vV, vO; void main() { vO = position; vec4 m = modelViewMatrix * vec4(position, 1.); vN = normalize(normalMatrix * normal); vV = normalize(-m.xyz); gl_Position = projectionMatrix * m; }', fragmentShader: 'varying vec3 vN, vV, vO; uniform vec3 uC; uniform float uK; void main() { float f = 1. - abs(dot(normalize(vN), normalize(vV))); float m = pow(1. - f, 1.6) * smoothstep(.24, .02, abs(vO.y - .14)); vec3 c = mix(vec3(.03, .06, .11), uC * uC * 1.15, uK * (.22 + .78 * m)) + vec3(.22, .36, .46) * smoothstep(.62, .80, f); gl_FragColor = vec4(c, mix(.62, .80, uK) + .2 * smoothstep(.6, .8, f));\n#include <colorspace_fragment>\n}' }));
  const lid = new THREE.Mesh(parts.lid, toon(0xffffff, { vertexColors: true })), ball = new THREE.Mesh(parts.ball, new THREE.MeshBasicMaterial({ color: new THREE.Color(colour).lerp(new THREE.Color(1, 1, 1), 0.55), toneMapped: false, transparent: true })); ball.position.y = 0.14; ball.renderOrder = 4; glass.add(outline(glass, 1.8)); lid.add(outline(lid, 1.8)); const halo = glow(colour, 1.5); halo.position.y = 0.16; g.add(ball, glass, lid, halo); g.name = 'jar';
  let k = 1; return { group: g, ball, light(v) { k = v; glass.material.uniforms.uK.value = v; ball.scale.setScalar(Math.max(0.001, v)); halo.visible = v > 0.05; }, update(t) { ball.position.set(Math.sin(t * 1.1) * 0.035, 0.14 + Math.sin(t * 1.7) * 0.03, Math.cos(t * 0.9) * 0.035); return k; } };
}
