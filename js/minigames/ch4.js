// Chapter 4: House of Friends — Plain Everyday Persian + How-To Guides
import { store, calcGroupQ } from '../store.js';
import { createRng } from '../rng.js';
import { audio } from '../audio.js';
import { ui } from '../ui.js';
import { howtoBox, finishStageScreen, checkAssistOffer } from './common.js';

export function getPickedGroup() {
  const all = window.GAME_DATA.ch4.candidates;
  const ids = store.state.groupMemberIds || ['sara', 'behrouz', 'mahan'];
  return all.filter(c => ids.includes(c.id));
}

export function launchCh4Stage(stageId, onDone) {
  const data = window.GAME_DATA.ch4;
  if (stageId === '4.1') runStage4_1(data.candidates, onDone);
  else if (stageId === '4.2') runStage4_2(data.sessions_4_2, onDone);
  else if (stageId === '4.3') runStage4_3(onDone);
  else if (stageId === '4.4') runStage4_4(data.accountability_4_4, onDone);
  else if (stageId === '4.5') runStage4_5(data.drift_4_5, onDone);
  else if (stageId === 'boss') checkAssistOffer(4, (assist) => runCh4Boss(data.boss_charter, assist, onDone));
}

function runStage4_1(candidates, onDone) {
  const picked = new Set(store.state.groupMemberIds || []);
  const render = () => {
    ui.openModal(`
      <div class="modal-header">
        <div>
          <div class="modal-title">👥 ۴.۱ انتخاب ۳ هم‌تیمی برای گروه مشورت</div>
          <div class="modal-subtitle">از بین این ۶ نفر، ۳ تا هم‌تیمی انتخاب کن که بهت کمک کنن درست‌تر فکر کنی</div>
        </div>
        <button class="btn btn-sm" id="c4-x">خروج</button>
      </div>
      ${howtoBox('اخلاق و کار هر کدوم رو بخون. یادت باشه یه تیم خوب کسی رو لازم داره که باهات هم‌فکر نباشه و روراست ایرادها رو بگه، نه فقط رفیق‌هایی که الکی بگن «آفرین»! (توی ادامه می‌تونی اعضای تیمت رو عوض کنی).')}
      <div class="grid-2">
        ${candidates.map(c => `
          <div class="card-box" style="margin-bottom:0;border-color:${picked.has(c.id) ? '#ffd166' : 'rgba(255,255,255,0.12)'}">
            <div style="display:flex;justify-content:space-between;align-items:center">
              <strong>${c.icon} ${c.name}</strong>
              <span class="pill-badge">${c.job}</span>
            </div>
            <div style="font-size:12px;color:#ffd166;margin:4px 0">${c.style}</div>
            <p style="font-size:13px;color:#b6c2dc;margin-bottom:8px">${c.bio}</p>
            <button class="btn btn-sm ${picked.has(c.id) ? 'btn-primary' : ''}" data-gm="${c.id}">
              ${picked.has(c.id) ? '✓ عضو تیم شد' : 'انتخاب به عنوان هم‌تیمی'}
            </button>
          </div>
        `).join('')}
      </div>
      <button class="btn btn-ok" style="width:100%;margin-top:12px" id="gm-save" ${picked.size !== 3 ? 'disabled' : ''}>تایید گروه ۳ نفره (${picked.size}/3)</button>
    `);
    document.getElementById('c4-x').onclick = () => ui.closeModal();
    document.querySelectorAll('[data-gm]').forEach(b => b.onclick = () => {
      const id = b.dataset.gm;
      if (picked.has(id)) picked.delete(id);
      else if (picked.size < 3) picked.add(id);
      render();
    });
    document.getElementById('gm-save').onclick = () => {
      const ids = Array.from(picked);
      const members = candidates.filter(c => ids.includes(c.id));
      const Q = calcGroupQ(members);
      store.state.groupMemberIds = ids;
      store.state.groupQ = Q;
      store.unlockTool('H');
      finishStageScreen({
        chapter: 4, stage: '4.1', title: '۴.۱ ساختن گروه دوستان', score: Q,
        revealText: `کیفیت تیمِ (${members.map(m => m.name).join('، ')}) شد ${Q} از ۱۰۰! ابزار کمک گرفتن از گروه (H) توی نوار بالا باز شد.`,
        onDone
      });
    };
  };
  render();
}

