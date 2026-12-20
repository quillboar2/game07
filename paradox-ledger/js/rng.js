// Seeded random generator (mulberry32) so a run can be replayed from its seed.
window.TT = window.TT || {};

TT.makeRng = function (seed) {
  let a = seed >>> 0;
  const next = function () {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const rng = {
    next,
    range: (min, max) => min + (max - min) * next(),
    int: (min, max) => Math.floor(min + (max - min + 1) * next()),
    chance: (p) => next() < p,
    pick: (arr) => arr[Math.floor(next() * arr.length)],
    normal: (mean = 0, sd = 1) => {
      const u = Math.max(next(), 1e-9);
      const v = next();
      return mean + sd * Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
    },
    shuffle: (arr) => {
      const a2 = arr.slice();
      for (let i = a2.length - 1; i > 0; i--) {
        const j = Math.floor(next() * (i + 1));
        [a2[i], a2[j]] = [a2[j], a2[i]];
      }
      return a2;
    },
    // Derives an independent generator, so extra draws in one system don't shift another.
    fork: () => TT.makeRng(Math.floor(next() * 4294967296)),
    // The whole generator is one 32-bit number: TT.makeRng(rng.state()) continues the exact same sequence.
    state: () => a,
  };
  return rng;
};

TT.randomSeed = function () {
  return Math.floor(Math.random() * 4294967296);
};
