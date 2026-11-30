// Chapter 5 v2: 5.1 Nurse Handover (C), 5.2 Blind Food Test (U), 5.3 Outcome-Blind Game (D), 5.4 Ping-Pong Dialogue (O), Boss Detective Board
import { store } from '../store.js';
import { createRng } from '../rng.js';
import { audio } from '../audio.js';
import { ui } from '../ui.js';
import {
  showConceptCard,
  openGameShell,
  finishV2Stage,
  vibrateFeedback,
  checkAssistOffer
} from './common.js';

export function launchCh5Stage(stage, onDone) {
  if (stage === '5.1') showConceptCard('5.1', () => runStage5_1(onDone));
  else if (stage === '5.2') showConceptCard('5.2', () => runStage5_2(onDone));
  else if (stage === '5.3') showConceptCard('5.3', () => runStage5_3(onDone));
  else if (stage === '5.4') showConceptCard('5.4', () => runStage5_4(onDone));
  else if (stage === 'boss') checkAssistOffer(5, (assist) => showConceptCard('boss5', () => runCh5Boss(assist, onDone)));
}

// 5.1 Nurse Handover (C): order 8 cards, keep 5 relevant + outcome last (Sec 15.1)
function runStage5_1(onDone) {
  const rng = createRng('nurse_handover');
  let list = rng.shuffle(window.GAME_DATA.ch5.nursing_cards || []).map(c => ({
    ...c,
    included: c.kind !== 'irr'
  }));
  // Ensure randomized order where sometimes outcome is near top initially
  const includedIds = new Set(list.map(c => c.id));

  const render = () => {
    const chosen = list.filter(c => includedIds.has(c.id));
    openGameShell({
      cardId: '5.1',
      taskText: 'کارت‌های بی‌ربط رو خط بزن و «نتیجه‌ی آخر» رو بفرست پایین',
      briefText: 'قبل از گفتنِ «مریض خوب شد یا بدتر شد»، واقعیت‌ها رو بگو تا پرستار بعدی گول نتیجه رو نخوره.',
      step: 1,
      totalSteps: 1,
      domain: 'nursing',
      gestureType: 'tap',
      gestureHint: 'با ▲/▼ جابه‌جا کن و چیزای بی‌ربط رو خط بزن',
      bodyHtml: `
        <div style="display:flex;flex-direction:column;gap:4px">
          ${list.map((c, i) => {
            const on = includedIds.has(c.id);
            return `
              <div class="card-box" style="margin:0;padding:4px 7px;display:flex;align-items:center;justify-content:space-between;gap:5px;opacity:${on ? 1 : 0.42};border-color:${c.kind === 'outcome' ? '#f4b942' : ''}">
                <div style="min-width:0;flex:1;font-size:11.5px;line-height:1.35">
                  <span style="color:#94a3b8">${i + 1}.</span> ${c.text}
                </div>
                <div style="display:flex;gap:3px;flex-shrink:0">
                  <button type="button" class="btn btn-sm n-up" data-i="${i}" style="min-width:28px;min-height:28px;padding:1px 4px;font-size:11px" ${i === 0 ? 'disabled' : ''}>▲</button>
                  <button type="button" class="btn btn-sm n-dn" data-i="${i}" style="min-width:28px;min-height:28px;padding:1px 4px;font-size:11px" ${i === list.length - 1 ? 'disabled' : ''}>▼</button>
                  <button type="button" class="btn btn-sm ${on ? 'btn-ok' : 'btn-danger'} n-tg" data-id="${c.id}" style="min-height:28px;padding:1px 7px;font-size:11px">${on ? '✓' : 'حذف'}</button>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      `,
      footerHtml: `<button class="btn game-primary-btn" id="n-send" ${chosen.length >= 2 ? '' : 'disabled'}>تحویل گزارش شیفت به همکار ◀</button>`
    });

    document.querySelectorAll('.n-up').forEach(b => b.onclick = () => {
      const i = Number(b.dataset.i);
      [list[i - 1], list[i]] = [list[i], list[i - 1]];
      audio.playSfx('click');
      render();
    });
    document.querySelectorAll('.n-dn').forEach(b => b.onclick = () => {
      const i = Number(b.dataset.i);
      [list[i + 1], list[i]] = [list[i], list[i + 1]];
      audio.playSfx('click');
      render();
    });
    document.querySelectorAll('.n-tg').forEach(b => b.onclick = () => {
      const id = b.dataset.id;
      if (includedIds.has(id)) includedIds.delete(id);
      else includedIds.add(id);
      audio.playSfx('click');
      render();
    });

    document.getElementById('n-send').onclick = () => {
      const activeList = list.filter(c => includedIds.has(c.id));
      const relCount = activeList.filter(c => c.kind === 'rel').length;
      const irrCount = activeList.filter(c => c.kind === 'irr').length;
      const comp = Math.max(0, (relCount / 5) * 100 - irrCount * 15);
      const outcomeIdx = activeList.findIndex(c => c.kind === 'outcome');
      const outcomeLast = outcomeIdx === activeList.length - 1;
      const orderScore = outcomeLast ? 100 : (outcomeIdx === 0 ? 0 : 40);
      const total = Math.round(0.5 * comp + 0.5 * orderScore);
      const colQuality = outcomeLast ? 80 : 60;

      const revealHtml = `
        <div class="card-box" style="margin:0;font-size:12.5px">
          📊 دقتِ تصمیم پرستارِ شیفت بعدی: <b>${colQuality}</b> از ۱۰۰ (${outcomeLast ? 'چون نتیجه تهِ گزارش بود، واقعیت‌ها رو کامل دید ✓' : 'چون نتیجه همون اول لو رفت، قضاوتش ۲۰ نمره افت کرد!'}).
        </div>
      `;
      finishV2Stage({
        chapter: 5,
        stage: '5.1',
        cardId: '5.1',
        title: 'تحویل شیفت پرستار',
        score: total,
        axis: 'SBI',
        reflectionText: `از ۵ تا نکته‌ی مهمِ مریض، ${relCount} مورد رو توی گزارش نگه داشتی و نتیجه‌ی آخر رو ${outcomeLast ? 'ته لیست گذاشتی ✓' : 'ته لیست نذاشتی ✗'}.`,
        revealHtml,
        onReplay: () => runStage5_1(onDone),
        onNext: () => showConceptCard('5.2', () => runStage5_2(onDone)),
        onDone
      });
    };
  };
  render();
}

// 5.2 Blind Food Test (U): 3 recipes x 2 labels (6 tastings Round 1) + 6 blind tastings Round 2 (Sec 15.2)
function runStage5_2(onDone) {
  const dishes = window.GAME_DATA.ch5.cooking_dishes || [];
  const rng = createRng('cooking_blind');
  const r1Deck = rng.shuffle([
    { dish: dishes[0], label: '👨‍🍳 سرآشپز مشهور' },
    { dish: dishes[0], label: '👤 ناشناس' },
    { dish: dishes[1], label: '👨‍🍳 سرآشپز مشهور' },
    { dish: dishes[1], label: '👤 ناشناس' },
    { dish: dishes[2], label: '👨‍🍳 سرآشپز مشهور' },
    { dish: dishes[2], label: '👤 ناشناس' }
  ]);
  const r2Deck = rng.shuffle(r1Deck.map(x => ({ dish: x.dish, label: '🍽️ بشقاب بی‌برچسب (تست کور)' })));

  let round = 1;
  let idx = 0;
  const r1Scores = [];
  const r2Scores = [];
  let sliderVal = 6;

  const renderTasting = () => {
    const deck = round === 1 ? r1Deck : r2Deck;
    if (round === 1 && idx >= deck.length) {
      round = 2;
      idx = 0;
      renderTasting();
      return;
    }
    if (round === 2 && idx >= deck.length) {
      // Compare Round 1 (same dish pairs or overall bias by label)
      const diffs = [];
      dishes.forEach(d => {
        const fam = r1Scores.find(x => x.id === d.id && x.labeledFamous)?.val ?? 5;
        const unk = r1Scores.find(x => x.id === d.id && !x.labeledFamous)?.val ?? 5;
        diffs.push(Math.abs(fam - unk));
      });
      const avgDiff = diffs.reduce((a, b) => a + b, 0) / Math.max(1, diffs.length);
      const score = Math.max(0, Math.round(100 - avgDiff * 20));
      const aFam = r1Scores.find(x => x.id === 'A' && x.labeledFamous)?.val ?? 0;
      const aUnk = r1Scores.find(x => x.id === 'A' && !x.labeledFamous)?.val ?? 0;

      finishV2Stage({
        chapter: 5,
        stage: '5.2',
        cardId: '5.2',
        title: 'تست کور غذا',
        score,
        axis: 'SBI',
        reflectionText: `به غذای A وقتی اسمِ معروف داشت نمره‌ی ${aFam} و وقتی بی‌نام بود نمره‌ی ${aUnk} دادی — یعنی برچسب باعث ${avgDiff.toFixed(1)} نمره جابه‌جایی شد!`,
        onReplay: () => runStage5_2(onDone),
        onNext: () => showConceptCard('5.3', () => runStage5_3(onDone)),
        onDone
      });
      return;
    }

    const item = deck[idx];
    sliderVal = 6;
    openGameShell({
      cardId: '5.2',
      taskText: round === 1 ? 'با دیدن برچسب غذا نمره بده' : 'دور ۲ (تست کور): بدون برچسب نمره بده',
      briefText: round === 1
        ? 'الان اسم آشپز روی بشقابه؛ ببین طعم غذا رو چقدر مستقل از اسم قضاوت می‌کنی.'
        : 'الان اسم‌ها پنهان شدن تا معلوم شه وقتی برچسب نیست، طعم واقعی چقدر فرق داره!',
      step: (round - 1) * 6 + idx + 1,
      totalSteps: 12,
      domain: 'cooking',
      bodyHtml: `
        <div class="concept-card-view">
          <div style="font-size:38px">🍽️</div>
          <span class="pill-badge" style="align-self:center">${item.label}</span>
          <strong style="font-size:17px;color:var(--accent-strong)">${item.dish.name}</strong>
          <div style="font-size:13px;color:#cbd5e1">${item.dish.desc}</div>
        </div>
        <div class="card-box" style="margin:0">
          <div class="slider-row">
            <span>نمره‌ی طعم (۱ تا ۱۰):</span>
            <input type="range" id="ck-sl" min="1" max="10" value="${sliderVal}" />
            <b id="ck-v">${sliderVal}</b>
          </div>
        </div>
      `,
      footerHtml: `<button class="btn game-primary-btn" id="ck-next">ثبت نمره ◀</button>`
    });
    const sl = document.getElementById('ck-sl');
    sl.oninput = () => { sliderVal = Number(sl.value); document.getElementById('ck-v').textContent = String(sliderVal); };
    document.getElementById('ck-next').onclick = () => {
      if (round === 1) {
        r1Scores.push({ id: item.dish.id, labeledFamous: item.label.includes('مشهور'), val: sliderVal });
      } else {
        r2Scores.push({ id: item.dish.id, val: sliderVal });
      }
      audio.playSfx('click');
      idx++;
      renderTasting();
    };
  };
  renderTasting();
}

// 5.3 Outcome-Blind Game (D): Part A rate 6 coach processes before & after outcome; Part B match 4 advisors (Sec 15.3)
function runStage5_3(onDone) {
  const procs = window.GAME_DATA.ch5.coach_processes || [];
  const motives = window.GAME_DATA.ch5.advisor_motives || [];
  const preRatings = {};
  const postRatings = {};
  const matches = {};
  let phase = 'pre'; // pre -> post -> match
  let idx = 0;

  const render = () => {
    if (phase === 'pre' && idx < procs.length) {
      const p = procs[idx];
      let val = 6;
      openGameShell({
        cardId: '5.3',
        taskText: 'بخش اول — کیفیت کار مربی رو (بدون نتیجه) نمره بده',
        briefText: 'هنوز نمی‌دونیم بازی رو برده یا باخته؛ فقط منطقِ کارش رو نمره بده.',
        step: idx + 1,
        totalSteps: 13,
        domain: 'football',
        bodyHtml: `
          <div class="concept-card-view">
            <div style="font-size:32px">📋⚽</div>
            <p style="font-size:15px;font-weight:700">${p.process}</p>
          </div>
          <div class="card-box" style="margin:0">
            <div class="slider-row"><span>نمره (۱ تا ۱۰):</span><input type="range" id="ob-sl" min="1" max="10" value="${val}" /><b id="ob-v">${val}</b></div>
          </div>
        `,
        footerHtml: `<button class="btn game-primary-btn" id="ob-next">ثبت نمره ◀</button>`
      });
      const sl = document.getElementById('ob-sl');
      sl.oninput = () => { val = Number(sl.value); document.getElementById('ob-v').textContent = String(val); };
      document.getElementById('ob-next').onclick = () => {
        preRatings[p.id] = val;
        idx++;
        if (idx >= procs.length) { phase = 'post'; idx = 0; }
        render();
      };
      return;
    }

    if (phase === 'post' && idx < procs.length) {
      const p = procs[idx];
      let val = preRatings[p.id] || 6;
      openGameShell({
        cardId: '5.3',
        taskText: 'نتیجه لو رفت! هنوز به همون تصمیم چه نمره‌ای می‌دی؟',
        briefText: 'اگه کارِ درست باخت آورد یا کارِ غلط شانسکی گل شد، نباید نمره‌ات به منطق مربی عوض شه.',
        step: 6 + idx + 1,
        totalSteps: 13,
        domain: 'football',
        bodyHtml: `
          <div class="concept-card-view">
            <p style="font-size:14.5px;font-weight:700">${p.process}</p>
            <div class="feedback-banner info" style="margin:0">نتیجه: ${p.outcome} (نمره‌ی قبلیت: ${preRatings[p.id]})</div>
          </div>
          <div class="card-box" style="margin:0">
            <div class="slider-row"><span>نمره‌ی الان (۱ تا ۱۰):</span><input type="range" id="ob-sl2" min="1" max="10" value="${val}" /><b id="ob-v2">${val}</b></div>
          </div>
        `,
        footerHtml: `<button class="btn game-primary-btn" id="ob-next2">ثبت نمره‌ی دوم ◀</button>`
      });
      const sl2 = document.getElementById('ob-sl2');
      sl2.oninput = () => { val = Number(sl2.value); document.getElementById('ob-v2').textContent = String(val); };
      document.getElementById('ob-next2').onclick = () => {
        postRatings[p.id] = val;
        idx++;
        if (idx >= procs.length) { phase = 'match'; }
        render();
      };
      return;
    }

    // Part B: Match 4 advisors to motives
    const roles = ['فروشنده', 'پورسانت‌بگیر', 'دوست', 'بی‌طرف'];
    const allChosen = motives.every(m => matches[m.id]);
    openGameShell({
      cardId: '5.3',
      taskText: 'بخش دوم — ببین هر کی دنبال چه نفعیه و انتخابش کن',
      briefText: 'قبل از قبول کردن حرف هر مشاور، ببین خودِ اون آدم از این حرف چه سودی می‌بره.',
      step: 13,
      totalSteps: 13,
      domain: 'football',
      bodyHtml: `
        <div style="display:flex;flex-direction:column;gap:5px">
          ${motives.map(m => `
            <div class="card-box" style="margin:0;padding:6px 8px">
              <div style="font-size:11.5px;margin-bottom:4px">${m.quote}</div>
              <div style="display:flex;gap:4px;flex-wrap:wrap">
                ${roles.map(r => `
                  <button type="button" class="btn btn-sm am-pick ${matches[m.id] === r ? 'btn-primary' : ''}" data-m="${m.id}" data-r="${r}" style="flex:1;min-width:68px;min-height:30px;padding:2px 5px;font-size:11px">${r}</button>
                `).join('')}
              </div>
            </div>
          `).join('')}
        </div>
      `,
      footerHtml: `<button class="btn game-primary-btn" id="ob-finish" ${allChosen ? '' : 'disabled'}>ثبت جواب‌ها ◀</button>`
    });

    document.querySelectorAll('.am-pick').forEach(b => b.onclick = () => {
      matches[b.dataset.m] = b.dataset.r;
      audio.playSfx('click');
      render();
    });

    document.getElementById('ob-finish').onclick = () => {
      const meanDelta = procs.reduce((s, p) => s + Math.abs((preRatings[p.id] || 0) - (postRatings[p.id] || 0)), 0) / procs.length;
      const stability = Math.max(0, 100 - meanDelta * 20);
      const rightMatches = motives.filter(m => matches[m.id] === m.correct).length;
      const matchPct = (rightMatches / motives.length) * 100;
      const score = Math.round(0.5 * stability + 0.5 * matchPct);
      const changedCount = procs.filter(p => Math.abs((preRatings[p.id] || 0) - (postRatings[p.id] || 0)) >= 2).length;

      finishV2Stage({
        chapter: 5,
        stage: '5.3',
        cardId: '5.3',
        title: 'داوری بدون دیدن نتیجه',
        score,
        axis: 'RI',
        reflectionText: `نمره‌ی ${changedCount} تا از تصمیم‌ها رو بعد از دیدنِ نتیجه عوض کردی و از ۴ مشاور، نیتِ ${rightMatches} نفر رو درست حدس زدی.`,
        onReplay: () => runStage5_3(onDone),
        onNext: () => showConceptCard('5.4', () => runStage5_4(onDone)),
        onDone
      });
    };
  };
  render();
}

// 5.4 Dialogue Ping-Pong (O): 3 friends, 5 turns, keep openness > 50 AND raise flaw in turns 3-5 (Sec 15.4)
function runStage5_4(onDone) {
  const friends = window.GAME_DATA.ch5.pingpong_friends || [];
  let fIdx = 0;
  let wins = 0;
  let turn = 1;
  let openness = friends[0]?.startOpen || 65;
  let flawRaised = false;

  const resetFriend = () => {
    turn = 1;
    openness = friends[fIdx]?.startOpen || 60;
    flawRaised = false;
  };

  const renderTurn = () => {
    if (fIdx >= friends.length) {
      const score = Math.round((wins / friends.length) * 100);
      finishV2Stage({
        chapter: 5,
        stage: '5.4',
        cardId: '5.4',
        title: 'پینگ‌پنگ گفت‌وگو',
        score,
        axis: 'SBI',
        reflectionText: `با ${wins} نفر از ۳ دوستت تونستی هم ایراد رو بگی و هم گوشش رو باز نگه داری.`,
        onReplay: () => runStage5_4(onDone),
        onNext: () => checkAssistOffer(5, (a) => showConceptCard('boss5', () => runCh5Boss(a, onDone))),
        onDone
      });
      return;
    }

    const fr = friends[fIdx];
    const inFlawWindow = turn >= 3;
    const options = [
      {
        label: inFlawWindow
          ? '«موافقم و می‌خوای نظر من رو درباره‌ی ریسکش بشنوی؟» (+۱۴ حوصله، ایراد گفته شد ✓)'
          : '«موافقم و چی باعث می‌شه نظرت عوض شه؟» (+۱۲ گوش شنوا)',
        delta: inFlawWindow ? 14 : 12,
        isFlaw: inFlawWindow
      },
      {
        label: '«درسته، خب خودت چی فکر می‌کنی؟» (خنثی ۰)',
        delta: 0,
        isFlaw: false
      },
      {
        label: '«ولی اشتباه می‌کنی! تو همیشه عجولانه تصمیم می‌گیری.» (−۲۵ گارد بسته)',
        delta: -25,
        isFlaw: false
      }
    ];

    openGameShell({
      cardId: '5.4',
      taskText: `${fr.name} (نوبت ${turn}/۵): گوش شنوا رو بالای ۵۰ نگه دار و تو نوبت ۳ تا ۵ ایراد رو بگو`,
      briefText: 'با گفتن «و...» به جای «ولی...» دوستت رو توی بحث نگه دار تا بتونی نوبت ۳ به بعد ایرادش رو بگی.',
      step: fIdx * 5 + turn,
      totalSteps: friends.length * 5,
      domain: 'whatsapp',
      meowMood: `گوش شنوا: ${openness}/100`,
      bodyHtml: `
        <div class="concept-card-view">
          <div style="display:flex;justify-content:space-between;align-items:center;font-size:13px">
            <strong>🗣️ ${fr.name}</strong>
            <span class="pill-badge ${openness > 50 ? 'pill-good' : 'pill-bad'}">گوش شنوا: ${openness}٪ ${flawRaised ? '| ایراد گفته شد ✓' : ''}</span>
          </div>
          <div class="tilt-track" style="width:100%;height:12px">
            <div style="width:${openness}%;height:100%;background:${openness > 50 ? '#38c172' : '#ef5753'}"></div>
          </div>
          <p style="font-size:13.5px;color:#cbd5e1">${fr.topic}</p>
        </div>
        <div style="display:flex;flex-direction:column;gap:8px">
          ${options.map((op, oi) => `<button type="button" class="choice-btn pp-opt" data-oi="${oi}">${op.label}</button>`).join('')}
        </div>
      `
    });

    document.querySelectorAll('.pp-opt').forEach(b => b.onclick = () => {
      const op = options[Number(b.dataset.oi)];
      openness = Math.max(0, Math.min(100, openness + op.delta));
      if (op.isFlaw) flawRaised = true;
      vibrateFeedback(op.delta >= 0);
      audio.playSfx(op.delta >= 0 ? 'success' : 'fail');
      if (turn >= 5) {
        const won = openness > 50 && flawRaised;
        if (won) wins++;
        ui.toast(won ? `✓ ${fr.name} هم گوش داد هم اشکال را شنید!` : `✗ گفت‌وگو با ${fr.name} به دو شرط نرسید.`);
        fIdx++;
        resetFriend();
      } else {
        turn++;
      }
      renderTurn();
    });
  };
  renderTurn();
}

// Chapter 5 Boss: Detective Board — 5 suspects H1..H5 (H3 true), 10 clues, 4 CUDOS steps (Sec 15.5)
function runCh5Boss(assistMode, onDone) {
  const clues = window.GAME_DATA.ch5.detective_clues || [];
  const suspects = ['H1', 'H2', 'H3', 'H4', 'H5'];
  const collected = new Set();
  let step = 1; // 1: Collect all 10, 2: Mask names, 3: Pre-clue priors, 4: Update after team challenge
  const probs = { H1: 20, H2: 20, H3: 20, H4: 20, H5: 20 };

  const render = () => {
    if (step === 1) {
      openGameShell({
        cardId: 'boss5',
        taskText: `گام ۱ از ۴: همه‌ی ۱۰ سرنخ رو بردار رو تخته (${collected.size}/۱۰)`,
        briefText: 'اول همه‌ی سرنخ‌ها رو — حتی حرفای آدمی که ازش خوشت نمیاد — جمع کن.',
        step: 1,
        totalSteps: 4,
        domain: 'court',
        bodyHtml: `
          <div class="compact-list-grid">
            ${clues.map(c => {
              const on = collected.has(c.id);
              return `
                <button type="button" class="btn btn-sm ${on ? 'btn-ok' : ''}" data-dc="${c.id}" style="text-align:right;justify-content:flex-start;padding:4px 7px;font-size:11px;min-height:32px">
                  ${on ? '✓ ' : '+ '}${c.speaker}: ${c.text}
                </button>
              `;
            }).join('')}
          </div>
        `,
        footerHtml: `<button class="btn game-primary-btn" id="b5-s1" ${collected.size >= 8 ? '' : 'disabled'}>گام بعدی: پنهان کردن اسم‌ها ◀</button>`
      });
      document.querySelectorAll('[data-dc]').forEach(b => b.onclick = () => {
        const id = b.dataset.dc;
        if (collected.has(id)) collected.delete(id);
        else collected.add(id);
        audio.playSfx('click');
        render();
      });
      document.getElementById('b5-s1').onclick = () => { step = 2; render(); };
      return;
    }

    if (step === 2) {
      openGameShell({
        cardId: 'boss5',
        taskText: 'گام ۲ از ۴: اسم گوینده‌ها مخفی شد تا بی‌طرفانه بخونی',
        briefText: 'الان دیگه نمی‌بینی کی چی گفته؛ فقط خودِ سرنخ‌ها رو با ذهن باز بخون.',
        step: 2,
        totalSteps: 4,
        domain: 'court',
        bodyHtml: `
          <div class="card-box" style="margin:0;padding:7px 9px;font-size:11.5px;line-height:1.45">
            ${[...collected].map(id => {
              const c = clues.find(x => x.id === id);
              return `<div style="margin-bottom:3px">🎭 <b>ناشناس:</b> ${c.text}</div>`;
            }).join('')}
          </div>
        `,
        footerHtml: `<button class="btn game-primary-btn" id="b5-s2">بزن بریم حدس اولیه ◀</button>`
      });
      document.getElementById('b5-s2').onclick = () => { step = 3; render(); };
      return;
    }

    if (step === 3 || step === 4) {
      const challengeMsg = step === 4
        ? '👥 گام ۴ (مخالفت): داده‌ی H3 (اعتبار ۸۸٪ و ۹۵٪) بسیار سنگین‌تر از بقیه است! درصدهایت را به‌روز کن:'
        : '🎯 گام ۳ (کور): احتمال اولیه‌ی هر ۵ مظنون را تنظیم کن:';
      openGameShell({
        cardId: 'boss5',
        taskText: step === 3 ? 'گام ۳ از ۴: درصد اولیه رو بده' : 'گام ۴ از ۴: با چالش تیم احتمال‌ها رو به‌روز کن',
        briefText: step === 3
          ? 'بر اساس شواهدِ بدون اسم، حدس بزن کدوم فرضیه واقعی‌تره.'
          : 'دلیل‌های قوی‌تر تیم رو دیدی؛ درصدت رو با خیال راحت اصلاح کن.',
        step,
        totalSteps: 4,
        domain: 'court',
        bodyHtml: `
          ${assistMode ? '<div class="feedback-banner info" style="margin:0;font-size:12px">🤝 کمک: ۶ سرنخ قوی از H3 حمایت می‌کنند.</div>' : ''}
          <div class="feedback-banner info" style="margin:0;font-size:12.5px">${challengeMsg}</div>
          <div style="display:flex;flex-direction:column;gap:6px">
            ${suspects.map(h => `
              <div class="slider-row" style="margin:2px 0">
                <b style="min-width:34px">${h}</b>
                <input type="range" class="h-sl" data-h="${h}" min="1" max="95" value="${probs[h]}" />
                <b id="hv-${h}">${probs[h]}٪</b>
              </div>
            `).join('')}
          </div>
        `,
        footerHtml: `<button class="btn game-primary-btn" id="b5-s34">${step === 3 ? 'شنیدن چالش گروه دوستان ◀' : 'اعلام مظنون نهایی و پرده‌برداری ◀'}</button>`
      });

      document.querySelectorAll('.h-sl').forEach(sl => sl.oninput = () => {
        const h = sl.dataset.h;
        probs[h] = Number(sl.value);
        document.getElementById(`hv-${h}`).textContent = `${probs[h]}٪`;
      });

      document.getElementById('b5-s34').onclick = () => {
        if (step === 3) { step = 4; render(); return; }
        const sumP = Math.max(1, Object.values(probs).reduce((a, b) => a + b, 0));
        const normH3 = probs.H3 / sumP;
        const logNorm = Math.max(0, Math.min(60, Math.round(normH3 * 75)));
        const stepBonus = (collected.size === 10 ? 10 : 5) + 30; // +10 per CUDOS step (max 40)
        const total = Math.min(100, logNorm + stepBonus);
        const passed = normH3 >= 0.30 && total >= 55;

        store.recordBossResult(5, total, passed);
        finishV2Stage({
          chapter: 5,
          stage: 'boss',
          cardId: 'boss5',
          title: 'تخته‌ی کارآگاه',
          score: total,
          passed,
          axis: 'SBI',
          reflectionText: `هر ${collected.size} تا سرنخ رو جمع کردی و در آخر احتمال فرضیه‌ی اصلی (H3 — همون حرفِ آقای ترشرو) رو ${Math.round(normH3 * 100)}٪ زدی.`,
          revealHtml: passed
            ? `<div class="feedback-banner good" style="margin:0">🗝️ <b>سرنخ ۵ باز شد + ماسک بی‌نام فعال شد!</b> هشدار آقای ترشرو با اینکه لحن تلخی داشت، ۹۰٪ درست از آب درومد.</div>`
            : `<div class="feedback-banner" style="margin:0">همه‌ی ۱۰ سرنخ رو بردار و بالاترین احتمال رو به فرضیه‌ی H3 بده.</div>`,
          onReplay: () => runCh5Boss(assistMode, onDone),
          onDone
        });
      };
    }
  };
  render();
}
