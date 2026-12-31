// HumanRig: the shared omen Rig with a human skeleton, held/looping clips, cloth and hair springs, face and glider hooks.
// Limbs: every arm bone rests turned along the limb (its own -y runs down the arm, +z faces forward), so an elbow is one clean hinge about x,
// the forearm twists about its own y, and fingers fold about z. Hands can also be asked to rest on a spot of the body (this.hold) and feet to stay planted.
import * as THREE from 'three';
import { Rig, wave, ramp01, bump } from '../creatures/rig.js';
import { V, sm, lerp, Sculpt, at } from './kit.js';
import { Face } from './face.js';
import { PAL } from '../core/toon.js';
import { manners } from './manners.js';
import { layBoard, riding } from './slipboard.js';
import { layHook, hooking, hookHeight } from './hook.js';
import { layKite, trimKite, kiting } from './kite.js';
import { evening } from './manners3.js';
import { stillness } from './manners4.js';
import { winter } from './manners5.js';
import { leaving } from './manners6.js';
import { layHelm, diving, wading } from './deep.js';
import { layLight } from './helms.js';
import { deepening } from './manners7.js';
import { layBlades, laySledge, skating, BLADE } from './skates.js';
import { layIron, hanging, IRON } from './iron.js';
import { minting } from './manners8.js';
import { mounting, SADDLED } from './saddle.js';

const LR = ['L', 'R'], SIDE = { L: 1, R: -1 };
const PI2 = Math.PI * 2, S = Math.sin, C = Math.cos, pos = (x) => Math.max(0, x), clamp = (x, a, b) => Math.min(b, Math.max(a, x));
// Clips the base Rig would end or restart: loops cycle on their own clock, holds keep their last pose until the next play().
const MYLOOP = new Set(['fall', 'glide', 'talk', 'sit', 'ride', 'rideair', 'rideglide', 'hook', 'kite', 'sleep', 'sleeplean', 'sleepsit', 'cell', 'chair', 'statue', 'skate', 'sledge', 'sledgeair', 'saddle', 'saddleair', 'pedal', 'bars', 'swim']), BASELOOP = new Set(['idle', 'walk', 'run']), GAIT = new Set(['walk', 'run']);
const HOLD = { jump: 0.42, defeat: 1.3 };
const FLOW = { idle: 0.05, walk: 0.24, run: 0.8, jump: 0.1, fall: 0.15, glide: 1.05, talk: 0.05, command: 0.35, cheer: 0.1, victory: 0.12, defeat: 0.03, ring: 0.06, sit: 0.03, ride: 0.55, rideair: 0.5, rideglide: 0.95, hook: 0.6, kite: 0.9, drift: 0.35, surf: 0.4, swim: 0.4, saddle: 0.1, saddleair: 0.6 };
const LIFT = { jump: -0.25, fall: 1, cheer: 0.12, victory: 0.1, rideair: 0.35, sledgeair: 0.3 };
// how firmly feet are planted: 1 = lowest point touches the floor, 0 = only pushed up out of it, null = airborne
const PLANT = { idle: 1, walk: 0, run: 0, talk: 1, command: 1, ring: 1, defeat: 1, cheer: 0, victory: 0, sit: 0, sleepsit: 0, cell: 0, chair: 0, jump: null, fall: null, glide: null, drift: null, surf: null, swim: null, pedal: 0, bars: 0, chandelier: 0, piano: 0 };
const MOOD = { command: 'fierce', cheer: 'joy', victory: 'joy', defeat: 'pain', jump: 'effort', ring: 'neutral', rideair: 'joy', saddleair: 'joy', laugh: 'laugh', hook: 'joy', kite: 'joy', surf: 'joy', drop: 'shock', hanky: 'sad', yawn: 'asleep', sleep: 'asleep', sleeplean: 'asleep', sleepsit: 'asleep', statue: 'asleep', bars: 'asleep', cling: 'effort', haul: 'effort' };
/** On a slipboard these clips give way to riding ones, so whoever steers can go on asking for idle, run, jump, fall and glide. */
const BOARDED = { idle: 'ride', walk: 'ride', run: 'ride', jump: 'rideair', fall: 'rideair', glide: 'rideglide' };
/** Hanging from a wire there is only one pose. */
const HOOKED = { idle: 'hook', walk: 'hook', run: 'hook', jump: 'hook', fall: 'hook', glide: 'hook' };
/** Nor under a storm kite. */
const FLOWN = { idle: 'kite', walk: 'kite', run: 'kite', jump: 'kite', fall: 'kite', glide: 'kite' };
/** On blades there is no walking; on a sledge there is only sitting: see skates.js. */
const WET = { jump: 'drift', fall: 'drift', glide: 'drift' }, SKATED = { idle: 'skate', walk: 'skate', run: 'skate' }, SLEDGED = { idle: 'sledge', walk: 'sledge', run: 'sledge', jump: 'sledgeair', fall: 'sledgeair', glide: 'sledgeair' };
/** Something else than the feet carries them: no planting of soles, no leaning about the root. */
const CARRIED = (n) => n.startsWith('ride') || n.startsWith('sledge') || n.startsWith('saddle') || n === 'hook' || n === 'kite' || n === 'skate';
// how quickly the pose on screen gives way to a new clip (per second), and how much of the old movement carries on into it
const GIVE = { idle: 10.5, talk: 9, walk: 14, run: 15, jump: 24, fall: 10, glide: 11, command: 17, cheer: 13, victory: 15, defeat: 9, ring: 11, sit: 8, ride: 9, rideair: 9, rideglide: 10, hook: 22, kite: 13, drift: 8, surf: 9, swim: 6, bars: 4, pedal: 8, yawn: 6, sleep: 4, sleeplean: 5, sleepsit: 5, cell: 5, chair: 6, skate: 9, sledge: 9, sledgeair: 10, saddle: 10, saddleair: 12 }, CARRY = { idle: 0.5, talk: 0.3, glide: 0.3 };

// ---------------------------------------------------------------- limb maths (no allocations: scratch objects only)
const X1 = V(1, 0, 0), Y1 = V(0, 1, 0), _x = V(), _y = V(), _z = V(), _m = new THREE.Matrix4(), Q = () => new THREE.Quaternion();
/** Turn a bone so its own -y points along `dir` and its front (+z) toward `face`. */
const aim = (out, dir, face) => { _y.copy(dir).negate().normalize(); _z.copy(face).addScaledVector(_y, -face.dot(_y)).normalize(); _x.crossVectors(_y, _z); return out.setFromRotationMatrix(_m.makeBasis(_x, _y, _z)); };
/** Two bones (lengths a, b) from `from` to `to`, joint pushed toward `pole`. Writes the first bone's direction and which way the joint sticks out; returns the bend.
 *  give: share of the length over which it straightens gently instead of snapping when the spot is just out of reach. keep: last side of the joint, for when the pole says nothing. */
const _d = V();
function twoBone(from, to, a, b, pole, dir, out, give = 0, keep = null) {
  _d.subVectors(to, from); const far = (a + b) * 0.9985, near = far * (1 - give); let L = Math.max(_d.length(), Math.abs(a - b) + 0.03); if (L > near) L = give ? far - (far - near) * Math.exp((near - L) / (far - near)) : far; _d.normalize(); out.copy(pole).addScaledVector(_d, -pole.dot(_d));
  if (keep) { const p = out.length(); if (p < 0.5) out.addScaledVector(keep, 0.5 - p); out.addScaledVector(_d, -out.dot(_d)).normalize(); keep.copy(out); } else out.normalize();
  const c = clamp((a * a + L * L - b * b) / (2 * a * L), -1, 1); dir.copy(_d).multiplyScalar(c).addScaledVector(out, Math.sqrt(1 - c * c)); return Math.PI - Math.acos(clamp((a * a + b * b - L * L) / (2 * a * b), -1, 1));
}
/** A rotation as axis times angle, and back. */
const toVec = (q, out) => { const m = Math.hypot(q.x, q.y, q.z); return m < 1e-7 ? out.set(0, 0, 0) : out.set(q.x, q.y, q.z).multiplyScalar((q.w < 0 ? -2 : 2) * Math.atan2(m, Math.abs(q.w)) / m); };
const toQuat = (v, out) => { const a = v.length(); if (a < 1e-7) return out.identity(); const k = S(a / 2) / a; return out.set(v.x * k, v.y * k, v.z * k, C(a / 2)); };
/** Carry a point (in the bone's own frame) and the bone's facing up to the `body` bone. */
const carry = (b, top, p, q) => { q.identity(); for (let o = b; o !== top; o = o.parent) { p.multiply(o.scale).applyQuaternion(o.quaternion).add(o.position); q.premultiply(o.quaternion); } return p; };

export function dims(o) {
  const H = o.H, hd = o.hd, chin = H - hd, hipY = o.hipY ?? H * 0.505;
  return { H, hd, chin, hipY, neckY: chin - (o.neck ?? 0.055), shY: chin - (o.sh ?? 0.1), shX: o.shX ?? 0.15, waistY: lerp(hipY, chin, o.waist ?? 0.33), chestY: lerp(hipY, chin, 0.62), up: o.up ?? H * 0.152, fo: o.fo ?? H * 0.14, hipX: o.hipX ?? 0.078, kneeY: hipY * 0.53 + 0.02, ankY: o.ankY ?? 0.085, headZ: o.headZ ?? 0.012, hand: o.hand ?? 1, arm: o.arm ?? 30, lean: o.lean ?? 0 };
}

