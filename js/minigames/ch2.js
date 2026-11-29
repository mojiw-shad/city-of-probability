// Chapter 2: Radio Certainty & Stadium — Beginner How-To Guides + Everyday Persian
import { store, calcCAL, calcIntervalScore, normalizeNum } from '../store.js';
import { createRng } from '../rng.js';
import { audio } from '../audio.js';
import { ui } from '../ui.js';
import { howtoBox, finishStageScreen, checkAssistOffer } from './common.js';

export function ensureCh2Survey(onReady) {
  if (store.state.ch2SurveyChoice) {
    onReady();
    return;
  }
  const items = window.GAME_DATA.ch2.survey;
  let idx = 0;
  const picks = {};
  const render = () => {
    if (idx >= items.length) {
      store.state.ch2SurveyChoice = picks;
      store.save();
      onReady();
      return;
    }
    const q = items[idx];
    ui.openModal(`
      <div class="modal-header">
        <div>
          <div class="modal-title">📋 نظر شخصی تو چیه؟ (${idx + 1}/${items.length})</div>
          <div class="modal-subtitle">۳ تا سوال کوتاه قبل از ورود به رادیو (بدون نمره)</div>
        </div>
      </div>
      <div class="card-box"><p>${q.question}</p></div>
      <div style="display:flex;gap:10px">
        <button class="btn btn-primary" style="flex:1" id="sv-a">${q.optA}</button>
        <button class="btn" style="flex:1" id="sv-b">${q.optB}</button>
      </div>
    `);
    document.getElementById('sv-a').onclick = () => { picks[q.topic] = 'A'; idx++; render(); };
    document.getElementById('sv-b').onclick = () => { picks[q.topic] = 'B'; idx++; render(); };
  };
  render();
}

export function launchCh2Stage(stageId, onDone) {
  const data = window.GAME_DATA.ch2;
  ensureCh2Survey(() => {
    if (stageId === '2.1') runStage2_1(data.radio_2_1, onDone);
    else if (stageId === '2.2') runStage2_2(data.stadium_2_2, onDone);
    else if (stageId === '2.3') runStage2_3(data.belief_lab_2_3, onDone);
    else if (stageId === '2.4') runStage2_4(data.blind_spot_2_4, onDone);
    else if (stageId === '2.5') runStage2_5(data.intervals_2_5, onDone);
    else if (stageId === 'boss') checkAssistOffer(2, (assist) => runCh2Boss(data.boss_debate, assist, onDone));
  });
}

