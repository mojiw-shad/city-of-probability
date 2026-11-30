// Chapter 6 v2: 6.1 Midnight Fridge, 6.2 2AM Shopping 10-10-10, 6.3 Stock Market Zoom, 6.4 Ranked Tilt & Ulysses, 6.5 Football Swear Jar, 6.6 Mountain Premortem/Backcast, 6.7 League Dendrology, Boss Clockmaker
import { store } from '../store.js';
import { createRng } from '../rng.js';
import { audio } from '../audio.js';
import { ui } from '../ui.js';
import {
  showConceptCard,
  openGameShell,
  finishV2Stage,
  attachSwipeHandlers,
  vibrateFeedback,
  checkAssistOffer
} from './common.js';

export function launchCh6Stage(stage, onDone) {
  if (stage === '6.1') showConceptCard('6.1', () => runStage6_1(onDone));
  else if (stage === '6.2') showConceptCard('6.2', () => runStage6_2(onDone));
  else if (stage === '6.3') showConceptCard('6.3', () => runStage6_3(onDone));
  else if (stage === '6.4') showConceptCard('6.4', () => runStage6_4(onDone));
  else if (stage === '6.5') showConceptCard('6.5', () => runStage6_5(onDone));
  else if (stage === '6.6') showConceptCard('6.6', () => runStage6_6(onDone));
  else if (stage === '6.7') showConceptCard('6.7', () => runStage6_7(onDone));
  else if (stage === 'boss') checkAssistOffer(6, (assist) => showConceptCard('boss6', () => runCh6Boss(assist, onDone)));
}

// 6.1 Midnight Fridge (Night Jerry vs Tomorrow Self): 5 nights, 3 prep actions + 1 if-then note (+2 sat) (Sec 16.1)
function runStage6_1(onDone) {
  const nights = window.GAME_DATA.ch6.midnight_nights || [];
  let idx = 0;
  const mornings = [];

  const renderNight = () => {
    if (idx >= nights.length) {
      const avg = mornings.reduce((s, m) => s + m.sat, 0) / mornings.length;
      const score = Math.min(100, Math.round(avg * 10));
      const revealHtml = `
        <div class="card-box" style="margin:0">
          <div style="font-size:12.5px;font-weight:700;margin-bottom:4px">☀️ رضایت ۵ صبحِ تو:</div>
          ${mornings.map((m, i) => `<div style="font-size:12px">صبح ${i + 1}: <b>${m.sat}/۱۰</b> — ${m.note}</div>`).join('')}
        </div>
      `;
      finishV2Stage({
        chapter: 6,
        stage: '6.1',
        cardId: '6.1',
        title: 'یخچال نیمه‌شب',
        score,
        axis: 'HBI',
        reflectionText: `میانگین حالِ خوبِ صبح‌هات توی ۵ روز شد ${avg.toFixed(1)} از ۱۰ — هر وقت شب هوای خودت رو داشتی، صبحش راحت‌تر بود.`,
        revealHtml,
        onReplay: () => runStage6_1(onDone),
        onNext: () => showConceptCard('6.2', () => runStage6_2(onDone)),
        onDone
      });
      return;
    }

    const n = nights[idx];
    const picked = new Set();
    let ifThenAdded = false;

    const draw = () => {
      openGameShell({
        cardId: '6.1',
        taskText: 'بین گزینه‌های امشب ۳ تا رو برای «فردا صبح» آماده کن',
        briefText: 'امشب خسته‌ای، ولی یه کار کوچیکِ الان و یه یادداشتِ «اگه وسوسه شدم...» فردا صبحِ تو رو نجات می‌ده.',
        step: idx + 1,
        totalSteps: nights.length,
        domain: 'clock',
        bodyHtml: `
          <div class="grid-2">
            <div class="card-box" style="margin:0;text-align:center;border-color:#64748b">
              <div style="font-size:26px">🌙</div>
              <strong>شبِ تو (۱۱ شب)</strong>
              <div style="font-size:11.5px;color:#cbd5e1">${n.title}</div>
            </div>
            <div class="card-box" style="margin:0;text-align:center;border-color:#ffd166">
              <div style="font-size:26px">☀️</div>
              <strong>صبحِ تو (فردا)</strong>
              <div style="font-size:11.5px;color:#fde68a">کارهای آماده: ${picked.size}/۳</div>
            </div>
          </div>
          <div class="grid-2">
            ${n.items.map(it => {
              const on = picked.has(it.id);
              return `
                <button type="button" class="btn btn-sm ${on ? 'btn-primary' : ''}" data-mn="${it.id}">
                  ${on ? '✓ ' : ''}${it.text}
                </button>
              `;
            }).join('')}
          </div>
          <button type="button" class="btn btn-sm ${ifThenAdded ? 'btn-ok' : ''}" id="mn-ifthen">
            ${ifThenAdded ? '✓ یادداشت «اگر... آنگاه...» گذاشته شد (+۲ رضایت صبح)' : '+ گذاشتن یادداشت «اگر وسوسه شدم، آنگاه...»'}
          </button>
        `,
        footerHtml: `<button class="btn game-primary-btn" id="mn-sleep" ${picked.size >= 1 ? '' : 'disabled'}>برو به صبح فردا ☀️</button>`
      });

      document.querySelectorAll('[data-mn]').forEach(b => b.onclick = () => {
        const id = b.dataset.mn;
        if (picked.has(id)) picked.delete(id);
        else if (picked.size < 3) picked.add(id);
        audio.playSfx('click');
        draw();
      });
      document.getElementById('mn-ifthen').onclick = () => {
        ifThenAdded = !ifThenAdded;
        audio.playSfx('click');
        draw();
      };
      document.getElementById('mn-sleep').onclick = () => {
        const chosenItems = n.items.filter(it => picked.has(it.id));
        const rawSat = chosenItems.reduce((s, it) => s + it.sat, 0) + (ifThenAdded ? 2 : 0);
        const sat = Math.min(10, Math.max(0, rawSat));
        const firstNote = chosenItems[0]?.note || 'صبح بدون آمادگی شروع شد.';
        mornings.push({ sat, note: firstNote });
        vibrateFeedback(sat >= 7);
        audio.playSfx(sat >= 7 ? 'success' : 'click');
        idx++;
        renderNight();
      };
    };
    draw();
  };
  renderNight();
}

