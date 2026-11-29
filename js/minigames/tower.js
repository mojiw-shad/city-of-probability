// Endgame: Tower of Mr. Definitely — Beginner How-To Guides + Warm Plain Ending & Post-Test
import { store, calcFinalTowerScore } from '../store.js';
import { audio } from '../audio.js';
import { ui } from '../ui.js';
import { howtoBox, runAssessment } from './common.js';

export function launchTowerFloor(floorNum, onDone) {
  const tData = window.GAME_DATA.assessment.tower;
  if (floorNum === 1) runFloor1(tData.floor1, onDone);
  else if (floorNum === 2) runFloor2(tData.floor2, onDone);
  else if (floorNum === 3) runFloor3(tData.floor3, onDone);
}

function runFloor1(items, onDone) {
  let idx = 0, validUpdates = 0;
  const maxStep = { weak: 10, medium: 25, strong: 50 };

  const render = () => {
    if (idx >= items.length) {
      const score = Math.round((validUpdates / items.length) * 100);
      store.state.tower.fl1 = score;
      store.save();
      audio.playSfx(score >= 70 ? 'success' : 'click');
      ui.openModal(`
        <div class="modal-header"><div class="modal-title">🏛️ پایان طبقه‌ی ۱: اصلاح باورها با خبر جدید</div></div>
        <div class="feedback-banner good">
          <p>امتیاز تغییر متناسب با قدرت خبر: <b>${score} از ۱۰۰</b> (${validUpdates} از ۱۰ مورد رو درست تغییر دادی).</p>
          <p style="margin-top:6px">خبر ضعیف فقط کوچولو درصد رو تکون می‌ده (زیر ۱۰٪)، نه یهویی! اما خبر خیلی قوی باید درصد رو حسابی تغییر بده.</p>
        </div>
        <button class="btn btn-primary" id="f1-end">برگشت به برج و رفتن به طبقه‌ی ۲ ◀</button>
      `);
      document.getElementById('f1-end').onclick = () => { ui.closeModal(); if (onDone) onDone(); };
      return;
    }

    const q = items[idx];
    let nextP = q.prevP;
    ui.openModal(`
      <div class="modal-header">
        <div>
          <div class="modal-title">🔍 طبقه‌ی ۱: اصلاح باور قدیمی با خبر جدید (${idx + 1}/10)</div>
          <div class="modal-subtitle">باید با خط‌کش احتمال رو به اندازه‌ی ارزش خبر جدید جابه‌جا کنی</div>
        </div>
        <button class="btn btn-sm" id="t1-x">خروج</button>
      </div>
      ${howtoBox('خبر جدید می‌تونه <b>ضعیف</b> باشه (حداکثر تا ۱۰٪ جابه‌جا کن)، <b>متوسط</b> (۱۰ تا ۲۵٪) یا <b>خیلی قوی</b> (۱۵ تا ۵۰٪). ببین خبر به نفعِ بالا بردنه یا پایین آوردن، و خط‌کش رو به اندازه‌اش تکون بده!')}
      <div class="card-box">
        <div><strong>باور قبلی:</strong> ${q.belief} (قبلاً ثبت کرده بودی: <b>${q.prevP}٪</b>)</div>
        <div style="margin-top:8px;color:#ffd166"><strong>خبر جدید:</strong> ${q.witness}</div>
      </div>
      <div class="slider-row"><span>درصد جدید پس از خبر:</span><input type="range" id="f1-sl" min="5" max="95" value="${nextP}" /><b>${nextP}٪</b></div>
      <button class="btn btn-primary" id="f1-ok">ثبت درصد جدید ◀</button>
    `);
    document.getElementById('t1-x').onclick = () => ui.closeModal();
    document.getElementById('f1-sl').oninput = (e) => { nextP = Number(e.target.value); e.target.nextElementSibling.textContent = `${nextP}٪`; };
    document.getElementById('f1-ok').onclick = () => {
      const delta = nextP - q.prevP;
      const rightDir = (delta * q.dir) > 0;
      const absD = Math.abs(delta);
      let ok = false;
      if (q.strength === 'weak') ok = rightDir && absD <= maxStep.weak;
      else if (q.strength === 'medium') ok = rightDir && absD >= 5 && absD <= maxStep.medium;
      else ok = rightDir && absD >= 15 && absD <= maxStep.strong;
      if (ok) { validUpdates++; ui.toast('✓ آفرین! دقیقاً به اندازه‌ی قدرت خبر تغییر دادی.'); }
      else ui.toast('✗ یا با یه خبر ضعیف خیلی پرش کردی، یا با خبر خیلی قوی کم تغییرش دادی!');
      idx++;
      render();
    };
  };
  render();
}

