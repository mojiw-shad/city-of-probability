// Prologue v2 (Sec 3.1): 0-15s Station 1-liner -> 15-60s Instant Poker -> 60-90s 100 Balls + First Big Card -> 90s-3m Story Pre-test -> Overworld
import { store } from '../store.js';
import { createRng } from '../rng.js';
import { audio } from '../audio.js';
import { ui } from '../ui.js';
import { HERO_COLORS, HERO_STYLES, getHeroPreviewUrl } from '../pixelArt.js';
import { renderAnimatedBalls, vibrateFeedback } from './common.js';

export function startPrologueFlow(worldEngine) {
  const s = store.state;
  if (s.prologueStage === 0) {
    // 0-15s: Default hero at Station, Ms. Coin 1 sentence -> Immediate Poker (no Character Creator, no exam!)
    ui.showDialogue([
      {
        speaker: 'خانم سکه',
        avatar: 'COIN',
        text: 'کافه‌ات بعد از ۸ ماه بسته شد. ببینیم اشتباه کردی یا بدشانس بودی؟'
      }
    ], () => openProloguePoker(worldEngine));
  } else if (s.prologueStage === 1) {
    runStoryPretest(worldEngine);
  } else {
    ui.toast('از در پایین کتاب‌فروشی وارد میدان شهر شو!');
  }
}

// Instant 15-60s First Interaction + 60-90s First Win & First Big Sentence Card (Sec 3.1)
export function openProloguePoker(worldEngine) {
  store.trackEvent('first_interaction', { stage: 'prologue_poker' });
  ui.openModal(`
    <div class="game-shell">
      <div class="game-top-bar">
        <div class="game-task-line">کار تو: دو آس داری (۸۵٪ شانس). شرط می‌بندی؟</div>
        <button type="button" class="game-exit-mini" id="pk-exit-only">خروج</button>
      </div>
      <div class="game-stage-area">
        <div class="concept-card-view">
          <div style="font-size:52px;letter-spacing:6px">🂡 🃁</div>
          <div style="font-size:20px;font-weight:800;color:var(--accent-strong)">شانس برد تو: ۸۵٪</div>
          <div style="font-size:14px;color:#cbd5e1">روی میز: ۲۰ سکه</div>
        </div>
      </div>
      <div class="game-bottom-bar">
        <button class="btn game-primary-btn" style="flex:2" id="pk-call">شرط ببند (۲۰ سکه) ◀</button>
        <button class="btn" style="flex:1;min-height:50px" id="pk-fold">نه</button>
      </div>
    </div>
  `, 'game', { domain: 'court' });

  document.getElementById('pk-exit-only').onclick = () => ui.closeModal();

  const resolve = (choice) => {
    const rng = createRng('prologue_poker');
    const win = rng.chance(0.85);
    vibrateFeedback(choice === 'call');
    audio.playSfx(choice === 'call' ? 'star' : 'click');

    store.state.prologueCall = choice === 'call' ? 1 : 0;
    store.state.prologueStage = 1;
    if (choice === 'call' && win) store.addCoins(20, 'شرط شروع');
    store.recordSkill('RI', choice === 'call' ? 90 : 40);
    store.unlockCard('1.1');
    store.trackEvent('first_win', { choice, win });
    store.save();
    ui.refreshHUD();

    const msg = choice === 'call'
      ? (win
        ? 'این دست بردی! ولی از همه مهم‌تر: تصمیم ۸۵٪ در درازمدت برنده است.'
        : 'این دست افتاد روی ۱۵٪ بدشانسی! ولی آیا تصمیم ۸۵٪ اشتباه بود؟ نه!')
      : 'انصراف دادی و ۸۵٪ شانس برد را رها کردی.';

    ui.openModal(`
      <div class="game-shell">
        <div class="game-top-bar">
          <div class="game-task-line">نتیجه‌ی ۱۰۰ بار تکرار همین دست</div>
        </div>
        <div class="game-stage-area">
          <div id="pk-balls-host"></div>
          <div class="big-sentence-card">
            <div style="font-size:12px;color:#fde68a">✨ اولین کارت بزرگ تو!</div>
            <div class="big-sentence-text">«نتیجه‌ی بد یعنی تصمیم بد نیست.»</div>
          </div>
          <div class="feedback-banner ${choice === 'call' ? 'good' : 'info'}" style="margin:0">
            ${msg}
          </div>
        </div>
        <div class="game-bottom-bar">
          <button class="btn game-primary-btn" id="pk-to-street">ادامه و ورود به خیابان ◀</button>
        </div>
      </div>
    `, 'game', { domain: 'court' });

    renderAnimatedBalls(0.85, document.getElementById('pk-balls-host'), {
      label: '۱۰۰ دست با دو آس'
    });

    document.getElementById('pk-to-street').onclick = () => {
      audio.playSfx('click');
      runStoryPretest(worldEngine);
    };
  };

  document.getElementById('pk-call').onclick = () => resolve('call');
  document.getElementById('pk-fold').onclick = () => resolve('fold');
}

