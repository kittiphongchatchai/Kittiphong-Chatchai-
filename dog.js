/* Dog drawing engine: everything is drawn from point lists, so each breed is a deformation of one pose.
   drawDog(options) returns the inner SVG of a 1000 x 1000 artboard. No dependencies. */
const INK = '#2a1821', SHADE = '#4a2038';

/* ---------- geometry ---------- */
const r1 = n => Math.round(n * 10) / 10;
const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
const len = a => Math.hypot(a[0], a[1]) || 1e-6;
const ease = t => (t = Math.max(0, Math.min(1, t)), t * t * (3 - 2 * t));
function rng(seed) { let s = seed * 7919 + 13; return () => ((s = (s * 16807 + 11) % 2147483647) / 2147483647); }

// Points are [x, y] (smooth) or [x, y, 1] (corner). Returns bezier segments.
function segments(p, closed) {
  const n = p.length, out = [], at = i => closed ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))];
  const tan = i => { if (at(i)[2]) return null; const a = sub(at(i), at(i - 1)), b = sub(at(i + 1), at(i)), la = len(a), lb = len(b), d = [a[0] / la * lb + b[0] / lb * la, a[1] / la * lb + b[1] / lb * la], l = len(d); return [d[0] / l, d[1] / l]; };
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const a = at(i), b = at(i + 1), L = len(sub(b, a)) * .36, ta = tan(i), tb = tan(i + 1);
    const c1 = ta ? [a[0] + ta[0] * L, a[1] + ta[1] * L] : [a[0] + (b[0] - a[0]) * .3, a[1] + (b[1] - a[1]) * .3];
    const c2 = tb ? [b[0] - tb[0] * L, b[1] - tb[1] * L] : [b[0] - (b[0] - a[0]) * .3, b[1] - (b[1] - a[1]) * .3];
    out.push([a, c1, c2, b]);
  }
  return out;
}
const path = (p, closed = true) => { const s = segments(p, closed); return 'M' + r1(s[0][0][0]) + ' ' + r1(s[0][0][1]) + s.map(q => 'C' + [q[1], q[2], q[3]].map(v => r1(v[0]) + ' ' + r1(v[1])).join(' ')).join('') + (closed ? 'Z' : ''); };
function sample(p, closed, step = 9) {
  const out = [];
  for (const [a, b, c, d] of segments(p, closed)) {
    const n = Math.max(2, Math.ceil(len(sub(d, a)) / step));
    for (let i = 0; i < n; i++) { const t = i / n, u = 1 - t, f = k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]; out.push([f(0), f(1)]); }
  }
  if (!closed) out.push(p[p.length - 1]);
  return out;
}
const poly = a => 'M' + a.map(v => r1(v[0]) + ' ' + r1(v[1])).join('L') + 'Z';
const normal = (a, i, closed) => { const n = a.length, g = j => closed ? a[(j + n) % n] : a[Math.max(0, Math.min(n - 1, j))], d = sub(g(i + 1), g(i - 1)), l = len(d); return [d[1] / l, -d[0] / l]; };

// A tapered ink stroke: thin at both ends, swelling in the middle.
function brush(p, w, color = INK, taper = .55) {
  const s = sample(p, false, 6), L = [], R = [], n = s.length - 1;
  s.forEach((v, i) => { const t = i / n, h = w / 2 * (.16 + .84 * Math.pow(Math.sin(Math.PI * Math.min(1, Math.max(0, t))), taper)), m = normal(s, i); L.push([v[0] + m[0] * h, v[1] + m[1] * h]); R.unshift([v[0] - m[0] * h, v[1] - m[1] * h]); });
  return `<path d="${poly(L.concat(R))}" fill="${color}"/>`;
}
// Silhouette line: hairline on the lit side, heavy on the lower right, with a slow change of pen pressure.
const turn = s => s.reduce((t, v, i) => { const b = s[(i + 1) % s.length]; return t + v[0] * b[1] - b[0] * v[1]; }, 0);
function contour(p, w) {
  const s = sample(p, true, 7), sg = turn(s) > 0 ? 1 : -1, n = s.length, c = 1 + Math.round(n / 55);
  const o = s.map((v, i) => { const m = normal(s, i, true), side = Math.max(0, (m[0] * .55 + m[1] * .83) * sg), k = (side * .95 + .2) * (1 + .35 * Math.sin(i / n * c * 6.2832)) * w; return [v[0] + m[0] * sg * k, v[1] + m[1] * sg * k]; });
  return `<path d="${path(p)}" fill="${INK}" stroke="${INK}" stroke-width="${r1(w * 1.05)}" stroke-linejoin="round"/><path d="${poly(o)}" fill="${INK}" stroke="${INK}" stroke-width="${r1(w * .5)}" stroke-linejoin="round"/>`;
}
// Resample an outline into fur tufts ('tuft') or curls ('curl') wherever test(point) is true.
function fur(p, kind, step, amp, test = () => true, flow = [0, 1], open = false) {
  const s = sample(p, !open, 4), area = s.reduce((t, v, i) => { const b = s[(i + 1) % s.length]; return t + v[0] * b[1] - b[0] * v[1]; }, 0), sg = area > 0 ? 1 : -1;
  const k = Math.round(step / 4), N = Math.max(6, Math.round(s.length / k)), out = [];
  for (let j = 0; j < N; j++) {
    const i = Math.floor(j * s.length / N), v = s[i], m = normal(s, i, true), nx = s[Math.floor((j + 1) * s.length / N) % s.length], along = (nx[0] - v[0]) * flow[0] + (nx[1] - v[1]) * flow[1] > 0;
    const h = Math.floor((j + .5) * s.length / N) % s.length, q = s[h], mq = normal(s, h, true), amp2 = amp * [1, .55, .85, .4, .7, 1.1, .5][j % 7];
    if (!test(v)) { out.push(v); continue; }
    if (kind === 'curl') out.push([v[0], v[1], 1], [q[0] + mq[0] * sg * amp, q[1] + mq[1] * sg * amp]);
    else {
      const at = f => { const z = Math.floor((j + f) * s.length / N) % s.length, n = normal(s, z, true); return (k, c) => [s[z][0] + n[0] * sg * amp2 * k, s[z][1] + n[1] * sg * amp2 * k, c]; };
      out.push([v[0] - m[0] * sg * amp * .22, v[1] - m[1] * sg * amp * .22, 1]);
      if (along) out.push(at(.38)(.55), at(.86)(1, 1)); else out.push(at(.14)(1, 1), at(.62)(.55));
    }
  }
  return out;
}

// Fur locks of uneven length that lie along flow(point), so an outline reads as a combed coat.
function locks(p, amp, step = 24, test = () => true, flow = () => [.1, 1], seed = 3, open = false) {
  const s = sample(p, !open, 4), sg = turn(s) > 0 ? 1 : -1, n = s.length, R = rng(seed), out = []; let i = 0;
  while (i < n) {
    const v = s[i]; if (!test(v)) { out.push(v); i += 5; continue; }
    const m = Math.max(3, Math.round(step / 4 * (.5 + R() * 1.15))), j = Math.min(n - (open ? 1 : 0), i + m), e = s[j % n], h = s[Math.floor((i + j) / 2) % n], f = flow(v), N = normal(s, Math.floor((i + j) / 2) % n, !open), a = amp * (.3 + R() * .95);
    const at = (q, k, g, c) => [q[0] + N[0] * sg * a * k + f[0] * a * g, q[1] + N[1] * sg * a * k + f[1] * a * g, c];
    if ((e[0] - v[0]) * f[0] + (e[1] - v[1]) * f[1] >= 0) out.push(at(v, -.12, 0, 1), at(h, .42, .1), at(e, .62, .75, 1)); else out.push(at(v, .62, .75, 1), at(h, .42, .1), at(e, -.12, 0, 1));
    i = Math.max(j, i + 1);
  }
  return out;
}

/* ---------- breeds ---------- */
// len: extra body length, fat: belly depth, leg: leg length, head: head size, snout: muzzle reach, slim: cheek width
const BREEDS = {
  shiba:   { name: 'ชิบะ', ear: 'prick', tail: 'plume', len: 0, fat: 1, leg: 1, head: 1, snout: 0, slim: 1, set: { base: '#e2893f', second: '#f7eedd', third: '#7a3b22', mark: 'cheek', pattern: 'none' } },
  corgi:   { name: 'คอร์กี้', ear: 'prick', earK: 1.28, tail: 'bob', len: 70, fat: .97, leg: .62, head: .98, snout: 22, slim: .96, set: { base: '#e39a4d', second: '#fbf4e6', third: '#6a3a26', mark: 'blaze', pattern: 'none' } },
  bangkaew:{ name: 'บางแก้ว', ear: 'prick', earK: .92, tail: 'plume', fur: 26, len: 10, fat: .97, leg: 1.1, head: .98, snout: 26, slim: .97, set: { base: '#f6efe0', second: '#fffaf0', third: '#b0622f', mark: 'none', pattern: 'patch' } },
  husky:   { name: 'ไซบีเรียน', ear: 'prick', earK: 1.02, tail: 'plume', fur: 20, len: 25, fat: .93, leg: 1.18, head: .96, snout: 24, slim: .95, set: { base: '#6d7484', second: '#f6f3ec', third: '#353846', mark: 'cheek', pattern: 'saddle' } },
  pom:     { name: 'ปอม', ear: 'prick', earK: .68, tail: 'plume', fur: 34, allFur: true, len: -50, fat: 1.04, leg: .74, head: 1.12, snout: -8, slim: 1.08, set: { base: '#eda55a', second: '#fde9c8', third: '#a9562b', mark: 'cheek', pattern: 'none' } },
  poodle:  { name: 'พุดเดิ้ล', ear: 'curl', tail: 'pom', curl: true, len: -15, fat: .9, leg: 1.18, head: .95, snout: 34, slim: .86, set: { base: '#a8633c', second: '#d99a68', third: '#6c3a25', mark: 'none', pattern: 'none' } },
  golden:  { name: 'โกลเด้น', ear: 'drop', tail: 'plume', fur: 18, len: 35, fat: .95, leg: 1.14, head: .96, snout: 30, slim: .95, set: { base: '#e8b260', second: '#f8e2b2', third: '#b06f2c', mark: 'chest', pattern: 'none' } },
  beagle:  { name: 'บีเกิ้ล', ear: 'drop', tail: 'whip', len: 10, fat: .94, leg: 1, head: .96, snout: 32, slim: .92, set: { base: '#c97a3d', second: '#fbf3e4', third: '#33222a', mark: 'blaze', pattern: 'saddle' } },
  pug:     { name: 'ปั๊ก', ear: 'fold', tail: 'curl', flat: true, len: -45, fat: 1, leg: .8, head: 1.04, snout: -26, slim: 1.02, set: { base: '#e6c08a', second: '#4a3236', third: '#8f5f3c', mark: 'mask', pattern: 'none' } },
  frenchie:{ name: 'เฟรนช์บูลด็อก', ear: 'bat', tail: 'bob', flat: true, len: -30, fat: 1, leg: .84, head: 1.05, snout: -24, slim: 1.04, set: { base: '#7c7f92', second: '#f3ece4', third: '#4b4c60', mark: 'chest', pattern: 'none' } },
  dachs:   { name: 'ดัชชุน', ear: 'drop', tail: 'whip', len: 170, fat: .84, leg: .5, head: .92, snout: 52, slim: .84, set: { base: '#8e4a2c', second: '#e2a061', third: '#4b2420', mark: 'chest', pattern: 'none' } },
  dalma:   { name: 'ดัลเมเชียน', ear: 'drop', tail: 'whip', len: 20, fat: .88, leg: 1.22, head: .93, snout: 36, slim: .88, set: { base: '#fbf5ea', second: '#ffffff', third: '#33232b', mark: 'none', pattern: 'spots' } }
};
const PATTERNS = { none: 'สีล้วน', saddle: 'อานหลัง', patch: 'หย่อมใหญ่', spots: 'จุด', brindle: 'ลายเสือ', merle: 'หินอ่อน', stripe: 'ริ้วกะลาสี', check: 'ตารางหมากรุก', leopard: 'เสือดาว', camo: 'ลายพราง', flower: 'ดอกไม้', wave: 'คลื่นญี่ปุ่น' };
const MARKS = { cheek: 'แก้มและอกขาว', blaze: 'แถบกลางหน้า', chest: 'เฉพาะอกกับเท้า', mask: 'หน้ากากเข้ม', none: 'ไม่มี' };

const STYLES = { cute: 'น่ารัก', ink: 'การ์ตูนหมึก', real: 'เสมือนจริง' };
// Tops and trousers are chosen separately; color, ink (second colour), pat and sleeve are what each one starts with.
const TOPS = {
  none: { name: 'ไม่ใส่' },
  tank: { name: 'เสื้อกล้าม', color: '#f3ead8', ink: '#c8402f', sleeve: 'none' },
  tee: { name: 'เสื้อยืด', color: '#d5584a', ink: '#fff3d6', sleeve: 'short' },
  polo: { name: 'โปโล', color: '#3f7f6d', ink: '#f6e3b4', sleeve: 'short' },
  shirt: { name: 'เชิ้ต', color: '#dfe9f0', ink: '#4c6f95', sleeve: 'long' },
  hawaii: { name: 'ฮาวาย', color: '#2f93a5', ink: '#fff3d6', sleeve: 'short', pat: 'flower' },
  hoodie: { name: 'ฮู้ด', color: '#8a7f96', ink: '#fff3d6', sleeve: 'long' },
  suit: { name: 'สูท', color: '#3c4763', ink: '#c8402f', sleeve: 'long' },
  engineer: { name: 'วิศวกร', color: '#a9c6da', ink: '#ef7c2b', sleeve: 'long' },
  electric: { name: 'ช่างไฟฟ้า', color: '#33476a', ink: '#e08a2c', sleeve: 'long' },
  robot: { name: 'โรบอตออโตเมชัน', color: '#3b4150', ink: '#27a3b5', sleeve: 'short' },
  builder: { name: 'เสื้อกั๊กสะท้อนแสง', color: '#ef7c2b', ink: '#fff3d6', sleeve: 'short' },
  chef: { name: 'เชฟ', color: '#fdf8ec', ink: '#4b4a5a', sleeve: 'long' },
  doctor: { name: 'เสื้อกาวน์', color: '#fbfaf4', ink: '#4f9d9a', sleeve: 'long', coat: true },
  police: { name: 'ตำรวจ', color: '#3f5878', ink: '#fff3d6', sleeve: 'short' },
  fire: { name: 'ดับเพลิง', color: '#b98a45', ink: '#fff3d6', sleeve: 'long', coat: true },
  barista: { name: 'ผ้ากันเปื้อน', color: '#3a3138', ink: '#a5683c', sleeve: 'short' },
  hiker: { name: 'แจ็กเกตเดินป่า', color: '#d9772f', ink: '#fbe2b4', sleeve: 'long' }
};
const PANTS = {
  none: { name: 'ไม่ใส่' },
  shorts: { name: 'ขาสั้น', color: '#f0a63c', ink: '#fff3d6' },
  slacks: { name: 'ขายาว', color: '#4b4a5a', ink: '#8d8a9c' },
  jeans: { name: 'ยีนส์ขายาว', color: '#4c6f95', ink: '#a9c3d6' },
  jshorts: { name: 'ยีนส์ขาสั้น', color: '#6d93b5', ink: '#c9dbe6' },
  work: { name: 'กางเกงช่าง', color: '#8a7a52', ink: '#5b4d30' },
  elephant: { name: 'กางเกงช้าง', color: '#33476a', ink: '#f6e3b4', pat: 'elephant' },
  track: { name: 'กางเกงวอร์ม', color: '#2f3340', ink: '#fbf8f0' },
  overall: { name: 'เอี๊ยม', color: '#4c6f95', ink: '#a9c3d6' }
};
const FABRICS = { none: 'ไม่มีลาย', stripe: 'ริ้วนอน', pin: 'ริ้วตั้ง', plaid: 'สก็อต', check: 'หมากรุก', dot: 'จุด', flower: 'ดอกไม้', elephant: 'ช้าง', paw: 'อุ้งเท้า', camo: 'พราง', circuit: 'วงจร' };
// Ready-made looks. Colours not given come from the garment itself.
const OUTFITS = {
  none: { name: 'ไม่ใส่ชุด', top: 'none', bottom: 'none' },
  casual: { name: 'เสื้อยืดยีนส์', top: 'tee', bottom: 'jeans' },
  engineer: { name: 'วิศวกร', top: 'engineer', bottom: 'work', hat: 'helmet', gearColor: '#fbf6ea', hold: 'plan' },
  electric: { name: 'ช่างไฟฟ้า', top: 'electric', bottom: 'work', bottomColor: '#33476a', hat: 'helmet', gearColor: '#f0b52c', hold: 'meter' },
  robot: { name: 'Robot automation', top: 'robot', bottom: 'slacks', glasses: 'safety', glassColor: '#27a3b5', hold: 'tablet' },
  travel: { name: 'นักท่องเที่ยว', top: 'hawaii', topColor: '#d5584a', bottom: 'elephant', hat: 'straw', gearColor: '#7a3b22', hold: 'map' },
  gym: { name: 'ฟิตเนส', top: 'tank', topColor: '#2f3340', bottom: 'shorts', bottomColor: '#c8402f', hold: 'dumbbell' },
  office: { name: 'พนักงานออฟฟิศ', top: 'suit', bottom: 'slacks', bottomColor: '#333b52' },
  chef: { name: 'เชฟ', top: 'chef', bottom: 'slacks', hat: 'chef' },
  doctor: { name: 'หมอ', top: 'doctor', bottom: 'slacks', bottomColor: '#4f9d9a' },
  police: { name: 'ตำรวจ', top: 'police', bottom: 'slacks', bottomColor: '#2c3a55', hat: 'police' },
  fire: { name: 'นักดับเพลิง', top: 'fire', bottom: 'work', bottomColor: '#8a6434', hat: 'helmet', gearColor: '#c8402f' },
  builder: { name: 'ช่างก่อสร้าง', top: 'builder', bottom: 'jeans', hat: 'helmet', gearColor: '#f0b52c' },
  farmer: { name: 'ชาวสวน', top: 'shirt', topColor: '#b9443c', topPat: 'plaid', topInk: '#ffe3b0', bottom: 'overall', hat: 'straw', gearColor: '#7a3b22' },
  barista: { name: 'บาริสต้า', top: 'barista', bottom: 'slacks', bottomColor: '#57505a' },
  beach: { name: 'เที่ยวทะเล', top: 'hawaii', bottom: 'shorts', hat: 'straw', gearColor: '#c8402f' },
  hiker: { name: 'เดินป่า', top: 'hiker', bottom: 'shorts', bottomColor: '#8a7a52', hat: 'cap', gearColor: '#5d7445' }
};
const startTop = id => { const q = TOPS[id]; return id === 'none' ? { top: id } : { top: id, topColor: q.color, topInk: q.ink, topPat: q.pat || 'none', sleeve: q.sleeve === 'none' ? 'short' : q.sleeve }; };
const startPants = id => { const q = PANTS[id]; return id === 'none' ? { bottom: id } : { bottom: id, bottomColor: q.color, bottomInk: q.ink, bottomPat: q.pat || 'none' }; };
const lookOf = id => { const { name, ...q } = OUTFITS[id]; return { ...startTop(q.top), ...startPants(q.bottom), hat: 'none', glasses: 'none', ...q }; };

