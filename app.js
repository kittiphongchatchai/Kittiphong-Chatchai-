{
const $ = i => document.getElementById(i), KEY = 'dog-print-v1', MAX = 6;
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), pick = a => a[Math.floor(Math.random() * a.length)];
const COATS = [['แดงเม็ดมะขาม', '#a8532c', '#4a2a24', '#5a2618'], ['ดำนิล', '#3a333d', '#241e28', '#6d606c'], ['สีสวาด', '#7b8494', '#4b5261', '#4f5666'], ['กลีบบัว', '#dcb896', '#8c6552', '#a87a5c'], ['แดงชิบะ', '#e2893f', '#f7eedd', '#7a3b22'], ['ดำแทน', '#3a2c35', '#dc9a5c', '#8b4a2f'], ['ครีม', '#f0dcb4', '#fffaf0', '#c98f55'], ['ช็อกโกแลต', '#8e4a2c', '#e2a061', '#4b2420'], ['เทาหมอก', '#7c8496', '#f6f3ec', '#3d4152'], ['ขาวดำ', '#fbf5ea', '#ffffff', '#33232b'], ['ทองทราย', '#e8b260', '#f8e2b2', '#b06f2c'], ['ฟ้าทะเล', '#5f9dbb', '#eef6f4', '#28506b'], ['ชมพูพีช', '#ef9f93', '#fff0e2', '#b44f5c'], ['เขียวมัทฉะ', '#93a866', '#f6f1d8', '#4f6638']];
const TEES = [['ขาว', '#fbf9f4'], ['ครีม', '#ecdcbd'], ['ดำ', '#2b272d'], ['กรม', '#2c3d5c'], ['ส้มอิฐ', '#b9573a'], ['เขียวขี้ม้า', '#6a7350']];
const OPT = {
  mark: MARKS, eyes: { happy: 'ยิ้มตาหยี', open: 'ตากลม', wink: 'ขยิบตา' }, mouth: { laugh: 'อ้าปากยิ้ม', smile: 'ยิ้มปิดปาก' },
  gear: { collar: 'ปลอกคอ', bandana: 'ผ้าพันคอ', none: 'ไม่ใส่' },
  hold: { none: 'มือว่าง', map: 'แผนที่', dumbbell: 'ดัมเบล', wrench: 'ประแจ', meter: 'มัลติมิเตอร์', tablet: 'แท็บเล็ต', plan: 'แบบแปลน', camera: 'กล้อง', beer: 'แก้วเบียร์', tea: 'ชาไทย', ice: 'ไอศกรีม', flower: 'ดอกไม้', bone: 'กระดูก' },
  float: { none: 'ไม่ใส่', ring: 'ห่วงลาย', duck: 'เป็ด', donut: 'โดนัท', melon: 'แตงโม' }, glasses: { none: 'ไม่ใส่', black: 'แว่นดำ', sun: 'กันแดด', round: 'กลม', square: 'เหลี่ยม', safety: 'นิรภัย', heart: 'หัวใจ' }, sleeve: { short: 'แขนสั้น', long: 'แขนยาว' },
  side: { front: 'ด้านหน้า', chest: 'อกซ้าย', back: 'ด้านหลัง', both: 'อกซ้ายและหลัง' },
  hat: { none: 'ไม่ใส่', cap: 'หมวกแก๊ป', straw: 'หมวกสาน', crown: 'มงกุฎ', chef: 'หมวกเชฟ', police: 'หมวกตำรวจ', helmet: 'หมวกนิรภัย' },
  align: { start: 'ชิดซ้าย', middle: 'กึ่งกลาง', end: 'ชิดขวา' }, fx: FX, plate: PLATES, logo: { none: 'ไม่ใส่', dog: 'หน้าหมาตัวแรก', file: 'รูปของฉัน' }, frame: { full: 'เต็มภาพ', circle: 'วงกลม' }, show: { art: 1, tee: 1 }
};
const POSES = { up: 'ยืนสองขา', stand: 'ยืนสี่ขา', sit: 'นั่ง', full: 'วิ่ง', head: 'เฉพาะหัว' };
const TABS = { scene: 'ฉาก', dog: 'ตัวหมา', wear: 'ชุด', gear: 'อุปกรณ์', coat: 'สีขน', text: 'ข้อความ', print: 'เสื้อ' };
const LISTS = { ...OPT, room: { '': 1, top: 1, bottom: 1 }, view: POSES, style: STYLES, top: TOPS, bottom: PANTS, topPat: FABRICS, bottomPat: FABRICS, font: FONTS, breed: BREEDS, pattern: PATTERNS, bg: SCENES };
const DOG = { breed: 'shiba', ...BREEDS.shiba.set, view: 'up', hold: 'none', hat: 'none', glasses: 'none', glassColor: '#3a2c35', float: 'none', floatColor: '#d5584a', top: 'none', topColor: '#d5584a', topInk: '#fff3d6', topPat: 'none', sleeve: 'short', bottom: 'none', bottomColor: '#4c6f95', bottomInk: '#a9c3d6', bottomPat: 'none', scale: 1, seed: 1, eyes: 'open', mouth: 'laugh', gear: 'collar', gearColor: '#c8402f', flip: false, hcm: 168, kg: 61, build: 0, face: 0, tall: 0, eyeK: 1, earsK: 1, muzzle: 0, x: 500, y: 890, size: 800 };
const SHEET = { style: 'ink', line: 1, bg: 'beach', bgColor: '#96bbce', frame: 'full', sticker: false, room: '', roomH: 144, tsel: 0, psel: 'front', logo: 'none', side: 'front', tee: '#fbf9f4', show: 'art', sel: 0, moved: false };
// where each print sits on a shirt 496 wide: centre and width
const PLACE = { front: { x: 500, y: 446, w: 420 }, chest: { x: 631, y: 307, w: 150 }, back: { x: 500, y: 410, w: 440 }, logo: { x: 369, y: 262, w: 110 } };
const SPAN = { front: [80, 480], chest: [40, 300], back: [80, 480], logo: [30, 300] }, MAXT = 8;
// A person's height and weight become a dog's build: 168 cm at BMI 21.5 leaves the breed as it is.
const RANGE = { hcm: [100, 220], kg: [25, 220], build: [-1, 1], face: [-1, 1], tall: [-1, 1], eyeK: [.6, 1.5], earsK: [.6, 1.5], muzzle: [-30, 40] };
const SIZES = { ridge: [56, 25], thai: [50, 18], thaidam: [50, 18], thaidang: [48, 17], shiba: [38, 10], corgi: [28, 12], bangkaew: [50, 20], husky: [56, 22], pom: [20, 2.5], poodle: [33, 7], golden: [58, 30], beagle: [37, 11], pug: [30, 7.5], frenchie: [30, 12], dachs: [22, 8], dalma: [58, 27] }; // usual shoulder height and weight
const figure = (hcm, kg) => { const bmi = kg / (hcm / 100) ** 2, n = v => Math.round(clamp(v, -1, 1) * 100) / 100, build = n(bmi < 21.5 ? (bmi - 21.5) / 5.5 : (bmi - 21.5) / 13.5); return { hcm, kg, build, face: build, tall: n((hcm - 168) / (hcm < 168 ? 30 : 32)) }; };
const reach = d => 1 + .17 * d.tall; // taller people stand taller beside the others
const wear = (f, d) => { const q = lookOf(f), given = Object.values(OUTFITS).some(z => z.hold && z.hold === d?.hold); return f === 'none' ? { top: 'none', bottom: 'none', hat: 'none', float: 'none' } : { ...q, gear: 'none', view: 'up', hold: q.hold || (given ? 'none' : d?.hold || 'none') }; };
const dressed = d => d.top !== 'none' || d.bottom !== 'none';
const mk = (breed, more = {}) => ({ ...DOG, breed, ...BREEDS[breed].set, ...more });
let S, past = [], dl = null, tab = 'scene';

