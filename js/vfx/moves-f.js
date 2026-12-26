// The moves of the three that came home: the Lull, the Tidewife, the Nightcoat. Same timeline language as moves-e.js, and nothing here but what the other files already draw.
import { clamp, lerp, eOut, eIn, eIO } from './stage.js';
import { SHAPE as S } from './textures.js';
import { gather, groundRing, splash, util } from './moves-a.js';
import { v, win, hump } from './moves-d.js';
import './props-e.js';

void util; const _a = v(), behind = (c, out) => out.copy(c.right).multiplyScalar(-c.lens);
const FOAM = { s: [S.drop, S.bubble, S.soft], d: [0, 1, 0], cone: .7, v: [1.6, 5], g: 8, life: [.5, 1], sz: [.14, .42], c: [0xf2fff8, 0x9fe8dc, 0x4fb8b0] }, STAR = { s: [S.spark, S.mote], d: [0, -1, 0], cone: .5, v: [.2, .9], life: [.8, 1.6], sz: [.1, .3], c: 0xfff2c4, c2: 0xb9a8ff, add: .6, rot: 0 };
/** One wave that crosses from here to there, side on to the lens. at(k) -> [metres along the way, height, how solid]. */
const roll = (c, t0, t1, tones, wide, at) => c.shell('wave', 'wave', null, tones, [.2], t0, t1, (w, k, u) => { const [f, h, on] = at(k), D = c.dir; w.rotation.y = Math.atan2(D.x, D.z); w.position.copy(c.A.feet).addScaledVector(D, f); w.position.y = lerp(c.A.feet.y, c.B.feet.y, clamp(f / c.dist)) - .15; w.scale.set(wide, Math.max(.04, h), Math.max(.3, h * .8)); u.uK.value = on; u.uP.value.x = .2 + .3 * k; });

