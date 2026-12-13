// Character art — original chibi anime SVGs (transparent background).
// Depth: every part has a gradient fill + a "cel shade" filter (light from top-left:
// shadow on the bottom-right edge, rim light on the top-left edge), and the whole
// character gets a dark anime outline and a soft ground shadow.
// Ids are numbered per call so many characters can be on one screen.
const ART = {
  _n: 0, _k: {},
  // Avatar colour sets for the hero
  parts: {
    hair: { navy: ['#2b2d6e', '#5960c8'], silver: ['#aab1d8', '#ffffff'], crimson: ['#a3203c', '#ff6b86'], gold: ['#d99a16', '#fff0a0'], mint: ['#1f9a84', '#a6ffe9'] },
    eyes: { blue: ['#1b1460', '#3a7bff', '#8ff6ff'], pink: ['#4a0a33', '#ff4f9a', '#ffc2dc'], gold: ['#4a3000', '#e6a91f', '#fff3b0'], violet: ['#22094d', '#9a5bff', '#e0c8ff'] },
    scarf: { blue: '#2f74d9', pink: '#ff4f9a', cyan: '#1fb5d6', violet: '#7a4bd1', gold: '#e0a21c' },
  },
  // Hero forms by level (Character Progression)
  forms: {
    novice: { tunic: '#f6f0df', trim: '#e3b341', legs: '#2a3470', boots: '#9a4a2f', cuff: '#7a3520', arm: '#f6f0df', glow: '', blade: ['#ffffff', '#b9c8db'], pauldron: false },
    elite: { tunic: '#2a4596', trim: '#dfe6f3', legs: '#1b2552', boots: '#eef2f8', cuff: '#9fb0cc', arm: '#2a4596', glow: '#5fd4ff', blade: ['#f0fdff', '#5fd4ff'], pauldron: true },
    legend: { tunic: '#1d1d33', trim: '#3a8bff', legs: '#121224', boots: '#1d1d33', cuff: '#3a8bff', arm: '#1d1d33', glow: '#3a8bff', blade: ['#e6f4ff', '#2f7bff'], pauldron: true },
  },

  // ---------- colour + depth helpers ----------
  mix(a, b, t) {
    const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), A = p(a), B = p(b);
    return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('');
  },
  lt: (c, t) => ART.mix(c, '#ffffff', t),
  dk: (c, t) => ART.mix(c, '#1a1033', t),
  // Filters: s = cel shade for one part, o = outline for the whole character
  fx(n, ol = '#241a44') {
    return `<filter id="s${n}" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB">
      <feGaussianBlur in="SourceAlpha" stdDeviation="2.4" result="b"/>
      <feOffset in="b" dx="-2.6" dy="-3.2" result="o1"/><feComposite in="SourceAlpha" in2="o1" operator="out" result="e1"/>
      <feFlood flood-color="#190c3c" flood-opacity=".38"/><feComposite in2="e1" operator="in" result="dark"/>
      <feOffset in="b" dx="1.6" dy="2" result="o2"/><feComposite in="SourceAlpha" in2="o2" operator="out" result="e2"/>
      <feFlood flood-color="#ffffff" flood-opacity=".45"/><feComposite in2="e2" operator="in" result="lite"/>
      <feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="dark"/><feMergeNode in="lite"/></feMerge></filter>
    <filter id="o${n}" x="-8%" y="-8%" width="116%" height="116%">
      <feMorphology in="SourceAlpha" operator="dilate" radius="1.15" result="d"/>
      <feFlood flood-color="${ol}"/><feComposite in2="d" operator="in" result="line"/>
      <feMerge><feMergeNode in="line"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;
  },
  kit(ol) {
    const n = ++ART._n, d = [];
    const id = () => `g${n}_${d.length}`;
    return {
      n, SH: `filter="url(#s${n})"`, OL: `filter="url(#o${n})"`,
      // linear gradient: light top → base → shaded bottom (h = left→right)
      g(c, a = .3, b = .25, h) {
        const i = id();
        d.push(`<linearGradient id="${i}" x1="0" y1="0" x2="${h ? 1 : .3}" y2="${h ? 0 : 1}"><stop offset="0" stop-color="${ART.lt(c, a)}"/><stop offset=".55" stop-color="${c}"/><stop offset="1" stop-color="${ART.dk(c, b)}"/></linearGradient>`);
        return `url(#${i})`;
      },
      // radial "ball" gradient with highlight at top-left
      r(c, a = .4, b = .22) {
        const i = id();
        d.push(`<radialGradient id="${i}" cx=".36" cy=".3" r=".78"><stop offset="0" stop-color="${ART.lt(c, a)}"/><stop offset=".6" stop-color="${c}"/><stop offset="1" stop-color="${ART.dk(c, b)}"/></radialGradient>`);
        return `url(#${i})`;
      },
      aura(c) {
        const i = id();
        d.push(`<radialGradient id="${i}"><stop offset="0" stop-color="${c}" stop-opacity=".55"/><stop offset=".6" stop-color="${c}" stop-opacity=".18"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`);
        return `url(#${i})`;
      },
      add(s) { const i = id(); d.push(s.replace(/#ID/g, i)); return i; },
      // placeholder: filled in after the drawing is built (gradients are created while drawing)
      defs() { ART._k[n] = () => `<defs>${ART.fx(n, ol)}${d.join('')}</defs>`; return `@@D${n}@@`; },
    };
  },
  ground: (cx, cy, rx) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${rx * .16}" fill="#13294b" opacity=".16"/>`,

  // Anime eye: sclera, gradient iris with darker top, pupil, 2 highlights + sparkle, thick upper lash, soft lower lash
  eye(k, cx, cy, rx, ry, c, side = 1) {
    const ig = k.add(`<linearGradient id="#ID" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c[0]}"/><stop offset=".5" stop-color="${c[1]}"/><stop offset="1" stop-color="${c[2]}"/></linearGradient>`);
    const cp = k.add(`<clipPath id="#ID"><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"/></clipPath>`);
    const x1 = cx - rx * 1.3, x2 = cx + rx * 1.3, y = cy - ry * .55;
    const ox = side > 0 ? x2 : x1, ix = side > 0 ? x1 : x2;
    return `<ellipse cx="${cx}" cy="${cy + ry * .05}" rx="${rx * 1.18}" ry="${ry * 1.02}" fill="#fff"/>
      <ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#${ig})" stroke="${c[0]}" stroke-width=".7"/>
      <g clip-path="url(#${cp})"><ellipse cx="${cx}" cy="${cy - ry * .72}" rx="${rx * 1.1}" ry="${ry * .55}" fill="${c[0]}" opacity=".6"/>
        <ellipse cx="${cx}" cy="${cy + ry * .78}" rx="${rx * .8}" ry="${ry * .35}" fill="#fff" opacity=".25"/></g>
      <ellipse cx="${cx}" cy="${cy + ry * .12}" rx="${rx * .42}" ry="${ry * .5}" fill="#120b2e"/>
      <ellipse cx="${cx - rx * .36}" cy="${cy - ry * .34}" rx="${rx * .36}" ry="${ry * .3}" fill="#fff"/>
      <circle cx="${cx + rx * .42}" cy="${cy + ry * .42}" r="${rx * .17}" fill="#fff"/>
      <path d="M${cx + rx * .35} ${cy - ry * .55} l.5 1.1 1.1 .5 -1.1 .5 -.5 1.1 -.5 -1.1 -1.1 -.5 1.1 -.5z" fill="#fff" opacity=".9"/>
      <path d="M${ix} ${y + ry * .15} Q${cx} ${cy - ry * 1.45} ${ox} ${y} L${ox + side * 2.2} ${y - 1.6} Q${cx} ${cy - ry * 1.75} ${ix - side * .6} ${y - 1.4}Z" fill="#170f33"/>
      <path d="M${cx - rx * .7} ${cy + ry * 1.08} Q${cx} ${cy + ry * 1.22} ${cx + rx * .7} ${cy + ry * 1.08}" stroke="${c[0]}" stroke-width=".9" fill="none" opacity=".55" stroke-linecap="round"/>`;
  },
  // Blush with little anime hatch lines
  blush: (cx, cy) => `<ellipse cx="${cx}" cy="${cy}" rx="4.4" ry="2.1" fill="#ff8fb5" opacity=".55"/><path d="M${cx - 2.4} ${cy + .8} l1 -1.8 M${cx - .4} ${cy + .8} l1 -1.8 M${cx + 1.6} ${cy + .8} l1 -1.8" stroke="#f0628f" stroke-width=".6" opacity=".7"/>`,

  // ---------- Hero: TOEIC Slayer ----------
  hero: (L = {}) => {
    const P = ART.parts, k = ART.kit('#1f1838'), SH = k.SH;
    const hair = P.hair[L.hair] || P.hair.navy, eye = P.eyes[L.eyes] || P.eyes.blue, cape = P.scarf[L.scarf] || P.scarf.blue;
    const F = ART.forms[L.form] || ART.forms.novice, acc = L.acc || 'none', wp = L.weapon || 'sword';
    const skin = k.r('#ffe6d4', .5, .08), hairG = k.g(hair[0], .25, .3), blade = k.add(`<linearGradient id="#ID" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${F.blade[0]}"/><stop offset=".5" stop-color="${F.blade[0]}"/><stop offset=".51" stop-color="${F.blade[1]}"/><stop offset="1" stop-color="${F.blade[1]}"/></linearGradient>`);
    const gold = k.g('#e9b949', .45, .3), face = k.add(`<clipPath id="#ID"><ellipse cx="70" cy="56" rx="24.5" ry="23.5"/></clipPath>`);
    const glow = F.glow ? `<path d="M38.5 106 V60 L44 49 L49.5 60 V106Z" fill="${F.glow}" opacity=".35"/>` : '';
    const weapon = {
      sword: `${glow}<path d="M41.5 106 V64 L44 55 L46.5 64 V106Z" fill="url(#${blade})" stroke="#7d91ab" stroke-width=".6"/>
        <path d="M44 62 V103" stroke="#fff" stroke-width=".7" opacity=".7"/>
        <path d="M34 106.5 Q44 102 54 106.5 L53 110 Q44 107 35 110Z" fill="${gold}"/><circle cx="44" cy="107" r="1.8" fill="#3a8bff"/>
        <rect x="42" y="109" width="4" height="10" rx="1.6" fill="#5a3520"/><circle cx="44" cy="120.5" r="2.8" fill="${gold}"/>`,
      katana: `${glow}<path d="M42.5 106 Q38.5 80 45 53 Q46.2 80 46.5 106Z" fill="url(#${blade})" stroke="#7d91ab" stroke-width=".6"/>
        <path d="M44.6 60 Q42 82 44 104" stroke="#fff" stroke-width=".7" fill="none" opacity=".7"/>
        <ellipse cx="44.5" cy="107" rx="7" ry="2.4" fill="#2a2235"/><rect x="42.5" y="109" width="4" height="13" rx="1.5" fill="#b3213f"/>
        <path d="M42.5 111 l4 2 M42.5 115 l4 2 M42.5 119 l4 2" stroke="#ffd7e0" stroke-width=".8"/>`,
      staff: `<rect x="42" y="62" width="4.5" height="60" rx="2.2" fill="${k.g('#8a5a2c', .3, .3, 1)}"/><path d="M36 66 Q44 73 52 66 L49 59 Q44 64.5 39 59Z" fill="${gold}"/>
        <circle cx="44.2" cy="53" r="11" fill="${F.glow || '#38e1ff'}" opacity=".3"/><circle cx="44.2" cy="53" r="6.8" fill="${k.r(F.glow || '#38e1ff', .6, .25)}"/><circle cx="42" cy="50.5" r="2.2" fill="#fff"/>`,
    }[wp] || '';
    const back = {
      cat: `<path d="M48 40 L43 10 L63 28Z" fill="${hairG}" ${SH}/><path d="M92 40 L97 10 L77 28Z" fill="${hairG}" ${SH}/><path d="M50.5 33 L48 18 L58 29Z" fill="#ff9ec4"/><path d="M89.5 33 L92 18 L82 29Z" fill="#ff9ec4"/>`,
      horns: `<path d="M53 33 Q36 18 42 1 Q47 18 61 27Z" fill="${k.g('#4a2a66', .35, .3)}" ${SH}/><path d="M87 33 Q104 18 98 1 Q93 18 79 27Z" fill="${k.g('#4a2a66', .35, .3)}" ${SH}/>`,
    }[acc] || '';
    const front = {
      crown: `<path d="M56 28 L58 11 L65 20 L70 7 L75 20 L82 11 L84 28Z" fill="${gold}" stroke="#a8761a" stroke-width="1" ${SH}/><circle cx="70" cy="20" r="2.6" fill="${k.r('#ff4f9a')}"/><circle cx="61" cy="23.5" r="1.6" fill="#38e1ff"/><circle cx="79" cy="23.5" r="1.6" fill="#38e1ff"/>`,
      glasses: `<circle cx="60" cy="58" r="9" fill="#38e1ff1a" stroke="#13294b" stroke-width="1.8"/><circle cx="80" cy="58" r="9" fill="#38e1ff1a" stroke="#13294b" stroke-width="1.8"/><path d="M69 57 Q70 55.6 71 57" stroke="#13294b" stroke-width="1.8" fill="none"/><path d="M54 53 l3 -2.5 M74 53 l3 -2.5" stroke="#fff" stroke-width="1.4" opacity=".8"/>`,
      halo: `<ellipse cx="70" cy="6" rx="17" ry="3.8" fill="none" stroke="#ffcf3f" stroke-width="3.2"/><ellipse cx="70" cy="6" rx="17" ry="3.8" fill="none" stroke="#fff6c4" stroke-width="1" opacity=".8"/>`,
    }[acc] || '';
    const aura = L.form === 'legend' ? `<g class="aura" opacity=".9"><path d="M16 162 Q4 112 28 78 Q26 112 42 122 Q34 78 56 44 Q56 88 70 94 Q80 54 98 38 Q92 84 104 112 Q114 82 128 72 Q138 116 124 162Z" fill="${k.add(`<linearGradient id="#ID" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#2f7bff" stop-opacity=".85"/><stop offset="1" stop-color="#9fe0ff" stop-opacity="0"/></linearGradient>`).replace(/^/, 'url(#') + ')'}"/></g>` : '';
    const body = `
  <path d="M50 84 C40 102 30 128 24 156 Q47 150 70 156 Q93 150 116 156 C110 128 100 102 90 84Z" fill="${k.g(cape, .25, .35)}" ${SH}/>
  <path d="M24 156 Q47 150 70 156 Q93 150 116 156 L114.5 151 Q93 145.5 70 151 Q47 145.5 25.5 151Z" fill="${ART.dk(cape, .4)}"/>
  <path d="M24 156 Q47 150 70 156 Q93 150 116 156" stroke="${F.trim}" stroke-width="2.6" fill="none" stroke-linecap="round"/>
  <path d="M57 118 H68 L67.5 140 H57.5Z" fill="${k.g(F.legs, .2, .3, 1)}"/><path d="M72 118 H83 L82.5 140 H72.5Z" fill="${k.g(F.legs, .2, .3, 1)}"/>
  <path d="M55 140 Q55 136.5 58 136.5 H67 Q69 136.5 69 139.5 V153 Q69 158 64 158 H53 Q49.5 158 50.5 154.5 Q51.5 151.5 55 150.5Z" fill="${k.g(F.boots, .3, .35)}" ${SH}/>
  <path d="M85 140 Q85 136.5 82 136.5 H73 Q71 136.5 71 139.5 V153 Q71 158 76 158 H87 Q90.5 158 89.5 154.5 Q88.5 151.5 85 150.5Z" fill="${k.g(F.boots, .3, .35)}" ${SH}/>
  <rect x="54" y="134.5" width="16" height="5.5" rx="2.5" fill="${k.g(F.cuff, .3, .2)}"/><rect x="70.5" y="134.5" width="16" height="5.5" rx="2.5" fill="${k.g(F.cuff, .3, .2)}"/>
  <ellipse cx="55" cy="153.5" rx="2.6" ry="1.4" fill="#fff" opacity=".35"/><ellipse cx="84" cy="153.5" rx="2.6" ry="1.4" fill="#fff" opacity=".3"/>
  <path d="M54 84 Q70 79 86 84 Q91 86 92 92 L95 126 Q83 131 70 128 Q57 131 45 126 L48 92 Q49 86 54 84Z" fill="${k.g(F.tunic, .35, .3)}" ${SH}/>
  <path d="M64 129.5 L70 115 L76 129.5Z" fill="${ART.dk(F.legs, .1)}"/>
  <path d="M45 126 Q57 131 64 129.5 M76 129.5 Q83 131 95 126" stroke="${F.trim}" stroke-width="2.6" fill="none" stroke-linecap="round"/>
  <path d="M58 116 Q57 122 54.5 127 M82 116 Q83 122 85.5 127 M51 96 Q53 104 52 110" stroke="${ART.dk(F.tunic, .3)}" stroke-width="1.1" fill="none" opacity=".55" stroke-linecap="round"/>
  <path d="M70 87 V108" stroke="${F.trim}" stroke-width="1.6"/>
  <path d="M61.5 82 L70 91.5 L78.5 82 Q70 85 61.5 82Z" fill="${ART.lt(F.trim, .3)}"/>
  <path d="M70 93 l5 6 -5 7 -5 -7z" fill="${gold}"/><path d="M70 95.5 l2.5 3.5 -2.5 4 -2.5 -4z" fill="#3a8bff"/>
  <path d="M47 107 Q70 112 93 107 L93.4 113 Q70 118 46.6 113Z" fill="${k.g('#6b3f22', .25, .3)}"/>
  <rect x="65" y="108" width="10" height="8.5" rx="2" fill="${gold}"/><rect x="67.5" y="110.2" width="5" height="4.2" rx="1" fill="#6b3f22"/>
  ${F.pauldron ? `<ellipse cx="51" cy="89" rx="9.5" ry="6.8" fill="${k.r(F.trim, .5, .3)}" ${SH}/><ellipse cx="89" cy="89" rx="9.5" ry="6.8" fill="${k.r(F.trim, .5, .3)}" ${SH}/>` : `<circle cx="56.5" cy="85" r="3.2" fill="${gold}"/><circle cx="83.5" cy="85" r="3.2" fill="${gold}"/>`}
  <path d="M86 87 Q97 94 97.5 109 Q97 113.5 93 113.5 Q89 113 89 109 Q89 99 83 94Z" fill="${k.g(F.arm, .3, .3)}" ${SH}/>
  <path d="M88.8 106.5 Q93.2 108.5 97.6 106.5 L97.4 110.5 Q93 112.5 88.9 110.5Z" fill="${F.trim}"/>
  <circle cx="93" cy="114" r="4.8" fill="${skin}"/>
  <g transform="rotate(-38 44 112)">${weapon}</g>
  <path d="M54 87 Q43 94 40 107 Q40 111.5 44 112 Q48 112 49 108.5 Q50 100 57 95Z" fill="${k.g(F.arm, .3, .3)}" ${SH}/>
  <path d="M40 105 Q44.5 107.5 49.3 105.5 L48.8 109.5 Q44.5 111.5 40.3 109Z" fill="${F.trim}"/>
  <circle cx="44.5" cy="112.5" r="5" fill="${skin}"/><path d="M41 111 Q44.5 109.5 48 111" stroke="#e8a98f" stroke-width=".8" fill="none"/>`;
    const head = `
  <rect x="65.5" y="72" width="9" height="13" rx="2" fill="#f2c3a8"/><ellipse cx="70" cy="77.5" rx="6" ry="2.6" fill="#d9967c" opacity=".55"/>
  <path d="M51 34 Q48 19 56 9 Q57 20 63.5 25 Q63 11 71 3 Q73 15 77.5 22 Q81 12 90 10 Q86 20 89 40 L51 40Z" fill="${hairG}"/>
  <path d="M42 56 Q38 22 70 20 Q102 22 98 56 Q99 74 92 83 Q86 77 86 70 L54 70 Q54 77 48 83 Q41 74 42 56Z" fill="${k.g(hair[0], .1, .4)}" ${SH}/>
  ${back}
  <ellipse cx="46" cy="61" rx="3.6" ry="5.2" fill="#f7c9b0"/><ellipse cx="94" cy="61" rx="3.6" ry="5.2" fill="#f2bfa4"/>
  <ellipse cx="70" cy="56" rx="24.5" ry="23.5" fill="${skin}"/>
  <g clip-path="url(#${face})"><path d="M45 59 Q43 30 70 28 Q97 30 95 59 L91 48 L88 57 L82 41 L78 53 L72 38 L66 53 L61 41 L55 56 L50 47 L48 58Z" fill="#e4987e" opacity=".42"/>
    <path d="M85 44 Q97 58 90 76 Q96 60 85 44Z" fill="#f0b79c" opacity=".5"/></g>
  <path d="M45 56 Q43 27 70 25 Q97 27 95 56 L91 45 L88 54 L82 38 L78 50 L72 35 L66 50 L61 38 L55 53 L50 44 L48 55Z" fill="${hairG}" ${SH}/>
  <path d="M46.5 48 Q41.5 64 46 80 Q50 71 51 59Z" fill="${hairG}" ${SH}/><path d="M93.5 48 Q98.5 64 94 80 Q90 71 89 59Z" fill="${hairG}" ${SH}/>
  <path d="M70 9 Q76 -1 83 3 Q76 3.5 72.5 11Z" fill="${hair[0]}"/>
  <path d="M53 37 Q59 31 67 30.5 Q60 33.5 56 39.5Z M74 30.5 Q82 31 87.5 36 Q84.5 37 82 35.5 Q78.5 33 74 30.5Z" fill="${hair[1]}" opacity=".8"/>
  <path d="M60 41 L62 46 M75 40 L73.5 45.5 M86 44 L86.5 49" stroke="${hair[1]}" stroke-width="1.2" opacity=".6" stroke-linecap="round"/>
  ${ART.eye(k, 60, 58.5, 6, 7.6, eye, -1)}${ART.eye(k, 80, 58.5, 6, 7.6, eye, 1)}
  ${ART.blush(51.5, 67.5)}${ART.blush(88.5, 67.5)}
  <path d="M70.6 63.8 l-.9 1.8" stroke="#d98d73" stroke-width="1" stroke-linecap="round"/>
  <path d="M66 68.6 Q70 73.8 74 68.6 Q70 70.2 66 68.6Z" fill="#b8435c"/><path d="M68 70.6 Q70 72 72 70.6" stroke="#ff8fa8" stroke-width=".9" fill="none"/>
  ${front}`;
    return `<svg viewBox="0 0 140 170" class="spr hero" aria-label="TOEIC Slayer">${k.defs()}
  ${ART.ground(70, 160, 36)}${aura}
  <g ${k.OL}>${body}${head}</g>
</svg>`;
  },

  // ---------- Grimoire Spirit (helper owl) ----------
  grimoire: () => {
    const k = ART.kit('#2a3566'), SH = k.SH;
    const feather = k.g('#d6e6fa', .5, .2), white = k.r('#ffffff', 0, .12), book = k.g('#2463eb', .3, .3), gold = k.g('#ffcf3f', .45, .3);
    const iris = k.r('#38c8ff', .6, .45);
    return `<svg viewBox="0 0 120 120" class="spr owl" aria-label="Grimoire Spirit">${k.defs()}
  <circle cx="60" cy="64" r="56" fill="${k.aura('#7fd0ff')}"/>
  <g ${k.OL}>
  <path d="M34 62 Q6 56 6 26 Q22 44 38 45Z" fill="${feather}" ${SH}/><path d="M86 62 Q114 56 114 26 Q98 44 82 45Z" fill="${feather}" ${SH}/>
  <path d="M30 57 Q16 51 12 37 M26 52 Q18 48 15 42 M90 57 Q104 51 108 37 M94 52 Q102 48 105 42" stroke="#9db7de" stroke-width="1.6" fill="none" stroke-linecap="round"/>
  <ellipse cx="60" cy="70" rx="30" ry="34" fill="${k.g('#f2f6fc', .4, .18)}" ${SH}/>
  <ellipse cx="60" cy="83" rx="18" ry="20" fill="${white}"/>
  <path d="M52 78 l3 3 3-3 M62 78 l3 3 3-3 M56 86 l3 3 3-3 M52 94 l3 3 3-3 M62 94 l3 3 3-3" stroke="#bfd0e8" stroke-width="1.5" fill="none" stroke-linecap="round"/>
  <path d="M36 44 L31 29 L46 40Z M84 44 L89 29 L74 40Z" fill="${feather}"/>
  <circle cx="48" cy="58" r="12.5" fill="#fff" stroke="${gold}" stroke-width="3.2"/><circle cx="72" cy="58" r="12.5" fill="#fff" stroke="${gold}" stroke-width="3.2"/>
  <circle cx="48" cy="59" r="7.4" fill="${iris}"/><circle cx="72" cy="59" r="7.4" fill="${iris}"/>
  <circle cx="48" cy="60" r="3.6" fill="#120b2e"/><circle cx="72" cy="60" r="3.6" fill="#120b2e"/>
  <ellipse cx="45.2" cy="55.6" rx="2.8" ry="2.4" fill="#fff"/><ellipse cx="69.2" cy="55.6" rx="2.8" ry="2.4" fill="#fff"/>
  <circle cx="50.5" cy="62.5" r="1.1" fill="#fff"/><circle cx="74.5" cy="62.5" r="1.1" fill="#fff"/>
  <path d="M56.5 66 L63.5 66 L60 73.5Z" fill="${k.g('#ffb627', .4, .3)}"/>
  ${ART.blush(38, 70)}${ART.blush(82, 70)}
  <path d="M45 38 Q60 46 75 38 L75 44.5 Q60 51.5 45 44.5Z" fill="${k.g('#1e3d6e', .2, .3)}"/>
  <path d="M31 33 L60 21.5 L89 33 L60 44.5Z" fill="${k.g('#1e3d6e', .3, .35, 1)}" ${SH}/>
  <path d="M60 33 L84 36 L86 49" stroke="#ffcf3f" stroke-width="1.8" fill="none"/><path d="M83 48 l3 9 3 -9Z" fill="${gold}"/>
  <path d="M33 94 L60 100 L87 94 L87 112 L60 118.5 L33 112Z" fill="${book}" ${SH}/>
  <path d="M36.5 95.5 L60 100.8 L60 115.5 L36.5 110Z M83.5 95.5 L60 100.8 L60 115.5 L83.5 110Z" fill="${k.g('#ffffff', 0, .1, 1)}"/>
  <path d="M71 101.5 l1.5 3 3.2.4-2.3 2.2.6 3.2-3-1.6-3 1.6.6-3.2-2.3-2.2 3.2-.4z" fill="${gold}"/>
  <path d="M41 101 h13 M41 105 h13 M41 109 h10" stroke="#c9d6ea" stroke-width="1.4"/>
  </g>
  <path d="M14 18 l2 5 5 2 -5 2 -2 5 -2-5 -5-2 5-2z M105 84 l1.5 4 4 1.5 -4 1.5 -1.5 4 -1.5-4 -4-1.5 4-1.5z" fill="#38e1ff"/>
</svg>`;
  },

  // ---------- Minor enemy ----------
  imp: (c = '#7ad36b') => {
    const k = ART.kit(), SH = k.SH, horn = k.g('#4a2a66', .35, .3);
    return `<svg viewBox="0 0 120 120" class="spr enemy" aria-label="Imp">${k.defs()}
  ${ART.ground(60, 112, 34)}
  <g ${k.OL}>
  <path d="M31 44 L18 8 L49 31Z" fill="${horn}" ${SH}/><path d="M89 44 L102 8 L71 31Z" fill="${horn}" ${SH}/>
  <path d="M8 72 Q0 50 22 52 L28 76Z" fill="${k.g(c, .2, .3)}" ${SH}/><path d="M112 72 Q120 50 98 52 L92 76Z" fill="${k.g(c, .2, .3)}" ${SH}/>
  <ellipse cx="60" cy="72" rx="40" ry="38" fill="${k.r(c, .45, .3)}" ${SH}/>
  <ellipse cx="46" cy="50" rx="14" ry="7" fill="#fff" opacity=".28"/>
  <path d="M33 58 L52 64" stroke="#1a0b2e" stroke-width="4.2" stroke-linecap="round"/><path d="M87 58 L68 64" stroke="#1a0b2e" stroke-width="4.2" stroke-linecap="round"/>
  <ellipse cx="45" cy="72" rx="8" ry="9" fill="#fff"/><ellipse cx="75" cy="72" rx="8" ry="9" fill="#fff"/>
  <circle cx="47" cy="74" r="4.6" fill="${k.r('#e8173f', .5, .3)}"/><circle cx="73" cy="74" r="4.6" fill="${k.r('#e8173f', .5, .3)}"/>
  <circle cx="45.5" cy="71.5" r="1.7" fill="#fff"/><circle cx="71.5" cy="71.5" r="1.7" fill="#fff"/>
  <path d="M42 90 Q60 103 78 90 Q60 96 42 90Z" fill="#1a0b2e"/><path d="M48 92 l3 6 3-5Z M66 93 l3 5 3-6Z" fill="#fff"/>
  </g>
</svg>`;
  },

  // ---------- Bosses (140×140, aura + signature prop) ----------
  goblin: () => {
    const k = ART.kit(), SH = k.SH, skin = k.r('#72d468', .45, .3), gold = k.g('#ffcf3f', .5, .3);
    return `<svg viewBox="0 0 140 140" class="spr enemy boss" aria-label="Goblin King">${k.defs()}
  <circle cx="70" cy="74" r="68" fill="${k.aura('#7cff6b')}"/>
  <g ${k.OL}>
  <path d="M24 140 Q26 98 70 92 Q114 98 116 140Z" fill="${k.g('#c0243f', .25, .35)}" ${SH}/>
  <path d="M112 140 L118 70" stroke="${k.g('#c8932a', .4, .3, 1)}" stroke-width="5.5" stroke-linecap="round"/>
  <circle cx="118" cy="65" r="9.5" fill="${gold}" ${SH}/><circle cx="118" cy="65" r="5.8" fill="${k.r('#e8173f', .55, .3)}"/><circle cx="116" cy="63" r="1.8" fill="#fff"/>
  <path d="M34 100 Q70 120 106 100 Q106 114 70 123 Q34 114 34 100Z" fill="${k.g('#ffffff', 0, .15)}" ${SH}/>
  <path d="M46 108 h3 M60 113 h3 M76 113 h3 M90 108 h3" stroke="#13294b" stroke-width="2.4" stroke-linecap="round"/>
  <path d="M32 66 L0 42 L26 86Z" fill="${skin}" ${SH}/><path d="M108 66 L140 42 L114 86Z" fill="${skin}" ${SH}/>
  <path d="M28 68 L11 53 L26 80Z M112 68 L129 53 L114 80Z" fill="#3f9a3c" opacity=".7"/>
  <ellipse cx="70" cy="70" rx="40" ry="36" fill="${skin}" ${SH}/>
  <ellipse cx="55" cy="49" rx="14" ry="6.5" fill="#fff" opacity=".25"/>
  <path d="M38 40 L45 13 L57 30 L70 6 L83 30 L95 13 L102 40Z" fill="${gold}" stroke="#a8761a" stroke-width="1.6" ${SH}/>
  <path d="M38 40 H102 L101 45 H39Z" fill="${k.g('#e0a21c', .3, .3)}"/>
  <circle cx="70" cy="24" r="4.4" fill="${k.r('#ff4f9a')}"/><circle cx="51" cy="31" r="3.1" fill="${k.r('#38e1ff')}"/><circle cx="89" cy="31" r="3.1" fill="${k.r('#38e1ff')}"/>
  <path d="M40 56 L60 64" stroke="#173a14" stroke-width="5" stroke-linecap="round"/><path d="M100 56 L80 64" stroke="#173a14" stroke-width="5" stroke-linecap="round"/>
  <ellipse cx="53" cy="70" rx="9" ry="8" fill="#fff8b0"/><ellipse cx="87" cy="70" rx="9" ry="8" fill="#fff8b0"/>
  <ellipse cx="54" cy="71" rx="3.2" ry="5.8" fill="#d10f2f"/><ellipse cx="86" cy="71" rx="3.2" ry="5.8" fill="#d10f2f"/>
  <circle cx="52.5" cy="68" r="1.5" fill="#fff"/><circle cx="84.5" cy="68" r="1.5" fill="#fff"/>
  <path d="M64 74 Q70 89 76 74Z" fill="#4fae49"/><circle cx="96" cy="82" r="2.3" fill="#3f9a3c"/><circle cx="44" cy="84" r="1.9" fill="#3f9a3c"/>
  <path d="M44 90 Q70 111 96 90 Q70 99 44 90Z" fill="#1a0b0e"/>
  <path d="M49 92 l4 -10 4 11Z M91 92 l-4 -10 -4 11Z" fill="#fff8e0"/><path d="M62 97 l3 5 3-4Z M72 97 l3 4 3-5Z" fill="#fff"/>
  </g>
</svg>`;
  },

  mirror: () => {
    const k = ART.kit(), SH = k.SH, gold = k.g('#ffcf3f', .5, .3);
    const glass = k.add(`<linearGradient id="#ID" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#c9c2ff"/><stop offset="1" stop-color="#8a7cff"/></linearGradient>`);
    return `<svg viewBox="0 0 140 140" class="spr enemy boss" aria-label="Mirror Demon">${k.defs()}
  <circle cx="70" cy="72" r="68" fill="${k.aura('#b48cff')}"/>
  <g ${k.OL}>
  <path d="M28 132 Q20 60 70 24 Q120 60 112 132 Q92 112 70 118 Q48 112 28 132Z" fill="${k.g('#dcdff0', .5, .25)}" ${SH}/>
  <path d="M50 32 Q38 12 46 2 Q48 18 60 26Z M90 32 Q102 12 94 2 Q92 18 80 26Z" fill="${k.g('#4a2a7a', .35, .3)}"/>
  <path d="M42 94 Q70 86 98 94 L106 140 L34 140Z" fill="${k.g('#6b3fb8', .3, .35)}" ${SH}/><path d="M42 94 Q70 86 98 94" stroke="#ffcf3f" stroke-width="3" fill="none"/>
  <path d="M70 96 L70 140" stroke="#ffcf3f" stroke-width="2"/>
  <ellipse cx="70" cy="62" rx="22" ry="25" fill="${k.r('#f6efff', .5, .12)}"/>
  <path d="M48 58 Q50 34 70 34 Q90 34 92 58 L86 46 L80 54 L74 42 L66 54 L60 42 L54 54Z" fill="${k.g('#eceef9', .5, .2)}" ${SH}/>
  <path d="M54 62 Q60 56.5 66 62 Q60 66.5 54 62Z M74 62 Q80 56.5 86 62 Q80 66.5 74 62Z" fill="${k.r('#9a5bff', .5, .3)}"/>
  <circle cx="58.5" cy="61" r="1.6" fill="#fff"/><circle cx="78.5" cy="61" r="1.6" fill="#fff"/>
  <path d="M52 55 L66 58 M88 55 L74 58" stroke="#4a2a7a" stroke-width="2.2" stroke-linecap="round"/>
  <path d="M63 75 Q70 80 77 75" stroke="#6b3fb8" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M66 76.5 l1.5 3 1.5-2.6Z" fill="#fff"/>
  <path d="M108 116 L108 136" stroke="${k.g('#c8932a', .3, .3, 1)}" stroke-width="5" stroke-linecap="round"/>
  <ellipse cx="108" cy="94" rx="18" ry="22" fill="${gold}" stroke="#a8761a" stroke-width="1.4" ${SH}/>
  <ellipse cx="108" cy="94" rx="13" ry="17" fill="url(#${glass})"/>
  <path d="M99 86 L106 79 M99 95 L113 81" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>
  <circle cx="108" cy="72" r="3" fill="${k.r('#9a5bff')}"/><circle cx="90" cy="94" r="2.5" fill="#9a5bff"/><circle cx="126" cy="94" r="2.5" fill="#9a5bff"/>
  </g>
</svg>`;
  },

  wraith: () => {
    const k = ART.kit('#070b1e'), SH = k.SH;
    const glow = k.add(`<radialGradient id="#ID"><stop offset="0" stop-color="#ffffff"/><stop offset=".4" stop-color="#38e1ff"/><stop offset="1" stop-color="#38e1ff" stop-opacity="0"/></radialGradient>`);
    return `<svg viewBox="0 0 140 140" class="spr enemy boss" aria-label="Echo Wraith">${k.defs()}
  <circle cx="70" cy="72" r="68" fill="${k.aura('#3a7bff')}"/>
  <path d="M22 54 Q10 72 22 90 M14 46 Q-2 72 14 98 M118 54 Q130 72 118 90 M126 46 Q142 72 126 98" stroke="#38e1ff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".85"/>
  <g ${k.OL}>
  <path d="M70 14 Q106 18 110 66 Q114 108 122 136 Q102 124 94 138 Q84 122 70 138 Q56 122 46 138 Q38 124 18 136 Q26 108 30 66 Q34 18 70 14Z" fill="${k.g('#26356e', .3, .4)}" ${SH}/>
  <path d="M70 14 Q100 20 104 52 Q90 34 70 32 Q50 34 36 52 Q40 20 70 14Z" fill="${k.g('#3a4f9a', .3, .3)}"/>
  <path d="M30 96 Q18 100 14 112 Q24 106 34 108Z M110 96 Q122 100 126 112 Q116 106 106 108Z" fill="#2d3f80"/>
  <path d="M50 70 Q48 110 56 130 M90 70 Q92 110 84 130" stroke="#3a4f9a" stroke-width="1.4" fill="none" opacity=".7"/>
  </g>
  <path d="M70 32 Q94 36 94 62 Q94 86 70 90 Q46 86 46 62 Q46 36 70 32Z" fill="#060a1a"/>
  <ellipse cx="59" cy="60" rx="11" ry="8" fill="url(#${glow})" opacity=".6"/><ellipse cx="81" cy="60" rx="11" ry="8" fill="url(#${glow})" opacity=".6"/>
  <ellipse cx="59" cy="60" rx="5.5" ry="3.8" fill="#7ff3ff"/><ellipse cx="81" cy="60" rx="5.5" ry="3.8" fill="#7ff3ff"/>
  <ellipse cx="58" cy="59" rx="2" ry="1.4" fill="#fff"/><ellipse cx="80" cy="59" rx="2" ry="1.4" fill="#fff"/>
  <path d="M57 76 l4 -3 4 3 4 -3 4 3 4 -3 4 3" stroke="#38e1ff" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;
  },

  liches: () => {
    const k = ART.kit(), SH = k.SH, gold = k.g('#ffcf3f', .5, .3), bone = k.r('#f4f1e8', .4, .15);
    const lich = (x, robe, glow, flip) => `<g transform="translate(${x} 0)${flip ? ' scale(-1 1) translate(-64 0)' : ''}">
      <path d="M8 140 Q10 78 32 62 Q54 78 56 140Z" fill="${k.g(robe, .3, .35)}" ${SH}/><path d="M8 140 Q32 128 56 140" stroke="#ffcf3f" stroke-width="2.5" fill="none"/>
      <path d="M20 90 Q22 116 18 136 M44 90 Q42 116 46 136" stroke="${ART.dk(robe, .3)}" stroke-width="1.2" fill="none" opacity=".7"/>
      <path d="M14 60 Q16 30 32 26 Q48 30 50 60 Q42 46 32 46 Q22 46 14 60Z" fill="${k.g(robe, .2, .35)}" ${SH}/>
      <path d="M20 26 L24 14 L28 22 L32 10 L36 22 L40 14 L44 26Z" fill="${gold}" ${SH}/>
      <ellipse cx="32" cy="52" rx="13" ry="14" fill="${bone}"/>
      <ellipse cx="27" cy="51" rx="4.2" ry="4.8" fill="#1a1020"/><ellipse cx="37" cy="51" rx="4.2" ry="4.8" fill="#1a1020"/>
      <circle cx="27" cy="51.5" r="2.1" fill="${glow}"/><circle cx="37" cy="51.5" r="2.1" fill="${glow}"/>
      <path d="M26 61 h12 M28 59 v4 M32 59 v4 M36 59 v4" stroke="#1a1020" stroke-width="1.4"/>
      <path d="M38 96 L60 90 L60 108 L38 114Z" fill="${k.g(glow, .3, .35)}" ${SH}/><path d="M40 98 L58 93 L58 106 L40 111Z" fill="#fff"/>
      <path d="M44 100 h10 M44 104 h8" stroke="#c9d6ea" stroke-width="1.4"/>
    </g>`;
    return `<svg viewBox="0 0 140 140" class="spr enemy boss" aria-label="Twin Liches">${k.defs()}
  <circle cx="70" cy="72" r="68" fill="${k.aura('#5fe39b')}"/>
  <g ${k.OL}>${lich(4, '#2f9e6b', '#7cffb2', false)}${lich(72, '#7a4bd1', '#d6b3ff', true)}</g>
</svg>`;
  },

  herald: () => {
    const k = ART.kit('#6b4a12'), SH = k.SH, gold = k.g('#ffcf3f', .5, .3), wing = k.g('#ffffff', 0, .12);
    return `<svg viewBox="0 0 140 140" class="spr enemy boss" aria-label="Herald Demon">${k.defs()}
  <circle cx="70" cy="72" r="68" fill="${k.aura('#ffcf3f')}"/>
  <g ${k.OL}>
  <path d="M50 70 Q14 50 4 16 Q24 30 30 26 Q28 42 50 50Z M90 70 Q126 50 136 16 Q116 30 110 26 Q112 42 90 50Z" fill="${wing}" ${SH}/>
  <path d="M18 34 Q30 46 46 52 M122 34 Q110 46 94 52 M12 24 Q26 36 36 40 M128 24 Q114 36 104 40" stroke="#e3b341" stroke-width="1.5" fill="none"/>
  <path d="M40 140 Q42 96 70 90 Q98 96 100 140Z" fill="${k.g('#fffaf0', .5, .15)}" ${SH}/><path d="M40 140 Q42 96 70 90 Q98 96 100 140" stroke="#e3b341" stroke-width="3" fill="none"/>
  <path d="M70 92 V140" stroke="#e3b341" stroke-width="2"/>
  <path d="M52 40 Q40 22 50 8 Q52 24 62 32Z M88 40 Q100 22 90 8 Q88 24 78 32Z" fill="${gold}" ${SH}/>
  <ellipse cx="70" cy="62" rx="22" ry="24" fill="${k.r('#ffe2c4', .5, .12)}"/>
  <path d="M48 58 Q50 36 70 36 Q90 36 92 58 Q84 46 70 46 Q56 46 48 58Z" fill="${k.g('#fff4d6', .5, .2)}" ${SH}/>
  <path d="M55 62 Q61 56.5 67 62 Q61 66.5 55 62Z M73 62 Q79 56.5 85 62 Q79 66.5 73 62Z" fill="${k.r('#d10f2f', .4, .3)}"/>
  <circle cx="59.5" cy="61" r="1.4" fill="#fff"/><circle cx="77.5" cy="61" r="1.4" fill="#fff"/>
  <path d="M53 55 L66 59 M87 55 L74 59" stroke="#7a4a10" stroke-width="2.2" stroke-linecap="round"/>
  <ellipse cx="70" cy="76" rx="5" ry="3.6" fill="#7a1a1a"/>
  <path d="M74 76 L118 60 L124 82 L76 80Z" fill="${gold}" stroke="#a8761a" stroke-width="1.4" ${SH}/>
  <ellipse cx="121" cy="71" rx="5" ry="11" fill="${k.r('#ffe28a', .5, .3)}" stroke="#a8761a" stroke-width="1.4"/>
  <path d="M96 78 L96 100 L110 96 L106 89 L110 82Z" fill="${k.g('#ef4462', .3, .3)}"/>
  </g>
  <path d="M128 60 Q134 70 128 82 M132 54 Q140 70 132 88" stroke="#ffcf3f" stroke-width="2.4" fill="none" stroke-linecap="round"/>
</svg>`;
  },

  golem: () => {
    const k = ART.kit('#2e3142'), SH = k.SH, stone = k.g('#9a9eb4', .35, .35), dark = k.g('#7d8197', .3, .35), ember = k.r('#ff9a3c', .6, .2);
    return `<svg viewBox="0 0 140 140" class="spr enemy boss" aria-label="Grammar Golem">${k.defs()}
  <circle cx="70" cy="72" r="68" fill="${k.aura('#ff9a3c')}"/>
  <g ${k.OL}>
  <path d="M4 86 L24 58 L40 66 L36 112 L12 116Z" fill="${dark}" ${SH}/><path d="M136 86 L116 58 L100 66 L104 112 L128 116Z" fill="${dark}" ${SH}/>
  <rect x="8" y="110" width="26" height="16" rx="4" fill="${k.g('#6a6e84', .3, .3)}" ${SH}/><rect x="106" y="110" width="26" height="16" rx="4" fill="${k.g('#6a6e84', .3, .3)}" ${SH}/>
  <path d="M30 140 L34 76 L106 76 L110 140Z" fill="${k.g('#8a8ea3', .3, .35)}" ${SH}/>
  <path d="M34 76 L106 76 L100 90 L40 90Z" fill="#6a6e84"/>
  <text x="70" y="122" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="22" fill="${ember}" stroke="#7a3a08" stroke-width=".6">A B C</text>
  <path d="M48 98 L54 106 M90 96 L84 108" stroke="#5a5e72" stroke-width="2"/>
  <path d="M38 20 L102 20 L110 70 L30 70Z" fill="${stone}" ${SH}/>
  <path d="M38 20 L102 20 L98 30 L42 30Z" fill="#c3c7d9"/>
  <path d="M58 38 L54 50 M86 34 L90 44 L84 52" stroke="#6a6e84" stroke-width="2" fill="none"/>
  <path d="M42 48 L62 51 L60 58 L44 57Z M98 48 L78 51 L80 58 L96 57Z" fill="${ember}" stroke="#ffe0b8" stroke-width="1"/>
  <path d="M52 64 L88 64" stroke="#4a4e62" stroke-width="4" stroke-linecap="round"/>
  <g transform="rotate(-12 15 23)"><rect x="6" y="14" width="18" height="18" rx="4" fill="${stone}" ${SH}/><text x="15" y="29" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="13" fill="#ff9a3c">V</text></g>
  <g transform="rotate(10 125 27)"><rect x="116" y="18" width="18" height="18" rx="4" fill="${stone}" ${SH}/><text x="125" y="32" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="12" fill="#ff9a3c">n.</text></g>
  </g>
</svg>`;
  },

  witch: () => {
    const k = ART.kit(), SH = k.SH, hat = k.g('#3a1f5f', .3, .35), gold = k.g('#ffcf3f', .5, .3), paper = k.g('#fff4d6', .5, .15);
    return `<svg viewBox="0 0 140 140" class="spr enemy boss" aria-label="Scroll Witch">${k.defs()}
  <circle cx="70" cy="72" r="68" fill="${k.aura('#c07bff')}"/>
  <g ${k.OL}>
  <path d="M38 64 Q30 104 26 132 Q48 120 54 96Z M102 64 Q110 104 114 132 Q92 120 86 96Z" fill="${k.g('#7a4bd1', .3, .35)}" ${SH}/>
  <path d="M44 96 Q70 88 96 96 L104 140 L36 140Z" fill="${k.g('#4a2a7a', .3, .35)}" ${SH}/><path d="M44 96 Q70 88 96 96" stroke="#ffcf3f" stroke-width="2.5" fill="none"/>
  <ellipse cx="70" cy="66" rx="21" ry="23" fill="${k.r('#fdeef4', .5, .1)}"/>
  <path d="M48 64 Q48 44 70 44 Q92 44 92 64 Q84 52 70 52 Q56 52 48 64Z" fill="${k.g('#7a4bd1', .3, .3)}" ${SH}/>
  ${ART.eye(k, 61, 67, 4.6, 5.8, ['#3a0b5a', '#9a5bff', '#e8ccff'], -1)}${ART.eye(k, 79, 67, 4.6, 5.8, ['#3a0b5a', '#9a5bff', '#e8ccff'], 1)}
  ${ART.blush(54, 75)}${ART.blush(86, 75)}
  <path d="M64 79 Q70 82 77 77" stroke="#a0405f" stroke-width="1.8" fill="none" stroke-linecap="round"/>
  <path d="M26 50 Q70 30 114 50 Q70 58 26 50Z" fill="${hat}" ${SH}/>
  <path d="M46 44 Q52 18 62 10 Q70 2 92 6 Q78 10 80 22 Q84 34 94 44Z" fill="${hat}" ${SH}/>
  <path d="M47 42 Q70 34 93 42 L94 48 Q70 40 46 48Z" fill="${gold}"/>
  <path d="M20 104 Q70 94 120 104 L120 122 Q70 112 20 122Z" fill="${paper}" stroke="#c9a46a" stroke-width="1.4" ${SH}/>
  <ellipse cx="20" cy="113" rx="5" ry="10" fill="${k.r('#e8d4a8')}"/><ellipse cx="120" cy="113" rx="5" ry="10" fill="${k.r('#e8d4a8')}"/>
  <path d="M34 106 h26 M34 112 h22 M80 106 h22 M80 112 h18" stroke="#b49a72" stroke-width="1.6"/>
  <circle cx="70" cy="109" r="5" fill="none" stroke="#9a5bff" stroke-width="2"/><path d="M70 104 V114 M65 109 H75" stroke="#9a5bff" stroke-width="1.5"/>
  </g>
</svg>`;
  },

  demonlord: () => {
    const k = ART.kit('#050308'), SH = k.SH;
    const fire = k.add(`<linearGradient id="#ID" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ff3b3b"/><stop offset=".6" stop-color="#ff9a3c"/><stop offset="1" stop-color="#ffe28a"/></linearGradient>`);
    return `<svg viewBox="0 0 140 140" class="spr enemy boss" aria-label="Demon Lord">${k.defs()}
  <circle cx="70" cy="72" r="68" fill="${k.aura('#ff3b3b')}"/>
  <g ${k.OL}>
  <path d="M14 140 Q18 84 50 80 L70 96 L90 80 Q122 84 126 140Z" fill="${k.g('#2a1a30', .25, .4)}" ${SH}/>
  <path d="M14 140 Q30 120 34 96 L50 80 Q36 110 40 140Z M126 140 Q110 120 106 96 L90 80 Q104 110 100 140Z" fill="${k.g('#8a1424', .3, .35)}"/>
  <path d="M46 96 Q70 88 94 96 L96 140 L44 140Z" fill="${k.g('#3a2440', .25, .35)}" ${SH}/>
  <path d="M60 104 L70 118 L80 104 M70 118 V134" stroke="#ff3b3b" stroke-width="2.2" fill="none"/>
  <path d="M48 46 Q20 30 22 2 Q34 26 56 34Z M92 46 Q120 30 118 2 Q106 26 84 34Z" fill="${k.g('#2a2030', .35, .3)}" ${SH}/>
  <path d="M50 30 Q56 8 62 22 Q66 4 70 18 Q74 4 78 22 Q84 8 90 30Z" fill="url(#${fire})"/>
  <ellipse cx="70" cy="58" rx="22" ry="25" fill="${k.r('#ece0e8', .45, .15)}"/>
  <path d="M48 54 Q48 32 70 32 Q92 32 92 54 L86 44 L82 52 L76 40 L70 50 L64 40 L58 52 L54 44Z" fill="${k.g('#2a1a30', .2, .3)}" ${SH}/>
  <path d="M54 58 L66 61 L65 65 L55 63Z M86 58 L74 61 L75 65 L85 63Z" fill="${k.r('#ff3b3b', .5, .3)}" stroke="#ffcf3f" stroke-width=".8"/>
  <path d="M52 52 L66 57 M88 52 L74 57" stroke="#1a1020" stroke-width="2.4" stroke-linecap="round"/>
  <path d="M61 73 Q70 78 79 73" stroke="#7a0f1f" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M64 74.5 l2 4 2-3.4Z M72 75 l2 3.4 2-4Z" fill="#fff"/>
  </g>
  <path d="M22 2 Q26 14 32 20 M118 2 Q114 14 108 20" stroke="#ff3b3b" stroke-width="3" fill="none" stroke-linecap="round"/>
</svg>`;
  },
};

// Fill the <defs> placeholders once each drawing is complete
['hero', 'grimoire', 'imp', 'goblin', 'mirror', 'wraith', 'liches', 'herald', 'golem', 'witch', 'demonlord'].forEach(name => {
  const draw = ART[name];
  ART[name] = (...a) => draw(...a).replace(/@@D(\d+)@@/g, (_, n) => { const f = ART._k[n]; delete ART._k[n]; return f ? f() : ''; });
});
