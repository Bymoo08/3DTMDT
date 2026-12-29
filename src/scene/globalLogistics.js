import * as THREE from 'three';
import { createSkyscraperFacadeTexture, createWaterTexture } from './textures.js?v=30';
import { viewState } from '../sim/viewState.js?v=30';
import { ARENA, BRIDGES, G, GLOBES, MALL, ROAD_TOP, bridgeLoop, fitFootprint, isFree, makeLoopPath } from '../data/cityGrid.js?v=30';
import {
  createDetailedExpressVan,
  createDetailedPalmTree,
  createDetailedSkyscraper,
  createLuxurySpeedboat
} from './urbanAssets.js?v=30';

function makeCanvasTexture(w, h, drawFn) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  drawFn(ctx, w, h);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createBannerTexture(title, sub, borderCol = '#22d3ee', bg1 = '#081832', bg2 = '#0f2c59') {
  return makeCanvasTexture(1024, 192, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, bg1);
    g.addColorStop(1, bg2);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = borderCol;
    ctx.lineWidth = 8;
    ctx.strokeRect(6, 6, w - 12, h - 12);
    ctx.fillStyle = '#fde047';
    ctx.font = 'bold 42px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(title, w / 2, 82);
    ctx.fillStyle = '#e0f2fe';
    ctx.font = 'bold 25px sans-serif';
    ctx.fillText(sub, w / 2, 138);
  });
}

function createRunwayTexture() {
  return makeCanvasTexture(512, 2048, (ctx, w, h) => {
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, 0, w, h);
    // Asphalt grain
    for (let i = 0; i < 5000; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.07)';
      ctx.fillRect((i * 73) % w, (i * 137) % h, 3, 3);
    }
    // White side borders
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(22, 0, 10, h);
    ctx.fillRect(w - 32, 0, 10, h);

    // Threshold piano keys top & bottom
    for (let k = 0; k < 8; k++) {
      const x = 58 + k * 52;
      if (k === 3 || k === 4) continue;
      ctx.fillRect(x, 38, 32, 110);
      ctx.fillRect(x, h - 148, 32, 110);
    }
    // Center dashed line
    for (let y = 260; y < h - 260; y += 92) {
      ctx.fillRect(w / 2 - 6, y, 12, 54);
    }
    // Touchdown aiming blocks
    ctx.fillStyle = 'rgba(248,250,252,0.85)';
    ctx.fillRect(88, 320, 62, 130);
    ctx.fillRect(w - 150, 320, 62, 130);
    ctx.fillRect(88, h - 450, 62, 130);
    ctx.fillRect(w - 150, h - 450, 62, 130);

    // Runway numbers
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 72px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('36', w / 2, h - 180);
    ctx.save();
    ctx.translate(w / 2, 225);
    ctx.rotate(Math.PI);
    ctx.fillText('18', 0, 0);
    ctx.restore();
  });
}

// ================= CARGO AIRPLANE (WIDE-BODY BOEING 777F STYLE) =================
function createCargoAirplane(accentColor = '#0ea5e9', stripeColor = '#facc15') {
  const plane = new THREE.Group();
  const whiteMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.25, metalness: 0.2 });
  const accentMat = new THREE.MeshStandardMaterial({ color: accentColor, roughness: 0.3, metalness: 0.25 });
  const stripeMat = new THREE.MeshStandardMaterial({ color: stripeColor, emissive: stripeColor, emissiveIntensity: 0.35 });
  const darkGlass = new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.12, metalness: 0.5 });
  const engineMat = new THREE.MeshStandardMaterial({ color: '#cbd5e1', metalness: 0.65, roughness: 0.25 });

  // Main cylindrical fuselage along Z (-12..+12)
  const fuselage = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.75, 19.5, 16), whiteMat);
  fuselage.rotation.x = Math.PI / 2;
  fuselage.position.set(0, 2.5, 0);
  plane.add(fuselage);

  // Nose cone (+Z is forward)
  const nose = new THREE.Mesh(new THREE.SphereGeometry(1.75, 16, 12), whiteMat);
  nose.scale.set(1, 0.92, 1.85);
  nose.position.set(0, 2.42, 9.7);
  plane.add(nose);

  // Cockpit windshield
  const cockpit = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.62, 1.5), darkGlass);
  cockpit.position.set(0, 3.12, 10.6);
  cockpit.rotation.x = 0.28;
  plane.add(cockpit);

  // Tail cone (-Z)
  const tailCone = new THREE.Mesh(new THREE.ConeGeometry(1.75, 6.2, 16), whiteMat);
  tailCone.rotation.x = -Math.PI / 2;
  tailCone.position.set(0, 2.65, -12.8);
  plane.add(tailCone);

  // Brand cheatline stripes along both sides of fuselage
  [-1.77, 1.77].forEach((sx) => {
    const s1 = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.38, 18.8), accentMat);
    s1.position.set(sx, 2.65, 0.2);
    plane.add(s1);
    const s2 = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.16, 18.8), stripeMat);
    s2.position.set(sx, 2.35, 0.2);
    plane.add(s2);
  });

  // Swept main wings
  [-1, 1].forEach((side) => {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(13.2, 0.24, 3.4), whiteMat);
    wing.position.set(side * 7.4, 2.15, -0.4);
    wing.rotation.y = side * -0.24;
    wing.rotation.z = side * 0.05;
    plane.add(wing);

    // Upturned winglet
    const winglet = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.85, 1.4), accentMat);
    winglet.position.set(side * 13.7, 3.15, -2.0);
    winglet.rotation.z = side * -0.18;
    plane.add(winglet);

    // Under-wing turbofan engine
    const eng = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.72, 3.4, 14), engineMat);
    eng.rotation.x = Math.PI / 2;
    eng.position.set(side * 5.2, 1.35, 1.3);
    plane.add(eng);

    const intake = new THREE.Mesh(
      new THREE.CylinderGeometry(0.68, 0.68, 0.2, 12),
      new THREE.MeshStandardMaterial({ color: '#0f172a', emissive: '#38bdf8', emissiveIntensity: 0.4 })
    );
    intake.rotation.x = Math.PI / 2;
    intake.position.set(side * 5.2, 1.35, 2.95);
    plane.add(intake);
  });

  // Horizontal stabilizers
  [-1, 1].forEach((side) => {
    const hStab = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.16, 1.9), whiteMat);
    hStab.position.set(side * 2.8, 2.9, -13.2);
    hStab.rotation.y = side * -0.26;
    plane.add(hStab);
  });

  // Vertical tail fin with glowing brand logo strip
  const vFin = new THREE.Mesh(new THREE.BoxGeometry(0.32, 5.6, 4.2), accentMat);
  vFin.position.set(0, 5.6, -12.8);
  vFin.rotation.x = -0.26;
  plane.add(vFin);

  const finGold = new THREE.Mesh(new THREE.BoxGeometry(0.36, 1.1, 3.6), stripeMat);
  finGold.position.set(0, 6.4, -13.0);
  finGold.rotation.x = -0.26;
  plane.add(finGold);

  // Navigation & anti-collision strobes
  const portLight = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), new THREE.MeshBasicMaterial({ color: '#ef4444' }));
  portLight.position.set(13.8, 3.3, -2.0);
  plane.add(portLight);

  const stbdLight = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), new THREE.MeshBasicMaterial({ color: '#22c55e' }));
  stbdLight.position.set(-13.8, 3.3, -2.0);
  plane.add(stbdLight);

  const strobeMat = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  const tailStrobe = new THREE.Mesh(new THREE.SphereGeometry(0.26, 8, 8), strobeMat);
  tailStrobe.position.set(0, 8.5, -13.8);
  plane.add(tailStrobe);

  // Landing gear group (hidden when airborne high)
  const gearGroup = new THREE.Group();
  const tireMat = new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.85 });
  const strutMat = new THREE.MeshStandardMaterial({ color: '#94a3b8', metalness: 0.6 });
  [
    [0, 7.6],
    [-2.1, -0.8],
    [2.1, -0.8]
  ].forEach(([gx, gz]) => {
    const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 1.1, 6), strutMat);
    strut.position.set(gx, 0.95, gz);
    gearGroup.add(strut);
    [-0.25, 0.25].forEach((wx) => {
      const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.22, 10), tireMat);
      wh.rotation.z = Math.PI / 2;
      wh.position.set(gx + wx, 0.42, gz);
      gearGroup.add(wh);
    });
  });
  plane.add(gearGroup);

  return { group: plane, gearGroup, strobeMat };
}