export class HumanRig extends Rig {
  constructor(id, d, style, quality) {
    super({ id, height: d.H, radius: 0.34, durs: { idle: 3.2, walk: 0.86, run: 0.63 * Math.min(1, Math.sqrt(d.H / 1.6)) /* short legs go round faster */, jump: Infinity, fall: Infinity, glide: Infinity, talk: Infinity, sit: Infinity, ride: Infinity, rideair: Infinity, rideglide: Infinity, hook: Infinity, kite: Infinity, drift: Infinity, surf: Infinity, swim: Infinity, pedal: Infinity, bars: Infinity, sleep: Infinity, sleeplean: Infinity, sleepsit: Infinity, cell: Infinity, chair: Infinity, statue: Infinity, skate: Infinity, sledge: Infinity, sledgeair: Infinity, defeat: Infinity, victory: Infinity, command: 1.0, cheer: 1.5, ring: 1.9 } });
    Object.assign(this, { d, style, quality, abs: {}, tilt: { body: 0 }, chains: [], flow: 0, lift: 0, turn: 0, blow: 0 /* wind across the body: leans hair and cloth, never the feet */, lastYaw: null, plant: 1, air: 0, cloakOn: false, cloakK: 0, boardOn: false, boardK: 0, skateOn: false, skateK: 0, sledgeOn: false, sledgeK: 0, kiteOn: false, kiteK: 0, hookOn: false, hookK: 0, hookSpeed: null /* metres a second along the wire; null: worked out from how the root moves */, hookY: hookHeight(d) /* how far the wire runs above the root of somebody hanging from it */, awake: 1 /* 0: asleep, no small habits, no looking about */, slack: 0 /* knees giving way */, lean: 0 /* on a board: -1 leaning right .. 1 left, the way the turn goes */, asked: 'idle', look: V(), lookW: 0, lookTarget: null, hop: 0, gait: '', gaitT: 9, bank: 0, surge: 0, squash: 0, squashV: 0, step: 0, thud: 0, thudV: 0, cut: false, cutNow: false, fresh: false, lead: 'L', running: 0, give: 12, was: 'idle', wasDt: 1 / 60, after: [] /* fn(clip, dt): things that follow the finished pose, such as what a hand holds */ });
    /** Hands asked to rest somewhere: w how much, on which bone, where in the bind pose, and which way elbow, fingers and thumb point. L2 and R2 go on top: a gesture made from the resting pose. */
    this.hold = {}; for (const q of ['L', 'R', 'L2', 'R2']) this.hold[q] = { w: 0, on: 'hips', at: V(), elbow: V(), fingers: V(), thumb: V(), side: V(), palm: 0.06, out: 0.016, self: false };
    this.abs.body = V(); const A = d.arm * Math.PI / 180, c30 = C(A), s30 = S(A);
    this.joint('hips', 'body', 0, d.hipY + 0.03, 0); this.joint('spine', 'hips', 0, d.waistY, 0); this.joint('chest', 'spine', 0, d.chestY, -0.005);
    this.joint('neck', 'chest', 0, d.neckY - 0.01, -0.012 + d.headZ * 0.5); this.joint('head', 'neck', 0, d.chin + 0.02, d.headZ - 0.01); this.joint('mane', 'head', 0, d.chin + 0.5 * d.hd, d.headZ);
    for (const [q, s] of [['L', 1], ['R', -1]]) {
      const a = V(s * d.shX, d.shY, -0.008), e = V(a.x + s * s30 * d.up, a.y - c30 * d.up, a.z), h = V(e.x + s * s30 * d.fo, e.y - c30 * d.fo, a.z), T = s * A;
      this.joint('sh' + q, 'chest', s * 0.035, d.shY + 0.015, -0.01); this.joint('arm' + q, 'sh' + q, a.x, a.y, a.z, T); this.joint('fore' + q, 'arm' + q, e.x, e.y, e.z, T); this.joint('hand' + q, 'fore' + q, h.x, h.y, h.z, T); this.joint('elb' + q, 'arm' + q, e.x, e.y, e.z, T);
      const k = V(h.x + s * s30 * 0.074 * d.hand, h.y - c30 * 0.074 * d.hand, h.z); this.joint('curl' + q, 'hand' + q, k.x, k.y, k.z, T); this.joint('point' + q, 'hand' + q, k.x, k.y, k.z, T); const m = V(k.x + s * s30 * 0.031 * d.hand, k.y - c30 * 0.031 * d.hand, k.z); for (const n of ['curl', 'point']) this.joint(n + q + '2', n + q, m.x, m.y, m.z, T); const t = V(-s * 0.006, -0.012, 0.028).multiplyScalar(d.hand); this.joint('thumb' + q, 'hand' + q, h.x + t.x * c30 - t.y * -s * s30, h.y + t.y * c30 + t.x * s * s30, h.z + t.z, T);
      this.joint('leg' + q, 'hips', s * d.hipX, d.hipY, 0); this.joint('shin' + q, 'leg' + q, s * d.hipX * 1.02, d.kneeY, 0.004); this.joint('foot' + q, 'shin' + q, s * d.hipX * 1.04, d.ankY, -0.008);
      this.anchor('hand' + q, 'hand' + q, 0, -0.08, 0.01);
    }
    this.joint('coat', 'hips', 0, d.waistY - 0.02, 0);
    this.anchor('mouth', 'head', 0, d.hd * 0.1, d.hd * 0.42); this.anchor('chest', 'chest', 0, 0.06, 0.14); this.anchor('head', 'head', 0, d.hd * 1.05, 0); this.anchor('feet', 'body', 0, 0.02, 0);
    const soft = (n, move = false) => ({ b: this.bones[n], q: Q(), p: Q(), off: V(), vel: V(), at: V(), slip: V(), run: V(), move, seen: false });
    this.trunk = ['body', 'hips', 'spine', 'chest', 'neck', 'head', 'legL', 'legR', 'shinL', 'shinR', 'footL', 'footR'].map((n) => soft(n, n === 'hips' || n === 'body')); this.limbs = LR.flatMap((q) => ['sh', 'arm', 'fore', 'hand', 'curl', 'point', 'thumb'].map((n) => soft(n + q)));
    if (style.kind === 'mend') this.mend = buildMend(this);
    clips(this); this.tick((t, dt) => this._secondary(t, dt));
    this.root.setCloak = (v) => this.setCloak(v); this.root.setBoard = (v) => this.setBoard(v); this.root.userData.human = this;
  }
  /** Bone at an absolute (bind pose) position. tilt: how far it rests turned about z, so a limb bone lies along its limb. */
  joint(name, parent, x, y, z, tilt = 0) {
    const p = this.abs[parent], t = this.tilt[parent] || 0, dx = x - p.x, dy = y - p.y, c = C(t), s = S(t); this.abs[name] = V(x, y, z); this.tilt[name] = tilt;
    return this.bone(name, parent, dx * c + dy * s, dy * c - dx * s, z - p.z, 0, 0, tilt - t);
  }
  /** Springy chain (hair tail, scarf, coat tail). pts absolute. o: { amt, lift, sway, ph, stiff, up } */
  chain(name, parent, pts, o = {}) {
    let p = parent; const names = pts.map((q, i) => { const n = name + i; this.joint(n, p, ...q); p = n; return n; });
    this.chains.push({ names, amt: 1, lift: 1, sway: 1, ph: Math.random() * 6, drag: 0, side: 0, ...o }); return names;
  }
  setCloak(on) { this.cloakOn = !!on; if (on && !this.cloak) { for (const [b, r] of this.rest) { b.position.copy(r.p); b.rotation.copy(r.r); b.scale.copy(r.s); } this.cloak = buildCloak(this); } } // sewn on in the bind pose
  /** Something made the first time it is asked for: built in the bind pose, and without a shadow for whoever has none. */
  _late(make) { for (const [b, r] of this.rest) { b.position.copy(r.p); b.rotation.copy(r.r); b.scale.copy(r.s); } const g = make(this); if (this.shadow === false) this.setShadow?.(false); return g; }
  /** Hang from a wire by both hands, or let go. The wire runs rig.hookY above the root; the body swings under it by itself: see hook.js. setHook(true, speed) may be called every frame. */
  setHook(on, speed) {
    if (speed !== undefined) this.hookSpeed = speed; on = !!on; if (on === this.hookOn) return; this.hookOn = on; if (!on) this.hookSpeed = null; if (on && !this.hook) this.hook = this._late(layHook);
    if (on ? HOOKED[this.cur.name] : this.cur.name === 'hook') this.play(this.asked);
  }
  /** Up under the storm kite, or down and the kite folded away: see kite.js. */
  setKite(on) {
    on = !!on; if (on === this.kiteOn) return; this.kiteOn = on; if (on && !this.kite) this.kite = this._late(layKite);
    if (on ? FLOWN[this.cur.name] || this.cur.name === 'hook' : this.cur.name === 'kite') this.play(this.asked);
  }
  /** A helmet on, or off: the hero's and Juno's of storm glass (deep.js), for everybody else the one that is theirs (helms.js). */
  setHelm(on) { on = !!on; if (on === !!this.helmOn) return; this.helmOn = on; if (on && !this.helm) this.helm = this._late(this.id === 'hero' || this.id === 'juno' ? layHelm : layLight); this.helm.setOn(on); this.setDeep(on); }
  /** How a body moves in water: see deep.js. By itself with the helmet. */
  setDeep(on) { this.deepOn = !!on; }
  /** The chain over the shoulder, on top of whatever else is done; to: the point in the world it comes from. See manners7.js. */
  setChain(on, to) { this.chainOn = !!on; if (to) (this.chainTo ||= V()).copy(to); }
  /** Iron boots, and which way things fall: see iron.js. */
  setBoots(on) { this.bootsOn = !!on; if (on && !this.iron) this.iron = this._late(layIron); this.iron?.setOn(this.bootsOn); }
  setDown(v) { this.fall = v ? (this.fall || V()).copy(v) : null; }
  /** Blades under the boots, or off again; a sledge to sit on, or off it: see skates.js for what the engine may tell them. */
  setSkates(on) {
    on = !!on; if (on === this.skateOn) return; this.skateOn = on; this.lean = on ? null : 0; if (on && !this.skates) this.skates = this._late(layBlades);
    if (on ? SKATED[this.cur.name] : this.cur.name === 'skate') this.play(this.asked);
  }
  setSledge(on) {
    on = !!on; if (on === this.sledgeOn) return; this.sledgeOn = on; if (on && !this.sledge) this.sledge = this._late(laySledge);
    if (on ? SLEDGED[this.cur.name] || this.cur.name === 'skate' : this.cur.name.startsWith('sledge')) this.play(this.asked);
  }
  /** Step on to a slipboard, or off it. Riding poses follow by themselves: see slipboard.js. */
  /** On the back of an omen: see saddle.js. null: off again. */
  setMount(m) { const on = !!m, c = this.cur.name; if (on) Object.assign(this.seat, m); if (on === !!this.mountOn) return; this.mountOn = on; if (on ? SADDLED[c] : c.startsWith('saddle')) this.play(this.asked || 'idle'); }
  setBoard(on) {
    on = !!on; if (on === this.boardOn) return; this.boardOn = on; if (on && !this.board) { for (const [b, r] of this.rest) { b.position.copy(r.p); b.rotation.copy(r.r); b.scale.copy(r.s); } this.board = layBoard(this); } // sewn on in the bind pose
    if (on ? BOARDED[this.cur.name] : this.cur.name.startsWith('ride')) this.play(this.asked);
  }
  /** Face override until cleared: neutral happy joy angry fierce sad shock smug pain asleep effort | null */
  setExpression(name) { if (this.face) this.face.expr = name || null; }
  /** 0: all there; 1: not there; in between they thin away in an even weave (js/core/toon.js, veil). Nobody comes or goes from one picture to the next. */
  setGone(k) { if (k === (this.goneK || 0)) return; this.goneK = k; for (const m of this.mats) if (m.userData.gone) m.userData.gone.value = k; if (k > 0.3 && !this.shed) { this.shed = []; this.root.traverse((o) => { if (o.isMesh && o.visible && !this.mats.includes(o.material)) { this.shed.push(o); o.visible = false; } }); } else if (k <= 0.3 && this.shed) { for (const o of this.shed) o.visible = true; this.shed = null; } }
  /** Turn the head toward a world point (Vector3) or null to relax. */
  lookAt(v) { this.lookTarget = v ? (this.lookTarget || V()).copy(v) : null; }
  play(name, opts = {}) {
    if (!this.anims[name]) name = 'idle'; if (BOARDED[name]) this.asked = name; if (this.mountOn) name = SADDLED[name] || name; else if (this.kiteOn) name = FLOWN[name] || name; else if (this.hookOn) name = HOOKED[name] || name; else if (this.sledgeOn) name = SLEDGED[name] || name; else if (this.boardOn) name = BOARDED[name] || name; else if (this.skateOn) name = SKATED[name] || name; else if (this.helmOn) name = WET[name] || name;
    const c = this.cur;
    if (c.name === name && !opts.restart && (MYLOOP.has(name) || BASELOOP.has(name) || HOLD[name] || !c.over)) { if (opts.speed) c.speed = opts.speed; return c.promise || Promise.resolve(); }
    if (name === 'ring' && !this.bell) this.bell = buildBell(this);
    const was = c.name, k = (c.t / (this.durs[was] || 1)) % 1, p = super.play(name, opts);
    if (this.cur !== c) { // no cross-fade: _ease() carries the pose on screen into the new clip
      this.past.length = 0; this.cur.w = 1; this.cut = true; this.was = was; this.fresh = was !== 'talk' && was !== 'idle'; this.give = (this.style.slow || 1) * ((was === 'sit' || was === 'defeat' || was === 'swim') && !GAIT.has(name) ? 4.4 : GIVE[name] ?? 12); // getting up off the ground takes a moment
      if (name === 'jump') { this.running = was === 'run' ? 1 : 0; this.lead = GAIT.has(was) && k < 0.5 ? 'R' : 'L'; } // take off from the planted foot, the other knee drives up
      if (GAIT.has(name)) this.cur.t = this.durs[name] * (GAIT.has(was) ? k : (name === 'run' ? 0.07 : 0.24) + (this.lead === 'R' && was !== 'idle' ? 0.5 : 0)); // walk and run swap on the same foot; from standing, one foot is already passing the other
    }
    if (MYLOOP.has(name)) { this.cur.done = null; return Promise.resolve(); }
    this.cur.promise = p; return p;
  }
  update(dt) {
    this.hop = 0; const c = this.cur; for (const q in this.hold) this.hold[q].w = 0; if (this.face) this.face.lid = this.face.gape = 0; this.awake = 1; this.slack = 0; this.glum = (this.glum || 0) + ((/sad|pain/.test(this.face?.expr) ? 1 : 0) - (this.glum || 0)) * (1 - Math.exp(-5 * (dt || 0))); this.cutNow = this.cut; this.cut = false; super.update(dt); this.wasDt = dt || this.wasDt;
    if (HOLD[c.name] && c.t >= HOLD[c.name] && c.done) { const f = c.done; c.done = null; f(); }
    if (this.face) { const n = this.cur.name; this.face.talking = n === 'talk' || !!this.talking; this.face.clipExpr = MOOD[n] === 'asleep' && this.face.lid < 0.6 ? null : MOOD[n] ?? null; this.face.update(dt); }
  }
  _secondary(t, dt) {
    if (this.early) for (const f of this.early) f(this.cur.name, dt); /* what goes on top of any clip */
    const n = this.cur.name, b = this.bones, e = Math.min(1, dt * 6), yaw = this.root.rotation.y;
    this.flow += ((n === 'hook' || n === 'kite' || n === 'skate' || n.startsWith('sledge') ? this.stream || 0 : n === 'saddle' ? 0.06 + 0.7 * this.seat.go : FLOW[n] ?? 0.05) * Math.min(1.3, this.cur.speed || 1) - this.flow) * e; this.lift += ((LIFT[n] || 0) - this.lift) * e; this.prone = (this.prone || 0) + ((n === 'surf' || n === 'swim' ? 1 : 0) - (this.prone || 0)) * e;
    let dy = this.lastYaw === null ? 0 : yaw - this.lastYaw; this.lastYaw = yaw; if (dy > Math.PI) dy -= PI2; if (dy < -Math.PI) dy += PI2;
    this.turn += ((dt > 0 ? Math.max(-6, Math.min(6, dy / dt)) : 0) * 0.07 - this.turn) * Math.min(1, dt * 7);
    const f = this.flow, L = this.lift, wet = this.deepK || 0, sl = 1 - 0.45 * wet, w = this.beat ||= { a: t * 0.5, b: t * 0.37, c: t * 0.5, d: t * 0.38 }; w.a += dt * (0.42 + f * 1.5) * sl; w.b += dt * (0.31 + f * 1.1) * sl; w.c += dt * (0.4 + f * 2) * sl; w.d += dt * (0.33 + f) * sl; // counted up step by step: time * a changing speed would whip the cloth after an hour of play
    for (const c of this.chains) c.names.forEach((q, i) => {
      const r = b[q].rotation, k = i / c.names.length, gust = wave(w.a, 1, c.ph - i * 0.85), g2 = wave(w.b, 1, c.ph * 1.7 - i * 0.7);
      r.x += c.amt * (f * (0.62 - k * 0.2) + (0.03 + f * 0.16) * c.sway * gust) + c.lift * L * (0.5 + 0.08 * gust); r.z += c.sway * (0.03 + f * 0.13) * g2 + (this.turn + this.blow) * c.amt * 0.7 + c.side * (f + pos(L)) * 0.5;
      if (wet) { c.way ??= this.abs[c.names[0]].z > 0.045 ? -1 : 1; /* what hangs in front floats forwards */ const n = 1 / c.names.length ** 0.6; r.x += wet * (1 - 0.9 * this.prone) /* lying in the water, cloth trails along your back and does not stand on it */ * (c.float ?? 0.4) * c.way * n * (1 + 0.3 * gust); r.z += wet * ((c.rise || 0) * n + 0.1 * g2); }
    });
    if (this.fall || this.sag?.on) hanging(this, dt);
    const cf = f * (1 - 0.8 * this.cloakK); b.coat.rotation.x += cf * 0.32 - 0.16 * this.cloakK + (0.012 + f * 0.05) * wave(w.c) + L * 0.1; b.coat.rotation.z += (0.012 + f * 0.02) * wave(w.d) + (this.turn + this.blow) * 0.4; b.coat.scale.x += pos(L) * 0.22 + f * 0.05; b.coat.scale.z += pos(L) * 0.22; if (wet) { b.coat.rotation.x += 0.08 * wet; b.coat.scale.x += (0.1 + 0.03 * wave(w.c)) * wet; b.coat.scale.z += (0.1 + 0.03 * wave(w.d)) * wet; }
    // gaze
    this.lookW += ((this.lookTarget && this.awake > 0.5 ? 1 : 0) - this.lookW) * Math.min(1, dt * 4);
    if (this.lookW > 0.01) {
      if (this.lookTarget) { this.root.updateWorldMatrix(true, false); const p = this.root.worldToLocal(V().copy(this.lookTarget)); const x = Math.atan2(p.x, Math.max(0.001, p.z)), y = Math.atan2(p.y - this.d.chin - 0.1, Math.hypot(p.x, p.z)); const ok = Math.abs(x) < 1.9 ? 1 : 0; this.look.x += (Math.max(-1.1, Math.min(1.1, x)) * ok - this.look.x) * e; this.look.y += (Math.max(-0.6, Math.min(0.5, y)) * ok - this.look.y) * e; }
      const ear = this.style.ear || 0, x = this.look.x + ear * (0.62 - 0.3 * Math.min(1, Math.abs(this.look.x))); if (ear) b.head.rotation.z -= ear * 0.17 * this.lookW; /* somebody who listens turns an ear, not the eyes */ b.neck.rotation.y += x * 0.35 * this.lookW; b.head.rotation.y += x * 0.6 * this.lookW; b.head.rotation.x -= this.look.y * 0.8 * this.lookW;
    }
    this._ease(this.trunk, dt); if (this.board && n.startsWith('ride')) { this.lock(sm(0, 1, this.boardK)); for (const e of this.trunk) if (!e.move) e.q.copy(e.b.quaternion); } this._ground(dt, n); this._weight(dt);
    if (this.bell) this.bell.visible = n === 'ring' && this.cur.t > 0.12;
    if (this.board) { this.boardK = clamp(this.boardK + (n.startsWith('ride') ? dt / 0.16 : -dt / 0.12), 0, 1); this.board.visible = this.boardK > 0.01; b.board.scale.setScalar(Math.max(0.01, sm(0, 1, this.boardK))); b.back?.scale.setScalar(Math.max(0.001, 1 - this.boardK)); /* whoever carries one on the back is standing on it now */ }
    if (this.skates) { this.skateK = clamp(this.skateK + (this.skateOn && !this.sledgeOn ? dt / 0.2 : -dt / 0.16), 0, 1); this.skates.visible = this.skateK > 0.01; for (const q of LR) b['blade' + q].scale.setScalar(Math.max(0.01, sm(0, 1, this.skateK))); }
    if (this.sledge) { this.sledgeK = clamp(this.sledgeK + (n.startsWith('sledge') ? dt / 0.18 : -dt / 0.14), 0, 1); this.sledge.visible = this.sledgeK > 0.01; b.sled.scale.setScalar(Math.max(0.01, sm(0, 1, this.sledgeK))); }
    if (this.hook) { this.hookK = clamp(this.hookK + (n === 'hook' ? dt / 0.1 : -dt / 0.1), 0, 1); this.hook.visible = this.hookK > 0.01 && !this.bare; b.hook.scale.setScalar(Math.max(0.01, this.hookK)); b.spare?.scale.setScalar(Math.max(0.001, 1 - this.hookK)); /* the one from the belt is in their hands now */ }
    if (this.kite) { this.kiteK = clamp(this.kiteK + (n === 'kite' ? dt / 0.36 : -dt / 0.16), 0, 1); this.kite.visible = this.kiteK > 0.01; if (this.kite.visible) trimKite(this, this.kiteK); b.folded?.scale.setScalar(Math.max(0.001, 1 - this.kiteK)); /* Isk's, off her back and over her head */ }
    if (this.cloak) {
      this.cloakK = Math.max(0, Math.min(1, this.cloakK + (this.cloakOn ? dt / 0.34 : -dt / 0.22))); const k = this.cloakK, o = 1 - Math.pow(1 - k, 3) * (1 - 2.2 * k * (1 - k)), s = Math.max(0.02, o); this.cloak.visible = k > 0.01;
      b.cloak.scale.set(s, 0.35 + 0.65 * s, 0.4 + 0.6 * s);
      const flap = wave(t, 1.1) * 0.06 + wave(t, 6.3) * 0.018, fold = (1 - o) * 1.3; b.ckL.rotation.y += fold + flap; b.ckR.rotation.y -= fold + flap; b.ckL2.rotation.y += fold * 0.6 + flap * 1.6; b.ckR2.rotation.y -= fold * 0.6 + flap * 1.6; b.ckT.rotation.x += wave(t, 1.7, 1) * 0.09;
    }
    this._hands(); this._ease(this.limbs, dt); this._elbows(); if (this.mend) this._mend(n); for (const f of this.after) f(n, dt); if (this.inhand) this._grasp(); this._fingers();
  }
  /** Clips fold a finger as one piece. Here the fold is shared out between its two joints, so that a closed hand goes round what it holds. */
  _fingers() { const b = this.bones; for (const q of LR) for (const n of ['curl', 'point']) { const o = b[n + q], a = 2 * Math.atan2(o.quaternion.z, o.quaternion.w); o.rotation.set(0, 0, a * 0.74); b[n + q + '2'].rotation.set(0, 0, a * 0.95); } }
  /** Something of the story's in a hand, until grasp(null). how: 'fist' it stands in the closed hand and comes out past the thumb (a key, a stick), 'palm' it rests on the open hand, upright, 'hang' it hangs from the closed fingers, upright.
   *  at: where its origin goes, in metres for a hand of the usual size: out of the palm, along the fingers, toward the thumb. turn: about its own upright, tilt: over, away from the wrist. */
  grasp(o, { q = 'R', how = 'fist', at = [0.036, 0.05, 0], turn = 0, tilt = 0 } = {}) { this.inhand?.o.removeFromParent(); this.inhand = o ? { o, q, how, at, turn, tilt } : null; if (o) { o.visible = true; this.root.add(o); } }
  _grasp() {
    const { o, q, how, at, turn, tilt } = this.inhand; if (!o.visible || o.parent !== this.root) { this.inhand = null; return; } const b = this.bones, s = SIDE[q], k = this.d.hand, c = how === 'palm' ? 0.2 : 0.95, w = WRAP[q], tk = sm(0.45, 0.9, c); b['thumb' + q].rotation.set(w.x * tk, w.y * tk, w.z * tk);
    for (const n of ['curl', 'point']) b[n + q].rotation.set(0, 0, -s * c * 2.05);
    carry(b['hand' + q], b.body, _to.set(-s * at[0] * k, -at[1] * k, at[2] * k), _q1); if (how === 'fist') o.quaternion.copy(_q1).multiply(_q2.setFromEuler(_e.set(Math.PI / 2 + tilt, 0, 0))).multiply(_q2.setFromAxisAngle(Y1, turn)).premultiply(b.body.quaternion); else o.quaternion.setFromEuler(_e.set(tilt, b.body.rotation.y + turn, 0, 'YXZ'));
    o.position.copy(_to).applyQuaternion(b.body.quaternion).add(b.body.position);
  }
  /** When the clip changes, go on from the pose on screen, keep a little of its movement, and let the difference die away. */
  _ease(list, dt) {
    const g = this.give, f = Math.exp(-g * dt), keep = CARRY[this.cur.name] || 0, now = this.cutNow;
    for (const e of list) {
      const b = e.b;
      if (now && e.seen) {
        toVec(_q.copy(b.quaternion).invert().premultiply(e.q), e.off); toVec(_q.copy(e.p).invert().premultiply(e.q), e.vel).multiplyScalar(keep / this.wasDt); if (e.vel.lengthSq() > 49) e.vel.setLength(7);
        if (e.move) { e.slip.subVectors(e.at, b.position); e.run.set(0, 0, 0); }
      }
      if (e.off.lengthSq() + e.vel.lengthSq() * 0.01 > 1e-8) { _v.copy(e.vel).addScaledVector(e.off, g).multiplyScalar(dt); e.off.add(_v).multiplyScalar(f); e.vel.addScaledVector(_v, -g).multiplyScalar(f); b.quaternion.premultiply(toQuat(e.off, _q)); }
      if (e.move && e.slip.lengthSq() > 1e-9) { _v.copy(e.run).addScaledVector(e.slip, g).multiplyScalar(dt); e.slip.add(_v).multiplyScalar(f); e.run.addScaledVector(_v, -g).multiplyScalar(f); b.position.add(e.slip); }
      e.p.copy(e.q); e.q.copy(b.quaternion); if (e.move) e.at.copy(b.position); e.seen = true;
    }
  }
  /** The ring of cloth at the elbow turns half as far as the forearm and moves out to the point of the joint, so a hard bend keeps a round, whole elbow instead of folding flat. */
  _elbows() { for (const q of LR) { const f = this.bones['fore' + q].quaternion, e = this.bones['elb' + q], k = 1 / Math.max(0.5, Math.abs(f.w)) - 1; e.quaternion.identity().slerp(f, 0.5); e.position.add(_v.set(0, 0, -0.055 * this.d.up * k).applyQuaternion(e.quaternion)); e.scale.z = 1 + 0.1 * k; } }
  /** Bring each held hand to its spot: shoulder and elbow solved exactly, the forearm takes part of the twist, the wrist the rest. */
  _hands() {
    const b = this.bones, d = this.d;
    for (const key in this.hold) {
      const h = this.hold[key], q = key[0], on = b[h.on]; if (h.w < 1e-3 || !on) { h.side.set(0, 0, 0); continue; } const s = SIDE[q], arm = b['arm' + q], fore = b['fore' + q], hand = b['hand' + q];
      carry(on, b.body, _to.copy(h.at).sub(this.abs[h.on]), _q1); carry(b['sh' + q], b.body, _from.copy(arm.position), _q2);
      aim(_q3, _u.copy(h.fingers).applyQuaternion(_q1), _w.copy(h.thumb).applyQuaternion(_q1)); // where the hand itself must face
      _to.sub(_u.set(-s * h.out * d.hand, -h.palm * d.hand, 0).applyQuaternion(_q3)); _w.copy(h.elbow).applyQuaternion(_q2);
      const bend = twoBone(_from, _to, d.up, d.fo, _w, _u, _v, 0.07, h.side); aim(_q4, _u, _v.negate()); // the forearm folds away from the elbow's side
      _q.copy(_q2).invert().multiply(_q4); arm.quaternion.slerp(_q, h.w);
      _q4.multiply(_q.setFromAxisAngle(X1, -bend)); _q2.copy(_q4).invert().multiply(_q3); let tw = 2 * Math.atan2(_q2.y, _q2.w); if (tw > Math.PI) tw -= PI2; if (tw < -Math.PI) tw += PI2;
      _q2.setFromAxisAngle(Y1, tw * 0.62); fore.quaternion.slerp(_q.multiply(_q2), h.w); hand.quaternion.slerp(_q4.multiply(_q2).invert().multiply(_q3), h.w);
    }
  }
  /** How far the clothed body reaches at height y in direction az (0 front, positive toward the left), read once from the model, so poses fit whatever people wear.
   *  x, who: measure from another upright line, over other bones (one leg). */
  girth(y, az, x = 0, who = BODY) {
    const key = this.id + (this.look_ || '') + '|' + y.toFixed(3) + '|' + az.toFixed(2) + '|' + x; let R = GIRTH.get(key); if (R !== undefined) return R; const m = this.meshes?.[0]; if (!m) return this.d.shX; R = 0;
    const g = m.geometry.attributes, P = g.position.array, I = g.skinIndex.array, W = g.skinWeight.array, ix = m.geometry.index.array, B = m.skeleton.bones, sx = S(az), sz = C(az), own = (i) => { let k = 0; for (let j = 1; j < 4; j++) if (W[i * 4 + j] > W[i * 4 + k]) k = j; return B[I[i * 4 + k]].name; };
    for (let t = 0, n = Math.min(ix.length, m.geometry.drawRange.count); t < n; t += 3) {
      const a = ix[t], b = ix[t + 1], c = ix[t + 2], u = P[a * 3 + 1] > y, v = P[b * 3 + 1] > y, w = P[c * 3 + 1] > y; if (u === v && v === w) continue; if (!who.test(own(a)) || !who.test(own(b)) || !who.test(own(c))) continue;
      const [p, q, o] = u === v ? [c, a, b] : v === w ? [a, b, c] : [b, a, c], cut = (i) => { const k = (y - P[p * 3 + 1]) / (P[i * 3 + 1] - P[p * 3 + 1]); return [P[p * 3] - x + (P[i * 3] - P[p * 3]) * k, P[p * 3 + 2] + (P[i * 3 + 2] - P[p * 3 + 2]) * k]; }, [xa, za] = cut(q), [xb, zb] = cut(o);
      const D = sx * (zb - za) - sz * (xb - xa); if (Math.abs(D) < 1e-9) continue; const k = (sz * xa - sx * za) / D; if (k < 0 || k > 1) continue; R = Math.max(R, Math.abs(sx) > Math.abs(sz) ? (xa + k * (xb - xa)) / sx : (za + k * (zb - za)) / sz);
    }
    R ||= this.d.shX * 0.9; GIRTH.set(key, R); return R;
  }
  /** The fisher's line follows his palms while he works or talks. */
  _mend(n) {
    this.mend.visible = (n === 'idle' || n === 'talk') && !(this.fresh && this.cur.t < (this.give < 5 ? 1 : 0.55)); if (!this.mend.visible) return; const b = this.bones, k = this.d.hand;
    for (const q of LR) { const m = b['mend' + q]; carry(b['hand' + q], b.body, m.position.set(-SIDE[q] * 0.02 * k, -0.066 * k, 0.012), _q); if (q === 'R') m.quaternion.copy(_q); }
  }
  /** Widest the sleeve or cuff gets below the elbow. */
  sleeve() {
    const key = this.id + (this.look_ || '') + '|sleeve'; let R = GIRTH.get(key); if (R !== undefined) return R; R = 0.03; const m = this.meshes[0], g = m.geometry.attributes, P = g.position.array, I = g.skinIndex.array, W = g.skinWeight.array, n = m.skeleton.bones.findIndex((b) => b.name === 'foreL'), a = this.abs.foreL, h = this.abs.handL, u = V().subVectors(h, a).normalize(), p = V();
    for (let i = 0; i < P.length / 3; i++) for (let j = 0; j < 4; j++) if (I[i * 4 + j] === n && W[i * 4 + j] > 0.6) { p.set(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]).sub(a); R = Math.max(R, p.addScaledVector(u, -p.dot(u)).length()); }
    GIRTH.set(key, R); return R;
  }
  /** Solve the leg chains once and shift the body so soles (or a kneeling knee) meet the floor. */
  _ground(dt, n) {
    if (CARRIED(n) || this.rocking) { this.air = n === 'ride' || n === 'skate' || n === 'sledge' || n === 'saddle' || this.rocking ? 0 : 1; this.plant = this.easeY = 0; this.gait = n; return; } // the board carries them
    let g = PLANT[n] === undefined ? 1 : PLANT[n]; if (n === 'jump' && this.cur.t < 0.1) g = 1; const e = Math.min(1, dt * 18);
    this.air += ((g === null ? 1 : 0) - this.air) * e; this.plant += ((g || 0) - this.plant) * e; if (this.air > 0.98) return;
    const b = this.bones, M = this._m || (this._m = [0, 1, 2, 3].map(() => new THREE.Matrix4())), p = this._p || (this._p = V()), a = this.d.ankY; let low = 9;
    b.body.updateMatrix(); b.hips.updateMatrix(); M[0].multiplyMatrices(b.body.matrix, b.hips.matrix);
    for (const q of LR) {
      const l = b['leg' + q], s = b['shin' + q], f = b['foot' + q]; l.updateMatrix(); s.updateMatrix(); f.updateMatrix();
      M[1].multiplyMatrices(M[0], l.matrix); M[2].multiplyMatrices(M[1], s.matrix); M[3].multiplyMatrices(M[2], f.matrix);
      low = Math.min(low, p.set(0, -a, -0.045).applyMatrix4(M[3]).y, p.set(0, -a, 0.15).applyMatrix4(M[3]).y, p.set(0, 0, 0.0).applyMatrix4(M[2]).y - 0.06);
    }
    if (n === 'sit' || n === 'sleepsit' || n === 'cell') low = Math.min(low, p.set(0, 0, 0).applyMatrix4(M[0]).y - 0.1);
    b.body.position.y -= (low < 0 ? low : low * this.plant) * (1 - this.air);
    // changing gait: ease the hips from one height to the other
    if (n !== this.gait) { this.gait = n; this.gaitT = 0; } this.gaitT += dt; const y = b.body.position.y, r = 9 + 900 * this.gaitT ** 2.2; if (this.easeY === undefined || this.air > 0.3) this.easeY = y; this.easeY += (y - this.easeY) * (1 - Math.exp(-r * dt)); b.body.position.y = this.easeY;
  }
  /** Landing: v = impact speed. A quick dip that springs back, knees and arms with it. */
  land(v) { this.squashV -= Math.min(4.2, v * 0.42); this.thudV += Math.min(1, v / 11) * 38; }
  _weight(dt) {
    const b = this.bones.body, h = Math.min(dt, 0.033); if (this.air > 0.5) this.step *= Math.exp(-13 * dt); this.squashV += (-this.squash * 260 - this.squashV * 21) * h; this.squash = Math.max(-0.2, this.squash + this.squashV * h);
    this.thudV += (-this.thud * 196 - this.thudV * 28) * h; this.thud = clamp(this.thud + this.thudV * h, 0, 1.2);
    b.position.y += this.hop + this.step + BLADE * sm(0, 1, this.skateK) + (this.bootsOn ? IRON : 0); if (CARRIED(this.cur.name) || this.rocking) return; b.rotation.z += this.bank; b.rotation.x += this.surge; if (Math.abs(this.squash) > 1e-3) { b.scale.y *= 1 + this.squash; b.scale.x *= 1 - this.squash * 0.45; b.scale.z *= 1 - this.squash * 0.45; }
  }
  dispose() { this.face?.dispose(); this.root.traverse((o) => { if (o.isSkinnedMesh) o.skeleton.dispose(); }); super.dispose(); }
}
/** How far a thumb turns to lie across the fingers of its fist. */
const WRAP = {}; for (const q of LR) { const s = SIDE[q]; WRAP[q] = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(V(-s * 0.018, -0.061, 0.0155).normalize(), V(-s * 0.05, -0.036, -0.022).normalize())); }
const GIRTH = new Map(), BODY = /^(hips|spine|chest|coat|leg[LR])$/, LEG = /^(leg|shin)[LR]$/;
const _e = new THREE.Euler(), _q = Q(), _q1 = Q(), _q2 = Q(), _q3 = Q(), _q4 = Q(), _to = V(), _from = V(), _u = V(), _v = V(), _w = V();

