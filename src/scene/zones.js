import * as THREE from 'three';
import { PRODUCT, ROOMS, STAGES, floorY, roomCenter } from '../data/building.js?v=30';
import { LEADERS } from '../data/officeData.js?v=30';
import { isFloorVisible, viewState } from '../sim/viewState.js?v=30';
import { buildStylizedPerson } from './characterBuilder.js?v=30';
import { createCommandWallController, createLivestreamScreenTexture } from './textures.js?v=30';

const LUX = {
  obsidian: new THREE.MeshStandardMaterial({ color: '#141a26', metalness: 0.58, roughness: 0.28 }),
  darkMetal: new THREE.MeshStandardMaterial({ color: '#243040', metalness: 0.58, roughness: 0.34 }),
  marble: new THREE.MeshStandardMaterial({ color: '#e5ded2', roughness: 0.28, metalness: 0.08 }),
  walnut: new THREE.MeshStandardMaterial({ color: '#633e24', roughness: 0.44, metalness: 0.06 }),
  oak: new THREE.MeshStandardMaterial({ color: '#bd8a5c', roughness: 0.46 }),
  gold: new THREE.MeshStandardMaterial({
    color: '#c9a662',
    metalness: 0.78,
    roughness: 0.24,
    emissive: '#855818',
    emissiveIntensity: 0.1
  }),
  goldGlow: new THREE.MeshStandardMaterial({
    color: '#f5df9c',
    emissive: '#d99a36',
    emissiveIntensity: 0.68,
    roughness: 0.24
  }),
  crystalGlow: new THREE.MeshStandardMaterial({
    color: '#f5efe6',
    emissive: '#f5dfaa',
    emissiveIntensity: 0.72,
    roughness: 0.16
  }),
  glass: new THREE.MeshStandardMaterial({
    color: '#b8d4e6',
    transparent: true,
    opacity: 0.38,
    roughness: 0.12,
    metalness: 0.25
  }),
  velvetNavy: new THREE.MeshStandardMaterial({ color: '#233b6e', roughness: 0.68 }),
  velvetEmerald: new THREE.MeshStandardMaterial({ color: '#165a44', roughness: 0.68 }),
  mossLight: new THREE.MeshStandardMaterial({ color: '#2d7a52', roughness: 0.76 }),
  mossDeep: new THREE.MeshStandardMaterial({ color: '#1d5438', roughness: 0.82 })
};

/** Multi-tier Crystal & Champagne-Gold Halo Chandelier suspended at ceiling level (y >= 2.65, zero nav impact). */
function createCrystalChandelier(accentColor = '#fde047', scale = 1) {
  const g = new THREE.Group();

  const canopy = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.3, 0.06, 16), LUX.gold);
  canopy.position.y = 0.28;
  g.add(canopy);

  // Outer brushed-gold halo + inner crystal light halo
  const outerGold = new THREE.Mesh(new THREE.TorusGeometry(1.18 * scale, 0.042, 8, 32), LUX.gold);
  outerGold.rotation.x = Math.PI / 2;
  g.add(outerGold);

  const outerCrystal = new THREE.Mesh(
    new THREE.TorusGeometry(1.08 * scale, 0.032, 8, 32),
    new THREE.MeshStandardMaterial({
      color: '#ffffff',
      emissive: accentColor,
      emissiveIntensity: 0.95
    })
  );
  outerCrystal.rotation.x = Math.PI / 2;
  outerCrystal.position.y = -0.04;
  g.add(outerCrystal);

  const innerGold = new THREE.Mesh(new THREE.TorusGeometry(0.64 * scale, 0.035, 8, 24), LUX.gold);
  innerGold.rotation.x = Math.PI / 2;
  innerGold.position.y = -0.16;
  g.add(innerGold);

  const innerCrystal = new THREE.Mesh(new THREE.TorusGeometry(0.56 * scale, 0.028, 8, 24), LUX.crystalGlow);
  innerCrystal.rotation.x = Math.PI / 2;
  innerCrystal.position.y = -0.19;
  g.add(innerCrystal);

  // 6 Crystal pendant drops + 3 suspension rods
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const drop = new THREE.Mesh(new THREE.OctahedronGeometry(0.08 * scale, 0), LUX.crystalGlow);
    drop.position.set(Math.cos(a) * 0.86 * scale, -0.12, Math.sin(a) * 0.86 * scale);
    g.add(drop);

    if (i % 2 === 0) {
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.32, 6), LUX.gold);
      rod.position.set(Math.cos(a) * 0.55 * scale, 0.12, Math.sin(a) * 0.55 * scale);
      g.add(rod);
    }
  }
  return g;
}

/** Biophilic Moss Green Wall with Champagne-Gold Frame & Backlit Brand Crest (flush on wall). */
function createBiophilicGreenWall(w = 3.2, h = 1.85) {
  const g = new THREE.Group();
  const frame = new THREE.Mesh(new THREE.BoxGeometry(w + 0.16, h + 0.16, 0.08), LUX.gold);
  g.add(frame);

  const backing = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.1), LUX.mossDeep);
  backing.position.z = 0.03;
  g.add(backing);

  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 6; c++) {
      const tuft = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.22 + ((r + c) % 2) * 0.06, 0),
        (r + c) % 2 === 0 ? LUX.mossLight : LUX.mossDeep
      );
      tuft.scale.z = 0.38;
      tuft.position.set(-w / 2 + 0.32 + c * ((w - 0.64) / 5), -h / 2 + 0.34 + r * ((h - 0.68) / 2), 0.1);
      g.add(tuft);
    }
  }

  const plaque = new THREE.Mesh(new THREE.BoxGeometry(w * 0.62, 0.44, 0.06), LUX.obsidian);
  plaque.position.set(0, 0.12, 0.14);
  g.add(plaque);

  const crestBar = new THREE.Mesh(new THREE.BoxGeometry(w * 0.56, 0.08, 0.07), LUX.goldGlow);
  crestBar.position.set(0, 0.12, 0.15);
  g.add(crestBar);

  return g;
}

function createWorkstation(w = 2.0, d = 0.95, monitorCount = 2, accentColor = '#00d4ff', withChair = true) {
  const g = new THREE.Group();

  // Luxury Calacatta marble tabletop with brushed champagne-gold edge trim
  const top = new THREE.Mesh(new THREE.BoxGeometry(w, 0.055, d), LUX.marble);
  top.position.y = 0.765;
  top.castShadow = true;
  top.receiveShadow = true;
  g.add(top);

  const goldRim = new THREE.Mesh(new THREE.BoxGeometry(w + 0.025, 0.025, d + 0.025), LUX.gold);
  goldRim.position.y = 0.735;
  g.add(goldRim);

  // Subtle under-desk ambient LED strip
  const underGlow = new THREE.Mesh(
    new THREE.BoxGeometry(w - 0.3, 0.02, 0.04),
    new THREE.MeshStandardMaterial({ color: accentColor, emissive: accentColor, emissiveIntensity: 0.75 })
  );
  underGlow.position.set(0, 0.71, d * 0.38);
  g.add(underGlow);

  // Keyboard & mousepad detail
  const kb = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.016, 0.16), LUX.obsidian);
  kb.position.set(0, 0.8, 0.16);
  g.add(kb);

  // Fluted walnut modesty panel
  const panel = new THREE.Mesh(new THREE.BoxGeometry(w - 0.18, 0.4, 0.035), LUX.walnut);
  panel.position.set(0, 0.52, -d * 0.42);
  g.add(panel);

  [-w / 2 + 0.12, w / 2 - 0.12].forEach((lx) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.73, d * 0.82), LUX.obsidian);
    leg.position.set(lx, 0.365, 0);
    leg.castShadow = true;
    g.add(leg);

    const footGold = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, d * 0.84), LUX.gold);
    footGold.position.set(lx, 0.03, 0);
    g.add(footGold);
  });

  const screenMat = new THREE.MeshStandardMaterial({
    color: '#071124',
    emissive: accentColor,
    emissiveIntensity: 0.52,
    roughness: 0.15
  });
  for (let i = 0; i < monitorCount; i++) {
    const mx = (i - (monitorCount - 1) / 2) * 0.72;
    const bezel = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.42, 0.032), LUX.obsidian);
    bezel.position.set(mx, 1.07, -0.18);
    bezel.castShadow = true;
    g.add(bezel);

    const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.61, 0.37), screenMat);
    screen.position.set(mx, 1.07, -0.162);
    g.add(screen);

    const stand = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.22, 0.06), LUX.gold);
    stand.position.set(mx, 0.86, -0.2);
    g.add(stand);
  }

  if (withChair) {
    const chair = createOfficeChair('#1e293b', accentColor);
    chair.position.set(0, 0, 0.54);
    chair.rotation.y = Math.PI;
    g.add(chair);
  }

  return g;
}

function createOfficeChair(seatColor = '#1e293b', accent = '#38bdf8') {
  const ch = new THREE.Group();
  const cushionMat = new THREE.MeshStandardMaterial({ color: seatColor, roughness: 0.52 });
  const accentMat = new THREE.MeshStandardMaterial({ color: accent, emissive: accent, emissiveIntensity: 0.3 });

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 0.04, 12), LUX.gold);
  base.position.y = 0.04;
  ch.add(base);

  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.4, 8), LUX.obsidian);
  stem.position.y = 0.24;
  ch.add(stem);

  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.075, 0.46), cushionMat);
  seat.position.y = 0.45;
  seat.castShadow = true;
  ch.add(seat);

  const back = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.54, 0.065), cushionMat);
  back.position.set(0, 0.75, -0.21);
  back.castShadow = true;
  ch.add(back);

  const goldTrim = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.03, 0.07), LUX.gold);
  goldTrim.position.set(0, 1.02, -0.21);
  ch.add(goldTrim);

  const topStrip = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.03, 0.072), accentMat);
  topStrip.position.set(0, 0.96, -0.21);
  ch.add(topStrip);

  return ch;
}