// Saved designs are merged over the defaults; anything malformed is dropped. Single-dog designs from the first version still open.
function merge(base, v) {
  const out = { ...base };
  for (const k in base) {
    const x = v?.[k]; if (typeof x !== typeof base[k] || k === 'dogs' || (typeof x === 'number' && !isFinite(x))) continue;
    if (typeof x === 'string' && base[k][0] === '#' && !/^#[0-9a-f]{6}$/i.test(x)) continue;
    if (LISTS[k] && !Object.hasOwn(LISTS[k], x)) continue;
    out[k] = x;
  }
  return out;
}
function load(v) {
  if (!v || typeof v !== 'object') return START;
  let dogs = Array.isArray(v.dogs) ? v.dogs : null, sheet = v;
  if (!dogs) {
    dogs = [{ hold: 'none', eyes: 'happy', ...v, ...(v.eyes === 'shades' ? { eyes: 'happy', glasses: true } : {}) }];
    if (v.bg === 'circle') sheet = { ...v, bg: 'beach', frame: 'circle' };
  }
  dogs = dogs.slice(0, MAX).map(d => {
    // designs saved before tops and trousers were separate, and before there was more than one pair of glasses
    if (d?.outfit && !('top' in d) && Object.hasOwn(OUTFITS, d.outfit)) { const { top, topInk, topPat, sleeve, bottom, bottomInk, bottomPat } = lookOf(d.outfit); d = { ...d, top, bottom, ...(d.outfit === 'none' ? {} : { topInk, topPat, sleeve, bottomInk, bottomPat }) }; }
    if (typeof d?.glasses === 'boolean') d = { ...d, glasses: d.glasses ? 'sun' : 'none', glassColor: d.gearColor };
    const q = merge(DOG, d); return { ...q, x: clamp(q.x, 0, 1000), y: clamp(q.y, 300, 1000), size: clamp(q.size, 200, 1100), ...Object.fromEntries(Object.entries(RANGE).map(([k, r]) => [k, clamp(q[k], ...r)])) }; });
  if (!dogs.length) return START;
  const s = merge(SHEET, sheet); let texts = Array.isArray(v.texts) ? v.texts.slice(0, MAXT).map(q => { const T = merge(TEXT, q); return { ...T, t: T.t.slice(0, 300), tx: clamp(T.tx, 0, 1000), ty: clamp(T.ty, 0, 1000), ts: clamp(T.ts, 20, 400), rot: clamp(T.rot, -180, 180), arc: clamp(T.arc, -100, 100), gap: clamp(T.gap, .8, 2) }; }) : [];
  if (!v.texts && typeof v.text === 'string' && v.text.trim()) { // one line of text from earlier versions
    const up = v.textPos === 'top', disc = s.frame === 'circle', T = merge(TEXT, { ...v, t: v.text, ink: v.textColor }); pen.font = `${FONTS[T.font].weight} 100px ${FONTS[T.font].family}`;
    texts = [{ ...T, ty: up ? (disc ? 150 : 90) : disc ? 860 : 908, ts: Math.round(Math.min(120, (disc ? 560 : 880) / Math.max(1, pen.measureText(v.text).width) * 100)) }]; s.room = up ? 'top' : 'bottom';
  }
  texts = [...texts.filter(q => q.under), ...texts.filter(q => !q.under)];
  const place = {}; for (const k in PLACE) { const q = merge(PLACE[k], v.place?.[k]); place[k] = { x: clamp(q.x, 100, 900), y: clamp(q.y, 120, 940), w: clamp(q.w, ...SPAN[k]) }; }
  const logoSrc = typeof v.logoSrc === 'string' && /^data:image\/(png|webp);base64,[\w+/=]+$/.test(v.logoSrc) ? v.logoSrc : ''; if (s.logo === 'file' && !logoSrc) s.logo = 'none';
  const q = { ...s, sel: clamp(s.sel | 0, 0, dogs.length - 1), tsel: clamp(s.tsel | 0, 0, Math.max(0, texts.length - 1)), dogs, texts, place, logoSrc }; return Array.isArray(v.dogs) ? q : { ...q, dogs: line(dogs, q) };
}

/* ---------- artwork ---------- */
const memo = new Map();
function sprite(d, s) { // one dog in a 1000 x 1000 box, standing on its lower edge
  const { x, y, size, ...look } = d, key = JSON.stringify([look, s.style, s.line, s.sticker, s.bg === 'sakura']);
  if (!memo.has(key)) { if (memo.size > 40) memo.delete(memo.keys().next().value); const q = drawDog({ ...look, style: s.style, line: s.line, sticker: s.sticker, dapple: s.bg === 'sakura', area: [0, 0, 1000, 1000], ground: true }); if (d.flip) [q.left, q.right] = [1000 - q.right, 1000 - q.left]; memo.set(key, q); }
  return memo.get(key);
}
const spot = d => `translate(${(d.x - d.size / 2).toFixed(1)} ${(d.y - d.size).toFixed(1)}) scale(${(d.size / 1000).toFixed(4)})`;
const stage = s => { const t = !!s.room && s.texts.some(inked), up = s.room === 'top', k = (s.frame === 'circle' ? .8 : 1) * (t ? clamp(1.004 - s.roomH / 1000, .5, .86) : 1); return { k, x: 500 - 500 * k, y: t ? (up ? 1000 - 1000 * k - (s.frame === 'circle' ? 70 : 0) : s.frame === 'circle' ? 60 : -6) : 500 - 500 * k }; };
const shadow = (q, c) => `<path d="M${q.left - 10} 992C${q.left + 60} 966 ${q.right - 80} 966 ${q.right + 20} 984C${q.right + 60} 1000 ${q.right - 60} 1022 ${(q.left + q.right) / 2} 1024C${q.left + 40} 1024 ${q.left - 50} 1012 ${q.left - 10} 992Z" fill="${c}"/>`;
const frameOf = (x, y, w, h, k, grip) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="transparent" stroke="#fff" stroke-width="${7 * k}"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="#c8402f" stroke-width="${4 * k}" stroke-dasharray="${18 * k} ${12 * k}"/>${grip ? `<g data-grip style="cursor:nwse-resize"><circle cx="${x + w}" cy="${y + h}" r="${52 * k}" fill="transparent"/><circle cx="${x + w}" cy="${y + h}" r="${17 * k}" fill="#fff" stroke="#c8402f" stroke-width="${6 * k}"/></g>` : ''}`;
function art(s, edit) {
  const circle = s.frame === 'circle', G = stage(s), sh = SHADOWS[s.bg];
  let b = drawScene(s);
  if (circle && b) b = `<defs><clipPath id="disc"><circle cx="500" cy="500" r="480"/></clipPath></defs><g clip-path="url(#disc)">${b}</g><circle cx="500" cy="500" r="480" fill="none" stroke="${INK}" stroke-width="${9 * s.line}"/>`;
  const order = s.dogs.map((d, i) => [d, i]).sort((a, z) => a[0].y - z[0].y);
  const dogs = order.map(([d, i]) => { const q = sprite(d, s); return `<g${edit ? ` data-dog="${i}"` : ''} transform="${spot(d)}">${sh && d.view !== 'head' ? shadow(q, sh) : ''}${q.svg}${edit && tab !== 'text' && i === s.sel && s.dogs.length > 1 ? `<rect x="${q.left - 20}" y="${q.top - 20}" width="${q.right - q.left + 40}" height="${q.foot - q.top + 50}" rx="30" fill="none" stroke="#fff" stroke-width="${7000 / d.size}"/><rect x="${q.left - 20}" y="${q.top - 20}" width="${q.right - q.left + 40}" height="${q.foot - q.top + 50}" rx="30" fill="none" stroke="#c8402f" stroke-width="${4000 / d.size}" stroke-dasharray="26 18"/>` : ''}</g>`; }).join('');
  const words = under => s.texts.map((T, i) => T.under === under && inked(T) ? `<g${edit ? ` data-text="${i}"` : ''} transform="${textSpot(T)}">${lettering(T, 'w' + i).svg}</g>` : '').join('');
  let pickd = ''; const T = s.texts[s.tsel];
  if (edit && tab === 'text' && T && inked(T)) { const q = lettering(T, 'w' + s.tsel); pickd = `<g data-text="${s.tsel}" transform="${textSpot(T)}">${frameOf(r1(q.x - 14), r1(q.y - 8), r1(q.w + 28), r1(q.h + 16), 1, true)}</g>`; }
  return `${b}${words(true)}<g transform="translate(${G.x.toFixed(1)} ${G.y.toFixed(1)}) scale(${G.k.toFixed(3)})">${dogs}</g>${words(false)}${pickd}`;
}
const printSpot = (p, k = 1) => `translate(${r1(p.x)} ${r1(p.y)}) scale(${(p.w / 1000 * k).toFixed(4)})`;
const logoArt = s => s.logo === 'file' ? `<image href="${s.logoSrc}" width="1000" height="1000"/>` : drawDog({ ...s.dogs[0], top: 'none', bottom: 'none', hold: 'none', view: 'head', style: s.style, line: s.line * 1.3, sticker: true, area: [40, 40, 920, 920] }).svg;
const prints = s => [...(s.side !== 'back' ? [s.side === 'front' ? 'front' : 'chest'] : []), ...(s.side === 'back' || s.side === 'both' ? ['back'] : []), ...(s.logo !== 'none' ? ['logo'] : [])];
function shirtSide(s, back, list, id, edit, zoom = 1) { // one side of the shirt with the prints that belong on it
  const c = s.tee, dark = lum(c) < .2, ln = dark ? '#120d13' : INK;
  const d = `M362 96C410 ${back ? 112 : 128} 590 ${back ? 112 : 128} 638 96L742 138C790 158 822 190 846 244L926 424L790 486L748 400V948C600 972 400 972 252 948V400L210 486L74 424L154 244C178 190 210 158 258 138Z`;
  const neck = back ? `<path d="M362 96C410 112 590 112 638 96C600 136 400 136 362 96Z" fill="${c}" stroke="${ln}" stroke-width="7" stroke-linejoin="round"/>` : `<path d="M362 96C400 178 600 178 638 96C590 128 410 128 362 96Z" fill="${c}" stroke="${ln}" stroke-width="7" stroke-linejoin="round"/><path d="M362 96C410 128 590 128 638 96C590 112 410 112 362 96Z" fill="#2c1a3a" opacity=".45"/>`;
  return `<defs><clipPath id="${id}"><path d="${d}"/></clipPath></defs><ellipse cx="500" cy="966" rx="300" ry="18" fill="#5f86a0"/><path d="${d}" fill="${c}" stroke="${ln}" stroke-width="9" stroke-linejoin="round"/>
  <g clip-path="url(#${id})"><path d="M748 400C716 470 722 580 690 700C676 800 690 900 650 980H748ZM846 244L926 424L790 486L752 400C790 380 830 320 846 244ZM74 424L210 486L236 430C180 430 120 410 90 390Z" fill="#2c1a3a" opacity="${dark ? .38 : .17}"/></g>
  <path d="M252 404C256 350 250 300 238 262M748 404C744 350 750 300 762 262" fill="none" stroke="${ln}" stroke-width="5" stroke-linecap="round"/>${neck}<g clip-path="url(#${id})">${list.map(k => `<g${edit ? ` data-print="${k}" data-zoom="${zoom}"` : ''} transform="${printSpot(s.place[k])}"><svg x="-500" y="-500" width="1000" height="1000" viewBox="0 0 1000 1000">${k === 'logo' ? logoArt(s) : art(s)}</svg>${edit ? '<rect x="-500" y="-500" width="1000" height="1000" fill="transparent"/>' : ''}</g>`).join('')}</g>${edit ? list.filter(k => k === s.psel).map(k => `<g data-print="${k}" data-zoom="${zoom}" transform="${printSpot(s.place[k])}">${frameOf(-500, -500, 1000, 1000, 1000 / s.place[k].w / zoom, true)}</g>`).join('') : ''}`;
}
function tee(s, edit) {
  const all = prints(s), f = all.filter(k => k !== 'back'), b = all.includes('back');
  if (f.length && b) return `<g transform="translate(-10 230) scale(.52)">${shirtSide(s, false, f, 'shirt', edit, .52)}</g><g transform="translate(490 230) scale(.52)">${shirtSide(s, true, ['back'], 'shirt2', edit, .52)}</g>`;
  return shirtSide(s, b, b ? ['back'] : f, 'shirt', edit);
}

// Rows from back to front as [how many, standing line, size]. Each row is spread by what is really drawn, props and tails included.
const ROWS = { 1: [[1, 890, 800]], 2: [[2, 890, 680]], 3: [[3, 890, 530]], 4: [[2, 780, 480], [2, 900, 500]], 5: [[2, 745, 440], [3, 905, 440]], 6: [[3, 745, 420], [3, 910, 420]] };
function line(dogs, s) {
  const out = dogs.slice(), n = dogs.length, rows = ROWS[n], two = rows.length > 1, slots = rows.map(() => []);
  dogs.forEach((_, i) => { const r = !two ? 0 : n === 4 ? (i % 2 ? 0 : 1) : i % 2 && slots[0].length < rows[0][0] ? 0 : slots[1].length < rows[1][0] ? 1 : 0; slots[r].push(i); });
  rows.forEach(([, y, size], r) => {
    const a = slots[r], q = a.map(i => sprite(dogs[i], s)), pad = two && r === 0 && a.length === 2 ? 130 : 35, top = Math.max(...a.map(i => reach(dogs[i]))), f = a.map(i => reach(dogs[i]) / top), W = q.map((b, j) => (b.right - b.left) * f[j]), k = Math.min(size / 1000, ...W.map(w => (1000 - pad * 2) / w)), m = a.length;
    const gap = m === 1 ? 0 : (1000 - pad * 2 - W.reduce((p, w) => p + w * k, 0)) / (m - 1); let at = m === 1 ? 500 - W[0] * k / 2 : pad;
    a.forEach((i, j) => { const c = at + W[j] * k / 2, z = k * 1000 * f[j]; at += W[j] * k + gap; out[i] = { ...dogs[i], size: Math.round(z), y, x: Math.round(c - ((q[j].left + q[j].right) / 2 - 500) * k * f[j]) }; });
  });
  return out;
}
const START = { ...SHEET, style: 'real', texts: [], place: PLACE, logoSrc: '', dogs: line([mk('shiba', { ...wear('beach'), hold: 'beer' }), mk('corgi', wear('engineer')), mk('pom', wear('travel'))], { ...SHEET, style: 'real' }) };

/* ---------- controls ---------- */
const svg = inner => `<svg viewBox="0 0 1000 1000" aria-hidden="true">${inner}</svg>`;
const radio = (k, v, body, cls = '', label = '') => `<button type="button" role="radio" data-k="${k}" data-v="${v}"${cls ? ` class="${cls}"` : ''}${label ? ` aria-label="${label}" title="${label}"` : ''}>${body}</button>`;
const small = { line: 1.5, gear: 'none', hold: 'none', hat: 'none', area: [30, 30, 940, 940] };
const thumb = o => svg(drawDog({ ...DOG, ...small, ...o }).svg);
const only = (k, v) => v === 'none' ? '<circle cx="500" cy="500" r="230" fill="none" stroke="currentColor" stroke-width="44"/><path d="M340 660L660 340" stroke="currentColor" stroke-width="44"/>' : drawItem(k, v, v === 'black' ? '#6d6272' : '#c8402f');
for (const k of ['hold', 'hat', 'glasses', 'float']) $(k).innerHTML = Object.entries(OPT[k]).map(([v, n]) => radio(k, v, svg(only(k, v)) + n)).join('');
for (const k of ['mark', 'eyes', 'mouth', 'gear', 'frame', 'sleeve', 'side', 'align', 'fx', 'plate', 'logo']) $(k).innerHTML = Object.entries(OPT[k]).map(([v, n]) => radio(k, v, n)).join('');
$('style').innerHTML = Object.entries(STYLES).map(([v, n]) => radio('style', v, svg(drawDog({ ...DOG, ...small, view: 'stand', style: v, line: 1.2, mouth: v === 'cute' ? 'smile' : 'laugh' }).svg) + n)).join('');
$('font').innerHTML = Object.entries(FONTS).map(([v, f]) => radio('font', v, `<span style="font-family:${f.family.replaceAll('"', '')};font-weight:${f.weight}">หมาซ่า Dog</span>${f.name}`)).join('');
$('ink').innerHTML = ['#2a1821', '#fffaf0', '#c8402f', '#e2893f', '#f2b632', '#5d7445', '#2f6f8f', '#33476a', '#d987a2'].map(c => radio('ink', c, '', 'sw', 'สี ' + c)).join('');
$('ink').querySelectorAll('button').forEach(b => b.style.background = b.dataset.v);
$('tee').innerHTML = TEES.map(([n, c]) => radio('tee', c, '', 'sw', 'เสื้อ' + n)).join('');
$('tee').querySelectorAll('button').forEach(b => b.style.background = b.dataset.v);
$('coat').innerHTML = COATS.map(([n, a, b, c], i) => radio('coat', i, `<svg viewBox="0 0 40 40" width="40" height="40" aria-hidden="true"><path fill="${a}" d="M0 0h40v40H0z"/><path fill="${b}" d="M0 24Q20 14 40 24V40H0z"/><circle cx="27" cy="11" r="6" fill="${c}"/></svg>`, 'sw', n)).join('');
// scene previews are pictures, so their many shapes are painted once
$('bg').innerHTML = Object.entries(SCENES).map(([v, q]) => radio('bg', v, (v === 'none' ? svg(only('hat', 'none')) : `<img alt="" src="data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000">${v === 'solid' ? '<rect width="1000" height="1000" fill="#96bbce"/><path d="M0 1000L1000 0V1000Z" fill="#e2893f"/>' : q.draw(SHEET)}</svg>`)}">`) + q.name)).join('');
const cur = () => S.dogs[S.sel], seen = {};
function once(id, key, make) { if (seen[id] === key) return; seen[id] = key; const f = document.activeElement?.closest?.('#' + id) ? document.activeElement.dataset : null; $(id).innerHTML = make(); if (f) $(id).querySelector(`[data-v="${f.v}"]`)?.focus({ preventScroll: true }); }
const swatch = (kind, a, b) => `<svg viewBox="40 400 240 240" aria-hidden="true"><path d="M0 300h680v500H0z" fill="${a}"/>${fabric(kind, b)}</svg>`;
function pickers() { // only the open category is drawn
  const d = cur(), coat = { breed: d.breed, base: d.base, second: d.second, third: d.third, mark: d.mark, pattern: d.pattern }, face = { mouth: S.style === 'cute' ? 'smile' : 'laugh' }, k = JSON.stringify([coat, S.style]), bare = { float: 'none', hold: 'none', hat: 'none', glasses: 'none' };
  if (tab === 'dog') {
    once('breed', S.style, () => [[true, 'พันธุ์ไทย'], [false, 'พันธุ์ต่างประเทศ']].map(([thai, title]) => `<h3>${title}</h3>` + Object.entries(BREEDS).filter(([, b]) => !!b.thai === thai).map(([v, b]) => radio('breed', v, thumb({ breed: v, ...b.set, ...face, view: 'head', style: S.style }) + b.name)).join('')).join(''));
    once('view', k, () => Object.entries(POSES).map(([v, n]) => radio('view', v, thumb({ ...coat, ...face, view: v, style: S.style }) + n)).join(''));
  }
  if (tab === 'wear') {
    once('outfit', k, () => Object.entries(OUTFITS).map(([v, q]) => radio('outfit', v, thumb({ ...coat, ...face, ...wear(v), view: 'up', style: S.style }) + q.name)).join(''));
    once('top', k, () => Object.entries(TOPS).map(([v, q]) => radio('top', v, thumb({ ...coat, ...face, ...bare, ...startTop(v), view: 'up', style: S.style }) + q.name)).join(''));
    once('bottom', k, () => Object.entries(PANTS).map(([v, q]) => radio('bottom', v, thumb({ ...coat, ...face, ...bare, ...startPants(v), view: 'up', style: S.style }) + q.name)).join(''));
    once('topPat', d.topColor + d.topInk, () => Object.entries(FABRICS).map(([v, n]) => radio('topPat', v, swatch(v, d.topColor, d.topInk) + n)).join(''));
    once('bottomPat', d.bottomColor + d.bottomInk, () => Object.entries(FABRICS).map(([v, n]) => radio('bottomPat', v, swatch(v, d.bottomColor, d.bottomInk) + n)).join(''));
  }
  if (tab === 'text') {
    once('look', 'x', () => Object.entries(LOOKS).map(([v, q]) => radio('look', v, `<svg viewBox="-500 -260 1000 520" aria-hidden="true">${lettering({ ...TEXT, ...q, t: 'หมาซ่า', ts: 300 }, 'k' + v).svg}</svg>` + q.name)).join(''));
    const row = (T, i) => `<div class="layer"><button type="button" data-pick="${i}" aria-pressed="${i === S.tsel}">${esc(T.t.trim().replace(/\n/g, ' ') || 'ยังไม่ได้พิมพ์')}</button><button type="button" data-up="${i}" aria-label="เลื่อนขึ้นหนึ่งชั้น"${i === S.texts.length - 1 && !T.under ? ' disabled' : ''}>▲</button><button type="button" data-down="${i}" aria-label="เลื่อนลงหนึ่งชั้น"${i === 0 && T.under ? ' disabled' : ''}>▼</button></div>`, rows = S.texts.map(row);
    const split = S.texts.filter(T => T.under).length; once('layers', JSON.stringify([S.texts.map(T => [T.t, T.under]), S.tsel]), () => [...rows.slice(split).reverse(), '<p class="layer dogs">หมา</p>', ...rows.slice(0, split).reverse()].join(''));
  }
  if (tab === 'coat') once('pattern', [d.base, d.second, d.third].join(), () => Object.entries(PATTERNS).map(([v, n]) => radio('pattern', v, thumb({ base: d.base, second: d.second, third: d.third, pattern: v, view: 'full', style: 'ink' }) + n)).join(''));
}
function chips() {
  $('dogs').innerHTML = S.dogs.map((d, i) => `<button type="button" class="chip" data-i="${i}" aria-pressed="${i === S.sel}" aria-label="เลือกหมาตัวที่ ${i + 1} ${BREEDS[d.breed].name}">${thumb({ breed: d.breed, base: d.base, second: d.second, third: d.third, mark: d.mark, pattern: d.pattern, hat: d.hat, glasses: d.glasses, glassColor: d.glassColor, gearColor: d.gearColor, face: d.face, eyeK: d.eyeK, earsK: d.earsK, muzzle: d.muzzle, view: 'head', style: S.style, mouth: d.mouth, eyes: d.eyes })}</button>`).join('');
}
// inputs whose name is also a picker's id carry an In suffix
const box = k => $(k + 'In') || $(k);
const DOGIN = ['base', 'second', 'third', 'gearColor', 'glassColor', 'floatColor', 'topColor', 'topInk', 'bottomColor', 'bottomInk', 'scale', 'size', 'build', 'face', 'tall', 'eyeK', 'earsK', 'muzzle'], SHEETIN = ['bgColor', 'tee', 'line'], TEXTIN = ['t', 'ts', 'rot', 'arc', 'gap', 'ink', 'ink2', 'edgeColor', 'plateColor'];
/* looking closer: only the view changes, never the design or the saved file */
const look = { z: 1, x: 500, y: 500 }, ZOOMS = [.5, .75, 1, 1.5, 2, 3, 4, 6, 8];
const lensBox = () => { const w = 1000 / look.z; return [look.x - w / 2, look.y - w / 2, w, w].map(v => +v.toFixed(2)).join(' '); };
function lens(z, x = look.x, y = look.y) {
  look.z = clamp(z, .5, 8); const r = 500 - 500 / look.z, free = Math.max(0, r);
  look.x = clamp(x, 500 - free, 500 + free); look.y = clamp(y, 500 - free, 500 + free);
  $('art').firstElementChild?.setAttribute('viewBox', lensBox());
  const pc = Math.round(look.z * 100), s = $('zoom'), own = s.options[0]; own.value = pc; own.textContent = pc + '%'; own.hidden = ZOOMS.includes(pc / 100); s.value = pc; if (ZOOMS.includes(pc / 100)) s.selectedIndex = 1 + ZOOMS.indexOf(pc / 100);
  $('zIn').disabled = look.z >= 8; $('zOut').disabled = look.z <= .5; $('art').classList.toggle('near', look.z > 1);
}
const per = () => { const b = $('art').getBoundingClientRect(); return 1000 / look.z / Math.min(b.width, b.height); }; // drawing units in one screen pixel
function lensAt(z, px, py) { // zoom keeping the point under the finger or pointer still
  const b = $('art').getBoundingClientRect(), dx = px - b.left - b.width / 2, dy = py - b.top - b.height / 2, u = per(), x = look.x + dx * u, y = look.y + dy * u, k = u * look.z / clamp(z, .5, 8); lens(z, x - dx * k, y - dy * k);
}
const curText = () => S.texts[S.tsel] || TEXT;
function paint() {
  const back = S.bg !== 'none' && S.frame === 'full';
  $('art').innerHTML = `<svg viewBox="${lensBox()}">${S.show === 'tee' ? tee(S, true) : (S.bg === 'none' ? '<defs><pattern id="chk" width="50" height="50" patternUnits="userSpaceOnUse"><path d="M0 0h50v50H0z" fill="#dfeaed"/><path d="M0 0h25v25H0zM25 25h25v25H25z" fill="#cbdde3"/></pattern></defs><rect width="1000" height="1000" rx="24" fill="url(#chk)"/>' : '') + (back ? `<defs><clipPath id="frame"><rect x="4" y="4" width="992" height="992" rx="28"/></clipPath></defs><g clip-path="url(#frame)">${art(S, true)}</g><rect x="4" y="4" width="992" height="992" rx="28" fill="none" stroke="${INK}" stroke-width="5"/>` : `<defs><clipPath id="frame"><path d="M0 0H1000V1000H0Z"/></clipPath></defs><g clip-path="url(#frame)">${art(S, true)}</g>`)}</svg>`;
}
function render() {
  const see = prints(S); if (!see.includes(S.psel)) S = { ...S, psel: see[0] };
  paint(); chips(); pickers();
  const d = cur(), T = curText(), all = { ...S, ...d, ...T };
  $('art').setAttribute('aria-label', 'ภาพหมา ' + S.dogs.map(q => BREEDS[q.breed].name).join(' '));
  document.querySelectorAll('[role=radio]').forEach(b => { const { k, v } = b.dataset; b.setAttribute('aria-checked', k === 'coat' ? COATS[v].slice(1).join() === [d.base, d.second, d.third].join() : k === 'look' ? Object.entries({ ...TEXT, ...LOOKS[v] }).every(([q, x]) => ['name', 't', 'tx', 'ty', 'ts', 'gap', 'align', 'under', 'ink2', 'edgeColor', 'plateColor'].includes(q) || T[q] === x) : k === 'outfit' ? OUTFITS[v].top === d.top && OUTFITS[v].bottom === d.bottom : String(all[k]) === v); });
  for (const k of DOGIN.concat(SHEETIN, TEXTIN)) if (box(k).value !== String(all[k])) box(k).value = all[k];
  for (const k of ['hcm', 'kg']) if (document.activeElement !== $(k)) $(k).value = d[k];
  const [sh, sw] = SIZES[d.breed], lead = d.build < -.6 ? 'ผอมเพรียว' : d.build < -.2 ? 'เพรียว' : d.build < .2 ? 'สมส่วน' : d.build < .6 ? 'ท้วม' : 'อ้วนกลม';
  $('asdog').textContent = `หุ่น${lead} เทียบเป็น${BREEDS[d.breed].name}สูงราว ${Math.round(sh * d.hcm / 168)} ซม. หนักราว ${(Math.round(sw * d.kg / 60.7 * 2) / 2).toLocaleString('th-TH')} กก.`;
  for (const k of ['flip', 'edge', 'sticker']) $(k).setAttribute('aria-pressed', all[k]);
  $('vArt').setAttribute('aria-pressed', S.show === 'art'); $('vTee').setAttribute('aria-pressed', S.show === 'tee');
  $('who').textContent = `กำลังแต่งตัวที่ ${S.sel + 1} จาก ${S.dogs.length}: ${BREEDS[d.breed].name}`;
  $('bgc').hidden = S.bg !== 'solid'; $('topOpt').hidden = d.top === 'none'; $('floatOpt').hidden = ['none', 'duck', 'melon'].includes(d.float); $('bottomOpt').hidden = d.bottom === 'none'; $('sleeve').hidden = d.top === 'tank'; $('me').hidden = !['dog', 'wear', 'gear', 'coat'].includes(tab); $('undo').disabled = !past.length;
  $('add').disabled = $('copy').disabled = S.dogs.length >= MAX; $('del').disabled = S.dogs.length < 2;
  $('scale').disabled = ['none', 'saddle', 'patch'].includes(d.pattern); $('seed').disabled = ['none', 'saddle', 'stripe', 'check', 'wave'].includes(d.pattern);
  $('textOpt').hidden = tab !== 'text' || !S.texts.length; $('addText').disabled = $('copyText').disabled = S.texts.length >= MAXT; $('copyText').hidden = $('delText').hidden = !S.texts.length;
  $('ink2Box').hidden = !['pop', 'double', 'fade'].includes(T.fx); $('plateBox').hidden = T.plate === 'none'; $('edgeBox').hidden = !T.edge; $('align').hidden = !T.t.includes('\n') || Math.abs(T.arc) >= 3; $('gapBox').hidden = !T.t.includes('\n');
  for (const k in PLACE) { $('p-' + k).hidden = !see.includes(k); $('w-' + k).value = S.place[k].w; $('o-' + k).textContent = `กว้างประมาณ ${Math.round(S.place[k].w * 54 / 496)} ซม.`; }
  $('cut').hidden = S.logo !== 'file'; $('pad').hidden = $('logoAt').hidden = S.logo === 'none'; $('ext').querySelector('[value=logo]').hidden = S.logo === 'none'; if (S.logo === 'none' && $('ext').value === 'logo') $('ext').value = '4500';
  save();
}
let kept = ''; // the logo picture is large, so it is stored only when it changes
const save = () => { try { const { logoSrc, ...rest } = S; localStorage.setItem(KEY, JSON.stringify(rest)); if (logoSrc !== kept) { kept = logoSrc; localStorage.setItem(KEY + '-logo', logoSrc); } } catch {} };
let lastKey = '', lastAt = 0;
function commit(next, key = '') { // dragging one control counts as a single undo step
  const now = Date.now(); if (!key || key !== lastKey || now - lastAt > 900) { past.push(S); if (past.length > 60) past.shift(); }
  lastKey = key; lastAt = now; S = next; render();
}
const AUTO = ['build', 'tall', 'face', 'earsK', 'muzzle', 'breed', 'view', 'hold', 'top', 'bottom', 'hat'], tidy = s => s.moved ? s : { ...s, dogs: line(s.dogs, s) };
const setDog = (patch, key) => { const hand = 'x' in patch || 'size' in patch, next = { ...S, moved: S.moved || hand, dogs: S.dogs.map((d, i) => i === S.sel ? { ...d, ...patch } : d) }; commit(AUTO.some(k => k in patch) ? tidy(next) : next, key && key + S.sel); };
const setSheet = (patch, key) => commit({ ...S, ...patch }, key);
// a group that grows stays inside the picture, and a single caption pushes the dogs over to make room
function fit(s, move) {
  const T = s.texts[s.tsel]; if (!T || !inked(T)) return s; const q = lettering(T, 'f'), a = Math.abs(T.rot) * Math.PI / 180, h = q.h * Math.cos(a) + q.w * Math.sin(a), m = s.frame === 'circle' ? 60 : 24;
  const ty = move || h > 1000 - m * 2 ? T.ty : Math.round(clamp(T.ty, h / 2 + m, 1000 - h / 2 - m));
  return { ...s, roomH: s.texts.length === 1 && !move ? Math.round(h) : s.roomH, texts: s.texts.map(t => t === T ? { ...T, ty } : t) };
}
const setText = (patch, key) => S.texts.length ? commit(fit({ ...S, show: 'art', texts: S.texts.map((T, i) => i === S.tsel ? { ...T, ...patch } : T) }, 'tx' in patch), key && key + 't' + S.tsel) : addText(patch);
const addText = (more = {}) => { if (S.texts.length >= MAXT) return; const n = S.texts.length, disc = S.frame === 'circle', at = n ? { ty: disc ? 190 : 110 + (n - 1) % 4 * 90 } : { ty: disc ? 860 : 908 }; commit(fit({ ...S, show: 'art', room: n ? S.room : 'bottom', texts: [...S.texts, { ...TEXT, ...at, ...more }], tsel: n }), 't' + 't' + n); };
const setPlace = (k, patch, key) => commit({ ...S, show: 'tee', psel: k, place: { ...S.place, [k]: { ...S.place[k], ...patch } } }, key && key + k);
// the big front print moves down to make room for a chest logo, unless it has been placed by hand
const withLogo = (s, kind) => ({ ...s, logo: kind, show: 'tee', psel: kind === 'none' ? s.psel : 'logo', place: kind !== 'none' && JSON.stringify(s.place.front) === JSON.stringify(PLACE.front) ? { ...s.place, front: { x: 500, y: 560, w: 420 } } : s.place });
const say = t => $('msg').textContent = t;

$('panel').addEventListener('click', e => {
  const b = e.target.closest('[role=radio]'); if (!b) return; const { k, v } = b.dataset, d = cur();
  if (k === 'breed') setDog({ breed: v, ...BREEDS[v].set });
  else if (k === 'coat') setDog({ base: COATS[v][1], second: COATS[v][2], third: COATS[v][3] });
  else if (k === 'outfit') setDog(wear(v, d));
  else if (k === 'top' || k === 'bottom') setDog({ ...(k === 'top' ? startTop(v) : startPants(v)), ...(v !== 'none' ? { view: 'up', ...(d.view !== 'up' ? { gear: 'none' } : {}) } : {}) });
  else if (k === 'look') { const { name, ...q } = LOOKS[v], { t, tx, ty, ts, gap, align, under, ...base } = TEXT; setText({ ...base, ...q }); }
  else if (k === 'logo') { if (v === 'file' && !S.logoSrc) $('logoFile').click(); else commit(withLogo(S, v)); }
  else if (k in TEXT) setText({ [k]: v });
  else if (k === 'side') setSheet({ side: v, show: 'tee' });
  else if (k === 'view') setDog({ view: v, ...(v !== 'up' ? { top: 'none', bottom: 'none', float: 'none' } : {}), ...(v === 'head' || v === 'sit' ? { hold: 'none' } : {}) });
  else if (k === 'hold') setDog({ hold: v, ...(v !== 'none' && (d.view === 'head' || d.view === 'sit') ? { view: 'up' } : {}) });
  else if (k === 'float') setDog({ float: v, ...(v !== 'none' ? { view: 'up' } : {}) });
  else if (k === 'glasses' && v === 'black') setDog({ glasses: v, glassColor: '#1b151b' });
  else if (k === 'style') commit(tidy({ ...S, style: v, dogs: S.dogs.map(q => ({ ...q, eyes: 'open', mouth: v === 'cute' ? 'smile' : 'laugh' })) }));
  else if (k === 'tee') setSheet({ tee: v, show: 'tee' });
  else if (k in SHEET) setSheet({ [k]: v });
  else setDog({ [k]: v });
});
$('panel').addEventListener('keydown', e => {
  const b = e.target.closest('[role=radio]'), d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!b || !d) return;
  e.preventDefault(); const a = [...b.parentNode.querySelectorAll('[role=radio]')]; a[(a.indexOf(b) + d + a.length) % a.length].focus();
});
const val = e => e.target.type === 'range' ? +e.target.value : e.target.value;
for (const k of DOGIN) box(k).addEventListener('input', e => (k === 'tall' ? body : setDog)({ [k]: val(e) }, k));
for (const k of SHEETIN) box(k).addEventListener('input', e => setSheet({ [k]: val(e) }, k));
// height and weight: applied as soon as both make sense, tidied when the field is left
const body = (patch, key) => { const d = cur(), q = { ...d, ...patch }; setDog({ ...patch, ...(S.moved && 'tall' in patch ? { size: clamp(Math.round(d.size * reach(q) / reach(d)), 200, 1100) } : {}) }, key); };
for (const k of ['hcm', 'kg']) {
  const use = v => { const d = cur(); if (v !== d[k]) body(figure(k === 'hcm' ? v : d.hcm, k === 'kg' ? v : d.kg), k); };
  $(k).addEventListener('input', e => { const v = e.target.valueAsNumber; if (v >= RANGE[k][0] && v <= RANGE[k][1]) use(v); });
  $(k).addEventListener('change', e => { const v = e.target.valueAsNumber; if (isFinite(v)) use(clamp(v, ...RANGE[k])); e.target.value = cur()[k]; });
}
$('plainBody').onclick = () => body({ hcm: 168, kg: 61, build: 0, face: 0, tall: 0, eyeK: 1, earsK: 1, muzzle: 0 });
$('flip').onclick = () => setDog({ flip: !cur().flip });
for (const k of TEXTIN) box(k).addEventListener('input', e => setText({ [k]: val(e) }, k));
$('edge').onclick = () => setText({ edge: !curText().edge });
$('addText').onclick = () => { addText(); $('t').focus(); };
$('copyText').onclick = () => { const T = curText(); addText({ ...T, ty: clamp(T.ty + (T.ty > 700 ? -120 : 120), 0, 1000), under: false }); };
$('delText').onclick = () => { const texts = S.texts.filter((_, i) => i !== S.tsel); commit({ ...S, texts, tsel: clamp(S.tsel, 0, Math.max(0, texts.length - 1)) }); };
$('spots').addEventListener('click', e => { const v = e.target.closest('button')?.dataset.at; if (!v) return; const disc = S.frame === 'circle'; commit(fit({ ...S, show: 'art', room: S.texts.length === 1 ? (v === 'mid' ? '' : v) : S.room, texts: S.texts.map((T, i) => i === S.tsel ? { ...T, tx: 500, ty: v === 'mid' ? 500 : v === 'top' ? (disc ? 150 : 90) : disc ? 860 : 908 } : T) })); });
// stacking order runs bottom to top; the dogs sit between the groups marked under and the rest
function lift(i, up) { const a = S.texts.slice(), T = a[i], j = i + (up ? 1 : -1); let to = i; if (up && T.under && !a[j]?.under) a[i] = { ...T, under: false }; else if (!up && !T.under && (i === 0 || a[j].under)) a[i] = { ...T, under: true }; else if (a[j]) { [a[i], a[j]] = [a[j], T]; to = j; } commit({ ...S, show: 'art', texts: a, tsel: to }); return to; }
$('layers').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const { pick, up, down } = b.dataset;
  if (pick !== undefined) { S = { ...S, tsel: +pick, show: 'art' }; lastKey = ''; render(); $('layers').querySelector(`[data-pick="${pick}"]`)?.focus({ preventScroll: true }); return; }
  const dir = up !== undefined, i = lift(+(up ?? down), dir), q = $('layers').querySelector(`[data-${dir ? 'up' : 'down'}="${i}"]`); (q?.disabled ? $('layers').querySelector(`[data-pick="${i}"]`) : q)?.focus({ preventScroll: true }); });

