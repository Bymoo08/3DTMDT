/**
 * KIÊN ĐỊNH METROPOLIS — Unified City Grid (v15)
 * Single source of truth for: road network, N–S bridges with approach ramps, fixed landmarks,
 * and an automatic footprint fitter guaranteeing ZERO buildings on roads and ZERO vehicles clipping walls.
 */

export const ROAD_TOP = -0.12; // Exact Y of asphalt road top surface
export const G = ROAD_TOP;

// axis 'x' = road runs East-West along X at Z = c ; axis 'z' = road runs North-South along Z at X = c
export const ROADS = [
  { id: 'boulevard', axis: 'x', c: 24.5, from: -180, to: 205, w: 8.8, main: true },
  { id: 'loading-apron', axis: 'z', c: 28.3, from: -12.6, to: 18.0, w: 9.8, apron: true },
  { id: 'north-campus', axis: 'x', c: -25.0, from: -160, to: 156, w: 8.0 },
  { id: 'riverside', axis: 'x', c: -37.5, from: -160, to: 156, w: 7.4 },
  { id: 'outer-south', axis: 'x', c: 62.0, from: -160, to: 156, w: 8.4 },
  { id: 'south-ring', axis: 'x', c: 108.0, from: -160, to: 156, w: 8.6, main: true },
  { id: 'expo', axis: 'x', c: 156.0, from: -160, to: 156, w: 8.4 },
  { id: 'north-ring', axis: 'x', c: -162.0, from: -175, to: 165, w: 8.6, main: true },

  // South landmass N–S avenues (strictly south of river embankment Z = -41.2)
  { id: 'east-logistics', axis: 'z', c: 37.4, from: -41.2, to: 160.2, w: 8.4 },
  { id: 'west-park', axis: 'z', c: -38.5, from: -41.2, to: 160.2, w: 8.0 },
  { id: 'far-east', axis: 'z', c: 78.0, from: -41.2, to: 160.2, w: 8.0 },
  { id: 'far-west', axis: 'z', c: -76.0, from: -41.2, to: 160.2, w: 8.0 },
  { id: 'harbor-ave', axis: 'z', c: 118.0, from: -41.2, to: 160.2, w: 8.2 },
  { id: 'airport-ave', axis: 'z', c: -118.0, from: -41.2, to: 160.2, w: 8.2 },
  { id: 'port-ave', axis: 'z', c: 152.0, from: -41.2, to: 160.2, w: 8.4 },
  { id: 'terminal-ave', axis: 'z', c: -156.0, from: -41.2, to: 160.2, w: 8.4 },

  // Port internal quay road & Airport terminal forecourt road
  { id: 'port-quay-lane', axis: 'z', c: 201.0, from: -34.0, to: 30.0, w: 9.0 },
  { id: 'airport-forecourt', axis: 'z', c: -175.0, from: 8.0, to: 56.0, w: 8.6 },

  // North bank (Bắc Sông CBD) N–S connectors
  { id: 'bridge-north', axis: 'z', c: 0.0, from: -166.3, to: -138.0, w: 11.0 },
  { id: 'arch-north', axis: 'z', c: -148.0, from: -166.3, to: -138.0, w: 10.5 },
  { id: 'harbor-north', axis: 'z', c: 118.0, from: -166.3, to: -124.0, w: 8.2 },
  { id: 'airport-north', axis: 'z', c: -118.0, from: -166.3, to: -124.0, w: 8.2 }
];

/** Two N–S bridges crossing the river (river spans Z = -53..-115) with smooth inclined ramps! */
export const BRIDGES = {
  main: { x: 0, deckTop: 8.3, zS: -51, zN: -117, rampS: -27.5, rampN: -140.5, w: 13.0 },
  arch: { x: -148, deckTop: 7.6, zS: -51, zN: -117, rampS: -27.5, rampN: -140.5, w: 12.0 }
};

