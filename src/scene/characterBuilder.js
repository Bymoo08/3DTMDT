import * as THREE from 'three';

const SKIN_TONES = ['#f6cfb2', '#f3c5a2', '#f8d6bc', '#eebc98'];
const HAIR_COLORS = ['#1e1b18', '#2c1d11', '#3b2314', '#172554', '#451a03', '#27272a'];

function createBadgeTexture(num, accent = '#00d4ff') {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 80;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#071326';
  ctx.fillRect(0, 0, 128, 80);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 6;
  ctx.strokeRect(4, 4, 120, 72);
  ctx.fillStyle = accent;
  ctx.font = 'bold 38px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`#${num}`, 64, 42);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createPadScreenTexture(accent = '#00d4ff') {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 160;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#061224';
  ctx.fillRect(0, 0, 128, 160);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 5;
  ctx.strokeRect(4, 4, 120, 152);
  ctx.fillStyle = accent;
  ctx.fillRect(16, 18, 96, 14);
  const bars = [44, 68, 52, 86];
  bars.forEach((h, i) => {
    ctx.fillStyle = i % 2 === 0 ? accent : '#34d399';
    ctx.fillRect(18 + i * 24, 128 - h, 16, h);
  });
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(16, 138, 72, 8);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function addHairStyle(headGroup, styleIdx, hairMat, accentColor) {
  const s = styleIdx % 6;

  // Base full cranial hair cap
  const baseCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.194, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.58),
    hairMat
  );
  baseCap.position.set(0, 0.015, -0.012);
  baseCap.rotation.x = -0.14;
  headGroup.add(baseCap);

  // Back neck hair taper
  const backHair = new THREE.Mesh(
    new THREE.SphereGeometry(0.178, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.55),
    hairMat
  );
  backHair.position.set(0, -0.02, -0.035);
  backHair.rotation.x = -0.75;
  headGroup.add(backHair);

  if (s === 0) {
    // Swept side-part fringe
    const fringe = new THREE.Mesh(new THREE.CapsuleGeometry(0.052, 0.16, 6, 10), hairMat);
    fringe.position.set(0.03, 0.135, 0.135);
    fringe.rotation.set(0.25, 0.18, 1.38);
    headGroup.add(fringe);
  } else if (s === 1) {
    // Executive textured quiff
    [-0.05, 0, 0.05].forEach((ox, i) => {
      const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.13, 8), hairMat);
      tuft.position.set(ox, 0.2 + (i === 1 ? 0.015 : 0), 0.08);
      tuft.rotation.set(0.38, 0, -ox * 2.2);
      headGroup.add(tuft);
    });
  } else if (s === 2) {
    // Sleek bob with side locks
    [-0.155, 0.155].forEach((sx) => {
      const lock = new THREE.Mesh(new THREE.CapsuleGeometry(0.048, 0.16, 6, 10), hairMat);
      lock.position.set(sx, -0.03, 0.02);
      lock.rotation.z = sx > 0 ? -0.12 : 0.12;
      headGroup.add(lock);
    });
    const bang = new THREE.Mesh(new THREE.CapsuleGeometry(0.042, 0.18, 6, 10), hairMat);
    bang.position.set(0, 0.125, 0.142);
    bang.rotation.z = Math.PI / 2;
    headGroup.add(bang);
  } else if (s === 3) {
    // Energetic high ponytail + bangs
    const bang = new THREE.Mesh(new THREE.CapsuleGeometry(0.04, 0.17, 6, 10), hairMat);
    bang.position.set(0, 0.125, 0.14);
    bang.rotation.z = Math.PI / 2;
    headGroup.add(bang);

    const tie = new THREE.Mesh(
      new THREE.TorusGeometry(0.038, 0.014, 6, 14),
      new THREE.MeshStandardMaterial({ color: accentColor, emissive: accentColor, emissiveIntensity: 0.4 })
    );
    tie.position.set(0, 0.09, -0.18);
    headGroup.add(tie);

    const tail = new THREE.Mesh(new THREE.CapsuleGeometry(0.052, 0.18, 6, 10), hairMat);
    tail.position.set(0, 0.01, -0.24);
    tail.rotation.x = 0.55;
    headGroup.add(tail);
  } else if (s === 4) {
    // Smart tech cap with glowing brim trim
    const capMat = new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.4 });
    const crown = new THREE.Mesh(
      new THREE.SphereGeometry(0.198, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.48),
      capMat
    );
    crown.position.y = 0.03;
    headGroup.add(crown);

    const brim = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.024, 0.15), capMat);
    brim.position.set(0, 0.105, 0.18);
    brim.rotation.x = 0.12;
    headGroup.add(brim);
  } else {
    // Modern top-bun + soft side bangs
    const bun = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 12), hairMat);
    bun.position.set(0, 0.22, -0.06);
    headGroup.add(bun);

    const fringe = new THREE.Mesh(new THREE.CapsuleGeometry(0.04, 0.15, 6, 10), hairMat);
    fringe.position.set(-0.02, 0.13, 0.14);
    fringe.rotation.set(0.15, -0.15, 1.45);
    headGroup.add(fringe);
  }
}

