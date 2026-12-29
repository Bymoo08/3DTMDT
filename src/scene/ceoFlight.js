import * as THREE from 'three';
import { floorY } from '../data/building.js?v=30';
import { LEADERS } from '../data/officeData.js?v=30';
import { viewState } from '../sim/viewState.js?v=30';
import { buildStylizedPerson } from './characterBuilder.js?v=30';

function makeCanvasTex(w, h, drawFn) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  drawFn(ctx, w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = 8;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSkyHelipadTexture() {
  return makeCanvasTex(512, 512, (ctx) => {
    ctx.fillStyle = '#0b1324';
    ctx.fillRect(0, 0, 512, 512);

    ctx.strokeStyle = '#f5d076';
    ctx.lineWidth = 18;
    ctx.beginPath();
    ctx.arc(256, 256, 220, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#22d3ee';
    ctx.lineWidth = 8;
    ctx.setLineDash([28, 16]);
    ctx.beginPath();
    ctx.arc(256, 256, 184, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = '#fde047';
    ctx.font = 'bold 185px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('H', 256, 250);

    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 28px sans-serif';
    ctx.fillText('LANDMARK 88 VIP', 256, 392);
  });
}

function createSummitScreenTexture() {
  return makeCanvasTex(768, 256, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, '#061126');
    g.addColorStop(0.5, '#0f2952');
    g.addColorStop(1, '#061126');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = '#f5d076';
    ctx.lineWidth = 8;
    ctx.strokeRect(6, 6, w - 12, h - 12);

    ctx.fillStyle = '#fde047';
    ctx.font = 'bold 34px serif';
    ctx.textAlign = 'center';
    ctx.fillText('♛  LANDMARK 88 • SKY SUMMIT LOUNGE  ♛', w / 2, 66);

    ctx.fillStyle = '#7dd3fc';
    ctx.font = 'bold 23px sans-serif';
    ctx.fillText('LỄ KÝ KẾT HỢP ĐỒNG XUẤT KHẨU TOÀN CẦU THERMOKĐ 500ML', w / 2, 126);

    ctx.fillStyle = '#34d399';
    ctx.font = 'bold 21px sans-serif';
    ctx.fillText('GĐ NGUYỄN ĐỨC KIÊN  ×  ĐỐI TÁC CHIẾN LƯỢC ÂU - MỸ - NHẬT', w / 2, 184);
  });
}

/**
 * Builds the ultra-detailed Presidential Twin-Turbine VIP Helicopter ("Chuyên cơ KĐ-ONE")
 * with aerodynamic fuselage, cabin windows, passenger boarding steps, 4-blade main & tail rotors,
 * translucent high-speed rotor blur disc, and navigation strobes.
 */
function createPresidentialAircraft() {
  const heli = new THREE.Group();

  const navyMat = new THREE.MeshStandardMaterial({ color: '#0b1528', metalness: 0.62, roughness: 0.2 });
  const pearlMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', metalness: 0.28, roughness: 0.2 });
  const brassMat = new THREE.MeshStandardMaterial({
    color: '#e5be67',
    metalness: 0.88,
    roughness: 0.16,
    emissive: '#b45309',
    emissiveIntensity: 0.18
  });
  const glassMat = new THREE.MeshStandardMaterial({
    color: '#0c2d4d',
    metalness: 0.78,
    roughness: 0.08,
    transparent: true,
    opacity: 0.82
  });
  const bladeMat = new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.55, roughness: 0.28 });

  // Sculpted lower pearl belly + upper obsidian-navy cabin fuselage
  const lowerBelly = new THREE.Mesh(new THREE.CapsuleGeometry(0.74, 2.05, 10, 16), pearlMat);
  lowerBelly.rotation.x = Math.PI / 2;
  lowerBelly.scale.set(1.06, 1.0, 0.78);
  lowerBelly.position.set(0, 1.02, 0.15);
  lowerBelly.castShadow = true;
  heli.add(lowerBelly);

  const upperCabin = new THREE.Mesh(new THREE.CapsuleGeometry(0.78, 1.9, 10, 16), navyMat);
  upperCabin.rotation.x = Math.PI / 2;
  upperCabin.position.set(0, 1.28, 0.12);
  upperCabin.castShadow = true;
  heli.add(upperCabin);

  // Aerodynamic nose cone & wraparound cockpit glass
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.74, 16, 14), navyMat);
  nose.scale.set(0.96, 0.82, 1.35);
  nose.position.set(0, 1.12, 1.32);
  heli.add(nose);

  const cockpit = new THREE.Mesh(new THREE.SphereGeometry(0.73, 16, 14), glassMat);
  cockpit.scale.set(0.95, 0.82, 1.15);
  cockpit.position.set(0, 1.36, 0.92);
  heli.add(cockpit);

  // Side panoramic VIP passenger windows + Royal Champagne-Gold cheatline
  [-0.81, 0.81].forEach((sx) => {
    const win = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.44, 1.45), glassMat);
    win.position.set(sx, 1.38, -0.05);
    heli.add(win);

    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.12, 2.55), brassMat);
    stripe.position.set(sx, 1.12, 0.08);
    heli.add(stripe);
  });

  // Twin rooftop turboshaft engine nacelles & chrome exhausts
  [-0.34, 0.34].forEach((ex) => {
    const cowling = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.25, 1.45, 12), navyMat);
    cowling.rotation.x = Math.PI / 2;
    cowling.position.set(ex, 1.98, -0.15);
    heli.add(cowling);

    const exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.15, 0.28, 10), brassMat);
    exhaust.rotation.x = Math.PI / 2;
    exhaust.position.set(ex, 1.98, -0.92);
    heli.add(exhaust);
  });

  // Tail boom, horizontal stabilizer winglets, swept vertical fin & Fenestron tail rotor
  const tailBoom = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.32, 3.25, 12), navyMat);
  tailBoom.rotation.x = Math.PI / 2;
  tailBoom.position.set(0, 1.34, -2.35);
  tailBoom.castShadow = true;
  heli.add(tailBoom);

  const tailGoldLine = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.08, 2.9), brassMat);
  tailGoldLine.position.set(0, 1.36, -2.25);
  heli.add(tailGoldLine);

  const hStab = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.07, 0.42), navyMat);
  hStab.position.set(0, 1.36, -3.25);
  heli.add(hStab);

  const vFin = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.12, 0.68), brassMat);
  vFin.position.set(0, 1.78, -3.82);
  vFin.rotation.x = -0.24;
  heli.add(vFin);

  const tailRotor = new THREE.Group();
  tailRotor.position.set(0.1, 1.72, -3.82);
  for (let i = 0; i < 2; i++) {
    const tb = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.92, 0.11), bladeMat);
    tb.rotation.x = (i * Math.PI) / 2;
    tailRotor.add(tb);
  }
  heli.add(tailRotor);

  // Heavy-duty brushed-brass landing skids + VIP boarding step bars
  [-0.64, 0.64].forEach((sx) => {
    const skid = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.95, 10), brassMat);
    skid.rotation.x = Math.PI / 2;
    skid.position.set(sx, 0.1, 0.12);
    heli.add(skid);

    const stepBar = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.04, 0.95), navyMat);
    stepBar.position.set(sx * 1.12, 0.36, 0.08);
    heli.add(stepBar);

    [-0.65, 0.72].forEach((sz) => {
      const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.62, 8), navyMat);
      strut.position.set(sx * 0.86, 0.4, sz);
      strut.rotation.z = sx > 0 ? 0.22 : -0.22;
      heli.add(strut);
    });
  });

  // Main rotor mast, 4-blade articulated rotor & high-speed translucent blur disc
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.11, 0.48, 12), brassMat);
  mast.position.set(0, 2.26, 0.05);
  heli.add(mast);

  const rotorCap = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), brassMat);
  rotorCap.position.set(0, 2.52, 0.05);
  heli.add(rotorCap);

  const rotorGroup = new THREE.Group();
  rotorGroup.position.set(0, 2.48, 0.05);
  for (let b = 0; b < 2; b++) {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.035, 0.24), bladeMat);
    blade.rotation.y = (b * Math.PI) / 2;
    rotorGroup.add(blade);

    const tipA = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.04, 0.25), brassMat);
    tipA.position.set(b === 0 ? 3.18 : 0, 0, b === 1 ? 3.18 : 0);
    rotorGroup.add(tipA);
    const tipB = tipA.clone();
    tipB.position.set(b === 0 ? -3.18 : 0, 0, b === 1 ? -3.18 : 0);
    rotorGroup.add(tipB);
  }
  heli.add(rotorGroup);

  const blurDiscMat = new THREE.MeshBasicMaterial({
    color: '#cbd5e1',
    transparent: true,
    opacity: 0.0,
    side: THREE.DoubleSide,
    depthWrite: false
  });
  const blurDisc = new THREE.Mesh(new THREE.RingGeometry(0.45, 3.28, 32), blurDiscMat);
  blurDisc.rotation.x = -Math.PI / 2;
  blurDisc.position.set(0, 2.49, 0.05);
  heli.add(blurDisc);

  // Navigation & anti-collision strobe lights
  const portNav = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), new THREE.MeshBasicMaterial({ color: '#ef4444' }));
  portNav.position.set(0.84, 1.15, 0.2);
  heli.add(portNav);

  const stbdNav = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), new THREE.MeshBasicMaterial({ color: '#22c55e' }));
  stbdNav.position.set(-0.84, 1.15, 0.2);
  heli.add(stbdNav);

  const strobeMat = new THREE.MeshBasicMaterial({ color: '#fef08a' });
  const tailStrobe = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), strobeMat);
  tailStrobe.position.set(0, 2.38, -3.96);
  heli.add(tailStrobe);

  // Seated CEO Passenger Silhouette inside VIP cabin (visible when CEO Kiên is aboard!)
  const aboardPassenger = buildStylizedPerson({
    shirtColor: '#1e293b',
    pantsColor: '#0f172a',
    tieColor: '#00d4ff',
    hairIndex: 0,
    sitting: true,
    scale: 0.88
  });
  aboardPassenger.position.set(0.24, 0.72, 0.15);
  aboardPassenger.visible = false;
  heli.add(aboardPassenger);

  const hitBox = new THREE.Mesh(
    new THREE.BoxGeometry(3.2, 2.8, 6.6),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
  );
  hitBox.position.set(0, 1.4, -0.5);
  heli.add(hitBox);

  return { group: heli, rotorGroup, tailRotor, blurDiscMat, strobeMat, aboardPassenger, hitBox };
}

