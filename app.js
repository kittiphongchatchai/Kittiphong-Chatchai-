{
const $ = i => document.getElementById(i), KEY = 'dog-print-v1';
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const COATS = [['แดงชิบะ', '#e2893f', '#f7eedd', '#7a3b22'], ['ดำแทน', '#3a2c35', '#dc9a5c', '#8b4a2f'], ['ครีม', '#f0dcb4', '#fffaf0', '#c98f55'], ['ช็อกโกแลต', '#8e4a2c', '#e2a061', '#4b2420'], ['เทาหมอก', '#7c8496', '#f6f3ec', '#3d4152'], ['ขาวดำ', '#fbf5ea', '#ffffff', '#33232b'], ['ทองทราย', '#e8b260', '#f8e2b2', '#b06f2c'], ['ฟ้าทะเล', '#5f9dbb', '#eef6f4', '#28506b'], ['ชมพูพีช', '#ef9f93', '#fff0e2', '#b44f5c'], ['เขียวมัทฉะ', '#93a866', '#f6f1d8', '#4f6638']];
const TEES = [['ขาว', '#fbf9f4'], ['ครีม', '#ecdcbd'], ['ดำ', '#2b272d'], ['กรม', '#2c3d5c'], ['ส้มอิฐ', '#b9573a'], ['เขียวขี้ม้า', '#6a7350']];
const OPT = {
  mark: MARKS,
  eyes: { happy: 'ยิ้มตาหยี', open: 'ตากลม', wink: 'ขยิบตา' },
  gear: { collar: 'ปลอกคอ', bandana: 'ผ้าพันคอ', none: 'ไม่ใส่' },
  bg: { beach: 'ชายหาด', circle: 'วงกลม', solid: 'สีพื้น', none: 'พื้นใส' },
  hold: { beer: 'แก้วเบียร์', tea: 'ชาไทย', ice: 'ไอศกรีม', flower: 'ดอกไม้', bone: 'กระดูก', none: 'มือว่าง' },
  hat: { cap: 'หมวกแก๊ป', straw: 'หมวกสาน', crown: 'มงกุฎ', none: 'ไม่ใส่' },
  textPos: { top: 'ด้านบน', bottom: 'ด้านล่าง' }
};
const POSES = { up: 'ยืนสองขา', stand: 'ยืนสี่ขา', full: 'วิ่ง', head: 'เฉพาะหัว' };
const START = { breed: 'shiba', ...BREEDS.shiba.set, view: 'up', hold: 'beer', hat: 'none', glasses: false, scale: 1, seed: 1, eyes: 'happy', gear: 'collar', gearColor: '#2f2a3a', flip: false, line: 1, bg: 'beach', bgColor: '#96bbce', sticker: false, text: '', textColor: '#2a1821', textPos: 'bottom', tee: '#fbf9f4', show: 'art' };
let S = { ...START }, past = [], dl = null;

// Saved designs are merged over the defaults; anything malformed is dropped.
function load(v) {
  const out = { ...START, ...(v && !('hold' in v) ? { hold: 'none' } : {}) };
  if (v?.eyes === 'shades') v = { ...v, eyes: 'happy', glasses: true };
  for (const k in START) {
    const x = v?.[k]; if (typeof x !== typeof START[k]) continue;
    if (typeof x === 'string' && START[k][0] === '#' && !/^#[0-9a-f]{6}$/i.test(x)) continue;
    if (k === 'breed' && !BREEDS[x] || k === 'pattern' && !PATTERNS[x] || k === 'view' && !POSES[x] || OPT[k] && !OPT[k][x]) continue;
    out[k] = x;
  }
  return out;
}

/* ---------- artwork ---------- */
const cloud = (x, y, k, c = '#fdf8ec') => `<path transform="translate(${x} ${y}) scale(${k})" d="M0 0C10-14 40-12 56-16C64-44 110-50 128-26C146-38 172-30 176-14C196-16 232-10 250 0Z" fill="${c}"/>`;
function beach(foot) {
  const g = Math.max(690, Math.min(800, foot - 90));
  return `<rect width="1000" height="1000" fill="#96bbce"/><rect width="1000" height="${g}" y="${g * .5}" fill="#a9c9d4"/><rect width="1000" height="${g}" y="${g * .78}" fill="#bcd6da"/>`
    + cloud(40, 130, 1) + cloud(700, 240, 1.05) + cloud(-60, 430, .9) + cloud(600, 90, .5) + `<path d="M420 190h210l-40 7H460zM790 330h190l-30 7H830zM20 560h260l-50 9H60z" fill="#fdf8ec"/>`
    + `<rect y="${g - 42}" width="1000" height="60" fill="#3d4c62"/><path d="M0 ${g - 42}h1000v8H0z" fill="#6d8ba0"/>`
    + `<path d="M0 ${g}C80 ${g - 16} 150 ${g - 4} 230 ${g - 14}S420 ${g - 2} 520 ${g - 16}S640 ${g - 20} 700 ${g - 46}L716 ${g - 30}L748 ${g - 66}L764 ${g - 40}L806 ${g - 78}L822 ${g - 44}L872 ${g - 70}L884 ${g - 40}L1000 ${g - 62}V${g + 40}H0Z" fill="#fdf8ec"/>`
    + `<path d="M0 ${g + 10}C200 ${g - 2} 420 ${g + 20} 620 ${g + 8}S900 ${g + 26} 1000 ${g + 16}V1000H0Z" fill="#edca92"/><path d="M0 ${g + 90}C260 ${g + 60} 520 ${g + 130} 1000 ${g + 70}V1000H0Z" fill="#e5b977"/>`
    + `<path d="M70 ${g + 60}q14-18 34-10q16 2 20 14zM880 ${g + 110}q20-22 44-10q16 4 20 16z" fill="#8e6852"/>`;
}
const specks = (a, b) => [[a, 300, 20], [a + 30, 380, -30], [a - 6, 470, 10], [b, 330, -50], [b - 24, 420, 15], [b + 14, 520, -20], [b - 40, 250, 40]].map(([x, y, r]) => `<rect x="${x}" y="${y}" width="22" height="7" rx="3.5" transform="rotate(${r} ${x} ${y})" fill="#d9772f"/>`).join('');
const shadow = (d, c) => `<path d="M${d.left + 10} ${d.foot + 22}C${d.left + 120} ${d.foot - 2} ${d.right - 300} ${d.foot + 8} ${d.right - 60} ${d.foot - 4}L${d.right - 20} ${d.foot + 4}L${d.right + 30} ${d.foot + 2}C${d.right - 30} ${d.foot + 26} ${d.right - 200} ${d.foot + 38} ${d.left + 260} ${d.foot + 34}C${d.left + 180} ${d.foot + 44} ${d.left + 60} ${d.foot + 36} ${d.left + 10} ${d.foot + 22}Z" fill="${c}"/>`;
const meter = document.createElement('canvas').getContext('2d');
function art(s) {
  const t = s.text.trim(), up = s.textPos === 'top', full = s.view !== 'head', inset = s.bg === 'none' || s.bg === 'solid' ? 40 : s.bg === 'circle' ? 120 : 80;
  const room = t ? 170 : 0;
  const d = drawDog({ ...s, area: [inset, inset + (up ? room : 0) + (full ? 10 : 0), 1000 - inset * 2, 1000 - inset * 2 - room - (full ? 40 : 0)] });
  if (s.flip) [d.left, d.right] = [1000 - d.right, 1000 - d.left];
  let b = '';
  if (s.bg === 'beach') b = beach(full ? d.foot : 860) + (full ? shadow(d, '#6a5a78') : '') + specks(60, 900);
  if (s.bg === 'circle') b = `<defs><clipPath id="disc"><circle cx="500" cy="500" r="480"/></clipPath></defs><g clip-path="url(#disc)">${beach(full ? d.foot : 860)}${full ? shadow(d, '#6a5a78') : ''}</g><circle cx="500" cy="500" r="480" fill="none" stroke="${INK}" stroke-width="${9 * s.line}"/>`;
  if (s.bg === 'solid') b = `<rect width="1000" height="1000" fill="${s.bgColor}"/>`;
  let w = '';
  if (t) {
    meter.font = '600 100px Mitr'; const max = s.bg === 'circle' ? 600 : 880, size = Math.min(130, max / Math.max(1, meter.measureText(t).width) * 100), y = (up ? inset + 82 : 1000 - inset - 74) + size * .33;
    const edge = s.sticker || s.bg === 'beach' || s.bg === 'circle';
    w = `<text x="500" y="${y.toFixed(1)}" text-anchor="middle" font-family="Mitr" font-weight="600" font-size="${size.toFixed(1)}" fill="${s.textColor}"${edge ? ` stroke="#fffaf0" stroke-width="${(size * .16).toFixed(1)}" stroke-linejoin="round" paint-order="stroke"` : ''}>${esc(t)}</text>`;
  }
  return b + d.svg + w;
}
function tee(s) {
  const c = s.tee, dark = lum(c) < .2, ln = dark ? '#120d13' : INK;
  const d = 'M362 96C410 128 590 128 638 96L742 138C790 158 822 190 846 244L926 424L790 486L748 400V948C600 972 400 972 252 948V400L210 486L74 424L154 244C178 190 210 158 258 138Z';
  return `<defs><clipPath id="shirt"><path d="${d}"/></clipPath></defs><ellipse cx="500" cy="966" rx="300" ry="18" fill="#5f86a0"/><path d="${d}" fill="${c}" stroke="${ln}" stroke-width="9" stroke-linejoin="round"/>
  <g clip-path="url(#shirt)"><path d="M748 400C716 470 722 580 690 700C676 800 690 900 650 980H748ZM846 244L926 424L790 486L752 400C790 380 830 320 846 244ZM74 424L210 486L236 430C180 430 120 410 90 390Z" fill="#2c1a3a" opacity="${dark ? .38 : .17}"/></g>
  <path d="M252 404C256 350 250 300 238 262M748 404C744 350 750 300 762 262" fill="none" stroke="${ln}" stroke-width="5" stroke-linecap="round"/>
  <path d="M362 96C400 178 600 178 638 96C590 128 410 128 362 96Z" fill="${c}" stroke="${ln}" stroke-width="7" stroke-linejoin="round"/><path d="M362 96C410 128 590 128 638 96C590 112 410 112 362 96Z" fill="#2c1a3a" opacity=".45"/>
  <svg x="290" y="236" width="420" height="420" viewBox="0 0 1000 1000">${art(s)}</svg>`;
}

/* ---------- controls ---------- */
const look = (s, extra) => ({ ...START, ...extra, line: 1.5, gear: 'none', hold: 'none', view: 'head', area: [30, 30, 940, 940], ...s });
const svg = inner => `<svg viewBox="0 0 1000 1000" aria-hidden="true">${inner}</svg>`;
const radio = (k, v, body, cls = '', label = '') => `<button type="button" role="radio" data-k="${k}" data-v="${v}"${cls ? ` class="${cls}"` : ''}${label ? ` aria-label="${label}" title="${label}"` : ''}>${body}</button>`;
$('breed').innerHTML = Object.entries(BREEDS).map(([k, b]) => radio('breed', k, svg(drawDog(look({}, { breed: k, ...b.set })).svg) + b.name)).join('');
const shiba = { ...BREEDS.shiba.set, breed: 'shiba' };
$('view').innerHTML = Object.entries(POSES).map(([v, n]) => radio('view', v, svg(drawDog(look({ view: v }, shiba)).svg) + n)).join('');
const only = (k, v) => v === 'none' ? '<circle cx="500" cy="500" r="230" fill="none" stroke="currentColor" stroke-width="44"/><path d="M340 660L660 340" stroke="currentColor" stroke-width="44"/>' : drawItem(k, v, '#c8402f');
for (const k of ['hold', 'hat']) $(k).innerHTML = Object.entries(OPT[k]).map(([v, n]) => radio(k, v, svg(only(k, v)) + n)).join('');
for (const k in OPT) if (k !== 'hold' && k !== 'hat') $(k).innerHTML = Object.entries(OPT[k]).map(([v, n]) => radio(k, v, n)).join('');
$('tee').innerHTML = TEES.map(([n, c]) => radio('tee', c, '', 'sw', 'เสื้อ' + n)).join('');
$('coat').innerHTML = COATS.map(([n, a, b, c], i) => radio('coat', i, `<svg viewBox="0 0 40 40" width="40" height="40" aria-hidden="true"><path fill="${a}" d="M0 0h40v40H0z"/><path fill="${b}" d="M0 24Q20 14 40 24V40H0z"/><circle cx="27" cy="11" r="6" fill="${c}"/></svg>`, 'sw', n)).join('');
$('tee').querySelectorAll('button').forEach(b => b.style.background = b.dataset.v);
let patKey = '';
function patterns() { // thumbnails follow the current coat colours
  const key = S.base + S.second + S.third; if (key === patKey) return; patKey = key;
  const C = { base: S.base, second: S.second, third: S.third };
  $('pattern').innerHTML = Object.entries(PATTERNS).map(([k, n]) => radio('pattern', k, svg(drawDog({ ...START, ...C, breed: 'shiba', pattern: k, view: 'full', hold: 'none', gear: 'none', line: 1.5, area: [20, 20, 960, 960] }).svg) + n)).join('');
}
const INPUTS = ['base', 'second', 'third', 'gearColor', 'bgColor', 'textColor', 'scale', 'line', 'text'];
function render(full = true) {
  $('art').innerHTML = `<svg viewBox="0 0 1000 1000">${S.show === 'tee' ? tee(S) : ((S.bg === 'none' ? '<defs><pattern id="chk" width="50" height="50" patternUnits="userSpaceOnUse"><path d="M0 0h50v50H0z" fill="#dfeaed"/><path d="M0 0h25v25H0zM25 25h25v25H25z" fill="#cbdde3"/></pattern></defs><rect width="1000" height="1000" rx="24" fill="url(#chk)"/>' : '') + (S.bg === 'beach' || S.bg === 'solid' ? `<defs><clipPath id="frame"><rect x="4" y="4" width="992" height="992" rx="28"/></clipPath></defs><g clip-path="url(#frame)">${art(S)}</g><rect x="4" y="4" width="992" height="992" rx="28" fill="none" stroke="${INK}" stroke-width="5"/>` : art(S)))}</svg>`;
  $('art').setAttribute('aria-label', `หมา${BREEDS[S.breed].name} ลาย${PATTERNS[S.pattern]}`);
  if (full) patterns();
  document.querySelectorAll('[role=radio]').forEach(b => { const { k, v } = b.dataset; const on = k === 'coat' ? COATS[v].slice(1).join() === [S.base, S.second, S.third].join() : String(S[k]) === v; b.setAttribute('aria-checked', on); });
  for (const k of INPUTS) if ($(k).value !== String(S[k])) $(k).value = S[k];
  $('glasses').setAttribute('aria-pressed', S.glasses); $('hold').classList.toggle('off', S.view === 'head'); $('holdNote').hidden = S.view !== 'head'; $('flip').setAttribute('aria-pressed', S.flip); $('sticker').setAttribute('aria-pressed', S.sticker);
  $('vArt').setAttribute('aria-pressed', S.show === 'art'); $('vTee').setAttribute('aria-pressed', S.show === 'tee');
  $('bgc').hidden = S.bg !== 'solid'; $('undo').disabled = !past.length;
  $('scale').disabled = ['none', 'saddle', 'patch'].includes(S.pattern); $('seed').disabled = ['none', 'saddle', 'stripe', 'check', 'wave'].includes(S.pattern);
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {}
}
let lastKey = '', lastAt = 0;
function set(patch, key = '') { // dragging one control counts as a single undo step
  const now = Date.now(); if (!key || key !== lastKey || now - lastAt > 900) { past.push(S); if (past.length > 60) past.shift(); }
  lastKey = key; lastAt = now; S = { ...S, ...patch }; render();
}
$('panel').addEventListener('click', e => {
  const b = e.target.closest('[role=radio]'); if (!b) return; const { k, v } = b.dataset;
  if (k === 'breed') set({ breed: v, ...BREEDS[v].set });
  else if (k === 'coat') set({ base: COATS[v][1], second: COATS[v][2], third: COATS[v][3] });
  else if (k === 'hold' && S.view === 'head') set({ hold: v, view: v === 'none' ? 'head' : 'up' });
  else if (k === 'tee') set({ tee: v, show: 'tee' });
  else set({ [k]: v });
  if (k === 'pattern' || k === 'coat') document.querySelector(`[data-k="${k}"][data-v="${v}"]`)?.focus({ preventScroll: true });
});
$('panel').addEventListener('keydown', e => {
  const b = e.target.closest('[role=radio]'), d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!b || !d) return;
  e.preventDefault(); const a = [...b.parentNode.querySelectorAll('[role=radio]')]; a[(a.indexOf(b) + d + a.length) % a.length].focus();
});
for (const k of INPUTS) $(k).addEventListener('input', e => set({ [k]: e.target.type === 'range' ? +e.target.value : e.target.value }, k));
$('flip').onclick = () => set({ flip: !S.flip });
$('glasses').onclick = () => set({ glasses: !S.glasses });
$('sticker').onclick = () => set({ sticker: !S.sticker });
$('seed').onclick = () => set({ seed: S.seed + 1 });
$('vArt').onclick = () => { S = { ...S, show: 'art' }; render(); };
$('vTee').onclick = () => { S = { ...S, show: 'tee' }; render(); };
$('undo').onclick = () => { if (past.length) { S = { ...past.pop(), show: S.show }; lastKey = ''; render(); } };
const pick = a => a[Math.floor(Math.random() * a.length)];
$('rand').onclick = () => {
  const b = pick(Object.keys(BREEDS)), c = pick(COATS);
  set({ breed: b, mark: pick(['cheek', 'blaze', 'chest', 'none']), base: c[1], second: c[2], third: c[3], pattern: pick(Object.keys(PATTERNS)), eyes: pick(Object.keys(OPT.eyes)), gear: pick(Object.keys(OPT.gear)), view: pick(['up', 'up', 'stand', 'full']), hold: pick(Object.keys(OPT.hold)), hat: pick(['none', 'none', 'cap', 'straw', 'crown']), glasses: Math.random() < .25, gearColor: pick(['#2f2a3a', '#c8402f', '#2f6f8f', '#e0a12b', '#5d7445']), seed: 1 + Math.floor(Math.random() * 999), scale: pick([.8, 1, 1.2, 1.4]) });
};

/* ---------- export ---------- */
const file = s => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000" width="1000" height="1000">${s.text.trim() ? `<style>${FONT_CSS}</style>` : ''}${art(s)}</svg>`;
async function png(s, px) {
  const url = URL.createObjectURL(new Blob([file(s).replace('width="1000" height="1000">', `width="${px}" height="${px}">`)], { type: 'image/svg+xml' }));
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
  const s = S, z = $('size').value, say = t => $('msg').textContent = t, name = `dog-${s.breed}-${s.pattern}`;
  $('save').disabled = true; say('กำลังสร้างไฟล์');
  try {
    const data = z === 'svg' ? new Blob([file(s)], { type: 'image/svg+xml' }) : await png(s, +z), filename = name + (z === 'svg' ? '.svg' : `-${z}px.png`);
    if (dl) await dl.save({ filename, data });
    else { const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(data), download: filename }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); }
    say(`ส่งไฟล์ ${filename} ให้เบราว์เซอร์แล้ว`);
  } catch (e) { say(e?.message === 'canvas' || e?.name === 'EncodingError' ? 'เครื่องนี้สร้างไฟล์ใหญ่ขนาดนี้ไม่ไหว ลองเลือกขนาดเล็กลงหรือ SVG' : 'ยังไม่ได้บันทึกไฟล์ กดบันทึกอีกครั้งได้เลย'); }
  $('save').disabled = false;
};

/* ---------- start ---------- */
const start = d => { let v = d?.S; if (!v) try { v = JSON.parse(localStorage.getItem(KEY)); } catch {} S = load(v); render(); };
start(window.claude?.hot?.data);
window.claude?.hot?.ready?.(d => d?.S && start(d));
window.claude?.hot?.snapshot?.(() => ({ S }));
document.fonts?.load('600 40px Mitr', 'กA').then(() => render(false));
if (window.claude?.use) { // hosted page: saving goes through the host
  $('save').disabled = true;
  window.claude.use('downloads').then(d => { dl = d; $('save').disabled = !d; if (!d) $('msg').textContent = 'หน้านี้เปิดให้บันทึกไฟล์เฉพาะคนในองค์กรของเจ้าของ'; });
}
}
