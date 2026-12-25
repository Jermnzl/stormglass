// People of Lowbell and beyond. makeHuman(id,{look,quality}) returns a HumanRig: same interface as an omen, plus cloak, gaze, moods and a distance switch.
import * as THREE from 'three';
import { HumanRig, dims } from './person.js';
import { Body } from './body.js';
import { CAST, SKIN } from './cast.js';
import { polish } from '../core/refine.js';

export const HUMAN_IDS = ['hero', 'juno', 'oda', 'maro', 'caldis', 'sable', 'fisher', 'kid', 'salvor', 'gran'];
/** Chapter two's people. */
export const HUMAN_IDS_2 = ['posy', 'rhona', 'finch', 'tully', 'noor', 'brack', 'crispin'];
// Those with a file and a rig of their own: id -> its module, whose make({ quality }) returns the rig.
const OWN = { biscuit: () => import('./biscuit.js') }, own = {};
/** Can makeHuman make them yet? */
export const hasHuman = (id) => !!(own[id] || CAST[id]);
/** Fetch the files of those who have one of their own, and of chapter two's people, who share one. Await it once before makeHuman is asked for them. */
export const loadHumans = (ids) => Promise.all([ids.some((id) => HUMAN_IDS_2.includes(id) && !CAST[id]) && import('./cast2.js').then((m) => { Object.assign(CAST, m.CAST2); Object.assign(SKIN, m.SKIN2); }), ...ids.filter((id) => OWN[id] && !own[id]).map(async (id) => { const m = await OWN[id](); own[id] = m.make || m.makeBiscuit || m.build || m.default; })]);
export const OWN_FILES = Object.keys(OWN);
export const HUMAN_ANIMS = ['idle', 'walk', 'run', 'jump', 'fall', 'glide', 'talk', 'command', 'cheer', 'defeat', 'ring', 'sit'];

/** look: hero only, 'A' or 'B'. quality: low | med | high */
export function makeHuman(id, { look = 'A', quality = 'med' } = {}) {
  if (own[id]) return own[id]({ quality });
  const c = CAST[id]; if (!c) throw new Error('unknown person: ' + id);
  const l = c.looks ? (c.looks.includes(look) ? look : c.looks[0]) : 'A', t = c.tune || {};
  const d = dims({ ...c.dims, ...t.dims }); d.fw = c.dims.fw; d.jaw = c.dims.jaw;
  const rig = new HumanRig(id, d, c.style, quality), b = new Body(rig, SKIN[id](l));
  c.build(b, l); b.done({ ...c.face(l), ...t.face }, `${id}_${l}_${quality}`); finish(rig, `${id}:${l}`, quality); rig.look_ = l; rig.radius = Math.max(0.3, d.shX + 0.16); rig.update(0); return rig;
}

const thin = new Map();
/** Let go of what was kept of people who live elsewhere. */
export const forgetPeople = (ids) => { for (const tag of thin.keys()) if (!ids.includes(tag.split(':')[0])) thin.delete(tag); };
/** The distance version of a finished mesh. The finish adds its new points after the old ones, so the plain triangles still fit: same buffers, shorter list. null if that is ever not so. */
function thinned(full, plain) {
  if (full === plain) return full; const a = full.attributes.position.array, b = plain.attributes.position.array; if (a.length < b.length) return null; for (let i = 0; i < b.length; i++) if (a[i] !== b[i]) return null;
  const g = new THREE.BufferGeometry(); for (const [k, v] of Object.entries(full.attributes)) g.setAttribute(k, v); g.setIndex(plain.index); g.boundingSphere = full.boundingSphere; return g;
}
/** Finish the model and keep two versions of it on the same skeleton: rounded off for close up, plain facets for far away.
 *  rig.setDetail(true | false) swaps which one is drawn. Nothing is rebuilt, pose and springs carry on, draw calls stay the same. */
function finish(rig, name, quality) {
  const M = rig.meshes, plain = M.map((m) => m.geometry), tag = name + quality; polish(rig, name, quality);
  const full = M.map((m) => m.geometry); let lite = quality === 'low' ? full : thin.get(tag); if (!lite) { lite = full.map((g, i) => thinned(g, plain[i])); if (lite.every(Boolean)) thin.set(tag, lite); else lite = second(rig, name, quality, plain, full); }
  rig.detail = true; rig.setDetail = (v) => { v = !!v; if (v === rig.detail) return; rig.detail = v; M.forEach((m, i) => { m.geometry = (v ? full : lite)[i]; }); };
  /** In a crowd or far off, the soft dark patch at their feet (js/core/ground.js) is all the shadow anybody misses. */
  const cast = M.filter((m) => m.castShadow), fine = []; rig.root.traverse((o) => { if (o.isMesh && !cast.includes(o)) fine.push(o); }); rig.setShade = (v) => { for (const m of cast) m.castShadow = v; };
  /** So far off that a face is two dots wide: only the body is drawn, without its ink. */
  let plainly = false, was = null; rig.setFar = (v) => { v = !!v; if (v === plainly) return; plainly = v; if (v) { was = fine.map((m) => m.visible); for (const m of fine) m.visible = false; } else fine.forEach((m, i) => { m.visible = was[i]; }); };
  const drop = rig.dispose; rig.dispose = () => { for (const g of [...full, ...lite]) g.dispose(); drop.call(rig); };
}
/** Fallback: a separate light finish of the plain model. */
function second(rig, name, quality, plain, full) { const M = rig.meshes, mats = M.map((m) => m.material); M.forEach((m, i) => { m.geometry = plain[i]; }); polish(rig, name, quality, true); const lite = M.map((m) => m.geometry); M.forEach((m, i) => { m.geometry = full[i]; m.material = mats[i]; }); return lite; }