/* Cloth prints in one colour, covering x 0 to 660 and y 300 to 1240. */
function fabric(kind, col) {
  const R = rng(5), f = (d, o) => `<path d="${d}" fill="${col}"${o ? ` opacity="${o}"` : ''}/>`; let s = '', d = '';
  const grid = (sx, sy, fn) => { for (let y = 310, j = 0; y < 1240; y += sy, j++) for (let x = (j % 2) * sx / 2; x < 670; x += sx) fn(x, y, j); };
  if (kind === 'stripe') { for (let y = 310; y < 1240; y += 44) d += `M0 ${y}h680v18H0z`; return f(d); }
  if (kind === 'pin') { for (let x = 4; x < 680; x += 30) d += `M${x} 300h7v940h-7z`; return f(d); }
  if (kind === 'plaid') { for (let i = 0; i < 960; i += 50) s += `<path d="M${i} 300h15v940h-15zM0 ${i + 300}h680v15H0z" fill="#3a1a22" opacity=".36"/><path d="M${i + 28} 300h4v940h-4zM0 ${i + 328}h680v4H0z" fill="${col}" opacity=".85"/>`; return s; }
  if (kind === 'check') { for (let y = 300, j = 0; y < 1240; y += 34, j++) for (let x = (j % 2) * 34; x < 680; x += 68) d += `M${x} ${y}h34v34h-34z`; return f(d); }
  if (kind === 'dot') { grid(46, 40, (x, y) => { d += `M${x - 8} ${y}a8 8 0 1 0 16 0a8 8 0 1 0-16 0z`; }); return f(d); }
  if (kind === 'flower') { grid(76, 62, (x, y) => { const a = R() * 6; for (let i = 0; i < 5; i++) s += `<circle cx="${r1(x + Math.cos(a + i * 1.2566) * 12)}" cy="${r1(y + Math.sin(a + i * 1.2566) * 12)}" r="9" fill="${col}"/>`; s += `<circle cx="${x}" cy="${y}" r="6" fill="#ef7d5a"/>`; }); return s; }
  if (kind === 'elephant') { grid(74, 92, (x, y, j) => { s += `<g transform="translate(${x} ${y})${j % 2 ? ' scale(-1 1)' : ''}"><path d="M-25-4C-26-15-16-21-6-17C6-22 24-17 25 0V19H15V9H2V19H-7V11C-12 12-15 11-18 9C-18 17-20 22-28 22C-31 22-31 18-28 18C-24 17-25 8-25-4Z" fill="${col}"/></g>`; }); for (let y = 356; y < 1240; y += 92) s += `<path d="M0 ${y}${'l10 9l10-9'.repeat(34)}" fill="none" stroke="${col}" stroke-width="4"/>`; return s; }
  if (kind === 'paw') { grid(70, 62, (x, y, j) => { d += path([[x - 11, y + 6], [x, y - 3], [x + 11, y + 6], [x + 8, y + 14], [x, y + 12], [x - 8, y + 14]]); for (const b of [[-13, -4], [-5, -12], [5, -12], [13, -4]]) d += `M${x + b[0] - 4} ${y + b[1]}a4 5 0 1 0 8 0a4 5 0 1 0-8 0z`; }); return f(d); }
  if (kind === 'camo') { let e = ''; grid(96, 80, (x, y) => { d += path(blob(R, x + R() * 30, y + R() * 30, 24 + R() * 18, .45, 8)); e += path(blob(R, x + 40 + R() * 30, y + 30 + R() * 30, 14 + R() * 14, .45, 7)); }); return f(d, .8) + `<path d="${e}" fill="${INK}" opacity=".45"/>`; }
  if (kind === 'circuit') { grid(110, 84, (x, y, j) => { const h = j % 2 ? -1 : 1; s += `<path d="M${x} ${y}h34l${18} ${18 * h}v${30 * h}M${x + 8} ${y + 16 * h}v${34 * h}h${22}" fill="none" stroke="${col}" stroke-width="4"/>`; for (const b of [[0, 0], [52, 48 * h], [30, 50 * h]]) s += `<circle cx="${x + b[0]}" cy="${y + b[1]}" r="6.5" fill="${col}"/>`; }); return s; }
  return '';
}

/* ---------- coat patterns (1400 x 1000 field, clipped to each part) ---------- */
function blob(R, x, y, r, rough = .28, n = 8) { const a0 = R() * 6; return Array.from({ length: n }, (_, i) => { const a = a0 + i / n * 2 * Math.PI, k = r * (1 - rough + R() * rough * 2); return [x + Math.cos(a) * k * 1.12, y + Math.sin(a) * k]; }); }
function coat(kind, c, seed, D, scale, up) {
  const R = rng(seed + 3), f = (d, o) => `<path d="${d}" fill="${c.third}"${o ? ` opacity="${o}"` : ''}/>`;
  let h = '', s = '';
  const grid = (step, fn) => { for (let y = 20, j = 0; y < 1020; y += step * .86, j++) for (let x = 0 + (j % 2) * step / 2; x < 1150; x += step) fn(x, y, j); };
  const jit = () => R() - .5;
  if (kind === 'saddle') {
    h = f(path([[150, 20], [455, 20], [480, 300], [425, 262], [405, 200], [330, 168], [262, 205, 1], [226, 140], [190, 196, 1], [140, 190]]));
    if (up) s = f(path([[420, 300], [540, 320], [580, 400], [760, 420], [700, 640], [560, 780], [500, 730], [480, 760, 1], [462, 690], [436, 700, 1], [446, 610], [424, 590, 1], [440, 500], [416, 470, 1]]));
    else s = f(path([[400, 200], [520, 300], [640, 350], [770, 440], [750, 540, 1], [716, 505], [690, 560, 1], [655, 500], [610, 530, 1], [585, 470], [545, 490, 1], [510, 410], [470, 420, 1], [430, 320]].map(D)) + path([[560, 380], [590, 230], [760, 180], [760, 300], [720, 290, 1], [700, 360], [660, 330, 1], [640, 420]].map(D)));
  } else if (kind === 'patch') {
    h = f(path(blob(R, 362 + jit() * 24, 150, 102, .12, 9)) + path(blob(R, 150, 160 + jit() * 20, 62, .16)));
    if (up) s = f([[470, 540, 100], [210, 700, 62], [400, 790, 54], [620, 560, 62], [150, 540, 40]].map(b => path(blob(R, b[0] + jit() * 40, b[1] + jit() * 40, b[2], .2, 9))).join(''));
    else s = f(path(blob(R, 640 + jit() * 60, 420, 118, .2, 10).map(D)) + path(blob(R, 480 + jit() * 50, 560, 62, .25).map(D)) + path(blob(R, 710, 620 + jit() * 50, 52, .25).map(D)) + path(blob(R, 690 + jit() * 40, 290, 66, .2).map(D)));
  } else if (kind === 'spots') {
    let q = '', g = ''; grid(64 * scale, (x, y) => { const X = x + jit() * 34 * scale, Y = y + jit() * 34 * scale, d = path(blob(R, X, Y, (7 + R() * 15) * scale, .2, 6)); q += d; if (X > 365 || Y < 180 || X < 105) g += d; });
    h = f(g); s = f(q);
  } else if (kind === 'brindle') {
    for (let y = 30; y < 1000; y += 30 * scale) for (let x = (y % 60) * 2; x < 1150; x += 150) {
      const a = x + jit() * 60, b = y + jit() * 16, l = 50 + R() * 60; h += brush([[a, b], [a + l * .5, b + 20 + jit() * 16], [a + l, b + 12 + jit() * 24]], (9 + R() * 8) * scale, c.third, .8);
    } s = h;
  } else if (kind === 'merle') {
    let a = '', b = ''; grid(92 * scale, (x, y) => { a += path(blob(R, x + jit() * 70, y + jit() * 60, (18 + R() * 34) * scale, .42, 9)); if (R() > .35) b += path(blob(R, x + jit() * 90, y + jit() * 80, (5 + R() * 12) * scale, .4, 7)); });
    h = s = f(a, .5) + f(b);
  } else if (kind === 'stripe') {
    for (let y = 10; y < 1010; y += 56 * scale) h += `<path d="M-10 ${r1(y)}Q300 ${r1(y + 50)} 600 ${r1(y)}T1200 ${r1(y)}" fill="none" stroke="${c.third}" stroke-width="${r1(22 * scale)}"/>`; s = h;
  } else if (kind === 'check') {
    const q = 44 * scale; let d = ''; for (let y = 0, j = 0; y < 1000; y += q, j++) for (let x = (j % 2) * q; x < 1150; x += q * 2) d += `M${r1(x)} ${r1(y)}h${r1(q)}v${r1(q)}h${r1(-q)}z`;
    h = s = `<g transform="rotate(-8 400 500)">${f(d)}</g>`;
  } else if (kind === 'leopard') {
    grid(66 * scale, (x, y) => { const X = x + jit() * 22, Y = y + jit() * 22, r = (14 + R() * 8) * scale, a = R() * 6; h += f(path(blob(R, X, Y, r * .7, .2, 6)), .45);
      for (let k = 0; k < 3; k++) { const t = a + k * 2.1; h += brush([0, .5, 1].map(u => [X + Math.cos(t + u * 1.4) * r, Y + Math.sin(t + u * 1.4) * r]), 10 * scale, c.third, .3); } }); s = h;
  } else if (kind === 'camo') {
    let a = '', b = ''; grid(120 * scale, (x, y) => { a += path(blob(R, x + jit() * 60, y + jit() * 50, (34 + R() * 26) * scale, .45, 8)); b += path(blob(R, x + 50 + jit() * 60, y + 30 + jit() * 50, (20 + R() * 20) * scale, .45, 7)); });
    h = s = f(a) + `<path d="${b}" fill="${c.second}" opacity=".75"/>`;
  } else if (kind === 'flower') {
    grid(88 * scale, (x, y) => { const X = x + jit() * 16, Y = y + jit() * 16, r = (11 + R() * 4) * scale, a = R() * 6; for (let k = 0; k < 5; k++) { const t = a + k * 1.2566; h += `<circle cx="${r1(X + Math.cos(t) * r)}" cy="${r1(Y + Math.sin(t) * r)}" r="${r1(r * .78)}" fill="${c.third}"/>`; } h += `<circle cx="${r1(X)}" cy="${r1(Y)}" r="${r1(r * .55)}" fill="${c.second}"/>`; }); s = h;
  } else if (kind === 'wave') {
    const r = 42 * scale; for (let y = 0, j = 0; y < 1040; y += r * .5, j++) for (let x = (j % 2) * r; x < 1150; x += r * 2) h += `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="${c.base}"/>` + [.92, .6, .28].map(k => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r * k)}" fill="none" stroke="${c.third}" stroke-width="${r1(5 * scale)}"/>`).join(''); s = h;
  }
  return { h, s };
}

