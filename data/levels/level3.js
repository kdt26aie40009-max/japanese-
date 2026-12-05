/** レベル3：基本漢字・熟語（小学1年生で習う漢字を中心に） */
IJC.registerLevel({
  id: 'L3',
  order: 3,
  title: '{基本|きほん}の{漢字|かんじ}・{熟語|じゅくご}',
  description: '{小学校|しょうがっこう}で{習|なら}う{漢字|かんじ}と、{身近|みぢか}な{熟語|じゅくご}を{学|まな}びます。',
  topics: [
    '{漢字|かんじ}の{読|よ}み{方|かた}（{音読|おんよ}み・{訓読|くんよ}み）',
    '{漢字|かんじ}の{意味|いみ}',
    '{身近|みぢか}な{単語|たんご}',
    '{二字熟語|にじじゅくご}'
  ],
  stages: [
    {
      id: 's1',
      title: '{曜日|ようび}の{漢字|かんじ}',
      subtitle: { en: 'Kanji of the days of the week' },
      intro: [
        { text: '{漢字|かんじ}は、{意味|いみ}を{表|あらわ}す{文字|もじ}です。', en: 'Kanji are characters that carry meaning.' },
        { text: '{一|ひと}つの{漢字|かんじ}に、{読|よ}み{方|かた}がいくつかあります。', en: 'One kanji can have several readings.' },
        { text: '{音読|おんよ}み：{中国|ちゅうごく}から{来|き}た{読|よ}み{方|かた}。{訓読|くんよ}み：{日本|にほん}の{言葉|ことば}の{読|よ}み{方|かた}。', en: 'On-reading comes from Chinese. Kun-reading is the native Japanese reading.' }
      ],
      items: [
        {
          jp: '日', speak: 'にち、ひ', meaning: { en: 'sun; day' },
          readings: [{ label: '{音読|おんよ}み', value: 'ニチ・ジツ' }, { label: '{訓読|くんよ}み', value: 'ひ・か' }],
          words: [{ jp: '{日本|にほん}', meaning: { en: 'Japan' } }, { jp: '{毎日|まいにち}', meaning: { en: 'every day' } }],
          sentence: '{毎日|まいにち}、{日本語|にほんご}を{勉強|べんきょう}します。'
        },
        {
          jp: '月', speak: 'げつ、つき', meaning: { en: 'moon; month' },
          readings: [{ label: '{音読|おんよ}み', value: 'ゲツ・ガツ' }, { label: '{訓読|くんよ}み', value: 'つき' }],
          words: [{ jp: '{月曜日|げつようび}', meaning: { en: 'Monday' } }, { jp: '{一月|いちがつ}', meaning: { en: 'January' } }],
          sentence: '{今日|きょう}は{月|つき}がきれいです。'
        },
        {
          jp: '火', speak: 'か、ひ', meaning: { en: 'fire' },
          readings: [{ label: '{音読|おんよ}み', value: 'カ' }, { label: '{訓読|くんよ}み', value: 'ひ' }],
          words: [{ jp: '{火曜日|かようび}', meaning: { en: 'Tuesday' } }, { jp: '{火|ひ}', meaning: { en: 'fire' } }],
          sentence: '{火|ひ}に{気|き}をつけてください。'
        },
        {
          jp: '水', speak: 'すい、みず', meaning: { en: 'water' },
          readings: [{ label: '{音読|おんよ}み', value: 'スイ' }, { label: '{訓読|くんよ}み', value: 'みず' }],
          words: [{ jp: '{水曜日|すいようび}', meaning: { en: 'Wednesday' } }, { jp: '{水|みず}', meaning: { en: 'water' } }],
          sentence: '{水|みず}を{飲|の}みます。'
        },
        {
          jp: '木', speak: 'もく、き', meaning: { en: 'tree; wood' },
          readings: [{ label: '{音読|おんよ}み', value: 'モク・ボク' }, { label: '{訓読|くんよ}み', value: 'き' }],
          words: [{ jp: '{木曜日|もくようび}', meaning: { en: 'Thursday' } }, { jp: '{木|き}', meaning: { en: 'tree' } }],
          sentence: '{公園|こうえん}に{大|おお}きい{木|き}があります。'
        },
        {
          jp: '金', speak: 'きん、かね', meaning: { en: 'gold; money' },
          readings: [{ label: '{音読|おんよ}み', value: 'キン・コン' }, { label: '{訓読|くんよ}み', value: 'かね' }],
          words: [{ jp: '{金曜日|きんようび}', meaning: { en: 'Friday' } }, { jp: 'お{金|かね}', meaning: { en: 'money' } }],
          sentence: 'お{金|かね}を{払|はら}います。'
        },
        {
          jp: '土', speak: 'ど、つち', meaning: { en: 'soil; earth' },
          readings: [{ label: '{音読|おんよ}み', value: 'ド・ト' }, { label: '{訓読|くんよ}み', value: 'つち' }],
          words: [{ jp: '{土曜日|どようび}', meaning: { en: 'Saturday' } }, { jp: '{土|つち}', meaning: { en: 'soil' } }],
          sentence: '{土曜日|どようび}は{休|やす}みです。'
        }
      ],
      practice: [
        { type: 'choice', q: '「水」の{意味|いみ}は？', choices: ['water', 'fire', 'tree', 'gold'], answer: 'water' },
        { type: 'choice', q: '「月曜日」の{読|よ}み{方|かた}は？', choices: ['げつようび', 'がつようび', 'つきようび', 'にちようび'], answer: 'げつようび' },
        { type: 'fill', q: '＿＿を{飲|の}みます。（water）', choices: ['水', '火', '木', '土'], answer: '水' }
      ],
      test: [
        { type: 'choice', q: '「火」の{訓読|くんよ}みは？', choices: ['ひ', 'か', 'き', 'みず'], answer: 'ひ' },
        { type: 'choice', q: '「木曜日」の{読|よ}み{方|かた}は？', choices: ['もくようび', 'きようび', 'ぼくようび', 'きんようび'], answer: 'もくようび' },
        { type: 'choice', q: '「お金」の{読|よ}み{方|かた}は？', choices: ['おかね', 'おきん', 'おこん', 'おつち'], answer: 'おかね' },
        { type: 'choice', q: '「土曜日」の{意味|いみ}は？', choices: ['Saturday', 'Sunday', 'Friday', 'Monday'], answer: 'Saturday' },
        { type: 'choice', q: '「日本」の{読|よ}み{方|かた}は？', choices: ['にほん', 'ひほん', 'にちほん', 'じつほん'], answer: 'にほん' }
      ]
    },
    {
      id: 's2',
      title: '{身近|みぢか}な{漢字|かんじ}と{熟語|じゅくご}',
      subtitle: { en: 'Everyday kanji and compound words' },
      intro: [
        { text: '{漢字|かんじ}を{二|ふた}つ{合|あ}わせた{言葉|ことば}を「{熟語|じゅくご}」と{言|い}います。', en: 'Two kanji together make a compound word (jukugo).' },
        { text: '{熟語|じゅくご}は、{音読|おんよ}みで{読|よ}むことが{多|おお}いです。', en: 'Compounds are often read with on-readings.' },
        { text: '「{大人|おとな}」のように、{特別|とくべつ}な{読|よ}み{方|かた}もあります。', en: 'Some have special readings, like otona (adult).' }
      ],
      items: [
        {
          jp: '人', speak: 'じん、ひと', meaning: { en: 'person' },
          readings: [{ label: '{音読|おんよ}み', value: 'ジン・ニン' }, { label: '{訓読|くんよ}み', value: 'ひと' }],
          words: [{ jp: '{日本人|にほんじん}', meaning: { en: 'Japanese person' } }, { jp: '{三人|さんにん}', meaning: { en: 'three people' } }]
        },
        {
          jp: '口', speak: 'こう、くち', meaning: { en: 'mouth; opening' },
          readings: [{ label: '{音読|おんよ}み', value: 'コウ・ク' }, { label: '{訓読|くんよ}み', value: 'くち' }],
          words: [{ jp: '{人口|じんこう}', meaning: { en: 'population' } }, { jp: '{入口|いりぐち}', meaning: { en: 'entrance' } }, { jp: '{出口|でぐち}', meaning: { en: 'exit' } }],
          note: '「{入口|いりぐち}」「{出口|でぐち}」では、「くち」が「ぐち」になります。'
        },
        {
          jp: '山', speak: 'さん、やま', meaning: { en: 'mountain' },
          readings: [{ label: '{音読|おんよ}み', value: 'サン' }, { label: '{訓読|くんよ}み', value: 'やま' }],
          words: [{ jp: '{富士山|ふじさん}', meaning: { en: 'Mt. Fuji' } }, { jp: '{火山|かざん}', meaning: { en: 'volcano' } }],
          note: '「{火山|かざん}」では、「さん」が「ざん」になります。'
        },
        {
          jp: '川', speak: 'せん、かわ', meaning: { en: 'river' },
          readings: [{ label: '{音読|おんよ}み', value: 'セン' }, { label: '{訓読|くんよ}み', value: 'かわ' }],
          words: [{ jp: '{川|かわ}', meaning: { en: 'river' } }, { jp: '{小川|おがわ}', meaning: { en: 'stream; brook' } }]
        },
        {
          jp: '大', speak: 'だい、おおきい', meaning: { en: 'big' },
          readings: [{ label: '{音読|おんよ}み', value: 'ダイ・タイ' }, { label: '{訓読|くんよ}み', value: 'おお（きい）' }],
          words: [{ jp: '{大学|だいがく}', meaning: { en: 'university' } }, { jp: '{大切|たいせつ}', meaning: { en: 'important' } }, { jp: '{大人|おとな}', meaning: { en: 'adult' } }],
          note: '「{大人|おとな}」は{特別|とくべつ}な{読|よ}み{方|かた}です。'
        },
        {
          jp: '小', speak: 'しょう、ちいさい', meaning: { en: 'small' },
          readings: [{ label: '{音読|おんよ}み', value: 'ショウ' }, { label: '{訓読|くんよ}み', value: 'ちい（さい）・こ・お' }],
          words: [{ jp: '{小学校|しょうがっこう}', meaning: { en: 'elementary school' } }, { jp: '{小|ちい}さい', meaning: { en: 'small' } }]
        }
      ],
      practice: [
        { type: 'choice', q: '「山」の{意味|いみ}は？', choices: ['mountain', 'river', 'person', 'mouth'], answer: 'mountain' },
        { type: 'choice', q: '「出口」の{読|よ}み{方|かた}は？', choices: ['でぐち', 'でくち', 'しゅっこう', 'だしぐち'], answer: 'でぐち' },
        { type: 'picture', image: '🌋', imageLabel: 'volcano', q: 'これは{何|なん}ですか。', choices: ['{火山|かざん}', '{富士山|ふじさん}', '{川|かわ}', '{大学|だいがく}'], answer: '{火山|かざん}' }
      ],
      test: [
        { type: 'choice', q: '「大人」の{読|よ}み{方|かた}は？', choices: ['おとな', 'だいじん', 'たいじん', 'おおひと'], answer: 'おとな', explain: '{特別|とくべつ}な{読|よ}み{方|かた}です。' },
        { type: 'choice', q: '「日本人」の{読|よ}み{方|かた}は？', choices: ['にほんじん', 'にほんにん', 'にほんひと', 'にちほんじん'], answer: 'にほんじん' },
        { type: 'choice', q: '「入口」の{意味|いみ}は？', choices: ['entrance', 'exit', 'population', 'mouth'], answer: 'entrance' },
        { type: 'choice', q: '「小学校」の{読|よ}み{方|かた}は？', choices: ['しょうがっこう', 'しょうがくこう', 'こがっこう', 'ちいがっこう'], answer: 'しょうがっこう' },
        { type: 'fill', q: '{日本|にほん}の＿＿は、{約|やく}1{億|おく}2{千万人|せんまんにん}です。', choices: ['人口', '入口', '出口', '大人'], answer: '人口', explain: '{人口|じんこう} = population' }
      ]
    }
  ]
});
