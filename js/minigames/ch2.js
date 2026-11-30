// Chapter 2 v2: 2.1 Family WhatsApp, 2.2 VAR Referee, 2.3 Weekly Bet Card, 2.4 Basket Range, 2.card Blind Spot, Boss Auction
import { store, calcCAL, normalizeNum } from '../store.js';
import { createRng } from '../rng.js';
import { audio } from '../audio.js';
import { ui, COIN_HTML } from '../ui.js';
import {
  showConceptCard,
  openGameShell,
  finishV2Stage,
  vibrateFeedback,
  checkAssistOffer
} from './common.js';

export function launchCh2Stage(stage, onDone) {
  if (stage === '2.1') showConceptCard('2.1', () => runStage2_1(onDone));
  else if (stage === '2.2') showConceptCard('2.2', () => runStage2_2(onDone));
  else if (stage === '2.3') showConceptCard('2.3', () => runStage2_3(onDone));
  else if (stage === '2.4') showConceptCard('2.4', () => runStage2_4(onDone));
  else if (stage === '2.card') runBlindSpotCard(onDone);
  else if (stage === 'boss') checkAssistOffer(2, (assist) => showConceptCard('boss2', () => runCh2Boss(assist, onDone)));
}

// 2.1 Family WhatsApp: 10 falling messages (4-6 false), 5 Check energy, tag or let forward (Sec 12.1)
function runStage2_1(onDone) {
  const pool = window.GAME_DATA.ch2.whatsapp_pool || [];
  const rng = createRng('ch2_whatsapp');
  const falseCount = rng.int(4, 6);
  const falses = rng.shuffle(pool.filter(x => !x.truth)).slice(0, falseCount);
  const trues = rng.shuffle(pool.filter(x => x.truth)).slice(0, 10 - falseCount);
  const msgs = rng.shuffle([...falses, ...trues]);

  let idx = 0;
  let energy = 5;
  let points = 0;
  let falseForwarded = 0;
  let paused = false;
  let timerId = null;

  const stopTimer = () => {
    if (timerId) { clearInterval(timerId); timerId = null; }
  };

  const renderMsg = () => {
    stopTimer();
    if (idx >= msgs.length) {
      const score = Math.round((points / msgs.length) * 100);
      finishV2Stage({
        chapter: 2,
        stage: '2.1',
        cardId: '2.1',
        title: 'گروه واتساپ خانوادگی',
        score,
        axis: 'SBI',
        reflectionText: `${falseForwarded} شایعه از دستت در رفت و فوروارد شد (و ${5 - energy} بار جلوی پیام مشکوک رو گرفتی). مهمه قبل فوروارد یه مکث کنیم!`,
        onReplay: () => runStage2_1(onDone),
        onNext: () => showConceptCard('2.2', () => runStage2_2(onDone)),
        onDone: () => { stopTimer(); if (onDone) onDone(); }
      });
      return;
    }

    const m = msgs[idx];
    let msLeft = 4000;
    paused = false;

    const shell = openGameShell({
      cardId: '2.1',
      taskText: 'پیام‌های مشکوک رو قبل از فوروارد شدن متوقف کن!',
      briefText: 'توی گروه واتساپ خانوادگی، پیام‌ها پشت‌سرهم میان و اگه کاری نکنی خودکار برای همه فوروارد می‌شن! فقط ۵ بار می‌تونی دکمه‌ی «چک» رو بزنی؛ پس شایعه‌های دروغ رو شکار کن.',
      step: idx + 1,
      totalSteps: msgs.length,
      domain: 'whatsapp',
      meowMood: `⚡ انرژی چک: ${energy}/5`,
      gestureType: 'timing',
      gestureHint: 'قبل از پر شدن زمان روی «🛡️ چک و قرنطینه» بزن!',
      bodyHtml: `
        <div class="wa-chat-feed">
          <div style="display:flex;justify-content:space-between;font-size:12px;color:#86efac">
            <span>👤 ${m.sender}</span>
            <span>⚡ انرژی: ${energy} از ۵</span>
          </div>
          <div class="wa-bubble" id="wa-bubble" style="transition:transform 0.25s linear">
            <p style="font-size:15px;font-weight:700;line-height:1.65">"${m.text}"</p>
          </div>
          <div id="wa-check-zone" class="hidden"></div>
          <div class="wa-forward-zone" id="wa-fz">
            ⏳ فوروارد به همه در <b id="wa-sec">4.0</b> ثانیه...
          </div>
        </div>
      `,
      footerHtml: `
        <button class="btn game-primary-btn" style="flex:2;background:#25d366" id="wa-chk" ${energy <= 0 ? 'disabled' : ''}>🛡️ چک و قرنطینه (-۱ انرژی)</button>
        <button class="btn" style="flex:1;min-height:50px" id="wa-fwd">بگذار برود ⏭️</button>
      `,
      onExit: stopTimer
    });

    const handleAutoForward = () => {
      stopTimer();
      if (m.truth) {
        points += 1;
        vibrateFeedback(true);
        audio.playSfx('click');
      } else {
        falseForwarded++;
        vibrateFeedback(false);
        audio.playSfx('fail');
      }
      idx++;
      renderMsg();
    };

    timerId = setInterval(() => {
      if (paused) return;
      msLeft -= 100;
      const pct = (4000 - msLeft) / 4000;
      const bub = document.getElementById('wa-bubble');
      const secEl = document.getElementById('wa-sec');
      if (bub) bub.style.transform = `translateY(${Math.round(pct * 26)}px)`;
      if (secEl) secEl.textContent = (Math.max(0, msLeft) / 1000).toFixed(1);
      if (msLeft <= 0) handleAutoForward();
    }, 100);

    document.getElementById('wa-fwd').onclick = handleAutoForward;
    document.getElementById('wa-chk').onclick = () => {
      if (energy <= 0 || paused) return;
      paused = true;
      stopTimer();
      energy--;
      audio.playSfx('click');
      shell.setMeow('متوقف شد!', `انرژی: ${energy}/5`);
      document.getElementById('wa-fz')?.classList.add('hidden');
      const cz = document.getElementById('wa-check-zone');
      cz.classList.remove('hidden');
      cz.innerHTML = `<div class="feedback-banner info" style="margin:0;font-size:13px">پیام متوقف شد! برچسبش را بزن:</div>`;
      document.getElementById('gs-bottom-bar').innerHTML = `
        <button class="btn btn-sm" style="flex:1;min-height:48px;border-color:#ef5753" data-tag="false">احتمالاً دروغ (۸۰٪)</button>
        <button class="btn btn-sm" style="flex:1;min-height:48px" data-tag="unsure">نمی‌دانم (۵۰٪)</button>
        <button class="btn btn-sm" style="flex:1;min-height:48px;border-color:#38c172" data-tag="true">احتمالاً درست (۸۰٪)</button>
      `;
      document.querySelectorAll('[data-tag]').forEach(btn => {
        btn.onclick = () => {
          const tg = btn.dataset.tag;
          if (tg === 'unsure') {
            points += 0.5;
            audio.playSfx('click');
          } else {
            const guessedTruth = tg === 'true';
            const ok = guessedTruth === m.truth;
            if (ok) points += 1;
            vibrateFeedback(ok);
            audio.playSfx(ok ? 'success' : 'fail');
          }
          idx++;
          renderMsg();
        };
      });
    };
  };

  renderMsg();
}

