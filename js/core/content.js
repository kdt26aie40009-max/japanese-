/**
 * 教材データの索引。レベル → ステージ → 問題 を一列に並べ、ID で引けるようにする。
 * 起動時にデータの書き間違いもチェックする（コンソールに警告）。
 */
(function () {
  'use strict';

  const CHOICE_TYPES = ['choice', 'fill', 'reply', 'picture'];

  const Content = {
    stages: [],      // [{ level, stage }]（学習順）
    questions: {},   // { id: question }
    problems: [],    // データの不備

    build() {
      Content.stages = [];
      Content.questions = {};
      Content.problems = [];

      IJC.data.levels.forEach((level) => {
        (level.stages || []).forEach((stage) => {
          stage.key = `${level.id}-${stage.id}`;
          stage.levelId = level.id;
          Content.stages.push({ level, stage });

          ['practice', 'test'].forEach((sec) => {
            (stage[sec] || []).forEach((q, i) => {
              q.id = q.id || `${stage.key}-${sec[0]}${i + 1}`;
              q.levelId = level.id;
              q.stageKey = stage.key;
              if (Content.questions[q.id]) Content.problems.push(`duplicate id ${q.id}`);
              Content.questions[q.id] = q;
              Content.validate(q);
            });
          });
        });
      });

      // JLPT 模擬試験（data/jlpt.js）。まちがえた問題を「復習」で出せるように同じ索引に入れる
      (IJC.data.jlpt || []).forEach((exam) => {
        (exam.sections || []).forEach((sec) => {
          (sec.questions || []).forEach((q, i) => {
            q.id = q.id || `JLPT-${exam.id}-${sec.id[0]}${i + 1}`;
            q.examId = exam.id;
            q.section = sec.id;
            if (Content.questions[q.id]) Content.problems.push(`duplicate id ${q.id}`);
            Content.questions[q.id] = q;
            Content.validate(q);
          });
        });
      });

      Content.problems.forEach((p) => console.warn('[content]', p));
    },

    validate(q) {
      const where = q.id;
      if (q.type === 'order') {
        if (!Array.isArray(q.answer) || q.answer.length < 2) Content.problems.push(`${where}: order needs answer[]`);
        return;
      }
      if (!CHOICE_TYPES.includes(q.type)) {
        Content.problems.push(`${where}: unknown type ${q.type}`);
        return;
      }
      if (!Array.isArray(q.choices) || q.choices.length < 2) Content.problems.push(`${where}: needs choices`);
      else if (!q.choices.includes(q.answer)) Content.problems.push(`${where}: answer not in choices`);
      if (new Set(q.choices || []).size !== (q.choices || []).length) Content.problems.push(`${where}: duplicate choices`);
    },

    level(id) {
      return IJC.data.levels.find((l) => l.id === id) || null;
    },

    stage(levelId, stageId) {
      return Content.stages.find((s) => s.level.id === levelId && s.stage.id === stageId) || null;
    },

    exam(id) {
      return (IJC.data.jlpt || []).find((e) => e.id === id) || null;
    },

    /** 模擬試験の問題を、分野の順に一列にする */
    examQuestions(exam) {
      return (exam.sections || []).flatMap((sec) => sec.questions || []);
    },

    stageByKey(key) {
      return Content.stages.find((s) => s.stage.key === key) || null;
    },

    stageIndex(key) {
      return Content.stages.findIndex((s) => s.stage.key === key);
    },

    /** 正しい答え（表示用の文字列） */
    answerText(q) {
      return Array.isArray(q.answer) ? q.answer.join('') : q.answer;
    }
  };

  IJC.Content = Content;
})();
