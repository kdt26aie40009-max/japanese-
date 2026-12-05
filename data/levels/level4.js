/** レベル4：小学校で習う基礎的な日本語（助詞・主語と述語・短い文章） */
(function () {
  // 読解問題で使う短い文章
  const PASSAGE = 'わたしの{家|いえ}は、{駅|えき}の{近|ちか}くにあります。{毎朝|まいあさ}、{犬|いぬ}と{公園|こうえん}を{歩|ある}きます。{公園|こうえん}には、{大|おお}きい{木|き}があります。';

  IJC.registerLevel({
    id: 'L4',
    order: 4,
    title: '{小学校|しょうがっこう}の{日本語|にほんご}',
    description: '{助詞|じょし}・{主語|しゅご}と{述語|じゅつご}・{短|みじか}い{文章|ぶんしょう}の{読解|どっかい}を{学|まな}びます。',
    topics: [
      '{助詞|じょし}（は・が・を・に・で・の）',
      '{主語|しゅご}と{述語|じゅつご}',
      '{短|みじか}い{文章|ぶんしょう}の{読解|どっかい}'
    ],
    stages: [
      {
        id: 's1',
        title: '{助詞|じょし}',
        subtitle: { en: 'Particles' },
        intro: [
          { text: '{助詞|じょし}は、{言葉|ことば}と{言葉|ことば}をつなぐ{小|ちい}さな{言葉|ことば}です。', en: 'Particles are small words that link words together.' },
          { text: '{助詞|じょし}の「は」は「わ」、「を」は「お」と{読|よ}みます。', en: 'As particles, は is read "wa" and を is read "o".' }
        ],
        items: [
          { jp: 'は', reading: 'wa', meaning: { en: 'topic marker' }, sentence: 'わたしは{学生|がくせい}です。', note: '{話|はなし}のテーマを{表|あらわ}します。' },
          { jp: 'が', reading: 'ga', meaning: { en: 'subject marker' }, sentence: '{犬|いぬ}が{好|す}きです。', note: '「{好|す}き」「あります」などの{前|まえ}でよく{使|つか}います。' },
          { jp: 'を', reading: 'o', meaning: { en: 'object marker' }, sentence: '{水|みず}を{飲|の}みます。' },
          { jp: 'に', reading: 'ni', meaning: { en: 'to / at (place, time)' }, sentence: '{七時|しちじ}に{学校|がっこう}に{行|い}きます。' },
          { jp: 'で', reading: 'de', meaning: { en: 'at (place of action) / by (means)' }, sentence: '{公園|こうえん}で{遊|あそ}びます。バスで{行|い}きます。' },
          { jp: 'の', reading: 'no', meaning: { en: "of / 's (possession)" }, sentence: 'これは、わたしの{本|ほん}です。' }
        ],
        practice: [
          { type: 'fill', q: 'わたし＿＿{学生|がくせい}です。', choices: ['は', 'を', 'で', 'に'], answer: 'は' },
          { type: 'fill', q: '{水|みず}＿＿{飲|の}みます。', choices: ['を', 'は', 'に', 'で'], answer: 'を' },
          { type: 'fill', q: '{公園|こうえん}＿＿{遊|あそ}びます。', choices: ['で', 'を', 'が', 'の'], answer: 'で', explain: '{何|なに}かをする{場所|ばしょ}には「で」を{使|つか}います。' }
        ],
        test: [
          { type: 'fill', q: '{学校|がっこう}＿＿{行|い}きます。', choices: ['に', 'を', 'で', 'の'], answer: 'に' },
          { type: 'fill', q: 'これは、わたし＿＿{本|ほん}です。', choices: ['の', 'を', 'で', 'に'], answer: 'の' },
          { type: 'fill', q: 'バス＿＿{駅|えき}まで{行|い}きます。', choices: ['で', 'を', 'は', 'の'], answer: 'で', explain: '{乗|の}り{物|もの}などの{方法|ほうほう}には「で」を{使|つか}います。' },
          { type: 'choice', q: '{助詞|じょし}の「を」の{読|よ}み{方|かた}は？', choices: ['o', 'wa', 'ha', 'no'], answer: 'o' },
          {
            type: 'order', q: 'ならべて{文|ぶん}を{作|つく}りましょう。',
            answer: ['わたし', 'は', '{水|みず}', 'を', '{飲|の}みます'],
            alternatives: [['{水|みず}', 'を', 'わたし', 'は', '{飲|の}みます']]
          }
        ]
      },
      {
        id: 's2',
        title: '{主語|しゅご}と{述語|じゅつご}・{短|みじか}い{文章|ぶんしょう}',
        subtitle: { en: 'Subject, predicate, and a short reading' },
        intro: [
          { text: '「だれが」「{何|なに}が」を{主語|しゅご}と{言|い}います。', en: 'The "who / what" part is the subject.' },
          { text: '「どうする」「どんなだ」「{何|なん}だ」を{述語|じゅつご}と{言|い}います。', en: 'The "does what / is like what / is what" part is the predicate.' },
          { text: '{日本語|にほんご}では、{述語|じゅつご}は{文|ぶん}の{最後|さいご}に{来|き}ます。', en: 'In Japanese, the predicate comes at the end of the sentence.' }
        ],
        items: [
          { jp: '{鳥|とり}が{飛|と}ぶ。', meaning: { en: 'A bird flies.' }, note: '{主語|しゅご}：{鳥|とり}が ／ {述語|じゅつご}：{飛|と}ぶ（どうする）' },
          { jp: '{花|はな}がきれいだ。', meaning: { en: 'The flower is pretty.' }, note: '{主語|しゅご}：{花|はな}が ／ {述語|じゅつご}：きれいだ（どんなだ）' },
          { jp: '{兄|あに}は{医者|いしゃ}だ。', meaning: { en: 'My older brother is a doctor.' }, note: '{主語|しゅご}：{兄|あに}は ／ {述語|じゅつご}：{医者|いしゃ}だ（{何|なん}だ）' },
          { jp: PASSAGE, meaning: { en: 'My house is near the station. Every morning I walk in the park with my dog. There is a big tree in the park.' }, note: '{読|よ}んでから、テストに{答|こた}えましょう。' }
        ],
        practice: [
          { type: 'choice', q: '「{鳥|とり}が{飛|と}ぶ。」の{主語|しゅご}は？', choices: ['{鳥|とり}が', '{飛|と}ぶ'], answer: '{鳥|とり}が' },
          { type: 'choice', q: '「{花|はな}がきれいだ。」の{述語|じゅつご}は？', choices: ['きれいだ', '{花|はな}が'], answer: 'きれいだ' },
          {
            type: 'choice', passage: PASSAGE, q: '{毎朝|まいあさ}、{何|なに}をしますか。',
            choices: ['{犬|いぬ}と{公園|こうえん}を{歩|ある}きます。', '{駅|えき}に{行|い}きます。', '{木|き}を{見|み}ます。', '{学校|がっこう}で{勉強|べんきょう}します。'],
            answer: '{犬|いぬ}と{公園|こうえん}を{歩|ある}きます。'
          }
        ],
        test: [
          { type: 'choice', q: '「{兄|あに}は{医者|いしゃ}だ。」の{主語|しゅご}は？', choices: ['{兄|あに}は', '{医者|いしゃ}だ'], answer: '{兄|あに}は' },
          { type: 'choice', q: '「{弟|おとうと}が{走|はし}る。」の{述語|じゅつご}は？', choices: ['{走|はし}る', '{弟|おとうと}が'], answer: '{走|はし}る' },
          {
            type: 'choice', passage: PASSAGE, q: '{家|いえ}はどこにありますか。',
            choices: ['{駅|えき}の{近|ちか}く', '{公園|こうえん}の{中|なか}', '{学校|がっこう}の{前|まえ}', '{木|き}の{下|した}'],
            answer: '{駅|えき}の{近|ちか}く'
          },
          {
            type: 'choice', passage: PASSAGE, q: '{公園|こうえん}には{何|なに}がありますか。',
            choices: ['{大|おお}きい{木|き}', '{大|おお}きい{家|いえ}', '{駅|えき}', '{学校|がっこう}'],
            answer: '{大|おお}きい{木|き}'
          },
          {
            type: 'choice', q: '{日本語|にほんご}の{文|ぶん}で、{述語|じゅつご}はふつうどこに{来|き}ますか。',
            choices: ['{文|ぶん}の{最後|さいご}', '{文|ぶん}の{最初|さいしょ}', '{主語|しゅご}の{前|まえ}', 'どこでもよい'],
            answer: '{文|ぶん}の{最後|さいご}'
          }
        ]
      }
    ]
  });
})();