function runFloor2(claims, onDone) {
  let idx = 0, goodCount = 0;
  let glassUsed = false;

  const oddsList = [
    { key: '1:1', text: 'شرط ۱ به ۱ (برای حدود ۵۰٪)' },
    { key: '2:1', text: 'شرط ۲ به ۱ (برای حدود ۶۵-۷۵٪)' },
    { key: '5:1', text: 'شرط ۵ به ۱ (برای حدود ۲۰-۳۵٪)' },
    { key: '20:1', text: 'شرط ۲۰ به ۱ (فقط برای قطعیت نزدیک ۱۰۰٪!)' }
  ];

  const render = () => {
    if (idx >= claims.length) {
      const score = Math.round((goodCount / claims.length) * 100);
      store.state.tower.fl2 = score;
      store.save();
      audio.playSfx(score >= 60 ? 'star' : 'click');
      ui.openModal(`
        <div class="modal-header"><div class="modal-title">🎙️ پایان طبقه‌ی ۲: آقای حتماً بالاخره کوتاه اومد!</div></div>
        <div class="feedback-banner good">
          <strong>لحظه‌ی تغییر:</strong>
          <p style="margin-top:6px">توی دور پنجم، آقای حتماً دست از ادعای ۱۰۰٪ برمی‌داره و برای اولین بار با صدای آروم می‌گه: <b>«نمی‌دونم.»</b> او آدم بدی نیست؛ فقط از شک و ندونستن می‌ترسید.</p>
          <p style="margin-top:4px">امتیاز طبقه‌ی ۲: <b>${score} از ۱۰۰</b></p>
        </div>
        <button class="btn btn-primary" id="f2-end">برگشت به سالن و رفتن به طبقه‌ی ۳ (داوری نهایی) ◀</button>
      `);
      document.getElementById('f2-end').onclick = () => { ui.closeModal(); if (onDone) onDone(); };
      return;
    }

    const c = claims[idx];
    const fairOdd = c.true_p >= 0.6 ? '2:1' : c.true_p >= 0.4 ? '1:1' : '5:1';
    const goodOdds = c.true_p >= 0.6 ? ['2:1', '1:1'] : c.true_p >= 0.4 ? ['1:1', '2:1'] : ['5:1', '20:1'];

    ui.openModal(`
      <div class="modal-header">
        <div>
          <div class="modal-title">🎙️ طبقه‌ی ۲: مناظره با آقای حتماً (${idx + 1}/5)</div>
          <div class="modal-subtitle">از عینک احتمال و گروه دوستانت کمک بگیر و شرطِ مناسب بذار!</div>
        </div>
        <button class="btn btn-sm" id="t2-x">خروج</button>
      </div>
      ${howtoBox('آقای حتماً باز ادعا کرده ۱۰۰٪ مطمئنه! عینک احتمال رو روشن کن تا ببینی واقعیت چنده، یا از تیمت کمک بگیر، و بعد نسبت شرط منصفانه رو روی میز بذار.')}
      <div class="card-box">
        <p style="font-size:15px;font-weight:700">${c.claim}</p>
        ${glassUsed ? `<div class="pill-badge pill-warn" style="margin-top:6px">🔍 عینک احتمال: واقعاً در دلش ${c.hidden}٪ مطمئنه، ولی شانس واقعی فقط ${Math.round(c.true_p * 100)}٪ هست!</div>` : ''}
      </div>
      <div style="display:flex;gap:8px;margin-bottom:10px;flex-wrap:wrap">
        <button class="btn btn-sm" id="t2-gl">🔍 روشن کردن عینک احتمال</button>
        <button class="btn btn-sm" id="t2-gp">👥 مشورت با گروه دوستان</button>
      </div>
      <div class="grid-2">
        ${oddsList.map(od => `<button class="btn btn-primary" data-od="${od.key}">شرط ببندیم؟ ${od.text}</button>`).join('')}
      </div>
    `);
    document.getElementById('t2-x').onclick = () => ui.closeModal();
    document.getElementById('t2-gl').onclick = () => { glassUsed = true; render(); };
    document.getElementById('t2-gp').onclick = () => { ui.toast(`👥 سارا: برای شانس حدود ${Math.round(c.true_p * 100)}٪، شرط ${fairOdd} از همه دقیق‌تره!`); };
    document.querySelectorAll('[data-od]').forEach(b => b.onclick = () => {
      if (goodOdds.includes(b.dataset.od)) goodCount++;
      ui.toast(c.why);
      glassUsed = false;
      idx++;
      render();
    });
  };
  render();
}

