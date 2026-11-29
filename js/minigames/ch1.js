// Chapter 1: Court of Results — Plain Everyday Persian + Clear How-To Boxes
import { store, calcCAL } from '../store.js';
import { createRng } from '../rng.js';
import { audio } from '../audio.js';
import { ui } from '../ui.js';
import { howtoBox, renderParallelWorldsGrid, finishStageScreen, checkAssistOffer } from './common.js';

export function launchCh1Stage(stageId, onDone) {
  const data = window.GAME_DATA.ch1;
  if (stageId === '1.1') runStage1_1(data.cases, onDone);
  else if (stageId === '1.2') runStage1_2(onDone);
  else if (stageId === '1.3') runStage1_3(onDone);
  else if (stageId === '1.4') runStage1_4(data.everyday_1_4, onDone);
  else if (stageId === 'boss') checkAssistOffer(1, (assist) => runCh1Boss(data.boss_d0_cards, assist, onDone));
}

function runStage1_1(pool, onDone) {
  const rng = createRng('ch1_1');
  const gb = rng.shuffle(pool.filter(c => c.decision_quality === 'good' && c.outcome === 'bad')).slice(0, 2);
  const bg = rng.shuffle(pool.filter(c => c.decision_quality === 'bad' && c.outcome === 'good')).slice(0, 2);
  const gg = rng.shuffle(pool.filter(c => c.decision_quality === 'good' && c.outcome === 'good')).slice(0, 1);
  const bb = rng.shuffle(pool.filter(c => c.decision_quality === 'bad' && c.outcome === 'bad')).slice(0, 1);
  const cases = rng.shuffle([...gb, ...bg, ...gg, ...bb]);

  let idx = 0, correct = 0;
  const render = () => {
    if (idx >= cases.length) {
      const score = Math.round((correct / cases.length) * 100);
      finishStageScreen({
        chapter: 1, stage: '1.1', title: '۱.۱ دادگاه تصمیم‌ها', score,
        revealText: `از ۶ پرونده، ${correct} تا رو بدون گول خوردن از نتیجه‌ی آخر درست قضاوت کردی! تصمیم خوب یعنی قبل از شروع کار عاقلانه فکر کنی، حتی اگه یه وقت بدشانسی بیاری.`,
        onDone
      });
      return;
    }
    const c = cases[idx];
    const outcomeBadge = c.outcome === 'good'
      ? '<span class="pill-badge pill-good">آخرش چی شد؟ خوب شد و سود کرد!</span>'
      : '<span class="pill-badge pill-bad">آخرش چی شد؟ بد شد و شکست خورد!</span>';

    ui.openModal(`
      <div class="modal-header">
        <div>
          <div class="modal-title">⚖️ ۱.۱ دادگاه تصمیم‌ها — پرونده ${idx + 1} از ${cases.length}</div>
          <div class="modal-subtitle">تصمیم آدم‌ها رو قضاوت کن، نه شانسِ آخرشون رو!</div>
        </div>
        <button class="btn btn-sm" id="c1-exit">خروج</button>
      </div>
      ${howtoBox('ماجرا رو بخون. گاهی یکی کار درست رو می‌کنه ولی آخرش بدشانسی میاره؛ گاهی یکی بی‌فکری می‌کنه ولی آخرش شانسی نجات پیدا می‌کنه! تو باید بگی خودِ «تصمیم» اون روز خوب بوده یا بد.')}
      <div class="card-box">
        <div style="margin-bottom:8px">${outcomeBadge}</div>
        <p style="font-size:15px;line-height:1.8">${c.text}</p>
      </div>
      <div id="c1-judge-area" style="display:flex;gap:10px">
        <button class="btn btn-ok" style="flex:1" id="c1-good">تصمیمش عاقلانه و خوب بود</button>
        <button class="btn btn-danger" style="flex:1" id="c1-bad">تصمیمش پرخطر و بد بود</button>
      </div>
      <div id="c1-reveal-area" class="hidden"></div>
    `);
    document.getElementById('c1-exit').onclick = () => ui.closeModal();

    const judge = (pick) => {
      const ok = pick === c.decision_quality;
      if (ok) correct++;
      audio.playSfx(ok ? 'success' : 'fail');
      document.getElementById('c1-judge-area').classList.add('hidden');
      const worlds = renderParallelWorldsGrid(c.p_good, `c1_${c.id}`);
      const rev = document.getElementById('c1-reveal-area');
      rev.classList.remove('hidden');
      rev.innerHTML = `
        <div class="feedback-banner ${ok ? 'good' : 'bad'}">
          <strong>${ok ? '✓ آفرین! گول نتیجه رو نخوردی' : '✗ گول نتیجه‌ی آخر رو خوردی!'}</strong>
          <p>${c.why} (احتمال موفقیتِ واقعی این تصمیم: ${Math.round(c.p_good * 100)}٪)</p>
        </div>
        ${worlds.html}
        <button class="btn btn-primary" style="width:100%" id="c1-next">پرونده‌ی بعدی ◀</button>
      `;
      document.getElementById('c1-next').onclick = () => { idx++; render(); };
    };
    document.getElementById('c1-good').onclick = () => judge('good');
    document.getElementById('c1-bad').onclick = () => judge('bad');
  };
  render();
}

