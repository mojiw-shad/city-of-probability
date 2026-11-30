// Chapter 1 v2: 1.1 Coach (Swipe), 1.2 Ludo vs TicTacToe, 1.3 Weather App, Boss "Objection!"
import { store, calcBrier } from '../store.js';
import { createRng } from '../rng.js';
import { audio } from '../audio.js';
import { ui } from '../ui.js';
import {
  showConceptCard,
  openGameShell,
  finishV2Stage,
  attachSwipeHandlers,
  renderAnimatedBalls,
  vibrateFeedback,
  checkAssistOffer
} from './common.js';

export function launchCh1Stage(stage, onDone) {
  if (stage === '1.1') {
    showConceptCard('1.1', () => runStage1_1(onDone));
  } else if (stage === '1.2') {
    showConceptCard('1.2', () => runStage1_2(onDone));
  } else if (stage === '1.3') {
    showConceptCard('1.3', () => runStage1_3(onDone));
  } else if (stage === 'boss') {
    checkAssistOffer(1, (assist) => {
      showConceptCard('boss1', () => runCh1Boss(assist, onDone));
    });
  }
}

// 1.1 Coach: 6-card swipe (3 football, 1 market, 1 travel, 1 medical), 100-ball reveal every 3 cards
function runStage1_1(onDone) {
  const pool = window.GAME_DATA.ch1.stage1_cards || [];
  const rng = createRng('ch1_coach');
  const byCat = {
    football: rng.shuffle(pool.filter(x => x.cat === 'football')).slice(0, 3),
    market: rng.shuffle(pool.filter(x => x.cat === 'market')).slice(0, 1),
    travel: rng.shuffle(pool.filter(x => x.cat === 'travel')).slice(0, 1),
    medical: rng.shuffle(pool.filter(x => x.cat === 'medical')).slice(0, 1)
  };
  const deck = rng.shuffle([...byCat.football, ...byCat.market, ...byCat.travel, ...byCat.medical]);

  let idx = 0;
  let correct = 0;
  let outcomeJudgeCount = 0;

  const renderCard = () => {
    if (idx >= deck.length) {
      const score = Math.round((correct / deck.length) * 100);
      finishV2Stage({
        chapter: 1,
        stage: '1.1',
        cardId: '1.1',
        title: 'سرمربی',
        score,
        axis: 'RI',
        reflectionText: `از ۶ پرونده، ${correct} بار تصمیم را درست جدا کردی (${outcomeJudgeCount} بار نتیجه گولت زد).`,
        onReplay: () => runStage1_1(onDone),
        onNext: () => showConceptCard('1.2', () => runStage1_2(onDone)),
        onDone
      });
      return;
    }

    const c = deck[idx];
    const panels = c.panels || ['⚽', '📊', c.outcome ? '✅' : '❌'];
    const labels = ['تصمیم', `شانس ${Math.round(c.p_good * 100)}٪`, c.outcome ? 'نتیجه خوب ✓' : 'نتیجه بد ✗'];

    const shell = openGameShell({
      cardId: '1.1',
      taskText: 'بکش یا بزن: تصمیم خوب بود یا بد؟',
      step: idx + 1,
      totalSteps: deck.length,
      domain: 'football',
      gestureType: 'swipe',
      gestureHint: 'کارت را به راست (تصمیم خوب) یا چپ (تصمیم بد) بکش یا دکمه را بزن',
      bodyHtml: `
        <div class="swipe-card" id="c1-swipe-card">
          <div class="comic-3panel">
            ${panels.map((ico, pi) => `
              <div class="comic-panel">
                <span class="cp-ico">${ico}</span>
                <span>${labels[pi]}</span>
              </div>
            `).join('')}
          </div>
          <p style="font-size:15px;font-weight:700;line-height:1.7;text-align:center">${c.text}</p>
        </div>
        <div id="c1-feedback" class="hidden"></div>
      `,
      footerHtml: `
        <button class="btn game-primary-btn" style="flex:1;background:#38c172" id="c1-good">👉 تصمیم خوب بود</button>
        <button class="btn" style="flex:1;min-height:50px;border-color:#ef5753" id="c1-bad">👈 تصمیم بد بود</button>
      `
    });

    let locked = false;
    const pick = (choice) => {
      if (locked) return;
      locked = true;
      const ok = choice === c.decision_quality;
      if (ok) correct++;
      else outcomeJudgeCount++;
      vibrateFeedback(ok);
      audio.playSfx(ok ? 'success' : 'fail');
      shell.setMeow(ok ? 'شاد' : 'متعجب', ok ? 'دقیق دیدی!' : 'گول نتیجه را نخور');

      document.getElementById('gs-bottom-bar').innerHTML = `
        <button class="btn game-primary-btn" id="c1-next">کارت بعدی ◀</button>
      `;

      const fb = document.getElementById('c1-feedback');
      fb.classList.remove('hidden');
      const showBalls = (idx + 1) % 3 === 0;
      fb.innerHTML = `
        <div class="feedback-banner ${ok ? 'good' : ''}" style="margin:0;${ok ? '' : 'border-right-color:var(--warn)'}">
          <strong>${ok ? '✓ آفرین! گول نتیجه را نخوردی.' : '✗ شانس تصمیم را عوض نمی‌کند.'}</strong>
          شانس واقعی: ${Math.round(c.p_good * 100)}٪.
        </div>
        ${showBalls ? '<div id="c1-balls" style="margin-top:8px"></div>' : ''}
      `;
      if (showBalls) {
        renderAnimatedBalls(c.p_good, document.getElementById('c1-balls'), {
          label: '۱۰۰ بار تکرار همین تصمیم'
        });
      }
      document.getElementById('c1-next').onclick = () => { idx++; renderCard(); };
    };

    attachSwipeHandlers(document.getElementById('c1-swipe-card'), {
      onRight: () => pick('good'),
      onLeft: () => pick('bad')
    });
    document.getElementById('c1-good').onclick = () => pick('good');
    document.getElementById('c1-bad').onclick = () => pick('bad');
  };

  renderCard();
}

