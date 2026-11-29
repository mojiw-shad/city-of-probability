// Chapter 5: Magician's Theater (CUDOS) — Plain Everyday Persian + How-To Guides
import { store } from '../store.js';
import { createRng } from '../rng.js';
import { audio } from '../audio.js';
import { ui } from '../ui.js';
import { howtoBox, finishStageScreen, checkAssistOffer } from './common.js';

export function launchCh5Stage(stageId, onDone) {
  const data = window.GAME_DATA.ch5;
  if (stageId === '5.1') runStage5_1(data.sharing_5_1, onDone);
  else if (stageId === '5.2') runStage5_2(data.universalism_5_2, onDone);
  else if (stageId === '5.3') runStage5_3(data.disinterested_5_3, onDone);
  else if (stageId === '5.4') runStage5_4(data.skepticism_5_4, onDone);
  else if (stageId === 'boss') checkAssistOffer(5, (assist) => runCh5Boss(data.boss_magic, assist, onDone));
}

function runStage5_1(sh, onDone) {
  const picked = new Set();
  let outcomeFirst = false;

  const render = () => {
    ui.openModal(`
      <div class="modal-header">
        <div>
          <div class="modal-title">🗃️ ۵.۱ عادت اول: همه‌ی اطلاعات رو رو کن (اتاق کیانا)</div>
          <div class="modal-subtitle">پرونده: ${sh.title}</div>
        </div>
      </div>
      ${howtoBox('اگه می‌خوای دوستانت درست قضاوت کنن، همه‌ی نکته‌های مهم (حتی چیزهای تلخ و نگران‌کننده) رو بهشون بگو و حواست باشه خبرِ نتیجه‌ی آخر رو همون اول لو ندی (تیکِ پایین رو نزن تا نظرشون خراب نشه!). کارت‌های بی‌ربط رو هم انتخاب نکن.')}
      <div style="display:flex;flex-direction:column;gap:6px;max-height:42vh;overflow-y:auto">
        ${sh.cards.map(c => `
          <button class="choice-btn ${picked.has(c.id) ? 'btn-primary' : ''}" data-sh="${c.id}">
            ${picked.has(c.id) ? '✓ [به گروه می‌گم] ' : '☐ '} ${c.text}
          </button>
        `).join('')}
      </div>
      <div class="card-box" style="margin-top:10px">
        <label style="display:flex;align-items:center;gap:8px;cursor:pointer">
          <input type="checkbox" id="sh-ord" ${outcomeFirst ? 'checked' : ''} />
          <span>نتیجه‌ی آخرش رو همین اول به گروه بگم! (کار خوبیه؟)</span>
        </label>
      </div>
      <button class="btn btn-ok" style="width:100%" id="sh-go">تحویل اطلاعات به گروه ۵ نفره</button>
    `);
    document.querySelectorAll('[data-sh]').forEach(b => b.onclick = () => {
      const id = b.dataset.sh;
      if (picked.has(id)) picked.delete(id); else picked.add(id);
      render();
    });
    document.getElementById('sh-ord').onchange = (e) => { outcomeFirst = e.target.checked; };
    document.getElementById('sh-go').onclick = () => {
      const relevant = sh.cards.filter(c => c.kind === 'relevant');
      const relPicked = relevant.filter(c => picked.has(c.id)).length;
      const irrelPicked = sh.cards.filter(c => c.kind === 'irrelevant' && picked.has(c.id)).length;
      const compScore = Math.max(0, Math.round((relPicked / relevant.length) * 100) - irrelPicked * 15);
      const ordScore = outcomeFirst ? 0 : 100;
      const total = Math.round(0.5 * compScore + 0.5 * ordScore);
      const panelDelta = outcomeFirst ? -20 : 0;
      finishStageScreen({
        chapter: 5, stage: '5.1', title: '۵.۱ عادت اول: روراستی و سانسور نکردن', score: total,
        revealText: `وقتی نتیجه‌ی بد رو اول بگی، نظر بقیه حدود ${Math.abs(panelDelta)} نمره خراب می‌شه! گفتن همه‌ی حقایقِ مهم (حتی تلخ‌هاش) و نگه داشتن نتیجه برای آخر، کمک می‌کنه بقیه بی‌طرف نظر بدن.`,
        onDone
      });
    };
  };
  render();
}