function runStage1_2(onDone) {
  const rng = createRng('ch1_weather_20');
  const probs = [20, 50, 70, 90];
  const days = Array.from({ length: 20 }, (_, i) => {
    const p = probs[i % 4];
    const rained = rng.chance(p / 100);
    return { day: i + 1, p, rained };
  });

  let idx = 0, correct = 0;
  const stats = { 20: [0,0], 50: [0,0], 70: [0,0], 90: [0,0] };

  const render = () => {
    if (idx >= days.length) {
      const rng100 = createRng('ch1_weather_100');
      probs.forEach(p => {
        for (let k = 0; k < 25; k++) {
          stats[p][1]++;
          if (rng100.chance(p / 100)) stats[p][0]++;
        }
      });
      const chart = probs.map(p => {
        const obsPct = Math.round((stats[p][0] / Math.max(1, stats[p][1])) * 100);
        return `<div class="card-box" style="margin-bottom:6px;display:flex;justify-content:space-between"><span>وقتی گفته احتمال بارون <b>${p}٪</b>:</span><span>توی ۱۲۰ روز واقعاً <b style="color:#38c172">${obsPct}٪</b> بارون اومده!</span></div>`;
      }).join('');
      const score = Math.round((correct / days.length) * 100);
      finishStageScreen({
        chapter: 1, stage: '1.2', title: '۱.۲ ایستگاه هواشناسی', score,
        revealText: 'وقتی هواشناسی می‌گه ۷۰٪ بارون و بارون نمیاد، یعنی غلط نگفته — فقط جزو همون ۳۰٪ آفتابی بوده! برای سنجیدنِ پیش‌بینی‌های درصدی باید ۱۰۰ روز رو نگاه کرد، نه یک روز رو.',
        extraHtml: chart,
        onDone
      });
      return;
    }

    const d = days[idx];
    stats[d.p][1]++;
    if (d.rained) stats[d.p][0]++;
    ui.openModal(`
      <div class="modal-header">
        <div>
          <div class="modal-title">🌦️ ۱.۲ ایستگاه هواشناسی — روز ${d.day} از ۲۰</div>
          <div class="modal-subtitle">مردم به آقای باران‌نما می‌خندن وقتی بارون نمیاد! حق با کیه؟</div>
        </div>
        <button class="btn btn-sm" id="w-exit">خروج</button>
      </div>
      ${howtoBox('توی هر روز ببین هواشناس چند درصد گفته و آخرش بارون اومده یا نه. بعد بگو: فقط با دیدن همین یک روز می‌شه گفت هواشناس دروغ گفته یا اشتباه کرده؟')}
      <div class="card-box" style="text-align:center">
        <div style="font-size:18px;font-weight:800;margin-bottom:8px">پیش‌بینی صبح: احتمال بارون ${d.p}٪</div>
        <div style="font-size:28px;margin-bottom:6px">${d.rained ? '🌧️ بارون اومد!' : '☀️ هوا آفتابی موند!'}</div>
      </div>
      <p style="margin-bottom:10px">به نظرت با همین یه روز، هواشناس اشتباه کرده؟</p>
      <div style="display:flex;gap:10px">
        <button class="btn btn-danger" style="flex:1" id="w-err">آره، پس حرفش غلط بود!</button>
        <button class="btn btn-ok" style="flex:1" id="w-ok">نه، درصد با یک روز معلوم نمی‌شه</button>
      </div>
    `);
    document.getElementById('w-exit').onclick = () => ui.closeModal();
    document.getElementById('w-err').onclick = () => { audio.playSfx('fail'); idx++; render(); };
    document.getElementById('w-ok').onclick = () => { correct++; audio.playSfx('success'); idx++; render(); };
  };
  render();
}

