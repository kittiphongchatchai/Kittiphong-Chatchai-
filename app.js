{
const $ = i => document.getElementById(i), KEY = 'dog-print-v1', MAX = 6;
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), pick = a => a[Math.floor(Math.random() * a.length)];
const COATS = [['แดงชิบะ', '#e2893f', '#f7eedd', '#7a3b22'], ['ดำแทน', '#3a2c35', '#dc9a5c', '#8b4a2f'], ['ครีม', '#f0dcb4', '#fffaf0', '#c98f55'], ['ช็อกโกแลต', '#8e4a2c', '#e2a061', '#4b2420'], ['เทาหมอก', '#7c8496', '#f6f3ec', '#3d4152'], ['ขาวดำ', '#fbf5ea', '#ffffff', '#33232b'], ['ทองทราย', '#e8b260', '#f8e2b2', '#b06f2c'], ['ฟ้าทะเล', '#5f9dbb', '#eef6f4', '#28506b'], ['ชมพูพีช', '#ef9f93', '#fff0e2', '#b44f5c'], ['เขียวมัทฉะ', '#93a866', '#f6f1d8', '#4f6638']];
const TEES = [['ขาว', '#fbf9f4'], ['ครีม', '#ecdcbd'], ['ดำ', '#2b272d'], ['กรม', '#2c3d5c'], ['ส้มอิฐ', '#b9573a'], ['เขียวขี้ม้า', '#6a7350']];
const OPT = {
  mark: MARKS, eyes: { happy: 'ยิ้มตาหยี', open: 'ตากลม', wink: 'ขยิบตา' }, mouth: { laugh: 'อ้าปากยิ้ม', smile: 'ยิ้มปิดปาก' },
  gear: { collar: 'ปลอกคอ', bandana: 'ผ้าพันคอ', none: 'ไม่ใส่' },
  hold: { none: 'มือว่าง', map: 'แผนที่', dumbbell: 'ดัมเบล', wrench: 'ประแจ', meter: 'มัลติมิเตอร์', tablet: 'แท็บเล็ต', plan: 'แบบแปลน', camera: 'กล้อง', beer: 'แก้วเบียร์', tea: 'ชาไทย', ice: 'ไอศกรีม', flower: 'ดอกไม้', bone: 'กระดูก' },
  glasses: { none: 'ไม่ใส่', sun: 'กันแดด', round: 'กลม', square: 'เหลี่ยม', safety: 'นิรภัย', heart: 'หัวใจ' }, sleeve: { short: 'แขนสั้น', long: 'แขนยาว' },
  side: { front: 'ด้านหน้า', chest: 'อกซ้าย', back: 'ด้านหลัง', both: 'อกซ้ายและหลัง' },
  hat: { none: 'ไม่ใส่', cap: 'หมวกแก๊ป', straw: 'หมวกสาน', crown: 'มงกุฎ', chef: 'หมวกเชฟ', police: 'หมวกตำรวจ', helmet: 'หมวกนิรภัย' },
  textPos: { top: 'ด้านบน', bottom: 'ด้านล่าง' }, frame: { full: 'เต็มภาพ', circle: 'วงกลม' }, show: { art: 1, tee: 1 }
};
const POSES = { up: 'ยืนสองขา', stand: 'ยืนสี่ขา', sit: 'นั่ง', full: 'วิ่ง', head: 'เฉพาะหัว' };
const TABS = { scene: 'ฉาก', dog: 'ตัวหมา', wear: 'ชุด', gear: 'อุปกรณ์', coat: 'สีขน', text: 'ข้อความ', print: 'เสื้อ' };
const LISTS = { ...OPT, view: POSES, style: STYLES, top: TOPS, bottom: PANTS, topPat: FABRICS, bottomPat: FABRICS, font: FONTS, breed: BREEDS, pattern: PATTERNS, bg: SCENES };
const DOG = { breed: 'shiba', ...BREEDS.shiba.set, view: 'up', hold: 'none', hat: 'none', glasses: 'none', glassColor: '#3a2c35', top: 'none', topColor: '#d5584a', topInk: '#fff3d6', topPat: 'none', sleeve: 'short', bottom: 'none', bottomColor: '#4c6f95', bottomInk: '#a9c3d6', bottomPat: 'none', scale: 1, seed: 1, eyes: 'open', mouth: 'laugh', gear: 'collar', gearColor: '#c8402f', flip: false, x: 500, y: 890, size: 800 };
const SHEET = { style: 'ink', line: 1, bg: 'beach', bgColor: '#96bbce', frame: 'full', sticker: false, text: '', textColor: '#2a1821', textPos: 'bottom', font: 'mitr', edge: true, edgeColor: '#fffaf0', side: 'front', tee: '#fbf9f4', show: 'art', sel: 0, moved: false };
const wear = (f, d) => { const q = lookOf(f), given = Object.values(OUTFITS).some(z => z.hold && z.hold === d?.hold); return f === 'none' ? { top: 'none', bottom: 'none', hat: 'none' } : { ...q, gear: 'none', view: 'up', hold: q.hold || (given ? 'none' : d?.hold || 'none') }; };
const dressed = d => d.top !== 'none' || d.bottom !== 'none';
const mk = (breed, more = {}) => ({ ...DOG, breed, ...BREEDS[breed].set, ...more });
let S, past = [], dl = null;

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
    const q = merge(DOG, d); return { ...q, x: clamp(q.x, 0, 1000), y: clamp(q.y, 300, 1000), size: clamp(q.size, 200, 1100) }; });
  if (!dogs.length) return START;
  const s = merge(SHEET, sheet); const q = { ...s, sel: clamp(s.sel | 0, 0, dogs.length - 1), dogs }; return Array.isArray(v.dogs) ? q : { ...q, dogs: line(dogs, q) };
}

