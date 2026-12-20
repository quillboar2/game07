// Narrative content: intro scenes, journal whispers, and the Time Entity covenants.
window.TT = window.TT || {};

TT.STORY = {
  intro: [
    {
      art: 'office',
      place: 'Manhattan · 2026 · 11:48 PM',
      lines: [
        'The trading floor is empty. Forty screens glow red.',
        'You bet the fund on a sure thing. It was not a sure thing.',
        'On your desk sits a package with no stamp and no return address.',
      ],
    },
    {
      art: 'journal',
      place: 'The package',
      lines: [
        'Inside: a leather journal, its cover stamped 1929.',
        'Every page is filled with prices, dates and headlines. Months that already happened.',
        'The handwriting looks almost like yours.',
        'On the first page, the ink is still wet: "Read carefully. Spend wisely. Don\'t let them see you."',
      ],
    },
    {
      art: 'street',
      place: 'New York · {startMonth} 1929',
      lines: [
        'The lights flicker. Then the smell of coal smoke, wet wool, cheap cigars.',
        'Rain on a street you have only seen in photographs. Somewhere, a ticker tape chatters.',
        'In your coat: $10,000 in crisp bills, and the journal.',
        'The market is roaring. You know how this story ends. Or you think you do.',
      ],
    },
  ],

  howToPlay: [
    'Each month, the journal tells you what happens next month. Use it.',
    'Profits nobody could explain raise your Paradox. The higher it is, the more the journal blurs, lies, and rewrites itself.',
    'Spend Focus to investigate, pick one contract for a reward, then set your portfolio.',
    'In {bossMonth}, the crash comes. It will not be the one in the history books. End it with at least {threshold}.',
  ],

  // Lines written into the journal by someone else, triggered by the player's actions.
  whispers: {
    firstGreed: 'You reached for the whole page. Greedy hands smear the ink.',
    allIn: 'All your eggs in one basket. Again. You never learn.',
    observer: 'Good. Stay small. Stay unseen.',
    quiet: 'So quiet. Almost as if you had done this before.',
    failPenalty: 'You promised. We wrote it down.',
    landlady: 'The widow on the third floor. She will remember your name. So will we.',
    stranger: 'You should not have crossed the street.',
    highParadox: 'The pages are thinning. Can you feel it?',
    pageFour: 'This page was easier last time.',
    bossAhead: 'It is coming. Not the way you remember it.',
  },

  // One covenant per story fragment. Only the first exists in the MVP.
  covenants: [
    {
      id: 'c1',
      title: 'The First Covenant',
      note: 'A slip of paper, folded between the last pages: "Cross the first threshold without letting the ink run past forty."',
      rule: 'Clear Act I without your Paradox ever exceeding 40.',
      check: (run) => run.stats.maxParadox <= 40,
      fragment: [
        'Fragment I · The journal is not yours.',
        'The last page was blank when you opened it. Now it holds a single line, in a hand that is not quite yours:',
        '"Someone wrote this for you. Ask yourself who gains from your success."',
      ],
    },
  ],
};