function runStage1_3(onDone) {
  const rng = createRng('ch1_chess_poker');
  let skillWins = 0, luckWins = 0, round = 0;

  const puzzles = [
    { q: 'بازی فکری ۱ (بدون شانس): توی یه صفحه‌ی ۳×۳ دوز بازی می‌کنی. حریف دو تا خونه داره و نوبت توئه. چیکار می‌کنی؟', opts: ['جلوی خونه‌ی سومش رو می‌گیرم تا نبره (حرکت دقیق)', 'یه گوشه‌ی بی‌ربط رو علامت می‌زنم'], ans: 0 },
    { q: 'بازی فکری ۲ (بدون شانس): یه معمای عددی ساده‌ست: ۲، ۴، ۶، ۸ ... عدد بعدی کدومه؟', opts: ['۱۰ (تشخیص الگوی درست)', '۹'], ans: 0 },
    { q: 'بازی فکری ۳ (بدون شانس): دو تا راه به خانه هست: راه اول ۵ دقیقه پیاده و راه دوم ۲۰ دقیقه با ترافیک. کدوم سریع‌تره؟', opts: ['راه اول (۵ دقیقه‌ای)', 'راه دوم'], ans: 0 }
  ];

  const render = () => {
    if (round < 3) {
      const p = puzzles[round];
      ui.openModal(`
        <div class="modal-header"><div class="modal-title">♟️ ۱.۳ بازی فکری (بدون شانس) در برابر بازی شانسی — نوبت ${round + 1}/3</div></div>
        ${howtoBox('اینجا دوتا بازی کوتاه انجام می‌دیم: اول ۳ تا معمای فکری که همه‌چیز معلومه و شانسی توش نیست؛ بعدش ۳ دست حدس کارتِ شانسی!')}
        <div class="card-box"><p>${p.q}</p></div>
        <div style="display:flex;flex-direction:column;gap:8px">
          ${p.opts.map((o, i) => `<button class="choice-btn" data-cp="${i}">${o}</button>`).join('')}
        </div>
      `);
      document.querySelectorAll('[data-cp]').forEach(b => {
        b.onclick = () => {
          if (Number(b.dataset.cp) === p.ans) skillWins++;
          round++;
          render();
        };
      });
    } else if (round < 6) {
      const pr = round - 2;
      ui.openModal(`
        <div class="modal-header"><div class="modal-title">🃏 ۱.۳ بخش دوم: حدس کارت شانسی (${pr}/3)</div></div>
        ${howtoBox('حالا یه کارت پشت‌ورو روی میزه (از ۱ تا ۱۳). حدس بزن عددش بزرگ‌تر از ۷ هست یا کوچیک‌تر! اینجا تقریباً همه‌ش شانسیه (۵۰-۵۰).')}
        <div class="card-box"><p>یه کارت برعکس روی میزه... حدس بزن بالا یا پایین؟</p></div>
        <div style="display:flex;gap:10px">
          <button class="btn btn-primary" style="flex:1" id="pk-hi">عددش بالاست (بزرگ‌تر از ۷)</button>
          <button class="btn" style="flex:1" id="pk-lo">عددش پایینه (کوچیک‌تر از ۷)</button>
        </div>
      `);
      const flip = () => {
        if (rng.chance(0.5)) { luckWins++; ui.toast('شانس آوردی و بردی!'); }
        else ui.toast('این بار شانست نگرفت و باختی!');
        round++;
        render();
      };
      document.getElementById('pk-hi').onclick = flip;
      document.getElementById('pk-lo').onclick = flip;
    } else {
      ui.openModal(`
        <div class="modal-header"><div class="modal-title">📊 مقایسه: توی ۵ دست در برابر ۱۰۰ دست چی می‌شه؟</div></div>
        <div class="card-box">
          <p>توی ۳ بازی تو: معمای فکری <b>${skillWins} از ۳</b> برد | کارت شانسی: <b>${luckWins} از ۳</b> برد.</p>
          <p style="margin-top:6px;color:#b6c2dc">توی بازی فکری (مثل شطرنج یا دوز)، با ۵ تا بازی هم معلوم می‌شه کی بلده (حدود <b>۹۵٪</b> برد). اما توی زندگی و بازی‌هایی که شانس دارن، آدمِ ماهر هم توی ۳ یا ۵ دست ممکنه ببازه و تازه توی ۱۰۰ دست فرقش (مثلاً <b>۶۵٪</b>) معلوم می‌شه!</p>
        </div>
        <p style="margin-bottom:8px;font-weight:700">حالا بگو: توی زندگی که شبیه بازی شانسی و فکری قاطیه، نتیجه‌ی ۳-۴ بار اول چقدر نشون‌دهنده‌ی مهارته؟</p>
        <div style="display:flex;flex-direction:column;gap:8px">
          <button class="choice-btn" id="ans-1">توی بازی‌های بی‌شانس (مثل دوز و شطرنج) چند دست هم مهارت رو نشون می‌ده، ولی جایی که شانس هست چند نتیجه‌ی اول فریبنده‌ست و باید بیشتر صبر کرد.</button>
          <button class="choice-btn" id="ans-2">اگه کسی توی ۳ دست اول باخت، قطعاً هیچی بلد نیست.</button>
        </div>
      `);
      document.getElementById('ans-1').onclick = () => finishStageScreen({
        chapter: 1, stage: '1.3', title: '۱.۳ مهارت در برابر شانس', score: 100,
        revealText: 'زندگی اطلاعات پنهان و شانس داره؛ برای همین با ۲ یا ۳ بار نتیجه گرفتن نمی‌شه قضاوت قطعی کرد.',
        onDone
      });
      document.getElementById('ans-2').onclick = () => finishStageScreen({
        chapter: 1, stage: '1.3', title: '۱.۳ مهارت در برابر شانس', score: 25,
        revealText: 'توی کارهایی که شانس دارن، نمونه‌ی کوچیک فقط بالا و پایینِ شانسیه نه مهارت!',
        onDone
      });
    }
  };
  render();
}

