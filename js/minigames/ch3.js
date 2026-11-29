// Chapter 3: Crystal Cafe — Plain Everyday Persian + How-To Guides
import { store, calcCAL } from '../store.js';
import { createRng } from '../rng.js';
import { audio } from '../audio.js';
import { ui } from '../ui.js';
import { howtoBox, finishStageScreen, checkAssistOffer } from './common.js';

export function launchCh3Stage(stageId, onDone) {
  const data = window.GAME_DATA.ch3;
  if (stageId === '3.1') runStage3_1(data.buckets_3_1, onDone);
  else if (stageId === '3.2') runStage3_2(onDone);
  else if (stageId === '3.3') runStage3_3(data.lessons_3_3, onDone);
  else if (stageId === '3.4') runStage3_4(data.habit_routines_3_4, onDone);
  else if (stageId === 'boss') checkAssistOffer(3, (assist) => runCh3Boss(data.boss_facts, assist, onDone));
}

function runStage3_1(pool, onDone) {
  const rng = createRng('ch3_buckets');
  const selfs = rng.shuffle(pool.filter(x => x.owner === 'self')).slice(0, 6);
  const others = rng.shuffle(pool.filter(x => x.owner === 'other')).slice(0, 6);
  const cases = rng.shuffle([...selfs, ...others]);

  let idx = 0, correct = 0, sb = 0, ob = 0;
  const buckets = [
    { key: 'luck', label: '🎲 شانس بوده' },
    { key: 'skill', label: '🧠 کار و تصمیمِ خود فرد بوده' },
    { key: 'mixed', label: '⚖️ ترکیبِ هر دوتاشون بوده' }
  ];

  const render = () => {
    if (idx >= cases.length) {
      const score = Math.round((correct / cases.length) * 100);
      finishStageScreen({
        chapter: 3, stage: '3.1', title: '۳.۱ سطل‌های نتیجه', score,
        revealText: `تعداد دفعاتی که به نفع خودت قضاوت کردی: ${sb} | قضاوت سخت‌گیرانه درباره بقیه: ${ob}. خیلی وقت‌ها ما بردهای خودمون رو فقط به هوشمون ربط می‌دیم و برد بقیه رو به شانس! اینجا دیدی چطور باید منصف باشیم.`,
        onDone
      });
      return;
    }

    const c = cases[idx];
    const order = rng.shuffle(buckets);
    ui.openModal(`
      <div class="modal-header">
        <div>
          <div class="modal-title">⚖️ ۳.۱ سطل‌های نتیجه — داستان ${idx + 1} از ۱۲</div>
          <div class="modal-subtitle">${c.owner === 'self' ? '👤 داستانِ خودت' : '👥 داستانِ یکی دیگه'} — (${c.result === 'win' ? 'برده' : 'باخته'})</div>
        </div>
        <button class="btn btn-sm" id="b3-x">خروج</button>
      </div>
      ${howtoBox('ماجرای زیر رو بخون و بگو نتیجه‌اش بیشتر کار شانس بوده، کار تصمیم خود آدم، یا هر دوتاش! هر تشخیص درست ۳ سکه جایزه داره (جای دکمه‌ها هم هر بار عوض می‌شه تا تقلب نشه).')}
      <div class="card-box"><p style="font-size:15px">${c.text}</p></div>
      <div style="display:flex;flex-direction:column;gap:8px">
        ${order.map(b => `<button class="choice-btn" data-bk="${b.key}">${b.label}</button>`).join('')}
      </div>
    `);
    document.getElementById('b3-x').onclick = () => ui.closeModal();
    document.querySelectorAll('[data-bk]').forEach(btn => {
      btn.onclick = () => {
        const pick = btn.dataset.bk;
        if (pick === c.truth) {
          correct++;
          store.addCoins(3, 'تشخیص درست شانس و مهارت');
          audio.playSfx('coin');
          ui.toast(`✓ دقیق گفتی (+۳ سکه)! ${c.why}`);
        } else {
          store.addCoins(-3, 'تشخیص اشتباه');
          audio.playSfx('fail');
          ui.toast(`✗ ${c.why}`);
          if (c.owner === 'self') {
            if ((c.result === 'win' && pick === 'skill' && c.truth !== 'skill') ||
                (c.result === 'loss' && pick === 'luck' && c.truth !== 'luck')) sb++;
          } else {
            if ((c.result === 'win' && pick === 'luck' && c.truth !== 'luck') ||
                (c.result === 'loss' && pick === 'skill' && c.truth !== 'skill')) ob++;
          }
        }
        ui.refreshHUD();
        idx++;
        render();
      };
    });
  };
  render();
}

