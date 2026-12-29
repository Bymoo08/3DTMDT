import * as THREE from 'three';

function makeCanvas(w, h) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  return { canvas, ctx: canvas.getContext('2d') };
}

function finalizeTex(canvas, repeatX = 1, repeatY = 1) {
  const tex = new THREE.CanvasTexture(canvas);
  if (repeatX !== 1 || repeatY !== 1) {
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  }
  tex.anisotropy = 8;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = true;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Rich Mahogany / Terracotta-Walnut Vertical & Ceiling Conwood Slats Texture (Akisa Modern Villa!). */
export function createMahoganyWoodSlatTexture() {
  const { canvas, ctx } = makeCanvas(512, 512);
  ctx.fillStyle = '#3a170a';
  ctx.fillRect(0, 0, 512, 512);

  const slats = 18;
  const sw = 512 / slats;
  for (let i = 0; i < slats; i++) {
    const x = i * sw;
    const tone = ((i * 11) % 5 - 2) * 8;
    const g = ctx.createLinearGradient(x, 0, x + sw, 0);
    g.addColorStop(0, `rgb(${132 + tone}, ${54 + Math.round(tone * 0.5)}, ${24 + Math.round(tone * 0.3)})`);
    g.addColorStop(0.5, `rgb(${162 + tone}, ${72 + Math.round(tone * 0.5)}, ${34 + Math.round(tone * 0.3)})`);
    g.addColorStop(1, `rgb(${116 + tone}, ${46 + Math.round(tone * 0.5)}, ${20 + Math.round(tone * 0.3)})`);
    ctx.fillStyle = g;
    ctx.fillRect(x + 2, 0, sw - 4, 512);
  }
  return finalizeTex(canvas, 2, 2);
}

/** Warm Taupe-Grey European Architectural Limestone Cladding Texture (Ground Floor of Reference Photo!). */
export function createWarmLimestoneTexture() {
  const { canvas, ctx } = makeCanvas(512, 512);
  ctx.fillStyle = '#9b9790';
  ctx.fillRect(0, 0, 512, 512);

  const rowH = 64;
  for (let r = 0; r < 8; r++) {
    const y = r * rowH;
    const offset = (r % 2) * 64;
    for (let c = -1; c < 5; c++) {
      const x = c * 128 + offset;
      const v = 148 + ((r * 17 + c * 23 + 30) % 20);
      ctx.fillStyle = `rgb(${v + 4}, ${v + 1}, ${v - 5})`;
      ctx.fillRect(x + 2, y + 2, 124, rowH - 4);
      ctx.strokeStyle = 'rgba(71, 68, 63, 0.36)';
      ctx.lineWidth = 2;
      ctx.strokeRect(x + 1, y + 1, 126, rowH - 2);
    }
  }
  return finalizeTex(canvas, 4, 2);
}

/** Architectural Grass-Jointed Concrete Paver Courtyard Texture (matching foreground of Reference Photo!). */
export function createGrassJointPaverTexture() {
  const { canvas, ctx } = makeCanvas(512, 512);
  ctx.fillStyle = '#3f8a3c';
  ctx.fillRect(0, 0, 512, 512);

  const step = 128;
  for (let y = 0; y < 512; y += step) {
    for (let x = 0; x < 512; x += step) {
      const v = 198 + (((x + y) / step) % 2) * 10;
      ctx.fillStyle = `rgb(${v}, ${v + 2}, ${v + 5})`;
      ctx.fillRect(x + 9, y + 9, step - 18, step - 18);
      ctx.strokeStyle = 'rgba(100, 116, 139, 0.25)';
      ctx.lineWidth = 2;
      ctx.strokeRect(x + 10, y + 10, step - 20, step - 20);
    }
  }
  return finalizeTex(canvas, 8, 5);
}

/** Contemporary European Dark Charcoal-Slate Stacked Stone Cladding Texture (matching Modern Euro Villa). */
export function createCharcoalSlateStoneTexture() {
  const { canvas, ctx } = makeCanvas(512, 512);
  ctx.fillStyle = '#383f49';
  ctx.fillRect(0, 0, 512, 512);

  const rowH = 24;
  const rows = Math.ceil(512 / rowH);
  for (let r = 0; r < rows; r++) {
    const y = r * rowH;
    let x = -((r * 47) % 64);
    let colIdx = 0;
    while (x < 512) {
      const bw = 64 + ((r * 29 + colIdx * 37) % 72);
      const tone = 50 + ((r * 19 + colIdx * 31) % 24);
      ctx.fillStyle = `rgb(${tone}, ${tone + 4}, ${tone + 10})`;
      ctx.fillRect(x + 1, y + 1, bw - 2, rowH - 2);

      // Subtle mineral highlight along top edge of each stone strip
      ctx.fillStyle = `rgba(226, 232, 240, ${0.04 + ((r + colIdx) % 3) * 0.02})`;
      ctx.fillRect(x + 1, y + 1, bw - 2, 3);

      // Dark shadow mortar joint
      ctx.fillStyle = 'rgba(15, 23, 42, 0.55)';
      ctx.fillRect(x, y + rowH - 2, bw, 2);
      ctx.fillRect(x + bw - 2, y, 2, rowH);

      x += bw;
      colIdx++;
    }
  }

  return finalizeTex(canvas, 4, 2);
}

/** Warm Horizontal European Cedar/Teak Wood Slats Texture for Soffits & Motorized Gates. */
export function createCedarWoodSlatTexture() {
  const { canvas, ctx } = makeCanvas(512, 512);
  ctx.fillStyle = '#2d1c10';
  ctx.fillRect(0, 0, 512, 512);

  const slats = 16;
  const sh = 512 / slats;
  for (let i = 0; i < slats; i++) {
    const y = i * sh;
    const shade = ((i * 13) % 5 - 2) * 8;
    const g = ctx.createLinearGradient(0, y, 512, y);
    g.addColorStop(0, `rgb(${128 + shade}, ${82 + shade}, ${44 + shade})`);
    g.addColorStop(0.5, `rgb(${150 + shade}, ${98 + shade}, ${54 + shade})`);
    g.addColorStop(1, `rgb(${118 + shade}, ${74 + shade}, ${38 + shade})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, y + 2, 512, sh - 4);

    // Subtle wood grain lines
    ctx.strokeStyle = 'rgba(60, 32, 12, 0.2)';
    ctx.lineWidth = 1;
    for (let k = 0; k < 3; k++) {
      const gy = y + 6 + k * 7;
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.bezierCurveTo(180, gy + 2, 340, gy - 2, 512, gy);
      ctx.stroke();
    }
  }

  return finalizeTex(canvas, 2, 2);
}

/** Solid Opaque Contemporary European Floor-to-Ceiling Architectural Glass with Warm Interior Glow. */
export function createEuroVillaWindowTexture() {
  const { canvas, ctx } = makeCanvas(512, 256);
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, 512, 256);

  const panes = 3;
  const pw = 512 / panes;
  for (let i = 0; i < panes; i++) {
    const x = i * pw + 5;
    const w = pw - 10;
    const y = 6;
    const h = 244;

    // Warm golden architectural interior glow blended with cool evening European sky reflection (100% opaque!)
    const g = ctx.createLinearGradient(x, y, x + w * 0.4, y + h);
    if (i === 0) {
      // Soft sheer curtain reflection on left pane like the photo
      g.addColorStop(0, '#94a3b8');
      g.addColorStop(0.35, '#cbd5e1');
      g.addColorStop(0.7, '#d6c3a5');
      g.addColorStop(1, '#64748b');
    } else if (i === 1) {
      g.addColorStop(0, '#334155');
      g.addColorStop(0.4, '#8d7355');
      g.addColorStop(0.75, '#e8c48d');
      g.addColorStop(1, '#574635');
    } else {
      g.addColorStop(0, '#1e293b');
      g.addColorStop(0.45, '#475569');
      g.addColorStop(0.8, '#b59467');
      g.addColorStop(1, '#1e293b');
    }
    ctx.fillStyle = g;
    ctx.fillRect(x, y, w, h);

    // Subtle glass specular diagonal sheen
    ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.beginPath();
    ctx.moveTo(x + 6, y + h);
    ctx.lineTo(x + w * 0.45, y);
    ctx.lineTo(x + w * 0.68, y);
    ctx.lineTo(x + w * 0.28, y + h);
    ctx.closePath();
    ctx.fill();

    // Recessed warm ceiling cove highlight
    ctx.fillStyle = 'rgba(254, 243, 199, 0.48)';
    ctx.fillRect(x + 8, y + 8, w - 16, 7);
  }

  return finalizeTex(canvas, 1, 1);
}

/** Natural Cream/Ivory Roman Travertine Limestone Texture for the new Solid HQ Architecture. */
export function createTravertineStoneTexture() {
  const { canvas, ctx } = makeCanvas(512, 512);
  ctx.fillStyle = '#f3ece0';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle horizontal sedimentary travertine bands
  for (let y = 0; y < 512; y += 3) {
    const wave = Math.sin(y * 0.09) * 6 + Math.cos(y * 0.03) * 4;
    const v = 236 + Math.round(wave);
    ctx.fillStyle = `rgb(${v + 4}, ${v - 2}, ${v - 13})`;
    ctx.fillRect(0, y, 512, 2);
  }

  // Ashlar architectural stone block joints
  ctx.strokeStyle = 'rgba(148, 128, 102, 0.34)';
  ctx.lineWidth = 2;
  const rowH = 64;
  for (let r = 0; r < 8; r++) {
    const y = r * rowH;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
    const offset = (r % 2) * 64;
    for (let x = offset; x < 512; x += 128) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + rowH);
      ctx.stroke();
    }
  }

  return finalizeTex(canvas, 4, 2);
}

/** Solid Opaque Deep-Sapphire & Warm-Executive Architectural Window Bay Texture (zero see-through!). */
export function createSolidHqWindowTexture() {
  const { canvas, ctx } = makeCanvas(512, 256);
  // Bronze outer frame background
  ctx.fillStyle = '#2d231c';
  ctx.fillRect(0, 0, 512, 256);

  const panes = 4;
  const pw = 512 / panes;
  for (let i = 0; i < panes; i++) {
    const x = i * pw + 8;
    const w = pw - 16;
    const y = 12;
    const h = 232;

    // Rich reflective deep-sapphire sky & interior executive glow gradient (100% opaque!)
    const g = ctx.createLinearGradient(x, y, x + w, y + h);
    if (i % 3 === 1) {
      g.addColorStop(0, '#1e3a5f');
      g.addColorStop(0.45, '#3b6b9c');
      g.addColorStop(0.75, '#e8c98f');
      g.addColorStop(1, '#9c7848');
    } else {
      g.addColorStop(0, '#0c2340');
      g.addColorStop(0.42, '#1d4e7a');
      g.addColorStop(0.72, '#4a8bc2');
      g.addColorStop(1, '#153454');
    }
    ctx.fillStyle = g;
    ctx.fillRect(x, y, w, h);

    // Subtle diagonal sky reflection sheen
    ctx.fillStyle = 'rgba(224, 242, 254, 0.16)';
    ctx.beginPath();
    ctx.moveTo(x + 8, y + h);
    ctx.lineTo(x + w * 0.48, y);
    ctx.lineTo(x + w * 0.72, y);
    ctx.lineTo(x + w * 0.32, y + h);
    ctx.closePath();
    ctx.fill();

    // Horizontal architectural transom bar & warm interior ceiling strip
    ctx.fillStyle = 'rgba(254, 240, 138, 0.42)';
    ctx.fillRect(x + 6, y + 12, w - 12, 8);

    ctx.fillStyle = '#4a3728';
    ctx.fillRect(x, y + 66, w, 7);

    ctx.strokeStyle = '#b08954';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
  }

  return finalizeTex(canvas, 1, 1);
}

export function createPolishedConcreteTexture() {
  const { canvas, ctx } = makeCanvas(512, 512);
  ctx.fillStyle = '#dde3ec';
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 3200; i++) {
    const x = (i * 97) % 512;
    const y = (i * 151) % 512;
    const v = 208 + (i % 26);
    ctx.fillStyle = `rgba(${v},${v + 3},${v + 8},0.2)`;
    ctx.fillRect(x, y, 2, 2);
  }

  ctx.strokeStyle = 'rgba(148, 163, 184, 0.32)';
  ctx.lineWidth = 2;
  for (let g = 0; g <= 512; g += 128) {
    ctx.beginPath();
    ctx.moveTo(g, 0);
    ctx.lineTo(g, 512);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, g);
    ctx.lineTo(512, g);
    ctx.stroke();
  }

  return finalizeTex(canvas, 8, 6);
}

export function createWarmOakTexture() {
  const { canvas, ctx } = makeCanvas(512, 512);
  ctx.fillStyle = '#c89563';
  ctx.fillRect(0, 0, 512, 512);

  const planks = 8;
  const h = 512 / planks;
  for (let p = 0; p < planks; p++) {
    const shade = (p % 3 - 1) * 10;
    ctx.fillStyle = `rgb(${200 + shade}, ${148 + shade}, ${96 + shade})`;
    ctx.fillRect(0, p * h, 512, h - 2);

    ctx.strokeStyle = 'rgba(120, 72, 32, 0.18)';
    ctx.lineWidth = 1.2;
    for (let g = 0; g < 10; g++) {
      const y = p * h + ((g * 19 + p * 7) % (h - 6)) + 3;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(170, y + 3, 340, y - 3, 512, y);
      ctx.stroke();
    }

    ctx.fillStyle = 'rgba(90, 55, 25, 0.35)';
    ctx.fillRect(0, (p + 1) * h - 2, 512, 2);
  }

  return finalizeTex(canvas, 3, 3);
}

export function createRoadTexture() {
  const { canvas, ctx } = makeCanvas(1024, 512);
  ctx.fillStyle = '#283548';
  ctx.fillRect(0, 0, 1024, 512);

  // Fine asphalt aggregate grain (low-contrast to prevent distance moiré)
  for (let i = 0; i < 4800; i++) {
    const x = (i * 131) % 1024;
    const y = (i * 197) % 512;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.032)' : 'rgba(0,0,0,0.065)';
    ctx.fillRect(x, y, 2, 2);
  }

  // Crisp double outer lane lines & storm-drain shoulder border
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(0, 0, 1024, 24);
  ctx.fillRect(0, 488, 1024, 24);

  ctx.fillStyle = '#f1f5f9';
  ctx.fillRect(0, 26, 1024, 9);
  ctx.fillRect(0, 477, 1024, 9);

  // Center dashed yellow divider
  ctx.fillStyle = '#fbbf24';
  for (let x = 24; x < 1024; x += 96) {
    ctx.fillRect(x, 249, 54, 14);
  }

  return finalizeTex(canvas, 3, 1);
}

export function createHazardStripeTexture() {
  const { canvas, ctx } = makeCanvas(256, 256);
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = '#1e293b';
  for (let i = -256; i < 512; i += 48) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 24, 0);
    ctx.lineTo(i + 280, 256);
    ctx.lineTo(i + 256, 256);
    ctx.closePath();
    ctx.fill();
  }
  return finalizeTex(canvas, 4, 1);
}

export function createTruckSideTexture() {
  const { canvas, ctx } = makeCanvas(512, 256);
  const grad = ctx.createLinearGradient(0, 0, 512, 256);
  grad.addColorStop(0, '#ffffff');
  grad.addColorStop(1, '#e2e8f0');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 256);

  ctx.fillStyle = '#ea580c';
  ctx.fillRect(0, 190, 512, 66);
  ctx.fillStyle = '#0284c7';
  ctx.fillRect(0, 172, 512, 18);

  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 46px sans-serif';
  ctx.fillText('KIÊN ĐỊNH LOGISTICS', 26, 98);
  ctx.fillStyle = '#0284c7';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText('GIAO HÀNG THÔNG MINH • GLOBAL EXPRESS', 28, 142);

  return finalizeTex(canvas, 1, 1);
}

export function createCommandWallController() {
  const { canvas, ctx } = makeCanvas(1024, 440);
  const tex = finalizeTex(canvas, 1, 1);
  tex.wrapS = THREE.RepeatWrapping;
  tex.repeat.x = -1;
  tex.offset.x = 1;

  function draw(t = 0, actingCommander = false) {
    ctx.fillStyle = '#061124';
    ctx.fillRect(0, 0, 1024, 440);

    ctx.strokeStyle = 'rgba(0, 212, 255, 0.12)';
    ctx.lineWidth = 1;
    for (let x = 0; x < 1024; x += 32) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 440);
      ctx.stroke();
    }
    for (let y = 0; y < 440; y += 32) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(1024, y);
      ctx.stroke();
    }

    ctx.fillStyle = '#00d4ff';
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText('TRUNG TÂM CHỈ HUY TMĐT — REAL-TIME GMV & ORDER HEATMAP', 28, 38);
    if (actingCommander) {
      ctx.fillStyle = 'rgba(16, 185, 129, 0.24)';
      ctx.fillRect(26, 48, 970, 29);
      ctx.strokeStyle = '#34d399';
      ctx.lineWidth = 2;
      ctx.strokeRect(26, 48, 970, 29);
      ctx.fillStyle = '#fde047';
      ctx.font = 'bold 16px sans-serif';
      ctx.fillText('🟢 ĐIỀU HÀNH TRỰC TIẾP TẠI TRỤ SỞ: PGĐ PHAN BÁ ĐỊNH   |   🚁 GĐ ĐỨC KIÊN: CÔNG TÁC ĐỈNH LANDMARK 88', 38, 68);
    } else {
      ctx.fillStyle = '#94a3b8';
      ctx.font = '16px sans-serif';
      ctx.fillText('Giám đốc: Nguyễn Đức Kiên  |  Phó Giám đốc: Phan Bá Định  |  10 AI Agents Online', 28, 68);
    }

    ctx.strokeStyle = 'rgba(0, 212, 255, 0.45)';
    ctx.strokeRect(28, 88, 340, 320);
    ctx.fillStyle = '#e0f7ff';
    ctx.font = 'bold 17px sans-serif';
    ctx.fillText('BẢN ĐỒ NHIỆT ĐƠN HÀNG', 44, 116);

    const hotspots = [
      { x: 145, y: 185, r: 42, c: '255, 123, 0', label: 'Hà Nội: 5.420 đơn' },
      { x: 225, y: 260, r: 30, c: '0, 212, 255', label: 'Đà Nẵng: 2.180 đơn' },
      { x: 180, y: 345, r: 52, c: '255, 90, 30', label: 'TP.HCM: 7.028 đơn' }
    ];
    hotspots.forEach((h, idx) => {
      const pulse = 1 + Math.sin(t * 3 + idx) * 0.14;
      const g = ctx.createRadialGradient(h.x, h.y, 4, h.x, h.y, h.r * pulse);
      g.addColorStop(0, `rgba(${h.c}, 0.95)`);
      g.addColorStop(0.5, `rgba(${h.c}, 0.4)`);
      g.addColorStop(1, `rgba(${h.c}, 0)`);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(h.x, h.y, h.r * pulse, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 13px sans-serif';
      ctx.fillText(h.label, h.x + 14, h.y + 4);
    });

    ctx.strokeStyle = 'rgba(255, 138, 30, 0.45)';
    ctx.strokeRect(390, 88, 350, 320);
    ctx.fillStyle = '#ffedd5';
    ctx.font = 'bold 17px sans-serif';
    ctx.fillText('DOANH THU GMV (REAL-TIME)', 406, 116);

    ctx.fillStyle = '#00d4ff';
    ctx.font = 'bold 40px monospace';
    ctx.fillText('2,845 TỶ ₫', 406, 168);
    ctx.fillStyle = '#2ee59d';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText('▲ +24,6% so với hôm qua', 406, 194);

    const bars = [0.45, 0.58, 0.52, 0.72, 0.85, 0.78, 0.94];
    bars.forEach((b, i) => {
      const h = (b + Math.sin(t * 2 + i) * 0.04) * 150;
      const x = 415 + i * 44;
      const y = 382 - h;
      const bg = ctx.createLinearGradient(0, y, 0, 382);
      bg.addColorStop(0, i >= 5 ? '#ff8a1e' : '#00d4ff');
      bg.addColorStop(1, 'rgba(0, 119, 255, 0.2)');
      ctx.fillStyle = bg;
      ctx.fillRect(x, y, 28, h);
    });

    ctx.strokeStyle = 'rgba(46, 229, 157, 0.45)';
    ctx.strokeRect(762, 88, 234, 320);
    ctx.fillStyle = '#d1fae5';
    ctx.font = 'bold 17px sans-serif';
    ctx.fillText('CHỈ SỐ KPI VẬN HÀNH', 778, 116);

    const kpis = [
      ['Tổng đơn hôm nay', '14.628', '#00d4ff'],
      ['Giao thành công', '98,4%', '#2ee59d'],
      ['Tỷ lệ hoàn giảm', '-41,2%', '#ff8a1e'],
      ['AI Agent Active', '10 / 10', '#fde047']
    ];
    kpis.forEach(([k, v, col], idx) => {
      const y = 152 + idx * 64;
      ctx.fillStyle = 'rgba(255,255,255,0.05)';
      ctx.fillRect(778, y - 22, 202, 50);
      ctx.fillStyle = '#94a3b8';
      ctx.font = '13px sans-serif';
      ctx.fillText(k, 788, y - 3);
      ctx.fillStyle = col;
      ctx.font = 'bold 20px monospace';
      ctx.fillText(v, 788, y + 20);
    });

    tex.needsUpdate = true;
  }

  draw(0);
  return { texture: tex, update: draw };
}

export function createAgentScreenTexture(agent) {
  const { canvas, ctx } = makeCanvas(512, 320);
  const isOrange = agent.theme === 'orange';
  const primary = isOrange ? '#ff8a1e' : '#00d4ff';
  const secondary = isOrange ? '#00d4ff' : '#2ee59d';

  ctx.fillStyle = '#071326';
  ctx.fillRect(0, 0, 512, 320);

  ctx.strokeStyle = primary;
  ctx.lineWidth = 6;
  ctx.strokeRect(6, 6, 500, 308);

  ctx.fillStyle = isOrange ? 'rgba(255,138,30,0.2)' : 'rgba(0,212,255,0.18)';
  ctx.fillRect(10, 10, 492, 56);

  ctx.fillStyle = primary;
  ctx.font = 'bold 28px monospace';
  ctx.fillText(`AI #${agent.num}`, 24, 48);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText(agent.shortTitle.toUpperCase(), 120, 47);

  ctx.fillStyle = '#cbd5e1';
  ctx.font = '18px sans-serif';
  ctx.fillText(agent.skill.slice(0, 44), 24, 98);

  for (let i = 0; i < 6; i++) {
    const bw = 55;
    const bh = 40 + ((agent.num * 23 + i * 37) % 90);
    ctx.fillStyle = i % 2 === 0 ? primary : secondary;
    ctx.fillRect(28 + i * 76, 240 - bh, bw, bh);
  }

  ctx.fillStyle = 'rgba(46, 229, 157, 0.2)';
  ctx.fillRect(24, 258, 464, 38);
  ctx.fillStyle = '#2ee59d';
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText(`● ACTIVE: ${agent.liveStatus.slice(0, 42)}`, 36, 283);

  return finalizeTex(canvas, 1, 1);
}

export function createLivestreamScreenTexture() {
  const { canvas, ctx } = makeCanvas(512, 320);
  ctx.fillStyle = '#140b24';
  ctx.fillRect(0, 0, 512, 320);

  ctx.fillStyle = '#ff2a6d';
  ctx.fillRect(20, 20, 96, 36);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText('● LIVE', 34, 45);

  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.fillRect(130, 20, 210, 36);
  ctx.fillStyle = '#fde047';
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText('👁 12.4K Đang xem', 142, 44);

  ctx.fillStyle = '#ff8a1e';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText('FLASH SALE CHỐT ĐƠN', 24, 108);

  const chats = [
    'Minh Anh: Chốt 2 combo nha shop!',
    'Tuấn Kiệt: Freeship toàn quốc không ạ?',
    'AI Bot: Đã ghim voucher giảm 20%!',
    'Lan Phương: Đã đặt thành công ❤️'
  ];
  chats.forEach((c, i) => {
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.fillRect(24, 134 + i * 42, 464, 34);
    ctx.fillStyle = '#f8fafc';
    ctx.font = '16px sans-serif';
    ctx.fillText(c, 36, 157 + i * 42);
  });

  return finalizeTex(canvas, 1, 1);
}

export function createEntranceSignTexture() {
  const { canvas, ctx } = makeCanvas(1024, 192);
  const grad = ctx.createLinearGradient(0, 0, 1024, 192);
  grad.addColorStop(0, '#11161f');
  grad.addColorStop(0.5, '#1f2937');
  grad.addColorStop(1, '#11161f');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 192);

  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 6;
  ctx.strokeRect(8, 8, 1008, 176);

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 48px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('🏢 CÔNG TY TMĐT KIÊN ĐỊNH', 512, 82);

  ctx.fillStyle = '#fde68a';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText('GĐ NGUYỄN ĐỨC KIÊN  •  PGĐ PHAN BÁ ĐỊNH  •  10 AI AGENTS', 512, 138);

  return finalizeTex(canvas, 1, 1);
}

export function createSkyDomeTexture(isNight = false) {
  const { canvas, ctx } = makeCanvas(1024, 512);
  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  if (isNight) {
    grad.addColorStop(0.0, '#030816');
    grad.addColorStop(0.35, '#091736');
    grad.addColorStop(0.68, '#132a56');
    grad.addColorStop(0.88, '#1f3a6e');
    grad.addColorStop(1.0, '#0f172a');
  } else {
    grad.addColorStop(0.0, '#1d6fd8');
    grad.addColorStop(0.35, '#4899ee');
    grad.addColorStop(0.65, '#8bc5f8');
    grad.addColorStop(0.86, '#d9eefc');
    grad.addColorStop(1.0, '#f4ebd9');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 512);

  if (isNight) {
    for (let i = 0; i < 320; i++) {
      const x = (i * 173) % 1024;
      const y = ((i * 257) % 320) + 8;
      const r = i % 3 === 0 ? 1.7 : 1.0;
      ctx.fillStyle = i % 5 === 0 ? 'rgba(186,230,253,0.92)' : 'rgba(255,255,255,0.75)';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    for (let c = 0; c < 18; c++) {
      const cx = (c * 119) % 1024;
      const cy = 220 + ((c * 37) % 110);
      const rx = 55 + (c % 4) * 28;
      const ry = 16 + (c % 3) * 8;
      const cg = ctx.createRadialGradient(cx, cy, 4, cx, cy, rx);
      cg.addColorStop(0, 'rgba(255,255,255,0.52)');
      cg.addColorStop(0.55, 'rgba(255,255,255,0.22)');
      cg.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  return finalizeTex(canvas, 1, 1);
}

export function createWaterTexture() {
  const { canvas, ctx } = makeCanvas(512, 512);
  const grad = ctx.createLinearGradient(0, 0, 512, 512);
  grad.addColorStop(0, '#0284c7');
  grad.addColorStop(0.5, '#0369a1');
  grad.addColorStop(1, '#0c4a6e');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 240; i++) {
    const x = (i * 79) % 512;
    const y = (i * 53) % 512;
    const w = 24 + (i % 5) * 14;
    ctx.fillStyle = i % 3 === 0 ? 'rgba(186, 230, 253, 0.22)' : 'rgba(56, 189, 248, 0.15)';
    ctx.fillRect(x, y, w, 2.5);
  }

  return finalizeTex(canvas, 14, 2.5);
}

/** Calm Contemporary Low-to-Mid-Rise European Campus Facade (Warm Limestone, Slate Glass & Timber). */
export function createSkyscraperFacadeTexture({
  baseColor = '#cfc6b8',
  glassColor = '#4f6d82',
  warmLit = '#dec59c',
  seed = 1
} = {}) {
  const { canvas, ctx } = makeCanvas(512, 512);
  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle horizontal stone ashlar texture lines so walls feel architectural, never flat plastic
  ctx.strokeStyle = 'rgba(60, 52, 44, 0.1)';
  ctx.lineWidth = 1.5;
  for (let y = 0; y < 512; y += 24) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
  }

  const cols = 6;
  const rows = 5;
  const cellW = 512 / cols;
  const cellH = 512 / rows;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const wx = c * cellW + 9;
      const wy = r * cellH + 14;
      const ww = cellW - 18;
      const wh = cellH - 24;

      const hVal = (r * 23 + c * 17 + seed * 11) % 13;
      const g = ctx.createLinearGradient(wx, wy, wx, wy + wh);
      if (hVal < 4) {
        g.addColorStop(0, '#5a6b78');
        g.addColorStop(0.55, '#7e7466');
        g.addColorStop(1, warmLit);
      } else if (hVal < 9) {
        g.addColorStop(0, '#364d61');
        g.addColorStop(0.55, glassColor);
        g.addColorStop(1, '#2f4354');
      } else {
        g.addColorStop(0, '#465866');
        g.addColorStop(1, '#2b3945');
      }
      ctx.fillStyle = g;
      ctx.fillRect(wx, wy, ww, wh);

      // Subtle architectural window mullion & soft diagonal sky glint
      ctx.fillStyle = 'rgba(235, 242, 248, 0.11)';
      ctx.fillRect(wx + 4, wy + 2, ww * 0.3, wh - 4);
      ctx.fillStyle = '#2d333b';
      ctx.fillRect(wx + ww * 0.5 - 1.5, wy, 3, wh);
      ctx.strokeStyle = '#383e46';
      ctx.lineWidth = 3;
      ctx.strokeRect(wx, wy, ww, wh);
    }

    // Refined muted limestone floor cornice band
    ctx.fillStyle = 'rgba(220, 212, 198, 0.72)';
    ctx.fillRect(0, r * cellH, 512, 8);
    ctx.fillStyle = 'rgba(42, 38, 34, 0.24)';
    ctx.fillRect(0, r * cellH + 8, 512, 3);
  }

  return finalizeTex(canvas, 1, 1);
}

export function createPlazaPaverTexture() {
  const { canvas, ctx } = makeCanvas(512, 512);
  ctx.fillStyle = '#e5ebf2';
  ctx.fillRect(0, 0, 512, 512);

  const step = 64;
  for (let y = 0; y < 512; y += step) {
    for (let x = 0; x < 512; x += step) {
      const tone = ((x + y) / step) % 2 === 0 ? '#ecf1f7' : '#dfe6f0';
      ctx.fillStyle = tone;
      ctx.fillRect(x + 2, y + 2, step - 4, step - 4);
    }
  }

  return finalizeTex(canvas, 7, 4);
}

export function createSolarEvBannerTexture() {
  const { canvas, ctx } = makeCanvas(1024, 176);
  const grad = ctx.createLinearGradient(0, 0, 1024, 176);
  grad.addColorStop(0, '#064e3b');
  grad.addColorStop(0.5, '#0f766e');
  grad.addColorStop(1, '#0c4a6e');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 176);

  ctx.strokeStyle = '#34d399';
  ctx.lineWidth = 7;
  ctx.strokeRect(5, 5, 1014, 166);

  ctx.fillStyle = '#fde047';
  ctx.font = 'bold 42px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('⚡ TRẠM SẠC XE ĐIỆN MẶT TRỜI • SOLAR EV HUB', 512, 76);

  ctx.fillStyle = '#d1fae5';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText('NĂNG LƯỢNG XANH CHO ĐỘI XE GIAO HÀNG & NHÂN SỰ TẬP ĐOÀN', 512, 130);

  return finalizeTex(canvas, 1, 1);
}
