/**
 * 学習の進み具合：ステージの解放、回答の記録、ポイント、バッジ、連続日数など。
 * バッジとポイントは「学習の達成」だけで増える（投稿数などは使わない）。
 */
(function () {
  'use strict';

  const PASS_RATE = 0.8;          // 確認テストの合格ライン
  const POINT_CORRECT = 10;       // 正解 1 問
  const POINT_STAGE = 50;         // ステージ初クリア
  const HISTORY_MAX = 200;

  const S = () => IJC.Store.state;
  const C = () => IJC.Content;
  const ui = () => IJC.ui;

  const Progress = {
    PASS_RATE,

    stageState(key) {
      return S().stages[key] || { cleared: false, best: 0, attempts: 0, practiced: false };
    },

    isCleared(key) {
      return !!(S().stages[key] && S().stages[key].cleared);
    },

    /** 前のステージをクリアすると次が開く（設定ですべて開くこともできる） */
    isUnlocked(key) {
      if (S().settings.unlockAll) return true;
      const i = C().stageIndex(key);
      if (i <= 0) return i === 0;
      return Progress.isCleared(C().stages[i - 1].stage.key);
    },

    levelStatus(level) {
      const stages = level.stages || [];
      const cleared = stages.filter((s) => Progress.isCleared(s.key)).length;
      return {
        total: stages.length,
        cleared,
        done: stages.length > 0 && cleared === stages.length,
        unlocked: stages.length > 0 && Progress.isUnlocked(stages[0].key)
      };
    },

    /** 次に学ぶステージ（すべて終わったら null） */
    nextStage() {
      return C().stages.find((s) => Progress.isUnlocked(s.stage.key) && !Progress.isCleared(s.stage.key)) || null;
    },

    currentLevel() {
      const n = Progress.nextStage();
      if (n) return n.level;
      const levels = IJC.data.levels;
      return levels[levels.length - 1] || null;
    },

    clearedCount() {
      return C().stages.filter((s) => Progress.isCleared(s.stage.key)).length;
    },

    /** 問題への回答を記録 */
    recordAnswer(q, ok) {
      const st = S();
      if (q && q.id) {
        const qs = st.questions[q.id] || (st.questions[q.id] = { correct: 0, wrong: 0, last: '', ts: 0 });
        if (ok) qs.correct++; else qs.wrong++;
        qs.last = ok ? 'ok' : 'ng';
        qs.ts = Date.now();
      }
      Progress.recordPlain(ok);
    },

    /** 問題 ID のない回答（ミニゲームなど）を記録 */
    recordPlain(ok) {
      const st = S();
      const day = IJC.Store.day(ui().today());
      day.answered++;
      if (ok) {
        day.correct++;
        st.points += POINT_CORRECT;
      }
      IJC.Store.save();
      Progress.checkBadges();
    },

    /** 確認テストの結果を記録 */
    finishStage(levelId, stageId, correct, total) {
      const found = C().stage(levelId, stageId);
      if (!found) return null;
      const key = found.stage.key;
      const st = S();
      const prev = st.stages[key] || { cleared: false, best: 0, attempts: 0, practiced: false };
      const pct = total ? Math.round((correct / total) * 100) : 0;
      const passed = total > 0 && correct / total >= PASS_RATE;
      const newlyCleared = passed && !prev.cleared;

      st.stages[key] = Object.assign({}, prev, {
        cleared: prev.cleared || passed,
        best: Math.max(prev.best || 0, pct),
        attempts: (prev.attempts || 0) + 1
      });
      if (newlyCleared) {
        st.points += POINT_STAGE;
        IJC.Store.day(ui().today()).stages++;
      }
      if (total > 0 && correct === total) st.stats.perfect++;

      Progress.addHistory({
        type: 'stage',
        title: `${ui().plain(found.level.title)}：${ui().plain(found.stage.title)}`,
        correct,
        total
      });

      const i = C().stageIndex(key);
      const next = C().stages[i + 1] || null;
      const nextUnlocked = next && Progress.isUnlocked(next.stage.key) ? next : null;
      const newBadges = Progress.checkBadges();

      return { passed, newlyCleared, pct, next: nextUnlocked, newBadges };
    },

    markPracticed(key) {
      const st = S();
      const prev = st.stages[key] || { cleared: false, best: 0, attempts: 0, practiced: false };
      st.stages[key] = Object.assign({}, prev, { practiced: true });
      IJC.Store.save();
    },

    addHistory(entry) {
      const st = S();
      st.history.unshift(Object.assign({ ts: Date.now(), date: ui().today() }, entry));
      if (st.history.length > HISTORY_MAX) st.history.length = HISTORY_MAX;
      IJC.Store.save();
    },

    addStat(name, value) {
      const st = S().stats;
      if (Array.isArray(st[name])) {
        if (!st[name].includes(value)) st[name].push(value);
      } else {
        st[name] = (st[name] || 0) + (value || 1);
      }
      IJC.Store.save();
      return Progress.checkBadges();
    },

    /** 連続学習日数（今日まだなら昨日から数える） */
    streak() {
      const log = S().log;
      const d = new Date();
      const studied = (date) => {
        const e = log[ui().dateKey(date)];
        return e && e.answered > 0;
      };
      if (!studied(d)) d.setDate(d.getDate() - 1);
      let n = 0;
      while (studied(d)) {
        n++;
        d.setDate(d.getDate() - 1);
      }
      return n;
    },

    totals() {
      let answered = 0;
      let correct = 0;
      Object.values(S().log).forEach((e) => {
        answered += e.answered || 0;
        correct += e.correct || 0;
      });
      return { answered, correct };
    },

    accuracy() {
      const { answered, correct } = Progress.totals();
      return answered ? Math.round((correct / answered) * 100) : 0;
    },

    todayLog() {
      return S().log[ui().today()] || { answered: 0, correct: 0, stages: 0 };
    },

    /** 復習が必要な問題（最後にまちがえた問題） */
    reviewList() {
      return Object.keys(S().questions)
        .filter((id) => S().questions[id].last === 'ng' && C().questions[id])
        .map((id) => C().questions[id]);
    },

    /** 正解した問題（復習に使う） */
    masteredList() {
      return Object.keys(S().questions)
        .filter((id) => S().questions[id].last === 'ok' && C().questions[id])
        .map((id) => C().questions[id]);
    },

    /** 解放済みステージの問題 */
    unlockedQuestions() {
      const out = [];
      C().stages.forEach(({ stage }) => {
        if (!Progress.isUnlocked(stage.key)) return;
        (stage.practice || []).concat(stage.test || []).forEach((q) => out.push(q));
      });
      return out;
    },

    title() {
      const titles = IJC.data.titles.slice().sort((a, b) => b.min - a.min);
      const p = S().points;
      return titles.find((x) => p >= x.min) || titles[titles.length - 1] || null;
    },

    metrics() {
      const st = S();
      return {
        stagesCleared: Progress.clearedCount(),
        streak: Progress.streak(),
        correctTotal: Progress.totals().correct,
        perfect: st.stats.perfect || 0,
        wordsReviewed: st.stats.wordsReviewed || 0,
        cultureRead: (st.stats.cultureRead || []).length,
        talkCompleted: st.stats.talkCompleted || 0
      };
    },

    badgeEarned(badge, m) {
      const r = badge.rule || {};
      if (r.type === 'levelCleared') {
        const level = C().level(r.level);
        return !!level && Progress.levelStatus(level).done;
      }
      return (m[r.type] || 0) >= (r.value || 1);
    },

    /** 新しく条件を満たしたバッジを付与し、通知する */
    checkBadges() {
      const st = S();
      const m = Progress.metrics();
      const earned = [];
      IJC.data.badges.forEach((b) => {
        if (st.badges[b.id]) return;
        if (Progress.badgeEarned(b, m)) {
          st.badges[b.id] = ui().today();
          earned.push(b);
        }
      });
      if (earned.length) {
        IJC.Store.save();
        earned.forEach((b) => ui().toast(`${b.icon} ${IJC.t('badge.got')}：${ui().plain(b.name)}`, 3200));
      }
      return earned;
    }
  };

  IJC.Progress = Progress;
})();
