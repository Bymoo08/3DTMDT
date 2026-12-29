import * as THREE from 'three';
import { ELEVATOR, FLOORS, floorY } from '../data/building.js?v=30';
import { viewState } from '../sim/viewState.js?v=30';

const CABIN_SLOTS = [
  [-0.42, -0.42],
  [0.42, -0.42],
  [-0.42, 0.36],
  [0.42, 0.36],
  [0.0, -0.04]
];

function createFloorIndicatorTexture(text, color = '#22d3ee') {
  const canvas = document.createElement('canvas');
  canvas.width = 220;
  canvas.height = 68;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#071326';
  ctx.fillRect(0, 0, 220, 68);
  ctx.strokeStyle = color;
  ctx.lineWidth = 4;
  ctx.strokeRect(3, 3, 214, 62);
  ctx.fillStyle = color;
  ctx.font = 'bold 28px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(text, 110, 44);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return { tex, ctx, canvas };
}

export function buildElevator(scene) {
  const group = new THREE.Group();
  const totalH = floorY(3) + 2.0;
  const { core, cabins, cabinW, cabinD, cabinH, cabinZ, doorZ } = ELEVATOR;
  const shaftW = core.x2 - core.x1;
  const shaftD = core.z2 - core.z1;

  const frameMat = new THREE.MeshStandardMaterial({ color: '#0f172a', metalness: 0.75, roughness: 0.25 });
  const railMat = new THREE.MeshStandardMaterial({ color: '#475569', metalness: 0.8, roughness: 0.2 });
  const shaftGlass = new THREE.MeshStandardMaterial({
    color: '#bae6fd',
    transparent: true,
    opacity: 0.18,
    roughness: 0.12,
    side: THREE.DoubleSide
  });

  // Structural steel columns & internal guide rails
  [core.x1, 0, core.x2].forEach((px) => {
    [core.z1, core.z2].forEach((pz) => {
      if (px === 0 && pz === core.z2) return;
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.18, totalH, 0.18), frameMat);
      col.position.set(px, totalH / 2, pz);
      col.castShadow = true;
      group.add(col);
    });
  });

  cabins.forEach((cab) => {
    [-0.85, 0.85].forEach((ox) => {
      const guide = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, totalH - 0.5, 8), railMat);
      guide.position.set(cab.x + ox, totalH / 2, core.z1 + 0.2);
      group.add(guide);
    });
  });

  const backGlass = new THREE.Mesh(new THREE.BoxGeometry(shaftW, totalH, 0.06), shaftGlass);
  backGlass.position.set(0, totalH / 2, core.z1);
  group.add(backGlass);

  [-shaftW / 2, shaftW / 2].forEach((sx) => {
    const sideGlass = new THREE.Mesh(new THREE.BoxGeometry(0.06, totalH, shaftD), shaftGlass);
    sideGlass.position.set(sx, totalH / 2, (core.z1 + core.z2) / 2);
    group.add(sideGlass);
  });

  // Rooftop Elevator Penthouse Machine Cap with glowing strip
  const cap = new THREE.Mesh(new THREE.BoxGeometry(shaftW + 0.4, 0.65, shaftD + 0.4), frameMat);
  cap.position.set(0, totalH + 0.25, (core.z1 + core.z2) / 2);
  group.add(cap);

  const capLed = new THREE.Mesh(
    new THREE.BoxGeometry(shaftW + 0.44, 0.08, shaftD + 0.44),
    new THREE.MeshStandardMaterial({ color: '#38bdf8', emissive: '#38bdf8', emissiveIntensity: 1.0 })
  );
  capLed.position.set(0, totalH + 0.52, (core.z1 + core.z2) / 2);
  group.add(capLed);

  // Per-floor landing portals, sliding glass doors & call buttons
  const landingDoors = [];
  FLOORS.forEach((fl) => {
    const y = floorY(fl.index);
    const header = new THREE.Mesh(new THREE.BoxGeometry(shaftW + 0.16, 0.34, 0.26), frameMat);
    header.position.set(0, y + 2.86, doorZ);
    group.add(header);

    // Center call kiosk pillar between Twin Cabins A & B
    const kiosk = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.35, 0.14), frameMat);
    kiosk.position.set(0, y + 0.68, doorZ + 0.08);
    group.add(kiosk);

    const callLed = new THREE.Mesh(
      new THREE.BoxGeometry(0.1, 0.22, 0.03),
      new THREE.MeshStandardMaterial({ color: fl.color, emissive: fl.color, emissiveIntensity: 1.1 })
    );
    callLed.position.set(0, y + 1.08, doorZ + 0.16);
    group.add(callLed);

    const floorDoors = cabins.map((cab, cIdx) => {
      const doorMat = new THREE.MeshStandardMaterial({
        color: cIdx === 0 ? '#38bdf8' : '#fb923c',
        transparent: true,
        opacity: 0.38,
        roughness: 0.12
      });
      const left = new THREE.Mesh(new THREE.BoxGeometry(0.95, 2.66, 0.07), doorMat);
      left.position.set(cab.x - 0.48, y + 1.33, doorZ);
      group.add(left);

      const right = new THREE.Mesh(new THREE.BoxGeometry(0.95, 2.66, 0.07), doorMat);
      right.position.set(cab.x + 0.48, y + 1.33, doorZ);
      group.add(right);

      return { cabId: cab.id, baseX: cab.x, left, right, openAmount: 0 };
    });
    landingDoors.push(floorDoors);
  });

  // Twin Glowing Glass Cabins (A: Cyan, B: Orange)
  const cabinStates = cabins.map((cab, idx) => {
    const cGroup = new THREE.Group();
    const accent = idx === 0 ? '#22d3ee' : '#fb923c';
    const floorMat = new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.45, roughness: 0.35 });
    const glowMat = new THREE.MeshStandardMaterial({
      color: accent,
      emissive: accent,
      emissiveIntensity: 0.95
    });
    const cabGlass = new THREE.MeshStandardMaterial({
      color: '#e0f2fe',
      transparent: true,
      opacity: 0.26,
      roughness: 0.12
    });

    const floorMesh = new THREE.Mesh(new THREE.BoxGeometry(cabinW, 0.12, cabinD), floorMat);
    floorMesh.position.y = 0.06;
    cGroup.add(floorMesh);

    // Interior handrail on back wall
    const handrail = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, cabinW - 0.25, 8), railMat);
    handrail.rotation.z = Math.PI / 2;
    handrail.position.set(0, 0.95, -cabinD / 2 + 0.1);
    cGroup.add(handrail);

    const roofMesh = new THREE.Mesh(new THREE.BoxGeometry(cabinW, 0.12, cabinD), floorMat);
    roofMesh.position.y = cabinH;
    cGroup.add(roofMesh);

    const stripTop = new THREE.Mesh(new THREE.BoxGeometry(cabinW + 0.05, 0.08, cabinD + 0.05), glowMat);
    stripTop.position.y = cabinH - 0.06;
    cGroup.add(stripTop);

    const stripBot = new THREE.Mesh(new THREE.BoxGeometry(cabinW + 0.04, 0.05, cabinD + 0.04), glowMat);
    stripBot.position.y = 0.12;
    cGroup.add(stripBot);

    const backPanel = new THREE.Mesh(new THREE.BoxGeometry(cabinW, cabinH, 0.08), cabGlass);
    backPanel.position.set(0, cabinH / 2, -cabinD / 2);
    cGroup.add(backPanel);

    [-cabinW / 2, cabinW / 2].forEach((sx) => {
      const side = new THREE.Mesh(new THREE.BoxGeometry(0.06, cabinH, cabinD), cabGlass);
      side.position.set(sx, cabinH / 2, 0);
      cGroup.add(side);
    });

    const startFloor = idx === 0 ? 0 : 1;
    const ind = createFloorIndicatorTexture(`${cab.id} • T${startFloor + 1}`, accent);
    const indMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(1.25, 0.38),
      new THREE.MeshBasicMaterial({ map: ind.tex })
    );
    indMesh.position.set(0, cabinH + 0.22, cabinD / 2 + 0.02);
    cGroup.add(indMesh);

    cGroup.position.set(cab.x, floorY(startFloor), cabinZ);
    group.add(cGroup);

    return {
      id: cab.id,
      x: cab.x,
      mesh: cGroup,
      ind,
      color: accent,
      floorF: startFloor,
      lastText: '',
      state: 'IDLE', // IDLE | TO_PICKUP | BOARDING | TO_DEST | ALIGHTING
      pickupFloor: startFloor,
      destFloor: startFloor,
      batch: [],
      queue: [],
      doorOpen: false,
      timer: 0
    };
  });

  scene.add(group);

  let rideSeq = 1;
  const activeRides = new Map();

  function updateIndicator(st) {
    const flNum = Math.round(st.floorF) + 1;
    const arrow = st.state === 'TO_DEST' || st.state === 'TO_PICKUP'
      ? (st.destFloor > st.floorF || st.pickupFloor > st.floorF ? '▲' : '▼')
      : '•';
    const text = `${st.id} ${arrow} T${flNum}${st.batch.length ? ` (${st.batch.length})` : ''}`;
    if (text !== st.lastText) {
      st.lastText = text;
      const { ctx, tex } = st.ind;
      ctx.fillStyle = '#071326';
      ctx.fillRect(0, 0, 220, 68);
      ctx.strokeStyle = st.color;
      ctx.lineWidth = 4;
      ctx.strokeRect(3, 3, 214, 62);
      ctx.fillStyle = st.color;
      ctx.font = 'bold 26px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(text, 110, 44);
      tex.needsUpdate = true;
    }
  }

  function assignSlot(cab) {
    const used = new Set(cab.batch.map((j) => j.slotIdx));
    for (let i = 0; i < CABIN_SLOTS.length; i++) {
      if (!used.has(i)) return i;
    }
    return cab.batch.length % CABIN_SLOTS.length;
  }

  return {
    requestRide(fromFloor, toFloor, agentId) {
      // Join an already-boarding cabin on the same floor->dest if space allows
      let chosen = cabinStates.find(
        (c) =>
          c.state === 'BOARDING' &&
          c.pickupFloor === fromFloor &&
          c.destFloor === toFloor &&
          c.batch.length < CABIN_SLOTS.length
      );

      if (!chosen) {
        chosen = cabinStates[0];
        let bestScore = Infinity;
        cabinStates.forEach((c) => {
          const sameTripQueued = c.queue.some((q) => q.fromFloor === fromFloor && q.toFloor === toFloor) ? -2.5 : 0;
          const score = c.queue.length * 1.4 + c.batch.length * 0.8 + Math.abs(c.floorF - fromFloor) + sameTripQueued;
          if (score < bestScore) {
            bestScore = score;
            chosen = c;
          }
        });
      }

      const rideId = `ride-${rideSeq++}`;
      const slotIdx = (rideSeq + chosen.queue.length) % CABIN_SLOTS.length;
      const [ox, oz] = CABIN_SLOTS[slotIdx];
      const job = {
        rideId,
        agentId,
        fromFloor,
        toFloor,
        slotIdx,
        cabinSpotX: chosen.x + ox,
        cabinSpotZ: cabinZ + oz,
        waitSpotX: chosen.x + ox * 1.15,
        waitSpotZ: ELEVATOR.waitZ + (slotIdx % 2) * 0.38,
        boarded: false,
        exited: false
      };

      if (
        chosen.state === 'BOARDING' &&
        chosen.pickupFloor === fromFloor &&
        chosen.destFloor === toFloor &&
        chosen.batch.length < CABIN_SLOTS.length
      ) {
        const sIdx = assignSlot(chosen);
        job.slotIdx = sIdx;
        job.cabinSpotX = chosen.x + CABIN_SLOTS[sIdx][0];
        job.cabinSpotZ = cabinZ + CABIN_SLOTS[sIdx][1];
        chosen.batch.push(job);
      } else {
        chosen.queue.push(job);
      }

      activeRides.set(rideId, { cabin: chosen, job });
      return {
        rideId,
        cabinId: chosen.id,
        cabinX: job.cabinSpotX,
        cabinZ: job.cabinSpotZ,
        waitX: job.waitSpotX,
        waitZ: job.waitSpotZ
      };
    },
    cancelRide(rideId) {
      const rec = activeRides.get(rideId);
      if (!rec) return;
      const { cabin, job } = rec;
      cabin.queue = cabin.queue.filter((j) => j.rideId !== rideId);
      cabin.batch = cabin.batch.filter((j) => j.rideId !== rideId);
      job.exited = true;
      activeRides.delete(rideId);
    },
    isReadyToBoard(rideId) {
      const rec = activeRides.get(rideId);
      if (!rec) return false;
      return rec.cabin.state === 'BOARDING' && rec.cabin.batch.some((j) => j.rideId === rideId);
    },
    notifyBoarded(rideId) {
      const rec = activeRides.get(rideId);
      if (rec) rec.job.boarded = true;
    },
    isReadyToExit(rideId) {
      const rec = activeRides.get(rideId);
      if (!rec) return true;
      return rec.cabin.state === 'ALIGHTING' && rec.cabin.batch.some((j) => j.rideId === rideId);
    },
    notifyExited(rideId) {
      const rec = activeRides.get(rideId);
      if (rec) {
        rec.job.exited = true;
        activeRides.delete(rideId);
      }
    },
    getRideY(rideId) {
      const rec = activeRides.get(rideId);
      return rec ? floorY(rec.cabin.floorF) : 0;
    },
    getStatusSummary() {
      return cabinStates.map((c) => `${c.id}: T${Math.round(c.floorF) + 1}`).join(' • ');
    },
    update(dt) {
      group.visible = viewState.focusFloor !== 'all';
      cabinStates.forEach((cab, cIdx) => {
        cab.doorOpen = false;

        if (cab.state === 'IDLE') {
          if (cab.queue.length > 0) {
            const first = cab.queue.shift();
            cab.pickupFloor = first.fromFloor;
            cab.destFloor = first.toFloor;
            first.slotIdx = 0;
            first.cabinSpotX = cab.x + CABIN_SLOTS[0][0];
            first.cabinSpotZ = cabinZ + CABIN_SLOTS[0][1];
            cab.batch = [first];

            // Batch up to 5 passengers sharing the same trip!
            const remaining = [];
            for (const q of cab.queue) {
              if (
                cab.batch.length < CABIN_SLOTS.length &&
                q.fromFloor === cab.pickupFloor &&
                q.toFloor === cab.destFloor
              ) {
                const sIdx = cab.batch.length;
                q.slotIdx = sIdx;
                q.cabinSpotX = cab.x + CABIN_SLOTS[sIdx][0];
                q.cabinSpotZ = cabinZ + CABIN_SLOTS[sIdx][1];
                cab.batch.push(q);
              } else {
                remaining.push(q);
              }
            }
            cab.queue = remaining;
            cab.state = 'TO_PICKUP';
            cab.timer = 0;
          }
        } else if (cab.state === 'TO_PICKUP') {
          const diff = cab.pickupFloor - cab.floorF;
          if (Math.abs(diff) < 0.025) {
            cab.floorF = cab.pickupFloor;
            cab.state = 'BOARDING';
            cab.timer = 0;
          } else {
            cab.floorF += Math.sign(diff) * Math.min(Math.abs(diff), ELEVATOR.speed * dt);
          }
        } else if (cab.state === 'BOARDING') {
          cab.doorOpen = true;
          cab.timer += dt;

          // Pull any newly-queued matching passengers if space remains
          if (cab.batch.length < CABIN_SLOTS.length && cab.queue.length > 0) {
            const remaining = [];
            for (const q of cab.queue) {
              if (
                cab.batch.length < CABIN_SLOTS.length &&
                q.fromFloor === cab.pickupFloor &&
                q.toFloor === cab.destFloor
              ) {
                const sIdx = assignSlot(cab);
                q.slotIdx = sIdx;
                q.cabinSpotX = cab.x + CABIN_SLOTS[sIdx][0];
                q.cabinSpotZ = cabinZ + CABIN_SLOTS[sIdx][1];
                cab.batch.push(q);
              } else {
                remaining.push(q);
              }
            }
            cab.queue = remaining;
          }

          if (cab.batch.length === 0) {
            cab.state = 'IDLE';
          } else {
            const allBoarded = cab.batch.every((j) => j.boarded);
            const someBoarded = cab.batch.some((j) => j.boarded);
            if ((allBoarded && cab.timer >= 0.25) || (someBoarded && cab.timer >= 1.7) || cab.timer >= 5.0) {
              // Keep boarded passengers, requeue stragglers still walking down the corridor
              const ready = cab.batch.filter((j) => j.boarded);
              const stragglers = cab.batch.filter((j) => !j.boarded);
              if (ready.length > 0) {
                cab.batch = ready;
                cab.queue.unshift(...stragglers);
                cab.state = 'TO_DEST';
                cab.timer = 0;
              } else if (cab.timer >= 6.5) {
                // Nobody reached yet — requeue and serve other requests if any
                cab.queue.push(...stragglers);
                cab.batch = [];
                cab.state = 'IDLE';
              }
            }
          }
        } else if (cab.state === 'TO_DEST') {
          const diff = cab.destFloor - cab.floorF;
          if (Math.abs(diff) < 0.025) {
            cab.floorF = cab.destFloor;
            cab.state = 'ALIGHTING';
            cab.timer = 0;
          } else {
            cab.floorF += Math.sign(diff) * Math.min(Math.abs(diff), ELEVATOR.speed * dt);
          }
        } else if (cab.state === 'ALIGHTING') {
          cab.doorOpen = true;
          cab.timer += dt;
          const allExited = cab.batch.every((j) => j.exited);
          if ((allExited && cab.timer >= 0.25) || cab.timer >= 3.8) {
            cab.batch.forEach((j) => activeRides.delete(j.rideId));
            cab.batch = [];
            cab.state = 'IDLE';
            cab.timer = 0;
          }
        }

        cab.mesh.position.y = floorY(cab.floorF);
        updateIndicator(cab);

        landingDoors.forEach((floorPair, fIdx) => {
          const d = floorPair[cIdx];
          const shouldOpen = cab.doorOpen && Math.round(cab.floorF) === fIdx;
          d.openAmount = THREE.MathUtils.lerp(d.openAmount, shouldOpen ? 0.75 : 0, Math.min(1, dt * 9));
          d.left.position.x = d.baseX - 0.48 - d.openAmount;
          d.right.position.x = d.baseX + 0.48 + d.openAmount;
        });
      });
    }
  };
}
