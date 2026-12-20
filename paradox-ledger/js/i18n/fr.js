// French localization: UI dictionary (keyed by the English source text) and overlays for the game data.
// Loaded after the data and engine scripts; does nothing unless the active language is French.
window.TT = window.TT || {};

(function () {
  if (TT.lang !== 'fr') return;

  // French typography: non-breaking space before : ; ! ? % » and after «.
  const typo = (s) => s.replace(/ ([:;!?%»])/g, '\u00a0$1').replace(/« /g, '«\u00a0');
  // Copies translated strings onto the original objects, keeping ids, numbers and functions.
  const overlay = (target, source) => {
    for (const [k, v] of Object.entries(source)) {
      if (typeof v === 'string') target[k] = typo(v);
      else if (Array.isArray(v)) v.forEach((item, i) => {
        if (typeof item === 'string') target[k][i] = typo(item);
        else overlay(target[k][i], item);
      });
      else overlay(target[k], v);
    }
  };

  const dict = {
    // Months (lowercase in French; labels capitalize them)
    January: 'janvier', February: 'février', March: 'mars', April: 'avril', May: 'mai', June: 'juin',
    July: 'juillet', August: 'août', September: 'septembre', October: 'octobre', November: 'novembre', December: 'décembre',

    // Journal vocabulary
    soars: 's’envole',
    'rises strongly': 'monte fort',
    'edges up': 'grimpe un peu',
    'goes nowhere': 'fait du surplace',
    slips: 'glisse',
    'falls hard': 'chute lourdement',
    collapses: 's’effondre',
    '…flat?': '…stable ?',
    '▓▓ up': '▓▓ en hausse',
    '▓▓ down': '▓▓ en baisse',
    '{lo} to {hi}': '{lo} à {hi}',
    '{lo} to {hi} (memory)': '{lo} à {hi} (mémoire)',
    '{a} and {b} are effectively tied.': '{a} et {b} sont pratiquement à égalité.',
    '{a} is expected to outperform {b}.': '{a} devrait faire mieux que {b}.',

    // Contract categories and texts
    Profit: 'Profit',
    Observer: 'Observateur',
    Discipline: 'Discipline',
    Audit: 'Audit',
    Reserve: 'Réserve',
    Sacrifice: 'Sacrifice',
    Risk: 'Risque',
    'Grow your net worth by at least {target}% this month.': 'Faites croître votre patrimoine d’au moins {target} % ce mois-ci.',
    'Pay for your disguise. End the month with a net loss between 1% and 3%.': 'Payez votre déguisement. Terminez le mois sur une perte nette comprise entre 1 % et 3 %.',
    'Invest at least {invested}% outside cash, with no holding above {cap}%, both after trading and at month end.': 'Investissez au moins {invested} % hors liquidités, sans aucune position au-dessus de {cap} %, après vos ordres comme en fin de mois.',
    'Make no trades this month, despite holding a forecast loser. Your opening portfolio must be at least 70% invested outside cash.': 'Ne passez aucun ordre ce mois-ci, malgré une position annoncée perdante. Votre portefeuille de départ doit être investi à au moins 70 % hors liquidités.',
    'The bank is auditing you. Keep at least {min}% in Treasury bonds after trading and at month end.': 'La banque vous audite. Gardez au moins {min} % en bons du Trésor après vos ordres et en fin de mois.',
    'Keep at least {min}% in cash and at least 30% in stocks, after trading and at month end.': 'Gardez au moins {min} % en liquidités et au moins 30 % en actions, après vos ordres et en fin de mois.',
    'Sell underwater positions to realize at least {money} in losses this month.': 'Vendez des positions perdantes pour réaliser au moins {money} de pertes ce mois-ci.',
    'Sell at least half your opening units of {asset}. Still hold no more than half at month end.': 'Vendez au moins la moitié de vos parts initiales de {asset}. N’en détenez pas plus de la moitié en fin de mois.',
    'Commit at least {min}% to {asset}, despite its negative forecast. Maintain that weight through month end.': 'Engagez au moins {min} % sur {asset}, malgré sa prévision négative. Maintenez ce poids jusqu’à la fin du mois.',
    'Hold at least {min}% in {asset}, which the page predicts will fall, after trading and at month end.': 'Gardez au moins {min} % sur {asset}, que la page voit baisser, après vos ordres et en fin de mois.',
    'Accept a net loss of at least 0.5% and end with Paradox at least {drop} below the {start} recorded when offered. Contract rewards do not count.': 'Acceptez une perte nette d’au moins 0,5 % et terminez avec un Paradoxe inférieur d’au moins {drop} aux {start} relevés lors de l’offre. Les récompenses de contrat ne comptent pas.',
    'Hold no bonds or gold, and keep at least {min}% in stocks after trading and at month end.': 'Ne détenez ni obligations ni or, et gardez au moins {min} % en actions après vos ordres et en fin de mois.',
    'Choose 1 of 3 buffs': 'Choisissez 1 atout parmi 3',
    '{n} Paradox': '{n} Paradoxe',
    '+{n}% of net worth in cash': '+{n} % du patrimoine en liquidités',
    '{n} Paradox and +{money}': '{n} Paradoxe et +{money}',

    // Boss
    'The Crash': 'Le Krach',
    Severe: 'Sévère',
    Brutal: 'Brutal',
    Catastrophic: 'Catastrophique',
    'Bank failure: week {w}.': 'Faillite bancaire : semaine {w}.',
    'Gold call: week {w}.': 'Réquisition de l’or : semaine {w}.',
    'Sell orders are frozen in weeks {a} and {b}.': 'Les ordres de vente sont gelés les semaines {a} et {b}.',
    'Rebound: week {w}. A second crash can follow in the final week.': 'Rebond : semaine {w}. Un second krach peut suivre la dernière semaine.',
    'The threat strikes with the crash in week {w}.': 'La menace frappe avec le krach, semaine {w}.',

    // Run reports and events
    '{money} cash': '{money} en liquidités',
    'Nothing happens.': 'Il ne se passe rien.',
    'Luck is with you.': 'La chance est avec vous.',
    'Luck turns its back.': 'La chance vous tourne le dos.',
    'No fees next month.': 'Pas de frais le mois prochain.',
    '{month} week {w}': '{month}, semaine {w}',
    '{month} {year} · Week {w}': '{month} {year} · Semaine {w}',
    'You refused both contracts earlier this period: +{n} Paradox.': 'Vous avez refusé les deux contrats pendant cette période : +{n} Paradoxe.',
    'The Bank of United States closes its doors. You lose {money} of your deposits.': 'La Bank of United States ferme ses portes. Vous perdez {money} de vos dépôts.',
    'The Treasury calls in private gold at a {n}% discount.': 'Le Trésor réquisitionne l’or privé avec une décote de {n} %.',
    'Rates spike in the panic. Bonds burn with everything else.': 'Les taux s’envolent dans la panique. Les obligations brûlent avec tout le reste.',
    'Margin calls cascade. Speculative stocks are dumped at any price.': 'Les appels de marge s’enchaînent. Les valeurs spéculatives sont bradées à n’importe quel prix.',
    'Your Insurance Policy pays out {money}.': 'Votre Police d’assurance verse {money}.',
    'Patient Capital pays {money}.': 'Capital patient verse {money}.',
    'Patient Capital: {n}/{max} consecutive periods without trades.': 'Capital patient : {n}/{max} périodes consécutives sans ordre.',
    'Diversification Clause pays {money}.': 'Clause de diversification verse {money}.',
    'Someone noticed your failure. +{n} Paradox.': 'Quelqu’un a remarqué votre échec. +{n} Paradoxe.',
    'Contract reward: {n} Paradox.': 'Récompense du contrat : {n} Paradoxe.',
    'Contract reward: +{money}.': 'Récompense du contrat : +{money}.',
    'Contract reward: {n} Paradox and +{money}.': 'Récompense du contrat : {n} Paradoxe et +{money}.',
    'Allocations exceed 100%.': 'Les allocations dépassent 100 %.',
    'Not enough cash.': 'Liquidités insuffisantes.',

    // Title, intro, how to play
    'Pursue this covenant': 'Poursuivre ce pacte',
    'No covenant awaits you in this build. More acts are coming.': 'Aucun pacte ne vous attend dans cette version. D’autres actes arrivent.',
    'A time-traveling trader noir': 'Un polar boursier à travers le temps',
    'New run': 'Nouvelle partie',
    'Replay intro': 'Revoir l’introduction',
    Language: 'Langue',
    'Language:': 'Langue :',
    'Runs: {runs} · Acts cleared: {wins} · Best net worth: {best} · Story fragments: {frags}/10': 'Parties : {runs} · Actes réussis : {wins} · Meilleur patrimoine : {best} · Fragments d’histoire : {frags}/10',
    Continue: 'Continuer',
    'Already examined this period.': 'Déjà examinée pour cette période.',
    'Your contact has already talked this period.': 'Votre contact a déjà parlé pour cette période.',
    'Pick two different assets.': 'Choisissez deux actifs différents.',
    'Already compared.': 'Déjà comparés.',
    'No Focus left this period.': 'Plus de Concentration pour cette période.',
    'Needs {money} in uninvested cash (you have {cash}). Planned sales only free cash once confirmed.': 'Il faut {money} de liquidités non investies (vous avez {cash}). Les ventes prévues ne libèrent l’argent qu’une fois validées.',
    Menu: 'Menu',
    'Your run is saved automatically.': 'Votre partie est sauvegardée automatiquement.',
    'Abandon the run in progress? It cannot be recovered.': 'Abandonner la partie en cours ? Elle sera perdue.',
    Skip: 'Passer',
    'Tools available in 1929: bank deposits, Treasury bonds, gold, stocks. No short selling yet.': 'Outils disponibles en 1929 : dépôts bancaires, bons du Trésor, or, actions. Pas encore de vente à découvert.',
    'Step into the rain': 'Sortir sous la pluie',

    // HUD and journal
    'Boss · Week {w}/{n}': 'Boss · Semaine {w}/{n}',
    'Boss month': 'Mois du boss',
    'Month {m}/{n}': 'Mois {m}/{n}',
    'Net worth': 'Patrimoine',
    'cash {money}': 'liquidités {money}',
    Paradox: 'Paradoxe',
    Focus: 'Concentration',
    'No buffs': 'Aucun atout',
    'The ink is wrong: this line lies': 'L’encre est fausse : cette ligne ment',
    'The ink is true': 'L’encre est vraie',
    '✗ forged': '✗ falsifiée',
    'Spend 1 Focus': 'Dépenser 1 Concentration',
    decipher: 'déchiffrer',
    contact: 'contact',
    'not written': 'non écrit',
    'ASSET COMPARISON': 'COMPARAISON D’ACTIFS',
    'Before small price noise; deposit losses are excluded.': 'Avant le petit bruit des prix ; les pertes sur dépôts sont exclues.',
    INVESTIGATION: 'ENQUÊTE',
    'A quiet page. No great forces at play.': 'Une page calme. Aucune grande force à l’œuvre.',
    '(1 Focus + {money})': '(1 Concentration + {money})',
    '(1 Focus)': '(1 Concentration)',
    'Comparison asset {n}': 'Actif à comparer {n}',
    'Compare:': 'Comparer :',
    'Investigate:': 'Enquêter :',
    'The exchange refuses sell orders this week.': 'La Bourse refuse les ordres de vente cette semaine.',
    'Threats: {list}': 'Menaces : {list}',
    'Bank failure expected: week {w}.': 'Faillite bancaire attendue : semaine {w}.',
    'Gold is called in: week {w}.': 'L’or est réquisitionné : semaine {w}.',
    'The crash hits in week {w}.': 'Le krach frappe la semaine {w}.',
    'A torn note:': 'Une note déchirée :',
    '"{name}"': '« {name} »',
    'The bank fails in week {w}.': 'La banque fait faillite la semaine {w}.',
    'Gold is called in during week {w}.': 'L’or est réquisitionné pendant la semaine {w}.',
    'The page about {month}:': 'La page consacrée à {month} :',

    // Journal panel
    'Read the journal': 'Lire le journal',
    'The journal describes <b>{label}</b>. Its clarity depends on your Paradox.': 'Le journal décrit <b>{label}</b>. Sa clarté dépend de votre Paradoxe.',
    '<b>Decipher</b> a line to reveal it, sharpen it by one tier, and remove any forgery.': '<b>Déchiffrez</b> une ligne pour la révéler, la rendre plus nette d’un cran et effacer toute falsification.',
    '<b>Compare two assets</b> to learn which is expected to perform better, before small price noise. This does not include deposit losses, fees, tax or insurance.': '<b>Comparez deux actifs</b> pour savoir lequel devrait faire mieux, avant le petit bruit des prix. Cela n’inclut ni les pertes sur dépôts, ni les frais, ni l’impôt, ni l’assurance.',
    '<b>Trace a threat</b> to reveal a boss modifier. Investigate it again to learn its timing; discoveries persist through the boss.': '<b>Pistez une menace</b> pour révéler un modificateur du boss. Enquêtez à nouveau pour connaître son moment ; les découvertes restent valables tout le mois du boss.',
    '<b>Check the ink</b> to expose forged lines (useful at high Paradox).': '<b>Examinez l’encre</b> pour démasquer les lignes falsifiées (utile quand le Paradoxe est élevé).',
    '<b>Ask a contact</b> about the asset the journal leaves out. Costs 1 Focus + {money} in available cash. Profits still follow the usual Paradox rules.': '<b>Interrogez un contact</b> sur l’actif que le journal omet. Coûte 1 Concentration + {money} en liquidités disponibles. Les profits suivent toujours les règles habituelles du Paradoxe.',
    'Set your positions →': 'Placer vos positions →',
    'See the contracts →': 'Voir les contrats →',
    'Your holdings': 'Vos positions',

    // Contracts panel
    'Reward: {reward}': 'Récompense : {reward}',
    Sealed: 'Scellé',
    Sign: 'Signer',
    Contracts: 'Contrats',
    'Choose between two obligations, or refuse both for +{n} Paradox. Fail a signed contract and lose its reward... usually.': 'Choisissez entre deux obligations, ou refusez les deux pour +{n} Paradoxe. Échouez à un contrat signé et vous perdez sa récompense... en général.',
    'A force beyond you has sealed all but the first contract.': 'Une force qui vous dépasse a scellé tous les contrats sauf le premier.',
    'Refuse both (+{n} Paradox)': 'Refuser les deux (+{n} Paradoxe)',

    // Trade panel
    '{asset} target %': '{asset}, % visé',
    'Set your positions': 'Placer vos positions',
    'Liquidity freeze: you cannot sell this week.': 'Gel des liquidités : vous ne pouvez pas vendre cette semaine.',
    'Keep current positions': 'Garder les positions actuelles',
    'Commit &amp; play the week →': 'Valider et jouer la semaine →',
    'Commit &amp; continue →': 'Valider et continuer →',
    '✓ opening allocation fits; maintain it through month end': '✓ l’allocation initiale convient ; maintenez-la jusqu’à la fin du mois',
    '✗ invest at least 75%, with no holding above 25%': '✗ investissez au moins 75 %, sans position au-dessus de 25 %',
    '✓ enough bonds': '✓ assez d’obligations',
    '✗ not enough bonds': '✗ pas assez d’obligations',
    '✓ no trades': '✓ aucun ordre',
    '✗ this would trade': '✗ cela passerait des ordres',
    '✓ the journal suggests you can make it': '✓ le journal laisse penser que c’est possible',
    '… the journal suggests you may fall short': '… le journal laisse penser que ce sera insuffisant',
    '… forecast suggests the required loss, before costs': '… la prévision indique la perte requise, avant frais',
    '… target a net loss between 1% and 3%': '… visez une perte nette entre 1 % et 3 %',
    'Checked at resolution; satisfy all conditions through month end.': 'Vérifié à la résolution ; respectez toutes les conditions jusqu’à la fin du mois.',
    'Expected return (from the journal)': 'Rendement attendu (selon le journal)',
    "{pct} of your money is in assets the journal doesn't describe": '{pct} de votre argent est placé dans des actifs que le journal ne décrit pas',
    'Expected Paradox gain': 'Hausse de Paradoxe attendue',
    'Trades · fees · tax on realized gains': 'Ordres · frais · impôt sur plus-values réalisées',
    'Some sell orders are blocked this week.': 'Certains ordres de vente sont bloqués cette semaine.',
    Contract: 'Contrat',

    // Results
    forged: 'falsifiée',
    '✓ Contract fulfilled': '✓ Contrat rempli',
    '✗ Contract failed': '✗ Contrat échoué',
    'Choose a buff': 'Choisissez un atout',
    'Gained <b>{name}</b>.': 'Atout obtenu : <b>{name}</b>.',
    'Choose the asset to remember': 'Choisissez l’actif à mémoriser',
    'Readable for the next {n} periods.': 'Lisible pendant les {n} prochaines périodes.',
    'The ink runs. Pages rewrite themselves:': 'L’encre coule. Des pages se réécrivent :',
    'Next week →': 'Semaine suivante →',
    'Into {month} →': 'Cap sur {month} →',
    'Next month →': 'Mois suivant →',
    'See what became of you →': 'Voir ce que vous êtes devenu →',
    '{label}: the results': '{label} : les résultats',
    Asset: 'Actif',
    'Journal said': 'Selon le journal',
    Actual: 'Réel',
    'Fees {fees} · tax {tax}': 'Frais {fees} · impôt {tax}',
    'Your positions made {made}; a lucky trader could explain {plausible} (+{tol} tolerance) → +{gain} Paradox.': 'Vos positions ont rapporté {made} ; un trader chanceux pourrait expliquer {plausible} (+{tol} de tolérance) → +{gain} Paradoxe.',
    'Your trades': 'Vos transactions',
    'Refused both contracts': 'Refus des deux contrats',
    Events: 'Événements',
    Dissipation: 'Dissipation',
    'Dissipation (Quiet Money included)': 'Dissipation (Argent discret inclus)',
    'Start of period': 'Début de période',
    '· one week = ¼ month': '· une semaine = ¼ de mois',
    'Already added this period: refused both contracts': 'Déjà ajouté cette période : refus des deux contrats',
    'End of period': 'Fin de période',

    // Boss intro and end
    'an unknown threat. Your journal is too smudged to read it.': 'une menace inconnue. Votre journal est trop taché pour la lire.',
    'Thanks to your clear journal, you know more: the crash hits in <b>week {w}</b> ({severity})': 'Grâce à votre journal lisible, vous en savez plus : le krach frappe la <b>semaine {w}</b> ({severity})',
    ', the bank fails in <b>week {w}</b>': ', la banque fait faillite la <b>semaine {w}</b>',
    ', gold is called in during <b>week {w}</b>': ', l’or est réquisitionné la <b>semaine {w}</b>',
    "You don't know when it will strike. Threats reveal themselves as they hit.": 'Vous ignorez quand il frappera. Les menaces se révèlent en frappant.',
    'The crash is here. It is not the one from the history books.': 'Le krach est là. Ce n’est pas celui des livres d’histoire.',
    'Your Paradox tore the timeline: the boss gained an extra modifier.': 'Votre Paradoxe a déchiré le fil du temps : le boss gagne un modificateur supplémentaire.',
    'The month is played <b>week by week</b>. Focus for the whole month: {n}.': 'Ce mois se joue <b>semaine par semaine</b>. Concentration pour tout le mois : {n}.',
    'Finish {month} with at least <b>{threshold}</b>. You have {nw}.': 'Terminez {month} avec au moins <b>{threshold}</b>. Vous avez {nw}.',
    'Face it →': 'L’affronter →',
    'You survived {month}': 'Vous avez survécu à {month}',
    'When the dust settles, you are still standing. The journal grows warm in your hands, and the pages turn to a new year: 1987.': 'Quand la poussière retombe, vous êtes encore debout. Le journal tiédit entre vos mains, et les pages tournent vers une nouvelle année : 1987.',
    'Wiped out': 'Ruiné',
    "Your money is gone. The journal's pages go blank, and the rain washes you back to where you started.": 'Votre argent a disparu. Les pages du journal se vident, et la pluie vous ramène là où tout a commencé.',
    'Not enough': 'Pas assez',
    'You needed {money}. The journal closes itself. Somewhere, someone turns back to the first page.': 'Il vous fallait {money}. Le journal se referme tout seul. Quelque part, quelqu’un revient à la première page.',
    'Covenant fulfilled': 'Pacte honoré',
    'Covenant broken': 'Pacte rompu',
    'Your Paradox reached {n}.': 'Votre Paradoxe a atteint {n}.',
    'Final net worth': 'Patrimoine final',
    'Peak net worth': 'Patrimoine maximal',
    'Highest Paradox': 'Paradoxe maximal',
    '{done} done · {failed} failed': '{done} remplis · {failed} échoués',
    Seed: 'Graine',
    'Act II · 1987 is not in this build yet.': 'L’acte II · 1987 n’est pas encore dans cette version.',
    'Try again': 'Réessayer',
    Title: 'Menu principal',
  };
  for (const [k, v] of Object.entries(dict)) TT.STRINGS.fr[k] = typo(v);

  const tierNames = { clear: 'Nette', blurred: 'Floue', smudged: 'Tachée', vague: 'Vague', distorted: 'Déformée', rupture: 'Rupture' };
  for (const t of TT.CONFIG.paradox.tiers) t.name = tierNames[t.id] || t.name;

  overlay(TT.Journal.FOCUS_ACTIONS, {
    decipher: { name: 'Déchiffrer une ligne', desc: 'Une ligne devient plus nette d’un cran, est révélée si elle était cachée et ne peut plus être falsifiée.' },
    compare: { name: 'Comparer deux actifs', desc: 'Coûte 1 Concentration. Classe de façon fiable deux actifs avant le petit bruit des prix, sans révéler les rendements. Les faillites bancaires et l’assurance ne sont pas incluses.' },
    trace: { name: 'Pister une menace', desc: 'Coûte 1 Concentration. Révèle une menace du boss ; enquêtez à nouveau pour connaître son moment.' },
    ink: { name: 'Examiner l’encre', desc: 'Marque chaque ligne de la page comme vraie ou fausse.' },
    contact: { name: 'Interroger un contact', desc: 'Renseigne sur l’actif que le journal ne mentionne pas. Coûte 1 Concentration plus des liquidités. Les profits suivent les règles habituelles du Paradoxe.' },
  });

  const era = TT.ERAS[1929];
  const assets = {
    cash: { name: 'Dépôt bancaire', desc: 'Sûr comme une banque. Rapporte un petit intérêt. Les banques peuvent faire faillite.' },
    bonds: { name: 'Bons du Trésor américain', desc: 'Baissent quand les taux montent. Les investisseurs s’y réfugient quand les actions paniquent.' },
    gold: { name: 'Pièces d’or', desc: 'Fixé à 20,67 $ l’once. Ne rapporte rien, mais aucune banque ne peut vous le prendre.' },
    steel: { name: 'Aciéries Atlas', desc: 'Industrie lourde. Monte et baisse avec les commandes des usines.' },
    rail: { name: 'Rail Continental', desc: 'Vieille fortune. Dividendes réguliers, mouvements lents.' },
    radio: { name: 'Radio Radieuse', desc: 'La coqueluche du boom. Vit de battage et d’argent emprunté.' },
  };
  for (const a of era.assets) if (assets[a.id]) overlay(a, assets[a.id]);

  const twists = {
    bankScare: 'Une banque de Kansas City ferme ses portes dans la nuit. Les déposants font la queue sous la pluie.',
    earningsBoom: 'Les résultats trimestriels battent toutes les prévisions. Les journaux parlent d’une ère nouvelle.',
    fedTightening: 'La Réserve fédérale relève son taux d’escompte pour calmer la spéculation.',
    radioMania: 'Chaque barbier a son tuyau sur une valeur radio. Les courtiers ne suivent plus les ordres.',
    railStrike: 'Les cheminots du fret font grève dans trois États. Les usines manquent de charbon.',
    goldDrain: 'L’or file vers Londres. L’argent devient cher du jour au lendemain.',
  };
  for (const t of era.twists) if (twists[t.id]) t.headline = typo(twists[t.id]);

  overlay(era, {
    title: 'Acte I · New York, 1929',
    tagline: 'Le marché rugissant ne dort jamais. Celui qui réécrit votre journal non plus.',
    drivers: {
      rates: { name: 'Taux d’intérêt', short: 'Taux' },
      sentiment: { name: 'Sentiment du marché', short: 'Sentiment' },
      earnings: { name: 'Bénéfices des entreprises', short: 'Bénéfices' },
      credit: { name: 'Crédit et prêts au jour le jour', short: 'Crédit' },
    },
    headlines: {
      rates: {
        '-2': 'La Fed taille dans le taux d’escompte. L’argent est de nouveau bon marché.',
        '-1': 'Les taux se détendent d’un cran. Les banquiers desserrent leur col.',
        1: 'Les taux grimpent. La Fed fronce les sourcils devant Wall Street.',
        2: 'La Fed serre la vis. Emprunter coûte désormais du sang.',
      },
      sentiment: {
        '-2': 'La peur arpente le parquet de la Bourse. Personne ne veut sortir le dernier.',
        '-1': 'Les courtiers perdent leur aplomb. Les vendeurs dépassent les acheteurs.',
        1: 'L’optimisme à chaque coin de rue. Même les cireurs de chaussures achètent.',
        2: 'Folie. Des ménagères hypothèquent leur maison pour acheter à crédit.',
      },
      earnings: {
        '-2': 'Les commandes industrielles s’effondrent. Les hauts fourneaux refroidissent à Pittsburgh.',
        '-1': 'Les profits s’amollissent. Les entrepôts se remplissent d’invendus.',
        1: 'Des profits réguliers. Les aciéries tournent en deux équipes.',
        2: 'Des profits records. L’industrie ne construit pas assez vite.',
      },
      credit: {
        '-2': 'Les prêts au jour le jour se tarissent. Les courtiers rappellent chaque compte sur marge.',
        '-1': 'Les banques se font prudentes avec les prêts.',
        1: 'Crédit facile. Les courtiers prêtent neuf dollars pour un.',
        2: 'Un déluge d’argent emprunté se déverse sur le marché.',
      },
    },
    boss: {
      modifiers: {
        bankRun: { name: 'La Ruée sur les banques', desc: 'Une semaine, une banque fait faillite. Une large part de vos dépôts est perdue.', hint: 'Les banques ne sont pas aussi sûres qu’elles en ont l’air.' },
        liquidityFreeze: { name: 'La Bourse verrouillée', desc: 'Aucune vente pendant les semaines 1 et 2. Vous entrez dans le krach avec ce que vous détenez.', hint: 'Quand il viendra, les portes pourraient rester closes.' },
        deadCatBounce: { name: 'La Fausse Aube', desc: 'Un fort rebond suit le krach... puis un second effondrement la dernière semaine.', hint: 'Méfiez-vous de la première reprise.' },
        bondPanic: { name: 'Le Taux de fer', desc: 'Les taux s’envolent pendant le krach. Les obligations chutent avec les actions.', hint: 'Même le papier le plus sûr peut brûler.' },
        marginCascade: { name: 'L’Homme des marges', desc: 'Les ventes forcées font chuter les valeurs spéculatives 50 % plus fort la semaine du krach.', hint: 'Plus haut ils ont volé, plus dure sera la chute.' },
        goldCall: { name: 'La Réquisition de l’or', desc: 'Une semaine, le Trésor réquisitionne l’or privé avec une décote de 30 %.', hint: 'Même l’or n’échappe pas à leur portée.' },
      },
    },
  });

  const events = {
    reporter: {
      title: 'Un journaliste à votre porte',
      text: 'Un type nerveux du Herald, chapeau dégoulinant. « On dit que vous avez prévu le dernier mouvement au jour près. Comment ? »',
      choices: ['Lui glisser 300 $ pour qu’il oublie votre nom', 'Lui dire que c’était de la chance', 'Fermer la porte'],
    },
    landlady: {
      title: 'Mme Kowalski',
      text: 'Votre logeuse vous coince dans l’escalier. « Un homme malin comme vous... un tuyau pour une pauvre veuve ? »',
      choices: ['Lui donner un vrai tuyau (+200 $ de loyer offert)', 'Lui conseiller de laisser son argent à la banque'],
    },
    stranger: {
      title: 'L’homme au manteau gris',
      text: 'De l’autre côté de la rue, sous le métro aérien, un homme en manteau gris surveille votre fenêtre depuis trois nuits.',
      choices: ['Quitter la ville une semaine (coûte 3 % des liquidités)', 'L’affronter', 'Tirer les rideaux'],
    },
    poker: {
      title: 'Une partie au speakeasy',
      text: 'Derrière la blanchisserie de Mott Street, une table de poker et une chaise qui porte votre nom.',
      choices: ['Jouer 500 $', 'Boire un verre et partir'],
    },
    broker: {
      title: 'L’offre de votre courtier',
      text: '« Pour un client comme vous, aucune commission le mois prochain. Dites-moi juste d’abord ce que vous achetez. »',
      choices: ['Accepter (pas de frais le mois prochain, +4 Paradoxe)', 'Décliner'],
    },
  };
  for (const e of era.events) {
    const tr = events[e.id];
    if (!tr) continue;
    e.title = typo(tr.title);
    e.text = typo(tr.text);
    e.choices.forEach((c, i) => { if (tr.choices[i]) c.label = typo(tr.choices[i]); });
  }

  overlay(TT.STORY, {
    intro: [
      {
        place: 'Manhattan · 2026 · 23 h 48',
        lines: [
          'La salle des marchés est vide. Quarante écrans brillent en rouge.',
          'Vous avez misé le fonds sur une certitude. Ce n’en était pas une.',
          'Sur votre bureau, un paquet sans timbre et sans adresse d’expéditeur.',
        ],
      },
      {
        place: 'Le paquet',
        lines: [
          'À l’intérieur : un journal en cuir, sa couverture frappée de l’année 1929.',
          'Chaque page est remplie de cours, de dates et de gros titres. Des mois qui ont déjà eu lieu.',
          'L’écriture ressemble presque à la vôtre.',
          'Sur la première page, l’encre est encore fraîche : « Lisez bien. Dépensez bien. Qu’ils ne vous voient pas. »',
        ],
      },
      {
        place: 'New York · {startMonth} 1929',
        lines: [
          'Les lumières vacillent. Puis l’odeur de la fumée de charbon, de la laine mouillée, des cigares bon marché.',
          'La pluie sur une rue que vous n’avez vue qu’en photo. Quelque part, un téléscripteur crépite.',
          'Dans votre manteau : 10 000 $ en billets neufs, et le journal.',
          'Le marché rugit. Vous savez comment finit cette histoire. Ou vous croyez le savoir.',
        ],
      },
    ],
    howToPlay: [
      'Chaque mois, le journal vous dit ce qui se passera le mois suivant. Servez-vous-en.',
      'Les profits que personne ne pourrait expliquer font monter votre Paradoxe. Plus il est haut, plus le journal se brouille, ment et se réécrit.',
      'Dépensez votre Concentration pour enquêter, choisissez un contrat pour sa récompense, puis composez votre portefeuille.',
      'En {bossMonth}, le krach arrive. Ce ne sera pas celui des livres d’histoire. Terminez-le avec au moins {threshold}.',
    ],
    whispers: {
      firstGreed: 'Vous avez voulu toute la page. Les mains avides font baver l’encre.',
      allIn: 'Tous vos œufs dans le même panier. Encore. Vous n’apprenez jamais.',
      observer: 'Bien. Restez petit. Restez invisible.',
      quiet: 'Si discret. Presque comme si vous aviez déjà fait tout cela.',
      failPenalty: 'Vous aviez promis. Nous l’avons noté.',
      landlady: 'La veuve du troisième. Elle se souviendra de votre nom. Nous aussi.',
      stranger: 'Vous n’auriez pas dû traverser la rue.',
      highParadox: 'Les pages s’amincissent. Vous le sentez ?',
      pageFour: 'Cette page était plus facile la dernière fois.',
      bossAhead: 'Il arrive. Pas comme dans votre souvenir.',
    },
    covenants: [
      {
        title: 'Le Premier Pacte',
        note: 'Un bout de papier, plié entre les dernières pages : « Franchis le premier seuil sans laisser l’encre couler au-delà de quarante. »',
        rule: 'Terminez l’acte I sans que votre Paradoxe ne dépasse jamais 40.',
        fragment: [
          'Fragment I · Ce journal n’est pas le vôtre.',
          'La dernière page était blanche quand vous l’avez ouvert. Elle porte maintenant une seule ligne, d’une main qui n’est pas tout à fait la vôtre :',
          '« Quelqu’un a écrit ceci pour toi. Demande-toi qui profite de ta réussite. »',
        ],
      },
    ],
  });

  overlay(TT.BUFFS, {
    steadyHands: { name: 'Mains sûres', desc: 'Le bruit aléatoire des prix est réduit de 75 %.' },
    wireService: { name: 'Agence télégraphique', desc: '+1 Concentration chaque mois.' },
    lowProfile: { name: 'Profil bas', desc: 'Le Paradoxe gagné sur les profits est réduit de 30 %.' },
    brokerFriend: { name: 'Courtier ami', desc: 'Aucun frais de transaction.' },
    insurance: { name: 'Police d’assurance', desc: 'Une fois par acte, couvre la moitié de la perte au-delà de 5 %, dans la limite de 8 % de la valeur du portefeuille.' },
    inkReader: { name: 'Lecteur d’encre', desc: 'Les lignes fausses du journal sont toujours signalées.' },
    secondSight: { name: 'Seconde vue', desc: 'Le journal se lit comme si votre Paradoxe était inférieur de 20.' },
    quietMoney: { name: 'Argent discret', desc: 'Le Paradoxe se dissipe de 5 de plus chaque mois.' },
    patientCapital: { name: 'Capital patient', desc: 'Toutes les deux périodes consécutives sans ordre, reçoit 1 % de la valeur du portefeuille en liquidités. Passer un ordre remet le compteur à zéro.' },
    diversification: { name: 'Clause de diversification', desc: 'Terminez une période avec au moins trois positions hors liquidités pesant chacune 15 à 35 % du portefeuille pour recevoir 0,4 % en liquidités.' },
    selectiveMemory: { name: 'Mémoire sélective', desc: 'Choisissez un actif. Sa prévision reste lisible sous forme de fourchette fiable pendant les deux prochaines périodes, même absente ou falsifiée.' },
  });

  const art = [
    ['An empty trading floor at night', 'Une salle des marchés vide, la nuit'],
    ['NO RETURN ADDRESS', 'SANS ADRESSE D’EXPÉDITEUR'],
    ['An open leather journal under a lamp', 'Un journal de cuir ouvert sous une lampe'],
    ['>March 1929<', '>Mars 1929<'],
    ['>Read carefully.<', '>Lisez bien.<'],
    ['>Spend wisely.<', '>Dépensez bien.<'],
    ['>Don\'t let them<', '>Qu’ils ne vous<'],
    ['>see you.<', '>voient pas.<'],
    ['A rainy New York street in 1929', 'Une rue pluvieuse de New York en 1929'],
    ['Ticker tape and a clock', 'Bande de téléscripteur et horloge'],
  ];
  for (const key of Object.keys(TT.ART)) {
    for (const [en, tr] of art) TT.ART[key] = TT.ART[key].split(en).join(tr);
  }
}());
