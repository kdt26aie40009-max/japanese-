/** 1. ホーム画面 */
(function () {
  'use strict';

  const t = (k, v) => IJC.t(k, v);

  IJC.screens.home = {
    nav: 'home',
    title: () => '',

    render(root) {
      const ui = IJC.ui;
      const P = IJC.Progress;
      const st = IJC.Store.state;
      const today = P.todayLog();
      const goal = st.settings.dailyGoal;
      const next = P.nextStage();
      const level = P.currentLevel();
      const review = P.reviewList().length;
      const left = IJC.services.reminder.remaining();
      const ch = P.todayChallenge();
      const plans = IJC.Plans.list();
      const claimable = plans.filter((p) => IJC.Plans.canClaim(p)).length;
      const activePlans = IJC.Plans.active().length;

      const continueBtn = next
        ? `<a class="btn btn-primary btn-block continue-btn" href="#/stage/${next.level.id}/${next.stage.id}">
             <span>▶ ${ui.esc(t('home.continue'))}
               <span class="sub">${ui.ruby(next.level.title)} ・ ${ui.ruby(next.stage.title)}</span></span>
             <span aria-hidden="true">→</span>
           </a>`
        : `<a class="btn btn-primary btn-block continue-btn" href="#/quiz">
             <span>🎉 ${ui.esc(t('home.allClear'))}<span class="sub">${ui.esc(t('home.allClearSub'))}</span></span>
             <span aria-hidden="true">→</span>
           </a>`;

      const cats = [
        { cls: 'cat-learn', n: 1, icon: '📘', href: '#/learn', title: t('cat.learn'), items: [t('learn.levels'), t('learn.quiz'), t('learn.talk'), t('learn.words'), t('learn.easy')] },
        { cls: 'cat-culture', n: 2, icon: '⛩️', href: '#/culture', title: t('cat.culture'), items: [t('culture.cat.culture'), t('culture.cat.food'), t('culture.cat.school') + '・' + t('culture.cat.life')] },
        { cls: 'cat-continue', n: 3, icon: '📅', href: '#/goals', title: t('cat.continue'), items: [t('goals.title'), t('plans.title'), t('goals.badges'), t('shop.title')] },
        { cls: 'cat-easy', n: 4, icon: '⚙️', href: '#/settings', title: t('cat.easy'), items: [t('settings.lang'), t('settings.furigana'), t('settings.speech'), t('learn.easy')] }
      ];

      root.innerHTML = `
        <div class="card hero">
          <div class="hero-top">
            <div>
              <h1>${ui.esc(t('home.hello'))}</h1>
              <p class="hero-sub">${ui.esc(t('home.sub'))}</p>
            </div>
            ${IJC.profileHtml()}
          </div>
          <div class="stats">
            <div class="stat">
              <div class="stat-label"><span aria-hidden="true">🎯</span>${ui.esc(t('home.today'))}</div>
              <div class="stat-value">${today.answered}<small> / ${goal} ${ui.esc(t('common.questions'))}</small></div>
              ${ui.bar(today.answered / goal)}
            </div>
            <div class="stat">
              <div class="stat-label"><span aria-hidden="true">🔥</span>${ui.esc(t('home.streak'))}</div>
              <div class="stat-value">${P.streak()}<small> ${ui.esc(t('common.days'))}</small></div>
            </div>
            <div class="stat">
              <div class="stat-label"><span aria-hidden="true">📗</span>${ui.esc(t('home.level'))}</div>
              <div class="stat-value" style="font-size:1.05rem">${level ? ui.ruby(level.title) : '-'}</div>
            </div>
            <a class="stat stat-link" href="#/plans">
              <div class="stat-label"><span aria-hidden="true">🗓️</span>${ui.esc(t('plans.title'))}</div>
              <div class="stat-value">${activePlans}<small> ${ui.esc(t('home.plansActive'))}</small></div>
            </a>
          </div>
          ${continueBtn}
        </div>

        ${ch ? `
          <div class="card challenge section ${ch.done ? 'done' : ''}">
            <span class="challenge-icon" aria-hidden="true">${ch.done ? '✅' : '⚡'}</span>
            <div class="grow">
              <strong>${ui.esc(t('home.challenge'))}</strong>
              <div>${ui.esc(t('challenge.' + ch.def.metric, { n: ch.def.value }))}</div>
              ${ui.bar(ch.now / ch.def.value)}
              <span class="small muted">${ch.done ? ui.esc(t('home.challengeDone')) : `${ch.now} / ${ch.def.value}`}</span>
            </div>
            <span class="coin-pill">🪙 ${ch.def.reward}</span>
          </div>` : ''}
        ${claimable ? `
          <div class="notice notice-info" style="margin-top:12px">
            <span aria-hidden="true" style="font-size:1.4rem">🎁</span>
            <span>${ui.esc(t('home.planClaim', { n: claimable }))}</span>
            <span class="spacer"></span>
            <a class="btn btn-primary btn-small" href="#/plans">${ui.esc(t('common.open'))}</a>
          </div>` : ''}

        ${st.settings.reminder && left > 0 ? `
          <div class="notice section" style="margin-top:16px">
            <span aria-hidden="true" style="font-size:1.4rem">⏰</span>
            <span>${ui.esc(t('home.remind', { n: left }))}</span>
          </div>` : ''}
        ${st.settings.reminder && left === 0 ? `
          <div class="notice notice-info" style="margin-top:16px">
            <span aria-hidden="true" style="font-size:1.4rem">✅</span>
            <span>${ui.esc(t('home.goalDone'))}</span>
          </div>` : ''}
        ${review ? `
          <div class="notice notice-info" style="margin-top:12px">
            <span aria-hidden="true" style="font-size:1.4rem">🔁</span>
            <span>${ui.esc(t('home.review', { n: review }))}</span>
            <span class="spacer"></span>
            <a class="btn btn-secondary btn-small" href="#/review">${ui.esc(t('common.start'))}</a>
          </div>` : ''}

        <div class="section">
          <h2>${ui.esc(t('home.menu'))}</h2>
          <div class="grid">
            ${cats.map((c) => `
              <a class="card cat-card ${c.cls}" href="${c.href}">
                <div class="cat-head">
                  <span class="cat-icon" aria-hidden="true">${c.icon}</span>
                  <div><span class="cat-num">${c.n}</span><h2>${ui.esc(c.title)}</h2></div>
                </div>
                <ul class="cat-list">${c.items.map((i) => `<li>${ui.esc(i)}</li>`).join('')}</ul>
              </a>`).join('')}
          </div>
        </div>`;
    }
  };
})();