/** Storm-cloak: a manta of oilskin on brass battens. Built upright at the back; the glide pose tips it flat. */
function buildCloak(rig) {
  const { d } = rig, y0 = d.shY + 0.03, z0 = -0.15; rig.joint('cloak', 'chest', 0, y0, z0 + 0.03);
  for (const [q, s] of [['L', 1], ['R', -1]]) { rig.joint('ck' + q, 'cloak', s * 0.16, y0, z0); rig.joint('ck' + q + '2', 'ck' + q, s * 0.72, y0 + 0.06, z0); } rig.joint('ckT', 'cloak', 0, y0 - 0.62, z0);
  const sc = new Sculpt(rig), N = 14, M = 4, span = 1.34;
  const P = (u, v, lift = 0) => { // u -1..1 across, v 0 lead .. 1 trailing
    const a = Math.abs(u), x = u * span, lead = y0 + 0.1 * S(a * 2.6) + 0.02 - 0.3 * a ** 5, rib = Math.abs(C(a * Math.PI * 3)), tail = a < 0.2 ? lerp(1.02, 0.7, sm(0, 0.2, a)) : lerp(0.74, 0.2, ((a - 0.2) / 0.8) ** 1.25) + 0.055 * rib;
    const cup = -0.15 * S(v * 2.6) * (1 - a * 0.45) * (0.72 + 0.28 * (1 - rib)) + 0.06 * a * a; return V(x, lead - v * tail, z0 + cup - lift);
  };
  const w = (p) => { const a = Math.abs(p.x), q = p.x > 0 ? 'L' : 'R', k1 = sm(0.08, 0.36, a), k2 = sm(0.55, 0.95, a), t = (1 - k1) * sm(y0 - 0.45, y0 - 0.85, p.y); return [['cloak', (1 - k1) * (1 - t)], ['ckT', t], ['ck' + q, k1 * (1 - k2)], ['ck' + q + '2', k1 * k2]]; };
  const nv = 2 * (M + 1);
  sc.grid(N + 1, nv, (i, j) => { const u = i / N * 2 - 1, back = j <= M, v = (back ? j : nv - 1 - j) / M; return P(u, v, back ? 0.008 : -0.004); }, {
    w, noInk: (i, j) => j > M && j < nv - 1, col: (i, j) => { const a = Math.abs((i + 0.5) / N * 2 - 1), back = j < M; if (j === M) return PAL.brass; if (j === nv - 1) return PAL.brass; if (back) return j === 0 ? 0x3d5b70 : (j >= M - 1 ? 0x35909a : i % 2 ? 0x2c4458 : 0x32506a); return a > 0.8 ? 0x4fb3b0 : (Math.floor(a * N / 2) % 2 ? 0xbfe0dc : 0xdff3ee); },
  });
  for (const u of [0, 0.34, 0.67, 1]) for (const s of u ? [-1, 1] : [1]) sc.tube([0.0, 0.3, 0.62, 0.96].map((v) => P(u * s, v, 0.016)), [0.014, 0.013, 0.01, 0.006], { n: 3, col: PAL.brass, w, ink: false });
  for (const s of [-1, 1]) { const z = [[0.07, 0.12], [0.2, 0.42], [0.27, 0.26], [0.45, 0.62], [0.5, 0.4], [0.78, 0.66]]; for (let i = 0; i < z.length - 1; i++) { const a = P(z[i][0] * s, z[i][1], 0.022), b = P(z[i + 1][0] * s, z[i + 1][1], 0.022), k = V().copy(b).sub(a).normalize(), o = V(-k.y, k.x, 0).multiplyScalar(0.017 * (1 - i * 0.13)); sc.grid(2, 2, (p, q) => V().copy(p ? b : a).addScaledVector(o, q ? 1 : -1), { closed: false, layer: 'glow', ink: false, w, col: PAL.glass }); sc.grid(2, 2, (p, q) => V().copy(p ? b : a).addScaledVector(o, q ? -1 : 1), { closed: false, layer: 'glow', ink: false, w, col: PAL.glass }); } }
  const g = new THREE.Group(); rig.root.add(g); sc.build(g, { sphere: new THREE.Sphere(V(0, 1, 0), 2.2) }); return g;
}
/** Hand bell of stormglass, shown only while ringing. */
function buildBell(rig) {
  const g = new THREE.Group(), pts = [[0.012, 0.0], [0.034, -0.014], [0.046, -0.07], [0.072, -0.108], [0.05, -0.095]].reverse().map((p) => new THREE.Vector2(...p));
  const m = rig.mesh('handR', [{ geo: new THREE.LatheGeometry(pts, 8), color: PAL.glass }, { geo: new THREE.CylinderGeometry(0.012, 0.014, 0.1, 5, 1, true), color: PAL.brass, matrix: at(0, 0.045, 0) }, { geo: new THREE.SphereGeometry(0.017, 4, 3), color: PAL.brass, matrix: at(0, -0.112, 0) }], { side: THREE.DoubleSide, emissive: 0x2a8f86 });
  rig.mats.pop(); m.material.emissiveIntensity = 0.5; rig.bones.handR.add(g); g.add(m); g.position.set(0.035, -0.05 * rig.d.hand, 0.048); g.rotation.set(-Math.PI / 2 - 0.1, 0, 0); return g;
}
/** Hask's work: a hank of tarred line with a cork in the left hand, a bone needle in the right, the strand between them.
 *  The two helper bones follow the palms; points shared between them hang on the way from one hand to the other. */
