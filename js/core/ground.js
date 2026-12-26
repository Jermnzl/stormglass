// Where people and creatures meet the ground: the height of whatever can be stood on, the way it tilts, and one soft dark
// ellipse under everybody's feet. The sun's own shadow starts a hand's width away from the boots, so without this they float.
// The ellipses share one quad and one material and go out in a single instanced draw call, whatever the quality setting.
import * as THREE from 'three';

const spot = new THREE.Vector3(), clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
/** Height of the surface you would stand on at (x, z), felt from height y: the jetty, never the sea bed under it.
 *  strict: NaN where nobody could stand (inside a wall or a boulder), instead of the ground beside it. */
export function floorAt(world, x, z, y, strict = false) { spot.set(x, y + 0.25, z); const g = world.resolve(spot, 0.02, -1).ground; return strict && Math.abs(spot.x - x) + Math.abs(spot.z - z) > 0.004 ? NaN : g; }

const LIP = 0.17;                                             // solid things still carry you this far beyond their drawn edge
/** How the ground leans under a body turned to `yaw`. Fills out.across and out.along (rise over the half width rx and half length rz), and
 *  out.edge: how far out the ground goes on, as a share of the half size, right left front back; 2 = no end in sight. A step or a wall is not a slope. */
export function lieOf(world, x, z, y, yaw, rx, rz, out) {
  const s = Math.sin(yaw), c = Math.cos(yaw), e = out.edge, h = out.rise;
  for (let i = 0; i < 4; i++) {
    const k = i & 1 ? -1 : 1, r = i < 2 ? rx : rz, ux = (i < 2 ? c : s) * k, uz = (i < 2 ? -s : c) * k, far = r + LIP, d = floorAt(world, x + ux * far, z + uz * far, y) - y; let even = Math.abs(d) < 0.03;
    if (!even && Math.abs(d) < 0.1 + far * 0.8) even = Math.abs(floorAt(world, x + ux * far * 0.5, z + uz * far * 0.5, y) - y - d * 0.5) < 0.025 + Math.abs(d) * 0.2;
    e[i] = 2; h[i] = even ? d * r / far : NaN; if (even || d > 0) continue;
    e[i] = 0.35; for (let q = 0.8; q > 0.2; q -= 0.2) if (floorAt(world, x + ux * (r * q + LIP), z + uz * (r * q + LIP), y) - y > -0.05 - r * q * 0.5) { e[i] = q + 0.15; break; }
  }
  const lean = (a, b) => (a === a ? (b === b ? (a - b) / 2 : a) : b === b ? -b : 0);          // one side missing: carry the other one through
  out.across = lean(h[0], h[1]); out.along = lean(h[2], h[3]); return out;
}
export const lie = () => ({ across: 0, along: 0, edge: [2, 2, 2, 2], rise: [0, 0, 0, 0] });

// Half width, half length and centre (forward) of the dark patch, and how firmly it presses. Read off each body at rest; people are worked out from their height.
const FEET = {
  drumlin: [0.27, 0.36, -0.05], gorrumble: [0.8, 0.98, -0.06], tollkin: [0.35, 0.31, 0.03], knellhulk: [1.02, 0.86, 0], stokit: [0.29, 0.33, -0.04], hearthgar: [0.78, 0.62, 0], gullrag: [0.42, 0.28, -0.08, 0.75], sulkie: [0.42, 0.43, -0.1],
  gorselope: [0.27, 0.44, -0.03], cairnling: [0.37, 0.31, 0], fulgrub: [0.27, 0.5, -0.13], anchorite: [0.98, 0.8, -0.1], nettlewick: [0.29, 0.25, 0, 0.7], halcyr: [1.9, 2.2, -0.3, 0.7],
  brambleryx: [0.38, 0.8, -0.05], cairnwright: [0.95, 0.5, 0], shrinewing: [0.5, 0.35, 0, 0.7], hullwarden: [1.25, 1, 0.1], sluicetoad: [0.9, 0.75, 0], sedgeotter: [0.22, 0.28, 0], wickerwhelm: [0.7, 1.25, 0.1], peatwyrm: [0.8, 1.6, -0.1],
};
const print = (rig) => {
  const f = FEET[rig.id]; if (f) return f; const h = rig.height || 1.6, r = rig.radius || 0.3;
  if (!rig.d) return [r * 1.1, r * 1.1, 0]; const w = Math.min(Math.max(r * 1.3, h * 0.25), h * 0.29); return [w, w * 0.9, 0.02];
};

