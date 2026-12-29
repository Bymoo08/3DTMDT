import { BUILDING, WALLS } from '../data/building.js?v=21';

const CELL = 0.5;
const COLS = Math.round((BUILDING.maxX - BUILDING.minX) / CELL); // 80
const ROWS = Math.round((BUILDING.maxZ - BUILDING.minZ) / CELL); // 48
const AGENT_RADIUS = 0.34;

// Per-floor furniture AABBs [cx, cz, w, d] synced 1:1 with zones.js props
const FLOOR_OBSTACLES = [
  // Floor 0 (T1): Showroom plinth, Reception desk, Sofa, Warehouse racks/tables/conveyor, QC benches, Data racks
  [
    [-9.0, 5.2, 3.0, 3.0],    // Showroom display plinth
    [-15.5, 2.0, 3.4, 1.0],   // Reception desk
    [-3.2, 8.8, 2.5, 1.0],    // Lobby sofa
    [4.2, 2.5, 2.6, 1.1],     // Warehouse rack 1
    [4.2, 7.8, 2.6, 1.1],     // Warehouse rack 2
    [8.6, 3.4, 2.1, 1.0],     // Packing table 1
    [8.6, 7.4, 2.1, 1.0],     // Packing table 2
    [16.2, 5.0, 7.6, 1.3],    // Warehouse conveyor belt -> Loading Bay
    [-15.0, -9.4, 2.7, 1.1],  // QC bench 1
    [-8.5, -9.4, 2.7, 1.1],   // QC bench 2
    [10.9, -10.5, 12.2, 1.1], // Data server racks row
    [11.0, -7.5, 2.4, 0.9]    // Data security console
  ],
  // Floor 1 (T2): Studio desks, Ops desks, CSKH desks, Pantry bar & sofas, Marketing desks
  [
    [-12.5, -9.2, 2.4, 0.9],  // Studio live desk
    [-6.2, -9.2, 2.2, 1.0],   // Video edit desk
    [6.0, -8.3, 2.2, 1.0],    // Ops desk 1
    [11.5, -8.3, 2.2, 1.0],   // Ops desk 2
    [16.5, -8.3, 2.2, 1.0],   // Ops desk 3
    [-16.4, 3.7, 1.9, 0.9],   // CSKH desk 1
    [-11.2, 3.7, 1.9, 0.9],   // CSKH desk 2
    [-16.4, 8.2, 1.9, 0.9],   // CSKH desk 3
    [-11.2, 8.2, 1.9, 0.9],   // CSKH desk 4
    [0.4, 1.3, 4.4, 1.0],     // Pantry coffee counter
    [-4.6, 1.3, 1.1, 0.8],    // Pantry fridge
    [-3.6, 6.2, 2.2, 0.95],   // Pantry sofa L
    [3.6, 6.2, 2.2, 0.95],    // Pantry sofa R
    [0.0, 6.2, 1.0, 1.0],     // Pantry round table
    [13.5, 3.8, 2.2, 0.95],   // Marketing desk 1
    [13.5, 8.4, 2.2, 0.95]    // Marketing desk 2
  ],
  // Floor 2 (T3): Exec desk & leaders, R&D holo pod, 10-seat Meeting table, Design 3D printers & desks
  [
    [-11.5, -8.9, 4.2, 1.5],  // Executive desk
    [-13.0, -10.3, 0.9, 0.9], // CEO Kien
    [-10.0, -10.3, 0.9, 0.9], // COO Dinh
    [11.3, -8.4, 3.2, 2.8],   // R&D holo table
    [-12.0, 5.4, 5.6, 1.9],   // Meeting room 10-seat conference table
    [15.6, 5.5, 1.3, 7.2],    // Design 3D printers bank
    [9.0, 1.3, 5.0, 0.9],     // Design 6-color sample shelf
    [5.2, 6.2, 2.5, 1.0]      // Design workstation
  ]
];

const grids = [0, 1, 2].map(() => new Uint8Array(COLS * ROWS));

const idx = (c, r) => r * COLS + c;

function toGrid(x, z) {
  const c = Math.max(0, Math.min(COLS - 1, Math.floor((x - BUILDING.minX) / CELL)));
  const r = Math.max(0, Math.min(ROWS - 1, Math.floor((z - BUILDING.minZ) / CELL)));
  return [c, r];
}

function toWorld(c, r) {
  return [BUILDING.minX + (c + 0.5) * CELL, BUILDING.minZ + (r + 0.5) * CELL];
}

function distToSeg(px, pz, x1, z1, x2, z2) {
  const dx = x2 - x1;
  const dz = z2 - z1;
  const lenSq = dx * dx + dz * dz;
  if (lenSq === 0) return Math.hypot(px - x1, pz - z1);
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (pz - z1) * dz) / lenSq));
  return Math.hypot(px - (x1 + t * dx), pz - (z1 + t * dz));
}