/* prints on the shirt */
for (const k in PLACE) { $('w-' + k).min = SPAN[k][0]; $('w-' + k).max = SPAN[k][1]; $('w-' + k).addEventListener('input', e => setPlace(k, { w: +e.target.value }, 'w')); }
$('logoAt').addEventListener('click', e => { const v = e.target.closest('button')?.dataset.at; if (v) setPlace('logo', { x: v === 'right' ? 369 : v === 'left' ? 631 : 500, y: PLACE.logo.y }); });
// arrow buttons move the logo one step per press, and keep moving while held
const nudge = b => { const [x, y] = b.dataset.d.split(','), p = S.place.logo; setPlace('logo', { x: clamp(p.x + x * 5, 100, 900), y: clamp(p.y + y * 5, 120, 940) }, 'nudge'); };
let held = 0, ran = false; const release = () => { clearTimeout(held); held = 0; };
$('pad').addEventListener('pointerdown', e => { const b = e.target.closest('button'); ran = false; release(); if (!b || e.button) return; const go = () => { ran = true; nudge(b); held = setTimeout(go, 70); }; held = setTimeout(go, 400); });
for (const n of ['pointerup', 'pointercancel', 'blur']) window.addEventListener(n, release);
$('pad').addEventListener('pointerleave', release); $('pad').addEventListener('contextmenu', e => e.preventDefault());
$('pad').addEventListener('click', e => { const b = e.target.closest('button'); if (b && !ran) nudge(b); ran = false; });
$('home').onclick = () => commit({ ...S, show: 'tee', place: { ...PLACE, ...(S.logo !== 'none' ? { front: { x: 500, y: 560, w: 420 } } : {}) } });
const redraw = async (src, edit) => { const im = new Image(); im.src = src; await im.decode(); const w = im.naturalWidth || 900, h = im.naturalHeight || 900, k = Math.min(900 / Math.max(w, h), w < 300 ? 900 / Math.max(w, h) : 1), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k)); const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0, c.width, c.height); edit?.(g, c.width, c.height); const png = c.toDataURL('image/png'); return png.length < 1.6e6 ? png : c.toDataURL('image/webp', .9); };
$('logoPick').onclick = () => $('logoFile').click();
$('logoFile').addEventListener('change', async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return; const url = URL.createObjectURL(f);
  try { const src = await redraw(url); commit(withLogo({ ...S, logoSrc: src }, 'file')); say('ใส่โลโก้แล้ว ลากบนเสื้อเพื่อย้ายที่ได้'); } catch { say('เปิดรูปนี้ไม่ได้ ลองใช้ไฟล์ PNG หรือ JPG'); } finally { URL.revokeObjectURL(url); }
});
$('cut').onclick = async () => { // clear near-white areas connected to the edge, so white inside the logo stays
  const src = await redraw(S.logoSrc, (g, w, h) => { const im = g.getImageData(0, 0, w, h), a = im.data, seen = new Uint8Array(w * h), q = []; const go = i => { if (seen[i]) return; seen[i] = 1; const o = i * 4; if (a[o + 3] < 20 || Math.min(a[o], a[o + 1], a[o + 2]) > 225) { a[o + 3] = 0; q.push(i); } };
    for (let x = 0; x < w; x++) { go(x); go((h - 1) * w + x); } for (let y = 0; y < h; y++) { go(y * w); go(y * w + w - 1); }
    while (q.length) { const i = q.pop(), x = i % w; if (x) go(i - 1); if (x < w - 1) go(i + 1); if (i >= w) go(i - w); if (i < w * (h - 1)) go(i + w); } g.putImageData(im, 0, 0); });
  commit({ ...S, logoSrc: src, show: 'tee' });
};
$('seed').onclick = () => setDog({ seed: cur().seed + 1 });
$('sticker').onclick = () => setSheet({ sticker: !S.sticker });
$('vArt').onclick = () => { S = { ...S, show: 'art' }; render(); };
$('vTee').onclick = () => { S = { ...S, show: 'tee' }; render(); };
$('undo').onclick = () => { if (past.length) { const last = past.pop(); S = { ...last, show: S.show }; lastKey = ''; render(); } };
const random = () => { const c = pick(COATS), b = pick(Object.keys(BREEDS)), own = Math.random() < .6, d = mk(b, own ? {} : { base: c[1], second: c[2], third: c[3], mark: pick(['cheek', 'blaze', 'chest', 'none']), pattern: pick(Object.keys(PATTERNS)) });
  return { ...d, seed: 1 + Math.floor(Math.random() * 999), mouth: S.style === 'cute' ? 'smile' : 'laugh', eyes: pick(['open', 'open', 'happy', 'wink']), ...wear(pick(Object.keys(OUTFITS).slice(1)), { hold: pick(Object.keys(OPT.hold)) }), ...(Math.random() < .25 ? { glasses: pick(Object.keys(OPT.glasses)) } : {}) }; };