/** 3D model of the concrete output product: ThermoKĐ 500ml Smart Insulated Bottle. */
function createThermoBottle(color = '#0ea5e9', scale = 1) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(0.13, 0.125, 0.46, 18),
    new THREE.MeshStandardMaterial({ color, metalness: 0.65, roughness: 0.18 })
  );
  body.position.y = 0.23;
  body.castShadow = true;
  g.add(body);

  const goldBase = new THREE.Mesh(new THREE.CylinderGeometry(0.128, 0.124, 0.045, 18), LUX.gold);
  goldBase.position.y = 0.022;
  g.add(goldBase);

  const ledRing = new THREE.Mesh(
    new THREE.CylinderGeometry(0.135, 0.135, 0.042, 18),
    new THREE.MeshStandardMaterial({ color: '#38bdf8', emissive: '#38bdf8', emissiveIntensity: 1.55 })
  );
  ledRing.position.y = 0.45;
  g.add(ledRing);

  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.116, 0.129, 0.1, 18), LUX.obsidian);
  cap.position.y = 0.52;
  g.add(cap);

  g.scale.setScalar(scale);
  return g;
}

function createGlassVitrine(colors = ['#0ea5e9', '#f59e0b', '#10b981']) {
  const g = new THREE.Group();
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.82, 1.65), LUX.obsidian);
  plinth.position.y = 0.41;
  g.add(plinth);

  const goldBelt = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.05, 1.68), LUX.gold);
  goldBelt.position.y = 0.83;
  g.add(goldBelt);

  const glassCase = new THREE.Mesh(new THREE.BoxGeometry(0.46, 1.15, 1.56), LUX.glass);
  glassCase.position.y = 1.42;
  g.add(glassCase);

  const crown = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.09, 1.66), LUX.gold);
  crown.position.y = 2.02;
  g.add(crown);

  colors.forEach((col, i) => {
    const b = createThermoBottle(col, 0.78);
    b.position.set(0, 0.86, -0.48 + i * 0.48);
    g.add(b);
  });
  return g;
}

function createRoboticArm() {
  const root = new THREE.Group();
  const orangeMat = new THREE.MeshStandardMaterial({ color: '#f97316', metalness: 0.52, roughness: 0.25 });
  const glowMat = new THREE.MeshStandardMaterial({ color: '#22d3ee', emissive: '#22d3ee', emissiveIntensity: 1.3 });

  const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.46, 0.55, 16), LUX.obsidian);
  pedestal.position.y = 0.275;
  pedestal.castShadow = true;
  root.add(pedestal);

  const goldRing = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.05, 16), LUX.gold);
  goldRing.position.y = 0.54;
  root.add(goldRing);

  const turret = new THREE.Group();
  turret.position.y = 0.55;
  root.add(turret);

  const joint0 = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.22, 14), orangeMat);
  joint0.position.y = 0.11;
  turret.add(joint0);

  const lowerArm = new THREE.Group();
  lowerArm.position.y = 0.2;
  turret.add(lowerArm);

  const beam1 = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.85, 0.16), orangeMat);
  beam1.position.y = 0.42;
  beam1.castShadow = true;
  lowerArm.add(beam1);

  const upperArm = new THREE.Group();
  upperArm.position.y = 0.82;
  lowerArm.add(upperArm);

  const beam2 = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.72, 0.13), LUX.obsidian);
  beam2.position.y = 0.34;
  beam2.castShadow = true;
  upperArm.add(beam2);

  const gripper = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.08, 0.22), glowMat);
  gripper.position.y = 0.72;
  upperArm.add(gripper);

  lowerArm.rotation.z = 0.35;
  upperArm.rotation.z = 0.95;

  return { root, turret, lowerArm, upperArm };
}

function createWallScreenTex(title, lines, accent = '#38bdf8') {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#061022';
  ctx.fillRect(0, 0, 512, 256);
  ctx.strokeStyle = '#f5d076';
  ctx.lineWidth = 6;
  ctx.strokeRect(5, 5, 502, 246);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2;
  ctx.strokeRect(13, 13, 486, 230);
  ctx.fillStyle = '#fde047';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText(title, 26, 48);
  ctx.fillStyle = '#e2e8f0';
  ctx.font = '19px sans-serif';
  lines.forEach((ln, idx) => ctx.fillText(ln, 26, 96 + idx * 38));
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createMeetingScreenController() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;

  function draw(active, attendeeCount = 0) {
    ctx.fillStyle = active ? '#120a2a' : '#061022';
    ctx.fillRect(0, 0, 512, 256);
    ctx.strokeStyle = '#f5d076';
    ctx.lineWidth = 7;
    ctx.strokeRect(6, 6, 500, 244);

    if (active) {
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(22, 20, 130, 34);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 18px sans-serif';
      ctx.fillText('● ĐANG HỌP', 34, 43);

      ctx.fillStyle = '#fde047';
      ctx.font = 'bold 23px sans-serif';
      ctx.fillText('HỌP GIAO BAN TOÀN CÔNG TY', 166, 44);

      ctx.fillStyle = '#e0f2fe';
      ctx.font = 'bold 20px sans-serif';
      ctx.fillText(`• Quân số tham dự: ${attendeeCount}/10 AI Agents`, 24, 98);
      ctx.fillText('• Mục tiêu: Đẩy tối đa sản lượng ThermoKĐ', 24, 138);
      ctx.fillText('• Giải phóng điểm nghẽn Kho • QC • Xuất khẩu', 24, 178);
      ctx.fillStyle = '#34d399';
      ctx.fillText('⚡ Đồng bộ chỉ thị Ban Giám đốc: 100%', 24, 218);
    } else {
      ctx.fillStyle = '#fde047';
      ctx.font = 'bold 25px sans-serif';
      ctx.fillText('♛ PHÒNG HỌP HOÀNG GIA T3', 24, 48);
      ctx.fillStyle = '#e2e8f0';
      ctx.font = '19px sans-serif';
      ctx.fillText('• Sản phẩm chủ lực: ThermoKĐ 500ml Luxury', 24, 96);
      ctx.fillText('• Bàn họp Đá Cẩm Thạch & Óc Chó 10 Ghế VIP', 24, 134);
      ctx.fillText('• Ấn "🤝 Họp" để triệu tập cả 10 NPC', 24, 172);
      ctx.fillStyle = '#38bdf8';
      ctx.fillText('● Trạng thái: Sẵn sàng triệu tập', 24, 214);
    }
    tex.needsUpdate = true;
  }

  draw(false, 0);
  return { texture: tex, draw };
}

