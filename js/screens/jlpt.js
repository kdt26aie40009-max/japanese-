/**
 * JLPT 形式の模擬試験（N5〜N1）
 * - 文字・語彙／文法／読解の 3 分野。本番と同じく、答えは最後にまとめて分かる
 * - 制限時間あり（時間になったら自動で提出）
 * - まちがえた問題は「復習」に入る
 * 問題は data/jlpt.js（すべてオリジナル問題）
 */
(function () {
  'use strict';

  const t = (k, v) => IJC.t(k, v);

  function ruleText(key) {
    return t(key, {
      pct: Math.round(IJC.Progress.EXAM_PASS * 100),
      min: Math.round(IJC.Progress.EXAM_SECTION_MIN * 100)
    });
  }

  function levelNames(exam) {
    return exam.levels.map((id) => {
      const l = IJC.Content.level(id);
      return l ? t('levels.levelN', { n: l.order }) : id;
    }).join('・');
  }

  /** 一覧 */
  IJC.screens.jlpt = {
    nav: 'learn',
    title: () => t('jlpt.title'),

    render(root) {
      const ui = IJC.ui;
      const rec = IJC.Store.state.jlpt || {};
      const cards = (IJC.data.jlpt || []).map((exam) => {
        const n = IJC.Content.examQuestions(exam).length;
        const r = rec[exam.id];
        const status = r
          ? `<span class="chip ${r.passed ? 'chip-ok' : ''}">${r.passed ? '✓ ' + ui.esc(t('jlpt.passed')) + ' · ' : ''}${ui.esc(t('jlpt.best', { pct: r.best }))}</span>`
          : `<span class="chip chip-lock">${ui.esc(t('jlpt.notYet'))}</span>`;
        return `
          <a class="card tile" href="#/jlpt/${exam.id}">
            <span class="tile-icon jlpt-mark" aria-hidden="true">${ui.esc(exam.id)}</span>
            <span><strong>JLPT ${ui.esc(exam.id)}</strong>
              <span class="small">${ui.esc(t('jlpt.info', { n, m: exam.minutes }))}</span>
              <span class="small muted">${ui.esc(t('jlpt.levels', { levels: levelNames(exam) }))}</span>
              ${status}</span>
            <span class="tile-arrow" aria-hidden="true">›</span>
          </a>`;
      });

      root.innerHTML = `
        ${ui.head(t('jlpt.title'), '#/learn')}
        <p class="muted">${ui.esc(t('jlpt.lead'))}</p>
        <div class="notice notice-info small">ⓘ ${ui.esc(t('jlpt.note'))}</div>
        <div class="grid-2 section">${cards.join('')}</div>`;
    }
  };

  /** 受験 → 結果 */
  IJC.screens.jlptRun = {
    nav: 'learn',
    title: (p) => `JLPT ${p.id}`,

    render(root, params) {
      const ui = IJC.ui;
      const exam = IJC.Content.exam(params.id);
      if (!exam) {
        root.innerHTML = `${ui.head(t('jlpt.title'), '#/jlpt')}<div class="card empty">${ui.esc(t('common.notFound'))}</div>`;
        return;
      }
      const questions = IJC.Content.examQuestions(exam);
      const sectionOf = (q) => q.section;
      let answers = {};
      let index = 0;
      let left = 0;
      let timer = null;
      let confirming = false;

      function stopTimer() {
        if (timer) clearInterval(timer);
        timer = null;
      }

      function clock(s) {
        const m = Math.floor(s / 60);
        return `${m}:${String(s % 60).padStart(2, '0')}`;
      }

      function intro() {
        const r = (IJC.Store.state.jlpt || {})[exam.id];
        root.innerHTML = `
          ${ui.head(`JLPT ${exam.id}`, '#/jlpt')}
          <div class="card stack">
            <p><strong>${ui.esc(t('jlpt.info', { n: questions.length, m: exam.minutes }))}</strong></p>
            <ul class="jlpt-sections">${exam.sections.map((s) =>
              `<li><span>${ui.esc(t('jlpt.section.' + s.id))}</span><span class="muted">${ui.esc(t('jlpt.qn', { n: s.questions.length }))}</span></li>`).join('')}</ul>
            <p class="small muted">${ui.esc(ruleText('jlpt.rule'))}</p>
            <p class="small muted">${ui.esc(t('jlpt.howto'))}</p>
            ${r ? `<p class="small">${ui.esc(t('jlpt.best', { pct: r.best }))}${r.passed ? ' · ✓ ' + ui.esc(t('jlpt.passed')) : ''}</p>` : ''}
          </div>
          <div class="section"><button type="button" class="btn btn-primary btn-block" data-act="start">▶ ${ui.esc(t('common.start'))}</button></div>`;
        root.querySelector('[data-act="start"]').addEventListener('click', start);
      }

      function start() {
        answers = {};
        index = 0;
        confirming = false;
        left = exam.minutes * 60;
        stopTimer();
        timer = setInterval(() => {
          left--;
          const el = root.querySelector('[data-time]');
          if (el) {
            el.textContent = clock(Math.max(0, left));
            el.parentElement.classList.toggle('low', left <= 60);
          }
          if (left <= 0) {
            ui.toast('⏰ ' + t('jlpt.timeUp'), 2600);
            submit();
          }
        }, 1000);
        draw();
      }

      function draw() {
        const q = questions[index];
        const done = Object.keys(answers).length;
        const last = index === questions.length - 1;
        const unanswered = questions.length - done;
        root.innerHTML = `
          ${ui.head(`JLPT ${exam.id}`, '#/jlpt')}
          <div class="quiz">
            <div class="quiz-top">
              <span class="chip">${ui.esc(t('jlpt.section.' + sectionOf(q)))}</span>
              <span class="quiz-count">${ui.esc(t('quiz.count', { n: index + 1, total: questions.length }))}</span>
              <span class="spacer"></span>
              <span class="timer" aria-label="${ui.esc(t('jlpt.timeLeft'))}">⏱️ <span data-time>${clock(left)}</span></span>
            </div>
            ${ui.bar(done / questions.length, 'bar-primary')}
            <div class="card quiz-card">
              ${q.passage ? `<div class="passage jlpt-passage">${ui.ruby(q.passage)}</div>` : ''}
              ${q.context ? `<div class="bubble">${q.speaker ? `<span class="bubble-who">${ui.ruby(q.speaker)}</span>` : ''}<span class="text">${ui.ruby(q.context)}</span></div>` : ''}
              <p class="quiz-q"><span>${ui.ruby(q.q)}</span></p>
              <div class="choices" role="radiogroup">${q.choices.map((c, i) =>
                `<button type="button" class="choice ${answers[q.id] === c ? 'is-selected' : ''}" role="radio" aria-checked="${answers[q.id] === c}" data-i="${i}">
                  <span class="choice-no" aria-hidden="true">${i + 1}</span><span class="choice-text">${ui.ruby(c)}</span></button>`).join('')}</div>
            </div>
            <div class="row jlpt-nav">
              <button type="button" class="btn btn-secondary" data-act="prev" ${index === 0 ? 'disabled' : ''}>← ${ui.esc(t('jlpt.prev'))}</button>
              <span class="spacer"></span>
              ${last
                ? `<button type="button" class="btn btn-primary" data-act="submit">${ui.esc(t('jlpt.submit'))}</button>`
                : `<button type="button" class="btn btn-primary" data-act="next">${ui.esc(t('jlpt.next'))} →</button>`}
            </div>
            ${confirming ? `<div class="notice section stack">
              <p>${ui.esc(t('jlpt.unanswered', { n: unanswered }))}</p>
              <div class="row">
                <button type="button" class="btn btn-secondary" data-act="cancel">${ui.esc(t('jlpt.backToTest'))}</button>
                <button type="button" class="btn btn-primary" data-act="confirm">${ui.esc(t('jlpt.submit'))}</button>
              </div></div>` : ''}
            <details class="card section jlpt-map">
              <summary>${ui.esc(t('jlpt.map', { done, total: questions.length }))}</summary>
              <div class="jlpt-grid">${questions.map((x, i) =>
                `<button type="button" class="jlpt-cell ${answers[x.id] !== undefined ? 'is-done' : ''} ${i === index ? 'is-now' : ''}" data-go="${i}" aria-label="${ui.esc(t('jlpt.go', { n: i + 1 }))}">${i + 1}</button>`).join('')}</div>
              ${!last ? `<button type="button" class="btn btn-secondary btn-block section" data-act="submit">${ui.esc(t('jlpt.submit'))}</button>` : ''}
            </details>
          </div>`;

        root.querySelectorAll('.choice').forEach((b) => b.addEventListener('click', () => {
          answers[q.id] = q.choices[Number(b.dataset.i)];
          confirming = false;
          draw();
        }));
        const on = (act, fn) => root.querySelectorAll(`[data-act="${act}"]`).forEach((b) => b.addEventListener('click', fn));
        on('prev', () => { index--; confirming = false; draw(); });
        on('next', () => { index++; confirming = false; draw(); window.scrollTo({ top: 0 }); });
        on('submit', () => {
          if (Object.keys(answers).length < questions.length) {
            confirming = true;
            draw();
            const box = root.querySelector('[data-act="confirm"]');
            if (box) box.scrollIntoView({ block: 'nearest' });
          } else submit();
        });
        on('cancel', () => { confirming = false; draw(); });
        on('confirm', submit);
        root.querySelectorAll('[data-go]').forEach((b) => b.addEventListener('click', () => {
          index = Number(b.dataset.go);
          confirming = false;
          draw();
          const map = root.querySelector('.jlpt-map');
          if (map) map.open = true;
        }));
      }

      function submit() {
        stopTimer();
        const r = IJC.Progress.finishExam(exam, answers);
        const wrong = questions.filter((q) => answers[q.id] !== q.answer);

        const sections = r.sections.map((s) => {
          const ratio = s.total ? s.correct / s.total : 0;
          const low = ratio < IJC.Progress.EXAM_SECTION_MIN;
          return `<li><div class="row"><strong>${ui.esc(t('jlpt.section.' + s.id))}</strong><span class="spacer"></span>
            <span class="${low ? 'text-ng' : ''}">${s.correct} / ${s.total}</span></div>${ui.bar(ratio, low ? '' : 'bar-primary')}</li>`;
        }).join('');

        const badges = r.newBadges.length
          ? `<div class="card section"><h2>🏅 ${ui.esc(t('result.newBadges'))}</h2>
              <div class="badges">${r.newBadges.map((b) => `<div class="badge"><span class="badge-icon" aria-hidden="true">${b.icon}</span><strong>${ui.esc(IJC.Badges.name(b))}</strong></div>`).join('')}</div></div>`
          : '';

        const list = wrong.length
          ? `<div class="card section">
              <h2>✗ ${ui.esc(t('result.wrongList'))}</h2>
              <p class="small muted">${ui.esc(t('jlpt.reviewNote', { review: t('learn.review') }))}</p>
              <ul class="wrong-list">${wrong.map((q) => `
                <li>
                  <div class="small muted">${ui.esc(t('jlpt.section.' + q.section))} · ${questions.indexOf(q) + 1}</div>
                  ${q.passage ? `<details><summary class="small">${ui.esc(t('jlpt.showPassage'))}</summary><div class="passage jlpt-passage">${ui.ruby(q.passage)}</div></details>` : ''}
                  <div>${q.context ? ui.ruby(q.context) + ' — ' : ''}${ui.ruby(q.q)}</div>
                  <div class="small">${ui.esc(t('jlpt.yourAnswer'))} ${answers[q.id] !== undefined ? ui.ruby(answers[q.id]) : ui.esc(t('jlpt.noAnswer'))}</div>
                  <div class="ans">✓ ${ui.ruby(q.answer)}</div>
                  ${q.explain ? `<div class="small muted">${ui.ruby(q.explain)}</div>` : ''}
                </li>`).join('')}</ul>
            </div>`
          : '';

        root.innerHTML = `
          ${ui.head(t('result.title'), '#/jlpt')}
          <div class="card score">
            <p class="muted" style="margin:0">${ui.esc(t('jlpt.historyTitle', { id: exam.id }))}</p>
            <div class="score-num">${r.correct}<small> / ${r.total}</small></div>
            <div class="score-pct">${ui.esc(t('result.rate'))} ${r.pct}%</div>
            <p class="score-status ${r.passed ? 'pass' : 'fail'}">${r.passed ? '🎉 ' + ui.esc(t('jlpt.resultPass')) : '💪 ' + ui.esc(ruleText('jlpt.resultFail'))}</p>
          </div>
          <div class="card section"><ul class="jlpt-result">${sections}</ul>
            <p class="small muted">${ui.esc(t('jlpt.note'))}</p></div>
          ${badges}
          ${list}
          <div class="section stack">
            <button type="button" class="btn btn-primary btn-block" data-act="again">↻ ${ui.esc(t('common.again'))}</button>
            ${wrong.length ? `<a class="btn btn-secondary btn-block" href="#/review">🔁 ${ui.esc(t('learn.review'))}</a>` : ''}
            <a class="btn btn-secondary btn-block" href="#/jlpt">📝 ${ui.esc(t('jlpt.list'))}</a>
          </div>`;
        root.querySelector('[data-act="again"]').addEventListener('click', start);
        window.scrollTo({ top: 0 });
      }

      intro();
      return stopTimer;
    }
  };
})();