/* ---------- artwork ---------- */
const memo = new Map();
function sprite(d, s) { // one dog in a 1000 x 1000 box, standing on its lower edge
  const { x, y, size, ...look } = d, key = JSON.stringify([look, s.style, s.line, s.sticker, s.bg === 'sakura' && s.style === 'real']);
  if (!memo.has(key)) { if (memo.size > 40) memo.delete(memo.keys().next().value); const q = drawDog({ ...look, style: s.style, line: s.line, sticker: s.sticker, dapple: s.bg === 'sakura' && s.style === 'real', area: [0, 0, 1000, 1000], ground: true }); if (d.flip) [q.left, q.right] = [1000 - q.right, 1000 - q.left]; memo.set(key, q); }
  return memo.get(key);
}
const spot = d => `translate(${(d.x - d.size / 2).toFixed(1)} ${(d.y - d.size).toFixed(1)}) scale(${(d.size / 1000).toFixed(4)})`;
const stage = s => { const t = !!s.text.trim(), up = s.textPos === 'top', k = (s.frame === 'circle' ? .8 : 1) * (t ? .86 : 1); return { k, x: 500 - 500 * k, y: t ? (up ? 1000 - 1000 * k - (s.frame === 'circle' ? 70 : 0) : s.frame === 'circle' ? 60 : -6) : 500 - 500 * k }; };
const shadow = (q, c) => `<path d="M${q.left - 10} 992C${q.left + 60} 966 ${q.right - 80} 966 ${q.right + 20} 984C${q.right + 60} 1000 ${q.right - 60} 1022 ${(q.left + q.right) / 2} 1024C${q.left + 40} 1024 ${q.left - 50} 1012 ${q.left - 10} 992Z" fill="${c}"/>`;
const meter = document.createElement('canvas').getContext('2d');
function art(s, edit) {
  const t = s.text.trim(), up = s.textPos === 'top', circle = s.frame === 'circle', G = stage(s), sh = SHADOWS[s.bg];
  let b = drawScene(s);
  if (circle && b) b = `<defs><clipPath id="disc"><circle cx="500" cy="500" r="480"/></clipPath></defs><g clip-path="url(#disc)">${b}</g><circle cx="500" cy="500" r="480" fill="none" stroke="${INK}" stroke-width="${9 * s.line}"/>`;
  const order = s.dogs.map((d, i) => [d, i]).sort((a, z) => a[0].y - z[0].y);
  const dogs = order.map(([d, i]) => { const q = sprite(d, s); return `<g${edit ? ` data-dog="${i}"` : ''} transform="${spot(d)}">${sh && d.view !== 'head' ? shadow(q, sh) : ''}${q.svg}${edit && i === s.sel && s.dogs.length > 1 ? `<rect x="${q.left - 20}" y="${q.top - 20}" width="${q.right - q.left + 40}" height="${q.foot - q.top + 50}" rx="30" fill="none" stroke="#fff" stroke-width="${7000 / d.size}"/><rect x="${q.left - 20}" y="${q.top - 20}" width="${q.right - q.left + 40}" height="${q.foot - q.top + 50}" rx="30" fill="none" stroke="#c8402f" stroke-width="${4000 / d.size}" stroke-dasharray="26 18"/>` : ''}</g>`; }).join('');
  let w = '';
  if (t) {
    const F = FONTS[s.font]; meter.font = `${F.weight} 100px ${F.family}`; const max = circle ? 560 : 880, size = Math.min(120, max / Math.max(1, meter.measureText(t).width) * 100), y = (up ? (circle ? 150 : 90) : circle ? 860 : 908) + size * .3;
    w = `<text x="500" y="${y.toFixed(1)}" text-anchor="middle" font-family="${F.family}" font-weight="${F.weight}" font-size="${size.toFixed(1)}" fill="${s.textColor}"${s.edge ? ` stroke="${s.edgeColor}" stroke-width="${(size * .16).toFixed(1)}" stroke-linejoin="round" paint-order="stroke"` : ''}>${esc(t)}</text>`;
  }
  return `${b}<g transform="translate(${G.x.toFixed(1)} ${G.y.toFixed(1)}) scale(${G.k.toFixed(3)})">${dogs}</g>${w}`;
}
function shirtSide(s, back, x, y, w, id) { // one side of the shirt with the artwork at x, y
  const c = s.tee, dark = lum(c) < .2, ln = dark ? '#120d13' : INK;
  const d = `M362 96C410 ${back ? 112 : 128} 590 ${back ? 112 : 128} 638 96L742 138C790 158 822 190 846 244L926 424L790 486L748 400V948C600 972 400 972 252 948V400L210 486L74 424L154 244C178 190 210 158 258 138Z`;
  const neck = back ? `<path d="M362 96C410 112 590 112 638 96C600 136 400 136 362 96Z" fill="${c}" stroke="${ln}" stroke-width="7" stroke-linejoin="round"/>` : `<path d="M362 96C400 178 600 178 638 96C590 128 410 128 362 96Z" fill="${c}" stroke="${ln}" stroke-width="7" stroke-linejoin="round"/><path d="M362 96C410 128 590 128 638 96C590 112 410 112 362 96Z" fill="#2c1a3a" opacity=".45"/>`;
  return `<defs><clipPath id="${id}"><path d="${d}"/></clipPath></defs><ellipse cx="500" cy="966" rx="300" ry="18" fill="#5f86a0"/><path d="${d}" fill="${c}" stroke="${ln}" stroke-width="9" stroke-linejoin="round"/>
  <g clip-path="url(#${id})"><path d="M748 400C716 470 722 580 690 700C676 800 690 900 650 980H748ZM846 244L926 424L790 486L752 400C790 380 830 320 846 244ZM74 424L210 486L236 430C180 430 120 410 90 390Z" fill="#2c1a3a" opacity="${dark ? .38 : .17}"/></g>
  <path d="M252 404C256 350 250 300 238 262M748 404C744 350 750 300 762 262" fill="none" stroke="${ln}" stroke-width="5" stroke-linecap="round"/>${neck}<svg x="${x}" y="${y}" width="${w}" height="${w}" viewBox="0 0 1000 1000">${art(s)}</svg>`;
}
function tee(s) {
  const chest = id => shirtSide(s, false, 556, 232, 150, id), back = id => shirtSide(s, true, 280, 190, 440, id);
  if (s.side === 'chest') return chest('shirt');
  if (s.side === 'back') return back('shirt');
  if (s.side === 'both') return `<g transform="translate(-10 230) scale(.52)">${chest('shirt')}</g><g transform="translate(490 230) scale(.52)">${back('shirt2')}</g>`;
  return shirtSide(s, false, 290, 236, 420, 'shirt');
}

