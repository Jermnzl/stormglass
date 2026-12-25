// Gannet's Rest as data: coastline, cliffs, paths, pads, cave, and where everything stands. No rendering here.
// x runs west to east, z north to south, y up. Sea level is y = 0.
import { clamp, lerp, smooth, vnoise, polyDist } from './util.js';

export const BOUNDS = { minX: -134, maxX: 137, minZ: -92, maxZ: 78 };
export const GRID = { x0: -165, z0: -126, cell: 1.5, nx: 216, nz: 168 };

const COAST = [[-126, 6], [-120, -16], [-108, -30], [-90, -42], [-64, -46], [-38, -48], [-12, -50], [14, -46], [40, -46], [58, -42], [66, -32], [73, -27], [80, -16], [81, -4], [81, 12], [78, 26], [72, 40], [60, 52], [42, 60], [22, 65], [0, 64], [-18, 66], [-34, 64], [-46, 59], [-56, 50], [-64, 45], [-78, 44], [-102, 44], [-112, 48], [-116, 58], [-126, 60], [-132, 46], [-131, 24]];
const PLATEAU = [[-122, -14], [-114, -36], [-94, -52], [-66, -58], [-38, -60], [-12, -62], [14, -58], [40, -60], [60, -58], [72, -46], [75, -32], [74, -18], [73, -4], [69, 6], [56, 4], [46, 8], [38, 18], [28, 26], [12, 25], [0, 29], [-12, 24], [-24, 18], [-36, 8], [-46, -4], [-58, -12], [-66, -22], [-86, -27], [-106, -24]];

export const STACK = { x: 115, z: -4, r: 20.5, y: 13.4 };
export const ARENA = { x: 107, z: -3, r: 9 };
export const LIGHT = { x: 124.5, z: -9, r: 4.6, h: 35 };
export const SHRINE = { x: 58, z: -33, r: 9.5, y: 17.4 };
export const BELLYARD = { x: -104, z: -9, r: 9 };
export const SQUARE = { x: -86, z: 16, r: 9 };
export const NEEDLE = { x: 0, z: -82, r: 5.5, y: 20 };
export const CRAG = { x: 40, z: -48, r: 4.4, y: 25 };
export const LEDGE = { x: 23, z: 30, r: 3.4, y: 8.6 };
export const ARCH = { x: -18, z: 45, ry: 0.35 };
export const GATE = { x: -57.5, z: 14, w: 5 };
/** Broken bridge: near deck a-b, gap b-c (14 m), far deck c-d. */
export const CAUSEWAY = { a: [70, -22.6], b: [80, -18.8], c: [93.1, -13.8], d: [99.5, -11.4], ya: 16.9, yb: 16.7, yc: 13.9, yd: 13.5, hw: 1.9 };
export const WRECK = { x: 24, z: 51, ry: -Math.PI / 2 - 0.1 }; // local +z points to the bow (west)
export const STALLS = [[-82, 34.2, 0.05], [-77.2, 34.8, -0.08], [-105.2, 37.4, 0.5]]; // x, z, facing: fish, floats, fruit
export const JETTY = { x: -90, z0: 40.5, z1: 70, hw: 1.6, y: 1.55 };

