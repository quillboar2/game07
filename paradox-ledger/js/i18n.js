// Localization. Source strings are English and double as dictionary keys; translations live in js/i18n/<lang>.js.
// The language is fixed for a page load: switching it saves the choice and reloads the page.
window.TT = window.TT || {};

TT.LANGUAGES = { en: 'English', fr: 'Français' };
TT.STRINGS = { fr: {} };
TT.missingStrings = {};

TT.lang = (() => {
  const ok = (l) => (l && TT.LANGUAGES[l] ? l : null);
  try {
    const fromUrl = ok(new URLSearchParams(window.location.search).get('lang'));
    if (fromUrl) return fromUrl;
  } catch (e) { /* ignore */ }
  try {
    const saved = JSON.parse(window.localStorage.getItem('paradox-ledger.profile') || 'null');
    const fromProfile = ok(saved && saved.settings && saved.settings.language);
    if (fromProfile) return fromProfile;
  } catch (e) { /* storage unavailable */ }
  const nav = (navigator.language || 'en').slice(0, 2).toLowerCase();
  return ok(nav) || 'en';
})();
document.documentElement.lang = TT.lang;

TT.t = (text, vars) => {
  let out = text;
  if (TT.lang !== 'en') {
    const dict = TT.STRINGS[TT.lang] || {};
    if (Object.prototype.hasOwnProperty.call(dict, text)) out = dict[text];
    else TT.missingStrings[text] = true;
  }
  if (vars) out = out.replace(/\{(\w+)\}/g, (m, k) => (Object.prototype.hasOwnProperty.call(vars, k) ? vars[k] : m));
  return out;
};

TT.cap = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);

TT.fmtNum = (v, digits = 0) => (TT.lang === 'fr'
  ? Math.abs(v).toLocaleString('fr-FR', { minimumFractionDigits: digits, maximumFractionDigits: digits })
  : Math.abs(v).toFixed(digits));

TT.fmtPct = (v, digits = 1) => {
  const sign = v >= 0 ? '+' : '−';
  return TT.lang === 'fr' ? `${sign}${TT.fmtNum(v, digits)}\u00a0%` : `${sign}${Math.abs(v).toFixed(digits)}%`;
};

TT.fmtMoney = (v) => {
  const n = Math.round(Math.abs(v));
  if (TT.lang === 'fr') return (v < 0 ? '−' : '') + n.toLocaleString('fr-FR') + '\u00a0$';
  return (v < 0 ? '−$' : '$') + n.toLocaleString('en-US');
};

TT.fmtPrice = (v) => (TT.lang === 'fr' ? `${TT.fmtNum(v, 2)}\u00a0$` : `$${v.toFixed(2)}`);

// Unsigned share of a whole, e.g. "40%" / "40 %".
TT.fmtShare = (v, digits = 0) => (TT.lang === 'fr' ? `${TT.fmtNum(v, digits)}\u00a0%` : `${Math.abs(v).toFixed(digits)}%`);
