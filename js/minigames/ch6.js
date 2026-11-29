// Chapter 6: Clock Tower — Plain Everyday Persian + Beginner How-To Guides
import { store } from '../store.js';
import { createRng } from '../rng.js';
import { audio } from '../audio.js';
import { ui } from '../ui.js';
import { howtoBox, finishStageScreen, checkAssistOffer } from './common.js';

export function launchCh6Stage(stageId, onDone) {
  const data = window.GAME_DATA.ch6;
  if (stageId === '6.1') runStage6_1(data.night_morning_6_1, onDone);
  else if (stageId === '6.2') runStage6_2(data.ticker_6_2, onDone);
  else if (stageId === '6.3') runStage6_3(data.tilt_6_3, onDone);
  else if (stageId === '6.4') runStage6_4(data.swear_jar_6_4, onDone);
  else if (stageId === '6.5') runStage6_5(data.workshop_6_5, onDone);
  else if (stageId === '6.6') runStage6_6(onDone);
  else if (stageId === 'boss') checkAssistOffer(6, (assist) => runCh6Boss(data.boss_watchmaker, assist, onDone));
}

function runStage6_1(nm, onDone) {
  let nIdx = 0, satSum = 0, tIdx = 0, tOk = 0;

  const renderNight = () => {
    if (nIdx >= nm.nights.length) { renderTTT(); return; }
    const n = nm.nights[nIdx];
    ui.openModal(`
      <div class="modal-header"><div class="modal-title">🌗 ۶.۱ خودِ امشب و خودِ فردات (شب ${nIdx + 1}/5)</div></div>
      ${howtoBox('تصمیم‌های تنبلانه یا عصبیِ امشب، دردسرش می‌افته سر خودِ فردا صبحت! جوری تصمیم بگیر که خودِ فردات ازت تشکر کنه.')}
      <div class="card-box"><p>🌙 <strong>خودِ امشبت می‌گه:</strong> ${n.scenario}</p></div>
      <div style="display:flex;flex-direction:column;gap:8px">
        ${n.choices.map((c, i) => `<button class="choice-btn" data-nm="${i}">${c.text}</button>`).join('')}
      </div>
    `);
    document.querySelectorAll('[data-nm]').forEach(b => b.onclick = () => {
      const ch = n.choices[Number(b.dataset.nm)];
      satSum += ch.morningSat;
      ui.toast(`☀️ ${ch.morningMsg}`);
      nIdx++;
      renderNight();
    });
  };

  const renderTTT = () => {
    if (tIdx >= nm.tenTenTen.length) {
      const avgSat = satSum / nm.nights.length;
      const tPct = (tOk / nm.tenTenTen.length) * 100;
      const score = Math.round(0.6 * avgSat + 0.4 * tPct);
      finishStageScreen({
        chapter: 6, stage: '6.1', title: '۶.۱ خودِ فردا و قانون ۱۰-۱۰-۱۰', score,
        revealText: `رضایت خودِ فردات ازت: ${Math.round(avgSat)}٪! قانون ۱۰-۱۰-۱۰ می‌گه به ۱۰ دقیقه، ۱۰ ماه و ۱۰ سال آینده فکر کن تا هیجان الکی گولت نزنه.`,
        onDone
      });
      return;
    }
    const t = nm.tenTenTen[tIdx];
    ui.openModal(`
      <div class="modal-header"><div class="modal-title">⏳ بخش دوم: قانون ۱۰-۱۰-۱۰ (${tIdx + 1}/4)</div></div>
      ${howtoBox('ببین این تصمیم توی ۱۰ دقیقه، ۱۰ ماه و ۱۰ سال بعد چه نتیجه‌ای داره و بگو آیا واقعاً کار درستیه یا فقط هیجانِ زودگذره.')}
      <div class="card-box">
        <strong>${t.title}</strong>
        <ul style="margin:8px 18px 0 0;font-size:13px;line-height:1.8">
          <li>۱۰ دقیقه بعد: ${t.d10m}</li>
          <li>۱۰ ماه بعد: ${t.d10mo}</li>
          <li>۱۰ سال بعد: ${t.d10y}</li>
        </ul>
      </div>
      <div style="display:flex;gap:10px">
        <button class="btn btn-ok" style="flex:1" id="ttt-y">بله، توی بلندمدت هم کار درستیه</button>
        <button class="btn btn-danger" style="flex:1" id="ttt-n">نه، فقط گول لحظه‌ایه</button>
      </div>
    `);
    document.getElementById('ttt-y').onclick = () => { if (t.defensible) tOk++; tIdx++; renderTTT(); };
    document.getElementById('ttt-n').onclick = () => { if (!t.defensible) tOk++; tIdx++; renderTTT(); };
  };

  renderNight();
}