// 2.2 VAR Referee: pick Red/Blue, Round 1 colored + crowd, Round 2 anonymized Team 1/2 (Sec 12.2)
function runStage2_2(onDone) {
  const clips = window.GAME_DATA.ch2.var_clips || [];
  let myTeam = null; // 'red' | 'blue'
  let round = 1; // 1 | 2
  let deck = [];
  let idx = 0;
  let replayUsed = false;
  const r1Calls = []; // { mirror_id, owner, foul }
  const r2Calls = [];

  const pickTeamScreen = () => {
    openGameShell({
      cardId: '2.2',
      taskText: 'اول تیم محبوبت رو انتخاب کن',
      briefText: 'می‌خوایم ببینیم طرفداری چطوری دید آدم رو روی صحنه‌های مشکوک عوض می‌کنه! یه تیم بردار و بعد صحنه‌ها رو داوری کن.',
      step: 1,
      totalSteps: 13,
      domain: 'football',
      bodyHtml: `
        <div class="concept-card-view">
          <div style="font-size:40px">📺⚽</div>
          <strong style="font-size:17px">اتاق داور ویدیویی (VAR)</strong>
          <p style="font-size:13.5px;color:#cbd5e1">تیمت را انتخاب کن و در دو دور صحنه‌های مشکوک را قضاوت کن!</p>
        </div>
      `,
      footerHtml: `
        <button class="btn game-primary-btn" style="flex:1;background:#ef5753;color:#fff" id="var-red">🔴 تیم قرمز</button>
        <button class="btn game-primary-btn" style="flex:1;background:#3b82f6;color:#fff" id="var-blue">🔵 تیم آبی</button>
      `
    });
    const go = (team) => {
      myTeam = team;
      deck = createRng('var_r1').shuffle(clips);
      idx = 0;
      round = 1;
      renderClip();
    };
    document.getElementById('var-red').onclick = () => go('red');
    document.getElementById('var-blue').onclick = () => go('blue');
  };

  const renderClip = () => {
    if (round === 1 && idx >= deck.length) {
      round = 2;
      idx = 0;
      deck = createRng('var_r2').shuffle(clips);
      openGameShell({
        cardId: '2.2',
        taskText: 'دور دوم: بدون رنگ تیم و صدای تماشاگر',
        step: 7,
        totalSteps: 13,
        domain: 'football',
        bodyHtml: `
          <div class="concept-card-view">
            <div style="font-size:38px">⚖️🔇</div>
            <strong>حالا همان صحنه‌ها با تیم «۱» و «۲» بی‌رنگ می‌آیند.</strong>
          </div>
        `,
        footerHtml: `<button class="btn game-primary-btn" id="var-r2-go">شروع دور دوم ◀</button>`
      });
      document.getElementById('var-r2-go').onclick = () => renderClip();
      return;
    }

    if (round === 2 && idx >= deck.length) {
      const rival = myTeam === 'red' ? 'blue' : 'red';
      const r1Own = r1Calls.filter(c => c.owner === myTeam && c.foul).length;
      const r1Rival = r1Calls.filter(c => c.owner === rival && c.foul).length;
      const r2Own = r2Calls.filter(c => c.owner === myTeam && c.foul).length;
      const r2Rival = r2Calls.filter(c => c.owner === rival && c.foul).length;

      const biasIdx = r1Rival - r1Own;
      const score = Math.max(0, 100 - Math.abs(biasIdx) * 25);

      const revealHtml = `
        <div class="card-box" style="margin:0">
          <div style="font-size:13px;font-weight:700;margin-bottom:6px">📊 مقایسه‌ی خطاهای اعلام‌شده:</div>
          <div style="font-size:12.5px">دور ۱ (با رنگ تیم و تماشاگر): به ضرر تیم خودت <b>${r1Own}</b> خطا | علیه رقیب <b>${r1Rival}</b> خطا</div>
          <div style="font-size:12.5px;margin-top:4px">دور ۲ (بی‌نام و بی‌رنگ): تیم ۱ <b>${r2Own}</b> خطا | تیم ۲ <b>${r2Rival}</b> خطا</div>
        </div>
      `;
      finishV2Stage({
        chapter: 2,
        stage: '2.2',
        cardId: '2.2',
        title: 'داور VAR',
        score,
        axis: 'SBI',
        reflectionText: `توی دور اول که رنگ تیمت مشخص بود، علیه رقیب ${r1Rival} بار و علیه تیم خودت ${r1Own} بار خطا سوت زدی! وقتی رنگ‌ها پاک شدن، داوریت خیلی منصفانه‌تر شد.`,
        revealHtml,
        onReplay: () => runStage2_2(onDone),
        onNext: () => showConceptCard('2.3', () => runStage2_3(onDone)),
        onDone
      });
      return;
    }

    const cl = deck[idx];
    replayUsed = false;
    const isAnon = round === 2;
    const actorText = isAnon
      ? `برخورد مبهم بین بازیکن «تیم ۱» و «تیم ۲» در محوطه!`
      : cl.title;
    const dotA = isAnon ? '#94a3b8' : (cl.teamA_foul_owner === 'red' ? '#ef5753' : '#3b82f6');
    const dotB = isAnon ? '#e2e8f0' : (cl.teamA_foul_owner === 'red' ? '#3b82f6' : '#ef5753');

    openGameShell({
      cardId: '2.2',
      taskText: isAnon ? 'دور ۲ (بی‌اسم و بی‌رنگ): به نظرت خطا بود؟' : 'دور ۱ (با رنگ تیمت): به نظرت خطا بود؟',
      briefText: isAnon
        ? 'حالا همون صحنه‌ها بدون اسم و رنگ تیمت اومدن تا ببینی بدون طرفداری چه تصمیمی می‌گیری.'
        : 'صحنه‌ی برخورد رو بخون و ببین به نظرت خطا بوده یا نه (می‌تونی یک بار بازپخش ببینی).',
      step: (round - 1) * 6 + idx + 1,
      totalSteps: 12,
      domain: 'football',
      bodyHtml: `
        <div class="concept-card-view">
          <div style="font-size:12px;color:#fde68a">${isAnon ? '🔇 بدون رنگ و صدا' : '📣 صدای پرشور ورزشگاه'}</div>
          <div id="var-pitch" style="height:86px;background:#14532d;border:2px solid #fff;border-radius:10px;position:relative;overflow:hidden;display:flex;align-items:center;justify-content:center;gap:14px">
            <span style="width:22px;height:22px;border-radius:50%;background:${dotA};border:2px solid #fff;display:inline-block"></span>
            <span style="font-size:20px">💥⚽</span>
            <span style="width:22px;height:22px;border-radius:50%;background:${dotB};border:2px solid #fff;display:inline-block"></span>
          </div>
          <p style="font-size:13.5px;line-height:1.65">${actorText}</p>
          <button type="button" class="btn btn-sm" id="var-replay">🔁 بازپخش ۱ بار</button>
        </div>
      `,
      footerHtml: `
        <button class="btn game-primary-btn" style="flex:1;background:#ef5753;color:#fff" id="var-foul">🟨 خطا بود</button>
        <button class="btn" style="flex:1;min-height:50px" id="var-clean">ادامه بازی (خطا نبود)</button>
      `
    });

    document.getElementById('var-replay').onclick = () => {
      if (replayUsed) return;
      replayUsed = true;
      const p = document.getElementById('var-pitch');
      p?.classList.add('flash-warn');
      audio.playSfx('click');
      document.getElementById('var-replay').disabled = true;
    };

    const call = (foul) => {
      audio.playSfx('click');
      const entry = { mirror_id: cl.mirror_id, owner: cl.teamA_foul_owner, foul };
      if (round === 1) r1Calls.push(entry);
      else r2Calls.push(entry);
      idx++;
      renderClip();
    };
    document.getElementById('var-foul').onclick = () => call(true);
    document.getElementById('var-clean').onclick = () => call(false);
  };

  pickTeamScreen();
}

