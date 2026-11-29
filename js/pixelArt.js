// 640x360 Crisp Pixel-Art Sprite Renderer (32x32 tiles, Extracted Hero/NPCs/Cat/Houses/Chests + Completion Checkmarks)
export const BASE_W = 640;
export const BASE_H = 360;
export const TILE = 32;

// Exact 8 Palette Bar Colors matching reference sheet
export const HERO_COLORS = [
  '#e2e8f0', // 0 سفید/طوسی
  '#14b8a6', // 1 فیروزه‌ای
  '#ec4899', // 2 صورتی
  '#8b5cf6', // 3 بنفش
  '#f59e0b', // 4 نارنجی/طلایی
  '#10b981', // 5 سبز
  '#ef4444', // 6 قرمز
  '#3b82f6'  // 7 آبی
];

export const HERO_STYLES = [
  { id: 0, key: 'glasses', name: 'پسر با عینک' },
  { id: 1, key: 'cap',     name: 'پسر با کلاه' },
  { id: 2, key: 'scarf',   name: 'شال‌گردن' },
  { id: 3, key: 'boy',     name: 'مدل ساده (پسر)' },
  { id: 4, key: 'girl',    name: 'موی بلند (دختر)' }
];

const MAP_THEMES = {
  overworld: { ground: '#2a4d34', alt: '#24422c', path: '#7c7464', road: '#5d574b', wall: '#283144', roof: '#8b3a3a' },
  station:   { ground: '#3e2d23', alt: '#34241c', path: '#68513c', road: '#4a382b', wall: '#291c15', roof: '#9a6835' },
  court:     { ground: '#143326', alt: '#112a1f', path: '#8f6c32', road: '#6f5324', wall: '#0d2219', roof: '#e8a838' },
  radio:     { ground: '#152a4a', alt: '#11233e', path: '#b45c26', road: '#2b4f82', wall: '#0d1a30', roof: '#ff8c3a' },
  cafe:      { ground: '#2d1942', alt: '#251436', path: '#73422c', road: '#522f20', wall: '#1a0e29', roof: '#ffd166' },
  house:     { ground: '#3b2618', alt: '#322014', path: '#7a5230', road: '#593b22', wall: '#24170e', roof: '#fbd36b' },
  theater:   { ground: '#261016', alt: '#1d0c11', path: '#7a1c24', road: '#4f1218', wall: '#12070a', roof: '#e53e3e' },
  clock:     { ground: '#133135', alt: '#0f272a', path: '#7a5730', road: '#224e54', wall: '#0b1d1f', roof: '#cd8c46' },
  tower:     { ground: '#2b303a', alt: '#22262e', path: '#4a5260', road: '#3a414d', wall: '#16191f', roof: '#cbd5e1' }
};

export const SPRITES = {};

export function getHeroSpriteKey(styleIdx = 0, dir = 'down', colorIdx = 7) {
  const st = HERO_STYLES[styleIdx] || HERO_STYLES[0];
  const d = (dir === 'left' || dir === 'right') ? 'side' : (dir === 'up' ? 'up' : 'down');
  const c = Math.max(0, Math.min(7, Number(colorIdx) || 0));
  return `hero_${st.key}_${d}_c${c}`;
}

export function getHeroPreviewUrl(styleIdx = 0, colorIdx = 7) {
  return `assets/sprites/${getHeroSpriteKey(styleIdx, 'down', colorIdx)}.png`;
}

export async function preloadSprites() {
  const keys = [
    'chest_closed', 'chest_open', 'scroll', 'exclamation',
    'cat_walk', 'cat_sit', 'cat_sleep',
    'house_cottage', 'house_shop',
    'building_station', 'building_court', 'building_radio', 'building_cafe',
    'building_house', 'building_theater', 'building_clock', 'building_tower',
    'npc_glasses_down', 'npc_cap_down', 'npc_scarf_down', 'npc_boy_down',
    'npc_b0', 'npc_b1', 'npc_b2', 'npc_b3',
    'npc_g0', 'npc_g1', 'npc_g2', 'npc_g3'
  ];

  HERO_STYLES.forEach(st => {
    ['down', 'side', 'up'].forEach(dr => {
      for (let c = 0; c < 8; c++) {
        keys.push(`hero_${st.key}_${dr}_c${c}`);
      }
    });
  });

  await Promise.allSettled(keys.map(k => new Promise((resolve) => {
    const img = new Image();
    img.onload = () => { SPRITES[k] = img; resolve(); };
    img.onerror = () => resolve();
    img.src = `assets/sprites/${k}.png`;
  })));
}