function buildFaceAndHead({ skinMat, hairMat, styleIdx = 0, accentColor = '#00d4ff', hasSmartGlasses = false, hasHeadset = false }) {
  const headGroup = new THREE.Group();

  // Sculpted head (optimized segment count with smooth normals)
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.182, 12, 12), skinMat);
  head.scale.set(1.0, 1.05, 0.96);
  headGroup.add(head);

  // Rounded ears
  [-0.178, 0.178].forEach((ex) => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.038, 10, 10), skinMat);
    ear.scale.set(0.65, 1.1, 0.8);
    ear.position.set(ex, -0.005, 0);
    headGroup.add(ear);
  });

  // Subtle cute nose
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), skinMat);
  nose.position.set(0, -0.012, 0.176);
  headGroup.add(nose);

  // Expressive 3D Eyes (sclera + iris/pupil + white catchlight!)
  const scleraMat = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  const pupilMat = new THREE.MeshBasicMaterial({ color: '#0f172a' });
  const browMat = new THREE.MeshStandardMaterial({ color: '#1e1b18', roughness: 0.7 });

  [-0.064, 0.064].forEach((ex, idx) => {
    const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.031, 10, 10), scleraMat);
    sclera.scale.set(1.0, 1.15, 0.45);
    sclera.position.set(ex, 0.024, 0.162);
    headGroup.add(sclera);

    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.02, 10, 10), pupilMat);
    pupil.scale.set(1.0, 1.12, 0.45);
    pupil.position.set(ex, 0.024, 0.172);
    headGroup.add(pupil);

    const sparkle = new THREE.Mesh(new THREE.SphereGeometry(0.0075, 6, 6), scleraMat);
    sparkle.position.set(ex + 0.008, 0.033, 0.18);
    headGroup.add(sparkle);

    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.012, 0.014), browMat);
    brow.position.set(ex, 0.072, 0.166);
    brow.rotation.z = idx === 0 ? 0.08 : -0.08;
    headGroup.add(brow);
  });

  // Warm friendly smile
  const smile = new THREE.Mesh(
    new THREE.TorusGeometry(0.036, 0.0065, 6, 14, Math.PI * 0.8),
    new THREE.MeshBasicMaterial({ color: '#9f1239' })
  );
  smile.position.set(0, -0.042, 0.165);
  smile.rotation.z = Math.PI * 1.1;
  headGroup.add(smile);

  // Hairstyle
  addHairStyle(headGroup, styleIdx, hairMat, accentColor);

  // Translucent Futuristic AR Smart-Glasses (eyes still clearly visible!)
  if (hasSmartGlasses) {
    const frameMat = new THREE.MeshStandardMaterial({
      color: accentColor,
      emissive: accentColor,
      emissiveIntensity: 0.75,
      metalness: 0.4,
      roughness: 0.2
    });
    const lensMat = new THREE.MeshStandardMaterial({
      color: accentColor,
      transparent: true,
      opacity: 0.26,
      roughness: 0.1,
      metalness: 0.2
    });

    const topBar = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.016, 0.02), frameMat);
    topBar.position.set(0, 0.055, 0.186);
    headGroup.add(topBar);

    [-0.068, 0.068].forEach((lx) => {
      const lens = new THREE.Mesh(new THREE.BoxGeometry(0.105, 0.058, 0.012), lensMat);
      lens.position.set(lx, 0.025, 0.186);
      headGroup.add(lens);
    });

    [-0.145, 0.145].forEach((tx) => {
      const temple = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.014, 0.15), frameMat);
      temple.position.set(tx, 0.045, 0.11);
      headGroup.add(temple);
    });
  }

  if (hasHeadset) {
    const hsMat = new THREE.MeshStandardMaterial({
      color: '#00d4ff',
      emissive: '#00d4ff',
      emissiveIntensity: 0.55
    });
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.198, 0.016, 8, 20, Math.PI), hsMat);
    band.position.set(0, 0.01, 0);
    headGroup.add(band);

    [-0.192, 0.192].forEach((cx) => {
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.032, 12), hsMat);
      cup.rotation.z = Math.PI / 2;
      cup.position.set(cx, 0, 0);
      headGroup.add(cup);
    });

    const micBoom = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.16, 6), hsMat);
    micBoom.position.set(-0.14, -0.05, 0.1);
    micBoom.rotation.set(1.1, 0.4, 0);
    headGroup.add(micBoom);
  }

  return headGroup;
}

