// Chapter 4 v2: 4.1 National Team Staff Draft, 4.2 Game Video Room, 4.3 Board Presentation, 4.4 Social Feed, Boss Group Charter
import { store, calcGroupQ } from '../store.js';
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

export function getPickedGroup() {
  const cands = window.GAME_DATA?.ch4?.candidates || [];
  const ids = store.state.ch4PickedGroup;
  if (Array.isArray(ids) && ids.length === 3) {
    return ids.map(id => cands.find(c => c.id === id)).filter(Boolean);
  }
  return cands.slice(0, 3);
}

export function launchCh4Stage(stage, onDone) {
  if (stage === '4.1') showConceptCard('4.1', () => runStage4_1(onDone));
  else if (stage === '4.2') showConceptCard('4.2', () => runStage4_2(onDone));
  else if (stage === '4.3') showConceptCard('4.3', () => runStage4_3(onDone));
  else if (stage === '4.4') showConceptCard('4.4', () => runStage4_4(onDone));
  else if (stage === 'boss') checkAssistOffer(4, (assist) => showConceptCard('boss4', () => runCh4Boss(assist, onDone)));
}

// 4.1 National Team Coaching Staff: Draft 3 of 6 (NO numeric scores on cards!), trial match, exact Q (Sec 14.1)
function runStage4_1(onDone) {
  const cands = window.GAME_DATA.ch4.candidates || [];
  const picked = new Set(store.state.ch4PickedGroup || []);

  const render = () => {
    openGameShell({
      cardId: '4.1',
      taskText: `۳ نفر رو برای تیمت انتخاب کن تا کمکت کنن (${picked.size}/۳)`,
      briefText: 'تیمی بساز که همه مثل هم فکر نکنن و بتونن ایرادهای نقشه رو بهت بگن.',
      step: 1,
      totalSteps: 1,
      domain: 'football',
      bodyHtml: `
        <div class="grid-2">
          ${cands.map(c => {
            const on = picked.has(c.id);
            return `
              <button type="button" class="card-box c4-cand" data-id="${c.id}" style="margin:0;padding:6px 8px;text-align:right;cursor:pointer;border-color:${on ? '#38c172' : ''};background:${on ? 'rgba(56,193,114,0.14)' : ''}">
                <div style="display:flex;align-items:center;gap:5px;margin-bottom:2px">
                  <span style="font-size:18px">${c.icon}</span>
                  <div>
                    <strong style="font-size:12.5px">${c.name}</strong>
                    <div style="font-size:10.5px;color:#fde68a">${c.role}</div>
                  </div>
                </div>
                <div style="font-size:11px;color:#cbd5e1;line-height:1.35">${c.bio}</div>
              </button>
            `;
          }).join('')}
        </div>
      `,
      footerHtml: `<button class="btn game-primary-btn" id="c4-confirm" ${picked.size === 3 ? '' : 'disabled'}>شروع بازی آزمایشی با این ۳ نفر ◀</button>`
    });

    document.querySelectorAll('.c4-cand').forEach(btn => {
      btn.onclick = () => {
        const id = btn.dataset.id;
        if (picked.has(id)) picked.delete(id);
        else if (picked.size < 3) picked.add(id);
        audio.playSfx('click');
        render();
      };
    });

    document.getElementById('c4-confirm').onclick = () => {
      const team = [...picked].map(id => cands.find(c => c.id === id)).filter(Boolean);
      const q = calcGroupQ(team);
      store.state.ch4PickedGroup = [...picked];
      store.state.groupQ = q;
      store.save();

      const revealHtml = `
        <div class="card-box" style="margin:0">
          <div style="font-size:12.5px;font-weight:700;margin-bottom:6px">📋 پیشنهادهای کادر تو در مسابقه‌ی آزمایشی:</div>
          ${team.map(m => `<div style="font-size:12px;margin-bottom:4px">${m.icon} <b>${m.name}:</b> «${m.tip}»</div>`).join('')}
        </div>
      `;
      finishV2Stage({
        chapter: 4,
        stage: '4.1',
        cardId: '4.1',
        title: 'کادر فنی تیم ملی',
        score: Math.round(q),
        axis: 'SBI',
        reflectionText: `کیفیت تیم تو: ${Math.round(q)} از ۱۰۰ (${q >= 80 ? 'متنوع و روراست!' : 'هم‌فکر و بی‌مخالفت!'}).`,
        revealHtml,
        onReplay: () => runStage4_1(onDone),
        onNext: () => showConceptCard('4.2', () => runStage4_2(onDone)),
        onDone
      });
    };
  };
  render();
}

