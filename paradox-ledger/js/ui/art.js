// Inline SVG illustrations (noir style). Kept as code so the game works offline from a single file.
window.TT = window.TT || {};

TT.ART = {
  office: `
<svg viewBox="0 0 400 240" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="An empty trading floor at night">
  <defs>
    <radialGradient id="o-glow" cx="50%" cy="60%" r="60%"><stop offset="0" stop-color="#7a1010" stop-opacity=".55"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
    <linearGradient id="o-win" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a1d24"/><stop offset="1" stop-color="#2b2f38"/></linearGradient>
  </defs>
  <rect width="400" height="240" fill="#07080a"/>
  <rect x="20" y="16" width="360" height="120" fill="url(#o-win)"/>
  <g fill="#0c0d10">
    <rect x="30" y="70" width="26" height="66"/><rect x="60" y="50" width="20" height="86"/><rect x="84" y="80" width="34" height="56"/>
    <rect x="124" y="36" width="18" height="100"/><rect x="146" y="64" width="30" height="72"/><rect x="232" y="44" width="22" height="92"/>
    <rect x="258" y="74" width="40" height="62"/><rect x="302" y="30" width="16" height="106"/><rect x="322" y="66" width="48" height="70"/>
  </g>
  <g fill="#c9b37a" opacity=".5">
    <rect x="64" y="60" width="3" height="3"/><rect x="72" y="84" width="3" height="3"/><rect x="130" y="50" width="3" height="3"/>
    <rect x="236" y="70" width="3" height="3"/><rect x="306" y="44" width="3" height="3"/><rect x="340" y="90" width="3" height="3"/>
  </g>
  <g stroke="#000" stroke-width="4"><line x1="140" y1="16" x2="140" y2="136"/><line x1="260" y1="16" x2="260" y2="136"/></g>
  <rect width="400" height="240" fill="url(#o-glow)"/>
  <g>
    <rect x="70" y="112" width="70" height="44" fill="#120708" stroke="#3a0d0d"/>
    <rect x="165" y="104" width="70" height="50" fill="#120708" stroke="#3a0d0d"/>
    <rect x="260" y="112" width="70" height="44" fill="#120708" stroke="#3a0d0d"/>
    <polyline points="74,124 88,128 98,126 110,140 124,146 136,152" fill="none" stroke="#d33" stroke-width="2"/>
    <polyline points="169,114 185,118 197,130 210,128 222,144 232,150" fill="none" stroke="#d33" stroke-width="2"/>
    <polyline points="264,122 280,130 292,128 304,142 316,146 326,154" fill="none" stroke="#d33" stroke-width="2"/>
  </g>
  <rect x="0" y="168" width="400" height="72" fill="#14100c"/>
  <rect x="0" y="166" width="400" height="4" fill="#2a2018"/>
  <g transform="translate(176 176)">
    <rect width="54" height="34" fill="#6b5a42" stroke="#2a2018"/>
    <line x1="27" y1="0" x2="27" y2="34" stroke="#3b2f22" stroke-width="3"/>
    <line x1="0" y1="17" x2="54" y2="17" stroke="#3b2f22" stroke-width="3"/>
  </g>
  <text x="200" y="232" text-anchor="middle" fill="#5a5048" font-family="Courier New, monospace" font-size="9">NO RETURN ADDRESS</text>
</svg>`,

  journal: `
<svg viewBox="0 0 400 240" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="An open leather journal under a lamp">
  <defs>
    <radialGradient id="j-lamp" cx="50%" cy="35%" r="65%"><stop offset="0" stop-color="#e8d9a8" stop-opacity=".35"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
  </defs>
  <rect width="400" height="240" fill="#060606"/>
  <rect width="400" height="240" fill="url(#j-lamp)"/>
  <g transform="translate(70 50) rotate(-3 130 80)">
    <path d="M0 10 Q65 0 130 12 L130 170 Q65 158 0 168 Z" fill="#d8ccad"/>
    <path d="M130 12 Q195 0 260 10 L260 168 Q195 158 130 170 Z" fill="#e2d7b9"/>
    <path d="M-8 6 L-8 176 Q65 164 130 178 Q195 164 268 176 L268 6" fill="none" stroke="#3a2416" stroke-width="6"/>
    <line x1="130" y1="12" x2="130" y2="170" stroke="#8a7a5a" stroke-width="2"/>
    <text x="24" y="38" font-family="Segoe Script, Brush Script MT, cursive" font-size="13" fill="#2b2118">March 1929</text>
    <g stroke="#3b3024" stroke-width="1.4" opacity=".75">
      <line x1="20" y1="56" x2="110" y2="58"/><line x1="20" y1="72" x2="96" y2="73"/><line x1="20" y1="88" x2="114" y2="90"/>
      <line x1="20" y1="104" x2="80" y2="105"/><line x1="20" y1="120" x2="108" y2="122"/><line x1="20" y1="136" x2="90" y2="137"/>
    </g>
    <text x="150" y="40" font-family="Segoe Script, Brush Script MT, cursive" font-size="11" fill="#7a0f0f">Read carefully.</text>
    <text x="150" y="60" font-family="Segoe Script, Brush Script MT, cursive" font-size="11" fill="#7a0f0f">Spend wisely.</text>
    <text x="150" y="80" font-family="Segoe Script, Brush Script MT, cursive" font-size="11" fill="#7a0f0f">Don't let them</text>
    <text x="150" y="98" font-family="Segoe Script, Brush Script MT, cursive" font-size="11" fill="#7a0f0f">see you.</text>
    <path d="M200 112 q6 14 2 30 q-2 8 4 14" fill="none" stroke="#7a0f0f" stroke-width="2" opacity=".6"/>
  </g>
  <rect x="0" y="214" width="400" height="26" fill="#0b0907"/>
</svg>`,

  street: `
<svg viewBox="0 0 400 240" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="A rainy New York street in 1929">
  <defs>
    <linearGradient id="s-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d0f13"/><stop offset="1" stop-color="#2a2d33"/></linearGradient>
    <radialGradient id="s-lamp" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(300 92) scale(90 140)"><stop offset="0" stop-color="#f0e2b0" stop-opacity=".45"/><stop offset="1" stop-color="#f0e2b0" stop-opacity="0"/></radialGradient>
  </defs>
  <rect width="400" height="240" fill="url(#s-sky)"/>
  <g fill="#0a0b0d">
    <rect x="0" y="60" width="50" height="120"/><rect x="54" y="30" width="36" height="150"/>
    <path d="M100 180 V50 h10 V36 h8 V20 h4 V36 h8 V50 h10 V180 Z"/>
    <rect x="150" y="70" width="44" height="110"/><rect x="198" y="44" width="30" height="136"/>
    <path d="M236 180 V64 h6 V54 h20 V64 h6 V180 Z"/><rect x="330" y="50" width="70" height="130"/>
  </g>
  <g fill="#c9a85a" opacity=".55">
    <rect x="62" y="44" width="4" height="4"/><rect x="74" y="70" width="4" height="4"/><rect x="108" y="66" width="3" height="4"/>
    <rect x="160" y="90" width="4" height="4"/><rect x="206" y="58" width="4" height="4"/><rect x="342" y="72" width="4" height="4"/><rect x="360" y="110" width="4" height="4"/>
  </g>
  <rect x="0" y="180" width="400" height="60" fill="#121418"/>
  <g opacity=".25"><rect x="290" y="186" width="20" height="50" fill="#f0e2b0"/><rect x="102" y="186" width="14" height="40" fill="#c9a85a"/></g>
  <rect width="400" height="240" fill="url(#s-lamp)"/>
  <g fill="#050506">
    <rect x="298" y="70" width="4" height="112"/><path d="M290 70 h20 l-4 -10 h-12 Z"/>
    <g transform="translate(232 120)">
      <path d="M8 -6 h22 l4 6 h-30 Z"/><rect x="12" y="-14" width="14" height="10" rx="2"/>
      <path d="M10 0 h18 l6 52 h-30 Z"/><rect x="11" y="52" width="6" height="10"/><rect x="21" y="52" width="6" height="10"/>
    </g>
  </g>
  <text x="300" y="58" text-anchor="middle" fill="#a11" font-family="Georgia, serif" font-size="8" opacity=".8">WALL ST</text>
</svg>`,

  title: `
<svg viewBox="0 0 400 160" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Ticker tape and a clock">
  <rect width="400" height="160" fill="none"/>
  <g transform="translate(200 78)">
    <circle r="54" fill="none" stroke="#c9b37a" stroke-width="2" opacity=".7"/>
    <circle r="48" fill="none" stroke="#c9b37a" stroke-width="1" opacity=".35"/>
    <line x1="0" y1="0" x2="0" y2="-38" stroke="#e6dcc0" stroke-width="3" class="hand-slow"/>
    <line x1="0" y1="0" x2="28" y2="0" stroke="#b01414" stroke-width="2" class="hand-fast"/>
    <circle r="4" fill="#e6dcc0"/>
  </g>
  <path d="M0 140 C60 120 120 150 200 132 C280 114 340 146 400 128" fill="none" stroke="#c9b37a" stroke-width="10" opacity=".18"/>
</svg>`,
};
