// Cel-shading kit: every mesh in the game takes its material and ink outline from here.
import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';

export const PAL = {
  slate: 0x24384a, sea: 0x0f5a6b, foam: 0xdff3ee, sand: 0xc9a878, moss: 0x5f7d3a, thrift: 0xd9688a,
  red: 0xc8402f, glass: 0x7ff0dc, brass: 0xd8a03c, ink: 0x16202b,
};
export const ASPECT_COLOR = {
  storm: 0xf4d03f, tide: 0x2f8fc4, ember: 0xe8602c, bloom: 0x7bab3a, stone: 0xa08a6c, gale: 0x9fd3e0,
  glass: 0x7ff0dc, iron: 0x8694a3, gloom: 0x6b4a8c, dawn: 0xffd98a, echo: 0xc77fd0, fang: 0xc2553f,
};

// ---- one air for the whole game ----
// Every lit, plain and inked material looks through the same air: near things keep their colour, the middle distance cools, the far edge melts into the horizon.
// The values are plain objects on purpose: three clones colours and vectors for each program, but shares these, so the sky can tint them all at once.
export const air = { uAir: { value: { x: 0.6, y: 0.75, z: 0.85, w: 0 } }, uAirK: { value: { x: 14, y: 0.012 } } }; // tint (as seen on screen) and strength; where it starts, how fast it thickens
for (const lib of Object.values(THREE.ShaderLib)) if (lib.uniforms?.fogColor) Object.assign(lib.uniforms, air);
THREE.ShaderChunk.fog_pars_fragment = THREE.ShaderChunk.fog_pars_fragment.replace('#ifdef USE_FOG', '#ifdef USE_FOG\n\tuniform vec4 uAir; uniform vec2 uAirK;');
THREE.ShaderChunk.fog_fragment = `#ifdef USE_FOG
	gl_FragColor.rgb = mix( gl_FragColor.rgb, uAir.rgb, uAir.a * ( 1.0 - exp( - max( vFogDepth - uAirK.x, 0.0 ) * uAirK.y ) ) );
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, smoothstep( fogNear, fogFar, vFogDepth ) );
#endif`;
// shade may have a colour of its own
THREE.ShaderChunk.gradientmap_pars_fragment = THREE.ShaderChunk.gradientmap_pars_fragment.replace('vec3( texture2D( gradientMap, coord ).r )', 'texture2D( gradientMap, coord ).rgb');

// Shadows start right at the foot of whatever casts them. Only faces that turn away from the sun keep the wide safety margin that stops them speckling themselves.
THREE.ShaderChunk.lights_fragment_begin = THREE.ShaderChunk.lights_fragment_begin.replace('directionalLightShadow.shadowBias,', 'directionalLightShadow.shadowBias - 0.003 * ( 1.0 - smoothstep( 0.0, 0.45, dot( geometryNormal, directLight.direction ) ) ),');

const ramps = new Map();
function ramp(steps) {
  if (ramps.has(steps)) return ramps.get(steps);
  const levels = { 2: [[104, 120, 148], [255, 255, 255]], 3: [[78, 92, 122], [164, 178, 204], [255, 255, 255]], 4: [[66, 78, 104], [124, 138, 168], [198, 206, 222], [255, 255, 255]] }[steps]; // the darker the step, the cooler
  const data = new Uint8Array(levels.length * 4);
  levels.forEach((v, i) => data.set([...v, 255], i * 4));
  const t = new THREE.DataTexture(data, levels.length, 1, THREE.RGBAFormat);
  t.minFilter = t.magFilter = THREE.NearestFilter;
  t.needsUpdate = true;
  ramps.set(steps, t);
  return t;
}

// Uniforms shared by all toon materials so the world can tint every rim light at once. uFloor: the colour the darkest shade keeps instead of black.
// uMoon: tint and strength of moonlight, which drinks colour out of dim things but leaves lamplit ones alone.
export const toonUniforms = { uRimColor: { value: new THREE.Color(0xcfeaff) }, uRimPower: { value: 0.55 }, uFloor: { value: new THREE.Color(0x000000) }, uMoon: { value: new THREE.Vector4(1, 1, 1, 0) } };

