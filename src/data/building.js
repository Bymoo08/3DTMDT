/**
 * KIÊN ĐỊNH E-COMMERCE TOWER (v9) — single source of truth for the 3-floor building:
 * floors, 13 functional rooms (each with its own interactive roomAction & 10 walkable spots),
 * solid walls/doors, high-speed multi-passenger twin elevators, and ThermoKĐ 500ml pipeline.
 */

export const FLOOR_H = 5.5;
export const WALL_H = 3.0;
export const INT_H = 2.6;
export const LOW_H = 1.0;
export const BUILDING = { minX: -20, maxX: 20, minZ: -12, maxZ: 12 };
export const floorY = (f) => f * FLOOR_H;

export const FLOORS = [
  { index: 0, code: 'T1', name: 'Tầng 1 — Sảnh Showroom, Kho vận & QC', short: 'Tầng 1', color: '#f59e0b' },
  { index: 1, code: 'T2', name: 'Tầng 2 — Kinh doanh, Truyền thông & CSKH', short: 'Tầng 2', color: '#38bdf8' },
  { index: 2, code: 'T3', name: 'Tầng 3 — Ban Giám đốc, R&D & Thiết kế', short: 'Tầng 3', color: '#a855f7' }
];

export const PRODUCT = {
  name: 'Bình giữ nhiệt thông minh ThermoKĐ 500ml',
  short: 'ThermoKĐ 500ml',
  sku: 'TKĐ-500-SMART',
  price: 289000,
  batchSize: 24,
  spawnInterval: 13,
  maxWip: 10,
  features: ['Nắp LED cảm ứng hiển thị nhiệt độ', 'Giữ nóng / lạnh 24 giờ', 'Lõi thép không gỉ 316 chuẩn y tế', 'Hộp quà từ tính in logo vàng kim'],
  colors: ['#0ea5e9', '#f97316', '#10b981', '#e11d48', '#a855f7', '#f8fafc']
};

export const ELEVATOR = {
  core: { x1: -2.6, z1: -12, x2: 2.6, z2: -8.4 },
  cabins: [
    { id: 'A', x: -1.3 },
    { id: 'B', x: 1.3 }
  ],
  cabinZ: -10.2,
  cabinW: 2.0,
  cabinD: 2.8,
  cabinH: 2.7,
  doorZ: -8.4,
  frontZ: -7.5,
  waitZ: -6.2,
  speed: 2.2
};

/** Production pipeline of the concrete output product (one "Lô" = 24 hộp ThermoKĐ). */
export const STAGES = [
  { id: 'research', icon: '🔬', name: 'Nghiên cứu nhu cầu & Định giá', roomId: 'r-rnd', work: 7, color: '#a855f7' },
  { id: 'design', icon: '🎨', name: 'Thiết kế bao bì & In mẫu 3D', roomId: 'r-design', work: 7, color: '#ec4899' },
  { id: 'approve', icon: '✅', name: 'Ban Giám đốc phê duyệt', roomId: 'r-exec', work: 5, color: '#facc15' },
  { id: 'content', icon: '🎬', name: 'Quay Livestream & Video', roomId: 'r-studio', work: 7, color: '#fb923c' },
  { id: 'ads', icon: '📣', name: 'Chạy quảng cáo đa kênh', roomId: 'r-marketing', work: 6, color: '#f472b6' },
  { id: 'listing', icon: '🛒', name: 'Lên sàn & Chốt đơn', roomId: 'r-ops', work: 6, color: '#38bdf8' },
  { id: 'cskh', icon: '🎧', name: 'Xác nhận đơn & CSKH', roomId: 'r-cskh', work: 6, color: '#34d399' },
  { id: 'packing', icon: '📦', name: 'Đóng gói hộp quà', roomId: 'r-warehouse', work: 7, color: '#f59e0b' },
  { id: 'qc', icon: '🔍', name: 'Kiểm định QC & Dán vận đơn', roomId: 'r-qc', work: 5, color: '#22d3ee' },
  { id: 'dispatch', icon: '🚚', name: 'Xuất bến Loading Bay', roomId: null, work: 0, auto: true, color: '#10b981' }
];

