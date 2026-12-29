import { FLOORS, ROOMS, STAGES, ROOM_BY_ID, floorY, roomCenter } from './building.js?v=30';

/** Rooms enriched with world-space camera & label positions (kept as ZONES for the HUD). */
export const ZONES = ROOMS.map((r) => {
  const [cx, cz] = roomCenter(r);
  const y = floorY(r.floor);
  const floor = FLOORS[r.floor];
  const stage = STAGES.find((s) => s.id === r.stage) || null;
  return {
    ...r,
    floorCode: floor.code,
    center: [cx, y, cz],
    labelPos: [cx, y + 3.5, cz],
    camPos: [cx + 10, y + 14, cz + 15],
    camTarget: [cx, y + 0.8, cz],
    stageInfo: stage
  };
});

export const LEADERS = [
  {
    id: 'leader-kien',
    name: 'Nguyễn Đức Kiên',
    role: 'Giám đốc Điều hành (CEO)',
    zoneId: 'r-exec',
    floor: 2,
    local: [-13, -10.2],
    pos: [-13, floorY(2), -10.2],
    labelPos: [-13, floorY(2) + 2.6, -10.2],
    camPos: [-6.5, floorY(2) + 6.5, -1.5],
    camTarget: [-12, floorY(2) + 1.4, -9.5],
    suitColor: '#1e293b',
    tieColor: '#00d4ff',
    description:
      'Giám đốc Nguyễn Đức Kiên phê duyệt chiến lược toàn tập đoàn, có thể lên Chuyên cơ KĐ-ONE trên sân thượng bay sang Đỉnh Tháp Landmark 88 ký kết hợp đồng xuất khẩu quốc tế.',
    responsibilities: [
      'Lên Chuyên cơ KĐ-ONE bay đi công tác & ký hợp đồng tại Đỉnh Landmark 88',
      'Phê duyệt công đoạn ✅ cho từng lô ThermoKĐ 500ml Luxury',
      'Triệu tập họp giao ban chiến lược tại Phòng Họp Hoàng Gia T3'
    ]
  },
  {
    id: 'leader-dinh',
    name: 'Phan Bá Định',
    role: 'Phó Giám đốc Vận hành (COO)',
    zoneId: 'r-exec',
    floor: 2,
    local: [-10, -10.2],
    pos: [-10, floorY(2), -10.2],
    labelPos: [-10, floorY(2) + 2.6, -10.2],
    camPos: [-4.5, floorY(2) + 6.5, -1.5],
    camTarget: [-10, floorY(2) + 1.4, -9.5],
    suitColor: '#334155',
    tieColor: '#ff8a1e',
    description:
      'Phó Giám đốc Phan Bá Định trực tiếp ở lại Trụ sở nắm toàn quyền điều hành 13 phòng ban & 10 AI Agents mỗi khi Giám đốc Nguyễn Đức Kiên bay đi công tác tại Đỉnh Landmark 88.',
    responsibilities: [
      'Trực tiếp chỉ huy toàn bộ Công ty tại Trung tâm Chỉ huy T3 khi Sếp Kiên đi công tác',
      'Ký duyệt nhanh lô hàng & giám sát dây chuyền 📦 Đóng gói → 🔍 QC → 🚚 Xuất bến',
      'Phát lệnh điều phối giải tỏa điểm nghẽn & đảm bảo 100% KPI xuất khẩu'
    ]
  }
];

const A = (o) => ({ speed: 2.6, ...o });

