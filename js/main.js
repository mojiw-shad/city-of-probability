// Entry Point & Game Orchestrator — Boot, JSON Preload, 3 Save Slots, World Loop & Dispatchers
import { store } from './store.js';
import { createRng } from './rng.js';
import { audio } from './audio.js';
import { ui, COIN_HTML } from './ui.js';
import { preloadSprites } from './pixelArt.js';
import { WorldEngine } from './worldEngine.js';
import { startPrologueFlow, openProloguePoker, openCharacterCreator } from './minigames/prologue.js';
import { launchCh1Stage } from './minigames/ch1.js';
import { launchCh2Stage } from './minigames/ch2.js';
import { launchCh3Stage } from './minigames/ch3.js';
import { launchCh4Stage, getPickedGroup } from './minigames/ch4.js';
import { launchCh5Stage } from './minigames/ch5.js';
import { launchCh6Stage } from './minigames/ch6.js';
import { launchTowerFloor } from './minigames/tower.js';
import { openClaimsBoard, runSideQuest } from './minigames/common.js';

let world = null;
let deferredInstallPrompt = null;
const PWA_DISMISS_KEY = 'city_of_bets_pwa_dismissed';

function isStandaloneMode() {
  return window.matchMedia?.('(display-mode: standalone)').matches || window.navigator.standalone === true;
}

function showPWABanner(force = false) {
  const banner = document.getElementById('pwa-install-banner');
  if (!banner) return;
  if (isStandaloneMode()) {
    if (force) ui.toast('✓ بازی همین الان هم به شکل وب‌اپلیکیشن روی گوشیت نصبه!');
    banner.classList.add('hidden');
    return;
  }

  let dismissed = false;
  try { dismissed = localStorage.getItem(PWA_DISMISS_KEY) === '1'; } catch { /* ignore */ }
  if (!force && dismissed) return;

  const ua = navigator.userAgent || '';
  const isIOS = /iphone|ipad|ipod/i.test(ua);
  const isMobileViewport = /android|iphone|ipad|ipod|mobile/i.test(ua) || window.innerWidth <= 820;
  if (!force && !isMobileViewport && !deferredInstallPrompt) return;

  let actionHtml = '';
  let stepsHtml = '';
  if (deferredInstallPrompt) {
    actionHtml = `<button class="btn btn-sm btn-primary" style="flex:1" id="pwa-install-btn">📲 افزودن به صفحه‌ی اصلی (نصب)</button>`;
  } else if (isIOS) {
    stepsHtml = `
      <div class="pwa-banner-steps">
        <div>۱. پایین صفحه دکمه‌ی اشتراک‌گذاری (<b>Share ⬆️</b>) رو بزن</div>
        <div>۲. گزینه‌ی <b>Add to Home Screen</b> (افزودن به صفحه‌ی اصلی) رو انتخاب کن</div>
      </div>
    `;
  } else {
    stepsHtml = `
      <div class="pwa-banner-steps">
        از منوی مرورگر (<b>⋮</b> یا <b>⬆️</b>) گزینه‌ی <b>Add to Home screen</b> یا <b>Install app</b> رو بزن تا آیکون بازی بیاد روی گوشیت.
      </div>
    `;
  }

  banner.innerHTML = `
    <div class="pwa-banner-top">
      <img src="assets/icons/icon-192.png" alt="City of Bets" class="pwa-banner-icon" />
      <div style="flex:1;min-width:0">
        <div class="pwa-banner-title">📲 نصب وب‌اپلیکیشن City of Bets</div>
        <div class="pwa-banner-desc">برای تجربه‌ی تمام‌صفحه، بدون نوار مرورگر و دسترسى سريع مثل اپ، بازی رو به صفحه‌ی اصلی اضافه کن!</div>
      </div>
    </div>
    ${stepsHtml}
    <div class="pwa-banner-actions">
      ${actionHtml}
      <button class="btn btn-sm" id="pwa-close-btn">متوجه شدم / بعداً ✕</button>
    </div>
  `;
  banner.classList.remove('hidden');

  const closeBanner = (remember = true) => {
    banner.classList.add('hidden');
    if (remember) {
      try { localStorage.setItem(PWA_DISMISS_KEY, '1'); } catch { /* ignore */ }
    }
  };

  document.getElementById('pwa-close-btn').onclick = () => closeBanner(true);
  const instBtn = document.getElementById('pwa-install-btn');
  if (instBtn && deferredInstallPrompt) {
    instBtn.onclick = async () => {
      try {
        await deferredInstallPrompt.prompt();
        const choice = await deferredInstallPrompt.userChoice;
        if (choice?.outcome === 'accepted') {
          closeBanner(true);
          ui.toast('✓ وب‌اپلیکیشن City of Bets به صفحه‌ی اصلی اضافه شد!');
        }
      } catch {
        closeBanner(false);
      }
      deferredInstallPrompt = null;
    };
  }
}

