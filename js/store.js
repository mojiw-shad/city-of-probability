// Persistent Store v2 — Educational Formulas, Real 5-Axis Tracking, Codex Cards & Telemetry
import { createRng } from './rng.js';

export const SAVE_VERSION = 2;
export const SLOT_KEYS = ['city_of_prob_slot_1', 'city_of_prob_slot_2', 'city_of_prob_slot_3'];

export const CHAPTER_WEIGHTS = {
  1: { '1.1': 0.30, '1.2': 0.15, '1.3': 0.25, 'boss': 0.30 },
  2: { '2.1': 0.15, '2.2': 0.15, '2.3': 0.25, '2.4': 0.20, 'boss': 0.25 },
  3: { '3.1': 0.35, '3.2': 0.20, '3.3': 0.15, 'boss': 0.30 },
  4: { '4.1': 0.25, '4.2': 0.25, '4.3': 0.15, '4.4': 0.10, 'boss': 0.25 },
  5: { '5.1': 0.15, '5.2': 0.15, '5.3': 0.15, '5.4': 0.20, 'boss': 0.35 },
  6: { '6.1': 0.10, '6.2': 0.10, '6.3': 0.15, '6.4': 0.20, '6.5': 0.10, '6.6': 0.15, '6.7': 0.05, 'boss': 0.15 }
};

export const CHAPTER_TOOLS = {
  1: 'Z',
  2: 'J',
  4: 'H',
  5: 'N',
  6: 'T'
};

export const SWEAR_PATTERNS = [
  'همیشه',
  'هرگز',
  'می‌دونستم',
  'میدونستم',
  'می‌دانستم',
  'میدانستم',
  'حتماً',
  'حتما',
  'قطعاً',
  'قطعا',
  'نباید می‌کردم',
  'نباید میکردم',
  'بی‌شک',
  'بی شک'
];

export const COSMETICS = [
  { id: 'hat_blue', name: 'کلاه کارآگاهی سرمه‌ای', price: 25, badge: '🧢', target: 'hero', desc: 'روی سر کاراکتر توی شهر دیده می‌شه' },
  { id: 'scarf_gold', name: 'شال‌گردن طلایی بینش', price: 35, badge: '🧣', target: 'hero', desc: 'شال طلایی همراه کاراکتر' },
  { id: 'cat_bell', name: 'زنگوله نقره‌ای میو', price: 30, badge: '🔔', target: 'cat', desc: 'روی قلاده‌ی گربه‌ی سیاه (میو)' },
  { id: 'coat_teal', name: 'شنل برج ساعت', price: 45, badge: '🧥', target: 'hero', desc: 'شنل فیروزه‌ای شیک' }
];

export const MYSTERY_CLUES = [
  {
    chapter: 1,
    title: 'سرنخ ۱: پرونده‌ی روز امضا',
    source: 'فصل ۱ — دادگاه نتیجه‌ها',
    hook: 'بفهم تصمیم افتتاح کافه دیوانگی بود یا بدشانسی!',
    reveal: 'روز امضا با اطلاعات همان روز شانس کافه منطقی بود (احتمال شکست غیرعادی ۳۵٪). قاضی تصمیم دیروز را با نتیجه‌ی امروز قضاوت کرد.'
  },
  {
    chapter: 2,
    title: 'سرنخ ۲: دفترچه‌ی مشتری‌ها',
    source: 'فصل ۲ — رادیو و ورزشگاه',
    hook: 'چرا روی صف طولانی کافه «حتماً» بسته بودی؟',
    reveal: 'به‌جای بازه‌ی «۴۰ تا ۱۱۰ مشتری»، روی خوش‌بینی ۱۰۰٪ قفل کرده بودی و شایعه‌ها را بی‌پرسش باور کردی.'
  },
  {
    chapter: 3,
    title: 'سرنخ ۳: فاکتورهای سه ماه اول',
    source: 'فصل ۳ — کافه‌ی بلورین',
    hook: 'بسته شدن کافه شانس بود یا تصمیم خودت؟',
    reveal: 'حدود ۴۰٪ بدشانسی بود (حفاری خیابان) و حدود ۴۰٪ انتخاب خودت که منوی صبحانه اضافه نکردی!'
  },
  {
    chapter: 4,
    title: 'سرنخ ۴: پیام‌های گروه دوستان',
    source: 'فصل ۴ — خانه‌ی دوستان',
    hook: 'چرا دوست‌هات قبل از ضرر جلوت رو نگرفتن؟',
    reveal: 'هم‌تیمی‌ات فقط تعارف می‌کرد و می‌گفت «عالیه»؛ کسی مخالفت منصفانه نداشت.'
  },
  {
    chapter: 5,
    title: 'سرنخ ۵: برگه‌ی هشدار مچاله',
    source: 'فصل ۵ — تئاتر جادوگر',
    hook: 'کی بهت اخطار داد ولی از قیافه‌اش خوشت نیومد؟',
    reveal: 'آقای ترشرو ۴ ماه قبل هشدار اجاره‌ی سنگین داد، اما چون از لحنش بدت آمد گوش ندادی!'
  },
  {
    chapter: 6,
    title: 'سرنخ ۶: قانون خط قرمز خروج',
    source: 'فصل ۶ — برج ساعت',
    hook: 'چرا ۳ ماه دیرتر جلوی ضرر رو گرفتی؟',
    reveal: 'قبل از شروع قاعده‌ی خروج ننوشته بودی؛ بعد از اولین ضرر از روی هیجان ماندی.'
  }
];