function runStage2_1(pool, onDone) {
  const rng = createRng('ch2_radio');
  const trues = rng.shuffle(pool.filter(x => x.truth)).slice(0, 5);
  const falses = rng.shuffle(pool.filter(x => !x.truth)).slice(0, 5);
  const claims = rng.shuffle([...trues, ...falses]);

  let idx = 0, energy = 5, timerId = null;
  const results = [];

  const stopTimer = () => { if (timerId) { clearInterval(timerId); timerId = null; } };

  const render = () => {
    stopTimer();
    if (idx >= claims.length) {
      let okCount = 0, liesAccepted = 0, truthsQuarantined = 0;
      results.forEach(r => {
        if (!r.item.truth && r.quarantined) okCount++;
        else if (r.item.truth && !r.quarantined) okCount++;
        else if (!r.item.truth && !r.quarantined) liesAccepted++;
        else if (r.item.truth && r.quarantined) truthsQuarantined++;
      });
      const score = Math.round((okCount / claims.length) * 100);
      finishStageScreen({
        chapter: 2, stage: '2.1', title: '۲.۱ استودیو رادیو (خبر راست یا شایعه؟)', score,
        revealText: `${liesAccepted} دروغ رو بی‌بررسی باور کردی و ${truthsQuarantined} خبرِ درست رو الکی نگه داشتی! مغز ما عادت داره اول هر چی می‌شنوه باور کنه؛ باید انرژی شک کردن رو بذاری سر چیزهای مشکوک.`,
        onDone
      });
      return;
    }

    const item = claims[idx];
    let left = 4;
    ui.openModal(`
      <div class="modal-header">
        <div>
          <div class="modal-title">📻 ۲.۱ پخش زنده‌ی رادیو — خبر ${idx + 1} از ۱۰</div>
          <div class="modal-subtitle">⚡ انرژی شک باقی‌مانده: ${energy} از ۵ | اگه ۴ ثانیه صبر کنی خودکار باور می‌شه!</div>
        </div>
        <button class="btn btn-sm" id="r-exit">خروج</button>
      </div>
      ${howtoBox('هر خبر فقط ۴ ثانیه وقت داره! اگه فکر می‌کنی مشکوک و دروغه، زود دکمه‌ی «شک می‌کنم و جلوش رو می‌گیرم» رو بزن (فقط ۵ بار می‌تونی شک کنی!). اگه درسته بذار رد شه یا «قبول می‌کنم» رو بزن.')}
      <div class="card-box" style="text-align:center">
        <span class="pill-badge pill-warn" id="r-countdown">ثبت خودکار به عنوان حقیقت در ${left} ثانیه...</span>
        <p style="font-size:16px;font-weight:700;margin-top:10px">"${item.text}"</p>
      </div>
      <div class="slider-row">
        <span>اگه شک می‌کنی، چند درصد احتمال می‌دی درست باشه؟</span>
        <input type="range" id="r-p" min="5" max="95" value="50" oninput="document.getElementById('r-pv').textContent=this.value+'٪'" />
        <b id="r-pv">50٪</b>
      </div>
      <div style="display:flex;gap:10px">
        <button class="btn btn-primary" style="flex:1" id="r-quar" ${energy <= 0 ? 'disabled' : ''}>🛡️ مشکوکه! جلوش رو بگیر (-۱ انرژی)</button>
        <button class="btn" style="flex:1" id="r-pass">درسته، قبولش کن</button>
      </div>
    `);
    document.getElementById('r-exit').onclick = () => { stopTimer(); ui.closeModal(); };
    document.getElementById('r-quar').onclick = () => {
      if (energy <= 0) return;
      stopTimer();
      energy--;
      const p = Number(document.getElementById('r-p').value) / 100;
      store.addBet({ text: item.text, p, outcome: item.truth ? 1 : 0, chapter: 2 });
      results.push({ item, quarantined: true });
      idx++;
      render();
    };
    const acceptNow = () => {
      stopTimer();
      results.push({ item, quarantined: false });
      idx++;
      render();
    };
    document.getElementById('r-pass').onclick = acceptNow;
    timerId = setInterval(() => {
      left--;
      const el = document.getElementById('r-countdown');
      if (el) el.textContent = `ثبت خودکار به عنوان حقیقت در ${left} ثانیه...`;
      if (left <= 0) acceptNow();
    }, 1000);
  };
  render();
}

