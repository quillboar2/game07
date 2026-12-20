// UI: renders screens from the run state. Actions use data-action attributes and one delegated listener.
window.TT = window.TT || {};

TT.UI = {
  root: null,
  profile: null,
  run: null,
  screen: 'title',
  introIndex: 0,
  targets: null,
  journalOpen: true,
  compareAssets: ['steel', 'rail'],

  init(root) {
    TT.UI.root = root;
    TT.UI.profile = TT.Profile.load();
    root.addEventListener('click', TT.UI.onClick);
    root.addEventListener('input', TT.UI.onInput);
    root.addEventListener('change', TT.UI.onChange);
    TT.UI.render();
  },

  asset(id) {
    return TT.UI.run.era.assets.find((a) => a.id === id);
  },

  render() {
    const s = TT.UI.screen;
    const run = TT.UI.run;
    document.body.classList.toggle('boss-month', s === 'game' && run.phase !== 'end' && run.month === TT.CONFIG.monthsPerAct);
    let html = '';
    if (s === 'title') html = TT.UI.titleScreen();
    else if (s === 'intro') html = TT.UI.introScreen();
    else if (s === 'howto') html = TT.UI.howToScreen();
    else if (s === 'game') html = TT.UI.gameScreen();
    TT.UI.root.innerHTML = html;
    if (s === 'game' && TT.UI.run.phase === 'trade') TT.UI.updateTrade();
    window.scrollTo(0, 0);
  },

  // ---------------- Title / intro ----------------
  titleScreen() {
    const p = TT.UI.profile;
    const cov = TT.Profile.currentCovenant(p);
    const fragments = p.storyProgress;
    const covHtml = cov
      ? `<div class="covenant ${p.settings.covenantActive ? '' : 'off'}">
          <div class="cov-title">${cov.title}</div>
          <p class="handwritten">${cov.note}</p>
          <p class="cov-rule">${cov.rule}</p>
          <label class="toggle"><input type="checkbox" data-change="covenant" ${p.settings.covenantActive ? 'checked' : ''}> ${TT.t('Pursue this covenant')}</label>
        </div>`
      : `<div class="covenant"><p class="handwritten">${TT.t('No covenant awaits you in this build. More acts are coming.')}</p></div>`;
    const fragHtml = fragments
      ? `<div class="fragments">${TT.STORY.covenants.slice(0, fragments).map((c) => `<details><summary>${c.fragment[0]}</summary>${c.fragment.slice(1).map((l) => `<p>${l}</p>`).join('')}</details>`).join('')}</div>`
      : '';
    const langs = Object.entries(TT.LANGUAGES).map(([id, name]) =>
      `<button class="btn small ${id === TT.lang ? 'primary' : 'ghost'}" data-action="lang" data-arg="${id}" lang="${id}" aria-pressed="${id === TT.lang}">${name}</button>`).join('');
    const saved = TT.Save.load();
    const where = saved && (saved.period.label || TT.cap(TT.Game.bossMonth(saved)));
    const continueBtn = saved
      ? `<button class="btn primary" data-action="continue">${TT.t('Continue')}<small class="btn-note">${where} · ${TT.fmtMoney(TT.Portfolio.netWorth(saved))}</small></button>`
      : '';
    return `
      <div class="screen title-screen">
        <div class="title-art">${TT.ART.title}</div>
        <h1>Paradox <span>Ledger</span></h1>
        <p class="subtitle">${TT.t('A time-traveling trader noir')}</p>
        <div class="menu">
          ${continueBtn}
          <button class="btn ${saved ? '' : 'primary'}" data-action="new-run">${TT.t('New run')}</button>
          ${p.settings.introSeen ? `<button class="btn" data-action="replay-intro">${TT.t('Replay intro')}</button>` : ''}
        </div>
        <div class="menu lang-menu" role="group" aria-label="${TT.t('Language')}"><span class="dim small">${TT.t('Language:')}</span>${langs}</div>
        ${covHtml}
        ${fragHtml}
        <p class="stats-line">${TT.t('Runs: {runs} · Acts cleared: {wins} · Best net worth: {best} · Story fragments: {frags}/10', { runs: p.stats.runs, wins: p.stats.wins, best: TT.fmtMoney(p.stats.bestNetWorth), frags: fragments })}</p>
      </div>`;
  },

  introScreen() {
    const scene = TT.STORY.intro[TT.UI.introIndex];
    const startMonth = TT.cap(TT.Game.monthName(TT.UI.run, 1));
    const place = scene.place.replace('{startMonth}', startMonth);
    return `
      <div class="screen intro-screen">
        <div class="scene-art">${TT.ART[scene.art]}</div>
        <div class="scene-place">${place}</div>
        <div class="scene-text">${scene.lines.map((l, i) => `<p style="animation-delay:${0.3 + i * 1.1}s">${l}</p>`).join('')}</div>
        <div class="menu">
          <button class="btn primary" data-action="intro-next">${TT.t('Continue')}</button>
          <button class="btn ghost" data-action="intro-skip">${TT.t('Skip')}</button>
        </div>
      </div>`;
  },

  howToScreen() {
    const run = TT.UI.run;
    const lines = TT.STORY.howToPlay.map((l) =>
      l.replace('{bossMonth}', TT.Game.bossMonth(run)).replace('{threshold}', TT.fmtMoney(TT.Game.threshold(run))),
    );
    const cov = run.covenant ? `<div class="covenant"><div class="cov-title">${run.covenant.title}</div><p class="cov-rule">${run.covenant.rule}</p></div>` : '';
    return `
      <div class="screen howto-screen">
        <h2>${run.era.title}</h2>
        <p class="tagline">${run.era.tagline}</p>
        <ol class="rules">${lines.map((l) => `<li>${l}</li>`).join('')}</ol>
        <div class="tools-note">${TT.t('Tools available in 1929: bank deposits, Treasury bonds, gold, stocks. No short selling yet.')}</div>
        ${cov}
        <div class="menu"><button class="btn primary" data-action="begin">${TT.t('Step into the rain')}</button></div>
      </div>`;
  },

  // ---------------- Game ----------------
  gameScreen() {
    const run = TT.UI.run;
    if (run.phase === 'end') return TT.UI.endScreen();
    const showJournal = run.period && run.period.page && run.phase !== 'bossIntro';
    return `
      ${TT.UI.hud()}
      <main class="desk ${showJournal ? '' : 'single'}">
        ${showJournal ? `<section class="journal-col">${TT.UI.journal()}</section>` : ''}
        <section class="action-col">${TT.UI.phasePanel()}</section>
      </main>`;
  },

  hud() {
    const run = TT.UI.run;
    const cfg = TT.CONFIG;
    const nw = TT.Portfolio.netWorth(run);
    const tier = TT.Paradox.tier(run);
    const p = run.period || {};
    const where = p.kind === 'week' ? TT.t('Boss · Week {w}/{n}', { w: run.bossWeek, n: cfg.boss.weeks }) : p.kind === 'bossIntro' ? TT.t('Boss month') : TT.t('Month {m}/{n}', { m: run.month, n: cfg.monthsPerAct });
    const focus = p.focus != null ? p.focus : 0;
    const showFocus = p.kind === 'month' || p.kind === 'week';
    return `
      <header class="hud">
        <div class="hud-cell"><div class="hud-label">${run.era.title}</div><div class="hud-value">${p.label || ''} <small>${where}</small></div></div>
        <div class="hud-cell"><div class="hud-label">${TT.t('Net worth')}</div><div class="hud-value">${TT.fmtMoney(nw)} <small>${TT.t('cash {money}', { money: TT.fmtMoney(run.cash) })}</small></div></div>
        <div class="hud-cell paradox-cell tier-${tier.id}">
          <div class="hud-label">${TT.t('Paradox')} · <b>${tier.name}</b></div>
          <div class="paradox-bar"><div style="width:${run.paradox}%"></div>${cfg.paradox.tiers.slice(0, -1).map((t) => `<i style="left:${t.below}%"></i>`).join('')}</div>
        </div>
        ${showFocus ? `<div class="hud-cell"><div class="hud-label">${TT.t('Focus')}</div><div class="hud-value focus">${'●'.repeat(focus)}<span class="dim">${'○'.repeat(Math.max(0, (cfg.focusPerMonth + (TT.Game.hasBuff(run, 'wireService') ? 1 : 0)) - focus))}</span></div></div>` : ''}
        <div class="hud-cell buffs">${run.buffs.map((b) => `<span class="buff" title="${TT.BUFFS[b].name}: ${TT.BUFFS[b].desc}">${TT.BUFFS[b].icon}</span>`).join('') || `<span class="dim">${TT.t('No buffs')}</span>`}</div>
        <div class="hud-cell hud-menu"><button class="btn small ghost" data-action="title" title="${TT.t('Your run is saved automatically.')}">${TT.t('Menu')}</button></div>
      </header>`;
  },

  canInvestigate() {
    const run = TT.UI.run;
    return ['journal', 'contract', 'trade'].includes(run.phase);
  },

  redacted(parts) {
    return parts.map((w) => (w.r ? `<span class="redact">${'▓'.repeat(Math.min(6, w.t.length))}</span>` : w.t)).join(' ');
  },

  journal() {
    const run = TT.UI.run;
    const page = run.period.page;
    const tierIdx = page.tier.index;
    const inv = TT.UI.canInvestigate();

    const lines = page.lines.map((line) => {
      const a = TT.UI.asset(line.asset);
      const r = TT.Journal.render(line, tierIdx);
      let mark = '';
      if (line.inkChecked) mark = line.isFalse ? `<span class="ink false" title="${TT.t('The ink is wrong: this line lies')}">${TT.t('✗ forged')}</span>` : `<span class="ink true" title="${TT.t('The ink is true')}">✓</span>`;
      const canDecipher = inv && TT.Journal.canDo(run, 'decipher', line.asset);
      return `<li class="jline ${r.hidden ? 'hidden' : ''} ${tierIdx >= 4 && !line.deciphered ? 'tremble' : ''}">
          <span class="jname">${a.name}</span><span class="jdots"></span>
          <span class="jval">${r.text}</span>${mark}
          ${canDecipher ? `<button class="mini" data-action="focus" data-arg="decipher" data-asset="${line.asset}" title="${TT.t('Spend 1 Focus')}">${TT.t('decipher')}</button>` : ''}
        </li>`;
    }).join('');

    const uncovered = TT.UI.asset(page.uncovered);
    const contact = page.contact
      ? `<li class="jline contact"><span class="jname">${uncovered.name}</span><span class="jdots"></span><span class="jval">${page.contact.text}</span><span class="ink true">${TT.t('contact')}</span></li>`
      : `<li class="jline missing"><span class="jname">${uncovered.name}</span><span class="jdots"></span><span class="jval dim">${TT.t('not written')}</span></li>`;

    const headlines = page.headlines.map((h) => {
      const mark = page.inkChecked && h.falsified ? ` <span class="ink false">${TT.t('✗ forged')}</span>` : '';
      return `<li>${TT.UI.redacted(h.text)}${mark}</li>`;
    }).join('');

    const papers = page.comparisons.map((n) => `<div class="clipping"><b>${TT.t('ASSET COMPARISON')}</b> — ${n.text} ${TT.t('Before small price noise; deposit losses are excluded.')}</div>`).join('') +
      page.investigations.map((text) => `<div class="clipping"><b>${TT.t('INVESTIGATION')}</b> — ${text}</div>`).join('');
    const whispers = page.whispers.map((w) => `<p class="whisper">${w}</p>`).join('');

    return `
      <article class="page ${page.torn ? 'torn' : ''} tier-${page.tier.id}">
        <div class="page-head">
          <h3 class="handwritten">${page.label}</h3>
          <span class="tier-badge">${page.tier.name}</span>
        </div>
        ${TT.UI.bossNote()}
        ${page.twist ? `<p class="twist">${TT.UI.redacted(page.twist)}</p>` : ''}
        ${headlines ? `<ul class="headlines">${headlines}</ul>` : `<p class="dim small">${TT.t('A quiet page. No great forces at play.')}</p>`}
        <ul class="jlines">${lines}${contact}</ul>
        ${papers}
        ${whispers}
      </article>
      ${inv ? TT.UI.focusBar() : ''}`;
  },

  focusBar() {
    const run = TT.UI.run;
    const acts = TT.Journal.FOCUS_ACTIONS;
    const pair = TT.UI.compareAssets.join(':');
    const btn = (id) => {
      const arg = id === 'compare' ? pair : null;
      const why = TT.Journal.blocker(run, id, arg);
      const enabled = TT.Journal.canDo(run, id, arg);
      const cost = id === 'contact' ? TT.t('(1 Focus + {money})', { money: TT.fmtMoney(TT.CONFIG.contactCost) }) : TT.t('(1 Focus)');
      return `<button class="btn small" data-action="focus" data-arg="${id}" ${enabled ? '' : 'disabled'} title="${why ? `${why} — ` : ''}${acts[id].desc}">${acts[id].name} ${cost}</button>`;
    };
    const contactWhy = !run.period.page.contact && run.period.focus > 0 ? TT.Journal.blocker(run, 'contact') : null;
    const notes = contactWhy ? `<p class="focus-why dim small">${contactWhy}</p>` : '';
    const select = (index) => `<select class="btn small" aria-label="${TT.t('Comparison asset {n}', { n: index + 1 })}" data-change="compare" data-index="${index}">${run.era.assets.map((a) => `<option value="${a.id}" ${TT.UI.compareAssets[index] === a.id ? 'selected' : ''}>${a.name}</option>`).join('')}</select>`;
    return `<div class="focus-bar"><span class="dim small">${TT.t('Compare:')}</span>${select(0)}${select(1)}${btn('compare')}<span class="dim small">${TT.t('Investigate:')}</span>${btn('ink')}${btn('contact')}${run.period.kind === 'week' ? btn('trace') : ''}</div>${notes}`;
  },

  bossNote() {
    const run = TT.UI.run;
    const k = run.bossKnowledge;
    const era = run.era;
    if (run.period.kind === 'week') {
      const freeze = run.period.sellLocked ? `<p class="boss-line">🔒 ${TT.t('The exchange refuses sell orders this week.')}</p>` : '';
      const known = run.boss.modifiers.map((id) => (TT.Boss.isKnown(run, id) ? era.boss.modifiers[id].name : '▓▓▓▓')).join(' · ');
      const threats = `<p class="boss-line">${TT.t('Threats: {list}', { list: known })}</p>`;
      const timings = run.boss.tracedTimings.map((id) => `<p class="boss-line">${TT.Boss.timing(run, id)}</p>`).join('');
      if (k !== 'full') return `<div class="boss-note">${threats}${freeze}${timings}</div>`;
      const bankRun = TT.Boss.has(run, 'bankRun') ? `<p class="boss-line">${TT.t('Bank failure expected: week {w}.', { w: run.boss.bankRun.week })}</p>` : '';
      const goldCall = TT.Boss.has(run, 'goldCall') ? `<p class="boss-line">${TT.t('Gold is called in: week {w}.', { w: run.boss.goldCall.week })}</p>` : '';
      return `<div class="boss-note">${threats}${freeze}<p class="boss-line">${TT.t('The crash hits in week {w}.', { w: run.boss.crashWeek })}</p>${bankRun}${goldCall}</div>`;
    }
    if (k === 'glimpse') {
      const m = era.boss.modifiers[run.boss.modifiers[0]];
      return `<div class="boss-note"><b>${TT.t('A torn note:')}</b> ${TT.t('"{name}"', { name: m.name })} — <i>${m.hint}</i></div>`;
    }
    if (k === 'full') {
      const mods = run.boss.modifiers.map((id) => `<li><b>${era.boss.modifiers[id].name}</b>: ${era.boss.modifiers[id].desc}</li>`).join('');
      const bankRun = TT.Boss.has(run, 'bankRun') ? `<li>${TT.t('The bank fails in week {w}.', { w: run.boss.bankRun.week })}</li>` : '';
      const goldCall = TT.Boss.has(run, 'goldCall') ? `<li>${TT.t('Gold is called in during week {w}.', { w: run.boss.goldCall.week })}</li>` : '';
      return `<div class="boss-note full"><b>${TT.t('The page about {month}:', { month: TT.Game.bossMonth(run) })}</b><ul>${mods}<li>${TT.t('The crash hits in week {w}.', { w: run.boss.crashWeek })} ${TT.Boss.severityLabel(run)}.</li>${bankRun}${goldCall}</ul></div>`;
    }
    return '';
  },

  phasePanel() {
    const ph = TT.UI.run.phase;
    if (ph === 'journal') return TT.UI.journalPanel();
    if (ph === 'contract') return TT.UI.contractPanel();
    if (ph === 'trade') return TT.UI.tradePanel();
    if (ph === 'event') return TT.UI.eventPanel();
    if (ph === 'result') return TT.UI.resultPanel();
    if (ph === 'bossIntro') return TT.UI.bossIntroPanel();
    return '';
  },

  journalPanel() {
    const run = TT.UI.run;
    const isWeek = run.period.kind === 'week';
    return `
      <div class="panel">
        <h2>${TT.t('Read the journal')}</h2>
        <p>${TT.t('The journal describes <b>{label}</b>. Its clarity depends on your Paradox.', { label: run.period.label })}</p>
        <ul class="hints small">
          <li>${TT.t('<b>Decipher</b> a line to reveal it, sharpen it by one tier, and remove any forgery.')}</li>
          <li>${TT.t('<b>Compare two assets</b> to learn which is expected to perform better, before small price noise. This does not include deposit losses, fees, tax or insurance.')}</li>
          ${isWeek ? `<li>${TT.t('<b>Trace a threat</b> to reveal a boss modifier. Investigate it again to learn its timing; discoveries persist through the boss.')}</li>` : ''}
          <li>${TT.t('<b>Check the ink</b> to expose forged lines (useful at high Paradox).')}</li>
          <li>${TT.t('<b>Ask a contact</b> about the asset the journal leaves out. Costs 1 Focus + {money} in available cash. Profits still follow the usual Paradox rules.', { money: TT.fmtMoney(TT.CONFIG.contactCost) })}</li>
        </ul>
        ${TT.UI.positionsSummary()}
        <button class="btn primary" data-action="${isWeek ? 'to-trade' : 'to-contracts'}">${isWeek ? TT.t('Set your positions →') : TT.t('See the contracts →')}</button>
      </div>`;
  },

  positionsSummary() {
    const run = TT.UI.run;
    const w = TT.Portfolio.weights(run);
    const rows = run.era.assets
      .filter((a) => TT.Portfolio.value(run, a.id) > 0.5)
      .map((a) => `<li><span>${a.name}</span><span>${TT.fmtMoney(TT.Portfolio.value(run, a.id))} · ${TT.fmtShare(w[a.id])}</span></li>`)
      .join('');
    return `<div class="holdings"><div class="hud-label">${TT.t('Your holdings')}</div><ul>${rows}</ul></div>`;
  },

  contractPanel() {
    const run = TT.UI.run;
    const forced = run.modifiers.forceFirstContract;
    const cards = run.period.offers.map((c, i) => {
      const locked = forced && i !== 0;
      return `<div class="contract cat-${c.cls || c.category.toLowerCase()} ${locked ? 'locked' : ''}">
          <div class="contract-cat">${c.category}</div>
          <p>${c.text}</p>
          <div class="contract-reward">${TT.t('Reward: {reward}', { reward: TT.Contracts.rewardText(c.reward) })}</div>
          <button class="btn ${locked ? '' : 'primary'}" data-action="contract" data-arg="${i}" ${locked ? 'disabled' : ''}>${locked ? TT.t('Sealed') : TT.t('Sign')}</button>
        </div>`;
    }).join('');
    const refusal = TT.CONFIG.contracts.refusalParadox;
    return `
      <div class="panel">
        <h2>${TT.t('Contracts')}</h2>
        <p class="small">${TT.t('Choose between two obligations, or refuse both for +{n} Paradox. Fail a signed contract and lose its reward... usually.', { n: refusal })}</p>
        ${forced ? `<p class="warn">${TT.t('A force beyond you has sealed all but the first contract.')}</p>` : ''}
        <div class="contracts">${cards}</div>
        ${forced ? '' : `<button class="btn ghost" data-action="contract" data-arg="-1">${TT.t('Refuse both (+{n} Paradox)', { n: refusal })}</button>`}
      </div>`;
  },

  // ----- Trading -----
  tradePanel() {
    const run = TT.UI.run;
    const p = run.period;
    const est = TT.Journal.estimates(run);
    const w = TT.Portfolio.weights(run);
    if (!TT.UI.targets) {
      TT.UI.targets = {};
      for (const a of run.era.assets) if (a.kind !== 'cash') TT.UI.targets[a.id] = w[a.id];
    }
    const rows = run.era.assets.filter((a) => a.kind !== 'cash').map((a) => {
      const e = est[a.id];
      const minAttr = p.sellLocked ? `min="${Math.floor(w[a.id])}"` : 'min="0"';
      return `<div class="trow">
          <div class="tname"><b>${a.name}</b> <span class="ticker">${a.ticker}</span><div class="tdesc">${a.desc}</div></div>
          <div class="tinfo"><span>${TT.fmtPrice(run.prices[a.id])}</span><span class="${e == null ? 'dim' : e >= 0 ? 'up' : 'down'}">${e == null ? '?' : '≈ ' + TT.fmtPct(e)}</span></div>
          <div class="tslider"><input type="range" ${minAttr} max="100" step="1" value="${Math.round(TT.UI.targets[a.id])}" data-input="target" data-asset="${a.id}" aria-label="${TT.t('{asset} target %', { asset: a.name })}">
          <span class="tpct" id="pct-${a.id}"></span></div>
        </div>`;
    }).join('');
    const contract = p.contract ? `<div class="contract-mini">📜 ${p.contract.text}</div>` : '';
    return `
      <div class="panel">
        <h2>${TT.t('Set your positions')}</h2>
        ${contract}
        ${p.sellLocked ? `<p class="warn">🔒 ${TT.t('Liquidity freeze: you cannot sell this week.')}</p>` : ''}
        <div class="trades">${rows}
          <div class="trow cash"><div class="tname"><b>${TT.UI.asset('cash').name}</b> <span class="ticker">CASH</span><div class="tdesc">${TT.UI.asset('cash').desc}</div></div>
          <div class="tinfo"><span></span><span class="up">≈ ${TT.fmtPct(est.cash)}</span></div><div class="tslider"><span class="tpct" id="pct-cash"></span></div></div>
        </div>
        <div class="preview" id="preview"></div>
        <div class="menu">
          <button class="btn ghost" data-action="reset-targets">${TT.t('Keep current positions')}</button>
          <button class="btn primary" data-action="commit">${p.kind === 'week' ? TT.t('Commit &amp; play the week →') : TT.t('Commit &amp; continue →')}</button>
        </div>
      </div>`;
  },

  updateTrade() {
    const run = TT.UI.run;
    const p = run.period;
    const t = TT.UI.targets;
    const nw = TT.Portfolio.netWorth(run);
    const used = Object.values(t).reduce((a, b) => a + b, 0);
    for (const [id, v] of Object.entries(t)) {
      const el = document.getElementById('pct-' + id);
      if (el) el.textContent = `${TT.fmtShare(v)} · ${TT.fmtMoney((nw * v) / 100)}`;
    }
    const cashPct = Math.max(0, 100 - used);
    document.getElementById('pct-cash').textContent = `${TT.fmtShare(cashPct)} · ${TT.fmtMoney((nw * cashPct) / 100)}`;

    const plan = TT.Portfolio.plan(run, t);
    const est = TT.Journal.estimates(run);
    const weights = { ...t, cash: cashPct };
    let expected = 0;
    let unknown = 0;
    for (const [id, wv] of Object.entries(weights)) {
      if (est[id] == null) unknown += wv;
      else expected += (wv / 100) * est[id];
    }
    const filled = Object.fromEntries(Object.entries(est).map(([k, v]) => [k, v == null ? 0 : v]));
    const pg = TT.Paradox.gain(run, weights, filled, p.scale);
    const tax = Math.max(0, p.realized + (plan.ok ? plan.realized : 0)) * TT.CONFIG.taxRate;
    const maxW = Math.max(0, ...Object.values(t));
    let contractCheck = '';
    if (p.contract) {
      const id = p.contract.id;
      if (id === 'discipline') contractCheck = maxW <= p.contract.params.cap && cashPct <= 25 ? TT.t('✓ opening allocation fits; maintain it through month end') : TT.t('✗ invest at least 75%, with no holding above 25%');
      if (id === 'audit') contractCheck = (t.bonds || 0) >= p.contract.params.min - 0.5 ? TT.t('✓ enough bonds') : TT.t('✗ not enough bonds');
      if (id === 'stillHands') contractCheck = plan.ok && plan.tradeCount === 0 ? TT.t('✓ no trades') : TT.t('✗ this would trade');
      if (id === 'profit') contractCheck = expected >= p.contract.params.target ? TT.t('✓ the journal suggests you can make it') : TT.t('… the journal suggests you may fall short');
      if (id === 'observer') contractCheck = expected >= -3 && expected <= -1 ? TT.t('… forecast suggests the required loss, before costs') : TT.t('… target a net loss between 1% and 3%');
      if (!contractCheck) contractCheck = TT.t('Checked at resolution; satisfy all conditions through month end.');
    }
    const gainClass = pg.gain >= 15 ? 'down' : pg.gain > 0 ? 'warn-text' : 'up';
    document.getElementById('preview').innerHTML = `
      <div class="prow"><span>${TT.t('Expected return (from the journal)')}</span><b class="${expected >= 0 ? 'up' : 'down'}">≈ ${TT.fmtPct(expected)}</b></div>
      ${unknown > 0.5 ? `<div class="prow small dim"><span>${TT.t("{pct} of your money is in assets the journal doesn't describe", { pct: TT.fmtShare(unknown) })}</span></div>` : ''}
      <div class="prow"><span>${TT.t('Expected Paradox gain')}</span><b class="${gainClass}">+${pg.gain.toFixed(0)}</b></div>
      ${p.refusedContract ? `<div class="prow small"><span>${TT.t('Already added this period: refused both contracts')}</span><b class="down">+${TT.CONFIG.contracts.refusalParadox}</b></div>` : ''}
      <div class="prow small"><span>${TT.t('Trades · fees · tax on realized gains')}</span><span>${plan.ok ? plan.tradeCount : 0} · ${TT.fmtMoney(plan.ok ? plan.fees : 0)} · ${TT.fmtMoney(tax)}</span></div>
      ${plan.blockedSell ? `<div class="prow warn small">${TT.t('Some sell orders are blocked this week.')}</div>` : ''}
      ${contractCheck ? `<div class="prow small"><span>${TT.t('Contract')}</span><span>${contractCheck}</span></div>` : ''}
      ${plan.ok ? '' : `<div class="prow warn">${plan.error}</div>`}`;
  },

  eventPanel() {
    const e = TT.UI.run.period.event;
    return `
      <div class="panel event">
        <h2>${e.title}</h2>
        <p class="event-text">${e.text}</p>
        <div class="choices">${e.choices.map((c, i) => `<button class="btn" data-action="event" data-arg="${i}">${c.label}</button>`).join('')}</div>
      </div>`;
  },

  resultPanel() {
    const run = TT.UI.run;
    const r = run.lastReport;
    const page = r.journal;
    const rows = run.era.assets.map((a) => {
      const line = page.lines.find((l) => l.asset === a.id);
      const said = line ? TT.Journal.render(line, page.tier.index).text : a.id === page.uncovered && page.contact ? page.contact.text : '—';
      const actual = r.actual[a.id];
      const lied = line && line.isFalse ? ` <span class="ink false">${TT.t('forged')}</span>` : '';
      return `<tr><td>${a.name}</td><td class="dim">${said}${lied}</td><td class="${actual >= 0 ? 'up' : 'down'}">${TT.fmtPct(actual)}</td></tr>`;
    }).join('');

    let contract = '';
    if (r.contract) {
      contract = `<div class="contract-result ${r.contract.success ? 'ok' : 'ko'}">${r.contract.success ? TT.t('✓ Contract fulfilled') : TT.t('✗ Contract failed')}: ${r.contract.text}</div>`;
    }
    const buffs = r.buffChoices
      ? `<h3>${TT.t('Choose a buff')}</h3><div class="buff-choices">${r.buffChoices.map((id) => `<button class="buff-card" data-action="buff" data-arg="${id}"><span class="buff-icon">${TT.BUFFS[id].icon}</span><b>${TT.BUFFS[id].name}</b><span>${TT.BUFFS[id].desc}</span></button>`).join('')}</div>`
      : r.buffChosen ? `<p>${TT.t('Gained <b>{name}</b>.', { name: TT.BUFFS[r.buffChosen].name })}</p>` : '';
    const memoryChoice = r.memoryPending ? `<h3>${TT.t('Choose the asset to remember')}</h3><p>${TT.t('Readable for the next {n} periods.', { n: TT.CONFIG.rewards.memoryPeriods })}</p><div class="choices">${run.era.assets.filter((a) => a.kind !== 'cash').map((a) => `<button class="btn" data-action="memory" data-arg="${a.id}">${a.name}</button>`).join('')}</div>` : '';
    const pg = r.paradoxGain;
    const rewrite = r.rewritten.length
      ? `<div class="rewrite"><p class="handwritten">${TT.t('The ink runs. Pages rewrite themselves:')}</p><p>${r.rewritten.join(', ')}</p></div>`
      : '';
    const nextLabel = run.period.kind === 'week' ? TT.t('Next week →') : run.month + 1 === TT.CONFIG.monthsPerAct ? TT.t('Into {month} →', { month: TT.Game.bossMonth(run) }) : TT.t('Next month →');
    const outcome = run.outcome
      ? `<button class="btn primary" data-action="next">${TT.t('See what became of you →')}</button>`
      : `<button class="btn primary" data-action="next" ${r.buffChoices ? 'disabled' : ''}>${nextLabel}</button>`;

    return `
      <div class="panel">
        <h2>${TT.t('{label}: the results', { label: r.label })}</h2>
        <table class="results"><thead><tr><th>${TT.t('Asset')}</th><th>${TT.t('Journal said')}</th><th>${TT.t('Actual')}</th></tr></thead><tbody>${rows}</tbody></table>
        <div class="prow"><span>${TT.t('Net worth')}</span><b>${TT.fmtMoney(r.nwStart)} → ${TT.fmtMoney(r.nwEnd)} <span class="${r.nwReturn >= 0 ? 'up' : 'down'}">(${TT.fmtPct(r.nwReturn)})</span></b></div>
        <div class="prow small dim"><span>${TT.t('Fees {fees} · tax {tax}', { fees: TT.fmtMoney(r.fees), tax: TT.fmtMoney(r.tax) })}</span></div>
        ${run.period.eventLog && run.period.eventLog.length ? `<div class="prow small"><span>${run.period.event.title}</span><span>${run.period.eventLog.join(' · ')}</span></div>` : ''}
        <div class="prow"><span>${TT.t('Paradox')}</span>${r.paradoxParts ? '' : `<b>${r.paradoxBefore.toFixed(0)} → ${r.paradoxAfter.toFixed(0)}</b>`}</div>
        ${TT.UI.paradoxBreakdown(r)}
        <div class="prow small dim"><span>${TT.t('Your positions made {made}; a lucky trader could explain {plausible} (+{tol} tolerance) → +{gain} Paradox.', { made: TT.fmtPct(pg.portfolio), plausible: TT.fmtPct(pg.plausible), tol: TT.fmtNum(TT.CONFIG.paradox.tolerance * run.period.scale, 1), gain: pg.gain.toFixed(0) })}</span></div>
        ${r.notes.map((n) => `<p class="note">${n}</p>`).join('')}
        ${contract}
        ${rewrite}
        ${buffs}
        ${memoryChoice}
        ${outcome}
      </div>`;
  },

  bossIntroPanel() {
    const run = TT.UI.run;
    const era = run.era;
    const k = run.bossKnowledge;
    const mods = run.boss.modifiers.map((id) => (TT.Boss.isKnown(run, id)
      ? `<li><b>${era.boss.modifiers[id].name}</b>: ${era.boss.modifiers[id].desc}</li>`
      : `<li class="dim"><b>▓▓▓▓▓▓</b>: ${TT.t('an unknown threat. Your journal is too smudged to read it.')}</li>`)).join('');
    const extra = k === 'full'
      ? `<p>${TT.t('Thanks to your clear journal, you know more: the crash hits in <b>week {w}</b> ({severity})', { w: run.boss.crashWeek, severity: TT.Boss.severityLabel(run) })}${TT.Boss.has(run, 'bankRun') ? TT.t(', the bank fails in <b>week {w}</b>', { w: run.boss.bankRun.week }) : ''}${TT.Boss.has(run, 'goldCall') ? TT.t(', gold is called in during <b>week {w}</b>', { w: run.boss.goldCall.week }) : ''}.</p>`
      : `<p class="dim">${TT.t("You don't know when it will strike. Threats reveal themselves as they hit.")}</p>`;
    return `
      <div class="panel boss-intro">
        <div class="boss-kicker">${TT.cap(TT.Game.bossMonth(run))} ${era.bossYear}</div>
        <h2 class="boss-name">${TT.Boss.name(run)}</h2>
        <p>${TT.t('The crash is here. It is not the one from the history books.')}</p>
        <ul class="boss-mods">${mods}</ul>
        ${run.boss.ruptureModifier ? `<p class="warn">${TT.t('Your Paradox tore the timeline: the boss gained an extra modifier.')}</p>` : ''}
        ${extra}
        <p>${TT.t('The month is played <b>week by week</b>. Focus for the whole month: {n}.', { n: run.bossFocus })}</p>
        <p class="goal">${TT.t('Finish {month} with at least <b>{threshold}</b>. You have {nw}.', { month: TT.Game.bossMonth(run), threshold: TT.fmtMoney(TT.Game.threshold(run)), nw: TT.fmtMoney(TT.Portfolio.netWorth(run)) })}</p>
        ${TT.UI.positionsSummary()}
        <button class="btn primary" data-action="boss-start">${TT.t('Face it →')}</button>
      </div>`;
  },

  endScreen() {
    const run = TT.UI.run;
    const o = run.outcome;
    const nw = TT.Portfolio.netWorth(run);
    let title;
    let text;
    if (o.win) {
      title = TT.t('You survived {month}', { month: TT.Game.bossMonth(run) });
      text = TT.t('When the dust settles, you are still standing. The journal grows warm in your hands, and the pages turn to a new year: 1987.');
    } else if (o.reason === 'ruin') {
      title = TT.t('Wiped out');
      text = TT.t("Your money is gone. The journal's pages go blank, and the rain washes you back to where you started.");
    } else {
      title = TT.t('Not enough');
      text = TT.t('You needed {money}. The journal closes itself. Somewhere, someone turns back to the first page.', { money: TT.fmtMoney(TT.Game.threshold(run)) });
    }
    const cov = run.covenant;
    let covHtml = '';
    if (cov && o.win) {
      covHtml = o.covenantFulfilled
        ? `<div class="fragment"><div class="cov-title">${TT.t('Covenant fulfilled')}</div>${cov.fragment.map((l, i) => `<p class="${i ? '' : 'handwritten'}">${l}</p>`).join('')}</div>`
        : `<div class="covenant"><div class="cov-title">${TT.t('Covenant broken')}</div><p>${cov.rule} ${TT.t('Your Paradox reached {n}.', { n: run.stats.maxParadox.toFixed(0) })}</p></div>`;
    }
    return `
      <div class="screen end-screen ${o.win ? 'win' : 'lose'}">
        <h1>${title}</h1>
        <p>${text}</p>
        <div class="end-stats">
          <div><span>${TT.t('Final net worth')}</span><b>${TT.fmtMoney(nw)}</b></div>
          <div><span>${TT.t('Peak net worth')}</span><b>${TT.fmtMoney(run.stats.peakNetWorth)}</b></div>
          <div><span>${TT.t('Highest Paradox')}</span><b>${run.stats.maxParadox.toFixed(0)}</b></div>
          <div><span>${TT.t('Contracts')}</span><b>${TT.t('{done} done · {failed} failed', { done: run.stats.contractsDone, failed: run.stats.contractsFailed })}</b></div>
          <div><span>${TT.t('Seed')}</span><b>${run.seed}</b></div>
        </div>
        ${covHtml}
        ${o.win ? `<p class="dim">${TT.t('Act II · 1987 is not in this build yet.')}</p>` : ''}
        <div class="menu"><button class="btn primary" data-action="new-run">${TT.t('Try again')}</button><button class="btn ghost" data-action="title">${TT.t('Title')}</button></div>
      </div>`;
  },

  // Step-by-step Paradox ledger for the period: start, every source, end.
  paradoxBreakdown(r) {
    const parts = r.paradoxParts;
    if (!parts) return '';
    const fmt = (v) => `${v >= 0 ? '+' : '−'}${TT.fmtNum(Math.abs(v), 0)}`;
    const items = [
      [parts.trades, TT.t('Your trades')],
      [parts.refusal, TT.t('Refused both contracts')],
      [parts.other, TT.t('Events')],
      [parts.contract, TT.t('Contract')],
      [parts.decay, (parts.quietMoney ? TT.t('Dissipation (Quiet Money included)') : TT.t('Dissipation')) + (r.kind === 'week' ? ` <span class="dim">${TT.t('· one week = ¼ month')}</span>` : '')],
    ].filter(([v]) => Math.abs(v) >= 0.5);
    const row = (label, value, cls = '') => `<tr class="${cls}"><td>${label}</td><td>${value}</td></tr>`;
    return `<table class="paradox-ledger">
      <tbody>
        ${row(TT.t('Start of period'), TT.fmtNum(r.paradoxBefore, 0), 'dim')}
        ${items.map(([v, label]) => row(label, `<b class="${v > 0 ? 'down' : 'up'}">${fmt(v)}</b>`)).join('')}
        ${row(`<b>${TT.t('End of period')}</b>`, `<b>${TT.fmtNum(r.paradoxAfter, 0)}</b>`, 'total')}
      </tbody>
    </table>`;
  },

  // ---------------- Events ----------------
  startRun() {
    const p = TT.UI.profile;
    const cov = p.settings.covenantActive ? TT.Profile.currentCovenant(p) : null;
    TT.UI.run = TT.Game.newRun(p, { covenant: cov });
    TT.UI.targets = null;
  },

  onClick(ev) {
    const el = ev.target.closest('[data-action]');
    if (!el || el.disabled) return;
    const action = el.dataset.action;
    const arg = el.dataset.arg;
    const run = TT.UI.run;

    switch (action) {
      case 'continue': {
        const saved = TT.Save.load();
        if (saved) {
          TT.UI.run = saved;
          TT.UI.targets = null;
          TT.UI.screen = 'game';
        }
        break;
      }
      case 'new-run':
        if (TT.UI.screen === 'title' && TT.Save.load() && !window.confirm(TT.t('Abandon the run in progress? It cannot be recovered.'))) return;
        TT.Save.clear();
        TT.UI.startRun();
        if (TT.UI.profile.settings.introSeen) TT.UI.screen = 'howto';
        else { TT.UI.screen = 'intro'; TT.UI.introIndex = 0; }
        break;
      case 'replay-intro':
        TT.UI.startRun();
        TT.UI.screen = 'intro';
        TT.UI.introIndex = 0;
        break;
      case 'intro-next':
        if (TT.UI.introIndex < TT.STORY.intro.length - 1) TT.UI.introIndex += 1;
        else TT.UI.finishIntro();
        break;
      case 'intro-skip':
        TT.UI.finishIntro();
        break;
      case 'begin':
        TT.Game.startMonth(run);
        TT.UI.screen = 'game';
        break;
      case 'title':
        TT.UI.screen = 'title';
        break;
      case 'lang':
        TT.UI.setLanguage(arg);
        return;
      case 'focus':
        TT.Journal.act(run, arg, arg === 'compare' ? TT.UI.compareAssets.join(':') : el.dataset.asset);
        break;
      case 'to-contracts':
        TT.Game.toContracts(run);
        break;
      case 'to-trade':
        run.phase = 'trade';
        break;
      case 'contract':
        TT.Game.chooseContract(run, Number(arg));
        break;
      case 'reset-targets':
        TT.UI.targets = null;
        break;
      case 'commit': {
        const plan = TT.Game.commitTrades(run, TT.UI.targets);
        if (!plan.ok) return;
        TT.UI.targets = null;
        break;
      }
      case 'event':
        TT.Game.chooseEvent(run, Number(arg));
        break;
      case 'buff':
        TT.Game.chooseBuff(run, arg);
        break;
      case 'memory':
        TT.Game.chooseBuff(run, 'selectiveMemory', arg);
        break;
      case 'next':
        TT.Game.next(run);
        if (run.phase === 'end') TT.Profile.recordRun(TT.UI.profile, run);
        break;
      case 'boss-start':
        TT.Game.startWeek(run);
        break;
      default:
        return;
    }
    if (TT.UI.screen === 'game') TT.UI.autosave();
    TT.UI.render();
  },

  // Saves after every action. A finished run is removed; failures never block play.
  autosave() {
    try {
      TT.Save.store(TT.UI.run);
    } catch (e) {
      console.warn('Autosave failed:', e);
    }
  },

  // The language is fixed per page load (data is localized at startup), so switching reloads the page.
  // Only reachable from the title screen, so no run in progress is lost.
  setLanguage(lang) {
    if (!TT.LANGUAGES[lang] || lang === TT.lang) return;
    TT.UI.profile.settings.language = lang;
    TT.Profile.save(TT.UI.profile);
    const url = new URL(window.location.href);
    url.searchParams.set('lang', lang);
    window.location.replace(url.href);
  },

  finishIntro() {
    TT.UI.profile.settings.introSeen = true;
    TT.Profile.save(TT.UI.profile);
    TT.UI.screen = 'howto';
  },

  onInput(ev) {
    const el = ev.target;
    if (el.dataset.input !== 'target') return;
    const id = el.dataset.asset;
    const others = Object.entries(TT.UI.targets).filter(([k]) => k !== id).reduce((a, [, v]) => a + v, 0);
    let v = Number(el.value);
    if (v + others > 100) {
      v = Math.max(0, 100 - others);
      el.value = v;
    }
    TT.UI.targets[id] = v;
    TT.UI.updateTrade();
  },

  onChange(ev) {
    const el = ev.target;
    if (el.dataset.change === 'compare') {
      TT.UI.compareAssets[Number(el.dataset.index)] = el.value;
      TT.UI.render();
      return;
    }
    if (el.dataset.change === 'covenant') {
      TT.UI.profile.settings.covenantActive = el.checked;
      TT.Profile.save(TT.UI.profile);
      TT.UI.render();
    }
  },
};