function runStage3_2(onDone) {
  const rng = createRng('ch3_snackwell');
  const strats = [
    { id: 'A', p: 0.5 },
    { id: 'B', p: 0.6 },
    { id: 'C', p: 0.7 }
  ];
  const hidden = rng.pick(strats);
  const sample10 = Array.from({ length: 10 }, () => rng.chance(hidden.p));
  const wins10 = sample10.filter(Boolean).length;

  let guessId = null;
  let step1Score = 0;

  ui.openModal(`
    <div class="modal-header">
      <div>
        <div class="modal-title">🎲 ۳.۲ گول نخوردن از نتیجه‌ی کم — بخش ۱</div>
        <div class="modal-subtitle">سه روشِ پنهان داریم (۵۰٪، ۶۰٪ و ۷۰٪). از یکی فقط ۱۰ دست بازی کردیم!</div>
      </div>
    </div>
    ${howtoBox('ما فقط ۱۰ بار یک روش رو امتحان کردیم و نتیجه‌اش پایین اومده. حدس بزن کدوم روش بوده و با خط‌کش بگو چقدر مطمئنی (حواست باشه توی ۱۰ تا آزمایش، تشخیصِ دقیق خیلی سخته، پس الکی ۱۰۰٪ نده!).')}
    <div class="card-box" style="text-align:center">
      <div style="display:flex;gap:6px;justify-content:center;flex-wrap:wrap;margin-bottom:8px">
        ${sample10.map(w => `<span class="pill-badge ${w ? 'pill-good' : 'pill-bad'}">${w ? '✓ برد' : '✗ باخت'}</span>`).join('')}
      </div>
      <strong>نتیجه توی این ۱۰ دست: ${wins10} برد از ۱۰</strong>
    </div>
    <div style="display:flex;gap:8px;margin-bottom:10px">
      ${strats.map(s => `<button class="btn sw-pick" style="flex:1" data-sid="${s.id}">روش ${s.id} (${Math.round(s.p * 100)}٪ شانس)</button>`).join('')}
    </div>
    <div class="slider-row">
      <span>چند درصد مطمئنی حدست درسته؟</span>
      <input type="range" id="sw-c" min="34" max="99" value="55" oninput="document.getElementById('sw-cv').textContent=this.value+'٪'" />
      <b id="sw-cv">55٪</b>
    </div>
    <button class="btn btn-primary" id="sw-go" disabled>ثبت حدس و رفتن به بخش ۲ ◀</button>
  `);

  document.querySelectorAll('.sw-pick').forEach(b => b.onclick = () => {
    guessId = b.dataset.sid;
    document.querySelectorAll('.sw-pick').forEach(x => x.classList.remove('btn-primary'));
    b.classList.add('btn-primary');
    document.getElementById('sw-go').disabled = false;
  });

  document.getElementById('sw-go').onclick = () => {
    const conf = Number(document.getElementById('sw-c').value) / 100;
    const o = guessId === hidden.id ? 1 : 0;
    step1Score = calcCAL([{ p: Math.max(0.5, conf), outcome: o }]);
    ui.toast(`روش واقعی ${hidden.id} (${Math.round(hidden.p * 100)}٪) بود! با فقط ۱۰ دست به سختی می‌شه فرقشون رو فهمید.`);

    const badRun = [true, false, false, true, false, true, false, false, true, false];
    ui.openModal(`
      <div class="modal-header">
        <div>
          <div class="modal-title">⚠️ ۳.۲ بخش دوم: وقتی یه روش خوب یه دور بد میاره</div>
          <div class="modal-subtitle">شفاف‌سازی با تو</div>
        </div>
      </div>
      <div class="feedback-banner info">
        <strong>📢 شفاف‌سازی (اصل شانس صادق): این نمونه عمداً از میان دورهای بد انتخاب شده است!</strong>
        <p style="margin-top:4px">یک روش واقعاً عالی که <b>۷۰٪ مواقع می‌بره</b>، اینجا توی ۱۰ دستِ بدشانس فقط ۴ بار برده:</p>
      </div>
      <div class="card-box" style="text-align:center">
        ${badRun.map(w => `<span class="pill-badge ${w ? 'pill-good' : 'pill-bad'}" style="margin:2px">${w ? '✓' : '✗'}</span>`).join('')}
      </div>
      <p style="margin-bottom:10px">الان چیکار می‌کنی؟ این روشِ ۷۰ درصدی رو نگه می‌داری یا عوضش می‌کنی؟</p>
      <div style="display:flex;gap:10px">
        <button class="btn btn-ok" style="flex:1" id="sw-keep">نگهش می‌دارم (۱۰ دست خیلی کمه، نباید زود قضاوت کرد)</button>
        <button class="btn btn-danger" style="flex:1" id="sw-drop">عوضش می‌کنم (دیگه به درد نمی‌خوره!)</button>
      </div>
    `);

    const finish = (kept) => {
      const part2Score = kept ? 100 : 20;
      const total = Math.round(0.5 * step1Score + 0.5 * part2Score);
      const simRng = createRng('ch3_100_sim');
      let simWins = 0;
      for (let i = 0; i < 100; i++) if (simRng.chance(0.7)) simWins++;
      finishStageScreen({
        chapter: 3, stage: '3.2', title: '۳.۲ گول نخوردن از نتیجه‌ی کم', score: total,
        revealText: `توی شبیه‌سازی ۱۰۰ دستِ همین روش ۷۰٪، نتیجه شد ${simWins} برد! آدم‌هایی که از ۱۰ تا نتیجه‌ی اول ناامید می‌شن، بهترین روش‌هاشون رو الکی دور می‌ریزن.`,
        onDone
      });
    };
    document.getElementById('sw-keep').onclick = () => finish(true);
    document.getElementById('sw-drop').onclick = () => finish(false);
  };
}