/** Cel material. opts: { steps=3, rim=1, flat, emissive, emissiveIntensity, vertexColors, transparent, opacity, side, map } */
export function toon(color = 0xffffff, opts = {}) {
  const { steps = 3, rim = 1, flat = false, ...rest } = opts;
  const m = new THREE.MeshToonMaterial({ color, gradientMap: ramp(steps), ...rest });
  if (flat) m.flatShading = true;
  m.userData.rim = { value: rim }; m.userData.lift = { value: 0 }; // lift: extra fill so a fighter stands off a dark field
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, toonUniforms);
    s.uniforms.uRim = m.userData.rim;
    s.uniforms.uLift = m.userData.lift;
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform vec3 uRimColor, uFloor; uniform vec4 uMoon; uniform float uRimPower; uniform float uRim; uniform float uLift;')
      .replace('#include <opaque_fragment>', `
        float rimF = 1.0 - max(dot(normalize(vViewPosition), normal), 0.0);
        outgoingLight += diffuseColor.rgb * uLift * (0.55 + 0.45 * normal.y);
        outgoingLight += diffuseColor.rgb * uRimColor * smoothstep(0.62, 0.70, rimF) * uRimPower * uRim * (0.45 + 0.55 * max(normal.y, 0.0));
        float oL = dot(outgoingLight, vec3(0.30, 0.55, 0.15));
        outgoingLight = mix(outgoingLight, oL * uMoon.rgb, uMoon.a * (1.0 - smoothstep(0.10, 0.55, oL)));
        outgoingLight += uFloor * (1.0 - smoothstep(0.0, 0.22, oL));
        vec3 oH = max(outgoingLight - 0.7, 0.0); outgoingLight = min(outgoingLight, 0.7) + oH / (1.0 + oH * 3.33); // bright things roll off instead of burning out
        #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'toon' + (flat ? 'f' : '');
  return m;
}

// Characters get a painted ramp: cool shade, a warm edge where light turns, soft steps instead of stair-steps.
let cast = null;
function castRamp() {
  if (cast) return cast; const n = 128, a = new Uint8Array(n * 4), sm = (x, p, q) => { x = Math.min(1, Math.max(0, (x - p) / (q - p))); return x * x * (3 - 2 * x); };
  const S = [.34, .40, .60], M = [.70, .69, .80], W = [1, .87, .78], L = [1.0, .985, .955];
  for (let i = 0; i < n; i++) { const x = i / (n - 1), m = sm(x, .40, .455), w = sm(x, .635, .665), l = sm(x, .665, .72); for (let k = 0; k < 3; k++) a[i * 4 + k] = 255 * (((S[k] * (1 - m) + M[k] * m) * (1 - w) + W[k] * w) * (1 - l) + L[k] * l); a[i * 4 + 3] = 255; }
  cast = new THREE.DataTexture(a, n, 1, THREE.RGBAFormat); cast.minFilter = cast.magFilter = THREE.LinearFilter; cast.needsUpdate = true; return cast;
}
let soft = null;
/** Ramp for open ground and what grows on it: it lies nearly flat, so hard steps would only draw stray patches when the sun is low. */
export function groundRamp() {
  if (soft) return soft; const n = 64, a = new Uint8Array(n * 4), S = [.30, .36, .48], sm = (x, p, q) => { x = Math.min(1, Math.max(0, (x - p) / (q - p))); return x * x * (3 - 2 * x); };
  for (let i = 0; i < n; i++) { const k = sm(i / (n - 1), .46, .63); for (let c = 0; c < 3; c++) a[i * 4 + c] = 255 * (S[c] + (1 - S[c]) * k); a[i * 4 + 3] = 255; }
  soft = new THREE.DataTexture(a, n, 1, THREE.RGBAFormat); soft.minFilter = soft.magFilter = THREE.LinearFilter; soft.needsUpdate = true; return soft;
}
/** Turn a toon material into a character one. The `shine` attribute says how polished each spot is. */
export function castMaterial(m) {
  if (m.userData.cast) return m; m.userData.cast = true; m.gradientMap = castRamp(); const base = m.onBeforeCompile, key = m.customProgramCacheKey;
  m.onBeforeCompile = (s, r) => {
    base(s, r); const C = THREE.ShaderChunk;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float shine; varying float vShine;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vShine = shine;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vShine;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <gradientmap_pars_fragment>', C.gradientmap_pars_fragment.replace('vec3( texture2D( gradientMap, coord ).r )', 'texture2D( gradientMap, coord ).rgb'))
      .replace('#include <lights_toon_pars_fragment>', C.lights_toon_pars_fragment.replace('reflectedLight.directDiffuse +=', `
        { float shH = max(dot(geometryNormal, normalize(directLight.direction + geometryViewDir)), 0.0);
          reflectedLight.directSpecular += directLight.color * vShine * (0.20 * smoothstep(0.955, 0.972, shH) + 0.07 * smoothstep(0.86, 0.90, shH)) * (0.35 + material.diffuseColor); }
        reflectedLight.directDiffuse +=`))
      .replace('vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;', 'vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + totalEmissiveRadiance;');
  };
  m.customProgramCacheKey = () => key() + '-cast'; m.needsUpdate = true; return m;
}

/** 1 while the lens follows you about. Then a person whose head it comes up against thins away in the same even weave as everything else that swings before it, instead of filling the picture. */
export const lensNear = { value: 0 };
/** Lets a person's material do that. head: how high over the mesh's own middle the head sits. m.userData.gone.value: 0 all there, 1 not there at all (rig.setGone). */
export function veil(m, head = 1.35) {
  const base = m.onBeforeCompile, key = m.customProgramCacheKey; m.userData.gone ||= { value: 0 };
  m.onBeforeCompile = (s, r) => {
    base.call(m, s, r); s.uniforms.uLensNear = lensNear; s.uniforms.uGone = m.userData.gone;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uLensNear, uGone; varying float vGone;').replace('#include <begin_vertex>', `#include <begin_vertex>\n vGone = max(uGone, uLensNear * (1. - smoothstep(.75, 1.25, distance(cameraPosition, modelMatrix[3].xyz + vec3(0., ${head.toFixed(2)}, 0.)))));`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vGone;').replace('#include <color_fragment>', '#include <color_fragment>\n if (vGone > 0.) { vec2 nc = mod(floor(gl_FragCoord.xy), 4.), nh = floor(nc * .5); if (vGone > fract(nc.x * .5 + nc.y * nc.y * .75) + .25 * fract(nh.x * .5 + nh.y * nh.y * .75) + .03) discard; }');
  };
  m.customProgramCacheKey = () => key.call(m) + '-veil'; return m;
}

