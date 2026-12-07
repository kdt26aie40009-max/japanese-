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

    /**
     * 前のステージをクリアすると次が開く（設定ですべて開くこともできる）。
     * IJC.devUnlock は開発者向けの一時的な全解放（Ctrl キー 3 回。保存しない）
     */
    isUnlocked(key) {
      if (S().settings.unlockAll || IJC.devUnlock) return true;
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
      Progress.afterActivity();
    },

    /** タイムアタックの記録 */
    recordGame(score) {
      const st = S();
      st.stats.gameBest = Math.max(st.stats.gameBest || 0, score);
      const d = IJC.Store.day(ui().today());
      d.game = Math.max(d.game || 0, score);
      IJC.Store.save();
      return Progress.afterActivity();
    },

    /** 学習のあとにまとめて確認する：毎日の目標・今日のチャレンジ・学習計画・称号 */
    afterActivity() {
      Progress.checkDailyGoal();
      Progress.checkChallenge();
      IJC.Plans.evaluate();
      const earned = Progress.checkBadges();
      if (earned.length) IJC.Plans.evaluate();   // 称号が目標の計画
      return earned;
    },

    /** 毎日の目標を達成したら 1〜3 コイン（1 日 1 回） */
    checkDailyGoal() {
      const st = S();
      const d = IJC.Store.day(ui().today());
      const goal = st.settings.dailyGoal;
      if (d.goalDone || d.answered < goal) return;
      d.goalDone = true;
      st.stats.dailyGoals = (st.stats.dailyGoals || 0) + 1;
      IJC.Store.save();
      const coins = IJC.Coins.RULES.dailyGoal[goal] || 1;
      IJC.Coins.add(coins, { type: 'dailyGoal' });
    },

    /** 今日のチャレンジ（日付で決まる） */
    todayChallenge() {
      const list = IJC.data.challenges || [];
      if (!list.length) return null;
      const key = ui().today();
      let h = 0;
      for (const c of key) h = (h * 31 + c.charCodeAt(0)) >>> 0;
      const def = list[h % list.length];
      const d = S().log[key] || {};
      return { def, now: Math.min(d[def.metric] || 0, def.value), done: d.challenge === def.id };
    },

    checkChallenge() {
      const c = Progress.todayChallenge();
      if (!c || c.done) return;
      const d = IJC.Store.day(ui().today());
      if ((d[c.def.metric] || 0) < c.def.value) return;
      d.challenge = c.def.id;
      S().stats.challenges = (S().stats.challenges || 0) + 1;
      IJC.Store.save();
      IJC.Coins.add(c.def.reward, { type: 'challenge' });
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
      if (total > 0 && correct === total) {
        st.stats.perfect++;
        IJC.Store.day(ui().today()).perfect = (IJC.Store.day(ui().today()).perfect || 0) + 1;
      }

      Progress.addHistory({
        type: 'stage',
        title: `${ui().plain(found.level.title)}：${ui().plain(found.stage.title)}`,
        correct,
        total
      });

      const i = C().stageIndex(key);
      const next = C().stages[i + 1] || null;
      const nextUnlocked = next && Progress.isUnlocked(next.stage.key) ? next : null;
      const newBadges = Progress.afterActivity();

      return { passed, newlyCleared, pct, next: nextUnlocked, newBadges };
    },

    /**
     * JLPT 模擬試験の結果を記録する。
     * answers: { questionId: 選んだ答え }（未回答は入れない → まちがい扱い）
     * 合格の目安：全体で EXAM_PASS 以上、かつどの分野も EXAM_SECTION_MIN 以上
     */
    finishExam(exam, answers) {
      const sections = exam.sections.map((sec) => {
        const correct = sec.questions.filter((q) => answers[q.id] === q.answer).length;
        return { id: sec.id, correct, total: sec.questions.length };
      });
      const all = C().examQuestions(exam);
      const correct = sections.reduce((n, s) => n + s.correct, 0);
      const total = all.length;
      const pct = total ? Math.round((correct / total) * 100) : 0;
      const passed = total > 0 && correct / total >= Progress.EXAM_PASS &&
        sections.every((s) => s.correct / s.total >= Progress.EXAM_SECTION_MIN);

      // 回答の記録（recordAnswer と同じ。称号の確認は最後に 1 回だけ）
      const st = S();
      const day = IJC.Store.day(ui().today());
      all.forEach((q) => {
        const ok = answers[q.id] === q.answer;
        const qs = st.questions[q.id] || (st.questions[q.id] = { correct: 0, wrong: 0, last: '', ts: 0 });
        if (ok) qs.correct++; else qs.wrong++;
        qs.last = ok ? 'ok' : 'ng';
        qs.ts = Date.now();
        day.answered++;
        if (ok) {
          day.correct++;
          st.points += POINT_CORRECT;
        }
      });

      const prev = st.jlpt[exam.id] || { best: 0, passed: false, attempts: 0 };
      const newlyPassed = passed && !prev.passed;
      st.jlpt[exam.id] = {
        best: Math.max(prev.best || 0, pct),
        passed: prev.passed || passed,
        attempts: (prev.attempts || 0) + 1,
        last: { date: ui().today(), correct, total }
      };
      Progress.addHistory({ type: 'jlpt', title: IJC.t('jlpt.historyTitle', { id: exam.id }), correct, total });
      const newBadges = Progress.afterActivity();
      return { sections, correct, total, pct, passed, newlyPassed, newBadges };
    },

    EXAM_PASS: 0.6,
    EXAM_SECTION_MIN: 1 / 3,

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
      // 今日のチャレンジ用に、その日の回数も数える
      const dayName = { talkCompleted: 'talk', wordsReviewed: 'words' }[name];
      if (dayName) {
        const d = IJC.Store.day(ui().today());
        d[dayName] = (d[dayName] || 0) + (value || 1);
      }
      IJC.Store.save();
      return Progress.afterActivity();
    },

    /** 復習で正解した数（今日のチャレンジ用） */
    recordReview(ok) {
      if (!ok) return;
      const d = IJC.Store.day(ui().today());
      d.review = (d.review || 0) + 1;
      IJC.Store.save();
      Progress.checkChallenge();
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

    /** ランク（ポイントで決まる） */
    title() {
      const titles = IJC.data.titles.slice().sort((a, b) => b.min - a.min);
      const p = S().points;
      return titles.find((x) => p >= x.min) || titles[titles.length - 1] || null;
    },

    metrics() {
      const st = S();
      const totals = Progress.totals();
      return {
        stagesCleared: Progress.clearedCount(),
        streak: Progress.streak(),
        studyDays: Object.values(st.log).filter((e) => e.answered > 0).length,
        answeredTotal: totals.answered,
        correctTotal: totals.correct,
        accuracy: totals.answered ? (totals.correct / totals.answered) * 100 : 0,
        perfect: st.stats.perfect || 0,
        wordsAdded: st.words.length,
        wordsReviewed: st.stats.wordsReviewed || 0,
        cultureRead: (st.stats.cultureRead || []).length,
        talkCompleted: st.stats.talkCompleted || 0,
        gameBest: st.stats.gameBest || 0,
        dailyGoals: st.stats.dailyGoals || 0,
        plansCompleted: st.stats.plansCompleted || 0,
        challenges: st.stats.challenges || 0,
        mockPassed: Object.values(st.jlpt || {}).filter((r) => r && r.passed).length
      };
    },

    badgeEarned(badge, m) {
      const r = badge.rule || {};
      if (r.type === 'levelCleared') {
        const level = C().level(r.level);
        return !!level && Progress.levelStatus(level).done;
      }
      if (r.type === 'accuracy') return m.answeredTotal >= r.min && m.accuracy >= r.value;
      return (m[r.type] || 0) >= (r.value || 1);
    },

    /** 新しく条件を満たした称号を付与し、通知する（1 個 = 10 コイン） */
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
        const per = IJC.Coins.RULES.badge;
        st.coins.earned += per * earned.length;
        earned.forEach((b) => IJC.Coins.log(per, 'earned', { type: 'badge', id: b.id }));
        IJC.Store.save();
        if (earned.length <= 3) {
          earned.forEach((b) => ui().toast(`${b.icon} ${IJC.t('badge.got')}：${IJC.Badges.name(b)}（🪙+${per}）`, 3200));
        } else {
          ui().toast(`🏅 ${IJC.t('badge.gotMany', { n: earned.length })}（🪙+${per * earned.length}）`, 3600);
        }
      }
      return earned;
    }
  };

  IJC.Progress = Progress;
})();