// Rows from back to front as [how many, standing line, size]. Each row is spread by what is really drawn, props and tails included.
const ROWS = { 1: [[1, 890, 800]], 2: [[2, 890, 680]], 3: [[3, 890, 530]], 4: [[2, 780, 480], [2, 900, 500]], 5: [[2, 745, 440], [3, 905, 440]], 6: [[3, 745, 420], [3, 910, 420]] };
function line(dogs, s) {
  const out = dogs.slice(), n = dogs.length, rows = ROWS[n], two = rows.length > 1, slots = rows.map(() => []);
  dogs.forEach((_, i) => { const r = !two ? 0 : n === 4 ? (i % 2 ? 0 : 1) : i % 2 && slots[0].length < rows[0][0] ? 0 : slots[1].length < rows[1][0] ? 1 : 0; slots[r].push(i); });
  rows.forEach(([, y, size], r) => {
    const a = slots[r], q = a.map(i => sprite(dogs[i], s)), pad = two && r === 0 && a.length === 2 ? 130 : 35, W = q.map(b => b.right - b.left), k = Math.min(size / 1000, ...W.map(w => (1000 - pad * 2) / w)), m = a.length;
    const gap = m === 1 ? 0 : (1000 - pad * 2 - W.reduce((p, w) => p + w * k, 0)) / (m - 1); let at = m === 1 ? 500 - W[0] * k / 2 : pad;
    a.forEach((i, j) => { const c = at + W[j] * k / 2, z = k * 1000; at += W[j] * k + gap; out[i] = { ...dogs[i], size: Math.round(z), y, x: Math.round(c - ((q[j].left + q[j].right) / 2 - 500) * k) }; });
  });
  return out;
}
const START = { ...SHEET, dogs: line([mk('shiba', { ...wear('beach'), hold: 'beer' }), mk('corgi', wear('engineer')), mk('pom', wear('travel'))], SHEET) };