// 6.2 2AM Shopping (10-10-10): 4 carts, tap 3 digital clocks (10m/10mo/10yr) before swiping buy/skip (+10% bonus) (Sec 16.2)
function runStage6_2(onDone) {
  const carts = window.GAME_DATA.ch6.shopping_carts || [];
  let idx = 0;
  let right = 0;
  let allClocksBonusCount = 0;

  const renderCart = () => {
    if (idx >= carts.length) {
      const base = (right / carts.length) * 90;
      const bonus = (allClocksBonusCount / carts.length) * 10;
      const score = Math.round(base + bonus);
      finishV2Stage({
        chapter: 6,
        stage: '6.2',
        cardId: '6.2',
        title: 'خرید ساعت ۲ شب (قانون ۱۰-۱۰-۱۰)',
        score,
        axis: 'HBI',
        reflectionText: `از ۴ سبد خرید، ${right} تصمیم درست گرفتی و ${allClocksBonusCount} بار قبل از خرید هر ۳ تا بازه‌ی زمانی رو چک کردی.`,
        onReplay: () => runStage6_2(onDone),
        onNext: () => showConceptCard('6.3', () => runStage6_3(onDone)),
        onDone
      });
      return;
    }

    const c = carts[idx];
    const opened = new Set();

    const draw = () => {
      openGameShell({
        cardId: '6.2',
        taskText: '۳ تا ساعت رو لمس کن و بعد تصمیم بگیر بخری یا نه',
        briefText: 'قبل از خریدِ هیجانی، ببین ۱۰ دقیقه، ۱۰ ماه و ۱۰ سال دیگه چه حسی نسبت به این خرید داری.',
        step: idx + 1,
        totalSteps: carts.length,
        domain: 'market',
        gestureType: 'swipe',
        gestureHint: 'روی هر ۳ ساعت بزن، سپس کارت را راست (بخر) یا چپ (نخر) بکش',
        bodyHtml: `
          <div class="swipe-card" id="sc-card">
            <strong style="display:block;font-size:15.5px;color:var(--accent-strong);text-align:center;margin-bottom:10px">${c.name}</strong>
            <div class="grid-3">
              <button type="button" class="btn btn-sm ck-btn ${opened.has('m10') ? 'btn-primary' : ''}" data-k="m10">⏱️ ۱۰ دقیقه<br/><span style="font-size:11px">${opened.has('m10') ? c.m10 : 'لمس کن'}</span></button>
              <button type="button" class="btn btn-sm ck-btn ${opened.has('mo10') ? 'btn-primary' : ''}" data-k="mo10">🗓️ ۱۰ ماه<br/><span style="font-size:11px">${opened.has('mo10') ? c.mo10 : 'لمس کن'}</span></button>
              <button type="button" class="btn btn-sm ck-btn ${opened.has('y10') ? 'btn-primary' : ''}" data-k="y10">🕰️ ۱۰ سال<br/><span style="font-size:11px">${opened.has('y10') ? c.y10 : 'لمس کن'}</span></button>
            </div>
          </div>
        `,
        footerHtml: `
          <button class="btn game-primary-btn" style="flex:1;background:#38c172" id="sc-buy">👉 بخر</button>
          <button class="btn" style="flex:1;min-height:50px;border-color:#ef5753" id="sc-skip">👈 نخر</button>
        `
      });

      document.querySelectorAll('.ck-btn').forEach(b => b.onclick = () => {
        opened.add(b.dataset.k);
        audio.playSfx('click');
        draw();
      });

      let locked = false;
      const pick = (action) => {
        if (locked) return;
        locked = true;
        const ok = action === c.best_action;
        if (ok) right++;
        if (opened.size === 3) allClocksBonusCount++;
        vibrateFeedback(ok);
        audio.playSfx(ok ? 'success' : 'fail');
        idx++;
        renderCart();
      };

      attachSwipeHandlers(document.getElementById('sc-card'), {
        onRight: () => pick('buy'),
        onLeft: () => pick('skip')
      });
      document.getElementById('sc-buy').onclick = () => pick('buy');
      document.getElementById('sc-skip').onclick = () => pick('skip');
    };
    draw();
  };
  renderCart();
}