function runStage3_3(stories, onDone) {
  let idx = 0, sum = 0;
  const rng = createRng('ch3_lessons');
  const render = () => {
    if (idx >= stories.length) {
      finishStageScreen({
        chapter: 3, stage: '3.3', title: '۳.۳ دفتر درس‌ها', score: Math.round(sum / stories.length),
        revealText: 'یه درسِ خوب یعنی نه خودت رو تحقیر کنی و نه بگی «شانسم نحسه»؛ بلکه بنویسی دفعه بعد چه کار عملی‌ای رو بهتر انجام بدی!',
        onDone
      });
      return;
    }
    const st = stories[idx];
    const opts = rng.shuffle(st.options);
    ui.openModal(`
      <div class="modal-header"><div class="modal-title">📖 ۳.۳ دفتر درس‌ها — داستان ${idx + 1}/8</div></div>
      ${howtoBox('ماجرای یکی از مشتری‌های کافه رو بخون و انتخاب کن کدوم جمله بهترین «درسِ کاربردی» برای دفعه‌ی بعده (نه غر زدن، نه قهر کردن).')}
      <div class="card-box"><p>${st.story}</p></div>
      <div style="display:flex;flex-direction:column;gap:8px">
        ${opts.map((op, i) => `<button class="choice-btn" data-ls="${i}">${op.text}</button>`).join('')}
      </div>
    `);
    document.querySelectorAll('[data-ls]').forEach(b => b.onclick = () => {
      const op = opts[Number(b.dataset.ls)];
      sum += op.score;
      audio.playSfx(op.score >= 60 ? 'success' : 'fail');
      idx++;
      render();
    });
  };
  render();
}