$('rand').onclick = () => { const { x, y, size, hcm, kg, build, face, tall, eyeK, earsK, muzzle, ...q } = random(); setDog(q); };
const list = (dogs, sel) => commit({ ...S, show: 'art', moved: false, dogs: line(dogs, S), sel });
$('add').onclick = () => { if (S.dogs.length < MAX) list([...S.dogs, random()], S.dogs.length); };
$('copy').onclick = () => { if (S.dogs.length < MAX) list([...S.dogs, { ...cur() }], S.dogs.length); };
$('del').onclick = () => { if (S.dogs.length > 1) list(S.dogs.filter((_, i) => i !== S.sel), Math.max(0, S.sel - 1)); };
$('tidy').onclick = () => list(S.dogs, S.sel);
$('dress').onclick = () => { const a = Object.keys(OUTFITS).slice(1).sort(() => Math.random() - .5); commit(tidy({ ...S, dogs: S.dogs.map((d, i) => ({ ...d, ...wear(a[i % a.length], d) })) })); };
$('dogs').addEventListener('click', e => { const b = e.target.closest('.chip'); if (!b) return; S = { ...S, sel: +b.dataset.i }; lastKey = ''; render(); $('dogs').children[S.sel]?.focus({ preventScroll: true }); });

/* drag dogs, text groups and shirt prints; the round grip resizes; arrow keys move the selected one */
let drag = null;
const HAND = {
  dog: { all: () => $('art').querySelectorAll(`[data-dog="${S.sel}"]`), zoom: () => stage(S).k, move: (d, dx, dy) => ({ ...d, x: clamp(d.x + dx, 0, 1000), y: clamp(d.y + dy, 300, 1000) }), put: d => ({ moved: true, dogs: S.dogs.map((q, i) => i === S.sel ? d : q) }), show: d => spot(d) },
  text: { all: () => $('art').querySelectorAll(`[data-text="${S.tsel}"]`), move: (d, dx, dy) => { const x = clamp(d.tx + dx, 0, 1000); return { ...d, tx: Math.abs(x - 500) < 10 ? 500 : x, ty: clamp(d.ty + dy, 0, 1000) }; }, size: (d, k) => ({ ...d, ts: Math.round(clamp(d.ts * k, 20, 400)) }), put: d => ({ texts: S.texts.map((q, i) => i === S.tsel ? d : q) }), show: (d, from) => textSpot(d, d.ts / from.ts), at: d => [d.tx, d.ty] },
  print: { all: () => $('art').querySelectorAll(`[data-print="${S.psel}"]`), move: (d, dx, dy) => { const x = clamp(d.x + dx, 100, 900); return { ...d, x: Math.abs(x - 500) < 8 ? 500 : x, y: clamp(d.y + dy, 120, 940) }; }, size: (d, k) => ({ ...d, w: Math.round(clamp(d.w * k, ...SPAN[S.psel])) }), put: d => ({ place: { ...S.place, [S.psel]: d } }), show: d => printSpot(d) }
};
$('zoom').innerHTML = '<option hidden></option>' + ZOOMS.map(z => `<option value="${z * 100}">${z * 100}%</option>`).join('');
$('zoom').onchange = e => lens(e.target.value / 100);
const step = d => lens(d > 0 ? ZOOMS.find(z => z > look.z + .01) || 8 : ZOOMS.findLast(z => z < look.z - .01) || .5);
$('zIn').onclick = () => step(1); $('zOut').onclick = () => step(-1);
$('art').addEventListener('wheel', e => { e.preventDefault(); if (!drag) lensAt(look.z * Math.exp(-clamp(e.deltaY * (e.deltaMode ? 30 : 1), -120, 120) * (e.ctrlKey ? .01 : .002)), e.clientX, e.clientY); }, { passive: false });
lens(1);
/* two fingers pinch and pan; one finger or the mouse on an empty spot pans */
const touch = new Map(); let pinch = null;
const spread = () => { const [a, b] = [...touch.values()]; return { x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2, d: Math.max(20, Math.hypot(a[0] - b[0], a[1] - b[1])) }; };
$('art').addEventListener('pointerdown', e => {
  if (e.button) return; if (e.isPrimary) touch.clear(); touch.set(e.pointerId, [e.clientX, e.clientY]);
  if (touch.size === 2) { if (drag) { S = drag.before; drag = null; lastKey = ''; render(); } pinch = spread(); try { for (const id of touch.keys()) $('art').setPointerCapture(id); } catch {} e.stopImmediatePropagation(); }
  else if (touch.size > 2) e.stopImmediatePropagation();
  else if (!e.target.closest('[data-dog],[data-text],[data-print]')) try { $('art').setPointerCapture(e.pointerId); } catch {}
});
$('art').addEventListener('pointermove', e => {
  const was = touch.get(e.pointerId); if (!was) return; touch.set(e.pointerId, [e.clientX, e.clientY]);
  if (touch.size === 2 && pinch) { const n = spread(), u = per(); lens(look.z, look.x - (n.x - pinch.x) * u, look.y - (n.y - pinch.y) * u); lensAt(look.z * n.d / pinch.d, n.x, n.y); pinch = n; }
  else if (touch.size === 1 && !drag && !pinch) { const u = per(); lens(look.z, look.x - (e.clientX - was[0]) * u, look.y - (e.clientY - was[1]) * u); }
});
for (const k of ['pointerup', 'pointercancel']) $('art').addEventListener(k, e => { touch.delete(e.pointerId); if (!touch.size) pinch = null; });
$('art').addEventListener('pointerdown', e => {
  const g = e.target.closest('[data-dog],[data-text],[data-print]'); if (!g || e.button || drag) return; e.preventDefault(); $('art').focus({ preventScroll: true });
  const { dog, text, print, zoom } = g.dataset, kind = dog !== undefined ? 'dog' : text !== undefined ? 'text' : 'print', grip = !!e.target.closest('[data-grip]'), q = g.getCTM && g.getScreenCTM(), before = S;
  if (kind === 'dog' && +dog !== S.sel) { S = { ...S, sel: +dog }; lastKey = ''; render(); }
  if (kind === 'text') { const same = +text === S.tsel; S = { ...S, tsel: +text }; if (tab !== 'text') open('text'); else if (!same) { lastKey = ''; render(); } }
  if (kind === 'print' && print !== S.psel) { S = { ...S, psel: print }; render(); }
  drag = { id: e.pointerId, kind, grip, x: e.clientX, y: e.clientY, cx: q.e, cy: q.f, zoom: +zoom || 1, from: kind === 'dog' ? S.dogs[S.sel] : kind === 'text' ? S.texts[S.tsel] : S.place[S.psel], before: { ...before, sel: S.sel, tsel: S.tsel, psel: S.psel }, moved: false };
  try { $('art').setPointerCapture(e.pointerId); } catch {}
});
$('art').addEventListener('pointermove', e => {
  if (!drag || e.pointerId !== drag.id) return; const H = HAND[drag.kind], k = per() / (H.zoom?.() || drag.zoom), dx = (e.clientX - drag.x) * k, dy = (e.clientY - drag.y) * k;
  if (!drag.moved && Math.hypot(dx, dy) < 8) return; drag.moved = true;
  const d = drag.grip ? H.size(drag.from, Math.hypot(e.clientX - drag.cx, e.clientY - drag.cy) / Math.max(8, Math.hypot(drag.x - drag.cx, drag.y - drag.cy))) : H.move(drag.from, dx, dy);
  S = { ...S, ...H.put(d) }; H.all().forEach(n => n.setAttribute('transform', H.show(d, drag.from)));
});
const drop = e => { if (!drag || e.pointerId !== drag.id) return; if (drag.moved) { past.push(drag.before); if (past.length > 60) past.shift(); lastKey = ''; render(); } drag = null; };
$('art').addEventListener('pointerup', drop); $('art').addEventListener('pointercancel', drop);
$('art').addEventListener('keydown', e => {
  const m = { ArrowLeft: [-10, 0], ArrowRight: [10, 0], ArrowUp: [0, -10], ArrowDown: [0, 10] }[e.key]; if (!m) return; e.preventDefault();
  if (S.show === 'tee') { const p = S.place[S.psel]; setPlace(S.psel, { x: clamp(p.x + m[0], 100, 900), y: clamp(p.y + m[1], 120, 940) }, 'move'); }
  else if (tab === 'text' && S.texts.length) { const T = curText(); setText({ tx: clamp(T.tx + m[0], 0, 1000), ty: clamp(T.ty + m[1], 0, 1000) }, 'move'); }
  else { const d = cur(); setDog({ x: clamp(d.x + m[0], 0, 1000), y: clamp(d.y + m[1], 300, 1000) }, 'move'); }
});

