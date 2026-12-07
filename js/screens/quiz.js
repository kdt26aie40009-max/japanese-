/**
 * 5. クイズ画面（クイズ・ミニゲーム）
 * - 解放済みステージの問題からランダムに出題
 * - かなタイムアタック（30 秒）
 */
(function () {
  'use strict';

  const t = (k, v) => IJC.t(k, v);
  const QUIZ_SIZE = 10;
  const GAME_SECONDS = 30;

  const MODES = [
    { id: 'mix', icon: '🎲', types: null },
    { id: 'picture', icon: '🖼️', types: ['picture'] },
    { id: 'fill', icon: '✏️', types: ['fill'] },
    { id: 'order', icon: '🧩', types: ['order'] },
    { id: 'reply', icon: '💬', types: ['reply'] },
    { id: 'meaning', icon: '🔤', types: ['choice'] }
  ];

  function pool(mode) {
    const all = IJC.Progress.unlockedQuestions();
    return mode.types ? all.filter((q) => mode.types.includes(q.type)) : all;
  }

  IJC.screens.quiz = {
    nav: 'learn',
    title: () => t('learn.quiz'),

    render(root) {
      const ui = IJC.ui;
      const cards = MODES.map((m) => {
        const n = pool(m).length;
        const inner = `
          <span class="tile-icon" aria-hidden="true">${m.icon}</span>
          <span><strong>${ui.esc(t('quiz.mode.' + m.id))}</strong>
            <span class="small">${n ? ui.esc(t('quiz.available', { n })) : ui.esc(t('quiz.noneYet'))}</span></span>
          ${n ? '<span class="tile-arrow" aria-hidden="true">›</span>' : ''}`;
        return n
          ? `<a class="card tile" href="#/quiz/${m.id}">${inner}</a>`
          : `<div class="card tile" style="opacity:.6">${inner}</div>`;
      });

      root.innerHTML = `
        ${ui.head(t('learn.quiz'), '#/learn')}
        <p class="muted">${ui.esc(t('quiz.lead'))}</p>
        <div class="grid-2">${cards.join('')}</div>
        <div class="section">
          <h2>⏱️ ${ui.esc(t('game.title'))}</h2>
          <div class="grid-2">
            <a class="card tile" href="#/game/hiragana">
              <span class="tile-icon" aria-hidden="true">あ</span>
              <span><strong>${ui.esc(t('game.hiragana'))}</strong><span class="small">${ui.esc(t('game.sub', { s: GAME_SECONDS }))}</span></span>
              <span class="tile-arrow" aria-hidden="true">›</span>
            </a>
            <a class="card tile" href="#/game/katakana">
              <span class="tile-icon" aria-hidden="true">ア</span>
              <span><strong>${ui.esc(t('game.katakana'))}</strong><span class="small">${ui.esc(t('game.sub', { s: GAME_SECONDS }))}</span></span>
              <span class="tile-arrow" aria-hidden="true">›</span>
            </a>
          </div>
        </div>`;
    }
  };

  IJC.screens.quizRun = {
    nav: 'learn',
    title: (p) => t('quiz.mode.' + p.mode),

    render(root, params) {
      const ui = IJC.ui;
      const mode = MODES.find((m) => m.id === params.mode);
      const qs = mode ? ui.shuffle(pool(mode)).slice(0, QUIZ_SIZE) : [];
      if (!qs.length) {
        root.innerHTML = `${ui.head(t('learn.quiz'), '#/quiz')}<div class="card empty">${ui.esc(t('quiz.noneYet'))}</div>`;
        return;
      }
      root.innerHTML = `${ui.head(t('quiz.mode.' + mode.id), '#/quiz')}<div class="quiz-box"></div>`;
      IJC.QuizEngine.run(root.querySelector('.quiz-box'), qs, {
        onFinish(r) {
          const title = `${t('learn.quiz')}：${t('quiz.mode.' + mode.id)}`;
          IJC.Progress.addHistory({ type: 'quiz', title, correct: r.correct, total: r.total });
          IJC.lastResult = {
            kind: 'quiz', title, correct: r.correct, total: r.total, wrong: r.wrong,
            retryHref: '#/quiz/' + mode.id, newBadges: []
          };
          IJC.Router.go('/result');
        }
      });
    }
  };

  /** かなタイムアタック */
  IJC.screens.game = {
    nav: 'learn',
    title: (p) => t('game.' + p.kind),

    render(root, params) {
      const ui = IJC.ui;
      const list = (IJC.data.kana && IJC.data.kana[params.kind]) || null;
      if (!list) {
        root.innerHTML = `${ui.head(t('game.title'), '#/quiz')}<div class="card empty">${ui.esc(t('common.notFound'))}</div>`;
        return;
      }
      let timer = null;
      let left = GAME_SECONDS;
      let score = 0;
      let count = 0;
      const missed = [];

      function start() {
        left = GAME_SECONDS;
        score = 0;
        count = 0;
        missed.length = 0;
        root.innerHTML = `
          ${ui.head(t('game.' + params.kind), '#/quiz')}
          <div class="card">
            <div class="row"><span class="timer" aria-live="off">⏱️ <span data-time>${left}</span> ${ui.esc(t('game.sec'))}</span>
              <span class="spacer"></span><strong>✓ <span data-score>0</span></strong></div>
            <div class="game-kana" data-kana></div>
            <div class="choices two-col" data-choices></div>
          </div>`;
        next();
        timer = setInterval(() => {
          left--;
          const el = root.querySelector('[data-time]');
          if (el) {
            el.textContent = left;
            el.parentElement.classList.toggle('low', left <= 5);
          }
          if (left <= 0) finish();
        }, 1000);
      }

      function next() {
        const target = list[Math.floor(Math.random() * list.length)];
        const others = ui.shuffle(list.filter((k) => k[1] !== target[1])).slice(0, 3);
        const opts = ui.shuffle([target].concat(others));
        root.querySelector('[data-kana]').textContent = target[0];
        const box = root.querySelector('[data-choices]');
        box.innerHTML = opts.map((o, i) => `<button type="button" class="choice" data-i="${i}">${ui.esc(o[1])}</button>`).join('');
        box.querySelectorAll('.choice').forEach((b) => b.addEventListener('click', () => {
          if (left <= 0) return;
          const ok = opts[Number(b.dataset.i)][1] === target[1];
          count++;
          if (ok) score++;
          else missed.push(target);
          IJC.Progress.recordPlain(ok);
          root.querySelector('[data-score]').textContent = score;
          b.classList.add(ok ? 'is-correct' : 'is-wrong');
          box.querySelectorAll('.choice').forEach((x) => (x.disabled = true));
          setTimeout(() => { if (left > 0) next(); }, ok ? 180 : 600);
        }));
      }

      function finish() {
        clearInterval(timer);
        timer = null;
        IJC.Progress.addHistory({ type: 'game', title: t('game.' + params.kind), correct: score, total: count });
        IJC.Progress.recordGame(score);
        const uniqueMissed = Array.from(new Map(missed.map((m) => [m[0], m])).values());
        root.innerHTML = `
          ${ui.head(t('game.' + params.kind), '#/quiz')}
          <div class="card score">
            <p class="muted" style="margin:0">${ui.esc(t('game.result'))}</p>
            <div class="score-num">${score}<small> / ${count}</small></div>
            <p class="score-status pass">${ui.esc(t('game.resultMsg', { n: score }))}</p>
          </div>
          ${uniqueMissed.length ? `<div class="card section"><h2>✗ ${ui.esc(t('result.wrongList'))}</h2>
            <p style="font-size:1.3rem">${uniqueMissed.map((m) => `${ui.esc(m[0])} = <b>${ui.esc(m[1])}</b>`).join('　')}</p></div>` : ''}
          <div class="section stack">
            <button type="button" class="btn btn-primary btn-block" data-act="again">↻ ${ui.esc(t('common.again'))}</button>
            <a class="btn btn-secondary btn-block" href="#/quiz">${ui.esc(t('learn.quiz'))}</a>
          </div>`;
        root.querySelector('[data-act="again"]').addEventListener('click', start);
      }

      root.innerHTML = `
        ${ui.head(t('game.' + params.kind), '#/quiz')}
        <div class="card center">
          <div class="game-kana" aria-hidden="true">${ui.esc(list[0][0])}</div>
          <p>${ui.esc(t('game.howto', { s: GAME_SECONDS }))}</p>
        </div>
        <div class="section"><button type="button" class="btn btn-primary btn-block" data-act="start">▶ ${ui.esc(t('common.start'))}</button></div>`;
      root.querySelector('[data-act="start"]').addEventListener('click', start);

      return () => { if (timer) clearInterval(timer); };
    }
  };
})();