// 90s-3m: 3-Item Story Pre-test in Street Context (zero exam vibe, silent RI/CAL/HBI baseline)
export function runStoryPretest(worldEngine) {
  const items = window.GAME_DATA?.assessment?.story_pretest || [];
  let idx = 0;
  const answers = [];

  const render = () => {
    if (idx >= items.length) {
      const scores = store.computeAssessmentScores(answers, items);
      store.state.pretest = { answers, scores, done: true };
      Object.entries(scores).forEach(([ax, val]) => {
        if (typeof val === 'number') store.recordSkill(ax, val);
      });
      store.state.prologueDone = true;
      store.state.prologueStage = 2;
      store.state.lastSummary = 'مقدمه‌ی ایستگاه تمام شد و وارد شهر شدی';
      store.grantGamificationReward({ incrementStreak: true });
      store.save();
      ui.closeModal();
      worldEngine.setMap('overworld', 30, 29);
      ui.refreshHUD();
      ui.toast('✨ فلش طلایی روی زمین مسیر دادگاه فصل ۱ را نشان می‌دهد!');
      return;
    }

    const q = items[idx];
    const dots = items.map((_, i) => `<span class="game-dot ${i < idx ? 'done' : (i === idx ? 'active' : '')}"></span>`).join('');

    let actionHtml = '';
    let footerHtml = '';
    if (q.type === 'confidence') {
      actionHtml = `
        <div class="grid-2">
          ${q.options.map((op, oi) => `<button class="btn sp-opt" data-oi="${oi}">${op}</button>`).join('')}
        </div>
        <div class="slider-row">
          <span>چقدر مطمئنی؟</span>
          <input type="range" id="sp-conf" min="50" max="100" value="70" />
          <b id="sp-conf-v">70٪</b>
        </div>
      `;
      footerHtml = `<button class="btn game-primary-btn" id="sp-next" disabled>ثبت و بعدی ◀</button>`;
    } else {
      actionHtml = `
        <div style="display:flex;flex-direction:column;gap:8px">
          ${q.options.map((op, oi) => `<button class="choice-btn sp-ch" data-oi="${oi}">${op}</button>`).join('')}
        </div>
      `;
    }

    ui.openModal(`
      <div class="game-shell">
        <div class="game-top-bar">
          <div class="game-task-line">${q.speaker} (${idx + 1} از ${items.length})</div>
          <div class="game-progress-dots">${dots}</div>
        </div>
        <div class="game-stage-area">
          <div class="concept-card-view" style="text-align:right">
            <p style="font-size:14.5px;line-height:1.65">${q.prompt}</p>
          </div>
          ${actionHtml}
        </div>
        ${footerHtml ? `<div class="game-bottom-bar">${footerHtml}</div>` : ''}
      </div>
    `, 'game', { domain: 'football' });

    if (q.type === 'confidence') {
      let picked = null;
      const rng = document.getElementById('sp-conf');
      const nextBtn = document.getElementById('sp-next');
      rng.oninput = () => { document.getElementById('sp-conf-v').textContent = `${rng.value}٪`; };
      document.querySelectorAll('.sp-opt').forEach(b => {
        b.onclick = () => {
          picked = Number(b.dataset.oi);
          document.querySelectorAll('.sp-opt').forEach(x => x.classList.remove('btn-primary'));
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
      document.querySelectorAll('.sp-ch').forEach(b => {
        b.onclick = () => {
          answers.push({ selected: Number(b.dataset.oi) });
          audio.playSfx('click');
          idx++;
          render();
        };
      });
    }
  };
  render();
}

// Unlocked ONLY after earning 1st Star (Sec 3.1: ظاهر کاراکتر بعد از اولین ستاره)
export function openCharacterCreator(onDone) {
  let name = store.state.playerName || 'مسافر';
  let styleIdx = store.state.heroStyleIdx || 0;
  let colorIdx = store.state.heroColorIdx ?? 7;

  const render = () => {
    const previewUrl = getHeroPreviewUrl(styleIdx, colorIdx);
    ui.openModal(`
      <div class="modal-header">
        <div>
          <div class="modal-title">🎨 ظاهر کاراکترت را بساز</div>
          <div class="modal-subtitle">اسم، مدل مو و رنگ لباس کارآگاهت</div>
        </div>
        <button class="btn btn-sm" id="cc-close">بستن</button>
      </div>
      <div class="grid-2" style="align-items:center">
        <div class="card-box" style="text-align:center;margin-bottom:0">
          <img id="cc-preview" src="${previewUrl}" alt="شخصیت من" style="width:92px;height:122px;object-fit:contain;image-rendering:pixelated;background:#0f172a;border:2px solid var(--accent);border-radius:12px;padding:6px" />
          <div style="margin-top:6px;font-weight:700;color:var(--accent-strong)">${HERO_STYLES[styleIdx]?.name || ''}</div>
        </div>
        <div>
          <div class="card-box">
            <label style="display:block;margin-bottom:6px">اسمت:</label>
            <input class="input-field" id="cc-name" value="${name}" maxlength="20" />
          </div>
          <div class="card-box" style="margin-bottom:0">
            <label style="display:block;margin-bottom:8px">مدل ظاهر:</label>
            <div style="display:flex;gap:6px;flex-wrap:wrap">
              ${HERO_STYLES.map((st, i) => `
                <button class="btn btn-sm ${styleIdx === i ? 'btn-primary' : ''}" data-st="${i}">${st.name}</button>
              `).join('')}
            </div>
          </div>
        </div>
      </div>
      <div class="card-box" style="margin-top:10px">
        <label style="display:block;margin-bottom:8px">رنگ لباس:</label>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          ${HERO_COLORS.map((c, i) => `
            <button data-cl="${i}" aria-label="رنگ ${i + 1}" style="width:36px;height:36px;border-radius:8px;background:${c};border:${colorIdx === i ? '3px solid #fff' : '1px solid #334'};cursor:pointer"></button>
          `).join('')}
        </div>
      </div>
      <button class="btn btn-primary" style="width:100%" id="cc-start">ذخیره ظاهر کاراکتر ◀</button>
    `);

    document.getElementById('cc-close').onclick = () => ui.closeModal();
    document.getElementById('cc-name').oninput = (e) => { name = e.target.value; };
    document.querySelectorAll('[data-st]').forEach(b => {
      b.onclick = () => { styleIdx = Number(b.dataset.st); render(); };
    });
    document.querySelectorAll('[data-cl]').forEach(b => {
      b.onclick = () => { colorIdx = Number(b.dataset.cl); render(); };
    });
    document.getElementById('cc-start').onclick = () => {
      store.state.playerName = name.trim() || 'مسافر';
      store.state.heroStyleIdx = styleIdx;
      store.state.heroColorIdx = colorIdx;
      store.state.characterCustomized = true;
      store.save();
      audio.playSfx('success');
      ui.closeModal();
      ui.toast('✓ ظاهر جدید ذخیره شد!');
      if (onDone) onDone();
    };
  };
  render();
}
