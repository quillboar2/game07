// Act 1: New York, 1929. Pure data: the engine reads it, it contains no game logic.
window.TT = window.TT || {};
TT.ERAS = TT.ERAS || {};

TT.ERAS[1929] = {
  id: 1929,
  title: 'Act I · New York, 1929',
  tagline: 'The roaring market never sleeps. Neither does whoever is rewriting your journal.',
  bossMonthName: 'October', // the act is laid out backwards from this month
  bossYear: 1929,
  cashRate: 0.3, // % per month on bank deposits
  tools: { short: false, options: false, margin: false },

  // Abstract macro forces. Values usually sit within [-3, +3].
  drivers: {
    rates: { name: 'Interest rates', short: 'Rates' },
    sentiment: { name: 'Market sentiment', short: 'Sentiment' },
    earnings: { name: 'Corporate earnings', short: 'Earnings' },
    credit: { name: 'Credit & call loans', short: 'Credit' },
  },

  // return % = base + Σ sens[driver] × driver + company news (sd = idio) + noise × noiseMult
  assets: [
    {
      id: 'cash', name: 'Bank deposit', ticker: 'CASH', kind: 'cash', price: 1,
      desc: 'Safe as a bank. Earns a little interest. Banks can fail.',
    },
    {
      id: 'bonds', name: 'U.S. Treasury bonds', ticker: 'UST', kind: 'bond', price: 100,
      base: 0.35, sens: { rates: -1.6, sentiment: -0.4, credit: 0.2 }, noiseMult: 0.4, idio: 0.6,
      desc: 'Fall when rates rise. Investors run to them when stocks panic.',
    },
    {
      id: 'gold', name: 'Gold coins', ticker: 'GOLD', kind: 'gold', price: 20.67,
      base: 0, sens: {}, noiseMult: 0.1, notInJournal: true,
      desc: 'Pegged at $20.67 an ounce. Earns nothing, but no bank can take it from you.',
    },
    {
      id: 'steel', name: 'Atlas Steel', ticker: 'ATS', kind: 'stock', price: 190,
      base: 0.3, sens: { earnings: 2.2, sentiment: 1.2, credit: 0.8, rates: -0.6 }, noiseMult: 1, idio: 3,
      desc: 'Heavy industry. Rises and falls with factory orders.',
    },
    {
      id: 'rail', name: 'Continental Rail', ticker: 'CRL', kind: 'stock', price: 210,
      base: 0.2, sens: { earnings: 1.4, sentiment: 0.8, rates: -0.4, credit: 0.3 }, noiseMult: 0.8, idio: 2,
      desc: 'Old money. Steady dividends, slow moves.',
    },
    {
      id: 'radio', name: 'Radiant Radio', ticker: 'RDR', kind: 'stock', price: 94, speculative: true,
      base: 0.5, sens: { sentiment: 3.2, credit: 2.4, earnings: 0.6, rates: -1.0 }, noiseMult: 1.6, idio: 5,
      desc: 'The darling of the boom. Lives on hype and borrowed money.',
    },
  ],

  // Mean driver values across the act, interpolated by progress t in [0, 1].
  arc: {
    rates: [0.0, 0.7],
    sentiment: [0.6, 1.4],
    earnings: [0.8, 0.2],
    credit: [1.0, 0.4],
  },
  driverNoise: 0.75, // monthly random shock std-dev on each driver
  twistsPerAct: [1, 2],

  // Surprises injected into random months, so knowing real history is not enough.
  twists: [
    { id: 'bankScare', drivers: { credit: -2.2, sentiment: -1.4 }, headline: 'A Kansas City bank shutters its doors overnight. Depositors queue in the rain.' },
    { id: 'earningsBoom', drivers: { earnings: 2.2, sentiment: 0.8 }, headline: 'Quarterly reports beat every estimate. The papers call it a new era.' },
    { id: 'fedTightening', drivers: { rates: 1.8, credit: -0.8 }, headline: 'The Federal Reserve raises the discount rate to cool the speculation.' },
    { id: 'radioMania', drivers: { sentiment: 2.2, credit: 0.8 }, headline: 'Every barber has a radio stock tip. Brokers can\'t keep up with orders.' },
    { id: 'railStrike', drivers: { earnings: -1.8 }, headline: 'Freight workers strike across three states. Factories run short of coal.' },
    { id: 'goldDrain', drivers: { rates: 1.0, credit: -1.2 }, headline: 'Gold flows out to London. Call money gets expensive overnight.' },
  ],

  // Journal headlines per driver. Level: -2 strong down, -1 down, 1 up, 2 strong up.
  headlines: {
    rates: {
      '-2': 'The Fed slashes the discount rate. Money is cheap again.',
      '-1': 'Rates ease a notch. Bankers loosen their collars.',
      '1': 'Rates creep upward. The Fed frowns at Wall Street.',
      '2': 'The Fed tightens hard. Borrowing money now costs blood.',
    },
    sentiment: {
      '-2': 'Fear walks the floor of the Exchange. Nobody wants to be last out.',
      '-1': 'Brokers lose their swagger. Sellers outnumber buyers.',
      '1': 'Optimism on every corner. The shoeshine boys are buying.',
      '2': 'Mania. Housewives mortgage their homes to buy on margin.',
    },
    earnings: {
      '-2': 'Factory orders collapse. Furnaces go cold in Pittsburgh.',
      '-1': 'Profits soften. Warehouses fill with unsold goods.',
      '1': 'Steady profits. The mills run a second shift.',
      '2': 'Record profits. Industry cannot build fast enough.',
    },
    credit: {
      '-2': 'Call loans dry up. Brokers call in every margin account.',
      '-1': 'Banks grow careful with loans.',
      '1': 'Easy credit. Brokers lend nine dollars for every one.',
      '2': 'A flood of borrowed money pours into the market.',
    },
  },

  boss: {
    // Weekly driver vectors for the crash month.
    calmWeek: { sentiment: -0.4, credit: -0.3, earnings: 0, rates: 0 },
    crashWeek: { sentiment: -5, credit: -4, earnings: -1, rates: 0 },
    afterCrashWeek: { sentiment: 1.6, credit: 0.2, earnings: -0.4, rates: -0.3 },
    severity: [0.8, 1.3],
    modifiers: {
      bankRun: {
        name: 'The Run on the Banks',
        desc: 'One week, a bank fails. A large share of your cash deposits is lost.',
        hint: 'Banks are not as safe as they look.',
      },
      liquidityFreeze: {
        name: 'The Locked Exchange',
        desc: 'No selling during weeks 1 and 2. You enter the crash with what you hold.',
        hint: 'When it comes, the doors may not open.',
      },
      deadCatBounce: {
        name: 'The False Dawn',
        desc: 'A strong rebound follows the crash... then a second collapse in the last week.',
        hint: 'Beware the first recovery.',
      },
      bondPanic: {
        name: 'The Iron Rate',
        desc: 'Rates spike during the crash. Bonds fall with stocks.',
        hint: 'Even the safest paper may burn.',
      },
      marginCascade: {
        name: 'The Margin Man',
        desc: 'Forced selling makes speculative stocks fall 50% harder in the crash week.',
        hint: 'The higher they flew, the harder they fall.',
      },
      goldCall: {
        name: 'The Gold Call',
        desc: 'One week, the Treasury calls in private gold at a 30% discount.',
        hint: 'Not even gold is beyond their reach.',
      },
    },
  },

  // Mid-month event cards. Effects are applied by the engine (see engine/events.js).
  events: [
    {
      id: 'reporter',
      title: 'A reporter at your door',
      text: 'A wiry man from the Herald, hat dripping. "Folks say you called the last move to the day. How?"',
      choices: [
        { label: 'Slip him $300 to forget your name', effects: { cash: -300 } },
        { label: 'Tell him it was luck', effects: { paradox: 6 } },
        { label: 'Shut the door', effects: { paradoxChance: [0.5, 10] } },
      ],
    },
    {
      id: 'landlady',
      title: 'Mrs. Kowalski',
      text: 'Your landlady corners you on the stairs. "A smart man like you... any tips for a widow?"',
      choices: [
        { label: 'Give her a real tip (+$200 rent forgiven)', effects: { cash: 200, paradox: 6, whisper: 'landlady' } },
        { label: 'Tell her to keep her money in the bank', effects: {} },
      ],
    },
    {
      id: 'stranger',
      title: 'The man in the grey coat',
      text: 'Across the street, under the El, a man in a grey coat has been watching your window for three nights.',
      choices: [
        { label: 'Leave town for a week (costs 3% of cash)', effects: { cashPct: -0.03, paradox: -10 } },
        { label: 'Confront him', effects: { gamble: { p: 0.5, win: { paradox: -15 }, lose: { paradox: 10, whisper: 'stranger' } } } },
        { label: 'Draw the curtains', effects: {} },
      ],
    },
    {
      id: 'poker',
      title: 'A game at the speakeasy',
      text: 'Behind the laundry on Mott Street, a poker table and a seat with your name on it.',
      choices: [
        { label: 'Play for $500', effects: { gamble: { p: 0.5, win: { cash: 500 }, lose: { cash: -500 } } } },
        { label: 'Have one drink and leave', effects: {} },
      ],
    },
    {
      id: 'broker',
      title: 'Your broker\'s offer',
      text: '"For a client like you, no commissions next month. Just tell me what you\'re buying first."',
      choices: [
        { label: 'Accept (no fees next month, +4 Paradox)', effects: { paradox: 4, freeTradesNextMonth: true } },
        { label: 'Decline', effects: {} },
      ],
    },
  ],
};