export function updateCanvasScale(canvas) {
  const stage = document.getElementById('viewport-stage');
  if (!stage || !canvas) return 1;
  const maxW = Math.max(320, stage.clientWidth - 16);
  const maxH = Math.max(180, stage.clientHeight - 16);
  const aspect = BASE_W / BASE_H;
  let w = maxW;
  let h = w / aspect;
  if (h > maxH) {
    h = maxH;
    w = h * aspect;
  }
  canvas.style.width = `${Math.floor(w)}px`;
  canvas.style.height = `${Math.floor(h)}px`;
  return w / BASE_W;
}

export function drawTile(ctx, code, px, py, theme, tick, skipB = false) {
  const th = theme;
  ctx.fillStyle = ((Math.floor(px / TILE) + Math.floor(py / TILE)) % 2 === 0) ? th.ground : th.alt;
  ctx.fillRect(px, py, TILE, TILE);

  switch (code) {
    case '.':
      if (theme === MAP_THEMES.overworld && ((px * 7 + py * 13) % 19 === 0)) {
        ctx.fillStyle = '#3d6e47';
        ctx.fillRect(px + 8, py + 10, 4, 4);
        ctx.fillRect(px + 20, py + 22, 4, 4);
      }
      break;
    case 'p':
      ctx.fillStyle = th.path;
      ctx.fillRect(px, py, TILE, TILE);
      ctx.fillStyle = 'rgba(0,0,0,0.16)';
      ctx.fillRect(px, py + TILE - 1, TILE, 1);
      ctx.fillRect(px + TILE - 1, py, 1, TILE);
      break;
    case 'r':
      ctx.fillStyle = th.road;
      ctx.fillRect(px, py, TILE, TILE);
      ctx.fillStyle = 'rgba(255,255,255,0.09)';
      ctx.fillRect(px + 14, py + 14, 4, 4);
      break;
    case 't':
      ctx.fillStyle = '#3a342e';
      ctx.fillRect(px, py, TILE, TILE);
      ctx.fillStyle = '#6f4e37';
      ctx.fillRect(px + 4, py + 4, 6, 24);
      ctx.fillRect(px + 20, py + 4, 6, 24);
      ctx.fillStyle = '#a0aec0';
      ctx.fillRect(px, py + 6, TILE, 4);
      ctx.fillRect(px, py + 22, TILE, 4);
      break;
    case '#':
      ctx.fillStyle = th.wall;
      ctx.fillRect(px, py, TILE, TILE);
      ctx.fillStyle = 'rgba(255,255,255,0.12)';
      ctx.fillRect(px + 2, py + 2, TILE - 4, 8);
      break;
    case 'B':
      if (!skipB) {
        ctx.fillStyle = th.roof;
        ctx.fillRect(px, py, TILE, TILE);
      }
      break;
    case 'D':
      ctx.fillStyle = '#3a2314';
      ctx.fillRect(px, py, TILE, TILE);
      ctx.fillStyle = '#f4b942';
      ctx.fillRect(px + 6, py + 4, 20, 28);
      ctx.fillStyle = '#1d1410';
      ctx.fillRect(px + 8, py + 6, 16, 24);
      ctx.fillStyle = '#ffd166';
      ctx.fillRect(px + 20, py + 18, 4, 4);
      break;
    case 'W':
      ctx.fillStyle = '#2563eb';
      ctx.fillRect(px, py, TILE, TILE);
      ctx.fillStyle = (Math.floor(tick / 15) % 2 === 0) ? '#93c5fd' : '#60a5fa';
      ctx.fillRect(px + 6, py + 8, 8, 4);
      ctx.fillRect(px + 18, py + 20, 10, 4);
      break;
    case 'T':
      ctx.fillStyle = '#4a321f';
      ctx.fillRect(px + 12, py + 20, 8, 12);
      ctx.fillStyle = '#1b5e20';
      ctx.fillRect(px + 4, py + 4, 24, 20);
      ctx.fillStyle = '#2e7d32';
      ctx.fillRect(px + 8, py + 2, 16, 14);
      break;
    case 'C':
      ctx.fillStyle = '#8b5a2b';
      ctx.fillRect(px + 4, py + 10, 24, 12);
      ctx.fillStyle = '#5c3a1a';
      ctx.fillRect(px + 6, py + 22, 4, 6);
      ctx.fillRect(px + 22, py + 22, 4, 6);
      break;
    case 'M':
      // Rendered via mission chest/scroll sprite
      break;
    default:
      break;
  }
}