const MAX = 32, STRIDE = 14, FAR = 58;
export function createGround(G) {
  const buf = new Float32Array(MAX * STRIDE), ib = new THREE.InstancedInterleavedBuffer(buf, STRIDE, 1).setUsage(THREE.DynamicDrawUsage), geo = new THREE.InstancedBufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, -1, -1, 0, 1, 1, 0, 1, 1, 0, -1], 3)); geo.setIndex([0, 1, 2, 0, 2, 3]);
  [['aAt', 4], ['aRight', 3], ['aFront', 3], ['aEdge', 4]].reduce((o, [name, n]) => { geo.setAttribute(name, new THREE.InterleavedBufferAttribute(ib, n, o)); return o + n; }, 0); geo.instanceCount = 0;
  const U = { uFog: { value: new THREE.Vector2(50, 600) }, uTint: { value: new THREE.Color(0.13, 0.17, 0.3) } };
  const mat = new THREE.ShaderMaterial({
    uniforms: U, transparent: true, depthWrite: false, toneMapped: false,
    // the picture times a cool grey: it darkens bright sand and midnight cobbles by the same share, so it reads by day and by night
    blending: THREE.CustomBlending, blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcColorFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
    vertexShader: `
      attribute vec4 aAt; attribute vec3 aRight, aFront; attribute vec4 aEdge; varying vec2 vP; varying vec4 vEdge; varying float vK, vD;
      void main() {
        vP = position.xz; vEdge = aEdge; vK = aAt.w; vec4 w = vec4(aAt.xyz + aRight * vP.x + aFront * vP.y, 1.0), v = viewMatrix * w;
        // win against the ground by three centimetres of height, measured along the line of sight: nothing shifts on screen and nothing flickers
        float d = length(v.xyz), s = max(abs(dot(normalize(cameraPosition - w.xyz), normalize(cross(aFront, aRight)))), 0.07); v.xyz *= 1.0 - min(0.032 / (s * d), 0.4);
        vD = -v.z; gl_Position = projectionMatrix * v;
      }`,
    fragmentShader: `
      uniform vec2 uFog; uniform vec3 uTint; varying vec2 vP; varying vec4 vEdge; varying float vK, vD;
      void main() {
        float r = dot(vP, vP); if (r > 1.0) discard; float q = 1.0 - r;
        vec4 e = vec2(vP.x, vP.y).xxyy * vec4(1.0, -1.0, 1.0, -1.0); e = 1.0 - smoothstep(vEdge - 0.22, vEdge, e);          // stop where the ground does
        float a = vK * q * (0.55 + 0.45 * q) * e.x * e.y * e.z * e.w * (1.0 - smoothstep(uFog.x, uFog.y, vD)) * (1.0 - smoothstep(${(FAR * 0.7).toFixed(1)}, ${FAR.toFixed(1)}, vD));
        gl_FragColor = vec4(mix(vec3(1.0), uTint, a), 1.0);
      }`,
  });
  const mesh = new THREE.Mesh(geo, mat); mesh.name = 'contact'; mesh.frustumCulled = false; mesh.matrixAutoUpdate = false; mesh.renderOrder = -3;   // before the sea, which then covers what lies under water
  G.scene.add(mesh);

  let known = new WeakMap(), n = 0;
  function add(rig, stretch = 0) {
    if (rig?.shadow === false) return; const root = rig?.root; if (!root?.visible || !root.parent || n >= MAX) return; const p = root.position, yaw = root.rotation.y, size = root.scale.x, cam = G.camera.position;
    if ((p.x - cam.x) ** 2 + (p.z - cam.z) ** 2 > FAR * FAR || size < 0.05) return;
    let m = known.get(rig); if (!m) known.set(rig, m = { feet: print(rig), x: 1e9, y: 0, z: 0, yaw: 0, g: 0, up: 0, side: 0, lie: lie() }); const [w, l, mid, press = 1] = m.feet, s = Math.sin(yaw), c = Math.cos(yaw), x = p.x + s * mid * size, z = p.z + c * mid * size;
    // somebody standing still is measured once
    if ((x - m.x) ** 2 + (z - m.z) ** 2 > 9e-4 || Math.abs(p.y - m.y) > 0.02 || Math.abs(yaw - m.yaw) > 0.1) {
      m.x = x; m.y = p.y; m.z = z; m.yaw = yaw; m.g = floorAt(G.world, x, z, p.y); lieOf(G.world, x, z, m.g, yaw, w * size, l * size, m.lie); m.up = Math.atan(m.lie.along / (l * size)); m.side = Math.atan(m.lie.across / (w * size));
    }
    if (m.g < -0.3) return;                                                                      // out over deep water there is nothing to stand on
    const hop = rig.d ? 0 : (rig.bones?.body?.position.y || 0) * size, up = Math.max(0, p.y - m.g + hop), k = press * strength / (1 + up * 0.75) * (1 - clamp((up - 9) / 9)) * (1 - 0.25 * stretch); if (k < 0.01) return;
    const wide = 1 + Math.min(0.9, up * 0.14), long = wide * (1 + 0.35 * stretch), rx = w * size * wide, rz = l * size * long, e = m.lie.edge, o = n++ * STRIDE;
    buf[o] = x; buf[o + 1] = m.g + 0.012; buf[o + 2] = z; buf[o + 3] = k;
    buf[o + 4] = c * rx; buf[o + 5] = m.lie.across * wide; buf[o + 6] = -s * rx; buf[o + 7] = s * rz; buf[o + 8] = m.lie.along * long; buf[o + 9] = c * rz; for (let i = 0; i < 4; i++) buf[o + 10 + i] = e[i];
  }
  let strength = 0.5;
  return {
    mesh, get count() { return n; }, floorAt: (x, z, y, strict) => floorAt(G.world, x, z, y, strict),
    /** What was last felt under somebody: { g: height, up: slope ahead, side: slope to the right (radians) }, or undefined. */
    under: (rig) => known.get(rig),
    /** Once a frame, after everybody has moved. */
    update() {
      n = 0; const fog = G.scene.fog, v = G.player?.vel; if (fog) U.uFog.value.set(fog.near, fog.far);
      strength = (G.quality === 'low' ? 0.66 : 0.45) + (G.quality === 'low' ? 0.08 : 0.16) * (G.world.dark || 0);   // the sun's own shadow does most of the work by day; without it, press harder
      add(G.player?.human, G.battles?.active || !v ? 0 : clamp((Math.hypot(v.x, v.z) - 1) / 4.6));
      if (G.props) for (const q of G.props.live.values()) if (q.actor) add(q.actor);
      if (G.battles?.active) { const m = G.battles.models; add(m.mine); add(m.foe); } else if (G.wilds) for (const q of G.wilds.list) add(q.model);
      geo.instanceCount = n; if (n) ib.needsUpdate = true;
    },
    /** A new land lies under everybody's feet. */
    forget() { known = new WeakMap(); n = geo.instanceCount = 0; },
    dispose() { mesh.removeFromParent(); geo.dispose(); mat.dispose(); },
  };
}