/* ---------- controls ---------- */
const svg = inner => `<svg viewBox="0 0 1000 1000" aria-hidden="true">${inner}</svg>`;
const radio = (k, v, body, cls = '', label = '') => `<button type="button" role="radio" data-k="${k}" data-v="${v}"${cls ? ` class="${cls}"` : ''}${label ? ` aria-label="${label}" title="${label}"` : ''}>${body}</button>`;
const small = { line: 1.5, gear: 'none', hold: 'none', hat: 'none', area: [30, 30, 940, 940] };
const thumb = o => svg(drawDog({ ...DOG, ...small, ...o }).svg);
const only = (k, v) => v === 'none' ? '<circle cx="500" cy="500" r="230" fill="none" stroke="currentColor" stroke-width="44"/><path d="M340 660L660 340" stroke="currentColor" stroke-width="44"/>' : drawItem(k, v, '#c8402f');
for (const k of ['hold', 'hat', 'glasses']) $(k).innerHTML = Object.entries(OPT[k]).map(([v, n]) => radio(k, v, svg(only(k, v)) + n)).join('');
for (const k of ['mark', 'eyes', 'mouth', 'gear', 'textPos', 'frame', 'sleeve', 'side']) $(k).innerHTML = Object.entries(OPT[k]).map(([v, n]) => radio(k, v, n)).join('');
$('style').innerHTML = Object.entries(STYLES).map(([v, n]) => radio('style', v, svg(drawDog({ ...DOG, ...small, view: 'stand', style: v, line: 1.2, mouth: v === 'cute' ? 'smile' : 'laugh' }).svg) + n)).join('');
$('font').innerHTML = Object.entries(FONTS).map(([v, f]) => radio('font', v, `<span style="font:${f.weight} 21px/1.3 ${f.family}">${f.name} Dog</span>`)).join('');
$('ink').innerHTML = ['#2a1821', '#fffaf0', '#c8402f', '#e2893f', '#f2b632', '#5d7445', '#2f6f8f', '#33476a', '#d987a2'].map(c => radio('textColor', c, '', 'sw', 'สี ' + c)).join('');
$('ink').querySelectorAll('button').forEach(b => b.style.background = b.dataset.v);
$('tee').innerHTML = TEES.map(([n, c]) => radio('tee', c, '', 'sw', 'เสื้อ' + n)).join('');
$('tee').querySelectorAll('button').forEach(b => b.style.background = b.dataset.v);
$('coat').innerHTML = COATS.map(([n, a, b, c], i) => radio('coat', i, `<svg viewBox="0 0 40 40" width="40" height="40" aria-hidden="true"><path fill="${a}" d="M0 0h40v40H0z"/><path fill="${b}" d="M0 24Q20 14 40 24V40H0z"/><circle cx="27" cy="11" r="6" fill="${c}"/></svg>`, 'sw', n)).join('');
// scene previews are pictures, so their many shapes are painted once
$('bg').innerHTML = Object.entries(SCENES).map(([v, q]) => radio('bg', v, (v === 'none' ? svg(only('hat', 'none')) : `<img alt="" src="data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000">${v === 'solid' ? '<rect width="1000" height="1000" fill="#96bbce"/><path d="M0 1000L1000 0V1000Z" fill="#e2893f"/>' : q.draw(SHEET)}</svg>`)}">`) + q.name)).join('');
const cur = () => S.dogs[S.sel], seen = {};
function once(id, key, make) { if (seen[id] === key) return; seen[id] = key; const f = document.activeElement?.closest?.('#' + id) ? document.activeElement.dataset : null; $(id).innerHTML = make(); if (f) $(id).querySelector(`[data-v="${f.v}"]`)?.focus({ preventScroll: true }); }
let tab = 'scene';
const swatch = (kind, a, b) => `<svg viewBox="40 400 240 240" aria-hidden="true"><path d="M0 300h680v500H0z" fill="${a}"/>${fabric(kind, b)}</svg>`;
function pickers() { // only the open category is drawn
  const d = cur(), coat = { breed: d.breed, base: d.base, second: d.second, third: d.third, mark: d.mark, pattern: d.pattern }, face = { mouth: S.style === 'cute' ? 'smile' : 'laugh' }, k = JSON.stringify([coat, S.style]), bare = { hold: 'none', hat: 'none', glasses: 'none' };
  if (tab === 'dog') {
    once('breed', S.style, () => Object.entries(BREEDS).map(([v, b]) => radio('breed', v, thumb({ breed: v, ...b.set, ...face, view: 'head', style: S.style }) + b.name)).join(''));
    once('view', k, () => Object.entries(POSES).map(([v, n]) => radio('view', v, thumb({ ...coat, ...face, view: v, style: S.style }) + n)).join(''));
  }
  if (tab === 'wear') {
    once('outfit', k, () => Object.entries(OUTFITS).map(([v, q]) => radio('outfit', v, thumb({ ...coat, ...face, ...wear(v), view: 'up', style: S.style }) + q.name)).join(''));
    once('top', k, () => Object.entries(TOPS).map(([v, q]) => radio('top', v, thumb({ ...coat, ...face, ...bare, ...startTop(v), view: 'up', style: S.style }) + q.name)).join(''));
    once('bottom', k, () => Object.entries(PANTS).map(([v, q]) => radio('bottom', v, thumb({ ...coat, ...face, ...bare, ...startPants(v), view: 'up', style: S.style }) + q.name)).join(''));
    once('topPat', d.topColor + d.topInk, () => Object.entries(FABRICS).map(([v, n]) => radio('topPat', v, swatch(v, d.topColor, d.topInk) + n)).join(''));
    once('bottomPat', d.bottomColor + d.bottomInk, () => Object.entries(FABRICS).map(([v, n]) => radio('bottomPat', v, swatch(v, d.bottomColor, d.bottomInk) + n)).join(''));
  }
  if (tab === 'coat') once('pattern', [d.base, d.second, d.third].join(), () => Object.entries(PATTERNS).map(([v, n]) => radio('pattern', v, thumb({ base: d.base, second: d.second, third: d.third, pattern: v, view: 'full', style: 'ink' }) + n)).join(''));
}
function chips() {
  $('dogs').innerHTML = S.dogs.map((d, i) => `<button type="button" class="chip" data-i="${i}" aria-pressed="${i === S.sel}" aria-label="เลือกหมาตัวที่ ${i + 1} ${BREEDS[d.breed].name}">${thumb({ breed: d.breed, base: d.base, second: d.second, third: d.third, mark: d.mark, pattern: d.pattern, hat: d.hat, glasses: d.glasses, glassColor: d.glassColor, gearColor: d.gearColor, view: 'head', style: S.style, mouth: d.mouth, eyes: d.eyes })}</button>`).join('');
}
// inputs whose name is also a picker's id carry an In suffix
const box = k => $(k + 'In') || $(k);
const DOGIN = ['base', 'second', 'third', 'gearColor', 'glassColor', 'topColor', 'topInk', 'bottomColor', 'bottomInk', 'scale', 'size'], SHEETIN = ['bgColor', 'textColor', 'edgeColor', 'tee', 'line', 'text'];
function paint() {
  const back = S.bg !== 'none' && S.frame === 'full';
  $('art').innerHTML = `<svg viewBox="0 0 1000 1000">${S.show === 'tee' ? tee(S) : (S.bg === 'none' ? '<defs><pattern id="chk" width="50" height="50" patternUnits="userSpaceOnUse"><path d="M0 0h50v50H0z" fill="#dfeaed"/><path d="M0 0h25v25H0zM25 25h25v25H25z" fill="#cbdde3"/></pattern></defs><rect width="1000" height="1000" rx="24" fill="url(#chk)"/>' : '') + (back ? `<defs><clipPath id="frame"><rect x="4" y="4" width="992" height="992" rx="28"/></clipPath></defs><g clip-path="url(#frame)">${art(S, true)}</g><rect x="4" y="4" width="992" height="992" rx="28" fill="none" stroke="${INK}" stroke-width="5"/>` : art(S, true))}</svg>`;
}
function render() {
  paint(); chips(); pickers();
  const d = cur(), all = { ...S, ...d };
  $('art').setAttribute('aria-label', 'ภาพหมา ' + S.dogs.map(q => BREEDS[q.breed].name).join(' '));
  document.querySelectorAll('[role=radio]').forEach(b => { const { k, v } = b.dataset; b.setAttribute('aria-checked', k === 'coat' ? COATS[v].slice(1).join() === [d.base, d.second, d.third].join() : k === 'outfit' ? OUTFITS[v].top === d.top && OUTFITS[v].bottom === d.bottom : String(all[k]) === v); });
  for (const k of DOGIN.concat(SHEETIN)) if (box(k).value !== String(all[k])) box(k).value = all[k];
  for (const k of ['flip', 'edge', 'sticker']) $(k).setAttribute('aria-pressed', all[k]);
  $('vArt').setAttribute('aria-pressed', S.show === 'art'); $('vTee').setAttribute('aria-pressed', S.show === 'tee');
  $('who').textContent = `กำลังแต่งตัวที่ ${S.sel + 1} จาก ${S.dogs.length}: ${BREEDS[d.breed].name}`;
  $('bgc').hidden = S.bg !== 'solid'; $('topOpt').hidden = d.top === 'none'; $('bottomOpt').hidden = d.bottom === 'none'; $('sleeve').hidden = d.top === 'tank'; $('me').hidden = !['dog', 'wear', 'gear', 'coat'].includes(tab); $('undo').disabled = !past.length;
  $('add').disabled = $('copy').disabled = S.dogs.length >= MAX; $('del').disabled = S.dogs.length < 2;
  $('scale').disabled = ['none', 'saddle', 'patch'].includes(d.pattern); $('seed').disabled = ['none', 'saddle', 'stripe', 'check', 'wave'].includes(d.pattern);
  save();
}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };
let lastKey = '', lastAt = 0;
function commit(next, key = '') { // dragging one control counts as a single undo step
  const now = Date.now(); if (!key || key !== lastKey || now - lastAt > 900) { past.push(S); if (past.length > 60) past.shift(); }
  lastKey = key; lastAt = now; S = next; render();
}
const AUTO = ['breed', 'view', 'hold', 'top', 'bottom', 'hat'], tidy = s => s.moved ? s : { ...s, dogs: line(s.dogs, s) };
const setDog = (patch, key) => { const hand = 'x' in patch || 'size' in patch, next = { ...S, moved: S.moved || hand, dogs: S.dogs.map((d, i) => i === S.sel ? { ...d, ...patch } : d) }; commit(AUTO.some(k => k in patch) ? tidy(next) : next, key && key + S.sel); };
const setSheet = (patch, key) => commit({ ...S, ...patch }, key);
const say = t => $('msg').textContent = t;

