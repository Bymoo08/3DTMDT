/**
 * Employee Attendance (Chấm công 12 nhân sự) & Monthly Report Data Store (v14)
 * Maps 1-to-1 with 2 Executive Leaders + 10 AI Agents/Specialists.
 */

const ATT_STORAGE_KEY = 'tmdt3d_attendance_v14';

export const MONTHLY_PERIODS = [
  {
    id: '2026-12',
    label: 'Tháng 12/2026 (Tháng hiện tại)',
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
  },
  {
    id: '2026-11',
    label: 'Tháng 11/2026',
    shortLabel: 'T11/2026',
    standardDays: 26,
    baseGmvBillion: 71.48,
    gmvGrowth: '+14,2%',
    baseOrders: 356420,
    successRate: '98,4%',
    baseSeaBoxes: 12100,
    baseAirBoxes: 8200,
    baseHubBoxes: 24100,
    baseExportUsd: 124800
  },
  {
    id: '2026-10',
    label: 'Tháng 10/2026',
    shortLabel: 'T10/2026',
    standardDays: 27,
    baseGmvBillion: 62.59,
    gmvGrowth: '+11,8%',
    baseOrders: 310900,
    successRate: '98,1%',
    baseSeaBoxes: 10400,
    baseAirBoxes: 7100,
    baseHubBoxes: 21300,
    baseExportUsd: 108200
  }
];

const INITIAL_EMPLOYEES = [
  {
    empCode: 'NV-001',
    fullName: 'Nguyễn Đức Kiên',
    role: 'Giám đốc Điều hành (CEO)',
    dept: 'T3-01 • Ban Giám đốc',
    entityType: 'leader',
    entityId: 'leader-kien',
    shift: 'Hành chính',
    checkIn: '07:45',
    checkOut: 'Đang trực',
    status: 'on-time',
    workDays: 26.0,
    otHours: 18.5,
    kpi: 100
  },
  {
    empCode: 'NV-002',
    fullName: 'Phan Bá Định',
    role: 'Phó Giám đốc Vận hành (COO)',
    dept: 'T3-01 • Ban Giám đốc',
    entityType: 'leader',
    entityId: 'leader-dinh',
    shift: 'Hành chính',
    checkIn: '07:48',
    checkOut: 'Đang trực',
    status: 'on-time',
    workDays: 26.0,
    otHours: 20.0,
    kpi: 100
  },
  {
    empCode: 'NV-101',
    fullName: 'Lê Minh Tuấn',
    role: 'Chuyên viên Sàn TMĐT (Agent #1)',
    dept: 'T2-03 • Vận hành Sàn',
    entityType: 'agent',
    entityId: 'agent-1',
    shift: 'Ca Sáng - Chiều',
    checkIn: '07:52',
    checkOut: 'Đang làm',
    status: 'on-time',
    workDays: 26.0,
    otHours: 14.0,
    kpi: 98
  },
  {
    empCode: 'NV-102',
    fullName: 'Trần Thu Hà',
    role: 'Thư ký Hồ sơ Duyệt (Agent #2)',
    dept: 'T3-01 • Văn phòng GĐ',
    entityType: 'agent',
    entityId: 'agent-2',
    shift: 'Hành chính',
    checkIn: '07:54',
    checkOut: 'Đang làm',
    status: 'on-time',
    workDays: 25.5,
    otHours: 9.5,
    kpi: 97
  },
  {
    empCode: 'NV-103',
    fullName: 'Phạm Quốc Bảo',
    role: 'Điều phối Kế hoạch (Agent #3)',
    dept: 'T3-03 • Phòng Họp & KH',
    entityType: 'agent',
    entityId: 'agent-3',
    shift: 'Hành chính',
    checkIn: '07:56',
    checkOut: 'Đang làm',
    status: 'on-time',
    workDays: 26.0,
    otHours: 12.0,
    kpi: 98
  },
  {
    empCode: 'NV-104',
    fullName: 'Đặng Hoàng Nam',
    role: 'Chuyên gia R&D Thị trường (Agent #4)',
    dept: 'T3-02 • R&D Thị trường',
    entityType: 'agent',
    entityId: 'agent-4',
    shift: 'Hành chính',
    checkIn: '07:50',
    checkOut: 'Đang làm',
    status: 'on-time',
    workDays: 26.0,
    otHours: 15.5,
    kpi: 99
  },
  {
    empCode: 'NV-105',
    fullName: 'Vũ Ngọc Mai',
    role: 'Host Livestream & Content (Agent #5)',
    dept: 'T2-01 • Studio Live',
    entityType: 'agent',
    entityId: 'agent-5',
    shift: 'Ca Mega Live',
    checkIn: '07:58',
    checkOut: 'Tăng ca Live',
    status: 'overtime',
    workDays: 26.0,
    otHours: 24.0,
    kpi: 99
  },
  {
    empCode: 'NV-106',
    fullName: 'Hoàng Gia Huy',
    role: 'Trưởng nhóm Growth Ads (Agent #6)',
    dept: 'T2-05 • Marketing & Ads',
    entityType: 'agent',
    entityId: 'agent-6',
    shift: 'Hành chính',
    checkIn: '08:04',
    checkOut: 'Đang làm',
    status: 'late',
    workDays: 25.0,
    otHours: 11.0,
    kpi: 94
  },
  {
    empCode: 'NV-107',
    fullName: 'Ngô Thanh Tâm',
    role: 'Trưởng ca CSKH Đa kênh (Agent #7)',
    dept: 'T2-02 • CSKH VIP',
    entityType: 'agent',
    entityId: 'agent-7',
    shift: 'Ca Sáng - Chiều',
    checkIn: '07:51',
    checkOut: 'Đang làm',
    status: 'on-time',
    workDays: 26.0,
    otHours: 13.5,
    kpi: 98
  },
  {
    empCode: 'NV-108',
    fullName: 'Bùi Đức Thịnh',
    role: 'Kỹ sư QC & Vận đơn (Agent #8)',
    dept: 'T1-03 • Kiểm định QC',
    entityType: 'agent',
    entityId: 'agent-8',
    shift: 'Ca Kho Vận',
    checkIn: '07:47',
    checkOut: 'Tăng ca Xuất',
    status: 'overtime',
    workDays: 26.0,
    otHours: 21.0,
    kpi: 99
  },
  {
    empCode: 'NV-109',
    fullName: 'Đỗ Quang Vinh',
    role: 'Tổ trưởng Kho & Đóng gói (Agent #9)',
    dept: 'T1-02 • Kho Thông minh',
    entityType: 'agent',
    entityId: 'agent-9',
    shift: 'Ca Kho Vận',
    checkIn: '07:46',
    checkOut: 'Đang làm',
    status: 'on-time',
    workDays: 26.0,
    otHours: 19.5,
    kpi: 99
  },
  {
    empCode: 'NV-110',
    fullName: 'Lý Khánh Linh',
    role: 'Chánh Văn phòng Điều phối (Agent #10)',
    dept: 'T3-01 • Điều phối Tổng',
    entityType: 'agent',
    entityId: 'agent-10',
    shift: 'Hành chính',
    checkIn: '07:49',
    checkOut: 'Đang làm',
    status: 'on-time',
    workDays: 26.0,
    otHours: 16.0,
    kpi: 100
  }
];