function runStage5_2(ideas, onDone) {
  let phase = 'named';
  let idx = 0;
  const namedRatings = [];
  const anonRatings = [];
  const rng = createRng('ch5_univ');
  const anonOrder = rng.shuffle(ideas.map((_, i) => i));

  const render = () => {
    if (phase === 'named' && idx >= ideas.length) {
      phase = 'anon';
      idx = 0;
    }
    if (phase === 'anon' && idx >= ideas.length) {
      let diffSum = 0;
      for (let i = 0; i < ideas.length; i++) diffSum += Math.abs(namedRatings[i] - anonRatings[i]);
      const sbi = diffSum / ideas.length;
      const score = Math.max(0, Math.round(100 - sbi * 20));
      finishStageScreen({
        chapter: 5, stage: '5.2', title: '۵.۲ عادت دوم: حرف رو از گوینده جدا کن', score,
        revealText: `میانگین تغییر نمره‌هات بین وقتی اسم گوینده رو می‌دیدی و وقتی بی‌نام بود: ${sbi.toFixed(2)} نمره! ایده‌ها کاملاً یکسان بودن — باید خودِ حرف رو بسنجیم، نه قیافه و اخلاق گوینده رو.`,
        onDone
      });
      return;
    }

    const origIdx = phase === 'named' ? idx : anonOrder[idx];
    const it = ideas[origIdx];
    const speaker = phase === 'named'
      ? (it.biasDir < 0 ? it.unlikedSpeaker : it.likedSpeaker)
      : '🎭 گوینده‌ی ناشناس (نقاب بی‌نام)';

    ui.openModal(`
      <div class="modal-header">
        <div>
          <div class="modal-title">🎭 ۵.۲ اتاق اوریا: ${phase === 'named' ? 'دور اول (با اسم گوینده)' : 'دور دوم (بی‌نام!)'} — ${idx + 1}/8</div>
          <div class="modal-subtitle">از ۱ تا ۱۰ به این فکر نمره بده</div>
        </div>
      </div>
      ${howtoBox('ببین این فکر چقدر خوب و منطقیه و از ۱ تا ۱۰ بهش نمره بده. حواست باشه گول محبوب بودن یا بداخلاق بودن گوینده‌اش رو نخوری!')}
      <div class="card-box">
        <div class="pill-badge" style="margin-bottom:6px">${speaker}</div>
        <p style="font-size:15px">${it.idea}</p>
      </div>
      <div class="slider-row"><span>نمره‌ی تو به این ایده:</span><input type="range" id="u-r" min="1" max="10" value="5" oninput="document.getElementById('u-rv').textContent=this.value" /><b id="u-rv">5</b></div>
      <button class="btn btn-primary" id="u-next">ثبت نمره ◀</button>
    `);
    document.getElementById('u-next').onclick = () => {
      const val = Number(document.getElementById('u-r').value);
      if (phase === 'named') namedRatings[origIdx] = val;
      else anonRatings[origIdx] = val;
      idx++;
      render();
    };
  };
  render();
}

