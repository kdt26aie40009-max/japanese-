# 開発計画・設計

## 1. 技術構成

| 項目 | 採用 | 理由 |
|---|---|---|
| 言語 | HTML / CSS / JavaScript（ビルド不要） | 開発 PC に Node.js がなくても、ファイルを開くだけで動く。学校の PC でも確認しやすい |
| 画面遷移 | ハッシュルーター（`#/learn` など） | サーバーなしで動き、ブラウザの戻るボタンも使える |
| 保存 | localStorage（`js/core/store.js`） | オフラインで動く。将来サーバー保存にするときはこのファイルだけ差し替える |
| オフライン | Service Worker（`sw.js`）＋ Web App Manifest | http(s) で公開するとオフライン利用・ホーム画面追加ができる |
| 読み上げ | Web Speech API（`js/services/speech.js`） | 追加費用なし。非対応の環境では 🔊 ボタンを出さない |
| 多言語 | `i18n/<言語>.js` ＋ 教材の `meaning: { en, ... }` | 言語ファイルを足すだけで表示言語を増やせる |
| AI 連携 | `js/services/ai.js` の差し込み口 | 今は使わない。AI を登録すると、やさしい日本語などが自動で AI に切り替わる |

規模が大きくなったら（掲示板・アカウントなど）、画面を React / Vue に、保存をサーバー（Firebase / Supabase など）に移すことを検討する。
画面・データ・サービスを分けてあるので、段階的に移せる。

## 2. フォルダ・ファイル構成

```
index.html              入口（スクリプトの読み込み順に意味がある）
manifest.webmanifest    PWA 設定
sw.js                   オフライン用 Service Worker
css/style.css           デザイン
icons/icon.svg          アイコン
i18n/ja.js              画面の文言（日本語）
data/                   教材データ（プログラムと分離）
  levels/level1〜7.js   レベル別教材
  kana.js               かな表
  culture.js            日本文化図鑑
  conversations.js      会話練習
  easy-dictionary.js    やさしい日本語の辞書
  badges.js             バッジ・称号
  features.js           機能一覧（今後の機能の on/off）
js/
  core/                 土台（名前空間・保存・画面遷移・教材索引・進み具合）
  services/             外部とつながる部分（読み上げ・AI・会話・通知）
  features/             共通部品（クイズ実行）
  screens/              画面（1 画面 1 ファイル）
  app.js                起動・画面一覧
tests/                  自動テスト
docs/                   この資料
```

## 3. 画面一覧

| # | 画面 | URL | ファイル |
|---|---|---|---|
| 1 | ホーム | `#/` | screens/home.js |
| 2 | 日本語学習メニュー | `#/learn` | screens/learn.js |
| 3 | レベル選択（＋ステージ一覧） | `#/levels`, `#/level/L1` | screens/levels.js |
| 4 | 学習画面（説明・例・練習・テスト） | `#/stage/L1/s1` | screens/stage.js |
| 5 | クイズ画面（＋タイムアタック） | `#/quiz`, `#/quiz/mix`, `#/game/hiragana` | screens/quiz.js |
| 6 | 学習結果画面 | `#/result` | screens/result.js |
| 7 | 単語帳画面 | `#/words` | screens/words.js |
| 8 | 日本文化紹介画面 | `#/culture`, `#/culture/ramen` | screens/culture.js |
| 9 | 学習カレンダー画面 | `#/calendar` | screens/calendar.js |
| 10 | 目標・学習履歴画面 | `#/goals` | screens/goals.js |
| 11 | 設定画面 | `#/settings` | screens/settings.js |
| – | 復習 | `#/review` | screens/review.js |
| – | 会話練習 | `#/talk`, `#/talk/konbini` | screens/talk.js |
| – | やさしい日本語 | `#/easy` | screens/easy.js |

すべての画面に、上（スマホは下）のナビゲーションと「戻る」ボタンがある。

## 4. 開発手順と現在の状況

| 段階 | 内容 | 状況 |
|---|---|---|
| 第1段階 | ホーム・メニュー・画面遷移・レベル選択 | 完了 |
| 第2段階 | 学習教材・クイズ・学習結果・単語帳 | 完了（各レベルにサンプルステージ） |
| 第3段階 | 日本文化紹介・カレンダー・目標・履歴・バッジ | 完了 |
| 第4段階 | AI・3D 街歩き・掲示板・多言語の準備 | 設計のみ（下記） |

### 次にやること（おすすめ順）

1. 教材を増やす（各レベルのステージを追加。日本語の先生に内容を確認してもらう）
2. 文化図鑑のイラストを写真・オリジナルイラストに差し替える
3. 英語以外の言語（ベトナム語・中国語など）を追加する
4. AI 連携（やさしい日本語 → 会話練習 → 添削 → 発音チェックの順）

## 5. 段階式カリキュラム

| レベル | 内容 | サンプルステージ |
|---|---|---|
| 1 | ひらがな・カタカナ | ひらがな（あ〜こ）／カタカナ／濁音・半濁音・拗音 |
| 2 | 数字・基本表現 | 数字 1〜10（いち・ひとつ）／日付・時間・人数・値段／あいさつ |
| 3 | 基本漢字・熟語 | 曜日の漢字（音読み・訓読み）／身近な漢字と熟語 |
| 4 | 小学校の日本語 | 助詞／主語と述語・短い文章 |
| 5 | 文法・文章表現 | 動詞（ます・ません・ました）／形容詞と接続詞 |
| 6 | 日常会話 | 自己紹介／買い物・レストラン（交通・病院は会話練習） |
| 7 | 応用日本語 | 敬語／ことわざ・慣用句・四字熟語 |

- 各ステージ：説明 → 例（読み方・意味・例文・🔊）→ 練習 → 確認テスト → 結果
- 確認テスト 80% 以上で次のステージが開く（設定で「すべてのステージを開く」も可）
- まちがえた問題は「復習」に入り、正解すると外れる。正解した問題も復習に使える
- 初心者向けに、漢字にはすべてふりがなを付けている（設定で非表示にできる）

## 6. 将来の機能を追加するときの設計

### AI 機能
`js/services/ai.js` の `setProvider()` に、`easyJapanese` / `chat` / `correct` / `checkPronunciation` を持つオブジェクトを登録する。
- やさしい日本語は、登録するだけで自動的に AI に切り替わる（`js/services/easy-japanese.js`）
- API キーはブラウザに置かず、自前のサーバー（例：Cloudflare Workers）を通す

### 3D 街歩き
- 会話シナリオに `place`（konbini / restaurant / station / hospital）を付けてある
- 3D 画面（three.js など）は `js/screens/town.js` として追加し、建物に近づいたら
  `IJC.services.conversation.byPlace('konbini')` で会話練習を呼び出す
- ホテル・買い物などの場面は `data/conversations.js` に追加する

### 掲示板（安全対策を最優先）
- 投稿の保存・検索・通報にはサーバーとアカウントが必要。`js/services/board.js` を作り、画面からはそこだけを呼ぶ
- 初期版では **個別メッセージは作らない**
- ニックネーム投稿、NG ワード、通報・ブロック、管理者の承認、未成年者向けの制限を必ず入れる
- バッジ・ポイントは投稿数では増やさない（`data/badges.js` のルールは学習の達成だけ）

### 多言語
- `i18n/en.js` などを追加し、`IJC.i18n.add('en', {...})` で登録
- 教材の `meaning` に `vi: '...'` などを足す。表示する言語は `IJC.i18n.meaningLang` で切り替える

### 機能の表示・非表示
`data/features.js` の `enabled` で管理する。未完成の機能は `enabled: false` にして、画面にボタンを出さない。