// 1.2 Ludo vs Tic-Tac-Toe (Experience 2 mini rounds -> Curated 5 matches -> Confidence Sliders -> 100-match Chart)
function runStage1_2(onDone) {
  const cfg = window.GAME_DATA.ch1.ludo_tictactoe;
  let phase = 'play_ludo'; // play_ludo -> play_tic -> rate -> reveal
  let ludoRolls = 0;
  let ludoPos = 0;
  let tttBoard = Array(16).fill('');
  let tttEnded = false;

  const render = () => {
    if (phase === 'play_ludo') {
      openGameShell({
        cardId: '1.2',
        taskText: 'تاس بینداز و مهره‌ی منچ را حرکت بده',
        step: 1,
        totalSteps: 4,
        domain: 'ludo',
        curated: true,
        gestureType: 'tap',
        gestureHint: 'تاس را لمس کن و ببین چطور شانس همه‌چیز را عوض می‌کند',
        bodyHtml: `
          <div class="concept-card-view">
            <div style="font-size:14px;color:#fde68a">🎲 منچ سریع (با تاس) — حرکت ${ludoRolls} از ۲</div>
            <div style="display:grid;grid-template-columns:repeat(6,1fr);gap:4px;margin:8px 0">
              ${Array.from({ length: 12 }, (_, i) => `
                <div style="height:34px;border-radius:8px;background:${i === ludoPos ? '#f4b942' : '#1e293b'};color:#0f172a;display:flex;align-items:center;justify-content:center;font-weight:800">
                  ${i === ludoPos ? '🔵' : i + 1}
                </div>
              `).join('')}
            </div>
            <div id="ld-msg" style="font-size:13.5px;color:#cbd5e1">تاس را بینداز تا مهره جلو برود!</div>
          </div>
        `,
        footerHtml: `<button class="btn game-primary-btn" id="ld-roll">🎲 انداختن تاس</button>`
      });
      document.getElementById('ld-roll').onclick = () => {
        const rng = createRng('ludo_play', undefined, { curated: false });
        const d = rng.int(1, 6);
        ludoPos = Math.min(11, ludoPos + d);
        ludoRolls++;
        audio.playSfx('click');
        if (ludoRolls >= 2) {
          phase = 'play_tic';
        }
        render();
      };
      return;
    }

    if (phase === 'play_tic') {
      openGameShell({
        cardId: '1.2',
        taskText: 'دوز ۴×۴ (بدون شانس): ۲ حرکت بزن',
        step: 2,
        totalSteps: 4,
        domain: 'ludo',
        curated: true,
        bodyHtml: `
          <div class="concept-card-view">
            <div style="font-size:14px;color:#fde68a">❌⭕ دوز ۴×۴ — جای شانس صفر است!</div>
            <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;max-width:240px;margin:6px auto">
              ${tttBoard.map((v, i) => `
                <button type="button" class="btn ttt-cell" data-i="${i}" style="min-height:46px;font-size:18px;padding:0">${v || '·'}</button>
              `).join('')}
            </div>
            <div style="font-size:12.5px;color:#cbd5e1">روی دو خانه بزن تا تفاوتش را با منچ ببینی</div>
          </div>
        `,
        footerHtml: `<button class="btn game-primary-btn" id="ttt-next" ${tttEnded ? '' : 'disabled'}>دیدن نتیجه‌ی ۵ مسابقه ◀</button>`
      });
      document.querySelectorAll('.ttt-cell').forEach(btn => {
        btn.onclick = () => {
          const i = Number(btn.dataset.i);
          if (tttBoard[i] || tttEnded) return;
          tttBoard[i] = 'X';
          audio.playSfx('click');
          const empty = tttBoard.map((v, k) => v === '' ? k : -1).filter(k => k >= 0);
          if (empty.length) tttBoard[empty[0]] = 'O';
          if (tttBoard.filter(v => v === 'X').length >= 2) tttEnded = true;
          render();
        };
      });
      document.getElementById('ttt-next').onclick = () => { phase = 'rate'; render(); };
      return;
    }

    if (phase === 'rate') {
      openGameShell({
        cardId: '1.2',
        taskText: 'در ۵ مسابقه، بازیکن A در منچ باخت؛ چقدر مطمئنی قوی‌تر است؟',
        step: 3,
        totalSteps: 4,
        domain: 'ludo',
        curated: true,
        gestureType: 'slider',
        gestureHint: 'اسلایدر را بکش و حدست را تنظیم کن',
        bodyHtml: `
          <div class="card-box" style="margin:0">
            <div style="display:flex;justify-content:space-between;margin-bottom:6px">
              <strong>🎲 منچ (۵ بازی):</strong>
              <span>A: ${cfg.ludoSample.aWins} برد | B: ${cfg.ludoSample.bWins} برد</span>
            </div>
            <div class="slider-row">
              <span>احتمال اینکه A قوی‌تر باشد:</span>
              <input type="range" id="s12-l" min="50" max="100" value="55" />
              <b id="s12-lv">55٪</b>
            </div>
          </div>
          <div class="card-box" style="margin:0">
            <div style="display:flex;justify-content:space-between;margin-bottom:6px">
              <strong>⭕ دوز ۴×۴ (۵ بازی):</strong>
              <span>A: ${cfg.ticSample.aWins} برد | B: ${cfg.ticSample.bWins} برد</span>
            </div>
            <div class="slider-row">
              <span>احتمال اینکه A قوی‌تر باشد:</span>
              <input type="range" id="s12-t" min="50" max="100" value="90" />
              <b id="s12-tv">90٪</b>
            </div>
          </div>
        `,
        footerHtml: `<button class="btn game-primary-btn" id="s12-sub">ثبت و دیدن ۱۰۰ مسابقه ◀</button>`
      });
      const slL = document.getElementById('s12-l');
      const slT = document.getElementById('s12-t');
      slL.oninput = () => { document.getElementById('s12-lv').textContent = `${slL.value}٪`; };
      slT.oninput = () => { document.getElementById('s12-tv').textContent = `${slT.value}٪`; };

      document.getElementById('s12-sub').onclick = () => {
        const pL = Number(slL.value) / 100;
        const pT = Number(slT.value) / 100;
        // True A skill advantage is higher in both: pL ref ~ 0.60, pT ref = 1.00
        const b1 = calcBrier(pL, 1);
        const b2 = calcBrier(pT, 1);
        const score = Math.max(0, Math.round(100 * (1 - 2 * (b1 + b2))));

        const rng100 = createRng('ch1_100_sim');
        let aLudo100 = 0;
        for (let i = 0; i < 100; i++) if (rng100.chance(cfg.pLudo)) aLudo100++;

        const revealHtml = `
          <div class="card-box" style="margin:0">
            <div style="font-size:13px;font-weight:700;margin-bottom:6px">📊 ۵ مسابقه در برابر ۱۰۰ مسابقه (A واقعاً قوی‌تر است!):</div>
            <div style="font-size:12.5px;margin-bottom:4px">🎲 منچ: ۵ دست (${cfg.ludoSample.aWins} از ۵) ← در ۱۰۰ دست: <b style="color:#38c172">${aLudo100} از ۱۰۰ برد</b></div>
            <div style="font-size:12.5px">⭕ دوز: ۵ دست (${cfg.ticSample.aWins} از ۵) ← در ۱۰۰ دست: <b style="color:#38c172">۱۰۰ از ۱۰۰ برد</b></div>
          </div>
        `;
        finishV2Stage({
          chapter: 1,
          stage: '1.2',
          cardId: '1.2',
          title: 'منچ در برابر دوز',
          score,
          axis: 'CAL',
          reflectionText: `در منچ ${slL.value}٪ و در دوز ${slT.value}٪ احتمال دادی که A قوی‌تر باشد.`,
          revealHtml,
          onReplay: () => runStage1_2(onDone),
          onNext: () => showConceptCard('1.3', () => runStage1_3(onDone)),
          onDone
        });
      };
    }
  };
  render();
}