function runStage3_4(routines, onDone) {
  let pickedRoutine = null;
  let hand = 0, ranCount = 0, qualSum = 0;
  const rng = createRng('ch3_habit');

  const renderPick = () => {
    ui.openModal(`
      <div class="modal-header">
        <div>
          <div class="modal-title">🔁 ۳.۴ ساختن عادت یادگیری با میو</div>
          <div class="modal-subtitle">هر اتفاقی افتاد (چه بردی چه باختی) روال خودت رو اجرا کن تا پاداش بگیری</div>
        </div>
      </div>
      ${howtoBox('توی ۵ دست کوتاهِ پیش رو، بعد از هر برد یا باخت، گربه میو بهت یادآوری می‌کنه عادتت رو انجام بدی. روالی که با صداقت شانس و تصمیم رو ببینه همیشه ستاره‌ی صداقت می‌گیره! اول عادتت رو انتخاب کن:')}
      <div style="display:flex;flex-direction:column;gap:8px">
        ${routines.map((r, i) => `<button class="choice-btn" data-rt="${i}">${r.title}</button>`).join('')}
      </div>
    `);
    document.querySelectorAll('[data-rt]').forEach(b => b.onclick = () => {
      pickedRoutine = routines[Number(b.dataset.rt)];
      renderHand();
    });
  };

  const renderHand = () => {
    if (hand >= 5) {
      const execRate = ranCount / 5;
      const avgQ = ranCount > 0 ? qualSum / ranCount : 0;
      const finalScore = Math.round(execRate * avgQ);
      finishStageScreen({
        chapter: 3, stage: '3.4', title: '۳.۴ ساختن عادت روراستی', score: finalScore,
        revealText: `توی ${ranCount} دست از ۵ دست عادتت رو اجرا کردی! عادت خوب یعنی حتی وقتی برنده می‌شی هم روراست بررسی کنی چقدرش شانس بوده.`,
        onDone
      });
      return;
    }

    const won = rng.chance(0.55);
    const actualLuck = rng.chance(0.5);
    ui.openModal(`
      <div class="modal-header"><div class="modal-title">🎴 دست ${hand + 1} از ۵ — ${won ? 'بردی!' : 'باختی!'}</div></div>
      <div class="card-box">
        <p>${won ? 'با اینکه دوتا تصمیم عجولانه گرفتی، کارتِ آخر به نفعت اومد و بردی!' : 'همه‌ی کارها رو درست انجام دادی ولی حریف یه کارت شانسیِ عجیب رو کرد و باختی!'}</p>
        <p style="margin-top:8px;color:#ffd166">🐱 <strong>میو میگه:</strong> الان نوبت روال «${pickedRoutine.title}» هست! چیکار می‌کنی؟</p>
      </div>
      <div style="display:flex;flex-direction:column;gap:8px">
        <button class="choice-btn btn-ok" id="hb-run-good">✓ با صداقت بررسی می‌کنم: نقش شانس زیاد بود و جای بهتر شدن تصمیم هم هست</button>
        <button class="choice-btn" id="hb-run-bad">✓ توجیه می‌کنم: نتیجه صددرصد کار مهارت من / تقصیر میز بود!</button>
        <button class="choice-btn btn-danger" id="hb-skip">⏭️ رد کردن (حوصله ندارم، برم دست بعدی)</button>
      </div>
    `);
    document.getElementById('hb-run-good').onclick = () => {
      ranCount++;
      qualSum += pickedRoutine.good ? 100 : 50;
      audio.playSfx('star');
      ui.toast('⭐ آفرین! ستاره‌ی صداقت گرفتی');
      hand++; renderHand();
    };
    document.getElementById('hb-run-bad').onclick = () => {
      ranCount++;
      qualSum += actualLuck ? 45 : 70;
      hand++; renderHand();
    };
    document.getElementById('hb-skip').onclick = () => {
      ui.toast('عادت رو رد کردی، پس ستاره‌ی صداقتی اضافه نشد.');
      hand++; renderHand();
    };
  };
  renderPick();
}

