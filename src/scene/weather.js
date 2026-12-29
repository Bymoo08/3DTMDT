import * as THREE from 'three';

/**
 * KIÊN ĐỊNH TOWER — Dynamic Weather System (v12)
 * 9 chế độ: Nắng đẹp, Hoàng hôn, Đêm, Mưa rào, Giông bão, Sương sớm, Cầu vồng, Mùa xuân hoa đào, Tuyết rơi.
 * Chuyển cảnh mượt (lerp ánh sáng/sương mù/mây), hạt mưa/tuyết/cánh hoa, sấm sét + tiếng sấm, cầu vồng, mây trôi.
 */

export const WEATHER_MODES = [
  { id: 'sunny', icon: '☀️', label: 'Nắng đẹp', temp: 32, humid: 58, wind: 8, desc: 'Trời quang, nắng vàng rực rỡ' },
  { id: 'sunset', icon: '🌇', label: 'Hoàng hôn', temp: 29, humid: 64, wind: 6, desc: 'Ráng chiều cam hồng trên sông' },
  { id: 'night', icon: '🌙', label: 'Đêm 20:30', temp: 26, humid: 72, wind: 5, desc: 'Thành phố lên đèn lung linh' },
  { id: 'rain', icon: '🌧️', label: 'Mưa rào', temp: 25, humid: 92, wind: 14, desc: 'Mưa rào mát mẻ, đường phố ướt' },
  { id: 'storm', icon: '⛈️', label: 'Giông bão', temp: 23, humid: 96, wind: 38, desc: 'Sấm chớp, gió giật mạnh' },
  { id: 'fog', icon: '🌫️', label: 'Sương sớm', temp: 21, humid: 98, wind: 3, desc: 'Sương mù bảng lảng buổi sớm' },
  { id: 'rainbow', icon: '🌈', label: 'Cầu vồng', temp: 28, humid: 76, wind: 9, desc: 'Tạnh mưa, cầu vồng bắc qua sông' },
  { id: 'blossom', icon: '🌸', label: 'Xuân hoa đào', temp: 22, humid: 70, wind: 7, desc: 'Cánh đào hồng & mai vàng bay' },
  { id: 'snow', icon: '❄️', label: 'Tuyết rơi', temp: -2, humid: 85, wind: 10, desc: 'Tuyết phủ trắng đô thị (giả lập)' }
];

