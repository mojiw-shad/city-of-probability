// Chapter 3 v2: 3.1 Match Analysis Room (3-way swipe), 3.2 Three Fruit Stands, 3.3 Habit App, Boss "My Case"
import { store, calcCAL } from '../store.js';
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

export function launchCh3Stage(stage, onDone) {
  if (stage === '3.1') showConceptCard('3.1', () => runStage3_1(onDone));
  else if (stage === '3.2') showConceptCard('3.2', () => runStage3_2(onDone));
  else if (stage === '3.3') showConceptCard('3.3', () => runStage3_3(onDone));
  else if (stage === 'boss') checkAssistOffer(3, (assist) => showConceptCard('boss3', () => runCh3Boss(assist, onDone)));
}

// 3.1 Match Analysis Room: 8 moments (4 self, 4 rival), 3-way swipe: Left=Luck, Right=Decision, Up=Mix (Sec 13.1)
function runStage3_1(onDone) {
  const pool = window.GAME_DATA.ch3.analysis_pool || [];
  const rng = createRng('ch3_analysis');
  const selfCards = rng.shuffle(pool.filter(x => x.owner === 'self')).slice(0, 4);
  const rivalCards = rng.shuffle(pool.filter(x => x.owner === 'rival')).slice(0, 4);
  const deck = rng.shuffle([...selfCards, ...rivalCards]);

  let idx = 0;
  let right = 0;
  let selfSkillCalled = 0;
  let rivalSkillCalled = 0;

  const renderCard = () => {
    if (idx >= deck.length) {
      const score = Math.round((right / deck.length) * 100);
      const selfSkillPct = Math.round((selfSkillCalled / 4) * 100);
      const rivalSkillPct = Math.round((rivalSkillCalled / 4) * 100);
      finishV2Stage({
        chapter: 3,
        stage: '3.1',
        cardId: '3.1',
        title: 'اتاق تحلیل بازی',
        score,
        axis: 'SSI',
        reflectionText: `توی صحنه‌های تیم خودمون ${selfSkillPct}٪ رو به تصمیم خودمون نسبت دادی و توی صحنه‌های رقیب ${rivalSkillPct}٪ رو.`,
        onReplay: () => runStage3_1(onDone),
        onNext: () => showConceptCard('3.2', () => runStage3_2(onDone)),
        onDone
      });
      return;
    }

    const c = deck[idx];
    const isSelf = c.owner === 'self';

    openGameShell({
      cardId: '3.1',
      taskText: 'این اتفاق از شانس بود، از تصمیم، یا هر دو؟',
      briefText: 'توی تحلیل فوتبال خیلی‌ها همه‌چیزِ تیم خودمون رو مهارت و موفقیت رقیب رو شانس می‌دونن! ببین این لحظه واقعاً چطور بوده.',
      step: idx + 1,
      totalSteps: deck.length,
      domain: 'football',
      gestureType: 'swipe',
      gestureHint: 'چپ: شانس | راست: تصمیم | بالا: ترکیب هر دو',
      bodyHtml: `
        <div class="swipe-card" id="c3-card" style="border-right:5px solid ${isSelf ? '#38c172' : '#ef5753'}">
          <div style="margin-bottom:8px">
            <span class="pill-badge ${isSelf ? 'pill-good' : 'pill-bad'}">${isSelf ? '🟢 تیم خودت' : '🔴 تیم رقیب'}</span>
          </div>
          <p style="font-size:15px;font-weight:700;line-height:1.75">"${c.text}"</p>
        </div>
      `,
      footerHtml: `
        <button class="btn" style="flex:1;min-height:48px" id="a3-luck">👈 شانس</button>
        <button class="btn" style="flex:1;min-height:48px" id="a3-mix">👆 ترکیب</button>
        <button class="btn game-primary-btn" style="flex:1" id="a3-dec">👉 تصمیم</button>
      `
    });

    let locked = false;
    const pick = (guess) => {
      if (locked) return;
      locked = true;
      if (isSelf && (guess === 'decision' || guess === 'mix')) selfSkillCalled++;
      if (!isSelf && (guess === 'decision' || guess === 'mix')) rivalSkillCalled++;
      const ok = guess === c.truth;
      if (ok) right++;
      vibrateFeedback(ok);
      audio.playSfx(ok ? 'success' : 'fail');
      idx++;
      renderCard();
    };

    attachSwipeHandlers(document.getElementById('c3-card'), {
      onLeft: () => pick('luck'),
      onRight: () => pick('decision'),
      onUp: () => pick('mix')
    });
    document.getElementById('a3-luck').onclick = () => pick('luck');
    document.getElementById('a3-mix').onclick = () => pick('mix');
    document.getElementById('a3-dec').onclick = () => pick('decision');
  };
  renderCard();
}

