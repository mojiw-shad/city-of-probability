// Persistent Store, Exact Educational Formulas, Dual Currencies, Journal, Swear Jar & Tilt
import { createRng } from './rng.js';

export const SAVE_VERSION = 1;
export const SLOT_KEYS = ['city_of_prob_slot_1', 'city_of_prob_slot_2', 'city_of_prob_slot_3'];

export const CHAPTER_WEIGHTS = {
  1: { '1.1': 0.25, '1.2': 0.15, '1.3': 0.15, '1.4': 0.20, 'boss': 0.25 },
  2: { '2.1': 0.15, '2.2': 0.15, '2.3': 0.20, '2.4': 0.15, '2.5': 0.15, 'boss': 0.20 },
  3: { '3.1': 0.25, '3.2': 0.20, '3.3': 0.20, '3.4': 0.15, 'boss': 0.20 },
  4: { '4.1': 0.25, '4.2': 0.20, '4.3': 0.15, '4.4': 0.15, '4.5': 0.10, 'boss': 0.15 },
  5: { '5.1': 0.15, '5.2': 0.15, '5.3': 0.15, '5.4': 0.20, 'boss': 0.35 },
  6: { '6.1': 0.15, '6.2': 0.15, '6.3': 0.20, '6.4': 0.10, '6.5': 0.20, '6.6': 0.10, 'boss': 0.10 }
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
  'نباید می‌کردم',
  'نباید میکردم',
  'بی‌شک',
  'بی شک'
];

export const COSMETICS = [
  { id: 'hat_blue', name: 'کلاه کارآگاهی سرمه‌ای', price: 25, badge: '🧢', target: 'hero', desc: 'روی سر کاراکتر تو توی شهر و مغازه دیده می‌شه' },
  { id: 'scarf_gold', name: 'شال‌گردن طلایی بینش', price: 35, badge: '🧣', target: 'hero', desc: 'دور گردن کاراکتر با باد حرکت می‌کنه' },
  { id: 'cat_bell', name: 'زنگوله نقره‌ای میو', price: 30, badge: '🔔', target: 'cat', desc: 'به قلاده‌ی گربه‌ی سیاه (میو) آویزون می‌شه' },
  { id: 'coat_teal', name: 'شنل برج ساعت', price: 45, badge: '🧥', target: 'hero', desc: 'شنل فیروزه‌ای شیک پشت کاراکترت' }
];

export const RANKS = [
  { level: 1, minXp: 0, title: 'مسافر تازه‌وارد', icon: '🎒' },
  { level: 2, minXp: 80, title: 'جست‌وجوگر سرنخ', icon: '🧭' },
  { level: 3, minXp: 200, title: 'کارآگاه شهر احتمال', icon: '🔍' },
  { level: 4, minXp: 380, title: 'داور منصف', icon: '⚖️' },
  { level: 5, minXp: 600, title: 'استاد پیش‌بینی', icon: '⏳' },
  { level: 6, minXp: 850, title: 'شوالیه بی‌حسرت', icon: '👑' }
];

