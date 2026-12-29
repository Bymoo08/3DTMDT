import * as THREE from 'three';
import { BUILDING, DOORS, ELEVATOR, FLOORS, WALLS, floorY, roomCenter } from '../data/building.js?v=30';
import { ZONES } from '../data/officeData.js?v=30';
import { isFloorVisible, viewState } from '../sim/viewState.js?v=30';
import {
  createCedarWoodSlatTexture,
  createCharcoalSlateStoneTexture,
  createEuroVillaWindowTexture,
  createMahoganyWoodSlatTexture,
  createPolishedConcreteTexture,
  createSolidHqWindowTexture,
  createTravertineStoneTexture,
  createWarmLimestoneTexture,
  createWarmOakTexture
} from './textures.js?v=30';
import { createDetailedCityVehicle, createDetailedPalmTree } from './urbanAssets.js?v=30';

function createMarbleTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#fbfaf8';
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 18; i++) {
    ctx.beginPath();
    ctx.strokeStyle = i % 3 === 0 ? 'rgba(217, 159, 56, 0.22)' : 'rgba(148, 163, 184, 0.24)';
    ctx.lineWidth = i % 3 === 0 ? 1.8 : 2.6;
    let x = (i * 73) % 512;
    let y = 0;
    ctx.moveTo(x, y);
    while (y < 512) {
      y += 42;
      x += Math.sin(y * 0.03 + i) * 26;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(212, 175, 55, 0.22)';
  ctx.lineWidth = 2;
  for (let g = 0; g <= 512; g += 128) {
    ctx.beginPath();
    ctx.moveTo(g, 0);
    ctx.lineTo(g, 512);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, g);
    ctx.lineTo(512, g);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 4);
  tex.anisotropy = 8;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createClockFaceTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#09152b';
  ctx.beginPath();
  ctx.arc(128, 128, 122, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#d4a853';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(128, 128, 116, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = '#fde68a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(128, 128, 98, 0, Math.PI * 2);
  ctx.stroke();

  // 12 Golden Roman Hour Marks
  ctx.fillStyle = '#fde68a';
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    const x1 = 128 + Math.cos(a) * 86;
    const y1 = 128 + Math.sin(a) * 86;
    ctx.beginPath();
    ctx.arc(x1, y1, i % 3 === 0 ? 6 : 3.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Clock Hands (10:10 iconic watchmaker pose)
  ctx.strokeStyle = '#fde047';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(128, 128);
  ctx.lineTo(84, 92);
  ctx.stroke();

  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(128, 128);
  ctx.lineTo(182, 86);
  ctx.stroke();

  ctx.fillStyle = '#f59e0b';
  ctx.beginPath();
  ctx.arc(128, 128, 9, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = 8;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createPalazzoFriezeTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 160;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 1024, 160);
  grad.addColorStop(0, '#11161f');
  grad.addColorStop(0.5, '#1f2937');
  grad.addColorStop(1, '#11161f');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 160);

  ctx.strokeStyle = '#f8fafc';
  ctx.lineWidth = 6;
  ctx.strokeRect(8, 8, 1008, 144);

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 48px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('CÔNG TY TMĐT KIÊN ĐỊNH', 512, 74);

  ctx.fillStyle = '#fde68a';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText('TRUNG TÂM ĐIỀU HÀNH THƯƠNG MẠI ĐIỆN TỬ & XUẤT KHẨU QUỐC TẾ', 512, 124);

  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 8;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createPedimentCrestTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 112;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#1b140e';
  ctx.fillRect(0, 0, 512, 112);
  ctx.strokeStyle = '#d4a853';
  ctx.lineWidth = 6;
  ctx.strokeRect(5, 5, 502, 102);
  ctx.fillStyle = '#fde68a';
  ctx.font = 'bold 34px serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('♛  CÔNG TY TMĐT KIÊN ĐỊNH  ♛', 256, 58);
  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 8;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createHelipadTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#1a2232';
  ctx.fillRect(0, 0, 512, 512);

  ctx.strokeStyle = '#d4a853';
  ctx.lineWidth = 18;
  ctx.beginPath();
  ctx.arc(256, 256, 218, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 8;
  ctx.setLineDash([26, 16]);
  ctx.beginPath();
  ctx.arc(256, 256, 182, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = '#fde68a';
  ctx.font = 'bold 200px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('H', 256, 266);

  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 8;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createFloorPlaqueTexture(code, color) {
  const c = document.createElement('canvas');
  c.width = 192;
  c.height = 112;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#071124';
  ctx.fillRect(0, 0, 192, 112);
  ctx.strokeStyle = '#d4a853';
  ctx.lineWidth = 5;
  ctx.strokeRect(5, 5, 182, 102);
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.strokeRect(12, 12, 168, 88);
  ctx.fillStyle = '#fde047';
  ctx.font = 'bold 50px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(code, 96, 58);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function roomFloorMaterial(style, concreteTex, oakTex, marbleTex) {
  switch (style) {
    case 'oak':
      return new THREE.MeshStandardMaterial({ map: oakTex, roughness: 0.34, metalness: 0.06 });
    case 'dark':
      return new THREE.MeshStandardMaterial({ color: '#141225', roughness: 0.36, metalness: 0.12 });
    case 'carpet-blue':
      return new THREE.MeshStandardMaterial({ color: '#e0f2fe', roughness: 0.68 });
    case 'carpet-green':
      return new THREE.MeshStandardMaterial({ color: '#dcfce7', roughness: 0.68 });
    case 'carpet-gray':
      return new THREE.MeshStandardMaterial({ color: '#f1f5f9', roughness: 0.64 });
    case 'epoxy':
      return new THREE.MeshStandardMaterial({ color: '#e0f7fa', roughness: 0.18, metalness: 0.14 });
    case 'tile':
      return new THREE.MeshStandardMaterial({ map: marbleTex, roughness: 0.14, metalness: 0.12 });
    default:
      return new THREE.MeshStandardMaterial({ map: concreteTex, roughness: 0.3 });
  }
}

export function buildArchitecture(scene, interactables) {
  const root = new THREE.Group();
  const concreteTex = createPolishedConcreteTexture();
  const oakTex = createWarmOakTexture();
  const marbleTex = createMarbleTexture();
  const travertineTex = createTravertineStoneTexture();
  const charcoalSlateTex = createCharcoalSlateStoneTexture();
  const cedarSlatTex = createCedarWoodSlatTexture();
  const euroWindowTex = createEuroVillaWindowTexture();
  const hqWindowTex = createSolidHqWindowTexture();

  // Refined, matte, non-glaring European architectural materials!
  const MATS = {
    travertine: new THREE.MeshStandardMaterial({ map: travertineTex, color: '#d8cfc0', roughness: 0.58, metalness: 0.04 }),
    whiteConcrete: new THREE.MeshStandardMaterial({ color: '#d8d0c2', roughness: 0.56, metalness: 0.04 }),
    sandLimestone: new THREE.MeshStandardMaterial({ color: '#c8beac', roughness: 0.62, metalness: 0.05 }),
    charcoalSlate: new THREE.MeshStandardMaterial({ map: charcoalSlateTex, color: '#6b727a', roughness: 0.66, metalness: 0.14 }),
    roofSlate: new THREE.MeshStandardMaterial({ color: '#46505c', roughness: 0.48, metalness: 0.34 }),
    warmLimestone: new THREE.MeshStandardMaterial({ map: createWarmLimestoneTexture(), color: '#bdb4a4', roughness: 0.62, metalness: 0.06 }),
    mahoganySlats: new THREE.MeshStandardMaterial({ map: createMahoganyWoodSlatTexture(), color: '#b58a6c', roughness: 0.56, metalness: 0.06 }),
    cedarWood: new THREE.MeshStandardMaterial({ map: cedarSlatTex, color: '#b88c68', roughness: 0.58, metalness: 0.06 }),
    matteBlack: new THREE.MeshStandardMaterial({ color: '#2b313a', roughness: 0.42, metalness: 0.58 }),
    creamLimestone: new THREE.MeshStandardMaterial({ color: '#d4cab8', roughness: 0.54, metalness: 0.05 }),
    darkGranite: new THREE.MeshStandardMaterial({ color: '#2c323b', roughness: 0.44, metalness: 0.32 }),
    bronze: new THREE.MeshStandardMaterial({ color: '#5a4636', roughness: 0.38, metalness: 0.66 }),
    royalBrass: new THREE.MeshStandardMaterial({
      color: '#b8985e',
      roughness: 0.32,
      metalness: 0.72,
      emissive: '#6e4a18',
      emissiveIntensity: 0.08
    }),
    solidWindow: new THREE.MeshStandardMaterial({
      map: euroWindowTex,
      color: '#9db4c4',
      roughness: 0.16,
      metalness: 0.48,
      emissiveMap: euroWindowTex,
      emissive: '#d6b48c',
      emissiveIntensity: 0.16
    }),
    rotundaGlass: new THREE.MeshStandardMaterial({
      color: '#4e6f85',
      roughness: 0.14,
      metalness: 0.55,
      emissive: '#876d4d',
      emissiveIntensity: 0.15
    }),
    balconyGlass: new THREE.MeshStandardMaterial({
      color: '#7c96a8',
      transparent: true,
      opacity: 0.34,
      roughness: 0.1,
      metalness: 0.35,
      depthWrite: false
    }),
    warmSconce: new THREE.MeshStandardMaterial({
      color: '#f5dfa8',
      emissive: '#d99a36',
      emissiveIntensity: 0.85,
      roughness: 0.28
    }),
    ivoryWall: new THREE.MeshStandardMaterial({ color: '#dfd7ca', roughness: 0.52 }),
    walnut: new THREE.MeshStandardMaterial({ color: '#5c3a21', roughness: 0.52 }),
    crimsonCarpet: new THREE.MeshStandardMaterial({ color: '#8c2828', roughness: 0.76 }),
    carrara: new THREE.MeshStandardMaterial({ map: marbleTex, color: '#dcd6cc', roughness: 0.38, metalness: 0.06 }),
    leafDark: new THREE.MeshStandardMaterial({ color: '#2d5a35', roughness: 0.76 }),
    leafBright: new THREE.MeshStandardMaterial({ color: '#457a44', roughness: 0.74 }),
    soil: new THREE.MeshStandardMaterial({ color: '#3f2a1d', roughness: 0.92 })
  };

  function createStoneUrnPlanter(scale = 1) {
    const g = new THREE.Group();
    const ped = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.42, 0.66), MATS.travertine);
    ped.position.y = 0.21;
    g.add(ped);
    const urn = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.22, 0.44, 12), MATS.creamLimestone);
    urn.position.y = 0.62;
    g.add(urn);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.045, 8, 16), MATS.royalBrass);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.84;
    g.add(rim);
    const topiary = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 10), MATS.leafDark);
    topiary.position.y = 1.18;
    topiary.castShadow = true;
    g.add(topiary);
    const crown = new THREE.Mesh(new THREE.SphereGeometry(0.26, 10, 8), MATS.leafBright);
    crown.position.y = 1.66;
    g.add(crown);
    g.scale.setScalar(scale);
    return g;
  }

  function createIndoorPlanter(w = 1.6, d = 0.6) {
    const g = new THREE.Group();
    const pot = new THREE.Mesh(new THREE.BoxGeometry(w, 0.5, d), MATS.creamLimestone);
    pot.position.y = 0.25;
    g.add(pot);
    const band = new THREE.Mesh(new THREE.BoxGeometry(w + 0.05, 0.055, d + 0.05), MATS.royalBrass);
    band.position.y = 0.5;
    g.add(band);
    const soil = new THREE.Mesh(new THREE.BoxGeometry(w - 0.1, 0.05, d - 0.1), MATS.soil);
    soil.position.y = 0.51;
    g.add(soil);
    const count = Math.max(3, Math.floor(w * 2.5));
    for (let i = 0; i < count; i++) {
      const x = -w / 2 + 0.26 + (i / (count - 1 || 1)) * (w - 0.52);
      const bush = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.26 + (i % 2) * 0.07, 0),
        i % 2 === 0 ? MATS.leafBright : MATS.leafDark
      );
      bush.position.set(x, 0.78 + (i % 2) * 0.08, 0);
      g.add(bush);
    }
    return g;
  }

  function createInteriorWall(seg, accentColor) {
    const group = new THREE.Group();
    const dx = seg.x2 - seg.x1;
    const dz = seg.z2 - seg.z1;
    const len = Math.hypot(dx, dz);
    const angle = Math.atan2(dx, dz);
    const isCut = seg.type === 'cut';

    // When viewing single floors (T1/T2/T3), perimeter walls remain solid stone wainscoting;
    // when viewing "Toàn tòa" ('all'), the grand enclosed exteriorShellGroup completely wraps the building!
    const h = isCut ? 1.15 : seg.h;
    const wall = new THREE.Mesh(
      new THREE.BoxGeometry(seg.thickness, h, len),
      isCut ? MATS.travertine : MATS.ivoryWall
    );
    wall.position.y = h / 2;
    wall.castShadow = true;
    wall.receiveShadow = true;
    group.add(wall);

    const base = new THREE.Mesh(new THREE.BoxGeometry(seg.thickness + 0.04, 0.12, len), MATS.darkGranite);
    base.position.y = 0.06;
    group.add(base);

    if (!isCut && h >= 2.2 && len >= 2.0) {
      const wainscot = new THREE.Mesh(new THREE.BoxGeometry(seg.thickness + 0.02, 0.7, len - 0.14), MATS.walnut);
      wainscot.position.y = 0.48;
      group.add(wainscot);
      const rail = new THREE.Mesh(new THREE.BoxGeometry(seg.thickness + 0.04, 0.045, len - 0.12), MATS.royalBrass);
      rail.position.y = 0.85;
      group.add(rail);
    }

    const cap = new THREE.Mesh(
      new THREE.BoxGeometry(seg.thickness + 0.06, 0.08, len + 0.03),
      isCut ? MATS.royalBrass : MATS.darkGranite
    );
    cap.position.y = h + 0.04;
    group.add(cap);

    if (h >= 2.0 && len >= 1.8) {
      const led = new THREE.Mesh(
        new THREE.BoxGeometry(seg.thickness + 0.035, 0.04, len - 0.16),
        new THREE.MeshStandardMaterial({ color: accentColor, emissive: accentColor, emissiveIntensity: 0.72 })
      );
      led.position.y = h - 0.12;
      group.add(led);
    }

    group.position.set((seg.x1 + seg.x2) / 2, 0, (seg.z1 + seg.z2) / 2);
    group.rotation.y = angle;
    return group;
  }

  function createDoorThreshold(d, accentColor) {
    const dx = d.x2 - d.x1;
    const dz = d.z2 - d.z1;
    const len = Math.hypot(dx, dz);
    const angle = Math.atan2(dx, dz);
    const g = new THREE.Group();

    const strip = new THREE.Mesh(
      new THREE.BoxGeometry(0.34, 0.024, len),
      new THREE.MeshStandardMaterial({ color: '#fef3c7', emissive: accentColor, emissiveIntensity: 0.45 })
    );
    strip.position.y = 0.015;
    g.add(strip);

    [-len / 2 + 0.06, len / 2 - 0.06].forEach((zOff) => {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.3, d.h * 0.92, 0.12), MATS.darkGranite);
      post.position.set(0, d.h * 0.46, zOff);
      g.add(post);
    });

    const lintel = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.15, len + 0.08), MATS.royalBrass);
    lintel.position.set(0, d.h * 0.92, 0);
    g.add(lintel);

    g.position.set((d.x1 + d.x2) / 2, 0, (d.z1 + d.z2) / 2);
    g.rotation.y = angle;
    return g;
  }

  function createSlabWithElevatorCutout(mat, thickness = 0.34) {
    const g = new THREE.Group();
    const { minX, maxX, minZ, maxZ } = BUILDING;
    const { x1, z1, x2, z2 } = ELEVATOR.core;

    const frontD = maxZ - z2;
    const front = new THREE.Mesh(new THREE.BoxGeometry(maxX - minX + 0.3, thickness, frontD + 0.15), mat);
    front.position.set(0, -thickness / 2, (z2 + maxZ) / 2 + 0.075);
    front.receiveShadow = true;
    g.add(front);

    const backD = z2 - z1;
    const leftW = x1 - minX;
    const left = new THREE.Mesh(new THREE.BoxGeometry(leftW + 0.15, thickness, backD), mat);
    left.position.set((minX + x1) / 2 - 0.075, -thickness / 2, (z1 + z2) / 2);
    left.receiveShadow = true;
    g.add(left);

    const rightW = maxX - x2;
    const right = new THREE.Mesh(new THREE.BoxGeometry(rightW + 0.15, thickness, backD), mat);
    right.position.set((x2 + maxX) / 2 + 0.075, -thickness / 2, (z1 + z2) / 2);
    right.receiveShadow = true;
    g.add(right);

    return g;
  }

  const animatedNodes = [];

  // =========================================================================
  // PART 1: INTERIOR FLOOR GROUPS (VISIBLE IN T1 / T2 / T3 FLOOR-INSPECT MODE)
  // =========================================================================
  const floorGroups = FLOORS.map((fl) => {
    const fg = new THREE.Group();
    fg.position.y = floorY(fl.index);

    if (fl.index === 0) {
      // Stepped Dark Granite & Travertine Stone Base Plinth (sits cleanly above Plaza Y = -0.17)
      const granitePlinth = new THREE.Mesh(new THREE.BoxGeometry(43.2, 0.24, 27.2), MATS.darkGranite);
      granitePlinth.position.set(0, -0.26, 0.1);
      granitePlinth.receiveShadow = true;
      fg.add(granitePlinth);

      const travertinePlinth = new THREE.Mesh(new THREE.BoxGeometry(42.0, 0.18, 26.0), MATS.travertine);
      travertinePlinth.position.set(0, -0.07, 0.05);
      travertinePlinth.receiveShadow = true;
      fg.add(travertinePlinth);
    } else {
      fg.add(createSlabWithElevatorCutout(MATS.carrara, 0.34));
    }

    // Room floor finishes (distinct non-overlapping Y = 0.018 above slab top Y = 0.0)
    ZONES.filter((z) => z.floor === fl.index).forEach((zone) => {
      const [x1, z1, x2, z2] = zone.rect;
      const w = x2 - x1;
      const d = z2 - z1;
      const [cx, cz] = roomCenter(zone);

      const floorPatch = new THREE.Mesh(
        new THREE.PlaneGeometry(w - 0.14, d - 0.14),
        roomFloorMaterial(zone.floorStyle, concreteTex, oakTex, marbleTex)
      );
      floorPatch.rotation.x = -Math.PI / 2;
      floorPatch.position.set(cx, 0.018, cz);
      floorPatch.receiveShadow = true;
      fg.add(floorPatch);

      const pad = new THREE.Mesh(
        new THREE.PlaneGeometry(w - 0.36, d - 0.36),
        new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
      );
      pad.rotation.x = -Math.PI / 2;
      pad.position.set(cx, 0.038, cz);
      pad.userData = { type: 'zone', data: zone };
      fg.add(pad);
      interactables.push(pad);
    });

    // Corridor marble runner (Y = 0.016, strictly inside Z = -3.85..-1.55 so it never touches room patches!)
    const runner = new THREE.Mesh(new THREE.PlaneGeometry(39.4, 2.24), MATS.carrara);
    runner.rotation.x = -Math.PI / 2;
    runner.position.set(0, 0.016, -2.7);
    runner.receiveShadow = true;
    fg.add(runner);

    [-1.66, -3.74].forEach((bz) => {
      const brassLine = new THREE.Mesh(new THREE.PlaneGeometry(39.2, 0.075), MATS.royalBrass);
      brassLine.rotation.x = -Math.PI / 2;
      brassLine.position.set(0, 0.022, bz);
      fg.add(brassLine);
    });

    [-14, -7, 0, 7, 14].forEach((mx) => {
      const outerMed = new THREE.Mesh(new THREE.RingGeometry(0.45, 0.55, 24), MATS.royalBrass);
      outerMed.rotation.x = -Math.PI / 2;
      outerMed.position.set(mx, 0.024, -2.7);
      fg.add(outerMed);
    });

    const elevLobbyMat = new THREE.Mesh(new THREE.PlaneGeometry(5.0, 4.1), MATS.darkGranite);
    elevLobbyMat.rotation.x = -Math.PI / 2;
    elevLobbyMat.position.set(0, 0.023, -6.15);
    fg.add(elevLobbyMat);

    [-1.3, 1.3].forEach((cx, cIdx) => {
      const padGlow = new THREE.Mesh(
        new THREE.RingGeometry(0.45, 0.55, 24),
        new THREE.MeshBasicMaterial({
          color: cIdx === 0 ? '#22d3ee' : '#f5d076',
          side: THREE.DoubleSide
        })
      );
      padGlow.rotation.x = -Math.PI / 2;
      padGlow.position.set(cx, 0.029, -6.2);
      fg.add(padGlow);
    });

    const plaque = new THREE.Mesh(
      new THREE.PlaneGeometry(0.92, 0.56),
      new THREE.MeshBasicMaterial({ map: createFloorPlaqueTexture(fl.code, fl.color) })
    );
    plaque.position.set(-2.44, 1.88, -6.2);
    plaque.rotation.y = Math.PI / 2;
    fg.add(plaque);

    WALLS[fl.index].forEach((seg) => fg.add(createInteriorWall(seg, fl.color)));
    DOORS[fl.index].forEach((d) => fg.add(createDoorThreshold(d, fl.color)));

    root.add(fg);
    return fg;
  });

  [
    [0, -18.2, 1.5, 1.8, 0.55],
    [0, -4.5, 10.8, 2.2, 0.55],
    [1, -4.8, 10.6, 1.8, 0.55],
    [1, 4.8, 10.6, 1.8, 0.55],
    [2, -18.2, 10.6, 1.8, 0.55],
    [2, 18.2, 10.6, 1.8, 0.55]
  ].forEach(([fl, x, z, w, d]) => {
    const p = createIndoorPlanter(w, d);
    p.position.set(x, 0, z);
    floorGroups[fl].add(p);
  });

  // =========================================================================
  // PART 2: STEPPED CURVED-TERRACE MODERN EUROPEAN VILLA HQ (NO DOME! CLEAN STACKED TERRACES!)
  // - Sweeping Rounded-Corner 3-Tier Stepped Volumes (T1 -> T2 -> T3 step inward organically!)
  // - Central 3-Story Curved Panoramic Glass & Champagne-Bronze Atrium (Flat Roofline, ZERO Dome!)
  // - Vertical Walnut-Cedar Sun-Shading Louvers, Wrap-Around Planted Sky-Terrace Hedges & Curved Portico
  // - Calm Matte Warm Limestone, Sand-Cream, Walnut Timber & Slate-Blue Glass (ZERO white glare!)
  // =========================================================================
  const exteriorShellGroup = new THREE.Group();
  root.add(exteriorShellGroup);

  const totalH = floorY(3); // 16.5m main 3-story height

  // Helper: Extruded Rounded-Corner Architectural Volume
  function makeRoundedVolumeGeo(w, d, radius, height) {
    const hw = w / 2;
    const hd = d / 2;
    const r = Math.min(radius, hw - 0.5, hd - 0.5);
    const shape = new THREE.Shape();
    shape.moveTo(-hw + r, -hd);
    shape.lineTo(hw - r, -hd);
    shape.quadraticCurveTo(hw, -hd, hw, -hd + r);
    shape.lineTo(hw, hd - r);
    shape.quadraticCurveTo(hw, hd, hw - r, hd);
    shape.lineTo(-hw + r, hd);
    shape.quadraticCurveTo(-hw, hd, -hw, hd - r);
    shape.lineTo(-hw, -hd + r);
    shape.quadraticCurveTo(-hw, -hd, -hw + r, -hd);
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: height,
      bevelEnabled: false,
      curveSegments: 14
    });
    geo.rotateX(-Math.PI / 2);
    return geo;
  }

  // Helper: Sculpted Modern European Panoramic Window Bay
  function addModernWindow({ x, y, z, rotY = 0, w = 6.4, h = 3.8, panes = 3 }) {
    const win = new THREE.Group();
    win.position.set(x, y, z);
    win.rotation.y = rotY;

    const surround = new THREE.Mesh(new THREE.BoxGeometry(w + 0.55, h + 0.45, 0.24), MATS.sandLimestone);
    win.add(surround);

    const frame = new THREE.Mesh(new THREE.BoxGeometry(w + 0.18, h + 0.18, 0.26), MATS.matteBlack);
    frame.position.z = 0.04;
    win.add(frame);

    const glass = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.08), MATS.solidWindow);
    glass.position.z = 0.13;
    win.add(glass);

    for (let i = 1; i < panes; i++) {
      const mx = -w / 2 + (i / panes) * w;
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.11, h, 0.14), MATS.bronze);
      bar.position.set(mx, 0, 0.15);
      win.add(bar);
    }

    exteriorShellGroup.add(win);
  }

  // ----------------- 1. STEPPED ROUNDED-CORNER 3-TIER STACKED PAVILION CORE -----------------
  // Tier 1 (Ground Floor Y=0..5.5): Broad Warm Limestone Podium with Generous 5.2m Curved Corners
  const tier1Body = new THREE.Mesh(makeRoundedVolumeGeo(42.2, 25.8, 5.2, 5.42), MATS.warmLimestone);
  tier1Body.position.set(0, 0, 0);
  tier1Body.castShadow = true;
  tier1Body.receiveShadow = true;
  exteriorShellGroup.add(tier1Body);

  // Sweeping Curved Tier-1 Terrace Slab & Walnut Timber Soffit (Y=5.42..5.95)
  const slab1Soffit = new THREE.Mesh(makeRoundedVolumeGeo(44.2, 27.8, 6.0, 0.14), MATS.mahoganySlats);
  slab1Soffit.position.set(0, 5.32, 0.35);
  exteriorShellGroup.add(slab1Soffit);
  const slab1 = new THREE.Mesh(makeRoundedVolumeGeo(44.8, 28.4, 6.2, 0.52), MATS.whiteConcrete);
  slab1.position.set(0, 5.46, 0.35);
  slab1.castShadow = true;
  slab1.receiveShadow = true;
  exteriorShellGroup.add(slab1);

  // Tier 2 (Second Floor Y=5.95..11.0): Stepped Inward & Sculpted Curved Volume
  const tier2Body = new THREE.Mesh(makeRoundedVolumeGeo(38.6, 23.2, 5.8, 5.05), MATS.sandLimestone);
  tier2Body.position.set(0, 5.96, -0.35);
  tier2Body.castShadow = true;
  tier2Body.receiveShadow = true;
  exteriorShellGroup.add(tier2Body);

  // Sweeping Curved Tier-2 Terrace Ribbon Slab & Walnut Soffit (Y=11.0..11.52)
  const slab2Soffit = new THREE.Mesh(makeRoundedVolumeGeo(41.4, 25.8, 6.4, 0.14), MATS.mahoganySlats);
  slab2Soffit.position.set(0, 10.9, 0.1);
  exteriorShellGroup.add(slab2Soffit);
  const slab2 = new THREE.Mesh(makeRoundedVolumeGeo(42.0, 26.4, 6.6, 0.52), MATS.whiteConcrete);
  slab2.position.set(0, 11.04, 0.1);
  slab2.castShadow = true;
  exteriorShellGroup.add(slab2);

  // Tier 3 (Third Floor Y=11.55..16.5): Stepped Inward Again into Sculpted Penthouse Terrace Tier!
  const tier3Body = new THREE.Mesh(makeRoundedVolumeGeo(35.4, 22.0, 6.0, 4.95), MATS.whiteConcrete);
  tier3Body.position.set(0, 11.54, -0.45);
  tier3Body.castShadow = true;
  exteriorShellGroup.add(tier3Body);

  // Sweeping Curved Upper Crown Cornice Band (Y=16.35..16.82)
  const slab3Soffit = new THREE.Mesh(makeRoundedVolumeGeo(38.0, 24.4, 6.6, 0.14), MATS.mahoganySlats);
  slab3Soffit.position.set(0, 16.25, -0.35);
  exteriorShellGroup.add(slab3Soffit);
  const slab3 = new THREE.Mesh(makeRoundedVolumeGeo(38.8, 25.2, 6.8, 0.44), MATS.sandLimestone);
  slab3.position.set(0, 16.39, -0.35);
  slab3.castShadow = true;
  exteriorShellGroup.add(slab3);

  // Armored Freight Conveyor Portal on East Facade (X = 21.1, Z = 5.0)
  const freightPortalFrame = new THREE.Mesh(new THREE.BoxGeometry(0.28, 2.45, 2.35), MATS.matteBlack);
  freightPortalFrame.position.set(21.1, 1.22, 5.0);
  exteriorShellGroup.add(freightPortalFrame);

  // ----------------- 2. CENTRAL 3-STORY CURVED GLASS ATRIUM BAY (FLAT MODERN CROWN — ZERO DOME!) -----------------
  const atriumGroup = new THREE.Group();
  atriumGroup.position.set(0, 0, 10.6);
  exteriorShellGroup.add(atriumGroup);

  const atriumCore = new THREE.Mesh(
    new THREE.CylinderGeometry(6.8, 7.1, 16.45, 28, 1, false, -Math.PI * 0.52, Math.PI * 1.04),
    MATS.rotundaGlass
  );
  atriumCore.position.y = 8.22;
  atriumCore.castShadow = true;
  atriumGroup.add(atriumCore);

  // 11 Vertical Sculpted Champagne-Bronze Ribs fanning smoothly around the curved glass facade
  for (let i = 0; i <= 10; i++) {
    const a = -Math.PI * 0.5 + (i / 10) * Math.PI;
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.26, 16.65, 0.48), MATS.royalBrass);
    rib.position.set(Math.sin(a) * 7.05, 8.32, Math.cos(a) * 7.05);
    rib.rotation.y = a;
    atriumGroup.add(rib);
  }

  // 3 Sweeping Curved Horizontal Stone & Bronze Terrace Rings (Clean Flat Top Ring — NO Dome!)
  [5.68, 11.25, 16.58].forEach((ry, idx) => {
    const rad = idx === 0 ? 7.95 : idx === 1 ? 7.65 : 7.45;
    const ring = new THREE.Mesh(
      new THREE.CylinderGeometry(rad, rad, 0.44, 28, 1, false, -Math.PI * 0.52, Math.PI * 1.04),
      MATS.whiteConcrete
    );
    ring.position.y = ry;
    atriumGroup.add(ring);

    const bronzeRim = new THREE.Mesh(
      new THREE.TorusGeometry(rad + 0.04, 0.075, 8, 28, Math.PI * 1.04),
      MATS.royalBrass
    );
    bronzeRim.rotation.x = Math.PI / 2;
    bronzeRim.rotation.z = -Math.PI * 0.02;
    bronzeRim.position.y = ry + 0.24;
    atriumGroup.add(bronzeRim);
  });

  // Clean Flat Modern Entrance Canopy & Semicircular Stone Steps
  const porteCanopy = new THREE.Mesh(
    new THREE.CylinderGeometry(8.6, 8.8, 0.32, 28, 1, false, -Math.PI * 0.42, Math.PI * 0.84),
    MATS.sandLimestone
  );
  porteCanopy.position.y = 4.65;
  atriumGroup.add(porteCanopy);
  const porteSoffit = new THREE.Mesh(
    new THREE.CylinderGeometry(8.35, 8.35, 0.1, 24, 1, false, -Math.PI * 0.42, Math.PI * 0.84),
    MATS.mahoganySlats
  );
  porteSoffit.position.y = 4.46;
  atriumGroup.add(porteSoffit);

  [-5.5, 5.5].forEach((px) => {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.46, 4.55, 14), MATS.sandLimestone);
    col.position.set(px, 2.28, 6.2);
    col.castShadow = true;
    atriumGroup.add(col);
  });

  for (let st = 0; st < 3; st++) {
    const sr = 8.1 + st * 0.7;
    const step = new THREE.Mesh(
      new THREE.CylinderGeometry(sr, sr, 0.16, 24, 1, false, -Math.PI * 0.38, Math.PI * 0.76),
      MATS.sandLimestone
    );
    step.position.y = 0.26 - st * 0.16;
    step.receiveShadow = true;
    atriumGroup.add(step);
  }

  // ----------------- 3. VERTICAL WALNUT TIMBER LOUVERS & COLONNADE PIERS -----------------
  [-1, 1].forEach((side) => {
    for (let i = 0; i < 9; i++) {
      const lx = side * (9.2 + i * 1.12);
      const fin1 = new THREE.Mesh(new THREE.BoxGeometry(0.24, 5.1, 0.62), MATS.cedarWood);
      fin1.position.set(lx, 8.48, 11.45);
      exteriorShellGroup.add(fin1);

      if (i < 7) {
        const fin2 = new THREE.Mesh(new THREE.BoxGeometry(0.24, 4.8, 0.62), MATS.cedarWood);
        fin2.position.set(side * (9.0 + i * 1.08), 14.0, 10.6);
        exteriorShellGroup.add(fin2);
      }
    }

    [10.8, 14.8, 18.6].forEach((px) => {
      const pier = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.44, 5.35, 12), MATS.sandLimestone);
      pier.position.set(side * px, 2.68, 13.4);
      pier.castShadow = true;
      exteriorShellGroup.add(pier);
    });
  });

  // ----------------- 4. PANORAMIC WINDOWS ACROSS ALL 4 FACADES -----------------
  [-13.5, 13.5].forEach((wx) => {
    addModernWindow({ x: wx, y: 2.75, z: 12.92, rotY: 0, w: 6.2, h: 3.85, panes: 3 });
    addModernWindow({ x: wx * 0.96, y: 8.45, z: 11.28, rotY: 0, w: 5.8, h: 3.8, panes: 3 });
    addModernWindow({ x: wx * 0.88, y: 13.95, z: 10.55, rotY: 0, w: 5.2, h: 3.65, panes: 3 });
  });
  [-11.0, 0, 11.0].forEach((bx) => {
    addModernWindow({ x: bx, y: 2.75, z: -12.92, rotY: Math.PI, w: 7.4, h: 3.8, panes: 3 });
    addModernWindow({ x: bx * 0.94, y: 8.45, z: -11.98, rotY: Math.PI, w: 6.8, h: 3.7, panes: 3 });
    addModernWindow({ x: bx * 0.86, y: 13.95, z: -11.48, rotY: Math.PI, w: 6.0, h: 3.6, panes: 3 });
  });
  [-4.6, 4.6].forEach((bz) => {
    addModernWindow({ x: -21.12, y: 2.75, z: bz, rotY: -Math.PI / 2, w: 6.4, h: 3.8, panes: 3 });
    addModernWindow({ x: -19.32, y: 8.45, z: bz, rotY: -Math.PI / 2, w: 5.8, h: 3.7, panes: 3 });
    addModernWindow({ x: -17.72, y: 13.95, z: bz * 0.88, rotY: -Math.PI / 2, w: 5.2, h: 3.5, panes: 2 });
    if (bz < 0) {
      addModernWindow({ x: 21.12, y: 2.75, z: bz, rotY: Math.PI / 2, w: 6.4, h: 3.8, panes: 3 });
    }
    addModernWindow({ x: 19.32, y: 8.45, z: bz, rotY: Math.PI / 2, w: 5.8, h: 3.7, panes: 3 });
    addModernWindow({ x: 17.72, y: 13.95, z: bz * 0.88, rotY: Math.PI / 2, w: 5.2, h: 3.5, panes: 2 });
  });

  // ----------------- 5. WRAP-AROUND PLANTED SKY-TERRACE GARDENS ON T2 & T3 -----------------
  [
    [-15.8, 6.25, 13.0, 7.6],
    [15.8, 6.25, 13.0, 7.6],
    [-14.6, 11.8, 11.8, 6.0],
    [14.6, 11.8, 11.8, 6.0]
  ].forEach(([tx, ty, tz, tw]) => {
    const planter = new THREE.Mesh(new THREE.BoxGeometry(tw, 0.56, 0.92), MATS.sandLimestone);
    planter.position.set(tx, ty, tz);
    exteriorShellGroup.add(planter);

    const count = Math.max(4, Math.floor(tw));
    for (let i = 0; i < count; i++) {
      const bx = tx - tw / 2 + 0.55 + (i / (count - 1)) * (tw - 1.1);
      const bush = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.42 + (i % 2) * 0.1, 0),
        i % 2 === 0 ? MATS.leafDark : MATS.leafBright
      );
      bush.position.set(bx, ty + 0.52, tz);
      exteriorShellGroup.add(bush);
    }
  });

  // Tapered Italian Cypress Trees framing Left & Right Garden Borders
  const cypressMat = new THREE.MeshStandardMaterial({ color: '#355c33', roughness: 0.82 });
  [[-22.6, 14.8], [-22.6, 9.5], [22.2, 14.8], [22.2, 9.5]].forEach(([cx, cz], idx) => {
    const cyp = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.18, 1.1, 6), MATS.walnut);
    trunk.position.y = 0.55;
    cyp.add(trunk);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.84, 5.0 + (idx % 2) * 0.7, 10), cypressMat);
    cone.position.y = 3.3;
    cone.castShadow = true;
    cyp.add(cone);
    cyp.position.set(cx, -0.18, cz);
    exteriorShellGroup.add(cyp);
  });

  // Holographic AI FaceID Attendance Kiosks neatly flanking the Grand Curved Entrance
  const faceIdScreenMat = new THREE.MeshStandardMaterial({ color: '#38bdf8', emissive: '#0284c7', emissiveIntensity: 0.9 });
  [-9.5, 9.5].forEach((kx) => {
    const kioskBase = new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.15, 0.48), MATS.matteBlack);
    kioskBase.position.set(kx, 0.45, 16.35);
    root.add(kioskBase);

    const tablet = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.4, 0.05), faceIdScreenMat);
    tablet.position.set(kx, 1.24, 16.46);
    tablet.rotation.x = -0.22;
    root.add(tablet);
  });

  // =========================================================================
  // PART 3: LUXURY ROOFTOP INFINITY SWIMMING POOL, SKY-LOUNGE & EAST VIP HELIPAD (ZERO DOME!)
  // =========================================================================
  const roofGroup = new THREE.Group();
  roofGroup.position.y = floorY(3);

  // Clean Rounded-Corner Rooftop Stone Terrace Deck (completely flat modern sky-deck — NO dome!)
  const roofDeck = new THREE.Mesh(makeRoundedVolumeGeo(37.6, 24.0, 6.4, 0.34), MATS.warmLimestone);
  roofDeck.position.set(0, -0.02, -0.35);
  roofDeck.receiveShadow = true;
  roofGroup.add(roofDeck);

  // Frameless Glass Rooftop Safety Parapet along South & West edges
  const southParapet = new THREE.Mesh(new THREE.BoxGeometry(27.0, 1.0, 0.08), MATS.balconyGlass);
  southParapet.position.set(0, 0.8, 11.45);
  roofGroup.add(southParapet);
  const southHandrail = new THREE.Mesh(new THREE.BoxGeometry(27.1, 0.07, 0.12), MATS.royalBrass);
  southHandrail.position.set(0, 1.32, 11.45);
  roofGroup.add(southHandrail);

  // Flush-Mounted Architectural Brand Plaque integrated cleanly onto the South Rooftop Parapet!
  const roofSignTex = createPalazzoFriezeTexture();
  const signFrame = new THREE.Mesh(new THREE.BoxGeometry(13.6, 1.55, 0.24), MATS.royalBrass);
  signFrame.position.set(-1.5, 0.92, 11.55);
  roofGroup.add(signFrame);

  const roofSign = new THREE.Mesh(
    new THREE.BoxGeometry(13.2, 1.34, 0.3),
    new THREE.MeshStandardMaterial({
      map: roofSignTex,
      emissiveMap: roofSignTex,
      emissive: '#e8e0d0',
      emissiveIntensity: 0.45,
      roughness: 0.3
    })
  );
  roofSign.position.set(-1.5, 0.92, 11.58);
  roofGroup.add(roofSign);

  // A. LUXURY ROOFTOP INFINITY SWIMMING POOL & SUN-LOUNGER DECK (West/Center Rooftop: X = -15.5..-1.0)
  const poolDeck = new THREE.Mesh(new THREE.BoxGeometry(17.6, 0.16, 16.2), MATS.cedarWood);
  poolDeck.position.set(-8.6, 0.38, -0.5);
  poolDeck.receiveShadow = true;
  roofGroup.add(poolDeck);

  // Raised Limestone Infinity Pool Coping Walls (12.4m × 7.6m)
  const poolBasinOuter = new THREE.Mesh(new THREE.BoxGeometry(12.6, 0.62, 7.8), MATS.creamLimestone);
  poolBasinOuter.position.set(-9.2, 0.68, 1.2);
  poolBasinOuter.castShadow = true;
  roofGroup.add(poolBasinOuter);

  // Deep Mosaic Turquoise Pool Interior & Shimmering Animated Water Surface!
  const poolFloor = new THREE.Mesh(
    new THREE.BoxGeometry(11.6, 0.08, 6.8),
    new THREE.MeshStandardMaterial({ color: '#0e7490', roughness: 0.35 })
  );
  poolFloor.position.set(-9.2, 0.84, 1.2);
  roofGroup.add(poolFloor);

  const poolWaterMat = new THREE.MeshStandardMaterial({
    color: '#22b8cf',
    emissive: '#0891b2',
    emissiveIntensity: 0.32,
    roughness: 0.08,
    metalness: 0.22,
    transparent: true,
    opacity: 0.86
  });
  const poolWater = new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.12, 6.8), poolWaterMat);
  poolWater.position.set(-9.2, 0.98, 1.2);
  roofGroup.add(poolWater);
  animatedNodes.push(poolWater);

  // Pool Lane Divider Floats + Submerged Entry Steps + Stainless Chrome Pool Ladder!
  const poolStepMat = new THREE.MeshStandardMaterial({ color: '#bae6fd', roughness: 0.3 });
  for (let s = 0; s < 3; s++) {
    const pStep = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.14, 2.2), poolStepMat);
    pStep.position.set(-3.9 - s * 0.55, 0.94 - s * 0.06, 1.2);
    roofGroup.add(pStep);
  }
  const chromeMat = new THREE.MeshStandardMaterial({ color: '#e2e8f0', metalness: 0.9, roughness: 0.15 });
  [-0.3, 0.3].forEach((lz) => {
    const rail = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.035, 8, 14, Math.PI), chromeMat);
    rail.position.set(-3.35, 1.18, 1.2 + lz);
    roofGroup.add(rail);
  });

  // 4 Luxury Wooden Sun-Lounger Chairs with Soft Cream Cushions & 2 Resort Poolside Parasols!
  const cushionMat = new THREE.MeshStandardMaterial({ color: '#e5ddd0', roughness: 0.72 });
  const parasolMat = new THREE.MeshStandardMaterial({ color: '#d6c7b2', roughness: 0.65, side: THREE.DoubleSide });
  [-14.2, -11.4, -7.8, -5.0].forEach((lx, idx) => {
    const chair = new THREE.Group();
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.22, 2.1), MATS.walnut);
    base.position.y = 0.24;
    chair.add(base);
    const pad = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.1, 1.55), cushionMat);
    pad.position.set(0, 0.38, 0.22);
    chair.add(pad);
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.1, 0.72), cushionMat);
    back.position.set(0, 0.56, -0.72);
    back.rotation.x = 0.52;
    chair.add(back);
    chair.position.set(lx, 0.44, -5.6);
    roofGroup.add(chair);

    if (idx === 0 || idx === 2) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 2.4, 8), MATS.walnut);
      pole.position.set(lx + 1.4, 1.62, -5.6);
      roofGroup.add(pole);
      const umb = new THREE.Mesh(new THREE.ConeGeometry(1.45, 0.52, 10, 1, true), parasolMat);
      umb.position.set(lx + 1.4, 2.72, -5.6);
      roofGroup.add(umb);
    }
  });

  // Potted Poolside Lush Ornamental Planters framing the Infinity Pool Corners
  [[-16.2, -5.4], [-16.2, 5.4], [-1.8, 5.4], [-1.8, -5.4]].forEach(([px, pz]) => {
    const pot = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.72, 1.1), MATS.sandLimestone);
    pot.position.set(px, 0.82, pz);
    roofGroup.add(pot);
    const shrub = new THREE.Mesh(new THREE.DodecahedronGeometry(0.65, 0), MATS.leafBright);
    shrub.position.set(px, 1.48, pz);
    roofGroup.add(shrub);
  });

  // B. VIP PENTHOUSE ELEVATOR PAVILION (Clean Flat Modern European Cap, X = 6.2, Z = -6.55)
  const vipElevPavilion = new THREE.Group();
  vipElevPavilion.position.set(6.2, 0.32, -6.55);
  roofGroup.add(vipElevPavilion);

  const pavBody = new THREE.Mesh(new THREE.BoxGeometry(3.4, 2.75, 2.7), MATS.sandLimestone);
  pavBody.position.y = 1.38;
  pavBody.castShadow = true;
  vipElevPavilion.add(pavBody);

  const pavSoffit = new THREE.Mesh(new THREE.BoxGeometry(3.9, 0.1, 3.2), MATS.mahoganySlats);
  pavSoffit.position.y = 2.78;
  vipElevPavilion.add(pavSoffit);

  const pavCap = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.34, 3.5), MATS.whiteConcrete);
  pavCap.position.y = 2.98;
  vipElevPavilion.add(pavCap);

  const pavDoorFrame = new THREE.Mesh(new THREE.BoxGeometry(1.72, 2.25, 0.16), MATS.matteBlack);
  pavDoorFrame.position.set(0, 1.14, 1.36);
  vipElevPavilion.add(pavDoorFrame);

  const pavDoorGlass = new THREE.Mesh(new THREE.BoxGeometry(1.48, 2.05, 0.18), MATS.solidWindow);
  pavDoorGlass.position.set(0, 1.1, 1.38);
  vipElevPavilion.add(pavDoorGlass);

  // VIP Helipad Walkway from Penthouse Pavilion to East Helipad
  const roofWalkDeck = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.04, 8.05), MATS.cedarWood);
  roofWalkDeck.position.set(7.1, 0.36, -1.3);
  roofWalkDeck.rotation.y = -0.26;
  roofGroup.add(roofWalkDeck);

  // C. EAST ROOFTOP VIP HELIPAD (Chuyên cơ KĐ-ONE — exact coordinates X=12.6, Z=2.8, Y=16.5m!)
  const heliPedestal = new THREE.Mesh(new THREE.CylinderGeometry(5.1, 5.4, 0.24, 36), MATS.matteBlack);
  heliPedestal.position.set(12.6, 0.36, 2.8);
  roofGroup.add(heliPedestal);

  const heliRim = new THREE.Mesh(new THREE.TorusGeometry(5.18, 0.08, 10, 40), MATS.royalBrass);
  heliRim.rotation.x = Math.PI / 2;
  heliRim.position.set(12.6, 0.48, 2.8);
  roofGroup.add(heliRim);

  const heliPad = new THREE.Mesh(
    new THREE.CylinderGeometry(4.72, 4.86, 0.14, 36),
    new THREE.MeshStandardMaterial({ map: createHelipadTexture(), roughness: 0.42 })
  );
  heliPad.position.set(12.6, 0.5, 2.8);
  roofGroup.add(heliPad);

  const heliBeaconCyan = new THREE.MeshStandardMaterial({ color: '#38bdf8', emissive: '#0284c7', emissiveIntensity: 0.9 });
  for (let b = 0; b < 12; b++) {
    const ang = (b / 12) * Math.PI * 2;
    const beacon = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 8, 8),
      b % 2 === 0 ? MATS.warmSconce : heliBeaconCyan
    );
    beacon.position.set(12.6 + Math.cos(ang) * 4.96, 0.56, 2.8 + Math.sin(ang) * 4.96);
    roofGroup.add(beacon);
  }

  root.add(roofGroup);
  scene.add(root);

  return {
    root,
    floorGroups,
    exteriorShellGroup,
    roofGroup,
    animatedNodes,
    update(simTime = 0) {
      const showFullBuilding = viewState.focusFloor === 'all';
      exteriorShellGroup.visible = showFullBuilding;
      roofGroup.visible = showFullBuilding;

      floorGroups.forEach((fg, idx) => {
        fg.visible = showFullBuilding ? idx === 0 : isFloorVisible(idx);
      });
    }
  };
}