/* ---------- export ---------- */
const file = (s, mock) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000" width="1000" height="1000">${s.texts.some(inked) ? `<style>${fontCss(s.texts)}</style>` : ''}${mock === 'logo' ? logoArt(s) : mock ? `<rect width="1000" height="1000" fill="#96bbce"/>${tee(s)}` : art(s)}</svg>`;
async function png(s, px, mock) {
  const url = URL.createObjectURL(new Blob([file(s, mock).replace('width="1000" height="1000">', `width="${px}" height="${px}">`)], { type: 'image/svg+xml' }));
  try {
    const im = new Image(); im.src = url; await im.decode();
    if (s.texts.some(inked)) await new Promise(r => setTimeout(r, 250)); // some browsers finish the embedded font late
    const c = document.createElement('canvas'); c.width = c.height = px; c.getContext('2d').drawImage(im, 0, 0, px, px);
    const b = await new Promise(r => c.toBlob(r, 'image/png')); c.width = c.height = 0;
    if (!b) throw new Error('canvas');
    return await dpi(b, 300);
  } finally { URL.revokeObjectURL(url); }
}
async function dpi(blob, n) { // add a pHYs chunk after IHDR so print software opens it at real size
  const a = new Uint8Array(await blob.arrayBuffer()), p = new Uint8Array(21), v = new DataView(p.buffer), m = Math.round(n / .0254);
  v.setUint32(0, 9); p.set([112, 72, 89, 115], 4); v.setUint32(8, m); v.setUint32(12, m); p[16] = 1;
  let c = -1; for (let i = 4; i < 17; i++) { c ^= p[i]; for (let k = 0; k < 8; k++) c = c & 1 ? (c >>> 1) ^ 0xedb88320 : c >>> 1; }
  v.setUint32(17, (c ^ -1) >>> 0); return new Blob([a.subarray(0, 33), p, a.subarray(33)], { type: 'image/png' });
}
$('save').onclick = async () => {
  const s = S, z = $('ext').value, mock = z === 'mock' || z === 'logo' ? z : '', px = mock === 'logo' ? 1200 : mock ? 2000 : +z, name = `${mock === 'logo' ? 'logo' : mock ? 'shirt' : 'dogs'}-${s.style}-${s.bg}`;
  $('save').disabled = true; say('กำลังสร้างไฟล์');
  try {
    const data = z === 'svg' ? new Blob([file(s)], { type: 'image/svg+xml' }) : await png(s, px, mock), filename = name + (z === 'svg' ? '.svg' : `-${px}px.png`);
    if (dl) await dl.save({ filename, data });
    else { const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(data), download: filename }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); }
    say(`ส่งไฟล์ ${filename} ให้เบราว์เซอร์แล้ว`);
  } catch (e) { say(e?.message === 'canvas' || e?.name === 'EncodingError' ? 'เครื่องนี้สร้างไฟล์ใหญ่ขนาดนี้ไม่ไหว ลองเลือกขนาดเล็กลงหรือ SVG' : 'ยังไม่ได้บันทึกไฟล์ กดบันทึกอีกครั้งได้เลย'); }
  $('save').disabled = false;
};

