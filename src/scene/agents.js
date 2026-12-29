import * as THREE from 'three';
import { ELEVATOR, FLOOR_H, ROOM_BY_ID, STAGES, floorY, roomCenter } from '../data/building.js?v=30';
import { AI_AGENTS } from '../data/officeData.js?v=30';
import { isFloorVisible, viewState } from '../sim/viewState.js?v=30';
import { buildStylizedAgent } from './characterBuilder.js?v=30';
import { findFloorPath, nearestWalkableWorld } from './navigation.js?v=30';

const MEETING_CHATTER = [
  '📊 Đề xuất tăng 30% sản lượng ThermoKĐ 500ml!',
  '🛒 TikTok Shop & Shopee đang lên Top tìm kiếm!',
  '🎨 Mẫu hộp quà từ tính 6 màu đã in 3D xong!',
  '🔍 QC cam kết 100% nắp LED đạt chuẩn trước xuất bến!',
  '🚚 Loading Bay sẵn sàng 2 xe tải giao nhanh 2H!',
  '✅ Nhất trí cao với chỉ thị của Ban Giám đốc!'
];

export function buildAgents(scene, interactables, { elevator, pipeline, zones, onCustomTaskDone } = {}) {
  const group = new THREE.Group();
  const taskLinesGroup = new THREE.Group();
  scene.add(group);
  scene.add(taskLinesGroup);

  const runtimeMap = new Map();
  const agentsState = [];
  let showTaskLines = true;
  let directivePulse = 0;
  let activeRoomEvent = null; // { roomId, label, participantIds: Set, duration, elapsed, chatterTick }

  function pickRoomSpot(room, exactIdx = 0) {
    if (room.workSpots && room.workSpots.length > 0) {
      const [wx, wz] = room.workSpots[exactIdx % room.workSpots.length];
      return nearestWalkableWorld(room.floor, wx, wz);
    }
    const [cx, cz] = roomCenter(room);
    return nearestWalkableWorld(room.floor, cx, cz);
  }

  AI_AGENTS.forEach((agent, idx) => {
    const rig = buildStylizedAgent(agent);
    const homeRoom = ROOM_BY_ID[agent.zoneId] || ROOM_BY_ID['r-lobby'];
    const [sx, sz] = pickRoomSpot(homeRoom, idx);
    rig.root.position.set(sx, floorY(homeRoom.floor), sz);
    group.add(rig.root);
    interactables.push(rig.hit);

    const maxPts = 28;
    const routeArray = new Float32Array(maxPts * 3);
    const routeAttr = new THREE.BufferAttribute(routeArray, 3);
    routeAttr.setUsage(THREE.DynamicDrawUsage);
    const routeGeom = new THREE.BufferGeometry();
    routeGeom.setAttribute('position', routeAttr);
    routeGeom.setDrawRange(0, 0);

    const routeLine = new THREE.Line(
      routeGeom,
      new THREE.LineBasicMaterial({ color: agent.accentColor, transparent: true, opacity: 0.45 })
    );
    routeLine.frustumCulled = false;
    routeLine.visible = false;
    taskLinesGroup.add(routeLine);

    const state = {
      agent,
      rig,
      routeLine,
      routeGeom,
      routeAttr,
      routeArray,
      floor: homeRoom.floor,
      energy: 70 + ((idx * 9) % 26),
      thought: `Khởi động tại ${homeRoom.shortName} (T${homeRoom.floor + 1})`,
      intent: 'idle',
      pose: 'work',
      activeStageId: null,
      roomId: homeRoom.id,
      subPath: [],
      subIndex: 0,
      totalPathDist: 1,
      distWalked: 0,
      speedMult: 1,
      mode: 'WORKING',
      waitTimer: (idx * 0.6) % 2.0,
      waitDuration: 3.6,
      walkPhase: idx * 1.1,
      progress: 0.3,
      currentTask: agent.liveStatus,
      customTask: null,
      pendingTravel: null,
      queuedDestination: null,
      ride: null,
      emote: null,
      speechText: null,
      speechTimer: 0,
      workCount: 0
    };

    runtimeMap.set(agent.id, state);
    agentsState.push(state);
  });

  function lerpAngle(current, target, factor) {
    let diff = target - current;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    return current + diff * factor;
  }

  function setSpeech(st, text, seconds = 4.2) {
    st.speechText = text;
    st.speechTimer = seconds;
  }

  function releaseStage(st) {
    if (st.activeStageId && pipeline) {
      pipeline.unassign(st.activeStageId, st.agent.id);
    }
    st.activeStageId = null;
  }

  function startSameFloorPath(st, goalX, goalZ, speedMult = 1) {
    const [wx, wz] = nearestWalkableWorld(st.floor, goalX, goalZ);
    st.subPath = findFloorPath(st.floor, st.rig.root.position.x, st.rig.root.position.z, wx, wz);
    st.subIndex = 0;
    st.distWalked = 0;
    st.speedMult = speedMult;
    let total = 0;
    let px = st.rig.root.position.x;
    let pz = st.rig.root.position.z;
    st.subPath.forEach(([nx, nz]) => {
      total += Math.hypot(nx - px, nz - pz);
      px = nx;
      pz = nz;
    });
    st.totalPathDist = Math.max(0.5, total);
    st.mode = 'WALKING';
  }

  function travelToRoom(st, room, opts = {}) {
    const {
      taskTitle = room.shortName,
      workDuration = 5.2,
      spotIndex = st.agent.num - 1,
      speedMult = 1,
      lookAt = null,
      pose = 'work'
    } = opts;

    // If agent is currently inside a moving/boarding elevator cabin, queue the redirect until they step out!
    if (st.mode === 'BOARDING' || st.mode === 'RIDING' || st.mode === 'EXITING') {
      st.queuedDestination = { room, opts };
      return;
    }

    // If agent was walking to or waiting at elevator, cancel old elevator reservation cleanly
    if (st.ride && elevator) {
      elevator.cancelRide(st.ride.rideId);
      st.ride = null;
      st.pendingTravel = null;
    }

    st.queuedDestination = null;
    const [gx, gz] = pickRoomSpot(room, spotIndex);
    st.roomId = room.id;
    st.waitDuration = workDuration;
    st.lookAt = lookAt || roomCenter(room);
    st.targetTitle = taskTitle;
    st.pose = pose;
    st.rig.coffeeProp.visible = false;
    if (st.rig.toolProp) st.rig.toolProp.visible = true;

    if (room.floor === st.floor || !elevator) {
      st.pendingTravel = null;
      startSameFloorPath(st, gx, gz, speedMult);
      return;
    }

    const ride = elevator.requestRide(st.floor, room.floor, st.agent.id);
    st.ride = ride;
    st.pendingTravel = { targetFloor: room.floor, gx, gz, speedMult };
    const [waitWalkX, waitWalkZ] = nearestWalkableWorld(st.floor, ride.waitX, ride.waitZ);
    st.subPath = findFloorPath(st.floor, st.rig.root.position.x, st.rig.root.position.z, waitWalkX, waitWalkZ);
    st.subIndex = 0;
    st.distWalked = 0;
    st.speedMult = speedMult;
    let total = 0;
    let px = st.rig.root.position.x;
    let pz = st.rig.root.position.z;
    st.subPath.forEach(([nx, nz]) => {
      total += Math.hypot(nx - px, nz - pz);
      px = nx;
      pz = nz;
    });
    st.totalPathDist = Math.max(1, total);
    st.mode = 'TO_ELEVATOR';
  }

  function decideNextAction(st) {
    releaseStage(st);
    const { agent } = st;

    // 1. Self-care: Rest at T2 Pantry when energy is low
    if (st.energy < 24) {
      const pantry = ROOM_BY_ID['r-pantry'];
      st.intent = 'rest';
      st.thought = `⚡ Pin còn ${Math.round(st.energy)}% — tự lên T2 Pantry uống Espresso`;
      setSpeech(st, '☕ Hơi mệt rồi, ghé Pantry nạp năng lượng!', 3.8);
      travelToRoom(st, pantry, {
        taskTitle: 'Nghỉ ngơi & uống Espresso tại Pantry',
        workDuration: 5.5,
        spotIndex: agent.num - 1,
        speedMult: 1.0,
        pose: 'coffee'
      });
      return;
    }

    // 2. Utility AI: score all ThermoKĐ 500ml pipeline stages
    let bestStage = null;
    let bestScore = -Infinity;
    if (pipeline) {
      STAGES.forEach((s) => {
        if (s.auto) return;
        const q = pipeline.queue(s.id);
        if (q <= 0) return;
        const skill = (agent.skills && agent.skills[s.id]) || 0;
        const canHelpBottleneck = agent.id === 'agent-10' && q >= 2;
        if (skill <= 0 && !canHelpBottleneck) return;
        const crowding = pipeline.assignedCount(s.id, agent.id);
        const score = skill * 42 + q * 22 - crowding * 19 + (s.roomId === agent.zoneId ? 6 : 0);
        if (score > bestScore) {
          bestScore = score;
          bestStage = s;
        }
      });
    }

    if (bestStage) {
      const room = ROOM_BY_ID[bestStage.roomId];
      const q = pipeline.queue(bestStage.id);
      pipeline.assign(bestStage.id, agent.id);
      st.activeStageId = bestStage.id;
      st.intent = 'stage';
      st.thought = `🧠 Thấy ${q} lô ThermoKĐ chờ "${bestStage.name}" — đến T${room.floor + 1} xử lý`;
      if (q >= 2) {
        setSpeech(st, `${bestStage.icon} Xử lý gấp ${q} lô ${bestStage.name}!`, 3.6);
      }
      travelToRoom(st, room, {
        taskTitle: `${bestStage.icon} ${bestStage.name}`,
        workDuration: 5.4,
        spotIndex: (agent.num - 1 + st.workCount) % room.workSpots.length,
        speedMult: q >= 2 ? 1.18 : 1.0,
        pose: 'work'
      });
      return;
    }

    // 3. Secondary autonomous tasks
    const roll = (st.workCount + agent.num) % 3;
    if (roll === 0) {
      const exec = ROOM_BY_ID['r-exec'];
      st.intent = 'report';
      st.thought = '📊 Dây chuyền ổn định — lên T3 báo cáo GĐ Nguyễn Đức Kiên';
      travelToRoom(st, exec, {
        taskTitle: 'Báo cáo KPI trực tiếp cho Ban Giám đốc',
        workDuration: 4.6,
        spotIndex: agent.num - 1,
        lookAt: [-11.5, -10.2],
        pose: 'meeting'
      });
    } else if (roll === 1 && agent.affinity?.data) {
      const dataRoom = ROOM_BY_ID['r-data'];
      st.intent = 'data';
      st.thought = '🖥️ Xuống T1 Data Center đồng bộ dữ liệu đơn hàng';
      travelToRoom(st, dataRoom, {
        taskTitle: 'Đồng bộ KPI tại Data Center T1',
        workDuration: 4.6,
        spotIndex: agent.num - 1,
        pose: 'work'
      });
    } else {
      const lobby = ROOM_BY_ID['r-lobby'];
      st.intent = 'showroom';
      st.thought = '🛎️ Ghé T1 Showroom kiểm tra mẫu trưng bày ThermoKĐ 500ml';
      travelToRoom(st, lobby, {
        taskTitle: 'Kiểm tra Showroom ThermoKĐ 500ml',
        workDuration: 4.6,
        spotIndex: agent.num - 1,
        lookAt: [-9.0, 5.2],
        pose: 'work'
      });
    }
  }

  function executeRoomAction(roomId, { forceAll = false } = {}) {
    const room = ROOM_BY_ID[roomId];
    if (!room || !room.roomAction) return null;
    const act = room.roomAction;

    const targetIds =
      forceAll || act.agents === 'all'
        ? AI_AGENTS.map((a) => a.id)
        : act.agents;

    directivePulse = 1.0;
    if (zones) zones.setRoomActive(room.id, act.duration);

    if (pipeline) {
      if (act.spawnBatch) {
        pipeline.spawnExtraBatches(act.spawnBatch, room.shortName);
      }
      if (act.boostStage) {
        pipeline.boostStageInstant(act.boostStage, room.shortName);
      }
    }

    activeRoomEvent = {
      roomId: room.id,
      label: forceAll && act.agents !== 'all' ? `👥 Tập hợp toàn công ty tại ${room.shortName}` : act.label,
      participantIds: new Set(targetIds),
      duration: act.duration,
      gatherTimer: 0,
      holdElapsed: 0,
      chatterTick: 2.2
    };

    targetIds.forEach((id, idx) => {
      const st = runtimeMap.get(id);
      if (!st) return;
      releaseStage(st);

      if (room.stage && pipeline) {
        pipeline.assign(room.stage, id);
        st.activeStageId = room.stage;
      }

      st.customTask = {
        taskId: null,
        title: act.label,
        priority: 'Khẩn',
        workDuration: act.duration,
        recharge: Boolean(act.rechargeAll || room.id === 'r-pantry'),
        roomEventId: room.id
      };
      st.intent = act.rechargeAll ? 'rest' : 'room-action';
      st.thought = `⚡ [${room.code}] Tham gia "${act.shortLabel}" tại ${room.shortName} (T${room.floor + 1})`;
      if (idx < 4 || targetIds.length === 10) {
        setSpeech(st, act.speech, 4.5);
      }

      travelToRoom(st, room, {
        taskTitle: act.label,
        workDuration: act.duration + 18,
        spotIndex: idx, // Exact 0..9 non-overlapping spot!
        speedMult: 1.65,
        lookAt: act.lookAt || roomCenter(room),
        pose: act.pose || 'work'
      });
    });

    return {
      room,
      action: act,
      count: targetIds.length,
      toast:
        forceAll && act.agents !== 'all'
          ? `👥 Đã triệu tập cả 10 NPC tới ${room.code} ${room.shortName}!`
          : act.toast
    };
  }

  function dismissRoomAction() {
    if (!activeRoomEvent) return false;
    const prevRoomId = activeRoomEvent.roomId;
    const ids = Array.from(activeRoomEvent.participantIds);
    activeRoomEvent = null;
    if (zones) {
      zones.clearRoomActive(prevRoomId);
      zones.updateMeetingScreen(false, 0);
    }
    ids.forEach((id) => {
      const st = runtimeMap.get(id);
      if (!st) return;
      st.customTask = null;
      st.rig.coffeeProp.visible = false;
      if (st.rig.toolProp) st.rig.toolProp.visible = true;
      setSpeech(st, '🚀 Rõ! Quay lại vị trí sản xuất!', 3.2);
      decideNextAction(st);
    });
    return true;
  }

  function updateRouteVisual(st) {
    if (!showTaskLines) {
      st.routeLine.visible = false;
      return;
    }
    const isMoving = (st.mode === 'WALKING' || st.mode === 'TO_ELEVATOR') && st.subIndex < st.subPath.length;
    if (!isMoving) {
      st.routeLine.visible = false;
      return;
    }
    if (viewState.focusFloor === 'all') {
      st.routeLine.visible = false;
      return;
    }
    const cur = st.rig.root.position;
    const curFloorFloat = cur.y / FLOOR_H;
    if (!isFloorVisible(curFloorFloat)) {
      st.routeLine.visible = false;
      return;
    }

    st.routeLine.visible = true;
    const arr = st.routeArray;
    const maxPts = arr.length / 3;
    const y = floorY(st.floor) + 0.06;
    arr[0] = cur.x;
    arr[1] = y;
    arr[2] = cur.z;
    let count = 1;
    for (let i = st.subIndex; i < st.subPath.length && count < maxPts; i++) {
      const base = count * 3;
      arr[base] = st.subPath[i][0];
      arr[base + 1] = y;
      arr[base + 2] = st.subPath[i][1];
      count++;
    }
    st.routeGeom.setDrawRange(0, count);
    st.routeAttr.needsUpdate = true;
    st.routeLine.material.opacity = (st.customTask ? 0.85 : 0.42) + directivePulse * 0.4;
  }

  function stepAlongPath(st, dt, moveSpeed, elapsed) {
    if (st.subIndex >= st.subPath.length) return true;
    const { rig } = st;
    const [tx, tz] = st.subPath[st.subIndex];
    const dx = tx - rig.root.position.x;
    const dz = tz - rig.root.position.z;
    const dist = Math.hypot(dx, dz);

    if (dist < 0.14) {
      rig.root.position.x = tx;
      rig.root.position.z = tz;
      st.subIndex++;
      return st.subIndex >= st.subPath.length;
    }

    const step = Math.min(dist, moveSpeed * dt);
    rig.root.position.x += (dx / dist) * step;
    rig.root.position.z += (dz / dist) * step;
    st.distWalked += step;
    rig.root.rotation.y = lerpAngle(rig.root.rotation.y, Math.atan2(dx, dz), Math.min(1, dt * 11));

    st.walkPhase += dt * moveSpeed * 3.5;
    const swing = Math.sin(st.walkPhase) * 0.58;
    rig.leftLegPivot.rotation.x = swing;
    rig.rightLegPivot.rotation.x = -swing;
    rig.leftArmPivot.rotation.x = -swing * 0.68;
    rig.leftArmPivot.rotation.z = 0;
    rig.rightArmPivot.rotation.x = -0.32 + swing * 0.28;
    rig.rightArmPivot.rotation.z = 0;
    rig.body.position.y = Math.abs(Math.sin(st.walkPhase)) * 0.05;
    rig.headPivot.rotation.y = Math.sin(st.walkPhase * 0.5) * 0.08;
    st.progress = Math.min(0.98, st.distWalked / Math.max(1, st.totalPathDist));
    rig.holoHalo.rotation.z = elapsed * 1.8;
    return false;
  }

  return {
    executeRoomAction,
    dismissRoomAction,
    getRoomActionState(roomId) {
      if (!activeRoomEvent || (roomId && activeRoomEvent.roomId !== roomId)) return null;
      let arrived = 0;
      activeRoomEvent.participantIds.forEach((id) => {
        const st = runtimeMap.get(id);
        if (st && st.roomId === activeRoomEvent.roomId && st.mode === 'WORKING') arrived++;
      });
      return {
        roomId: activeRoomEvent.roomId,
        label: activeRoomEvent.label,
        total: activeRoomEvent.participantIds.size,
        arrived,
        gathering: arrived < activeRoomEvent.participantIds.size && activeRoomEvent.gatherTimer < 16,
        remaining: Math.max(0, Math.ceil(activeRoomEvent.duration - activeRoomEvent.holdElapsed))
      };
    },
    getAgentsInRoom(roomId) {
      return agentsState
        .filter((st) => st.roomId === roomId)
        .map((st) => ({
          agent: st.agent,
          arrived: st.mode === 'WORKING' && st.floor === (ROOM_BY_ID[roomId]?.floor ?? 0),
          mode: st.mode,
          floor: st.floor
        }));
    },
    setTaskLinesVisible(visible) {
      showTaskLines = visible;
      taskLinesGroup.visible = visible;
    },
    triggerDirective() {
      directivePulse = 1.0;
      agentsState.forEach((st, i) => {
        if (i % 2 === 0) setSpeech(st, '⚡ Rõ! Đã nhận lệnh điều phối từ Ban Giám đốc!', 3.8);
      });
    },
    say(agentId, text, seconds = 4.5) {
      const st = runtimeMap.get(agentId);
      if (st) setSpeech(st, text, seconds);
    },
    triggerInteraction(agentId, actionType) {
      const st = runtimeMap.get(agentId);
      if (!st) return;
      const lines = {
        wave: '👋 Xin chào Sếp! Sẵn sàng nhận lệnh!',
        clap: '👏 Chúc mừng doanh số ThermoKĐ vượt KPI!',
        cheer: '🎉 Chốt đơn bùng nổ 100%!',
        coffee: '☕ Cảm ơn ly Espresso thơm phức!',
        dance: '💃 Nạp năng lượng cùng đội ngũ!'
      };
      if (actionType === 'coffee') st.energy = Math.min(100, st.energy + 28);
      st.emote = { type: actionType, timer: 2.8 };
      setSpeech(st, lines[actionType] || '✨ Tuyệt vời!', 3.6);
    },
    assignCustomTask({ agentId, fromLeaderName, title, targetPos, priority, taskId, zoneId }) {
      const st = runtimeMap.get(agentId);
      if (!st) return false;
      releaseStage(st);

      const targetRoom =
        (zoneId && ROOM_BY_ID[zoneId]) ||
        ROOM_BY_ID[st.agent.zoneId] ||
        ROOM_BY_ID['r-exec'];

      st.customTask = {
        taskId,
        title,
        priority,
        workDuration: priority === 'Khẩn' ? 4.2 : 5.2
      };
      st.intent = 'custom';
      st.thought = `📌 Nhận lệnh từ ${fromLeaderName}: "${title}" (T${targetRoom.floor + 1})`;
      directivePulse = 1.0;
      setSpeech(st, `📌 Nhận việc từ ${fromLeaderName}: "${title}"`, 5.0);
      travelToRoom(st, targetRoom, {
        taskTitle: title,
        workDuration: st.customTask.workDuration,
        spotIndex: st.agent.num - 1,
        speedMult: priority === 'Khẩn' ? 1.35 : 1.18,
        lookAt: targetPos || roomCenter(targetRoom),
        pose: targetRoom.id === 'r-meeting' ? 'meeting' : 'work'
      });
      return true;
    },
    summonMeeting(fromLeaderName = 'GĐ Nguyễn Đức Kiên') {
      const res = executeRoomAction('r-meeting', { forceAll: true });
      if (res) {
        agentsState.forEach((st, idx) => {
          if (idx % 3 === 0) {
            setSpeech(st, `🤝 Lên Phòng Họp T3 theo lệnh ${fromLeaderName}!`, 4.5);
          }
        });
      }
      return res;
    },
    getAgentPosition(id) {
      const st = runtimeMap.get(id);
      return st ? st.rig.root.position : null;
    },
    getAgentRuntime(id) {
      const st = runtimeMap.get(id);
      if (!st) return null;
      return {
        pos: st.rig.root.position,
        floor: st.floor,
        energy: Math.round(st.energy),
        thought: st.thought,
        roomId: st.roomId,
        task: st.currentTask,
        mode: st.mode,
        progress: st.progress,
        speechText: st.speechTimer > 0 ? st.speechText : null,
        hasCustomTask: Boolean(st.customTask)
      };
    },
    getAllPositions() {
      return agentsState.map((st) => ({
        id: st.agent.id,
        pos: st.rig.root.position,
        floor: st.floor,
        energy: Math.round(st.energy),
        thought: st.thought
      }));
    },
    update(dt, elapsed) {
      if (directivePulse > 0) directivePulse = Math.max(0, directivePulse - dt * 0.6);

      // Update active room group event (early arrivers stay until everyone gathers & session completes!)
      if (activeRoomEvent) {
        let arrivedCount = 0;
        const arrivedStates = [];
        const totalTarget = activeRoomEvent.participantIds.size;
        activeRoomEvent.participantIds.forEach((id) => {
          const st = runtimeMap.get(id);
          if (st && st.roomId === activeRoomEvent.roomId && st.mode === 'WORKING') {
            arrivedCount++;
            arrivedStates.push(st);
          }
        });

        activeRoomEvent.gatherTimer += dt;
        const everyoneHere = arrivedCount >= totalTarget || activeRoomEvent.gatherTimer >= 16;
        if (everyoneHere) {
          activeRoomEvent.holdElapsed += dt;
        }

        if (zones && activeRoomEvent.roomId === 'r-meeting') {
          zones.updateMeetingScreen(true, arrivedCount);
        }

        // Keep early arrivers seated together until the group session concludes!
        const sessionDone = activeRoomEvent.holdElapsed >= activeRoomEvent.duration;
        arrivedStates.forEach((st) => {
          if (!sessionDone && st.customTask?.roomEventId === activeRoomEvent.roomId) {
            st.waitTimer = Math.min(st.waitDuration * 0.85, activeRoomEvent.holdElapsed);
            st.progress = everyoneHere
              ? Math.min(1, activeRoomEvent.holdElapsed / Math.max(1, activeRoomEvent.duration))
              : arrivedCount / Math.max(1, totalTarget);
          }
        });

        // Periodic live discussion bubbles when agents are gathered in the room!
        activeRoomEvent.chatterTick -= dt;
        if (activeRoomEvent.chatterTick <= 0 && arrivedStates.length > 0) {
          activeRoomEvent.chatterTick = 2.4;
          const speaker = arrivedStates[Math.floor(elapsed * 3) % arrivedStates.length];
          if (activeRoomEvent.roomId === 'r-meeting') {
            const line = MEETING_CHATTER[Math.floor(elapsed * 2) % MEETING_CHATTER.length];
            setSpeech(speaker, line, 3.2);
          }
        }

        if (sessionDone) {
          const finishedRoomId = activeRoomEvent.roomId;
          if (zones && finishedRoomId === 'r-meeting') {
            zones.updateMeetingScreen(false, 0);
          }
          activeRoomEvent.participantIds.forEach((id) => {
            const st = runtimeMap.get(id);
            if (st && st.customTask?.roomEventId === finishedRoomId) {
              st.customTask = null;
              st.waitTimer = st.waitDuration;
            }
          });
          activeRoomEvent = null;
        }
      }

      agentsState.forEach((st) => {
        const { agent, rig } = st;
        if (st.speechTimer > 0) st.speechTimer = Math.max(0, st.speechTimer - dt);

        const isIndoor = viewState.focusFloor !== 'all';
        const curFloorFloat = rig.root.position.y / FLOOR_H;
        rig.root.visible = isIndoor && isFloorVisible(curFloorFloat);

        if (st.emote) {
          st.emote.timer -= dt;
          const ePhase = elapsed * 10;
          rig.coffeeProp.visible = st.emote.type === 'coffee';
          if (st.emote.type === 'wave') {
            rig.rightArmPivot.rotation.z = -2.4 + Math.sin(ePhase) * 0.45;
            rig.rightArmPivot.rotation.x = -0.3;
          } else if (st.emote.type === 'clap' || st.emote.type === 'cheer') {
            rig.leftArmPivot.rotation.x = -1.6 + Math.sin(ePhase) * 0.4;
            rig.rightArmPivot.rotation.x = -1.6 + Math.sin(ePhase) * 0.4;
            rig.body.position.y = Math.abs(Math.sin(ePhase * 0.6)) * 0.14;
          } else if (st.emote.type === 'dance') {
            rig.leftArmPivot.rotation.z = 1.4 + Math.sin(ePhase) * 0.6;
            rig.rightArmPivot.rotation.z = -1.4 - Math.sin(ePhase) * 0.6;
            rig.body.position.y = Math.abs(Math.sin(ePhase)) * 0.12;
            rig.root.rotation.y += dt * 4;
          } else {
            rig.leftArmPivot.rotation.x = -1.1 + Math.sin(ePhase * 0.4) * 0.15;
            rig.body.position.y = Math.abs(Math.sin(ePhase * 0.5)) * 0.06;
          }
          if (st.emote.timer <= 0) {
            st.emote = null;
            rig.coffeeProp.visible = false;
            rig.leftArmPivot.rotation.z = 0;
            rig.rightArmPivot.rotation.z = 0;
          }
          rig.holoHalo.rotation.z = elapsed * 1.8;
          return;
        }

        const moveSpeed = agent.speed * (st.speedMult || 1);

        if (st.mode === 'TO_ELEVATOR') {
          st.currentTask = `Ra thang máy ${st.ride.cabinId} (T${st.floor + 1} → T${st.pendingTravel.targetFloor + 1})`;
          const arrivedWait = stepAlongPath(st, dt, moveSpeed, elapsed);
          if (arrivedWait) {
            st.mode = 'WAIT_ELEVATOR';
            rig.leftLegPivot.rotation.x = 0;
            rig.rightLegPivot.rotation.x = 0;
          }
        } else if (st.mode === 'WAIT_ELEVATOR') {
          st.currentTask = `Đợi thang máy ${st.ride.cabinId} (T${st.floor + 1})`;
          rig.root.rotation.y = lerpAngle(rig.root.rotation.y, Math.PI, Math.min(1, dt * 6));
          rig.body.position.y = Math.sin(elapsed * 3 + st.walkPhase) * 0.015;
          if (elevator.isReadyToBoard(st.ride.rideId)) {
            st.mode = 'BOARDING';
          }
        } else if (st.mode === 'BOARDING') {
          st.currentTask = `Vào cabin ${st.ride.cabinId}`;
          const dx = st.ride.cabinX - rig.root.position.x;
          const dz = st.ride.cabinZ - rig.root.position.z;
          const dist = Math.hypot(dx, dz);
          if (dist < 0.12) {
            rig.root.position.x = st.ride.cabinX;
            rig.root.position.z = st.ride.cabinZ;
            elevator.notifyBoarded(st.ride.rideId);
            st.mode = 'RIDING';
          } else {
            const step = Math.min(dist, moveSpeed * 1.15 * dt);
            rig.root.position.x += (dx / dist) * step;
            rig.root.position.z += (dz / dist) * step;
            rig.root.rotation.y = lerpAngle(rig.root.rotation.y, Math.atan2(dx, dz), Math.min(1, dt * 10));
          }
        } else if (st.mode === 'RIDING') {
          st.currentTask = `Đi thang máy ${st.ride.cabinId} → T${st.pendingTravel.targetFloor + 1}`;
          rig.root.position.y = elevator.getRideY(st.ride.rideId);
          rig.root.rotation.y = lerpAngle(rig.root.rotation.y, 0, Math.min(1, dt * 6));
          rig.leftLegPivot.rotation.x = 0;
          rig.rightLegPivot.rotation.x = 0;
          rig.leftArmPivot.rotation.x = -0.15;
          rig.rightArmPivot.rotation.x = -0.45;
          if (elevator.isReadyToExit(st.ride.rideId)) {
            st.floor = st.pendingTravel.targetFloor;
            rig.root.position.y = floorY(st.floor);
            st.mode = 'EXITING';
          }
        } else if (st.mode === 'EXITING') {
          st.currentTask = `Ra khỏi thang máy T${st.floor + 1}`;
          const targetExitZ = ELEVATOR.waitZ;
          const dz = targetExitZ - rig.root.position.z;
          if (Math.abs(dz) < 0.14) {
            rig.root.position.z = targetExitZ;
            elevator.notifyExited(st.ride.rideId);
            const pt = st.pendingTravel;
            st.ride = null;
            st.pendingTravel = null;

            if (st.queuedDestination) {
              const qd = st.queuedDestination;
              st.queuedDestination = null;
              travelToRoom(st, qd.room, qd.opts);
            } else {
              startSameFloorPath(st, pt.gx, pt.gz, pt.speedMult);
            }
          } else {
            rig.root.position.z += Math.sign(dz) * Math.min(Math.abs(dz), moveSpeed * 1.2 * dt);
            rig.root.rotation.y = lerpAngle(rig.root.rotation.y, 0, Math.min(1, dt * 8));
          }
        } else if (st.mode === 'WALKING') {
          st.currentTask = `Di chuyển: ${st.targetTitle || agent.shortTitle}`;
          const arrived = stepAlongPath(st, dt, moveSpeed, elapsed);
          if (arrived) {
            st.mode = 'WORKING';
            st.waitTimer = 0;
            st.progress = 0;
            if (st.activeStageId && pipeline) {
              pipeline.setActive(st.activeStageId, agent.id, true);
            }
          }
        } else {
          // WORKING / ATTENDING ROOM FUNCTION
          st.waitTimer += dt;
          st.progress = Math.min(1, st.waitTimer / Math.max(1, st.waitDuration));
          st.currentTask = st.customTask ? st.customTask.title : st.targetTitle || agent.liveStatus;

          const isRecharging = st.intent === 'rest' || st.customTask?.recharge;
          if (isRecharging) {
            st.energy = Math.min(100, st.energy + dt * 18);
          } else {
            st.energy = Math.max(8, st.energy - dt * 1.8);
          }

          if (st.activeStageId && pipeline) {
            const workBoost = st.customTask?.roomEventId ? 2.1 : 1.15;
            const done = pipeline.addWork(st.activeStageId, dt * workBoost, agent);
            if (done) {
              setSpeech(st, `✅ Xong Lô #${done.batch.id} (${done.stage.icon})!`, 3.6);
            }
          }

          if (st.lookAt) {
            const dx = st.lookAt[0] - rig.root.position.x;
            const dz = st.lookAt[1] - rig.root.position.z;
            if (Math.hypot(dx, dz) > 0.05) {
              rig.root.rotation.y = lerpAngle(rig.root.rotation.y, Math.atan2(dx, dz), Math.min(1, dt * 6));
            }
          }

          rig.leftLegPivot.rotation.x *= 0.85;
          rig.rightLegPivot.rotation.x *= 0.85;

          // Role / Room-Action specific expressive pose!
          if (st.pose === 'coffee' || isRecharging) {
            rig.coffeeProp.visible = true;
            const sip = Math.max(0, Math.sin(elapsed * 1.8 + st.walkPhase));
            rig.leftArmPivot.rotation.x = -0.75 - sip * 0.55;
            rig.leftArmPivot.rotation.z = -0.18;
            rig.rightArmPivot.rotation.x = -0.35;
            rig.headPivot.rotation.x = -sip * 0.14;
            rig.body.position.y = Math.sin(elapsed * 2.2 + st.walkPhase) * 0.015;
          } else if (st.pose === 'meeting') {
            rig.coffeeProp.visible = false;
            rig.leftArmPivot.rotation.x = -0.35 + Math.sin(elapsed * 2.8 + st.walkPhase) * 0.22;
            rig.rightArmPivot.rotation.x = -0.58 + Math.cos(elapsed * 2.4 + st.walkPhase) * 0.18;
            rig.headPivot.rotation.y = Math.sin(elapsed * 1.4 + st.walkPhase) * 0.18;
            rig.headPivot.rotation.x = Math.sin(elapsed * 2.6 + st.walkPhase) * 0.07;
            rig.body.position.y = Math.sin(elapsed * 2.4 + st.walkPhase) * 0.015;
          } else if (st.pose === 'cheer') {
            rig.coffeeProp.visible = false;
            rig.leftArmPivot.rotation.x = -1.25 + Math.sin(elapsed * 5 + st.walkPhase) * 0.35;
            rig.rightArmPivot.rotation.x = -0.85 + Math.cos(elapsed * 5 + st.walkPhase) * 0.28;
            rig.body.position.y = Math.abs(Math.sin(elapsed * 4 + st.walkPhase)) * 0.05;
          } else {
            rig.coffeeProp.visible = false;
            rig.leftArmPivot.rotation.x = -0.2 + Math.sin(elapsed * 2.5 + st.walkPhase) * 0.12;
            rig.rightArmPivot.rotation.x = -0.62 + Math.sin(elapsed * 3.4 + st.walkPhase) * 0.08;
            rig.headPivot.rotation.x = 0.08 + Math.sin(elapsed * 2.0 + st.walkPhase) * 0.04;
            rig.headPivot.rotation.y = Math.sin(elapsed * 1.3 + st.walkPhase) * 0.1;
            rig.body.position.y = Math.sin(elapsed * 2.5 + st.walkPhase) * 0.015;
          }

          if (st.waitTimer >= st.waitDuration) {
            st.waitTimer = 0;
            st.workCount++;
            rig.coffeeProp.visible = false;
            rig.headPivot.rotation.set(0, 0, 0);
            if (st.customTask) {
              const finished = st.customTask;
              st.customTask = null;
              if (finished.taskId) {
                setSpeech(st, `✅ Hoàn thành: "${finished.title}"`, 4.0);
                if (onCustomTaskDone) onCustomTaskDone(finished.taskId, agent);
              }
            }
            decideNextAction(st);
          }
        }

        rig.holoHalo.rotation.z = elapsed * 1.8;
        updateRouteVisual(st);
      });
    }
  };
}
