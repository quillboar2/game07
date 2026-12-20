// Monthly obligations. Offers use readable forecasts and current holdings, never hidden future returns.
window.TT = window.TT || {};

TT.CONTRACTS = {
  profit: {
    category: 'Profit',
    make(run, est) {
      const known = Object.values(est).filter((v) => v !== null);
      const best = known.length ? Math.max(...known) : 4;
      return { target: Math.max(4, Math.floor(best * 0.85)) };
    },
    eligible: (run, est) => Object.values(est).some((v) => v !== null && v >= 5),
    text: (p) => TT.t('Grow your net worth by at least {target}% this month.', p),
    check: (run, r, p) => r.nwReturn >= p.target,
    reward: { type: 'buff' },
  },
  observer: {
    category: 'Observer',
    make: () => ({}),
    text: () => TT.t('Pay for your disguise. End the month with a net loss between 1% and 3%.'),
    check: (run, r) => r.nwReturn >= -3 && r.nwReturn <= -1,
    eligible: (run, est) => Object.values(est).some((v) => v !== null && v <= -1),
    reward: { type: 'paradox', amount: -20 },
    onChoose: (run) => TT.Game.whisper(run, 'observer'),
  },
  discipline: {
    category: 'Discipline',
    make: () => ({ cap: 25, invested: 75 }),
    text: (p) => TT.t('Invest at least {invested}% outside cash, with no holding above {cap}%, both after trading and at month end.', p),
    check: (run, r, p) => [r.weightsAfterTrade, r.closingWeights].every((w) => (w.cash || 0) <= 100 - p.invested + 0.01 && run.era.assets.filter((a) => a.kind !== 'cash').every((a) => (w[a.id] || 0) <= p.cap + 0.01)),
    reward: { type: 'buff' },
  },
  stillHands: {
    category: 'Discipline',
    make: () => ({}),
    text: () => TT.t('Make no trades this month, despite holding a forecast loser. Your opening portfolio must be at least 70% invested outside cash.'),
    eligible: (run, est) => TT.Portfolio.weights(run).cash <= 30 && run.era.assets.some((a) => a.kind !== 'cash' && TT.Portfolio.weights(run)[a.id] >= 20 && est[a.id] !== null && est[a.id] < 0),
    check: (run, r) => r.trades === 0,
    reward: { type: 'cashPct', amount: 1.5 },
  },
  audit: {
    category: 'Audit',
    make: () => ({ min: 60 }),
    text: (p) => TT.t('The bank is auditing you. Keep at least {min}% in Treasury bonds after trading and at month end.', p),
    check: (run, r, p) => (r.weightsAfterTrade.bonds || 0) >= p.min - 0.01 && (r.closingWeights.bonds || 0) >= p.min - 0.01,
    reward: { type: 'paradoxCash', paradox: -10, cash: 300 },
  },
  dryPowder: {
    category: 'Reserve',
    make: () => ({ min: 50 }),
    text: (p) => TT.t('Keep at least {min}% in cash and at least 30% in stocks, after trading and at month end.', p),
    check: (run, r, p) => [r.weightsAfterTrade, r.closingWeights].every((w) => (w.cash || 0) >= p.min &&
      run.era.assets.filter((a) => a.kind === 'stock').reduce((sum, a) => sum + (w[a.id] || 0), 0) >= 30),
    reward: { type: 'buff' },
  },
  takeLoss: {
    category: 'Sacrifice',
    make: (run) => ({ min: Math.max(50, Math.ceil(TT.Portfolio.netWorth(run) * 0.005)) }),
    eligible(run) {
      const available = Object.entries(run.positions).reduce((sum, [id, pos]) => sum + Math.max(0, pos.basis - TT.Portfolio.value(run, id)), 0);
      return available >= Math.max(50, Math.ceil(TT.Portfolio.netWorth(run) * 0.005));
    },
    text: (p) => TT.t('Sell underwater positions to realize at least {money} in losses this month.', { money: TT.fmtMoney(p.min) }),
    check: (run, r, p) => r.realizedLoss >= p.min - 0.01,
    reward: { type: 'buff' },
  },
  changeMind: {
    category: 'Sacrifice',
    eligible: (run) => TT.Contracts.largestHolding(run) !== null,
    make(run) {
      const asset = TT.Contracts.largestHolding(run);
      return { asset, units: run.positions[asset].units };
    },
    text: (p) => TT.t('Sell at least half your opening units of {asset}. Still hold no more than half at month end.', { asset: TT.Contracts.assetName(p.asset) }),
    check: (run, r, p) => (run.positions[p.asset] ? run.positions[p.asset].units : 0) <= p.units / 2 + 1e-8,
    reward: { type: 'buff' },
  },
  conviction: {
    category: 'Risk',
    eligible: (run, est) => TT.Contracts.fallingAssets(run, est).length > 0,
    make: (run, est) => ({ asset: run.period.rng.pick(TT.Contracts.fallingAssets(run, est)).id, min: 50 }),
    text: (p) => TT.t('Commit at least {min}% to {asset}, despite its negative forecast. Maintain that weight through month end.', { min: p.min, asset: TT.Contracts.assetName(p.asset) }),
    check: (run, r, p) => (r.weightsAfterTrade[p.asset] || 0) >= p.min && (r.closingWeights[p.asset] || 0) >= p.min,
    reward: { type: 'buff' },
  },
  againstPage: {
    category: 'Risk',
    eligible: (run, est) => TT.Contracts.fallingAssets(run, est).length > 0,
    make: (run, est) => ({ asset: run.period.rng.pick(TT.Contracts.fallingAssets(run, est)).id, min: 30 }),
    text: (p) => TT.t('Hold at least {min}% in {asset}, which the page predicts will fall, after trading and at month end.', { min: p.min, asset: TT.Contracts.assetName(p.asset) }),
    check: (run, r, p) => (r.weightsAfterTrade[p.asset] || 0) >= p.min && (r.closingWeights[p.asset] || 0) >= p.min,
    reward: { type: 'paradoxCash', paradox: -8, cash: 200 },
  },
  quietExit: {
    category: 'Observer',
    eligible: (run, est) => run.paradox >= 8 && TT.Game.hasBuff(run, 'quietMoney') && Object.values(est).some((v) => v !== null && v <= -0.5),
    make: (run) => ({ start: run.paradox, drop: 8 }),
    text: (p) => TT.t('Accept a net loss of at least 0.5% and end with Paradox at least {drop} below the {start} recorded when offered. Contract rewards do not count.', { drop: p.drop, start: p.start.toFixed(0) }),
    check: (run, r, p) => r.nwReturn <= -0.5 && r.projectedParadox <= p.start - p.drop + 1e-8,
    reward: { type: 'buff' },
  },
  noSafeHarbor: {
    category: 'Risk',
    make: () => ({ min: 95 }),
    text: (p) => TT.t('Hold no bonds or gold, and keep at least {min}% in stocks after trading and at month end.', p),
    check: (run, r, p) => [r.weightsAfterTrade, r.closingWeights].every((w) =>
      (w.bonds || 0) < 0.01 && (w.gold || 0) < 0.01 &&
      run.era.assets.filter((a) => a.kind === 'stock').reduce((sum, a) => sum + (w[a.id] || 0), 0) >= p.min),
    reward: { type: 'buff' },
  },
};