/* ---------- the dog ---------- */
function drawDog(o) {
  let B = null; const B0 = BREEDS[o.breed], worn = o.view === 'up' ? { top: o.top && o.top !== 'none' ? o.top : '', bottom: o.bottom && o.bottom !== 'none' ? o.bottom : '' } : { top: '', bottom: '' }, breedB = o.style === 'real' ? { ...B0, fat: B0.fat * .93, leg: 1 + (B0.leg - 1) * 1.1 + (o.view === 'up' ? .45 : o.view === 'stand' ? 0 : .2), snout: B0.snout, len: B0.len * .8 } : o.style === 'cute' ? { ...B0, leg: B0.leg * .74, fat: B0.fat * 1.02, len: B0.len * .6, snout: Math.min(8, B0.snout * .25), slim: 1.03 } : B0, c = o, real = o.style === 'real', cute = o.style === 'cute', W = (real ? 2.5 : cute ? 6 : 4.3) * (o.line || 1), id = 'd' + (drawDog.n = (drawDog.n || 0) + 1), K = o.scale || 1;
  B = breedB;
  const headOnly = o.view === 'head', pose = headOnly ? 'head' : ['stand', 'up', 'sit'].includes(o.view) ? o.view : 'run';
  // personal build: each runs from -1 (thin, short) to 1 (round, tall); 0 is the breed itself
  const fatK = o.build || 0, faceK = o.face || 0, tallK = o.tall || 0;
  if (fatK || tallK || o.muzzle) B = { ...B, fat: B.fat * (1 + fatK * (fatK > 0 ? .3 : .24)), leg: B.leg * (1 + tallK * .3) * (o.view === 'up' ? 1 : 1 - fatK * (fatK > 0 ? .42 : .25)), len: B.len + (tallK > 0 ? tallK * 20 : 0) + (o.view === 'up' ? 0 : fatK * 30), snout: B.snout + (o.muzzle || 0) * (real ? 0 : cute ? .55 : 1) };
  const widen = y => 1 + faceK * (faceK > 0 ? .25 : .2) * ease((y - 195) / 105), chin = y => y > 330 ? 330 + (y - 330) * (1 + Math.abs(faceK) * .14) : y;
  let defs = '', box = [], clips = 0;
  // body deformation: depth, leg length, then length
  const D = p => { let [x, y, k] = p; if (y > 450) y = 450 + (y - 450) * B.fat; const knee = 450 + 190 * B.fat; if (y > knee) y = knee + (y - knee) * B.leg; x += B.len * ease((x - 440) / 190); return [x, y, k]; };
  // legs only: everything under the knee stretches, but the belly line must not
  const BD = p => { let [x, y, k] = p; if (y > 450) y = 450 + (y - 450) * B.fat; x += B.len * ease((x - 440) / 190); return [x, y, k]; };
  // head deformation: muzzle reach and cheek width
  const H = p => { if (real) return [258 + (p[0] - 258) * (B.slim < .9 ? .95 : 1) * widen(p[1]), chin(p[1]), p[2]]; let [x, y, k] = p; x -= B.snout * ease((330 - x) / 150) * Math.exp(-(((y - 275) / 75) ** 2)); if (y > 210) x = 285 + (x - 285) * (1 + (B.slim - 1) * ease((y - 210) / 100)); return [285 + (x - 285) * widen(y), chin(y), k]; };
  const pat = coat(c.pattern, c, c.seed || 1, D, K, o.view === 'up');
  defs += `<g id="${id}h">${pat.h}</g><g id="${id}s">${pat.s}</g>`;
  if (o.dapple) { const R = rng(41); let d = ''; for (let y = 40; y < 900; y += 74) for (let x = 20; x < 900; x += 86) if (R() > .45) d += path(blob(R, x + R() * 50, y + R() * 40, 12 + R() * 20, .3, 7)); defs += `<path id="${id}l" d="${d}" fill="#fff3cf" opacity=".26"/>`; }
  // lifelike coat: a few loose pen strokes, soft light from above, and combed edges
  const fluff = B.curl ? .5 : B.fur ? 1 : B.ear === 'prick' ? .8 : .28, FH = p => H([(p[0] - 175) * (B.flat ? 1.13 : 1.11) + 252, (p[1] - 232) * (B.flat ? .98 : 1.05) + 231, p[2]]);
  if (real) defs += `${[['v', 290, 900], ['w', 90, 480]].map(([k, a, b]) => `<linearGradient id="${id}${k}" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="${a}" y2="${b}"><stop stop-color="#fff" stop-opacity=".3"/><stop offset=".4" stop-color="#fff" stop-opacity="0"/><stop offset=".55" stop-color="${SHADE}" stop-opacity="0"/><stop offset="1" stop-color="${SHADE}" stop-opacity=".15"/></linearGradient>`).join('')}`;
  const HR = rng(97), hairs = p => { if (pose === 'stand' || pose === 'sit' || headOnly) return ''; const X = p.map(v => v[0]), Y = p.map(v => v[1]), x1 = Math.max(...X), y1 = Math.max(...Y); let s = '';
    for (let y = Math.min(...Y) + 20; y < y1; y += 74) for (let x = Math.min(...X) + 10; x < x1; x += 74) if (HR() > .5) { const a = x + HR() * 50, b = y + HR() * 40, l = 20 + HR() * 16; for (let i = 0; i < 2 + fluff; i++) s += brush([[a + i * 9, b + i * 4], [a + i * 9 + 1, b + i * 4 + l * .5], [a + i * 9 + 6, b + i * 4 + l * (1 - i * .15)]], W * .7, INK, .8); }
    return `<g opacity=".6">${s}</g>`; };
  const pelt = (p, open, soft = 1) => !real ? p : B.curl ? fur(p, 'curl', 32, 7 * soft, () => true, [0, 1], open) : locks(p, 13 * fluff * (soft < 1 ? .4 : 1), 26, v => v[1] < Math.max(...p.map(q => q[1])) - 62, () => [.25, 1], 7, open);
  let fades = 0; // the top of a front limb melts into the trunk
  const melt = (q, s) => { if (!real || pose === 'up') return s; const y = Math.min(...q.map(v => v[1])), m = `${id}f${fades++}`; defs += `<linearGradient id="${m}g" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="${r1(y + 6)}" y2="${r1(y + 92)}"><stop stop-color="#000"/><stop offset="1" stop-color="#fff"/></linearGradient><mask id="${m}" maskUnits="userSpaceOnUse" x="-500" y="-500" width="2500" height="2500"><path d="M-500-500h2500v2500h-2500z" fill="url(#${m}g)"/></mask>`; return `<g mask="url(#${m})">${s}</g>`; };
  const clip = (d, inner) => { const n = id + 'c' + clips++; defs += `<clipPath id="${n}"><path d="${d}"/></clipPath>`; return `<g clip-path="url(#${n})">${inner}</g>`; };
  const fill = (p, col, op) => `<path d="${path(p)}" fill="${col}"${op ? ` opacity="${op}"` : ''}/>`;
  const edge0 = p => real ? locks(p, 9 * fluff + 1, 42, undefined, undefined, 9) : p, shade = (p, op = .36) => fill(edge0(p), SHADE, real ? op * .58 : op);
  // one painted part: base, pattern, marking, shadow, all clipped to the part
  const part = (p, which, over, bare) => { const d = path(p); return clip(d, `<path d="${d}" fill="${c.base}"/>${bare || c.pattern === 'none' ? '' : `<use href="#${id + which}"${real && which === 's' && pose === 'stand' ? ' transform="translate(50 62) scale(.72)"' : real && which === 's' && pose === 'sit' ? ' transform="translate(40 190) scale(.68 .9)"' : ''}/>`}${over}${real ? `<path d="${d}" fill="url(#${id}${which === 'h' ? 'w' : 'v'})"/>${hairs(p)}` : ''}${o.dapple ? `<use href="#${id}l"/>` : ''}`); };
  const sil = []; // silhouettes, for the sticker edge
  const has = (...m) => m.includes(c.mark), second = c.second;
  const pink = '#d98a86';

  /* body */
  let body = '';
  const white = has('cheek', 'blaze', 'chest');
  const shape = (p, col, over = '', w = W) => { sil.push(p); return contour(p, w) + clip(path(p), fill(p, col) + over); };
  // several shadow planes merged into one, so overlaps never get darker
  const shadeAll = (list, op = .36) => `<path d="${list.map(p => path(edge0(turn(p) > 0 ? p : p.slice().reverse()))).join('')}" fill="${SHADE}" opacity="${real ? op * .58 : op}"/>`;
  const marks = (list, f, w = W * .8) => cute && w < W * .9 ? '' : list.map(t => brush(t.map(f), w, INK, .9)).join('');

  /* things to hold: point lists around the grip at 0,0 */
  const prop = (kind, x, y, rot = 0, k = 1) => {
    const a = rot * Math.PI / 180, M = p => [x + (p[0] * Math.cos(a) - p[1] * Math.sin(a)) * k, y + (p[0] * Math.sin(a) + p[1] * Math.cos(a)) * k, p[2]], Q = l => l.map(M);
    const oval = (cx, cy, rx, ry, n = 8) => Array.from({ length: n }, (_, i) => [cx + rx * Math.cos(i / n * 6.2832), cy + ry * Math.sin(i / n * 6.2832)]);
    if (kind === 'beer') {
      const ring = [[-44, -52], [0, -56], [26, -30], [28, 14], [8, 46], [-44, 50], [-44, 24], [-10, 20], [0, 0], [-4, -24], [-44, -26]];
      const glass = [[-164, -84, 1], [-34, -84, 1], [-36, 0], [-42, 82], [-58, 94], [-140, 94], [-156, 82], [-162, 0]], foam = fur(oval(-99, -92, 78, 30, 10), 'curl', 42, 13);
      return shape(Q(ring), '#e9f4f4', fill(Q([[10, -60], [20, 0], [0, 60], [60, 60], [60, -60]]), SHADE, .25)) + shape(Q(glass), '#e9f4f4', fill(Q([[-150, -84, 1], [-48, -84, 1], [-50, 0], [-54, 68], [-66, 76], [-132, 76], [-144, 68], [-148, 0]]), '#f2a92b')
        + fill(Q([[-82, -90, 1], [-30, -90, 1], [-30, 100, 1], [-96, 100, 1], [-76, 40]]), '#c8642a', .5) + [-118, -82].map(q => brush(Q([[q, -40], [q - 1, 10], [q + 2, 62]]), 5, '#c8742a', .6)).join('')
        + [[-128, 40, 6], [-104, 10, 5], [-100, 52, 4], [-132, -12, 4], [-66, 30, 5], [-70, -14, 4]].map(b => fill(Q(oval(b[0], b[1], b[2], b[2], 6)), '#ffe9a8')).join('') + brush(Q([[-138, -44], [-141, 0], [-136, 48]]), 11, '#fff8dc', .5))
        + shape(Q(foam), '#fffaf0', fill(Q([[-190, -70], [-130, -78], [-60, -80], [-24, -106], [0, -60], [-60, -40], [-180, -40]]), SHADE, .24)) + marks([[[-130, -96], [-118, -108], [-104, -100]], [[-84, -104], [-72, -112], [-60, -102]]], M)
        + (pose === 'stand' ? '' : [[-176, -132, 9], [-142, -150, 6], [-40, -146, 8]].map(b => shape(Q(oval(b[0], b[1], b[2], b[2] * 1.25, 6)), '#fffaf0', '', W * .7)).join(''));
    }
    if (kind === 'tea') {
      const straw = [[4, -128, 1], [22, -232, 1], [40, -228, 1], [24, -126, 1]], cup = [[-60, -128, 1], [60, -128, 1], [42, 84], [30, 92], [-30, 92], [-42, 84]], lid = [[-68, -142], [-60, -154], [60, -154], [68, -142], [60, -126], [-60, -126]];
      return shape(Q(straw), c.gearColor) + shape(Q(cup), '#f6e3c4', fill(Q([[-70, -92], [-20, -100], [30, -90], [80, -98], [60, 120], [-60, 120]]), '#e07b32') + fill(Q([[-70, -92], [-20, -100], [30, -90], [80, -98], [70, -70], [30, -52], [0, -72], [-30, -48], [-66, -64]]), '#f3b676')
        + [[-22, 74], [0, 80], [22, 72], [-12, 56], [12, 56], [-26, 44]].map(b => fill(Q(oval(b[0], b[1], 10, 10, 6)), '#3a1a22')).join('') + fill(Q([[24, -140, 1], [80, -140, 1], [60, 110, 1], [8, 110, 1], [20, 0]]), SHADE, .28) + brush(Q([[-42, -104], [-37, -40], [-30, 30]]), 10, '#fff4dd', .5)) + shape(Q(lid), '#fff6e4', fill(Q([[-60, -134], [70, -134], [70, -110], [-60, -110]]), SHADE, .24));
    }
    if (kind === 'ice') {
      const cone = [[-46, -58, 1], [46, -58, 1], [6, 92], [-6, 92]], s1 = [[-60, -60], [-62, -100], [-30, -134], [20, -136], [58, -108], [62, -62], [40, -48], [24, -62], [4, -44], [-18, -62], [-38, -48]], s2 = [[-44, -128], [-40, -168], [-8, -192], [30, -184], [50, -150], [44, -122], [18, -114], [-4, -124], [-26, -114]];
      return shape(Q(cone), '#dfa155', [-60, -30, 0, 30, 60].map(q => brush(Q([[q - 40, -70], [q + 40, 90]]), 5, '#9c5a30', .2) + brush(Q([[q + 40, -70], [q - 40, 90]]), 5, '#9c5a30', .2)).join('') + fill(Q([[16, -70], [60, -70], [20, 100], [-4, 100]]), SHADE, .3))
        + shape(Q(s2), '#fdf1d6', fill(Q([[20, -200], [26, -150], [-30, -122], [-20, -100], [70, -100], [70, -190]]), SHADE, .26)) + shape(Q(s1), '#ef8f8f', fill(Q([[40, -140], [34, -90], [-40, -66], [-50, -30], [80, -30], [80, -140]]), SHADE, .28) + brush(Q([[-44, -84], [-38, -106], [-20, -118]]), 9, '#ffe3dc', .6));
    }
    if (kind === 'flower') {
      const stem = [[-6, -120, 1], [6, -120, 1], [10, -20], [4, 100, 1], [-8, 100, 1], [-4, -20]], leaf = [[2, -40, 1], [34, -82], [70, -84, 1], [52, -50]], bloom = fur(oval(0, -160, 46, 46, 10), 'curl', 42, 26);
      return shape(Q(stem), '#6d8c45') + shape(Q(leaf), '#8aa853') + shape(Q(bloom), '#f4b92f', fill(Q([[30, -240], [30, -160], [-20, -120], [-60, -110], [-20, -80], [90, -90], [90, -220]]), SHADE, .26)) + shape(Q(oval(0, -160, 24, 24)), '#7a3b22', brush(Q([[-14, -162], [-8, -174], [4, -178]]), 6, '#d08a54', .6));
    }
    const hard = l => l.map(v => [v[0], v[1], 1]), sheet = (l, col, over = '') => shape(Q(l), col, over), strokeL = (l, w, col, open = true) => `<path d="M${Q(l).map(v => r1(v[0]) + ' ' + r1(v[1])).join('L')}${open ? '' : 'Z'}" fill="none" stroke="${col}" stroke-width="${r1(w * k)}" stroke-linejoin="round" stroke-linecap="round"/>`;
    if (kind === 'map') return sheet([[-190, -96, 1], [-122, -78, 1], [-122, 76, 1], [-190, 58, 1]], '#f6e3b4', fill(Q([[-190, 0], [-160, -20], [-122, 10], [-122, 90], [-200, 90]]), '#a8c98a')) + sheet([[-122, -78, 1], [-50, -98, 1], [-50, 56, 1], [-122, 76, 1]], '#f9ecc8', fill(Q([[-122, -90], [-90, -84], [-70, -40], [-90, 0], [-122, 10]]), '#8fc4d4') + strokeL([[-110, 50], [-92, 20], [-76, 26], [-62, -10]], 6, '#c8402f')) + sheet([[-50, -98, 1], [20, -78, 1], [20, 74, 1], [-50, 56, 1]], '#f6e3b4', fill(Q([[-20, 20], [20, 0], [40, 90], [-50, 80], [-50, 40]]), '#a8c98a') + strokeL([[-50, -24], [-30, -40], [-10, -34]], 6, '#c8402f') + strokeL([[-16, -62], [4, -42]], 8, '#c8402f') + strokeL([[4, -62], [-16, -42]], 8, '#c8402f')) + strokeL([[-168, -52], [-144, -46]], 4, INK) + strokeL([[-168, -38], [-150, -33]], 4, INK);
    if (kind === 'dumbbell') { const plate = (x, w, h, col) => sheet(hard([[x - w, -h + 8], [x - w + 7, -h], [x + w - 7, -h], [x + w, -h + 8], [x + w, h - 8], [x + w - 7, h], [x - w + 7, h], [x - w, h - 8]]), col, fill(Q([[x - w, h * .2], [x + w, h * .2], [x + w, h + 9], [x - w, h + 9]]), SHADE, .36) + strokeL([[x - w + 9, -h + 16], [x - w + 9, h * .1]], 5, '#ffffff')); return sheet([[-128, -11, 1], [128, -11, 1], [128, 11, 1], [-128, 11, 1]], '#c9d1d6', fill(Q([[-130, 2], [130, 2], [130, 14], [-130, 14]]), SHADE, .3)) + plate(-104, 13, 46, '#59606f') + plate(-76, 15, 64, '#3d4352') + plate(104, 13, 46, '#59606f') + plate(76, 15, 64, '#3d4352'); }
    if (kind === 'wrench') return sheet([[-15, -96], [-46, -124], [-50, -168], [-28, -194, 1], [-22, -150, 1], [4, -140, 1], [26, -158, 1], [24, -200, 1], [50, -172], [46, -126], [17, -96], [15, 70], [30, 96], [14, 122], [-14, 122], [-30, 96], [-15, 70]], '#c3ccd2', fill(Q([[4, -220], [4, 130], [70, 130], [70, -220]]), SHADE, .3) + strokeL([[-6, -90], [-6, 60]], 5, '#ffffff')) + sheet([[-10, 96], [0, 86], [10, 96], [0, 106]], '#5f5560');
    if (kind === 'tablet') return sheet(hard([[-172, -118], [-164, -126], [6, -126], [14, -118], [14, 88], [6, 96], [-164, 96], [-172, 88]]), '#33313d', fill(Q([[-158, -112, 1], [0, -112, 1], [0, 82, 1], [-158, 82, 1]]), '#173a4a') + [[-140, 40, 22], [-106, 10, 52], [-72, -10, 72]].map(b => fill(Q([[b[0], b[1], 1], [b[0] + 22, b[1], 1], [b[0] + 22, 62, 1], [b[0], 62, 1]]), '#3fc1c9')).join('') + strokeL([[-142, -40], [-110, -66], [-80, -54], [-46, -90], [-14, -80]], 7, '#f2a92b') + strokeL([[-40, 62], [-40, 24], [-18, 0]], 9, '#fff6e4') + fill(Q(oval(-18, 0, 9, 9)), '#ef7d5a') + fill(Q(oval(-40, 24, 7, 7)), '#ef7d5a') + fill(Q([[-60, -140], [-20, -140], [-110, 110], [-150, 110]]), '#ffffff', .1));
    if (kind === 'camera') return sheet(hard([[-150, -56], [-142, -64], [-112, -66], [-100, -88], [-48, -88], [-36, -66], [6, -64], [14, -56], [14, 48], [6, 56], [-142, 56], [-150, 48]]), '#4a4656', fill(Q([[-160, 16], [30, 16], [30, 70], [-160, 70]]), SHADE, .3) + strokeL([[-146, -36], [10, -36]], 5, '#c9ced6')) + sheet(oval(-76, 2, 44, 44, 10), '#c9ced6') + sheet(oval(-76, 2, 32, 32, 10), '#1d2a3a', fill(Q(oval(-86, -8, 11, 11)), '#8fc4d4')) + sheet([[-138, -78, 1], [-118, -78, 1], [-118, -64, 1], [-138, -64, 1]], '#c8402f') + fill(Q(oval(-6, -48, 7, 7)), '#f2b632');
    if (kind === 'plan') return sheet([[-176, -104, 1], [-26, -130, 1], [-12, 46, 1], [-160, 72, 1]], '#3f7fa8', [[[-170, -60], [-14, -88]], [[-166, -16], [-12, -44]], [[-164, 28], [-10, 0]], [[-130, -114], [-116, 66]], [[-80, -122], [-66, 58]]].map(z => strokeL(z, 2, '#9cc9de')).join('') + strokeL([[-146, 34], [-150, -40], [-104, -84], [-50, -58], [-46, 16]], 7, '#fbf8f0', false) + strokeL([[-110, 28], [-113, -14], [-86, -18], [-83, 22]], 6, '#fbf8f0')) + sheet([[-34, -140, 1], [-16, -148], [4, -138, 1], [18, 50, 1], [0, 62], [-18, 54, 1]], '#5b9cc2', fill(Q([[-4, -160], [8, 70], [40, 70], [30, -160]]), SHADE, .3)) + fill(Q(oval(-15, -140, 9, 6)), '#eaf4f8');
    if (kind === 'meter') return strokeL([[-60, 70], [-110, 120], [-150, 70], [-150, -20]], 5 + W * 1.6 / k, INK) + strokeL([[-60, 70], [-110, 120], [-150, 70], [-150, -20]], 5, '#c8402f') + sheet([[-158, -62, 1], [-142, -62, 1], [-138, 6], [-162, 6]], '#c8402f') + strokeL([[-150, -62], [-150, -92]], 6, INK) + sheet(hard([[-104, -106], [-92, -118], [2, -118], [14, -106], [14, 74], [2, 86], [-92, 86], [-104, 74]]), '#f2b632', fill(Q([[-20, -130], [-20, 100], [40, 100], [40, -130]]), SHADE, .24)) + sheet([[-86, -100, 1], [-4, -100, 1], [-4, -52, 1], [-86, -52, 1]], '#cfe3c8', strokeL([[-76, -88], [-60, -88], [-60, -64], [-76, -64], [-76, -88]], 5, INK) + strokeL([[-48, -88], [-32, -88], [-32, -76], [-48, -76], [-48, -64], [-32, -64]], 5, INK) + strokeL([[-18, -88], [-18, -64]], 5, INK)) + sheet(oval(-45, 2, 28, 28, 10), '#4a4656', strokeL([[-45, 2], [-33, -16]], 7, '#fff6e4')) + fill(Q(oval(-72, 62, 8, 8)), '#c8402f') + fill(Q(oval(-45, 62, 8, 8)), INK);
    if (kind === 'bone') {
      const b = [[-70, -22], [-92, -50], [-126, -40], [-122, -8], [-138, 4], [-128, 36], [-96, 38], [-72, 18], [0, 14], [72, 18], [96, 38], [128, 36], [138, 4], [122, -8], [126, -40], [92, -50], [70, -22], [0, -16]];
      return shape(Q(b), '#fbf0d8', fill(Q([[-150, 12], [-100, 18], [-60, 2], [60, 0], [100, 14], [122, -12], [126, -60], [170, -40], [150, 60], [-150, 60]]), SHADE, .28)) + marks([[[-110, -30], [-102, -38], [-92, -36]], [[-118, 20], [-110, 26], [-100, 24]]], M);
    }
    return '';
  };

  if (!headOnly) {
    const up = pose === 'up';
    // upright torso: barrel width from belly depth, long breeds get a longer waist
    const U0 = p => { let [x, y, k] = p; x = 330 + (x - 330) * (real ? .9 : 1) * (1 + (B.fat - 1) * .9 + .13 * ease((y - 470) / 150) * (1 - .5 * ease((y - 740) / 80)) + Math.max(0, fatK) * .16 * Math.exp(-(((y - 640) / 120) ** 2))); const w = Math.max(-30, B.len) * .55 + tallK * 45; y += w * ease((y - 480) / 200); const hip = 740 + w; if (y > hip) y = hip + (y - hip) * (1 + (B.leg - 1) * .6); return [x, y, k]; };
    // trousers get longer legs, so their cut and print can be seen
    const reach = !worn.bottom ? 0 : cute ? 62 : 104, U = p => { const q = U0(p), hip = U0([0, 762])[1]; return [q[0], q[1] + reach * Math.max(0, Math.min(1, (q[1] - hip) / 74)), q[2]]; };
    const UT = p => { const q = U0([470, 690]); return [q[0] + (p[0] - 660) * .96, q[1] + (p[1] - 420) * .96, p[2]]; }, TL = up ? UT : pose === 'sit' ? p => [538 + fatK * (fatK < 0 ? 62 : 25) + (p[0] - 660) * .86, 730 + (p[1] - 420) * .86, p[2]] : BD;
    const tuft = (p, step, amp, test) => real ? pelt(p) : B.curl ? fur(p, 'curl', step * .8, 9, test) : B.fur ? fur(p, 'tuft', step, amp, test) : p;
    /* tail */
    const tails = {
      plume: [[600, 372], [588, 318], [628, 262], [706, 222], [796, 204], [880, 190, 1], [890, 262], [856, 336], [790, 396], [690, 432]],
      bob: [[668, 400], [690, 352], [736, 334], [772, 356], [766, 402], [722, 446]],
      whip: [[650, 396], [716, 340], [752, 262], [748, 176], [770, 150, 1], [794, 200], [796, 282], [762, 360], [704, 430]],
      curl: [[628, 378], [622, 318], [664, 276], [722, 282], [748, 330], [728, 382], [682, 410]],
      pom: [[660, 392], [712, 340], [742, 286], [776, 300], [756, 362], [706, 430]]
    };
    if (real && (pose === 'stand' || pose === 'sit')) {
      /* lifelike standing and sitting, drawn from scratch with slim legs and a combed coat */
      const sit = pose === 'sit', fl = B.curl ? .5 : B.fur ? 1 : B.ear === 'prick' ? .8 : .28;
      const Z = sit ? p => { let [x, y, k] = p; x = 960 + (x - 960) * 1.05 * (1 + (B.fat - .93) * 1.1 + Math.max(0, fatK) * .1) * (1 - .1 * (1 - fl)); if (y > 820) y = 820 + (y - 820) * (1 + (B.leg - 1) * .42); return [(x - 1055) * .622 + 330, (y - 458) * .622 + 400, k]; }
        : p => { let [x, y, k] = p; x += B.len * 1.1 * ease((x - 400) / 200); if (y > 520) y = 520 + (y - 520) * (1 + (B.fat - .93) * .8 * Math.max(0, 1 - (y - 520) / 700)); if (y > 740) y = 740 + (y - 740) * B.leg; return [(x - 219) * .734 + 286, (y - 370) * .734 + 296, k]; };
      const put = l => l.map(Z), down = () => [.15, 1], back = () => [.8, .6];
      const coatOf = (l, amp, step, test, flow, seed, open) => B.curl ? fur(put(l), 'curl', 34, 8, v => true, [0, 1], open) : locks(put(l), amp * fl, step * (.6 + fl * .4), test, flow, seed, open);
      const soft = (l, op) => `<path d="${l.map(q => { const z = put(q); return path(B.curl ? fur(z, 'curl', 40, 8) : locks(turn(z) > 0 ? z : z.reverse(), 9 * fl + 2, 44, undefined, undefined, 9)); }).join('')}" fill="${SHADE}" opacity="${op}"/>`;
      // small bundles of pen strokes: x, y, direction in degrees, length, how many
      const strands = l => l.map(([x, y, a, n, c]) => { const r = a * Math.PI / 180; return Array.from({ length: fl < .3 ? 1 : 1 + Math.round(x * 7 + y) % c }, (_, i) => { const o = (i - (c - 1) / 2) * 15, sx = x - Math.sin(r) * o + Math.cos(r) * i * 9, sy = y + Math.cos(r) * o + Math.sin(r) * i * 9, L = n * (1 - .22 * (i % 3)); return brush(put([[sx, sy], [sx + Math.cos(r - .12) * L * .5, sy + Math.sin(r - .12) * L * .5], [sx + Math.cos(r + .1) * L, sy + Math.sin(r + .1) * L]]), W * .65, INK, .8); }).join(''); }).join('');
      const piece = (q, sock, sh, open) => { sil.push(q); const s = part(q, 's', (white && sock ? fill(put(sock), second) : '') + sh); return (open ? melt(q, s) : contour(q, W) + s) + (open ? brush(q, W * 1.5, INK, .35) : ''); };
      const paws = l => l.map(([x, y]) => brush(put([[x, y], [x + 3, y + 14], [x, y + 27]]), W * .95, INK, .8) + brush(put([[x + 23, y + 1], [x + 27, y + 15], [x + 23, y + 29]]), W * .95, INK, .8)).join('');
      const everywhere = [[-900, -900], [2600, -900], [2600, 2600], [-900, 2600]];
      const sockAt = y => [[-100, y], [180, y + 8], [200, y + 50, 1], [222, y + 12], [245, y + 44, 1], [262, y + 6], [380, y], [400, y + 46, 1], [424, y + 8], [600, y + 4], [620, y + 50, 1], [645, y + 6], [900, y], [960, y + 40, 1], [1010, y + 6], [1080, y + 46, 1], [1110, y], [1500, y], [1500, 1700], [-100, 1700]];
      const tailOf = (up, T) => { // curled brush for spitz breeds; others keep their own tail
        if (B.tail === 'plume' && B.ear === 'prick') { const q = locks(up.map(Z), 13, 30, undefined, v => { const c = Z(T); const d = [v[1] - c[1], c[0] - v[0]], l = len(d); return [-d[0] / l, -d[1] / l]; }, 5); sil.push(q); return q; }
        return null; };
      const plainTail = ank => { const M = p => { const q = Z(ank); return [q[0] + (p[0] - 660) * .78, q[1] + (p[1] - 400) * .78, p[2]]; }; let q = tails[B.tail].map(M); if (B.tail === 'plume') q = locks(q, 15 * fl, 32, undefined, () => [.5, .7], 5); sil.push(q);
        let s = contour(q, W) + part(q, 's', (white && B.tail === 'whip' ? fill([[720, 120], [820, 120], [820, 226], [786, 214, 1], [774, 238], [756, 216, 1], [730, 226]].map(M), second) : '') + fill((B.tail === 'plume' ? [[596, 400], [690, 384], [784, 350], [850, 290], [878, 200], [960, 200], [920, 440], [700, 490]] : [[776, 150], [772, 260], [738, 346], [680, 410], [720, 470], [860, 380], [840, 150]]).map(M), SHADE, .2));
        if (B.tail === 'curl') s += brush([[742, 340], [716, 372], [676, 366], [662, 334], [684, 312], [706, 330]].map(M), W * 1.3);
        if (B.tail === 'pom') { const z = fur(Array.from({ length: 10 }, (_, i) => [776 + 62 * Math.cos(i * .628), 236 + 58 * Math.sin(i * .628)]).map(M), 'curl', 40, 11); sil.push(z); s += contour(z, W) + part(z, 's', fill([[720, 290], [790, 276], [840, 200], [900, 200], [900, 340], [740, 340]].map(M), SHADE, .2)); }
        return s; };
      const held = o.hold && o.hold !== 'none' ? o.hold : '';
      if (!sit) {
        const q = tailOf([[430, 372], [424, 312], [444, 260], [494, 230], [552, 230], [604, 258], [638, 308], [654, 372], [644, 424], [616, 444], [584, 408], [540, 390], [488, 398]], [545, 345]);
        body += q ? piece(q, [[400, 200], [560, 200], [540, 300], [470, 330], [440, 400], [380, 380]], soft([[[560, 300], [610, 330], [640, 300], [720, 320], [700, 480], [600, 470], [560, 400], [480, 420], [500, 370], [552, 360]]], .2)) + strands([[566, 378, -66, 46, 3], [592, 336, -62, 34, 2], [470, 300, -62, 40, 2], [520, 262, -20, 34, 2]]) : plainTail([585, 420]);
        body += piece(coatOf([[436, 690], [432, 770], [424, 840], [430, 896], [418, 936], [420, 956], [442, 962], [466, 950], [470, 900], [480, 840], [500, 770], [530, 690]], 4, 30, v => v[1] < Z([0, 850])[1], down), sockAt(850), soft([everywhere], .27)) + paws([[430, 932]]);
        if (held) { const g = Z([62, 812]); body += prop(held, g[0], g[1], held === 'beer' ? -8 : held === 'bone' ? -66 : held === 'dumbbell' ? -24 : -12, .74) + piece(coatOf([[170, 660], [140, 716], [104, 762], [76, 782], [50, 790], [38, 814], [50, 842], [84, 852], [124, 838], [170, 808], [230, 780], [276, 720]], 4, 28, v => v[0] > Z([130, 0])[0], down), [[0, 700], [120, 740], [128, 790, 1], [116, 810], [132, 840, 1], [110, 900], [0, 900]], soft([[[40, 838], [110, 828], [180, 780], [280, 700], [300, 860], [60, 890]]], .2)) + paws([[56, 800]]); }
        else body += piece(coatOf([[160, 680], [184, 766], [204, 850], [209, 930], [203, 982], [176, 1004], [167, 1024], [184, 1040], [236, 1040], [258, 1020], [260, 940], [267, 850], [282, 740]], 4, 28, v => v[1] < Z([0, 900])[1], down), sockAt(900), soft([[[236, 640], [232, 800], [238, 930], [226, 1010], [180, 1032], [190, 1070], [320, 1070], [320, 640]]], .2)) + paws([[186, 1012]]);
        const trunk = coatOf([[112, 420], [92, 480], [92, 546], [110, 606], [136, 660], [158, 700], [212, 722], [272, 744], [330, 742], [386, 748], [436, 720], [484, 696], [520, 700], [580, 690], [630, 640], [650, 570], [644, 490], [612, 424], [556, 380], [486, 360], [412, 362], [372, 334], [330, 312], [290, 300], [200, 380]], 13, 27, v => B.fur || B.allFur ? true : v[0] < Z([300, 0])[0] || v[1] < Z([0, 400])[1] && v[0] < Z([430, 0])[0], v => v[0] < Z([170, 0])[0] ? [.3, 1] : v[1] < Z([0, 440])[1] ? [1, .35] : [.35, .9], 11);
        body += piece(trunk, [[60, 380], [180, 420], [236, 500], [232, 600], [262, 690], [330, 720], [480, 676], [520, 660], [520, 800], [140, 800], [40, 600]],
          soft([[[110, 360], [210, 440], [300, 420], [380, 320], [420, 380], [404, 460], [350, 540], [330, 640], [380, 690], [470, 660], [530, 600], [560, 660], [700, 560], [720, 800], [160, 800], [190, 690], [150, 560], [90, 440]]], .17) + soft([[[90, 380], [200, 452], [320, 410], [372, 340], [350, 440], [270, 500], [180, 490], [110, 450]]], .15));
        body += strands([[126, 486, 66, 44, 3], [150, 560, 62, 40, 3], [206, 640, 58, 46, 3], [264, 690, 50, 36, 3], [420, 430, 116, 60, 3], [396, 520, 118, 46, 2], [352, 560, 110, 40, 3], [470, 410, 24, 40, 2], [566, 440, 52, 40, 2]]);
        body += piece(coatOf([[552, 430], [510, 520], [500, 610], [524, 700], [560, 770], [586, 836], [590, 900], [584, 948], [580, 972], [598, 988], [640, 988], [652, 968], [642, 920], [634, 850], [636, 770], [650, 690], [660, 600], [650, 500]], 7, 26, v => v[1] < Z([0, 800])[1] && (fl > .4 || v[1] < Z([0, 500])[1]), down, 8, true), sockAt(860), soft([[[560, 400], [552, 520], [576, 640], [604, 740], [616, 850], [612, 940], [590, 980], [620, 1040], [760, 1040], [760, 400]]], .19), true) + paws([[596, 958]]);
        body += piece(coatOf([[330, 610], [322, 680], [336, 770], [348, 850], [352, 930], [350, 986], [334, 1014], [336, 1040], [364, 1052], [406, 1050], [420, 1032], [416, 960], [422, 860], [430, 760], [434, 670], [420, 600]], 5, 26, v => v[1] < Z([0, 900])[1], down, 6, true), sockAt(905), soft([[[400, 560], [396, 700], [388, 860], [386, 960], [376, 1024], [340, 1040], [350, 1100], [520, 1100], [520, 560]]], .2), true) + paws([[352, 1022]]) + strands([[344, 690, 84, 50, 2], [424, 700, 96, 44, 2]]);
      } else {
        const q = tailOf([[1180, 1190], [1230, 1150], [1290, 1090], [1318, 1010], [1310, 930], [1346, 874], [1412, 870], [1462, 920], [1474, 1010], [1444, 1110], [1380, 1190], [1290, 1240], [1200, 1250]], [1300, 1040]);
        body += q ? piece(q, [[1290, 840], [1500, 840], [1500, 980], [1440, 1000], [1400, 960], [1360, 1000], [1300, 960]], soft([[[1180, 1210], [1290, 1160], [1380, 1060], [1420, 940], [1540, 960], [1480, 1280], [1180, 1300]]], .2)) + strands([[1348, 1060, 112, 56, 3], [1390, 960, 100, 46, 2], [1290, 1130, 130, 44, 2]]) : plainTail([1200, 1180]);
        body += piece(coatOf([[790, 940], [738, 980], [716, 1060], [722, 1140], [744, 1200], [800, 1230], [860, 1100]], 11, 26, undefined, down), null, soft([[[760, 1060], [800, 980], [860, 940], [900, 1260], [740, 1260], [760, 1160]]], .2));
        const trunk = coatOf([[800, 390], [764, 460], [746, 550], [740, 650], [744, 760], [762, 880], [790, 1010], [840, 1180], [900, 1262], [1040, 1262], [1130, 1190], [1184, 1020], [1210, 890], [1212, 770], [1200, 650], [1188, 550], [1172, 450], [1120, 380], [960, 340]], 15, 28, v => v[1] < Z([0, 1100])[1], v => v[0] < Z([960, 0])[0] ? [-.3, 1] : [.3, 1], 11);
        body += piece(trunk, [[830, 380], [1100, 380], [1096, 560], [1060, 690], [1020, 800], [980, 940], [1010, 1240], [860, 1240], [900, 940], [850, 760], [808, 620], [806, 500]],
          soft([[[780, 430], [850, 500], [960, 530], [1080, 490], [1150, 420], [1180, 380], [1100, 320], [820, 320]], [[1120, 470], [1124, 640], [1160, 800], [1130, 1000], [1060, 1060], [1000, 940], [940, 900], [880, 960], [860, 1290], [1300, 1290], [1300, 470]]], .18) + soft([[[790, 660], [860, 720], [920, 790], [960, 770], [1030, 740], [1110, 660], [1080, 760], [1020, 830], [960, 866], [900, 840], [830, 780]]], .1));
        body += strands([[790, 610, 64, 60, 3], [868, 700, 60, 62, 3], [1108, 620, 118, 60, 3], [1040, 712, 116, 64, 3], [950, 560, 86, 46, 2], [934, 742, 80, 66, 3], [944, 900, 88, 56, 3], [820, 520, 74, 40, 2], [1130, 520, 104, 44, 2], [950, 1080, 92, 46, 2]]);
        body += piece(coatOf([[1150, 980], [1190, 950], [1240, 960], [1280, 1010], [1302, 1090], [1302, 1170], [1280, 1240], [1230, 1276], [1150, 1284], [1100, 1262], [1116, 1120]], 11, 26, v => v[1] < Z([0, 1250])[1], () => [.4, .9], 7), null, soft([[[1120, 1000], [1160, 1010], [1180, 1120], [1230, 1200], [1290, 1180], [1340, 1120], [1340, 1320], [1080, 1320]]], .2)) + strands([[1196, 1010, 64, 52, 3], [1240, 1120, 70, 46, 3]]);
        const legL = [[766, 780], [762, 900], [772, 1020], [770, 1130], [752, 1196], [716, 1236], [708, 1272], [730, 1298], [800, 1302], [842, 1288], [852, 1240], [862, 1150], [880, 1040], [894, 920], [892, 830]], legR = [[1012, 830], [1008, 920], [1016, 1040], [1014, 1150], [1006, 1230], [1002, 1276], [1030, 1300], [1094, 1302], [1126, 1284], [1126, 1240], [1102, 1194], [1110, 1120], [1130, 1020], [1146, 900], [1150, 780]];
        for (const [l, a, b] of [[legL, 826, 742], [legR, 1078, 1036]]) body += piece(coatOf(l, 7, 28, v => v[1] < Z([0, 1100])[1], down, 6, true), [[680, 1080], [760, 1090], [790, 1140, 1], [820, 1096], [850, 1136, 1], [900, 1090], [1000, 1084], [1040, 1138, 1], [1070, 1092], [1100, 1136, 1], [1200, 1080], [1200, 1400], [680, 1400]], soft([[[a, 760], [a + 8, 900], [a - 4, 1060], [a - 14, 1200], [a - 40, 1270], [a - 90, 1290], [a - 80, 1360], [a + 130, 1360], [a + 130, 760]]], .2), true) + paws([[b + 6, 1268], [b + 36, 1270]]);
        body += strands([[782, 860, 88, 60, 2], [876, 870, 94, 54, 3], [1026, 870, 84, 54, 3], [1136, 850, 94, 60, 2]]);
        if (held) { const g = Z([760, 1180]); body += prop(held, g[0], g[1], -8, .8); }
      }
    } else {
    let tail = tails[B.tail].map(TL); if (real && B.tail === 'plume') tail = locks(tail, 15 * fluff, 30, undefined, () => [.7, -.5], 5); else if (B.tail === 'plume' && B.fur) tail = fur(tail, 'tuft', 60, B.fur * .8, v => v[1] < TL([0, 385])[1], [1, -.4]);
    sil.push(tail);
    body += contour(tail, W) + part(tail, 's', (white && B.tail !== 'curl' ? (B.tail === 'whip' ? fill([[720, 120], [820, 120], [820, 226], [786, 214, 1], [774, 238], [756, 216, 1], [730, 226]].map(TL), second) : B.tail === 'plume' ? fill([[742, 150], [740, 222], [766, 256, 1], [750, 284], [780, 310, 1], [798, 294], [812, 326, 1], [846, 296], [900, 300], [920, 150]].map(TL), second) : '') : '')
      + shade((B.tail === 'plume' ? [[596, 388], [690, 384], [784, 350], [850, 290], [878, 200], [940, 200], [900, 420], [700, 470]] : B.tail === 'whip' ? [[776, 150], [772, 260], [738, 346], [680, 410], [720, 460], [840, 360], [820, 150]] : [[640, 420], [700, 398], [744, 360], [756, 310], [820, 320], [780, 460]]).map(TL)));
    if (B.tail === 'plume') body += marks([[[668, 340], [726, 318], [778, 280]], [[700, 380], [762, 350], [808, 304]], [[652, 300], [690, 276], [726, 262]]], TL);
    if (B.tail === 'curl') body += brush([[742, 340], [716, 372], [676, 366], [662, 334], [684, 312], [706, 330]].map(TL), W * 1.3);
    if (B.tail === 'pom') { const p = fur(Array.from({ length: 10 }, (_, i) => [776 + 62 * Math.cos(i * .628), 236 + 58 * Math.sin(i * .628)]).map(TL), 'curl', 46, 13); sil.push(p); body += contour(p, W) + part(p, 's', shade([[720, 282], [780, 276], [826, 220], [880, 200], [880, 320], [740, 330]].map(TL))) + brush([[752, 220], [766, 206], [782, 216], [778, 232]].map(TL), W); }

    // a limb behind the trunk has a full outline; one in front has an open line that melts into it
    const limb = (p, f, sock, planes, open, op = .36) => { const q = pelt(p.map(f), open, .5); sil.push(q); const s = part(q, 's', (white && sock ? fill(sock.map(f), second) : '') + shadeAll(planes.map(z => z.map(f)), op)); return (open ? melt(q, s) : contour(q, W) + s) + (open ? brush(q, W * 1.55, INK, .42) : ''); };
    const toes = (x, y, f) => marks([[[x, y], [x + 5, y + 12], [x + 3, y + 27]], [[x + 22, y + 1], [x + 28, y + 14], [x + 25, y + 29]]], f, W * 1.05);
    const all = [[-900, -900], [1900, -900], [1900, 1900], [-900, 1900]];
    const held = o.hold && o.hold !== 'none' ? o.hold : '';
    const ff = [[250, 500], [182, 528], [146, 568], [120, 590], [86, 590], [70, 614], [88, 640], [124, 644], [168, 626], [262, 620], [320, 560]];
    const ffSock = [[40, 540], [170, 540], [182, 572, 1], [170, 590], [196, 612, 1], [180, 680], [40, 680]];
    const ffShade = [[[60, 628], [120, 626], [170, 604], [250, 590], [360, 540], [360, 680], [60, 680]]];
    const grip = BD([92, 604]), lift = () => (held ? prop(held, grip[0], grip[1] - (held === 'bone' ? 0 : 6), held === 'beer' ? -8 : held === 'bone' ? -66 : -12, .92) : '') + limb(ff, BD, ffSock, ffShade) + marks([[[82, 604], [90, 612], [92, 626]], [[100, 600], [110, 610], [111, 626]]], BD, W);

    /* clothes: shapes slightly larger than the body, in the same upright space */
    const kind = worn.top, pk = worn.bottom, top = o.topColor || TOPS[kind]?.color, low = o.bottomColor || PANTS[pk]?.color, tInk = o.topInk || '#fff3d6', bInk = o.bottomInk || '#fff3d6', sl = TOPS[kind]?.sleeve === 'none' ? 'none' : o.sleeve || 'short';
    if (kind && o.topPat !== 'none') defs += `<g id="${id}t">${fabric(o.topPat, tInk)}</g>`;
    if (pk && o.bottomPat !== 'none') defs += `<g id="${id}b">${fabric(o.bottomPat, bInk)}</g>`;
    const weave = kind && o.topPat && o.topPat !== 'none' ? `<use href="#${id}t"/>` : '', print = pk && o.bottomPat && o.bottomPat !== 'none' ? `<use href="#${id}b"/>` : '';
    let V = U; // the shirt keeps the body's own length
    const cloth = (p, col, planes = [], over = '', open) => { const q = p.map(V); sil.push(q); return (open ? '' : contour(q, W)) + clip(path(q), fill(q, col) + over + `<path d="${planes.map(z => z.map(V)).map(z => path(turn(z) > 0 ? z : z.reverse())).join('')}" fill="${SHADE}" opacity=".32"/>`) + (open ? brush(q, W * 1.55, INK, .42) : ''); };
    const ink = (l, w = W * .9) => marks(l, V, w), flat = (p, col, op) => fill(p.map(V), col, op), dot = (x, y, s, col) => { const q = V([x, y]); return `<circle cx="${r1(q[0])}" cy="${r1(q[1])}" r="${s}" fill="${col}" stroke="${INK}" stroke-width="${r1(W * .7)}"/>`; };
    const band = (pts, w, col, dash) => `<path d="${path(pts.map(V), false)}" fill="none" stroke="${col}" stroke-width="${w}"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`;
    const glow = '#f4e36a', fire = kind === 'fire' && pk === 'work', stitch = '#eeb45f';
    const sleeveCol = kind === 'builder' ? '#fbf6ea' : top;
    const sleeveOver = pts => kind === 'fire' || kind === 'electric' ? band(pts, 18, glow) + band(pts, 5, '#fffbe0') : kind === 'robot' ? band(pts, 9, tInk) : kind === 'polo' ? band(pts, 9, tInk) : '';
    const short = ['shorts', 'jshorts'].includes(pk), baggy = pk === 'elephant';
    // trouser details: [far leg, near leg]
    const trim = far => { const hem = far ? (short ? [[140, 764], [230, 782], [330, 764]] : [[140, 812], [230, 824], [320, 810]]) : (short ? [[310, 784], [420, 796], [530, 768]] : [[320, 826], [410, 834], [520, 816]]);
      if (pk === 'jeans') return band(hem, 20, '#a9c3d6') + band(hem.map(v => [v[0], v[1] - 15]), 2.6, stitch, '8 6');
      if (pk === 'jshorts') return band(hem, 9, '#c9dbe6', '7 3');
      if (pk === 'shorts') return band(hem, 9, bInk);
      if (pk === 'elephant') return band(hem, 26, bInk) + band(hem, 8, low, '12 9') + band(hem.map(v => [v[0], v[1] - 22]), 4, bInk);
      if (pk === 'track') return far ? '' : band([[500, 620], [488, 700], [476, 850]], 9, bInk) + band([[478, 620], [466, 700], [454, 850]], 9, bInk);
      if (fire) return band(hem.map(v => [v[0], v[1] - 14]), 17, glow) + band(hem.map(v => [v[0], v[1] - 14]), 5, '#fffbe0');
      return ''; };
    const pantLegFar = () => cloth(short ? [[310, 680], [224, 684], [162, 722], [158, 776], [230, 792], [312, 776], [336, 730]] : baggy ? [[310, 680], [220, 684], [146, 728], [132, 784], [158, 816], [176, 832], [256, 838], [298, 824], [324, 790], [344, 730]] : [[310, 680], [224, 684], [164, 722], [168, 786], [160, 818], [230, 832], [300, 818], [308, 780], [340, 730]], low, [[[250, 740], [256, 860], [360, 860], [360, 720]]], print + trim(true));
    const pants = () => { let s = cloth(short ? [[140, 640], [146, 720], [194, 766], [272, 784], [336, 782], [420, 808], [506, 784], [526, 720], [530, 620], [340, 630]] : baggy ? [[138, 640], [138, 720], [184, 768], [268, 788], [330, 780], [326, 824], [352, 842], [410, 848], [476, 838], [512, 806], [544, 740], [534, 620], [340, 630]] : [[140, 640], [146, 720], [194, 766], [272, 784], [344, 778], [338, 826], [410, 842], [490, 826], [492, 790], [524, 720], [530, 620], [340, 630]], low, [[[452, 620], [444, 740], [440, 860], [600, 860], [600, 620]], [[150, 740], [210, 772], [300, 790], [352, 760], [350, 830], [140, 830]]], print + trim(false) + (kind ? '' : band([[120, 652], [330, 648], [550, 634]], 26, SHADE) + band([[120, 650], [330, 646], [550, 632]], 20, pk === 'work' || pk === 'slacks' || pk === 'jeans' ? '#6b4028' : bInk)));
      s += ink([[[372, 690], [350, 740], [344, 796]], ...(short ? [] : [[[440, 764], [466, 752], [490, 756]]]), ...(baggy ? [[[400, 720], [392, 760], [398, 800]], [[470, 720], [472, 764], [462, 800]]] : [])]);
      if (pk === 'jeans' || pk === 'jshorts') s += band([[520, 690], [486, 716], [452, 700]], 2.6, stitch, '8 6');
      if (pk === 'slacks') s += ink([[[418, 700], [412, 760], [410, 828]]]);
      if (pk === 'work') s += cloth([[446, 738, 1], [504, 728, 1], [500, 786, 1], [448, 794, 1]], low, [[[480, 720], [480, 800], [520, 800], [520, 720]]]) + cloth([[442, 732, 1], [508, 720, 1], [507, 740, 1], [444, 752, 1]], low) + dot(476, 737, 4, '#f2e4c0');
      return s; };
    const neckline = [[440, 350], [380, 430], [300, 455], [220, 430]];
    const collar = (col, far = [[214, 420], [246, 448], [300, 462, 1], [262, 506, 1], [204, 456]], near = [[402, 414], [360, 446], [306, 462, 1], [350, 504, 1], [420, 446]]) => cloth(far, col) + cloth(near, col);
    const buttons = (ys, x = 304) => ys.map(y => dot(x, y, 5.5, '#fff6e4')).join('');
    const vest = (col, x1, x2) => flat([[60, 380], [x1, 380], [x1 + 6, 800], [60, 860]], col) + flat([[x2, 380], [600, 380], [600, 860], [x2 - 2, 800]], col) + band([[120, 640], [240, 668], [340, 672], [460, 654], [560, 620]], 24, glow) + band([[222, 400], [214, 560], [210, 800]], 22, glow) + band([[392, 400], [404, 560], [404, 800]], 22, glow) + band([[120, 640], [240, 668], [340, 672], [460, 654], [560, 620]], 7, '#fffbe0');
    const shirt = () => { V = U0; const sh = [[[452, 380], [452, 520], [470, 620], [446, 700], [380, 744], [380, 900], [620, 900], [620, 380]], [[140, 400], [206, 470], [290, 496], [384, 478], [448, 420], [500, 400], [440, 320], [160, 320]]];
      const side = [[186, 400], [166, 470], [146, 560], [138, 650]], back = [[530, 610], [514, 500], [476, 404]], coat = TOPS[kind].coat;
      const hem = coat ? [[136, 740], [140, 806], [230, 826], [340, 828], [460, 814], [534, 786], [540, 700]] : [[144, 704], [240, 736], [340, 744], [450, 722], [524, 688]];
      let d = weave;
      if (kind === 'doctor') d += flat([[254, 380], [344, 380], [352, 560], [372, 860], [236, 860], [246, 560]], tInk) + ink([[[254, 420], [248, 560], [236, 840]], [[344, 420], [352, 560], [372, 840]]]);
      if (kind === 'suit') d += flat([[246, 380], [360, 380], [318, 620, 1], [300, 640, 1], [280, 600]], '#fbf8f0') + flat([[286, 470, 1], [318, 470, 1], [314, 496], [324, 590], [304, 626, 1], [284, 590], [294, 496]], tInk) + ink([[[240, 430], [262, 540], [302, 640], [306, 760]], [[370, 440], [346, 550], [304, 640]]]);
      if (kind === 'builder') d = flat([[100, 380], [600, 380], [600, 860], [100, 860]], '#fbf6ea') + vest(top, 278, 322) + ink([[[278, 440], [282, 600], [284, 756]], [[322, 440], [320, 600], [320, 760]]]);
      if (kind === 'engineer') d += vest(tInk, 250, 350) + ink([[[250, 440], [254, 600], [256, 756]], [[350, 440], [350, 600], [348, 760]], [[300, 470], [302, 600], [302, 756]]]);
      if (kind === 'fire') d += band([[120, 600], [240, 626], [340, 630], [460, 612], [560, 580]], 24, glow) + band([[120, 600], [240, 626], [340, 630], [460, 612], [560, 580]], 6, '#fffbe0') + band([[120, 770], [240, 794], [340, 796], [460, 784], [560, 752]], 24, glow) + ink([[[304, 460], [306, 600], [306, 824]]], W * 1.4);
      if (kind === 'electric') d += flat([[100, 380], [560, 380], [520, 500], [420, 528], [300, 536], [190, 520], [110, 500]], tInk) + band([[120, 600], [240, 628], [340, 632], [460, 614], [560, 580]], 22, glow) + band([[120, 600], [240, 628], [340, 632], [460, 614], [560, 580]], 6, '#fffbe0') + ink([[[304, 460], [306, 600], [306, 756]]], W * 1.3);
      if (kind === 'robot') d += flat([[100, 380], [216, 400], [240, 560], [226, 800], [100, 800]], tInk, .9) + flat([[560, 380], [410, 400], [396, 560], [410, 800], [600, 800]], tInk, .9) + [[[120, 560], [180, 560], [206, 600], [206, 680], [170, 720]], [[130, 620], [170, 620], [186, 650]], [[520, 540], [450, 560], [430, 600], [430, 680], [470, 720]]].map(z => `<path d="M${z.map(V).map(v => r1(v[0]) + ' ' + r1(v[1])).join('L')}" fill="none" stroke="#fbf8f0" stroke-width="5" stroke-linejoin="round"/>`).join('') + ink([[[216, 410], [240, 560], [228, 740]], [[410, 420], [396, 560], [408, 740]], [[304, 460], [306, 540], [306, 756]]]);
      if (kind === 'hawaii') d += flat([[250, 380], [350, 380], [330, 520, 1], [306, 600, 1], [280, 520]], c.mark === 'none' || c.mark === 'mask' ? c.base : second) + ink([[[244, 430], [272, 520], [304, 600], [308, 750]], [[362, 440], [336, 530], [306, 600]]], W * 1.2);
      if (kind === 'hiker') d += flat([[100, 380], [520, 380], [520, 500], [420, 540], [300, 552], [180, 530], [110, 500]], tInk) + ink([[[304, 450], [306, 600], [306, 756]]], W * 1.5);
      if (kind === 'chef') d += ink([[[256, 448], [272, 560], [270, 756]]], W * 1.2);
      if (kind === 'shirt') d += ink([[[286, 470], [290, 600], [290, 758]], [[318, 470], [320, 600], [320, 760]]], W * .7);
      if (kind === 'polo') d += flat([[284, 455], [320, 455], [320, 560, 1], [288, 560, 1]], tInk, .9) + ink([[[284, 470], [288, 530], [288, 560]], [[320, 470], [320, 530], [320, 560]]], W * .9);
      let s = kind === 'tank' ? cloth([[226, 404], [214, 470], [176, 540], [144, 590], [140, 650], ...hem, [530, 610], [506, 560], [444, 500], [420, 410], [392, 410], [372, 486], [306, 512], [250, 484], [244, 410]], top, sh, d) + ink([[[256, 500], [306, 526], [368, 500]]]) : cloth([...side, ...hem, ...back, ...neckline], top, sh, d);
      s += ink([[[176, 690], [206, 700], [240, 698]], [[420, 700], [450, 690], [476, 668]], [[170, 560], [190, 574], [214, 578]]]);
      if (kind === 'chef') s += [[298, 520], [298, 580], [298, 640], [298, 700], [350, 520], [352, 580], [352, 640], [350, 700]].map(b => dot(b[0], b[1], 8, tInk)).join('');
      if (kind === 'police') s += ink([[[304, 460], [306, 600], [306, 750]]]) + cloth([[290, 462, 1], [318, 462, 1], [314, 484], [324, 570], [306, 604, 1], [288, 570], [298, 484]], '#26304a') + cloth([[196, 520, 1], [216, 534], [238, 520, 1], [240, 556], [217, 580, 1], [196, 556]], '#f2b632') + cloth([[140, 690], [240, 726], [340, 734], [450, 714], [530, 676], [530, 706], [450, 744], [340, 764], [240, 756], [142, 720]], '#2a2530') + cloth([[284, 726, 1], [328, 730, 1], [328, 768, 1], [284, 764, 1]], '#f2b632');
      if (kind === 'doctor') s += band([[236, 452], [240, 540], [290, 590], [340, 540], [372, 446]], W * 2.4, INK) + band([[290, 590], [292, 620], [286, 646]], W * 2.4, INK) + dot(285, 656, 15, '#c9d4d8') + cloth([[176, 660, 1], [232, 672, 1], [230, 722], [200, 726], [174, 712]], top) + band([[196, 650], [194, 690]], 7, '#c8402f');
      if (kind === 'hiker') s += [[[214, 420], [196, 520], [200, 640]], [[410, 430], [424, 530], [420, 650]]].map(z => band(z, 30 + W * 2, INK) + band(z, 28, '#5d7445') + band(z.map(v => [v[0] - 5, v[1]]), 4, '#a8bd84')).join('');
      if (kind === 'barista') s += cloth([[226, 480], [300, 498], [384, 480], [398, 600], [420, 780], [300, 804], [192, 776], [206, 600]], tInk, [[[370, 470], [384, 640], [384, 820], [460, 820], [440, 470]]], '') + ink([[[248, 640], [250, 700], [300, 712]], [[300, 712], [350, 702], [354, 640]], [[248, 640], [300, 648], [354, 640]]]) + band([[226, 486], [222, 450], [232, 430]], 9, tInk) + band([[384, 486], [396, 450], [400, 420]], 9, tInk);
      if (kind === 'tee' && !weave) s += dot(300, 590, 46, tInk) + flat([[278, 604], [300, 590], [324, 604], [318, 624], [300, 620], [284, 624]], INK) + [[272, 584], [290, 566], [312, 566], [330, 584]].map(b => flat([[b[0] - 8, b[1]], [b[0], b[1] - 10], [b[0] + 8, b[1]], [b[0], b[1] + 10]], INK)).join('');
      if (kind === 'shirt') s += buttons([530, 590, 650, 710]) + cloth([[186, 560, 1], [246, 570, 1], [246, 626], [216, 640, 1], [184, 618]], top, [], weave);
      if (kind === 'polo') s += buttons([500, 536]);
      if (kind === 'hoodie') s += cloth([[186, 404], [176, 440], [226, 494], [306, 514], [392, 494], [450, 430], [470, 384], [440, 350], [390, 430], [300, 458], [222, 434]], top, [[[240, 486], [310, 506], [400, 486], [480, 400], [480, 540], [200, 540]]], weave) + cloth([[206, 640], [300, 652], [392, 640], [420, 716], [410, 748], [300, 762], [196, 744], [186, 704]], top, [], weave) + band([[272, 506], [268, 550], [272, 590]], W * 2, INK) + band([[336, 506], [342, 550], [338, 590]], W * 2, INK) + dot(272, 594, 6, tInk) + dot(338, 594, 6, tInk);
      if (kind === 'engineer') s += cloth([[176, 548, 1], [232, 558, 1], [230, 612], [204, 620], [174, 606]], tInk) + band([[190, 534], [190, 580]], 7, '#2f6f8f') + band([[206, 538], [206, 584]], 7, '#c8402f') + band([[262, 462], [276, 560], [300, 624]], 6, '#2f6f8f') + band([[344, 462], [326, 560], [302, 624]], 6, '#2f6f8f') + cloth([[276, 624, 1], [328, 626, 1], [328, 694, 1], [276, 692, 1]], '#fdf8ec', [], flat([[284, 640, 1], [302, 640, 1], [302, 664, 1], [284, 664, 1]], '#e2893f') + band([[308, 646], [322, 646]], 4, INK) + band([[308, 658], [322, 658]], 4, INK) + band([[286, 678], [320, 678]], 4, INK));
      if (kind === 'electric') s += dot(206, 560, 28, '#fdf3c8') + flat([[212, 536, 1], [190, 564, 1], [204, 566, 1], [198, 586, 1], [222, 556, 1], [207, 554, 1]], '#d9772f') + cloth([[138, 690], [240, 726], [340, 734], [450, 714], [532, 676], [532, 708], [450, 746], [340, 766], [240, 758], [140, 722]], '#7a4a2c') + cloth([[176, 712, 1], [238, 730, 1], [234, 798], [204, 804], [176, 786]], '#9a6238', [[[216, 700], [216, 820], [260, 820], [260, 700]]]) + band([[196, 720], [190, 676]], 13, INK) + band([[196, 720], [190, 680]], 8, '#c8402f') + band([[218, 726], [220, 676]], 13, INK) + band([[218, 726], [220, 680]], 8, '#f2b632') + cloth([[286, 728, 1], [328, 732, 1], [328, 768, 1], [286, 764, 1]], '#d5d9dc');
      if (kind === 'robot') { let g = ''; for (let i = 0; i < 8; i++) { const a = i * .7854; g += flat([[306 + Math.cos(a - .2) * 34, 620 + Math.sin(a - .2) * 34, 1], [306 + Math.cos(a - .14) * 50, 620 + Math.sin(a - .14) * 50, 1], [306 + Math.cos(a + .14) * 50, 620 + Math.sin(a + .14) * 50, 1], [306 + Math.cos(a + .2) * 34, 620 + Math.sin(a + .2) * 34, 1]], '#fbf8f0'); } s += g + dot(306, 620, 37, '#fbf8f0') + cloth([[284, 604, 1], [328, 604, 1], [330, 638, 1], [282, 638, 1]], tInk) + dot(297, 620, 5, '#fff') + dot(315, 620, 5, '#fff') + band([[306, 604], [306, 592]], W, INK) + dot(306, 590, 4, '#e2893f'); }
      if (['police', 'suit', 'hawaii', 'barista', 'shirt', 'polo', 'engineer', 'electric', 'robot'].includes(kind)) s += collar(kind === 'suit' ? '#fbf8f0' : kind === 'polo' ? tInk : top);
      V = U; return s; };
    // bib and straps go over whatever shirt is worn
    const bib = () => { V = U0; const s = [[[226, 440], [236, 500], [240, 560]], [[394, 440], [378, 500], [366, 560]]].map(z => band(z, 28 + W * 2, INK) + band(z, 27, low)).join('') + cloth([[218, 540, 1], [388, 540, 1], [404, 660], [420, 756], [300, 776], [190, 752], [206, 650]], low, [[[372, 530], [382, 660], [380, 800], [460, 800], [440, 530]]], print) + ink([[[256, 600], [258, 644], [300, 660]], [[300, 660], [344, 646], [348, 600]], [[256, 600], [300, 606], [348, 600]]]) + dot(238, 558, 9, '#f2b632') + dot(368, 558, 9, '#f2b632'); V = U; return s; };
    const farSleeve = held => { const L = sl === 'long', sh = held ? [[[110, 560], [170, 590], [240, 540], [320, 540], [300, 700], [90, 700]]] : [[[160, 680], [184, 590], [250, 480], [340, 480], [280, 720]]];
      const pts = held ? (L ? [[256, 424], [190, 472], [158, 512], [126, 502], [110, 496], [94, 530], [78, 572], [102, 606], [150, 644], [208, 634], [284, 590]] : [[256, 424], [190, 466], [150, 508], [148, 560], [160, 628], [214, 636], [284, 590]]) : (L ? [[250, 424], [182, 472], [138, 536], [114, 600], [102, 636], [146, 656], [194, 644], [206, 606], [240, 570], [290, 520]] : [[250, 424], [182, 472], [134, 536], [118, 574], [166, 602], [218, 598], [240, 570], [290, 520]]);
      return cloth(pts, sleeveCol, sh, (kind === 'builder' ? '' : weave) + sleeveOver(held ? (L ? [[130, 480], [116, 540], [90, 620]] : [[164, 480], [158, 560], [172, 650]]) : (L ? [[90, 606], [150, 624], [220, 616]] : [[110, 560], [166, 588], [230, 584]]))); };
    const nearSleeve = () => { const L = sl === 'long'; return cloth(L ? [[424, 396], [492, 460], [514, 550], [476, 632], [404, 662], [350, 664], [336, 626], [342, 578], [378, 570], [400, 544], [402, 500], [392, 450]] : [[424, 396], [494, 460], [520, 560], [468, 584], [394, 566], [396, 500], [388, 450]], sleeveCol, [[[474, 420], [476, 540], [440, 600], [330, 632], [330, 700], [560, 700], [560, 420]]], (kind === 'builder' ? '' : weave) + sleeveOver(L ? [[372, 560], [380, 620], [384, 680]] : [[380, 548], [456, 566], [530, 544]]), true); };

    if (up) {
      /* standing on two legs */
      const g = U([64, 520]);
      body += limb([[310, 690], [232, 690], [178, 724], [182, 790], [180, 832], [140, 846], [112, 872], [128, 900], [200, 904], [262, 898], [284, 862], [296, 800], [330, 740]], U, [[90, 800], [200, 800], [222, 824, 1], [240, 806], [262, 826, 1], [320, 810], [320, 940], [90, 940]], [[[236, 740], [250, 800], [236, 850], [200, 888], [120, 890], [140, 940], [340, 940], [340, 740]]]) + toes(140, 866, U);
      if (pk) body += pantLegFar();
      if (kind === 'hiker') body += cloth([[450, 430], [548, 430], [590, 500], [592, 630], [550, 694], [450, 690]], '#5d7445', [[[540, 400], [552, 560], [520, 720], [640, 720], [640, 400]]]) + cloth([[462, 404], [500, 388], [566, 396], [586, 424], [566, 450], [480, 450]], '#d8b06a') + ink([[[520, 560], [556, 566], [586, 556]], [[556, 400], [546, 420], [554, 446]]]);
      body += held ? prop(held, g[0], g[1], held === 'beer' ? -4 : held === 'bone' ? -66 : held === 'dumbbell' ? -24 : -8, 1) : '';
      body += held ? limb([[250, 440], [196, 486], [160, 530], [130, 520], [106, 486], [70, 474], [38, 492], [34, 530], [58, 562], [100, 596], [150, 630], [204, 622], [270, 570]], U, [[20, 440], [110, 450], [124, 492, 1], [112, 520], [130, 552, 1], [104, 620], [20, 600]], [[[40, 548], [96, 556], [150, 596], [210, 574], [270, 500], [300, 660], [100, 660]]]) + marks([[[44, 500], [58, 504], [70, 500]], [[38, 522], [54, 528], [68, 524]]], U, W)
        : limb([[250, 440], [190, 480], [150, 540], [128, 600], [112, 650], [122, 684], [156, 692], [184, 670], [196, 620], [230, 570], [280, 520]], U, [[90, 620], [140, 614], [156, 634, 1], [170, 616], [210, 636], [200, 720], [90, 720]], [[[150, 690], [168, 640], [200, 560], [260, 480], [320, 520], [240, 720]]]) + marks([[[132, 664], [136, 674], [134, 686]], [[150, 664], [156, 676], [153, 688]]], U, W);
      if (kind && sl !== 'none') body += farSleeve(held);
      let trunk = [[432, 300], [466, 400], [494, 500], [512, 610], [500, 710], [444, 772], [340, 796], [236, 778], [172, 716], [154, 620], [160, 520], [178, 430], [190, 340], [300, 300]].map(U0);
      trunk = tuft(trunk, 48, (B.fur || 0) * .6, v => B.curl ? v[1] > 420 : B.allFur ? v[1] > 430 : (v[0] > 440 && v[1] > 520 && v[1] < 700) || (v[0] < 200 && v[1] > 560 && v[1] < 720));
      sil.push(trunk);
      body += contour(trunk, W) + part(trunk, 's', (white ? fill([[150, 360], [440, 360], [444, 430], [436, 500], [428, 560], [432, 640], [416, 730], [340, 820], [236, 800], [196, 720], [184, 640], [196, 560], [204, 500], [190, 460], [160, 430]].map(U0), second) : '')
        + shadeAll([[[120, 400], [196, 474], [286, 502], [384, 484], [446, 430], [540, 400], [440, 280], [150, 300]], [[452, 400], [448, 520], [466, 620], [440, 704], [380, 752], [290, 776], [200, 740], [200, 860], [600, 860], [600, 400]]].map(z => z.map(U0))));
      body += marks([[[300, 520], [306, 540], [302, 560]], [[276, 528], [280, 542], [278, 556]], [[246, 742], [290, 760], [336, 760]]], U0);
      if (B.curl) body += marks([[[240, 620], [254, 606], [270, 618], [264, 634]], [[350, 700], [364, 686], [380, 698], [374, 714]], [[210, 690], [224, 678], [238, 690], [232, 704]]], U0, W * 1.1);
      body += limb([[372, 670], [350, 740], [356, 800], [340, 838], [300, 850], [276, 874], [292, 902], [366, 908], [440, 904], [466, 874], [472, 810], [502, 740], [498, 660]], U, [[260, 800], [372, 800], [392, 824, 1], [412, 806], [436, 828, 1], [520, 810], [520, 940], [260, 940]], [[[440, 660], [426, 760], [420, 840], [384, 888], [290, 892], [300, 940], [540, 940], [540, 660]]], true) + toes(308, 870, U);
      if (pk) body += pants(); if (kind) body += shirt(); if (pk === 'overall') body += bib();
      body += limb([[436, 410], [486, 470], [502, 550], [466, 622], [400, 650], [340, 652], [304, 634], [302, 602], [334, 588], [378, 580], [410, 548], [412, 500], [400, 460]], U, [[280, 560], [352, 560], [366, 590, 1], [356, 606], [376, 628, 1], [360, 680], [280, 680]], [[[470, 420], [472, 540], [440, 596], [380, 624], [310, 628], [320, 690], [540, 690], [540, 420]]], true) + marks([[[306, 612], [318, 616], [330, 614]], [[310, 630], [322, 633], [334, 630]]], U, W);
      if (kind && sl !== 'none') body += nearSleeve();
    } else if (pose === 'sit') {
      const I = p => p, X = p => [330 + (p[0] - 330) * (1 + (B.fat - 1) * .9), p[1], p[2]];
      let trunk = [[432, 290], [474, 380], [526, 470], [562, 570], [574, 680], [540, 764], [440, 796], [300, 790], [222, 744], [194, 640], [176, 540], [164, 460], [180, 370], [300, 300]].map(X);
      trunk = tuft(trunk, 48, (B.fur || 0) * .6, v => B.curl || B.allFur ? v[1] > 400 : v[0] < 215 && v[1] > 440 && v[1] < 640); sil.push(trunk);
      body += contour(trunk, W) + part(trunk, 's', (white ? fill([[140, 340], [440, 340], [440, 430], [420, 480, 1], [404, 500], [390, 560], [420, 700], [380, 840], [200, 840], [196, 640], [200, 540], [176, 470]].map(X), second) : '')
        + shadeAll([[[120, 400], [196, 474], [286, 502], [384, 484], [446, 430], [540, 420], [440, 280], [150, 300]], [[462, 400], [500, 520], [520, 660], [480, 760], [200, 760], [240, 840], [660, 840], [640, 400]], [[250, 560], [300, 540], [310, 800], [240, 800]]].map(z => z.map(X))));
      body += marks([[[300, 530], [306, 550], [302, 570]], [[262, 524], [268, 540], [264, 556]]], X);
      const sockS = y => [[100, y], [230, y], [250, y + 24, 1], [270, y + 6], [292, y + 26, 1], [420, y], [420, 900], [100, 900]];
      body += limb([[202, 510], [204, 620], [206, 700], [200, 766], [166, 790], [162, 816], [186, 832], [248, 830], [270, 808], [272, 720], [284, 620], [292, 520]], X, sockS(700), [[[262, 520], [250, 700], [236, 790], [180, 816], [200, 860], [320, 860], [320, 520]]], true) + toes(186, 796, X);
      body += limb([[462, 540], [424, 620], [426, 720], [396, 780], [352, 802], [346, 828], [380, 844], [480, 846], [566, 830], [604, 760], [596, 660], [552, 570]], X, [[300, 776], [470, 776], [490, 800, 1], [510, 790], [530, 816, 1], [640, 810], [640, 900], [300, 900]], [[[520, 560], [548, 660], [530, 760], [440, 800], [360, 826], [380, 880], [660, 880], [660, 540]]], true) + toes(370, 808, X);
      body += limb([[342, 470], [310, 560], [304, 660], [300, 762], [266, 790], [262, 818], [286, 836], [348, 836], [374, 816], [376, 740], [392, 640], [420, 560], [432, 480]], X, sockS(700).map(v => [v[0] + 120, v[1], v[2]]), [[[420, 480], [376, 620], [350, 760], [336, 806], [280, 822], [290, 880], [460, 880], [480, 480]]], true) + toes(286, 800, X);
    } else {
      /* on four legs, running or standing */
      const stand = pose === 'stand';
      if (stand) {
        body += limb([[540, 640], [518, 700], [546, 750], [546, 796], [512, 808], [500, 832], [520, 850], [588, 850], [612, 832], [616, 760], [646, 690]], D, [[460, 620], [700, 620], [700, 900], [460, 900]], [all], false, .42);
        body += held ? lift() : limb([[226, 540], [244, 620], [254, 700], [252, 786], [216, 800], [200, 826], [220, 848], [286, 850], [318, 832], [322, 770], [332, 690], [352, 600]], D, [[180, 680], [256, 690], [280, 712, 1], [296, 694], [350, 704], [350, 880], [180, 880]], [[[284, 560], [288, 700], [284, 790], [250, 834], [210, 838], [220, 880], [380, 880], [380, 560]]], false, .36) + toes(222, 812, D);
      } else body += limb([[520, 640], [452, 672], [404, 700], [376, 730], [388, 762], [424, 770], [458, 752], [492, 722], [580, 690]], D, [[330, 620], [640, 620], [640, 820], [330, 820]], [all], false, .42) + lift();

      let trunk = [[430, 232], [490, 300], [562, 346], [642, 374], [702, 428], [738, 500], [742, 580], [716, 650], [650, 668], [572, 664], [500, 696], [404, 704], [326, 678], [270, 618], [200, 578], [154, 524], [150, 450], [172, 380], [290, 300]].map(BD);
      trunk = tuft(trunk, 48, (B.fur || 0) * .6, v => B.curl ? v[1] > 290 : (v[0] < 262 && v[1] > 440 && v[1] < 600) || (B.allFur && v[1] > 320) || (v[1] > 660 && v[0] > 380 && v[0] < 600));
      sil.push(trunk);
      const chest = [[100, 360], [300, 300], [452, 330], [466, 396], [448, 440, 1], [436, 452], [430, 486, 1], [392, 520], [376, 600], [410, 664], [486, 646], [560, 590], [600, 560], [640, 620], [620, 740], [300, 740], [262, 606], [304, 590], [296, 548], [250, 500], [226, 470, 1], [206, 470], [186, 436], [150, 420]].map(BD);
      body += contour(trunk, W) + part(trunk, 's', (white ? fill(chest, second) : '')
        + shade([[420, 200], [470, 290], [520, 366], [590, 410], [690, 448], [738, 486], [790, 540], [760, 740], [300, 740], [290, 640], [340, 664], [420, 664], [520, 600], [548, 500], [500, 430], [448, 440], [380, 470], [280, 490], [200, 464], [140, 400], [200, 330]].map(BD)));
      body += marks([[[240, 520], [250, 540], [266, 554]], [[222, 536], [230, 552], [242, 562]], [[566, 420], [590, 424], [610, 436]], [[556, 440], [576, 444], [592, 454]]], BD);
      if (B.curl) body += marks([[[600, 420], [616, 404], [634, 414], [630, 432]], [[668, 500], [684, 486], [700, 498], [694, 514]], [[440, 640], [456, 626], [472, 638], [466, 652]], [[240, 530], [254, 518], [268, 528], [264, 542]]], BD, W * 1.1);

      if (stand) {
        body += limb([[646, 490], [604, 560], [578, 640], [604, 700], [640, 744], [642, 796], [606, 808], [592, 834], [612, 854], [684, 856], [716, 838], [718, 780], [722, 720], [728, 660], [735, 590], [722, 510]], D, [[540, 660], [620, 680], [644, 712, 1], [664, 696], [690, 724, 1], [760, 716], [760, 900], [540, 900]], [all], true) + toes(612, 818, D);
        body += limb([[514, 440], [450, 474], [408, 548], [394, 640], [386, 720], [380, 790], [342, 804], [326, 830], [346, 854], [414, 856], [450, 838], [456, 780], [466, 700], [494, 620], [540, 560], [552, 490]], D, [[300, 680], [388, 680], [410, 706, 1], [428, 688], [446, 708, 1], [500, 690], [500, 900], [300, 900]], [[[530, 460], [500, 580], [436, 660], [424, 780], [390, 834], [330, 840], [340, 900], [620, 900], [620, 460]]], true) + toes(348, 818, D);
      } else {
        body += limb([[640, 498], [604, 560], [566, 640], [598, 676], [636, 700], [650, 736], [642, 778], [662, 806], [704, 806], [716, 772], [708, 724], [726, 664], [735, 590], [722, 510]], D, [[540, 600], [610, 606], [630, 630, 1], [652, 628], [668, 664, 1], [690, 690], [706, 716, 1], [760, 730], [760, 860], [540, 860]], [all], true) + toes(664, 776, D);
        body += limb([[524, 440], [456, 474], [408, 528], [380, 590], [352, 640], [326, 690], [300, 732], [308, 764], [346, 772], [378, 752], [392, 712], [424, 672], [484, 634], [528, 578], [552, 500]], D, [[270, 590], [384, 604], [408, 628, 1], [428, 620], [446, 640, 1], [480, 626], [500, 660], [440, 840], [260, 840]], [[[530, 470], [524, 560], [470, 620], [410, 656], [378, 704], [360, 750], [330, 790], [420, 790], [470, 690], [580, 600], [580, 440]]], true) + toes(322, 738, D);
      }
    }
    }
  }

  /* collar and bandana sit between body and head */
  const neck = real ? [[104, 386, 114, 364], [134, 424, 138, 402], [180, 440, 176, 420], [226, 434, 216, 414], [268, 412, 250, 388], [300, 372, 272, 350]].map(v => { const k = Math.min(1, (fluff - .28) / .5); return FH([v[2] + (v[0] - v[2]) * k, v[3] + (v[1] - v[3]) * k]); }) : [[166, 366], [194, 416], [256, 449], [330, 446], [398, 402], [436, 336]].map(H);
  let gear = '';
  if (c.gear === 'collar' || c.gear === 'bandana') {
    const a = sample(neck, false, 8), t = real ? 11 : 15, L = a.map((v, i) => { const m = normal(a, i); return [v[0] + m[0] * t, v[1] + m[1] * t]; }), R = a.map((v, i) => { const m = normal(a, i); return [v[0] - m[0] * t, v[1] - m[1] * t]; }).reverse();
    const d = poly(L.concat(R)); sil.push(Object.assign(L.concat(R), { head: true }));
    if (c.gear === 'bandana') {
      const k = [[176, 420], [250, 462], [350, 458], [420, 410], [388, 500], [322, 590, 1], [268, 560], [212, 500]].map(H); sil.push(Object.assign(k, { head: true }));
      const dots = []; for (let y = 440, j = 0; y < 600; y += 30, j++) for (let x = 180 + (j % 2) * 20; x < 440; x += 40) dots.push(`<circle cx="${x}" cy="${y}" r="6.5" fill="#fff6e4"/>`);
      gear += contour(k, W) + clip(path(k), fill(k, c.gearColor) + dots.join('') + shade([[150, 420], [270, 478], [360, 470], [430, 410], [460, 420], [340, 640], [318, 560], [350, 500], [250, 496], [170, 450]].map(H)));
    }
    gear += `<path d="${d}" fill="${c.gearColor}" stroke="${INK}" stroke-width="${W * 1.3}" stroke-linejoin="round"/>` + brush(neck.slice(1, 4).map(v => [v[0], v[1] + 4]), 5, '#ffffff').replace('/>', ' opacity=".45"/>');
    if (c.gear === 'collar') { const q = real ? FH([194, fluff < .4 ? 446 : 466]) : H([278, 486]); gear += `<circle cx="${r1(q[0])}" cy="${q[1]}" r="17" fill="#f2b632" stroke="${INK}" stroke-width="${W * 1.1}"/><path d="M${r1(q[0] - 8)} ${q[1] - 4}a10 10 0 0 1 9-6" fill="none" stroke="#fff3c9" stroke-width="4" stroke-linecap="round"/>`; sil.push([[q[0] - 18, q[1]], [q[0], q[1] + 18], [q[0] + 18, q[1]], [q[0], q[1] - 18]].map(v => v)); sil[sil.length - 1].head = true; }
  }

  /* head */
  let head = '';
  let skull = [[226, 124], [278, 114], [334, 122], [396, 150], [428, 200], [450, 262], [440, 336], [394, 396], [318, 436], [240, 432], [178, 390], [140, 326], [126, 262], [140, 198], [176, 148]].map(H);
  if (real) { // full cheek ruff for thick coats, a cleaner jaw for short ones
    const thick = [[128, 140], [158, 129], [190, 125], [222, 128], [262, 144], [300, 182], [326, 232], [342, 288], [332, 344], [306, 388], [262, 416], [210, 430], [158, 429], [112, 412], [78, 376], [56, 318], [50, 262], [62, 212], [92, 168]], lean = [[132, 142], [160, 131], [190, 127], [220, 130], [252, 144], [282, 178], [294, 228], [294, 280], [282, 330], [258, 374], [226, 404], [196, 416], [164, 416], [130, 404], [100, 370], [80, 318], [72, 262], [76, 212], [98, 168]];
    const k = Math.max(0, (fluff - .28) / .72), s = thick.map((v, i) => [lean[i][0] + (v[0] - lean[i][0]) * k, lean[i][1] + (v[1] - lean[i][1]) * k]).map(FH);
    skull = B.curl ? fur(s, 'curl', 34, 9) : locks(s, 15 * fluff, 24, v => v[1] > 190 || B.allFur, v => v[0] < 250 ? [-.35, 1] : [.35, 1], 5);
  }
  else if (B.fur) skull = fur(skull, 'tuft', B.allFur ? 54 : 50, B.fur * .62, v => B.allFur ? v[1] > 190 && (v[0] > 380 || v[1] > 330 || v[0] < 130) : v[0] > 392 && v[1] > 200 && v[1] < 400);
  if (real) ; else if (B.curl) skull = fur(skull.map(v => v[1] < 190 ? [v[0], v[1] - 26] : v), 'curl', 46, 13, v => v[1] < 200);
  else if (!B.fur && !B.flat && B.ear === 'prick') skull = fur(skull, 'tuft', 40, 11, v => v[0] > 424 && v[1] > 220 && v[1] < 315);
  const ek = B.earK || 1, E = (ax, ay) => p => [ax + (p[0] - ax) * ek, ay + (p[1] - ay) * ek, p[2]];
  const ears = {
    prick: { back: [[[146, 204], [142, 132], [160, 60, 1], [206, 88], [244, 136], [200, 190]].map(E(190, 160)), [[292, 144], [306, 88], [338, 40, 1], [392, 84], [424, 142], [434, 210], [360, 200]].map(E(366, 165))], inner: [[[160, 176], [157, 130], [166, 90, 1], [192, 116], [210, 140]].map(E(190, 160)), [[316, 130], [326, 96], [342, 74, 1], [374, 112], [386, 152], [350, 152]].map(E(366, 165))], dark: [[[166, 168], [164, 136], [171, 112, 1], [188, 134], [194, 146]].map(E(190, 160)), [[332, 130], [336, 110], [346, 94, 1], [364, 124], [368, 148], [350, 146]].map(E(366, 165))] },
    bat: { back: [[[146, 200], [130, 120], [136, 50], [164, 26], [196, 54], [222, 130], [200, 190]], [[310, 140], [322, 62], [356, 20], [394, 34], [414, 90], [428, 200], [360, 200]]], inner: [[[156, 170], [146, 118], [152, 66], [166, 48], [182, 72], [200, 138]], [[330, 132], [340, 74], [362, 42], [384, 58], [396, 104], [398, 160], [356, 152]]], dark: [[[162, 160], [156, 120], [162, 82], [174, 88], [184, 138]], [[346, 130], [352, 86], [366, 66], [378, 84], [382, 140], [360, 146]]] },
    drop: { front: [[[204, 130], [150, 110], [92, 132], [46, 188], [40, 238], [72, 252], [106, 222], [136, 174]], [[346, 128], [410, 112], [480, 146], [532, 214], [540, 276], [504, 298], [452, 266], [404, 218]]] },
    fold: { front: [[[222, 124], [168, 122], [132, 156], [118, 214, 1], [150, 206], [184, 180]], [[336, 120], [396, 114], [438, 156], [452, 226, 1], [410, 212], [370, 178]]] },
    curl: { front: [fur([[184, 142], [134, 124], [80, 158], [44, 228], [54, 282], [90, 280], [112, 222], [132, 178]], 'curl', 44, 12), fur([[372, 140], [436, 140], [496, 196], [520, 276], [492, 332], [440, 316], [406, 236]], 'curl', 46, 13)] }
  }[B.ear];
  if (real && ears.front) ears.front = { // ears that hang close to the cheeks
    drop: [[[126, 138], [94, 140], [62, 168], [40, 218], [32, 274], [46, 310], [72, 306], [94, 268], [106, 222], [122, 180]], [[230, 136], [266, 138], [300, 166], [324, 218], [334, 280], [320, 318], [294, 312], [272, 272], [260, 222], [244, 178]]],
    fold: [[[128, 134], [98, 130], [70, 156], [56, 212, 1], [90, 206], [116, 178]], [[224, 132], [264, 130], [296, 158], [312, 214, 1], [272, 206], [242, 176]]],
    curl: [[[130, 132], [92, 134], [52, 168], [28, 226], [28, 284], [56, 314], [88, 296], [104, 240], [124, 186]], [[228, 130], [270, 134], [312, 170], [338, 230], [338, 290], [310, 320], [276, 300], [262, 240], [242, 184]]]
  }[B.ear].map(l => B.ear === 'curl' ? fur(l.map(FH), 'curl', 34, 9) : B.fur ? locks(l.map(FH), 8, 24, v => v[1] > 220, undefined, 3) : l.map(FH));
  if (real && B.ear === 'bat') { // round-tipped, wide open ears
    ears.back = [[[84, 220], [64, 166], [66, 104], [84, 64], [108, 58], [132, 84], [152, 142], [140, 190]], [[212, 146], [226, 92], [250, 58], [278, 62], [298, 104], [304, 166], [290, 220], [240, 190]]].map(l => l.map(FH));
    ears.inner = [[[90, 196], [80, 150], [84, 106], [98, 80], [116, 98], [132, 142], [124, 176]], [[234, 150], [244, 102], [264, 78], [280, 102], [288, 150], [278, 196], [248, 180]]].map(l => l.map(FH));
    ears.dark = [[[92, 190], [86, 150], [92, 112], [104, 136], [112, 170]], [[270, 100], [282, 146], [276, 184], [260, 172], [260, 134]]].map(l => l.map(FH));
  }
  if (real && B.ear === 'prick') { // upright ears with rounded tips and a tuft of hair inside
    const e = l => l.map(FH).map((v, i, a) => v), g = (l, a) => l.map(([x, y, c]) => [a[0] + (x - a[0]) * (.82 + ek * .18), a[1] + (y - a[1]) * (.72 + ek * .28), c]), L = [112, 170], Q = [264, 166];
    ears.back = [e(g([[72, 214], [68, 160], [76, 100], [90, 62], [102, 54], [118, 70], [140, 106], [160, 142], [130, 190]], L)), e(g([[214, 138], [232, 100], [254, 64], [270, 52], [284, 66], [300, 106], [310, 156], [306, 210], [262, 190]], Q))];
    ears.inner = [e(g([[88, 184], [84, 140], [90, 98], [100, 76], [114, 96], [130, 130], [132, 154], [108, 170]], L)), e(g([[240, 148], [248, 112], [266, 76], [280, 92], [291, 130], [294, 176], [272, 172]], Q))];
    ears.dark = [e(g([[92, 180], [89, 144], [95, 112], [103, 130], [110, 156]], L)), e(g([[276, 92], [287, 130], [290, 172], [274, 164], [268, 130]], Q))];
    ears.hair = [[[92, 186], [100, 160], [98, 130]], [[104, 180], [112, 154], [110, 122]], [[118, 172], [124, 152], [122, 136]], [[242, 160], [252, 134], [260, 104]], [[256, 170], [266, 142], [272, 112]], [[272, 180], [280, 152], [282, 126]]];
  }
  if (o.earsK && o.earsK !== 1) for (const k of ['back', 'inner', 'dark', 'front']) if (ears[k]) ears[k] = ears[k].map((p, i) => p.map(v => { const a = i ? [372, 160] : [190, 160]; return [a[0] + (v[0] - a[0]) * o.earsK, a[1] + (v[1] - a[1]) * o.earsK, v[2]]; }));
  const back = ears.back || [], front = ears.front || [];
  sil.push(...[skull, ...back, ...front].map(p => Object.assign(p, { head: true })));
  head += back.concat([skull]).map(p => contour(p, W)).join('');
  back.forEach((p, i) => { head += part(p, 'h', i ? shade([[338, 30], [392, 90], [400, 220], [470, 220], [440, 20]].map(E(366, 165)), .3) : '') + fill(ears.inner[i], real ? (lum(c.base) > .3 ? '#eab5ab' : '#a8746a') : has('mask') ? '#8c5f55' : '#f6e6cf') + fill(ears.dark[i], real ? '#8f4f4c' : B.ear === 'bat' ? '#c98684' : '#8a5a4c', real ? .45 : 0); });
  if (ears.hair) head += ears.hair.map((t, i) => { const a = i < 3 ? [190, 160] : [372, 160], z = o.earsK || 1, q = t.map(FH).map(v => [a[0] + (v[0] - a[0]) * z, a[1] + (v[1] - a[1]) * z]); return brush(q, W * 3.4, c.base, .5) + brush(q, W * .7, INK, .8); }).join('');
  const face = real ? {
    cheek: [[20, 262], [84, 256], [122, 262], [142, 280], [163, 276], [186, 282], [206, 262], [250, 250], [300, 246], [380, 262], [380, 470], [20, 470]],
    blaze: [[152, 108], [180, 108], [178, 196], [188, 256], [222, 284], [250, 316], [272, 470], [84, 470], [92, 330], [116, 288], [144, 256], [154, 196]],
    mask: [[102, 218], [138, 208], [163, 236], [190, 210], [240, 206], [256, 246], [254, 306], [228, 362], [186, 412], [140, 406], [108, 362], [96, 300]],
    chest: [[98, 322], [128, 306], [163, 296], [208, 306], [250, 312], [262, 380], [250, 470], [90, 470], [86, 380]]
  }[c.mark] : {
    cheek: [[60, 236], [140, 244], [176, 226], [222, 208], [270, 226], [322, 214], [376, 206], [410, 220, 1], [418, 234], [444, 238, 1], [440, 262], [520, 280], [480, 480], [100, 480], [40, 340]],
    blaze: [[214, 90], [254, 90], [246, 150], [242, 196], [276, 226], [330, 242], [372, 280], [384, 340], [420, 480], [100, 480], [40, 340], [60, 246], [150, 240], [196, 210], [214, 150]],
    mask: [[60, 232], [150, 236], [196, 214], [246, 216], [292, 236], [336, 262], [350, 320], [320, 390], [270, 424], [200, 420], [120, 350]]
  }[c.mark];
  const nose = H([B.flat ? 208 : 192, B.flat ? 250 : 246]);
  const ex = real ? 0 : -B.snout * .25;
  if (real) {
  /* lifelike face, slightly turned: fine lines, dark almond eyes, an open smile to one side */
  const MZ = p => { const q = FH(p), f = B.flat; return [q[0] + (q[0] - 240) * (f ? .2 : B.slim < .9 ? -.06 : 0) * ease((q[1] - 250) / 40), q[1] > 262 ? 262 + (q[1] - 262) * (f ? .84 : B0.snout > 28 ? 1.06 : 1) * (1 + (o.muzzle || 0) * .005) : q[1], q[2]]; };
  const pen = (l, w = W, col = INK) => l.map(t => brush(t.map(MZ), w, col, .75)).join('');
  const wisps = l => l.map(([x, y, a, n, c]) => { const r = a * Math.PI / 180; return Array.from({ length: fluff < .3 ? 1 : c }, (_, i) => { const k = (i - (c - 1) / 2) * 9, L = n * (1 - .2 * (i % 3)), sx = x - Math.sin(r) * k + Math.cos(r) * i * 5, sy = y + Math.cos(r) * k + Math.sin(r) * i * 5; return brush([[sx, sy], [sx + Math.cos(r - .14) * L * .5, sy + Math.sin(r - .14) * L * .5], [sx + Math.cos(r + .1) * L, sy + Math.sin(r + .1) * L]].map(FH), W * .75, INK, .8); }).join(''); }).join('');
  const veil = (l, op) => fill((B.curl ? fur(l.map(FH), 'curl', 34, 6) : locks(l.map(FH), 7 * fluff + 1, 34, undefined, undefined, 4)), SHADE, op);
  let over = face ? fill(locks(face.map(MZ), 8 * fluff + 1, 22, undefined, undefined, 6), second) : '';
  if (c.mark === 'cheek') over += fill([[126, 196], [140, 190], [146, 202], [132, 210]].map(FH), second) + fill([[206, 194], [222, 192], [226, 206], [210, 208]].map(FH), second);
  over += veil([[284, 150], [292, 220], [272, 280], [256, 340], [214, 392], [150, 398], [104, 376], [76, 330], [20, 330], [80, 480], [380, 480], [400, 160]], .17) + veil([[244, 300], [262, 320], [250, 362], [216, 402], [170, 420], [120, 404], [150, 460], [300, 440], [340, 320], [290, 270]], .1);
  over += fill([[192, 256], [204, 270], [197, 292], [185, 298], [189, 280]].map(MZ), SHADE, .09);
  head += part(skull, 'h', over);
  /* mouth */
  if (c.mouth === 'smile') head += pen([[[163, 330], [162, 338], [162, 346]]], W * 1.1) + pen([[[162, 345], [148, 352], [132, 346], [122, 334]], [[162, 345], [184, 353], [212, 344], [234, 322]]], W * 1.5) + pen([[[146, 366], [164, 371], [184, 366]]], W * .8);
  else {
    const gape = [[134, 340, 1], [148, 347], [163, 343], [190, 350], [216, 338], [232, 318], [243, 298, 1], [242, 318], [232, 344], [216, 366], [198, 384], [170, 392], [148, 380], [138, 360]].map(MZ);
    const tongue = [[146, 348], [163, 344], [184, 350], [202, 347], [205, 368], [198, 390], [182, 404], [162, 403], [148, 388], [142, 366]].map(MZ);
    head += contour(gape, W * .7) + clip(path(gape), fill(gape, '#3b1a22') + fill([[196, 372], [222, 340], [246, 300], [250, 330], [226, 370], [204, 392]].map(MZ), '#5c2a32'))
      + `<path d="${path([[141, 346, 1], [149, 347, 1], [146, 359, 1]].map(MZ))}${path([[212, 341, 1], [221, 335, 1], [219, 351, 1]].map(MZ))}" fill="#fffaf2"/>`
      + contour(tongue, W * .6) + clip(path(tongue), fill(tongue, '#e4838a') + fill([[178, 346], [212, 340], [212, 420], [150, 420], [172, 396], [184, 372]].map(MZ), '#c9606c', .55) + brush([[168, 350], [171, 372], [168, 392]].map(MZ), W * 1.1, '#b04c5a') + fill([[152, 364], [158, 358], [161, 378], [156, 388]].map(MZ), '#f9b9b8', .8))
      + pen([[[163, 328], [162, 336], [163, 344]], [[163, 343], [150, 349], [138, 344], [130, 332]]], W * 1.15) + pen([[[163, 343], [188, 352], [216, 339], [234, 316], [245, 292]]], W * 1.7) + pen([[[238, 292], [246, 294], [252, 302]]], W * .9);
  }
  head += pen([[[196, 262], [214, 284], [222, 306]], [[132, 268], [120, 288], [118, 308]]], W * .7);
  head += [[130, 318], [138, 328], [126, 328], [200, 318], [208, 328], [194, 330]].map(MZ).map(v => `<circle cx="${r1(v[0])}" cy="${r1(v[1])}" r="1.7" fill="${INK}" opacity=".75"/>`).join('');
  const NZ = [[139, 304], [146, 292], [163, 288], [180, 292], [187, 303], [183, 317], [171, 328], [163, 331], [154, 328], [143, 318]].map(MZ);
  head += contour(NZ, W * .5) + clip(path(NZ), fill(NZ, '#33211f') + fill([[146, 300], [152, 293], [172, 292], [180, 298], [164, 303]].map(MZ), '#9a8580') + fill([[146, 314], [152, 308], [158, 315], [152, 321]].map(MZ), '#120a0a') + fill([[170, 316], [176, 308], [183, 312], [177, 321]].map(MZ), '#120a0a'));
  /* eyes: almonds with a soft brown iris and a heavy upper lid */
  const look = (pts, lid, tail, iris, open, brow) => { const m = iris[0], k = o.eyeK || 1, Q = l => l.map(v => { const q = FH(v), z = FH(m); return [z[0] + (q[0] - z[0]) * k, z[1] + (q[1] - z[1]) * k * .84, v[2]]; }); const [x, y] = FH(m), r = iris[1] * k;
    if (!open) return brush(Q(lid.map(v => [v[0], 2 * m[1] - v[1] - 2])).reverse(), W * 2, INK, .7);
    const e = Q(pts); return fill(e, '#241315') + clip(path(e), `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="#6a3f27"/><circle cx="${r1(x)}" cy="${r1(y - 1)}" r="${r1(r * .68)}" fill="#150a0c"/><path d="M${r1(x - r * 2)} ${r1(y - r * 1.4)}h${r1(r * 4)}v${r1(r * .95)}h${r1(-r * 4)}z" fill="#150a0c" opacity=".7"/>`) + `<circle cx="${r1(x - r * .32)}" cy="${r1(y - r * .34)}" r="${r1(r * .27)}" fill="#fff"/><circle cx="${r1(x + r * .4)}" cy="${r1(y + r * .42)}" r="${r1(r * .13)}" fill="#fff" opacity=".8"/>` + brush(Q(lid), W * 2, INK, .6) + brush(Q(tail), W * .9) + brush(brow.map(FH), W * .8, INK, .8); };
  head += look([[115, 240, 1], [122, 227], [135, 222], [147, 229], [152, 241, 1], [141, 245], [126, 245]], [[112, 242], [121, 227], [135, 221], [148, 228], [155, 244]], [[120, 249], [132, 251], [143, 249]], [[134, 234], 12], c.eyes === 'open', [[120, 208], [130, 202], [141, 204]]);
  head += look([[203, 242, 1], [208, 229], [221, 221], [235, 225], [243, 236, 1], [232, 244], [215, 246]], [[199, 246], [207, 229], [221, 220], [236, 224], [248, 236]], [[212, 250], [224, 250], [236, 246]], [[221, 233], 12.5], c.eyes !== 'happy', [[212, 204], [224, 200], [237, 205]]);
  head += brush([[177, 146], [174, 166], [176, 190]].map(FH), W * .8, INK, .8);
  if (fluff > .3) head += wisps([[84, 268, 112, 30, 3], [74, 322, 78, 30, 3], [112, 380, 72, 26, 3], [290, 262, 74, 32, 3], [306, 322, 104, 34, 3], [272, 372, 112, 30, 3], [214, 400, 100, 24, 3], [262, 190, 62, 24, 2]]);
  if (B.curl) head += [[[150, 132], [164, 118], [182, 130], [176, 146]], [[204, 134], [220, 122], [236, 136], [228, 152]], [[112, 158], [124, 146], [138, 156], [134, 170]]].map(t => brush(t.map(FH), W)).join('');
  } else {
  let over = face ? fill(face.map(H), second) : '';
  if (c.mark === 'cheek') over += fill([[196, 164], [205, 184], [198, 206], [188, 190]], second) + fill([[258, 162], [269, 182], [262, 204], [250, 188]], second);
  if (c.mark === 'chest') over += fill([[60, 300], [150, 290], [200, 276], [270, 290], [330, 330], [350, 400], [320, 480], [100, 480], [60, 380]].map(H), second);
  over += shade([[470, 220], [438, 250], [428, 310], [386, 362], [318, 394], [250, 404], [192, 380], [144, 336], [110, 340], [170, 480], [480, 480], [520, 300]].map(H), .33);
  over += shade([[372, 110], [404, 170], [414, 232], [440, 262], [500, 260], [470, 110]], .33);
  head += part(skull, 'h', over);
  if (B.curl) head += [[[240, 120], [256, 106], [274, 118], [268, 134]], [[318, 128], [334, 116], [350, 128], [344, 144]], [[184, 156], [198, 144], [212, 156], [208, 168]]].map(t => brush(t, W)).join('');

  /* mouth */
  const mouth = [[172, 298, 1], [206, 284], [250, 290], [296, 272], [338, 250, 1], [334, 306], [308, 362], [272, 402], [236, 410], [210, 382], [196, 336]].map(H);
  if (c.mouth !== 'smile') head += contour(mouth, W * .55) + clip(path(mouth), fill(mouth, '#8e2a44') + fill([[160, 280], [340, 230], [340, 262], [300, 306], [258, 318], [232, 348], [214, 330], [180, 320]].map(H), '#4b1c3a')
    + fill([[198, 380], [226, 350], [256, 340], [300, 326], [318, 350], [280, 430], [220, 440]].map(H), '#ef7d78') + fill([[196, 396], [226, 388], [262, 376], [306, 340], [330, 380], [270, 450], [200, 440]].map(H), '#d65a63')
    + brush([[238, 356], [244, 374], [240, 394]].map(H), W * .9, '#b43f52')
    + `<path d="${path([[300, 258, 1], [326, 246, 1], [320, 284, 1]].map(H))}" fill="#fffaf0"/><path d="${path([[184, 290, 1], [204, 282, 1], [200, 308, 1]].map(H))}" fill="#fffaf0"/>`);
  if (c.mouth === 'smile') head += brush([[136, 272], [150, 296], [176, 298], [nose[0] + 6, 276]].map((v, i) => i === 3 ? v : H(v)), W * 1.3) + brush([[nose[0] + 6, 274], ...[[216, 300], [256, 306], [304, 286], [322, 258]].map(H)], W * 1.4);
  else head += brush([[140, 276], [152, 296], [176, 300], [nose[0] + 6, 276]].map((v, i) => i === 3 ? v : H(v)), W * 1.4) + brush([[nose[0] + 6, 274], ...[[222, 290], [256, 290], [300, 272], [340, 246], [346, 234]].map(H)], W * 1.5);
  head += [[238, 250], [252, 262], [256, 246]].map(H).map(v => `<circle cx="${r1(v[0])}" cy="${r1(v[1])}" r="2.6" fill="${INK}"/>`).join('');
  if (B.flat) head += [[[172, 226], [206, 212], [246, 224]], [[184, 208], [210, 198], [238, 206]], [[270, 232], [290, 250], [298, 272]]].map(t => brush(t, W * 1.1)).join('');
  /* nose */
  const nk = B.flat ? .86 : 1, N = p => [nose[0] + p[0] * nk, nose[1] + p[1] * nk];
  head += fill([[-26, -4], [-14, -20], [8, -22], [26, -10], [22, 10], [4, 22], [-16, 16]].map(N), '#1d1218') + fill([[-14, -12], [0, -16], [10, -13], [-2, -8]].map(N), '#a99aa8');

  /* eyes */
  const eye = (x, y, w0) => { const w = w0 * (o.eyeK || 1), p = [[x - w, y + 2], [x - w * .6, y - w * .95], [x + w * .3, y - w * 1.1], [x + w, y - w * .1], [x + w * .5, y + w * .95], [x - w * .5, y + w * .95]]; return fill(p, '#24131b') + `<circle cx="${x - w * .25}" cy="${y - w * .4}" r="${w * .34}" fill="#fff"/><circle cx="${x + w * .35}" cy="${y + w * .45}" r="${w * .17}" fill="#fff" opacity=".8"/>`; };
  const lineOn = lum(c.base) < .07 && c.mark !== 'cheek' ? '#fff1dc' : INK;
  const shutL = brush([[150, 228], [166, 212], [190, 216]].map(v => [v[0] + ex, v[1]]), W * 2, lineOn), shutR = brush([[262, 220], [284, 200], [318, 204]], W * 2, lineOn);
  const dy = B.flat ? 4 : 0;
  if (c.eyes === 'open' || c.eyes === 'wink') head += (lineOn !== INK ? `<circle cx="292" cy="${210 + dy}" r="${r1(23 * (o.eyeK || 1))}" fill="${lineOn}"/>` : '') + (c.eyes === 'open' ? (lineOn !== INK ? `<circle cx="${168 + ex}" cy="${216 + dy}" r="${r1(18 * (o.eyeK || 1))}" fill="${lineOn}"/>` : '') + eye(168 + ex, 216 + dy, cute ? 19 : 14) : shutL) + eye(292, 210 + dy, cute ? 25 : 18);
  else head += shutL + shutR;
  if (!B.curl) head += marks([[[404, 300], [416, 318], [412, 340]], [[386, 318], [396, 334], [392, 352]], [[368, 332], [376, 346], [372, 360]]], H);
  if (cute) head += [[134, 262, 17], [338, 250, 26]].map(b => { const q = H(b); return `<ellipse cx="${r1(q[0])}" cy="${q[1]}" rx="${b[2]}" ry="${r1(b[2] * .55)}" fill="#ee7f78" opacity=".55"/>`; }).join('');
  }
  // a second chin for round faces, hollow cheeks for thin ones
  if (faceK > .35) head += brush((real ? [[120, 400], [164, 414], [214, 408], [256, 386]].map(FH) : [[196, 408], [250, 426], [316, 414], [360, 384]].map(H)), W * (.8 + faceK * .5), INK, .8);
  if (faceK < -.35 && !real) head += marks([[[378, 290], [366, 324], [340, 348]]], H, W * 1.1);
  let specs = '';
  if (c.glasses && c.glasses !== 'none') {
    const g = c.glasses, col = c.glassColor || c.gearColor, tint = g === 'sun' || g === 'heart', ring = (cx, cy, a, b) => Array.from({ length: 10 }, (_, i) => [cx + a * Math.cos(i * .6283), cy + b * Math.sin(i * .6283)]), box = (x, y, a, b) => [[x - a, y - b + 9], [x - a + 9, y - b], [x + a - 9, y - b - 3], [x + a, y - b + 6], [x + a - 2, y + b - 9], [x + a - 11, y + b], [x - a + 11, y + b + 2], [x - a + 2, y + b - 7]], heart = (x, y, k) => [[x, y + 32 * k, 1], [x - 34 * k, y - 2 * k], [x - 22 * k, y - 26 * k], [x, y - 12 * k, 1], [x + 22 * k, y - 26 * k], [x + 34 * k, y - 2 * k]];
    const lens = g === 'sun' ? [[[132, 200], [200, 192], [204, 226], [180, 244], [146, 240]].map(v => [v[0] + ex, v[1]]), [[236, 190], [340, 178], [342, 222], [306, 246], [254, 238]]] : g === 'round' ? [ring(168 + ex, 216, 31, 34), ring(290, 210, 42, 41)] : g === 'square' ? [box(168 + ex, 216, 33, 27), box(290, 210, 48, 33)] : g === 'heart' ? [heart(168 + ex, 214, 1), heart(292, 208, 1.35)] : [[[128 + ex, 190], [200, 184], [260, 178], [350, 172], [366, 200], [350, 244], [290, 256], [240, 244], [222, 226], [204, 244], [156 + ex, 254], [128 + ex, 232]]];
    const arm = d => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="15" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${col}" stroke-width="7" stroke-linecap="round"/>`;
    specs = arm(g === 'safety' ? 'M360 192L426 180' : 'M336 196L424 180') + (g === 'safety' ? '' : arm(`M${198 + ex} 204Q218 192 ${g === 'round' ? 250 : 242} 202`)) + lens.map(p => `<path d="${path(p)}" fill="${tint ? col : '#e4f5f8'}" fill-opacity="${tint ? 1 : .3}" stroke="${INK}" stroke-width="15" stroke-linejoin="round"/>` + clip(path(p), (tint ? `<path d="${path(p)}" fill="#1d1220" opacity="${g === 'sun' ? .72 : .3}"/>` : '') + `<path d="M${r1(Math.min(...p.map(v => v[0])) + 14)} 262l46-96h15l-46 96z" fill="#fff" opacity=".5"/>`) + `<path d="${path(p)}" fill="none" stroke="${col}" stroke-width="7" stroke-linejoin="round"/>`).join('');
    if (real) { defs += `<clipPath id="${id}e"><path d="M-200-200H${r1(FH([fluff > .4 ? 302 : 276, 220])[0] - 18)}V900H-200z"/></clipPath>`; specs = `<g transform="translate(23 15)"><g clip-path="url(#${id}e)">${specs}</g></g>`; }
    head += specs;
  }
  let hat = '';
  const tone = (p, col, over = '') => { sil.push(Object.assign(p, { head: true, item: true })); return contour(p, W) + clip(path(p), fill(p, col) + over); };
  const gc = c.gearColor, hy = B.curl ? -26 : 0, L = l => l.map(v => [v[0], v[1] + hy, v[2]]);
  if (c.hat === 'cap') hat = tone(L([[196, 142], [200, 84], [240, 42], [298, 34], [344, 62], [364, 110], [366, 152], [280, 130]]), gc, shade(L([[320, 30], [330, 90], [320, 160], [400, 160], [400, 30]])) + brush(L([[272, 36], [262, 80], [264, 136]]), W) + brush(L([[224, 72], [240, 56], [256, 50]]), 8, '#fff6e4', .6).replace('/>', ' opacity=".6"/>')) + tone(L([[250, 124], [180, 114], [120, 128], [86, 156], [120, 162], [190, 150], [264, 146]]), gc, shade(L([[80, 156], [130, 146], [200, 136], [270, 130], [270, 170], [80, 180]]))) + tone(L([[280, 32], [292, 24], [304, 32], [292, 40]]), gc);
  if (c.hat === 'straw') hat = tone(L([[138, 126], [190, 96], [290, 86], [390, 104], [430, 140], [380, 148], [280, 134], [190, 146]]), '#eec676', shade(L([[150, 134], [280, 118], [420, 134], [440, 160], [140, 160]]), .28) + marks([[[170, 124], [220, 112], [270, 108]], [[310, 108], [360, 116], [400, 130]]], v => [v[0], v[1] + hy])) + tone(L([[204, 112], [212, 52], [250, 22], [306, 20], [346, 46], [360, 114], [284, 124]]), '#f3d188', shade(L([[316, 10], [326, 60], [318, 130], [380, 130], [380, 10]]), .28) + fill(L([[190, 84], [284, 98], [380, 84], [380, 130], [284, 134], [190, 130]]), gc) + marks([[[236, 50], [254, 38], [276, 36]], [[232, 68], [256, 58], [290, 56]]], v => [v[0], v[1] + hy]));
  if (c.hat === 'crown') hat = tone(L([[204, 138, 1], [190, 48, 1], [232, 88, 1], [272, 22, 1], [306, 84, 1], [354, 46, 1], [352, 140, 1], [278, 126]]), '#f3bb35', shade(L([[300, 20], [306, 90], [300, 150], [380, 150], [380, 20]]), .3) + fill(L([[190, 106], [278, 98], [370, 108], [370, 116], [278, 106], [190, 114]]), '#b9702a') + fill(L([[264, 112], [274, 104], [284, 112], [274, 122]]), gc));
  if (c.hat === 'chef') hat = tone(L([[206, 130], [196, 84], [166, 50], [186, 4], [236, -6], [280, -30], [330, -8], [384, 0], [396, 50], [362, 84], [352, 132], [280, 140]]), '#fdf9ef', shade(L([[330, -40], [346, 30], [316, 90], [316, 150], [420, 150], [420, -40]]), .26) + marks([[[240, 74], [236, 50], [224, 34]], [[282, 74], [282, 44], [276, 20]], [[324, 74], [330, 50], [342, 34]]], v => [v[0], v[1] + hy], W)) + tone(L([[202, 86], [280, 96], [356, 84], [354, 132], [280, 142], [206, 132]]), '#fdf9ef', shade(L([[322, 80], [324, 150], [380, 150], [380, 80]]), .26));
  if (c.hat === 'police') hat = tone(L([[176, 74], [200, 30], [280, 8], [350, 26], [392, 66], [360, 98], [280, 108], [204, 104]]), '#33476a', shade(L([[330, 0], [344, 60], [300, 90], [200, 92], [200, 130], [420, 130], [420, 0]]))) + tone(L([[200, 92], [280, 104], [362, 90], [360, 128], [280, 138], [206, 130]]), '#232f49') + tone(L([[196, 124], [150, 134], [134, 154], [200, 160], [270, 152], [276, 132]]), '#2a2530') + tone(L([[250, 54, 1], [270, 64], [290, 52, 1], [292, 82], [271, 100, 1], [250, 82]]), '#f2b632');
  if (c.hat === 'helmet') hat = tone(L([[196, 128], [202, 70], [236, 30], [286, 18], [336, 32], [364, 76], [366, 128], [280, 138]]), gc, shade(L([[322, 10], [338, 80], [326, 150], [400, 150], [400, 10]])) + marks([[[262, 24], [252, 70], [252, 130]], [[306, 24], [314, 70], [312, 130]]], v => [v[0], v[1] + hy], W * 1.3) + brush(L([[220, 84], [230, 62], [246, 50]]), 9, '#ffffff', .6).replace('/>', ' opacity=".6"/>')) + tone(L([[132, 142], [190, 120], [280, 126], [370, 118], [392, 134], [360, 146], [280, 150], [180, 156]]), gc, shade(L([[120, 150], [280, 142], [400, 134], [400, 170], [120, 170]])));
  if (hat && back.length) head += hat;
  front.forEach((p, i) => { head += contour(p, W) + part(p, 'h', (has('mask') ? fill(p, second) : '') + (real ? fill((i ? [[250, 236], [290, 232], [316, 180], [360, 180], [360, 350], [250, 350]] : [[20, 250], [52, 250], [76, 210], [100, 150], [124, 150], [110, 340], [20, 340]]).map(FH), SHADE, .2) : i ? shade([[420, 236], [470, 250], [520, 250], [560, 200], [570, 340], [440, 330]], .36) : shade([[40, 236], [90, 234], [150, 190], [170, 230], [90, 290], [40, 280]], .36)) + (B.ear === 'drop' ? `<path d="${path(p)}" fill="${c.third}" opacity=".22"/>` : ''), c.pattern === 'saddle'); });

  if (hat && !back.length) head += hat;

  if (o.only) { // just the item, for the picker
    const item = o.only === 'hold' ? (sil.length = 0, prop(o.hold, 0, 0, 0, 1)) : o.only === 'glasses' ? specs : hat, b = (o.only === 'hold' ? sil : o.only === 'glasses' ? [[[110, 160], [430, 160], [430, 262], [110, 262]]] : sil.filter(p => p.item)).flatMap(p => sample(p, true, 20));
    const X = b.map(v => v[0]), Y = b.map(v => v[1]), x = Math.min(...X), y = Math.min(...Y), w = Math.max(...X) - x, h = Math.max(...Y) - y, k = 800 / Math.max(w, h);
    return `<defs>${defs}</defs><g transform="translate(${r1(500 - (x + w / 2) * k)} ${r1(500 - (y + h / 2) * k)}) scale(${k.toFixed(3)})">${item}</g>`;
  }

  /* place the head, then fit everything to the artboard */
  const stance = real && o.view === 'stand', hk = headOnly ? 1 : B.head * (stance ? .68 : real ? (o.view === 'up' || o.view === 'sit' ? .84 : .86) : cute ? 1.3 : 1), hp = stance ? [300, 380, 286, 296] : [330, 400, 330, 400], hx = v => [hp[2] + (v[0] - hp[0]) * hk, hp[3] + (v[1] - hp[1]) * hk];
  const headT = `translate(${r1(hp[2] - hp[0] * hk)} ${r1(hp[3] - hp[1] * hk)}) scale(${hk.toFixed(3)})`;
  sil.forEach(p => sample(p, true, 20).forEach(v => box.push(p.head ? hx(v) : v)));
  const X = box.map(v => v[0]), Y = box.map(v => v[1]), x0 = Math.min(...X), x1 = Math.max(...X), y0 = Math.min(...Y), y1 = Math.max(...Y);
  const a = o.area || [70, 110, 860, 780], k = Math.min(a[2] / (x1 - x0), a[3] / (y1 - y0)), tx = a[0] + a[2] / 2 - (x0 + x1) / 2 * k, ty = o.ground ? a[1] + a[3] - y1 * k : a[1] + a[3] / 2 - (y0 + y1) / 2 * k;
  const edge = o.sticker ? sil.map(p => `<path d="${path(p)}"${p.head ? ` transform="${headT}"` : ''} fill="#fff" stroke="#fff" stroke-width="40" stroke-linejoin="round"/>`).join('') : '';
  const T = `translate(${r1(tx)} ${r1(ty)}) scale(${k.toFixed(4)})`, flip = o.flip ? 'translate(1000 0) scale(-1 1)' : '';
  return {
    svg: `<defs>${defs}</defs><g${flip ? ` transform="${flip}"` : ''}><g transform="${T}">${edge}${body}<g transform="${headT}">${gear}${head}</g></g></g>`,
    foot: y1 * k + ty, top: y0 * k + ty, left: x0 * k + tx, right: x1 * k + tx
  };
}
function lum(h) { const v = [1, 3, 5].map(i => (parseInt(h.slice(i, i + 2), 16) / 255) ** 2.2); return v[0] * .2126 + v[1] * .7152 + v[2] * .0722; }
const drawItem = (kind, value, color) => drawDog({ breed: 'shiba', ...BREEDS.shiba.set, view: 'head', gear: 'none', gearColor: color, glassColor: color, line: 1.3, [kind]: value, only: kind });
