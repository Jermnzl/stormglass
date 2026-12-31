// People of Lowbell and beyond. makeHuman(id,{look,quality}) returns a HumanRig: same interface as an omen, plus cloak, gaze, moods and a distance switch.
import * as THREE from 'three';
import { HumanRig, dims } from './person.js';
import { Body } from './body.js';
import { CAST, SKIN, WEAR } from './cast.js';
import { polish, shaded, afar } from '../core/refine.js';

export const HUMAN_IDS = ['hero', 'juno', 'oda', 'maro', 'caldis', 'sable', 'fisher', 'kid', 'salvor', 'gran'];
/** Chapter two's people. */
export const HUMAN_IDS_2 = ['posy', 'rhona', 'finch', 'tully', 'noor', 'brack', 'crispin', 'wayfarer', 'drover', 'pupil'];
/** Chapter three's people (js/humans/cast3.js exports CAST3 and SKIN3, as cast2.js does), and chapter four's (cast4.js: CAST4, SKIN4). */
export const HUMAN_IDS_3 = ['ottoline', 'registrar', 'hollis', 'dorrit', 'jory', 'blott', 'marnie', 'silas', 'clerk', 'finn'];
export const HUMAN_IDS_4 = ['nan', 'peggy', 'isk', 'edric', 'tam'];
/** Chapter five's (cast5.js: CAST5, SKIN5), and two bodies with several looks for the streets. */
export const HUMAN_IDS_5 = ['tansy', 'odd', 'tunn', 'sunniva', 'thorold', 'clemency', 'orrin', 'buyer', 'rimer'];
/** Chapter six's (cast6.js: CAST6, SKIN6). stayer, underer: four looks each (A to D), four quite different people. buyer has C and D there too, juno F, clemency B, blott C. */
export const HUMAN_IDS_6 = ['ivo', 'bram', 'burr', 'wilda', 'mosswell', 'nettie', 'farthing', 'mab', 'stayer', 'underer'];
/** Chapter seven's (cast7.js: CAST7, SKIN7). plumber (Plumb), coster (Sunk Cost): four looks each, four quite different people. juno has G there, blott D. */
export const HUMAN_IDS_7 = ['plimsoll', 'pip', 'haddow', 'crabb', 'ballast', 'florin', 'fathom', 'wyn', 'plumber', 'coster'];
/** Chapter eight's (cast8.js: CAST8, SKIN8). certain (Certainly), changer (Loose Change): four looks each, four quite different people. juno has H there, clemency C, blott E. */
export const HUMAN_IDS_8 = ['topping', 'nay', 'sterling', 'tuppence', 'oyler', 'overy', 'inspector', 'bertie', 'certain', 'changer'];
/** Chapter nine's (cast9.js: CAST9, SKIN9). winner (First Place), alsoran (Also Ran): four looks each, four quite different people. */
export const HUMAN_IDS_9 = ['crown', 'laurel', 'sam', 'ladle', 'bridle', 'ribby', 'winner', 'alsoran'];
// Those with a file and a rig of their own: id -> its module, whose make({ quality }) returns the rig.
const OWN = { biscuit: () => import('./biscuit.js') }, own = {};
/** Can makeHuman make them yet? */
export const hasHuman = (id) => !!(own[id] || CAST[id]);
/** The later chapters' people share a file each. It also holds the clothes that people from earlier chapters wear there. */
const TROUPES = [[HUMAN_IDS_2, () => import('./cast2.js'), 'CAST2', 'SKIN2'], [HUMAN_IDS_3, () => import('./cast3.js'), 'CAST3', 'SKIN3'], [HUMAN_IDS_4, () => import('./cast4.js'), 'CAST4', 'SKIN4'], [HUMAN_IDS_5, () => import('./cast5.js'), 'CAST5', 'SKIN5'], [HUMAN_IDS_6, () => import('./cast6.js'), 'CAST6', 'SKIN6'], [HUMAN_IDS_7, () => import('./cast7.js'), 'CAST7', 'SKIN7'], [HUMAN_IDS_8, () => import('./cast8.js'), 'CAST8', 'SKIN8'], [HUMAN_IDS_9, () => import('./cast9.js'), 'CAST9', 'SKIN9']];
/** Fetch the files of those who have one of their own, and of the later chapters' people. Await it once before makeHuman is asked for them. */
export const loadHumans = (ids) => { return Promise.all([...TROUPES.filter(([l]) => ids.some((id) => l.includes(id) && !CAST[id])).map(([, get, cast, skin]) => get().then((m) => { Object.assign(CAST, m[cast]); Object.assign(SKIN, m[skin]); for (const [id, looks] of Object.entries(m.WEAR || {})) WEAR[id] = { ...WEAR[id], ...looks }; })), ...ids.filter((id) => OWN[id] && !own[id]).map(async (id) => { const m = await OWN[id](); own[id] = m.make || m.makeBiscuit || m.build || m.default; })]); };
export const OWN_FILES = Object.keys(OWN);
export const HUMAN_ANIMS = ['idle', 'walk', 'run', 'jump', 'fall', 'glide', 'talk', 'command', 'cheer', 'defeat', 'ring', 'sit'];
/** Everybody has these too: see hook.js, manners3.js, manners5.js. */
export const HUMAN_ANIMS_3 = ['hook', 'yawn', 'sleep', 'sleeplean', 'sleepsit', 'cell', 'chair', 'kneel', 'turn', 'jar', 'listen', 'shiver', 'warm', 'knock', 'openwindow', 'holddoor', 'skyward'];
/** And these, from manners6.js, every one of them also as 'sit...' and 'chair...', and hug as 'kneelhug' too. */
export const HUMAN_ANIMS_6 = ['mend', 'hammer', 'wave', 'hanky', 'openhand', 'hands', 'holdon', 'hug', 'clutch', 'shoulder', 'sip', 'kneelhug'];
/** And these, from manners7.js; those that need no more than two hands also as 'sit...' and 'chair...': pour, wring, lend, ask, nearly, fine, egg. */
export const HUMAN_ANIMS_7 = ['chain', 'pedal', 'bars', 'haul', 'cling', 'crank', 'swim', 'pour', 'wring', 'lend', 'ask', 'nearly', 'fine', 'egg'];
/** And these, from manners8.js; the first four also as 'sit...' and 'chair...'. Topping has hatchange and hatoff as well. */
export const HUMAN_ANIMS_8 = ['crossed', 'clap', 'punch', 'longform', 'ladder', 'wash', 'pegup', 'button', 'armsout', 'chandelier', 'piano'];

