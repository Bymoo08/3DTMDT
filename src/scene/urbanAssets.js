import * as THREE from 'three';

// Shared ultra-crisp PBR materials & cached extruded profiles so maximum realism stays 60 FPS smooth!
const M = {
  tire: new THREE.MeshStandardMaterial({ color: '#111827', roughness: 0.86, metalness: 0.12 }),
  alloy: new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.18, metalness: 0.9 }),
  chrome: new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.12, metalness: 0.94 }),
  brass: new THREE.MeshStandardMaterial({ color: '#d4a853', roughness: 0.22, metalness: 0.84 }),
  bronzeDark: new THREE.MeshStandardMaterial({ color: '#27231f', roughness: 0.34, metalness: 0.76 }),
  darkSteel: new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.35, metalness: 0.65 }),
  chassis: new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.52, metalness: 0.55 }),
  wheelWell: new THREE.MeshStandardMaterial({ color: '#090d16', roughness: 0.9 }),
  autoGlass: new THREE.MeshStandardMaterial({ color: '#09192e', roughness: 0.06, metalness: 0.82 }),
  headlight: new THREE.MeshStandardMaterial({ color: '#fffbeb', emissive: '#fef08a', emissiveIntensity: 1.45 }),
  drlCyan: new THREE.MeshStandardMaterial({ color: '#e0f2fe', emissive: '#38bdf8', emissiveIntensity: 1.15 }),
  taillight: new THREE.MeshStandardMaterial({ color: '#ef4444', emissive: '#dc2626', emissiveIntensity: 1.35 }),
  amberLight: new THREE.MeshStandardMaterial({ color: '#fb923c', emissive: '#f97316', emissiveIntensity: 1.0 }),
  warmLamp: new THREE.MeshStandardMaterial({ color: '#fffbeb', emissive: '#fbbf24', emissiveIntensity: 1.4, roughness: 0.18 }),
  plateWhite: new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.4 }),
  stoneBase: new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.42, metalness: 0.1 }),
  warmStone: new THREE.MeshStandardMaterial({ color: '#f3ece0', roughness: 0.44, metalness: 0.08 }),
  slateRoof: new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.45, metalness: 0.35 }),
  terracotta: new THREE.MeshStandardMaterial({ color: '#b44318', roughness: 0.52 }),
  crimsonLacquer: new THREE.MeshStandardMaterial({ color: '#991b1b', roughness: 0.36, metalness: 0.15 }),
  mansardBlue: new THREE.MeshStandardMaterial({ color: '#1e3a5f', roughness: 0.42, metalness: 0.28 }),
  teakWood: new THREE.MeshStandardMaterial({ color: '#9a5b2d', roughness: 0.56 }),
  shopGlass: new THREE.MeshStandardMaterial({
    color: '#1e3a5f',
    emissive: '#fde68a',
    emissiveIntensity: 0.52,
    roughness: 0.15,
    metalness: 0.45
  }),
  shelterGlass: new THREE.MeshStandardMaterial({
    color: '#bae6fd',
    transparent: true,
    opacity: 0.45,
    roughness: 0.08,
    metalness: 0.3,
    depthWrite: false
  }),
  barkDark: new THREE.MeshStandardMaterial({ color: '#5c3d28', roughness: 0.92 }),
  barkPalm: new THREE.MeshStandardMaterial({ color: '#7a5234', roughness: 0.88 }),
  soil: new THREE.MeshStandardMaterial({ color: '#3b2618', roughness: 0.95 }),
  curbStone: new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.5 })
};

/** Helper: Extrudes a 2D side silhouette (z, y) centered along X with width `w`. */
function makeExtrudedProfile(pts2D, width, bevel = 0.05) {
  const shape = new THREE.Shape();
  pts2D.forEach(([z, y], idx) => {
    if (idx === 0) shape.moveTo(z, y);
    else shape.lineTo(z, y);
  });
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: width - bevel * 2,
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel * 0.75,
    bevelSegments: 2
  });
  // Rotate so 2D X -> +Z (forward), 2D Y -> +Y (up), extrusion depth -> centered on X!
  geo.rotateY(Math.PI / 2);
  geo.computeBoundingBox();
  const cx = (geo.boundingBox.min.x + geo.boundingBox.max.x) / 2;
  geo.translate(-cx, 0, 0);
  return geo;
}

const G = {
  wheelTire: new THREE.CylinderGeometry(0.39, 0.39, 0.27, 18),
  wheelRim: new THREE.CylinderGeometry(0.24, 0.24, 0.285, 14),
  wheelHub: new THREE.CylinderGeometry(0.1, 0.1, 0.3, 10),
  carTire: new THREE.CylinderGeometry(0.32, 0.32, 0.23, 18),
  carRim: new THREE.CylinderGeometry(0.2, 0.2, 0.245, 14),
  carSpoke: new THREE.BoxGeometry(0.255, 0.35, 0.045),
  wheelArchCar: new THREE.CylinderGeometry(0.38, 0.38, 0.28, 14, 1, false, 0, Math.PI),
  wheelArchTruck: new THREE.CylinderGeometry(0.47, 0.47, 0.34, 14, 1, false, 0, Math.PI),
  mirrorBox: new THREE.BoxGeometry(0.14, 0.24, 0.11),
  hvacBox: new THREE.BoxGeometry(1.5, 0.75, 1.1),
  // Sculpted aerodynamic sedan body & sloped fastback cabin greenhouse
  sedanBody: makeExtrudedProfile(
    [
      [-2.04, 0.32],
      [2.02, 0.3],
      [2.08, 0.56],
      [1.92, 0.74],
      [1.06, 0.86],
      [-1.32, 0.9],
      [-1.98, 0.86],
      [-2.08, 0.54]
    ],
    1.8,
    0.055
  ),
  sedanCabin: makeExtrudedProfile(
    [
      [-1.46, 0.85],
      [1.04, 0.82],
      [0.42, 1.33],
      [-0.78, 1.34]
    ],
    1.54,
    0.045
  ),
  // Sculpted modern luxury SUV body & D-pillar cabin
  suvBody: makeExtrudedProfile(
    [
      [-2.14, 0.35],
      [2.12, 0.34],
      [2.18, 0.68],
      [1.98, 0.92],
      [1.08, 1.0],
      [-1.88, 1.02],
      [-2.16, 0.68]
    ],
    1.9,
    0.06
  ),
  suvCabin: makeExtrudedProfile(
    [
      [-1.86, 0.97],
      [1.06, 0.95],
      [0.48, 1.54],
      [-1.52, 1.54]
    ],
    1.64,
    0.045
  ),
  // Sculpted Sprinter-style Aero Express Van cab + body
  vanCab: makeExtrudedProfile(
    [
      [0.72, 0.36],
      [2.32, 0.36],
      [2.38, 0.78],
      [2.18, 1.06],
      [1.48, 1.88],
      [0.72, 2.02]
    ],
    1.94,
    0.05
  ),
  // Sculpted Euro-Aero Heavy Truck Cab
  euroTruckCab: makeExtrudedProfile(
    [
      [-1.06, 0.55],
      [1.04, 0.55],
      [1.1, 1.32],
      [0.92, 2.48],
      [0.24, 2.98],
      [-1.06, 2.98]
    ],
    2.28,
    0.06
  )
};

