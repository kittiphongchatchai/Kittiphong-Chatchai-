// Anime-style SVG characters
const ART = {
  _n: 0,
  // Avatar colour sets (character art only)
  parts: {
    hair: { navy: ['#2b2d6e', '#5960c8'], silver: ['#b9bfe0', '#ffffff'], crimson: ['#a3203c', '#ff6b86'], gold: ['#d99a16', '#fff0a0'], mint: ['#24a28b', '#a6ffe9'] },
    eyes: { blue: ['#1b1460', '#3a7bff', '#7ff3ff'], pink: ['#4a0a33', '#ff4f9a', '#ffc2dc'], gold: ['#4a3000', '#e6a91f', '#fff3b0'], violet: ['#22094d', '#9a5bff', '#e0c8ff'] },
    scarf: { pink: '#ff4f9a', cyan: '#38e1ff', violet: '#9a5bff', gold: '#ffcf3f' },
  },
  hero: (L = {}) => {
    const n = ++ART._n, P = ART.parts;
    const hair = P.hair[L.hair] || P.hair.navy, eye = P.eyes[L.eyes] || P.eyes.blue, sc = P.scarf[L.scarf] || P.scarf.pink;
    const acc = L.acc || 'none', wp = L.weapon || 'sword';
    const weapon = {
      sword: `<rect x="92" y="30" width="8" height="78" rx="3" fill="url(#hB${n})" stroke="#5aa6d6" stroke-width="1.2"/>
        <rect x="84" y="106" width="24" height="6" rx="3" fill="#ffcf3f" stroke="#a8761a"/>
        <rect x="93" y="112" width="6" height="20" rx="2" fill="#5a2d82"/>`,
      katana: `<path d="M93 20 Q101 64 98 108 L92 108 Q95 64 90 24Z" fill="url(#hB${n})" stroke="#8aa0b8" stroke-width="1"/>
        <ellipse cx="95" cy="109" rx="9" ry="3" fill="#2a2235"/>
        <rect x="92" y="111" width="6" height="24" rx="2" fill="#b3213f"/><path d="M92 116 l6 4 M92 124 l6 4 M92 132 l6-4" stroke="#fff" stroke-width="1"/>`,
      staff: `<rect x="93" y="40" width="6" height="96" rx="3" fill="#7a4a24"/>
        <path d="M86 44 Q96 52 106 44 L102 38 Q96 44 90 38Z" fill="#ffcf3f"/>
        <circle cx="96" cy="30" r="11" fill="#38e1ff" opacity=".35"/><circle cx="96" cy="30" r="7" fill="#38e1ff"/><circle cx="93.5" cy="27.5" r="2.4" fill="#fff"/>`,
    }[wp] || '';
    const back = {
      cat: `<path d="M30 42 L30 6 L54 26Z" fill="${hair[0]}"/><path d="M90 42 L90 6 L66 26Z" fill="${hair[0]}"/>
        <path d="M35 32 L35 16 L47 26Z" fill="#ff9ec4"/><path d="M85 32 L85 16 L73 26Z" fill="#ff9ec4"/>`,
      horns: `<path d="M36 36 Q20 18 28 0 Q34 20 48 28Z" fill="#3a1f4f"/><path d="M84 36 Q100 18 92 0 Q86 20 72 28Z" fill="#3a1f4f"/>
        <path d="M30 10 Q32 18 38 24" stroke="#9a5bff" stroke-width="2" fill="none"/>`,
    }[acc] || '';
    const front = {
      crown: `<path d="M42 24 L46 6 L54 16 L60 0 L66 16 L74 6 L78 24Z" fill="#ffcf3f" stroke="#a8761a" stroke-width="1.5"/><circle cx="60" cy="16" r="3" fill="#ff4f9a"/>`,
      glasses: `<circle cx="47" cy="74" r="11" fill="#38e1ff1f" stroke="#120b2e" stroke-width="2.2"/><circle cx="73" cy="74" r="11" fill="#38e1ff1f" stroke="#120b2e" stroke-width="2.2"/>
        <path d="M58 73 Q60 71 62 73" stroke="#120b2e" stroke-width="2.2" fill="none"/><path d="M41 69 l5 -3" stroke="#fff" stroke-width="1.6"/><path d="M67 69 l5 -3" stroke="#fff" stroke-width="1.6"/>`,
      halo: `<ellipse cx="60" cy="7" rx="22" ry="5" fill="none" stroke="#ffcf3f" stroke-width="3.5"/><ellipse cx="60" cy="7" rx="22" ry="5" fill="none" stroke="#fff8c8" stroke-width="1"/>`,
    }[acc] || '';
    return `<svg viewBox="0 0 120 150" class="spr hero" aria-label="Hero">
  <defs>
    <linearGradient id="hI${n}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${eye[0]}"/><stop offset=".55" stop-color="${eye[1]}"/><stop offset="1" stop-color="${eye[2]}"/></linearGradient>
    <linearGradient id="hB${n}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#9fd8ff"/></linearGradient>
  </defs>
  <g transform="rotate(32 96 98)">${weapon}</g>
  <path d="M28 150 L36 104 Q60 92 84 104 L92 150Z" fill="#23234f"/>
  <path d="M52 104 L60 150 L68 104Z" fill="#f4f0ff"/>
  <path d="M38 102 Q60 116 82 102 L86 112 Q60 128 34 112Z" fill="${sc}"/>
  <path d="M80 108 l22 12 -4 7 -22-9z" fill="${sc}"/>
  ${back}
  <path d="M28 70 Q24 98 34 104 L40 80Z" fill="${hair[0]}"/>
  <path d="M92 70 Q96 98 86 104 L80 80Z" fill="${hair[0]}"/>
  <ellipse cx="60" cy="66" rx="30" ry="32" fill="#ffe3cf"/>
  <path d="M26 70 Q20 28 52 20 L48 6 L62 18 L72 4 L76 21 Q102 28 96 70 L88 50 L84 62 L76 42 L68 58 L60 40 L52 58 L46 44 L40 62 L34 48Z" fill="${hair[0]}"/>
  <path d="M40 24 Q56 16 70 22" stroke="${hair[1]}" stroke-width="3" fill="none" stroke-linecap="round"/>
  <path d="M27 50 Q60 36 94 50 L94 56 Q60 42 27 56Z" fill="${sc}"/>
  <g>
    <ellipse cx="47" cy="74" rx="7.5" ry="9.5" fill="url(#hI${n})"/>
    <circle cx="47" cy="76" r="3.4" fill="#120b2e"/>
    <circle cx="44.2" cy="70.4" r="2.6" fill="#fff"/><circle cx="49.5" cy="79" r="1.2" fill="#fff"/>
    <path d="M38 66 Q47 60 56 66" stroke="#120b2e" stroke-width="2.6" fill="none" stroke-linecap="round"/>
    <ellipse cx="73" cy="74" rx="7.5" ry="9.5" fill="url(#hI${n})"/>
    <circle cx="73" cy="76" r="3.4" fill="#120b2e"/>
    <circle cx="70.2" cy="70.4" r="2.6" fill="#fff"/><circle cx="75.5" cy="79" r="1.2" fill="#fff"/>
    <path d="M64 66 Q73 60 82 66" stroke="#120b2e" stroke-width="2.6" fill="none" stroke-linecap="round"/>
  </g>
  <ellipse cx="38" cy="86" rx="4.5" ry="2.2" fill="#ff8fbf" opacity=".7"/>
  <ellipse cx="82" cy="86" rx="4.5" ry="2.2" fill="#ff8fbf" opacity=".7"/>
  <path d="M56 89 Q60 92.5 64 89" stroke="#a0405f" stroke-width="1.8" fill="none" stroke-linecap="round"/>
  ${front}
</svg>`;
  },

  imp: (c = '#7ad36b') => `<svg viewBox="0 0 120 120" class="spr enemy" aria-label="Imp">
  <path d="M30 40 L20 6 L48 30Z" fill="#3a1f4f"/><path d="M90 40 L100 6 L72 30Z" fill="#3a1f4f"/>
  <path d="M8 70 Q0 50 22 52 L28 74Z" fill="${c}" opacity=".8"/><path d="M112 70 Q120 50 98 52 L92 74Z" fill="${c}" opacity=".8"/>
  <ellipse cx="60" cy="70" rx="40" ry="38" fill="${c}"/>
  <ellipse cx="60" cy="84" rx="24" ry="16" fill="#fff" opacity=".18"/>
  <path d="M34 56 L52 62" stroke="#1a0b2e" stroke-width="4" stroke-linecap="round"/>
  <path d="M86 56 L68 62" stroke="#1a0b2e" stroke-width="4" stroke-linecap="round"/>
  <ellipse cx="44" cy="68" rx="7" ry="8" fill="#fff"/><ellipse cx="76" cy="68" rx="7" ry="8" fill="#fff"/>
  <circle cx="46" cy="70" r="4" fill="#e8173f"/><circle cx="74" cy="70" r="4" fill="#e8173f"/>
  <circle cx="45" cy="68" r="1.4" fill="#fff"/><circle cx="73" cy="68" r="1.4" fill="#fff"/>
  <path d="M42 88 Q60 100 78 88 Q60 94 42 88Z" fill="#1a0b2e"/>
  <path d="M48 90 l3 6 3-5Z M66 91 l3 5 3-6Z" fill="#fff"/>
</svg>`,

  goblin: () => `<svg viewBox="0 0 140 140" class="spr enemy boss" aria-label="Goblin King">
  <defs><radialGradient id="gAura"><stop offset="0" stop-color="#7cff6b" stop-opacity=".5"/><stop offset="1" stop-color="#7cff6b" stop-opacity="0"/></radialGradient></defs>
  <circle cx="70" cy="76" r="66" fill="url(#gAura)"/>
  <path d="M30 140 Q34 104 70 100 Q106 104 110 140Z" fill="#6b1d2e"/>
  <path d="M40 112 L70 128 L100 112 L96 120 L70 136 L44 120Z" fill="#ffcf3f"/>
  <path d="M28 70 L2 48 L22 84Z" fill="#4fae4a"/><path d="M112 70 L138 48 L118 84Z" fill="#4fae4a"/>
  <ellipse cx="70" cy="74" rx="44" ry="40" fill="#5fc95a"/>
  <path d="M38 40 L46 14 L58 32 L70 8 L82 32 L94 14 L102 40Z" fill="#ffcf3f" stroke="#a8761a" stroke-width="2"/>
  <circle cx="70" cy="24" r="4" fill="#ff4f9a"/><circle cx="50" cy="30" r="3" fill="#38e1ff"/><circle cx="90" cy="30" r="3" fill="#38e1ff"/>
  <path d="M40 58 L60 66" stroke="#173a14" stroke-width="5" stroke-linecap="round"/><path d="M100 58 L80 66" stroke="#173a14" stroke-width="5" stroke-linecap="round"/>
  <ellipse cx="52" cy="72" rx="8" ry="7" fill="#fff8b0"/><ellipse cx="88" cy="72" rx="8" ry="7" fill="#fff8b0"/>
  <ellipse cx="53" cy="73" rx="3" ry="5" fill="#d10f2f"/><ellipse cx="87" cy="73" rx="3" ry="5" fill="#d10f2f"/>
  <path d="M66 80 Q70 90 74 80" fill="#3f9a3a"/>
  <path d="M42 92 Q70 116 98 92 Q70 102 42 92Z" fill="#1a0b0e"/>
  <path d="M48 95 l4 8 4-6Z M60 98 l4 7 4-6Z M74 98 l4 6 4-7Z M86 95 l4 6 4-8Z" fill="#fff"/>
</svg>`,

  golem: () => `<svg viewBox="0 0 140 140" class="spr enemy boss" aria-label="Grammar Golem">
  <defs><radialGradient id="rAura"><stop offset="0" stop-color="#b07cff" stop-opacity=".55"/><stop offset="1" stop-color="#b07cff" stop-opacity="0"/></radialGradient></defs>
  <circle cx="70" cy="74" r="68" fill="url(#rAura)"/>
  <path d="M6 84 L26 60 L40 68 L34 110 L14 112Z" fill="#6c6a86"/><path d="M134 84 L114 60 L100 68 L106 110 L126 112Z" fill="#6c6a86"/>
  <path d="M30 140 L34 76 L106 76 L110 140Z" fill="#7d7b9a"/>
  <path d="M34 76 L106 76 L100 90 L40 90Z" fill="#5c5a78"/>
  <path d="M60 104 L70 94 L80 104 L70 124Z" fill="none" stroke="#38e1ff" stroke-width="3"/>
  <path d="M70 100 L70 118 M63 108 L77 108" stroke="#38e1ff" stroke-width="2"/>
  <path d="M38 22 L102 22 L110 70 L30 70Z" fill="#8f8daf"/>
  <path d="M38 22 L102 22 L98 32 L42 32Z" fill="#a9a7c8"/>
  <path d="M60 40 L56 52 M86 36 L90 46 L84 54" stroke="#55536e" stroke-width="2" fill="none"/>
  <path d="M42 50 L62 52 L60 58 L44 57Z" fill="#38e1ff"/><path d="M98 50 L78 52 L80 58 L96 57Z" fill="#38e1ff"/>
  <path d="M42 50 L62 52 L60 58 L44 57Z M98 50 L78 52 L80 58 L96 57Z" fill="none" stroke="#c8faff" stroke-width="1"/>
  <path d="M52 64 L88 64" stroke="#3d3b55" stroke-width="4" stroke-linecap="round"/>
  <text x="70" y="18" text-anchor="middle" font-size="14" fill="#ffcf3f" font-family="serif" font-weight="700">ᚷ ᚱ ᚨ</text>
</svg>`,
};
