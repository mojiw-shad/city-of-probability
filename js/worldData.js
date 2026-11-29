// 60x40 Overworld City + 8 Distinct Building Interiors (Sec 5 & Sec 6-13)

function emptyGrid(w, h, fill = '.') {
  return Array.from({ length: h }, () => Array(w).fill(fill));
}

function paintRect(grid, x, y, w, h, ch) {
  for (let yy = y; yy < y + h; yy++) {
    for (let xx = x; xx < x + w; xx++) {
      if (grid[yy] && grid[yy][xx] !== undefined) grid[yy][xx] = ch;
    }
  }
}

function buildOverworld() {
  const w = 60, h = 40;
  const g = emptyGrid(w, h, '.');

  // Outer borders
  paintRect(g, 0, 0, w, 1, '#');
  paintRect(g, 0, h - 1, w, 1, '#');
  paintRect(g, 0, 0, 1, h, '#');
  paintRect(g, w - 1, 0, 1, h, '#');

  // Trees decoration
  [[4,5],[6,5],[53,5],[55,5],[4,30],[55,30],[20,16],[39,16],[20,28],[39,28]].forEach(([tx, ty]) => {
    g[ty][tx] = 'T';
  });

  // Main Cross Roads
  paintRect(g, 28, 8, 4, 27, 'r');   // North-South Avenue
  paintRect(g, 8, 20, 44, 3, 'r');   // West-East Avenue

  // Central Plaza (24..35, 17..25)
  paintRect(g, 24, 17, 12, 8, 'p');
  paintRect(g, 29, 20, 2, 2, 'W');   // Fountain (Rest spot)
  g[18][29] = 'M';                   // Claims Board
  g[23][25] = 'C';                   // Bench (Rest spot)
  g[23][34] = 'C';                   // Bench (Rest spot)

  // Train tracks in far south + Train Station / Bookshop
  paintRect(g, 1, 38, 58, 1, 't');
  paintRect(g, 25, 34, 10, 3, 'B');
  g[34][30] = 'D'; // Portal back to Station Interior
  g[36][28] = 'C'; // Bench

  // West District: Ch1 Court & Ch2 Radio/Stadium
  paintRect(g, 7, 13, 8, 5, 'B'); // Court (Ch1)
  g[17][11] = 'D';
  paintRect(g, 7, 25, 9, 5, 'B'); // Radio & Stadium (Ch2)
  g[25][11] = 'D';

  // East District: Ch3 Crystal Cafe & Ch4 House of Friends
  paintRect(g, 45, 13, 8, 5, 'B'); // Crystal Cafe (Ch3)
  g[17][48] = 'D';
  paintRect(g, 45, 25, 9, 5, 'B'); // House of Friends (Ch4)
  g[25][49] = 'D';

  // North District: Ch5 Theater & Ch6 Clock Tower
  paintRect(g, 17, 8, 8, 4, 'B'); // Magician Theater (Ch5)
  g[11][21] = 'D';
  paintRect(g, 35, 8, 8, 4, 'B'); // Clock Tower (Ch6)
  g[11][38] = 'D';

  // Far North: Tower of Mr. Definitely (12 Stars Gate)
  paintRect(g, 26, 2, 8, 4, 'B');
  g[5][30] = 'D';

  return g;
}

function buildInterior(w, h, portalBackPos, objects) {
  const g = emptyGrid(w, h, '.');
  paintRect(g, 0, 0, w, 1, '#');
  paintRect(g, 0, h - 1, w, 1, '#');
  paintRect(g, 0, 0, 1, h, '#');
  paintRect(g, w - 1, 0, 1, h, '#');
  paintRect(g, 2, 2, w - 4, h - 4, 'p');
  g[portalBackPos.y][portalBackPos.x] = 'D';
  objects.forEach(o => {
    if (o.tileChar) g[o.y][o.x] = o.tileChar;
  });
  return g;
}