export function createDetailedWheel(isHeavy = false) {
  const w = new THREE.Group();
  const tire = new THREE.Mesh(isHeavy ? G.wheelTire : G.carTire, M.tire);
  tire.rotation.z = Math.PI / 2;
  w.add(tire);

  const rim = new THREE.Mesh(isHeavy ? G.wheelRim : G.carRim, M.alloy);
  rim.rotation.z = Math.PI / 2;
  w.add(rim);

  if (isHeavy) {
    const hub = new THREE.Mesh(G.wheelHub, M.darkSteel);
    hub.rotation.z = Math.PI / 2;
    w.add(hub);
  } else {
    // 5-star alloy spoke detail
    for (let s = 0; s < 2; s++) {
      const sp = new THREE.Mesh(G.carSpoke, M.chrome);
      sp.rotation.x = (s * Math.PI) / 2;
      w.add(sp);
    }
  }
  return w;
}

/**
 * Realistic Sculpted Passenger Sedan / Luxury SUV / Modern Panorama City Transit Bus
 */
export function createDetailedCityVehicle(color = '#0284c7', variant = 'sedan') {
  const car = new THREE.Group();
  const paintMat = new THREE.MeshStandardMaterial({ color, roughness: 0.17, metalness: 0.54 });

  if (variant === 'bus') {
    const w = 2.28;
    const len = 7.35;
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(w + 0.04, 0.36, len + 0.12), M.chassis);
    chassis.position.y = 0.43;
    car.add(chassis);

    const body = new THREE.Mesh(new THREE.BoxGeometry(w, 1.82, len), paintMat);
    body.position.y = 1.4;
    body.castShadow = true;
    car.add(body);

    // Curved front header cap & aerodynamic roof crown
    const roofCrown = new THREE.Mesh(new THREE.BoxGeometry(w - 0.16, 0.14, len - 0.3), M.warmStone);
    roofCrown.position.y = 2.36;
    car.add(roofCrown);

    // Panoramic dark tinted passenger window band + pillars
    const glassBand = new THREE.Mesh(
      new THREE.BoxGeometry(w + 0.04, 0.84, len - 0.72),
      new THREE.MeshStandardMaterial({
        color: '#081629',
        emissive: '#bae6fd',
        emissiveIntensity: 0.32,
        roughness: 0.08,
        metalness: 0.68
      })
    );
    glassBand.position.set(0, 1.58, -0.04);
    car.add(glassBand);

    for (let z = -2.4; z <= 2.4; z += 1.2) {
      const mullion = new THREE.Mesh(new THREE.BoxGeometry(w + 0.06, 0.86, 0.09), M.chassis);
      mullion.position.set(0, 1.58, z);
      car.add(mullion);
    }

    // Sloped front panoramic windshield & glowing LED route destination display
    const frontGlass = new THREE.Mesh(new THREE.BoxGeometry(w - 0.18, 0.98, 0.09), M.autoGlass);
    frontGlass.position.set(0, 1.52, len / 2 + 0.02);
    frontGlass.rotation.x = -0.05;
    car.add(frontGlass);

    const destSign = new THREE.Mesh(
      new THREE.BoxGeometry(1.58, 0.24, 0.1),
      new THREE.MeshStandardMaterial({ color: '#fde047', emissive: '#f59e0b', emissiveIntensity: 1.3 })
    );
    destSign.position.set(0, 2.12, len / 2 + 0.03);
    car.add(destSign);

    // Rooftop Dual AC Pods + Battery Hybrid Pack
    [-1.55, 1.15].forEach((az) => {
      const ac = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.26, 1.6), M.stoneBase);
      ac.position.set(0, 2.5, az);
      car.add(ac);
    });

    // Hanging transit rabbit-ear side mirrors
    [-w / 2 - 0.12, w / 2 + 0.12].forEach((mx) => {
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.05, 0.22), M.chassis);
      arm.position.set(mx * 0.92, 1.88, len / 2 - 0.02);
      car.add(arm);
      const mir = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.36, 0.14), M.chassis);
      mir.position.set(mx, 1.7, len / 2 + 0.06);
      car.add(mir);
    });

    [-0.82, 0.82].forEach((lx) => {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.18, 0.08), M.headlight);
      hl.position.set(lx, 0.68, len / 2 + 0.05);
      car.add(hl);
      const drl = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.05, 0.09), M.drlCyan);
      drl.position.set(lx, 0.8, len / 2 + 0.05);
      car.add(drl);
      const tl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.34, 0.08), M.taillight);
      tl.position.set(lx, 0.84, -len / 2 - 0.05);
      car.add(tl);
    });

    [-w / 2 + 0.03, w / 2 - 0.03].forEach((wx) => {
      [-2.25, 2.28].forEach((wz) => {
        const arch = new THREE.Mesh(G.wheelArchTruck, M.wheelWell);
        arch.rotation.z = Math.PI / 2;
        arch.position.set(wx * 0.96, 0.42, wz);
        car.add(arch);

        const wh = createDetailedWheel(true);
        wh.position.set(wx, 0.39, wz);
        car.add(wh);
      });
    });
    return car;
  }

  // Sculpted Aerodynamic Fastback Sedan or Luxury SUV!
  const isSuv = variant === 'suv';
  const w = isSuv ? 1.9 : 1.8;
  const len = isSuv ? 4.28 : 4.12;

  const lowerBody = new THREE.Mesh(isSuv ? G.suvBody : G.sedanBody, paintMat);
  lowerBody.castShadow = true;
  car.add(lowerBody);

  // Lower carbon/black aero splitter, side rocker skirts & rear diffuser
  const skirt = new THREE.Mesh(new THREE.BoxGeometry(w + 0.02, 0.12, len - 0.12), M.chassis);
  skirt.position.y = 0.32;
  car.add(skirt);

  // Sloped glass greenhouse + painted roof panel + panoramic dark glass sunroof
  const cabinGlass = new THREE.Mesh(isSuv ? G.suvCabin : G.sedanCabin, M.autoGlass);
  car.add(cabinGlass);

  const roofY = isSuv ? 1.56 : 1.35;
  const roofLen = isSuv ? 1.94 : 1.18;
  const roofZ = isSuv ? -0.52 : -0.18;
  const roofCap = new THREE.Mesh(new THREE.BoxGeometry(w - 0.36, 0.055, roofLen), paintMat);
  roofCap.position.set(0, roofY, roofZ);
  car.add(roofCap);

  const sunroof = new THREE.Mesh(new THREE.BoxGeometry(w - 0.62, 0.062, roofLen * 0.56), M.autoGlass);
  sunroof.position.set(0, roofY + 0.005, roofZ + 0.08);
  car.add(sunroof);

  // Shark-fin roof GPS antenna
  const sharkFin = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.16, 4), paintMat);
  sharkFin.position.set(0, roofY + 0.08, roofZ - roofLen * 0.38);
  sharkFin.rotation.x = -0.35;
  car.add(sharkFin);

  if (isSuv) {
    [-w * 0.33, w * 0.33].forEach((rx) => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.055, roofLen - 0.2), M.chrome);
      rail.position.set(rx, roofY + 0.045, roofZ);
      car.add(rail);
    });
  } else {
    const spoiler = new THREE.Mesh(new THREE.BoxGeometry(w - 0.22, 0.05, 0.2), M.chassis);
    spoiler.position.set(0, 0.92, -len / 2 + 0.14);
    car.add(spoiler);
  }

  // Sculpted front hexagon grille, chrome emblem, LED headlights + DRL strips + license plates
  const frontZ = len / 2 - 0.02;
  const grille = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.26, 0.08), M.chassis);
  grille.position.set(0, 0.52, frontZ);
  car.add(grille);
  const grilleTrim = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.045, 0.09), M.chrome);
  grilleTrim.position.set(0, 0.65, frontZ);
  car.add(grilleTrim);

  const frontPlate = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.11, 0.09), M.plateWhite);
  frontPlate.position.set(0, 0.41, frontZ + 0.01);
  car.add(frontPlate);

  [-w * 0.34, w * 0.34].forEach((lx) => {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.11, 0.09), M.headlight);
    hl.position.set(lx, 0.63, frontZ - 0.02);
    hl.rotation.y = lx > 0 ? -0.14 : 0.14;
    car.add(hl);

    const drl = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.035, 0.1), M.drlCyan);
    drl.position.set(lx, 0.69, frontZ - 0.02);
    drl.rotation.y = lx > 0 ? -0.14 : 0.14;
    car.add(drl);
  });

  // Full-width cyber LED rear lightbar + dual chrome exhaust tips
  const rearZ = -len / 2 + 0.03;
  const rearBar = new THREE.Mesh(new THREE.BoxGeometry(w - 0.22, 0.1, 0.08), M.taillight);
  rearBar.position.set(0, isSuv ? 0.82 : 0.74, rearZ);
  car.add(rearBar);

  [-0.52, 0.52].forEach((ex) => {
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.16, 8), M.chrome);
    pipe.rotation.x = Math.PI / 2;
    pipe.position.set(ex, 0.34, rearZ - 0.04);
    car.add(pipe);
  });

  // Side mirrors & chrome door handles
  [-1, 1].forEach((side) => {
    const mir = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.09, 0.14), paintMat);
    mir.position.set(side * (w / 2 + 0.05), isSuv ? 1.02 : 0.9, 0.58);
    car.add(mir);

    [-0.45, 0.28].forEach((hz) => {
      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.035, 0.16), M.chrome);
      handle.position.set(side * (w / 2 + 0.005), isSuv ? 0.86 : 0.76, hz);
      car.add(handle);
    });
  });

  // 4 Recessed Wheel Arches + 5-Spoke Alloy Wheels
  const wheelZ = isSuv ? [-1.32, 1.32] : [-1.28, 1.28];
  [-w / 2 + 0.02, w / 2 - 0.02].forEach((wx) => {
    wheelZ.forEach((wz) => {
      const arch = new THREE.Mesh(G.wheelArchCar, M.wheelWell);
      arch.rotation.z = Math.PI / 2;
      arch.position.set(wx * 0.96, 0.34, wz);
      car.add(arch);

      const wh = createDetailedWheel(false);
      wh.position.set(wx, 0.32, wz);
      car.add(wh);
    });
  });

  return car;
}