export const HOUSES = [ // front faces local +z; h is the eaves height
  { id: 'inn', x: -86, z: 1.5, ry: 0.04, w: 10.5, d: 7, h: 5.8, wall: 0xece2c8, door: 0x2c6a74, trim: 0x4a3a30, two: true },
  { id: 'home', x: -100, z: 19.5, ry: 1.5, w: 7, d: 6, h: 3.5, wall: 0xf1eadb, door: 0xc8402f, trim: 0x3f4a50 },
  { id: 'net', x: -99, z: 31, ry: 0.25, w: 6.4, d: 5.8, h: 3.2, wall: 0x9fc1bd, door: 0xd8a03c, trim: 0x3a4a4a },
  { id: 'chandler', x: -71, z: 25.5, ry: -2.75, w: 7, d: 6, h: 4.9, wall: 0xe6b9a6, door: 0x24384a, trim: 0x4a3a30, two: true },
  { id: 'smoke', x: -69.5, z: 4, ry: 0.18, w: 6.6, d: 6, h: 3.4, wall: 0xe9dcae, door: 0x5f7d3a, trim: 0x4a3a30 },
  { id: 'tall', x: -112, z: 8, ry: 1.25, w: 6, d: 6, h: 5.6, wall: 0xdfe5df, door: 0xd9688a, trim: 0x38505c, two: true },
  { id: 'oda', x: -117, z: -11, ry: 1.6, w: 8, d: 6.4, h: 3.8, wall: 0xcfc4ae, door: 0xd8a03c, trim: 0x3b332f },
  { id: 'upper', x: -89, z: -13.5, ry: 0.06, w: 6.6, d: 5.6, h: 3.3, wall: 0xf1eadb, door: 0x6b4a8c, trim: 0x3f4a50 },
  { id: 'gran', x: -74.5, z: -12, ry: -0.16, w: 6.2, d: 5.6, h: 3.1, wall: 0xf3d9d2, door: 0x2c6a74, trim: 0x4a3a30 },
  { id: 'boat', x: -113, z: 33.5, ry: 0.5, w: 6.6, d: 7.4, h: 3.4, wall: 0x7d8c8a, door: 0x33434a, trim: 0x33302c, shed: true },
];

// carved ways: [x, z, y]; hw half width, sh shoulder, paint 'dirt' | 'cobble'
export const WAYS = [
  { pts: [[-60, 14, 4], [-55, 14.5, 4], [-47, 19, 3.6], [-37, 30, 2.7], [-27, 40, 2.1]], hw: 2, sh: 5, paint: 'dirt' },
  { pts: [[46, 37, 2.4], [56, 29, 5], [61, 18, 8.6], [56, 7, 12], [50, -4, 14.6], [54, -15, 16.4], [58, -24, 17.4]], hw: 2.1, sh: 4.2, paint: 'dirt' },
  { pts: [[3, 39, 2.4], [-6, 30, 5], [-14, 21, 8.5], [-22, 11, 11.8], [-26, 1, 13.4]], hw: 1.7, sh: 3.4, paint: 'dirt' },
  { pts: [[60, -27, 17.4], [66, -24.2, 17.1], [72, -21.9, 16.8]], hw: 2, sh: 3, paint: 'dirt' },
  { pts: [[98, -12, 13.4], [102, -9, 13.4]], hw: 1.8, sh: 2, paint: 'dirt' },
];
export const TRAILS = [ // paint only
  { pts: [[-27, 40], [-18, 45], [-4, 45], [10, 42], [30, 42], [46, 37]], hw: 1.5, paint: 'dirt', w: 0.62 },
  { pts: [[52, -10], [36, -20], [16, -14], [-6, -8], [-26, 1], [-40, -14], [-54, -28], [-76, -38], [-104, -34]], hw: 1, paint: 'dirt', w: 0.85 },
  { pts: [[52, -28], [44, -36], [28, -40], [4, -42], [-14, -42]], hw: 0.8, paint: 'dirt', w: 0.8 },
  { pts: [[-86, 16], [-78, 15.4], [-66, 14.4], [-56, 14]], hw: 2, paint: 'cobble', w: 1 },
  { pts: [[-88, 22], [-89.5, 32], [-90, 42]], hw: 1.9, paint: 'cobble', w: 1 },
  { pts: [[-112, 40.5], [-100, 39], [-90, 38.5], [-78, 39], [-66, 40]], hw: 3, paint: 'cobble', w: 1 },
  { pts: [[-92, 10], [-98, 5], [-102.5, -2], [-104, -9]], hw: 1.5, paint: 'cobble', w: 1 },
  { pts: [[-98, -7.5], [-88, -7.6], [-76, -6.4], [-68, -4], [-64, -6]], hw: 1.2, paint: 'dirt', w: 0.95 },
];
const PADS = [
  { ...SQUARE, sh: 4, y: 4 }, { ...BELLYARD, sh: 4, y: 6.7 }, { ...SHRINE, sh: 3 },
  ...HOUSES.map((h) => ({ x: h.x, z: h.z, r: Math.hypot(h.w, h.d) * 0.42, sh: 2.6 })),
  { x: -44, z: -22, r: 6, sh: 5 }, { x: 10, z: -22, r: 6, sh: 5 }, { x: -34, z: 44, r: 6, sh: 4, y: 1.9 }, { x: 44, z: 46, r: 6, sh: 4, y: 1.7 },
  { x: 24, z: 51, r: 9, sh: 7, y: 1.15 }, { x: 8, z: 49, r: 6, sh: 5, y: 1.25 }, { x: 78, z: 2, r: 3.4, sh: 3, y: 0.5 },
];
const POOLS = [[-31, 58, 3.4], [-25, 55, 2.4], [-22, 60.5, 3], [-13, 58, 2.6], [-36, 53.5, 2]];
const BAR = [[79, 27], [86, 10], [87.5, -8], [86.5, -20], [80, -27]];