function initPWA() {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    showPWABanner(false);
  });
  window.addEventListener('appinstalled', () => {
    deferredInstallPrompt = null;
    try { localStorage.setItem(PWA_DISMISS_KEY, '1'); } catch { /* ignore */ }
    document.getElementById('pwa-install-banner')?.classList.add('hidden');
    ui.toast('✓ نصب کامل شد! از این به بعد از آیکون City of Bets بازش کن.');
  });
}

async function preloadGameData() {
  const files = {
    claims: 'data/claims.json',
    concepts: 'data/concepts.json',
    ch1: 'data/chapter1.json',
    ch2: 'data/chapter2.json',
    ch3: 'data/chapter3.json',
    ch4: 'data/chapter4.json',
    ch5: 'data/chapter5.json',
    ch6: 'data/chapter6.json',
    assessment: 'data/assessment.json'
  };
  const entries = await Promise.all(
    Object.entries(files).map(async ([k, url]) => {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`Failed loading ${url}`);
      return [k, await res.json()];
    })
  );
  window.GAME_DATA = Object.fromEntries(entries);
}

function showTitleScreen() {
  if (world) world.paused = true;
  document.getElementById('hud')?.classList.add('hidden');
  document.getElementById('quest-strip')?.classList.add('hidden');
  const slots = store.listSlots();

  ui.openModal(`
    <div class="title-hero">
      <img src="assets/icons/icon-192.png" class="title-logo-img" alt="City of Bets" />
      <h1 class="title-logo">شهر احتمال <span style="font-size:14px;color:#cbd5e1">(نسخه‌ی ۲)</span></h1>
    </div>

    <div class="intro-pitch-box">
      <div class="intro-big-headline">این یک بازی نیست، یک کتابه!</div>
      <div class="intro-sub-headline">
        به‌جای اینکه کتاب <strong>«تفکر نامطمئن» آنی دوک</strong> رو بخونی، بازیش می‌کنی و کامل یادش می‌گیری!
      </div>
      <div class="intro-slogan-pill">📖 کتاب رو نخون، بازیش کن!</div>
      <div class="intro-takeaway">
        توی این کتاب یاد می‌گیریم چطوری وسط شک و احتمال تصمیم‌های بهتری بگیریم تا بعداً حسرت نخوریم.
      </div>
    </div>

    <div style="margin-bottom:14px">
      ${slots.map(sl => `
        <div class="slot-card">
          <div>
            <strong>خانه‌ی ذخیره ${sl.slot + 1} ${sl.empty ? '(خالی)' : `— ★ ${sl.stars}/18 | 🃏 ${sl.cards || 0}/32 | ${COIN_HTML} ${sl.coins}`}</strong>
            <div style="font-size:12px;color:#b6c2dc">
              ${sl.empty ? 'شروع فوری در کمتر از ۲۰ ثانیه' : `${sl.prologueDone ? 'وارد شهر شده' : 'در ایستگاه قطار'}${sl.ending ? ` | پایان: ${sl.ending}` : ''}`}
            </div>
          </div>
          <div style="display:flex;gap:8px">
            <button class="btn btn-sm btn-primary" data-play="${sl.slot}">
              ${sl.empty ? 'شروع تازه ◀' : 'ادامه ◀'}
            </button>
            ${!sl.empty ? `<button class="btn btn-sm btn-danger" data-del="${sl.slot}" title="پاک کردن این خانه‌ی ذخیره">🗑️</button>` : ''}
          </div>
        </div>
      `).join('')}
    </div>

    <div class="card-box" style="font-size:12.5px;line-height:1.9;color:#cbd5e1;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">
      <div><strong>🎮 کنترل‌ها:</strong> جهت / WASD / لمس • گفتگو و ورود: <b>E</b> • نقشه: <b>M</b> • کارت‌ها: <b>B</b> • پرونده: <b>C</b></div>
      <button class="btn btn-sm" data-share-game>📤 معرفی بازی به دوستان</button>
    </div>
  `, 'title');

  ui.bindShareButtons();

  document.querySelectorAll('[data-play]').forEach(b => b.onclick = () => {
    const idx = Number(b.dataset.play);
    audio.ensureCtx();
    const res = store.loadSlot(idx);
    startSession(!!res?.isExisting);
  });
  document.querySelectorAll('[data-del]').forEach(b => b.onclick = () => {
    const idx = Number(b.dataset.del);
    store.deleteSlot(idx);
    showTitleScreen();
  });
}