export const movesF = {
  /** Eleven of them go past, and they are all very loud. Then it goes quiet. Then the small one comes. */
  twelfthwave(c) {
    const { A, B, p } = c, fx = c.fx, z = clamp(B.s, 1, 2.3), F = B.feet, L = c.dist, T = [0x2f8fa6, 0xe8fffa, 0x0c3448], G = [0xffd27a, 0xffffff, 0x2f8fa6], still = 1.42, hit = 2.16, over = 2.95;
    c.cam(0, 'cast'); gather(c, A, A.mouth, 0, .32, T, S.drop, 40); c.cam(.3, 'duel'); c.tw(0, over, () => { const t = c.t; fx.darken(.62 * eIO(win(t, .1, .5)) * (1 - eIO(win(t, over - .6, over))) , 0x14304a); });
    for (let i = 0; i < 11; i++) { const t0 = .22 + i * .095, big = 1 + .5 * Math.sin(i * 2.1) + i * .05; if (i % 2 === 0) roll(c, t0, t0 + .56, T, 8.5 * z, (k) => [lerp(-1.5 * z, L + 5 * z, k), 1.5 * z * big * Math.sin(Math.min(1, k * 1.15) * 3.14), 1 - win(k, .8, 1)]); c.at(t0 + .3, () => { fx.shake(.05 * z, .12); p.emit(6, F.x, F.y + .3 * z, F.z, FOAM, z); }); groundRing(c, t0 + .3, F, (2.4 + (i % 3)) * z, T, .3); }
    // nothing at all, for as long as it takes to notice
    c.at(still, () => { fx.lines(.2, .3, 0xeafcff); }); c.cam(still, 'sky');
    roll(c, still + .2, hit + .08, G, 2.6 * z, (k) => [lerp(A.r, L - B.r * .6, eIn(k)), .75 * z * eOut(win(k, 0, .3)), 1]); c.every(still + .2, hit, 46, () => { const f = lerp(A.r, L - B.r * .6, eIn(win(c.t, still + .2, hit + .08))); _a.copy(A.feet).addScaledVector(c.dir, f); p.emit(1, _a.x, _a.y + .6 * z, _a.z, { ...FOAM, c: [0xffe9b0, 0xffffff], v: [.4, 1.6], g: 2 }, z * .8); });
    c.boom(hit, B.chest, G, z * 1.9, { style: 'dawn', spikes: 19, shake: 2.4, stop: .16, n: 1.3 }); splash(c, hit, F, z * 1.7, G); for (let i = 0; i < 4; i++) groundRing(c, hit + i * .1, F, (6 + i * 2.4) * z, i % 2 ? T : G, .7); c.move(B, hit, hit + .18, v(0, .4 * z, 0).addScaledVector(c.dir, .5 * z), eOut); c.move(B, hit + .22, hit + .5, v(), eIn); c.end(over - .15);
  },
  /** The whole sea, in, over, round twice, and out again. Then she wrings it. */
  washday(c) {
    const { A, B, p } = c, fx = c.fx, z = clamp(B.s, 1, 2.4), F = B.feet, D = c.dir, T = [0x2fa6b6, 0xf4fffb, 0x0c3a5a], away = v(), hit = 1.24, out = 1.62, over = 2.7, HH = Math.max(3.4 * z, B.h * 1.35);
    c.cam(0, 'cast'); gather(c, A, A.head, 0, .36, [0xfff0c0, 0xffffff, 0x2fa6b6], S.mote, 40); c.at(0, () => behind(c, away)); c.bill('ring', A.head, 4.4 * A.s, [0xfff0c0, 0xffffff, 0x2f6fae], [.08, .1, 3, 1], .05, .9, (d, k, u) => { u.uK.value = eOut(k); }); c.cam(.4, 'sky'); c.dusk(.05, over, .5, 0x123a58, .4, .5);
    c.shell('sheet', 'sheet', v(F.x, F.y + .05, F.z), [0x1f7f98, 0x9fe8dc, 0x0a3048], [], .3, over, (d, k, u) => { d.scale.set(17 * z, 1, 17 * z); u.uK.value = Math.min(1, k * 5) * (1 - win(k, .8, 1)); });
    c.shell('wave', 'wave', null, T, [.2], .4, out, (w, k, u) => { const t = c.t, up = eIO(win(t, .4, .9)), fall = eIn(win(t, .9, hit)), gone = win(t, hit + .06, out); w.rotation.y = Math.atan2(-away.x, -away.z); w.position.copy(F).addScaledVector(away, lerp(5.2, .3, fall) * z - gone * 3.6 * z); w.position.y = F.y - .2; w.scale.set(12 * z, Math.max(.05, HH * up * (1 - .3 * fall) * (1 - .9 * eOut(gone))), 3.2 * z); u.uK.value = 1; u.uP.value.x = .2 + .4 * fall; if (up > .4 && !gone) p.emit(1, w.position.x + D.x * (c.rnd() - .5) * 8 * z, F.y + w.scale.y * .9, w.position.z + D.z * (c.rnd() - .5) * 8 * z, FOAM, z); });
    c.boom(hit, B.chest, 'tide', z * 1.8, { spikes: 21, shake: 2.6, stop: .15, n: 1.4 }); splash(c, hit, F, z * 1.9, T); splash(c, hit + .12, F.clone().addScaledVector(D, 1.5 * z), z * 1.2); groundRing(c, hit, F, 9 * z, T, .6);
    if (B.omen) { const h = c.home(B), r = B.omen.root; c.tw(hit, over - .45, (k) => { r.rotation.y = h.r + eIO(clamp(k * 1.25)) * 6.283 * 2; r.position.y = h.p.y + hump(clamp(k * 1.2)) * .9 * z; }); c.at(over - .44, () => { r.rotation.y = h.r; r.position.y = h.p.y; }); }
    c.every(hit, over - .5, 60, () => { const a = c.t * 15 + c.rnd(), r = B.r + .5 * z; p.emit(1, F.x + Math.cos(a) * r, F.y + (.3 + c.rnd() * 1.4) * z, F.z + Math.sin(a) * r, { ...FOAM, v: [.4, 1.4], g: 3 }, z); }); roll(c, out - .1, over - .2, T, 8 * z, (k) => [lerp(c.dist, -2 * z, eIO(k)), 1.7 * z * Math.sin(k * 3.14), 1 - win(k, .8, 1)]); c.end(over - .15);
  },
  /** The night comes down over somebody, and is tucked in at the sides. */
  coatover(c) {
    const { A, B, p } = c, fx = c.fx, z = clamp(B.s, .95, 2.3), F = B.feet, N = [0x2c3480, 0xfff2c4, 0x100d30], G = [0xffd27a, 0xffffff, 0x3a2f7a], shut = 1.3, over = 2.35;
    c.cam(0, 'cast'); gather(c, A, A.chest || A.mouth, 0, .36, N, S.mote, 44); c.bill('crescent', A.head, 3.6 * A.s, G, [.2, 0, 2], .06, .95, (d, k, u) => { u.uK.value = 1 - win(k, .7, 1); u.uRot.value = -1.57; }); c.cam(.4, 'sky'); c.tw(0, over, () => { const t = c.t; fx.darken(.86 * eIO(win(t, 0, .7)) * (1 - eIO(win(t, over - .6, over))), 0x0f1236); }); c.lit(B, .4, over - .4, [0xb9a8ff, 0xfff2c4, 0x171a4a], .7);
    c.every(.2, over - .4, 40, () => p.emit(1, F.x + (c.rnd() - .5) * 7 * z, F.y + (2 + c.rnd() * 2.6) * z, F.z + (c.rnd() - .5) * 7 * z, STAR, z));
    for (let i = 0; i < 3; i++) c.shell('folds', 'aurora', F, i === 1 ? [0x5d4a94, 0xffe2a0, 0x1a1748] : N, [5 + i * 2, 1.3, i * 5 + 1, 1.25], .42 + i * .07, over - .1, (d, k, u) => { const t = c.t, e = eIO(win(t, .45 + i * .07, shut)), r = lerp(B.r + (3.4 - i * .5) * z, B.r * .95 + (.1 + i * .08) * z, eIn(e)); d.rotation.y = (i % 2 ? -1 : 1) * t * (1.1 + i * .3); d.position.y = F.y + lerp(3.4 * z, 0, eOut(e)); d.scale.set(r, Math.max(.01, (B.h + (1.6 - i * .3) * z) * (1 - .55 * eIO(win(t, shut + .2, over - .2)))), r); u.uK.value = Math.min(1, k * 6) * (1 - win(t, over - .45, over - .12)); });
    c.boom(shut, B.chest, 'gloom', z * 1.6, { style: 'dawn', spikes: 15, shake: 1.5, stop: .13 }); for (let i = 0; i < 3; i++) groundRing(c, shut + i * .1, F, (5 + i * 1.5) * z, i % 2 ? G : N, .6); c.at(shut, () => p.emit(34, B.chest.x, B.chest.y, B.chest.z, { s: [S.spark, S.mote], r: .5, v: [1.4, 5], drag: 1.6, life: [.8, 1.6], sz: [.12, .34], c: [0xfff2c4, 0xffd27a, 0xb9a8ff], add: .6 }, z));
    c.move(B, shut, shut + .3, v(0, -.12 * z, 0), eOut); c.move(B, over - .5, over - .2, v(), eIO); c.end(over - .15);
  },
};