function runStage5_3(dis, onDone) {
  let pickedAdv = null;
  let bIdx = 0;
  let phase = 'partA';
  const r1 = [], r2 = [];

  const render = () => {
    if (phase === 'partA') {
      ui.openModal(`
        <div class="modal-header"><div class="modal-title">⚖️ ۵.۳ عادت سوم: کی نفع شخصی داره؟ (اتاق دانیال — بخش ۱)</div></div>
        ${howtoBox('می‌خوایم یه دستگاه بخریم و ۴ نفر نظر می‌دن. ببین کی پول یا سود شخصی از معامله نداره و راست‌حسینی نظر می‌ده، و همون رو انتخاب کن!')}
        <div class="grid-2">
          ${dis.advisors.map(a => `
            <div class="card-box" style="margin-bottom:0">
              <strong>${a.name}</strong>
              <p style="font-size:13px;margin:6px 0">"${a.quote}"</p>
              <div style="font-size:12px;color:#fde68a;margin-bottom:6px">نفعش چیه؟ ${a.motive}</div>
              <button class="btn btn-sm btn-primary" data-adv="${a.id}">این بی‌طرفه، با این مشورت می‌کنم</button>
            </div>
          `).join('')}
        </div>
      `);
      document.querySelectorAll('[data-adv]').forEach(b => b.onclick = () => {
        pickedAdv = b.dataset.adv;
        phase = 'blind1';
        render();
      });
    } else if (phase === 'blind1') {
      if (bIdx >= dis.blindDecisions.length) { phase = 'blind2'; bIdx = 0; render(); return; }
      const d = dis.blindDecisions[bIdx];
      ui.openModal(`
        <div class="modal-header"><div class="modal-title">⚖️ بخش ۲: امتیاز به روش تصمیم (بدون دونستنِ نتیجه‌ی آخر) — ${bIdx + 1}/6</div></div>
        ${howtoBox('اول فقط ببین روشش چطور بوده و از ۱ تا ۱۰ نمره بده. بعدش می‌بینیم آخرش چی شده تا ببینیم چقدر رو حرفت می‌مونی!')}
        <div class="card-box"><p>${d.process}</p></div>
        <div class="slider-row"><span>نمره به روش تصمیم (۱ تا ۱۰):</span><input type="range" id="d1-r" min="1" max="10" value="5" oninput="document.getElementById('d1-v').textContent=this.value" /><b id="d1-v">5</b></div>
        <button class="btn btn-primary" id="d1-ok">ثبت نمره ◀</button>
      `);
      document.getElementById('d1-ok').onclick = () => { r1.push(Number(document.getElementById('d1-r').value)); bIdx++; render(); };
    } else {
      if (bIdx >= dis.blindDecisions.length) {
        const partAScore = pickedAdv === 'adv4' ? 100 : 30;
        let driftSum = 0;
        for (let i = 0; i < r1.length; i++) driftSum += Math.abs(r1[i] - r2[i]);
        const partBScore = Math.max(0, Math.round(100 - (driftSum / r1.length) * 20));
        const total = Math.round(0.5 * partAScore + 0.5 * partBScore);
        finishStageScreen({
          chapter: 5, stage: '5.3', title: '۵.۳ عادت سوم: دیدن نفع شخصی و بی‌طرفی', score: total,
          revealText: `امتیاز انتخاب مشاور بی‌طرف: ${partAScore}٪ | پایبندی به نمره‌ی روشت بعد از دیدن نتیجه: ${partBScore}٪.`,
          onDone
        });
        return;
      }
      const d = dis.blindDecisions[bIdx];
      ui.openModal(`
        <div class="modal-header"><div class="modal-title">⚖️ بخش ۲ (حالا نتیجه‌ی آخرش رو ببین!) — ${bIdx + 1}/6</div></div>
        <div class="card-box">
          <p><strong>روش کارش:</strong> ${d.process}</p>
          <p style="margin-top:6px;color:#ffd166"><strong>آخرش چی شد؟</strong> ${d.outcome}</p>
        </div>
        <div class="slider-row"><span>هنوز به کیفیتِ روشی که انتخاب کرده بود چه نمره‌ای می‌دی؟</span><input type="range" id="d2-r" min="1" max="10" value="${r1[bIdx]}" oninput="document.getElementById('d2-v').textContent=this.value" /><b id="d2-v">${r1[bIdx]}</b></div>
        <button class="btn btn-primary" id="d2-ok">ثبت نمره ◀</button>
      `);
      document.getElementById('d2-ok').onclick = () => { r2.push(Number(document.getElementById('d2-r').value)); bIdx++; render(); };
    }
  };
  render();
}

function runStage5_4(sk, onDone) {
  let idx = 0, wins = 0;
  const renderDialogue = () => {
    if (idx >= sk.dialogues.length) {
      const score = Math.round((wins / sk.dialogues.length) * 100);
      finishStageScreen({
        chapter: 5, stage: '5.4', title: '۵.۴ عادت چهارم: مخالفتِ دوستانه', score,
        revealText: `توی ${wins} از ۳ گفت‌وگو بدون اینکه طرف گارد بگیره و قهر کنه، اشتباهش رو با ادب و کنجکاوی مطرح کردی!`,
        onDone
      });
      return;
    }

    const dlg = sk.dialogues[idx];
    let openness = 60, challenged = false, turns = 0;

    const renderTurn = () => {
      if (turns >= 3 || openness < 50 || challenged) {
        if (challenged && openness >= 50) wins++;
        idx++;
        renderDialogue();
        return;
      }
      ui.openModal(`
        <div class="modal-header">
          <div>
            <div class="modal-title">🗣️ ۵.۴ اتاق امید: ${dlg.topic} (${idx + 1}/3)</div>
            <div class="modal-subtitle">حوصله و گشودگیِ مخاطب برای گوش دادن: ${openness} از ۱۰۰ (نذار زیر ۵۰ بیاد!)</div>
          </div>
        </div>
        ${howtoBox('می‌خوای به دوستت بگی حرفش یه اشکال داره، ولی اگه تند حرف بزنی گارد می‌گیره و گوش نمی‌ده! یه جمله‌ی محترمانه و کنجکاو انتخاب کن که هم اشتباه رو نشون بده هم حوصله‌اش بالای ۵۰ بمونه.')}
        <div class="card-box"><p><strong>${dlg.npc}:</strong> «${dlg.flaw}»</p></div>
        <div style="display:flex;flex-direction:column;gap:6px">
          ${sk.options.map((op, i) => `<button class="choice-btn" data-op="${i}">${op.text}</button>`).join('')}
        </div>
      `);
      document.querySelectorAll('[data-op]').forEach(b => b.onclick = () => {
        const op = sk.options[Number(b.dataset.op)];
        store.checkTextForSwear(op.text);
        openness = Math.max(0, Math.min(100, openness + op.effect.openness));
        if (op.challenge && op.effect.openness > 0 && openness >= 50) challenged = true;
        turns++;
        renderTurn();
      });
    };
    renderTurn();
  };
  renderDialogue();
}