/** look: a letter, for whoever has more than one set of clothes. quality: low | med | high */
export function makeHuman(id, { look = 'A', quality = 'med' } = {}) {
  if (own[id]) return shadowed(owned(own[id]({ quality, look }), `${id}:${look}${quality}`, quality));
  const c = { ...CAST[id], ...WEAR[id]?.[look] }; if (!c.build) throw new Error('unknown person: ' + id);
  const l = WEAR[id]?.[look] ? look : c.looks ? (c.looks.includes(look) ? look : c.looks[0]) : 'A', t = c.tune || {}, style = typeof c.style === 'function' ? c.style(l) : c.style;
  const d = dims({ ...c.dims, ...t.dims }); d.fw = c.dims.fw; d.jaw = c.dims.jaw;
  const rig = new HumanRig(id, d, style, quality), b = new Body(rig, (c.skin || SKIN[id])(l));
  c.build(b, l); b.done({ ...c.face(l), ...t.face }, `${id}_${l}_${quality}`); finish(rig, `${id}:${l}`, quality); rig.look_ = l; rig.radius = Math.max(0.3, d.shX + 0.16); shadowed(rig, c.shade === false); if (c.iron) rig.setBoots(true); rig.update(0); return rig;
}
/** rig.setShadow(false): they throw no shadow, near or far, and the dark patch under their feet is left out as well (rig.shadow, read by js/core/ground.js).
 *  never: there is none to be given back, whatever is asked (the Registrar). */
function shadowed(rig, never = false) {
  const far = rig.setShade; let near = true; rig.shadow = true;
  const put = () => rig.root.traverse((o) => { if (!o.isMesh || !(o.castShadow || o.userData.shade)) return; o.userData.shade = true; o.castShadow = rig.shadow; }); if (far) rig.setShade = (v) => { near = v; far(v && rig.shadow); };
  rig.setShadow = (v) => { rig.shadow = !never && v !== false; put(); far?.(near && rig.shadow); }; rig.root.setShadow = rig.setShadow; if (never) rig.setShadow(false); return rig;
}