function runStage1_4(items, onDone) {
  let idx = 0;
  const bets = [];
  const render = () => {
    if (idx >= items.length) {
      const cal = calcCAL(bets);
      finishStageScreen({
        chapter: 1, stage: '1.4', title: '۱.۴ «نمی‌دونم» رو با درصد بگو', score: cal,
        revealText: `امتیاز دقتِ حدس درصدهای تو توی ۵ موقعیت روزمره: ${cal} از ۱۰۰! تمرین درصد گفتن باعث می‌شه بهتر تصمیم بگیری.`,
        onDone
      });
      return;
    }
    const it = items[idx];
    ui.openModal(`
      <div class="modal-header">
        <div>
          <div class="modal-title">🎯 ۱.۴ تبدیل «نمی‌دونم» به عدد (${idx + 1}/${items.length})</div>
          <div class="modal-subtitle">به جای بله/خیر قطعی، با خط‌کش بگو چند درصد احتمال می‌دی</div>
        </div>
      </div>
      ${howtoBox('ماجرای زیر رو بخون و با خط‌کش حدس بزن چند درصد احتمال داره درست باشه یا اتفاق بیفته (هر چی نزدیک‌تر به واقعیت بگی و زیادی الکی ۱۰۰٪ ندی، امتیازت بالاتره).')}
      <div class="card-box"><p style="font-size:15px">${it.text}</p></div>
      <div class="slider-row">
        <span>حدس من:</span>
        <input type="range" id="ev-sl" min="5" max="95" value="65" oninput="document.getElementById('ev-v').textContent=this.value+'٪'" />
        <b id="ev-v">65٪</b>
      </div>
      <button class="btn btn-primary" id="ev-ok">ثبت درصد و دیدن واقعیت ◀</button>
    `);
    document.getElementById('ev-ok').onclick = () => {
      const p = Number(document.getElementById('ev-sl').value) / 100;
      const clampedForFormula = Math.max(0.5, Math.min(1, p >= 0.5 ? p : 1 - p));
      const oForFormula = p >= 0.5 ? it.outcome : (1 - it.outcome);
      bets.push({ p: clampedForFormula, outcome: oForFormula });
      store.addBet({ text: it.text, p, outcome: it.outcome, chapter: 1 });
      ui.toast(it.reveal);
      idx++;
      render();
    };
  };
  render();
}