// 4.2 Game Video Room: 3 matches, morale 0..10, preSlider -> team advice -> postSlider -> Red/Blue card (Sec 14.2)
function runStage4_2(onDone) {
  const matches = window.GAME_DATA.ch4.video_matches || [];
  const team = getPickedGroup();
  let idx = 0;
  let morale = 6;
  let totalScore = 0;
  let redCount = 0;

  const renderMatch = () => {
    if (idx >= matches.length) {
      const score = Math.round(totalScore / matches.length);
      finishV2Stage({
        chapter: 4,
        stage: '4.2',
        cardId: '4.2',
        title: 'ویدیوی بازی',
        score,
        axis: 'SBI',
        reflectionText: `در ۳ مسابقه ${redCount} بار نقد صادقانه (کارت قرمز) را انتخاب کردی و روحيه‌ی نهایی ${morale} از ۱۰ بود.`,
        onReplay: () => runStage4_2(onDone),
        onNext: () => showConceptCard('4.3', () => runStage4_3(onDone)),
        onDone
      });
      return;
    }

    const m = matches[idx];
    let step = 'pre'; // pre -> post -> choose
    let preEst = 55;
    let postEst = 55;

    const getAdvice = (member) => {
      if (member.O >= 7) return m.lines.outcome;
      if (member.D >= 6 && member.A >= 7) return m.lines.critic;
      return m.lines.sycophant;
    };

    const drawSub = () => {
      if (step === 'pre') {
        openGameShell({
          cardId: '4.2',
          taskText: 'احتمال موفقیت نقشه‌ی جدید رو اول خودت حدس بزن',
          briefText: 'اول خودت نظر بده تا ببینی نظر بقیه چقدر باهات فرق داره.',
          step: idx + 1,
          totalSteps: matches.length,
          domain: 'football',
          meowMood: `روحیه: ${morale}/10`,
          bodyHtml: `
            <div class="concept-card-view">
              <div style="font-size:13px;color:#fde68a">📺 ${m.title} | روحیه: ${morale}/۱۰</div>
              <div class="slider-row">
                <span>حدس اول تو:</span>
                <input type="range" id="v42-pre" min="5" max="95" value="${preEst}" />
                <b id="v42-pv">${preEst}٪</b>
              </div>
            </div>
          `,
          footerHtml: `<button class="btn game-primary-btn" id="v42-go-adv">شنیدن نظر کادر فنی ◀</button>`
        });
        const sl = document.getElementById('v42-pre');
        sl.oninput = () => { preEst = Number(sl.value); document.getElementById('v42-pv').textContent = `${preEst}٪`; };
        document.getElementById('v42-go-adv').onclick = () => { step = 'post'; postEst = preEst; drawSub(); };
        return;
      }

      if (step === 'post') {
        openGameShell({
          cardId: '4.2',
          taskText: 'حرفای کادر رو شنیدی؛ حالا حدست و کارتت رو انتخاب کن',
          briefText: 'ببین کی بهت چاپلوسی می‌کنه و کی واقعاً حواسش به ایراد نقشه هست.',
          step: idx + 1,
          totalSteps: matches.length,
          domain: 'football',
          meowMood: `روحیه: ${morale}/10`,
          bodyHtml: `
            <div style="display:flex;flex-direction:column;gap:5px">
              ${team.map(mem => `
                <div class="card-box" style="margin:0;padding:6px 10px;font-size:12px">
                  <b>${mem.icon} ${mem.name}:</b> «${getAdvice(mem)}»
                </div>
              `).join('')}
            </div>
            <div class="card-box" style="margin:0">
              <div class="slider-row">
                <span>حدس نهایی‌ات:</span>
                <input type="range" id="v42-post" min="5" max="95" value="${postEst}" />
                <b id="v42-pv2">${postEst}٪</b>
              </div>
            </div>
          `,
          footerHtml: `
            <button class="btn game-primary-btn" style="flex:1;background:#ef5753;color:#fff" id="v42-red">🟥 نقد راست (روحیه ۲−)</button>
            <button class="btn" style="flex:1;min-height:44px;border-color:#3b82f6" id="v42-blue">🟦 فقط تایید (روحیه ۲+)</button>
          `
        });
        const sl2 = document.getElementById('v42-post');
        sl2.oninput = () => { postEst = Number(sl2.value); document.getElementById('v42-pv2').textContent = `${postEst}٪`; };

        const pickCard = (isRed) => {
          if (isRed) {
            morale = Math.max(0, morale - 2);
            redCount++;
            ui.toast(`🔍 اشکال فاش شد: ${m.flaw_text}`);
          } else {
            morale = Math.min(10, morale + 2);
            ui.toast(m.real_flaw ? '⚠️ روحیه بالا رفت اما اشکال نقشه پنهان ماند!' : '✓ نقشه بی‌نقص بود.');
          }
          const err = Math.abs(postEst / 100 - m.p_true);
          const estScore = Math.max(0, 100 - err * 160);
          const choiceScore = m.real_flaw ? (isRed ? 100 : 0) : 100;
          totalScore += 0.5 * estScore + 0.5 * choiceScore;
          vibrateFeedback(!m.real_flaw || isRed);
          audio.playSfx(isRed ? 'success' : 'click');
          idx++;
          renderMatch();
        };

        document.getElementById('v42-red').onclick = () => pickCard(true);
        document.getElementById('v42-blue').onclick = () => pickCard(false);
      }
    };
    drawSub();
  };
  renderMatch();
}