// ================= GIANT OCEAN EXPORT CONTAINER SHIP =================
function createMegaContainerShip(hullColor = '#0c4a6e', brandAccent = '#f97316') {
  const ship = new THREE.Group();
  const hullMat = new THREE.MeshStandardMaterial({ color: hullColor, roughness: 0.42 });
  const redWaterlineMat = new THREE.MeshStandardMaterial({ color: '#991b1b', roughness: 0.55 });
  const whiteMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.32 });

  // Lower waterline & upper hull (44m long, 10.5m wide)
  const lower = new THREE.Mesh(new THREE.BoxGeometry(10.2, 1.6, 36), redWaterlineMat);
  lower.position.y = 0.6;
  ship.add(lower);

  const upper = new THREE.Mesh(new THREE.BoxGeometry(10.6, 2.8, 37), hullMat);
  upper.position.y = 2.6;
  ship.add(upper);

  // Sculpted bow (+Z)
  const bow = new THREE.Mesh(new THREE.ConeGeometry(7.5, 10.5, 4), hullMat);
  bow.rotation.x = Math.PI / 2;
  bow.rotation.z = Math.PI / 4;
  bow.position.set(0, 2.4, 23.2);
  ship.add(bow);

  // Bridge superstructure (-Z)
  const tower = new THREE.Mesh(new THREE.BoxGeometry(8.8, 7.2, 5.6), whiteMat);
  tower.position.set(0, 7.4, -12.5);
  ship.add(tower);

  const bridgeGlass = new THREE.Mesh(
    new THREE.BoxGeometry(9.1, 0.9, 5.8),
    new THREE.MeshStandardMaterial({ color: '#0f172a', emissive: '#38bdf8', emissiveIntensity: 0.65 })
  );
  bridgeGlass.position.set(0, 10.1, -12.5);
  ship.add(bridgeGlass);

  const funnel = new THREE.Mesh(
    new THREE.BoxGeometry(2.4, 3.4, 2.8),
    new THREE.MeshStandardMaterial({ color: brandAccent, roughness: 0.4 })
  );
  funnel.position.set(0, 12.2, -13.6);
  ship.add(funnel);

  // 3-tier multi-color container stacks (24 containers!)
  const cols = [brandAccent, '#0284c7', '#10b981', '#eab308', '#6366f1', '#ef4444'];
  const contGeo = new THREE.BoxGeometry(2.8, 1.85, 5.4);
  const contMats = cols.map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.5 }));
  for (let row = 0; row < 4; row++) {
    for (let col = -1; col <= 1; col++) {
      for (let tier = 0; tier < 2 + ((row + col + 2) % 2); tier++) {
        const m = new THREE.Mesh(contGeo, contMats[(row * 3 + col + tier + 3) % contMats.length]);
        m.position.set(col * 3.05, 4.9 + tier * 1.9, -5.5 + row * 6.2);
        ship.add(m);
      }
    }
  }

  // Wake foam trail behind stern
  const wake = new THREE.Mesh(
    new THREE.PlaneGeometry(8.5, 18),
    new THREE.MeshBasicMaterial({ color: '#e0f2fe', transparent: true, opacity: 0.42, depthWrite: false })
  );
  wake.rotation.x = -Math.PI / 2;
  wake.position.set(0, 0.12, -27);
  ship.add(wake);

  return ship;
}

// ================= SHIP-TO-SHORE (STS) PORT GANTRY CRANE =================
function createGantryCrane(craneColor = '#ea580c') {
  const crane = new THREE.Group();
  const frameMat = new THREE.MeshStandardMaterial({ color: craneColor, roughness: 0.4, metalness: 0.45 });
  const darkMat = new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.6, roughness: 0.3 });
  const beaconMat = new THREE.MeshStandardMaterial({ color: '#22d3ee', emissive: '#22d3ee', emissiveIntensity: 1.3 });

  // 4 tall portal legs spanning X = -5..+5, Z = -3.8..+3.8
  [
    [-4.8, -3.6],
    [4.8, -3.6],
    [-4.8, 3.6],
    [4.8, 3.6]
  ].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.95, 22, 0.95), frameMat);
    leg.position.set(lx, 11, lz);
    crane.add(leg);
  });

  // Cross portal beams
  [-3.6, 3.6].forEach((lz) => {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(11.2, 1.1, 0.9), frameMat);
    beam.position.set(0, 14.5, lz);
    crane.add(beam);
  });

  // Main horizontal outreach boom extending +X over docked ship (-9..+28)
  const boom = new THREE.Mesh(new THREE.BoxGeometry(39, 1.35, 5.4), frameMat);
  boom.position.set(9.5, 22.4, 0);
  crane.add(boom);

  // A-frame apex mast & stay rods
  const apex = new THREE.Mesh(new THREE.BoxGeometry(1.4, 9.5, 5.2), frameMat);
  apex.position.set(0, 27.2, 0);
  crane.add(apex);

  const topBeacon = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.5, 5.6), beaconMat);
  topBeacon.position.set(0, 32.1, 0);
  crane.add(topBeacon);

  // Animated Trolley + Hoist Cable + Hanging ThermoKĐ Export Container
  const trolley = new THREE.Group();
  const car = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.9, 3.6), darkMat);
  trolley.add(car);

  const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 10, 6), darkMat);
  cable.position.y = -5.2;
  trolley.add(cable);

  const container = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, 1.85, 5.2),
    new THREE.MeshStandardMaterial({ color: '#0ea5e9', roughness: 0.4, emissive: '#0284c7', emissiveIntensity: 0.18 })
  );
  container.position.y = -10.8;
  trolley.add(container);

  trolley.position.set(6, 21.4, 0);
  crane.add(trolley);

  return { group: crane, trolley, cable, container };
}

// ================= CONTAINER SEMI-TRUCK & EXPRESS VAN =================
function createContainerSemiTruck(cabColor = '#0284c7', contColor = '#f97316') {
  const g = new THREE.Group();
  const cab = new THREE.Mesh(
    new THREE.BoxGeometry(2.2, 2.2, 2.1),
    new THREE.MeshStandardMaterial({ color: cabColor, roughness: 0.3, metalness: 0.25 })
  );
  cab.position.set(0, 1.4, 3.6);
  g.add(cab);

  const glass = new THREE.Mesh(
    new THREE.BoxGeometry(1.95, 0.78, 0.12),
    new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.15 })
  );
  glass.position.set(0, 1.85, 4.66);
  g.add(glass);

  const cont = new THREE.Mesh(
    new THREE.BoxGeometry(2.35, 2.35, 6.4),
    new THREE.MeshStandardMaterial({ color: contColor, roughness: 0.45 })
  );
  cont.position.set(0, 1.75, -0.9);
  g.add(cont);

  const wheelMat = new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.85 });
  [-1.08, 1.08].forEach((wx) => {
    [3.5, 0.8, -2.8, -3.7].forEach((wz) => {
      const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.26, 10), wheelMat);
      wh.rotation.z = Math.PI / 2;
      wh.position.set(wx, 0.42, wz);
      g.add(wh);
    });
  });
  return g;
}

function createExpressDeliveryVan(accent = '#22d3ee') {
  const g = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(1.95, 1.65, 4.1),
    new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.28 })
  );
  body.position.y = 1.08;
  g.add(body);

  const stripe = new THREE.Mesh(
    new THREE.BoxGeometry(2.0, 0.35, 4.12),
    new THREE.MeshStandardMaterial({ color: accent, emissive: accent, emissiveIntensity: 0.55 })
  );
  stripe.position.y = 0.95;
  g.add(stripe);

  const beacon = new THREE.Mesh(
    new THREE.SphereGeometry(0.22, 8, 8),
    new THREE.MeshBasicMaterial({ color: accent })
  );
  beacon.position.set(0, 2.02, 0.6);
  g.add(beacon);

  const wheelMat = new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.85 });
  [-0.95, 0.95].forEach((wx) => {
    [-1.25, 1.25].forEach((wz) => {
      const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.22, 10), wheelMat);
      wh.rotation.z = Math.PI / 2;
      wh.position.set(wx, 0.34, wz);
      g.add(wh);
    });
  });
  return g;
}

// ================= TROPICAL PALM TREE & DECORATIVE LIGHT ARCH =================
function createPalmTree(trunkMat, frondMat, scale = 1) {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.12 * scale, 0.22 * scale, 4.8 * scale, 7), trunkMat);
  trunk.position.y = 2.4 * scale;
  trunk.rotation.z = 0.06;
  g.add(trunk);

  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    const frond = new THREE.Mesh(new THREE.ConeGeometry(0.45 * scale, 2.4 * scale, 4), frondMat);
    frond.position.set(Math.cos(a) * 0.95 * scale - 0.14 * scale, 4.75 * scale, Math.sin(a) * 0.95 * scale);
    frond.rotation.z = -Math.cos(a) * 1.15;
    frond.rotation.x = Math.sin(a) * 1.15;
    g.add(frond);
  }
  return g;
}

function createBoulevardLightArch(span = 9.4, archMat, jewelMat) {
  const g = new THREE.Group();
  const postMat = new THREE.MeshStandardMaterial({ color: '#334155', metalness: 0.65, roughness: 0.3 });
  [-span / 2, span / 2].forEach((px) => {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.15, 6.2, 8), postMat);
    p.position.set(px, 3.1, 0);
    g.add(p);
  });
  const torus = new THREE.Mesh(new THREE.TorusGeometry(span / 2, 0.11, 8, 28, Math.PI), archMat);
  torus.position.y = 5.2;
  g.add(torus);

  const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.65, 0), jewelMat);
  star.position.set(0, 5.2 + span / 2, 0);
  g.add(star);
  return g;
}

function createMarinaYacht(accent = '#38bdf8') {
  return createLuxurySpeedboat(accent);
}