/**
 * Realistic Euro-Aero Container Semi-Truck / Heavy Logistics Box Truck
 */
export function createDetailedHeavyTruck({
  kind = 'semi',
  cabColor = '#0284c7',
  cargoColor = '#f97316',
  ringColor = '#22d3ee',
  cargoSideTex = null
}) {
  const root = new THREE.Group();
  const cabMat = new THREE.MeshStandardMaterial({ color: cabColor, roughness: 0.18, metalness: 0.48 });
  const cargoMat = cargoSideTex
    ? new THREE.MeshStandardMaterial({ map: cargoSideTex, roughness: 0.3 })
    : new THREE.MeshStandardMaterial({ color: cargoColor, roughness: 0.34, metalness: 0.24 });

  const isSemi = kind === 'semi';
  const cabZ = isSemi ? 3.48 : 2.32;

  // Heavy steel twin-rail chassis + fifth-wheel coupler + trailer landing legs
  const chassisLen = isSemi ? 8.5 : 6.35;
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.32, chassisLen), M.chassis);
  chassis.position.set(0, 0.56, isSemi ? 0.08 : -0.1);
  root.add(chassis);

  if (isSemi) {
    const fifthWheel = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.58, 0.1, 14), M.darkSteel);
    fifthWheel.position.set(0, 0.76, cabZ - 1.35);
    root.add(fifthWheel);

    [-0.78, 0.78].forEach((lx) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.55, 0.12), M.darkSteel);
      leg.position.set(lx, 0.55, 0.85);
      root.add(leg);
    });
  }

  // Twin polished aluminum fuel tanks + side underrun safety bars
  [-1.02, 1.02].forEach((tx) => {
    const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 1.28, 14), M.alloy);
    tank.rotation.x = Math.PI / 2;
    tank.position.set(tx, 0.58, cabZ - 1.02);
    root.add(tank);

    // Cab boarding footsteps
    [0.52, 0.78].forEach((sy) => {
      const step = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.04, 0.52), M.alloy);
      step.position.set(tx * 1.09, sy, cabZ + 0.35);
      root.add(step);
    });
  });

  // Sculpted Aerodynamic Euro Tractor Cab!
  const cab = new THREE.Mesh(G.euroTruckCab, cabMat);
  cab.position.set(0, 0, cabZ);
  cab.castShadow = true;
  root.add(cab);

  // Sloped front panoramic windshield & side driver/passenger door windows
  const windshield = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.84, 0.1), M.autoGlass);
  windshield.position.set(0, 1.98, cabZ + 0.97);
  windshield.rotation.x = -0.14;
  root.add(windshield);

  [-1.15, 1.15].forEach((sx) => {
    const sideWin = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.72, 0.95), M.autoGlass);
    sideWin.position.set(sx, 1.96, cabZ + 0.28);
    root.add(sideWin);
  });

  // Front heavy bumper, license plate, multi-bar chrome radiator grille & sun visor with 5 amber marker LEDs
  const frontBumper = new THREE.Mesh(new THREE.BoxGeometry(2.36, 0.44, 0.26), M.chassis);
  frontBumper.position.set(0, 0.66, cabZ + 1.02);
  root.add(frontBumper);

  const plate = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.12, 0.06), M.plateWhite);
  plate.position.set(0, 0.58, cabZ + 1.16);
  root.add(plate);

  const grillePlate = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.82, 0.08), M.chassis);
  grillePlate.position.set(0, 1.2, cabZ + 1.05);
  root.add(grillePlate);
  for (let b = 0; b < 5; b++) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(1.34, 0.055, 0.1), M.chrome);
    bar.position.set(0, 0.92 + b * 0.14, cabZ + 1.06);
    root.add(bar);
  }

  const visor = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.13, 0.28), M.darkSteel);
  visor.position.set(0, 2.46, cabZ + 0.96);
  root.add(visor);
  [-0.7, -0.35, 0, 0.35, 0.7].forEach((mx) => {
    const marker = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.05, 0.06), M.amberLight);
    marker.position.set(mx, 2.54, cabZ + 0.98);
    root.add(marker);
  });

  // Heavy-duty dual-arm side mirrors & twin chrome vertical exhaust stacks
  [-1.25, 1.25].forEach((mx) => {
    const mirror = new THREE.Mesh(G.mirrorBox, M.darkSteel);
    mirror.position.set(mx, 1.96, cabZ + 0.7);
    root.add(mirror);
  });
  if (isSemi) {
    [-0.98, 0.98].forEach((ex) => {
      const stack = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 2.5, 10), M.chrome);
      stack.position.set(ex, 1.98, cabZ - 1.12);
      root.add(stack);
    });
  }

  // Container / Box Cargo Body with 3D corrugated ribs, corner castings & chrome rear barn-door lock rods
  const cargoLen = isSemi ? 6.55 : 4.42;
  const cargoZ = isSemi ? -1.06 : -1.1;
  const whiteMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.32 });
  const cargoMats = cargoSideTex
    ? [cargoMat, cargoMat, whiteMat, whiteMat, whiteMat, whiteMat]
    : cargoMat;

  const cargo = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.44, cargoLen), cargoMats);
  cargo.position.set(0, 1.96, cargoZ);
  cargo.castShadow = true;
  root.add(cargo);

  if (!cargoSideTex) {
    const ribCount = isSemi ? 9 : 6;
    for (let r = 0; r < ribCount; r++) {
      const rz = cargoZ - cargoLen / 2 + 0.45 + (r / (ribCount - 1)) * (cargoLen - 0.9);
      const rib = new THREE.Mesh(new THREE.BoxGeometry(2.46, 2.26, 0.085), cargoMat);
      rib.position.set(0, 1.96, rz);
      root.add(rib);
    }
  }

  [-0.44, 0.44].forEach((rx) => {
    const lockRod = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.28, 8), M.chrome);
    lockRod.position.set(rx, 1.96, cargoZ - cargoLen / 2 - 0.03);
    root.add(lockRod);
  });

  // Rear steel underrun bumper & rubber mudflaps
  const rearUnderrun = new THREE.Mesh(new THREE.BoxGeometry(2.32, 0.18, 0.14), M.darkSteel);
  rearUnderrun.position.set(0, 0.56, cargoZ - cargoLen / 2 - 0.02);
  root.add(rearUnderrun);

  // Glowing side brand accent strip & roof GPS dome
  const stripeMat = new THREE.MeshStandardMaterial({ color: ringColor, emissive: ringColor, emissiveIntensity: 0.95 });
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(2.47, 0.22, cargoLen - 0.24), stripeMat);
  stripe.position.set(0, 2.16, cargoZ);
  root.add(stripe);

  const gpsBeacon = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), new THREE.MeshBasicMaterial({ color: ringColor }));
  gpsBeacon.position.set(0, 3.12, cabZ - 0.18);
  root.add(gpsBeacon);

  // Headlights, blinker & rear taillights
  const blinkerMat = M.amberLight.clone();
  [-0.8, 0.8].forEach((lx) => {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.18, 0.08), M.headlight);
    hl.position.set(lx, 0.84, cabZ + 1.12);
    root.add(hl);

    const bl = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, 0.08), blinkerMat);
    bl.position.set(lx * 1.18, 0.84, cabZ + 1.11);
    root.add(bl);

    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.16, 0.08), M.taillight);
    tl.position.set(lx, 0.56, cargoZ - cargoLen / 2 - 0.08);
    root.add(tl);
  });

  // Multi-axle detailed dual wheels + front wheel-arch fenders
  const wheelZ = isSemi ? [cabZ + 0.12, cabZ - 1.35, cargoZ - 1.75, cargoZ - 2.65] : [cabZ + 0.08, cargoZ - 0.95, cargoZ - 1.9];
  const wheels = [];
  [-1.12, 1.12].forEach((wx) => {
    const arch = new THREE.Mesh(G.wheelArchTruck, M.wheelWell);
    arch.rotation.z = Math.PI / 2;
    arch.position.set(wx * 0.95, 0.44, wheelZ[0]);
    root.add(arch);

    wheelZ.forEach((wz) => {
      const wh = createDetailedWheel(true);
      wh.position.set(wx, 0.39, wz);
      root.add(wh);
      wheels.push(wh);
    });
  });

  return { root, wheels, blinkerMat, gpsBeacon };
}

