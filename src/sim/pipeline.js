import { PRODUCT, STAGES } from '../data/building.js?v=21';

export const EXPORT_MARKETS = {
  sea: [
    { flag: '🇸🇬', name: 'Cảng Singapore', usdPerBox: 18 },
    { flag: '🇪🇺', name: 'Cảng Rotterdam (EU)', usdPerBox: 22 },
    { flag: '🇦🇺', name: 'Cảng Sydney (Úc)', usdPerBox: 21 },
    { flag: '🇩🇪', name: 'Cảng Hamburg (Đức)', usdPerBox: 23 }
  ],
  air: [
    { flag: '🇯🇵', name: 'Sân bay Narita (Nhật Bản)', usdPerBox: 24 },
    { flag: '🇰🇷', name: 'Sân bay Incheon (Hàn Quốc)', usdPerBox: 22 },
    { flag: '🇺🇸', name: 'Sân bay Los Angeles (Mỹ)', usdPerBox: 26 },
    { flag: '🇫🇷', name: 'Sân bay Paris CDG (Pháp)', usdPerBox: 25 }
  ],
  city: [
    'Quận Tài Chính Bắc Sông CBD',
    'Trung Tâm Thương Mại Nam Đô Thị',
    'Khu Công Nghệ Cao Đông Đô Thị',
    'Khu Đô Thị Sinh Thái Phía Tây',
    'Phố Đi Bộ Ven Sông & Bến Du Thuyền'
  ]
};

/**
 * Production & Global Export pipeline for ThermoKĐ 500ml.
 * Batches flow through 10 indoor stages -> Loading Bay -> distributed across:
 *   1) City-wide & Domestic Express Fleet (🚚 Nội địa khắp thành phố)
 *   2) International Container Seaport (🚢 Xuất khẩu tàu viễn dương)
 *   3) International Air Cargo Hub (✈️ Xuất khẩu chuyên cơ hàng không)
 */
