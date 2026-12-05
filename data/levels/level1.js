/**
 * レベル1：ひらがな・カタカナ
 *
 * 書き方メモ（全レベル共通）
 * - ふりがな：{漢字|かんじ}
 * - 意味：meaning: { en: '...' }（ほかの言語は vi: '...' のように追加できる）
 * - 問題の形式は js/features/quiz-engine.js の先頭を参照
 * - 問題の id は省略すると自動でつく（例：L1-s1-p1）。順番を入れかえると復習記録とずれるので、
 *   公開後に問題を並べかえる場合は id: 'L1-s1-p1' のように固定すること
 */
IJC.registerLevel({
  id: 'L1',
  order: 1,
  title: 'ひらがな・カタカナ',
  description: '{日本語|にほんご}の{文字|もじ}から{始|はじ}めます。',
  topics: [
    'ひらがなの{読|よ}み{方|かた}',
    'カタカナの{読|よ}み{方|かた}',
    '{濁音|だくおん}・{半濁音|はんだくおん}・{拗音|ようおん}',
    '{基本|きほん}の{単語|たんご}'
  ],
  stages: [
    {
      id: 's1',
      title: 'ひらがな（あ〜こ）',
      subtitle: { en: 'Hiragana: a – ko' },
      intro: [
        { text: 'ひらがなは、{日本語|にほんご}の{基本|きほん}の{文字|もじ}です。', en: 'Hiragana is the basic Japanese script.' },
        { text: '{一|ひと}つの{文字|もじ}が、{一|ひと}つの{音|おと}です。', en: 'Each character is one sound.' },
        { text: 'まず「あいうえお」と「かきくけこ」を{覚|おぼ}えましょう。', en: 'First, learn a-i-u-e-o and ka-ki-ku-ke-ko.' }
      ],
      items: [
        { jp: 'あ', reading: 'a', meaning: { en: 'the sound "a"' }, words: [{ jp: 'あさ', reading: 'asa', meaning: { en: 'morning' } }] },
        { jp: 'い', reading: 'i', meaning: { en: 'the sound "i"' }, words: [{ jp: 'いぬ', reading: 'inu', meaning: { en: 'dog' } }] },
        { jp: 'う', reading: 'u', meaning: { en: 'the sound "u"' }, words: [{ jp: 'うみ', reading: 'umi', meaning: { en: 'sea' } }] },
        { jp: 'え', reading: 'e', meaning: { en: 'the sound "e"' }, words: [{ jp: 'えき', reading: 'eki', meaning: { en: 'station' } }] },
        { jp: 'お', reading: 'o', meaning: { en: 'the sound "o"' }, words: [{ jp: 'おかし', reading: 'okashi', meaning: { en: 'sweets' } }] },
        { jp: 'か', reading: 'ka', meaning: { en: 'the sound "ka"' }, words: [{ jp: 'かさ', reading: 'kasa', meaning: { en: 'umbrella' } }] },
        { jp: 'き', reading: 'ki', meaning: { en: 'the sound "ki"' }, words: [{ jp: 'き', reading: 'ki', meaning: { en: 'tree' } }] },
        { jp: 'く', reading: 'ku', meaning: { en: 'the sound "ku"' }, words: [{ jp: 'くつ', reading: 'kutsu', meaning: { en: 'shoes' } }] },
        { jp: 'け', reading: 'ke', meaning: { en: 'the sound "ke"' }, words: [{ jp: 'いけ', reading: 'ike', meaning: { en: 'pond' } }] },
        { jp: 'こ', reading: 'ko', meaning: { en: 'the sound "ko"' }, words: [{ jp: 'こえ', reading: 'koe', meaning: { en: 'voice' } }] }
      ],
      practice: [
        { type: 'choice', q: '「あ」の{読|よ}み{方|かた}は？', speak: 'あ', choices: ['a', 'i', 'u', 'o'], answer: 'a' },
        { type: 'choice', q: '「ki」はどれ？', choices: ['き', 'さ', 'け', 'こ'], answer: 'き' },
        { type: 'picture', image: '☂️', imageLabel: 'umbrella', q: 'これは{何|なん}ですか。', choices: ['かさ', 'くつ', 'いけ', 'こえ'], answer: 'かさ' }
      ],
      test: [
        { type: 'choice', q: '「う」の{読|よ}み{方|かた}は？', speak: 'う', choices: ['u', 'o', 'a', 'e'], answer: 'u' },
        { type: 'choice', q: '「ko」はどれ？', choices: ['こ', 'く', 'け', 'か'], answer: 'こ' },
        { type: 'choice', q: '「え」の{読|よ}み{方|かた}は？', speak: 'え', choices: ['e', 'i', 'o', 'u'], answer: 'e' },
        { type: 'picture', image: '👟', imageLabel: 'shoes', q: 'これは{何|なん}ですか。', choices: ['くつ', 'かさ', 'いけ', 'えき'], answer: 'くつ' },
        { type: 'picture', image: '🐕', imageLabel: 'dog', q: 'これは{何|なん}ですか。', choices: ['いぬ', 'うみ', 'あさ', 'おかし'], answer: 'いぬ' }
      ]
    },
    {
      id: 's2',
      title: 'カタカナ',
      subtitle: { en: 'Katakana' },
      intro: [
        { text: 'カタカナは、{外国|がいこく}から{来|き}た{言葉|ことば}によく{使|つか}います。', en: 'Katakana is mostly used for words from other languages.' },
        { text: '{音|おと}はひらがなと{同|おな}じです。', en: 'The sounds are the same as hiragana.' },
        { text: '「ー」は{音|おと}を{長|なが}くするしるしです。', en: '"ー" makes a sound long.' }
      ],
      items: [
        { jp: 'ア', reading: 'a', meaning: { en: 'the sound "a"' }, words: [{ jp: 'アイス', reading: 'aisu', meaning: { en: 'ice cream' } }] },
        { jp: 'イ', reading: 'i', meaning: { en: 'the sound "i"' }, words: [{ jp: 'イタリア', reading: 'itaria', meaning: { en: 'Italy' } }] },
        { jp: 'エ', reading: 'e', meaning: { en: 'the sound "e"' }, words: [{ jp: 'エアコン', reading: 'eakon', meaning: { en: 'air conditioner' } }] },
        { jp: 'オ', reading: 'o', meaning: { en: 'the sound "o"' }, words: [{ jp: 'オレンジ', reading: 'orenji', meaning: { en: 'orange' } }] },
        { jp: 'カ', reading: 'ka', meaning: { en: 'the sound "ka"' }, words: [{ jp: 'カメラ', reading: 'kamera', meaning: { en: 'camera' } }] },
        { jp: 'キ', reading: 'ki', meaning: { en: 'the sound "ki"' }, words: [{ jp: 'キッチン', reading: 'kicchin', meaning: { en: 'kitchen' } }] },
        { jp: 'ク', reading: 'ku', meaning: { en: 'the sound "ku"' }, words: [{ jp: 'クラス', reading: 'kurasu', meaning: { en: 'class' } }] },
        { jp: 'ケ', reading: 'ke', meaning: { en: 'the sound "ke"' }, words: [{ jp: 'ケーキ', reading: 'kēki', meaning: { en: 'cake' } }] },
        { jp: 'コ', reading: 'ko', meaning: { en: 'the sound "ko"' }, words: [{ jp: 'コーヒー', reading: 'kōhī', meaning: { en: 'coffee' } }] },
        { jp: 'ー', reading: '(long sound)', speak: 'コーヒー', meaning: { en: 'makes the vowel before it long' }, note: 'コーヒー ＝ コ・オ・ヒ・イ' }
      ],
      practice: [
        { type: 'choice', q: '「ア」の{読|よ}み{方|かた}は？', speak: 'あ', choices: ['a', 'o', 'u', 'e'], answer: 'a' },
        { type: 'choice', q: 'ひらがなの「か」は、カタカナでどれ？', choices: ['カ', 'ケ', 'コ', 'ク'], answer: 'カ' },
        { type: 'picture', image: '🍰', imageLabel: 'cake', q: 'これは{何|なん}ですか。', choices: ['ケーキ', 'カメラ', 'コーヒー', 'オレンジ'], answer: 'ケーキ' }
      ],
      test: [
        { type: 'choice', q: '「キ」の{読|よ}み{方|かた}は？', speak: 'き', choices: ['ki', 'ka', 'ke', 'ko'], answer: 'ki' },
        { type: 'picture', image: '☕', imageLabel: 'coffee', q: 'これは{何|なん}ですか。', choices: ['コーヒー', 'ケーキ', 'アイス', 'クラス'], answer: 'コーヒー' },
        { type: 'picture', image: '📷', imageLabel: 'camera', q: 'これは{何|なん}ですか。', choices: ['カメラ', 'キッチン', 'エアコン', 'オレンジ'], answer: 'カメラ' },
        { type: 'choice', q: 'ひらがなの「お」は、カタカナでどれ？', choices: ['オ', 'ア', 'エ', 'ウ'], answer: 'オ' },
        {
          type: 'choice', q: '「コーヒー」の「ー」は{何|なん}ですか。',
          choices: ['{音|おと}を{長|なが}くする', '{音|おと}を{止|と}める', '「い」の{音|おと}', '「ん」の{音|おと}'],
          answer: '{音|おと}を{長|なが}くする'
        }
      ]
    },
    {
      id: 's3',
      title: '{濁音|だくおん}・{半濁音|はんだくおん}・{拗音|ようおん}',
      subtitle: { en: 'Voiced sounds, p-sounds, and combined sounds' },
      intro: [
        { text: '「゛」をつけると、{音|おと}が{変|か}わります。（か → が）', en: '"゛" changes the sound: ka → ga.' },
        { text: '「゜」をつけると、は → ぱ になります。', en: 'With "゜", ha becomes pa.' },
        { text: '{小|ちい}さい「ゃ・ゅ・ょ」で、きゃ・しゅ・ちょ などの{音|おと}になります。', en: 'Small ya / yu / yo make sounds like kya, shu, cho.' },
        { text: '{小|ちい}さい「っ」は、{少|すこ}し{止|と}まる{音|おと}です。', en: 'Small "っ" is a short pause.' }
      ],
      items: [
        { jp: 'が', reading: 'ga', meaning: { en: 'か + ゛' }, words: [{ jp: '{学校|がっこう}', reading: 'gakkō', meaning: { en: 'school' } }] },
        { jp: 'ざ', reading: 'za', meaning: { en: 'さ + ゛' }, words: [{ jp: '{雑誌|ざっし}', reading: 'zasshi', meaning: { en: 'magazine' } }] },
        { jp: 'だ', reading: 'da', meaning: { en: 'た + ゛' }, words: [{ jp: '{大学|だいがく}', reading: 'daigaku', meaning: { en: 'university' } }] },
        { jp: 'ば', reading: 'ba', meaning: { en: 'は + ゛' }, words: [{ jp: 'かばん', reading: 'kaban', meaning: { en: 'bag' } }] },
        { jp: 'ぱ ぴ ぷ ぺ ぽ', reading: 'pa pi pu pe po', meaning: { en: 'は行 + ゜' }, words: [{ jp: 'えんぴつ', reading: 'enpitsu', meaning: { en: 'pencil' } }, { jp: 'さんぽ', reading: 'sanpo', meaning: { en: 'walk' } }] },
        { jp: 'きゃ', reading: 'kya', meaning: { en: 'き + small ゃ' }, words: [{ jp: 'おきゃくさん', reading: 'okyakusan', meaning: { en: 'customer; guest' } }] },
        { jp: 'しゅ', reading: 'shu', meaning: { en: 'し + small ゅ' }, words: [{ jp: '{宿題|しゅくだい}', reading: 'shukudai', meaning: { en: 'homework' } }] },
        { jp: 'ちょ', reading: 'cho', meaning: { en: 'ち + small ょ' }, words: [{ jp: 'ちょっと', reading: 'chotto', meaning: { en: 'a little' } }] },
        { jp: 'っ', reading: '(short pause)', speak: 'きって', meaning: { en: 'small tsu: doubles the next consonant' }, words: [{ jp: '{切手|きって}', reading: 'kitte', meaning: { en: 'stamp' } }], note: 'きて（{来|き}て）と きって（{切手|きって}）は{違|ちが}う{言葉|ことば}です。' }
      ],
      practice: [
        { type: 'choice', q: '「か」に「゛」をつけると？', choices: ['が', 'ぱ', 'ざ', 'だ'], answer: 'が' },
        { type: 'choice', q: '「しゅ」の{読|よ}み{方|かた}は？', speak: 'しゅ', choices: ['shu', 'shi', 'su', 'sho'], answer: 'shu' },
        { type: 'picture', image: '✏️', imageLabel: 'pencil', q: 'これは{何|なん}ですか。', choices: ['えんぴつ', 'かばん', 'きって', 'ざっし'], answer: 'えんぴつ' }
      ],
      test: [
        { type: 'choice', q: '「は」に「゜」をつけると？', choices: ['ぱ', 'ば', 'わ', 'ほ'], answer: 'ぱ' },
        { type: 'choice', q: '「きって」の{読|よ}み{方|かた}は？', speak: 'きって', choices: ['kitte', 'kite', 'kitsute', 'kiite'], answer: 'kitte' },
        { type: 'picture', image: '👜', imageLabel: 'bag', q: 'これは{何|なん}ですか。', choices: ['かばん', 'ざっし', 'しゅくだい', 'さんぽ'], answer: 'かばん' },
        { type: 'choice', q: '「ちょっと」の{意味|いみ}は？', speak: 'ちょっと', choices: ['a little', 'very', 'again', 'tomorrow'], answer: 'a little' },
        { type: 'order', q: 'ならべて「がっこう」にしましょう。', answer: ['が', 'っ', 'こ', 'う'], explain: '{学校|がっこう} = school' }
      ]
    }
  ]
});
