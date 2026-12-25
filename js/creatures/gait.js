// Feet keep time with the ground: a walk or run plays exactly as fast as the body is being carried along, so no foot ever skates, however fast the game chooses to move it.
/** made: { walk, run }, the metres per second each clip was drawn for. Somewhere the root does not move (sheets, portraits) the clip plays as drawn. most: how much faster than drawn its legs can go. */
export function pace(rig, made, most = 1.8) {
  let x = null, z = 0, v = 0;
  rig.tick((t, dt) => {
    const p = rig.root.position, c = rig.cur, d = x === null || !(dt > 0) ? 0 : Math.hypot(p.x - x, p.z - z) / dt / (rig.root.scale.x || 1); x = p.x; z = p.z;
    if (!made[c.name]) { v = 0; return; } if (d > 0.04 && d < 9) v = v ? v + (d - v) * Math.min(1, dt * 7) : d; c.speed = v ? Math.min(most, Math.max(0.35, v / made[c.name])) : 1;
  });
}
/** Moves everything a kit has been given along z, so that the finished body stands in the middle of its own length (the battle camera makes room for the longer end on both sides). Call it just before finish(). */
export function recentre(K, dz) {
  const T = K.M.body.clone().makeTranslation(0, 0, dz); for (const [n, M] of Object.entries(K.M)) if (n !== 'body') M.premultiply(T);
  for (const [n, up] of Object.entries(K.up)) if (up === 'body') { const b = K.rig.bones[n]; b.position.z += dz; K.rig.rest.get(b).p.z += dz; }
  for (const P of K.parts) if (!P.local) P.at = P.at ? T.clone().multiply(P.at) : T;
}
