// Prologue (Station 0.1 Character Creator, 0.2 Hidden Pre-test, 0.3 Simple Card Game + 100 Parallel Worlds, 0.4 Plaza Unlock)
import { store } from '../store.js';
import { createRng } from '../rng.js';
import { audio } from '../audio.js';
import { ui } from '../ui.js';
import { HERO_COLORS, HERO_STYLES, getHeroPreviewUrl } from '../pixelArt.js';
import { howtoBox, renderParallelWorldsGrid, runAssessment } from './common.js';

export function startPrologueFlow(worldEngine) {
  const s = store.state;
  if (s.prologueStage === 0) {
    openCharacterCreator(() => startPrologueFlow(worldEngine));
  } else if (s.prologueStage === 1) {
    runAssessment({
      mode: 'pre',
      items: window.GAME_DATA.assessment.pretest_A,
      onComplete: () => {
        s.prologueStage = 2;
        store.save();
        ui.showDialogue([
          { speaker: 'خانم سکه', avatar: 'COIN', text: 'خوش اومدی! شنیدم چند هفته پیش روی کافه‌ی دوستت پول گذاشتی و بعد از ۸ ماه بسته شد؛ حالا همه می‌گن «از اول معلوم بود اشتباه کردی!».' },
          { speaker: 'خانم سکه', avatar: 'COIN', text: 'بیا ببینیم واقعاً اشتباه کردی یا بدشانسی آوردی! بشین پشت این میز کارتِ ساده تا با هم یه دست بازی کنیم (اصلاً لازم نیست قوانین سخت بلد باشی!).' }
        ], () => openProloguePoker(worldEngine));
      }
    });
  } else if (s.prologueStage === 2) {
    openProloguePoker(worldEngine);
  } else {
    ui.toast('شروع ماجرا تموم شده! حالا از در پایین کتاب‌فروشی برو توی میدان شهر.');
  }
}

export function openCharacterCreator(onDone) {
  let name = store.state.playerName || 'مسافر';
  let styleIdx = store.state.heroStyleIdx || 0;
  let colorIdx = store.state.heroColorIdx ?? 7;

  const render = () => {
    const previewUrl = getHeroPreviewUrl(styleIdx, colorIdx);
    ui.openModal(`
      <div class="modal-header">
        <div>
          <div class="modal-title">🚂 ایستگاه قطار: شخصیت خودت رو بساز</div>
          <div class="modal-subtitle">اسم، مدل ظاهر و رنگ لباست رو انتخاب کن تا وارد شهر احتمال شی</div>
        </div>
      </div>
      ${howtoBox('اینجا فقط شخصیت خودت رو انتخاب می‌کنی. بعدش خانم سکه فقط ۳ سوال کوتاه و سریع (یا با گزینه‌ی رد کردن) ازت می‌پرسه تا خیلی زود وارد شهر و تور راهنما بشی!')}
      <div class="grid-2" style="align-items:center">
        <div class="card-box" style="text-align:center;margin-bottom:0">
          <div style="font-size:12px;color:#b6c2dc;margin-bottom:6px">پیش‌نمایش زنده‌ی شخصیت تو:</div>
          <img id="cc-preview" src="${previewUrl}" alt="شخصیت من" style="width:92px;height:122px;object-fit:contain;image-rendering:pixelated;background:#0f172a;border:2px solid var(--accent);border-radius:12px;padding:6px" />
          <div style="margin-top:6px;font-weight:700;color:var(--accent-strong)">${HERO_STYLES[styleIdx]?.name || ''}</div>
        </div>
        <div>
          <div class="card-box">
            <label style="display:block;margin-bottom:6px">اسمت چیه؟</label>
            <input class="input-field" id="cc-name" value="${name}" maxlength="20" />
          </div>
          <div class="card-box" style="margin-bottom:0">
            <label style="display:block;margin-bottom:8px">مدل ظاهر (۵ مدل):</label>
            <div style="display:flex;gap:6px;flex-wrap:wrap">
              ${HERO_STYLES.map((st, i) => `
                <button class="btn btn-sm ${styleIdx === i ? 'btn-primary' : ''}" data-st="${i}">${st.name}</button>
              `).join('')}
            </div>
          </div>
        </div>
      </div>
      <div class="card-box" style="margin-top:10px">
        <label style="display:block;margin-bottom:8px">رنگ لباس (۸ رنگ):</label>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          ${HERO_COLORS.map((c, i) => `
            <button data-cl="${i}" aria-label="رنگ ${i + 1}" style="width:36px;height:36px;border-radius:8px;background:${c};border:${colorIdx === i ? '3px solid #fff' : '1px solid #334'};cursor:pointer"></button>
          `).join('')}
        </div>
      </div>
      <button class="btn btn-primary" style="width:100%" id="cc-start">ورود به کتاب‌فروشی خانم سکه ◀</button>
    `);

    document.getElementById('cc-name').oninput = (e) => { name = e.target.value; };
    document.querySelectorAll('[data-st]').forEach(b => {
      b.onclick = () => { styleIdx = Number(b.dataset.st); render(); };
    });
    document.querySelectorAll('[data-cl]').forEach(b => {
      b.onclick = () => { colorIdx = Number(b.dataset.cl); render(); };
    });
    document.getElementById('cc-start').onclick = () => {
      store.state.playerName = name.trim() || 'مسافر';
      store.state.heroStyleIdx = styleIdx;
      store.state.heroColorIdx = colorIdx;
      store.state.prologueStage = 1;
      store.save();
      audio.playSfx('success');
      ui.closeModal();
      if (onDone) onDone();
    };
  };
  render();
}

