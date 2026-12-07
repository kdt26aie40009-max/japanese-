/**
 * オフライン用の Service Worker（http/https で開いたときだけ動く）。
 * ファイルを追加・変更したら CACHE の番号を上げ、FILES にも追加すること。
 */
const CACHE = 'ijc-v3';
const FILES = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icons/icon.svg',
  './css/style.css',
  './js/core/registry.js',
  './js/core/i18n.js',
  './data/languages.js',
  './i18n/ja.js',
  './i18n/en.js',
  './i18n/zh.js',
  './i18n/ko.js',
  './i18n/vi.js',
  './i18n/ne.js',
  './i18n/id.js',
  './data/levels/level1.js',
  './data/levels/level2.js',
  './data/levels/level3.js',
  './data/levels/level4.js',
  './data/levels/level5.js',
  './data/levels/level6.js',
  './data/levels/level7.js',
  './data/levels/level8.js',
  './data/levels/level9.js',
  './data/levels/level10.js',
  './data/kana.js',
  './data/culture.js',
  './data/conversations.js',
  './data/easy-dictionary.js',
  './data/badges.js',
  './data/features.js',
  './data/shop.js',
  './data/challenges.js',
  './data/jlpt.js',
  './js/core/store.js',
  './js/core/ui.js',
  './js/core/content.js',
  './js/core/badges.js',
  './js/core/coins.js',
  './js/core/progress.js',
  './js/core/plans.js',
  './js/core/shop.js',
  './js/core/router.js',
  './js/services/speech.js',
  './js/services/ai.js',
  './js/services/easy-japanese.js',
  './js/services/conversation.js',
  './js/services/reminder.js',
  './js/features/quiz-engine.js',
  './js/screens/language.js',
  './js/screens/profile.js',
  './js/screens/home.js',
  './js/screens/learn.js',
  './js/screens/levels.js',
  './js/screens/stage.js',
  './js/screens/quiz.js',
  './js/screens/result.js',
  './js/screens/review.js',
  './js/screens/words.js',
  './js/screens/talk.js',
  './js/screens/easy.js',
  './js/screens/culture.js',
  './js/screens/calendar.js',
  './js/screens/goals.js',
  './js/screens/plans.js',
  './js/screens/shop.js',
  './js/screens/jlpt.js',
  './js/screens/settings.js',
  './js/app.js'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// ネットにつながれば新しいファイル、つながらなければ保存したファイルを使う
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    fetch(e.request)
      .then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(e.request, copy));
        return res;
      })
      .catch(() => caches.match(e.request).then((r) => r || caches.match('./index.html')))
  );
});