export const SEAROCKS = [[-62, 73, 2.6], [-20, 75, 2.2], [52, 68, 2.8], [70, 58, 2.2], [94, 32, 3.4], [100, 24, 2.4], [-129, 66, 3], [-70, 60, 2], [84, 44, 2.4], [30, -76, 3], [-44, -74, 3.4], [84, -46, 3]];
export const TALL = [ // tall grass where omens hide: x, z, r
  [-34, 22, 5], [-8, 38, 4.6], [36, 32, 5.5], [50, 45, 4.5], [-32, -10, 8], [-10, -26, 8.5], [16, -3, 7.5], [28, -30, 8], [-48, -38, 7], [46, -34, 5], [68, -38, 4.5], [118, 9, 4], [0, 12, 6], [-104, -40, 5],
];

// sea cave under the shrine headland: capsules [x, z, r]
const CAVE = [[82, 2.5, 3.2], [74, 0, 3.1], [66, -5, 3], [58, -9.5, 4.2], [48, -19, 8.6]];
export const CAVEROOM = { x: 48, z: -19, r: 8.6 };
export function caveSdf(x, z) {
  if (x < 36 || x > 87 || z < -31 || z > 9) return 9;
  let d = 9;
  for (let i = 0; i < CAVE.length - 1; i++) {
    const [ax, az, ar] = CAVE[i], [bx, bz, br] = CAVE[i + 1], ex = bx - ax, ez = bz - az, t = clamp(((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez));
    d = Math.min(d, Math.hypot(x - ax - ex * t, z - az - ez * t) - lerp(ar, br, t));
  }
  return d + (vnoise(x * 0.45, z * 0.45) - 0.5) * 1.1;
}
export function caveFloor(x, z) {
  const d = Math.hypot(x - 46, z + 21), pool = (1 - smooth(2.2, 4.6, d)) * 0.95;
  return lerp(0.75, 0.5, smooth(60, 78, x)) + (vnoise(x * 0.5, z * 0.5) - 0.5) * 0.25 - pool;
}
/** Ceiling height above the floor at signed distance s (negative inside). */
export function caveHead(x, z, s) {
  const big = 1 - smooth(4, 12, Math.hypot(x - 48, z + 19)), r = lerp(3.1, 8.2, big), t = clamp(1 + s / r), H = lerp(4.9, 9.2, big);
  return H * (1 - t * t * t * t);
}
export const CAVE_TOP = 10.4;

function along(pts, x, z) { // nearest point on a polyline: [distance, y]
  let bd = Infinity, by = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1], ex = b[0] - a[0], ez = b[1] - a[1], t = clamp(((x - a[0]) * ex + (z - a[1]) * ez) / (ex * ex + ez * ez)), d = Math.hypot(x - a[0] - ex * t, z - a[1] - ez * t);
    if (d < bd) { bd = d; if (a.length > 2) by = lerp(a[2], b[2], t); }
  }
  return [bd, by];
}
const cliff = (d, w) => { const t = clamp(0.5 - d / w); return t * t * (3 - 2 * t); }; // 1 inside, 0 outside

function townHeight(z) { return lerp(lerp(2, 4, 1 - smooth(25, 32, z)), 6.7, 1 - smooth(-3, 5, z)); }