export function openProloguePoker(worldEngine) {
  ui.openModal(`
    <div class="modal-header">
      <div>
        <div class="modal-title">🃏 مرحله‌ی شروع: یک دست بازی کارت با خانم سکه</div>
        <div class="modal-subtitle">قوانینش خیلی ساده‌ست — ببین چقدر شانس داری و تصمیم بگیر!</div>
      </div>
    </div>
    ${howtoBox('توی این بازی کارت، تو دوتا از بهترین کارت‌ها (دو آس) رو داری! یعنی از هر ۱۰۰ بار، حدود <b>۸۵ بار</b> می‌بری و فقط ۱۵ بار ممکنه رقیب شانسی کارتِ بهتری رو کنه. خانم سکه ۲۰ سکه گذاشته وسط: می‌خوای باهاش بازی کنی یا کنار بکشی؟')}
    <div class="card-box" style="text-align:center;padding:18px">
      <div style="font-size:32px;letter-spacing:4px;margin-bottom:8px">🂡 🃁</div>
      <p style="font-size:15px">شانس بردِ تو: <strong>۸۵ درصد</strong> | سکه‌ی وسط میز: <strong>۲۰ سکه</strong></p>
    </div>
    <div style="display:flex;gap:12px">
      <button class="btn btn-primary" style="flex:1" id="pk-call">ادامه می‌دم (بازی با ۸۵٪ شانس)</button>
      <button class="btn" style="flex:1" id="pk-fold">کنار می‌کشم (ترجیح می‌دم ریسک نکنم)</button>
    </div>
  `);

  const resolve = (choice) => {
    const rng = createRng('prologue_poker');
    const win = rng.chance(0.85);
    const worlds = renderParallelWorldsGrid(0.85, 'prologue_worlds');
    store.state.prologueCall = (choice === 'call') ? 1 : 0;
    store.state.prologueDone = true;
    store.state.prologueStage = 4;
    if (choice === 'call' && win) store.addCoins(20, 'بازی کارت شروع');
    store.grantGamificationReward({ xp: 40, incrementStreak: true });
    store.save();
    ui.refreshHUD();
    audio.playSfx(choice === 'call' ? 'star' : 'click');

    const msg = choice === 'call'
      ? (win
        ? '✓ توی این شانس برنده شدی! ولی از بردش مهم‌تر اینه: توی ۸۵ تا از ۱۰۰ بارِ مشابه، تصمیم «ادامه دادن» می‌بره.'
        : 'اوه! این دفعه افتاد روی اون ۱۵٪ِ بدشانسی و رقیب برد! ولی آیا با ۸۵٪ شانس، تصمیمت اشتباه بود؟ نه! چون از روی یه نتیجه نمی‌شه گفت تصمیم بده.')
      : `کنار کشیدی! ولی توی تصویر پایین ببین: با این کار ۸۵٪ شانسِ برد رو رها کردی (اگه می‌موندی، توی این دستِ تصادفی ${win ? 'می‌بردی!' : 'می‌باختی، ولی هنوز تصمیم درستی بود.'}).`;

    ui.openModal(`
      <div class="modal-header">
        <div class="modal-title">✨ راز ۱۰۰ دنیای موازی</div>
      </div>
      <div class="feedback-banner ${choice === 'call' ? 'good' : 'info'}">
        <strong>قانون اول شهر احتمال: «کیفیت یک تصمیم رو فقط از روی نتیجه‌ی یک بارش نمی‌فهمیم!»</strong>
        <p style="margin-top:6px">${msg}</p>
      </div>
      ${worlds.html}
      <div class="card-box">
        🎁 هدیه‌ی ورود به شهر: <b>۱۰۰ سکه</b> + <b>نقشه‌ی شهر (M)</b> + <b>گربه‌ی سیاه «میو»</b> + <b>عینک احتمال (Z)</b> + <b>دفتر پیش‌بینی‌ها (J)</b>
      </div>
      <button class="btn btn-primary" style="width:100%" id="pk-exit">خروج از کتاب‌فروشی و ورود به میدان شهر ◀</button>
    `);

    document.getElementById('pk-exit').onclick = () => {
      ui.closeModal();
      worldEngine.setMap('overworld', 30, 22);
      if (!store.state.tourDone) {
        ui.startQuickTour(() => {
          ui.toast('حالا آماده‌ای! برو سمت چپ داخل دادگاه فصل ۱ (یا روی نقشه M دبل‌کلیک کن).');
        });
      } else {
        ui.toast('خوش اومدی به میدان شهر! می‌تونی با مردم صحبت کنی، روی تابلوی وسط میدان شرط ببندی، یا بری سمت چپ داخل دادگاه فصل ۱.');
      }
    };
  };

  document.getElementById('pk-call').onclick = () => resolve('call');
  document.getElementById('pk-fold').onclick = () => resolve('fold');
}
