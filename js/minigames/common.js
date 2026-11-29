// Shared Minigame Helpers, How-To Boxes, Pre/Post Assessment (Form A/B), Plaza Claims Board & 12 Side Quests
import { store, normalizeNum, calcIntervalScore } from '../store.js';
import { createRng } from '../rng.js';
import { audio } from '../audio.js';
import { ui, COIN_HTML } from '../ui.js';

export function howtoBox(text) {
  return `<div class="howto-box"><strong>💡 چطوری بازی کنیم؟</strong> ${text}</div>`;
}

export function renderParallelWorldsGrid(pSuccess, rngLabel = 'worlds') {
  const rng = createRng(rngLabel);
  let greens = 0;
  const cells = [];
  for (let i = 0; i < 100; i++) {
    const win = rng.chance(pSuccess);
    if (win) greens++;
    cells.push(`<div title="${win ? 'موفق' : 'شکست'}" style="width:100%;aspect-ratio:1;border-radius:2px;background:${win ? '#38c172' : '#ef5753'}"></div>`);
  }
  return {
    greens,
    html: `
      <div class="card-box">
        <div style="display:flex;justify-content:space-between;margin-bottom:6px;font-size:13px">
          <span>🌐 اگه این اتفاق ۱۰۰ بار با شانس ${Math.round(pSuccess * 100)}٪ تکرار می‌شد:</span>
          <b>${greens} بار سبز (موفق) / ${100 - greens} بار قرمز (شکست)</b>
        </div>
        <div style="display:grid;grid-template-columns:repeat(20,1fr);gap:2px">${cells.join('')}</div>
      </div>
    `
  };
}

export function finishStageScreen({ chapter, stage, title, score, revealText, extraHtml = '', onDone }) {
  store.recordStageScore(chapter, stage, score);
  const reward = store.grantGamificationReward({
    xp: score >= 70 ? 45 : 25,
    incrementStreak: score >= 70,
    resetStreak: score < 50
  });
  ui.refreshHUD();
  audio.playSfx(score >= 65 ? 'success' : 'click');

  if (reward.rankUp) {
    ui.celebrate(`🎉 ارتقای رتبه! حالا «${reward.newRank.icon} ${reward.newRank.title}» هستی!`);
  } else if (reward.newAchievements.length) {
    const a = reward.newAchievements[0];
    ui.celebrate(`🏆 مدال جدید: ${a.icon} ${a.title}`, `+${a.rewardCoins} سکه جایزه!`);
  }

  const ch = store.state.chapters[chapter];
  const rank = store.getRankInfo();
  const goal = store.getNextGoalInfo();
  const rewardStrip = `
    <div class="reward-strip">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:6px">
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
          <span class="pill-badge pill-good">+${reward.xpGained} XP تجربه</span>
          <span class="rank-chip">${rank.icon} ${rank.title}</span>
          ${reward.streak >= 2 ? `<span class="streak-chip">🔥 ${reward.streak} بردِ پشت‌سرهم!</span>` : ''}
        </div>
        <span style="font-size:12px;color:#b6c2dc">${rank.isMax ? 'رتبه‌ی نهایی' : `${rank.xp}/${rank.nextMinXp} XP`}</span>
      </div>
      <div class="xp-mini-track" style="width:100%;height:8px;margin-bottom:8px">
        <div class="xp-mini-fill" style="width:${rank.pct}%"></div>
      </div>
      ${reward.rankUp ? `<div style="font-size:12.5px;color:#fde68a;margin-bottom:4px">✨ تبریک! به رتبه‌ی ${rank.level} کارآگاهی ارتقا پیدا کردی!</div>` : ''}
      ${reward.newAchievements.map(a => `<div style="font-size:12.5px;color:#86efac;margin-bottom:4px">🏆 مدال تازه باز شد: <b>${a.icon} ${a.title}</b> (+${a.rewardCoins} سکه)</div>`).join('')}
      <div style="font-size:12px;color:#7de2d8">🎯 <strong>قدم بعدی برای کشف راز کافه:</strong> ${goal.text}</div>
    </div>
  `;

  ui.openModal(`
    <div class="modal-header">
      <div>
        <div class="modal-title">${title} — نتیجه‌ی این مرحله</div>
        <div class="modal-subtitle">امتیازت اینجا: ${Math.round(score)} از ۱۰۰ | امتیاز کل فصل ${chapter}: ${ch.dq} (${'★'.repeat(ch.stars)})</div>
      </div>
      <button class="btn btn-sm btn-primary" id="st-done-btn">ادامه ◀</button>
    </div>
    <div class="feedback-banner ${score >= 70 ? 'good' : 'info'}">
      <div style="font-size:16px;font-weight:800;margin-bottom:4px">${score >= 70 ? '✓ آفرین! خیلی دقیق فکر کردی' : '✓ ثبت و تجربه شد'}</div>
      <p>${revealText}</p>
    </div>
    ${rewardStrip}
    ${extraHtml}
    <div style="margin-top:10px">
      <button class="btn btn-primary" id="st-done-btn2">برگشت به سالن</button>
    </div>
  `);
  const close = () => { ui.closeModal(); if (onDone) onDone(); };
  document.getElementById('st-done-btn').onclick = close;
  document.getElementById('st-done-btn2').onclick = close;
}

