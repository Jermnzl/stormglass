// The builders' ground plan: what they put where, and how the land has to lie under it. Pure data, no imports, so that the land can be shaped from it.
// x east, z south, metres. ry is the way a front faces (0 = south, 1.57 = east). Heights are what we draw for until the real land says otherwise.

/** Upturned ships. kind 'long': the keel runs along the front (w long, d deep). kind 'sawn': cut off square, the cut is the front and the bow goes away behind it (w wide, d long). */
export const HOUSES = [
  { id: 'well', kind: 'sawn', x: -75.4, z: -24.2, ry: 0.03, w: 7.6, d: 13, h: 7.6, wall: 2.1, paint: 0x3f7f86, band: 0xf1e6cf, trim: 0x4a382e, door: 0xc8402f, sign: 'bucket' },       // the well-warden's: omens are mended here
  { id: 'anchor', kind: 'long', x: -88.6, z: -18.6, ry: 0.8, w: 13, d: 6, h: 6.8, wall: 2.5, paint: 0xa84a36, boot: 0x5f8f86, band: 0xf1e6cf, trim: 0x3e4a4e, door: 0x2c6a74, guns: true, sign: 'anchor', dx: 0.4, awning: [0x2c6a74, 0xf4ecd8] },        // the inn
  { id: 'quay', kind: 'sawn', x: -92, z: -5.4, ry: 1.52, w: 6, d: 9.4, h: 6, wall: 1.7, paint: 0xd9b26a, boot: 0x8f4a3c, band: 0x3f5a60, trim: 0x4a382e, door: 0x6b4a8c, front: 0xe9d3b0 },
  { id: 'loft', kind: 'long', x: -80.6, z: 13.4, ry: 2.8, w: 11.4, d: 5.4, h: 6, wall: 2.2, paint: 0x5a6f78, boot: 0xb5654a, band: 0xe6b9a6, trim: 0x3b332f, door: 0xd8a03c, bow: 'left', sign: 'needle', dx: -0.6 },          // the sailmaker's
  { id: 'glazier', kind: 'sawn', x: -65, z: 13.6, ry: -2.7, w: 5.8, d: 9, h: 5.7, wall: 1.6, paint: 0x7d4a63, boot: 0x6f9c8a, band: 0xf4d9a8, trim: 0x4a382e, door: 0x3f7f86, front: 0xf3d3c4, sign: 'drop', signAt: -1.9 },
  { id: 'rope', kind: 'long', x: -55.4, z: 7.6, ry: -1.92, w: 10.6, d: 5.2, h: 5.6, wall: 2.1, paint: 0xe8dcc0, boot: 0x5d7f86, band: 0xb5553c, trim: 0x4f5a5a, door: 0x5f7d3a, sign: 'knot', dx: 0.5, lights: [-3, -1.5, 2.2] },
  { id: 'tully', kind: 'sawn', x: -66.2, z: -21.8, ry: 1.25, w: 5, d: 6.6, h: 4.9, wall: 1.2, paint: 0x8aa39a, boot: 0xa84a36, band: 0xd8a03c, trim: 0x4a382e, door: 0xd8a03c, front: 0xdfe5df },
  { id: 'far', kind: 'sawn', x: -71.6, z: 29, ry: -2.5, w: 5.2, d: 7.6, h: 5, wall: 1.3, paint: 0x4a3b36, boot: 0xb5654a, band: 0x9fc1bd, trim: 0x6b5443, door: 0xd9688a, front: 0xe6d3b8 },
  { id: 'north', kind: 'sawn', x: -99.6, z: -23, ry: 1.0, w: 5.4, d: 8, h: 5.2, wall: 1.4, paint: 0x9c6a4a, boot: 0x5f8f86, band: 0xf1e6cf, trim: 0x4a382e, door: 0x3f7f86, front: 0xe9dcae },
];
/** The bow of a great ship, stood on end: the town's bell tower. */
export const TOWER = { x: -62, z: -12.6, r: 2.9, h: 15 };
/** The old harbour's edge, town on its left hand going north to south, the dry basin on its right. Steps where the way from Far Landing comes up. */
export const QUAY = [[-104, -22], [-98.6, -10.5], [-97.2, 1], [-88.4, 3.6], [-88.2, 13.4], [-88.6, 21.5], [-80, 31]];
export const QUAYSTEPS = { x: -88.3, z: 8.6, w: 5.4 };
/** The bay's breakwater, now the wall between the town and the dunes. The slipway gate stands in it at SLIPWAY. */
export const BREAKWATER = { x: -47, z0: -31, z1: 25, top: 9.6, w: 3.4 };
/** The kiln, seen from its hall: +z is out through the door into the yard. `kilnAt` turns that into the map's x and z. */
export const kilnAt = (lx, lz) => [82 + lx * 0.825336 + lz * -0.564642, -74 - lx * -0.564642 + lz * 0.825336];
export const CHIMNEYS = [[-15, 9.6, 3.6], [14.6, 7.4, 3.2], [3.6, -11.6, 3.3]];      // in the kiln's own metres: x, z, foot
/** Three flights up the west face of the mesa, each further in and 4.7 m higher than the last: x of its middle, z it starts from, z it ends at, height there. */
export const FLIGHTS = [[78.2, 13.6, 2.4, 6, 10.7], [80.8, 2.4, 13.6, 10.7, 15.4], [83.4, 13.6, 5.2, 15.4, 20]];
/** Where the land should be level: x, z, radius, height, and how far the edge takes to fall away. */
export const PADS = [
  { x: -107, z: 22, r: 8, y: 1.1, sh: 4 }, { x: -92.8, z: 8, r: 5, y: 1.5, sh: 4 }, { x: -74, z: -6, r: 15, y: 4, sh: 4 }, { x: -57, z: -19, r: 6.5, y: 4.2, sh: 4 }, { x: -50.5, z: -4, r: 5, y: 4.2, sh: 3 },
  ...HOUSES.map((h) => ({ x: h.x, z: h.z, r: Math.hypot(h.w, h.d) * 0.46, y: 4, sh: 3 })),
  { x: 76.1, z: -68.9, r: 20, y: null, sh: 4 },                                        // kiln hall and yard: one level, whatever height suits
  { x: 73.5, z: 8, r: 7.5, y: 6, sh: 3 }, { x: 102, z: 8, r: 18, y: 20, sh: 2 },          // the stair's foot; the mesa
];
