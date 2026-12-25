// Plain shapes for whatever the builders have not delivered yet, so that the land can be walked and tested without them. Draws nothing that the real thing already gives.
import { geo } from '../world/util.js';
import { HOUSES, BREAKWATER, QUAY, FLIGHTS, CHIMNEYS, kilnAt, TOWER } from './plots.js';
import { JETTY, KILN, LAMP, MESA, SLIPWAY, TOPMAST } from './layout.js';

export function standIns(kit) {
  const { solid, phys, glow, gates, spots } = kit, WOOD = 0x8a6a4c, STONE = 0xb79a86;
  /** A slab that shuts a way and slides down out of it. */
  const door = (id, x, z, ry, w, h, y) => { if (gates[id]) return; const c = phys.box({ x, z, hx: w / 2, hz: 0.4, ry, y0: y - 1, y1: y + h, cam: true }), f = glow.frame(x, y, z, ry); f.box(0xd8a03c, w, 0.12, 0.3, 0, 0.06, 0, 0, 0, 0, { ink: false }); gates[id] = { open: false, set(o) { this.open = !!o; c.on = !o; } }; };
  if (!gates.slipway) {
    const B = BREAKWATER, b = (z0, z1) => { const z = (z0 + z1) / 2, L = z1 - z0; solid.frame(B.x, 0, z).box(STONE, B.w, B.top - 2, L, 0, (B.top + 2) / 2, 0); phys.box({ x: B.x, z, hx: B.w / 2, hz: L / 2, y0: 0, y1: B.top, cam: true }); }; b(B.z0, SLIPWAY.z - 3.2); b(SLIPWAY.z + 3.2, B.z1); door('slipway', B.x, SLIPWAY.z, Math.PI / 2, 6.6, 5.4, kit.y(B.x, SLIPWAY.z));
    for (let i = 1; i < QUAY.length; i++) { const [ax, az] = QUAY[i - 1], [bx, bz] = QUAY[i], L = Math.hypot(bx - ax, bz - az); solid.frame((ax + bx) / 2, 2.4, (az + bz) / 2, Math.atan2(bx - ax, bz - az)).box(STONE, 1, 3.2, L, 0, 0, 0); }
    for (const h of HOUSES) { solid.frame(h.x, kit.y(h.x, h.z), h.z, h.ry).add(geo.cyl(8, 0.4), h.paint, 0, h.h / 2, 0, 0, 0, 0, h.w * 0.52, h.h, h.d * 0.52); phys.box({ x: h.x, z: h.z, hx: h.w / 2, hz: h.d / 2, ry: h.ry, y0: 0, y1: 4 + h.h, cam: true }); }
    solid.frame(TOWER.x, 4, TOWER.z).cyl(WOOD, TOWER.r, TOWER.h, 0, TOWER.h / 2, 0); phys.cyl({ x: TOWER.x, z: TOWER.z, r: TOWER.r, y1: 4 + TOWER.h, cam: true }); solid.frame(-74, 4, -6).cyl(STONE, 4, 0.8, 0, 0.4, 0); phys.cyl({ x: -74, z: -6, r: 4, y1: 4.8 });
  }
  if (phys.deck(-120, JETTY.z, 9) < 0) { const L = JETTY.x0 - JETTY.x1; solid.frame((JETTY.x0 + JETTY.x1) / 2, JETTY.y, JETTY.z).box(WOOD, L, 0.3, JETTY.w, 0, -0.15, 0); phys.box({ x: (JETTY.x0 + JETTY.x1) / 2, z: JETTY.z, hx: L / 2, hz: JETTY.w / 2, y0: JETTY.y - 0.6, y1: JETTY.y, surface: 'wood' }); }
  if (!gates.kiln) {
    const y = kit.y(KILN.x, KILN.z), f = solid.frame(KILN.x, y, KILN.z, KILN.ry), wall = (lx, lz, hx, hz) => { const [x, z] = kilnAt(lx, lz); f.box(STONE, hx * 2, 6, hz * 2, lx, 3, lz); phys.box({ x, z, hx, hz, ry: KILN.ry, y0: y - 1, y1: y + 6, cam: true }); };
    wall(0, -6.3, 10, 0.3); wall(-9.8, 0, 0.3, 6.5); wall(9.8, 0, 0.3, 6.5); wall(-6, 6.3, 4, 0.3); wall(6, 6.3, 4, 0.3); const [dx, dz] = kilnAt(0, 6.3); door('kiln', dx, dz, KILN.ry, 4, 3.4, y); for (const [lx, lz, r] of CHIMNEYS) { const [x, z] = kilnAt(lx, lz); solid.frame(x, y, z).add(geo.cyl(10, 0.6), STONE, 0, 9, 0, 0, 0, 0, r, 18, r); phys.cyl({ x, z, r, y0: y - 1, y1: y + 18, cam: true }); }
    const spot = (n, lx, lz, ry = 0) => { const [x, z] = kilnAt(lx, lz); spots[n] ||= Object.assign(kit.v(x, y, z), { ry }); }; spot('hallShard', -7, -4); spot('hallChest', 7.4, -4.4, 2.5); spot('hall', 0, 0, 2.54); spot('kilnDoor', 0, 9, 2.54); kit.inHold ||= (p) => { const x = p.x - KILN.x, z = p.z - KILN.z, c = Math.cos(KILN.ry), s = Math.sin(KILN.ry); return Math.abs(x * c - z * s) < 10 && Math.abs(x * s + z * c) < 6.5 && p.y < y + 6; };
  }
  if (!gates.stair) {
    for (const [x, za, zb, ya, yb] of FLIGHTS) { const L = Math.abs(zb - za), up = zb > za ? 1 : -1, z = (za + zb) / 2; solid.frame(x, (ya + yb) / 2, z, 0, -up * Math.atan2(yb - ya, L)).box(STONE, 2.4, 0.5, Math.hypot(L, yb - ya), 0, -0.25, 0); phys.box({ x, z, hx: 1.3, hz: L / 2, y0: 0, y1: up > 0 ? ya : yb, y1b: up > 0 ? yb : ya }); phys.box({ x: x + 1.2, z: zb + up * 1.2, hx: 2.6, hz: 1.2, y0: 0, y1: yb }); solid.frame(x + 1.2, yb, zb + up * 1.2).box(STONE, 5.2, 0.4, 2.4, 0, -0.2, 0); }
    door('stair', FLIGHTS[0][0], FLIGHTS[0][1] - 0.6, 0, 3, 3, 6); const y = MESA.y; solid.frame(LAMP.x, y, LAMP.z).add(geo.cyl(14, 0.8), 0xe8d3b6, 0, 12, 0, 0, 0, 0, 4.6, 24, 4.6); phys.cyl({ x: LAMP.x, z: LAMP.z, r: 4.6, y0: y - 2, y1: y + 24, cam: true }); solid.frame(LAMP.x, y + 29, LAMP.z, Math.PI / 2, 0.5).ball(0x9fe6d8, 4.5, 4.5, 0.9, 0, 0, 0);
  }
  if (!spots.ledgeShard) { const y = 14.5, x = 56.6, z = -47.6; solid.frame(x, y, z, 0.75).box(WOOD, 13, 0.6, 4.2, 0, -0.3, 0); phys.box({ x, z, hx: 6.5, hz: 2.1, ry: 0.75, y0: y - 0.8, y1: y, surface: 'wood' }); spots.ledgeShard = kit.v(x - 1.6, y, z + 1.2); spots.ledgeChest = Object.assign(kit.v(x + 1.8, y, z - 1.4), { ry: 2 }); }   // clear of the wind at (50, -40)
  if (!spots.topShard) { const { x, z } = TOPMAST, y = kit.y(x, z); solid.frame(x, y, z).cyl(WOOD, 0.3, 14, 0, 6, 0); phys.cyl({ x, z, r: 0.35, y0: y - 1, y1: y + 12 }); spots.topShard = kit.v(x + 1.5, kit.y(x + 1.5, z + 1), z + 1); }
}