/**
 * Realistic Sprinter-Style Aero Express Delivery Van
 */
export function createDetailedExpressVan(accent = '#22d3ee') {
  const g = new THREE.Group();
  const whiteMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.2, metalness: 0.28 });
  const accentMat = new THREE.MeshStandardMaterial({ color: accent, emissive: accent, emissiveIntensity: 0.68 });

  const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.22, 4.58), M.chassis);
  chassis.position.y = 0.38;
  g.add(chassis);

  // Rear high-roof cargo body + sculpted extruded aero cab front!
  const cargo = new THREE.Mesh(new THREE.BoxGeometry(1.96, 1.72, 2.94), whiteMat);
  cargo.position.set(0, 1.24, -0.72);
  cargo.castShadow = true;
  g.add(cargo);

  const aeroCab = new THREE.Mesh(G.vanCab, whiteMat);
  aeroCab.castShadow = true;
  g.add(aeroCab);

  // Sloped windshield + side cab windows + sliding door track
  const windshield = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.84, 0.08), M.autoGlass);
  windshield.position.set(0, 1.48, 1.84);
  windshield.rotation.x = -0.68;
  g.add(windshield);

  [-0.99, 0.99].forEach((sx) => {
    const sideWin = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.56, 0.78), M.autoGlass);
    sideWin.position.set(sx, 1.44, 1.18);
    g.add(sideWin);

    const doorTrack = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.04, 1.45), M.darkSteel);
    doorTrack.position.set(sx, 1.18, -0.25);
    g.add(doorTrack);

    const mir = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.22, 0.1), M.chassis);
    mir.position.set(sx * 1.08, 1.38, 1.54);
    g.add(mir);
  });

  const grille = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.28, 0.08), M.chassis);
  grille.position.set(0, 0.68, 2.36);
  g.add(grille);

  const stripe = new THREE.Mesh(new THREE.BoxGeometry(2.01, 0.24, 2.96), accentMat);
  stripe.position.set(0, 1.16, -0.72);
  g.add(stripe);

  const roofBeacon = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.14, 0.24), accentMat);
  roofBeacon.position.set(0, 2.14, 0.62);
  g.add(roofBeacon);

  [-0.72, 0.72].forEach((lx) => {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.14, 0.08), M.headlight);
    hl.position.set(lx, 0.76, 2.36);
    g.add(hl);
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.42, 0.07), M.taillight);
    tl.position.set(lx, 1.02, -2.2);
    g.add(tl);
  });

  [-0.95, 0.95].forEach((wx) => {
    [-1.34, 1.42].forEach((wz) => {
      const arch = new THREE.Mesh(G.wheelArchCar, M.wheelWell);
      arch.rotation.z = Math.PI / 2;
      arch.position.set(wx * 0.96, 0.34, wz);
      g.add(arch);

      const wh = createDetailedWheel(false);
      wh.position.set(wx, 0.32, wz);
      g.add(wh);
    });
  });

  return g;
}

/**
 * Botanical Urban Trees (Multi-Branch Canopy Oak, Layered Cypress Pine, Flowering Sakura, Golden Cassia)
 * With stone curb tree-pit, exposed root flare, flowering under-bushes & organic multi-cluster canopy!
 */