// 3.2 Three Fruit Stands: 5 days -> Round 1 random, Round 2 curated bad week -> 100-day sim (Sec 13.2)
function runStage3_2(onDone) {
  const stands = window.GAME_DATA.ch3.fruit_stands || [];
  let round = 1; // 1 = honest seed, 2 = curated badWeek
  const userPicks = []; // { conf, bestPicked }

  const renderRound = () => {
    const isCurated = round === 2;
    const rng = createRng(`fruit_r${round}`, undefined, { curated: isCurated });
    const rows = stands.map(st => {
      const days = isCurated
        ? st.badWeek
        : Array.from({ length: 5 }, () => (rng.chance(st.rate) ? 1 : 0));
      return { ...st, days };
    });

    let chosenId = null;

    openGameShell({
      cardId: '3.2',
      taskText: isCurated ? 'دور ۲: یه هفته‌ی بد اومد! نظرت عوض می‌شه؟' : 'دور ۱: روی کدوم دکه‌ی میوه سرمایه‌گذاری می‌کنی؟',
      briefText: isCurated
        ? 'تو این هفته بهترین دکه بدشانسی آورده! روی دکه‌ای که فکر می‌کنی واقعاً بهتره بزن و با خط‌کش بگو چقدر مطمئنی.'
        : 'مربع‌های سبز یعنی روزهای پرسود و طوسی یعنی روزهای کم‌فروش تو ۵ روز اخیر. بهترین دکه رو انتخاب کن و درصد اطمینانت رو بگو.',
      step: round,
      totalSteps: 2,
      domain: 'cafe',
      curated: isCurated,
      bodyHtml: `
        <div style="display:flex;flex-direction:column;gap:8px">
          ${rows.map(r => `
            <button type="button" class="card-box st-pick" data-id="${r.id}" style="margin:0;cursor:pointer;display:flex;justify-content:space-between;align-items:center;gap:8px;text-align:right">
              <div>
                <strong>${r.icon} ${r.name}</strong>
                <div style="font-size:11.5px;color:#94a3b8">۵ روز اخیر:</div>
              </div>
              <div style="display:flex;gap:4px">
                ${r.days.map(d => `<span style="width:20px;height:20px;border-radius:4px;background:${d ? '#38c172' : '#475569'};display:inline-block"></span>`).join('')}
              </div>
            </button>
          `).join('')}
        </div>
        <div class="card-box" style="margin:0">
          <div class="slider-row">
            <span>احتمال اینکه این دکه واقعاً بهترین باشد:</span>
            <input type="range" id="f32-sl" min="33" max="100" value="65" />
            <b id="f32-v">65٪</b>
          </div>
        </div>
      `,
      footerHtml: `<button class="btn game-primary-btn" id="f32-go" disabled>سرمایه‌گذاری ۱۰۰ سکه ◀</button>`
    });

    const sl = document.getElementById('f32-sl');
    const go = document.getElementById('f32-go');
    sl.oninput = () => { document.getElementById('f32-v').textContent = `${sl.value}٪`; };

    document.querySelectorAll('.st-pick').forEach(b => {
      b.onclick = () => {
        chosenId = b.dataset.id;
        document.querySelectorAll('.st-pick').forEach(x => { x.style.borderColor = ''; });
        b.style.borderColor = 'var(--accent)';
        go.disabled = false;
      };
    });

    go.onclick = () => {
      const conf = Number(sl.value);
      const isTrueBest = chosenId === 'st_c';
      userPicks.push({ conf, bestPicked: isTrueBest });
      audio.playSfx('click');

      if (round === 1) {
        round = 2;
        renderRound();
      } else {
        const simRng = createRng('fruit_100days', undefined, { curated: true });
        const sim100 = stands.map(st => {
          let good = 0;
          for (let i = 0; i < 100; i++) if (simRng.chance(st.rate)) good++;
          return { ...st, good };
        });

        const score = calcCAL(userPicks.map(u => ({ p: u.conf / 100, outcome: u.bestPicked ? 1 : 0 })));
        const revealHtml = `
          <div class="card-box" style="margin:0">
            <div style="font-size:13px;font-weight:700;margin-bottom:6px">📊 نتیجه‌ی ۱۰۰ روز واقعی برای هر ۳ دکه:</div>
            ${sim100.map(x => `<div style="font-size:12.5px">${x.icon} ${x.name} (شانس واقعی ${Math.round(x.rate * 100)}٪): <b>${x.good} روز خوب از ۱۰۰</b></div>`).join('')}
            <div style="font-size:12px;color:#fde68a;margin-top:4px">۵ روز برای قضاوت کافی نبود!</div>
          </div>
        `;
        finishV2Stage({
          chapter: 3,
          stage: '3.2',
          cardId: '3.2',
          title: 'سه دکه‌ی میوه',
          score,
          axis: 'CAL',
          reflectionText: `توی دور اول ${userPicks[0].conf}٪ و توی دور دوم ${userPicks[1].conf}٪ مطمئن بودی دکه‌ی انتخابت بهترینه. از روی ۵ روز نمی‌شه حکم قطعی داد!`,
          revealHtml,
          onReplay: () => runStage3_2(onDone),
          onNext: () => showConceptCard('3.3', () => runStage3_3(onDone)),
          onDone
        });
      }
    };
  };
  renderRound();
}