function createCoffeeCupProp() {
  const cupGroup = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(0.052, 0.04, 0.12, 12),
    new THREE.MeshStandardMaterial({ color: '#fffbeb', roughness: 0.35 })
  );
  cupGroup.add(body);

  const sleeve = new THREE.Mesh(
    new THREE.CylinderGeometry(0.053, 0.046, 0.055, 12),
    new THREE.MeshStandardMaterial({ color: '#d97706', roughness: 0.6 })
  );
  cupGroup.add(sleeve);

  const lid = new THREE.Mesh(
    new THREE.CylinderGeometry(0.056, 0.055, 0.022, 12),
    new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.3 })
  );
  lid.position.y = 0.068;
  cupGroup.add(lid);

  return cupGroup;
}

function attachRoleTool(rightHandGroup, agentNum, accentColor) {
  const darkMetal = new THREE.MeshStandardMaterial({ color: '#0f172a', metalness: 0.6, roughness: 0.3 });
  const glowMat = new THREE.MeshStandardMaterial({
    color: accentColor,
    emissive: accentColor,
    emissiveIntensity: 0.85
  });

  if (agentNum === 8) {
    // Laser Barcode Scanner Gun (QC)
    const gun = new THREE.Group();
    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.11, 0.045), darkMetal);
    gun.add(handle);
    const barrel = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.055, 0.14), darkMetal);
    barrel.position.set(0, 0.06, 0.045);
    gun.add(barrel);
    const laserTip = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.03, 0.015), glowMat);
    laserTip.position.set(0, 0.06, 0.118);
    gun.add(laserTip);
    gun.position.set(0, -0.02, 0.07);
    rightHandGroup.add(gun);
    return gun;
  }

  if (agentNum === 5) {
    // Livestream Gimbal Camera Rig
    const rig = new THREE.Group();
    const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.02, 0.14, 8), darkMetal);
    rig.add(grip);
    const phone = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 0.018), glowMat);
    phone.position.set(0, 0.09, 0.02);
    rig.add(phone);
    rig.position.set(0, -0.01, 0.08);
    rightHandGroup.add(rig);
    return rig;
  }

  if (agentNum === 2) {
    // Executive Approval Dossier Folder with Gold Clip
    const folder = new THREE.Group();
    const cover = new THREE.Mesh(
      new THREE.BoxGeometry(0.22, 0.028, 0.28),
      new THREE.MeshStandardMaterial({ color: '#7c2d12', roughness: 0.45 })
    );
    folder.add(cover);
    const clip = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.034, 0.04),
      new THREE.MeshStandardMaterial({ color: '#facc15', metalness: 0.7, roughness: 0.2 })
    );
    clip.position.z = -0.12;
    folder.add(clip);
    folder.position.set(-0.05, -0.02, 0.12);
    folder.rotation.x = 0.28;
    rightHandGroup.add(folder);
    return folder;
  }

  // Default sleek Holographic Data Tablet with live chart texture
  const padTex = createPadScreenTexture(accentColor);
  const tablet = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.23, 0.02, 0.29), darkMetal);
  tablet.add(body);
  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.2, 0.26),
    new THREE.MeshBasicMaterial({ map: padTex })
  );
  screen.rotation.x = -Math.PI / 2;
  screen.position.y = 0.012;
  tablet.add(screen);
  tablet.position.set(-0.05, -0.02, 0.13);
  tablet.rotation.x = 0.32;
  rightHandGroup.add(tablet);
  return tablet;
}

