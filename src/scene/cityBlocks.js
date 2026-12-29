import * as THREE from 'three';
import { BRIDGES, G, HUBS, ROAD_TOP, SHOPHOUSE_ROWS, isFree } from '../data/cityGrid.js?v=30';
import { buildStylizedPerson } from './characterBuilder.js?v=30';
import {
  createDetailedCityVehicle,
  createDetailedHeavyTruck,
  createDetailedShophouse,
  createDetailedUrbanTree,
  createOctagonalPagodaGazebo,
  createParkBenchWithBackrest
} from './urbanAssets.js?v=30';

function makeBannerTex(title, sub, accent = '#22d3ee', bg1 = '#0b1930', bg2 = '#173668') {
  const c = document.createElement('canvas');
  c.width = 768;
  c.height = 160;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 768, 160);
  g.addColorStop(0, bg1);
  g.addColorStop(1, bg2);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 768, 160);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 7;
  ctx.strokeRect(5, 5, 758, 150);
  ctx.fillStyle = '#fde047';
  ctx.font = 'bold 34px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, 384, 68);
  ctx.fillStyle = '#e0f2fe';
  ctx.font = 'bold 21px sans-serif';
  ctx.fillText(sub, 384, 118);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createCourtTexture(kind = 'soccer') {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 320;
  const ctx = c.getContext('2d');
  if (kind === 'soccer') {
    for (let i = 0; i < 10; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#16a34a' : '#22c55e';
      ctx.fillRect(i * 51.2, 0, 52, 320);
    }
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 5;
    ctx.strokeRect(20, 20, 472, 280);
    ctx.beginPath();
    ctx.moveTo(256, 20);
    ctx.lineTo(256, 300);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(256, 160, 46, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeRect(20, 92, 68, 136);
    ctx.strokeRect(424, 92, 68, 136);
  } else {
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(0, 0, 512, 320);
    ctx.fillStyle = '#15803d';
    ctx.fillRect(36, 34, 440, 252);
    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = 4;
    ctx.strokeRect(36, 34, 440, 252);
    ctx.beginPath();
    ctx.moveTo(256, 34);
    ctx.lineTo(256, 286);
    ctx.moveTo(36, 160);
    ctx.lineTo(476, 160);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// ================= REGIONAL SATELLITE WAREHOUSE =================
function createSatelliteWarehouse({ title, sub, accent = '#f97316', roofColor = '#1e3a8a', w = 24, d = 16 }) {
  const g = new THREE.Group();
  const yard = new THREE.Mesh(
    new THREE.BoxGeometry(w + 10, 0.14, d + 10),
    new THREE.MeshStandardMaterial({ color: '#64748b', roughness: 0.78 })
  );
  yard.position.y = 0.05;
  yard.receiveShadow = true;
  g.add(yard);

  const wallMat = new THREE.MeshStandardMaterial({ color: '#383f4a', roughness: 0.56, metalness: 0.16 });
  const body = new THREE.Mesh(new THREE.BoxGeometry(w, 6.2, d), wallMat);
  body.position.y = 3.15;
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);

  // Contemporary European Cantilevered White Concrete Ribbon Roof Fascia & Warm Cedar Accent Band
  const stripe = new THREE.Mesh(
    new THREE.BoxGeometry(w + 0.35, 0.72, d + 0.35),
    new THREE.MeshStandardMaterial({ color: '#9a5b2d', roughness: 0.48 })
  );
  stripe.position.y = 5.45;
  g.add(stripe);

  const roof = new THREE.Mesh(
    new THREE.BoxGeometry(w + 1.2, 0.52, d + 1.2),
    new THREE.MeshStandardMaterial({ color: '#f4f6f9', roughness: 0.32, metalness: 0.08 })
  );
  roof.position.y = 6.48;
  g.add(roof);

  // Rooftop solar array
  const solarMat = new THREE.MeshStandardMaterial({ color: '#0f172a', metalness: 0.75, roughness: 0.15 });
  for (let ix = -1; ix <= 1; ix++) {
    const sp = new THREE.Mesh(new THREE.BoxGeometry(w * 0.26, 0.1, d * 0.58), solarMat);
    sp.position.set(ix * (w * 0.3), 6.74, 0);
    g.add(sp);
  }

  // 3 Roll-up Loading Doors + Stacked Cargo Pallets outside
  const doorMat = new THREE.MeshStandardMaterial({ color: '#334155', metalness: 0.55, roughness: 0.35 });
  const boxGeo = new THREE.BoxGeometry(1.1, 0.9, 1.1);
  const boxMat1 = new THREE.MeshStandardMaterial({ color: '#d97706', roughness: 0.65 });
  const boxMat2 = new THREE.MeshStandardMaterial({ color: '#0284c7', roughness: 0.55 });
  [-w * 0.28, 0, w * 0.28].forEach((dx, idx) => {
    const door = new THREE.Mesh(new THREE.BoxGeometry(3.6, 3.8, 0.22), doorMat);
    door.position.set(dx, 1.95, d / 2 + 0.05);
    g.add(door);

    const p1 = new THREE.Mesh(boxGeo, idx % 2 === 0 ? boxMat1 : boxMat2);
    p1.position.set(dx + 2.4, 0.55, d / 2 + 1.8);
    g.add(p1);
    const p2 = new THREE.Mesh(boxGeo, boxMat1);
    p2.position.set(dx + 2.4, 1.48, d / 2 + 1.8);
    g.add(p2);
  });

  // Glowing Rooftop Signboard
  const signTex = makeBannerTex(title, sub, accent);
  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(w * 0.78, 2.3, 0.32),
    new THREE.MeshStandardMaterial({ map: signTex, emissiveMap: signTex, emissive: '#ffffff', emissiveIntensity: 0.72 })
  );
  sign.position.set(0, 8.0, d / 2 - 0.6);
  g.add(sign);

  return g;
}

// ================= TRACKABLE LOGISTICS TRUCK / CONTAINER VEHICLE (MAXIMUM DETAIL!) =================
function createTrackableVehicle({ kind = 'semi', cabColor = '#0284c7', cargoColor = '#f97316', ringColor = '#22d3ee' }) {
  const built = createDetailedHeavyTruck({ kind, cabColor, cargoColor, ringColor });
  const root = built.root;
  const isSemi = kind === 'semi';

  // Ground GPS Tracking Halo Ring (raised 10cm cleanly above road surface -> 0 road Z-fighting!)
  const halo = new THREE.Mesh(
    new THREE.RingGeometry(2.65, 3.3, 32),
    new THREE.MeshBasicMaterial({ color: ringColor, side: THREE.DoubleSide, transparent: true, opacity: 0.42, depthWrite: false })
  );
  halo.rotation.x = -Math.PI / 2;
  halo.position.y = 0.1;
  root.add(halo);

  const hitBox = new THREE.Mesh(
    new THREE.BoxGeometry(3.4, 3.6, isSemi ? 9.8 : 7.4),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
  );
  hitBox.position.set(0, 1.8, 0);
  root.add(hitBox);

  return { root, wheels: built.wheels, halo, gpsBeacon: built.gpsBeacon, hitBox };
}

/**
 * Builds:
 * 1) Full landscaping & urban infill across ALL previously bare city blocks (zero empty gray parcels!)
 * 2) 3 Regional Satellite Warehouses (Kho Bắc Sông, Kho Khu Nam, Kho Khu Tây)
 * 3) 6 Named, Clickable, Camera-Trackable Multi-Route Export & Warehouse Trucks
 */
export function buildCityBlocksAndFleet(scene, interactables, pipeline, traffic) {
  const root = new THREE.Group();
  const staticBlocks = new THREE.Group();
  root.add(staticBlocks);

  // Shared low-draw-call materials & geometries for lush city block infill
  const lushGrassMat = new THREE.MeshStandardMaterial({ color: '#5c8a58', roughness: 0.88 });
  const deepGrassMat = new THREE.MeshStandardMaterial({ color: '#4c784a', roughness: 0.9 });
  const stonePlazaMat = new THREE.MeshStandardMaterial({ color: '#c8c2b8', roughness: 0.62 });
  const warmTileMat = new THREE.MeshStandardMaterial({ color: '#fed7aa', roughness: 0.58 });
  const pondWaterMat = new THREE.MeshStandardMaterial({
    color: '#0ea5e9',
    emissive: '#0284c7',
    emissiveIntensity: 0.25,
    roughness: 0.14,
    metalness: 0.28
  });
  const trunkMat = new THREE.MeshStandardMaterial({ color: '#785233', roughness: 0.9 });
  const leafMats = [
    new THREE.MeshStandardMaterial({ color: '#16a34a', roughness: 0.7 }),
    new THREE.MeshStandardMaterial({ color: '#22c55e', roughness: 0.7 }),
    new THREE.MeshStandardMaterial({ color: '#f472b6', roughness: 0.65 }), // cherry pink ornamental
    new THREE.MeshStandardMaterial({ color: '#facc15', roughness: 0.65 })  // golden cassia ornamental
  ];
  const flowerMats = [
    new THREE.MeshStandardMaterial({ color: '#f43f5e', roughness: 0.7 }),
    new THREE.MeshStandardMaterial({ color: '#facc15', roughness: 0.7 }),
    new THREE.MeshStandardMaterial({ color: '#a855f7', roughness: 0.7 }),
    new THREE.MeshStandardMaterial({ color: '#ec4899', roughness: 0.7 })
  ];
  const shophouseWallMats = [
    new THREE.MeshStandardMaterial({ color: '#fef3c7', roughness: 0.5 }),
    new THREE.MeshStandardMaterial({ color: '#e0f2fe', roughness: 0.5 }),
    new THREE.MeshStandardMaterial({ color: '#fce7f3', roughness: 0.5 }),
    new THREE.MeshStandardMaterial({ color: '#f1f5f9', roughness: 0.5 })
  ];
  const terracottaRoofMat = new THREE.MeshStandardMaterial({ color: '#c2410c', roughness: 0.55 });
  const blueRoofMat = new THREE.MeshStandardMaterial({ color: '#1d4ed8', roughness: 0.45 });
  const glassShopMat = new THREE.MeshStandardMaterial({
    color: '#38bdf8',
    emissive: '#fde68a',
    emissiveIntensity: 0.35,
    roughness: 0.2
  });

  const trunkGeo = new THREE.CylinderGeometry(0.14, 0.22, 1.9, 6);
  const crownGeo = new THREE.IcosahedronGeometry(1.15, 0);
  const bushGeo = new THREE.BoxGeometry(3.6, 0.38, 1.2);
  const parasolGeo = new THREE.ConeGeometry(1.35, 0.55, 8);
  const poleGeo = new THREE.CylinderGeometry(0.05, 0.05, 1.8, 6);

  function addQuickTree(x, z, scale = 1, leafIdx = 0) {
    if (!isFree(x, z, 1.0)) return;
    const t = createDetailedUrbanTree(scale, leafIdx, true);
    t.position.set(x, -0.17, z);
    staticBlocks.add(t);
  }

  function addCafeParasol(x, z, colIdx = 0) {
    if (!isFree(x, z, 1.05)) return;
    const p = new THREE.Group();
    const pole = new THREE.Mesh(poleGeo, trunkMat);
    pole.position.y = 0.9;
    p.add(pole);
    const top = new THREE.Mesh(parasolGeo, flowerMats[colIdx % flowerMats.length]);
    top.position.y = 1.85;
    p.add(top);
    const tbl = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 0.08, 10), stonePlazaMat);
    tbl.position.y = 0.72;
    p.add(tbl);
    p.position.set(x, -0.2, z);
    staticBlocks.add(p);
  }

  function addShophouseRow(cx, cz, count = 4, alongX = true, faceDir = 1) {
    for (let i = 0; i < count; i++) {
      const off = (i - (count - 1) / 2) * 6.4;
      const sh = createDetailedShophouse(i, faceDir);
      if (alongX) {
        sh.position.set(cx + off, -0.18, cz);
      } else {
        sh.rotation.y = Math.PI / 2;
        sh.position.set(cx, -0.18, cz + off);
      }
      staticBlocks.add(sh);
    }
  }

  // =========================================================================
  // A. FILL CENTRAL SIGHTLINE BLOCKS (LOW-RISE PARKS, SPORTS COURTS, PLAZAS)
  // =========================================================================
  // 1) Central Grand Botanical & Lotus Park (stratified Y levels so cross paths & pool NEVER Z-fight!)
  const centralParkLawn = new THREE.Mesh(new THREE.BoxGeometry(61, 0.08, 26), lushGrassMat);
  centralParkLawn.position.set(-1.5, -0.22, 43.2);
  centralParkLawn.receiveShadow = true;
  staticBlocks.add(centralParkLawn);

  // Cross stone paths (distinct Y offsets: walk1 top -0.155, walk2 top -0.145 -> zero intersection flicker!)
  const cpWalk1 = new THREE.Mesh(new THREE.BoxGeometry(61, 0.06, 3.2), warmTileMat);
  cpWalk1.position.set(-1.5, -0.185, 43.2);
  staticBlocks.add(cpWalk1);
  const cpWalk2 = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.06, 26), warmTileMat);
  cpWalk2.position.set(-1.5, -0.175, 43.2);
  staticBlocks.add(cpWalk2);

  const lotusPool = new THREE.Mesh(new THREE.CylinderGeometry(7.2, 7.5, 0.22, 28), pondWaterMat);
  lotusPool.position.set(-1.5, -0.09, 43.2);
  staticBlocks.add(lotusPool);

  const pondStoneRim = new THREE.Mesh(new THREE.TorusGeometry(7.35, 0.28, 8, 28), stonePlazaMat);
  pondStoneRim.rotation.x = Math.PI / 2;
  pondStoneRim.position.set(-1.5, 0.02, 43.2);
  staticBlocks.add(pondStoneRim);

  // Contemporary European White-Concrete & Cedar Glass Pavilion + Sleek Teak-Glass Footbridges
  const pagoda = createOctagonalPagodaGazebo();
  pagoda.position.set(-1.5, -0.02, 43.2);
  staticBlocks.add(pagoda);

  const bridgeWoodMat = new THREE.MeshStandardMaterial({ color: '#9a5b2d', roughness: 0.5 });
  const bridgeGlassMat = new THREE.MeshStandardMaterial({
    color: '#bae6fd',
    transparent: true,
    opacity: 0.4,
    roughness: 0.1,
    depthWrite: false
  });
  [-5.2, 5.2].forEach((bzOff) => {
    const footBridge = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.14, 4.2), bridgeWoodMat);
    footBridge.position.set(-1.5, 0.36, 43.2 + bzOff);
    staticBlocks.add(footBridge);
    [-1.02, 1.02].forEach((rx) => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.62, 4.2), bridgeGlassMat);
      rail.position.set(-1.5 + rx, 0.72, 43.2 + bzOff);
      staticBlocks.add(rail);
    });
  });

  // Floating Emerald Lotus Pads & Pink Blossoms on the Pond
  const lilyPadMat = new THREE.MeshStandardMaterial({ color: '#15803d', roughness: 0.6 });
  for (let l = 0; l < 14; l++) {
    const ang = (l / 14) * Math.PI * 2 + 0.3;
    if (Math.abs(Math.cos(ang)) < 0.32) continue; // clear of North/South footbridges
    const rad = 4.2 + (l % 3) * 0.85;
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.03, 10), lilyPadMat);
    pad.position.set(-1.5 + Math.cos(ang) * rad, 0.035, 43.2 + Math.sin(ang) * rad);
    staticBlocks.add(pad);
    if (l % 2 === 0) {
      const bloom = new THREE.Mesh(new THREE.DodecahedronGeometry(0.18, 0), flowerMats[3]);
      bloom.position.set(-1.5 + Math.cos(ang) * rad, 0.14, 43.2 + Math.sin(ang) * rad);
      staticBlocks.add(bloom);
    }
  }

  [[-12, 41.0, 0], [9, 41.0, 0], [-12, 45.4, Math.PI], [9, 45.4, Math.PI]].forEach(([bx, bz, ry]) => {
    const bench = createParkBenchWithBackrest();
    bench.position.set(bx, -0.15, bz);
    bench.rotation.y = ry;
    staticBlocks.add(bench);
  });

  // Colorful flower parterres & café parasols in Central Park
  [
    [-22, 36, 0], [-14, 36, 1], [11, 36, 2], [19, 36, 3],
    [-22, 50, 2], [-14, 50, 3], [11, 50, 0], [19, 50, 1]
  ].forEach(([fx, fz, ci]) => {
    const fb = new THREE.Mesh(bushGeo, flowerMats[ci]);
    fb.position.set(fx, 0.0, fz);
    staticBlocks.add(fb);
    addCafeParasol(fx, fz + (fz < 43 ? 2.6 : -2.6), ci);
  });
  [-28, -18, 15, 25].forEach((tx, idx) => {
    addQuickTree(tx, 33.5, 1.05, idx + 2);
    addQuickTree(tx, 53.0, 1.05, idx);
  });

  // 2) Central Sports & Community Recreation Complex (X = -32..+29, Z = +67.5..+102.5)
  const sportsBase = new THREE.Mesh(new THREE.BoxGeometry(61, 0.12, 34), stonePlazaMat);
  sportsBase.position.set(-1.5, -0.2, 85.0);
  sportsBase.receiveShadow = true;
  staticBlocks.add(sportsBase);

  const soccerField = new THREE.Mesh(
    new THREE.BoxGeometry(27, 0.16, 18),
    new THREE.MeshStandardMaterial({ map: createCourtTexture('soccer'), roughness: 0.75 })
  );
  soccerField.position.set(-15.5, -0.15, 85.0);
  staticBlocks.add(soccerField);

  // 3D White Soccer Goalposts + Nets, Covered Grandstand Bleachers & 4 Stadium Floodlight Towers!
  const goalWhiteMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.3 });
  const netMat = new THREE.MeshBasicMaterial({ color: '#e2e8f0', wireframe: true, transparent: true, opacity: 0.45 });
  [-28.0, -3.0].forEach((gx, gIdx) => {
    const dir = gIdx === 0 ? -1 : 1;
    [-2.1, 2.1].forEach((gz) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 2.1, 8), goalWhiteMat);
      post.position.set(gx, 0.98, 85.0 + gz);
      staticBlocks.add(post);
    });
    const crossbar = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 4.26, 8), goalWhiteMat);
    crossbar.rotation.x = Math.PI / 2;
    crossbar.position.set(gx, 2.02, 85.0);
    staticBlocks.add(crossbar);

    const netBox = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.0, 4.2), netMat);
    netBox.position.set(gx + dir * 0.55, 0.95, 85.0);
    staticBlocks.add(netBox);
  });

  // Spectator Grandstand Bleachers along North side of Soccer Pitch
  for (let step = 0; step < 3; step++) {
    const tier = new THREE.Mesh(
      new THREE.BoxGeometry(18, 0.38, 0.9),
      new THREE.MeshStandardMaterial({ color: step % 2 === 0 ? '#0284c7' : '#cbd5e1', roughness: 0.5 })
    );
    tier.position.set(-15.5, 0.12 + step * 0.38, 74.3 - step * 0.85);
    staticBlocks.add(tier);
  }

  // 4 Tall Stadium LED Floodlight Masts
  const mastMat = new THREE.MeshStandardMaterial({ color: '#334155', metalness: 0.6, roughness: 0.3 });
  const floodGlow = new THREE.MeshStandardMaterial({ color: '#fffbeb', emissive: '#fef08a', emissiveIntensity: 1.35 });
  [[-28.8, 75.5], [-2.2, 75.5], [-28.8, 94.5], [-2.2, 94.5]].forEach(([fx, fz]) => {
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.18, 8.2, 8), mastMat);
    mast.position.set(fx, 4.0, fz);
    staticBlocks.add(mast);
    const panel = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.65, 0.22), floodGlow);
    panel.position.set(fx, 8.2, fz);
    panel.lookAt(-15.5, 0, 85.0);
    staticBlocks.add(panel);
  });

  // Live Animated Soccer Match (6 Players in Red vs Blue Jerseys + Moving Soccer Ball!)
  const soccerBall = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 10), goalWhiteMat);
  soccerBall.position.set(-15.5, 0.16, 85.0);
  root.add(soccerBall);

  const soccerPlayers = [
    { char: buildStylizedPerson({ shirtColor: '#dc2626', pantsColor: '#f8fafc', hairIndex: 0, scale: 0.92 }), bx: -21.5, bz: 82.0, rx: 3.6, rz: 2.6, spd: 2.1, ph: 0.0 },
    { char: buildStylizedPerson({ shirtColor: '#dc2626', pantsColor: '#f8fafc', hairIndex: 2, scale: 0.92 }), bx: -17.0, bz: 88.0, rx: 4.2, rz: 2.4, spd: 2.4, ph: 1.8 },
    { char: buildStylizedPerson({ shirtColor: '#dc2626', pantsColor: '#f8fafc', hairIndex: 4, scale: 0.92 }), bx: -13.5, bz: 83.5, rx: 3.8, rz: 2.8, spd: 2.2, ph: 3.4 },
    { char: buildStylizedPerson({ shirtColor: '#0284c7', pantsColor: '#0f172a', hairIndex: 1, scale: 0.92 }), bx: -9.5, bz: 86.5, rx: 3.5, rz: 2.5, spd: 2.3, ph: 0.9 },
    { char: buildStylizedPerson({ shirtColor: '#0284c7', pantsColor: '#0f172a', hairIndex: 3, scale: 0.92 }), bx: -14.5, bz: 87.0, rx: 4.0, rz: 2.6, spd: 2.5, ph: 2.6 },
    { char: buildStylizedPerson({ shirtColor: '#0284c7', pantsColor: '#0f172a', hairIndex: 5, scale: 0.92 }), bx: -18.5, bz: 84.5, rx: 3.4, rz: 2.3, spd: 2.0, ph: 4.5 }
  ];
  soccerPlayers.forEach((sp) => {
    sp.char.position.set(sp.bx, -0.06, sp.bz);
    root.add(sp.char);
  });

  const tennisTex = createCourtTexture('tennis');
  const tennisPlayers = [];
  const tennisBalls = [];
  const racketFrameMat = new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.35, metalness: 0.6 });
  const racketStringMat = new THREE.MeshBasicMaterial({ color: '#f8fafc', wireframe: true, transparent: true, opacity: 0.7 });
  const tennisBallMat = new THREE.MeshStandardMaterial({ color: '#d9f99d', emissive: '#a3e635', emissiveIntensity: 0.75, roughness: 0.35 });

  function makeTennisRacket() {
    const rk = new THREE.Group();
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.34, 6), racketFrameMat);
    handle.position.y = 0.17;
    rk.add(handle);
    const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.022, 6, 14), racketFrameMat);
    hoop.scale.set(0.82, 1.18, 1);
    hoop.position.y = 0.52;
    rk.add(hoop);
    const strings = new THREE.Mesh(new THREE.CircleGeometry(0.14, 10), racketStringMat);
    strings.scale.set(0.82, 1.18, 1);
    strings.position.y = 0.52;
    rk.add(strings);
    return rk;
  }

  [77.5, 92.5].forEach((tz, cIdx) => {
    const court = new THREE.Mesh(
      new THREE.BoxGeometry(22, 0.16, 12.5),
      new THREE.MeshStandardMaterial({ map: tennisTex, roughness: 0.65 })
    );
    court.position.set(13.5, -0.15, tz);
    staticBlocks.add(court);

    // Realistic Center Tennis Net & Side Net Posts
    const tNet = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.92, 10.6), netMat);
    tNet.position.set(13.5, 0.4, tz);
    staticBlocks.add(tNet);
    [-5.35, 5.35].forEach((nz) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.05, 8), mastMat);
      post.position.set(13.5, 0.46, tz + nz);
      staticBlocks.add(post);
    });

    // Umpire High Chair beside the Net
    const umpSeat = new THREE.Mesh(new THREE.BoxGeometry(0.6, 1.35, 0.6), mastMat);
    umpSeat.position.set(13.5, 0.65, tz - 5.95);
    staticBlocks.add(umpSeat);

    // Live Animated Tennis Players (2 players per court with rackets!) + Arcing Tennis Ball!
    const outfits = cIdx === 0
      ? [{ shirt: '#f8fafc', pants: '#1e3a8a', hair: 1 }, { shirt: '#059669', pants: '#f8fafc', hair: 4 }]
      : [{ shirt: '#f59e0b', pants: '#1e293b', hair: 2 }, { shirt: '#e11d48', pants: '#f8fafc', hair: 5 }];

    [-1, 1].forEach((side, pIdx) => {
      const pChar = buildStylizedPerson({
        shirtColor: outfits[pIdx].shirt,
        pantsColor: outfits[pIdx].pants,
        hairIndex: outfits[pIdx].hair,
        scale: 0.92
      });
      const racket = makeTennisRacket();
      racket.position.set(0.32, 0.92, 0.35);
      racket.rotation.x = Math.PI * 0.32;
      pChar.add(racket);

      pChar.position.set(13.5 + side * 7.2, -0.06, tz);
      pChar.rotation.y = side < 0 ? Math.PI / 2 : -Math.PI / 2;
      root.add(pChar);

      tennisPlayers.push({
        char: pChar,
        racket,
        courtIdx: cIdx,
        side,
        baseX: 13.5 + side * 7.2,
        baseZ: tz,
        phase: cIdx * 1.7 + pIdx * Math.PI
      });
    });

    const tBall = new THREE.Mesh(new THREE.SphereGeometry(0.15, 8, 8), tennisBallMat);
    tBall.position.set(13.5, 1.2, tz);
    root.add(tBall);
    tennisBalls.push({ mesh: tBall, centerZ: tz, phase: cIdx * 1.7 });
  });
  [-29, -15, -1, 13, 26].forEach((tx, i) => {
    addQuickTree(tx, 70.0, 1.0, i);
    addQuickTree(tx, 100.0, 1.0, i + 1);
  });

  // Extra Decorative Park Gazebos, Flowering Hedges & Cafe Seating around the Sports & Residential Districts!
  [
    [-30, 85.0, 0], [27.5, 85.0, 2], [-30, 74.0, 1], [27.5, 96.0, 3],
    [-46, 38.0, 0], [46, 38.0, 2], [-46, 74.0, 1], [46, 74.0, 3]
  ].forEach(([cx, cz, ci]) => {
    addCafeParasol(cx, cz, ci);
  });
  [
    [-48, 44, 1.15, 2], [-44, 52, 1.05, 3], [48, 44, 1.15, 2], [44, 52, 1.05, 3],
    [-48, 84, 1.2, 2], [48, 84, 1.2, 3], [-84, 34, 1.15, 2], [84, 34, 1.15, 3],
    [-84, 68, 1.1, 0], [84, 68, 1.1, 1], [-18, 108, 1.15, 2], [18, 108, 1.15, 3]
  ].forEach(([tx, tz, sc, li]) => {
    addQuickTree(tx, tz, sc, li);
  });

  // =========================================================================
  // B. 3 REGIONAL SATELLITE WAREHOUSES (SYNCED WITH cityGrid.js HUBS — 100% OFF ROADS!)
  // =========================================================================
  const hubSubs = {
    'wh-north': 'PHÂN PHỐI ĐƠN THERMOKĐ KHU CBD & MIỀN BẮC',
    'wh-south': 'TRUNG CHUYỂN MEGA MALL & THƯƠNG MẠI NAM ĐÔ THỊ',
    'wh-west': 'GOM HÀNG LIÊN VÙNG & TIẾP VẬN SÂN BAY CARGO'
  };
  HUBS.forEach((h) => {
    const wh = createSatelliteWarehouse({
      title: `🏭 ${h.name.toUpperCase()}`,
      sub: hubSubs[h.id] || 'TRUNG TÂM PHÂN PHỐI VỆ TINH',
      accent: h.accent,
      roofColor: h.roof,
      w: h.w,
      d: h.d
    });
    wh.position.set(h.x, -0.2, h.z);
    wh.rotation.y = h.rot;
    staticBlocks.add(wh);
  });

  // Solar Smart Parking Lot next to HUB-02 (X = -24, Z = +132) with detailed parked cars & SUVs!
  const parkingPad = new THREE.Mesh(new THREE.BoxGeometry(22, 0.08, 24), new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.8 }));
  parkingPad.position.set(-24, -0.21, 132);
  staticBlocks.add(parkingPad);
  const carColors = ['#dc2626', '#0284c7', '#eab308', '#059669', '#7c3aed', '#ea580c'];
  carColors.forEach((cc, idx) => {
    [-28.5, -19.5].forEach((px, row) => {
      const car = createDetailedCityVehicle(cc, (idx + row) % 2 === 0 ? 'sedan' : 'suv');
      car.position.set(px, -0.16, 122.5 + idx * 3.8);
      car.rotation.y = row === 1 ? -Math.PI / 2 : Math.PI / 2;
      staticBlocks.add(car);
    });
  });

  // =========================================================================
  // C. INFILL ALL REMAINING PERIMETER & DISTRICT CITY BLOCKS (STRICTLY INSIDE CURBS!)
  // =========================================================================
  const districtLawns = [
    [56.5, -0.2, 27, 40, stonePlazaMat],
    [98.0, -0.2, 27, 40, deepGrassMat],
    [135.0, -0.2, 23, 40, stonePlazaMat],
    [56.5, 43.2, 27, 25, lushGrassMat],
    [98.0, 43.2, 27, 25, warmTileMat],
    [56.5, 85.0, 27, 33, warmTileMat],
    [98.0, 85.0, 27, 33, lushGrassMat],
    [135.0, 85.0, 23, 33, stonePlazaMat],
    [135.0, 132.0, 23, 34, lushGrassMat],
    [-57.2, 43.2, 26, 25, warmTileMat],
    [-97.0, 43.2, 27, 25, lushGrassMat],
    [-57.2, 85.0, 26, 33, lushGrassMat],
    [-97.0, 85.0, 27, 33, stonePlazaMat],
    [-97.0, -0.2, 27, 40, stonePlazaMat],
    [-137.0, -0.2, 26, 40, deepGrassMat],
    [-137.0, 132.0, 26, 34, lushGrassMat],
    [-97.0, 132.0, 27, 34, lushGrassMat],
    [98.0, 132.0, 27, 34, lushGrassMat],
    // North riverfront & CBD blocks (leaving X=0 and X=-148 bridge corridors 100% clear!)
    [-76.0, -141.0, 62, 28, lushGrassMat],
    [58.0, -141.0, 92, 28, stonePlazaMat],
    [-92.0, -182.0, 140, 26, deepGrassMat],
    [92.0, -182.0, 140, 26, deepGrassMat],
    // North Campus median strip (leaving X=0 bridge ramp clear!)
    [-96.0, -31.2, 92, 3.6, lushGrassMat],
    [96.0, -31.2, 92, 3.6, lushGrassMat]
  ];

  districtLawns.forEach(([x, z, w, d, mat]) => {
    const patch = new THREE.Mesh(new THREE.BoxGeometry(w, 0.07, d), mat);
    patch.position.set(x, -0.215, z);
    patch.receiveShadow = true;
    staticBlocks.add(patch);
  });

  // Charming Shophouse & Boutique Rows strictly inside block interiors (from cityGrid.js)
  SHOPHOUSE_ROWS.forEach(([cx, cz, count, faceDir]) => {
    addShophouseRow(cx, cz, count, true, faceDir);
  });

  // Decorative neighborhood pocket-park ponds, flowerbeds & trees across outer blocks
  [
    [98, 85], [-56, 85], [-138, 104], [88, -140], [-75, -140]
  ].forEach(([px, pz], idx) => {
    const pond = new THREE.Mesh(new THREE.CylinderGeometry(5.2, 5.5, 0.18, 18), pondWaterMat);
    pond.position.set(px, -0.13, pz);
    staticBlocks.add(pond);
    addQuickTree(px - 8, pz - 6, 1.15, idx);
    addQuickTree(px + 8, pz - 6, 1.1, idx + 1);
    addQuickTree(px - 8, pz + 6, 1.1, idx + 2);
    addQuickTree(px + 8, pz + 6, 1.15, idx + 3);
    addCafeParasol(px, pz + 7.5, idx);
  });

  // Dense avenue & block perimeter trees across East, West, South & North CBD
  for (let x = -150; x <= 145; x += 18) {
    addQuickTree(x, 58.0, 1.0, Math.abs(x) % 4);
    addQuickTree(x, 112.5, 1.05, (Math.abs(x) + 1) % 4);
    addQuickTree(x, -125.0, 1.1, (Math.abs(x) + 2) % 4);
  }

  // Freeze static block world matrices once for 60 FPS performance!
  staticBlocks.updateMatrixWorld(true);
  staticBlocks.traverse((o) => {
    if (o !== staticBlocks) o.matrixAutoUpdate = false;
  });

  // =========================================================================
  // D. 6 TRACKABLE MULTI-ROUTE EXPORT & WAREHOUSE VEHICLES (DEDICATED BAYS, STRICT RIGHT-HAND LANES, ZERO COLLISIONS!)
  // =========================================================================
  const mb = BRIDGES.main;
  const fleetSpecs = [
    {
      id: 'veh-air-1',
      code: 'KD-AIR-01',
      icon: '✈️',
      name: 'Xe Xuất Khẩu Sân Bay #01',
      destName: 'Sân Bay Cargo Quốc Tế',
      routeType: 'air',
      cargo: '48 hộp ThermoKĐ • Xuất Nhật Bản 🇯🇵',
      kind: 'semi',
      cabColor: '#eab308',
      cargoColor: '#0284c7',
      ringColor: '#facc15',
      speed: 19.5,
      phaseOffset: 0.14,
      waypoints: [
        [27.8, G, 0.9, 'Bốc lô xuất khẩu tại Cửa Bay 04 HQ'],
        [35.5, G, 0.9, 'Rời Trụ sở Kiên Định Grand Palazzo'],
        [35.5, G, 22.6, 'Nhập làn Đại lộ Nam Đô Thị (hướng Tây)'],
        [-176.8, G, 22.6, 'Vận chuyển tốc hành ra Sân Bay Cargo'],
        [-176.8, G, 35.0, 'Tiến vào Sân đỗ Chuyên cơ Cargo #1'],
        [-180.5, G, 35.0, 'Bàn giao kiện hàng lên Chuyên cơ Quốc tế'],
        [-173.2, G, 35.0, 'Hoàn tất xuất máy bay — Chuyển làn về HQ'],
        [-173.2, G, 26.4, 'Nhập làn Đại lộ Đông quay về Trụ sở'],
        [39.3, G, 26.4, 'Đang trên Đại lộ quay về Trụ sở'],
        [39.3, G, 0.9, 'Vào cổng Bến 8 Cửa Thông Minh'],
        [27.8, G, 0.9, 'Cập Cửa Bay 04 Loading Bay HQ']
      ]
    },
    {
      id: 'veh-air-2',
      code: 'KD-AIR-02',
      icon: '✈️',
      name: 'Xe Xuất Khẩu Sân Bay #02',
      destName: 'Sân Bay Cargo Quốc Tế',
      routeType: 'air',
      cargo: '48 hộp ThermoKĐ • Xuất Hoa Kỳ 🇺🇸',
      kind: 'truck',
      cabColor: '#7c3aed',
      cargoColor: '#38bdf8',
      ringColor: '#a78bfa',
      speed: 18.8,
      phaseOffset: 0.58,
      waypoints: [
        [27.8, G, -6.5, 'Nhận hàng không vận tại Cửa Bay 02 HQ'],
        [35.5, G, -6.5, 'Xuất phát từ HQ'],
        [35.5, G, 22.6, 'Chạy dọc Đại lộ Nam hướng Tây'],
        [-176.8, G, 22.6, 'Tiến vào Nhà ga Sân Bay Quốc Tế'],
        [-176.8, G, 47.0, 'Vào khoang bốc dỡ Boeing 777F'],
        [-180.5, G, 47.0, 'Chuyển pallet lên khoang Boeing 777F'],
        [-173.2, G, 47.0, 'Rời Sân Bay Cargo quay về HQ'],
        [-173.2, G, 26.4, 'Nhập làn Đại lộ hướng Đông'],
        [39.3, G, 26.4, 'Di chuyển về Trung tâm Điều hành'],
        [39.3, G, -6.5, 'Vào bãi Loading Bay'],
        [27.8, G, -6.5, 'Đỗ tại Cửa Bay 02 HQ']
      ]
    },
    {
      id: 'veh-sea-1',
      code: 'KD-SEA-01',
      icon: '🚢',
      name: 'Xe Container Xuất Cảng #01',
      destName: 'Cảng Biển Quốc Tế (Tàu Viễn Dương)',
      routeType: 'sea',
      cargo: '1 Cont 96 hộp ThermoKĐ • Tàu đi Châu Âu 🇪🇺',
      kind: 'semi',
      cabColor: '#0284c7',
      cargoColor: '#f97316',
      ringColor: '#22d3ee',
      speed: 18.5,
      phaseOffset: 0.22,
      waypoints: [
        [27.8, G, 12.0, 'Đóng kẹp chì Container tại Cửa Bay 07 HQ'],
        [35.5, G, 12.0, 'Rời Loading Bay ra trục Đông'],
        [35.5, G, 26.4, 'Lăn bánh trên Đại lộ Cảng Quốc Tế'],
        [203.0, G, 26.4, 'Qua Cổng Hải Quan vào đường Cầu Cảng'],
        [203.0, G, 2.0, 'Tiến vào chân Cẩu giàn STS #2'],
        [207.2, G, 2.0, 'Giao Container dưới Cẩu giàn STS lên Tàu biển'],
        [199.0, G, 2.0, 'Hoàn tất xếp tàu — Chuyển làn quay về HQ'],
        [199.0, G, 22.6, 'Rời Cảng Quốc Tế nhập làn về Trụ sở'],
        [39.3, G, 22.6, 'Chạy dọc Đại lộ Đông về Trụ sở'],
        [39.3, G, 12.0, 'Rẽ vào Cửa Bay 07 HQ'],
        [27.8, G, 12.0, 'Sẵn sàng nhận Container mới']
      ]
    },
    {
      id: 'veh-sea-2',
      code: 'KD-SEA-02',
      icon: '🚢',
      name: 'Xe Container Xuất Cảng #02',
      destName: 'Cảng Biển Quốc Tế (Tàu Viễn Dương)',
      routeType: 'sea',
      cargo: '1 Cont 96 hộp ThermoKĐ • Tàu đi Singapore 🇸🇬',
      kind: 'semi',
      cabColor: '#0f766e',
      cargoColor: '#10b981',
      ringColor: '#34d399',
      speed: 18.0,
      phaseOffset: 0.68,
      waypoints: [
        [27.8, G, 15.7, 'Nhận Container xuất khẩu tại Cửa Bay 08 HQ'],
        [35.5, G, 15.7, 'Xuất bến đi Cảng Biển'],
        [35.5, G, 26.4, 'Vận chuyển ra Cảng Nước Sâu'],
        [203.0, G, 26.4, 'Vào đường Cầu Cảng Quốc Tế'],
        [203.0, G, -24.0, 'Tiến vào chân Cẩu giàn STS #1'],
        [207.2, G, -24.0, 'Cẩu STS bốc hàng lên Tàu Viễn Dương'],
        [199.0, G, -24.0, 'Rời cầu cảng quay về Trụ sở'],
        [199.0, G, 22.6, 'Nhập làn cao tốc Cảng — HQ'],
        [39.3, G, 22.6, 'Trên tuyến cao tốc Cảng — HQ'],
        [39.3, G, 15.7, 'Cập bãi Cửa Bay 08'],
        [27.8, G, 15.7, 'Đỗ tại Cửa Bay 08 HQ']
      ]
    },
    {
      id: 'veh-hub-north',
      code: 'KD-HUB-01',
      icon: '🏭',
      name: 'Xe Trung Chuyển Kho Bắc Sông',
      destName: 'Kho Vệ Tinh Bắc Sông (HUB-01)',
      routeType: 'warehouse',
      cargo: '36 hộp ThermoKĐ • Tiếp hàng Kho Bắc Sông',
      kind: 'truck',
      cabColor: '#0ea5e9',
      cargoColor: '#f8fafc',
      ringColor: '#38bdf8',
      speed: 18.2,
      phaseOffset: 0.34,
      waypoints: [
        [27.8, G, -10.2, 'Nhận lô điều chuyển tại Cửa Bay 01 HQ'],
        [39.3, G, -10.2, 'Rời HQ hướng Bắc'],
        [39.3, G, -26.8, 'Rẽ vào Đại lộ Bắc Trụ Sở (làn phải)'],
        [3.1, G, -26.8, 'Tiến vào đường dẫn Cầu Dây Văng'],
        [3.1, G, mb.rampS, 'Lên dốc Cầu Dây Văng Thành Phố'],
        [3.1, mb.deckTop, mb.zS, 'Vượt sông trên Cầu Dây Văng'],
        [3.1, mb.deckTop, mb.zN, 'Qua nhịp chính Cầu Dây Văng'],
        [3.1, G, mb.rampN, 'Xuống dốc bờ Bắc vào Khu CBD'],
        [3.1, G, -160.2, 'Nhập làn Đường Vành Đai Bắc'],
        [58.0, G, -160.2, 'Rẽ vào sân Kho Vệ Tinh Bắc Sông'],
        [58.0, G, -155.2, 'Giao hàng tại Kho Vệ Tinh Bắc Sông (HUB-01)'],
        [58.0, G, -163.8, 'Chuyển làn Vành Đai Bắc quay về'],
        [-3.1, G, -163.8, 'Rời Kho Bắc Sông quay về HQ'],
        [-3.1, G, mb.rampN, 'Lên dốc Bắc Cầu Dây Văng'],
        [-3.1, mb.deckTop, mb.zN, 'Đang qua Cầu Dây Văng về Trụ sở'],
        [-3.1, mb.deckTop, mb.zS, 'Xuống dốc Nam Cầu Dây Văng'],
        [-3.1, G, mb.rampS, 'Vào Đại lộ Bắc Trụ Sở'],
        [-3.1, G, -23.2, 'Rẽ sang trục Đông HQ (làn phải)'],
        [35.5, G, -23.2, 'Chạy dọc trục Đông về Loading Bay'],
        [35.5, G, -10.2, 'Vào cổng Cửa Bay 01'],
        [27.8, G, -10.2, 'Cập Cửa Bay 01 HQ']
      ]
    },
    {
      id: 'veh-hub-south',
      code: 'KD-HUB-02',
      icon: '🏭',
      name: 'Xe Liên Kho Khu Nam & Khu Tây',
      destName: 'Kho Trung Tâm Khu Nam & Kho Khu Tây',
      routeType: 'warehouse',
      cargo: '48 hộp ThermoKĐ • Luân chuyển HUB-02 & HUB-03',
      kind: 'truck',
      cabColor: '#ea580c',
      cargoColor: '#fef08a',
      ringColor: '#fb923c',
      speed: 19.0,
      phaseOffset: 0.78,
      waypoints: [
        [27.8, G, 4.6, 'Nhận hàng phân phối liên kho tại Cửa Bay 05 HQ'],
        [35.5, G, 4.6, 'Xuất phát đi Kho Khu Nam'],
        [35.5, G, 106.1, 'Chạy dọc trục Đông Nam Đô Thị'],
        [8.0, G, 106.1, 'Rẽ vào sân Kho Khu Nam'],
        [8.0, G, 114.5, 'Trả hàng tại Kho Trung Tâm Khu Nam (HUB-02)'],
        [8.0, G, 106.1, 'Rời sân Kho Khu Nam sang Khu Tây'],
        [-116.2, G, 106.1, 'Luân chuyển sang tuyến Kho Khu Tây'],
        [-116.2, G, 85.0, 'Rẽ vào sân Kho Khu Tây'],
        [-122.5, G, 85.0, 'Bàn giao hàng tại Kho Logistics Khu Tây (HUB-03)'],
        [-116.2, G, 85.0, 'Rời Kho Khu Tây nhập làn về HQ'],
        [-116.2, G, 26.4, 'Chạy dọc Đại lộ Sân Bay về hướng Đông'],
        [39.3, G, 26.4, 'Trên Đại lộ trung tâm về HQ'],
        [39.3, G, 4.6, 'Rẽ vào Cửa Bay 05 HQ'],
        [27.8, G, 4.6, 'Hoàn tất vòng luân chuyển liên kho']
      ]
    }
  ];

  // Precompute segment cumulative distances for smooth constant-speed travel + pause at destination!
  const fleet = fleetSpecs.map((spec) => {
    const built = createTrackableVehicle(spec);
    root.add(built.root);

    const segs = [];
    let totalLen = 0;
    for (let i = 0; i < spec.waypoints.length - 1; i++) {
      const a = spec.waypoints[i];
      const b = spec.waypoints[i + 1];
      const len = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
      // Add virtual dwell distance at main destination stop (index 4 or 8) so truck visibly pauses 2.5s to unload!
      const isStop = i === 0 || a[3].includes('Giao') || a[3].includes('Bàn giao') || a[3].includes('Trả hàng') || a[3].includes('Cẩu STS') || a[3].includes('Chuyển pallet');
      const dwell = isStop ? 38 : 0;
      if (dwell > 0) {
        segs.push({ a, b: a, len: dwell, start: totalLen, status: a[3], moving: false, isBayStop: i === 0 });
        totalLen += dwell;
      }
      const inBay = i === 0 || i === spec.waypoints.length - 2;
      segs.push({ a, b, len: Math.max(0.1, len), start: totalLen, status: a[3], moving: true, inBay });
      totalLen += Math.max(0.1, len);
    }

    const startDist = spec.phaseOffset * totalLen;
    const runtime = {
      ...spec,
      mesh: built.root,
      wheels: built.wheels,
      halo: built.halo,
      gpsBeacon: built.gpsBeacon,
      pos: new THREE.Vector3(spec.waypoints[0][0], G, spec.waypoints[0][2]),
      heading: Math.PI / 2,
      distAcc: startDist,
      baseTrips: 2 + Math.floor(spec.phaseOffset * 4),
      statusText: spec.waypoints[0][3],
      progressPct: 0,
      speedKmh: 0,
      tripsCompleted: 2 + Math.floor(spec.phaseOffset * 4),
      segs,
      totalLen
    };

    if (traffic) {
      traffic.register({
        id: spec.id,
        halfWidth: 1.28,
        halfLen: spec.kind === 'semi' ? 4.68 : 3.6,
        priority: 4,
        x: spec.waypoints[0][0],
        y: G,
        z: spec.waypoints[0][2],
        yaw: Math.PI / 2
      });
    }

    built.hitBox.userData = { type: 'vehicle', data: runtime };
    if (interactables) interactables.push(built.hitBox);
    return runtime;
  });

  scene.add(root);
  let trackedId = null;

  return {
    warehouses: [
      { id: 'wh-north', name: 'Kho Vệ Tinh Bắc Sông (HUB-01)', pos: [58, 9.5, -144], camPos: [92, 30, -114], camTarget: [58, 3, -144] },
      { id: 'wh-south', name: 'Kho Trung Tâm Khu Nam (HUB-02)', pos: [8, 9.5, 132], camPos: [38, 28, 96], camTarget: [8, 3, 132] },
      { id: 'wh-west', name: 'Kho Logistics Khu Tây (HUB-03)', pos: [-138, 9.5, 85], camPos: [-98, 28, 108], camTarget: [-138, 3, 85] }
    ],
    getFleet: () => fleet,
    getVehicle: (id) => fleet.find((v) => v.id === id) || null,
    setTrackedVehicle(id) {
      trackedId = id;
    },
    update(dt, elapsed) {
      // Animate live soccer players & ball on the Sports Complex Pitch!
      soccerBall.position.set(
        -15.5 + Math.sin(elapsed * 1.9) * 8.2,
        0.16 + Math.abs(Math.sin(elapsed * 5.2)) * 0.42,
        85.0 + Math.cos(elapsed * 2.5) * 5.4
      );
      soccerPlayers.forEach((sp) => {
        const nx = sp.bx + Math.sin(elapsed * sp.spd * 0.6 + sp.ph) * sp.rx;
        const nz = sp.bz + Math.cos(elapsed * sp.spd * 0.75 + sp.ph) * sp.rz;
        const dx = nx - sp.char.position.x;
        const dz = nz - sp.char.position.z;
        sp.char.position.set(nx, -0.06, nz);
        if (Math.abs(dx) + Math.abs(dz) > 0.0005) {
          sp.char.rotation.y = Math.atan2(dx, dz);
        }
        const stride = Math.sin(elapsed * 10 + sp.ph) * 0.55;
        if (sp.char.userData.legs) {
          sp.char.userData.legs[0].rotation.x = stride;
          sp.char.userData.legs[1].rotation.x = -stride;
        }
        if (sp.char.userData.arms) {
          sp.char.userData.arms[0].rotation.x = -stride * 0.65;
          sp.char.userData.arms[1].rotation.x = stride * 0.65;
        }
      });

      // Animate Live Tennis Matches on Both Courts (Players rallying with rackets + Arcing Tennis Balls!)
      tennisBalls.forEach((tb) => {
        const rally = Math.sin(elapsed * 2.2 + tb.phase); // -1..+1 across court X
        const bx = 13.5 + rally * 7.0;
        const bz = tb.centerZ + Math.cos(elapsed * 1.1 + tb.phase) * 3.1;
        // High parabolic arc over the center net + realistic bounce near each baseline!
        const arc = 0.25 + (1 - rally * rally) * 1.75 + Math.abs(Math.sin(elapsed * 4.4 + tb.phase)) * 0.28;
        tb.mesh.position.set(bx, arc, bz);
      });

      tennisPlayers.forEach((tp) => {
        const ballZ = tp.baseZ + Math.cos(elapsed * 1.1 + tp.courtIdx * 1.7) * 3.1;
        const rally = Math.sin(elapsed * 2.2 + tp.courtIdx * 1.7);
        const approachingMe = tp.side * rally > 0.35;
        const targetZ = tp.baseZ + (ballZ - tp.baseZ) * 0.85;
        tp.char.position.z = THREE.MathUtils.lerp(tp.char.position.z, targetZ, Math.min(1, dt * 6));
        tp.char.position.x = tp.baseX - tp.side * (approachingMe ? 0.65 : 0);

        const swing = approachingMe ? Math.sin(elapsed * 14 + tp.phase) * 0.85 : Math.sin(elapsed * 4 + tp.phase) * 0.12;
        tp.racket.rotation.x = Math.PI * 0.32 - swing;
        tp.racket.rotation.z = swing * 0.45;

        const footStep = Math.sin(elapsed * 9 + tp.phase) * 0.35;
        if (tp.char.userData.legs) {
          tp.char.userData.legs[0].rotation.x = footStep;
          tp.char.userData.legs[1].rotation.x = -footStep;
        }
        if (tp.char.userData.arms) {
          tp.char.userData.arms[1].rotation.x = -0.55 - swing * 0.9;
        }
      });

      function sampleFleetSeg(v, rawDist) {
        const d = ((rawDist % v.totalLen) + v.totalLen) % v.totalLen;
        let seg = v.segs[v.segs.length - 1];
        for (let i = 0; i < v.segs.length; i++) {
          const s = v.segs[i];
          if (d >= s.start && d < s.start + s.len) {
            seg = s;
            break;
          }
        }
        const k = Math.min(1, Math.max(0, (d - seg.start) / seg.len));
        const x = seg.a[0] + (seg.b[0] - seg.a[0]) * k;
        const y = seg.a[1] + (seg.b[1] - seg.a[1]) * k;
        const z = seg.a[2] + (seg.b[2] - seg.a[2]) * k;
        const dx = seg.b[0] - seg.a[0];
        const dz = seg.b[2] - seg.a[2];
        // When backing Westward into bay (`inBay` & `dx < 0`), cab still faces East (+PI/2)
        const yaw = seg.inBay && dx < -0.1 ? Math.PI / 2 : Math.abs(dx) + Math.abs(dz) > 0.01 ? Math.atan2(dx, dz) : v.heading;
        return { x, y, z, yaw, seg, d, dx, dz };
      }

      fleet.forEach((v) => {
        const curr = sampleFleetSeg(v, v.distAcc);
        let actualSpeed = 0;

        if (!curr.seg.moving) {
          v.distAcc += v.speed * dt;
          actualSpeed = 0;
        } else if (traffic) {
          const res = traffic.computeSafeAdvance(
            v.id,
            dt,
            v.speed,
            (step) => {
              const p = sampleFleetSeg(v, v.distAcc + step);
              return { x: p.x, y: p.y, z: p.z, yaw: p.yaw };
            },
            { isParked: false, inBayManeuver: Boolean(curr.seg.inBay) }
          );
          v.distAcc += res.step;
          actualSpeed = res.speed;
        } else {
          v.distAcc += v.speed * dt;
          actualSpeed = v.speed;
        }

        const lap = Math.floor(v.distAcc / v.totalLen);
        if (v.baseTrips + lap > v.tripsCompleted) {
          v.tripsCompleted = v.baseTrips + lap;
        }

        const pose = sampleFleetSeg(v, v.distAcc);
        v.progressPct = Math.round((pose.d / v.totalLen) * 100);
        v.pos.set(pose.x, pose.y, pose.z);
        v.mesh.position.copy(v.pos);
        v.statusText = actualSpeed < 0.4 && pose.seg.moving ? `${pose.seg.status} (Nhường đường giao lộ)` : pose.seg.status;
        v.speedKmh = pose.seg.moving ? Math.round(actualSpeed * 2.6) : 0;

        // Always keep heading synced with segment yaw (even while waiting at a corner) so traffic OBB never points sideways!
        if (pose.seg.moving) {
          let diff = pose.yaw - v.heading;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          const turnRate = actualSpeed > 0.05 ? 10 : 6;
          v.heading += diff * Math.min(1, dt * turnRate);

          const dy = pose.seg.b[1] - pose.seg.a[1];
          const horiz = Math.hypot(pose.dx, pose.dz) || 1;
          v.mesh.rotation.set(-Math.atan2(dy, horiz) * 0.6, v.heading, 0);
          if (actualSpeed > 0.05) {
            v.wheels.forEach((w) => {
              w.rotation.x += dt * (actualSpeed * 0.42);
            });
          }
        } else if (pose.seg.isBayStop) {
          v.heading = Math.PI / 2;
          v.mesh.rotation.set(0, Math.PI / 2, 0);
        }

        if (traffic) {
          const moveYaw =
            pose.seg.moving && Math.abs(pose.dx) + Math.abs(pose.dz) > 0.01
              ? Math.atan2(pose.dx, pose.dz)
              : v.heading;
          traffic.updatePose(v.id, pose.x, pose.y, pose.z, v.heading, {
            moveYaw,
            isParked: !pose.seg.moving,
            inBayManeuver: Boolean(pose.seg.inBay),
            curSpeed: actualSpeed
          });
        }

        const isTracked = trackedId === v.id;
        const pulse = 0.5 + 0.5 * Math.sin(elapsed * (isTracked ? 8 : 3.5));
        v.halo.material.opacity = isTracked ? 0.65 + pulse * 0.35 : 0.22 + pulse * 0.14;
        v.halo.scale.setScalar(isTracked ? 1.15 + pulse * 0.18 : 1.0);
      });
    }
  };
}