export function statusMeta(status) {
  switch (status) {
    case 'overtime':
      return { label: '🟣 Tăng ca', short: 'Tăng ca', cls: 'ot' };
    case 'late':
      return { label: '🟡 Muộn 4p', short: 'Đi muộn', cls: 'late' };
    default:
      return { label: '🟢 Đúng giờ', short: 'Đúng giờ', cls: 'ontime' };
  }
}

export function createAttendanceStore() {
  let employees = INITIAL_EMPLOYEES.map((e) => ({ ...e }));
  try {
    const saved = JSON.parse(localStorage.getItem(ATT_STORAGE_KEY) || 'null');
    if (Array.isArray(saved) && saved.length === INITIAL_EMPLOYEES.length) {
      employees = INITIAL_EMPLOYEES.map((base, idx) => ({ ...base, ...saved[idx], empCode: base.empCode }));
    }
  } catch {
    // Use defaults
  }

  const listeners = new Set();
  function saveAndNotify() {
    try {
      localStorage.setItem(ATT_STORAGE_KEY, JSON.stringify(employees));
    } catch {
      // Ignore quota
    }
    listeners.forEach((fn) => fn(employees));
  }

  function nowHHMM() {
    return new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
  }

  return {
    periods: MONTHLY_PERIODS,
    getEmployees: () => employees,
    onChange(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    getSummary(standardDays = 26) {
      const total = employees.length;
      const onTime = employees.filter((e) => e.status === 'on-time' || e.status === 'overtime').length;
      const late = employees.filter((e) => e.status === 'late').length;
      const overtime = employees.filter((e) => e.status === 'overtime').length;
      const totalWorkDays = employees.reduce((s, e) => s + Number(e.workDays || 0), 0);
      const maxWorkDays = total * standardDays;
      const totalOt = employees.reduce((s, e) => s + Number(e.otHours || 0), 0);
      const avgKpi = (employees.reduce((s, e) => s + Number(e.kpi || 0), 0) / total).toFixed(1);
      const attendanceRate = ((totalWorkDays / maxWorkDays) * 100).toFixed(1);
      return {
        total,
        onTime,
        late,
        overtime,
        totalWorkDays,
        maxWorkDays,
        totalOt,
        avgKpi,
        attendanceRate
      };
    },
    checkInEmployee(empCode) {
      const emp = employees.find((e) => e.empCode === empCode);
      if (!emp) return null;
      const order = ['on-time', 'overtime', 'late'];
      const nextStatus = order[(order.indexOf(emp.status) + 1) % order.length];
      emp.status = nextStatus;
      if (nextStatus === 'on-time') {
        emp.checkIn = '07:55';
        emp.workDays = 26.0;
        emp.checkOut = 'Đang làm';
      } else if (nextStatus === 'overtime') {
        emp.otHours = Number((emp.otHours + 1.5).toFixed(1));
        emp.checkOut = 'Tăng ca';
      } else {
        emp.checkIn = '08:05';
        emp.workDays = 25.5;
      }
      saveAndNotify();
      return emp;
    },
    checkInAllNow() {
      const t = nowHHMM();
      employees.forEach((e) => {
        if (e.status === 'late') {
          e.status = 'on-time';
          e.workDays = 26.0;
        }
        e.lastScan = t;
        e.checkOut = e.status === 'overtime' ? `Tăng ca (${t})` : `Đã xác thực ${t}`;
      });
      saveAndNotify();
      return t;
    }
  };
}