// 2.3 Weekly Bet Card: 8 matches with 5-game forms, honest seeded p, confidence 50..100 step 5, 3-bucket calibration (Sec 12.3)
function runStage2_3(onDone) {
  const matches = window.GAME_DATA.ch2.league_matches || [];
  const rng = createRng('weekly_bet_card');
  let idx = 0;
  let totalCoins = 0;
  const userPicks = []; // { conf, win }

  const renderMatch = () => {
    if (idx >= matches.length) {
      const score = calcCAL(userPicks.map(u => ({ p: u.conf / 100, outcome: u.win ? 1 : 0 })));
      const buckets = [
        { lbl: '۵۰ تا ۶۵٪', lo: 50, hi: 65, list: [] },
        { lbl: '۷۰ تا ۸۵٪', lo: 70, hi: 85, list: [] },
        { lbl: '۹۰ تا ۱۰۰٪', lo: 90, hi: 100, list: [] }
      ];
      userPicks.forEach(u => {
        const b = buckets.find(bk => u.conf >= bk.lo && u.conf <= bk.hi);
        if (b) b.list.push(u.win ? 1 : 0);
      });

      const revealHtml = `
        <div class="card-box" style="margin:0">
          <div style="font-size:13px;font-weight:700;margin-bottom:6px">📈 نمودار «گفتی» در برابر «واقعاً»:</div>
          ${buckets.map(b => {
            if (!b.list.length) return `<div style="font-size:12px;color:#94a3b8">${b.lbl}: بدون داده</div>`;
            const wins = b.list.filter(x => x === 1).length;
            const summary = b.list.length < 3
              ? `${wins} برد از ${b.list.length} (نمونه‌ی کم: فقط الگو)`
              : `${Math.round((wins / b.list.length) * 100)}٪ واقعاً درست (${wins}/${b.list.length})`;
            return `<div style="font-size:12.5px;margin-bottom:3px">سطل <b>${b.lbl}</b>: ${summary}</div>`;
          }).join('')}
        </div>
      `;

      finishV2Stage({
        chapter: 2,
        stage: '2.3',
        cardId: '2.3',
        title: 'کارت پیش‌بینی هفته',
        score,
        axis: 'CAL',
        reflectionText: `تو ۸ مسابقه حدس زدی و دیدی درصدهایی که گفتی چقدر به بردهای واقعی نزدیک بودن (امتیاز دقت: ${score} از ۱۰۰).`,
        revealHtml,
        onReplay: () => runStage2_3(onDone),
        onNext: () => showConceptCard('2.4', () => runStage2_4(onDone)),
        onDone
      });
      return;
    }

    const m = matches[idx];
    const wA = m.formA.reduce((a, b) => a + b, 0);
    const wB = m.formB.reduce((a, b) => a + b, 0);
    const pA = Math.max(0.15, Math.min(0.85, 0.5 + 0.06 * (wA - wB)));
    let pickedSide = null;

    openGameShell({
      cardId: '2.3',
      taskText: 'کی می‌بره و چقدر مطمئنی؟',
      briefText: 'تیک‌ها (✓) یعنی برد و ضربدرها (✗) یعنی باخت‌های ۵ بازی اخیر هر تیم. تیم برنده رو بزن و با خط‌کش بگو چند درصد مطمئنی!',
      step: idx + 1,
      totalSteps: matches.length,
      domain: 'football',
      bodyHtml: `
        <div class="grid-2">
          <button type="button" class="card-box m-side" data-s="A" style="margin:0;cursor:pointer;text-align:center">
            <div style="font-size:28px">${m.iconA}</div>
            <strong>${m.teamA}</strong>
            <div style="margin-top:6px;font-size:13px">${m.formA.map(v => v ? '✓' : '✗').join(' ')}</div>
          </button>
          <button type="button" class="card-box m-side" data-s="B" style="margin:0;cursor:pointer;text-align:center">
            <div style="font-size:28px">${m.iconB}</div>
            <strong>${m.teamB}</strong>
            <div style="margin-top:6px;font-size:13px">${m.formB.map(v => v ? '✓' : '✗').join(' ')}</div>
          </button>
        </div>
        <div class="card-box" style="margin:0">
          <div class="slider-row">
            <span>چند درصد مطمئنی؟</span>
            <input type="range" id="lm-conf" min="50" max="100" step="5" value="70" />
            <b id="lm-cv">70٪ (شرط ۴ سکه)</b>
          </div>
        </div>
      `,
      footerHtml: `<button class="btn game-primary-btn" id="lm-go" disabled>ثبت پیش‌بینی و اجرای مسابقه ◀</button>`
    });

    const sl = document.getElementById('lm-conf');
    const lbl = document.getElementById('lm-cv');
    const goBtn = document.getElementById('lm-go');
    sl.oninput = () => {
      const stake = Math.round((Number(sl.value) - 50) / 5);
      lbl.textContent = `${sl.value}٪ (شرط ${stake} سکه)`;
    };
    document.querySelectorAll('.m-side').forEach(card => {
      card.onclick = () => {
        pickedSide = card.dataset.s;
        document.querySelectorAll('.m-side').forEach(x => { x.style.borderColor = ''; });
        card.style.borderColor = 'var(--accent)';
        goBtn.disabled = false;
      };
    });

    goBtn.onclick = () => {
      const conf = Number(sl.value);
      const aWins = rng.chance(pA);
      const userRight = (pickedSide === 'A' && aWins) || (pickedSide === 'B' && !aWins);
      const stake = Math.round((conf - 50) / 5);
      if (userRight) { totalCoins += stake * 2; store.addCoins(stake * 2, 'کارت لیگ'); }
      else if (stake > 0) { totalCoins -= stake; store.addCoins(-stake, 'کارت لیگ'); }

      store.addBet({ text: `${m.teamA} vs ${m.teamB}`, p: conf / 100, stake, outcome: userRight ? 1 : 0, chapter: 2 });
      userPicks.push({ conf, win: userRight });
      vibrateFeedback(userRight);
      audio.playSfx(userRight ? 'coin' : 'fail');
      ui.toast(userRight ? '✓ درست پیش‌بینی کردی!' : '✗ این بار تیم مقابل برد!');
      idx++;
      renderMatch();
    };
  };

  renderMatch();
}