function ground(x, z) {
  const wx = x + (vnoise(x * 0.055 + 3, z * 0.055) - 0.5) * 7 + (vnoise(x * 0.21 + 9, z * 0.21) - 0.5) * 3.2, wz = z + (vnoise(x * 0.055, z * 0.055 + 40) - 0.5) * 7 + (vnoise(x * 0.21, z * 0.21 + 21) - 0.5) * 3.2;
  const tw = (1 - smooth(-60, -52, x)) * smooth(-34, -22, z), k = 1 - tw * 0.85; // the coast is tidier round the harbour
  const dc = -polyDist(COAST, lerp(x, wx, k), lerp(z, wz, k)), dp = polyDist(PLATEAU, lerp(x, wx, 0.75), lerp(z, wz, 0.75));
  let y;
  if (dc > 0) {
    y = 2.7 * (1 - Math.exp(-dc / 13)) + (vnoise(x * 0.12, z * 0.12) - 0.5) * 0.7 * smooth(6, 18, dc);
    if (tw > 0) y = lerp(y, Math.min(townHeight(z), dc * 1.1 + 0.2), tw);
  } else { y = Math.max(-9, dc * lerp(0.13, 0.42, tw) - smooth(9, 26, -dc) * 4); }
  y += smooth(24, 34, x) * smooth(18, 34, z) * smooth(12, 24, dc) * 0.6;
  const bar = along(BAR, x, z)[0]; y = Math.max(y, lerp(-0.3, -9, smooth(4, 13, bar)) + (vnoise(x * 0.3, z * 0.3) - 0.5) * 0.3);
  for (const [px, pz, r] of POOLS) y = lerp(y, -0.28, 1 - smooth(r * 0.55, r, Math.hypot(x - px, z - pz) + (vnoise(x, z) - 0.5) * 1.2));
  for (const [px, pz, r] of SEAROCKS) if (Math.abs(x - px) < 9 && Math.abs(z - pz) < 9) y = Math.max(y, 1 - Math.hypot(x - px, z - pz) * (1.1 / r) * 1.2);
  const plat = 12.4 + vnoise(x * 0.035 + 5, z * 0.035) * 3 + 3 * smooth(14, 56, x) + 1.6 * smooth(-70, -108, x);
  y = lerp(y, Math.max(plat, y), cliff(dp, 2.8));
  y = lerp(y, LEDGE.y, cliff(Math.hypot(x - LEDGE.x, z - LEDGE.z) - LEDGE.r - (vnoise(x * 0.5, z * 0.5) - 0.5), 1.8) * (y < LEDGE.y ? 1 : 0));
  const wob = (vnoise(x * 0.18, z * 0.18) - 0.5) * 3.4;
  y = lerp(y, CRAG.y, cliff(Math.hypot(x - CRAG.x, z - CRAG.z) - CRAG.r + wob * 0.3, 2.4));
  y = lerp(y, NEEDLE.y, cliff(Math.hypot(x - NEEDLE.x, z - NEEDLE.z) - NEEDLE.r + wob * 0.4, 2.6));
  y = lerp(y, STACK.y, cliff(Math.hypot(x - STACK.x, z - STACK.z) - STACK.r + wob, 2.8));
  return y;
}