/**
 * Builds an upgraded, expressive 3D Humanoid AI Agent (#1–#10)
 * with tailored blazer, shirt & lanyard badge, articulated limbs, two-tone shoes,
 * expressive face, AR smart-glasses, holo-crown, role tool, and coffee prop.
 */
export function buildStylizedAgent(agent) {
  const root = new THREE.Group();
  const primaryHex = agent.accentColor;

  const skinHex = SKIN_TONES[(agent.num - 1) % SKIN_TONES.length];
  const hairHex = HAIR_COLORS[(agent.num - 1) % HAIR_COLORS.length];

  const skinMat = new THREE.MeshStandardMaterial({ color: skinHex, roughness: 0.5 });
  const hairMat = new THREE.MeshStandardMaterial({ color: hairHex, roughness: 0.72 });
  const jacketMat = new THREE.MeshStandardMaterial({
    color: agent.uniformColor,
    roughness: 0.38,
    metalness: 0.12
  });
  const shirtMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.45 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.6 });
  const soleMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.4 });
  const trimMat = new THREE.MeshStandardMaterial({
    color: primaryHex,
    emissive: primaryHex,
    emissiveIntensity: 0.85,
    roughness: 0.2
  });

  // Glowing dual ground aura ring
  const auraRing = new THREE.Mesh(
    new THREE.RingGeometry(0.36, 0.46, 28),
    new THREE.MeshBasicMaterial({ color: primaryHex, transparent: true, opacity: 0.82, side: THREE.DoubleSide })
  );
  auraRing.rotation.x = -Math.PI / 2;
  auraRing.position.y = 0.025;
  root.add(auraRing);

  const innerDisc = new THREE.Mesh(
    new THREE.CircleGeometry(0.34, 24),
    new THREE.MeshBasicMaterial({ color: primaryHex, transparent: true, opacity: 0.14, side: THREE.DoubleSide })
  );
  innerDisc.rotation.x = -Math.PI / 2;
  innerDisc.position.y = 0.02;
  root.add(innerDisc);

  const body = new THREE.Group();
  root.add(body);

  // Pelvis / Hips
  const hips = new THREE.Mesh(new THREE.CapsuleGeometry(0.13, 0.15, 6, 12), pantsMat);
  hips.rotation.z = Math.PI / 2;
  hips.position.y = 0.82;
  hips.castShadow = true;
  body.add(hips);

  // Belt + Metallic Buckle
  const belt = new THREE.Mesh(
    new THREE.CylinderGeometry(0.195, 0.195, 0.055, 16),
    new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.35 })
  );
  belt.scale.set(1.08, 1, 0.72);
  belt.position.y = 0.87;
  body.add(belt);

  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.05, 0.03), trimMat);
  buckle.position.set(0, 0.87, 0.14);
  body.add(buckle);

  // Articulated Legs + Stylish Two-Tone Sneakers
  function buildLeg(xOffset) {
    const pivot = new THREE.Group();
    pivot.position.set(xOffset, 0.8, 0);

    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.072, 0.54, 4, 8), pantsMat);
    leg.position.y = -0.34;
    pivot.add(leg);

    const shoeUpper = new THREE.Mesh(new THREE.CapsuleGeometry(0.068, 0.11, 4, 8), jacketMat);
    shoeUpper.rotation.x = Math.PI / 2;
    shoeUpper.position.set(0, -0.7, 0.045);
    pivot.add(shoeUpper);

    const shoeSole = new THREE.Mesh(new THREE.BoxGeometry(0.145, 0.038, 0.25), soleMat);
    shoeSole.position.set(0, -0.755, 0.045);
    pivot.add(shoeSole);

    return pivot;
  }

  const leftLegPivot = buildLeg(-0.105);
  const rightLegPivot = buildLeg(0.105);
  body.add(leftLegPivot, rightLegPivot);

  // Sculpted Jacket Torso + Crisp Shirt Front + Lapels + ID Badge
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.19, 0.34, 5, 10), jacketMat);
  torso.scale.set(1.12, 1.0, 0.72);
  torso.position.y = 1.15;
  torso.castShadow = true;
  body.add(torso);

  const shirtFront = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.44, 0.03), shirtMat);
  shirtFront.position.set(0, 1.18, 0.128);
  body.add(shirtFront);

  // glowing lanyard & ID badge
  const lanyardL = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.22, 0.02), trimMat);
  lanyardL.position.set(-0.045, 1.29, 0.14);
  lanyardL.rotation.z = 0.22;
  body.add(lanyardL);

  const lanyardR = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.22, 0.02), trimMat);
  lanyardR.position.set(0.045, 1.29, 0.14);
  lanyardR.rotation.z = -0.22;
  body.add(lanyardR);

  const idCard = new THREE.Mesh(
    new THREE.PlaneGeometry(0.12, 0.078),
    new THREE.MeshBasicMaterial({ map: createBadgeTexture(agent.num, primaryHex) })
  );
  idCard.position.set(0, 1.15, 0.148);
  body.add(idCard);

  // Neck
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.066, 0.12, 12), skinMat);
  neck.position.y = 1.44;
  body.add(neck);

  // Articulated Rounded Arms + Hands
  function buildArm(xOffset) {
    const pivot = new THREE.Group();
    pivot.position.set(xOffset, 1.37, 0);

    const sleeve = new THREE.Mesh(new THREE.CapsuleGeometry(0.056, 0.36, 4, 8), jacketMat);
    sleeve.position.y = -0.21;
    pivot.add(sleeve);

    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.05, 0.035, 8), shirtMat);
    cuff.position.y = -0.41;
    pivot.add(cuff);

    const hand = new THREE.Group();
    hand.position.set(0, -0.46, 0);
    const palm = new THREE.Mesh(new THREE.SphereGeometry(0.052, 8, 8), skinMat);
    hand.add(palm);
    pivot.add(hand);

    return { pivot, hand };
  }

  const leftArm = buildArm(-0.27);
  const rightArm = buildArm(0.27);
  body.add(leftArm.pivot, rightArm.pivot);

  // Attach role tool on right hand & coffee cup on left hand (toggled when resting/tea-break)
  const toolProp = attachRoleTool(rightArm.hand, agent.num, primaryHex);
  const coffeeProp = createCoffeeCupProp();
  coffeeProp.position.set(0.02, 0.02, 0.07);
  coffeeProp.visible = false;
  leftArm.hand.add(coffeeProp);

  // Expressive Head
  const headPivot = buildFaceAndHead({
    skinMat,
    hairMat,
    styleIdx: agent.num - 1,
    accentColor: primaryHex,
    hasSmartGlasses: true,
    hasHeadset: agent.num === 7
  });
  headPivot.position.y = 1.63;
  body.add(headPivot);

  // Floating Holo-Crown Halo
  const holoHalo = new THREE.Mesh(
    new THREE.TorusGeometry(0.22, 0.016, 8, 28),
    new THREE.MeshBasicMaterial({ color: primaryHex, transparent: true, opacity: 0.92 })
  );
  holoHalo.rotation.x = Math.PI / 2;
  holoHalo.position.y = 1.93;
  body.add(holoHalo);

  // Clickable Hit Cylinder
  const hit = new THREE.Mesh(
    new THREE.CylinderGeometry(0.52, 0.52, 2.15, 10),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
  );
  hit.position.y = 1.05;
  hit.userData = { type: 'agent', data: agent };
  root.add(hit);

  return {
    root,
    body,
    headPivot,
    leftLegPivot,
    rightLegPivot,
    leftArmPivot: leftArm.pivot,
    rightArmPivot: rightArm.pivot,
    toolProp,
    coffeeProp,
    auraRing,
    holoHalo,
    hit
  };
}