function runCh1Boss(cards, assistMode, onDone) {
  const picked = new Set();
  const render = () => {
    ui.openModal(`
      <div class="modal-header">
        <div>
          <div class="modal-title">👑 آزمون بزرگ فصل ۱: دفاع از تصمیمِ خودت (پرونده‌ی کافه)</div>
          <div class="modal-subtitle">قاضی حاصلی بهت می‌گه «چون کافه بسته شد پس تصمیمت بد بود!» — با انتخاب مدرک‌های درست از خودت دفاع کن.</div>
        </div>
        <button class="btn btn-sm" id="b1-close">خروج</button>
      </div>
      ${howtoBox('از بین این ۸ کارت، <b>فقط کارت‌هایی رو تیک بزن که قبل از باز کردن کافه وجود داشتن</b> و می‌شه تصمیم اون روز رو باهاشون سنجید! کارت‌هایی که مربوط به «چند ماه بعد» هستن رو انتخاب <b>نکن</b>.')}
      ${assistMode ? '<div class="feedback-banner info">💡 راهنمای حالت کمکی: برچسب کنار هر کارت رو نگاه کن و فقط کارت‌های «زمان تصمیم» رو تیک بزن!</div>' : ''}
      <div style="display:flex;flex-direction:column;gap:8px;max-height:48vh;overflow-y:auto">
        ${cards.map(c => `
          <button class="choice-btn ${picked.has(c.id) ? 'btn-primary' : ''}" data-cid="${c.id}">
            ${picked.has(c.id) ? '✓ [انتخاب برای دفاع] ' : '☐ '} ${c.text} ${assistMode ? `<span class="pill-badge">${c.valid ? 'زمان تصمیم' : 'اتفاق بعدی'}</span>` : ''}
          </button>
        `).join('')}
      </div>
      <button class="btn btn-ok" style="width:100%;margin-top:12px" id="b1-submit">تحویل دفاعیه به قاضی حاصلی ◀</button>
    `);
    document.getElementById('b1-close').onclick = () => ui.closeModal();
    document.querySelectorAll('[data-cid]').forEach(b => {
      b.onclick = () => {
        const id = b.dataset.cid;
        if (picked.has(id)) picked.delete(id); else picked.add(id);
        render();
      };
    });
    document.getElementById('b1-submit').onclick = () => {
      let pts = 0;
      cards.forEach(c => {
        const isPicked = picked.has(c.id);
        if ((c.valid && isPicked) || (!c.valid && !isPicked)) pts++;
      });
      const score = Math.round((pts / cards.length) * 100);
      const passed = score >= 65;
      store.recordBossResult(1, score, passed);
      ui.refreshHUD();
      audio.playSfx(passed ? 'star' : 'fail');
      ui.openModal(`
        <div class="modal-header"><div class="modal-title">${passed ? '✨ آفرین! از پرونده دفاع کردی' : '⚖️ قاضی هنوز قانع نشده!'}</div></div>
        <div class="feedback-banner ${passed ? 'good' : 'bad'}">
          <p>امتیازت: <b>${score} از ۱۰۰</b> (${pts} تا از ۸ کارت رو درست تشخیص دادی).</p>
          ${passed
            ? '<p style="margin-top:6px">قاضی بالاخره قبول می‌کنه که نتیجه‌ی ۸ ماه بعد دلیل بد بودن تصمیم روز اول نیست! <br/>🧩 <strong>سرنخ ۱ از گذشته‌ی کافه پیدا شد:</strong> «شانس موفقیت کافه قبل از تصمیم حدود ۵۵٪ بوده.»<br/>🃏 کارت راهنمای فصل ۱ هم برات باز شد!</p>'
            : '<p style="margin-top:6px">بعضی اتفاق‌هایی که چند ماه بعد افتادن رو قاطی مدارک روز اول کردی. یه بار دیگه تلاش کن (اگه ۳ بار نشه، حالت کمکی باز می‌شه).</p>'
          }
        </div>
        <button class="btn btn-primary" id="b1-end">ادامه ◀</button>
      `);
      document.getElementById('b1-end').onclick = () => { ui.closeModal(); if (onDone) onDone(); };
    };
  };
  render();
}