// 3.3 Habit App: Assemble Cue+Action+Reward -> 5 quick 8s days (reward honesty, not winning) (Sec 13.3)
function runStage3_3(onDone) {
  const hc = window.GAME_DATA.ch3.habit_cards;
  let cue = null, act = null, rew = null;
  let phase = 'build'; // build -> play
  let day = 0;
  let honestDays = 0;
  let lossesWithStar = 0;
  let timer = null;

  const stopTimer = () => { if (timer) { clearInterval(timer); timer = null; } };

  const render = () => {
    stopTimer();
    if (phase === 'build') {
      openGameShell({
        cardId: '3.3',
        taskText: 'یک عادت خوب ۳تکه بساز (نشانه + کار + پاداش)',
        briefText: 'می‌خوایم عادتی بسازیم که حتی روزهای باخت هم با روراستی دلیلش رو بررسی کنیم و به صداقت جایزه بدیم، نه فقط به برد!',
        step: 1,
        totalSteps: 6,
        domain: 'cafe',
        bodyHtml: `
          <div class="card-box" style="margin:0">
            <strong style="font-size:12.5px">۱. نشانه (کی؟):</strong>
            <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px">
              ${hc.cues.map(x => `<button type="button" class="btn btn-sm ${cue?.id === x.id ? 'btn-primary' : ''}" data-c="${x.id}">${x.text}</button>`).join('')}
            </div>
          </div>
          <div class="card-box" style="margin:0">
            <strong style="font-size:12.5px">۲. کار (چه کار کنم؟):</strong>
            <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px">
              ${hc.actions.map(x => `<button type="button" class="btn btn-sm ${act?.id === x.id ? 'btn-primary' : ''}" data-a="${x.id}">${x.text}</button>`).join('')}
            </div>
          </div>
          <div class="card-box" style="margin:0">
            <strong style="font-size:12.5px">۳. پاداش (کی ستاره بگیرم؟):</strong>
            <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px">
              ${hc.rewards.map(x => `<button type="button" class="btn btn-sm ${rew?.id === x.id ? 'btn-primary' : ''}" data-r="${x.id}">${x.text}</button>`).join('')}
            </div>
          </div>
        `,
        footerHtml: `<button class="btn game-primary-btn" id="hb-start" ${cue && act && rew ? '' : 'disabled'}>شروع ۵ روز تمرین عادت ◀</button>`
      });
      document.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { cue = hc.cues.find(x => x.id === b.dataset.c); render(); });
      document.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { act = hc.actions.find(x => x.id === b.dataset.a); render(); });
      document.querySelectorAll('[data-r]').forEach(b => b.onclick = () => { rew = hc.rewards.find(x => x.id === b.dataset.r); render(); });
      document.getElementById('hb-start').onclick = () => { phase = 'play'; day = 0; render(); };
      return;
    }

    if (day >= 5) {
      const validCombo = (cue?.valid ? 1 : 0) + (act?.valid ? 1 : 0) + (rew?.valid ? 1 : 0);
      const comboScore = (validCombo / 3) * 100;
      const playScore = (honestDays / 5) * 100;
      const total = Math.round(0.5 * comboScore + 0.5 * playScore);

      finishV2Stage({
        chapter: 3,
        stage: '3.3',
        cardId: '3.3',
        title: 'اپ عادت',
        score: total,
        axis: 'SSI',
        reflectionText: `از ۵ روز، ${honestDays} روز تحلیل صادقانه ثبت کردی (${lossesWithStar} بارش با اینکه نتیجه باخت بود، به‌خاطر صداقتت ستاره گرفتی!).`,
        onReplay: () => runStage3_3(onDone),
        onNext: () => checkAssistOffer(3, (a) => showConceptCard('boss3', () => runCh3Boss(a, onDone))),
        onDone: () => { stopTimer(); if (onDone) onDone(); }
      });
      return;
    }

    const wonToday = day % 2 === 1;
    let secLeft = 8;
    let luckVal = null;
    let changeVal = null;

    openGameShell({
      cardId: '3.3',
      taskText: `روز ${day + 1} از ۵: سریع بگو امروز چی شد (۸ ثانیه وقت داری)`,
      briefText: 'فرقی نمی‌کنه امروز بردی یا باختی؛ توی ۸ ثانیه روراست بگو چقدرش شانس بود و دفعه بعد چی رو بهتر می‌کنی تا ستاره‌ی صداقت بگیری!',
      step: day + 2,
      totalSteps: 6,
      domain: 'cafe',
      bodyHtml: `
        <div class="concept-card-view">
          <div style="display:flex;justify-content:space-between;font-size:13px">
            <span class="pill-badge ${wonToday ? 'pill-good' : 'pill-bad'}">${wonToday ? '✓ نتیجه‌ی امروز: برد' : '✗ نتیجه‌ی امروز: باخت'}</span>
            <b id="hb-sec" style="color:#fde68a">⏳ ۸ ثانیه</b>
          </div>
          <div style="font-size:13px;margin-top:6px">۱. سهم شانس امروز چقدر بود؟</div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:center">
            ${['زیاد', 'متوسط', 'کم'].map(x => `<button type="button" class="btn btn-sm hb-luck" data-v="${x}">${x}</button>`).join('')}
          </div>
          <div style="font-size:13px;margin-top:6px">۲. دفعه بعد چه چیزی عوض کنم؟</div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:center">
            ${['آمادگی بیشتر', 'کمک از دوست', 'صبورتر باشم'].map(x => `<button type="button" class="btn btn-sm hb-chg" data-v="${x}">${x}</button>`).join('')}
          </div>
        </div>
      `,
      footerHtml: `<button class="btn game-primary-btn" id="hb-save-day" disabled>ثبت ستاره‌ی صداقت ⭐</button>`,
      onExit: stopTimer
    });

    const saveBtn = document.getElementById('hb-save-day');
    const checkReady = () => { saveBtn.disabled = !(luckVal && changeVal); };
    document.querySelectorAll('.hb-luck').forEach(b => b.onclick = () => {
      luckVal = b.dataset.v;
      document.querySelectorAll('.hb-luck').forEach(x => x.classList.remove('btn-primary'));
      b.classList.add('btn-primary');
      checkReady();
    });
    document.querySelectorAll('.hb-chg').forEach(b => b.onclick = () => {
      changeVal = b.dataset.v;
      document.querySelectorAll('.hb-chg').forEach(x => x.classList.remove('btn-primary'));
      b.classList.add('btn-primary');
      checkReady();
    });

    timer = setInterval(() => {
      secLeft--;
      const el = document.getElementById('hb-sec');
      if (el) el.textContent = `⏳ ${secLeft} ثانیه`;
      if (secLeft <= 0) {
        stopTimer();
        audio.playSfx('click');
        day++;
        render();
      }
    }, 1000);

    saveBtn.onclick = () => {
      stopTimer();
      honestDays++;
      if (!wonToday) lossesWithStar++;
      audio.playSfx('star');
      day++;
      render();
    };
  };
  render();
}

