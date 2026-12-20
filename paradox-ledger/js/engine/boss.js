// The boss month: a crash played week by week, built from a random set of era modifiers.
window.TT = window.TT || {};

TT.Boss = {
  generate(era, rng, cfg) {
    const b = era.boss;
    const severity = rng.range(b.severity[0], b.severity[1]);
    const modifiers = rng.shuffle(Object.keys(b.modifiers)).slice(0, cfg.boss.modifiersCount);
    const has = (id) => modifiers.includes(id);
    const weeksCount = cfg.boss.weeks;
    const crashWeek = has('deadCatBounce') ? rng.int(1, Math.max(1, weeksCount - 2)) : rng.int(1, Math.max(1, weeksCount - 1));

    const scaled = (v, k) => Object.fromEntries(Object.entries(v).map(([id, x]) => [id, x * k]));
    const weeks = [];
    for (let w = 1; w <= weeksCount; w++) {
      let drivers;
      if (w < crashWeek) drivers = { ...b.calmWeek };
      else if (w === crashWeek) drivers = scaled(b.crashWeek, severity);
      else drivers = { ...b.afterCrashWeek };

      if (has('deadCatBounce')) {
        if (w === crashWeek + 1) drivers = { sentiment: 2.6, credit: 1.2, earnings: 0, rates: -0.5 };
        if (w === weeksCount && w > crashWeek + 1) drivers = scaled(b.crashWeek, severity * 0.8);
      }
      if (has('bondPanic') && w === crashWeek) drivers.rates = (drivers.rates || 0) + 5;
      for (const id of Object.keys(drivers)) drivers[id] += rng.normal(0, 0.3);
      weeks.push({ index: 100 + w, drivers, broken: null });
    }

    return {
      modifiers,
      revealed: [], // modifiers witnessed or discovered through investigation
      tracedTimings: [],
      severity,
      crashWeek,
      weeks,
      bankRun: { week: rng.int(crashWeek, weeksCount), loss: rng.range(0.4, 0.7) },
      goldCall: { week: rng.int(1, weeksCount), loss: 30 },
      freezeWeeks: [1, 2],
    };
  },

  name(run) {
    const primary = run.boss.modifiers[0];
    return TT.Boss.isKnown(run, primary) ? run.era.boss.modifiers[primary].name : TT.t('The Crash');
  },

  has(run, id) {
    return run.boss.modifiers.includes(id);
  },

  // What the player knows: everything with a full preview, the primary modifier with a glimpse,
  // plus every modifier already witnessed.
  isKnown(run, id) {
    if (!TT.Boss.has(run, id)) return false;
    if (run.bossKnowledge === 'full') return true;
    if (run.bossKnowledge === 'glimpse' && id === run.boss.modifiers[0]) return true;
    return run.boss.revealed.includes(id);
  },

  reveal(run, id) {
    if (TT.Boss.has(run, id) && !run.boss.revealed.includes(id)) run.boss.revealed.push(id);
  },

  timing(run, id) {
    if (id === 'bankRun') return TT.t('Bank failure: week {w}.', { w: run.boss.bankRun.week });
    if (id === 'goldCall') return TT.t('Gold call: week {w}.', { w: run.boss.goldCall.week });
    if (id === 'liquidityFreeze') return TT.t('Sell orders are frozen in weeks {a} and {b}.', { a: run.boss.freezeWeeks[0], b: run.boss.freezeWeeks[1] });
    if (id === 'deadCatBounce') return TT.t('Rebound: week {w}. A second crash can follow in the final week.', { w: run.boss.crashWeek + 1 });
    return TT.t('The threat strikes with the crash in week {w}.', { w: run.boss.crashWeek });
  },

  traceTarget(run) {
    if (run.bossKnowledge === 'full') return null;
    return run.boss.modifiers.find((id) => TT.Boss.isKnown(run, id) && !run.boss.tracedTimings.includes(id)) ||
      run.boss.modifiers.find((id) => !TT.Boss.isKnown(run, id)) || null;
  },

  // Rupture at the start of the boss adds one more modifier.
  addRuptureModifier(run, rng) {
    const rest = Object.keys(run.era.boss.modifiers).filter((id) => !run.boss.modifiers.includes(id));
    if (!rest.length) return null;
    const id = rng.pick(rest);
    run.boss.modifiers.push(id);
    // Late-added modifiers that change drivers are applied to the crash week.
    const crash = run.boss.weeks[run.boss.crashWeek - 1];
    if (id === 'bondPanic') crash.drivers.rates += 5;
    return id;
  },

  // Per-asset return adjustments for a week (Margin Man, Gold Call).
  extras(run, week) {
    const out = {};
    if (TT.Boss.has(run, 'marginCascade') && week === run.boss.crashWeek) {
      for (const a of run.era.assets) if (a.speculative) out[a.id] = (r) => (r < 0 ? r * 1.5 : r);
    }
    if (TT.Boss.has(run, 'goldCall') && week === run.boss.goldCall.week) {
      for (const a of run.era.assets) if (a.kind === 'gold') out[a.id] = (r) => r - run.boss.goldCall.loss;
    }
    return Object.keys(out).length ? out : null;
  },

  severityLabel(run) {
    const s = run.boss.severity;
    return TT.t(s < 0.95 ? 'Severe' : s < 1.15 ? 'Brutal' : 'Catastrophic');
  },
};