function runStage6_2(cfg, onDone) {
  const rng = createRng('ch6_ticker', cfg.seed);
  const prices = [100];
  for (let w = 1; w <= cfg.weeks; w++) {
    const step = (rng.next() - 0.45) * 8;
    prices.push(Math.max(40, Math.round(prices[w - 1] + step)));
  }

  const simulateCadence = (everyWeeks) => {
    let emo = 0, panicCount = 0, soldEarly = false, finalVal = prices[prices.length - 1];
    let lastChecked = prices[0];
    for (let w = everyWeeks; w <= cfg.weeks; w += everyWeeks) {
      const diff = prices[w] - lastChecked;
      lastChecked = prices[w];
      if (diff < 0) emo += Math.abs(diff) * 2;
      else emo = Math.max(0, emo - diff * 0.8);
      if (emo >= 35) {
        panicCount++;
        if (!soldEarly && prices[w] < 95) {
          soldEarly = true;
          finalVal = prices[w];
        }
        emo = 20;
      }
    }
    return { panicCount, soldEarly, finalVal };
  };

  ui.openModal(`
    <div class="modal-header">
      <div>
        <div class="modal-title">📉 ۶.۲ اتاق چک کردنِ مدام قیمت‌ها (۱۰۰ هفته بازار)</div>
        <div class="modal-subtitle">چند وقت یه بار سر می‌زنی و قیمت پس‌اندازت رو چک می‌کنی؟</div>
      </div>
    </div>
    ${howtoBox('توی این ۱۰۰ هفته، هر بار یه افت کوچیک می‌بینی استرست ۲ برابر خوشحالیِ سود می‌شه! انتخاب کن هر هفته چک کنی، ماهی یه بار، یا فصلی (هر ۳ ماه). ببینیم کدومش آرامش و سود بیشتری می‌ده.')}
    <div style="display:flex;gap:10px">
      <button class="btn btn-danger" style="flex:1" id="tk-1">هر ۱ هفته (مدام چک کردن)</button>
      <button class="btn" style="flex:1" id="tk-4">هر ۴ هفته (ماهی یک بار)</button>
      <button class="btn btn-primary" style="flex:1" id="tk-13">هر ۱۳ هفته (فصلی / هر ۳ ماه)</button>
    </div>
  `);

  const pickCadence = (ev) => {
    const r1 = simulateCadence(1);
    const r4 = simulateCadence(4);
    const r13 = simulateCadence(13);
    const chosen = ev === 1 ? r1 : ev === 4 ? r4 : r13;
    const score = ev === 13 ? 95 : ev === 4 ? 75 : 40;
    const table = `
      <div class="card-box">
        <strong>مقایسه روی دقیقاً همون ۱۰۰ هفته:</strong>
        <div style="margin-top:6px;font-size:13px;line-height:1.8">
          • هر ۱ هفته چک کردن: <b>${r1.panicCount}</b> بار هول شدن | ارزش آخر: <b>${r1.finalVal}</b><br/>
          • هر ۴ هفته چک کردن: <b>${r4.panicCount}</b> بار هول شدن | ارزش آخر: <b>${r4.finalVal}</b><br/>
          • هر ۱۳ هفته (فصلی): <b>${r13.panicCount}</b> بار هول شدن | ارزش آخر: <b>${r13.finalVal}</b>
        </div>
      </div>
    `;
    finishStageScreen({
      chapter: 6, stage: '6.2', title: '۶.۲ چک کردن قیمت‌ها', score,
      revealText: `با چک کردن هر ${ev} هفته، ${chosen.panicCount} بار هول شدی. زیاد نگاه کردن به نوسان‌های ریز الکی عصبی‌ت می‌کنه!`,
      extraHtml: table,
      onDone
    });
  };
  document.getElementById('tk-1').onclick = () => pickCadence(1);
  document.getElementById('tk-4').onclick = () => pickCadence(4);
  document.getElementById('tk-13').onclick = () => pickCadence(13);
}

