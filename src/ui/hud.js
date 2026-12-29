import * as THREE from 'three';
import { PRODUCT, STAGES, roomCenter } from '../data/building.js?v=30';
import { AI_AGENTS, CAMERA_PRESETS, LEADERS, ZONES } from '../data/officeData.js?v=30';
import { statusMeta } from '../sim/attendance.js?v=30';
import { isFloorVisible, viewState } from '../sim/viewState.js?v=30';
import { exportDailyReportXlsx } from '../utils/xlsxExport.js?v=30';

export function setupHUD({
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
  getFps,
  setSimSpeed
}) {
  const labelsLayer = document.getElementById('labels-layer');
  const hudHeader = document.getElementById('hud-header');
  const leftDock = document.getElementById('left-dock');
  const roomsList = document.getElementById('rooms-list');
  const rosterList = document.getElementById('roster-list');
  const taskFeedList = document.getElementById('task-feed-list');
  const camButtons = document.getElementById('cam-buttons');
  const zoneSelect = document.getElementById('zone-select');
  const inspectorDrawer = document.getElementById('inspector-drawer');
  const inspectorContent = document.getElementById('inspector-content');

  const btnOpenTaskModal = document.getElementById('btn-open-task-modal');
  const btnCeoTrip = document.getElementById('btn-ceo-trip');
  const btnThemeMode = document.getElementById('btn-theme-mode');
  const btnVoice = document.getElementById('btn-toggle-voice');
  const btnPerfMode = document.getElementById('btn-perf-mode');
  const fpsBadge = document.getElementById('fps-badge');
  const voicePaBanner = document.getElementById('voice-pa-banner');
  const voicePaMeta = document.getElementById('voice-pa-meta');
  const voicePaText = document.getElementById('voice-pa-text');
  const btnStopVoice = document.getElementById('btn-stop-voice');
  const btnDialogue = document.getElementById('btn-toggle-dialogue');
  const btnTour = document.getElementById('btn-toggle-tour');
  const btnFireworks = document.getElementById('btn-fireworks');
  const btnLabels = document.getElementById('btn-toggle-labels');
  const btnWorkflows = document.getElementById('btn-toggle-workflows');
  const btnCinema = document.getElementById('btn-toggle-cinema');
  const btnCollapseRoster = document.getElementById('btn-collapse-roster');
  const btnCloseInspector = document.getElementById('btn-close-inspector');

  // Task Modal Elements
  const taskModal = document.getElementById('task-modal');
  const btnCloseModal = document.getElementById('btn-close-modal');
  const btnCancelModal = document.getElementById('btn-cancel-modal');
  const taskForm = document.getElementById('task-form');
  const formLeader = document.getElementById('form-leader');
  const formAgent = document.getElementById('form-agent');
  const formZone = document.getElementById('form-zone');
  const formTitle = document.getElementById('form-title');
  const toastBanner = document.getElementById('toast-banner');

  // Daily Report & Zalo Elements
  const btnDailyReport = document.getElementById('btn-daily-report');
  const reportModal = document.getElementById('report-modal');
  const btnCloseReport = document.getElementById('btn-close-report');
  const reportTimestamp = document.getElementById('report-timestamp');
  const reportKpis = document.getElementById('report-kpis');
  const reportTextEl = document.getElementById('report-text');
  const quickContactsEl = document.getElementById('quick-contacts');
  const zaloPhoneInput = document.getElementById('zalo-phone');
  const zaloNameInput = document.getElementById('zalo-contact-name');
  const btnSendZalo = document.getElementById('btn-send-zalo');
  const btnExportExcel = document.getElementById('btn-export-excel');
  const btnCopyReport = document.getElementById('btn-copy-report');
  const zaloModeTag = document.getElementById('zalo-mode-tag');
  const btnToggleZaloCfg = document.getElementById('btn-toggle-zalo-cfg');
  const zaloBotConfigEl = document.getElementById('zalo-bot-config');
  const zaloApiUrlInput = document.getElementById('zalo-api-url');
  const zaloBotTokenInput = document.getElementById('zalo-bot-token');
  const btnSaveZaloCfg = document.getElementById('btn-save-zalo-cfg');
  const btnClearZaloCfg = document.getElementById('btn-clear-zalo-cfg');
  const zaloAutoEnabled = document.getElementById('zalo-auto-enabled');
  const zaloAutoTime = document.getElementById('zalo-auto-time');
  const btnSaveSchedule = document.getElementById('btn-save-schedule');
  const zaloSchedStatus = document.getElementById('zalo-sched-status');

  // D-Pad Elements
  const dpadUp = document.getElementById('dpad-up');
  const dpadDown = document.getElementById('dpad-down');
  const dpadLeft = document.getElementById('dpad-left');
  const dpadRight = document.getElementById('dpad-right');
  const dpadHome = document.getElementById('dpad-home');
  const dpadZoomIn = document.getElementById('dpad-zoom-in');
  const dpadZoomOut = document.getElementById('dpad-zoom-out');

  let showLabels = true;
  let showWorkflows = true;
  let showDialogue = true;
  let isNight = false;
  let tourActive = false;
  let tourPaused = false;
  let tourTimer = 0;
  let tourIndex = 0;
  let followAgentId = null;
  let followVehicleId = null;
  let followCeoTrip = false;
  let inspectedItem = null;

  // Dynamic Task Feed State
  let nextTaskSeq = 7;
  const tasks = [
    {
      id: 'T-01',
      title: 'Phân phối chỉ tiêu ThermoKĐ toàn sàn hôm nay',
      assigner: 'GĐ Nguyễn Đức Kiên',
      agentId: 'agent-10',
      zoneId: 'r-exec',
      priority: 'Cao',
      status: 'running'
    },
    {
      id: 'T-02',
      title: 'Đóng gói lô ThermoKĐ & đẩy ra băng chuyền',
      assigner: 'PGĐ Phan Bá Định',
      agentId: 'agent-9',
      zoneId: 'r-warehouse',
      priority: 'Cao',
      status: 'running'
    },
    {
      id: 'T-03',
      title: 'Quay Livestream & cắt 18 clip TikTok ThermoKĐ',
      assigner: 'GĐ Nguyễn Đức Kiên',
      agentId: 'agent-5',
      zoneId: 'r-studio',
      priority: 'Bình thường',
      status: 'running'
    },
    {
      id: 'T-04',
      title: 'Kiểm định QC & dán vận đơn xuất Loading Bay',
      assigner: 'PGĐ Phan Bá Định',
      agentId: 'agent-8',
      zoneId: 'r-qc',
      priority: 'Khẩn',
      status: 'running'
    },
    {
      id: 'T-05',
      title: 'Phân tích giá đối thủ & định giá ThermoKĐ',
      assigner: 'GĐ Nguyễn Đức Kiên',
      agentId: 'agent-4',
      zoneId: 'r-rnd',
      priority: 'Cao',
      status: 'done'
    },
    {
      id: 'T-06',
      title: 'Trình ký lịch họp chiến lược Tầng 3',
      assigner: 'PGĐ Phan Bá Định',
      agentId: 'agent-3',
      zoneId: 'r-meeting',
      priority: 'Bình thường',
      status: 'done'
    }
  ];

  function showToast(msg) {
    toastBanner.textContent = msg;
    toastBanner.classList.remove('hidden');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => toastBanner.classList.add('hidden'), 3400);
  }

  function syncDockTop() {
    if (!hudHeader) return;
    const bottom = Math.ceil(hudHeader.getBoundingClientRect().bottom) + 8;
    leftDock.style.top = `${bottom}px`;
    leftDock.style.maxHeight = `calc(100vh - ${bottom + 136}px)`;
    inspectorDrawer.style.top = `${bottom}px`;
    inspectorDrawer.style.maxHeight = `calc(100vh - ${bottom + 72}px)`;
    if (voicePaBanner) {
      voicePaBanner.style.top = `${bottom}px`;
    }
  }
  syncDockTop();
  if (typeof ResizeObserver !== 'undefined' && hudHeader) {
    new ResizeObserver(syncDockTop).observe(hudHeader);
  }
  window.addEventListener('resize', syncDockTop);

  // Populate Task Modal Dropdowns
  AI_AGENTS.forEach((a) => {
    const opt = document.createElement('option');
    opt.value = a.id;
    opt.textContent = `${a.icon} #${a.num} ${a.title}`;
    formAgent.appendChild(opt);
  });

  ZONES.forEach((z) => {
    const opt = document.createElement('option');
    opt.value = z.id;
    opt.textContent = `${z.code}: ${z.name}`;
    formZone.appendChild(opt);
  });

  document.querySelectorAll('.preset-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      formTitle.value = chip.dataset.text;
    });
  });

  function renderTaskFeed() {
    const total = tasks.length;
    const done = tasks.filter((t) => t.status === 'done').length;
    const active = total - done;

    document.getElementById('stat-total').textContent = String(total);
    document.getElementById('stat-done').textContent = String(done);
    document.getElementById('stat-active').textContent = String(active);
    document.getElementById('tab-task-count').textContent = String(total);

    taskFeedList.innerHTML = '';
    tasks.forEach((t) => {
      const ag = AI_AGENTS.find((a) => a.id === t.agentId);
      const z = ZONES.find((zn) => zn.id === t.zoneId);
      const card = document.createElement('div');
      card.className = `task-card ${t.priority === 'Khẩn' && t.status !== 'done' ? 'urgent' : ''}`;
      const badgeCls = t.status === 'done' ? 'done' : t.priority === 'Khẩn' ? 'urgent' : 'running';
      const badgeTxt = t.status === 'done' ? '✓ Hoàn thành' : t.priority === 'Khẩn' ? '🔥 Khẩn' : '⚡ Đang làm';
      card.innerHTML = `
        <div class="task-card-top">
          <span class="task-badge ${badgeCls}">${t.id} • ${badgeTxt}</span>
          <span class="task-meta">${z ? z.code : ''}</span>
        </div>
        <div class="task-title">${t.title}</div>
        <div class="task-meta">${t.assigner} → ${ag ? `${ag.icon} #${ag.num} ${ag.shortTitle}` : ''}</div>
        <button class="task-map-btn" data-agent="${t.agentId}">📍 Xem trên bản đồ →</button>
      `;
      card.querySelector('.task-map-btn').addEventListener('click', () => {
        if (ag) selectItem('agent', ag);
      });
      taskFeedList.appendChild(card);
    });
  }

  renderTaskFeed();

  // Dock Tabs ("Phòng" vs "Việc" vs "Đội xe / Xuất khẩu" vs "Công" vs "NPC")
  document.querySelectorAll('.dock-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.dock-tab').forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');
      const target = tab.dataset.tab;
      document.getElementById('tab-rooms')?.classList.toggle('hidden', target !== 'rooms');
      document.getElementById('tab-tasks').classList.toggle('hidden', target !== 'tasks');
      document.getElementById('tab-product').classList.toggle('hidden', target !== 'product');
      document.getElementById('tab-attendance')?.classList.toggle('hidden', target !== 'attendance');
      document.getElementById('tab-roster').classList.toggle('hidden', target !== 'roster');
    });
  });

  const topAttChip = document.getElementById('top-attendance-chip');
  if (topAttChip) {
    topAttChip.addEventListener('click', () => {
      leftDock.classList.remove('collapsed');
      btnCollapseRoster.textContent = '▾';
      document.querySelector('.dock-tab[data-tab="attendance"]')?.click();
    });
  }

  // Trigger a Room's dedicated Function + Speak Vietnamese Voice Announcement!
  function triggerRoomFunction(roomId, { forceAll = false } = {}) {
    const zone = ZONES.find((z) => z.id === roomId);
    if (!zone) return;
    const res = agents.executeRoomAction(roomId, { forceAll });
    if (!res) return;

    if (voice) {
      voice.speakRoomAction(zone, { forceAll });
    }
    selectItem('zone', zone);
    renderRoomsTab();
    renderProductTab();
    showToast(res.toast);
  }

  // Render 13 Functional Rooms list in Left Dock
  const roomCardCounts = new Map();
  const roomCardEls = new Map();
  function renderRoomsTab() {
    if (!roomsList) return;
    roomsList.innerHTML = '';
    roomCardCounts.clear();
    roomCardEls.clear();

    // Order T3 -> T2 -> T1 (with Meeting Room & Pantry easy to spot!)
    const ordered = [...ZONES].sort((a, b) => b.floor - a.floor);
    ordered.forEach((z) => {
      const act = z.roomAction;
      const isAll = act?.agents === 'all';
      const card = document.createElement('div');
      card.className = 'room-func-card';
      card.dataset.roomId = z.id;
      card.innerHTML = `
        <div class="rfc-top">
          <div class="rfc-title"><span>${z.icon}</span><span>${z.shortName}</span></div>
          <span class="rfc-floor">${z.code}</span>
        </div>
        <div class="rfc-actions">
          <span class="rfc-npc-count" data-count-for="${z.id}">👥 0 NPC</span>
          ${
            act
              ? `<button type="button" class="rfc-act-btn ${isAll ? 'all-hands' : ''}" data-act-room="${z.id}" title="${act.desc}">${act.shortLabel}</button>`
              : ''
          }
        </div>
      `;
      card.addEventListener('click', (e) => {
        if (e.target.closest('.rfc-act-btn')) return;
        selectItem('zone', z);
      });
      const btn = card.querySelector('.rfc-act-btn');
      if (btn) {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          triggerRoomFunction(z.id, { forceAll: false });
        });
      }
      roomsList.appendChild(card);
      roomCardEls.set(z.id, card);
      roomCardCounts.set(z.id, card.querySelector('.rfc-npc-count'));
    });
  }
  renderRoomsTab();

  // Floor Switcher ("Toàn tòa", T3, T2, T1)
  function setFocusFloor(fl, fly = true) {
    viewState.focusFloor = fl === 'all' ? 'all' : Number(fl);
    document.querySelectorAll('.floor-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.floor === String(fl));
    });
    if (fly) {
      const presetId = fl === 'all' ? 'overview' : `floor-${fl}`;
      const p = CAMERA_PRESETS.find((x) => x.id === presetId);
      if (p) {
        followAgentId = null;
        followCeoTrip = false;
        flyTo(p.pos, p.target);
        zoneSelect.value = p.id;
      }
    }
  }
  document.querySelectorAll('.floor-btn').forEach((btn) => {
    btn.addEventListener('click', () => setFocusFloor(btn.dataset.floor, true));
  });

  const topExportChip = document.getElementById('top-export-chip');
  if (topExportChip) {
    topExportChip.addEventListener('click', () => {
      leftDock.classList.remove('collapsed');
      btnCollapseRoster.textContent = '▾';
      document.querySelector('.dock-tab[data-tab="product"]')?.click();
    });
  }

  function dispatchGlobalOrder(mode = 'sea') {
    if (!pipeline || !pipeline.triggerManualExport) return;
    const res = pipeline.triggerManualExport(mode);
    const targetPreset = mode === 'sea' ? 'seaport' : mode === 'air' ? 'airport' : 'mega-city';
    applyPreset(targetPreset);
    if (voice) {
      const clipKey = mode === 'sea' ? 'export-sea' : mode === 'air' ? 'export-air' : 'export-city';
      const msg =
        mode === 'sea'
          ? 'Cảng Biển Quốc Tế Kiên Định vừa bốc xếp container ThermoKĐ lên tàu viễn dương xuất khẩu sang thị trường quốc tế!'
          : mode === 'air'
          ? 'Sân bay Quốc tế Kiên Định Air Cargo kích hoạt chuyên cơ không vận lô hàng ThermoKĐ hỏa tốc ra thế giới!'
          : 'Đội xe nhanh TMDT Express và dàn Drone giao hàng đồng loạt vận chuyển đơn ThermoKĐ đi khắp các quận Đại Đô Thị!';
      voice.speakClip(clipKey, msg, {
        roomCode: mode === 'sea' ? 'PORT' : mode === 'air' ? 'AIR' : 'CITY',
        roomName: mode === 'sea' ? 'Cảng Biển Quốc Tế' : mode === 'air' ? 'Sân Bay Cargo Quốc Tế' : 'Mạng lưới Đô Thị',
        voiceId: mode === 'city' ? 'vi-VN-HoaiMyNeural' : 'vi-VN-NamMinhNeural',
        voiceLabel: mode === 'city' ? 'Giọng Hoài My AI' : 'Giọng Nam Minh AI'
      });
    }
    renderProductTab();
    showToast(`🌍 Đã điều phối ${res.boxes} hộp ThermoKĐ: ${res.route}`);
  }

  function renderProductTab() {
    if (!pipeline) return;
    const cardEl = document.getElementById('product-card');
    const hubEl = document.getElementById('export-hub-card');
    const listEl = document.getElementById('pipeline-list');
    const evEl = document.getElementById('pipeline-events');
    const topUsdEl = document.getElementById('stat-export-usd');
    if (topUsdEl) topUsdEl.textContent = `$${(pipeline.stats.exportUsd || 0).toLocaleString('en-US')}`;
    if (!cardEl || !listEl || !evEl) return;

    const revM = (pipeline.stats.revenue / 1e6).toFixed(1);
    cardEl.innerHTML = `
      <div class="product-title">🧴 ${PRODUCT.name}</div>
      <div class="product-meta">SKU: ${PRODUCT.sku} • ${(PRODUCT.price / 1000).toFixed(0)}k/hộp • ${PRODUCT.batchSize} hộp/lô</div>
      <div class="product-kpis">
        <div class="pk-item"><span>Tổng giao</span><strong>${pipeline.stats.delivered} hộp</strong></div>
        <div class="pk-item"><span>Đang SX</span><strong>${pipeline.wip()} lô</strong></div>
        <div class="pk-item"><span>Doanh thu</span><strong>${revM}tr</strong></div>
      </div>
    `;

    if (hubEl) {
      hubEl.innerHTML = `
        <div class="eh-head">
          <span>🌍 Vận chuyển Đô thị &amp; Xuất khẩu</span>
          <span class="eh-usd">$${(pipeline.stats.exportUsd || 0).toLocaleString('en-US')}</span>
        </div>
        <div class="eh-channels">
          <div class="eh-chan"><span>🚚 Khắp Phố</span><strong>${pipeline.stats.domesticBoxes || 0}</strong><small>5 Quận &amp; Drone</small></div>
          <div class="eh-chan"><span>🚢 Tàu Biển</span><strong>${pipeline.stats.seaExportBoxes || 0}</strong><small>${pipeline.stats.seaShipments || 0} chuyến</small></div>
          <div class="eh-chan"><span>✈️ Máy Bay</span><strong>${pipeline.stats.airExportBoxes || 0}</strong><small>${pipeline.stats.airShipments || 0} chuyến</small></div>
        </div>
        <div class="eh-route-bar" title="${pipeline.stats.lastRoute || ''}">⚡ ${pipeline.stats.lastRoute || 'Đang vận chuyển đa kênh'}</div>
        <div class="eh-actions">
          <button type="button" class="eh-btn sea" data-exp="sea" title="Xuất khẩu bằng Tàu Container Viễn Dương">🚢 Xuất Tàu</button>
          <button type="button" class="eh-btn air" data-exp="air" title="Xuất khẩu bằng Máy bay Cargo Quốc tế">✈️ Xuất Bay</button>
          <button type="button" class="eh-btn" data-exp="city" title="Vận chuyển nhanh đi khắp các quận Thành phố">🚚 Giao Phố</button>
        </div>
      `;
      hubEl.querySelectorAll('.eh-btn').forEach((b) => {
        b.addEventListener('click', () => dispatchGlobalOrder(b.dataset.exp));
      });
    }

    listEl.innerHTML = '';
    pipeline.stages.forEach((s) => {
      const row = document.createElement('div');
      row.className = 'pipe-row';
      const q = s.batches.length;
      row.innerHTML = `
        <span class="pipe-name">${s.icon} ${s.name}</span>
        <span class="pipe-q ${q >= 2 ? 'hot' : ''}">${q} lô</span>
      `;
      row.addEventListener('click', () => {
        if (s.roomId) applyPreset(s.roomId);
        else applyPreset('exterior');
      });
      listEl.appendChild(row);
    });

    evEl.innerHTML = pipeline.events
      .slice(0, 6)
      .map((ev) => `<div class="pipe-ev ${ev.type || ''}">${ev.text}</div>`)
      .join('');
  }
  if (pipeline) {
    renderProductTab();
    pipeline.onEvent(() => renderProductTab());
  }

  // =========================================================
  // TRACKABLE LOGISTICS FLEET (AIRPORT / SEAPORT / 3 WAREHOUSES)
  // =========================================================
  const fleetListEl = document.getElementById('fleet-track-list');
  const fleetActiveTag = document.getElementById('ft-active-tag');
  const fleetRowEls = new Map();

  function setFollowVehicle(vehId) {
    followVehicleId = vehId;
    if (vehId) {
      followAgentId = null;
      followCeoTrip = false;
      setFocusFloor('all', false);
    }
    if (cityBlocks) cityBlocks.setTrackedVehicle(vehId);
    if (fleetActiveTag) {
      const v = cityBlocks?.getVehicle(vehId);
      fleetActiveTag.textContent = v ? `🎯 Đang bám ${v.code}` : 'GPS Live';
    }
    fleetRowEls.forEach((els, id) => {
      const on = id === vehId;
      els.card.classList.toggle('tracked', on);
      els.btn.textContent = on ? '🎯 Đang bám' : '🎯 Theo dõi';
    });
    vehiclePins.forEach((vp) => {
      vp.pillEl.classList.toggle('tracked', vp.id === vehId);
    });
    if (vehId) {
      const v = cityBlocks?.getVehicle(vehId);
      if (v) {
        flyTo(null, null);
        controls.target.set(v.pos.x, v.pos.y + 1.8, v.pos.z);
        camera.position.set(v.pos.x + 15, v.pos.y + 12, v.pos.z + 17);
        controls.update();
        renderInspector('vehicle', v);
      }
    }
  }

  function initFleetTrackUI() {
    if (!fleetListEl || !cityBlocks) return;
    fleetListEl.innerHTML = '';
    fleetRowEls.clear();
    cityBlocks.getFleet().forEach((v) => {
      const row = document.createElement('div');
      row.className = 'ft-item';
      row.innerHTML = `
        <div class="ft-top">
          <span class="ft-code">${v.icon} ${v.code} • ${v.destName.split(' (')[0]}</span>
          <button type="button" class="ft-track-btn">🎯 Theo dõi</button>
        </div>
        <div class="ft-sub">${v.statusText}</div>
        <div class="ft-bar-wrap">
          <div class="ft-bar"><div class="ft-bar-fill" style="width:${v.progressPct}%"></div></div>
          <span class="ft-pct">${v.progressPct}%</span>
        </div>
      `;
      const btn = row.querySelector('.ft-track-btn');
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (followVehicleId === v.id) {
          setFollowVehicle(null);
          showToast(`⏹️ Đã dừng bám camera theo xe ${v.code}`);
        } else {
          setFollowVehicle(v.id);
          showToast(`🎯 Camera đang bám theo ${v.code} (${v.destName})!`);
        }
      });
      row.addEventListener('click', () => {
        setFollowVehicle(v.id);
      });
      fleetListEl.appendChild(row);
      fleetRowEls.set(v.id, {
        card: row,
        btn,
        sub: row.querySelector('.ft-sub'),
        fill: row.querySelector('.ft-bar-fill'),
        pct: row.querySelector('.ft-pct')
      });
    });
  }

  // =========================================================
  // EMPLOYEE ATTENDANCE (CHẤM CÔNG 12 NHÂN VIÊN)
  // =========================================================
  const attSummaryEl = document.getElementById('att-summary-card');
  const attRosterEl = document.getElementById('att-roster-list');
  const btnCheckinAll = document.getElementById('btn-checkin-all');

  function renderAttendanceUI() {
    if (!attendance) return;
    const sum = attendance.getSummary(26);
    const statRateEl = document.getElementById('stat-att-rate');
    if (statRateEl) statRateEl.textContent = `${sum.onTime}/${sum.total} (${sum.attendanceRate}%)`;

    if (attSummaryEl) {
      attSummaryEl.innerHTML = `
        <div class="att-sum-title">
          <span>🕒 Chấm công Tháng 12/2026</span>
          <span style="color:#fde047">${sum.attendanceRate}% Chuyên cần</span>
        </div>
        <div class="att-sum-grid">
          <div class="att-sum-box"><span>Có mặt</span><strong>${sum.total}/${sum.total}</strong></div>
          <div class="att-sum-box"><span>Tổng công</span><strong>${sum.totalWorkDays}/${sum.maxWorkDays}</strong></div>
          <div class="att-sum-box"><span>Tăng ca OT</span><strong>${sum.totalOt.toFixed(1)}h</strong></div>
        </div>
      `;
    }

    if (attRosterEl) {
      attRosterEl.innerHTML = '';
      attendance.getEmployees().forEach((emp) => {
        const st = statusMeta(emp.status);
        const card = document.createElement('div');
        card.className = 'att-card';
        card.innerHTML = `
          <div class="att-row1">
            <span class="att-name">${emp.empCode} • ${emp.fullName}</span>
            <span class="att-badge ${st.cls}">${st.label}</span>
          </div>
          <div class="att-meta">${emp.role} • ${emp.dept}</div>
          <div class="att-foot">
            <span>🕒 Vào: <b>${emp.checkIn}</b> • Công: <b>${emp.workDays}/26</b> • OT: <b>${emp.otHours}h</b></span>
            <div class="att-btns">
              <button type="button" class="att-mini-btn" data-act="toggle" title="Cập nhật trạng thái chấm công / tăng ca">✓ Chấm</button>
              <button type="button" class="att-mini-btn" data-act="locate" title="Xem nhân sự trong tòa nhà 3D">📍 Xem</button>
            </div>
          </div>
        `;
        card.querySelector('[data-act="toggle"]').addEventListener('click', () => {
          const updated = attendance.checkInEmployee(emp.empCode);
          if (updated) {
            const m = statusMeta(updated.status);
            showToast(`🕒 Đã cập nhật chấm công ${updated.fullName}: ${m.label} (${updated.workDays}/26 công)`);
          }
        });
        card.querySelector('[data-act="locate"]').addEventListener('click', () => {
          if (emp.entityType === 'leader') {
            const l = LEADERS.find((x) => x.id === emp.entityId);
            if (l) selectItem('leader', l);
          } else {
            const a = AI_AGENTS.find((x) => x.id === emp.entityId);
            if (a) selectItem('agent', a);
          }
        });
        attRosterEl.appendChild(card);
      });
    }
  }

  function triggerCompanyFaceIdCheckIn(flyGate = true) {
    if (!attendance) return;
    const t = attendance.checkInAllNow();
    if (flyGate) applyPreset('faceid-gate');
    AI_AGENTS.forEach((a, idx) => {
      if (idx % 2 === 0) agents.say(a.id, `✅ Đã chấm công FaceID (${t})`, 3.6);
    });
    if (voice) {
      voice.speakClip(
        'r-lobby',
        `Hệ thống chấm công AI FaceID tại Sảnh Tầng 1 đã xác nhận đủ 12 trên 12 nhân sự có mặt đúng giờ lúc ${t}!`,
        { roomCode: 'FACE-ID', roomName: 'Cổng Chấm Công Nhân Sự', voiceLabel: 'Giọng Hoài My AI' }
      );
    }
    showToast(`✅ Đã điểm danh & chấm công FaceID đủ 12/12 nhân viên lúc ${t}!`);
  }

  if (btnCheckinAll) {
    btnCheckinAll.addEventListener('click', () => triggerCompanyFaceIdCheckIn(true));
  }
  if (attendance) {
    attendance.onChange(() => {
      renderAttendanceUI();
      if (!reportModal.classList.contains('hidden')) refreshMonthlyReportModal();
    });
    renderAttendanceUI();
  }

  // 3D Projected Static & Moving Pins
  const staticPins = [];
  const leaderPins = [];
  const agentPins = [];
  const vehiclePins = [];

  function syncCeoTripButton() {
    if (!btnCeoTrip || !ceoFlight) return;
    const st = ceoFlight.getStatus();
    btnCeoTrip.classList.toggle('active-flight', st.isAway);
    if (st.phase === 'AT_HQ') {
      btnCeoTrip.innerHTML = '<span>🚁</span> Công tác Landmark';
    } else if (st.phase === 'AT_LANDMARK') {
      btnCeoTrip.innerHTML = '<span>🏛️</span> Đón Sếp Kiên về';
    } else if (st.phase === 'FLYING_TO_HQ' || st.phase === 'WALK_LM_TO_HELI' || st.phase === 'WALK_ROOF_TO_T3') {
      btnCeoTrip.innerHTML = '<span>✈️</span> Đang bay về Trụ sở...';
    } else {
      btnCeoTrip.innerHTML = '<span>🚁</span> Đang bay tới Landmark...';
    }
  }

  function engageCeoFollowCamera() {
    if (!ceoFlight) return;
    if (tourActive) stopReviewTour();
    followAgentId = null;
    if (followVehicleId) setFollowVehicle(null);
    followCeoTrip = true;
    setFocusFloor('all', false);
    const st = ceoFlight.getStatus();
    const p = st.kienPos;
    if (st.phase === 'AT_LANDMARK') {
      flyTo([22, 152, -158], [p.x, p.y + 1.4, p.z]);
    } else {
      flyTo([p.x + 22, Math.max(27, p.y + 11), p.z + 21], [p.x, p.y + 1.5, p.z]);
    }
  }

  function handleCeoTripAction() {
    if (!ceoFlight) return;
    const st = ceoFlight.getStatus();
    if (st.phase === 'AT_HQ') {
      ceoFlight.startBusinessTrip();
      if (tourActive) stopReviewTour();
      followAgentId = null;
      if (followVehicleId) setFollowVehicle(null);
      followCeoTrip = true;
      setFocusFloor('all', false);
      flyTo([34, 28, 22], [9.5, 17.2, 0.5]);
      showToast('🚁 Sếp Kiên lên Chuyên cơ KĐ-ONE bay đi Đỉnh Landmark 88 — PGĐ Phan Bá Định ở lại điều hành Công ty!');
    } else if (st.phase === 'AT_LANDMARK') {
      ceoFlight.returnToHQ();
      engageCeoFollowCamera();
      showToast('🏛️ Chuyên cơ KĐ-ONE đón Sếp Kiên từ Đỉnh Landmark 88 bay về Trụ sở Grand Palazzo!');
    } else {
      engageCeoFollowCamera();
      showToast('🎥 Camera đang bám sát hành trình Chuyên cơ KĐ-ONE của Sếp Kiên!');
    }
    syncCeoTripButton();
    if (inspectedItem && inspectedItem.type === 'leader') {
      renderInspector('leader', inspectedItem.data);
    }
  }

  if (btnCeoTrip) {
    btnCeoTrip.addEventListener('click', handleCeoTripAction);
  }
  if (ceoFlight) {
    ceoFlight.onChange(() => {
      syncCeoTripButton();
      if (inspectedItem && inspectedItem.type === 'leader') {
        renderInspector('leader', inspectedItem.data);
      }
    });
    syncCeoTripButton();
  }

  function createStaticPin(pos, html, onClick, floor = 0, isLandmark = false) {
    const el = document.createElement('div');
    el.className = 'pin-label static-pin';
    el.innerHTML = html;
    el.addEventListener('click', (e) => {
      e.stopPropagation();
      onClick();
    });
    labelsLayer.appendChild(el);
    staticPins.push({ el, pos: new THREE.Vector3(...pos), floor, isLandmark });
  }

  ZONES.forEach((zone) => {
    const act = zone.roomAction;
    const isGold = act?.agents === 'all';
    const el = document.createElement('div');
    el.className = 'pin-label static-pin';
    el.innerHTML = `
      <div class="zone-pill">
        <span class="dot" style="background:${zone.color}"></span>
        <span class="zone-pin-text">${zone.code}: ${zone.shortName}</span>
        ${
          act
            ? `<button type="button" class="pin-act-btn ${isGold ? 'gold' : ''}" title="${act.label}">${act.shortLabel}</button>`
            : ''
        }
      </div>
    `;
    el.addEventListener('click', (e) => {
      e.stopPropagation();
      if (e.target.closest('.pin-act-btn')) {
        triggerRoomFunction(zone.id, { forceAll: false });
      } else {
        selectItem('zone', zone);
      }
    });
    labelsLayer.appendChild(el);
    staticPins.push({ el, pos: new THREE.Vector3(...zone.labelPos), floor: zone.floor });
  });

  LEADERS.forEach((leader) => {
    const el = document.createElement('div');
    el.className = 'pin-label';
    el.innerHTML = `
      <div class="leader-pin-wrap">
        <div class="speech-bubble hidden"></div>
        <div class="leader-pill">👔 <span class="leader-pin-txt">${leader.name}</span></div>
      </div>
    `;
    el.addEventListener('click', (e) => {
      e.stopPropagation();
      selectItem('leader', leader);
    });
    labelsLayer.appendChild(el);
    leaderPins.push({
      id: leader.id,
      leader,
      el,
      bubbleEl: el.querySelector('.speech-bubble'),
      pillEl: el.querySelector('.leader-pill'),
      txtEl: el.querySelector('.leader-pin-txt'),
      vec: new THREE.Vector3(...leader.labelPos)
    });
  });

  createStaticPin(
    [25.5, 6.2, 5.6],
    `<div class="zone-pill"><span class="dot" style="background:#34d399"></span>🚚 Loading Bay &amp; Xe tải</div>`,
    () => {
      followAgentId = null;
      const ext = CAMERA_PRESETS.find((p) => p.id === 'exterior');
      if (ext) flyTo(ext.pos, ext.target);
    },
    0,
    true
  );

  createStaticPin(
    [0, 20.2, 11.4],
    `<div class="zone-pill"><span class="dot" style="background:#38bdf8"></span>🚁 Sân thượng &amp; Trực thăng</div>`,
    () => applyPreset('roof'),
    3,
    true
  );

  createStaticPin(
    [-27.2, 5.8, 3.5],
    `<div class="zone-pill"><span class="dot" style="background:#34d399"></span>⚡ Trạm Sạc Xe Điện Mặt Trời</div>`,
    () => applyPreset('ev-hub'),
    3,
    true
  );

  createStaticPin(
    [18, 2.8, -55.5],
    `<div class="zone-pill"><span class="dot" style="background:#0ea5e9"></span>🚢 Bến Cảng &amp; Sông Đô Thị</div>`,
    () => applyPreset('riverfront'),
    3,
    true
  );

  createStaticPin(
    [0, 32, -84],
    `<div class="zone-pill"><span class="dot" style="background:#facc15"></span>🌉 Cầu Dây Văng Thành Phố</div>`,
    () => applyPreset('city'),
    3,
    true
  );

  // International Container Seaport Pin + 1-Click Sea Export Action
  {
    const portPin = document.createElement('div');
    portPin.className = 'pin-label static-pin';
    portPin.innerHTML = `
      <div class="zone-pill">
        <span class="dot" style="background:#22d3ee"></span>
        <span>🚢 Cảng Biển Xuất Khẩu Quốc Tế</span>
        <button type="button" class="pin-act-btn gold" title="Xuất khẩu ngay lô hàng bằng Tàu Viễn Dương">🚢 Xuất Tàu</button>
      </div>
    `;
    portPin.addEventListener('click', (e) => {
      e.stopPropagation();
      if (e.target.closest('.pin-act-btn')) dispatchGlobalOrder('sea');
      else applyPreset('seaport');
    });
    labelsLayer.appendChild(portPin);
    staticPins.push({ el: portPin, pos: new THREE.Vector3(204, 30, 0), floor: 3, isLandmark: true });
  }

  // International Air Cargo Hub Pin + 1-Click Air Export Action
  {
    const airPin = document.createElement('div');
    airPin.className = 'pin-label static-pin';
    airPin.innerHTML = `
      <div class="zone-pill">
        <span class="dot" style="background:#facc15"></span>
        <span>✈️ Sân Bay Cargo Quốc Tế</span>
        <button type="button" class="pin-act-btn gold" title="Không vận lô hàng xuất khẩu bằng Máy Bay Cargo">✈️ Xuất Bay</button>
      </div>
    `;
    airPin.addEventListener('click', (e) => {
      e.stopPropagation();
      if (e.target.closest('.pin-act-btn')) dispatchGlobalOrder('air');
      else applyPreset('airport');
    });
    labelsLayer.appendChild(airPin);
    staticPins.push({ el: airPin, pos: new THREE.Vector3(-206, 28, 34), floor: 3, isLandmark: true });
  }

  // Landmark 88 Sky-Summit VIP Helipad & CEO Business Trip Pin
  {
    const lmPin = document.createElement('div');
    lmPin.className = 'pin-label static-pin';
    lmPin.innerHTML = `
      <div class="zone-pill">
        <span class="dot" style="background:#fde047"></span>
        <span>🏙️ Đỉnh Tháp Landmark 88</span>
        <button type="button" class="pin-act-btn gold" title="Đưa Sếp Kiên lên Chuyên cơ bay sang Đỉnh Landmark 88">🚁 Công tác</button>
      </div>
    `;
    lmPin.addEventListener('click', (e) => {
      e.stopPropagation();
      if (e.target.closest('.pin-act-btn')) {
        if (ceoFlight && ceoFlight.getPhase() === 'AT_HQ') {
          handleCeoTripAction();
        } else {
          applyPreset('landmark-summit');
        }
      } else {
        applyPreset('landmark-summit');
      }
    });
    labelsLayer.appendChild(lmPin);
    staticPins.push({ el: lmPin, pos: new THREE.Vector3(2, 148.5, -181), floor: 3, isLandmark: true });
  }

  createStaticPin(
    [-78, 41, -45],
    `<div class="zone-pill"><span class="dot" style="background:#f472b6"></span>🎡 Vòng Quay Mặt Trời &amp; Tàu Metro</div>`,
    () => applyPreset('ferris'),
    3,
    true
  );

  // T1 AI FaceID Attendance Gate Pin (visible in exterior 'all' view and T1!)
  createStaticPin(
    [-9.0, 4.6, 16.4],
    `<div class="zone-pill"><span class="dot" style="background:#22d3ee"></span>🕒 Cổng Chấm Công FaceID (12/12)</div>`,
    () => triggerCompanyFaceIdCheckIn(true),
    3,
    false
  );

  // 3 Regional Satellite Warehouses Pins
  if (cityBlocks && cityBlocks.warehouses) {
    cityBlocks.warehouses.forEach((wh) => {
      createStaticPin(
        wh.pos,
        `<div class="zone-pill"><span class="dot" style="background:#fb923c"></span>🏭 ${wh.name}</div>`,
        () => applyPreset(wh.id),
        3,
        true
      );
    });
  }

  // 6 Moving Trackable Export & Warehouse Vehicle GPS Pins
  if (cityBlocks && cityBlocks.getFleet) {
    cityBlocks.getFleet().forEach((veh) => {
      const el = document.createElement('div');
      el.className = 'pin-label';
      el.innerHTML = `<div class="veh-pill" title="Click để camera bám theo xe ${veh.code}"><span>${veh.icon}</span><b>${veh.code}</b><span class="veh-pin-sub">${veh.destName.split(' (')[0]}</span></div>`;
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        setFollowVehicle(veh.id);
        showToast(`🎯 Đang theo dõi hành trình xe ${veh.code} → ${veh.destName}`);
      });
      labelsLayer.appendChild(el);
      vehiclePins.push({
        id: veh.id,
        veh,
        el,
        pillEl: el.querySelector('.veh-pill'),
        vec: new THREE.Vector3()
      });
    });
    initFleetTrackUI();
  }

  AI_AGENTS.forEach((agent) => {
    const el = document.createElement('div');
    el.className = 'pin-label';
    const cls = agent.theme === 'orange' ? 'agent-pill orange' : 'agent-pill';
    el.innerHTML = `
      <div class="agent-pin-wrap">
        <div class="speech-bubble hidden"></div>
        <div class="${cls}">
          <div class="agent-pill-top">
            <span>${agent.icon}</span>
            <span>#${agent.num} ${agent.shortTitle}</span>
          </div>
          <div class="agent-task-bar"><div class="agent-task-fill"></div></div>
        </div>
      </div>
    `;
    el.addEventListener('click', (e) => {
      e.stopPropagation();
      selectItem('agent', agent);
    });
    labelsLayer.appendChild(el);

    agentPins.push({
      id: agent.id,
      el,
      bubbleEl: el.querySelector('.speech-bubble'),
      pillEl: el.querySelector('.agent-pill'),
      fillEl: el.querySelector('.agent-task-fill'),
      vec: new THREE.Vector3()
    });
  });

  // Left Personnel Roster
  const rosterStateTags = new Map();
  function addRosterItem({ id, badge, badgeClass, name, skill, hasLiveState, onClick }) {
    const btn = document.createElement('button');
    btn.className = 'roster-item';
    btn.dataset.id = id;
    btn.innerHTML = `
      <div class="roster-num ${badgeClass}">${badge}</div>
      <div class="roster-info">
        <div class="roster-name">${name}</div>
        <div class="roster-skill">${skill}</div>
      </div>
      ${hasLiveState ? '<span class="roster-state-tag">⚙️</span>' : ''}
    `;
    btn.addEventListener('click', onClick);
    rosterList.appendChild(btn);
    if (hasLiveState) rosterStateTags.set(id, btn.querySelector('.roster-state-tag'));
  }

  LEADERS.forEach((l) => {
    addRosterItem({
      id: l.id,
      badge: '👔',
      badgeClass: 'gold',
      name: l.name,
      skill: l.role,
      hasLiveState: false,
      onClick: () => selectItem('leader', l)
    });
  });

  AI_AGENTS.forEach((a) => {
    addRosterItem({
      id: a.id,
      badge: a.icon,
      badgeClass: a.theme,
      name: `#${a.num} ${a.title}`,
      skill: a.skill,
      hasLiveState: true,
      onClick: () => selectItem('agent', a)
    });
  });

  // Bottom Quick Zone Dock & Top Zone Select Sync
  function applyPreset(presetId, keepTour = false) {
    const preset = CAMERA_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    followAgentId = null;
    followCeoTrip = false;
    if (followVehicleId) setFollowVehicle(null);
    if (!keepTour && tourActive) {
      stopReviewTour();
    }
    if (preset.floor !== undefined) {
      setFocusFloor(preset.floor, false);
    }
    zoneSelect.value = presetId;
    document.querySelectorAll('.cam-btn').forEach((b) => b.classList.toggle('active', b.dataset.presetId === presetId));
    flyTo(preset.pos, preset.target);

    const z = ZONES.find((zone) => zone.id === presetId);
    if (z) {
      renderInspector('zone', z);
    } else {
      inspectorDrawer.classList.add('hidden');
      inspectedItem = null;
      updateSelectedRoster(null);
    }
  }

  CAMERA_PRESETS.forEach((preset, idx) => {
    const opt = document.createElement('option');
    opt.value = preset.id;
    opt.textContent = preset.label;
    zoneSelect.appendChild(opt);

    const btn = document.createElement('button');
    btn.className = idx === 0 ? 'cam-btn active' : 'cam-btn';
    btn.dataset.presetId = preset.id;
    btn.textContent = preset.label;
    btn.addEventListener('click', () => applyPreset(preset.id));
    camButtons.appendChild(btn);
  });

  zoneSelect.addEventListener('change', () => applyPreset(zoneSelect.value));

  function updateSelectedRoster(id) {
    document.querySelectorAll('.roster-item').forEach((el) => {
      el.classList.toggle('selected', el.dataset.id === id);
    });
  }

  function openTaskModal(preAgentId = null, preLeader = null) {
    if (preAgentId) formAgent.value = preAgentId;
    if (preLeader) formLeader.value = preLeader;
    taskModal.classList.remove('hidden');
    formTitle.focus();
  }

  function renderInspector(type, data) {
    inspectedItem = { type, data };
    inspectorDrawer.classList.remove('hidden');

    if (type === 'agent') {
      const zone = ZONES.find((z) => z.id === data.zoneId);
      const rt = agents.getAgentRuntime(data.id);
      const isFollowing = followAgentId === data.id;
      const avatarCls = data.theme === 'orange' ? 'orange' : '';

      inspectorContent.innerHTML = `
        <div class="profile-header">
          <div class="avatar-circle ${avatarCls}">#${data.num}</div>
          <div>
            <div class="profile-name">${data.icon} ${data.title}</div>
            <div class="profile-role">${data.name} &bull; ${zone ? zone.code : ''}</div>
          </div>
        </div>
        <div class="tag-row">
          <span class="status-pill">AI Chuyên trách</span>
          <span class="status-pill green">● Đang trực tuyến</span>
        </div>

        <div class="op-section">
          <div class="op-heading">Nghiệp vụ Điều hành</div>
          <div class="op-grid-2">
            <button class="op-btn primary" id="op-assign">📝 Giao việc</button>
            <button class="op-btn" id="op-remind">🔔 Nhắc duyệt</button>
            <button class="op-btn" id="op-chat">💬 Chat chỉ đạo</button>
            <button class="op-btn" id="op-meeting">🤝 Họp Phòng Họp T3</button>
          </div>
        </div>

        <div class="op-section">
          <div class="op-heading">Tương tác vui</div>
          <div class="op-grid-3">
            <button class="fun-btn" data-act="wave"><span>👋</span>Vẫy chào</button>
            <button class="fun-btn" data-act="clap"><span>👏</span>Vỗ tay</button>
            <button class="fun-btn" data-act="cheer"><span>🎉</span>Tung hô</button>
            <button class="fun-btn" data-act="coffee"><span>☕</span>Mời cà phê</button>
            <button class="fun-btn" data-act="dance"><span>💃</span>Nhảy múa</button>
            <button class="fun-btn ${isFollowing ? 'active' : ''}" id="btn-follow-agent"><span>🎯</span>${isFollowing ? 'Đang bám' : 'Bám theo'}</button>
          </div>
        </div>

        <div class="op-section">
          <div class="op-heading">Suy nghĩ &amp; Trạng thái AI</div>
          <div class="thought-box" id="live-agent-thought">
            ${rt ? rt.thought : 'Đang phân tích công đoạn ThermoKĐ...'}
          </div>
          <div class="energy-bar-wrap">
            <span>⚡ Pin: <b id="live-agent-energy">${rt ? rt.energy : 80}%</b></span>
            <div class="energy-bar"><div class="energy-fill" id="live-agent-energy-fill" style="width:${rt ? rt.energy : 80}%"></div></div>
            <span>🛗 <b id="live-agent-floor">T${rt ? rt.floor + 1 : 1}</b></span>
          </div>
          <div class="insp-stat-box" id="live-agent-task" style="margin-top:6px;">
            ${rt ? `${rt.mode === 'WALKING' ? '🚶 Đang đi:' : '⚙️ Đang làm:'} ${rt.task}` : data.liveStatus}
          </div>
        </div>
      `;

      document.getElementById('op-assign').addEventListener('click', () => openTaskModal(data.id));
      document.getElementById('op-remind').addEventListener('click', () => {
        agents.say(data.id, '🔔 Đã nhận nhắc nhở tiến độ — đang tăng tốc!', 4.2);
        showToast(`🔔 Đã gửi nhắc duyệt đến ${data.name}`);
      });
      document.getElementById('op-chat').addEventListener('click', () => {
        const msg = window.prompt(`Nhập lời chỉ đạo gửi tới ${data.name}:`, 'Ưu tiên xử lý xong trong 10 phút nhé!');
        if (msg && msg.trim()) {
          agents.say(data.id, `💬 "${msg.trim()}"`, 5.0);
          showToast(`💬 Đã gửi tin nhắn tới ${data.name}`);
        }
      });
      document.getElementById('op-meeting').addEventListener('click', () => {
        triggerRoomFunction('r-meeting', { forceAll: true });
      });

      inspectorContent.querySelectorAll('.fun-btn[data-act]').forEach((b) => {
        b.addEventListener('click', () => {
          agents.triggerInteraction(data.id, b.dataset.act);
        });
      });

      document.getElementById('btn-follow-agent').addEventListener('click', () => {
        followAgentId = followAgentId === data.id ? null : data.id;
        renderInspector('agent', data);
      });
    } else if (type === 'leader') {
      const isKien = data.id === 'leader-kien';
      const initials = isKien ? 'NK' : 'PĐ';
      const leaderLabel = isKien ? 'GĐ Nguyễn Đức Kiên' : 'PGĐ Phan Bá Định';
      const st = ceoFlight ? ceoFlight.getStatus() : null;
      const statusBadgeTxt = st
        ? isKien
          ? st.isAway
            ? '🚁 Đang đi công tác Landmark 88'
            : '● Trực tại Phòng GĐ T3'
          : st.isAway
            ? '⚡ Đang trực tiếp điều hành Trụ sở'
            : '● Trực tại Phòng GĐ T3'
        : '● Trực tại Khu 1';
      const tripBtnLabel =
        !st || st.phase === 'AT_HQ'
          ? '🚁 Lên Chuyên cơ đi công tác Landmark 88'
          : st.phase === 'AT_LANDMARK'
            ? '🏛️ Đón Sếp Kiên bay về Trụ sở Grand Palazzo'
            : '🎥 Camera bám theo Chuyên cơ KĐ-ONE';

      inspectorContent.innerHTML = `
        <div class="profile-header">
          <div class="avatar-circle gold">${initials}</div>
          <div>
            <div class="profile-name">${data.name}</div>
            <div class="profile-role">${data.role}</div>
          </div>
        </div>
        <div class="tag-row">
          <span class="status-pill gold">Ban Giám đốc</span>
          <span class="status-pill green" id="live-leader-badge">${statusBadgeTxt}</span>
        </div>

        <div class="op-section">
          <div class="op-heading">🚁 Chuyên cơ Công tác &amp; Điều hành Trụ sở</div>
          <div class="ceo-trip-card">
            <div class="ceo-trip-status" id="live-kien-trip-status">
              👔 GĐ Kiên: ${st ? st.kienStatusText : '🏛️ Đang trực tại Phòng Giám đốc T3'}
            </div>
            <div class="ceo-trip-sub" id="live-dinh-trip-status">
              👔 PGĐ Định: ${st ? st.dinhStatusText : '🟢 Phó Giám đốc Vận hành tại T3'}
            </div>
            <button type="button" class="ceo-trip-primary-btn" id="btn-insp-ceo-trip">${tripBtnLabel}</button>
            <div class="op-grid-2">
              <button type="button" class="op-btn ${followCeoTrip ? 'primary' : ''}" id="btn-insp-follow-ceo">
                ${followCeoTrip ? '⏹️ Dừng bám Camera' : '🎥 Bám theo Sếp Kiên'}
              </button>
              <button type="button" class="op-btn" id="btn-insp-view-dinh">👔 Xem PGĐ Định (T3)</button>
            </div>
          </div>
        </div>

        <div class="op-section">
          <div class="op-heading">Nghiệp vụ Điều hành</div>
          <div class="op-grid-2">
            <button class="op-btn primary" id="op-leader-assign">📝 Giao việc</button>
            <button class="op-btn" id="op-leader-directive">📢 Phát lệnh</button>
            <button class="op-btn" id="op-leader-meeting">📅 Họp giao ban</button>
            <button class="op-btn" id="op-leader-landmark">🏙️ Đỉnh Landmark 88</button>
          </div>
        </div>

        <div class="op-section">
          <div class="op-heading">Trọng tâm Điều hành</div>
          <ul class="insp-list">
            ${data.responsibilities.map((r) => `<li>${r}</li>`).join('')}
          </ul>
        </div>
      `;

      document.getElementById('btn-insp-ceo-trip').addEventListener('click', handleCeoTripAction);
      document.getElementById('btn-insp-follow-ceo').addEventListener('click', () => {
        if (followCeoTrip) {
          followCeoTrip = false;
          renderInspector('leader', data);
        } else {
          engageCeoFollowCamera();
          renderInspector('leader', data);
        }
      });
      document.getElementById('btn-insp-view-dinh').addEventListener('click', () => {
        followCeoTrip = false;
        const dinh = LEADERS.find((l) => l.id === 'leader-dinh');
        if (dinh) selectItem('leader', dinh);
      });
      document.getElementById('op-leader-assign').addEventListener('click', () => openTaskModal('agent-10', leaderLabel));
      document.getElementById('op-leader-directive').addEventListener('click', () => {
        agents.triggerDirective();
        showToast(`📢 ${data.name} vừa phát lệnh điều phối tới 10 AI Agents!`);
      });
      document.getElementById('op-leader-meeting').addEventListener('click', () => {
        triggerRoomFunction('r-meeting', { forceAll: true });
      });
      document.getElementById('op-leader-landmark').addEventListener('click', () => applyPreset('landmark-summit'));
    } else if (type === 'zone') {
      const act = data.roomAction;
      const evState = agents.getRoomActionState(data.id);
      const inRoomList = agents.getAgentsInRoom(data.id);
      const isAllHands = act?.agents === 'all';
      const extraLogistics =
        data.id === 'r-warehouse'
          ? `<div class="op-section"><div class="op-heading">Trạng thái Loading Bay</div><div class="insp-stat-box" id="live-bay-status">${exterior.getLogisticsStatus()}</div></div>`
          : '';

      inspectorContent.innerHTML = `
        <div class="profile-header">
          <div class="avatar-circle">${data.icon}</div>
          <div>
            <div class="profile-name">${data.name}</div>
            <div class="profile-role">${data.code} &bull; Tầng ${data.floor + 1} &bull; ${data.workSpots?.length || 0} vị trí</div>
          </div>
        </div>

        ${
          act
            ? `
        <div class="op-section">
          <div class="op-heading">⚡ Chức năng riêng của phòng</div>
          <div class="room-action-panel">
            <div class="rap-desc">${act.desc}</div>
            <button type="button" class="rap-primary-btn" id="btn-room-primary-act">${act.label}</button>
            <div class="rap-secondary-row">
              <button type="button" class="rap-sec-btn" id="btn-room-replay-voice" title="Phát thuyết minh giọng đọc Tiếng Việt của phòng này">🔊 Voice Tiếng Việt</button>
              ${
                !isAllHands
                  ? `<button type="button" class="rap-sec-btn" id="btn-room-summon-all">👥 Gọi cả 10 NPC</button>`
                  : ''
              }
              <button type="button" class="rap-sec-btn stop ${evState ? '' : 'hidden'}" id="btn-room-stop-act">⏹️ Kết thúc</button>
            </div>
            <div class="rap-live-status ${evState ? '' : 'hidden'}" id="live-room-action-status">
              ${
                evState
                  ? evState.gathering
                    ? `🟡 Đang tập hợp NPC vào phòng: ${evState.arrived}/${evState.total} đã tới vị trí...`
                    : `🟢 Đủ quân số hoạt động: ${evState.arrived}/${evState.total} NPC tại vị trí (còn ${evState.remaining}s)`
                  : ''
              }
            </div>
          </div>
        </div>`
            : ''
        }

        <div class="op-section">
          <div class="op-heading">NPC đang có mặt / đang đến (<span id="live-room-agent-count">${inRoomList.length}</span>)</div>
          <ul class="insp-list" id="live-room-agents">
            ${
              inRoomList.length
                ? inRoomList
                    .map(
                      ({ agent, arrived, floor }) =>
                        `<li><strong>${agent.icon} ${agent.name}</strong> (${agent.shortTitle}) — ${
                          arrived ? '🟢 Đã vào vị trí' : `🚶 Đang đi từ T${floor + 1}`
                        }</li>`
                    )
                    .join('')
                : '<li>Chưa có NPC trong phòng — ấn nút chức năng phía trên để triệu tập!</li>'
            }
          </ul>
        </div>

        <div class="op-section">
          <div class="op-heading">Trang thiết bị &amp; Điểm nhấn 3D</div>
          <ul class="insp-list">
            ${data.highlights.map((h) => `<li>${h}</li>`).join('')}
          </ul>
        </div>
        ${extraLogistics}
      `;

      const primaryBtn = document.getElementById('btn-room-primary-act');
      if (primaryBtn) {
        primaryBtn.addEventListener('click', () => triggerRoomFunction(data.id, { forceAll: false }));
      }
      const replayVoiceBtn = document.getElementById('btn-room-replay-voice');
      if (replayVoiceBtn) {
        replayVoiceBtn.addEventListener('click', () => {
          if (voice) {
            if (!voice.isEnabled()) {
              voice.setEnabled(true);
              syncVoiceToggleBtn();
            }
            voice.speakRoomAction(data, { forceAll: false });
          }
        });
      }
      const summonAllBtn = document.getElementById('btn-room-summon-all');
      if (summonAllBtn) {
        summonAllBtn.addEventListener('click', () => triggerRoomFunction(data.id, { forceAll: true }));
      }
      const stopBtn = document.getElementById('btn-room-stop-act');
      if (stopBtn) {
        stopBtn.addEventListener('click', () => {
          agents.dismissRoomAction();
          if (voice) {
            voice.speakClip(
              'dismiss',
              'Phiên tập trung đã hoàn tất. Toàn bộ AI Agent quay trở lại dây chuyền sản xuất.',
              { roomCode: data.code, roomName: data.shortName, voiceLabel: 'Giọng Nam Minh AI' }
            );
          }
          renderInspector('zone', data);
          showToast('⏹️ Đã kết thúc phiên tập trung — Các NPC trở lại dây chuyền sản xuất!');
        });
      }
    } else if (type === 'vehicle') {
      const isTracking = followVehicleId === data.id;
      inspectorContent.innerHTML = `
        <div class="profile-header">
          <div class="avatar-circle orange">${data.icon}</div>
          <div>
            <div class="profile-name">${data.code} — ${data.name}</div>
            <div class="profile-role">Điểm đến: ${data.destName}</div>
          </div>
        </div>
        <div class="tag-row">
          <span class="status-pill green">● GPS Trực tuyến</span>
          <span class="status-pill gold" id="live-veh-speed">${data.speedKmh} km/h</span>
          <span class="status-pill" id="live-veh-trips">${data.tripsCompleted} chuyến hoàn tất</span>
        </div>

        <div class="op-section">
          <div class="op-heading">Lô hàng &amp; Trạng thái Hành trình</div>
          <div class="thought-box">📦 <b>Hàng hóa:</b> ${data.cargo}</div>
          <div class="insp-stat-box" id="live-veh-status">🛣️ ${data.statusText}</div>
          <div class="energy-bar-wrap" style="margin-top:8px;">
            <span>Tiến độ: <b id="live-veh-pct">${data.progressPct}%</b></span>
            <div class="energy-bar"><div class="energy-fill" id="live-veh-bar" style="width:${data.progressPct}%"></div></div>
          </div>
        </div>

        <div class="op-section">
          <div class="op-heading">Điều khiển Giám sát GPS</div>
          <div class="op-grid-2">
            <button class="op-btn primary" id="btn-veh-toggle-follow">${isTracking ? '⏹️ Dừng bám camera' : '🎯 Bám theo xe'}</button>
            <button class="op-btn" id="btn-veh-jump-dest">📍 Xem Điểm đến</button>
          </div>
        </div>
      `;
      document.getElementById('btn-veh-toggle-follow').addEventListener('click', () => {
        if (followVehicleId === data.id) {
          setFollowVehicle(null);
          renderInspector('vehicle', data);
        } else {
          setFollowVehicle(data.id);
        }
      });
      document.getElementById('btn-veh-jump-dest').addEventListener('click', () => {
        if (data.routeType === 'air') applyPreset('airport');
        else if (data.routeType === 'sea') applyPreset('seaport');
        else if (data.id === 'veh-hub-north') applyPreset('wh-north');
        else applyPreset('wh-south');
      });
    }
  }

  function selectItem(type, data) {
    if (tourActive) stopReviewTour();
    updateSelectedRoster(data.id);

    if (type === 'vehicle') {
      setFollowVehicle(data.id);
      return;
    }
    if (followVehicleId) setFollowVehicle(null);

    if (type === 'agent') {
      followCeoTrip = false;
      followAgentId = data.id;
      const rt = agents.getAgentRuntime(data.id);
      if (rt) {
        setFocusFloor(rt.floor, false);
        flyTo([rt.pos.x + 6.5, rt.pos.y + 7.2, rt.pos.z + 7.5], [rt.pos.x, rt.pos.y + 1.3, rt.pos.z]);
      }
      renderInspector('agent', data);
      return;
    }

    followAgentId = null;
    if (type === 'leader' && data.id === 'leader-kien' && ceoFlight && ceoFlight.isAway()) {
      engageCeoFollowCamera();
      renderInspector('leader', data);
      return;
    }
    followCeoTrip = false;
    if (data.floor !== undefined) {
      setFocusFloor(data.floor, false);
    }
    renderInspector(type, data);
    if (data.camPos && data.camTarget) {
      flyTo(data.camPos, data.camTarget);
    }
  }

  // Modal Submit: Assign Custom Task to Humanoid AI Agent via A*
  btnOpenTaskModal.addEventListener('click', () => openTaskModal());
  btnCloseModal.addEventListener('click', () => taskModal.classList.add('hidden'));
  btnCancelModal.addEventListener('click', () => taskModal.classList.add('hidden'));

  taskForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const title = formTitle.value.trim();
    if (!title) return;
    const assigner = formLeader.value;
    const agentId = formAgent.value;
    const zoneId = formZone.value;
    const priority = taskForm.querySelector('input[name="priority"]:checked')?.value || 'Cao';
    const taskId = `T-${String(nextTaskSeq++).padStart(2, '0')}`;

    const targetRoom = ZONES.find((zn) => zn.id === zoneId) || ZONES[0];
    const targetPos = roomCenter(targetRoom);
    agents.assignCustomTask({
      agentId,
      fromLeaderName: assigner,
      title,
      targetPos,
      zoneId,
      priority,
      taskId
    });

    tasks.unshift({
      id: taskId,
      title,
      assigner,
      agentId,
      zoneId,
      priority,
      status: 'running'
    });
    renderTaskFeed();

    // Switch left dock to Tasks tab so user immediately sees the new task
    document.querySelector('.dock-tab[data-tab="tasks"]').click();

    const ag = AI_AGENTS.find((a) => a.id === agentId);
    if (voice) {
      voice.speakCustom(
        `Chỉ thị từ ${assigner} giao cho ${ag ? `AI Agent số ${ag.num}` : agentId} tại ${targetRoom.shortName}: ${title}`,
        { roomCode: targetRoom.code, roomName: targetRoom.shortName, voiceId: 'vi-VN-NamMinhNeural' }
      );
    }
    taskModal.classList.add('hidden');
    formTitle.value = '';
    if (ag) selectItem('agent', ag);
    showToast(`🚀 ${assigner} đã giao "${title}" cho ${ag ? ag.name : agentId}`);
  });

  // =========================================================
  // DAILY REPORT + ZALO SENDER (2-TIER) + EXCEL (.XLSX) EXPORT
  // =========================================================
  const ZALO_STORAGE_KEY = 'tmdt3d_zalo_contacts';
  const ZALO_CFG_KEY = 'tmdt3d_zalo_bot_cfg';

  function loadBotConfig() {
    try {
      const cfg = JSON.parse(localStorage.getItem(ZALO_CFG_KEY) || '{}');
      return { apiUrl: cfg.apiUrl || '', token: cfg.token || '' };
    } catch {
      return { apiUrl: '', token: '' };
    }
  }

  function syncBotConfigUI() {
    const cfg = loadBotConfig();
    if (zaloApiUrlInput) zaloApiUrlInput.value = cfg.apiUrl;
    if (zaloBotTokenInput) zaloBotTokenInput.value = cfg.token;
    const hasBot = Boolean(cfg.apiUrl && cfg.apiUrl.startsWith('https://'));
    if (zaloModeTag) {
      zaloModeTag.textContent = hasBot ? '🟢 Zalo Bot API sẵn sàng' : '⚡ 1-Click Zalo';
      zaloModeTag.classList.toggle('api-ready', hasBot);
    }
  }

  if (btnToggleZaloCfg) {
    btnToggleZaloCfg.addEventListener('click', () => {
      zaloBotConfigEl.classList.toggle('hidden');
      syncBotConfigUI();
    });
  }

  if (btnSaveZaloCfg) {
    btnSaveZaloCfg.addEventListener('click', () => {
      const apiUrl = zaloApiUrlInput.value.trim();
      const token = zaloBotTokenInput.value.trim();
      if (apiUrl && !apiUrl.startsWith('https://')) {
        showToast('⚠️ Webhook / Bot API URL phải bắt đầu bằng https://');
        return;
      }
      localStorage.setItem(ZALO_CFG_KEY, JSON.stringify({ apiUrl, token }));
      syncBotConfigUI();
      zaloBotConfigEl.classList.add('hidden');
      showToast(apiUrl ? '✅ Đã lưu cấu hình Zalo Bot API!' : '⚡ Đã chuyển sang chế độ 1-Click Zalo');
    });
  }

  if (btnClearZaloCfg) {
    btnClearZaloCfg.addEventListener('click', () => {
      localStorage.removeItem(ZALO_CFG_KEY);
      syncBotConfigUI();
      showToast('🗑️ Đã xóa cấu hình Bot — dùng 1-Click Zalo');
    });
  }

  function loadQuickContacts() {
    try {
      const parsed = JSON.parse(localStorage.getItem(ZALO_STORAGE_KEY) || '[]');
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveQuickContact(phone, name) {
    const list = loadQuickContacts().filter((c) => c.phone !== phone);
    list.unshift({ phone, name: (name || '').trim() || phone });
    const trimmed = list.slice(0, 8);
    localStorage.setItem(ZALO_STORAGE_KEY, JSON.stringify(trimmed));
    renderQuickContacts();
  }

  function removeQuickContact(phone) {
    const list = loadQuickContacts().filter((c) => c.phone !== phone);
    localStorage.setItem(ZALO_STORAGE_KEY, JSON.stringify(list));
    renderQuickContacts();
  }

  function renderQuickContacts() {
    const list = loadQuickContacts();
    quickContactsEl.innerHTML = '';
    if (list.length === 0) {
      quickContactsEl.innerHTML = '<span class="qc-label">Chưa có SĐT đã lưu — sẽ tự lưu sau khi gửi</span>';
      return;
    }
    list.forEach((c) => {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'qc-chip';
      chip.innerHTML = `<span>📞 ${c.name !== c.phone ? `${c.name} (${c.phone})` : c.phone}</span><span class="qc-del" title="Xóa">✕</span>`;
      chip.addEventListener('click', (e) => {
        if (e.target.classList.contains('qc-del')) {
          e.stopPropagation();
          removeQuickContact(c.phone);
          return;
        }
        zaloPhoneInput.value = c.phone;
        zaloNameInput.value = c.name !== c.phone ? c.name : '';
      });
      quickContactsEl.appendChild(chip);
    });
  }

  function normalizePhoneClient(raw) {
    const digits = String(raw || '').replace(/\D+/g, '');
    if (digits.startsWith('0') && digits.length >= 9) {
      return `84${digits.slice(1)}`;
    }
    return digits;
  }

  async function copyToClipboard(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch {
        // Fallback below
      }
    }
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      return ok;
    } catch {
      return false;
    }
  }

  // Populate Monthly Report Period Dropdown
  const reportMonthSelect = document.getElementById('report-month-select');
  const reportAttTbody = document.getElementById('report-att-tbody');
  const btnReportCheckinNow = document.getElementById('btn-report-checkin-now');
  if (reportMonthSelect && attendance) {
    attendance.periods.forEach((p) => {
      const opt = document.createElement('option');
      opt.value = p.id;
      opt.textContent = p.label;
      reportMonthSelect.appendChild(opt);
    });
    reportMonthSelect.addEventListener('change', () => refreshMonthlyReportModal());
  }
  if (btnReportCheckinNow) {
    btnReportCheckinNow.addEventListener('click', () => {
      triggerCompanyFaceIdCheckIn(false);
      refreshMonthlyReportModal();
    });
  }

  function buildDailyReportData() {
    const now = new Date();
    const dateStr = now.toLocaleDateString('vi-VN');
    const timeStr = now.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
    const periodId = reportMonthSelect?.value || '2026-12';
    const period = attendance?.periods.find((p) => p.id === periodId) || {
      id: '2026-12',
      label: 'Tháng 12/2026',
      shortLabel: 'T12/2026',
      standardDays: 26,
      baseGmvBillion: 84.65,
      gmvGrowth: '+18,4%',
      baseOrders: 412850,
      successRate: '98,7%',
      baseSeaBoxes: 14400,
      baseAirBoxes: 9600,
      baseHubBoxes: 28500,
      baseExportUsd: 148500
    };

    const st = pipeline ? pipeline.stats : {};
    const isCurrent = period.id === '2026-12';
    const gmvVal = isCurrent
      ? (period.baseGmvBillion + (st.revenue || 0) / 1e9).toFixed(2).replace('.', ',')
      : String(period.baseGmvBillion).replace('.', ',');
    const gmvText = `${gmvVal} tỷ ₫ (${period.gmvGrowth})`;
    const ordersVal = isCurrent ? period.baseOrders + (st.delivered || 0) : period.baseOrders;
    const ordersText = ordersVal.toLocaleString('vi-VN');
    const seaBoxes = isCurrent ? period.baseSeaBoxes + (st.seaExportBoxes || 0) : period.baseSeaBoxes;
    const airBoxes = isCurrent ? period.baseAirBoxes + (st.airExportBoxes || 0) : period.baseAirBoxes;
    const hubBoxes = isCurrent ? period.baseHubBoxes + (st.domesticBoxes || 0) : period.baseHubBoxes;
    const exportUsd = isCurrent ? period.baseExportUsd + (st.exportUsd || 0) : period.baseExportUsd;

    const attSum = attendance
      ? attendance.getSummary(period.standardDays)
      : { total: 12, onTime: 11, late: 1, totalWorkDays: 310.5, maxWorkDays: 312, totalOt: 194.5, attendanceRate: '99.5', avgKpi: '98.3' };
    const employees = attendance ? attendance.getEmployees() : [];
    const totalTasks = tasks.length;
    const doneTasks = tasks.filter((t) => t.status === 'done').length;
    const activeTasks = totalTasks - doneTasks;
    const bayStatus = exterior.getLogisticsStatus();

    const attLines = employees.map((e) => {
      const m = statusMeta(e.status);
      return `- [${e.empCode}] ${e.fullName} (${e.dept.split('•')[1]?.trim() || e.role}): ${e.workDays}/${period.standardDays} công | OT ${e.otHours}h | Vào ${e.checkIn} (${m.short}) | KPI ${e.kpi}%`;
    });

    const text = [
      `📊 BÁO CÁO TỔNG HỢP ${period.shortLabel} & BẢNG CHẤM CÔNG (Xuất lúc ${timeStr} ${dateStr})`,
      `🏢 Trụ sở Kiên Định Tower — Điều hành TMĐT & Xuất khẩu Toàn cầu 3D`,
      `👔 Ban Giám đốc: Nguyễn Đức Kiên (CEO) & Phan Bá Định (COO)`,
      ``,
      `1️⃣ KẾT QUẢ KINH DOANH & XUẤT KHẨU THÁNG (${period.shortLabel}):`,
      `• Tổng GMV Tháng: ${gmvText}`,
      `• Tổng đơn hàng Tháng: ${ordersText} đơn (Giao thành công: ${period.successRate})`,
      `• Xuất khẩu Tàu biển 🚢: ${seaBoxes.toLocaleString('vi-VN')} hộp | Xuất khẩu Máy bay ✈️: ${airBoxes.toLocaleString('vi-VN')} hộp`,
      `• Phân phối 3 Kho Vệ Tinh & Nội đô 🏭: ${hubBoxes.toLocaleString('vi-VN')} hộp | Kim ngạch Xuất khẩu: $${exportUsd.toLocaleString('en-US')}`,
      ``,
      `2️⃣ TỔNG HỢP CHẤM CÔNG NHÂN SỰ (${attSum.total} nhân sự • Chuyên cần ${attSum.attendanceRate}% • Tổng công ${attSum.totalWorkDays}/${attSum.maxWorkDays} • OT ${attSum.totalOt.toFixed(1)}h):`,
      ...attLines
    ].join('\n');

    return {
      now,
      dateStr,
      timeStr,
      period,
      gmvText,
      ordersText,
      seaBoxes,
      airBoxes,
      hubBoxes,
      exportUsd,
      attSum,
      employees,
      totalTasks,
      doneTasks,
      activeTasks,
      bayStatus,
      text
    };
  }

  async function syncScheduleFromServer() {
    try {
      const resp = await fetch('/api/zalo/schedule');
      if (!resp.ok) return;
      const json = await resp.json();
      if (!json.success || !json.schedule) return;
      const sc = json.schedule;
      if (zaloAutoEnabled) zaloAutoEnabled.checked = Boolean(sc.enabled);
      if (zaloAutoTime && sc.sendTime) zaloAutoTime.value = sc.sendTime;
      if (sc.phone && !zaloPhoneInput.value.trim()) zaloPhoneInput.value = sc.phone;
      if (zaloSchedStatus && sc.lastStatus) zaloSchedStatus.textContent = `Trạng thái: ${sc.lastStatus}`;
    } catch {
      // Ignore on static host
    }
  }

  if (btnSaveSchedule) {
    btnSaveSchedule.addEventListener('click', async () => {
      const enabled = Boolean(zaloAutoEnabled?.checked);
      const sendTime = zaloAutoTime?.value || '18:00';
      const rawPhone = zaloPhoneInput.value.trim();
      const normalized = normalizePhoneClient(rawPhone);
      if (enabled && normalized.length < 9) {
        showToast('⚠️ Vui lòng nhập SĐT nhận báo cáo trước khi bật tự động gửi!');
        zaloPhoneInput.focus();
        return;
      }

      const cfg = loadBotConfig();
      try {
        const resp = await fetch('/api/zalo/schedule', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            enabled,
            phone: rawPhone,
            sendTime,
            apiUrl: cfg.apiUrl,
            token: cfg.token
          })
        });
        const json = await resp.json();
        if (!resp.ok || !json.success) {
          showToast(`⚠️ ${json.error || 'Không lưu được lịch tự động'}`);
          return;
        }
        if (zaloSchedStatus) zaloSchedStatus.textContent = `Trạng thái: ${json.schedule.lastStatus}`;
        if (normalized.length >= 9) saveQuickContact(normalized, zaloNameInput.value.trim());
        showToast(json.schedule.lastStatus);
      } catch {
        showToast('⚠️ Chế độ lưu lịch cần chạy qua server cục bộ (serve.py)');
      }
    });
  }

  function refreshMonthlyReportModal() {
    const d = buildDailyReportData();
    reportTimestamp.textContent = `Kỳ báo cáo: ${d.period.label} • Đồng bộ lúc ${d.timeStr} ngày ${d.dateStr}`;
    reportKpis.innerHTML = `
      <div class="report-kpi-box"><span>GMV ${d.period.shortLabel}</span><strong>${d.gmvText}</strong></div>
      <div class="report-kpi-box"><span>Tổng đơn tháng</span><strong class="orange">${d.ordersText}</strong></div>
      <div class="report-kpi-box"><span>Kim ngạch Xuất khẩu</span><strong class="green">$${d.exportUsd.toLocaleString('en-US')}</strong></div>
      <div class="report-kpi-box"><span>Chuyên cần Nhân sự</span><strong>${d.attSum.attendanceRate}% (${d.attSum.total} NV)</strong></div>
    `;
    if (reportAttTbody) {
      reportAttTbody.innerHTML = d.employees
        .map((e) => {
          const m = statusMeta(e.status);
          return `
            <tr>
              <td><b>${e.empCode}</b></td>
              <td><b>${e.fullName}</b></td>
              <td>${e.role}</td>
              <td>${e.checkIn}</td>
              <td><span class="att-badge ${m.cls}">${m.label}</span></td>
              <td><b>${e.workDays}/${d.period.standardDays}</b></td>
              <td>${e.otHours}h</td>
              <td><b>${e.kpi}%</b></td>
            </tr>
          `;
        })
        .join('');
    }
    reportTextEl.value = d.text;
  }

  function openDailyReportModal() {
    refreshMonthlyReportModal();
    syncBotConfigUI();
    renderQuickContacts();
    syncScheduleFromServer();
    reportModal.classList.remove('hidden');
  }

  btnDailyReport.addEventListener('click', openDailyReportModal);
  btnCloseReport.addEventListener('click', () => reportModal.classList.add('hidden'));

  btnCopyReport.addEventListener('click', async () => {
    await copyToClipboard(reportTextEl.value);
    showToast('📋 Đã copy Báo cáo Tháng & Bảng Chấm công vào Clipboard!');
  });

  btnSendZalo.addEventListener('click', async () => {
    const rawPhone = zaloPhoneInput.value.trim();
    const normalized = normalizePhoneClient(rawPhone);
    if (normalized.length < 9) {
      showToast('⚠️ Vui lòng nhập số điện thoại Zalo hợp lệ (tối thiểu 9 số)!');
      zaloPhoneInput.focus();
      return;
    }

    const message = reportTextEl.value.trim();
    const contactName = zaloNameInput.value.trim();
    const botConfig = loadBotConfig();

    // Always copy report first while inside user gesture
    await copyToClipboard(message);
    saveQuickContact(normalized, contactName);

    let mode = 'deeplink';
    let zaloUrl = `https://zalo.me/${normalized}`;

    try {
      const resp = await fetch('/api/zalo/send-by-phone', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: rawPhone, message, botConfig })
      });
      if (resp.ok) {
        const json = await resp.json();
        if (json.success) {
          mode = json.mode || 'deeplink';
          if (json.zaloUrl) zaloUrl = json.zaloUrl;
        }
      }
    } catch {
      // Static host (e.g. Netlify) without backend falls through smoothly to Tier-2 deeplink
    }

    if (mode === 'api') {
      showToast(`✅ Đã gửi báo cáo trực tiếp qua Zalo API tới ${normalized}!`);
    } else {
      window.open(zaloUrl, '_blank', 'noopener');
      showToast(`📋 Đã copy báo cáo & mở Zalo ${normalized}! Chỉ cần bấm Ctrl+V → Enter để gửi`);
    }
  });

  btnExportExcel.addEventListener('click', () => {
    const d = buildDailyReportData();
    const rows = [
      [`BÁO CÁO TỔNG HỢP THÁNG (${d.period.shortLabel}) & DANH SÁCH CHẤM CÔNG NHÂN VIÊN — KIÊN ĐỊNH TOWER 3D`],
      ['Thời gian xuất', `${d.timeStr} ${d.dateStr}`],
      ['Kỳ báo cáo', d.period.label],
      ['Ban Giám đốc', 'Nguyễn Đức Kiên (CEO) & Phan Bá Định (COO)'],
      ['Tổng Doanh thu GMV Tháng', d.gmvText],
      ['Tổng Đơn hàng Tháng', `${d.ordersText} đơn (Tỷ lệ thành công ${d.period.successRate})`],
      ['Xuất khẩu Tàu biển Quốc tế (Singapore, EU, Úc)', `${d.seaBoxes} hộp`],
      ['Xuất khẩu Máy bay Cargo (Nhật, Hàn, Mỹ)', `${d.airBoxes} hộp`],
      ['Phân phối 3 Kho Vệ Tinh & Nội đô', `${d.hubBoxes} hộp`],
      ['Tổng Kim ngạch Xuất khẩu USD', `$${d.exportUsd.toLocaleString('en-US')}`],
      ['Tỷ lệ Chuyên cần Chấm công Tháng', `${d.attSum.attendanceRate}% (${d.attSum.totalWorkDays}/${d.attSum.maxWorkDays} công • OT ${d.attSum.totalOt.toFixed(1)}h)`],
      [],
      ['BẢNG DANH SÁCH CHẤM CÔNG NHÂN VIÊN THÁNG', d.period.shortLabel],
      ['MÃ NV', 'HỌ VÀ TÊN', 'CHỨC VỤ / VAI TRÒ', 'PHÒNG BAN', 'CA LÀM VIỆC', 'GIỜ VÀO', 'TRẠNG THÁI', 'NGÀY CÔNG THÁNG', 'GIỜ TĂNG CA (OT)', 'ĐIỂM KPI (%)']
    ];

    d.employees.forEach((e) => {
      rows.push([
        e.empCode,
        e.fullName,
        e.role,
        e.dept,
        e.shift,
        e.checkIn,
        statusMeta(e.status).short,
        `${e.workDays}/${d.period.standardDays}`,
        e.otHours,
        e.kpi
      ]);
    });

    rows.push([]);
    rows.push(['MÃ VIỆC', 'NỘI DUNG NHIỆM VỤ TRONG KỲ', 'NGƯỜI GIAO', 'NHÂN SỰ / AI AGENT', 'KHU VỰC', 'ƯU TIÊN', 'TRẠNG THÁI']);
    tasks.forEach((t) => {
      const ag = AI_AGENTS.find((a) => a.id === t.agentId);
      const z = ZONES.find((zn) => zn.id === t.zoneId);
      rows.push([
        t.id,
        t.title,
        t.assigner,
        ag ? `${ag.name} - ${ag.title}` : t.agentId,
        z ? `${z.code}: ${z.shortName}` : t.zoneId,
        t.priority,
        t.status === 'done' ? 'Hoàn thành' : 'Đang làm'
      ]);
    });

    exportDailyReportXlsx({
      filename: `Bao_Cao_Thang_${d.period.id}_Va_Bang_Cham_Cong.xlsx`,
      rows
    });
    showToast(`📊 Đã xuất file Bao_Cao_Thang_${d.period.id}_Va_Bang_Cham_Cong.xlsx!`);
  });

  // Vietnamese Voice PA Toggle & Live Broadcast Banner
  function syncVoiceToggleBtn() {
    if (!btnVoice || !voice) return;
    const on = voice.isEnabled();
    btnVoice.innerHTML = on ? '<span>🔊</span> Voice: BẬT' : '<span>🔇</span> Voice: TẮT';
    btnVoice.classList.toggle('active', on);
  }
  syncVoiceToggleBtn();

  if (btnVoice && voice) {
    btnVoice.addEventListener('click', () => {
      const on = voice.toggle();
      syncVoiceToggleBtn();
      showToast(on ? '🔊 Đã bật giọng nói Tiếng Việt cho cả 13 phòng!' : '🔇 Đã tắt giọng nói Tiếng Việt');
    });
  }

  if (btnStopVoice && voice) {
    btnStopVoice.addEventListener('click', () => voice.stop());
  }

  if (voice) {
    voice.onStateChange((st) => {
      if (!voicePaBanner) return;
      if (st.playing) {
        voicePaMeta.textContent = `🎙️ [${st.roomCode || 'PA'}] ${st.roomName || ''} • ${st.voiceLabel || 'Giọng AI Tiếng Việt'}`;
        voicePaText.textContent = st.text || '';
        voicePaBanner.classList.remove('hidden');
      } else {
        voicePaBanner.classList.add('hidden');
      }
    });
  }

  let perfSmoothOn = false;
  if (btnPerfMode && setPerfMode) {
    btnPerfMode.addEventListener('click', () => {
      perfSmoothOn = setPerfMode(!perfSmoothOn);
      btnPerfMode.classList.toggle('active', perfSmoothOn);
      showToast(
        perfSmoothOn
          ? '🚀 Đã bật chế độ Siêu mượt (Tối ưu tối đa FPS & giảm tải GPU)!'
          : '✨ Đã chuyển về chế độ Đồ họa Chuẩn (Bóng đổ 3D đầy đủ)'
      );
    });
  }

  // Top Bar Toggles
  // Top Bar: Weather chip + 9-mode Weather Panel
  const weatherPanel = document.getElementById('weather-panel');
  const wpGrid = document.getElementById('wp-grid');
  const wpAuto = document.getElementById('wp-auto-cycle');
  const btnCloseWeather = document.getElementById('btn-close-weather');

  function syncWeatherUI(info) {
    if (!info) return;
    const set = (id, v) => {
      const el = document.getElementById(id);
      if (el) el.textContent = v;
    };
    set('wx-icon', info.icon);
    set('wx-temp', `${info.temp}°C`);
    set('wx-label', info.label);
    set('wp-sub', info.desc);
    set('wp-temp', `${info.temp}°C`);
    set('wp-humid', `${info.humid}%`);
    set('wp-wind', `${info.wind} km/h`);
    isNight = weather ? weather.isDark() : false;
    document.body.dataset.weather = info.id;
    wpGrid?.querySelectorAll('.wp-card').forEach((c) => c.classList.toggle('active', c.dataset.weather === info.id));
  }

  if (weather && wpGrid) {
    weather.modes.forEach((m) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'wp-card';
      card.dataset.weather = m.id;
      card.innerHTML = `<span class="wp-card-icon">${m.icon}</span><b>${m.label}</b><small>${m.temp}°C</small>`;
      card.addEventListener('click', () => {
        weather.setWeather(m.id);
        showToast(`${m.icon} Đã chuyển thời tiết: ${m.label} — ${m.desc}`);
      });
      wpGrid.appendChild(card);
    });
    weather.onChange(syncWeatherUI);
    syncWeatherUI(weather.getInfo());
  }

  if (wpAuto && weather) {
    wpAuto.addEventListener('change', () => {
      const on = weather.setAutoCycle(wpAuto.checked);
      showToast(on ? '🔄 Đã bật tự động đổi thời tiết mỗi 35 giây' : '⏸️ Đã tắt tự động đổi thời tiết');
    });
  }
  btnCloseWeather?.addEventListener('click', () => weatherPanel.classList.add('hidden'));

  btnThemeMode.addEventListener('click', () => {
    if (weather && weatherPanel) {
      weatherPanel.classList.toggle('hidden');
      const r = btnThemeMode.getBoundingClientRect();
      weatherPanel.style.top = `${Math.round(r.bottom + 8)}px`;
      weatherPanel.style.left = `${Math.round(Math.max(10, Math.min(window.innerWidth - 390, r.left - 120)))}px`;
      return;
    }
    isNight = !isNight;
    setNightMode(isNight);
  });

  btnDialogue.addEventListener('click', () => {
    showDialogue = !showDialogue;
    btnDialogue.innerHTML = showDialogue ? '<span>💬</span> Hội thoại' : '<span>💬</span> Tắt thoại';
    btnDialogue.classList.toggle('active', showDialogue);
    document.body.classList.toggle('dialogue-hidden', !showDialogue);
  });

  if (btnFireworks) {
    btnFireworks.addEventListener('click', () => {
      if (decor && decor.triggerFireworks) {
        decor.triggerFireworks(24);
      }
      if (weather && !['night', 'sunset', 'rainbow', 'blossom'].includes(weather.getInfo()?.id)) {
        weather.setWeather('night');
      }
      setFocusFloor('all', false);
      flyTo([42, 30, 56], [0, 18, -32]);
      showToast('🎆 Đại tiệc Pháo Hoa Nghệ Thuật 3D & Đèn Sky-Beam rực sáng Tổ Hợp Châu Âu Kiên Định!');
    });
  }

  // =========================================================
  // 12-STEP GUIDED COMPANY OPERATIONS REVIEW TOUR
  // =========================================================
  const TOUR_STEP_DURATION = 7.5;
  const REVIEW_TOUR_STEPS = [
    {
      title: '1. Kiến trúc Biệt thự Châu Âu Hiện đại & Sảnh Showroom VIP (T1)',
      desc: '12 nhân sự quét FaceID chấm công đầu ca tại cổng thông minh Tầng 1; Showroom trưng bày xoay 360° sản phẩm ThermoKĐ 500ml đón đối tác.',
      preset: 'hq-palace',
      clip: 'r-lobby',
      tab: 'attendance'
    },
    {
      title: '2. R&D Nghiên cứu Thị trường & Thiết kế In Mẫu 3D (T3)',
      desc: 'Đội ngũ R&D và Lab Thiết kế Tầng 3 phân tích xu hướng toàn cầu, hoàn thiện kiểu dáng nắp LED cảm ứng và in mẫu hộp quà ThermoKĐ.',
      preset: 'r-rnd',
      clip: 'r-rnd',
      tab: 'rooms'
    },
    {
      title: '3. Ban Giám đốc Họp Chiến lược & Phê duyệt Lô Sản xuất (T3)',
      desc: 'CEO Nguyễn Đức Kiên và COO Phan Bá Định chủ trì họp hội đồng tại Tầng 3, phê duyệt định giá và phát lệnh sản xuất đồng loạt.',
      preset: 'r-exec',
      clip: 'r-exec',
      tab: 'rooms'
    },
    {
      title: '4. Studio Mega Livestream & Chiến dịch Marketing Đa kênh (T2)',
      desc: 'Phòng Livestream và Marketing Tầng 2 lên sóng phiên Mega Live, cắt clip viral và tối ưu quảng cáo thu hút đơn hàng trong & ngoài nước.',
      preset: 'r-studio',
      clip: 'r-studio',
      tab: 'rooms'
    },
    {
      title: '5. Đồng bộ Đa Sàn TMĐT & CSKH Chốt Đơn Tức thì (T2)',
      desc: 'Trung tâm Vận hành Sàn và CSKH xác nhận hàng chục nghìn đơn đặt hàng, phân luồng đơn nội đô, liên kho và đơn xuất khẩu quốc tế.',
      preset: 'r-ops',
      clip: 'r-ops',
      tab: 'tasks'
    },
    {
      title: '6. Kho Thông minh Robot Đóng gói & Quét Laser QC 100% (T1)',
      desc: 'Cánh tay robot đóng gói hộp quà từ tính, chuyển qua cổng quét Laser QC 360° kiểm định chất lượng và in mã vận đơn chống hoàn.',
      preset: 'r-warehouse',
      clip: 'r-warehouse',
      tab: 'rooms'
    },
    {
      title: '7. Xuất Bến Loading Bay & Đội Bay 8 Drone Giao Hàng Đô Thị',
      desc: 'Băng chuyền xuyên tường đưa kiện ThermoKĐ ra Bến 8 Cửa Thông Minh, bốc xếp lên xe tải và 8 Drone giao tốc hành khắp các quận.',
      preset: 'exterior',
      clip: 'export-city',
      tab: 'product'
    },
    {
      title: '8. Theo dõi GPS Ô tô Trung chuyển sang 3 Kho Vệ Tinh',
      desc: 'Camera bám trực tiếp theo xe tải trung chuyển vượt Cầu Dây Văng tiếp hàng cho Kho Bắc Sông (HUB-01), Kho Khu Nam & Kho Khu Tây!',
      followVeh: 'veh-hub-north',
      clip: 'export-city',
      tab: 'product'
    },
    {
      title: '9. Ô tô Container ra Cảng Biển Quốc Tế & Tàu Viễn Dương Xuất Khẩu',
      desc: 'Đầu kéo Container chở hàng ra Cảng Quốc Tế Kiên Định Port; 3 cẩu giàn STS bốc container lên Tàu Viễn Dương đi Singapore, Úc & Châu Âu.',
      preset: 'seaport',
      clip: 'export-sea',
      tab: 'product'
    },
    {
      title: '10. Ô tô Không vận ra Sân Bay Cargo & Chuyên Cơ Cất Cánh Quốc Tế',
      desc: 'Xe xuất khẩu bàn giao lô hàng tại Sân Bay Quốc Tế Kiên Định Air Cargo; chuyên cơ thân rộng chạy đà đường băng cất cánh đi Nhật, Hàn & Mỹ.',
      preset: 'airport',
      clip: 'export-air',
      tab: 'product'
    },
    {
      title: '11. Toàn cảnh Đại Đô Thị Kiến Trúc Châu Âu Hiện Đại 360°',
      desc: 'Toàn bộ đô thị đồng bộ kiến trúc châu Âu đương đại với các tòa tháp giật cấp xanh, công viên Pavilion, Vòng Quay Mặt Trời và Tàu Metro.',
      preset: 'mega-city',
      clip: 'summon-all',
      tab: 'product'
    },
    {
      title: '12. Tổng kết Báo Cáo Tháng, Bảng Chấm Công & Gửi Zalo 1-Click',
      desc: 'Khép kín chu trình: Tổng hợp GMV Tháng, kim ngạch xuất khẩu USD và Bảng chấm công 12 nhân sự, sẵn sàng xuất Excel & gửi Zalo Ban Giám đốc!',
      preset: 'overview',
      clip: 'r-exec',
      openReport: true,
      tab: 'attendance'
    }
  ];

  const tourDirectorEl = document.getElementById('tour-director');
  const tdBadgeEl = document.getElementById('td-step-badge');
  const tdTitleEl = document.getElementById('td-step-title');
  const tdDescEl = document.getElementById('td-step-desc');
  const tdFillEl = document.getElementById('td-progress-fill');
  const tdDotsEl = document.getElementById('td-dots');
  const tdPrevBtn = document.getElementById('td-prev');
  const tdNextBtn = document.getElementById('td-next');
  const tdPauseBtn = document.getElementById('td-pause');
  const tdCloseBtn = document.getElementById('td-close');

  if (tdDotsEl) {
    REVIEW_TOUR_STEPS.forEach((_, i) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'td-dot';
      dot.textContent = String(i + 1);
      dot.title = REVIEW_TOUR_STEPS[i].title;
      dot.addEventListener('click', () => runTourStep(i));
      tdDotsEl.appendChild(dot);
    });
  }

  function runTourStep(idx) {
    tourIndex = (idx + REVIEW_TOUR_STEPS.length) % REVIEW_TOUR_STEPS.length;
    tourTimer = 0;
    const step = REVIEW_TOUR_STEPS[tourIndex];

    if (step.openReport) {
      openDailyReportModal();
    } else if (!reportModal.classList.contains('hidden')) {
      reportModal.classList.add('hidden');
    }

    if (step.tab) {
      document.querySelector(`.dock-tab[data-tab="${step.tab}"]`)?.click();
    }

    if (step.followVeh) {
      setFollowVehicle(step.followVeh);
    } else if (step.preset) {
      applyPreset(step.preset, true);
    }

    if (tdBadgeEl) tdBadgeEl.textContent = `🎬 BƯỚC ${String(tourIndex + 1).padStart(2, '0')} / ${REVIEW_TOUR_STEPS.length}`;
    if (tdTitleEl) tdTitleEl.textContent = step.title;
    if (tdDescEl) tdDescEl.textContent = step.desc;
    if (tdFillEl) tdFillEl.style.width = '0%';
    if (tdDotsEl) {
      tdDotsEl.querySelectorAll('.td-dot').forEach((d, di) => {
        d.classList.toggle('active', di === tourIndex);
        d.classList.toggle('done', di < tourIndex);
      });
    }

    if (voice && step.clip) {
      voice.speakClip(step.clip, step.desc, {
        roomCode: `TOUR ${tourIndex + 1}/12`,
        roomName: step.title,
        voiceLabel: 'Thuyết minh Quy trình Công ty'
      });
    }
  }

  function stopReviewTour() {
    tourActive = false;
    tourPaused = false;
    btnTour?.classList.remove('active');
    tourDirectorEl?.classList.add('hidden');
  }

  btnTour?.addEventListener('click', () => {
    if (tourActive) {
      stopReviewTour();
      showToast('⏹️ Đã kết thúc Tour Review hoạt động công ty');
    } else {
      tourActive = true;
      tourPaused = false;
      btnTour.classList.add('active');
      tourDirectorEl?.classList.remove('hidden');
      if (tdPauseBtn) {
        tdPauseBtn.textContent = '⏸ Tạm dừng';
        tdPauseBtn.classList.add('active');
      }
      runTourStep(0);
      showToast('🎬 Bắt đầu Tour Review 12 bước hoạt động khép kín của công ty!');
    }
  });

  tdPrevBtn?.addEventListener('click', () => runTourStep(tourIndex - 1));
  tdNextBtn?.addEventListener('click', () => runTourStep(tourIndex + 1));
  tdPauseBtn?.addEventListener('click', () => {
    tourPaused = !tourPaused;
    tdPauseBtn.textContent = tourPaused ? '▶ Tiếp tục' : '⏸ Tạm dừng';
    tdPauseBtn.classList.toggle('active', !tourPaused);
  });
  tdCloseBtn?.addEventListener('click', () => stopReviewTour());

  btnLabels.addEventListener('click', () => {
    showLabels = !showLabels;
    btnLabels.classList.toggle('active', showLabels);
    document.body.classList.toggle('labels-hidden', !showLabels);
  });

  btnWorkflows.addEventListener('click', () => {
    showWorkflows = !showWorkflows;
    btnWorkflows.classList.toggle('active', showWorkflows);
    workflows.setVisible(showWorkflows);
    agents.setTaskLinesVisible(showWorkflows);
    if (globalLogistics && globalLogistics.setRoutesVisible) {
      globalLogistics.setRoutesVisible(showWorkflows);
    }
  });

  btnCinema.addEventListener('click', () => {
    const minimal = document.body.classList.toggle('hud-minimal');
    btnCinema.classList.toggle('active', minimal);
  });

  btnCollapseRoster.addEventListener('click', () => {
    leftDock.classList.toggle('collapsed');
    btnCollapseRoster.textContent = leftDock.classList.contains('collapsed') ? '▸' : '▾';
  });

  btnCloseInspector.addEventListener('click', () => {
    inspectorDrawer.classList.add('hidden');
    followAgentId = null;
    if (followVehicleId) setFollowVehicle(null);
    inspectedItem = null;
    updateSelectedRoster(null);
  });

  // Circular Camera D-Pad Controls
  function panCamera(dx, dz) {
    followAgentId = null;
    if (followVehicleId) setFollowVehicle(null);
    const forward = new THREE.Vector3();
    camera.getWorldDirection(forward);
    forward.y = 0;
    forward.normalize();
    const right = new THREE.Vector3().crossVectors(forward, new THREE.Vector3(0, 1, 0)).normalize();
    const move = new THREE.Vector3().addScaledVector(right, dx).addScaledVector(forward, dz);
    camera.position.add(move);
    controls.target.add(move);
  }

  function zoomCamera(factor) {
    const offset = camera.position.clone().sub(controls.target);
    const len = offset.length();
    const nextLen = THREE.MathUtils.clamp(len * factor, controls.minDistance, controls.maxDistance);
    offset.setLength(nextLen);
    camera.position.copy(controls.target).add(offset);
  }

  dpadUp.addEventListener('click', () => panCamera(0, 4.5));
  dpadDown.addEventListener('click', () => panCamera(0, -4.5));
  dpadLeft.addEventListener('click', () => panCamera(-4.5, 0));
  dpadRight.addEventListener('click', () => panCamera(4.5, 0));
  dpadHome.addEventListener('click', () => applyPreset('overview'));
  dpadZoomIn.addEventListener('click', () => zoomCamera(0.82));
  dpadZoomOut.addEventListener('click', () => zoomCamera(1.22));

  // Bottom Camera Dock Left/Right Smooth Scroll Buttons
  const camViewport = document.getElementById('cam-buttons-viewport');
  const btnDockLeft = document.getElementById('dock-scroll-left');
  const btnDockRight = document.getElementById('dock-scroll-right');
  if (camViewport && btnDockLeft && btnDockRight) {
    btnDockLeft.addEventListener('click', () => {
      camViewport.scrollBy({ left: -260, behavior: 'smooth' });
    });
    btnDockRight.addEventListener('click', () => {
      camViewport.scrollBy({ left: 260, behavior: 'smooth' });
    });
  }

  // 3D Raycasting on click
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let downPos = { x: 0, y: 0 };

  const canvasEl = document.getElementById('canvas-container');
  canvasEl.addEventListener('pointerdown', (e) => {
    downPos = { x: e.clientX, y: e.clientY };
  });

  canvasEl.addEventListener('pointerup', (e) => {
    const moved = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y);
    if (moved > 6) return;

    const rect = canvasEl.getBoundingClientRect();
    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

    function isObjectDisplayed(obj) {
      let cur = obj;
      while (cur) {
        if (!cur.visible) return false;
        cur = cur.parent;
      }
      return true;
    }

    raycaster.setFromCamera(pointer, camera);
    const visibleTargets = interactables.filter(isObjectDisplayed);
    const hits = raycaster.intersectObjects(visibleTargets, false);
    if (hits.length > 0) {
      const priority = hits.find((h) => h.object.userData.type !== 'zone') || hits[0];
      const { type, data } = priority.object.userData;
      selectItem(type, data);
    }
  });

  // Live GMV / Order ticker
  let baseOrders = 14628;
  let baseGmv = 2.845;
  const elGmv = document.getElementById('metric-gmv');
  const elOrders = document.getElementById('metric-orders');
  setInterval(() => {
    baseOrders += Math.floor(Math.random() * 3) + 1;
    baseGmv += 0.001;
    if (elOrders) elOrders.textContent = baseOrders.toLocaleString('vi-VN');
    if (elGmv) elGmv.textContent = `${baseGmv.toFixed(3).replace('.', ',')} tỷ ₫`;
  }, 3000);

  const projVec = new THREE.Vector3();
  const followTarget = new THREE.Vector3();

  function hidePin(el) {
    if (el._shown !== false) {
      el.style.display = 'none';
      el._shown = false;
    }
  }

  function projectPin(el, worldVec, w, h) {
    projVec.copy(worldVec).project(camera);
    if (projVec.z > 1 || projVec.z < -1) {
      hidePin(el);
      return;
    }
    const rx = Math.round((projVec.x * 0.5 + 0.5) * w * 2) * 0.5;
    const ry = Math.round((-projVec.y * 0.5 + 0.5) * h * 2) * 0.5;
    if (rx < -140 || rx > w + 140 || ry < -80 || ry > h + 80) {
      hidePin(el);
      return;
    }
    if (el._shown !== true) {
      el.style.display = 'block';
      el._shown = true;
    }
    if (el._rx !== rx || el._ry !== ry) {
      el._rx = rx;
      el._ry = ry;
      el.style.transform = `translate3d(${rx}px, ${ry}px, 0) translate(-50%, -100%)`;
    }
    const zIdx = Math.round((1 - projVec.z) * 100);
    if (el._zIdx !== zIdx) {
      el._zIdx = zIdx;
      el.style.zIndex = String(zIdx);
    }
  }

  let uiRefreshTimer = 0;

  function setTextIfChanged(el, txt) {
    if (el && el._prevTxt !== txt) {
      el._prevTxt = txt;
      el.textContent = txt;
    }
  }

  return {
    markTaskDone(taskId, agent) {
      const t = tasks.find((x) => x.id === taskId);
      if (t) {
        t.status = 'done';
        renderTaskFeed();
        showToast(`✅ ${agent.name} đã hoàn thành nhiệm vụ "${t.title}"!`);
      }
    },
    update(dt) {
      if (tourActive && !tourPaused) {
        tourTimer += dt;
        if (tdFillEl) {
          tdFillEl.style.width = `${Math.min(100, (tourTimer / TOUR_STEP_DURATION) * 100)}%`;
        }
        if (tourTimer >= TOUR_STEP_DURATION) {
          runTourStep(tourIndex + 1);
        }
      }

      if (followCeoTrip && ceoFlight) {
        const st = ceoFlight.getStatus();
        if (st.phase === 'AT_HQ') {
          followCeoTrip = false;
        } else {
          const kp = st.kienPos;
          followTarget.set(kp.x, kp.y + 1.6, kp.z);
          const delta = followTarget.clone().sub(controls.target);
          const trackRate = Math.min(1, dt * 4.8);
          controls.target.addScaledVector(delta, trackRate);
          camera.position.addScaledVector(delta, trackRate);
        }
      }

      if (followVehicleId && cityBlocks) {
        const veh = cityBlocks.getVehicle(followVehicleId);
        if (veh) {
          followTarget.set(veh.pos.x, veh.pos.y + 1.8, veh.pos.z);
          const delta = followTarget.clone().sub(controls.target);
          controls.target.copy(followTarget);
          camera.position.add(delta);
        }
      }

      if (followAgentId) {
        const rt = agents.getAgentRuntime(followAgentId);
        if (rt) {
          followTarget.set(rt.pos.x, rt.pos.y + 1.3, rt.pos.z);
          const delta = followTarget.clone().sub(controls.target);
          controls.target.addScaledVector(delta, Math.min(1, dt * 4));
          camera.position.addScaledVector(delta, Math.min(1, dt * 4));
        }
      }

      // Throttled DOM text/list refresh (~5.5 Hz instead of 60 Hz) for ultra-smooth frame times!
      uiRefreshTimer += dt;
      if (uiRefreshTimer >= 0.18) {
        uiRefreshTimer = 0;

        if (fpsBadge && getFps) {
          setTextIfChanged(fpsBadge, String(getFps()));
        }

        if (ceoFlight) {
          syncCeoTripButton();
          if (inspectedItem && inspectedItem.type === 'leader') {
            const st = ceoFlight.getStatus();
            const isKien = inspectedItem.data.id === 'leader-kien';
            setTextIfChanged(
              document.getElementById('live-leader-badge'),
              isKien
                ? st.isAway
                  ? '🚁 Đang đi công tác Landmark 88'
                  : '● Trực tại Phòng GĐ T3'
                : st.isAway
                  ? '⚡ Đang trực tiếp điều hành Trụ sở'
                  : '● Trực tại Phòng GĐ T3'
            );
            setTextIfChanged(document.getElementById('live-kien-trip-status'), `👔 GĐ Kiên: ${st.kienStatusText}`);
            setTextIfChanged(document.getElementById('live-dinh-trip-status'), `👔 PGĐ Định: ${st.dinhStatusText}`);
          }
        }

        if (inspectedItem && inspectedItem.type === 'vehicle' && cityBlocks) {
          const veh = cityBlocks.getVehicle(inspectedItem.data.id);
          if (veh) {
            setTextIfChanged(document.getElementById('live-veh-speed'), `${veh.speedKmh} km/h`);
            setTextIfChanged(document.getElementById('live-veh-trips'), `${veh.tripsCompleted} chuyến hoàn tất`);
            setTextIfChanged(document.getElementById('live-veh-status'), `🛣️ ${veh.statusText}`);
            setTextIfChanged(document.getElementById('live-veh-pct'), `${veh.progressPct}%`);
            const vb = document.getElementById('live-veh-bar');
            if (vb) vb.style.width = `${veh.progressPct}%`;
          }
        }

        if (fleetRowEls.size > 0 && cityBlocks) {
          cityBlocks.getFleet().forEach((v) => {
            const els = fleetRowEls.get(v.id);
            if (!els) return;
            setTextIfChanged(els.sub, `${v.statusText} (${v.speedKmh} km/h)`);
            setTextIfChanged(els.pct, `${v.progressPct}%`);
            els.fill.style.width = `${v.progressPct}%`;
          });
        }

        if (inspectedItem && inspectedItem.type === 'agent') {
          const taskBox = document.getElementById('live-agent-task');
          const thoughtBox = document.getElementById('live-agent-thought');
          const energyEl = document.getElementById('live-agent-energy');
          const energyFill = document.getElementById('live-agent-energy-fill');
          const floorEl = document.getElementById('live-agent-floor');
          const rt = agents.getAgentRuntime(inspectedItem.data.id);
          if (rt) {
            setTextIfChanged(taskBox, `${rt.mode === 'WALKING' ? '🚶 Đang đi:' : '⚙️ Đang làm:'} ${rt.task}`);
            if (rt.thought) setTextIfChanged(thoughtBox, rt.thought);
            setTextIfChanged(energyEl, `${rt.energy}%`);
            if (energyFill) energyFill.style.width = `${rt.energy}%`;
            setTextIfChanged(floorEl, `T${rt.floor + 1}`);
          }
        } else if (inspectedItem && inspectedItem.type === 'zone') {
          const zId = inspectedItem.data.id;
          const evState = agents.getRoomActionState(zId);
          const statusBox = document.getElementById('live-room-action-status');
          const stopBtn = document.getElementById('btn-room-stop-act');
          if (statusBox) {
            if (evState) {
              statusBox.classList.remove('hidden');
              setTextIfChanged(
                statusBox,
                evState.gathering
                  ? `🟡 Đang tập hợp NPC vào phòng: ${evState.arrived}/${evState.total} đã tới vị trí...`
                  : `🟢 Đủ quân số hoạt động: ${evState.arrived}/${evState.total} NPC tại vị trí (còn ${evState.remaining}s)`
              );
            } else {
              statusBox.classList.add('hidden');
            }
          }
          if (stopBtn) stopBtn.classList.toggle('hidden', !evState);

          const inRoomList = agents.getAgentsInRoom(zId);
          const cntEl = document.getElementById('live-room-agent-count');
          const ulEl = document.getElementById('live-room-agents');
          setTextIfChanged(cntEl, String(inRoomList.length));
          if (ulEl) {
            const nextHtml = inRoomList.length
              ? inRoomList
                  .map(
                    ({ agent, arrived, floor }) =>
                      `<li><strong>${agent.icon} ${agent.name}</strong> (${agent.shortTitle}) — ${
                        arrived ? '🟢 Đã vào vị trí' : `🚶 Đang đi từ T${floor + 1}`
                      }</li>`
                  )
                  .join('')
              : '<li>Chưa có NPC trong phòng — ấn nút chức năng phía trên để triệu tập!</li>';
            if (ulEl._prevHtml !== nextHtml) {
              ulEl._prevHtml = nextHtml;
              ulEl.innerHTML = nextHtml;
            }
          }
        }

        if (roomCardCounts.size > 0) {
          const curEv = agents.getRoomActionState();
          ZONES.forEach((z) => {
            const list = agents.getAgentsInRoom(z.id);
            const arrived = list.filter((x) => x.arrived).length;
            const cntSpan = roomCardCounts.get(z.id);
            setTextIfChanged(
              cntSpan,
              list.length > arrived
                ? `👥 ${arrived} có mặt (+${list.length - arrived} đang đến)`
                : `👥 ${arrived} NPC`
            );
            const cardEl = roomCardEls.get(z.id);
            if (cardEl) {
              cardEl.classList.toggle('active-event', Boolean(curEv && curEv.roomId === z.id));
            }
          });
        }

        const bayBox = document.getElementById('live-bay-status');
        if (bayBox) setTextIfChanged(bayBox, exterior.getLogisticsStatus());

        for (let i = 0; i < agentPins.length; i++) {
          const ap = agentPins[i];
          const rt = agents.getAgentRuntime(ap.id);
          if (!rt) continue;
          const tag = rosterStateTags.get(ap.id);
          if (tag) {
            const walking = rt.mode === 'WALKING' || rt.mode === 'TO_ELEVATOR';
            setTextIfChanged(tag, rt.mode === 'RIDING' ? '🛗 Thang' : walking ? `🚶 T${rt.floor + 1}` : `⚙️ T${rt.floor + 1}`);
            tag.classList.toggle('walking', walking);
          }
        }
      }

      const w = window.innerWidth;
      const h = window.innerHeight;
      // Smart distance decluttering: when zoomed far out into panoramic city view (>88m from HQ), show major landmarks only!
      const camDistToHQ = Math.hypot(camera.position.x, camera.position.y - 8, camera.position.z);
      const isWideCityView = camDistToHQ > 88;

      for (let i = 0; i < staticPins.length; i++) {
        const sp = staticPins[i];
        // When viewing enclosed Grand Palazzo exterior ('all'), only show exterior/landmark pins (floor === 3 or Loading Bay)!
        const floorOk =
          sp.floor === 3
            ? viewState.focusFloor === 'all'
            : viewState.focusFloor === 'all'
              ? Boolean(sp.isLandmark)
              : isFloorVisible(sp.floor);
        const visible = showLabels && floorOk && (!isWideCityView || sp.isLandmark);
        if (!visible) {
          hidePin(sp.el);
          continue;
        }
        projectPin(sp.el, sp.pos, w, h);
      }

      // Project Dynamic CEO Kiên & COO Định Pins (tracks CEO onto rooftop, aboard Chuyên cơ KĐ-ONE & atop Landmark 88!)
      const ceoStatus = ceoFlight ? ceoFlight.getStatus() : null;
      for (let i = 0; i < leaderPins.length; i++) {
        const lp = leaderPins[i];
        const isKien = lp.id === 'leader-kien';
        const isAway = Boolean(ceoStatus && ceoStatus.isAway);
        const speech = ceoStatus ? (isKien ? ceoStatus.kienSpeech : ceoStatus.dinhSpeech) : null;

        let visible = false;
        if (isKien && isAway) {
          // While CEO Kiên is walking on roof, flying in KĐ-ONE, or standing atop Landmark 88, keep him visible in exterior / city view!
          const inExteriorPhase = ceoStatus.phase !== 'WALK_T3_TO_ELEV';
          visible = (showLabels || Boolean(speech)) && (inExteriorPhase ? viewState.focusFloor === 'all' : isFloorVisible(2));
        } else {
          visible = (showLabels || Boolean(speech)) && viewState.focusFloor !== 'all' && isFloorVisible(lp.leader.floor) && !isWideCityView;
        }

        if (!visible) {
          hidePin(lp.el);
          continue;
        }

        if (showDialogue && speech) {
          setTextIfChanged(lp.bubbleEl, speech);
          if (lp.bubbleEl._hidden !== false) {
            lp.bubbleEl.classList.remove('hidden');
            lp.bubbleEl._hidden = false;
          }
        } else if (lp.bubbleEl._hidden !== true) {
          lp.bubbleEl.classList.add('hidden');
          lp.bubbleEl._hidden = true;
        }

        lp.pillEl.classList.toggle('away', isKien && isAway);
        lp.pillEl.classList.toggle('commanding', !isKien && isAway);
        if (isKien) {
          setTextIfChanged(
            lp.txtEl,
            isAway
              ? ceoStatus.phase === 'AT_LANDMARK'
                ? `${lp.leader.name} • 🏙️ Landmark 88`
                : `${lp.leader.name} • 🚁 Chuyên cơ KĐ-ONE`
              : lp.leader.name
          );
          const kp = ceoStatus ? ceoStatus.kienPos : null;
          const yLift =
            ceoStatus && (ceoStatus.phase === 'FLYING_TO_LANDMARK' || ceoStatus.phase === 'FLYING_TO_HQ') ? 3.3 : 2.55;
          if (kp) lp.vec.set(kp.x, kp.y + yLift, kp.z);
        } else {
          setTextIfChanged(lp.txtEl, isAway ? `${lp.leader.name} • ⚡ Điều hành Trụ sở` : lp.leader.name);
          const dp = ceoStatus ? ceoStatus.dinhPos : null;
          if (dp) lp.vec.set(dp.x, dp.y + 2.55, dp.z);
        }

        projectPin(lp.el, lp.vec, w, h);
      }

      for (let i = 0; i < agentPins.length; i++) {
        const ap = agentPins[i];
        if (viewState.focusFloor === 'all' || (isWideCityView && followAgentId !== ap.id)) {
          hidePin(ap.el);
          continue;
        }
        const rt = agents.getAgentRuntime(ap.id);
        if (!rt) continue;

        if (!isFloorVisible(rt.pos.y / 5.5)) {
          hidePin(ap.el);
          continue;
        }

        if (rt.speechText) {
          setTextIfChanged(ap.bubbleEl, rt.speechText);
          if (ap.bubbleEl._hidden !== false) {
            ap.bubbleEl.classList.remove('hidden');
            ap.bubbleEl._hidden = false;
          }
        } else if (ap.bubbleEl._hidden !== true) {
          ap.bubbleEl.classList.add('hidden');
          ap.bubbleEl._hidden = true;
        }

        if (ap.pillEl._hidden !== !showLabels) {
          ap.pillEl.classList.toggle('hidden', !showLabels);
          ap.pillEl._hidden = !showLabels;
        }
        if (!showLabels && !rt.speechText) {
          hidePin(ap.el);
          continue;
        }

        ap.vec.set(rt.pos.x, rt.pos.y + 2.32, rt.pos.z);
        const pct = Math.round(rt.progress * 10);
        if (ap._pct !== pct) {
          ap._pct = pct;
          ap.fillEl.style.width = `${pct * 10}%`;
        }
        projectPin(ap.el, ap.vec, w, h);
      }

      // Project 6 Moving Export & Warehouse Vehicle GPS Pins
      const showVehPins = showLabels && viewState.focusFloor === 'all';
      for (let i = 0; i < vehiclePins.length; i++) {
        const vp = vehiclePins[i];
        if (!showVehPins) {
          hidePin(vp.el);
          continue;
        }
        vp.vec.set(vp.veh.pos.x, vp.veh.pos.y + 4.1, vp.veh.pos.z);
        projectPin(vp.el, vp.vec, w, h);
      }
    }
  };
}