/**
 * Builds an upgraded stylized human character for Directors (CEO/COO) and Room Staff
 * (Receptionist, Streamer, Ops Staff, CSKH Operators, Barista, Warehouse Loader).
 */
export function buildStylizedPerson({
  shirtColor = '#3b82f6',
  pantsColor = '#1e293b',
  skinColor = null,
  tieColor = null,
  hairIndex = 0,
  hasHeadset = false,
  sitting = false,
  scale = 1
} = {}) {
  const person = new THREE.Group();
  const skinMat = new THREE.MeshStandardMaterial({
    color: skinColor || SKIN_TONES[hairIndex % SKIN_TONES.length],
    roughness: 0.52
  });
  const hairMat = new THREE.MeshStandardMaterial({
    color: HAIR_COLORS[hairIndex % HAIR_COLORS.length],
    roughness: 0.72
  });
  const shirtMat = new THREE.MeshStandardMaterial({ color: shirtColor, roughness: 0.45 });
  const innerShirtMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.4 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: pantsColor, roughness: 0.65 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.4 });

  if (sitting) {
    // Seated thighs + bent knees + calves
    [-0.1, 0.1].forEach((lx) => {
      const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.068, 0.28, 6, 10), pantsMat);
      thigh.rotation.x = Math.PI / 2;
      thigh.position.set(lx, 0.5, 0.14);
      thigh.castShadow = true;
      person.add(thigh);

      const calf = new THREE.Mesh(new THREE.CapsuleGeometry(0.062, 0.32, 6, 10), pantsMat);
      calf.position.set(lx, 0.26, 0.28);
      calf.castShadow = true;
      person.add(calf);

      const shoe = new THREE.Mesh(new THREE.CapsuleGeometry(0.058, 0.1, 6, 8), shoeMat);
      shoe.rotation.x = Math.PI / 2;
      shoe.position.set(lx, 0.06, 0.32);
      person.add(shoe);
    });
  } else {
    [-0.1, 0.1].forEach((lx) => {
      const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.072, 0.56, 6, 10), pantsMat);
      leg.position.set(lx, 0.46, 0);
      leg.castShadow = true;
      person.add(leg);

      const shoe = new THREE.Mesh(new THREE.CapsuleGeometry(0.064, 0.11, 6, 8), shoeMat);
      shoe.rotation.x = Math.PI / 2;
      shoe.position.set(lx, 0.07, 0.045);
      person.add(shoe);
    });
  }

  const torsoY = sitting ? 0.84 : 1.14;
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.185, 0.34, 8, 14), shirtMat);
  torso.scale.set(1.12, 1, 0.72);
  torso.position.set(0, torsoY, 0);
  torso.castShadow = true;
  person.add(torso);

  if (tieColor) {
    // Dress shirt V-collar + silk tie + pocket square for Directors
    const dressShirt = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.42, 0.03), innerShirtMat);
    dressShirt.position.set(0, torsoY + 0.03, 0.125);
    person.add(dressShirt);

    const tie = new THREE.Mesh(
      new THREE.BoxGeometry(0.055, 0.34, 0.032),
      new THREE.MeshStandardMaterial({ color: tieColor, emissive: tieColor, emissiveIntensity: 0.22 })
    );
    tie.position.set(0, torsoY + 0.02, 0.135);
    person.add(tie);

    const pocketSq = new THREE.Mesh(
      new THREE.BoxGeometry(0.055, 0.03, 0.02),
      new THREE.MeshBasicMaterial({ color: tieColor })
    );
    pocketSq.position.set(0.11, torsoY + 0.13, 0.13);
    person.add(pocketSq);
  }

  const arms = [];
  [-0.265, 0.265].forEach((ax) => {
    const pivot = new THREE.Group();
    pivot.position.set(ax, torsoY + 0.2, 0);

    const sleeve = new THREE.Mesh(new THREE.CapsuleGeometry(0.054, 0.34, 6, 10), shirtMat);
    sleeve.position.y = -0.2;
    sleeve.castShadow = true;
    pivot.add(sleeve);

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 8), skinMat);
    hand.position.y = -0.42;
    pivot.add(hand);

    if (sitting) pivot.rotation.x = -Math.PI / 3.2;
    person.add(pivot);
    arms.push(pivot);
  });

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.064, 0.1, 10), skinMat);
  neck.position.set(0, torsoY + 0.29, 0);
  person.add(neck);

  const head = buildFaceAndHead({
    skinMat,
    hairMat,
    styleIdx: hairIndex,
    accentColor: tieColor || '#38bdf8',
    hasSmartGlasses: false,
    hasHeadset
  });
  head.position.set(0, torsoY + 0.48, 0);
  person.add(head);

  person.scale.setScalar(scale);
  person.userData.arms = arms;
  person.userData.head = head;
  return person;
}