function runStage6_3(cfg, onDone) {
  const lockedRules = new Set(['u_loss_cap', 'u_stake_cap']);
  let hand = 0, capital = 100, rightChoices = 0;
  const rng = createRng('ch6_ulysses');

  const renderRules = () => {
    ui.openModal(`
      <div class="modal-header">
        <div>
          <div class="modal-title">🛡️ ۶.۳ قانونِ قبل از عصبانیت (قرارداد اولیس)</div>
          <div class="modal-subtitle">قبل از اینکه توی بازی عصبانی شی و بزنی به سیم آخر، قانون‌هات رو قفل کن!</div>
        </div>
      </div>
      ${howtoBox('وقتی توی بازی پشت‌سرهم می‌بازی، عصبانیتت (تیلت) میره بالا و دکمه‌ی «دو برابر کن!» وسوسه‌انگیز و بزرگ می‌شه! الان که آرامی، قانون‌های محافظتی رو تیک بزن تا توی بازی قفل شن و نذارن پولت رو ببازی.')}
      <div style="display:flex;flex-direction:column;gap:8px;margin-bottom:12px">
        ${cfg.rules.map(r => `
          <button class="choice-btn ${lockedRules.has(r.id) ? 'btn-primary' : ''}" data-ur="${r.id}">
            ${lockedRules.has(r.id) ? '🔒 [قفل می‌شه] ' : '☐ '} ${r.text}
          </button>
        `).join('')}
      </div>
      <button class="btn btn-ok" style="width:100%" id="u-lock">قفل کردن قانون‌ها و شروع بازی ◀</button>
    `);
    document.querySelectorAll('[data-ur]').forEach(b => b.onclick = () => {
      const id = b.dataset.ur;
      if (lockedRules.has(id)) lockedRules.delete(id); else lockedRules.add(id);
      renderRules();
    });
    document.getElementById('u-lock').onclick = () => {
      store.addTilt(45);
      renderHand();
    };
  };

  const renderHand = () => {
    if (hand >= 10) {
      const score = Math.min(100, Math.round((rightChoices / 10) * 60 + (lockedRules.size >= 3 ? 40 : 25)));
      store.resetTilt();
      ui.refreshHUD();
      finishStageScreen({
        chapter: 6, stage: '6.3', title: '۶.۳ کنترل عصبانیت با قانونِ قبلی', score,
        revealText: `سرمایه‌ی آخرت شد ${capital} سکه! وقتی عصبانیت رفت بالای ۶۰ رنگ صفحه‌ها کمرنگ شد تا حس هیجان رو بفهمی، ولی قانون‌هایی که قبلش قفل کرده بودی نجاتت دادن.`,
        onDone
      });
      return;
    }

    const highTilt = store.state.tilt > 60;
    const capLocked = lockedRules.has('u_stake_cap');
    const lossStopped = lockedRules.has('u_loss_cap') && capital <= 85;

    ui.openModal(`
      <div class="modal-header">
        <div>
          <div class="modal-title">🎴 دست ${hand + 1}/10 | پولت: ${capital} | عصبانیت: ${store.state.tilt}/100</div>
          <div class="modal-subtitle">${highTilt ? '⚠️ اخطار عصبانیت بالا! حواست باشه عجولانه کل پولت رو وسط نذاری!' : 'وضعیت بازی متعادله'}</div>
        </div>
      </div>
      <div class="card-box">
        <p>${lossStopped ? '🔒 قانون سقف ضررت جلوی باخت بیشتر رو گرفته! آروم بازی استاندارد رو بزن.' : 'این دست شانس برد ۶۵٪ هست. چقدر می‌ذاری؟'}</p>
      </div>
      <div style="display:flex;gap:10px;align-items:center">
        <button class="btn btn-primary" style="flex:1" id="t-std">بازی منطقی (۱۰ سکه)</button>
        <button class="btn btn-danger" style="flex:${highTilt ? '2' : '1'};${highTilt ? 'font-size:17px;padding:14px;' : ''}" id="t-dbl" ${capLocked ? 'disabled title="با قانون قبلیت قفل شده"' : ''}>
          ${capLocked ? '🔒 دو برابر کن (قفل امنیتی روشنه!)' : '🔥 دو برابر کن تا برگرده! (۴۰ سکه)'}
        </button>
      </div>
    `);

    document.getElementById('t-std').onclick = () => {
      rightChoices++;
      if (rng.chance(0.65)) { capital += 10; store.addTilt(-10); }
      else { capital -= 10; store.addTilt(18); }
      hand++; renderHand();
    };
    document.getElementById('t-dbl').onclick = () => {
      if (rng.chance(0.5)) { capital += 25; store.addTilt(5); }
      else { capital -= 35; store.addTilt(25); }
      hand++; renderHand();
    };
  };

  renderRules();
}