export function checkAssistOffer(chapter, startFn) {
  const ch = store.state.chapters[chapter];
  if (!ch.assistMode) {
    startFn(false);
    return;
  }
  ui.openModal(`
    <div class="modal-header">
      <div class="modal-title">🤝 ماموریت مرور (حالت راهنما برای فصل ${chapter})</div>
      <button class="btn btn-sm" id="as-cancel">بستن</button>
    </div>
    <div class="feedback-banner info">
      چون ۳ بار قبلی نتیجه کامل نشد، خانم سکه یه راهنمای کمکی برات روشن کرده! با حالت کمکی کارت خیلی آسون‌تر می‌شه تا یاد بگیری (فقط سقف ستاره‌ی این فصل در حالت کمکی ۲★ می‌شه).
    </div>
    <div style="display:flex;gap:10px;margin-top:12px">
      <button class="btn btn-primary" id="as-use">شروع با راهنمای کمکی (آسون‌تر)</button>
      <button class="btn" id="as-normal">تلاش دوباره بدون راهنما</button>
    </div>
  `);
  document.getElementById('as-cancel').onclick = () => ui.closeModal();
  document.getElementById('as-use').onclick = () => startFn(true);
  document.getElementById('as-normal').onclick = () => startFn(false);
}

// Hidden Pre-test (Form A) or Post-test (Form B)
export function runAssessment({ mode, items, onComplete }) {
  let idx = 0;
  const answers = [];
  const isPre = mode === 'pre';

  const render = () => {
    if (idx >= items.length) {
      const scores = store.computeAssessmentScores(answers, items);
      if (isPre) {
        store.state.pretest = { answers, scores, done: true };
        store.state.prologueStage = Math.max(store.state.prologueStage, 2);
      } else {
        store.state.posttest = { answers, scores, done: true };
      }
      store.save();
      ui.closeModal();
      if (onComplete) onComplete(scores);
      return;
    }

    const q = items[idx];
    const headerTitle = isPre
      ? '☕ گپ خوش‌آمدگویی با خانم سکه (بدون نمره و امتحان)'
      : '🎓 سوال‌های آخر بازی (ببینیم چقدر پیشرفت کردی!)';
    const headerSub = isPre
      ? `خانم سکه می‌خواد ببینه الان چطوری فکر می‌کنی — سوال ${idx + 1} از ${items.length}`
      : `ارزیابی پایانی مهارت‌ها — سوال ${idx + 1} از ${items.length}`;

    let bodyHtml = '';
    if (q.type === 'interval') {
      bodyHtml = `
        ${howtoBox('اینجا قرار نیست دقیقاً عدد وسط رو بلد باشی! فقط یه بازه‌ی «از ... تا ...» بنویس که تقریباً مطمئن باشی جواب درست بینش می‌افته. خیلی تنگ بنویسی جا می‌مونه، خیلی گشاد بنویسی بی‌فایده‌ست!')}
        <div class="grid-2">
          <div><label>کمترین حدست (حداقل ${q.unit}):</label><input class="input-field" id="ass-low" placeholder="مثلاً ۳۰" /></div>
          <div><label>بیشترین حدست (حداکثر ${q.unit}):</label><input class="input-field" id="ass-high" placeholder="مثلاً ۱۵۰" /></div>
        </div>
        <button class="btn btn-primary" style="margin-top:12px" id="ass-next-iv">ثبت بازه ◀</button>
      `;
    } else if (q.type === 'confidence') {
      bodyHtml = `
        ${howtoBox('اول بگو به نظرت جمله درسته یا غلط؛ بعد با خط‌کش پایین مشخص کن چند درصد روی حرفت شرط می‌بندی (۵۰٪ یعنی حدس شانسی، ۱۰۰٪ یعنی صددرصد مطمئنم).')}
        <div style="display:flex;gap:10px;margin-bottom:12px">
          ${q.options.map((op, i) => `<button class="btn ass-opt-btn" data-op="${i}">${op}</button>`).join('')}
        </div>
        <div class="slider-row">
          <span>چند درصد مطمئنی؟</span>
          <input type="range" id="ass-conf" min="50" max="100" value="75" />
          <b id="ass-conf-v">75٪</b>
        </div>
        <button class="btn btn-primary" id="ass-next-cf" disabled>ثبت و سوال بعدی ◀</button>
      `;
    } else {
      bodyHtml = `
        <div style="display:flex;flex-direction:column;gap:8px">
          ${q.options.map((op, i) => `<button class="choice-btn ass-ch-btn" data-op="${i}">${op}</button>`).join('')}
        </div>
      `;
    }

    ui.openModal(`
      <div class="modal-header">
        <div>
          <div class="modal-title">${headerTitle}</div>
          <div class="modal-subtitle">${headerSub}</div>
        </div>
        ${isPre ? `<button class="btn btn-sm" id="ass-skip-pre">رد کردن و ورود سریع ⏭️</button>` : ''}
      </div>
      <div class="card-box" style="font-size:15px;line-height:1.8">${q.prompt}</div>
      ${bodyHtml}
    `);

    const skipPreBtn = document.getElementById('ass-skip-pre');
    if (skipPreBtn) {
      skipPreBtn.onclick = () => {
        const baseline = { RI: 50, CAL: 50, SSI: 50, SBI: 50, HBI: 50 };
        store.state.pretest = { answers: [], scores: baseline, done: true };
        store.state.prologueStage = Math.max(store.state.prologueStage, 2);
        store.save();
        audio.playSfx('click');
        ui.closeModal();
        if (onComplete) onComplete(baseline);
      };
    }

    if (q.type === 'interval') {
      document.getElementById('ass-next-iv').onclick = () => {
        const lo = normalizeNum(document.getElementById('ass-low').value);
        const hi = normalizeNum(document.getElementById('ass-high').value);
        if (Number.isNaN(lo) || Number.isNaN(hi)) {
          ui.toast('لطفاً دو تا عدد درست بنویس (با کیبورد فارسی یا انگلیسی فرقی نداره).');
          return;
        }
        answers.push({ low: lo, high: hi });
        audio.playSfx('click');
        idx++;
        render();
      };
    } else if (q.type === 'confidence') {
      let picked = null;
      const rng = document.getElementById('ass-conf');
      const nextBtn = document.getElementById('ass-next-cf');
      rng.oninput = () => { document.getElementById('ass-conf-v').textContent = `${rng.value}٪`; };
      document.querySelectorAll('.ass-opt-btn').forEach(b => {
        b.onclick = () => {
          picked = Number(b.dataset.op);
          document.querySelectorAll('.ass-opt-btn').forEach(x => x.classList.remove('btn-primary'));
          b.classList.add('btn-primary');
          nextBtn.disabled = false;
        };
      });
      nextBtn.onclick = () => {
        answers.push({ selected: picked, conf: Number(rng.value) });
        audio.playSfx('click');
        idx++;
        render();
      };
    } else {
      document.querySelectorAll('.ass-ch-btn').forEach(b => {
        b.onclick = () => {
          answers.push({ selected: Number(b.dataset.op) });
          audio.playSfx('click');
          idx++;
          render();
        };
      });
    }
  };
  render();
}