TT.Contracts = {
  assetName(id) {
    return TT.ERAS[1929].assets.find((a) => a.id === id).name;
  },

  fallingAssets(run, est) {
    return run.era.assets.filter((a) => a.kind !== 'cash' && est[a.id] !== null && est[a.id] <= -1);
  },

  largestHolding(run) {
    const weights = TT.Portfolio.weights(run);
    const assets = run.era.assets.filter((a) => a.kind !== 'cash' && weights[a.id] >= 20);
    assets.sort((a, b) => weights[b.id] - weights[a.id]);
    return assets.length ? assets[0].id : null;
  },

  rewardText(reward) {
    switch (reward.type) {
      case 'buff': return TT.t('Choose 1 of 3 buffs');
      case 'paradox': return TT.t('{n} Paradox', { n: reward.amount });
      case 'cashPct': return TT.t('+{n}% of net worth in cash', { n: TT.fmtNum(reward.amount, 1) });
      case 'paradoxCash': return TT.t('{n} Paradox and +{money}', { n: reward.paradox, money: TT.fmtMoney(reward.cash) });
      default: return '';
    }
  },

  generate(run) {
    const est = TT.Journal.estimates(run);
    const rng = run.period.rng;

    const ids = rng.shuffle(Object.keys(TT.CONTRACTS)).filter((id) =>
      !TT.CONTRACTS[id].eligible || TT.CONTRACTS[id].eligible(run, est));
    return ids.slice(0, TT.CONFIG.contracts.offered).map((id) => {
      const def = TT.CONTRACTS[id];
      const params = def.make(run, est);
      return { id, params, cls: def.category.toLowerCase(), category: TT.t(def.category), text: def.text(params), reward: def.reward };
    });
  },
};