export function buildGlobalLogistics(scene, pipeline, traffic) {
  const root = new THREE.Group();
  const staticGroup = new THREE.Group();
  const routesGroup = new THREE.Group();
  root.add(staticGroup, routesGroup);

  const concreteMat = new THREE.MeshStandardMaterial({ color: '#94a3b8', roughness: 0.65 });
  const darkMetal = new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.65, roughness: 0.28 });

  // =========================================================================
  // 1. GREAT EASTERN EXPORT OCEAN BAY & LIGHTHOUSE (X = +218..+540)
  // =========================================================================
  const oceanTex = createWaterTexture();
  oceanTex.repeat.set(18, 18);
  const oceanMat = new THREE.MeshStandardMaterial({
    map: oceanTex,
    roughness: 0.16,
    metalness: 0.28,
    emissive: '#0369a1',
    emissiveIntensity: 0.26
  });
  const oceanBay = new THREE.Mesh(new THREE.PlaneGeometry(340, 660), oceanMat);
  oceanBay.rotation.x = -Math.PI / 2;
  // Cleanly east of river edge (X=218..558) at Y=-0.27 -> zero water overlap flicker!
  oceanBay.position.set(388, -0.27, -30);
  staticGroup.add(oceanBay);

  // Harbor Breakwater & Coastal Lighthouse at [216, 0, -120]
  const breakWater = new THREE.Mesh(new THREE.BoxGeometry(28, 1.2, 8.5), concreteMat);
  breakWater.position.set(208, 0.2, -120);
  staticGroup.add(breakWater);

  const lhTower = new THREE.Mesh(
    new THREE.CylinderGeometry(1.4, 2.3, 18, 14),
    new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.4 })
  );
  lhTower.position.set(218, 9.2, -120);
  staticGroup.add(lhTower);

  [4.5, 10.5, 15.5].forEach((ry) => {
    const band = new THREE.Mesh(
      new THREE.CylinderGeometry(1.9, 2.0, 1.8, 14),
      new THREE.MeshStandardMaterial({ color: '#dc2626', roughness: 0.45 })
    );
    band.position.set(218, ry, -120);
    staticGroup.add(band);
  });

  const lhBeaconMat = new THREE.MeshStandardMaterial({ color: '#fef08a', emissive: '#facc15', emissiveIntensity: 1.8 });
  const lhLantern = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.3, 2.4, 12), lhBeaconMat);
  lhLantern.position.set(218, 19.4, -120);
  staticGroup.add(lhLantern);

  // Rotating Lighthouse Searchlight Cone (zero PointLight cost!)
  const lhBeamGroup = new THREE.Group();
  lhBeamGroup.position.set(218, 19.4, -120);
  const beamCone = new THREE.Mesh(
    new THREE.ConeGeometry(9.5, 68, 14, 1, true),
    new THREE.MeshBasicMaterial({ color: '#fef08a', transparent: true, opacity: 0.14, side: THREE.DoubleSide, depthWrite: false })
  );
  beamCone.rotation.z = -Math.PI / 2;
  beamCone.position.set(34, 0, 0);
  lhBeamGroup.add(beamCone);
  root.add(lhBeamGroup);

  // =========================================================================
  // 2. INTERNATIONAL CONTAINER SEAPORT (CẢNG BIỂN QUỐC TẾ: X = 156..220, Z = -52..+46)
  // =========================================================================
  const portWharf = new THREE.Mesh(new THREE.BoxGeometry(66, 1.1, 98), concreteMat);
  portWharf.position.set(188, -0.1, -3);
  portWharf.receiveShadow = true;
  staticGroup.add(portWharf);

  // Port Entrance Arch Gate facing South Grand Boulevard
  const portSignTex = createBannerTexture(
    '🚢 CẢNG BIỂN QUỐC TẾ KIÊN ĐỊNH PORT',
    'XUẤT KHẨU CONTAINER THERMOKĐ ĐI SINGAPORE • EU • ÚC • BẮC MỸ',
    '#22d3ee'
  );
  [-7.5, 7.5].forEach((gz) => {
    const col = new THREE.Mesh(new THREE.BoxGeometry(1.1, 8.2, 1.1), darkMetal);
    col.position.set(158, 4.1, 24.5 + gz);
    staticGroup.add(col);
  });
  const portSign = new THREE.Mesh(
    new THREE.BoxGeometry(0.5, 2.8, 17.5),
    new THREE.MeshStandardMaterial({ map: portSignTex, emissiveMap: portSignTex, emissive: '#ffffff', emissiveIntensity: 0.72 })
  );
  portSign.position.set(158, 8.5, 24.5);
  staticGroup.add(portSign);

  // Container Yard Stacks (shared geometry & materials -> ultra-low GPU overhead)
  const yardContGeo = new THREE.BoxGeometry(2.7, 2.0, 5.8);
  const yardColors = ['#0284c7', '#f97316', '#10b981', '#eab308', '#ef4444', '#6366f1'];
  const yardMats = yardColors.map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.5 }));
  for (let bx = 0; bx < 3; bx++) {
    for (let bz = 0; bz < 8; bz++) {
      // Keep bz = 5 & 6 (Z = 11..29) completely open as the wide Port Entrance Boulevard to the Quay Crane Lane!
      if (bz === 5 || bz === 6) continue;
      const tiers = 1 + ((bx + bz) % 3);
      for (let ty = 0; ty < tiers; ty++) {
        const cMesh = new THREE.Mesh(yardContGeo, yardMats[(bx * 5 + bz + ty) % yardMats.length]);
        cMesh.position.set(168 + bx * 7.8, 1.45 + ty * 2.04, -38 + bz * 9.8);
        staticGroup.add(cMesh);
      }
    }
  }

  // 3 Giant STS Container Gantry Cranes along Eastern Deep-Water Berth
  const gantryCranes = [-28, 0, 28].map((cz, i) => {
    const cr = createGantryCrane(i === 1 ? '#0284c7' : '#ea580c');
    cr.group.position.set(213, 0.45, cz);
    root.add(cr.group);
    return { ...cr, phase: i * 2.1 };
  });

  // 2 Giant Viễn Dương Ocean Container Ships
  const berthShip = createMegaContainerShip('#0c4a6e', '#f97316');
  root.add(berthShip);
  const cruiseShip = createMegaContainerShip('#1e3a8a', '#22d3ee');
  root.add(cruiseShip);

  // =========================================================================
  // 3. INTERNATIONAL AIR CARGO HUB (SÂN BAY CARGO QUỐC TẾ: X = -275..-176, Z = -44..+216)
  // =========================================================================
  // Airport Grounds Pad & Apron (stratified Y: pad top -0.15, runway top -0.05 -> zero Z-fighting!)
  const airportPad = new THREE.Mesh(
    new THREE.BoxGeometry(108, 0.14, 268),
    new THREE.MeshStandardMaterial({ color: '#475569', roughness: 0.85 })
  );
  airportPad.position.set(-226, -0.22, 86);
  staticGroup.add(airportPad);

  // 260m Illuminated Runway RWY 18/36 at X = -252
  const rwyTex = createRunwayTexture();
  const runway = new THREE.Mesh(
    new THREE.BoxGeometry(24, 0.1, 256),
    new THREE.MeshStandardMaterial({ map: rwyTex, roughness: 0.72 })
  );
  runway.position.set(-252, -0.1, 86);
  staticGroup.add(runway);

  // Runway Edge LEDs & Pulsing Sequential Approach Strobes
  const edgeLightGeo = new THREE.SphereGeometry(0.24, 6, 6);
  const rwyEdgeMat = new THREE.MeshStandardMaterial({ color: '#fef08a', emissive: '#facc15', emissiveIntensity: 1.4 });
  const rwyThreshMat = new THREE.MeshStandardMaterial({ color: '#34d399', emissive: '#22c55e', emissiveIntensity: 1.8 });
  for (let z = -38; z <= 210; z += 14) {
    [-264.5, -239.5].forEach((lx) => {
      const l = new THREE.Mesh(edgeLightGeo, z === -38 || z >= 198 ? rwyThreshMat : rwyEdgeMat);
      l.position.set(lx, 0.15, z);
      staticGroup.add(l);
    });
  }
  const approachStrobes = [];
  for (let i = 0; i < 6; i++) {
    const sm = new THREE.MeshBasicMaterial({ color: '#38bdf8' });
    const s = new THREE.Mesh(new THREE.SphereGeometry(0.35, 8, 8), sm);
    s.position.set(-252, 0.3, 218 + i * 7.5);
    root.add(s);
    approachStrobes.push(sm);
  }

  // Modern Curved-Roof Air Cargo Terminal & Hangar (X = -194, Z = +32)
  const terminalGlassMat = new THREE.MeshStandardMaterial({
    color: '#0ea5e9',
    emissive: '#0284c7',
    emissiveIntensity: 0.45,
    roughness: 0.18,
    metalness: 0.35
  });
  const terminalBody = new THREE.Mesh(new THREE.BoxGeometry(24, 9.5, 56), terminalGlassMat);
  terminalBody.position.set(-194, 4.75, 34);
  staticGroup.add(terminalBody);

  const curvedRoof = new THREE.Mesh(
    new THREE.CylinderGeometry(13.5, 13.5, 58, 18, 1, false, -Math.PI / 2, Math.PI),
    new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.3, metalness: 0.35 })
  );
  curvedRoof.rotation.x = Math.PI / 2;
  curvedRoof.scale.set(1, 0.42, 1);
  curvedRoof.position.set(-194, 9.5, 34);
  staticGroup.add(curvedRoof);

  const airBannerTex = createBannerTexture(
    '✈️ SÂN BAY QUỐC TẾ KIÊN ĐỊNH AIR CARGO',
    'KHÔNG VẬN HỎA TỐC THERMOKĐ ĐI NHẬT BẢN • HÀN QUỐC • HOA KỲ • CHÂU ÂU',
    '#facc15',
    '#0f172a',
    '#1e3a8a'
  );
  const airSign = new THREE.Mesh(
    new THREE.BoxGeometry(0.45, 3.2, 26),
    new THREE.MeshStandardMaterial({ map: airBannerTex, emissiveMap: airBannerTex, emissive: '#ffffff', emissiveIntensity: 0.78 })
  );
  airSign.position.set(-181.6, 11.4, 34);
  staticGroup.add(airSign);

  // Air-Freight ULD Pallet Dollies on Apron
  for (let p = 0; p < 5; p++) {
    const uld = new THREE.Mesh(
      new THREE.BoxGeometry(2.4, 1.6, 2.8),
      new THREE.MeshStandardMaterial({ color: p % 2 === 0 ? '#38bdf8' : '#f59e0b', roughness: 0.45 })
    );
    uld.position.set(-212, 0.8, 12 + p * 8.5);
    staticGroup.add(uld);
  }

  // 38m Air Traffic Control Tower (Tháp Không Lưu) + Rotating Radar at [-192, 0, -18]
  const atcShaft = new THREE.Mesh(
    new THREE.CylinderGeometry(2.1, 3.2, 30, 12),
    new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.4 })
  );
  atcShaft.position.set(-192, 15, -18);
  staticGroup.add(atcShaft);

  const atcCab = new THREE.Mesh(
    new THREE.CylinderGeometry(5.2, 3.6, 4.4, 14),
    new THREE.MeshStandardMaterial({ color: '#0f172a', emissive: '#22d3ee', emissiveIntensity: 0.85, roughness: 0.15 })
  );
  atcCab.position.set(-192, 32, -18);
  staticGroup.add(atcCab);

  const atcRoof = new THREE.Mesh(new THREE.CylinderGeometry(5.6, 5.2, 0.8, 14), darkMetal);
  atcRoof.position.set(-192, 34.6, -18);
  staticGroup.add(atcRoof);

  const atcRadar = new THREE.Group();
  atcRadar.position.set(-192, 36.2, -18);
  const dish = new THREE.Mesh(
    new THREE.BoxGeometry(4.6, 1.1, 0.35),
    new THREE.MeshStandardMaterial({ color: '#facc15', emissive: '#f59e0b', emissiveIntensity: 0.6 })
  );
  atcRadar.add(dish);
  root.add(atcRadar);

  // 2 Wide-Body Cargo Airplanes (staggered takeoff, international flight & landing)
  const cargoPlanes = [
    { obj: createCargoAirplane('#0284c7', '#facc15'), offset: 0.0 },
    { obj: createCargoAirplane('#7c3aed', '#22d3ee'), offset: 0.5 }
  ];
  cargoPlanes.forEach((p) => root.add(p.obj.group));

  // =========================================================================
  // 4. SECOND RIVER ARCH BRIDGE WITH APPROACH RAMPS & AUTO-FITTED OUTER TOWERS
  // =========================================================================
  // (All roads are rendered cleanly in exterior.js from cityGrid.js ROADS!)
  const abCfg = BRIDGES.arch;
  const archBridge = new THREE.Group();
  const abDeckLen = abCfg.zS - abCfg.zN;
  const abCenterZ = (abCfg.zS + abCfg.zN) / 2;
  const abDeckMat = new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.74 });
  const abDeck = new THREE.Mesh(new THREE.BoxGeometry(abCfg.w, 0.9, abDeckLen), abDeckMat);
  abDeck.position.set(abCfg.x, abCfg.deckTop - 0.45, abCenterZ);
  archBridge.add(abDeck);

  const archGlowMat = new THREE.MeshStandardMaterial({ color: '#fde047', emissive: '#f59e0b', emissiveIntensity: 1.05 });
  [-abCfg.w / 2 - 0.3, abCfg.w / 2 + 0.3].forEach((ax) => {
    const arch = new THREE.Mesh(new THREE.TorusGeometry(30, 0.55, 8, 36, Math.PI), archGlowMat);
    arch.rotation.y = Math.PI / 2;
    arch.position.set(abCfg.x + ax, abCfg.deckTop - 0.3, abCenterZ);
    archBridge.add(arch);
  });

  // Smooth South & North Approach Ramps for West Twin-Arch Bridge
  [
    { zRoad: abCfg.rampS, zDeck: abCfg.zS, sign: 1 },
    { zRoad: abCfg.rampN, zDeck: abCfg.zN, sign: -1 }
  ].forEach(({ zRoad, zDeck, sign }) => {
    const horiz = Math.abs(zRoad - zDeck);
    const rise = abCfg.deckTop - ROAD_TOP;
    const slopeLen = Math.hypot(horiz, rise);
    const slopeAngle = Math.atan2(rise, horiz);
    const midZ = (zRoad + zDeck) / 2;
    const midTopY = (ROAD_TOP + abCfg.deckTop) / 2;
    const ramp = new THREE.Mesh(new THREE.BoxGeometry(abCfg.w, 0.85, slopeLen + 0.4), abDeckMat);
    ramp.position.set(abCfg.x, midTopY - 0.425 * Math.cos(slopeAngle), midZ);
    ramp.rotation.x = sign * slopeAngle;
    archBridge.add(ramp);
  });
  staticGroup.add(archBridge);

  // Shared Calm Matte European Campus Facades for Outer-District Low-Rise Blocks
  const outerFacades = [
    { baseColor: '#cfc5b6', glassColor: '#4c6b80', warmLit: '#dec49a', seed: 7 },
    { baseColor: '#c2b9aa', glassColor: '#456a6e', warmLit: '#d8c298', seed: 11 },
    { baseColor: '#b7bec4', glassColor: '#4e6378', warmLit: '#d6ba90', seed: 15 }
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

  const roofSlateMat = new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.5, metalness: 0.35 });
  const outerTowers = [
    // Far North CBD Second Skyline Tier (Z = -176..-202)
    [-168, -174, 32, 18, 26, 0, '#b59867'],
    [-124, -182, 32, 20, 26, 1, '#b59867'],
    [-76, -180, 34, 21, 26, 2, '#b59867'],
    [-38, -184, 32, 22, 26, 0, '#b59867'],
    [42, -184, 32, 22, 26, 2, '#b59867'],
    [82, -180, 32, 20, 26, 1, '#b59867'],
    [126, -178, 32, 19, 26, 0, '#b59867'],
    [168, -172, 30, 17, 24, 1, '#b59867'],
    // East Harbor Commercial & Logistics Blocks (wide low-rise 15m..19m!)
    [136, 52, 28, 16, 24, 0, '#b59867'],
    [136, 88, 30, 18, 24, 2, '#b59867'],
    [136, 132, 30, 16, 24, 1, '#b59867'],
    [98, 132, 30, 17, 24, 0, '#b59867'],
    // West North-Waterfront Block (keep South-West X < -130 clear for unobstructed Airport view!)
    [-168, -138, 30, 18, 24, 0, '#b59867'],
    // Far South Metropolis District (wide low-rise 16m..19m!)
    [-116, 172, 32, 17, 26, 0, '#b59867'],
    [-72, 176, 30, 18, 24, 2, '#b59867'],
    [72, 176, 30, 18, 24, 1, '#b59867'],
    [116, 172, 32, 17, 26, 2, '#b59867']
  ];

  outerTowers.forEach(([x, z, w, h, d, mIdx, crownCol], idx) => {
    const fitted = fitFootprint(x, z, w + 2.2, d + 2.2, { margin: 1.4, maxShift: 20 });
    if (!fitted) return;
    const tower = createDetailedSkyscraper({
      w: w * fitted.scale,
      h,
      d: d * fitted.scale,
      facadeMat: outerFacades[mIdx % outerFacades.length],
      crownColor: crownCol,
      style: idx + 1
    });
    tower.position.set(fitted.x, -0.19, fitted.z);
    staticGroup.add(tower);
  });

  // ICONIC 142.2m TIERED MEGATOWER ("KIÊN ĐỊNH LANDMARK 88") at [2, 0, -181] (with Executive Sky-Summit Platform at Y = 142.2m!)
  const lmGroup = new THREE.Group();
  lmGroup.position.set(2, -0.2, -181);
  const lmRibMat = new THREE.MeshStandardMaterial({ color: '#22d3ee', emissive: '#22d3ee', emissiveIntensity: 1.15 });
  const lmGoldMat = new THREE.MeshStandardMaterial({ color: '#f5d076', metalness: 0.85, roughness: 0.18, emissive: '#d97706', emissiveIntensity: 0.25 });
  const lmDarkSteel = new THREE.MeshStandardMaterial({ color: '#0f172a', metalness: 0.68, roughness: 0.24 });

  // Grand Ground Colonnade Podium
  const lmPodium = new THREE.Mesh(new THREE.BoxGeometry(30, 5.2, 28), lmDarkSteel);
  lmPodium.position.y = 2.6;
  lmGroup.add(lmPodium);
  const lmPodiumGold = new THREE.Mesh(new THREE.BoxGeometry(30.6, 0.38, 28.6), lmGoldMat);
  lmPodiumGold.position.y = 5.3;
  lmGroup.add(lmPodiumGold);

  [
    [26, 52, 24, 26],
    [21, 42, 20, 73],
    [17, 30, 17, 109],
    [14.2, 18.4, 15.2, 133.2]
  ].forEach(([tw, th, td, cy]) => {
    const tier = new THREE.Mesh(
      new THREE.BoxGeometry(tw, th, td),
      [outerFacades[0], outerFacades[0], roofSlateMat, roofSlateMat, outerFacades[0], outerFacades[0]]
    );
    tier.position.y = cy;
    lmGroup.add(tier);

    const rim = new THREE.Mesh(new THREE.BoxGeometry(tw + 0.7, 0.65, td + 0.7), lmRibMat);
    rim.position.y = cy + th / 2;
    lmGroup.add(rim);

    // 4 Golden Architectural Corner Ribs up every tier!
    [
      [-tw / 2, -td / 2],
      [tw / 2, -td / 2],
      [-tw / 2, td / 2],
      [tw / 2, td / 2]
    ].forEach(([cx, cz]) => {
      const cornerFin = new THREE.Mesh(new THREE.BoxGeometry(0.65, th, 0.65), lmGoldMat);
      cornerFin.position.set(cx, cy, cz);
      lmGroup.add(cornerFin);
    });
  });

  // Illuminated Crown Signboard ("♛ LANDMARK 88 • SKY SUMMIT") on South Upper Facade (Y = 139.5m)
  const lmSignTex = createBannerTexture(
    '♛ KIÊN ĐỊNH LANDMARK 88',
    'TRUNG TÂM TÀI CHÍNH & THƯỢNG ĐỈNH THƯƠNG MẠI QUỐC TẾ',
    '#facc15',
    '#071328',
    '#1e3a8a'
  );
  const lmCrownSign = new THREE.Mesh(
    new THREE.BoxGeometry(12.8, 2.3, 0.3),
    new THREE.MeshStandardMaterial({ map: lmSignTex, emissiveMap: lmSignTex, emissive: '#ffffff', emissiveIntensity: 0.85 })
  );
  lmCrownSign.position.set(0, 139.6, 7.82);
  lmGroup.add(lmCrownSign);

  // Offset Architectural Crown Spire at North-West Corner (-5.8, 153, -6.2) leaving Summit Sky-Helipad 100% open!
  const lmSpireBase = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.4, 3.2, 10), lmDarkSteel);
  lmSpireBase.position.set(-5.8, 144.0, -6.2);
  lmGroup.add(lmSpireBase);

  const lmSpire = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.72, 23, 10),
    new THREE.MeshStandardMaterial({ color: '#facc15', emissive: '#f59e0b', emissiveIntensity: 1.4 })
  );
  lmSpire.position.set(-5.8, 156.8, -6.2);
  lmGroup.add(lmSpire);
  staticGroup.add(lmGroup);

  // ARCHITECTURAL MEGA MALL & LUXURY GALLERIA + METROPOLIS DOME ARENA (strictly inside block bounds from cityGrid.js!)
  const mallGroup = new THREE.Group();
  mallGroup.position.set(MALL.x, -0.18, MALL.z);
  const mallStoneMat = new THREE.MeshStandardMaterial({ color: '#d4cbbd', roughness: 0.54, metalness: 0.08 });
  const mallGlassMat = new THREE.MeshStandardMaterial({
    color: '#0c4a6e',
    emissive: '#38bdf8',
    emissiveIntensity: 0.48,
    roughness: 0.12,
    metalness: 0.55
  });
  const mallGoldMat = new THREE.MeshStandardMaterial({ color: '#eab308', metalness: 0.86, roughness: 0.18 });

  const mallPlinth = new THREE.Mesh(new THREE.BoxGeometry(MALL.w + 1.4, 0.85, MALL.d + 1.4), mallStoneMat);
  mallPlinth.position.y = 0.42;
  mallGroup.add(mallPlinth);

  const mallCore = new THREE.Mesh(new THREE.BoxGeometry(MALL.w, 10.6, MALL.d), mallGlassMat);
  mallCore.position.y = 5.4;
  mallCore.castShadow = true;
  mallGroup.add(mallCore);

  // Sculpted Vertical Champagne-Gold Facade Mullions & Mid-Level Terrace Cornices
  [4.2, 8.4, 10.75].forEach((cy) => {
    const band = new THREE.Mesh(new THREE.BoxGeometry(MALL.w + 0.55, 0.36, MALL.d + 0.55), mallStoneMat);
    band.position.y = cy;
    mallGroup.add(band);
  });
  for (let fx = -MALL.w * 0.42; fx <= MALL.w * 0.42; fx += 4.2) {
    [-MALL.d / 2 - 0.15, MALL.d / 2 + 0.15].forEach((fz) => {
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.32, 10.6, 0.38), mallGoldMat);
      fin.position.set(fx, 5.4, fz);
      mallGroup.add(fin);
    });
  }

  // Grand Galleria Entrance Canopy & Illuminated Brand Fascia
  const mallCanopy = new THREE.Mesh(new THREE.BoxGeometry(11.5, 0.28, 3.2), mallGoldMat);
  mallCanopy.position.set(0, 3.85, -MALL.d / 2 - 1.2);
  mallGroup.add(mallCanopy);

  const mallSignTex = createBannerTexture(
    '🛍️ KIÊN ĐỊNH MEGA MALL & GALLERIA',
    'TRUNG TÂM THƯƠNG MẠI CAO CẤP & FLAGSHIP THERMOKĐ',
    '#facc15',
    '#0f172a',
    '#1e3a8a'
  );
  const mallSign = new THREE.Mesh(
    new THREE.BoxGeometry(18.5, 2.4, 0.28),
    new THREE.MeshStandardMaterial({ map: mallSignTex, emissiveMap: mallSignTex, emissive: '#ffffff', emissiveIntensity: 0.82 })
  );
  mallSign.position.set(0, 12.1, -MALL.d / 2 + 0.2);
  mallGroup.add(mallSign);

  // Crystal Geodesic Atrium Dome with 6 Golden Meridian Ribs
  const mallDome = new THREE.Mesh(
    new THREE.SphereGeometry(8.2, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2),
    new THREE.MeshStandardMaterial({ color: '#bae6fd', emissive: '#38bdf8', emissiveIntensity: 0.62, roughness: 0.1, metalness: 0.35 })
  );
  mallDome.position.y = 10.75;
  mallGroup.add(mallDome);
  for (let r = 0; r < 4; r++) {
    const rib = new THREE.Mesh(new THREE.TorusGeometry(8.24, 0.11, 8, 28, Math.PI), mallGoldMat);
    rib.position.y = 10.75;
    rib.rotation.y = (r / 4) * Math.PI;
    mallGroup.add(rib);
  }
  staticGroup.add(mallGroup);

  // ARCHITECTURAL METROPOLIS DOME ARENA (16 Curved Structural Steel Boomerang Ribs + Glowing Concourse!)
  const arenaGroup = new THREE.Group();
  arenaGroup.position.set(ARENA.x, -0.18, ARENA.z);
  const arenaGlassMat = new THREE.MeshStandardMaterial({
    color: '#064e3b',
    emissive: '#10b981',
    emissiveIntensity: 0.55,
    roughness: 0.16,
    metalness: 0.48
  });

  const arenaPodium = new THREE.Mesh(new THREE.CylinderGeometry(ARENA.r + 0.5, ARENA.r + 1.1, 1.1, 32), mallStoneMat);
  arenaPodium.position.y = 0.55;
  arenaGroup.add(arenaPodium);

  const arenaBowl = new THREE.Mesh(new THREE.CylinderGeometry(ARENA.r - 0.4, ARENA.r - 1.6, 9.6, 32), arenaGlassMat);
  arenaBowl.position.y = 5.4;
  arenaBowl.castShadow = true;
  arenaGroup.add(arenaBowl);

  // 16 White-Steel Exterior Stadium Structural Ribs
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.46, 10.4, 1.25), mallStoneMat);
    rib.position.set(Math.cos(a) * (ARENA.r - 0.4), 5.5, Math.sin(a) * (ARENA.r - 0.4));
    rib.rotation.y = -a + Math.PI / 2;
    rib.rotation.x = 0.12;
    arenaGroup.add(rib);
  }

  const arenaRing = new THREE.Mesh(
    new THREE.TorusGeometry(ARENA.r - 0.35, 0.45, 10, 36),
    new THREE.MeshStandardMaterial({ color: '#34d399', emissive: '#10b981', emissiveIntensity: 1.3 })
  );
  arenaRing.rotation.x = Math.PI / 2;
  arenaRing.position.y = 10.35;
  arenaGroup.add(arenaRing);

  const arenaDome = new THREE.Mesh(
    new THREE.SphereGeometry(ARENA.r - 0.8, 28, 12, 0, Math.PI * 2, 0, Math.PI * 0.38),
    new THREE.MeshStandardMaterial({ color: '#c4ccd4', roughness: 0.44, metalness: 0.25 })
  );
  arenaDome.position.y = 7.4;
  arenaGroup.add(arenaDome);

  const arenaSignTex = createBannerTexture(
    '🏟️ METROPOLIS DOME ARENA',
    'NHÀ THI ĐẤU & TRUNG TÂM SỰ KIỆN QUỐC TẾ',
    '#34d399',
    '#064e3b',
    '#0f172a'
  );
  const arenaSign = new THREE.Mesh(
    new THREE.BoxGeometry(16.0, 2.2, 0.26),
    new THREE.MeshStandardMaterial({ map: arenaSignTex, emissiveMap: arenaSignTex, emissive: '#ffffff', emissiveIntensity: 0.82 })
  );
  arenaSign.position.set(0, 11.4, -ARENA.r + 0.6);
  arenaGroup.add(arenaSign);
  staticGroup.add(arenaGroup);

  // =========================================================================
  // 5. BEAUTIFUL CITY DECORATIONS (FERRIS WHEEL, METRO, LIGHT ARCHES, PALMS, YACHTS, WINDMILLS)
  // =========================================================================
  // A. Giant Illuminated Riverfront Ferris Wheel ("Vòng Quay Mặt Trời") at [-78, 0, -45]
  const ferrisBase = new THREE.Group();
  ferrisBase.position.set(-78, 0, -45);
  [-3.8, 3.8].forEach((fz) => {
    [-1, 1].forEach((dir) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.5, 24, 8), darkMetal);
      leg.position.set(dir * 6.2, 11, fz);
      leg.rotation.z = dir * 0.27;
      ferrisBase.add(leg);
    });
  });
  staticGroup.add(ferrisBase);

  const ferrisWheel = new THREE.Group();
  ferrisWheel.position.set(-78, 22, -45);
  const wheelNeonMat = new THREE.MeshStandardMaterial({ color: '#f472b6', emissive: '#ec4899', emissiveIntensity: 1.25 });
  const wheelCyanMat = new THREE.MeshStandardMaterial({ color: '#22d3ee', emissive: '#22d3ee', emissiveIntensity: 1.15 });
  [-1.2, 1.2].forEach((wz) => {
    const rim = new THREE.Mesh(new THREE.TorusGeometry(16.5, 0.26, 8, 36), wheelNeonMat);
    rim.position.z = wz;
    ferrisWheel.add(rim);
  });
  const innerRim = new THREE.Mesh(new THREE.TorusGeometry(10.5, 0.18, 8, 32), wheelCyanMat);
  ferrisWheel.add(innerRim);

  const ferrisCabins = [];
  const cabColors = ['#22d3ee', '#facc15', '#f472b6', '#34d399'];
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 16.5, 5), wheelCyanMat);
    spoke.position.set(Math.cos(a) * 8.25, Math.sin(a) * 8.25, 0);
    spoke.rotation.z = a - Math.PI / 2;
    ferrisWheel.add(spoke);

    const cab = new THREE.Mesh(
      new THREE.SphereGeometry(1.05, 10, 8),
      new THREE.MeshStandardMaterial({
        color: cabColors[i % 4],
        emissive: cabColors[i % 4],
        emissiveIntensity: 0.75,
        roughness: 0.25
      })
    );
    cab.position.set(Math.cos(a) * 16.5, Math.sin(a) * 16.5, 0);
    ferrisWheel.add(cab);
    ferrisCabins.push(cab);
  }
  root.add(ferrisWheel);

  // B. High-Clearance Elevated Skytrain Metro Viaduct (Y = 14.2m — clears both bridge ramps!) & Animated 4-Car Train
  const viaductBeam = new THREE.Mesh(new THREE.BoxGeometry(440, 0.9, 4.4), concreteMat);
  viaductBeam.position.set(-30, 14.2, -121);
  staticGroup.add(viaductBeam);
  for (let px = -230; px <= 170; px += 24) {
    if (Math.abs(px) < 12 || Math.abs(px + 148) < 12 || Math.abs(px - 118) < 7 || Math.abs(px + 118) < 7) continue;
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.85, 14.2, 8), concreteMat);
    pillar.position.set(px, 6.9, -121);
    staticGroup.add(pillar);
  }
  // Glowing Skytrain Station at X = -52 (100% clear of X = 0 Cable-Stayed Bridge ramp!)
  const stationCanopy = new THREE.Mesh(
    new THREE.BoxGeometry(28, 3.8, 7.4),
    new THREE.MeshStandardMaterial({ color: '#0ea5e9', emissive: '#0284c7', emissiveIntensity: 0.55, transparent: true, opacity: 0.84 })
  );
  stationCanopy.position.set(-52, 16.4, -121);
  staticGroup.add(stationCanopy);

  const metroTrain = new THREE.Group();
  const metroBodyMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.22, metalness: 0.25 });
  const metroGlowMat = new THREE.MeshStandardMaterial({ color: '#22d3ee', emissive: '#22d3ee', emissiveIntensity: 1.2 });
  for (let c = 0; c < 4; c++) {
    const car = new THREE.Mesh(new THREE.BoxGeometry(8.2, 2.3, 2.6), metroBodyMat);
    car.position.set(c * 8.8 - 13.2, 15.9, 0);
    metroTrain.add(car);
    const band = new THREE.Mesh(new THREE.BoxGeometry(8.25, 0.48, 2.66), metroGlowMat);
    band.position.set(c * 8.8 - 13.2, 16.05, 0);
    metroTrain.add(band);
  }
  metroTrain.position.set(0, 0, -121);
  root.add(metroTrain);

  // C. 2 Grand Global-Commerce Flower Plazas + Rotating 3D Golden Globes (positioned OFF roadways at GLOBES!)
  const globes = [];
  const flowerColors = ['#f43f5e', '#facc15', '#ec4899', '#a855f7'];
  const globeMat = new THREE.MeshStandardMaterial({
    color: '#38bdf8',
    emissive: '#0284c7',
    emissiveIntensity: 0.8,
    wireframe: true
  });
  const ringGoldMat = new THREE.MeshStandardMaterial({ color: '#facc15', emissive: '#f59e0b', emissiveIntensity: 0.95 });

  GLOBES.forEach(([rx, rz]) => {
    const base = new THREE.Mesh(new THREE.CylinderGeometry(6.4, 6.8, 0.45, 24), concreteMat);
    base.position.set(rx, 0.02, rz);
    staticGroup.add(base);

    flowerColors.forEach((fc, idx) => {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(5.5 - idx * 1.1, 0.42, 6, 24),
        new THREE.MeshStandardMaterial({ color: fc, roughness: 0.7 })
      );
      ring.rotation.x = Math.PI / 2;
      ring.position.set(rx, 0.28, rz);
      staticGroup.add(ring);
    });

    const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.3, 3.2, 12), darkMetal);
    ped.position.set(rx, 1.8, rz);
    staticGroup.add(ped);

    const gObj = new THREE.Group();
    gObj.position.set(rx, 5.4, rz);
    gObj.add(new THREE.Mesh(new THREE.SphereGeometry(2.1, 14, 12), globeMat));
    const orbit = new THREE.Mesh(new THREE.TorusGeometry(2.7, 0.1, 8, 28), ringGoldMat);
    orbit.rotation.x = 0.6;
    gObj.add(orbit);
    root.add(gObj);
    globes.push(gObj);
  });

  // D. 8 Festive Boulevard LED Light Arches (span 11.4m -> posts stand cleanly on sidewalk curbs outside roadways!)
  const archNeonMat = new THREE.MeshStandardMaterial({ color: '#38bdf8', emissive: '#22d3ee', emissiveIntensity: 1.15 });
  const archGoldMat = new THREE.MeshStandardMaterial({ color: '#fde047', emissive: '#facc15', emissiveIntensity: 1.35 });
  [-142, -96, -56, 56, 96, 136].forEach((ax) => {
    const a = createBoulevardLightArch(11.4, archNeonMat, archGoldMat);
    a.position.set(ax, -0.2, 24.5);
    a.rotation.y = Math.PI / 2;
    staticGroup.add(a);
  });
  [46, 86].forEach((az) => {
    const a = createBoulevardLightArch(11.0, archNeonMat, archGoldMat);
    a.position.set(37.4, -0.2, az);
    staticGroup.add(a);
  });

  // E. Tropical Palm Trees & Ornamental Flowerbeds (filtered with isFree so ZERO palms ever sit on roads!)
  const palmTrunkMat = new THREE.MeshStandardMaterial({ color: '#855836', roughness: 0.88 });
  const palmFrondMat = new THREE.MeshStandardMaterial({ color: '#16a34a', roughness: 0.68 });
  const flowerBedMat = new THREE.MeshStandardMaterial({ color: '#ec4899', roughness: 0.75 });
  const palmLocations = [];
  for (let x = -168; x <= 148; x += 18) {
    if (Math.abs(x) < 34) continue;
    palmLocations.push([x, 18.6, 1.05], [x, 30.4, 1.0]);
  }
  for (let z = -34; z <= 44; z += 14) {
    palmLocations.push([158, z, 1.15], [-168, z + 18, 1.1]);
  }
  for (let x = -138; x <= 138; x += 22) {
    if (Math.abs(x) < 12) continue;
    palmLocations.push([x, -49.5, 1.1]);
  }
  palmLocations.forEach(([px, pz, sc], idx) => {
    if (!isFree(px, pz, 1.15)) return;
    const palm = createDetailedPalmTree(sc);
    palm.position.set(px, -0.18, pz);
    palm.rotation.y = idx * 1.1;
    staticGroup.add(palm);

    if (idx % 2 === 0) {
      const bed = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.05, 0.24, 10), flowerBedMat);
      bed.position.set(px, -0.08, pz);
      staticGroup.add(bed);
    }
  });

  // F. 6 Spinning Clean-Energy Wind Turbines on the Northern Green Hills (Z = -222)
  const windBlades = [];
  const turbineWhite = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.35 });
  [-175, -105, -38, 38, 105, 172].forEach((wx, idx) => {
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.95, 30, 10), turbineWhite);
    mast.position.set(wx, 32, -222);
    staticGroup.add(mast);

    const rotor = new THREE.Group();
    rotor.position.set(wx, 47, -221.2);
    for (let b = 0; b < 3; b++) {
      const a = (b / 3) * Math.PI * 2;
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.75, 12, 0.18), turbineWhite);
      blade.position.set(Math.cos(a + Math.PI / 2) * 5.8, Math.sin(a + Math.PI / 2) * 5.8, 0);
      blade.rotation.z = a;
      rotor.add(blade);
    }
    root.add(rotor);
    windBlades.push({ rotor, speed: 1.1 + (idx % 3) * 0.18 });
  });

  // G. 5 Luxury White Marina Yachts sailing on River & Ocean Bay
  const yachts = [
    { mesh: createMarinaYacht('#38bdf8'), x0: -40, z: -64, span: 180, speed: 2.2, dir: 1 },
    { mesh: createMarinaYacht('#f472b6'), x0: 60, z: -104, span: 200, speed: 1.9, dir: -1 },
    { mesh: createMarinaYacht('#facc15'), ocean: true, x: 265, z0: 20, span: 220, speed: 2.6, dir: 1 },
    { mesh: createMarinaYacht('#34d399'), ocean: true, x: 325, z0: -80, span: 260, speed: 2.3, dir: -1 }
  ];
  yachts.forEach((y) => root.add(y.mesh));

  // =========================================================================
  // 6. CITY-WIDE EXPRESS VANS & GLOWING GLOBAL / WAREHOUSE LOGISTICS ARCS
  // =========================================================================
  // (Dedicated named & camera-trackable Export/Warehouse Semi-Trucks are managed in cityBlocks.js!)
  const portSemis = [];
  const airTrucks = [];

  // 8 Road-Locked Closed-Loop City-Wide Express Delivery Vans (100% on paved roads & real N–S bridges!)
  const southGridLoop = makeLoopPath([
    [-116.2, G, 26.4],
    [116.2, G, 26.4],
    [116.2, G, 106.1],
    [-116.2, G, 106.1]
  ]);
  const eastDistrictLoop = makeLoopPath([
    [39.3, G, 26.4],
    [150.2, G, 26.4],
    [150.2, G, 154.2],
    [39.3, G, 154.2]
  ]);
  const westDistrictLoop = makeLoopPath([
    [-154.2, G, 26.4],
    [-40.3, G, 26.4],
    [-40.3, G, 154.2],
    [-154.2, G, 154.2]
  ]);
  const northCbdLoop = makeLoopPath([
    [-116.2, G, -160.2],
    [116.2, G, -160.2],
    [116.2, G, -163.8],
    [-116.2, G, -163.8]
  ]);
  const mainBridgeVanPath = makeLoopPath(bridgeLoop(BRIDGES.main, 3.1));
  const archBridgeVanPath = makeLoopPath(bridgeLoop(BRIDGES.arch, 2.9));

  const expressVans = [
    { id: 'van-0', mesh: createDetailedExpressVan('#22d3ee'), path: southGridLoop, speed: 13.4, dist: 45 },
    { id: 'van-1', mesh: createDetailedExpressVan('#fb923c'), path: southGridLoop, speed: 12.8, dist: 355 },
    { id: 'van-2', mesh: createDetailedExpressVan('#34d399'), path: eastDistrictLoop, speed: 13.5, dist: 65 },
    { id: 'van-3', mesh: createDetailedExpressVan('#38bdf8'), path: eastDistrictLoop, speed: 12.6, dist: 305 },
    { id: 'van-4', mesh: createDetailedExpressVan('#f43f5e'), path: westDistrictLoop, speed: 13.0, dist: 110 },
    { id: 'van-5', mesh: createDetailedExpressVan('#a855f7'), path: northCbdLoop, speed: 13.2, dist: 95 },
    { id: 'van-6', mesh: createDetailedExpressVan('#facc15'), path: mainBridgeVanPath, speed: 13.8, dist: 92 },
    { id: 'van-7', mesh: createDetailedExpressVan('#10b981'), path: archBridgeVanPath, speed: 12.6, dist: 40 }
  ];
  const tmpVanPos = new THREE.Vector3();
  const tmpVanCand = new THREE.Vector3();
  expressVans.forEach((v) => {
    const pose = v.path.sample(v.dist, tmpVanPos);
    v.mesh.position.copy(tmpVanPos);
    v.mesh.rotation.set(pose.pitch * 0.7, pose.yaw, 0);
    root.add(v.mesh);
    if (traffic) {
      traffic.register({
        id: v.id,
        halfWidth: 1.06,
        halfLen: 2.38,
        priority: 2,
        x: tmpVanPos.x,
        y: tmpVanPos.y,
        z: tmpVanPos.z,
        yaw: pose.yaw
      });
    }
  });

  // Glowing 3D Global & City Order Logistics Arcs (synced to exact HUBS positions)
  const routeDefs = [
    { from: [27, 2.5, 5.6], to: [192, 6, -4], peak: 26, color: '#22d3ee' },       // HQ -> Seaport
    { from: [222, 7, -4], to: [380, 14, -95], peak: 38, color: '#34d399' },       // Seaport -> International Ocean
    { from: [27, 2.5, 5.6], to: [-194, 7, 34], peak: 30, color: '#facc15' },      // HQ -> Cargo Airport
    { from: [-252, 8, 20], to: [-360, 88, -150], peak: 64, color: '#fb923c' },    // Airport -> International Sky
    { from: [27, 2.5, 5.6], to: [58, 7, -144], peak: 28, color: '#38bdf8' },      // HQ -> Kho Vệ Tinh Bắc Sông (HUB-01)
    { from: [27, 2.5, 5.6], to: [8, 7, 132], peak: 24, color: '#f97316' },        // HQ -> Kho Trung Tâm Khu Nam (HUB-02)
    { from: [27, 2.5, 5.6], to: [-138, 7, 85], peak: 26, color: '#10b981' }       // HQ -> Kho Logistics Khu Tây (HUB-03)
  ];

  const routePulses = [];
  const pulseGeo = new THREE.SphereGeometry(0.68, 10, 8);
  routeDefs.forEach((rd, idx) => {
    const p0 = new THREE.Vector3(...rd.from);
    const p2 = new THREE.Vector3(...rd.to);
    const mid = p0.clone().lerp(p2, 0.5);
    mid.y += rd.peak;
    const curve = new THREE.QuadraticBezierCurve3(p0, mid, p2);
    const tube = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 36, 0.18, 6, false),
      new THREE.MeshBasicMaterial({ color: rd.color, transparent: true, opacity: 0.34, depthWrite: false })
    );
    routesGroup.add(tube);

    const pMat = new THREE.MeshBasicMaterial({ color: '#ffffff' });
    const glowMat = new THREE.MeshBasicMaterial({ color: rd.color, transparent: true, opacity: 0.65 });
    for (let k = 0; k < 3; k++) {
      const holder = new THREE.Group();
      holder.add(new THREE.Mesh(pulseGeo, pMat));
      const halo = new THREE.Mesh(new THREE.SphereGeometry(1.15, 8, 8), glowMat);
      holder.add(halo);
      routesGroup.add(holder);
      routePulses.push({ holder, curve, speed: 0.14 + (idx % 3) * 0.03, offset: k / 3 + idx * 0.11 });
    }
  });

  // Freeze static outer-city world matrices once so 60+ buildings & palms add ZERO CPU frame overhead!
  staticGroup.updateMatrixWorld(true);
  staticGroup.traverse((obj) => {
    if (obj !== staticGroup) obj.matrixAutoUpdate = false;
  });

  scene.add(root);

  let routesEnabled = true;
  let boostPlaneTimer = 0;
  let boostShipTimer = 0;

  if (pipeline && pipeline.onExportDispatch) {
    pipeline.onExportDispatch(({ mode }) => {
      if (mode === 'air') boostPlaneTimer = 6.0;
      if (mode === 'sea') boostShipTimer = 6.0;
    });
  }

  return {
    setRoutesVisible(v) {
      routesEnabled = Boolean(v);
      routesGroup.visible = routesEnabled && viewState.focusFloor === 'all';
    },
    setNightMode(isNight) {
      outerFacades.forEach((m) => {
        m.emissiveIntensity = isNight ? 0.95 : 0.26;
      });
      archNeonMat.emissiveIntensity = isNight ? 1.85 : 0.85;
      archGoldMat.emissiveIntensity = isNight ? 2.0 : 0.95;
      wheelNeonMat.emissiveIntensity = isNight ? 1.9 : 1.05;
      wheelCyanMat.emissiveIntensity = isNight ? 1.75 : 0.95;
      beamCone.material.opacity = isNight ? 0.26 : 0.05;
      oceanMat.emissiveIntensity = isNight ? 0.44 : 0.24;
    },
    update(dt, elapsed) {
      if (boostPlaneTimer > 0) boostPlaneTimer = Math.max(0, boostPlaneTimer - dt);
      if (boostShipTimer > 0) boostShipTimer = Math.max(0, boostShipTimer - dt);

      // Ocean waves & rotating Lighthouse searchlight
      oceanTex.offset.x = (elapsed * 0.014) % 1;
      oceanTex.offset.y = (elapsed * 0.009) % 1;
      lhBeamGroup.rotation.y = elapsed * 0.75;

      // ATC Radar, Wind Turbines, Roundabout Globes & Ferris Wheel (keep cabins upright!)
      atcRadar.rotation.y = elapsed * 1.9;
      windBlades.forEach((wb) => {
        wb.rotor.rotation.z = elapsed * wb.speed;
      });
      globes.forEach((g, idx) => {
        g.rotation.y = elapsed * (idx === 0 ? 0.7 : -0.7);
      });
      const wheelAng = elapsed * 0.18;
      ferrisWheel.rotation.z = wheelAng;
      ferrisCabins.forEach((cab) => {
        cab.rotation.z = -wheelAng;
      });

      // Elevated Skytrain Metro gliding East-West
      const metroSpan = 400;
      const mPing = (elapsed * 0.045) % 2;
      const mK = mPing < 1 ? mPing : 2 - mPing;
      const mEase = mK * mK * (3 - 2 * mK);
      metroTrain.position.x = -220 + mEase * metroSpan;

      // STS Port Gantry Cranes lifting & loading containers onto berth ship
      const craneSpeed = boostShipTimer > 0 ? 1.8 : 0.75;
      gantryCranes.forEach((cr) => {
        const s = Math.sin(elapsed * craneSpeed + cr.phase);
        const c = Math.cos(elapsed * craneSpeed + cr.phase);
        cr.trolley.position.x = 12 + s * 11.5; // moves between dock (X=0.5) and ship deck (X=23.5)
        const drop = 8.5 + Math.max(0, c) * 4.2;
        cr.cable.scale.y = drop / 10;
        cr.cable.position.y = -drop / 2;
        cr.container.position.y = -drop - 0.8;
      });

      // Berth Export Container Ship: Loads at Port -> Sails out into Ocean Bay -> Loops smoothly
      const shipCycle = 46;
      const sp = (elapsed % shipCycle) / shipCycle;
      if (sp < 0.40) {
        // Docked at Deep-Water Berth loading ThermoKĐ export containers (bow +Z facing North)
        berthShip.position.set(237, -0.15 + Math.sin(elapsed * 1.5) * 0.08, 0);
        berthShip.rotation.y = 0;
      } else if (sp < 0.76) {
        // Sailing North-East out into International Ocean Waters (237, 0) -> (382, 165) or (382, -165)
        const k = (sp - 0.40) / 0.36;
        const e = k * k * (3 - 2 * k);
        const x = 237 + e * 145;
        const z = -e * 165;
        berthShip.position.set(x, -0.15 + Math.sin(elapsed * 1.6) * 0.1, z);
        const targetHeading = Math.atan2(145, -165); // ~2.42 rad (+Z bow points along velocity!)
        berthShip.rotation.y = Math.min(1, k * 4.5) * targetHeading;
      } else {
        // Returning smoothly from southern sea lane (365, 150) -> (237, 0) into berth facing North (+Z -> rot.y ~ -2.4 -> 0)
        const k = (sp - 0.76) / 0.24;
        const e = k * k * (3 - 2 * k);
        berthShip.position.set(365 - e * 128, -0.15, -155 + e * 155);
        const approachHeading = Math.atan2(-128, 155); // ~-0.69 rad, straightening to 0 at berth
        berthShip.rotation.y = approachHeading * (1 - Math.pow(k, 2.5));
      }

      // Second Mega Container Ship cruising offshore international lane
      const cSpan = 460;
      const cz = ((elapsed * 7.5) % cSpan) - cSpan / 2;
      cruiseShip.position.set(312, -0.15 + Math.sin(elapsed * 1.3) * 0.1, cz);
      cruiseShip.rotation.y = 0;

      // Marina Yachts
      yachts.forEach((y, idx) => {
        const pos = ((elapsed * y.speed + idx * 45) % y.span) - y.span / 2;
        if (y.ocean) {
          y.mesh.position.set(y.x, -0.18 + Math.sin(elapsed * 2 + idx) * 0.06, y.z0 + pos * y.dir);
          y.mesh.rotation.y = y.dir > 0 ? 0 : Math.PI;
        } else {
          y.mesh.position.set(y.x0 + pos * y.dir, -0.18 + Math.sin(elapsed * 2 + idx) * 0.05, y.z);
          y.mesh.rotation.y = y.dir > 0 ? Math.PI / 2 : -Math.PI / 2;
        }
      });

      // Sequential Runway Approach Strobes
      const activeStrobe = Math.floor((elapsed * 10) % approachStrobes.length);
      approachStrobes.forEach((mat, i) => {
        mat.color.set(i === activeStrobe ? '#ffffff' : '#0284c7');
      });

      // 2 Wide-Body International Cargo Airplanes: Taxi -> Takeoff Roll -> Climb & International Sky Arc -> Approach & Land
      const flightCycle = 34;
      const strobeOn = Math.sin(elapsed * 18) > 0.55;
      cargoPlanes.forEach((cp) => {
        const p = ((elapsed / flightCycle) + cp.offset) % 1;
        const g = cp.obj.group;
        cp.obj.strobeMat.color.set(strobeOn ? '#ffffff' : '#334155');
        g.rotation.set(0, 0, 0);

        if (p < 0.18) {
          // Holding / Loading pallets near South Runway 36 threshold (facing North = -Z -> rotation.y = Math.PI)
          const k = p / 0.18;
          g.position.set(-252, -0.05, 198 - k * 14);
          g.rotation.y = Math.PI;
          cp.obj.gearGroup.visible = true;
        } else if (p < 0.40) {
          // Accelerating Takeoff Roll Northward along RWY 36 + Nose Rotation & Liftoff!
          const k = (p - 0.18) / 0.22;
          const accel = k * k;
          const z = 184 - accel * 210;
          const lift = k > 0.55 ? Math.pow((k - 0.55) / 0.45, 1.7) * 24 : 0;
          g.position.set(-252, -0.05 + lift, z);
          g.rotation.y = Math.PI;
          // Nose pitch up during rotation & climb (since facing -Z with rot.y=PI, positive rotation.x pitches nose UP!)
          if (k > 0.45) {
            g.rotation.x = Math.min(0.24, (k - 0.45) * 0.65);
          }
          cp.obj.gearGroup.visible = lift < 12;
        } else if (p < 0.78) {
          // High-altitude International Export Flight Loop across the Western & Northern Sky
          const k = (p - 0.40) / 0.38;
          const ang = k * Math.PI * 2;
          // Smooth big oval loop starting at (-252, -26) heading North-West, curving South-West and aligning South of runway
          const cx = -325;
          const cz = 86;
          const rx = 73;
          const rz = 165;
          // Start angle so at k=0 we connect near (-252, -26) and end near (-252, +235)
          const a0 = -0.68;
          const a1 = Math.PI * 1.62;
          const a = a0 + (a1 - a0) * k;
          const x = cx + Math.cos(a) * rx;
          const z = cz + Math.sin(a) * rz;
          const alt = 24 + Math.sin(k * Math.PI) * 68;
          g.position.set(x, alt, z);

          // Tangent direction for realistic heading + banking roll
          const dx = -Math.sin(a) * rx * (a1 - a0);
          const dz = Math.cos(a) * rz * (a1 - a0);
          g.rotation.y = Math.atan2(dx, dz);
          g.rotation.z = -0.26 * Math.sin(k * Math.PI);
          cp.obj.gearGroup.visible = false;
        } else {
          // Final Approach from South & Smooth Touchdown onto RWY 36
          const k = (p - 0.78) / 0.22;
          const e = 1 - Math.pow(1 - k, 1.6);
          const z = 258 - k * 60;
          const alt = Math.max(-0.05, (1 - e) * 28 - 0.05);
          g.position.set(-252, alt, z);
          g.rotation.y = Math.PI;
          g.rotation.x = alt > 0.5 ? 0.08 : 0;
          cp.obj.gearGroup.visible = true;
        }
      });

      // Sea-Export Container Semi-Trucks (HQ Loading Bay X=36 <-> Seaport X=168 along Z=22.8 / 26.2)
      portSemis.forEach((ps) => {
        const u = ((elapsed * 0.055) + ps.offset) % 1;
        const going = u < 0.5;
        const k = going ? u * 2 : (1 - u) * 2;
        ps.mesh.position.set(38 + k * 126, -0.18, going ? 22.8 : 26.2);
        ps.mesh.rotation.y = going ? Math.PI / 2 : -Math.PI / 2;
      });

      // Air-Export Cargo Semi-Trucks (HQ Loading Bay X=-34 <-> Airport Cargo Terminal X=-178 along Z=26.2 / 22.8)
      airTrucks.forEach((at) => {
        const u = ((elapsed * 0.05) + at.offset) % 1;
        const going = u < 0.5;
        const k = going ? u * 2 : (1 - u) * 2;
        at.mesh.position.set(-36 - k * 142, -0.18, going ? 26.2 : 22.8);
        at.mesh.rotation.y = going ? -Math.PI / 2 : Math.PI / 2;
      });

      // City-Wide Express Delivery Vans along closed road & bridge loops (with OBB car-following & junction yielding!)
      expressVans.forEach((v) => {
        if (traffic) {
          const res = traffic.computeSafeAdvance(v.id, dt, v.speed, (step) => {
            const p = v.path.sample(v.dist + step, tmpVanCand);
            return { x: tmpVanCand.x, y: tmpVanCand.y, z: tmpVanCand.z, yaw: p.yaw };
          });
          v.dist = (v.dist + res.step) % v.path.length;
          const pose = v.path.sample(v.dist, tmpVanPos);
          v.mesh.position.copy(tmpVanPos);
          v.mesh.rotation.set(pose.pitch * 0.7, pose.yaw, 0);
          traffic.updatePose(v.id, tmpVanPos.x, tmpVanPos.y, tmpVanPos.z, pose.yaw, { curSpeed: res.speed });
        } else {
          v.dist = (v.dist + v.speed * dt) % v.path.length;
          const pose = v.path.sample(v.dist, tmpVanPos);
          v.mesh.position.copy(tmpVanPos);
          v.mesh.rotation.set(pose.pitch * 0.7, pose.yaw, 0);
        }
      });

      // Glowing 3D Order Logistics Route Pulses
      const showRoutes = routesEnabled && viewState.focusFloor === 'all';
      routesGroup.visible = showRoutes;
      if (showRoutes) {
        routePulses.forEach((rp) => {
          const u = (elapsed * rp.speed + rp.offset) % 1;
          rp.curve.getPointAt(u, rp.holder.position);
        });
      }
    }
  };
}
