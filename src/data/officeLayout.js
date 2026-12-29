/**
 * Single Source of Truth for ALL solid opaque walls, doorways, and furniture obstacles.
 * Used identically by both 3D architecture rendering and the A* navigation grid
 * so NPCs NEVER walk through walls or furniture.
 */

export const WALL_SEGMENTS = [
  // Exterior Perimeter Cutaway Walls (100% solid opaque)
  // North back wall (full cutaway height)
  { x1: -24.15, z1: -16.15, x2: 24.15, z2: -16.15, height: 3.5, thickness: 0.3, style: 'exterior-back' },
  // West side wall (taller back-left framing)
  { x1: -24.15, z1: -16.15, x2: -24.15, z2: 16.15, height: 2.5, thickness: 0.3, style: 'exterior-side' },
  // East side cutaway low wall (opaque, low height preserves isometric view into Zone 5 & 6)
  { x1: 24.15, z1: -16.15, x2: 24.15, z2: 16.15, height: 1.15, thickness: 0.28, style: 'exterior-cut' },
  // South front cutaway low wall with Lobby Door (X: -2.6..+2.6) & Conveyor Exit (X: +13.0..+16.0)
  { x1: -24.15, z1: 16.05, x2: -2.6, z2: 16.05, height: 1.15, thickness: 0.28, style: 'exterior-cut' },
  { x1: 2.6, z1: 16.05, x2: 13.0, z2: 16.05, height: 1.15, thickness: 0.28, style: 'exterior-cut' },
  { x1: 16.0, z1: 16.05, x2: 24.15, z2: 16.05, height: 1.15, thickness: 0.28, style: 'exterior-cut' },

  // Zone 1: Executive Suite Solid Opaque Partitions
  // East wall of Zone 1 (Doorway at Z: -4.8 .. -2.0)
  { x1: -8.0, z1: -16.0, x2: -8.0, z2: -4.8, height: 2.6, thickness: 0.24, style: 'executive' },
  { x1: -8.0, z1: -2.0, x2: -8.0, z2: 0.0, height: 2.6, thickness: 0.24, style: 'executive' },
  // South wall of Zone 1 (Main Doorway at X: -17.8 .. -14.2)
  { x1: -24.0, z1: 0.0, x2: -17.8, z2: 0.0, height: 2.3, thickness: 0.24, style: 'executive' },
  { x1: -14.2, z1: 0.0, x2: -8.0, z2: 0.0, height: 2.3, thickness: 0.24, style: 'executive' },

  // Zone 3: Dual Soundproof Solid Acoustic Studios
  // Studio A (Left: X -7.1 .. -0.9, Z -14.8 .. -2.2, Front Doorway at X: -5.2 .. -2.6)
  { x1: -7.1, z1: -14.8, x2: -7.1, z2: -2.2, height: 2.5, thickness: 0.22, style: 'studio-a' },
  { x1: -0.9, z1: -14.8, x2: -0.9, z2: -2.2, height: 2.5, thickness: 0.22, style: 'studio-a' },
  { x1: -7.1, z1: -2.2, x2: -5.2, z2: -2.2, height: 1.85, thickness: 0.22, style: 'studio-a' },
  { x1: -2.6, z1: -2.2, x2: -0.9, z2: -2.2, height: 1.85, thickness: 0.22, style: 'studio-a' },

  // Studio B (Right: X +0.9 .. +7.1, Z -14.8 .. -2.2, Front Doorway at X: +2.6 .. +5.2)
  { x1: 0.9, z1: -14.8, x2: 0.9, z2: -2.2, height: 2.5, thickness: 0.22, style: 'studio-b' },
  { x1: 7.1, z1: -14.8, x2: 7.1, z2: -2.2, height: 2.5, thickness: 0.22, style: 'studio-b' },
  { x1: 0.9, z1: -2.2, x2: 2.6, z2: -2.2, height: 1.85, thickness: 0.22, style: 'studio-b' },
  { x1: 5.2, z1: -2.2, x2: 7.1, z2: -2.2, height: 1.85, thickness: 0.22, style: 'studio-b' },

  // Zone 5: R&D & Wholesale B2B Solid Partitions (Wide open doorways to corridor & Zone 6)
  { x1: 8.0, z1: -15.8, x2: 8.0, z2: -4.8, height: 2.1, thickness: 0.22, style: 'interior' },
  { x1: 12.8, z1: 0.0, x2: 24.0, z2: 0.0, height: 1.45, thickness: 0.22, style: 'interior' },

  // Front Row Dividers: Zone 2 | Zone 4 | Zone 6 (Leaving wide north & south aisles)
  { x1: -8.0, z1: 2.4, x2: -8.0, z2: 12.0, height: 1.65, thickness: 0.22, style: 'interior' },
  { x1: 8.0, z1: 2.4, x2: 8.0, z2: 12.0, height: 1.65, thickness: 0.22, style: 'interior' }
];

