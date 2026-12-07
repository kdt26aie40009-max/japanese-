/**
 * 教材データのチェック（画面は使わない）。
 * - 書き間違い（Content.validate）・ID の重複
 * - ステージ数・問題数の目安
 * - 翻訳（en / zh / ko / vi / ne / id）のもれ
 * - ふりがな記法 {漢字|かんじ} の書き間違い
 */
(function () {
  'use strict';

  const LANGS = ['en', 'zh', 'ko', 'vi', 'ne', 'id'];
  const params = new URLSearchParams(location.search);
  const only = params.get('only') ? params.get('only').split(',') : null;
  const want = (id) => !only || only.includes(id);
  const problems = [];
  const counts = {};

  function p(where, msg) {
    problems.push(`${where}: ${msg}`);
  }

  /** 翻訳オブジェクト（{ en, zh, ... }）に全言語があるか */
  function tr(where, obj) {
    if (!obj || typeof obj !== 'object') return p(where, 'translation object missing');
    const miss = LANGS.filter((l) => typeof obj[l] !== 'string' || !obj[l].trim());
    if (miss.length) p(where, 'missing translation: ' + miss.join(','));
  }

  /** ふりがな記法のチェック */
  function furi(where, s) {
    if (typeof s !== 'string') return;
    const rest = s.replace(/\{([^{}|]+)\|([^{}|]+)\}/g, '');
    if (/[{}|]/.test(rest)) p(where, 'broken furigana: ' + s);
  }

  function furiAll(where, v) {
    if (typeof v === 'string') furi(where, v);
    else if (Array.isArray(v)) v.forEach((x, i) => furiAll(`${where}[${i}]`, x));
  }

  // ---- 読み込みエラー
  window.__errors.forEach((e) => {
    const m = e.file.match(/(level\d+|culture|conversations)\.js/);
    const id = m ? (m[1].startsWith('level') ? 'L' + m[1].slice(5) : m[1]) : 'other';
    if (want(id) || id === 'other') p(id, 'JS error ' + e.msg);
  });

  // ---- レベル
  IJC.Content.build();
  IJC.Content.problems.forEach((x) => {
    const id = x.split('-')[0];
    if (want(id)) p(id, x);
  });

  IJC.data.levels.forEach((level) => {
    if (!want(level.id)) return;
    const L = level.id;
    if (!level.title || !level.description) p(L, 'title/description missing');
    furi(L + '.title', level.title);
    furi(L + '.description', level.description);
    furiAll(L + '.topics', level.topics);
    tr(L + '.summary', level.summary);
    if (!level.jlpt) p(L, 'jlpt missing');
    const n = (level.stages || []).length;
    if (n < 7 || n > 10) p(L, `stages ${n} (want 7-10)`);
    const ids = new Set();
    let qn = 0;
    (level.stages || []).forEach((s) => {
      const W = `${L}-${s.id}`;
      if (ids.has(s.id)) p(W, 'duplicate stage id');
      ids.add(s.id);
      furi(W + '.title', s.title);
      tr(W + '.subtitle', s.subtitle);
      if ((s.intro || []).length < 2) p(W, 'intro < 2');
      (s.intro || []).forEach((x, i) => { furi(`${W}.intro${i}`, x.text); tr(`${W}.intro${i}`, x); });
      if ((s.items || []).length < 4) p(W, 'items < 4');
      (s.items || []).forEach((it, i) => {
        const IW = `${W}.item${i}`;
        furi(IW, it.jp); furi(IW + '.note', it.note); furi(IW + '.sentence', it.sentence);
        if (it.meaning) tr(IW + '.meaning', it.meaning);
        else if (!it.compare) p(IW, 'meaning missing');
        (it.words || []).forEach((w, k) => { furi(`${IW}.w${k}`, w.jp); tr(`${IW}.w${k}.meaning`, w.meaning); });
        (it.compare || []).forEach((c, k) => { furi(`${IW}.c${k}`, c.jp); tr(`${IW}.c${k}.hint`, c.hint); });
        (it.readings || []).forEach((r, k) => furi(`${IW}.r${k}`, r.label));
      });
      const pr = (s.practice || []).length;
      const te = (s.test || []).length;
      if (pr < 3) p(W, `practice ${pr} (want >= 3)`);
      if (te < 5) p(W, `test ${te} (want >= 5)`);
      qn += pr + te;
      (s.practice || []).concat(s.test || []).forEach((q) => {
        furi(q.id + '.q', q.q); furi(q.id + '.explain', q.explain); furi(q.id + '.passage', q.passage); furi(q.id + '.context', q.context);
        furiAll(q.id + '.choices', q.choices);
        furiAll(q.id + '.answer', q.answer);
      });
    });
    counts[L] = `${n} stages / ${qn} questions`;
  });

  // ---- 文化図鑑
  if (want('culture') && IJC.data.culture) {
    const c = IJC.data.culture;
    const cats = new Set(c.categories.map((x) => x.id));
    c.categories.forEach((x) => tr('culture.cat.' + x.id, x.name));
    const ids = new Set();
    c.items.forEach((x) => {
      const W = 'culture.' + x.id;
      if (ids.has(x.id)) p(W, 'duplicate id');
      ids.add(x.id);
      if (!cats.has(x.category)) p(W, 'unknown category ' + x.category);
      furi(W + '.title', x.title);
      furiAll(W + '.description', x.description);
      tr(W + '.en', x.en);
      (x.expressions || []).forEach((e, i) => { furi(`${W}.e${i}`, e.jp); tr(`${W}.e${i}`, e.meaning); });
    });
    counts.culture = `${c.categories.length} categories / ${c.items.length} items`;
  }

  // ---- 会話
  if (want('conversations')) {
    IJC.data.conversations.forEach((cv) => {
      const W = 'conv.' + cv.id;
      tr(W + '.subtitle', cv.subtitle);
      cv.steps.forEach((s, i) => {
        if (s.line) { furi(`${W}.s${i}`, s.line); tr(`${W}.s${i}`, s); }
        s.choices.forEach((ch, k) => { furi(`${W}.s${i}.c${k}`, ch.text); furi(`${W}.s${i}.h${k}`, ch.hint); });
      });
    });
    counts.conversations = IJC.data.conversations.length + ' scenarios';
  }

  // ---- JLPT 模擬試験
  if (want('jlpt')) {
    const SECTIONS = ['vocab', 'grammar', 'reading'];
    let qn = 0;
    (IJC.data.jlpt || []).forEach((exam) => {
      const W = 'jlpt.' + exam.id;
      if (!(exam.minutes > 0)) p(W, 'minutes missing');
      (exam.levels || []).forEach((id) => { if (!IJC.Content.level(id)) p(W, 'unknown level ' + id); });
      const ids = (exam.sections || []).map((s) => s.id);
      if (ids.join() !== SECTIONS.join()) p(W, 'sections must be ' + SECTIONS.join(','));
      (exam.sections || []).forEach((sec) => {
        if ((sec.questions || []).length < 2) p(`${W}.${sec.id}`, 'questions < 2');
        sec.questions.forEach((q, i) => {
          const QW = `${W}.${sec.id}${i + 1}`;
          qn++;
          if (q.type === 'order') p(QW, 'order is not used in exams');
          ['q', 'passage', 'context', 'explain', 'answer'].forEach((k) => furi(`${QW}.${k}`, q[k]));
          furiAll(QW + '.choices', q.choices);
          // 読み方の問題で、問題の言葉にふりがなを付けると答えが見えてしまう
          if (/読み方/.test(ui0(q.q)) && /「[^」]*\{/.test(q.q)) p(QW, 'reading question shows furigana on the target');
        });
      });
    });
    counts.jlpt = `${(IJC.data.jlpt || []).length} exams / ${qn} questions`;
  }

  function ui0(s) {
    return String(s || '').replace(/\{([^{}|]+)\|([^{}|]+)\}/g, '$1');
  }

  document.getElementById('out').textContent = JSON.stringify({ ok: problems.length === 0, counts, problems: problems.slice(0, 300), more: Math.max(0, problems.length - 300) }, null, 1);
  document.title = problems.length ? 'FAILED' : 'PASSED';
})();