export const MYSTERY_CLUES = [
  {
    chapter: 1,
    title: 'سرنخ ۱: پرونده‌ی روز امضا',
    source: 'فصل ۱ — دادگاه نتیجه‌ها',
    hook: 'همه می‌گن «از اول معلوم بود کافه می‌بنده!» — واقعاً همین‌طور بود؟',
    reveal: 'در روزِ افتتاح کافه، طبق اطلاعات همون روز تصمیم تو منطقی بود (شانس شکست غیرعادی فقط ۳۵٪ بود). قاضی و بقیه دارن تصمیمِ دیروزت رو با نتیجه‌ی امروز قضاوت می‌کنن!'
  },
  {
    chapter: 2,
    title: 'سرنخ ۲: دفترچه‌ی حدس مشتری‌ها',
    source: 'فصل ۲ — رادیو یقین',
    hook: 'چرا فکر می‌کردی حتماً هر روز صف طولانی جلوی کافه می‌بندن؟',
    reveal: 'به جای اینکه بازه‌ی واقعی «بین ۴۰ تا ۱۱۰ مشتری» رو در نظر بگیری، روی عددِ خوش‌بینانه ۱۰۰٪ قفل کرده بودی و شایعه‌های خوب رو سریع باور کردی.'
  },
  {
    chapter: 3,
    title: 'سرنخ ۳: فاکتورهای سه ماه اول',
    source: 'فصل ۳ — کافه‌ی بلورین',
    hook: 'بسته شدن کافه فقط بدشانسی بود یا خودمون هم جایی کم گذاشتیم؟',
    reveal: 'تقریباً ۶۰٪ ماجرا بدشانسی بود (تعمیر خیابانِ جلوی مغازه)، اما ۴۰٪ سهمِ انتخابِ خودت بود که صبحانه و منوی ارزون اضافه نکردی!'
  },
  {
    chapter: 4,
    title: 'سرنخ ۴: پیام‌های گروه دوستان',
    source: 'فصل ۴ — خانه‌ی دوستان',
    hook: 'چرا هیچ‌کدوم از دوستات قبل از ضرر جلوت رو نگرفتن؟',
    reveal: 'اطرافیانت فقط باهات تعارف داشتن و می‌گفتن «خیلی هم عالیه!»؛ هیچ‌کس جرات مخالفت دوستانه و گفتن عیب‌های واقعی رو نداشت.'
  },
  {
    chapter: 5,
    title: 'سرنخ ۵: برگه‌ی هشدار مچاله‌شده',
    source: 'فصل ۵ — تئاتر جادوگر',
    hook: 'کدوم آدمِ روراست بهت اخطار داد ولی چون از لحنش خوشت نیومد گوش ندادی؟',
    reveal: 'آقای ترشرو ۴ ماه قبل گفته بود اجاره و برق این کوچه به ریسکش نمی‌ارزه؛ ولی تو حرفِ درستش رو به خاطر اخلاق تندش نادیده گرفتی!'
  },
  {
    chapter: 6,
    title: 'سرنخ ۶: برگه‌ی قانونِ خط قرمز',
    source: 'فصل ۶ — برج ساعت',
    hook: 'چرا تا ماه هشتم صبر کردی و زودتر جلوی ضرر رو نگرفتی؟',
    reveal: 'قبل از شروع شرط نگذاشته بودی که «اگه تا ماه پنجم فروش زیر فلان حد بود جمع می‌کنیم»؛ سرِ لجبازی و ترس از شکست، ۳ ماه بیشتر ضرر دادی.'
  }
];

export const ACHIEVEMENTS = [
  { id: 'first_clue', title: 'اولین قدم کارآگاهی', desc: 'مقدمه یا اولین مرحله‌ی بازی رو تموم کن', icon: '🔎', rewardCoins: 15 },
  { id: 'streak_3', title: 'روی دور موفقیت!', desc: '۳ مرحله رو پشت سر هم با نمره‌ی ۷۰ به بالا بگذرون', icon: '🔥', rewardCoins: 20 },
  { id: 'streak_5', title: 'توقف‌ناپذیر', desc: '۵ مرحله‌ی متوالی رو با نمره‌ی ۷۰ به بالا رد کن', icon: '⚡', rewardCoins: 35 },
  { id: 'fashion_meow', title: 'تیپ کارآگاهی و میو', desc: 'یه لباس یا زنگوله بخر و بپوشش', icon: '🎩', rewardCoins: 15 },
  { id: 'bet_scholar', title: 'پژوهشگر شرط‌ها', desc: 'حداقل ۳ پیش‌بینی درصدی توی دفتر ثبت کن', icon: '📒', rewardCoins: 20 },
  { id: 'half_mystery', title: 'نیمه‌ی راز کافه', desc: '۳ سرنخ از گذشته‌ی کافه رو کشف کن', icon: '🗝️', rewardCoins: 40 },
  { id: 'star_collector', title: 'شکارچی ستاره‌ها', desc: 'حداقل ۶ ستاره (★) جمع کن', icon: '🌟', rewardCoins: 30 },
  { id: 'case_closed', title: 'پرونده بسته شد!', desc: 'برج آقای حتماً رو با موفقیت تموم کن', icon: '🏆', rewardCoins: 75 }
];