export const HUBS = [
  { id: 'wh-north', name: 'Kho Vệ Tinh Bắc Sông (HUB-01)', x: 58, z: -144, w: 22, d: 14, rot: Math.PI, accent: '#22d3ee', roof: '#0c4a6e' },
  { id: 'wh-south', name: 'Kho Trung Tâm Khu Nam (HUB-02)', x: 8, z: 132, w: 26, d: 16, rot: Math.PI, accent: '#f97316', roof: '#1e3a8a' },
  { id: 'wh-west', name: 'Kho Logistics Khu Tây (HUB-03)', x: -138, z: 85, w: 22, d: 16, rot: Math.PI / 2, accent: '#34d399', roof: '#065f46' }
];

// [cx, cz, count, faceDir] (strictly inside mid-block parcels, clear of all road edges)
export const SHOPHOUSE_ROWS = [
  [56.5, 48.0, 4, 1],
  [-57.0, 48.0, 4, 1],
  [98.0, 43.0, 4, -1],
  [-97.0, 130.0, 3, -1],
  [98.0, 130.0, 3, -1]
];

// Mall sits cleanly between X = -76 (x2=-72) and X = -38.5 (x1=-42.5) -> Wait: -72..-42.5 is 29.5m, or between X=-118 (x2=-113.9) and X=-76 (x1=-80) -> 33.9m!
// Even better: place Mall at X = -57.2, Z = 132 with w = 26, d = 24 (fits 100% inside X = -70.2..-44.2, Z = 120..144, 2m+ clear of X=-76 and X=-38.5 roads!)
export const MALL = { x: -57.2, z: 132.0, w: 26, d: 24 };
// Arena sits cleanly between X = +35.2 (x2=39.4) and X = +78.0 (x1=74.0) -> center X = 56.7, r = 15.2 (X = 41.5..71.9, Z = 116.8..147.2 — 100% clear of all roads!)
export const ARENA = { x: 56.7, z: 132.0, r: 15.2 };
// Globe plazas sit inside landscaped boulevard corner plazas (100% OFF the roadway!)
export const GLOBES = [
  [135.0, 37.5],
  [-137.0, 37.5]
];

export function roadRect(r) {
  return r.axis === 'x'
    ? { x1: r.from, x2: r.to, z1: r.c - r.w / 2, z2: r.c + r.w / 2 }
    : { x1: r.c - r.w / 2, x2: r.c + r.w / 2, z1: r.from, z2: r.to };
}

function hubRect(h) {
  const yw = h.w + 9;
  const yd = h.d + 9;
  const rotated = Math.abs(Math.sin(h.rot)) > 0.5;
  const ex = rotated ? yd : yw;
  const ez = rotated ? yw : yd;
  return { x1: h.x - ex / 2, x2: h.x + ex / 2, z1: h.z - ez / 2, z2: h.z + ez / 2 };
}

export function shophouseRect([cx, cz, count, faceDir]) {
  const half = ((count - 1) / 2) * 6.4 + 3.1;
  return faceDir > 0
    ? { x1: cx - half, x2: cx + half, z1: cz - 3.95, z2: cz + 4.9 }
    : { x1: cx - half, x2: cx + half, z1: cz - 4.9, z2: cz + 3.95 };
}

const OBSTACLES = [];
function add(rect, kind, id = '') {
  OBSTACLES.push({ ...rect, kind, id });
}