/** Builds the height grid, splat weights and shoreline distance used by physics, terrain, water and grass. */
export function buildField() {
  const { x0, z0, cell, nx, nz } = GRID, W = nx + 1, H = nz + 1, n = W * H;
  const h = new Float32Array(n), sand = new Uint8Array(n), grass = new Uint8Array(n), dirt = new Uint8Array(n), cobble = new Uint8Array(n), lawn = new Float32Array(n), tall = new Float32Array(n);
  const pads = PADS.map((p) => ({ ...p, y: p.y ?? (p.x < -60 ? Math.max(ground(p.x, p.z), townHeight(p.z)) : ground(p.x, p.z)) }));
  for (let j = 0, i = 0; j < H; j++) for (let a = 0; a < W; a++, i++) {
    const x = x0 + a * cell, z = z0 + j * cell; let y = ground(x, z), dw = 0, cw = 0;
    const edge = (vnoise(x * 0.6, z * 0.6) - 0.5) * 1.2;
    if (x > -136 && x < 140 && z > -96 && z < 80) {
      for (const p of pads) { const d = Math.hypot(x - p.x, z - p.z); if (d < p.r + p.sh) y = lerp(p.y, y, smooth(p.r, p.r + p.sh, d)); }
      for (const w of WAYS) { const [d, py] = along(w.pts, x, z); if (d < w.hw + w.sh) { y = lerp(py, y, smooth(w.hw, w.hw + w.sh, d)); dw = Math.max(dw, 1 - smooth(w.hw - 0.7, w.hw + 0.7, d + edge)); } }
      for (const t of TRAILS) { const d = along(t.pts, x, z)[0], v = (1 - smooth(t.hw - 0.6, t.hw + 0.8, d + edge)) * t.w; if (t.paint === 'dirt') dw = Math.max(dw, v); else cw = Math.max(cw, v); }
      cw = Math.max(cw, 1 - smooth(SQUARE.r - 1, SQUARE.r + 0.6, Math.hypot(x - SQUARE.x, z - SQUARE.z) + edge), 1 - smooth(5.4, 6.8, Math.hypot(x - BELLYARD.x, z - BELLYARD.z) + edge));
      cw = Math.max(cw, 1 - smooth(6, 7.4, Math.hypot(x - SHRINE.x, z - SHRINE.z) + edge));
      if (Math.hypot(x - ARENA.x, z - ARENA.z) < ARENA.r + 1.5) { y = STACK.y; cw = 1; }
    }
    h[i] = y;
    const town = x < -58 && z > -24 && z < 46 ? 1 : 0, hi = y > 7 ? 1 : 0;
    const g = Math.max(hi, town * smooth(1.6, 2.3, y), smooth(2.2, 2.85, y + (vnoise(x * 0.16 + 7, z * 0.16) - 0.5) * 1.9));
    grass[i] = g * 255; sand[i] = (1 - g) * 255; dirt[i] = clamp(dw) * 255; cobble[i] = clamp(cw) * 255;
    let ta = 0; for (const [tx, tz, r] of TALL) ta = Math.max(ta, 1 - smooth(r - 1.6, r + 0.4, Math.hypot(x - tx, z - tz) + (vnoise(x * 0.5, z * 0.5) - 0.5) * 2.4));
    const open = (1 - clamp(dw * 1.4)) * (1 - clamp(cw * 1.6));
    tall[i] = ta * open; lawn[i] = clamp(g * open);
  }
  // no grass on steep ground or inside buildings and the arena; thrift grows near cliff edges and in noise drifts
  const flower = new Float32Array(n);
  for (let j = 1, i; j < nz; j++) for (let a = 1; a < nx; a++) {
    i = j * W + a; const x = x0 + a * cell, z = z0 + j * cell, sl = Math.max(Math.abs(h[i + 1] - h[i - 1]), Math.abs(h[i + W] - h[i - W])) / (2 * cell), flat = 1 - smooth(0.55, 0.95, sl);
    let clear = flat; for (const b of HOUSES) if (Math.abs(x - b.x) < 6 && Math.abs(z - b.z) < 6 && Math.hypot(x - b.x, z - b.z) < Math.min(b.w, b.d) * 0.72) clear = 0;
    if (Math.hypot(x - LIGHT.x, z - LIGHT.z) < 6 || STALLS.some((s) => Math.hypot(x - s[0], z - s[1]) < 2.2)) clear = 0; // blades came up through the counters
    lawn[i] *= clear; tall[i] *= clear;
    const nf = vnoise(x * 0.11 + 31, z * 0.11), wild = x > -56 || z < -26 ? 1 : 0.35;
    flower[i] = lawn[i] * smooth(0.56, 0.74, nf + (h[i] > 7 ? 0.08 : 0)) * wild * (1 - tall[i]);
  }
  // distance to the waterline (positive in the sea, negative inland), exact Euclidean
  const floor = new Float32Array(n);
  for (let j = 0, i = 0; j < H; j++) for (let a = 0; a < W; a++, i++) { const x = x0 + a * cell, z = z0 + j * cell; floor[i] = caveSdf(x, z) < 0 ? Math.min(h[i], caveFloor(x, z)) : h[i]; }
  const shore = edt(floor, W, H, (v) => v > 0), inland = edt(floor, W, H, (v) => v <= 0), wade = edt(floor, W, H, (v) => v > -0.8);
  for (let i = 0; i < n; i++) { shore[i] = shore[i] > 0 ? shore[i] * cell - 0.5 * cell + clamp(-floor[i] * 2) * 0.4 : -inland[i] * cell + 0.5 * cell; wade[i] = Math.max(0, wade[i] - 0.5) * cell; }
  return { ...GRID, W, H, h, sand, grass, dirt, cobble, lawn, tall, flower, shore, wade };
}