export const MAPS = {
  overworld: {
    id: 'overworld',
    name: 'میدان و شهر احتمال (۶۰×۴۰)',
    palette: 'plaza',
    music: 'plaza',
    grid: buildOverworld(),
    buildings: [
      { id: 'station', sprite: 'building_station', x: 25, y: 31, w: 10, h: 6, portalX: 30, portalY: 34, spawnX: 9, spawnY: 11, chapterLock: null, name: 'کتاب‌فروشی خانم سکه (شروع)', district: 'جنوب شهر — کنار ریل قطار', desc: 'محل ورود به شهر احتمال، ساخت شخصیت، ۸ سوال آشنایی و اولین بازی کارت با ۱۰۰ دنیای موازی.' },
      { id: 'court', sprite: 'building_court', x: 7, y: 12, w: 8, h: 6, portalX: 11, portalY: 17, spawnX: 11, spawnY: 13, chapterLock: 1, name: 'فصل ۱: دادگاه نتیجه‌ها', district: 'محله‌ی غربی (بالا)', desc: 'یاد می‌گیری تصمیم خوب رو از روی شانسِ آخرش قضاوت نکنی و به جای «نمی‌دونم» درصد بگی.' },
      { id: 'radio', sprite: 'building_radio', x: 7, y: 24, w: 9, h: 6, portalX: 11, portalY: 25, spawnX: 9, spawnY: 11, chapterLock: 2, name: 'فصل ۲: رادیو یقین و ورزشگاه', district: 'محله‌ی غربی (پایین)', desc: 'ببین چطور خبرهای غلط سریع باور می‌شن، چرا طرفدارها بازی رو دو جور می‌بینن و چطور بازه‌ی عددی بدیم.' },
      { id: 'cafe', sprite: 'building_cafe', x: 45, y: 12, w: 8, h: 6, portalX: 48, portalY: 17, spawnX: 11, spawnY: 13, chapterLock: 3, name: 'فصل ۳: کافه‌ی بلورین', district: 'محله‌ی شرقی (بالا)', desc: 'تفکیک شانس از مهارت، گول نخوردن از ۳ یا ۱۰ دست بازی و ریشه‌یابی صادقانه‌ی شکست کافه.' },
      { id: 'house', sprite: 'building_house', x: 45, y: 24, w: 9, h: 6, portalX: 49, portalY: 25, spawnX: 11, spawnY: 13, chapterLock: 4, name: 'فصل ۴: خانه‌ی دوستان', district: 'محله‌ی شرقی (پایین)', desc: 'ساختن یک گروه ۳ نفره‌ی متنوع از دوست‌ها که جرات دارن حقیقت و ایرادهای کارت رو روراست بگن.' },
      { id: 'theater', sprite: 'building_theater', x: 17, y: 7, w: 8, h: 5, portalX: 21, portalY: 11, spawnX: 11, spawnY: 13, chapterLock: 5, name: 'فصل ۵: تئاتر جادوگر', district: 'شمال شهر (سمت چپ)', desc: '۴ عادت حقیقت‌جویی: سانسور نکردن، جدا کردن حرف از قیافه‌ی گوینده، دیدن نفع شخصی و مخالفت دوستانه.' },
      { id: 'clock', sprite: 'building_clock', x: 35, y: 7, w: 8, h: 5, portalX: 38, portalY: 11, spawnX: 9, spawnY: 11, chapterLock: 6, name: 'فصل ۶: برج ساعت', district: 'شمال شهر (سمت راست)', desc: 'کنترل عصبانیت قبل از هیجان، قانون ۱۰-۱۰-۱۰، تصور شکست قبل از شروع و تله‌ی «از اول می‌دونستم!».' },
      { id: 'tower', sprite: 'building_tower', x: 26, y: 1, w: 8, h: 5, portalX: 30, portalY: 5, spawnX: 11, spawnY: 13, chapterLock: 'tower', name: 'مرحله‌ی آخر: برج آقای حتماً', district: 'انتهای شمال شهر (دروازه ۱۲ ستاره)', desc: 'مناظره‌ی نهایی با آقای حتماً، داوری کامل پرونده‌ی کافه و دیدن کارنامه‌ی یادگیری ۵ ضلعی.' }
    ],
    portals: [
      { x: 30, y: 34, target: 'station', spawnX: 9, spawnY: 11, label: 'کتاب‌فروشی خانم سکه (مقدمه)' },
      { x: 11, y: 17, target: 'court', spawnX: 11, spawnY: 13, chapterLock: 1, label: 'فصل ۱: دادگاه نتیجه‌ها' },
      { x: 11, y: 25, target: 'radio', spawnX: 9, spawnY: 11, chapterLock: 2, label: 'فصل ۲: رادیو یقین و ورزشگاه' },
      { x: 48, y: 17, target: 'cafe', spawnX: 11, spawnY: 13, chapterLock: 3, label: 'فصل ۳: کافه‌ی بلورین' },
      { x: 49, y: 25, target: 'house', spawnX: 11, spawnY: 13, chapterLock: 4, label: 'فصل ۴: خانه‌ی دوستان' },
      { x: 21, y: 11, target: 'theater', spawnX: 11, spawnY: 13, chapterLock: 5, label: 'فصل ۵: تئاتر جادوگر' },
      { x: 38, y: 11, target: 'clock', spawnX: 9, spawnY: 11, chapterLock: 6, label: 'فصل ۶: برج ساعت' },
      { x: 30, y: 5, target: 'tower', spawnX: 11, spawnY: 13, chapterLock: 'tower', label: 'دروازه ۱۲ ستاره: برج آقای حتماً' }
    ],
    restSpots: [
      { x: 29, y: 20 }, { x: 30, y: 20 }, { x: 29, y: 21 }, { x: 30, y: 21 },
      { x: 25, y: 23 }, { x: 34, y: 23 }, { x: 28, y: 36 }
    ],
    objects: [
      { x: 29, y: 18, type: 'claims_board', spriteKind: 'scroll', label: 'تابلوی خبرها و شرط‌های میدان (۳ ادعای تازه)', icon: '📋' },
      { x: 32, y: 18, type: 'cosmetic_shop', spriteKind: 'chest', label: 'فروشگاه لباس و زنگوله (فقط با سکه)', icon: '🛍️', tileChar: 'M' }
    ],
    npcs: [
      { id: 'npc_sq1_weather', x: 14, y: 19, spriteKey: 'npc_glasses_down', name: 'آقای باران‌نما (ماموریت فرعی ۱)', outfit: '#0ea5e9', pText: 'کی بهتر باران رو حدس می‌زنه؟', sideQuest: 'sq_1_weather', bubbleP: 70 },
      { id: 'npc_sq1_bakery', x: 16, y: 21, spriteKey: 'npc_cap_down', name: 'شاطر نانوا (شایعه‌ی آرد!)', outfit: '#f59e0b', pText: 'شایعه‌ی آرد!', sideQuest: 'sq_1_bakery', bubbleP: 55 },
      { id: 'npc_sq2_claim', x: 15, y: 27, spriteKey: 'npc_b0', name: 'شهروند خبرچین (شرط روی حرفش)', outfit: '#3b82f6', pText: 'بیاییم شرط ببندیم', sideQuest: 'sq_2_claim', bubbleP: 65 },
      { id: 'npc_sq2_friends', x: 18, y: 26, spriteKey: 'npc_boy_down', name: 'هوادار دوآتیشه‌ی تیم آبی', outfit: '#2563eb', pText: 'داور حق ما رو خورد!', sideQuest: 'sq_2_friends', bubbleP: 35 },
      { id: 'npc_sq3_niki', x: 43, y: 19, spriteKey: 'npc_g2', name: 'نیکی (می‌گه همیشه از مهارت می‌برم!)', outfit: '#a855f7', pText: 'من همیشه می‌برم!', sideQuest: 'sq_3_niki', bubbleP: 85 },
      { id: 'npc_sq3_bahram', x: 42, y: 22, spriteKey: 'npc_b3', name: 'بهرام (بدشانسی آورده و ناامید شده)', outfit: '#6366f1', pText: 'فکر کنم کنار بکشم...', sideQuest: 'sq_3_bahram', bubbleP: 75 },
      { id: 'npc_sq4_adv', x: 44, y: 28, spriteKey: 'npc_cap_down', name: 'صاحب رستوران تازه (کمک برای انتخاب دوست)', outfit: '#ca8a04', pText: 'کمک برای انتخاب گروه', sideQuest: 'sq_4_advisor', bubbleP: 50 },
      { id: 'npc_sq4_echo', x: 41, y: 27, spriteKey: 'npc_b1', name: 'گروه دوستان هم‌نظر', outfit: '#d97706', pText: 'همه‌مون موافقیم!', sideQuest: 'sq_4_echo', bubbleP: 90 },
      { id: 'npc_sq5_box', x: 24, y: 14, spriteKey: 'npc_scarf_down', name: 'صندوق پیشنهادهای بی‌نام شهر', outfit: '#dc2626', pText: 'ایده‌های بی‌نام', sideQuest: 'sq_5_box', bubbleP: 60 },
      { id: 'npc_sq5_fight', x: 26, y: 13, spriteKey: 'npc_g1', name: 'دو شهروند در حال جروبحث', outfit: '#ef4444', pText: 'دعوا سرِ جای پارک!', sideQuest: 'sq_5_fight', bubbleP: 45 },
      { id: 'npc_sq6_exam', x: 35, y: 14, spriteKey: 'npc_g0', name: 'دانش‌آموز شب امتحان', outfit: '#0d9488', pText: 'بیدار بمونم یا بخوابم؟', sideQuest: 'sq_6_exam', bubbleP: 60 },
      { id: 'npc_sq6_holder', x: 37, y: 14, spriteKey: 'npc_b2', name: 'سرمایه‌گذار نگران', outfit: '#14b8a6', pText: 'الان باز افت کرد!', sideQuest: 'sq_6_holder', bubbleP: 50 }
    ]
  },

  station: {
    id: 'station',
    name: 'کتاب‌فروشی خانم سکه (شروع ماجرا)',
    palette: 'station',
    music: 'station',
    grid: buildInterior(20, 14, { x: 9, y: 12 }, [
      { x: 9, y: 6, tileChar: 'M' },
      { x: 4, y: 4, tileChar: 'M' },
      { x: 15, y: 4, tileChar: 'C' }
    ]),
    portals: [{ x: 9, y: 12, target: 'overworld', spawnX: 30, spawnY: 33, label: 'خروج به میدان شهر' }],
    restSpots: [{ x: 15, y: 4 }],
    objects: [
      { x: 9, y: 6, type: 'prologue_poker', label: 'میز بازی کارت با خانم سکه (مرحله‌ی شروع)', icon: '🃏' },
      { x: 4, y: 4, type: 'shelf_guides', label: 'قفسه‌ی کارت‌های خلاصه‌ی درس‌ها', icon: '📚' }
    ],
    npcs: [
      { id: 'npc_ms_coin', x: 11, y: 5, spriteKey: 'npc_g3', name: 'خانم سکه', outfit: '#d97706', hair: '#451a03', accessory: 'glasses', action: 'prologue_talk', bubbleP: 85 }
    ]
  },

  court: {
    id: 'court',
    name: 'فصل ۱: دادگاه نتیجه‌ها',
    palette: 'court',
    music: 'court',
    grid: buildInterior(22, 16, { x: 11, y: 14 }, [
      { x: 6, y: 6, tileChar: 'M' },
      { x: 16, y: 6, tileChar: 'M' },
      { x: 6, y: 10, tileChar: 'M' },
      { x: 16, y: 10, tileChar: 'M' },
      { x: 11, y: 4, tileChar: 'M' },
      { x: 4, y: 12, tileChar: 'C' }
    ]),
    portals: [{ x: 11, y: 14, target: 'overworld', spawnX: 11, spawnY: 18, label: 'بازگشت به شهر' }],
    restSpots: [{ x: 4, y: 12 }],
    objects: [
      { x: 6, y: 6, type: 'stage', chapter: 1, stage: '1.1', label: '۱.۱ دادگاه تصمیم‌ها (تصمیم خوب یا نتیجه خوب؟)', icon: '⚖️' },
      { x: 16, y: 6, type: 'stage', chapter: 1, stage: '1.2', label: '۱.۲ ایستگاه هواشناسی (۲۰ روز پیش‌بینی باران)', icon: '🌦️' },
      { x: 6, y: 10, type: 'stage', chapter: 1, stage: '1.3', label: '۱.۳ بازی فکری یا بازی شانسی؟ (فرق مهارت و شانس)', icon: '♟️' },
      { x: 16, y: 10, type: 'stage', chapter: 1, stage: '1.4', label: '۱.۴ «نمی‌دونم» رو با درصد بگو!', icon: '🎯' },
      { x: 11, y: 4, type: 'stage', chapter: 1, stage: 'boss', label: 'آزمون بزرگ فصل ۱: دفاع از پرونده‌ی کافه', icon: '👑' }
    ],
    npcs: [
      { id: 'npc_tina', x: 9, y: 7, spriteKey: 'npc_g0', name: 'تینا (منشی خوش‌برخورد دادگاه)', outfit: '#10b981', action: 'npc_ch1_tina', bubbleP: 75 },
      { id: 'npc_judge', x: 11, y: 3, spriteKey: 'npc_glasses_down', name: 'قاضی حاصلی (فقط به آخرش نگاه می‌کنه!)', outfit: '#374151', accessory: 'glasses', action: 'npc_ch1_judge', bubbleP: 95 }
    ]
  },

  radio: {
    id: 'radio',
    name: 'فصل ۲: رادیو یقین و ورزشگاه',
    palette: 'radio',
    music: 'radio',
    grid: buildInterior(20, 14, { x: 9, y: 12 }, [
      { x: 5, y: 5, tileChar: 'M' },
      { x: 14, y: 5, tileChar: 'M' },
      { x: 5, y: 9, tileChar: 'M' },
      { x: 14, y: 9, tileChar: 'M' },
      { x: 9, y: 8, tileChar: 'M' },
      { x: 9, y: 3, tileChar: 'M' },
      { x: 3, y: 11, tileChar: 'C' }
    ]),
    portals: [{ x: 9, y: 12, target: 'overworld', spawnX: 11, spawnY: 24, label: 'بازگشت به شهر' }],
    restSpots: [{ x: 3, y: 11 }],
    objects: [
      { x: 5, y: 5, type: 'stage', chapter: 2, stage: '2.1', label: '۲.۱ استودیو رادیو (خبر راست یا شایعه؟)', icon: '📻' },
      { x: 14, y: 5, type: 'stage', chapter: 2, stage: '2.2', label: '۲.۲ ورزشگاه (چرا طرفدارها بازی رو دو جور می‌بینن؟)', icon: '⚽' },
      { x: 5, y: 9, type: 'stage', chapter: 2, stage: '2.3', label: '۲.۳ آزمایشگاه باور (چقدر حدس‌هات دقیقه؟)', icon: '🧪' },
      { x: 14, y: 9, type: 'stage', chapter: 2, stage: '2.4', label: '۲.۴ جدول اعداد (تعصب چطور چشم رو می‌بنده؟)', icon: '📊' },
      { x: 9, y: 8, type: 'stage', chapter: 2, stage: '2.5', label: '۲.۵ حدس با بازه‌ی عددی (از فلان عدد تا بهمان عدد)', icon: '📏' },
      { x: 9, y: 3, type: 'stage', chapter: 2, stage: 'boss', label: 'آزمون بزرگ فصل ۲: شرط بستن با آقای حتماً', icon: '👑' }
    ],
    npcs: [
      { id: 'npc_parvin', x: 7, y: 6, spriteKey: 'npc_g1', name: 'دکتر پروین (آماردان دقیق)', outfit: '#3b82f6', accessory: 'glasses', action: 'npc_ch2_parvin', bubbleP: 82 },
      { id: 'npc_sari', x: 4, y: 4, spriteKey: 'npc_cap_down', name: 'آقای سریع (مجری تند و عجول)', outfit: '#f97316', action: 'npc_ch2_sari', bubbleP: 98 }
    ]
  },

  cafe: {
    id: 'cafe',
    name: 'فصل ۳: کافه‌ی بلورین',
    palette: 'cafe',
    music: 'cafe',
    grid: buildInterior(22, 16, { x: 11, y: 14 }, [
      { x: 6, y: 6, tileChar: 'M' },
      { x: 16, y: 6, tileChar: 'M' },
      { x: 6, y: 10, tileChar: 'M' },
      { x: 16, y: 10, tileChar: 'M' },
      { x: 11, y: 4, tileChar: 'M' },
      { x: 17, y: 13, tileChar: 'C' }
    ]),
    portals: [{ x: 11, y: 14, target: 'overworld', spawnX: 48, spawnY: 18, label: 'بازگشت به شهر' }],
    restSpots: [{ x: 17, y: 13 }],
    objects: [
      { x: 6, y: 6, type: 'stage', chapter: 3, stage: '3.1', label: '۳.۱ سطل‌های نتیجه (شانس بود یا تصمیم خودت؟)', icon: '⚖️' },
      { x: 16, y: 6, type: 'stage', chapter: 3, stage: '3.2', label: '۳.۲ گول نخوردن از نتیجه‌ی کم (۱۰ دست در برابر ۱۰۰ دست)', icon: '🎲' },
      { x: 6, y: 10, type: 'stage', chapter: 3, stage: '3.3', label: '۳.۳ دفتر درس‌ها (بعد از باخت چی یاد بگیریم؟)', icon: '📖' },
      { x: 16, y: 10, type: 'stage', chapter: 3, stage: '3.4', label: '۳.۴ ساختن عادتِ روراست بودن با کمک میو', icon: '🔁' },
      { x: 11, y: 4, type: 'stage', chapter: 3, stage: 'boss', label: 'آزمون بزرگ فصل ۳: ریشه‌یابی صادقانه‌ی شکست کافه', icon: '👑' }
    ],
    npcs: [
      { id: 'npc_livan', x: 11, y: 8, spriteKey: 'npc_scarf_down', name: 'آقای لیوان (صاحب کافه‌ی بلورین)', outfit: '#8b5cf6', accessory: 'scarf', action: 'npc_ch3_livan', bubbleP: 78 }
    ]
  },

  house: {
    id: 'house',
    name: 'فصل ۴: خانه‌ی دوستان',
    palette: 'house',
    music: 'house',
    grid: buildInterior(22, 16, { x: 11, y: 14 }, [
      { x: 5, y: 6, tileChar: 'M' },
      { x: 16, y: 6, tileChar: 'M' },
      { x: 11, y: 8, tileChar: 'M' },
      { x: 5, y: 10, tileChar: 'M' },
      { x: 16, y: 10, tileChar: 'M' },
      { x: 11, y: 4, tileChar: 'M' },
      { x: 4, y: 13, tileChar: 'C' }
    ]),
    portals: [{ x: 11, y: 14, target: 'overworld', spawnX: 49, spawnY: 24, label: 'بازگشت به شهر' }],
    restSpots: [{ x: 4, y: 13 }],
    objects: [
      { x: 5, y: 6, type: 'stage', chapter: 4, stage: '4.1', label: '۴.۱ تالار گروه‌ها (انتخاب ۳ هم‌تیمی خوب)', icon: '👥' },
      { x: 16, y: 6, type: 'stage', chapter: 4, stage: '4.2', label: '۴.۲ جلسه‌های مشورت با گروه', icon: '💬' },
      { x: 11, y: 8, type: 'stage', chapter: 4, stage: '4.3', label: '۴.۳ قرص قرمز (انتقاد راست) یا آبی (تعریف الکی)؟', icon: '🔴' },
      { x: 5, y: 10, type: 'stage', chapter: 4, stage: '4.4', label: '۴.۴ جواب پس دادن به کی بهتره؟', icon: '📝' },
      { x: 16, y: 10, type: 'stage', chapter: 4, stage: '4.5', label: '۴.۵ چرا گروه هم‌فکر یک‌طرفه می‌شه؟', icon: '📈' },
      { x: 11, y: 4, type: 'stage', chapter: 4, stage: 'boss', label: 'آزمون بزرگ فصل ۴: قانون‌نامه‌ی گروه سالم', icon: '👑' }
    ],
    npcs: [
      { id: 'npc_coin4', x: 9, y: 5, spriteKey: 'npc_g3', name: 'خانم سکه', outfit: '#d97706', accessory: 'glasses', action: 'npc_ch4_coin', bubbleP: 85 }
    ]
  },

  theater: {
    id: 'theater',
    name: 'فصل ۵: تئاتر جادوگر (حقیقت‌جویی)',
    palette: 'theater',
    music: 'theater',
    grid: buildInterior(22, 16, { x: 11, y: 14 }, [
      { x: 5, y: 6, tileChar: 'M' },
      { x: 16, y: 6, tileChar: 'M' },
      { x: 5, y: 10, tileChar: 'M' },
      { x: 16, y: 10, tileChar: 'M' },
      { x: 11, y: 4, tileChar: 'M' },
      { x: 17, y: 13, tileChar: 'C' }
    ]),
    portals: [{ x: 11, y: 14, target: 'overworld', spawnX: 21, spawnY: 12, label: 'بازگشت به شهر' }],
    restSpots: [{ x: 17, y: 13 }],
    objects: [
      { x: 5, y: 6, type: 'stage', chapter: 5, stage: '5.1', label: '۵.۱ درِ اول: همه‌ی اطلاعات رو رو کن (کیانا)', icon: '🗃️' },
      { x: 16, y: 6, type: 'stage', chapter: 5, stage: '5.2', label: '۵.۲ درِ دوم: حرف رو از گوینده جدا کن (اوریا)', icon: '🎭' },
      { x: 5, y: 10, type: 'stage', chapter: 5, stage: '5.3', label: '۵.۳ درِ سوم: نفع شخصیِ مشاور رو ببین (دانیال)', icon: '⚖️' },
      { x: 16, y: 10, type: 'stage', chapter: 5, stage: '5.4', label: '۵.۴ درِ چهارم: مخالفت دوستانه و بدون دعوا (امید)', icon: '🗣️' },
      { x: 11, y: 4, type: 'stage', chapter: 5, stage: 'boss', label: 'آزمون بزرگ فصل ۵: کشف راز شعبده‌ی استاد ایما', icon: '👑' }
    ],
    npcs: [
      { id: 'npc_ima', x: 11, y: 6, spriteKey: 'npc_boy_down', name: 'استاد ایما (شعبده‌باز)', outfit: '#991b1b', hair: '#0f172a', action: 'npc_ch5_ima', bubbleP: 50 },
      { id: 'npc_torsh', x: 3, y: 4, spriteKey: 'npc_b3', name: 'آقای ترشرو (مشاور بدقلق ولی راستگو)', outfit: '#64748b', action: 'npc_ch5_torsh', bubbleP: 75 }
    ]
  },

  clock: {
    id: 'clock',
    name: 'فصل ۶: برج ساعت (زمان و کنترل هیجان)',
    palette: 'clock',
    music: 'clock',
    grid: buildInterior(20, 14, { x: 9, y: 12 }, [
      { x: 4, y: 5, tileChar: 'M' },
      { x: 15, y: 5, tileChar: 'M' },
      { x: 9, y: 6, tileChar: 'M' },
      { x: 4, y: 9, tileChar: 'M' },
      { x: 15, y: 9, tileChar: 'M' },
      { x: 9, y: 9, tileChar: 'M' },
      { x: 9, y: 3, tileChar: 'M' },
      { x: 3, y: 11, tileChar: 'C' }
    ]),
    portals: [{ x: 9, y: 12, target: 'overworld', spawnX: 38, spawnY: 12, label: 'بازگشت به شهر' }],
    restSpots: [{ x: 3, y: 11 }],
    objects: [
      { x: 4, y: 5, type: 'stage', chapter: 6, stage: '6.1', label: '۶.۱ خودِ امشب و فردا + قانون ۱۰-۱۰-۱۰', icon: '🌗' },
      { x: 15, y: 5, type: 'stage', chapter: 6, stage: '6.2', label: '۶.۲ اتاق چک کردنِ مدام قیمت‌ها', icon: '📉' },
      { x: 9, y: 6, type: 'stage', chapter: 6, stage: '6.3', label: '۶.۳ میز عصبانیت و قانونِ قبل از هیجان', icon: '🛡️' },
      { x: 4, y: 9, type: 'stage', chapter: 6, stage: '6.4', label: '۶.۴ غلک حرف‌های قطعی (میو)', icon: '🐱' },
      { x: 15, y: 9, type: 'stage', chapter: 6, stage: '6.5', label: '۶.۵ کارگاه آینده (تصور شکست و نقشه از آخر)', icon: '🌳' },
      { x: 9, y: 9, type: 'stage', chapter: 6, stage: '6.6', label: '۶.۶ تله‌ی «از اول می‌دونستم!»', icon: '🪓' },
      { x: 9, y: 3, type: 'stage', chapter: 6, stage: 'boss', label: 'آزمون بزرگ فصل ۶: برنامه‌ی خروج پرونده‌ی کافه', icon: '👑' }
    ],
    npcs: [
      { id: 'npc_aghrabe', x: 11, y: 4, spriteKey: 'npc_b1', name: 'آقای عقربه (ساعت‌ساز دانا)', outfit: '#0e7490', accessory: 'glasses', action: 'npc_ch6_aghrabe', bubbleP: 80 }
    ]
  },

  tower: {
    id: 'tower',
    name: 'مرحله‌ی آخر: برج آقای حتماً',
    palette: 'tower',
    music: 'tower',
    grid: buildInterior(22, 16, { x: 11, y: 14 }, [
      { x: 6, y: 10, tileChar: 'M' },
      { x: 16, y: 10, tileChar: 'M' },
      { x: 11, y: 5, tileChar: 'M' },
      { x: 4, y: 13, tileChar: 'C' }
    ]),
    portals: [{ x: 11, y: 14, target: 'overworld', spawnX: 30, spawnY: 6, label: 'بازگشت به شهر' }],
    restSpots: [{ x: 4, y: 13 }],
    objects: [
      { x: 6, y: 10, type: 'tower_floor', floor: 1, label: 'طبقه‌ی ۱: اصلاح باورها با خبر جدید', icon: '🔍' },
      { x: 16, y: 10, type: 'tower_floor', floor: 2, label: 'طبقه‌ی ۲: مناظره‌ی آخر با آقای حتماً', icon: '🎙️' },
      { x: 11, y: 5, type: 'tower_floor', floor: 3, label: 'طبقه‌ی ۳: داوری نهایی پرونده‌ی کافه و پایان بازی', icon: '🏛️' }
    ],
    npcs: [
      { id: 'npc_definitely', x: 11, y: 3, spriteKey: 'npc_b3', name: 'آقای حتماً', outfit: '#64748b', action: 'npc_tower_def', bubbleP: 100 }
    ]
  }
};