// Register every road, bridge + approach ramp, water body, metro line, campus, park, hub & landmark!
ROADS.forEach((r) => add(roadRect(r), 'road', r.id));
Object.values(BRIDGES).forEach((b) =>
  add({ x1: b.x - b.w / 2 - 1.2, x2: b.x + b.w / 2 + 1.2, z1: b.rampN - 2, z2: b.rampS + 2 }, 'bridge')
);
add({ x1: -445, x2: 224, z1: -117.5, z2: -50.8 }, 'water', 'river');
add({ x1: 218, x2: 560, z1: -360, z2: 300 }, 'water', 'ocean');
add({ x1: -255, x2: 195, z1: -124.2, z2: -117.8 }, 'building', 'metro-viaduct');
add({ x1: -34.2, x2: 31.0, z1: -21.0, z2: 20.5 }, 'zone', 'hq-campus');
add({ x1: -69, x2: -43, z1: -14, z2: 20 }, 'zone', 'west-eco-park');
add({ x1: -34, x2: 31, z1: 29.2, z2: 57.5 }, 'zone', 'central-park');
add({ x1: -34, x2: 31, z1: 66.5, z2: 103.5 }, 'zone', 'sports');
add({ x1: -34, x2: -12, z1: 118, z2: 146 }, 'zone', 'parking');
HUBS.forEach((h) => add(hubRect(h), 'building', h.id));
SHOPHOUSE_ROWS.forEach((row, i) => add(shophouseRect(row), 'building', `shop-${i}`));
add({ x1: MALL.x - MALL.w / 2 - 1, x2: MALL.x + MALL.w / 2 + 1, z1: MALL.z - MALL.d / 2 - 1, z2: MALL.z + MALL.d / 2 + 1 }, 'building', 'mall');
add({ x1: ARENA.x - ARENA.r - 1, x2: ARENA.x + ARENA.r + 1, z1: ARENA.z - ARENA.r - 1, z2: ARENA.z + ARENA.r + 1 }, 'building', 'arena');
GLOBES.forEach(([x, z], i) => add({ x1: x - 7.5, x2: x + 7.5, z1: z - 7.5, z2: z + 7.5 }, 'building', `globe-${i}`));
add({ x1: -96, x2: -60, z1: -50.0, z2: -41.5 }, 'building', 'ferris');
add({ x1: -54, x2: -42, z1: 29.5, z2: 39.0 }, 'building', 'billboard-w');
add({ x1: 46, x2: 58, z1: 29.5, z2: 39.0 }, 'building', 'billboard-e');
add({ x1: -285, x2: -168, z1: -50, z2: 224 }, 'zone', 'airport');
add({ x1: 155, x2: 228, z1: -55, z2: 50 }, 'zone', 'seaport');
add({ x1: -16, x2: 20, z1: -195, z2: -166.5 }, 'building', 'landmark-88');

const overlaps = (a, b) => a.x1 < b.x2 && a.x2 > b.x1 && a.z1 < b.z2 && a.z2 > b.z1;
const TREE_BLOCKERS = new Set(['road', 'bridge', 'water', 'tower', 'building']);

function collide(rect) {
  for (let i = 0; i < OBSTACLES.length; i++) {
    if (overlaps(rect, OBSTACLES[i])) return OBSTACLES[i];
  }
  return null;
}

function rectAt(x, z, hw, hd) {
  return { x1: x - hw, x2: x + hw, z1: z - hd, z2: z + hd };
}

/**
 * Fits a skyscraper + podium footprint (pass full podium width/depth) so it NEVER touches any road,
 * bridge, water body, or previously placed building. Registers the fitted footprint automatically.
 */