export const ROOMS = [
  // ================= TẦNG 1 =================
  {
    id: 'r-lobby',
    floor: 0,
    code: 'T1-01',
    icon: '🛎️',
    name: 'Sảnh Lễ tân & Showroom ThermoKĐ',
    shortName: 'Sảnh & Showroom',
    color: '#f59e0b',
    rect: [-20, -1.4, 1, 12],
    floorStyle: 'tile',
    stage: null,
    service: 'showroom',
    description:
      'Sảnh đón khách VIP với cổng kính, quầy lễ tân đá cẩm thạch, bục trưng bày xoay 360° sản phẩm ThermoKĐ 500ml và khu tiếp khách.',
    highlights: ['Bục trưng bày xoay 360° ThermoKĐ 500ml phát sáng', 'Quầy lễ tân đá cẩm thạch & màn hình chào mừng', 'Khu sofa tiếp đón đoàn đối tác & khách VIP'],
    workSpots: [
      [-9.0, 2.5], [-6.1, 5.2], [-9.0, 7.9], [-11.9, 5.2], [-6.8, 3.2],
      [-6.8, 7.2], [-11.2, 3.2], [-11.2, 7.2], [-14.2, 5.0], [-4.5, 5.2]
    ],
    roomAction: {
      id: 'showcase',
      label: '🛎️ Mở Sự kiện Ra mắt & Đón VIP',
      shortLabel: '🛎️ Ra mắt VIP',
      desc: 'Tập hợp đội ngũ giới thiệu sản phẩm quanh bục xoay 360° ThermoKĐ 500ml, bật đèn sân khấu Showroom và phát sinh đơn đặt hàng VIP.',
      agents: ['agent-7', 'agent-5', 'agent-10', 'agent-2', 'agent-6'],
      duration: 13,
      lookAt: [-9.0, 5.2],
      pose: 'cheer',
      speech: '🌟 Chào mừng quý đối tác trải nghiệm ThermoKĐ 500ml!',
      toast: '🛎️ Sảnh Showroom bật chế độ Sự kiện Ra mắt VIP — Đội ngũ đang đón khách!',
      voiceId: 'vi-VN-HoaiMyNeural',
      voiceText: 'Sảnh Lễ tân và Showroom tầng 1 hân hạnh chào đón đoàn khách VIP đến tham quan bục trưng bày xoay 360 độ bình giữ nhiệt thông minh ThermoKĐ.'
    }
  },
  {
    id: 'r-warehouse',
    floor: 0,
    code: 'T1-02',
    icon: '📦',
    name: 'Kho Thông minh & Đóng gói',
    shortName: 'Kho & Đóng gói',
    color: '#f97316',
    rect: [1, -1.4, 20, 12],
    floorStyle: 'concrete',
    stage: 'packing',
    service: null,
    description:
      'Kệ hàng thông minh 3 tầng, bàn đóng gói hộp quà ThermoKĐ, cánh tay robot công nghiệp và băng chuyền xuyên tường ra Loading Bay.',
    highlights: ['Công đoạn 📦 Đóng gói hộp quà từ tính', 'Cánh tay robot công nghiệp gắp kiện tự động', 'Băng chuyền xuyên tường ra thẳng Loading Bay'],
    workSpots: [
      [8.6, 4.7], [8.6, 9.1], [10.6, 3.2], [10.6, 7.6], [6.4, 5.4],
      [12.2, 2.4], [12.2, 8.0], [6.2, 10.2], [14.5, 2.6], [14.5, 8.0]
    ],
    trayPos: [17.5, 10.6],
    roomAction: {
      id: 'turbo-pack',
      label: '📦 Đóng gói & Băng chuyền Turbo',
      shortLabel: '📦 Kho Turbo',
      desc: 'Tăng tốc cánh tay robot & băng chuyền gấp đôi, huy động đội Kho vận đóng gói tức thì các lô ThermoKĐ đang chờ.',
      agents: ['agent-9', 'agent-8', 'agent-1', 'agent-10'],
      duration: 13,
      lookAt: [13.5, 5.0],
      pose: 'work',
      boostStage: 'packing',
      speech: '📦 Bật băng chuyền Turbo — đóng gói thần tốc!',
      toast: '📦 Kho Thông minh bật chế độ Băng chuyền & Robot Turbo!',
      voiceId: 'vi-VN-NamMinhNeural',
      voiceText: 'Kho Thông minh tầng 1 bật chế độ đóng gói Turbo! Cánh tay robot và băng chuyền xuyên tường đang vận hành tối đa công suất đưa hàng ra Loading Bay.'
    }
  },
  {
    id: 'r-qc',
    floor: 0,
    code: 'T1-03',
    icon: '🔍',
    name: 'Phòng Kiểm định QC & Dán vận đơn',
    shortName: 'QC & Vận đơn',
    color: '#22d3ee',
    rect: [-20, -12, -2.6, -4],
    floorStyle: 'epoxy',
    stage: 'qc',
    service: null,
    description: 'Bàn kiểm định áp suất giữ nhiệt, cổng quét Laser 360° và máy in mã vận đơn tự động trước khi xuất bến.',
    highlights: ['Công đoạn 🔍 Kiểm định QC & Dán vận đơn', 'Cổng quét Laser 360° kiểm tra nắp LED', 'Máy in vận đơn chống hoàn tự động'],
    workSpots: [
      [-15.0, -7.6], [-8.5, -7.6], [-11.8, -7.6], [-17.2, -7.4], [-5.8, -7.4],
      [-15.0, -5.8], [-11.8, -5.8], [-8.5, -5.8], [-6.0, -5.8], [-17.2, -5.8]
    ],
    trayPos: [-18.6, -5.2],
    roomAction: {
      id: 'laser-qc',
      label: '🔍 Quét Laser QC 100% & Xuất Bến',
      shortLabel: '🔍 Quét QC',
      desc: 'Kích hoạt cổng Laser QC công suất tối đa, kiểm định sạch các lô chờ và chuyển thẳng ra xe tải Loading Bay.',
      agents: ['agent-8', 'agent-9', 'agent-7'],
      duration: 12,
      lookAt: [-15.0, -9.4],
      pose: 'work',
      boostStage: 'qc',
      speech: '🔍 Quét Laser QC đạt chuẩn 100% — Dán vận đơn xuất bến!',
      toast: '🔍 Phòng QC bật Cổng Quét Laser 100% & Xuất vận đơn!',
      voiceId: 'vi-VN-NamMinhNeural',
      voiceText: 'Phòng Kiểm định QC tầng 1 bật cổng quét Laser 100%, kiểm tra cảm biến nhiệt độ nắp LED và in mã vận đơn xuất bến.'
    }
  },
  {
    id: 'r-data',
    floor: 0,
    code: 'T1-04',
    icon: '🖥️',
    name: 'Trung tâm Dữ liệu & An ninh',
    shortName: 'Data Center',
    color: '#60a5fa',
    rect: [2.6, -12, 20, -4],
    floorStyle: 'epoxy',
    stage: null,
    service: 'data',
    description: 'Dãy 5 tủ Server Rack làm mát bằng chất lỏng, bàn điều khiển SOC và tường màn hình radar giám sát toàn tòa nhà.',
    highlights: ['Đồng bộ AI Cloud & tối ưu thuật toán 10 NPC', '5 tủ Server LED nhấp nháy theo tải thực tế', 'Tường màn hình Radar an ninh & chống gian lận'],
    workSpots: [
      [6.2, -8.4], [8.6, -8.4], [13.6, -8.4], [16.2, -8.4], [11.0, -5.8],
      [7.5, -5.8], [14.5, -5.8], [5.0, -6.2], [17.6, -6.2], [18.0, -8.2]
    ],
    roomAction: {
      id: 'cloud-sync',
      label: '🖥️ Đồng bộ AI Cloud & Tăng Tốc Hệ Thống',
      shortLabel: '🖥️ Sync AI',
      desc: 'Tập hợp kỹ sư dữ liệu tại Data Center, đồng bộ AI Cloud giúp tăng năng lượng và hiệu suất xử lý toàn tòa nhà.',
      agents: ['agent-10', 'agent-1', 'agent-4'],
      duration: 12,
      lookAt: [10.9, -10.5],
      pose: 'work',
      speech: '🖥️ Đang đồng bộ AI Cloud — Tối ưu hiệu suất 10/10 Agents!',
      toast: '🖥️ Data Center đang đồng bộ AI Cloud & quét bảo mật toàn hệ thống!',
      voiceId: 'vi-VN-NamMinhNeural',
      voiceText: 'Trung tâm Dữ liệu và An ninh tầng 1 bắt đầu đồng bộ hệ thống máy chủ AI Cloud, quét bảo mật toàn tòa nhà và tối ưu tốc độ điều phối.'
    }
  },

  // ================= TẦNG 2 =================
  {
    id: 'r-studio',
    floor: 1,
    code: 'T2-01',
    icon: '🎬',
    name: 'Studio Livestream & Sản xuất Video',
    shortName: 'Studio Livestream',
    color: '#fb923c',
    rect: [-20, -12, -2.6, -4],
    floorStyle: 'dark',
    stage: 'content',
    service: null,
    description: 'Phòng thu cách âm với màn hình LED nền, đèn Ring Light đôi, máy quay Cinema 4K trên tripod và bàn dựng hậu kỳ.',
    highlights: ['Công đoạn 🎬 Quay Livestream & Video 4K', 'Đèn Ring Light đôi & Máy quay Cinema chuyên nghiệp', 'Bàn dựng phim cắt clip TikTok/Reels tự động'],
    workSpots: [
      [-12.5, -7.2], [-6.2, -7.4], [-9.4, -7.4], [-15.6, -7.4], [-15.6, -5.6],
      [-12.5, -5.6], [-9.4, -5.6], [-6.2, -5.6], [-4.4, -6.8], [-17.4, -7.0]
    ],
    trayPos: [-18.6, -5.2],
    roomAction: {
      id: 'mega-live',
      label: '🎬 Bật Phiên Mega Livestream Flash Sale',
      shortLabel: '🎬 Mega Live',
      desc: 'Bật toàn bộ đèn trường quay Studio, triệu tập ekip lên sóng Mega Livestream chốt đơn ThermoKĐ bùng nổ.',
      agents: ['agent-5', 'agent-6', 'agent-3', 'agent-7'],
      duration: 14,
      lookAt: [-12.5, -9.8],
      pose: 'cheer',
      boostStage: 'content',
      spawnBatch: 1,
      speech: '🎬 Lên sóng MEGA LIVESTREAM! Chốt đơn ThermoKĐ 500ml!',
      toast: '🎬 Studio T2 đã lên sóng MEGA LIVESTREAM FLASH SALE!',
      voiceId: 'vi-VN-HoaiMyNeural',
      voiceText: 'Studio tầng 2 chính thức lên sóng phiên Mega Livestream Flash Sale! Toàn bộ đèn trường quay đã bật sáng, sẵn sàng bùng nổ đơn hàng ThermoKĐ 500ml!'
    }
  },
  {
    id: 'r-ops',
    floor: 1,
    code: 'T2-02',
    icon: '🛒',
    name: 'Trung tâm Vận hành Sàn TMĐT',
    shortName: 'Vận hành Sàn',
    color: '#38bdf8',
    rect: [2.6, -12, 20, -4],
    floorStyle: 'carpet-blue',
    stage: 'listing',
    service: null,
    description: 'Tường màn hình điều hành Shopee Mall • TikTok Shop • Lazada Flagship và dàn máy trạm đồng bộ đơn đa sàn.',
    highlights: ['Công đoạn 🛒 Lên sàn & Chốt đơn đa kênh', 'Tường Dashboard 3 sàn TMĐT trực tuyến', 'Đồng bộ tồn kho & voucher tự động'],
    workSpots: [
      [6.0, -6.4], [11.5, -6.4], [16.5, -6.4], [8.8, -6.8], [14.0, -6.8],
      [4.4, -5.8], [7.8, -5.4], [11.5, -5.2], [15.0, -5.4], [18.2, -6.4]
    ],
    trayPos: [18.8, -5.2],
    roomAction: {
      id: 'flash-sync',
      label: '🛒 Tung Deal Flash Sale Đồng Bộ 3 Sàn',
      shortLabel: '🛒 Push 3 Sàn',
      desc: 'Tập hợp đội Vận hành Sàn đẩy toàn bộ lô ThermoKĐ lên Top Flash Sale Shopee, TikTok Shop & Lazada.',
      agents: ['agent-1', 'agent-6', 'agent-7', 'agent-9'],
      duration: 13,
      lookAt: [11.3, -11.0],
      pose: 'work',
      boostStage: 'listing',
      speech: '🛒 Đồng bộ Flash Sale 3 sàn Shopee • TikTok • Lazada thành công!',
      toast: '🛒 Trung tâm Vận hành Sàn đang tung Deal Flash Sale trên cả 3 sàn!',
      voiceId: 'vi-VN-NamMinhNeural',
      voiceText: 'Trung tâm Vận hành Sàn tầng 2 kích hoạt đồng bộ Flash Sale trên cả ba sàn Shopee Mall, TikTok Shop và Lazada, đẩy toàn bộ đơn hàng chờ chốt.'
    }
  },
  {
    id: 'r-cskh',
    floor: 1,
    code: 'T2-03',
    icon: '🎧',
    name: 'Trung tâm Chăm sóc Khách hàng 24/7',
    shortName: 'CSKH 24/7',
    color: '#34d399',
    rect: [-20, -1.4, -6.5, 12],
    floorStyle: 'carpet-green',
    stage: 'cskh',
    service: null,
    description: 'Cụm bàn tổng đài viên cách âm, màn hình SLA trực tuyến — gọi xác nhận từng đơn ThermoKĐ giữ tỷ lệ giao 98,4%.',
    highlights: ['Công đoạn 🎧 Xác nhận đơn & CSKH 24/7', 'Bảng SLA tốc độ phản hồi dưới 15 giây', 'Quy trình chống bom hàng & chăm sóc hậu mãi'],
    workSpots: [
      [-16.4, 5.3], [-11.2, 5.3], [-16.4, 9.9], [-11.2, 9.9], [-13.8, 6.2],
      [-13.8, 2.0], [-8.8, 3.6], [-8.8, 6.8], [-8.8, 9.8], [-13.8, 10.6]
    ],
    trayPos: [-8, 10.8],
    roomAction: {
      id: 'vip-care',
      label: '🎧 Chiến dịch Gọi Xác Nhận & Chống Hoàn',
      shortLabel: '🎧 CSKH VIP',
      desc: 'Huy động tổng đài AI gọi xác nhận 100% đơn hàng chờ, xử lý khiếu nại tức thì và chuyển đơn xuống Kho đóng gói.',
      agents: ['agent-7', 'agent-1', 'agent-8'],
      duration: 12,
      lookAt: [-13.8, 6.0],
      pose: 'work',
      boostStage: 'cskh',
      speech: '🎧 Đang gọi xác nhận đơn VIP — Tỷ lệ giao thành công 99%!',
      toast: '🎧 Trung tâm CSKH 24/7 kích hoạt chiến dịch Chăm sóc VIP & Chống hoàn!',
      voiceId: 'vi-VN-HoaiMyNeural',
      voiceText: 'Trung tâm Chăm sóc Khách hàng 24/7 bắt đầu chiến dịch gọi xác nhận đơn hàng VIP, giữ vững tỷ lệ giao thành công trên 99%.'
    }
  },
  {
    id: 'r-pantry',
    floor: 1,
    code: 'T2-04',
    icon: '☕',
    name: 'Pantry & Lounge Thư giãn',
    shortName: 'Pantry & Lounge',
    color: '#a3e635',
    rect: [-6.5, -1.4, 6.5, 12],
    floorStyle: 'oak',
    stage: null,
    service: 'rest',
    description: 'Quầy Barista gỗ sồi, máy pha Espresso Ý, tủ nước giải khát phát sáng, bàn tròn café và ghế sofa êm ái.',
    highlights: ['Tiệc trà & nạp 100% Pin cho toàn bộ AI Agents', 'Quầy Barista phục vụ Espresso & bánh ngọt', 'Khu Sofa Lounge & tiểu cảnh cây xanh thư giãn'],
    workSpots: [
      [-1.6, 3.0], [0.4, 3.0], [2.4, 3.0], [-3.6, 4.5], [3.6, 4.5],
      [-1.8, 6.2], [1.8, 6.2], [-3.2, 8.4], [0.0, 8.8], [3.2, 8.4]
    ],
    roomAction: {
      id: 'tea-break',
      label: '☕ Mở Tiệc Trà & Nạp 100% Pin Toàn Đội',
      shortLabel: '☕ Tiệc Trà',
      desc: 'Mời toàn bộ 10 AI Agents về Pantry & Lounge Tầng 2 thưởng thức cà phê, giao lưu và nạp đầy 100% năng lượng.',
      agents: 'all',
      duration: 13,
      lookAt: [0.4, 1.4],
      pose: 'coffee',
      rechargeAll: true,
      speech: '☕ Tuyệt quá! Cùng uống Espresso nạp 100% năng lượng nào!',
      toast: '☕ Đã mở Tiệc Trà tại Pantry T2 — Cả 10 AI Agents đang về nạp 100% Pin!',
      voiceId: 'vi-VN-HoaiMyNeural',
      voiceText: 'Pantry và Lounge tầng 2 xin mời toàn bộ đội ngũ AI Agent tạm nghỉ tay, thưởng thức cà phê Espresso và nạp đầy 100% năng lượng.'
    }
  },
  {
    id: 'r-marketing',
    floor: 1,
    code: 'T2-05',
    icon: '📣',
    name: 'Phòng Marketing & Quảng cáo',
    shortName: 'Marketing & Ads',
    color: '#f472b6',
    rect: [6.5, -1.4, 20, 12],
    floorStyle: 'carpet-gray',
    stage: 'ads',
    service: null,
    description: 'Màn hình ROAS đa kênh, bảng kế hoạch KOC/Affiliate và cụm máy trạm tối ưu chiến dịch quảng cáo ThermoKĐ.',
    highlights: ['Công đoạn 📣 Chạy quảng cáo đa kênh ROAS 4.8x+', 'Bảng điều phối mạng lưới 50+ KOC/Affiliate', 'Tối ưu ngân sách Ads tự động theo thời gian thực'],
    workSpots: [
      [13.5, 5.6], [13.5, 10.1], [10.0, 3.8], [10.0, 6.8], [10.0, 9.6],
      [16.8, 3.8], [16.8, 6.8], [16.8, 9.6], [13.5, 1.6], [8.5, 5.4]
    ],
    trayPos: [18.8, 0.4],
    roomAction: {
      id: 'viral-ads',
      label: '📣 Bùng nổ Chiến dịch Ads Viral Đa Kênh',
      shortLabel: '📣 Push Ads',
      desc: 'Tập hợp đội Growth & Content đẩy chiến dịch Viral ROAS 6.2x, đẩy nhanh lô quảng cáo và hút đơn đặt mới.',
      agents: ['agent-6', 'agent-5', 'agent-3', 'agent-1'],
      duration: 13,
      lookAt: [19.2, 5.2],
      pose: 'cheer',
      boostStage: 'ads',
      spawnBatch: 1,
      speech: '📣 Chiến dịch Viral ThermoKĐ đạt ROAS 6.2x — Đơn nổ liên tục!',
      toast: '📣 Phòng Marketing vừa kích hoạt Chiến dịch Ads Viral Đa Kênh!',
      voiceId: 'vi-VN-NamMinhNeural',
      voiceText: 'Phòng Marketing tầng 2 kích hoạt chiến dịch quảng cáo Viral đa kênh, kết nối mạng lưới KOC tối ưu hiệu suất doanh thu vượt chỉ tiêu.'
    }
  },

  // ================= TẦNG 3 =================
  {
    id: 'r-exec',
    floor: 2,
    code: 'T3-01',
    icon: '👔',
    name: 'Phòng Giám đốc & Trung tâm Chỉ huy',
    shortName: 'Phòng Giám đốc',
    color: '#facc15',
    rect: [-20, -12, -2.6, -4],
    floorStyle: 'oak',
    stage: 'approve',
    service: 'report',
    description:
      'GĐ Nguyễn Đức Kiên & PGĐ Phan Bá Định điều hành trước màn hình LED cong chỉ huy — phê duyệt lô hàng và phát lệnh tác chiến.',
    highlights: ['Công đoạn ✅ Ban Giám đốc phê duyệt nhanh', 'Màn hình LED cong chỉ huy GMV & Heatmap đơn hàng', 'GĐ Nguyễn Đức Kiên & PGĐ Phan Bá Định trực tiếp chỉ đạo'],
    workSpots: [
      [-14.2, -7.0], [-12.4, -7.0], [-10.6, -7.0], [-8.8, -7.0], [-6.8, -7.0],
      [-15.2, -5.6], [-13.0, -5.6], [-10.8, -5.6], [-8.6, -5.6], [-6.2, -5.6]
    ],
    trayPos: [-18.6, -5.2],
    roomAction: {
      id: 'exec-approve',
      label: '✅ Báo cáo Ban GĐ & Phê Duyệt Tức Thì',
      shortLabel: '✅ Duyệt nhanh',
      desc: 'Triệu tập các trưởng bộ phận lên báo cáo trước GĐ Nguyễn Đức Kiên & PGĐ Phan Bá Định, duyệt ngay các lô đang chờ.',
      agents: ['agent-10', 'agent-2', 'agent-3', 'agent-6', 'agent-9'],
      duration: 13,
      lookAt: [-11.5, -10.2],
      pose: 'meeting',
      boostStage: 'approve',
      speech: '👔 Báo cáo Ban Giám đốc: Hồ sơ lô ThermoKĐ đã sẵn sàng phê duyệt!',
      toast: '✅ Ban Giám đốc triệu tập báo cáo nhanh & phê duyệt toàn bộ hồ sơ chờ!',
      voiceId: 'vi-VN-NamMinhNeural',
      voiceText: 'Phòng Giám đốc tầng 3 phát lệnh: Triệu tập các trưởng bộ phận báo cáo KPI trực tiếp và phê duyệt tức thì toàn bộ lô hàng ThermoKĐ đang chờ.'
    }
  },
  {
    id: 'r-rnd',
    floor: 2,
    code: 'T3-02',
    icon: '🔬',
    name: 'Phòng R&D & Phân tích Thị trường',
    shortName: 'R&D Thị trường',
    color: '#a855f7',
    rect: [2.6, -12, 20, -4],
    floorStyle: 'epoxy',
    stage: 'research',
    service: null,
    description: 'Bàn chiếu Hologram 3D phân tích cấu trúc bình giữ nhiệt, tường dữ liệu thị trường & định giá thông minh.',
    highlights: ['Công đoạn 🔬 Nghiên cứu nhu cầu & Định giá', 'Bàn Hologram chiếu mô hình ThermoKĐ 3D đa lớp', 'Quét dữ liệu thị trường tạo lô sản xuất mới'],
    workSpots: [
      [11.3, -5.8], [8.4, -8.4], [14.2, -8.4], [9.2, -6.2], [13.4, -6.2],
      [6.2, -7.2], [16.4, -7.2], [6.2, -9.6], [16.4, -9.6], [11.3, -10.9]
    ],
    trayPos: [18.8, -5.2],
    roomAction: {
      id: 'rnd-scan',
      label: '🔬 Quét Thị Trường & Mở Lô Sản Xuất Mới',
      shortLabel: '🔬 Tạo lô mới',
      desc: 'Kích hoạt bàn Hologram AI quét nhu cầu thị trường, tạo mới ngay 2 lô đơn hàng ThermoKĐ 500ml đưa vào dây chuyền.',
      agents: ['agent-4', 'agent-6', 'agent-2', 'agent-10'],
      duration: 13,
      lookAt: [11.3, -8.4],
      pose: 'work',
      boostStage: 'research',
      spawnBatch: 2,
      speech: '🔬 Phát hiện xu hướng cầu tăng mạnh — Khởi tạo lô ThermoKĐ mới!',
      toast: '🔬 Phòng R&D đã quét thị trường & khởi tạo 2 lô ThermoKĐ 500ml mới!',
      voiceId: 'vi-VN-NamMinhNeural',
      voiceText: 'Phòng nghiên cứu và phát triển tầng 3 kích hoạt bàn Hologram phân tích thị trường, cập nhật định giá và khởi tạo hai lô sản xuất bình giữ nhiệt ThermoKĐ mới.'
    }
  },
  {
    id: 'r-meeting',
    floor: 2,
    code: 'T3-03',
    icon: '🤝',
    name: 'Phòng Họp Chiến lược',
    shortName: 'Phòng Họp',
    color: '#818cf8',
    rect: [-20, -1.4, -4, 12],
    floorStyle: 'carpet-gray',
    stage: null,
    service: 'meeting',
    description: 'Bàn họp gỗ óc chó 10 ghế tiêu chuẩn, màn hình trình chiếu 120 inch và hệ thống âm thanh hội nghị toàn công ty.',
    highlights: ['Ấn "Họp Toàn Công Ty" → cả 10 NPC cùng đi vào họp', 'Bàn họp gỗ óc chó 10 vị trí ngồi đối xứng', 'Màn hình trình chiếu chiến lược sản phẩm trực tiếp'],
    workSpots: [
      [-14.1, 3.5], [-12.7, 3.5], [-11.3, 3.5], [-9.9, 3.5],
      [-14.1, 7.3], [-12.7, 7.3], [-11.3, 7.3], [-9.9, 7.3],
      [-15.8, 5.4], [-8.2, 5.4]
    ],
    roomAction: {
      id: 'all-hands-meeting',
      label: '🤝 Triệu tập Họp Toàn Công Ty (10/10 NPC)',
      shortLabel: '🤝 Họp',
      desc: 'Tất cả 10 AI Agents ở mọi tầng lập tức đi thang máy lên Phòng Họp Chiến lược T3, đứng/ngồi đúng 10 vị trí quanh bàn họp để thảo luận.',
      agents: 'all',
      duration: 16,
      lookAt: [-12.0, 5.4],
      pose: 'meeting',
      rechargeAll: false,
      speech: '🤝 Đang di chuyển vào Phòng Họp Chiến lược T3!',
      toast: '🤝 Đã phát lệnh HỌP TOÀN CÔNG TY — Cả 10 NPC đang đi vào Phòng Họp T3!',
      voiceId: 'vi-VN-HoaiMyNeural',
      voiceText: 'Thông báo từ Phòng Họp Chiến lược tầng 3: Triệu tập toàn bộ 10 AI Agent khẩn trương di chuyển vào phòng họp để bắt đầu phiên họp giao ban toàn công ty.'
    }
  },
  {
    id: 'r-design',
    floor: 2,
    code: 'T3-04',
    icon: '🎨',
    name: 'Lab Thiết kế & In mẫu 3D',
    shortName: 'Lab Thiết kế 3D',
    color: '#ec4899',
    rect: [-4, -1.4, 20, 12],
    floorStyle: 'epoxy',
    stage: 'design',
    service: null,
    description: 'Dàn 3 máy in 3D Laser SLA, bàn thiết kế đồ họa màn hình đôi và tủ trưng bày 6 phiên bản màu ThermoKĐ.',
    highlights: ['Công đoạn 🎨 Thiết kế bao bì & In mẫu 3D', '3 máy in 3D Laser SLA hoạt động liên tục', 'Kệ trưng bày chuẩn màu 6 phiên bản ThermoKĐ'],
    workSpots: [
      [13.6, 2.5], [13.6, 5.5], [13.6, 8.5], [5.2, 8.0], [5.2, 4.2],
      [9.0, 3.2], [9.5, 6.2], [9.5, 9.2], [1.6, 4.5], [1.6, 8.2]
    ],
    trayPos: [-2.2, 10.8],
    roomAction: {
      id: 'print-3d',
      label: '🎨 In Mẫu 3D Laser Turbo (Đủ 6 Màu)',
      shortLabel: '🎨 In 3D',
      desc: 'Kích hoạt tối đa 3 máy in 3D Laser SLA và triệu tập đội Thiết kế hoàn thiện nhanh mẫu bình & hộp quà ThermoKĐ.',
      agents: ['agent-4', 'agent-5', 'agent-10', 'agent-2'],
      duration: 13,
      lookAt: [15.5, 5.5],
      pose: 'work',
      boostStage: 'design',
      speech: '🎨 Bật 3 máy in 3D Laser Turbo — In mẫu ThermoKĐ siêu tốc!',
      toast: '🎨 Lab Thiết kế 3D đã bật chế độ In Mẫu Laser Turbo!',
      voiceId: 'vi-VN-HoaiMyNeural',
      voiceText: 'Lab Thiết kế tầng 3 bật tối đa dàn ba máy in 3D Laser, tiến hành in mẫu bình giữ nhiệt và hộp quà ThermoKĐ đủ sáu phiên bản màu.'
    }
  }
];

