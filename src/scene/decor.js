import * as THREE from 'three';
import { floorY } from '../data/building.js?v=30';
import { viewState } from '../sim/viewState.js?v=30';
import { buildStylizedPerson } from './characterBuilder.js?v=30';

function makeCanvasTex(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  draw(ctx, w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return { tex, ctx, canvas: c };
}

function createDrone(accent = '#22d3ee') {
  const g = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color: '#0f172a', metalness: 0.6, roughness: 0.3 });
  const armMat = new THREE.MeshStandardMaterial({ color: '#334155', metalness: 0.5, roughness: 0.35 });
  const ledMat = new THREE.MeshStandardMaterial({ color: accent, emissive: accent, emissiveIntensity: 1.6 });
  const rotorMat = new THREE.MeshBasicMaterial({ color: '#cbd5e1', transparent: true, opacity: 0.45 });

  const body = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.28, 0.9), bodyMat);
  g.add(body);
  const top = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 8, 0, Math.PI * 2, 0, Math.PI / 2), ledMat);
  top.position.y = 0.14;
  g.add(top);

  const rotors = [];
  [[0.75, 0.75], [-0.75, 0.75], [0.75, -0.75], [-0.75, -0.75]].forEach(([x, z]) => {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 1.1), armMat);
    arm.position.set(x / 2, 0.05, z / 2);
    arm.rotation.y = Math.atan2(x, z);
    g.add(arm);
    const rotor = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.02, 14), rotorMat);
    rotor.position.set(x, 0.16, z);
    g.add(rotor);
    rotors.push(rotor);
  });

  const parcel = new THREE.Mesh(
    new THREE.BoxGeometry(0.5, 0.4, 0.5),
    new THREE.MeshStandardMaterial({ color: '#d49a5a', roughness: 0.7 })
  );
  parcel.position.y = -0.55;
  g.add(parcel);
  const tape = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.05, 0.12), new THREE.MeshStandardMaterial({ color: '#f5d076' }));
  tape.position.y = -0.36;
  g.add(tape);

  const blink = new THREE.Mesh(new THREE.SphereGeometry(0.07, 6, 6), new THREE.MeshBasicMaterial({ color: '#ef4444' }));
  blink.position.set(0, -0.16, 0.48);
  g.add(blink);

  return { group: g, rotors, blink };
}

function createBird() {
  const g = new THREE.Group();
  const mat = new THREE.MeshBasicMaterial({ color: '#1e293b', side: THREE.DoubleSide });
  const wingGeo = new THREE.BufferGeometry();
  wingGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, 0, -0.25, 0, 0, 0.25, 1.1, 0, 0]), 3));
  const left = new THREE.Mesh(wingGeo, mat);
  const right = new THREE.Mesh(wingGeo, mat);
  right.scale.x = -1;
  g.add(left, right);
  return { group: g, left, right };
}

function createBalloon() {
  const g = new THREE.Group();
  const { tex } = makeCanvasTex(256, 128, (ctx) => {
    const cols = ['#ef4444', '#facc15', '#22d3ee', '#f97316', '#a855f7', '#22c55e', '#ef4444', '#facc15'];
    cols.forEach((c, i) => {
      ctx.fillStyle = c;
      ctx.fillRect(i * 32, 0, 32, 128);
    });
  });
  const envelope = new THREE.Mesh(
    new THREE.SphereGeometry(3.2, 16, 14),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6 })
  );
  envelope.scale.y = 1.2;
  envelope.position.y = 4;
  g.add(envelope);
  const basket = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.9, 1.2), new THREE.MeshStandardMaterial({ color: '#92400e', roughness: 0.8 }));
  g.add(basket);
  const ropeMat = new THREE.LineBasicMaterial({ color: '#57534e' });
  [[0.55, 0.55], [-0.55, 0.55], [0.55, -0.55], [-0.55, -0.55]].forEach(([x, z]) => {
    const geo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(x, 0.4, z), new THREE.Vector3(x * 2.6, 1.6, z * 2.6)]);
    g.add(new THREE.Line(geo, ropeMat));
  });
  return g;
}

function createFlag(drawFn) {
  const { tex } = makeCanvasTex(240, 160, drawFn);
  const geo = new THREE.PlaneGeometry(3, 2, 14, 6);
  const base = geo.attributes.position.array.slice();
  const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: tex, side: THREE.DoubleSide, roughness: 0.7 }));
  return { mesh, geo, base };
}