// 6.3 Stock Market Temporal Zoom: 100-week seeded path, Daily/Weekly/Quarterly freq, HR > 70 panic auto-sell (Sec 16.3)
function runStage6_3(onDone) {
  const rng = createRng('stock_100_weeks', 63001);
  // Realistic volatile upward drift path over 100 checks (value starts 100)
  const path = [100];
  for (let i = 1; i <= 100; i++) {
    const chg = rng.int(-7, 9);
    path.push(Math.max(40, path[i - 1] + chg));
  }
  const bestEnd = path[100];

  let week = 0;
  let freq = 'daily'; // daily (+1w), weekly (+4w), quarterly (+12w)
  let hr = 38;
  let panicEvents = 0;
  let userPortfolio = 100;

  const simFreqPanics = (stepW) => {
    let h = 38, p = 0;
    for (let w = stepW; w <= 100; w += stepW) {
      const delta = path[w] - path[w - stepW];
      h = Math.max(30, Math.min(100, delta < 0 ? h + 16 : h - 6));
      if (h > 70) { p++; h = 45; }
    }
    return p;
  };

  const render = () => {
    if (week >= 100) {
      const ratio = Math.max(0, Math.min(1, userPortfolio / Math.max(1, bestEnd)));
      const score = Math.max(0, Math.round(ratio * 100 - 10 * panicEvents));
      const dPanics = simFreqPanics(1);
      const wPanics = simFreqPanics(4);
      const qPanics = simFreqPanics(12);

      const revealHtml = `
        <div class="card-box" style="margin:0;font-size:12.5px">
          <div>📊 مقایسه‌ی همان نمودار در ۳ زمان‌بندی:</div>
          <div>• روزانه: <b>${dPanics}</b> وحشت | هفتگی: <b>${wPanics}</b> وحشت | فصلی: <b>${qPanics}</b> وحشت</div>
        </div>
      `;
      finishV2Stage({
        chapter: 6,
        stage: '6.3',
        cardId: '6.3',
        title: 'بازار سهام (دید بلندمدت)',
        score,
        axis: 'HBI',
        reflectionText: `توی این ۱۰۰ هفته، ${panicEvents} بار ضربان قلبت از افت‌های کوتاه‌مدت بالا رفت و با ترس فروختی (پول آخر: ${Math.round(userPortfolio)}).`,
        revealHtml,
        onReplay: () => runStage6_3(onDone),
        onNext: () => showConceptCard('6.4', () => runStage6_4(onDone)),
        onDone
      });
      return;
    }

    const slice = path.slice(0, week + 1);
    const minV = Math.min(...path);
    const maxV = Math.max(...path);
    const pts = slice.map((v, i) => {
      const x = (i / 100) * 280;
      const y = 76 - ((v - minV) / Math.max(1, maxV - minV)) * 64;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    }).join(' ');

    openGameShell({
      cardId: '6.3',
      taskText: `هفته‌ی ${week} از ۱۰۰: هر چند وقت یه بار بازار رو چک می‌کنی؟`,
      briefText: 'هرچی تندتندتر نگاه کنی، نوسانای ریز اعصابت رو به هم می‌ریزه و به ضرر می‌فروشی؛ زوم رو باز کن!',
      step: Math.min(10, Math.floor(week / 10) + 1),
      totalSteps: 10,
      domain: 'market',
      meowMood: `ضربان قلب: ${hr}`,
      bodyHtml: `
        <div class="card-box" style="margin:0;background:#070d1c">
          <div style="display:flex;justify-content:space-between;font-size:12.5px;margin-bottom:6px">
            <span>💹 ارزش سبد: <b style="color:#38bdf8">${Math.round(userPortfolio)}</b></span>
            <span style="color:${hr > 60 ? '#ef5753' : '#38c172'}">💓 ضربان: <b>${hr}</b> (مرز وحشت: ۷۰)</span>
          </div>
          <svg width="280" height="84" viewBox="0 0 280 84" style="width:100%;height:auto;background:#091326;border-radius:8px">
            <polyline fill="none" stroke="#38bdf8" stroke-width="2.5" points="${pts}" />
          </svg>
        </div>
        <div class="grid-3">
          <button type="button" class="btn btn-sm zm-f ${freq === 'daily' ? 'btn-primary' : ''}" data-f="daily">روزانه (+۱ ه)</button>
          <button type="button" class="btn btn-sm zm-f ${freq === 'weekly' ? 'btn-primary' : ''}" data-f="weekly">هفتگی (+۴ ه)</button>
          <button type="button" class="btn btn-sm zm-f ${freq === 'quarterly' ? 'btn-primary' : ''}" data-f="quarterly">فصلی (+۱۲ ه)</button>
        </div>
      `,
      footerHtml: `<button class="btn game-primary-btn" id="zm-chk">📈 چک کردن بازار ◀</button>`
    });

    document.querySelectorAll('.zm-f').forEach(b => b.onclick = () => { freq = b.dataset.f; audio.playSfx('click'); render(); });
    document.getElementById('zm-chk').onclick = () => {
      const step = freq === 'daily' ? 1 : (freq === 'weekly' ? 4 : 12);
      const nextW = Math.min(100, week + step);
      const delta = path[nextW] - path[week];
      week = nextW;
      userPortfolio = Math.max(30, userPortfolio + delta);
      // Losses hurt ~2x gains
      hr = Math.max(30, Math.min(100, delta < 0 ? hr + 16 : hr - 6));
      if (hr > 70) {
        panicEvents++;
        userPortfolio *= 0.92;
        hr = 46;
        vibrateFeedback(false);
        audio.playSfx('fail');
        ui.toast('😱 ضربان از ۷۰ گذشت! فروش وحشت انجام شد (−۸٪ ضرر).');
      } else {
        audio.playSfx('click');
      }
      render();
    };
  };
  render();
}

