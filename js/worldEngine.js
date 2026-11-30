// 60FPS Top-down World Engine: Sprite Houses, 3-Pose Cat Follower, Mission Chests & Checkmark Badges
import { store } from './store.js';
import { audio } from './audio.js';
import { MAPS } from './worldData.js';
import {
  BASE_W, BASE_H, TILE,
  drawTile, drawCharacter, drawMeow,
  drawBuildingSprite, drawMissionObject, drawStatusBadge,
  getTheme, updateCanvasScale
} from './pixelArt.js';

export class WorldEngine {
  constructor(canvas, callbacks) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.cb = callbacks;
    this.keys = new Set();
    this.dpadDir = null;
    this.clickTarget = null;
    this.px = 7 * TILE + 16;
    this.py = 8 * TILE + 16;
    this.meowX = this.px - 24;
    this.meowY = this.py;
    this.dir = 'down';
    this.walkTick = 0;
    this.idleTicks = 0;
    this.tick = 0;
    this.paused = false;
    this.glassUntil = 0;
    this.glassCooldownUntil = 0;
    this.maskUntil = 0;
    this.maskCooldownUntil = 0;
    this.watchCooldownUntil = 0;
    this.lastNoTargetToastAt = 0;
    this.stuckClickFrames = 0;
    this.nearestTarget = null;
    this.rafId = null;

