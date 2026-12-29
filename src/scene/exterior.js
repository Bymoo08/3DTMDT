import * as THREE from 'three';
import {
  createEntranceSignTexture,
  createGrassJointPaverTexture,
  createHazardStripeTexture,
  createPlazaPaverTexture,
  createRoadTexture,
  createSkyDomeTexture,
  createSkyscraperFacadeTexture,
  createSolarEvBannerTexture,
  createTruckSideTexture,
  createWaterTexture
} from './textures.js?v=30';
import { buildStylizedPerson } from './characterBuilder.js?v=30';
import { BRIDGES, G, ROAD_TOP, ROADS, bridgeLoop, fitFootprint, isFree, makeLoopPath } from '../data/cityGrid.js?v=30';
import {
  createDetailedCityVehicle,
  createDetailedHeavyTruck,
  createDetailedSkyscraper,
  createDetailedUrbanTree,
  createGlassBusShelter,
  createLuxurySpeedboat,
  createOrnateStreetLamp,
  createParkBenchWithBackrest
} from './urbanAssets.js?v=30';

function createTree(scale = 1, variant = 0) {
  const group = new THREE.Group();
  const trunkMat = new THREE.MeshStandardMaterial({ color: '#785233', roughness: 0.9 });
  const palettes = [
    ['#2f855a', '#38a169', '#276749'],
    ['#3b8d48', '#52b765', '#2e7539'],
    ['#16a34a', '#4ade80', '#15803d']
  ];
  const cols = palettes[variant % palettes.length];
  const leafMats = cols.map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.74 }));

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.15 * scale, 0.23 * scale, 1.85 * scale, 7), trunkMat);
  trunk.position.y = 0.92 * scale;
  group.add(trunk);

  [
    [0, 2.35, 0, 1.15],
    [-0.52, 2.0, 0.34, 0.82],
    [0.54, 2.08, -0.28, 0.86],
    [0.08, 3.0, 0.08, 0.78]
  ].forEach(([x, y, z, r], i) => {
    const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r * scale, 0), leafMats[i % leafMats.length]);
    m.position.set(x * scale, y * scale, z * scale);
    group.add(m);
  });
  return group;
}

function createParcelBox(w = 0.55, h = 0.42, d = 0.55) {
  const box = new THREE.Group();
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    new THREE.MeshStandardMaterial({ color: '#d49a5a', roughness: 0.75 })
  );
  box.add(mesh);

  const tape = new THREE.Mesh(
    new THREE.BoxGeometry(w + 0.01, 0.04, 0.1),
    new THREE.MeshStandardMaterial({ color: '#ff8a1e', roughness: 0.4 })
  );
  tape.position.y = h / 2 - 0.01;
  box.add(tape);
  return box;
}

function createDeliveryTruck(truckSideTex) {
  const built = createDetailedHeavyTruck({
    kind: 'truck',
    cabColor: '#0284c7',
    cargoColor: '#f8fafc',
    ringColor: '#38bdf8',
    cargoSideTex: truckSideTex
  });
  const loadedGroup = new THREE.Group();
  for (let i = 0; i < 4; i++) {
    const p = createParcelBox(0.52, 0.42, 0.52);
    p.position.set(i % 2 === 0 ? -0.42 : 0.42, i < 2 ? 0.92 : 1.38, -2.55);
    loadedGroup.add(p);
  }
  loadedGroup.visible = false;
  built.root.add(loadedGroup);
  return { group: built.root, loadedGroup, blinkerMat: built.blinkerMat, wheels: built.wheels };
}

function createCityCar(color = '#38bdf8', isBus = false, idx = 0) {
  return createDetailedCityVehicle(color, isBus ? 'bus' : idx % 2 === 0 ? 'sedan' : 'suv');
}

function createCargoShip(hullColor = '#0f172a', accent = '#f97316') {
  const ship = new THREE.Group();
  const hull = new THREE.Mesh(
    new THREE.BoxGeometry(5.6, 2.2, 18.5),
    new THREE.MeshStandardMaterial({ color: hullColor, roughness: 0.45 })
  );
  hull.position.y = 0.7;
  ship.add(hull);

  const bow = new THREE.Mesh(
    new THREE.ConeGeometry(3.95, 5.2, 4),
    new THREE.MeshStandardMaterial({ color: hullColor, roughness: 0.45 })
  );
  bow.rotation.x = Math.PI / 2;
  bow.rotation.z = Math.PI / 4;
  bow.position.set(0, 0.7, 11.8);
  ship.add(bow);

  const bridge = new THREE.Mesh(
    new THREE.BoxGeometry(4.4, 3.2, 3.8),
    new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.35 })
  );
  bridge.position.set(0, 3.2, -6.2);
  ship.add(bridge);

  const containerColors = [accent, '#0ea5e9', '#10b981', '#eab308'];
  for (let i = 0; i < 4; i++) {
    const cont = new THREE.Mesh(
      new THREE.BoxGeometry(4.2, 1.7, 3.2),
      new THREE.MeshStandardMaterial({ color: containerColors[i % 4], roughness: 0.5 })
    );
    cont.position.set(0, 2.6, -1.8 + i * 3.5);
    ship.add(cont);
  }
  return ship;
}

function createWarehouseCartWorker() {
  const root = new THREE.Group();
  const metal = new THREE.MeshStandardMaterial({ color: '#475569', metalness: 0.6 });

  const worker = buildStylizedPerson({
    shirtColor: '#f97316',
    pantsColor: '#1e293b',
    hairIndex: 4
  });
  root.add(worker);

  const cartBed = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.08, 0.95), metal);
  cartBed.position.set(0, 0.22, 0.72);
  root.add(cartBed);

  const handle = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.82, 0.06), metal);
  handle.position.set(0, 0.62, 0.28);
  root.add(handle);

  const cartParcels = new THREE.Group();
  for (let i = 0; i < 2; i++) {
    const p = createParcelBox(0.5, 0.36, 0.5);
    p.position.set(0, 0.45 + i * 0.38, 0.72);
    cartParcels.add(p);
  }
  root.add(cartParcels);
  return { root, cartParcels };
}

function createDispatchBoardController() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 220;
  const ctx = canvas.getContext('2d');
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;

  function draw({ bayText, subText, greenLight, parcelCount, deliveredTotal }) {
    ctx.fillStyle = '#091428';
    ctx.fillRect(0, 0, 512, 220);
    ctx.strokeStyle = greenLight ? '#2ee59d' : '#ff8a1e';
    ctx.lineWidth = 6;
    ctx.strokeRect(5, 5, 502, 210);

    ctx.fillStyle = greenLight ? '#2ee59d' : '#ff8a1e';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText('LOADING BAY • THERMOKĐ 500ML', 24, 40);

    ctx.beginPath();
    ctx.arc(466, 40, 16, 0, Math.PI * 2);
    ctx.fillStyle = greenLight ? '#2ee59d' : '#f59e0b';
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText(bayText, 24, 98);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '19px sans-serif';
    ctx.fillText(subText, 24, 138);

    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 20px monospace';
    ctx.fillText(`XẾP LÔ: ${parcelCount}/4  |  ĐÃ GIAO: ${deliveredTotal} HỘP`, 24, 186);
    tex.needsUpdate = true;
  }

  draw({ bayText: 'XE TMDT-01 SẴN SÀNG', subText: 'Nhận ThermoKĐ từ băng chuyền T1', greenLight: false, parcelCount: 0, deliveredTotal: 0 });
  return { texture: tex, draw };
}

function createArchitecturalSkyscraper({ w, h, d, facadeMat, crownColor = '#38bdf8', style = 0 }) {
  const g = new THREE.Group();
  const roofMat = new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.5, metalness: 0.35 });
  const crownMat = new THREE.MeshStandardMaterial({
    color: crownColor,
    emissive: crownColor,
    emissiveIntensity: 0.55
  });

  // Main tower shaft with realistic window grid texture
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    [facadeMat, facadeMat, roofMat, roofMat, facadeMat, facadeMat]
  );
  body.position.y = h / 2;
  g.add(body);

  // Lobby podium base
  const podium = new THREE.Mesh(new THREE.BoxGeometry(w + 2.2, 3.2, d + 2.2), roofMat);
  podium.position.y = 1.6;
  g.add(podium);

  // Architectural rooftop crown & spire variations
  if (style % 3 === 0) {
    const tier = new THREE.Mesh(new THREE.BoxGeometry(w * 0.72, 4.2, d * 0.72), [facadeMat, facadeMat, roofMat, roofMat, facadeMat, facadeMat]);
    tier.position.y = h + 2.1;
    g.add(tier);

    const rim = new THREE.Mesh(new THREE.BoxGeometry(w * 0.75, 0.35, d * 0.75), crownMat);
    rim.position.y = h + 4.3;
    g.add(rim);

    const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.25, 7.5, 6), crownMat);
    spire.position.y = h + 8.0;
    g.add(spire);
  } else if (style % 3 === 1) {
    const rim = new THREE.Mesh(new THREE.BoxGeometry(w + 0.3, 0.45, d + 0.3), crownMat);
    rim.position.y = h + 0.22;
    g.add(rim);

    const mech = new THREE.Mesh(new THREE.BoxGeometry(w * 0.5, 2.6, d * 0.5), roofMat);
    mech.position.y = h + 1.3;
    g.add(mech);
  } else {
    // Diagonal crown fin
    const fin = new THREE.Mesh(new THREE.BoxGeometry(w * 0.86, 3.5, d * 0.86), roofMat);
    fin.position.y = h + 1.75;
    g.add(fin);
    const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.45, 8, 8), crownMat);
    beacon.position.set(0, h + 4.0, 0);
    g.add(beacon);
  }

  return g;
}