/* ---------- categories ---------- */
$('tabs').innerHTML = Object.entries(TABS).map(([v, n]) => `<button type="button" role="tab" id="tab-${v}" data-tab="${v}" aria-controls="body">${n}</button>`).join('');
function open(v, focus) { tab = v; document.querySelectorAll('[data-in]').forEach(s => s.hidden = s.dataset.in !== v); document.querySelectorAll('[role=tab]').forEach(b => { const on = b.dataset.tab === v; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; if (on && focus) b.focus(); }); if (!drag) $('body').scrollTop = 0; try { localStorage.setItem(KEY + '-tab', v); } catch {} if (v === 'print' && S.show !== 'tee') S = { ...S, show: 'tee' }; else if (v !== 'print' && S.show === 'tee') S = { ...S, show: 'art' }; render(); }
$('tabs').addEventListener('click', e => { const b = e.target.closest('[role=tab]'); if (b) open(b.dataset.tab); });
$('tabs').addEventListener('keydown', e => { const m = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (!m) return; e.preventDefault(); const a = Object.keys(TABS); open(a[(a.indexOf(tab) + m + a.length) % a.length], true); });

/* ---------- start ---------- */
const start = d => { let v = d?.S; if (!v) try { v = JSON.parse(localStorage.getItem(KEY)); kept = localStorage.getItem(KEY + '-logo') || ''; if (v) v.logoSrc = kept; } catch {} S = load(v); let t = 'wear'; try { t = localStorage.getItem(KEY + '-tab') || t; } catch {} open(Object.hasOwn(TABS, t) ? t : 'wear'); };
start(window.claude?.hot?.data);
window.claude?.hot?.ready?.(d => d?.S && start(d));
window.claude?.hot?.snapshot?.(() => ({ S }));
Promise.all(Object.values(FONTS).map(f => document.fonts?.load(`${f.weight} 40px ${f.family}`, 'กA'))).then(() => { delete seen.look; render(); }, () => {});
if (window.claude?.use) { // hosted page: saving goes through the host
  $('save').disabled = true;
  window.claude.use('downloads').then(d => { dl = d; $('save').disabled = !d; if (!d) say('หน้านี้เปิดให้บันทึกไฟล์เฉพาะคนในองค์กรของเจ้าของ'); });
}
}
