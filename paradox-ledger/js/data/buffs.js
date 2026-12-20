// Buffs earned from contracts. Effects are read by the engine through TT.hasBuff / modifiers.
window.TT = window.TT || {};

TT.BUFFS = {
  steadyHands: {
    name: 'Steady Hands',
    icon: '✋',
    desc: 'Random noise on prices is reduced by 75%.',
  },
  wireService: {
    name: 'Wire Service',
    icon: '📠',
    desc: '+1 Focus every month.',
  },
  lowProfile: {
    name: 'Low Profile',
    icon: '🎩',
    desc: 'Paradox gained from profits is reduced by 30%.',
  },
  brokerFriend: {
    name: 'Broker Friend',
    icon: '🤝',
    desc: 'No trading fees.',
  },
  insurance: {
    name: 'Insurance Policy',
    icon: '📜',
    desc: 'Once per act, covers half the loss beyond 5%, paying at most 8% of portfolio value.',
  },
  inkReader: {
    name: 'Ink Reader',
    icon: '🔍',
    desc: 'False lines in the journal are always marked.',
  },
  secondSight: {
    name: 'Second Sight',
    icon: '👁',
    desc: 'The journal reads as if your Paradox were 20 lower.',
  },
  quietMoney: {
    name: 'Quiet Money',
    icon: '🤫',
    desc: 'Paradox decays 5 more each month.',
  },
  patientCapital: {
    name: 'Patient Capital',
    icon: '⌛',
    desc: 'Every two consecutive periods without trades pays 1% of portfolio value in cash. Trading resets the count.',
  },
  diversification: {
    name: 'Diversification Clause',
    icon: '⚖',
    desc: 'End a period with at least three non-cash holdings each worth 15-35% of your portfolio to receive 0.4% in cash.',
  },
  selectiveMemory: {
    name: 'Selective Memory',
    icon: '👁',
    desc: 'Choose an asset. Its forecast stays readable as a reliable range for the next two periods, even if absent or forged.',
  },
};