// 6.4 Ranked Online Game (Tilt & Ulysses Contract): Pick 3 of 6 rules before 20 hands (Sec 16.4)
function runStage6_4(onDone) {
  const rules = [
    { id: 'r_cap', text: 'قانون سقف باخت: اگر ۵۰ سکه کم شد، استاپ خودکار', valid: true },
    { id: 'r_wait', text: 'قانون مکث ۱۰ ثانیه بعد از دو باخت پشت‌سرهم', valid: true },
    { id: 'r_group', text: 'قبل از دو برابر کردن شرط، تایید گروه دوستان بگیر', valid: true },
    { id: 'r_stop3', text: 'قانون خاموش بعد از سه باخت پیاپی', valid: true },
    { id: 'l_one', text: 'اگر عصبانی شدم، فقط یک دست دیگر می‌زنم (راه فرار)', valid: false },
    { id: 'l_mood', text: 'فقط وقتی حالم خوب است به قانون عمل کنم (راه فرار)', valid: false }
  ];
  const chosenRules = new Set();
  let phase = 'rules'; // rules -> play
  const rng = createRng('ranked_ulysses', 64002);
  let hand = 1;
  let capital = 100;
  let noRuleCapital = 100;
  let tilt = 0;
  let lossStreak = 0;
  let posEvPicks = 0;
  let cooldownUntil = 0;

  const hands = Array.from({ length: 20 }, () => {
    const num = rng.int(2, 10);
    const pHigher = (11 - num) / 10;
    const win = rng.chance(pHigher);
    return { num, pHigher, win };
  });

  const render = () => {
    if (phase === 'rules') {
      openGameShell({
        cardId: '6.4',
        taskText: `قبل از شروع بازی و عصبانیت، ۳ تا قانون برای خودت قفل کن (${chosenRules.size}/۳)`,
        briefText: 'قراردادِ قبل از هیجان یعنی با کله‌ی آروم برای خودت ترمز بذاری تا وسط باخت کنترل از دستت درنره.',
        step: 1,
        totalSteps: 21,
        domain: 'market',
        bodyHtml: `
          <div style="display:flex;flex-direction:column;gap:6px">
            ${rules.map(r => {
              const on = chosenRules.has(r.id);
              return `
                <button type="button" class="btn btn-sm ${on ? 'btn-primary' : ''}" data-ur="${r.id}" style="text-align:right;justify-content:flex-start">
                  ${on ? '🔒 ' : '+ '}${r.text}
                </button>
              `;
            }).join('')}
          </div>
        `,
        footerHtml: `<button class="btn game-primary-btn" id="ur-lock" ${chosenRules.size === 3 ? '' : 'disabled'}>قفل کردن قرارداد و شروع ۲۰ دست ◀</button>`
      });
      document.querySelectorAll('[data-ur]').forEach(b => b.onclick = () => {
        const id = b.dataset.ur;
        if (chosenRules.has(id)) chosenRules.delete(id);
        else if (chosenRules.size < 3) chosenRules.add(id);
        audio.playSfx('click');
        render();
      });
      document.getElementById('ur-lock').onclick = () => { phase = 'play'; render(); };
      return;
    }

    if (hand > 20 || (chosenRules.has('r_cap') && capital <= 50) || (chosenRules.has('r_stop3') && lossStreak >= 3)) {
      const evPct = (posEvPicks / Math.max(1, hand - 1)) * 100;
      const capScore = Math.min(100, Math.max(0, Math.round((capital / Math.max(40, noRuleCapital)) * 80)));
      const validLocked = [...chosenRules].filter(id => rules.find(r => r.id === id)?.valid).length;
      const score = Math.round(0.5 * evPct + 0.5 * capScore);

      finishV2Stage({
        chapter: 6,
        stage: '6.4',
        cardId: '6.4',
        title: 'بازی آنلاین و کنترل هیجان',
        score,
        axis: 'HBI',
        reflectionText: `${validLocked} قانون واقعی و محکم برای خودت قفل کردی؛ سرمایه‌ات آخر بازی ${Math.round(capital)} سکه موند (اگه بی‌قانون بازی می‌کردی می‌شد ${Math.round(noRuleCapital)} سکه).`,
        onReplay: () => runStage6_4(onDone),
        onNext: () => showConceptCard('6.5', () => runStage6_5(onDone)),
        onDone
      });
      return;
    }

    const h = hands[hand - 1];
    const hiEvGood = h.pHigher >= 0.5;
    const isCooling = Date.now() < cooldownUntil;
    const secWait = Math.max(0, Math.ceil((cooldownUntil - Date.now()) / 1000));
    const desatStyle = tilt > 60 ? 'filter:saturate(0.35);' : '';

    openGameShell({
      cardId: '6.4',
      taskText: `دست ${hand} از ۲۰: به نظرت عدد بعدی از ${h.num} بالاتره یا پایین‌تر؟`,
      briefText: 'اگه پشت‌سرهم باختی و عصبانی شدی (تیلت رفت بالا)، گول هیجانِ «دو برابر کن» رو نخور!',
      step: hand + 1,
      totalSteps: 21,
      domain: 'market',
      meowMood: `تیلت: ${tilt}%`,
      bodyHtml: `
        <div class="concept-card-view" style="${desatStyle}">
          <div style="display:flex;justify-content:space-between;font-size:13px">
            <span>🪙 سرمایه: <b>${Math.round(capital)}</b></span>
            <span style="color:${tilt > 60 ? '#ef5753' : '#fde68a'}">💢 تیلت: <b>${tilt}٪</b></span>
          </div>
          <div style="font-size:44px;font-weight:800;color:var(--accent-strong);margin:6px 0">${h.num}</div>
          <div style="font-size:13px;color:#7de2d8">احتمال «بالاتر»: ${Math.round(h.pHigher * 100)}٪</div>
          ${isCooling ? `<div class="feedback-banner info" style="margin:0">⏳ قرارداد مکث فعال است! صبر اجباری: ${secWait} ثانیه</div>` : ''}
        </div>
      `,
      footerHtml: `
        <button class="btn game-primary-btn" style="flex:1" id="rk-hi" ${isCooling ? 'disabled' : ''}>⬆️ بالاتر</button>
        <button class="btn" style="flex:1;min-height:50px" id="rk-lo" ${isCooling ? 'disabled' : ''}>⬇️ پایین‌تر</button>
        <button class="btn btn-danger" style="flex:${tilt > 60 ? '2' : '1'};min-height:50px" id="rk-dbl" ${isCooling ? 'disabled' : ''}>🔥 دو برابر کن</button>
      `
    });

    if (isCooling) {
      setTimeout(() => { if (ui.activeModalType === 'game') render(); }, 1000);
    }

    const playHand = (pickHigh, isDouble = false) => {
      if (Date.now() < cooldownUntil) return;
      if (isDouble && chosenRules.has('r_group')) {
        ui.toast('🔒 قانون گروه دوستان جلوی «دو برابر کردن» هیجانی را گرفت!');
        return;
      }
      const pickedPosEv = (pickHigh && hiEvGood) || (!pickHigh && !hiEvGood);
      if (pickedPosEv) posEvPicks++;

      const won = pickHigh ? h.win : !h.win;
      const stake = isDouble ? 24 : 12;
      if (won) {
        capital += stake;
        lossStreak = 0;
        tilt = Math.max(0, tilt - 5);
      } else {
        capital -= stake;
        lossStreak++;
        tilt = Math.min(100, tilt + 15);
        if (chosenRules.has('r_wait') && lossStreak >= 2) {
          cooldownUntil = Date.now() + 10000;
          tilt = Math.max(0, tilt - 15);
        }
      }
      noRuleCapital += (h.win ? 12 : -20); // Simulated tilted baseline loses faster
      vibrateFeedback(won);
      audio.playSfx(won ? 'coin' : 'fail');
      hand++;
      render();
    };

    document.getElementById('rk-hi').onclick = () => playHand(true, false);
    document.getElementById('rk-lo').onclick = () => playHand(false, false);
    document.getElementById('rk-dbl').onclick = () => playHand(true, true);
  };
  render();
}