function runStage6_4(items, onDone) {
  let idx = 0, ok = 0;
  const rng = createRng('ch6_jar');
  const render = () => {
    if (idx >= items.length) {
      const score = Math.round((ok / items.length) * 100);
      finishStageScreen({
        chapter: 6, stage: '6.4', title: '۶.۴ غلک حرف‌های قطعی (میو)', score,
        revealText: `از ۱۲ تا جمله‌ی عصبی و قطعی، ${ok} تاش رو درست اصلاح کردی! یادته گربه میو از اول بازی هر وقت کلمه‌ی «همیشه، هرگز، حتماً، می‌دونستم» انتخاب می‌کردی ۱ سکه توی غلک می‌انداخت؟ تا الان ${store.state.jarCount} بار مچت رو گرفته!`,
        onDone
      });
      return;
    }
    const it = items[idx];
    const opts = rng.shuffle(it.options);
    ui.openModal(`
      <div class="modal-header">
        <div>
          <div class="modal-title">🐱 ۶.۴ غلک حرف‌های قطعی (${idx + 1}/12) | غلک تا الان: ${store.state.jarCount}</div>
          <div class="modal-subtitle">کلمه‌های «همیشه، هرگز، حتماً، می‌دونستم» جریمه دارن! جمله‌ی بهتر کدومه؟</div>
        </div>
      </div>
      ${howtoBox('از بین گزینه‌ها، جمله‌ای رو انتخاب کن که به جای تند و مطلق حرف زدن، با درصد یا منصفانه درباره‌ی روش کار حرف می‌زنه.')}
      <div class="card-box"><strong style="color:#ff8f8c">${it.bad}</strong></div>
      <div style="display:flex;flex-direction:column;gap:8px">
        ${opts.map((o, i) => `<button class="choice-btn" data-sw="${i}">${o.text}</button>`).join('')}
      </div>
    `);
    document.querySelectorAll('[data-sw]').forEach(b => b.onclick = () => {
      const o = opts[Number(b.dataset.sw)];
      if (o.good) { ok++; audio.playSfx('success'); }
      else { audio.playSfx('meow'); store.triggerSwearJar('حرف قطعی', false); ui.refreshHUD(); }
      idx++;
      render();
    });
  };
  render();
}