$('panel').addEventListener('click', e => {
  const b = e.target.closest('[role=radio]'); if (!b) return; const { k, v } = b.dataset, d = cur();
  if (k === 'breed') setDog({ breed: v, ...BREEDS[v].set });
  else if (k === 'coat') setDog({ base: COATS[v][1], second: COATS[v][2], third: COATS[v][3] });
  else if (k === 'outfit') setDog(wear(v, d));
  else if (k === 'top' || k === 'bottom') setDog({ ...(k === 'top' ? startTop(v) : startPants(v)), ...(v !== 'none' ? { view: 'up', ...(d.view !== 'up' ? { gear: 'none' } : {}) } : {}) });
  else if (k === 'side') setSheet({ side: v, show: 'tee' });
  else if (k === 'view') setDog({ view: v, ...(v !== 'up' ? { top: 'none', bottom: 'none' } : {}), ...(v === 'head' || v === 'sit' ? { hold: 'none' } : {}) });
  else if (k === 'hold') setDog({ hold: v, ...(v !== 'none' && (d.view === 'head' || d.view === 'sit') ? { view: 'up' } : {}) });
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
for (const k of DOGIN) box(k).addEventListener('input', e => setDog({ [k]: val(e) }, k));
for (const k of SHEETIN) box(k).addEventListener('input', e => setSheet({ [k]: val(e) }, k));
$('flip').onclick = () => setDog({ flip: !cur().flip });
$('edge').onclick = () => setSheet({ edge: !S.edge });
$('seed').onclick = () => setDog({ seed: cur().seed + 1 });
$('sticker').onclick = () => setSheet({ sticker: !S.sticker });
$('vArt').onclick = () => { S = { ...S, show: 'art' }; render(); };
$('vTee').onclick = () => { S = { ...S, show: 'tee' }; render(); };
$('undo').onclick = () => { if (past.length) { const last = past.pop(); S = { ...last, show: S.show }; lastKey = ''; render(); } };
const random = () => { const c = pick(COATS), b = pick(Object.keys(BREEDS)), own = Math.random() < .6, d = mk(b, own ? {} : { base: c[1], second: c[2], third: c[3], mark: pick(['cheek', 'blaze', 'chest', 'none']), pattern: pick(Object.keys(PATTERNS)) });
  return { ...d, seed: 1 + Math.floor(Math.random() * 999), mouth: S.style === 'cute' ? 'smile' : 'laugh', eyes: pick(['open', 'open', 'happy', 'wink']), ...wear(pick(Object.keys(OUTFITS).slice(1)), { hold: pick(Object.keys(OPT.hold)) }), ...(Math.random() < .25 ? { glasses: pick(Object.keys(OPT.glasses)) } : {}) }; };
$('rand').onclick = () => { const { x, y, size, ...q } = random(); setDog(q); };
const list = (dogs, sel) => commit({ ...S, show: 'art', moved: false, dogs: line(dogs, S), sel });
$('add').onclick = () => { if (S.dogs.length < MAX) list([...S.dogs, random()], S.dogs.length); };
$('copy').onclick = () => { if (S.dogs.length < MAX) list([...S.dogs, { ...cur() }], S.dogs.length); };
$('del').onclick = () => { if (S.dogs.length > 1) list(S.dogs.filter((_, i) => i !== S.sel), Math.max(0, S.sel - 1)); };
$('tidy').onclick = () => list(S.dogs, S.sel);
$('dress').onclick = () => { const a = Object.keys(OUTFITS).slice(1).sort(() => Math.random() - .5); commit(tidy({ ...S, dogs: S.dogs.map((d, i) => ({ ...d, ...wear(a[i % a.length], d) })) })); };
$('dogs').addEventListener('click', e => { const b = e.target.closest('.chip'); if (!b) return; S = { ...S, sel: +b.dataset.i }; lastKey = ''; render(); $('dogs').children[S.sel]?.focus({ preventScroll: true }); });

/* drag a dog on the artwork; arrow keys move the selected one */
let drag = null;
$('art').addEventListener('pointerdown', e => {
  const g = e.target.closest('[data-dog]'); if (!g || e.button) return; const i = +g.dataset.dog;
  e.preventDefault(); if (i !== S.sel) { S = { ...S, sel: i }; lastKey = ''; render(); }
  drag = { id: e.pointerId, x: e.clientX, y: e.clientY, from: S.dogs[i], before: S, moved: false };
  try { $('art').setPointerCapture(e.pointerId); } catch {}
});
$('art').addEventListener('pointermove', e => {
  if (!drag || e.pointerId !== drag.id) return; const box = $('art').firstElementChild.getBoundingClientRect(), k = 1000 / Math.min(box.width, box.height) / stage(S).k, dx = (e.clientX - drag.x) * k, dy = (e.clientY - drag.y) * k;
  if (!drag.moved && Math.hypot(dx, dy) < 8) return; drag.moved = true;
  const d = { ...drag.from, x: clamp(drag.from.x + dx, 0, 1000), y: clamp(drag.from.y + dy, 300, 1000) }; S = { ...S, moved: true, dogs: S.dogs.map((q, i) => i === S.sel ? d : q) };
  $('art').querySelector(`[data-dog="${S.sel}"]`)?.setAttribute('transform', spot(d));
});
const drop = e => { if (!drag || e.pointerId !== drag.id) return; if (drag.moved) { past.push(drag.before); if (past.length > 60) past.shift(); lastKey = ''; render(); } drag = null; };
$('art').addEventListener('pointerup', drop); $('art').addEventListener('pointercancel', drop);
$('art').addEventListener('keydown', e => { const m = { ArrowLeft: [-10, 0], ArrowRight: [10, 0], ArrowUp: [0, -10], ArrowDown: [0, 10] }[e.key]; if (!m) return; e.preventDefault(); const d = cur(); setDog({ x: clamp(d.x + m[0], 0, 1000), y: clamp(d.y + m[1], 300, 1000) }, 'move'); });

/* ---------- export ---------- */
const file = (s, mock) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000" width="1000" height="1000">${s.text.trim() ? `<style>${FONTS[s.font].css}</style>` : ''}${mock ? `<rect width="1000" height="1000" fill="#96bbce"/>${tee(s)}` : art(s)}</svg>`;
async function png(s, px, mock) {
  const url = URL.createObjectURL(new Blob([file(s, mock).replace('width="1000" height="1000">', `width="${px}" height="${px}">`)], { type: 'image/svg+xml' }));
  try {
    const im = new Image(); im.src = url; await im.decode();
    if (s.text.trim()) await new Promise(r => setTimeout(r, 250)); // some browsers finish the embedded font late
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
  const s = S, z = $('ext').value, mock = z === 'mock', name = `${mock ? 'shirt' : 'dogs'}-${s.style}-${s.bg}`;
  $('save').disabled = true; say('กำลังสร้างไฟล์');
  try {
    const data = z === 'svg' ? new Blob([file(s)], { type: 'image/svg+xml' }) : await png(s, mock ? 2000 : +z, mock), filename = name + (z === 'svg' ? '.svg' : `-${mock ? 2000 : z}px.png`);
    if (dl) await dl.save({ filename, data });
    else { const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(data), download: filename }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); }
    say(`ส่งไฟล์ ${filename} ให้เบราว์เซอร์แล้ว`);
  } catch (e) { say(e?.message === 'canvas' || e?.name === 'EncodingError' ? 'เครื่องนี้สร้างไฟล์ใหญ่ขนาดนี้ไม่ไหว ลองเลือกขนาดเล็กลงหรือ SVG' : 'ยังไม่ได้บันทึกไฟล์ กดบันทึกอีกครั้งได้เลย'); }
  $('save').disabled = false;
};

/* ---------- categories ---------- */
$('tabs').innerHTML = Object.entries(TABS).map(([v, n]) => `<button type="button" role="tab" id="tab-${v}" data-tab="${v}" aria-controls="body">${n}</button>`).join('');
function open(v, focus) { tab = v; document.querySelectorAll('[data-in]').forEach(s => s.hidden = s.dataset.in !== v); document.querySelectorAll('[role=tab]').forEach(b => { const on = b.dataset.tab === v; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; if (on && focus) b.focus(); }); $('body').scrollTop = 0; try { localStorage.setItem(KEY + '-tab', v); } catch {} if (v === 'print' && S.show !== 'tee') S = { ...S, show: 'tee' }; else if (v !== 'print' && S.show === 'tee') S = { ...S, show: 'art' }; render(); }
$('tabs').addEventListener('click', e => { const b = e.target.closest('[role=tab]'); if (b) open(b.dataset.tab); });
$('tabs').addEventListener('keydown', e => { const m = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (!m) return; e.preventDefault(); const a = Object.keys(TABS); open(a[(a.indexOf(tab) + m + a.length) % a.length], true); });

/* ---------- start ---------- */
const start = d => { let v = d?.S; if (!v) try { v = JSON.parse(localStorage.getItem(KEY)); } catch {} S = load(v); let t = 'wear'; try { t = localStorage.getItem(KEY + '-tab') || t; } catch {} open(Object.hasOwn(TABS, t) ? t : 'wear'); };
start(window.claude?.hot?.data);
window.claude?.hot?.ready?.(d => d?.S && start(d));
window.claude?.hot?.snapshot?.(() => ({ S }));
Promise.all(Object.values(FONTS).map(f => document.fonts?.load(`${f.weight} 40px ${f.family}`, 'กA'))).then(paint, () => {});
if (window.claude?.use) { // hosted page: saving goes through the host
  $('save').disabled = true;
  window.claude.use('downloads').then(d => { dl = d; $('save').disabled = !d; if (!d) say('หน้านี้เปิดให้บันทึกไฟล์เฉพาะคนในองค์กรของเจ้าของ'); });
}
}
