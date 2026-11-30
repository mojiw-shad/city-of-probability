// Endgame: Tower of Mr. Definitely — Mobile Zero-Scroll GameShell + Plain Everyday Persian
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
        <div class="game-shell">
          <div class="game-top-bar"><div class="game-task-line">🏛️ طبقه‌ی ۱ تموم شد!</div></div>
          <div class="game-stage-area">
            <div class="feedback-banner good">
              <p>امتیاز تغییر حدس به اندازه‌ی ارزش خبر: <b>${score} از ۱۰۰</b> (${validUpdates} از ${items.length} درست).</p>
              <p style="margin-top:6px">خبر الکی درصد رو کم تکون می‌ده، خبر محکم تغییر بزرگ میاره.</p>
            </div>
          </div>
          <div class="game-bottom-bar">
            <button class="btn game-primary-btn" id="f1-end">برگشت به سالن برج ◀</button>
          </div>
        </div>
      `, 'game', { domain: 'court' });
      store.recordSkill('CAL', score);
      document.getElementById('f1-end').onclick = () => { ui.closeModal(); if (onDone) onDone(); };
      return;
    }

    const q = items[idx];
    let nextP = q.prevP;
    const dots = items.map((_, i) => `<span class="game-dot ${i < idx ? 'done' : (i === idx ? 'active' : '')}"></span>`).join('');
    ui.openModal(`
      <div class="game-shell">
        <div class="game-top-bar">
          <div class="game-task-line">🔍 طبقه‌ی ۱: با خبر تازه حدست رو تنظیم کن (${idx + 1}/${items.length})</div>
          <button type="button" class="game-exit-mini" id="t1-x">خروج</button>
        </div>
        <div class="game-brief-line">خبر ضعیفه؟ نهایتاً تا ۱۰٪ تکونش بده. معمولیه؟ ۱۰ تا ۲۵٪. خیلی قویه؟ ۱۵ تا ۵۰٪ ببر بالا یا بیار پایین!</div>
        <div class="game-progress-dots">${dots}</div>
        <div class="game-stage-area">
          <div class="card-box">
            <div><strong>حدس قبلی:</strong> ${q.belief} (قبلاً گفتی: <b>${q.prevP}٪</b>)</div>
            <div style="margin-top:6px;color:#ffd166"><strong>خبر تازه:</strong> ${q.witness}</div>
          </div>
          <div class="slider-row"><span>درصد جدید پس از خبر:</span><input type="range" id="f1-sl" min="5" max="95" value="${nextP}" /><b>${nextP}٪</b></div>
        </div>
        <div class="game-bottom-bar">
          <button class="btn game-primary-btn" id="f1-ok">ثبت درصد جدید ◀</button>
        </div>
      </div>
    `, 'game', { domain: 'court' });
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
        <div class="game-shell">
          <div class="game-top-bar"><div class="game-task-line">🎙️ طبقه‌ی ۲: آقای حتماً بالاخره کوتاه اومد!</div></div>
          <div class="game-stage-area">
            <div class="feedback-banner good">
              <strong>لحظه‌ی تغییر:</strong>
              <p style="margin-top:6px">توی دور پنجم، آقای حتماً دست از ادعای ۱۰۰٪ برمی‌داره و برای اولین بار آروم می‌گه: <b>«نمی‌دونم.»</b> اون آدم بدی نیست؛ فقط از ندونستن می‌ترسید.</p>
              <p style="margin-top:4px">امتیاز طبقه‌ی ۲: <b>${score} از ۱۰۰</b></p>
            </div>
          </div>
          <div class="game-bottom-bar">
            <button class="btn game-primary-btn" id="f2-end">برگشت به برج و طبقه‌ی ۳ ◀</button>
          </div>
        </div>
      `, 'game', { domain: 'court' });
      document.getElementById('f2-end').onclick = () => { ui.closeModal(); if (onDone) onDone(); };
      return;
    }

    const c = claims[idx];
    const fairOdd = c.true_p >= 0.6 ? '2:1' : c.true_p >= 0.4 ? '1:1' : '5:1';
    const goodOdds = c.true_p >= 0.6 ? ['2:1', '1:1'] : c.true_p >= 0.4 ? ['1:1', '2:1'] : ['5:1', '20:1'];
    const dots = claims.map((_, i) => `<span class="game-dot ${i < idx ? 'done' : (i === idx ? 'active' : '')}"></span>`).join('');

    ui.openModal(`
      <div class="game-shell">
        <div class="game-top-bar">
          <div class="game-task-line">🎙️ طبقه‌ی ۲: مناظره با آقای حتماً (${idx + 1}/${claims.length})</div>
          <button type="button" class="game-exit-mini" id="t2-x">خروج</button>
        </div>
        <div class="game-brief-line">آقای حتماً باز میگه ۱۰۰٪ مطمئنم! عینک رو بزن واقعیت رو ببین و شرط منصفانه بذار.</div>
        <div class="game-progress-dots">${dots}</div>
        <div class="game-stage-area">
          <div class="card-box">
            <p style="font-size:14px;font-weight:700">${c.claim}</p>
            ${glassUsed ? `<div class="pill-badge pill-warn" style="margin-top:6px">🔍 واقعاً تو دلش ${c.hidden}٪ مطمئنه، ولی شانس واقعی فقط ${Math.round(c.true_p * 100)}٪ هست!</div>` : ''}
          </div>
          <div class="grid-2">
            <button class="btn btn-sm" id="t2-gl">🔍 عینک احتمال</button>
            <button class="btn btn-sm" id="t2-gp">👥 مشورت با تیم</button>
          </div>
          <div class="grid-2">
            ${oddsList.map(od => `<button class="btn btn-primary btn-sm" data-od="${od.key}">${od.text}</button>`).join('')}
          </div>
        </div>
      </div>
    `, 'game', { domain: 'court' });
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
    store.recordSkill('HBI', fl3);
    store.checkSpecialCards();
    if (ending === 'golden') store.addCoins(100, 'پایان طلایی — سکه‌ی خانم سکه');
    store.save();
    audio.playSfx(ending === 'golden' ? 'star' : ending === 'dark' ? 'fail' : 'success');

    const titleMap = {
      golden: '🌟 پایان طلایی: شهر دوباره رنگی و روشن شد!',
      grey: '⛅ پایان خاکستری: هنوز جا برای یادگیری هست',
      dark: '🌑 پایان تیره: قبول کردنِ یقین'
    };
    const epilogueMap = {
      golden: 'آقای حتماً با لبخندی آروم می‌گه «نمی‌دونم» و ساعت بزرگ برج دوباره به کار می‌افتد! تصمیم کافه را این بار با گروه دوستان و برنامه‌ی خروج می‌گیری.',
      grey: `نمره‌ی نهایی برج: ${fs} از ۱۰۰. هنوز بخش‌هایی کامل نبود، ولی ابزارهای فکری‌ات آماده هستند.`,
      dark: '«یقین راحته، چون دیگه لازم نیست فکر کنی.» هر وقت خواستی دوباره امتحان کن.'
    };

    ui.openModal(`
      <div class="game-shell">
        <div class="game-top-bar"><div class="game-task-line">${titleMap[ending]}</div></div>
        <div class="game-stage-area">
          <div class="feedback-banner ${ending === 'golden' ? 'good' : ending === 'dark' ? 'bad' : 'info'}">
            <p style="font-size:13.5px;line-height:1.6">${epilogueMap[ending]}</p>
            ${!acceptCertaintyTrap ? `<div style="margin-top:6px;font-size:12px">نمره‌ی کل برج: <b>${fs} از ۱۰۰</b> (طبقه ۱: ${fl1} | طبقه ۲: ${fl2} | طبقه ۳: ${fl3})</div>` : ''}
          </div>
          ${ui.getBookCreditShareHtml()}
        </div>
        <div class="game-bottom-bar">
          <button class="btn game-primary-btn" id="to-post">چک آخر و دیدن کارنامه‌ی واقعی ◀</button>
        </div>
      </div>
    `, 'game', { domain: 'court' });

    ui.bindShareButtons();

    document.getElementById('to-post').onclick = () => {
      runAssessment({
        mode: 'post',
        items: window.GAME_DATA.assessment.posttest_B,
        onComplete: (scores) => {
          Object.entries(scores).forEach(([ax, val]) => {
            if (typeof val === 'number') store.recordSkill(ax, val);
          });
          ui.openLearningReport();
          if (onDone) onDone();
        }
      });
    };
  };

  const s3 = store.state.ch3CafeSplits;
  const render = () => {
    const sum = luck + self + others + info;
    const validSum = sum === 100;
    ui.openModal(`
      <div class="game-shell">
        <div class="game-top-bar">
          <div class="game-task-line">🏛️ طبقه‌ی ۳: داوری نهایی پرونده‌ی کافه</div>
          <button type="button" class="btn btn-sm btn-danger" id="f3-trap" style="min-height:32px;font-size:11px;padding:2px 8px">«حتماً تقصیر من بود»</button>
        </div>
        <div class="game-brief-line">۶ تا سرنخِ کل شهر دستته! این بار منصفانه بین شانس، کارِ خودت، بقیه و خبرهای نداشته تقسیم کن و از تله‌ی قطعیت دوری کن.</div>
        <div class="game-stage-area">
          ${s3 ? `<div class="feedback-banner info" style="font-size:11.5px">📒 حدس قبلی‌ات تو کافه: شانس ${s3.luck}٪ | خودت ${s3.self}٪ | بقیه ${s3.others}٪ | بی‌خبری ${s3.info}٪</div>` : ''}
          <div class="card-box" style="font-size:11px;padding:6px 8px">
            <strong>۶ سرنخی که تو شهر پیدا کردی:</strong>
            <div class="compact-list-grid" style="margin-top:3px;color:#cbd5e1">
              ${f3.shards.map(s => `<div>• ${s}</div>`).join('')}
            </div>
          </div>
          <div class="card-box" style="padding:7px 9px">
            <strong style="font-size:12px">الف) سهم هر کدوم در بسته شدن کافه (جمع فعلی: ${sum}/۱۰۰):</strong>
            <div class="slider-row" style="margin:3px 0;font-size:11.5px"><span>🎲 شانس (حفاری):</span><input type="range" id="f3-l" min="0" max="100" value="${luck}" /><b>${luck}</b></div>
            <div class="slider-row" style="margin:3px 0;font-size:11.5px"><span>🧑 کارهای خودت:</span><input type="range" id="f3-s" min="0" max="100" value="${self}" /><b>${self}</b></div>
            <div class="slider-row" style="margin:3px 0;font-size:11.5px"><span>👥 بقیه:</span><input type="range" id="f3-o" min="0" max="100" value="${others}" /><b>${others}</b></div>
            <div class="slider-row" style="margin:3px 0;font-size:11.5px"><span>❓ خبرهای نداشته:</span><input type="range" id="f3-i" min="0" max="100" value="${info}" /><b>${info}</b></div>
          </div>
          <div class="card-box" style="padding:7px 9px">
            <strong style="font-size:12px">ب) با خبرهای همون روز، تصمیمت چطور بود؟</strong>
            <div class="compact-list-grid" style="margin-top:4px">
              ${f3.valueOptions.map((op, i) => `<button class="btn btn-sm ${pickedValIdx === i ? 'btn-primary' : ''}" data-fv="${i}" style="font-size:11px;min-height:32px">${op}</button>`).join('')}
            </div>
          </div>
          <div class="card-box" style="padding:7px 9px">
            <strong style="font-size:12px">ج) ۳ تا درس درست رو انتخاب کن (${pickedLessons.size}/۳):</strong>
            <div class="compact-list-grid" style="margin-top:4px">
              ${f3.lessons.map((l, i) => `<button class="btn btn-sm ${pickedLessons.has(i) ? 'btn-primary' : ''}" data-fl="${i}" style="font-size:11px;min-height:32px">${l.text}</button>`).join('')}
            </div>
          </div>
          <div class="card-box" style="padding:7px 9px">
            <strong style="font-size:12px">د) اگه برگردی عقب، شانس موفقیت کافه چند درصد بود؟ (${finalP}٪)</strong>
            <div class="slider-row" style="margin:2px 0"><input type="range" id="f3-p" min="5" max="95" value="${finalP}" /><b>${finalP}٪</b></div>
          </div>
        </div>
        <div class="game-bottom-bar">
          <button class="btn game-primary-btn" id="f3-fin" ${(!validSum || pickedLessons.size !== 3) ? 'disabled' : ''}>اعلام حکم نهایی و پایان بازی ◀</button>
        </div>
      </div>
    `, 'game', { domain: 'court' });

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