function runStage2_2(scenes, onDone) {
  let team = null;
  let phase = 'pick';
  let idx = 0;
  const coloredPicks = [];
  const greyPicks = [];

  const render = () => {
    if (phase === 'pick') {
      ui.openModal(`
        <div class="modal-header"><div class="modal-title">⚽ ۲.۲ ورزشگاه: بازی فوتبال رو چطوری می‌بینی؟</div></div>
        ${howtoBox('اول یکی از دوتا تیم قرمز یا آبی رو انتخاب کن که طرفدارش بشی. بعد ۸ تا صحنه‌ی مشکوک بازی رو قضاوت کن. آخرش یه بار دیگه همون صحنه‌ها رو با لباس بی‌رنگ (خاکستری) می‌بینی تا ببینی تعصب روی قضاوتت اثر داشته یا نه!')}
        <p style="margin-bottom:12px">طرفدار کدوم تیم می‌شی؟</p>
        <div style="display:flex;gap:12px">
          <button class="btn btn-danger" style="flex:1" id="tm-red">🔴 تیم قرمز</button>
          <button class="btn btn-primary" style="flex:1" id="tm-blue">🔵 تیم آبی</button>
        </div>
      `);
      document.getElementById('tm-red').onclick = () => { team = 'red'; phase = 'colored'; render(); };
      document.getElementById('tm-blue').onclick = () => { team = 'blue'; phase = 'colored'; render(); };
      return;
    }

    if (phase === 'colored') {
      if (idx >= scenes.length) { phase = 'grey'; idx = 0; render(); return; }
      const s = scenes[idx];
      const txt = team === 'red' ? s.redText : s.blueText;
      ui.openModal(`
        <div class="modal-header"><div class="modal-title">⚽ نوبت اول (به عنوان هوادار تیم ${team === 'red' ? 'قرمز' : 'آبی'}) — صحنه ${idx + 1}/8</div></div>
        <div class="card-box"><p style="font-size:15px">${txt}</p></div>
        <div style="display:flex;gap:10px">
          <button class="btn btn-ok" style="flex:1" id="sc-clean">سالم بود و خطایی نشد</button>
          <button class="btn btn-danger" style="flex:1" id="sc-foul">خطا بود! داور باید سوت بزنه</button>
        </div>
      `);
      document.getElementById('sc-clean').onclick = () => { coloredPicks.push('clean'); idx++; render(); };
      document.getElementById('sc-foul').onclick = () => { coloredPicks.push('foul'); idx++; render(); };
      return;
    }

    if (phase === 'grey') {
      if (idx >= scenes.length) {
        let diff = 0;
        for (let i = 0; i < scenes.length; i++) if (coloredPicks[i] !== greyPicks[i]) diff++;
        const score = Math.max(0, 100 - diff * 25);
        finishStageScreen({
          chapter: 2, stage: '2.2', title: '۲.۲ ورزشگاه — بازپخش بدون رنگ', score,
          revealText: `توی ${diff} تا از ۸ صحنه نظرت بین حالت رنگی و بی‌رنگ عوض شد! وقتی طرفدار یه تیمی هستیم، ناخودآگاه خطاهای تیم خودمون رو عادی می‌بینیم.`,
          onDone
        });
        return;
      }
      const s = scenes[idx];
      ui.openModal(`
        <div class="modal-header"><div class="modal-title">📺 نوبت دوم (با پیراهن بی‌رنگ و بی‌طرف) — صحنه ${idx + 1}/8</div></div>
        ${howtoBox('حالا اسم و رنگ تیم‌ها رو برداشتیم تا کاملاً بی‌طرف صحنه رو داوری کنی:')}
        <div class="card-box"><p style="font-size:15px">${s.greyText}</p></div>
        <div style="display:flex;gap:10px">
          <button class="btn btn-ok" style="flex:1" id="gr-clean">سالم / عادی</button>
          <button class="btn btn-danger" style="flex:1" id="gr-foul">خطا / جریمه</button>
        </div>
      `);
      document.getElementById('gr-clean').onclick = () => { greyPicks.push('clean'); idx++; render(); };
      document.getElementById('gr-foul').onclick = () => { greyPicks.push('foul'); idx++; render(); };
    }
  };
  render();
}