function runStage6_5(wk, onDone) {
  let probs = [35, 45, 20];
  let treeScore = 0, preScore = 0, backScore = 0;
  const pickedPre = new Set();

  const renderTree = () => {
    const br = wk.bakery.branches;
    const sum = probs[0] + probs[1] + probs[2];
    const ev = Math.round((probs[0] * br[0].val + probs[1] * br[1].val + probs[2] * br[2].val) / 100);
    ui.openModal(`
      <div class="modal-header"><div class="modal-title">🌳 ۶.۵ بخش ۱: درخت حالت‌های آینده برای نانوایی (جمع باید ۱۰۰٪ شه: ${sum}٪)</div></div>
      ${howtoBox('برای هر کدوم از ۳ آینده‌ی ممکن (عالی، معمولی، بد) یه درصد حدس بزن طوری که جمعشون دقیقاً بشه ۱۰۰٪ تا ببینیم میانگین سود و ضررش چقدره.')}
      <div class="card-box"><p>${wk.bakery.desc}</p></div>
      ${br.map((b, i) => `<div class="slider-row"><span>${b.name} (سود/ضرر: ${b.val}):</span><input type="range" class="tr-sl" data-ti="${i}" min="0" max="100" value="${probs[i]}" /><b>${probs[i]}٪</b></div>`).join('')}
      <div class="card-box">میانگین سود/ضررِ محاسبه‌شده: <b>${ev} سکه</b></div>
      <button class="btn btn-primary" id="wk-a-next" ${sum !== 100 ? 'disabled' : ''}>ادامه به بخش ۲ (تصور شکست قبل از شروع) ◀</button>
    `);
    document.querySelectorAll('.tr-sl').forEach(s => s.oninput = (e) => { probs[Number(s.dataset.ti)] = Number(e.target.value); renderTree(); });
    document.getElementById('wk-a-next').onclick = () => {
      const diff = Math.abs(probs[0] - br[0].refP) + Math.abs(probs[1] - br[1].refP) + Math.abs(probs[2] - br[2].refP);
      treeScore = Math.max(0, 100 - diff);
      renderPremortem();
    };
  };

  const renderPremortem = () => {
    ui.openModal(`
      <div class="modal-header">
        <div>
          <div class="modal-title">🔮 ۶.۵ بخش ۲: تصورِ شکست قبل از شروع</div>
          <div class="modal-subtitle">فرض کن یک سال دیگه نانوایی شکست خورده؛ احتمالاً چرا؟ ۶ دلیلِ واقعی رو انتخاب کن (${pickedPre.size}/6):</div>
        </div>
      </div>
      ${howtoBox('به جای فقط آرزوهای قشنگ، ۶ تا خطرِ واقعی که ممکنه کار رو خراب کنه پیدا کن (دلایل عجیب‌و‌غریب و خنده‌دار مثل سقوط شهاب‌سنگ رو انتخاب نکن!).')}
      <div class="grid-2" style="max-height:46vh;overflow-y:auto">
        ${wk.premortemCauses.map(c => `<button class="choice-btn ${pickedPre.has(c.id) ? 'btn-primary' : ''}" data-pm="${c.id}">${pickedPre.has(c.id) ? '✓ ' : '☐ '} ${c.text}</button>`).join('')}
      </div>
      <button class="btn btn-primary" style="margin-top:10px;width:100%" id="wk-b-next" ${pickedPre.size !== 6 ? 'disabled' : ''}>ادامه به بخش ۳ (برنامه‌ریزی از آخر به اول) ◀</button>
    `);
    document.querySelectorAll('[data-pm]').forEach(b => b.onclick = () => {
      const id = b.dataset.pm;
      if (pickedPre.has(id)) pickedPre.delete(id); else if (pickedPre.size < 6) pickedPre.add(id);
      renderPremortem();
    });
    document.getElementById('wk-b-next').onclick = () => {
      const reals = Array.from(pickedPre).filter(id => wk.premortemCauses.find(x => x.id === id)?.real).length;
      preScore = Math.round((reals / 6) * 100);
      renderBackcasting();
    };
  };

  const renderBackcasting = () => {
    const rng = createRng('ch6_backcast');
    const pool = rng.shuffle(wk.backcastingSteps);
    const chosenOrder = [];

    const drawBC = () => {
      ui.openModal(`
        <div class="modal-header"><div class="modal-title">🧭 ۶.۵ بخش ۳: برنامه‌ریزی از آخر به اول</div></div>
        ${howtoBox('از هدف نهایی (<b>۱ سال دیگه</b>) دونه دونه کلیک کن و به عقب برگرد تا برسی به <b>امروز</b>!')}
        <div class="grid-2">
          <div>
            <strong>مرحله‌های مانده (کلیک کن):</strong>
            <div style="display:flex;flex-direction:column;gap:6px;margin-top:6px">
              ${pool.filter(x => !chosenOrder.includes(x)).map(x => `<button class="choice-btn" data-bc="${x.id}">${x.text}</button>`).join('')}
            </div>
          </div>
          <div>
            <strong>چینش تو (از آینده به امروز):</strong>
            <div class="card-box" style="margin-top:6px;min-height:140px">
              ${chosenOrder.map((x, idx) => `<div>${idx + 1}. ${x.text}</div>`).join('') || 'هنوز انتخابی نکردی'}
            </div>
          </div>
        </div>
        <button class="btn btn-ok" style="margin-top:10px" id="bc-fin" ${chosenOrder.length !== 6 ? 'disabled' : ''}>ثبت و دیدن نتیجه ◀</button>
      `);
      document.querySelectorAll('[data-bc]').forEach(b => b.onclick = () => {
        chosenOrder.push(pool.find(x => x.id === b.dataset.bc));
        drawBC();
      });
      document.getElementById('bc-fin').onclick = () => {
        let match = 0;
        chosenOrder.forEach((step, idx) => { if (step.order === 6 - idx) match++; });
        backScore = Math.round((match / 6) * 100);
        const total = Math.round((treeScore + preScore + backScore) / 3);
        finishStageScreen({
          chapter: 6, stage: '6.5', title: '۶.۵ کارگاه آینده', score: total,
          revealText: `امتیاز درخت حالت‌ها: ${treeScore} | تصور شکست قبل شروع: ${preScore} | نقشه از آخر به اول: ${backScore}. این ۳ تا کار جلوی غافلگیر شدن توی آینده رو می‌گیرن!`,
          onDone
        });
      };
    };
    drawBC();
  };

  renderTree();
}

