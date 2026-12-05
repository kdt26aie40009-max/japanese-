/** かな表（タイムアタックで使用）：[文字, ローマ字] */
(function () {
  const romaji = 'a i u e o ka ki ku ke ko sa shi su se so ta chi tsu te to na ni nu ne no ha hi fu he ho ma mi mu me mo ya yu yo ra ri ru re ro wa wo n'.split(' ');
  const hira = 'あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわをん'.split('');
  const kata = 'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン'.split('');

  IJC.registerData('kana', {
    hiragana: hira.map((k, i) => [k, romaji[i]]),
    katakana: kata.map((k, i) => [k, romaji[i]])
  });
})();