function createBlossomTree(colors, scale = 1) {
  const g = new THREE.Group();
  const trunkMat = new THREE.MeshStandardMaterial({ color: '#5b3a24', roughness: 0.85 });
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.12 * scale, 0.2 * scale, 1.9 * scale, 7), trunkMat);
  trunk.position.y = 0.95 * scale;
  g.add(trunk);
  [[-0.5, 1.6, 0.4], [0.6, 1.7, -0.2], [0.1, 1.5, -0.6]].forEach(([bx, by, bz]) => {
    const branch = new THREE.Mesh(new THREE.CylinderGeometry(0.05 * scale, 0.08 * scale, 1.1 * scale, 5), trunkMat);
    branch.position.set(bx * 0.5 * scale, by * scale, bz * 0.5 * scale);
    branch.rotation.z = -bx * 0.9;
    branch.rotation.x = bz * 0.9;
    g.add(branch);
  });
  const mats = colors.map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.5, emissive: c, emissiveIntensity: 0.16 }));
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    const r = 0.45 + (i % 3) * 0.32;
    const blossom = new THREE.Mesh(new THREE.IcosahedronGeometry((0.32 + (i % 2) * 0.12) * scale, 0), mats[i % mats.length]);
    blossom.position.set(Math.cos(a) * r * scale, (2.0 + (i % 4) * 0.28) * scale, Math.sin(a) * r * scale);
    g.add(blossom);
  }
  const pot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.55 * scale, 0.42 * scale, 0.6 * scale, 12),
    new THREE.MeshStandardMaterial({ color: '#991b1b', roughness: 0.35 })
  );
  pot.position.y = 0.3 * scale;
  g.add(pot);
  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(0.55 * scale, 0.05 * scale, 6, 18),
    new THREE.MeshStandardMaterial({ color: '#f5d076', metalness: 0.8, roughness: 0.2 })
  );
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.6 * scale;
  g.add(rim);
  return g;
}

function createLantern(glowMat) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 10), glowMat);
  body.scale.y = 1.15;
  g.add(body);
  const capMat = new THREE.MeshStandardMaterial({ color: '#facc15', metalness: 0.7, roughness: 0.25 });
  [0.32, -0.32].forEach((y) => {
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.08, 10), capMat);
    cap.position.y = y;
    g.add(cap);
  });
  const tassel = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.05, 0.3, 6), capMat);
  tassel.position.y = -0.5;
  g.add(tassel);
  return g;
}

function createUmbrella(color) {
  const g = new THREE.Group();
  const canopy = new THREE.Mesh(
    new THREE.ConeGeometry(0.62, 0.32, 10, 1, true),
    new THREE.MeshStandardMaterial({ color, roughness: 0.5, side: THREE.DoubleSide })
  );
  canopy.position.y = 0.55;
  g.add(canopy);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.75, 5), new THREE.MeshStandardMaterial({ color: '#1e293b' }));
  pole.position.y = 0.18;
  g.add(pole);
  return g;
}

/** Creates a circular glowing spark sprite texture for 3D Fireworks. */
function createSparkSpriteTex() {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d');
  const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.35, 'rgba(255,248,200,0.92)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const BILLBOARD_ADS = [
  { title: 'THERMOKĐ 500ML', sub: 'GIỮ NÓNG / LẠNH 24 GIỜ • NẮP LED CẢM ỨNG', bg: ['#0c4a6e', '#0284c7'], accent: '#fde047' },
  { title: 'XUẤT KHẨU TOÀN CẦU', sub: 'TÀU VIỄN DƯƠNG & CHUYÊN CƠ CARGO ĐI 35+ QUỐC GIA', bg: ['#0f172a', '#0284c7'], accent: '#34d399' },
  { title: 'CÔNG TY TMĐT KIÊN ĐỊNH', sub: 'TRỤ SỞ THƯƠNG MẠI ĐIỆN TỬ & 10 AI AGENTS ĐA TẦNG', bg: ['#1e1b4b', '#312e81'], accent: '#fde047' },
  { title: 'FLASH SALE 12.12', sub: 'GIẢM ĐẾN 30% • FREESHIP KHẮP ĐẠI ĐÔ THỊ', bg: ['#7f1d1d', '#ea580c'], accent: '#fef08a' },
  { title: 'GIAO HÀNG 2H', sub: 'TMDT EXPRESS • DRONE, XE ĐIỆN, CẢNG & SÂN BAY', bg: ['#064e3b', '#059669'], accent: '#fde68a' }
];

