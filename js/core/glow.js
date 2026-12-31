// Soft light, for a PC on High graphics only (Settings, Soft light): the finished picture is copied, whatever is brighter than its own surroundings is blurred and laid back over it, and a low sun throws its rays past what stands before it.
// The scene itself is drawn exactly as on a phone, straight to the canvas: through a linear target every see-through and glowing thing in the game would come out weaker.
import * as THREE from 'three';
const VS = 'varying vec2 v; void main() { v = uv; gl_Position = vec4(position.xy, 0., 1.); }', V2 = THREE.Vector2;
export function createGlow(renderer) {
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), scene = new THREE.Scene(), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); quad.frustumCulled = false; scene.add(quad);
  const mat = (u, f, o = {}) => new THREE.ShaderMaterial({ uniforms: u, vertexShader: VS, fragmentShader: `varying vec2 v; ${f}`, depthTest: false, depthWrite: false, toneMapped: false, ...o }), T = () => ({ value: null });
  const rt = (w, h) => new THREE.WebGLRenderTarget(Math.max(2, w | 0), Math.max(2, h | 0), { depthBuffer: false, type: THREE.UnsignedByteType }); let W = 0, H = 0, tex = null, R = null;
  const small = mat({ t: T(), px: { value: new V2() } }, 'uniform sampler2D t; uniform vec2 px; void main() { gl_FragColor = .25 * (texture2D(t, v + px * vec2(-1., -1.)) + texture2D(t, v + px * vec2(1., -1.)) + texture2D(t, v + px * vec2(-1., 1.)) + texture2D(t, v + px)); }');
  const blur = mat({ t: T(), d: { value: new V2() } }, 'uniform sampler2D t; uniform vec2 d; void main() { vec4 c = texture2D(t, v) * .1964; c += (texture2D(t, v + d * 1.41) + texture2D(t, v - d * 1.41)) * .2969; c += (texture2D(t, v + d * 3.29) + texture2D(t, v - d * 3.29)) * .0945; c += (texture2D(t, v + d * 5.18) + texture2D(t, v - d * 5.18)) * .0104; gl_FragColor = c; }');
  const key = mat({ t: T(), far: T() }, 'uniform sampler2D t, far; void main() { vec3 c = texture2D(t, v).rgb, b = texture2D(far, v).rgb; float l = max(c.r, max(c.g, c.b)), m = max(b.r, max(b.g, b.b)); gl_FragColor = vec4(c * smoothstep(.10, .42, l - m) * smoothstep(.5, .85, l), 1.); }');
  const rays = mat({ t: T(), sun: { value: new V2() }, a: { value: 1 } }, 'uniform sampler2D t; uniform vec2 sun; uniform float a; void main() { vec2 d = (sun - v) / 40., p = v; float s = 0., w = 1., n = 0.; for (int i = 0; i < 40; i++) { p += d; if (p.x > 0. && p.x < 1. && p.y > 0. && p.y < 1.) { vec3 c = texture2D(t, p).rgb; s += smoothstep(.62, .95, dot(c, vec3(.34, .5, .16))) * w; } n += w; w *= .965; } vec2 e = (v - sun) * vec2(a, 1.); gl_FragColor = vec4(vec3(s / n * exp(-dot(e, e) * .9)), 1.); }');
  const lay = mat({ a: T(), b: T(), c: T(), r: T(), k: { value: 1 }, sunk: { value: 0 }, col: { value: new THREE.Color(1, .86, .6) } }, 'uniform sampler2D a, b, c, r; uniform float k, sunk; uniform vec3 col; void main() { vec3 g = texture2D(a, v).rgb * .5 + texture2D(b, v).rgb * .75 + texture2D(c, v).rgb * .95; float s = texture2D(r, v).r; gl_FragColor = vec4(g * k + col * s * sunk, 1.); }', { transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcColorFactor, blendEquation: THREE.AddEquation });
  const draw = (m, to) => { quad.material = m; renderer.setRenderTarget(to); renderer.render(scene, cam); };
  const soft = (r, a, b, k = 1) => { blur.uniforms.t.value = r.texture; blur.uniforms.d.value.set(k / r.width, 0); draw(blur, a); blur.uniforms.t.value = a.texture; blur.uniforms.d.value.set(0, k / r.height); draw(blur, b); };
  const down = (from, to) => { small.uniforms.t.value = from; small.uniforms.px.value.set(.5 / to.width, .5 / to.height); draw(small, to); };
  function size() { const s = renderer.getDrawingBufferSize(new V2()); if (s.x === W && s.y === H) return; W = s.x; H = s.y; tex?.dispose(); if (R) for (const x of Object.values(R)) x.dispose(); tex = new THREE.FramebufferTexture(W, H); tex.minFilter = tex.magFilter = THREE.LinearFilter; R = {}; for (const [n, d] of [['q', 4], ['q1', 4], ['q2', 4], ['e', 8], ['e1', 8], ['e2', 8], ['s', 16], ['s1', 16], ['s2', 16], ['f', 32], ['f1', 32], ['f2', 32], ['r', 4], ['r1', 4]]) R[n] = rt(W / d, H / d); }
  const at = new THREE.Vector3(), ahead = new THREE.Vector3(); let sky = null, world = null;
  /** Where the sun is in the picture, 0..1 each way, and how strong: nothing at night, under a roof, or with your back to it. */
  function sunIn(G) {
    if (G.world !== world || !sky?.parent) { world = G.world; sky = G.scene.getObjectByName('sky') || null; } const d = sky?.visible && sky.material?.uniforms?.uSun?.value; if (!d || d.y < -.05 || (world?.dark ?? 0) > .7 || world?.inCave) return null;
    const c = G.camera, back = d.dot(c.getWorldDirection(ahead)); if (back <= .15) return null; at.copy(c.position).addScaledVector(d, 60).project(c); const off = Math.max(0, Math.abs(at.x) - 1, Math.abs(at.y) - 1); if (off >= 1) return null;
    return { x: at.x * .5 + .5, y: at.y * .5 + .5, k: .5 * (1 - off) * Math.min(1, (back - .15) * 3) * (1 - .6 * (world?.dark ?? 0)) };
  }
  return { /** k: how much of the glow, 1 out walking. */ draw(G, k = 1) {
    const sun = sunIn(G); size(); const auto = renderer.autoClear; renderer.autoClear = false; renderer.setRenderTarget(null); renderer.copyFramebufferToTexture(tex);
    down(tex, R.q); down(R.q.texture, R.e); down(R.e.texture, R.s); down(R.s.texture, R.f); soft(R.f, R.f1, R.f2, 1.6);
    if (sun) { rays.uniforms.t.value = R.q.texture; rays.uniforms.sun.value.set(sun.x, sun.y); rays.uniforms.a.value = W / H; draw(rays, R.r); soft(R.r, R.r1, R.r); }
    key.uniforms.t.value = R.q.texture; key.uniforms.far.value = R.f2.texture; draw(key, R.q1); soft(R.q1, R.q2, R.q); down(R.q.texture, R.e); soft(R.e, R.e1, R.e2, 1.3); down(R.e2.texture, R.s); soft(R.s, R.s1, R.s2, 1.8);
    const u = lay.uniforms; u.a.value = R.q.texture; u.b.value = R.e2.texture; u.c.value = R.s2.texture; u.r.value = R.r.texture; u.k.value = k * (.7 + .3 * (world?.dark ?? 0)); /* by day a patch of bright sky between two poles is no lamp */ u.sunk.value = sun ? sun.k : 0; draw(lay, null); renderer.autoClear = auto;
  } };
}