const LEAF_PALETTES = [
  ['#15803d', '#22c55e', '#166534'],
  ['#1e7e34', '#4ade80', '#14532d'],
  ['#ec4899', '#f9a8d4', '#db2777'], // Sakura Cherry Pink
  ['#eab308', '#fde047', '#ca8a04']  // Golden Royal Cassia
];
const LEAF_MAT_CACHE = LEAF_PALETTES.map((cols) =>
  cols.map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.65 }))
);

export function createDetailedUrbanTree(scale = 1, variant = 0, withPit = true) {
  const g = new THREE.Group();
  const species = variant % 4;
  const mats = LEAF_MAT_CACHE[variant % LEAF_MAT_CACHE.length];

  if (withPit) {
    const pitRim = new THREE.Mesh(new THREE.CylinderGeometry(0.74, 0.8, 0.16, 12), M.curbStone);
    pitRim.position.y = 0.08;
    g.add(pitRim);
    const soil = new THREE.Mesh(new THREE.CylinderGeometry(0.64, 0.64, 0.18, 12), M.soil);
    soil.position.y = 0.09;
    g.add(soil);

    // Lush low ornamental shrubs around tree base
    for (let b = 0; b < 4; b++) {
      const a = (b / 4) * Math.PI * 2 + variant * 0.4;
      const shrub = new THREE.Mesh(new THREE.DodecahedronGeometry(0.2, 0), LEAF_MAT_CACHE[(variant + b) % 4][1]);
      shrub.position.set(Math.cos(a) * 0.42, 0.2, Math.sin(a) * 0.42);
      g.add(shrub);
    }
  }

  if (species === 1) {
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.24, 2.3, 8), M.barkDark);
    trunk.position.y = 1.15;
    g.add(trunk);

    [
      [1.82, 1.4, 1.55],
      [2.65, 1.14, 1.42],
      [3.42, 0.86, 1.28],
      [4.08, 0.56, 1.08]
    ].forEach(([y, r, h], idx) => {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(r, h, 10), mats[idx % mats.length]);
      cone.position.y = y;
      cone.castShadow = true;
      g.add(cone);
    });
  } else {
    const useLeaves = species === 2 ? LEAF_MAT_CACHE[2] : species === 3 ? LEAF_MAT_CACHE[3] : LEAF_MAT_CACHE[variant % 2];
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.31, 1.92, 8), M.barkDark);
    trunk.position.y = 0.96;
    trunk.castShadow = true;
    g.add(trunk);

    const branches = [
      [-0.44, 1.88, 0.28, 0.44, -0.26, 0.96],
      [0.46, 1.92, -0.26, -0.46, 0.24, 0.98],
      [0.06, 1.98, -0.44, -0.08, 0.44, 0.92]
    ];
    branches.forEach(([bx, by, bz, rz, rx, bl]) => {
      const limb = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.115, bl, 6), M.barkDark);
      limb.position.set(bx * 0.55, by, bz * 0.55);
      limb.rotation.set(rx, 0, rz);
      g.add(limb);
    });

    [
      [0, 2.72, 0, 1.18],
      [-0.74, 2.34, 0.44, 0.88],
      [0.76, 2.4, -0.38, 0.9],
      [0.14, 2.38, -0.72, 0.84],
      [-0.3, 2.46, -0.26, 0.92],
      [0.42, 2.44, 0.58, 0.82],
      [0.05, 3.42, 0.08, 0.84]
    ].forEach(([cx, cy, cz, cr], i) => {
      const puff = new THREE.Mesh(new THREE.DodecahedronGeometry(cr, 1), useLeaves[i % useLeaves.length]);
      puff.scale.y = 0.82;
      puff.position.set(cx, cy, cz);
      puff.castShadow = true;
      g.add(puff);
    });
  }

  g.scale.setScalar(scale);
  return g;
}

export function createDetailedPalmTree(scale = 1) {
  const g = new THREE.Group();
  const frondMat = LEAF_MAT_CACHE[0][0];
  const coconutMat = new THREE.MeshStandardMaterial({ color: '#451a03', roughness: 0.8 });

  for (let s = 0; s < 6; s++) {
    const seg = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18 - s * 0.013, 0.215 - s * 0.013, 0.95, 8),
      M.barkPalm
    );
    seg.position.set(s * s * 0.018, 0.48 + s * 0.86, 0);
    seg.rotation.z = -s * 0.025;
    g.add(seg);
  }

  const topX = 0.36;
  const topY = 5.32;
  for (let c = 0; c < 4; c++) {
    const ca = (c / 4) * Math.PI * 2;
    const nut = new THREE.Mesh(new THREE.SphereGeometry(0.12, 7, 7), coconutMat);
    nut.position.set(topX + Math.cos(ca) * 0.16, topY - 0.18, Math.sin(ca) * 0.16);
    g.add(nut);
  }

  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const holder = new THREE.Group();
    holder.position.set(topX, topY, 0);
    holder.rotation.y = a;

    const inner = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.05, 0.36), frondMat);
    inner.position.set(0.7, 0.16, 0);
    inner.rotation.z = 0.22;
    holder.add(inner);

    const outer = new THREE.Mesh(new THREE.ConeGeometry(0.25, 1.55, 4), frondMat);
    outer.position.set(1.85, -0.22, 0);
    outer.rotation.z = -Math.PI / 2 - 0.46;
    holder.add(outer);

    g.add(holder);
  }

  g.scale.setScalar(scale);
  return g;
}

/**
 * Ornate Classical/Modern Double-Globe Boulevard Streetlamp
 */
export function createOrnateStreetLamp({ doubleArm = false, height = 4.6 } = {}) {
  const g = new THREE.Group();

  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.28, 0.65, 10), M.bronzeDark);
  plinth.position.y = 0.325;
  g.add(plinth);

  const goldCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.21, 0.14, 10), M.brass);
  goldCollar.position.y = 0.7;
  g.add(goldCollar);

  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.11, height - 0.7, 10), M.bronzeDark);
  shaft.position.y = 0.7 + (height - 0.7) / 2;
  shaft.castShadow = true;
  g.add(shaft);

  const arms = doubleArm ? [-1, 1] : [1];
  arms.forEach((dir) => {
    const bracket = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.035, 6, 14, Math.PI * 0.75), M.bronzeDark);
    bracket.position.set(0, height - 0.22, dir * 0.44);
    bracket.rotation.y = Math.PI / 2;
    if (dir < 0) bracket.rotation.z = Math.PI;
    g.add(bracket);

    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.16, 10), M.brass);
    cap.position.set(0, height + 0.34, dir * 0.84);
    g.add(cap);

    const globe = new THREE.Mesh(new THREE.SphereGeometry(0.19, 12, 10), M.warmLamp);
    globe.position.set(0, height + 0.14, dir * 0.84);
    g.add(globe);
  });

  return g;
}

/**
 * Realistic Cast-Iron & Warm Teak Park Bench with Slatted Seat, Angled Backrest & Armrests
 */
