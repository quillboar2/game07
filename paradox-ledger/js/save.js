// Run autosave. The run graph is serialized with three special cases:
// - static game data (eras, events, covenants, buffs, contracts, config) is stored by path, so it is
//   restored as the very same object, in the language of the current page load;
// - random generators are stored as their 32-bit state, so reloading never rerolls luck;
// - objects referenced from several places stay shared after loading;
// - Infinity and NaN, which JSON cannot hold, are stored as strings.
window.TT = window.TT || {};

TT.Save = {
  KEY: 'paradox-ledger.run',
  VERSION: 1,
  statics: null,

  staticRoots() {
    return { ERAS: TT.ERAS, STORY: TT.STORY, BUFFS: TT.BUFFS, CONTRACTS: TT.CONTRACTS, CONFIG: TT.CONFIG };
  },

  // Built lazily, after the language overlay has run.
  staticIndex() {
    if (TT.Save.statics) return TT.Save.statics;
    const index = new Map();
    const walk = (value, path) => {
      if (!value || typeof value !== 'object' || index.has(value)) return;
      index.set(value, path);
      for (const [k, v] of Object.entries(value)) walk(v, path.concat(k));
    };
    for (const [name, root] of Object.entries(TT.Save.staticRoots())) walk(root, [name]);
    TT.Save.statics = index;
    return index;
  },

  isRng(v) {
    return typeof v.next === 'function' && typeof v.state === 'function' && typeof v.fork === 'function';
  },

  encode(root) {
    const statics = TT.Save.staticIndex();
    const seen = new Set();
    const shared = new Set();
    const count = (v) => {
      if (!v || typeof v !== 'object' || statics.has(v)) return;
      if (seen.has(v)) { shared.add(v); return; }
      seen.add(v);
      if (!TT.Save.isRng(v)) for (const x of Object.values(v)) count(x);
    };
    count(root);

    const ids = new Map();
    const enc = (v, where) => {
      if (typeof v === 'function') throw new Error(`Cannot save a function at ${where}`);
      if (typeof v === 'number' && !Number.isFinite(v)) return { $n: String(v) };
      if (!v || typeof v !== 'object') return v;
      if (statics.has(v)) return { $s: statics.get(v) };
      if (ids.has(v)) return { $r: ids.get(v) };
      const out = {};
      if (shared.has(v)) {
        ids.set(v, ids.size + 1);
        out.$id = ids.get(v);
      }
      if (TT.Save.isRng(v)) out.$rng = v.state();
      else if (Array.isArray(v)) out.$a = v.map((x, i) => enc(x, `${where}[${i}]`));
      else {
        for (const [k, x] of Object.entries(v)) {
          if (k.startsWith('$')) throw new Error(`Reserved key ${k} at ${where}`);
          if (x !== undefined) out[k] = enc(x, `${where}.${k}`);
        }
      }
      // Unshared arrays are written plainly to keep saves small and readable.
      return out.$a && out.$id === undefined ? out.$a : out;
    };
    return enc(root, 'run');
  },

  decode(data) {
    const roots = TT.Save.staticRoots();
    const ids = new Map();
    const dec = (v) => {
      if (!v || typeof v !== 'object') return v;
      if (Array.isArray(v)) return v.map(dec);
      if (v.$n !== undefined) return Number(v.$n);
      if (v.$s) {
        const found = v.$s.slice(1).reduce((o, k) => (o == null ? o : o[k]), roots[v.$s[0]]);
        if (found === undefined) throw new Error(`Unknown game data ${v.$s.join('.')}`);
        return found;
      }
      if (v.$r !== undefined) {
        if (!ids.has(v.$r)) throw new Error(`Dangling reference ${v.$r}`);
        return ids.get(v.$r);
      }
      let out;
      if (v.$rng !== undefined) out = TT.makeRng(v.$rng);
      else if (v.$a) out = [];
      else out = {};
      if (v.$id !== undefined) ids.set(v.$id, out);
      if (v.$a) for (const x of v.$a) out.push(dec(x));
      else if (v.$rng === undefined) {
        for (const [k, x] of Object.entries(v)) if (k !== '$id') out[k] = dec(x);
      }
      return out;
    };
    return dec(data);
  },

  store(run) {
    if (!run || run.phase === 'end') return TT.Save.clear();
    TT.Storage.set(TT.Save.KEY, { game: 'paradox-ledger', version: TT.Save.VERSION, savedAt: Date.now(), run: TT.Save.encode(run) });
  },

  // Returns the saved run, or null. A save that cannot be restored (older format, removed content) is discarded.
  load() {
    const env = TT.Storage.get(TT.Save.KEY);
    if (!env) return null;
    try {
      if (env.game !== 'paradox-ledger' || env.version !== TT.Save.VERSION) throw new Error('Incompatible save');
      const run = TT.Save.decode(env.run);
      if (!run || !run.era || !run.period || !run.phase || run.phase === 'end') throw new Error('Incomplete save');
      return run;
    } catch (e) {
      TT.Save.clear();
      return null;
    }
  },

  clear() {
    TT.Storage.remove(TT.Save.KEY);
  },
};
