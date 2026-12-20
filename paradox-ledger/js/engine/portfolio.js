// Positions carry over between months. Cash lives in run.cash; other assets are units × price.
window.TT = window.TT || {};

TT.Portfolio = {
  value(run, assetId) {
    if (assetId === 'cash') return run.cash;
    const p = run.positions[assetId];
    return p ? p.units * run.prices[assetId] : 0;
  },

  netWorth(run) {
    let total = run.cash;
    for (const id of Object.keys(run.positions)) total += TT.Portfolio.value(run, id);
    return total;
  },

  // Current weights in %, cash included.
  weights(run) {
    const nw = TT.Portfolio.netWorth(run);
    const out = {};
    for (const asset of run.era.assets) out[asset.id] = nw > 0 ? (TT.Portfolio.value(run, asset.id) / nw) * 100 : 0;
    return out;
  },

  feeRate(run) {
    if (TT.Game.hasBuff(run, 'brokerFriend') || run.period.freeTrades) return 0;
    return TT.CONFIG.tradeFee;
  },

  // Works out the orders needed to reach target weights (% of net worth, non-cash assets).
  // Sells happen before buys; fees are paid from cash. Nothing is mutated.
  plan(run, targets) {
    const nw = TT.Portfolio.netWorth(run);
    const fee = TT.Portfolio.feeRate(run);
    const orders = [];
    let fees = 0;
    let realized = 0;
    let realizedLoss = 0;
    let cash = run.cash;
    let blockedSell = false;

    const totalTarget = Object.values(targets).reduce((a, b) => a + b, 0);
    if (totalTarget > 100.0001) return { ok: false, error: TT.t('Allocations exceed 100%.') };

    for (const asset of run.era.assets) {
      if (asset.kind === 'cash') continue;
      const current = TT.Portfolio.value(run, asset.id);
      const target = (nw * (targets[asset.id] || 0)) / 100;
      const delta = target - current;
      if (Math.abs(delta) < 1) continue; // ignore dust
      if (delta < 0 && run.period.sellLocked) { blockedSell = true; continue; }
      orders.push({ asset: asset.id, delta });
    }

    for (const o of orders.filter((x) => x.delta < 0)) {
      const pos = run.positions[o.asset];
      const price = run.prices[o.asset];
      const unitsSold = Math.min(pos.units, -o.delta / price);
      const avgCost = pos.basis / pos.units;
      realized += unitsSold * (price - avgCost);
      realizedLoss += Math.max(0, unitsSold * (avgCost - price));
      const proceeds = unitsSold * price;
      fees += proceeds * fee;
      cash += proceeds - proceeds * fee;
    }
    for (const o of orders.filter((x) => x.delta > 0)) {
      const cost = o.delta * (1 + fee);
      fees += o.delta * fee;
      cash -= cost;
    }

    // Fees can push a 100% allocation slightly below zero cash: scale buys down to fit.
    let scaleBuys = 1;
    if (cash < -0.01) {
      const buyTotal = orders.filter((x) => x.delta > 0).reduce((a, x) => a + x.delta * (1 + fee), 0);
      if (buyTotal <= 0) return { ok: false, error: TT.t('Not enough cash.') };
      scaleBuys = Math.max(0, (buyTotal + cash) / buyTotal);
      fees = 0;
      cash = run.cash;
      for (const o of orders) {
        if (o.delta > 0) o.delta *= scaleBuys;
        const v = Math.abs(o.delta);
        fees += v * fee;
        cash += o.delta < 0 ? v - v * fee : -(v + v * fee);
      }
    }

    return { ok: true, orders, fees, realized, realizedLoss, cashAfter: Math.max(0, cash), blockedSell, tradeCount: orders.length };
  },

  execute(run, targets) {
    const plan = TT.Portfolio.plan(run, targets);
    if (!plan.ok) return plan;
    const fee = TT.Portfolio.feeRate(run);
    for (const o of plan.orders) {
      const price = run.prices[o.asset];
      if (o.delta < 0) {
        const pos = run.positions[o.asset];
        const unitsSold = Math.min(pos.units, -o.delta / price);
        const avgCost = pos.basis / pos.units;
        pos.units -= unitsSold;
        pos.basis -= unitsSold * avgCost;
        run.cash += unitsSold * price * (1 - fee);
        if (pos.units * price < 0.5) delete run.positions[o.asset];
      } else {
        const pos = run.positions[o.asset] || (run.positions[o.asset] = { units: 0, basis: 0 });
        pos.units += o.delta / price;
        pos.basis += o.delta;
        run.cash -= o.delta * (1 + fee);
      }
    }
    run.cash = Math.max(0, run.cash);
    run.period.realized += plan.realized;
    run.period.realizedLoss += plan.realizedLoss;
    run.period.fees += plan.fees;
    run.period.trades += plan.tradeCount;
    return plan;
  },

  // Moves prices by the realized returns (in %). Cash earns its interest.
  applyReturns(run, returns) {
    for (const asset of run.era.assets) {
      if (asset.kind === 'cash') run.cash *= 1 + returns.cash / 100;
      else run.prices[asset.id] *= 1 + returns[asset.id] / 100;
    }
  },

  // Converts every position to cash (end of act / time jump). Returns realized gains.
  liquidate(run) {
    let realized = 0;
    for (const [id, pos] of Object.entries(run.positions)) {
      const proceeds = pos.units * run.prices[id];
      realized += proceeds - pos.basis;
      run.cash += proceeds;
    }
    run.positions = {};
    return realized;
  },
};