/** Unlit bright material for eyes, runes, embers, lightning. */
export function glow(color, opts = {}) {
  return new THREE.MeshBasicMaterial({ color, toneMapped: false, ...opts });
}

const outlineMats = new Map();
/** Near-constant-screen-width ink outline (inverted hull). width is in pixels at 720p. */
export function outlineMaterial(width = 2.2, color = PAL.ink) {
  const key = width + '_' + color;
  if (outlineMats.has(key)) return outlineMats.get(key);
  const m = new THREE.MeshBasicMaterial({ color, side: THREE.BackSide });
  m.onBeforeCompile = (s) => {
    s.uniforms.uW = { value: width / 720 };
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float uW;')
      .replace('#include <project_vertex>', `#include <project_vertex>
        vec3 oN = normal;
        #ifdef USE_INSTANCING
          oN = mat3(instanceMatrix) * oN;
        #endif
        vec4 cN = projectionMatrix * vec4(normalize(normalMatrix * oN), 0.0);
        float oD = clamp(gl_Position.w, 0.0, 26.0);
        gl_Position.xy += normalize(cN.xy + 1e-5) * vec2(projectionMatrix[0][0] / projectionMatrix[1][1], 1.0) * uW * 2.0 * oD;`);
  };
  m.customProgramCacheKey = () => 'ink';
  outlineMats.set(key, m);
  return m;
}

const hulls = new WeakMap();
function smoothHull(geo) {
  if (hulls.has(geo)) return hulls.get(geo);
  let g = new THREE.BufferGeometry();
  g.setAttribute('position', geo.attributes.position.clone());
  if (geo.index) g.setIndex(geo.index.clone());
  g = mergeVertices(g, 1e-3);
  g.computeVertexNormals();
  hulls.set(geo, g);
  return g;
}

/** Returns an outline mesh for `mesh` (InstancedMesh too) without attaching it. */
export function outline(mesh, width = 2.2, color = PAL.ink) {
  const g = smoothHull(mesh.geometry), mat = outlineMaterial(width, color);
  let o;
  if (mesh.isInstancedMesh) {
    o = new THREE.InstancedMesh(g, mat, mesh.count);
    o.instanceMatrix = mesh.instanceMatrix;
    o.frustumCulled = mesh.frustumCulled;
  } else o = new THREE.Mesh(g, mat);
  o.userData.isOutline = true;
  return o;
}
/** Adds an outline as a child of the mesh and returns the mesh. */
export function addOutline(mesh, width, color) { mesh.add(outline(mesh, width, color)); return mesh; }

/** Merge [{geo,color,matrix?}] into one vertex-coloured geometry: one draw call per bone. Use with toon(0xffffff,{vertexColors:true}). */
export function mergeColored(parts) {
  const out = parts.map(({ geo, color, matrix }) => {
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
    if (!g.attributes.normal) g.computeVertexNormals();
    if (matrix) g.applyMatrix4(matrix);
    const c = new THREE.Color(color), n = g.attributes.position.count, a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3);
    g.setAttribute('color', new THREE.BufferAttribute(a, 3));
    return g;
  });
  return mergeGeometries(out, false);
}
/** Shorthand transform matrix: position, euler rotation, scale. */
export function xf(px = 0, py = 0, pz = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) {
  return new THREE.Matrix4().compose(new THREE.Vector3(px, py, pz), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz));
}
/** Standard light rig for test pages. */
export function testLights(scene) {
  scene.add(new THREE.HemisphereLight(0xcfe6ff, 0x5a5048, 1.5));
  const d = new THREE.DirectionalLight(0xfff0d8, 2.6); d.position.set(4, 8, 6); scene.add(d);
  return d;
}
