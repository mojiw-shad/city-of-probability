// DOM UI Manager v2: Persistent Objective HUD, Full-Screen Game Shell, ? Drawer, Codex (32 Cards), Caseboard & Real 5-Axis Report
import { store, COSMETICS, MYSTERY_CLUES, SPECIAL_CARDS, calcCAL, detectSwearWord } from './store.js';
import { getSeedLog } from './rng.js';
import { audio } from './audio.js';
import { MAPS } from './worldData.js';
import { SPRITES, drawCharacter, drawMeow } from './pixelArt.js';

export const COIN_HTML = '<span class="coin-icon" aria-hidden="true"></span>';
export const GAME_SHARE_URL = 'https://city-of-probability.nova-6b8927.workers.dev/';

export const AXIS_LABELS = [
  { key: 'RI', short: 'جدا کردن شانس از تصمیم', full: 'نتیجه را با اطلاعات همان روز بسنج' },
  { key: 'CAL', short: 'حدس درصدی', full: 'اطمینان دقیق و بازه‌ی عددی' },
  { key: 'SSI', short: 'انصاف با خودم', full: 'شک به بردهای خود و بخش‌پذیری علت' },
  { key: 'SBI', short: 'جدا کردن پیام از گوینده', full: 'گوش دادن به نقد صادقانه بدون تعصب' },
  { key: 'HBI', short: 'یادآوری درست قبل از نتیجه', full: 'تصور شکست و قانون خروج پیش از هیجان' }
];