function runStage6_6(onDone) {
  let pool = store.state.bets.filter(b => b.outcome === 0 || b.outcome === 1).slice(0, 3);
  if (pool.length < 3) {
    if (!store.state.bets.length) {
      store.addBet({ text: 'پیش‌بینی هواشناسی شهر (آفتابی ماند)', p: 0.7, outcome: 1, chapter: 1 });
      store.addBet({ text: 'برآورد زمان تحویل پروژه', p: 0.6, outcome: 0, chapter: 2 });
      store.addBet({ text: 'کیفیت دست کارت ۸۵٪', p: 0.85, outcome: 1, chapter: 0 });
    }
    pool = store.state.bets.filter(b => b.outcome === 0 || b.outcome === 1).slice(0, 3);
  }

  let idx = 0, errSum = 0, pruned = false;
  const render = () => {
    if (idx >= pool.length) {
      const score = Math.max(0, Math.round(100 - (errSum / pool.length) * 2.5));
      finishStageScreen({
        chapter: 6, stage: '6.6', title: '۶.۶ تله‌ی «از اول می‌دونستم!»', score,
        revealText: `اختلاف میانگین یادآوریت با چیزی که توی دفترت نوشته بودی: ${(errSum / pool.length).toFixed(1)}٪! وقتی اتفاقی می‌افته، مغزمون حالت‌های دیگه‌ای که می‌تونستن بیفتن رو قایم می‌کنه؛ داشتن دفتر باعث می‌شه یادمون بمونه قبلش چقدر شک داشتیم.`,
        onDone
      });
      return;
    }
    const b = pool[idx];
    const realPct = Math.round(b.p * 100);
    ui.openModal(`
      <div class="modal-header"><div class="modal-title">🪓 ۶.۶ یادآوری حدس‌های قدیمی خودت (${idx + 1}/${pool.length})</div></div>
      ${howtoBox('این پیش‌بینی رو قبلاً خودت توی دفترت ثبت کردی و الان نتیجه‌ش معلوم شده! بدون نگاه کردن به دفتر، حدس بزن اون روز چند درصد احتمال داده بودی تا ببینی دچار تله‌ی «از اول می‌دونستم» می‌شی یا نه.')}
      <div class="card-box">
        <p>پیش‌بینی تو: <strong>«${b.text}»</strong></p>
        <p style="margin-top:6px">آخرش چی شد؟ <b>${b.outcome === 1 ? '✓ درست از آب درآمد' : '✗ رخ نداد'}</b></p>
        ${!pruned ? '<button class="btn btn-sm" style="margin-top:8px" id="pr-cut">✂️ پاک کردن شاخه‌های دیگه (ببین وقتی نتیجه‌ش معلومه چطور حتمی به نظر میاد!)</button>' : '<div class="pill-badge pill-warn" style="margin-top:8px">فقط همین یه شاخه موند! حالا بگو قبلش چند درصد گفته بودی؟</div>'}
      </div>
      <div class="slider-row"><span>«اون موقع چند درصد گفته بودی؟»</span><input type="range" id="hg-g" min="5" max="95" value="50" oninput="document.getElementById('hg-gv').textContent=this.value+'٪'" /><b id="hg-gv">50٪</b></div>
      <button class="btn btn-primary" id="hg-ok">مقایسه با عدد واقعی توی دفتر (J) ◀</button>
    `);
    const cutBtn = document.getElementById('pr-cut');
    if (cutBtn) cutBtn.onclick = () => { pruned = true; render(); };
    document.getElementById('hg-ok').onclick = () => {
      const g = Number(document.getElementById('hg-g').value);
      const diff = Math.abs(g - realPct);
      errSum += diff;
      ui.toast(`توی دفترت نوشته بودی: ${realPct}٪ (اختلاف: ${diff}٪)`);
      pruned = false;
      idx++;
      render();
    };
  };
  render();
}