export function drawBuildingSprite(ctx, spriteKey, x, y, w, h) {
  const img = SPRITES[spriteKey] || SPRITES.house_cottage;
  if (!img) return;
  ctx.drawImage(img, Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

export function drawCharacter(ctx, x, y, opts = {}) {
  const {
    spriteKey = null,
    styleIdx = 0,
    colorIdx = 7,
    dir = 'down',
    walkFrame = 0,
    anon = false,
    highlight = false,
    tick = 0,
    cosmetics = []
  } = opts;

  const key = spriteKey || getHeroSpriteKey(styleIdx, dir, colorIdx);
  const img = SPRITES[key] || SPRITES.hero_glasses_down_c7;
  const bob = walkFrame % 2 === 1 ? -2 : 0;
  const targetH = 44;
  const targetW = img ? Math.round((img.width / img.height) * targetH) : 30;
  const cx = Math.round(x);
  const dx = Math.round(x - targetW / 2);
  const dy = Math.round(y - targetH + 10 + bob);

  const hasCoat = Array.isArray(cosmetics) && cosmetics.includes('coat_teal');
  const hasScarf = Array.isArray(cosmetics) && cosmetics.includes('scarf_gold');
  const hasHat = Array.isArray(cosmetics) && cosmetics.includes('hat_blue');

  // Soft ground shadow
  ctx.fillStyle = 'rgba(0,0,0,0.38)';
  ctx.beginPath();
  ctx.ellipse(cx, Math.round(y + 9), 11, 4, 0, 0, Math.PI * 2);
  ctx.fill();

  // Clock Tower Cloak behind body (coat_teal)
  if (hasCoat) {
    const capeShift = dir === 'left' ? 4 : dir === 'right' ? -4 : 0;
    const flutter = Math.floor(tick / 14) % 2;
    ctx.fillStyle = '#0f766e';
    ctx.fillRect(cx - 13 + capeShift, dy + 22, 26, 17 + flutter);
    ctx.fillStyle = '#2dd4bf';
    ctx.fillRect(cx - 13 + capeShift, dy + 37 + flutter, 26, 2);
    ctx.fillRect(cx - 13 + capeShift, dy + 22, 2, 16);
    ctx.fillRect(cx + 11 + capeShift, dy + 22, 2, 16);
  }

  if (img) {
    ctx.save();
    if (dir === 'left') {
      ctx.translate(cx, 0);
      ctx.scale(-1, 1);
      ctx.drawImage(img, Math.round(-targetW / 2), dy, targetW, targetH);
    } else {
      ctx.drawImage(img, dx, dy, targetW, targetH);
    }
    ctx.restore();
  }

  // Cloak golden shoulder clasp
  if (hasCoat && dir !== 'up') {
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(cx - 2, dy + 23, 4, 2);
  }

  // Golden Insight Scarf (scarf_gold)
  if (hasScarf) {
    const wind = Math.floor(tick / 12) % 2;
    ctx.fillStyle = '#d97706';
    ctx.fillRect(cx - 9, dy + 21, 18, 4);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(cx - 8, dy + 21, 16, 2);
    if (dir !== 'up') {
      const tailX = dir === 'left' ? cx + 4 : cx - 7;
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(tailX, dy + 24, 4, 7 + wind);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(tailX + 1, dy + 25, 2, 4);
    }
  }

  // Navy Detective Hat (hat_blue)
  if (hasHat) {
    ctx.fillStyle = '#172554';
    ctx.fillRect(cx - 10, dy - 2, 20, 7);
    ctx.fillStyle = '#1d4ed8';
    ctx.fillRect(cx - 8, dy - 4, 16, 6);
    ctx.fillStyle = '#60a5fa';
    ctx.fillRect(cx - 6, dy - 3, 12, 2);
    // Brim extending in facing direction
    ctx.fillStyle = '#0f172a';
    if (dir === 'left') ctx.fillRect(cx - 14, dy + 3, 14, 3);
    else if (dir === 'right') ctx.fillRect(cx, dy + 3, 14, 3);
    else ctx.fillRect(cx - 11, dy + 3, 22, 3);
    if (dir !== 'up') {
      ctx.fillStyle = '#ffd166';
      ctx.fillRect(cx - 1, dy - 1, 3, 3);
    }
  }

  // Mask overlay when Anonymous Mask (N) is active
  if (anon) {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.fillRect(cx - 10, dy + 10, 20, 8);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(cx - 5, dy + 13, 3, 2);
    ctx.fillRect(cx + 2, dy + 13, 3, 2);
  }

  if (highlight && Math.floor(tick / 12) % 2 === 0) {
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 2;
    ctx.strokeRect(dx - 1, dy - 1, targetW + 2, targetH + 2);
  }
}

export function drawMeow(ctx, x, y, tick, mode = 'walk', dir = 'right', cosmetics = []) {
  const img = mode === 'sleep'
    ? SPRITES.cat_sleep
    : mode === 'sit'
      ? SPRITES.cat_sit
      : SPRITES.cat_walk;
  if (!img) return;
  const targetH = mode === 'sleep' ? 20 : 28;
  const targetW = Math.round((img.width / img.height) * targetH);
  const bob = mode === 'walk' && Math.floor(tick / 10) % 2 === 1 ? -1 : 0;
  const cx = Math.round(x);
  const drawY = Math.round(y - targetH + 5 + bob);
  const hasBell = Array.isArray(cosmetics) && cosmetics.includes('cat_bell');

  ctx.fillStyle = 'rgba(0,0,0,0.32)';
  ctx.beginPath();
  ctx.ellipse(cx, Math.round(y + 5), Math.round(targetW * 0.4), 3, 0, 0, Math.PI * 2);
  ctx.fill();

  const drawBellOverlay = (neckX, neckY) => {
    if (!hasBell) return;
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(neckX - 3, neckY - 2, 6, 2);
    ctx.fillStyle = '#64748b';
    ctx.fillRect(neckX - 2, neckY, 5, 5);
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(neckX - 1, neckY, 3, 4);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(neckX, neckY + 3, 1, 2);
    if (Math.floor(tick / 16) % 2 === 0) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(neckX - 1, neckY + 1, 1, 1);
    }
  };

  ctx.save();
  if (mode === 'walk' && dir === 'left') {
    ctx.translate(cx, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(img, Math.round(-targetW / 2), drawY, targetW, targetH);
    drawBellOverlay(6, drawY + 13);
  } else {
    ctx.drawImage(img, Math.round(x - targetW / 2), drawY, targetW, targetH);
    if (mode === 'walk') drawBellOverlay(cx + 6, drawY + 13);
    else if (mode === 'sit') drawBellOverlay(cx, drawY + 13);
    else drawBellOverlay(cx + 6, drawY + 11);
  }
  ctx.restore();
}

export function drawStatusBadge(ctx, x, y, status, tick) {
  const bob = Math.floor(tick / 18) % 2;
  const cx = Math.round(x);
  const cy = Math.round(y + bob);

  if (status === 'done') {
    // Crisp green circle + white checkmark ✓
    ctx.fillStyle = '#064e3b';
    ctx.beginPath();
    ctx.arc(cx, cy, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#22c55e';
    ctx.beginPath();
    ctx.arc(cx, cy, 8.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - 4, cy + 0.5);
    ctx.lineTo(cx - 1, cy + 3.5);
    ctx.lineTo(cx + 4.5, cy - 3);
    ctx.stroke();
  } else if (status === 'locked') {
    ctx.fillStyle = '#7f1d1d';
    ctx.beginPath();
    ctx.arc(cx, cy, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(cx, cy, 7.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(cx - 3, cy - 1, 6, 5);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(cx, cy - 1, 2.4, Math.PI, 0);
    ctx.stroke();
  } else if (status === 'open' || status === 'quest') {
    const ex = SPRITES.exclamation;
    if (ex) {
      const eh = 22;
      const ew = Math.round((ex.width / ex.height) * eh);
      ctx.drawImage(ex, Math.round(cx - ew / 2), Math.round(cy - eh / 2), ew, eh);
    } else {
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.arc(cx, cy, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(cx - 1, cy - 4, 2, 5);
      ctx.fillRect(cx - 1, cy + 2, 2, 2);
    }
  }
}

export function drawMissionObject(ctx, kind, x, y, completed, tick) {
  let img = null;
  if (kind === 'scroll') {
    img = SPRITES.scroll;
  } else {
    img = completed ? SPRITES.chest_open : SPRITES.chest_closed;
  }

  const h = kind === 'scroll' ? 28 : (completed ? 32 : 28);
  const w = img ? Math.round((img.width / img.height) * h) : 30;
  const dx = Math.round(x - w / 2);
  const dy = Math.round(y - h / 2 + 4);

  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(Math.round(x), Math.round(y + 13), 13, 4, 0, 0, Math.PI * 2);
  ctx.fill();

  if (img) {
    ctx.drawImage(img, dx, dy, w, h);
  }
  drawStatusBadge(ctx, x, dy - 10, completed ? 'done' : 'open', tick);
}

export function getTheme(mapId) {
  return MAP_THEMES[mapId] || MAP_THEMES.overworld;
}
