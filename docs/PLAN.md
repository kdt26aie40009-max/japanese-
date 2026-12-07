# 開発計画・設計

## 1. 技術構成

| 項目 | 採用 | 理由 |
|---|---|---|
| 言語 | HTML / CSS / JavaScript（ビルド不要） | 開発 PC に Node.js がなくても、ファイルを開くだけで動く。学校の PC でも確認しやすい |
| 画面遷移 | ハッシュルーター（`#/learn` など） | サーバーなしで動き、ブラウザの戻るボタンも使える |
| 保存 | localStorage（`js/core/store.js`） | オフラインで動く。将来サーバー保存にするときはこのファイルだけ差し替える |
| オフライン | Service Worker（`sw.js`）＋ Web App Manifest | http(s) で公開するとオフライン利用・ホーム画面追加ができる |
| 読み上げ | Web Speech API（`js/services/speech.js`） | 追加費用なし。非対応の環境では 🔊 ボタンを出さない |
| 多言語 | `i18n/<言語>.js` ＋ `data/languages.js` ＋ 教材の `{ en, zh, ko, vi, ne, id }` | 言語ファイルと一覧に 1 行足すだけで表示言語を増やせる |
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
| – | 言語選択 | `#/language` | screens/language.js |
| – | プロフィール・称号の一覧 | `#/profile`, `#/badges` | screens/profile.js |
| – | 学習計画 | `#/plans`, `#/plans/new` | screens/plans.js |
| – | アイテムショップ | `#/shop` | screens/shop.js |
| – | JLPT 模擬試験 | `#/jlpt`, `#/jlpt/N5` | screens/jlpt.js |

すべての画面に、上（スマホは下）のナビゲーションと「戻る」ボタンがある。

## 4. 開発手順と現在の状況

| 段階 | 内容 | 状況 |
|---|---|---|
| 第1段階 | ホーム・メニュー・画面遷移・レベル選択 | 完了 |
| 第2段階 | 学習教材・クイズ・学習結果・単語帳 | 完了（各レベルにサンプルステージ） |
| 第3段階 | 日本文化紹介・カレンダー・目標・履歴・バッジ | 完了 |
| 第4段階 | 多言語（7 言語）・言語選択画面 | 完了 |
| 第5段階 | 教材の拡張（10 レベル・各 7〜10 ステージ）・似ている文字の比較・JLPT の目安 | 完了（日本語の先生・各言語の話者による確認が必要） |
| 第6段階 | 称号約100種類・コイン・学習計画・アイテムショップ・今日のチャレンジ | 完了 |
| 第7段階 | JLPT 形式の模擬試験（N5〜N1・文字語彙／文法／読解・制限時間・合否の目安・称号 5 種） | 完了（オリジナル問題 111 問（各試験 21〜24 問）。問題数は今後増やす） |
| 第8段階 | 文化図鑑の写真/イラスト・コイン購入（課金）・AI・3D 街歩き・掲示板 | 未実装（設定画面の「今後追加する予定の機能」に表示） |

### 次にやること（おすすめ順）

1. 教材と翻訳の確認（日本語の先生・各言語のネイティブ。とくにネパール語）
2. 文化図鑑の写真・オリジナルイラスト（`data/culture.js` の項目に `image: 'images/culture/xxx.jpg'` を足すと表示される）
3. JLPT 模擬試験の問題を増やす（`data/jlpt.js` に足すだけ。過去問を使う場合は著作権・利用条件を確認。聴解は音声の準備が必要）
4. コインの報酬バランスの調整（`js/core/coins.js` の RULES と `js/core/plans.js` の計算式）
5. AI 連携（やさしい日本語 → 会話練習 → 添削 → 発音チェックの順）

## コイン・学習計画・ショップ

| 項目 | 内容 | 場所 |
|---|---|---|
| コインの種類 | 学習で獲得（earned）と購入（purchased）を分けて保存。購入の仕組みはまだない | `js/core/coins.js` |
| 獲得 | 称号 1 個 = 10、毎日の目標 = 1〜3、今日のチャレンジ = 5〜20、学習計画の報酬 | `RULES`・`data/challenges.js` |
| 学習計画 | 期間・目標問題数・目標ステージ・称号・メモ・受け取り日・使うコイン。最大 5 件 | `js/core/plans.js`・`js/screens/plans.js` |
| 報酬 | 使うコイン × 目標問題数 × 0.005 × 難しさ（0.6〜1.5、ステージ・称号の目標で +0.2）。上限は使うコインと同じ枚数（最大 100） | `Plans.reward()` |
| 安全対策 | 使えるのは学習コインだけ・上限 100 枚・未達成でも半分戻る・作る前に増減を表示・コイン 0 の計画は達成で 5〜10 | `Plans.validate()`・`preview()` |
| 不正防止 | 計画を作る前にその日答えた問題は数えない。もう達成したステージ・称号は目標にできない | `baseAnswered` |
| ショップ | 背景・アイコン・称号・テーマ・単語カード・特別なバッジ（見た目だけ） | `data/shop.js`・`js/core/shop.js` |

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
- 7 言語（en・ja・zh・ko・vi・ne・id）に対応済み。言語を足すときは `i18n/<code>.js` を作って `IJC.i18n.add('<code>', {...})` し、`data/languages.js` に 1 行足す
- 教材の意味・解説は `{ en, zh, ko, vi, ne, id, ... }` に足す。足りない言語は英語で表示される
- `tests/i18n-check.html` で訳もれ・`{n}` などの差し込みのずれを確認できる

### 機能の表示・非表示
`data/features.js` の `enabled` で管理する。未完成の機能は `enabled: false` にして、画面にボタンを出さない。

## JLPT 模擬試験

| 項目 | 内容 | 場所 |
|---|---|---|
| 問題 | N5〜N1 の 5 種類。文字・語彙／文法／読解。すべてオリジナル問題（過去問は使わない） | `data/jlpt.js` |
| 形式 | 本番と同じく答えは最後にまとめて表示。前の問題にもどれる・問題の一覧から移動できる | `js/screens/jlpt.js` |
| 時間 | N5 20 分〜N1 40 分。時間になると自動で提出 | `minutes` |
| 合否の目安 | 全体 60% 以上、かつどの分野も 33% 以上（本番の点数とはちがう） | `Progress.EXAM_PASS`・`EXAM_SECTION_MIN` |
| 記録 | 最高点・合格・受験回数。まちがえた問題は「復習」に入る。合格した種類の数で称号（5 種） | `Progress.finishExam()` |
| 未対応 | 聴解（音声が必要）・本番と同じ問題数 | 今後 |