// 6.5 Football Commentator (Decision Swear Jar): 12 lines, spot risky word & calibrate (Sec 16.5)
function runStage6_5(onDone) {
  const lines = window.GAME_DATA.ch6.reframe_lines || [];
  let idx = 0;
  let right = 0;
  let swearsCaught = 0;

  const renderLine = () => {
    if (idx >= lines.length) {
      const score = Math.round((right / lines.length) * 100);
      finishV2Stage({
        chapter: 6,
        stage: '6.5',
        cardId: '6.5',
        title: 'گزارشگر فوتبال (غلک کلمات قطعی)',
        score,
        axis: 'CAL',
        reflectionText: `از ۱۲ تا جمله‌ی قطعیِ گزارشگر، ${right} تا رو درست به زبان درصدی و منصفانه برگردوندی.`,
        onReplay: () => runStage6_5(onDone),
        onNext: () => showConceptCard('6.6', () => runStage6_6(onDone)),
        onDone
      });
      return;
    }

    const r = lines[idx];
    const highlighted = r.line.replace(r.risky, `<mark style="background:#ef5753;color:#fff;padding:1px 5px;border-radius:4px">${r.risky}</mark>`);
    openGameShell({
      cardId: '6.5',
      taskText: 'به جای کلمه‌ی قرمزِ زیادی قطعی، یه درصد منصفانه بذار',
      briefText: 'کلمه‌هایی مثل «صددرصد» و «عمراً» مغز رو تنبل می‌کنن؛ جاشون درصد بذار!',
      step: idx + 1,
      totalSteps: lines.length,
      domain: 'football',
      meowMood: `غلک: ${store.state.jarCount} سکه`,
      bodyHtml: `
        <div class="concept-card-view">
          <div style="font-size:30px">🎙️🐱</div>
          <p style="font-size:16px;font-weight:700;line-height:1.7">${highlighted}</p>
        </div>
        <div style="display:flex;flex-direction:column;gap:8px">
          ${r.options.map((op, oi) => `<button type="button" class="choice-btn rf-op" data-oi="${oi}">${op}</button>`).join('')}
        </div>
      `
    });

    document.querySelectorAll('.rf-op').forEach(b => b.onclick = () => {
      const oi = Number(b.dataset.oi);
      const ok = oi === r.correct;
      if (ok) right++;
      else {
        swearsCaught++;
        store.triggerSwearJar(r.risky, false);
        ui.refreshHUD();
      }
      vibrateFeedback(ok);
      audio.playSfx(ok ? 'success' : 'meow');
      idx++;
      renderLine();
    });
  };
  renderLine();
}

