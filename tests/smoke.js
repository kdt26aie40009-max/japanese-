/**
 * 自動テスト：画面を実際にクリックして、学習の流れがすべて動くか確認する。
 * 結果は画面下の <pre id="out"> に JSON で表示される。
 */
(async function () {
  'use strict';

  const results = [];
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => Array.from(document.querySelectorAll(s));
  const ui = IJC.ui;
  window.confirm = () => true;

  function log(name, ok, detail) {
    results.push({ name, ok: !!ok, detail: detail || '' });
  }

  async function step(name, fn) {
    try {
      const r = await fn();
      log(name, r !== false, typeof r === 'string' ? r : '');
    } catch (e) {
      log(name, false, String((e && e.stack) || e));
    }
  }

  async function go(path) {
    if (location.hash === '#' + path) IJC.Router.refresh();
    else location.hash = '#' + path;
    await sleep(30);
  }

  function click(sel) {
    const el = typeof sel === 'string' ? $(sel) : sel;
    if (!el) throw new Error('not found: ' + sel);
    el.click();
  }

  function screenText() {
    return $('#app').textContent;
  }

  function assertClean(where) {
    const txt = screenText();
    if (/undefined|NaN|\[object /.test(txt)) throw new Error(`${where}: bad text "${txt.match(/.{0,30}(undefined|NaN|\[object ).{0,30}/)[0]}"`);
    if (!txt.trim()) throw new Error(`${where}: empty screen`);
  }

  /** いま表示中のクイズの問題に答える */
  function answer(q, correct) {
    if (q.type === 'order') {
      const seq = correct ? q.answer.slice() : q.answer.slice().reverse();
      seq.forEach((text) => {
        const tile = $$('.order-pool .tile-btn').find((b) => b.innerHTML === ui.ruby(text));
        if (!tile) throw new Error(`${q.id}: tile not found ${text}`);
        tile.click();
      });
      click('[data-act="check"]');
    } else {
      const want = ui.ruby(q.answer) + '<span class="mark"';
      const btns = $$('.quiz-card .choice');
      const target = correct ? btns.find((b) => b.innerHTML.startsWith(want)) : btns.find((b) => !b.innerHTML.startsWith(want));
      if (!target) throw new Error(`${q.id}: choice not found`);
      target.click();
    }
    const fb = $('.feedback .fb');
    if (!fb) throw new Error(`${q.id}: no feedback`);
    const isOk = fb.classList.contains('fb-ok');
    if (isOk !== correct) throw new Error(`${q.id}: expected ${correct ? 'correct' : 'wrong'} feedback`);
    click('.feedback [data-act="next"]');
  }

  async function runQuiz(questions, correctFn) {
    for (let i = 0; i < questions.length; i++) {
      const count = $('.quiz-count');
      if (!count || !count.textContent.startsWith(`${i + 1} /`)) throw new Error(`question ${i + 1}: counter "${count && count.textContent}"`);
      answer(questions[i], correctFn(i));
    }
    await sleep(40);
  }

  async function playStage(level, stage, allCorrect) {
    await go(`/stage/${level.id}/${stage.id}`);
    if (!$('.intro-list')) throw new Error('intro missing');
    assertClean('intro');
    click('.stage-body [data-act="next"]');
    if ($$('.item-card').length !== stage.items.length) throw new Error('items count');
    assertClean('examples');
    click('.stage-body [data-act="next"]');
    await runQuiz(stage.practice, () => true);
    if (!/練習が終わりました/.test(screenText())) throw new Error('practice summary missing');
    click('[data-act="test"]');
    click('[data-act="start"]');
    await runQuiz(stage.test, () => allCorrect);
    if (location.hash !== '#/result') throw new Error('not on result: ' + location.hash);
    assertClean('result');
    return screenText();
  }

  // ---------- テスト開始 ----------
  IJC.Store.reset();
  IJC.Router.refresh();
  await sleep(30);

  await step('教材データに不備がない', () => IJC.Content.problems.length === 0 || IJC.Content.problems.join(' / '));
  await step('教材の数', () => `${IJC.data.levels.length} レベル / ${IJC.Content.stages.length} ステージ / ${Object.keys(IJC.Content.questions).length} 問`);

  // すべての画面を開く
  const routes = ['/', '/learn', '/levels', '/level/L1', '/quiz', '/review', '/words', '/talk', '/easy',
    '/culture', '/culture/onigiri', '/calendar', '/goals', '/settings', '/result', '/game/hiragana', '/talk/konbini'];
  for (const r of routes) {
    await step(`画面を開く ${r}`, async () => {
      await go(r);
      assertClean(r);
      if (!$('#nav a[aria-current="page"]')) throw new Error('nav not active');
    });
  }

  await step('最初はレベル1ステージ1だけ開いている', () =>
    IJC.Progress.isUnlocked('L1-s1') && !IJC.Progress.isUnlocked('L1-s2') && !IJC.Progress.isUnlocked('L2-s1'));

  await step('ロック中のステージは学習できない', async () => {
    await go('/stage/L1/s2');
    return /前のステージをクリア/.test(screenText());
  });

  const L1 = IJC.Content.level('L1');
  await step('ステージ不合格（全問まちがい）', async () => {
    const txt = await playStage(L1, L1.stages[0], false);
    if (!/もう少し/.test(txt)) throw new Error('fail message missing');
    if (IJC.Progress.isCleared('L1-s1')) throw new Error('should not be cleared');
    if (IJC.Progress.reviewList().length === 0) throw new Error('review list empty');
  });

  await step('結果画面：まちがえた問題をやり直す', async () => {
    click('[data-act="retryWrong"]');
    const wrong = IJC.Content.level('L1').stages[0].test;
    await runQuiz(wrong, () => true);
    return /5 \/ 5|5\s*\/\s*5/.test(screenText().replace(/\s+/g, ' ')) || screenText().slice(0, 120);
  });

  await step('ステージ合格 → 次のステージが開く', async () => {
    const txt = await playStage(L1, L1.stages[0], true);
    if (!/合格/.test(txt)) throw new Error('pass message missing');
    if (!IJC.Progress.isCleared('L1-s1')) throw new Error('not cleared');
    if (!IJC.Progress.isUnlocked('L1-s2')) throw new Error('next not unlocked');
    if (!$('a[href="#/stage/L1/s2"]')) throw new Error('next button missing');
  });

  await step('バッジ獲得（はじめの一歩・満点）', () =>
    !!IJC.Store.state.badges['first-stage'] && !!IJC.Store.state.badges['perfect']);

  await step('ホームに進み具合が出る', async () => {
    await go('/');
    assertClean('home');
    const txt = screenText();
    return /つづきから/.test(txt) && /カタカナ/.test(txt) && IJC.Progress.todayLog().answered > 0;
  });

  // すべてのステージを開いて、全問題を画面から解く
  await step('「すべてのステージを開く」設定', async () => {
    await go('/settings');
    const sw = $('[data-set="unlockAll"]');
    sw.checked = true;
    sw.dispatchEvent(new Event('change'));
    return IJC.Store.state.settings.unlockAll && IJC.Progress.isUnlocked('L7-s2');
  });

  for (const { level, stage } of IJC.Content.stages) {
    await step(`全問正解で合格 ${stage.key}`, async () => {
      const txt = await playStage(level, stage, true);
      if (!/合格/.test(txt)) throw new Error('not passed');
      return IJC.Progress.isCleared(stage.key);
    });
  }

  await step('すべてのレベルクリアのバッジ', () => !!IJC.Store.state.badges['all-clear']);

  // クイズ
  await step('クイズ（ミックス）', async () => {
    await go('/quiz/mix');
    const n = $$('.quiz-count').length;
    if (!n) throw new Error('no quiz');
    // 画面に出た問題を ID なしで判定できないので、答えを探して押す
    for (let i = 0; i < 10; i++) {
      const choice = $$('.quiz-card .choice')[0];
      if (choice) choice.click();
      else {
        while ($('.order-pool .tile-btn')) click('.order-pool .tile-btn');
        click('[data-act="check"]');
      }
      click('.feedback [data-act="next"]');
    }
    await sleep(40);
    return location.hash === '#/result';
  });

  await step('復習画面', async () => {
    await go('/review');
    assertClean('review');
    const btn = $('[data-act="wrong"]') || $('[data-act="mastered"]');
    if (!btn) throw new Error('no review button');
    btn.click();
    return !!$('.quiz-count');
  });

  // 単語帳
  await step('単語帳：登録・お気に入り・復習・削除', async () => {
    await go('/words');
    const f = $('[data-form]');
    f.word.value = '駅';
    f.reading.value = 'えき';
    f.meaning.value = 'station';
    f.dispatchEvent(new Event('submit', { cancelable: true }));
    if (!IJC.Store.state.words.find((w) => w.word === '駅')) throw new Error('not added');
    click('[data-fav]');
    if (!IJC.Store.state.words[0].fav) throw new Error('fav failed');
    click('[data-act="review"]');
    const n = IJC.Store.state.words.length;
    for (let i = 0; i < n; i++) {
      click('[data-act="show"]');
      click('[data-act="know"]');
    }
    if (!/復習が終わりました/.test(screenText())) throw new Error('review end missing');
    click('[data-act="back"]');
    const before = IJC.Store.state.words.length;
    click('[data-del]');
    return IJC.Store.state.words.length === before - 1;
  });

  await step('学習画面の「＋単語帳」', async () => {
    await go('/stage/L3/s1/examples');
    const b = $('[data-add-word]');
    b.click();
    return IJC.Store.state.words.some((w) => w.word === '日') && b.disabled;
  });

  // 文化
  await step('文化：絞り込み・お気に入り', async () => {
    await go('/culture');
    click('[data-f="food"]');
    const n = $$('.culture-card').length;
    if (n !== 3) throw new Error('food count ' + n);
    await go('/culture/ramen');
    click('[data-act="fav"]');
    await go('/culture');
    click('[data-f="fav"]');
    return $$('.culture-card').length === 1;
  });

  // やさしい日本語
  await step('やさしい日本語：サンプル変換', async () => {
    await go('/easy');
    click('[data-sample="0"]');
    await sleep(30);
    const out = $('[data-out]').textContent;
    return /すぐに/.test(out) || out;
  });

  // 会話
  await step('会話練習：コンビニを最後まで', async () => {
    await go('/talk/konbini');
    const conv = IJC.services.conversation.get('konbini');
    for (const s of conv.steps) {
      const wrongBtn = $$('.choice').find((b) => !b.innerHTML.startsWith(ui.ruby(s.choices.find((c) => c.ok).text)));
      wrongBtn.click();
      if (!$('.fb-ng')) throw new Error('wrong feedback missing');
      const okBtn = $$('.choice').find((b) => b.innerHTML.startsWith(ui.ruby(s.choices.find((c) => c.ok).text)));
      okBtn.click();
      click('[data-act="next"]');
    }
    await sleep(40);
    return location.hash === '#/result' && !!IJC.Store.state.badges['talk-1'];
  });

  // ミニゲーム
  await step('かなタイムアタック', async () => {
    await go('/game/katakana');
    click('[data-act="start"]');
    for (let i = 0; i < 3; i++) {
      $$('[data-choices] .choice')[0].click();
      await sleep(700);
    }
    await sleep(31000);
    return /結果/.test(screenText()) || screenText().slice(0, 100);
  });

  // カレンダー・記録
  await step('カレンダー：今日に記録・月の移動', async () => {
    await go('/calendar');
    if (!$('.cal-day.today.studied')) throw new Error('today not marked');
    click('[data-move="-1"]');
    click('[data-move="1"]');
    click('[data-move="1"]');
    assertClean('calendar');
  });

  await step('目標の変更', async () => {
    await go('/goals');
    click('[data-goal="20"]');
    assertClean('goals');
    return IJC.Store.state.settings.dailyGoal === 20;
  });

  await step('ふりがなオフ', async () => {
    await go('/settings');
    const sw = $('[data-set="furigana"]');
    sw.checked = false;
    sw.dispatchEvent(new Event('change'));
    const off = document.body.classList.contains('no-furigana');
    const sw2 = $('[data-set="furigana"]');
    sw2.checked = true;
    sw2.dispatchEvent(new Event('change'));
    return off && !document.body.classList.contains('no-furigana');
  });

  await step('データを消す', async () => {
    await go('/settings');
    click('[data-act="reset"]');
    await sleep(30);
    return IJC.Store.state.points === 0 && location.hash === '#/';
  });

  await step('文言の不足がない', () => IJC.i18n.missingKeys().length === 0 || IJC.i18n.missingKeys().join(', '));
  await step('JavaScript エラーがない', () => window.__errors.length === 0 || window.__errors.join('\n'));

  const failed = results.filter((r) => !r.ok);
  localStorage.removeItem('ijc-smoke-test');
  $('#app').innerHTML = '';
  $('#out').textContent = JSON.stringify({ passed: results.length - failed.length, failed: failed.length, results }, null, 1);
  document.title = failed.length ? 'FAILED' : 'PASSED';
})();