function startSession(isExisting = false) {
  ui.closeModal();
  if (world) world.paused = false;
  ui.refreshHUD();
  audio.startMusic(store.state.worldPos?.map === 'overworld' ? 'plaza' : 'station');
  const pos = store.state.worldPos || { map: 'station', x: 9, y: 8 };
  world.setMap(pos.map, pos.x, pos.y);

  if (!store.state.prologueDone && store.state.prologueStage === 0) {
    startPrologueFlow(world);
  } else if (isExisting && store.state.prologueDone) {
    setTimeout(() => {
      ui.showReturnCard((goal) => {
        world.setMap(goal.mapId, goal.spawnX, goal.spawnY);
        ui.refreshHUD();
      });
    }, 250);
  }
}

function handleWorldInteraction(target) {
  if (!target) return;
  if (target.kind === 'entered_map') {
    store.resolvePendingBets();
    ui.refreshHUD();
    if (target.mapId === 'overworld' && store.state.prologueDone) {
      ui.toast('به میدان شهر رسیدی! وسط میدان تابلوی خبرها (📋) هست؛ می‌تونی با شهروندها صحبت کنی یا بری داخل دادگاه فصل ۱ (سمت چپ).');
    }
    return;
  }

  if (target.type === 'claims_board') {
    openClaimsBoard();
    return;
  }
  if (target.type === 'cosmetic_shop') {
    ui.openCosmeticShop();
    return;
  }
  if (target.type === 'shelf_guides') {
    ui.openCodex();
    return;
  }
  if (target.type === 'prologue_poker') {
    if (!store.state.prologueDone) startPrologueFlow(world);
    else openProloguePoker(world);
    return;
  }
  if (target.type === 'stage') {
    const refresh = () => ui.refreshHUD();
    if (target.chapter === 1) launchCh1Stage(target.stage, refresh);
    else if (target.chapter === 2) launchCh2Stage(target.stage, refresh);
    else if (target.chapter === 3) launchCh3Stage(target.stage, refresh);
    else if (target.chapter === 4) launchCh4Stage(target.stage, refresh);
    else if (target.chapter === 5) launchCh5Stage(target.stage, refresh);
    else if (target.chapter === 6) launchCh6Stage(target.stage, refresh);
    return;
  }
  if (target.type === 'tower_floor') {
    launchTowerFloor(target.floor, () => ui.refreshHUD());
    return;
  }
  if (target.sideQuest) {
    runSideQuest(target.sideQuest);
    return;
  }

  // NPC dialogues
  if (target.action === 'prologue_talk') {
    if (!store.state.prologueDone) startPrologueFlow(world);
    else ui.showDialogue([
      { speaker: 'خانم سکه', avatar: 'COIN', text: 'من نمی‌گم حق با کیه؛ می‌پرسم با چه احتمالی! از درِ پایین برو توی میدان شهر، با آدم‌ها حرف بزن و برو داخل دادگاه فصل ۱.', meowTip: 'فواره‌ی وسط میدان و نیمکت‌ها عصبانیت (تیلت) رو صفر می‌کنن!' }
    ]);
    return;
  }

  const lines = {
    npc_ch1_tina: [{ speaker: 'تینا', avatar: '📋', text: 'خوش اومدی! قاضی اینجا یه عادت عجیب داره: هر کی نتیجه‌ش بد شده رو مقصر می‌دونه. توی میزهای این سالن یاد می‌گیری کیفیتِ یه تصمیم رو با اطلاعاتِ همون روزش بسنجی، نه با آخرِ داستان!', meowTip: 'توی بازی ۱.۱ حتی اگه نتیجه‌ش بد بود، باز ببین آیا قبلش کار درست رو انجام داده بوده یا نه!' }],
    npc_ch1_judge: [{ speaker: 'قاضی حاصلی', avatar: '⚖️', text: 'نتیجه که بد درومد، یعنی تصمیمِ احمقانه‌ای گرفتی! تمام!... مگر اینکه توی میزِ وسط سالن بتونی از پرونده‌ی کافه‌ی خودت دفاع کنی!' }],
    npc_ch2_parvin: [{ speaker: 'دکتر پروین', avatar: '🧪', text: 'آدم‌ها وقتی می‌گن «مطمئنم»، معلوم نیست ۷۰٪ مطمئنن یا ۹۹٪! توی اتاق‌های اینجا یاد می‌گیری به جای کلمه‌ی کلی، درصد و بازه‌ی عددی بدی.' }],
    npc_ch2_sari: [{ speaker: 'آقای سریع', avatar: '🎙️', text: 'زود باش همین الان خبر رو باور کن! حوصله‌ی بررسی و شک کردن نداریم!' }],
    npc_ch3_livan: [{ speaker: 'آقای لیوان', avatar: '☕', text: 'به کافه‌ی بلورین خوش اومدی! اینجا یاد می‌گیری چطور بعد از هر برد یا باخت، سهم شانس رو از سهم کارهای خودت جدا کنی تا واقعاً پیشرفت کنی.' }],
    npc_ch4_coin: [{ speaker: 'خانم سکه', avatar: 'COIN', text: 'اینجا خانه‌ی دوستانه! اول برای خودت ۳ تا هم‌تیمی انتخاب کن؛ حواست باشه دوستی که فقط الکی بهت بگه «عالیه» کمکِ خوبی برای تصمیم‌گیری نیست!' }],
    npc_ch5_ima: [{ speaker: 'استاد ایما', avatar: '🎩', text: 'همه‌ی شهر فکر می‌کنن شعبده‌م واقعیه! اگه می‌خوای بفهمی کلک کار کجاست، اول چهار درِ اینجا رو بگذرون و بعد بیا پای میزِ آخر.' }],
    npc_ch5_torsh: [{ speaker: 'آقای ترشرو', avatar: '😠', text: 'من قبل از اینکه کافه بزنی بهت اخطار دادم اجاره‌ش خیلی سنگینه! ولی چون از قیافه و اخلاقِ تندم خوشت نیومد گوش ندادی!' }],
    npc_ch6_aghrabe: [{ speaker: 'آقای عقربه', avatar: '🕰️', text: 'آقای حتماً می‌خواد زمان رو همین الان متوقف کنه تا هیچ‌کس از آینده نترسه. توی این طبقه‌ها یاد می‌گیری با زمان دوست بشی و قبل از عصبانی شدن قانون بذاری!' }],
    npc_tower_def: [{ speaker: 'آقای حتماً', avatar: '🎩', text: 'من همیشه ۱۰۰٪ مطمئنم! طبقه‌های ۱، ۲ و ۳ اینجا رو رد کن تا ببینم واقعاً جرئت داری بگی «نمی‌دونم» یا تسلیمِ یقینِ من می‌شی.' }]
  };

  if (target.action && lines[target.action]) {
    ui.showDialogue(lines[target.action]);
  }
}