export function createParkBenchWithBackrest() {
  const g = new THREE.Group();
  [-0.92, 0, 0.92].forEach((lx) => {
    const legF = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.44, 0.07), M.bronzeDark);
    legF.position.set(lx, 0.22, 0.22);
    g.add(legF);

    const legB = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.88, 0.07), M.bronzeDark);
    legB.position.set(lx, 0.44, -0.2);
    legB.rotation.x = -0.14;
    g.add(legB);

    if (lx !== 0) {
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.05, 0.5), M.bronzeDark);
      arm.position.set(lx, 0.62, 0.02);
      g.add(arm);
    }
  });

  // 3 seat wood slats + 3 angled backrest wood slats
  [-0.12, 0.04, 0.2].forEach((sz) => {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(2.12, 0.045, 0.13), M.teakWood);
    slat.position.set(0, 0.45, sz);
    slat.castShadow = true;
    g.add(slat);
  });

  [0.58, 0.72, 0.86].forEach((by, idx) => {
    const backSlat = new THREE.Mesh(new THREE.BoxGeometry(2.12, 0.11, 0.04), M.teakWood);
    backSlat.position.set(0, by, -0.2 - idx * 0.02);
    backSlat.rotation.x = -0.14;
    g.add(backSlat);
  });

  return g;
}

/**
 * Modern Architectural Glass Transit Bus Stop Shelter with Glowing Route Map Lightbox
 */
export function createGlassBusShelter() {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.1, 1.9), M.stoneBase);
  base.position.y = 0.05;
  g.add(base);

  [-1.95, 1.95].forEach((px) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 2.55, 10), M.darkSteel);
    post.position.set(px, 1.32, -0.68);
    g.add(post);
  });

  const backGlass = new THREE.Mesh(new THREE.BoxGeometry(3.82, 2.15, 0.05), M.shelterGlass);
  backGlass.position.set(0, 1.28, -0.68);
  g.add(backGlass);

  // Curved cantilevered solar-glass canopy roof
  const roof = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.12, 1.95), M.darkSteel);
  roof.position.set(0, 2.6, -0.05);
  roof.rotation.x = 0.08;
  g.add(roof);

  const roofAccent = new THREE.Mesh(new THREE.BoxGeometry(4.54, 0.05, 0.12), M.drlCyan);
  roofAccent.position.set(0, 2.68, 0.9);
  g.add(roofAccent);

  // Illuminated Digital Transit Timetable / Ad Lightbox on right side
  const adFrame = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.1, 1.25), M.darkSteel);
  adFrame.position.set(2.02, 1.25, -0.1);
  g.add(adFrame);
  const adGlow = new THREE.Mesh(
    new THREE.BoxGeometry(0.17, 1.82, 1.05),
    new THREE.MeshStandardMaterial({ color: '#38bdf8', emissive: '#0284c7', emissiveIntensity: 0.95 })
  );
  adGlow.position.set(2.02, 1.25, -0.1);
  g.add(adGlow);

  const bench = createParkBenchWithBackrest();
  bench.scale.setScalar(0.82);
  bench.position.set(-0.35, 0.08, -0.36);
  g.add(bench);

  return g;
}

/**
 * Contemporary European Glass & White-Concrete Park Pavilion (replaces Oriental Pagoda!)
 * Features cantilevered monolithic white concrete canopy, warm cedar-wood slatted ceiling soffit,
 * charcoal-slate stone piers, frameless glass windscreens & warm architectural recessed spotlights!
 */
export function createOctagonalPagodaGazebo() {
  const g = new THREE.Group();
  const whiteMat = new THREE.MeshStandardMaterial({ color: '#d4cbbd', roughness: 0.56, metalness: 0.05 });
  const slateMat = new THREE.MeshStandardMaterial({ color: '#46505c', roughness: 0.58, metalness: 0.16 });

  // Stepped white architectural concrete terrace plinth + teak wood floor deck
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.38, 6.8), whiteMat);
  plinth.position.y = 0.19;
  g.add(plinth);

  const floorDeck = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.08, 6.2), M.teakWood);
  floorDeck.position.y = 0.42;
  g.add(floorDeck);

  // 4 Sculpted Charcoal-Slate Corner Structural Piers
  [[-2.75, -2.75], [2.75, -2.75], [-2.75, 2.75], [2.75, 2.75]].forEach(([px, pz]) => {
    const pier = new THREE.Mesh(new THREE.BoxGeometry(0.46, 3.1, 0.46), slateMat);
    pier.position.set(px, 1.98, pz);
    pier.castShadow = true;
    g.add(pier);

    // Warm architectural uplight sconce on each pier
    const sconce = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.28, 0.16), M.warmLamp);
    sconce.position.set(px * 0.9, 1.65, pz * 0.9);
    g.add(sconce);
  });

  // Frameless glass perimeter balustrades on East & West sides (North/South open for bridges)
  [-2.95, 2.95].forEach((gx) => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.92, 5.4), M.shelterGlass);
    rail.position.set(gx, 0.92, 0);
    g.add(rail);
  });

  // Cantilevered White Concrete Floating Roof Slab + Warm Cedar-Wood Slatted Underside Soffit
  const soffit = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.12, 7.2), M.teakWood);
  soffit.position.y = 3.52;
  g.add(soffit);

  const roofSlab = new THREE.Mesh(new THREE.BoxGeometry(7.9, 0.42, 7.9), whiteMat);
  roofSlab.position.y = 3.78;
  roofSlab.castShadow = true;
  g.add(roofSlab);

  // Minimalist European Rooftop Louver Pergola Frame + Warm Recessed Downlights
  for (let i = -3; i <= 3; i++) {
    const louver = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.12, 0.14), M.teakWood);
    louver.position.set(0, 4.06, i * 0.95);
    g.add(louver);
  }

  [[-1.6, -1.6], [1.6, -1.6], [-1.6, 1.6], [1.6, 1.6]].forEach(([lx, lz]) => {
    const spot = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.04, 10), M.warmLamp);
    spot.position.set(lx, 3.45, lz);
    g.add(spot);
  });

  return g;
}

/**
 * Sleek Luxury Flybridge Marina Yacht / Cruiser Speedboat
 */
export function createLuxurySpeedboat(accent = '#38bdf8') {
  const g = new THREE.Group();
  const hullWhite = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.16, metalness: 0.25 });
  const accentMat = new THREE.MeshStandardMaterial({ color: accent, emissive: accent, emissiveIntensity: 0.45, roughness: 0.22 });

  // Sculpted V-bow & main cruiser hull
  const aftHull = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.92, 4.4), hullWhite);
  aftHull.position.set(0, 0.48, -0.8);
  g.add(aftHull);

  const bowCone = new THREE.Mesh(new THREE.ConeGeometry(1.56, 3.2, 4), hullWhite);
  bowCone.rotation.x = Math.PI / 2;
  bowCone.rotation.z = Math.PI / 4;
  bowCone.scale.set(1, 1, 0.6);
  bowCone.position.set(0, 0.52, 2.85);
  g.add(bowCone);

  // Teak aft swim deck & side accent cheatline
  const swimDeck = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.12, 1.1), M.teakWood);
  swimDeck.position.set(0, 0.35, -3.25);
  g.add(swimDeck);

  const stripe = new THREE.Mesh(new THREE.BoxGeometry(2.26, 0.18, 4.6), accentMat);
  stripe.position.set(0, 0.62, -0.6);
  g.add(stripe);

  // Sleek wrap-around panoramic cabin & swept radar arch
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.82, 2.7), M.autoGlass);
  cabin.position.set(0, 1.22, -0.35);
  g.add(cabin);

  const cabinRoof = new THREE.Mesh(new THREE.BoxGeometry(1.84, 0.12, 2.5), hullWhite);
  cabinRoof.position.set(0, 1.66, -0.45);
  g.add(cabinRoof);

  const radarArch = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.85, 0.32), hullWhite);
  radarArch.position.set(0, 2.02, -1.25);
  radarArch.rotation.x = -0.28;
  g.add(radarArch);

  const radarDome = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.3, 0.18, 12), accentMat);
  radarDome.position.set(0, 2.52, -1.36);
  g.add(radarDome);

  return g;
}