function runCh3Boss(facts, assistMode, onDone) {
  let luck = 25, self = 25, others = 25, info = 25;
  const bands = { luck: [30, 50], self: [30, 50], others: [5, 15], info: [10, 25] };

  const render = () => {
    const sum = luck + self + others + info;
    const valid = sum === 100;
    ui.openModal(`
      <div class="modal-header">
        <div>
          <div class="modal-title">👑 آزمون بزرگ فصل ۳: ریشه‌یابی شکست کافه</div>
          <div class="modal-subtitle">نیکی دفتر قدیمی‌ات رو پیدا کرده! تو نوشته بودی «همه‌ش بدشانسی بود!» — حالا منصفانه تقسیمش کن.</div>
        </div>
        <button class="btn btn-sm" id="b3-x">خروج</button>
      </div>
      ${howtoBox('۸ تا واقعیت پایین درباره‌ی شکست کافه معلومه. این ۴ تا خط‌کش رو طوری تنظیم کن که <b>جمع همه‌شون دقیقاً بشه ۱۰۰</b> و سهم واقعی هر عامل (شانس، تصمیم خودت، بقیه و اطلاعات کم) منصفانه دربیاد.')}
      <div class="card-box">
        <strong>واقعیت‌های معلوم کافه:</strong>
        <div style="font-size:12px;color:#b6c2dc;margin-top:4px">${facts.join(' • ')}</div>
        ${assistMode ? '<div style="margin-top:6px;color:#fde68a;font-size:12px">💡 راهنمای کمکی: شانس حدود ۳۰ تا ۵۰، تصمیم خودت ۳۰ تا ۵۰، بقیه ۵ تا ۱۵، اطلاعات کم ۱۰ تا ۲۵ بذار.</div>' : ''}
      </div>
      <div class="card-box">
        <div class="slider-row"><span>🎲 شانس (کار شهرداری):</span><input type="range" id="d-luck" min="0" max="100" value="${luck}" /><b>${luck}</b></div>
        <div class="slider-row"><span>🧑 تصمیم‌های خودت:</span><input type="range" id="d-self" min="0" max="100" value="${self}" /><b>${self}</b></div>
        <div class="slider-row"><span>👥 تصمیم دیگران:</span><input type="range" id="d-oth" min="0" max="100" value="${others}" /><b>${others}</b></div>
        <div class="slider-row"><span>❓ اطلاعاتی که اون روز نداشتی:</span><input type="range" id="d-info" min="0" max="100" value="${info}" /><b>${info}</b></div>
        <div style="margin-top:8px;font-weight:800;color:${valid ? '#38c172' : '#ef5753'}">جمع کل: ${sum} از ۱۰۰ ${valid ? '✓ عالی، آماده ثبته' : '(جمع باید دقیقاً بشه ۱۰۰!)'}</div>
      </div>
      <button class="btn btn-primary" id="b3-go" ${valid ? '' : 'disabled'}>ثبت تقسیم‌بندی صادقانه ◀</button>
    `);

    document.getElementById('b3-x').onclick = () => ui.closeModal();
    const hook = (id, setter) => {
      document.getElementById(id).oninput = (e) => { setter(Number(e.target.value)); render(); };
    };
    hook('d-luck', v => { luck = v; });
    hook('d-self', v => { self = v; });
    hook('d-oth', v => { others = v; });
    hook('d-info', v => { info = v; });

    document.getElementById('b3-go').onclick = () => {
      const scoreBand = (val, [lo, hi]) => {
        if (val >= lo && val <= hi) return 25;
        const dist = val < lo ? lo - val : val - hi;
        return Math.max(0, 25 - dist);
      };
      const score = scoreBand(luck, bands.luck) + scoreBand(self, bands.self) + scoreBand(others, bands.others) + scoreBand(info, bands.info);
      const passed = score >= 65;
      store.state.ch3BossSplits = { luck, self, others, info };
      store.recordBossResult(3, score, passed);
      ui.refreshHUD();
      audio.playSfx(passed ? 'star' : 'fail');
      ui.openModal(`
        <div class="modal-header"><div class="modal-title">${passed ? '✨ دمت گرم! کاملاً منصفانه تحلیل کردی' : '⚖️ تقسیم‌بندی خیلی یک‌طرفه‌ست'}</div></div>
        <div class="feedback-banner ${passed ? 'good' : 'bad'}">
          <p>نمره‌ی تقسیم عادلانه: <b>${score} از ۱۰۰</b></p>
          ${passed
            ? '<p style="margin-top:6px">نیکی دفتر قدیمی‌ات رو نشونت می‌ده؛ همون موقع نوشته بودی «کاملاً بدشانسی بود!» تا تقصیر رو گردن نگیری.<br/>🧩 <strong>سرنخ ۳ از گذشته‌ی کافه:</strong> «بعد از باخت، خودت رو با روایت «همه‌ش بدشانسی بود» گول زدی.»<br/>🃏 کارت راهنمای فصل ۳ هم باز شد!</p>'
            : '<p style="margin-top:6px">همه‌چی رو گردن یه چیز ننداز! هم شهرداری بدشانسی آورد و هم خودت بی‌برنامه بودی. یه بار دیگه امتحان کن.</p>'
          }
        </div>
        <button class="btn btn-primary" id="b3-end">ادامه ◀</button>
      `);
      document.getElementById('b3-end').onclick = () => { ui.closeModal(); if (onDone) onDone(); };
    };
  };
  render();
}