export const DOORWAY_THRESHOLDS = [
  { x1: -8.0, z1: -4.8, x2: -8.0, z2: -2.0, color: '#00d4ff' },
  { x1: -17.8, z1: 0.0, x2: -14.2, z2: 0.0, color: '#00d4ff' },
  { x1: -5.2, z1: -2.2, x2: -2.6, z2: -2.2, color: '#ff8a1e' },
  { x1: 2.6, z1: -2.2, x2: 5.2, z2: -2.2, color: '#00d4ff' }
];

// Axis-aligned bounding boxes for furniture/leaders so pathfinding routes cleanly around them
export const FURNITURE_OBSTACLES = [
  // Zone 1
  { x: -16.0, z: -6.5, w: 5.0, d: 2.4 },
  { x: -17.4, z: -10.3, w: 1.1, d: 1.1 },
  { x: -14.6, z: -10.3, w: 1.1, d: 1.1 },
  // Zone 2
  { x: -18.2, z: 4.6, w: 2.6, d: 1.6 },
  { x: -14.2, z: 4.6, w: 2.6, d: 1.6 },
  { x: -18.2, z: 9.8, w: 2.6, d: 1.6 },
  { x: -14.2, z: 9.8, w: 2.6, d: 1.6 },
  // Zone 3
  { x: -4.0, z: -10.5, w: 2.8, d: 1.4 },
  { x: -3.55, z: -7.35, w: 1.6, d: 1.1 },
  { x: 4.0, z: -11.6, w: 3.2, d: 1.5 },
  // Zone 4
  { x: -3.8, z: 5.2, w: 2.2, d: 1.5 },
  { x: 3.8, z: 5.2, w: 2.2, d: 1.5 },
  { x: -1.4, z: 8.2, w: 2.2, d: 1.5 },
  { x: 1.4, z: 8.2, w: 2.2, d: 1.5 },
  // Zone 5
  { x: 16.0, z: -8.0, w: 4.4, d: 4.4 },
  // Zone 6 (Racks shifted slightly left to leave wide aisle X=12.8..13.8)
  { x: 10.2, z: 4.0, w: 3.0, d: 1.4 },
  { x: 10.2, z: 8.8, w: 3.0, d: 1.4 },
  { x: 14.5, z: 9.2, w: 1.5, d: 13.6 },
  { x: 21.2, z: 5.5, w: 2.5, d: 4.6 },
  { x: 20.5, z: 10.4, w: 2.8, d: 2.8 },
  // Planters
  { x: -22.6, z: -1.2, w: 2.2, d: 0.8 },
  { x: -9.4, z: -1.2, w: 2.0, d: 0.8 },
  { x: -7.2, z: 14.8, w: 2.4, d: 0.8 },
  { x: 7.2, z: 14.8, w: 2.4, d: 0.8 },
  { x: 9.5, z: -14.8, w: 2.6, d: 0.8 },
  { x: 22.5, z: 14.5, w: 2.4, d: 0.8 },
  { x: 17.6, z: 1.5, w: 1.8, d: 0.8 }
];