export const AI_AGENTS = [
  A({
    id: 'agent-1', num: 1, icon: '📧', name: 'AI Agent #1', title: 'Quản lý Email & Đăng bán Sàn', shortTitle: 'Email & Sàn',
    zoneId: 'r-ops', theme: 'cyan', uniformColor: '#0284c7', accentColor: '#00d4ff', leaderSource: 'leader-dinh',
    skill: 'Đăng bán đa sàn & xử lý thông báo', workflow: 'Đăng ThermoKĐ lên Shopee/TikTok/Lazada, xử lý email sàn, hỗ trợ CSKH khi quá tải.',
    liveStatus: 'Đang đồng bộ đơn đa sàn', skills: { listing: 1.0, cskh: 0.6 }, affinity: { data: 0.6 }
  }),
  A({
    id: 'agent-2', num: 2, icon: '📋', name: 'AI Agent #2', title: 'Chuẩn bị Hồ sơ Phê duyệt', shortTitle: 'Hồ sơ Duyệt',
    zoneId: 'r-exec', theme: 'orange', uniformColor: '#ea580c', accentColor: '#ff8a1e', leaderSource: 'leader-kien',
    skill: 'Trình hồ sơ phê duyệt cho Ban GĐ', workflow: 'Gom hồ sơ thiết kế & giá → trình GĐ/PGĐ phê duyệt, hỗ trợ R&D định giá.',
    liveStatus: 'Đang chuẩn bị hồ sơ trình ký', skills: { approve: 1.0, research: 0.5 }, meetingMember: true
  }),
  A({
    id: 'agent-3', num: 3, icon: '🗓️', name: 'AI Agent #3', title: 'Lập kế hoạch & Điều phối', shortTitle: 'Kế hoạch',
    zoneId: 'r-meeting', theme: 'cyan', uniformColor: '#0369a1', accentColor: '#00d4ff', leaderSource: 'leader-dinh',
    skill: 'Lập kế hoạch livestream, quảng cáo & phê duyệt', workflow: 'Chốt lịch livestream, phân bổ ngân sách quảng cáo, hỗ trợ trình duyệt.',
    liveStatus: 'Đang lập kế hoạch tuần', skills: { approve: 0.8, content: 0.7, ads: 0.6 }, meetingMember: true
  }),
  A({
    id: 'agent-4', num: 4, icon: '🔍', name: 'AI Agent #4', title: 'Nghiên cứu sâu Thị trường', shortTitle: 'Nghiên cứu',
    zoneId: 'r-rnd', theme: 'cyan', uniformColor: '#4f46e5', accentColor: '#00d4ff', leaderSource: 'leader-kien',
    skill: 'Phân tích nhu cầu, giá đối thủ & thiết kế', workflow: 'Phân tích thị trường cho từng lô ThermoKĐ, chuyển brief sang Lab Thiết kế.',
    liveStatus: 'Đang quét giá đối thủ', skills: { research: 1.0, design: 0.8 }
  }),
  A({
    id: 'agent-5', num: 5, icon: '🎬', name: 'AI Agent #5', title: 'Sản xuất Nội dung Đa kênh', shortTitle: 'Content',
    zoneId: 'r-studio', theme: 'orange', uniformColor: '#d97706', accentColor: '#ff8a1e', leaderSource: 'leader-kien',
    skill: 'Quay livestream, dựng video & quảng cáo', workflow: 'Quay livestream ThermoKĐ, cắt clip TikTok/Reels, hỗ trợ chạy quảng cáo & thiết kế.',
    liveStatus: 'Đang dựng clip TikTok Shop', skills: { content: 1.0, ads: 0.8, design: 0.5 }, affinity: { showroom: 0.5 }
  }),
  A({
    id: 'agent-6', num: 6, icon: '📈', name: 'AI Agent #6', title: 'Tăng trưởng & Quảng cáo', shortTitle: 'Growth Ads',
    zoneId: 'r-marketing', theme: 'orange', uniformColor: '#9333ea', accentColor: '#ff8a1e', leaderSource: 'leader-kien',
    skill: 'Chạy quảng cáo, chấm điểm KOC & định giá', workflow: 'Tối ưu quảng cáo đa kênh, phân tích KOC/Affiliate, hỗ trợ R&D và đăng sàn.',
    liveStatus: 'Đang tối ưu ROAS chiến dịch', skills: { ads: 1.0, research: 0.7, listing: 0.6 }
  }),
  A({
    id: 'agent-7', num: 7, icon: '🎧', name: 'AI Agent #7', title: 'Chăm sóc Khách hàng', shortTitle: 'CSKH',
    zoneId: 'r-cskh', theme: 'cyan', uniformColor: '#059669', accentColor: '#00d4ff', leaderSource: 'leader-dinh',
    skill: 'Xác nhận đơn, tư vấn & xử lý khiếu nại', workflow: 'Xác nhận từng đơn ThermoKĐ, tư vấn khách tại Showroom, hỗ trợ đăng sàn.',
    liveStatus: 'Đang xác nhận đơn hàng', skills: { cskh: 1.0, listing: 0.5 }, affinity: { showroom: 0.8 }
  }),
  A({
    id: 'agent-8', num: 8, icon: '🚚', name: 'AI Agent #8', title: 'Kiểm định & Vận đơn', shortTitle: 'QC Vận đơn',
    zoneId: 'r-qc', theme: 'orange', uniformColor: '#e11d48', accentColor: '#ff8a1e', leaderSource: 'leader-dinh', speed: 2.9,
    skill: 'QC sản phẩm, dán vận đơn & chống hoàn', workflow: 'Kiểm định từng bình ThermoKĐ, in vận đơn, hỗ trợ đóng gói khi kho dồn việc.',
    liveStatus: 'Đang kiểm định lô hàng', skills: { qc: 1.0, packing: 0.7, cskh: 0.4 }
  }),
  A({
    id: 'agent-9', num: 9, icon: '📌', name: 'AI Agent #9', title: 'Điều phối Kho & Đóng gói', shortTitle: 'Kho vận',
    zoneId: 'r-warehouse', theme: 'orange', uniformColor: '#0284c7', accentColor: '#ff8a1e', leaderSource: 'leader-dinh', speed: 2.8,
    skill: 'Đóng gói hộp quà, xuất kho & QC', workflow: 'Đóng gói hộp quà ThermoKĐ, đẩy lên băng chuyền ra Loading Bay, hỗ trợ QC.',
    liveStatus: 'Đang đóng gói hộp quà', skills: { packing: 1.0, qc: 0.6, listing: 0.4 }, affinity: { data: 0.4 }
  }),
  A({
    id: 'agent-10', num: 10, icon: '⭐', name: 'AI Agent #10', title: 'Chánh Văn phòng AI', shortTitle: 'Chánh VP',
    zoneId: 'r-exec', theme: 'cyan', uniformColor: '#0f172a', accentColor: '#00d4ff', leaderSource: 'leader-kien', speed: 2.8,
    skill: 'Điều phối tổng thể, giải quyết điểm nghẽn', workflow: 'Theo dõi toàn dây chuyền, tự đến hỗ trợ công đoạn đang nghẽn và đồng bộ KPI cho Ban GĐ.',
    liveStatus: 'Đang điều phối toàn tòa nhà',
    skills: { approve: 0.9, design: 0.6, research: 0.4, content: 0.4, ads: 0.4, listing: 0.4, cskh: 0.4, packing: 0.4, qc: 0.4 },
    affinity: { data: 1.0 }, meetingMember: true
  })
];