function createCableStayedBridge(bCfg = BRIDGES.main) {
  const bridge = new THREE.Group();
  const concreteMat = new THREE.MeshStandardMaterial({ color: '#f1f5f9', roughness: 0.38, metalness: 0.18 });
  const deckMat = new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.72 });
  const cableMat = new THREE.MeshBasicMaterial({ color: '#e0f2fe', transparent: true, opacity: 0.82 });
  const ledTrimMat = new THREE.MeshStandardMaterial({
    color: '#38bdf8',
    emissive: '#22d3ee',
    emissiveIntensity: 1.1
  });
  const goldTrimMat = new THREE.MeshStandardMaterial({
    color: '#fde047',
    emissive: '#f59e0b',
    emissiveIntensity: 1.0
  });

  const deckLen = bCfg.zS - bCfg.zN; // 66m across river
  const deckCenterZ = (bCfg.zS + bCfg.zN) / 2; // -84
  const deckThick = 0.9;
  const deckY = bCfg.deckTop - deckThick / 2;

  // Main horizontal bridge deck spanning North-South across the river (Z = -51..-117)
  const deck = new THREE.Mesh(new THREE.BoxGeometry(bCfg.w, deckThick, deckLen), deckMat);
  deck.position.set(bCfg.x, deckY, deckCenterZ);
  deck.receiveShadow = true;
  bridge.add(deck);

  // Center double-yellow divider + glowing cyan outer safety barriers
  const centerLine = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.04, deckLen), goldTrimMat);
  centerLine.position.set(bCfg.x, bCfg.deckTop + 0.02, deckCenterZ);
  bridge.add(centerLine);

  [-bCfg.w / 2 - 0.15, bCfg.w / 2 + 0.15].forEach((sx) => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.65, deckLen), ledTrimMat);
    rail.position.set(bCfg.x + sx, bCfg.deckTop + 0.3, deckCenterZ);
    bridge.add(rail);
  });

  // Smooth South & North Inclined Approach Ramps connecting ROAD_TOP (-0.12) to deckTop (8.3)
  [
    { zRoad: bCfg.rampS, zDeck: bCfg.zS, sign: 1 },
    { zRoad: bCfg.rampN, zDeck: bCfg.zN, sign: -1 }
  ].forEach(({ zRoad, zDeck, sign }) => {
    const horiz = Math.abs(zRoad - zDeck);
    const rise = bCfg.deckTop - ROAD_TOP;
    const slopeLen = Math.hypot(horiz, rise);
    const slopeAngle = Math.atan2(rise, horiz);
    const midZ = (zRoad + zDeck) / 2;
    const midTopY = (ROAD_TOP + bCfg.deckTop) / 2;

    const ramp = new THREE.Mesh(new THREE.BoxGeometry(bCfg.w, deckThick, slopeLen + 0.4), deckMat);
    ramp.position.set(bCfg.x, midTopY - (deckThick / 2) * Math.cos(slopeAngle), midZ);
    ramp.rotation.x = sign * slopeAngle;
    ramp.receiveShadow = true;
    bridge.add(ramp);

    // Ramp side safety rails
    [-bCfg.w / 2 - 0.15, bCfg.w / 2 + 0.15].forEach((sx) => {
      const rRail = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.55, slopeLen), ledTrimMat);
      rRail.position.set(bCfg.x + sx, midTopY + 0.25, midZ);
      rRail.rotation.x = sign * slopeAngle;
      bridge.add(rRail);
    });

    // Under-ramp support piers
    const pier = new THREE.Mesh(new THREE.BoxGeometry(bCfg.w - 1.4, rise * 0.52, 1.8), concreteMat);
    pier.position.set(bCfg.x, rise * 0.24, midZ);
    bridge.add(pier);
  });

  // Twin Iconic A-Frame Pylons straddling OUTSIDE the roadway at Z = -65 and Z = -103
  [-65, -103].forEach((pz) => {
    [-bCfg.w / 2 - 1.4, bCfg.w / 2 + 1.4].forEach((sx) => {
      const pier = new THREE.Mesh(new THREE.BoxGeometry(2.6, 10, 4.2), concreteMat);
      pier.position.set(bCfg.x + sx, 4.2, pz);
      bridge.add(pier);

      const leg = new THREE.Mesh(new THREE.BoxGeometry(1.65, 38, 1.85), concreteMat);
      leg.position.set(bCfg.x + sx * 0.62, 26, pz);
      leg.rotation.z = sx > 0 ? 0.14 : -0.14;
      bridge.add(leg);
    });

    const crossBeam = new THREE.Mesh(new THREE.BoxGeometry(bCfg.w + 0.5, 1.8, 2.2), concreteMat);
    crossBeam.position.set(bCfg.x, 31.5, pz);
    bridge.add(crossBeam);

    const apexBeam = new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.0, 2.2), goldTrimMat);
    apexBeam.position.set(bCfg.x, 43.8, pz);
    bridge.add(apexBeam);

    const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.85, 8.5, 8), ledTrimMat);
    spire.position.set(bCfg.x, 48.8, pz);
    bridge.add(spire);

    // Fan of stay cables along both outer edges (100% clear of driving lanes!)
    for (let i = 1; i <= 4; i++) {
      [-1, 1].forEach((dir) => {
        const anchorZ = pz + dir * i * 7.2;
        const topY = 42.5 - i * 1.4;
        const dz = anchorZ - pz;
        const dy = bCfg.deckTop + 0.4 - topY;
        const len = Math.hypot(dz, dy);
        const ang = Math.atan2(dz, dy);
        [-bCfg.w / 2 - 0.15, bCfg.w / 2 + 0.15].forEach((cx) => {
          const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, len, 5), cableMat);
          cable.position.set(bCfg.x + cx, (topY + bCfg.deckTop + 0.4) / 2, (pz + anchorZ) / 2);
          cable.rotation.x = ang;
          bridge.add(cable);
        });
      });
    }
  });

  return { group: bridge, ledTrimMat };
}

function createSolarEvStation() {
  const hub = new THREE.Group();
  const darkMetal = new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.65, roughness: 0.25 });
  const solarMat = new THREE.MeshStandardMaterial({ color: '#0f172a', metalness: 0.75, roughness: 0.16 });
  const greenGlow = new THREE.MeshStandardMaterial({ color: '#34d399', emissive: '#34d399', emissiveIntensity: 1.1 });

  // Paved charging pad
  const pad = new THREE.Mesh(
    new THREE.BoxGeometry(11.5, 0.14, 15.5),
    new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.72 })
  );
  pad.position.y = 0.07;
  hub.add(pad);

  // Canopy pillars & slanted solar roof
  [[-3.8, -5.2], [3.8, -5.2], [-3.8, 5.2], [3.8, 5.2]].forEach(([px, pz]) => {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 3.9, 10), darkMetal);
    col.position.set(px, 1.95, pz);
    hub.add(col);
  });

  const roof = new THREE.Mesh(new THREE.BoxGeometry(9.8, 0.22, 14.2), solarMat);
  roof.position.set(0, 3.95, 0);
  roof.rotation.z = -0.08;
  hub.add(roof);

  const roofRim = new THREE.Mesh(new THREE.BoxGeometry(10.0, 0.1, 14.4), greenGlow);
  roofRim.position.set(0, 3.98, 0);
  roofRim.rotation.z = -0.08;
  hub.add(roofRim);

  // Overhead Glowing Banner ("TRẠM SẠC XE ĐIỆN MẶT TRỜI • SOLAR EV HUB")
  const bannerTex = createSolarEvBannerTexture();
  const banner = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 1.55, 11.6),
    new THREE.MeshStandardMaterial({
      map: bannerTex,
      emissiveMap: bannerTex,
      emissive: '#ffffff',
      emissiveIntensity: 0.6
    })
  );
  banner.position.set(4.6, 4.75, 0);
  hub.add(banner);

  // 4 Supercharger Stalls + 2 Charging EVs
  [-4.5, -1.5, 1.5, 4.5].forEach((sz, idx) => {
    const charger = new THREE.Mesh(new THREE.BoxGeometry(0.55, 1.55, 0.42), darkMetal);
    charger.position.set(-3.2, 0.85, sz);
    hub.add(charger);

    const screen = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.72, 0.28), greenGlow);
    screen.position.set(-2.9, 1.0, sz);
    hub.add(screen);

    if (idx === 0 || idx === 2) {
      const ev = createCityCar(idx === 0 ? '#10b981' : '#38bdf8', false);
      ev.position.set(0.8, 0.08, sz);
      ev.rotation.y = -Math.PI / 2;
      hub.add(ev);
    }
  });

  return hub;
}