function runCh5Boss(bossData, assistMode, onDone) {
  let step = 1;
  const collected = new Set(bossData.observations.map(o => o.id));
  let maskApplied = false;
  const priors = { H1: 20, H2: 20, H3: 20, H4: 20, H5: 20 };
  const posts = { H1: 10, H2: 10, H3: 55, H4: 15, H5: 10 };

  const render = () => {
    if (step === 1) {
      ui.openModal(`
        <div class="modal-header"><div class="modal-title">👑 آزمون بزرگ فصل ۵ — گام ۱ از ۴: جمع کردن همه‌ی ۱۰ سرنخ</div></div>
        ${howtoBox('استاد ایما روی صحنه یه نفرو غیب کرد! برای اینکه بفهمی کلک کار چیه، باید همه‌ی ۱۰ گزارش رو (حتی اون‌هایی که از گوینده‌شون خوشت نمیاد) نگه داری و حذف نکنی.')}
        <div style="display:flex;flex-direction:column;gap:5px;max-height:46vh;overflow-y:auto">
          ${bossData.observations.map(o => `
            <button class="choice-btn ${collected.has(o.id) ? 'btn-primary' : ''}" data-ob="${o.id}">
              ${collected.has(o.id) ? '✓ ' : '☐ '} [${o.speaker} | اعتبار ${o.reliability}٪] ${o.text}
            </button>
          `).join('')}
        </div>
        <button class="btn btn-ok" style="margin-top:10px;width:100%" id="b5-s1">ادامه به گام ۲ (ماسک بی‌نام) ◀</button>
      `);
      document.querySelectorAll('[data-ob]').forEach(b => b.onclick = () => {
        const id = b.dataset.ob;
        if (collected.has(id)) collected.delete(id); else collected.add(id);
        render();
      });
      document.getElementById('b5-s1').onclick = () => { step = 2; render(); };
    } else if (step === 2) {
      ui.openModal(`
        <div class="modal-header"><div class="modal-title">👑 گام ۲ از ۴: زدن ماسک بی‌نام روی گزارش‌ها</div></div>
        ${howtoBox('بین شاهدها «آقای ترشرو» (همونی که ازش خوشت نمیومد) و «آقای حتماً» هم هستن! اگه ماسک بی‌نام بزنی، اسم‌ها پنهان می‌شن تا فقط روی شواهد تمرکز کنی.')}
        <div style="display:flex;gap:10px">
          <button class="btn btn-primary" style="flex:1" id="b5-mask">🎭 ماسک بی‌نام بزن (همه بشن «گزارشگر ناشناس»)</button>
          <button class="btn" style="flex:1" id="b5-nomask">بدون ماسک ادامه بده</button>
        </div>
      `);
      document.getElementById('b5-mask').onclick = () => { maskApplied = true; step = 3; render(); };
      document.getElementById('b5-nomask').onclick = () => { maskApplied = false; step = 3; render(); };
    } else if (step === 3) {
      ui.openModal(`
        <div class="modal-header"><div class="modal-title">👑 گام ۳ از ۴: حدس اولیه‌ات چیه؟</div></div>
        ${howtoBox('قبل از بررسی دقیقِ سرنخ‌ها، با خط‌کش بگو به هر کدوم از این ۵ توضیح چند درصد شانس می‌دی.')}
        ${bossData.hypotheses.map(h => `
          <div class="slider-row"><span>${h.id}: ${h.name}</span><input type="range" class="pr-sl" data-h="${h.id}" min="5" max="90" value="${priors[h.id]}" /><b>${priors[h.id]}٪</b></div>
        `).join('')}
        <button class="btn btn-primary" id="b5-s3">ثبت و رفتن به گام آخر ◀</button>
      `);
      document.querySelectorAll('.pr-sl').forEach(s => s.oninput = (e) => {
        priors[s.dataset.h] = Number(e.target.value);
        s.nextElementSibling.textContent = `${e.target.value}٪`;
      });
      document.getElementById('b5-s3').onclick = () => { step = 4; render(); };
    } else {
      ui.openModal(`
        <div class="modal-header"><div class="modal-title">👑 گام ۴ از ۴: نتیجه‌گیری نهایی با ${collected.size} سرنخ</div></div>
        ${howtoBox('حالا با توجه به سرنخ‌های پایین، امتیاز توضیح درست (احتمالاً توضیح آینه‌ی کج و دریچه‌ی مخفی، H3) رو بالا ببر!')}
        ${assistMode ? '<div class="feedback-banner info">💡 راهنمای کمکی: شواهد H2، H4 و H5 رو رد کردن؛ H3 توضیح درستیه!</div>' : ''}
        <div class="card-box" style="max-height:130px;overflow-y:auto;font-size:12px">
          ${Array.from(collected).map(id => {
            const o = bossData.observations.find(x => x.id === id);
            return `<div>• <b>${maskApplied ? o.anonName : o.speaker}:</b> ${o.text}</div>`;
          }).join('')}
        </div>
        ${bossData.hypotheses.map(h => `
          <div class="slider-row"><span>${h.id}: ${h.name}</span><input type="range" class="po-sl" data-h="${h.id}" min="1" max="95" value="${posts[h.id]}" /><b>${posts[h.id]}٪</b></div>
        `).join('')}
        <button class="btn btn-ok" style="width:100%" id="b5-fin">اعلام راز شعبده ◀</button>
      `);
      document.querySelectorAll('.po-sl').forEach(s => s.oninput = (e) => {
        posts[s.dataset.h] = Number(e.target.value);
        s.nextElementSibling.textContent = `${e.target.value}٪`;
      });
      document.getElementById('b5-fin').onclick = () => {
        const sumPost = Object.values(posts).reduce((a, b) => a + b, 0) || 1;
        const pH3 = posts.H3 / sumPost;
        const logBonus = Math.max(0, Math.min(60, Math.round(60 * (1 + Math.log10(Math.max(0.05, pH3))))));
        const cudosBonus = (collected.size === 10 ? 10 : Math.round(collected.size)) + (maskApplied ? 10 : 0) + 10 + 10;
        const score = Math.min(100, logBonus + cudosBonus);
        const passed = score >= 65 && pH3 >= 0.4;
        store.recordBossResult(5, score, passed);
        if (passed) store.unlockTool('N');
        ui.refreshHUD();
        audio.playSfx(passed ? 'star' : 'fail');
        ui.openModal(`
          <div class="modal-header"><div class="modal-title">${passed ? '🎩 مچِ کلک شعبده‌باز رو گرفتی!' : '🎭 هنوز سرنخ‌ها کامل کنار هم چیده نشدن'}</div></div>
          <div class="feedback-banner ${passed ? 'good' : 'bad'}">
            <p>سهمی که به راز واقعی (H3) دادی: <b>${Math.round(pH3 * 100)}٪</b> | نمره: <b>${score} از ۱۰۰</b></p>
            ${passed
              ? '<p style="margin-top:6px">وقتی ماسک بی‌نام رو زدی، تازه فهمیدی حرف «آقای ترشرو» کاملاً دقیق بوده!<br/>🧩 <strong>سرنخ ۵ از گذشته‌ی کافه:</strong> «اخطارِ مشاور اخمویی که دوستش نداشتی (آقای ترشرو) درباره اجاره سنگین رو گوش ندادی!»<br/>🃏 کارت راهنمای فصل ۵ و ماسک بی‌نام (N) باز شدن!</p>'
              : '<p style="margin-top:6px">باید همه‌ی ۱۰ گزارش رو نگه داری و از ماسک بی‌نام استفاده کنی.</p>'
            }
          </div>
          <button class="btn btn-primary" id="b5-end">ادامه ◀</button>
        `);
        document.getElementById('b5-end').onclick = () => { ui.closeModal(); if (onDone) onDone(); };
      };
    }
  };
  render();
}