// Chapter 3 Boss: "My Case" — Split Cafe Closure across 4 causes summing to 100% with +/- 5% steppers (Sec 13.4)
function runCh3Boss(assistMode, onDone) {
  const facts = window.GAME_DATA.ch3.boss_facts || [];
  const splits = { luck: 40, self: 35, others: 10, info: 15 };
  const ref = { luck: [30, 50], self: [30, 50], others: [5, 15], info: [10, 25] };
  const rows = [
    { key: 'luck', label: '🎲 شانس (حفاری خیابان)' },
    { key: 'self', label: '🧑 تصمیم خودم' },
    { key: 'others', label: '👥 تصمیم دیگران' },
    { key: 'info', label: '❓ اطلاعات ناقص آن روز' }
  ];

  const render = () => {
    const sum = splits.luck + splits.self + splits.others + splits.info;
    openGameShell({
      cardId: 'boss3',
      taskText: 'سهم هر دلیل رو طوری بچین که جمعش بشه ۱۰۰٪',
      briefText: 'قبلاً می‌گفتی بسته شدن کافه «۱۰۰٪ بدشانسی» بوده! حالا ماجراهای کافه رو بخون و منصفانه بگو چند درصدش شانس بود، چند درصدش تصمیم خودت و چند درصدش بقیه؟',
      step: 1,
      totalSteps: 1,
      domain: 'cafe',
      bodyHtml: `
        ${assistMode ? '<div class="feedback-banner info" style="margin:0;font-size:11.5px">🤝 کمک: هیچ‌کدوم صفر یا ۱۰۰ نیست؛ تقریباً ۴۰٪ شانس و ۴۰٪ تصمیم خودت بوده.</div>' : ''}
        <div class="card-box" style="margin:0;padding:6px 8px;font-size:11px;line-height:1.45">
          ${facts.join('<br/>')}
        </div>
        <div class="compact-list-grid">
          ${rows.map(r => `
            <div class="card-box" style="margin:0;display:flex;justify-content:space-between;align-items:center;gap:4px;padding:6px 8px">
              <strong style="font-size:11.5px">${r.label}</strong>
              <div style="display:flex;align-items:center;gap:4px">
                <button type="button" class="btn btn-sm sp-m" data-k="${r.key}" style="min-width:28px;min-height:28px;padding:0">−</button>
                <b style="min-width:34px;text-align:center;font-size:12px;color:var(--accent-strong)">${splits[r.key]}٪</b>
                <button type="button" class="btn btn-sm sp-p" data-k="${r.key}" style="min-width:28px;min-height:28px;padding:0">+</button>
              </div>
            </div>
          `).join('')}
        </div>
        <div style="text-align:center;font-size:12.5px;font-weight:800;color:${sum === 100 ? '#38c172' : '#f6993f'}">
          جمع فعلی: ${sum}٪ ${sum === 100 ? '✓ عالیه، آماده‌ست' : '(باید بشه ۱۰۰٪)'}
        </div>
      `,
      footerHtml: `<button class="btn game-primary-btn" id="b3-sub" ${sum === 100 ? '' : 'disabled'}>ثبت سهم دلیل‌ها ◀</button>`
    });

    document.querySelectorAll('.sp-m').forEach(b => b.onclick = () => {
      const k = b.dataset.k;
      splits[k] = Math.max(0, splits[k] - 5);
      audio.playSfx('click');
      render();
    });
    document.querySelectorAll('.sp-p').forEach(b => b.onclick = () => {
      const k = b.dataset.k;
      splits[k] = Math.min(100, splits[k] + 5);
      audio.playSfx('click');
      render();
    });

    document.getElementById('b3-sub').onclick = () => {
      const calcPart = (k) => {
        const val = splits[k];
        const [lo, hi] = ref[k];
        if (val >= lo && val <= hi) return 25;
        const dist = val < lo ? (lo - val) : (val - hi);
        return Math.max(0, 25 - 2 * dist);
      };
      const score = Math.round(calcPart('luck') + calcPart('self') + calcPart('others') + calcPart('info'));
      const passed = score >= 55;

      store.state.ch3CafeSplits = { ...splits };
      store.recordBossResult(3, score, passed);

      finishV2Stage({
        chapter: 3,
        stage: 'boss',
        cardId: 'boss3',
        title: 'پرونده‌ی خودم',
        score,
        passed,
        axis: 'SSI',
        reflectionText: `دفتر قدیمی می‌گفت: «همه‌ش بدشانسی بود!» (۱۰۰٪ شانس). تو سهم شانس رو ${splits.luck}٪ و سهم تصمیم خودت رو ${splits.self}٪ دیدی.`,
        revealHtml: passed
          ? `<div class="feedback-banner good" style="margin:0">🗝️ <b>سرنخ ۳ باز شد!</b> جوابت توی دفترت ذخیره شد تا آخر بازی تو برج با بقیه مقایسه کنی.</div>`
          : `<div class="feedback-banner" style="margin:0">واقعیت اینه که هم شانس و هم تصمیم خودت هرکدوم حدود ۳۰ تا ۵۰٪ توی بسته شدن کافه نقش داشتن.</div>`,
        onReplay: () => runCh3Boss(assistMode, onDone),
        onDone
      });
    };
  };
  render();
}
