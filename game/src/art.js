// Original SVG creatures, drawn in code: no image files, no network.
const svg = (inner, w = 190, h = 168) =>
  `<svg viewBox="0 0 190 168" width="${w}" height="${h}" role="img">${inner}</svg>`;
const eyes = (x1, x2, y, r = 5, color = '#ffd98a') =>
  `<circle cx="${x1}" cy="${y}" r="${r}" fill="${color}"/><circle cx="${x2}" cy="${y}" r="${r}" fill="${color}"/>`;

export const ART = {
  hero: svg(`
    <ellipse cx="95" cy="158" rx="52" ry="8" fill="rgba(0,0,0,.45)"/>
    <path d="M95 18 L126 66 L138 150 L52 150 L64 66 Z" fill="#3d5a66"/>
    <path d="M95 18 L126 66 L118 150 L72 150 L64 66 Z" fill="#4d7282"/>
    <circle cx="95" cy="46" r="21" fill="#e8b98a"/>
    <path d="M72 44 Q95 12 118 44 L112 30 Q95 18 78 30 Z" fill="#2c2015"/>
    ${eyes(87, 103, 46, 3.4, '#33241a')}
    <path d="M64 84 L34 118" stroke="#e8b98a" stroke-width="11" stroke-linecap="round"/>
    <path d="M126 84 L150 106" stroke="#e8b98a" stroke-width="11" stroke-linecap="round"/>
    <rect x="140" y="98" width="26" height="34" rx="5" fill="#2c2015" stroke="#f2c14e" stroke-width="2.5"/>
    <circle cx="153" cy="115" r="9" fill="#ffb35c"/>
    <circle cx="153" cy="115" r="16" fill="rgba(255,160,70,.35)"/>
    <rect x="66" y="104" width="58" height="9" fill="#8a5a1e"/>
    <circle cx="95" cy="108" r="6" fill="#f2c14e"/>`),
  imp: svg(`
    <ellipse cx="95" cy="156" rx="44" ry="8" fill="rgba(0,0,0,.45)"/>
    <path d="M58 52 Q40 18 66 30 Q74 44 70 58 Z" fill="#8a2f16"/>
    <path d="M132 52 Q150 18 124 30 Q116 44 120 58 Z" fill="#8a2f16"/>
    <ellipse cx="95" cy="98" rx="46" ry="52" fill="#c65a1e"/>
    <ellipse cx="95" cy="116" rx="30" ry="34" fill="#e8843c"/>
    ${eyes(78, 112, 78, 7)}
    <path d="M74 104 Q95 122 116 104 L108 116 L100 106 L92 116 L84 106 Z" fill="#fff3d9"/>
    <path d="M52 104 L26 132 M138 104 L164 132" stroke="#c65a1e" stroke-width="13" stroke-linecap="round"/>
    <path d="M95 44 Q84 24 96 10 Q108 26 100 44 Q116 34 112 52 Q95 62 80 50 Q76 34 95 44Z" fill="#ffb35c"/>`),
  hound: svg(`
    <ellipse cx="95" cy="156" rx="58" ry="8" fill="rgba(0,0,0,.45)"/>
    <path d="M30 96 Q14 70 30 52 Q44 66 44 92 Z" fill="#4a4038"/>
    <ellipse cx="92" cy="106" rx="56" ry="36" fill="#5c5148"/>
    <circle cx="140" cy="84" r="27" fill="#6b5f52"/>
    <path d="M156 92 L182 104 L154 114 Z" fill="#6b5f52"/>
    <path d="M124 62 L116 34 L140 52 Z M146 60 L150 32 L162 56 Z" fill="#4a4038"/>
    ${eyes(146, 146, 80, 5, '#ff8a3c')}
    <path d="M160 108 L168 118 L176 106" stroke="#fff3d9" stroke-width="4" fill="none"/>
    <path d="M56 134 L50 156 M82 138 L80 156 M116 138 L118 156 M140 132 L148 156" stroke="#4a4038" stroke-width="11" stroke-linecap="round"/>
    <path d="M62 84 Q92 66 122 84" stroke="#ff8a3c" stroke-width="5" fill="none" stroke-dasharray="3 9" stroke-linecap="round"/>`),
  moth: svg(`
    <ellipse cx="95" cy="158" rx="40" ry="7" fill="rgba(0,0,0,.4)"/>
    <ellipse cx="48" cy="76" rx="44" ry="30" fill="#7a6a58" transform="rotate(-24 48 76)"/>
    <ellipse cx="142" cy="76" rx="44" ry="30" fill="#7a6a58" transform="rotate(24 142 76)"/>
    <ellipse cx="56" cy="116" rx="34" ry="22" fill="#5c5148" transform="rotate(18 56 116)"/>
    <ellipse cx="134" cy="116" rx="34" ry="22" fill="#5c5148" transform="rotate(-18 134 116)"/>
    <circle cx="48" cy="70" r="9" fill="#ffb35c"/><circle cx="142" cy="70" r="9" fill="#ffb35c"/>
    <ellipse cx="95" cy="102" rx="20" ry="44" fill="#4a4038"/>
    <circle cx="95" cy="56" r="17" fill="#5c5148"/>
    ${eyes(88, 102, 54, 5, '#ffc46b')}
    <path d="M86 42 Q70 20 54 22 M104 42 Q120 20 136 22" stroke="#4a4038" stroke-width="4" fill="none" stroke-linecap="round"/>`),
  golem: svg(`
    <ellipse cx="95" cy="158" rx="56" ry="9" fill="rgba(0,0,0,.5)"/>
    <path d="M48 66 L72 34 L122 34 L144 66 L138 148 L54 148 Z" fill="#5c4a3a"/>
    <path d="M72 34 L96 60 L122 34 L144 66 L118 88 L70 88 L48 66 Z" fill="#6f5942"/>
    <path d="M48 76 L20 128 M144 76 L170 128" stroke="#5c4a3a" stroke-width="24" stroke-linecap="round"/>
    <circle cx="22" cy="134" r="15" fill="#4a382a"/><circle cx="168" cy="134" r="15" fill="#4a382a"/>
    ${eyes(80, 110, 66, 6, '#ff8a3c')}
    <path d="M78 96 L96 118 L84 140 M112 92 L104 116 L120 136" stroke="#ff8a3c" stroke-width="4" fill="none" stroke-linecap="round"/>
    <circle cx="95" cy="106" r="10" fill="#ffb35c"/><circle cx="95" cy="106" r="18" fill="rgba(255,140,60,.3)"/>`),
  warden: svg(`
    <ellipse cx="95" cy="158" rx="50" ry="8" fill="rgba(0,0,0,.5)"/>
    <path d="M95 26 L130 74 L140 150 L50 150 L60 74 Z" fill="#37414a"/>
    <path d="M95 26 L130 74 L120 150 L70 150 L60 74 Z" fill="#46525e"/>
    <circle cx="95" cy="56" r="22" fill="#2c343c"/>
    <path d="M74 48 Q95 30 116 48 L110 36 Q95 26 80 36 Z" fill="#f2c14e"/>
    ${eyes(86, 104, 56, 4.5, '#ff8a3c')}
    <path d="M60 92 L30 124 M130 92 L158 118" stroke="#37414a" stroke-width="15" stroke-linecap="round"/>
    <path d="M158 118 L176 78" stroke="#c9d4dc" stroke-width="7" stroke-linecap="round"/>
    <path d="M176 78 L186 58 L168 70 Z" fill="#e8f0f4"/>
    <rect x="70" y="98" width="50" height="34" rx="6" fill="#2c343c" stroke="#f2c14e" stroke-width="2.5"/>
    <path d="M95 106 Q84 118 95 128 Q106 118 95 106Z" fill="#ff8a3c"/>`),
  twins: svg(`
    <ellipse cx="95" cy="156" rx="58" ry="8" fill="rgba(0,0,0,.45)"/>
    <ellipse cx="62" cy="106" rx="34" ry="42" fill="#c65a1e"/>
    <ellipse cx="128" cy="106" rx="34" ry="42" fill="#b33a26"/>
    ${eyes(50, 74, 92, 6)}${eyes(116, 140, 92, 6)}
    <path d="M48 116 Q62 128 76 116 M114 116 Q128 128 142 116" stroke="#fff3d9" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M62 62 Q52 40 64 28 Q76 42 70 62 Q84 52 82 70 Q62 80 46 68 Q44 52 62 62Z" fill="#ffb35c"/>
    <path d="M128 62 Q118 40 130 28 Q142 42 136 62 Q150 52 148 70 Q128 80 112 68 Q110 52 128 62Z" fill="#ffc46b"/>
    <path d="M92 118 Q95 108 98 118" stroke="#8a2f16" stroke-width="6" fill="none"/>`),
  boss: svg(`
    <ellipse cx="95" cy="160" rx="66" ry="9" fill="rgba(0,0,0,.55)"/>
    <path d="M40 60 Q16 20 48 26 Q62 44 56 66 Z" fill="#5c2a10"/>
    <path d="M150 60 Q174 20 142 26 Q128 44 134 66 Z" fill="#5c2a10"/>
    <path d="M95 30 L140 78 L148 152 L42 152 L50 78 Z" fill="#6e3418"/>
    <path d="M95 30 L140 78 L128 152 L62 152 L50 78 Z" fill="#8a4520"/>
    ${eyes(76, 114, 74, 8, '#ffe2a1')}
    <path d="M66 104 Q95 128 124 104 L114 122 L103 108 L95 124 L86 108 L76 122 Z" fill="#fff3d9"/>
    <path d="M50 96 L16 138 M140 96 L174 138" stroke="#6e3418" stroke-width="20" stroke-linecap="round"/>
    <circle cx="95" cy="132" r="15" fill="#ffb35c"/>
    <circle cx="95" cy="132" r="26" fill="rgba(255,140,60,.35)"/>
    <path d="M95 132 Q82 114 95 100 Q108 114 95 132Z" fill="#ffe2a1"/>
    <path d="M70 44 Q95 24 120 44" stroke="#f2c14e" stroke-width="6" fill="none" stroke-linecap="round"/>`, 252, 222),
};
