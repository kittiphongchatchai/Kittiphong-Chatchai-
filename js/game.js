{
// ---------- Save ----------
const KEY = 'toeic-demon-slayer-v1';
const DEF = { lv: 1, exp: 0, clears: {}, diff: 2, lang: 'th', thai: true, sfx: true, words: {}, voice: 'buttery', autoRead: true,
  dojo: {}, explainOk: true,
  look: { hair: 'navy', eyes: 'blue', scarf: 'blue', acc: 'none', weapon: 'sword' } };
let S;
try { S = Object.assign({}, DEF, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { S = { ...DEF }; }
S.look = { ...DEF.look, ...(S.look || {}) };
S.dojo = { ...(S.dojo || {}) };
if (!S.v2) { if (S.look.scarf === 'pink') S.look.scarf = 'blue'; S.v2 = 1; }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

// ---------- Text ----------
const TX = {
  th: {
    tagline: 'ฝึก TOEIC · ปราบปีศาจ', start: 'เริ่มผจญภัย', cont: 'ผจญภัยต่อ', diff: 'ระดับความยาก',
    d1: 'ง่าย', d2: 'กลาง', d3: 'ยาก', d1s: 'เวลา 30 วิ · ♥5', d2s: 'เวลา 20 วิ · ♥4', d3s: 'เวลา 12 วิ · ♥3',
    settings: 'ตั้งค่า', lang: 'ภาษาเมนู', thai: 'คำแปลและคำอธิบายภาษาไทย', thaiSub: 'ปิดเพื่อฝึกแบบอังกฤษล้วน',
    on: 'เปิด', off: 'ปิด', sound: 'เสียงเอฟเฟกต์', reset: 'ล้างข้อมูลทั้งหมด', resetAsk: 'ลบความคืบหน้าทั้งหมด?', close: 'ปิด',
    book: 'คลังคำศัพท์', boss: 'บอส', soon: 'เร็วๆ นี้', home: 'หน้าหลัก',
    match: 'จับคู่คำศัพท์', spell: 'สะกดคำ', order: 'เรียงประโยค', verb: 'กริยา 3 ช่อง', pos: 'ชนิดของคำ',
    vocab: 'ศึกคำศัพท์', part5: 'ศึก Part 5',
    matchHelp: 'แตะคำศัพท์ แล้วแตะความหมายที่คู่กัน', spellHelp: 'แตะตัวอักษรเพื่อสะกดคำให้ถูก',
    orderHelp: 'แตะคำเพื่อเรียงเป็นประโยค', verbHelp: 'เลือกช่อง 2 แล้วเลือกช่อง 3', posHelp: 'เลือกคำที่เติมในช่องว่างได้ถูกต้อง',
    vocabHelp: 'คำใดมีความหมายนี้?', part5Help: 'เลือกคำตอบที่ถูกต้อง',
    check: 'ตรวจคำตอบ', next: 'ต่อไป', ok: 'ถูกต้อง!', bad: 'ยังไม่ถูก', timeup: 'หมดเวลา!', answer: 'คำตอบ',
    win: 'ชนะ!', lose: 'พ่ายแพ้...', retry: 'ลองอีกครั้ง', toMap: 'กลับแผนที่', levelup: 'เลเวลอัพ!', review: 'ควรทบทวน',
    quitAsk: 'ออกจากการต่อสู้?', quitYes: 'ออก', quitNo: 'สู้ต่อ',
    empty: 'ยังไม่มีคำศัพท์ — เล่นด่านเพื่อเก็บคำเข้าคลัง', seen: 'เจอ', miss: 'ผิด',
    heal: 'ฟื้นพลัง', cut: 'ตัดตัวเลือก', bossLock: 'ผ่านด่านเล็กให้ครบเพื่อเปิดประตูบอส',
    clear: 'ผ่าน', undo: 'ลบ', listen: 'ฟัง', step: 'ด่าน', words: 'คำ',
    nextZone: 'โซนถัดไปเปิดแล้ว!', bossIntro: 'ศึกบอส', defeat: 'ปราบ',
    p5: 'Part 5 ผสม', pron: 'สรรพนาม·ปริมาณ', passive: 'Passive', gerund: 'V-ing / to V', compare: 'เปรียบเทียบ', ifc: 'ประโยค If', rel: 'Relative', part: 'Participle', grammar: 'ศึกไวยากรณ์', grammarHelp: 'เลือกคำตอบที่ถูกต้อง', whyRight: 'ทำไมข้อนี้ถูก', whyOpts: 'เหตุผลของแต่ละตัวเลือก', youPicked: 'คุณเลือก', explainOk: 'อธิบายเมื่อตอบถูกด้วย', explainOkSub: 'แสดงเหตุผลทุกตัวเลือกหลังตอบข้อแบบเลือกคำตอบ', dojo: 'ฝึกวิชา', dojoTitle: 'สำนักฝึกวิชา', dojoIntro: 'เรียนเทคนิคทำข้อสอบและไวยากรณ์ทีละคัมภีร์ ผ่านบททดสอบเพื่อรับวิชา แต่ละวิชาเพิ่ม ATK +2 ตอนสู้บอส', pagesN: 'บทเรียน', qN: 'ข้อ', trial: 'บททดสอบ', dojoLock: 'ผ่านคัมภีร์ก่อนหน้าเพื่อเปิด', skillGot: 'ได้วิชาแล้ว', lessonN: 'บทที่', prev: 'ย้อนกลับ', back: 'กลับ', startTrial: 'เริ่มบททดสอบ', seeResult: 'ดูผล', trialPass: 'ผ่านบททดสอบ!', trialFail: 'ยังไม่ผ่าน', trialNeed: 'ต้องตอบถูกอย่างน้อย 3 ใน 4 ข้อ ลองทบทวนบทเรียนแล้วสอบใหม่', newSkill: 'ได้รับวิชาใหม่', bossUse: 'ใช้ได้ทันทีในศึกบอส', dojoBack: 'กลับสำนัก', reread: 'อ่านบทเรียนอีกครั้ง', nextScroll: 'คัมภีร์ถัดไป', avatar: 'Avatar', chars: 'ตัวละคร', status: 'สถานะ', outfit: 'แต่งตัว', dex: 'สมุดตัวละคร', forms: 'ร่างตามเลเวล', skillL: 'ท่าพิเศษ', gear: 'ชุด', persona: 'นิสัย', element: 'ธาตุ · สัญลักษณ์', anims: 'ท่าทาง', an_idle: 'ยืน', an_attack: 'โจมตี', an_hit: 'โดนตี', an_victory: 'ชนะ', an_defeat: 'แพ้', mapTab: 'แผนที่', mapTitle: 'แผนที่ผจญภัย', beyond: 'ดินแดนถัดไป', yourLevel: 'เลเวลของคุณ', items: 'ชิ้น', rightN: 'ถูก', wrongN: 'ผิด',
    hello: 'สวัสดี,', helloName: 'นักล่าปีศาจ!', bannerA: 'ฝึก TOEIC', bannerB: '& ปราบปีศาจ', equip: 'สวมใส่', equipped: 'สวมอยู่', newAvatar: 'ได้ Avatar ใหม่!', allStars: '★3 ทุกด่านใน',
    hair: 'ผม', eyes: 'ดวงตา', scarf: 'ผ้าคลุม', acc: 'เครื่องประดับ', weapon: 'อาวุธ',
    voiceSec: 'เสียงอ่านคำศัพท์', aiVoice: 'เสียง AI ของ Claude', deviceVoice: 'เสียงของอุปกรณ์ (เครื่องนี้ใช้เสียง AI ไม่ได้)',
    voiceOff: 'ปิดเสียงอ่านไว้ในเมนูสิทธิ์ของ artifact', voicePick: 'เลือกเสียง AI', test: 'ทดสอบ',
    autoRead: 'อ่านออกเสียงอัตโนมัติ', autoReadSub: 'อ่านคำเมื่อแตะหรือเมื่อเฉลย', stopVoice: 'หยุดเสียง',
  },
  en: {
    tagline: 'TOEIC training · Demon hunting', start: 'Start adventure', cont: 'Continue', diff: 'Difficulty',
    d1: 'Easy', d2: 'Normal', d3: 'Hard', d1s: '30s · ♥5', d2s: '20s · ♥4', d3s: '12s · ♥3',
    settings: 'Settings', lang: 'Menu language', thai: 'Thai translations & explanations', thaiSub: 'Turn off for English-only practice',
    on: 'On', off: 'Off', sound: 'Sound effects', reset: 'Reset all progress', resetAsk: 'Delete all progress?', close: 'Close',
    book: 'Word book', boss: 'Boss', soon: 'Coming soon', home: 'Home',
    match: 'Word match', spell: 'Spelling', order: 'Sentence order', verb: 'Verb forms', pos: 'Word forms',
    vocab: 'Vocabulary duel', part5: 'Part 5 duel',
    matchHelp: 'Tap a word, then tap its meaning', spellHelp: 'Tap the letters to spell the word',
    orderHelp: 'Tap the words to build the sentence', verbHelp: 'Pick the past form, then the past participle', posHelp: 'Choose the word that fits the blank',
    vocabHelp: 'Which word has this meaning?', part5Help: 'Choose the correct answer',
    check: 'Check', next: 'Next', ok: 'Correct!', bad: 'Not quite', timeup: 'Time\'s up!', answer: 'Answer',
    win: 'Victory!', lose: 'Defeated...', retry: 'Try again', toMap: 'Back to map', levelup: 'Level up!', review: 'Review',
    quitAsk: 'Leave this battle?', quitYes: 'Leave', quitNo: 'Keep fighting',
    empty: 'No words yet — play stages to collect them', seen: 'seen', miss: 'missed',
    heal: 'Heal', cut: '50 / 50', bossLock: 'Clear every stage to open the boss gate',
    clear: 'Clear', undo: 'Undo', listen: 'Listen', step: 'Stage', words: 'words',
    nextZone: 'A new zone is open!', bossIntro: 'Boss battle', defeat: 'Defeat',
    p5: 'Part 5 mix', pron: 'Pronouns', passive: 'Passive', gerund: '-ing / to V', compare: 'Comparison', ifc: 'If clauses', rel: 'Relative', part: 'Participles', grammar: 'Grammar battle', grammarHelp: 'Choose the correct answer', whyRight: 'Why this is right', whyOpts: 'Why each option is right or wrong', youPicked: 'your pick', explainOk: 'Explain correct answers too', explainOkSub: 'Show the reason for every option after multiple-choice questions', dojo: 'Dojo', dojoTitle: 'Training dojo', dojoIntro: 'Learn test techniques and grammar one scroll at a time. Pass the trial to learn the technique: each one gives ATK +2 in boss fights.', pagesN: 'lessons', qN: 'questions', trial: 'Trial', dojoLock: 'Pass the previous scroll to open', skillGot: 'Learned', lessonN: 'Lesson', prev: 'Back', back: 'Back', startTrial: 'Start the trial', seeResult: 'See result', trialPass: 'Trial passed!', trialFail: 'Not passed yet', trialNeed: 'You need at least 3 of 4 correct. Review the lesson and try again.', newSkill: 'New technique learned', bossUse: 'Active now in boss fights', dojoBack: 'Back to dojo', reread: 'Read the lesson again', nextScroll: 'Next scroll', avatar: 'Avatar', chars: 'Characters', status: 'Status', outfit: 'Outfit', dex: 'Character book', forms: 'Forms by level', skillL: 'Special skill', gear: 'Gear', persona: 'Personality', element: 'Element · symbol', anims: 'Poses', an_idle: 'Idle', an_attack: 'Attack', an_hit: 'Hit', an_victory: 'Victory', an_defeat: 'Defeat', mapTab: 'Map', mapTitle: 'Adventure map', beyond: 'Lands beyond', yourLevel: 'Your level', items: 'items', rightN: 'correct', wrongN: 'wrong',
    hello: 'Hello,', helloName: 'Demon slayer!', bannerA: 'Train TOEIC', bannerB: '& slay demons', equip: 'Equip', equipped: 'Equipped', newAvatar: 'New avatar item!', allStars: '★3 on every stage in',
    hair: 'Hair', eyes: 'Eyes', scarf: 'Cape', acc: 'Accessory', weapon: 'Weapon',
    voiceSec: 'Word pronunciation', aiVoice: 'Claude AI voice', deviceVoice: 'Device voice (AI voice not available here)',
    voiceOff: 'Reading aloud is turned off in the artifact permissions', voicePick: 'AI voice', test: 'Test',
    autoRead: 'Read words automatically', autoReadSub: 'When you tap a word or see an answer', stopVoice: 'Stop voice',
  },
};
const t = k => TX[S.lang][k] ?? k;
const DIFF = {
  1: { time: 30, hearts: 5, hit: 0.7, hp: 0.8, mult: 1, rate: 0.85 },
  2: { time: 20, hearts: 4, hit: 1, hp: 1, mult: 1.5, rate: 1 },
  3: { time: 12, hearts: 3, hit: 1.5, hp: 1.3, mult: 2, rate: 1.1 },
};
const GLYPH = { match: '⇄', spell: 'Aa', order: '≡', verb: 'V³', pos: 'n·v', p5: 'P5', pron: 'I·me', passive: 'be+V³', gerund: '-ing', compare: 'A>B', ifc: 'if', rel: 'who', part: '-ed' };
// kinds answered by picking one of several options (these get the per-option explanation)
const MC = new Set(['pos', 'vocab', 'part5', 'p5', 'grammar', ...Object.keys(GRAMMAR)]);
// [q, opts, answer, th, en, tags] → shuffled object { q, opts, a, th, en, tags }
function mcItem(it) {
  const tags = (it[5] || '').split('|'), order = shuffle(it[1].map((_, i) => i));
  return { q: it[0], opts: order.map(i => it[1][i]), a: order.indexOf(it[2]), th: it[3], en: it[4], tags: order.map(i => tags[i] || '') };
}
// [label, rule] for one option tag in the current language
function tagText(tag) {
  if (!tag) return null;
  if (tag[0] === '=') { const [th, en] = tag.slice(1).split('~'); return ['', S.lang === 'th' && S.thai ? th : (en || th)]; }
  const d = TAG[tag]; if (!d) return null;
  return S.lang === 'th' && S.thai ? [d[0], d[1]] : [d[2], d[3]];
}

// ---------- Helpers ----------
const $ = s => document.querySelector(s);
const app = $('#app');
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const sample = (a, n) => shuffle(a).slice(0, n);
const need = lv => 40 + lv * 30;
// each mastered dojo scroll adds +2 ATK
const learned = () => DOJO.filter(d => S.dojo[d.id]).length;
const atk = () => 12 + S.lv * 3 + learned() * 2;
const dojoOpen = i => i === 0 || !!S.dojo[DOJO[i - 1].id];
const maxHp = () => 90 + S.lv * 15;
const heroDef = () => 4 + S.lv * 2;
const pool = (obj, zi) => { const d = S.diff; let p = obj[d].slice(); if (zi > 0 && d < 3) p = p.concat(obj[d + 1]); return p; };
const allVocab = Object.values(VOCAB).flat();
const vocabMap = Object.fromEntries(allVocab.map(w => [w[0], w]));
const sid = (zi, si) => `${ZONES[zi].id}-${si}`;
const bid = zi => `${ZONES[zi].id}-boss`;
const cleared = id => (S.clears[id] || 0) > 0;
const zoneOpen = zi => zi === 0 || cleared(bid(zi - 1));
const stageOpen = (zi, si) => zoneOpen(zi) && (si === 0 || cleared(sid(zi, si - 1)));
const bossOpen = zi => zoneOpen(zi) && ZONES[zi].stages.every((_, i) => cleared(sid(zi, i)));
const stars = n => [1, 2, 3].map(i => `<i class="${i <= n ? 'on' : ''}">★</i>`).join('');

// ---------- Sound ----------
let ac;
function tone(f, d = 0.12, type = 'sine', v = 0.12, delay = 0) {
  if (!S.sfx) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state === 'suspended') ac.resume();
    const o = ac.createOscillator(), g = ac.createGain(), t0 = ac.currentTime + delay;
    o.type = type; o.frequency.setValueAtTime(f, t0);
    g.gain.setValueAtTime(v, t0); g.gain.exponentialRampToValueAtTime(0.001, t0 + d);
    o.connect(g).connect(ac.destination); o.start(t0); o.stop(t0 + d);
  } catch (e) {}
}
const SFX = {
  ok: () => { tone(660, .1, 'triangle'); tone(990, .16, 'triangle', .12, .08); },
  bad: () => { tone(180, .25, 'sawtooth', .08); },
  hit: () => { tone(120, .12, 'square', .1); tone(80, .2, 'sawtooth', .08, .04); },
  crit: () => { [523, 659, 784, 1046].forEach((f, i) => tone(f, .12, 'square', .07, i * .05)); },
  up: () => { [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, .18, 'triangle', .1, i * .09)); },
  tap: () => tone(880, .05, 'sine', .05),
};
// Voice: Claude AI voice (tts capability) first, device voice as fallback
let TTS = null, ttsOff = false, bv = null;
function pickVoice() {
  try {
    const rank = v => (/natural|neural|online|premium|enhanced/i.test(v.name) ? 4 : 0) + (/google|samantha|aria|jenny|ava|daniel/i.test(v.name) ? 2 : 0) + (/en-US/i.test(v.lang) ? 1 : 0);
    bv = speechSynthesis.getVoices().filter(v => /^en/i.test(v.lang)).sort((x, y) => rank(y) - rank(x))[0] || null;
  } catch (e) {}
}
try { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; } catch (e) {}
function deviceSpeak(text) {
  try {
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'en-US'; u.rate = DIFF[S.diff].rate; if (bv) u.voice = bv;
    speechSynthesis.cancel(); speechSynthesis.speak(u);
  } catch (e) {}
}
function speak(text, manual = false, retry = 0) {
  if (!text || (!manual && !S.autoRead)) return;
  if (ttsOff) return; // the viewer turned reading aloud off: respect it
  if (TTS) {
    TTS.speak(text, { voice: S.voice, rate: Math.min(1.5, Math.max(0.7, DIFF[S.diff].rate)), language: 'en' }).catch(e => {
      const code = e && e.code;
      if (code === 'not_granted') { ttsOff = true; document.body.classList.add('nospeak'); }
      else if (code === 'busy' && retry < 2) setTimeout(() => speak(text, manual, retry + 1), 600);
      else if (code !== 'viewer_stopped' && code !== 'busy') deviceSpeak(text); // any other failure: device voice
    });
  } else deviceSpeak(text);
}
// Phones only allow sound after the first tap: unlock Web Audio and the device voice then
addEventListener('pointerdown', function unlock() {
  try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); } catch (e) {}
  try { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); } catch (e) {}
  removeEventListener('pointerdown', unlock, true);
}, true);
const stopBtn = document.getElementById('spkstop');
stopBtn.addEventListener('click', () => { if (TTS) TTS.stop().catch(() => {}); try { speechSynthesis.cancel(); } catch (e) {} });
(async () => {
  try {
    if (!window.claude || !claude.use) return;
    const tts = await claude.use('tts');
    if (!tts) return;
    TTS = tts;
    tts.onState(({ state, reason }) => {
      stopBtn.hidden = state === 'idle';
      stopBtn.textContent = '■ ' + t('stopVoice');
      if (reason === 'not_granted' || reason === 'unavailable') { ttsOff = reason === 'not_granted'; if (ttsOff) document.body.classList.add('nospeak'); }
    });
  } catch (e) {}
})();