function runStage4_2(sessions, onDone) {
  const members = getPickedGroup();
  let idx = 0, totalScore = 0;

  const render = () => {
    if (idx >= sessions.length) {
      finishStageScreen({
        chapter: 4, stage: '4.2', title: '۴.۲ جلسه‌های مشورت', score: Math.round(totalScore / sessions.length),
        revealText: 'وقتی هم‌تیمی‌هات متنوع باشن، ایرادهای پنهان طرحت رو بهت می‌گن تا برآوردت به واقعیت نزدیک‌تر بشه!',
        onDone
      });
      return;
    }
    const s = sessions[idx];
    let step = 'pre', preEst = 50;
    const renderInner = () => {
      if (step === 'pre') {
        ui.openModal(`
          <div class="modal-header"><div class="modal-title">💬 ۴.۲ جلسه‌ی ${idx + 1}/3: ${s.title}</div></div>
          ${howtoBox('اول خودت بدون تاثیر بقیه یه درصد بده، بعد ببین ۳ هم‌تیمیِ انتخابت چی می‌گن و اگه حرفاشون منطقی بود حدست رو بهتر کن!')}
          <div class="card-box"><p>${s.context}</p></div>
          <div class="slider-row"><span>حدس اول خودت چند درصد شانس موفقیت داره؟</span><input type="range" id="s42-pre" min="5" max="95" value="${preEst}" /><b>${preEst}٪</b></div>
          <button class="btn btn-primary" id="s42-ask">شنیدن نظر ۳ هم‌تیمی ◀</button>
        `);
        document.getElementById('s42-pre').oninput = (e) => { preEst = Number(e.target.value); e.target.nextElementSibling.textContent = `${preEst}٪`; };
        document.getElementById('s42-ask').onclick = () => { step = 'post'; renderInner(); };
      } else {
        let postEst = preEst;
        const memberLines = members.map(m => {
          let line = m.lines.agree;
          if (m.O >= 7) line = m.lines.outcome;
          else if (m.D >= 7 && m.A >= 7 && s.p_true < 0.5) line = m.lines.challenge;
          else if (m.D <= 3) line = m.lines.agree;
          return `<div class="card-box" style="margin-bottom:6px"><strong>${m.icon} ${m.name}:</strong> ${line}</div>`;
        }).join('');

        ui.openModal(`
          <div class="modal-header"><div class="modal-title">💬 نظر اعضای گروه درباره‌ی: ${s.title}</div></div>
          ${memberLines}
          <div class="slider-row"><span>حالا با حرف‌های تیمت حدس نهایی‌ات چند درصده؟</span><input type="range" id="s42-post" min="5" max="95" value="${postEst}" /><b>${postEst}٪</b></div>
          <button class="btn btn-ok" id="s42-ok">ثبت نظر نهایی ◀</button>
        `);
        document.getElementById('s42-post').oninput = (e) => { postEst = Number(e.target.value); e.target.nextElementSibling.textContent = `${postEst}٪`; };
        document.getElementById('s42-ok').onclick = () => {
          const err = Math.abs(postEst / 100 - s.p_true);
          const sc = Math.max(0, Math.round(100 - err * 150));
          totalScore += sc;
          ui.toast(`شانس واقعی این کار ${Math.round(s.p_true * 100)}٪ بود!`);
          idx++;
          render();
        };
      }
    };
    renderInner();
  };
  render();
}

