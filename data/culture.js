/**
 * 日本文化図鑑。
 * icon は仮のイラスト（絵文字）。写真に変える場合は image: 'images/culture/xxx.jpg' を追加し、
 * js/screens/culture.js で image があれば <img> を表示するようにする。
 */
IJC.registerData('culture', {
  categories: [
    { id: 'culture', icon: '⛩️', color: '#fbe9e4' },
    { id: 'food', icon: '🍱', color: '#fff3d6' },
    { id: 'school', icon: '🏫', color: '#e6ecf6' },
    { id: 'life', icon: '🏠', color: '#e3f3ea' }
  ],
  items: [
    {
      id: 'shogatsu', category: 'culture', icon: '🎍',
      title: 'お{正月|しょうがつ}',
      description: [
        '1{月|がつ}1{日|にち}は、{新|あたら}しい{年|とし}の{始|はじ}まりです。',
        '{家族|かぞく}で{集|あつ}まって、おせち{料理|りょうり}を{食|た}べます。',
        '{神社|じんじゃ}やお{寺|てら}にお{参|まい}りする{人|ひと}も{多|おお}いです。'
      ],
      en: { en: 'New Year is a big holiday. Families eat osechi food and visit shrines or temples.' },
      expressions: [
        { jp: 'あけましておめでとうございます。', meaning: { en: 'Happy New Year!' } },
        { jp: '{今年|ことし}もよろしくお{願|ねが}いします。', meaning: { en: 'I look forward to this year with you, too.' } },
        { jp: 'お{年玉|としだま}', meaning: { en: 'New Year money gift for children' } }
      ]
    },
    {
      id: 'hanami', category: 'culture', icon: '🌸',
      title: 'お{花見|はなみ}',
      description: [
        '{春|はる}になると、{桜|さくら}の{花|はな}が{咲|さ}きます。',
        '{桜|さくら}の{木|き}の{下|した}で、{食|た}べたり{飲|の}んだりして{楽|たの}しみます。',
        '{多|おお}くの{場所|ばしょ}で、3{月|がつ}から4{月|がつ}ごろに{咲|さ}きます。'
      ],
      en: { en: 'In spring, people enjoy food and drinks under cherry blossom trees.' },
      expressions: [
        { jp: 'お{花見|はなみ}', meaning: { en: 'cherry blossom viewing' } },
        { jp: '{桜|さくら}がきれいですね。', meaning: { en: 'The cherry blossoms are beautiful.' } },
        { jp: '{満開|まんかい}', meaning: { en: 'full bloom' } }
      ]
    },
    {
      id: 'ojigi', category: 'culture', icon: '🙇',
      title: 'お{辞儀|じぎ}',
      description: [
        '{日本|にほん}では、あいさつのときにお{辞儀|じぎ}をします。',
        '{深|ふか}いお{辞儀|じぎ}は、{強|つよ}い{感謝|かんしゃ}やおわびの{気持|きも}ちを{表|あらわ}します。'
      ],
      en: { en: 'People bow when they greet. A deep bow shows strong thanks or apology.' },
      expressions: [
        { jp: 'お{辞儀|じぎ}', meaning: { en: 'bow' } },
        { jp: '{失礼|しつれい}します。', meaning: { en: 'Excuse me. (entering or leaving a room)' } },
        { jp: 'よろしくお{願|ねが}いします。', meaning: { en: 'Nice to meet you. / Thank you in advance.' } }
      ]
    },
    {
      id: 'onigiri', category: 'food', icon: '🍙',
      title: 'おにぎり',
      description: [
        'ごはんを{三角|さんかく}や{丸|まる}の{形|かたち}にしたものです。',
        '{中|なか}に{梅干|うめぼ}しや{鮭|さけ}などを{入|い}れます。',
        'コンビニでも{買|か}えます。'
      ],
      en: { en: 'Rice shaped into a triangle or ball, often with pickled plum or salmon inside.' },
      expressions: [
        { jp: '{梅干|うめぼ}し', meaning: { en: 'pickled plum' } },
        { jp: '{鮭|さけ}', meaning: { en: 'salmon' } },
        { jp: 'これをください。', meaning: { en: 'This one, please.' } }
      ]
    },
    {
      id: 'ramen', category: 'food', icon: '🍜',
      title: 'ラーメン',
      description: [
        'ラーメンは、{日本|にほん}でとても{人気|にんき}のある{料理|りょうり}です。',
        'しょうゆ・みそ・しお・とんこつなど、いろいろな{味|あじ}があります。',
        '{音|おと}を{立|た}てて{食|た}べても{大丈夫|だいじょうぶ}です。'
      ],
      en: { en: 'Ramen is very popular. There are many flavors. Slurping is OK.' },
      expressions: [
        { jp: '{大盛|おおも}り', meaning: { en: 'large serving' } },
        { jp: '{替|か}え{玉|だま}', meaning: { en: 'extra noodles' } },
        { jp: 'おいしいです。', meaning: { en: "It's delicious." } }
      ]
    },
    {
      id: 'hashi', category: 'food', icon: '🥢',
      title: 'お{箸|はし}のマナー',
      description: [
        '{日本|にほん}では、お{箸|はし}を{使|つか}って{食|た}べます。',
        'ごはんにお{箸|はし}を{立|た}てるのは、よくないマナーです。',
        '{食|た}べる{前|まえ}に「いただきます」と{言|い}います。'
      ],
      en: { en: 'People eat with chopsticks. Do not stand chopsticks in rice.' },
      expressions: [
        { jp: 'お{箸|はし}', meaning: { en: 'chopsticks' } },
        { jp: 'いただきます。', meaning: { en: 'Said before eating' } },
        { jp: 'ごちそうさまでした。', meaning: { en: 'Said after eating' } }
      ]
    },
    {
      id: 'souji', category: 'school', icon: '🧹',
      title: '{掃除|そうじ}の{時間|じかん}',
      description: [
        '{日本|にほん}の{学校|がっこう}では、{生徒|せいと}が{自分|じぶん}たちで{教室|きょうしつ}を{掃除|そうじ}します。',
        '{物|もの}や{場所|ばしょ}を{大切|たいせつ}にする{気持|きも}ちを{学|まな}びます。'
      ],
      en: { en: 'Students clean their own classrooms and learn to take care of places.' },
      expressions: [
        { jp: '{掃除|そうじ}', meaning: { en: 'cleaning' } },
        { jp: 'ほうき', meaning: { en: 'broom' } },
        { jp: '{雑巾|ぞうきん}', meaning: { en: 'cleaning cloth' } }
      ]
    },
    {
      id: 'kyushoku', category: 'school', icon: '🍱',
      title: '{給食|きゅうしょく}',
      description: [
        '{多|おお}くの{小学校|しょうがっこう}や{中学校|ちゅうがっこう}では、{昼|ひる}ごはんに{給食|きゅうしょく}を{食|た}べます。',
        '{生徒|せいと}が{当番|とうばん}になって、{料理|りょうり}を{配|くば}ります。'
      ],
      en: { en: 'Many schools serve lunch. Students take turns serving the food.' },
      expressions: [
        { jp: '{給食|きゅうしょく}', meaning: { en: 'school lunch' } },
        { jp: '{当番|とうばん}', meaning: { en: 'person on duty' } },
        { jp: 'おかわり', meaning: { en: 'second helping' } }
      ]
    },
    {
      id: 'bukatsu', category: 'school', icon: '⚽',
      title: '{部活動|ぶかつどう}',
      description: [
        '{授業|じゅぎょう}のあと、スポーツや{音楽|おんがく}などの{活動|かつどう}をします。',
        '「{部活|ぶかつ}」とも{言|い}います。'
      ],
      en: { en: 'After classes, students join clubs like sports or music.' },
      expressions: [
        { jp: '{部活|ぶかつ}', meaning: { en: 'school club activities' } },
        { jp: '{先輩|せんぱい}', meaning: { en: 'senior (older student)' } },
        { jp: '{後輩|こうはい}', meaning: { en: 'junior (younger student)' } }
      ]
    },
    {
      id: 'gomi', category: 'life', icon: '♻️',
      title: 'ゴミの{分別|ぶんべつ}',
      description: [
        'ゴミは、{種類|しゅるい}ごとに{分|わ}けて{出|だ}します。',
        '{出|だ}す{曜日|ようび}や{分|わ}け{方|かた}は、{住|す}んでいる{町|まち}によって{違|ちが}います。'
      ],
      en: { en: 'Trash is sorted by type. Rules and collection days depend on your town.' },
      expressions: [
        { jp: '{燃|も}えるゴミ', meaning: { en: 'burnable trash' } },
        { jp: '{燃|も}えないゴミ', meaning: { en: 'non-burnable trash' } },
        { jp: '{資源|しげん}ゴミ', meaning: { en: 'recyclables' } }
      ]
    },
    {
      id: 'kutsu', category: 'life', icon: '👞',
      title: '{靴|くつ}を{脱|ぬ}ぐ',
      description: [
        '{家|いえ}に{入|はい}るとき、{玄関|げんかん}で{靴|くつ}を{脱|ぬ}ぎます。',
        '{学校|がっこう}では、{上履|うわば}きに{履|は}き{替|か}えます。'
      ],
      en: { en: 'Take off your shoes at the entrance. At school, change into indoor shoes.' },
      expressions: [
        { jp: '{玄関|げんかん}', meaning: { en: 'entrance hall' } },
        { jp: 'お{邪魔|じゃま}します。', meaning: { en: "Excuse me. (entering someone's home)" } },
        { jp: '{上履|うわば}き', meaning: { en: 'indoor shoes' } }
      ]
    },
    {
      id: 'densha', category: 'life', icon: '🚃',
      title: '{電車|でんしゃ}のマナー',
      description: [
        '{電車|でんしゃ}の{中|なか}では、{電話|でんわ}で{話|はな}さないようにします。',
        '{降|お}りる{人|ひと}が{先|さき}です。{乗|の}る{人|ひと}は、あとから{乗|の}ります。'
      ],
      en: { en: "Don't talk on the phone on trains. Let people get off first." },
      expressions: [
        { jp: '{優先席|ゆうせんせき}', meaning: { en: 'priority seat' } },
        { jp: 'すみません、{降|お}ります。', meaning: { en: "Excuse me, I'm getting off." } },
        { jp: '{次|つぎ}は{東京|とうきょう}です。', meaning: { en: 'The next stop is Tokyo.' } }
      ]
    }
  ]
});