// 1.3 Weather App (8 days curated where Ms. Certainty gets 6/8 right, umbrella tap -> pick forecaster -> 100-day chart)
function runStage1_3(onDone) {
  const days = window.GAME_DATA.ch1.weather_app.days || [];
  let dIdx = 0;
  let trustVote = { mr: 0, ms: 0 };
  let stepPhase = 'umbrella'; // umbrella -> result -> final

  const render = () => {
    if (dIdx < days.length) {
      const d = days[dIdx];
      if (stepPhase === 'umbrella') {
        openGameShell({
          cardId: '1.3',
          taskText: `روز ${d.day} از ۸: چتر می‌بری یا نه؟`,
          step: dIdx + 1,
          totalSteps: days.length + 1,
          domain: 'court',
          curated: true,
          bodyHtml: `
            <div class="grid-2">
              <div class="concept-card-view" style="padding:12px">
                <div style="font-size:28px">🌦️</div>
                <strong>آقای باران‌نما</strong>
                <div style="font-size:18px;font-weight:800;color:#4dc0b5">${d.mr}٪ باران</div>
              </div>
              <div class="concept-card-view" style="padding:12px">
                <div style="font-size:28px">☀️⚡</div>
                <strong>خانم قطعی</strong>
                <div style="font-size:18px;font-weight:800;color:#f6993f">${d.ms}٪ حتماً!</div>
              </div>
            </div>
          `,
          footerHtml: `
            <button class="btn game-primary-btn" style="flex:1" id="w-yes">☂️ چتر می‌برم</button>
            <button class="btn" style="flex:1;min-height:50px" id="w-no">نمی‌برم</button>
          `
        });
        const go = () => { stepPhase = 'result'; render(); };
        document.getElementById('w-yes').onclick = () => { audio.playSfx('click'); go(); };
        document.getElementById('w-no').onclick = () => { audio.playSfx('click'); go(); };
        return;
      }

      openGameShell({
        cardId: '1.3',
        taskText: 'امروز کدام هواشناس بهتر پیش‌بینی کرد؟',
        step: dIdx + 1,
        totalSteps: days.length + 1,
        domain: 'court',
        curated: true,
        bodyHtml: `
          <div class="concept-card-view">
            <div style="font-size:40px">${d.rain ? '🌧️' : '☀️'}</div>
            <strong style="font-size:18px">${d.rain ? 'امروز باران بارید!' : 'امروز آفتابی شد!'}</strong>
            <div style="font-size:13px;color:#cbd5e1">باران‌نما گفت: ${d.mr}٪ | خانم قطعی گفت: ${d.ms}٪</div>
          </div>
        `,
        footerHtml: `
          <button class="btn game-primary-btn" style="flex:1" id="w-pick-mr">🌦️ باران‌نما</button>
          <button class="btn" style="flex:1;min-height:50px" id="w-pick-ms">⚡ خانم قطعی</button>
        `
      });
      document.getElementById('w-pick-mr').onclick = () => { trustVote.mr++; dIdx++; stepPhase = 'umbrella'; render(); };
      document.getElementById('w-pick-ms').onclick = () => { trustVote.ms++; dIdx++; stepPhase = 'umbrella'; render(); };
      return;
    }

    openGameShell({
      cardId: '1.3',
      taskText: 'چند درصد احتمال می‌دهی باران‌نما قابل‌اعتمادتر باشد؟',
      step: days.length + 1,
      totalSteps: days.length + 1,
      domain: 'court',
      curated: true,
      bodyHtml: `
        <div class="card-box" style="margin:0">
          <div style="font-size:14px;margin-bottom:8px">بعد از ۸ روز، خانم قطعی ۶ بار «درست» گفت ولی در ۲ روز کاملاً خطا رفت.</div>
          <div class="slider-row">
            <span>اعتماد به آقای باران‌نما:</span>
            <input type="range" id="w-final-sl" min="50" max="100" value="75" />
            <b id="w-final-v">75٪</b>
          </div>
        </div>
      `,
      footerHtml: `<button class="btn game-primary-btn" id="w-done">دیدن نمودار ۱۰۰ روزه ◀</button>`
    });
    const sl = document.getElementById('w-final-sl');
    sl.oninput = () => { document.getElementById('w-final-v').textContent = `${sl.value}٪`; };
    document.getElementById('w-done').onclick = () => {
      const pTrust = Number(sl.value);
      const score = pTrust >= 70 ? 92 : Math.max(40, pTrust);
      // Must be >= 100 days (Sec 11.3 Acceptance)
      const rng100 = createRng('weather_100_days', undefined, { curated: true });
      let rain100 = 0;
      for (let i = 0; i < 100; i++) if (rng100.chance(0.70)) rain100++;

      const revealHtml = `
        <div class="card-box" style="margin:0">
          <div style="font-size:13px;font-weight:700;margin-bottom:6px">📅 آمار واقعی در ۱۰۰ روز:</div>
          <div style="font-size:12.5px">🌦️ آقای باران‌نما (۷۰٪): <b style="color:#38c172">${rain100} روز باران از ۱۰۰ روز</b> (دقیق!)</div>
          <div style="font-size:12.5px;margin-top:4px">⚡ خانم قطعی (۱۰۰٪): فقط <b style="color:#f6993f">${rain100} روز از ۱۰۰ روز</b> باران بود و ${100 - rain100} روز دروغ گفت.</div>
        </div>
      `;
      finishV2Stage({
        chapter: 1,
        stage: '1.3',
        cardId: '1.3',
        title: 'اپ هواشناسی',
        score,
        axis: 'CAL',
        reflectionText: `در ۸ روز ${trustVote.mr} بار به باران‌نما و ${trustVote.ms} بار به خانم قطعی رای دادی و اعتماد نهایی‌ات ${pTrust}٪ بود.`,
        revealHtml,
        onReplay: () => runStage1_3(onDone),
        onNext: () => checkAssistOffer(1, (a) => showConceptCard('boss1', () => runCh1Boss(a, onDone))),
        onDone
      });
    };
  };
  render();
}

