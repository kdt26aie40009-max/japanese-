# It's Japanese culture（仮）

外国人の日本語学習者が、ゲーム感覚で日本語と日本文化を学べる Web アプリです。
日本での生活に必要な日本語を、ひらがなから敬語まで段階的に学べます。

## 使い方

- **いちばん簡単**：`index.html` をダブルクリックしてブラウザで開く（インストール不要）
- **オフラインでも使う／スマホに追加する**：Web サーバーで公開する（例：GitHub Pages）
  - GitHub の Settings → Pages → Branch を選ぶだけで公開できます
  - http(s) で開くと Service Worker が動き、2回目以降はオフラインでも使えます

学習記録はブラウザの中（localStorage）に保存されます。
はじめて開くと言語選択画面が出ます（English・日本語・中文（简体）・한국어・Tiếng Việt・नेपाली・Bahasa Indonesia）。設定画面からいつでも変更できます。

## できること

| カテゴリー | 機能 |
|---|---|
| ① 日本語を学ぶ | レベル別学習（10レベル・各7〜10ステージ、JLPT の目安つき）、似ている文字の見分け方／JLPT 模擬試験（N5〜N1・オリジナル問題・制限時間つき）／クイズ・ミニゲーム（5形式＋かなタイムアタック）／復習／会話練習（コンビニ・レストラン・駅・病院）／単語帳／やさしい日本語への変換 |
| ② 日本文化を知る | 文化図鑑 12項目（文化・食べ物・学校・生活）、関連する日本語、お気に入り |
| ③ 学習を続ける | 今日の目標・今日のチャレンジ、学習カレンダー、連続日数、学習履歴、称号（約100種類）、コイン、学習計画（コインを使った計画達成）、アイテムショップ、プロフィール、リマインダー |
| ④ 使いやすくする | 7 言語の表示、ふりがな表示の切り替え、意味（翻訳）の切り替え、音声読み上げ、オフライン対応 |

各ステージは **説明 → 例 → 練習 → 確認テスト → 結果** の順に進みます。
確認テストで 80% 以上とると次のステージが開きます。

## 教材を追加・修正する

教材はプログラムから分離しています。`data/` のファイルを書きかえるだけで反映されます。

| ファイル | 内容 |
|---|---|
| `data/levels/level1.js` 〜 `level7.js` | レベル・ステージ・例・問題 |
| `data/culture.js` | 日本文化図鑑 |
| `data/conversations.js` | 会話練習のシナリオ |
| `data/easy-dictionary.js` | やさしい日本語の言いかえ辞書 |
| `data/badges.js` | 称号（種類と数値から約100個を自動で作る）とランク |
| `data/shop.js` | ショップの商品 |
| `data/challenges.js` | 今日のチャレンジ |
| `data/jlpt.js` | JLPT 模擬試験（N5〜N1。すべてオリジナル問題） |
| `data/languages.js` | 表示言語の一覧 |
| `i18n/*.js` | 画面の文言（ja・en・zh・ko・vi・ne・id） |

ふりがなは `{漢字|かんじ}` と書きます。意味・解説の訳は `{ en, zh, ko, vi, ne, id }` の形で書きます。問題の形式は `js/features/quiz-engine.js` の先頭に説明があります。

## テスト

`tests/smoke.html` をブラウザで開くと、全画面・全ステージを自動で操作して結果を表示します
（本番の学習記録は消えません）。

コマンドで実行する場合（Windows / Chrome）：

```powershell
& "C:\Program Files\Google\Chrome\Application\chrome.exe" --headless=new --allow-file-access-from-files `
  --virtual-time-budget=300000 --dump-dom "file:///<このフォルダ>/tests/smoke.html"
```

出力の `<title>` が `PASSED` なら成功です。次のコマンドでも実行できます（結果を表示）：

```powershell
pwsh tests/run.ps1 smoke.html          # 全画面・全ステージ・コイン・計画・ショップ・7 言語
pwsh tests/run.ps1 data-check.html     # 教材データ（翻訳もれ・ふりがな記法・問題の形）
pwsh tests/run.ps1 i18n-check.html     # 画面の文言の訳もれ
```

## 開発者向けの隠し機能

Ctrl キーを続けて 3 回押すと、全ステージを一時的に開きます（画面左上に DEV と出ます）。
もう一度 3 回押すと元に戻ります。保存されないので、ページを開き直しても元に戻ります。

## 設計資料

技術構成・フォルダ構成・画面一覧・開発手順・今後の拡張方法は [docs/PLAN.md](docs/PLAN.md) にあります。

## マルチAI開発管理

Claude Code と Codex の承認済みタスクを隔離 worktree で実行する手順は [automation/README.md](automation/README.md) を参照してください。Windows PowerShell では `.\automation\start.ps1` で起動します。