export function normalizeNum(val) {
  if (typeof val === 'number') return val;
  if (!val && val !== 0) return NaN;
  const s = String(val)
    .replace(/[۰-۹]/g, d => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
    .replace(/[٠-٩]/g, d => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
    .replace(/[,٬\s]/g, '')
    .trim();
  if (!s) return NaN;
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
  const raw = 100 * (0.3 * diversity + 0.3 * (avgD / 10) + 0.3 * (avgA / 10) + 0.1 * (1 - avgO / 10));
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
    prologueDone: false,
    tourDone: false,
    prologueStage: 0, // 0: start/pretest, 1: 0.1 train, 2: 0.2 plaza trap, 3: 0.3 coin flip, 4: 0.4 station unlock
    coins: 100,
    tilt: 0,
    jarCount: 0,
    unlockedTools: ['Z', 'J', 'B'], // H unlocked Ch3, N unlocked Ch4, T unlocked Ch6
    activeTool: null,
    cosmeticsOwned: [],
    equippedCosmetic: null,
    equippedCosmetics: [],
    xp: 0,
    streak: 0,
    achievements: [],
    worldPos: { map: 'station', x: 7, y: 8 },
    // Per chapter progress
    chapters: {
      1: { stars: 0, dq: 0, stages: {}, fails: 0, assistMode: false, bossDone: false },
      2: { stars: 0, dq: 0, stages: {}, fails: 0, assistMode: false, bossDone: false },
      3: { stars: 0, dq: 0, stages: {}, fails: 0, assistMode: false, bossDone: false },
      4: { stars: 0, dq: 0, stages: {}, fails: 0, assistMode: false, bossDone: false },
      5: { stars: 0, dq: 0, stages: {}, fails: 0, assistMode: false, bossDone: false },
      6: { stars: 0, dq: 0, stages: {}, fails: 0, assistMode: false, bossDone: false }
    },
    memoryShards: [], // 1..6
    guideCards: [], // 1..6
    sideQuestsDone: [],
    inspectedClaims: [],
    bets: [], // {id, text, p, stake, outcome(null|0|1), chapter, dueStep, reviewed, feedback}
    stepCounter: 0,
    pretest: null, // { answers: [], scores: {RI,CAL,SSI,SBI,HBI}, done: false }
    posttest: null,
    tower: { done: false, ending: null, fs: 0, fl1: 0, fl2: 0, fl3: 0 },
    settings: {
      musicMute: false,
      sfxMute: false,
      reducedMotion: false,
      textSpeed: 'normal', // slow | normal | fast
      qaMode: false
    },
    metricsLog: {
      resultingCount: 0,
      resultingTotal: 0,
      intervalHits: 0,
      intervalTotal: 0,
      sbCorrect: 0,
      sbTotal: 0,
      habitCorrect: 0,
      habitTotal: 0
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
          this.state = { ...defaultState(slotIdx), ...parsed, slot: slotIdx };
          if (!Array.isArray(this.state.equippedCosmetics)) this.state.equippedCosmetics = [];
          if (this.state.equippedCosmetic && !this.state.equippedCosmetics.length) {
            this.state.equippedCosmetics.push(this.state.equippedCosmetic);
          }
          if (!Array.isArray(this.state.achievements)) this.state.achievements = [];
          if (typeof this.state.xp !== 'number') this.state.xp = 0;
          if (typeof this.state.streak !== 'number') this.state.streak = 0;
          this.applySettingsToDOM();
          this.emit('loaded');
          return true;
        }
      }
    } catch { /* fallback below */ }
    this.state = defaultState(slotIdx);
    this.applySettingsToDOM();
    this.save();
    this.emit('loaded');
    return false;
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
    } catch { /* ignore quota issues */ }
  }

  applySettingsToDOM() {
    document.body.classList.toggle('reduced-motion', !!this.state.settings.reducedMotion);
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

  getRankInfo(xpVal = this.state.xp || 0) {
    let cur = RANKS[0];
    let next = RANKS[1];
    for (let i = 0; i < RANKS.length; i++) {
      if (xpVal >= RANKS[i].minXp) {
        cur = RANKS[i];
        next = RANKS[i + 1] || null;
      }
    }
    const isMax = !next;
    const span = next ? (next.minXp - cur.minXp) : 1;
    const pct = isMax ? 100 : Math.max(0, Math.min(100, Math.round(((xpVal - cur.minXp) / span) * 100)));
    return {
      level: cur.level,
      title: cur.title,
      icon: cur.icon,
      xp: xpVal,
      nextMinXp: next ? next.minXp : cur.minXp,
      pct,
      isMax
    };
  }

  grantGamificationReward({ xp = 0, incrementStreak = false, resetStreak = false } = {}) {
    const prevRank = this.getRankInfo();
    if (xp > 0) this.state.xp = (this.state.xp || 0) + Math.round(xp);
    if (resetStreak) this.state.streak = 0;
    else if (incrementStreak) this.state.streak = (this.state.streak || 0) + 1;

    const newRank = this.getRankInfo();
    const rankUp = newRank.level > prevRank.level;

    if (!Array.isArray(this.state.achievements)) this.state.achievements = [];
    const completedStagesCount = Object.values(this.state.chapters || {}).reduce((s, ch) => {
      return s + Object.keys(ch.stages || {}).length;
    }, 0) + (this.state.sideQuestsDone || []).length;

    const checks = {
      first_clue: !!this.state.prologueDone || completedStagesCount >= 1,
      streak_3: (this.state.streak || 0) >= 3,
      streak_5: (this.state.streak || 0) >= 5,
      fashion_meow: (this.state.cosmeticsOwned || []).length >= 1 && (this.state.equippedCosmetics || []).length >= 1,
      bet_scholar: (this.state.bets || []).length >= 3,
      half_mystery: (this.state.memoryShards || []).length >= 3,
      star_collector: this.getTotalStars() >= 6,
      case_closed: !!this.state.tower?.done
    };

    const newAchievements = [];
    for (const ach of ACHIEVEMENTS) {
      if (!this.state.achievements.includes(ach.id) && checks[ach.id]) {
        this.state.achievements.push(ach.id);
        this.state.coins = Math.max(0, Math.round((this.state.coins || 0) + ach.rewardCoins));
        newAchievements.push(ach);
      }
    }

    this.save();
    this.emit('gamification', { xpGained: xp, rankUp, newRank, newAchievements, streak: this.state.streak });
    return { xpGained: xp, rankUp, newRank, newAchievements, streak: this.state.streak };
  }

  getNextGoalInfo() {
    const s = this.state;
    const totalStars = this.getTotalStars();
    if (!s.prologueDone) {
      return {
        text: 'مقدمه‌ی کتاب‌فروشی خانم سکه رو کامل کن تا درِ شهر باز شه',
        hook: 'بفهم سرمایه‌گذاری کافه بدشانسی بود یا تصمیم غلط!',
        mapId: 'station',
        spawnX: 9,
        spawnY: 11,
        progressPct: 5
      };
    }

    const targets = [
      { ch: 1, mapId: 'court', spawnX: 11, spawnY: 13, name: 'دادگاه نتیجه‌ها (فصل ۱)' },
      { ch: 2, mapId: 'radio', spawnX: 9, spawnY: 11, name: 'رادیو یقین (فصل ۲)' },
      { ch: 3, mapId: 'cafe', spawnX: 11, spawnY: 13, name: 'کافه‌ی بلورین (فصل ۳)' },
      { ch: 4, mapId: 'house', spawnX: 11, spawnY: 13, name: 'خانه‌ی دوستان (فصل ۴)' },
      { ch: 5, mapId: 'theater', spawnX: 11, spawnY: 13, name: 'تئاتر جادوگر (فصل ۵)' },
      { ch: 6, mapId: 'clock', spawnX: 9, spawnY: 11, name: 'برج ساعت (فصل ۶)' }
    ];

    for (const t of targets) {
      const chData = s.chapters?.[t.ch];
      if (!chData?.bossDone) {
        const req = this.requiredStarsFor(t.ch);
        const clue = MYSTERY_CLUES[t.ch - 1];
        if (!this.isUnlocked(t.ch)) {
          return {
            text: `برای باز کردن ${t.name}، ${req - totalStars} ستاره (★) دیگه جمع کن`,
            hook: clue.hook,
            mapId: targets[t.ch - 2]?.mapId || 'court',
            spawnX: targets[t.ch - 2]?.spawnX || 11,
            spawnY: targets[t.ch - 2]?.spawnY || 13,
            progressPct: Math.min(95, Math.round(((t.ch - 1) / 7) * 100))
          };
        }
        return {
          text: `برو سراغ ${t.name} و سرنخِ ${t.ch} از ۶ رو آزاد کن`,
          hook: clue.hook,
          mapId: t.mapId,
          spawnX: t.spawnX,
          spawnY: t.spawnY,
          progressPct: Math.min(95, Math.round(((t.ch - 1) / 7) * 100))
        };
      }
    }

    if (!s.tower?.done) {
      const req = this.requiredStarsFor('tower');
      if (!this.isUnlocked('tower')) {
        return {
          text: `برای باز کردن برج آقای حتماً، ${req - totalStars} ستاره‌ی دیگه لازم داری`,
          hook: 'مناظره‌ی نهایی با آقای حتماً منتظرته!',
          mapId: 'overworld',
          spawnX: 30,
          spawnY: 22,
          progressPct: 86
        };
      }
      return {
        text: 'دروازه‌ی برج آقای حتماً بازه! طبقه‌ی ۳ منتظر داوری نهایی توئه',
        hook: 'آماده‌ای پروندی کافه رو یه بار برای همیشه ببندی؟',
        mapId: 'tower',
        spawnX: 11,
        spawnY: 13,
        progressPct: 92
      };
    }

    return {
      text: 'همه‌ی ۶ سرنخ و برج آقای حتماً رو با افتخار فتح کردی! 🎉',
      hook: 'می‌تونی امتیاز مراحل یا دفتر پیش‌بینی‌هات رو هنوز هم بالاتر ببری',
      mapId: 'overworld',
      spawnX: 30,
      spawnY: 22,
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
      this.save();
      this.emit('toolUnlocked', code);
    }
  }

  recordStageScore(chapter, stageKey, score) {
    const ch = this.state.chapters[chapter];
    const clamped = Math.max(0, Math.min(100, Math.round(score)));
    ch.stages[stageKey] = Math.max(ch.stages[stageKey] || 0, clamped);
    ch.dq = calcWeightedDQ(chapter, ch.stages);
    const earned = starsFromDQ(ch.dq, ch.assistMode);
    if (earned > ch.stars) ch.stars = earned;
    this.state.stepCounter += 1;
    this.save();
    this.emit('progress', { chapter, stageKey, score: clamped, ch });
  }

  recordBossResult(chapter, bossScore, passed) {
    const ch = this.state.chapters[chapter];
    ch.stages.boss = Math.max(ch.stages.boss || 0, Math.round(bossScore));
    ch.dq = calcWeightedDQ(chapter, ch.stages);
    if (passed) {
      ch.bossDone = true;
      ch.stars = Math.max(ch.stars, starsFromDQ(ch.dq, ch.assistMode), 1);
      if (!this.state.memoryShards.includes(chapter)) this.state.memoryShards.push(chapter);
      if (!this.state.guideCards.includes(chapter)) this.state.guideCards.push(chapter);
      this.grantGamificationReward({ xp: 60, incrementStreak: true });
    } else {
      ch.fails += 1;
      if (ch.fails >= 3) ch.assistMode = true;
      this.grantGamificationReward({ xp: 15, resetStreak: true });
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
      outcome, // null pending, 0 or 1 resolved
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

  computeAssessmentScores(answers, items) {
    const buckets = { RI: [], CAL: [], SSI: [], SBI: [], HBI: [] };
    answers.forEach((ans, idx) => {
      const item = items[idx];
      if (!item) return;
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
      out[axis] = arr.length ? Math.round(arr.reduce((a, b) => a + b, 0) / arr.length) : 50;
    }
    return out;
  }

  getThreeTips() {
    const post = this.state.posttest?.scores || this.state.pretest?.scores || { RI: 50, CAL: 50, SSI: 50, SBI: 50, HBI: 50 };
    const tipMap = {
      RI: 'گولِ آخر ماجرا رو نخور: هر وقت یه کاری خوب یا بد تموم شد، اول ببین قبلش چقدر اطلاعات داشتی و شانس چقدر دخیل بود، بعد قضاوت کن.',
      CAL: 'به عددها دقیق‌تر شو: به جای اینکه بگی «صددرصد مطمئنم» یا «هیچی نمی‌دونم»، با درصد بگو و بازه‌ی حدست رو نه خیلی تنگ بگیر و نه خیلی گشاد.',
      SSI: 'با خودت و بقیه منصف باش: وقتی می‌بری حواست به شانس هم باشه، و وقتی بقیه می‌بازن فوراً تقصیر رو گردنشون ننداز.',
      SBI: 'حرف رو از گوینده جدا کن: حتی اگه از یه نفر خوشت نمیاد، بازم بررسی کن ببین حرفش منطقی هست یا نه — و از آدمِ خوش‌برخورد هم چشم‌بسته قبول نکن.',
      HBI: 'قبل از شروع نقشه بکش: قبل از یه کار مهم بنویس «اگه خراب شد احتمالاً چرا بوده؟» و بذار چه وقت باید جلوی ضرر رو بگیری و بیرون بیای.'
    };
    return Object.entries(post)
      .sort((a, b) => a[1] - b[1])
      .slice(0, 3)
      .map(([axis]) => tipMap[axis]);
  }
}

export const store = new GameStore();