// 2.4 Market Basket Range: Dual min/max handles on number line (+ Persian decimal/digit normalized manual inputs) (Sec 12.4)
function runStage2_4(onDone) {
  const baskets = window.GAME_DATA.ch2.market_baskets || [];
  let idx = 0;
  let totalScore = 0;
  let hits = 0;
  const log = [];

  const renderBasket = () => {
    if (idx >= baskets.length) {
      const score = Math.round(totalScore / baskets.length);
      const revealHtml = `
        <div class="card-box" style="margin:0">
          ${log.map(r => `<div style="font-size:12.5px;margin-bottom:3px">${r.ok ? '✓' : '✗'} ${r.title}: بازه [${r.lo} تا ${r.hi}] — واقعی: <b>${r.trueVal}</b></div>`).join('')}
        </div>
      `;
      finishV2Stage({
        chapter: 2,
        stage: '2.4',
        cardId: '2.4',
        title: 'قیمت سبد خرید',
        score,
        axis: 'CAL',
        reflectionText: `از ۴ سبد خرید، قیمت واقعی ${hits} تاش دقیقاً داخل بازه‌ای که گفتی افتاد! بازه‌ی منطقی هم صادقه، هم جلوی غافلگیری رو می‌گیره.`,
        revealHtml,
        onReplay: () => runStage2_4(onDone),
        onNext: () => runBlindSpotCard(onDone),
        onDone
      });
      return;
    }

    const b = baskets[idx];
    let lo = 300;
    let hi = 700;

    openGameShell({
      cardId: '2.4',
      taskText: 'یه بازه‌ی کم و زیاد واسه قیمت سبد بده',
      briefText: 'جای حدس زدن یه عدد تکی و دقیق، کمترین و بیشترین قیمت رو جوری تنظیم کن که ۹۰٪ مطمئن باشی قیمت واقعی توش جا می‌شه.',
      step: idx + 1,
      totalSteps: baskets.length,
      domain: 'market',
      gestureType: 'slider',
      gestureHint: 'دو دسته‌ی کمینه و بیشینه را روی خط بکش یا عدد وارد کن',
      bodyHtml: `
        <div class="concept-card-view">
          <strong style="font-size:17px;color:var(--accent-strong)">${b.title}</strong>
          <div style="font-size:15px">${b.items}</div>
          <div style="font-size:12px;color:#94a3b8">قیمت بین ۲۰۰ تا ۹۰۰ سکه است</div>
        </div>
        <div class="card-box" style="margin:0">
          <div class="slider-row">
            <span>کمینه:</span>
            <input type="range" id="mb-lo-sl" min="150" max="950" step="10" value="${lo}" />
            <input class="input-field" id="mb-lo-in" value="${lo}" style="width:82px;text-align:center" />
          </div>
          <div class="slider-row">
            <span>بیشینه:</span>
            <input type="range" id="mb-hi-sl" min="150" max="950" step="10" value="${hi}" />
            <input class="input-field" id="mb-hi-in" value="${hi}" style="width:82px;text-align:center" />
          </div>
        </div>
      `,
      footerHtml: `<button class="btn game-primary-btn" id="mb-sub">ثبت بازه‌ی ۹۰٪ ◀</button>`
    });

    const loSl = document.getElementById('mb-lo-sl');
    const hiSl = document.getElementById('mb-hi-sl');
    const loIn = document.getElementById('mb-lo-in');
    const hiIn = document.getElementById('mb-hi-in');

    loSl.oninput = () => { loIn.value = loSl.value; };
    hiSl.oninput = () => { hiIn.value = hiSl.value; };
    loIn.oninput = () => { const v = normalizeNum(loIn.value); if (!Number.isNaN(v)) loSl.value = Math.max(150, Math.min(950, v)); };
    hiIn.oninput = () => { const v = normalizeNum(hiIn.value); if (!Number.isNaN(v)) hiSl.value = Math.max(150, Math.min(950, v)); };

    document.getElementById('mb-sub').onclick = () => {
      const a = normalizeNum(loIn.value);
      const c = normalizeNum(hiIn.value);
      if (Number.isNaN(a) || Number.isNaN(c)) {
        ui.toast('لطفاً دو عدد معتبر بنویس.');
        return;
      }
      const low = Math.min(a, c);
      const high = Math.max(a, c);
      const hit = b.trueVal >= low && b.trueVal <= high;
      const sc = hit ? Math.max(0, Math.round(100 - Math.min(1, (high - low) / b.trueVal) * 50)) : 0;
      totalScore += sc;
      if (hit) hits++;
      log.push({ title: b.title, lo: low, hi: high, trueVal: b.trueVal, ok: hit });
      vibrateFeedback(hit);
      audio.playSfx(hit ? 'success' : 'fail');
      idx++;
      renderBasket();
    };
  };
  renderBasket();
}