function buildMend(rig) {
  const y = rig.d.H * 0.6, z = 0.7, hemp = 0xe2c184, tar = 0x9a7446, sc = new Sculpt(rig), P = (x, v, w = 0) => V(x, y + v, z + w); rig.joint('mendL', 'body', 0.05, y, z); rig.joint('mendR', 'body', -0.05, y, z);
  for (const [i, [r, dx, t]] of [[0.058, 0, 0], [0.066, 0.012, 0.6], [0.05, -0.012, -0.5]].entries()) sc.tube(Array.from({ length: 9 }, (_, k) => { const a = k / 8 * PI2; return P(0.05 + dx + S(a) * r * 0.62 * C(t), -0.02 - r + C(a) * r * 1.05, S(a) * r * 0.62 * S(t)); }), Array(9).fill(0.0064), { n: 4, cap: [0, 0], w: 'mendL', col: i === 1 ? tar : hemp, front: V(0.3, 0, 1) });
  sc.tube([P(0.054, -0.1), P(0.054, -0.15)], [0.005, 0.005], { n: 4, cap: [0, 0], w: 'mendL', col: hemp }); sc.prim(new THREE.SphereGeometry(1, 7, 6), { m: at(0.054, y - 0.175, z, 0, 0, 0.2, 0.022, 0.031, 0.022), col: (p) => (p.y > y - 0.175 ? PAL.red : 0xf0e6d0), w: 'mendL' });
  const N = 9; sc.tube(Array.from({ length: N }, (_, k) => P(0.05 - 0.1 * k / (N - 1), -0.06 * S(Math.PI * k / (N - 1)))), Array(N).fill(0.005), { n: 4, cap: [0, 0], w: (p, i) => [['mendL', 1 - i / (N - 1)], ['mendR', i / (N - 1)]], col: hemp });
  sc.tube([P(-0.05, 0, -0.05), P(-0.05, 0, 0.02), P(-0.05, 0, 0.08), P(-0.05, 0, 0.125)], [[0.011, 0.004], [0.013, 0.004], [0.011, 0.004], [0.003, 0.003]], { n: 6, w: 'mendR', col: 0xf3ead8, front: V(0, 1, 0) });
  const g = new THREE.Group(); rig.root.add(g); sc.build(g, { sphere: new THREE.Sphere(V(0, y, 0.2), 1) }); return g;
}