/**
 * Builds:
 * 1) Landmark 88 VIP Sky-Helipad & 88th-Floor Summit Lounge (at Y = 142.85m, X = 2, Z = -181)
 * 2) Presidential Aircraft "Chuyên cơ KĐ-ONE" on HQ Rooftop Helipad
 * 3) Full 3D Business Trip Lifecycle: CEO Nguyễn Đức Kiên boards KĐ-ONE -> flies to Landmark 88 Summit ->
 *    signs global export contracts with international partners -> flies back to HQ, while
 *    COO Phan Bá Định stays at HQ T3 Command Center actively directing all 10 AI Agents!
 */
export function buildCeoFlightSystem(scene, interactables, { zones, agents, pipeline, voice } = {}) {
  const root = new THREE.Group();
  scene.add(root);

  const HQ_ROOF_Y = floorY(3); // 16.5
  const HQ_HELIPAD = new THREE.Vector3(12.6, HQ_ROOF_Y + 0.36, 2.8);
  const LM_SUMMIT_Y = 142.55;
  const LM_HELIPAD = new THREE.Vector3(2.2, LM_SUMMIT_Y + 0.52, -177.2);

  // =========================================================================
  // 1. LANDMARK 88 SKY-SUMMIT VIP HELIPAD & EXECUTIVE LOUNGE (Y = 142.55m)
  // =========================================================================
  const summitGroup = new THREE.Group();
  summitGroup.position.set(2.0, LM_SUMMIT_Y, -181.0);
  root.add(summitGroup);

  const obsidianMat = new THREE.MeshStandardMaterial({ color: '#0b1324', metalness: 0.65, roughness: 0.22 });
  const marbleMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.16, metalness: 0.1 });
  const goldMat = new THREE.MeshStandardMaterial({
    color: '#f5d076',
    metalness: 0.86,
    roughness: 0.18,
    emissive: '#d97706',
    emissiveIntensity: 0.22
  });
  const cyanGlowMat = new THREE.MeshStandardMaterial({ color: '#22d3ee', emissive: '#22d3ee', emissiveIntensity: 1.25 });
  const goldGlowMat = new THREE.MeshStandardMaterial({ color: '#fef08a', emissive: '#f59e0b', emissiveIntensity: 1.2 });
  const glassRailMat = new THREE.MeshStandardMaterial({
    color: '#bae6fd',
    transparent: true,
    opacity: 0.38,
    roughness: 0.08,
    metalness: 0.3,
    depthWrite: false
  });

  // Cantilevered Summit Terrace Slab (15.6m x 17.2m)
  const terraceSlab = new THREE.Mesh(new THREE.BoxGeometry(15.6, 0.34, 17.2), obsidianMat);
  terraceSlab.position.set(0, 0.17, 0);
  terraceSlab.receiveShadow = true;
  summitGroup.add(terraceSlab);

  const terraceMarble = new THREE.Mesh(new THREE.BoxGeometry(15.0, 0.06, 16.6), marbleMat);
  terraceMarble.position.set(0, 0.36, 0);
  terraceMarble.receiveShadow = true;
  summitGroup.add(terraceMarble);

  const terraceGoldRim = new THREE.Mesh(new THREE.BoxGeometry(15.85, 0.12, 17.45), goldMat);
  terraceGoldRim.position.set(0, 0.3, 0);
  summitGroup.add(terraceGoldRim);

  // 4-sided Tempered Glass Sky-Observation Balustrade
  [
    [0, 0.92, 8.35, 15.2, 1.05, 0.06],
    [0, 0.92, -8.35, 15.2, 1.05, 0.06],
    [-7.55, 0.92, 0, 0.06, 1.05, 16.7],
    [7.55, 0.92, 0, 0.06, 1.05, 16.7]
  ].forEach(([rx, ry, rz, rw, rh, rd]) => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(rw, rh, rd), glassRailMat);
    rail.position.set(rx, ry, rz);
    summitGroup.add(rail);

    const topBar = new THREE.Mesh(new THREE.BoxGeometry(rw + 0.06, 0.06, rd + 0.06), goldMat);
    topBar.position.set(rx, ry + rh / 2 + 0.03, rz);
    summitGroup.add(topBar);
  });

  // Landmark 88 Elevated Circular VIP Sky-Helipad (local [0.2, 0.42, 3.8] -> world [2.2, 142.97, -177.2])
  const lmPadBase = new THREE.Mesh(new THREE.CylinderGeometry(4.45, 4.7, 0.14, 32), obsidianMat);
  lmPadBase.position.set(0.2, 0.44, 3.8);
  summitGroup.add(lmPadBase);

  const lmPadSurface = new THREE.Mesh(
    new THREE.CylinderGeometry(4.2, 4.3, 0.08, 32),
    new THREE.MeshStandardMaterial({ map: createSkyHelipadTexture(), roughness: 0.35 })
  );
  lmPadSurface.position.set(0.2, 0.52, 3.8);
  summitGroup.add(lmPadSurface);

  const summitBeacons = [];
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const bm = i % 2 === 0 ? goldGlowMat : cyanGlowMat;
    const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), bm);
    beacon.position.set(0.2 + Math.cos(a) * 4.45, 0.54, 3.8 + Math.sin(a) * 4.45);
    summitGroup.add(beacon);
    summitBeacons.push(beacon);
  }

  // Royal Red & Gold Summit Welcome Carpet leading from Sky-Helipad to Summit Contract Table
  const carpetGold = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.02, 4.4), goldMat);
  carpetGold.position.set(0.4, 0.4, -1.6);
  summitGroup.add(carpetGold);

  const carpetRed = new THREE.Mesh(
    new THREE.BoxGeometry(1.95, 0.03, 4.2),
    new THREE.MeshStandardMaterial({ color: '#991b1b', roughness: 0.72 })
  );
  carpetRed.position.set(0.4, 0.415, -1.6);
  summitGroup.add(carpetRed);

  // Sky-Summit Pergola Canopy, Illuminated Backdrop Wall & Marble Contract Signing Table (local Z = -3.8..-6.4)
  const summitScreenTex = createSummitScreenTexture();
  const summitScreen = new THREE.Mesh(
    new THREE.BoxGeometry(6.8, 2.35, 0.18),
    new THREE.MeshStandardMaterial({
      map: summitScreenTex,
      emissiveMap: summitScreenTex,
      emissive: '#ffffff',
      emissiveIntensity: 0.78
    })
  );
  summitScreen.position.set(0.8, 1.72, -6.45);
  summitGroup.add(summitScreen);

  const summitScreenFrame = new THREE.Mesh(new THREE.BoxGeometry(7.05, 2.55, 0.14), goldMat);
  summitScreenFrame.position.set(0.8, 1.72, -6.5);
  summitGroup.add(summitScreenFrame);

  [[-2.5, -6.3], [4.1, -6.3], [-2.5, -2.6], [4.1, -2.6]].forEach(([px, pz]) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 3.05, 10), goldMat);
    post.position.set(px, 1.9, pz);
    summitGroup.add(post);
  });
  const skyCanopy = new THREE.Mesh(new THREE.BoxGeometry(7.1, 0.12, 4.2), glassRailMat);
  skyCanopy.position.set(0.8, 3.45, -4.45);
  summitGroup.add(skyCanopy);

  // Marble & Gold Strategic Contract Signing Table (local [0.8, 0.4, -4.2] -> world [2.8, 142.95, -185.2])
  const tableBase = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.68, 1.05), obsidianMat);
  tableBase.position.set(0.8, 0.74, -4.2);
  summitGroup.add(tableBase);
  const tableTop = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.08, 1.28), marbleMat);
  tableTop.position.set(0.8, 1.12, -4.2);
  summitGroup.add(tableTop);
  const tableGoldTrim = new THREE.Mesh(new THREE.BoxGeometry(3.06, 0.05, 1.34), goldMat);
  tableGoldTrim.position.set(0.8, 1.09, -4.2);
  summitGroup.add(tableGoldTrim);

  // Levitating Golden Holographic Global Contract Globe above Summit Table
  const contractGlobe = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.38, 1),
    new THREE.MeshStandardMaterial({ color: '#fde047', emissive: '#f59e0b', emissiveIntensity: 1.25, wireframe: true })
  );
  contractGlobe.position.set(0.8, 1.68, -4.2);
  summitGroup.add(contractGlobe);

  // 2 International Partner Executives waiting on Landmark 88 Sky-Deck
  const partner1 = buildStylizedPerson({
    shirtColor: '#1e293b',
    pantsColor: '#0f172a',
    tieColor: '#facc15',
    hairIndex: 3,
    scale: 1.05
  });
  partner1.position.set(-0.2, 0.39, -5.25);
  partner1.rotation.y = 0.12;
  summitGroup.add(partner1);

  const partner2 = buildStylizedPerson({
    shirtColor: '#1e3a8a',
    pantsColor: '#0f172a',
    tieColor: '#38bdf8',
    hairIndex: 2,
    scale: 1.03
  });
  partner2.position.set(1.8, 0.39, -5.25);
  partner2.rotation.y = -0.15;
  summitGroup.add(partner2);

  // =========================================================================
  // 2. PRESIDENTIAL AIRCRAFT ("CHUYÊN CƠ KĐ-ONE") & WORLD-SPACE CEO KIÊN RIG
  // =========================================================================
  const aircraft = createPresidentialAircraft();
  aircraft.group.position.copy(HQ_HELIPAD);
  aircraft.group.rotation.y = -0.48;
  root.add(aircraft.group);

  const kienLeaderData = LEADERS.find((l) => l.id === 'leader-kien') || LEADERS[0];
  const worldKien = buildStylizedPerson({
    shirtColor: kienLeaderData.suitColor,
    pantsColor: '#0f172a',
    tieColor: kienLeaderData.tieColor,
    hairIndex: 0,
    scale: 1.07
  });
  worldKien.visible = false;
  root.add(worldKien);

  const kienGoldHalo = new THREE.Mesh(
    new THREE.RingGeometry(0.48, 0.62, 28),
    new THREE.MeshBasicMaterial({ color: '#fde047', side: THREE.DoubleSide, transparent: true, opacity: 0.88 })
  );
  kienGoldHalo.rotation.x = -Math.PI / 2;
  kienGoldHalo.position.y = 0.03;
  worldKien.add(kienGoldHalo);

  const kienHit = new THREE.Mesh(
    new THREE.CylinderGeometry(0.65, 0.65, 2.3, 12),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
  );
  kienHit.position.y = 1.15;
  kienHit.userData = { type: 'leader', data: kienLeaderData };
  worldKien.add(kienHit);
  aircraft.hitBox.userData = { type: 'leader', data: kienLeaderData };
  if (interactables) {
    interactables.push(kienHit, aircraft.hitBox);
  }

  // Glowing Golden Sky-Corridor Flight Arc between HQ Helipad & Landmark 88 Sky-Helipad
  const outboundCurve = new THREE.CubicBezierCurve3(
    HQ_HELIPAD.clone(),
    new THREE.Vector3(16.0, 62.0, -32.0),
    new THREE.Vector3(10.0, 152.0, -128.0),
    LM_HELIPAD.clone()
  );
  const returnCurve = new THREE.CubicBezierCurve3(
    LM_HELIPAD.clone(),
    new THREE.Vector3(-8.0, 156.0, -126.0),
    new THREE.Vector3(-2.0, 64.0, -34.0),
    HQ_HELIPAD.clone()
  );

  const flightArcTube = new THREE.Mesh(
    new THREE.TubeGeometry(outboundCurve, 56, 0.22, 8, false),
    new THREE.MeshBasicMaterial({ color: '#fde047', transparent: true, opacity: 0.42, depthWrite: false })
  );
  flightArcTube.visible = false;
  root.add(flightArcTube);

  // =========================================================================
  // 3. STATE MACHINE: CEO TRIP + COO ĐỊNH ACTING COMMANDER AT HQ
  // =========================================================================
  // States: 'AT_HQ' | 'WALK_T3_TO_ELEV' | 'WALK_ROOF_TO_HELI' | 'FLYING_TO_LANDMARK' | 'AT_LANDMARK' | 'WALK_LM_TO_HELI' | 'FLYING_TO_HQ' | 'WALK_ROOF_TO_T3'
  let phase = 'AT_HQ';
  let phaseTime = 0;
  let holdAtLandmarkSec = 48;
  let pinnedAtLandmark = false;
  let rotorAngle = 0;
  let rotorSpeed = 2.4;
  let tripsCompleted = 0;

  let kienSpeech = null;
  let kienSpeechTimer = 0;
  let dinhSpeech = null;
  let dinhSpeechTimer = 0;
  let dinhDirectiveTick = 0;
  let dinhDirectivesCount = 0;

  const kienWorldPos = new THREE.Vector3(...kienLeaderData.pos);
  const dinhWorldPos = new THREE.Vector3(-10.0, floorY(2), -10.2);
  const tmpPt = new THREE.Vector3();
  const tmpTan = new THREE.Vector3();
  const listeners = new Set();

  const SUMMIT_LINES = [
    '🤝 Ký kết hợp đồng xuất khẩu 50.000 bình ThermoKĐ tại đỉnh Landmark 88!',
    '🌍 Chốt đơn phân phối độc quyền chuỗi Flagship Âu - Mỹ - Nhật!',
    '📡 Kết nối trực tuyến về Trụ sở: PGĐ Phan Bá Định đang điều hành rất xuất sắc!',
    '💎 Thống nhất mở rộng sản lượng Cảng Biển & Sân Bay Cargo Quý tới!'
  ];

  const DINH_COMMAND_LINES = [
    '📢 Sếp Kiên công tác Landmark 88 — Tôi trực tiếp điều hành toàn bộ 13 phòng!',
    '✅ Đã ký duyệt nhanh lô sản xuất ThermoKĐ thay Sếp Kiên!',
    '⚡ Điều phối 10 AI Agents đẩy tối đa tốc độ Kho • QC • Xuất khẩu!',
    '📊 Toàn bộ dây chuyền Trụ sở giữ vững hiệu suất 100%!'
  ];

  function notify() {
    const info = getStatus();
    listeners.forEach((fn) => fn(info));
  }

  function setKienSay(txt, dur = 5.5) {
    kienSpeech = txt;
    kienSpeechTimer = dur;
  }

  function setDinhSay(txt, dur = 5.5) {
    dinhSpeech = txt;
    dinhSpeechTimer = dur;
  }

  function animateWalkingPerson(char, t, speed = 7) {
    const s = Math.sin(t * speed) * 0.55;
    if (char.userData.legs) {
      char.userData.legs[0].rotation.x = s;
      char.userData.legs[1].rotation.x = -s;
    }
    if (char.userData.arms) {
      char.userData.arms[0].rotation.x = -s * 0.65;
      char.userData.arms[1].rotation.x = s * 0.65;
    }
  }

  function resetStandingPerson(char) {
    if (char.userData.legs) {
      char.userData.legs[0].rotation.x = 0;
      char.userData.legs[1].rotation.x = 0;
    }
  }

  function lerpWaypoints(pts, u, outVec) {
    const clamped = Math.min(1, Math.max(0, u));
    const segCount = pts.length - 1;
    const f = clamped * segCount;
    const idx = Math.min(segCount - 1, Math.floor(f));
    const k = f - idx;
    const a = pts[idx];
    const b = pts[idx + 1];
    outVec.set(
      a[0] + (b[0] - a[0]) * k,
      a[1] + (b[1] - a[1]) * k,
      a[2] + (b[2] - a[2]) * k
    );
    return Math.atan2(b[0] - a[0], b[2] - a[2]);
  }

  function startBusinessTrip({ pinAtSummit = false } = {}) {
    if (phase !== 'AT_HQ') {
      // If already at Landmark, user might want to focus or pin; if returning, ignore
      if (phase === 'AT_LANDMARK' && pinAtSummit) pinnedAtLandmark = true;
      return false;
    }
    pinnedAtLandmark = Boolean(pinAtSummit);
    phase = 'WALK_T3_TO_ELEV';
    phaseTime = 0;
    dinhDirectiveTick = 2.0;
    dinhDirectivesCount++;

    setKienSay('🚁 Tôi lên chuyên cơ bay sang Đỉnh Landmark 88 ký hợp đồng Quốc tế — Chú Định ở nhà điều hành nhé!', 5.5);
    setDinhSay('📢 Rõ thưa Sếp Kiên! Tôi sẽ trực tiếp chỉ huy toàn bộ 13 phòng & 10 AI Agents!', 6.0);

    if (agents) agents.triggerDirective();
    if (zones) zones.setActingCommanderMode?.(true);
    if (voice) {
      voice.speakClip(
        'ceo-depart',
        'Thông báo từ Ban Giám đốc: Giám đốc Nguyễn Đức Kiên đang lên chuyên cơ trực thăng trên sân thượng để bay đi công tác cấp cao trên đỉnh tháp Landmark 88. Phó Giám đốc Phan Bá Định ở lại trụ sở trực tiếp điều hành toàn bộ hoạt động công ty.',
        { roomCode: 'CHUYÊN CƠ KĐ-ONE', roomName: 'Công tác Landmark 88', voiceId: 'vi-VN-NamMinhNeural', voiceLabel: 'Giọng Nam Minh AI' }
      );
    }
    notify();
    return true;
  }

  function returnToHQ() {
    if (phase !== 'AT_LANDMARK' && phase !== 'FLYING_TO_LANDMARK') return false;
    pinnedAtLandmark = false;
    phase = 'WALK_LM_TO_HELI';
    phaseTime = 0;
    setKienSay('🏛️ Đã ký xong hợp đồng xuất khẩu lớn tại Landmark 88 — Lên chuyên cơ bay về Trụ sở!', 5.5);
    if (voice) {
      voice.speakClip(
        'ceo-return',
        'Chuyên cơ KĐ-ONE đưa Giám đốc Nguyễn Đức Kiên từ đỉnh tháp Landmark 88 đang cất cánh bay về sân thượng Trụ sở Kiên Định Grand Palazzo.',
        { roomCode: 'LANDMARK 88', roomName: 'Bay về Trụ sở', voiceId: 'vi-VN-HoaiMyNeural', voiceLabel: 'Giọng Hoài My AI' }
      );
    }
    notify();
    return true;
  }

  function getStatus() {
    const isAway = phase !== 'AT_HQ';
    const labels = {
      AT_HQ: '🏛️ Đang trực tại Phòng Giám đốc T3 (Trụ sở)',
      WALK_T3_TO_ELEV: '🚶 Đang ra thang máy VIP lên Sân thượng',
      WALK_ROOF_TO_HELI: '🚁 Đang bước lên Chuyên cơ KĐ-ONE trên Sân thượng',
      FLYING_TO_LANDMARK: '✈️ Đang bay trên Chuyên cơ KĐ-ONE tới Đỉnh Landmark 88',
      AT_LANDMARK: '🏙️ Đang họp & ký kết trên Đỉnh Tháp Landmark 88 (Tầng 88)',
      WALK_LM_TO_HELI: '🚁 Đang lên Chuyên cơ tại Đỉnh Landmark 88 để về Trụ sở',
      FLYING_TO_HQ: '✈️ Chuyên cơ KĐ-ONE đang bay từ Landmark 88 về Trụ sở',
      WALK_ROOF_TO_T3: '🚶 Đã hạ cánh Sân thượng — Đang xuống Phòng Giám đốc T3'
    };
    return {
      phase,
      isAway,
      pinnedAtLandmark,
      remainingAtLandmark: phase === 'AT_LANDMARK' ? Math.max(0, Math.ceil(holdAtLandmarkSec - phaseTime)) : 0,
      kienStatusText: labels[phase] || labels.AT_HQ,
      dinhStatusText: isAway
        ? `🟢 Đang trực tiếp điều hành toàn công ty (${dinhDirectivesCount} chỉ thị)`
        : '🟢 Phó Giám đốc Vận hành tại Phòng Giám đốc T3',
      kienPos: kienWorldPos,
      dinhPos: dinhWorldPos,
      aircraftPos: aircraft.group.position,
      kienSpeech: kienSpeechTimer > 0 ? kienSpeech : null,
      dinhSpeech: dinhSpeechTimer > 0 ? dinhSpeech : null,
      tripsCompleted
    };
  }

  const T3_Y = floorY(2);
  const T3_WALK_OUT = [
    [-13.0, T3_Y, -10.2],
    [-14.6, T3_Y, -6.5],
    [-9.8, T3_Y, -4.2],
    [-9.8, T3_Y, -2.7],
    [0.0, T3_Y, -2.7],
    [0.0, T3_Y, -6.2]
  ];
  const ROOF_WALK_OUT = [
    [6.2, HQ_ROOF_Y + 0.05, -5.2],
    [7.4, HQ_ROOF_Y + 0.05, -1.2],
    [8.8, HQ_ROOF_Y + 0.24, 2.6],
    [11.2, HQ_ROOF_Y + 0.36, 2.8]
  ];
  const LM_WALK_TO_TABLE = [
    [3.5, LM_SUMMIT_Y + 0.52, -177.6],
    [2.5, LM_SUMMIT_Y + 0.42, -180.6],
    [2.6, LM_SUMMIT_Y + 0.42, -183.7]
  ];

  return {
    startBusinessTrip,
    returnToHQ,
    togglePinAtLandmark() {
      pinnedAtLandmark = !pinnedAtLandmark;
      notify();
      return pinnedAtLandmark;
    },
    isAway: () => phase !== 'AT_HQ',
    getPhase: () => phase,
    getStatus,
    onChange(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    update(dt, elapsed) {
      if (kienSpeechTimer > 0) kienSpeechTimer = Math.max(0, kienSpeechTimer - dt);
      if (dinhSpeechTimer > 0) dinhSpeechTimer = Math.max(0, dinhSpeechTimer - dt);

      contractGlobe.rotation.y = elapsed * 1.1;
      contractGlobe.position.y = 1.68 + Math.sin(elapsed * 2.2) * 0.06;

      // Partner idle/welcome animation atop Landmark 88
      [partner1, partner2].forEach((p, idx) => {
        if (p.userData.arms && p.userData.arms[1]) {
          const activeMeet = phase === 'AT_LANDMARK';
          p.userData.arms[1].rotation.x = activeMeet
            ? -0.65 + Math.sin(elapsed * 3.2 + idx) * 0.28
            : -0.2 + Math.sin(elapsed * 1.5 + idx) * 0.1;
        }
      });

      const isAway = phase !== 'AT_HQ';
      flightArcTube.visible = isAway && viewState.focusFloor === 'all';

      // COO Phan Bá Định continuous solo HQ command loop while CEO Kiên is away!
      if (isAway) {
        dinhWorldPos.set(-11.5, T3_Y, -9.6);
        dinhDirectiveTick -= dt;
        if (dinhDirectiveTick <= 0) {
          dinhDirectiveTick = 8.5;
          dinhDirectivesCount++;
          const line = DINH_COMMAND_LINES[dinhDirectivesCount % DINH_COMMAND_LINES.length];
          setDinhSay(line, 5.2);
          if (pipeline) {
            pipeline.boostStageInstant?.('approve', 'PGĐ Phan Bá Định');
          }
        }
      } else {
        dinhWorldPos.set(-10.0, T3_Y, -10.2);
      }

      if (zones && zones.syncLeadersState) {
        zones.syncLeadersState({
          kienInOffice: phase === 'AT_HQ' || phase === 'WALK_T3_TO_ELEV',
          kienLocalX: kienWorldPos.x,
          kienLocalZ: kienWorldPos.z,
          kienWalking: phase === 'WALK_T3_TO_ELEV',
          dinhActingCommand: isAway,
          elapsed
        });
      }

      // Advance CEO Trip State Machine
      phaseTime += dt;

      if (phase === 'AT_HQ') {
        worldKien.visible = false;
        aircraft.aboardPassenger.visible = false;
        aircraft.group.visible = viewState.focusFloor === 'all';
        aircraft.group.position.copy(HQ_HELIPAD);
        aircraft.group.rotation.set(0, -0.48, 0);
        kienWorldPos.set(-13.0, T3_Y, -10.2);
        rotorSpeed = THREE.MathUtils.lerp(rotorSpeed, 2.4, Math.min(1, dt * 3));
      } else if (phase === 'WALK_T3_TO_ELEV') {
        const dur = 2.4;
        const u = Math.min(1, phaseTime / dur);
        lerpWaypoints(T3_WALK_OUT, u, kienWorldPos);
        worldKien.visible = false;
        aircraft.group.visible = true;
        rotorSpeed = THREE.MathUtils.lerp(rotorSpeed, 14.0, Math.min(1, dt * 2.5));
        if (u >= 1) {
          phase = 'WALK_ROOF_TO_HELI';
          phaseTime = 0;
          notify();
        }
      } else if (phase === 'WALK_ROOF_TO_HELI') {
        const dur = 2.8;
        const u = Math.min(1, phaseTime / dur);
        const yaw = lerpWaypoints(ROOF_WALK_OUT, u, kienWorldPos);
        worldKien.visible = true;
        worldKien.position.copy(kienWorldPos);
        worldKien.rotation.y = yaw;
        animateWalkingPerson(worldKien, elapsed, 9.5);
        aircraft.group.visible = true;
        rotorSpeed = THREE.MathUtils.lerp(rotorSpeed, 26.0, Math.min(1, dt * 4));
        if (u >= 1) {
          phase = 'FLYING_TO_LANDMARK';
          phaseTime = 0;
          worldKien.visible = false;
          aircraft.aboardPassenger.visible = true;
          setKienSay('✈️ Chuyên cơ KĐ-ONE cất cánh vượt sông hướng tới Đỉnh Tháp Landmark 88!', 5.5);
          notify();
        }
      } else if (phase === 'FLYING_TO_LANDMARK') {
        const dur = 8.8;
        const rawU = Math.min(1, phaseTime / dur);
        // Smooth ease-in-out flight velocity profile
        const e = rawU < 0.5 ? 2 * rawU * rawU : 1 - Math.pow(-2 * rawU + 2, 2) / 2;
        outboundCurve.getPointAt(e, tmpPt);
        outboundCurve.getTangentAt(Math.min(0.995, Math.max(0.005, e)), tmpTan);

        aircraft.group.visible = true;
        aircraft.aboardPassenger.visible = true;
        aircraft.group.position.copy(tmpPt);
        const yaw = Math.atan2(tmpTan.x, tmpTan.z);
        const pitch = Math.sin(rawU * Math.PI) * 0.14;
        const roll = Math.sin(rawU * Math.PI * 2) * -0.12;
        aircraft.group.rotation.set(pitch, yaw, roll);

        kienWorldPos.copy(tmpPt);
        rotorSpeed = 30.0;

        if (rawU >= 1) {
          phase = 'AT_LANDMARK';
          phaseTime = 0;
          aircraft.group.position.copy(LM_HELIPAD);
          aircraft.group.rotation.set(0, Math.PI, 0);
          aircraft.aboardPassenger.visible = false;
          worldKien.visible = true;
          setKienSay(SUMMIT_LINES[0], 6.0);
          notify();
        }
      } else if (phase === 'AT_LANDMARK') {
        aircraft.group.visible = true;
        aircraft.group.position.copy(LM_HELIPAD);
        aircraft.group.rotation.set(0, Math.PI, 0);
        rotorSpeed = THREE.MathUtils.lerp(rotorSpeed, 4.2, Math.min(1, dt * 2.5));

        worldKien.visible = true;
        if (phaseTime < 2.2) {
          const u = phaseTime / 2.2;
          const yaw = lerpWaypoints(LM_WALK_TO_TABLE, u, kienWorldPos);
          worldKien.position.copy(kienWorldPos);
          worldKien.rotation.y = yaw;
          animateWalkingPerson(worldKien, elapsed, 8.5);
        } else {
          kienWorldPos.set(2.6, LM_SUMMIT_Y + 0.42, -183.7);
          worldKien.position.copy(kienWorldPos);
          resetStandingPerson(worldKien);
          worldKien.rotation.y = Math.PI + Math.sin(elapsed * 1.1) * 0.18;
          if (worldKien.userData.arms) {
            worldKien.userData.arms[0].rotation.x = -0.45 + Math.sin(elapsed * 2.8) * 0.22;
            worldKien.userData.arms[1].rotation.x = -0.72 + Math.cos(elapsed * 3.1) * 0.28;
          }

          // Periodic summit speech lines
          if (kienSpeechTimer <= 0.2) {
            const idx = Math.floor(phaseTime / 7) % SUMMIT_LINES.length;
            setKienSay(SUMMIT_LINES[idx], 5.8);
          }
        }

        if (!pinnedAtLandmark && phaseTime >= holdAtLandmarkSec) {
          returnToHQ();
        }
      } else if (phase === 'WALK_LM_TO_HELI') {
        const dur = 2.0;
        const u = Math.min(1, phaseTime / dur);
        const revPts = [...LM_WALK_TO_TABLE].reverse();
        const yaw = lerpWaypoints(revPts, u, kienWorldPos);
        worldKien.visible = true;
        worldKien.position.copy(kienWorldPos);
        worldKien.rotation.y = yaw;
        animateWalkingPerson(worldKien, elapsed, 9.0);
        rotorSpeed = THREE.MathUtils.lerp(rotorSpeed, 28.0, Math.min(1, dt * 4.5));
        if (u >= 1) {
          phase = 'FLYING_TO_HQ';
          phaseTime = 0;
          worldKien.visible = false;
          aircraft.aboardPassenger.visible = true;
          setKienSay('✈️ Tạm biệt Landmark 88 — Chuyên cơ KĐ-ONE đang bay về Trụ sở Grand Palazzo!', 5.5);
          notify();
        }
      } else if (phase === 'FLYING_TO_HQ') {
        const dur = 8.6;
        const rawU = Math.min(1, phaseTime / dur);
        const e = rawU < 0.5 ? 2 * rawU * rawU : 1 - Math.pow(-2 * rawU + 2, 2) / 2;
        returnCurve.getPointAt(e, tmpPt);
        returnCurve.getTangentAt(Math.min(0.995, Math.max(0.005, e)), tmpTan);

        aircraft.group.visible = true;
        aircraft.aboardPassenger.visible = true;
        aircraft.group.position.copy(tmpPt);
        const yaw = Math.atan2(tmpTan.x, tmpTan.z);
        const pitch = Math.sin(rawU * Math.PI) * 0.13;
        const roll = Math.sin(rawU * Math.PI * 2) * 0.12;
        aircraft.group.rotation.set(pitch, yaw, roll);

        kienWorldPos.copy(tmpPt);
        rotorSpeed = 30.0;

        if (rawU >= 1) {
          phase = 'WALK_ROOF_TO_T3';
          phaseTime = 0;
          aircraft.group.position.copy(HQ_HELIPAD);
          aircraft.group.rotation.set(0, -0.48, 0);
          aircraft.aboardPassenger.visible = false;
          worldKien.visible = true;
          notify();
        }
      } else if (phase === 'WALK_ROOF_TO_T3') {
        const dur = 2.6;
        const u = Math.min(1, phaseTime / dur);
        const revRoof = [...ROOF_WALK_OUT].reverse();
        const yaw = lerpWaypoints(revRoof, u, kienWorldPos);
        worldKien.visible = true;
        worldKien.position.copy(kienWorldPos);
        worldKien.rotation.y = yaw;
        animateWalkingPerson(worldKien, elapsed, 9.0);
        rotorSpeed = THREE.MathUtils.lerp(rotorSpeed, 3.0, Math.min(1, dt * 3));

        if (u >= 1) {
          phase = 'AT_HQ';
          phaseTime = 0;
          tripsCompleted++;
          worldKien.visible = false;
          kienWorldPos.set(-13.0, T3_Y, -10.2);
          if (zones) zones.setActingCommanderMode?.(false);
          if (pipeline && pipeline.stats) {
            pipeline.stats.exportUsd = (pipeline.stats.exportUsd || 0) + 2400;
          }
          setKienSay('🎉 Chuyến công tác Landmark 88 thắng lợi lớn (+$2,400 HĐ xuất khẩu)! Cảm ơn PGĐ Định!', 6.5);
          setDinhSay('👏 Chào mừng Sếp Kiên trở về! Toàn bộ 13 phòng Trụ sở vận hành đạt 100% KPI!', 6.0);
          notify();
        }
      }

      // Spin main & tail rotors + rotor blur disc + strobes
      rotorAngle += rotorSpeed * dt;
      aircraft.rotorGroup.rotation.y = rotorAngle;
      aircraft.tailRotor.rotation.z = rotorAngle * 1.6;
      aircraft.blurDiscMat.opacity = THREE.MathUtils.clamp((rotorSpeed - 10) / 24, 0, 0.34);
      const strobeFlash = Math.sin(elapsed * 16) > 0.45;
      aircraft.strobeMat.color.set(strobeFlash ? '#ffffff' : '#b45309');
    }
  };
}
