/**
 * 多言語対応の土台。
 * - 画面の文言は i18n/<言語>.js の表から t('キー') で取り出す
 * - 教材の「意味」などは { en: '...', vi: '...' } の形で持ち、pick() で取り出す
 * 新しい言語は i18n/<言語>.js を追加して IJC.i18n.add() するだけでよい。
 */
(function () {
  'use strict';

  const tables = {};
  const missing = new Set();

  const i18n = {
    lang: 'ja',          // 画面の表示言語
    fallback: 'ja',
    meaningLang: 'en',   // 教材の「意味」に使う言語

    add(lang, table) {
      tables[lang] = Object.assign(tables[lang] || {}, table);
    },

    has(key) {
      return key in (tables[i18n.lang] || {}) || key in (tables[i18n.fallback] || {});
    },

    t(key, vars) {
      let s = (tables[i18n.lang] || {})[key];
      if (s === undefined) s = (tables[i18n.fallback] || {})[key];
      if (s === undefined) {
        if (!missing.has(key)) {
          missing.add(key);
          console.warn('[i18n] missing key:', key);
        }
        s = key;
      }
      if (vars) s = s.replace(/\{(\w+)\}/g, (m, k) => (vars[k] !== undefined ? vars[k] : m));
      return s;
    },

    /** 文字列 or { en, ja, ... } から、指定言語の文字列を取り出す */
    pick(field, lang) {
      if (field == null) return '';
      if (typeof field === 'string') return field;
      const l = lang || i18n.meaningLang;
      return field[l] ?? field.en ?? field.ja ?? '';
    },

    missingKeys() {
      return Array.from(missing);
    }
  };

  IJC.i18n = i18n;
  IJC.t = i18n.t;
})();