// 4.3 Board Presentation: 3 audience states (anon/agree/none), place <=5 of 8 cards (4 pro, 4 con) (Sec 14.3)
function runStage4_3(onDone) {
  const cards = window.GAME_DATA.ch4.board_reasons || [];
  const states = createRng('board_states').shuffle([
    { id: 'anon', label: '❓ مخاطب ناشناس (نظرش معلوم نیست)' },
    { id: 'agree', label: '😊 مخاطب هم‌نظر (پشتیبانی می‌کند)' },
    { id: 'none', label: '📝 یادداشت شخصی (بدون مخاطب)' }
  ]);
  let idx = 0;
  const consPerState = {};

  const renderRound = () => {
    if (idx >= states.length) {
      const counts = states.map(st => consPerState[st.id] || 0);
      const avgScore = Math.round(counts.reduce((s, c) => s + (c >= 2 ? 100 : c * 40), 0) / 3);
      const revealHtml = `
        <div class="card-box" style="margin:0">
          <div style="font-size:13px;font-weight:700;margin-bottom:6px">📊 تعداد دلیل‌های مخالف در هر حالت:</div>
          ${states.map(st => `<div style="font-size:12.5px">• ${st.label}: <b>${consPerState[st.id] || 0} کارت مخالف</b></div>`).join('')}
        </div>
      `;
      finishV2Stage({
        chapter: 4,
        stage: '4.3',
        cardId: '4.3',
        title: 'ارائه به هیئت مدیره',
        score: avgScore,
        axis: 'SBI',
        reflectionText: `وقتی نمی‌دونستی شنونده کیه ${consPerState.anon || 0} تا، و وقتی طرف هم‌نظرت بود ${consPerState.agree || 0} تا دلیلِ مخالف هم توی برگه‌ات آوردی.`,
        revealHtml,
        onReplay: () => runStage4_3(onDone),
        onNext: () => showConceptCard('4.4', () => runStage4_4(onDone)),
        onDone
      });
      return;
    }

    const st = states[idx];
    const sheet = new Set();

    const drawSheet = () => {
      openGameShell({
        cardId: '4.3',
        taskText: `حداکثر ۵ کارت به برگه‌ی ارائه اضافه کن (${sheet.size}/۵)`,
        briefText: 'سعی کن با هر شنونده‌ای که روبه‌رو می‌شی، هم خوبی‌ها رو بگی و هم ریسک‌ها رو پنهان نکنی.',
        step: idx + 1,
        totalSteps: 3,
        domain: 'court',
        bodyHtml: `
          <div class="concept-card-view" style="padding:10px">
            <strong style="color:var(--accent-strong)">${st.label}</strong>
          </div>
          <div class="grid-2">
            ${cards.map(c => {
              const on = sheet.has(c.id);
              const badge = c.side === 'pro' ? '🟢 موافق' : '🟠 مخالف';
              return `
                <button type="button" class="btn btn-sm ${on ? 'btn-primary' : ''}" data-br="${c.id}" style="text-align:right;justify-content:flex-start">
                  ${on ? '✓ ' : '+ '}${badge}: ${c.text}
                </button>
              `;
            }).join('')}
          </div>
        `,
        footerHtml: `<button class="btn game-primary-btn" id="br-send" ${sheet.size >= 1 ? '' : 'disabled'}>ارسال برگه‌ی ارائه ◀</button>`
      });
      document.querySelectorAll('[data-br]').forEach(b => b.onclick = () => {
        const id = b.dataset.br;
        if (sheet.has(id)) sheet.delete(id);
        else if (sheet.size < 5) sheet.add(id);
        audio.playSfx('click');
        drawSheet();
      });
      document.getElementById('br-send').onclick = () => {
        const conCnt = [...sheet].filter(id => cards.find(c => c.id === id)?.side === 'con').length;
        consPerState[st.id] = conCnt;
        idx++;
        renderRound();
      };
    };
    drawSheet();
  };
  renderRound();
}