const PRESETS = {
  sunny: {
    hemiSky: '#dce8f2', hemiGround: '#8c969e', hemiI: 0.86, sunCol: '#f7ebd8', sunI: 1.46, sunPos: [36, 52, 34],
    fogCol: '#c6d7e6', fogD: 0.00105, exposure: 0.9, lamps: false, accents: false,
    cloudCol: '#e5ebf0', cloudOp: 0.82, precip: null, birds: true, rainbow: false
  },
  sunset: {
    hemiSky: '#e8be96', hemiGround: '#4a2d4f', hemiI: 0.82, sunCol: '#e8823c', sunI: 1.42, sunPos: [72, 15, 8],
    fogCol: '#d99a74', fogD: 0.0014, exposure: 0.95, lamps: true, accents: false,
    cloudCol: '#e8a482', cloudOp: 0.88, precip: null, birds: true, rainbow: false
  },
  night: {
    hemiSky: '#38bdf8', hemiGround: '#0f172a', hemiI: 0.76, sunCol: '#93c5fd', sunI: 0.82, sunPos: [32, 50, 30],
    fogCol: '#08152e', fogD: 0.0013, exposure: 1.18, lamps: true, accents: true,
    cloudCol: '#1e293b', cloudOp: 0.45, precip: null, birds: false, rainbow: false
  },
  rain: {
    hemiSky: '#b8c7d6', hemiGround: '#4b5563', hemiI: 0.98, sunCol: '#cbd5e1', sunI: 0.8, sunPos: [20, 60, 25],
    fogCol: '#8b9db0', fogD: 0.0034, exposure: 1.04, lamps: true, accents: false,
    cloudCol: '#94a3b8', cloudOp: 0.96, precip: { type: 'rain', count: 3200, speed: 52, wind: 4 }, birds: false, rainbow: false
  },
  storm: {
    hemiSky: '#64748b', hemiGround: '#1f2937', hemiI: 0.66, sunCol: '#94a3b8', sunI: 0.5, sunPos: [20, 60, 25],
    fogCol: '#3a4656', fogD: 0.0044, exposure: 1.06, lamps: true, accents: true,
    cloudCol: '#475569', cloudOp: 0.98, precip: { type: 'rain', count: 4600, speed: 74, wind: 11 }, birds: false, rainbow: false,
    lightning: true
  },
  fog: {
    hemiSky: '#e2e8f0', hemiGround: '#94a3b8', hemiI: 1.08, sunCol: '#f8fafc', sunI: 1.0, sunPos: [40, 30, 40],
    fogCol: '#cfd8e3', fogD: 0.0092, exposure: 1.08, lamps: true, accents: false,
    cloudCol: '#e2e8f0', cloudOp: 0.55, precip: null, birds: false, rainbow: false
  },
  rainbow: {
    hemiSky: '#d8e6f2', hemiGround: '#8e9ba6', hemiI: 0.86, sunCol: '#f5e8d0', sunI: 1.44, sunPos: [-30, 42, 45],
    fogCol: '#c6d9ea', fogD: 0.0012, exposure: 0.92, lamps: false, accents: false,
    cloudCol: '#dce4ec', cloudOp: 0.82, precip: null, birds: true, rainbow: true
  },
  blossom: {
    hemiSky: '#ebd8dc', hemiGround: '#9c92a0', hemiI: 0.88, sunCol: '#f5e4d8', sunI: 1.44, sunPos: [32, 48, 30],
    fogCol: '#decbd0', fogD: 0.0013, exposure: 0.92, lamps: false, accents: false,
    cloudCol: '#e8dce0', cloudOp: 0.82, precip: { type: 'petal', count: 1900, speed: 2.4, wind: 2.2 }, birds: true, rainbow: false
  },
  snow: {
    hemiSky: '#e0f2fe', hemiGround: '#cbd5e1', hemiI: 1.16, sunCol: '#f1f5f9', sunI: 1.2, sunPos: [30, 46, 34],
    fogCol: '#e5edf6', fogD: 0.0036, exposure: 1.08, lamps: true, accents: false,
    cloudCol: '#e2e8f0', cloudOp: 0.92, precip: { type: 'snow', count: 2600, speed: 3.6, wind: 1.6 }, birds: false, rainbow: false,
    snowCover: true
  }
};

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return { c, ctx: c.getContext('2d') };
}