// Plaza Daily 3 Claims Board from 60 claims
export function openClaimsBoard() {
  const pool = window.GAME_DATA?.claims || [];
  const rng = createRng('plaza_board');
  const picked = rng.shuffle(pool).slice(0, 3);

  const render = (revealedIds = new Set()) => {
    ui.openModal(`
      <div class="modal-header">
        <div>
          <div class="modal-title">📋 تابلوی خبرها و شرط‌های میدان (۳ ادعای تازه)</div>
          <div class="modal-subtitle">روی حرف مردم شرط ببند، در دفترت (J) ثبت کن و اگه درست بود سکه بگیر!</div>
        </div>
        <button class="btn btn-sm" id="cb-close">بستن ✕</button>
      </div>
      ${howtoBox('سه تا از آدم‌های شهر یه ادعا کردن. برای هر کدوم با خط‌کش بگو چند درصد مطمئنی، بعد بزن «درسته» یا «غلطه» تا ۵ سکه شرط ببندی! درست از آب دربیاد ۱۲ سکه می‌گیری.')}
      <div style="display:flex;flex-direction:column;gap:10px">
        ${picked.map(item => {
          const rev = revealedIds.has(item.id);
          return `
            <div class="card-box" style="margin-bottom:0">
              <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px 8px;margin-bottom:6px">
                <span class="pill-badge">گوینده: ${item.npc}</span>
                <span style="font-size:12px;color:#b6c2dc">منبع: ${item.source}</span>
              </div>
              <p style="font-size:15px;font-weight:700;margin-bottom:8px">"${item.claim}"</p>
              ${rev ? `
                <div class="feedback-banner ${item.truth ? 'good' : 'bad'}">
                  <strong>${item.truth ? '✓ ادعاش درست بود' : '✗ ادعاش غلط بود'}</strong> — ${item.explanation}
                </div>
              ` : `
                <div class="slider-row">
                  <span>چند درصد مطمئنی؟</span>
                  <input type="range" id="sl-${item.id}" min="50" max="99" value="75" oninput="document.getElementById('vl-${item.id}').textContent=this.value+'٪'" />
                  <b id="vl-${item.id}">75٪</b>
                </div>
                <div class="claim-bet-actions">
                  <button class="btn btn-sm btn-primary" data-bet="${item.id}" data-guess="1">درسته (شرط ۵ ${COIN_HTML})</button>
                  <button class="btn btn-sm" data-bet="${item.id}" data-guess="0">غلطه (شرط ۵ ${COIN_HTML})</button>
                </div>
              `}
            </div>
          `;
        }).join('')}
      </div>
    `);

    document.getElementById('cb-close').onclick = () => ui.closeModal();
    document.querySelectorAll('[data-bet]').forEach(btn => {
      btn.onclick = () => {
        const id = btn.dataset.bet;
        const guess = Number(btn.dataset.guess);
        const item = picked.find(x => x.id === id);
        const p = Number(document.getElementById(`sl-${id}`).value) / 100;
        const right = (guess === 1 && item.truth) || (guess === 0 && !item.truth);
        store.addBet({ text: item.claim, p, stake: 5, outcome: right ? 1 : 0, chapter: 2 });
        if (right) {
          store.addCoins(12, 'برد شرط میدان');
          audio.playSfx('coin');
          ui.toast('✓ حدست درست درومد! +۱۲ سکه');
        } else {
          audio.playSfx('fail');
          ui.toast('✗ این بار برعکس شد؛ توی دفتر پیش‌بینی‌ها (J) ثبت شد.');
        }
        ui.refreshHUD();
        revealedIds.add(id);
        render(revealedIds);
      };
    });
  };
  render();
}