const thin = new Map();
/** Let go of what was kept of people who live elsewhere. */
export const forgetPeople = (ids) => { for (const tag of thin.keys()) if (!ids.includes(tag.split(':')[0])) thin.delete(tag); };
/** The distance version of a finished mesh. The finish adds its new points after the old ones, so the plain triangles still fit: same buffers, shorter list. null if that is ever not so. */
function thinned(full, plain) {
  if (full === plain) return full; const a = full.attributes.position.array, b = plain.attributes.position.array; if (a.length < b.length) return null; for (let i = 0; i < b.length; i++) if (a[i] !== b[i]) return null;
  const g = new THREE.BufferGeometry(); for (const [k, v] of Object.entries(full.attributes)) g.setAttribute(k, v); g.setIndex(plain.index); g.boundingSphere = full.boundingSphere; const s = full.userData.shade; return s ? shaded(g, full.index.array.subarray(s[0])) : g;
}
/** Finish the model and keep two versions of it on the same skeleton: rounded off for close up, plain facets for far away. */
function finish(rig, name, quality) {
  const M = rig.meshes, plain = M.map((m) => m.geometry), tag = name + quality; polish(rig, name, quality);
  const full = M.map((m) => m.geometry); let lite = quality === 'low' ? full : thin.get(tag); if (!lite) { lite = full.map((g, i) => thinned(g, plain[i])); if (lite.every(Boolean)) thin.set(tag, lite); else lite = second(rig, name, quality, plain, full); } ranges(rig, tag, M, full, lite);
}
/** The same from further off, with the same shadow. */
const distant = (g, cell) => { const q = afar(g, cell), s = g.userData.shade; return s ? shaded(q, g.index.array.subarray(s[0])) : q; };
/** How somebody is drawn, near and far. Nothing is rebuilt, pose and springs carry on, draw calls never grow.
 *  rig.setDetail(true | false)   rounded off, or plain facets          rig.setCoarse(cell)   from further away: nothing smaller than `cell` metres (0: all of it) */
function ranges(rig, tag, M, full, lite) {
  let cell = 0; const put = () => { const g = rig.detail ? full : cell ? from(cell) : lite; M.forEach((m, i) => { m.geometry = g[i]; }); }, made = [], from = (c) => { const k = tag + ':' + c; let g = thin.get(k); if (!g) thin.set(k, (g = lite.map((q) => distant(q, c)))); if (!made.includes(g)) made.push(g); return g; };
  rig.detail = true; rig.setDetail = (v) => { v = !!v; if (v === rig.detail) return; rig.detail = v; put(); }; rig.setCoarse = (c) => { if (c === cell) return; cell = c; if (!rig.detail) put(); };
  /** In a crowd or far off, the soft dark patch at their feet (js/core/ground.js) is all the shadow anybody misses. */
  const cast = M.filter((m) => m.castShadow), fine = []; rig.root.traverse((o) => { if (o.isMesh && !cast.includes(o)) fine.push(o); }); rig.setShade = (v) => { for (const m of cast) m.castShadow = v; };
  /** So far off that a face is two dots wide: only the body is drawn, without its ink. */
  let plainly = false, was = null; rig.setFar = (v) => { v = !!v; if (v === plainly) return; plainly = v; if (v) { was = fine.map((m) => m.visible); for (const m of fine) m.visible = false; } else fine.forEach((m, i) => { m.visible = was[i]; }); };
  const drop = rig.dispose; rig.dispose = () => { for (const g of [full, lite, ...made].flat()) g.dispose(); drop.call(rig); };
}
/** Those with a file of their own have no plain version: from more than a few steps away they are the finished one with the smallest things left out. */
function owned(rig, tag, quality) { const M = []; rig.root.traverse((o) => { if (o.isSkinnedMesh && o.geometry.index && (o.castShadow || o.userData.isOutline)) M.push(o); }); if (quality === 'low' || !M.length) return rig; const full = M.map((m) => m.geometry); let lite = thin.get(tag); if (!lite) thin.set(tag, (lite = full.map((g) => distant(g, 0.022)))); ranges(rig, tag, M, full, lite); return rig; }
/** Fallback: a separate light finish of the plain model. */
function second(rig, name, quality, plain, full) { const M = rig.meshes, mats = M.map((m) => m.material); M.forEach((m, i) => { m.geometry = plain[i]; }); polish(rig, name, quality, true); const lite = M.map((m) => m.geometry); M.forEach((m, i) => { m.geometry = full[i]; m.material = mats[i]; }); return lite; }
