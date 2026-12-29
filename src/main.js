import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { CAMERA_PRESETS } from './data/officeData.js?v=30';
import { createPipeline } from './sim/pipeline.js?v=30';
import { createAttendanceStore } from './sim/attendance.js?v=30';
import { createTrafficController } from './sim/trafficControl.js?v=30';
import { buildExterior } from './scene/exterior.js?v=30';
import { buildGlobalLogistics } from './scene/globalLogistics.js?v=30';
import { buildCityBlocksAndFleet } from './scene/cityBlocks.js?v=30';
import { buildArchitecture } from './scene/architecture.js?v=30';
import { buildElevator } from './scene/elevator.js?v=30';
import { buildZones } from './scene/zones.js?v=30';
import { buildAgents } from './scene/agents.js?v=30';
import { buildCeoFlightSystem } from './scene/ceoFlight.js?v=30';
import { buildWorkflows } from './scene/workflows.js?v=30';
import { buildDecor } from './scene/decor.js?v=30';
import { createWeatherSystem } from './scene/weather.js?v=30';
import { createVoiceManager } from './utils/voiceManager.js?v=30';
import { setupHUD } from './ui/hud.js?v=30';

function init() {
  const container = document.getElementById('canvas-container');
  const loadingOverlay = document.getElementById('loading-overlay');

  const scene = new THREE.Scene();
  const dayBg = new THREE.Color('#b6cce0');
  scene.background = dayBg.clone();
  scene.fog = new THREE.FogExp2('#c6d7e6', 0.00105);

  // Near plane 0.85 + logarithmicDepthBuffer completely eliminates Z-fighting flicker at every distance!
  const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.85, 1450);
  const overview = CAMERA_PRESETS[0];
  camera.position.set(...overview.pos);

  let ultraSmooth = false;
  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    logarithmicDepthBuffer: true,
    powerPreference: 'high-performance',
    stencil: false
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.9;
  container.appendChild(renderer.domElement);

  // High-definition PBR reflection environment map (0 per-frame cost, realistic metallic & architectural glass sheen)
  const pmremGen = new THREE.PMREMGenerator(renderer);
  scene.environment = pmremGen.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.26;
  pmremGen.dispose();

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.07;
  controls.target.set(...overview.target);
  controls.minDistance = 7.0;
  controls.maxDistance = 470;
  controls.maxPolarAngle = Math.PI / 2 - 0.045;
  controls.autoRotateSpeed = 0.65;

  const hemiLight = new THREE.HemisphereLight('#dce8f2', '#8c969e', 0.86);
  hemiLight.position.set(0, 56, 0);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight('#f7ebd8', 1.46);
  sunLight.position.set(36, 56, 34);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(2048, 2048);
  sunLight.shadow.camera.near = 8;
  sunLight.shadow.camera.far = 165;
  sunLight.shadow.camera.left = -52;
  sunLight.shadow.camera.right = 52;
  sunLight.shadow.camera.top = 48;
  sunLight.shadow.camera.bottom = -48;
  // normalBias + bias prevents all shadow-acne surface flicker on curved & angled facades!
  sunLight.shadow.bias = -0.00035;
  sunLight.shadow.normalBias = 0.028;
  scene.add(sunLight);

  const nightAccent1 = new THREE.PointLight('#38bdf8', 2.2, 32);
  nightAccent1.position.set(-10, 14.5, -6);
  nightAccent1.visible = false;
  scene.add(nightAccent1);

  const nightAccent2 = new THREE.PointLight('#fbbf24', 2.1, 32);
  nightAccent2.position.set(8, 9.2, 6);
  nightAccent2.visible = false;
  scene.add(nightAccent2);

  let hudApi = null;
  const interactables = [];
  const pipeline = createPipeline();
  const attendance = createAttendanceStore();
  const traffic = createTrafficController();
  const voice = createVoiceManager();
  const exterior = buildExterior(scene, pipeline, traffic);
  const globalLogistics = buildGlobalLogistics(scene, pipeline, traffic);
  const cityBlocks = buildCityBlocksAndFleet(scene, interactables, pipeline, traffic);
  const arch = buildArchitecture(scene, interactables);
  const elevator = buildElevator(scene);
  const zones = buildZones(scene, interactables, pipeline);
  const agents = buildAgents(scene, interactables, {
    elevator,
    pipeline,
    zones,
    onCustomTaskDone(taskId, agent) {
      if (hudApi) hudApi.markTaskDone(taskId, agent);
    }
  });
  const ceoFlight = buildCeoFlightSystem(scene, interactables, {
    zones,
    agents,
    pipeline,
    voice
  });
  const workflows = buildWorkflows(scene);
  const decor = buildDecor(scene);
  const weather = createWeatherSystem({
    scene,
    renderer,
    hemiLight,
    sunLight,
    nightAccents: [nightAccent1, nightAccent2],
    exterior,
    globalLogistics,
    decor,
    controls,
    voice
  });

  // Apply max anisotropic filtering across all scene textures to eliminate moiré / window shimmer!
  const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy() || 4);
  scene.traverse((obj) => {
    if (!obj.isMesh || !obj.material) return;
    const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
    mats.forEach((m) => {
      ['map', 'emissiveMap'].forEach((k) => {
        if (m[k] && m[k].isTexture) {
          m[k].anisotropy = maxAniso;
          m[k].needsUpdate = true;
        }
      });
    });
  });

  // Freeze static architecture world matrices (except dynamic floor/shell/roof/animated nodes)
  const animSet = new Set([
    ...(arch.animatedNodes || []),
    arch.exteriorShellGroup
  ]);
  scene.updateMatrixWorld(true);
  arch.root.traverse((obj) => {
    if (
      obj !== arch.root &&
      !arch.floorGroups.includes(obj) &&
      obj !== arch.roofGroup &&
      !animSet.has(obj)
    ) {
      obj.matrixAutoUpdate = false;
    }
  });

  let flyState = null;
  function flyTo(targetPos, targetLookAt) {
    if (!targetPos || !targetLookAt) {
      flyState = null;
      return;
    }
    flyState = {
      startPos: camera.position.clone(),
      endPos: new THREE.Vector3(...targetPos),
      startLook: controls.target.clone(),
      endLook: new THREE.Vector3(...targetLookAt),
      progress: 0
    };
  }

  function setNightMode(isNight) {
    weather.setWeather(isNight ? 'night' : 'sunny');
  }

  function setPerfMode(enableUltraSmooth) {
    ultraSmooth = Boolean(enableUltraSmooth);
    renderer.setPixelRatio(ultraSmooth ? 1.0 : Math.min(window.devicePixelRatio, 1.65));
    renderer.shadowMap.enabled = !ultraSmooth;
    sunLight.castShadow = !ultraSmooth;
    weather.setAccentsAllowed(!ultraSmooth);
    if (ultraSmooth) {
      nightAccent1.visible = false;
      nightAccent2.visible = false;
    }
    renderer.setSize(window.innerWidth, window.innerHeight);
    document.body.classList.toggle('perf-smooth', ultraSmooth);
    return ultraSmooth;
  }

  let simSpeed = 1;
  let simTime = 0;
  let currentFps = 60;
  let fpsFrames = 0;
  let fpsAccum = 0;

  hudApi = setupHUD({
    camera,
    controls,
    flyTo,
    workflows,
    agents,
    zones,
    exterior,
    globalLogistics,
    cityBlocks,
    attendance,
    pipeline,
    elevator,
    ceoFlight,
    voice,
    weather,
    decor,
    interactables,
    setNightMode,
    setPerfMode,
    getFps() {
      return currentFps;
    },
    setSimSpeed(s) {
      simSpeed = s;
    }
  });

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(ultraSmooth ? 1.0 : Math.min(window.devicePixelRatio, 1.65));
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  setTimeout(() => {
    loadingOverlay.classList.add('fade-out');
    setTimeout(() => loadingOverlay.remove(), 450);
  }, 260);

  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    const rawDt = Math.min(clock.getDelta(), 0.05);
    const simDt = rawDt * simSpeed;
    simTime += simDt;

    fpsFrames++;
    fpsAccum += rawDt;
    if (fpsAccum >= 0.5) {
      currentFps = Math.min(120, Math.round(fpsFrames / fpsAccum));
      fpsFrames = 0;
      fpsAccum = 0;
    }

    if (flyState) {
      flyState.progress = Math.min(1, flyState.progress + rawDt * 1.6);
      const k =
        flyState.progress < 0.5
          ? 4 * flyState.progress * flyState.progress * flyState.progress
          : 1 - Math.pow(-2 * flyState.progress + 2, 3) / 2;

      camera.position.lerpVectors(flyState.startPos, flyState.endPos, k);
      controls.target.lerpVectors(flyState.startLook, flyState.endLook, k);

      if (flyState.progress >= 1) flyState = null;
    }

    controls.update();
    arch.update(simTime);
    if (simSpeed > 0) {
      pipeline.update(simDt);
      elevator.update(simDt);
      exterior.update(simDt, simTime);
      globalLogistics.update(simDt, simTime);
      cityBlocks.update(simDt, simTime);
      zones.update(simTime, simDt);
      agents.update(simDt, simTime);
      ceoFlight.update(simDt, simTime);
      workflows.update(simTime);
      decor.update(simDt, simTime);
    }
    weather.update(rawDt, simTime);
    hudApi.update(rawDt);

    renderer.render(scene, camera);
  }

  animate();
}

init();