function runFloor3(f3, onDone) {
  let luck = 32, self = 48, others = 8, info = 12;
  let pickedValIdx = 2;
  const pickedLessons = new Set();
  let finalP = 55;

  const triggerEnding = (acceptCertaintyTrap = false) => {
    const fl1 = store.state.tower.fl1 || 75;
    const fl2 = store.state.tower.fl2 || 75;

    let fl3 = 0;
    let allSplitsInRef = false;
    if (!acceptCertaintyTrap) {
      const inRange = (v, [lo, hi]) => v >= lo && v <= hi;
      allSplitsInRef = inRange(luck, f3.refSplits.luck) &&
        inRange(self, f3.refSplits.self) &&
        inRange(others, f3.refSplits.others) &&
        inRange(info, f3.refSplits.info);

      const partA = [
        [luck, f3.refSplits.luck],
        [self, f3.refSplits.self],
        [others, f3.refSplits.others],
        [info, f3.refSplits.info]
      ].reduce((s, [v, [lo, hi]]) => s + (v >= lo && v <= hi ? 25 : Math.max(0, 25 - (v < lo ? lo - v : v - hi))), 0);

      const partB = pickedValIdx === f3.correctValueIndex ? 100 : (pickedValIdx === 1 ? 65 : 25);
      const validLs = Array.from(pickedLessons).filter(i => f3.lessons[i]?.valid).length;
      const partC = Math.round((validLs / 3) * 100);
      const partD = (finalP >= f3.finalProbRange[0] && finalP <= f3.finalProbRange[1])
        ? 100
        : Math.max(0, 100 - Math.min(Math.abs(finalP - f3.finalProbRange[0]), Math.abs(finalP - f3.finalProbRange[1])) * 3);

      fl3 = Math.round((partA + partB + partC + partD) / 4);
    }

    const fs = acceptCertaintyTrap ? 0 : calcFinalTowerScore(fl1, fl2, fl3);
    let ending = 'grey';
    if (acceptCertaintyTrap || fs < 50) ending = 'dark';
    else if (fs >= 80 && allSplitsInRef) ending = 'golden';

    store.state.tower = { done: true, ending, fs, fl1, fl2, fl3 };
    if (ending === 'golden') store.addCoins(100, 'پایان طلایی — سکه‌ی خانم سکه');
    store.save();
    audio.playSfx(ending === 'golden' ? 'star' : ending === 'dark' ? 'fail' : 'success');

    const titleMap = {
      golden: '🌟 پایان طلایی: شهر دوباره رنگی و روشن شد!',
      grey: '⛅ پایان خاکستری: هنوز جا برای یادگیری هست',
      dark: '🌑 پایان تیره: قبول کردنِ یقین'
    };
    const epilogueMap = {
      golden: 'آقای حتماً با لبخندی آروم می‌گه «نمی‌دونم» و ساعت بزرگ برج دوباره کار می‌افته! شهر رنگی می‌شه، خانم سکه سکه‌ی یادبود رو بهت می‌ده، و در پایان همون تصمیمِ کافه رو این بار با گروه دوستان و برنامه‌ی خروج می‌گیری — نتیجه‌اش هنوز معلوم نیست و قشنگیش هم همین نامعلوم بودنشه!',
      grey: `نمره‌ی نهایی برج: ${fs} از ۱۰۰. هنوز یکی دو بخش کاملاً متعادل نبودن، برای همین شهر نیمه‌ابری مونده — ولی تو همه‌ی ابزارهای فکریت رو داری و راه یادگیری ادامه داره.`,
      dark: '«یقین راحته، چون دیگه لازم نیست فکر کنی.» قهرمان توی برج می‌مونه؛ بدون هیچ سرزنش یا تحقیر، و هر وقت دلت خواست می‌تونی از ذخیره‌ی قبلی دوباره بازی کنی.'
    };

    ui.openModal(`
      <div class="modal-header"><div class="modal-title">${titleMap[ending]}</div></div>
      <div class="feedback-banner ${ending === 'golden' ? 'good' : ending === 'dark' ? 'bad' : 'info'}">
        <p style="font-size:15px;line-height:1.8">${epilogueMap[ending]}</p>
        ${!acceptCertaintyTrap ? `<div style="margin-top:8px;font-size:13px">نمره‌ی کل برج: <b>${fs} از ۱۰۰</b> (طبقه ۱: ${fl1} | طبقه ۲: ${fl2} | طبقه ۳: ${fl3})</div>` : ''}
      </div>
      ${ui.getBookCreditShareHtml()}
      <button class="btn btn-primary" style="width:100%" id="to-post">رفتن به ۳ سوال پایانی و دیدن کارنامه‌ی ۵ ضلعی تو ◀</button>
    `);

    ui.bindShareButtons();

    document.getElementById('to-post').onclick = () => {
      runAssessment({
        mode: 'post',
        items: window.GAME_DATA.assessment.posttest_B,
        onComplete: () => {
          ui.openLearningReport();
          if (onDone) onDone();
        }
      });
    };
  };

  const render = () => {
    const sum = luck + self + others + info;
    const validSum = sum === 100;
    ui.openModal(`
      <div class="modal-header">
        <div>
          <div class="modal-title">🏛️ طبقه‌ی ۳: داوری نهایی پرونده‌ی کافه</div>
          <div class="modal-subtitle">هر ۶ سرنخ از گذشته‌ات جلوی روت چیده شدن؛ حالا عاقلانه و منصفانه قضاوت کن</div>
        </div>
        <button class="btn btn-sm btn-danger" id="f3-trap">«آره، حتماً تقصیر من بود»</button>
      </div>
      ${howtoBox('اینجا ۴ بخش کوتاه رو پر می‌کنی: (الف) سهم ۴ عامل رو طوری تنظیم کن جمعشون بشه ۱۰۰؛ (ب) ارزش تصمیم اون روز رو بگو؛ (ج) ۳ تا درس درست انتخاب کن؛ (د) بگو اگه فردا همون کار رو تکرار کنی چند درصد شانس موفقیت داره. (دکمه‌ی قرمزِ بالا هم تله‌ی یقینه، نزن مگه بخوای پایان تیره رو ببینی!).')}

      <div class="card-box" style="font-size:12px">
        <strong>۶ سرنخ جمع‌آوری‌شده از سفر توی شهر:</strong>
        <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:4px;margin-top:4px;color:#cbd5e1">
          ${f3.shards.map(s => `<div>• ${s}</div>`).join('')}
        </div>
      </div>

      <div class="card-box">
        <strong>الف) سهم هر عامل توی نتیجه‌ی کافه (جمع فعلی: ${sum} از ۱۰۰):</strong>
        <div class="slider-row"><span>🎲 شانس (کار شهرداری):</span><input type="range" id="f3-l" min="0" max="100" value="${luck}" /><b>${luck}</b></div>
        <div class="slider-row"><span>🧑 تصمیم‌های خودت:</span><input type="range" id="f3-s" min="0" max="100" value="${self}" /><b>${self}</b></div>
        <div class="slider-row"><span>👥 تصمیم دیگران:</span><input type="range" id="f3-o" min="0" max="100" value="${others}" /><b>${others}</b></div>
        <div class="slider-row"><span>❓ اطلاعاتی که اون روز نبود:</span><input type="range" id="f3-i" min="0" max="100" value="${info}" /><b>${info}</b></div>
      </div>

      <div class="card-box">
        <strong>ب) با اطلاعات همون روز، تصمیمت چطور بود؟</strong>
        <div class="grid-2" style="margin-top:6px">
          ${f3.valueOptions.map((op, i) => `<button class="btn btn-sm ${pickedValIdx === i ? 'btn-primary' : ''}" data-fv="${i}">${op}</button>`).join('')}
        </div>
      </div>

      <div class="card-box">
        <strong>ج) ۳ تا درس خوب و واقعی انتخاب کن (${pickedLessons.size}/3):</strong>
        <div class="grid-2" style="margin-top:6px">
          ${f3.lessons.map((l, i) => `<button class="btn btn-sm ${pickedLessons.has(i) ? 'btn-primary' : ''}" data-fl="${i}">${l.text}</button>`).join('')}
        </div>
      </div>

      <div class="card-box">
        <strong>د) اگه فردا دوباره همون تصمیم رو با همون شرایط بگیری، چند درصد احتمال موفقیت داره؟ (${finalP}٪)</strong>
        <div class="slider-row"><input type="range" id="f3-p" min="5" max="95" value="${finalP}" /><b>${finalP}٪</b></div>
      </div>

      <button class="btn btn-ok" style="width:100%" id="f3-fin" ${(!validSum || pickedLessons.size !== 3) ? 'disabled' : ''}>اعلام حکم نهایی و دیدن پایان بازی ◀</button>
    `);

    document.getElementById('f3-trap').onclick = () => triggerEnding(true);
    const bind = (id, fn) => { document.getElementById(id).oninput = (e) => { fn(Number(e.target.value)); render(); }; };
    bind('f3-l', v => { luck = v; });
    bind('f3-s', v => { self = v; });
    bind('f3-o', v => { others = v; });
    bind('f3-i', v => { info = v; });
    document.getElementById('f3-p').oninput = (e) => { finalP = Number(e.target.value); e.target.nextElementSibling.textContent = `${finalP}٪`; };
    document.querySelectorAll('[data-fv]').forEach(b => b.onclick = () => { pickedValIdx = Number(b.dataset.fv); render(); });
    document.querySelectorAll('[data-fl]').forEach(b => b.onclick = () => {
      const i = Number(b.dataset.fl);
      if (pickedLessons.has(i)) pickedLessons.delete(i);
      else if (pickedLessons.size < 3) pickedLessons.add(i);
      render();
    });
    document.getElementById('f3-fin').onclick = () => triggerEnding(false);
  };
  render();
}
