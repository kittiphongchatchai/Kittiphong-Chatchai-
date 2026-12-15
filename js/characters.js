// Character Database — 10 characters, one object per character (Character Design Template).
// art: function name in ART · hp/atk/def: base battle stats (bosses) · part: TOEIC part the boss guards
// anims: the 5 animation states every character supports
const ANIMS = ['idle', 'attack', 'hit', 'victory', 'defeat'];

const HERO_FORMS = [
  { id: 'novice', from: 1, to: 10, th: 'นักล่ามือใหม่', en: 'Novice Slayer', gear: { th: 'ชุดเริ่มต้น · ดาบธรรมดา', en: 'Starter outfit · plain sword' } },
  { id: 'elite', from: 11, to: 30, th: 'นักล่าระดับสูง', en: 'Elite Slayer', gear: { th: 'เกราะใหม่ · ดาบเวทมนตร์', en: 'New armor · magic sword' } },
  { id: 'legend', from: 31, to: 50, th: 'นักล่าในตำนาน', en: 'Legendary Slayer', gear: { th: 'ชุดตำนาน · ออร่าพลัง', en: 'Legendary outfit · power aura' } },
];
const heroForm = lv => (HERO_FORMS.find(f => lv <= f.to) || HERO_FORMS[2]);

const CHARACTERS = [
  {
    id: 'hero', name: 'TOEIC Slayer', type: 'hero', art: 'hero',
    title: { th: 'นักล่าปีศาจภาษา', en: 'Language demon slayer' },
    role: { th: 'ผู้กล้า · ตัวเอก', en: 'Hero · main character' }, element: { th: 'แสง', en: 'Light' },
    color: '#2f74d9', symbol: { th: 'ดาบ', en: 'Sword' },
    weapon: { th: 'ดาบนักล่า', en: 'Slayer sword' },
    skill: { th: 'Word Slash — ตอบถูกเร็วติดคริติคอล ×1.5', en: 'Word Slash — fast correct answers crit ×1.5' },
    personality: { th: 'มุ่งมั่น ใจดี ไม่ยอมแพ้', en: 'Determined, kind, never gives up' },
  },
  {
    id: 'grimoire', name: 'Grimoire Spirit', type: 'ally', art: 'grimoire',
    title: { th: 'ภูตนกฮูกแห่งตำรา', en: 'Owl spirit of the book' },
    role: { th: 'ผู้ช่วย · ครูสอนศัพท์', en: 'Helper · vocabulary tutor' }, element: { th: 'ปัญญา', en: 'Wisdom' },
    color: '#38b6ff', symbol: { th: 'หนังสือ', en: 'Book' },
    weapon: { th: 'ตำราเวทมนตร์', en: 'Magic grimoire' },
    skill: { th: 'Review — จดคำที่ผิดไว้ในคลังให้ทบทวน', en: 'Review — saves missed words for revision' },
    personality: { th: 'ใจเย็น ชอบสอน ขี้สงสัย', en: 'Calm, loves teaching, curious' },
  },
  {
    id: 'goblin', name: 'Goblin King', type: 'boss', art: 'goblin', zone: 'forest', part: 'Vocabulary',
    title: { th: 'ราชาแห่งป่าคำศัพท์', en: 'King of the Word Forest' },
    role: { th: 'บอส · คำศัพท์', en: 'Boss · vocabulary' }, element: { th: 'ดิน', en: 'Earth' },
    color: '#5fc95a', symbol: { th: 'มงกุฎ', en: 'Crown' },
    lv: 5, hp: 300, mp: 40, atk: 22, def: 6,
    weapon: { th: 'คทาทับทิม', en: 'Ruby sceptre' },
    skill: { th: 'Forgotten Words — โจมตีด้วยคำที่คุณเคยตอบผิด', en: 'Forgotten Words — attacks with the words you missed' },
    personality: { th: 'หยิ่ง ขี้โม้ ขโมยคำศัพท์', en: 'Proud, boastful, steals words' },
  },
  {
    id: 'golem', name: 'Grammar Golem', type: 'boss', art: 'golem', zone: 'crypt', part: 'Part 5',
    title: { th: 'ยักษ์หินไวยากรณ์', en: 'Stone giant of grammar' },
    role: { th: 'บอส · Part 5', en: 'Boss · Part 5' }, element: { th: 'หิน', en: 'Stone' },
    color: '#ff9a3c', symbol: { th: 'ตัวอักษร', en: 'Letters' },
    lv: 10, hp: 420, mp: 50, atk: 29, def: 10,
    weapon: { th: 'กำปั้นอักษร', en: 'Letter fists' },
    skill: { th: 'Rule Crush — ลงโทษหนักเมื่อเลือกชนิดคำผิด', en: 'Rule Crush — hits hard on wrong word forms' },
    personality: { th: 'เข้มงวด เป็นระเบียบ พูดช้า', en: 'Strict, orderly, slow-spoken' },
  },
  {
    id: 'mirror', name: 'Mirror Demon', type: 'boss', art: 'mirror', part: 'Part 1',
    title: { th: 'ปีศาจกระจกลวงตา', en: 'Demon of illusions' },
    role: { th: 'บอส · Part 1 รูปภาพ', en: 'Boss · Part 1 photographs' }, element: { th: 'ภาพลวง', en: 'Illusion' },
    color: '#9a5bff', symbol: { th: 'กระจก', en: 'Mirror' },
    lv: 15, hp: 480, mp: 60, atk: 32, def: 12,
    weapon: { th: 'กระจกเงาทอง', en: 'Golden mirror' },
    skill: { th: 'False Image — สลับภาพให้สับสน', en: 'False Image — swaps pictures to confuse you' },
    personality: { th: 'ลึกลับ เจ้าเล่ห์', en: 'Mysterious, tricky' },
  },
  {
    id: 'wraith', name: 'Echo Wraith', type: 'boss', art: 'wraith', part: 'Part 2',
    title: { th: 'วิญญาณเสียงสะท้อน', en: 'Spirit of echoes' },
    role: { th: 'บอส · Part 2 ถาม–ตอบ', en: 'Boss · Part 2 question–response' }, element: { th: 'เสียง', en: 'Sound' },
    color: '#1f2b5c', symbol: { th: 'คลื่นเสียง', en: 'Sound waves' },
    lv: 20, hp: 540, mp: 70, atk: 35, def: 14,
    weapon: { th: 'เสียงกรีดร้อง', en: 'Echo scream' },
    skill: { th: 'Echo — พูดคำถามซ้ำให้สับสน', en: 'Echo — repeats questions to confuse you' },
    personality: { th: 'เงียบ น่าขนลุก', en: 'Silent, eerie' },
  },
  {
    id: 'liches', name: 'Twin Liches', type: 'boss', art: 'liches', part: 'Part 3',
    title: { th: 'ลิชฝาแฝดนักสนทนา', en: 'Twin lords of conversation' },
    role: { th: 'บอส · Part 3 บทสนทนา', en: 'Boss · Part 3 conversations' }, element: { th: 'ความตาย', en: 'Death' },
    color: '#2f9e6b', symbol: { th: 'หนังสือคู่', en: 'Twin books' },
    lv: 25, hp: 600, mp: 80, atk: 38, def: 16,
    weapon: { th: 'ตำราคู่แฝด', en: 'Twin tomes' },
    skill: { th: 'Crosstalk — พูดพร้อมกันสองเสียง', en: 'Crosstalk — two voices at once' },
    personality: { th: 'ช่างคุย เถียงกันตลอด', en: 'Chatty, always arguing' },
  },
  {
    id: 'herald', name: 'Herald Demon', type: 'boss', art: 'herald', part: 'Part 4',
    title: { th: 'ปีศาจผู้ประกาศ', en: 'Demon of announcements' },
    role: { th: 'บอส · Part 4 บรรยาย', en: 'Boss · Part 4 talks' }, element: { th: 'ศักดิ์สิทธิ์', en: 'Holy' },
    color: '#e3b341', symbol: { th: 'แตร', en: 'Trumpet' },
    lv: 30, hp: 660, mp: 90, atk: 41, def: 18,
    weapon: { th: 'แตรทองคำ', en: 'Golden trumpet' },
    skill: { th: 'Announcement — ประกาศยาวรัวเร็ว', en: 'Announcement — long, fast speeches' },
    personality: { th: 'เสียงดัง มั่นใจ ชอบเป็นจุดสนใจ', en: 'Loud, confident, loves attention' },
  },
  {
    id: 'witch', name: 'Scroll Witch', type: 'boss', art: 'witch', zone: 'tower', part: 'Part 5–6',
    title: { th: 'แม่มดม้วนคัมภีร์', en: 'Witch of the scrolls' },
    role: { th: 'บอส · ไวยากรณ์ขั้นสูง', en: 'Boss · advanced grammar' }, element: { th: 'เวทมนตร์', en: 'Arcane' },
    color: '#7a4bd1', symbol: { th: 'ม้วนคัมภีร์', en: 'Scroll' },
    lv: 40, hp: 720, mp: 100, atk: 44, def: 20,
    weapon: { th: 'คัมภีร์ต้องสาป', en: 'Cursed scroll' },
    skill: { th: 'Blank Curse — ลบคำออกจากข้อความ', en: 'Blank Curse — erases words from text' },
    personality: { th: 'ฉลาด ขี้แกล้ง', en: 'Clever, mischievous' },
  },
  {
    id: 'demonlord', name: 'Demon Lord', type: 'boss', art: 'demonlord', part: 'Part 7',
    title: { th: 'จอมมารแห่งการอ่าน', en: 'Lord of reading' },
    role: { th: 'บอสสุดท้าย · Part 7', en: 'Final boss · Part 7' }, element: { th: 'ความมืด', en: 'Darkness' },
    color: '#ff3b3b', symbol: { th: 'มงกุฎเพลิง', en: 'Flame crown' },
    lv: 50, hp: 900, mp: 120, atk: 50, def: 25,
    weapon: { th: 'เพลิงจอมมาร', en: 'Hellfire' },
    skill: { th: 'Wall of Text — ข้อความยาวหลายบทความ', en: 'Wall of Text — many long passages' },
    personality: { th: 'เยือกเย็น ทรงพลัง', en: 'Cold, overwhelming' },
  },
];
const CHAR = Object.fromEntries(CHARACTERS.map(c => [c.id, c]));