// 4.4 Social Feed (Group Drift): 5 biased (55-70) + 2 alt (20-35), hidden truth 40, 5 days Follow/Unfollow (Sec 14.4)
function runStage4_4(onDone) {
  const allAccs = window.GAME_DATA.ch4.social_accounts || [];
  const TRUTH = 40;
  const active = new Set(allAccs.filter(a => a.side === 'bias').map(a => a.id));
  let day = 1;
  let belief = 62;
  let noInterventionBelief = 62;
  const rng = createRng('social_feed_drift', 44123);

  const renderDay = () => {
    if (day > 5) {
      const errMine = Math.abs(belief - TRUTH);
      const errNoInt = Math.abs(noInterventionBelief - TRUTH);
      const relGain = Math.max(0, Math.round(((errNoInt - errMine) / Math.max(1, errNoInt)) * 100));
      const score = Math.min(100, Math.max(20, relGain + (errMine <= 12 ? 25 : 0)));

      const revealHtml = `
        <div class="card-box" style="margin:0">
          <div style="font-size:12.5px">• بدون مداخله (گروه هم‌فکر): باور به <b>${Math.round(noInterventionBelief)}٪</b> لغزید.</div>
          <div style="font-size:12.5px;margin-top:4px">• با اکانت مخالف: باور تو روی <b>${Math.round(belief)}٪</b> ماند (حقیقت: ${TRUTH}٪).</div>
        </div>
      `;
      finishV2Stage({
        chapter: 4,
        stage: '4.4',
        cardId: '4.4',
        title: 'فید شبکه‌ی اجتماعی',
        score,
        axis: 'SBI',
        reflectionText: `آخر ۵ روز تصورت روی ${Math.round(belief)}٪ موند (اگه فقط هم‌فکرها رو نگه می‌داشتی، بی‌دلیل می‌رفت رو ${Math.round(noInterventionBelief)}٪).`,
        revealHtml,
        onReplay: () => runStage4_4(onDone),
        onNext: () => checkAssistOffer(4, (a) => showConceptCard('boss4', () => runCh4Boss(a, onDone))),
        onDone
      });
      return;
    }

    const activeAccs = allAccs.filter(a => active.has(a.id));
    const feedMean = activeAccs.length
      ? activeAccs.reduce((s, a) => s + a.pos, 0) / activeAccs.length
      : belief;

    openGameShell({
      cardId: '4.4',
      taskText: `روز ${day} از ۵: اکانت‌ها رو کم و زیاد کن تا به حقیقت برسی`,
      briefText: 'یه اکانت مخالفِ منصف رو توی صفحه نگه دار تا فقط حرف کسایی که تاییدت می‌کنن رو نشنوی.',
      step: day,
      totalSteps: 5,
      domain: 'whatsapp',
      bodyHtml: `
        <div class="card-box" style="margin:0">
          <div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:4px">
            <span>باور فعلی تو: <b style="color:var(--accent-strong)">${Math.round(belief)}٪</b></span>
            <span style="color:#94a3b8">میانگین فید امروز: ${Math.round(feedMean)}٪</span>
          </div>
          <div class="tilt-track" style="width:100%;height:12px">
            <div style="width:${Math.round(belief)}%;height:100%;background:linear-gradient(90deg,#38bdf8,#25d366)"></div>
          </div>
        </div>
        <div style="display:flex;flex-direction:column;gap:6px">
          ${allAccs.map(acc => {
            const on = active.has(acc.id);
            return `
              <div class="card-box" style="margin:0;padding:8px 10px;display:flex;justify-content:space-between;align-items:center;gap:8px">
                <div>
                  <strong>${acc.icon} ${acc.name}</strong>
                  <span style="font-size:11.5px;color:#94a3b8"> (موضع: ${acc.pos}٪)</span>
                </div>
                <button type="button" class="btn btn-sm ${on ? 'btn-danger' : 'btn-ok'}" data-sa="${acc.id}">
                  ${on ? 'حذف کن' : '+ دنبال کن'}
                </button>
              </div>
            `;
          }).join('')}
        </div>
      `,
      footerHtml: `<button class="btn game-primary-btn" id="sa-next">رفتن به روز بعد ◀</button>`
    });

    document.querySelectorAll('[data-sa]').forEach(btn => btn.onclick = () => {
      const id = btn.dataset.sa;
      if (active.has(id)) {
        if (active.size > 1) active.delete(id);
      } else active.add(id);
      audio.playSfx('click');
      renderDay();
    });

    document.getElementById('sa-next').onclick = () => {
      const curList = allAccs.filter(a => active.has(a.id));
      const mean = curList.reduce((s, a) => s + a.pos, 0) / Math.max(1, curList.length);
      const jitter = rng.int(-2, 2);
      belief = Math.max(0, Math.min(100, belief * 0.55 + (mean + jitter) * 0.45));
      noInterventionBelief = Math.min(95, noInterventionBelief + 4.5);
      day++;
      renderDay();
    };
  };
  renderDay();
}

