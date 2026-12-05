/** レベル2：数字・基本表現 */
IJC.registerLevel({
  id: 'L2',
  order: 2,
  title: '{数字|すうじ}・{基本|きほん}の{表現|ひょうげん}',
  description: '{数字|すうじ}の{読|よ}み{方|かた}と、{毎日|まいにち}のあいさつを{学|まな}びます。',
  topics: [
    '{数字|すうじ}の{読|よ}み{方|かた}（いち・ひとつ）',
    '{日付|ひづけ}・{曜日|ようび}・{時間|じかん}',
    '{人数|にんずう}・{値段|ねだん}・{個数|こすう}',
    'あいさつ'
  ],
  stages: [
    {
      id: 's1',
      title: '{数字|すうじ} 1〜10',
      subtitle: { en: 'Numbers 1–10' },
      intro: [
        { text: '{数字|すうじ}には、{読|よ}み{方|かた}が{二|ふた}つあります。', en: 'Numbers have two ways of reading.' },
        { text: '「いち、に、さん」は、{数|かず}を{言|い}うときに{使|つか}います。', en: '"ichi, ni, san" are used for numbers.' },
        { text: '「ひとつ、ふたつ」は、{物|もの}を{数|かぞ}えるときに{使|つか}います。', en: '"hitotsu, futatsu" are used to count things.' }
      ],
      items: [
        { jp: '一', reading: 'いち ／ ひとつ', speak: 'いち、ひとつ', meaning: { en: 'one (1)' } },
        { jp: '二', reading: 'に ／ ふたつ', speak: 'に、ふたつ', meaning: { en: 'two (2)' } },
        { jp: '三', reading: 'さん ／ みっつ', speak: 'さん、みっつ', meaning: { en: 'three (3)' } },
        { jp: '四', reading: 'よん・し ／ よっつ', speak: 'よん、し、よっつ', meaning: { en: 'four (4)' }, note: 'ふつうは「よん」と{読|よ}みます。' },
        { jp: '五', reading: 'ご ／ いつつ', speak: 'ご、いつつ', meaning: { en: 'five (5)' } },
        { jp: '六', reading: 'ろく ／ むっつ', speak: 'ろく、むっつ', meaning: { en: 'six (6)' } },
        { jp: '七', reading: 'なな・しち ／ ななつ', speak: 'なな、しち、ななつ', meaning: { en: 'seven (7)' }, note: 'ふつうは「なな」と{読|よ}みます。' },
        { jp: '八', reading: 'はち ／ やっつ', speak: 'はち、やっつ', meaning: { en: 'eight (8)' } },
        { jp: '九', reading: 'きゅう・く ／ ここのつ', speak: 'きゅう、く、ここのつ', meaning: { en: 'nine (9)' }, note: '{時間|じかん}は「{九時|くじ}」と{読|よ}みます。' },
        { jp: '十', reading: 'じゅう ／ とお', speak: 'じゅう、とお', meaning: { en: 'ten (10)' } }
      ],
      practice: [
        { type: 'choice', q: '「三」の{読|よ}み{方|かた}は？', choices: ['さん', 'し', 'ご', 'はち'], answer: 'さん' },
        { type: 'choice', q: '「ふたつ」はいくつ？', speak: 'ふたつ', choices: ['1', '2', '3', '4'], answer: '2' },
        { type: 'picture', image: '🍎🍎🍎', imageLabel: 'three apples', q: 'りんごはいくつですか。', choices: ['みっつ', 'ふたつ', 'よっつ', 'いつつ'], answer: 'みっつ' }
      ],
      test: [
        { type: 'choice', q: '「七」の{読|よ}み{方|かた}は？', choices: ['なな', 'ろく', 'はち', 'きゅう'], answer: 'なな' },
        { type: 'choice', q: '「8」はどれ？', choices: ['はち', 'ろく', 'なな', 'きゅう'], answer: 'はち' },
        { type: 'picture', image: '🍙🍙🍙🍙🍙', imageLabel: 'five rice balls', q: 'おにぎりはいくつですか。', choices: ['いつつ', 'むっつ', 'よっつ', 'ななつ'], answer: 'いつつ' },
        { type: 'fill', q: 'りんごを ＿＿ ください。（1こ）', choices: ['ひとつ', 'いち', 'ひとり', 'いっぽん'], answer: 'ひとつ', explain: '{物|もの}を{数|かぞ}えるときは「ひとつ」です。' },
        { type: 'choice', q: '「九」の{読|よ}み{方|かた}は？', choices: ['きゅう', 'きょう', 'じゅう', 'ちゅう'], answer: 'きゅう', explain: '「く」とも{読|よ}みます。（{九時|くじ}）' }
      ]
    },
    {
      id: 's2',
      title: '{日付|ひづけ}・{時間|じかん}・{人数|にんずう}・{値段|ねだん}',
      subtitle: { en: 'Dates, time, people, and prices' },
      intro: [
        { text: '{場面|ばめん}によって、{数字|すうじ}の{読|よ}み{方|かた}が{変|か}わります。', en: 'Number readings change by situation.' },
        { text: '{日付|ひづけ}・{時間|じかん}・{人数|にんずう}には、{特別|とくべつ}な{読|よ}み{方|かた}があります。', en: 'Dates, times, and people counts have special readings.' }
      ],
      items: [
        { jp: '{一日|ついたち}', reading: 'ついたち', meaning: { en: 'the 1st (day of the month)' }, note: '「いちにち」は「1{日間|にちかん}（one day）」の{意味|いみ}です。' },
        { jp: '{二日|ふつか}', reading: 'ふつか', meaning: { en: 'the 2nd' } },
        { jp: '{八日|ようか}', reading: 'ようか', meaning: { en: 'the 8th' } },
        { jp: '{二十日|はつか}', reading: 'はつか', meaning: { en: 'the 20th' } },
        { jp: '{四時|よじ}', reading: 'よじ', meaning: { en: "4 o'clock" }, note: '「よんじ」ではありません。' },
        { jp: '{九時|くじ}', reading: 'くじ', meaning: { en: "9 o'clock" } },
        { jp: '{一人|ひとり}', reading: 'ひとり', meaning: { en: 'one person' } },
        { jp: '{二人|ふたり}', reading: 'ふたり', meaning: { en: 'two people' }, note: '3{人|にん}からは「さんにん」「よにん」です。' },
        { jp: '{三百円|さんびゃくえん}', reading: 'さんびゃくえん', meaning: { en: '300 yen' }, note: '{六百|ろっぴゃく}・{八百|はっぴゃく}も{音|おと}が{変|か}わります。' },
        { jp: '{月曜日|げつようび}', reading: 'げつようび', meaning: { en: 'Monday' }, note: '{月|げつ}・{火|か}・{水|すい}・{木|もく}・{金|きん}・{土|ど}・{日|にち}' }
      ],
      practice: [
        { type: 'choice', q: '「8日」の{読|よ}み{方|かた}は？', choices: ['ようか', 'はちにち', 'やっか', 'はつか'], answer: 'ようか' },
        { type: 'choice', q: '「4{時|じ}」の{読|よ}み{方|かた}は？', choices: ['よじ', 'よんじ', 'しじ', 'よっじ'], answer: 'よじ' },
        { type: 'reply', speaker: '{店員|てんいん}', context: '{何名様|なんめいさま}ですか。', q: '2{人|にん}です。{正|ただ}しい{答|こた}えは？', choices: ['ふたりです。', 'ににんです。', 'ふたつです。', 'にじです。'], answer: 'ふたりです。' }
      ],
      test: [
        { type: 'choice', q: '{月|つき}の{最初|さいしょ}の{日|ひ}「1{日|にち}」の{読|よ}み{方|かた}は？', choices: ['ついたち', 'いちにち', 'ひとひ', 'いちび'], answer: 'ついたち' },
        { type: 'choice', q: '「20日」の{読|よ}み{方|かた}は？', choices: ['はつか', 'にじゅうにち', 'はたち', 'ふつか'], answer: 'はつか', explain: '「はたち」は「20{歳|さい}」です。' },
        { type: 'choice', q: '「300{円|えん}」の{読|よ}み{方|かた}は？', choices: ['さんびゃくえん', 'さんひゃくえん', 'さんぴゃくえん', 'みっつえん'], answer: 'さんびゃくえん' },
        { type: 'choice', q: '「9{時|じ}」の{読|よ}み{方|かた}は？', choices: ['くじ', 'きゅうじ', 'ここのじ', 'くうじ'], answer: 'くじ' },
        { type: 'choice', q: '{火曜日|かようび}の{次|つぎ}は？', choices: ['{水曜日|すいようび}', '{木曜日|もくようび}', '{月曜日|げつようび}', '{金曜日|きんようび}'], answer: '{水曜日|すいようび}' }
      ]
    },
    {
      id: 's3',
      title: 'あいさつ',
      subtitle: { en: 'Greetings' },
      intro: [
        { text: 'あいさつは、{毎日|まいにち}{使|つか}う{大切|たいせつ}な{言葉|ことば}です。', en: 'Greetings are important words used every day.' },
        { text: '{時間|じかん}や{場面|ばめん}で、{言葉|ことば}を{変|か}えます。', en: 'Choose the word by time and situation.' }
      ],
      items: [
        { jp: 'おはようございます', reading: 'ohayō gozaimasu', meaning: { en: 'Good morning' }, note: '{朝|あさ}に{使|つか}います。' },
        { jp: 'こんにちは', reading: 'konnichiwa', meaning: { en: 'Hello (daytime)' }, note: '{最後|さいご}の「は」は「わ」と{読|よ}みます。' },
        { jp: 'こんばんは', reading: 'konbanwa', meaning: { en: 'Good evening' } },
        { jp: 'ありがとうございます', reading: 'arigatō gozaimasu', meaning: { en: 'Thank you very much' } },
        { jp: 'すみません', reading: 'sumimasen', meaning: { en: "Excuse me / I'm sorry" } },
        { jp: 'いただきます', reading: 'itadakimasu', meaning: { en: 'Said before eating' }, note: '{食|た}べる{前|まえ}に{言|い}います。' },
        { jp: 'ごちそうさまでした', reading: 'gochisōsama deshita', meaning: { en: 'Said after eating' }, note: '{食|た}べたあとに{言|い}います。' },
        { jp: 'おやすみなさい', reading: 'oyasumi nasai', meaning: { en: 'Good night' }, note: '{寝|ね}る{前|まえ}に{言|い}います。' }
      ],
      practice: [
        { type: 'reply', context: '{朝|あさ}、{先生|せんせい}に{会|あ}いました。', q: '{何|なん}と{言|い}いますか。', choices: ['おはようございます', 'こんばんは', 'おやすみなさい', 'ごちそうさまでした'], answer: 'おはようございます' },
        { type: 'choice', q: '「ありがとうございます」の{意味|いみ}は？', speak: 'ありがとうございます', choices: ['Thank you very much', 'Good morning', 'Excuse me', 'Good night'], answer: 'Thank you very much' },
        { type: 'reply', context: 'ごはんを{食|た}べる{前|まえ}です。', q: '{何|なん}と{言|い}いますか。', choices: ['いただきます', 'ごちそうさまでした', 'こんばんは', 'すみません'], answer: 'いただきます' }
      ],
      test: [
        { type: 'reply', context: '{夜|よる}、{友|とも}だちに{会|あ}いました。', q: '{何|なん}と{言|い}いますか。', choices: ['こんばんは', 'おはようございます', 'いただきます', 'ごちそうさまでした'], answer: 'こんばんは' },
        { type: 'reply', context: 'ごはんを{食|た}べ{終|お}わりました。', q: '{何|なん}と{言|い}いますか。', choices: ['ごちそうさまでした', 'いただきます', 'こんにちは', 'おはようございます'], answer: 'ごちそうさまでした' },
        { type: 'reply', context: '{道|みち}で{人|ひと}にぶつかりました。', q: '{何|なん}と{言|い}いますか。', choices: ['すみません', 'ありがとうございます', 'いただきます', 'こんばんは'], answer: 'すみません' },
        { type: 'choice', q: '「こんにちは」の{最後|さいご}の「は」の{読|よ}み{方|かた}は？', choices: ['わ', 'は', 'ほ', 'ば'], answer: 'わ' },
        { type: 'order', q: 'ならべて、{朝|あさ}のあいさつにしましょう。', answer: ['おはよう', 'ございます'] }
      ]
    }
  ]
});
