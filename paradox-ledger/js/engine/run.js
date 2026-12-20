// Run state machine. The UI only calls these functions and renders run.phase.
// Phases: journal → contract → trade → event → result (→ next period) ... bossIntro → journal → trade → result ... → end
window.TT = window.TT || {};

TT.MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

TT.Game = {
  hasBuff(run, id) {
    return run.buffs.includes(id);
  },

  whisper(run, key) {
    if (run.whispersUsed[key]) return;
    run.whispersUsed[key] = true;
    run.pendingWhispers.push(TT.STORY.whispers[key]);
  },

  // Display name of the act's m-th month, localized. The era keeps English month names for the arithmetic.
  monthName(run, m) {
    const N = TT.CONFIG.monthsPerAct;
    const bossIdx = TT.MONTH_NAMES.indexOf(run.era.bossMonthName);
    return TT.t(TT.MONTH_NAMES[(((bossIdx - (N - m)) % 12) + 12) % 12]);
  },

  bossMonth(run) {
    return TT.t(run.era.bossMonthName);
  },

  // opts.modifiers / opts.buffs are the hook for future meta-progression (starting kits, unlocks...).
  newRun(profile, opts = {}) {
    const cfg = TT.CONFIG;
    const seed = opts.seed != null ? opts.seed : cfg.seed != null ? cfg.seed : TT.randomSeed();
    const rng = TT.makeRng(seed);
    const era = TT.ERAS[opts.era || 1929];
    const rngs = { history: rng.fork(), boss: rng.fork(), noise: rng.fork(), journal: rng.fork(), events: rng.fork(), misc: rng.fork() };

    const run = {
      seed,
      era,
      act: 1,
      month: 0,
      rngs,
      cash: cfg.startingCash,
      positions: {},
      prices: Object.fromEntries(era.assets.map((a) => [a.id, a.price])),
      paradox: 0,
      buffs: (opts.buffs || []).slice(),
      modifiers: { forceFirstContract: false, ...(opts.modifiers || {}) },
      history: TT.Market.generateHistory(era, rngs.history, cfg.monthsPerAct - 1),
      boss: TT.Boss.generate(era, rngs.boss, cfg),
      bossKnowledge: 'none',
      bossWeek: 0,
      bossFocus: 0,
      eventDeck: rngs.events.shuffle(era.events.map((e) => e.id)),
      pendingWhispers: [],
      whispersUsed: {},
      covenant: opts.covenant || null,
      insuranceUsed: false,
      patientPeriods: 0,
      memory: null,
      nextMonthFreeTrades: false,
      stats: { maxParadox: 0, contractsDone: 0, contractsFailed: 0, trades: 0, peakNetWorth: cfg.startingCash },
      reports: [],
      phase: 'start',
      period: null,
      outcome: null,
    };
    return run;
  },

  threshold(run) {
    return TT.CONFIG.boss.thresholds[run.era.id];
  },

  // ---------- Regular months ----------
  startMonth(run) {
    const cfg = TT.CONFIG;
    run.month += 1;
    if (run.month === cfg.monthsPerAct) return TT.Game.startBoss(run);

    const hm = run.history.months[run.month - 1];
    const tier = TT.Paradox.tier(run);
    if (tier.index >= 4 && run.rngs.misc.chance(cfg.paradox.brokenCorrelationChance)) {
      const asset = run.rngs.misc.pick(run.era.assets.filter((a) => a.kind === 'stock' || a.kind === 'bond'));
      const driver = TT.Market.dominantDriver(asset, hm.drivers);
      if (driver) hm.broken = { asset: asset.id, driver };
    }

    const clarity = TT.Paradox.clarity(run);
    const mid = Math.ceil(cfg.monthsPerAct / 2);
    if (run.month === mid && clarity >= cfg.boss.glimpseClarity && run.bossKnowledge === 'none') run.bossKnowledge = 'glimpse';
    if (run.month === cfg.monthsPerAct - 1) {
      if (clarity >= cfg.boss.fullPreviewClarity) run.bossKnowledge = 'full';
      TT.Game.whisper(run, 'bossAhead');
    }
    if (run.month >= 3 && run.paradox < 10) TT.Game.whisper(run, 'quiet');
    if (run.month === 4 && tier.index === 0) TT.Game.whisper(run, 'pageFour');
    if (run.paradox >= 70) TT.Game.whisper(run, 'highParadox');

    run.period = TT.Game.makePeriod(run, {
      kind: 'month',
      index: run.month,
      label: `${TT.cap(TT.Game.monthName(run, run.month))} ${run.era.bossYear}`,
      drivers: hm.drivers,
      twist: hm.twist,
      truth: TT.Market.expectedReturns(run.era, hm.drivers, 1, hm.broken, null, hm.idio),
      believed: TT.Market.expectedReturns(run.era, hm.drivers, 1, null, null, hm.idio),
      scale: 1,
      focus: cfg.focusPerMonth + (TT.Game.hasBuff(run, 'wireService') ? 1 : 0),
      freeTrades: run.nextMonthFreeTrades,
    });
    run.nextMonthFreeTrades = false;
    run.period.offers = TT.Contracts.generate(run);
    run.phase = 'journal';
  },

  makePeriod(run, base) {
    // Instability: the higher the paradox, the more reality strays from what the page says.
    const sd = run.paradox * TT.CONFIG.paradox.instability * Math.sqrt(base.scale);
    const truth = { ...base.truth };
    if (sd > 0) {
      for (const a of run.era.assets) if (a.kind !== 'cash' && a.kind !== 'gold') truth[a.id] += run.rngs.misc.normal(0, sd);
    }
    const period = {
      ...base,
      core: base.truth,
      truth,
      rng: run.rngs.journal.fork(),
      realized: 0,
      realizedLoss: 0,
      fees: 0,
      trades: 0,
      sellLocked: false,
      contract: null,
      offers: null,
      event: null,
      eventLog: [],
      nwStart: TT.Portfolio.netWorth(run),
      paradoxStart: run.paradox,
      weightsAfterTrade: null,
    };
    run.period = period;
    period.page = TT.Journal.build(run, period, period.rng);
    if (run.memory && run.memory.remaining > 0) run.memory.remaining -= 1;
    return period;
  },

  toContracts(run) {
    run.phase = 'contract';
  },

  chooseContract(run, index) {
    const p = run.period;
    if (run.phase !== 'contract') return false;
    if (index >= 0) {
      if (!Number.isInteger(index) || !p.offers[index]) return false;
      if (run.modifiers.forceFirstContract && index !== 0) return false;
      p.contract = p.offers[index];
      const def = TT.CONTRACTS[p.contract.id];
      if (def.onChoose) def.onChoose(run);
    } else {
      if (index !== -1) return false;
      if (run.modifiers.forceFirstContract) return false;
      TT.Paradox.add(run, TT.CONFIG.contracts.refusalParadox);
      p.refusedContract = true;
    }
    run.phase = 'trade';
    return true;
  },

  commitTrades(run, targets) {
    const p = run.period;
    const plan = TT.Portfolio.execute(run, targets);
    if (!plan.ok) return plan;
    run.stats.trades += plan.tradeCount;
    p.weightsAfterTrade = TT.Portfolio.weights(run);
    p.maxPositionWeight = Math.max(0, ...run.era.assets.filter((a) => a.kind !== 'cash').map((a) => p.weightsAfterTrade[a.id]));

    if (p.kind === 'month' && run.eventDeck.length && run.rngs.events.chance(0.75)) {
      const id = run.eventDeck.shift();
      p.event = run.era.events.find((e) => e.id === id);
      run.phase = 'event';
    } else {
      TT.Game.resolve(run);
    }
    return plan;
  },

  applyEffects(run, effects, log) {
    const nw = TT.Portfolio.netWorth(run);
    if (effects.cash) {
      run.cash = Math.max(0, run.cash + effects.cash);
      log.push(TT.t('{money} cash', { money: `${effects.cash > 0 ? '+' : ''}${TT.fmtMoney(effects.cash)}` }));
    }
    if (effects.cashPct) {
      const amount = run.cash * effects.cashPct;
      run.cash += amount;
      log.push(TT.t('{money} cash', { money: TT.fmtMoney(amount) }));
    }
    if (effects.paradox) {
      TT.Paradox.add(run, effects.paradox);
      log.push(TT.t('{n} Paradox', { n: `${effects.paradox > 0 ? '+' : ''}${effects.paradox}` }));
    }
    if (effects.paradoxChance) {
      const [p, amount] = effects.paradoxChance;
      if (run.rngs.events.chance(p)) TT.Game.applyEffects(run, { paradox: amount }, log);
      else log.push(TT.t('Nothing happens.'));
    }
    if (effects.gamble) {
      const win = run.rngs.events.chance(effects.gamble.p);
      log.push(TT.t(win ? 'Luck is with you.' : 'Luck turns its back.'));
      TT.Game.applyEffects(run, win ? effects.gamble.win : effects.gamble.lose, log);
    }
    if (effects.whisper) TT.Game.whisper(run, effects.whisper);
    if (effects.freeTradesNextMonth) {
      run.nextMonthFreeTrades = true;
      log.push(TT.t('No fees next month.'));
    }
    return nw;
  },

  chooseEvent(run, index) {
    const p = run.period;
    const choice = p.event.choices[index];
    p.eventChoice = choice.label;
    TT.Game.applyEffects(run, choice.effects, p.eventLog);
    TT.Game.resolve(run);
  },

  // ---------- Resolution (months and boss weeks) ----------
  resolve(run) {
    const cfg = TT.CONFIG;
    const p = run.period;
    const isWeek = p.kind === 'week';
    const weights = p.weightsAfterTrade || TT.Portfolio.weights(run);
    const nwBeforeMoves = TT.Portfolio.netWorth(run);

    let noise = cfg.noise * (TT.Game.hasBuff(run, 'steadyHands') ? 0.25 : 1);
    if (isWeek) noise *= 0.5;
    const actual = TT.Market.realize(run.era, p.truth, noise, run.rngs.noise);
    TT.Portfolio.applyReturns(run, actual);

    const report = { label: p.label, kind: p.kind, actual, journal: p.page, notes: [] };
    // Refusals are shown in the Paradox breakdown of the results screen.

    if (isWeek && TT.Boss.has(run, 'bankRun') && run.bossWeek === run.boss.bankRun.week) {
      const lost = run.cash * run.boss.bankRun.loss;
      run.cash -= lost;
      TT.Boss.reveal(run, 'bankRun');
      report.notes.push(TT.t('The Bank of United States closes its doors. You lose {money} of your deposits.', { money: TT.fmtMoney(lost) }));
    }
    if (isWeek && TT.Boss.has(run, 'goldCall') && run.bossWeek === run.boss.goldCall.week) {
      TT.Boss.reveal(run, 'goldCall');
      report.notes.push(TT.t('The Treasury calls in private gold at a {n}% discount.', { n: run.boss.goldCall.loss }));
    }
    if (isWeek && run.bossWeek === run.boss.crashWeek) {
      if (TT.Boss.has(run, 'bondPanic')) report.notes.push(TT.t('Rates spike in the panic. Bonds burn with everything else.'));
      if (TT.Boss.has(run, 'marginCascade')) report.notes.push(TT.t('Margin calls cascade. Speculative stocks are dumped at any price.'));
      TT.Boss.reveal(run, 'bondPanic');
      TT.Boss.reveal(run, 'marginCascade');
    }
    if (isWeek && TT.Boss.has(run, 'deadCatBounce') && run.bossWeek === run.boss.crashWeek + 1) {
      TT.Boss.reveal(run, 'deadCatBounce');
    }

    const nwAfterMoves = TT.Portfolio.netWorth(run);
    const moveLoss = (nwAfterMoves - nwBeforeMoves) / nwBeforeMoves;
    if (moveLoss < -cfg.rewards.insuranceThreshold - 1e-10 && TT.Game.hasBuff(run, 'insurance') && !run.insuranceUsed) {
      const rewards = cfg.rewards;
      const refund = nwBeforeMoves * Math.min(rewards.insuranceMaxPayout, (-rewards.insuranceThreshold - moveLoss) * rewards.insuranceCoverage);
      run.cash += refund;
      run.insuranceUsed = true;
      report.notes.push(TT.t('Your Insurance Policy pays out {money}.', { money: TT.fmtMoney(refund) }));
    }

    const tax = Math.max(0, p.realized) * cfg.taxRate;
    run.cash = Math.max(0, run.cash - tax);
    report.tax = tax;
    report.fees = p.fees;
    report.realized = p.realized;

    if (TT.Game.hasBuff(run, 'patientCapital')) {
      run.patientPeriods = p.trades === 0 ? run.patientPeriods + 1 : 0;
      if (run.patientPeriods >= cfg.rewards.patientPeriods) {
        const bonus = TT.Portfolio.netWorth(run) * cfg.rewards.patientCashPct / 100;
        run.cash += bonus;
        run.patientPeriods = 0;
        report.notes.push(TT.t('Patient Capital pays {money}.', { money: TT.fmtMoney(bonus) }));
      } else {
        report.notes.push(TT.t('Patient Capital: {n}/{max} consecutive periods without trades.', { n: run.patientPeriods, max: cfg.rewards.patientPeriods }));
      }
    }
    if (TT.Game.hasBuff(run, 'diversification')) {
      const closingWeights = TT.Portfolio.weights(run);
      const diversified = run.era.assets.filter((a) => a.kind !== 'cash' && closingWeights[a.id] >= 15 && closingWeights[a.id] <= 35);
      if (diversified.length >= 3) {
        const bonus = TT.Portfolio.netWorth(run) * cfg.rewards.diversificationCashPct / 100;
        run.cash += bonus;
        report.notes.push(TT.t('Diversification Clause pays {money}.', { money: TT.fmtMoney(bonus) }));
      }
    }
    const nwEnd = TT.Portfolio.netWorth(run);
    report.nwStart = p.nwStart;
    report.nwEnd = nwEnd;
    report.nwReturn = ((nwEnd - p.nwStart) / p.nwStart) * 100;
    run.stats.peakNetWorth = Math.max(run.stats.peakNetWorth, nwEnd);

    // Paradox
    const paradoxBefore = run.paradox;
    const pg = TT.Paradox.gain(run, weights, actual, p.scale);
    const decay = (cfg.paradox.decayPerMonth + (TT.Game.hasBuff(run, 'quietMoney') ? 5 : 0)) * p.scale;
    report.paradoxGain = pg;
    let paradoxChange = pg.gain;
    let contractParadox = 0;
    if (pg.gain >= 10) TT.Game.whisper(run, 'firstGreed');
    if ((p.maxPositionWeight || 0) > 60) TT.Game.whisper(run, 'allIn');

    // Contract
    if (p.contract) {
      const def = TT.CONTRACTS[p.contract.id];
      const ok = def.check(run, {
        nwReturn: report.nwReturn, trades: p.trades,
        maxPositionWeight: p.maxPositionWeight || 0, weightsAfterTrade: weights,
        closingWeights: TT.Portfolio.weights(run), realizedLoss: p.realizedLoss,
        projectedParadox: Math.max(0, Math.min(cfg.paradox.max, paradoxBefore + pg.gain - decay)),
      }, p.contract.params);
      report.contract = { ...p.contract, success: ok };
      if (ok) {
        run.stats.contractsDone += 1;
        contractParadox += TT.Game.grantReward(run, p.contract.reward, report);
      } else {
        run.stats.contractsFailed += 1;
        if (run.rngs.misc.chance(cfg.contracts.failPenaltyChance)) {
          contractParadox += cfg.contracts.failPenalty;
          TT.Game.whisper(run, 'failPenalty');
          report.notes.push(TT.t('Someone noticed your failure. +{n} Paradox.', { n: cfg.contracts.failPenalty }));
        }
      }
    }

    // Clamp only after gains, contract effects and decay have been combined.
    paradoxChange += contractParadox;
    TT.Paradox.add(run, paradoxChange - decay);
    // Report the whole period: refusals and events add Paradox before settlement.
    const paradoxStart = p.paradoxStart != null ? p.paradoxStart : paradoxBefore;
    const refusal = p.refusedContract ? cfg.contracts.refusalParadox : 0;
    report.paradoxBefore = paradoxStart;
    report.paradoxAfter = run.paradox;
    report.paradoxParts = {
      trades: pg.gain,
      refusal,
      other: paradoxBefore - paradoxStart - refusal,
      contract: contractParadox,
      decay: -decay,
      quietMoney: TT.Game.hasBuff(run, 'quietMoney'),
    };

    // The future rewrites itself
    const future = { months: run.history.months.concat(run.boss.weeks) };
    const changed = TT.Market.drift(future, p.index, pg.gain, run.rngs.misc, cfg.paradox.driftPerPoint);
    report.rewritten = changed.map((i) => (i >= 100 ? TT.t('{month} week {w}', { month: TT.cap(TT.Game.bossMonth(run)), w: i - 100 }) : TT.cap(TT.Game.monthName(run, i))));

    run.reports.push(report);
    run.lastReport = report;
    run.phase = 'result';

    if (nwEnd < cfg.ruinLine) {
      run.outcome = { win: false, reason: 'ruin' };
    } else if (isWeek && run.bossWeek === cfg.boss.weeks) {
      TT.Game.finishAct(run);
    }
  },

  // Returns the Paradox adjustment for the end-of-period settlement.
  grantReward(run, reward, report) {
    if (reward.type === 'buff') {
      const pool = Object.keys(TT.BUFFS).filter((id) => !run.buffs.includes(id));
      if (pool.length) {
        report.buffChoices = run.rngs.misc.shuffle(pool).slice(0, 3);
        return 0;
      }
      reward = { type: 'cashPct', amount: 1.5 };
    }
    if (reward.type === 'paradox') {
      report.notes.push(TT.t('Contract reward: {n} Paradox.', { n: reward.amount }));
      return reward.amount;
    } else if (reward.type === 'cashPct') {
      const amount = (TT.Portfolio.netWorth(run) * reward.amount) / 100;
      run.cash += amount;
      report.notes.push(TT.t('Contract reward: +{money}.', { money: TT.fmtMoney(amount) }));
    } else if (reward.type === 'paradoxCash') {
      run.cash += reward.cash;
      report.notes.push(TT.t('Contract reward: {n} Paradox and +{money}.', { n: reward.paradox, money: TT.fmtMoney(reward.cash) }));
      return reward.paradox;
    }
    return 0;
  },

  chooseBuff(run, id, asset) {
    const r = run.lastReport;
    if (!r.buffChoices || !r.buffChoices.includes(id)) return;
    if (id === 'selectiveMemory') {
      if (!asset) { r.memoryPending = true; return; }
      if (!run.era.assets.some((a) => a.id === asset && a.kind !== 'cash')) return;
      run.memory = { asset, remaining: TT.CONFIG.rewards.memoryPeriods };
    }
    r.memoryPending = false;
    run.buffs.push(id);
    r.buffChosen = id;
    r.buffChoices = null;
  },

  next(run) {
    if (run.outcome) {
      run.phase = 'end';
      return;
    }
    if (run.period && run.period.kind === 'week') TT.Game.startWeek(run);
    else TT.Game.startMonth(run);
  },

  // ---------- Boss ----------
  startBoss(run) {
    if (TT.Paradox.tier(run).id === 'rupture') run.boss.ruptureModifier = TT.Boss.addRuptureModifier(run, run.rngs.boss);
    run.bossFocus = TT.CONFIG.focusPerMonth + (TT.Game.hasBuff(run, 'wireService') ? 1 : 0);
    run.bossWeek = 0;
    run.period = { kind: 'bossIntro', label: `${TT.cap(TT.Game.bossMonth(run))} ${run.era.bossYear}` };
    run.phase = 'bossIntro';
  },

  startWeek(run) {
    if (run.period && run.period.kind === 'week') run.bossFocus = run.period.focus;
    run.bossWeek += 1;
    const w = run.bossWeek;
    const wk = run.boss.weeks[w - 1];
    const tier = TT.Paradox.tier(run);
    if (tier.index >= 4 && run.rngs.misc.chance(TT.CONFIG.paradox.brokenCorrelationChance)) {
      const asset = run.rngs.misc.pick(run.era.assets.filter((a) => a.kind === 'stock' || a.kind === 'bond'));
      const driver = TT.Market.dominantDriver(asset, wk.drivers);
      if (driver) wk.broken = { asset: asset.id, driver };
    }
    const extras = TT.Boss.extras(run, w);
    TT.Game.makePeriod(run, {
      kind: 'week',
      index: wk.index,
      label: TT.t('{month} {year} · Week {w}', { month: TT.cap(TT.Game.bossMonth(run)), year: run.era.bossYear, w }),
      drivers: wk.drivers,
      twist: null,
      truth: TT.Market.expectedReturns(run.era, wk.drivers, 0.25, wk.broken, extras),
      believed: TT.Market.expectedReturns(run.era, wk.drivers, 0.25, null, extras),
      scale: 0.25,
      focus: run.bossFocus,
      freeTrades: false,
    });
    run.period.sellLocked = TT.Boss.has(run, 'liquidityFreeze') && run.boss.freezeWeeks.includes(w);
    if (run.period.sellLocked) TT.Boss.reveal(run, 'liquidityFreeze');
    run.phase = 'journal';
  },

  finishAct(run) {
    const nw = TT.Portfolio.netWorth(run);
    const win = nw >= TT.Game.threshold(run);
    run.outcome = { win, reason: win ? 'cleared' : 'threshold', netWorth: nw };
    if (win && run.covenant) run.outcome.covenantFulfilled = run.covenant.check(run);
  },
};
