/**
 * 学習計画。ユーザーが期間と目標を決め、コインを使って（使わなくても）挑戦する。
 *
 * コインの安全ルール
 * - 計画に使えるのは「学習で獲得したコイン」だけ（購入したコインは使えない）
 * - 使えるコインには上限がある（Coins.RULES.betMax）
 * - 達成できなくても全額は没収しない：使ったコインの半分が戻る（Coins.RULES.failReturn）
 * - 報酬と損失は、計画を作る前に画面で確認できる（preview）
 * - コインを使わない計画は、達成すると 5〜10 コインをランダムにもらえる
 *
 * 報酬の計算（バランス調整はここだけで行う）
 *   基本 = 使うコイン × 目標問題数 × 0.005
 *   難しさ = 1日あたりの問題数で 0.6〜1.5 倍、目標ステージ・目標称号があればそれぞれ +0.2
 *   上限 = 使うコインと同じ枚数（最大 2 倍になる）かつ Coins.RULES.planRewardMax
 */
(function () {
  'use strict';

  const RATE = 0.005;
  const MAX_ACTIVE = 5;
  const MAX_DAYS = 90;
  const S = () => IJC.Store.state;
  const t = (k, v) => IJC.t(k, v);

  function addDays(key, n) {
    const [y, m, d] = key.split('-').map(Number);
    return IJC.ui.dateKey(new Date(y, m - 1, d + n));
  }

  const Plans = {
    RATE,
    MAX_ACTIVE,
    MAX_DAYS,
    addDays,

    list() {
      return S().plans;
    },

    active() {
      return S().plans.filter((p) => p.status === 'active');
    },

    /** 難しさの倍率 */
    difficulty(input) {
      const days = Math.max(1, input.days || 1);
      const perDay = (input.questions || 0) / days;
      let f = perDay >= 30 ? 1.5 : perDay >= 15 ? 1.2 : perDay >= 5 ? 1.0 : 0.6;
      if (input.stage) f += 0.2;
      if (input.badge) f += 0.2;
      return Math.round(f * 10) / 10;
    },

    /** 報酬（コインを使わないときは { min, max }） */
    reward(input) {
      const bet = Math.floor(input.bet || 0);
      const R = IJC.Coins.RULES;
      if (bet <= 0) return { min: R.planZeroMin, max: R.planZeroMax, random: true };
      const base = bet * (input.questions || 0) * RATE;
      const cap = Math.min(bet, R.planRewardMax);
      const value = Math.max(1, Math.min(cap, Math.round(base * Plans.difficulty(input))));
      return { value, cap, random: false };
    },

    /** 達成できなかったときに戻るコイン */
    refund(bet) {
      return Math.ceil((bet || 0) * IJC.Coins.RULES.failReturn);
    },

    /** 使えるコインの上限 */
    maxBet() {
      return Math.min(IJC.Coins.RULES.betMax, IJC.Coins.earned());
    },

    /** 入力のチェック。問題があれば i18n のキーを返す */
    validate(input) {
      if (Plans.active().length >= MAX_ACTIVE) return { key: 'plans.err.max', vars: { n: MAX_ACTIVE } };
      if (!(input.days >= 1 && input.days <= MAX_DAYS)) return { key: 'plans.err.days', vars: { n: MAX_DAYS } };
      if (!(input.questions > 0) && !input.stage && !input.badge) return { key: 'plans.err.target' };
      if (input.questions > input.days * 200) return { key: 'plans.err.tooMany', vars: { n: input.days * 200 } };
      if (input.stage && IJC.Progress.isCleared(input.stage)) return { key: 'plans.err.stageDone' };
      if (input.badge && S().badges[input.badge]) return { key: 'plans.err.badgeDone' };
      if (input.bet < 0 || input.bet > Plans.maxBet()) return { key: 'plans.err.bet', vars: { n: Plans.maxBet() } };
      if (input.bet > 0 && !(input.questions >= 10)) return { key: 'plans.err.betNeedsQuestions' };
      const end = addDays(IJC.ui.today(), input.days - 1);
      if (input.rewardDate && input.rewardDate < end) return { key: 'plans.err.rewardDate' };
      return null;
    },

    /** 計画を作る前の確認用 */
    preview(input) {
      const end = addDays(IJC.ui.today(), Math.max(1, input.days) - 1);
      const reward = Plans.reward(input);
      const refund = Plans.refund(input.bet);
      return {
        start: IJC.ui.today(),
        end,
        rewardDate: input.rewardDate || end,
        bet: input.bet || 0,
        reward,
        refund,
        successDelta: reward.random ? null : reward.value,       // 達成：使ったコイン＋報酬が戻る → 増減は +報酬
        failDelta: -((input.bet || 0) - refund),                 // 未達成：半分戻る
        difficulty: Plans.difficulty(input)
      };
    },

    create(input) {
      const err = Plans.validate(input);
      if (err) return { ok: false, error: err };
      const pv = Plans.preview(input);
      if (input.bet > 0 && !IJC.Coins.spend(input.bet, { type: 'planBet' }, true)) {
        return { ok: false, error: { key: 'plans.err.bet', vars: { n: Plans.maxBet() } } };
      }
      const plan = {
        id: 'p' + Date.now().toString(36),
        created: Date.now(),
        start: pv.start,
        end: pv.end,
        days: input.days,
        rewardDate: pv.rewardDate,
        targets: {
          questions: input.questions || 0,
          stage: input.stage || '',
          badge: input.badge || '',
          memo: (input.memo || '').slice(0, 100)
        },
        bet: input.bet || 0,
        reward: pv.reward.random ? 0 : pv.reward.value,
        // 作った日のそれまでの回答は数えない（計画を作った後の学習だけ）
        baseAnswered: (S().log[pv.start] || {}).answered || 0,
        status: 'active',
        achievedOn: '',
        paid: 0
      };
      S().plans.unshift(plan);
      IJC.Store.save();
      return { ok: true, plan };
    },

    /** 期間中に答えた問題数 */
    answeredIn(plan) {
      const today = IJC.ui.today();
      const last = today < plan.end ? today : plan.end;
      let n = 0;
      Object.keys(S().log).forEach((k) => {
        if (k >= plan.start && k <= last) n += S().log[k].answered || 0;
      });
      return Math.max(0, n - (plan.baseAnswered || 0));
    },

    /** 目標ごとの達成状況 */
    progress(plan) {
      const T = plan.targets;
      const items = [];
      if (T.questions) {
        const n = Plans.answeredIn(plan);
        items.push({ kind: 'questions', done: n >= T.questions, now: Math.min(n, T.questions), goal: T.questions });
      }
      if (T.stage) items.push({ kind: 'stage', done: IJC.Progress.isCleared(T.stage), ref: T.stage });
      if (T.badge) items.push({ kind: 'badge', done: !!S().badges[T.badge], ref: T.badge });
      const ratio = items.length ? items.reduce((s, x) => s + (x.done ? 1 : x.goal ? x.now / x.goal : 0), 0) / items.length : 0;
      return { items, done: items.length > 0 && items.every((x) => x.done), ratio };
    },

    /** 状態を進める（学習のたびと起動時に呼ぶ）。新しく達成した計画を返す */
    evaluate() {
      const today = IJC.ui.today();
      const achieved = [];
      let changed = false;
      S().plans.forEach((p) => {
        if (p.status !== 'active') return;
        if (today > p.end) {
          // 期間が終わった：達成していれば達成、していなければ未達成（半分戻す）
          if (Plans.progress(p).done) {
            p.status = 'achieved';
            p.achievedOn = p.end;
            achieved.push(p);
          } else {
            p.status = 'failed';
            p.paid = Plans.refund(p.bet);
            if (p.paid) IJC.Coins.add(p.paid, { type: 'planRefund' });
          }
          changed = true;
        } else if (Plans.progress(p).done) {
          p.status = 'achieved';
          p.achievedOn = today;
          achieved.push(p);
          changed = true;
        }
      });
      if (achieved.length) {
        S().stats.plansCompleted = (S().stats.plansCompleted || 0) + achieved.length;
        IJC.ui.toast('🗓️ ' + t('plans.achievedToast'), 3200);
      }
      if (changed) IJC.Store.save();
      return achieved;
    },

    canClaim(plan) {
      return plan.status === 'achieved' && IJC.ui.today() >= plan.rewardDate;
    },

    /** 報酬を受け取る */
    claim(id) {
      const p = S().plans.find((x) => x.id === id);
      if (!p || !Plans.canClaim(p)) return 0;
      const R = IJC.Coins.RULES;
      const reward = p.bet > 0 ? p.reward : R.planZeroMin + Math.floor(Math.random() * (R.planZeroMax - R.planZeroMin + 1));
      p.status = 'claimed';
      p.paid = p.bet + reward;
      p.reward = reward;
      IJC.Store.save();
      IJC.Coins.add(p.paid, { type: 'planReward' });
      return p.paid;
    },

    /** 計画をやめる（使ったコインは未達成と同じく半分戻る） */
    cancel(id) {
      const p = S().plans.find((x) => x.id === id);
      if (!p || p.status !== 'active') return false;
      p.status = 'cancelled';
      p.paid = Plans.refund(p.bet);
      IJC.Store.save();
      if (p.paid) IJC.Coins.add(p.paid, { type: 'planRefund' });
      return true;
    },

    /** 終わった計画を一覧から消す */
    remove(id) {
      const i = S().plans.findIndex((x) => x.id === id);
      if (i < 0 || ['active', 'achieved'].includes(S().plans[i].status)) return false;
      S().plans.splice(i, 1);
      IJC.Store.save();
      return true;
    }
  };

  IJC.Plans = Plans;
})();