export const CAMERA_PRESETS = [
  { id: 'overview', label: '🏡 Toàn cảnh Biệt Thự Châu Âu & Đại Đô Thị', pos: [46, 34, 54], target: [-2, 7, -3], floor: 'all' },
  { id: 'hq-palace', label: '🏡 Mặt Tiền Biệt Thự Châu Âu Hiện Đại & Gara VIP', pos: [-6, 11.5, 42], target: [-2, 8.2, 6], floor: 'all' },
  { id: 'landmark-summit', label: '🚁 Đỉnh Tháp Landmark 88 (Khu Công Tác Sếp Kiên)', pos: [22, 152, -158], target: [2.4, 143.8, -181.5], floor: 'all' },
  { id: 'mega-city', label: '🌍 Toàn cảnh Đại Đô Thị, Cảng & Sân Bay', pos: [0, 168, 262], target: [0, 8, -28], floor: 'all' },
  { id: 'seaport', label: '🚢 Cảng Biển Quốc Tế & Tàu Viễn Dương', pos: [294, 54, 102], target: [204, 10, -8], floor: 'all' },
  { id: 'airport', label: '✈️ Sân Bay Cargo Quốc Tế & Chuyên Cơ', pos: [-156, 52, 168], target: [-234, 10, 42], floor: 'all' },
  { id: 'wh-north', label: '🏭 Kho Vệ Tinh Bắc Sông (HUB-01)', pos: [92, 30, -112], target: [58, 3, -144], floor: 'all' },
  { id: 'wh-south', label: '🏭 Kho Trung Tâm Khu Nam (HUB-02)', pos: [38, 28, 96], target: [8, 3, 132], floor: 'all' },
  { id: 'wh-west', label: '🏭 Kho Logistics Khu Tây (HUB-03)', pos: [-96, 28, 112], target: [-138, 3, 85], floor: 'all' },
  { id: 'faceid-gate', label: '🕒 Cổng Gỗ Lam Châu Âu & Chấm Công FaceID', pos: [-5, 7.2, 29], target: [-5, 3.0, 14], floor: 'all' },
  { id: 'city', label: '🌉 Cầu Dây Văng Bắc–Nam & Landmark 88', pos: [42, 46, 32], target: [0, 12, -84], floor: 'all' },
  { id: 'ferris', label: '🎡 Vòng Quay Mặt Trời & Tàu Metro', pos: [-26, 36, 18], target: [-78, 18, -52], floor: 'all' },
  { id: 'riverfront', label: '⛵ Sông Ngân, Hoa Đăng & Bến Du Thuyền', pos: [52, 24, -22], target: [-10, 8, -82], floor: 'all' },
  { id: 'ev-hub', label: '⚡ Trạm Sạc Xe Điện Mặt Trời', pos: [-48, 16, 26], target: [-27, 2.2, 3.5], floor: 'all' },
  { id: 'exterior', label: '🚚 Loading Bay & Logistics', pos: [50, 15, 26], target: [27, 1.8, 5.2], floor: 'all' },
  { id: 'roof', label: '🏙️ Sân Thượng Sky-Lounge Châu Âu & Chuyên Cơ KĐ-ONE', pos: [-26, 33, 36], target: [-1, floorY(3) + 3.5, 1], floor: 'all' },
  ...[2, 1, 0].map((f) => ({
    id: `floor-${f}`,
    label: `🛗 ${FLOORS[f].code} • ${FLOORS[f].name.split('—')[1].trim()}`,
    pos: [30, floorY(f) + 27, 37],
    target: [0, floorY(f), 0],
    floor: f
  })),
  ...ZONES.map((z) => ({
    id: z.id,
    label: `${z.icon} ${z.floorCode} ${z.shortName}`,
    pos: z.camPos,
    target: z.camTarget,
    floor: z.floor
  }))
];

/** Glowing product-flow arcs: each stage room → next stage room (last one → Loading Bay). */
export const WORKFLOW_LINKS = STAGES.filter((s) => !s.auto).map((s, i, arr) => {
  const room = ROOM_BY_ID[s.roomId];
  const [cx, cz] = roomCenter(room);
  const next = arr[i + 1];
  let to;
  let toFloor;
  if (next) {
    const nr = ROOM_BY_ID[next.roomId];
    const [nx, nz] = roomCenter(nr);
    to = [nx, floorY(nr.floor) + 2.2, nz];
    toFloor = nr.floor;
  } else {
    to = [24.5, 1.8, 5];
    toFloor = 0;
  }
  return {
    from: [cx, floorY(room.floor) + 2.2, cz],
    to,
    fromFloor: room.floor,
    toFloor,
    color: i % 2 === 0 ? 'cyan' : 'orange'
  };
});