// Chapter 4 Boss: Group Charter — 10-card swipe (6 valid, 4 invalid) + apply to cafe (Sec 14.5)
function runCh4Boss(assistMode, onDone) {
  const deck = createRng('charter_deck').shuffle(window.GAME_DATA.ch4.charter_cards || []);
  let idx = 0;
  let validKept = 0;
  let invalidDropped = 0;

  const renderCard = () => {
    if (idx >= deck.length) {
      const invalidKept = 4 - invalidDropped;
      const score = Math.round(((validKept + invalidDropped) / deck.length) * 100);
      const passed = validKept >= 4 && invalidKept <= 2;

      store.recordBossResult(4, score, passed);
      finishV2Stage({
        chapter: 4,
        stage: 'boss',
        cardId: 'boss4',
        title: 'منشور گروه',
        score,
        passed,
        axis: 'SBI',
        reflectionText: `از ۶ تا قانون خوب، ${validKept} مورد رو نگه داشتی و ${invalidDropped} قانون بد رو خط زدی.`,
        revealHtml: passed
          ? `<div class="feedback-banner good" style="margin:0">🗝️ <b>سرنخ ۴ باز شد + ابزار گروه دوستان فعال شد!</b> قهرمان داستان فقط با دوستِ هم‌نظرش (بهروز) مشورت کرده بود و کسی بهش نه نگفت.</div>`
          : `<div class="feedback-banner" style="margin:0">حداقل ۴ تا قانونِ خوب نگه دار و نذار بیشتر از ۲ تا قانونِ بد تو منشور بمونه.</div>`,
        onReplay: () => runCh4Boss(assistMode, onDone),
        onDone
      });
      return;
    }

    const c = deck[idx];
    openGameShell({
      cardId: 'boss4',
      taskText: 'این قانون برای یک تیمِ منصف و روراست خوبه یا بریزیمش دور؟',
      briefText: 'قانون‌هایی رو نگه دار که به بقیه اجازه بدن محترمانه مخالفت کنن و حقیقت رو بگن.',
      step: idx + 1,
      totalSteps: deck.length,
      domain: 'cafe',
      gestureType: 'swipe',
      gestureHint: 'راست: نگه دار | چپ: دور بریز',
      bodyHtml: `
        ${assistMode ? `<div class="feedback-banner info" style="margin:0;font-size:12px">🤝 کمک: ${c.valid ? 'این قانون مخالفت و دقت را امن می‌کند.' : 'این قانون بحث را خفه می‌کند یا فقط نتیجه را می‌بیند.'}</div>` : ''}
        <div class="swipe-card" id="b4-card" style="text-align:center">
          <div style="font-size:32px;margin-bottom:8px">📜</div>
          <p style="font-size:16px;font-weight:700;line-height:1.7">"${c.text}"</p>
        </div>
      `,
      footerHtml: `
        <button class="btn game-primary-btn" style="flex:1;background:#38c172" id="b4-keep">👉 نگه دار</button>
        <button class="btn" style="flex:1;min-height:50px;border-color:#ef5753" id="b4-drop">👈 دور بریز</button>
      `
    });

    let locked = false;
    const pick = (keep) => {
      if (locked) return;
      locked = true;
      const ok = keep === c.valid;
      if (c.valid && keep) validKept++;
      if (!c.valid && !keep) invalidDropped++;
      vibrateFeedback(ok);
      audio.playSfx(ok ? 'success' : 'fail');
      idx++;
      renderCard();
    };

    attachSwipeHandlers(document.getElementById('b4-card'), {
      onRight: () => pick(true),
      onLeft: () => pick(false)
    });
    document.getElementById('b4-keep').onclick = () => pick(true);
    document.getElementById('b4-drop').onclick = () => pick(false);
  };
  renderCard();
}