function openGroupHintOverlay() {
  const members = getPickedGroup();
  const q = store.state.groupQ ?? 60;
  const pCorrect = 0.5 + 0.4 * (q / 100);
  const rng = createRng('group_hint_H');
  const accurate = rng.chance(pCorrect);
  const lines = members.map(m => {
    if (!accurate && m.D < 5) return `${m.icon} ${m.name}: نگران نباش، همین کار خوبه و نیازی به فکر زیاد نیست! (نظرِ فقط موافق)`;
    return `${m.icon} ${m.name}: قبل از انتخاب، یه لحظه فکر کن احتمال واقعی چقدره و اگه شکست خورد ممکنه از کجا باشه؟ (شانسِ درست بودن راهنمایی گروه: ${Math.round(pCorrect * 100)}٪)`;
  });
  ui.showDialogue([
    { speaker: `مشورت با گروه دوستان (کیفیت تیم: ${q} از ۱۰۰)`, avatar: '👥', text: lines.join('\n') }
  ]);
}

function toggleOverlay(code) {
  if (ui.activeModalType === 'title') return;
  if (ui.isModalOpen() && (ui.activeModalType === 'gameplay' || ui.activeModalType === 'game') && code !== 'ESC') {
    ui.toast('اول بازی فعلی را ببند یا تمام کن.');
    return;
  }

  if (code === 'J') {
    if (ui.activeModalType === 'journal') ui.closeModal();
    else ui.openJournal();
  } else if (code === 'B') {
    if (ui.activeModalType === 'guides') ui.closeModal();
    else ui.openCodex();
  } else if (code === 'M') {
    if (ui.activeModalType === 'map') ui.closeModal();
    else ui.openCityMap((m, x, y) => {
      world.setMap(m, x, y);
      ui.refreshHUD();
    });
  } else if (code === 'C') {
    if (ui.activeModalType === 'caseboard') ui.closeModal();
    else ui.openCaseboard((m, x, y) => {
      world.setMap(m, x, y);
      ui.refreshHUD();
    });
  } else if (code === 'ESC') {
    if (ui.isModalOpen()) {
      ui.closeModal();
    } else {
      ui.openPauseMenu({
        onReport: () => ui.openLearningReport(),
        onTitle: () => showTitleScreen(),
        onInstallApp: () => showPWABanner(true),
        onContinueStory: (goal) => {
          world.setMap(goal.mapId, goal.spawnX, goal.spawnY);
          ui.refreshHUD();
        },
        onCustomize: () => openCharacterCreator(() => ui.refreshHUD())
      });
    }
  } else if (code === 'H') {
    openGroupHintOverlay();
  }
}

