// The sea round the Rime: black, open and quite still, with floes in it, and further out, east and north east, the pack ice that goes on to the edge of the world. One sheet for all of it, and a few floes with an edge that rock.
import * as THREE from 'three';
import { air } from '../core/toon.js';
import { rng } from '../world/util.js';
import { lit } from './terrain.js';
import { offIce, SEA, ANNE } from './layout.js';

export function createWater(G, U) {
  const group = new THREE.Group(); group.name = 'water';
  const mat = new THREE.ShaderMaterial({
    uniforms: { ...air, ...Object.fromEntries(['uNoise', 'uIce', 'uField', 'uRect', 'uTime', 'uDay', 'uNight', 'uGust', 'uFogColor', 'uFogNF', 'uSkyTint', 'uZenith', 'uSunDir', 'uSunCol'].map((k) => [k, U[k]])) },
    vertexShader: 'varying vec3 vP; varying float vZ; void main(){ vec4 p = modelMatrix * vec4(position, 1.); vP = p.xyz; vec4 v = viewMatrix * p; vZ = -v.z; gl_Position = projectionMatrix * v; }',
    fragmentShader: `
      precision highp float; varying vec3 vP; varying float vZ; uniform sampler2D uNoise, uIce, uField; uniform vec4 uRect, uAir; uniform vec2 uAirK, uFogNF; uniform float uTime, uDay, uNight, uGust; uniform vec3 uFogColor, uSkyTint, uZenith, uSunDir, uSunCol;
      void main(){
        vec2 p = vP.xz, uv = (p - uRect.xy) * uRect.zw, off = max(abs(uv - .5) - .5, 0.) / uRect.zw; float vd = length(cameraPosition - vP), in_ = textureLod(uField, clamp(uv, 0., 1.), 0.).g, near = 1. - smoothstep(40., 160., vd); vec3 V = (cameraPosition - vP) / vd; float d = -in_ + length(off);
        vec4 a = texture2D(uNoise, p * .009 + uTime * vec2(.0008, .0004)), b = texture2D(uNoise, p * .041 + uTime * vec2(.004, .0022)), e = texture2D(uNoise, p * .0036);
        vec3 n = normalize(vec3((b.r - .5) * .07 * (.5 + uGust), 1., (b.g - .5) * .07 * (.5 + uGust))), R = reflect(-V, n); R.y = abs(R.y); vec3 sky = mix(mix(uFogColor, uSkyTint, smoothstep(.0, .30, R.y)), uZenith, smoothstep(.25, .85, R.y)); { float az = atan(R.z, R.x) * .15915494; sky += vec3(.10, .75, .50) * smoothstep(.36, .66, texture2D(uNoise, vec2(az * 9. + uTime * .0016, uTime * .0021)).r) * smoothstep(.04, .22, R.y) * smoothstep(.85, .40, R.y) * uNight * .5; }
        float F = .03 + .97 * pow(1. - max(dot(V, n), 0.), 3.6); vec3 c = mix(${lit(0x071220)}, ${lit(0x0d2238)}, smoothstep(.4, .62, a.g) * .8) * (.5 + .6 * uDay); c = mix(c, sky * vec3(.44, .50, .80), F * .80); c += uSunCol * smoothstep(.45, .8, pow(max(dot(R, uSunDir), 0.), 60.) + (b.b - .5) * .4) * .6 * near;
        // floes: plates with a pale top, a bright rim and green under the water round them. Close together at the edge, few further out, and shut fast in the east
        float pack = smoothstep(96., 128., p.x + (e.r - .5) * 90.) * smoothstep(150., 60., p.y + (e.g - .5) * 120.), th = mix(mix(.50, .60, smoothstep(0., 60., d)), .30, pack); vec4 I = texture2D(uIce, p * .030 + .1), I2 = texture2D(uIce, p * .011); float plate = a.r * .5 + b.g * .22 + e.b * .28, k = plate - th, gap = mix(I.r, I2.r, smoothstep(60., 260., vd)); k = min(k * 9., (gap - .10 * (1. - pack * .75)) * 3.); float w = fwidth(k) + .02, on = smoothstep(0., w * 2., k);
        c = mix(c, ${lit(0x2f8f9e)} * (.35 + .65 * uDay), smoothstep(-.45, .0, k) * (1. - on) * .45 * near); vec3 top = mix(${lit(0xc9d9ee)}, ${lit(0xf3f6fc)}, smoothstep(.0, .5, k + (b.r - .5) * .5)); vec3 light = uSunCol * .62 * max(uSunDir.y + .28, 0.) + uSkyTint * .32 + uZenith * .16; top *= min(light, vec3(1.15)); top = mix(top, top * 1.12, smoothstep(.25, .06, k)); c = mix(c, top, on);
        float fog = smoothstep(uFogNF.x, uFogNF.y, vZ); c = mix(c, uFogColor, fog); gl_FragColor = vec4(c, 1.);
        #include <colorspace_fragment>
        gl_FragColor.rgb = mix(gl_FragColor.rgb, uAir.rgb, uAir.a * .6 * (1. - exp(-max(vZ - uAirK.x, 0.) * uAirK.y)) * (1. - fog));
      }` });
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(2400, 2400).rotateX(-Math.PI / 2), mat); sea.position.y = SEA; sea.name = 'sea'; sea.frustumCulled = false; sea.renderOrder = 4; group.add(sea);

  { // floes with an edge, along the southern shore and in the west
    const r = rng(31), N = 46, geo = new THREE.CylinderGeometry(1, 1.06, 1, 7, 1).toNonIndexed(), p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), l = Math.hypot(p.getX(i), p.getZ(i)), k = l < 0.1 ? 0 : 0.8 + 0.28 * Math.sin(a * 2 + 1) + 0.12 * Math.sin(a * 5); p.setX(i, Math.cos(a) * l * k); p.setZ(i, Math.sin(a) * l * k); } geo.computeVertexNormals(); const g = new THREE.InstancedBufferGeometry(); for (const k of ['position', 'normal']) g.setAttribute(k, geo.attributes[k]); const A = [];
    for (let i = 0, t = 0; i < N && t < 4000; t++) { const west = i % 4 === 3, x = west ? -124 - r() ** 1.5 * 40 : -128 + r() * 200, z = west ? -90 + r() * 180 : 99 + r() ** 1.6 * 44, s = 0.8 + r() ** 2 * 3.4; if (offIce(x, z) < s * 1.15 + 0.6 || Math.hypot(x - ANNE.x, (z - ANNE.z) * 2.2) < 13) continue; A.push(x, z, s, r() * 6.28); i++; }
    g.setAttribute('aF', new THREE.InstancedBufferAttribute(new Float32Array(A), 4)); g.instanceCount = A.length / 4;
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { ...air, ...Object.fromEntries(['uTime', 'uDay', 'uFogColor', 'uFogNF', 'uSkyTint', 'uZenith', 'uSunDir', 'uSunCol'].map((k) => [k, U[k]])) },
      vertexShader: 'attribute vec4 aF; varying vec3 vN, vP; varying float vZ, vY; uniform float uTime; void main(){ float c = cos(aF.w), s = sin(aF.w), t = uTime * .5 + aF.w * 9.; vec3 q = vec3(position.x * aF.z, position.y * .62, position.z * aF.z); vY = position.y; q.y += q.x * sin(t) * .022 + q.z * cos(t * .8) * .02 + .02 + sin(t * .7) * .04; q.xz = mat2(c, s, -s, c) * q.xz; vN = vec3(normal.x * c - normal.z * s, normal.y, normal.x * s + normal.z * c); vec4 p = vec4(q + vec3(aF.x, 0., aF.y), 1.); vP = p.xyz; vec4 v = viewMatrix * p; vZ = -v.z; gl_Position = projectionMatrix * v; }',
      fragmentShader: `varying vec3 vN, vP; varying float vZ, vY; uniform vec3 uFogColor, uSkyTint, uZenith, uSunDir, uSunCol; uniform vec4 uAir; uniform vec2 uAirK, uFogNF; void main(){ vec3 n = normalize(vN); vec3 base = mix(${lit(0x6fc0d6)}, ${lit(0xf2f6fc)}, smoothstep(.2, .5, vY)); vec3 light = uSunCol * .62 * smoothstep(-.1, .7, dot(n, uSunDir)) + uSkyTint * .34 + uZenith * .18; vec3 c = base * min(light, vec3(1.15)); float fog = smoothstep(uFogNF.x, uFogNF.y, vZ); c = mix(c, uFogColor, fog); gl_FragColor = vec4(c, 1.);
        #include <colorspace_fragment>
        gl_FragColor.rgb = mix(gl_FragColor.rgb, uAir.rgb, uAir.a * .6 * (1. - exp(-max(vZ - uAirK.x, 0.) * uAirK.y)) * (1. - fog)); }` })); m.frustumCulled = false; m.name = 'floes'; group.add(m);
  }
  return { group };
}
