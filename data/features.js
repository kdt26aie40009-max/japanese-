/**
 * 機能の一覧（第4段階の準備）。
 * enabled: false の機能は画面に出さず、設定画面の「今後追加する予定の機能」に名前だけ表示する。
 * 追加するときの手順は docs/PLAN.md を参照。
 */
IJC.registerData('features', [
  { id: 'levels', name: 'レベル別学習', enabled: true },
  { id: 'quiz', name: 'クイズ・ミニゲーム', enabled: true },
  { id: 'talk-scripted', name: '会話練習（決まった会話）', enabled: true },
  { id: 'words', name: '単語帳', enabled: true },
  { id: 'easy-dictionary', name: 'やさしい日本語（サンプル辞書）', enabled: true },
  { id: 'culture', name: '日本文化図鑑', enabled: true },
  { id: 'record', name: '学習カレンダー・目標・バッジ', enabled: true },

  { id: 'ai-chat', name: 'AI との会話練習', enabled: false },
  { id: 'ai-pronunciation', name: '発音チェック', enabled: false },
  { id: 'ai-correction', name: '文章の添削', enabled: false },
  { id: 'town-3d', name: '3D 街歩き（コンビニ・駅・病院など）', enabled: false },
  { id: 'board', name: '掲示板（学習者と日本語話者の交流）', enabled: false },
  { id: 'i18n-more', name: '英語以外の言語での表示', enabled: false },
  { id: 'push', name: '決まった時間のプッシュ通知', enabled: false }
]);
