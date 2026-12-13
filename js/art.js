// Character art — original chibi anime SVGs (transparent background).
// Every function returns a complete <svg>. Gradient ids are numbered per call so
// many characters can be on one screen.
const ART = {
  _n: 0,
  // Avatar colour sets for the hero
  parts: {
    hair: { navy: ['#2b2d6e', '#5960c8'], silver: ['#b9bfe0', '#ffffff'], crimson: ['#a3203c', '#ff6b86'], gold: ['#d99a16', '#fff0a0'], mint: ['#24a28b', '#a6ffe9'] },
    eyes: { blue: ['#1b1460', '#3a7bff', '#7ff3ff'], pink: ['#4a0a33', '#ff4f9a', '#ffc2dc'], gold: ['#4a3000', '#e6a91f', '#fff3b0'], violet: ['#22094d', '#9a5bff', '#e0c8ff'] },
    scarf: { blue: '#2f74d9', pink: '#ff4f9a', cyan: '#1fb5d6', violet: '#7a4bd1', gold: '#e0a21c' },
  },
  // Hero forms by level (Character Progression)
  forms: {
    novice: { tunic: '#f6f0df', trim: '#e3b341', legs: '#26306b', boots: '#9a4a2f', cuff: '#7a3520', arm: '#f6f0df', glow: '', blade: ['#ffffff', '#c9d6e6'], pauldron: false },
    elite: { tunic: '#2a3f8a', trim: '#d5deef', legs: '#1b2552', boots: '#eef2f8', cuff: '#9fb0cc', arm: '#2a3f8a', glow: '#5fd4ff', blade: ['#e8fbff', '#5fd4ff'], pauldron: true },
    legend: { tunic: '#17172a', trim: '#3a8bff', legs: '#101020', boots: '#17172a', cuff: '#3a8bff', arm: '#17172a', glow: '#3a8bff', blade: ['#dff0ff', '#2f7bff'], pauldron: true },
  },

  // Eyes helper: anime eye with gradient iris and two highlights
  eye(cx, cy, rx, ry, grad, lash = 2.2) {
    return `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#${grad})"/>
      <circle cx="${cx}" cy="${cy + ry * .2}" r="${rx * .48}" fill="#120b2e"/>
      <circle cx="${cx - rx * .4}" cy="${cy - ry * .42}" r="${rx * .38}" fill="#fff"/><circle cx="${cx + rx * .4}" cy="${cy + ry * .5}" r="${rx * .17}" fill="#fff"/>
      <path d="M${cx - rx * 1.3} ${cy - ry * .82} Q${cx} ${cy - ry * 1.4} ${cx + rx * 1.3} ${cy - ry * .82}" stroke="#120b2e" stroke-width="${lash}" fill="none" stroke-linecap="round"/>`;
  },
  aura(id, color) {
    return `<radialGradient id="${id}"><stop offset="0" stop-color="${color}" stop-opacity=".5"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient>`;
  },

  // ---------- Hero: TOEIC Slayer ----------
  hero: (L = {}) => {
    const n = ++ART._n, P = ART.parts;
    const hair = P.hair[L.hair] || P.hair.navy, eye = P.eyes[L.eyes] || P.eyes.blue, cape = P.scarf[L.scarf] || P.scarf.blue;
    const F = ART.forms[L.form] || ART.forms.novice, acc = L.acc || 'none', wp = L.weapon || 'sword';
    const glow = F.glow ? `<rect x="38.5" y="56" width="9" height="52" rx="4.5" fill="${F.glow}" opacity=".45"/>` : '';
    const weapon = {
      sword: `${glow}<path d="M40.5 106 V62 L43 55 L45.5 62 V106Z" fill="url(#hB${n})" stroke="#8aa0b8" stroke-width=".8"/>
        <rect x="33" y="104" width="20" height="4.5" rx="2.2" fill="#e3b341"/><rect x="41" y="108" width="4" height="10" rx="1.5" fill="#6b3f22"/><circle cx="43" cy="119.5" r="2.6" fill="#e3b341"/>`,
      katana: `${glow}<path d="M42 106 Q38 82 44 54 Q45 82 45.5 106Z" fill="url(#hB${n})" stroke="#8aa0b8" stroke-width=".8"/>
        <ellipse cx="43.5" cy="107" rx="7" ry="2.4" fill="#2a2235"/><rect x="41.5" y="109" width="4" height="13" rx="1.5" fill="#b3213f"/>`,
      staff: `<rect x="41" y="62" width="4.5" height="58" rx="2.2" fill="#7a4a24"/><path d="M35 66 Q43 72 51 66 L48 60 Q43 65 38 60Z" fill="#e3b341"/>
        <circle cx="43.2" cy="54" r="10" fill="${F.glow || '#38e1ff'}" opacity=".35"/><circle cx="43.2" cy="54" r="6.5" fill="${F.glow || '#38e1ff'}"/><circle cx="41" cy="51.5" r="2.2" fill="#fff"/>`,
    }[wp] || '';
    const back = {
      cat: `<path d="M47 36 L43 8 L62 25Z" fill="${hair[0]}"/><path d="M93 36 L97 8 L78 25Z" fill="${hair[0]}"/><path d="M50 30 L48 16 L58 26Z" fill="#ff9ec4"/><path d="M90 30 L92 16 L82 26Z" fill="#ff9ec4"/>`,
      horns: `<path d="M52 30 Q36 16 42 0 Q46 16 60 24Z" fill="#3a1f4f"/><path d="M88 30 Q104 16 98 0 Q94 16 80 24Z" fill="#3a1f4f"/>`,
    }[acc] || '';
    const front = {
      crown: `<path d="M56 23 L58 7 L65 15 L70 3 L75 15 L82 7 L84 23Z" fill="#ffcf3f" stroke="#a8761a" stroke-width="1.2"/><circle cx="70" cy="16" r="2.6" fill="#ff4f9a"/>`,
      glasses: `<circle cx="61" cy="57" r="8.5" fill="#38e1ff1a" stroke="#13294b" stroke-width="1.8"/><circle cx="79" cy="57" r="8.5" fill="#38e1ff1a" stroke="#13294b" stroke-width="1.8"/><path d="M69.5 56 Q70 54.5 70.5 56" stroke="#13294b" stroke-width="1.8" fill="none"/>`,
      halo: `<ellipse cx="70" cy="6" rx="17" ry="3.8" fill="none" stroke="#ffcf3f" stroke-width="3"/>`,
    }[acc] || '';
    const aura = L.form === 'legend' ? `<g class="aura"><path d="M18 164 Q8 112 30 80 Q28 112 44 122 Q36 80 56 48 Q56 90 70 96 Q80 58 96 42 Q92 86 104 114 Q112 84 126 76 Q136 118 122 164Z" fill="url(#hA${n})"/></g>` : '';
    return `<svg viewBox="0 0 140 170" class="spr hero" aria-label="TOEIC Slayer">
  <defs>
    <linearGradient id="hI${n}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${eye[0]}"/><stop offset=".55" stop-color="${eye[1]}"/><stop offset="1" stop-color="${eye[2]}"/></linearGradient>
    <linearGradient id="hB${n}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${F.blade[0]}"/><stop offset="1" stop-color="${F.blade[1]}"/></linearGradient>
    <linearGradient id="hA${n}" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#2f7bff" stop-opacity=".8"/><stop offset="1" stop-color="#7fd0ff" stop-opacity="0"/></linearGradient>
  </defs>
  ${aura}
  <path d="M50 84 Q30 120 25 157 Q48 150 70 157 Q92 150 115 157 Q110 120 90 84Z" fill="${cape}"/>
  <path d="M25 157 Q48 150 70 157 Q92 150 115 157" stroke="${F.trim}" stroke-width="3" fill="none" stroke-linecap="round"/>
  <rect x="57" y="116" width="11" height="30" rx="4" fill="${F.legs}"/><rect x="72" y="116" width="11" height="30" rx="4" fill="${F.legs}"/>
  <rect x="54" y="139" width="16" height="18" rx="4.5" fill="${F.boots}"/><rect x="70" y="139" width="16" height="18" rx="4.5" fill="${F.boots}"/>
  <rect x="53" y="137" width="18" height="5" rx="2.5" fill="${F.cuff}"/><rect x="69" y="137" width="18" height="5" rx="2.5" fill="${F.cuff}"/>
  <path d="M52 84 Q70 78 88 84 L92 124 Q70 131 48 124Z" fill="${F.tunic}"/>
  <path d="M48 124 Q70 131 92 124" stroke="${F.trim}" stroke-width="3" fill="none"/><path d="M70 86 V127" stroke="${F.trim}" stroke-width="1.6"/>
  <path d="M70 90 l5 6 -5 7 -5 -7z" fill="${F.trim}"/>
  <rect x="50" y="106" width="40" height="5" rx="2" fill="#6b3f22"/><rect x="66" y="105" width="8" height="7" rx="1.6" fill="#e3b341"/>
  ${F.pauldron ? `<ellipse cx="52" cy="88" rx="8.5" ry="6" fill="${F.trim}"/><ellipse cx="88" cy="88" rx="8.5" ry="6" fill="${F.trim}"/>` : ''}
  <path d="M88 86 Q99 96 95 111 L88 109 Q90 98 84 92Z" fill="${F.arm}"/><circle cx="91" cy="111" r="4.6" fill="#ffe3cf"/>
  <g transform="rotate(-38 43 111)">${weapon}</g>
  <path d="M52 86 Q40 96 39 108 L46 111 Q48 99 56 92Z" fill="${F.arm}"/><circle cx="43" cy="111" r="4.8" fill="#ffe3cf"/>
  <circle cx="57" cy="84" r="3.4" fill="#e3b341"/><circle cx="83" cy="84" r="3.4" fill="#e3b341"/>
  <rect x="65" y="72" width="10" height="11" fill="#f3cdb5"/>
  <path d="M42 54 Q40 21 70 19 Q100 21 98 54 Q98 72 91 78 L49 78 Q42 72 42 54Z" fill="${hair[0]}"/>
  ${back}
  <ellipse cx="70" cy="52" rx="24" ry="25" fill="#ffe3cf"/>
  <path d="M44 52 Q42 24 70 22 Q98 24 96 52 L91 40 L87 50 L81 34 L76 47 L70 32 L64 47 L59 34 L53 50 L49 40Z" fill="${hair[0]}"/>
  <path d="M54 29 L56 12 L64 22 L70 6 L76 22 L84 12 L86 29Z" fill="${hair[0]}"/>
  <path d="M55 31 Q68 23 82 29" stroke="${hair[1]}" stroke-width="2.4" fill="none" stroke-linecap="round"/>
  ${ART.eye(61, 57, 5.5, 7, 'hI' + n)}${ART.eye(79, 57, 5.5, 7, 'hI' + n)}
  <ellipse cx="53" cy="65" rx="3.6" ry="1.7" fill="#ff8fbf" opacity=".65"/><ellipse cx="87" cy="65" rx="3.6" ry="1.7" fill="#ff8fbf" opacity=".65"/>
  <path d="M66.5 67.5 Q70 70.5 73.5 67.5" stroke="#a0405f" stroke-width="1.6" fill="none" stroke-linecap="round"/>
  ${front}
</svg>`;
  },

  // ---------- Grimoire Spirit (helper owl) ----------
  grimoire: () => {
    const n = ++ART._n;
    return `<svg viewBox="0 0 120 120" class="spr owl" aria-label="Grimoire Spirit">
  <defs><radialGradient id="gI${n}"><stop offset="0" stop-color="#7ff3ff"/><stop offset="1" stop-color="#2463eb"/></radialGradient>${ART.aura('gA' + n, '#7fd0ff')}</defs>
  <circle cx="60" cy="66" r="56" fill="url(#gA${n})"/>
  <path d="M34 62 Q6 56 6 28 Q22 46 38 46Z" fill="#cfe0f7"/><path d="M86 62 Q114 56 114 28 Q98 46 82 46Z" fill="#cfe0f7"/>
  <path d="M30 58 Q14 52 12 38 M90 58 Q106 52 108 38" stroke="#a9c3e8" stroke-width="2" fill="none"/>
  <ellipse cx="60" cy="70" rx="30" ry="34" fill="#f2f5fb"/>
  <ellipse cx="60" cy="82" rx="18" ry="20" fill="#fff"/>
  <path d="M52 78 l3 3 3-3 M62 78 l3 3 3-3 M56 86 l3 3 3-3 M52 94 l3 3 3-3 M62 94 l3 3 3-3" stroke="#c9d6ea" stroke-width="1.6" fill="none"/>
  <path d="M36 44 L32 30 L46 40Z M84 44 L88 30 L74 40Z" fill="#cfe0f7"/>
  <circle cx="48" cy="58" r="12" fill="#fff" stroke="#ffcf3f" stroke-width="3"/><circle cx="72" cy="58" r="12" fill="#fff" stroke="#ffcf3f" stroke-width="3"/>
  <circle cx="48" cy="59" r="7" fill="url(#gI${n})"/><circle cx="72" cy="59" r="7" fill="url(#gI${n})"/>
  <circle cx="48" cy="60" r="3.4" fill="#120b2e"/><circle cx="72" cy="60" r="3.4" fill="#120b2e"/>
  <circle cx="45.5" cy="56" r="2.4" fill="#fff"/><circle cx="69.5" cy="56" r="2.4" fill="#fff"/>
  <path d="M56.5 66 L63.5 66 L60 73Z" fill="#ffb627"/>
  <path d="M32 33 L60 22 L88 33 L60 44Z" fill="#13294b"/><path d="M45 38 Q60 46 75 38 L75 44 Q60 51 45 44Z" fill="#1e3d6e"/>
  <path d="M60 33 L84 36 L86 49" stroke="#ffcf3f" stroke-width="1.8" fill="none"/><circle cx="86" cy="50" r="2.6" fill="#ffcf3f"/>
  <path d="M34 94 L60 100 L86 94 L86 112 L60 118 L34 112Z" fill="#2463eb"/>
  <path d="M37 95 L60 100.5 L60 115 L37 109.5Z M83 95 L60 100.5 L60 115 L83 109.5Z" fill="#fff"/>
  <path d="M71 101 l1.5 3 3.2.4-2.3 2.2.6 3.2-3-1.6-3 1.6.6-3.2-2.3-2.2 3.2-.4z" fill="#ffcf3f"/>
  <path d="M41 101 h13 M41 105 h13 M41 109 h10" stroke="#c9d6ea" stroke-width="1.4"/>
  <path d="M14 20 l2 5 5 2 -5 2 -2 5 -2-5 -5-2 5-2z M104 84 l1.5 4 4 1.5 -4 1.5 -1.5 4 -1.5-4 -4-1.5 4-1.5z" fill="#38e1ff"/>
</svg>`;
  },

  // ---------- Minor enemy ----------
  imp: (c = '#7ad36b') => `<svg viewBox="0 0 120 120" class="spr enemy" aria-label="Imp">
  <path d="M30 42 L18 8 L48 30Z" fill="#3a1f4f"/><path d="M90 42 L102 8 L72 30Z" fill="#3a1f4f"/>
  <path d="M8 72 Q0 50 22 52 L28 76Z" fill="${c}" opacity=".75"/><path d="M112 72 Q120 50 98 52 L92 76Z" fill="${c}" opacity=".75"/>
  <ellipse cx="60" cy="72" rx="40" ry="38" fill="${c}"/>
  <ellipse cx="48" cy="54" rx="14" ry="8" fill="#fff" opacity=".22"/>
  <path d="M34 58 L52 64" stroke="#1a0b2e" stroke-width="4" stroke-linecap="round"/><path d="M86 58 L68 64" stroke="#1a0b2e" stroke-width="4" stroke-linecap="round"/>
  <ellipse cx="45" cy="71" rx="7.5" ry="8.5" fill="#fff"/><ellipse cx="75" cy="71" rx="7.5" ry="8.5" fill="#fff"/>
  <circle cx="47" cy="73" r="4.2" fill="#e8173f"/><circle cx="73" cy="73" r="4.2" fill="#e8173f"/>
  <circle cx="45.5" cy="70.5" r="1.5" fill="#fff"/><circle cx="71.5" cy="70.5" r="1.5" fill="#fff"/>
  <path d="M42 90 Q60 102 78 90 Q60 96 42 90Z" fill="#1a0b2e"/><path d="M48 92 l3 6 3-5Z M66 93 l3 5 3-6Z" fill="#fff"/>
</svg>`,

  // ---------- Bosses (140×140, aura + signature prop) ----------
  goblin: () => {
    const n = ++ART._n;
    return `<svg viewBox="0 0 140 140" class="spr enemy boss" aria-label="Goblin King">
  <defs>${ART.aura('a' + n, '#7cff6b')}</defs>
  <circle cx="70" cy="74" r="68" fill="url(#a${n})"/>
  <path d="M24 140 Q26 98 70 92 Q114 98 116 140Z" fill="#b3213f"/>
  <path d="M112 140 L118 70" stroke="#a8761a" stroke-width="5" stroke-linecap="round"/><circle cx="118" cy="66" r="9" fill="#ffcf3f"/><circle cx="118" cy="66" r="5.5" fill="#e8173f"/>
  <path d="M34 100 Q70 120 106 100 Q106 113 70 122 Q34 113 34 100Z" fill="#fff"/>
  <path d="M46 108 h3 M60 113 h3 M76 113 h3 M90 108 h3" stroke="#13294b" stroke-width="2.4" stroke-linecap="round"/>
  <path d="M32 66 L0 42 L26 86Z" fill="#5fc95a"/><path d="M108 66 L140 42 L114 86Z" fill="#5fc95a"/>
  <path d="M28 68 L10 52 L26 80Z M112 68 L130 52 L114 80Z" fill="#4aa847"/>
  <ellipse cx="70" cy="70" rx="40" ry="36" fill="#6fd065"/>
  <ellipse cx="56" cy="50" rx="14" ry="7" fill="#fff" opacity=".2"/>
  <path d="M38 40 L45 14 L57 31 L70 7 L83 31 L95 14 L102 40Z" fill="#ffcf3f" stroke="#a8761a" stroke-width="2"/>
  <circle cx="70" cy="24" r="4.2" fill="#ff4f9a"/><circle cx="51" cy="31" r="3" fill="#38e1ff"/><circle cx="89" cy="31" r="3" fill="#38e1ff"/>
  <path d="M40 56 L60 64" stroke="#173a14" stroke-width="5" stroke-linecap="round"/><path d="M100 56 L80 64" stroke="#173a14" stroke-width="5" stroke-linecap="round"/>
  <ellipse cx="53" cy="70" rx="8.5" ry="7.5" fill="#fff8b0"/><ellipse cx="87" cy="70" rx="8.5" ry="7.5" fill="#fff8b0"/>
  <ellipse cx="54" cy="71" rx="3" ry="5.5" fill="#d10f2f"/><ellipse cx="86" cy="71" rx="3" ry="5.5" fill="#d10f2f"/>
  <path d="M64 74 Q70 88 76 74Z" fill="#57b552"/><circle cx="96" cy="82" r="2.2" fill="#4aa847"/><circle cx="44" cy="84" r="1.8" fill="#4aa847"/>
  <path d="M44 90 Q70 110 96 90 Q70 99 44 90Z" fill="#1a0b0e"/>
  <path d="M49 92 l4 -10 4 11Z M91 92 l-4 -10 -4 11Z" fill="#fff8e0"/><path d="M62 97 l3 5 3-4Z M72 97 l3 4 3-5Z" fill="#fff"/>
</svg>`;
  },

  mirror: () => {
    const n = ++ART._n;
    return `<svg viewBox="0 0 140 140" class="spr enemy boss" aria-label="Mirror Demon">
  <defs>${ART.aura('a' + n, '#b48cff')}<linearGradient id="m${n}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f3f8ff"/><stop offset="1" stop-color="#a99cff"/></linearGradient></defs>
  <circle cx="70" cy="72" r="68" fill="url(#a${n})"/>
  <path d="M28 132 Q20 60 70 24 Q120 60 112 132 Q92 112 70 118 Q48 112 28 132Z" fill="#d9dcef"/>
  <path d="M50 32 Q38 12 46 2 Q48 18 60 26Z M90 32 Q102 12 94 2 Q92 18 80 26Z" fill="#4a2a7a"/>
  <path d="M42 94 Q70 86 98 94 L106 140 L34 140Z" fill="#6b3fb8"/><path d="M42 94 Q70 86 98 94" stroke="#ffcf3f" stroke-width="3" fill="none"/>
  <path d="M70 96 L70 140" stroke="#ffcf3f" stroke-width="2"/>
  <ellipse cx="70" cy="62" rx="22" ry="25" fill="#f4ecff"/>
  <path d="M48 58 Q50 34 70 34 Q90 34 92 58 L86 46 L80 54 L74 42 L66 54 L60 42 L54 54Z" fill="#e8eaf8"/>
  <path d="M54 62 Q60 57 66 62 Q60 66 54 62Z M74 62 Q80 57 86 62 Q80 66 74 62Z" fill="#9a5bff"/>
  <circle cx="60" cy="62" r="1.6" fill="#fff"/><circle cx="80" cy="62" r="1.6" fill="#fff"/>
  <path d="M52 55 L66 58 M88 55 L74 58" stroke="#4a2a7a" stroke-width="2.2" stroke-linecap="round"/>
  <path d="M63 75 Q70 80 77 75" stroke="#6b3fb8" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M66 76.5 l1.5 3 1.5-2.6Z" fill="#fff"/>
  <path d="M108 116 L108 136" stroke="#a8761a" stroke-width="5" stroke-linecap="round"/>
  <ellipse cx="108" cy="94" rx="18" ry="22" fill="#ffcf3f" stroke="#a8761a" stroke-width="1.5"/>
  <ellipse cx="108" cy="94" rx="13" ry="17" fill="url(#m${n})"/>
  <path d="M100 86 L106 80 M100 94 L112 82" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/>
  <circle cx="108" cy="72" r="3" fill="#9a5bff"/><circle cx="90" cy="94" r="2.5" fill="#9a5bff"/><circle cx="126" cy="94" r="2.5" fill="#9a5bff"/>
</svg>`;
  },

  wraith: () => {
    const n = ++ART._n;
    return `<svg viewBox="0 0 140 140" class="spr enemy boss" aria-label="Echo Wraith">
  <defs>${ART.aura('a' + n, '#3a7bff')}</defs>
  <circle cx="70" cy="72" r="68" fill="url(#a${n})"/>
  <path d="M22 54 Q10 72 22 90 M14 46 Q-2 72 14 98 M118 54 Q130 72 118 90 M126 46 Q142 72 126 98" stroke="#38e1ff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".8"/>
  <path d="M70 14 Q106 18 110 66 Q114 108 122 136 Q102 124 94 138 Q84 122 70 138 Q56 122 46 138 Q38 124 18 136 Q26 108 30 66 Q34 18 70 14Z" fill="#1f2b5c"/>
  <path d="M70 14 Q100 20 104 52 Q90 34 70 32 Q50 34 36 52 Q40 20 70 14Z" fill="#2d3f80"/>
  <path d="M70 32 Q94 36 94 62 Q94 86 70 90 Q46 86 46 62 Q46 36 70 32Z" fill="#070b1e"/>
  <ellipse cx="59" cy="60" rx="6" ry="4" fill="#38e1ff"/><ellipse cx="81" cy="60" rx="6" ry="4" fill="#38e1ff"/>
  <ellipse cx="59" cy="60" rx="10" ry="7" fill="#38e1ff" opacity=".25"/><ellipse cx="81" cy="60" rx="10" ry="7" fill="#38e1ff" opacity=".25"/>
  <path d="M57 76 l4 -3 4 3 4 -3 4 3 4 -3 4 3" stroke="#38e1ff" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M30 96 Q18 100 14 112 Q24 106 34 108Z M110 96 Q122 100 126 112 Q116 106 106 108Z" fill="#2d3f80"/>
</svg>`;
  },

  liches: () => {
    const n = ++ART._n;
    const lich = (x, robe, glow, flip) => `<g transform="translate(${x} 0)${flip ? ' scale(-1 1) translate(-64 0)' : ''}">
      <path d="M8 140 Q10 78 32 62 Q54 78 56 140Z" fill="${robe}"/><path d="M8 140 Q32 128 56 140" stroke="#ffcf3f" stroke-width="2.5" fill="none"/>
      <path d="M14 60 Q16 30 32 26 Q48 30 50 60 Q42 46 32 46 Q22 46 14 60Z" fill="${robe}"/>
      <path d="M20 26 L24 14 L28 22 L32 10 L36 22 L40 14 L44 26Z" fill="#ffcf3f"/>
      <ellipse cx="32" cy="52" rx="13" ry="14" fill="#f2efe6"/>
      <ellipse cx="27" cy="51" rx="4" ry="4.6" fill="#1a1020"/><ellipse cx="37" cy="51" rx="4" ry="4.6" fill="#1a1020"/>
      <circle cx="27" cy="51.5" r="2" fill="${glow}"/><circle cx="37" cy="51.5" r="2" fill="${glow}"/>
      <path d="M26 61 h12 M28 59 v4 M32 59 v4 M36 59 v4" stroke="#1a1020" stroke-width="1.4"/>
      <path d="M38 96 L60 90 L60 108 L38 114Z" fill="${glow}" opacity=".9"/><path d="M40 98 L58 93 L58 106 L40 111Z" fill="#fff"/>
      <path d="M44 100 h10 M44 104 h8" stroke="#c9d6ea" stroke-width="1.4"/>
    </g>`;
    return `<svg viewBox="0 0 140 140" class="spr enemy boss" aria-label="Twin Liches">
  <defs>${ART.aura('a' + n, '#5fe39b')}</defs>
  <circle cx="70" cy="72" r="68" fill="url(#a${n})"/>
  ${lich(4, '#2f9e6b', '#7cffb2', false)}${lich(72, '#7a4bd1', '#d6b3ff', true)}
</svg>`;
  },

  herald: () => {
    const n = ++ART._n;
    return `<svg viewBox="0 0 140 140" class="spr enemy boss" aria-label="Herald Demon">
  <defs>${ART.aura('a' + n, '#ffcf3f')}</defs>
  <circle cx="70" cy="72" r="68" fill="url(#a${n})"/>
  <path d="M50 70 Q14 50 4 16 Q24 30 30 26 Q28 42 50 50Z M90 70 Q126 50 136 16 Q116 30 110 26 Q112 42 90 50Z" fill="#fff" stroke="#e3b341" stroke-width="2"/>
  <path d="M18 34 Q30 46 46 52 M122 34 Q110 46 94 52" stroke="#e3b341" stroke-width="1.6" fill="none"/>
  <path d="M40 140 Q42 96 70 90 Q98 96 100 140Z" fill="#fffaf0"/><path d="M40 140 Q42 96 70 90 Q98 96 100 140" stroke="#e3b341" stroke-width="3" fill="none"/>
  <path d="M70 92 V140" stroke="#e3b341" stroke-width="2"/>
  <path d="M52 40 Q40 22 50 8 Q52 24 62 32Z M88 40 Q100 22 90 8 Q88 24 78 32Z" fill="#e3b341"/>
  <ellipse cx="70" cy="62" rx="22" ry="24" fill="#ffe2c4"/>
  <path d="M48 58 Q50 36 70 36 Q90 36 92 58 Q84 46 70 46 Q56 46 48 58Z" fill="#fff4d6"/>
  <path d="M55 62 Q61 57 67 62 Q61 66 55 62Z M73 62 Q79 57 85 62 Q79 66 73 62Z" fill="#d10f2f"/>
  <path d="M53 55 L66 59 M87 55 L74 59" stroke="#7a4a10" stroke-width="2.2" stroke-linecap="round"/>
  <ellipse cx="70" cy="76" rx="5" ry="3.6" fill="#7a1a1a"/>
  <path d="M74 76 L118 60 L124 82 L76 80Z" fill="#ffcf3f" stroke="#a8761a" stroke-width="1.5"/>
  <ellipse cx="121" cy="71" rx="5" ry="11" fill="#ffe28a" stroke="#a8761a" stroke-width="1.5"/>
  <path d="M96 78 L96 100 L110 96 L106 89 L110 82Z" fill="#ef4462"/>
  <path d="M128 60 Q134 70 128 82 M132 54 Q140 70 132 88" stroke="#ffcf3f" stroke-width="2.4" fill="none" stroke-linecap="round"/>
</svg>`;
  },

  golem: () => {
    const n = ++ART._n;
    return `<svg viewBox="0 0 140 140" class="spr enemy boss" aria-label="Grammar Golem">
  <defs>${ART.aura('a' + n, '#ff9a3c')}</defs>
  <circle cx="70" cy="72" r="68" fill="url(#a${n})"/>
  <path d="M4 86 L24 58 L40 66 L36 112 L12 116Z" fill="#7d8197"/><path d="M136 86 L116 58 L100 66 L104 112 L128 116Z" fill="#7d8197"/>
  <rect x="8" y="110" width="26" height="16" rx="4" fill="#6a6e84"/><rect x="106" y="110" width="26" height="16" rx="4" fill="#6a6e84"/>
  <path d="M30 140 L34 76 L106 76 L110 140Z" fill="#8a8ea3"/>
  <path d="M34 76 L106 76 L100 90 L40 90Z" fill="#6a6e84"/>
  <text x="70" y="122" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="22" fill="#ff9a3c">A B C</text>
  <path d="M48 98 L54 106 M90 96 L84 108" stroke="#5a5e72" stroke-width="2"/>
  <path d="M38 20 L102 20 L110 70 L30 70Z" fill="#9a9eb4"/>
  <path d="M38 20 L102 20 L98 30 L42 30Z" fill="#b3b7cb"/>
  <path d="M58 38 L54 50 M86 34 L90 44 L84 52" stroke="#6a6e84" stroke-width="2" fill="none"/>
  <path d="M42 48 L62 51 L60 58 L44 57Z M98 48 L78 51 L80 58 L96 57Z" fill="#ff9a3c"/>
  <path d="M42 48 L62 51 L60 58 L44 57Z M98 48 L78 51 L80 58 L96 57Z" fill="none" stroke="#ffe0b8" stroke-width="1"/>
  <path d="M52 64 L88 64" stroke="#4a4e62" stroke-width="4" stroke-linecap="round"/>
  <rect x="6" y="14" width="18" height="18" rx="4" fill="#9a9eb4" transform="rotate(-12 15 23)"/><text x="15" y="29" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="13" fill="#ff9a3c" transform="rotate(-12 15 23)">V</text>
  <rect x="116" y="18" width="18" height="18" rx="4" fill="#9a9eb4" transform="rotate(10 125 27)"/><text x="125" y="32" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="12" fill="#ff9a3c" transform="rotate(10 125 27)">n.</text>
</svg>`;
  },

  witch: () => {
    const n = ++ART._n;
    return `<svg viewBox="0 0 140 140" class="spr enemy boss" aria-label="Scroll Witch">
  <defs>${ART.aura('a' + n, '#c07bff')}<linearGradient id="wI${n}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a0b5a"/><stop offset="1" stop-color="#d6a0ff"/></linearGradient></defs>
  <circle cx="70" cy="72" r="68" fill="url(#a${n})"/>
  <path d="M38 64 Q30 104 26 132 Q48 120 54 96Z M102 64 Q110 104 114 132 Q92 120 86 96Z" fill="#7a4bd1"/>
  <path d="M44 96 Q70 88 96 96 L104 140 L36 140Z" fill="#4a2a7a"/><path d="M44 96 Q70 88 96 96" stroke="#ffcf3f" stroke-width="2.5" fill="none"/>
  <ellipse cx="70" cy="66" rx="21" ry="23" fill="#fbe9f0"/>
  <path d="M48 64 Q48 44 70 44 Q92 44 92 64 Q84 52 70 52 Q56 52 48 64Z" fill="#7a4bd1"/>
  ${ART.eye(61, 67, 4.6, 5.8, 'wI' + n, 1.8)}${ART.eye(79, 67, 4.6, 5.8, 'wI' + n, 1.8)}
  <path d="M64 79 Q70 82 77 77" stroke="#a0405f" stroke-width="1.8" fill="none" stroke-linecap="round"/>
  <path d="M26 50 Q70 30 114 50 Q70 58 26 50Z" fill="#3a1f5f"/>
  <path d="M46 44 Q52 18 62 10 Q70 2 92 6 Q78 10 80 22 Q84 34 94 44Z" fill="#3a1f5f"/>
  <path d="M47 42 Q70 34 93 42 L94 48 Q70 40 46 48Z" fill="#ffcf3f"/>
  <path d="M20 104 Q70 94 120 104 L120 122 Q70 112 20 122Z" fill="#fff4d6" stroke="#c9a46a" stroke-width="1.5"/>
  <ellipse cx="20" cy="113" rx="5" ry="10" fill="#e8d4a8"/><ellipse cx="120" cy="113" rx="5" ry="10" fill="#e8d4a8"/>
  <path d="M34 106 h26 M34 112 h22 M80 106 h22 M80 112 h18" stroke="#b49a72" stroke-width="1.6"/>
  <circle cx="70" cy="109" r="5" fill="none" stroke="#9a5bff" stroke-width="2"/><path d="M70 104 V114 M65 109 H75" stroke="#9a5bff" stroke-width="1.5"/>
</svg>`;
  },

  demonlord: () => {
    const n = ++ART._n;
    return `<svg viewBox="0 0 140 140" class="spr enemy boss" aria-label="Demon Lord">
  <defs>${ART.aura('a' + n, '#ff3b3b')}<linearGradient id="f${n}" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ff3b3b"/><stop offset="1" stop-color="#ffcf3f"/></linearGradient></defs>
  <circle cx="70" cy="72" r="68" fill="url(#a${n})"/>
  <path d="M14 140 Q18 84 50 80 L70 96 L90 80 Q122 84 126 140Z" fill="#1a1020"/>
  <path d="M14 140 Q30 120 34 96 L50 80 Q36 110 40 140Z M126 140 Q110 120 106 96 L90 80 Q104 110 100 140Z" fill="#7a0f1f"/>
  <path d="M46 96 Q70 88 94 96 L96 140 L44 140Z" fill="#2a1a30"/>
  <path d="M60 104 L70 118 L80 104 M70 118 V134" stroke="#ff3b3b" stroke-width="2.2" fill="none"/>
  <path d="M48 46 Q20 30 22 2 Q34 26 56 34Z M92 46 Q120 30 118 2 Q106 26 84 34Z" fill="#14101a"/>
  <path d="M22 2 Q26 14 32 20 M118 2 Q114 14 108 20" stroke="#ff3b3b" stroke-width="3" fill="none" stroke-linecap="round"/>
  <path d="M50 30 Q56 8 62 22 Q66 4 70 18 Q74 4 78 22 Q84 8 90 30Z" fill="url(#f${n})"/>
  <ellipse cx="70" cy="58" rx="22" ry="25" fill="#e9dce4"/>
  <path d="M48 54 Q48 32 70 32 Q92 32 92 54 L86 44 L82 52 L76 40 L70 50 L64 40 L58 52 L54 44Z" fill="#1a1020"/>
  <path d="M54 58 L66 61 L65 65 L55 63Z M86 58 L74 61 L75 65 L85 63Z" fill="#ff3b3b"/>
  <path d="M54 58 L66 61 L65 65 L55 63Z M86 58 L74 61 L75 65 L85 63Z" fill="none" stroke="#ffcf3f" stroke-width=".8"/>
  <path d="M52 52 L66 57 M88 52 L74 57" stroke="#1a1020" stroke-width="2.4" stroke-linecap="round"/>
  <path d="M61 73 Q70 78 79 73" stroke="#7a0f1f" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M64 74.5 l2 4 2-3.4Z M72 75 l2 3.4 2-4Z" fill="#fff"/>
</svg>`;
  },
};