function createFountainPlaza() {
  const plaza = new THREE.Group();
  const graniteMat = new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.34, metalness: 0.12 });
  const marbleMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.22, metalness: 0.08 });
  const waterMat = new THREE.MeshStandardMaterial({
    color: '#38bdf8',
    emissive: '#0284c7',
    emissiveIntensity: 0.48,
    roughness: 0.12,
    metalness: 0.22
  });
  const cascadeMat = new THREE.MeshBasicMaterial({
    color: '#bae6fd',
    transparent: true,
    opacity: 0.46,
    side: THREE.DoubleSide,
    depthWrite: false
  });
  const goldMat = new THREE.MeshStandardMaterial({ color: '#eab308', metalness: 0.84, roughness: 0.18 });
  const flowerMat = new THREE.MeshStandardMaterial({ color: '#ec4899', roughness: 0.68 });
  const hedgeMat = new THREE.MeshStandardMaterial({ color: '#15803d', roughness: 0.78 });

  // Outer manicured hedge & blooming flowerbed ring framing the fountain
  const hedgeRing = new THREE.Mesh(new THREE.TorusGeometry(4.05, 0.26, 8, 28), hedgeMat);
  hedgeRing.rotation.x = Math.PI / 2;
  hedgeRing.position.y = 0.16;
  plaza.add(hedgeRing);

  for (let f = 0; f < 12; f++) {
    const a = (f / 12) * Math.PI * 2;
    const bloom = new THREE.Mesh(new THREE.DodecahedronGeometry(0.22, 0), flowerMat);
    bloom.position.set(Math.cos(a) * 4.05, 0.34, Math.sin(a) * 4.05);
    plaza.add(bloom);
  }

  // Tier 1: Grand Sculpted Stone Basin + Coping Rim + Pool
  const basin = new THREE.Mesh(new THREE.CylinderGeometry(3.52, 3.72, 0.52, 28), graniteMat);
  basin.position.y = 0.26;
  plaza.add(basin);

  const copingRim = new THREE.Mesh(new THREE.TorusGeometry(3.56, 0.12, 10, 32), marbleMat);
  copingRim.rotation.x = Math.PI / 2;
  copingRim.position.y = 0.52;
  plaza.add(copingRim);

  const pool1 = new THREE.Mesh(new THREE.CylinderGeometry(3.36, 3.36, 0.1, 28), waterMat);
  pool1.position.y = 0.48;
  plaza.add(pool1);

  // 8 Bronze Perimeter Lion-Spout Nozzles
  for (let s = 0; s < 8; s++) {
    const a = (s / 8) * Math.PI * 2;
    const spout = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), goldMat);
    spout.position.set(Math.cos(a) * 3.15, 0.58, Math.sin(a) * 3.15);
    plaza.add(spout);
  }

  // Tier 2: Fluted Marble Pedestal + Mid Cascade Bowl + Translucent Falling Water Sheet
  const ped1 = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.78, 0.92, 16), marbleMat);
  ped1.position.y = 0.92;
  plaza.add(ped1);

  const bowl2 = new THREE.Mesh(new THREE.CylinderGeometry(1.85, 1.15, 0.32, 24), marbleMat);
  bowl2.position.y = 1.42;
  plaza.add(bowl2);

  const pool2 = new THREE.Mesh(new THREE.CylinderGeometry(1.72, 1.72, 0.08, 24), waterMat);
  pool2.position.y = 1.56;
  plaza.add(pool2);

  const cascade1 = new THREE.Mesh(new THREE.CylinderGeometry(1.82, 2.05, 0.95, 24, 1, true), cascadeMat);
  cascade1.position.y = 0.96;
  plaza.add(cascade1);

  // Tier 3: Upper Bowl + Kinetic Golden Armillary Crown
  const ped2 = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.48, 0.75, 14), goldMat);
  ped2.position.y = 1.92;
  plaza.add(ped2);

  const bowl3 = new THREE.Mesh(new THREE.CylinderGeometry(0.96, 0.52, 0.24, 20), marbleMat);
  bowl3.position.y = 2.34;
  plaza.add(bowl3);

  const cascade2 = new THREE.Mesh(new THREE.CylinderGeometry(0.94, 1.12, 0.8, 20, 1, true), cascadeMat);
  cascade2.position.y = 1.94;
  plaza.add(cascade2);

  const ring1 = new THREE.Mesh(new THREE.TorusGeometry(0.78, 0.07, 10, 28), goldMat);
  ring1.position.y = 3.12;
  plaza.add(ring1);

  const ring2 = new THREE.Mesh(
    new THREE.TorusGeometry(0.52, 0.055, 10, 24),
    new THREE.MeshStandardMaterial({ color: '#22d3ee', emissive: '#22d3ee', emissiveIntensity: 0.95 })
  );
  ring2.position.y = 3.12;
  ring2.rotation.y = Math.PI / 3;
  plaza.add(ring2);

  return { group: plaza, ring1, ring2 };
}