/**
 * 4 Distinct Wide Low-to-Mid-Rise Contemporary European Campus Buildings (Calm Matte Palette, ZERO Glare!):
 *   Style 0: Wide Stepped Courtyard Eco-Terrace Hall (warm limestone, walnut soffits & lush green terraces)
 *   Style 1: Broad Twin-Wing European Pavilion linked by a Central Glass Sky-Atrium
 *   Style 2: Wide Octagonal Rotunda Cultural/Business Hall with Champagne-Bronze Louver Rings & Skylight Dome
 *   Style 3: Wide Sloped Zinc-Slate Roof European Boulevard Block with Warm Cedar Loggia & Stone Columns
 */
export function createDetailedSkyscraper({ w, h, d, facadeMat, crownColor = '#b59867', style = 0 }) {
  const g = new THREE.Group();
  const limestone = new THREE.MeshStandardMaterial({ color: '#d2c9ba', roughness: 0.58, metalness: 0.04 });
  const warmTaupe = new THREE.MeshStandardMaterial({ color: '#b8afa0', roughness: 0.6, metalness: 0.05 });
  const walnutMat = new THREE.MeshStandardMaterial({ color: '#7d4e31', roughness: 0.58, metalness: 0.06 });
  const slateRoof = new THREE.MeshStandardMaterial({ color: '#47525e', roughness: 0.5, metalness: 0.28 });
  const champagneMat = new THREE.MeshStandardMaterial({ color: '#b59867', roughness: 0.38, metalness: 0.55 });
  const ecoLeafMat = new THREE.MeshStandardMaterial({ color: '#3b6b3e', roughness: 0.78 });
  const atriumGlass = new THREE.MeshStandardMaterial({ color: '#4c6a7d', roughness: 0.18, metalness: 0.45 });

  // Ground-floor European Arcade Podium with Warm Walnut Soffit & Limestone Cornice
  const podW = w + 1.4;
  const podD = d + 1.4;
  const podBase = new THREE.Mesh(new THREE.BoxGeometry(podW - 0.4, 3.6, podD - 0.4), warmTaupe);
  podBase.position.y = 1.8;
  podBase.castShadow = true;
  g.add(podBase);

  const podSoffit = new THREE.Mesh(new THREE.BoxGeometry(podW + 0.1, 0.14, podD + 0.1), walnutMat);
  podSoffit.position.y = 3.55;
  g.add(podSoffit);

  const podCanopy = new THREE.Mesh(new THREE.BoxGeometry(podW + 0.5, 0.42, podD + 0.5), limestone);
  podCanopy.position.y = 3.82;
  g.add(podCanopy);

  const variant = style % 4;

  if (variant === 0) {
    // STYLE 0: WIDE STEPPED COURTYARD ECO-TERRACE PAVILION (2 broad stepped tiers + green roof terrace!)
    const h1 = h * 0.62;
    const h2 = h * 0.38;

    const t1 = new THREE.Mesh(new THREE.BoxGeometry(w, h1, d), [facadeMat, facadeMat, slateRoof, slateRoof, facadeMat, facadeMat]);
    t1.position.set(0, h1 / 2, 0);
    t1.castShadow = true;
    g.add(t1);

    const deck1 = new THREE.Mesh(new THREE.BoxGeometry(w + 0.8, 0.48, d + 0.8), limestone);
    deck1.position.set(0, h1 + 0.14, 0);
    g.add(deck1);

    // Lush terrace planter hedge along South & East step-back
    const bush1 = new THREE.Mesh(new THREE.BoxGeometry(w * 0.84, 0.82, d * 0.18), ecoLeafMat);
    bush1.position.set(0, h1 + 0.78, d * 0.38);
    g.add(bush1);

    const t2 = new THREE.Mesh(new THREE.BoxGeometry(w * 0.78, h2, d * 0.74), [facadeMat, facadeMat, slateRoof, slateRoof, facadeMat, facadeMat]);
    t2.position.set(-w * 0.06, h1 + h2 / 2, -d * 0.08);
    t2.castShadow = true;
    g.add(t2);

    const crownSoffit = new THREE.Mesh(new THREE.BoxGeometry(w * 0.84, 0.16, d * 0.8), walnutMat);
    crownSoffit.position.set(-w * 0.06, h1 + h2 + 0.08, -d * 0.08);
    g.add(crownSoffit);
    const crownCap = new THREE.Mesh(new THREE.BoxGeometry(w * 0.88, 0.48, d * 0.84), slateRoof);
    crownCap.position.set(-w * 0.06, h1 + h2 + 0.38, -d * 0.08);
    g.add(crownCap);
  } else if (variant === 1) {
    // STYLE 1: BROAD TWIN-WING CAMPUS PAVILION LINKED BY CENTRAL GLASS ATRIUM
    const wingW = w * 0.4;
    const hLeft = h;
    const hRight = h * 0.86;

    const leftWing = new THREE.Mesh(new THREE.BoxGeometry(wingW, hLeft, d * 0.9), [facadeMat, facadeMat, slateRoof, slateRoof, facadeMat, facadeMat]);
    leftWing.position.set(-w * 0.29, hLeft / 2, 0);
    leftWing.castShadow = true;
    g.add(leftWing);

    const rightWing = new THREE.Mesh(new THREE.BoxGeometry(wingW, hRight, d * 0.9), [facadeMat, facadeMat, slateRoof, slateRoof, facadeMat, facadeMat]);
    rightWing.position.set(w * 0.29, hRight / 2, 0);
    rightWing.castShadow = true;
    g.add(rightWing);

    // Pitched slate eaves over each wing
    const roofL = new THREE.Mesh(new THREE.BoxGeometry(wingW + 1.0, 0.55, d * 0.96), slateRoof);
    roofL.position.set(-w * 0.29, hLeft + 0.28, 0);
    g.add(roofL);
    const roofR = new THREE.Mesh(new THREE.BoxGeometry(wingW + 1.0, 0.55, d * 0.96), slateRoof);
    roofR.position.set(w * 0.29, hRight + 0.28, 0);
    g.add(roofR);

    // Broad Central Glass Sky-Atrium Connector between wings
    const bridgeH = Math.max(3.6, h * 0.42);
    const bridgeY = h * 0.56;
    const atrium = new THREE.Mesh(new THREE.BoxGeometry(w * 0.36, bridgeH, d * 0.62), atriumGlass);
    atrium.position.set(0, bridgeY, 0);
    g.add(atrium);
    const bridgeRoof = new THREE.Mesh(new THREE.BoxGeometry(w * 0.4, 0.42, d * 0.68), limestone);
    bridgeRoof.position.set(0, bridgeY + bridgeH / 2 + 0.16, 0);
    g.add(bridgeRoof);
  } else if (variant === 2) {
    // STYLE 2: WIDE OCTAGONAL EUROPEAN ROTUNDA PAVILION WITH CHAMPAGNE LOUVER RINGS & DOME!
    const radius = Math.min(w, d) * 0.54;
    const cylShaft = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 0.95, radius, h, 8),
      [facadeMat, slateRoof, slateRoof]
    );
    cylShaft.rotation.y = Math.PI / 8;
    cylShaft.position.y = h / 2;
    cylShaft.castShadow = true;
    g.add(cylShaft);

    // Horizontal Champagne-Bronze & Limestone Architectural Cornice Rings
    for (let ry = 5.5; ry < h - 1.5; ry += 5.2) {
      const ring = new THREE.Mesh(
        new THREE.CylinderGeometry(radius + 0.45, radius + 0.45, 0.42, 8),
        ry < 8 ? limestone : champagneMat
      );
      ring.rotation.y = Math.PI / 8;
      ring.position.y = ry;
      g.add(ring);
    }

    // Broad Low-Slung Glass & Slate Rotunda Dome Crown
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(radius * 0.82, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.42),
      slateRoof
    );
    dome.scale.set(1, 0.48, 1);
    dome.position.y = h;
    g.add(dome);
  } else {
    // STYLE 3: WIDE SLOPED EUROPEAN MANSARD-SLATE ROOF BLOCK WITH WARM CEDAR LOGGIA!
    const core = new THREE.Mesh(
      new THREE.BoxGeometry(w * 0.96, h, d * 0.96),
      [facadeMat, facadeMat, slateRoof, slateRoof, facadeMat, facadeMat]
    );
    core.position.y = h / 2;
    core.castShadow = true;
    g.add(core);

    // Corner Limestone Architectural Piers
    [[-w / 2, -d / 2], [w / 2, -d / 2], [-w / 2, d / 2], [w / 2, d / 2]].forEach(([cx, cz]) => {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.95, h + 0.4, 0.95), limestone);
      col.position.set(cx, h / 2, cz);
      g.add(col);
    });

    // Warm Walnut Timber Recessed Mid-Level Loggia Band
    const loggiaY = h * 0.56;
    const loggiaWood = new THREE.Mesh(new THREE.BoxGeometry(w + 0.35, 1.4, d + 0.35), walnutMat);
    loggiaWood.position.y = loggiaY;
    g.add(loggiaWood);

    // Classic European Tapered Mansard-Slate Hip Roof (adds refined height without looking boxy!)
    const mansard = new THREE.Mesh(
      new THREE.CylinderGeometry(Math.min(w, d) * 0.48, Math.min(w, d) * 0.7, 3.2, 4),
      slateRoof
    );
    mansard.rotation.y = Math.PI / 4;
    mansard.scale.set(w / Math.min(w, d), 1, d / Math.min(w, d));
    mansard.position.y = h + 1.55;
    g.add(mansard);
  }

  return g;
}