// 2.card Concept Card: Bias Blind Spot (Sec 12.6 — unscored 20s 2x2 table comparison)
function runBlindSpotCard(onDone) {
  let step = 1;
  let pick1 = null;
  let pick2 = null;

  const render = () => {
    if (step === 1) {
      openGameShell({
        cardId: '2.card',
        taskText: 'بخش اول: یه کرم پوست جدید رو بررسی کن',
        briefText: 'نتیجه‌ی آزمایش یه کرم پوستی رو می‌بینی. فقط با مقایسه کردن دو خط زیر بگو آیا کرم وضعیت رو بهتر کرده یا بدتر؟',
        step: 1,
        totalSteps: 2,
        domain: 'court',
        bodyHtml: `
          <div class="concept-card-view">
            <strong>🧴 کرم پوست جدید (جدول بی‌طرف):</strong>
            <div style="font-size:13.5px;color:#cbd5e1;line-height:1.7">
              • کسانی که زدند: <b>۲۰ نفر خوب شد، ۱۰ نفر بدتر شد</b><br/>
              • کسانی که نزدند: <b>۱۰ نفر خوب شد، ۲۰ نفر بدتر شد</b>
            </div>
            <p style="font-size:14px;color:#fde68a">به نظرت کرم باعث بهبودی شد یا بدتر شدن؟</p>
          </div>
        `,
        footerHtml: `
          <button class="btn game-primary-btn" style="flex:1" id="bs-1a">بهتر کرد ✓</button>
          <button class="btn" style="flex:1;min-height:50px" id="bs-1b">بدتر کرد ✗</button>
        `
      });
      document.getElementById('bs-1a').onclick = () => { pick1 = 'better'; step = 2; render(); };
      document.getElementById('bs-1b').onclick = () => { pick1 = 'worse'; step = 2; render(); };
      return;
    }

    if (step === 2) {
      openGameShell({
        cardId: '2.card',
        taskText: 'بخش دوم: دقیقاً همون عددها توی یه موضوع حساس!',
        briefText: 'حالا دقیقاً همون عددهای قبلی (۲۰ در برابر ۱۰) رو درباره‌ی یه قانون جنجالی توی ورزشگاه می‌بینی! ببین حست چی می‌گه.',
        step: 2,
        totalSteps: 2,
        domain: 'court',
        bodyHtml: `
          <div class="concept-card-view">
            <strong>⚖️ قانون سخت‌گیرانه‌ی جدید در ورزشگاه:</strong>
            <div style="font-size:13.5px;color:#cbd5e1;line-height:1.7">
              • شهرهای با قانون: <b>۲۰ شهر آرام شد، ۱۰ شهر شلوغ‌تر</b><br/>
              • شهرهای بدون قانون: <b>۱۰ شهر آرام شد، ۲۰ شهر شلوغ‌تر</b>
            </div>
            <p style="font-size:14px;color:#fde68a">به نظرت قانون جدید وضع را بهتر کرد یا بدتر؟</p>
          </div>
        `,
        footerHtml: `
          <button class="btn game-primary-btn" style="flex:1" id="bs-2a">بهتر کرد ✓</button>
          <button class="btn" style="flex:1;min-height:50px" id="bs-2b">بدتر کرد ✗</button>
        `
      });
      const finishCard = () => {
        store.unlockCard('2.card');
        store.recordSkill('SBI', pick2 === 'better' && pick1 === 'better' ? 95 : 70);
        store.save();
        ui.openModal(`
          <div class="game-shell">
            <div class="game-top-bar">
              <div class="game-task-line">🪞 نقطه‌ی کور کشف شد!</div>
            </div>
            <div class="game-stage-area">
              <div class="big-sentence-card">
                <div style="font-size:12px;color:#fde68a">✨ کارت تازه اضافه شد (بدون نمره)</div>
                <div class="big-sentence-text">«باهوش بودن، توجیه کردن را قوی‌تر می‌کند.»</div>
              </div>
              <div class="feedback-banner info" style="margin:0">
                هر دو جدول اعداد یکسان داشتند؛ اما وقتی موضوع حساسی وارد می‌شود ذهن برای عقیده‌اش توجیه می‌سازد!
              </div>
            </div>
            <div class="game-bottom-bar">
              <button class="btn game-primary-btn" id="bs-go-boss">پایان کارت و برگشت به سالن ◀</button>
            </div>
          </div>
        `, 'game', { domain: 'court' });
        document.getElementById('bs-go-boss').onclick = () => {
          ui.closeModal();
          if (onDone) onDone();
        };
      };
      document.getElementById('bs-2a').onclick = () => { pick2 = 'better'; finishCard(); };
      document.getElementById('bs-2b').onclick = () => { pick2 = 'worse'; finishCard(); };
    }
  };
  render();
}

