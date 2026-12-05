/**
 * 学習データの保存（localStorage）。
 * 端末内だけに保存するのでオフラインでも動く。
 * 将来サーバー保存にする場合は、このファイルの load/save を差し替える。
 */
(function () {
  'use strict';

  // テスト（tests/smoke.html）では別のキーを使い、本当の学習記録を消さない
  const KEY = window.IJC_STORAGE_KEY || 'ijc-save-v1';

  function defaults() {
    return {
      version: 1,
      settings: {
        furigana: true,     // ふりがなを表示
        meaning: true,      // 英語の意味を表示
        speechRate: 0.9,    // 読み上げの速さ
        dailyGoal: 10,      // 1日の目標（問題数）
        reminder: true,     // 学習リマインダー
        unlockAll: false    // すべてのステージを開く
      },
      stages: {},           // { 'L1-s1': { cleared, best, attempts, practiced } }
      questions: {},        // { questionId: { correct, wrong, last: 'ok'|'ng', ts } }
      words: [],            // 単語帳
      favorites: { culture: [] },
      log: {},              // { 'YYYY-MM-DD': { answered, correct, stages } }
      points: 0,
      badges: {},           // { badgeId: 'YYYY-MM-DD' }
      history: [],          // 新しい順
      stats: {
        perfect: 0,
        wordsReviewed: 0,
        cultureRead: [],
        talkCompleted: 0,
        lastNotified: ''
      }
    };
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
        state = raw ? merge(defaults(), JSON.parse(raw)) : defaults();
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
    }
  };

  IJC.Store = Store;
})();