function runStage2_3(items, onDone) {
  let idx = 0;
  const bets = [];
  const render = () => {
    if (idx >= items.length) {
      const cal = calcCAL(bets);
      const tiers = [
        { name: 'حدس‌های ۵۰ تا ۶۵٪', lo: 0.5, hi: 0.65 },
        { name: 'حدس‌های ۷۰ تا ۸۵٪', lo: 0.66, hi: 0.85 },
        { name: 'حدس‌های ۹۰ تا ۱۰۰٪', lo: 0.86, hi: 1.0 }
      ].map(t => {
        const sub = bets.filter(b => b.p >= t.lo && b.p <= t.hi);
        if (sub.length < 3) return `<div class="card-box" style="margin-bottom:6px">${t.name}: فقط ${sub.length} مورد بوده (برای عدد دقیق حداقل ۳ تا لازمه)</div>`;
        const avgP = Math.round((sub.reduce((s, b) => s + b.p, 0) / sub.length) * 100);
        const avgO = Math.round((sub.reduce((s, b) => s + b.outcome, 0) / sub.length) * 100);
        return `<div class="card-box" style="margin-bottom:6px">${t.name} (${sub.length} تا): گفتی <b>${avgP}٪</b> مطمئنی ◀ واقعاً <b style="color:#38c172">${avgO}٪</b> درست بود!</div>`;
      }).join('');

      finishStageScreen({
        chapter: 2, stage: '2.3', title: '۲.۳ آزمایشگاه دقت درصدها', score: cal,
        revealText: `امتیاز دقت حدس‌های تو: ${cal} از ۱۰۰! نمودار «چقدر گفتی مطمئنم در برابر چند درصد واقعاً درست درومد» توی دفتر پیش‌بینی‌ها (J) ثبت شد.`,
        extraHtml: tiers,
        onDone
      });
      return;
    }

    const it = items[idx];
    let picked = null;
    ui.openModal(`
      <div class="modal-header">
        <div>
          <div class="modal-title">🧪 ۲.۳ آزمایشگاه باور — جمله‌ی ${idx + 1} از ۱۰</div>
          <div class="modal-subtitle">درست یا نادرست بودن رو بگو + درصد اطمینان بده</div>
        </div>
      </div>
      ${howtoBox('اول حدس بزن جمله درسته یا غلط. بعد با خط‌کش بگو چند درصد مطمئنی (۵۰ تا ۱۰۰٪). هر چی مطمئن‌تر باشی سکه‌ی بیشتری وسط می‌ذاری — ولی اگه ۱۰۰٪ بگی و غلط دربیاد جریمه‌اش سنگینه!')}
      <div class="card-box"><p style="font-size:15px">${it.text}</p></div>
      <div style="display:flex;gap:10px;margin-bottom:10px">
        <button class="btn bl-pick" style="flex:1" data-tf="1">✓ درسته</button>
        <button class="btn bl-pick" style="flex:1" data-tf="0">✗ غلطه</button>
      </div>
      <div class="slider-row">
        <span>چند درصد مطمئنی؟</span>
        <input type="range" id="bl-c" min="50" max="100" value="75" />
        <b id="bl-cv">75٪ (شرط ۵ سکه)</b>
      </div>
      <button class="btn btn-primary" id="bl-next" disabled>ثبت در دفتر پیش‌بینی‌ها ◀</button>
    `);

    const sl = document.getElementById('bl-c');
    const lbl = document.getElementById('bl-cv');
    const btn = document.getElementById('bl-next');
    sl.oninput = () => {
      const v = Number(sl.value);
      lbl.textContent = `${v}٪ (شرط ${Math.round((v - 50) / 5)} سکه)`;
    };
    document.querySelectorAll('.bl-pick').forEach(b => b.onclick = () => {
      picked = b.dataset.tf === '1';
      document.querySelectorAll('.bl-pick').forEach(x => x.classList.remove('btn-primary'));
      b.classList.add('btn-primary');
      btn.disabled = false;
    });
    btn.onclick = () => {
      const c = Number(sl.value);
      const chips = Math.round((c - 50) / 5);
      const ok = picked === it.truth;
      const o = ok ? 1 : 0;
      bets.push({ p: c / 100, outcome: o });
      store.addBet({ text: it.text, p: c / 100, stake: chips, outcome: o, chapter: 2 });
      if (ok && chips > 0) store.addCoins(chips * 2, 'آزمایشگاه باور');
      idx++;
      render();
    };
  };
  render();
}