// Chapter 2 Boss: Mr. Definitely Auction (3 claims, 4-sector odds wheel: 1:1, 2:1, 5:1, 20:1) (Sec 12.5)
function runCh2Boss(assistMode, onDone) {
  const claims = window.GAME_DATA.ch2.boss_claims || [];
  const sectors = [
    { label: '۱ به ۱ (۵۰٪)', ratio: 1 },
    { label: '۲ به ۱ (۶۷٪)', ratio: 2 },
    { label: '۵ به ۱ (۸۳٪)', ratio: 5 },
    { label: '۲۰ به ۱ (۹۵٪)', ratio: 20 }
  ];
  let idx = 0;
  let totalScore = 0;
  let results = [];

  const renderClaim = () => {
    if (idx >= claims.length) {
      const avg = Math.round(totalScore / claims.length);
      const passed = avg >= 50;
      store.recordBossResult(2, avg, passed);
      finishV2Stage({
        chapter: 2,
        stage: 'boss',
        cardId: 'boss2',
        title: 'حراج آقای حتماً',
        score: avg,
        passed,
        axis: 'CAL',
        reflectionText: `توی حراج با آقای حتماً، به ادعاهای صددرصدیِ الکی شرط منصفانه دادی (${results.join(' • ')}).`,
        revealHtml: passed
          ? `<div class="feedback-banner good" style="margin:0">🗝️ <b>سرنخ ۲ کشف شد + دفتر شرط‌ها (J) باز شد!</b> آقای حتماً شرط ۲۰ به ۱ رو رد کرد و مجبور شد اعتراف کنه «۱۰۰٪ مطمئن نیستم!».</div>`
          : `<div class="feedback-banner" style="margin:0">به آمار واقعی پشت حرف نگاه کن: مثلاً ۵۰٪ یعنی شرط ۱ به ۱، ۷۰٪ یعنی حدود ۲ به ۱ و ۹۰٪ یعنی ۵ تا ۲۰ به ۱.</div>`,
        onReplay: () => runCh2Boss(assistMode, onDone),
        onDone
      });
      return;
    }

    const cl = claims[idx];
    const fairOdds = cl.true_p / Math.max(0.05, 1 - cl.true_p);
    let bestSectorIdx = 0;
    let bestDiff = Infinity;
    sectors.forEach((s, si) => {
      const d = Math.abs(s.ratio - fairOdds);
      if (d < bestDiff) { bestDiff = d; bestSectorIdx = si; }
    });

    openGameShell({
      cardId: 'boss2',
      taskText: 'کدوم شرط به آمار واقعی نزدیک‌تره؟',
      briefText: 'آقای حتماً با هیجان می‌گه «صددرصد مطمئنم!». با توجه به آمار واقعی پشت حرفش، بگو کدوم نسبت شرط منصفانه‌ست (مثلاً شرط ۲ به ۱ یعنی حدود ۶۷٪ شانس).',
      step: idx + 1,
      totalSteps: claims.length,
      domain: 'market',
      bodyHtml: `
        <div class="concept-card-view">
          <div style="font-size:32px">🔨🎩</div>
          <p style="font-size:15px;font-weight:700;line-height:1.7">${cl.claim}</p>
          <div style="font-size:12.5px;color:#7de2d8">آمار واقعی پشت حرف: ${Math.round(cl.true_p * 100)}٪</div>
          ${assistMode ? `<div class="feedback-banner info" style="margin:0;font-size:12px">🤝 کمک: نسبت منصفانه حدود ${fairOdds.toFixed(1)} به ۱ است.</div>` : ''}
        </div>
        <div class="grid-2">
          ${sectors.map((s, si) => `
            <button type="button" class="btn btn-primary" data-sec="${si}" style="min-height:54px">
              🎡 ${s.label}
            </button>
          `).join('')}
        </div>
      `
    });

    document.querySelectorAll('[data-sec]').forEach(btn => {
      btn.onclick = () => {
        const si = Number(btn.dataset.sec);
        const diffIdx = Math.abs(si - bestSectorIdx);
        const sc = diffIdx === 0 ? 100 : (diffIdx === 1 ? 50 : 0);
        totalScore += sc;
        results.push(`ادعا ${idx + 1}: ${sectors[si].label} (${sc})`);
        vibrateFeedback(sc >= 50);
        audio.playSfx(sc >= 50 ? 'coin' : 'fail');
        idx++;
        renderClaim();
      };
    });
  };
  renderClaim();
}