export const SPECIAL_CARDS = [
  { id: 'first_clue', title: 'کارت ویژه: اولین قدم', desc: 'اولین بازی یا مرحله را کامل کن', icon: '🔎', rewardCoins: 15 },
  { id: 'fashion_meow', title: 'کارت ویژه: استایل میو', desc: 'یک لباس یا زنگوله بخر و بپوش', icon: '🎩', rewardCoins: 15 },
  { id: 'bet_scholar', title: 'کارت ویژه: شرط‌نگار دقیق', desc: 'حداقل ۳ پیش‌بینی در دفتر شرط‌ها ثبت کن', icon: '📒', rewardCoins: 20 },
  { id: 'half_mystery', title: 'کارت ویژه: نیمه‌ی راز کافه', desc: '۳ سرنخ از ۶ سرنخ کافه را پیدا کن', icon: '🗝️', rewardCoins: 40 },
  { id: 'star_collector', title: 'کارت ویژه: ۶ ستاره', desc: 'حداقل ۶ ستاره (★) جمع کن', icon: '🌟', rewardCoins: 30 },
  { id: 'codex_half', title: 'کارت ویژه: نیمی از کتاب', desc: 'حداقل ۱۶ کارت مفهوم را باز کن', icon: '🃏', rewardCoins: 35 },
  { id: 'case_closed', title: 'کارت ویژه: پرونده بسته شد', desc: 'برج آقای حتماً را کامل کن', icon: '🏆', rewardCoins: 75 }
];

// Backward-compatible alias
export const ACHIEVEMENTS = SPECIAL_CARDS;

