// Cel-shaded sea: clear shallows over the sand, long swells, lace that follows the shore, the sky lying on the far water.
import * as THREE from 'three';
import { lit } from './terrain.js';
import { air } from '../core/toon.js';
export function createWater(U) {
  const g = new THREE.PlaneGeometry(1800, 1800, 1, 1); g.rotateX(-Math.PI / 2);
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
    transparent: true, uniforms: { ...U, ...air },
    vertexShader: 'varying vec3 vP; varying float vZ; void main(){ vec4 p = modelMatrix * vec4(position, 1.0); vP = p.xyz; vec4 v = viewMatrix * p; vZ = -v.z; gl_Position = projectionMatrix * v; }',
    fragmentShader: `
      precision highp float; varying vec3 vP; varying float vZ; uniform sampler2D uNoise, uField; uniform vec4 uRect, uAir; uniform vec2 uAirK; uniform float uTime, uDay, uGust, uCave; uniform vec3 uSunDir, uSunCol, uFogColor, uSea, uSkyTint; uniform vec2 uFogNF;
      float cut(float x, float e){ return clamp((x - e) / max(fwidth(x) * 1.8, .003) + .5, 0., 1.); }
      void main(){
        vec2 p = vP.xz, w = vec2(p.x * .5 + p.y * .87, p.y * .5 - p.x * .87) * vec2(.32, 1.); vec2 fuv = (p - uRect.xy) * uRect.zw; vec4 f = textureLod(uField, fuv, 0.0); // w: along and across the swell
        vec2 off = max(abs(fuv - .5) - .5, 0.0) / uRect.zw; float d = f.g + length(off); if (d < -3.) discard;
        float t = uTime; vec4 a = texture2D(uNoise, w * .013 + t * vec2(.001, .0042)), b = texture2D(uNoise, w * .046 + t * vec2(-.003, .0075)), e = texture2D(uNoise, p * .11 + t * vec2(.008, -.006));
        float far = smoothstep(50., 300., vZ), deep = d + (b.r - .5) * 4.;
        vec3 c = mix(${lit(0x86dcc4)}, ${lit(0x3fb0ae)}, smoothstep(.3, 4.5, deep)); c = mix(c, ${lit(0x1c8296)}, smoothstep(4., 15., deep + (a.r - .5) * 8.)); c = mix(c, ${lit(0x125f80)}, smoothstep(14., 60., d + (a.g - .5) * 26.));
        float swell = a.r * .45 + b.r * .55; c = mix(c, c * 1.20 + .012, smoothstep(.53, .60, swell) * (1. - far * .5)); c = mix(c, c * .82, smoothstep(.45, .38, swell) * (1. - far * .4));
        // light netting in the shallows
        float web = abs(b.b * .45 + e.b * .55 - .56); c = mix(c, c * 1.28 + vec3(.02, .04, .035), smoothstep(.030, .008, web) * (1. - smoothstep(20., 70., vZ)) * .6 * smoothstep(1., 3., d) * smoothstep(26., 8., d));
        // the wash: a bright rim on the sand, lace dragging out behind it, then the next lines coming in
        float breath = sin(t * .75 + a.g * 9.) * .5 + .5, wob = (b.g - .5) * 2.4 + (e.g - .5) * 1.1, reach = (.55 + breath * 1.1 + wob * .35) * (1. - uCave * .75), lace = cut(.44, e.b + (b.g - .5) * .34 + (e.r - .5) * .16);
        float foam = cut(.20 + breath * .18 * (1. - uCave) + (e.g - .5) * .22, d), wash = 1. - smoothstep(reach * .5, reach + .35, d); foam = max(foam, wash * (.20 + .74 * lace) * (1. - uCave * .72)); foam *= 1. - uCave * .45; foam = max(foam, cut(.085, abs(d - reach)) * .8 * cut(e.g, .44) * (1. - uCave));
        float ph = (d + wob) / 5.4 + t * .13, ln = fract(ph), id = floor(ph), keep = texture2D(uNoise, p * .021 + id * .37).g, wd = mix(.15, .045, smoothstep(1., 17., d)), on = smoothstep(mix(.36, .60, smoothstep(2., 18., d)), mix(.42, .65, smoothstep(2., 18., d)), keep) * (1. - smoothstep(14., 19., d)) * step(.6, d) * (1. - uCave);
        foam = max(foam, on * smoothstep(.0, .025, ln) * (1. - smoothstep(wd * .55, wd * .55 + .025, ln))); foam = max(foam, on * smoothstep(wd * .5, wd * .6, ln) * (1. - smoothstep(wd, wd * 2.6, ln)) * lace * .55);
        float cv = e.g * .55 + b.b * .45 + (lace - .5) * .035 + (texture2D(uNoise, w * .19 + t * vec2(.012, .02)).r - .5) * .16, ce = max(fwidth(cv), .008), caps = smoothstep(.80 - uGust * .035 - ce, .80 - uGust * .035 + ce * 2.5, cv) * smoothstep(14., 30., d) * (1. - far); foam = max(foam, caps * .8); // torn by the wind along the swell, never a flat white patch
        // sky on the water, broken into bands by the swell, and the sun's road
        vec3 v = normalize(cameraPosition - vP), hv = normalize(v + uSunDir); float gl = pow(max(hv.y, 0.), 60.) * .9 + .10 * pow(max(hv.y, 0.), 12.), spark = smoothstep(.58, .60, e.r * .5 + b.g * .5 + gl * .34 - .10);
        float fres = pow(1. - max(v.y, 0.), 4.), tilt = (b.r - .5) * .5 + (a.r - .5) * .4; vec3 sky = mix(uFogColor, uSkyTint, smoothstep(.02, .34, v.y + tilt * .5));
        c = mix(c * uSea, sky, clamp(fres * (.55 + tilt), 0., .75)); c += uSunCol * spark * smoothstep(.1, .55, gl) * .85; vec3 fc = ${lit(0xf2faf4)} * mix(uSea, vec3(1.), .30); c = mix(c, fc, foam * .94);
        float al = mix(.30, .95, smoothstep(.0, 6., d)); al = max(al, max(foam, fres * .8)); al *= smoothstep(-3., -1.2, d);
        float fog = smoothstep(uFogNF.x, uFogNF.y, vZ); c = mix(c, uFogColor, fog); gl_FragColor = vec4(c, al);
        #include <colorspace_fragment>
        gl_FragColor.rgb = mix(gl_FragColor.rgb, uAir.rgb, uAir.a * .7 * (1. - exp(-max(vZ - uAirK.x, 0.) * uAirK.y)) * (1. - fog));
      }` }));
  m.renderOrder = -2; m.frustumCulled = false; m.name = 'sea'; return m;
}