// 6.6 Summit Climb (Premortem & Backcasting): Part A pick 6 real causes & rank; Part B order 6 steps backwards (Sec 16.6)
function runStage6_6(onDone) {
  const causes = window.GAME_DATA.ch6.mountain_premortem || [];
  const bcTarget = window.GAME_DATA.ch6.mountain_backcast || [];
  const pickedCauses = [];
  let bcOrder = createRng('mountain_bc').shuffle([...bcTarget]);
  let phase = 'premortem'; // premortem -> backcast

  const render = () => {
    if (phase === 'premortem') {
      openGameShell({
        cardId: '6.6',
        taskText: `اول فکر کن ممکنه چی خراب شه: ۶ دلیل واقعی رو انتخاب کن (${pickedCauses.length}/۶)`,
        briefText: 'فرض کن صعود شکست خورده! قبل از راه افتادن، خطرهای واقعی رو پیدا کن تا جلوشون رو بگیری.',
        step: 1,
        totalSteps: 2,
        domain: 'mountain',
        bodyHtml: `
          <div class="compact-list-grid">
            ${causes.map(c => {
              const rankIdx = pickedCauses.indexOf(c.id);
              const on = rankIdx >= 0;
              return `
                <button type="button" class="btn btn-sm ${on ? 'btn-primary' : ''}" data-mp="${c.id}" style="text-align:right;justify-content:flex-start;padding:5px 7px;font-size:11.5px;min-height:34px">
                  ${on ? `🎒 #${rankIdx + 1}: ` : '+ '}${c.text}
                </button>
              `;
            }).join('')}
          </div>
        `,
        footerHtml: `<button class="btn game-primary-btn" id="mp-next" ${pickedCauses.length === 6 ? '' : 'disabled'}>قدم بعدی: چیدن مسیر از قله به پایین ◀</button>`
      });
      document.querySelectorAll('[data-mp]').forEach(b => b.onclick = () => {
        const id = b.dataset.mp;
        const pos = pickedCauses.indexOf(id);
        if (pos >= 0) pickedCauses.splice(pos, 1);
        else if (pickedCauses.length < 6) pickedCauses.push(id);
        audio.playSfx('click');
        render();
      });
      document.getElementById('mp-next').onclick = () => { phase = 'backcast'; render(); };
      return;
    }

    openGameShell({
      cardId: '6.6',
      taskText: 'بخش دوم (از ته به اول): ۶ قدم رو از قله تا پای کوه مرتب کن',
      briefText: 'وقتی از هدفِ نهایی برگردی عقب، راحت‌تر می‌فهمی همین الان باید چی کار کنی.',
      step: 2,
      totalSteps: 2,
      domain: 'mountain',
      bodyHtml: `
        <div style="display:flex;flex-direction:column;gap:6px">
          ${bcOrder.map((txt, i) => `
            <div class="card-box" style="margin:0;padding:7px 10px;display:flex;align-items:center;justify-content:space-between;gap:6px">
              <span style="font-size:12.5px">${txt}</span>
              <div style="display:flex;gap:4px">
                <button type="button" class="btn btn-sm bc-up" data-i="${i}" style="min-width:34px;padding:2px 6px" ${i === 0 ? 'disabled' : ''}>▲</button>
                <button type="button" class="btn btn-sm bc-dn" data-i="${i}" style="min-width:34px;padding:2px 6px" ${i === bcOrder.length - 1 ? 'disabled' : ''}>▼</button>
              </div>
            </div>
          `).join('')}
        </div>
      `,
      footerHtml: `<button class="btn game-primary-btn" id="bc-sub">ثبت نقشه‌ی صعود ◀</button>`
    });

    document.querySelectorAll('.bc-up').forEach(b => b.onclick = () => {
      const i = Number(b.dataset.i);
      [bcOrder[i - 1], bcOrder[i]] = [bcOrder[i], bcOrder[i - 1]];
      render();
    });
    document.querySelectorAll('.bc-dn').forEach(b => b.onclick = () => {
      const i = Number(b.dataset.i);
      [bcOrder[i + 1], bcOrder[i]] = [bcOrder[i], bcOrder[i + 1]];
      render();
    });

    document.getElementById('bc-sub').onclick = () => {
      const realPicked = pickedCauses.filter(id => causes.find(c => c.id === id)?.real).length;
      const partA = (realPicked / 6) * 100;
      const rightSteps = bcOrder.filter((txt, i) => txt === bcTarget[i]).length;
      const partB = (rightSteps / bcTarget.length) * 100;
      const score = Math.round(0.5 * partA + 0.5 * partB);

      finishV2Stage({
        chapter: 6,
        stage: '6.6',
        cardId: '6.6',
        title: 'صعود به قله (فکر به خطرها)',
        score,
        axis: 'HBI',
        reflectionText: `${realPicked} خطر واقعی رو قبل حرکت حدس زدی و ${rightSteps} از ۶ قدم برگشت رو درست چیدی.`,
        onReplay: () => runStage6_6(onDone),
        onNext: () => showConceptCard('6.7', () => runStage6_7(onDone)),
        onDone
      });
    };
  };
  render();
}

