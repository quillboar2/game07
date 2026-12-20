// Persistence behind a tiny adapter. On Android (Capacitor), swap TT.Storage for the Preferences plugin.
window.TT = window.TT || {};

TT.Storage = {
  get(key) {
    try {
      const raw = window.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  },
  set(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      // Storage can be unavailable (private mode, file:// in some browsers): the game still runs.
    }
  },
  remove(key) {
    try {
      window.localStorage.removeItem(key);
    } catch (e) {
      // See set().
    }
  },
};

TT.Profile = {
  KEY: 'paradox-ledger.profile',

  defaults() {
    return {
      version: 1,
      storyProgress: 0, // number of story fragments revealed
      unlocks: [], // future meta-progression (mentors, starting kits, ...)
      stats: { runs: 0, wins: 0, bestNetWorth: 0 },
      settings: { introSeen: false, covenantActive: true, language: null },
    };
  },

  load() {
    const saved = TT.Storage.get(TT.Profile.KEY);
    const d = TT.Profile.defaults();
    if (!saved) return d;
    return { ...d, ...saved, stats: { ...d.stats, ...saved.stats }, settings: { ...d.settings, ...saved.settings } };
  },

  save(profile) {
    TT.Storage.set(TT.Profile.KEY, profile);
  },

  currentCovenant(profile) {
    return TT.STORY.covenants[profile.storyProgress] || null;
  },

  recordRun(profile, run) {
    profile.stats.runs += 1;
    if (run.outcome && run.outcome.win) profile.stats.wins += 1;
    profile.stats.bestNetWorth = Math.max(profile.stats.bestNetWorth, Math.round(run.stats.peakNetWorth));
    if (run.outcome && run.outcome.covenantFulfilled) profile.storyProgress += 1;
    TT.Profile.save(profile);
  },
};