export function buildDecor(scene) {
  const group = new THREE.Group();
  scene.add(group);
  let currentWeather = 'sunny';
  let manualFireworkTimer = 0;

  // ================= 8 DRONE GIAO HÀNG KHẮP ĐÔ THỊ, CẢNG & SÂN BAY =================
  const drones = [
    { obj: createDrone('#22d3ee'), kind: 'orbit', r: 30, h: 25, speed: 0.32, phase: 0 },
    { obj: createDrone('#fb923c'), kind: 'orbit', r: 38, h: 30, speed: -0.24, phase: 2.1 },
    { obj: createDrone('#34d399'), kind: 'route', from: [24, 9, 5.6], to: [176, 26, -6], speed: 0.055, phase: 0 },
    { obj: createDrone('#facc15'), kind: 'route', from: [24, 9, 4.0], to: [-186, 28, 34], speed: 0.05, phase: 0.35 },
    { obj: createDrone('#a855f7'), kind: 'route', from: [24, 9, 3.0], to: [-57, 24, 128], speed: 0.07, phase: 0.6 },
    { obj: createDrone('#38bdf8'), kind: 'route', from: [24, 9, 6.5], to: [58, 30, -142], speed: 0.065, phase: 0.18 },
    { obj: createDrone('#f43f5e'), kind: 'route', from: [24, 9, 5.0], to: [56, 24, 128], speed: 0.075, phase: 0.8 },
    { obj: createDrone('#10b981'), kind: 'route', from: [24, 9, 4.5], to: [-138, 24, 84], speed: 0.068, phase: 0.45 }
  ];
  drones.forEach((d) => group.add(d.obj.group));

  // ================= ĐÀN CHIM =================
  const flocks = [];
  for (let f = 0; f < 2; f++) {
    const flock = { group: new THREE.Group(), birds: [], r: 70 + f * 40, h: 34 + f * 8, speed: 0.12 + f * 0.04, phase: f * 3 };
    for (let i = 0; i < 7; i++) {
      const b = createBird();
      const row = Math.ceil(i / 2);
      const side = i === 0 ? 0 : i % 2 === 0 ? 1 : -1;
      b.group.position.set(side * row * 1.6, (i % 3) * 0.3, -row * 1.4);
      b.phase = i * 0.7;
      flock.group.add(b.group);
      flock.birds.push(b);
    }
    group.add(flock.group);
    flocks.push(flock);
  }

  // ================= KHINH KHÍ CẦU =================
  const balloons = [
    { mesh: createBalloon(), r: 155, h: 52, speed: 0.025, phase: 0.8 },
    { mesh: createBalloon(), r: 122, h: 42, speed: -0.03, phase: 3.6 },
    { mesh: createBalloon(), r: 215, h: 64, speed: 0.019, phase: 2.1 },
    { mesh: createBalloon(), r: 185, h: 58, speed: -0.022, phase: 5.0 }
  ];
  balloons[1].mesh.scale.setScalar(0.82);
  balloons[3].mesh.scale.setScalar(0.9);
  balloons.forEach((b) => group.add(b.mesh));

  // ================= CỜ TRÊN SÂN THƯỢNG =================
  const roofGroup = new THREE.Group();
  roofGroup.position.y = floorY(3);
  group.add(roofGroup);
  const poleMat = new THREE.MeshStandardMaterial({ color: '#f5d076', metalness: 0.8, roughness: 0.2 });
  const flags = [];
  [
    {
      x: -18.5,
      draw: (ctx, w, h) => {
        ctx.fillStyle = '#da251d';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#ffff00';
        ctx.beginPath();
        const cx = w / 2;
        const cy = h / 2;
        for (let i = 0; i < 5; i++) {
          const a = -Math.PI / 2 + (i * 4 * Math.PI) / 5;
          const px = cx + Math.cos(a) * 46;
          const py = cy + Math.sin(a) * 46;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
      }
    },
    {
      x: 18.5,
      draw: (ctx, w, h) => {
        const g = ctx.createLinearGradient(0, 0, w, h);
        g.addColorStop(0, '#0f172a');
        g.addColorStop(1, '#1e3a8a');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = '#f5d076';
        ctx.lineWidth = 8;
        ctx.strokeRect(4, 4, w - 8, h - 8);
        ctx.fillStyle = '#fde047';
        ctx.font = 'bold 26px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('CÔNG TY TMĐT', w / 2, 72);
        ctx.fillStyle = '#fde68a';
        ctx.font = 'bold 30px sans-serif';
        ctx.fillText('KIÊN ĐỊNH', w / 2, 114);
      }
    }
  ].forEach(({ x, draw }) => {
    const fx = x < 0 ? -20.2 : 20.2;
    const fz = 17.5;
    const plinth = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.42, 0.45, 10),
      new THREE.MeshStandardMaterial({ color: '#c8beac', roughness: 0.58 })
    );
    plinth.position.set(fx, 0.05, fz);
    group.add(plinth);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 8.2, 8), poleMat);
    pole.position.set(fx, 4.1, fz);
    group.add(pole);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), poleMat);
    knob.position.set(fx, 8.25, fz);
    group.add(knob);
    const flag = createFlag(draw);
    flag.mesh.position.set(fx + (fx < 0 ? 1.55 : -1.55), 7.1, fz);
    group.add(flag.mesh);
    flags.push(flag);
  });

  // ================= EUROPEAN ARCHITECTURAL PLANTERS & WARM LANDSCAPE UPLIGHTS (ZERO ORIENTAL LANTERNS!) =================
  const lanternMat = new THREE.MeshStandardMaterial({ color: '#fffbeb', emissive: '#fbbf24', emissiveIntensity: 0.85, roughness: 0.25 });
  const lanterns = [];
  // Warm architectural ground bollard uplights along the European Villa forecourt garden
  for (let i = 0; i < 8; i++) {
    const bollard = new THREE.Group();
    const post = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.09, 0.72, 8),
      new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.65, roughness: 0.3 })
    );
    post.position.y = 0.36;
    bollard.add(post);
    const glowCap = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.18, 8), lanternMat);
    glowCap.position.y = 0.68;
    bollard.add(glowCap);
    bollard.position.set(-18.5 + i * 5.2, -0.16, 17.5);
    group.add(bollard);
  }

  // Subtle warm architectural accent light dots along the outer boulevard garden
  const fairyMat = new THREE.MeshStandardMaterial({ color: '#fef9c3', emissive: '#fde047', emissiveIntensity: 0.65 });

  // ================= HOA ĐĂNG SÔNG NGÂN (FLOATING GOLDEN RIVER LOTUS LANTERNS) =================
  const riverLotusMat = new THREE.MeshStandardMaterial({
    color: '#fef08a',
    emissive: '#f59e0b',
    emissiveIntensity: 1.35,
    roughness: 0.3
  });
  const riverPinkMat = new THREE.MeshStandardMaterial({
    color: '#fbcfe8',
    emissive: '#ec4899',
    emissiveIntensity: 1.15,
    roughness: 0.35
  });
  const riverLanterns = [];
  for (let i = 0; i < 18; i++) {
    const lotus = new THREE.Group();
    const pad = new THREE.Mesh(
      new THREE.CylinderGeometry(0.65, 0.5, 0.08, 10),
      new THREE.MeshStandardMaterial({ color: '#15803d', roughness: 0.6 })
    );
    lotus.add(pad);
    const flame = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.36, 0),
      i % 3 === 0 ? riverPinkMat : riverLotusMat
    );
    flame.position.y = 0.28;
    lotus.add(flame);

    const baseZ = -60 - (i % 6) * 8.2;
    const baseX = -115 + i * 13.5;
    lotus.position.set(baseX, -1.32, baseZ);
    group.add(lotus);
    riverLanterns.push({ mesh: lotus, baseX, baseZ, speed: 0.9 + (i % 4) * 0.25, phase: i * 1.1 });
  }

  // ================= ĐÀI PHUN NƯỚC NGHỆ THUẬT =================
  const JETS = 320;
  const jetPos = new Float32Array(JETS * 3);
  const jetSeed = new Float32Array(JETS * 2);
  for (let i = 0; i < JETS; i++) {
    jetSeed[i * 2] = Math.random();
    jetSeed[i * 2 + 1] = Math.random() * Math.PI * 2;
  }
  const jetGeo = new THREE.BufferGeometry();
  const jetAttr = new THREE.BufferAttribute(jetPos, 3);
  jetAttr.setUsage(THREE.DynamicDrawUsage);
  jetGeo.setAttribute('position', jetAttr);
  const jetMat = new THREE.PointsMaterial({ color: '#bae6fd', size: 0.22, transparent: true, opacity: 0.88, depthWrite: false });
  const jets = new THREE.Points(jetGeo, jetMat);
  jets.position.set(-26.8, -0.18, 16.2);
  jets.frustumCulled = false;
  group.add(jets);

  // ================= ĐÈN CHIẾU BẦU TRỜI SKY-SEARCHLIGHTS & PHÁO HOA NGHỆ THUẬT 3D =================
  const skyBeamsGroup = new THREE.Group();
  const beamMat = new THREE.MeshBasicMaterial({
    color: '#7dd3fc',
    transparent: true,
    opacity: 0.12,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide
  });
  const goldBeamMat = new THREE.MeshBasicMaterial({
    color: '#fde047',
    transparent: true,
    opacity: 0.11,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide
  });
  const skyBeams = [];
  [
    [-19.5, floorY(3) + 0.8, -11.5, beamMat],
    [19.5, floorY(3) + 0.8, -11.5, goldBeamMat],
    [-42, 1.0, -43.5, goldBeamMat],
    [42, 1.0, -43.5, beamMat]
  ].forEach(([bx, by, bz, mat], idx) => {
    const pivot = new THREE.Group();
    pivot.position.set(bx, by, bz);
    const cone = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 0.22, 68, 14, 1, true), mat);
    cone.position.y = 34;
    pivot.add(cone);
    skyBeamsGroup.add(pivot);
    skyBeams.push({ pivot, phase: idx * 1.6 });
  });
  skyBeamsGroup.visible = false;
  group.add(skyBeamsGroup);

  // 4 Multi-Color 3D Sky Firework Bursts over the Riverfront & HQ Skyline!
  const SPARKS_PER_BURST = 130;
  const TOTAL_SPARKS = SPARKS_PER_BURST * 4;
  const fwPos = new Float32Array(TOTAL_SPARKS * 3);
  const fwCol = new Float32Array(TOTAL_SPARKS * 3);
  const fwVel = new Float32Array(TOTAL_SPARKS * 3);

  const BURST_SPECS = [
    { center: [-36, 48, -76], period: 3.4, delay: 0.0, palette: ['#fde047', '#fb923c', '#ffffff'] },
    { center: [0, 58, -88], period: 3.8, delay: 0.95, palette: ['#22d3ee', '#38bdf8', '#fde047'] },
    { center: [38, 50, -74], period: 3.5, delay: 1.85, palette: ['#f472b6', '#c084fc', '#fef08a'] },
    { center: [2, 68, -135], period: 4.1, delay: 2.6, palette: ['#34d399', '#fde047', '#22d3ee'] }
  ];

  const tmpCol = new THREE.Color();
  for (let b = 0; b < 4; b++) {
    const pal = BURST_SPECS[b].palette;
    for (let s = 0; s < SPARKS_PER_BURST; s++) {
      const idx = (b * SPARKS_PER_BURST + s) * 3;
      const u = Math.random();
      const v = Math.random();
      const theta = 2 * Math.PI * u;
      const phi = Math.acos(2 * v - 1);
      const spd = 9.5 + (s % 5) * 3.1;
      fwVel[idx] = Math.sin(phi) * Math.cos(theta) * spd;
      fwVel[idx + 1] = Math.cos(phi) * spd;
      fwVel[idx + 2] = Math.sin(phi) * Math.sin(theta) * spd;

      tmpCol.set(pal[s % pal.length]);
      fwCol[idx] = tmpCol.r;
      fwCol[idx + 1] = tmpCol.g;
      fwCol[idx + 2] = tmpCol.b;
    }
  }

  const fwGeo = new THREE.BufferGeometry();
  const fwPosAttr = new THREE.BufferAttribute(fwPos, 3);
  fwPosAttr.setUsage(THREE.DynamicDrawUsage);
  fwGeo.setAttribute('position', fwPosAttr);
  fwGeo.setAttribute('color', new THREE.BufferAttribute(fwCol, 3));

  const fwMat = new THREE.PointsMaterial({
    size: 1.45,
    map: createSparkSpriteTex(),
    vertexColors: true,
    transparent: true,
    opacity: 0.95,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const fireworksPoints = new THREE.Points(fwGeo, fwMat);
  fireworksPoints.frustumCulled = false;
  fireworksPoints.visible = false;
  group.add(fireworksPoints);

  // ================= 18 NGƯỜI ĐI BỘ SINH ĐỘNG KHẮP ĐẠI LỘ, BỜ SÔNG & CÔNG VIÊN (CHE Ô KHI MƯA) =================
  const walkerSpecs = [
    // Grand Boulevard North & South Sidewalks
    { shirt: '#ef4444', umb: '#ef4444', laneZ: 18.8, x0: -64, span: 112, speed: 1.35, off: 4 },
    { shirt: '#0ea5e9', umb: '#2563eb', laneZ: 18.2, x0: -64, span: 112, speed: 1.55, off: 22 },
    { shirt: '#22c55e', umb: '#facc15', laneZ: 18.8, x0: -64, span: 112, speed: 1.25, off: 48 },
    { shirt: '#f59e0b', umb: '#16a34a', laneZ: 18.2, x0: -64, span: 112, speed: 1.65, off: 74 },
    { shirt: '#a855f7', umb: '#f97316', laneZ: 18.8, x0: -64, span: 112, speed: 1.42, off: 96 },
    { shirt: '#ec4899', umb: '#db2777', laneZ: 29.8, x0: -58, span: 90, speed: 1.38, off: 12 },
    { shirt: '#14b8a6', umb: '#0891b2', laneZ: 30.3, x0: -58, span: 90, speed: 1.5, off: 45 },
    { shirt: '#6366f1', umb: '#7c3aed', laneZ: 29.8, x0: -58, span: 90, speed: 1.28, off: 78 },
    // Riverfront Balustrade Promenade Strollers & Joggers (Z = -48.6..-47.8)
    { shirt: '#f97316', umb: '#ef4444', laneZ: -48.5, x0: -88, span: 76, speed: 1.85, off: 10 },
    { shirt: '#38bdf8', umb: '#0284c7', laneZ: -47.8, x0: -88, span: 76, speed: 1.32, off: 38 },
    { shirt: '#10b981', umb: '#16a34a', laneZ: -48.5, x0: 10, span: 82, speed: 1.45, off: 16 },
    { shirt: '#eab308', umb: '#ca8a04', laneZ: -47.8, x0: 10, span: 82, speed: 1.95, off: 54 },
    { shirt: '#f43f5e', umb: '#db2777', laneZ: -48.2, x0: 10, span: 82, speed: 1.26, off: 72 },
    // Central Botanical Lotus Park & HQ Forecourt Visitors
    { shirt: '#0284c7', umb: '#2563eb', laneZ: 43.2, x0: -30, span: 57, speed: 1.18, off: 8 },
    { shirt: '#d97706', umb: '#f59e0b', laneZ: 42.4, x0: -30, span: 57, speed: 1.3, off: 35 },
    { shirt: '#8b5cf6', umb: '#7c3aed', laneZ: 15.2, x0: -18, span: 32, speed: 1.08, off: 6 },
    { shirt: '#059669', umb: '#10b981', laneZ: 15.8, x0: -18, span: 32, speed: 1.15, off: 22 },
    { shirt: '#e11d48', umb: '#ef4444', laneZ: -17.6, x0: -22, span: 44, speed: 1.35, off: 14 }
  ];
  const walkers = walkerSpecs.map((ws, i) => {
    const p = buildStylizedPerson({ shirtColor: ws.shirt, hairIndex: i % 6, scale: 0.96 });
    const umbrella = createUmbrella(ws.umb);
    umbrella.position.set(0.18, 1.5, 0);
    umbrella.visible = false;
    p.add(umbrella);
    group.add(p);
    return {
      mesh: p,
      umbrella,
      laneZ: ws.laneZ,
      speed: ws.speed,
      offset: ws.off,
      span: ws.span,
      x0: ws.x0
    };
  });

  // ================= BIỂN QUẢNG CÁO LED ĐỘNG =================
  const board = makeCanvasTex(512, 224, () => {});
  const billboardGroup = new THREE.Group();
  const frameMat = new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.6, roughness: 0.3 });
  [-5, 5].forEach((px) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.3, 9, 8), frameMat);
    leg.position.set(px, 4.5, 0);
    billboardGroup.add(leg);
  });
  const frame = new THREE.Mesh(new THREE.BoxGeometry(13.2, 6, 0.45), frameMat);
  frame.position.y = 11.5;
  billboardGroup.add(frame);
  const screenMat = new THREE.MeshStandardMaterial({ map: board.tex, emissiveMap: board.tex, emissive: '#ffffff', emissiveIntensity: 0.85 });
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(12.6, 5.5), screenMat);
  screen.position.set(0, 11.5, 0.24);
  billboardGroup.add(screen);
  billboardGroup.position.set(-48, -0.2, 34);
  billboardGroup.rotation.y = 0.85;
  group.add(billboardGroup);

  const eastBillboard = billboardGroup.clone();
  eastBillboard.position.set(52, -0.2, 34);
  eastBillboard.rotation.y = -0.82;
  group.add(eastBillboard);

  let adIdx = 0;
  let adTimer = 0;
  let adProgress = 0;
  function drawAd() {
    const { ctx } = board;
    const ad = BILLBOARD_ADS[adIdx];
    const g = ctx.createLinearGradient(0, 0, 512, 224);
    g.addColorStop(0, ad.bg[0]);
    g.addColorStop(1, ad.bg[1]);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 224);
    ctx.strokeStyle = ad.accent;
    ctx.lineWidth = 6;
    ctx.strokeRect(6, 6, 500, 212);
    ctx.fillStyle = ad.accent;
    ctx.font = 'bold 50px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(ad.title, 256, 100);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText(ad.sub, 256, 146);
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.fillRect(40, 178, 432, 10);
    ctx.fillStyle = ad.accent;
    ctx.fillRect(40, 178, 432 * adProgress, 10);
    board.tex.needsUpdate = true;
  }
  drawAd();

  const tmpV = new THREE.Vector3();
  let blinkT = 0;
  let lastAdDraw = 0;

  return {
    triggerFireworks(durationSec = 18) {
      manualFireworkTimer = Math.max(manualFireworkTimer, durationSec);
    },
    setWeather(mode) {
      currentWeather = mode;
      const wet = mode === 'rain' || mode === 'storm' || mode === 'snow';
      walkers.forEach((w) => {
        w.umbrella.visible = wet;
      });
      const showBirds = ['sunny', 'sunset', 'rainbow', 'blossom'].includes(mode);
      flocks.forEach((f) => {
        f.group.visible = showBirds;
      });
      const showBalloons = ['sunny', 'sunset', 'rainbow', 'blossom', 'fog'].includes(mode);
      balloons.forEach((b) => {
        b.mesh.visible = showBalloons;
      });
      const dark = ['night', 'storm', 'sunset', 'fog', 'rain'].includes(mode);
      lanternMat.emissiveIntensity = dark ? 1.7 : 0.5;
      fairyMat.emissiveIntensity = dark ? 2.3 : 0.65;
      riverLotusMat.emissiveIntensity = dark ? 2.1 : 0.9;
      riverPinkMat.emissiveIntensity = dark ? 1.9 : 0.85;
      screenMat.emissiveIntensity = dark ? 1.25 : 0.85;
      jets.visible = mode !== 'snow';
    },
    update(dt, t) {
      if (manualFireworkTimer > 0) {
        manualFireworkTimer = Math.max(0, manualFireworkTimer - dt);
      }
      const festiveWeather = ['night', 'sunset', 'blossom', 'rainbow'].includes(currentWeather);
      const showSpectacle = festiveWeather || manualFireworkTimer > 0;
      fireworksPoints.visible = showSpectacle;
      skyBeamsGroup.visible = currentWeather === 'night' || currentWeather === 'sunset' || manualFireworkTimer > 0;

      // Sky-Searchlights gentle sweep
      if (skyBeamsGroup.visible) {
        skyBeams.forEach((sb) => {
          sb.pivot.rotation.z = Math.sin(t * 0.65 + sb.phase) * 0.34;
          sb.pivot.rotation.x = Math.cos(t * 0.5 + sb.phase) * 0.24;
        });
      }

      // 3D Fireworks physics & cyclic bursts
      if (fireworksPoints.visible) {
        for (let b = 0; b < 4; b++) {
          const spec = BURST_SPECS[b];
          const localT = (t + spec.delay) % spec.period;
          const [cx, cy, cz] = spec.center;
          for (let s = 0; s < SPARKS_PER_BURST; s++) {
            const idx = (b * SPARKS_PER_BURST + s) * 3;
            if (localT < 0.75) {
              // Rising golden rocket trail
              const rise = localT / 0.75;
              fwPos[idx] = cx + Math.sin(s + t * 8) * 0.35;
              fwPos[idx + 1] = 2 + (cy - 2) * rise - (s % 12) * 0.35;
              fwPos[idx + 2] = cz + Math.cos(s + t * 8) * 0.35;
            } else {
              // Spherical colorful bloom with air-drag & gravity!
              const bt = localT - 0.75;
              const drag = 1 - Math.exp(-bt * 1.45);
              fwPos[idx] = cx + fwVel[idx] * drag * 1.15;
              fwPos[idx + 1] = cy + fwVel[idx + 1] * drag * 1.15 - 3.6 * bt * bt;
              fwPos[idx + 2] = cz + fwVel[idx + 2] * drag * 1.15;
            }
          }
        }
        fwPosAttr.needsUpdate = true;
      }

      // Floating river lotus lanterns drifting between bridges (X = -135..+135)
      riverLanterns.forEach((rl) => {
        const span = 270;
        const x = -135 + (((rl.baseX + 135 + t * rl.speed) % span) + span) % span;
        rl.mesh.position.x = x;
        rl.mesh.position.y = -1.32 + Math.sin(t * 2.1 + rl.phase) * 0.06;
        rl.mesh.rotation.y = t * 0.4 + rl.phase;
      });

      // Drones
      drones.forEach((d) => {
        const g = d.obj.group;
        if (d.kind === 'orbit') {
          const a = t * d.speed + d.phase;
          g.position.set(Math.cos(a) * d.r, d.h + Math.sin(t * 1.3 + d.phase) * 1.2, Math.sin(a) * d.r);
          g.rotation.y = -a + (d.speed > 0 ? 0 : Math.PI);
        } else {
          const u = (t * d.speed + d.phase) % 1;
          const ping = u < 0.5 ? u * 2 : (1 - u) * 2;
          const e = ping * ping * (3 - 2 * ping);
          tmpV.set(
            d.from[0] + (d.to[0] - d.from[0]) * e,
            d.from[1] + (d.to[1] - d.from[1]) * e + Math.sin(e * Math.PI) * 10,
            d.from[2] + (d.to[2] - d.from[2]) * e
          );
          g.position.copy(tmpV);
          g.rotation.y = Math.atan2(d.to[0] - d.from[0], d.to[2] - d.from[2]) + (u < 0.5 ? 0 : Math.PI);
        }
        g.rotation.z = Math.sin(t * 2 + d.phase) * 0.06;
        d.obj.rotors.forEach((r) => (r.rotation.y += dt * 40));
      });
      blinkT += dt;
      const blinkOn = Math.sin(blinkT * 6) > 0.4;
      drones.forEach((d) => (d.obj.blink.visible = blinkOn));

      // Birds
      flocks.forEach((f) => {
        if (!f.group.visible) return;
        const a = t * f.speed + f.phase;
        f.group.position.set(Math.cos(a) * f.r, f.h + Math.sin(t * 0.5 + f.phase) * 3, Math.sin(a) * f.r - 20);
        f.group.rotation.y = -a;
        f.birds.forEach((b) => {
          const flap = Math.sin(t * 9 + b.phase) * 0.6;
          b.left.rotation.z = flap;
          b.right.rotation.z = -flap;
        });
      });

      // Balloons
      balloons.forEach((b) => {
        if (!b.mesh.visible) return;
        const a = t * b.speed + b.phase;
        b.mesh.position.set(Math.cos(a) * b.r, b.h + Math.sin(t * 0.3 + b.phase) * 4, Math.sin(a) * b.r - 30);
      });

      // Flags waving
      roofGroup.visible = viewState.focusFloor === 'all';
      if (roofGroup.visible) {
        const windAmp = currentWeather === 'storm' ? 0.45 : currentWeather === 'rain' ? 0.28 : 0.16;
        const windSpd = currentWeather === 'storm' ? 11 : 5;
        flags.forEach((f, fi) => {
          const arr = f.geo.attributes.position.array;
          for (let i = 0; i < arr.length; i += 3) {
            const x = f.base[i];
            const along = (x + 1.5) / 3;
            arr[i + 2] = Math.sin(x * 2.4 - t * windSpd + fi) * windAmp * along;
          }
          f.geo.attributes.position.needsUpdate = true;
          f.geo.computeVertexNormals();
        });
      }

      // Lanterns swing
      lanterns.forEach((l, i) => {
        l.rotation.z = Math.sin(t * 1.8 + i) * (currentWeather === 'storm' ? 0.3 : 0.08);
      });

      // Fountain jets
      if (jets.visible) {
        for (let i = 0; i < JETS; i++) {
          const s0 = jetSeed[i * 2];
          const ang = jetSeed[i * 2 + 1];
          const u = (t * 0.75 + s0) % 1;
          const b = i * 3;
          if (i < 80) {
            jetPos[b] = Math.cos(ang) * 0.14 * u;
            jetPos[b + 1] = 0.6 + 4.6 * u - 4.7 * u * u;
            jetPos[b + 2] = Math.sin(ang) * 0.14 * u;
          } else {
            const ringA = Math.floor(((i - 80) / 240) * 12) * ((Math.PI * 2) / 12);
            const r = 2.6 - 1.8 * u;
            jetPos[b] = Math.cos(ringA) * r;
            jetPos[b + 1] = 0.55 + 2.5 * u - 2.5 * u * u;
            jetPos[b + 2] = Math.sin(ringA) * r;
          }
        }
        jetAttr.needsUpdate = true;
      }

      // Pedestrians (with full arm AND leg walking cycle!)
      walkers.forEach((w) => {
        const span = w.span;
        const raw = (t * w.speed + w.offset) % (span * 2);
        const forward = raw < span;
        const pos = forward ? raw : span * 2 - raw;
        const stepPhase = t * w.speed * 5.4 + w.offset;
        const swing = Math.sin(stepPhase) * 0.52;
        w.mesh.position.set(w.x0 + pos, -0.14 + Math.abs(Math.sin(stepPhase)) * 0.035, w.laneZ);
        w.mesh.rotation.y = forward ? Math.PI / 2 : -Math.PI / 2;
        const arms = w.mesh.userData.arms;
        if (arms) {
          arms[0].rotation.x = swing;
          arms[1].rotation.x = w.umbrella.visible ? -2.4 : -swing;
        }
        const legs = w.mesh.userData.legs;
        if (legs) {
          legs[0].rotation.x = -swing;
          legs[1].rotation.x = swing;
        }
      });

      // Billboard ad rotation
      adTimer += dt;
      adProgress = Math.min(1, adTimer / 4.5);
      if (adTimer >= 4.5) {
        adTimer = 0;
        adProgress = 0;
        adIdx = (adIdx + 1) % BILLBOARD_ADS.length;
      }
      if (t - lastAdDraw > 0.25) {
        lastAdDraw = t;
        drawAd();
      }
    }
  };
}