// 6.7 League Bet Journal (Dendrology & Hindsight Bias): prune branches with Saw, then restore tree & guess original P (Sec 16.7)
function runStage6_7(onDone) {
  const resolved = (store.state.bets || []).filter(b => b.outcome === 0 || b.outcome === 1 && typeof b.p === 'number');
  const seededFallback = resolved.length < 3;
  const bets = seededFallback
    ? window.GAME_DATA.ch6.seeded_journal
    : resolved.slice(0, 3);

  let idx = 0;
  let totalScore = 0;
  let step = 'prune'; // prune -> restoreGuess
  let guessP = 75;

  const render = () => {
    if (idx >= bets.length) {
      const score = Math.round(totalScore / bets.length);
      finishV2Stage({
        chapter: 6,
        stage: '6.7',
        cardId: '6.7',
        title: 'دفتر پیش‌بینی لیگ (درخت احتمال)',
        score,
        axis: 'HBI',
        reflectionText: seededFallback
          ? 'با ۳ پیش‌بینی نمونه دیدی که چیزهایی که اتفاق نیفتادن هم قبلاً واقعاً احتمال داشتن — فقط یادت رفته بود!'
          : 'با پیش‌بینی‌های دفتر خودت دیدی نباید چیزهایی که اتفاق نیفتادن رو صفر حساب کنی.',
        onReplay: () => runStage6_7(onDone),
        onNext: () => checkAssistOffer(6, (a) => showConceptCard('boss6', () => runCh6Boss(a, onDone))),
        onDone
      });
      return;
    }

    const b = bets[idx];
    const actualPct = Math.round(b.p * 100);

    if (step === 'prune') {
      openGameShell({
        cardId: '6.7',
        taskText: 'بخش اول: شاخه‌ی اتفاق‌نیفتاده رو ببُر و ببین چطور همه‌چیز «معلوم‌بود» می‌شه',
        briefText: 'بعد از هر نتیجه، مغز یادش می‌ره احتمال‌های دیگه هم وجود داشتن!',
        step: idx + 1,
        totalSteps: bets.length,
        domain: 'clock',
        bodyHtml: `
          <div class="concept-card-view">
            <div style="font-size:12px;color:#94a3b8">${seededFallback ? '📌 نمونه‌ی آماده' : '📒 از دفتر واقعی خودت'}</div>
            <strong>«${b.text}»</strong>
            <div class="grid-2" style="margin-top:8px">
              <div class="card-box" style="margin:0;border-color:#38c172">🌿 شاخه‌ی رخ‌داده:<br/><b>${b.outcome === 1 ? '✓ درست شد' : '✗ رخ نداد'}</b></div>
              <div class="card-box" style="margin:0;border-style:dashed;opacity:0.7">🍂 شاخه‌ی رخ‌نداده:<br/>احتمال مقابل</div>
            </div>
          </div>
        `,
        footerHtml: `<button class="btn game-primary-btn" id="dn-saw">🪚 اره بزن (شاخه‌ی رخ‌نداده را حذف کن)</button>`
      });
      document.getElementById('dn-saw').onclick = () => {
        audio.playSfx('click');
        step = 'restoreGuess';
        guessP = b.outcome === 1 ? 85 : 55;
        render();
      };
      return;
    }

    openGameShell({
      cardId: '6.7',
      taskText: 'بخش دوم: درخت کامل برگشت! قبلاً دقیقاً چند درصد احتمال داده بودی؟',
      briefText: 'سعی کن با دیدن نتیجه، عددِ واقعیِ قبل از اتفاق رو تغییر ندی.',
      step: idx + 1,
      totalSteps: bets.length,
      domain: 'clock',
      bodyHtml: `
        <div class="concept-card-view">
          <strong>🌳 همه‌ی شاخه‌ها بازگشتند!</strong>
          <p style="font-size:13.5px;color:#cbd5e1">«${b.text}» (نتیجه: ${b.outcome === 1 ? 'رخ داد ✓' : 'رخ نداد ✗'})</p>
          <div class="slider-row">
            <span>«قبلاً چه احتمالی داده بودی؟»</span>
            <input type="range" id="dn-sl" min="5" max="95" value="${guessP}" />
            <b id="dn-v">${guessP}٪</b>
          </div>
        </div>
      `,
      footerHtml: `<button class="btn game-primary-btn" id="dn-sub">مقایسه با عدد واقعی دفتر ◀</button>`
    });
    const sl = document.getElementById('dn-sl');
    sl.oninput = () => { guessP = Number(sl.value); document.getElementById('dn-v').textContent = `${guessP}٪`; };
    document.getElementById('dn-sub').onclick = () => {
      const err = Math.abs(guessP - actualPct);
      const sc = Math.max(0, 100 - err * 2);
      totalScore += sc;
      ui.toast(`📒 دفتر نشان داد: حدس اولیه‌ات دقیقاً ${actualPct}٪ بود!`);
      audio.playSfx(sc >= 70 ? 'success' : 'click');
      idx++;
      step = 'prune';
      render();
    };
  };
  render();
}

