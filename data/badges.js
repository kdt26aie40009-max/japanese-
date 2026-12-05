/**
 * バッジと称号。学習の達成だけを条件にする（投稿数などは使わない）。
 * rule.type: stagesCleared / levelCleared / streak / correctTotal / perfect /
 *            wordsReviewed / cultureRead / talkCompleted
 */
IJC.registerData('badges', [
  { id: 'first-stage', icon: '🎉', name: 'はじめの{一歩|いっぽ}', desc: 'ステージを1つクリア', rule: { type: 'stagesCleared', value: 1 } },
  { id: 'kana', icon: '🔤', name: 'かなマスター', desc: 'レベル1をクリア', rule: { type: 'levelCleared', level: 'L1' } },
  { id: 'numbers', icon: '🔢', name: '{数字|すうじ}マスター', desc: 'レベル2をクリア', rule: { type: 'levelCleared', level: 'L2' } },
  { id: 'kanji', icon: '🈷️', name: '{漢字|かんじ}デビュー', desc: 'レベル3をクリア', rule: { type: 'levelCleared', level: 'L3' } },
  { id: 'stages-5', icon: '🏅', name: '5ステージ', desc: 'ステージを5つクリア', rule: { type: 'stagesCleared', value: 5 } },
  { id: 'perfect', icon: '💯', name: '{満点|まんてん}', desc: 'テストで{満点|まんてん}', rule: { type: 'perfect', value: 1 } },
  { id: 'streak-3', icon: '🔥', name: '3{日|か}{連続|れんぞく}', desc: '3{日|か}{続|つづ}けて{学習|がくしゅう}', rule: { type: 'streak', value: 3 } },
  { id: 'streak-7', icon: '🌟', name: '7{日|か}{連続|れんぞく}', desc: '7{日|か}{続|つづ}けて{学習|がくしゅう}', rule: { type: 'streak', value: 7 } },
  { id: 'correct-50', icon: '✅', name: '50{問|もん}{正解|せいかい}', desc: '{合計|ごうけい}50{問|もん}{正解|せいかい}', rule: { type: 'correctTotal', value: 50 } },
  { id: 'correct-200', icon: '🏆', name: '200{問|もん}{正解|せいかい}', desc: '{合計|ごうけい}200{問|もん}{正解|せいかい}', rule: { type: 'correctTotal', value: 200 } },
  { id: 'words-10', icon: '📒', name: '{単語|たんご}コツコツ', desc: '{単語帳|たんごちょう}で10{回|かい}{復習|ふくしゅう}', rule: { type: 'wordsReviewed', value: 10 } },
  { id: 'culture-5', icon: '⛩️', name: '{文化|ぶんか}たんけん', desc: '{文化|ぶんか}を5つ{読|よ}む', rule: { type: 'cultureRead', value: 5 } },
  { id: 'talk-1', icon: '💬', name: 'はじめての{会話|かいわ}', desc: '{会話練習|かいわれんしゅう}を{終|お}える', rule: { type: 'talkCompleted', value: 1 } },
  { id: 'all-clear', icon: '🎓', name: '{全|ぜん}ステージクリア', desc: 'レベル7までクリア', rule: { type: 'levelCleared', level: 'L7' } }
]);

/** 称号：ポイントで変わる */
IJC.registerData('titles', [
  { min: 0, icon: '🌱', name: 'はじめの{一歩|いっぽ}' },
  { min: 200, icon: '🌿', name: '{見習|みなら}い' },
  { min: 600, icon: '🌳', name: 'がんばり{屋|や}' },
  { min: 1500, icon: '🗾', name: '{日本語|にほんご}の{達人|たつじん}' }
]);
