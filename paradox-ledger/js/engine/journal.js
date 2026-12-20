// The journal: next period's future, degraded according to the Paradox tier.
// Lines store their random rolls, so re-rendering (after decipher, etc.) is stable.
window.TT = window.TT || {};

TT.Journal = {
  WORDS: [
    { min: 6, text: 'soars', estimate: 8 },
    { min: 3, text: 'rises strongly', estimate: 4.5 },
    { min: 0.7, text: 'edges up', estimate: 1.8 },
    { min: -0.7, text: 'goes nowhere', estimate: 0 },
    { min: -3, text: 'slips', estimate: -1.8 },
    { min: -6, text: 'falls hard', estimate: -4.5 },
    { min: -Infinity, text: 'collapses', estimate: -9 },
  ],
  HIDE_CHANCE: [0, 0, 0.3, 0.55, 0.55, 0.7],
  FALSE_CHANCE: [0, 0, 0, 0, 0.35, 0.5],
  REDACT_CHANCE: [0, 0, 0.2, 0.4, 0.55, 0.7],
  HEADLINE_FALSE_CHANCE: [0, 0, 0, 0, 0.3, 0.45],

  // period: { kind: 'month'|'week', label, drivers, twist, truth, believed, scale }
  build(run, period, rng) {
    let tier = TT.Paradox.tier(run);
    if (period.kind === 'week' && TT.CONFIG.boss.extraTier) {
      const tiers = TT.CONFIG.paradox.tiers;
      const index = Math.min(tiers.length - 1, tier.index + TT.CONFIG.boss.extraTier);
      tier = { ...tiers[index], index };
    }
    const era = run.era;
    const eligible = era.assets.filter((a) => a.kind !== 'cash' && !a.notInJournal);
    const memory = run.memory && run.memory.remaining > 0 ? run.memory : null;
    const missingCandidates = memory ? eligible.filter((a) => a.id !== memory.asset) : eligible;
    const uncovered = rng.pick(missingCandidates).id;

    const lines = eligible
      .filter((a) => a.id !== uncovered)
      .map((a) => {
        const roll = {
          lo: rng.range(0.8, 3),
          hi: rng.range(0.8, 3),
          hide: rng.next(),
          falsify: rng.next(),
          falseFactor: rng.range(0.6, 1.4),
        };
        const falsified = roll.falsify < TT.Journal.FALSE_CHANCE[tier.index];
        const hidden = roll.hide < TT.Journal.HIDE_CHANCE[tier.index];
        const truth = period.truth[a.id];
        const believed = period.believed[a.id];
        // A broken correlation makes the page lie; instability alone does not mark a line as forged.
        const broken = Math.abs(period.core[a.id] - believed) > 1.5;
        return { asset: a.id, truth, believed, roll, hidden, falsified, isFalse: (falsified && Math.abs(believed) > 0.7) || broken, deciphered: false, inkChecked: false, remembered: !!memory && memory.asset === a.id };
      });
    if (memory && !lines.some((l) => l.asset === memory.asset)) {
      lines.push({ asset: memory.asset, truth: period.truth[memory.asset], remembered: true, isFalse: false, deciphered: false });
    }
    for (const line of lines) {
      if (line.remembered) {
        line.hidden = false;
        line.isFalse = false;
        line.inkChecked = true;
        const asset = era.assets.find((a) => a.id === line.asset);
        line.memorySpread = Math.max(1, TT.CONFIG.noise * (asset.noiseMult || 1) * (period.kind === 'week' ? 0.5 : 1));
      }
    }

    const headlines = [];
    for (const [id, v] of Object.entries(period.drivers)) {
      let level = v >= 1.5 ? 2 : v >= 0.5 ? 1 : v <= -1.5 ? -2 : v <= -0.5 ? -1 : 0;
      if (!level) continue;
      const falsified = rng.next() < TT.Journal.HEADLINE_FALSE_CHANCE[tier.index];
      if (falsified) level = -level;
      headlines.push({ driver: id, text: TT.Journal.redact(era.headlines[id][String(level)], tier.index, rng), falsified });
    }

    let twist = null;
    if (period.twist && tier.index <= 3) twist = TT.Journal.redact(period.twist.headline, tier.index, rng);

    const page = {
      tier,
      label: period.label,
      kind: period.kind,
      lines,
      headlines,
      twist,
      uncovered,
      comparisons: [],
      investigations: [],
      contact: null,
      whispers: run.pendingWhispers.splice(0),
      bossNote: null,
      torn: tier.id === 'rupture',
    };
    if (TT.Game.hasBuff(run, 'inkReader')) {
      page.lines.forEach((l) => (l.inkChecked = true));
      page.inkChecked = true;
    }
    return page;
  },

  // Greys out random words; the higher the tier, the more is lost.
  redact(text, tierIndex, rng) {
    const chance = TT.Journal.REDACT_CHANCE[tierIndex];
    if (!chance) return [{ t: text, r: false }];
    return text.split(' ').map((w) => ({ t: w, r: w.length > 3 && rng.next() < chance }));
  },

  word(v) {
    return TT.Journal.WORDS.find((w) => v >= w.min);
  },

  // Value the journal claims (before precision loss). Falsified lines claim the opposite.
  claimed(line, tierIndex) {
    if (line.falsified && !line.deciphered) return -line.believed * line.roll.falseFactor;
    return line.believed;
  },

  effectiveTier(line, tierIndex) {
    return line.deciphered ? Math.max(0, tierIndex - 1) : tierIndex;
  },

  // Returns { text, estimate, hidden } for one asset line.
  render(line, tierIndex) {
    if (line.remembered) return { text: TT.t('{lo} to {hi} (memory)', { lo: TT.fmtPct(line.truth - line.memorySpread), hi: TT.fmtPct(line.truth + line.memorySpread) }), estimate: line.truth };
    if (line.hidden && !line.deciphered) return { text: '▓▓▓▓▓▓', estimate: null, hidden: true };
    const t = TT.Journal.effectiveTier(line, tierIndex);
    const v = TT.Journal.claimed(line, tierIndex);
    if (t === 0) return { text: TT.fmtPct(v), estimate: v };
    if (t === 1) {
      const lo = v - line.roll.lo;
      const hi = v + line.roll.hi;
      return { text: TT.t('{lo} to {hi}', { lo: TT.fmtPct(lo, 0), hi: TT.fmtPct(hi, 0) }), estimate: (lo + hi) / 2 };
    }
    if (t === 2) {
      const w = TT.Journal.word(v);
      return { text: TT.t(w.text), estimate: w.estimate };
    }
    if (Math.abs(v) < 0.7) return { text: TT.t('…flat?'), estimate: 0 };
    return v > 0 ? { text: TT.t('▓▓ up'), estimate: 2 } : { text: TT.t('▓▓ down'), estimate: -2 };
  },

  // Estimated return per asset, from what the player can currently read. null = unknown.
  estimates(run) {
    const page = run.period.page;
    const out = {};
    for (const a of run.era.assets) out[a.id] = null;
    out.cash = run.period.truth.cash;
    for (const line of page.lines) {
      if (line.inkChecked && line.isFalse) continue;
      out[line.asset] = TT.Journal.render(line, page.tier.index).estimate;
    }
    if (page.contact) out[page.contact.asset] = page.contact.estimate;
    // Gold is pegged, everyone knows it barely moves.
    const gold = run.era.assets.find((a) => a.kind === 'gold');
    if (gold && out[gold.id] === null) out[gold.id] = 0;
    return out;
  },

  // ---- Focus actions ----
  FOCUS_ACTIONS: {
    decipher: { name: 'Decipher a line', desc: 'One line becomes one tier clearer, is revealed if hidden, and can no longer be forged.' },
    compare: { name: 'Compare two assets', desc: 'Costs 1 Focus. Reliably ranks two assets before small price noise, without revealing returns. Bank failures and insurance are not included.' },
    trace: { name: 'Trace a threat', desc: 'Costs 1 Focus. Reveal one boss threat; investigate it again to learn its timing.' },
    ink: { name: 'Check the ink', desc: 'Marks every line on the page as true or false.' },
    contact: { name: 'Ask a contact', desc: 'Learn about the asset the journal does not mention. Costs 1 Focus plus cash. Profits follow the usual Paradox rules.' },
  },

  canDo(run, action, arg) {
    const p = run.period;
    const page = p.page;
    if (p.focus <= 0) return false;
    if (action === 'decipher') {
      const line = page.lines.find((l) => l.asset === arg);
      return !!line && !line.remembered && !line.deciphered && (line.hidden || page.tier.index > 0 || line.falsified);
    }
    if (action === 'compare') {
      const pair = (arg || '').split(':');
      return pair.length === 2 && pair[0] !== pair[1] && pair.every((id) => run.era.assets.some((a) => a.id === id)) &&
        !page.comparisons.some((c) => c.key === pair.slice().sort().join(':'));
    }
    if (action === 'trace') return p.kind === 'week' && !!TT.Boss.traceTarget(run);
    if (action === 'ink') return !page.inkChecked;
    if (action === 'contact') return !page.contact && run.cash >= TT.CONFIG.contactCost;
    return false;
  },

  // Short reason shown when a Focus action is unavailable, or null.
  blocker(run, action, arg) {
    const p = run.period;
    const page = p.page;
    if (TT.Journal.canDo(run, action, arg)) return null;
    if (action === 'ink' && page.inkChecked) return TT.t('Already examined this period.');
    if (action === 'contact' && page.contact) return TT.t('Your contact has already talked this period.');
    if (action === 'compare') {
      const pair = (arg || '').split(':');
      if (pair[0] === pair[1]) return TT.t('Pick two different assets.');
      if (page.comparisons.some((c) => c.key === pair.slice().sort().join(':'))) return TT.t('Already compared.');
    }
    if (p.focus <= 0) return TT.t('No Focus left this period.');
    if (action === 'contact') return TT.t('Needs {money} in uninvested cash (you have {cash}). Planned sales only free cash once confirmed.', { money: TT.fmtMoney(TT.CONFIG.contactCost), cash: TT.fmtMoney(run.cash) });
    return null;
  },

  act(run, action, arg) {
    if (!TT.Journal.canDo(run, action, arg)) return false;
    const p = run.period;
    const page = p.page;
    p.focus -= 1;
    if (action === 'decipher') {
      page.lines.find((l) => l.asset === arg).deciphered = true;
    } else if (action === 'compare') {
      const pair = arg.split(':');
      const [a, b] = pair.map((id) => run.era.assets.find((asset) => asset.id === id));
      const diff = p.truth[a.id] - p.truth[b.id];
      const text = Math.abs(diff) < 0.01 ? TT.t('{a} and {b} are effectively tied.', { a: a.name, b: b.name }) :
        TT.t('{a} is expected to outperform {b}.', { a: diff > 0 ? a.name : b.name, b: diff > 0 ? b.name : a.name });
      page.comparisons.push({ key: pair.slice().sort().join(':'), text });
    } else if (action === 'trace') {
      const id = TT.Boss.traceTarget(run);
      if (TT.Boss.isKnown(run, id)) {
        run.boss.tracedTimings.push(id);
        page.investigations.push(TT.Boss.timing(run, id));
      } else {
        TT.Boss.reveal(run, id);
        page.investigations.push(`${run.era.boss.modifiers[id].name}: ${run.era.boss.modifiers[id].desc}`);
      }
    } else if (action === 'ink') {
      page.lines.forEach((l) => (l.inkChecked = true));
      page.inkChecked = true;
    } else if (action === 'contact') {
      run.cash -= TT.CONFIG.contactCost;
      const truth = p.truth[page.uncovered];
      const lo = truth - p.rng.range(0.5, 2.5);
      const hi = truth + p.rng.range(0.5, 2.5);
      page.contact = { asset: page.uncovered, text: TT.t('{lo} to {hi}', { lo: TT.fmtPct(lo, 0), hi: TT.fmtPct(hi, 0) }), estimate: (lo + hi) / 2 };
    }
    return true;
  },
};