function runStage4_3(onDone) {
  const cases = [
    { q: 'طرح فروشگاه جدید: همه‌چیز قشنگه ولی هزینه‌ی کرایه بار اشتباهی نصف حساب شده!', hasFlaw: true, clue: 'سرنخ ۱: خرج حمل ۲ برابر واقعیه' },
    { q: 'ساختن پارک محله: بودجه متعادله و همه‌ی همسایه‌ها موافقن.', hasFlaw: false, clue: 'بدون عیب' },
    { q: 'خرید دستگاه چاپ: فروشنده هیچ ضمانتی نداده و قطعاتش هم پیدا نمی‌شه.', hasFlaw: true, clue: 'سرنخ ۲: نبود ضمانت' },
    { q: 'برگزاری جشن مدرسه: دو برابرِ جایِ سالن بلیت فروختن و ممکنه شلوغی خطرناک شه.', hasFlaw: true, clue: 'سرنخ ۳: کمبود جا' }
  ];
  let idx = 0, mood = 6, cluesFound = [], hits = 0;

  const render = () => {
    if (idx >= cases.length) {
      const score = Math.round((hits / 3) * 100);
      finishStageScreen({
        chapter: 4, stage: '4.3', title: '۴.۳ قرص قرمز یا آبی؟', score,
        revealText: `${cluesFound.length} تا از عیب‌های پنهان رو با «قرص قرمز» کشف کردی! تعریف الکی (قرص آبی) فقط لحظه‌ای حالت رو خوب می‌کنه اما مشکل‌های خطرناک رو پنهان نگه می‌داره.`,
        onDone
      });
      return;
    }
    const c = cases[idx];
    ui.openModal(`
      <div class="modal-header">
        <div>
          <div class="modal-title">🔴🔵 ۴.۳ حقیقتِ تلخ یا تعریف شیرین؟ (${idx + 1}/4)</div>
          <div class="modal-subtitle">روحیه‌ی فعلی: ${mood}</div>
        </div>
      </div>
      ${howtoBox('از هم‌تیمی‌هات چی می‌خوای؟ اگه نقشه ایراد واقعی داره، «قرص قرمز» عیبش رو لو می‌ده تا جلوی ضرر رو بگیری (ولی روحیه‌ات ۲ تا کم می‌شه). «قرص آبی» فقط تعریف می‌کنه تا حال کنی!')}
      <div class="card-box"><p>${c.q}</p></div>
      <div style="display:flex;gap:10px">
        <button class="btn btn-danger" style="flex:1" id="p-red">🔴 قرص قرمز: راستش رو بگو کجاش ایراد داره؟ (-۲ روحیه)</button>
        <button class="btn btn-primary" style="flex:1" id="p-blue">🔵 قرص آبی: فقط تعریف کن و نگو ایراد داره (+۲ روحیه)</button>
      </div>
    `);
    document.getElementById('p-red').onclick = () => {
      mood -= 2;
      if (c.hasFlaw) { hits++; cluesFound.push(c.clue); ui.toast(`🔴 ایرادش پیدا شد: ${c.clue}`); }
      else ui.toast('این یکی مشکلی نداشت، ولی پرسیدنش خوب بود!');
      idx++; render();
    };
    document.getElementById('p-blue').onclick = () => {
      mood += 2;
      ui.toast('🔵 خوشحال شدی ولی اگه ایرادی داشت از زیر دستت در رفت.');
      idx++; render();
    };
  };
  render();
}

function runStage4_4(rounds, onDone) {
  const rng = createRng('ch4_acc');
  const conditions = rng.shuffle([
    'مخاطبت هنوز نظر خودش رو نگفته و کنجکاوه هر دو طرف رو بشنوه',
    'مخاطبت کاملاً با نظر تو موافقه و ازت حمایت می‌کنه',
    'تنهایی و قرار نیست برای کسی توضیح بدی'
  ]);
  let idx = 0, conSum = 0;

  const render = () => {
    if (idx >= rounds.length) {
      const avgCon = conSum / rounds.length;
      const score = Math.min(100, Math.round((avgCon / 2) * 100));
      finishStageScreen({
        chapter: 4, stage: '4.4', title: '۴.۴ جواب پس دادن به کی بهتره؟', score,
        revealText: `به طور میانگین توی هر نوبت ${avgCon.toFixed(1)} تا دلیل مخالف رو هم بررسی کردی! وقتی برای کسی توضیح می‌دی که نظرش رو نمی‌دونی، مجبور می‌شی دلایل مخالف رو هم ببینی و بهتر فکر کنی.`,
        onDone
      });
      return;
    }

    const r = rounds[idx];
    const cond = conditions[idx];
    const picked = new Set();
    const shuffledCards = rng.shuffle(r.cards);

    const renderPick = () => {
      ui.openModal(`
        <div class="modal-header">
          <div>
            <div class="modal-title">📝 ۴.۴ آزمایش جواب پس دادن — دور ${idx + 1}/3</div>
            <div class="modal-subtitle">شرایط: <b>${cond}</b> | حداکثر ۵ دلیل انتخاب کن (${picked.size}/5)</div>
          </div>
        </div>
        ${howtoBox('می‌خوایم به یه مخاطب دلیل بیاریم. تا ۵ تا کارت دلیل انتخاب کن (نکته‌ی مهم: فقط دلیل‌های موافق رو برنگردون! حتماً دلیل‌های مخالف و خطراتش رو هم کنارش بیار تا تصمیمت واقعی باشه).')}
        <div class="card-box"><strong>موضوع: ${r.title}</strong></div>
        <div style="display:flex;flex-direction:column;gap:6px;max-height:44vh;overflow-y:auto">
          ${shuffledCards.map(cd => `
            <button class="choice-btn ${picked.has(cd.id) ? 'btn-primary' : ''}" data-ac="${cd.id}">
              ${picked.has(cd.id) ? '✓ ' : '☐ '} ${cd.text}
            </button>
          `).join('')}
        </div>
        <button class="btn btn-ok" style="width:100%;margin-top:10px" id="ac-go" ${picked.size === 0 ? 'disabled' : ''}>ارسال دلیل‌ها</button>
      `);
      document.querySelectorAll('[data-ac]').forEach(b => b.onclick = () => {
        const id = b.dataset.ac;
        if (picked.has(id)) picked.delete(id);
        else if (picked.size < 5) picked.add(id);
        renderPick();
      });
      document.getElementById('ac-go').onclick = () => {
        const cons = Array.from(picked).filter(id => r.cards.find(x => x.id === id)?.side === 'con').length;
        conSum += Math.min(2, cons);
        idx++;
        render();
      };
    };
    renderPick();
  };
  render();
}

