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
    ['/settings', 'settings']
  ];

  IJC.applySettings = function () {
    const s = IJC.Store.state.settings;
    document.body.classList.toggle('no-furigana', !s.furigana);
    document.body.classList.toggle('no-meaning', !s.meaning);
  };

  function buildNav() {
    const nav = document.getElementById('nav');
    nav.innerHTML = NAV.map((n) =>
      `<a href="${n.href}" data-nav="${n.id}"><span class="nav-icon" aria-hidden="true">${n.icon}</span><span>${IJC.ui.esc(t(n.label))}</span></a>`
    ).join('');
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
    buildNav();
    globalHandlers();
    ROUTES.forEach(([path, screen]) => IJC.Router.add(path, screen));
    IJC.Router.start();
    registerServiceWorker();
    IJC.services.reminder.checkOnStart();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