// Avatar unlocks
const unlocked = it => !it.how || (it.how[0] === 'clear' ? cleared(it.how[1])
  : it.how[0] === 'stars' ? ZONES[it.how[1]].stages.every((_, i) => (S.clears[sid(it.how[1], i)] || 0) >= 3)
  : S.lv >= it.how[1]);
function howText(it) {
  const [k, v] = it.how;
  if (k === 'lv') return 'Lv ' + v;
  if (k === 'stars') return `${t('allStars')} ${ZONES[v].name[S.lang]}`;
  const zi = ZONES.findIndex(z => v.startsWith(z.id + '-')), z = ZONES[zi], si = v.split('-')[1];
  return si === 'boss' ? `${t('defeat')} ${z.boss.name}` : `${z.name[S.lang]} · ${t('step')} ${+si + 1}`;
}
const hero = (look = S.look) => ART.hero({ ...look, form: heroForm(S.lv).id });
const bossChar = zi => CHAR[ZONES[zi].boss.art];
// Animation states (idle · attack · hit · victory · defeat) on any character wrapper
function anim(el, state) {
  if (!el) return;
  ANIMS.forEach(a => el.classList.remove('anim-' + a));
  void el.offsetWidth;
  el.classList.add('anim-' + state);
}

// ---------- Screens ----------
let run = null, timerId = 0;
const petals = '';
const IC = {
  home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',
  map: '<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2z"/><path d="M9 4v14M15 6v14"/>',
  list: '<rect x="4" y="3" width="16" height="18" rx="3"/><path d="M8 8h8M8 12h8M8 16h5"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',
  sliders: '<path d="M4 6h9M19 6h1M4 12h3M13 12h7M4 18h11M20 18h0"/><circle cx="16" cy="6" r="2.5"/><circle cx="10" cy="12" r="2.5"/><circle cx="18" cy="18" r="2.5"/>',
  back: '<path d="M19 12H5M11 18l-6-6 6-6"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  sound: '<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11"/>',
  chev: '<path d="M9 6l6 6-6 6"/>',
  check: '<path d="M5 12.5 10 17 19 7"/>',
  undo: '<path d="M9 5h11v14H9l-6-7z"/><path d="M12.5 9.5l5 5M17.5 9.5l-5 5"/>',
  trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8 21h8M9 17h6"/>',
  sword: '<path d="M14.5 3H21v6.5L10 20.5 3.5 14z"/><path d="M6 17l-3 3M8 13l3 3"/>',
  scroll: '<path d="M6 5h11v12a3 3 0 0 0 3 3H9a3 3 0 0 1-3-3z"/><path d="M6 5a2 2 0 0 0-4 0v2h4M17 8h3v9a3 3 0 0 1-3 3"/><path d="M9.5 9.5h5M9.5 13h5"/>',
  star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
};
const ic = (n, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true">${IC[n]}</svg>`;

function tabbar(on) {
  const tabs = [['title', 'home', t('home')], ['map', 'map', t('mapTab')], ['dojo', 'scroll', t('dojo')], ['avatar', 'user', t('chars')], ['book', 'list', t('book')]];
  return `<nav class="tabbar">${tabs.map(([a, i, l]) => `<button class="${a === on ? 'on' : ''}" data-a="${a}" aria-current="${a === on ? 'page' : 'false'}">${ic(i)}<span>${l}</span></button>`).join('')}</nav>`;
}
function header(title, sub, back = 'map', right = '') {
  return `<nav class="top"><button class="ibtn" data-a="${back}" aria-label="${t('toMap')}">${ic('back')}</button><h2>${title}${sub ? `<small>${sub}</small>` : ''}</h2>${right || '<span class="ibtn ghost0"></span>'}</nav>`;
}

function playerCard() {
  const p = Math.min(100, S.exp / need(S.lv) * 100);
  const starsGot = Object.values(S.clears).reduce((a, b) => a + b, 0);
  return `<div class="pcard">
    <div class="prow">
      <button class="pava" data-a="avatar" aria-label="${t('avatar')}">${hero()}</button>
      <div class="pinfo"><small>${t('yourLevel')}</small><b>Lv ${S.lv}</b></div>
      <span class="pstars">${ic('star')} ${starsGot}</span>
    </div>
    <div class="pstats"><span>ATK <b>${atk()}</b></span><span>HP <b>${maxHp()}</b></span><span>EXP <b>${S.exp}/${need(S.lv)}</b></span></div>
    <div class="bar exp"><i style="width:${p}%"></i></div>
  </div>`;
}

function diffPicker() {
  return `<div class="diffs" role="radiogroup" aria-label="${t('diff')}">${[1, 2, 3].map(d =>
    `<button role="radio" aria-checked="${S.diff === d}" class="dbtn d${d} ${S.diff === d ? 'on' : ''}" data-a="diff" data-v="${d}">
      <span class="dic">${[1, 2, 3].map(i => `<i class="${i <= d ? 'f' : ''}"></i>`).join('')}</span><span class="dtx"><b>${t('d' + d)}</b><small>${t('d' + d + 's')}</small></span><span class="radio"></span></button>`).join('')}</div>`;
}

function title() {
  stopTimer(); run = null;
  const started = Object.keys(S.clears).length > 0 || S.exp > 0 || S.lv > 1;
  app.innerHTML = `<section class="scr title">
    <header class="brand"><span class="logo">${ic('sword')}<b>TOEIC</b> <i>Slayer</i></span><button class="ibtn" data-a="settings" aria-label="${t('settings')}">${ic('sliders')}</button></header>
    <div class="hello"><p>${t('hello')}</p><h1>${t('helloName')}</h1></div>
    <button class="banner" data-a="map">
      <span class="btext"><b>${t('bannerA')}</b><b class="lime">${t('bannerB')}</b><span class="go">${ic('chev')}</span></span>
      <span class="bart">${hero()}<span class="foe">${ART.goblin()}</span><span class="owlb">${ART.grimoire()}</span></span>
    </button>
    <div class="sec"><h3>${t('diff')}</h3></div>
    ${diffPicker()}
    <button class="cta go" data-a="map">${started ? t('cont') : t('start')}</button>
    ${tabbar('title')}
  </section>`;
}

function map() {
  stopTimer(); run = null;
  const zones = ZONES.map((z, zi) => {
    const open = zoneOpen(zi);
    const done = z.stages.filter((_, si) => cleared(sid(zi, si))).length;
    const nodes = z.stages.map((k, si) => {
      const id = sid(zi, si), on = stageOpen(zi, si), c = S.clears[id] || 0;
      const pos = ['l', 'c', 'r', 'c'][si % 4];
      return `<button class="node ${pos} ${on ? '' : 'lock'} ${c ? 'done' : ''}" ${on ? `data-a="stage" data-v="${zi}.${si}"` : 'disabled'}>
        <span class="orb">${on ? (c ? ic('check') : GLYPH[k]) : ic('lock')}</span><span class="nm">${si + 1}. ${t(k)}</span><span class="st">${stars(c)}</span></button>`;
    }).join('');
    const bo = bossOpen(zi), bc = S.clears[bid(zi)] || 0;
    return `<section class="zone z-${z.theme} ${open ? '' : 'closed'}">
      <header><div><small>${esc(z.topic)}</small><h2>${esc(z.name[S.lang])}</h2></div><span class="chip">${done}/${z.stages.length}</span></header>
      <div class="path">${nodes}
        <button class="bossnode ${bo ? '' : 'lock'} ${bc ? 'done' : ''}" ${bo ? `data-a="boss" data-v="${zi}"` : 'disabled'}>
          <span class="bart">${ART[z.boss.art]()}</span>
          <span class="binfo"><span class="badge">${ic('trophy')} ${t('boss')}</span><b>${esc(z.boss.name)}</b>
          <span class="st">${bo ? stars(bc) : `<em>${t('bossLock')}</em>`}</span></span>
          <span class="go ${bo ? '' : 'off'}">${bo ? ic('chev') : ic('lock')}</span>
        </button>
      </div></section>`;
  }).join('');
  const locked = LOCKED.map(z => `<li><span class="lk">${ART[z.art]()}</span><div><b>${esc(z[S.lang])}</b><small>${esc(z.topic)} · ${t('boss')} ${esc(z.boss)}</small></div><em>${t('soon')}</em></li>`).join('');
  app.innerHTML = `<section class="scr map">
    <nav class="top"><h2 class="left">${t('mapTitle')}</h2><span class="chip d${S.diff}">${t('d' + S.diff)}</span><button class="ibtn" data-a="settings" aria-label="${t('settings')}">${ic('sliders')}</button></nav>
    ${playerCard()}
    ${zones}
    <section class="zone future"><header><div><h2>${t('beyond')}</h2></div></header><ul class="locked">${locked}</ul></section>
    ${tabbar('map')}
  </section>`;
  const cur = app.querySelector('.node:not(.lock):not(.done), .bossnode:not(.lock):not(.done)');
  if (cur) { cur.classList.add('cur'); setTimeout(() => cur.scrollIntoView({ block: 'center', behavior: 'smooth' }), 60); }
}

function book() {
  stopTimer(); run = null;
  const list = Object.entries(S.words).filter(([w]) => vocabMap[w]).sort((a, b) => b[1][1] - a[1][1] || a[0].localeCompare(b[0]));
  const rows = list.map(([w, [seen, miss]]) => {
    const v = vocabMap[w];
    return `<li class="${miss ? 'weak' : ''}"><button class="say" data-a="say" data-v="${esc(w)}" aria-label="${t('listen')} ${esc(w)}">${ic('sound')}</button>
      <div><b>${esc(w)}</b> <i>${esc(v[1])}</i><small>${S.thai ? esc(v[2]) + ' · ' : ''}${esc(v[3])}</small></div>
      <span class="cnt">${t('seen')} ${seen}${miss ? `<em>${t('miss')} ${miss}</em>` : ''}</span></li>`;
  }).join('');
  app.innerHTML = `<section class="scr book">
    ${header(t('book'), `${list.length} ${t('words')}`)}
    ${list.length ? `<ul class="words">${rows}</ul>` : `<p class="empty">${t('empty')}</p>`}
    ${tabbar('book')}
  </section>`;
}

let avTab = 'hair', charSeg = 'status', dexSel = 'hero';
const L = o => o ? esc(o[S.lang]) : '';
function seen(c) {
  if (c.type !== 'boss') return true;
  const zi = ZONES.findIndex(z => z.boss.art === c.id);
  return zi >= 0 && zoneOpen(zi);
}
function statusView() {
  const f = heroForm(S.lv), me = CHAR.hero;
  const p = Math.min(100, S.exp / need(S.lv) * 100);
  const forms = HERO_FORMS.map(x => `<li class="${x.id === f.id ? 'on' : ''} ${S.lv < x.from ? 'lock' : ''}">
    <span class="fart">${ART.hero({ ...S.look, form: x.id })}</span><b>${esc(x[S.lang])}</b><small>Lv ${x.from}–${x.to}</small></li>`).join('');
  return `<div class="avstage hero-stage"><div class="dexart anim-idle">${hero()}</div><span class="formtag">${esc(f[S.lang])}</span></div>
    <div class="card profile">
      <header><div><small>${L(me.role)} · ${L(me.element)}</small><h2>${esc(me.name)} <span class="chip">Lv ${S.lv}</span></h2></div></header>
      <div class="bar exp"><i style="width:${p}%"></i></div><p class="mini">EXP ${S.exp} / ${need(S.lv)}</p>
      <div class="stats">
        <span><small>HP</small><b>${maxHp()}</b></span><span><small>MP</small><b>100</b></span>
        <span><small>ATK</small><b>${atk()}</b></span><span><small>DEF</small><b>${heroDef()}</b></span>
      </div>
      <dl class="facts">
        <dt>${t('weapon')}</dt><dd>${esc(AVATAR_ITEMS.find(i => i.part === 'weapon' && i.id === S.look.weapon)[S.lang])}</dd>
        <dt>${t('skillL')}</dt><dd>${L(me.skill)}</dd>
        <dt>${t('gear')}</dt><dd>${L(f.gear)}</dd>
        <dt>${t('dojo')}</dt><dd>${learned()} / ${DOJO.length} · ATK +${learned() * 2}</dd>
        <dt>${t('persona')}</dt><dd>${L(me.personality)}</dd>
      </dl>
    </div>
    <div class="sec"><h3>${t('forms')}</h3></div>
    <ul class="forms">${forms}</ul>`;
}
function outfitView() {
  const items = AVATAR_ITEMS.filter(it => it.part === avTab).map(it => {
    const ok = unlocked(it), on = S.look[it.part] === it.id;
    return `<button class="avitem ${on ? 'on' : ''} ${ok ? '' : 'lock'}" ${ok ? `data-a="equip" data-v="${it.part}.${it.id}"` : 'disabled'}>
      ${on ? `<span class="badge">${t('equipped')}</span>` : ''}
      <span class="avprev">${hero({ ...S.look, [it.part]: it.id })}</span>
      <b>${esc(it[S.lang])}</b><small>${ok ? (on ? '' : t('equip')) : ic('lock') + ' ' + esc(howText(it))}</small></button>`;
  }).join('');
  return `<div class="avstage"><div class="dexart anim-idle">${hero()}</div></div>
    <div class="tabs" role="tablist">${AVATAR_TABS.map(k => `<button role="tab" aria-selected="${k === avTab}" class="${k === avTab ? 'on' : ''}" data-a="avtab" data-v="${k}">${t(k)}</button>`).join('')}</div>
    <div class="avgrid">${items}</div>`;
}
function dexView() {
  const c = CHAR[dexSel] && seen(CHAR[dexSel]) ? CHAR[dexSel] : CHAR.hero;
  const art = c.id === 'hero' ? hero() : ART[c.art]();
  const st = c.type === 'boss' ? { lv: c.lv, hp: c.hp, mp: c.mp, atk: c.atk, def: c.def } : c.id === 'hero' ? { lv: S.lv, hp: maxHp(), mp: 100, atk: atk(), def: heroDef() } : null;
  const grid = CHARACTERS.map(x => {
    const ok = seen(x);
    return `<button class="dexi ${x.id === c.id ? 'on' : ''} ${ok ? '' : 'lock'}" ${ok ? `data-a="dex" data-v="${x.id}"` : 'disabled'} aria-label="${ok ? esc(x.name) : '???'}">
      <span>${x.id === 'hero' ? hero() : ART[x.art]()}</span><b>${ok ? esc(x.name) : '???'}</b></button>`;
  }).join('');
  return `<div class="card dexcard">
      <div class="dexstage" style="--cc:${c.color}"><div class="dexart anim-idle">${art}</div></div>
      <div class="poses" role="group" aria-label="${t('anims')}">${ANIMS.map(a => `<button class="${a === 'idle' ? 'on' : ''}" data-a="pose" data-v="${a}">${t('an_' + a)}</button>`).join('')}</div>
      <header><div><small>${L(c.role)}${c.part ? ' · ' + esc(c.part) : ''}</small><h2>${esc(c.name)}</h2><p class="mini">${L(c.title)}</p></div></header>
      ${st ? `<div class="stats five"><span><small>Lv</small><b>${st.lv}</b></span><span><small>HP</small><b>${st.hp}</b></span><span><small>MP</small><b>${st.mp}</b></span><span><small>ATK</small><b>${st.atk}</b></span><span><small>DEF</small><b>${st.def}</b></span></div>` : ''}
      <dl class="facts">
        <dt>${t('element')}</dt><dd><i class="sw" style="background:${c.color}"></i>${L(c.element)} · ${L(c.symbol)}</dd>
        <dt>${t('weapon')}</dt><dd>${L(c.weapon)}</dd>
        <dt>${t('skillL')}</dt><dd>${L(c.skill)}</dd>
        <dt>${t('persona')}</dt><dd>${L(c.personality)}</dd>
      </dl>
    </div>
    <div class="sec"><h3>${t('dex')}</h3><small>${CHARACTERS.filter(seen).length} / ${CHARACTERS.length}</small></div>
    <div class="dexgrid">${grid}</div>`;
}
function avatar() {
  stopTimer(); run = null;
  const got = AVATAR_ITEMS.filter(unlocked).length;
  const segs = [['status', t('status')], ['outfit', t('outfit')], ['dex', t('dex')]];
  const body = charSeg === 'outfit' ? outfitView() : charSeg === 'dex' ? dexView() : statusView();
  app.innerHTML = `<section class="scr avatar">
    ${header(t('chars'), charSeg === 'outfit' ? `${got} / ${AVATAR_ITEMS.length} ${t('items')}` : '')}
    <div class="seg" role="tablist">${segs.map(([k, l]) => `<button role="tab" aria-selected="${k === charSeg}" class="${k === charSeg ? 'on' : ''}" data-a="seg" data-v="${k}">${l}</button>`).join('')}</div>
    ${body}
    ${tabbar('avatar')}
  </section>`;
}

// ---------- Dojo: lessons on test techniques and grammar ----------
const hl = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b class="hl">$1</b>');
const plain = s => s.replace(/\*\*/g, '').replace(/[✓✗]/g, '').split('→')[0].trim();
let les = null; // { i, page, trial: { items, k, right } }
function dojo() {
  stopTimer(); run = null; les = null;
  const n = learned();
  const list = DOJO.map((d, i) => {
    const open = dojoOpen(i), st = S.dojo[d.id] || 0;
    return `<button class="scrollc ${open ? '' : 'lock'} ${st ? 'done' : ''}" ${open ? `data-a="scroll" data-v="${i}"` : 'disabled'}>
      <span class="sico">${open ? (st ? ic('check') : ic('scroll')) : ic('lock')}</span>
      <span class="sinfo"><small>${esc(d.tag)}</small><b>${esc(d.name[S.lang])}</b><em>${st ? `${t('skillGot')} · ${esc(d.skill[S.lang])}` : open ? `${d.pages.length} ${t('pagesN')} · ${t('trial')} ${d.trial.length} ${t('qN')}` : t('dojoLock')}</em></span>
      <span class="st">${stars(st)}</span></button>`;
  }).join('');
  app.innerHTML = `<section class="scr dojo">
    <nav class="top"><h2 class="left">${t('dojoTitle')}</h2><span class="chip">${n}/${DOJO.length}</span><button class="ibtn" data-a="settings" aria-label="${t('settings')}">${ic('sliders')}</button></nav>
    <div class="sensei"><span class="owlw big">${ART.grimoire()}</span><div class="bubble"><small>Grimoire Spirit</small><p>${t('dojoIntro')}</p><b class="atkb">${ic('sword')} ATK +${n * 2}</b></div></div>
    <div class="scrolls">${list}</div>
    ${tabbar('dojo')}
  </section>`;
  const cur = app.querySelector('.scrollc:not(.lock):not(.done)');
  if (cur) cur.classList.add('cur');
}
function lessonPage() {
  const d = DOJO[les.i], pg = d.pages[les.page], last = les.page === d.pages.length - 1;
  const dots = d.pages.map((_, i) => `<i class="${i <= les.page ? 'on' : ''}"></i>`).join('') + '<i class="trialdot"></i>';
  app.innerHTML = `<section class="scr lesson">
    ${header(esc(d.name[S.lang]), esc(d.tag), 'dojo')}
    <div class="dots">${dots}</div>
    <div class="card lcard" key="${les.page}">
      <div class="fbhead"><span class="owlw">${ART.grimoire()}</span><div><small>${t('lessonN')} ${les.page + 1} / ${d.pages.length}</small><h3>${esc(pg.h[S.thai ? 'th' : 'en'])}</h3></div></div>
      <p class="lp">${esc(pg.p[S.thai ? 'th' : 'en'])}</p>
      ${pg.ex.length ? `<ul class="lex">${pg.ex.map(x => `<li><button class="say sm" data-a="say" data-v="${esc(plain(x))}" aria-label="${t('listen')}">${ic('sound')}</button><span>${hl(x)}</span></li>`).join('')}</ul>` : ''}
    </div>
    <div class="row2">
      <button class="ghost" data-a="${les.page ? 'lpage' : 'dojo'}" data-v="${les.page - 1}">${les.page ? t('prev') : t('back')}</button>
      <button class="cta go" data-a="${last ? 'trial' : 'lpage'}" data-v="${les.page + 1}">${last ? t('startTrial') : t('next')}</button>
    </div>
  </section>`;
}
function trialQ() {
  const d = DOJO[les.i], tr = les.trial, it = tr.items[tr.k];
  const order = shuffle(it[1].map((o, i) => i));
  tr.ans = order.indexOf(it[2]);
  app.innerHTML = `<section class="scr lesson trialscr">
    ${header(`${t('trial')} · ${esc(d.name[S.lang])}`, `${tr.k + 1} / ${tr.items.length}`, 'dojo')}
    <div class="dots">${tr.items.map((_, i) => `<i class="${i < tr.k ? (tr.log[i] ? 'ok' : 'bad') : i === tr.k ? 'on' : ''}"></i>`).join('')}</div>
    <div class="card qcard"><div class="qtext">${esc(it[0]).replace('___', '<u>&nbsp;?&nbsp;</u>')}</div>
      ${d.listen ? `<button class="ghost sm" data-a="say" data-v="${esc(it[0].replace(/[“”"]/g, ''))}">${ic('sound')} ${t('listen')}</button>` : ''}</div>
    <div class="opts" id="topts">${order.map((oi, i) => `<button class="opt" data-a="tans" data-v="${i}"><b>${'ABCD'[i]}</b>${esc(it[1][oi])}</button>`).join('')}</div>
    <div id="texp"></div>
  </section>`;
  if (d.listen) speak(it[0].replace(/[“”"]/g, ''));
}
function trialEnd() {
  const d = DOJO[les.i], tr = les.trial, right = tr.log.filter(Boolean).length;
  const pass = right >= 3, st = right === 4 ? 3 : right === 3 ? 2 : 0;
  const first = pass && !S.dojo[d.id];
  let gained = 0, up = false;
  if (pass) {
    S.dojo[d.id] = Math.max(S.dojo[d.id] || 0, st);
    gained = first ? 40 : 10;
    const lv0 = S.lv; S.exp += gained;
    while (S.exp >= need(S.lv)) { S.exp -= need(S.lv); S.lv++; }
    up = S.lv > lv0;
  }
  save();
  const nextI = les.i + 1 < DOJO.length && dojoOpen(les.i + 1) ? les.i + 1 : -1;
  app.innerHTML = `<section class="scr result lesson ${pass ? 'win' : 'lose'}">
    <div class="res card">
      <div class="${pass ? 'reshero anim-victory' : 'sad'}">${ART.grimoire()}</div>
      <h1>${pass ? t('trialPass') : t('trialFail')}</h1>
      ${pass ? `<div class="bigstars">${stars(st)}</div>` : ''}
      <p class="tally"><span class="okc"><b>${right}</b>${t('rightN')}</span><span class="badc"><b>${tr.items.length - right}</b>${t('wrongN')}</span></p>
      ${pass ? `<div class="gain"><span>+${gained} EXP</span>${up ? `<b class="lvup">${t('levelup')} Lv ${S.lv}</b>` : ''}</div>` : `<p class="unlock">${t('trialNeed')}</p>`}
      ${first ? `<div class="reward"><span class="sico">${ic('scroll')}</span><div><p class="lbl">${t('newSkill')}</p><b>${esc(d.skill[S.lang])}</b><small>ATK +2 · ${t('bossUse')}</small></div></div>` : ''}
      <div class="row2">
        <button class="ghost" data-a="${pass ? 'dojo' : 'scroll'}" data-v="${les.i}">${pass ? t('dojoBack') : t('reread')}</button>
        ${pass && nextI > 0 ? `<button class="cta go" data-a="scroll" data-v="${nextI}">${t('nextScroll')}</button>` : `<button class="cta go" data-a="${pass ? 'map' : 'trial'}">${pass ? t('toMap') : t('retry')}</button>`}
      </div>
    </div></section>`;
  if (pass) { SFX.up(); if (first) cutin(`${esc(d.skill[S.lang])}!<small>${t('newSkill')}</small>`, 'crit', 1200); }
}

function settings() {
  const tog = (a, v, lbl, sub) => `<div class="set"><div><b>${lbl}</b>${sub ? `<small>${sub}</small>` : ''}</div>
    <button class="tog ${v ? 'on' : ''}" role="switch" aria-checked="${!!v}" data-a="${a}"><i></i><span>${v ? t('on') : t('off')}</span></button></div>`;
  modal(`<h2>${t('settings')}</h2>
    <div class="set"><div><b>${t('lang')}</b></div><div class="seg"><button class="${S.lang === 'th' ? 'on' : ''}" data-a="lang" data-v="th">ไทย</button><button class="${S.lang === 'en' ? 'on' : ''}" data-a="lang" data-v="en">EN</button></div></div>
    ${tog('thai', S.thai, t('thai'), t('thaiSub'))}
    ${tog('sfx', S.sfx, t('sound'))}
    <h3 class="sub">${t('voiceSec')}</h3>
    <div class="set"><div><b>${ttsOff ? t('voiceOff') : TTS ? t('aiVoice') : t('deviceVoice')}</b></div>${ttsOff ? '' : `<button class="ghost sm" data-a="testVoice">${ic('sound')} ${t('test')}</button>`}</div>
    ${TTS && !ttsOff ? `<div class="set col"><b>${t('voicePick')}</b><div class="seg voices">${['buttery', 'airy', 'glassy', 'rounded'].map(v => `<button class="${S.voice === v ? 'on' : ''}" data-a="voice" data-v="${v}">${v[0].toUpperCase() + v.slice(1)}</button>`).join('')}</div></div>` : ''}
    ${tog('autoRead', S.autoRead, t('autoRead'), t('autoReadSub'))}
    ${tog('explainOk', S.explainOk, t('explainOk'), t('explainOkSub'))}
    <div class="set col"><b>${t('diff')}</b>${diffPicker()}</div>
    <button class="danger" data-a="reset">${t('reset')}</button>
    <button class="cta" data-a="closeModal">${t('close')}</button>`);
}

function modal(html) {
  closeModal();
  const m = document.createElement('div');
  m.className = 'modal'; m.innerHTML = `<div class="sheet card" role="dialog" aria-modal="true">${html}</div>`;
  m.addEventListener('click', e => { if (e.target === m) closeModal(); });
  app.appendChild(m);
}
function closeModal() { app.querySelectorAll('.modal').forEach(m => m.remove()); }
function refresh() {
  const scr = app.querySelector('.scr');
  if (!scr) return;
  if (scr.classList.contains('title')) title();
  else if (scr.classList.contains('map')) map();
  else if (scr.classList.contains('book')) book();
  else if (scr.classList.contains('avatar')) avatar();
  else if (scr.classList.contains('dojo')) dojo();
  else if (scr.classList.contains('lesson') && les) lessonPage();
}

// ---------- Battle engine ----------
function startStage(zi, si) {
  const z = ZONES[zi], kind = z.stages[si], d = DIFF[S.diff];
  const rounds = kind === 'match' ? 2 : 5 + Math.floor(si / 2);
  const extra = d.hearts + 1;
  let items;
  if (kind === 'match') items = Array.from({ length: rounds + extra }, () => sample(pool(VOCAB, zi), S.diff + 3));
  else if (kind === 'spell') items = sample(pool(VOCAB, zi).filter(w => w[0].length <= 12), rounds + extra);
  else if (kind === 'order') items = sample(pool(ORDER, zi), rounds + extra);
  else if (kind === 'verb') items = sample(pool(VERBS, zi), rounds + extra);
  else if (kind === 'p5') items = sample(pool(PART5, zi), rounds + extra);
  else if (GRAMMAR[kind]) items = sample(GRAMMAR[kind], rounds + extra);
  else items = sample(pool(POS, zi), rounds + extra);
  run = { boss: false, zi, si, id: sid(zi, si), kind, items, i: 0, emax: rounds, ehp: rounds, hearts: d.hearts, hmax: d.hearts, right: 0, wrong: 0, missed: [], combo: 0 };
  arena(z.imp.name, ART.imp(z.imp.color));
  round();
}

function startBoss(zi) {
  const z = ZONES[zi], d = DIFF[S.diff];
  const hp = Math.round(bossChar(zi).hp * d.hp);
  run = { boss: true, zi, id: bid(zi), kind: z.boss.kind, items: bossItems(zi), i: 0, emax: hp, ehp: hp, php: maxHp(), pmax: maxHp(), mp: 0, right: 0, wrong: 0, missed: [], combo: 0 };
  arena(z.boss.name, ART[z.boss.art]());
  cutin(`<small>${t('bossIntro')}</small><b>${esc(z.boss.name)}</b>`, 'intro', 1300);
  setTimeout(round, 1350);
}

function bossItems(zi) {
  const kind = ZONES[zi].boss.kind;
  if (kind === 'part5') return shuffle(pool(PART5, zi).concat(sample(pool(POS, zi), 6))).map(mcItem);
  if (kind === 'grammar') return shuffle(Object.values(GRAMMAR).flat().concat(sample(PART5[3], 6))).map(mcItem);
  // vocab boss: weak words first
  const p = pool(VOCAB, zi);
  const weak = shuffle(p.filter(w => (S.words[w[0]] || [0, 0])[1] > 0));
  const rest = shuffle(p.filter(w => !weak.includes(w)));
  return weak.concat(rest).map(w => {
    const others = sample(p.filter(x => x !== w && x[1] === w[1]), 3);
    while (others.length < 3) others.push(sample(p.filter(x => x !== w && !others.includes(x)), 1)[0]);
    const opts = shuffle([w, ...others]);
    return {
      q: `“${w[3]}”` + (S.thai ? `<span class="th">${esc(w[2])}</span>` : ''), html: true,
      opts: opts.map(o => o[0]), a: opts.indexOf(w), word: w[0],
      th: `${w[0]} (${w[1]}) = ${w[2]}`, en: `${w[0]} (${w[1]}): ${w[3]}`,
    };
  });
}

function arena(name, art) {
  const z = ZONES[run.zi];
  const title = run.boss ? `${t('boss')} · ${esc(name)}` : `${t('step')} ${run.si + 1} · ${t(run.kind)}`;
  app.innerHTML = `<section class="scr play z-${z.theme} ${run.boss ? 'isboss' : ''}">${petals}
    <nav class="top"><button class="ibtn" data-a="quit" aria-label="${t('quitYes')}">${ic('close')}</button><h2>${title}</h2><span class="chip d${S.diff}">${t('d' + S.diff)}</span></nav>
    <div class="arena">
      <div class="side me"><div class="sprw">${hero()}</div><div id="pstat"></div></div>
      <div class="vs"><span id="combo"></span></div>
      <div class="side foe"><div class="sprw" id="foe">${art}</div><div class="ename">${esc(name)}</div><div class="bar hp foe"><i id="ehp"></i></div></div>
      <div id="fx"></div>
    </div>
    <div class="timer"><i id="tbar"></i></div>
    ${run.boss ? `<div class="skills"><button class="skill" data-a="skill" data-v="cut" id="sk-cut">${t('cut')} <small>30 MP</small></button><div class="bar mp"><i id="mpb"></i></div><button class="skill" data-a="skill" data-v="heal" id="sk-heal">${t('heal')} <small>40 MP</small></button></div>` : ''}
    <div id="q" class="q"></div>
  </section>`;
  hud();
}

function hud() {
  $('#ehp').style.width = (run.ehp / run.emax * 100) + '%';
  if (run.boss) {
    $('#pstat').innerHTML = `<div class="bar hp me"><i style="width:${run.php / run.pmax * 100}%"></i></div><small>HP ${run.php}/${run.pmax}</small>`;
    $('#mpb').style.width = run.mp + '%';
    $('#sk-cut').disabled = run.mp < 30 || run.cut;
    $('#sk-heal').disabled = run.mp < 40 || run.php >= run.pmax;
  } else {
    $('#pstat').innerHTML = `<div class="hearts">${Array.from({ length: run.hmax }, (_, i) => `<i class="${i < run.hearts ? 'on' : ''}">♥</i>`).join('')}</div>`;
  }
  $('#combo').innerHTML = run.combo >= 2 ? `<b>${run.combo}</b>COMBO` : 'VS';
}

function round() {
  if (!run) return;
  run.lock = false; run.cut = false;
  if (run.i >= run.items.length) { run.items = run.boss ? bossItems(run.zi) : shuffle(run.items); run.i = 0; }
  const item = run.items[run.i++];
  run.cur = item;
  const q = $('#q'); q.onclick = null;
  const k = run.kind, base = DIFF[S.diff].time;
  const f = { match: 2.5, spell: 1.6, order: 1.8, verb: 1.5, pos: 1, vocab: 1, part5: 1.25, grammar: 1.25, p5: 1.25 }[k] || 1.15;
  if (MC.has(k) && Array.isArray(item)) { run.cur = mcItem(item); R.mc(run.cur, q); }
  else R[MC.has(k) ? 'mc' : k](item, q);
  q.classList.remove('in'); void q.offsetWidth; q.classList.add('in');
  if (run.boss) { $('#sk-cut').disabled = run.mp < 30; }
  startTimer(base * f);
}

function startTimer(sec) {
  stopTimer();
  run.tmax = sec * 1000; run.t0 = performance.now(); run.left = run.tmax;
  startTimerResume();
}
function stopTimer() { cancelAnimationFrame(timerId); }

function track(word, ok) {
  if (!vocabMap[word]) return;
  const r = S.words[word] || [0, 0];
  r[0]++; if (!ok) r[1]++;
  S.words[word] = r;
}

function popup(txt, cls, target) {
  const fx = $('#fx'); if (!fx) return;
  const p = document.createElement('span');
  p.className = 'pop ' + cls; p.textContent = txt;
  p.style.left = target === 'me' ? '22%' : '74%';
  fx.appendChild(p); setTimeout(() => p.remove(), 900);
}
function slash() {
  const fx = $('#fx'); if (!fx) return;
  const s = document.createElement('i'); s.className = 'slash';
  fx.appendChild(s); setTimeout(() => s.remove(), 420);
  const me = app.querySelector('.me .sprw'), foe = $('#foe');
  anim(me, 'attack'); anim(foe, 'hit');
  setTimeout(() => { if (run && !run.over) { anim(me, 'idle'); anim(foe, 'idle'); } }, 450);
}
function hurt() {
  const scr = app.querySelector('.play'); const foe = $('#foe');
  const me = app.querySelector('.me .sprw');
  scr.classList.remove('shake'); void scr.offsetWidth; scr.classList.add('shake');
  anim(foe, 'attack'); anim(me, 'hit');
  setTimeout(() => { if (run && !run.over) { anim(me, 'idle'); anim(foe, 'idle'); } }, 450);
}
function cutin(html, cls, ms = 800) {
  const c = document.createElement('div');
  c.className = 'cutin ' + cls; c.innerHTML = `<div>${html}</div>`;
  app.appendChild(c); setTimeout(() => c.remove(), ms);
}

// Damage the player without ending the round (wrong pair in match)
function penalty() {
  SFX.bad(); hurt();
  run.wrong++; run.combo = 0;
  if (run.boss) { damagePlayer(); } else { run.hearts--; popup('-♥', 'dmg', 'me'); }
  hud();
  if (dead()) { run.lock = true; stopTimer(); setTimeout(() => finale(false), 450); }
}
function damagePlayer() {
  const dmg = Math.max(5, Math.round(bossChar(run.zi).atk * DIFF[S.diff].hit) - Math.floor(heroDef() / 4));
  run.php = Math.max(0, run.php - dmg);
  popup('-' + dmg, 'dmg', 'me');
}
const dead = () => run.boss ? run.php <= 0 : run.hearts <= 0;
function finale(win) {
  if (!run || run.over) return;
  run.over = run.lock = true; stopTimer();
  const me = app.querySelector('.me .sprw'), foe = $('#foe');
  anim(me, win ? 'victory' : 'defeat'); anim(foe, win ? 'defeat' : 'victory');
  setTimeout(() => end(win), 950);
}

function finish(ok, fb = {}) {
  if (!run || run.lock) return;
  run.lock = true; stopTimer();
  const fast = (run.left || 0) / run.tmax > 0.6;
  const c = run.cur;
  if (ok) {
    run.right++; run.combo++;
    SFX.ok(); slash();
    if (run.boss) {
      const crit = fast;
      const dmg = Math.max(5, Math.round(atk() * 2 * (1 + Math.min(run.combo - 1, 5) * 0.1) * (crit ? 1.5 : 1)) - bossChar(run.zi).def);
      run.ehp = Math.max(0, run.ehp - dmg);
      run.mp = Math.min(100, run.mp + 15);
      popup('-' + dmg, crit ? 'crit' : 'hit', 'foe');
      if (crit) { SFX.crit(); cutin('CRITICAL!!', 'crit', 650); } else SFX.hit();
    } else {
      run.ehp--; SFX.hit(); popup(fast ? 'GREAT!' : 'HIT!', fast ? 'crit' : 'hit', 'foe');
    }
  } else {
    run.wrong++; run.combo = 0;
    SFX.bad(); hurt();
    if (run.boss) damagePlayer(); else { run.hearts--; popup('-♥', 'dmg', 'me'); }
    run.missed.push(fb.review || reviewOf(c));
  }
  hud();
  if (ok && MC.has(run.kind) && S.explainOk && run.ehp > 0) setTimeout(() => { if (run) showFeedback({ ...fb, ok: true }, c); }, 650);
  else if (ok) setTimeout(next, 750);
  else showFeedback(fb, c);
}

function reviewOf(c) {
  const k = run.kind;
  if (k === 'spell') return c[0];
  if (k === 'order') return c[0];
  if (k === 'verb') return `${c[0]} – ${c[1]} – ${c[2]}`;
  if (k === 'match') return '';
  return c.word || c.opts[c.a];
}

function showFeedback(fb, c) {
  const k = run.kind, mc = MC.has(k);
  let ans = fb.answer, ex = '';
  if (k === 'spell') { ans = c[0]; ex = S.thai ? `${c[2]} · ${c[3]}` : c[3]; }
  else if (k === 'order') { ans = c[0]; ex = S.thai ? c[1] : ''; }
  else if (k === 'verb') { ans = `${c[0]} – ${c[1]} – ${c[2]}`; ex = S.thai ? c[3] : ''; }
  else if (mc) { ans = c.q.includes('___') && !c.html ? c.q.replace('___', `[${c.opts[c.a]}]`) : c.opts[c.a]; ex = S.thai ? c.th : c.en; }
  const sayTxt = k === 'spell' || k === 'order' ? c[0] : k === 'verb' ? `${c[0]}, ${c[1]}, ${c[2]}` : mc ? (c.word || c.opts[c.a]) : '';
  // per-option reasons: vocabulary options show their meaning, grammar options show their form and rule
  let why = '';
  if (mc) {
    const rows = c.opts.map((o, i) => {
      const right = i === c.a, picked = i === fb.pick;
      let lbl = '', rule = '';
      if (c.word) { const v = vocabMap[o]; if (v) { lbl = v[1]; rule = S.thai ? v[2] : v[3]; } }
      else { const tt = tagText(c.tags && c.tags[i]); if (tt) [lbl, rule] = tt; if (lbl.toLowerCase() === o.toLowerCase()) lbl = ''; }
      return `<li class="${right ? 'ok' : 'no'} ${picked ? 'picked' : ''}"><i>${right ? ic('check') : ic('close')}</i>
        <div><b>${esc(o)}</b>${lbl ? ` <em>${esc(lbl)}</em>` : ''}${picked && !right ? ` <span class="you">${t('youPicked')}</span>` : ''}${rule ? `<small>${esc(rule)}</small>` : ''}</div></li>`;
    }).join('');
    why = `<p class="lbl">${t('whyOpts')}</p><ul class="why">${rows}</ul>`;
  }
  const sheet = document.createElement('div');
  sheet.className = 'fb' + (fb.ok ? ' good' : '');
  sheet.innerHTML = `<div class="card"><div class="fbhead"><span class="owlw">${ART.grimoire()}</span><div><small>Grimoire Spirit</small><h3>${fb.ok ? t('ok') : fb.timeout ? t('timeup') : t('bad')}</h3></div></div>
    ${ans ? `<p class="lbl">${t('answer')}</p><div class="ansrow"><p class="ans">${esc(ans)}</p>${sayTxt ? `<button class="say" data-a="say" data-v="${esc(sayTxt)}" aria-label="${t('listen')}">${ic('sound')}</button>` : ''}</div>` : ''}
    ${ex ? `${mc ? `<p class="lbl">${t('whyRight')}</p>` : ''}<p class="ex">${esc(ex)}</p>` : ''}
    ${why}
    <button class="cta go" data-a="next">${t('next')}</button></div>`;
  app.appendChild(sheet);
  if (!fb.ok && (k === 'spell' || k === 'verb' || k === 'vocab')) speak(sayTxt);
}

function next() {
  app.querySelectorAll('.fb').forEach(f => f.remove());
  if (!run) return;
  if (run.ehp <= 0) return finale(true);
  if (dead()) return finale(false);
  round();
}

function end(win) {
  stopTimer();
  const had = new Set(AVATAR_ITEMS.filter(unlocked));
  const r = run; run = null;
  const d = DIFF[S.diff];
  let st = 0;
  if (win) {
    st = r.boss ? (r.php / r.pmax > 0.6 ? 3 : r.php / r.pmax > 0.3 ? 2 : 1) : (r.wrong === 0 ? 3 : r.wrong <= 2 ? 2 : 1);
    S.clears[r.id] = Math.max(S.clears[r.id] || 0, st);
  }
  const gained = Math.round((r.right * 5 + (win ? (r.boss ? 100 : 20) : 0)) * d.mult);
  const lv0 = S.lv;
  S.exp += gained;
  while (S.exp >= need(S.lv)) { S.exp -= need(S.lv); S.lv++; }
  // re-check after clears/level are applied
  const fresh = AVATAR_ITEMS.filter(it => !had.has(it) && unlocked(it));
  save();
  const up = S.lv > lv0;
  const missed = [...new Set(r.missed.filter(Boolean))];
  const z = ZONES[r.zi];
  const nextZone = win && r.boss && ZONES[r.zi + 1];
  app.innerHTML = `<section class="scr result z-${z.theme} ${win ? 'win' : 'lose'}">${petals}
    <div class="res card">
      ${win ? `<div class="reshero anim-victory">${hero()}</div>` : `<div class="sad anim-defeat">${r.boss ? ART[z.boss.art]() : ART.imp(z.imp.color)}</div>`}
      <h1>${win ? t('win') : t('lose')}</h1>
      ${win ? `<div class="bigstars">${stars(st)}</div>` : ''}
      <div class="gain"><span>+${gained} EXP</span>${up ? `<b class="lvup">${t('levelup')} Lv ${S.lv}</b>` : ''}</div>
      <div class="bar exp"><i style="width:${S.exp / need(S.lv) * 100}%"></i></div>
      <p class="tally"><span class="okc"><b>${r.right}</b>${t('rightN')}</span><span class="badc"><b>${r.wrong}</b>${t('wrongN')}</span></p>
      ${nextZone ? `<p class="unlock">${t('nextZone')} — ${esc(ZONES[r.zi + 1].name[S.lang])}</p>` : ''}
      ${fresh.map(it => `<div class="reward"><span class="avprev">${hero({ ...S.look, [it.part]: it.id })}</span>
        <div><p class="lbl">${t('newAvatar')}</p><b>${esc(it[S.lang])}</b><small>${t(it.part)}</small></div>
        <button class="ghost sm" data-a="equip" data-v="${it.part}.${it.id}" data-stay="1">${t('equip')}</button></div>`).join('')}
      ${missed.length ? `<div class="rev"><p class="lbl">${t('review')}</p><ul>${missed.map(m => `<li><button class="say sm" data-a="say" data-v="${esc(m.split(' = ')[0])}" aria-label="${t('listen')}">${ic('sound')}</button>${esc(m)}</li>`).join('')}</ul></div>` : ''}
      <div class="row2">
        <button class="ghost" data-a="${r.boss ? 'boss' : 'stage'}" data-v="${r.boss ? r.zi : r.zi + '.' + r.si}">${t('retry')}</button>
        <button class="cta go" data-a="map">${t('toMap')}</button>
      </div>
    </div></section>`;
  if (fresh.length) setTimeout(() => cutin(`NEW AVATAR!<small>${esc(fresh.map(i => i[S.lang]).join(' · '))}</small>`, 'crit', 1300), up ? 1150 : 300);
  if (up) { SFX.up(); cutin(`LEVEL UP!<small>Lv ${S.lv}</small>`, 'crit', 1100); }
  else if (win) SFX.up();
}

// ---------- Round renderers ----------
const R = {
  match(item, q) {
    const left = shuffle(item.map((w, i) => ({ i, t: w[0] })));
    const right = shuffle(item.map((w, i) => ({ i, t: S.thai ? w[2] : w[3] })));
    q.innerHTML = `<p class="help">${t('matchHelp')}</p>
      <div class="mgrid"><div class="col">${left.map(x => `<button class="tile en" data-s="L" data-i="${x.i}">${esc(x.t)}</button>`).join('')}</div>
      <div class="col">${right.map(x => `<button class="tile ${S.thai ? 'th' : 'def'}" data-s="R" data-i="${x.i}">${esc(x.t)}</button>`).join('')}</div></div>`;
    let sel = null, todo = item.length;
    q.onclick = e => {
      const b = e.target.closest('.tile');
      if (!b || b.disabled || run.lock) return;
      if (b.dataset.s === 'L') speak(b.textContent);
      if (!sel || sel.dataset.s === b.dataset.s) { if (sel) sel.classList.remove('sel'); sel = b === sel ? null : b; if (sel) { sel.classList.add('sel'); SFX.tap(); } return; }
      const a = sel, w = item[+(a.dataset.s === 'L' ? a : b).dataset.i][0];
      if (a.dataset.i === b.dataset.i) {
        [a, b].forEach(x => { x.classList.remove('sel'); x.classList.add('ok'); x.disabled = true; });
        track(w, true); SFX.tap(); sel = null;
        if (--todo === 0) finish(true);
      } else {
        [a, b].forEach(x => { x.classList.add('bad'); setTimeout(() => x.classList.remove('bad', 'sel'), 450); });
        track(w, false); run.missed.push(`${w} = ${S.thai ? vocabMap[w][2] : vocabMap[w][3]}`); sel = null;
        penalty();
      }
    };
  },

  spell(w, q) {
    const word = w[0].toLowerCase();
    let letters = word.split('');
    if (S.diff === 3) letters = letters.concat(sample('abcdefghiklmnoprstu'.split(''), 3));
    const tiles = shuffle(letters.map((c, i) => ({ c, i })));
    const built = [];
    if (S.diff === 1) { const f = tiles.find(x => x.c === word[0]); built.push(f); }
    const draw = () => {
      const used = new Set(built.map(x => x.i));
      q.innerHTML = `<p class="help">${t('spellHelp')}</p>
        <div class="prompt"><button class="say" data-k="say" aria-label="${t('listen')}">${ic('sound')}</button><div><i>${esc(w[1])}</i> ${S.thai ? `<b>${esc(w[2])}</b><small>${esc(w[3])}</small>` : `<b class="def">${esc(w[3])}</b>`}</div></div>
        <div class="slots">${word.split('').map((_, i) => `<span class="${built[i] ? 'f' : ''}">${built[i] ? esc(built[i].c) : ''}</span>`).join('')}</div>
        <div class="keys">${tiles.map(x => `<button class="key" data-k="${x.i}" ${used.has(x.i) ? 'disabled' : ''}>${esc(x.c)}</button>`).join('')}</div>
        <div class="row2"><button class="ghost" data-k="undo">${ic('undo')} ${t('undo')}</button></div>`;
    };
    draw();
    q.onclick = e => {
      const b = e.target.closest('[data-k]'); if (!b || run.lock) return;
      const k = b.dataset.k;
      if (k === 'say') return speak(w[0], true);
      if (k === 'undo') { if (built.length > (S.diff === 1 ? 1 : 0)) built.pop(); return draw(); }
      built.push(tiles.find(x => x.i === +k)); SFX.tap(); draw();
      if (built.length === word.length) {
        const ok = built.map(x => x.c).join('') === word;
        track(w[0], ok);
        q.querySelector('.slots').classList.add(ok ? 'good' : 'wrong');
        if (ok) speak(w[0]);
        finish(ok);
      }
    };
  },

  order(s, q) {
    const words = s[0].split(' ');
    let chips = shuffle(words.map((w, i) => ({ w, i })));
    let tries = 0;
    while (chips.map(c => c.w).join(' ') === s[0] && tries++ < 5) chips = shuffle(chips);
    const ans = [];
    const draw = () => {
      const used = new Set(ans.map(x => x.i));
      q.innerHTML = `<p class="help">${t('orderHelp')}</p>
        ${S.thai ? `<p class="trans">${esc(s[1])}</p>` : ''}
        <div class="line">${ans.map((x, j) => `<button class="chip-w in" data-o="${j}">${esc(x.w)}</button>`).join('') || '<span class="ph">…</span>'}</div>
        <div class="bank">${chips.map(x => `<button class="chip-w" data-c="${x.i}" ${used.has(x.i) ? 'disabled' : ''}>${esc(x.w)}</button>`).join('')}</div>
        <button class="cta" data-k="check" ${ans.length < words.length ? 'disabled' : ''}>${t('check')}</button>`;
    };
    draw();
    q.onclick = e => {
      const b = e.target.closest('button'); if (!b || run.lock) return;
      if (b.dataset.c !== undefined) { ans.push(chips.find(x => x.i === +b.dataset.c)); SFX.tap(); draw(); }
      else if (b.dataset.o !== undefined) { ans.splice(+b.dataset.o, 1); draw(); }
      else if (b.dataset.k === 'check') {
        const ok = ans.map(x => x.w).join(' ') === s[0];
        q.querySelector('.line').classList.add(ok ? 'good' : 'wrong');
        if (ok) speak(s[0]);
        finish(ok);
      }
    };
  },

  verb(v, q) {
    const reg = x => /e$/.test(x) ? x + 'd' : /[^aeiou]y$/.test(x) ? x.slice(0, -1) + 'ied' : x + 'ed';
    const opts = (right, cands) => {
      const o = [...new Set(cands.filter(c => c && c !== right))].slice(0, 3);
      return shuffle([right, ...o]);
    };
    const o2 = opts(v[1], shuffle([reg(v[0]), v[2], v[0], v[1] + 'ed']));
    const o3 = opts(v[2], shuffle([reg(v[0]), v[1], v[0] + 'en', v[1] + 'en', v[0]]));
    let step = 2;
    const draw = () => {
      const list = step === 2 ? o2 : o3;
      q.innerHTML = `<p class="help">${t('verbHelp')}</p>
        <div class="verbs"><span class="v1">${esc(v[0])}${S.thai ? `<small>${esc(v[3])}</small>` : ''}</span><span class="${step === 2 ? 'cur' : 'f'}">${step === 2 ? '?' : esc(v[1])}</span><span class="${step === 3 ? 'cur' : ''}">${step === 3 ? '?' : ''}</span></div>
        <p class="lbl">${step === 2 ? 'V2 · Past simple' : 'V3 · Past participle'}</p>
        <div class="opts">${list.map((o, i) => `<button class="opt" data-i="${i}">${esc(o)}</button>`).join('')}</div>`;
    };
    draw();
    q.onclick = e => {
      const b = e.target.closest('.opt'); if (!b || run.lock) return;
      const list = step === 2 ? o2 : o3, pick = list[+b.dataset.i], right = step === 2 ? v[1] : v[2];
      if (pick !== right) { b.classList.add('bad'); return finish(false); }
      b.classList.add('ok'); SFX.tap();
      if (step === 2) { step = 3; setTimeout(() => { if (!run.lock) draw(); }, 250); }
      else { speak(`${v[0]}, ${v[1]}, ${v[2]}`); finish(true); }
    };
  },

  mc(item, q) {
    const c = { q: item.html ? item.q : esc(item.q), opts: item.opts, a: item.a };
    const k = run.kind, help = TX[S.lang][k + 'Help'] ? t(k + 'Help') : t('part5Help');
    const text = c.q.replace('___', '<u>&nbsp;?&nbsp;</u>');
    q.innerHTML = `<p class="help">${help}</p><div class="qtext ${k === 'vocab' ? 'voc' : ''}">${text}</div>
      <div class="opts">${c.opts.map((o, i) => `<button class="opt" data-i="${i}"><b>${'ABCD'[i]}</b>${esc(o)}</button>`).join('')}</div>`;
    run.mcA = c.a;
    q.onclick = e => {
      const b = e.target.closest('.opt'); if (!b || b.disabled || run.lock) return;
      const ok = +b.dataset.i === c.a;
      b.classList.add(ok ? 'ok' : 'bad');
      if (!ok) q.querySelector(`.opt[data-i="${c.a}"]`).classList.add('ok');
      if (item.word) { track(item.word, ok); if (ok) speak(item.word); }
      finish(ok, { pick: +b.dataset.i });
    };
  },
};

// ---------- Actions ----------
const A = {
  title, map, book, settings, closeModal,
  diff(v) { S.diff = +v; save(); const m = app.querySelector('.modal'); refresh(); if (m) settings(); },
  lang(v) { S.lang = v; save(); document.documentElement.lang = v; refresh(); settings(); },
  thai() { S.thai = !S.thai; save(); refresh(); settings(); },
  sfx() { S.sfx = !S.sfx; save(); settings(); },
  reset(_, b) {
    if (b.dataset.sure) { localStorage.removeItem(KEY); S = { ...DEF, words: {}, clears: {}, dojo: {}, look: { ...DEF.look } }; closeModal(); title(); return; }
    b.dataset.sure = 1; b.textContent = t('resetAsk');
  },
  stage(v) { closeModal(); const [zi, si] = v.split('.').map(Number); if (stageOpen(zi, si)) startStage(zi, si); },
  boss(v) { closeModal(); if (bossOpen(+v)) startBoss(+v); },
  say(v) { speak(v, true); },
  avatar,
  avtab(v) { avTab = v; avatar(); },
  dojo,
  scroll(v) { const i = +v; if (!dojoOpen(i)) return; les = { i, page: 0 }; lessonPage(); scrollTo(0, 0); },
  lpage(v) { if (!les) return dojo(); les.page = +v; lessonPage(); scrollTo(0, 0); },
  trial() { if (!les) return dojo(); les.trial = { items: shuffle(DOJO[les.i].trial), k: 0, log: [] }; trialQ(); scrollTo(0, 0); },
  tans(v, b) {
    const tr = les && les.trial; if (!tr || tr.done) return;
    tr.done = true;
    const ok = +v === tr.ans, it = tr.items[tr.k];
    tr.log.push(ok);
    app.querySelectorAll('#topts .opt').forEach(o => { o.disabled = true; });
    b.classList.add(ok ? 'ok' : 'bad');
    if (!ok) app.querySelector(`#topts .opt[data-v="${tr.ans}"]`).classList.add('ok');
    ok ? SFX.ok() : SFX.bad();
    $('#texp').innerHTML = `<div class="card texp ${ok ? 'ok' : 'bad'}"><div class="fbhead"><span class="owlw">${ART.grimoire()}</span><div><small>Grimoire Spirit</small><h3>${ok ? t('ok') : t('bad')}</h3></div></div>
      <p class="ex">${esc(S.thai ? it[3] : it[4])}</p><button class="cta go" data-a="tnext">${tr.k + 1 < tr.items.length ? t('next') : t('seeResult')}</button></div>`;
    $('#texp').scrollIntoView({ behavior: 'smooth', block: 'end' });
  },
  tnext() { const tr = les && les.trial; if (!tr) return dojo(); tr.done = false; tr.k++; if (tr.k < tr.items.length) { trialQ(); scrollTo(0, 0); } else trialEnd(); },
  seg(v) { charSeg = v; avatar(); },
  dex(v) { dexSel = v; avatar(); },
  pose(v, b) { anim(b.closest('.dexcard').querySelector('.dexart'), v); b.parentNode.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); },
  equip(v, b) {
    const [part, id] = v.split('.'); S.look[part] = id; save(); SFX.tap();
    if (b.dataset.stay) { b.textContent = t('equipped'); b.disabled = true; } else avatar();
  },
  voice(v) { S.voice = v; save(); settings(); speak('Hello, demon slayer!', true); },
  autoRead() { S.autoRead = !S.autoRead; save(); settings(); },
  explainOk() { S.explainOk = !S.explainOk; save(); settings(); },
  testVoice() { speak('Welcome, demon slayer. Let us practice TOEIC vocabulary!', true); },
  next,
  quit() {
    if (!run) return map();
    const was = run.lock; run.lock = true; const elapsed = performance.now() - run.t0; stopTimer();
    modal(`<h2>${t('quitAsk')}</h2><div class="row2"><button class="ghost" data-a="resume">${t('quitNo')}</button><button class="danger" data-a="map">${t('quitYes')}</button></div>`);
    run.resume = () => { run.lock = was; if (!was) { run.t0 = performance.now() - elapsed; startTimerResume(); } };
  },
  resume() { closeModal(); if (run && run.resume) run.resume(); },
  skill(v) {
    if (!run || run.lock || !run.boss) return;
    if (v === 'heal' && run.mp >= 40 && run.php < run.pmax) {
      run.mp -= 40; const h = Math.round(run.pmax * 0.35); run.php = Math.min(run.pmax, run.php + h);
      popup('+' + h, 'heal', 'me'); SFX.ok(); hud();
    }
    if (v === 'cut' && run.mp >= 30 && !run.cut) {
      const wrong = shuffle([...app.querySelectorAll('#q .opt')].filter(b => +b.dataset.i !== run.mcA && !b.disabled)).slice(0, 2);
      if (!wrong.length) return;
      run.mp -= 30; run.cut = true; wrong.forEach(b => { b.disabled = true; b.classList.add('gone'); });
      SFX.tap(); hud(); $('#sk-cut').disabled = true;
    }
  },
};
function startTimerResume() {
  const bar = $('#tbar');
  const tick = now => {
    if (!run || run.lock) return;
    const left = Math.max(0, run.tmax - (now - run.t0));
    run.left = left; bar.style.width = (left / run.tmax * 100) + '%';
    bar.classList.toggle('low', left / run.tmax < 0.3);
    if (left <= 0) return finish(false, { timeout: true });
    timerId = requestAnimationFrame(tick);
  };
  timerId = requestAnimationFrame(tick);
}

app.addEventListener('click', e => {
  const b = e.target.closest('[data-a]');
  if (!b || b.disabled) return;
  const f = A[b.dataset.a];
  if (f) f(b.dataset.v, b);
});
document.addEventListener('visibilitychange', () => { if (document.hidden && run && !run.lock && !app.querySelector('.modal')) A.quit(); });

document.documentElement.lang = S.lang;
title();
}