export const ROOM_BY_ID = Object.fromEntries(ROOMS.map((r) => [r.id, r]));

export function roomCenter(room) {
  const [x1, z1, x2, z2] = room.rect;
  return [(x1 + x2) / 2, (z1 + z2) / 2];
}

const W = (x1, z1, x2, z2, h = INT_H, type = 'int') => ({ x1, z1, x2, z2, h, type, thickness: type === 'ext' ? 0.3 : 0.2 });

function commonWalls(floor) {
  const walls = [
    W(-20, -12, 20, -12, WALL_H, 'ext'),
    W(-20, -12, -20, 12, WALL_H, 'ext'),
    W(-2.6, -8.4, -2.6, -4, WALL_H),
    W(2.6, -8.4, 2.6, -4, WALL_H),
    W(-20, -4, -11, -4, WALL_H),
    W(-8.5, -4, -2.6, -4, WALL_H),
    W(2.6, -4, 8.5, -4, WALL_H),
    W(11, -4, 20, -4, WALL_H)
  ];
  if (floor === 0) {
    walls.push(W(20, -12, 20, 2.5, LOW_H, 'cut'), W(20, 7.5, 20, 12, LOW_H, 'cut'));
    walls.push(W(-20, 12, -11, 12, LOW_H, 'cut'), W(-7, 12, 20, 12, LOW_H, 'cut'));
  } else {
    walls.push(W(20, -12, 20, 12, LOW_H, 'cut'), W(-20, 12, 20, 12, LOW_H, 'cut'));
  }
  return walls;
}

