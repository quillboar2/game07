// All tuning values live here so balance can be changed without touching the engine.
window.TT = window.TT || {};

TT.CONFIG = {
  monthsPerAct: 8, // the last month of each act is the boss month
  startingCash: 10000,
  ruinLine: 3000, // net worth below this ends the run immediately

  focusPerMonth: 3,
  contactCost: 200,
  rewards: {
    patientPeriods: 2,
    patientCashPct: 1,
    diversificationCashPct: 0.4,
    memoryPeriods: 2,
    insuranceThreshold: 0.05,
    insuranceCoverage: 0.5,
    insuranceMaxPayout: 0.08,
  },
  tradeFee: 0.005, // 0.5% of traded value
  taxRate: 0.15, // on net realized gains, charged at the end of each month
  noise: 1.0, // max ± percentage points of random noise per asset per month

  paradox: {
    max: 100,
    decayPerMonth: 3,
    gainPerPoint: 6, // paradox gained per % of "unexplainable" return
    tolerance: 0.5, // % above the plausible return that raises no suspicion
    // Upper bounds of each journal tier (paradox < bound).
    tiers: [
      { id: 'clear', name: 'Clear', below: 20 },
      { id: 'blurred', name: 'Blurred', below: 40 },
      { id: 'smudged', name: 'Smudged', below: 60 },
      { id: 'vague', name: 'Vague', below: 80 },
      { id: 'distorted', name: 'Distorted', below: 100 },
      { id: 'rupture', name: 'Rupture', below: Infinity },
    ],
    driftPerPoint: 0.035, // std-dev of driver drift on future months per paradox point gained
    instability: 0.05, // std-dev (% per month) of hidden gap between the page and reality, per point of current paradox
    brokenCorrelationChance: 0.5, // per period, at Distorted tier or worse
  },

  contracts: {
    offered: 2,
    refusalParadox: 8,
    failPenaltyChance: 0.3,
    failPenalty: 8,
  },

  boss: {
    weeks: 4,
    thresholds: { 1929: 12500 },
    glimpseClarity: 60, // clarity needed at mid-act to glimpse the boss
    fullPreviewClarity: 80, // clarity needed the month before the boss to see its full configuration
    modifiersCount: 2,
    extraTier: 2, // the storm blurs the ink: boss weeks read two journal tiers worse
  },

  // Fixed seed for reproducible runs (null = random). Future: daily seed runs.
  seed: null,
};