function runStage2_4(bs, onDone) {
  const n = bs.neutral;
  const survey = store.state.ch2SurveyChoice || { sport: 'A' };
  const topic = Object.keys(survey)[0] || 'sport';
  const side = survey[topic] || 'A';
  const pSet = bs.partisanCases[topic] || bs.partisanCases.sport;
  const partTable = side === 'A' ? pSet.tableBetterA : pSet.tableBetterB;

  let step = 0, neutScore = 0, partScore = 0;
  const renderTable = (t) => `
    <table style="width:100%;border-collapse:collapse;margin:10px 0;font-size:14px">
      <tr><td style="border:1px solid #3c4c70;padding:8px">${t.aName}: <b>${t.a} نفر</b></td><td style="border:1px solid #3c4c70;padding:8px">${t.bName}: <b>${t.b} نفر</b></td></tr>
      <tr><td style="border:1px solid #3c4c70;padding:8px">${t.cName}: <b>${t.c} نفر</b></td><td style="border:1px solid #3c4c70;padding:8px">${t.dName}: <b>${t.d} نفر</b></td></tr>
    </table>
  `;

  const render = () => {
    if (step === 0) {
      ui.openModal(`
        <div class="modal-header"><div class="modal-title">📊 ۲.۴ جدول اعداد (پرونده‌ی ۱: کرم پوستی)</div></div>
        ${howtoBox('فقط به یه عدد بزرگ نگاه نکن! جمع هر ردیف رو حساب کن و ببین <b>چند درصد</b> از ردیف بالا و <b>چند درصد</b> از ردیف پایین نتیجه گرفتن.')}
        <div class="card-box"><strong>${n.title}</strong><p>${n.desc}</p>${renderTable(n.table)}</div>
        <div style="display:flex;gap:10px">
          <button class="btn btn-primary" style="flex:1" id="bs-n-yes">درصد بهبودی با کرم بیشتر بوده (ردیف بالا بهتره)</button>
          <button class="btn" style="flex:1" id="bs-n-no">درصد بهبودی بدون کرم بیشتر بوده (ردیف پایین بهتره)</button>
        </div>
      `);
      document.getElementById('bs-n-yes').onclick = () => { neutScore = 100; step = 1; render(); };
      document.getElementById('bs-n-no').onclick = () => { neutScore = 0; step = 1; render(); };
    } else {
      ui.openModal(`
        <div class="modal-header"><div class="modal-title">📊 ۲.۴ پرونده‌ی ۲: همون موضوعی که اول نظر دادی!</div></div>
        ${howtoBox('اینجا پای نظری که اول فصل دادی وسطه! تعصبت رو بذار کنار و مثل پرونده‌ی قبلی فقط نسبت هر ردیف رو حساب کن.')}
        <div class="card-box"><strong>${pSet.title}</strong>${renderTable(partTable)}</div>
        <div style="display:flex;gap:10px">
          <button class="btn btn-primary" style="flex:1" id="bs-p-top">ردیف بالا درصد موفقیتش بیشتره</button>
          <button class="btn" style="flex:1" id="bs-p-bot">ردیف پایین درصد موفقیتش بیشتره</button>
        </div>
      `);
      document.getElementById('bs-p-top').onclick = () => {
        partScore = 0;
        const dropPen = (neutScore === 100 && partScore === 0) ? 15 : 0;
        finishStageScreen({
          chapter: 2, stage: '2.4', title: '۲.۴ جدول اعداد و نقطه‌ی کور', score: Math.max(0, Math.round((neutScore + partScore) / 2 - dropPen)),
          revealText: `دقت توی موضوع بی‌طرف: ${neutScore}٪ | دقت توی موضوعِ مورد علاقت: ${partScore}٪. ${partTable.why}`,
          onDone
        });
      };
      document.getElementById('bs-p-bot').onclick = () => {
        partScore = 100;
        finishStageScreen({
          chapter: 2, stage: '2.4', title: '۲.۴ جدول اعداد و نقطه‌ی کور', score: Math.round((neutScore + partScore) / 2),
          revealText: `آفرین! حتی وقتی عددها برعکسِ نظر قبلیت بود، درست حسابشون کردی! ${partTable.why}`,
          onDone
        });
      };
    }
  };
  render();
}

function runStage2_5(items, onDone) {
  let idx = 0, total = 0;
  const render = () => {
    if (idx >= items.length) {
      finishStageScreen({
        chapter: 2, stage: '2.5', title: '۲.۵ حدس با بازه‌ی عددی', score: Math.round(total / items.length),
        revealText: 'بازه‌ی خیلی تنگ باعث می‌شه جواب بیرون بیفته (زیادی مطمئن بودی)، بازه‌ی خیلی گشاد هم به درد نمی‌خوره. جای تعادل ۹۰٪ رو یاد گرفتی!',
        onDone
      });
      return;
    }
    const q = items[idx];
    ui.openModal(`
      <div class="modal-header">
        <div>
          <div class="modal-title">📏 ۲.۵ به جای «مطمئنم»، بازه‌ی عددی بده (${idx + 1}/5)</div>
          <div class="modal-subtitle">محدوده کل: ${q.minScale} تا ${q.maxScale} ${q.unit}</div>
        </div>
      </div>
      ${howtoBox('نمی‌خواد عدد دقیق رو بدونی! فقط بنویس «از فلان عدد تا بهمان عدد» جوری که ۹۰٪ مطمئن باشی جواب واقعی بین اون دوتا می‌افته.')}
      <div class="card-box"><p style="font-size:15px">${q.question}</p></div>
      <div class="grid-2">
        <div><label>کمترین حدست (${q.unit}):</label><input class="input-field" id="iv-lo" placeholder="مثلاً ۲۰۰" /></div>
        <div><label>بیشترین حدست (${q.unit}):</label><input class="input-field" id="iv-hi" placeholder="مثلاً ۱۲۰۰" /></div>
      </div>
      <button class="btn btn-primary" style="margin-top:12px" id="iv-go">ثبت بازه ◀</button>
    `);
    document.getElementById('iv-go').onclick = () => {
      const lo = normalizeNum(document.getElementById('iv-lo').value);
      const hi = normalizeNum(document.getElementById('iv-hi').value);
      if (Number.isNaN(lo) || Number.isNaN(hi)) { ui.toast('دو تا عدد درست وارد کن.'); return; }
      const sc = calcIntervalScore(lo, hi, q.trueVal, q.maxScale - q.minScale);
      total += sc;
      ui.toast(`عدد واقعی ${q.trueVal} ${q.unit} بود — امتیازت: ${sc} از ۱۰۰`);
      idx++;
      render();
    };
  };
  render();
}