export const WALLS = [
  [
    ...commonWalls(0),
    W(-20, -1.4, -16, -1.4),
    W(1, -1.4, 8.5, -1.4),
    W(11, -1.4, 20, -1.4),
    W(1, -1.4, 1, 3.5),
    W(1, 6, 1, 12)
  ],
  [
    ...commonWalls(1),
    W(-20, -1.4, -14.5, -1.4),
    W(-12, -1.4, -6.5, -1.4),
    W(6.5, -1.4, 12, -1.4),
    W(14.5, -1.4, 20, -1.4),
    W(-6.5, -1.4, -6.5, 12),
    W(6.5, -1.4, 6.5, 12)
  ],
  [
    ...commonWalls(2),
    W(-20, -1.4, -14, -1.4),
    W(-11.5, -1.4, -4, -1.4),
    W(-4, -1.4, 4, -1.4),
    W(6.5, -1.4, 20, -1.4),
    W(-4, -1.4, -4, 12)
  ]
];

const D = (x1, z1, x2, z2, h = INT_H) => ({ x1, z1, x2, z2, h });
const COMMON_DOORS = [D(-11, -4, -8.5, -4, WALL_H), D(8.5, -4, 11, -4, WALL_H)];

export const DOORS = [
  [...COMMON_DOORS, D(8.5, -1.4, 11, -1.4), D(1, 3.5, 1, 6)],
  [...COMMON_DOORS, D(-14.5, -1.4, -12, -1.4), D(12, -1.4, 14.5, -1.4)],
  [...COMMON_DOORS, D(-14, -1.4, -11.5, -1.4), D(4, -1.4, 6.5, -1.4)]
];