/**
 * Contemporary European Luxury Villa / Modern Minimalist Townhouse (matching User Reference Image!)
 * Features cantilevered crisp white concrete slab frames, dark charcoal-slate stone cladding,
 * warm cedar-wood slatted garage/gate panels, frameless glass terrace balconies,
 * warm recessed soffit downlights & lush overhanging rooftop greenery!
 */
export function createDetailedShophouse(idx = 0, faceDir = 1) {
  const sh = new THREE.Group();
  const stoneShades = ['#9e978e', '#8f969c', '#a89f93', '#8a9196'];
  const stoneMat = new THREE.MeshStandardMaterial({ color: stoneShades[idx % 4], roughness: 0.62, metalness: 0.06 });
  const whiteSlabMat = new THREE.MeshStandardMaterial({ color: '#d4cbbd', roughness: 0.56, metalness: 0.04 });
  const mahoganyMat = new THREE.MeshStandardMaterial({ color: '#7d4e31', roughness: 0.58, metalness: 0.06 });

  const h = 8.4 + (idx % 2) * 1.4;
  const w = 5.95;
  const d = 7.6;

  // Ground floor Warm Taupe Limestone + Upper floor Crisp White Stucco & Mahogany Wood Accents (Akisa Style!)
  const lowerBody = new THREE.Mesh(new THREE.BoxGeometry(w - 0.16, 3.3, d - 0.2), stoneMat);
  lowerBody.position.y = 1.65;
  lowerBody.castShadow = true;
  sh.add(lowerBody);

  const upperBody = new THREE.Mesh(new THREE.BoxGeometry(w - 0.24, h - 3.3, d - 0.24), whiteSlabMat);
  upperBody.position.y = 3.3 + (h - 3.3) / 2;
  upperBody.castShadow = true;
  sh.add(upperBody);

  // Rich Mahogany Conwood Vertical Accent Wall Strip on Right Corner
  const woodAccent = new THREE.Mesh(new THREE.BoxGeometry(1.45, h - 0.4, 0.22), mahoganyMat);
  woodAccent.position.set(w * 0.34, h / 2, (d / 2 - 0.04) * faceDir);
  sh.add(woodAccent);

  // Soaring White Wing Parapet Fin on Left Side (Akisa Signature Silhouette!)
  const wingFin = new THREE.Mesh(new THREE.BoxGeometry(0.36, h + 1.15, d + 0.7), whiteSlabMat);
  wingFin.position.set(-w / 2 - 0.04, (h + 1.15) / 2, 0.25 * faceDir);
  sh.add(wingFin);

  // Cantilevered White Concrete Balcony & Roof Canopy with Mahogany Wood Underside Soffit!
  [3.35, h].forEach((ly, lIdx) => {
    const overhang = lIdx === 0 ? 0.95 : 1.15;
    const slab = new THREE.Mesh(new THREE.BoxGeometry(w + 0.36, 0.38, d + overhang), whiteSlabMat);
    slab.position.set(0, ly, (overhang * 0.38) * faceDir);
    slab.castShadow = true;
    sh.add(slab);

    const soffit = new THREE.Mesh(new THREE.BoxGeometry(w + 0.16, 0.1, d + overhang - 0.14), mahoganyMat);
    soffit.position.set(0, ly - 0.22, (overhang * 0.38) * faceDir);
    sh.add(soffit);
  });

  // Panoramic Black-Framed Warm-Lit Windows + Frameless Glass Terrace Balustrade
  [1.7, 5.6].forEach((fy, fIdx) => {
    const win = new THREE.Mesh(new THREE.BoxGeometry(3.55, 2.35, 0.12), M.shopGlass);
    win.position.set(-0.65, fy, (d / 2 - 0.02) * faceDir);
    sh.add(win);

    if (fIdx === 1) {
      const glassRail = new THREE.Mesh(new THREE.BoxGeometry(w + 0.1, 0.88, 0.06), M.shelterGlass);
      glassRail.position.set(0, 4.02, (d / 2 + 0.78) * faceDir);
      sh.add(glassRail);
    }
  });

  // Hanging Green Trailing Vine Planter Box on Corner Column
  const vineBox = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.45, 0.65), mahoganyMat);
  vineBox.position.set(1.65, 2.55, (d / 2 + 0.18) * faceDir);
  sh.add(vineBox);
  const vine = new THREE.Mesh(new THREE.DodecahedronGeometry(0.45, 0), LEAF_MAT_CACHE[0][1]);
  vine.position.set(1.65, 2.85, (d / 2 + 0.22) * faceDir);
  sh.add(vine);

  return sh;
}
