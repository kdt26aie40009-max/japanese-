/**
 * 会話練習のシナリオ。
 * place は将来の 3D 街歩きの「場所」と対応させるための ID。
 * steps: { speaker?, line?, en?, situation?, choices: [{ text, ok, hint? }] }
 */
IJC.registerData('conversations', [
  {
    id: 'konbini', place: 'konbini', icon: '🏪',
    title: 'コンビニ', subtitle: { en: 'At a convenience store' },
    partner: '{店員|てんいん}',
    steps: [
      {
        line: 'お{弁当|べんとう}、{温|あたた}めますか。', en: 'Shall I heat up your bento?',
        choices: [
          { text: 'はい、お{願|ねが}いします。', ok: true },
          { text: 'いただきます。', hint: '「いただきます」は{食|た}べる{前|まえ}に{言|い}う{言葉|ことば}です。' },
          { text: 'こんばんは。', hint: '{質問|しつもん}に{答|こた}えましょう。' }
        ]
      },
      {
        line: '{袋|ふくろ}はご{利用|りよう}ですか。', en: 'Would you like a bag?',
        choices: [
          { text: 'いいえ、{大丈夫|だいじょうぶ}です。', ok: true, hint: 'いらないときは「{大丈夫|だいじょうぶ}です」と{言|い}います。' },
          { text: 'はじめまして。', hint: '{初|はじ}めて{会|あ}った{人|ひと}へのあいさつです。' },
          { text: 'ごちそうさまでした。', hint: '{食|た}べたあとに{言|い}う{言葉|ことば}です。' }
        ]
      },
      {
        line: '{全部|ぜんぶ}で580{円|えん}です。', en: 'That will be 580 yen in total.',
        choices: [
          { text: 'カードでお{願|ねが}いします。', ok: true },
          { text: 'おやすみなさい。', hint: '{寝|ね}る{前|まえ}のあいさつです。' },
          { text: '580{円|えん}をください。', hint: 'お{金|かね}を{払|はら}うのはあなたです。' }
        ]
      },
      {
        line: 'ありがとうございました。', en: 'Thank you very much.',
        choices: [
          { text: 'どうも。', ok: true, hint: '{軽|かる}くお{礼|れい}を{言|い}う{言葉|ことば}です。' },
          { text: 'いらっしゃいませ。', hint: 'これは{店員|てんいん}が{言|い}う{言葉|ことば}です。' },
          { text: '{温|あたた}めますか。', hint: 'これは{店員|てんいん}が{言|い}う{言葉|ことば}です。' }
        ]
      }
    ]
  },
  {
    id: 'restaurant', place: 'restaurant', icon: '🍽️',
    title: 'レストラン', subtitle: { en: 'At a restaurant' },
    partner: '{店員|てんいん}',
    steps: [
      {
        line: 'いらっしゃいませ。{何名様|なんめいさま}ですか。', en: 'Welcome. How many people?',
        choices: [
          { text: '{二人|ふたり}です。', ok: true },
          { text: '{二|ふた}つです。', hint: '{人|ひと}は「ひとり・ふたり・さんにん」と{数|かぞ}えます。' },
          { text: '2{時|じ}です。', hint: '{時間|じかん}ではなく、{人数|にんずう}を{聞|き}いています。' }
        ]
      },
      {
        line: 'ご{注文|ちゅうもん}はお{決|き}まりですか。', en: 'Are you ready to order?',
        choices: [
          { text: '{天|てん}ぷらそばをください。', ok: true },
          { text: 'お{会計|かいけい}をお{願|ねが}いします。', hint: 'これは{食|た}べ{終|お}わってから{言|い}います。' },
          { text: 'いただきます。', hint: 'まだ{料理|りょうり}が{来|き}ていません。' }
        ]
      },
      {
        line: 'お{飲|の}み{物|もの}はいかがですか。', en: 'Would you like something to drink?',
        choices: [
          { text: 'お{茶|ちゃ}をください。', ok: true },
          { text: '{天|てん}ぷらです。', hint: '{飲|の}み{物|もの}を{聞|き}いています。' },
          { text: 'こんにちは。', hint: '{質問|しつもん}に{答|こた}えましょう。' }
        ]
      },
      {
        situation: '{食事|しょくじ}が{終|お}わりました。{店員|てんいん}を{呼|よ}びます。',
        choices: [
          { text: 'すみません、お{会計|かいけい}をお{願|ねが}いします。', ok: true },
          { text: 'いらっしゃいませ。', hint: 'これは{店員|てんいん}が{言|い}う{言葉|ことば}です。' },
          { text: '{何名様|なんめいさま}ですか。', hint: 'これは{店員|てんいん}が{言|い}う{言葉|ことば}です。' }
        ]
      }
    ]
  },
  {
    id: 'station', place: 'station', icon: '🚉',
    title: '{駅|えき}', subtitle: { en: 'At a train station' },
    partner: '{駅員|えきいん}',
    steps: [
      {
        situation: '{駅|えき}で、{乗|の}る{電車|でんしゃ}がわかりません。{駅員|えきいん}さんに{聞|き}きます。',
        choices: [
          { text: 'すみません、{新宿|しんじゅく}{行|い}きはどのホームですか。', ok: true },
          { text: '{新宿|しんじゅく}です。', hint: '{聞|き}きたいことを{質問|しつもん}の{形|かたち}にしましょう。' },
          { text: 'いただきます。', hint: '{食|た}べる{前|まえ}の{言葉|ことば}です。' }
        ]
      },
      {
        line: '3{番線|ばんせん}です。あちらの{階段|かいだん}を{上|あ}がってください。', en: 'Platform 3. Please go up those stairs.',
        choices: [
          { text: 'ありがとうございます。', ok: true },
          { text: 'ごめんなさい。', hint: '{教|おし}えてもらったら、お{礼|れい}を{言|い}いましょう。' },
          { text: '3{番|ばん}をください。', hint: 'ホームの{番号|ばんごう}は{買|か}うものではありません。' }
        ]
      },
      {
        line: '{次|つぎ}の{電車|でんしゃ}は、10{時|じ}5{分|ふん}に{出|で}ます。', en: 'The next train leaves at 10:05.',
        choices: [
          { text: '10{時|じ}5{分|ふん}ですね。わかりました。', ok: true },
          { text: '5{時|じ}10{分|ぷん}ですね。', hint: 'よく{聞|き}きましょう。「10{時|じ}5{分|ふん}」です。' },
          { text: '{新宿|しんじゅく}はどこですか。', hint: '{時間|じかん}を{確認|かくにん}しましょう。' }
        ]
      }
    ]
  },
  {
    id: 'hospital', place: 'hospital', icon: '🏥',
    title: '{病院|びょういん}', subtitle: { en: 'At a clinic' },
    partner: '{医者|いしゃ}',
    steps: [
      {
        line: '{今日|きょう}はどうしましたか。', en: 'What seems to be the problem today?',
        choices: [
          { text: '{頭|あたま}が{痛|いた}いです。', ok: true },
          { text: 'おなかがすきました。', hint: '{病院|びょういん}では、{体|からだ}のどこが{悪|わる}いかを{言|い}います。' },
          { text: 'いらっしゃいませ。', hint: 'これはお{店|みせ}の{人|ひと}が{言|い}う{言葉|ことば}です。' }
        ]
      },
      {
        line: 'いつからですか。', en: 'Since when?',
        choices: [
          { text: '{昨日|きのう}の{夜|よる}からです。', ok: true },
          { text: '{頭|あたま}からです。', hint: '「いつ」は{時間|じかん}の{質問|しつもん}です。' },
          { text: '{病院|びょういん}からです。', hint: '「いつ」は{時間|じかん}の{質問|しつもん}です。' }
        ]
      },
      {
        line: '{熱|ねつ}はありますか。', en: 'Do you have a fever?',
        choices: [
          { text: 'はい、38{度|ど}あります。', ok: true },
          { text: 'はい、{薬|くすり}です。', hint: '{熱|ねつ}について{答|こた}えましょう。' },
          { text: 'いいえ、{病院|びょういん}です。', hint: '{熱|ねつ}について{答|こた}えましょう。' }
        ]
      },
      {
        line: 'お{薬|くすり}を{出|だ}しますね。お{大事|だいじ}に。', en: "I'll prescribe some medicine. Take care.",
        choices: [
          { text: 'ありがとうございました。', ok: true },
          { text: 'いただきます。', hint: '{食|た}べる{前|まえ}の{言葉|ことば}です。' },
          { text: 'おめでとうございます。', hint: 'お{祝|いわ}いの{言葉|ことば}です。' }
        ]
      }
    ]
  }
]);