/** Exact distance transform in cells to the nearest cell where test(v) holds. */
export function edt(src, W, H, test) {
  const BIG = 1e6, d = new Float32Array(W * H), f = new Float32Array(Math.max(W, H)), v = new Int32Array(f.length), z = new Float32Array(f.length + 1), out = new Float32Array(f.length);
  for (let i = 0; i < d.length; i++) d[i] = test(src[i]) ? 0 : BIG;
  const pass = (n, get, set) => {
    for (let q = 0; q < n; q++) f[q] = get(q);
    let k = 0; v[0] = 0; z[0] = -1e9; z[1] = 1e9;
    for (let q = 1; q < n; q++) { let s; do { const r = v[k]; s = (f[q] + q * q - f[r] - r * r) / (2 * q - 2 * r); } while (s <= z[k] && --k > -1); k++; v[k] = q; z[k] = s; z[k + 1] = 1e9; }
    k = 0; for (let q = 0; q < n; q++) { while (z[k + 1] < q) k++; out[q] = (q - v[k]) ** 2 + f[v[k]]; }
    for (let q = 0; q < n; q++) set(q, out[q]);
  };
  for (let x = 0; x < W; x++) pass(H, (q) => d[q * W + x], (q, val) => { d[q * W + x] = val; });
  for (let y = 0; y < H; y++) pass(W, (q) => d[y * W + q], (q, val) => { d[y * W + q] = val; });
  for (let i = 0; i < d.length; i++) d[i] = Math.sqrt(d[i]);
  return d;
}

/** Named places. y is filled in from the ground unless given. ry is the way to face. */
export const PLACES = {
  spawn: { x: -90.6, z: 19.6, ry: 1.7 }, odaYard: { x: -104, z: -5.5, ry: 0 }, locker: { x: -106.6, z: -10.5, ry: 0.5 },
  townGate: { x: -62, z: 14.3, ry: 1.57 }, wreck: { x: 11.5, z: 45, ry: 1.2 }, shrine: { x: 58, z: -27.5, ry: 3.14 },
  seaCave: { x: 80, z: 2, ry: -1.7 }, arena: { x: ARENA.x - 3.6, z: ARENA.z, ry: 1.57 }, arenaFoe: { x: ARENA.x + 3.6, z: ARENA.z, ry: -1.57 },
};
export const STONES = [[-42.5, 21.5, 0.9], [-27, 62, 0.2], [0, -83.5, 0.1], [45.5, -25.5, 0.6], [58, -37.5, 0]];
export const SHARDS = [[-90, 68.5, 'top'], [-124, 53], [-72, -45], [-18, 45, 'arch'], [7, 51.5], [0, 0, 'nest'], [-36, -27], [23, 30.5], [80.5, -22], [63, -6.5, 'cave'], [78.8, -19.3, 'top'], [131, -12]];
export const CHESTS = [[-116.1, 30.3, 3.64], [0, 0, 0, 'castle'], [43, -14.5, 2.2, 'cave'], [40, -48, 2.4], [-112, -30, 1.2], [-15, -46.5, 0.2], [76.5, 27, -0.6], [123, 10.5, 2.6]];
/** Where people spend their day, and which way they face until you come near (0 = south, 1.57 = east). Dry level ground, clear of paths and doorways,
 *  with room on every side to walk up and talk. see: what their eyes rest on meanwhile (x, metres up, z). post: something thin beside them that is drawn but
 *  not solid, so that no lens looks through it (x, z, radius, height). Heights come from whatever can be stood on there.
 *  tests/play-survey.mjs measures all of it. */