function wireHUDButtons() {
  const bindBtn = (id, fn) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.onclick = () => {
      el.blur();
      fn();
    };
  };

  bindBtn('btn-tool-Z', () => world.activateTool('Z'));
  bindBtn('btn-tool-J', () => toggleOverlay('J'));
  bindBtn('btn-tool-B', () => toggleOverlay('B'));
  bindBtn('btn-tool-H', () => world.activateTool('H'));
  bindBtn('btn-tool-N', () => world.activateTool('N'));
  bindBtn('btn-tool-T', () => world.activateTool('T'));
  bindBtn('btn-caseboard', () => toggleOverlay('C'));
  bindBtn('btn-map', () => toggleOverlay('M'));
  const strip = document.getElementById('quest-strip');
  if (strip) {
    strip.onclick = () => {
      strip.blur();
      toggleOverlay('C');
    };
    strip.onkeydown = (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        strip.blur();
        toggleOverlay('C');
      }
    };
  }
  bindBtn('btn-mute', () => {
    const bothMuted = store.state.settings.musicMute && store.state.settings.sfxMute;
    store.state.settings.musicMute = !bothMuted;
    store.state.settings.sfxMute = !bothMuted;
    audio.syncMute();
    store.save();
    ui.refreshHUD();
  });
  bindBtn('btn-pause', () => toggleOverlay('ESC'));
}

async function boot() {
  try {
    await Promise.all([preloadGameData(), preloadSprites()]);
    const canvas = document.getElementById('game-canvas');
    world = new WorldEngine(canvas, {
      onInteract: handleWorldInteraction,
      onPortalLocked: (portal) => {
        const req = store.requiredStarsFor(portal.chapterLock);
        ui.toast(`🔒 این در فعلاً قفله! برای باز شدنش حداقل به ${req} ستاره (★) نیاز داری (الان ${store.getTotalStars()} تا داری). مراحل یا آزمون ساختمون قبلی رو بازی کن تا ستاره بگیری.`);
        audio.playSfx('fail');
      },
      onToast: (m) => ui.toast(m),
      onRefreshHUD: () => ui.refreshHUD(),
      getUIState: () => ({
        modalOpen: ui.isModalOpen(),
        modalType: ui.activeModalType,
        dialogueOpen: ui.isDialogueOpen()
      }),
      onCloseModal: () => ui.closeModal(),
      onAdvanceDialogue: () => ui.advanceDialogue(),
      onPickDialogueChoice: (idx) => ui.pickDialogueChoice(idx),
      onOpenTool: (code) => toggleOverlay(code)
    });
    wireHUDButtons();
    store.subscribe((_, ev, payload) => {
      if (ev === 'boss' && payload?.passed) {
        ui.celebrate(`🗝️ سرنخ ${payload.chapter} پرونده‌ی کافه باز شد!`, 'توی پرونده‌ی کافه (کلید C) ببین چه رازی فاش شد');
        ui.refreshHUD();
      }
    });
    initPWA();
    world.start();
    showTitleScreen();
    setTimeout(() => showPWABanner(false), 1200);
  } catch (err) {
    ui.openModal(`<div class="feedback-banner bad"><strong>خطا در بارگذاری داده‌های بازی:</strong> ${err.message}</div>`);
  }
}

boot();
