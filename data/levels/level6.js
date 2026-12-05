/** レベル6：日常会話（交通・道案内・病院は「会話練習」でも練習できる） */
IJC.registerLevel({
  id: 'L6',
  order: 6,
  title: '{日常会話|にちじょうかいわ}',
  description: '{自己紹介|じこしょうかい}や{買|か}い{物|もの}など、{生活|せいかつ}で{使|つか}う{会話|かいわ}を{学|まな}びます。',
  topics: [
    '{自己紹介|じこしょうかい}',
    '{買|か}い{物|もの}・レストラン',
    '{交通機関|こうつうきかん}・{道案内|みちあんない}・{病院|びょういん}（{会話練習|かいわれんしゅう}）'
  ],
  stages: [
    {
      id: 's1',
      title: '{自己紹介|じこしょうかい}',
      subtitle: { en: 'Introducing yourself' },
      intro: [
        { text: '{初|はじ}めて{会|あ}った{人|ひと}に、{自分|じぶん}のことを{話|はな}しましょう。', en: 'Introduce yourself to someone you meet for the first time.' },
        { text: '{名前|なまえ}・{国|くに}・{仕事|しごと}などを{短|みじか}く{言|い}います。', en: 'Briefly say your name, country, job, and so on.' }
      ],
      items: [
        { jp: 'はじめまして。', meaning: { en: 'Nice to meet you. (first meeting)' } },
        { jp: 'わたしは マリアです。', meaning: { en: 'I am Maria.' } },
        { jp: 'ブラジルから{来|き}ました。', meaning: { en: 'I came from Brazil.' } },
        { jp: '{学生|がくせい}です。', meaning: { en: 'I am a student.' } },
        { jp: '{趣味|しゅみ}は{料理|りょうり}です。', meaning: { en: 'My hobby is cooking.' } },
        { jp: 'よろしくお{願|ねが}いします。', meaning: { en: 'Nice to meet you. / I look forward to working with you.' }, note: '{自己紹介|じこしょうかい}の{最後|さいご}に{言|い}います。' }
      ],
      practice: [
        { type: 'reply', speaker: '{田中|たなか}さん', context: 'はじめまして。{田中|たなか}です。', q: 'あなたの{返事|へんじ}は？', choices: ['はじめまして。リーです。', 'ごちそうさまでした。', 'おやすみなさい。', 'いってきます。'], answer: 'はじめまして。リーです。' },
        { type: 'fill', q: 'ベトナム＿＿{来|き}ました。', choices: ['から', 'まで', 'を', 'で'], answer: 'から' },
        { type: 'choice', q: '「よろしくお{願|ねが}いします」は、いつ{言|い}いますか。', choices: ['{自己紹介|じこしょうかい}の{最後|さいご}', '{食|た}べる{前|まえ}', '{寝|ね}る{前|まえ}', '{謝|あやま}るとき'], answer: '{自己紹介|じこしょうかい}の{最後|さいご}' }
      ],
      test: [
        { type: 'reply', context: 'お{国|くに}はどちらですか。', q: 'あなたの{返事|へんじ}は？', choices: ['インドです。', '{学生|がくせい}です。', '20{歳|さい}です。', '{料理|りょうり}です。'], answer: 'インドです。' },
        { type: 'reply', context: 'お{仕事|しごと}は{何|なん}ですか。', q: 'あなたの{返事|へんじ}は？', choices: ['エンジニアです。', 'フランスから{来|き}ました。', 'はじめまして。', 'よろしくお{願|ねが}いします。'], answer: 'エンジニアです。' },
        { type: 'order', q: 'ならべて{文|ぶん}を{作|つく}りましょう。', answer: ['アメリカ', 'から', '{来|き}ました'] },
        { type: 'fill', q: '{趣味|しゅみ}＿＿{音楽|おんがく}です。', choices: ['は', 'を', 'に', 'で'], answer: 'は' },
        { type: 'reply', context: 'よろしくお{願|ねが}いします。', q: 'あなたの{返事|へんじ}は？', choices: ['こちらこそ、よろしくお{願|ねが}いします。', 'いただきます。', 'すみません。', 'さようなら。'], answer: 'こちらこそ、よろしくお{願|ねが}いします。' }
      ]
    },
    {
      id: 's2',
      title: '{買|か}い{物|もの}・レストラン',
      subtitle: { en: 'Shopping and restaurants' },
      intro: [
        { text: 'お{店|みせ}では「〜をください」がとても{便利|べんり}です。', en: '"... o kudasai" (… please) is very useful in shops.' },
        { text: '{値段|ねだん}は「いくらですか」と{聞|き}きます。', en: 'Ask the price with "ikura desu ka".' }
      ],
      items: [
        { jp: 'これをください。', meaning: { en: 'This one, please.' } },
        { jp: 'いくらですか。', meaning: { en: 'How much is it?' } },
        { jp: '{袋|ふくろ}はいりますか。', meaning: { en: 'Do you need a bag? (staff)' }, note: '「はい、お{願|ねが}いします」／「いいえ、{大丈夫|だいじょうぶ}です」' },
        { jp: '{温|あたた}めますか。', meaning: { en: 'Shall I heat it up? (convenience store)' } },
        { jp: 'すみません、{注文|ちゅうもん}をお{願|ねが}いします。', meaning: { en: "Excuse me, I'd like to order." } },
        { jp: 'お{会計|かいけい}をお{願|ねが}いします。', meaning: { en: 'The check, please.' } },
        { jp: 'カードで{払|はら}えますか。', meaning: { en: 'Can I pay by card?' } }
      ],
      practice: [
        { type: 'reply', speaker: '{店員|てんいん}', context: '{袋|ふくろ}はいりますか。', q: 'あなたの{返事|へんじ}は？', choices: ['いいえ、{大丈夫|だいじょうぶ}です。', 'いただきます。', 'はじめまして。', '{水|みず}です。'], answer: 'いいえ、{大丈夫|だいじょうぶ}です。' },
        { type: 'fill', q: 'これ＿＿ください。', choices: ['を', 'は', 'に', 'で'], answer: 'を' },
        { type: 'choice', q: '{値段|ねだん}を{聞|き}くときは？', choices: ['いくらですか。', 'いくつですか。', 'どこですか。', 'だれですか。'], answer: 'いくらですか。' }
      ],
      test: [
        { type: 'reply', speaker: '{店員|てんいん}', context: 'ご{注文|ちゅうもん}は？', q: 'あなたの{返事|へんじ}は？', choices: ['ラーメンをひとつください。', 'お{会計|かいけい}をお{願|ねが}いします。', '{袋|ふくろ}はいりません。', 'おやすみなさい。'], answer: 'ラーメンをひとつください。' },
        { type: 'reply', speaker: '{店員|てんいん}', context: 'お{弁当|べんとう}、{温|あたた}めますか。', q: 'あなたの{返事|へんじ}は？', choices: ['はい、お{願|ねが}いします。', 'いくらですか。', 'はじめまして。', 'ごちそうさまでした。'], answer: 'はい、お{願|ねが}いします。' },
        { type: 'reply', context: '{食事|しょくじ}が{終|お}わりました。お{金|かね}を{払|はら}いたいです。', q: '{何|なん}と{言|い}いますか。', choices: ['お{会計|かいけい}をお{願|ねが}いします。', 'いただきます。', '{注文|ちゅうもん}をお{願|ねが}いします。', '{温|あたた}めますか。'], answer: 'お{会計|かいけい}をお{願|ねが}いします。' },
        { type: 'order', q: 'ならべて{文|ぶん}を{作|つく}りましょう。', answer: ['カード', 'で', '{払|はら}えますか'] },
        { type: 'fill', q: 'すみません、お{水|みず}＿＿ください。', choices: ['を', 'が', 'で', 'に'], answer: 'を' }
      ]
    }
  ]
});