// Sec 9.4: convert Persian/Arabic digits, map Persian decimal separator '٫' -> '.', strip ',' / '٬' ONLY before exact 3 digits
export function normalizeNum(val) {
  if (typeof val === 'number') return val;
  if (!val && val !== 0) return NaN;
  let s = String(val)
    .replace(/[۰-۹]/g, d => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
    .replace(/[٠-٩]/g, d => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
    .trim()
    .replace(/\s+/g, '');
  if (!s) return NaN;
  // Convert Persian decimal separator to dot
  s = s.replace(/٫/g, '.');
  // Strip thousand separators (comma or Arabic thousands sep followed by exact 3 digits)
  s = s.replace(/[,٬](?=\d{3}(?!\d))/g, '');
  // If user still typed a single comma as decimal (e.g. "12,5"), treat it as decimal dot
  if (/^-?\d+,\d+$/.test(s)) s = s.replace(',', '.');
  return Number(s);
}

export function calcBrier(p, o) {
  return (p - o) ** 2;
}

export function calcCAL(bets) {
  const resolved = bets.filter(b => b.outcome === 0 || b.outcome === 1);
  if (!resolved.length) return 0;
  const meanBrier = resolved.reduce((sum, b) => sum + calcBrier(b.p, b.outcome), 0) / resolved.length;
  return Math.max(0, Math.round(100 * (1 - 4 * meanBrier)));
}

export function starsFromDQ(dq, assistUsed = false) {
  let stars = 0;
  if (dq >= 85) stars = 3;
  else if (dq >= 70) stars = 2;
  else if (dq >= 50) stars = 1;
  if (assistUsed && stars > 2) stars = 2;
  return stars;
}

export function calcWeightedDQ(chapter, stageScores) {
  const w = CHAPTER_WEIGHTS[chapter];
  if (!w) return 0;
  let total = 0;
  for (const [k, weight] of Object.entries(w)) {
    total += (Number(stageScores[k]) || 0) * weight;
  }
  return Math.round(total);
}

export function calcGroupQ(picked) {
  if (!picked || picked.length !== 3) return 0;
  const diversity = picked.filter(m => m.background !== 'A').length / 3;
  const avgD = picked.reduce((s, m) => s + m.D, 0) / 3;
  const avgA = picked.reduce((s, m) => s + m.A, 0) / 3;
  const avgO = picked.reduce((s, m) => s + m.O, 0) / 3;
  const sameAsHero = picked.filter(m => m.background === 'A').length;
  const echoPenalty = sameAsHero >= 2 ? 0.06 : 0;
  const raw = 100 * Math.max(0, 0.3 * diversity + 0.3 * (avgD / 10) + 0.3 * (avgA / 10) + 0.1 * (1 - avgO / 10) - echoPenalty);
  return Math.round(raw * 10) / 10;
}

export function calcIntervalScore(low, high, trueVal, scaleSpan) {
  const lo = Math.min(low, high);
  const hi = Math.max(low, high);
  if (trueVal < lo || trueVal > hi) return 0;
  const ratio = Math.min(1, (hi - lo) / Math.max(1, scaleSpan));
  return Math.max(0, Math.round(100 - ratio * 50));
}

export function calcFinalTowerScore(fl1, fl2, fl3) {
  return Math.round(0.30 * fl1 + 0.30 * fl2 + 0.40 * fl3);
}

export function detectSwearWord(text) {
  if (!text) return null;
  const normalized = String(text).replace(/\u200c/g, '‌');
  return SWEAR_PATTERNS.find(w => normalized.includes(w)) || null;
}

export function defaultState(slotIdx = 0) {
  return {
    save_version: SAVE_VERSION,
    slot: slotIdx,
    updatedAt: new Date().toISOString(),
    playerName: 'مسافر',
    heroStyleIdx: 0,
    heroColorIdx: 7,
    characterCustomized: false,
    prologueDone: false,
    prologueStage: 0, // 0: station poker -> 1: story pretest -> 2: overworld
    coins: 100,
    tilt: 0,
    jarCount: 0,
    unlockedTools: [], // Unlocked progressively by chapters (B Codex on first card; Ch1->Z, Ch2->J, Ch4->H, Ch5->N, Ch6->T)
    activeTool: null,
    cosmeticsOwned: [],
    equippedCosmetic: null,
    equippedCosmetics: [],
    streak: 0,
    achievements: [], // unlocked SPECIAL_CARDS ids
    codexUnlocked: [], // unlocked concept card IDs (up to 32)
    seenConcepts: [], // concept IDs whose pre-game card was already read once
    seenGestures: [], // gesture types already demonstrated ('swipe', 'drag', 'slider', 'timing', 'tap')
    lastSummary: 'سفر تازه شروع شد.',
    analyticsConsent: false,
    analytics: [],
    worldPos: { map: 'station', x: 9, y: 8 },
    chapters: {
      1: { stars: 0, dq: 0, stages: {}, fails: 0, streakFails: 0, assistMode: false, bossDone: false },
      2: { stars: 0, dq: 0, stages: {}, fails: 0, streakFails: 0, assistMode: false, bossDone: false },
      3: { stars: 0, dq: 0, stages: {}, fails: 0, streakFails: 0, assistMode: false, bossDone: false },
      4: { stars: 0, dq: 0, stages: {}, fails: 0, streakFails: 0, assistMode: false, bossDone: false },
      5: { stars: 0, dq: 0, stages: {}, fails: 0, streakFails: 0, assistMode: false, bossDone: false },
      6: { stars: 0, dq: 0, stages: {}, fails: 0, streakFails: 0, assistMode: false, bossDone: false }
    },
    memoryShards: [], // 1..6
    sideQuestsDone: [],
    inspectedClaims: [],
    bets: [],
    stepCounter: 0,
    skillHistory: { RI: [], CAL: [], SSI: [], SBI: [], HBI: [] },
    pretest: null,
    posttest: null,
    tower: { done: false, ending: null, fs: 0, fl1: 0, fl2: 0, fl3: 0 },
    ch3CafeSplits: null,
    ch4PickedGroup: null,
    settings: {
      musicMute: false,
      sfxMute: false,
      reducedMotion: false,
      largeText: false,
      qaMode: false
    }
  };
}

class GameStore {
  constructor() {
    this.state = defaultState(0);
    this.listeners = new Set();
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  emit(event = 'change', payload = null) {
    for (const fn of this.listeners) fn(this.state, event, payload);
  }

  trackEvent(name, data = {}) {
    if (!Array.isArray(this.state.analytics)) this.state.analytics = [];
    this.state.analytics.push({
      name,
      t: new Date().toISOString(),
      ...data
    });
    if (this.state.analytics.length > 250) this.state.analytics.shift();
  }

  listSlots() {
    return SLOT_KEYS.map((key, idx) => {
      try {
        const raw = localStorage.getItem(key);
        if (!raw) return { slot: idx, empty: true };
        const parsed = JSON.parse(raw);
        if (parsed.save_version !== SAVE_VERSION) return { slot: idx, empty: true, outdated: true };
        return {
          slot: idx,
          empty: false,
          stars: Object.values(parsed.chapters || {}).reduce((s, c) => s + (c.stars || 0), 0),
          coins: parsed.coins ?? 100,
          cards: (parsed.codexUnlocked || []).length,
          updatedAt: parsed.updatedAt,
          prologueDone: parsed.prologueDone,
          ending: parsed.tower?.ending || null
        };
      } catch {
        return { slot: idx, empty: true };
      }
    });
  }

  loadSlot(slotIdx) {
    try {
      const raw = localStorage.getItem(SLOT_KEYS[slotIdx]);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed.save_version === SAVE_VERSION) {
          const base = defaultState(slotIdx);
          this.state = { ...base, ...parsed, slot: slotIdx };
          if (!Array.isArray(this.state.equippedCosmetics)) this.state.equippedCosmetics = [];
          if (!Array.isArray(this.state.achievements)) this.state.achievements = [];
          if (!Array.isArray(this.state.codexUnlocked)) this.state.codexUnlocked = [];
          if (!Array.isArray(this.state.seenConcepts)) this.state.seenConcepts = [];
          if (!Array.isArray(this.state.seenGestures)) this.state.seenGestures = [];
          if (!this.state.skillHistory) this.state.skillHistory = { RI: [], CAL: [], SSI: [], SBI: [], HBI: [] };
          this.applySettingsToDOM();
          this.emit('loaded');
          return { loaded: true, isExisting: true };
        }
      }
    } catch { /* fallback below */ }
    this.state = defaultState(slotIdx);
    this.applySettingsToDOM();
    this.save();
    this.emit('loaded');
    return { loaded: false, isExisting: false };
  }

  resetSlot(slotIdx) {
    this.state = defaultState(slotIdx);
    this.save();
    this.applySettingsToDOM();
    this.emit('loaded');
  }

  deleteSlot(slotIdx) {
    try { localStorage.removeItem(SLOT_KEYS[slotIdx]); } catch { /* ignore */ }
    if (this.state.slot === slotIdx) {
      this.state = defaultState(slotIdx);
      this.applySettingsToDOM();
    }
    this.emit('loaded');
  }

  save() {
    this.state.updatedAt = new Date().toISOString();
    try {
      localStorage.setItem(SLOT_KEYS[this.state.slot], JSON.stringify(this.state));
    } catch { /* ignore */ }
  }

  applySettingsToDOM() {
    document.body.classList.toggle('reduced-motion', !!this.state.settings.reducedMotion);
    document.body.classList.toggle('large-text', !!this.state.settings.largeText);
    const app = document.getElementById('app');
    if (app) {
      const t = this.state.tilt;
      app.style.filter = t > 60 ? `saturate(${Math.max(0.28, 1 - (t - 60) / 55)})` : 'none';
    }
    const vig = document.getElementById('tilt-vignette');
    if (vig) {
      vig.style.opacity = this.state.tilt > 60 ? String(Math.min(0.85, (this.state.tilt - 60) / 45)) : '0';
    }
  }

  getTotalStars() {
    return Object.values(this.state.chapters).reduce((sum, ch) => sum + (ch.stars || 0), 0);
  }

  requiredStarsFor(target) {
    if (target === 'tower') return 12;
    const ch = Number(target);
    if (ch >= 2 && ch <= 6) return 2 * (ch - 1);
    return 0;
  }

  isUnlocked(target) {
    if (this.state.settings.qaMode) return true;
    if (target === 1 || target === '1') return this.state.prologueDone;
    return this.getTotalStars() >= this.requiredStarsFor(target);
  }

  isStageCompleted(chapter, stageKey) {
    const ch = this.state.chapters?.[chapter];
    if (!ch) return false;
    if (stageKey === 'boss') return !!ch.bossDone;
    return (ch.stages?.[stageKey] || 0) > 0;
  }

  isTowerFloorCompleted(floor) {
    const tw = this.state.tower || {};
    if (floor === 3) return !!tw.done;
    return (tw[`fl${floor}`] || 0) > 0;
  }

  isBuildingCompleted(target) {
    if (target === 'station') return !!this.state.prologueDone;
    if (target === 'tower') return !!this.state.tower?.done;
    const mapToCh = { court: 1, radio: 2, cafe: 3, house: 4, theater: 5, clock: 6 };
    const ch = mapToCh[target] || Number(target);
    if (ch >= 1 && ch <= 6) return !!this.state.chapters?.[ch]?.bossDone;
    return false;
  }

  isSideQuestCompleted(sqId) {
    return (this.state.sideQuestsDone || []).includes(sqId);
  }

  isCosmeticEquipped(id) {
    return (this.state.equippedCosmetics || []).includes(id);
  }

  toggleCosmetic(id) {
    if (!Array.isArray(this.state.equippedCosmetics)) this.state.equippedCosmetics = [];
    const idx = this.state.equippedCosmetics.indexOf(id);
    let nowOn = false;
    if (idx >= 0) {
      this.state.equippedCosmetics.splice(idx, 1);
      nowOn = false;
    } else {
      this.state.equippedCosmetics.push(id);
      nowOn = true;
    }
    this.state.equippedCosmetic = this.state.equippedCosmetics[this.state.equippedCosmetics.length - 1] || null;
    this.save();
    this.emit('cosmetics', { id, equipped: nowOn });
    return nowOn;
  }

  // Real 5-axis moving average (last 5 measurements), null when unmeasured (Sec 6.1)
  recordSkill(axis, score) {
    if (!axis || !this.state.skillHistory?.[axis]) return;
    const clamped = Math.max(0, Math.min(100, Math.round(score)));
    const arr = this.state.skillHistory[axis];
    arr.push(clamped);
    if (arr.length > 5) arr.shift();
    this.save();
  }

  getSkillScore(axis) {
    const arr = this.state.skillHistory?.[axis];
    if (!arr || !arr.length) return null;
    return Math.round(arr.reduce((a, b) => a + b, 0) / arr.length);
  }

  getAllRealSkills() {
    return {
      RI: this.getSkillScore('RI'),
      CAL: this.getSkillScore('CAL'),
      SSI: this.getSkillScore('SSI'),
      SBI: this.getSkillScore('SBI'),
      HBI: this.getSkillScore('HBI')
    };
  }

  unlockCard(cardId) {
    if (!cardId) return false;
    if (!Array.isArray(this.state.codexUnlocked)) this.state.codexUnlocked = [];
    const isNew = !this.state.codexUnlocked.includes(cardId);
    if (isNew) {
      this.state.codexUnlocked.push(cardId);
      // Unlock Codex tool button 'B' on first earned card
      this.unlockTool('B');
      this.checkSpecialCards();
      this.save();
      this.emit('cardUnlocked', cardId);
    }
    return isNew;
  }

  markConceptSeen(cardId) {
    if (!cardId) return;
    if (!Array.isArray(this.state.seenConcepts)) this.state.seenConcepts = [];
    if (!this.state.seenConcepts.includes(cardId)) {
      this.state.seenConcepts.push(cardId);
      this.save();
    }
  }

  hasSeenConcept(cardId) {
    return (this.state.seenConcepts || []).includes(cardId);
  }

  markGestureSeen(kind) {
    if (!kind) return;
    if (!Array.isArray(this.state.seenGestures)) this.state.seenGestures = [];
    if (!this.state.seenGestures.includes(kind)) {
      this.state.seenGestures.push(kind);
      this.save();
    }
  }

  hasSeenGesture(kind) {
    return (this.state.seenGestures || []).includes(kind);
  }

  checkSpecialCards() {
    if (!Array.isArray(this.state.achievements)) this.state.achievements = [];
    const completedCount = Object.values(this.state.chapters || {}).reduce((s, ch) => {
      return s + Object.keys(ch.stages || {}).length;
    }, 0) + (this.state.sideQuestsDone || []).length;

    const checks = {
      first_clue: !!this.state.prologueDone || completedCount >= 1,
      fashion_meow: (this.state.cosmeticsOwned || []).length >= 1 && (this.state.equippedCosmetics || []).length >= 1,
      bet_scholar: (this.state.bets || []).length >= 3,
      half_mystery: (this.state.memoryShards || []).length >= 3,
      star_collector: this.getTotalStars() >= 6,
      codex_half: (this.state.codexUnlocked || []).length >= 16,
      case_closed: !!this.state.tower?.done
    };

    const newlyUnlocked = [];
    for (const sc of SPECIAL_CARDS) {
      if (!this.state.achievements.includes(sc.id) && checks[sc.id]) {
        this.state.achievements.push(sc.id);
        this.state.coins = Math.max(0, Math.round((this.state.coins || 0) + sc.rewardCoins));
        newlyUnlocked.push(sc);
      }
    }
    return newlyUnlocked;
  }

  grantGamificationReward({ incrementStreak = false } = {}) {
    if (incrementStreak) this.state.streak = (this.state.streak || 0) + 1;
    const newAchievements = this.checkSpecialCards();
    this.save();
    this.emit('gamification', { newAchievements, streak: this.state.streak });
    return { newAchievements, streak: this.state.streak };
  }

  getNextGoalInfo() {
    const s = this.state;
    const totalStars = this.getTotalStars();
    if (!s.prologueDone) {
      return {
        text: 'هدف: بازی شروع روی میز',
        fullText: 'بازی کارت شروع در کتاب‌فروشی را انجام بده',
        mapId: 'station',
        spawnX: 9,
        spawnY: 8,
        targetX: 9,
        targetY: 6,
        overworldX: 30,
        overworldY: 34,
        progressPct: 5
      };
    }

    const targets = [
      { ch: 1, mapId: 'court', spawnX: 11, spawnY: 13, owX: 11, owY: 17, short: 'هدف: برو دادگاه', name: 'فصل ۱ — دادگاه نتیجه‌ها' },
      { ch: 2, mapId: 'radio', spawnX: 9, spawnY: 11, owX: 11, owY: 25, short: 'هدف: برو رادیو و ورزشگاه', name: 'فصل ۲ — رادیو یقین' },
      { ch: 3, mapId: 'cafe', spawnX: 11, spawnY: 13, owX: 48, owY: 17, short: 'هدف: برو کافه‌ی بلورین', name: 'فصل ۳ — کافه‌ی بلورین' },
      { ch: 4, mapId: 'house', spawnX: 11, spawnY: 13, owX: 49, owY: 25, short: 'هدف: برو خانه‌ی دوستان', name: 'فصل ۴ — خانه‌ی دوستان' },
      { ch: 5, mapId: 'theater', spawnX: 11, spawnY: 13, owX: 21, owY: 11, short: 'هدف: برو تئاتر جادوگر', name: 'فصل ۵ — تئاتر جادوگر' },
      { ch: 6, mapId: 'clock', spawnX: 9, spawnY: 11, owX: 38, owY: 11, short: 'هدف: برو برج ساعت', name: 'فصل ۶ — برج ساعت' }
    ];

    for (const t of targets) {
      const chData = s.chapters?.[t.ch];
      if (!chData?.bossDone) {
        const req = this.requiredStarsFor(t.ch);
        if (!this.isUnlocked(t.ch)) {
          const prev = targets[t.ch - 2] || targets[0];
          const need = req - totalStars;
          return {
            text: `هدف: ${need}★ بیشتر بگیر (${prev.short.replace('هدف: ', '')})`,
            fullText: `برای باز کردن ${t.name}، ${need} ستاره‌ی دیگر بگیر`,
            mapId: prev.mapId,
            spawnX: prev.spawnX,
            spawnY: prev.spawnY,
            overworldX: prev.owX,
            overworldY: prev.owY,
            progressPct: Math.min(95, Math.round(((t.ch - 1) / 7) * 100))
          };
        }
        return {
          text: t.short,
          fullText: `${t.name} — سرنخ ${t.ch} از ۶`,
          mapId: t.mapId,
          spawnX: t.spawnX,
          spawnY: t.spawnY,
          overworldX: t.owX,
          overworldY: t.owY,
          progressPct: Math.min(95, Math.round(((t.ch - 1) / 7) * 100))
        };
      }
    }

    if (!s.tower?.done) {
      const req = this.requiredStarsFor('tower');
      if (!this.isUnlocked('tower')) {
        return {
          text: `هدف: ${req - totalStars}★ تا برج نهایی`,
          fullText: `برای باز کردن برج آقای حتماً ${req - totalStars} ستاره‌ی دیگر لازم داری`,
          mapId: 'overworld',
          spawnX: 30,
          spawnY: 10,
          overworldX: 30,
          overworldY: 5,
          progressPct: 86
        };
      }
      return {
        text: 'هدف: برو برج آقای حتماً',
        fullText: 'برج آقای حتماً باز است — داوری نهایی کافه',
        mapId: 'tower',
        spawnX: 11,
        spawnY: 13,
        overworldX: 30,
        overworldY: 5,
        progressPct: 92
      };
    }

    return {
      text: 'هدف: مرور کارت‌ها و رکوردها',
      fullText: 'تمام ۶ سرنخ و برج نهایی کامل شدند!',
      mapId: 'overworld',
      spawnX: 30,
      spawnY: 22,
      overworldX: 30,
      overworldY: 22,
      progressPct: 100
    };
  }

  addCoins(delta, reason = '') {
    this.state.coins = Math.max(0, Math.round(this.state.coins + delta));
    this.save();
    this.emit('coins', { delta, reason });
  }

  addTilt(delta) {
    this.state.tilt = Math.max(0, Math.min(100, Math.round(this.state.tilt + delta)));
    this.applySettingsToDOM();
    this.save();
    this.emit('tilt', { tilt: this.state.tilt });
  }

  resetTilt() {
    if (this.state.tilt === 0) return;
    this.state.tilt = 0;
    this.applySettingsToDOM();
    this.save();
    this.emit('tilt', { tilt: 0, reset: true });
  }

  triggerSwearJar(word, silentInEarlyChapters = true) {
    this.state.jarCount += 1;
    this.state.coins = Math.max(0, this.state.coins - 1);
    this.save();
    this.emit('swear', { word, silent: silentInEarlyChapters, count: this.state.jarCount });
  }

  checkTextForSwear(text) {
    const word = detectSwearWord(text);
    if (word) {
      const ch6Started = this.state.chapters[6].bossDone || Object.keys(this.state.chapters[6].stages).length > 0;
      this.triggerSwearJar(word, !ch6Started);
      return word;
    }
    return null;
  }

  unlockTool(code) {
    if (!this.state.unlockedTools.includes(code)) {
      this.state.unlockedTools.push(code);
      this.trackEvent('tool_unlock', { tool: code });
      this.save();
      this.emit('toolUnlocked', code);
    }
  }

  recordStageScore(chapter, stageKey, score, passed = true) {
    const ch = this.state.chapters[chapter];
    const clamped = Math.max(0, Math.min(100, Math.round(score)));
    ch.stages[stageKey] = Math.max(ch.stages[stageKey] || 0, clamped);
    ch.dq = calcWeightedDQ(chapter, ch.stages);
    const earned = starsFromDQ(ch.dq, ch.assistMode);
    if (earned > ch.stars) ch.stars = earned;

    if (passed && clamped >= 50) {
      ch.streakFails = 0;
    } else {
      ch.fails += 1;
      ch.streakFails = (ch.streakFails || 0) + 1;
      if (ch.streakFails >= 3) ch.assistMode = true;
    }

    this.state.stepCounter += 1;
    this.save();
    this.emit('progress', { chapter, stageKey, score: clamped, ch });
  }

  // Sec 8.2 & 9.3: boss failure MUST NOT reset streak; boss stars strictly come from DQ (no forced 1-star floor)
  recordBossResult(chapter, bossScore, passed) {
    const ch = this.state.chapters[chapter];
    ch.stages.boss = Math.max(ch.stages.boss || 0, Math.round(bossScore));
    ch.dq = calcWeightedDQ(chapter, ch.stages);
    if (passed) {
      ch.bossDone = true;
      ch.streakFails = 0;
      ch.stars = Math.max(ch.stars, starsFromDQ(ch.dq, ch.assistMode));
      if (!this.state.memoryShards.includes(chapter)) this.state.memoryShards.push(chapter);
      if (CHAPTER_TOOLS[chapter]) this.unlockTool(CHAPTER_TOOLS[chapter]);
      this.grantGamificationReward({ incrementStreak: true });
    } else {
      ch.fails += 1;
      ch.streakFails = (ch.streakFails || 0) + 1;
      if (ch.streakFails >= 3) ch.assistMode = true;
      // Do NOT reset win streak on boss loss (Sec 8.2)
      this.grantGamificationReward({ incrementStreak: false });
    }
    this.state.stepCounter += 1;
    this.save();
    this.emit('boss', { chapter, bossScore, passed, ch });
  }

  addBet({ text, p, stake = 0, outcome = null, chapter = 0 }) {
    const cleanP = Math.max(0.5, Math.min(1, Number(p)));
    if (stake > 0) this.addCoins(-stake, 'ثبت شرط');
    const bet = {
      id: `bet_${Date.now()}_${Math.floor(Math.random() * 999)}`,
      text,
      p: cleanP,
      stake,
      outcome,
      chapter,
      createdStep: this.state.stepCounter,
      dueStep: this.state.stepCounter + 3,
      reviewed: false
    };
    this.state.bets.unshift(bet);
    this.save();
    this.emit('betAdded', bet);
    return bet;
  }

  resolvePendingBets() {
    const rng = createRng('resolve_bets');
    let resolvedCount = 0;
    for (const b of this.state.bets) {
      if (b.outcome === null && this.state.stepCounter >= b.dueStep) {
        b.outcome = rng.chance(b.p) ? 1 : 0;
        if (b.outcome === 1 && b.stake > 0) {
          this.addCoins(Math.round(b.stake * (1 / b.p)), 'بازگشت شرط');
        }
        resolvedCount++;
      }
    }
    if (resolvedCount > 0) {
      this.save();
      this.emit('betsResolved', resolvedCount);
    }
    return resolvedCount;
  }

  getDueReturnBets() {
    const ch3Unlocked = this.isUnlocked(3) || this.state.chapters[3].stars > 0 || this.state.bets.length >= 2;
    if (!ch3Unlocked) return [];
    return this.state.bets.filter(b => b.outcome !== null && !b.reviewed);
  }

  // Sec 9.1: Unmeasured axes MUST return null (never default to 50)
  computeAssessmentScores(answers, items) {
    const buckets = { RI: [], CAL: [], SSI: [], SBI: [], HBI: [] };
    answers.forEach((ans, idx) => {
      const item = items[idx];
      if (!item || !ans) return;
      if (item.type === 'interval') {
        const sc = calcIntervalScore(ans.low, ans.high, item.trueVal, item.span);
        buckets[item.axis].push(sc);
      } else if (item.type === 'confidence') {
        const brier = calcBrier(ans.conf / 100, ans.selected === item.correctIndex ? 1 : 0);
        const sc = Math.max(0, Math.round(100 * (1 - 4 * brier)));
        buckets[item.axis].push(sc);
      } else {
        const sc = ans.selected === item.correctIndex ? 100 : (item.partialIndex === ans.selected ? 50 : 0);
        buckets[item.axis].push(sc);
      }
    });
    const out = {};
    for (const axis of Object.keys(buckets)) {
      const arr = buckets[axis];
      out[axis] = arr.length ? Math.round(arr.reduce((a, b) => a + b, 0) / arr.length) : null;
    }
    return out;
  }

  getThreeTips() {
    const real = this.getAllRealSkills();
    const post = this.state.posttest?.scores || {};
    const combined = ['RI', 'CAL', 'SSI', 'SBI', 'HBI'].map(axis => {
      const val = real[axis] ?? post[axis] ?? this.state.pretest?.scores?.[axis];
      return [axis, val === null || val === undefined ? 999 : val];
    });
    const tipMap = {
      RI: 'نتیجه‌ی بد یعنی تصمیم بد نیست؛ تصمیم را با اطلاعات همان لحظه بسنج.',
      CAL: 'به‌جای «مطمئنم»، درصد یا بازه‌ی عددی بده و با شرط میزانش را بسنج.',
      SSI: 'به بردهای خودت بیشتر شک کن و نتیجه را بین شانس و انتخاب تقسیم کن.',
      SBI: 'ایده را از گوینده‌اش جدا کن و نقد صادقانه را از آدم‌های متنوع بشنو.',
      HBI: 'قبل از شروع شکست را تصور کن و قبل از هیجان قاعده‌ی خروج بنویس.'
    };
    return combined
      .sort((a, b) => a[1] - b[1])
      .slice(0, 3)
      .map(([axis]) => tipMap[axis]);
  }
}

export const store = new GameStore();
