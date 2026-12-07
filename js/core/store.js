/**
 * 学習データの保存（localStorage）。
 * 端末内だけに保存するのでオフラインでも動く。
 * 将来サーバー保存にする場合は、このファイルの load/save を差し替える。
 */
(function () {
  'use strict';

  // テスト（tests/smoke.html）では別のキーを使い、本当の学習記録を消さない
  const KEY = window.IJC_STORAGE_KEY || 'ijc-save-v1';

  const VERSION = 2;

  function defaults() {
    return {
      version: VERSION,
      settings: {
        lang: '',           // 表示言語（'' = まだ選んでいない → 最初に言語選択画面を出す）
        furigana: true,     // ふりがなを表示
        meaning: true,      // 意味（翻訳）を表示
        speechRate: 0.9,    // 読み上げの速さ
        dailyGoal: 10,      // 1日の目標（問題数）
        reminder: true,     // 学習リマインダー
        unlockAll: false    // すべてのステージを開く
      },
      stages: {},           // { 'L1-s1': { cleared, best, attempts, practiced } }
      questions: {},        // { questionId: { correct, wrong, last: 'ok'|'ng', ts } }
      words: [],            // 単語帳
      favorites: { culture: [] },
      log: {},              // { 'YYYY-MM-DD': { answered, correct, stages, perfect, review, talk, game, goalDone, challenge } }
      points: 0,
      badges: {},           // { badgeId: 'YYYY-MM-DD' }
      history: [],          // 新しい順
      // コイン：学習で獲得した分と、購入した分（将来の課金）を分けて持つ
      coins: { earned: 0, purchased: 0 },
      coinLog: [],          // 新しい順 { ts, date, amount, kind: 'earned'|'purchased', reason }
      plans: [],            // 学習計画（js/core/plans.js）
      shop: {
        owned: [],          // 持っているアイテムの ID
        equipped: {}        // { background, icon, theme, card, badge }
      },
      jlpt: {},             // JLPT 模擬試験 { N5: { best, passed, attempts, last: { date, correct, total } } }
      profile: { title: '' }, // 表示する称号（'badge:<id>' または 'item:<id>'）
      stats: {
        perfect: 0,
        wordsReviewed: 0,
        cultureRead: [],
        talkCompleted: 0,
        lastNotified: '',
        gameBest: 0,
        plansCompleted: 0,
        dailyGoals: 0,
        challenges: 0
      }
    };
  }

  /** 古い保存データを新しい形にする */
  function migrate(s) {
    if ((s.version || 1) < 2) {
      // ver.1 で獲得したバッジにも、称号 1 個 = 10 コインを付ける
      const n = Object.keys(s.badges || {}).length;
      if (n) {
        s.coins.earned += n * 10;
        s.coinLog.unshift({ ts: Date.now(), date: '', amount: n * 10, kind: 'earned', reason: 'migrate' });
      }
      // ver.1 の利用者は日本語で使っていた
      if (!s.settings.lang) s.settings.lang = 'ja';
    }
    s.version = VERSION;
    return s;
  }

  function isPlainObject(v) {
    return v && typeof v === 'object' && !Array.isArray(v);
  }

  /** 保存データに足りない項目を既定値で補う（バージョンアップ対策） */
  function merge(def, saved) {
    if (!isPlainObject(saved)) return def;
    const out = Object.assign({}, saved);
    Object.keys(def).forEach((k) => {
      if (!(k in saved)) out[k] = def[k];
      else if (isPlainObject(def[k]) && Object.keys(def[k]).length) out[k] = merge(def[k], saved[k]);
    });
    return out;
  }

  let state = defaults();

  const Store = {
    load() {
      try {
        const raw = localStorage.getItem(KEY);
        state = raw ? migrate(merge(defaults(), JSON.parse(raw))) : defaults();
      } catch (e) {
        console.warn('[store] load failed', e);
        state = defaults();
      }
      return state;
    },

    get state() {
      return state;
    },

    save() {
      try {
        localStorage.setItem(KEY, JSON.stringify(state));
      } catch (e) {
        console.warn('[store] save failed', e);
      }
    },

    update(fn) {
      fn(state);
      Store.save();
    },

    reset() {
      state = defaults();
      Store.save();
    },

    /** 日付ごとの学習記録（なければ作る） */
    day(key) {
      if (!state.log[key]) state.log[key] = { answered: 0, correct: 0, stages: 0 };
      return state.log[key];
    },

    /** 日付ごとの記録の数値を増やす（perfect / review / talk など） */
    bump(name, n) {
      const d = Store.day(IJC.ui.today());
      d[name] = (d[name] || 0) + (n === undefined ? 1 : n);
      return d[name];
    }
  };

  IJC.Store = Store;
})();