function runStage4_5(cfg, onDone) {
  let dots = [...cfg.initialDots];
  let baselineDots = [...cfg.initialDots];
  let round = 0;

  const stepDrift = (arr) => arr.map(v => {
    const neighbors = arr.filter(x => Math.abs(x - v) <= 15);
    const avg = neighbors.reduce((s, x) => s + x, 0) / neighbors.length;
    return Math.round(v + (avg - v) * 0.45);
  });

  const meanErr = (arr) => Math.abs(arr.reduce((s, x) => s + x, 0) / arr.length - cfg.truth);

  const render = () => {
    if (round >= 5) {
      const baseErr = meanErr(baselineDots);
      const userErr = meanErr(dots);
      const score = userErr <= baseErr ? Math.min(100, Math.round(60 + (baseErr - userErr) * 3)) : 40;
      finishStageScreen({
        chapter: 4, stage: '4.5', title: '۴.۵ چرا گروه هم‌فکر یک‌طرفه می‌شه؟', score,
        revealText: `اگه کاری نمی‌کردی، خطای میانگین تیم از حقیقت (${cfg.truth}) می‌شد ${baseErr.toFixed(1)}؛ با کمک تو خطاش شد ${userErr.toFixed(1)}! وقتی چند نفر هم‌فکر کنار همن، نظرشون به یه سمت می‌لغزه مگر اینکه یک نفر از بیرون وارد شه.`,
        onDone
      });
      return;
    }

    const avg = (dots.reduce((s, x) => s + x, 0) / dots.length).toFixed(1);
    ui.openModal(`
      <div class="modal-header">
        <div>
          <div class="modal-title">📈 ۴.۵ آزمایش لغزشِ گروه به یک سمت — دور ${round + 1}/5</div>
          <div class="modal-subtitle">هر نقطه‌ی زرد یعنی نظرِ یک عضو گروه (از ۰ تا ۱۰۰). میانگین الان: ${avg}</div>
        </div>
      </div>
      ${howtoBox('ببین آدم‌هایی که نظرشون به هم نزدیکه مدام به سمت هم کشیده می‌شن و بقیه رو یادشون می‌ره! توی این ۵ دور یا یک نفر از بیرون گروه اضافه کن یا جمع بسته رو بشکن تا میانگین تیم نزدیک حقیقت پنهان بمونه.')}
      <div class="card-box">
        <div style="position:relative;height:44px;background:#0b101b;border-radius:8px;border:1px solid #3c4c70">
          ${dots.map(d => `<div style="position:absolute;left:${d}%;top:14px;width:12px;height:12px;border-radius:50%;background:#f4b942;transform:translateX(-50%)"></div>`).join('')}
        </div>
        <div style="display:flex;justify-content:space-between;font-size:11px;margin-top:4px"><span>0</span><span>50</span><span>100</span></div>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <button class="btn btn-primary" id="dr-out">+ بیار یه نفر از بیرون گروه (نقطه ۴۲)</button>
        <button class="btn btn-ok" id="dr-brk">شکستن جمعِ بسته و گفتگو با همه</button>
        <button class="btn" id="dr-none">فقط تماشا کن (بدون دخالت)</button>
      </div>
    `);
    document.getElementById('dr-out').onclick = () => {
      dots.push(40 + (round % 3) * 2);
      dots = stepDrift(dots); baselineDots = stepDrift(baselineDots);
      round++; render();
    };
    document.getElementById('dr-brk').onclick = () => {
      dots = dots.map((d, i) => Math.round(d * 0.7 + (i % 2 === 0 ? 45 : 35) * 0.3));
      baselineDots = stepDrift(baselineDots);
      round++; render();
    };
    document.getElementById('dr-none').onclick = () => {
      dots = stepDrift(dots); baselineDots = stepDrift(baselineDots);
      round++; render();
    };
  };
  render();
}