function buildFloorGrid(floor) {
  const g = grids[floor];
  g.fill(0);
  const walls = WALLS[floor];
  const obs = FLOOR_OBSTACLES[floor];

  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const [wx, wz] = toWorld(c, r);

      // Outer building margin & elevator shaft interior (agents enter via elevator controller)
      if (
        wx < BUILDING.minX + 0.55 ||
        wx > BUILDING.maxX - 0.55 ||
        wz < BUILDING.minZ + 0.55 ||
        wz > BUILDING.maxZ - 0.55 ||
        (wx >= -2.75 && wx <= 2.75 && wz <= -8.15)
      ) {
        g[idx(c, r)] = 1;
        continue;
      }

      let blocked = false;
      for (let i = 0; i < walls.length; i++) {
        const w = walls[i];
        if (distToSeg(wx, wz, w.x1, w.z1, w.x2, w.z2) <= w.thickness * 0.5 + AGENT_RADIUS) {
          blocked = true;
          break;
        }
      }
      if (blocked) {
        g[idx(c, r)] = 1;
        continue;
      }

      for (let i = 0; i < obs.length; i++) {
        const [ox, oz, ow, od] = obs[i];
        if (Math.abs(wx - ox) <= ow * 0.5 + 0.3 && Math.abs(wz - oz) <= od * 0.5 + 0.3) {
          blocked = true;
          break;
        }
      }
      if (blocked) g[idx(c, r)] = 1;
    }
  }
}

[0, 1, 2].forEach(buildFloorGrid);

export function isWalkableOnFloor(floor, x, z) {
  const g = grids[floor];
  if (!g) return false;
  const [c, r] = toGrid(x, z);
  return g[idx(c, r)] === 0;
}

function findNearestWalkable(floor, c, r) {
  const g = grids[floor];
  if (g[idx(c, r)] === 0) return [c, r];
  for (let rad = 1; rad <= 12; rad++) {
    for (let dr = -rad; dr <= rad; dr++) {
      for (let dc = -rad; dc <= rad; dc++) {
        const nc = c + dc;
        const nr = r + dr;
        if (nc >= 0 && nc < COLS && nr >= 0 && nr < ROWS && g[idx(nc, nr)] === 0) {
          return [nc, nr];
        }
      }
    }
  }
  return [c, r];
}

export function nearestWalkableWorld(floor, x, z) {
  if (isWalkableOnFloor(floor, x, z)) return [x, z];
  const [c, r] = findNearestWalkable(floor, ...toGrid(x, z));
  return toWorld(c, r);
}

function hasLineOfSight(floor, x1, z1, x2, z2) {
  const steps = Math.max(2, Math.ceil(Math.hypot(x2 - x1, z2 - z1) / 0.2));
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    if (!isWalkableOnFloor(floor, x1 + (x2 - x1) * t, z1 + (z2 - z1) * t)) return false;
  }
  return true;
}

const DIRS = [
  [1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1],
  [1, 1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [-1, -1, 1.414]
];

export function findFloorPath(floor, startX, startZ, goalX, goalZ) {
  const [gx, gz] = nearestWalkableWorld(floor, goalX, goalZ);
  if (hasLineOfSight(floor, startX, startZ, gx, gz)) return [[gx, gz]];

  const g = grids[floor];
  const [sc, sr] = findNearestWalkable(floor, ...toGrid(startX, startZ));
  const [gc, gr] = findNearestWalkable(floor, ...toGrid(gx, gz));
  const startIdx = idx(sc, sr);
  const goalIdx = idx(gc, gr);
  if (startIdx === goalIdx) return [[gx, gz]];

  const total = COLS * ROWS;
  const gScore = new Float32Array(total).fill(Infinity);
  const fScore = new Float32Array(total).fill(Infinity);
  const cameFrom = new Int32Array(total).fill(-1);
  const closed = new Uint8Array(total);
  const inOpen = new Uint8Array(total);
  const open = [startIdx];
  inOpen[startIdx] = 1;
  gScore[startIdx] = 0;
  fScore[startIdx] = Math.hypot(gc - sc, gr - sr);

  while (open.length > 0) {
    let bestPos = 0;
    for (let i = 1; i < open.length; i++) {
      if (fScore[open[i]] < fScore[open[bestPos]]) bestPos = i;
    }
    const current = open.splice(bestPos, 1)[0];
    inOpen[current] = 0;

    if (current === goalIdx) {
      const raw = [];
      let cur = current;
      while (cur !== -1 && cur !== startIdx) {
        raw.push(toWorld(cur % COLS, Math.floor(cur / COLS)));
        cur = cameFrom[cur];
      }
      raw.reverse();
      if (raw.length > 0) raw[raw.length - 1] = [gx, gz];

      const smoothed = [];
      let anchor = [startX, startZ];
      let i = 0;
      while (i < raw.length) {
        let furthest = i;
        for (let j = raw.length - 1; j > i; j--) {
          if (hasLineOfSight(floor, anchor[0], anchor[1], raw[j][0], raw[j][1])) {
            furthest = j;
            break;
          }
        }
        smoothed.push(raw[furthest]);
        anchor = raw[furthest];
        i = furthest + 1;
      }
      return smoothed;
    }

    closed[current] = 1;
    const cc = current % COLS;
    const rr = Math.floor(current / COLS);

    for (let d = 0; d < DIRS.length; d++) {
      const [dc, dr, cost] = DIRS[d];
      const nc = cc + dc;
      const nr = rr + dr;
      if (nc < 0 || nc >= COLS || nr < 0 || nr >= ROWS) continue;
      const nIdx = idx(nc, nr);
      if (closed[nIdx] || g[nIdx] === 1) continue;
      if (dc !== 0 && dr !== 0 && (g[idx(cc + dc, rr)] === 1 || g[idx(cc, rr + dr)] === 1)) continue;

      const tentativeG = gScore[current] + cost;
      if (tentativeG < gScore[nIdx]) {
        cameFrom[nIdx] = current;
        gScore[nIdx] = tentativeG;
        fScore[nIdx] = tentativeG + Math.hypot(gc - nc, gr - nr);
        if (!inOpen[nIdx]) {
          open.push(nIdx);
          inOpen[nIdx] = 1;
        }
      }
    }
  }

  return [[gx, gz]];
}