export function createPipeline() {
  let batchSeq = 1;
  const stages = STAGES.map((s) => ({
    ...s,
    batches: [],
    progress: 0,
    assigned: new Set(),
    active: new Set(),
    completed: 0
  }));
  const indexById = new Map(stages.map((s, i) => [s.id, i]));
  const events = [];
  const listeners = [];
  const exportListeners = [];

  // Seed initial live metrics so city & export dashboards are vibrant immediately
  const stats = {
    delivered: 192,
    deliveredBatches: 8,
    revenue: 192 * PRODUCT.price,
    domesticBoxes: 96,
    seaExportBoxes: 48,
    airExportBoxes: 48,
    seaShipments: 2,
    airShipments: 2,
    cityDeliveries: 4,
    exportUsd: 2160,
    lastRoute: '🚢 Cảng Quốc Tế → 🇸🇬 Cảng Singapore'
  };
  let spawnTimer = 0;
  let routeCounter = 0;

  const getStage = (id) => stages[indexById.get(id)];
  const newBatch = () => ({
    id: batchSeq++,
    color: PRODUCT.colors[(batchSeq - 2) % PRODUCT.colors.length]
  });

  function log(text, type = 'info') {
    events.unshift({ text, type, time: new Date() });
    if (events.length > 45) events.pop();
    listeners.forEach((fn) => fn(text, type));
  }

  // Seed initial events showing multi-modal city & international export
  events.push(
    { text: '✈️ Chuyên cơ KD-AIR01 xuất khẩu 48 hộp ThermoKĐ sang 🇯🇵 Sân bay Narita (Nhật Bản)', type: 'export-air', time: new Date() },
    { text: '🚢 Tàu viễn dương KD-OCEAN01 xuất 2 container (48 hộp) đi 🇸🇬 Cảng Singapore', type: 'export-sea', time: new Date() },
    { text: '🚚 Đội xe TMDT Express hoàn tất giao 96 hộp khắp 5 quận Đại Đô Thị', type: 'delivered', time: new Date() }
  );

  // Seed the indoor production line so every floor is busy from second 0
  ['research', 'design', 'approve', 'content', 'listing', 'packing', 'qc'].forEach((id) =>
    getStage(id).batches.push(newBatch())
  );
  getStage('dispatch').batches.push(newBatch(), newBatch());

  const wip = () => stages.reduce((sum, s) => sum + s.batches.length, 0);

  function recordExportOrCity(boxes, mode, batchId, vehicleCode) {
    stats.delivered += boxes;
    stats.deliveredBatches += Math.max(1, Math.round(boxes / PRODUCT.batchSize));
    stats.revenue += boxes * PRODUCT.price;
    getStage('dispatch').completed++;

    if (mode === 'sea') {
      const m = EXPORT_MARKETS.sea[stats.seaShipments % EXPORT_MARKETS.sea.length];
      stats.seaExportBoxes += boxes;
      stats.seaShipments++;
      const usd = boxes * m.usdPerBox;
      stats.exportUsd += usd;
      stats.lastRoute = `🚢 Tàu biển → ${m.flag} ${m.name}`;
      log(`🚢 [${vehicleCode}] Xuất khẩu Lô #${batchId} (${boxes} hộp) bằng Tàu biển sang ${m.flag} ${m.name} (+$${usd.toLocaleString()})`, 'export-sea');
      exportListeners.forEach((fn) => fn({ mode: 'sea', boxes, market: m, batchId }));
    } else if (mode === 'air') {
      const m = EXPORT_MARKETS.air[stats.airShipments % EXPORT_MARKETS.air.length];
      stats.airExportBoxes += boxes;
      stats.airShipments++;
      const usd = boxes * m.usdPerBox;
      stats.exportUsd += usd;
      stats.lastRoute = `✈️ Máy bay → ${m.flag} ${m.name}`;
      log(`✈️ [${vehicleCode}] Không vận Lô #${batchId} (${boxes} hộp) bằng Máy bay Cargo đi ${m.flag} ${m.name} (+$${usd.toLocaleString()})`, 'export-air');
      exportListeners.forEach((fn) => fn({ mode: 'air', boxes, market: m, batchId }));
    } else {
      const dist = EXPORT_MARKETS.city[stats.cityDeliveries % EXPORT_MARKETS.city.length];
      stats.domesticBoxes += boxes;
      stats.cityDeliveries++;
      stats.lastRoute = `🚚 Nội đô → ${dist}`;
      log(`🚚 [${vehicleCode}] Giao Lô #${batchId} (${boxes} hộp ${PRODUCT.short}) tới ${dist}`, 'delivered');
      exportListeners.forEach((fn) => fn({ mode: 'city', boxes, district: dist, batchId }));
    }
  }

  return {
    stages,
    stats,
    events,
    product: PRODUCT,
    markets: EXPORT_MARKETS,
    wip,
    getStage,
    onEvent(fn) {
      listeners.push(fn);
    },
    onExportDispatch(fn) {
      exportListeners.push(fn);
    },
    queue(id) {
      const s = getStage(id);
      return s ? s.batches.length : 0;
    },
    assign(id, agentId) {
      const s = getStage(id);
      if (s) s.assigned.add(agentId);
    },
    unassign(id, agentId) {
      const s = getStage(id);
      if (s) {
        s.assigned.delete(agentId);
        s.active.delete(agentId);
      }
    },
    setActive(id, agentId, on) {
      const s = getStage(id);
      if (!s) return;
      if (on) s.active.add(agentId);
      else s.active.delete(agentId);
    },
    assignedCount(id, excludeAgentId) {
      const s = getStage(id);
      if (!s) return 0;
      let n = 0;
      s.assigned.forEach((a) => {
        if (a !== excludeAgentId) n++;
      });
      return n;
    },
    addWork(id, amount, agent) {
      const s = getStage(id);
      if (!s || s.auto || s.batches.length === 0) return null;
      s.progress += amount;
      if (s.progress < s.work) return null;
      s.progress = 0;
      const batch = s.batches.shift();
      s.completed++;
      const next = stages[indexById.get(id) + 1];
      if (next) next.batches.push(batch);
      log(`${s.icon} Lô #${batch.id} xong "${s.name}" — ${agent.name}${next ? ` → ${next.icon} ${next.name}` : ''}`, 'stage');
      return { batch, stage: s, next };
    },
    takeForDispatch() {
      return getStage('dispatch').batches.shift() || null;
    },
    markDelivered(batch, truckCode) {
      // Automatically cycle batches across City Express, Sea Export, and Air Export!
      routeCounter++;
      const mod = routeCounter % 3;
      const mode = mod === 1 ? 'sea' : mod === 2 ? 'air' : 'city';
      const code = mode === 'sea' ? 'KD-PORT' : mode === 'air' ? 'KD-AIR' : truckCode;
      recordExportOrCity(PRODUCT.batchSize, mode, batch.id, code);
    },
    triggerManualExport(mode = 'sea') {
      const b = this.takeForDispatch() || newBatch();
      const boxes = mode === 'sea' ? PRODUCT.batchSize * 2 : PRODUCT.batchSize;
      const code = mode === 'sea' ? 'TÀU VIỄN DƯƠNG' : mode === 'air' ? 'CHUYÊN CƠ CARGO' : 'ĐỘI XE ĐÔ THỊ';
      recordExportOrCity(boxes, mode, b.id, code);
      return { batch: b, boxes, mode, route: stats.lastRoute };
    },
    bottleneck() {
      let best = null;
      stages.forEach((s) => {
        if (s.auto) return;
        if (!best || s.batches.length > best.batches.length) best = s;
      });
      return best;
    },
    spawnExtraBatches(count = 1, reason = 'Lệnh kích hoạt phòng') {
      const created = [];
      for (let i = 0; i < count; i++) {
        const b = newBatch();
        stages[0].batches.push(b);
        created.push(b);
      }
      if (created.length > 0) {
        log(`⚡ ${reason}: Khởi tạo mới ${created.length} lô (${created.length * PRODUCT.batchSize} hộp ${PRODUCT.short})`, 'new');
      }
      return created;
    },
    boostStageInstant(id, actorName = 'Hệ thống Phòng') {
      const s = getStage(id);
      if (!s || s.auto || s.batches.length === 0) return 0;
      const batch = s.batches.shift();
      s.progress = 0;
      s.completed++;
      const next = stages[indexById.get(id) + 1];
      if (next) next.batches.push(batch);
      log(`🚀 [Tăng tốc] Lô #${batch.id} hoàn tất "${s.name}" (${actorName})${next ? ` → ${next.icon} ${next.name}` : ''}`, 'stage');
      return 1;
    },
    update(dt) {
      spawnTimer += dt;
      if (spawnTimer >= PRODUCT.spawnInterval) {
        spawnTimer = 0;
        if (wip() < PRODUCT.maxWip) {
          const b = newBatch();
          stages[0].batches.push(b);
          log(`🆕 Đơn đặt mới toàn cầu: Lô #${b.id} (${PRODUCT.batchSize} hộp ${PRODUCT.short})`, 'new');
        }
      }
    }
  };
}