export function buildExterior(scene, pipeline, traffic) {
  const group = new THREE.Group();
  const staticEnvironment = new THREE.Group();
  group.add(staticEnvironment);

  const roadTex = createRoadTexture();
  const hazardTex = createHazardStripeTexture();
  const truckTex = createTruckSideTexture();
  const paverTex = createGrassJointPaverTexture();
  const waterTex = createWaterTexture();

  // ================= 360° REALISTIC SKY DOME =================
  const daySkyTex = createSkyDomeTexture(false);
  const nightSkyTex = createSkyDomeTexture(true);
  const skyMat = new THREE.MeshBasicMaterial({
    map: daySkyTex,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false
  });
  const skyDome = new THREE.Mesh(new THREE.SphereGeometry(560, 30, 20), skyMat);
  skyDome.position.y = -12;
  staticEnvironment.add(skyDome);

  // ================= EXPANSIVE NATURAL BOTANICAL TERRAIN & DISTANT HILLS =================
  const groundCanvas = document.createElement('canvas');
  groundCanvas.width = 512;
  groundCanvas.height = 512;
  const gCtx = groundCanvas.getContext('2d');
  const bgGrad = gCtx.createLinearGradient(0, 0, 512, 512);
  bgGrad.addColorStop(0, '#5ea866');
  bgGrad.addColorStop(0.5, '#68b36f');
  bgGrad.addColorStop(1, '#589f60');
  gCtx.fillStyle = bgGrad;
  gCtx.fillRect(0, 0, 512, 512);

  // Soft organic lawn mottling & fine botanical grass blades (ZERO artificial white grid lines!)
  for (let p = 0; p < 160; p++) {
    const px = (p * 137) % 512;
    const py = (p * 193) % 512;
    const pr = 22 + (p % 5) * 10;
    const rg = gCtx.createRadialGradient(px, py, 2, px, py, pr);
    rg.addColorStop(0, p % 2 === 0 ? 'rgba(118, 196, 118, 0.24)' : 'rgba(64, 136, 76, 0.2)');
    rg.addColorStop(1, 'rgba(94, 168, 102, 0)');
    gCtx.fillStyle = rg;
    gCtx.beginPath();
    gCtx.arc(px, py, pr, 0, Math.PI * 2);
    gCtx.fill();
  }
  for (let i = 0; i < 4200; i++) {
    const bx = (i * 89) % 512;
    const by = (i * 149) % 512;
    gCtx.fillStyle = i % 3 === 0 ? 'rgba(167, 232, 158, 0.16)' : 'rgba(38, 98, 48, 0.15)';
    gCtx.fillRect(bx, by, 2, 3);
  }
  const terrainTex = new THREE.CanvasTexture(groundCanvas);
  terrainTex.wrapS = terrainTex.wrapT = THREE.RepeatWrapping;
  terrainTex.repeat.set(26, 32);
  terrainTex.anisotropy = 8;
  terrainTex.colorSpace = THREE.SRGBColorSpace;

  const worldGround = new THREE.Mesh(
    new THREE.BoxGeometry(680, 0.8, 880),
    new THREE.MeshStandardMaterial({ map: terrainTex, roughness: 0.88 })
  );
  // Top at -0.34 -> clean 6cm..22cm vertical stratification below all parks (-0.23), roads (-0.12), and water (-0.30)!
  worldGround.position.set(-112, -0.74, -10);
  worldGround.receiveShadow = true;
  staticEnvironment.add(worldGround);

  // Distant green rolling hills beyond the expanded North CBD (Z = -224..-250)
  const hillMat = new THREE.MeshStandardMaterial({ color: '#5b8c6e', roughness: 0.95 });
  [
    [-250, -230, 95, 28, 46],
    [-145, -236, 105, 34, 48],
    [-35, -242, 120, 38, 52],
    [75, -236, 105, 33, 48],
    [172, -228, 85, 26, 42]
  ].forEach(([hx, hz, sx, sy, sz]) => {
    const hill = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), hillMat);
    hill.scale.set(sx, sy, sz);
    hill.position.set(hx, -4, hz);
    staticEnvironment.add(hill);
  });

  // ================= SCENIC RIVER & WATERFRONT PROMENADE (Z = -54..-114) =================
  const waterMat = new THREE.MeshStandardMaterial({
    map: waterTex,
    roughness: 0.18,
    metalness: 0.25,
    emissive: '#075985',
    emissiveIntensity: 0.22
  });
  // Stops at X = 217.5 so it NEVER overlaps Ocean Bay (X = 218..558) -> zero water-on-water flicker!
  const river = new THREE.Mesh(new THREE.PlaneGeometry(655, 62), waterMat);
  river.rotation.x = -Math.PI / 2;
  river.position.set(-110, -0.28, -84);
  staticEnvironment.add(river);

  // Stone embankments, classical stone balustrades & waterfront promenade lamps
  const stoneWallMat = new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.55 });
  const balStoneMat = new THREE.MeshStandardMaterial({ color: '#f1f5f9', roughness: 0.42 });
  const southEmbankment = new THREE.Mesh(new THREE.BoxGeometry(596, 0.72, 3.4), stoneWallMat);
  southEmbankment.position.set(-142, -0.1, -52.2);
  staticEnvironment.add(southEmbankment);

  const northEmbankment = new THREE.Mesh(new THREE.BoxGeometry(596, 0.72, 3.4), stoneWallMat);
  northEmbankment.position.set(-142, -0.1, -115.5);
  staticEnvironment.add(northEmbankment);

  // Sculpted Waterfront Promenade Balustrade Posts & Lamps along South & North Riverbanks (clear of bridges X=0 & X=-148!)
  for (let rx = -132; rx <= 144; rx += 12) {
    if (Math.abs(rx) < 9 || Math.abs(rx + 148) < 9) continue;
    [-50.8, -116.8].forEach((rz, bankIdx) => {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.96, 0.42), balStoneMat);
      post.position.set(rx, 0.48, rz);
      staticEnvironment.add(post);

      const rail = new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.14, 0.24), balStoneMat);
      rail.position.set(rx + 6, 0.82, rz);
      if (Math.abs(rx + 6) >= 9 && Math.abs(rx + 6 + 148) >= 9 && rx + 6 <= 150) {
        staticEnvironment.add(rail);
      }

      if (bankIdx === 0 && Math.abs(rx) % 24 === 0) {
        const promLamp = createOrnateStreetLamp({ doubleArm: false, height: 3.9 });
        promLamp.position.set(rx, 0.22, -50.2);
        promLamp.rotation.y = Math.PI;
        staticEnvironment.add(promLamp);
      }
    });
  }

  // Luxury Waterfront Marina Pier, Floating Timber Finger Docks, Parasols & Moored Speedboats (Z = -48..-63, X = 12..30)
  const teakMat = new THREE.MeshStandardMaterial({ color: '#a46b3e', roughness: 0.62 });
  const pierDeck = new THREE.Mesh(new THREE.BoxGeometry(16.5, 0.26, 9.5), teakMat);
  pierDeck.position.set(20, 0.28, -55.2);
  staticEnvironment.add(pierDeck);

  // Marina timber pilings & twin finger piers extending into river
  [13.5, 20.0, 26.5].forEach((mx) => {
    const finger = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.22, 6.8), teakMat);
    finger.position.set(mx, 0.18, -62.4);
    staticEnvironment.add(finger);

    [-58.5, -65.2].forEach((pz) => {
      const piling = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 1.45, 8), new THREE.MeshStandardMaterial({ color: '#5c3a21', roughness: 0.88 }));
      piling.position.set(mx, 0.35, pz);
      staticEnvironment.add(piling);
    });
  });

  const mooredBoats = [
    { mesh: createLuxurySpeedboat('#38bdf8'), x: 16.8, z: -62.5, phase: 0.2 },
    { mesh: createLuxurySpeedboat('#f59e0b'), x: 23.3, z: -62.8, phase: 1.9 }
  ];
  mooredBoats.forEach((mb) => {
    mb.mesh.position.set(mb.x, -0.22, mb.z);
    mb.mesh.rotation.y = Math.PI;
    group.add(mb.mesh);
  });

  // Iconic North-South Cable-Stayed Bridge across the river with smooth approach ramps!
  const bridge = createCableStayedBridge(BRIDGES.main);
  staticEnvironment.add(bridge.group);

  // ================= CENTRAL HQ CAMPUS PLAZA, FOUNTAIN & PARKS =================
  const plazaSlab = new THREE.Mesh(
    new THREE.BoxGeometry(61.5, 0.08, 32.5),
    new THREE.MeshStandardMaterial({ map: paverTex, roughness: 0.5 })
  );
  // Top at -0.19 (strictly above worldGround -0.34, strictly below lawns -0.165 and roads -0.12 -> zero Z-fighting!)
  plazaSlab.position.set(-1.5, -0.23, 3.2);
  plazaSlab.receiveShadow = true;
  staticEnvironment.add(plazaSlab);

  const grassMat = new THREE.MeshStandardMaterial({ color: '#5c8a58', roughness: 0.88 });
  [
    [-19.5, 17.6, 15, 3.2],
    [9.5, 17.6, 19, 3.2],
    [-26.5, 0, 6.8, 24],
    [0, -16.8, 43, 4.6],
    [-56, 0, 23, 36],     // West Central Ecological Park
    [-82, -46.2, 130, 8], // West Riverside Green Belt
    [82, -46.2, 130, 8]   // East Riverside Green Belt
  ].forEach(([x, z, w, d]) => {
    const lawn = new THREE.Mesh(new THREE.BoxGeometry(w, 0.06, d), grassMat);
    // Top at -0.165 (2.5cm cleanly above plazaSlab -0.19!)
    lawn.position.set(x, -0.195, z);
    lawn.receiveShadow = true;
    staticEnvironment.add(lawn);
  });

  // Grand Kinetic Fountain Plaza cleanly centered in the West Forecourt Garden (100% clear of Signboard & Bus Shelter!)
  const fountain = createFountainPlaza();
  fountain.group.scale.setScalar(0.84);
  fountain.group.position.set(-28.6, -0.18, 12.2);
  group.add(fountain.group);

  // Solar EV Supercharger Hub on West Campus (X = -27.5, Z = 3.5)
  const solarEvHub = createSolarEvStation();
  solarEvHub.position.set(-27.2, -0.18, 3.5);
  staticEnvironment.add(solarEvHub);

  // West Ecological Park Lotus Pond, Stone Rim & Teak Benches with Backrests
  const pondRim = new THREE.Mesh(
    new THREE.TorusGeometry(6.05, 0.28, 8, 28),
    new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.5 })
  );
  pondRim.rotation.x = Math.PI / 2;
  pondRim.position.set(-56, -0.05, 2.5);
  staticEnvironment.add(pondRim);

  const parkPond = new THREE.Mesh(
    new THREE.CylinderGeometry(5.85, 6.0, 0.14, 24),
    new THREE.MeshStandardMaterial({ color: '#0ea5e9', emissive: '#0369a1', emissiveIntensity: 0.2, roughness: 0.14, metalness: 0.25 })
  );
  parkPond.position.set(-56, -0.12, 2.5);
  staticEnvironment.add(parkPond);

  [
    [-16.5, 14.2, 0],
    [-2.5, 14.2, 0],
    [14.5, 14.2, 0],
    [-48.8, 2.5, -Math.PI / 2],
    [-48.8, 9.5, -Math.PI / 2],
    [-18, -43.5, Math.PI],
    [6, -43.5, Math.PI],
    [28, -43.5, Math.PI]
  ].forEach(([bx, bz, rotY]) => {
    const bench = createParkBenchWithBackrest();
    bench.position.set(bx, -0.16, bz);
    bench.rotation.y = rotY;
    staticEnvironment.add(bench);
  });

  // Modern Glass Transit Bus Stop Shelters on Grand Boulevard Sidewalk (100% clear of Fountain & Signboard!)
  [-32.2, 17.5].forEach((sx) => {
    if (!isFree(sx, 19.1, 0.6)) return;
    const shelter = createGlassBusShelter();
    shelter.position.set(sx, -0.17, 19.0);
    staticEnvironment.add(shelter);
  });

  // ================= UNIFIED ARTERIAL CITY ROAD NETWORK (ZERO INTERSECTION Z-FIGHTING!) =================
  const roadHorizMat = new THREE.MeshStandardMaterial({ map: roadTex, roughness: 0.78 });
  const roadVertTex = roadTex.clone();
  roadVertTex.needsUpdate = true;
  roadVertTex.rotation = Math.PI / 2;
  roadVertTex.center.set(0.5, 0.5);
  roadVertTex.repeat.set(1, 5);
  const roadVertMat = new THREE.MeshStandardMaterial({ map: roadVertTex, roughness: 0.78 });
  const curbMat = new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.55 });
  const junctionAsphaltMat = new THREE.MeshStandardMaterial({ color: '#283548', roughness: 0.78 });
  const crossBorderMat = new THREE.MeshStandardMaterial({ color: '#f1f5f9', roughness: 0.6 });

  const xRoads = ROADS.filter((r) => r.axis === 'x');
  const zRoads = ROADS.filter((r) => r.axis === 'z');

  // Stratified Y levels prevent ALL coplanar road/curb Z-fighting at every intersection!
  // E-W curbs: top -0.150 | N-S curbs: top -0.144 | E-W asphalt: top -0.126 | N-S asphalt: top -0.120 | Junction caps: top -0.114
  ROADS.forEach((rd) => {
    const len = rd.to - rd.from;
    const mid = (rd.from + rd.to) / 2;
    if (rd.apron) {
      const curb = new THREE.Mesh(new THREE.BoxGeometry(rd.w + 0.8, 0.06, len + 0.6), curbMat);
      curb.position.set(rd.c, -0.178, mid);
      staticEnvironment.add(curb);

      const apronSlab = new THREE.Mesh(new THREE.BoxGeometry(rd.w, 0.06, len), junctionAsphaltMat);
      apronSlab.position.set(rd.c, -0.146, mid);
      apronSlab.receiveShadow = true;
      staticEnvironment.add(apronSlab);
      return;
    }
    if (rd.axis === 'x') {
      const curb = new THREE.Mesh(new THREE.BoxGeometry(len, 0.06, rd.w + 1.0), curbMat);
      curb.position.set(mid, -0.18, rd.c);
      staticEnvironment.add(curb);

      const r = new THREE.Mesh(new THREE.BoxGeometry(len, 0.06, rd.w), roadHorizMat);
      r.position.set(mid, -0.156, rd.c);
      r.receiveShadow = true;
      staticEnvironment.add(r);
    } else {
      const curb = new THREE.Mesh(new THREE.BoxGeometry(rd.w + 1.0, 0.06, len), curbMat);
      curb.position.set(rd.c, -0.174, mid);
      staticEnvironment.add(curb);

      const r = new THREE.Mesh(new THREE.BoxGeometry(rd.w, 0.06, len), roadVertMat);
      r.position.set(rd.c, -0.15, mid);
      r.receiveShadow = true;
      staticEnvironment.add(r);
    }
  });

  // Clean dark asphalt intersection squares + white stop-bars at every E-W × N-S road crossing!
  xRoads.forEach((xr) => {
    zRoads.forEach((zr) => {
      if (zr.apron) return;
      if (zr.c >= xr.from - 1 && zr.c <= xr.to + 1 && xr.c >= zr.from - 1 && xr.c <= zr.to + 1) {
        const jBox = new THREE.Mesh(new THREE.BoxGeometry(zr.w + 0.1, 0.04, xr.w + 0.1), junctionAsphaltMat);
        jBox.position.set(zr.c, -0.134, xr.c);
        jBox.receiveShadow = true;
        staticEnvironment.add(jBox);

        // Crisp white stop lines on main avenue intersections
        if (xr.main) {
          [-zr.w / 2 - 0.5, zr.w / 2 + 0.5].forEach((sx) => {
            const stopBar = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.016, xr.w - 0.6), crossBorderMat);
            stopBar.position.set(zr.c + sx, -0.109, xr.c);
            staticEnvironment.add(stopBar);
          });
        }
      }
    });
  });

  // Zebra Crosswalks (raised cleanly to Y_top = -0.106 above road top -0.114 -> 0 flicker!)
  const zebraMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.62 });
  [-9.0, 14.0, -33.0].forEach((zx) => {
    for (let s = 0; s < 5; s++) {
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.02, 0.58), zebraMat);
      stripe.position.set(zx, -0.112, 21.6 + s * 1.42);
      staticEnvironment.add(stripe);
    }
  });

  // Sleek Low-Profile European Monolith Entrance Totem on South-West Driveway Lawn (100% clear of Fountain & Flagpole!)
  const poleMat = new THREE.MeshStandardMaterial({ color: '#334155', metalness: 0.6, roughness: 0.3 });
  const signPlinth = new THREE.Mesh(
    new THREE.BoxGeometry(7.2, 0.42, 0.62),
    new THREE.MeshStandardMaterial({ color: '#c8beac', roughness: 0.58 })
  );
  signPlinth.position.set(-14.2, 0.04, 18.7);
  staticEnvironment.add(signPlinth);

  const signTex = createEntranceSignTexture();
  const signBoard = new THREE.Mesh(
    new THREE.BoxGeometry(6.8, 1.25, 0.28),
    new THREE.MeshStandardMaterial({ map: signTex, emissiveMap: signTex, emissive: '#e8e0d0', emissiveIntensity: 0.42 })
  );
  signBoard.position.set(-14.2, 0.92, 18.7);
  staticEnvironment.add(signBoard);

  // ================= EXTRA RICH CITY-WIDE DECORATIONS (FLOWER PLANTERS, RIVERSIDE PERGOLAS & HEDGES) =================
  const decorStoneMat = new THREE.MeshStandardMaterial({ color: '#cfc5b4', roughness: 0.58 });
  const decorWoodMat = new THREE.MeshStandardMaterial({ color: '#7d4e31', roughness: 0.6 });
  const decorHedgeMat = new THREE.MeshStandardMaterial({ color: '#3b6e3e', roughness: 0.8 });
  const flowerAccentMats = [
    new THREE.MeshStandardMaterial({ color: '#d95b7a', roughness: 0.72 }),
    new THREE.MeshStandardMaterial({ color: '#e2a93b', roughness: 0.72 }),
    new THREE.MeshStandardMaterial({ color: '#8f6ec7', roughness: 0.72 }),
    new THREE.MeshStandardMaterial({ color: '#e07a5f', roughness: 0.72 })
  ];

  // Manicured Flowering Stone Planter Beds along Grand Boulevard & Riverside Promenade
  [
    [-44, 19.2], [-26, 30.2], [-12, 30.2], [10, 30.2], [26, 30.2], [48, 30.2],
    [-64, -46.2], [-42, -46.2], [-22, -46.2], [18, -46.2], [40, -46.2], [62, -46.2],
    [-56, -12.5], [-56, 15.5], [-46, -4.5], [-66, 8.5]
  ].forEach(([fx, fz], idx) => {
    if (!isFree(fx, fz, 1.2)) return;
    const bed = new THREE.Group();
    const box = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.42, 1.2), decorStoneMat);
    box.position.y = 0.21;
    bed.add(box);
    const hedge = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.34, 0.92), decorHedgeMat);
    hedge.position.y = 0.52;
    bed.add(hedge);
    for (let k = -1; k <= 1; k++) {
      const fl = new THREE.Mesh(new THREE.DodecahedronGeometry(0.28, 0), flowerAccentMats[(idx + k + 4) % 4]);
      fl.position.set(k * 0.95, 0.76, 0);
      bed.add(fl);
    }
    bed.position.set(fx, -0.17, fz);
    staticEnvironment.add(bed);
  });

  // 2 Scenic Riverside Timber Pergola Cafes & Viewing Decks along the South Riverbank
  [-36, 48].forEach((px, pIdx) => {
    if (!isFree(px, -46.4, 3.2)) return;
    const perg = new THREE.Group();
    const deck = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.16, 4.4), decorWoodMat);
    deck.position.y = 0.08;
    perg.add(deck);
    [[-3.2, -1.8], [3.2, -1.8], [-3.2, 1.8], [3.2, 1.8]].forEach(([cx, cz]) => {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.24, 3.1, 0.24), decorWoodMat);
      col.position.set(cx, 1.6, cz);
      perg.add(col);
    });
    for (let b = -3; b <= 3; b++) {
      const beam = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.14, 0.22), decorWoodMat);
      beam.position.set(0, 3.18, b * 0.65);
      perg.add(beam);
    }
    const bench = createParkBenchWithBackrest();
    bench.position.set(0, 0.16, 0.6);
    bench.rotation.y = Math.PI;
    perg.add(bench);
    perg.position.set(px, -0.16, -46.4);
    staticEnvironment.add(perg);
  });

  // ================= 8-BAY SMART EAST LOADING TERMINAL (DOCK X: 20.6..23.4, APRON X: 23.4..33.2) =================
  // Compact 2.8m dock platform + 9.8m deep apron so even 9.3m semi-trucks park 100% clear of X=35.5 road lane!
  const dock = new THREE.Mesh(
    new THREE.BoxGeometry(2.8, 0.42, 29.8),
    new THREE.MeshStandardMaterial({ color: '#94a3b8', roughness: 0.68 })
  );
  dock.position.set(22.0, -0.05, 2.7);
  dock.receiveShadow = true;
  staticEnvironment.add(dock);

  const hazardEdge = new THREE.Mesh(
    new THREE.BoxGeometry(0.26, 0.18, 29.8),
    new THREE.MeshStandardMaterial({ map: hazardTex, roughness: 0.58 })
  );
  hazardEdge.position.set(23.38, 0.06, 2.7);
  staticEnvironment.add(hazardEdge);

  // 8 Roll-Up Industrial Dock Doors, Steel Dock Levelers, Safety Bollards & Numbered Bay Striping
  const bayLineMat = new THREE.MeshStandardMaterial({ color: '#fbbf24', roughness: 0.55 });
  const bumperMat = new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.85 });
  const doorShutterMat = new THREE.MeshStandardMaterial({ color: '#334155', metalness: 0.55, roughness: 0.35 });
  const bayCentersZ = [-10.2, -6.5, -2.8, 0.9, 4.6, 8.3, 12.0, 15.7];
  bayCentersZ.forEach((bz, idx) => {
    // Roll-up steel shutter door on East facade (skip Z=4.6 where main conveyor portal sits)
    if (Math.abs(bz - 5.0) > 1.2) {
      const shutter = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.35, 2.15), doorShutterMat);
      shutter.position.set(20.68, 1.32, bz);
      staticEnvironment.add(shutter);
    }

    // Steel dock leveler plate & yellow safety bollards
    const leveler = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.03, 1.85), doorShutterMat);
    leveler.position.set(22.75, 0.17, bz);
    staticEnvironment.add(leveler);

    [-1.55, 1.55].forEach((off) => {
      if (idx > 0 && off < 0) return;
      const line = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.015, 0.12), bayLineMat);
      line.position.set(27.8, -0.112, bz + off);
      staticEnvironment.add(line);

      const bollard = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.68, 8), bayLineMat);
      bollard.position.set(23.28, 0.45, bz + off);
      staticEnvironment.add(bollard);
    });
    [-0.75, 0.75].forEach((bo) => {
      const bumper = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.32, 0.42), bumperMat);
      bumper.position.set(23.48, 0.02, bz + bo);
      staticEnvironment.add(bumper);
    });
  });

  const canopy = new THREE.Mesh(
    new THREE.BoxGeometry(4.8, 0.16, 29.6),
    new THREE.MeshStandardMaterial({ color: '#bae6fd', transparent: true, opacity: 0.48, roughness: 0.12 })
  );
  canopy.position.set(22.8, 3.65, 2.7);
  staticEnvironment.add(canopy);

  const canopyTrim = new THREE.Mesh(
    new THREE.BoxGeometry(4.9, 0.1, 29.7),
    new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.65, roughness: 0.28 })
  );
  canopyTrim.position.set(22.8, 3.74, 2.7);
  staticEnvironment.add(canopyTrim);

  const boardCtrl = createDispatchBoardController();
  const dispatchBoard = new THREE.Mesh(
    new THREE.BoxGeometry(0.2, 1.8, 4.4),
    new THREE.MeshStandardMaterial({
      map: boardCtrl.texture,
      emissiveMap: boardCtrl.texture,
      emissive: '#ffffff',
      emissiveIntensity: 0.58
    })
  );
  dispatchBoard.position.set(25.18, 4.65, 5.2);
  staticEnvironment.add(dispatchBoard);

  const signalBeaconMat = new THREE.MeshStandardMaterial({
    color: '#f59e0b',
    emissive: '#f59e0b',
    emissiveIntensity: 1.5
  });
  [-11.6, 0.2, 11.0, 17.0].forEach((bz) => {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 12), signalBeaconMat);
    b.position.set(25.15, 3.88, bz);
    group.add(b);
  });

  const loaderWorker = createWarehouseCartWorker();
  loaderWorker.root.position.set(22.1, 0.16, 5.0);
  loaderWorker.root.rotation.y = Math.PI / 2;
  group.add(loaderWorker.root);

  // Continuous closed-loop delivery circuits for TMDT-01 (Bay 3: Z=-2.8) & TMDT-02 (Bay 6: Z=8.3)
  // Parked at X=27.2 (3.5m clear of X=35.5 Southbound driving lane!) -> ZERO congestion & ZERO collisions!
  function buildLocalTruckRoute(bayZ) {
    const pts = [
      [27.2, G, bayZ],      // 0: Parked loading inside deep dock apron (100% off-road!)
      [35.5, G, bayZ],      // 1: Pull out onto East Logistics Ave (Southbound right-hand lane X=35.5)
      [35.5, G, 60.2],      // 2: Drive South to Outer-South Ave (Westbound right-hand lane Z=60.2)
      [-36.7, G, 60.2],     // 3: Drive West across South Park District
      [-36.7, G, -23.2],    // 4: Drive North on West Park Ave (Northbound right-hand lane X=-36.7)
      [35.5, G, -23.2],     // 5: Drive East on North Campus Ave (Eastbound right-hand lane Z=-23.2)
      [35.5, G, bayZ],      // 6: Approach Loading Bay entrance along X=35.5
      [27.2, G, bayZ]       // 7: Back smoothly into dedicated bay
    ];
    const segs = [];
    let total = 0;
    // Initial loading dwell at bay (equivalent to ~9s at 11m/s -> 98 virtual units)
    segs.push({ a: pts[0], b: pts[0], len: 88, start: 0, kind: 'loading' });
    total += 88;
    segs.push({ a: pts[0], b: pts[0], len: 26, start: total, kind: 'green' });
    total += 26;
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i];
      const b = pts[i + 1];
      const len = Math.max(0.2, Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]));
      const kind = i === pts.length - 2 ? 'backing' : i === 0 ? 'pullout' : 'driving';
      segs.push({ a, b, len, start: total, kind });
      total += len;
    }
    return { segs, total };
  }

  const trucks = [
    { obj: createDeliveryTruck(truckTex), id: 'tmdt-01', bayZ: -2.8, dist: 0, speed: 12.2, route: buildLocalTruckRoute(-2.8), code: 'TMDT-01', currentBatch: null, deliveredDone: false },
    { obj: createDeliveryTruck(truckTex), id: 'tmdt-02', bayZ: 8.3, dist: 195, speed: 12.0, route: buildLocalTruckRoute(8.3), code: 'TMDT-02', currentBatch: null, deliveredDone: false }
  ];
  trucks.forEach((tr) => {
    group.add(tr.obj.group);
    if (traffic) {
      traffic.register({ id: tr.id, halfWidth: 1.22, halfLen: 3.55, priority: 3, x: 27.2, y: G, z: tr.bayZ, yaw: Math.PI / 2 });
    }
  });

  // ================= CALM WIDE LOW-TO-MID-RISE EUROPEAN CAMPUS BUILDINGS =================
  // Soft matte limestone, sage-grey, warm taupe & cool slate (low height comparable to HQ, wider footprints!)
  const facadeMaterials = [
    { baseColor: '#cfc5b6', glassColor: '#4c6b80', warmLit: '#dec49a', seed: 1 },
    { baseColor: '#c2b9aa', glassColor: '#526f7d', warmLit: '#d9be92', seed: 2 },
    { baseColor: '#b5beb8', glassColor: '#456a6e', warmLit: '#d8c298', seed: 3 },
    { baseColor: '#b7bec4', glassColor: '#4e6378', warmLit: '#d6ba90', seed: 4 }
  ].map((cfg) => {
    const tex = createSkyscraperFacadeTexture(cfg);
    return new THREE.MeshStandardMaterial({
      map: tex,
      emissiveMap: tex,
      emissive: '#f5ead6',
      emissiveIntensity: 0.08,
      roughness: 0.48,
      metalness: 0.16
    });
  });

  const skylineSpecs = [
    // South District Blocks — wide, low-rise European campus halls (11m..16m, never towering over HQ!)
    [-112, 46, 28, 15, 22, 0, '#b59867'],
    [-72, 46, 26, 13, 21, 1, '#b59867'],
    [76, 46, 26, 14, 21, 0, '#b59867'],
    [114, 46, 28, 16, 22, 2, '#b59867'],
    [-96, 82, 30, 16, 24, 2, '#b59867'],
    [-54, 84, 26, 14, 22, 1, '#b59867'],
    [54, 84, 26, 14, 22, 0, '#b59867'],
    [96, 82, 30, 16, 24, 3, '#b59867'],
    // East Tech & Commercial District (wide 3-4 story European pavilions!)
    [64, -14, 24, 14, 20, 0, '#b59867'],
    [64, 14, 24, 12, 20, 1, '#b59867'],
    [100, -16, 28, 16, 24, 2, '#b59867'],
    [100, 16, 28, 15, 22, 3, '#b59867'],
    [130, -2, 32, 18, 26, 0, '#b59867'],
    // West Parkside Pavilions (X = -96..-128)
    [-96, -14, 26, 15, 22, 2, '#b59867'],
    [-96, 16, 26, 13, 22, 1, '#b59867'],
    [-126, 2, 30, 17, 24, 0, '#b59867'],
    // North Waterfront European Boulevard Blocks across the River (wide & mid-low 16m..22m!)
    [-128, -134, 30, 17, 24, 1, '#b59867'],
    [-92, -132, 30, 19, 24, 2, '#b59867'],
    [-56, -135, 32, 20, 25, 0, '#b59867'],
    [-18, -134, 34, 22, 26, 2, '#b59867'],
    [22, -134, 32, 21, 25, 3, '#b59867'],
    [60, -135, 30, 19, 24, 0, '#b59867'],
    [96, -132, 30, 18, 24, 1, '#b59867'],
    [132, -134, 30, 16, 24, 2, '#b59867']
  ];

  skylineSpecs.forEach(([x, z, w, h, d, matIdx, crownCol], idx) => {
    const fitted = fitFootprint(x, z, w + 2.4, d + 2.4, { margin: 1.5, maxShift: 22 });
    if (!fitted) return;
    const tower = createDetailedSkyscraper({
      w: w * fitted.scale,
      h,
      d: d * fitted.scale,
      facadeMat: facadeMaterials[matIdx % facadeMaterials.length],
      crownColor: crownCol,
      style: idx
    });
    tower.position.set(fitted.x, -0.19, fitted.z);
    staticEnvironment.add(tower);
  });

  // ================= LUSH URBAN FORESTRY & BOULEVARD TREES (ROAD-SAFE!) =================
  const treeCoords = [
    [-22, 16.5, 1.05], [-16, 16.5, 0.95], [14, 16.5, 1.05], [19, 16.5, 1.0],
    [-23, -16.5, 1.1], [-12, -16.5, 1.0], [12, -16.5, 1.05], [22, -16.5, 1.1],
    [-64, -8, 1.25], [-50, -9, 1.1], [-65, 4, 1.3], [-47, 5, 1.05],
    [-63, 15, 1.2], [-52, 16, 1.15], [-58, -14, 1.1],
    [-68, 30.8, 1.2], [-48, 30.8, 1.1], [-28, 30.8, 1.15], [-8, 30.8, 1.1],
    [12, 30.8, 1.18], [28, 30.8, 1.05], [52, 30.8, 1.2], [69, 30.8, 1.15],
    [-85, -45, 1.25], [-68, -45, 1.15], [-50, -45, 1.2], [-32, -45, 1.1],
    [-16, -45, 1.22], [16, -45, 1.15], [30, -45, 1.18], [48, -45, 1.25],
    [66, -45, 1.15], [84, -45, 1.2]
  ];
  treeCoords.forEach(([x, z, s], idx) => {
    if (!isFree(x, z, 1.1)) return;
    const t = createDetailedUrbanTree(s, idx, true);
    t.position.set(x, -0.17, z);
    staticEnvironment.add(t);
  });

  // Ornate Double-Arm Boulevard Streetlamps (strictly on sidewalk curbs outside roadways)
  const lampGlowMat = new THREE.MeshStandardMaterial({ color: '#fef9c3', emissive: '#fde047', emissiveIntensity: 0.9 });
  const lampLights = [];
  [-56, -30, -6, 12, 28, 54].forEach((lx, idx) => {
    if (!isFree(lx, 19.4, 0.45)) return;
    const lamp = createOrnateStreetLamp({ doubleArm: true, height: 4.7 });
    lamp.position.set(lx, -0.17, 19.4);
    staticEnvironment.add(lamp);

    if (idx >= 1 && idx <= 4) {
      const pt = new THREE.PointLight('#fde68a', 2.4, 18);
      pt.position.set(lx, 4.3, 19.8);
      pt.visible = false;
      group.add(pt);
      lampLights.push(pt);
    }
  });

  // 3-Color Overhanging Cantilever Traffic Light (South-East Intersection, clear of shifted X=37.4 road!)
  const tlPole = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 4.8, 10), poleMat);
  tlPole.position.set(32.5, 2.2, 19.5);
  staticEnvironment.add(tlPole);

  const tlArm = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.12, 0.12), poleMat);
  tlArm.position.set(34.0, 4.5, 19.5);
  staticEnvironment.add(tlArm);

  const tlHousing = new THREE.Mesh(
    new THREE.BoxGeometry(1.65, 0.56, 0.36),
    new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.4 })
  );
  tlHousing.position.set(34.5, 4.5, 19.55);
  staticEnvironment.add(tlHousing);

  const redLightMat = new THREE.MeshStandardMaterial({ color: '#ef4444', emissive: '#ef4444', emissiveIntensity: 0.2 });
  const amberLightMat = new THREE.MeshStandardMaterial({ color: '#f59e0b', emissive: '#f59e0b', emissiveIntensity: 0.25 });
  const greenLightMat = new THREE.MeshStandardMaterial({ color: '#22c55e', emissive: '#22c55e', emissiveIntensity: 1.5 });
  [
    [34.0, redLightMat],
    [34.5, amberLightMat],
    [35.0, greenLightMat]
  ].forEach(([bx, mat]) => {
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 10), mat);
    bulb.position.set(bx, 4.5, 19.75);
    group.add(bulb);
  });

  // ================= STRICT RIGHT-HAND METROPOLITAN TRAFFIC & BRIDGE LOOPS (ZERO COLLISIONS & ZERO GRIDLOCK!) =================
  // Counter-clockwise right-hand outer lanes: Eastbound (+Z=26.4), Northbound (+X=39.3), Westbound (-Z=-26.8), Southbound (-X=-40.3)
  const campusRingLoop = makeLoopPath([
    [-40.3, G, 26.4],
    [39.3, G, 26.4],
    [39.3, G, -26.8],
    [-40.3, G, -26.8]
  ]);
  // Counter-clockwise right-hand outer lanes: Eastbound (+Z=63.8), Northbound (+X=79.8), Westbound (-Z=-26.8), Southbound (-X=-77.8)
  const outerDistrictLoop = makeLoopPath([
    [-77.8, G, 63.8],
    [79.8, G, 63.8],
    [79.8, G, -26.8],
    [-77.8, G, -26.8]
  ]);
  const mainBridgePath = makeLoopPath(bridgeLoop(BRIDGES.main, 3.1));

  const cityCars = [
    { id: 'car-0', mesh: createCityCar('#0284c7', false, 0), path: campusRingLoop, dist: 12, speed: 10.2, isBus: false },
    { id: 'car-1', mesh: createCityCar('#ea580c', false, 1), path: campusRingLoop, dist: 84, speed: 9.8, isBus: false },
    { id: 'car-2', mesh: createCityCar('#059669', true, 2), path: outerDistrictLoop, dist: 30, speed: 9.2, isBus: true },
    { id: 'car-3', mesh: createCityCar('#eab308', false, 3), path: outerDistrictLoop, dist: 195, speed: 10.4, isBus: false },
    { id: 'car-4', mesh: createCityCar('#7c3aed', false, 4), path: outerDistrictLoop, dist: 360, speed: 10.0, isBus: false },
    { id: 'car-5', mesh: createCityCar('#e11d48', false, 5), path: campusRingLoop, dist: 156, speed: 10.0, isBus: false },
    { id: 'car-6', mesh: createCityCar('#0ea5e9', false, 6), path: mainBridgePath, dist: 22, speed: 12.2, isBus: false },
    { id: 'car-7', mesh: createCityCar('#d97706', true, 7), path: mainBridgePath, dist: 168, speed: 11.4, isBus: true }
  ];
  const tmpCarPos = new THREE.Vector3();
  const tmpCandPos = new THREE.Vector3();
  cityCars.forEach((c) => {
    const pose = c.path.sample(c.dist, tmpCarPos);
    c.mesh.position.copy(tmpCarPos);
    c.mesh.rotation.set(pose.pitch * 0.7, pose.yaw, 0);
    c.yaw = pose.yaw;
    group.add(c.mesh);
    if (traffic) {
      traffic.register({
        id: c.id,
        halfWidth: c.isBus ? 1.24 : 1.05,
        halfLen: c.isBus ? 3.75 : 2.2,
        priority: 2,
        x: tmpCarPos.x,
        y: tmpCarPos.y,
        z: tmpCarPos.z,
        yaw: pose.yaw
      });
    }
  });

  // River Cargo Vessels cruising under the bridge
  const riverShips = [
    { mesh: createCargoShip('#0f172a', '#f97316'), dir: 1, z: -74, offset: 20, speed: 3.1 },
    { mesh: createCargoShip('#1e3a8a', '#22d3ee'), dir: -1, z: -96, offset: 160, speed: 2.6 }
  ];
  riverShips.forEach((s) => group.add(s.mesh));

  // Freeze all static metropolitan blocks/trees/bridge matrices once so wider landscape has ZERO per-frame CPU overhead!
  staticEnvironment.updateMatrixWorld(true);
  staticEnvironment.traverse((obj) => {
    if (obj !== staticEnvironment) {
      obj.matrixAutoUpdate = false;
    }
  });

  scene.add(group);

  let lastBoardKey = '';
  let currentLogisticsSummary = 'Loading Bay sẵn sàng xuất ThermoKĐ 500ml';

  return {
    getLogisticsStatus() {
      return currentLogisticsSummary;
    },
    setSkyTexture(tex) {
      if (tex) {
        skyMat.map = tex;
        skyMat.needsUpdate = true;
      }
    },
    setNightMode(isNight) {
      skyMat.map = isNight ? nightSkyTex : daySkyTex;
      skyMat.needsUpdate = true;
      lampGlowMat.emissiveIntensity = isNight ? 2.0 : 0.7;
      lampLights.forEach((pt) => {
        pt.visible = isNight;
      });
      facadeMaterials.forEach((mat) => {
        mat.emissiveIntensity = isNight ? 0.92 : 0.24;
      });
      bridge.ledTrimMat.emissiveIntensity = isNight ? 1.65 : 0.85;
      waterMat.emissiveIntensity = isNight ? 0.42 : 0.2;
    },
    update(dt, elapsed) {
      // Gentle water shimmer, moored marina boats bobbing & kinetic fountain sculpture
      waterTex.offset.x = (elapsed * 0.018) % 1;
      fountain.ring1.rotation.y = elapsed * 0.65;
      fountain.ring2.rotation.x = elapsed * 0.85;
      mooredBoats.forEach((mb) => {
        mb.mesh.position.y = -0.22 + Math.sin(elapsed * 1.8 + mb.phase) * 0.045;
        mb.mesh.rotation.z = Math.sin(elapsed * 1.4 + mb.phase) * 0.025;
      });

      // City & Bridge closed-loop traffic with active OBB car-following & intersection yielding!
      cityCars.forEach((c) => {
        if (traffic) {
          const res = traffic.computeSafeAdvance(c.id, dt, c.speed, (step) => {
            const p = c.path.sample(c.dist + step, tmpCandPos);
            return { x: tmpCandPos.x, y: tmpCandPos.y, z: tmpCandPos.z, yaw: p.yaw };
          });
          c.dist = (c.dist + res.step) % c.path.length;
          const pose = c.path.sample(c.dist, tmpCarPos);
          c.mesh.position.copy(tmpCarPos);
          c.mesh.rotation.set(pose.pitch * 0.7, pose.yaw, 0);
          traffic.updatePose(c.id, tmpCarPos.x, tmpCarPos.y, tmpCarPos.z, pose.yaw, { curSpeed: res.speed });
        } else {
          c.dist = (c.dist + c.speed * dt) % c.path.length;
          const pose = c.path.sample(c.dist, tmpCarPos);
          c.mesh.position.copy(tmpCarPos);
          c.mesh.rotation.set(pose.pitch * 0.7, pose.yaw, 0);
        }
      });

      // River ships cruising smoothly along the waterway between city & seaport
      riverShips.forEach((s) => {
        const span = 420;
        const x = ((elapsed * s.speed + s.offset) % span) - span / 2 - 20;
        s.mesh.position.set(x * s.dir, -0.35 + Math.sin(elapsed * 1.4 + s.offset) * 0.06, s.z);
        s.mesh.rotation.y = s.dir > 0 ? Math.PI / 2 : -Math.PI / 2;
      });

      let anyGreen = false;
      const deliveredTotal = pipeline ? pipeline.stats.delivered : 0;
      let boardData = {
        bayText: 'CHỜ LÔ THERMOKĐ TỪ KHO',
        subText: 'Băng chuyền T1 kết nối trực tiếp Loading Bay',
        greenLight: false,
        parcelCount: 0,
        deliveredTotal
      };

      function sampleTruckRoute(route, rawD) {
        const d = ((rawD % route.total) + route.total) % route.total;
        let s = route.segs[route.segs.length - 1];
        for (let i = 0; i < route.segs.length; i++) {
          if (d >= route.segs[i].start && d < route.segs[i].start + route.segs[i].len) {
            s = route.segs[i];
            break;
          }
        }
        const k = Math.min(1, Math.max(0, (d - s.start) / s.len));
        const x = s.a[0] + (s.b[0] - s.a[0]) * k;
        const y = s.a[1] + (s.b[1] - s.a[1]) * k;
        const z = s.a[2] + (s.b[2] - s.a[2]) * k;
        let yaw = Math.PI / 2;
        if (s.kind === 'driving' || s.kind === 'pullout') {
          yaw = Math.atan2(s.b[0] - s.a[0], s.b[2] - s.a[2]);
        } else if (s.kind === 'backing') {
          // Backing Westward into bay with cab facing East (+PI/2)
          yaw = Math.PI / 2;
        }
        return { x, y, z, yaw, seg: s, k };
      }

      trucks.forEach((tr) => {
        const g = tr.obj.group;
        tr.obj.blinkerMat.emissiveIntensity = 0.1;

        const curr = sampleTruckRoute(tr.route, tr.dist);
        const isDwell = curr.seg.kind === 'loading' || curr.seg.kind === 'green';
        const isBayManeuver = curr.seg.kind === 'pullout' || curr.seg.kind === 'backing';

        let actualSpeed = tr.speed;
        if (isDwell) {
          tr.dist = (tr.dist + tr.speed * dt) % tr.route.total;
          actualSpeed = 0;
        } else if (traffic) {
          // When backing into bay, motion direction is Westward (-PI/2) even though cab faces East (+PI/2)
          const res = traffic.computeSafeAdvance(
            tr.id,
            dt,
            tr.speed,
            (step) => {
              const p = sampleTruckRoute(tr.route, tr.dist + step);
              return { x: p.x, y: p.y, z: p.z, yaw: p.yaw };
            },
            { isParked: false, inBayManeuver: isBayManeuver }
          );
          tr.dist = (tr.dist + res.step) % tr.route.total;
          actualSpeed = res.speed;
        } else {
          tr.dist = (tr.dist + tr.speed * dt) % tr.route.total;
        }

        const pose = sampleTruckRoute(tr.route, tr.dist);
        g.position.set(pose.x, pose.y, pose.z);
        g.rotation.y = pose.yaw;

        if (traffic) {
          const moveYaw = pose.seg.kind === 'backing' ? -Math.PI / 2 : pose.yaw;
          traffic.updatePose(tr.id, pose.x, pose.y, pose.z, pose.yaw, {
            moveYaw,
            isParked: pose.seg.kind === 'loading' || pose.seg.kind === 'green',
            inBayManeuver: pose.seg.kind === 'pullout' || pose.seg.kind === 'backing',
            curSpeed: actualSpeed
          });
        }

        if (pose.seg.kind === 'loading') {
          tr.deliveredDone = false;
          if (!tr.currentBatch && pipeline) {
            tr.currentBatch = pipeline.takeForDispatch();
          }
          tr.obj.loadedGroup.visible = Boolean(tr.currentBatch) && pose.k > 0.35;
          const count = tr.currentBatch ? Math.min(4, Math.floor(pose.k * 5)) : 0;
          boardData = {
            bayText: tr.currentBatch
              ? `${tr.code}: XẾP LÔ #${tr.currentBatch.id} (24 HỘP)`
              : `${tr.code}: ĐANG CHỜ LÔ QC XONG`,
            subText: 'Bốc xếp ThermoKĐ 500ml tại Bến 8 Cửa Thông Minh',
            greenLight: false,
            parcelCount: count,
            deliveredTotal
          };
          currentLogisticsSummary = boardData.bayText;

          const cartSwing = Math.sin(pose.k * Math.PI * 4) * 0.5 + 0.5;
          loaderWorker.root.position.z = THREE.MathUtils.lerp(loaderWorker.root.position.z, tr.bayZ, Math.min(1, dt * 4));
          loaderWorker.root.position.x = 21.3 + cartSwing * 1.7;
          loaderWorker.cartParcels.visible = cartSwing < 0.85;
        } else if (pose.seg.kind === 'green') {
          anyGreen = true;
          tr.obj.loadedGroup.visible = Boolean(tr.currentBatch);
          tr.obj.blinkerMat.emissiveIntensity = Math.sin(elapsed * 16) > 0 ? 1.8 : 0.1;
          if (tr.currentBatch && !tr.deliveredDone && pipeline) {
            pipeline.markDelivered(tr.currentBatch, tr.code);
            tr.deliveredDone = true;
          }
          boardData = {
            bayText: `${tr.code}: ĐÈN XANH — XUẤT BẾN!`,
            subText: 'Đã niêm phong & xuất hóa đơn điện tử',
            greenLight: true,
            parcelCount: tr.currentBatch ? 4 : 0,
            deliveredTotal: pipeline ? pipeline.stats.delivered : deliveredTotal
          };
          currentLogisticsSummary = `${tr.code} xuất bến giao ThermoKĐ 500ml`;
        } else {
          if (pose.seg.kind === 'pullout') anyGreen = true;
          tr.obj.loadedGroup.visible = Boolean(tr.currentBatch) && pose.seg.kind !== 'backing';
          if (pose.seg.kind === 'backing') tr.currentBatch = null;
          if (actualSpeed > 0.2) {
            tr.obj.wheels.forEach((w) => (w.rotation.x += dt * (actualSpeed * 0.55)));
          }
        }
      });

      const beaconColor = anyGreen ? '#2ee59d' : '#f59e0b';
      signalBeaconMat.color.set(beaconColor);
      signalBeaconMat.emissive.set(beaconColor);
      greenLightMat.emissiveIntensity = anyGreen ? 1.8 : 0.15;
      amberLightMat.emissiveIntensity = anyGreen ? 0.15 : 1.3;
      redLightMat.emissiveIntensity = 0.15;

      const nextBoardKey = `${boardData.bayText}|${boardData.parcelCount}|${boardData.deliveredTotal}|${boardData.greenLight}`;
      if (nextBoardKey !== lastBoardKey) {
        boardCtrl.draw(boardData);
        lastBoardKey = nextBoardKey;
      }
    }
  };
}