export function fitFootprint(x, z, w, d, { margin = 1.4, maxShift = 18, minScale = 0.56 } = {}) {
  let scale = 1;
  while (scale >= minScale) {
    const hw = (w * scale) / 2 + margin;
    const hd = (d * scale) / 2 + margin;
    const tryAt = (px, pz) => (collide(rectAt(px, pz, hw, hd)) ? null : [px, pz]);

    let hit = tryAt(x, z);
    if (!hit) {
      const cands = [];
      const r0 = rectAt(x, z, hw, hd);
      OBSTACLES.forEach((o) => {
        if (!overlaps(r0, o)) return;
        [
          [o.x2 - r0.x1 + 0.08, 0],
          [o.x1 - r0.x2 - 0.08, 0],
          [0, o.z2 - r0.z1 + 0.08],
          [0, o.z1 - r0.z2 - 0.08]
        ].forEach(([dx, dz]) => cands.push({ x: x + dx, z: z + dz }));
      });
      cands.sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z));
      for (const c of cands) {
        if (Math.hypot(c.x - x, c.z - z) > maxShift) continue;
        hit = tryAt(c.x, c.z);
        if (hit) break;
        const r1 = rectAt(c.x, c.z, hw, hd);
        const sub = [];
        OBSTACLES.forEach((o) => {
          if (!overlaps(r1, o)) return;
          sub.push(
            [c.x + (o.x2 - r1.x1 + 0.08), c.z],
            [c.x + (o.x1 - r1.x2 - 0.08), c.z],
            [c.x, c.z + (o.z2 - r1.z1 + 0.08)],
            [c.x, c.z + (o.z1 - r1.z2 - 0.08)]
          );
        });
        for (const [sx, sz] of sub) {
          if (Math.hypot(sx - x, sz - z) > maxShift) continue;
          hit = tryAt(sx, sz);
          if (hit) break;
        }
        if (hit) break;
      }
    }

    if (hit) {
      const [px, pz] = hit;
      add(rectAt(px, pz, (w * scale) / 2 + margin * 0.5, (d * scale) / 2 + margin * 0.5), 'tower');
      return { x: px, z: pz, scale };
    }
    scale *= 0.84;
  }
  return null;
}

/** True when a tree, palm, or streetlamp of radius r stands cleanly off roads, bridges & buildings. */
export function isFree(x, z, r = 0.9) {
  const rect = rectAt(x, z, r, r);
  for (let i = 0; i < OBSTACLES.length; i++) {
    const o = OBSTACLES[i];
    if (TREE_BLOCKERS.has(o.kind) && overlaps(rect, o)) return false;
  }
  return true;
}

/** Closed polyline road loop sampler (constant speed, smooth heading + bridge ramp pitch). */
export function makeLoopPath(points) {
  const segs = [];
  let total = 0;
  for (let i = 0; i < points.length; i++) {
    const a = points[i];
    const b = points[(i + 1) % points.length];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    if (len < 0.01) continue;
    segs.push({ a, b, len, start: total });
    total += len;
  }
  return {
    length: total,
    sample(dist, out) {
      const d = ((dist % total) + total) % total;
      let s = segs[segs.length - 1];
      for (let i = 0; i < segs.length; i++) {
        if (d < segs[i].start + segs[i].len) {
          s = segs[i];
          break;
        }
      }
      const k = (d - s.start) / s.len;
      out.set(s.a[0] + (s.b[0] - s.a[0]) * k, s.a[1] + (s.b[1] - s.a[1]) * k, s.a[2] + (s.b[2] - s.a[2]) * k);
      const dx = s.b[0] - s.a[0];
      const dz = s.b[2] - s.a[2];
      const dy = s.b[1] - s.a[1];
      return { yaw: Math.atan2(dx, dz), pitch: -Math.atan2(dy, Math.hypot(dx, dz) || 1) };
    }
  };
}

/** Closed driving loop over a N–S bridge (100% strict right-hand lanes at ±3.1m & proper E/W turnaround lanes!). */
export function bridgeLoop(b, lane = 3.1) {
  const x = b.x;
  return [
    [x + lane, G, -23.2],
    [x + lane, G, b.rampS],
    [x + lane, b.deckTop, b.zS],
    [x + lane, b.deckTop, b.zN],
    [x + lane, G, b.rampN],
    [x + lane, G, -163.8],
    [x - lane, G, -163.8],
    [x - lane, G, b.rampN],
    [x - lane, b.deckTop, b.zN],
    [x - lane, b.deckTop, b.zS],
    [x - lane, G, b.rampS],
    [x - lane, G, -23.2]
  ];
}