// Chapter 1 Boss: "Objection!" — Place pre-decision cards onto Defense Desk + Rate Decision (50-65 ref)
function runCh1Boss(assistMode, onDone) {
  const allEv = window.GAME_DATA.ch1.boss_evidence || [];
  const placed = new Set();
  let objectionShown = false;
  let sliderVal = 55;
  let invalidPlacedCount = 0;

  const render = () => {
    openGameShell({
      cardId: 'boss1',
      taskText: 'مدرک‌های قبل از تصمیم را روی میز دفاع بگذار',
      step: 1,
      totalSteps: 1,
      domain: 'court',
      gestureType: 'tap',
      gestureHint: 'روی مدرک‌های قبل از افتتاح کافه بزن تا روی میز دفاع بروند',
      bodyHtml: `
        ${assistMode ? '<div class="feedback-banner info" style="margin:0">🤝 کمک: ۵ مدرک اول مربوط به پیش از افتتاح هستند.</div>' : ''}
        <div class="grid-2">
          ${allEv.map(ev => {
            const onDesk = placed.has(ev.id);
            return `
              <button type="button" class="btn btn-sm ${onDesk ? 'btn-ok' : ''}" data-ev="${ev.id}" style="justify-content:flex-start;text-align:right">
                ${onDesk ? '✓ روی میز: ' : '+ '}${ev.text}
              </button>
            `;
          }).join('')}
        </div>
        <div class="card-box" style="margin:0">
          <div class="slider-row">
            <span>تصمیمِ روز اول کافه چقدر خوب بود؟</span>
            <input type="range" id="b1-sl" min="0" max="100" value="${sliderVal}" />
            <b id="b1-v">${sliderVal} از ۱۰۰</b>
          </div>
        </div>
      `,
      footerHtml: `<button class="btn game-primary-btn" id="b1-sub">ارائه‌ی دفاع به قاضی ◀</button>`
    });

    const sl = document.getElementById('b1-sl');
    sl.oninput = () => { sliderVal = Number(sl.value); document.getElementById('b1-v').textContent = `${sliderVal} از ۱۰۰`; };

    document.querySelectorAll('[data-ev]').forEach(btn => {
      btn.onclick = () => {
        const id = btn.dataset.ev;
        const ev = allEv.find(x => x.id === id);
        if (!ev) return;
        if (placed.has(id)) {
          placed.delete(id);
          render();
          return;
        }
        // Judge objects 1 time on invalid post-decision card (Sec 11.4 rule 2)
        if (!ev.valid && !objectionShown) {
          objectionShown = true;
          vibrateFeedback(false);
          audio.playSfx('fail');
          ui.toast('⚖️ قاضی حاصلی: اعتراض! این مدرک برای «بعد از تصمیم» است، برمی‌گردد!');
          return;
        }
        if (!ev.valid) invalidPlacedCount++;
        placed.add(id);
        audio.playSfx('click');
        render();
      };
    });

    document.getElementById('b1-sub').onclick = () => {
      // Sec 11.4: 70% card selection accuracy + 30% slider proximity to ref [50..65]
      const validPicked = allEv.filter(x => x.valid && placed.has(x.id)).length;
      const validTotal = allEv.filter(x => x.valid).length;
      const invalidPicked = allEv.filter(x => !x.valid && placed.has(x.id)).length;
      const invalidTotal = allEv.filter(x => !x.valid).length;

      // Acceptance check: only post-decision cards -> <= 30%
      let evAcc = ((validPicked / validTotal) * 0.6 + ((invalidTotal - invalidPicked) / invalidTotal) * 0.4);
      if (validPicked === 0 && invalidPicked > 0) evAcc = 0;

      const dist = sliderVal < 50 ? (50 - sliderVal) : (sliderVal > 65 ? sliderVal - 65 : 0);
      const slScore = Math.max(0, 100 - dist * 2.5);
      const total = Math.round(0.70 * (evAcc * 100) + 0.30 * slScore);
      const passed = validPicked >= 4 && invalidPicked <= 1 && total >= 55;

      store.recordBossResult(1, total, passed);
      finishV2Stage({
        chapter: 1,
        stage: 'boss',
        cardId: 'boss1',
        title: 'باس: اعتراض!',
        score: total,
        passed,
        axis: 'RI',
        reflectionText: `${validPicked} مدرک قبل از تصمیم و ${invalidPicked} مدرک بعد از تصمیم گذاشتی؛ نمره به تصمیم روز اول: ${sliderVal}.`,
        revealHtml: passed
          ? `<div class="feedback-banner good" style="margin:0">🗝️ <b>سرنخ ۱ آزاد شد + عینک احتمال (Z) باز شد!</b> قاضی پذیرفت تصمیم روز اول با ۵۵٪ منطقی بوده.</div>`
          : `<div class="feedback-banner" style="margin:0">فقط ۵ مدرک پیش از افتتاح را انتخاب کن و نمره‌ی منطقی بین ۵۰ تا ۶۵ بده.</div>`,
        onReplay: () => runCh1Boss(assistMode, onDone),
        onDone
      });
    };
  };
  render();
}