function runCh2Boss(debates, assistMode, onDone) {
  let idx = 0, totalScore = 0;
  const odds = [
    { key: '1:1', text: 'شرط ۱ به ۱ (اگه بردم ۱ سکه بده، باختم ۱ سکه می‌دم — برای شانس حدود ۵۰٪)' },
    { key: '2:1', text: 'شرط ۲ به ۱ (اگه درست گفتی ۱ سکه بگیر، غلط گفتی ۲ سکه بده — برای ۶۵-۷۵٪)' },
    { key: '5:1', text: 'شرط ۵ به ۱ (شانسش خیلی کمه؛ برای ۲۰٪ به کار میاد)' },
    { key: '20:1', text: 'شرط ۲۰ به ۱ (فقط اگه واقعاً ۱۰۰٪ مطمئنی قبول کن! — برای حدود ۵٪)' }
  ];

  const render = () => {
    if (idx >= debates.length) {
      const score = Math.round(totalScore / debates.length);
      const passed = score >= 65;
      store.recordBossResult(2, score, passed);
      ui.refreshHUD();
      audio.playSfx(passed ? 'star' : 'fail');
      ui.openModal(`
        <div class="modal-header"><div class="modal-title">${passed ? '🎙️ مچِ آقای حتماً رو گرفتی!' : '📻 باید شرطِ مناسب‌تری بذاری'}</div></div>
        <div class="feedback-banner ${passed ? 'good' : 'bad'}">
          <p>نمره‌ی تناسب شرط‌هات با شانس واقعی: <b>${score} از ۱۰۰</b></p>
          ${passed
            ? '<p style="margin-top:6px">وقتی به آقای حتماً می‌گی «شرط ببندیم؟»، یهو معلوم می‌شه اصلاً ۱۰۰٪ مطمئن نبوده!<br/>🧩 <strong>سرنخ ۲ از گذشته‌ی کافه:</strong> «حرف مطمئن دوستت رو بدون پرسیدنِ درصد، همون اول باور کرده بودی!»<br/>🃏 کارت راهنمای فصل ۲ باز شد!</p>'
            : '<p style="margin-top:6px">باید شرطی رو بذاری که به شانس واقعی اون جمله نزدیک باشه تا بلوفِ آقای حتماً رو بشه.</p>'
          }
        </div>
        <button class="btn btn-primary" id="b2-end">ادامه ◀</button>
      `);
      document.getElementById('b2-end').onclick = () => { ui.closeModal(); if (onDone) onDone(); };
      return;
    }

    const d = debates[idx];
    ui.openModal(`
      <div class="modal-header">
        <div>
          <div class="modal-title">👑 آزمون بزرگ فصل ۲: شرط بستن با آقای حتماً (${idx + 1}/3)</div>
          <div class="modal-subtitle">با یک جمله‌ی «شرط ببندیم؟» نشون بده واقعاً ۱۰۰٪ مطمئن نیست!</div>
        </div>
      </div>
      ${howtoBox('آقای حتماً الکی می‌گه «صددرصد مطمئنم!». به آمار واقعی توجه کن و منصفانه‌ترین شرط رو انتخاب کن تا ببینه بلوف می‌زنه.')}
      <div class="card-box">
        <p style="font-size:15px;font-weight:700">${d.speakerLine}</p>
        ${assistMode ? `<div style="margin-top:6px;color:#fde68a;font-size:13px">💡 راهنمای کمکی: شانس واقعی حدود ${Math.round(d.true_p * 100)}٪ است، پس شرط ${d.bestOdds} از همه دقیق‌تره.</div>` : ''}
      </div>
      <div style="display:flex;flex-direction:column;gap:8px">
        ${odds.map(od => `<button class="choice-btn" data-od="${od.key}">${od.text}</button>`).join('')}
      </div>
    `);
    document.querySelectorAll('[data-od]').forEach(b => {
      b.onclick = () => {
        const picked = b.dataset.od;
        let sc = 40;
        if (picked === d.bestOdds) sc = 100;
        else if (d.goodOdds.includes(picked)) sc = 75;
        totalScore += sc;
        ui.toast(d.why);
        idx++;
        render();
      };
    });
  };
  render();
}