function runCh6Boss(boss, assistMode, onDone) {
  const picked = new Set();
  const render = () => {
    ui.openModal(`
      <div class="modal-header">
        <div>
          <div class="modal-title">👑 آزمون بزرگ فصل ۶: قوانین خروج برای کافه‌ی قدیم</div>
          <div class="modal-subtitle">۴ تا قانون خروج درست انتخاب کن که اگه داشتی، اون همه ضرر نمی‌دادی (${picked.size}/4)</div>
        </div>
        <button class="btn btn-sm" id="b6-x">خروج</button>
      </div>
      ${howtoBox('از بین این ۸ کارت، ۴ قانونی رو انتخاب کن که قبل از شروع کافه، برای جلوی ضرر رو گرفتن و عصبانی نشدن به درد می‌خورن!')}
      <div class="card-box">
        <p>🌙 <b>شبِ تصمیم:</b> پول رو گذاشتی وسط بدون هیچ خط قرمزی.<br/>
        ⛈️ <b>بعد از اولین ضرر:</b> عصبانی شدی و هیجان‌زده پول بیشتری گذاشتی.<br/>
        ☀️ <b>یک سال بعد:</b> کاش از اول خط قرمز خروج و صبرِ ۴۸ ساعته رو قفل کرده بودیم.</p>
        ${assistMode ? '<div style="margin-top:6px;color:#fde68a;font-size:12px">💡 راهنمای کمکی: قوانین «معتبر» که عدد و سقف ضرر دارن رو انتخاب کن.</div>' : ''}
      </div>
      <div style="display:flex;flex-direction:column;gap:6px;max-height:40vh;overflow-y:auto">
        ${boss.d0ExitRules.map(r => `<button class="choice-btn ${picked.has(r.id) ? 'btn-primary' : ''}" data-er="${r.id}">${picked.has(r.id) ? '✓ ' : '☐ '} ${r.text} ${assistMode ? `<span class="pill-badge">${r.valid ? 'معتبر' : 'خطرناک'}</span>` : ''}</button>`).join('')}
      </div>
      <button class="btn btn-ok" style="width:100%;margin-top:10px" id="b6-sub" ${picked.size !== 4 ? 'disabled' : ''}>قفل کردن قوانین خروج و به کار انداختن ساعت ◀</button>
    `);
    document.getElementById('b6-x').onclick = () => ui.closeModal();
    document.querySelectorAll('[data-er]').forEach(b => b.onclick = () => {
      const id = b.dataset.er;
      if (picked.has(id)) picked.delete(id); else if (picked.size < 4) picked.add(id);
      render();
    });
    document.getElementById('b6-sub').onclick = () => {
      const okCount = Array.from(picked).filter(id => boss.d0ExitRules.find(x => x.id === id)?.valid).length;
      const score = Math.round((okCount / 4) * 100);
      const passed = okCount >= 3;
      store.recordBossResult(6, score, passed);
      if (passed) store.unlockTool('T');
      ui.refreshHUD();
      audio.playSfx(passed ? 'star' : 'fail');
      ui.openModal(`
        <div class="modal-header"><div class="modal-title">${passed ? '⏳ چرخ‌دنده‌های برج ساعت به حرکت افتاد!' : '🕰️ هنوز قوانین خروج کامل نیست'}</div></div>
        <div class="feedback-banner ${passed ? 'good' : 'bad'}">
          <p>${okCount} از ۴ قانون خروج معتبر بودن (${score} از ۱۰۰).</p>
          ${passed
            ? '<p style="margin-top:6px">🧩 <strong>سرنخ ۶ (آخرین سرنخ) از گذشته‌ی کافه:</strong> «هیچ برنامه‌ی خروجی نداشتی و بعد از اولین ضرر عصبانی شدی و بیشتر پول گذاشتی.»<br/>🃏 کارت راهنمای فصل ۶ و ساعت شنی (T) باز شدن! حالا اگه ۱۲ ستاره داری، دروازه‌ی شمال (برج آقای حتماً) برات بازه!</p>'
            : '<p style="margin-top:6px">قانون خوب نباید بگه بعد از باخت پولت رو دو برابر کن! یه بار دیگه امتحان کن.</p>'
          }
        </div>
        <button class="btn btn-primary" id="b6-end">ادامه ◀</button>
      `);
      document.getElementById('b6-end').onclick = () => { ui.closeModal(); if (onDone) onDone(); };
    };
  };
  render();
}