export const ui = {
  activeModalType: null,
  modalLayer: () => document.getElementById('modal-layer'),
  modalCard: () => document.getElementById('modal-card'),
  dialogueLayer: () => document.getElementById('dialogue-layer'),

  isModalOpen() {
    const l = this.modalLayer();
    return !!l && !l.classList.contains('hidden');
  },

  isDialogueOpen() {
    const l = this.dialogueLayer();
    return !!l && !l.classList.contains('hidden');
  },

  advanceDialogue() {
    const nextBtn = document.getElementById('dlg-next-btn');
    if (nextBtn && !nextBtn.classList.contains('hidden')) {
      nextBtn.click();
      return true;
    }
    return false;
  },

  pickDialogueChoice(index) {
    const btns = document.querySelectorAll('#dlg-choices .choice-btn');
    if (btns[index]) {
      btns[index].click();
      return true;
    }
    return false;
  },

  toast(msg) {
    const stack = document.getElementById('toast-stack');
    if (!stack) return;
    const div = document.createElement('div');
    div.className = 'toast';
    div.textContent = msg;
    stack.appendChild(div);
    setTimeout(() => div.remove(), 3800);
  },

  celebrate(title, subtitle = '') {
    this.toast(subtitle ? `${title} — ${subtitle}` : title);
    if (store.state.settings.reducedMotion) return;
    const burst = document.createElement('div');
    burst.className = 'confetti-burst';
    const colors = ['#f4b942', '#38bdf8', '#22c55e', '#f472b6', '#a855f7'];
    for (let i = 0; i < 20; i++) {
      const dot = document.createElement('span');
      dot.className = 'confetti-dot';
      dot.style.left = `${10 + Math.random() * 80}%`;
      dot.style.background = colors[i % colors.length];
      dot.style.animationDelay = `${(Math.random() * 0.25).toFixed(2)}s`;
      burst.appendChild(dot);
    }
    document.body.appendChild(burst);
    setTimeout(() => burst.remove(), 1400);
  },

  refreshHUD() {
    const s = store.state;
    const map = MAPS[s.worldPos?.map || 'station'] || MAPS.station;
    const hud = document.getElementById('hud');
    if (hud) hud.classList.remove('hidden');

    const elLoc = document.getElementById('hud-location');
    if (elLoc) elLoc.textContent = `📍 ${map.name}`;
    const elCoins = document.getElementById('val-coins');
    if (elCoins) elCoins.textContent = String(s.coins);
    const elStars = document.getElementById('val-stars');
    if (elStars) elStars.textContent = String(store.getTotalStars());
    const cluesCount = (s.memoryShards || []).length;
    const elClues = document.getElementById('val-clues');
    if (elClues) elClues.textContent = String(cluesCount);
    const elTilt = document.getElementById('val-tilt');
    if (elTilt) elTilt.textContent = String(s.tilt);
    const fillTilt = document.getElementById('tilt-fill');
    if (fillTilt) fillTilt.style.width = `${s.tilt}%`;
    const elJar = document.getElementById('val-jar');
    if (elJar) elJar.textContent = String(s.jarCount);

    // Hide tools not yet unlocked (Sec 3.4)
    ['Z', 'J', 'B', 'H', 'N', 'T'].forEach(code => {
      const btn = document.getElementById(`btn-tool-${code}`);
      if (!btn) return;
      const unlocked = (s.unlockedTools || []).includes(code) || s.settings.qaMode;
      btn.classList.toggle('hidden', !unlocked);
    });

    const muteBtn = document.getElementById('btn-mute');
    if (muteBtn) muteBtn.textContent = (s.settings.musicMute && s.settings.sfxMute) ? '🔇' : '🔊';

    const strip = document.getElementById('quest-strip');
    if (strip) {
      strip.classList.remove('hidden');
      const goal = store.getNextGoalInfo();
      strip.innerHTML = `
        <div class="quest-strip-left">
          <span class="rank-chip" title="هدف همیشگی">🎯 ${goal.text}</span>
          <span class="quest-hook">${goal.fullText || ''}</span>
        </div>
        <div class="quest-strip-right">
          <span style="font-size:11.5px;color:#fde68a;white-space:nowrap">🗝️ پرونده‌ی کافه: ${cluesCount} از ۶ سرنخ</span>
          <span class="pill-badge" style="padding:2px 8px;font-size:11px">🏆 پرونده</span>
        </div>
      `;
    }
  },

  openModal(html, modalType = 'gameplay', opts = {}) {
    this.dialogueLayer()?.classList.add('hidden');
    document.getElementById('help-drawer-backdrop')?.remove();
    const layer = this.modalLayer();
    const card = this.modalCard();
    if (!layer || !card) return;
    if (document.activeElement && typeof document.activeElement.blur === 'function') {
      document.activeElement.blur();
    }
    this.activeModalType = modalType;
    if (opts.domain) card.setAttribute('data-domain', opts.domain);
    else card.removeAttribute('data-domain');
    card.innerHTML = html;

    if (modalType === 'gameplay') {
      const hasClose = card.querySelector('[id$="-close"], [id$="-cancel"], #st-done-btn, #sq-c, .modal-exit-btn');
      if (!hasClose) {
        const exitBtn = document.createElement('button');
        exitBtn.id = 'modal-auto-exit';
        exitBtn.className = 'btn btn-sm modal-exit-btn';
        exitBtn.title = 'خروج از ماموریت (Esc)';
        exitBtn.textContent = '✕ خروج';
        exitBtn.onclick = () => {
          audio.playSfx('click');
          this.closeModal();
        };
        const hdr = card.querySelector('.modal-header');
        if (hdr) hdr.appendChild(exitBtn);
        else {
          const bar = document.createElement('div');
          bar.className = 'modal-exit-bar';
          bar.appendChild(exitBtn);
          card.prepend(bar);
        }
      }
    }

    layer.classList.toggle('tour-mode', modalType === 'tour');
    layer.classList.toggle('game-shell-mode', modalType === 'game');
    layer.classList.remove('hidden');
  },

  closeModal() {
    document.querySelectorAll('.tour-highlight').forEach(el => el.classList.remove('tour-highlight'));
    document.getElementById('help-drawer-backdrop')?.remove();
    const layer = this.modalLayer();
    const card = this.modalCard();
    layer?.classList.remove('tour-mode', 'game-shell-mode');
    card?.removeAttribute('data-domain');
    layer?.classList.add('hidden');
    this.activeModalType = null;
  },

  // Bottom-sheet '?' drawer (Sec 5.3, <=60 words, never opens automatically)
  openHelpDrawer(cardId, curated = false) {
    document.getElementById('help-drawer-backdrop')?.remove();
    const cards = window.GAME_DATA?.concepts?.cards || [];
    const card = cards.find(c => c.id === cardId);
    if (!card) return;
    store.trackEvent('info_open', { cardId });
    store.save();

    const backdrop = document.createElement('div');
    backdrop.id = 'help-drawer-backdrop';
    backdrop.className = 'help-drawer-backdrop';
    backdrop.innerHTML = `
      <div class="help-drawer" role="dialog" aria-label="راهنمای بیشتر">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
          <strong style="color:var(--accent-strong);font-size:15px">${card.icon} ${card.faName}</strong>
          <button type="button" class="btn btn-sm" id="hd-close">بستن ✕</button>
        </div>
        <div class="concept-pill-row"><b>قانون:</b> ${card.help?.rule || card.rule}</div>
        <div class="concept-pill-row"><b>مثال:</b> ${card.help?.example || card.example}</div>
        <div class="concept-pill-row"><b>چرا مهم است؟</b> ${card.help?.why || card.tool}</div>
        ${(curated && card.curatedNote) ? `<div class="feedback-banner info" style="margin:0;font-size:12.5px">🎯 <b>درباره‌ی این نمونه:</b> ${card.curatedNote}</div>` : ''}
      </div>
    `;
    document.body.appendChild(backdrop);
    backdrop.onclick = (e) => {
      if (e.target === backdrop) backdrop.remove();
    };
    document.getElementById('hd-close').onclick = () => backdrop.remove();
  },

  renderSkillBarsHtml() {
    const skills = store.getAllRealSkills();
    return `
      <div class="skill-bars-wrap">
        ${AXIS_LABELS.map(a => {
          const val = skills[a.key];
          const hasData = typeof val === 'number';
          return `
            <div class="skill-bar-row">
              <span class="skill-bar-label">${a.short}</span>
              <div class="skill-bar-track">
                <div class="skill-bar-fill" style="width:${hasData ? val : 0}%"></div>
              </div>
              <span class="skill-bar-num">${hasData ? val : '؟'}</span>
            </div>
          `;
        }).join('')}
      </div>
    `;
  },

  showReturnCard(onContinue) {
    const goal = store.getNextGoalInfo();
    const s = store.state;
    const prevTxt = s.lastSummary || 'تازه وارد شهر احتمال شدی';
    this.openModal(`
      <div class="modal-header">
        <div class="modal-title">👋 خوش برگشتی، ${s.playerName}!</div>
        <button class="btn btn-sm" id="ret-close">بستن</button>
      </div>
      <div class="card-box" style="font-size:14px;line-height:1.9">
        <div>⏮️ <b>قبلاً:</b> ${prevTxt}</div>
        <div style="margin-top:6px;color:#fde68a">⏭️ <b>حالا:</b> ${goal.fullText}</div>
      </div>
      <button class="btn btn-primary" style="width:100%" id="ret-go">بزن بریم سر هدف بعدی ◀</button>
    `, 'return');
    document.getElementById('ret-close').onclick = () => this.closeModal();
    document.getElementById('ret-go').onclick = () => {
      this.closeModal();
      if (onContinue) onContinue(goal);
    };
  },

  copyGameLink() {
    const okMsg = '✓ لینک بازی کپی شد! حالا می‌تونی برای دوستات بفرستی.';
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(GAME_SHARE_URL)
        .then(() => this.toast(okMsg))
        .catch(() => {
          const inp = document.createElement('input');
          inp.value = GAME_SHARE_URL;
          document.body.appendChild(inp);
          inp.select();
          try { document.execCommand('copy'); } catch { /* ignore */ }
          inp.remove();
          this.toast(okMsg);
        });
    } else {
      const inp = document.createElement('input');
      inp.value = GAME_SHARE_URL;
      document.body.appendChild(inp);
      inp.select();
      try { document.execCommand('copy'); } catch { /* ignore */ }
      inp.remove();
      this.toast(okMsg);
    }
  },

  async shareGame() {
    const shareData = {
      title: 'City of Bets — شهر احتمال',
      text: 'من بازی «شهر احتمال» (بر مبنای کتاب معروف Thinking in Bets خانم آنی دوک) رو بازی کردم! با مینی‌گیم‌های جذاب یکی از مهم‌ترین مهارت‌های تصمیم‌گیری زندگی رو یاد می‌ده. تو هم رایگان امتحانش کن:',
      url: GAME_SHARE_URL
    };
    if (navigator.share) {
      try {
        await navigator.share(shareData);
        return;
      } catch (e) {
        if (e?.name === 'AbortError') return;
      }
    }
    this.copyGameLink();
  },

  getBookCreditShareHtml() {
    return `
      <div class="book-credit-card">
        <div class="book-credit-title">📚 برگرفته از کتاب معروف «Thinking in Bets» اثر خانم آنی دوک (Annie Duke)</div>
        <p style="font-size:13px;line-height:1.8;color:#e2e8f0;margin-bottom:8px">
          با تموم کردن این شهر، تو عملاً همه‌ی مفاهیمِ اصلی این کتاب — یعنی قضاوت نکردن از روی شانسِ آخر، حرف زدن با درصد، تفکیک شانس از مهارت، مشورت بی‌تعارف و نقشه کشیدن قبل از تصمیم — رو توی عمل تجربه کردی و یاد گرفتی!
        </p>
        <p style="font-size:12.5px;line-height:1.7;color:#fde68a;margin-bottom:10px">
          💡 اگه نکته‌ی تازه‌ای یاد گرفتی و فکر می‌کنی برای بقیه هم مفیده، می‌تونی لینک بازی رو با دوستات به اشتراک بذاری تا اون‌ها هم رایگان تجربه‌اش کنن:
        </p>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button class="btn btn-sm btn-primary" style="flex:1" data-share-game>📤 اشتراک‌گذاری با دوستان (Share)</button>
          <button class="btn btn-sm" data-copy-link>📋 کپی لینک بازی</button>
        </div>
        <div class="share-link-box">${GAME_SHARE_URL}</div>
      </div>
    `;
  },

  bindShareButtons(root = document) {
    root.querySelectorAll('[data-share-game]').forEach(btn => {
      btn.onclick = () => {
        audio.playSfx('click');
        this.shareGame();
      };
    });
    root.querySelectorAll('[data-copy-link]').forEach(btn => {
      btn.onclick = () => {
        audio.playSfx('click');
        this.copyGameLink();
      };
    });
  },

  // Just-in-time gesture hints replaced the old multi-step tour in v2 (Sec 3.5)
  startQuickTour(onDone) {
    store.state.tourDone = true;
    store.save();
    if (onDone) onDone();
  },

  // Linear Dialogue Engine (max 4 choices, silent Swear Jar detection, Meow tip)
  showDialogue(steps, onDone) {
    let idx = 0;
    const layer = this.dialogueLayer();
    const spk = document.getElementById('dlg-speaker');
    const av = document.getElementById('dlg-avatar');
    const txt = document.getElementById('dlg-text');
    const choicesBox = document.getElementById('dlg-choices');
    const hint = document.getElementById('dlg-hint');
    const nextBtn = document.getElementById('dlg-next-btn');
    const meowBtn = document.getElementById('dlg-meow-btn');

    const renderStep = () => {
      const step = steps[idx];
      if (!step) {
        layer.classList.add('hidden');
        if (onDone) onDone();
        return;
      }
      spk.textContent = step.speaker || 'راوی';
      if (step.avatar === '🪙' || step.avatar === 'COIN') {
        av.innerHTML = '<span class="coin-icon coin-lg" aria-hidden="true"></span>';
      } else {
        av.textContent = step.avatar || '💬';
      }
      txt.textContent = step.text;
      hint.textContent = `${idx + 1} از ${steps.length}`;
      choicesBox.innerHTML = '';

      if (step.meowTip) {
        meowBtn.classList.remove('hidden');
        meowBtn.onclick = () => {
          audio.playSfx('meow');
          this.toast(`🐱 میو: ${step.meowTip}`);
        };
      } else {
        meowBtn.classList.add('hidden');
      }

      if (step.choices && step.choices.length) {
        nextBtn.classList.add('hidden');
        const showCh6Cat = store.state.chapters[6].bossDone || Object.keys(store.state.chapters[6].stages).length > 0;
        step.choices.slice(0, 4).forEach(ch => {
          const b = document.createElement('button');
          b.className = 'choice-btn';
          const hasSwear = !!detectSwearWord(ch.text);
          b.textContent = (showCh6Cat && hasSwear) ? `🐱 ${ch.text}` : ch.text;
          b.onclick = () => {
            audio.playSfx('click');
            const sw = store.checkTextForSwear(ch.text);
            if (sw) audio.playSfx('meow');
            if (ch.onPick) ch.onPick();
            idx++;
            renderStep();
          };
          choicesBox.appendChild(b);
        });
      } else {
        nextBtn.classList.remove('hidden');
        nextBtn.onclick = () => {
          audio.playSfx('click');
          idx++;
          renderStep();
        };
      }
      layer.classList.remove('hidden');
    };

    renderStep();
  },

  // Bet Journal (J) with Filters + Belief Return (Ch3+)
  openJournal() {
    store.resolvePendingBets();
    let filter = 'all';
    const render = () => {
      const bets = store.state.bets;
      const dueReturn = store.getDueReturnBets();
      const filtered = bets.filter(b => {
        if (filter === 'true') return b.outcome === 1;
        if (filter === 'false') return b.outcome === 0;
        if (filter === 'pending') return b.outcome === null;
        return true;
      });
      const calScore = calcCAL(bets);

      this.openModal(`
        <div class="modal-header">
          <div>
            <div class="modal-title">📒 دفتر پیش‌بینی‌ها و شرط‌ها (دقت حدس درصدها: ${calScore} از ۱۰۰)</div>
            <div class="modal-subtitle">اینجا همه‌ی پیش‌بینی‌های درصدیت جمع می‌شن تا بعداً ببینی چقدر حدس‌هات دقیق بودن</div>
          </div>
          <button class="btn btn-sm" id="j-close">بستن ✕</button>
        </div>

        <div class="howto-box">
          <strong>چطوری کار می‌کنه؟</strong> هر وقت توی شهر یا مراحل حدس می‌زنی یه اتفاق چند درصد احتمال داره بیفته، اینجا ثبت می‌شه. نمره‌ی بالا یعنی وقتی می‌گی «۷۰٪ مطمئنم»، واقعاً از هر ۱۰ بار حدود ۷ بار درست از آب درومده!
        </div>

        ${dueReturn.length ? `
          <div class="feedback-banner info">
            <strong>🔁 یادآوری یه پیش‌بینی قدیمی:</strong> نتیجه‌ی این مورد مشخص شده! با چیزهایی که الان می‌دونی، هنوز همون درصد رو می‌دی یا می‌خوای عددش رو اصلاح کنی؟
            <div style="margin-top:8px">
              <div style="font-weight:700">"${dueReturn[0].text}"</div>
              <div style="font-size:13px;color:#b6c2dc">حدس قبلی تو: ${Math.round(dueReturn[0].p * 100)}٪ | اتفاقی که افتاد: ${dueReturn[0].outcome === 1 ? '✓ درست از آب درآمد' : '✗ رخ نداد'}</div>
              <div class="slider-row">
                <input type="range" id="j-upd-p" min="5" max="95" value="${Math.round(dueReturn[0].p * 100)}" />
                <b id="j-upd-val">${Math.round(dueReturn[0].p * 100)}٪</b>
              </div>
              <button class="btn btn-primary btn-sm" id="j-upd-save">ثبت عدد جدید (+۵ سکه)</button>
            </div>
          </div>
        ` : ''}

        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px">
          <button class="btn btn-sm ${filter==='all'?'btn-primary':''}" data-jf="all">همه (${bets.length})</button>
          <button class="btn btn-sm ${filter==='true'?'btn-primary':''}" data-jf="true">درست درومد (${bets.filter(b=>b.outcome===1).length})</button>
          <button class="btn btn-sm ${filter==='false'?'btn-primary':''}" data-jf="false">غلط درومد (${bets.filter(b=>b.outcome===0).length})</button>
          <button class="btn btn-sm ${filter==='pending'?'btn-primary':''}" data-jf="pending">هنوز معلوم نیست (${bets.filter(b=>b.outcome===null).length})</button>
        </div>

        <div class="card-box">
          <strong>➕ یه پیش‌بینی از خودت بنویس:</strong>
          <div style="display:flex;gap:8px;margin-top:8px;flex-wrap:wrap">
            <input class="input-field" id="j-new-text" placeholder="مثلاً: تیم مدرسه‌مون بازی این هفته رو می‌بره..." style="flex:2 1 140px;min-width:140px" />
            <input class="input-field" id="j-new-p" type="number" min="50" max="99" value="70" style="width:90px" title="احتمال بین ۵۰ تا ۹۹ درصد" />
            <button class="btn btn-ok btn-sm" id="j-add-btn">ثبت پیش‌بینی</button>
          </div>
        </div>

        <div style="display:flex;flex-direction:column;gap:8px;max-height:38vh;overflow-y:auto">
          ${filtered.length ? filtered.map(b => `
            <div class="card-box" style="margin-bottom:0;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px">
              <div style="min-width:0;flex:1 1 180px">
                <div style="font-weight:700">${b.text}</div>
                <div style="font-size:12px;color:#b6c2dc">درصد تو: ${Math.round(b.p * 100)}٪ ${b.stake ? `| سکه‌ی شرط: ${b.stake}` : ''}</div>
              </div>
              <span class="pill-badge ${b.outcome === 1 ? 'pill-good' : b.outcome === 0 ? 'pill-bad' : ''}">
                ${b.outcome === 1 ? '✓ درست' : b.outcome === 0 ? '✗ نادرست' : '⏳ نامعلوم'}
              </span>
            </div>
          `).join('') : '<div class="card-box">هنوز چیزی توی این بخش ثبت نشده!</div>'}
        </div>
      `, 'journal');

      document.getElementById('j-close').onclick = () => this.closeModal();
      document.querySelectorAll('[data-jf]').forEach(btn => {
        btn.onclick = () => { filter = btn.dataset.jf; render(); };
      });
      const updRange = document.getElementById('j-upd-p');
      if (updRange) {
        updRange.oninput = () => { document.getElementById('j-upd-val').textContent = `${updRange.value}٪`; };
        document.getElementById('j-upd-save').onclick = () => {
          dueReturn[0].p = Number(updRange.value) / 100;
          dueReturn[0].reviewed = true;
          store.addCoins(5, 'بازبینی منطقی باور');
          audio.playSfx('coin');
          this.toast('به‌روزرسانی منطقی باور ثبت شد (+۵ سکه)');
          this.refreshHUD();
          render();
        };
      }
      document.getElementById('j-add-btn').onclick = () => {
        const txt = document.getElementById('j-new-text').value.trim();
        const pv = Math.max(50, Math.min(99, Number(document.getElementById('j-new-p').value) || 70));
        if (!txt) return;
        const sw = store.checkTextForSwear(txt);
        if (sw) this.toast(`🐱 میو! کلمه‌ی قطعی «${sw}» دیده شد (-۱ سکه به غلک)`);
        store.addBet({ text: txt, p: pv / 100, stake: 0, chapter: 2 });
        audio.playSfx('coin');
        render();
      };
    };
    render();
  },

  openGuideCards() {
    this.openCodex();
  },

  // Codex (Sec 5.2): 32 Concept Cards + Special Cards + Spaced Repetition 'کارت امروز'
  openCodex() {
    const allCards = window.GAME_DATA?.concepts?.cards || [];
    const qa = !!store.state.settings.qaMode;
    const unlockedIds = qa ? allCards.map(c => c.id) : (store.state.codexUnlocked || []);
    const unlockedCards = allCards.filter(c => unlockedIds.includes(c.id));
    let activeCard = null;
    let quizDone = false;

    const pickTodayCard = unlockedCards.length
      ? unlockedCards[(store.state.stepCounter || 0) % unlockedCards.length]
      : null;

    const render = () => {
      if (activeCard) {
        store.trackEvent('card_flip', { cardId: activeCard.id });
        this.openModal(`
          <div class="modal-header">
            <div>
              <div class="modal-title">${activeCard.icon} ${activeCard.faName}</div>
              <div class="modal-subtitle concept-en-sub">${activeCard.enName}</div>
            </div>
            <button class="btn btn-sm" id="cx-back">برگشت به فهرست ◀</button>
          </div>
          <div class="big-sentence-card">
            <div style="font-size:38px">${activeCard.icon}</div>
            <div class="big-sentence-text">«${activeCard.bigSentence}»</div>
            <div style="font-size:12.5px;color:#cbd5e1;margin-top:6px">${activeCard.rule}</div>
          </div>
          <div class="concept-pill-row" style="margin-top:10px"><b>مثال:</b> ${activeCard.example}</div>
          <div class="concept-pill-row" style="margin-top:6px"><b>دام:</b> ${activeCard.trap}</div>
          <div class="concept-pill-row" style="margin-top:6px;border-right:3px solid #38c172"><b>همین هفته:</b> ${activeCard.thisWeek}</div>
        `, 'guides');
        document.getElementById('cx-back').onclick = () => { activeCard = null; render(); };
        return;
      }

      const pct = allCards.length ? Math.round((unlockedCards.length / allCards.length) * 100) : 0;
      const specDone = store.state.achievements || [];

      this.openModal(`
        <div class="modal-header">
          <div>
            <div class="modal-title">🃏 مجموعه‌ی کارت‌های کتاب (کدکس)</div>
            <div class="modal-subtitle">تکمیل شده: <b>${unlockedCards.length} از ${allCards.length}</b></div>
          </div>
          <button class="btn btn-sm" id="gc-close">بستن ✕</button>
        </div>

        <div class="xp-mini-track" style="width:100%;height:10px;margin-bottom:12px">
          <div class="xp-mini-fill" style="width:${pct}%"></div>
        </div>

        ${pickTodayCard && pickTodayCard.reviewQ && !quizDone ? `
          <div class="card-box" style="border-color:var(--accent)">
            <div style="font-size:12px;color:#fde68a;margin-bottom:4px">🔁 کارت امروز (مرور ۱۰ ثانیه‌ای: ${pickTodayCard.faName})</div>
            <div style="font-size:13.5px;font-weight:700;margin-bottom:8px">${pickTodayCard.reviewQ.q}</div>
            <div style="display:flex;gap:8px;flex-wrap:wrap">
              ${pickTodayCard.reviewQ.options.map((op, oi) => `
                <button class="btn btn-sm cx-q-btn" style="flex:1" data-oi="${oi}">${op}</button>
              `).join('')}
            </div>
          </div>
        ` : ''}

        <div class="codex-grid" style="margin-bottom:14px">
          ${allCards.map(c => {
            const isOpen = unlockedIds.includes(c.id);
            return `
              <button type="button" class="codex-tile ${isOpen ? '' : 'locked'}" data-card="${c.id}" ${isOpen ? '' : 'disabled'}>
                <span style="font-size:26px">${isOpen ? c.icon : '🔒'}</span>
                <strong style="font-size:12px;color:#f8fafc">${c.faName}</strong>
                <span style="font-size:11px;color:${isOpen ? '#fde68a' : '#64748b'};line-height:1.4">
                  ${isOpen ? c.bigSentence : `فصل ${c.chapter}`}
                </span>
              </button>
            `;
          }).join('')}
        </div>

        <h4 style="color:var(--accent-strong);margin-bottom:8px">✨ کارت‌های ویژه (${specDone.length}/${SPECIAL_CARDS.length})</h4>
        <div class="grid-2">
          ${SPECIAL_CARDS.map(sc => {
            const ok = specDone.includes(sc.id);
            return `
              <div class="achievement-card ${ok ? 'unlocked' : ''}">
                <span style="font-size:22px">${sc.icon}</span>
                <div style="flex:1;min-width:0">
                  <strong style="font-size:12.5px">${sc.title}</strong>
                  <div style="font-size:11.5px;color:#b6c2dc">${sc.desc}</div>
                </div>
                <span class="pill-badge ${ok ? 'pill-good' : ''}">${ok ? '✓' : `+${sc.rewardCoins}`}</span>
              </div>
            `;
          }).join('')}
        </div>
      `, 'guides');

      document.getElementById('gc-close').onclick = () => this.closeModal();
      document.querySelectorAll('[data-card]').forEach(btn => {
        btn.onclick = () => {
          const card = allCards.find(x => x.id === btn.dataset.card);
          if (card) { activeCard = card; audio.playSfx('click'); render(); }
        };
      });
      document.querySelectorAll('.cx-q-btn').forEach(btn => {
        btn.onclick = () => {
          const oi = Number(btn.dataset.oi);
          const ok = oi === pickTodayCard.reviewQ.correct;
          store.addBet({ text: `مرور: ${pickTodayCard.faName}`, p: 0.8, outcome: ok ? 1 : 0, chapter: pickTodayCard.chapter });
          store.addCoins(ok ? 10 : 2, 'مرور کارت امروز');
          audio.playSfx(ok ? 'success' : 'click');
          this.toast(ok ? '✓ دقیق بود! در دفتر ثبت شد (+۱۰ سکه)' : '✓ ثبت شد! یک بار کارت را مرور کن (+۲ سکه)');
          quizDone = true;
          this.refreshHUD();
          render();
        };
      });
    };
    render();
  },

  openCityMap(onTeleport) {
    const totalStars = store.getTotalStars();
    const ow = MAPS.overworld;
    const regions = [
      ...(ow.buildings || []).map(b => ({
        id: b.id,
        sprite: b.sprite,
        ch: b.id === 'station' ? 0 : (b.chapterLock || 0),
        req: b.chapterLock ? store.requiredStarsFor(b.chapterLock) : 0,
        mapX: b.x + b.w / 2,
        mapY: b.y + b.h / 2,
        spawnX: b.spawnX,
        spawnY: b.spawnY,
        name: b.name,
        shortLabel: b.id === 'station' ? '۰. ایستگاه' : b.id === 'tower' ? 'برج آقای حتماً' : `فصل ${b.chapterLock}`,
        district: b.district,
        desc: b.desc,
        done: store.isBuildingCompleted(b.id)
      })),
      {
        id: 'overworld',
        ch: 0,
        req: 0,
        mapX: 30,
        mapY: 21,
        spawnX: 30,
        spawnY: 22,
        name: 'میدان مرکزی شهر و تابلوی خبرها',
        shortLabel: 'میدان مرکزی',
        district: 'مرکز شهر (بین شرق و غرب)',
        desc: 'فواره‌ی وسط شهر (عصبانیت رو صفر می‌کنه)، تابلوی ۳ ادعای روزانه برای شرط‌بندی و فروشگاه ظاهر و زنگوله‌ی میو اینجاست.',
        done: false
      }
    ];

    const curMapId = store.state.worldPos?.map || 'station';
    let selectedId = regions.some(r => r.id === curMapId) ? curMapId : 'overworld';

    const canEnter = (r) => (r.ch === 0 ? true : store.isUnlocked(r.ch));
    const tryGo = (r) => {
      if (!canEnter(r)) {
        audio.playSfx('fail');
        this.toast(`🔒 ${r.name} فعلاً قفله! حداقل به ${r.req} ستاره (★) نیاز داری (الان ${totalStars} ★ داری).`);
        return;
      }
      audio.playSfx('door');
      this.closeModal();
      onTeleport(r.id, r.spawnX, r.spawnY);
    };

    const drawBirdEyeCanvas = () => {
      const c = document.getElementById('citymap-canvas');
      if (!c) return;
      const g = c.getContext('2d');
      const cols = ow.grid[0].length;
      const rows = ow.grid.length;
      const cw = c.width / cols; // 10px
      const ch = c.height / rows; // 10px
      const tileColor = {
        '.': '#295436',
        'p': '#7c7464',
        'r': '#5a5347',
        't': '#3a342e',
        '#': '#1d2536',
        'B': '#475569',
        'D': '#f4b942',
        'W': '#3b82f6',
        'T': '#1b5e20',
        'C': '#8b5a2b',
        'M': '#f59e0b'
      };
      for (let r = 0; r < rows; r++) {
        for (let col = 0; col < cols; col++) {
          const code = ow.grid[r][col];
          g.fillStyle = tileColor[code] || '#295436';
          g.fillRect(col * cw, r * ch, cw + 0.5, ch + 0.5);
        }
      }
      // Draw actual miniature building sprites at true Overworld coordinates
      (ow.buildings || []).forEach(b => {
        const sp = SPRITES[b.sprite];
        if (sp) {
          g.drawImage(sp, b.x * cw, b.y * ch, b.w * cw, b.h * ch);
        }
      });
      // Highlight player's current map location with pulsing marker
      const curReg = regions.find(r => r.id === curMapId);
      const px = curMapId === 'overworld' ? (store.state.worldPos?.x || 30) : (curReg ? curReg.mapX : 30);
      const py = curMapId === 'overworld' ? (store.state.worldPos?.y || 22) : (curReg ? curReg.mapY : 22);
      g.fillStyle = '#ffffff';
      g.beginPath(); g.arc(px * cw, py * ch, 7, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#3b82f6';
      g.beginPath(); g.arc(px * cw, py * ch, 5, 0, Math.PI * 2); g.fill();
    };

    const renderInfo = () => {
      const r = regions.find(x => x.id === selectedId) || regions[0];
      const unlocked = canEnter(r);
      const chNum = typeof r.ch === 'number' && r.ch > 0 ? r.ch : null;
      const chData = chNum ? store.state.chapters[chNum] : null;
      const infoEl = document.getElementById('citymap-info');
      if (!infoEl) return;
      infoEl.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:6px">
          <strong style="color:var(--accent-strong);font-size:16px">${r.name}</strong>
          ${r.done ? '<span class="pill-badge pill-good">✓ انجام شده</span>' : (!unlocked ? `<span class="pill-badge pill-bad">🔒 نیاز به ${r.req} ★</span>` : '<span class="pill-badge">باز است</span>')}
        </div>
        <div style="font-size:12.5px;color:#7de2d8;margin-bottom:6px">📍 موقعیت: ${r.district}</div>
        <p style="font-size:13.5px;line-height:1.75;color:#e2e8f0;margin-bottom:10px">${r.desc}</p>
        ${chData ? `<div class="card-box" style="padding:8px 10px;font-size:12.5px;margin-bottom:10px">ستاره‌های گرفته‌شده: <b>${'★'.repeat(chData.stars)}${'☆'.repeat(3 - chData.stars)}</b> | نمره‌ی تصمیم: <b>${chData.dq}</b></div>` : ''}
        <button class="btn ${unlocked ? 'btn-primary' : ''}" style="width:100%" id="cm-go-btn" ${unlocked ? '' : 'disabled'}>
          ${unlocked ? 'رفتن به اینجا (یا ۲ بار کلیک روی نقشه) ◀' : `🔒 اول ${r.req} ستاره جمع کن`}
        </button>
      `;
      document.getElementById('cm-go-btn').onclick = () => tryGo(r);
    };

    this.openModal(`
      <div class="modal-header">
        <div>
          <div class="modal-title">🗺️ نقشه‌ی واقعی شهر احتمال از بالا (ستاره‌ها: ${totalStars} از ۱۸ ★)</div>
          <div class="modal-subtitle">یک بار کلیک = توضیح منطقه و فصل | <b>۲ بار کلیک روی هر ساختمون</b> = رفتن مستقیم به اونجا!</div>
        </div>
        <button class="btn btn-sm" id="map-close">بستن ✕</button>
      </div>
      <div class="citymap-layout">
        <div class="citymap-canvas-wrap" id="cm-wrap">
          <canvas id="citymap-canvas" width="600" height="400"></canvas>
          ${regions.map(r => {
            const unlocked = canEnter(r);
            const leftPct = (r.mapX / 60) * 100;
            const topPct = (r.mapY / 40) * 100;
            return `
              <button class="citymap-pin ${r.done ? 'done' : ''} ${!unlocked ? 'locked' : ''} ${r.id === selectedId ? 'selected' : ''}"
                data-pin="${r.id}"
                style="left:${leftPct.toFixed(1)}%;top:${topPct.toFixed(1)}%"
                title="کلیک: توضیح | ۲ بار کلیک: رفتن به ${r.name}">
                ${r.done ? '<span class="pin-tick">✓</span>' : (!unlocked ? '🔒' : '📍')}
                <span>${r.shortLabel}</span>
              </button>
            `;
          }).join('')}
        </div>
        <div class="citymap-info" id="citymap-info"></div>
      </div>
    `, 'map');

    drawBirdEyeCanvas();
    renderInfo();

    document.getElementById('map-close').onclick = () => this.closeModal();
    document.querySelectorAll('[data-pin]').forEach(pin => {
      const r = regions.find(x => x.id === pin.dataset.pin);
      pin.addEventListener('click', () => {
        selectedId = r.id;
        document.querySelectorAll('[data-pin]').forEach(p => p.classList.toggle('selected', p.dataset.pin === selectedId));
        audio.playSfx('click');
        renderInfo();
      });
      pin.addEventListener('dblclick', (e) => {
        e.preventDefault();
        tryGo(r);
      });
    });
  },

  openCosmeticShop() {
    const drawShopPreview = () => {
      const c = document.getElementById('shop-preview-canvas');
      if (!c) return;
      const g = c.getContext('2d');
      g.imageSmoothingEnabled = false;
      g.clearRect(0, 0, c.width, c.height);
      // Tile floor accents
      g.fillStyle = '#1e293b';
      g.fillRect(0, 56, c.width, 28);
      g.fillStyle = '#334155';
      g.fillRect(0, 56, c.width, 2);

      const eqList = store.state.equippedCosmetics || [];
      drawCharacter(g, 62, 62, {
        styleIdx: store.state.heroStyleIdx || 0,
        colorIdx: store.state.heroColorIdx ?? 7,
        dir: 'down',
        tick: 0,
        cosmetics: eqList
      });
      drawMeow(g, 126, 66, 0, 'sit', 'right', eqList);
    };

    const render = () => {
      const owned = store.state.cosmeticsOwned || [];
      const equipped = store.state.equippedCosmetics || [];
      this.openModal(`
        <div class="modal-header">
          <div>
            <div class="modal-title">🛍️ کیوسک ظاهر شهر احتمال</div>
            <div class="modal-subtitle">موجودی فعلی: ${COIN_HTML} <b>${store.state.coins}</b> سکه (هر چی می‌پوشی همون لحظه روی خودت و گربه دیده می‌شه!)</div>
          </div>
          <button class="btn btn-sm" id="shop-close">بستن ✕</button>
        </div>

        <div class="card-box shop-preview-card">
          <div>
            <strong style="color:var(--accent-strong)">✨ پیش‌نمایش زنده‌ی تیپ تو و «میو»</strong>
            <div style="font-size:12.5px;color:#cbd5e1;margin-top:4px">
              می‌تونی همزمان کلاه، شال‌گردن، شنل و زنگوله‌ی گربه رو بپوشی یا هر کدوم رو برداری:
            </div>
            <div style="margin-top:6px;font-size:12px;color:#7de2d8">
              ${equipped.length ? `پوشیده‌شده: ${equipped.map(id => COSMETICS.find(c => c.id === id)?.badge || '').join(' ')} (${equipped.length} مورد)` : 'هنوز آیتمی تنشون نیست'}
            </div>
          </div>
          <canvas id="shop-preview-canvas" width="180" height="84"></canvas>
        </div>

        <div class="grid-2">
          ${COSMETICS.map(item => {
            const isOwned = owned.includes(item.id);
            const isEq = equipped.includes(item.id);
            return `
              <div class="card-box" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px">
                <div style="min-width:0;flex:1 1 160px">
                  <strong>${item.badge} ${item.name}</strong>
                  <div style="font-size:11.5px;color:#b6c2dc;margin-top:2px">${item.desc || ''}</div>
                  <div style="font-size:12px;color:#fde68a;margin-top:3px;display:flex;align-items:center;gap:4px">${COIN_HTML} ${item.price} سکه</div>
                </div>
                ${isOwned
                  ? `<button class="btn btn-sm ${isEq ? 'btn-ok' : 'btn-primary'}" data-eq="${item.id}">${isEq ? '✓ پوشیده (برداشتن)' : 'پوشیدن ◀'}</button>`
                  : `<button class="btn btn-sm btn-primary" data-buy="${item.id}" ${store.state.coins < item.price ? 'disabled' : ''}>خرید و پوشیدن</button>`
                }
              </div>
            `;
          }).join('')}
        </div>
      `, 'shop');

      drawShopPreview();
      document.getElementById('shop-close').onclick = () => this.closeModal();
      document.querySelectorAll('[data-buy]').forEach(b => {
        b.onclick = () => {
          const item = COSMETICS.find(c => c.id === b.dataset.buy);
          if (!item || store.state.coins < item.price) return;
          store.addCoins(-item.price, item.name);
          if (!store.state.cosmeticsOwned.includes(item.id)) store.state.cosmeticsOwned.push(item.id);
          if (!store.isCosmeticEquipped(item.id)) store.toggleCosmetic(item.id);
          const rew = store.grantGamificationReward({ xp: 20 });
          audio.playSfx('coin');
          this.refreshHUD();
          if (rew.newAchievements.length) {
            this.celebrate(`🏆 مدال جدید: ${rew.newAchievements[0].title}`, `+${rew.newAchievements[0].rewardCoins} سکه جایزه!`);
          } else {
            this.toast(`✨ ${item.name} خریداری و پوشیده شد!`);
          }
          render();
        };
      });
      document.querySelectorAll('[data-eq]').forEach(b => {
        b.onclick = () => {
          const id = b.dataset.eq;
          const nowOn = store.toggleCosmetic(id);
          const item = COSMETICS.find(c => c.id === id);
          audio.playSfx('click');
          if (nowOn) {
            const rew = store.grantGamificationReward();
            if (rew.newAchievements.length) {
              this.celebrate(`🏆 کارت ویژه: ${rew.newAchievements[0].title}`, `+${rew.newAchievements[0].rewardCoins} سکه!`);
            } else {
              this.toast(`✓ ${item?.name || 'آیتم'} پوشیده شد و روی نقشه دیده می‌شه!`);
            }
          } else {
            this.toast(`${item?.name || 'آیتم'} برداشته شد.`);
          }
          this.refreshHUD();
          render();
        };
      });
    };
    render();
  },

  openCaseboard(onTeleport) {
    const s = store.state;
    const goal = store.getNextGoalInfo();
    const cluesFound = s.memoryShards || [];
    const totalStars = store.getTotalStars();
    const codexCount = (s.codexUnlocked || []).length;
    const allCardsCount = (window.GAME_DATA?.concepts?.cards || []).length || 32;

    this.openModal(`
      <div class="modal-header">
        <div>
          <div class="modal-title">🏆 پرونده‌ی کافه و ۵ مهارت واقعی</div>
          <div class="modal-subtitle">ستاره‌ها: ${totalStars}/18 ★ | سرنخ‌ها: ${cluesFound.length}/6 | کارت‌ها: ${codexCount}/${allCardsCount}</div>
        </div>
        <button class="btn btn-sm" id="cb2-close">بستن ✕</button>
      </div>

      <div class="card-box">
        <div style="font-size:13.5px;color:#fde68a;margin-bottom:8px">🎯 <strong>${goal.text}</strong> — ${goal.fullText}</div>
        ${this.renderSkillBarsHtml()}
      </div>

      <h4 style="color:var(--accent-strong);margin-bottom:8px">🗂️ ۶ سرنخِ مهروموم‌شده‌ی پرونده‌ی کافه</h4>
      <div class="caseboard-grid">
        ${MYSTERY_CLUES.map(cl => {
          const found = cluesFound.includes(cl.chapter);
          return `
            <div class="clue-card ${found ? 'revealed' : 'sealed'}">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:4px">
                <strong style="font-size:13px;color:${found ? '#86efac' : '#fde68a'}">${cl.title}</strong>
                <span class="pill-badge ${found ? 'pill-good' : ''}">${found ? '✓ کشف شد' : '🔒 مهروموم'}</span>
              </div>
              <div style="font-size:11px;color:#94a3b8;margin-bottom:6px">${cl.source}</div>
              ${found
                ? `<p style="font-size:12.5px;line-height:1.65;color:#e2e8f0">${cl.reveal}</p>`
                : `<p style="font-size:12.5px;line-height:1.65;color:#fde68a">❓ ${cl.hook}<br/><span style="color:#94a3b8;font-size:11.5px">با تموم کردن باس فصل ${cl.chapter} باز می‌شه.</span></p>`
              }
            </div>
          `;
        }).join('')}
      </div>

      <button class="btn btn-primary" style="width:100%" id="cb2-go-next">
        ادامه‌ی داستان: ${goal.text} ◀
      </button>
    `, 'caseboard');

    document.getElementById('cb2-close').onclick = () => this.closeModal();
    document.getElementById('cb2-go-next').onclick = () => {
      audio.playSfx('door');
      this.closeModal();
      if (onTeleport) onTeleport(goal.mapId, goal.spawnX, goal.spawnY);
    };
  },

  openPauseMenu({ onReport, onTitle, onInstallApp, onContinueStory, onCustomize }) {
    const s = store.state;
    const goal = store.getNextGoalInfo();
    const seeds = getSeedLog().slice(-10).reverse();
    const canCustomize = store.getTotalStars() >= 1 || s.settings.qaMode || s.characterCustomized;

    this.openModal(`
      <div class="modal-header">
        <div>
          <div class="modal-title">⚙️ منو و تنظیمات</div>
          <div class="modal-subtitle">خانه‌ی ${s.slot + 1} | پرونده‌ی کافه: ${s.memoryShards.length}/6 سرنخ</div>
        </div>
        <button class="btn btn-sm" id="p-close">ادامه</button>
      </div>

      <button class="btn btn-primary" style="width:100%;margin-bottom:12px" id="p-continue-story">
        🎯 ادامه‌ی داستان: ${goal.text} ◀
      </button>

      <div class="grid-2">
        <div class="card-box">
          <strong>🔊 صدا و دسترس‌پذیری</strong>
          <div style="display:flex;flex-direction:column;gap:8px;margin-top:10px">
            <button class="btn btn-sm" id="set-music">${s.settings.musicMute ? '🔇 موسیقی خاموش' : '🎵 موسیقی روشن'}</button>
            <button class="btn btn-sm" id="set-next-track">⏭️ آهنگ بعدی (${audio.getTrackLabel()})</button>
            <button class="btn btn-sm" id="set-sfx">${s.settings.sfxMute ? '🔇 صداها خاموش' : '🔔 صداها روشن'}</button>
            <button class="btn btn-sm" id="set-motion">${s.settings.reducedMotion ? '✓ کاهش حرکت روشن' : '✨ کاهش حرکت'}</button>
            <button class="btn btn-sm" id="set-largetext">${s.settings.largeText ? '✓ متن درشت روشن' : '🔠 بزرگ‌تر کردن متن'}</button>
          </div>
        </div>
        <div class="card-box">
          <strong>🛠️ کتاب، ظاهر و گزارش</strong>
          <div style="display:flex;flex-direction:column;gap:8px;margin-top:10px">
            <button class="btn btn-sm" id="open-codex-now">🃏 مجموعه‌ی کارت‌ها (${(s.codexUnlocked || []).length}/32)</button>
            <button class="btn btn-sm" id="open-custom-now" ${canCustomize ? '' : 'disabled'}>${canCustomize ? '🎨 ساخت و تغییر کاراکتر' : '🔒 تغییر کاراکتر (با اولین ستاره ★)'}</button>
            <button class="btn btn-sm btn-primary" id="open-report-now">📊 کارنامه‌ی واقعی ۵ مهارت</button>
            <button class="btn btn-sm ${s.settings.qaMode ? 'btn-ok' : ''}" id="set-qa">${s.settings.qaMode ? '✓ حالت تست (QA) روشن' : '🔓 باز کردن همه‌ی درها (QA)'}</button>
            <button class="btn btn-sm btn-ok" id="open-pwa-now">📲 نصب روی گوشی</button>
            <button class="btn btn-sm" id="open-share-now">📤 اشتراک‌گذاری بازی</button>
            <button class="btn btn-sm" id="set-analytics">${s.analyticsConsent ? '✓ ثبت ناشناس آمار روشن' : '📈 رضایت ثبت ناشناس آمار'}</button>
            <button class="btn btn-sm" id="go-title-btn">🏠 صفحه‌ی اول</button>
          </div>
        </div>
      </div>

      <div class="card-box">
        <strong>🌱 گزارش شانس و نمونه‌ها (Seed Log):</strong>
        <div style="font-size:12px;color:#b6c2dc;margin-top:6px;max-height:90px;overflow-y:auto" dir="ltr">
          ${seeds.length ? seeds.map(x => `${x.label} -> code=${x.seed}${x.curated ? ' [CURATED 🎯]' : ''}`).join('<br/>') : 'هنوز اتفاق شانسی ثبت نشده.'}
        </div>
      </div>
    `, 'pause');

    const reopen = () => this.openPauseMenu({ onReport, onTitle, onInstallApp, onContinueStory, onCustomize });
    document.getElementById('p-close').onclick = () => this.closeModal();
    document.getElementById('p-continue-story').onclick = () => {
      this.closeModal();
      if (onContinueStory) onContinueStory(goal);
    };
    document.getElementById('set-music').onclick = () => { s.settings.musicMute = !s.settings.musicMute; audio.syncMute(); store.save(); this.refreshHUD(); reopen(); };
    document.getElementById('set-next-track').onclick = () => { const n = audio.nextTrack(); this.toast(`🎵 آهنگ ${n} از ۳`); reopen(); };
    document.getElementById('set-sfx').onclick = () => { s.settings.sfxMute = !s.settings.sfxMute; store.save(); this.refreshHUD(); reopen(); };
    document.getElementById('set-motion').onclick = () => { s.settings.reducedMotion = !s.settings.reducedMotion; store.applySettingsToDOM(); store.save(); reopen(); };
    document.getElementById('set-largetext').onclick = () => { s.settings.largeText = !s.settings.largeText; store.applySettingsToDOM(); store.save(); reopen(); };
    document.getElementById('set-qa').onclick = () => {
      s.settings.qaMode = !s.settings.qaMode;
      if (s.settings.qaMode) ['Z', 'J', 'B', 'H', 'N', 'T'].forEach(t => store.unlockTool(t));
      store.save();
      this.refreshHUD();
      reopen();
    };
    document.getElementById('open-codex-now').onclick = () => { this.closeModal(); this.openCodex(); };
    document.getElementById('open-custom-now').onclick = () => { if (canCustomize && onCustomize) { this.closeModal(); onCustomize(); } };
    document.getElementById('open-report-now').onclick = () => { this.closeModal(); onReport(); };
    document.getElementById('open-pwa-now').onclick = () => { this.closeModal(); if (onInstallApp) onInstallApp(); };
    document.getElementById('open-share-now').onclick = () => this.shareGame();
    document.getElementById('set-analytics').onclick = () => {
      s.analyticsConsent = !s.analyticsConsent;
      store.save();
      this.toast(s.analyticsConsent ? '✓ ثبت آمار یادگیری ناشناس روشن شد.' : 'ثبت آمار خاموش شد.');
      reopen();
    };
    document.getElementById('go-title-btn').onclick = () => { this.closeModal(); onTitle(); };
  },

  // Real 5-Axis Report (Sec 9.1: ZERO fake defaults, shows '؟' when unmeasured, hides pre-vs-post if pretest omitted)
  openLearningReport() {
    const real = store.getAllRealSkills();
    const pre = store.state.pretest?.done ? store.state.pretest.scores : null;
    const post = store.state.posttest?.done ? store.state.posttest.scores : null;
    const hasPrePostComparison = !!(pre && post);

    const cx = 165, cy = 135, rMax = 82;
    const ptsFromObj = (obj) => AXIS_LABELS.map((a, i) => {
      const ang = -Math.PI / 2 + (i * 2 * Math.PI) / AXIS_LABELS.length;
      const v = typeof obj?.[a.key] === 'number' ? obj[a.key] : 0;
      const rad = (Math.max(4, Math.min(100, v)) / 100) * rMax;
      return [cx + rad * Math.cos(ang), cy + rad * Math.sin(ang)];
    });
    const toPoly = (arr) => arr.map(p => p.map(v => v.toFixed(1)).join(',')).join(' ');
    const currentPoly = toPoly(ptsFromObj(post || real));
    const prePoly = hasPrePostComparison ? toPoly(ptsFromObj(pre)) : null;

    const tips = store.getThreeTips();
    const codexCards = window.GAME_DATA?.concepts?.cards || [];
    const unlockedCount = (store.state.codexUnlocked || []).length;

    this.openModal(`
      <div class="modal-header">
        <div>
          <div class="modal-title">📊 کارنامه‌ی واقعی یادگیری (بدون عدد جعلی)</div>
          <div class="modal-subtitle">ستاره‌ها: ${store.getTotalStars()}/18 ★ | کارت‌ها: ${unlockedCount}/${codexCards.length} | غلک میو: ${store.state.jarCount}</div>
        </div>
        <button class="btn btn-sm" id="rep-close">بستن ✕</button>
      </div>

      <div class="grid-2">
        <div class="card-box" style="display:flex;flex-direction:column;align-items:center">
          <svg width="330" height="270" viewBox="0 0 330 270" style="max-width:100%;height:auto" aria-label="نمودار پنج‌ضلعی واقعی">
            ${[0.25, 0.5, 0.75, 1].map(k => {
              const ring = AXIS_LABELS.map((_, i) => {
                const ang = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
                return `${(cx + rMax * k * Math.cos(ang)).toFixed(1)},${(cy + rMax * k * Math.sin(ang)).toFixed(1)}`;
              }).join(' ');
              return `<polygon points="${ring}" fill="none" stroke="rgba(255,255,255,0.14)" />`;
            }).join('')}
            ${AXIS_LABELS.map((a, i) => {
              const ang = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
              const x2 = cx + rMax * Math.cos(ang);
              const y2 = cy + rMax * Math.sin(ang);
              const lx = cx + (rMax + 24) * Math.cos(ang);
              const ly = cy + (rMax + 20) * Math.sin(ang);
              return `
                <line x1="${cx}" y1="${cy}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="rgba(255,255,255,0.2)" />
                <text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" fill="#e2e8f0" font-size="9.5" font-family="Vazirmatn" text-anchor="middle">${a.short}</text>
              `;
            }).join('')}
            ${prePoly ? `<polygon points="${prePoly}" fill="rgba(246,153,63,0.25)" stroke="#f6993f" stroke-width="2" />` : ''}
            <polygon points="${currentPoly}" fill="rgba(56,193,114,0.34)" stroke="#38c172" stroke-width="2.5" />
          </svg>
          <div style="font-size:12px;display:flex;gap:14px">
            ${hasPrePostComparison ? '<span style="color:#f6993f">■ شروع (داستانی)</span>' : ''}
            <span style="color:#38c172">■ عملکرد واقعی تا الان</span>
          </div>
        </div>

        <div>
          <div class="card-box">
            <strong>۵ مهارت واقعی (میانگین ۵ اندازه‌ی اخیر):</strong>
            <div style="margin-top:8px">
              ${this.renderSkillBarsHtml()}
            </div>
            <div style="font-size:11.5px;color:#94a3b8;margin-top:6px">
              هر محوری که هنوز در بازی سنجیده نشده با علامت «؟» نشان داده می‌شود.
            </div>
          </div>
          <div class="card-box">
            <strong>💡 ۳ پیشنهاد شخصی:</strong>
            <ul style="margin:8px 18px 0 0;font-size:13px;line-height:1.7">
              ${tips.map(t => `<li>${t}</li>`).join('')}
            </ul>
          </div>
        </div>
      </div>

      ${this.getBookCreditShareHtml()}

      <div style="display:flex;gap:10px;flex-wrap:wrap">
        <button class="btn btn-primary" id="export-json-btn">⬇️ خروجی JSON گزارش</button>
        <button class="btn btn-ok" id="export-png-btn">🖼️ خروجی تصویر PNG</button>
      </div>
    `, 'report');

    this.bindShareButtons();
    document.getElementById('rep-close').onclick = () => this.closeModal();
    document.getElementById('export-json-btn').onclick = () => {
      const payload = {
        game: 'City of Bets v2',
        exportedAt: new Date().toISOString(),
        realSkills: real,
        pretest: pre,
        posttest: post,
        tips,
        stars: store.getTotalStars(),
        codexUnlocked: unlockedCount,
        jarCount: store.state.jarCount,
        analytics: store.state.analyticsConsent ? store.state.analytics : []
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'city-of-bets-v2-report.json';
      a.click();
    };
    document.getElementById('export-png-btn').onclick = () => {
      const c = document.createElement('canvas');
      c.width = 640; c.height = 360;
      const g = c.getContext('2d');
      g.fillStyle = '#111827'; g.fillRect(0, 0, 640, 360);
      g.fillStyle = '#ffd166'; g.font = 'bold 20px Tahoma';
      g.fillText('City of Bets v2 — Real 5-Axis Report', 24, 38);
      g.fillStyle = '#e2e8f0'; g.font = '15px Tahoma';
      AXIS_LABELS.forEach((a, i) => {
        const val = typeof real[a.key] === 'number' ? real[a.key] : '?';
        g.fillText(`${a.key}: ${val}`, 24, 84 + i * 34);
      });
      g.fillText(`Stars: ${store.getTotalStars()}/18 | Cards: ${unlockedCount}/${codexCards.length}`, 24, 290);
      const a = document.createElement('a');
      a.href = c.toDataURL('image/png');
      a.download = 'city-of-bets-v2-report.png';
      a.click();
    };
  }
};