function runCh4Boss(charter, assistMode, onDone) {
  const picked = new Set();
  const render = () => {
    ui.openModal(`
      <div class="modal-header">
        <div>
          <div class="modal-title">👑 آزمون بزرگ فصل ۴: نوشتن قانون‌نامه‌ی گروه سالم</div>
          <div class="modal-subtitle">از این ۱۰ تا قانون، ۶ تا قانون درست رو انتخاب کن (${picked.size}/6)</div>
        </div>
        <button class="btn btn-sm" id="b4-x">خروج</button>
      </div>
      ${howtoBox('یک گروهِ دوستِ عالی چه قوانینی باید داشته باشه؟ ۶ تا قانونی رو انتخاب کن که آزادیِ مخالفت، صادقانه حرف زدن و فکر مستقل رو تشویق می‌کنن — نه قوانین تعارف و پنهان‌کاری!')}
      ${assistMode ? '<div class="feedback-banner info">💡 راهنمای کمکی: برچسب «معتبر» رو انتخاب کن و از سانسور کردن باخت‌ها دوری کن.</div>' : ''}
      <div style="display:flex;flex-direction:column;gap:6px;max-height:46vh;overflow-y:auto">
        ${charter.map(ch => `
          <button class="choice-btn ${picked.has(ch.id) ? 'btn-primary' : ''}" data-ch="${ch.id}">
            ${picked.has(ch.id) ? '✓ ' : '☐ '} ${ch.text} ${assistMode ? `<span class="pill-badge">${ch.valid ? 'معتبر' : 'غلط'}</span>` : ''}
          </button>
        `).join('')}
      </div>
      <button class="btn btn-ok" style="width:100%;margin-top:10px" id="b4-sub" ${picked.size !== 6 ? 'disabled' : ''}>تصویب قانون‌نامه و بررسی پرونده‌ی کافه</button>
    `);
    document.getElementById('b4-x').onclick = () => ui.closeModal();
    document.querySelectorAll('[data-ch]').forEach(b => b.onclick = () => {
      const id = b.dataset.ch;
      if (picked.has(id)) picked.delete(id);
      else if (picked.size < 6) picked.add(id);
      render();
    });
    document.getElementById('b4-sub').onclick = () => {
      const validCount = Array.from(picked).filter(id => charter.find(x => x.id === id)?.valid).length;
      const score = Math.round((validCount / 6) * 100);
      const passed = validCount >= 4;
      store.recordBossResult(4, score, passed);
      ui.refreshHUD();
      audio.playSfx(passed ? 'star' : 'fail');
      ui.openModal(`
        <div class="modal-header"><div class="modal-title">${passed ? '✨ قانون‌نامه‌ی گروه سالم تصویب شد!' : '📋 چند تا از قانون‌ها خوب نبودن'}</div></div>
        <div class="feedback-banner ${passed ? 'good' : 'bad'}">
          <p>${validCount} تا از ۶ قانونی که انتخاب کردی عالی بودن (${score} از ۱۰۰).</p>
          ${passed
            ? '<p style="margin-top:6px">سارا و دکتر نیلوفر با این قانون‌ها نقطه‌ضعف پرونده‌ی کافه‌ت رو پیدا می‌کنن:<br/>🧩 <strong>سرنخ ۴ از گذشته‌ی کافه:</strong> «فقط با یک دوست هم‌عقیده (بهروز) مشورت کرده بودی و هیچ مخالفی کنارت نبود!»<br/>🃏 کارت راهنمای فصل ۴ باز شد!</p>'
            : '<p style="margin-top:6px">برای قبولی حداقل ۴ قانون درست لازمه. قوانین تعارفی رو خط بزن!</p>'
          }
        </div>
        <button class="btn btn-primary" id="b4-end">ادامه ◀</button>
      `);
      document.getElementById('b4-end').onclick = () => { ui.closeModal(); if (onDone) onDone(); };
    };
  };
  render();
}