    this.bindInputs();
  }

  resolvePhysicalKey(e) {
    const byCode = {
      KeyW: 'up',
      ArrowUp: 'up',
      KeyS: 'down',
      ArrowDown: 'down',
      KeyA: 'left',
      ArrowLeft: 'left',
      KeyD: 'right',
      ArrowRight: 'right',
      KeyE: 'E',
      Space: 'SPACE',
      Enter: 'ENTER',
      NumpadEnter: 'ENTER',
      KeyZ: 'Z',
      KeyJ: 'J',
      KeyB: 'B',
      KeyH: 'H',
      KeyN: 'N',
      KeyT: 'T',
      KeyM: 'M',
      KeyC: 'C',
      Escape: 'ESC',
      Digit1: '1',
      Digit2: '2',
      Digit3: '3',
      Digit4: '4'
    };
    if (e.code && byCode[e.code]) return byCode[e.code];

    const k = (e.key || '').toLowerCase();
    const byKey = {
      arrowup: 'up',
      w: 'up',
      'ص': 'up',
      arrowdown: 'down',
      s: 'down',
      'س': 'down',
      arrowleft: 'left',
      a: 'left',
      'ش': 'left',
      arrowright: 'right',
      d: 'right',
      'ی': 'right',
      e: 'E',
      'ث': 'E',
      ' ': 'SPACE',
      enter: 'ENTER',
      z: 'Z',
      'ظ': 'Z',
      j: 'J',
      'ت': 'J',
      b: 'B',
      'ذ': 'B',
      h: 'H',
      'ا': 'H',
      'آ': 'H',
      n: 'N',
      'د': 'N',
      t: 'T',
      'ف': 'T',
      m: 'M',
      'ئ': 'M',
      'پ': 'M',
      c: 'C',
      'ز': 'C',
      escape: 'ESC',
      '1': '1',
      '۱': '1',
      '2': '2',
      '۲': '2',
      '3': '3',
      '۳': '3',
      '4': '4',
      '۴': '4'
    };
    return byKey[k] || null;
  }

  bindInputs() {
    window.addEventListener('keydown', (e) => {
      if (this.paused) return;
      const uiState = this.cb.getUIState ? this.cb.getUIState() : { modalOpen: false, modalType: null, dialogueOpen: false };
      if (uiState.modalType === 'title') return;

      const tok = this.resolvePhysicalKey(e);
      if (!tok) return;

      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') {
        if (tok === 'ESC') {
          document.activeElement.blur();
          if (uiState.modalOpen && uiState.modalType !== 'gameplay') {
            e.preventDefault();
            this.cb.onCloseModal?.();
          }
        }
        return;
      }

      if (uiState.modalOpen) {
        this.keys.clear();
        const toggleable = ['journal', 'guides', 'map', 'pause', 'shop', 'report', 'caseboard'].includes(uiState.modalType);
        if (tok === 'ESC') {
          e.preventDefault();
          audio.playSfx('click');
          this.cb.onCloseModal?.();
          return;
        }
        if (toggleable && (tok === 'J' || tok === 'B' || tok === 'M' || tok === 'C')) {
          e.preventDefault();
          this.cb.onOpenTool(tok);
        } else if (!toggleable && (tok === 'J' || tok === 'B' || tok === 'M' || tok === 'C')) {
          e.preventDefault();
          this.cb.onToast?.('اول مرحله‌ی فعلی رو تموم کن یا با دکمه‌ی خروج/Esc ببند.');
        }
        return;
      }

      if (uiState.dialogueOpen) {
        this.keys.clear();
        if (tok === 'E' || tok === 'SPACE' || tok === 'ENTER') {
          e.preventDefault();
          this.cb.onAdvanceDialogue?.();
        } else if (tok === '1' || tok === '2' || tok === '3' || tok === '4') {
          e.preventDefault();
          this.cb.onPickDialogueChoice?.(Number(tok) - 1);
        } else if (tok === 'Z' || tok === 'N' || tok === 'T') {
          e.preventDefault();
          this.activateTool(tok);
        }
        return;
      }

      if (['up', 'down', 'left', 'right'].includes(tok)) {
        if (e.code?.startsWith('Arrow')) e.preventDefault();
        this.keys.add(tok);
        this.clickTarget = null;
      } else if (tok === 'E' || tok === 'SPACE') {
        e.preventDefault();
        this.triggerInteract();
      } else if (tok === 'Z' || tok === 'H' || tok === 'N' || tok === 'T') {
        e.preventDefault();
        this.activateTool(tok);
      } else if (tok === 'J' || tok === 'B' || tok === 'M' || tok === 'C' || tok === 'ESC') {
        e.preventDefault();
        this.cb.onOpenTool(tok);
      }
    });

    window.addEventListener('keyup', (e) => {
      const tok = this.resolvePhysicalKey(e);
      if (tok) this.keys.delete(tok);
    });

    window.addEventListener('blur', () => {
      this.keys.clear();
      this.dpadDir = null;
    });

    this.canvas.addEventListener('click', (e) => {
      if (this.paused) return;
      audio.ensureCtx();
      const rect = this.canvas.getBoundingClientRect();
      const sx = ((e.clientX - rect.left) / rect.width) * BASE_W;
      const sy = ((e.clientY - rect.top) / rect.height) * BASE_H;
      const map = this.getCurrentMap();
      const cam = this.getCamera(map);
      const wx = sx + cam.x;
      const wy = sy + cam.y;
      const tx = Math.floor(wx / TILE);
      const ty = Math.floor(wy / TILE);

      const found = this.findEntityAtTile(map, tx, ty);
      if (found) {
        const dist = Math.hypot(wx - this.px, wy - this.py);
        if (dist <= 68) {
          this.handleInteractionTarget(found);
          return;
        }
      }
      this.clickTarget = { x: tx * TILE + 16, y: ty * TILE + 16 };
    });

    const blockSelection = (ev) => ev.preventDefault();
    const mobileCtrls = document.getElementById('mobile-controls');
    if (mobileCtrls) {
      mobileCtrls.addEventListener('contextmenu', blockSelection);
      mobileCtrls.addEventListener('selectstart', blockSelection);
    }

    document.querySelectorAll('.dpad-btn').forEach(btn => {
      const dir = btn.dataset.dir;
      const start = (ev) => {
        ev.preventDefault();
        this.dpadDir = dir;
        this.clickTarget = null;
        btn.classList.add('pressed');
        audio.ensureCtx();
      };
      const end = (ev) => {
        if (ev.cancelable) ev.preventDefault();
        btn.classList.remove('pressed');
        if (this.dpadDir === dir) this.dpadDir = null;
      };
      btn.addEventListener('touchstart', start, { passive: false });
      btn.addEventListener('touchmove', (ev) => { if (ev.cancelable) ev.preventDefault(); }, { passive: false });
      btn.addEventListener('mousedown', start);
      btn.addEventListener('touchend', end, { passive: false });
      btn.addEventListener('touchcancel', end, { passive: false });
      btn.addEventListener('mouseup', end);
      btn.addEventListener('mouseleave', end);
      btn.addEventListener('contextmenu', blockSelection);
      btn.addEventListener('selectstart', blockSelection);
    });

    const touchAct = document.getElementById('btn-touch-action');
    if (touchAct) {
      touchAct.addEventListener('contextmenu', blockSelection);
      touchAct.addEventListener('selectstart', blockSelection);
      touchAct.addEventListener('click', () => {
        const uiState = this.cb.getUIState ? this.cb.getUIState() : {};
        if (uiState.dialogueOpen && this.cb.onAdvanceDialogue?.()) return;
        this.triggerInteract();
      });
    }

    if ('ontouchstart' in window || navigator.maxTouchPoints > 0) {
      document.getElementById('mobile-controls')?.classList.remove('hidden');
    }

    window.addEventListener('resize', () => updateCanvasScale(this.canvas));
    window.visualViewport?.addEventListener('resize', () => updateCanvasScale(this.canvas));
    window.addEventListener('orientationchange', () => setTimeout(() => updateCanvasScale(this.canvas), 150));
  }

  getCurrentMap() {
    const id = store.state.worldPos?.map || 'station';
    return MAPS[id] || MAPS.station;
  }

  setMap(mapId, tileX, tileY, persist = true) {
    const m = MAPS[mapId] || MAPS.overworld;
    store.state.worldPos = { map: m.id, x: tileX, y: tileY };
    this.px = tileX * TILE + 16;
    this.py = tileY * TILE + 16;
    this.ensureWalkablePosition(m);
    this.meowX = this.px - 26;
    this.meowY = this.py;
    this.idleTicks = 0;
    this.clickTarget = null;
    this.stuckClickFrames = 0;
    document.getElementById('app')?.setAttribute('data-palette', m.palette || 'plaza');
    audio.setArea(m.music || 'plaza');
    if (persist) store.save();
    this.cb.onRefreshHUD();
  }

  start() {
    const pos = store.state.worldPos || { map: 'station', x: 7, y: 8 };
    this.setMap(pos.map, pos.x, pos.y, false);
    updateCanvasScale(this.canvas);
    const loop = () => {
      this.tick++;
      if (!this.paused) this.update();
      this.render();
      this.rafId = requestAnimationFrame(loop);
    };
    this.rafId = requestAnimationFrame(loop);
  }

  activateTool(code) {
    const now = Date.now();
    if (code === 'Z') {
      if (now < this.glassCooldownUntil) {
        this.cb.onToast(`عینک احتمال داره دوباره شارژ می‌شه (${Math.ceil((this.glassCooldownUntil - now) / 1000)} ثانیه دیگه).`);
        return;
      }
      this.glassUntil = now + 5000;
      this.glassCooldownUntil = now + 8000;
      audio.playSfx('click');
      const npcsCount = (this.getCurrentMap().npcs || []).length;
      const msg = npcsCount > 0
        ? `🔍 عینک احتمال برای ۵ ثانیه روشن شد! بالای سر ${npcsCount} شهروند این بخش ببین واقعاً چند درصد مطمئنن.`
        : '🔍 عینک احتمال برای ۵ ثانیه روشن شد! (الان شهروندی توی این اتاق نیست، اما عینک روشنه.)';
      this.cb.onToast(msg);
      this.cb.onOpenTool('Z');
    } else if (code === 'N') {
      if (!store.state.unlockedTools.includes('N') && !store.state.settings.qaMode) {
        this.cb.onToast('🔒 ماسک بی‌نام (N) توی فصل ۵ (تئاتر جادوگر) باز می‌شه.');
        return;
      }
      if (now < this.maskCooldownUntil) {
        this.cb.onToast(`ماسک بی‌نام داره دوباره شارژ می‌شه (${Math.ceil((this.maskCooldownUntil - now) / 1000)} ثانیه دیگه).`);
        return;
      }
      this.maskUntil = now + 60000;
      this.maskCooldownUntil = now + 90000;
      audio.playSfx('click');
      this.cb.onToast('🎭 ماسک بی‌نام فعال شد (۶۰ ثانیه): حالا اسم گوینده‌ها پنهانه تا فقط به خودِ حرف توجه کنی.');
    } else if (code === 'H') {
      if (!store.state.unlockedTools.includes('H') && !store.state.settings.qaMode) {
        this.cb.onToast('🔒 ابزار کمک گروه (H) توی فصل ۴ (خانه‌ی دوستان) باز می‌شه.');
        return;
      }
      this.cb.onOpenTool('H');
    } else if (code === 'T') {
      if (!store.state.unlockedTools.includes('T') && !store.state.settings.qaMode) {
        this.cb.onToast('🔒 ساعت شنی ۱۰-۱۰-۱۰ (T) توی فصل ۶ (برج ساعت) باز می‌شه.');
        return;
      }
      if (store.state.tilt > 40) {
        if (now < this.watchCooldownUntil) {
          this.cb.onToast(`ساعت شنی داره دوباره شارژ می‌شه (${Math.ceil((this.watchCooldownUntil - now) / 1000)} ثانیه دیگه).`);
          return;
        }
        this.watchCooldownUntil = now + 90000;
        store.addTilt(-30);
        audio.playSfx('success');
        this.cb.onToast('⏳ ساعت شنی ۱۰-۱۰-۱۰: به ۱۰ سال بعد فکر کردی و ۳۰ تا از فشار عصبی (تیلت) کم شد!');
      } else {
        this.cb.onToast('⏳ ساعت شنی: الان آرامی و فشار عصبی زیر ۴۰ هست، نیازی به آرام‌سازی نیست.');
      }
    }
  }

  isSolid(map, wx, wy) {
    const tx = Math.floor(wx / TILE);
    const ty = Math.floor(wy / TILE);
    const row = map.grid[ty];
    if (!row || tx < 0 || tx >= row.length) return true;
    const c = row[tx];
    return c === '#' || c === 'B' || c === 'T' || c === 'W' || c === 'M';
  }

  canStandAt(map, wx, wy) {
    const padX = 7;
    const padY = 5;
    return !this.isSolid(map, wx - padX, wy - padY)
      && !this.isSolid(map, wx + padX, wy - padY)
      && !this.isSolid(map, wx - padX, wy + padY)
      && !this.isSolid(map, wx + padX, wy + padY);
  }

  ensureWalkablePosition(map) {
    if (this.canStandAt(map, this.px, this.py)) return;
    const baseTx = Math.floor(this.px / TILE);
    const baseTy = Math.floor(this.py / TILE);
    for (let rad = 1; rad <= 6; rad++) {
      for (let dy = -rad; dy <= rad; dy++) {
        for (let dx = -rad; dx <= rad; dx++) {
          if (Math.abs(dx) !== rad && Math.abs(dy) !== rad) continue;
          const cx = (baseTx + dx) * TILE + 16;
          const cy = (baseTy + dy) * TILE + 16;
          if (this.canStandAt(map, cx, cy)) {
            this.px = cx;
            this.py = cy;
            if (store.state.worldPos) {
              store.state.worldPos.x = baseTx + dx;
              store.state.worldPos.y = baseTy + dy;
            }
            return;
          }
        }
      }
    }
  }

  update() {
    const uiState = this.cb.getUIState ? this.cb.getUIState() : { modalOpen: false, dialogueOpen: false };
    if (uiState.modalOpen || uiState.dialogueOpen) {
      this.keys.clear();
      this.clickTarget = null;
      this.stuckClickFrames = 0;
      this.walkTick = 0;
      document.getElementById('world-hint')?.classList.add('hidden');
      return;
    }

    const map = this.getCurrentMap();
    if (!this.canStandAt(map, this.px, this.py)) {
      this.ensureWalkablePosition(map);
    }

    let dx = 0, dy = 0;
    if (this.keys.has('left') || this.dpadDir === 'left') dx -= 1;
    if (this.keys.has('right') || this.dpadDir === 'right') dx += 1;
    if (this.keys.has('up') || this.dpadDir === 'up') dy -= 1;
    if (this.keys.has('down') || this.dpadDir === 'down') dy += 1;

    if (dx === 0 && dy === 0 && this.clickTarget) {
      const vx = this.clickTarget.x - this.px;
      const vy = this.clickTarget.y - this.py;
      const dist = Math.hypot(vx, vy);
      if (dist < 5) {
        this.clickTarget = null;
        this.stuckClickFrames = 0;
      } else {
        dx = vx / dist;
        dy = vy / dist;
      }
    }

    const speed = 3.2;
    if (dx !== 0 || dy !== 0) {
      const len = Math.hypot(dx, dy) || 1;
      const nx = this.px + (dx / len) * speed;
      const ny = this.py + (dy / len) * speed;
      const prevX = this.px;
      const prevY = this.py;
      if (this.canStandAt(map, nx, this.py)) this.px = nx;
      if (this.canStandAt(map, this.px, ny)) this.py = ny;

      if (this.clickTarget && Math.abs(this.px - prevX) < 0.05 && Math.abs(this.py - prevY) < 0.05) {
        this.stuckClickFrames++;
        if (this.stuckClickFrames > 12) {
          this.clickTarget = null;
          this.stuckClickFrames = 0;
        }
      } else {
        this.stuckClickFrames = 0;
      }

      if (Math.abs(dx) > Math.abs(dy)) this.dir = dx < 0 ? 'left' : 'right';
      else this.dir = dy < 0 ? 'up' : 'down';
      this.walkTick++;
      this.idleTicks = 0;
      if (this.walkTick % 14 === 0) audio.playSfx('step');
      store.state.worldPos.x = Math.floor(this.px / TILE);
      store.state.worldPos.y = Math.floor(this.py / TILE);
    } else {
      this.walkTick = 0;
      this.idleTicks++;
      this.stuckClickFrames = 0;
    }

    // Meow smoothly follows
    const mdx = this.px - 26 - this.meowX;
    const mdy = this.py + 4 - this.meowY;
    if (Math.hypot(mdx, mdy) > 24) {
      this.meowX += mdx * 0.08;
      this.meowY += mdy * 0.08;
    }

    // Check Rest spots (reset tilt silently)
    const tx = Math.floor(this.px / TILE);
    const ty = Math.floor(this.py / TILE);
    this.atRestSpot = !!map.restSpots?.some(r => Math.abs(r.x - tx) <= 1 && Math.abs(r.y - ty) <= 1);
    if (this.atRestSpot && store.state.tilt > 0) {
      store.resetTilt();
      this.cb.onToast('🪑 کنار فواره/نیمکت نفسی تازه کردی و عصبانیتت (تیلت) صفر شد.');
      this.cb.onRefreshHUD();
    }

    // Find nearest interactable
    this.nearestTarget = this.findNearestInteractable(map);
    const hint = document.getElementById('world-hint');
    if (hint) {
      if (this.nearestTarget) {
        const maskActive = Date.now() < this.maskUntil;
        const lbl = (maskActive && this.nearestTarget.kind === 'npc')
          ? 'گوینده‌ی ناشناس (کلید E / Space)'
          : `${this.nearestTarget.label || this.nearestTarget.name} — (E / کلیک)`;
        hint.textContent = lbl;
        hint.classList.remove('hidden');
      } else {
        hint.classList.add('hidden');
      }
    }

    // Contextual single tool prompt (Sec 3.4)
    const ctxBtn = document.getElementById('ctx-tool-btn');
    if (ctxBtn) {
      const s = store.state;
      const unlocked = s.unlockedTools || [];
      if (s.tilt >= 40 && (unlocked.includes('T') || s.settings?.qaMode)) {
        ctxBtn.textContent = '⏳ ساعت جیبی (-۳۰ عصبانیت)';
        ctxBtn.classList.remove('hidden');
        ctxBtn.onclick = () => this.activateTool('T');
      } else if (this.nearestTarget?.kind === 'npc' && (unlocked.includes('Z') || s.settings?.qaMode)) {
        ctxBtn.textContent = '🔍 عینک احتمال روی این فرد';
        ctxBtn.classList.remove('hidden');
        ctxBtn.onclick = () => this.activateTool('Z');
      } else {
        ctxBtn.classList.add('hidden');
        ctxBtn.onclick = null;
      }
    }
  }

  findEntityAtTile(map, tx, ty) {
    const p = map.portals?.find(o => Math.abs(o.x - tx) <= 1 && Math.abs(o.y - ty) <= 1);
    if (p) return { kind: 'portal', ...p };
    const ob = map.objects?.find(o => Math.abs(o.x - tx) <= 1 && Math.abs(o.y - ty) <= 1);
    if (ob) return { kind: 'object', ...ob };
    const np = map.npcs?.find(n => Math.abs(n.x - tx) <= 1 && Math.abs(n.y - ty) <= 1);
    if (np) return { kind: 'npc', ...np };
    return null;
  }

  findNearestInteractable(map) {
    let best = null;
    let bestDist = 72;
    const candidates = [
      ...(map.portals || []).map(o => ({ kind: 'portal', ...o })),
      ...(map.objects || []).map(o => ({ kind: 'object', ...o })),
      ...(map.npcs || []).map(o => ({ kind: 'npc', ...o }))
    ];
    for (const c of candidates) {
      const cx = c.x * TILE + 16;
      const cy = c.y * TILE + 16;
      const d = Math.hypot(cx - this.px, cy - this.py);
      if (d < bestDist) {
        bestDist = d;
        best = c;
      }
    }
    return best;
  }

  triggerInteract() {
    if (this.nearestTarget) {
      this.handleInteractionTarget(this.nearestTarget);
    } else {
      const now = Date.now();
      if (now - this.lastNoTargetToastAt > 2500) {
        this.lastNoTargetToastAt = now;
        this.cb.onToast('نزدیک یه در، صندوق یا شهروند برو و بعد E (یا Space) رو بزن!');
      }
    }
  }

  handleInteractionTarget(target) {
    audio.playSfx('click');
    if (target.kind === 'portal') {
      if (target.chapterLock && !store.isUnlocked(target.chapterLock)) {
        this.cb.onPortalLocked(target);
        return;
      }
      audio.playSfx('door');
      this.setMap(target.target, target.spawnX, target.spawnY);
      this.cb.onInteract({ kind: 'entered_map', mapId: target.target });
    } else {
      this.cb.onInteract(target);
    }
  }

  getCamera(map) {
    const mapW = map.grid[0].length * TILE;
    const mapH = map.grid.length * TILE;
    let cx = Math.round(this.px - BASE_W / 2);
    let cy = Math.round(this.py - BASE_H / 2);
    cx = Math.max(0, Math.min(Math.max(0, mapW - BASE_W), cx));
    cy = Math.max(0, Math.min(Math.max(0, mapH - BASE_H), cy));
    return { x: cx, y: cy };
  }

  isObjectCompleted(o) {
    if (o.type === 'stage') return store.isStageCompleted(o.chapter, o.stage);
    if (o.type === 'tower_floor') return store.isTowerFloorCompleted(o.floor);
    if (o.type === 'prologue_poker') return !!store.state.prologueDone;
    return false;
  }

  render() {
    const ctx = this.ctx;
    const map = this.getCurrentMap();
    const theme = getTheme(map.id);
    const cam = this.getCamera(map);
    const now = Date.now();
    const glassOn = now < this.glassUntil;
    const maskOn = now < this.maskUntil;
    const hasBuildings = !!(map.buildings && map.buildings.length);

    document.getElementById('btn-tool-Z')?.classList.toggle('active', glassOn);
    document.getElementById('btn-tool-N')?.classList.toggle('active', maskOn);
    document.getElementById('canvas-frame')?.classList.toggle('glass-active', glassOn);

    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = '#0a0e18';
    ctx.fillRect(0, 0, BASE_W, BASE_H);

    const startCol = Math.floor(cam.x / TILE);
    const endCol = Math.min(map.grid[0].length - 1, startCol + Math.ceil(BASE_W / TILE) + 1);
    const startRow = Math.floor(cam.y / TILE);
    const endRow = Math.min(map.grid.length - 1, startRow + Math.ceil(BASE_H / TILE) + 1);

    for (let r = startRow; r <= endRow; r++) {
      for (let c = startCol; c <= endCol; c++) {
        drawTile(ctx, map.grid[r][c], c * TILE - cam.x, r * TILE - cam.y, theme, this.tick, hasBuildings);
      }
    }

    // Overworld Pixel-Art Buildings + Dimming & Lock Requirement Pill + Completion Checkmarks (Sec 3.4)
    if (hasBuildings) {
      map.buildings.forEach(b => {
        const bx = b.x * TILE - cam.x;
        const by = b.y * TILE - cam.y;
        const bw = b.w * TILE;
        const bh = b.h * TILE;
        const done = store.isBuildingCompleted(b.id);
        const unlocked = b.chapterLock ? store.isUnlocked(b.chapterLock) : true;

        ctx.save();
        if (!unlocked) ctx.globalAlpha = 0.48;
        drawBuildingSprite(ctx, b.sprite, bx, by, bw, bh);
        ctx.restore();

        if (!unlocked && b.chapterLock) {
          const req = store.requiredStarsFor(b.chapterLock);
          const lbl = `🔒 ${req}★ لازم`;
          ctx.save();
          ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
          ctx.strokeStyle = '#ef4444';
          ctx.lineWidth = 1;
          const pw = 66;
          const pxBox = bx + bw / 2 - pw / 2;
          const pyBox = by - 8;
          ctx.fillRect(pxBox, pyBox, pw, 16);
          ctx.strokeRect(pxBox, pyBox, pw, 16);
          ctx.fillStyle = '#fecaca';
          ctx.font = 'bold 9px Vazirmatn, sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(lbl, bx + bw / 2, pyBox + 8.5);
          ctx.restore();
        } else {
          drawStatusBadge(ctx, bx + bw / 2, by + 4, done ? 'done' : 'open', this.tick);
        }
      });
    }

    // Portal badges (for interiors & exits)
    (map.portals || []).forEach(p => {
      if (hasBuildings) return; // building roofs already show status badge in Overworld
      const px = p.x * TILE + 16 - cam.x;
      const py = p.y * TILE + 6 - cam.y;
      const locked = p.chapterLock && !store.isUnlocked(p.chapterLock);
      drawStatusBadge(ctx, px, py, locked ? 'locked' : 'open', this.tick);
    });

    // Interactive objects: Chests (closed+! vs open+✓) or Scrolls
    (map.objects || []).forEach(o => {
      const ox = o.x * TILE + 16 - cam.x;
      const oy = o.y * TILE + 16 - cam.y;
      const completed = this.isObjectCompleted(o);
      const kind = o.spriteKind || (o.type === 'shelf_guides' || o.type === 'claims_board' ? 'scroll' : 'chest');
      drawMissionObject(ctx, kind, ox, oy, completed, this.tick);
    });

    // NPCs with real character sprites + Side Quest Checkmarks
    (map.npcs || []).forEach(n => {
      const nx = n.x * TILE + 16 - cam.x;
      const ny = n.y * TILE + 20 - cam.y;
      drawCharacter(ctx, nx, ny, {
        spriteKey: n.spriteKey || 'npc_boy_down',
        anon: maskOn,
        highlight: glassOn,
        tick: this.tick
      });
      if (n.sideQuest) {
        const sqDone = store.isSideQuestCompleted(n.sideQuest);
        drawStatusBadge(ctx, nx, ny - 42, sqDone ? 'done' : 'quest', this.tick);
      }
      if (glassOn) {
        const p = typeof n.bubbleP === 'number' ? n.bubbleP : 80;
        const barY = n.sideQuest ? ny - 64 : ny - 52;
        ctx.save();
        ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
        ctx.fillRect(nx - 24, barY, 48, 17);
        ctx.strokeStyle = p >= 90 ? '#ef4444' : '#38bdf8';
        ctx.lineWidth = 1;
        ctx.strokeRect(nx - 24, barY, 48, 17);
        ctx.fillStyle = '#f8fafc';
        ctx.font = 'bold 9px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.fillText(`${p}%`, nx, barY + 1);
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(nx - 20, barY + 11, 40, 4);
        ctx.fillStyle = p >= 90 ? '#ef4444' : '#38c172';
        ctx.fillRect(nx - 20, barY + 11, Math.round(40 * (p / 100)), 4);
        ctx.restore();
      }
    });

    // 3-Pose Black Cat Follower (walk / sit / sleep) + equipped bell
    const eqCosmetics = store.state.equippedCosmetics || [];
    let catMode = 'walk';
    if (this.walkTick > 0) catMode = 'walk';
    else if (this.atRestSpot || this.idleTicks > 180) catMode = 'sleep';
    else if (this.idleTicks > 20) catMode = 'sit';
    drawMeow(ctx, this.meowX - cam.x, this.meowY - cam.y, this.tick, catMode, this.dir, eqCosmetics);

    // Player Hero + equipped wearables
    const wf = this.walkTick > 0 ? Math.floor(this.walkTick / 6) % 4 : 0;
    drawCharacter(ctx, this.px - cam.x, this.py - cam.y, {
      styleIdx: store.state.heroStyleIdx || 0,
      colorIdx: store.state.heroColorIdx ?? 7,
      dir: this.dir,
      walkFrame: wf,
      tick: this.tick,
      cosmetics: eqCosmetics
    });

    // Glowing Golden Directional Arrow toward Persistent Objective (Overworld outside buildings only, Sec 3.2)
    if (hasBuildings) {
      const goal = store.getNextGoalInfo();
      if (goal && typeof goal.overworldX === 'number' && typeof goal.overworldY === 'number') {
        const txPx = goal.overworldX * TILE + 16;
        const tyPx = goal.overworldY * TILE + 16;
        const dx = txPx - this.px;
        const dy = tyPx - this.py;
        const dist = Math.hypot(dx, dy);
        if (dist > 36) {
          const ang = Math.atan2(dy, dx);
          const pulse = 0.75 + 0.25 * Math.sin(this.tick * 0.14);
          const heroScreenX = this.px - cam.x;
          const heroScreenY = this.py - cam.y;
          const ax = heroScreenX + Math.cos(ang) * 34;
          const ay = heroScreenY + Math.sin(ang) * 34;
          ctx.save();
          ctx.translate(ax, ay);
          ctx.rotate(ang);
          ctx.globalAlpha = pulse;
          ctx.fillStyle = '#ffd166';
          ctx.strokeStyle = '#78350f';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(9, 0);
          ctx.lineTo(-5, -6);
          ctx.lineTo(-2, 0);
          ctx.lineTo(-5, 6);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
        // Highlight target doorway beacon
        const bx = txPx - cam.x;
        const by = tyPx - cam.y;
        const ringR = 14 + 3 * Math.sin(this.tick * 0.12);
        ctx.save();
        ctx.strokeStyle = 'rgba(255, 209, 102, 0.85)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(bx, by, ringR, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    }

    if (glassOn) {
      ctx.save();
      ctx.fillStyle = 'rgba(14, 116, 144, 0.86)';
      ctx.fillRect(BASE_W / 2 - 140, 6, 280, 20);
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(BASE_W / 2 - 140, 6, 280, 20);
      ctx.fillStyle = '#f0f9ff';
      ctx.font = 'bold 11px Vazirmatn, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('🔍 عینک احتمال فعال — درصد اطمینان واقعی شهروندان', BASE_W / 2, 16);
      ctx.restore();
    }
  }
}