// ---------------------------------------------------------------- clips
const add = (o, x = 0, y = 0, z = 0) => { o.rotation.x += x; o.rotation.y += y; o.rotation.z += z; };
function clips(r) {
  const st = r.style, d = r.d, heavy = st.heavy || 0, pep = st.pep ?? 1, A = d.arm * Math.PI / 180, thigh = d.hipY - d.kneeY, shin = d.kneeY - d.ankY, leg0 = thigh + shin, size = leg0 / 0.785;
  /** Arm by angles: x swing (back +), out from straight down, elbow bend, yaw of the whole arm about the upright (inward -), roll of the forearm (palm up +). */
  const arm = (b, w, q, x, out = 0.12, bend = 0.25, yaw = 0, roll = 0) => { const s = SIDE[q]; add(b['arm' + q], x * w, s * yaw * w, s * (out - A) * w); add(b['fore' + q], -bend * w, s * roll * w); };
  /** Fingers fold from 0 (flat) through 0.3 (at rest) to 1 (fist). Wrist: x toward the little finger, z toward the back of the hand. */
  const hand = (b, w, q, curl = 0.3, point = curl, x = 0, z = 0) => { const s = SIDE[q], tk = sm(0.45, 0.9, curl) * w; add(b['thumb' + q], WRAP[q].x * tk, WRAP[q].y * tk, WRAP[q].z * tk); for (const [n, c] of [['curl', curl], ['point', point]]) { b[n + q].rotation.z -= s * c * 2.05 * w; } add(b['hand' + q], x * w, 0, s * z * w); };
  const leg = (b, w, q, x, knee = 0, foot = 0, out = 0, yaw = 0) => { const s = SIDE[q]; add(b['leg' + q], x * w, s * yaw * w, s * out * w); add(b['shin' + q], knee * w); add(b['foot' + q], foot * w); };
  const breathe = (b, t, w, a = 1) => { const q = wave(t, 0.27) * a * w; add(b.spine, -0.006 * q); add(b.chest, -0.02 * q); b.chest.scale.z += 0.014 * q; b.shL.position.y += 0.005 * q; b.shR.position.y += 0.005 * q; add(b.head, 0.018 * wave(t, 0.27, -0.6) * a * w); };
  const posture = (b, w) => { add(b.spine, (st.slump || 0) * w); add(b.chest, (st.slump || 0) * 0.8 * w); add(b.neck, -(st.slump || 0) * 0.7 * w); add(b.head, (-(st.slump || 0) * 0.7 + (st.nod || 0)) * w); };

  // ---- standing
  const own = [...r.id].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 628, 0) / 100; // everyone keeps their own time
  /** Rests at -1 or 1 and eases across every so often: weight from foot to foot, a look one way then the other. Runs on the rig's own clock so a talk never resets it. */
  const ebb = (T, ph = 0) => { const x = S(r.time / T * PI2 + ph + own); return x / Math.sqrt(0.07 + x * x) * 1.034; };
  /** A small habit: 0..1..0 for `len` seconds, once every T. */
  const habit = (T, len, ph = 0) => { if (r.face?.blinkAt === Infinity) return 0; /* sitting for a portrait: no hand before the face */ if (!MYLOOP.has(r.cur.name) && !BASELOOP.has(r.cur.name)) return 0; /* nor in the middle of a yawn or a laugh: two gestures on one hand tear it to and fro */ const x = ((r.time + ph + own * 2) % T) / len; return x < 1 ? sm(0, 0.22, x) * (1 - sm(0.76, 1, x)) * r.awake * (r.fresh ? sm(0.7, 1.5, r.cur.t) : 1) /* first find your feet */ : 0; };
  const J = V(), F = V(), up = V(), up2 = V(), out = V(), qh = Q(), ql = Q(), qf = Q(), qs = Q(), E = new THREE.Euler();
  /** One leg from its hip joint to an ankle spot, knee over the toes; the sole turns to `yaw`, heel lifted by `heel`; rise: knee points up instead (sitting). qh holds how the hips are turned. */
  const place = (b, w, q, hip, ankle, yaw, heel, rise = 0) => {
    const bend = twoBone(hip, ankle, thigh, shin, up.set(S(yaw), rise, C(yaw)), out, up2); aim(ql, out, up2); E.setFromQuaternion(qf.copy(qh).invert().multiply(ql)); add(b['leg' + q], E.x * w, E.y * w, E.z * w); add(b['shin' + q], bend * w);
    ql.multiply(qf.setFromAxisAngle(X1, bend)); qf.setFromEuler(E.set(0, yaw, 0)).multiply(qs.setFromAxisAngle(X1, heel)); E.setFromQuaternion(ql.invert().multiply(qf)); add(b['foot' + q], E.x * w, E.y * w, E.z * w);
  };
  /** Stand with both feet planted while the hips move above them. k: -1 weight on the right foot .. 1 on the left.
   *  o: sway metres, roll/turn/tip of the hips, dip metres, back metres, apart (foot gap), ahead/aside/toes per foot, heel (lift of the resting foot) */
  const stand = (b, w, k, o) => {
    const turn = o.turn || 0, roll = (o.roll ?? 0.05) * k, hx = (o.sway ?? 0.028) * size * k, hz = 0.038 * size - (o.back || 0) - 0.42 * (st.slump || 0) * (d.chin - d.hipY), tip = o.tip || 0, shuffle = sm(0.035, 0.13, Math.abs(r.turn)), ball = st.ball ?? 0.15 /* ankle to the ball of the foot */; qh.setFromEuler(E.set(tip, turn, roll)); let drop = 0; const foot = []; // turning on the spot takes small steps
    for (const q of LR) {
      const s = SIDE[q], i = q === 'L' ? 0 : 1, rest = pos(-s * k), heel = (o.heel ?? 0.12) * rest + (o.lift?.[i] || 0), yaw = s * (o.toes?.[i] ?? 0.2), fx = s * d.hipX * (o.apart ?? 1.15) + (o.aside?.[i] || 0) * size, fz = (o.ahead?.[i] || 0) * size, ay = d.ankY * C(heel) + (heel > 0 ? ball : -0.045) * S(heel) + 0.002 + 0.045 * size * shuffle * pos(S(r.time * PI2 * 2 + i * Math.PI)), az = fz + ball * (1 - C(heel));
      J.set(s * d.hipX, -0.03, 0).applyQuaternion(qh); const x = hx + J.x, y = d.hipY + 0.03 + J.y, z = hz + J.z, flat = Math.hypot(fx - x, az - z); drop = Math.max(drop, y - ay - Math.sqrt(Math.max(0.01, (leg0 * 0.9975) ** 2 - flat * flat))); foot.push([x, y, z, fx, ay, az, yaw, heel]);
    }
    drop += (o.dip || 0) + (0.06 * r.thud + 0.05 * r.slack) * size; b.hips.position.x += hx * w; b.hips.position.y -= drop * w; b.hips.position.z += hz * w; add(b.hips, tip * w, turn * w, roll * w);
    add(b.spine, 0.2 * r.thud * w, -turn * 0.45 * w, -roll * 0.95 * w); add(b.chest, 0.1 * r.thud * w, -turn * 0.35 * w, -roll * 0.6 * w); add(b.neck, 0, 0, roll * 0.25 * w); add(b.head, -0.15 * r.thud * w, -turn * 0.2 * w, roll * 0.3 * w); add(b.coat, 0, 0, -roll * 0.6 * w);
    for (const [i, q] of LR.entries()) { const [x, y, z, fx, ay, az, yaw, heel] = foot[i]; place(b, w, q, J.set(x, y - drop, z), F.set(fx, ay, az), yaw, heel); }
  };
  /** Hanging arm, a little bend in it, far enough out to clear the clothes. */
  const clear = () => {
    if (r._clear !== undefined) return r._clear; if (!r.meshes) return st.armOut ?? 0.14; const s = r.sleeve(), L = d.up + d.fo; let a = st.armOut ?? 0.06;
    for (const [t, rad] of [[d.up, s], [d.up + d.fo * 0.55, s], [L * 0.99, s], [L + 0.08 * d.hand, 0.03 * d.hand]]) { const R = Math.max(r.girth(d.shY - t * 0.985, 1.4), r.girth(d.shY - t * 0.985, -1.4)); a = Math.max(a, Math.asin(clamp((R + rad + 0.006 - d.shX) / t, 0, 0.5))); } return (r._clear = Math.min(a, 0.42));
  };
  const hang = (b, w, q, x = 0, bend = 0.3, o = 0, curl = 0.32) => { arm(b, w, q, 0.07 + x, clear() + o + 0.25 * r.thud, bend + 0.35 * r.thud, -0.12, -0.35); hand(b, w, q, curl, curl * 0.7, 0, 0.04); };
  /** Rest a palm on a spot. p from on() or [x, y, z] in the bind pose; elbow, fingers and thumb are directions; x always means away from the middle. */
  const spot = [0, 0, 0], on = (q, y, az, gap = 0) => { const a = az * SIDE[q], R = Math.max(r.girth(y, a - 0.2), r.girth(y, a), r.girth(y, a + 0.2)) + gap; spot[0] = S(az) * R; spot[1] = y; spot[2] = C(az) * R; return spot; };
  // r.hold[q].out: how far from the palm the spot is: 0.016 for something touched, 0.034 for a bar or a rope inside the closed hand
  const rest = (q, w, bone, p, elbow, fingers, thumb, palm = 0.055) => { const h = r.hold[q], s = SIDE[q[0]]; h.w = w; h.self = false; h.on = bone; h.palm = palm; h.out = 0.016; h.at.set(p[0] * s, p[1], p[2]); h.elbow.set(elbow[0] * s, elbow[1], elbow[2]); h.fingers.set(fingers[0] * s, fingers[1], fingers[2]); h.thumb.set(thumb[0] * s, thumb[1], thumb[2]); };
  /** A hand behind the back at height y. u: 0 at the side of the waist .. 1 all the way round, so it goes round the body and never through it. fall: how steeply the fingers point down. */
  const behind = (b, w, q, u, y, gap, fall = 0.25) => {
    const az = lerp(1.65, 3.14, u), R = Math.max(r.girth(y, 3.14), r.girth(y, 1.7)) + lerp(0.075, gap, u); arm(b, w, q, 0.07, clear() + 0.04, 0.45, -0.12, -0.35); if (u < 0.01) return; spot[0] = S(az) * R + 0.012 * u; spot[1] = y; spot[2] = C(az) * R;
    rest(q, w * sm(0, 0.3, u), 'hips', spot, [0.95, 0.1, -0.35], [-0.9 * u, lerp(-1, -fall, u), 0.02], [0.2 * u, 0.9 * u, lerp(1, -0.1, u)]); r.hold[q].self = true;
  };
  /** Both hands behind the back: crossed, the back of the right one lying in the open left palm, whose fingertips show past its edge. */
  const clasped = (b, w, u, y) => { const g = 0.048; behind(b, w, 'L', u, y, g, 0.8); behind(b, w, 'R', u, y, g + 0.042 * d.hand, 0.8); hand(b, w, 'L', lerp(0.32, 0.1, u), lerp(0.25, 0.1, u)); hand(b, w, 'R', lerp(0.32, 0.24, u), lerp(0.25, 0.16, u)); };
  /** Left fist closed on the front edge of a mantle, the arm out of sight under the cloth. */
  const gather = (b, w) => { const g = r.grip; if (!g) { hang(b, w, 'L'); return; } rest('L', w, 'man1', [g.x - 0.018, g.y, g.z + 0.034], [-0.45, 0, -0.9], [0.42, -0.78, 0.46], [-0.4, 0.35, 0.85], 0.06); r.hold.L.self = true; hand(b, w, 'L', 0.94, 0.9); };
  const belt = lerp(d.hipY, d.neckY, 0.3), glance = (b, w, a = 1) => { a *= r.awake; const f = (1 - r.lookW) * w * a, g = ebb(9.7, 1.3); add(b.neck, 0, 0.09 * g * f, 0); add(b.head, (0.03 * ebb(13.1, 2) + 0.012 * wave(r.time, 0.19)) * w * a, (0.13 * g + 0.03 * wave(r.time, 0.13)) * f, 0.02 * ebb(11.3, 0.4) * w * a); };
  /** Left hand on the hip, fingers back, so that whoever follows sees a hand and not only a cuff. */
  const onHip = (b, w) => { rest('L', w, 'hips', on('L', belt + 0.03 * size, 1.9, 0.016), [0.95, 0.05, 0.02], [-0.5, -0.7, -0.4], [0.18, 0.56, 0.8]); hand(b, w, 'L', 0.2, 0.1); };
  const POSE = {
    /** The player, in either look. */
    ready(b, t, w) {
      const k = -0.35 + 0.65 * ebb(17); stand(b, w, k, { sway: 0.03, roll: 0.055, turn: 0.06, apart: 1.25, ahead: [0.045, -0.035], toes: [0.16, 0.32], heel: 0.16 }); glance(b, w); const sky = habit(15, 3, 4); add(b.head, -0.2 * sky * (1 - r.lookW) * w, -0.1 * sky * w, 0.04 * sky * w); add(b.chest, -0.05 * sky * w);
      // the hands do not stay in one place either: arms hanging for a while, then a fist on the hip, then two thumbs in the belt
      const E1 = r.ease ||= { t: r.time, hip: 0, both: 0 }, dt = Math.min(0.1, Math.max(0, r.time - E1.t)) * 1.6, to = (k, v) => { E1[k] += Math.max(-dt, Math.min(dt, v - E1[k])); return sm(0, 1, E1[k]); }, busy = !MYLOOP.has(r.cur.name) && !BASELOOP.has(r.cur.name), hip = to('hip', busy ? E1.hip : habit(29, 9, 4) * (1 - r.glum)), both = to('both', busy ? E1.both : habit(29, 7, 18) * (1 - r.glum)); E1.t = r.time; /* a yawn or a laugh finds them where they are, and leaves them there */ if (both <= 0.005) { hang(b, w, 'R', 0.02 * wave(t, 0.27), 0.34); if (hip > 0.005) onHip(b, w * hip); else hang(b, w, 'L', 0.02 * wave(t, 0.23, 1.3), 0.3); }
      else for (const q of LR) { rest(q, w * both, 'hips', on(q, lerp(d.hipY, d.neckY, 0.24) + 0.004, 0.92, 0.012), [0.95, 0.1, -0.5], [-0.12, -0.92, 0.3], [-0.72, 0.1, 0.6]); hand(b, w * both, q, 0.32, 0.2); }
    },
    /** Juno: weight thrown on one leg, fist on her hip, chin up. Not when she is sad: then both arms hang (r.glum). */
    hip(b, t, w) {
      const tap = habit(10.5, 2.3, 3), k = -0.7 + 0.25 * ebb(15) * (1 - tap); stand(b, w, k, { sway: 0.052, roll: 0.11, turn: 0.18, apart: 1.25, ahead: [0.12, -0.03], toes: [0.46, 0.18], heel: 0.24 * (1 - tap), lift: [-0.34 * tap * pos(S(r.time * PI2 * 2.8)), 0] }); glance(b, w); const g = r.glum; add(b.chest, (-0.05 + 0.11 * g) * w); add(b.neck, 0.06 * g * w); add(b.head, (-0.05 + 0.13 * g) * w, 0.05 * w, 0.06 * w);
      hang(b, w, 'L', 0.03 * ebb(8.3), 0.36, 0.03); if (g > 0.01) hang(b, w, 'R', 0, 0.3); rest('R', w * (1 - g), 'hips', on('R', belt - 0.02 * size, 1.35, 0.016), [0.9, 0.1, -0.55], [-0.2, -0.6, 0.78], [-0.05, 0.8, 0.55]); hand(b, w, 'R', 0.92 - 0.56 * g);
    },
    /** Mother Oda: hands folded over the apron, head on one side. */
    clasp(b, t, w) {
      const k = 0.5 * ebb(19); stand(b, w, k, { sway: 0.02, roll: 0.03, apart: 1.1, toes: [0.28, 0.28], heel: 0 }); glance(b, w, 0.8); add(b.head, 0.02 * w, 0, 0.07 * w); const pat = habit(14, 2.6, 2), y = belt + 0.05 * size, u = 0.028 * pat * pos(wave(r.time, 1.5)); add(b.head, 0.05 * pat * wave(r.time, 1.5) * w);
      rest('R', w, 'spine', [0.02, y, r.girth(y, 0) + 0.038], [1, -0.3, 0.35], [-0.8, -0.6, 0.02], [0, 0.72, 0.5]); rest('L', w, 'spine', [0.018, y + 0.012 + u, r.girth(y, 0) + 0.038 + 0.044 * d.hand + u * 0.5], [1, -0.3, 0.35], [-0.8, -0.6, -0.03], [0, 0.72, 0.5]); hand(b, w, 'R', 0.14); hand(b, w, 'L', 0.2, 0.14);
    },
    /** Gran Thrupp: both hands on the stick, leaning on it. */
    cane(b, t, w) {
      const k = -0.3 + 0.4 * ebb(16); stand(b, w, k, { sway: 0.016, roll: 0.03, apart: 1.15, toes: [0.25, 0.25], heel: 0 }); glance(b, w, 0.9); const y0 = d.hipY + 0.06, y = y0 + 0.035 * habit(13, 1.5, 5) * pos(wave(r.time, 1.9)), z = r.girth(y0, -0.3) + 0.075 + 0.004 * ebb(16);
      rest('R', w, 'body', [0.03, y, z], [0.85, -0.45, -0.35], [-0.62, -0.12, 0.75], [0.05, 1, 0.12]); hand(b, w, 'R', 0.8); rest('L', w, 'body', [-0.02, y + 0.112, z - 0.02], [0.9, -0.35, -0.4], [-0.93, -0.28, 0.2], [0.1, 0.2, -0.95]); hand(b, w, 'L', 0.38);
    },
    /** Maro: one hand on the lamp at his hip, the other arm heavy; now and then a long breath out. */
    heavy(b, t, w) {
      const k = -0.25 + 0.55 * ebb(21), sigh = Math.max(0, S(r.time * PI2 / 23 + own)) ** 14; stand(b, w, k, { sway: 0.03, roll: 0.035, apart: 1.25, ahead: [0.05, -0.02], toes: [0.26, 0.34], heel: 0.08 }); glance(b, w, 0.7);
      b.shL.position.y += (0.02 * sigh - 0.012) * w; b.shR.position.y += (0.02 * sigh - 0.012) * w; add(b.chest, -0.06 * sigh * w); add(b.head, 0.06 * sigh * w); hang(b, w, 'R', 0.02 * ebb(21), 0.36, 0.02, 0.4);
      rest('L', w, 'hips', b.lamp0 ? [Math.abs(r.abs.lamp0.x) + 0.02, r.abs.lamp0.y - 0.005, r.abs.lamp0.z + 0.045] : on('L', belt, 1.1, 0.02), [0.75, 0.1, -0.75], [-0.35, -0.75, 0.45], [-0.3, 0.45, 0.8]); hand(b, w, 'L', 0.72, 0.66);
    },
    /** Caldis: perfectly still but for the fingers of the glass hand; the other holds the mantle closed from inside. */
    still(b, t, w) {
      const k = -0.4 + 0.15 * ebb(27); stand(b, w, k, { sway: 0.022, roll: 0.035, turn: -0.1, apart: 0.95, ahead: [0.05, -0.02], toes: [0.2, 0.26], heel: 0.05 }); glance(b, w, 0.45); add(b.head, 0, 0.06 * w, -0.035 * w);
      const see = habit(19, 5, 6); arm(b, w, 'R', -0.06 - 0.2 * see, clear() + 0.05, 0.28 + 0.75 * see, 0.35 - 0.2 * see, 0.75 + 0.75 * see); const f = 0.1 + 0.09 * wave(r.time, 0.21) + 0.2 * see * pos(wave(r.time, 0.4)); hand(b, w, 'R', f, f * 0.4, 0, 0.12 + 0.05 * wave(r.time, 0.21, 1)); add(b.head, 0.2 * see * w, -0.3 * see * (1 - 0.6 * r.lookW) * w, 0); gather(b, w);
    },
    /** Sable: one hand turned up as if it holds a card nobody else can see, the other behind her back, ankles crossed. */
    flourish(b, t, w) {
      const k = 0.62 + 0.2 * ebb(14), f = 0.5 + 0.5 * ebb(7.3, 1); stand(b, w, k, { sway: 0.075, roll: 0.085, turn: -0.22, apart: 0.95, ahead: [-0.04, 0.15], aside: [0.01, 0.1], toes: [0.34, 0.3], heel: 0.42 }); glance(b, w); add(b.chest, -0.03 * w); add(b.head, -0.03 * w, 0.12 * w, -0.07 * w);
      arm(b, w, 'L', -0.3 + 0.05 * f, 0.36, 2.0 - 0.1 * f, 0.38, 1.0); hand(b, w, 'L', 0.2 + 0.06 * f, 0.02, -0.12, 0.85 + 0.25 * f); behind(b, w, 'R', r.fresh ? ramp01(t, 0.25, 0.95) : 1, belt + 0.075 * size, 0.02); hand(b, w, 'R', 0.4);
    },
    /** Pip: hands behind the back, rocking on the heels. */
    kid(b, t, w) {
      const tip = habit(9, 1.4, 1), rock = wave(r.time, 0.42) * (1 - tip), k = 0.25 * wave(r.time, 0.21); stand(b, w, k, { sway: 0.02, roll: 0.03, turn: 0.09 * wave(r.time, 0.21), tip: 0.03 * rock, back: -0.012 * rock, apart: 1.2, toes: [0.24, 0.24], heel: 0, lift: [0.22 * pos(rock) + 0.55 * tip, 0.22 * pos(rock) + 0.55 * tip] }); glance(b, w, 1.2); add(b.chest, 0.02 * w); add(b.head, -0.03 * w, 0, 0.05 * ebb(6.1) * w);
      // hands behind the back; to talk they come round the waist, not through it, and go back the same way
      const u = r.cur.name === 'talk' ? 1 - ramp01(t, 0, 0.45) : r.was === 'talk' || r.fresh ? ramp01(t, 0.2, 0.75) : 1, y = belt - 0.01; clasped(b, w, u, y);
    },
    /** Bett: thumbs in her belt, weight back, all the time in the world. */
    belt(b, t, w) {
      const k = 0.35 + 0.5 * ebb(18); stand(b, w, k, { sway: 0.034, roll: 0.05, turn: -0.08, tip: -0.05, back: -0.02, apart: 1.45, ahead: [0.02, 0.05], toes: [0.36, 0.4], heel: 0.1 }); glance(b, w); add(b.chest, -0.02 * w); add(b.head, -0.02 * w, -0.05 * w, -0.05 * w); const y = lerp(d.hipY, d.neckY, 0.24), roll = habit(12, 2, 4), c = r.time * PI2 * 0.9; for (const q of LR) { b['sh' + q].position.y += 0.018 * size * roll * S(c + (q === 'L' ? 0.8 : 0)) * w; b['sh' + q].position.z += 0.016 * size * roll * C(c + (q === 'L' ? 0.8 : 0)) * w; } add(b.head, 0, 0, 0.09 * roll * S(c) * w);
      for (const q of LR) { rest(q, w, 'hips', on(q, y + 0.004, 0.92, 0.012), [0.95, 0.1, -0.5], [-0.12, -0.92, 0.3], [-0.72, 0.1, 0.6]); hand(b, w, q, 0.32 + 0.05 * pos(wave(r.time, 0.8)) * pos(ebb(11)), 0.2); }
    },
    /** Hask: mending line, eyes on you, hands never stopping for long. */
    mend(b, t, w) {
      const k = 0.55 * ebb(20), go = 0.5 + 0.5 * ebb(12, 2), c = r.time * PI2 * 0.55, p = S(c), l = C(c); stand(b, w, k, { sway: 0.024, roll: 0.03, apart: 1.3, ahead: [0.03, 0], toes: [0.3, 0.3], heel: 0.05 }); glance(b, w, 0.7); add(b.head, 0.1 * go * (1 - 0.6 * r.lookW) * w, 0.05 * w); const y = lerp(d.hipY, d.neckY, 0.6), z = r.girth(y, 0.2) + 0.15;
      rest('L', w, 'chest', [0.055, y + 0.004 * l * go, z], [0.75, -0.8, -0.1], [-0.72, 0.18, 0.5], [0, 0.95, -0.1]); rest('R', w, 'chest', [0.075 + 0.045 * (1 - p) * go, y + (0.02 + 0.045 * (1 - p) - 0.03 * l) * go, z + 0.01 + 0.03 * l * go], [0.8, -0.75, -0.15], [-0.55, 0.05, 0.65], [-0.8, 0.45, -0.2]); hand(b, w, 'L', 0.85); hand(b, w, 'R', 0.8, 0.55);
    },
  };
  const stance = (b, t, w) => {
    posture(b, w); breathe(b, r.time, w, st.still ? 0.6 : heavy ? 1.5 : 1); (POSE[st.kind] || POSE.ready)(b, t, w);
    const late = r.give < 5 ? 0.45 : 0, g = r.fresh ? ramp01(t, 0.15 + late, 0.95 + late) : 1; for (const q of LR) { const h = r.hold[q]; if (h.w > 0 && !h.self) { arm(b, w, q, 0.07, clear(), 0.3, -0.12, -0.35); h.w *= g; } } // just come to a stop: arms fall loose first, then find their place
  };
  r.clip('idle', (b, t, k, w) => stance(b, t, w));

  // ---- Walking and running: the feet lead. On the ground each one moves back exactly as fast as the runner moves forward, then swings through on a smooth path.
  // The legs bend to reach their feet, so the hips are free to follow one gentle wave: walking they go up and over a leg that is all but straight, and down between two, by as much as the step is long.
  const track = (T, Y, x, m0, m1) => { // smooth line through (T, Y); m0 and m1 are the slopes at its ends
    let i = 0; const n = T.length - 1; while (i < n - 1 && T[i + 1] <= x) i++; const d1 = T[i + 1] - T[i], u = (x - T[i]) / d1, m = (j) => (j === 0 ? m0 : j === n ? m1 : (Y[j + 1] - Y[j - 1]) / (T[j + 1] - T[j - 1])), u2 = u * u, u3 = u2 * u;
    return (2 * u3 - 3 * u2 + 1) * Y[i] + (u3 - 2 * u2 + u) * d1 * m(i) + (3 * u2 - 2 * u3) * Y[i + 1] + (u3 - u2) * d1 * m(i + 1);
  };
  const solve = (b, w, q, z, y, hip, lean, tip, out = 0.008, yaw = 0) => { // two-bone leg: ankle at (z forward, y up), hip joint at height `hip`
    const dy = hip - y, far = (thigh + shin) * 0.998, dist = Math.min(far, Math.hypot(z, dy)), ac = (c) => Math.acos(Math.max(-1, Math.min(1, c)));
    const up = Math.atan2(z, dy) + ac((thigh * thigh + dist * dist - shin * shin) / (2 * thigh * dist)), kn = Math.PI - ac((thigh * thigh + shin * shin - dist * dist) / (2 * thigh * shin)); leg(b, w, q, -up - lean, kn, tip - (kn - up), out, yaw);
  };
  const soft = (x) => (x + Math.sqrt(x * x + 0.05)) / 2; // the positive half of a swing, without a corner at zero
  const HOLD_W = 0.58, TOE_W = [0, 0.09, 0.34, HOLD_W, 0.66, 0.8, 0.92, 1], TILT_W = [-0.26, 0, 0, 0.5, 0.44, 0.06, -0.2, -0.26], AIR_W = [0, 0.22, 0.52, 0.8, 1];
  r.clip('walk', (b, t, k, w) => {
    const p = k * PI2, s = C(p), c = S(p), rate = (r.cur.name === 'walk' && r.cur.speed) || 1, tr = Math.min(0.68 * size, (r.pace || 1.3 * size) * (r.durs.walk / rate) * HOLD_W) * (st.stride ?? 1), A = 0.5 * Math.min(1, tr / 0.6) * (st.stride ?? 1), ank = d.ankY + 0.003; posture(b, w);
    const rise = tr * tr / (23 * leg0), hip = d.hipY - (0.013 + 0.05 * r.thud) * size - rise + rise * C((((k * 2) % 1) - 0.58) * PI2), back = -tr / HOLD_W * (1 - HOLD_W);
    for (const [q, o, m] of [['L', 0, 1], ['R', 0.5, -1]]) {
      const f = (k + o) % 1, tip = track(TOE_W, TILT_W, f, 0, 0), stand = (v) => ank * C(v) + (v > 0 ? 0.15 * S(v) : -0.045 * S(v)); let z, y;
      if (f < HOLD_W) { z = tr * (0.5 - f / HOLD_W); y = stand(tip); } else { const u = (f - HOLD_W) / (1 - HOLD_W); z = track(AIR_W, [-0.5 * tr, -0.42 * tr, 0.06 * tr, 0.5 * tr, 0.5 * tr], u, back, back); y = track(AIR_W, [stand(0.5), ank + 0.12 * size, ank + 0.065 * size, ank + 0.035 * size, stand(-0.26)], u, 0.2, -0.05); }
      solve(b, w, q, z, y, hip, 0.02, tip);
      const sw = m * s, lag = m * C(p - 0.55); arm(b, w, q, (A * 0.95 * sw + 0.04) * pep, clear() + 0.03 * pos(sw) + heavy * 0.05 + 0.2 * r.thud, 0.36 + 0.34 * pos(-lag) * A * 2, -0.14 - 0.14 * pos(-sw), -0.3); hand(b, w, q, 0.42, 0.34, 0, 0.06 * lag);
    }
    b.body.position.y += (hip - d.hipY) * w; b.hips.position.x += 0.013 * c * w; add(b.hips, 0.02 * w, -0.1 * s * w, 0.03 * c * w); add(b.spine, 0.05 * w, 0.08 * s * w, -0.03 * c * w); add(b.chest, 0, 0.12 * s * w, 0); add(b.head, -0.03 * w, -0.09 * s * w, 0);
    if (st.kind === 'cane') { const y = d.hipY + 0.07; rest('R', w, 'body', [0.15, y, 0.26 + 0.07 * C(p)], [0.6, -0.3, -0.8], [-0.2, -0.75, 0.6], [-0.2, 0.5, 0.85]); hand(b, w, 'R', 0.45); }
    if (st.kind === 'flourish') { add(b.hips, 0, -0.08 * s * w, 0.06 * c * w); hand(b, w, 'L', -0.2, -0.2, 0, 0.5); }
  });
  // Run: the same idea, thrown forward. Short light contacts under the body, a high heel kick, knees that drive, elbows that pump, and air between strides.
  // Knees, hips and time on the ground are those of a person running at this pace: more than a fifth of the cycle on each foot, the knee at 45 degrees over it, 110 behind, the thigh never level. Higher knees and shorter steps look like prancing.
  const DOWN = 0.225, TOE = [0, 0.03, 0.12, DOWN, 0.32, 0.46, 0.6, 0.78, 0.92, 1], TILT = [0.06, 0.01, 0.04, 0.72, 1.1, 1.3, 0.85, 0.2, -0.06, 0.06], AIR = [0, 0.11, 0.24, 0.38, 0.49, 0.61, 0.75, 0.88, 1];
  r.clip('run', (b, t, k, w) => {
    const rate = (r.cur.name === 'run' && r.cur.speed) || 1, tr = Math.min(0.87 * size, (r.pace || 5.6 * size) * (r.durs.run / rate) * DOWN), g = Math.min(1.1, tr / 0.8), e = 0.45 + 0.55 * g, ank = d.ankY + 0.003, big = 1 - heavy * 0.35;
    const s = C((k - 0.9) * PI2) * e, c = S((k - 0.03) * PI2) * e, beat = C((k * 2 - 0.3) * PI2) * e; // s: left knee forward, c: weight on the left foot, beat: each landing
    const lean = 0.125 * e, hip = d.hipY + (-0.042 - 0.05 * r.thud + 0.036 * e * C((k * 2 - 0.73) * PI2)) * size, front = 0.35 * tr, rear = -0.65 * tr, back = -tr / DOWN * (1 - DOWN); qh.setFromEuler(E.set(lean, -0.16 * s, 0.045 * c)); // lowest over the planted foot, highest in the air
    for (const [q, o] of [['L', 0], ['R', 0.5]]) {
      const f = (k + o) % 1, tip = track(TOE, TILT, f, 0, 0), stand = (p) => ank * C(p) + (p > 0 ? 0.15 * S(p) : -0.045 * S(p)); let z, y;
      const over = (p) => (p > 0 ? 0.13 * (1 - C(p)) + ank * S(p) : 0);      // the ball of the foot stays where it is, and the ankle goes over it
      if (f < DOWN) { z = front - tr * f / DOWN + over(tip) - over(0.06); y = stand(tip); }
      else { const u = (f - DOWN) / (1 - DOWN), h = size * e * big, off = rear + over(0.72) - over(0.06); z = track(AIR, [off, off - 0.05 * h, off + 0.06 * h, -0.2 * h, -0.04 * h, 0.15 * h, 0.31 * h, front + 0.08 * h, front], u, back, back); y = track(AIR, [stand(0.72), ank + 0.2 * h, ank + 0.31 * h, ank + 0.34 * h, ank + 0.29 * h, ank + 0.21 * h, ank + 0.16 * h, ank + 0.09 * h, stand(0.06)], u, 0.9, -0.35); }
      // Each foot has a line of its own, close to the middle: it lands there, stays there and swings through a hand's breadth outside it, with the knee ahead of it, whatever the hips are doing. A shin that swings sideways is what looks wrong from behind.
      J.set(SIDE[q] * d.hipX, -0.03, 0).applyQuaternion(qh); J.x += 0.014 * c; J.y += hip + 0.03; place(b, w, q, J, F.set(SIDE[q] * (0.055 + 0.03 * bump(f, 0.26, 0.55, 0.92)) * size, y, z), SIDE[q] * 0.05, tip);
      // arms: opposite the leg on their own side. Behind, the elbow goes back rather than out and stays under the shoulder, with the fist clear of the hip, so there is daylight at the waist; in front the fist drives up to the chest, where the quarter view sees it.
      const sw = C((f - 0.9) * PI2), late = C((f - 0.97) * PI2), bk = soft(sw), fw = soft(-sw);
      arm(b, w, q, (0.06 + 0.74 * bk - 0.62 * fw) * e, Math.max(0.22, clear() + 0.05) + 0.12 * bk + 0.03 * fw + 0.25 * r.thud, 1.5 + 0.5 * bk + (0.4 - 0.15 * heavy) * fw - 0.12 * late, 0.02 * bk - 0.1 * fw, -0.16 * fw); hand(b, w, q, 0.7, 0.62, 0, 0.1 - 0.12 * late);
    }
    b.body.position.y += (hip - d.hipY) * w; b.hips.position.x += 0.014 * c * w; add(b.hips, lean * w, -0.16 * s * w, 0.045 * c * w); add(b.spine, 0.07 * e * w + 0.035 * beat * w, 0.18 * s * w, -0.055 * c * w); add(b.chest, 0.05 * e * w + 0.03 * beat * w, 0.22 * s * w, (0.03 * s - 0.02 * c) * w);
    b.shL.position.y += 0.012 * s * w; b.shR.position.y -= 0.012 * s * w; add(b.neck, -0.07 * e * w - 0.015 * beat * w, -0.1 * s * w, -0.02 * s * w); add(b.head, -0.15 * e * w - 0.03 * beat * w, -0.14 * s * w, (0.02 * c - 0.03 * s) * w);
    add(b.coat, (0.13 - 0.18 * C((k * 2 - 0.45) * PI2)) * e * w, 0.13 * s * w, -0.08 * S((k - 0.1) * PI2) * e * w);
    for (const c of r.chains) c.names.forEach((n, i) => add(b[n], 0.16 * c.amt * C((k * 2 - 0.42 - 0.13 * i) * PI2) * e * w));      // hair, scarves and hoods bounce with every step, the ends a little late
  });
  // ---- in the air
  r.clip('jump', (b, t, _k, w) => { // a gathered dip (skipped on the run), then one knee and the other fist drive up
    const k = Math.min(1, t / HOLD.jump), go = r.running, dip = bump(k, 0, 0.13, 0.34) * (1 - go), up = ramp01(k, 0.14 * (1 - go), 0.6 - 0.2 * go), h = wave(t, 0.8) * 0.04 * up, A1 = r.lead, B1 = A1 === 'L' ? 'R' : 'L', s = SIDE[A1];
    b.body.position.y -= 0.12 * dip * w; add(b.spine, (0.35 * dip + 0.06 * up) * w, -0.1 * s * up * w); add(b.chest, 0, -0.14 * s * up * w); add(b.head, (-0.2 * dip - 0.18 * up) * w, 0.14 * s * up * w);
    leg(b, w, A1, -0.75 * dip - 1.2 * up, 1.3 * dip + 1.5 * up, -0.5 * dip + 0.45 * up); leg(b, w, B1, -0.75 * dip + 0.42 * up, 1.3 * dip + 0.45 * up, -0.5 * dip + 0.8 * up);
    arm(b, w, B1, 0.7 * dip - 0.92 * up, 0.16 + 0.1 * up + h, 0.6 * dip + 1.42 * up, -0.1 * up, -0.1 * up); arm(b, w, A1, 0.8 * dip + 0.95 * up, 0.16 + 0.3 * up - h, 0.6 * dip + 1.15 * up, 0.1 * up); hand(b, w, 'L', 0.95); hand(b, w, 'R', 0.95);
  });
  r.clip('fall', (b, t, k, w) => { // elbows out and forearms up for balance, one higher than the other, legs reach for the ground
    const f = wave(t, 1.6), g = wave(t, 1.9, 1), A1 = r.lead, B1 = A1 === 'L' ? 'R' : 'L', q = ramp01(t, 0, 0.35); add(b.hips, 0.1 * w); add(b.spine, -0.02 * w); add(b.head, 0.16 * w);
    leg(b, w, A1, -0.95 + 0.33 * q + 0.08 * f, 1.25 - 0.3 * q + 0.1 * g, 0.35, 0.1); leg(b, w, B1, 0.12 - 0.12 * q - 0.08 * f, 0.55 + 0.07 * q - 0.1 * g, 0.5, 0.12);
    for (const a of LR) { const s = SIDE[a], hi = a === B1 ? 1 : 0; arm(b, w, a, -0.95 - 0.25 * hi, 1.05 + 0.3 * hi + 0.12 * (s > 0 ? f : -f), 0.85 + 0.2 * hi + 0.12 * g * s, -0.1, -0.3); hand(b, w, a, 0.1, 0.02, 0, 0.25); }
  });
  r.clip('glide', (b, t, k, w) => { // laid out flat under the cloak, a fist on each batten
    const f = wave(t, 0.55), g = wave(t, 0.38, 1); add(b.body, 0, 0, 0.06 * g * w); b.body.position.y += 0.03 * f * w; b.hips.position.y += 0.12 * w; b.hips.position.z -= 0.25 * w;
    add(b.hips, (1.02 + 0.03 * f) * w); add(b.spine, -0.08 * w); add(b.chest, -0.1 * w); add(b.neck, -0.3 * w); add(b.head, (-0.42 - 0.03 * f) * w);
    leg(b, w, 'L', 0.2 + 0.05 * f, 0.24 + 0.06 * g, 0.8, 0.03); leg(b, w, 'R', 0.08 - 0.05 * f, 0.5 - 0.06 * g, 0.8, 0.03);
    for (const q of LR) { arm(b, w, q, 0.1, 1.5, 0.25); hand(b, w, q, 1); if (r.cloak) { const x = d.shX + (d.up + d.fo) * 0.9, a = x / 1.34; rest(q, w * r.cloakK, 'ck' + q, [x, d.shY + 0.05 + 0.1 * S(a * 2.6), -0.115], [0.25, -0.9, 0.3], [0.45, 0.65, -0.35], [0.85, -0.45, 0.1]); } }
  });

  // ---- talking and acting
  /** How each person talks with a hand: which one, where it comes to (out, height between belt and shoulder, forward), fingers, thumb, fold, how lively. */
  const SAY = {
    ready: ['R', 0.1, 0.42, 0.3, [0.3, 0.12, 0.95], [0.75, 0.6, -0.2], 0.12, 1], hip: ['L', 0.12, 0.5, 0.3, [0.2, 0.3, 0.92], [0.45, 0.85, -0.2], 0.1, 1.3], belt: ['R', 0.17, 0.42, 0.27, [0.6, 0.16, 0.78], [0.75, 0.5, -0.5], 0.1, 1], mend: ['R', 0.16, 0.34, 0.3, [0.35, 0.1, 0.93], [-0.1, 0.95, 0], 0.8, 0.8],
    clasp: ['L', 0.13, 0.24, 0.3, [0.45, 0.1, 0.88], [0.8, 0.5, -0.35], 0.16, 0.7], cane: ['L', 0.05, 0.62, 0.3, [0.05, 0.9, 0.42], [-0.9, 0.05, 0.2], 0.92, 0.9], heavy: ['R', 0.06, 0.3, 0.36, [0.22, 0.06, 0.97], [0.85, 0.45, -0.2], 0.16, 0.6], still: ['R', 0.17, 0.12, 0.3, [0.35, -0.1, 0.93], [0.85, 0.42, -0.3], 0.1, 0.35],
    flourish: ['L', 0.2, 0.66, 0.26, [0.72, 0.35, 0.6], [0.35, 0.55, -0.75], 0.12, 1.2], kid: ['R', 0.12, 0.6, 0.26, [0.35, 0.72, 0.6], [-0.65, 0.62, -0.4], 0.02, 1.5],
  }, aimF = [0, 0, 0], aimT = [0, 0, 0];
  /** The hand comes up from wherever it rests, opens, and beats time with the words. a: how much of it. */
  const speak = (b, t, w, q, a, m) => {
    const [, x, y, z, f, th, curl, big] = m, g = (wave(t, 1.05) * 0.6 + wave(t, 1.75, 1) * 0.4) * big, l = wave(t, 0.41, 0.6) * big, fl = st.kind === 'flourish' ? 1 : 0, wag = st.kind === 'cane' ? 1 : 0, c = t * PI2 * 0.7;
    spot[0] = d.shX + (x + 0.03 * l + 0.05 * fl * C(c)) * size; spot[1] = lerp(belt, d.shY, y) + (0.02 * g + 0.045 * fl * S(c)) * size; spot[2] = (z + 0.02 * g) * size;
    aimF[0] = f[0] + 0.12 * l + 0.4 * fl * C(c + 0.8) + 0.32 * wag * wave(t, 1.5); aimF[1] = f[1] + 0.14 * g + 0.45 * fl * S(c + 0.8); aimF[2] = f[2]; aimT[0] = th[0] - 0.3 * l * (1 - wag); aimT[1] = th[1] + 0.2 * l; aimT[2] = th[2];
    rest(q + '2', w * a, 'chest', spot, [0.7, -0.85, -0.35], aimF, aimT, 0.03); const u = w * a, s0 = SIDE[q]; for (const [n, c1] of [['curl', curl + 0.05 * pos(g)], ['point', wag ? 0 : curl * 0.4]]) { const o = b[n + q]; o.rotation.z += (-s0 * c1 * 2.05 - o.rotation.z) * u; } const o = b['thumb' + q].rotation, tk = sm(0.45, 0.9, curl); for (const a of ['x', 'y', 'z']) o[a] += (WRAP[q][a] * tk - o[a]) * u;
  };
  r.clip('talk', (b, t, k, w) => {
    const m = SAY[st.kind] || SAY.ready, z = st.still ? 0.45 : heavy ? 0.75 : 1, q = m[0], n = wave(t, 0.9) * 0.045 + wave(t, 1.7, 1) * 0.025, a = sm(-0.35, 0.45, wave(t, 0.21, -0.9)); stance(b, t, w);
    add(b.head, n * w * z, 0.06 * wave(t, 0.37) * w, 0.03 * wave(t, 0.29, 2) * w * z); add(b.chest, 0.02 * wave(t, 0.7) * w * z, SIDE[q] * -0.06 * a * w); add(b.spine, 0.02 * a * w);
    speak(b, t, w, q, a, m); if (st.kind === 'kid') speak(b, t + 0.35, w, 'L', a, m);
  });
  const high = 2.5 - clamp((0.53 * d.hd - d.shX) * 8, 0, 0.42); // a raised arm leans further out past a big head
  // How each person sends an omen in: fingers and thumb of the thrown hand, how folded they are, how deep the step, how far below the shoulder the hand goes.
  const THROW = { point: [[0, 0.02, 1], [-0.5, 0.85, 0], 1, 0, 1, 0.11], palm: [[-0.05, 0.78, 0.62], [-1, 0, 0], 0.08, 0.04, 0.8, 0.42], offer: [[0.12, 0.16, 1], [0.95, 0.2, 0], 0.14, 0, 0.75, 0.1], cast: [[-0.05, -0.12, 1], [-0.95, 0.3, 0], 0.12, 0.02, 0.45, 0.1] };
  // Acting clips start from whatever pose is on screen and hand over the same way (see _ease), so each one only says where the body is going.
  r.clip('command', (b, t, k, w) => { // draw back, step in, throw the hand straight at the foe and hold it
    const m = ramp01(k, 0.17, 0.34), jolt = S(t * 46) * m * (1 - ramp01(k, 0.34, 0.6)), [fingers, thumb, curl, point, big, low] = THROW[st.cmd] || THROW.point;
    posture(b, w); stand(b, w, lerp(0.8, -0.5, m), { sway: 0.03, roll: 0.03, turn: lerp(-0.38, 0.34, m) * big, tip: 0.05 * m * big, dip: (0.02 + 0.035 * m * big) * size, back: lerp(0.05, -0.1, m) * size * big, apart: 1.35, ahead: [-0.25 * m * big, (0.05 + 0.29 * m) * big], toes: [0.25 + 0.5 * m, 0.08], heel: 0, lift: [0.42 * m * big, 0.5 * bump(k, 0.14, 0.24, 0.34)] });
    add(b.spine, (-0.06 + 0.22 * m) * big * w, lerp(-0.12, 0.34, m) * big * w); add(b.chest, (0.05 * m - 0.03) * big * w, lerp(-0.12, 0.26, m) * big * w); add(b.neck, 0, lerp(0.22, -0.36, m) * big * w); add(b.head, (-0.1 * m + 0.012 * jolt) * w, lerp(0.26, -0.36, m) * big * w);
    arm(b, w, 'R', lerp(0.62, -1.4, m), lerp(0.42, 0.2, m), lerp(2.0, 0.15, m), 0.1 * (1 - m)); hand(b, w, 'R', lerp(0.9, curl, m), lerp(0.9, point, m)); rest('R', w * m * m, 'body', [d.shX * 0.55, d.shY - (low - 0.02 * jolt) * size, 1.15 * size], [0.6, -0.8, -0.1], fingers, thumb);
    if (st.kind === 'flourish') { arm(b, w, 'L', lerp(-0.4, 0.75, m), lerp(0.3, 0.62, m), lerp(1.6, 0.5, m), 0.1, 0.4 * m); hand(b, w, 'L', 0.18, 0.02, 0, 0.6 * m); } else if (st.still) gather(b, w); else { arm(b, w, 'L', lerp(-0.25, 0.72, m), lerp(0.2, 0.26, m), lerp(0.9, 1.62, m)); hand(b, w, 'L', 0.95); }
  });
  r.clip('cheer', (b, t, k, w) => { // three glad hops, a fist to the sky
    const p = (k * 3) % 1, air = 4 * p * (1 - p), fly = st.still || st.kind === 'cane' ? 0 : air * (1 - heavy * 0.75) * (1 - 0.25 * Math.floor(k * 2.999)), leap = sm(0.2, 0.7, fly), g = wave(t, 2.1), up = 1 - 0.35 * ramp01(k, 0.86, 1);
    stand(b, w * (1 - leap), 0.2 * wave(t, 1), { sway: 0.02, roll: 0.03, dip: 0.05 * (1 - air) ** 2 * size, apart: 1.3, ahead: [0.04, -0.03], toes: [0.3, 0.34], heel: 0 }); b.body.position.y += 0.17 * size * fly * w;
    leg(b, w * leap, 'L', -0.95, 1.5, 0.4, 0.04); leg(b, w * leap, 'R', 0.14, 0.75, 0.55, 0.06); add(b.spine, -0.06 * w, 0.1 * w, -0.04 * w); add(b.chest, -0.08 * w, 0.08 * w, -0.05 * w); add(b.head, -0.14 * w, 0.04 * w, 0.05 * g * w);
    b.shR.position.y += 0.02 * size * w; add(b.shR, 0, 0, -0.18 * w); arm(b, w, 'R', -0.12, (high + 0.1 * air) * up, 0.42 - 0.2 * air + 0.8 * (1 - up), 0, 0.2); hand(b, w, 'R', 1); arm(b, w, 'L', -0.06 + 0.12 * air, 0.34, 1.95 - 0.15 * air, 0.1, 0.1); hand(b, w, 'L', 1);
  });
  r.clip('victory', (b, t, _k, w) => { // won: winds up, one great leap with a fist to the sky, lands, and stands there with it still up, the other hand on the hip
    const wind = bump(t, 0, 0.26, 0.44), u = clamp((t - 0.4) / 0.62, 0, 1), air = 4 * u * (1 - u), land = bump(t, 1.0, 1.1, 1.42), hold = sm(1.06, 1.5, t), up = sm(0.34, 0.52, t), leap = sm(0.12, 0.6, air), g = wave(t, 0.55), nod = bump(t, 1.62, 1.78, 2.0) + 0.7 * bump(t, 2.02, 2.16, 2.36);
    stand(b, w * (1 - leap), lerp(-0.15, 0.55, hold), { sway: 0.03, roll: 0.05, turn: lerp(-0.3 * wind, 0.16, hold), tip: 0.10 * wind - 0.04 * hold, dip: (0.17 * wind + 0.10 * land + 0.01 * nod) * size, back: 0.02 * wind * size, apart: lerp(1.25, 1.6, hold), ahead: [0.07, -0.06], toes: [0.3, 0.42], heel: 0.12 * hold, lift: [0, 0.35 * bump(t, 0.3, 0.42, 0.5)] }); b.body.position.y += 0.40 * size * air * w;
    leg(b, w * leap, 'L', -1.15, 1.85, 0.45, 0.05); leg(b, w * leap, 'R', 0.22, 0.95, 0.65, 0.05); add(b.spine, (0.26 * wind - 0.14 * air + 0.10 * land - 0.05 * hold) * w, (-0.2 * wind + 0.12 * up) * w, -0.05 * up * w); add(b.chest, (0.14 * wind - 0.12 * air - 0.06 * hold) * w, (-0.2 * wind + 0.10 * up) * w, -0.05 * up * w); add(b.head, (0.12 * wind - 0.22 * air - 0.10 * hold + 0.10 * nod) * w, (0.1 * wind - 0.12 * hold) * w, 0.05 * g * hold * w);
    b.shR.position.y += 0.022 * size * up * w; add(b.shR, 0, 0, -0.18 * up * w); arm(b, w, 'R', lerp(0.55 * wind, -0.14, up), lerp(0.3, high + 0.04 * g * hold, up), lerp(2.1 * sm(0, 0.2, t), 0.2 + 0.35 * land + 0.5 * nod, up), 0, 0.2 * up); hand(b, w, 'R', lerp(sm(0, 0.15, t), 1, up));
    const free = w * (1 - hold); arm(b, free, 'L', lerp(-0.5 * wind, 0.1, up), lerp(0.24, 0.85, up), lerp(1.5 * wind, 0.7, up), 0.1); hand(b, free, 'L', 0.9); onHip(b, w * hold);
  });
  r.clip('defeat', (b, t, _k, w) => { // sink to one knee, a fist braced on the thigh, the other arm across the raised knee
    const k = Math.min(1, t / HOLD.defeat), h = ramp01(k, 0.16, 0.66), early = ramp01(k, 0.1, 0.55), th = ramp01(k, 0.5, 0.95), br = wave(t, 0.4) * 0.022 * th; posture(b, w);
    // hips sink on to the right heel; the left foot steps out in front
    const tip = 0.3 * h, turn = 0.16 * h, y0 = lerp(d.hipY - 0.012 * size, 0.07 + thigh * 0.76, h), hz = lerp(0.03, 0, h) * size; qh.setFromEuler(E.set(tip, turn, 0));
    b.hips.position.y += (y0 - d.hipY) * w; b.hips.position.z += hz * w; add(b.hips, tip * w, turn * w);
    for (const a of LR) { const back = a === 'R', sd = SIDE[a], heel = back ? h : 0; J.set(sd * d.hipX, -0.03, 0).applyQuaternion(qh); J.y += y0 + 0.03; J.z += hz; place(b, w, a, J, F.set(sd * d.hipX * lerp(1.2, back ? 1.1 : 1.55, h), d.ankY * C(heel) + 0.15 * S(heel), (back ? lerp(-0.03, -0.16, h) : lerp(0.03, 0.33, h)) * size), sd * (back ? 0.1 : 0.2), heel); }
    add(b.spine, (0.14 + 0.13 * h + br) * w, 0.02 * h * w, -0.12 * h * w); add(b.chest, (0.08 + 0.11 * h) * w, 0.06 * h * w, -0.16 * h * w); add(b.neck, 0.08 * h * w); add(b.head, (0.15 + 0.12 * th - br) * w, -0.18 * h * w, 0.24 * h * w); b.shL.position.y += (0.015 - 0.01 * br) * w; b.shR.position.y -= 0.03 * size * h * w;
    for (const a of LR) { arm(b, w, a, -0.35 * h, clear() + 0.12 * h, 0.35 + 0.5 * h, -0.1); hand(b, w, a, a === 'R' ? 0.34 + 0.56 * th : 0.34); }
    rest('R', w * early, 'legR', [d.hipX + 0.03, d.kneeY + 0.13 * size, Math.min(0.13 * size, r.girth(d.kneeY + 0.15 * size, 0, d.hipX, LEG)) + 0.022 + 0.1 * (1 - h) * size], [0.8, 0.1, -0.6], [0.05, -0.95, 0.2], [-1, 0, 0.15]); rest('L', w * early, 'legL', [d.hipX - 0.03 + 0.05 * (1 - h), d.kneeY + 0.035, Math.min(0.13 * size, r.girth(d.kneeY + 0.035, 0, d.hipX, LEG)) + 0.03 + 0.12 * (1 - h) * size], [1, -0.2, -0.3], [-0.85, -0.45, 0.25], [0, 0.55, 0.8]);
  });
  r.clip('ring', (b, t, k, w) => { // lift the bell high, shake it three times, then hold it by the ear and listen
    const sh = k > 0.2 && k < 0.7 ? S(ramp01(k, 0.2, 0.7) * PI2 * 3) : 0, ls = ramp01(k, 0.68, 0.82);
    stand(b, w, -0.3 + 0.12 * sh, { sway: 0.026, roll: 0.05, apart: 1.35, ahead: [0.07, -0.05], toes: [0.2, 0.34], heel: 0.12 }); add(b.spine, -0.05 * w, 0.02 * sh * w, (0.05 - 0.09 * ls) * w); add(b.chest, -0.06 * (1 - ls) * w, 0.12 * w, 0.05 * (1 - ls) * w); add(b.head, (-0.24 + 0.34 * ls) * w, (-0.26 + 0.06 * ls) * w, (-0.03 - 0.2 * ls) * w);
    b.shR.position.y += 0.022 * size * (1 - ls) * w; arm(b, w, 'R', lerp(-2.42, -1.72, ls) + 0.07 * sh, lerp(0.3, 0.5, ls), lerp(0.5, 1.75, ls) + 0.24 * sh, 0, -0.3); hand(b, w, 'R', 1, 1, 0.38 * sh); onHip(b, w);
  });
  r.clip('sit', (b, t, k, w) => { // on the ground, knees up, hands clasped round the shins
    breathe(b, t, w); const y0 = 0.105 * size, tip = -0.2, g = ebb(9, 1) * 0.5; qh.setFromEuler(E.set(tip, 0.04, 0)); b.hips.position.y += (y0 - d.hipY) * w; add(b.hips, tip * w, 0.04 * w);
    for (const [i, a] of LR.entries()) { const s = SIDE[a]; J.set(s * d.hipX, -0.03, 0).applyQuaternion(qh); J.y += y0 + 0.03; place(b, w, a, J, F.set(s * d.hipX * (1.35 + 0.1 * i), d.ankY + 0.002, thigh * (1.12 + 0.14 * i)), s * 0.14, 0, 4); }
    add(b.spine, 0.26 * w, 0, 0.02 * g * w); add(b.chest, 0.2 * w); add(b.neck, -0.04 * w); add(b.head, (-0.1 + 0.05 * wave(t, 0.13)) * w, 0.24 * wave(t, 0.09) * w, 0.04 * g * w);
    for (const a of LR) { arm(b, w, a, -1.0, 0.42, 0.45, 0.1); hand(b, w, a, a === 'L' ? 0.36 : 0.3); }
    const late = ramp01(t, 0.25, 0.8); rest('R', w * late, 'shinR', [0.018, d.kneeY - 0.1 * size, 0.118 * size], [1, -0.25, 0.1], [-0.93, -0.28, 0.05], [0, 0.9, 0.4]); rest('L', w * late, 'shinR', [0.016, d.kneeY - 0.085 * size, 0.158 * size], [1, -0.25, 0.1], [-0.93, -0.24, -0.05], [0, 0.9, 0.4]);
  });
  // the people of the Vitrine, sitting down for good, and riding a slipboard
  const tools = { behind, r, st, d, heavy, pep, A, thigh, shin, leg0, size, own, belt, high, POSE, SAY, THROW, add, arm, hand, leg, breathe, posture, ebb, habit, place, stand, clear, hang, spot, on, rest, clasped, glance, stance, speak, solve, track, twoBone, aim, carry, qh, J, F, E }; manners(tools); hooking(tools); kiting(tools); evening(tools); stillness(tools); skating(tools); winter(tools); leaving(tools); diving(tools); deepening(tools); minting(tools); wading(tools); mounting(tools);
}
export { Face };
