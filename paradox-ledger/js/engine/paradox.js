// Paradox: the cost of using knowledge of the future.
window.TT = window.TT || {};

TT.Paradox = {
  // Journal tier, after buffs. Second Sight reads as if paradox were 20 lower.
  tier(run, paradox = run.paradox) {
    const effective = TT.Game.hasBuff(run, 'secondSight') ? paradox - 20 : paradox;
    const tiers = TT.CONFIG.paradox.tiers;
    const index = tiers.findIndex((t) => effective < t.below);
    return { ...tiers[index], index };
  },

  clarity(run) {
    return TT.CONFIG.paradox.max - run.paradox;
  },

  // The return an ordinary, lucky trader could have made this period.
  plausibleReturn(run, returns) {
    const stocks = run.era.assets.filter((a) => a.kind === 'stock');
    const stockAvg = stocks.reduce((s, a) => s + returns[a.id], 0) / stocks.length;
    const safe = run.era.assets.filter((a) => a.kind !== 'stock').map((a) => returns[a.id]);
    return Math.max(stockAvg, ...safe);
  },

  // Gain = (portfolio return − plausible return − tolerance) × gainPerPoint, scaled for the period length.
  gain(run, weights, returns, scale = 1) {
    const cfg = TT.CONFIG.paradox;
    let portfolio = 0;
    for (const [id, w] of Object.entries(weights)) portfolio += (w / 100) * (returns[id] || 0);
    const plausible = TT.Paradox.plausibleReturn(run, returns);
    const excess = portfolio - plausible - cfg.tolerance * scale;
    let g = Math.max(0, excess) * cfg.gainPerPoint;
    if (TT.Game.hasBuff(run, 'lowProfile')) g *= 0.7;
    return { gain: g, portfolio, plausible, excess };
  },

  add(run, amount) {
    run.paradox = Math.max(0, Math.min(TT.CONFIG.paradox.max, run.paradox + amount));
    run.stats.maxParadox = Math.max(run.stats.maxParadox, run.paradox);
  },
};