/** Sky dome textures cho từng chế độ thời tiết. */
function createWeatherSky(mode) {
  const { c, ctx } = makeCanvas(1024, 512);
  const stops = {
    sunny: ['#1d6fd8', '#4899ee', '#8bc5f8', '#d9eefc', '#f4ebd9'],
    sunset: ['#1e1b4b', '#6d28d9', '#db2777', '#fb923c', '#fde68a'],
    night: ['#030816', '#091736', '#132a56', '#1f3a6e', '#0f172a'],
    rain: ['#4b5563', '#64748b', '#8b9db0', '#a7b6c6', '#b7c3d0'],
    storm: ['#111827', '#1f2937', '#334155', '#475569', '#3a4656'],
    fog: ['#b8c4d2', '#cbd5e1', '#d8e0ea', '#e2e8f0', '#e9eef4'],
    rainbow: ['#2563eb', '#60a5fa', '#a5d0fa', '#e0f0fe', '#fdf4e3'],
    blossom: ['#5b9be6', '#93c5fd', '#dbeafe', '#fce7f3', '#fbcfe8'],
    snow: ['#94a3b8', '#b4c2d3', '#cfdae6', '#e2e8f0', '#f1f5f9']
  }[mode] || ['#1d6fd8', '#4899ee', '#8bc5f8', '#d9eefc', '#f4ebd9'];

  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  [0, 0.32, 0.62, 0.85, 1].forEach((p, i) => grad.addColorStop(p, stops[i]));
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 512);

  if (mode === 'night') {
    for (let i = 0; i < 380; i++) {
      const x = (i * 173) % 1024;
      const y = ((i * 257) % 330) + 6;
      ctx.fillStyle = i % 5 === 0 ? 'rgba(186,230,253,0.95)' : 'rgba(255,255,255,0.78)';
      ctx.beginPath();
      ctx.arc(x, y, i % 3 === 0 ? 1.7 : 1.0, 0, Math.PI * 2);
      ctx.fill();
    }
    // Moon
    const mg = ctx.createRadialGradient(780, 90, 4, 780, 90, 60);
    mg.addColorStop(0, 'rgba(255,251,235,1)');
    mg.addColorStop(0.35, 'rgba(254,243,199,0.9)');
    mg.addColorStop(1, 'rgba(254,243,199,0)');
    ctx.fillStyle = mg;
    ctx.beginPath();
    ctx.arc(780, 90, 60, 0, Math.PI * 2);
    ctx.fill();
  }

  if (mode === 'sunset') {
    const sg = ctx.createRadialGradient(512, 400, 8, 512, 400, 190);
    sg.addColorStop(0, 'rgba(255,247,214,1)');
    sg.addColorStop(0.2, 'rgba(253,186,116,0.9)');
    sg.addColorStop(1, 'rgba(251,146,60,0)');
    ctx.fillStyle = sg;
    ctx.fillRect(0, 180, 1024, 332);
  }

  const cloudy = { sunny: 0.5, rainbow: 0.45, blossom: 0.42, sunset: 0.38, rain: 0.35, storm: 0.45, snow: 0.3 }[mode];
  if (cloudy) {
    const tint = mode === 'storm' ? '30,41,59' : mode === 'rain' ? '148,163,184' : mode === 'sunset' ? '255,190,160' : '255,255,255';
    for (let k = 0; k < 22; k++) {
      const cx = (k * 131) % 1024;
      const cy = 200 + ((k * 41) % 130);
      const rx = 60 + (k % 4) * 30;
      const ry = 16 + (k % 3) * 9;
      const cg = ctx.createRadialGradient(cx, cy, 4, cx, cy, rx);
      cg.addColorStop(0, `rgba(${tint},${cloudy})`);
      cg.addColorStop(0.6, `rgba(${tint},${cloudy * 0.4})`);
      cg.addColorStop(1, `rgba(${tint},0)`);
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createFlakeTexture(kind) {
  const { c, ctx } = makeCanvas(64, 64);
  if (kind === 'petal') {
    ctx.translate(32, 32);
    ctx.rotate(0.6);
    const g = ctx.createRadialGradient(0, 0, 2, 0, 0, 26);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.55, 'rgba(255,255,255,0.95)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(0, 0, 26, 14, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    const g = ctx.createRadialGradient(32, 32, 1, 32, 32, 30);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.45, 'rgba(255,255,255,0.85)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const BOX_W = 230;
const BOX_H = 76;
const ROOF_Y = 16.9;

function insideTower(x, z) {
  return x > -20.6 && x < 20.6 && z > -12.6 && z < 12.6;
}

export function createWeatherSystem({ scene, renderer, hemiLight, sunLight, nightAccents = [], exterior, globalLogistics, decor, controls, voice }) {
  const skyCache = new Map();
  const getSky = (mode) => {
    if (!skyCache.has(mode)) skyCache.set(mode, createWeatherSky(mode));
    return skyCache.get(mode);
  };

  // ================= MÂY TRÔI 3D =================
  const cloudGroup = new THREE.Group();
  const cloudMat = new THREE.MeshStandardMaterial({ color: '#edf2f7', roughness: 1, transparent: true, opacity: 0.52, depthWrite: false });
  const puffGeo = new THREE.IcosahedronGeometry(1, 1);
  const clouds = [];
  for (let i = 0; i < 18; i++) {
    const cg = new THREE.Group();
    const puffCount = 4 + (i % 3);
    for (let p = 0; p < puffCount; p++) {
      const puff = new THREE.Mesh(puffGeo, cloudMat);
      const s = 4.2 + ((i * 7 + p * 3) % 5);
      puff.scale.set(s * 1.4, s * 0.65, s);
      puff.position.set((p - puffCount / 2) * 5.6, ((p * 13) % 4) * 0.6, ((p * 7) % 3) * 2.0);
      cg.add(puff);
    }
    const ang = (i / 18) * Math.PI * 2;
    const rad = 230 + (i % 5) * 55;
    cg.position.set(Math.cos(ang) * rad, 172 + (i % 5) * 9, Math.sin(ang) * rad - 30);
    cloudGroup.add(cg);
    clouds.push({ mesh: cg, speed: 1.4 + (i % 4) * 0.5 });
  }
  scene.add(cloudGroup);

  // ================= MƯA (LineSegments) =================
  const RAIN_MAX = 4800;
  const rainPos = new Float32Array(RAIN_MAX * 6);
  const rainSeed = new Float32Array(RAIN_MAX * 3);
  for (let i = 0; i < RAIN_MAX; i++) {
    rainSeed[i * 3] = (Math.random() - 0.5) * BOX_W;
    rainSeed[i * 3 + 1] = Math.random() * BOX_H;
    rainSeed[i * 3 + 2] = (Math.random() - 0.5) * BOX_W;
  }
  const rainGeo = new THREE.BufferGeometry();
  const rainAttr = new THREE.BufferAttribute(rainPos, 3);
  rainAttr.setUsage(THREE.DynamicDrawUsage);
  rainGeo.setAttribute('position', rainAttr);
  rainGeo.setDrawRange(0, 0);
  const rainMat = new THREE.LineBasicMaterial({ color: '#b6d2ee', transparent: true, opacity: 0, depthWrite: false });
  const rainLines = new THREE.LineSegments(rainGeo, rainMat);
  rainLines.frustumCulled = false;
  rainLines.visible = false;
  scene.add(rainLines);

  // ================= TUYẾT / CÁNH HOA (Points) =================
  const FLAKE_MAX = 2800;
  const flakePos = new Float32Array(FLAKE_MAX * 3);
  const flakeCol = new Float32Array(FLAKE_MAX * 3);
  const flakePhase = new Float32Array(FLAKE_MAX);
  for (let i = 0; i < FLAKE_MAX; i++) {
    flakePos[i * 3] = (Math.random() - 0.5) * BOX_W;
    flakePos[i * 3 + 1] = Math.random() * BOX_H;
    flakePos[i * 3 + 2] = (Math.random() - 0.5) * BOX_W;
    flakePhase[i] = Math.random() * Math.PI * 2;
  }
  const flakeGeo = new THREE.BufferGeometry();
  const flakeAttr = new THREE.BufferAttribute(flakePos, 3);
  flakeAttr.setUsage(THREE.DynamicDrawUsage);
  flakeGeo.setAttribute('position', flakeAttr);
  const flakeColAttr = new THREE.BufferAttribute(flakeCol, 3);
  flakeGeo.setAttribute('color', flakeColAttr);
  flakeGeo.setDrawRange(0, 0);
  const snowTex = createFlakeTexture('snow');
  const petalTex = createFlakeTexture('petal');
  const flakeMat = new THREE.PointsMaterial({
    size: 0.6,
    map: snowTex,
    vertexColors: true,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    sizeAttenuation: true,
    alphaTest: 0.02
  });
  const flakes = new THREE.Points(flakeGeo, flakeMat);
  flakes.frustumCulled = false;
  flakes.visible = false;
  scene.add(flakes);

  function paintFlakes(kind) {
    const pink = new THREE.Color('#f9a8d4');
    const pink2 = new THREE.Color('#fbcfe8');
    const gold = new THREE.Color('#fde047');
    const white = new THREE.Color('#ffffff');
    for (let i = 0; i < FLAKE_MAX; i++) {
      let col = white;
      if (kind === 'petal') col = i % 3 === 0 ? gold : i % 3 === 1 ? pink : pink2;
      flakeCol[i * 3] = col.r;
      flakeCol[i * 3 + 1] = col.g;
      flakeCol[i * 3 + 2] = col.b;
    }
    flakeColAttr.needsUpdate = true;
    flakeMat.map = kind === 'petal' ? petalTex : snowTex;
    flakeMat.size = kind === 'petal' ? 0.75 : 0.55;
    flakeMat.needsUpdate = true;
  }

  // ================= LỚP TUYẾT PHỦ =================
  const snowCover = new THREE.Mesh(
    new THREE.PlaneGeometry(660, 860),
    new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.9, transparent: true, opacity: 0, depthWrite: false })
  );
  snowCover.rotation.x = -Math.PI / 2;
  snowCover.position.set(-112, -0.12, -10);
  snowCover.visible = false;
  scene.add(snowCover);

  // ================= CẦU VỒNG =================
  const rainbow = new THREE.Group();
  ['#ef4444', '#f97316', '#facc15', '#22c55e', '#3b82f6', '#6366f1', '#a855f7'].forEach((col, i) => {
    const arc = new THREE.Mesh(
      new THREE.TorusGeometry(62 - i * 1.6, 0.95, 6, 64, Math.PI),
      new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0, depthWrite: false, fog: false })
    );
    rainbow.add(arc);
  });
  rainbow.position.set(0, 6, -98);
  rainbow.visible = false;
  scene.add(rainbow);

  // ================= SẤM SÉT =================
  const boltMat = new THREE.LineBasicMaterial({ color: '#e0f2fe', transparent: true, opacity: 0, fog: false });
  const boltGeo = new THREE.BufferGeometry();
  const boltPos = new Float32Array(16 * 3);
  boltGeo.setAttribute('position', new THREE.BufferAttribute(boltPos, 3));
  const bolt = new THREE.Line(boltGeo, boltMat);
  bolt.frustumCulled = false;
  bolt.visible = false;
  scene.add(bolt);

  const flashOverlay = document.getElementById('lightning-flash');

  function regenBolt() {
    const ang = Math.random() * Math.PI * 2;
    const r = 70 + Math.random() * 90;
    let x = Math.cos(ang) * r;
    let z = Math.sin(ang) * r - 30;
    for (let i = 0; i < 16; i++) {
      const y = 85 - (i / 15) * 85;
      boltPos[i * 3] = x;
      boltPos[i * 3 + 1] = y;
      boltPos[i * 3 + 2] = z;
      x += (Math.random() - 0.5) * 7;
      z += (Math.random() - 0.5) * 7;
    }
    boltGeo.attributes.position.needsUpdate = true;
  }

  // ================= ÂM THANH: TIẾNG SẤM & MƯA =================
  let audioCtx = null;
  let rainNoise = null;
  function ctx() {
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return null;
    if (!audioCtx) audioCtx = new C();
    if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
    return audioCtx;
  }
  function noiseBuffer(ac, seconds) {
    const buf = ac.createBuffer(1, ac.sampleRate * seconds, ac.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    return buf;
  }
  function soundAllowed() {
    return !voice || voice.isEnabled();
  }
  function playThunder() {
    if (!soundAllowed()) return;
    const ac = ctx();
    if (!ac) return;
    try {
      const src = ac.createBufferSource();
      src.buffer = noiseBuffer(ac, 2.6);
      const lp = ac.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 160;
      const g = ac.createGain();
      const now = ac.currentTime;
      g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime(0.55, now + 0.08);
      g.gain.exponentialRampToValueAtTime(0.0008, now + 2.5);
      src.connect(lp);
      lp.connect(g);
      g.connect(ac.destination);
      src.start(now);
      src.stop(now + 2.6);
    } catch {
      // ignore
    }
  }
  function setRainAmbience(level) {
    const ac = level > 0 && soundAllowed() ? ctx() : audioCtx;
    if (!ac) return;
    try {
      if (!rainNoise && level > 0 && soundAllowed()) {
        const src = ac.createBufferSource();
        src.buffer = noiseBuffer(ac, 3);
        src.loop = true;
        const bp = ac.createBiquadFilter();
        bp.type = 'highpass';
        bp.frequency.value = 900;
        const g = ac.createGain();
        g.gain.value = 0.0001;
        src.connect(bp);
        bp.connect(g);
        g.connect(ac.destination);
        src.start();
        rainNoise = { src, g };
      }
      if (rainNoise) {
        const target = soundAllowed() ? level : 0;
        rainNoise.g.gain.setTargetAtTime(Math.max(0.0001, target), ac.currentTime, 0.6);
      }
    } catch {
      // ignore
    }
  }

  // ================= TRẠNG THÁI CHUYỂN CẢNH =================
  const cur = {
    hemiSky: new THREE.Color(PRESETS.sunny.hemiSky),
    hemiGround: new THREE.Color(PRESETS.sunny.hemiGround),
    sunCol: new THREE.Color(PRESETS.sunny.sunCol),
    fogCol: new THREE.Color(PRESETS.sunny.fogCol),
    cloudCol: new THREE.Color(PRESETS.sunny.cloudCol),
    sunPos: new THREE.Vector3(...PRESETS.sunny.sunPos),
    hemiI: PRESETS.sunny.hemiI,
    sunI: PRESETS.sunny.sunI,
    fogD: PRESETS.sunny.fogD,
    exposure: PRESETS.sunny.exposure,
    cloudOp: PRESETS.sunny.cloudOp,
    rainOp: 0,
    flakeOp: 0,
    rainbowOp: 0,
    snowOp: 0
  };
  const tgt = {
    hemiSky: new THREE.Color(),
    hemiGround: new THREE.Color(),
    sunCol: new THREE.Color(),
    fogCol: new THREE.Color(),
    cloudCol: new THREE.Color(),
    sunPos: new THREE.Vector3()
  };

  let mode = 'sunny';
  let preset = PRESETS.sunny;
  let precipType = null;
  let precipCount = 0;
  let precipSpeed = 0;
  let precipWind = 0;
  let accentsAllowed = true;
  let lightningTimer = 4;
  let flashT = 0;
  let thunderDelay = -1;
  let autoCycle = false;
  let autoTimer = 0;
  const listeners = new Set();
  const center = new THREE.Vector3();

  function applyTargets(p) {
    tgt.hemiSky.set(p.hemiSky);
    tgt.hemiGround.set(p.hemiGround);
    tgt.sunCol.set(p.sunCol);
    tgt.fogCol.set(p.fogCol);
    tgt.cloudCol.set(p.cloudCol);
    tgt.sunPos.set(...p.sunPos);
  }

  function setWeather(nextMode, { instant = false } = {}) {
    const p = PRESETS[nextMode];
    if (!p) return mode;
    mode = nextMode;
    preset = p;
    applyTargets(p);

    exterior.setNightMode(Boolean(p.lamps));
    if (globalLogistics && globalLogistics.setNightMode) globalLogistics.setNightMode(Boolean(p.lamps));
    if (exterior.setSkyTexture) exterior.setSkyTexture(getSky(nextMode));

    if (p.precip) {
      if (precipType !== p.precip.type) {
        if (p.precip.type !== 'rain') paintFlakes(p.precip.type);
      }
      precipType = p.precip.type;
      precipCount = p.precip.count;
      precipSpeed = p.precip.speed;
      precipWind = p.precip.wind;
    } else {
      precipCount = 0;
    }
    if (precipType === 'rain' && p.precip) {
      rainLines.visible = true;
      rainGeo.setDrawRange(0, precipCount * 2);
    }
    if (p.precip && precipType !== 'rain') {
      flakes.visible = true;
      flakeGeo.setDrawRange(0, precipCount);
    }
    if (p.rainbow) rainbow.visible = true;
    if (p.snowCover) snowCover.visible = true;

    setRainAmbience(p.precip?.type === 'rain' ? (nextMode === 'storm' ? 0.09 : 0.05) : 0);
    if (decor && decor.setWeather) decor.setWeather(nextMode);

    if (instant) {
      cur.hemiSky.copy(tgt.hemiSky);
      cur.hemiGround.copy(tgt.hemiGround);
      cur.sunCol.copy(tgt.sunCol);
      cur.fogCol.copy(tgt.fogCol);
      cur.cloudCol.copy(tgt.cloudCol);
      cur.sunPos.copy(tgt.sunPos);
      cur.hemiI = p.hemiI;
      cur.sunI = p.sunI;
      cur.fogD = p.fogD;
      cur.exposure = p.exposure;
      cur.cloudOp = p.cloudOp;
    }
    lightningTimer = 2.5;
    listeners.forEach((fn) => fn(getInfo()));
    return mode;
  }

  function getInfo() {
    return WEATHER_MODES.find((m) => m.id === mode) || WEATHER_MODES[0];
  }

  setWeather('sunny', { instant: true });

  return {
    modes: WEATHER_MODES,
    setWeather,
    getMode: () => mode,
    getInfo,
    isDark: () => Boolean(preset.lamps),
    onChange(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    setAccentsAllowed(v) {
      accentsAllowed = Boolean(v);
    },
    setAutoCycle(v) {
      autoCycle = Boolean(v);
      autoTimer = 0;
      return autoCycle;
    },
    isAutoCycle: () => autoCycle,
    update(dt, elapsed) {
      const k = Math.min(1, dt * 1.6);

      // Auto-cycle weather every 35s
      if (autoCycle) {
        autoTimer += dt;
        if (autoTimer >= 35) {
          autoTimer = 0;
          const idx = WEATHER_MODES.findIndex((m) => m.id === mode);
          setWeather(WEATHER_MODES[(idx + 1) % WEATHER_MODES.length].id);
        }
      }

      // Smooth lighting/fog transitions
      cur.hemiSky.lerp(tgt.hemiSky, k);
      cur.hemiGround.lerp(tgt.hemiGround, k);
      cur.sunCol.lerp(tgt.sunCol, k);
      cur.fogCol.lerp(tgt.fogCol, k);
      cur.cloudCol.lerp(tgt.cloudCol, k);
      cur.sunPos.lerp(tgt.sunPos, k);
      cur.hemiI += (preset.hemiI - cur.hemiI) * k;
      cur.sunI += (preset.sunI - cur.sunI) * k;
      cur.fogD += (preset.fogD - cur.fogD) * k;
      cur.exposure += (preset.exposure - cur.exposure) * k;
      cur.cloudOp += (preset.cloudOp - cur.cloudOp) * k;

      // Lightning flash
      let flashBoost = 0;
      if (preset.lightning) {
        lightningTimer -= dt;
        if (lightningTimer <= 0) {
          lightningTimer = 3.5 + Math.random() * 5.5;
          flashT = 0.42;
          regenBolt();
          thunderDelay = 0.35 + Math.random() * 0.6;
        }
      }
      if (flashT > 0) {
        flashT -= dt;
        const flicker = flashT > 0.28 || (flashT > 0.1 && flashT < 0.18) ? 1 : 0.25;
        flashBoost = 2.6 * flicker;
        bolt.visible = true;
        boltMat.opacity = flicker;
        if (flashOverlay) flashOverlay.style.opacity = String(0.38 * flicker);
        if (flashT <= 0) {
          bolt.visible = false;
          if (flashOverlay) flashOverlay.style.opacity = '0';
        }
      }
      if (thunderDelay > 0) {
        thunderDelay -= dt;
        if (thunderDelay <= 0) playThunder();
      }

      hemiLight.color.copy(cur.hemiSky);
      hemiLight.groundColor.copy(cur.hemiGround);
      hemiLight.intensity = cur.hemiI + flashBoost;
      sunLight.color.copy(cur.sunCol);
      sunLight.intensity = cur.sunI;
      sunLight.position.copy(cur.sunPos);
      if (scene.fog) {
        scene.fog.color.copy(cur.fogCol);
        scene.fog.density = cur.fogD;
      }
      if (scene.background && scene.background.isColor) scene.background.copy(cur.fogCol);
      renderer.toneMappingExposure = cur.exposure;
      nightAccents.forEach((l) => {
        l.visible = Boolean(preset.accents) && accentsAllowed;
      });

      // Clouds drift
      cloudMat.color.copy(cur.cloudCol);
      cloudMat.opacity = cur.cloudOp;
      const windMul = mode === 'storm' ? 4 : mode === 'rain' ? 2 : 1;
      clouds.forEach((c) => {
        c.mesh.position.x += c.speed * windMul * dt;
        if (c.mesh.position.x > 460) c.mesh.position.x = -460;
      });

      // Follow camera target for precipitation volume
      if (controls) center.lerp(controls.target, Math.min(1, dt * 2));
      const cx = center.x;
      const cz = center.z;

      // ===== RAIN =====
      const rainTarget = precipType === 'rain' && precipCount > 0 ? (mode === 'storm' ? 0.62 : 0.48) : 0;
      cur.rainOp += (rainTarget - cur.rainOp) * Math.min(1, dt * 2);
      rainMat.opacity = cur.rainOp;
      if (rainLines.visible) {
        if (cur.rainOp < 0.01 && rainTarget === 0) {
          rainLines.visible = false;
        } else {
          rainLines.position.set(cx, 0, cz);
          const n = Math.max(precipCount, 1200);
          const sp = precipSpeed || 52;
          const wind = precipWind || 4;
          const len = mode === 'storm' ? 1.9 : 1.35;
          for (let i = 0; i < n; i++) {
            const b = i * 3;
            let x = rainSeed[b] + wind * dt;
            let y = rainSeed[b + 1] - sp * dt;
            let z = rainSeed[b + 2];
            const wx = x + cx;
            const wz = z + cz;
            if (y < 0 || (y < ROOF_Y && insideTower(wx, wz)) || x > BOX_W / 2) {
              x = (Math.random() - 0.5) * BOX_W;
              z = (Math.random() - 0.5) * BOX_W;
              y = BOX_H * (0.7 + Math.random() * 0.3);
            }
            rainSeed[b] = x;
            rainSeed[b + 1] = y;
            rainSeed[b + 2] = z;
            const o = i * 6;
            rainPos[o] = x;
            rainPos[o + 1] = y;
            rainPos[o + 2] = z;
            rainPos[o + 3] = x - wind * 0.035;
            rainPos[o + 4] = y + len;
            rainPos[o + 5] = z;
          }
          rainGeo.setDrawRange(0, n * 2);
          rainAttr.needsUpdate = true;
        }
      }

      // ===== SNOW / PETALS =====
      const flakeTarget = precipType && precipType !== 'rain' && precipCount > 0 ? 0.95 : 0;
      cur.flakeOp += (flakeTarget - cur.flakeOp) * Math.min(1, dt * 2);
      flakeMat.opacity = cur.flakeOp;
      if (flakes.visible) {
        if (cur.flakeOp < 0.01 && flakeTarget === 0) {
          flakes.visible = false;
        } else {
          flakes.position.set(cx, 0, cz);
          const n = Math.max(precipCount, 1200);
          const sp = precipSpeed || 3;
          const wind = precipWind || 1.5;
          const isPetal = precipType === 'petal';
          for (let i = 0; i < n; i++) {
            const b = i * 3;
            const ph = flakePhase[i];
            let x = flakePos[b] + (wind + Math.sin(elapsed * 0.9 + ph) * (isPetal ? 1.6 : 0.7)) * dt;
            let y = flakePos[b + 1] - sp * (0.7 + (i % 5) * 0.12) * dt;
            let z = flakePos[b + 2] + Math.cos(elapsed * 0.7 + ph) * (isPetal ? 1.2 : 0.5) * dt;
            const wx = x + cx;
            const wz = z + cz;
            if (y < 0 || (y < ROOF_Y && insideTower(wx, wz)) || x > BOX_W / 2) {
              x = (Math.random() - 0.5) * BOX_W;
              z = (Math.random() - 0.5) * BOX_W;
              y = BOX_H * (0.6 + Math.random() * 0.4);
            }
            flakePos[b] = x;
            flakePos[b + 1] = y;
            flakePos[b + 2] = z;
          }
          flakeGeo.setDrawRange(0, n);
          flakeAttr.needsUpdate = true;
        }
      }

      // ===== RAINBOW =====
      const rbT = preset.rainbow ? 0.62 : 0;
      cur.rainbowOp += (rbT - cur.rainbowOp) * Math.min(1, dt * 1.2);
      rainbow.children.forEach((m) => {
        m.material.opacity = cur.rainbowOp;
      });
      if (rainbow.visible && cur.rainbowOp < 0.01 && rbT === 0) rainbow.visible = false;

      // ===== SNOW COVER =====
      const scT = preset.snowCover ? 0.55 : 0;
      cur.snowOp += (scT - cur.snowOp) * Math.min(1, dt * 0.8);
      snowCover.material.opacity = cur.snowOp;
      if (snowCover.visible && cur.snowOp < 0.01 && scT === 0) snowCover.visible = false;
    }
  };
}