export function buildZones(scene, interactables, pipeline) {
  const root = new THREE.Group();
  const floorGroups = [new THREE.Group(), new THREE.Group(), new THREE.Group()];
  floorGroups.forEach((fg, idx) => {
    fg.position.y = floorY(idx);
    root.add(fg);
  });

  const roomActiveTimers = new Map();
  const roomBeaconMeshes = new Map();

  // ================= LUXURY DESIGNER RUGS & CRYSTAL CHANDELIERS FOR ALL 13 ROOMS =================
  ROOMS.forEach((r) => {
    const [cx, cz] = roomCenter(r);
    const [x1, z1, x2, z2] = r.rect;
    const rw = Math.min(9.2, (x2 - x1) * 0.58);
    const rd = Math.min(5.2, (z2 - z1) * 0.48);

    // Double-bordered luxury designer rug / floor inlay (cleanly raised at y = 0.026..0.030 -> ZERO Z-fighting!)
    const goldOuterRug = new THREE.Mesh(
      new THREE.PlaneGeometry(rw + 0.24, rd + 0.24),
      new THREE.MeshBasicMaterial({
        color: '#c9a662',
        transparent: true,
        opacity: 0.24,
        depthWrite: false
      })
    );
    goldOuterRug.rotation.x = -Math.PI / 2;
    goldOuterRug.position.set(cx, 0.026, cz);
    floorGroups[r.floor].add(goldOuterRug);

    const innerRug = new THREE.Mesh(
      new THREE.PlaneGeometry(rw, rd),
      new THREE.MeshBasicMaterial({
        color: r.color,
        transparent: true,
        opacity: 0.12,
        depthWrite: false
      })
    );
    innerRug.rotation.x = -Math.PI / 2;
    innerRug.position.set(cx, 0.03, cz);
    floorGroups[r.floor].add(innerRug);

    // Compact Sleek Suspended Halo Chandeliers (cleanly scaled so they never clutter top-down cutaway views!)
    const isGrandRoom = x2 - x1 >= 17.5;
    if (isGrandRoom) {
      [-3.6, 3.6].forEach((dx) => {
        const ch = createCrystalChandelier(r.color, 0.68);
        ch.position.set(cx + dx, 2.92, cz);
        floorGroups[r.floor].add(ch);
      });
    } else {
      const ch = createCrystalChandelier(r.color, 0.72);
      ch.position.set(cx, 2.92, cz);
      floorGroups[r.floor].add(ch);
    }

    const ring = new THREE.Mesh(
      new THREE.RingGeometry(2.1, 2.48, 36),
      new THREE.MeshBasicMaterial({
        color: r.color,
        transparent: true,
        opacity: 0.78,
        side: THREE.DoubleSide
      })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(cx, 0.035, cz);
    ring.visible = false;
    floorGroups[r.floor].add(ring);
    roomBeaconMeshes.set(r.id, ring);
  });

  // =========================================================
  // TẦNG 1: GRAND SHOWROOM, SMART WAREHOUSE, LASER QC, AI DATA CENTER
  // =========================================================
  const f1 = floorGroups[0];

  // 1. Sảnh Lễ tân Hoàng Gia & Flagship Showroom ThermoKĐ 500ml (r-lobby)
  const pedStep1 = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.92, 0.22, 32), LUX.obsidian);
  pedStep1.position.set(-9.0, 0.11, 5.2);
  f1.add(pedStep1);

  const pedStep2 = new THREE.Mesh(new THREE.CylinderGeometry(1.48, 1.62, 0.52, 32), LUX.marble);
  pedStep2.position.set(-9.0, 0.48, 5.2);
  pedStep2.castShadow = true;
  f1.add(pedStep2);

  const pedGoldCrown = new THREE.Mesh(new THREE.CylinderGeometry(1.52, 1.52, 0.07, 32), LUX.gold);
  pedGoldCrown.position.set(-9.0, 0.75, 5.2);
  f1.add(pedGoldCrown);

  const pedGlow = new THREE.Mesh(
    new THREE.TorusGeometry(1.58, 0.055, 10, 36),
    LUX.goldGlow
  );
  pedGlow.rotation.x = Math.PI / 2;
  pedGlow.position.set(-9.0, 0.76, 5.2);
  f1.add(pedGlow);

  const showcaseHaloRing = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.035, 8, 32), LUX.gold);
  showcaseHaloRing.position.set(-9.0, 1.65, 5.2);
  f1.add(showcaseHaloRing);

  const showcaseBeam = new THREE.Mesh(
    new THREE.CylinderGeometry(1.38, 1.52, 2.75, 24, 1, true),
    new THREE.MeshBasicMaterial({
      color: '#fde047',
      transparent: true,
      opacity: 0.2,
      side: THREE.DoubleSide,
      depthWrite: false
    })
  );
  showcaseBeam.position.set(-9.0, 2.1, 5.2);
  showcaseBeam.visible = false;
  f1.add(showcaseBeam);

  const heroBottle = createThermoBottle('#0ea5e9', 2.5);
  heroBottle.position.set(-9.0, 0.79, 5.2);
  f1.add(heroBottle);

  const miniCarousel = new THREE.Group();
  miniCarousel.position.set(-9.0, 0.78, 5.2);
  PRODUCT.colors.forEach((col, i) => {
    const ang = (i / PRODUCT.colors.length) * Math.PI * 2;
    const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.08, 14), LUX.gold);
    ped.position.set(Math.cos(ang) * 1.12, 0.04, Math.sin(ang) * 1.12);
    miniCarousel.add(ped);

    const mini = createThermoBottle(col, 0.86);
    mini.position.set(Math.cos(ang) * 1.12, 0.08, Math.sin(ang) * 1.12);
    miniCarousel.add(mini);
  });
  f1.add(miniCarousel);

  // Sculpted Fluted Marble & Champagne-Gold Reception Desk + Biophilic Emerald Green Wall!
  const recepDesk = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.96, 0.92), LUX.marble);
  recepDesk.position.set(-15.5, 0.48, 2.0);
  recepDesk.castShadow = true;
  f1.add(recepDesk);

  const recepTop = new THREE.Mesh(new THREE.BoxGeometry(3.52, 0.08, 1.02), LUX.obsidian);
  recepTop.position.set(-15.5, 1.0, 2.0);
  f1.add(recepTop);

  const recepGoldFront = new THREE.Mesh(new THREE.BoxGeometry(3.48, 0.14, 0.98), LUX.gold);
  recepGoldFront.position.set(-15.5, 0.88, 2.0);
  f1.add(recepGoldFront);

  const recepCoveGlow = new THREE.Mesh(new THREE.BoxGeometry(3.38, 0.06, 0.96), LUX.goldGlow);
  recepCoveGlow.position.set(-15.5, 0.06, 2.0);
  f1.add(recepCoveGlow);

  // Biophilic Emerald Green Wall mounted flush on partition wall behind Reception (Z = -1.24, X = -18.0)
  const lobbyGreenWall = createBiophilicGreenWall(3.3, 1.85);
  lobbyGreenWall.position.set(-18.0, 1.48, -1.24);
  f1.add(lobbyGreenWall);

  // 2 Museum-Grade Glass & Gold Display Vitrines flush along West Showroom Wall (X = -19.55)
  [4.4, 8.6].forEach((vz, idx) => {
    const vit = createGlassVitrine(idx === 0 ? ['#0ea5e9', '#f97316', '#10b981'] : ['#e11d48', '#a855f7', '#f5d076']);
    vit.position.set(-19.55, 0, vz);
    f1.add(vit);
  });

  const receptionist = buildStylizedPerson({ shirtColor: '#d97706', hairIndex: 2 });
  receptionist.position.set(-15.5, 0, 1.05);
  f1.add(receptionist);

  // Royal Navy Velvet & Gold VIP Lounge Sofa at [-3.2, 8.8]
  const sofaBase = new THREE.Mesh(new THREE.BoxGeometry(2.54, 0.1, 1.0), LUX.gold);
  sofaBase.position.set(-3.2, 0.05, 8.8);
  f1.add(sofaBase);

  const lobbySofa = new THREE.Mesh(new THREE.BoxGeometry(2.48, 0.42, 0.95), LUX.velvetNavy);
  lobbySofa.position.set(-3.2, 0.3, 8.8);
  lobbySofa.castShadow = true;
  f1.add(lobbySofa);

  const lobbySofaBack = new THREE.Mesh(new THREE.BoxGeometry(2.48, 0.48, 0.24), LUX.velvetNavy);
  lobbySofaBack.position.set(-3.2, 0.68, 9.15);
  f1.add(lobbySofaBack);

  // 2. Kho Thông minh & Đóng gói (r-warehouse)
  const ledCyan = new THREE.MeshStandardMaterial({ color: '#00d4ff', emissive: '#00d4ff', emissiveIntensity: 1.15 });
  const boxMat = new THREE.MeshStandardMaterial({ color: '#d49a5a', roughness: 0.65 });
  [2.5, 7.8].forEach((rz) => {
    const rack = new THREE.Group();
    [-1.24, 1.24].forEach((px) => {
      [-0.5, 0.5].forEach((pz) => {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.35, 0.08), LUX.obsidian);
        post.position.set(px, 1.175, pz);
        rack.add(post);
      });
    });
    for (let lv = 0; lv < 3; lv++) {
      const y = 0.45 + lv * 0.85;
      const shelf = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.06, 1.1), LUX.darkMetal);
      shelf.position.y = y;
      rack.add(shelf);
      const strip = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.04, 0.04), ledCyan);
      strip.position.set(0, y - 0.03, 0.54);
      rack.add(strip);
      for (let b = 0; b < 3; b++) {
        const bx = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.4, 0.56), boxMat);
        bx.position.set(-0.82 + b * 0.82, y + 0.24, 0);
        rack.add(bx);
        const goldSeal = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.05, 0.14), LUX.gold);
        goldSeal.position.set(-0.82 + b * 0.82, y + 0.36, 0);
        rack.add(goldSeal);
      }
    }
    rack.position.set(4.2, 0, rz);
    f1.add(rack);
  });

  [3.4, 7.4].forEach((pz) => {
    const packTable = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.76, 1.0), LUX.walnut);
    packTable.position.set(8.6, 0.38, pz);
    packTable.castShadow = true;
    f1.add(packTable);

    const packTop = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.05, 1.04), LUX.marble);
    packTop.position.set(8.6, 0.785, pz);
    f1.add(packTop);
  });

  const robotArm = createRoboticArm();
  robotArm.root.position.set(11.6, 0, 5.0);
  f1.add(robotArm.root);

  // Glowing floor safety guide lines flanking the automated conveyor belt
  [4.12, 5.88].forEach((gz) => {
    const guideLine = new THREE.Mesh(new THREE.PlaneGeometry(8.6, 0.08), LUX.goldGlow);
    guideLine.rotation.x = -Math.PI / 2;
    guideLine.position.set(15.6, 0.022, gz);
    f1.add(guideLine);
  });

  const beltFrame = new THREE.Mesh(new THREE.BoxGeometry(10.2, 0.55, 1.28), LUX.obsidian);
  beltFrame.position.set(17.4, 0.275, 5.0);
  beltFrame.castShadow = true;
  f1.add(beltFrame);

  const beltGoldTrim = new THREE.Mesh(new THREE.BoxGeometry(10.24, 0.06, 1.32), LUX.gold);
  beltGoldTrim.position.set(17.4, 0.53, 5.0);
  f1.add(beltGoldTrim);

  const beltTop = new THREE.Mesh(
    new THREE.BoxGeometry(10.0, 0.05, 1.08),
    new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.55 })
  );
  beltTop.position.set(17.4, 0.57, 5.0);
  f1.add(beltTop);

  const conveyorParcels = [];
  for (let i = 0; i < 5; i++) {
    const parcel = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.42, 0.56), boxMat);
    const tape = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.05, 0.14), LUX.gold);
    tape.position.y = 0.2;
    parcel.add(tape);
    parcel.position.set(12.6 + i * 2.0, 0.8, 5.0);
    parcel.castShadow = true;
    f1.add(parcel);
    conveyorParcels.push({ mesh: parcel, offset: i / 5 });
  }

  // 3. Phòng QC & Dán vận đơn (r-qc)
  [-15.0, -8.5].forEach((qx) => {
    const bench = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.76, 1.05), LUX.obsidian);
    bench.position.set(qx, 0.38, -9.4);
    bench.castShadow = true;
    f1.add(bench);

    const benchTop = new THREE.Mesh(new THREE.BoxGeometry(2.76, 0.06, 1.1), LUX.marble);
    benchTop.position.set(qx, 0.79, -9.4);
    f1.add(benchTop);
  });

  const qcWallTex = createWallScreenTex('LASER QC 360° • ZERO-DEFECT', [
    '• Kiểm định cảm biến nhiệt nắp LED: 99,9%',
    '• Áp suất chân không 24h: ĐẠT CHUẨN QUỐC TẾ',
    '• Tự động in mã vận đơn Sea / Air / Express'
  ], '#22d3ee');
  const qcWallBoard = new THREE.Mesh(
    new THREE.BoxGeometry(5.6, 1.85, 0.12),
    new THREE.MeshStandardMaterial({ map: qcWallTex, emissiveMap: qcWallTex, emissive: '#ffffff', emissiveIntensity: 0.52 })
  );
  qcWallBoard.position.set(-11.8, 1.52, -11.72);
  f1.add(qcWallBoard);

  const qcScannerMat = new THREE.MeshStandardMaterial({ color: '#22d3ee', emissive: '#22d3ee', emissiveIntensity: 1.35 });
  [-15.0, -8.5].forEach((qx) => {
    const qcArch = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.055, 10, 24, Math.PI), qcScannerMat);
    qcArch.position.set(qx, 0.82, -9.4);
    f1.add(qcArch);
  });

  const qcLaserBeam = new THREE.Mesh(
    new THREE.PlaneGeometry(1.2, 0.72),
    new THREE.MeshBasicMaterial({ color: '#22d3ee', transparent: true, opacity: 0.25, side: THREE.DoubleSide })
  );
  qcLaserBeam.position.set(-15.0, 1.15, -9.4);
  f1.add(qcLaserBeam);

  // 4. AI Cloud Data Center (r-data)
  const serverLeds = [];
  [5.5, 8.2, 10.9, 13.6, 16.3].forEach((sx, idx) => {
    const rack = new THREE.Mesh(new THREE.BoxGeometry(1.18, 2.38, 1.02), LUX.obsidian);
    rack.position.set(sx, 1.19, -10.5);
    rack.castShadow = true;
    f1.add(rack);

    const goldHeader = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.08, 1.06), LUX.gold);
    goldHeader.position.set(sx, 2.38, -10.5);
    f1.add(goldHeader);

    const ledMat = new THREE.MeshStandardMaterial({
      color: idx % 2 === 0 ? '#22d3ee' : '#34d399',
      emissive: idx % 2 === 0 ? '#22d3ee' : '#34d399',
      emissiveIntensity: 1.25
    });
    const led = new THREE.Mesh(new THREE.BoxGeometry(0.78, 1.82, 0.04), ledMat);
    led.position.set(sx, 1.18, -9.97);
    f1.add(led);
    serverLeds.push(ledMat);

    const glassDoor = new THREE.Mesh(new THREE.BoxGeometry(0.96, 2.1, 0.03), LUX.glass);
    glassDoor.position.set(sx, 1.18, -9.93);
    f1.add(glassDoor);
  });

  const socDesk = createWorkstation(2.4, 0.9, 3, '#60a5fa', true);
  socDesk.position.set(11.0, 0, -7.5);
  f1.add(socDesk);

  // Levitating 3D Cyber-Globe above SOC Console
  const socHoloGlobe = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.36, 1),
    new THREE.MeshStandardMaterial({ color: '#38bdf8', emissive: '#0284c7', emissiveIntensity: 1.1, wireframe: true })
  );
  socHoloGlobe.position.set(11.0, 1.72, -7.5);
  f1.add(socHoloGlobe);

  // =========================================================
  // TẦNG 2: MEGA STUDIO, VẬN HÀNH SÀN, CSKH VIP, SKY-CAFÉ PANTRY, MARKETING
  // =========================================================
  const f2 = floorGroups[1];

  // 5. Mega-Livestream Studio (r-studio)
  // Luxury acoustic gold/walnut wall slats along North Studio wall
  for (let s = 0; s < 14; s++) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.35, 0.08), s % 3 === 0 ? LUX.gold : LUX.walnut);
    slat.position.set(-19.2 + s * 1.18, 1.28, -11.78);
    f2.add(slat);
  }

  const liveTex = createLivestreamScreenTexture();
  const liveFrame = new THREE.Mesh(new THREE.BoxGeometry(3.72, 2.28, 0.1), LUX.gold);
  liveFrame.position.set(-12.5, 1.42, -10.94);
  f2.add(liveFrame);

  const liveBackdrop = new THREE.Mesh(
    new THREE.BoxGeometry(3.52, 2.1, 0.14),
    new THREE.MeshStandardMaterial({ map: liveTex, emissiveMap: liveTex, emissive: '#ffffff', emissiveIntensity: 0.56 })
  );
  liveBackdrop.position.set(-12.5, 1.42, -10.9);
  f2.add(liveBackdrop);

  // Glowing "ON AIR" neon studio badge on West wall
  const onAirSign = new THREE.Mesh(
    new THREE.BoxGeometry(0.1, 0.42, 1.6),
    new THREE.MeshStandardMaterial({ color: '#ef4444', emissive: '#ef4444', emissiveIntensity: 1.3 })
  );
  onAirSign.position.set(-19.72, 2.15, -8.2);
  f2.add(onAirSign);

  const liveDesk = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.76, 0.85), LUX.obsidian);
  liveDesk.position.set(-12.5, 0.38, -9.2);
  liveDesk.castShadow = true;
  f2.add(liveDesk);

  const liveDeskTop = new THREE.Mesh(new THREE.BoxGeometry(2.48, 0.06, 0.92), LUX.marble);
  liveDeskTop.position.set(-12.5, 0.79, -9.2);
  f2.add(liveDeskTop);

  const liveDeskGold = new THREE.Mesh(new THREE.BoxGeometry(2.46, 0.08, 0.88), LUX.gold);
  liveDeskGold.position.set(-12.5, 0.68, -9.2);
  f2.add(liveDeskGold);

  PRODUCT.colors.slice(0, 4).forEach((c, i) => {
    const b = createThermoBottle(c, 0.78);
    b.position.set(-13.2 + i * 0.48, 0.83, -9.1);
    f2.add(b);
  });

  const streamer = buildStylizedPerson({ shirtColor: '#fb923c', hairIndex: 3 });
  streamer.position.set(-12.5, 0, -10.0);
  f2.add(streamer);

  const ringLightMat = new THREE.MeshStandardMaterial({
    color: '#ffffff',
    emissive: '#fff7ed',
    emissiveIntensity: 1.65
  });
  [-13.6, -11.4].forEach((rx) => {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.055, 1.55, 8), LUX.gold);
    pole.position.set(rx, 0.775, -6.5);
    f2.add(pole);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.04, 10, 24), ringLightMat);
    ring.position.set(rx, 1.7, -6.5);
    f2.add(ring);
  });

  const camTripod = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.07, 1.4, 8), LUX.gold);
  camTripod.position.set(-12.5, 0.7, -6.3);
  f2.add(camTripod);
  const camBody = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.24, 0.42), LUX.obsidian);
  camBody.position.set(-12.5, 1.48, -6.3);
  f2.add(camBody);

  const editDesk = createWorkstation(2.2, 0.95, 2, '#fb923c', true);
  editDesk.position.set(-6.2, 0, -9.2);
  f2.add(editDesk);

  // 6. Vận hành Sàn TMĐT (r-ops)
  const opsScreenTex = createWallScreenTex('♛ TRUNG TÂM VẬN HÀNH ĐA SÀN TMĐT', [
    '• Shopee Mall Flagship: 1.842 đơn ThermoKĐ',
    '• TikTok Shop Mega Live: 2.310 đơn chốt nhanh',
    '• Lazada Mall & Xuất khẩu B2B: 690 đơn'
  ], '#38bdf8');
  const opsGoldFrame = new THREE.Mesh(new THREE.BoxGeometry(7.44, 2.24, 0.1), LUX.gold);
  opsGoldFrame.position.set(11.3, 1.44, -11.44);
  f2.add(opsGoldFrame);

  const opsWallScreen = new THREE.Mesh(
    new THREE.BoxGeometry(7.2, 2.05, 0.14),
    new THREE.MeshStandardMaterial({ map: opsScreenTex, emissiveMap: opsScreenTex, emissive: '#ffffff', emissiveIntensity: 0.54 })
  );
  opsWallScreen.position.set(11.3, 1.44, -11.4);
  f2.add(opsWallScreen);

  [6.0, 11.5, 16.5].forEach((ox, idx) => {
    const ws = createWorkstation(2.2, 0.95, 2, '#38bdf8', true);
    ws.position.set(ox, 0, -8.3);
    f2.add(ws);
    const staff = buildStylizedPerson({
      shirtColor: idx % 2 === 0 ? '#0284c7' : '#334155',
      hairIndex: idx + 1,
      sitting: true
    });
    staff.position.set(ox, 0, -7.76);
    staff.rotation.y = Math.PI;
    f2.add(staff);
  });

  // 7. CSKH VIP 24/7 (r-cskh)
  const cskhTex = createWallScreenTex('🎧 CSKH VIP 24/7 • SLA 99,4%', [
    '• Tốc độ bắt máy trung bình: < 8 giây',
    '• Tỷ lệ xác nhận đơn thành công: 99,1%',
    '• Điểm hài lòng khách hàng CSAT: 4.96 / 5.0'
  ], '#34d399');
  const cskhScreen = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 1.95, 4.8),
    new THREE.MeshStandardMaterial({ map: cskhTex, emissiveMap: cskhTex, emissive: '#ffffff', emissiveIntensity: 0.52 })
  );
  cskhScreen.position.set(-19.68, 1.48, 5.9);
  f2.add(cskhScreen);

  [
    [-16.4, 3.7], [-11.2, 3.7],
    [-16.4, 8.2], [-11.2, 8.2]
  ].forEach(([cx, cz], idx) => {
    const ws = createWorkstation(1.9, 0.9, 2, '#34d399', true);
    ws.position.set(cx, 0, cz);
    f2.add(ws);
    const p = buildStylizedPerson({
      shirtColor: idx % 2 === 0 ? '#059669' : '#0284c7',
      hairIndex: (idx + 2) % 6,
      hasHeadset: true,
      sitting: true
    });
    p.position.set(cx, 0, cz + 0.52);
    p.rotation.y = Math.PI;
    f2.add(p);
  });

  // 8. Luxury Sky-Café Pantry & Lounge (r-pantry)
  const bar = new THREE.Mesh(new THREE.BoxGeometry(4.4, 1.0, 0.96), LUX.walnut);
  bar.position.set(0.4, 0.5, 1.3);
  bar.castShadow = true;
  f2.add(bar);

  const barGoldFlute = new THREE.Mesh(new THREE.BoxGeometry(4.44, 0.14, 1.0), LUX.gold);
  barGoldFlute.position.set(0.4, 0.9, 1.3);
  f2.add(barGoldFlute);

  const barUnderGlow = new THREE.Mesh(new THREE.BoxGeometry(4.36, 0.06, 0.98), LUX.goldGlow);
  barUnderGlow.position.set(0.4, 0.05, 1.3);
  f2.add(barUnderGlow);

  const barTop = new THREE.Mesh(new THREE.BoxGeometry(4.56, 0.075, 1.12), LUX.marble);
  barTop.position.set(0.4, 1.04, 1.3);
  f2.add(barTop);

  // 4 Emerald-Velvet & Gold Barstools tucked neatly against the front of the island bar (Z = 1.98)
  [-1.25, -0.15, 0.95, 2.05].forEach((bx) => {
    const stoolStem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.66, 8), LUX.gold);
    stoolStem.position.set(bx, 0.33, 1.98);
    f2.add(stoolStem);
    const stoolBase = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.03, 12), LUX.gold);
    stoolBase.position.set(bx, 0.02, 1.98);
    f2.add(stoolBase);
    const stoolSeat = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.19, 0.09, 14), LUX.velvetEmerald);
    stoolSeat.position.set(bx, 0.68, 1.98);
    f2.add(stoolSeat);
  });

  // Backlit Beverage & Pastry Wall Display behind Barista (flush on Z = -1.24 partition wall)
  const backBar = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.75, 0.18), LUX.obsidian);
  backBar.position.set(0.4, 1.42, -1.24);
  f2.add(backBar);
  [0.95, 1.45, 1.95].forEach((sy) => {
    const shelfGlow = new THREE.Mesh(new THREE.BoxGeometry(3.9, 0.04, 0.2), LUX.goldGlow);
    shelfGlow.position.set(0.4, sy, -1.22);
    f2.add(shelfGlow);
  });

  const espresso = new THREE.Mesh(
    new THREE.BoxGeometry(0.72, 0.48, 0.52),
    LUX.gold
  );
  espresso.position.set(0.4, 1.31, 1.3);
  f2.add(espresso);

  const pastryDome = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10, 0, Math.PI * 2, 0, Math.PI / 2), LUX.glass);
  pastryDome.position.set(1.75, 1.08, 1.3);
  f2.add(pastryDome);

  const barista = buildStylizedPerson({ shirtColor: '#78350f', hairIndex: 5 });
  barista.position.set(0.4, 0, 0.35);
  f2.add(barista);

  const fridge = new THREE.Mesh(
    new THREE.BoxGeometry(1.1, 2.08, 0.8),
    new THREE.MeshStandardMaterial({ color: '#e0f2fe', emissive: '#38bdf8', emissiveIntensity: 0.36 })
  );
  fridge.position.set(-4.6, 1.04, 1.3);
  f2.add(fridge);

  // Indoor Blooming Sakura Corner Tree in Pantry Lounge ([5.3, 10.6] — far corner, outside all paths!)
  const sakuraPot = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.36, 0.52, 12), LUX.gold);
  sakuraPot.position.set(5.3, 0.26, 10.6);
  f2.add(sakuraPot);
  const sakuraTrunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.13, 1.45, 8),
    new THREE.MeshStandardMaterial({ color: '#5c3a21', roughness: 0.85 })
  );
  sakuraTrunk.position.set(5.3, 1.1, 10.6);
  f2.add(sakuraTrunk);
  const sakuraMat = new THREE.MeshStandardMaterial({ color: '#f9a8d4', emissive: '#f472b6', emissiveIntensity: 0.22, roughness: 0.5 });
  for (let b = 0; b < 8; b++) {
    const ang = (b / 8) * Math.PI * 2;
    const crown = new THREE.Mesh(new THREE.IcosahedronGeometry(0.32, 0), sakuraMat);
    crown.position.set(5.3 + Math.cos(ang) * 0.44, 1.85 + (b % 2) * 0.22, 10.6 + Math.sin(ang) * 0.44);
    f2.add(crown);
  }

  // Round Marble & Gold Café Table + Twin Emerald/Navy Velvet Lounge Sofas
  const cafeTableStem = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.36, 0.64, 14), LUX.gold);
  cafeTableStem.position.set(0.0, 0.32, 6.2);
  f2.add(cafeTableStem);
  const cafeTableTop = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.06, 22), LUX.marble);
  cafeTableTop.position.set(0.0, 0.66, 6.2);
  cafeTableTop.castShadow = true;
  f2.add(cafeTableTop);

  [-3.6, 3.6].forEach((sx, idx) => {
    const sofaGold = new THREE.Mesh(new THREE.BoxGeometry(2.24, 0.09, 0.96), LUX.gold);
    sofaGold.position.set(sx, 0.045, 6.2);
    f2.add(sofaGold);

    const sofa = new THREE.Mesh(
      new THREE.BoxGeometry(2.2, 0.48, 0.94),
      idx === 0 ? LUX.velvetEmerald : LUX.velvetNavy
    );
    sofa.position.set(sx, 0.31, 6.2);
    sofa.castShadow = true;
    f2.add(sofa);
  });

  // 9. Marketing & Quảng cáo (r-marketing)
  const mktTex = createWallScreenTex('♛ MARKETING & VIRAL ADS ROAS', [
    '• ROAS Trung bình: 4.8x ThermoKĐ Luxury',
    '• Mạng lưới KOC / Affiliate: 54 Video Triệu View',
    '• Tỷ lệ Chuyển đổi Đa Sàn: 4.6%'
  ], '#f472b6');
  const mktGoldFrame = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.24, 5.44), LUX.gold);
  mktGoldFrame.position.set(19.44, 1.44, 5.2);
  f2.add(mktGoldFrame);

  const mktScreen = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 2.05, 5.2),
    new THREE.MeshStandardMaterial({ map: mktTex, emissiveMap: mktTex, emissive: '#ffffff', emissiveIntensity: 0.54 })
  );
  mktScreen.position.set(19.4, 1.44, 5.2);
  f2.add(mktScreen);

  [3.8, 8.4].forEach((mz) => {
    const ws = createWorkstation(2.2, 0.95, 2, '#f472b6', true);
    ws.position.set(13.5, 0, mz);
    f2.add(ws);
  });

  // =========================================================
  // TẦNG 3: PHÒNG CHỦ TỊCH, R&D HOLOGRAM, PHÒNG HỌP HOÀNG GIA, LAB THIẾT KẾ 3D
  // =========================================================
  const f3 = floorGroups[2];

  // 10. Phòng Giám đốc & Trung tâm Chỉ huy (r-exec)
  const cmdCtrl = createCommandWallController();
  const curvedLed = new THREE.Mesh(
    new THREE.CylinderGeometry(5.6, 5.6, 2.4, 24, 1, true, Math.PI * 0.76, Math.PI * 0.48),
    new THREE.MeshStandardMaterial({
      map: cmdCtrl.texture,
      emissiveMap: cmdCtrl.texture,
      emissive: '#ffffff',
      emissiveIntensity: 0.72,
      side: THREE.DoubleSide
    })
  );
  curvedLed.position.set(-11.5, 1.5, -5.8);
  f3.add(curvedLed);

  // Palatial Burl-Walnut, Marble & Champagne-Gold Presidential Desk ([-11.5, -8.9])
  const execPlinth = new THREE.Mesh(new THREE.BoxGeometry(4.1, 0.1, 1.52), LUX.gold);
  execPlinth.position.set(-11.5, 0.05, -8.9);
  f3.add(execPlinth);

  const execBase = new THREE.Mesh(new THREE.BoxGeometry(3.96, 0.68, 1.46), LUX.walnut);
  execBase.position.set(-11.5, 0.42, -8.9);
  execBase.castShadow = true;
  f3.add(execBase);

  const execGoldBand = new THREE.Mesh(new THREE.BoxGeometry(4.02, 0.08, 1.5), LUX.gold);
  execGoldBand.position.set(-11.5, 0.68, -8.9);
  f3.add(execGoldBand);

  const execTop = new THREE.Mesh(new THREE.BoxGeometry(4.32, 0.08, 1.76), LUX.marble);
  execTop.position.set(-11.5, 0.8, -8.9);
  f3.add(execTop);

  // Golden Presidential Desk Globe & Nameplates
  const deskGlobe = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 12), LUX.gold);
  deskGlobe.position.set(-9.8, 1.0, -8.7);
  f3.add(deskGlobe);

  // Illuminated Global Export Trophy & Heritage Showcase Cabinet flush on West Executive Wall (X = -19.55)
  const trophyCab = new THREE.Group();
  const cabBody = new THREE.Mesh(new THREE.BoxGeometry(0.46, 2.25, 4.6), LUX.obsidian);
  cabBody.position.y = 1.125;
  trophyCab.add(cabBody);
  const cabGoldFrame = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.1, 4.7), LUX.gold);
  cabGoldFrame.position.y = 2.28;
  trophyCab.add(cabGoldFrame);
  [0.75, 1.35, 1.92].forEach((sy, sIdx) => {
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.04, 4.4), LUX.goldGlow);
    shelf.position.y = sy;
    trophyCab.add(shelf);
    for (let t = 0; t < 4; t++) {
      const trophy = new THREE.Mesh(
        sIdx % 2 === 0 ? new THREE.ConeGeometry(0.11, 0.34, 8) : new THREE.OctahedronGeometry(0.14, 0),
        LUX.gold
      );
      trophy.position.set(0.05, sy + 0.2, -1.5 + t * 1.0);
      trophyCab.add(trophy);
    }
  });
  trophyCab.position.set(-19.55, 0, -8.2);
  f3.add(trophyCab);

  // Stylized CEO Nguyễn Đức Kiên & COO Phan Bá Định
  const leaderChars = [];
  const leaderRings = [];
  const leaderHits = [];
  LEADERS.forEach((leader, idx) => {
    const char = buildStylizedPerson({
      shirtColor: leader.suitColor,
      pantsColor: '#0f172a',
      tieColor: leader.tieColor,
      hairIndex: idx,
      scale: 1.07
    });
    char.position.set(leader.local[0], 0, leader.local[1]);
    char.rotation.y = Math.PI * 0.08;
    f3.add(char);
    leaderChars.push(char);

    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.45, 0.56, 28),
      new THREE.MeshBasicMaterial({ color: '#fde047', side: THREE.DoubleSide, transparent: true, opacity: 0.82 })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(leader.local[0], 0.03, leader.local[1]);
    f3.add(ring);
    leaderRings.push(ring);

    const hit = new THREE.Mesh(
      new THREE.CylinderGeometry(0.55, 0.55, 2.2, 12),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
    );
    hit.position.set(leader.local[0], 1.1, leader.local[1]);
    hit.userData = { type: 'leader', data: leader };
    f3.add(hit);
    leaderHits.push(hit);
    interactables.push(hit);
  });

  // Holographic Departure Beacon at CEO Kiên's T3 spot when away at Landmark 88
  const kienAwayRing = new THREE.Mesh(
    new THREE.RingGeometry(0.32, 0.52, 28),
    new THREE.MeshBasicMaterial({ color: '#38bdf8', side: THREE.DoubleSide, transparent: true, opacity: 0.55 })
  );
  kienAwayRing.rotation.x = -Math.PI / 2;
  kienAwayRing.position.set(LEADERS[0].local[0], 0.031, LEADERS[0].local[1]);
  kienAwayRing.visible = false;
  f3.add(kienAwayRing);

  // Pulsing Emerald-Gold Acting-Commander Halo under COO Phan Bá Định when commanding HQ solo!
  const dinhCommandHalo = new THREE.Mesh(
    new THREE.RingGeometry(0.62, 0.8, 32),
    new THREE.MeshBasicMaterial({ color: '#34d399', side: THREE.DoubleSide, transparent: true, opacity: 0.85 })
  );
  dinhCommandHalo.rotation.x = -Math.PI / 2;
  dinhCommandHalo.position.set(LEADERS[1].local[0], 0.034, LEADERS[1].local[1]);
  dinhCommandHalo.visible = false;
  f3.add(dinhCommandHalo);

  // 11. Phòng R&D & Phân tích Thị trường (r-rnd)
  const rndPodBase = new THREE.Mesh(new THREE.CylinderGeometry(1.98, 1.78, 0.14, 8), LUX.gold);
  rndPodBase.position.set(11.3, 0.07, -8.4);
  f3.add(rndPodBase);

  const rndPod = new THREE.Mesh(new THREE.CylinderGeometry(1.92, 1.72, 0.72, 8), LUX.marble);
  rndPod.position.set(11.3, 0.44, -8.4);
  rndPod.castShadow = true;
  f3.add(rndPod);

  const rndTopPlate = new THREE.Mesh(new THREE.CylinderGeometry(1.65, 1.65, 0.06, 24), LUX.obsidian);
  rndTopPlate.position.set(11.3, 0.82, -8.4);
  f3.add(rndTopPlate);

  const holoRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.22, 0.048, 10, 36),
    new THREE.MeshStandardMaterial({ color: '#a855f7', emissive: '#a855f7', emissiveIntensity: 1.4 })
  );
  holoRing.rotation.x = Math.PI / 2;
  holoRing.position.set(11.3, 0.88, -8.4);
  f3.add(holoRing);

  const holoGoldGyro = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.032, 8, 28), LUX.gold);
  holoGoldGyro.position.set(11.3, 1.38, -8.4);
  f3.add(holoGoldGyro);

  const holoBeam = new THREE.Mesh(
    new THREE.CylinderGeometry(1.02, 1.18, 2.25, 20, 1, true),
    new THREE.MeshBasicMaterial({ color: '#c084fc', transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false })
  );
  holoBeam.position.set(11.3, 1.9, -8.4);
  holoBeam.visible = false;
  f3.add(holoBeam);

  const holoBottle = createThermoBottle('#a855f7', 1.68);
  holoBottle.position.set(11.3, 0.94, -8.4);
  f3.add(holoBottle);

  const rndScreenTex = createWallScreenTex('🔬 R&D QUANTUM HOLOGRAM & THỊ TRƯỜNG TOÀN CẦU', [
    '• Phân tích AI 35+ Quốc gia Xuất khẩu Âu / Mỹ / Á',
    '• Lõi Inox 316 Y tế + Cảm biến Nhiệt OLED thế hệ 4',
    '• Dự báo tăng trưởng nhu cầu Quý tới: +42%'
  ], '#c084fc');
  const rndWallScreen = new THREE.Mesh(
    new THREE.BoxGeometry(6.6, 1.9, 0.12),
    new THREE.MeshStandardMaterial({ map: rndScreenTex, emissiveMap: rndScreenTex, emissive: '#ffffff', emissiveIntensity: 0.54 })
  );
  rndWallScreen.position.set(11.3, 1.48, -11.72);
  f3.add(rndWallScreen);

  // 12. Phòng Họp Hoàng Gia 10 Chỗ (r-meeting)
  const meetBase = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.68, 1.2), LUX.obsidian);
  meetBase.position.set(-12.0, 0.34, 5.4);
  f3.add(meetBase);

  const meetTable = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.09, 1.92), LUX.walnut);
  meetTable.position.set(-12.0, 0.72, 5.4);
  meetTable.castShadow = true;
  f3.add(meetTable);

  const meetMarbleCenter = new THREE.Mesh(new THREE.BoxGeometry(4.9, 0.03, 1.15), LUX.marble);
  meetMarbleCenter.position.set(-12.0, 0.77, 5.4);
  f3.add(meetMarbleCenter);

  const meetGoldInlay = new THREE.Mesh(
    new THREE.BoxGeometry(4.2, 0.035, 0.36),
    LUX.goldGlow
  );
  meetGoldInlay.position.set(-12.0, 0.785, 5.4);
  f3.add(meetGoldInlay);

  const chairSpots = [
    [-14.1, 4.25, 0], [-12.7, 4.25, 0], [-11.3, 4.25, 0], [-9.9, 4.25, 0],
    [-14.1, 6.55, Math.PI], [-12.7, 6.55, Math.PI], [-11.3, 6.55, Math.PI], [-9.9, 6.55, Math.PI],
    [-15.05, 5.4, Math.PI / 2], [-8.95, 5.4, -Math.PI / 2]
  ];
  chairSpots.forEach(([cx, cz, rot]) => {
    const ch = createOfficeChair('#1e3a8a', '#f5d076');
    ch.position.set(cx, 0, cz);
    ch.rotation.y = rot;
    f3.add(ch);
  });

  const meetScreenCtrl = createMeetingScreenController();
  const meetGoldFrame = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.34, 5.64), LUX.gold);
  meetGoldFrame.position.set(-19.44, 1.48, 5.4);
  f3.add(meetGoldFrame);

  const meetScreen = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 2.15, 5.4),
    new THREE.MeshStandardMaterial({
      map: meetScreenCtrl.texture,
      emissiveMap: meetScreenCtrl.texture,
      emissive: '#ffffff',
      emissiveIntensity: 0.6
    })
  );
  meetScreen.position.set(-19.4, 1.48, 5.4);
  f3.add(meetScreen);

  // 13. Lab Thiết kế & In mẫu 3D (r-design)
  const printerGlows = [];
  [2.5, 5.5, 8.5].forEach((pz, idx) => {
    const printer = new THREE.Mesh(new THREE.BoxGeometry(1.18, 1.42, 1.18), LUX.obsidian);
    printer.position.set(15.6, 0.71, pz);
    printer.castShadow = true;
    f3.add(printer);

    const printerGoldCrown = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.08, 1.24), LUX.gold);
    printerGoldCrown.position.set(15.6, 1.44, pz);
    f3.add(printerGoldCrown);

    const chamber = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.82, 0.82), LUX.glass);
    chamber.position.set(15.6, 0.82, pz);
    f3.add(chamber);

    const proto = createThermoBottle(PRODUCT.colors[idx], 0.58);
    proto.position.set(15.6, 0.5, pz);
    f3.add(proto);

    const nozzleGlow = new THREE.Mesh(
      new THREE.SphereGeometry(0.09, 8, 8),
      new THREE.MeshStandardMaterial({ color: '#ec4899', emissive: '#ec4899', emissiveIntensity: 1.7 })
    );
    nozzleGlow.position.set(15.6, 0.92, pz);
    f3.add(nozzleGlow);
    printerGlows.push(nozzleGlow);
  });

  // Backlit Museum Showcase Pedestal for 6 ThermoKĐ Luxury Colorways ([9.0, 1.3])
  const sampleShelf = new THREE.Mesh(new THREE.BoxGeometry(5.0, 0.78, 0.88), LUX.obsidian);
  sampleShelf.position.set(9.0, 0.39, 1.3);
  f3.add(sampleShelf);

  const sampleTop = new THREE.Mesh(new THREE.BoxGeometry(5.08, 0.06, 0.94), LUX.marble);
  sampleTop.position.set(9.0, 0.81, 1.3);
  f3.add(sampleTop);

  const sampleGoldStrip = new THREE.Mesh(new THREE.BoxGeometry(5.04, 0.06, 0.92), LUX.goldGlow);
  sampleGoldStrip.position.set(9.0, 0.74, 1.3);
  f3.add(sampleGoldStrip);

  PRODUCT.colors.forEach((c, idx) => {
    const b = createThermoBottle(c, 0.88);
    b.position.set(7.0 + idx * 0.8, 0.84, 1.3);
    f3.add(b);
  });

  const designDesk = createWorkstation(2.5, 1.0, 2, '#ec4899', true);
  designDesk.position.set(5.2, 0, 6.2);
  f3.add(designDesk);

  // =========================================================
  // INTERIOR FINISHING TOUCHES (BOARDROOM LAPTOPS/MICS, COFFEE BAR, ART FRAMES & POTTED PLANTS!)
  // =========================================================
  // 1. Conference Laptops, Table Microphones & Centerpiece Floral Bowl on T3 Royal Meeting Table
  [-14.1, -12.7, -11.3, -9.9].forEach((lx) => {
    [4.78, 6.02].forEach((lz, side) => {
      const lapBase = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.02, 0.24), LUX.darkMetal);
      lapBase.position.set(lx, 0.8, lz);
      f3.add(lapBase);
      const lapScr = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.22, 0.02), LUX.obsidian);
      lapScr.position.set(lx, 0.9, lz + (side === 0 ? 0.11 : -0.11));
      lapScr.rotation.x = side === 0 ? -0.25 : 0.25;
      f3.add(lapScr);
    });
  });
  const flowerBowl = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.18, 0.16, 12), LUX.gold);
  flowerBowl.position.set(-12.0, 0.88, 5.4);
  f3.add(flowerBowl);
  const flowerTop = new THREE.Mesh(new THREE.DodecahedronGeometry(0.26, 0), LUX.mossLight);
  flowerTop.position.set(-12.0, 1.04, 5.4);
  f3.add(flowerTop);

  // 2. Executive Coffee & Espresso Refreshment Bar in T3 Hallway & T2 Lounge
  [
    { fg: floorGroups[2], x: -4.2, z: 9.8 },
    { fg: floorGroups[1], x: -18.2, z: -10.8 }
  ].forEach(({ fg, x, z }) => {
    const credenza = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.86, 0.65), LUX.walnut);
    credenza.position.set(x, 0.43, z);
    credenza.castShadow = true;
    fg.add(credenza);
    const cTop = new THREE.Mesh(new THREE.BoxGeometry(2.28, 0.06, 0.72), LUX.marble);
    cTop.position.set(x, 0.89, z);
    fg.add(cTop);
    const espresso = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.44, 0.36), LUX.obsidian);
    espresso.position.set(x - 0.52, 1.14, z);
    fg.add(espresso);
    const waterCooler = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.42, 10), LUX.glass);
    waterCooler.position.set(x + 0.6, 1.13, z);
    fg.add(waterCooler);
  });

  // 3. Designer Potted Indoor Fiddle-Leaf Plants in Marble-and-Brass Planters across T1, T2, T3
  function makeIndoorLuxuryPlant() {
    const p = new THREE.Group();
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.22, 0.48, 12), LUX.marble);
    pot.position.y = 0.24;
    p.add(pot);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.025, 6, 16), LUX.gold);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.48;
    p.add(rim);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.85, 6), LUX.walnut);
    stem.position.y = 0.82;
    p.add(stem);
    [
      [0, 1.32, 0, 0.34],
      [-0.2, 1.12, 0.14, 0.24],
      [0.2, 1.16, -0.12, 0.26]
    ].forEach(([lx, ly, lz, r], idx) => {
      const leaf = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), idx % 2 === 0 ? LUX.mossLight : LUX.mossDeep);
      leaf.position.set(lx, ly, lz);
      p.add(leaf);
    });
    return p;
  }
  [
    [0, -18.4, 9.8], [0, -1.6, 9.8], [0, -18.4, -10.8], [0, 18.4, -10.8],
    [1, -18.4, 9.8], [1, 18.4, 9.8], [1, 18.4, -10.8],
    [2, -18.4, -10.8], [2, -4.4, 1.2], [2, 18.4, -10.8], [2, 18.4, 9.8]
  ].forEach(([fl, px, pz]) => {
    const plant = makeIndoorLuxuryPlant();
    plant.position.set(px, 0, pz);
    floorGroups[fl].add(plant);
  });

  // 4. Framed Contemporary Wall Art Paintings in Executive & Lounge Zones
  const artColors = ['#0284c7', '#d97706', '#059669', '#7c3aed'];
  [
    [0, -14.0, -11.75, 0],
    [1, -12.0, -11.75, 1],
    [2, -12.0, -11.75, 2],
    [2, 5.2, 11.4, 3]
  ].forEach(([fl, ax, az, ci]) => {
    const frame = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.35, 0.08), LUX.gold);
    frame.position.set(ax, 1.75, az);
    floorGroups[fl].add(frame);
    const canvasArt = new THREE.Mesh(
      new THREE.BoxGeometry(2.18, 1.15, 0.1),
      new THREE.MeshStandardMaterial({ color: artColors[ci], roughness: 0.55 })
    );
    canvasArt.position.set(ax, 1.75, az);
    floorGroups[fl].add(canvasArt);
  });

  // =========================================================
  // VISUAL BATCH TRAYS
  // =========================================================
  const stageTrays = [];
  ROOMS.forEach((room) => {
    if (!room.stage || !room.trayPos) return;
    const fg = floorGroups[room.floor];
    const [tx, tz] = room.trayPos;
    const st = STAGES.find((s) => s.id === room.stage);

    const pad = new THREE.Mesh(
      new THREE.BoxGeometry(1.72, 0.08, 1.12),
      new THREE.MeshStandardMaterial({
        color: '#0f172a',
        emissive: st ? st.color : '#38bdf8',
        emissiveIntensity: 0.52
      })
    );
    pad.position.set(tx, 0.04, tz);
    fg.add(pad);

    const slots = [];
    for (let i = 0; i < 4; i++) {
      const box = new THREE.Mesh(
        new THREE.BoxGeometry(0.34, 0.3, 0.34),
        new THREE.MeshStandardMaterial({ color: PRODUCT.colors[i % PRODUCT.colors.length], roughness: 0.35 })
      );
      box.position.set(tx - 0.54 + i * 0.36, 0.24, tz);
      box.visible = false;
      box.castShadow = true;
      fg.add(box);
      slots.push(box);
    }
    stageTrays.push({ stageId: room.stage, slots });
  });

  scene.add(root);

  let lastCmdDraw = -1;
  let lastMeetState = '';
  let actingCommanderMode = false;
  let leaderSync = null;

  function isRoomBoosted(roomId) {
    return (roomActiveTimers.get(roomId) || 0) > 0;
  }

  return {
    setActingCommanderMode(active) {
      const next = Boolean(active);
      if (actingCommanderMode !== next) {
        actingCommanderMode = next;
        cmdCtrl.update(Math.max(0, lastCmdDraw), actingCommanderMode);
      }
    },
    syncLeadersState(state) {
      leaderSync = state;
      if (state && typeof state.dinhActingCommand === 'boolean' && actingCommanderMode !== state.dinhActingCommand) {
        actingCommanderMode = state.dinhActingCommand;
        cmdCtrl.update(Math.max(0, lastCmdDraw), actingCommanderMode);
      }
    },
    setRoomActive(roomId, duration = 13) {
      roomActiveTimers.set(roomId, duration);
    },
    clearRoomActive(roomId) {
      if (roomId) roomActiveTimers.delete(roomId);
      else roomActiveTimers.clear();
    },
    getRoomActiveRemaining(roomId) {
      return Math.max(0, roomActiveTimers.get(roomId) || 0);
    },
    updateMeetingScreen(active, attendeeCount) {
      const key = `${active}-${attendeeCount}`;
      if (key !== lastMeetState) {
        lastMeetState = key;
        meetScreenCtrl.draw(active, attendeeCount);
      }
    },
    update(t, dt = 0.016) {
      floorGroups.forEach((fg, idx) => {
        fg.visible = viewState.focusFloor !== 'all' && isFloorVisible(idx);
      });

      roomBeaconMeshes.forEach((ring, roomId) => {
        const rem = roomActiveTimers.get(roomId) || 0;
        if (rem > 0) {
          roomActiveTimers.set(roomId, Math.max(0, rem - dt));
          ring.visible = true;
          const pulse = 1 + Math.sin(t * 5) * 0.08;
          ring.scale.set(pulse, pulse, 1);
          ring.material.opacity = 0.45 + Math.sin(t * 6) * 0.28;
        } else {
          ring.visible = false;
        }
      });

      const lobbyBoost = isRoomBoosted('r-lobby');
      showcaseBeam.visible = lobbyBoost;
      heroBottle.rotation.y = t * (lobbyBoost ? 2.4 : 0.75);
      miniCarousel.rotation.y = -t * (lobbyBoost ? 1.5 : 0.42);
      showcaseHaloRing.rotation.x = Math.PI / 2 + Math.sin(t * 1.4) * 0.28;
      showcaseHaloRing.rotation.y = t * 0.9;

      const rndBoost = isRoomBoosted('r-rnd');
      holoBeam.visible = rndBoost;
      holoBottle.rotation.y = -t * (rndBoost ? 3.2 : 1.1);
      holoRing.rotation.z = t * (rndBoost ? 2.2 : 0.6);
      holoGoldGyro.rotation.x = t * 1.25;
      holoGoldGyro.rotation.y = -t * 0.95;

      const whBoost = isRoomBoosted('r-warehouse');
      const armSpeed = whBoost ? 4.2 : 1.8;
      robotArm.turret.rotation.y = Math.sin(t * armSpeed) * 0.85;
      robotArm.lowerArm.rotation.z = 0.32 + Math.sin(t * armSpeed * 1.3) * 0.22;
      robotArm.upperArm.rotation.z = 0.92 + Math.cos(t * armSpeed * 1.3) * 0.25;

      const beltSpeed = whBoost ? 0.36 : 0.16;
      conveyorParcels.forEach((p) => {
        const u = (t * beltSpeed + p.offset) % 1;
        p.mesh.position.x = 12.4 + u * 10.0;
      });

      const qcBoost = isRoomBoosted('r-qc');
      qcScannerMat.emissiveIntensity = (qcBoost ? 1.8 : 0.85) + Math.sin(t * (qcBoost ? 10 : 4)) * 0.45;
      qcLaserBeam.visible = true;
      qcLaserBeam.material.opacity = qcBoost ? 0.45 + Math.sin(t * 14) * 0.2 : 0.16;

      const dataBoost = isRoomBoosted('r-data');
      serverLeds.forEach((mat, idx) => {
        mat.emissiveIntensity = (dataBoost ? 1.65 : 0.75) + Math.sin(t * (dataBoost ? 12 : 5) + idx * 1.7) * 0.55;
      });
      socHoloGlobe.rotation.y = t * (dataBoost ? 2.8 : 0.9);
      socHoloGlobe.position.y = 1.72 + Math.sin(t * 2.2) * 0.08;

      const studioBoost = isRoomBoosted('r-studio');
      ringLightMat.emissiveIntensity = studioBoost ? 2.4 + Math.sin(t * 8) * 0.4 : 1.5;

      const designBoost = isRoomBoosted('r-design');
      printerGlows.forEach((g, idx) => {
        g.position.x = 15.6 + Math.sin(t * (designBoost ? 9 : 3) + idx) * 0.22;
        g.position.z = 2.5 + idx * 3.0 + Math.cos(t * (designBoost ? 9 : 3) + idx) * 0.22;
      });

      if (leaderSync && leaderChars.length >= 2) {
        const kienChar = leaderChars[0];
        const kienRing = leaderRings[0];
        const kienHit = leaderHits[0];
        const inOffice = Boolean(leaderSync.kienInOffice);

        kienChar.visible = inOffice;
        kienRing.visible = inOffice;
        kienHit.visible = inOffice;
        kienAwayRing.visible = !inOffice;

        if (inOffice) {
          const prevX = kienChar.position.x;
          const prevZ = kienChar.position.z;
          kienChar.position.set(leaderSync.kienLocalX, 0, leaderSync.kienLocalZ);
          kienRing.position.set(leaderSync.kienLocalX, 0.03, leaderSync.kienLocalZ);
          kienHit.position.set(leaderSync.kienLocalX, 1.1, leaderSync.kienLocalZ);

          if (leaderSync.kienWalking) {
            const dx = leaderSync.kienLocalX - prevX;
            const dz = leaderSync.kienLocalZ - prevZ;
            if (Math.hypot(dx, dz) > 0.002) {
              kienChar.rotation.y = Math.atan2(dx, dz);
            }
            const stride = Math.sin(t * 9.0) * 0.52;
            if (kienChar.userData.legs) {
              kienChar.userData.legs[0].rotation.x = stride;
              kienChar.userData.legs[1].rotation.x = -stride;
            }
            if (kienChar.userData.arms) {
              kienChar.userData.arms[0].rotation.x = -stride * 0.65;
              kienChar.userData.arms[1].rotation.x = stride * 0.65;
            }
          } else {
            if (kienChar.userData.legs) {
              kienChar.userData.legs[0].rotation.x = 0;
              kienChar.userData.legs[1].rotation.x = 0;
            }
            kienChar.rotation.y = 0.18 + Math.sin(t * 0.85) * 0.2;
            if (kienChar.userData.arms && kienChar.userData.arms[1]) {
              kienChar.userData.arms[1].rotation.x = -0.35 + Math.sin(t * 2.2) * 0.22;
            }
          }
        }

        // COO Phan Bá Định: steps smoothly to the central command podium [-11.5, -9.6] when commanding HQ solo!
        const dinhChar = leaderChars[1];
        const dinhRing = leaderRings[1];
        const dinhHit = leaderHits[1];
        const targetDinhX = actingCommanderMode ? -11.5 : LEADERS[1].local[0];
        const targetDinhZ = actingCommanderMode ? -9.6 : LEADERS[1].local[1];
        const lerpK = Math.min(1, dt * 4.5);

        dinhChar.position.x = THREE.MathUtils.lerp(dinhChar.position.x, targetDinhX, lerpK);
        dinhChar.position.z = THREE.MathUtils.lerp(dinhChar.position.z, targetDinhZ, lerpK);
        dinhRing.position.set(dinhChar.position.x, 0.03, dinhChar.position.z);
        dinhHit.position.set(dinhChar.position.x, 1.1, dinhChar.position.z);

        dinhCommandHalo.visible = actingCommanderMode;
        if (actingCommanderMode) {
          dinhCommandHalo.position.set(dinhChar.position.x, 0.034, dinhChar.position.z);
          const pulse = 1 + Math.sin(t * 4.5) * 0.1;
          dinhCommandHalo.scale.set(pulse, pulse, 1);
          dinhCommandHalo.material.opacity = 0.55 + Math.sin(t * 5) * 0.28;
          dinhChar.rotation.y = Math.sin(t * 1.35) * 0.32;
          if (dinhChar.userData.arms) {
            dinhChar.userData.arms[0].rotation.x = -0.52 + Math.sin(t * 3.2) * 0.26;
            dinhChar.userData.arms[1].rotation.x = -0.68 + Math.cos(t * 3.6) * 0.3;
          }
        } else {
          dinhChar.rotation.y = -0.18 + Math.sin(t * 0.85 + 1) * 0.2;
          if (dinhChar.userData.arms) {
            dinhChar.userData.arms[0].rotation.x = 0;
            if (dinhChar.userData.arms[1]) {
              dinhChar.userData.arms[1].rotation.x = -0.35 + Math.sin(t * 2.2 + 1) * 0.22;
            }
          }
        }
      } else {
        leaderChars.forEach((lc, idx) => {
          lc.rotation.y = (idx === 0 ? 0.18 : -0.18) + Math.sin(t * 0.85 + idx) * 0.2;
          if (lc.userData.arms && lc.userData.arms[1]) {
            lc.userData.arms[1].rotation.x = -0.35 + Math.sin(t * 2.2 + idx) * 0.22;
          }
        });
      }

      if (streamer.userData.arms) {
        streamer.userData.arms[0].rotation.x = -0.45 + Math.sin(t * (studioBoost ? 6 : 3.4)) * 0.28;
        streamer.userData.arms[1].rotation.x = -0.45 + Math.cos(t * (studioBoost ? 6 : 3.4)) * 0.28;
      }

      if (pipeline) {
        stageTrays.forEach(({ stageId, slots }) => {
          const st = pipeline.getStage(stageId);
          const count = st ? st.batches.length : 0;
          slots.forEach((slot, i) => {
            slot.visible = i < count;
            if (slot.visible && st.batches[i]) {
              slot.material.color.set(st.batches[i].color);
            }
          });
        });
      }

      if (viewState.focusFloor === 'all' || viewState.focusFloor === 2) {
        if (t - lastCmdDraw > 0.55) {
          cmdCtrl.update(t, actingCommanderMode);
          lastCmdDraw = t;
        }
      }
    }
  };
}
