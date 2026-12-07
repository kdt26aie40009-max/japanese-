/** 起動処理 */
(function () {
  'use strict';

  const t = (k, v) => IJC.t(k, v);

  const NAV = [
    { id: 'home', href: '#/', icon: '🏠', label: 'nav.home' },
    { id: 'learn', href: '#/learn', icon: '📘', label: 'nav.learn' },
    { id: 'culture', href: '#/culture', icon: '⛩️', label: 'nav.culture' },
    { id: 'record', href: '#/goals', icon: '📅', label: 'nav.record' },
    { id: 'settings', href: '#/settings', icon: '⚙️', label: 'nav.settings' }
  ];

  /** 画面の一覧（URL → 画面） */
  const ROUTES = [
    ['/', 'home'],
    ['/language', 'language'],
    ['/learn', 'learn'],
    ['/levels', 'levels'],
    ['/level/:levelId', 'level'],
    ['/stage/:levelId/:stageId', 'stage'],
    ['/stage/:levelId/:stageId/:step', 'stage'],
    ['/quiz', 'quiz'],
    ['/quiz/:mode', 'quizRun'],
    ['/game/:kind', 'game'],
    ['/result', 'result'],
    ['/review', 'review'],
    ['/words', 'words'],
    ['/talk', 'talk'],
    ['/talk/:id', 'talkRun'],
    ['/easy', 'easy'],
    ['/culture', 'culture'],
    ['/culture/:id', 'cultureDetail'],
    ['/calendar', 'calendar'],
    ['/goals', 'goals'],
    ['/badges', 'badges'],
    ['/profile', 'profile'],
    ['/plans', 'plans'],
    ['/plans/new', 'planNew'],
    ['/shop', 'shop'],
    ['/jlpt', 'jlpt'],
    ['/jlpt/:id', 'jlptRun'],
    ['/settings', 'settings']
  ];

  /** 設定（言語・ふりがな・テーマなど）を画面に反映する */
  IJC.applySettings = function () {
    const st = IJC.Store.state;
    const s = st.settings;
    IJC.i18n.setLang(s.lang || 'ja');
    document.body.classList.toggle('no-furigana', !s.furigana);
    document.body.classList.toggle('no-meaning', !s.meaning);
    // ショップで装備したテーマ
    const theme = IJC.shopValue ? IJC.shopValue('theme') : '';
    if (theme) document.body.dataset.theme = theme;
    else delete document.body.dataset.theme;
    document.body.classList.toggle('dev-unlock', !!IJC.devUnlock);
    buildNav();
  };

  function buildNav() {
    const nav = document.getElementById('nav');
    if (!nav) return;
    nav.setAttribute('aria-label', t('nav.menu'));
    nav.innerHTML = NAV.map((n) =>
      `<a href="${n.href}" data-nav="${n.id}"><span class="nav-icon" aria-hidden="true">${n.icon}</span><span>${IJC.ui.esc(t(n.label))}</span></a>`
    ).join('');
    const brand = document.querySelector('.brand');
    if (brand) brand.setAttribute('aria-label', t('nav.home'));
    if (IJC.Router && IJC.Router.updateNav && IJC.Router.active) IJC.Router.updateNav(IJC.Router.active);
  }

  /**
   * 開発者向けの隠し機能：Ctrl キーを 3 回続けて押すと、全ステージを一時的に開く。
   * もう一度 3 回押すと元に戻る。保存しないので、ページを開き直すと元に戻る。
   */
  function devUnlockKeys() {
    const WINDOW_MS = 1200;
    let presses = [];
    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Control' || e.repeat) {
        if (e.key !== 'Control') presses = [];
        return;
      }
      const now = Date.now();
      presses = presses.filter((x) => now - x < WINDOW_MS);
      presses.push(now);
      if (presses.length >= 3) {
        presses = [];
        IJC.devUnlock = !IJC.devUnlock;
        document.body.classList.toggle('dev-unlock', IJC.devUnlock);
        IJC.ui.toast('🛠️ ' + t(IJC.devUnlock ? 'dev.unlockOn' : 'dev.unlockOff'), 2600);
        IJC.Router.refresh();
      }
    });
  }

  function globalHandlers() {
    document.addEventListener('click', (e) => {
      // 🔊 読み上げ
      const sp = e.target.closest('[data-speak]');
      if (sp) {
        IJC.services.speech.speak(sp.dataset.speak);
        return;
      }
      // ＋単語帳
      const add = e.target.closest('[data-add-word]');
      if (add) {
        const r = IJC.words.add(add.dataset.addWord, add.dataset.reading, add.dataset.meaning);
        IJC.ui.toast(r.ok ? '✓ ' + t('words.added') : t('words.exists'));
        if (r.ok) add.textContent = '✓ ' + t('words.inBook');
        add.disabled = true;
        return;
      }
      // 今いる画面へのリンク：最初の状態から表示し直す
      const a = e.target.closest('a[href^="#/"]');
      if (a && a.getAttribute('href') === (location.hash || '#/')) {
        e.preventDefault();
        IJC.Router.refresh();
      }
    });
  }

  function registerServiceWorker() {
    if (!('serviceWorker' in navigator) || !/^https?:$/.test(location.protocol)) return;
    navigator.serviceWorker.register('sw.js').catch((e) => console.warn('[sw]', e));
  }

  function start() {
    IJC.Store.load();
    IJC.Content.build();
    IJC.services.speech.init();
    IJC.applySettings();
    globalHandlers();
    devUnlockKeys();
    ROUTES.forEach(([path, screen]) => IJC.Router.add(path, screen));
    // はじめて使うときは、まず言語を選ぶ
    if (!IJC.Store.state.settings.lang && IJC.Router.current() !== '/language') {
      history.replaceState(null, '', '#/language');
    }
    IJC.Plans.evaluate();
    IJC.Router.start();
    registerServiceWorker();
    IJC.services.reminder.checkOnStart();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