// Chapter 6 Boss: Clockmaker — Place 3 valid gears + match premortem coverage of cafe causes (Sec 16.8)
function runCh6Boss(assistMode, onDone) {
  const gears = window.GAME_DATA.ch6.clock_gears || [];
  const causes = window.GAME_DATA.ch6.cafe_causes || [];
  const pickedGears = new Set();
  const pickedCauses = new Set();

  const render = () => {
    openGameShell({
      cardId: 'boss6',
      taskText: `۳ قانون خوب (${pickedGears.size}/۳) و خطرهایی که از اول قابل‌حدس بودن رو انتخاب کن`,
      briefText: 'یه ساعتِ تصمیمِ درست بساز که هم قبل از شروع خطرها رو ببینه، هم موقع ضرر به موقع ترمز بکشه.',
      step: 1,
      totalSteps: 1,
      domain: 'clock',
      bodyHtml: `
        ${assistMode ? '<div class="feedback-banner info" style="margin:0;font-size:11.5px">🤝 کمک: ۴ گزینه‌ی اول قانون‌های درست هستن و بقیه تله‌ی هیجانی‌ان.</div>' : ''}
        <strong style="font-size:12px">⚙️ ۱. ۳ تا قانون درست برای ساعت کافه انتخاب کن:</strong>
        <div class="compact-list-grid">
          ${gears.map(g => {
            const on = pickedGears.has(g.id);
            return `<button type="button" class="btn btn-sm ${on ? 'btn-primary' : ''}" data-cg="${g.id}" style="text-align:right;padding:4px 7px;font-size:11px;min-height:32px">${on ? '⚙️ ' : '+ '}${g.text}</button>`;
          }).join('')}
        </div>
        <strong style="font-size:12px">☕ ۲. کدوم مشکلات کافه رو می‌شد از همون اول پیش‌بینی کرد؟</strong>
        <div class="compact-list-grid">
          ${causes.map(c => {
            const on = pickedCauses.has(c.id);
            return `<button type="button" class="btn btn-sm ${on ? 'btn-ok' : ''}" data-cc="${c.id}" style="text-align:right;padding:4px 7px;font-size:11px;min-height:32px">${on ? '✓ ' : '+ '}${c.text}</button>`;
          }).join('')}
        </div>
      `,
      footerHtml: `<button class="btn game-primary-btn" id="b6-go" ${pickedGears.size === 3 && pickedCauses.size >= 2 ? '' : 'disabled'}>روشن کردن ساعت کافه 🕰️</button>`
    });

    document.querySelectorAll('[data-cg]').forEach(b => b.onclick = () => {
      const id = b.dataset.cg;
      if (pickedGears.has(id)) pickedGears.delete(id);
      else if (pickedGears.size < 3) pickedGears.add(id);
      audio.playSfx('click');
      render();
    });
    document.querySelectorAll('[data-cc]').forEach(b => b.onclick = () => {
      const id = b.dataset.cc;
      if (pickedCauses.has(id)) pickedCauses.delete(id);
      else pickedCauses.add(id);
      audio.playSfx('click');
      render();
    });

    document.getElementById('b6-go').onclick = () => {
      const validG = [...pickedGears].filter(id => gears.find(g => g.id === id)?.valid).length;
      const gScore = (validG / 3) * 50;
      const covRight = causes.filter(c => (c.covered && pickedCauses.has(c.id)) || (!c.covered && !pickedCauses.has(c.id))).length;
      const covScore = (covRight / causes.length) * 30;
      const hasContract = pickedGears.has('cg3') || pickedGears.has('cg1') ? 20 : 0;
      const total = Math.round(gScore + covScore + hasContract);
      const passed = validG >= 2 && total >= 60;

      store.recordBossResult(6, total, passed);
      finishV2Stage({
        chapter: 6,
        stage: 'boss',
        cardId: 'boss6',
        title: 'ساعت‌ساز',
        score: total,
        passed,
        axis: 'HBI',
        reflectionText: `${validG} قانون درست و ${covRight} خطر قابل‌پیش‌بینی کافه رو درست تنظیم کردی.`,
        revealHtml: passed
          ? `<div class="feedback-banner good" style="margin:0">🗝️ <b>سرنخ ۶ باز شد + ساعت جیبی فعال شد!</b> هر ۶ تا سرنخِ کافه حالا آماده‌ن؛ وقتشه بری بالای برج آقای حتماً!</div>`
          : `<div class="feedback-banner" style="margin:0">قانون‌های خط قرمزِ خروج، بازبینی دوره ای و قرارداد پیش از هیجان رو انتخاب کن.</div>`,
        onReplay: () => runCh6Boss(assistMode, onDone),
        onDone
      });
    };
  };
  render();
}
