// Price/driver model. Asset returns come from a few visible macro drivers:
//   return % = base + Σ (sensitivity × driver) + small noise
// The "true history" of an act is generated at run start, then drifts as Paradox grows.
window.TT = window.TT || {};

TT.Market = {
  // Builds the hidden timeline for the regular months of an act (the boss month is built separately).
  generateHistory(era, rng, regularMonths) {
    const months = [];
    for (let m = 1; m <= regularMonths; m++) {
      const t = regularMonths > 1 ? (m - 1) / (regularMonths - 1) : 0;
      const drivers = {};
      for (const id of Object.keys(era.drivers)) {
        const [from, to] = era.arc[id] || [0, 0];
        drivers[id] = from + (to - from) * t + rng.normal(0, era.driverNoise);
      }
      // Company-specific news: part of the written future, so the journal reveals it.
      const idio = {};
      for (const a of era.assets) if (a.idio) idio[a.id] = rng.normal(0, a.idio);
      months.push({ index: m, drivers, idio, twist: null, broken: null });
    }

    // Twists never land on the first month, so the player always gets a gentle start.
    const twistCount = Math.min(rng.int(era.twistsPerAct[0], era.twistsPerAct[1]), Math.max(0, regularMonths - 1));
    const slots = rng.shuffle(months.slice(1)).slice(0, twistCount);
    const pool = rng.shuffle(era.twists);
    slots.forEach((month, i) => {
      const twist = pool[i % pool.length];
      month.twist = twist;
      for (const [id, v] of Object.entries(twist.drivers)) month.drivers[id] += v;
    });
    return { months };
  },

  // Expected return of every asset for one period, without noise.
  // scale = 1 for a month, 0.25 for a boss week. broken = {asset, driver} flips one sensitivity.
  expectedReturns(era, drivers, scale = 1, broken = null, extra = null, idio = null) {
    const out = {};
    for (const asset of era.assets) {
      if (asset.kind === 'cash') {
        out[asset.id] = era.cashRate * scale;
        continue;
      }
      let r = (asset.base || 0) * scale + ((idio && idio[asset.id]) || 0);
      for (const [id, s] of Object.entries(asset.sens || {})) {
        const flip = broken && broken.asset === asset.id && broken.driver === id ? -1 : 1;
        r += s * flip * (drivers[id] || 0);
      }
      if (extra && extra[asset.id]) r = extra[asset.id](r);
      out[asset.id] = r;
    }
    return out;
  },

  // Adds the noise to the expected returns. Prices can't drop below -95% in one period.
  realize(era, expected, noise, rng) {
    const out = {};
    for (const asset of era.assets) {
      const n = asset.kind === 'cash' ? 0 : rng.range(-noise, noise) * (asset.noiseMult || 1);
      out[asset.id] = Math.max(-95, expected[asset.id] + n);
    }
    return out;
  },

  // Picks the driver with the largest influence on an asset, used to break a correlation.
  dominantDriver(asset, drivers) {
    let best = null;
    let bestAbs = 0;
    for (const [id, s] of Object.entries(asset.sens || {})) {
      const v = Math.abs(s * (drivers[id] || 0));
      if (v > bestAbs) { bestAbs = v; best = id; }
    }
    return best;
  },

  // Paradox rewrites the future: every month after `fromIndex` drifts proportionally to the gain.
  // Returns the list of month indexes that changed noticeably, for the "rewrite" feedback.
  drift(history, fromIndex, gain, rng, perPoint) {
    const changed = [];
    if (gain <= 0) return changed;
    const sd = gain * perPoint;
    for (const month of history.months) {
      if (month.index <= fromIndex) continue;
      let moved = 0;
      for (const id of Object.keys(month.drivers)) {
        const d = rng.normal(0, sd);
        month.drivers[id] += d;
        moved += Math.abs(d);
      }
      for (const id of Object.keys(month.idio || {})) month.idio[id] += rng.normal(0, sd * 1.5);
      if (moved > 0.4) changed.push(month.index);
    }
    return changed;
  },
};