// All 12 City Side Quests
export function runSideQuest(id) {
  const doneBefore = store.state.sideQuestsDone.includes(id);
  const awardSQ = (coins = 15, msg) => {
    let rew = null;
    if (!doneBefore) {
      store.state.sideQuestsDone.push(id);
      store.addCoins(coins, `ماموریت فرعی ${id}`);
      rew = store.grantGamificationReward({ xp: 20, incrementStreak: true });
    }
    audio.playSfx('coin');
    ui.refreshHUD();
    if (rew?.rankUp) {
      ui.celebrate(`🎉 ارتقای رتبه: ${rew.newRank.icon} ${rew.newRank.title}!`);
    } else if (rew?.newAchievements?.length) {
      const a = rew.newAchievements[0];
      ui.celebrate(`🏆 مدال جدید: ${a.icon} ${a.title}`, `+${a.rewardCoins} سکه`);
    }
    ui.toast(doneBefore ? `${msg} (جایزه‌اش رو قبلاً گرفتی)` : `${msg} (+${coins} سکه و +۲۰ XP)`);
  };

  if (id === 'sq_1_weather') {
    const items = window.GAME_DATA.ch1.side_quests.weather;
    ui.openModal(`
      <div class="modal-header"><div class="modal-title">🌦️ ماموریت شهر: کی بارون رو دقیق‌تر پیش‌بینی می‌کنه؟</div><button class="btn btn-sm" id="sq-c">بستن</button></div>
      ${howtoBox('به حرف ۳ نفر درباره هوای فردا گوش بده و اونی رو انتخاب کن که نه الکی ادعای ۱۰۰٪ می‌کنه و نه کاملاً گنگ حرف می‌زنه.')}
      ${items.map((w, i) => `
        <div class="card-box">
          <strong>${w.name}</strong>
          <div style="font-size:13px;color:#b6c2dc;margin:4px 0">${w.claims.join(' | ')}</div>
          <button class="btn btn-sm btn-primary" data-pick="${i}">این نفر از همه دقیق‌تره</button>
        </div>
      `).join('')}
    `);
    document.getElementById('sq-c').onclick = () => ui.closeModal();
    document.querySelectorAll('[data-pick]').forEach(b => {
      b.onclick = () => {
        const w = items[Number(b.dataset.pick)];
        ui.closeModal();
        if (w.calibrated) awardSQ(15, `✓ درسته! ${w.note}`);
        else ui.toast(`✗ ${w.note}`);
      };
    });
  } else if (id === 'sq_1_bakery') {
    const bk = window.GAME_DATA.ch1.side_quests.bakery;
    ui.openModal(`
      <div class="modal-header"><div class="modal-title">🥖 ماموریت شهر: شایعه‌ی نانوایی</div><button class="btn btn-sm" id="sq-c">بستن</button></div>
      ${howtoBox('شاطر نانوایی خیلی مطمئن حرف می‌زنه! از عینک احتمال (Z) استفاده کن تا ببینی واقعاً تو دلش چند درصد مطمئنه.')}
      <div class="card-box"><p>${bk.rumor}</p></div>
      <button class="btn btn-primary" id="sq-use-z">🔍 نگاه کردن با عینک احتمال (Z)</button>
    `);
    document.getElementById('sq-c').onclick = () => ui.closeModal();
    document.getElementById('sq-use-z').onclick = () => {
      ui.closeModal();
      awardSQ(bk.reward, `🔍 عینک نشون داد توی دلش فقط ${bk.glassConf}٪ مطمئنه، نه صددرصد!`);
    };
  } else if (id === 'sq_2_claim') {
    ui.openModal(`
      <div class="modal-header"><div class="modal-title">🗣️ ماموریت شهر: شرط روی حرف شهروند</div><button class="btn btn-sm" id="sq-c">بستن</button></div>
      ${howtoBox('این شهروند میگه «خط مترو حتماً سر وقت باز میشه». ۳ تا درصد متفاوت توی دفتر پیش‌بینی‌ها (J) ثبت کن تا بعداً ببینی کدومش درست‌تر بود.')}
      <button class="btn btn-primary" id="sq-log3">ثبت ۳ پیش‌بینی آزمایشی (۵۵٪، ۷۰٪، ۸۵٪) در دفتر</button>
    `);
    document.getElementById('sq-c').onclick = () => ui.closeModal();
    document.getElementById('sq-log3').onclick = () => {
      [0.55, 0.70, 0.85].forEach((p, idx) => store.addBet({ text: `ادعای شهروند درباره‌ی مترو (حدس ${idx + 1})`, p, outcome: idx < 2 ? 1 : 0, chapter: 2 }));
      ui.closeModal();
      awardSQ(18, '✓ عالی! هر ۳ تاش رفت توی دفتر پیش‌بینی‌ها (J).');
    };
  } else if (id === 'sq_2_friends') {
    const fn = window.GAME_DATA.ch2.side_quests.friendship_net;
    ui.openModal(`
      <div class="modal-header"><div class="modal-title">⚽ ماموریت شهر: کدوم روایت قابل اعتمادتره؟</div><button class="btn btn-sm" id="sq-c">بستن</button></div>
      ${howtoBox('دو نفر درباره‌ی بازی فوتبال دیشب تعریف می‌کنن. ببین کدومشون با آمار و خونسردی حرف می‌زنه نه با تعصب.')}
      <div class="card-box"><strong>حرف نفر اول:</strong> ${fn.claimA}</div>
      <div class="card-box"><strong>حرف نفر دوم:</strong> ${fn.claimB}</div>
      <div style="display:flex;gap:10px">
        <button class="btn" id="fn-a">نفر اول قابل اعتمادتره</button>
        <button class="btn btn-primary" id="fn-b">نفر دوم (با آمار و بی‌طرف) قابل اعتمادتره</button>
      </div>
    `);
    document.getElementById('sq-c').onclick = () => ui.closeModal();
    document.getElementById('fn-a').onclick = () => { ui.closeModal(); ui.toast('نفر اول زیادی تعصب داره و خیلی مطمئن می‌گه هیچ خطایی نکردیم.'); };
    document.getElementById('fn-b').onclick = () => { ui.closeModal(); awardSQ(15, '✓ آفرین! آمار و لحن آروم قابل اعتمادتره.'); };
  } else if (id === 'sq_3_niki') {
    const sq = window.GAME_DATA.ch3.side_quests.niki;
    ui.openModal(`
      <div class="modal-header"><div class="modal-title">🎲 ماموریت شهر: نیکیِ «همه‌ش مهارته»!</div><button class="btn btn-sm" id="sq-c">بستن</button></div>
      ${howtoBox('نیکی روی یک بار تاس انداختن برنده شده و فکر می‌کنه کارِ هوش خودش بوده! با خط‌کش نشونش بده چقدرش شانس بوده.')}
      <div class="card-box"><p>${sq.text}</p><p style="margin-top:6px"><strong>${sq.prompt}</strong></p></div>
      <div class="slider-row"><span>سهم شانس:</span><input type="range" id="nk-sl" min="0" max="100" value="50" oninput="document.getElementById('nk-v').textContent=this.value+'٪'" /><b id="nk-v">50٪</b></div>
      <button class="btn btn-primary" id="nk-ok">ثبت و گفتن به نیکی</button>
    `);
    document.getElementById('sq-c').onclick = () => ui.closeModal();
    document.getElementById('nk-ok').onclick = () => {
      const val = Number(document.getElementById('nk-sl').value);
      ui.closeModal();
      if (val >= sq.minLuck) awardSQ(15, `✓ ${sq.explanation}`);
      else ui.toast('توی یه بار تاس انداختن سهم شانس خیلی بیشتر از این حرف‌هاست (بالای ۷۰٪)!');
    };
  } else if (id === 'sq_3_bahram') {
    const sq = window.GAME_DATA.ch3.side_quests.bahram;
    ui.openModal(`
      <div class="modal-header"><div class="modal-title">😔 ماموریت شهر: دلداری صادقانه به بهرام</div><button class="btn btn-sm" id="sq-c">بستن</button></div>
      ${howtoBox('بهرام بدشانسی آورده و ناراحته. جمله‌ای رو انتخاب کن که بدون دروغ گفتن و قول الکی، بهش امیدِ منطقی بده.')}
      <div class="card-box"><p>${sq.text}</p></div>
      ${sq.options.map((op, i) => `<button class="choice-btn" style="margin-bottom:8px" data-b="${i}">${op.text}</button>`).join('')}
    `);
    document.getElementById('sq-c').onclick = () => ui.closeModal();
    document.querySelectorAll('[data-b]').forEach(btn => {
      btn.onclick = () => {
        const op = sq.options[Number(btn.dataset.b)];
        ui.closeModal();
        if (op.good) awardSQ(15, `✓ ${op.why}`);
        else ui.toast(`✗ ${op.why}`);
      };
    });
  } else if (id === 'sq_4_advisor') {
    const sq = window.GAME_DATA.ch4.side_quests.advisor;
    const cands = window.GAME_DATA.ch4.candidates;
    const selected = new Set();
    const render = () => {
      ui.openModal(`
        <div class="modal-header"><div class="modal-title">👥 ماموریت شهر: انتخاب گروه مشاور</div><button class="btn btn-sm" id="sq-c">بستن</button></div>
        ${howtoBox('این شهروند فقط با دوستِ همیشه موافقش اومده! براش ۳ تا هم‌تیمی انتخاب کن که اهل نقد و آمار باشن و بتونن ایرادهای کارش رو بگن.')}
        <p style="margin-bottom:8px">${sq.text}</p>
        <div class="grid-3">${cands.map(c => `<button class="btn ${selected.has(c.id)?'btn-primary':''}" data-cid="${c.id}">${c.icon} ${c.name} — ${c.style}</button>`).join('')}</div>
        <button class="btn btn-ok" style="margin-top:12px" id="sq4-sub" ${selected.size!==3?'disabled':''}>تایید ۳ هم‌تیمی</button>
      `);
      document.getElementById('sq-c').onclick = () => ui.closeModal();
      document.querySelectorAll('[data-cid]').forEach(b => b.onclick = () => {
        const cid = b.dataset.cid;
        if (selected.has(cid)) selected.delete(cid); else if (selected.size < 3) selected.add(cid);
        render();
      });
      document.getElementById('sq4-sub').onclick = () => {
        ui.closeModal();
        if (selected.has('sara') && selected.has('niloufar')) awardSQ(20, '✓ آفرین! با سارا و دکتر نیلوفر این تیم حتماً عیب‌های کار رو پیدا می‌کنه.');
        else ui.toast('بهتره حتماً سارا (منتقد رک) و دکتر نیلوفر (متخصص بیرون) رو داخل گروه بذاری.');
      };
    };
    render();
  } else if (id === 'sq_4_echo') {
    ui.openModal(`
      <div class="modal-header"><div class="modal-title">📢 ماموریت شهر: شکستن گروه هم‌فکر</div><button class="btn btn-sm" id="sq-c">بستن</button></div>
      ${howtoBox('همه‌ی آدم‌های این گروه دقیقاً مثل هم فکر می‌کنن و ممکنه یه اشتباه بزرگ رو نبینن. چطور کمکشون می‌کنی؟')}
      <div class="card-box"><p>${window.GAME_DATA.ch4.side_quests.echo.text}</p></div>
      <div style="display:flex;gap:10px">
        <button class="btn" id="ec-1">یک دوستِ موافق دیگه اضافه می‌کنم</button>
        <button class="btn btn-primary" id="ec-2">یک نفر از بیرون با نگاه تازه و آمار ۲۵ اضافه می‌کنم</button>
      </div>
    `);
    document.getElementById('sq-c').onclick = () => ui.closeModal();
    document.getElementById('ec-1').onclick = () => { ui.closeModal(); ui.toast('این کار گروه رو یک‌طرفه‌تر می‌کنه!'); };
    document.getElementById('ec-2').onclick = () => { ui.closeModal(); awardSQ(15, '✓ آفرین! یه صدای بیرونی باعث شد گروه الکی به یه سمت کشیده نشه.'); };
  } else if (id === 'sq_5_box') {
    const sq = window.GAME_DATA.ch5.side_quests.anon_box;
    ui.openModal(`
      <div class="modal-header"><div class="modal-title">📦 ماموریت شهر: صندوق پیشنهادهای بی‌نام</div><button class="btn btn-sm" id="sq-c">بستن</button></div>
      ${howtoBox('اسم نویسنده‌ها پنهانه تا از روی خوش‌اومدن یا بد‌اومدن از کسی تصمیم نگیری. بهترین ایده رو برای شهر انتخاب کن:')}
      ${sq.map((x, i) => `<div class="card-box"><strong>${x.anonTag}:</strong> ${x.idea} <button class="btn btn-sm btn-primary" data-an="${i}">این ایده بهتره</button></div>`).join('')}
    `);
    document.getElementById('sq-c').onclick = () => ui.closeModal();
    document.querySelectorAll('[data-an]').forEach(b => b.onclick = () => {
      const x = sq[Number(b.dataset.an)];
      ui.closeModal();
      if (x.good) awardSQ(18, `✓ آفرین! نویسنده‌اش «${x.author}» بود ولی تو بی‌طرفانه بهترین فکر رو انتخاب کردی.`);
      else ui.toast(`✗ خاموش کردن چراغ راهنما خیلی خطرناکه! (نویسنده: ${x.author}).`);
    });
  } else if (id === 'sq_5_fight') {
    const sq = window.GAME_DATA.ch5.side_quests.friendly_fight;
    ui.openModal(`
      <div class="modal-header"><div class="modal-title">🕊️ ماموریت شهر: آشتی دادن با سوال کنجکاوانه</div><button class="btn btn-sm" id="sq-c">بستن</button></div>
      ${howtoBox('دو نفر دارن دعوا می‌کنن! کدوم جمله کمک می‌کنه به جای لجبازی، دنبال عدد و راه‌حل باشن؟')}
      <div class="card-box"><p>${sq.topic}</p></div>
      <button class="btn" style="margin-bottom:8px;width:100%" id="ff-1">«هردوتون همیشه لجبازید و هیچی نمی‌فهمید!»</button>
      <button class="btn btn-primary" style="width:100%" id="ff-2">${sq.calmOption}</button>
    `);
    document.getElementById('sq-c').onclick = () => ui.closeModal();
    document.getElementById('ff-1').onclick = () => { store.checkTextForSwear('همیشه'); ui.closeModal(); ui.toast('🐱 میو! حمله کردن بحث رو بدتر می‌کنه (-۱ سکه به غلک).'); };
    document.getElementById('ff-2').onclick = () => { ui.closeModal(); awardSQ(18, '✓ عالی! با کنجکاوی و احترام دعوا تبدیل به هم‌فکری شد.'); };
  } else if (id === 'sq_6_exam') {
    const sq = window.GAME_DATA.ch6.side_quests.exam_night;
    ui.openModal(`
      <div class="modal-header"><div class="modal-title">⏳ ماموریت شهر: دانش‌آموز شب امتحان</div><button class="btn btn-sm" id="sq-c">بستن</button></div>
      ${howtoBox('قانون ۱۰-۱۰-۱۰ می‌گه به ۱۰ دقیقه، ۱۰ ماه و ۱۰ سال آینده فکر کن. کدوم گزینه دید واقع‌بینانه‌تری می‌ده؟')}
      <div class="card-box"><p>${sq.text}</p></div>
      ${sq.options.map((op, i) => `<button class="choice-btn" style="margin-bottom:8px" data-ex="${i}">${op}</button>`).join('')}
    `);
    document.getElementById('sq-c').onclick = () => ui.closeModal();
    document.querySelectorAll('[data-ex]').forEach(b => b.onclick = () => {
      ui.closeModal();
      if (Number(b.dataset.ex) === sq.correct) awardSQ(15, '✓ دقیقاً! فکر کردن به آینده کمک می‌کنه استرس امشب رو کنترل کنیم.');
      else ui.toast('این گزینه خیلی اغراق‌آمیز بود!');
    });
  } else if (id === 'sq_6_holder') {
    const sq = window.GAME_DATA.ch6.side_quests.anxious_holder;
    ui.openModal(`
      <div class="modal-header"><div class="modal-title">📉 ماموریت شهر: سرمایه‌گذار نگران</div><button class="btn btn-sm" id="sq-c">بستن</button></div>
      ${howtoBox('این شهروند هر نیم ساعت قیمت‌ها رو چک می‌کنه و استرس می‌گیره. بهترین راه چیه؟')}
      <div class="card-box"><p>${sq.text}</p></div>
      ${sq.options.map((op, i) => `<button class="choice-btn" style="margin-bottom:8px" data-hl="${i}">${op}</button>`).join('')}
    `);
    document.getElementById('sq-c').onclick = () => ui.closeModal();
    document.querySelectorAll('[data-hl]').forEach(b => b.onclick = () => {
      ui.closeModal();
      if (Number(b.dataset.hl) === sq.correct) awardSQ(15, '✓ آفرین! کمتر چک کردن باعث می‌شه کمتر عصبی شی و تصمیم غلط نگیری.');
      else ui.toast('مدام چک کردن فقط استرس رو زیاد می‌کنه.');
    });
  }
}