export const NPCS = {
  oda: { x: -104.9, z: -10.7, ry: 0.55 },      // at the end of her bench in the bell-yard, looking down the path you come up
  juno: { x: -61.3, z: 11.9, ry: -1.35 },      // beside the town gate, watching the square
  maro: { x: 110.6, z: -3, ry: -1.57 }, caldis: { x: 112.5, z: 0.5, ry: -1.9 },   // both use PLACES.arenaFoe
  sable: { x: 56.5, z: -34, ry: 0.1 },         // centre stage among the listening stones, facing the way in
  fisher: { x: -88.7, z: 68.9, ry: 0.35, see: [-87.6, -1, 73] },      // the seaward end of the jetty, by his barrel, watching the water
  kid: { x: -87.15, z: 17.2, ry: -0.75 },      // up on the step of the waymarker in the square
  salvor: { x: 34.4, z: 37.2, ry: -1.1, see: [32.8, 0.2, 39.6], post: [32.8, 39.6, 0.55, 2.1] },     // the level bit above her fire and crates, wreck in view
  gran: { x: -71.7, z: -6.9, ry: 1.95, see: [-70.5, 0.7, -7.9] },     // at her flowers, clear of her own front door
};
export const UPDRAFTS = [
  { x: 86.6, z: -16.3, r: 4.2, top: 21 }, { x: 27, z: 37, r: 2.8, top: 18 }, { x: 0, z: -69.5, r: 4.5, top: 27 }, { x: 47, z: -43.5, r: 2.8, top: 31 },
  { x: -62.5, z: -8.5, r: 2.6, top: 19 }, { x: 25, z: 60.5, r: 3, top: 21 },
];
const near = (cx, cz, r) => (x, z) => (x - cx) ** 2 + (z - cz) ** 2 < r * r;
export const ZONES = [
  { id: 'cave', name: 'The Undertone', cave: true, spawns: [{ omen: 'fulgrub', weight: 4, min: 6, max: 9 }, { omen: 'cairnling', weight: 3, min: 6, max: 9 }, { omen: 'sulkie', weight: 3, min: 6, max: 9 }] },
  { id: 'saltlight', name: 'Saltlight', contains: near(STACK.x, STACK.z, 26), spawns: [] },
  { id: 'lowbell', name: 'Lowbell', contains: (x, z) => x < -57.5 && z > -25, spawns: [] },
  { id: 'shrine', name: 'The Listening Stones', contains: near(SHRINE.x, SHRINE.z, 15), spawns: [{ omen: 'cairnling', weight: 4, min: 6, max: 8 }, { omen: 'gorselope', weight: 2, min: 6, max: 8 }, { omen: 'nettlewick', weight: 5, min: 6, max: 9, when: 'night' }] },
  { id: 'meadow', name: 'Thrift Meadows', high: true, contains: () => true, spawns: [{ omen: 'gorselope', weight: 5, min: 4, max: 7 }, { omen: 'gullrag', weight: 3, min: 4, max: 6 }, { omen: 'cairnling', weight: 2, min: 4, max: 7 }, { omen: 'nettlewick', weight: 4, min: 5, max: 8, when: 'night' }] },
  { id: 'strand', name: 'The Low Strand', contains: (x, z) => x > 66, spawns: [{ omen: 'sulkie', weight: 4, min: 5, max: 8 }, { omen: 'cairnling', weight: 3, min: 5, max: 8 }, { omen: 'fulgrub', weight: 2, min: 5, max: 8, when: 'night' }] },
  { id: 'wrackline', name: 'The Wrackline', contains: () => true, spawns: [{ omen: 'gullrag', weight: 5, min: 2, max: 5 }, { omen: 'sulkie', weight: 4, min: 2, max: 5 }, { omen: 'cairnling', weight: 2, min: 3, max: 5 }, { omen: 'fulgrub', weight: 1, min: 4, max: 6, when: 'night' }] },
];
